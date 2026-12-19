# Archetype A: Single-Container UI Morph & Journey Ad

**Reference DNA:** `apple ad.mp4` (`8.6s`, `1:1`, `30fps`, `100%` cut sync) and `amazon ad.mp4` (`15.6s`, `4:3`, `30fps`, `100%` cut & burst sync).

Use this archetype for **hardware spotlights, feature reveals, e-commerce flows, and ultra-clean app journeys** where viewers should feel physical continuity without jarring cuts.

---

## Signature Characteristics

| Metric | Target Range | Why |
| :--- | :--- | :--- |
| Duration | `8-20s` | Every beat earns its place; zero filler |
| Aspect Ratio | `1:1`, `4:3`, `4:5`, or `16:9` | Works tightly around centered card geometry |
| FPS | `30fps` or `60fps` | `60fps` makes rotational blur and FLIP morphs silkier |
| Hold Ratio | `55-78%` | Generous quiet pauses make the morphs feel expensive |
| Burst / Active | `2-6%` active, `0-2%` hard cuts | Continuous transformation beats hard cutting |
| Audio Sync | `90-100%` morph peaks on onset | Crisp tactile downbeat lock (`75-115 BPM`) |

---

## Visual Grammar & Palette

- **Clean Studio Canvas (`70-87%` flat or whisper-soft vertical gradient):**
  - Cool hardware feel: `#D8E5E7` -> `#EDEFF0` (ice-gray gradient), dark ink `#1C1C1E`.
  - Warm retail feel: `#F4F3F3` / `#E2E1E1` neutral studio, deep black `#010101`.
- **Restrained Chromatic Energy:** Only let the **product finish / brand burst** saturate the frame (e.g., coral-terracotta `#EB986A` burst for flat-lay collage, or card background tinting softly to match each color swatch: sage, space gray, coral `#B54D55`, silver, sky blue).
- **Real Shadow Grounding:** Soft diffused neutral contact shadow beneath floating objects and the main rounded card (never neon colored shadows).
- **Typography:** Clean humanist/SF-style sans, tight tracking, bold/regular weight contrast on single statements (`Everything you **need** / is in **one place**`).

---

## Two Proven Choreography Patterns

### Pattern A1: Single-Container Card Morph (8-12s)
Keep **one persistent rounded container** on screen for most of the clip (`border-radius` morphs fluidly):
1. **Logo Sting (`0.0-1.6s`):** Orbiting stroke/mark reveal -> clean wordmark.
2. **Product Constellation (`1.6-2.9s`):** Small lineup floats in with soft contact shadows, then collapses to center.
3. **Card Birth (`2.9-3.8s`):** Single rounded card blooms open -> product photo + title + subtitle.
4. **Swatch Cycle (`3.8-6.4s`):** Card expands vertically; each color swatch triggers **simultaneous background-gradient tint shift + fast spin/rotational motion blur product swap** (`4-6` frames per swap on beat).
5. **Specs Expansion (`6.4-7.8s`):** Card widens horizontally; product slides right with horizontal blur while `4-6` thin-line icon+label rows stagger in from left (`2-4` frame offsets) alongside one crisp primary pill CTA (`Buy`).
6. **Fold-Out (`7.8-8.6s`):** Collapse back to small blank rounded tile -> fade out.

### Pattern A2: User-Journey Morph (12-20s)
Turn a full user task into one chain of transforming objects:
1. **Word-Slot Question (`0.0-4.6s`):** Anchor sentence stays still (`need a ___ ?`); only the noun slot swaps vertically with mild directional blur (`computer` -> `shoe` -> `phone`).
2. **Orbit Flat-Lay Payoff (`4.6-6.2s`):** Single warm-accent backdrop burst with products orbiting in a clean arc around the headline.
3. **Search Bar Morph (`6.2-8.5s`):** Drop-smear vertically (`4-5` frames) into a sleek rounded Search pill; cursor glides in, types query, clicks submit arrow.
4. **Product Card Morph (`8.5-10.9s`):** Rotational/scale blur morph directly into dark-to-light glossy product card with color dots + CTA.
5. **Success Check (`10.9-12.2s`):** Morph into solid green checkmark circle + `Order completed`.
6. **Brand Box Resolve (`12.2-15.6s`):** Fold checkmark into signature brand icon (e.g., taped cardboard box + wordmark) and hold calmly.

---

## Motion Rules & Engine Tips

- **Shared-element (FLIP) physics:** Animate width, height, border-radius, background, and child positions under **one spring/bezier clock** (`MD3 Emphasized (0.2, 0, 0, 1)` or SwiftUI `.smooth` / `.snappy` with `dampingFraction 0.88-1.0`).
- **Rotational/horizontal smear ONLY mid-morph:** Drop blur to `0` immediately on settle.
- **Best Engines:** Remotion (CSS/SVG/spring), HTML/GSAP/Playwright (`Flip` plugin or FLIP math), Motion Canvas (vector layout interpolation), or AE ExtendScript (shape morph + Smart Motion Blur).
- **Avoid:** Adding heavy film grain or dark neon glows; cluttering the studio canvas with decorative floating shapes unrelated to the product; cutting away to unrelated slide cards when the same card could morph.
