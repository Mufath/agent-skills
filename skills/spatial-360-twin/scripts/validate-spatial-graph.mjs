#!/usr/bin/env node
/**
 * Zero-dependency validator for spatial 360-degree tour / indoor wayfinding graphs.
 * Checks required fields, dangling edges, self-loops, duplicate links, bidirectional
 * symmetry, BFS reachability from default_node, floor plan bounds, optional asset
 * existence on disk, and static asset size budgets.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function findFloorConfig(data, node) {
  const bldgId = node.building;
  if (Array.isArray(data.buildings) && bldgId) {
    const bldg = data.buildings.find((b) => b.id === bldgId);
    const match = bldg?.floors?.find((f) => f.level === node.floor);
    if (match) return match;
  }
  if (Array.isArray(data.floors)) {
    return data.floors.find((f) => f.level === node.floor) || null;
  }
  return null;
}

function collectFilesRecursive(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export function validateSpatialGraph(data, { publicDir = null, maxAssetMb = 3.0 } = {}) {
  const errors = [];
  const warnings = [];
  const nodes = data?.nodes;

  if (!nodes || typeof nodes !== 'object' || Object.keys(nodes).length === 0) {
    return {
      nodeCount: 0,
      errors: ['Graph must define a non-empty "nodes" map.'],
      warnings,
    };
  }

  const nodeIds = new Set(Object.keys(nodes));
  const defaultNode = data.default_node || data.venue?.default_node || null;

  if (!defaultNode || !nodeIds.has(defaultNode)) {
    errors.push(`Default node "${defaultNode}" is missing or not found in nodes.`);
  }

  for (const [id, node] of Object.entries(nodes)) {
    const pos = node?.position_2d;
    if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) {
      errors.push(`Node [${id}]: position_2d {x, y} must contain finite numbers.`);
    } else {
      const floorCfg = findFloorConfig(data, node);
      const vbW = floorCfg?.scale?.viewbox_width;
      const vbH = floorCfg?.scale?.viewbox_height;
      if (Number.isFinite(vbW) && (pos.x < 0 || pos.x > vbW)) {
        errors.push(`Node [${id}]: position_2d.x (${pos.x}) is outside [0, ${vbW}].`);
      }
      if (Number.isFinite(vbH) && (pos.y < 0 || pos.y > vbH)) {
        errors.push(`Node [${id}]: position_2d.y (${pos.y}) is outside [0, ${vbH}].`);
      }
    }

    const fullPath = node?.panorama?.full;
    const thumbPath = node?.panorama?.thumb;
    if (!fullPath || typeof fullPath !== 'string') {
      errors.push(`Node [${id}]: panorama.full path is required.`);
    } else if (publicDir && !/^https?:\/\//i.test(fullPath)) {
      const diskPath = path.join(publicDir, fullPath.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        errors.push(`Node [${id}]: missing panorama.full asset at "${fullPath}".`);
      }
    }

    if (thumbPath && publicDir && !/^https?:\/\//i.test(thumbPath)) {
      const diskThumb = path.join(publicDir, thumbPath.replace(/^\/+/, ''));
      if (!fs.existsSync(diskThumb)) {
        warnings.push(`Node [${id}]: missing panorama.thumb asset at "${thumbPath}".`);
      }
    }

    const seenTargets = new Set();
    for (const conn of node?.connections || []) {
      const target = conn?.target_node;
      if (!target || !nodeIds.has(target)) {
        errors.push(`Node [${id}]: dangling connection target "${target}".`);
        continue;
      }
      if (target === id) {
        errors.push(`Node [${id}]: self-loop connection is not allowed.`);
        continue;
      }
      if (seenTargets.has(target)) {
        warnings.push(`Node [${id}]: duplicate connection to "${target}".`);
        continue;
      }
      seenTargets.add(target);

      const hasReturn = (nodes[target].connections || []).some((c) => c.target_node === id);
      if (!hasReturn) {
        warnings.push(`Symmetry warning: [${id}] -> [${target}], missing return edge.`);
      }
    }
  }

  // BFS reachability check from default_node
  if (defaultNode && nodeIds.has(defaultNode)) {
    const visited = new Set([defaultNode]);
    const queue = [defaultNode];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const conn of nodes[curr]?.connections || []) {
        const next = conn?.target_node;
        if (next && nodeIds.has(next) && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    for (const id of nodeIds) {
      if (!visited.has(id)) {
        errors.push(`Node [${id}]: unreachable from default node "${defaultNode}".`);
      }
    }
  }

  // Optional static asset size budget gate
  if (publicDir && Number.isFinite(maxAssetMb) && maxAssetMb > 0) {
    const maxBytes = maxAssetMb * 1024 * 1024;
    for (const file of collectFilesRecursive(publicDir)) {
      if (!/\.(png|jpe?g|webp|svg|avif)$/i.test(file)) continue;
      const stats = fs.statSync(file);
      if (stats.size > maxBytes) {
        const rel = path.relative(publicDir, file).split(path.sep).join('/');
        const mb = (stats.size / (1024 * 1024)).toFixed(2);
        warnings.push(`Asset budget: "${rel}" is ${mb} MB (budget <= ${maxAssetMb} MB).`);
      }
    }
  }

  return { nodeCount: nodeIds.size, errors, warnings };
}

function parseArgs(argv) {
  const opts = { file: null, publicDir: null, maxAssetMb: 3.0, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--public-dir') opts.publicDir = argv[++i] || null;
    else if (arg === '--max-asset-mb') opts.maxAssetMb = Number(argv[++i]);
    else if (arg === '--strict') opts.strict = true;
    else if (!opts.file) opts.file = arg;
  }
  return opts;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.file) {
    console.error('Usage: node validate-spatial-graph.mjs <graph.json> [--public-dir public] [--max-asset-mb 3] [--strict]');
    process.exit(1);
  }
  const absPath = path.resolve(opts.file);
  if (!fs.existsSync(absPath)) {
    console.error(`[FAIL] File not found: ${absPath}`);
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(absPath, 'utf8'));
  const result = validateSpatialGraph(data, {
    publicDir: opts.publicDir ? path.resolve(opts.publicDir) : null,
    maxAssetMb: opts.maxAssetMb,
  });

  console.log(`Spatial graph check: ${result.nodeCount} node(s), ${result.errors.length} error(s), ${result.warnings.length} warning(s).`);
  for (const e of result.errors) console.error(`[ERROR] ${e}`);
  for (const w of result.warnings) console.warn(`[WARN] ${w}`);

  if (result.errors.length > 0 || (opts.strict && result.warnings.length > 0)) {
    process.exit(1);
  }
}
