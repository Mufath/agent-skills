import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransition,
  calculateAvailableStock,
  calculateProjectedStock,
  calculateSafetyStock,
  calculateReorderPoint,
  daysOfCoverage,
  detectStockoutCensoredDemand,
  adjustOrderForCashReserve,
} from './erp-invariants.mjs';

test('document lifecycle transitions enforce canonical state machines', () => {
  assert.equal(canTransition('purchaseOrder', 'Draft', 'Sent'), true);
  assert.equal(canTransition('purchaseOrder', 'Sent', 'PartiallyReceived'), true);
  assert.equal(canTransition('purchaseOrder', 'PartiallyReceived', 'Received'), true);
  assert.equal(canTransition('purchaseOrder', 'Received', 'Cancelled'), false);
  assert.equal(canTransition('purchaseOrder', 'Draft', 'RECEIVED'), false);

  assert.equal(canTransition('sale', 'Completed', 'PartiallyRefunded'), true);
  assert.equal(canTransition('sale', 'Refunded', 'Completed'), false);
  assert.equal(canTransition('unknownDoc', 'Draft', 'Sent'), false);
});

test('stock bucket helpers clamp negative availability cleanly', () => {
  assert.equal(calculateAvailableStock(10, 3), 7);
  assert.equal(calculateAvailableStock(2, 5), 0);
  assert.equal(calculateProjectedStock(7, 10, 12), 5);
});

test('safety stock, ROP, and days of coverage handle edge cases', () => {
  assert.equal(calculateSafetyStock(0, 4), 0);
  assert.equal(calculateSafetyStock(5, 4, 1.65), 17);
  assert.equal(calculateReorderPoint(10, 4, 17), 57);
  assert.equal(daysOfCoverage(25, 10), 2.5);
  assert.equal(daysOfCoverage(25, 0), null);
  assert.equal(daysOfCoverage(0, 10), 0);
});

test('detectStockoutCensoredDemand flags high zero-sales ratios', () => {
  const clean = detectStockoutCensoredDemand([5, 6, 4, 0, 7, 8, 5, 6, 4, 5]);
  assert.equal(clean.suspectStockout, false);
  assert.equal(clean.zeroRatio, 0.1);

  const censored = detectStockoutCensoredDemand([5, 0, 0, 4, 0, 3, 2, 0, 1, 5]);
  assert.equal(censored.suspectStockout, true);
  assert.equal(censored.zeroDays, 4);

  const empty = detectStockoutCensoredDemand([]);
  assert.equal(empty.suspectStockout, false);
  assert.equal(empty.totalDays, 0);
});

test('adjustOrderForCashReserve respects reserve, MOQ, and case-pack multiples', () => {
  const full = adjustOrderForCashReserve({
    requiredQty: 14,
    unitCostMinor: 1000,
    projectedCashMinor: 50000,
    minCashReserveMinor: 20000,
    moq: 10,
    casePack: 6,
  });
  assert.deepEqual(full, {
    decision: 'full',
    qty: 18,
    totalCostMinor: 18000,
    availableBudgetMinor: 30000,
  });

  const partial = adjustOrderForCashReserve({
    requiredQty: 40,
    unitCostMinor: 1000,
    projectedCashMinor: 45000,
    minCashReserveMinor: 20000,
    moq: 10,
    casePack: 6,
  });
  assert.deepEqual(partial, {
    decision: 'partial',
    qty: 24,
    totalCostMinor: 24000,
    availableBudgetMinor: 25000,
  });

  const belowMoq = adjustOrderForCashReserve({
    requiredQty: 20,
    unitCostMinor: 1000,
    projectedCashMinor: 25000,
    minCashReserveMinor: 20000,
    moq: 10,
    casePack: 6,
  });
  assert.equal(belowMoq.decision, 'defer_below_moq');
  assert.equal(belowMoq.qty, 0);

  const noBudget = adjustOrderForCashReserve({
    requiredQty: 10,
    unitCostMinor: 1000,
    projectedCashMinor: 15000,
    minCashReserveMinor: 20000,
  });
  assert.equal(noBudget.decision, 'defer_no_budget');
  assert.equal(noBudget.qty, 0);
});
