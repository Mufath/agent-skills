# cloudflare-edge-fullstack

A modular AI agent skill for designing, hardening, and testing **single-origin full-stack web applications** built on **Cloudflare Workers, Hono, D1 (SQLite / Drizzle ORM), and static frontends (Astro / React)**.

Distilled from real pre-release security audits and production lessons, organized into **risk-scoped hardening tiers** so simple MVPs stay lightweight while high-trust/anonymous apps can opt into the full kit (blind identity, hashed sessions, Edge Cache poisoning prevention, partial unique SQLite constraints, defensive webhooks/uploads/Web Push, shared `node:sqlite` D1 testing, and monolith prevention).

---

## Sample Output (Illustrative)

Real Node.js 22 `node:sqlite` execution against [`examples/migrations/0001_init.sql`](./examples/migrations/0001_init.sql) and [`examples/sample-d1.test.mjs`](./examples/sample-d1.test.mjs) (run locally with `node --test skills/cloudflare-edge-fullstack/examples/sample-d1.test.mjs`):

![Sample outputs bento showcase](../../assets/previews/sample-outputs-showcase.svg)

**Example Prompt -> Output:**
- **Prompt:** `"Set up a Hono + D1 submission API with one active pending row per user and real SQLite tests."`
- **What you get:** SQLite migration with `CHECK` / foreign keys / partial unique indexes, hardened auth/session/cache guards, and a shared `createTestD1()` harness running real `BEGIN / COMMIT / ROLLBACK` transactions.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/cloudflare-edge-fullstack/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/cloudflare-edge-fullstack/
```

Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill cloudflare-edge-fullstack
```

Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\cloudflare-edge-fullstack" "$env:USERPROFILE\.gemini\config\skills\cloudflare-edge-fullstack"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/cloudflare-edge-fullstack/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Core standards, security invariants, and 3-phase progressive-disclosure workflow |
| `references/auth-privacy-and-edge-cache.md` | Blind identity email normalization, hashed CSPRNG D1 sessions, CSRF/CSP, fail-closed secret helper, config allowlisting, dev-login guards, and Edge Cache safety |
| `references/database-integrations-and-triage.md` | Partial unique indexes, atomic state guards, hardened webhooks, magic-bytes & signed media lifecycle, pure Web Crypto Web Push, and anti-oracle controls |
| `references/durable-objects-and-alarms.md` | Per-tenant SQLite DO partitioning, multi-step alarms, Cron-to-DO namespace safety, subrequest budget guards, manual redirects, and `stdin` secret uploads |
| `references/testing-and-anti-patterns.md` | Shared `node:sqlite` D1 testing strategy, header/config parity tests, and monolith/drift anti-patterns |
| `assets/d1-test-harness.ts` | Ready-to-copy `createTestD1()` helper loading `migrations/*.sql` dynamically with real SQLite transactions |
