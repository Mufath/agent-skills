# Constraint-Aware Decision Support & Bulk Import Pipeline

Universal patterns for turning operational data into trustworthy recommendations and safely migrating historical records from legacy tools.

## 1. Demand & Reorder Math (Honest, Explainable Baselines)

Start with transparent, deterministic formulas before introducing heavier ML pipelines:

- **Safety Stock** (normal demand approximation):
  `safetyStock = ceil(z * demandStdDev * sqrt(leadTimeDays))`
  Common service-level Z-scores: `1.28` (90%), `1.65` (95%), `2.33` (99%).
- **Reorder Point (ROP):**
  `ROP = ceil(avgDailyDemand * leadTimeDays + safetyStock)`
- **Days of Coverage (Days Until Stockout):**
  `daysOfCoverage = avgDailyDemand <= 0 ? null : round(availableStock / avgDailyDemand, 1)`
- **Method selection by data maturity** (never force complex models on sparse history):
  - `< 7` data points -> Simple Moving Average, confidence `Low`.
  - High variability (`CV = stdDev / mean > 0.5`) -> Exponential Smoothing (e.g., `alpha = 0.3..0.4`), explain variability factor.
  - Stable demand (`>= 7` points, `CV <= 0.5`) -> Weighted Moving Average (or day-of-week seasonal baseline once `>= 28` days exist).
- **Stockout-censored zero sales:** When zero-sales days exceed ~20% of the observation window, flag data quality as `Questionable` because `0` units sold may indicate an out-of-stock shelf rather than zero customer demand.
- **Honest labeling:** Always persist and display the **actual method executed** and `dataPoints` count. Never label a moving average or mock output as an ML ensemble.

## 2. Explainable, Constraint-Aware Recommendation Contract

When recommending purchases, restocks, transfers, or spend actions, return structured, human-auditable payloads:

```ts
export interface OperationalRecommendation {
  id: string;
  type: 'restock' | 'transfer' | 'overstock' | 'cashflow_warning' | 'price_alert';
  urgency: 'P0' | 'P1' | 'P2' | 'P3';
  subjectId: string;        // e.g., productId or locationId
  what: string;             // Concise concrete proposal
  why: string;              // Triggered threshold or signal
  impact: string;           // Expected upside or risk prevented
  action: string;           // Exact next step (order, partial, defer, review)
  quantity: number;
  estimatedCostMinor: number;
  currency: string;
  projectedBalanceAfterMinor: number;
  confidence: 'Low' | 'Medium' | 'Medium-High' | 'High';
  method: string;           // Exact algorithm/rule used
  factors: string[];        // Auditable inputs & external signals
}
```

### Working-Capital & Supplier Constraints
1. **Available spend budget:** `availableBudget = max(0, projectedCash - minCashReserve)`.
2. **Supplier MOQ & pack size:** round needed quantities up to the supplier's `minimumOrderQuantity` and order multiple (`casePack`).
3. **Budget-capped sizing:**
   - If `requiredCost <= availableBudget`: recommend full order.
   - If `0 < availableBudget < requiredCost`: compute max affordable whole units (respecting `casePack`). If affordable qty meets `MOQ`, recommend a **partial order** and state the reduced coverage days; if even `MOQ` exceeds budget, escalate to `P0` and recommend deferring or reallocating cash rather than silently recommending an unaffordable order.
   - If `availableBudget <= 0`: set `quantity = 0`, escalate to `P0`, and explain the reserve deficit clearly.
4. **Human-in-the-loop auditability:** Track `Pending -> Accepted | Modified | Rejected | Snoozed` with optional `rejectionReason` so operators remain accountable and recommendation quality can be measured over time.

## 3. Staged, Idempotent Bulk Import Pipeline (CSV / XLSX)

Legacy migration should **never** depend on a hand-rolled `line.split(',')` parser or write directly into production tables on upload.

```text
Upload -> Parse (real library) -> Detect/Load Mapping -> Dry-Run Validate -> Deduplicate -> Atomic Commit -> Summary Report
```

1. **Use a battle-tested parser** (`papaparse`, `csv-parse`, `xlsx`, etc.) handling quoted commas, newlines in cells, BOM markers, and encoding edge cases. Enforce file size and row-count limits to prevent memory exhaustion.
2. **Normalize headers & cache mapping signatures:**
   - Strip punctuation/whitespace and match lowercase aliases (localized synonyms can live in configurable dictionaries, not hardcoded inside parser code).
   - Hash the sorted normalized header list (`fileSignature`) and persist confirmed column mappings so recurring exports from the same source auto-map accurately.
3. **Dry-run validation (zero DB mutation):** collect row-level errors `{ row, field, code, message }` for missing identifiers, invalid dates (explicit locale/format hint so `DD/MM/YYYY` is not misread as `MM/DD/YYYY`), negative quantities, unknown currency formats, and missing catalog references.
4. **Handle currency formatting explicitly:** never strip both `.` and `,` blindly across locales (`1.250,50` vs `1,250.50` differ by 100x). Pass or confirm the source number format during mapping.
5. **Deduplicate inside batch and against existing records:** build deterministic hashes on natural business keys (e.g., `externalOrderId` when present, or `normalizedDate + sku + qty + locationId`).
6. **Commit atomically with `ImportJob` tracking:** update job state (`Pending -> Validating -> Importing -> Completed | Failed`), record `totalRows`, `validRows`, `errorRows`, `duplicateRows`, and wrap accepted writes (plus their ledger entries) in chunked DB transactions so retries remain safe.
7. **Neutralize spreadsheet formula injection on export:** when exporting user-supplied text to CSV/XLSX, prefix values starting with `=`, `+`, `-`, `@`, tab, or carriage return with `'` so spreadsheet clients do not execute formulas.
