import React from 'react';
import { easeInCubic, easeOutCubic, kf, progress } from './motion';

export interface BlurWord {
  readonly text: string;
  readonly accent?: boolean;
  readonly italic?: boolean;
}

interface WordBlurRevealProps {
  readonly words: readonly BlurWord[];
  readonly frame: number;
  readonly startFrame?: number;
  readonly stepFrames?: number;
  readonly durationFrames?: number;
  readonly fontSize?: number;
  readonly fontFamily?: string;
  readonly fontWeight?: number;
  readonly color?: string;
  readonly accentColor?: string;
  readonly letterSpacing?: string;
  readonly lineHeight?: number;
  readonly justify?: 'center' | 'flex-start';
}

/**
 * Staggered word-by-word blur-to-sharp reveal with crisp px spacing.
 */
export const WordBlurReveal: React.FC<WordBlurRevealProps> = ({
  words,
  frame,
  startFrame = 0,
  stepFrames = 6,
  durationFrames = 22,
  fontSize = 62,
  fontFamily = 'Georgia, serif',
  fontWeight = 600,
  color = '#141210',
  accentColor = '#1B4538',
  letterSpacing = '-0.025em',
  lineHeight = 1.12,
  justify = 'center',
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: justify,
        columnGap: Math.round(fontSize * 0.28),
        rowGap: Math.round(fontSize * 0.08),
        fontFamily,
        fontSize,
        fontWeight,
        letterSpacing,
        lineHeight,
        color,
      }}
    >
      {words.map((w, idx) => {
        const p = progress(
          frame,
          startFrame + idx * stepFrames,
          startFrame + idx * stepFrames + durationFrames,
          easeOutCubic,
        );
        const blur = (1 - p) * 11;
        const y = (1 - p) * 16;
        return (
          <span
            key={`${w.text}-${idx}`}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translate3d(0, ${y}px, 0)`,
              filter: blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : undefined,
              color: w.accent ? accentColor : color,
              fontStyle: w.italic ? 'italic' : 'normal',
              fontWeight: w.italic ? Math.max(500, fontWeight - 100) : fontWeight,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

interface HighlightSweepProps {
  readonly frame: number;
  readonly startFrame: number;
  readonly durationFrames?: number;
  readonly color?: string;
  readonly children: React.ReactNode;
}

/**
 * Left-to-right marker highlight sweep behind key payoff words.
 */
export const HighlightSweep: React.FC<HighlightSweepProps> = ({
  frame,
  startFrame,
  durationFrames = 24,
  color = '#FEF08A',
  children,
}) => {
  const p = progress(frame, startFrame, startFrame + durationFrames, easeOutCubic);
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '8%',
          top: '12%',
          borderRadius: 6,
          backgroundColor: color,
          transformOrigin: 'left center',
          transform: `scaleX(${p})`,
          zIndex: 0,
        }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </span>
  );
};

interface ChapterPillProps {
  readonly number: string;
  readonly title: string;
  readonly subtitle: string;
  readonly frame: number;
  readonly totalFrames: number;
  readonly fontFamily?: string;
  readonly monoFontFamily?: string;
  readonly accentColor?: string;
  readonly badgeBg?: string;
  readonly inkColor?: string;
  readonly secondaryColor?: string;
}

/**
 * Floating bottom glass chapter pill (e.g. `01 · Topic · Short summary`).
 */
export const ChapterPill: React.FC<ChapterPillProps> = ({
  number,
  title,
  subtitle,
  frame,
  totalFrames,
  fontFamily = 'system-ui, sans-serif',
  monoFontFamily = 'ui-monospace, monospace',
  accentColor = '#1B4538',
  badgeBg = '#E6F4EB',
  inkColor = '#141210',
  secondaryColor = '#57534E',
}) => {
  const enterP = progress(frame, 10, 32, easeOutCubic);
  const exitP = progress(frame, totalFrames - 22, totalFrames - 4, easeInCubic);
  const opacity = enterP * (1 - exitP);
  const y = (1 - enterP) * 30 + exitP * 26;
  const blur = kf(frame, [
    [10, 8],
    [28, 0, easeOutCubic],
    [totalFrames - 20, 0],
    [totalFrames - 4, 8, easeInCubic],
  ]);

  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 34,
        left: '50%',
        transform: `translate3d(-50%, ${y}px, 0)`,
        opacity,
        filter: blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : undefined,
        zIndex: 80,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '13px 26px',
        borderRadius: 999,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        border: '1.5px solid rgba(20, 18, 16, 0.09)',
        boxShadow: '0 14px 36px rgba(20, 18, 16, 0.1), 0 2px 6px rgba(20, 18, 16, 0.05)',
        fontFamily,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          fontFamily: monoFontFamily,
          fontSize: 14,
          fontWeight: 700,
          color: accentColor,
          padding: '3px 9px',
          borderRadius: 999,
          backgroundColor: badgeBg,
        }}
      >
        {number}
      </span>
      <span style={{ fontSize: 18, fontWeight: 700, color: inkColor }}>{title}</span>
      <span
        style={{
          width: 4,
          height: 4,
          borderRadius: '50%',
          backgroundColor: 'rgba(20,18,16,0.25)',
        }}
      />
      <span style={{ fontSize: 17, fontWeight: 500, color: secondaryColor }}>{subtitle}</span>
    </div>
  );
};

interface FilmGrainOverlayProps {
  readonly id?: string;
  readonly grainOpacity?: number;
  readonly vignetteStrength?: number;
}

/**
 * Deterministic SVG paper grain & subtle edge vignette across the composition.
 */
export const FilmGrainOverlay: React.FC<FilmGrainOverlayProps> = ({
  id = 'launch-film-grain',
  grainOpacity = 0.032,
  vignetteStrength = 0.065,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 95,
      }}
    >
      <svg width="100%" height="100%" style={{ opacity: grainOpacity, mixBlendMode: 'multiply' }}>
        <filter id={id}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            seed="17"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 50%, rgba(20,18,16,0) 64%, rgba(20,18,16,${vignetteStrength}) 100%)`,
        }}
      />
    </div>
  );
};
