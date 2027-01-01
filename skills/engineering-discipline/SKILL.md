---
name: engineering-discipline
description: >-
  Cross-stack engineering discipline for lean, reliable software delivery: YAGNI complexity ladder,
  pre-code scoping, test-driven slices, anti-rationalization checks, and honest verification. Use
  when planning non-trivial features, refactoring, debugging, deciding whether to add a dependency or
  abstraction, reviewing changes, or preventing over-engineering and skipped tests.
---

# Engineering Discipline

Write the **smallest safe change** that solves the real problem, prove it works with real checks, and refuse shortcuts that hide bugs or invent unnecessary complexity.

## Non-Negotiable Principles

1. **Frame before coding.** For ambiguous or non-trivial tasks, state assumptions, constraints, and acceptance criteria first. Ask a focused clarifying question instead of guessing across major product or data boundaries.
2. **Climb the complexity ladder before writing code.** Prefer deleting or skipping unnecessary work, then native platform features, existing repo helpers, and standard libraries before writing custom abstractions or installing new packages. Read [references/complexity-ladder.md](./references/complexity-ladder.md).
3. **Never cut safety to stay "simple".** Trust-boundary validation, authorization, injection prevention, atomic writes, and data-loss safeguards are **never** optional bloat.
4. **Tests are proof, not optimism.** Deliver in small vertical slices, reproduce bugs with a failing test before patching whenever feasible, and report exact commands and outcomes without claiming unrun checks passed.
5. **Reject rationalizations.** When tempted to skip verification, widen scope, or defer an obvious flaw, check the anti-rationalization table in [references/anti-rationalization-and-tdd.md](./references/anti-rationalization-and-tdd.md).

## Rule Adaptation: Hard Invariants vs Default Heuristics

Skills preserve proven lessons, not permanent dogma. When applying any skill (including this one), separate rules into two tiers:

- **Hard Invariants (never silently cut):** Trust-boundary validation, authorization, injection prevention, atomic writes, data-loss safeguards, accessibility, and honest verification of executed checks.
- **Default Heuristics (override with evidence):** Stack preferences, visual recipes, helper templates, node/line budgets, and legacy runtime workarounds.

**Override Protocol:** If the repository, official docs, or a newer native platform feature clearly offers a simpler, safer, or better approach than a skill heuristic, **do not follow the stale rule blindly**. Instead:
1. Apply the better approach (while keeping all Hard Invariants intact).
2. State in 1-2 lines which heuristic you overrode and the concrete evidence (docs, version, benchmark, or explicit user direction).
3. If the lesson generalizes beyond this task, propose a focused update via `skill-distiller` instead of silently drifting.

## Lean Delivery Loop

```text
Define -> Plan -> Climb Ladder -> Build Slice -> Verify -> Simplify -> Report
```

1. **Define:** Restate the goal, non-goals, and concrete acceptance check in 2-5 lines.
2. **Plan:** Break multi-file work into small atomic steps. Keep edits confined to files that actually need changing.
3. **Climb Ladder:** Stop at the lowest rung that cleanly solves the task (no speculative helpers, no premature microservices, no unused config knobs).
4. **Build Slice:** Make one cohesive change at a time, preserving existing conventions and leaving unrelated code untouched.
5. **Verify:** Run the narrowest relevant real check (`test`, `typecheck`, `build`, runtime smoke check) and fix root causes rather than silencing errors.
6. **Simplify:** Review `git diff` once before finishing to drop dead code, unused imports, leftover debug logs, and accidental bloat.
7. **Report:** Summarize what changed, what was verified (with real output), and any remaining risks or pre-existing debt honestly.

## Bundled Files

- [references/complexity-ladder.md](./references/complexity-ladder.md) - YAGNI / reuse-first decision ladder, what must never be cut, and dependency vetting rules.
- [references/anti-rationalization-and-tdd.md](./references/anti-rationalization-and-tdd.md) - Pre-code framing prompts, Red-Green-Refactor slices, and anti-rationalization table countering common AI shortcuts.
