# Repository Mapping & Zoom-Level Budgeting

## 1. Sample the Real Repo (Ignore Noise)

Before designing the diagram, collect ground truth while skipping bloated directories:
- **Ignore:** `node_modules/`, `.git/`, `dist/`, `build/`, `.next/`, `.astro/`, `.wrangler/`, `coverage/`, `__pycache__/`, `venv/`, `.venv/`, `target/`, `vendor/`, lockfiles, binary media, and minified assets.
- **Inspect first (high signal):**
  1. Root manifest & config: `package.json`, `pnpm-workspace.yaml`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `composer.json`, `wrangler.jsonc`, `Dockerfile`, `docker-compose.yml`.
  2. Documentation: `README.md`, `DESIGN.md`, `docs/` index.
  3. Entrypoints: `src/index.*`, `app/layout.*`, `worker/index.ts`, `main.py`, `cmd/server/main.go`.
  4. Routing & controllers: `src/pages/`, `src/app/`, `routes/`, `controllers/`, `api/`.
  5. Data layer: `schema.*`, `prisma/schema.prisma`, `migrations/`, `models/`, `db/`.
  6. External clients & background jobs: `lib/`, `services/`, `integrations/`, `jobs/`, `workers/`, `.github/workflows/`.

Confirm the actual default branch (`main` vs `master`) and remote URL (`git remote get-url origin`) before constructing GitHub `click` links.

## 2. Draft the Mental Model Before Drawing

Write two concise artifacts first (think like GitDiagram's intermediate reasoning steps):

### A. Architecture Summary (5-10 lines)
- **System type:** (e.g., Single-Origin Edge Fullstack, Modular Monolith API, CLI Pipeline, Monorepo)
- **Primary layers:** (e.g., Client UI -> Middleware -> Domain Routes -> Database -> External Integrations)
- **Core data flow:** (1-2 sentences tracing the main user journey from click to persistence)
- **Async / Ops paths:** (cron, queues, webhooks, CI/CD)

### B. Component-to-Path Mapping Table

Verify **every path exists** on disk before building Mermaid nodes:

| Node ID | Layer | Label | Real Repo Path(s) | Role |
| :--- | :--- | :--- | :--- | :--- |
| `web_ui` | Client | Astro Pages & React Portals | `src/pages`, `src/components` | Static shell + interactive islands |
| `api_gateway` | Backend | Hono Router & Middleware | `worker/index.ts`, `worker/middleware` | Security headers, CSRF, routing |
| `db_layer` | Data | D1 SQLite + Drizzle ORM | `worker/db/schema.ts`, `migrations` | Persistent relational storage |

*Bonus:* This exact table becomes the accessible, always-clickable fallback right beneath the Mermaid diagram in GitHub READMEs!

## 3. Zoom-Level Budgeting (Keep Every View Crisp)

Never dump every file of a repo into a single chart. Split by zoom level:

| Zoom | Purpose | Target Nodes | Subgraphs | Best Mermaid Type |
| :--- | :--- | :--- | :--- | :--- |
| **L1: System Overview** *(default)* | Onboard in 30 seconds; mirror GitDiagram's repo map | **10-22 nodes** | **3-5 layers** | `flowchart TB` or `flowchart LR` |
| **L2: Module / Flow Deep-Dive** | Explain one rich feature (OAuth login, webhook, upload, triage) | **6-14 nodes** / participants | 0-3 | `sequenceDiagram` or `flowchart LR` |
| **L3: Data & State** | Understand schema relations or lifecycle statuses | **5-18 entities / states** | 0 | `erDiagram` or `stateDiagram-v2` |

### Grouping Rules for L1
- **Collapse sibling utilities:** group `crypto.ts`, `cookies.ts`, `sessions.ts` into one `auth_helpers` node unless the diagram is specifically about authentication.
- **Separate external SaaS into one right-hand/bottom subgraph:** (`External Services`: OAuth, CDN/Storage, Payments, Notifications, Scrapers).
- **Show shared contracts cleanly:** if `shared/` connects both Frontend and Backend, put it in a slim `Shared Contracts` group or connect with subtle dashed arrows (`-.->`) labeled `"Zod / Types"` so the flow stays untangled.
- **Keep CI/CD & companion apps subtle or tabbed:** put `.github/workflows`, `video/`, or `docs/` in a compact `Tooling & Sub-projects` subgraph (or a separate tab in the HTML explorer) rather than mixing them into runtime request arrows.

## 4. Monorepo Strategy

For multi-package monorepos (`apps/*`, `packages/*`):
1. Make **L1** show apps, shared packages, infra, and dependency edges (`apps/web --> packages/ui`).
2. Add one **L2** view per major app (`apps/api`, `apps/worker`) in the interactive HTML tabs.
3. Avoid pointing arrows across 40 internal files between packages; link through each package's public entrypoint.

## 5. Pre-Emit Path Verification

Before finalizing any diagram with `click` links or `paths` metadata:
- Run a quick directory/existence check (e.g., `Test-Path` in PowerShell or `test -e` in bash) on every referenced file or folder.
- Use `/blob/<branch>/` for files and `/tree/<branch>/` for directories on GitHub URLs (never mix them up!).
- Strip credentials or tokens from remote URLs (`https://user:token@github.com/...` -> `https://github.com/...`).
