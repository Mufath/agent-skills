# Backend Architecture Blueprint: Order Service (Illustrative Sample)

> Sample output generated from `assets/ARCHITECTURE-BLUEPRINT-TEMPLATE.md` to preview the structure of `backend-architecture`.

## 1. Context & Tier
- **Problem / Product Summary:** Accepts customer orders, reserves stock atomically, confirms payments via webhook, and publishes fulfillment events without overselling.
- **Hardening & Scale Tier:** `Tier 2 (Production Web/SaaS)`
- **Architecture Style:** `Modular Monolith + Async Workers`
- **Key Constraints:**
  - Expected peak traffic: 120 RPS reads, 15 RPS checkout writes
  - Data sensitivity: payment webhook signatures and minimal customer PII (email, shipping address)
  - Team size & budget target: 2 engineers, single managed Postgres instance

## 2. Stack Decisions
- **Runtime / Hosting:** Node.js 22 LTS on containerized PaaS (Fly.io / Railway)
- **Framework:** Fastify / Hono (typed route schemas)
- **Database:** PostgreSQL 16 (transactional row locking + outbox table)
- **Object Storage / Media:** S3-compatible bucket for generated PDF invoices
- **Cache / Queue / Cron:** Outbox poller worker every 5s (no Kafka needed at Tier 2)

## 3. Domain Modules & Ownership

| Module | Responsibility | Owned Tables | Public Interface (`index.ts`) |
| :--- | :--- | :--- | :--- |
| `auth` | Session validation, role guards | `sessions`, `accounts` | `getSession()`, `requireRole()` |
| `catalog` | SKU lookup and stock reservation | `products`, `stock_reservations` | `reserveStock()`, `releaseStock()` |
| `orders` | Checkout lifecycle and idempotency | `orders`, `order_items`, `outbox_events` | `createOrder()`, `cancelOrder()` |
| `payments` | Webhook verification and refunds | `payment_events` | `handleProviderWebhook()` |

## 4. Core Data Model & State Machines
- **Critical Invariants (DB constraints):**
  - Unique `(customer_id, idempotency_key)` on `orders`
  - Check constraint `stock_qty >= 0` on `products`
  - Unique `(provider, provider_event_id)` on `payment_events`
- **State Transitions:**
  - `order`: `pending -> paid | expired | cancelled`, `paid -> fulfilled | refunded`
- **Deletion & Retention Policy:** Orders are never hard-deleted (immutable audit ledger); invoice PII is purged on retention schedule while financial totals remain.

## 5. API Surface & External Integrations
- **Style & Envelope:** REST JSON with `{ success, data, meta }` and `{ success, error, code }`
- **AuthN / AuthZ Strategy:** `HttpOnly` cookie session + ownership check (`customer_id = session.userId`) or `admin` role
- **External Dependencies:**

| Dependency | Purpose | Timeout | Fallback / Failure Mode | Async or Sync |
| :--- | :--- | :--- | :--- | :--- |
| Payment Provider | Charge creation & webhook confirmation | `8s` | Verify HMAC + idempotent retry queue | Sync create + Async webhook |
| Email Provider | Order receipt & shipping alert | `5s` | Retry via `outbox_events` backoff | Async |

## 6. Reliability, Testing & Ops Plan
- **Background Jobs / Cron:** Outbox dispatcher (5s interval) + reservation expiry sweep (1m interval)
- **Testing Plan:** Unit state-transition tests, real Postgres concurrency test for overselling, webhook signature/replay integration tests
- **Observability & Backups:** Structured JSON logs with `request_id`, p95 checkout latency alerts, daily automated DB backups with monthly restore drill
- **Known Trade-Offs / Deferred Work:** Skipped distributed message broker in favor of Postgres outbox; revisit if outbox lag exceeds 30s at p95.
