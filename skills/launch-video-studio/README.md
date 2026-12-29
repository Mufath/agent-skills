# launch-video-studio

A global AI agent skill for producing high-retention **product & brand launch videos** (and cohesive social launch media suites) using **Remotion** and **Python DSP audio synthesis**.

Distilled from real iterative production workflows: grounded UI & brand fidelity, beat-drop music synchronization, minimum readability hold math, exponential Apple/Studio motion grammar, velvet low-passed SFX with sidechain ducking, and unified `4:5` / `9:16` social media spin-offs.

---

## Live Preview (Illustrative Storyboard)

Browse the 45-second macro pacing and scene beat sheet modeled on `references/storyboarding-and-hooks.md` and `assets/motion.ts`: **[Open Interactive Storyboard](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html)**

[![launch-video-studio storyboard preview](../../docs/previews/launch-video-studio-storyboard.png)](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html)

**Example Prompt -> Output:**
- **Prompt:** `"Storyboard and build a 45s Remotion launch video synced to a beat drop with companion 4:5 carousel frames."`
- **What you get:** 11-scene timing arc with read-time hold math, Remotion primitives (`expApproach`, `WordBlurReveal`, `DirectionalBlur`, `typedSlice`), Python DSP BGM/SFX mixer kit, and social kit layout specs.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/launch-video-studio/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/launch-video-studio/
```
Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill launch-video-studio
```
Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\launch-video-studio" "$env:USERPROFILE\.gemini\config\skills\launch-video-studio"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/launch-video-studio/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Core 6-phase production runbook & progressive-disclosure router |
| `references/storyboarding-and-hooks.md` | Codebase/brand discovery, 3-beat high-retention hook, read-time math, scene flow |
| `references/motion-and-ui-craft.md` | `expApproach`, continuous drift, `DirectionalBlur`, Lottie loop math, Remotion patterns |
| `references/audio-engineering.md` | Beat-drop offset math, 2-pole low-pass air swells, stereo foley, sidechain ducking |
| `references/launch-media-suite.md` | `4:5` carousels + PDF bundling, `9:16` grid-safe Reel thumbnails, seamless Story loops |
| `assets/motion.ts` | Copy-pasteable Remotion easing, `expApproach`, `kf`, `progress`, `seededHash`, `typedSlice` |
| `assets/DirectionalBlur.tsx` | Unclipped SVG directional motion blur component |
| `assets/StudioPrimitives.tsx` | Generic `WordBlurReveal`, `HighlightSweep`, `ChapterPill`, `FilmGrainOverlay` |
| `scripts/audio_kit_template.py` | Standalone Python + NumPy + FFmpeg BGM & SFX mixer template |
| `scripts/extract_lottie.py` | Extracts JSON payloads from `.lottie` archives and reports fps/duration for loop sync |

---

## Requirements (In Target Video Workspace)

- **Node.js + Remotion v4+** (`remotion`, `@remotion/cli`, `@remotion/google-fonts`, `@remotion/lottie` if using Lottie)
- **Python 3.10+ with `numpy`** (and `Pillow` when bundling carousels into PDF/contact sheets)
- **FFmpeg** (Remotion's bundled compositor binary or system `ffmpeg`)
