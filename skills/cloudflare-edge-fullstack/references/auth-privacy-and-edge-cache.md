# Auth, Privacy & Edge Cache Safety (Cloudflare Workers + Hono + D1)

## 1. Blind Identity (Optional: Anonymous / Pseudonymous Apps Only)

Use this **only** when your product hides user emails from admins or wants privacy-first pseudonymity (e.g., anonymous community boards, whistleblowing, confession portals). Standard apps that send email receipts, notifications, or support replies can store verified emails normally.

When pseudonymous auth *is* a requirement:

1. Request minimal OAuth scopes (`openid email`) and validate the full OIDC token (`iss`, `aud`, `exp`, `nonce`, and small clock skew tolerance such as 60s).
2. **Normalize emails before hashing** so alias tricks cannot bypass cooldowns or bans:
   - Trim and lowercase.
   - Canonicalize `googlemail.com` to `gmail.com`.
   - Strip `+tag` sub-addressing from the local part.
   - Remove dots (`.`) from the local part on `gmail.com`.
3. Compute `HMAC-SHA256(normalizedEmail, SERVER_PEPPER)` using Web Crypto (`crypto.subtle`) and reject secrets shorter than 16-32 characters.
4. Store only the resulting hash and a random/derived public alias (e.g., `Member #4821`). Never write plaintext user emails into database logs or tables.
5. Bootstrap superadmins by hashing configured emails (`BOOTSTRAP_SUPERADMIN_EMAILS`) at login time rather than seeding plaintext emails into SQL.

## 2. Revocable Hashed Sessions in D1

Prefer opaque CSPRNG session tokens backed by D1 over stateless JWTs when instant revocation matters (logout all devices, bans, moderator demotions):

- Generate a 256-bit random base64url token (`32-128` chars validated by regex before DB lookup).
- Store **only `SHA-256(rawToken)`** as the session row primary key (`id`). Never store raw tokens, emails, IPs, or user-agents in the session table.
- Split TTLs by privilege: e.g., **180 days** sliding for regular members vs. **30 days** sliding for admins/moderators.
- Slide expiry forward only after half-life has passed to keep D1 writes low.
- Opportunistically delete expired rows for that `author_hash` during `createSession()` so the table stays lean without a separate job.
- On logout, role demotion, moderator deactivation, or ban, delete matching rows immediately so stolen cookies stop working right away.

## 3. Edge Cache Poisoning Prevention (`Set-Cookie` Ban)

Shared Cloudflare Edge Cache (`caches.default`) and per-user session cookies clash dangerously if middleware sets cookies unconditionally.

Rules:
1. Maintain an explicit allowlist predicate `isPublicCacheableApiRequest(method, pathname)` covering only `GET`/`HEAD` public aggregate routes (stats, config, public feeds).
2. On those routes:
   - **Never** perform sliding session refresh (`allowSlidingRefresh = false`).
   - **Never** call `clearSessionCookie(c)` when a cookie is stale/revoked.
   - Strip `Set-Cookie` from cloned headers right before `cache.put(...)` as defense in depth.
3. On `cache.match(...)` hits, **always wrap the body in a new `Response` with `new Headers(matched.headers)`**. Cloudflare `workerd` returns immutable headers on cached responses and static `ASSETS` fetches; downstream security middleware will throw if it tries to mutate them directly.
4. Keep `runInBackground(c, promise)` wrapped in a `try/catch` around `c.executionCtx.waitUntil(promise)` so unit tests running outside `workerd` do not crash.

## 4. Security Middleware & Canonical Origin

Order middleware from outside in:
1. **Canonical domain redirect:** when running on a custom production domain (Tier 2-3), redirect `www.*` and normalize `/index.html`, trailing slashes, and legacy `*.html` routes except `/offline.html`. Disable `workers_dev: false` and `preview_urls: false` in `wrangler.jsonc` **for locked-down production domains** (leave them enabled for Tier 1 MVPs or staging previews if helpful).
2. **Security headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and a strict `Content-Security-Policy` (`object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`).
3. **Crawl exclusion:** set `X-Robots-Tag: noindex, nofollow` on `/api/*`, `/admin*`, `/status*`, and `/offline.html`.
4. **Mount server-to-server webhooks BEFORE browser CSRF origin guards.** Webhooks authenticate via dedicated secret headers (e.g., `X-Webhook-Token`), not browser `Origin` or session cookies.
5. **CSRF origin guard:** on non-safe methods (`POST`, `PUT`, `PATCH`, `DELETE`), require `Origin` / `Referer` matching `CANONICAL_ORIGIN`.
6. **Sanitized error boundary:** log full errors server-side with `console.error`, and return a generic Indonesian/English JSON message with an error `code` to clients (never stack traces or SQL messages).

## 5. Static vs. Worker Header Parity

When Cloudflare serves static assets directly from `dist/` without invoking the Worker, middleware headers do not run. Mirror your security headers and cache rules in `public/_headers` (setting `Cache-Control: public, max-age=31536000, immutable` on `/_astro/*` and `/wasm/*`, `no-cache, must-revalidate` on `/sw.js`), and write a unit test asserting CSP parity between `worker/middleware/security.ts` and `public/_headers`.

## 6. Dev-Only Auth Bypass Guards

If local development exposes a `/api/auth/dev-login` endpoint:
- Require **both** `ENVIRONMENT === 'development'` (fail closed in `production`, `test` unless explicitly opted in, or unset) **and** a loopback request host (`localhost`, `127.0.0.1`, `[::1]`).
- Return `404` (not `403`) outside allowed dev contexts so production reveals zero hint of the endpoint.
- Cover this guard with an automated test using a production env and a non-loopback host header.

## 7. Single Fail-Closed Secret Helper & Config Allowlisting

Two subtle auth/SSRF bugs appear frequently in small Worker APIs:

1. **Divergent fallback secrets:** Never inline `env.SESSION_HMAC_KEY || 'fallback-a'` in login signing and `env.SESSION_HMAC_KEY || env.APP_PASSWORD || 'admin'` in verification middleware. Centralize signing/verification behind **one** helper that throws/fails closed (`503` or `500`) whenever the secret is missing or too short (e.g., `< 32` chars).
2. **Header-only CSRF checks:** `X-Requested-With: fetch` alone is weaker than verifying `Origin` / `Sec-Fetch-Site` against your canonical origin (keep both if desired, never only the custom header).
3. **Mass assignment & upstream `baseUrl` SSRF:** Never merge raw `await req.json()` directly into persisted config (`{ ...current, ...body }`). Allowlist mutable fields with Zod (or an explicit picker) and block user-editable upstream base URLs unless strictly validated against an HTTPS allowlist.
