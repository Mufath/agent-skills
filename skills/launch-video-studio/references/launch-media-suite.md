# Launch Companion Media Suite (Carousels, Reel Covers & Seamless Story Loops)

When users launch a product on Instagram / WhatsApp Channels, a single hero video rarely ships alone. Reuse the **exact `theme.ts`, fonts, logo assets, and extracted Lotties** inside the same Remotion workspace to generate pixel-sharp graphics in zero extra AI image tokens.

---

## 1. Instagram 3-Column Profile Grid Strategy

Plan the profile top row intentionally so every tile reinforces the launch:
- **Left Post (`4:5` `1080×1350`, 5–6 slides):** *Identity & Transformation Story* (why it evolved, core trust principles, category samples, CTA).
- **Center Post (`Video Launch` + `9:16` Cover Thumbnail cropped `4:5`):** Announcement video + aligned center-cropped thumbnail.
- **Right Post (`4:5` `1080×1350`, up to 10 slides):** *Complete Feature Tutorial & Community Rules* (one focused concept per slide so typography stays spacious).

*Posting order tip for Instagram:* Because IG grids populate oldest-bottom-right -> newest-top-left, upload **Right Post first -> Center Launch Video -> Left Post last** so the profile row aligns `[Left Carousel] | [Launch Video] | [Right Carousel]`.

---

## 2. 4:5 Editorial Carousels via `remotion still` + PDF Bundle

- **Consistent Header & Footer Chrome (`CarouselPrimitives.tsx`):**
  - Outer safe margins: `54px 68px 50px` on `1080×1350`.
  - Top left floating pill: Brand icon + wordmark. Top right floating pill: `01 / 05` tabular mono indicator.
  - Bottom left pagination dots (active wider capsule + soft muted dots); bottom right `Geser →` prompt on slides `1..N-1`, brief footer tag on slide `N`.
- **Static Frame Placement for Lotties:** Render each slide inside an aligned `<Sequence from={idx * 30} durationInFrames={30}>` and capture `--frame={idx * 30 + 18}` (`0.6s` mid-pose) so Lottie blooms, paperplanes, and butterflies render in full expressive poses rather than tiny `f0` sprouts.
- **Zero-Friction Export:** Render individual `slide-XX.png` files AND bundle them via Pillow (`Image.init()` -> `images[0].save(pdf_path, save_all=True, append_images=images[1:])`) into 1 multi-page `.pdf` (easy one-drag import into Canva) plus a `5-per-row` contact sheet `preview-strip.png` for instant visual QA across all slides at once!

---

## 3. 9:16 Reel / Video Cover with Center 4:5 Safe Zone

Instagram displays Reels fullscreen at `9:16` (`1080×1920`), **but crops the center `4:5` (`1080×1350`, `y: 285..1635px`)** on the main Profile Grid!
- Confine **all** headlines, UI video frame previews, Play buttons, and CTA pills strictly inside **`top: 285px, height: 1350px`**.
- Fill the outer `0..285px` sky header and `1635..1920px` bottom footer purely with atmospheric gradients, soft sun/clouds, or rolling hills so fullscreen Reels feel edge-to-edge lush while Profile Grid crops zero text.

---

## 4. Seamless-Loop `9:16` Story Backgrounds & User Templates

When creating Canva-ready `9:16` (`1080×1920`, `30fps`, `--muted`) backgrounds or supporter templates:

1. **IG Story Safe Zones:** Keep headers below `y = 160px` (clear of profile avatar + progress bar) and bottom logos/pills above `y = 1760px` (`bottom >= 138px`, clear of reply box/heart UI).
2. **Leave Middle Space Truly Open (or Fit-Hugged Matte):**
   - If the user adds manual screenshots/copy in Canva, keep the middle warm paper background clean, quiet, and high-contrast (`#FAF8F5` + faint dot-grid).
   - If recreating a specific card highlight cradle, match the real screenshot's aspect ratio (e.g., check an uploaded reference before picking cradle width/height; a ~`3:1` supporter card needs `~320px` height on `944px` width, never oversized `470px`).
3. **Mathematically Exact Seamless Loop (`f0 == fN`, e.g., `6.00s / 180 frames`):**
   - Compute normalized loop phase `t = frame / TOTAL_FRAMES` (`tau = 2π * t`).
   - Drive every sway, cloud drift, and float exclusively with periodic trig: `Math.sin(tau)` / `Math.cos(tau)`.
   - For radial geometric elements with `K`-fold rotational symmetry (e.g., 12-beam sun -> `30°` symmetry), rotate linearly `t * (360 / K)` (`0° -> 30°`) so frame 0 and frame 180 overlap invisibly!
   - Inspect each Lottie JSON's exact natural duration via `scripts/extract_lottie.py` (`(op - ip) / fr`) and set `playbackRate = naturalDuration / (TOTAL_SECONDS / integerLoops)` (for example, a `2.30s` Lottie running 2 clean loops in `6.00s` targets `3.00s` per loop -> `playbackRate = 2.30 / 3.00 = 0.7667`). Verify visually that `f0` and `f(N-1)` match cleanly without seam jumps.
