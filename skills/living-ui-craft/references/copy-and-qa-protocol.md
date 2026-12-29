# UX Copywriting, Navigation Hygiene & Visual QA Protocol

## 1. Human, Anti-AI Copywriting Rules

AI-written interfaces give themselves away instantly through punctuation, tone, and clutter. Follow these strict rules across all UI copy, empty states, alerts, and documentation:

1. **Zero Em-Dashes (`U+2014`):** Never use the em-dash character (`U+2014`) in UI text, labels, tooltips, or READMEs. Use commas, periods, colons, parentheses, or short hyphens (`-`) / pipes (`|`) when separating titles.
2. **Concise & Grounded, Never Overwordy:** Write short, direct sentences. Cut empty filler adjectives ("revolutionary", "seamless synergy", "next-generation").
3. **Zero Decorative UI Clutter:**
   - Never add useless metadata pills like `App • v3.0`, `Community Guide • v2.0`, `New ✨`, or emoji-stuffed status badges.
   - Never use `Sparkles` icons as generic decoration.
   - Never paste technical jargon or feature taglines (e.g., `Zero-Knowledge • Open Moderation`) into irrelevant corners like footers. Mention technical concepts only in the specific section that actually explains them.
4. **Plain User Language on Front Surfaces:** Keep cryptography, database, and backend names (`HMAC-SHA256`, `D1`, `VAPID`, `JWT`) out of public hero sections and user login forms. Place technical explanations in dedicated privacy/security/disclaimer pages.
5. **Consistent Persona & Empathetic Errors:**
   - Stick to one pronoun register across the entire product (e.g., consistent casual Indonesian `"kamu"`, never mixing `"kamu"` and `"Anda"`).
   - Error states, validation hints, rate limits, and rejection reasons must stay calm, clear, and helpful, never blaming or scolding the user.
   - Use concrete, human-readable dates and times (e.g., `4 Juni 2026 pukul 14.30 WIB`).
6. **Domain Truth Check:** Never invent fake school names, fake metrics, wrong feature descriptions (e.g., calling a manually moderated platform an "autobase" or "bot"), or unverified claims. Verify every proper noun against the actual codebase and user docs.
7. **Real Wiring & Icon Consistency:** Wire dashboards to real backend endpoints when they exist (never ship static mock numbers or hardcoded notification badges as live state), and reuse the installed icon library instead of duplicated or semantically mismatched inline `<svg>` paths.

---

## 2. Navigation, Route & Placement Hygiene

- **Context-Aware Header CTA:** If the primary navbar CTA links to `/create` or `/submit` and the user is already on that page, change the CTA to the logical next action (e.g., `Check Status` or `View History`) instead of linking to the current page.
- **Complete Route & Naming Consistency:** When a feature or section is renamed (e.g., from `donatur` to `dukungan`), update **everything**: route URLs, redirects, navbar/footer links, page titles, canonical URLs, sitemaps, and component copy. Leave zero stale names behind.
- **Clean Public Footers:** No `/admin` links, no version badges, no hard top divider seams (`border-t`) breaking background flow, and no filler taglines.
- **Single Non-Spammy Placement for Support / Promo Links:** Never repeat donation, promo, or banner buttons on every single card or section. Choose one intentional, tasteful location (plus clear visibility where users naturally finish an action).
- **Clickable Inline Policy References:** Whenever a checkbox or helper text references rules or terms ("I have read the rules"), make the referenced word a working clickable link directly to that page.
- **In-App Browser OAuth Banner (Mobile WebView Reality):** For community apps commonly opened from WhatsApp, Instagram, TikTok, or LINE links, detect in-app browsers via `navigator.userAgent` and render a calm inline banner explaining that Google OAuth is often blocked inside WebViews, with concrete instructions (*Open in Chrome / Safari*) and a one-tap **Copy link** button.
- **Inline Accessible Form Validation (No Native Browser Tooltips):** Add `noValidate` on custom forms where styling and mobile consistency matter, render clear inline errors right beneath the field (with `aria-invalid` / `role="alert"`), and move focus to the first invalid control on submit instead of relying on cramped native browser popups.
- **Viewport Pinch-to-Zoom Access:** Never disable zoom with `maximum-scale=1.0` or `user-scalable=no` in `<meta name="viewport">`. Keep `width=device-width, initial-scale=1.0, viewport-fit=cover` so low-vision users can zoom freely.
- **PWA & Service Worker Hygiene:** Never let `sw.js` intercept `/api/` or `/admin` requests; serve `/sw.js` with `Cache-Control: no-cache, must-revalidate`; keep navigation fallbacks network-first to a branded `/offline.html`; and sanitize notification click target URLs (same-origin relative paths only, rejecting `//` and `\`) to prevent open redirects.
- **Template String & SVG Injection Hygiene:** In vanilla DOM / template-string UIs, escape every interpolated dynamic value (including filenames, toast messages, `<option>` labels, form inputs, and modal subtitles) through one shared `escapeHtml()` helper (or `textContent`) rather than escaping selectively. Never insert fetched raw SVG markup directly into `innerHTML` without sanitization or rendering it via `<img src>`.
- **Honest Loading Progress:** Never fake percentage progress with random timers that stall at `85%`. Use an indeterminate spinner/skeleton when total work is unknown, or wire real server/stream progress events.
- **Upload Overlay Hit-Targets:** Keep selected-file lists and remove buttons as **siblings** of any invisible `<input type="file">` drop-zone overlay, never children, so the overlay does not intercept delete clicks.

---

## 3. Preview-First & Localhost-First Workflow

1. **Show Design Before Rolling Out:** When proposing a new page, graphic export template (e.g., social post generator), or major visual redesign, present the visual mockup/prototype or concrete local preview **first** and get approval before wiring heavy backend/production changes.
2. **Never Test UI Experiments Directly in Production:** Always iterate on `localhost` first.
3. **Build Dev-Only Dummy Preview Mode for Gated Screens:** If `/admin`, authenticated dashboards, or webhook-driven pages appear blank locally without real login/data, provide a clean **development-only** dummy data/preview switcher (strictly excluded from production builds) so both you and the user can visually inspect every state locally.

---

## 4. Mandatory Pre-Handoff Visual QA Checklist

Before reporting a UI task complete, run through every item below on desktop (`~1280px-1440px`) AND mobile (`~375px-414px`):

- [ ] **Reference Fidelity:** Does the result genuinely match the user's reference layout, surface feel, and proportions rather than drifting into a generic template?
- [ ] **Color & Seam Continuity:** Does background color flow smoothly top-to-bottom and into the footer/sidebar with zero harsh seams?
- [ ] **Anti-Slop & Anti-Sterile Check:** Zero purple neon glows, zero fake badges, zero em-dashes, no monotonous card clones, and no all-black-button monotony.
- [ ] **Proportions & Dynamic Data:** No lopsided left/right columns, no floating empty voids, no clipped text/notes, and looks balanced with 0, 1, or many items.
- [ ] **Spatial Coherence:** Zero overlapping icons/illustrations, zero clipped diorama edges, clean spacing on mobile.
- [ ] **Interactive Controls:** Dropdowns, date/time pickers, tabs, modals, sliding indicators, and live previews all work smoothly and feel modern.
- [ ] **Scroll & Runtime Performance:** Scrolling feels smooth on mobile and desktop (no heavy full-screen SVG filters or runaway animations).
- [ ] **Cross-Page Consistency:** Secondary pages (`/admin`, forms, settings, `ErrorBoundary`, and empty/error states) share the same visual tokens and theme polarity as the main app (watch for half-migrated modals mixing dark containers with leftover light inputs/labels).
- [ ] **Hydration-Safe Dynamic Time (SSR):** Live countdowns and locale-formatted timestamps guard client-only evaluation (`mounted` state or server-synced timestamp) so SSR never triggers hydration mismatches.
- [ ] **Print Readiness (when printable):** Any screen offering `window.print()` (reports, invoices, certificates) defines `@media print` styles that hide action buttons/chrome and switch dark full-bleed backgrounds to readable light print colors.
- [ ] **SSOT Updated:** New tokens, layout rules, or constraints are recorded in the project's `DESIGN.md`.
