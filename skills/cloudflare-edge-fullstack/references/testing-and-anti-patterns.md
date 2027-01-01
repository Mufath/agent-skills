# Shared D1 Testing & Anti-Patterns

## 1. Test Against Real SQLite, Not Mocked ORMs

Mocking Drizzle query builders hides the bugs that actually hurt in production: broken foreign keys, violated partial unique indexes, non-atomic batch updates, and invalid SQL migrations.

Use Node 22+'s built-in `node:sqlite` (`DatabaseSync(':memory:')`) via [assets/d1-test-harness.ts](../assets/d1-test-harness.ts):
- Keep **one single shared helper** (`tests/helpers/d1.ts`) imported by every integration test file.
- Discover and sort `migrations/*.sql` dynamically with `readdirSync` (excluding `seed.sql` unless requested).
- Always run `PRAGMA foreign_keys = ON;`.
- Wrap `batch(statements)` inside real `BEGIN` / `COMMIT` / `ROLLBACK` transactions instead of `Promise.all(...)`.

Why this matters (real lesson from a production edge app):
- When `createTestD1()` was copy-pasted across test files, one suite silently fell behind (`0000`-`0011`, missing `0012_security_hardening.sql`) and used `Promise.all` for `batch()`, masking constraint and rollback differences compared to the newer hardening test suite.

## 2. Automated Security & Parity Tests (Scale by Tier)

Match test depth to the app's risk tier instead of writing heavy boilerplate for tiny apps:

- **Tier 1 (MVP / Internal):** happy-path validation tests + sanitized error checks.
- **Tier 2 (Standard Public App):**
  - Core D1 flows via `createTestD1()`.
  - Cacheable route cookie silence (`Set-Cookie` absent on `/api/public/*`).
  - Webhook signature, idempotency, and `test-` event handling (if webhooks exist).
  - Non-prod endpoint isolation (`/api/auth/dev-login` returns `404` in production/non-loopback, if present).
- **Tier 3 (High-Trust / Anonymous / Moderated):** add all of the following where relevant:
  - **Header & config parity:** parse `public/_headers` and assert CSP matches Worker middleware; check `workers_dev === false` and `preview_urls === false` in `wrangler.jsonc`.
  - **Concurrency / double-strike guards:** fire two parallel approve/reject/revoke calls on the same item and verify only one succeeds and strike count increments once.
  - **Media binding:** verify mismatched `mediaUrl`/`mediaPublicId` and reused `mediaPublicId` are rejected.
  - **Admin safety & FK deletion:** verify moderators cannot sanction Superadmins/self, deleting an admin cleans FK links without losing audit logs, and the last Superadmin cannot be removed.

## 3. Maintainability Anti-Patterns to Catch Early

Keep solo/small-team edge repos fast to navigate by watching these thresholds:

| Smell Observed in Practice | Threshold | Fix |
| :--- | :--- | :--- |
| Monolithic route file (e.g., all admin endpoints in one `admin.ts`) | **> 600-800 lines** | Split into `routes/admin/queue.ts`, `senders.ts`, `taxonomy.ts`, `ig.ts`, `donations.ts`, composed by a thin `routes/admin/index.ts`. |
| Giant interactive React portal / experience component | **> 600-800 lines** | Extract per-tab / per-slide components, custom hooks for state machines, and pure logic modules. |
| Single giant dev-preview mock file | **> 600 lines** | Split fixtures per domain (`dev-preview/messages.ts`, `admin.ts`, `wrapped.ts`). |
| Copy-pasted D1 test shims / migration lists | **>= 2 files** | Centralize into `tests/helpers/d1.ts` with dynamic `readdirSync`. |
| Duplicated CSP strings in middleware and `public/_headers` | **Any drift** | Generate `_headers` during build OR lock both with a strict equality unit test. |
| Long manual `run_worker_first` route list in `wrangler.jsonc` | **Every new page** | Keep a single route checklist (or test) verifying every `src/pages/*.astro` file is covered if it needs Worker middleware. |

## 4. Keep Shared Contracts in `shared/`

Put Zod schemas, DTO types, pure triage rules, formatters, and username/URL normalizers inside `shared/` (aliased as `@shared/*`) so frontend validation, backend enforcement, and unit tests execute the exact same source of truth.
