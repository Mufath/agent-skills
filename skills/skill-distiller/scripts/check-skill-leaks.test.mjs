import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scannerPath = path.join(__dirname, 'check-skill-leaks.mjs');

function withSkillDir(files, fn) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-distiller-test-'));
  const skillDir = path.join(root, 'sample-skill');
  fs.mkdirSync(skillDir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(skillDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
  try {
    return fn(skillDir);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

function runScan(args) {
  return spawnSync(process.execPath, [scannerPath, ...args], { encoding: 'utf8' });
}

test('passes a clean universal skill with valid frontmatter', () => {
  withSkillDir(
    {
      'SKILL.md': '---\nname: sample-skill\ndescription: Clean universal sample skill.\n---\n\n# Sample Skill\n\nConcise rules.\n',
      'references/guide.md': '# Guide\n\nUse generic entity names like tenantId.\n',
    },
    (skillDir) => {
      const res = runScan([skillDir, '--deny-terms', 'SecretClient,acme.internal', '--strict']);
      assert.equal(res.status, 0, res.stdout + res.stderr);
      assert.match(res.stdout, /Leak scan PASSED/);
    }
  );
});

test('fails on leaked project terms, local paths, em-dash, and mismatched frontmatter', () => {
  withSkillDir(
    {
      'SKILL.md': '---\nname: wrong-name\ndescription: Bad skill.\n---\n\nSee SecretClient \u2014 stored at C:\\Users\\dev\\secret.txt\n',
      'references/leak.md': 'Open file:///tmp/internal.md for details.\n',
    },
    (skillDir) => {
      const res = runScan([skillDir, '--deny-terms', 'SecretClient', '--strict']);
      assert.equal(res.status, 1);
      assert.match(res.stdout, /name-mismatch/);
      assert.match(res.stdout, /project-term-leak/);
      assert.match(res.stdout, /em-dash/);
      assert.match(res.stdout, /local-path-win-user-path/);
      assert.match(res.stdout, /local-path-file-uri/);
    }
  );
});

test('fails when SKILL.md exceeds 200 lines', () => {
  const longBody = Array.from({ length: 205 }, (_, i) => `Rule ${i + 1}`).join('\n');
  withSkillDir(
    {
      'SKILL.md': `---\nname: sample-skill\ndescription: Too long.\n---\n${longBody}\n`,
    },
    (skillDir) => {
      const res = runScan([skillDir]);
      assert.equal(res.status, 1);
      assert.match(res.stdout, /skill-md-too-long/);
    }
  );
});
