# interactive-sim-game

Universal foundation for browser-based interactive simulations and serious games (triage queues, dispatch/clinic trainers, kitchen rush, crisis response, logistics, and edutainment).

## Contents

- [`SKILL.md`](./SKILL.md) - Core principles, workflow, and QA checklist.
- [`references/simulation-architecture.md`](./references/simulation-architecture.md) - Decoupled engine architecture, canonical catalogs, structured rule matching, reservation-aware stock, event directors, cross-page timers, audio/input hygiene, and print-ready result reports.
- [`scripts/sim-engine.mjs`](./scripts/sim-engine.mjs) - Zero-dependency pure helpers for simulation invariants and scoring.
- [`scripts/sim-engine.test.mjs`](./scripts/sim-engine.test.mjs) - Automated `node --test` suite.

## Run Tests

```bash
node --test skills/interactive-sim-game/scripts/sim-engine.test.mjs
```
