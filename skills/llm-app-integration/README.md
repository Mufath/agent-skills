# llm-app-integration

Universal patterns, safety guardrails, and testable helper primitives for integrating **LLMs into real applications and conversational bots** (classification, structured extraction, intent routing, copilots, and chat/webhook automations) across any provider or stack.

## What This Skill Prevents

- Casting raw `JSON.parse()` model output straight into database mutations without runtime schema validation.
- Burning API budget or exposing prompts without rate limits and cheap pre-validation gates ahead of the LLM call.
- Treating regex prompt-injection filters as a complete security boundary.
- Silent wrong mutations from hallucinated entities or naive bi-directional `includes()` record matching.
- Fragile retry loops that ignore `429`, timeouts, `Retry-After`, or jitter.
- Hard-wired provider SDKs that prevent starting with deterministic mocks or swapping models cleanly.
- Mixing unauthenticated local polling loops with fail-open production webhook handlers.

## Contents

- [`SKILL.md`](./SKILL.md) - Core principles and 3-phase workflow.
- [`references/pipeline-and-guardrails.md`](./references/pipeline-and-guardrails.md) - Ordered pipeline, swappable adapters, layered injection defense, grounded prompts, runtime validation, and bounded retry/fallback rules.
- [`references/entity-matching-and-bots.md`](./references/entity-matching-and-bots.md) - Safe alias/token entity matching, disambiguation flows, dual-mode polling/webhook delivery, and prompt privacy hygiene.
- [`scripts/llm-guards.mjs`](./scripts/llm-guards.mjs) - Zero-dependency pure helpers for JSON extraction, schema validation, ambiguity-aware matching, and retry/backoff math.
- [`scripts/llm-guards.test.mjs`](./scripts/llm-guards.test.mjs) - Automated unit tests (`node --test`).

## Run Tests

```bash
node --test skills/llm-app-integration/scripts/llm-guards.test.mjs
```
