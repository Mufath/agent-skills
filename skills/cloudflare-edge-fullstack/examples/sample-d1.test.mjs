// Illustrative sample test running real SQLite constraints via Node 22+ `node:sqlite`.
// Run: node --test skills/cloudflare-edge-fullstack/examples/sample-d1.test.mjs
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

const here = dirname(fileURLToPath(import.meta.url));

function createInMemoryD1() {
  const sqlite = new DatabaseSync(':memory:');
  const migDir = resolve(here, 'migrations');
  const files = readdirSync(migDir).filter((f) => f.endsWith('.sql')).sort();
  sqlite.exec('PRAGMA foreign_keys = ON;');
  for (const file of files) {
    sqlite.exec(readFileSync(resolve(migDir, file), 'utf8'));
  }
  return sqlite;
}

test('enforces foreign keys and rejects orphan submissions', () => {
  const db = createInMemoryD1();
  assert.throws(() => {
    db.prepare(
      "INSERT INTO submissions (id, account_id, title, status, created_at) VALUES (?, ?, ?, 'pending', ?)"
    ).run('sub_1', 'missing_user', 'Hello', '2026-12-29T00:00:00Z');
  }, /FOREIGN KEY constraint failed/);
});

test('partial unique index blocks duplicate pending submission per account', () => {
  const db = createInMemoryD1();
  db.prepare(
    "INSERT INTO accounts (id, email_hash, role, created_at) VALUES (?, ?, 'user', ?)"
  ).run('acc_1', 'sha256_demo_hash', '2026-12-29T00:00:00Z');

  db.prepare(
    "INSERT INTO submissions (id, account_id, title, status, created_at) VALUES (?, ?, ?, 'pending', ?)"
  ).run('sub_1', 'acc_1', 'First draft', '2026-12-29T00:00:00Z');

  assert.throws(() => {
    db.prepare(
      "INSERT INTO submissions (id, account_id, title, status, created_at) VALUES (?, ?, ?, 'pending', ?)"
    ).run('sub_2', 'acc_1', 'Second pending draft', '2026-12-29T00:01:00Z');
  }, /UNIQUE constraint failed/);

  // Once approved, a new pending submission is allowed
  db.prepare("UPDATE submissions SET status = 'approved' WHERE id = 'sub_1'").run();
  db.prepare(
    "INSERT INTO submissions (id, account_id, title, status, created_at) VALUES (?, ?, ?, 'pending', ?)"
  ).run('sub_3', 'acc_1', 'Next submission', '2026-12-29T00:02:00Z');
  const count = db.prepare('SELECT COUNT(*) AS n FROM submissions WHERE account_id = ?').get('acc_1');
  assert.equal(count.n, 2);
});

test('atomic batch transaction rolls back cleanly on constraint failure', () => {
  const db = createInMemoryD1();
  db.exec('BEGIN');
  try {
    db.prepare(
      "INSERT INTO accounts (id, email_hash, role, created_at) VALUES (?, ?, 'user', ?)"
    ).run('acc_rollback', 'sha256_rb', '2026-12-29T00:00:00Z');
    db.prepare(
      "INSERT INTO accounts (id, email_hash, role, created_at) VALUES (?, ?, 'invalid_role', ?)"
    ).run('acc_bad', 'sha256_bad', '2026-12-29T00:00:00Z');
    db.exec('COMMIT');
  } catch {
    db.exec('ROLLBACK');
  }
  const row = db.prepare('SELECT COUNT(*) AS n FROM accounts').get();
  assert.equal(row.n, 0);
});
