---
name: motion-craft
description: >-
  Engine-agnostic motion graphics direction, style routing, and kinetic craft
  system distilled from 28 curated reference works across ads, UI morphs,
  60fps lyric edits, 3D OS camera worlds, event stage LED bumpers, procedural
  design-system films, and real-footage hybrid/AMV edits. Works
  with any programmatic animation tool an AI agent can run (Remotion, Motion
  Canvas, Manim, GSAP/HTML/Playwright, Blender bpy, FFmpeg+Python, Lottie, or
  After Effects ExtendScript/aerender briefs). Use whenever designing, planning,
  storyboarding, generating, editing, or auditing any motion graphics video,
  ad, kinetic typography edit, music/lyric video, logo sting, social reel, or
  event/stage bumper.
---

# Motion Craft

An **engine-agnostic** direction and craftsmanship system for AI agents making motion graphics across **multiple distinct visual styles** (archetypes), without collapsing every video into one generic template.

Complements `launch-video-studio` (keep that skill for full Remotion + Python DSP SaaS product launches and `4:5`/`9:16` Instagram launch kits) by covering **all 8 curated archetypes (`A-H`) plus bonus collage B-roll (`I`)** and **any programmatic rendering backend** available in the environment.

---

## Core Taste DNA (Applies Across ALL Archetypes)

1. **One unifying metaphor per piece.** Anchor every shape, border, icon, and transition inside one coherent physical or UI world (a 35mm camera/filmstrip, a single morphing product card, a desktop OS, watercolor Mega-Mendung clouds, folding batik fans, a crimson cyber-curtain, or bold 2-color brand polarity). Never mix random unrelated stock templates.
2. **Intentional rhythm contrast.** Move with sharp authority: either crisp **Hold -> Whip -> Hold** (ads, UI morphs, stage bumpers: `42-94%` hold) or **continuous beat-riding flow** (60fps lyric edits, 3D OS worlds: `12-36%` hold). Never default to mushy linear drift.
3. **Functional motion blur (2-5 frames).** Apply directional blur (X/Y) on whips and word swaps, rotational blur on product/swatch swaps, and radial blur on zoom portals. Skip blur during reading holds so settled frames stay razor sharp.
4. **Color discipline with clear hierarchy.** Choose one strategy: 2-tone polarity flip, tonal monochrome layers, `<2%` surgical accent on a neutral canvas, or controlled polychromatic candy/cyber anchored by clean white or black negative space.
5. **Expressive type + single focal anchor.** Pair tight-tracked bold grotesque headlines with selective script/italic/condensed contrast for names or emotion, and highlight at most one keyword per beat using a box/pill wipe, color pop, or focal glow.
6. **Audio leads the edit.** Lock cuts, wipes, morph peaks, and lyric punches onto measured BPM/onset timestamps (top references achieve `75-100%` cut/burst-to-onset sync).
7. **Honest real-world grounding.** Prefer real brand/UI layouts (search bars, modals, iMessage, X/Twitter, Spotify, Google Search, YouTube, Apple Fitness), authentic cultural motifs (e.g., Mega-Mendung clouds, soga batik folding fans), and real photos/logos over crude hand-drawn placeholders.
8. **Verify by extracting and inspecting frames.** Never ship an unverified render. Run `scripts/analyze_motion_ref.py` (or FFmpeg contact sheets + `ebur128`) and visually inspect key holds, peak transitions, and final frames.

---

## Rules Are Archetype-Scoped (Never Global Dogma)

Do **not** blindly enforce one narrow rule set across unrelated styles:
- **Flat solid canvas?** Valid and crisp in UI Morph, Brand-Flip, Minimalist Editorial, and Social UI edits. Texture/grain is optional when clean graphic polarity is the look.
- **Neon / glow / bloom?** Avoid random AI-slop purple-cyan glows on calm/editorial brands; **allow** controlled glow/bloom when the theme calls for it (cyber/glitch stage LED bumpers, Y2K/AMV cyan flares, or a `<1%` focal text glow on one hero phrase).
- **Max 3s without a new visual element?** True for fast social ads/lyrics, **false** for Event & Stage LED Bumpers, which intentionally hold a living title card for `10-15s` while an MC or performer enters.
- **Aspect ratios beyond `16:9` / `9:16`?** Explicitly support `1:1`, `3:4`, `4:3`, `4:5`, `1.44:1`, `2:1`, and `32:9` stage LED walls.
- **Audio texture?** Match the archetype (Velvet, Crisp UI, Percussive Cut, or Stage Anthem) instead of forcing soft whooshes onto punchy 136 BPM cuts or glitch bumpers.

---

## Workflow (Progressive Disclosure: Load Only What You Need)

### Step 1: Intake & Archetype Routing
Confirm (or infer cleanly from the brief and assets): **goal**, **archetype (`A-I`)**, **duration**, **aspect ratio & FPS**, **brand palette/cultural theme**, **audio track**, and **available rendering engine**.

| Code | Archetype | Best For | Read Only This Reference |
| :--- | :--- | :--- | :--- |
| **A** | **Single-Container UI Morph** | Hardware/app feature spotlights, checkout/journey demos, `1:1` / `4:3` / `4:5` | [references/archetype-ui-morph.md](./references/archetype-ui-morph.md) |
| **B** | **Brand-Flip Commercial Kinetic** | F&B/app promos, platform ads, studio manifesto reels, crisp 2-color flips | [references/archetype-brand-flip-ads.md](./references/archetype-brand-flip-ads.md) |
| **C** | **Ultra-Restrained Editorial / Tutorial** | Keynote-style promos, case studies, creator/SaaS calm persuasion (`80-87%` hold) | [references/archetype-minimalist-editorial.md](./references/archetype-minimalist-editorial.md) |
| **D** | **60fps Single-Metaphor Lyric / AMV / Pop** | Music edits, photo reels, Y2K/K-pop showcases, hyper-synced social loops | [references/archetype-lyric-amv.md](./references/archetype-lyric-amv.md) |
| **E** | **Continuous 3D OS / App Camera World** | Narrative lyric videos, desktop/mobile journeys, unbroken spatial storytelling | [references/archetype-os-camera-world.md](./references/archetype-os-camera-world.md) |
| **F** | **Event & Stage LED Bumper** | Opening stingers, MC living backdrops, lineup decks, cultural palindrome curtains (`16:9`, `2:1`, `32:9`) | [references/archetype-event-bumpers.md](./references/archetype-event-bumpers.md) |
| **G** | **Generative / Procedural Design-System Film** | Design/dev-tool brand films, creative-coding reels, conference openers, dither/grid/Z-vortex showcases | [references/archetype-procedural-design-film.md](./references/archetype-procedural-design-film.md) |
| **H** | **Real-Footage Hybrid & Cinematic Edits** | Roto-masked behind-subject lyric films, culture-hook product montages, match-cut trailer mashups, gaming/SMP lore trailers *(requires footage)* | [references/archetype-footage-edits.md](./references/archetype-footage-edits.md) |
| **I** | **Editorial Paper-Collage B-Roll** *(bonus)* | `3-7s` Vox-style halftone cutout explainers with 3-gate approval (metaphor -> still -> animate) | [references/archetype-collage-broll.md](./references/archetype-collage-broll.md) |

*Note: For full SaaS/web product launches plus paired `4:5` carousels and IG Story templates, delegate to `launch-video-studio` if installed.*

### Step 2: Engine Selection (Tool-Agnostic)
Read [references/engine-adapters.md](./references/engine-adapters.md) to pick the best runnable tool in the current workspace:
- **Remotion** (React/TS) -> UI morphs, brand-flip ads, SaaS cards, 3D DOM/Three.js, data-driven templates.
- **Motion Canvas** (TS, MIT) -> crisp vector explainers, kinetic typography, Bezier curve choreography.
- **HTML/CSS/SVG + GSAP + Playwright/Headless Chromium** (or **HyperFrames**) -> zero-license DOM/SVG timelines, shader/filter morphs, rapid prototypes.
- **Manim Community** (Python, MIT) -> geometric constructions, starburst/wireframe math, vector morphs.
- **Blender Python (`bpy`)** (headless CLI) -> true 3D hardware spins, studio lighting, folding fans, silk curtains.
- **FFmpeg + Python (`OpenCV`/`Pillow`/`NumPy`/`SciPy`)** -> palindrome reversing, `xfade`/`tmix` transitions, DSP audio mastering, beat/onset analysis, final muxing.
- **Lottie / After Effects ExtendScript (`.jsx`) + `aerender`** -> editable handoff templates, complex camera comps, alpha/green-screen overlays.

### Step 3: Lock Universal Spec First
Copy [assets/motion-spec.template.json](./assets/motion-spec.template.json) and fill out the engine-agnostic contract (format, palette tokens, typography roles, beats/cuts from audio, per-beat hold times, transitions, audio profile) **before writing animation code**. Pull verified curves, spring ratios, reading-speed limits, and safe zones from [assets/easing-tokens.json](./assets/easing-tokens.json) and [references/transitions-easing-and-type.md](./references/transitions-easing-and-type.md).

### Step 4: Audio Engineering & Anti-Generic Gate
Read [references/audio-sync-profiles.md](./references/audio-sync-profiles.md). Use the bundled **112 CC0 1.0 SFX** in `assets/audio/` by default (zero setup required; optionally check `MOTION_CRAFT_EXTRA_SFX_DIR` or `audio.sfx_library_dir` if the user keeps an extra local pack). Probe the soundtrack first (handle odd mobile/social AAC `LFE+LFE2` channel layouts automatically via `scripts/analyze_motion_ref.py`), align each SFX by its **`sync_at_sec`** (`start_sec = visual_peak_sec - sync_at_sec`) rather than blind fixed offsets, **never stack thuds on top of UI pops or over-lowpass stereo SFX into mono**, pair cues with real BGM or a subtle warm stereo pad (`silence_ratio < 0.25`, `mean_centroid_hz ~2.0-3.5 kHz`, true `>2.5 kHz` air `1.5-12%`), apply subtle pitch/pan variation while keeping spot UI SFX dry and near-field (zero echo/slapback reverb), finish with two-pass FFmpeg `loudnorm` (`-14 to -16 LUFS`, `-1 dBTP` for web/social; `-16 to -18 LUFS` / `-1.5 dBTP` for live stage LED PA), and surface a short preview for human ear-approval.

### Step 5: Build, Render, Analyze & Visually Verify (Mandatory)
1. Implement scenes from the locked `motion-spec.json` inside the chosen engine.
2. Run deterministic preview renders and inspect key frames (opening frame `f0-f15`, peak readability holds, mid-transition motion-blur frames, and ending frame/loop seam).
3. Run the bundled analyzer on the finished MP4 to confirm objective metrics match the target archetype:
   ```bash
   python scripts/analyze_motion_ref.py path/to/render.mp4 --out ./qa_out
   ```
4. Inspect generated contact sheets (`sheets/`), high-speed transition strips (`strips/`), and timeline plot (`plots/`). Fix clipping, unreadable holds, weak sync, or seam jumps, then re-render and re-check.

---

## Bundled Files

- [references/archetype-ui-morph.md](./references/archetype-ui-morph.md) - Archetype A: single-container morphing & journey ads.
- [references/archetype-brand-flip-ads.md](./references/archetype-brand-flip-ads.md) - Archetype B: 2-tone polarity flips, modal demos, studio manifesto wipes.
- [references/archetype-minimalist-editorial.md](./references/archetype-minimalist-editorial.md) - Archetype C: ultra-restrained keynote/tutorial rhythm (`80-87%` hold).
- [references/archetype-lyric-amv.md](./references/archetype-lyric-amv.md) - Archetype D: 60fps single-metaphor lyric edits, Y2K bento & pop showcases.
- [references/archetype-os-camera-world.md](./references/archetype-os-camera-world.md) - Archetype E: unbroken 3D desktop/app camera journey.
- [references/archetype-event-bumpers.md](./references/archetype-event-bumpers.md) - Archetype F: LED reveal loops, cultural lineup decks, palindrome curtains.
- [references/archetype-procedural-design-film.md](./references/archetype-procedural-design-film.md) - Archetype G: procedural design-system films (dither, code tunnel, Z-vortex, kaleidoscope).
- [references/archetype-footage-edits.md](./references/archetype-footage-edits.md) - Archetype H: real-footage hybrid edits (roto-masked text, match-cut mashups, SMP lore trailers).
- [references/archetype-collage-broll.md](./references/archetype-collage-broll.md) - Archetype I (bonus): editorial halftone paper-collage B-roll + 3-gate approval.
- [references/engine-adapters.md](./references/engine-adapters.md) - Practical guide for choosing and executing 7+ AI-agent animation backends.
- [references/transitions-easing-and-type.md](./references/transitions-easing-and-type.md) - Cubic-Bezier tokens, spring damping math, transition recipes, CPS/hold rules.
- [references/audio-sync-profiles.md](./references/audio-sync-profiles.md) - 4 audio profiles, beat-sync targets, `LFE+LFE2` fix, two-pass EBU R128 mastering.
- [assets/motion-spec.template.json](./assets/motion-spec.template.json) - Engine-agnostic storyboard & timing contract.
- [assets/easing-tokens.json](./assets/easing-tokens.json) - Cross-engine easing, spring, typography, aspect-ratio & safe-zone tokens.
- [assets/sfx-kit.example.json](./assets/sfx-kit.example.json) - Pre-populated 112-slot CC0 SFX manifest (`sync_at_sec`, `fits_seconds`, `avoid_for`, dry/near-field mixing rules) mapped to `assets/audio/` (`97` `wyzowl/sfx-kit` WAVs + `15` `soundza/soundkit` MP3s, `10.09 MB`, see [assets/audio/CREDITS.md](./assets/audio/CREDITS.md)).
- [scripts/analyze_motion_ref.py](./scripts/analyze_motion_ref.py) - CLI analyzer producing metrics JSON, contact sheets, transition strips, and motion/audio plots.
