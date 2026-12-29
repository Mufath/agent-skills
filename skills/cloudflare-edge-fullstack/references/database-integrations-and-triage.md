# Database Constraints, Defensive Integrations & Triage

## 1. D1/SQLite Hardening via Partial Unique Indexes

Application-level "check then insert" logic fails under concurrent requests. Enforce single-active-row invariants in SQLite using partial unique indexes, and **always deduplicate existing rows in the same migration before creating the index**:

```sql
-- Example: at most 1 open request per sender
UPDATE change_requests
SET status = 'rejected',
    resolution_note = COALESCE(NULLIF(resolution_note, ''), 'Auto-closed during deduplication.'),
    resolved_at = COALESCE(resolved_at, strftime('%s', 'now') * 1000)
WHERE status = 'open'
  AND id NOT IN (
    SELECT MAX(id)
    FROM change_requests
    WHERE status = 'open'
    GROUP BY author_hash
  );

CREATE UNIQUE INDEX IF NOT EXISTS idx_change_requests_one_open_per_sender
  ON change_requests(author_hash)
  WHERE status = 'open';
```

Apply the same pattern to:
- One report per `(target_id, reporter_hash)` where `reporter_hash IS NOT NULL`.
- One pending verification challenge per `author_hash` where `status = 'pending'`.
- Any foreign-key column used in `GROUP BY` or annual range aggregations (add dedicated indexes like `idx_mentions_created`).

## 2. Moderation State Machines & Role Safety

1. **Atomic transition guards:** include the expected current status in the `UPDATE ... WHERE id = ? AND status = 'pending'` clause and check affected row counts before issuing strikes or deleting media. This eliminates double-strikes under concurrent moderator clicks.
2. **Preserve longer sanctions:** when adding a strike suspension (e.g., 7 days), never overwrite an existing longer suspension with a shorter timestamp (`MAX(existingUntil, newUntil)`).
3. **Protect privileged accounts and self-actions:**
   - Prevent moderators from sanctioning Superadmins or themselves (directly or indirectly via revoke/strike actions).
   - Prevent deleting or demoting the last active Superadmin.
   - When deleting an admin account, clear/nullify nullable FK references atomically in a batch while preserving immutable audit logs (`moderation_logs`).
4. **Cooldown fairness:** auto-rejected spam/blocked submissions should not necessarily consume a user's legitimate per-category cooldown quota unless explicitly desired.
5. **Triage every user-editable field:** run profanity/contact/risk analysis not only on the main message body, but also on poll options, capsule titles, supporter names, and donor messages.

## 3. Hardened Server-to-Server Webhooks

Checklist for payment/donation/external webhooks (e.g., Trakteer, Stripe, Midtrans):
- Fail closed with `503` when the webhook secret env var is unconfigured.
- Verify secret tokens with a **constant-time comparison** helper (never `===`).
- Validate payloads with Zod, strip control characters, normalize newlines, and clamp lengths.
- Acknowledge provider sandbox/test payloads (e.g., `transaction_id` starting with `test-`) with `200 OK` without polluting public tables.
- Ignore unrelated event types cleanly (`200 OK`, `{ ignored: true }`).
- Enforce idempotency via a unique column (`transaction_id`) + `.onConflictDoNothing().returning()`.
- Bound incoming timestamps (`minValid <= parsed <= now + 24h`) to prevent backdated or far-future wall pinning.
- Allowlist avatar/icon image URLs (`https:`, no credentials, exact approved hostname/suffix) to avoid storing hostile tracking or phishing assets.
- Route flagged webhook text to `pending_review` instead of auto-publishing to a public wall.

## 4. Direct & Signed Media Upload Lifecycle

Before accepting any uploaded file (direct to Worker/R2/DO or signed to Cloudinary):
- **Verify magic bytes, not just filename or `Content-Type`:** inspect the actual binary header (e.g., `%PDF-` = `0x25 0x50 0x44 0x46 0x2D`, PNG, JPEG) and compute a `SHA-256` digest via `crypto.subtle.digest` for integrity/deduplication. Enforce max byte size before storing.

For signed direct uploads to Cloudinary:

1. Generate upload signatures via **Web Crypto SHA-1** (sorted non-empty params excluding `file`, `cloud_name`, `resource_type`, `api_key`, suffixed with `apiSecret`).
2. Scope upload folders per sender (`<prefix>/<senderFolderHash>`) so one user cannot overwrite or guess another user's draft path.
3. On submit, validate `mediaUrl` strictly:
   - `https:`, exact `res.cloudinary.com` host, no query/hash/credentials.
   - Block dangerous delivery modes like `/raw/upload/` and `/fetch/`.
   - Confirm the URL resolves to the exact `expectedPublicId` submitted by the user and belongs to that sender's folder.
   - Enforce a unique check so one `mediaPublicId` cannot be reused across multiple messages.
4. On delete/takedown/rejection, sign `invalidate=true` when calling destroy APIs so CDN edges purge the asset promptly.
5. Schedule a daily **Cron Trigger** (`triggers.crons`) to sweep orphaned uploaded assets older than 24 hours that are unreferenced in D1.

## 5. Pure Web Crypto Web Push (RFC 8291 & RFC 8292)

Avoid pulling heavy Node-only `web-push` packages into Cloudflare Workers:
- Implement ES256 VAPID JWT signing and `aes128gcm` payload encryption directly with `crypto.subtle`.
- Validate VAPID keys (`P-256` 65-byte uncompressed public starting with `0x04`, 32-byte private, 16-byte auth secret).
- **SSRF protection:** allowlist push endpoints strictly (`https:`, approved push service hosts such as FCM, Mozilla, Apple/Safari, WNS; reject IP literals, localhost, credentials, and private ranges).
- Prevent cross-user endpoint takeover when re-subscribing an existing push endpoint, and skip banned subscribers when dispatching.
- Bound push `fetch()` calls with an explicit timeout (e.g., `8000ms`).
- Automatically prune subscriptions returning `404` or `410 Gone`.

## 6. Anti-Oracle Throttling for Verification Gates

When building external account verification (e.g., Instagram bio challenge via Apify):
- Enforce `1 external handle = 1 account` with unique constraints + soft risk flags rather than harsh false-positive blocks on real low-follower accounts.
- **Throttle challenge creation against oracle probing** (e.g., max 5 checks in 24h for blocklisted/already-taken handles) so attackers cannot enumerate which handles are banned or linked.
- Keep admin verification revocation coupled with a required reason and optional strike + blocklist update.
- Protect expensive recomputations (e.g., `?fresh=1` annual Wrapped aggregations) behind admin/auth guards so anonymous traffic cannot trigger D1 full-table scans.
