# DESIGN.md | Visual Identity & UI/UX Source of Truth

> Read this document before creating or modifying any UI page, layout, component, or copy in this repository.

## 1. Product Identity & Character
- **Product:** `<1-sentence description of what this product is and is NOT>`
- **Audience & Primary Device:** `<who uses it, e.g., mobile + desktop balance>`
- **Visual Direction:** `<2-3 concrete material/mood traits + reference links, e.g., warm paper editorial, calm dark studio instrument>`
- **Tone of Voice:** `<language, pronoun register, formal vs casual, friendly/empathetic error tone>`

## 2. Color System & Surface Flow
- **Primary Canvas & Cross-Section Flow:**
  - Public pages: `<describe continuous gradient/color stops top-to-bottom so section N end == section N+1 start, flowing seamlessly into footer>`
  - Utility / Admin pages: `<calm, high-contrast neutral surface>`
- **Ink / Text Hierarchy:** Primary `<hex>`, Secondary `<hex>`, Muted `<hex>`
- **Action Hierarchy (Avoid All-Black Monotony):**
  - Primary CTA: `<hex / style>`
  - Secondary CTA: `<hex / style>`
  - Semantic states (Success / Warning / Danger): `<calm tinted tokens>`

## 3. Typography
- **Display / Headings:** `<font family, tracking, selective italic rule>`
- **UI & Body:** `<font family, sizes, sentence case>`
- **Numbers / IDs / Timestamps:** `<monospace font + tabular-nums>`

## 4. Layout, Card Rhythm & Controls
- **Desktop / Mobile Balance:** `<grid breakpoints, max-width, touch target floor >= 40px>`
- **Card Variations (Anti-Monotony):** `<list 2-3 card patterns used across sections>`
- **Interactive Controls:** `<custom dropdowns, modern date/time pickers, sliding tab indicators>`
- **Navigation & Footer Rules:** `<context-aware header CTA, clean footer rules, single placement for secondary promos>`

## 5. Assets & Motion Performance
- **Approved Visual Assets:** `<logos, photography, curated open-source Lottie/icons in public/>`
- **Motion Budget:** `<compositor-only transform/opacity, focal-only autoplay, hover/tap triggers for secondary motion, prefers-reduced-motion>`
- **Spatial Coherence:** `<scene rules, zero overlap, zero clipping>`

## 6. Hard Prohibitions (Anti-Slop)
1. Zero em-dashes (`U+2014`) anywhere in UI copy or docs.
2. No decorative version pills (`v1.0`), `New ✨` badges, `Sparkles` icons, or emoji-filled UI pills.
3. No neon purple-blue glows, gradient headline text, fake metrics, or dead links (`href="#"`).
4. No hand-coded complex SVG mascots or unverified AI slop images.
5. No abrupt section seams (`border-t` cuts) or mismatched generic admin templates.
6. Verify every UI change on localhost (desktop + mobile) before production deployment.
