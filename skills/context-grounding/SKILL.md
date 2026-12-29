---
name: context-grounding
description: >-
  Turn vague, broad, or underspecified requests into grounded, concrete briefs before acting across
  any domain (software, product, research, docs, design, or video). Reads existing workspace facts
  first, asks at most 3 high-leverage clarifying questions with recommended defaults, states
  explicit assumptions and non-goals, and persists context in CONTEXT.md or PRODUCT.md. Use
  whenever a user request is general, open-ended, or missing critical context so the agent does
  not guess blindly.
---

# Context Grounding

Stop guessing when a request is broad or underspecified. Anchor every task in **real workspace facts**, sharpen intent with **at most 3 high-leverage questions**, and lock a crisp brief before executing heavy work.

*Works across any domain (code, product strategy, writing, APSI specs, UI, or video). Once the brief is clear for software implementation, hand off to `engineering-discipline` (or the matching domain skill).*

## Non-Negotiable Principles

1. **Read reality before asking.** Always inspect existing files (`README.md`, `PRODUCT.md`, `DESIGN.md`, `CONTEXT.md`, manifests, or attached references) first. Never ask the user a question that the workspace already answers.
2. **Respect clear requests.** If the task is small, concrete, and unambiguous, **execute immediately** without turning it into an unnecessary questionnaire.
3. **Ask fast, sharp, bounded questions.** When ambiguity materially changes the outcome, ask at most **3 focused questions** with a sensible recommended default for each so the user can reply quickly.
4. **State assumptions, non-goals, and done-when explicitly.** Before starting multi-step work on a broad request, write a compact 5-line brief showing what you will do, what you will *not* do, and how success will be verified.
5. **Persist durable truth.** When key context does not yet live in the project, offer to save it into `CONTEXT.md` (or `PRODUCT.md` for UI/product work) so future conversations stay grounded.

---

## 4-Step Grounding Protocol

Read [references/clarification-and-brief-protocol.md](./references/clarification-and-brief-protocol.md) when framing a complex or ambiguous request:

1. **Scan:** Check workspace facts (goals, audience, language, tech stack, existing files, constraints).
2. **Diagnose Ambiguity:** Classify each gap as:
   - *Blocker* (changes architecture, audience, safety, or deliverables) -> **ask before acting**.
   - *Minor detail* (low risk, reversible) -> **choose a sensible default and label it clearly**.
3. **Clarify or Brief:**
   - If blockers exist -> ask `1-3` crisp questions (multiple-choice when helpful, recommended option first).
   - If no blockers remain -> present a compact brief from [assets/CONTEXT-BRIEF-TEMPLATE.md](./assets/CONTEXT-BRIEF-TEMPLATE.md) and proceed.
4. **Lock & Route:** Persist durable decisions in `CONTEXT.md` / `PRODUCT.md`, then execute with the right specialist skill.

---

## Bundled Files

- [references/clarification-and-brief-protocol.md](./references/clarification-and-brief-protocol.md) - Fast triage matrix (act vs assume vs ask), high-leverage question patterns across domains, and anti-interrogation rules.
- [assets/CONTEXT-BRIEF-TEMPLATE.md](./assets/CONTEXT-BRIEF-TEMPLATE.md) - Compact, domain-agnostic `CONTEXT.md` / task-brief starter to stop repeated drift across sessions.
