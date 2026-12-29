# ADR-001: Use Transactional Outbox in PostgreSQL for Order Events (Illustrative Sample)

- **Date:** 2026-12-29
- **Status:** Accepted
- **Owners:** Platform Backend Team

## Context
Order checkout writes a new row in `orders`, decrements stock in `products`, and must send an order confirmation email plus fulfillment webhook. At 15 RPS peak write load, calling external APIs inside the DB transaction risks timeouts and inconsistent state if the process crashes right after commit.

## Decision
Write domain events to an `outbox_events` table inside the same PostgreSQL transaction as the `orders` insert, then process and mark events `sent` asynchronously with a lightweight polling worker (5s interval, exponential backoff, dead-letter status after 5 retries).

## Options Considered

| Option | Pros | Cons |
| :--- | :--- | :--- |
| **Option A (Chosen): Postgres transactional outbox** | Atomic with order write, zero extra infra, easy to inspect/replay | Adds 1 table and polling worker; ~5s delivery lag |
| **Option B: Direct external call after commit** | Simplest code path | Dual-write bug: crash drops events silently |
| **Option C: Dedicated broker (Kafka / RabbitMQ)** | High throughput, native fan-out | Operational overhead disproportionate for 15 RPS |

## Consequences
- **Positive:** Eliminates dual-write inconsistencies and keeps checkout latency bounded to DB commit time.
- **Negative / Trade-offs:** Consumers must handle at-least-once delivery idempotently using `event_id`.
- **Operational Impact:** Add migration for `outbox_events`, index on `(status, next_attempt_at)`, and alert on `status = 'dead_letter'`.

## Trigger to Revisit
Revisit a dedicated message broker if sustained outbox volume exceeds 500 events/sec or polling lock contention drives p95 delivery lag above 30 seconds.
