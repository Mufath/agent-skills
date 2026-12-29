# API Contracts, Pagination, Webhooks & External Resilience

## 1. Choosing the Right API Style

| Protocol / Style | Best For | Caveats |
| :--- | :--- | :--- |
| **REST + JSON** *(default)* | Public APIs, web/mobile CRUD, CDN cacheable reads, broad tooling | Watch over-fetching on complex dashboard views (add focused summary endpoints) |
| **Typed RPC (tRPC / Hono RPC / Connect)** | Full-stack monorepos where FE and BE share TypeScript types | Tightly couples client/server releases if exposed publicly to third parties |
| **GraphQL** | Complex multi-client aggregation over deeply connected graphs | Adds N+1 (DataLoader), query-depth DoS, and HTTP caching complexity; overkill for simple CRUD |
| **SSE (Server-Sent Events)** | One-way live streams (AI token streaming, progress updates, notifications) | Reconnects naturally over plain HTTP; simpler than WebSockets when client does not stream back |
| **WebSockets** | Bidirectional low-latency interactions (chat, collaborative editing, multiplayer) | Stateful connection routing, heartbeats, sticky scaling/Redis pub-sub required |

Realtime stream baseline (SSE / WebSockets):
- **Single source of truth for event names:** export one shared `EVENTS as const` map imported by server emitters and client listeners (never rely on matching raw string literals like `'ITEM_UPDATED'` vs `'item_updated'`, which fail silently).
- **Proxy-safe SSE & cleanup:** send `Cache-Control: no-cache, no-transform` and `X-Accel-Buffering: no`, send an initial snapshot plus periodic heartbeat pings, and clean up timers/subscriptions on disconnect/`cancel()`.
- **No in-memory pub/sub on serverless:** a process-local `Map` breaks across multiple instances/lambdas; back fan-out with Postgres/Supabase Realtime, Redis pub/sub, or Durable Objects.

## 2. REST Design Conventions

- **Resource-oriented plural nouns:** `/api/orders`, `/api/orders/:id`, `/api/orders/:id/items`. Use sub-resource actions (`POST /api/orders/:id/cancel`) for explicit state transitions rather than ambiguous `PATCH { status }` when side effects differ.
- **Consistent HTTP methods & status codes:**
  - `GET`: safe & idempotent (`200`, `304`, `404`).
  - `POST`: create or command (`201` with created object, or `202` for accepted async job).
  - `PATCH`: partial update (`200`), `PUT`: full idempotent replace (`200`/`204`).
  - `DELETE`: idempotent delete (`200` or `204`).
  - Errors: `400` malformed syntax, `401` unauthenticated, `403` forbidden (authenticated but lacks permission), `404` missing (or hidden private resource), `409` state/uniqueness conflict, `422` semantic validation error, `429` rate limited (with `Retry-After`), `500` unexpected bug, `502`/`503`/`504` upstream or unconfigured dependency.
- **Validate everything at the boundary** with strict schemas (Zod, Pydantic, Valibot, DTO pipes): whitelist allowed fields explicitly (reject or strip unknown fields to stop mass assignment) and enforce string length, array size, and numeric bounds.
- **Standard response & error envelope** (pick one convention and keep it across every route):
  ```json
  // Success
  { "success": true, "data": { ... }, "meta": { "nextCursor": "..." } }

  // Failure
  { "success": false, "error": "Human-readable message", "code": "COOLDOWN_ACTIVE" }
  ```
  Never leak SQL fragments, stack traces, internal hostnames, or raw SDK errors in `error`. Return stable machine-readable `code` strings so clients branch cleanly without parsing prose.
- **CSV / spreadsheet exports:** neutralize formula-injection prefixes (`=`, `+`, `-`, `@`, `\t`, `\r`) by prefixing a leading single quote (`'`) on untrusted text cells before quoting, and apply the same public DTO masking used by JSON APIs.

## 3. Pagination, Filtering & Sorting

**Never ship unbounded `SELECT *` list endpoints.**

| Method | Best For | Trade-Offs |
| :--- | :--- | :--- |
| **Cursor / Keyset Pagination** *(default for feeds/queues)* | Live feeds, admin queues, large tables, infinite scroll | Stable under concurrent inserts/deletes; fast `O(log n)` via composite index `(created_at DESC, id DESC)`; no arbitrary page jumping |
| **Offset / Page Pagination** | Small static admin tables (< 10k rows) needing page numbers | Drifts/duplicates under live inserts; degrades (`O(n)`) at high offsets |

Always:
- Cap `limit` server-side (e.g., default `20`, max `100`).
- **Allowlist `sortBy` and `filter` fields explicitly** (never interpolate user query strings into SQL column names or `ORDER BY`).
- Break cursor ties using a unique column (e.g., `(created_at, id)`), never timestamp alone.

## 4. Rate Limiting & Abuse Controls

Apply layered limits by endpoint risk (Tier 2-3):
- Tight limits on **auth, OTP, password reset, public write forms, and expensive search/AI endpoints**; looser limits on cached reads.
- Key limits by the right identity: IP for unauthenticated routes, `user_id` (plus IP backstop) for authenticated routes, API key/tenant ID for B2B APIs.
- Prefer edge/gateway rate limiting or Redis sliding window when multi-instance accuracy matters.
- Always return `429` with a clear `Retry-After` header and a calm, actionable message.

## 5. Versioning & Backward Compatibility

- **Additive changes first:** adding optional request fields or new response fields is non-breaking; renaming, removing, changing types, or tightening validation is breaking.
- Avoid premature `/v1/` bureaucracy on internal single-repo APIs where frontend and backend deploy together; **do** version (`/v1/...`) public APIs, mobile-client APIs (old app builds stay installed for months), and third-party webhook payloads.
- For breaking changes: deprecate with headers/docs, run old and new shapes in parallel during transition, track usage, and sunset only after traffic drops near zero.

## 6. Inbound & Outbound Webhooks

### Receiving Webhooks (Inbound)
1. Verify authenticity **before** trusting payload fields: HMAC signature header (`X-Signature` over raw body) or secret header compared in **constant time**.
2. Fail closed (`503`) if the secret is missing in config.
3. Guard against **replay attacks**: reject stale timestamps outside a tight window (e.g., 5 min) when provider signs timestamps.
4. Deduplicate using the provider's event/transaction ID (`UNIQUE` constraint).
5. Handle test/sandbox pings and unknown event types cleanly (`200 OK`) without polluting production tables.
6. Acknowledge fast (`2xx` within provider timeout); offload slow processing to a background queue/worker.

### Sending Webhooks (Outbound)
- Sign every payload with timestamp + HMAC-SHA256 using a per-endpoint secret so consumers can verify authenticity.
- Retry failed deliveries (`5xx`/network timeout, never blindly on `400`) with exponential backoff + jitter, cap attempts, and move persistent failures to a dead-letter log visible to the tenant.
- Block SSRF on customer-supplied webhook URLs (HTTPS only, resolve DNS and block loopback/private/link-local/metadata IPs).

## 7. Outbound HTTP Resilience

Never call another API without guarding against slow hangs or cascading failures:
- **Always set an explicit timeout** (`AbortSignal.timeout(5000-10000)`).
- **Retry only safe/idempotent requests** (GET/HEAD or writes carrying an idempotency key) on transient errors (`429`, `502`, `503`, `504`, network reset) using **exponential backoff + jitter**.
- Respect upstream `Retry-After` headers.
- For flaky critical dependencies at Tier 3, add a lightweight **circuit breaker** (open after repeated consecutive failures, return graceful fallback / queue for later, half-open probe after cooldown).
- Keep slow third-party calls **outside database transactions** so an upstream stall never locks DB connections.
- **Post-response work on serverless:** never fire-and-forget dangling promises (`.catch(() => {})`) after returning a response; platforms may freeze or kill execution immediately. Use `waitUntil()`, a queue, or a transactional outbox instead.
