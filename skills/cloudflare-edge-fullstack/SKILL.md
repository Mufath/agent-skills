---
name: cloudflare-edge-fullstack
description: >-
  Production architecture, security hardening, and real SQLite testing workflow for single-origin
  full-stack web apps on Cloudflare Workers, Hono, D1 (Drizzle ORM), and static frontends (Astro/React).
  Use when designing, building, auditing, or hardening edge APIs, blind-identity auth, revocable D1
  sessions, public edge caching, webhook verification, signed media uploads, Web Push (VAPID), cron
  cleanups, or D1 integration tests.
---

# Cloudflare Edge Fullstack

Build **single-origin full-stack web apps** on **Cloudflare Workers + Hono + D1 (SQLite/Drizzle)** with **proportional, risk-scoped security**: simple and fast for MVPs, thoroughly hardened when the app handles anonymous submissions, user uploads, payments, or moderation.

*For framework-agnostic backend design (module boundaries, API contracts, state machines, caching, queues, or DB selection), pair this skill with `backend-architecture`.*

## Security Is Risk-Scoped (Never Over-Engineer)

Not every Cloudflare app needs maximum lockdown. **Match the hardening tier to the actual product before writing code:**

| Tier | Best For | What to Apply | What to Skip |
| :--- | :--- | :--- | :--- |
| **Tier 1: Lightweight / MVP** | Personal tools, hackathons, static sites with simple forms, internal dashboards | Single-origin Hono + D1/Drizzle, Zod validation, safe JSON error boundary, secrets via `.dev.vars` / `wrangler secret` | Blind Identity HMAC, CSP parity tests, anti-oracle throttling, `workers_dev: false` (preview URLs are handy here) |
| **Tier 2: Standard Public App** | Login-based apps, SaaS, blogs/directories, webhook/payment receivers | Tier 1 + revocable hashed sessions (or managed auth), CSRF `Origin` checks, no `Set-Cookie` on cached public routes, webhook signature + idempotency, real `node:sqlite` D1 tests for core flows | Blind Identity (keep normal email storage if users need receipts/support), anti-oracle gates, cron media sweeps if no uploads |
| **Tier 3: High-Trust / Anonymous Community** | Anonymous submissions, UGC moderation, ban-evasion risks, user file uploads, high-traffic viral campaigns (e.g., `txtmansa`) | Tier 2 + Blind Identity email normalization + HMAC, partial unique SQLite indexes, atomic moderation guards, strict media URL/`public_id` binding + cron sweep, Web Push SSRF allowlist, anti-oracle throttling, `workers_dev: false` + header parity tests | Only skip modules whose feature does not exist |

If the user did not specify a tier, **infer it from the product's actual risk** (and state your choice in one line so the user can relax or tighten it).

## Universal Baseline (Applies to All Tiers)

1. **Single-origin by default.** Serve static frontend assets (`ASSETS` binding) and Hono routes (`/api/*`) from one Worker when convenient.
2. **Validate inputs & hide internal errors.** Use Zod schemas (shared in `shared/` when frontend and backend share types), parameterized Drizzle queries, and a sanitized error boundary (log details server-side, never leak stack traces or raw SQL to clients).
3. **Respect `workerd` runtime quirks.** Wrap `c.executionCtx.waitUntil(...)` in a `try/catch` helper for tests, and clone cached/asset `Response` headers into `new Headers(...)` before modifying them.
4. **Never commit secrets.** Keep local values in `.dev.vars` (gitignored), provide `.dev.vars.example`, and put production keys in `wrangler secret`.
5. **Keep files navigable.** Split growing route handlers and UI panels by sub-domain once they get unwieldy (~500-800 lines) rather than letting one file swell indefinitely.

## Conditional Modules (Load Only When the Feature Exists)

- **Auth, sessions, Edge Cache & strict headers (Tier 2-3):** Read [references/auth-privacy-and-edge-cache.md](./references/auth-privacy-and-edge-cache.md). Use Blind Identity **only** when anonymity/pseudonymity is a product requirement; normal apps can store user emails directly.
- **SQLite constraints, webhooks, media uploads, Web Push & anti-oracle gates (Tier 2-3, per feature):** Read [references/database-integrations-and-triage.md](./references/database-integrations-and-triage.md) and apply only the section matching the integration you are actually building.
- **Durable Objects, Alarms & outbound subrequest budgets (only when needed):** Read [references/durable-objects-and-alarms.md](./references/durable-objects-and-alarms.md) for per-tenant SQLite DO partitioning, Cron-to-DO namespace safety, `Budget` guards, manual redirect control, and `stdin` secret uploads.
- **Real SQLite D1 tests & parity checks (Tier 2-3):** Read [references/testing-and-anti-patterns.md](./references/testing-and-anti-patterns.md) and reuse [assets/d1-test-harness.ts](./assets/d1-test-harness.ts) once the app has real migrations worth testing.

---

## Bundled Files

- [references/auth-privacy-and-edge-cache.md](./references/auth-privacy-and-edge-cache.md) - Blind identity HMAC normalization, revocable hashed sessions, CSRF/CSP rules, dev-login guards, and Edge Cache safety on Cloudflare Workers.
- [references/database-integrations-and-triage.md](./references/database-integrations-and-triage.md) - Partial unique indexes, atomic state guards, webhook hardening, magic-bytes & signed Cloudinary upload lifecycle, pure Web Crypto Web Push (VAPID), anti-oracle throttling, and triage lessons.
- [references/durable-objects-and-alarms.md](./references/durable-objects-and-alarms.md) - Per-tenant SQLite DO partitioning, multi-step alarms, Cron-to-DO namespace safety, subrequest budget guards, manual redirects, and `stdin`-based secret uploads.
- [references/testing-and-anti-patterns.md](./references/testing-and-anti-patterns.md) - Dynamic `node:sqlite` D1 test harness guide, parity checks, and real-world maintainability anti-patterns (monolith growth, drifted test shims, duplicated headers).
- [assets/d1-test-harness.ts](./assets/d1-test-harness.ts) - Drop-in `createTestD1()` helper using `node:sqlite` with dynamic sorted migration loading, `PRAGMA foreign_keys = ON`, and transactional `batch()`.
