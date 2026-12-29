---
name: interactive-sim-game
description: >-
  Universal architecture for browser-based interactive simulations and serious games (triage queues,
  dispatch/clinic sims, kitchen-rush, crisis response, logistics, and edutainment) with decoupled
  pure engines, canonical entity catalogs, reservation-aware inventory, escalating event directors,
  timestamp-anchored timers, companion tools, and evaluated result reports.
---

# Interactive Sim Game

Build **modular, race-free, mobile-ready** browser simulations and serious games (triage desks, service queues, emergency dispatch, pharmacy/clinic trainers, kitchen rush, logistics, or interactive edutainment) without giant monolithic components, silent key typos, drifting timers, duplicated scoring logic, or desktop-only mechanics.

*Complements `interactive-story-web` (linear/chapter-based web stories & recaps), `living-ui-craft` (visual polish & QA), and `engineering-discipline` (lean delivery & verification).*

## Non-Negotiable Principles

1. **Decouple the simulation engine from UI components.** Never jam sprites, scenes, audio synthesis, timers, disaster/event loops, scoring, and modals into one 1,000+ line component. Isolate pure rules inside `engine/` (`storage.ts`, `catalog.ts`, `scoring.ts`, `events.ts`, `audio.ts`) with automated unit tests.
2. **One canonical entity catalog, zero silent drops.** Every item, resource, tool, or rule ID lives in one typed source of truth shared across gameplay, reference/wiki screens, and restock/order forms. Validate referenced IDs explicitly and fail/surface errors instead of silently ignoring unknown keys (`if (map[key] !== undefined)`).
3. **Structured rule predicates, never free-text substring matching.** Model conflicts, contraindications, incompatibilities, or prerequisites as structured ID arrays (`blockedItemIds: ["item_a"]`) rather than matching display text with `.includes()`.
4. **Reservation-aware inventory and pure single-source scoring.** Count items currently staged in a tray/workbench against available stock so players cannot double-pick scarce resources. Compute scores, penalties, accuracy, and grades in one pure helper reused by both end-of-run modals and printable report/certificate pages.
5. **Timestamp-anchored timers and namespaced persistence.** Store a namespaced `startMs` timestamp and derive remaining time from `Date.now()` so navigating across sub-pages (reference, forms, logs) or reloading never resets or drifts the clock. Never call `localStorage.clear()` / `sessionStorage.clear()`.
6. **Deterministic randomness, cleaned timers, and device parity.** Keep `Math.random()` out of render bodies (use seeded PRNGs or pre-memoized ambient props). Track and clear every `setTimeout` / `setInterval` / listener on unmount, reuse one lazy singleton `AudioContext` for synthesized SFX, support `pointer*` events for mouse + touch parity, and scale `<canvas>` by `devicePixelRatio`.
7. **Theme continuity and print-ready evaluation reports.** Match `ErrorBoundary` and secondary pages to the app's visual system, and provide `@media print` styles whenever offering a printable report or certificate (`window.print()`).

---

## Workflow (Progressive Disclosure)

### Phase 1: Simulation Architecture & State Boundaries
Read [references/simulation-architecture.md](./references/simulation-architecture.md) to plan:
- Recommended `src/engine/` + `src/components/sim/` modular folder split.
- Canonical entity catalog & structured rule schema (plus mission/scenario pack overrides).
- Queue/request lifecycle, patience/wait limits, and escalating `progressRatio` curves.
- Event director with cooldowns, auto-dismissing alerts, stun/recovery safety, and companion tool loops (reference guide + restock/requisition form wired to live state).
- Accessible desktop/mobile input parity, HiDPI canvas, singleton Web Audio, and `@media print` result views.

### Phase 2: Pure Engine Helpers & Verification Gate
Adapt and run the zero-dependency reference helpers in [scripts/sim-engine.mjs](./scripts/sim-engine.mjs) before building heavy UI animations:

```bash
node --test skills/interactive-sim-game/scripts/sim-engine.test.mjs
```

### Phase 3: Localhost QA Across Real Play Sessions
- Verify **first-run vs reload** behavior (optional intro/prologue plays once via a namespaced `introDone` flag; clock stays continuous across sub-page navigation).
- Verify **edge cases**: empty queue, out-of-stock item, duplicate click on scarce stock (`qty = 1`), critical rule violation, timeout expiration, invalid/unknown key in restock form, and clean session reset without touching unrelated storage keys.
- Verify **mobile (`390px`) and desktop (`1440px`)** pointer/touch controls, `prefers-reduced-motion`, and print preview if reporting/certificate printing is included.

---

## Bundled Files

- [references/simulation-architecture.md](./references/simulation-architecture.md) - Modular engine split, canonical catalogs, structured rules, reservation-aware queues, escalation & event director patterns, cross-page timers, Web Audio singleton, pointer/HiDPI canvas, and printable evaluation reports.
- [scripts/sim-engine.mjs](./scripts/sim-engine.mjs) - Zero-dependency pure helper module covering seeded PRNG, namespaced storage keys, timestamp-anchored timers, escalation curves, key validation, structured conflict checks, reservation-aware stock selection, and session scoring.
- [scripts/sim-engine.test.mjs](./scripts/sim-engine.test.mjs) - Automated `node --test` suite covering normal behavior and boundary edge cases.
