import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface CreateTestD1Options {
  /** Directory containing numbered SQL migrations (defaults to `<cwd>/migrations`). */
  readonly migrationsDir?: string;
  /** Optional seed file path relative to cwd (e.g. `migrations/seed.sql`). */
  readonly seedFile?: string;
}

/**
 * Creates a real in-memory SQLite D1Database shim backed by Node 22+ `node:sqlite`.
 *
 * Key guarantees:
 * - Dynamically loads all sorted `*.sql` migrations (excludes `seed.sql` unless requested)
 *   so no test suite silently drifts behind newly added security migrations.
 * - Enables `PRAGMA foreign_keys = ON`.
 * - Wraps `batch()` in a real SQLite transaction (`BEGIN` / `COMMIT` / `ROLLBACK`).
 */
export function createTestD1(options: CreateTestD1Options = {}): D1Database {
  const sqlite = new DatabaseSync(':memory:');
  const migrationsDir = options.migrationsDir ?? resolve(process.cwd(), 'migrations');

  const migrationFiles = readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql') && file.toLowerCase() !== 'seed.sql')
    .sort((a, b) => a.localeCompare(b));

  sqlite.exec('PRAGMA foreign_keys = ON;');
  for (const file of migrationFiles) {
    sqlite.exec(readFileSync(resolve(migrationsDir, file), 'utf8'));
  }

  if (options.seedFile) {
    sqlite.exec(readFileSync(resolve(process.cwd(), options.seedFile), 'utf8'));
  }

  const normalizeParam = (value: unknown): string | number | bigint | Uint8Array | null => {
    if (value === undefined || value === null) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'bigint' ||
      value instanceof Uint8Array
    ) {
      return value;
    }
    return String(value);
  };

  const makeStatement = (query: string, params: unknown[] = []) => ({
    bind(...nextParams: unknown[]) {
      return makeStatement(query, nextParams);
    },
    async all() {
      const prepared = sqlite.prepare(query);
      const rows = prepared.all(...params.map(normalizeParam)) as Record<string, unknown>[];
      return { results: rows, success: true, meta: {} };
    },
    async raw() {
      const prepared = sqlite.prepare(query);
      prepared.setReturnArrays(true);
      return prepared.all(...params.map(normalizeParam)) as unknown as unknown[][];
    },
    async first(colName?: string) {
      const prepared = sqlite.prepare(query);
      const row = prepared.get(...params.map(normalizeParam)) as
        | Record<string, unknown>
        | undefined;
      if (!row) return null;
      return colName ? (row[colName] ?? null) : row;
    },
    async run() {
      const prepared = sqlite.prepare(query);
      prepared.run(...params.map(normalizeParam));
      return { results: [], success: true, meta: {} };
    },
  });

  return {
    prepare(query: string) {
      return makeStatement(query);
    },
    async batch(statements: Array<{ run(): Promise<unknown> }>) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of statements) {
          results.push(await stmt.run());
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
    async exec(sqlText: string) {
      sqlite.exec(sqlText);
      return { count: 1, duration: 0 };
    },
  } as unknown as D1Database;
}
