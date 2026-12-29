---
name: interactive-story-web
description: >-
  Workflow for building mobile-first, fullscreen interactive web stories and annual recap experiences
  (such as Wrapped campaigns) with chapter pacing, anti-skip reveals, deterministic minigames,
  gesture-gated audio with SFX auto-ducking, GPU-compositor backdrops, offline avatars, and
  privacy-safe Canvas share cards.
---

# Interactive Story Web

Build polished, **browser-native interactive story experiences** (annual recaps, "Wrapped" campaigns, milestone stories, community retrospectives) that feel responsive on entry-level phones without shipping heavy video files or compromising user privacy.

*For rendered MP4 videos and social media launch kits, use `launch-video-studio` or `motion-craft` instead.*

## Non-Negotiable Standards

1. **Fullscreen viewport pacing with graceful escape.** Design each slide to fit cleanly inside a mobile viewport (`100dvh`, safe-area insets) with progress indicators, tap/swipe/keyboard (`ArrowLeft` / `ArrowRight`) controls, and a clear mute/pause toggle.
2. **Earn every reveal (anti-skip gating where it delights).** Gate progression lightly on interactive moments (quiz guess, tap-to-reveal cards, persona unlock) while keeping normal narrative slides fast and skippable.
3. **Deterministic state, zero render jitter.** Use a seeded PRNG (e.g., `Mulberry32`) for shuffling quiz options and generating rounded decoys so re-renders never jump options around. Keep offline avatar generation deterministic from persona traits + seed (zero runtime AI calls or external avatar CDNs).
4. **Gesture-gated Web Audio with lifecycle respect.** Never auto-play BGM before an explicit user tap (`Start`). Lazy-load audio assets on start, auto-duck BGM briefly during hero SFX, soften volume on emotional closing slides, and pause immediately on `visibilitychange` and `pagehide`.
5. **60fps GPU-compositor-only backdrops.** Animate only `transform` and `opacity` for ambient chapter motifs (ribbons, rings, sunburst, calm), switch motifs across chapters, pause animations when paused/inactive, and honor `prefers-reduced-motion: reduce`.
6. **Privacy-safe Canvas share cards.** Render downloadable `9:16` and `4:5` PNG cards client-side on HTML5 Canvas with theme choices and a pre-written invitation caption + link. Never bake emails, alias IDs, or sensitive private numbers into shared images or captions.
7. **Keep the architecture modular.** Do not put every slide, quiz, audio controller, and canvas renderer in one 2,500-line React component. Split early into `slides/`, `story-audio.ts`, `story-minigames.ts`, `story-avatar.ts`, and `story-share-card.ts`.

---

## Workflow

### Phase 1: Chapter Map & Data Privacy Boundary
- Split data into **public aggregate DTO** (community totals, cached at edge) and **optional personal DTO** (authenticated user only, recomputation gated behind auth/admin).
- Define a flat slide manifest with `{ id, chapter, bg, motif, durationMs, sfx }` so pacing, chapter themes, and transition SFX live in one place.

### Phase 2: Interactive Reveals, Audio & Share Studio
Read [references/story-audio-and-share-cards.md](./references/story-audio-and-share-cards.md) for implementation patterns covering:
- Fullscreen slide navigation & anti-skip gating logic.
- Seeded minigame quiz builders (`Mulberry32`, rounded distinct decoy spacing).
- `StoryAudioController` (lazy-load, auto-ducking, soft mood transition, tab-hide pause).
- Offline deterministic SVG avatars (e.g., DiceBear `createAvatar` as data URL).
- Canvas 2D Share Card Studio (`9:16` / `4:5`, Web Share API + copy/download fallback).

### Phase 3: Local QA Across Mobile & Reduced Motion
- Verify every slide fits `375x667` and `390x844` without clipping or internal scroll traps.
- Confirm audio unlocks on tap, ducks cleanly during chimes, and stops when switching tabs.
- Confirm `prefers-reduced-motion: reduce` disables continuous ambient motion cleanly.
- Test Canvas share export on both desktop (download + copy caption) and mobile (native Web Share with file fallback).
- For auth-gated personal recaps, verify dummy preview data works locally without touching production data.

---

## Bundled Files

- [references/story-audio-and-share-cards.md](./references/story-audio-and-share-cards.md) - Fullscreen pacing, anti-skip reveal gates, `Mulberry32` minigames, gesture-gated audio with auto-ducking, offline deterministic avatars, compositor-only backdrops, and privacy-safe Canvas share cards.
- [assets/story-audio.ts](./assets/story-audio.ts) - Drop-in `StoryAudioController` with gesture unlock, SFX auto-ducking, soft mood shift, and tab-hide pause.
- [assets/story-minigames.ts](./assets/story-minigames.ts) - Deterministic `Mulberry32` shuffle, nice-number rounding, and distinct numeric decoy builder.
- [assets/StoryMotionBackdrop.tsx](./assets/StoryMotionBackdrop.tsx) - Lightweight GPU-compositor chapter motif backdrop with pause and reduced-motion states.
