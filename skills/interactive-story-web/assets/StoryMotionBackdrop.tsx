import type { CSSProperties } from 'react';

export type StoryMotionMotif = 'ribbons' | 'rings' | 'sunburst' | 'calm';

export interface StoryMotionBackdropProps {
  readonly motif: StoryMotionMotif;
  readonly paused?: boolean;
  readonly reducedMotion?: boolean;
}

/**
 * Lightweight, GPU-compositor-only ambient backdrop for chaptered web stories.
 * Pair with CSS animations on `transform` and `opacity` only (zero scroll blur filters).
 * Toggle `animation-play-state: paused` via `.story-motion-paused` and disable cleanly
 * under `.story-motion-off` / `prefers-reduced-motion: reduce`.
 */
export function StoryMotionBackdrop({
  motif,
  paused = false,
  reducedMotion = false,
}: StoryMotionBackdropProps) {
  const playState: CSSProperties['animationPlayState'] =
    reducedMotion || paused ? 'paused' : 'running';

  return (
    <div
      aria-hidden="true"
      className={reducedMotion ? 'story-motion-off' : paused ? 'story-motion-paused' : 'story-motion-active'}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Tactile editorial dot-grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.72,
          backgroundImage: 'radial-gradient(rgba(20, 18, 16, 0.08) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      {(motif === 'ribbons' || motif === 'sunburst') && (
        <svg
          width="320"
          height="320"
          viewBox="0 0 320 320"
          fill="none"
          style={{
            position: 'absolute',
            top: '-56px',
            right: '-56px',
            animationPlayState: playState,
          }}
        >
          <path
            d="M168 24 C238 14, 304 82, 294 156 C284 232, 224 294, 146 286 C68 278, 18 214, 28 136 C38 62, 98 34, 168 24 Z"
            fill="rgba(255,255,255,0.42)"
          />
          <path
            d="M10 120 Q 110 40, 210 130 T 320 110"
            stroke="rgba(20,18,16,0.14)"
            strokeWidth="2"
          />
        </svg>
      )}

      {motif === 'rings' && (
        <svg
          width="360"
          height="360"
          viewBox="0 0 360 360"
          fill="none"
          style={{
            position: 'absolute',
            bottom: '-96px',
            left: '-96px',
            animationPlayState: playState,
          }}
        >
          <circle cx="180" cy="180" r="140" stroke="rgba(20,18,16,0.10)" strokeWidth="1.5" strokeDasharray="8 8" />
          <circle cx="180" cy="180" r="96" stroke="rgba(255,255,255,0.65)" strokeWidth="18" />
        </svg>
      )}
    </div>
  );
}
