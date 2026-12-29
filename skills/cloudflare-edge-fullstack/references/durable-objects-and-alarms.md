# Durable Objects, Alarms & Subrequest Budgets (Cloudflare Workers)

Load this reference **only** when a project genuinely needs per-tenant/per-entity serialized state, scheduled one-shot wake-ups (Durable Object Alarms), or multi-call outbound HTTP loops inside a Worker. For standard CRUD apps, stick to D1 + Cron Triggers.

## 1. Per-Tenant SQLite DO Partitioning

When isolating stateful jobs or rooms per user/tenant on Cloudflare Workers Free or Paid:

- Use SQLite-backed Durable Objects (`new_sqlite_classes` in `wrangler.jsonc` `migrations`).
- Partition deterministically by tenant/entity key (`env.JOB.idFromName(\`user_${tenantId}\`)`) and optionally pass `{ locationHint: 'apac' }` (or the closest region to your upstream/users) when creating the stub.
- Never fall back to a shared owner/default secret when resolving credentials for a non-owner tenant; enforce strict per-tenant isolation so missing credentials fail closed.
- Encrypt third-party/upstream credentials stored in DO storage (or isolate deployments per user), and never copy one tenant's alerts or audit events to an operator/owner account without explicit opt-in consent.

## 2. Multi-Step Alarms & Cron-to-DO Namespace Safety

Use two-phase or chained Alarms when background jobs need early preparation before an exact execution window:

1. **Preparation step (e.g., T-10m):** authenticate, discover remote IDs, validate/stage inputs, persist cookies/metadata, then schedule the execution alarm (`ctx.storage.setAlarm(...)`).
2. **Execution step (early buffer, e.g., T-30s):** absorb cloud alarm scheduling jitter by waking slightly early, persisting the active phase **before** any latency-sensitive loop (avoiding synchronous storage writes inside the hot path), and cleaning up one-off overrides on terminal states (`DONE`, `FAILED`, `CANCELLED`).

> **Anti-pattern (Cron/DO namespace mismatch):** Never let a `scheduled()` Cron handler hardcode `env.JOB.idFromName('main')` when active records live in `idFromName(\`user_${id}\`)`. Maintain a lightweight active-tenant registry (in D1 or a dedicated registry DO) so Cron sweeps iterate over real active instances.

## 3. Subrequest Budget & Manual Redirect Control

Cloudflare Workers enforce a hard per-invocation subrequest ceiling (commonly **50** subrequests on Free plans, higher on Paid). Any loop calling external APIs should track its budget explicitly:

```ts
export class SubrequestBudget {
  constructor(private left = 48) {}

  take(n = 1): void {
    if (this.left < n) throw new Error('SUBREQUEST_BUDGET_EXCEEDED');
    this.left -= n;
  }

  get remaining(): number {
    return this.left;
  }
}
```

- **Re-arm to reset quota:** If a polling/batch alarm approaches its reserve threshold (e.g., `budget.remaining <= 8`), persist cursor/state and call `ctx.storage.setAlarm(Date.now() + 20)` to continue cleanly in a fresh invocation.
- **Control redirects manually:** Use `redirect: 'manual'` when talking to stateful upstream HTTP endpoints. On status probes where a `3xx` redirect already answers the question (e.g., locked/unauthenticated), stop at `maxHops = 0` so you do not waste a subrequest downloading the redirect target's body.
- **Keep redirect/cookie helpers portable:** When persisting cookies across alarm invocations, parse `res.headers.getSetCookie()`, prune `max-age=0` / epoch-1970 expirations, and serialize via plain `dump()` / `load()` objects.

## 4. Uploading Local `.dev.vars` Secrets Safely

Never pass secret values as CLI arguments (they leak into shell history and process lists) and never echo them to stdout. Pipe each value over `stdin` to `wrangler secret put`:

```js
import { spawn } from 'node:child_process';

function putSecret(name, value, cwd) {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['wrangler', 'secret', 'put', name], {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    proc.stdin.write(value);
    proc.stdin.end();
    proc.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`Failed to upload ${name} (exit ${code})`))
    );
  });
}
```

Pair this with **fail-closed secret generation**: generate cryptographically random keys (`crypto.randomBytes(32).toString('hex')`) when bootstrapping local signing secrets, and never seed weak defaults like `'admin'`.

## 5. Keep Stateful DO Classes Small

A single Durable Object class easily balloons past 800-1,200 lines once RPC methods, config management, alarm handlers, and outbound HTTP calls accumulate. Extract pure protocol clients, config validation, and logging/notification helpers into focused modules so the DO class remains a thin state-machine coordinator.
