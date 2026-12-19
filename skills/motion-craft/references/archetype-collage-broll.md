# Archetype I (Bonus Ecosystem Style): Editorial Paper-Collage B-Roll

**Provenance note:** This bonus archetype is **not** from the 23 curated reference videos; it distills the trending **Vox-style halftone paper-collage B-roll** workflow from open-source agent skill repos (e.g., `pyang5166/gbro-collage-broll` and related paper-collage explainer skills) to complement abstract voiceover inserts and documentary explainers.

Use this archetype for **3-7 second B-roll cutaways, editorial documentary hooks, YouTube/TikTok essay explainers, and tactile-paper transitions**.

---

## Signature Characteristics

| Aspect | Specification |
| :--- | :--- |
| Clip Length | `3-7s` (one spoken sentence / one concrete metaphor per clip) |
| Visual Aesthetic | Solid/matte colored cardstock background + black-and-white **halftone photographic cutouts** + warm cream keylines + subtle torn-paper edges + realistic hard contact drop shadow |
| Cadence / Frame Feel | Stop-motion stepped feel (`8-12fps` effective hold inside a `24-30fps` export, or crisp spring pop-ins) |
| Motion Verbs | Slide-in & pin, paper unfold, stamp slam, taped corner tilt, cut-edge parallax |
| Anti-Slop Ban | Zero glossy 3D plastic renders, zero neon glows, zero generic futuristic holograms |

---

## Mandatory 3-Gate Approval Workflow (Saves Render Time & Credits)

Never jump straight from script line to final video render when generating asset-heavy collage B-roll:

1. **Gate 1: Visual Metaphor Confirmation**
   - Translate the abstract voiceover line into **1 concrete physical metaphor** (e.g., *"inflation eats savings"* -> vintage halftone piggy bank slowly clipped open by brass paper scissors against muted mustard cardstock).
   - List exact layers: background cardstock hex, 2-4 halftone cutout subjects, 1 accent color prop (tape/arrow/stamp), and 1 short kinetic stamp word (optional).
2. **Gate 2: Still Frame Layout Confirmation**
   - Compose the peak resting frame first (`PNG` still via HTML/SVG/Remotion/Pillow or approved image asset).
   - Verify silhouette readability, consistent warm-cream cutout keyline (`4-8px`), believable relative scale, and crisp shadow direction (one unified light source).
3. **Gate 3: Animate & Assemble**
   - Animate assembly sequentially (background texture -> main cutout slams/slides in -> supporting cutouts stagger -> accent tape/arrow stamps down -> subtle `10-12fps` stepped paper wiggle hold).
   - Pair with tactile paper rustle, scissor snip, tape rip, and soft rubber-stamp thump SFX.

---

## Best Engines

- **Remotion / HyperFrames (HTML+SVG+CSS):** fast deterministic halftone CSS/SVG filters (`contrast`, `grayscale`, dot-pattern overlay, `drop-shadow`) + stepped frame quantization (`Math.floor(frame / 3) * 3` **only** for intentional stop-motion feel!).
- **Python (`Pillow` + `OpenCV` + `FFmpeg`):** procedural halftone dot conversion, torn-edge alpha masks, paper grain composites.
- **After Effects ExtendScript:** posterizeTime (`10fps`), CC Ball Action / Halftone, drop shadows, realistic camera grain.
