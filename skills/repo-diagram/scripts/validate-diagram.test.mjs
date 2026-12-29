import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const validatorPath = path.join(__dirname, 'validate-diagram.mjs');

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-diagram-test-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runValidator(args) {
  return spawnSync(process.execPath, [validatorPath, ...args], { encoding: 'utf8' });
}

test('passes valid JSON-IR with verified paths on disk', () => {
  withTempDir((dir) => {
    fs.writeFileSync(path.join(dir, 'index.js'), 'export {};\n');
    const jsonPath = path.join(dir, 'diagram.json');
    fs.writeFileSync(
      jsonPath,
      JSON.stringify({
        repo: 'demo/app',
        branch: 'main',
        summary: 'Minimal test diagram',
        views: [
          {
            id: 'overview',
            label: 'Overview',
            type: 'flowchart',
            mermaid: 'flowchart TB\n  api_srv["API"]\n  db_main[("DB")]\n  api_srv -->|"SQL"| db_main',
          },
        ],
        nodes: {
          api_srv: { label: 'API', layer: 'backend', summary: 'Main API', paths: [{ path: 'index.js', kind: 'file' }], connections: { in: [], out: ['db_main'] } },
          db_main: { label: 'DB', layer: 'data', summary: 'Database', paths: [{ path: 'index.js', kind: 'file' }], connections: { in: ['api_srv'], out: [] } },
        },
      })
    );
    const res = runValidator([jsonPath, '--root', dir]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /Validation PASSED/);
  });
});

test('passes embedded <script id="diagram-data"> HTML format', () => {
  withTempDir((dir) => {
    const htmlPath = path.join(dir, 'explorer.html');
    const payload = {
      repo: 'demo/html',
      branch: 'main',
      summary: 'Embedded HTML check',
      views: [{ id: 'seq', label: 'Seq', type: 'sequence', mermaid: 'sequenceDiagram\n  A->>B: Ping' }],
      nodes: { a: { label: 'A', layer: 'client', summary: 'Caller', paths: [{ path: 'README.md', kind: 'file' }], connections: { in: [], out: [] } } },
    };
    fs.writeFileSync(htmlPath, `<html><script id="diagram-data" type="application/json">${JSON.stringify(payload)}</script></html>`);
    const out = execFileSync(process.execPath, [validatorPath, htmlPath], { encoding: 'utf8' });
    assert.match(out, /Validation PASSED/);
  });
});

test('fails on missing paths, reserved Mermaid IDs, raw HTML, and dangling edges', () => {
  withTempDir((dir) => {
    const jsonPath = path.join(dir, 'bad.json');
    fs.writeFileSync(
      jsonPath,
      JSON.stringify({
        repo: 'demo/bad',
        branch: 'main',
        summary: 'Broken diagram',
        views: [
          {
            id: 'overview',
            label: 'Overview',
            type: 'flowchart',
            mermaid: 'flowchart TB\n  end["Bad<br/>HTML"]\n  api_srv["API"]\n  api_srv --> end',
          },
        ],
        nodes: {
          api_srv: { label: 'API', layer: 'backend', summary: 'Main', paths: [{ path: 'does-not-exist.ts', kind: 'file' }], connections: { in: [], out: ['ghost_node'] } },
        },
      })
    );
    const res = runValidator([jsonPath, '--root', dir]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /raw HTML/i);
    assert.match(res.stdout, /reserved Mermaid node ID/i);
    assert.match(res.stdout, /unknown node "ghost_node"/i);
    assert.match(res.stdout, /missing path on disk/i);
  });
});
