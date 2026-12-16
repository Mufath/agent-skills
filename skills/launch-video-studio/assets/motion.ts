export type EaseFn = (t: number) => number;

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export const linear: EaseFn = (t) => clamp01(t);

export const easeOutCubic: EaseFn = (t) => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
};

export const easeInCubic: EaseFn = (t) => {
  const x = clamp01(t);
  return x * x * x;
};

export const easeInOutCubic: EaseFn = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutExpo: EaseFn = (t) => {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

export const easeInExpo: EaseFn = (t) => {
  const x = clamp01(t);
  return x === 0 ? 0 : Math.pow(2, 10 * x - 10);
};

export const easeOutQuint: EaseFn = (t) => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
};

export const easeOutBack: EaseFn = (t) => {
  const x = clamp01(t);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/**
 * Exponential ease-out matching Apple-Keynote motion grammar:
 * consumes `ratePer30Frame` (0.12 - 0.19) of remaining distance per 30fps tick.
 * Continuous at arbitrary composition frame rates (no Math.floor stutter).
 */
export function expApproach(
  localFrame: number,
  from: number,
  to: number,
  ratePer30Frame = 0.16,
  startFrame = 0,
  fps = 60,
): number {
  const scaleTo30 = 30 / Math.max(1, fps);
  const dt = Math.max(0, localFrame - startFrame) * scaleTo30;
  const remaining = Math.pow(1 - ratePer30Frame, dt);
  return to + (from - to) * remaining;
}

/**
 * Piecewise continuous keyframe interpolator.
 * Each keyframe is [frame, value] or [frame, value, easeFromPrevious].
 */
export type Keyframe = readonly [number, number] | readonly [number, number, EaseFn];

export function kf(
  frame: number,
  frames: readonly Keyframe[],
  defaultEase: EaseFn = linear,
): number {
  if (frames.length === 0) return 0;
  if (frame <= frames[0][0]) return frames[0][1];
  const last = frames[frames.length - 1];
  if (frame >= last[0]) return last[1];

  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (frame >= a[0] && frame <= b[0]) {
      const span = b[0] - a[0];
      if (span <= 0) return b[1];
      const rawT = (frame - a[0]) / span;
      const ease = b[2] ?? defaultEase;
      return a[1] + (b[1] - a[1]) * ease(rawT);
    }
  }
  return last[1];
}

/**
 * Deterministic seeded hash in [0, 1) (replaces Math.random everywhere for Remotion determinism).
 */
export function seededHash(seed: number): number {
  let x = (Math.imul(seed | 0, 0x45d9f3b) ^ 0x9e3779b9) >>> 0;
  x = (Math.imul(x ^ (x >>> 16), 0x45d9f3b)) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x / 4294967296;
}

/**
 * Deterministic progress of a range [start, end] with optional easing.
 */
export function progress(
  frame: number,
  start: number,
  end: number,
  ease: EaseFn = linear,
): number {
  if (end <= start) return frame >= end ? 1 : 0;
  return ease(clamp01((frame - start) / (end - start)));
}

/**
 * Progressive substring slice for natural typing demonstrations.
 */
export function typedSlice(
  text: string,
  frame: number,
  startFrame: number,
  charsPerSecond = 26,
  fps = 60,
): string {
  if (frame <= startFrame) return '';
  const elapsed = (frame - startFrame) / fps;
  const count = Math.min(text.length, Math.max(0, Math.floor(elapsed * charsPerSecond)));
  return text.slice(0, count);
}
