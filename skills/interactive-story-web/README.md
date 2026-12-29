# interactive-story-web

A modular AI agent skill for building **mobile-first, fullscreen interactive web stories and annual recap campaigns** (such as "Wrapped" experiences) directly in the browser.

Distilled from real production recap engineering: chaptered pacing with anti-skip reveals, deterministic minigames, gesture-gated audio with SFX auto-ducking, 60fps compositor-only backdrops, deterministic offline avatars, and privacy-safe Canvas `9:16` / `4:5` share cards.

---

## Live Preview (Illustrative)

Step through a playable 4-chapter mobile story with seeded `Mulberry32` bars and offline Canvas PNG share card export: **[Open Live Story Demo](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html)**

[![interactive-story-web demo preview](../../docs/previews/interactive-story-web-preview.png)](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html)

**Example Prompt -> Output:**
- **Prompt:** `"Build a 4-chapter mobile-first Wrapped recap with seeded data charts and a downloadable 4:5 share card."`
- **What you get:** Fullscreen `9:16` chapter player, progress bars, deterministic `Mulberry32` visuals, GPU-safe backdrops, optional ducked Web Audio controller, and offline Canvas PNG download.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/interactive-story-web/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/interactive-story-web/
```

Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill interactive-story-web
```

Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\interactive-story-web" "$env:USERPROFILE\.gemini\config\skills\interactive-story-web"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/interactive-story-web/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Non-negotiable standards, modular folder layout, and 3-phase build/QA workflow |
| `references/story-audio-and-share-cards.md` | Slide manifest, anti-skip gating, seeded `Mulberry32` minigames, Web Audio ducking controller, offline SVG avatars, GPU backdrops, and Canvas share card patterns |
| `assets/story-audio.ts` | Generic `StoryAudioController` (gesture unlock, SFX auto-ducking, soft mood, tab-hide pause) |
| `assets/story-minigames.ts` | Deterministic `Mulberry32` shuffle & numeric decoy generator |
| `assets/StoryMotionBackdrop.tsx` | Compositor-only chapter backdrop component |
