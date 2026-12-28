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

### Grouping & Story-Map Accuracy Rules for L1
- **Start with real actors, end with real destinations:** place human roles (`User`, `Admin`, `Moderator`) as rounded/circle nodes at the top of `flowchart TB`. Include final publication/output channels (even manual ones, explicitly labeled `"manual copy"` or `"manual review"`) so readers immediately grasp the product story.
- **Show concrete primary filenames on node labels:** write `"Messages API (messages.ts)"` or `"D1 Schema (schema.ts)"` instead of vague boxes like `"Core Module"`. Keep grouped boxes honest by listing their primary file or folder.
- **Never misplace helpers inside `Storage`:** keep crypto, upload-signing, notification-sender, and triage libraries out of the `Data / Storage` box. Group databases/persistent stores separately from `Libraries / Shared Rules` (e.g., `triage.ts`, `crypto.ts`, `cloudinary.ts`, `web-push.ts`).
- **Verify arrow direction and trigger ownership (no guessed edges):** check the real import/call site for every arrow before drawing it (e.g., which route writes subscriptions vs. which helper sends notifications; every route that triggers alerts; inbound sources for every webhook route).
- **Float external SaaS cleanly outside core code groups:** (`OAuth`, `Turnstile`, `CDN/Media`, `Webhooks Source`, `Scraper`, `Alert Sink`) so users can distinguish owned code from third-party dependencies at a glance.
- **Keep critical runtime subsystems visible:** include Edge Cache, Cron Triggers, and secondary public features when they materially change how the system runs (collapse minor sibling utilities instead of hiding whole features).
- **Show shared contracts cleanly:** connect `shared/` with subtle dashed arrows (`-.->`) labeled `"Zod / Types"` or `"Scores triage"`.
- **Keep CI/CD & companion apps subtle or tabbed:** put `.github/workflows`, `video/`, or `docs/` in a compact `Tooling & Sub-projects` subgraph (or separate tab) rather than mixing them into runtime request arrows.
- **Check `.gitignore` before README embedding:** when placing diagrams in `README.md` (and `README.id.md` if bilingual), prefer native `mermaid` blocks for instant GitHub rendering; if committing a `.svg`/`.png` file instead, confirm the target folder is not gitignored.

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
