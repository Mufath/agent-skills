# Layout Rhythm, Proportions & Modern Controls

## 1. Balanced Desktop & Mobile Responsiveness

Do not over-index on one viewport at the expense of the other:
- **Avoid "mobile-first stretched to desktop":** A narrow single column or oversized button stack looks empty and awkward on a 1440px screen. Use structured multi-column grids, balanced side-by-side previews, and intentional horizontal rhythm on desktop.
- **Avoid "desktop squeezed onto mobile":** Check `360px-414px` widths explicitly for colliding floating elements, cramped top margins, overflowing tables/heatmaps, truncated labels, and hidden interactive controls.
- Keep touch targets comfortable (`>= 40px-44px` height) on mobile without making desktop controls bloated.

---

## 2. Anti-Card-Clone Rhythm

Repeating the exact same bordered white card across every section makes even a clean interface feel templated and dull. Vary visual containers across adjacent sections:
1. **Overlapping / Layered Dual-Cards:** Two softly offset cards showing before/after or cause/effect.
2. **Tilted Twin Mini-Cards:** Subtle counter-rotated (`-2deg` / `+2deg`) preview chips or notes.
3. **Peeking Sheet / Mini-Table:** A structured 3-row list or preview sheet emerging from the bottom edge of a tinted container.
4. **Interactive Showcase / Stack Deck:** For ordered queues or galleries where users want to peek ahead while preserving sequence (e.g., draggable/swipeable card deck with tactile throw physics while enforcing strict action order on the active front item).

---

## 3. Proportion & Empty-Space Audits

Sloppy proportions ruin otherwise good designs. Before finishing any screen, audit:
- **Left/Right Column Balance:** Check split layouts (e.g., 5/7, 6/6, 4/8) with real and minimal data. If one side is tall and the other looks tiny, floating, or empty ("kanan kebesaran, kiri kekecilan"), rebalance column widths, make card heights adaptive, or move supporting metadata to balance visual weight.
- **Dynamic Data States:** Test screens with **0 items, 1 item, 3 items, and 20+ items**. Never hardcode a giant fixed-height container for a leaderboard or card that looks awkwardly empty when only 1-2 records exist.
- **Consistent Data Visualization Framing:** For heatmaps, calendars, or activity charts, keep a **consistent spatial frame** (e.g., fixed 1-year calendar view with a clean year switcher `< 2025 | 2026 >`) rather than toggles (`90d / 6m / 1y`) that violently jump container width and break page symmetry.
- **Desktop Widgets / Fixed-Ratio Canvases:** Respect exact slot ratios (e.g., icon docks, note frames, weather/lyric cards). Never let text truncate mid-word ("Agenda ter..."), sticky notes clip off-edge, or an icon zone expand wider than requested and collide with background lines.

---

## 4. Modern Interactive Controls (No Dated Native Inputs)

Users immediately notice dated or clumsy form controls. Replace raw browser defaults whenever precision or comfort matters:
- **Date & Time Pickers:** Never force users to click month-by-month arrows 12 times or squint at tiny native `<input type="time">` spinners. Provide:
  - Direct **Month and Year dropdown/jump selectors** inside a clean popover calendar.
  - Clear, spacious hour/minute selectors or quick-preset chips (`Sekarang`, `+1 jam`, etc.) with keyboard + touch support.
- **Dropdowns & Selects:** Replace unstyled OS `<select>` menus with custom accessible popovers (Radix / Headless UI / custom ARIA listbox) matching the app's border radius, shadow, hover tint, and smooth entrance motion.
- **Settings & Configuration Panels:** Group controls cleanly with tactile switches, segmented pills with sliding active indicators, and **smart unit/template calculators** (e.g., pick a preset template + edit quantity to auto-compute total, plus an option to add custom templates) rather than repetitive raw text fields.
- **Action Consistency:** Every interactive control (tab switcher, filter pill, modal, preview toggle, swipeable card) must genuinely work and update live state. Never ship non-functional preview widgets or dead tabs.
- **Interactive Pan/Zoom Viewports (Images, Floor Plans, Diagrams):** Apply a small drag threshold (`>= 4px`) plus a brief post-drag click guard (`justDragged`) so panning never accidentally activates pins or buttons underneath. Zoom around the cursor/pinch midpoint rather than the viewport corner, and attach a `ResizeObserver` so overlaid markers stay aligned across window and drawer resizes.

---

## 5. Admin & Operator Ergonomics

Treat internal dashboards as first-class products:
- **Reduce moderation/operator fatigue:** High legibility, clear visual grouping, scannable metadata (exact timestamps, sender alias/status, quick actions), and no distracting neon clutter.
- **Unified queues over forgotten tabs:** Prefer keeping priority/special items visible inside the main workflow (with clear visual distinction) rather than burying them in separate tabs operators forget to check, while still keeping dedicated archive/history tabs for resolved items (never silently vanish closed reports).
- **Consistent visual language:** Admin cards, modals, buttons, and sliding tab indicators should feel like the calm sibling of the public site, never an unrelated boilerplate dashboard.
- **Always audit admin alongside public pages** for accessibility, mobile usability, and layout breakage.
