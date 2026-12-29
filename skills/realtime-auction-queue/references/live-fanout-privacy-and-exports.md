# Live Fan-Out, Privacy, Webhooks & Exports

## 1. Shared Event Contract (Zero Silent Drift)

Define one frozen event-name map imported by every server emitter, test, and client listener:

```js
export const QUEUE_EVENTS = Object.freeze({
  CONNECTED: 'CONNECTED',
  INITIAL_SNAPSHOT: 'INITIAL_SNAPSHOT',
  RANK_UPDATED: 'RANK_UPDATED',
  LEADER_CHANGED: 'LEADER_CHANGED',
  DEADLINE_EXTENDED: 'DEADLINE_EXTENDED',
  BOARD_UPDATED: 'BOARD_UPDATED',
  PING: 'PING',
});
```

Never hardcode separate uppercase strings on the server and lowercase strings on the client. Verify emitter/listener parity with a shared contract test.

---

## 2. SSE vs. WebSockets & Serverless Fan-Out

Pick the simplest transport matching scale and hosting model:

| Deployment Tier | Recommended Transport | Fan-Out Mechanism |
| :--- | :--- | :--- |
| **Tier 1: Low-traffic MVP** | Conditional `GET` polling (`ETag` / `If-None-Match`, 5-15s) or SSE on single Node process | Database read with short CDN/cache header |
| **Tier 2: Multi-instance Serverless / PaaS** | SSE (one-way live board) | Managed Realtime (Postgres/Supabase Realtime), Redis pub/sub, or Durable Objects |
| **Tier 3: High-contention Live Auction** | WebSockets or SSE + edge fan-out | Single-writer Durable Object / Redis Streams + snapshot catch-up |

### SSE Baseline Checklist
- Response headers: `Content-Type: text/event-stream; charset=utf-8`, `Cache-Control: no-cache, no-transform`, `Connection: keep-alive`, and `X-Accel-Buffering: no`.
- Immediately send `INITIAL_SNAPSHOT` so newly connected tabs render current state without waiting for the next mutation.
- Emit periodic `PING` keepalive frames (every 15-25s) so reverse proxies and mobile networks do not silently close idle streams.
- Clean up timers and subscriber entries on both `cancel()` and request `abort`.
- On the client, reconnect with **bounded exponential backoff + jitter** (e.g., 1s -> 2s -> 4s -> max 30s) and fetch a fresh snapshot after reconnect so missed events are never lost.
- Pause background reconnect loops when the tab is hidden (`visibilitychange`) on low-budget serverless tiers if instant background updates are unnecessary.

### Avoid Serverless Traps
- Never store active SSE subscribers in an in-memory `Map` on autoscaled serverless functions: a `POST` hitting instance A will never notify clients connected to instance B.
- Never fall back to `/tmp` JSON files when a database query fails; surface the error honestly (and keep read-only degraded states explicit) instead of creating split-brain data.

---

## 3. Server-Side Privacy & DTO Projection

Masking data **only in React/UI components** still leaks raw PII in SSR HTML (`__NEXT_DATA__`/RSC payloads), `GET` JSON responses, and browser network tabs.

Always map DB rows through explicit public vs. privileged serializers on the server:
- **Public DTO:** returns `id`, `rank`, `displayName`, `maskedIdentifier`, `value`, `status`, `updatedAt`, and public-safe board settings (`title`, `sortOrder`, `unitType`, `status`, `deadline`, anti-sniping summary).
- **Strip from public responses:** raw emails/phones/member IDs, internal moderation notes, `webhookUrl`, `webhookSecret`, and private custom metadata.
- **Privileged DTO (admin / authenticated machine consumer):** returns raw `identifier` and full metadata only after server-side auth passes.

### Auth Hygiene
- Accept secrets/tokens via `Authorization: Bearer ...`, `x-api-key`, or `HttpOnly; Secure; SameSite=Lax` cookies.
- **Never** accept admin secrets or API keys via URL query parameters (`?secret=`, `?key=`).
- Compare API keys and webhook signatures in **constant time** (`crypto.timingSafeEqual`).
- **Fail closed** if required secret env vars are missing; never ship hardcoded fallback defaults or bypass RLS as a quick fix.

---

## 4. Outbound Webhooks & Post-Response Work

When dispatching events (`entry.created`, `leader.changed`, `board.deadline_extended`, `board.status_changed`) to external bots or integrations:

1. **Sign every payload:** send `X-Queue-Event`, `X-Queue-Timestamp`, and `X-Queue-Signature: sha256=<HMAC-SHA256(secret, timestamp + '.' + rawBody)>` so receivers can verify authenticity and reject replays outside a tight window (e.g., 5 minutes).
2. **Block SSRF on user-configured URLs:** allow `https:` only, reject loopback/private RFC1918/link-local/cloud metadata IPs (`169.254.169.254`), and re-validate resolved addresses.
3. **Bound latency & failures:** pass `AbortSignal.timeout(5000)` on every outbound call.
4. **Survive serverless shutdowns:** never launch dangling promises (`dispatchWebhook(...).catch(() => {})`) after returning an HTTP response. Use `waitUntil()`, a queue, or a transactional outbox table with retry backoff and a dead-letter state.
5. **Keep delivery optional:** never fail the committed bid/entry transaction because a third-party webhook endpoint timed out.

---

## 5. CSV Exports & Consumer Queue Feeds

### Formula-Safe CSV Exports
Spreadsheet apps (Excel, Google Sheets, LibreOffice) interpret cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` as executable formulas. Always run untrusted strings through `sanitizeCsvCell(value)` (prefix `'` when leading with a formula character, double internal quotes `"`, wrap in quotes) and use the same masking policy as JSON responses.

### Machine-Friendly Queue Feed (`?format=queue`)
When downstream automation workers consume ranked entries:
- Filter to `VERIFIED` entries by default (require explicit override for other statuses).
- Enforce a server-side `limit` cap (e.g., default `100`, max `500`).
- Return stable fields: `priorityIndex` (1-based), `alias`, `identifier` (masked unless authorized), `value`, `status`, `delayOffsetMs` (optional staggered execution spacing), `deadlineSecondsRemaining`, and anti-sniping metadata.
- Set narrow CORS origins for browser consumers; if `Access-Control-Allow-Origin: *` is required for public read-only queues, never pair it with `Access-Control-Allow-Credentials: true`.

---

## 6. SSR Countdown & UI Stability

- Render countdown timers using a **server-provided ISO deadline** and guard live `Date.now()` ticks behind a client `mounted` state so SSR HTML never causes hydration mismatches.
- Use `font-variant-numeric: tabular-nums` on ranks, scores, prices, and countdown digits so changing values never cause horizontal layout jitter.
- Handle 0, 1, 2, 3, and 50+ entries cleanly without broken podium slots or oversized empty voids.
