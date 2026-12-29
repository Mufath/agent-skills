# Interactive Simulation & Serious Game Architecture

Patterns here apply to any browser-based queue, dispatch, triage, resource-management, training, or tycoon simulation across any domain or frontend framework.

---

## 1. Recommended Modular Split

Keep presentation thin and simulation logic pure and testable:

```text
src/
├── engine/
│   ├── catalog.ts         # Canonical entity IDs, labels, icons, defaults, scenario packs
│   ├── storage.ts         # Namespaced key registry + safe JSON load/save/clearSession
│   ├── scoring.ts         # Single pure scoring, penalty, accuracy, and grade calculator
│   ├── rules.ts           # Structured conflict/prerequisite checks + stock reservation
│   ├── events.ts          # Escalation curve, event director, cooldowns
│   └── audio.ts           # Lazy singleton AudioContext + mute toggle + cleanup
├── data/
│   └── scenarios.json     # Editable scenario packs loaded against canonical catalog IDs
├── components/
│   ├── sim/               # Queue panel, active workbench, stock rack, alert stack
│   ├── scene/             # Optional ambient backdrop (memoized particles, reduced motion)
│   └── ErrorBoundary.tsx  # Theme-matched recovery UI using clearSession(), never clear()
└── pages/
    ├── SimPage.tsx        # Thin orchestrator wiring engine hooks to UI
    ├── ReferencePage.tsx  # Searchable/filterable domain reference reading catalog.ts
    ├── ReorderForm.tsx    # Companion form submitting validated IDs into live sim state
    └── ResultsPage.tsx    # Evaluation log + grade from scoring.ts + @media print styles
```

Avoid putting SVG sprites, ambient scenes, audio synth, timers, event loops, workbench UI, scoring, and modals in a single file.

---

## 2. Canonical Entity Catalog & Structured Rules

Never duplicate entity IDs or display lists across gameplay, reference pages, and restock forms:

- Define each entity once in `catalog.ts` (keyed by stable snake_case or kebab-case ID).
- Reference pages and forms derive dropdowns, icons, and labels from that catalog rather than hand-retyping parallel arrays.
- Validate any external/form/scenario ID list with `validateEntityKeys(items, catalog)` before mutating state so typos (e.g., `"item_a: "` or stale aliases) fail loudly instead of silently becoming no-ops under `if (stocks[key] !== undefined)`.
- Express incompatibilities, allergies, prerequisites, or banned combinations as structured ID arrays (`blockedItemIds: ["item_a"]`) checked via `checkStructuredRuleConflict(...)`, never brittle free-text `.includes()` substring checks.

---

## 3. Reservation-Aware Stock & Single-Source Scoring

When a player stages items into a workbench, tray, or cart before committing:

1. Compute effective availability as `stocks[id] - countInSelection(selectedIds, id)`.
2. Block adding another copy once effective availability hits `0` or the workbench hits `maxSlots`.
3. Only commit the permanent decrement when the player submits the action (atomically in state).
4. Record every outcome in an immutable session log (`SUCCESS`, `RULE_VIOLATION`, `TIMEOUT`, etc.) with timing ratio `speedRatio = clamp(1 - elapsed / waitLimit, 0, 1)`.
5. Pass that log into a single pure `scoreSession(log, weights)` function used by **both** the in-game summary modal and any dedicated results/certificate page so numbers never diverge.

---

## 4. Timers, Queue Lifecycle & Escalating Event Director

- **Timestamp-anchored session clock:** store `startMs = Date.now()` under a namespaced key (`${prefix}:${scenarioId}:start_ms`) and compute `remaining = Math.max(0, durationSec - Math.floor((Date.now() - startMs) / 1000))` on every tick. Switching between gameplay, reference guides, and forms (or reloading) preserves the exact real clock.
- **Stable interval effects:** keep rapidly changing UI selection state (such as `focusedEntityId`) out of `setInterval` dependency arrays. Read latest values through refs so clicking an item never restarts the tick loop.
- **Track every nested timeout:** store timeout IDs in a ref `Set` (for timed events, flashes, stun states, or typewriter steps) and clear them all on unmount or mission exit.
- **Escalating difficulty curve:** compute `progressRatio = clamp(elapsedSec / durationSec, 0, 1)` and interpolate spawn/event probability linearly from `baseChance` to `maxChance`. Add cooldowns so destructive events do not stack unfairly back-to-back, and auto-dismiss toast alerts after a fixed TTL.
- **First-run intro gating:** persist a namespaced `intro_done` flag once an opening cutscene/prologue finishes so returning players jump straight into gameplay, with an optional explicit replay button.
- **Consistent session reset:** expose one `clearSessionKeys(prefix, scenarioId)` helper shared by `Exit`, `Restart`, `Results`, and `ErrorBoundary`. Never call `localStorage.clear()` / `sessionStorage.clear()`.

---

## 5. Audio, Ambient Scene & Cross-Device Input

- **Singleton Web Audio:** if synthesizing SFX (chime, click, alarm, rumble), create **one** lazy `AudioContext` on the first user gesture, expose a mute toggle, and reuse it across calls. Never construct `new AudioContext()` inside each sound call (browsers cap active contexts and silently mute further audio).
- **No dead media refs:** remove unused `<audio>` elements, unused refs, and external hotlinked media URLs. Prefer durable local assets or self-contained synthesis.
- **Pre-memoize ambient randomness:** generate particle positions, delays, and durations once via `useMemo` or a seeded PRNG (`createSeededRng`) so unrelated 1-second timer ticks never cause visual jitter. Respect `prefers-reduced-motion: reduce`.
- **Pointer + touch parity:** interactive overlays (spotlights, drag-and-drop, drawing pads) must listen to `pointerdown` / `pointermove` / `pointerup` (with graceful mobile behavior), never `mousemove` alone.
- **HiDPI `<canvas>`:** scale backing dimensions (`canvas.width = rect.width * dpr`) and `ctx.scale(dpr, dpr)` on mount and resize so strokes stay crisp on Retina/mobile screens.

---

## 6. Companion Tool Loop & Printable Reports

Strong serious games turn supporting UI into meaningful mechanics:
- **Reference / Wiki page** (`/reference`): searchable, filterable guide built directly from `catalog.ts` that helps players make accurate decisions under time pressure.
- **Action / Requisition form** (`/request`): validated form that writes approved changes back to the active session state (and clearly indicates client-side simulation mode when there is no backend).
- **Evaluation report** (`/results`): per-item breakdown showing what was submitted, what was expected, and why penalties occurred. If offering `window.print()`, add `@media print` rules that hide navigation/action buttons and switch dark backgrounds to clean, high-contrast ink-on-paper styling.

---

## 7. Pre-Ship Verification Checklist

- [ ] Pure engine helpers tested via unit tests (empty queue, scarce stock double-click, rule violation, timeout, unknown catalog key, zero-item score).
- [ ] Single canonical catalog drives gameplay, reference guide, and forms (zero duplicated entity lists).
- [ ] Single `scoreSession` powers both modal summary and results page.
- [ ] Zero `localStorage.clear()` / `sessionStorage.clear()` calls; reset removes only namespaced keys.
- [ ] Every `setInterval`, `setTimeout`, and window listener is cleaned up on unmount.
- [ ] Works seamlessly on both mouse desktop (`1440px`) and touch mobile (`390px`).
- [ ] Durable assets only (no expiring preview URLs), `ErrorBoundary` matches app theme, and `@media print` verified if printable.
