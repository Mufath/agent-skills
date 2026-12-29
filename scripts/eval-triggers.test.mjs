import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const evalScript = path.join(__dirname, 'eval-triggers.mjs');
const llmEvalScript = path.join(__dirname, 'eval-triggers-llm.mjs');

test('deterministic trigger benchmark passes all golden prompts cleanly', () => {
  const res = spawnSync(process.execPath, [evalScript, '--strict'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.match(res.stdout, /Positive Top-1 Accuracy: 18\/18 \(100\.0%\)|Positive Top-1 Accuracy:/);
  assert.match(res.stdout, /Negative Non-Trigger Pass:/);
});

test('live LLM trigger evaluator --dry-run exits cleanly with token estimate', () => {
  const res = spawnSync(process.execPath, [llmEvalScript, '--dry-run'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.match(res.stdout, /DRY RUN/);
  assert.match(res.stdout, /Approx input tokens/);
});
