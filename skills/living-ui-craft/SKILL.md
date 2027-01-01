---
name: living-ui-craft
description: >-
  End-to-end UI/UX design, motion, and anti-slop craftsmanship workflow for web apps, landing pages,
  admin dashboards, interactive widgets, and custom themes. Prevents both generic AI slop (neon glows,
  card clones, em-dash hype copy, broken proportions, crude manual SVGs) and sterile monochrome
  "unslop" templates. Use whenever designing, building, redesigning, auditing, or polishing any user
  interface, layout, component library, animation system, or visual theme across any stack.
---

# Living UI Craft

Build interfaces that feel **alive, cohesive, proportionate, and unmistakably designed by a human**, without falling into either **AI slop** (purple neon glows, card clones, fake badges, broken proportions, em-dash copy) or **sterile unslop** (lifeless gray/monochrome SaaS templates with black buttons everywhere).

Works across any product character (playful community apps, warm editorial sites, sleek dark/ambient themes, dense admin dashboards, interactive widgets) and complements project-specific `DESIGN.md` files.

## Hard Invariants (Never Cut)

1. **Read `PRODUCT.md`, `DESIGN.md`, and product truth first, never improvise brand identity.** Inspect existing `PRODUCT.md`, `DESIGN.md`, styles, logos, real routes, and domain language before touching a component. Keep audience/page intent separate from visual tokens using [assets/PRODUCT-TEMPLATE.md](./assets/PRODUCT-TEMPLATE.md) and [assets/DESIGN-TEMPLATE.md](./assets/DESIGN-TEMPLATE.md) so future chats never drift.
2. **Spatial coherence, accessibility, and reduced-motion safety.** Elements belong to one coherent scene with zero unintended overlap, zero container clipping, zero horizontal overflow, visible focus indicators, and `prefers-reduced-motion` support.
3. **Smooth compositor motion without jank.** Animate compositor-only properties (`transform`, `opacity`) by default, cap simultaneous heavy animations (Lottie/WebGL/Canvas) to focal elements, and avoid scroll-heavy full-page SVG filters that degrade frame rate.
4. **Verify before declaring done.** Run the static scan and inspect the rendered result on localhost across desktop and mobile before shipping (see Phase 6). Always provide a dev-only dummy preview state when auth/data blocks inspecting gated pages (like `/admin` or user portals).

## Default Heuristics (Override With Evidence)

These are strong starting defaults to avoid both AI slop and sterile monochrome templates. **You may override any heuristic** when explicit user direction, an established brand system, or a demonstrably better native CSS/platform pattern applies (follow the Override Protocol in `engineering-discipline`: name the heuristic and give 1 line of evidence).

1. **Faithful to references, never sterile and never slop.** When the user shares a reference screenshot, site, or mockup, match its actual layout grammar, surface depth, and proportions directly instead of falling back to a generic webpage template. Keep surfaces alive and expressive where the product calls for warmth, and calm/high-contrast on utility or admin surfaces.
2. **Preview before heavy implementation.** For new visual directions, major redesigns, or graphic templates, present a clear design plan or concrete preview on localhost before rolling out across pages or deploying to production.
3. **Zero visual seams and varied card rhythm.** Aim for continuous color/atmosphere flow across sections (avoiding abrupt drop-offs or hard `border-t` cuts) and vary card compositions across sections. Override intentionally when a hard divider or uniform grid matches the product's editorial/utility grammar.
4. **Real curated assets over crude manual SVGs or AI image slop.** Prefer curated open-source vector/Lottie libraries or clean photography over hand-coded complex mascots/scenes or generic AI art. Be honest about asset gaps; custom crisp geometric SVG marks or product diagrams are fine when they fit the craft bar.
5. **Human, zero-em-dash copy and modern interactive controls.** Prefer concise, grounded copy without em-dashes (`U+2014`) or decorative hype/emoji pills (`v3.0`, `New ✨`, `Sparkles`), and prefer custom accessible controls over clunky native widgets when they measurably improve usability. Override copy punctuation or native inputs if house style, locale conventions, or mobile platform ergonomics make them better.

---

## Workflow

### Phase 1: Context Lock & Surface Diagnosis
Before writing UI code:
1. Check for `DESIGN.md`, CSS tokens, brand assets/logos, and active routes in the repository.
2. Identify the surface type for every screen in scope:
   - **Public / Expressive Surface** (landing, marketing, showcase, community): living atmosphere, seamless section color flow, varied layout rhythm, tactile motion.
   - **Utility / Power-User Surface** (admin dashboard, forms, settings, moderation): calm high-contrast surface, anti-fatigue spacing, fast scannability, still aligned with the product's visual tokens and card/button craft.
   - **Ambient / Overlay Surface** (desktop widgets, custom IDE themes): seamless chrome integration (sidebar/topbar unified with background canvas), non-intrusive edge placement for focal motion, strict RAM/CPU discipline.
3. If the user provides visual references, list the exact structural traits to preserve (surface material, navigation chrome, color continuity, typographic contrast, interactive physics).
4. **Anti-Template Lock (when fixing "generic" UI without a reference):** Do not jump straight to a canned recipe or starter palette. First name **3 specific generic tells** on the current screen, then derive **2-3 genuinely contrasting directions** from the product's own domain using the 6 visual axes in [references/direction-recipes.md](./references/direction-recipes.md) (varying material, typography, shape grammar, and density, not just color swaps) before rewriting styles.

### Phase 2: Color, Typography & Surface Architecture
Read [references/anti-slop-and-color.md](./references/anti-slop-and-color.md) before locking palette and fonts:
- Escape both neon AI slop and washed-out "AI pastel" / sterile monochrome defaults.
- Engineer **zero-seam transitions**: match the bottom gradient stop of section N to the top gradient stop of section N+1, and flow seamlessly into the footer or sidebar chrome.
- Choose button fills by semantic hierarchy (avoid defaulting every CTA and secondary action to solid black).
- Pair typography with intentional contrast (display/editorial with selective italic emphasis + clean UI sans + `tabular-nums` monospace for IDs, timestamps, metrics).

### Phase 3: Layout Rhythm, Proportions & Modern Controls
Read [references/layout-proportions-and-controls.md](./references/layout-proportions-and-controls.md) before structuring components:
- Balance **both desktop and mobile** (never let mobile-first leave desktop stretched/empty, and never let desktop layouts collide or clip on narrow viewports).
- Break card monotony with at least 2-3 distinct structural treatments across sections.
- Audit column proportions, empty voids, and dynamic data states (empty, 1 item, many items) so cards never look orphaned, floating, or lopsided.
- Replace clunky native controls (cramped date/time inputs, dated settings panels, raw dropdowns) with accessible, modern, tactile interactive controls.
- Keep secondary/admin surfaces equally refined and consistent with public pages.

### Phase 4: Curated Assets, Spatial Coherence & 60fps Motion
Read [references/motion-assets-and-performance.md](./references/motion-assets-and-performance.md) before adding illustrations or motion:
- Use curated open-source assets (Google Noto Animated Emoji, UseAnimations MIT, open-source LottieFiles, clean photography) instead of hand-drawn SVG mascots or AI-generated slop.
- Verify **spatial coherence**: elements belong to one unified scene, scales make physical sense, nothing collides or clips at container edges, and mobile keeps clean spacing.
- Keep scroll silky-smooth: avoid full-viewport SVG turbulence filters on scroll, limit always-playing Lottie loops to focal points, activate secondary props on hover/tap, and keep interactive feedback crisp across desktop and mobile.

### Phase 5: Copywriting & Navigation Hygiene
Read [references/copy-and-qa-protocol.md](./references/copy-and-qa-protocol.md) for the full copy and QA checklist:
- Zero em-dashes (`U+2014`) anywhere in UI copy, labels, or docs.
- Concise, grounded, human language; no marketing hype, no technical cryptography/DB jargon on user-facing hero/forms, and empathetic non-blaming error states.
- Context-aware navigation (header CTA adapts when already on the primary action page; route renames update every URL, link, and label completely).
- Non-spammy placement for support/promo elements (one clean spot rather than repeating across every card).
- Practical mobile & web polish: in-app browser OAuth warning banner (WhatsApp/IG WebView + copy link), `noValidate` inline accessible form validation instead of native browser tooltips, and clean PWA/Service Worker boundaries (never cache `/api/` or `/admin`, sanitize notification URLs).

### Phase 6: Static Scan & Localhost Visual QA (Mandatory Finish Gate)
Never declare a UI change done after only reading code or running a build:
1. Run the zero-dependency static anti-slop scan first: `node scripts/anti-slop-scan.mjs <src-or-file>` (checks em-dashes, `transition: all`, missing focus rings, purple neon gradient tells, hype badges, native dialogs, and Inter-only stacks). Fix all `error` findings (e.g., missing focus rings); `warn`/`info` findings on intentional heuristic overrides may be kept if justified in one line against `PRODUCT.md`/`DESIGN.md`.
2. Verify on **localhost first** (never push unverified UI changes straight to production).
3. Inspect **both desktop (`1440px`) and mobile (`390px`) viewports** in a real browser, checking specifically for:
   - Element collisions, cut-off/clipped containers, horizontal overflow, and lopsided column proportions.
   - Smooth scrolling without jank and responsive interactive states (dropdowns, date/time pickers, tabs, modals, previews, sliding transitions).
   - Visual harmony across every page, including `/admin`, settings, and error/empty states.
4. Use concise steering passes from [references/steering-vocabulary.md](./references/steering-vocabulary.md) (`bolder`, `quieter`, `distill`, `harden`, `clarify`, `polish`) when refining after QA.
5. Update `PRODUCT.md` or `DESIGN.md` whenever new page intents, tokens, or rules are established so future sessions stay locked in sync.

---

## Bundled Files

- [references/anti-slop-and-color.md](./references/anti-slop-and-color.md) - Escaping AI slop, sterile unslop, AI-pastel traps, zero-seam color flow, button hierarchy, typography, and ambient chrome unification.
- [references/layout-proportions-and-controls.md](./references/layout-proportions-and-controls.md) - Desktop/mobile balance, card variety, proportion audits, modern custom controls (dropdowns, date/time, templates), and admin UX ergonomics.
- [references/motion-assets-and-performance.md](./references/motion-assets-and-performance.md) - Open-source asset sourcing, spatial scene coherence, anti-collision rules, scroll-performance budget, and smooth organic motion craft.
- [references/copy-and-qa-protocol.md](./references/copy-and-qa-protocol.md) - Zero-em-dash UX writing, anti-clutter rules, context-aware navigation, dev preview workflow, and pre-handoff visual QA checklist.
- [references/direction-recipes.md](./references/direction-recipes.md) - 6-axis visual direction framework, anti-template lock checklist, and 5 optional archived reference examples (do not reuse verbatim).
- [references/steering-vocabulary.md](./references/steering-vocabulary.md) - 10 focused design adjustment modes (`bolder`, `quieter`, `distill`, `typeset`, `colorize`, `clarify`, `harden`, `animate`, `audit`, `polish`).
- [scripts/anti-slop-scan.mjs](./scripts/anti-slop-scan.mjs) - Zero-dependency static scanner catching em-dashes, `transition: all`, missing focus styles, neon gradient slop, hype badges, and native dialogs without an LLM call.
- [assets/PRODUCT-TEMPLATE.md](./assets/PRODUCT-TEMPLATE.md) - Reusable `PRODUCT.md` starter separating audience, page intent, and hard constraints from visual tokens.
- [assets/DESIGN-TEMPLATE.md](./assets/DESIGN-TEMPLATE.md) - Reusable `DESIGN.md` starter template to lock visual consistency across chats in any project.
- [assets/living-surfaces.css](./assets/living-surfaces.css) - Optional CSS mechanics reference (token layers, compositor transitions, reduced-motion guard); replace palette, radii, and surface effects freely to fit the chosen direction.
- [assets/useSlidingPill.ts](./assets/useSlidingPill.ts) - React hook for Apple-smooth sliding pill segmented controls + directional tab panel transitions.
- [assets/LottieInteractiveProp.tsx](./assets/LottieInteractiveProp.tsx) - Reusable micro-delight prop wrapper (hover/tap spring bounce + speech bubble + replay trigger).
