/**
 * Zero-dependency pure invariants and calculations for business-ops-erp.
 * Stack-, currency-, and region-agnostic reference helpers.
 */

export const DOC_TRANSITIONS = Object.freeze({
  purchaseOrder: Object.freeze({
    Draft: ['Sent', 'Cancelled'],
    Sent: ['PartiallyReceived', 'Received', 'Cancelled'],
    PartiallyReceived: ['PartiallyReceived', 'Received', 'Cancelled'],
    Received: [],
    Cancelled: [],
  }),
  sale: Object.freeze({
    Draft: ['Pending', 'Completed', 'Cancelled'],
    Pending: ['Completed', 'Cancelled'],
    Completed: ['PartiallyRefunded', 'Refunded'],
    PartiallyRefunded: ['PartiallyRefunded', 'Refunded'],
    Refunded: [],
    Cancelled: [],
  }),
});

/**
 * Validates whether a document lifecycle transition is permitted.
 */
export function canTransition(docType, fromStatus, toStatus) {
  const table = DOC_TRANSITIONS[docType];
  if (!table || !Object.hasOwn(table, fromStatus)) return false;
  return table[fromStatus].includes(toStatus);
}

/**
 * Computes sellable available stock (never negative).
 */
export function calculateAvailableStock(onHand, reserved = 0) {
  const safeOnHand = Number.isFinite(onHand) ? onHand : 0;
  const safeReserved = Number.isFinite(reserved) ? Math.max(0, reserved) : 0;
  return Math.max(0, safeOnHand - safeReserved);
}

/**
 * Computes projected stock including confirmed incoming supply minus expected demand.
 */
export function calculateProjectedStock(available, incoming = 0, forecastedDemand = 0) {
  return available + incoming - forecastedDemand;
}

/**
 * Computes safety stock using a service-level Z-score (default ~95% => 1.65).
 */
export function calculateSafetyStock(demandStdDev, leadTimeDays, serviceLevelZ = 1.65) {
  if (demandStdDev <= 0 || leadTimeDays <= 0 || serviceLevelZ <= 0) return 0;
  return Math.ceil(serviceLevelZ * demandStdDev * Math.sqrt(leadTimeDays));
}

/**
 * Computes Reorder Point (ROP) = ceil(avgDailyDemand * leadTimeDays + safetyStock).
 */
export function calculateReorderPoint(avgDailyDemand, leadTimeDays, safetyStock = 0) {
  const base = Math.max(0, avgDailyDemand) * Math.max(0, leadTimeDays);
  return Math.ceil(base + Math.max(0, safetyStock));
}

/**
 * Estimates days until stockout; returns null when demand is non-positive.
 */
export function daysOfCoverage(availableStock, avgDailyDemand) {
  if (!Number.isFinite(avgDailyDemand) || avgDailyDemand <= 0) return null;
  if (availableStock <= 0) return 0;
  return Math.round((availableStock / avgDailyDemand) * 10) / 10;
}

/**
 * Detects potential stockout-censored demand when zero-sales days exceed threshold.
 */
export function detectStockoutCensoredDemand(dailyQuantities, zeroRatioThreshold = 0.2) {
  if (!Array.isArray(dailyQuantities) || dailyQuantities.length === 0) {
    return { zeroDays: 0, totalDays: 0, zeroRatio: 0, suspectStockout: false };
  }
  const zeroDays = dailyQuantities.filter((qty) => qty <= 0).length;
  const totalDays = dailyQuantities.length;
  const zeroRatio = zeroDays / totalDays;
  return {
    zeroDays,
    totalDays,
    zeroRatio: Math.round(zeroRatio * 1000) / 1000,
    suspectStockout: zeroRatio > zeroRatioThreshold,
  };
}

/**
 * Adjusts a required order quantity against working-capital reserve, MOQ, and case-pack multiple.
 * All money values must use the same unit (prefer integer minor units).
 */
export function adjustOrderForCashReserve({
  requiredQty,
  unitCostMinor,
  projectedCashMinor,
  minCashReserveMinor,
  moq = 1,
  casePack = 1,
}) {
  const safeMoq = Math.max(1, Math.floor(moq));
  const safePack = Math.max(1, Math.floor(casePack));
  const roundUpPack = (qty) => Math.ceil(qty / safePack) * safePack;
  const roundDownPack = (qty) => Math.floor(qty / safePack) * safePack;

  if (requiredQty <= 0) {
    return { decision: 'none', qty: 0, totalCostMinor: 0, availableBudgetMinor: Math.max(0, projectedCashMinor - minCashReserveMinor) };
  }

  const normalizedRequired = roundUpPack(Math.max(safeMoq, Math.ceil(requiredQty)));
  const availableBudgetMinor = Math.max(0, projectedCashMinor - minCashReserveMinor);

  if (unitCostMinor <= 0) {
    return { decision: 'full', qty: normalizedRequired, totalCostMinor: 0, availableBudgetMinor };
  }

  const fullCostMinor = normalizedRequired * unitCostMinor;
  if (fullCostMinor <= availableBudgetMinor) {
    return { decision: 'full', qty: normalizedRequired, totalCostMinor: fullCostMinor, availableBudgetMinor };
  }

  const affordableQty = roundDownPack(Math.floor(availableBudgetMinor / unitCostMinor));
  const minMoqQty = roundUpPack(safeMoq);

  if (affordableQty >= minMoqQty) {
    const qty = Math.min(normalizedRequired, affordableQty);
    return { decision: 'partial', qty, totalCostMinor: qty * unitCostMinor, availableBudgetMinor };
  }

  if (availableBudgetMinor <= 0) {
    return { decision: 'defer_no_budget', qty: 0, totalCostMinor: 0, availableBudgetMinor: 0 };
  }

  return { decision: 'defer_below_moq', qty: 0, totalCostMinor: 0, availableBudgetMinor };
}
