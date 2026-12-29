# agent-skills

<p align="center">
  <img src="./assets/previews/hero-banner.svg" alt="Showcase hero Mufath agent-skills" width="100%" />
</p>

<p>
  <a href="./README.md">English</a> · <strong>Bahasa Indonesia</strong>
</p>

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Kompatibel-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-0F172A" alt="Kompatibilitas Agen" />
  <img src="https://img.shields.io/badge/Pola-Progressive%20Disclosure-10B981" alt="Progressive Disclosure" />
  <a href="https://github.com/Mufath/agent-skills/actions/workflows/ci.yml"><img src="https://github.com/Mufath/agent-skills/actions/workflows/ci.yml/badge.svg" alt="Status CI" /></a>
  <a href="https://mufath.github.io/agent-skills/architecture-diagram.html"><img src="https://img.shields.io/badge/Live%20Demo-Interactive%20Diagram-2563EB" alt="Live Demo: Diagram Interaktif" /></a>
</p>

Koleksi kurasi *AI agent skills* modular yang telah teruji produksi untuk **Google Antigravity** (serta ekosistem *Agent Skills* yang kompatibel seperti **Claude Code** dan **Codex**).

Setiap skill berada di subfoldernya sendiri di dalam `skills/<skill-name>/` dan menerapkan prinsip **progressive disclosure**: hanya `name` dan `description` singkat yang dimuat saat awal sesi sampai tugas benar-benar membutuhkannya, sehingga memasang banyak skill tidak memboroskan token konteks.

<p align="center">
  <img src="./assets/previews/skills-ecosystem-preview.svg" alt="16 skill dalam 4 domain dengan progressive disclosure" width="100%" />
</p>

<p align="center">
  <img src="./assets/previews/ui-directions-showcase.svg" alt="5 arah visual hidup dari living-ui-craft" width="100%" />
</p>

---

## Katalog Skill

| Skill | Fokus | Ringkasan |
| :--- | :--- | :--- |
| [`living-ui-craft`](./skills/living-ui-craft/SKILL.md) | Desain UI/UX, Motion & Anti-Slop | Alur kerja UI/UX menyeluruh dengan template `PRODUCT.md` + `DESIGN.md`, 10 mode *steering* (`bolder`, `quieter`, `distill`, `harden`, `clarify`, `polish`), 5 resep visual hidup, starter CSS/TSX, scanner anti-slop statis tanpa LLM, dan QA localhost desktop/mobile. |
| [`engineering-discipline`](./skills/engineering-discipline/SKILL.md) | YAGNI, TDD & Lean Delivery | Disiplin rekayasa lintas-stack: tangga kompleksitas 6 tingkat (hapus/pakai ulang/stdlib sebelum dependensi baru tanpa mengorbankan keamanan), *scoping* sebelum ngoding, irisan TDD *Red-Green-Refactor*, dan tabel *anti-rationalization*. |
| [`launch-video-studio`](./skills/launch-video-studio/SKILL.md) | Video Peluncuran & Kit Media Sosial | Alur produksi menyeluruh untuk video peluncuran produk/merek berdurasi 40–60 detik (beserta carousel `4:5`, sampul Reel `9:16`, dan Story loop mulus) menggunakan Remotion dan sintesis audio DSP Python berbasis UI produk nyata. |
| [`motion-craft`](./skills/motion-craft/SKILL.md) | Motion Graphics Multi-Arketipe | Sistem arahan dan *kinetic craft* lintas-engine untuk 8 arketipe utama (UI morph, iklan brand-flip, editorial minimalis, lyric/AMV/pop 60fps, dunia kamera OS 3D, bumper LED panggung termasuk tirai palindrome `2:1`, film design-system prosedural, dan edit hybrid footage asli) plus bonus B-roll kolase kertas. Mendukung HyperFrames, Remotion, Motion Canvas, Revideo, Manim, GSAP/Playwright, Blender `bpy`, FFmpeg+Python, dan AE ExtendScript. |
| [`repo-diagram`](./skills/repo-diagram/SKILL.md) | Diagram Arsitektur Interaktif | Diagram arsitektur interaktif ala GitDiagram dari codebase atau spesifikasi sistem mana pun: pemetaan node ke file terverifikasi, validator JSON-IR *fail-closed* `validate-diagram.mjs`, zoom level L1/L2/L3, sintaks Mermaid ketat, dan explorer HTML ELK Apple-clean dengan pencarian, drawer inspeksi, mode gelap, serta ekspor SVG/PNG/PDF. |
| [`apsi-srs-craft`](./skills/apsi-srs-craft/SKILL.md) | Dokumen APSI & SRS/BRD Formal | Penyusunan laporan Analisis & Perancangan Sistem Informasi (APSI) serta SRS/BRD siap cetak memakai Quarto Book (`.qmd` ke `.docx`/`.pdf`), SSOT Registry terkunci, audit `[AS-BUILT]` vs `[PLANNED PATCH]`, matriks RTM, dan diagram Draw.io monokrom baku OMG UML 2.5 / BPMN 2.0. |
| [`github-craft`](./skills/github-craft/SKILL.md) | Kebersihan GitHub, Guardrails & CI | Alur kerja profesionalisme GitHub menyeluruh: metadata repo, README bilingual bebas em-dash, kebersihan `.gitignore`/secret, Conventional Commits, workflow CI/CD hijau yang diperketat, aturan pengaman `/careful` & `/freeze`, dan skrip audit PowerShell otomatis. |
| [`backend-architecture`](./skills/backend-architecture/SKILL.md) | Desain & Arsitektur Backend | Sistem arsitektur backend komprehensif lintas framework dalam 7 referensi dan 3 template: tier berbasis risiko (MVP hingga modular monolith hingga worker asinkron), pemilihan stack/DB, state machine, kontrak API, webhook, keamanan OWASP API, queue/outbox, observability, dan checklist anti-pattern. |
| [`llm-app-integration`](./skills/llm-app-integration/SKILL.md) | Pipeline LLM & Guardrails Bot | Pola universal integrasi LLM ke aplikasi dan bot percakapan (lintas provider & kanal): pipeline rate-limit/validasi/shield, kontrak mock-ke-LLM yang bisa ditukar, validasi JSON runtime ketat, prompt terikat bukti, pencocokan entitas sadar-ambiguitas, retry terbatas, serta pemisahan polling dev vs webhook produksi. |
| [`business-ops-erp`](./skills/business-ops-erp/SKILL.md) | Operasi Bisnis, Ledger & ERP | Pola universal lintas stack, mata uang, dan wilayah untuk POS, inventori, pengadaan, penagihan, dan mini-ERP: ledger mutasi *append-only*, state machine kanonik, update atomik berlingkup tenant, perhitungan *reorder* berbasis cadangan kas/MOQ, pipeline impor CSV/XLSX bertahap, dan helper invarian teruji. |
| [`cloudflare-edge-fullstack`](./skills/cloudflare-edge-fullstack/SKILL.md) | Backend Edge, Keamanan & D1 | Arsitektur berbasis risiko (Tier 1 MVP hingga Tier 3 *high-trust*) untuk aplikasi fullstack single-origin di Cloudflare Workers, Hono, D1 (Drizzle ORM), dan frontend statis: *blind identity* opsional, sesi hash D1, keamanan Edge Cache, constraint SQLite, webhook/upload/Web Push defensif, dan testing D1 `node:sqlite` bersama. |
| [`interactive-story-web`](./skills/interactive-story-web/SKILL.md) | Cerita Web Interaktif & Rekap | Rekap web interaktif layar penuh ramah ponsel (gaya *Wrapped*): ritme bab, *anti-skip reveal*, minigame deterministik `Mulberry32`, audio berbasis gestur dengan *auto-ducking* SFX, latar *GPU-compositor*, avatar offline, dan kartu bagikan Canvas ramah privasi. |
| [`interactive-sim-game`](./skills/interactive-sim-game/SKILL.md) | Simulasi Interaktif & Serious Game | Arsitektur universal untuk simulasi browser dan *serious game* (antrean triase, *dispatch*, pelatihan klinik, logistik, edutainment): *engine* murni terpisah, katalog kanonik, aturan terstruktur, stok sadar-reservasi, *event director* bereskalasi, timer lintas halaman, dan laporan evaluasi siap cetak. |
| [`geospatial-web-map`](./skills/geospatial-web-map/SKILL.md) | Peta Web Interaktif & GeoJSON | Alur rekayasa dan UX untuk peta MapLibre GL, Leaflet, OSM, GeoJSON, dan H3: kontrak ketat `[lng, lat]`, validator `validate-geojson.mjs` untuk cek integritas & spike U-turn, aturan centerline OSM vs routing, basemap dual-theme, pin anti-overlap, dan `ErrorBoundary` WebGL. |
| [`spatial-360-twin`](./skills/spatial-360-twin/SKILL.md) | Tur 360° & Digital Twin Indoor | Alur universal untuk tur panorama 360 derajat interaktif, direktori denah indoor, graf wayfinding multi-lantai, dan viewer 3D dollhouse WebGL: single WebGL context, sRGB/`NoToneMapping`, loading progresif 3 lapis, `LruCache` sejati, kalibrasi `north_offset` terpusat, Dijkstra, dan validator graf/aset. |
| [`realtime-auction-queue`](./skills/realtime-auction-queue/SKILL.md) | Lelang Live, Ranking & Antrean | Arsitektur universal dan invarian murni untuk leaderboard live, lelang berbatas waktu, *ticketing drop*, dan antrean prioritas: konstanta SSOT event/status, transaksi atomik bid & audit log, *soft-close anti-sniping* berbatas (`maxExtensions`/`hardCloseAt`), *tie-breaking* penawar pertama, masking server-side, webhook bertanda tangan, serta ekspor CSV/antrean aman. |

---

## Contoh Output & Preview

<p align="center">
  <img src="./assets/previews/sample-outputs-showcase.svg" alt="Preview bento hidup untuk output nyata dan runnable dari seluruh 16 skill" width="100%" />
</p>

Ingin melihat kualitas hasil tiap skill sebelum memasangnya? Berikut eksekusi skrip asli, demo interaktif, dan **contoh ilustratif** yang diberi label jelas:

| Skill | Artefak / Cek | Tautan Langsung |
| :--- | :--- | :--- |
| `repo-diagram` | Explorer ELK Apple-clean + validator JSON-IR | [Live Demo](https://mufath.github.io/agent-skills/architecture-diagram.html) · [Validator](./skills/repo-diagram/scripts/validate-diagram.mjs) |
| `living-ui-craft` | Demo Before vs After + `anti-slop-scan.mjs` | [Live Demo](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html) · [Scanner](./skills/living-ui-craft/scripts/anti-slop-scan.mjs) · [`PRODUCT.md`](./skills/living-ui-craft/assets/PRODUCT-TEMPLATE.md) |
| `engineering-discipline` | Tangga YAGNI 6 tingkat + TDD & anti-rationalization | [Ladder](./skills/engineering-discipline/references/complexity-ladder.md) · [TDD & Tabel](./skills/engineering-discipline/references/anti-rationalization-and-tdd.md) |
| `github-craft` | Eksekusi asli `audit-github-repo.ps1` + guardrails | [Log asli](./skills/github-craft/examples/sample-audit-output.txt) · [Guardrails](./skills/github-craft/references/safety-guardrails-and-hooks.md) |
| `backend-architecture` | Paket contoh ilustratif Order Service | [Blueprint](./skills/backend-architecture/examples/sample-architecture-blueprint.md) · [ADR-001](./skills/backend-architecture/examples/sample-adr-001-outbox.md) · [API Contract](./skills/backend-architecture/examples/sample-api-contract.md) |
| `cloudflare-edge-fullstack` | Uji constraint D1 `node:sqlite` runnable | [Migration](./skills/cloudflare-edge-fullstack/examples/migrations/0001_init.sql) · [Test](./skills/cloudflare-edge-fullstack/examples/sample-d1.test.mjs) |
| `apsi-srs-craft` | BPMN 2.0 monokrom + contoh SSOT/RTM | [SSOT & RTM](./skills/apsi-srs-craft/examples/sample-ssot-and-rtm.md) · [BPMN SVG](./skills/apsi-srs-craft/examples/sample-bpmn-monochrome.svg) |
| `interactive-story-web` | Story 4 chapter + Canvas PNG | [Live Demo](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html) · [Audio](./skills/interactive-story-web/assets/story-audio.ts) |
| `motion-craft` | Kurva easing live + 112 rak SFX CC0 | [Live Demo](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html) · [SFX](./skills/motion-craft/assets/audio/) |
| `launch-video-studio` | Storyboard interaktif arc 45 detik | [Live Demo](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html) · [Primitives](./skills/launch-video-studio/assets/StudioPrimitives.tsx) |
| `geospatial-web-map` | Validator GeoJSON & spike U-turn | [Validator](./skills/geospatial-web-map/scripts/validate-geojson.mjs) · [Tests](./skills/geospatial-web-map/scripts/validate-geojson.test.mjs) |
| `spatial-360-twin` | Matematika sudut, LRU sejati & validator graf | [Math](./skills/spatial-360-twin/scripts/spatial-math.mjs) · [Validator](./skills/spatial-360-twin/scripts/validate-spatial-graph.mjs) |
| `business-ops-erp` | Invarian ledger, ROP & cadangan kas | [Helpers](./skills/business-ops-erp/scripts/erp-invariants.mjs) · [Tests](./skills/business-ops-erp/scripts/erp-invariants.test.mjs) |
| `interactive-sim-game` | Engine simulasi murni, aturan & skor | [Helpers](./skills/interactive-sim-game/scripts/sim-engine.mjs) · [Tests](./skills/interactive-sim-game/scripts/sim-engine.test.mjs) |
| `llm-app-integration` | Guard validasi JSON LLM, matching & retry | [Helpers](./skills/llm-app-integration/scripts/llm-guards.mjs) · [Tests](./skills/llm-app-integration/scripts/llm-guards.test.mjs) |
| `realtime-auction-queue` | Soft-close, ranking, masking & keamanan CSV | [Helpers](./skills/realtime-auction-queue/scripts/auction-queue.mjs) · [Tests](./skills/realtime-auction-queue/scripts/auction-queue.test.mjs) |

Seluruh **16/16 skill** dilengkapi skrip terverifikasi, contoh runnable, starter asset, atau demo browser interaktif di GitHub Pages.

---

## Struktur Repositori

```text
agent-skills/
├── README.md
├── README.id.md
├── LICENSE
├── assets/
│   └── previews/              # Preview vektor hero, ekosistem & arah visual UI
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
    └── spatial-360-twin/
        ├── SKILL.md
        ├── README.md
        ├── references/
        └── scripts/
```

---

## Arsitektur

`agent-skills` dirancang sebagai registri **progressive disclosure** modular: saat sesi dimulai, agen AI hanya membaca `name` dan `description` singkat dari frontmatter tiap `SKILL.md`, lalu memuat alur kerja penuh, folder `references/`, template `assets/`, serta `scripts/` opsional hanya ketika tugas benar-benar membutuhkan skill tersebut.

Coba langsung [Penjelajah Arsitektur Interaktif (Live Demo)](https://mufath.github.io/agent-skills/architecture-diagram.html) di browser (atau buka [`./docs/architecture-diagram.html`](./docs/architecture-diagram.html) secara lokal) untuk fitur pan/zoom, pencarian node, tampilan **L1/L2/L3** (Overview, alur Progressive Disclosure, Anatomi Skill), mode Terang/Gelap, dan ekspor **SVG/PNG/PDF**.

### Preview Output Interaktif (`repo-diagram`)

<p align="center">
  <a href="https://mufath.github.io/agent-skills/architecture-diagram.html">
    <img src="./assets/previews/interactive-explorer-preview.svg" alt="Preview Light Frost dan Dark Slate Apple-clean dari penjelajah interaktif repo-diagram" width="100%" />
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

  subgraph layer_ui ["UI, Video & Story Skills"]
    sk_ui["living-ui-craft (SKILL.md)"]
    sk_video["launch-video-studio (SKILL.md)"]
    sk_motion["motion-craft (SKILL.md)"]
    sk_story["interactive-story-web (SKILL.md)"]
    sk_sim["interactive-sim-game (SKILL.md)"]
    sk_geo["geospatial-web-map (SKILL.md)"]
    sk_spatial["spatial-360-twin (SKILL.md)"]
  end

  subgraph layer_arch ["Architecture & Formal Docs"]
    sk_backend["backend-architecture (SKILL.md)"]
    sk_llm["llm-app-integration (SKILL.md)"]
    sk_erp["business-ops-erp (SKILL.md)"]
    sk_queue["realtime-auction-queue (SKILL.md)"]
    sk_edge["cloudflare-edge-fullstack (SKILL.md)"]
    sk_apsi["apsi-srs-craft (SKILL.md)"]
  end

  subgraph layer_devtools ["Discipline, Diagrams & Git"]
    sk_disc["engineering-discipline (SKILL.md)"]
    sk_diagram["repo-diagram (SKILL.md)"]
    sk_github["github-craft (SKILL.md)"]
  end

  subgraph layer_resources ["On-Demand Skill Layers"]
    res_refs["References (references/)"]
    res_assets["Templates & Assets (assets/)"]
    res_scripts["Validators & Scripts (scripts/)"]
  end

  ext_runtimes["Global / Project Skills Dir"]
  ext_outputs["Verified Artifacts & PRs"]

  actor_dev -->|"Installs skills"| npx_cli
  actor_agent -->|"Scans frontmatter"| skill_index
  npx_cli -->|"Copies folders"| ext_runtimes
  ext_runtimes -.->|"Exposes metadata"| skill_index

  skill_index --> sk_ui
  skill_index --> sk_video
  skill_index --> sk_motion
  skill_index --> sk_story
  skill_index --> sk_sim
  skill_index --> sk_geo
  skill_index --> sk_spatial
  skill_index --> sk_backend
  skill_index --> sk_llm
  skill_index --> sk_erp
  skill_index --> sk_queue
  skill_index --> sk_edge
  skill_index --> sk_apsi
  skill_index --> sk_disc
  skill_index --> sk_diagram
  skill_index --> sk_github

  sk_ui -.->|"On-demand"| res_refs
  sk_ui -.->|"On-demand"| res_assets
  sk_ui -->|"Runs scanner"| res_scripts
  sk_video -.->|"On-demand"| res_refs
  sk_video -.->|"On-demand"| res_assets
  sk_video -->|"Runs DSP/Lottie"| res_scripts
  sk_motion -.->|"On-demand"| res_refs
  sk_motion -.->|"On-demand"| res_assets
  sk_motion -->|"Runs analyzer"| res_scripts
  sk_story -.->|"On-demand"| res_refs
  sk_story -.->|"On-demand"| res_assets
  sk_sim -.->|"On-demand"| res_refs
  sk_sim -->|"Tests engine"| res_scripts
  sk_geo -.->|"On-demand"| res_refs
  sk_geo -->|"Validates GeoJSON"| res_scripts
  sk_spatial -.->|"On-demand"| res_refs
  sk_spatial -->|"Validates graph"| res_scripts
  sk_backend -.->|"On-demand"| res_refs
  sk_backend -.->|"On-demand"| res_assets
  sk_llm -.->|"On-demand"| res_refs
  sk_llm -->|"Verifies guards"| res_scripts
  sk_erp -.->|"On-demand"| res_refs
  sk_erp -->|"Verifies invariants"| res_scripts
  sk_queue -.->|"On-demand"| res_refs
  sk_queue -->|"Verifies queue rules"| res_scripts
  sk_edge -.->|"On-demand"| res_refs
  sk_edge -.->|"On-demand"| res_assets
  sk_apsi -.->|"On-demand"| res_refs
  sk_apsi -.->|"On-demand"| res_assets
  sk_disc -.->|"On-demand"| res_refs
  sk_diagram -.->|"On-demand"| res_refs
  sk_diagram -.->|"On-demand"| res_assets
  sk_diagram -->|"Validates IR"| res_scripts
  sk_github -.->|"On-demand"| res_refs
  sk_github -.->|"On-demand"| res_assets
  sk_github -->|"Runs audit PS1"| res_scripts

  res_refs -->|"Guides task"| ext_outputs
  res_assets -->|"Templates output"| ext_outputs
  res_scripts -->|"Blocks defects"| ext_outputs

  class actor_dev,actor_agent client
  class npx_cli,skill_index,res_scripts infra
  class sk_ui,sk_video,sk_motion,sk_story,sk_sim,sk_geo,sk_spatial,sk_backend,sk_llm,sk_erp,sk_queue,sk_edge,sk_apsi,sk_disc,sk_diagram,sk_github backend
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
  click sk_ui "https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md" "Open living-ui-craft"
  click sk_video "https://github.com/Mufath/agent-skills/blob/main/skills/launch-video-studio/SKILL.md" "Open launch-video-studio"
  click sk_motion "https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md" "Open motion-craft"
  click sk_story "https://github.com/Mufath/agent-skills/blob/main/skills/interactive-story-web/SKILL.md" "Open interactive-story-web"
  click sk_sim "https://github.com/Mufath/agent-skills/blob/main/skills/interactive-sim-game/SKILL.md" "Open interactive-sim-game"
  click sk_geo "https://github.com/Mufath/agent-skills/blob/main/skills/geospatial-web-map/SKILL.md" "Open geospatial-web-map"
  click sk_backend "https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md" "Open backend-architecture"
  click sk_llm "https://github.com/Mufath/agent-skills/blob/main/skills/llm-app-integration/SKILL.md" "Open llm-app-integration"
  click sk_erp "https://github.com/Mufath/agent-skills/blob/main/skills/business-ops-erp/SKILL.md" "Open business-ops-erp"
  click sk_queue "https://github.com/Mufath/agent-skills/blob/main/skills/realtime-auction-queue/SKILL.md" "Open realtime-auction-queue"
  click sk_edge "https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md" "Open cloudflare-edge-fullstack"
  click sk_apsi "https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md" "Open apsi-srs-craft"
  click sk_disc "https://github.com/Mufath/agent-skills/blob/main/skills/engineering-discipline/SKILL.md" "Open engineering-discipline"
  click sk_diagram "https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md" "Open repo-diagram"
  click sk_github "https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md" "Open github-craft"
  click res_refs "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/references" "Browse references example"
  click res_assets "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets" "Browse assets example"
  click res_scripts "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/scripts" "Browse scripts example"
  click ext_runtimes "https://github.com/Mufath/agent-skills/blob/main/README.md" "View installation targets"
  click ext_outputs "https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/assets/interactive-diagram-template.html" "View example deliverable"
```

| Komponen | Lapisan | Path Repositori | Peran |
| :--- | :--- | :--- | :--- |
| Installer & Dokumentasi | Infra | [`README.md`](https://github.com/Mufath/agent-skills/blob/main/README.md), [`README.id.md`](https://github.com/Mufath/agent-skills/blob/main/README.id.md), [`LICENSE`](https://github.com/Mufath/agent-skills/blob/main/LICENSE) | Panduan instalasi dwibahasa (`npx skills` dan salin manual) |
| Indeks SKILL.md | Infra | [`skills/`](https://github.com/Mufath/agent-skills/tree/main/skills) | Direktori utama untuk seluruh 16 skill terisolasi |
| Skill UI, Video, Cerita & Spasial | Backend | [`living-ui-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md), [`launch-video-studio`](https://github.com/Mufath/agent-skills/blob/main/skills/launch-video-studio/SKILL.md), [`motion-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md), [`interactive-story-web`](https://github.com/Mufath/agent-skills/blob/main/skills/interactive-story-web/SKILL.md), [`interactive-sim-game`](https://github.com/Mufath/agent-skills/blob/main/skills/interactive-sim-game/SKILL.md), [`geospatial-web-map`](https://github.com/Mufath/agent-skills/blob/main/skills/geospatial-web-map/SKILL.md), [`spatial-360-twin`](https://github.com/Mufath/agent-skills/blob/main/skills/spatial-360-twin/SKILL.md) | Desain antarmuka, video peluncuran, motion graphics, rekap web interaktif, simulasi browser, peta geospasial, dan digital twin 360 derajat |
| Arsitektur & Dokumen Formal | Backend | [`backend-architecture`](https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md), [`llm-app-integration`](https://github.com/Mufath/agent-skills/blob/main/skills/llm-app-integration/SKILL.md), [`business-ops-erp`](https://github.com/Mufath/agent-skills/blob/main/skills/business-ops-erp/SKILL.md), [`realtime-auction-queue`](https://github.com/Mufath/agent-skills/blob/main/skills/realtime-auction-queue/SKILL.md), [`cloudflare-edge-fullstack`](https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md), [`apsi-srs-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md) | Blueprint backend, guardrails LLM/bot universal, invarian ERP/ledger, aturan lelang/antrean live, keamanan Cloudflare Workers/D1, dan dokumen APSI/SRS formal |
| Disiplin, Diagram & Git | Backend | [`engineering-discipline`](https://github.com/Mufath/agent-skills/blob/main/skills/engineering-discipline/SKILL.md), [`repo-diagram`](https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md), [`github-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md) | Disiplin YAGNI/TDD, diagram terverifikasi, kebersihan repo, guardrails, dan CI |
| Lapisan Referensi | Data | [`repo-diagram/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/references), [`living-ui-craft/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/living-ui-craft/references), [`engineering-discipline/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/engineering-discipline/references) | Daftar periksa dan aturan domain sesuai kebutuhan (ada di seluruh 16 skill) |
| Lapisan Template & Aset | Data | [`repo-diagram/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets), [`living-ui-craft/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/living-ui-craft/assets), [`interactive-story-web/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/interactive-story-web/assets) | Starter, `PRODUCT.md`/`DESIGN.md`, token, dan template HTML/Markdown siap pakai (9 dari 16 skill) |
| Lapisan Validator & Skrip | Infra | [`repo-diagram/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/scripts), [`living-ui-craft/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/living-ui-craft/scripts), [`geospatial-web-map/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/geospatial-web-map/scripts), [`spatial-360-twin/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/spatial-360-twin/scripts), [`business-ops-erp/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/business-ops-erp/scripts), [`realtime-auction-queue/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/realtime-auction-queue/scripts), [`interactive-sim-game/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/interactive-sim-game/scripts), [`llm-app-integration/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/llm-app-integration/scripts), [`github-craft/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/scripts) | Skrip validasi/otomasi Node.js, PowerShell, dan Python (11 dari 16 skill) |

---

## Instalasi

Anda dapat memasang **satu skill tertentu** atau **seluruh skill** ke folder skill global Antigravity (`~/.gemini/config/skills/`) maupun khusus untuk satu proyek (`.agents/skills/`).

### Opsi 1: Instal via `npx skills` (Satuan atau Semua)

Memasang satu skill saja:
```bash
npx skills add Mufath/agent-skills --skill living-ui-craft
```

Memasang semua skill di repositori ini:
```bash
npx skills add Mufath/agent-skills
```

### Opsi 2: Instalasi Manual untuk Antigravity (Windows PowerShell)

```powershell
git clone https://github.com/Mufath/agent-skills.git

# Instal satu skill (contoh: living-ui-craft)
Copy-Item -Recurse -Force ".\agent-skills\skills\living-ui-craft" "$env:USERPROFILE\.gemini\config\skills\living-ui-craft"

# Atau instal semua skill
Copy-Item -Recurse -Force ".\agent-skills\skills\*" "$env:USERPROFILE\.gemini\config\skills\"
```

### Opsi 3: Instalasi Manual (macOS / Linux)

```bash
git clone https://github.com/Mufath/agent-skills.git

# Instal satu skill (contoh: living-ui-craft)
cp -R ./agent-skills/skills/living-ui-craft ~/.gemini/config/skills/

# Atau instal semua skill
cp -R ./agent-skills/skills/* ~/.gemini/config/skills/
```

### Opsi 4: Lingkup Proyek (`.agents/skills/`)

Untuk menyertakan skill dalam *version control* repositori tim, salin folder skill dari `skills/<skill-name>/` ke `<project-root>/.agents/skills/<skill-name>/`.

---

## Efisiensi Token (Progressive Disclosure)

Memasang seluruh koleksi **tidak** akan memperlambat atau memenuhi konteks sesi yang tidak relevan:
1. Hanya `name` dan `description` pada frontmatter `SKILL.md` yang diindeks di awal sesi.
2. Instruksi penuh (`SKILL.md`) hanya dibaca ketika tugas saat ini cocok dengan skill tersebut.
3. Daftar periksa dan template mendalam di dalam `references/` dan `assets/` hanya dibaca saat fase kerja yang relevan.

---

## Lisensi

Dirilis di bawah [Lisensi MIT](./LICENSE).
