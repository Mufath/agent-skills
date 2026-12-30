#!/usr/bin/env node
/**
 * Zero-dependency deterministic validator for repo-diagram DIAGRAM_DATA JSON
 * (or standalone HTML files containing `const DIAGRAM_DATA = { ... };`).
 *
 * Usage:
 *   node validate-diagram.mjs path/to/diagram-data.json [--root path/to/repo] [--public] [--strict]
 *   node validate-diagram.mjs path/to/architecture-diagram.html [--root path/to/repo] [--public] [--strict]
 */

import fs from 'node:fs';
import path from 'node:path';

const RESERVED_IDS = new Set([
  'end',
  'graph',
  'subgraph',
  'class',
  'classdef',
  'style',
  'linkstyle',
  'click',
  'default',
  'direction',
  'accTitle',
  'accDescr',
  'call',
  'href',
  'note',
  'state',
  'flowchart',
  'sequencediagram',
  'erdiagram',
  'statediagram',
]);

const VALID_LAYERS = new Set(['client', 'backend', 'data', 'external', 'security', 'infra']);
const VALID_VIEW_TYPES = new Set(['flowchart', 'sequence', 'er', 'state']);
const RAW_HTML_RE = /<\/?(?:br|b|i|em|strong|span|div|p|small|sub|sup|code|a|img|svg)\b[^>]*>/i;

// Public showcase leakage detectors (activated by --public or data.audience === 'public').
const PUBLIC_FILE_EXT_RE = /\b[\w/-]+\.(?:ts|tsx|js|jsx|mjs|cjs|py|go|rs|java|kt|rb|php|sql|jsonc|toml|ya?ml|env|astro|svelte|vue)\b/i;
const PUBLIC_HEADER_RE = /\b(?:X-(?:Webhook|API|Api|Auth|CSRF|Signature|Secret|Token)[-A-Za-z0-9]*|Authorization\s*:|Bearer\s+)/;
const PUBLIC_CRON_RE = /(?:\*|\d+(?:\/\d+)?)\s+(?:\*|\d+(?:\/\d+)?)\s+(?:\*|\d+)\s+(?:\*|\d+)\s+(?:\*|\d+)/;
const PUBLIC_TABLE_COUNT_RE = /\b\d+\s+(?:tables?|tabel)\b/i;
const PUBLIC_VERSION_RE = /\b(?:[a-z][a-z0-9_-]*@\d+\.\d+\.\d+|v?\d+\.\d+\.\d+)\b/i;

function parseArgs(argv) {
  const args = { file: null, root: null, strict: false, isPublic: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--root' && argv[i + 1]) {
      args.root = path.resolve(argv[++i]);
    } else if (token === '--strict') {
      args.strict = true;
    } else if (token === '--public') {
      args.isPublic = true;
    } else if (!token.startsWith('--') && !args.file) {
      args.file = path.resolve(token);
    }
  }
  return args;
}

function extractDiagramData(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  if (filePath.toLowerCase().endsWith('.json')) {
    return JSON.parse(raw);
  }

  // Prefer the standard <script id="diagram-data" type="application/json"> block.
  const scriptMatch = raw.match(/<script\s+[^>]*id=["']diagram-data["'][^>]*>([\s\S]*?)<\/script>/i);
  if (scriptMatch) {
    return JSON.parse(scriptMatch[1].trim());
  }

  const marker = 'const DIAGRAM_DATA =';
  const idx = raw.indexOf(marker);
  if (idx === -1) {
    throw new Error('Could not find <script id="diagram-data" type="application/json"> or "const DIAGRAM_DATA =" inside HTML file.');
  }

  const start = raw.indexOf('{', idx + marker.length);
  if (start === -1) {
    throw new Error('Could not find opening "{" for DIAGRAM_DATA.');
  }

  // Balance braces safely while respecting strings and escapes.
  let depth = 0;
  let inString = false;
  let quote = '';
  let escaped = false;
  let end = -1;

  for (let i = start; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inString) {
      if (ch === '\\') escaped = true;
      else if (ch === quote) inString = false;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }

  if (end === -1) {
    throw new Error('Unbalanced braces while extracting DIAGRAM_DATA from HTML.');
  }

  return JSON.parse(raw.slice(start, end));
}

function countFlowchartEdgesAndLabels(mermaid) {
  const edges = [];
  const lines = mermaid.split(/\r?\n/);
  const edgeRe = /-->|-.->|==>|---|-\.-/;
  const labelRe = /\|"([^"]*)"\||\|([^|]+)\|/;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('%%') || trimmed.startsWith('classDef') || trimmed.startsWith('class ') || trimmed.startsWith('click ')) {
      continue;
    }
    if (!edgeRe.test(trimmed)) continue;
    const match = trimmed.match(labelRe);
    const label = match ? (match[1] ?? match[2] ?? '').trim() : '';
    edges.push({ line: trimmed, label });
  }
  return edges;
}

function extractFlowchartNodeIds(mermaid) {
  const ids = new Set();
  const lines = mermaid.split(/\r?\n/);
  const nodeDefRe = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:\(\(|\(\[|\[\(|\[\[|\[|\(|\{)/;

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed === 'end' ||
      trimmed.startsWith('%%') ||
      /^(?:flowchart|graph|subgraph|classDef|class|click|style|linkStyle|direction)\s+/i.test(trimmed)
    ) {
      continue;
    }
    const m = trimmed.match(nodeDefRe);
    if (m) ids.add(m[1]);
  }
  return ids;
}

function validatePublicText(text, scopeLabel, warnings) {
  const value = String(text || '');
  if (!value) return;
  if (PUBLIC_FILE_EXT_RE.test(value)) {
    const m = value.match(PUBLIC_FILE_EXT_RE);
    warnings.push(`[public] ${scopeLabel} exposes filename/extension "${m[0]}". Replace with a logical label.`);
  }
  if (PUBLIC_HEADER_RE.test(value)) {
    const m = value.match(PUBLIC_HEADER_RE);
    warnings.push(`[public] ${scopeLabel} exposes auth/header name "${m[0].trim()}". Replace with a generic label (e.g. "Signed Webhook").`);
  }
  if (PUBLIC_CRON_RE.test(value)) {
    const m = value.match(PUBLIC_CRON_RE);
    warnings.push(`[public] ${scopeLabel} exposes cron schedule "${m[0]}". Replace with "Scheduled Daily Job".`);
  }
  if (PUBLIC_TABLE_COUNT_RE.test(value)) {
    const m = value.match(PUBLIC_TABLE_COUNT_RE);
    warnings.push(`[public] ${scopeLabel} exposes table count "${m[0]}". Omit internal sizing in public diagrams.`);
  }
  if (PUBLIC_VERSION_RE.test(value)) {
    const m = value.match(PUBLIC_VERSION_RE);
    warnings.push(`[public] ${scopeLabel} exposes exact version "${m[0]}". Keep broad tech names only.`);
  }
}

function validate(data, rootDir, forcePublic = false) {
  const errors = [];
  const warnings = [];

  if (!data || typeof data !== 'object') {
    errors.push('DIAGRAM_DATA must be a JSON object.');
    return { errors, warnings, stats: {} };
  }

  const isPublic = forcePublic || data.audience === 'public';

  const requiredFields = isPublic ? ['repo', 'summary', 'views', 'nodes'] : ['repo', 'branch', 'summary', 'views', 'nodes'];
  for (const field of requiredFields) {
    if (!(field in data)) {
      errors.push(`Missing top-level field: "${field}".`);
    }
  }

  if ('techStack' in data) {
    if (!Array.isArray(data.techStack)) {
      errors.push('techStack must be an array of { layer, items[] } objects.');
    } else {
      for (let i = 0; i < data.techStack.length; i++) {
        const group = data.techStack[i];
        if (!group || typeof group !== 'object' || typeof group.layer !== 'string' || !group.layer.trim() || !Array.isArray(group.items) || group.items.length === 0) {
          errors.push(`techStack[${i}] must include a non-empty "layer" string and non-empty "items" array.`);
        } else if (isPublic) {
          for (const item of group.items) {
            if (typeof item === 'string' && PUBLIC_VERSION_RE.test(item)) {
              warnings.push(`[public] techStack[${i}] exposes exact version "${item}". Keep broad stack names only.`);
            }
          }
        }
      }
    }
  } else if (isPublic) {
    warnings.push('[public] Missing "techStack" summary. Include { layer, items[] } so public readers can see the stack.');
  }

  const views = Array.isArray(data.views) ? data.views : [];
  const nodes = data.nodes && typeof data.nodes === 'object' ? data.nodes : {};
  const nodeIds = Object.keys(nodes);
  const viewIds = new Set();

  if (views.length === 0) {
    errors.push('views must contain at least one diagram view.');
  }

  for (const view of views) {
    const vid = view?.id || '<missing-id>';
    if (viewIds.has(vid)) {
      errors.push(`Duplicate view id: "${vid}".`);
    }
    viewIds.add(vid);

    if (!VALID_VIEW_TYPES.has(view?.type)) {
      errors.push(`View "${vid}" has invalid type "${view?.type}". Expected flowchart, sequence, er, or state.`);
    }

    if (typeof view?.mermaid !== 'string' || view.mermaid.trim().length === 0) {
      errors.push(`View "${vid}" has empty mermaid source.`);
      continue;
    }

    if (RAW_HTML_RE.test(view.mermaid)) {
      errors.push(`View "${vid}" contains raw HTML tags inside Mermaid source (breaks portability/strict mode).`);
    }

    if (view.mermaid.includes('\u2014')) {
      warnings.push(`View "${vid}" contains an em-dash (U+2014). Prefer ":", "-", or parentheses.`);
    }

    if (isPublic) {
      validatePublicText(view.mermaid, `View "${vid}" mermaid`, warnings);
    }

    if (view.type === 'flowchart') {
      const flowNodeIds = extractFlowchartNodeIds(view.mermaid);
      for (const id of flowNodeIds) {
        if (RESERVED_IDS.has(id.toLowerCase())) {
          errors.push(`View "${vid}" uses reserved Mermaid node ID: "${id}".`);
        }
      }

      // Check L1 overview node budget (12-22 ideal, warn outside range).
      if (vid === 'overview' || views.indexOf(view) === 0) {
        if (flowNodeIds.size > 22) {
          warnings.push(`Overview view "${vid}" defines ${flowNodeIds.size} nodes (recommended max: 22 for readability).`);
        } else if (flowNodeIds.size < 6) {
          warnings.push(`Overview view "${vid}" defines only ${flowNodeIds.size} nodes (consider adding real layers/boundaries).`);
        }
      }

      const edges = countFlowchartEdgesAndLabels(view.mermaid);
      for (const edge of edges) {
        if (edge.label) {
          const words = edge.label.split(/\s+/).filter(Boolean);
          if (words.length > 4) {
            warnings.push(`View "${vid}" edge label "${edge.label}" has ${words.length} words (recommended <= 4).`);
          }
        }
      }
    }
  }

  let verifiedPaths = 0;
  let missingPaths = 0;

  for (const id of nodeIds) {
    if (RESERVED_IDS.has(id.toLowerCase())) {
      errors.push(`nodes map uses reserved Mermaid ID: "${id}".`);
    }
    const meta = nodes[id];
    if (!meta || typeof meta !== 'object') {
      errors.push(`Node "${id}" metadata must be an object.`);
      continue;
    }

    if (!meta.label || typeof meta.label !== 'string') {
      errors.push(`Node "${id}" is missing a string label.`);
    } else if (isPublic) {
      validatePublicText(meta.label, `Node "${id}" label`, warnings);
    }
    if (!VALID_LAYERS.has(meta.layer)) {
      warnings.push(`Node "${id}" has non-standard layer "${meta.layer}". Expected one of: ${Array.from(VALID_LAYERS).join(', ')}.`);
    }
    if (!meta.summary || typeof meta.summary !== 'string') {
      warnings.push(`Node "${id}" is missing a summary.`);
    } else if (isPublic) {
      validatePublicText(meta.summary, `Node "${id}" summary`, warnings);
    }

    if (meta.connections && typeof meta.connections === 'object') {
      for (const dir of ['in', 'out']) {
        const list = Array.isArray(meta.connections[dir]) ? meta.connections[dir] : [];
        for (const target of list) {
          if (!(target in nodes)) {
            errors.push(`Node "${id}" connections.${dir} references unknown node "${target}".`);
          }
        }
      }
    }

    const paths = Array.isArray(meta.paths) ? meta.paths : [];
    if (paths.length === 0 && !isPublic) {
      warnings.push(`Node "${id}" has no mapped repository paths.`);
    }
    for (const p of paths) {
      if (!p || typeof p.path !== 'string' || !p.path.trim()) {
        errors.push(`Node "${id}" has an invalid path entry.`);
        continue;
      }
      if (isPublic) {
        warnings.push(`[public] Node "${id}" includes source path "${p.path}". Omit private paths in public showcase exports.`);
      }
      if (rootDir) {
        const candidate = path.resolve(rootDir, p.path);
        if (!fs.existsSync(candidate)) {
          errors.push(`Node "${id}" maps to missing path on disk: "${p.path}".`);
          missingPaths++;
        } else {
          verifiedPaths++;
        }
      }
    }
  }

  return {
    errors,
    warnings,
    stats: {
      mode: isPublic ? 'public' : 'internal',
      views: views.length,
      nodes: nodeIds.length,
      verifiedPaths: rootDir ? verifiedPaths : null,
      missingPaths: rootDir ? missingPaths : null,
    },
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error('Usage: node validate-diagram.mjs <diagram.json|explorer.html> [--root <repoDir>] [--public] [--strict]');
    process.exit(2);
  }
  if (!fs.existsSync(args.file)) {
    console.error(`File not found: ${args.file}`);
    process.exit(2);
  }
  if (args.root && !fs.existsSync(args.root)) {
    console.error(`Root directory not found: ${args.root}`);
    process.exit(2);
  }

  let data;
  try {
    data = extractDiagramData(args.file);
  } catch (err) {
    console.error(`[FAIL] Could not parse diagram input: ${err.message}`);
    process.exit(1);
  }

  const { errors, warnings, stats } = validate(data, args.root, args.isPublic);

  console.log(`=== repo-diagram validation (${stats.mode || 'internal'}): ${path.basename(args.file)} ===`);
  console.log(`Views: ${stats.views ?? 0} | Nodes: ${stats.nodes ?? 0}` + (stats.verifiedPaths !== null ? ` | Paths verified: ${stats.verifiedPaths} | Missing: ${stats.missingPaths}` : ''));

  for (const w of warnings) {
    console.log(`[WARN] ${w}`);
  }
  for (const e of errors) {
    console.log(`[FAIL] ${e}`);
  }

  const failed = errors.length > 0 || (args.strict && warnings.length > 0);
  if (failed) {
    console.log(`\nValidation FAILED (${errors.length} errors, ${warnings.length} warnings).`);
    process.exit(1);
  }

  console.log(`\nValidation PASSED (0 errors, ${warnings.length} warnings).`);
}

main();
