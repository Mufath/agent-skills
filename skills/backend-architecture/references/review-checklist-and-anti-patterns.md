# Architecture Review Checklists & Anti-Pattern Catalog

## 1. Pre-Coding Design Checklist

Run before scaffolding a new backend or major module:
- [ ] **Tier stated explicitly:** Tier 1 (MVP), Tier 2 (Production SaaS/Web), or Tier 3 (High-Trust / Async-Heavy)?
- [ ] **Core boundaries mapped:** Which modules own which tables? No cross-module internal repo imports?
- [ ] **Stack justified:** Runtime, DB, storage, and async mechanism match actual workload constraints (not hype)?
- [ ] **Data integrity planned:** Explicit `status` transitions, DB unique/partial unique constraints, UTC timestamps, integer money units?
- [ ] **Failure modes listed:** What happens if the DB is slow, a third-party API times out, a webhook fires twice, or a user clicks submit twice?
- [ ] **AuthZ model defined:** Default deny, RBAC/capability checks, and resource ownership scoping planned?
- [ ] **Privacy & retention clear:** Collecting only needed PII? Log redaction and deletion rules decided?

## 2. Pre-PR / Code Review Checklist

- [ ] **Boundary validation:** Every request body, query param, path param, and webhook payload validated with strict allowlist schemas?
- [ ] **No unbounded lists or missing indexes:** List endpoints paginated with a server-side `limit` cap; `WHERE`/`ORDER BY` shapes indexed?
- [ ] **No external HTTP inside DB transactions:** Slow SDK/webhook calls moved outside `BEGIN...COMMIT`?
- [ ] **Timeouts on outbound calls:** Every external `fetch`/SDK call has an explicit timeout?
- [ ] **Atomic transitions & idempotency:** Concurrent clicks/retries cannot double-charge, double-strike, or duplicate records?
- [ ] **Scoped writes & server-derived values:** Every read/write scopes by tenant/owner ID, totals/prices/discounts are recomputed server-side from authoritative records, and balances/stock decrement atomically inside the transaction?
- [ ] **Safe errors & logging:** Generic client error envelope with stable `code`; structured server log without PII/secrets?
- [ ] **Real-DB tests updated:** Migrations and edge cases tested against real SQLite/Postgres via one shared fixture?
- [ ] **File size healthy:** Did any file bloat past ~500-800 lines with mixed responsibilities?

## 3. Pre-Release Checklist (Tier 2-3)

- [ ] Config/env validation fails fast on missing or weak secrets; zero dev bypass routes reachable in production.
- [ ] Security headers, CORS, CSRF, and rate limits verified on live staging/preview.
- [ ] Public cached endpoints emit zero `Set-Cookie` and leak zero per-user data.
- [ ] Migrations follow expand-and-contract (safe while old and new code overlap) and deduplicate before new unique indexes.
- [ ] Health endpoint, error alerting, backup schedule, and cost caps on metered APIs are active.
- [ ] Rollback or feature-flag kill switch is documented and tested.

## 4. Backend Anti-Pattern Catalog

| Anti-Pattern | Symptom | Fix |
| :--- | :--- | :--- |
| **God File / Fat Controller** | One `admin.ts` or `ordersController.js` grows past 1,000-3,000 lines mixing HTTP parsing, SQL, business rules, and notifications | Split by sub-domain into focused `routes -> service -> repo` modules |
| **Distributed Monolith** | Microservices that share a database, must deploy together, or fail synchronously in long RPC chains | Merge back into a Modular Monolith or decouple via async events + strict contracts |
| **Premature Microservices / Kafka** | 1-2 developers running 6 services, Kubernetes, and Kafka for a 100-user CRUD app | Consolidate to a single Modular Monolith + lightweight cron/queue |
| **Anemic Check-Then-Write** | `const exists = await find(); if (!exists) await insert();` fails under double-click race conditions | Add DB `UNIQUE` / partial unique index + `ON CONFLICT DO NOTHING` or atomic `UPDATE ... WHERE status = ?` |
| **Boolean Flag Soup** | `is_approved`, `is_rejected`, `is_archived`, `is_paid` allowing impossible combinations (`approved=true && rejected=true`) | Replace with a single `status` column + explicit transition table |
| **N+1 Query Explosion** | Fetching 100 rows then firing 100 separate SQL queries inside a loop | Use `JOIN`, `WHERE id IN (...)` batching, or DataLoader |
| **Unbounded Query** | `SELECT * FROM messages` returning every row ever written, causing OOM as data grows | Enforce cursor/offset pagination with a max `limit` (e.g., 100) |
| **External Call Inside DB Transaction** | Calling Stripe/SMTP/S3 while holding an open transaction/row lock | Commit DB state + outbox record first, then call external API outside the transaction |
| **Silent Error Swallowing** | `catch (e) {}` hiding failed writes, dropped webhooks, or corrupted state | Log structured context (without PII), return proper error or push to retry/DLQ |
| **Drifted Test Fixtures** | Copy-pasting DB test setup/migration lists across files so old suites miss new constraints | Centralize into one shared harness that loads `migrations/*.sql` dynamically |
| **Floats for Money** | Storing prices/balances as `REAL`/`DOUBLE`/`float` causing rounding drift | Store integer minor units (`amount_cents` / `amount_idr`) with explicit currency |
| **ORM Leak / Over-Mocking** | Mocking every DB query call in unit tests instead of running real SQL migrations | Keep pure domain tests unit-level and test persistence against real SQLite/Postgres |
| **Demo Auth Shortcut Leakage** | Storing raw user IDs in unsigned cookies, trusting client-sent `x-user-id` headers, or falling back to `findFirst()` when unauthenticated | Use opaque signed/hashed sessions, fail closed (`401`) on missing auth, and isolate dev preview accounts strictly behind dev-only guards |
| **Unscoped Tenant Writes & Client-Trusted Totals** | Mutating records by ID alone (`where: { productId }`) without `tenantId`/`businessId`, or trusting client-submitted prices, discounts, and totals | Scope every query to the authenticated tenant/owner, recompute prices/totals from DB rows server-side, and guard decrements with atomic conditions |
| **Free-Form String Status Drift** | Unconstrained `String` status columns causing silent casing bugs (`'Active'` vs `'ACTIVE'`, `'Received'` vs `'RECEIVED'`) | Define a single DB enum or shared `as const` union type imported across schema, services, API routes, and UI |
| **Collection/Table Path & Access-Rule Drift** | Security rules/RLS policies target flat paths (`/habits`, `/tasks`) while application code reads nested subcollections or renamed tables (`users/{uid}/habits`), silently breaking prod | Export table/collection paths from one shared SSOT constant and run automated rule/policy tests against the exact query shapes used by app code |
| **Read-Modify-Write Counter Race & Stubbed Logic** | Fetching `total` then writing `total + 1`, or shipping placeholder math (e.g., `Math.min(rows.length, 30)`) disguised as real streaks/metrics | Use atomic DB increments (`INCREMENT` / `FieldValue.increment(1)`) inside mutations and isolate non-trivial domain math in pure, unit-tested helpers |
