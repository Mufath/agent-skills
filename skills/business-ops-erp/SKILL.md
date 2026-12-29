---
name: business-ops-erp
description: >-
  Universal architecture, ledger invariants, state machines, cash-aware decision support, and
  bulk import patterns for business operations and ERP applications (POS, inventory, warehousing,
  procurement, invoicing, cashflow, and mini-ERP SaaS) across any industry, currency, or stack.
  Use when designing schemas, transactions, stock/balance adjustments, purchase orders, refunds,
  reorder logic, or CSV/Excel data migration pipelines for operational software.
---

# Business Ops & ERP

Build **auditable, race-safe, tenant-isolated** operational software (POS, inventory, procurement, billing, cashflow, or mini-ERP) without mutable-balance drift, double-processed receipts, oversold stock, client-trusted totals, or fragile bulk imports.

*Complements `backend-architecture` (overall service/API design) and `engineering-discipline` (lean delivery and real verification).*

## Non-Negotiable Principles

1. **Balances are derived from an immutable ledger.** Never update stock or cash in place without recording an append-only movement entry (`InventoryMovement`, `CashFlowEntry`, or double-entry `JournalLine`) linked to its source document ID in the same transaction.
2. **Server-owned pricing, totals, and tax.** Recompute line subtotals, discounts, taxes, and grand totals on the server from authoritative catalog/contract rows. Never trust amounts calculated by the browser or mobile client.
3. **Tenant-scoped, atomic transitions.** Every query filters by `tenantId` (or `organizationId`/`businessId`) and `locationId` where multi-site applies. Guard stock decrements, payments, and PO receiving with atomic conditional updates inside a single DB transaction (`WHERE onHand >= qty`, `WHERE status = 'Sent'`).
4. **Integer minor units and single-source enums.** Store money as integers in minor currency units (or exact `DECIMAL`, never floating-point). Define every document lifecycle status as a DB enum or shared `as const` union across schema, API, and UI.
5. **Explainable, constraint-aware recommendations.** When automating reorder or spend suggestions, separate pure math from LLM/UI layers, respect working-capital reserves, supplier MOQ, and lead times, flag stockout-censored zero-sales periods, and never fabricate model labels over simple heuristics or mocks.
6. **Staged, idempotent bulk imports.** Never parse CSVs with `split(',')` or write unvalidated spreadsheets straight into core tables. Use a staged pipeline: parse -> map columns (caching header signatures) -> dry-run validate -> deduplicate -> commit atomically -> return row-level error reports.

---

## Workflow (Progressive Disclosure: Read Only What You Need)

### Phase 1: Ledger, State Machines & Tenant Boundaries
Read [references/ledger-state-and-tenant-safety.md](./references/ledger-state-and-tenant-safety.md) when modeling:
- Multi-tenant, multi-location stock buckets (`onHand`, `reserved`, `incoming`, `damaged`).
- Immutable movement ledgers, stock counts (opname/cycle count), and adjustments.
- Order-to-Cash (`Sale` / `Invoice` / `Refund`) and Procure-to-Pay (`PurchaseOrder` / `GoodsReceipt` / partial receiving) state machines.
- Atomic concurrency patterns and idempotency keys for POS checkout and receiving.

### Phase 2: Reorder Math, Cash-Aware Decisions & Imports
Read [references/decision-support-and-import-pipeline.md](./references/decision-support-and-import-pipeline.md) when building:
- Safety stock, Reorder Point (ROP), days of coverage, and stockout-censored demand checks.
- Explainable decision-support payloads (`what`, `why`, `impact`, `action`, `confidence`, `urgency`, `financialImpact`).
- Cash-reserve and MOQ constraints (including partial-order vs defer decisions).
- Resilient CSV/XLSX migration pipelines with reusable header-signature mapping and deduplication.

### Phase 3: Pure Reference Helpers & Verification Gate
Adapt and run the zero-dependency reference helpers in [scripts/erp-invariants.mjs](./scripts/erp-invariants.mjs) to verify core math and transition guards before wiring persistence:

```bash
node --test skills/business-ops-erp/scripts/erp-invariants.test.mjs
```

Confirm end-to-end wiring before calling any feature complete:
- UI reads live endpoints (no static mock KPIs masked as real-time data).
- Every domain service function has a real caller in the API/worker path.
- Build, typecheck, and real-DB transaction tests pass with build gates enabled.

---

## Bundled Files

- [references/ledger-state-and-tenant-safety.md](./references/ledger-state-and-tenant-safety.md) - Stock bucket definitions, append-only ledger invariants, Order-to-Cash & Procure-to-Pay state machines, server-side pricing, and multi-tenant atomic writes.
- [references/decision-support-and-import-pipeline.md](./references/decision-support-and-import-pipeline.md) - Reorder & stockout-censored demand heuristics, cash-aware recommendation contract, honest confidence/method labeling, and staged CSV/XLSX import architecture.
- [scripts/erp-invariants.mjs](./scripts/erp-invariants.mjs) - Zero-dependency pure helper module for available stock, safety stock, ROP, days of coverage, stockout censoring, cash-reserve order sizing, and lifecycle transition validation.
- [scripts/erp-invariants.test.mjs](./scripts/erp-invariants.test.mjs) - Automated `node --test` suite covering normal paths and boundary edge cases.
