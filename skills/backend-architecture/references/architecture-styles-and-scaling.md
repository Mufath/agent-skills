# Architecture Styles, Boundaries & Scaling

## 1. Choosing the Right Style

Default to the **simplest style that isolates real change**, not the most fashionable diagram.

| Style | Structure | Strong Fit | Main Risk |
| :--- | :--- | :--- | :--- |
| **Flat / Transaction Script** | Route handler validates input, runs SQL/ORM calls, returns response | Tier 1 MVPs, admin utilities, simple CRUD (< 10 tables) | Business logic duplicates across routes once features grow |
| **Layered (MVC / 3-Tier)** | `routes/` -> `services/` -> `repositories/` (technical folders) | Small-to-medium cohesive apps with 1-3 developers | Every feature touches 3+ distant folders; `services/` turns into a grab bag |
| **Modular Monolith** *(default sweet spot)* | `modules/<domain>/` containing its own routes, service, schema/queries, and public interface | Tier 2-3 products, multi-feature SaaS, community platforms, 1-15 developers | Cross-module imports erode boundaries unless enforced by convention/lint |
| **Hexagonal / Ports & Adapters (lightweight)** | Core domain depends on tiny interfaces (`PaymentGateway`, `Mailer`); adapters wrap SDKs | Complex billing, multiple swappable providers, heavy unit-testing needs | Over-abstraction if applied to trivial CRUD tables (`UserRepository` wrapping one ORM call) |
| **Event-Driven (in-process or broker)** | Producers emit domain facts (`OrderPaid`); subscribers handle notifications, analytics, indexing | Decoupling side effects, fan-out workflows, audit/search projection | Harder debugging and tracing; duplicate/out-of-order delivery must be handled |
| **Microservices** | Independently deployed services with separate databases and network contracts | Large orgs (multiple autonomous teams), sharply divergent scaling/compliance needs | Distributed monolith failure mode: network latency, partial failures, ops overhead, slow local dev |

### When Microservices Are Actually Justified

Extract a separate service **only** when at least one real constraint applies:
1. **Divergent resource profile:** e.g., CPU/GPU video encoding, OCR, or ML inference would starve web API workers.
2. **Independent compliance/trust boundary:** e.g., isolated PCI vault or untrusted code execution sandbox.
3. **True organizational independence:** separate teams with distinct release cadences hitting constant merge conflicts inside one repo.
4. **Independent burst scaling:** e.g., webhook ingestion absorbing 50x traffic spikes while back-office API stays steady.

If none apply, keep a **Modular Monolith** and extract an **isolated background worker** sharing the same codebase before ever splitting databases.

## 2. Recommended Modular Monolith Layout

Organize by **domain feature**, not technical layer, so one change stays inside one folder:

```text
src/ (or server/)
├── app.ts                    # Composition root: middleware, health, module mounts
├── config/                   # Typed env parsing (fail fast on boot if invalid)
├── shared/                   # Truly cross-cutting primitives only (errors, logger, clock, pagination)
├── modules/
│   ├── auth/
│   │   ├── routes.ts         # HTTP parsing, status codes, cookie/header mapping
│   │   ├── service.ts        # Business rules, orchestration, transaction boundaries
│   │   ├── repo.ts           # Queries scoped to auth tables
│   │   ├── schemas.ts        # Request/response DTO validation
│   │   └── index.ts          # Public API exported to other modules
│   ├── billing/
│   └── moderation/
└── jobs/                     # Cron / queue worker entrypoints invoking module services
```

### Dependency Rules (Keep Boundaries Clean)
- **Direction:** `routes -> service -> repo/adapters`. Services never import HTTP `Request`/`Response` or framework context objects (`req`, `c`, `ctx`).
- **Cross-module access:** Module A calls Module B through `modules/b/index.ts` (public service functions or domain events), **never** by importing Module B's internal `repo.ts` or writing directly to Module B's tables.
- **`shared/` discipline:** Only move code into `shared/` once **3+ modules** genuinely share it and it carries no domain-specific policy. Avoid a dumping-ground `utils.ts`.
- **Single-file growth ceiling:** When any route or service file crosses ~500-800 lines or handles 3+ unrelated sub-domains (e.g., an all-in-one `admin.ts`), split into sub-feature files (`admin/queue.ts`, `admin/users.ts`, `admin/settings.ts`).

## 3. Dependency Injection Without Ceremony

Use **plain constructor/parameter objects** (`createOrderService({ db, mailer, clock })`) instead of heavy reflection DI containers unless the framework already standardizes it (like NestJS). Plain factories keep tests trivial, TypeScript-checked, and fast to read.

## 4. Incremental Evolution & Migration Paths

Never gamble on a *big-bang rewrite* when refactoring a growing backend:

1. **Monolith -> Modular Monolith:** Draw domain boundaries inside the existing repo first. Create new features in `modules/<domain>/` and migrate hot legacy files opportunistically during feature work.
2. **Modular Monolith -> Async Worker:** Move slow side effects (emails, media transcoding, webhooks, reports) into a queue or cron worker running the same repository code before splitting repos.
3. **Strangler Fig Extraction:** When a single module truly needs its own runtime, put a routing facade/API gateway in front, migrate endpoints/consumers slice-by-slice, shadow-compare outputs when risky, and delete legacy paths only after stability.
4. **Database Splitting Last:** Separate tables by ownership logically inside one DB first (avoid cross-domain SQL joins in hot paths). Split physical databases only after traffic or isolation requires it, replacing joins with API calls or replicated read projections.

## 5. Architecture Scaling Signals (Act on Measurements, Not Hype)

| Observed Symptom | Right First Fix | Wrong Premature Fix |
| :--- | :--- | :--- |
| Slow endpoints (`p95 > 500ms`) | Check missing indexes, N+1 queries, unbounded lists, blocking external calls | Splitting into microservices |
| Heavy background tasks stall HTTP workers | Offload to async queue/worker process with timeouts | Adding bigger web servers indefinitely |
| High read traffic hammers primary DB | Add HTTP/Edge caching, tuned indexes, read-through cache, or read replica | Rewriting ORM or switching DB engine blindly |
| Frequent merge conflicts & accidental regressions | Enforce module folders, clear `index.ts` contracts, shared contract tests | Creating 10 separate Git repos with duplicated boilerplate |
| Unreliable third-party webhook/API calls | Idempotency keys, outbox/retry with backoff, dead-letter queue | Synchronous retries inside request handler |
