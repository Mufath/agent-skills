# agent-skills

<p align="center">
  <img src="./assets/previews/hero-banner.svg" alt="Mufath agent-skills hero showcase" width="100%" />
</p>

<p>
  <strong>English</strong> · <a href="./README.id.md">Bahasa Indonesia</a>
</p>

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Compatible-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-0F172A" alt="Agent Compatibility" />
  <img src="https://img.shields.io/badge/Pattern-Progressive%20Disclosure-10B981" alt="Progressive Disclosure" />
  <a href="https://github.com/Mufath/agent-skills/actions/workflows/ci.yml"><img src="https://github.com/Mufath/agent-skills/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
  <a href="https://mufath.github.io/agent-skills/architecture-diagram.html"><img src="https://img.shields.io/badge/Live%20Demo-Interactive%20Diagram-2563EB" alt="Live Demo: Interactive Diagram" /></a>
</p>

A curated collection of modular, production-tested AI agent skills for **Google Antigravity** (and compatible Agent Skills workflows such as **Claude Code** and **Codex**).

Each skill lives in its own isolated subfolder under `skills/<skill-name>/` and follows **progressive disclosure**: only its short `name` and `description` are exposed until a task explicitly needs it, so installing multiple skills does not waste context tokens on unrelated work.

<p align="center">
  <img src="./assets/previews/skills-ecosystem-preview.svg" alt="18 skills across 4 domains with progressive disclosure" width="100%" />
</p>

<p align="center">
  <img src="./assets/previews/ui-directions-showcase.svg" alt="5 living visual directions from living-ui-craft" width="100%" />
</p>

---

## Skills Catalog

| Skill | Focus | Summary |
| :--- | :--- | :--- |
| [`living-ui-craft`](./skills/living-ui-craft/SKILL.md) | UI/UX Design, Motion & Anti-Slop | End-to-end UI/UX workflow with `PRODUCT.md` + `DESIGN.md` templates, 10 steering modes (`bolder`, `quieter`, `distill`, `harden`, `clarify`, `polish`), 5 living visual recipes, CSS/TSX starter kits, a zero-LLM static anti-slop scanner, and desktop/mobile localhost QA. |
| [`context-grounding`](./skills/context-grounding/SKILL.md) | Request Grounding & Briefs | Domain-agnostic micro-skill turning broad or vague requests into grounded briefs: reads workspace facts first, asks at most 3 decisive questions with defaults, defines non-goals/done-when, and persists truth in `CONTEXT.md`. |
| [`engineering-discipline`](./skills/engineering-discipline/SKILL.md) | YAGNI, TDD & Lean Delivery | Cross-stack engineering discipline: 6-rung complexity ladder (skip/reuse/stdlib before dependencies while protecting auth & data safety), pre-code scoping, Red-Green-Refactor slices, and an anti-rationalization table. |
| [`skill-distiller`](./skills/skill-distiller/SKILL.md) | Project-to-Skill Distillation | Meta-skill to extract universal, leak-free lessons from finished projects into existing skill patches or new tested skills: decision rubric (`Patch` vs `New` vs `Skip`), trigger disambiguation, and `check-skill-leaks.mjs` scanner (`--deny-terms`, local paths, secrets, em-dashes). |
| [`launch-video-studio`](./skills/launch-video-studio/SKILL.md) | Launch Videos & Social Media Kits | End-to-end production workflow for 40–60s product and brand launch videos (plus cohesive `4:5` carousels, `9:16` Reel covers, and seamless Story loops) using Remotion and Python DSP audio synthesis grounded in real product UI. |
| [`motion-craft`](./skills/motion-craft/SKILL.md) | Multi-Archetype Motion Graphics | Engine-agnostic direction and kinetic craft system across 8 curated archetypes (UI morphs, brand-flip ads, restrained editorial, 60fps lyric/AMV/pop edits, 3D OS camera worlds, stage LED bumpers including `2:1` palindrome curtains, procedural design-system films, and real-footage hybrid edits) plus bonus paper-collage B-roll. Works with HyperFrames, Remotion, Motion Canvas, Revideo, Manim, GSAP/Playwright, Blender `bpy`, FFmpeg+Python, and AE ExtendScript. |
| [`repo-diagram`](./skills/repo-diagram/SKILL.md) | Interactive Codebase Diagrams | GitDiagram-style clickable architecture diagrams from any codebase or system spec: verified node-to-path mapping, fail-closed `validate-diagram.mjs` JSON-IR validator, L1/L2/L3 zoom budgeting, strict Mermaid syntax safety, and an Apple-clean ELK pan/zoom HTML explorer with search, inspector drawer, dark mode, and SVG/PNG/PDF export. |
| [`apsi-srs-craft`](./skills/apsi-srs-craft/SKILL.md) | Formal APSI & SRS/BRD Reports | Publication-ready Information Systems Analysis & Design (APSI) and SRS/BRD documentation using Quarto Book (`.qmd` to `.docx`/`.pdf`), locked SSOT Registry traceability, `[AS-BUILT]` vs `[PLANNED PATCH]` audits, RTM matrices, and strict monochrome OMG UML 2.5 / BPMN 2.0 Draw.io diagrams. |
| [`github-craft`](./skills/github-craft/SKILL.md) | GitHub Hygiene, Guardrails & CI | End-to-end GitHub professionalism workflow: repo metadata, zero-em-dash bilingual READMEs, `.gitignore`/secret hygiene, Conventional Commits, hardened green-only CI/CD workflows, `/careful` & `/freeze` safety guardrails, and automated PowerShell repo/profile audits. |
| [`backend-architecture`](./skills/backend-architecture/SKILL.md) | Backend Design & Architecture | Comprehensive, framework-agnostic backend architecture system across 7 references and 3 templates: risk-scoped tiers (MVP to modular monolith to async workers), stack/DB selection, state machines, API contracts, webhooks, OWASP API security, queues/outbox, observability, and anti-pattern checklists. |
| [`llm-app-integration`](./skills/llm-app-integration/SKILL.md) | LLM Pipelines & Bot Guardrails | Universal patterns for integrating LLMs into apps and chat bots (any provider or channel): layered rate-limit/validation/shield pipeline, swappable mock-to-LLM contracts, strict runtime JSON validation, grounded prompts, ambiguity-aware entity matching, bounded retries, and dev polling vs webhook prod hygiene. |
| [`business-ops-erp`](./skills/business-ops-erp/SKILL.md) | Business Ops, Ledger & ERP | Universal, stack- and region-agnostic patterns for POS, inventory, procurement, billing, and mini-ERP apps: append-only movement ledgers, canonical state machines, tenant-scoped atomic updates, cash-reserve/MOQ reorder math, staged CSV/XLSX imports, and tested pure invariants. |
| [`cloudflare-edge-fullstack`](./skills/cloudflare-edge-fullstack/SKILL.md) | Edge Backend, Security & D1 | Risk-scoped (Tier 1 MVP to Tier 3 high-trust) architecture for single-origin Cloudflare Workers, Hono, D1 (Drizzle ORM), and static frontends: opt-in blind-identity auth, hashed sessions, Edge Cache safety, SQLite constraints, defensive webhooks/uploads/Web Push, and shared `node:sqlite` D1 testing. |
| [`interactive-story-web`](./skills/interactive-story-web/SKILL.md) | Interactive Web Stories & Recaps | Mobile-first, fullscreen interactive web recaps ("Wrapped" style): chapter pacing, anti-skip reveals, deterministic `Mulberry32` minigames, gesture-gated audio with SFX auto-ducking, GPU-compositor backdrops, offline avatars, and privacy-safe Canvas share cards. |
| [`interactive-sim-game`](./skills/interactive-sim-game/SKILL.md) | Interactive Sims & Serious Games | Universal architecture for browser simulations and serious games (triage queues, dispatch, clinic trainers, logistics, edutainment): decoupled pure engine, canonical catalogs, structured rule checks, reservation-aware stock, escalating event directors, cross-page timers, and printable evaluation reports. |
| [`geospatial-web-map`](./skills/geospatial-web-map/SKILL.md) | Interactive Web Maps & GeoJSON | Engineering and UX workflow for MapLibre GL, Leaflet, OSM, GeoJSON, and H3 maps: strict `[lng, lat]` contract, `validate-geojson.mjs` integrity and U-turn spike checker, OSM centerline vs routing rules, dual-theme basemaps, anti-overlap pins, and WebGL `ErrorBoundary` resilience. |
| [`spatial-360-twin`](./skills/spatial-360-twin/SKILL.md) | 360° Tours & Indoor Digital Twins | Universal workflow for interactive 360-degree panoramic tours, indoor floor-plan directories, multi-floor wayfinding graphs, and WebGL 3D dollhouse viewers: single WebGL context, sRGB/`NoToneMapping`, progressive 3-tier loading, true `LruCache`, shared `north_offset` calibration, Dijkstra routing, and graph/asset validation. |
| [`realtime-auction-queue`](./skills/realtime-auction-queue/SKILL.md) | Live Auctions, Rankings & Queues | Universal architecture and pure invariants for live leaderboards, timed auctions, ticketing drops, and priority queues: SSOT event/status constants, atomic bid/audit transactions, capped soft-close anti-sniping, first-mover tie-breaking, server-side masking, signed webhooks, and formula-safe CSV/queue exports. |

---

## Sample Outputs & Previews

<p align="center">
  <img src="./assets/previews/sample-outputs-showcase.svg" alt="Living bento preview of real and runnable outputs across all skills" width="100%" />
</p>

Judge what these skills produce before installing. Below are real script executions, interactive demos, and clearly labeled **illustrative samples**:

| Skill | Artifact / Check | Direct Links |
| :--- | :--- | :--- |
| `repo-diagram` | Apple-clean ELK explorer + JSON-IR validator | [Live Demo](https://mufath.github.io/agent-skills/architecture-diagram.html) · [Validator](./skills/repo-diagram/scripts/validate-diagram.mjs) |
| `living-ui-craft` | Before vs After demo + `anti-slop-scan.mjs` | [Live Demo](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html) · [Scanner](./skills/living-ui-craft/scripts/anti-slop-scan.mjs) · [`PRODUCT.md`](./skills/living-ui-craft/assets/PRODUCT-TEMPLATE.md) |
| `engineering-discipline` | 6-rung YAGNI ladder + TDD & anti-rationalization | [Ladder](./skills/engineering-discipline/references/complexity-ladder.md) · [TDD & Table](./skills/engineering-discipline/references/anti-rationalization-and-tdd.md) |
| `github-craft` | Real `audit-github-repo.ps1` + safety guardrails | [Raw log](./skills/github-craft/examples/sample-audit-output.txt) · [Guardrails](./skills/github-craft/references/safety-guardrails-and-hooks.md) |
| `backend-architecture` | Illustrative Order Service sample pack | [Blueprint](./skills/backend-architecture/examples/sample-architecture-blueprint.md) · [ADR-001](./skills/backend-architecture/examples/sample-adr-001-outbox.md) · [API Contract](./skills/backend-architecture/examples/sample-api-contract.md) |
| `cloudflare-edge-fullstack` | Runnable `node:sqlite` D1 constraint test | [Migration](./skills/cloudflare-edge-fullstack/examples/migrations/0001_init.sql) · [Test](./skills/cloudflare-edge-fullstack/examples/sample-d1.test.mjs) |
| `apsi-srs-craft` | Monochrome BPMN 2.0 + SSOT/RTM sample | [SSOT & RTM](./skills/apsi-srs-craft/examples/sample-ssot-and-rtm.md) · [BPMN SVG](./skills/apsi-srs-craft/examples/sample-bpmn-monochrome.svg) |
| `interactive-story-web` | Playable 4-chapter story + Canvas PNG | [Live Demo](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html) · [Audio](./skills/interactive-story-web/assets/story-audio.ts) |
| `motion-craft` | Live easing curves + 112 CC0 SFX rack | [Live Demo](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html) · [SFX](./skills/motion-craft/assets/audio/) |
| `launch-video-studio` | Interactive 45s launch storyboard | [Live Demo](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html) · [Primitives](./skills/launch-video-studio/assets/StudioPrimitives.tsx) |
| `geospatial-web-map` | GeoJSON & U-turn spike validator | [Validator](./skills/geospatial-web-map/scripts/validate-geojson.mjs) · [Tests](./skills/geospatial-web-map/scripts/validate-geojson.test.mjs) |
| `spatial-360-twin` | Angle math, true LRU & spatial graph gate | [Math](./skills/spatial-360-twin/scripts/spatial-math.mjs) · [Validator](./skills/spatial-360-twin/scripts/validate-spatial-graph.mjs) |
| `business-ops-erp` | Ledger, ROP & cash-reserve invariants | [Helpers](./skills/business-ops-erp/scripts/erp-invariants.mjs) · [Tests](./skills/business-ops-erp/scripts/erp-invariants.test.mjs) |
| `interactive-sim-game` | Pure sim engine, rules & scoring helpers | [Helpers](./skills/interactive-sim-game/scripts/sim-engine.mjs) · [Tests](./skills/interactive-sim-game/scripts/sim-engine.test.mjs) |
| `llm-app-integration` | LLM JSON validation, matching & retry guards | [Helpers](./skills/llm-app-integration/scripts/llm-guards.mjs) · [Tests](./skills/llm-app-integration/scripts/llm-guards.test.mjs) |
| `realtime-auction-queue` | Soft-close, ranking, masking & CSV safety | [Helpers](./skills/realtime-auction-queue/scripts/auction-queue.mjs) · [Tests](./skills/realtime-auction-queue/scripts/auction-queue.test.mjs) |
| `context-grounding` | Clarification protocol + `CONTEXT.md` brief starter | [Protocol](./skills/context-grounding/references/clarification-and-brief-protocol.md) · [`CONTEXT.md`](./skills/context-grounding/assets/CONTEXT-BRIEF-TEMPLATE.md) |
| `skill-distiller` | Leak & hygiene scanner + distillation rubric | [Scanner](./skills/skill-distiller/scripts/check-skill-leaks.mjs) · [Tests](./skills/skill-distiller/scripts/check-skill-leaks.test.mjs) |

All **18/18 skills** ship with verifiable scripts, runnable samples, starter assets, golden prompt evals (`evals/golden-prompts.json`), or live browser demos hosted on GitHub Pages.

---

## Repository Structure

```text
agent-skills/
├── README.md
├── README.id.md
├── LICENSE
├── assets/
│   └── previews/              # Vector hero, ecosystem & UI direction previews
└── skills/
    ├── apsi-srs-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── backend-architecture/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── business-ops-erp/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── scripts/
    ├── cloudflare-edge-fullstack/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── context-grounding/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── engineering-discipline/
    │   ├── SKILL.md
    │   ├── README.md
    │   └── references/
    ├── geospatial-web-map/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── scripts/
    ├── github-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── interactive-sim-game/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── scripts/
    ├── interactive-story-web/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── launch-video-studio/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── living-ui-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── llm-app-integration/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── scripts/
    ├── motion-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── realtime-auction-queue/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── scripts/
    ├── repo-diagram/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── skill-distiller/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── scripts/
    └── spatial-360-twin/
        ├── SKILL.md
        ├── README.md
        ├── references/
        └── scripts/
```

---

## Architecture

`agent-skills` is organized as a modular **progressive disclosure** registry: at session start an AI agent indexes only the short `name` and `description` from each `SKILL.md` frontmatter, loading the full workflow, domain `references/`, reusable `assets/`, and optional `scripts/` only when a task matches that skill.

Try the live [Interactive Architecture Explorer](https://mufath.github.io/agent-skills/architecture-diagram.html) directly in your browser (or open [`./docs/architecture-diagram.html`](./docs/architecture-diagram.html) locally) for pan/zoom, live node search, **L1/L2/L3** views (Overview, Progressive Disclosure sequence, Skill Anatomy), Light/Dark mode, and **SVG/PNG/PDF** export.

### Interactive Output Previews (`repo-diagram`)

<p align="center">
  <a href="https://mufath.github.io/agent-skills/architecture-diagram.html">
    <img src="./assets/previews/interactive-explorer-preview.svg" alt="Apple-clean Light Frost and Dark Slate preview of the interactive repo-diagram explorer" width="100%" />
  </a>
</p>

```mermaid
flowchart TB
  actor_dev(("Developer"))
  actor_agent(("AI Agent"))

  subgraph layer_entry ["Entry & Discovery"]
    npx_cli["Installer & Docs (README.md)"]
    skill_index["SKILL.md Index (skills/)"]
  end

  subgraph layer_domains ["5 Skill Domains (18 Skills)"]
    dom_ui["UI, Story & Sim (3)"]
    dom_spatial["Maps & 3D Twins (2)"]
    dom_motion["Motion & Video (2)"]
    dom_backend["Backend, AI & Ops (5)"]
    dom_meta["Meta, Docs & Git (6)"]
  end

  subgraph layer_resources ["On-Demand Skill Layers"]
    res_refs["References (18/18)"]
    res_assets["Assets & Kits (10/18)"]
    res_scripts["Validators & Tests (12/18)"]
  end

  ext_runtimes["Global / Project Skills Dir"]
  ext_outputs["CI, Evals & Artifacts"]

  actor_dev -->|"Installs"| npx_cli
  actor_agent -->|"Scans metadata"| skill_index
  npx_cli -->|"Copies folders"| ext_runtimes
  ext_runtimes -.->|"Exposes index"| skill_index

  skill_index --> dom_ui
  skill_index --> dom_spatial
  skill_index --> dom_motion
  skill_index --> dom_backend
  skill_index --> dom_meta

  dom_ui -.->|"On-demand"| res_refs
  dom_ui -.->|"Starters"| res_assets
  dom_ui -->|"Scans & tests"| res_scripts
  dom_spatial -.->|"On-demand"| res_refs
  dom_spatial -->|"Geo/graph gate"| res_scripts
  dom_motion -.->|"On-demand"| res_refs
  dom_motion -.->|"SFX & kits"| res_assets
  dom_motion -->|"DSP / analyzer"| res_scripts
  dom_backend -.->|"On-demand"| res_refs
  dom_backend -.->|"Templates"| res_assets
  dom_backend -->|"Domain tests"| res_scripts
  dom_meta -.->|"On-demand"| res_refs
  dom_meta -.->|"Templates"| res_assets
  dom_meta -->|"Audits & leaks"| res_scripts

  res_refs -->|"Guides task"| ext_outputs
  res_assets -->|"Templates output"| ext_outputs
  res_scripts -->|"Blocks defects"| ext_outputs

  class actor_dev,actor_agent client
  class npx_cli,skill_index,res_scripts infra
  class dom_ui,dom_spatial,dom_motion,dom_backend,dom_meta backend
  class res_refs,res_assets data
  class ext_runtimes,ext_outputs external

  classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0C4A6E
  classDef backend fill:#E0E7FF,stroke:#4F46E5,stroke-width:1.5px,color:#1E1B4B
  classDef data fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px,color:#14532D
  classDef external fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F
  classDef security fill:#FFE4E6,stroke:#E11D48,stroke-width:1.5px,color:#881337
  classDef infra fill:#F1F5F9,stroke:#475569,stroke-width:1.5px,color:#0F172A

  click npx_cli "https://github.com/Mufath/agent-skills/blob/main/README.md" "Open installer docs"
  click skill_index "https://github.com/Mufath/agent-skills/tree/main/skills" "Open skills directory"
  click dom_ui "https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md" "Explore UI, Story & Sim"
  click dom_spatial "https://github.com/Mufath/agent-skills/blob/main/skills/geospatial-web-map/SKILL.md" "Explore Maps & 3D Twins"
  click dom_motion "https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md" "Explore Motion & Video"
  click dom_backend "https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md" "Explore Backend, AI & Ops"
  click dom_meta "https://github.com/Mufath/agent-skills/blob/main/skills/skill-distiller/SKILL.md" "Explore Meta, Docs & Git"
  click res_refs "https://github.com/Mufath/agent-skills/tree/main/skills/skill-distiller/references" "Browse references example"
  click res_assets "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets" "Browse assets example"
  click res_scripts "https://github.com/Mufath/agent-skills/tree/main/skills/skill-distiller/scripts" "Browse scripts example"
  click ext_runtimes "https://github.com/Mufath/agent-skills/blob/main/README.md" "View installation targets"
  click ext_outputs "https://github.com/Mufath/agent-skills/blob/main/.github/workflows/ci.yml" "View CI & evals"
```

| Component | Layer | Repository Path(s) | Role |
| :--- | :--- | :--- | :--- |
| Installer & Docs | Infra | [`README.md`](https://github.com/Mufath/agent-skills/blob/main/README.md), [`README.id.md`](https://github.com/Mufath/agent-skills/blob/main/README.id.md), [`LICENSE`](https://github.com/Mufath/agent-skills/blob/main/LICENSE) | Bilingual setup instructions (`npx skills` and manual copy) |
| SKILL.md Index | Infra | [`skills/`](https://github.com/Mufath/agent-skills/tree/main/skills) | Root container for all 18 isolated skill directories |
| UI, Story & Sim (3) | Backend | [`living-ui-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md), [`interactive-story-web`](https://github.com/Mufath/agent-skills/blob/main/skills/interactive-story-web/SKILL.md), [`interactive-sim-game`](https://github.com/Mufath/agent-skills/blob/main/skills/interactive-sim-game/SKILL.md) | Interface craft, mobile Wrapped recaps, and decoupled browser simulation games |
| Maps & 3D Twins (2) | Backend | [`geospatial-web-map`](https://github.com/Mufath/agent-skills/blob/main/skills/geospatial-web-map/SKILL.md), [`spatial-360-twin`](https://github.com/Mufath/agent-skills/blob/main/skills/spatial-360-twin/SKILL.md) | Outdoor MapLibre/GeoJSON maps and indoor 360 panoramic/dollhouse digital twins |
| Motion & Video (2) | Backend | [`motion-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md), [`launch-video-studio`](https://github.com/Mufath/agent-skills/blob/main/skills/launch-video-studio/SKILL.md) | Engine-agnostic motion archetypes, 112 CC0 SFX, and Remotion launch videos |
| Backend, AI & Ops (5) | Backend | [`backend-architecture`](https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md), [`llm-app-integration`](https://github.com/Mufath/agent-skills/blob/main/skills/llm-app-integration/SKILL.md), [`business-ops-erp`](https://github.com/Mufath/agent-skills/blob/main/skills/business-ops-erp/SKILL.md), [`realtime-auction-queue`](https://github.com/Mufath/agent-skills/blob/main/skills/realtime-auction-queue/SKILL.md), [`cloudflare-edge-fullstack`](https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md) | Backend blueprints, LLM/bot guardrails, ERP ledgers, live queues/auctions, and Cloudflare Workers/D1/DO |
| Meta, Docs & Git (6) | Backend | [`context-grounding`](https://github.com/Mufath/agent-skills/blob/main/skills/context-grounding/SKILL.md), [`engineering-discipline`](https://github.com/Mufath/agent-skills/blob/main/skills/engineering-discipline/SKILL.md), [`skill-distiller`](https://github.com/Mufath/agent-skills/blob/main/skills/skill-distiller/SKILL.md), [`repo-diagram`](https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md), [`apsi-srs-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md), [`github-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md) | Context grounding/briefs, YAGNI/TDD discipline, skill extraction/leak scanning, ELK diagrams, Quarto/UML specs, and GitHub CI/hygiene |
| References Layer | Data | `skills/*/references/` | On-demand domain checklists and rules across all **18/18** skills |
| Templates & Assets Layer | Data | `skills/*/assets/` | Reusable starters, `CONTEXT.md`/`PRODUCT.md`/`DESIGN.md`, tokens, and HTML/Markdown kits (**10/18** skills) |
| Validators & Scripts Layer | Infra | [`scripts/verify-repo.mjs`](https://github.com/Mufath/agent-skills/blob/main/scripts/verify-repo.mjs), `skills/*/scripts/` | Zero-dependency Node.js, PowerShell, and Python checks/helpers auto-discovered by CI (**12/18** skills) |

---

## Installation

You can install **a single skill** or **all skills** into your global Antigravity skills folder (`~/.gemini/config/skills/`) or into a specific project (`.agents/skills/`).

> **Repository size note:** The 17 code, UI, docs, and architecture skills total **`~0.66 MB`**. The bundled `motion-craft` CC0 audio pack (112 WAV/MP3 SFX files powering the live browser explorer) accounts for **`~10.29 MB`** (`~10.96 MB` total). For a minimal clone without media assets, use `npx skills add Mufath/agent-skills --skill <name>` or `git clone --depth 1 --filter=blob:none --sparse https://github.com/Mufath/agent-skills.git`.

See [`docs/testing-and-evals.md`](./docs/testing-and-evals.md) for the step-by-step guide to testing in **Claude Code** / **OpenAI Codex** and running periodic **live LLM trigger evals**.

### Verified Results (`2026-12-30`)

| Check | Result | Scope & Evidence |
| :--- | :--- | :--- |
| 3-OS CI (`ubuntu`, `windows`, `macos`) | Passing | `verify-repo`, `eval-triggers --strict`, unit tests, `validate-diagram --strict`, `anti-slop-scan` ([run `52800061731`](https://github.com/Mufath/agent-skills/actions/runs/52800061731)) |
| Deterministic Trigger Benchmark | `18/18` pos, `0/18` false | All 18 skills lexical disambiguation (`node scripts/eval-triggers.mjs --strict`) |
| Live LLM Trigger Eval (`gemini-3.5-flash-lite`) | `18/18` pos (`100%`), `0/18` false, `0` errors | 36 golden prompts via GitHub Actions with pacing + retry/backoff ([run `52799118170`](https://github.com/Mufath/agent-skills/actions/runs/52799118170)) |
| Cross-Agent Manual Smoke Tests | `6/6` passed (`0` misroutes) | Fresh isolated sessions: **Claude Code** (`context-grounding`, `realtime-auction-queue`, `spatial-360-twin`) and **OpenAI Codex** (`geospatial-web-map`, `business-ops-erp`, `llm-app-integration`). Remaining 12 skills are covered by CI + LLM evals, not yet manually smoke-tested end-to-end in Claude/Codex. |

### Option 1: Install via `npx skills` (Single Skill or All)

Install only one skill:
```bash
npx skills add Mufath/agent-skills --skill living-ui-craft
```

Install all skills in this repository:
```bash
npx skills add Mufath/agent-skills
```

### Option 2: Manual Install for Antigravity (Windows PowerShell)

Clone the repository once, then copy either a single skill or all skills into `~/.gemini/config/skills/`:

```powershell
git clone https://github.com/Mufath/agent-skills.git

# Install a single skill (example: living-ui-craft)
Copy-Item -Recurse -Force ".\agent-skills\skills\living-ui-craft" "$env:USERPROFILE\.gemini\config\skills\living-ui-craft"

# Or install all skills
Copy-Item -Recurse -Force ".\agent-skills\skills\*" "$env:USERPROFILE\.gemini\config\skills\"
```

### Option 3: Manual Install (macOS / Linux)

```bash
git clone https://github.com/Mufath/agent-skills.git

# Install a single skill (example: living-ui-craft)
cp -R ./agent-skills/skills/living-ui-craft ~/.gemini/config/skills/

# Or install all skills
cp -R ./agent-skills/skills/* ~/.gemini/config/skills/
```

### Option 4: Project-Scoped (`.agents/skills/`)

To version-control a skill inside a team repository, copy the desired folder from `skills/<skill-name>/` into `<project-root>/.agents/skills/<skill-name>/`.

---

## Token Efficiency (Progressive Disclosure)

Installing the entire collection will **not** slow down or bloat unrelated sessions:
1. Only the `name` and `description` from each `SKILL.md` frontmatter are indexed at session start.
2. Full instructions (`SKILL.md`) are loaded only when the current task matches that specific skill.
3. Deep checklists and templates inside `references/` and `assets/` are read on demand only during the relevant workflow phase.

---

## License

Licensed under the [MIT License](./LICENSE).
