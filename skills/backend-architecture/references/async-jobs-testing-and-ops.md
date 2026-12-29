# Async Jobs, Testing Strategy & Operations

## 1. Sync vs. Async Boundary

Keep the HTTP request path **fast, predictable, and focused on core state changes**.

**Keep synchronous (inside the request):**
- Input validation, AuthZ, primary DB write, and immediate conflict/business-rule feedback.

**Move asynchronous (outside the request):**
- Sending emails, push notifications, Telegram/Slack alerts.
- Outbound webhook deliveries.
- Media resizing/transcoding, PDF/report generation, AI/LLM batch inference.
- Sweeping orphaned files, expiring stale records, recomputing heavy analytics/annual recaps.

### Choosing the Right Async Mechanism by Tier

| Tier | Mechanism | Examples |
| :--- | :--- | :--- |
| **Tier 1** | Fire-and-forget platform hook (`waitUntil` / background task) or simple scheduled cron | Alert notification, nightly cleanup |
| **Tier 2** | DB-backed job table / lightweight queue (pg-boss, BullMQ, Cloudflare Queues, SQS) + Cron | Email retries, webhook delivery, invoice PDFs |
| **Tier 3** | **Transactional Outbox** + dedicated worker pool + Dead-Letter Queue (DLQ) | Financial events, guaranteed multi-service sync, high-volume pipelines |

### Transactional Outbox Pattern (Zero Lost Events)
When a DB write *and* a published event/notification must never go out of sync:
1. Inside the **same DB transaction**, update the business table and insert a row into `outbox_events(id, topic, payload_json, status='pending', attempts=0)`.
2. A worker/cron polls pending rows (with lock/skip locked), dispatches each event idempotently, and marks it `sent` (or retries with backoff until moving to `failed`/`dead_letter`).

## 2. Backend Testing Pyramid

Invest test effort where real bugs hide:

| Layer | Purpose | Rules |
| :--- | :--- | :--- |
| **Unit Tests** *(fast, many)* | Pure domain rules, parsers, normalizers, state-machine tables, pricing math, formatters | Zero network/DB; test boundary inputs, edge cases, and invalid states |
| **Integration Tests (Real DB)** *(highest ROI)* | Routes + services + real SQL migrations + constraints + AuthZ + transactions | Use real Postgres (Testcontainers/branch DB) or real in-memory SQLite (`node:sqlite`), **not** mocked ORM chains. Keep **one shared test fixture** that loads all migrations dynamically |
| **Contract / API Tests** | Response envelopes, error codes, backward compatibility, header parity | Verify status codes, schema shapes, pagination cursors, and security headers |
| **Concurrency & Failure Tests** *(Tier 2-3)* | Race conditions, double-submits, duplicate webhooks, upstream timeout/5xx | Fire `Promise.all` against unique/state transitions; mock external `fetch` failures |
| **Smoke E2E** *(few, critical)* | Top 2-5 real user journeys end-to-end (signup -> core action -> admin/result) | Keep small and deterministic so CI stays green and fast |

Test hygiene:
- Control time with an injectable `clock` or fake timers (no flaky `sleep()`).
- Isolate every test case with fresh DB state or rolled-back transactions.
- Never hit live third-party APIs (payments, scrapers, email, push) in automated CI.
- For undocumented or stateful external systems, build a lightweight **mock target ("digital twin")** supporting configurable latency, clock skew, redirects, and traffic logs alongside sanitized HTML/JSON fixtures so edge cases run deterministically before touching production.
- Before building UI or full orchestration around an unverified external integration, keep a short **hypothesis/spike log** (assumption, proof status, measured latency/limits) to surface dead ends (disabled APIs, redirect quirks, rate limits) early.

## 3. Observability: Logs, Metrics & Tracing

When something breaks at 2 AM, you need answers fast without redeploying:

1. **Structured JSON logging** (in Tier 2-3): include `timestamp`, `level`, `requestId` / `traceId`, `route`, `method`, `status`, `durationMs`, and `errorCode`. Always propagate a `requestId` / correlation ID across logs and outbound calls (`X-Request-Id`).
2. **Redact aggressively:** never log `Authorization`, `Cookie`, passwords, tokens, raw request bodies with PII, or full payment payloads. Register dynamic runtime secrets (e.g., per-tenant tokens or passwords loaded from storage) alongside regex patterns so redaction runs **before** logs hit stdout or persistent storage:

```ts
export class RedactingLogger {
  private secrets: string[] = [];

  addSecret(value?: string): void {
    if (value && value.length >= 4 && !this.secrets.includes(value)) {
      this.secrets.push(value);
    }
  }

  redact(input: string): string {
    let out = input;
    for (const secret of this.secrets) {
      out = out.replaceAll(secret, '[REDACTED]');
    }
    return out
      .replace(/(?:cookie|session|token|password|sesskey)=[^;\s&]+/gi, (m) => `${m.split('=')[0]}=[REDACTED]`)
      .replace(/bot[0-9]+:[a-zA-Z0-9_-]+/gi, 'bot[REDACTED]');
  }
}
```
3. **Track RED Metrics** per critical route:
   - **R**ate (requests/sec)
   - **E**rrors (4xx vs. 5xx ratio; alert on 5xx spikes)
   - **D**uration (latency percentiles: `p50`, `p95`, `p99`, not just average!)
4. **Health & Readiness Endpoints:**
   - `/health` (liveness): fast, dependency-free check confirming the process is alive.
   - `/ready` (readiness, for containers/load balancers): verifies required DB/cache connectivity with a tight timeout before receiving traffic.
5. **Distributed Tracing** (Tier 3 / multi-service): adopt OpenTelemetry when requests hop across multiple services or queues.

## 4. Graceful Shutdown & Operational Readiness

- **Graceful shutdown (containers/VPS):** trap `SIGTERM`/`SIGINT`, stop accepting new connections, drain in-flight requests/jobs up to a deadline, close DB pools cleanly, then exit `0`.
- **Backup & Restore Drills:** automated backups are unproven until you restore one into a test DB and verify row counts and app boot. Know your **RPO** (acceptable data loss window) and **RTO** (recovery time target).
- **Safe Rollbacks & Feature Flags:** wrap risky or seasonal launches behind a config/DB flag so you can disable behavior immediately without emergency rollbacks.
- **Keep Ops Costs Visible:** set storage lifecycle rules, log retention limits, DB size alerts, and hard spending/rate caps on metered third-party APIs (AI tokens, scrapers, SMS, emails).
