# Story Pacing, Audio Engine & Privacy-Safe Share Cards

## 1. Slide Manifest & Anti-Skip Reveal Gating

Drive the entire story from a single typed manifest so chapter colors, ambient motion motifs, durations, and SFX stay synchronized:

```ts
export interface StorySlideDef {
  readonly id: string;
  readonly chapter: number;
  readonly bg: string;
  readonly motif: 'ribbons' | 'rings' | 'sunburst' | 'calm';
  readonly durationMs: number;
  readonly sfx?: StorySfxId;
}
```

Navigation best practices:
- Support tap left/right zones, horizontal swipe gestures (track `pointerDownAtRef` and `pointerStartXRef` so button taps do not trigger slide skips), and keyboard `ArrowLeft` / `ArrowRight`.
- Compute a single `isSlideLocked` boolean for playful interactive beats:
  - **Quiz slide:** lock auto-advance until the user picks an answer.
  - **Multi-reveal card slide:** lock until all surprise cards (e.g., 3/3) are tapped.
  - **Persona/result reveal:** lock until the reveal button is tapped.
- Show a gentle inline hint when locked instead of silently ignoring taps.
- For timed multi-page flows, store a namespaced `startMs` timestamp and compute `Math.max(0, durationSec - Math.floor((Date.now() - startMs) / 1000))` on each tick so navigating between pages or reloading never resets or drifts the clock.

## 2. Deterministic Minigames (`Mulberry32`)

Avoid `Math.random()` inside React components or quiz builders; re-renders will reorder answers right under the user's thumb. Use a tiny seeded PRNG instead:

```ts
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}
```

For numeric guess quizzes ("How many total messages?"):
1. Round the real value onto a human-friendly bucket (`5`, `25`, `100`, `250`, `500` depending on scale).
2. Generate decoys using wide multipliers (e.g., `0.48x`, `1.55x`, `2.25x`) and enforce uniqueness via a `Set` + incrementing step loop so ties never occur.
3. Sort numeric choices ascending for instant visual scannability.

## 3. Browser-Friendly Audio Controller

Design a dedicated class (`story-audio.ts`) with zero external audio framework overhead:
- **Explicit gesture unlock:** create and play the BGM `<audio>` element **only** inside the user's `Start` button click handler (satisfies Safari/Chrome autoplay policies).
- **Lazy loading:** do not preload multi-megabyte MP3 files on initial page view before the user enters the story.
- **SFX auto-ducking:** keep a small `Set<StorySfxId>` of hero cues (chime, reveal bloom, count tick) that temporarily duck `bgmEl.volume` down and smoothly restore it with a timer.
- **Soft mood toggle:** drop BGM volume automatically on emotional letter/closing slides.
- **Tab/app lifecycle pause:** register `visibilitychange` (`document.hidden`) and `pagehide` listeners to pause BGM immediately when the user switches apps, plus a clean `dispose()` method on unmount.
- **Singleton `AudioContext` for synthesized SFX:** if using the Web Audio API instead of audio files, create and reuse one lazy singleton `AudioContext` unlocked on the first user gesture (never call `new AudioContext()` per click, which hits browser context limits and silently stops audio).

## 4. GPU-Compositor-Only Motion Backdrops

Keep motion smooth on entry-level mobile phones:
- Animate **only** `transform` and `opacity` (never `filter: blur(...)` or `box-shadow` loops on full-screen wrappers).
- Switch lightweight inline SVG/dot-grid motifs per chapter (`ribbons`, `rings`, `sunburst`, `calm`).
- Toggle three explicit CSS state classes:
  - `story-motion-active`
  - `story-motion-paused` (set `animation-play-state: paused` when paused or backgrounded)
  - `story-motion-off` (when `prefers-reduced-motion: reduce` matches)
- Precompute or `useMemo` ambient particle coordinates, delays, and durations (with a seeded PRNG) so unrelated timer/state ticks never make elements jump.

## 5. Deterministic Offline Character Avatars

When recaps include persona characters:
- Generate SVGs locally with curated libraries (e.g., `@dicebear/core` + `@dicebear/adventurer`, checking license attribution) seeded by the persona ID + trait preset.
- Convert to UTF-8 data URLs (`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`) so they render cleanly both in DOM and on `<canvas>` exports with zero network calls and zero tainted-canvas CORS errors.

## 6. Privacy-Safe Canvas Share Card Studio

Give users effortless sharing without exposing private identity data:
1. Render high-resolution PNG blobs offscreen on HTML5 Canvas in both **`9:16`** (Stories/Reels) and **`4:5`** (feed posts), letting users toggle themes matching your `DESIGN.md` palette.
2. Provide a `buildShareText()` helper that writes a warm invitation caption + canonical link and **explicitly excludes** emails, private alias codes (e.g., `Member #4821`), or sensitive personal counts.
3. Share flow fallback ladder:
   - Try `navigator.share({ files: [pngFile], text, url })` when `navigator.canShare?.({ files: [pngFile] })` is true.
   - Otherwise offer one-tap PNG download + pre-filled copyable fallback caption textarea.
4. Keep expensive server-side recap recomputations (e.g., `?fresh=1`) strictly gated behind auth/admin so viral sharing traffic hits Edge Cache instead of scanning the database.
5. For interactive `<canvas>` pads (signatures, drawing, drag overlays), scale backing dimensions by `Math.min(window.devicePixelRatio || 1, 2)` on mount/resize and listen to `pointer*` events (`pointerdown`/`pointermove`) instead of `mousemove` alone so touch screens work identically to desktops.

## 7. Recommended File Split

Avoid dumping the whole campaign into one giant file:

```text
src/components/story/
├── StoryExperience.tsx      # Thin shell + progress bar + nav handlers
├── story-slides.ts          # Typed slide manifest
├── story-audio.ts           # Gesture-gated BGM + SFX ducking controller
├── story-minigames.ts       # Seeded quiz builders
├── story-avatar.ts          # Deterministic SVG avatar helper
├── story-share-card.ts      # Canvas 2D renderer + privacy-safe captions
├── StoryMotionBackdrop.tsx  # Compositor-only chapter motifs
└── slides/                  # Individual slide view components
```
