# API Contract: [Module / Service Name]

- **Base Path:** `/api/v1` (or `/api` for single-repo internal APIs)
- **Content-Type:** `application/json`
- **Success Envelope:** `{ "success": true, "data": ..., "meta": ... }`
- **Error Envelope:** `{ "success": false, "error": "Human message", "code": "ERROR_CODE" }`

## 1. Endpoints & Authorization Matrix

| Method | Path | Auth Level | Ownership / Scope Rule | Cacheable | Rate Limit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/items` | Public / User | Public active rows only (or `owner_id = me`) | Yes (`60s`) / No | `60/min` |
| `POST` | `/items` | Authenticated | Sets `owner_id = me`; optional `Idempotency-Key` | No (`no-store`) | `10/min` |
| `GET` | `/items/:id` | Authenticated | Owner or role `moderator`/`admin` | No | `60/min` |
| `POST` | `/items/:id/cancel` | Authenticated | Owner only; valid only from `pending` | No | `10/min` |

## 2. Pagination & Filtering Rules
- **Mode:** Cursor (`?cursor=<opaque>&limit=20`) | Offset (`?page=1&limit=20`)
- **Limits:** default `20`, max `100`
- **Allowed Filters:** `status` (`pending`, `approved`, `rejected`)
- **Allowed Sort Fields:** `created_at` (tie-breaker: `id`)

## 3. Endpoint Detail: `[METHOD] [PATH]`

**Request Body / Query:**
```json
{
  "title": "string (1..120 chars)",
  "categoryId": "string (required)"
}
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "id": "item_01...",
    "status": "pending",
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

## 4. Machine-Readable Error Codes

| HTTP Status | `code` | Meaning / Client Action |
| :--- | :--- | :--- |
| `400` | `INVALID_PAYLOAD` | Schema validation failed; show inline field error |
| `401` | `UNAUTHENTICATED` | Session missing/expired; prompt login |
| `403` | `FORBIDDEN` | Authenticated user lacks required role/permission |
| `404` | `NOT_FOUND` | Resource missing or not visible to caller |
| `409` | `INVALID_STATE_TRANSITION` | Item already processed or duplicate key conflict |
| `429` | `RATE_LIMITED` | Too many requests; honor `Retry-After` header |
| `503` | `DEPENDENCY_UNAVAILABLE` | Upstream integration unconfigured or temporarily down |
