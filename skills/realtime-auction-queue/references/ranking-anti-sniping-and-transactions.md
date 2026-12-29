# Ranking, Anti-Sniping & Atomic Transactions

## 1. Canonical State Machines

Use one frozen enum/union imported across database constraints, backend handlers, background workers, and UI controls:

### Board / Queue Lifecycle
| Status | Allowed Transitions | Accepts New Entries? |
| :--- | :--- | :--- |
| `DRAFT` | `ACTIVE`, `ARCHIVED` | No (admin setup only) |
| `ACTIVE` | `LOCKED`, `ARCHIVED` | Yes (while `now < deadline` if set) |
| `LOCKED` | `ARCHIVED` *(or explicit admin reopen to `ACTIVE` with audit entry)* | No (final ranking frozen) |
| `ARCHIVED` | Terminal (read-only historical record) | No |

### Entry Lifecycle
| Status | Meaning | Included in Public Verified Queue? |
| :--- | :--- | :--- |
| `PENDING` | Awaiting manual review, payment, or proof verification | No (optionally shown in separate pending filter) |
| `VERIFIED` | Confirmed and eligible for final ranking/execution | Yes |
| `REJECTED` | Declined by operator or failed payment check | No |
| `DISQUALIFIED` | Removed for rule violation (kept for audit trail) | No |

Enforce valid enum values with DB `CHECK` constraints or native enums, never unconstrained free-form strings.

---

## 2. Deterministic Ranking & Tie-Breaking

Ranking must never depend on incidental row order after an `UPDATE`:

1. Filter to eligible statuses first when producing a final/execution queue (for example `VERIFIED` only).
2. Primary sort:
   - `DESC`: highest numeric value first (auctions, votes, points, scores).
   - `ASC`: lowest numeric value first (latencies, response times, speedrun completions).
3. Tie-breaker 1: earliest accepted timestamp (`acceptedAt ASC`, falling back to `updatedAt ASC` or `createdAt ASC`) so the **first participant to reach a score keeps the higher rank**.
4. Tie-breaker 2: stable lexical `id ASC` so order is 100% reproducible even when two timestamps match to the millisecond.

Store monetary values as **integer minor units** (cents, rupiah, yen), never floating-point numbers. For timing boards (`ASC`), choose one explicit integer unit (milliseconds or microseconds) and enforce it consistently.

---

## 3. Atomic Submission & Audit-Trail Pattern

Never run separate `read board -> check deadline -> update deadline -> upsert entry -> insert audit log` calls outside a transaction. Under concurrent last-second traffic, two requests will race and drop updates or corrupt audit history.

### Recommended Concurrency Controls by Runtime

| Stack / DB | Atomic Pattern |
| :--- | :--- |
| **PostgreSQL / Supabase** | Wrap logic in a transaction or SQL RPC function: `SELECT * FROM boards WHERE id = $1 FOR UPDATE;`, validate status/deadline/bounds, upsert entry, conditionally extend `deadline`, and insert `audit_log` before `COMMIT`. |
| **Cloudflare Workers + D1** | Perform conditional writes with `db.batch([...])` checking `status = 'ACTIVE'` and `deadline`, or serialize hot boards through a single **Durable Object** per board/auction ID. |
| **Redis + SQL** | Acquire a short-lived lock or push serialized commands through a single consumer/Lua script for hot drops, committing durable winners and audit logs to SQL. |

### Submission Validation Rules
- Require **server wall-clock time** (`Date.now()` / `now()`); ignore client-provided timestamps.
- Reject non-finite values (`NaN`, `Infinity`), values below `minValue` (default `0`), or above an optional `maxValue` ceiling.
- When updating an existing entry on an auction (`DESC`), require `newValue >= existingValue + minIncrement` (or `newValue > existingValue` when `minIncrement` is `0`) unless an authorized operator performs an audited correction.
- For lowest-is-better boards (`ASC`), reject worse regressions when `strictImprovement` is enabled.
- **Prevent identifier hijacking on public boards:** never let an anonymous caller overwrite another user's entry simply by posting the same email, phone, or handle. Require an authenticated session, a signed edit token issued on creation, or create a new unverified `PENDING` submission for operator reconciliation.

### Immutable Audit Log
Record every accepted change inside the **same commit**:
- `board_id`, `entry_id`, `actor_type` (`PUBLIC` | `USER` | `ADMIN` | `SYSTEM`)
- `previous_value`, `new_value`, `delta`
- `previous_status`, `new_status` (when status changes)
- `reason` (required for manual admin overrides/disqualifications)
- `created_at` (UTC)

Keep the audit table append-only (no `UPDATE` or `DELETE` grants for normal application roles).

---

## 4. Capped Soft-Close Anti-Sniping

Anti-sniping prevents last-second "snipe" bids from denying competitors a fair response window, while **hard caps** prevent indefinite stalling.

### Parameters
| Option | Typical Default | Purpose |
| :--- | :--- | :--- |
| `enableAntiSniping` | `true` (auctions), `false` (strict cutoff drops) | Feature flag per board |
| `thresholdSec` | `60` | Trigger window before deadline (`0 < remainingSec <= thresholdSec`) |
| `extensionSec` | `120` | Seconds added when triggered |
| `mode` | `'from_now'` | `'from_now'` (`now + extensionSec`) or `'from_deadline'` (`deadline + extensionSec`) |
| `maxExtensions` | `10` (or `null` if uncapped) | Maximum number of extensions allowed on this board |
| `hardCloseAt` | `null` (optional ISO timestamp) | Absolute ceiling deadline that can never be exceeded |

### Mode Choice
- **`from_now`**: guarantees at least `extensionSec` remaining after each late bid. Better for quiet-to-active bidding wars with predictable cooldowns.
- **`from_deadline`**: adds a fixed `extensionSec` block onto the existing closing timestamp. Better for brisk multi-bid bursts where the room prefers fixed increments.
- Always clamp the computed deadline with `min(candidateDeadline, hardCloseAt)` when `hardCloseAt` is configured, and increment `extensionCount` atomically inside the same transaction.
- **Only trigger anti-sniping on qualifying bids** (valid, accepted, and improving rank or meeting `minIncrement`). Never let invalid, rejected, or spam submissions keep pushing the clock forward.
