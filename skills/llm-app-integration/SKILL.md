---
name: llm-app-integration
description: >-
  Universal patterns and safety guardrails for integrating LLMs into real applications and
  conversational bots (classification, structured extraction, intent routing, copilots, and
  chat/webhook automations) across any provider (OpenAI, Gemini, Anthropic, local models) or
  channel (web, Telegram, WhatsApp, Discord, Slack, API). Use when designing LLM pipelines,
  validating model JSON outputs, guarding against prompt injection, matching free-text to DB
  records, handling retries/timeouts, or wiring dev polling vs production webhooks.
---

# LLM App Integration

Integrate LLMs as **replaceable, bounded, failure-resistant components** inside real software instead of fragile prompt scripts that trust raw model output, leak cost on abuse, or guess silently when input is ambiguous.

*Complements `backend-architecture` (overall API/auth/webhook design) and `engineering-discipline` (lean delivery and real verification).*

## Non-Negotiable Principles

1. **Treat LLM output as untrusted external input.** Always parse defensively (strip markdown code fences safely), validate against a strict runtime schema (allowlisted enums/intents, typed fields, numeric bounds, string length caps), and fall back cleanly when validation fails. Never cast `JSON.parse()` straight into domain actions.
2. **Keep providers and guardrails behind swappable interfaces.** Define one typed adapter contract for classification, extraction, and safety screening so deterministic rule-based mocks (Phase 1) can be replaced by live LLM or guardrail APIs without touching callers.
3. **Run cheap deterministic gates before metered calls.** Enforce the pipeline order: per-user rate limit -> length/syntax validation -> safety/prompt-injection screen -> LLM call -> deterministic domain check -> side effect.
4. **Ground extraction and ask back on ambiguity.** Constrain system prompts to extract only explicit evidence from user input (never infer missing entities from unrelated words like time-of-day). When matching free-text to an existing record is missing or ambiguous, ask the user to clarify instead of silently guessing or mutating data.
5. **Bound latency, retries, and cost.** Set explicit outbound timeouts, retry only transient errors (`429`, `502`, `503`, `504`, network resets) with exponential backoff + jitter (respecting `Retry-After`), and surface honest degraded messages instead of swallowing errors or faking success.
6. **Separate dev transport from hardened prod delivery.** For chat/bot integrations, isolate local long-polling or CLI harnesses from authenticated production webhooks (constant-time secret verification, fail-closed config, fast `2xx` ack, deduplicated event IDs, readiness health probe).

---

## Workflow (Progressive Disclosure: Read Only What You Need)

### Phase 1: Pipeline, Contracts & Guardrails
Read [references/pipeline-and-guardrails.md](./references/pipeline-and-guardrails.md) when designing:
- The ordered request pipeline and swappable rule-mock -> LLM adapter contract.
- Layered prompt-injection defenses (why regex screening is Layer 1 only).
- Grounded structured-output prompts and strict runtime validation.
- Timeout, retry, fallback, and cost-control policies.

### Phase 2: Deterministic Matching, Bots & Privacy
Read [references/entity-matching-and-bots.md](./references/entity-matching-and-bots.md) when building:
- Free-text-to-record matching with exact, alias, and token scoring (plus disambiguation replies).
- Dual-mode conversational bots (local polling/CLI vs authenticated webhooks).
- Minimal prompt/PII logging and retention hygiene.

### Phase 3: Pure Reference Helpers & Verification Gate
Adapt and run the zero-dependency reference helpers in [scripts/llm-guards.mjs](./scripts/llm-guards.mjs) before wiring a live model provider:

```bash
node --test skills/llm-app-integration/scripts/llm-guards.test.mjs
```

---

## Bundled Files

- [references/pipeline-and-guardrails.md](./references/pipeline-and-guardrails.md) - Layered pipeline order, swappable mock/provider contracts, prompt-injection defense in depth, grounded extraction rules, runtime schema checks, and retry/fallback policy.
- [references/entity-matching-and-bots.md](./references/entity-matching-and-bots.md) - Safe deterministic entity matching (avoiding naive `includes()` bugs), human-in-the-loop disambiguation, dual-mode webhook/polling architecture, and prompt privacy rules.
- [scripts/llm-guards.mjs](./scripts/llm-guards.mjs) - Zero-dependency pure helpers for safe JSON extraction, strict structured-output validation, ambiguity-aware entity matching, and transient error backoff.
- [scripts/llm-guards.test.mjs](./scripts/llm-guards.test.mjs) - Automated `node --test` suite covering happy paths and adversarial edge cases.
