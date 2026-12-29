# realtime-auction-queue

Universal architecture, domain invariants, and realtime delivery workflow for live leaderboards, timed auctions, priority execution queues, ticketing drops, and competitive ranking boards across any stack.

## What's Inside

- `SKILL.md` - Core principles and 4-phase implementation workflow.
- `references/ranking-anti-sniping-and-transactions.md` - Lifecycle state machines, deterministic tie-breaking, atomic bid/audit transactions, and capped soft-close anti-sniping rules.
- `references/live-fanout-privacy-and-exports.md` - Shared SSE/WebSocket event contracts, serverless fan-out options, server-side masking/DTO projection, signed outbound webhooks, CSV formula escaping, and priority queue feeds.
- `scripts/auction-queue.mjs` - Pure zero-dependency helpers and SSOT constants.
- `scripts/auction-queue.test.mjs` - Unit tests runnable via `node --test`.

## Quick Verification

```bash
node --check skills/realtime-auction-queue/scripts/auction-queue.mjs
node --test skills/realtime-auction-queue/scripts/auction-queue.test.mjs
```
