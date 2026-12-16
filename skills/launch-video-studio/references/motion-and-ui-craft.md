# Studio Motion Grammar & UI Fidelity

## 1. Continuous 60fps Apple/Keynote Motion Rules

Motion should feel fluid, physical, and weight-balanced — never robotic linear glides or jittery quantized frames.

### Exponential Approach (`expApproach`)
Instead of stiff linear slides, pull entrances toward rest proportionally:
```ts
export function expApproach(
  localFrame60: number,
  from: number,
  to: number,
  ratePer30Frame = 0.16,
  startFrame60 = 0,
): number {
  const dt = Math.max(0, localFrame60 - startFrame60) / 2;
  const remaining = Math.pow(1 - ratePer30Frame, dt);
  return to + (from - to) * remaining;
}
```
- **Continuous math only:** Never apply `Math.floor()` to continuous spatial coordinates or easing steps at 60fps — otherwise slow drifts stutter visibly at 30fps cadence.
- **Always move gently:** Every scene should maintain subtle ambient camera drift (`scale: 1.02 -> 1.06` or soft pan `15px`) even during readable holds so frames stay cinematic, never frozen like a slide deck.

### Whip Exits with Unclipped `DirectionalBlur`
Fast horizontal flings or punchy camera zooms look sharp when smeared proportionally to velocity:
- Drive `blurX` / `blurY` using `kf()` ramped up strictly during the exit accelerate phase (`easeInCubic`), e.g. `0 -> 14 -> 26`.
- Always give `<filter>` expanded bounds (`x="-50%" y="-50%" width="200%" height="200%"`) in SVG (see `assets/DirectionalBlur.tsx`) so card edges never clip off mid-smear.
- **Performance tip:** Skip rendering the `<filter>` SVG completely whenever `blurX <= 0.08 && blurY <= 0.08` so Chrome doesn't allocate filter surfaces on static elements.

---

## 2. Hero Transitions & High-Craft Components

- **Word-by-Word Blur Reveal (`WordBlurReveal`):** Each word transitions simultaneously across `opacity (0 -> 1)`, `translateY (16px -> 0)`, and `blur (11px -> 0)` staggered by `6–9 frames` (`0.10–0.15s`). Works brilliantly on End Cards and Hook Beat 2/3.
- **Ink Highlighter Sweep (`HighlightSweep`):** `transformOrigin: 'left center'`, `scaleX(0 -> 1)` with a soft pill radius behind the payoff word (`~24 frames`), placed right after the text settles.
- **Floating Glass Chapter Pill (`ChapterPill`):** Subtle `01 .. 06` bottom pill (`rgba(255,255,255,0.9)`, `1.5px` warm border, tabular mono index badge + bold label + short subtitle). Fades & blurs up smoothly on entry (`f10..f32`) and drops away cleanly before cut (`totalFrames - 22`).
- **Tactile Cursor Interaction Sequence:**
  1. Glide in smoothly along curved keyframes (`cursorX`, `cursorY`, slight tilt `-12deg -> -26deg -> -8deg`).
  2. Hover pulse (`btnHover: 0 -> 1`, cursor scale `1.0 -> 1.24`).
  3. Crisp press dip (`cursorScale: 1.24 -> 0.94` over 4 frames) paired with `clickRing` expanding halo + matching audio UI click (`make_click()`).
  4. Camera zooms directly into the pressed card/CTA (`cameraScale: 1.13 -> 1.26` with entry blur into next scene).
- **Bento Convergence Finale:**
  - Arrange 5–6 feature mini-cards radially or in two symmetrical columns.
  - Ease them outward slightly first (anticipation) -> whip them smoothly toward center `(0, 0)` scaling `1 -> 0.25` as opacity fades into an expanding circular Brand Logo Disc -> luminous white/pastel bloom onto the final bright End Card.

---

## 3. Real Product UI & Asset Extraction

### Recreating Real UI Instead of Fuzzy Screenshots
Compressed screenshots turn blurry under 3D tilts or camera zooms. Rebuild the exact product card, notification toast, form composer, or message thread as clean JSX inside Remotion using the product's actual fonts, tokens, badges, and micro-copy — and only insert curated/generated media thumbnails (loaded via `staticFile()`).

### Extracting `.lottie` Archives for `@remotion/lottie`
Modern web apps store zipped `.lottie` files (`public/animations/*.lottie`). `@remotion/lottie` consumes plain Lottie JSON directly and locks animations deterministically to Remotion's clock:
1. Run `python scripts/extract_lottie.py path/to/file.lottie out/anim.json` to unzip the primary animation JSON cleanly.
2. Wrap Lottie scenes in `<Sequence from={...}>` so local frame `0` aligns predictably, OR tune `playbackRate` so `animDurationSeconds / playbackRate` divides cleanly into composition length for zero-seam loops!

---

## 4. Visual Traps to Avoid

- **Pixel spacing on large type:** Never rely on `em` gaps inside flex containers wrapping large serif headlines; use explicit `px` (`columnGap: Math.round(fontSize * 0.28)`).
- **SVG filter ID collisions:** Use unique component `id` props on `<DirectionalBlur id="unique-scene-blur">` and unique `<linearGradient id>` names across SVG icons.
- **Remotion Google Fonts Timeout:** `@remotion/google-fonts` fetches font CSS/woff2 subsets at render time. Always pass `--timeout=90000` on `npx remotion render` and `npx remotion still` so cold networks never abort at Remotion's default 30s timeout.
- **No external hotlinks during render:** Keep logos, photos, audio WAVs, and extracted Lottie JSONs inside `video/public/` or `video/src/animations/`.
