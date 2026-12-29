import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkStructuredRuleConflict,
  computeEscalatedChance,
  computeRemainingSeconds,
  createNamespacedStorageKeys,
  createSeededRng,
  getAvailableStock,
  reserveSelection,
  scoreSession,
  validateEntityKeys,
} from './sim-engine.mjs';

test('createSeededRng produces deterministic repeatable sequences in [0, 1)', () => {
  const a = createSeededRng(42);
  const b = createSeededRng(42);
  const seqA = Array.from({ length: 5 }, () => a());
  const seqB = Array.from({ length: 5 }, () => b());
  assert.deepEqual(seqA, seqB);
  for (const value of seqA) {
    assert.ok(value >= 0 && value < 1);
  }
});

test('createNamespacedStorageKeys isolates keys by prefix and scenario scope', () => {
  const k1 = createNamespacedStorageKeys('mySim', 'alpha', ['start_ms', 'stock']);
  const k2 = createNamespacedStorageKeys('mySim', 'beta', ['start_ms', 'stock']);
  assert.equal(k1.start_ms, 'mySim:alpha:start_ms');
  assert.notEqual(k1.start_ms, k2.start_ms);
  assert.ok(Object.isFrozen(k1));
});

test('computeRemainingSeconds anchors to startMs and clamps cleanly at bounds', () => {
  assert.equal(computeRemainingSeconds({ startMs: 1000, durationSec: 600, nowMs: 1000 }), 600);
  assert.equal(computeRemainingSeconds({ startMs: 1000, durationSec: 600, nowMs: 61500 }), 540);
  assert.equal(computeRemainingSeconds({ startMs: 1000, durationSec: 600, nowMs: 9999999 }), 0);
  assert.equal(computeRemainingSeconds({ startMs: 5000, durationSec: 600, nowMs: 1000 }), 600);
  assert.equal(computeRemainingSeconds({ startMs: NaN, durationSec: 600, nowMs: 1000 }), 0);
});

test('computeEscalatedChance interpolates and clamps to [0, 1]', () => {
  assert.equal(computeEscalatedChance({ elapsedSec: 0, durationSec: 100, baseChance: 0.2, maxChance: 0.8 }), 0.2);
  assert.equal(computeEscalatedChance({ elapsedSec: 50, durationSec: 100, baseChance: 0.2, maxChance: 0.8 }), 0.5);
  assert.equal(computeEscalatedChance({ elapsedSec: 200, durationSec: 100, baseChance: 0.2, maxChance: 0.8 }), 0.8);
  assert.equal(computeEscalatedChance({ elapsedSec: 100, durationSec: 100, baseChance: 0.2, maxChance: 1.5 }), 1);
});

test('validateEntityKeys catches trailing-space typos and missing catalog IDs', () => {
  const catalog = { item_a: 10, item_b: 5 };
  assert.deepEqual(validateEntityKeys([{ key: 'item_a' }, 'item_b'], catalog), {
    valid: true,
    invalidKeys: [],
  });
  const bad = validateEntityKeys([{ key: 'item_a: ' }, { key: 'unknown_item' }, 'item_b'], catalog);
  assert.equal(bad.valid, false);
  assert.deepEqual(bad.invalidKeys, ['item_a: ', 'unknown_item']);
});

test('checkStructuredRuleConflict matches exact structured IDs only', () => {
  assert.deepEqual(checkStructuredRuleConflict(['item_a', 'item_b'], ['item_c']), {
    hasConflict: false,
    conflicts: [],
  });
  assert.deepEqual(checkStructuredRuleConflict(['item_a', 'item_c', 'item_c'], ['item_c']), {
    hasConflict: true,
    conflicts: ['item_c'],
  });
});

test('reserveSelection prevents over-picking scarce stock and enforces maxSlots', () => {
  const stocks = { rare: 1, common: 5 };
  assert.equal(getAvailableStock(stocks, 'rare', []), 1);

  const first = reserveSelection({ stocks, selectedIds: [], itemId: 'rare', maxSlots: 2 });
  assert.equal(first.ok, true);
  assert.deepEqual(first.nextSelected, ['rare']);
  assert.equal(getAvailableStock(stocks, 'rare', first.nextSelected), 0);

  const duplicate = reserveSelection({ stocks, selectedIds: first.nextSelected, itemId: 'rare', maxSlots: 2 });
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.reason, 'OUT_OF_STOCK');

  const second = reserveSelection({ stocks, selectedIds: first.nextSelected, itemId: 'common', maxSlots: 2 });
  assert.equal(second.ok, true);

  const overSlot = reserveSelection({ stocks, selectedIds: second.nextSelected, itemId: 'common', maxSlots: 2 });
  assert.equal(overSlot.ok, false);
  assert.equal(overSlot.reason, 'MAX_SLOTS');
});

test('scoreSession handles exact, duplicate-aware, partial, violation, timeout, and empty logs', () => {
  assert.deepEqual(scoreSession([]), {
    total: 0,
    exactCount: 0,
    partialCount: 0,
    wrongCount: 0,
    violations: 0,
    timeouts: 0,
    points: 0,
    accuracyPct: 0,
    grade: 'D',
  });

  const result = scoreSession([
    { status: 'SUCCESS', given: ['b', 'a'], expected: ['a', 'b'], speedRatio: 0.5 },
    { status: 'SUCCESS', given: ['a', 'a'], expected: ['a', 'b'], speedRatio: 1 },
    { status: 'RULE_VIOLATION', given: ['x'], expected: ['a'] },
    { status: 'TIMEOUT', given: [], expected: ['c'] },
  ]);

  assert.equal(result.total, 4);
  assert.equal(result.exactCount, 1);
  assert.equal(result.partialCount, 1);
  assert.equal(result.wrongCount, 0);
  assert.equal(result.violations, 1);
  assert.equal(result.timeouts, 1);
  assert.equal(result.points, 0);
  assert.equal(result.accuracyPct, 25);
  assert.equal(result.grade, 'D');

  const perfect = scoreSession([
    { status: 'SUCCESS', given: ['a'], expected: ['a'], speedRatio: 1 },
  ]);
  assert.equal(perfect.points, 150);
  assert.equal(perfect.accuracyPct, 100);
  assert.equal(perfect.grade, 'A+');
});
