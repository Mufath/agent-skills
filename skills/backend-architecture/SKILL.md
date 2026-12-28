---
name: backend-architecture
description: >-
  Framework-agnostic backend architecture, system design, API contract, data modeling, security,
  reliability, and anti-overengineering workflow for any stack (Node/Express/Fastify/NestJS/Hono,
  Next.js API, Laravel, Django/FastAPI, Go). Use when designing a new backend, planning database
  schemas and state machines, defining REST/RPC API contracts, decomposing a monolith, selecting
  runtime/storage stacks, adding queues/webhooks, or auditing backend architecture.
---

# Backend Architecture

Design **maintainable, proportionate, failure-resistant backends** across any language or framework without drifting into either **premature microservices** or **unmaintainable god-file monoliths**.

*Complements stack-specific skills such as `cloudflare-edge-fullstack` (use that skill alongside this one when deploying on Cloudflare Workers + Hono + D1).*

## Start With Tier & Scale (Never Global Dogma)

Pick the simplest architecture that safely satisfies real requirements, and state the chosen tier in one line so the user can adjust it:

| Tier | Context | Default Architecture | Skip Until Needed |
| :--- | :--- | :--- | :--- |
| **Tier 1: Prototype / MVP** | Personal tools, hackathons, internal CRUD, low-traffic validation | **Flat Service / Simple Monolith**: route -> validation -> DB query | Message queues, Redis, hexagonal ports/adapters, microservices, multi-region failover |
| **Tier 2: Production Web / SaaS** | Real users, auth/billing, webhooks, team maintenance | **Modular Monolith**: single deployable split by domain (`modules/<domain>/`: handler -> service -> repository) + shared contracts + real-DB integration tests | Microservices, Kafka, CQRS/event sourcing, service meshes |
| **Tier 3: High-Trust / High-Throughput / Async-Heavy** | Strict privacy/abuse threats, heavy media/AI jobs, bursty traffic, multi-team ownership | **Modular Monolith + Isolated Workers/Queues** (split out a service only when scaling, SLA, or blast-radius data proves the bottleneck) | Premature fleet splitting across every CRUD entity |

## Non-Negotiable Core Principles

1. **Boundaries over frameworks.** Isolate domain rules in pure services/modules so HTTP frameworks, ORMs, and external SDKs stay replaceable at the edges.
2. **Enforce critical invariants in the database.** Uniqueness, foreign keys, and single-active-row rules belong in DB constraints and atomic conditional updates, never solely in application `if` checks.
3. **Explicit contracts and predictable errors.** Validate every external input at the boundary, return structured error envelopes (`{ success, error, code }`), paginate unbounded lists, and enforce idempotency on retryable mutations.
4. **Fail closed, time out externally, and log without PII.** Assume third-party APIs, webhooks, and client payloads will fail or lie. Bound outbound calls with timeouts and strip secrets/PII from logs.
5. **Evolve incrementally.** Prefer refactoring a modular monolith or using *strangler fig* extraction over risky *big-bang* rewrites.
6. **Keep modules navigable.** Split routes, services, and schemas by domain once a file starts accumulating unrelated responsibilities (~500-800 lines is a reliable smell signal).

---

## Workflow (Progressive Disclosure: Read Only What You Need)

### Phase 1: Context, Tier & Style Selection
1. Identify real constraints: expected traffic/concurrency, data sensitivity, async workloads, team size, deployment budget, and existing stack.
2. Read [references/architecture-styles-and-scaling.md](./references/architecture-styles-and-scaling.md) to pick the right structural style and module layout.
3. For greenfield systems or major redesigns, draft a concise blueprint using [assets/ARCHITECTURE-BLUEPRINT-TEMPLATE.md](./assets/ARCHITECTURE-BLUEPRINT-TEMPLATE.md) and capture non-obvious trade-offs using [assets/ADR-TEMPLATE.md](./assets/ADR-TEMPLATE.md).

### Phase 2: Stack, Storage & Domain Modeling
- Choosing runtime, database, object storage, caching, indexing, or zero-downtime migrations -> read [references/stack-database-and-storage.md](./references/stack-database-and-storage.md).
- Designing bounded contexts, state machines, concurrency/locking, idempotency, deletion policies, or audit logs -> read [references/domain-modeling-and-state.md](./references/domain-modeling-and-state.md).

### Phase 3: API Contracts, Security & Integrations
- Defining REST/RPC/GraphQL/SSE/WebSocket endpoints, error envelopes, pagination, rate limiting, versioning, webhooks, or external HTTP resilience -> read [references/api-contract-and-integration.md](./references/api-contract-and-integration.md) and adapt [assets/API-CONTRACT-TEMPLATE.md](./assets/API-CONTRACT-TEMPLATE.md).
- Designing authentication, authorization (RBAC/ABAC/ownership), OWASP API protections, secrets, or privacy/data minimization -> read [references/auth-security-and-privacy.md](./references/auth-security-and-privacy.md).

### Phase 4: Async Workloads, Testing & Operations
- Planning background jobs, queues, transactional outbox, test pyramids, structured logging, metrics, health probes, graceful shutdown, or backups -> read [references/async-jobs-testing-and-ops.md](./references/async-jobs-testing-and-ops.md).

### Phase 5: Architecture Review & Anti-Pattern Audit
- Before finalizing a design, PR, or release, run the relevant section of [references/review-checklist-and-anti-patterns.md](./references/review-checklist-and-anti-patterns.md).

---

## Bundled Files

- [references/architecture-styles-and-scaling.md](./references/architecture-styles-and-scaling.md) - Flat service, modular monolith, layered, hexagonal/clean, event-driven, microservices criteria, and incremental migration paths.
- [references/stack-database-and-storage.md](./references/stack-database-and-storage.md) - Runtime and DB selection matrices, object storage, indexing, caching strategies, Edge Cache safety, and expand-and-contract migrations.
- [references/domain-modeling-and-state.md](./references/domain-modeling-and-state.md) - Bounded contexts, explicit state machines, locking/concurrency, idempotency keys, soft vs. hard delete, and immutable audit trails.
- [references/api-contract-and-integration.md](./references/api-contract-and-integration.md) - API style selection, resource naming, error envelopes, keyset/offset pagination, rate limiting, versioning, webhooks, and outbound resilience.
- [references/auth-security-and-privacy.md](./references/auth-security-and-privacy.md) - Session vs. JWT vs. OIDC, RBAC/ABAC/ownership checks, risk-scoped OWASP API Top 10 mitigations, secret hygiene, and PII minimization.
- [references/async-jobs-testing-and-ops.md](./references/async-jobs-testing-and-ops.md) - Sync vs. async boundary, queues/cron/outbox, backend test pyramid, observability (logs/RED metrics/tracing), graceful shutdown, and backup drills.
- [references/review-checklist-and-anti-patterns.md](./references/review-checklist-and-anti-patterns.md) - Pre-code/PR/release review checklists and concrete anti-pattern catalog with fixes.
- [assets/ARCHITECTURE-BLUEPRINT-TEMPLATE.md](./assets/ARCHITECTURE-BLUEPRINT-TEMPLATE.md) - Fillable 1-2 page backend design spec template.
- [assets/ADR-TEMPLATE.md](./assets/ADR-TEMPLATE.md) - Architecture Decision Record template.
- [assets/API-CONTRACT-TEMPLATE.md](./assets/API-CONTRACT-TEMPLATE.md) - Endpoint, error code, authz matrix, and pagination specification template.
