import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const validatorPath = path.join(__dirname, 'validate-geojson.mjs');

function withGeoJson(obj, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'geo-val-test-'));
  const filePath = path.join(dir, 'sample.geojson');
  fs.writeFileSync(filePath, JSON.stringify(obj), 'utf8');
  try {
    return fn(filePath);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runValidator(args) {
  return spawnSync(process.execPath, [validatorPath, ...args], { encoding: 'utf8' });
}

test('passes clean urban LineString inside bbox', () => {
  const fc = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'Jl. Darmo' },
        geometry: {
          type: 'LineString',
          coordinates: [
            [112.7390, -7.2915],
            [112.7392, -7.2895],
            [112.7395, -7.2875],
            [112.7399, -7.2855],
          ],
        },
      },
    ],
  };
  withGeoJson(fc, (filePath) => {
    const res = runValidator([filePath, '--bbox', '112.55,-7.45,112.90,-7.15', '--strict']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /Check PASSED/);
  });
});

test('fails on out-of-range swapped [lat, lng] coordinates', () => {
  const fc = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'Swapped Corridor' },
        geometry: {
          type: 'LineString',
          coordinates: [
            [-7.2885, 112.7390],
            [-7.2905, 112.7428],
          ],
        },
      },
    ],
  };
  withGeoJson(fc, (filePath) => {
    const res = runValidator([filePath]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /coord-out-of-range/);
    assert.match(res.stdout, /swapped/i);
  });
});

test('fails on valid-range [lat, lng] swap detected by --bbox', () => {
  const feature = {
    type: 'Feature',
    properties: { id: 'EU-01' },
    geometry: {
      type: 'Point',
      coordinates: [52.52, 13.405], // [lat, lng] for Berlin
    },
  };
  withGeoJson(feature, (filePath) => {
    const res = runValidator([filePath, '--bbox', '13.0,52.3,13.8,52.7']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /coord-outside-bbox/);
    assert.match(res.stdout, /probable \[lat, lng\] bug/i);
  });
});

test('warns on U-turn reversal spike and duplicate vertex, fails under --strict', () => {
  const feature = {
    type: 'Feature',
    properties: { id: 'SPIKE-01' },
    geometry: {
      type: 'LineString',
      coordinates: [
        [112.7390, -7.2900],
        [112.7390, -7.2900],
        [112.7390, -7.2890],
        [112.73905, -7.2899],
      ],
    },
  };
  withGeoJson(feature, (filePath) => {
    const res = runValidator([filePath, '--strict']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /duplicate-coord/);
    assert.match(res.stdout, /u-turn-spike/);
  });
});

test('fails on unclosed Polygon ring', () => {
  const feature = {
    type: 'Feature',
    properties: { id: 'HEX-01' },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [112.7390, -7.2885],
          [112.7428, -7.2905],
          [112.7428, -7.2940],
          [112.7390, -7.2960],
        ],
      ],
    },
  };
  withGeoJson(feature, (filePath) => {
    const res = runValidator([filePath]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /unclosed-ring/);
  });
});
