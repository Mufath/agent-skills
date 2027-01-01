---
name: repo-diagram
description: >-
  Generate GitDiagram-style interactive, clickable architecture diagrams from any codebase or system
  spec using Mermaid.js and a standalone pan/zoom HTML explorer. Supports both internal engineering
  maps and public-safe showcase diagrams with tech stack summaries. Use whenever asked to visualize
  a repository, create a GitDiagram, map codebase architecture, draw system/sequence/ERD/state
  diagrams, embed clickable architecture maps in READMEs, share public/portfolio architecture posts,
  or build an interactive diagram viewer.
---

# Repo Diagram

Turn any codebase, folder, or system specification into a **verified, readable, clickable architecture diagram** inspired by **GitDiagram** (`gitdiagram.com`), exported either as GitHub-ready Mermaid Markdown, a standalone interactive pan/zoom HTML explorer, or both.

## Hard Invariants (Never Cut)

1. **Code truth over guesses.** Inspect the real repository tree, manifests (`package.json`, `wrangler.jsonc`, `pyproject.toml`, `go.mod`, etc.), entrypoints, routes, DB schemas, external SDKs, and README before drawing a single node. Never invent ghost services, misplace helpers inside `Storage`, or draw wrong cross-module arrows (e.g., verify which route actually sends notifications or writes subscriptions). State uninspected boundaries explicitly (e.g., third-party SaaS internals or unread packages) rather than implying full verification.
2. **Every node maps to real files (visible right on the diagram).** Maintain an explicit `nodeId -> real repo path` table and confirm every path exists on disk before rendering (or redact intentionally in `audience: "public"` mode). Show the **key filename or folder right inside each concise node label** in internal mode (e.g., `"Admin API (admin.ts)"`). For GitHub repos, link nodes to exact `blob/<branch>/<path>` or `tree/<branch>/<dir>` URLs.
3. **Strict Mermaid syntax and HTML security safety.** Always quote labels containing special characters, avoid reserved node IDs (`end`, `graph`, `class`, `style`, `subgraph`, `default`, `click`), avoid raw HTML tags for renderer portability, and keep Mermaid at `securityLevel: 'strict'` in standalone HTML explorers with click handlers wired safely in JavaScript.

## Default Heuristics (Override With Evidence)

These defaults keep architecture maps crisp and readable. Follow the Override Protocol in `engineering-discipline` when a different layout, renderer, node count, or palette communicates the system more clearly (name the heuristic and give 1 line of evidence).

1. **Architecture summary first, story-first diagram second.** Write a short structured mental model before generating Mermaid code. In **Overview (`L1`)**, default to vertical top-down flow (`flowchart TB`) from **real human actors** through portals, API/middleware, domain logic, data stores, and real **external services / output channels** (label manual channels explicitly, e.g., `"manual copy"`). Override direction (`flowchart LR`, C4, or another layout) when the topology reads better that way.
2. **Stay readable with zoom levels.** Target **12-22 nodes across 3-5 focused groups** for `L1` Overview diagrams, moving deep sequences or schemas into `L2`/`L3` views. Include real high-signal subsystems (webhooks + inbound source, scheduled crons, caches, verification gates) even if `L1` slightly exceeds the target range.
3. **Accessible semantic color hierarchy & dual readiness.** Default to high-contrast, colorblind-friendly `classDef` fills (Sky = Client/Actors, Blue = API/Core, Emerald = Data/Storage, Amber = External, Rose = Security/Middleware, Slate = Jobs/Shared/Infra) and short edge labels (`<= 4` words). In Markdown/README files, prefer native `mermaid` blocks paired with a clickable **Component-to-Path table**; switch to committed SVG/other renderers (e.g., D2/ELK alternatives) if the target platform renders them better.

---

## Workflow

### Phase 1: Repository Discovery & Component Mapping
Read [references/repo-mapping-and-zoom-levels.md](./references/repo-mapping-and-zoom-levels.md):
1. **Confirm audience first if unspecified:** Ask briefly whether the diagram is for **internal engineering** (exact filenames, paths, headers, schedules) or **public showcase** (`audience: "public"` with redacted internals and a friendly `techStack` summary; never add a client-side toggle inside one shared HTML file). If the user already stated the destination (e.g., private README/PR review vs IG/portfolio/public post), proceed without asking.
2. List the directory tree while ignoring noise (`node_modules`, `dist`, `.git`, build caches, lockfiles).
3. Read key manifests, entrypoint files, routes/controllers, schema/migrations, external integration helpers, and CI workflows.
4. Pick the right view(s) for the request:
   - **L1 System Overview (`flowchart TB` or `LR`)**: Default GitDiagram-style repo map (10-22 nodes, 3-5 subgraphs).
   - **L2 Deep-Dive Flow (`flowchart LR` or `sequenceDiagram`)**: One critical lifecycle (auth/OAuth, upload, webhook, moderation, queue).
   - **L3 Data / Lifecycle (`erDiagram` or `stateDiagram-v2`)**: Tables/relations or explicit entity status transitions.
5. Draft the **Architecture Summary** and **Component-to-Path Mapping Table**, verifying every path exists (or redacted node summaries + `techStack` for public mode).

### Phase 2: Mermaid Authoring & Semantic Styling
Read [references/mermaid-syntax-and-styling.md](./references/mermaid-syntax-and-styling.md):
- Choose clean, semantic `node_id` names (lowercase `snake_case`, zero reserved words).
- Organize layers logically (Clients/UI -> Middleware/API/Core -> Data/Storage -> External APIs -> Async/CI).
- Apply a matching semantic `classDef` palette (Light Paper or Dark Slate) and add a short inline legend when using 4+ colors.
- Attach `click` directives for GitHub/local targets AND double-check every label for quoting and syntax validity.

### Phase 3: Choose Output Format(s)
- **Markdown / README / Docs:** Emit the clean `mermaid` code block, concise architecture summary, and clickable Component-to-Path table right beneath it.
- **Public / Portfolio Showcase Mode (`audience: "public"`):** When the diagram will be shared externally (social media, blog, portfolio, public README of a private app), read [references/public-showcase-mode.md](./references/public-showcase-mode.md). Abstract filenames, specific auth headers, cron schedules, DB table counts, and exact patch versions; include a friendly `techStack` summary table/strip; and pass `--public --strict` to `validate-diagram.mjs`.
- **Interactive HTML Explorer (GitDiagram-like UX):** Copy [assets/interactive-diagram-template.html](./assets/interactive-diagram-template.html) (e.g., `docs/architecture-diagram.html`), populate the embedded `DIAGRAM_DATA` JSON following [assets/diagram-data.example.json](./assets/diagram-data.example.json), and keep `@mermaid-js/layout-elk` enabled for symmetrical 90-degree orthogonal `flowchart TB` routing (with automatic `dagre` fallback, explicit `viewBox`-derived SVG pixel sizing, `theme: 'base'` Light/Dark tokens, ER dark-row CSS overrides, crisp label pills, optional `techStack` bar for public exports, pan/zoom, live node search, click-to-inspect drawer, Copy Mermaid, and Export SVG/PNG/PDF).
- **Visual & Deterministic Verification (Fail-Closed):** Run the zero-dependency validator before handing off any JSON or HTML diagram (`node scripts/validate-diagram.mjs <diagram.json|explorer.html> --root .`, or add `--public --strict` for public showcase exports) to confirm valid schema, zero reserved Mermaid IDs, zero raw HTML tags, zero dangling edge references, concise edge labels, and every mapped repository path existing on disk (internal mode) or zero leaked internals + present `techStack` (public mode). Then open the HTML locally in a browser to confirm Mermaid renders with zero syntax errors, zero clipped labels, smooth pan/zoom, and working node clicks.

---

## Bundled Files

- [references/repo-mapping-and-zoom-levels.md](./references/repo-mapping-and-zoom-levels.md) - Repo sampling rules, Architecture Summary + Component-to-Path mapping table, L1/L2/L3 zoom budgeting, and monorepo guidance.
- [references/mermaid-syntax-and-styling.md](./references/mermaid-syntax-and-styling.md) - Strict syntax safety checklist, reserved keyword list, Light Paper & Dark Slate `classDef` palettes, clickable `click` rules, and `flowchart` / `sequenceDiagram` / `erDiagram` / `stateDiagram-v2` recipes.
- [references/json-ir-and-validation.md](./references/json-ir-and-validation.md) - Fail-closed JSON-IR workflow, validator checks, and PR diagram drift gate.
- [references/public-showcase-mode.md](./references/public-showcase-mode.md) - Public/portfolio redaction rules, friendly tech stack summary format, and `--public` validator usage.
- [scripts/validate-diagram.mjs](./scripts/validate-diagram.mjs) - Zero-dependency Node.js validator for `DIAGRAM_DATA` JSON or embedded HTML explorers (supports internal path checks and `--public` showcase leakage checks).
- [assets/interactive-diagram-template.html](./assets/interactive-diagram-template.html) - Self-contained, XSS-safe, zero-slop interactive Mermaid explorer (pan/zoom, search, multi-view tabs, click-to-inspect drawer, theme toggle, SVG/PNG/PDF export, copy Mermaid).
- [assets/diagram-data.example.json](./assets/diagram-data.example.json) - Example `DIAGRAM_DATA` schema powering the interactive HTML explorer.
