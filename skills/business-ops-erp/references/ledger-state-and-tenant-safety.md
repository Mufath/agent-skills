# Ledger, State Machines & Tenant Safety

Universal data-integrity invariants for operational systems (POS, inventory, warehousing, procurement, invoicing, and cashflow).

## 1. Stock Buckets (Never One Ambiguous `stock` Column)

Model inventory per `(tenantId, locationId, productId)` with explicit operational buckets:

| Bucket | Meaning | Included in `available`? |
| :--- | :--- | :--- |
| `onHand` | Physically present and sellable at the location | Yes (`+onHand`) |
| `reserved` | Committed to pending/unshipped orders or holds | Yes (`-reserved`) |
| `incoming` | Ordered on approved POs, not yet physically received | No (used in *projected* stock only) |
| `damaged` | Quarantined, expired, or unsellable stock awaiting write-off | No |

```text
available = max(0, onHand - reserved)
projected = available + incoming - forecastedDemand
```

Maintain a unique constraint on `(tenantId, locationId, productId)` (using a non-null default location if single-site so SQL `UNIQUE` behaves consistently across databases where `NULL != NULL`).

## 2. Append-Only Movement Ledger

Treat `onHand` and account balances as **materialized projections** updated strictly inside the same DB transaction as an immutable ledger row:

- **Inventory ledger (`InventoryMovement`):** `id`, `tenantId`, `locationId`, `productId`, `type` (`IN`, `OUT`, `TRANSFER_IN`, `TRANSFER_OUT`, `ADJUSTMENT`, `DAMAGE_WRITE_OFF`, `RETURN_IN`), `quantityDelta` (signed integer or decimal matching unit precision), `unitCostSnapshot`, `referenceType` (`SALE`, `PO_RECEIPT`, `COUNT`, `TRANSFER`, `REFUND`), `referenceId`, `actorId`, `createdAt`.
- **Financial ledger (`CashFlowEntry` or double-entry `JournalLine`):** store `amountMinor` (integer minor unit, e.g., cents) + ISO `currency` code (or `DECIMAL(18, 4)`), never IEEE-754 floats. Never delete posted entries; correct mistakes with an explicit **reversing entry**.
- **Cycle counts / stock opname:** persist `systemQty`, `actualQty`, `difference`, `reason`, and approval status (`Pending` -> `Approved` / `Rejected`). Only transitioning to `Approved` posts an `ADJUSTMENT` movement.

## 3. Canonical Document State Machines

Use one DB enum or shared `as const` union across schema, API, services, and UI. Reject unknown transitions explicitly.

### Order-to-Cash (Sale / Invoice)
```text
Draft -> Pending -> Completed -> PartiallyRefunded -> Refunded
                 \-> Cancelled
```
- **Posting a sale:** decrement `onHand`, insert `InventoryMovement(OUT)`, insert `CashFlowEntry(IN)` (or AR receivable if credit terms), all in one transaction.
- **Refunding:** record a separate `Refund` document + reversing financial entry + optional `RETURN_IN` movement (skip restock if goods are damaged/non-returnable).

### Procure-to-Pay (Purchase Order & Goods Receipt)
```text
Draft -> Sent -> PartiallyReceived -> Received
      \       \-> Cancelled
       \-> Cancelled
```
- Support **partial receiving** via `GoodsReceipt` / `GoodsReceiptItem` and `receivedQty` per PO line.
- Enforce `receivedQty <= orderedQty` (unless explicit over-delivery tolerance is configured).
- Separate **physical receipt** (increments `onHand`, decrements `incoming`, posts `InventoryMovement(IN)`) from **cash payment** (posts `CashFlowEntry(OUT)` on settlement date, supporting COD vs NET-30 terms accurately).

## 4. Concurrency, Idempotency & Multi-Tenant Scoping

1. **Scope every query by tenant.** Never execute `findFirst({ where: { id } })` or `findFirst({ where: { productId } })` on multi-tenant tables without `tenantId` (or relational filter verifying ownership).
2. **Eliminate TOCTOU stock races.** Never check `if (inv.onHand < qty)` outside the transaction and blindly `decrement` inside. Perform an atomic conditional update inside the transaction:
   ```ts
   const updated = await tx.inventory.updateMany({
     where: {
       tenantId,
       locationId,
       productId,
       onHand: { gte: qty },
     },
     data: { onHand: { decrement: qty } },
   });
   if (updated.count === 0) {
     throw new ConflictError('INSUFFICIENT_STOCK');
   }
   ```
3. **Require idempotency keys on retries.** For POS checkouts, webhooks, PO receiving, and refunds, accept an `Idempotency-Key` (stored with a DB unique constraint on `(tenantId, key)`) so double-taps or network retries return the original outcome instead of duplicating ledger movements.
4. **Recompute all money server-side.** Look up authoritative unit price, tax rate, and valid discount caps from the DB inside the write path. Reject negative quantities and non-finite numbers at the validation boundary.
5. **Use durable document numbers.** Never generate receipt/PO numbers with `Math.random()`. Use a DB sequence or transactional counter scoped to `(tenantId, docType, period)` backed by a `UNIQUE (tenantId, docNumber)` constraint.
