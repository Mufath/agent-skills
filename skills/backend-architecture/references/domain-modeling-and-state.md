# Domain Modeling, State Machines & Data Integrity

## 1. Bounded Contexts & Entity Ownership

A clean backend assigns **every table exactly one owning module**.
- Identify distinct business concepts early (e.g., `Identity`, `Submission/Order`, `Moderation`, `Billing`, `Notification`).
- Avoid sharing one overloaded `users` or `items` god-table with 40 nullable columns representing mutually exclusive states.
- When one module only needs a read-only summary from another (e.g., billing checking if a user is suspended), expose a narrow DTO function (`getAccountStatus(id)`) rather than returning raw ORM entities.
- Name enums, statuses, and fields using the real domain vocabulary consistently across DB, API, UI, and docs.

## 2. Explicit State Machines (No Implicit Boolean Soup)

Replace contradictory boolean flags (`is_approved`, `is_rejected`, `is_deleted`, `is_posted`) with a single `status` column and an explicit transition table:

```ts
// Allowed transitions declared in one place
const ALLOWED_TRANSITIONS = {
  pending: ['approved', 'rejected', 'cancelled'],
  approved: ['published', 'takedown'],
  published: ['takedown'],
  rejected: [],
  cancelled: [],
  takedown: [],
} as const;
```

Enforce transitions **atomically in SQL** so two concurrent clicks or retries never execute side effects twice:

```sql
UPDATE items
SET status = 'approved', reviewed_by = ?, reviewed_at = ?
WHERE id = ? AND status = 'pending';
-- Proceed to issue notifications/points ONLY if affected_rows === 1
```

Key state-design rules:
- Record **timestamps and actors** for meaningful milestones (`submitted_at`, `reviewed_at`, `reviewed_by`, `cancelled_at`) instead of relying only on `updated_at`.
- Separate **terminal states** (`rejected`, `cancelled`, `completed`) from transient ones (`pending`, `processing`).
- For long-running external work (`processing`), store `started_at` / `attempts` / `last_error` so stuck jobs can be detected and reclaimed safely.

## 3. Concurrency Control & Race-Condition Prevention

Never trust "SELECT -> check -> INSERT/UPDATE" under concurrent traffic:

| Technique | When to Use | Example |
| :--- | :--- | :--- |
| **Unique / Partial Unique Constraint** | Prevent duplicates or double-active rows | At most 1 `status = 'pending'` request per user; unique `(post_id, reporter_id)` |
| **Atomic Conditional UPDATE** | State transitions, quota/stock decrements | `UPDATE inventory SET qty = qty - 1 WHERE id = ? AND qty >= 1` |
| **Optimistic Locking (`version` column)** | Collaborative edits / admin settings where conflicts are rare | `UPDATE docs SET body = ?, version = version + 1 WHERE id = ? AND version = ?` (return `409 Conflict` if 0 rows) |
| **Pessimistic Locking (`SELECT ... FOR UPDATE`)** | Multi-row financial ledger moves in Postgres/MySQL | Lock both wallet rows in deterministic ascending ID order to avoid deadlocks |
| **Database Transaction (`BEGIN/COMMIT/ROLLBACK`)** | Multi-table invariants that must succeed or fail together | Insert ledger entry + update balance + insert outbox event atomically |

## 4. Idempotency for Retryable Mutations

Networks drop responses; clients and webhook providers retry. Protect operations like payments, submissions, and outbound webhooks:

- **External webhooks:** use the provider's unique event/transaction ID with a `UNIQUE` DB constraint and `INSERT ... ON CONFLICT DO NOTHING RETURNING id`. Return `200 OK` on duplicates (do not re-run side effects).
- **Client-initiated critical POSTs (orders/transfers):** accept an `Idempotency-Key` header scoped to `(user_id, route, key)`. Store the request hash + resulting status/response in an `idempotency_keys` table with TTL (e.g., 24-48h). Return `409` or `422` if the same key is reused with a different payload.
- **Background jobs:** design handlers to be naturally idempotent (upsert by natural key, check current state before sending email/charging card) so at-least-once delivery is always safe.

## 5. Deletion Policies: Soft Delete vs. Hard Delete

Choose deliberately per entity, never blindly everywhere:

- **Hard Delete (+ purge assets):** temporary drafts, expired sessions/tokens, unverified challenges, PII when a user requests erasure (subject to legal retention).
- **Soft Delete (`deleted_at`) / Archive:** records needed for undo/recovery, billing history, moderation evidence, or foreign-key integrity.
  - Always include `WHERE deleted_at IS NULL` via a central query helper so deleted items never leak.
  - Use **partial unique indexes** (`WHERE deleted_at IS NULL`) so a user can re-create a slug/email after deleting the old record.
- **Anonymize / Nullify FK on Account Removal:** when deleting a user/admin account that authored audit trails, preserve the immutable history row and set the nullable actor FK to `NULL` (or retain a non-PII tombstone hash) rather than cascading away compliance evidence.

## 6. Immutable Audit Trails & Ledger Pattern

For moderation, finance, permissions, or sensitive setting changes:
- Write an **append-only** `audit_logs` / `moderation_logs` table (`id`, `actor_id`, `action`, `target_type`, `target_id`, `reason`, `metadata_json`, `created_at`).
- Never update or delete audit rows during normal app flows.
- Never store raw secrets, passwords, tokens, or unnecessary sensitive PII in `metadata_json`.
- For balances/credits/points, favor an **append-only ledger** (`+100 topup`, `-30 purchase`) and treat the cached `balance` column as a derived invariant verified/updated inside the same transaction.
