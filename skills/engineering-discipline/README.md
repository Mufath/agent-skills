# engineering-discipline

A lean, framework-agnostic skill for disciplined AI coding sessions: prevents both over-engineering (unused abstractions, unneeded packages) and careless shortcuts (skipped tests, guessed specs, unverified fixes).

## What It Includes

- [`SKILL.md`](./SKILL.md): 7-step delivery loop (`Define -> Plan -> Climb Ladder -> Build Slice -> Verify -> Simplify -> Report`).
- [`references/complexity-ladder.md`](./references/complexity-ladder.md): 6-rung YAGNI / reuse-first ladder plus explicit safety invariants that must never be simplified away.
- [`references/anti-rationalization-and-tdd.md`](./references/anti-rationalization-and-tdd.md): Pre-code scoping questions, Red-Green-Refactor slice guidance, and an anti-rationalization table.

## When to Use

Trigger when scoping a new feature, reviewing architecture bloat, choosing whether to install a new package, debugging with regression tests, or auditing a PR before shipping.
