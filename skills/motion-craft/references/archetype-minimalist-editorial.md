# Archetype C: Ultra-Restrained Editorial / Keynote Promo

**Reference DNA:** `apple style ad.mp4` (`46.5s`, `16:9`, `30fps`, `87%` hold, saturation `0.03`, coral-rose accent `#DA4569` = `0.4%` of pixels).

Use this archetype for **thoughtful product stories, case studies, design/motion tutorials, developer tools, B2B/keynote promos, and "quiet authority" persuasion** where restraint signals premium craft.

---

## Signature Characteristics

| Metric | Target Range | Why |
| :--- | :--- | :--- |
| Duration | `25-60s` | Built around spoken narration or calm reading cadence |
| Aspect Ratio | `16:9` (primary), `9:16` / `4:5` | Generous margins create breathing room |
| FPS | `30fps` or `60fps` | Subtle motion benefits from crisp sub-pixel interpolation |
| Hold Ratio | **`78-88%`** | Stillness is the primary luxury signal |
| Saturation | **`0.02-0.08`** | Near-monochrome neutral canvas + `<1%` accent |
| Cuts / 10s | `2.0-3.5` | Deliberate sentence-level visual chapters |

---

## Visual Grammar & Color Budget

- **Alternating Matte Slabs:** Swap calmly between **light matte neutral** (`#E8E7E7` / `#D5D5D5`, `~65%`) and **deep matte charcoal** (`#171719`, `~27%`) to signal emotional turns or chapter shifts (never pure blinding `#FFFFFF` if subtle paper/matte feels softer).
- **The `<1%` Accent Rule:** Pick **one** surgical hue (e.g., coral-rose `#DA4569` or amber/cobalt). Reserve it strictly for:
  - 1 emphasized phrase per key beat (optional **whisper-soft focal text glow** matching that hue only when on dark matte or peak headline).
  - 1 key UI indicator (heart icon, active progress ring, CTA dot).
- **Minimal Copy Density:** `1-5` words per beat. Never drop full paragraphs when voiceover carries the explanation.
- **Technical / Editorial Metaphors:**
  - Floating 3D-tilted white UI pill widgets (timer ring, Cardio card) with soft neutral shadow.
  - Real framed platform embeds (YouTube player frame inside light canvas, social profile contrast "cheap vs premium").
  - **Subtle graph-grid canvas** illustrating concepts visually (e.g., keyframe diamond -> Bezier curve handle explaining motion craft).
  - Masonry/bento wall of real thumbnails zooming briefly to prove depth/volume.

---

## Motion Rules & Timing

- **Snap-and-Stop Choreography:** Move fast and short (`4-10` frames), settle cleanly, then hold **completely still** (or imperceptibly slow `1.00 -> 1.02` camera breath) so every word registers effortlessly.
- **Entrance Curves:** `easeOutExpo` / `MD3 Emphasized Decelerate (0.05, 0.7, 0.1, 1)` with subtle tilt settle (`rotateZ: -8deg -> 0deg` or `translateY: +28px -> 0px`).
- **Word-by-Word Soft Blur:** `opacity + subtle blur(8px -> 0) + 10px lift`, staggered `3-5` frames for reflective quotes (`and I thought`).
- **No Unnecessary VFX:** Zero chromatic aberration, zero confetti, zero heavy film grain, zero loud glitch hits. Let typography, whitespace, and contrast do `90%` of the work.

---

## Best Engines & Pitfalls

- **Best Engines:** Motion Canvas (effortless graph grids, Bezier diagrams, calm typographic holds), Remotion, GSAP/HTML/Playwright, or Manim (when illustrating curves/math/systems).
- **Avoid:**
  - Making it look "sterile/empty" by dropping raw default system fonts at tiny sizes. Use strong display weight (`600-700`), deliberate negative tracking (`-0.02em` to `-0.03em`), and realistic soft shadows on floating UI pills.
  - Turning stillness into dead air: time every visual swap right on the narration clause or gentle ambient bar transition.
  - Breaking the `<1%` accent budget by coloring borders, backgrounds, and subtitles simultaneously.
