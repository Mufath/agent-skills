# Backend Architecture Blueprint: [Project Name]

> Fill this 1-2 page blueprint before writing major backend code. Delete sections that do not apply to the chosen tier.

## 1. Context & Tier
- **Problem / Product Summary:** [1-2 sentences on what the backend does]
- **Hardening & Scale Tier:** `Tier 1 (MVP)` / `Tier 2 (Production Web/SaaS)` / `Tier 3 (High-Trust / Async-Heavy)`
- **Architecture Style:** `Flat Service` / `Modular Monolith` / `Modular Monolith + Async Workers`
- **Key Constraints:**
  - Expected traffic / peak concurrency: [...]
  - Data sensitivity / compliance / anonymity needs: [...]
  - Team size & budget target: [...]

## 2. Stack Decisions
- **Runtime / Hosting:** [e.g., Node/Fly.io, Cloudflare Workers, Docker VPS]
- **Framework:** [e.g., Hono, Fastify, NestJS, FastAPI, Laravel]
- **Database:** [e.g., PostgreSQL, D1/SQLite, MySQL]
- **Object Storage / Media:** [None / R2 / S3 / Cloudinary]
- **Cache / Queue / Cron:** [None / Edge Cache / Redis / BullMQ / Cron]

## 3. Domain Modules & Ownership

| Module | Responsibility | Owned Tables | Public Interface (`index.ts`) |
| :--- | :--- | :--- | :--- |
| `auth` | Identity, sessions, role guards | `sessions`, `accounts` | `getSession()`, `revokeAll()` |
| `[domain]` | [...] | `[...]` | `[...]` |

## 4. Core Data Model & State Machines
- **Key Entities & Relationships:** [Brief list or Mermaid `erDiagram`]
- **Critical Invariants (DB constraints):** [e.g., unique `(order_id, idempotency_key)`, partial unique `WHERE status = 'pending'`]
- **State Transitions:**
  - `[entity]`: `pending -> approved | rejected`, `approved -> published | takedown`
- **Deletion & Retention Policy:** [Hard delete vs. soft delete, audit log immutability, TTL cleanup]

## 5. API Surface & External Integrations
- **Style & Envelope:** [REST / RPC / SSE; `{ success, data }` & `{ success, error, code }`]
- **AuthN / AuthZ Strategy:** [Cookie session / JWT / OIDC; RBAC + ownership rules]
- **External Dependencies:**

| Dependency | Purpose | Timeout | Fallback / Failure Mode | Async or Sync |
| :--- | :--- | :--- | :--- | :--- |
| `[Stripe / Webhook]` | [...] | `8s` | Retry + idempotency | Async / Webhook |

## 6. Reliability, Testing & Ops Plan
- **Background Jobs / Cron:** [List scheduled sweeps or queue consumers]
- **Testing Plan:** [Unit / Real-DB integration harness / Concurrency / Smoke E2E]
- **Observability & Backups:** [Structured logs, RED metrics, health endpoint, backup RPO/RTO]
- **Known Trade-Offs / Deferred Work:** [What we intentionally skipped for now and the trigger to revisit]
