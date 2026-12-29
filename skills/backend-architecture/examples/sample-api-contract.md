# API Contract: Order Service (Illustrative Sample)

- **Base Path:** `/api/v1`
- **Content-Type:** `application/json`
- **Success Envelope:** `{ "success": true, "data": ..., "meta": ... }`
- **Error Envelope:** `{ "success": false, "error": "Human message", "code": "ERROR_CODE" }`

## 1. Endpoints & Authorization Matrix

| Method | Path | Auth Level | Ownership / Scope Rule | Cacheable | Rate Limit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/orders` | Authenticated | `customer_id = me` (or `admin`) | No (`no-store`) | `60/min` |
| `POST` | `/orders` | Authenticated | Requires `Idempotency-Key` header | No (`no-store`) | `10/min` |
| `GET` | `/orders/:id` | Authenticated | Owner or role `admin` | No | `60/min` |
| `POST` | `/orders/:id/cancel` | Authenticated | Owner only; valid only from `pending` | No | `10/min` |
| `POST` | `/webhooks/payments` | Signed HMAC | Verified provider signature + replay guard | No | `120/min` |

## 2. Pagination & Filtering Rules
- **Mode:** Cursor (`?cursor=<opaque>&limit=20`)
- **Limits:** default `20`, max `100`
- **Allowed Filters:** `status` (`pending`, `paid`, `expired`, `cancelled`, `fulfilled`, `refunded`)
- **Allowed Sort Fields:** `created_at` (tie-breaker: `id`)

## 3. Endpoint Detail: `POST /api/v1/orders`

**Request Body:**
```json
{
  "items": [{ "sku": "BOOK-101", "qty": 2 }],
  "shippingAddressId": "addr_01J9XK..."
}
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "id": "ord_01J9XM...",
    "status": "pending",
    "totalCents": 185000,
    "createdAt": "2026-12-29T04:00:00.000Z"
  }
}
```

## 4. Machine-Readable Error Codes

| HTTP Status | `code` | Meaning / Client Action |
| :--- | :--- | :--- |
| `400` | `INVALID_PAYLOAD` | Schema validation failed; show inline field error |
| `401` | `UNAUTHENTICATED` | Session missing/expired; prompt login |
| `403` | `FORBIDDEN` | Caller lacks role or ownership scope |
| `404` | `NOT_FOUND` | Order missing or invisible to caller |
| `409` | `INVALID_STATE_TRANSITION` | Order cannot cancel after payment confirmation |
| `409` | `OUT_OF_STOCK` | Requested SKU quantity exceeds available stock |
| `429` | `RATE_LIMITED` | Too many requests; honor `Retry-After` header |
| `503` | `DEPENDENCY_UNAVAILABLE` | Payment provider unavailable; retry safely |
