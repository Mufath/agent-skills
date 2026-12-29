---
name: realtime-auction-queue
description: >-
  Universal architecture, domain invariants, and realtime delivery workflow for live leaderboards,
  timed auctions, priority execution queues, ticketing drops, and competitive ranking boards
  across any stack. Covers atomic bid/entry transactions, capped soft-close anti-sniping,
  deterministic tie-breaking, shared SSE/WebSocket event contracts, serverless-safe fan-out,
  server-side identifier masking, HMAC-signed webhooks, and formula-safe CSV/queue exports.
---

# Realtime Auction Queue

Build **fair, race-free, privacy-safe, live-updating** auctions, leaderboards, scoring boards, and priority queues across any stack without sniping abuses, silent dead streams, leaked identifiers, or split-brain serverless state.

*Pairs with `backend-architecture` for overall API/DB design, `cloudflare-edge-fullstack` for Workers/D1/Durable Objects deployment, and `living-ui-craft` for podium/table/timer UI polish.*

## Non-Negotiable Principles

1. **One SSOT contract for enums and realtime event names.** Share frozen constants (`SORT_ORDERS`, `BOARD_STATUSES`, `ENTRY_STATUSES`, `QUEUE_EVENTS`) across schema, API routes, background workers, and UI listeners. Never rely on unverified string literals that silently drift (`'ITEM_UPDATED'` vs `'item_updated'`).
2. **Validate rules and mutate state atomically.** Check board status (`ACTIVE`), deadline, numeric bounds, and score direction (`DESC` higher-is-better vs `ASC` lower-is-better) server-side inside a single DB transaction/RPC. Write the entry, any soft-close deadline extension, and the immutable audit-log row together, never as separate fire-and-forget queries.
3. **Deterministic tie-breaking with first-mover fairness.** Break equal scores consistently by earliest accepted timestamp (`acceptedAt ASC`), then stable `id ASC`. Never let arbitrary DB scan order flip rank #1 on refreshes.
4. **Cap soft-close anti-sniping explicitly.** When extending deadlines on last-second bids, enforce both `maxExtensions` and an optional `hardCloseAt` ceiling so competitors cannot extend a drop or auction indefinitely.
5. **Enforce privacy and export safety on the server.** Project public DTOs explicitly (mask emails, phone numbers, and member IDs server-side; strip `webhookUrl`, `webhookSecret`, and internal metadata from public responses and SSR props). Neutralize CSV formula-injection prefixes (`=`, `+`, `-`, `@`, `\t`, `\r`) before export, and accept privileged secrets only via headers or `HttpOnly` cookies (never `?secret=` query params).
6. **Serverless-safe live fan-out and post-response delivery.** Never back SSE/WebSocket fan-out with a process-local `Map` or fall back to `/tmp` JSON on serverless platforms. Use managed pub/sub (Postgres/Supabase Realtime, Redis, Durable Objects) or short ETag polling for Tier 1 MVPs, and deliver outbound webhooks via `waitUntil()`, a queue, or a transactional outbox.

---

## Workflow

### Phase 1: Board Model, State Machine & Ranking Rules
Read [references/ranking-anti-sniping-and-transactions.md](./references/ranking-anti-sniping-and-transactions.md):
1. Import shared constants and pure helpers from [scripts/auction-queue.mjs](./scripts/auction-queue.mjs) (`SORT_ORDERS`, `BOARD_STATUSES`, `ENTRY_STATUSES`, `QUEUE_EVENTS`).
2. Define board lifecycle (`DRAFT -> ACTIVE -> LOCKED -> ARCHIVED`) and entry lifecycle (`PENDING -> VERIFIED | REJECTED | DISQUALIFIED`) with explicit transition guards.
3. Configure ranking direction (`DESC` for bids/points, `ASC` for latencies/times), optional `minValue`/`maxValue`/`minIncrement`, and soft-close anti-sniping limits (`thresholdSec`, `extensionSec`, `mode`, `maxExtensions`, `hardCloseAt`).
4. Separate public anonymous submissions from verified ownership so an untrusted caller cannot overwrite another participant's entry solely by guessing their identifier.

### Phase 2: Atomic Submission, Audit Trail & Soft Close
1. Run `validateEntrySubmission` against authoritative DB rows inside the transaction (locked with `SELECT ... FOR UPDATE` on Postgres, conditional `UPDATE`/unique index, or single-threaded Durable Object).
2. Compute `evaluateAntiSniping` using server wall-clock time (`nowMs`), never client timestamps.
3. Record an immutable audit-log row (`previousValue`, `newValue`, `delta`, `actor`, `createdAt`) in the same commit as the entry mutation and deadline update.
4. Detect leader transitions via `detectLeaderChange(prevRanked, nextRanked)` so `LEADER_CHANGED` alerts fire only when rank #1 genuinely changes.

### Phase 3: Realtime Fan-Out, Webhooks & Machine-Friendly Exports
Read [references/live-fanout-privacy-and-exports.md](./references/live-fanout-privacy-and-exports.md):
1. Stream live updates over SSE (`Cache-Control: no-cache, no-transform`, `X-Accel-Buffering: no`, initial snapshot, 15s keepalive ping, disconnect cleanup) or WebSockets using the shared `QUEUE_EVENTS` map.
2. Pair outbound HMAC-SHA256 webhooks with timestamped signatures, SSRF blocking, bounded timeouts, and `waitUntil()`/outbox delivery (never dangling `.catch(() => {})` promises).
3. Shape machine-readable queue feeds via `buildPriorityQueue` with explicit status filtering, capped `limit`, deterministic `priorityIndex`, and optional `delayOffsetMs` spacing.
4. Escape spreadsheet exports with `sanitizeCsvCell`, mask identifiers for non-privileged callers via `maskIdentifier`, and guard client countdowns with mount/server-time sync to prevent SSR hydration mismatches.

### Phase 4: Verification Gate
Run the zero-dependency unit test suite before shipping domain changes:

```bash
node --test skills/realtime-auction-queue/scripts/auction-queue.test.mjs
```

Also verify manually (or with integration tests) on two concurrent submissions:
- Double-submit / simultaneous bids near deadline cannot produce lost updates, invalid negative deltas, or infinite extensions past `hardCloseAt`.
- Public SSR HTML, public JSON API, and public CSV export leak zero unmasked identifiers or webhook secrets.
- SSE/WebSocket reconnect recovers cleanly from a dropped connection and reflects server-side updates immediately without mismatched event names.

---

## Bundled Files

- [references/ranking-anti-sniping-and-transactions.md](./references/ranking-anti-sniping-and-transactions.md) - State machines, deterministic tie-breaking, atomic Postgres/SQLite/DO patterns, anti-sniping formulas with caps, and ownership safeguards.
- [references/live-fanout-privacy-and-exports.md](./references/live-fanout-privacy-and-exports.md) - Shared SSE/WebSocket event contracts, serverless fan-out architecture, server-side DTO masking, HMAC webhooks with SSRF/timeout/`waitUntil`, CSV formula safety, and bot/worker queue feeds.
- [scripts/auction-queue.mjs](./scripts/auction-queue.mjs) - Zero-dependency pure helpers (`SORT_ORDERS`, `BOARD_STATUSES`, `ENTRY_STATUSES`, `QUEUE_EVENTS`, `validateEntrySubmission`, `evaluateAntiSniping`, `rankEntries`, `detectLeaderChange`, `maskIdentifier`, `sanitizeCsvCell`, `buildPriorityQueue`).
- [scripts/auction-queue.test.mjs](./scripts/auction-queue.test.mjs) - Unit tests via `node --test` covering submission rules, anti-sniping caps, tie-breaking, leader detection, masking, CSV safety, and queue serialization.
