/**
 * Zero-dependency pure helpers for browser-based interactive simulations and
 * serious games (queue/triage, dispatch, clinic, logistics, kitchen-rush, etc.).
 */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Deterministic Mulberry32 PRNG returning values in [0, 1). */
export function createSeededRng(seed = 1) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates an explicit namespaced storage key registry so apps never call
 * global localStorage.clear() or leak state across scenarios/missions.
 */
export function createNamespacedStorageKeys(prefix, scopeId, names) {
  const cleanPrefix = String(prefix || 'sim').trim();
  const cleanScope = String(scopeId || 'default').trim();
  const keys = {};
  for (const name of names) {
    keys[name] = `${cleanPrefix}:${cleanScope}:${name}`;
  }
  return Object.freeze(keys);
}

/**
 * Computes remaining seconds from a persisted start timestamp so navigating
 * across sub-pages or reloading never resets or drifts the countdown clock.
 */
export function computeRemainingSeconds({ startMs, durationSec, nowMs = Date.now() }) {
  if (!Number.isFinite(startMs) || !Number.isFinite(durationSec) || durationSec <= 0) {
    return 0;
  }
  const elapsedSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  return Math.max(0, Math.floor(durationSec) - elapsedSec);
}

/**
 * Linearly interpolates spawn/event probability across session progress so
 * tension escalates predictably without runaway values.
 */
export function computeEscalatedChance({
  elapsedSec,
  durationSec,
  baseChance,
  maxChance,
}) {
  if (!Number.isFinite(durationSec) || durationSec <= 0) return clamp(baseChance, 0, 1);
  const ratio = clamp((elapsedSec || 0) / durationSec, 0, 1);
  const raw = baseChance + ratio * (maxChance - baseChance);
  return clamp(raw, 0, 1);
}

/**
 * Validates that every requested entity ID exists in the canonical catalog.
 * Prevents silent no-op bugs caused by typos or stale parallel lists.
 */
export function validateEntityKeys(items, catalog) {
  const known = catalog instanceof Set ? catalog : new Set(Object.keys(catalog || {}));
  const invalidKeys = [];
  for (const item of items || []) {
    const key = typeof item === 'string' ? item : item?.key;
    if (typeof key !== 'string' || !known.has(key)) {
      invalidKeys.push(key);
    }
  }
  return {
    valid: invalidKeys.length === 0,
    invalidKeys,
  };
}

/**
 * Checks selected IDs against structured blocked/contraindicated IDs instead
 * of brittle free-text substring matching.
 */
export function checkStructuredRuleConflict(selectedIds, blockedIds) {
  if (!Array.isArray(selectedIds) || !Array.isArray(blockedIds) || blockedIds.length === 0) {
    return { hasConflict: false, conflicts: [] };
  }
  const blockedSet = new Set(blockedIds);
  const conflicts = [...new Set(selectedIds.filter((id) => blockedSet.has(id)))];
  return {
    hasConflict: conflicts.length > 0,
    conflicts,
  };
}

/** Returns remaining unreserved stock for an item given currently staged picks. */
export function getAvailableStock(stocks, itemId, reservedIds = []) {
  const base = Number(stocks?.[itemId] ?? 0);
  if (!Number.isFinite(base) || base <= 0) return 0;
  let reserved = 0;
  for (const id of reservedIds) {
    if (id === itemId) reserved += 1;
  }
  return Math.max(0, base - reserved);
}

/**
 * Attempts to stage an item into a workbench/tray while enforcing slot limits
 * and reservation-aware stock bounds.
 */
export function reserveSelection({ stocks, selectedIds = [], itemId, maxSlots = 3 }) {
  if (selectedIds.length >= maxSlots) {
    return { ok: false, reason: 'MAX_SLOTS', nextSelected: selectedIds };
  }
  if (getAvailableStock(stocks, itemId, selectedIds) <= 0) {
    return { ok: false, reason: 'OUT_OF_STOCK', nextSelected: selectedIds };
  }
  return { ok: true, reason: null, nextSelected: [...selectedIds, itemId] };
}

/**
 * Compares two ID lists as sorted multisets (order-independent, duplicate-aware).
 */
function multisetEquals(a, b) {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

const DEFAULT_WEIGHTS = {
  exactPoints: 100,
  partialPoints: 40,
  wrongPoints: -50,
  violationPenalty: -150,
  timeoutPenalty: -100,
  maxSpeedBonus: 50,
};

/**
 * Single pure session scorer shared by in-game summary modals and dedicated
 * results/certificate pages.
 */
export function scoreSession(log = [], weights = {}) {
  const w = { ...DEFAULT_WEIGHTS, ...weights };
  let exactCount = 0;
  let partialCount = 0;
  let wrongCount = 0;
  let violations = 0;
  let timeouts = 0;
  let totalScore = 0;

  for (const entry of log) {
    const status = entry?.status;
    if (status === 'TIMEOUT') {
      timeouts += 1;
      totalScore += w.timeoutPenalty;
      continue;
    }
    if (status === 'RULE_VIOLATION') {
      violations += 1;
      totalScore += w.violationPenalty;
      continue;
    }
    const given = Array.isArray(entry?.given) ? entry.given : [];
    const expected = Array.isArray(entry?.expected) ? entry.expected : [];
    if (multisetEquals(given, expected)) {
      exactCount += 1;
      totalScore += w.exactPoints;
      if (Number.isFinite(entry?.speedRatio)) {
        totalScore += Math.round(clamp(entry.speedRatio, 0, 1) * w.maxSpeedBonus);
      }
    } else if (given.some((id) => expected.includes(id))) {
      partialCount += 1;
      totalScore += w.partialPoints;
    } else {
      wrongCount += 1;
      totalScore += w.wrongPoints;
    }
  }

  const total = log.length;
  const accuracyPct = total > 0 ? Math.round((exactCount / total) * 100) : 0;
  const grade =
    accuracyPct >= 90 ? 'A+'
    : accuracyPct >= 80 ? 'A'
    : accuracyPct >= 70 ? 'B'
    : accuracyPct >= 60 ? 'C'
    : 'D';

  return {
    total,
    exactCount,
    partialCount,
    wrongCount,
    violations,
    timeouts,
    points: Math.max(0, totalScore),
    accuracyPct,
    grade,
  };
}
