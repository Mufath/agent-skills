# Archetype B: Brand-Flip Commercial Kinetic & Studio Manifesto

**Reference DNA:** `iklan janji jiwa.mp4` (`25.9s`, `16:9`, `29.97fps`), `pinterest ad.mp4` (`20.8s`, `16:9`, `30fps`), and `ad.mp4` (`30.7s`, `16:9`, `30fps`).

Use this archetype for **brand promos, F&B/consumer app ads, creative platform spots, and studio/agency manifesto reels** that demand crisp polarity flips, rhythmic typography, and high punch-per-second.

---

## Signature Characteristics

| Metric | Target Range | Why |
| :--- | :--- | :--- |
| Duration | `18-32s` | Enough room for hook -> UI proof -> rapid outro punch |
| Aspect Ratio | `16:9` or `9:16` | Full-bleed color flips hit hard on phones and laptops |
| FPS | `30fps` or `60fps` | `60fps` sharpens tight blur-in text settles |
| Hold Ratio | `42-74%` | Sharp holds alternate with 3-12 frame punch transitions |
| ASL (Avg Shot Length) | `2.0-3.0s` (faster `<0.7s` in outro!) | Accelerating tempo builds tension into logo lockup |
| Audio Sync | `60-100%` flips on beat/onset | Every background flip acts like a visual snare hit |

---

## Three Proven Sub-Patterns

### Sub-Pattern B1: 2-Tone Brand-Flip App Ad (`iklan janji jiwa`)
- **Palette:** Pure white (`#FFFEFE`, `~60%`) alternating sharply with **one saturated brand hero color** (e.g., coral-red `#EF4358`, `~30%`). Zero muddy third background colors.
- **Rhythm Arc:**
  1. **Alternating Hook (`0-3.5s`):** `coffee` (white) -> `craving coffee but no time` (brand red, 2-4f blur settle) -> `to go out?` (white).
  2. **Hero Solution Burst (`3.5-6s`):** Real phone mockup bursting with dynamic product imagery (e.g., splash coffee) + short headline.
  3. **Horizontal Dual-Card Pan (`6-12s`):** Camera pans smoothly across 2 large rounded option pills (`TAKE AWAY` -> `DELIVERY`) floating over giant looping brand-colored ribbon curves.
  4. **Circle Zoom-Through Wipe (`~12.4s`):** Solid brand sphere scales up to engulf the frame -> exits into tilted 3D menu scroll (`pick your favorite` + organic wave shape).
  5. **Split Proof (`16-18.5s`):** Headline left (`Make it yours`), tilted app phone right.
  6. **1-Word Beat-Drop Climax (`18.5-20s`):** Full-screen hard flips (`tap` [brand] -> `order` [white] -> `done` [brand]).
  7. **Icon Morph + Calm End Card (`20-26s`):** Rounded brand card shrinks to app icon beside lockup (`Your coffee / Your way.`) + store badges, held `3.5-4.5s`.

### Sub-Pattern B2: Box-Highlight Statement + Modal Micro-Demo (`pinterest ad`)
- **Palette:** Dominant brand crimson (`#BC0E27`, `~39%`) + pure white (`#FBFBFB`, `~35%`) + muted UI neutral (`#DEDCDA`, `~12%`), reserving rich imagery inside real content cards.
- **Signature Moves:**
  - **Solid Cutout Box-Highlight Swap:** Anchor prefix stays locked (`Thousand of`), while a solid contrasting pill/box hugs the swapped word (`[Inspirations]` -> `[Motion]` -> `[Design]`).
  - **Masonry Cascade -> Orbiting Radial Carousel:** Show scale/variety using authentic artwork/items orbiting around one central phrase (`Is Here`).
  - **Interactive Modal Micro-Demo:** Zoom straight onto one card -> cursor clicks `Save` -> real modal opens (`Create a board`) -> typing -> click primary CTA -> dark confirmation toast (`Saved to Character Illustration`) floating over a softly dimmed, tilted masonry backdrop.
  - **1-Frame Hard Color-Flip Punch Outro:** Zero crossfade! Cut cleanly on drum hits: `Pin Your Interest` (white) -> `With` (brand red, `~0.6s`) -> **Icon Mark** (white, `~0.37s`) -> **Wordmark** (brand red, `~0.5s`) -> full lockup (white).

### Sub-Pattern B3: High-Contrast Studio Manifesto Reel (`ad` / Clim.studio)
- **Palette:** Stark black (`#000001`, `~48%`) + crisp off-white (`#F1EEF2`, `~41%`), pierced ONLY during transitions/accents by 2-3 electric pops (`#9755F0` violet, `#56FABD` mint-cyan, `#E11387` magenta; `<4%` total pixels).
- **Signature Geometric Portals (use to flip light <-> dark):**
  - **Concentric Square Tunnel Wipe (`10-15` frames):** Nested colored squares expand from center to swap white -> black cleanly.
  - **Vertical Bar Curtain Wipe (`8-12` frames):** Gradient vertical slabs drop at staggered delays across the frame.
  - **Concentric Circle Radial Wipe (`10-14` frames):** Expanding radar rings reveal the next polarity canvas.
- **Playful Mix:** Pair bold tight-tracked manifesto type (`We are.`) with editorial flat illustrations (hand + bulb + floating stickers, arcade machines, `YES`/`NO` micro-UI).

---

## Motion & Craft Rules

- **Directional blur on kinetic word entrances:** `2-4` frame crisp Y or X blur-in (`blur(12px) -> 0`) with snappy ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Hard polarity cuts beat muddy fades:** For `With -> [Icon] -> [Brand]`, never crossfade red into white (creates pink mud!). Use a 1-frame cut timed exactly on the beat onset.
- **Best Engines:** Remotion, GSAP/HTML/Playwright, Motion Canvas, or AE ExtendScript.
- **Avoid:** Losing brand polarity by sprinkling unrelated accent colors across every scene; leaving outro lockups shorter than `2.0s` (CTA/badges need `3-4s` to scan); using fake wireframe boxes instead of real UI copy and curated card images.
