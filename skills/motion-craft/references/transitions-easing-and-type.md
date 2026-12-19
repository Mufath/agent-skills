# Transitions, Easing Physics, Typography & Visual Carry

Cross-engine motion standards grounded in verified UI motion specs (Material Design 3, Apple SwiftUI springs), broadcast readability standards (Netflix, BBC), and the 23 curated reference videos.

---

## 1. Verified Easing Curves (Cubic-Bezier)

Avoid naked linear interpolation for entrances/exits (reserve linear **only** for continuous mechanical scrolls, radar rotations, or progress bars).

| Token | `cubic-bezier(x1, y1, x2, y2)` | Best Use | Matches Archetypes |
| :--- | :--- | :--- | :--- |
| `md3-emphasized` | `(0.2, 0, 0, 1)` | General transforms moving on-screen | A, C, E |
| `md3-emphasized-decel` | `(0.05, 0.7, 0.1, 1)` | Entrances arriving cleanly and settling softly | A, C, E, F2 |
| `md3-emphasized-accel` | `(0.3, 0, 0.8, 0.15)` | Exits clearing off-screen faster than entrance | A, B, C |
| `snappy-expo-out` | `(0.16, 1, 0.3, 1)` | Fast kinetic word snaps, box-highlight wipes | B, D |
| `whip-in-out` | `(0.76, 0, 0.24, 1)` | Horizontal pans, 3D camera whips, tunnel portals | B, D, E |
| `gentle-settle` | `(0.25, 0.1, 0.25, 1)` | Ambient cultural blooms, cloud wipes, breathing | F2, F3 |

*(Full machine-readable tokens live in [assets/easing-tokens.json](../assets/easing-tokens.json).)*

---

## 2. Spring Physics & Damping Ratio Math

When an engine supports physics springs (Remotion `spring()`, SwiftUI, Framer/Motion, GSAP physics, or custom ODE in JS/Python), control feel via the **damping ratio**:

```text
dampingRatio = damping / (2 * sqrt(stiffness * mass))
```

| Preset | Damping Ratio | Feel | SwiftUI Analogue | Use In |
| :--- | :--- | :--- | :--- | :--- |
| `critically-damped` (`smooth`) | `~1.0` | Fast arrival, **zero bounce** | `.smooth` (`bounce: 0`) | A (card morph), C (editorial), F2 (lineup) |
| `snappy` | `0.80 - 0.90` | Crisp micro-overshoot (`2-4%`) | `.snappy` | B (UI clicks, chips), D1/D2 (stickers) |
| `bouncy` | `0.55 - 0.72` | Playful lively settle | `.bouncy` | D2 (checkbox pop), D4 (pop shapes) |
| `heavy-ambient` | `0.95 - 1.1` (low stiffness) | Weighted calm glide | `response ~0.9` | F3 (batik fan settle), E (hero pan) |

---

## 3. Motion Blur & Shutter Discipline

- **Only blur mid-velocity.** Zero blur on reading holds; sharp settled frames read expensive.
- **Directional X/Y blur (`2-5` frames):** word swaps, horizontal filmstrip advances, vertical drop-morphs, whip pans (`sigma` / `px` proportional to instantaneous speed).
- **Rotational/spin blur (`4-6` frames):** product/swatch changes inside a morphing container (`apple ad`).
- **Radial zoom blur (`3-6` frames):** tunnel/portal zoom-throughs (`lyrics song3`, `ad`).
- **SVG filter clipping fix:** Whenever implementing blur via SVG `<filter>`, expand bounds (`x="-50%" y="-50%" width="200%" height="200%"`) and unmount the filter when blur `<= 0.08` for speed.

---

## 4. Signature Transition Catalog

| Transition | Duration | Archetype | Mechanics |
| :--- | :--- | :--- | :--- |
| **1-Frame Polarity Flip** | `1f` hard cut | B, D | Zero crossfade! Flip white <-> brand red/black exactly on onset (prevents muddy pink mid-frames) |
| **Single-Container FLIP Morph** | `8-16f` | A | Interpolate `w, h, radius, bg, child positions` simultaneously on one clock |
| **Concentric Square / Circle Portal** | `10-15f` | B3 (`ad`) | 3-4 nested brand/accent shapes expand from center to swap polarity |
| **Vertical Bar Curtain** | `8-12f` | B3 (`ad`) | Staggered vertical gradient slabs drop across viewport |
| **Circle Zoom-Through Wipe** | `10-14f` | B1 (`janji jiwa`) | Solid brand sphere expands past corners into next canvas |
| **Mechanical Film Advance** | `4-8f` | D1 (`lyrics song`) | Sprocket strip + frame translate violently vertically/horizontally with motion blur |
| **Turbulent Ripple Dissolve** | `8-12f` | D2 (`lyrics song1`) | Wave displacement turns outgoing photo into incoming graphic/text |
| **Blueprint Wireframe Flash** | `10-14f` (~1 beat) | D4 (`pop`) | Invert solid colored shapes to `1px` white outlines on dark navy `#27274F`, then explode back to color |
| **Diagonal 3D Camera Spin** | `10-16f` | E (`lyrics song4`) | Rotate plane `35-180deg` with Y/X motion blur to jump digital OS <-> physical paper |
| **Cultural Texture Wipe** | `18-30f` | F2 (`lara aksara`) | Full-screen sculpted watercolor clouds / ink wash sweep calmly across scene |
| **Dual-Direction Prop Curtain (Palindrome)** | `24-36f` open + exact reverse close | F3 (`panggung gembira`) | Opposing fans whip aside -> bloom -> split open; reverse frames slam closed |
| **Symmetrical Exp Whip Ramp** | `4-8f` ramp-in + smear + ramp-out | D5 (`ssstik` gallery) | Smooth triangular velocity peak hitting exact onset without hard jump cuts |
| **1-2f Ink/Sketch Impact Flash** | `1-2f` | H2, H3 (`domino`, cinema mashup) | Edge-detect + invert onto warm white right on snare/impact beat |
| **Ember White-Flash Bloom** | `4-8f` | H3, H4 (`unstablesmp`) | Additive white flash with sparse colored sparks gluing rapid `0.9s` cuts |
| **Roto-Masked Depth Layering** | Persistent shot sandwich | H1, H2, H4 | `[Background footage] -> [Title] -> [Segmented foreground subject]` |
| **Object-to-Object Match Cut** | `1f` + flash or blur | H2, H3 | Match silhouette/trajectory across unrelated footage (e.g., gun barrel -> falling staff) |

### Visual Carry Check (Anti-Slideshow Principle)
Inspired by continuous-take continuity auditing: before finalizing **Archetypes A, B1, D1, or E**, list every scene boundary and ask: *"Does at least one visual element (container, color band, sprocket border, UI frame, camera axis, or moving shape) **physically carry across** the transition?"* If >50% of transitions vanish to blank and fade in an unrelated card, refactor toward morphs, shared cameras, or thematic wipes. *(Exception: intentional 1-frame brand-polarity flash punches in B2/B3 or abrupt BPM hits in D3.)*

---

## 5. Typography, Reading Speed & Hold Duration

Grounded in Netflix & BBC broadcast captioning standards adjusted for kinetic motion:

- **Netflix CPS target:** `17-20` characters/sec max for adults (`13-15` for kids), max `42` chars/line, max `2` lines (`3` sparingly in `9:16`).
- **BBC WPM benchmark:** `160-180` WPM (`~2.6-3.0` words/sec).
- **No-VO Kinetic Text Rule:** Because viewers must both *spot* moving text and *read* it, target **`2.0-2.5` words/sec** on readable statements (e.g., `hold_sec >= 0.6 + 0.3 * word_count` once settled, minimum `~0.83s` / `20f @ 24fps` for a short phrase).
- **Exception for 1-Word Rhythmic Punches:** High-contrast single words (`tap` -> `order` -> `done`, `With` -> `[Icon]` -> `[Brand]`) work down to **`0.35-0.60s`** because word shape registers pre-attentively at large display scale.
- **Stop while reading:** Settle text fully during hold frames; avoid sliding/tracking letters continuously while someone tries to parse a sentence.
- **Animate words/lines as units:** Avoid random per-letter explosions on body copy (destroys word-shape recognition).
- **Type Hierarchy:**
  - *Primary Display:* Tight-tracked (`-0.02em` to `-0.04em`) bold/extrabold grotesque or condensed sans (`600-900` weight).
  - *Emotional/Name Contrast:* Selective italic, editorial serif, or flowing script **only** on 1-2 hero words or speaker/band names.
  - *Metadata / Counters / Chrome:* `tabular-nums` monospace or crisp micro-sans (`AUTO`, `AF-S`, `01 / 06`, timestamps).
- **Pixel gaps, not `em`:** Inside flex rows wrapping large hero headlines, use explicit pixel gaps (`Math.round(fontSize * 0.25)`) because `em` resolves to the parent container font size.
