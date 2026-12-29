# motion-craft

An **engine-agnostic** motion graphics direction, archetype router, and QA skill for AI agents (**Google Antigravity**, **Claude Code**, **Codex**).

Distilled from 28 hand-picked reference works spanning UI morph and aurora/lavender SaaS tours, brand-flip commercials (including mixed-media editorial and long-form dark-to-light ecosystem films), ultra-restrained keynote promos, 60fps kinetic lyric/AMV and tactile scrapbook-spatial edits, continuous 3D OS camera worlds, event stage LED bumpers (including cultural watercolor lineup decks and `2:1` palindrome batik curtains), procedural design-system films, and real-footage hybrid edits (roto-masked indie lyrics, match-cut cinema mashups, culture-hook product montages, gaming/SMP lore trailers, and editorial-serif anime AMVs). Built to work with **any programmatic animation backend** an agent can run, not just Remotion.

---

## Live Preview (Easing Tokens &amp; CC0 SFX)

Test the exact cubic-bezier curves from `assets/easing-tokens.json` and audition 6 of the 112 bundled CC0 SFX files (~10.3 MB local audio pack) directly in your browser: **[Open Easing & SFX Explorer](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html)**

[![motion-craft easing and SFX explorer preview](../../assets/previews/sample-outputs-showcase.svg)](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html)

**Example Prompt -> Output:**
- **Prompt:** `"Plan a 30s UI morph product edit with beat-locked transitions, easing tokens, and CC0 SFX cues."`
- **What you get:** Structured `motion-spec.json` storyboard, verified hold/FPS/LUFS targets per archetype, cross-engine easing curves, SFX cue sheet mapped to `assets/audio/`, and optional QA analysis via `analyze_motion_ref.py`.

---

## Installation

### Via `npx skills`
```bash
npx skills add Mufath/agent-skills --skill motion-craft
```

### Manual Install (Windows PowerShell)
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\motion-craft" "$env:USERPROFILE\.gemini\config\skills\motion-craft"
```

### Manual Install (macOS / Linux)
```bash
git clone https://github.com/Mufath/agent-skills.git
cp -R ./agent-skills/skills/motion-craft ~/.gemini/config/skills/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Progressive-disclosure router, global taste DNA, archetype selector, 5-step workflow |
| `references/archetype-ui-morph.md` | Archetype A: single-container card morphing and journey ads (`1:1`, `4:3`, `4:5`) |
| `references/archetype-brand-flip-ads.md` | Archetype B: 2-tone polarity flips, box-highlight swaps, studio manifesto portals |
| `references/archetype-minimalist-editorial.md` | Archetype C: ultra-restrained keynote/tutorial rhythm (`80-87%` hold, `<1%` accent) |
| `references/archetype-lyric-amv.md` | Archetype D: 60fps single-metaphor lyric edits, social UI, Y2K bento & geometric pop |
| `references/archetype-os-camera-world.md` | Archetype E: unbroken 3D desktop/app camera journey with texture shifts |
| `references/archetype-event-bumpers.md` | Archetype F: stage LED reveal loops, cultural lineup decks, `2:1` palindrome curtains |
| `references/archetype-procedural-design-film.md` | Archetype G: generative/procedural design-system films (dither, code tunnels, Z-vortex, kaleidoscope) |
| `references/archetype-footage-edits.md` | Archetype H: real-footage hybrid edits (roto-masked text, match-cut cinema mashups, gaming/SMP trailers) |
| `references/archetype-collage-broll.md` | Archetype I (bonus): Vox-style editorial paper-collage B-roll and 3-gate approval workflow |
| `references/engine-adapters.md` | Backend guide: Remotion, Motion Canvas, Manim, GSAP/HTML/Playwright, Blender `bpy`, FFmpeg+Python, Lottie/AE ExtendScript |
| `references/transitions-easing-and-type.md` | Verified Cubic-Bezier/MD3 tokens, SwiftUI/spring damping math, wipe catalog, Netflix/BBC CPS reading rules |
| `references/audio-sync-profiles.md` | 4 audio profiles, BPM/onset lock, `LFE+LFE2` AAC decode fix, two-pass EBU R128 `loudnorm` |
| `assets/motion-spec.template.json` | Universal engine-agnostic storyboard, beat-grid, transition, and palette contract |
| `assets/easing-tokens.json` | Cross-engine easing curves, spring presets, aspect ratios, safe zones, and hold constants |
| `assets/sfx-kit.example.json` | Pre-populated 112-slot CC0 SFX manifest (`sync_at_sec`, `fits_seconds`, `avoid_for`, dry/near-field mixing rules) mapped to `assets/audio/` |
| `assets/audio/` | 112 bundled CC0 1.0 SFX (`97` `wyzowl/sfx-kit` 48 kHz WAVs + `15` `soundza/soundkit` MP3s, `10.09 MB`, see `CREDITS.md`) |
| `scripts/analyze_motion_ref.py` | Reference & render QA CLI (FFprobe, OpenCV, SciPy, Pillow, FFmpeg) |

---

## Requirements (For `scripts/analyze_motion_ref.py` Only)

- **Python 3.10+** with `opencv-python`, `numpy`, `scipy`, `Pillow`
- **FFmpeg & FFprobe** on `PATH`

Rendering requirements depend entirely on the chosen backend (Remotion, Motion Canvas, Manim, Playwright/GSAP, Blender, FFmpeg, or After Effects).

## Relationship to `launch-video-studio`

- Use **`motion-craft`** for multi-archetype direction, non-Remotion engines, kinetic ads, lyric/music edits, UI morphs, and event/stage LED bumpers.
- Use **`launch-video-studio`** for end-to-end Remotion + Python DSP SaaS product launches paired with `4:5` Instagram carousels and `9:16` Story loops.
