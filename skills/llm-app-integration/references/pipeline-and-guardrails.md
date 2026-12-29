# LLM Pipeline, Contracts & Guardrails

## 1. Layered Request Pipeline (Cheapest Gates First)

Always run deterministic, zero-token checks before invoking a metered model:

```text
Incoming message / request
  1. Per-user / IP rate limit          (reject bursts with calm cooldown message)
  2. Length & basic input validation   (trim, max chars, reject empty/binary junk)
  3. Safety / prompt-injection screen  (cheap heuristic or dedicated classifier)
  4. Auth / account-link verification  (never call the LLM for unlinked users)
  5. LLM call with explicit timeout    (structured output mode + low temperature)
  6. Runtime schema validation         (allowlist intent/enum, types, bounds)
  7. Deterministic domain matching     (match records safely; ask back if ambiguous)
  8. Scoped DB mutation / action       (atomic updates, idempotency, audit metadata)
  9. Honest user reply                 (reflect actual persisted result, not raw AI text)
```

Keep side effects strictly **after** steps 6 and 7. Never let the model execute writes, SQL, shell commands, or arbitrary URLs directly from prose.

## 2. Swappable Adapter Boundary (Mock -> Real Provider)

Design classification, extraction, and safety screening as tiny typed interfaces so you can ship end-to-end flows with deterministic rules first and upgrade later without changing callers:

```ts
export interface IntentClassifier {
  classify(text: string): Promise<ClassifiedIntent>;
}

export interface PromptShield {
  check(text: string): Promise<{ allowed: boolean; reason?: string; score?: number }>;
}
```

Benefits:
- Fast, zero-cost local development and deterministic automated tests.
- Clean migration from regex/rule-based MVP -> Gemini/OpenAI/Anthropic/local model -> dedicated moderation API.
- One place to swap model names, temperature, timeouts, and cost logging.

## 3. Prompt-Injection Defense in Depth

Regex filters for phrases like `ignore previous instructions` or `system:` are useful as a **cheap Layer 1 tripwire**, never as your primary defense. Attackers bypass keyword lists with paraphrasing, encoding, or non-English phrasing.

Layer defenses instead:
1. **Least-privilege routing:** The model only emits a fixed JSON enum (`intent`) and extracted parameters; application code decides what actions exist and always enforces the authenticated `user_id` / `tenant_id` in DB queries.
2. **Explicit untrusted-data framing:** Delimit user text clearly from system instructions when constructing prompts.
3. **Output validation:** Reject unknown intents, extra unexpected actions, or out-of-range numbers before routing.
4. **Confirm destructive/high-impact intents:** Account deletion, bulk updates, payments, or external emails require explicit user confirmation outside the LLM response.

## 4. Grounded Structured-Output Prompting

When extracting structured entities from free text:
- Use the provider's native JSON/structured-output mode (`responseMimeType: 'application/json'`, JSON Schema, or tool-calling) with low temperature (`0` to `0.2`) for classification/extraction tasks.
- **State negative extraction rules explicitly:** forbid inferring entities from incidental context (e.g., a time word like `"morning"` must not be guessed as `"sleep"`).
- **Keep few-shot examples clean and valid:** never include unrelated fields (like `taskTitle`) inside a `LOG_ACTIVITY` example, because models mirror stray keys.
- **Distinguish user-facing copy from structured state:** if the model drafts a friendly `replyText`, treat it as optional flavor text; append verified facts (saved name, amount, date, error/degraded state) from application code so the reply never lies about what actually happened.

## 5. Defensive Parsing & Runtime Schema Validation

Even with JSON mode enabled, models occasionally wrap output in markdown fences, omit required fields, emit `null` instead of strings, or invent enum values.

Always:
1. Strip optional ```` ```json ... ``` ```` fences cleanly (handling whitespace and newlines) before `JSON.parse()`.
2. Validate at runtime using Zod/Valibot/custom guards:
   - `intent` is in an explicit allowlist `Set` (unknown values fall back to `UNKNOWN`).
   - Numbers are finite and within sane domain bounds (`min <= value <= max`).
   - Strings are trimmed and length-capped.
   - `confidence` is clamped or rejected if outside `[0, 1]`.
3. Return a safe fallback (`{ intent: 'UNKNOWN', ... }`) on parse/validation errors and log structured diagnostics without dumping sensitive user content.

## 6. Outbound Resilience: Timeouts, Retries & Degradation

- **Always set a timeout** (e.g., `AbortSignal.timeout(10_000)` to `20_000` for user-facing chat).
- **Retry only transient errors:** HTTP `429`, `502`, `503`, `504`, timeout/abort/network resets. Do **not** blindly retry `400`, `401`, `403`, or malformed-schema errors.
- **Use exponential backoff + jitter**, capping delay and honoring `Retry-After` headers when present.
- **Fail honestly:** if retries exhaust, return a calm degraded message (e.g., "Service is temporarily busy, please try again shortly") and never pretend an action was saved.
- **Persist provenance metadata** on AI-created records when helpful (`source`, `ai_confidence`, `raw_input` only if privacy policy allows) so users and audits can inspect misclassifications.
