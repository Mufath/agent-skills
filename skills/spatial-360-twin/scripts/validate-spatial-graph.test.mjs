import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateSpatialGraph } from './validate-spatial-graph.mjs';

test('validates a clean bidirectional reachable graph with zero issues', () => {
  const graph = {
    default_node: 'A',
    floors: [{ level: 1, scale: { viewbox_width: 1000, viewbox_height: 600 } }],
    nodes: {
      A: {
        floor: 1,
        position_2d: { x: 100, y: 200 },
        panorama: { full: 'assets/a.webp' },
        connections: [{ target_node: 'B' }],
      },
      B: {
        floor: 1,
        position_2d: { x: 400, y: 200 },
        panorama: { full: 'assets/b.webp' },
        connections: [{ target_node: 'A' }],
      },
    },
  };
  const result = validateSpatialGraph(graph);
  assert.equal(result.errors.length, 0);
  assert.equal(result.warnings.length, 0);
  assert.equal(result.nodeCount, 2);
});

test('flags dangling, self-loop, unreachable, out-of-bounds, and asymmetric links', () => {
  const graph = {
    default_node: 'A',
    floors: [{ level: 1, scale: { viewbox_width: 500, viewbox_height: 500 } }],
    nodes: {
      A: {
        floor: 1,
        position_2d: { x: 100, y: 100 },
        panorama: { full: 'assets/a.webp' },
        connections: [{ target_node: 'B' }, { target_node: 'B' }, { target_node: 'A' }, { target_node: 'NOPE' }],
      },
      B: {
        floor: 1,
        position_2d: { x: 800, y: 100 },
        panorama: { full: 'assets/b.webp' },
        connections: [],
      },
      ISOLATED: {
        floor: 1,
        position_2d: { x: 50, y: 50 },
        panorama: { full: 'assets/iso.webp' },
        connections: [],
      },
    },
  };

  const result = validateSpatialGraph(graph);
  assert.ok(result.errors.some((e) => e.includes('outside [0, 500]')));
  assert.ok(result.errors.some((e) => e.includes('self-loop')));
  assert.ok(result.errors.some((e) => e.includes('dangling')));
  assert.ok(result.errors.some((e) => e.includes('unreachable')));
  assert.ok(result.warnings.some((w) => w.includes('duplicate')));
  assert.ok(result.warnings.some((w) => w.includes('Symmetry')));
});

test('checks missing panorama files and oversized static asset budgets', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spatial-check-'));
  try {
    fs.mkdirSync(path.join(tmp, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'assets', 'huge.png'), Buffer.alloc(1024 * 600)); // ~0.59 MB

    const graph = {
      default_node: 'A',
      nodes: {
        A: {
          floor: 1,
          position_2d: { x: 10, y: 10 },
          panorama: { full: 'assets/missing.webp' },
          connections: [],
        },
      },
    };

    const result = validateSpatialGraph(graph, { publicDir: tmp, maxAssetMb: 0.25 });
    assert.ok(result.errors.some((e) => e.includes('missing panorama.full')));
    assert.ok(result.warnings.some((w) => w.includes('Asset budget')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
