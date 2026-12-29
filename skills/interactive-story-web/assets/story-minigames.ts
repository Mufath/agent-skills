/**
 * Deterministic minigame helpers for interactive web recaps.
 * Uses Mulberry32 seeded PRNG so quiz options never jump around on React re-renders.
 */

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

export function roundNiceNumber(value: number): number {
  if (value < 20) return Math.max(1, Math.round(value));
  if (value < 100) return Math.max(10, Math.round(value / 5) * 5);
  if (value < 500) return Math.max(50, Math.round(value / 25) * 25);
  if (value < 2000) return Math.max(100, Math.round(value / 100) * 100);
  if (value < 10000) return Math.max(200, Math.round(value / 250) * 250);
  return Math.max(500, Math.round(value / 500) * 500);
}

export interface NumericGuessOption {
  readonly id: string;
  readonly value: number;
  readonly isCorrect: boolean;
}

/**
 * Generates 4 distinct, plausible rounded options around a true metric,
 * sorted ascending for instant visual scannability.
 */
export function buildNumericGuessOptions(actualValue: number, prefix = 'guess'): NumericGuessOption[] {
  const actual = Math.max(1, actualValue);
  const roundedActual = roundNiceNumber(actual);
  const rawDecoys = [
    roundNiceNumber(actual * 0.48),
    roundNiceNumber(actual * 1.55),
    roundNiceNumber(actual * 2.25),
  ];

  const used = new Set<number>([roundedActual]);
  const decoys: number[] = [];
  for (let cand of rawDecoys) {
    if (cand <= 0) cand = Math.max(1, Math.round(actual * 0.5));
    let step = actual < 100 ? 10 : actual < 1000 ? 100 : 300;
    while (used.has(cand)) {
      cand += step;
      step = Math.max(10, Math.round(step * 1.25));
    }
    used.add(cand);
    decoys.push(cand);
  }

  return [
    { value: roundedActual, isCorrect: true },
    ...decoys.map((value) => ({ value, isCorrect: false })),
  ]
    .sort((a, b) => a.value - b.value)
    .map((item, idx) => ({
      id: `${prefix}-${idx}-${item.value}`,
      value: item.value,
      isCorrect: item.isCorrect,
    }));
}
