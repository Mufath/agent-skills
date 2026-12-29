# business-ops-erp

Universal architecture, ledger invariants, state machines, constraint-aware decision support, and staged bulk-import patterns for **business operations and ERP software** (POS, inventory, warehousing, procurement, billing, cashflow, and mini-ERP SaaS).

Stack-, currency-, and region-agnostic.

## What This Skill Prevents

- Mutable stock/cash updates with no immutable audit ledger behind them.
- Overselling or double-receiving caused by check-then-write race conditions outside DB transactions.
- Cross-tenant inventory/order leaks from unscoped ID queries (`where: { productId }`).
- Client-trusted prices, discounts, and tax totals, or floating-point rounding drift in money fields.
- Silent status casing bugs (`'Active'` vs `'ACTIVE'`, `'Received'` vs `'RECEIVED'`).
- Over-ordering inventory into a cashflow crunch (ignoring minimum cash reserves or supplier MOQ).
- Fragile CSV imports built with `split(',')` or unvalidated direct inserts.
- Dead service modules or fake ML/AI labels wrapped around `Math.random()`.

## Contents

- [`SKILL.md`](./SKILL.md) - Core principles and 3-phase workflow.
- [`references/ledger-state-and-tenant-safety.md`](./references/ledger-state-and-tenant-safety.md) - Stock buckets, append-only ledger rules, Order-to-Cash & Procure-to-Pay state machines, and atomic tenant-safe writes.
- [`references/decision-support-and-import-pipeline.md`](./references/decision-support-and-import-pipeline.md) - Reorder & stockout-censored heuristics, explainable cash-aware recommendations, and idempotent bulk CSV/XLSX imports.
- [`scripts/erp-invariants.mjs`](./scripts/erp-invariants.mjs) - Zero-dependency pure reference functions for core ERP math and state transitions.
- [`scripts/erp-invariants.test.mjs`](./scripts/erp-invariants.test.mjs) - Automated unit tests (`node --test`).

## Run Tests

```bash
node --test skills/business-ops-erp/scripts/erp-invariants.test.mjs
```
