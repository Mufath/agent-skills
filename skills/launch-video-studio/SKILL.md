---
name: launch-video-studio
description: >-
  End-to-end production workflow for product and brand launch videos and cohesive social launch kits using Remotion and Python audio DSP.
  Use when creating a SaaS, app, feature, open-source, or community launch video, product trailer, feature walkthrough, synced BGM+SFX soundtrack,
  or accompanying launch assets (4:5 Instagram carousels, 9:16 Reel covers, seamless-loop Story templates) grounded in an existing product's real UI and brand identity.
---

# Launch Video Studio

Turn an existing product, website, or design spec into a rhythmically tight **40–60s launch video** (plus optional cohesive social launch media) built with **Remotion** and **Python DSP audio** — grounded strictly in real product UI, accurate brand tones, and intentional viewer retention.

Complements general animation rules (`remotion-motion-graphics` if installed) with full **product-truth discovery, beat-drop choreography, reading-time verification, tactile UI sound design, and multi-format campaign spin-offs**.

## Non-Negotiable Principles

1. **Inspect product truth before writing 1 frame.** Read the product's `DESIGN.md` / styles, real UI screens, real copywriting, domain URL, and local assets first. Never invent fake features, wrong slogans, or cliché dark neon-purple gradients for a light/warm brand.
2. **Music leads the edit.** Probe the BGM track first to map BPM, drop timestamp, and natural ending (`START_OFFSET_SEC`), then align Hero Reveal to hit **dead-on the beat drop** and End Card to resolve on the musical finale.
3. **Earn attention in frames 0–15 + enforce readable holds.** Start with an immediate visual pain/context anchor (never dead blank air), keep fast punchline beats readable for at least **0.75–0.90s** at full opacity, and overlap exits smoothly (`>= 0.35s` cross-motion).
4. **Never go flat or static.** Combine exponential approach (`expApproach`), continuous micro camera drift on every shot, directional motion smear (`DirectionalBlur`) on whip swipes, and tactile mouse hover/press ripples.
5. **Velvet audio beats harsh whooshes.** Never pair gentle product videos with bright white-noise hisses. Synthesize low-passed air swells (`140–1050 Hz`), tactile foley synced 1–2 frames ahead of impact, and sidechain-duck the music bed automatically.
6. **Verify visually frame-by-frame before delivery.** Render stills at beat boundaries and upload-check MP4 encodes via `read_file` / ffmpeg frame checks after every significant change.

---

## Workflow

### Phase 1 — Product Truth Discovery
Inspect the target repo/brand before writing scene code:
- Locate brand colors, typography (`@remotion/google-fonts`), logos, and copy guidelines (e.g., `DESIGN.md`, Tailwind config, CSS variables, README).
- Extract reusable vector/Lottie assets rather than drawing awkward placeholders (`python scripts/extract_lottie.py` for `.lottie` zips).
- List the real user journey cleanly (e.g., `Problem -> Identity/Setup -> Compose -> Moderation/Core Logic -> Real Output -> Live Notification -> Outcome`) — **each scene teaches 1 clear beat**.

### Phase 2 — Music & Beat Sheet Engineering
Read [references/audio-engineering.md](./references/audio-engineering.md) before locking composition duration:
1. Choose music (`MP3`/`WAV`) and probe its drop & resolve timestamps via FFmpeg/Python.
2. Lock `TOTAL_FRAMES`, `fps` (60fps recommended for crisp kinetic SaaS motion), and `CUTS` timestamps around the drop and finale.
3. Copy and adapt [scripts/audio_kit_template.py](./scripts/audio_kit_template.py) to mix BGM + soft velvet swells + foley SFX with automatic sidechain ducking into `public/audio/soundtrack.wav`.

### Phase 3 — High-Retention Narrative & Copywriting
Read [references/storyboarding-and-hooks.md](./references/storyboarding-and-hooks.md) to write the script & pacing:
- Draft the **3-Beat Opening Hook** (`Pain Anchor -> Contrasting Pivot -> Colorful Payoff`) and check natural tone, EYD/grammar, and comfortable reading speed (`<= 4–5 words/sec` during holds).
- Map chapters cleanly with floating `ChapterPill` (`01..N`), moving from Hero -> 3D Category/Capability Showcase -> Core Mechanics -> Interactive UI Flow -> Proof/Output -> **Bento Convergence -> Pastel/Branded End Card**.

### Phase 4 — Scene Craft & Remotion Build
Read [references/motion-and-ui-craft.md](./references/motion-and-ui-craft.md) and reuse the starter modules:
- Copy [assets/motion.ts](./assets/motion.ts), [assets/DirectionalBlur.tsx](./assets/DirectionalBlur.tsx), and [assets/StudioPrimitives.tsx](./assets/StudioPrimitives.tsx) into `src/`.
- Centralize colors, typography (`@remotion/google-fonts`), dimensions, and fps in `src/theme.ts`.
- Recreate key product screens in crisp vector JSX so typography, highlights, typing bursts, cursors, and photo thumbnails stay razor-sharp at native canvas resolution.
- When rendering with `@remotion/google-fonts`, pass `--timeout=90000` to prevent network/font-wait timeouts.

### Phase 5 — Visual & Audio QA Loop (Mandatory)
1. Run `tsc --noEmit` to catch type or asset mismatches.
2. Render high-value still frames via `npx remotion still ... --frame=F --image-format=png --timeout=90000` covering:
   - `f2`–`f15` (opening visual anchor — never blank)
   - Peak readability of fast hook beats (verify text contrast, blur=0, >= 0.75s hold)
   - Beat drop hero landing & convergence transition
   - End card URL pill & brand lockup
3. Run audio mix script and verify printed RMS (`-16 to -13 dBFS`), peak (`<= -1.0 dBFS`), and comfortable SFX balance.
4. Render full MP4 (`--codec=h264 --pixel-format=yuv420p --crf=18`) and spot-check output before handoff.

### Phase 6 — Launch Companion Media Suite (Optional)
Read [references/launch-media-suite.md](./references/launch-media-suite.md) when the user also asks for supporting social posts from the same brand system:
- **Instagram Profile Grid Trio:** Pair Carousel 1 (Brand Story, `4:5`) + Launch Video (`9:16` Reel cover with `4:5` center-safe framing) + Carousel 2 (Tutorial & Rules, `4:5`), rendered cleanly via `remotion still` + bundled into PDF & contact sheet strip.
- **Seamless-Loop Story Backgrounds / Templates:** `9:16` `30fps` muted loops using periodic trig (`sin(2πt)`/`cos(2πt)`) and exact Lottie `playbackRate` alignment so clips loop cleanly in Canva/CapCut timelines.

---

## Bundled Files

- [references/storyboarding-and-hooks.md](./references/storyboarding-and-hooks.md) — Product discovery checklist, 3-beat hook grammar, minimum read-time rules, copy review, Bento Convergence -> End Card pacing.
- [references/motion-and-ui-craft.md](./references/motion-and-ui-craft.md) — `expApproach`, continuous camera drift, `DirectionalBlur`, word reveals, tactile UI interactions, `.lottie` extraction & loop math.
- [references/audio-engineering.md](./references/audio-engineering.md) — Music drop alignment, velvet low-pass air swells, stereo foley kit, sidechain ducking, loudness check.
- [references/launch-media-suite.md](./references/launch-media-suite.md) — `4:5` carousel architecture + PDF bundling, `9:16` grid-safe thumbnails, seamless Story templates.
- [assets/motion.ts](./assets/motion.ts) — Reusable easing curves, `expApproach`, clamped `kf`, `progress`, deterministic `seededHash`, `typedSlice`.
- [assets/DirectionalBlur.tsx](./assets/DirectionalBlur.tsx) — Unclipped X/Y directional Gaussian smear SVG wrapper.
- [assets/StudioPrimitives.tsx](./assets/StudioPrimitives.tsx) — Generic `WordBlurReveal`, `HighlightSweep`, `ChapterPill`, `FilmGrainOverlay`.
- [scripts/audio_kit_template.py](./scripts/audio_kit_template.py) — Python + NumPy + FFmpeg audio synthesizer & beat-synced mixer template.
- [scripts/extract_lottie.py](./scripts/extract_lottie.py) — `.lottie` zip extractor + duration/fps inspector for exact Remotion loop sync.
