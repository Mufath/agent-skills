# Curated Assets, Spatial Coherence & 60fps Motion

## 1. Honest Asset Sourcing (Anti-Slop Visuals)

Never fake illustration craft by hand-coding awkward complex SVG mascots/characters or dropping generic AI-generated images into a polished interface.

### Approved Asset Hierarchy
1. **Curated Open-Source Animated Assets (for warm/cheerful/expressive UIs):**
   - **Google Noto Animated Emoji** (JSON Lottie): rich, cohesive, colorful animated props/characters.
   - **UseAnimations (MIT License):** crisp animated micro-icons for status, alerts, locks, checkmarks, activity.
   - **Open-source LottieFiles / self-hosted `.lottie` or `.json`:** always host locally in `public/animations/` rather than hotlinking fragile CDNs.
   - Avoid black-and-white line-art packs (like monochrome doodles) when the product palette is colorful and expressive, unless monochrome line-art is the intentional brand style.
2. **Real Brand Assets & Crisp Photography:**
   - Use actual brand logos, crisp product screenshots, or high-resolution lightweight photography (`.webp`/`.avif`, compressed) from reputable free photography/illustration repositories when an atmospheric background is needed.
3. **Radical / Organic Procedural Motion (for dark, ambient, or custom themes):**
   - When building kinetic ribbons, undulating borders, starfields, or living orbs, use smooth continuous math (cubic Bezier curves, layered sine waves with phase offsets, WebGL/lightweight canvas) rather than rigid straight-line dashes or jittery stepped CSS hacks.
4. **Honesty Rule:** If the workspace lacks a visual asset needed to match a style, **tell the user upfront** and recommend free/open-source sources instead of quietly shipping an ugly placeholder SVG.

---

## 2. Spatial Coherence & Anti-Collision Rules

Decorative motion fails when assets look randomly pasted onto a blank background. Treat visual props as a **single coherent scene**:
- **Meaningful Relationships:** Elements should share a physical world (e.g., grounded props sitting along a horizon/hill cushion, flying elements in open sky space, interactive props near their related CTA).
- **Realistic Relative Scale:** Check sizes against neighboring items (e.g., a handheld megaphone should not dwarf a character next to it; clouds should layer across depth sizes).
- **Zero Collisions & Zero Clipping:**
  - Never allow floating props to collide with each other, obscure headlines/buttons, or overlap existing background shapes (e.g., never place an animated sun/cloud Lottie directly on top of a drawn CSS sun).
  - Never use reckless negative margins or downward `translateY` offsets that clip the bottom of illustrations behind cards below them. Give scenes explicit breathing padding (`pb-*`).
- **Mobile Scene Parity:** On narrow screens (`< 640px`), hide only excessive secondary clutter while keeping the core scene intact, unclipped, well-spaced from topbars/headlines, and noticeably alive (mobile motion speed may need a slight boost compared to desktop so micro-animations remain perceptible on smaller screens).

---

## 3. 60fps Scroll Performance & Memory Budget

A visually rich UI that stutters when scrolling on a phone or eats 1 GB of RAM is a broken UX. Enforce these engineering guardrails:

### Preventing Scroll Lag (Especially on Mobile)
1. **Avoid full-page SVG noise filters during scroll:** Inline `feTurbulence` SVG noise overlays stretched over large/fixed containers force expensive browser repaints on every scroll frame. Prefer subtle CSS radial dots, pre-baked tiny tiled PNG/WebP grain (`<= 128x128`), or restrict texture strictly to small static cards.
2. **Audit `backdrop-blur` carefully:** Keep glassmorphic blur (`backdrop-blur-md`) scoped to compact elements (like floating pill headers), not stacked across dozens of scrolling cards simultaneously.
3. **Avoid scroll-linked JS layout thrashing:** Never read `getBoundingClientRect()` or mutate `top`/`left`/`height` inside raw scroll listeners. Use CSS `transform` and `opacity` only, or lightweight `IntersectionObserver` triggers.

### Smart Animation Activation (Alive Without Heavy Load)
- **Focal-only autoplay:** Only let 1-3 primary focal animations loop continuously on initial load.
- **On-demand activation for secondary props:** Keep secondary Lottie/animated props paused on a crisp resting frame until triggered by **hover/cursor movement (desktop)** or **tap (mobile)**, and pause off-screen animations automatically via `IntersectionObserver`.
- **No dead animation runtimes:** Remove unused heavy runtimes immediately (e.g., remove Rive `.riv` loaders if the project standardized on Lottie/native CSS).
- **RAM & CPU awareness for desktop widgets/wallpapers:** Keep idle memory lean; prefer lightweight HTML/CSS/Canvas over bloated multi-renderer WebViews or redundant polling loops.
- **Accessibility:** Respect `prefers-reduced-motion: reduce` globally for both CSS transitions and Lottie/JS loops.
- **JS / `<canvas>` loop hygiene:** Multiply motion by clamped elapsed time (`dt = Math.min(0.1, deltaSec)`) so speed stays independent of refresh rate and tab resumes never teleport elements; cap backing resolution at `Math.min(window.devicePixelRatio || 1, 2)`; cache layout reads (`getBoundingClientRect()`) and invalidate on `resize` rather than measuring every frame; and stop `requestAnimationFrame` completely while `document.hidden` or paused (restart on `visibilitychange`) instead of spinning empty callbacks.

---

## 4. Whole-App Interactive Cohesion

Do not limit polish to the hero banner. Extend tactile micro-interactions consistently across the entire interface:
- **Sliding Active Indicators:** Use smooth sliding pill transitions across navigation links, segmented controls, and admin tabs (not just the top header).
- **Cross-Page Transitions:** Enable smooth, fast view transitions (`~150-220ms`) between routes so navigating feels fluid like a native app.
- **Consistent Color Harmony in Kinetic Accents:** If an ambient interactive widget (such as a living orb, progress pulse, or active glow) appears across multiple pages, keep its color palette unified with the active design system instead of random inconsistent colors per page.
- **Tactile Press & Hover States:** Subtle scale (`0.98` press), crisp elevation shift, and instant feedback on every clickable card, button, and toggle.
