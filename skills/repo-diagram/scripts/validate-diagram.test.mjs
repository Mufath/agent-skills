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

test('passes clean public showcase diagram with techStack and no file paths', () => {
  withTempDir((dir) => {
    const jsonPath = path.join(dir, 'public.json');
    fs.writeFileSync(
      jsonPath,
      JSON.stringify({
        audience: 'public',
        repo: 'Community Board',
        summary: 'Public system overview',
        techStack: [
          { layer: 'Frontend', items: ['Astro', 'React'] },
          { layer: 'Backend', items: ['Hono', 'Cloudflare Workers'] },
        ],
        views: [
          {
            id: 'overview',
            label: 'Overview',
            type: 'flowchart',
            mermaid: [
              'flowchart TB',
              '  user_actor(("User"))',
              '  web_app["Web Portal"]',
              '  api_srv["API Gateway"]',
              '  db_main[("Relational DB")]',
              '  ext_hook["Webhook Provider"]',
              '  job_daily["Scheduled Daily Job"]',
              '  user_actor -->|"Submits"| web_app',
              '  web_app -->|"HTTPS JSON"| api_srv',
              '  api_srv -->|"Queries"| db_main',
              '  ext_hook -->|"Signed Webhook"| api_srv',
              '  job_daily -->|"Cleanup"| db_main',
            ].join('\n'),
          },
        ],
        nodes: {
          user_actor: { label: 'User', layer: 'client', summary: 'Reads and submits updates', connections: { in: [], out: ['web_app'] } },
          web_app: { label: 'Web Portal', layer: 'client', summary: 'Responsive web interface', connections: { in: ['user_actor'], out: ['api_srv'] } },
          api_srv: { label: 'API Gateway', layer: 'backend', summary: 'Validates requests and applies rules', connections: { in: ['web_app', 'ext_hook'], out: ['db_main'] } },
          db_main: { label: 'Relational DB', layer: 'data', summary: 'Stores application records safely', connections: { in: ['api_srv', 'job_daily'], out: [] } },
          ext_hook: { label: 'Webhook Provider', layer: 'external', summary: 'Sends signed payment notifications', connections: { in: [], out: ['api_srv'] } },
          job_daily: { label: 'Scheduled Daily Job', layer: 'infra', summary: 'Runs routine maintenance tasks', connections: { in: [], out: ['db_main'] } },
        },
      })
    );
    const res = runValidator([jsonPath, '--strict']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /\(public\)/);
    assert.match(res.stdout, /Validation PASSED/);
  });
});

test('flags leaked internals and missing techStack in --public mode', () => {
  withTempDir((dir) => {
    const jsonPath = path.join(dir, 'leaky-public.json');
    fs.writeFileSync(
      jsonPath,
      JSON.stringify({
        repo: 'demo/private',
        branch: 'main',
        summary: 'Too detailed for public',
        views: [
          {
            id: 'overview',
            label: 'Overview',
            type: 'flowchart',
            mermaid: [
              'flowchart TB',
              '  user_actor(("User"))',
              '  api_srv["Admin API (admin.ts)"]',
              '  db_main[("DB (19 tables)")]',
              '  cron_job["Daily Cron (0 19 * * *)"]',
              '  hook_src["Webhook Source"]',
              '  sec_mw["Hono (hono@4.13.19)"]',
              '  user_actor --> api_srv',
              '  hook_src -->|"X-Webhook-Token"| api_srv',
              '  api_srv --> db_main',
              '  cron_job --> db_main',
              '  api_srv --> sec_mw',
            ].join('\n'),
          },
        ],
        nodes: {
          api_srv: { label: 'Admin API', layer: 'backend', summary: 'Admin endpoints', paths: [{ path: 'worker/admin.ts', kind: 'file' }], connections: { in: [], out: [] } },
        },
      })
    );
    const res = runValidator([jsonPath, '--public', '--strict']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /Missing "techStack"/i);
    assert.match(res.stdout, /admin\.ts/i);
    assert.match(res.stdout, /X-Webhook-Token/i);
    assert.match(res.stdout, /0 19 \* \* \*/);
    assert.match(res.stdout, /19 tables/i);
    assert.match(res.stdout, /hono@4\.13\.19/i);
    assert.match(res.stdout, /worker\/admin\.ts/i);
  });
});
