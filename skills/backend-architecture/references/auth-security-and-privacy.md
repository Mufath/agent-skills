# Auth, Security & Privacy Architecture (Risk-Scoped)

## 1. Authentication: Sessions vs. JWT vs. OAuth/OIDC

Pick the simplest mechanism matching your revocation and deployment needs:

| Strategy | Best For | Trade-Offs |
| :--- | :--- | :--- |
| **Opaque Hashed DB/Redis Session** *(preferred default for web apps)* | Single-origin web apps, admin panels, apps needing instant logout/ban revocation | One fast indexed lookup per request; stores `SHA-256(rawToken)` in DB, zero sensitive claims leaked in cookies |
| **Short-Lived JWT Access + Rotating Refresh Token** | Distributed APIs across multiple services, mobile apps, third-party API consumers | Harder to revoke immediately (keep access TTL short, e.g., 5-15 min); store refresh token hashed and rotate on use |
| **Managed Auth / OAuth 2.0 / OIDC** | Fast shipping or SSO (Google, GitHub, corporate SAML) | Always validate full ID token (`iss`, `aud`, `exp`, `nonce`, clock skew) and request minimal scopes (`openid email`) |

Cookie & OAuth baseline for browser sessions:
- `HttpOnly`, `Secure` (production HTTPS), `SameSite=Lax` (or `Strict` for sensitive admin tools), narrow `Path=/`.
- Never store session tokens or refresh tokens in `localStorage` when HttpOnly cookies are usable.
- Share **one SSOT constant** for auth cookie, header, and token key names across middleware, routes, and client components so login flows and dashboards never read mismatched keys.
- Never accept API keys or admin secrets in URL query parameters (`?secret=`, `?key=`); URLs leak into server logs, browser history, proxies, and `Referer` headers. Use request headers (`Authorization`, `x-api-key`) or `HttpOnly` cookies.
- Split session TTLs by privilege (e.g., shorter TTL for admins than regular users).
- **Never trust cookie presence alone or client-stored ID tokens in middleware.** Short-lived JWT/ID tokens (e.g., 1 hour) saved via client-side cookies with longer expiry drift out of sync and bypass revocation; mint server-verified session cookies (`HttpOnly`) and verify signature/session server-side.
- **Client-side PIN / `sessionStorage` gates are UX curtains, not authentication.** Checking a hardcoded or `localStorage`-stored password in browser JS offers zero protection against anyone reading the bundle or calling an API directly. Reserve it strictly for local-only authoring conveniences, never for production access control.
- **OAuth callback & account-linking safety:** bind `state` to a random, single-use nonce tied to the initiating user session on the server (never pass a callback URL or unverified `uid` in query parameters to link accounts). Listen for token-refresh events to persist rotated refresh tokens, and encrypt stored third-party tokens at rest.

## 2. Authorization: Always Check Server-Side (Default Deny)

**Authentication proves *who*; Authorization proves *what they may touch*.**

Combine 3 clean layers:
1. **Middleware / Route Guard (coarse):** reject unauthenticated (`401`) or wrong role (`403`) early.
2. **RBAC / Permission Check:** check capabilities (`messages:moderate`, `billing:manage`) rather than scattering brittle `role === 'admin'` checks everywhere as roles grow.
3. **Resource Ownership / Tenant Scope (critical):** ALWAYS include `owner_id = currentUser.id` or `tenant_id = currentTenant.id` in the query itself to prevent **BOLA / IDOR** (Broken Object Level Authorization).

Additional authorization invariants:
- Default deny: a new endpoint requires auth unless explicitly marked public.
- Protect privileged accounts from lateral/self actions (moderators cannot sanction admins or themselves; cannot delete/demote the last admin).
- Prefer returning `404` over `403` when revealing that a private resource ID exists would leak sensitive information.

## 3. OWASP API Top 10 Practical Mitigations

| Risk | Concrete Architectural Defense |
| :--- | :--- |
| **BOLA / IDOR** | Scope every lookup/update by `tenant_id` / `owner_id` inside the DB query; use opaque IDs (UUIDv7/nanoid) on public URLs where enumeration matters |
| **Broken Authentication** | Rate limit login/OTP, constant-time secret/HMAC comparisons, hash passwords with Argon2id/scrypt/bcrypt (never SHA-256/MD5 for passwords), revoke sessions on password/role change |
| **Mass Assignment (BOPLA)** | Validate inbound bodies against explicit allowlist DTOs; never spread raw `req.body` into `.insert()`/`.update()` |
| **Injection (SQL / Command / Path)** | Parameterized queries/ORM bindings only; allowlist sort/column names; avoid shell string interpolation; reject `../` and validate resolved file paths |
| **SSRF** | Allowlist schemes (`https:`) and approved hostnames for server-side fetches (webhooks, avatars, Push endpoints, URL previews); block loopback, private RFC1918, and cloud metadata IPs (`169.254.169.254`) |
| **CSRF & CORS Misconfig** | Verify `Origin`/`Referer` on state-changing browser requests; never use `Access-Control-Allow-Origin: *` alongside `Allow-Credentials: true` |
| **Unrestricted Resource Consumption** | Request body size caps, pagination `limit` caps, upload MIME/size limits, outbound fetch timeouts, rate limiting on expensive endpoints |
| **Sensitive Data Exposure** | Explicit response projections (DTO mappers); never serialize raw DB rows containing `password_hash`, internal notes, or emails |
| **Security Misconfiguration** | Strict security headers (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `HSTS`, scoped `CSP`), disable debug endpoints/verbose errors in production |

## 4. Secrets & Environment Hygiene

- Validate all required env vars at startup with a typed schema (Zod/Envalid/Pydantic); fail fast if critical secrets are missing or too short (e.g., signing secrets >= 32 bytes).
- Never hardcode fallback secrets (`|| "default-secret"`, `DEFAULT_ADMIN_SECRET`) or backdoor keys in auth/diagnostic routes; always **fail closed**.
- Never disable Row Level Security (RLS) or grant broad `anon` write access as a workaround for permission/env errors; verify which key/role (`service_role` vs `anon`) is loaded and fix the policy itself.
- Never commit `.env` or `.dev.vars`; ship an up-to-date `.env.example` / `.dev.vars.example`.
- Use separate secrets and databases per environment (dev, staging, prod). Never point local tests at production data.
- Guard dev-only helpers (e.g., `/api/auth/dev-login`) behind **both** explicit environment checks and loopback-host verification, returning `404` otherwise.
- **Local dev-server write endpoints:** when adding dev middleware (such as Vite `configureServer` routes that save JSON or upload assets to disk), never combine them with `host: true` (`0.0.0.0`) without loopback checks, explicit path-traversal guards (`path.basename` + `path.resolve` + `startsWith(root + path.sep)`), extension/MIME allowlists, and request body size caps.
- Design secrets for rotation (`current` + `previous` key window when rotating webhook/JWT signing secrets).

## 5. Privacy, Data Minimization & Optional Blind Identity

Scale privacy controls to the product (do not force pseudonymity on apps that need real emails):
- **Collect only what the product needs** (avoid hoarding IP addresses, user-agents, or full OAuth profiles when unused).
- **Define retention windows** (prune expired sessions, temporary tokens, raw webhook payloads, and old operational logs).
- **Mask PII in logs** (never dump emails, tokens, Authorization headers, cookies, or payment details into logs).
- **Blind Identity (Tier 3 opt-in for anonymous/sensitive platforms):** normalize emails (lowercase, strip `+tag`, remove Gmail dots, map `googlemail.com` -> `gmail.com`) and store only `HMAC-SHA256(normalizedEmail, SERVER_PEPPER)` plus a non-reversible public alias.
- **Anti-oracle throttling (Tier 3):** rate-limit existence/eligibility probes (email check, handle verification, blocklist checks) so attackers cannot enumerate users or banned records.
