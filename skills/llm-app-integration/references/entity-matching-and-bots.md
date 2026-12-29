# Deterministic Entity Matching, Bots & Prompt Privacy

## 1. Free-Text-to-Record Matching (Avoid Naive `includes()`)

When an LLM extracts a name (e.g., `"water"`, `"project alpha"`, `"ibuprofen"`) and your backend must map it to an existing DB record, **naive bi-directional substring matching is a bug magnet**:

```ts
// Fragile: "air" matches "parkir"; "a" matches the first record in DB
records.find((r) => r.name.includes(q) || q.includes(r.name));
```

Prefer a deterministic, scored matcher using normalized text (`lowercase`, trimmed, collapsed whitespace, stripped punctuation) plus optional user-defined `aliases`:

1. **Exact match on canonical name or alias** -> score `1.0`.
2. **Whole-token match** (every query token appears as a complete word in the candidate or vice versa, ignoring single-character noise) -> scored by token overlap ratio.
3. **Prefix/substring fallback** only when the shorter string meets a minimum length (e.g., `>= 4` chars) and produces a clear score below exact/token matches.

Return a **three-state decision**, never a silent first-match guess:
- `matched`: single candidate meets `minScore` AND beats the runner-up by `ambiguityMargin` (e.g., `0.15`).
- `ambiguous`: multiple candidates are too close -> reply with the top 2-3 options and ask the user to pick.
- `not_found`: no candidate meets `minScore` -> list valid options or offer to create a new record explicitly.

## 2. Dual-Mode Conversational Bots (Dev vs Production)

For chat-platform bots (Telegram, Discord, Slack, WhatsApp gateways):

| Aspect | Local Development | Production (Serverless / Container) |
| :--- | :--- | :--- |
| **Update Transport** | Long polling or local CLI replay harness | HTTPS Webhook endpoint behind secret/HMAC check |
| **Webhook Secret** | Optional locally, explicit warning if absent | **Required & fail-closed** (`503` if unset, `403` on mismatch using constant-time compare) |
| **Health Probe** | Console startup log | Lightweight `GET /health` endpoint returning `200` for orchestrator readiness |
| **Slow LLM Calls** | Direct inline awaiting is fine | Send typing indicator, acknowledge webhook quickly (or offload to queue if platform timeout is tight) |
| **Duplicate Updates** | Rare | Platforms retry timed-out deliveries; deduplicate by provider update/message ID |

## 3. Idempotent Rate Limiting & Feedback Loops

- **Key limits per user/chat ID** (plus a global/IP backstop for public endpoints) to protect LLM spend from loops or spam.
- Store counters atomically (Redis/Durable Object/atomic DB transaction with `INCREMENT` + window reset) rather than reading then writing `count + 1`.
- Give instant visual feedback (`typing` action, skeleton, or streaming delta) before waiting on a multi-second model call, without blocking error reporting if the feedback call itself fails.

## 4. Prompt Privacy & Operational Logging

- **Never log full raw user prompts, OAuth tokens, or PII in production info logs.** Truncate or log metadata only (`intent`, `confidence`, `latency_ms`, `status`, `token_count`, error code).
- Store `raw_input` in the database only when the feature explicitly needs audit/undo support, scope it strictly to the owning user, and define retention/deletion behavior (e.g., account `/delete` wipes logs and secrets together).
- Separate dev/staging/prod API keys and set hard provider billing caps/alerts before launching any public bot.
