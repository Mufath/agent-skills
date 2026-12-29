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
  <a href="https://mufath.github.io/agent-skills/architecture-diagram.html"><img src="https://img.shields.io/badge/Live%20Demo-Interactive%20Diagram-2563EB" alt="Live Demo: Diagram Interaktif" /></a>
</p>

Koleksi kurasi *AI agent skills* modular yang telah teruji produksi untuk **Google Antigravity** (serta ekosistem *Agent Skills* yang kompatibel seperti **Claude Code** dan **Codex**).

Setiap skill berada di subfoldernya sendiri di dalam `skills/<skill-name>/` dan menerapkan prinsip **progressive disclosure**: hanya `name` dan `description` singkat yang dimuat saat awal sesi sampai tugas benar-benar membutuhkannya, sehingga memasang banyak skill tidak memboroskan token konteks.

<p align="center">
  <img src="./assets/previews/skills-ecosystem-preview.svg" alt="9 skill dalam 4 domain dengan progressive disclosure" width="100%" />
</p>

<p align="center">
  <img src="./assets/previews/ui-directions-showcase.svg" alt="4 arah visual hidup dari living-ui-craft" width="100%" />
</p>

---

## Katalog Skill

| Skill | Fokus | Ringkasan |
| :--- | :--- | :--- |
| [`living-ui-craft`](./skills/living-ui-craft/SKILL.md) | Desain UI/UX, Motion & Anti-Slop | Alur kerja UI/UX menyeluruh untuk web app, landing page, dashboard admin, widget, dan tema kustom. Mencegah tampilan AI slop generik maupun template monokrom yang kaku, menjaga kesetiaan referensi, alur warna mulus, kontrol interaktif modern, performa scroll 60fps, dan QA visual di localhost. |
| [`launch-video-studio`](./skills/launch-video-studio/SKILL.md) | Video Peluncuran & Kit Media Sosial | Alur produksi menyeluruh untuk video peluncuran produk/merek berdurasi 40–60 detik (beserta carousel `4:5`, sampul Reel `9:16`, dan Story loop mulus) menggunakan Remotion dan sintesis audio DSP Python berbasis UI produk nyata. |
| [`motion-craft`](./skills/motion-craft/SKILL.md) | Motion Graphics Multi-Arketipe | Sistem arahan dan *kinetic craft* lintas-engine untuk 8 arketipe utama (UI morph, iklan brand-flip, editorial minimalis, lyric/AMV/pop 60fps, dunia kamera OS 3D, bumper LED panggung termasuk tirai palindrome `2:1`, film design-system prosedural, dan edit hybrid footage asli) plus bonus B-roll kolase kertas. Mendukung HyperFrames, Remotion, Motion Canvas, Revideo, Manim, GSAP/Playwright, Blender `bpy`, FFmpeg+Python, dan AE ExtendScript. |
| [`repo-diagram`](./skills/repo-diagram/SKILL.md) | Diagram Arsitektur Interaktif | Diagram arsitektur interaktif ala GitDiagram dari codebase atau spesifikasi sistem mana pun: pemetaan node ke file terverifikasi, zoom level L1/L2/L3, aturan sintaks Mermaid ketat, palet `classDef` aksesibel, dan explorer HTML pan/zoom mandiri dengan pencarian, drawer inspeksi, mode gelap, dan ekspor SVG. |
| [`apsi-srs-craft`](./skills/apsi-srs-craft/SKILL.md) | Dokumen APSI & SRS/BRD Formal | Penyusunan laporan Analisis & Perancangan Sistem Informasi (APSI) serta SRS/BRD siap cetak memakai Quarto Book (`.qmd` ke `.docx`/`.pdf`), SSOT Registry terkunci, audit `[AS-BUILT]` vs `[PLANNED PATCH]`, matriks RTM, dan diagram Draw.io monokrom baku OMG UML 2.5 / BPMN 2.0. |
| [`github-craft`](./skills/github-craft/SKILL.md) | Kebersihan GitHub, Dokumen & CI | Alur kerja profesionalisme GitHub menyeluruh: metadata repo, README bilingual bebas em-dash, kebersihan `.gitignore`/secret, Conventional Commits, workflow CI/CD hijau yang diperketat, dan skrip audit PowerShell otomatis. |
| [`backend-architecture`](./skills/backend-architecture/SKILL.md) | Desain & Arsitektur Backend | Sistem arsitektur backend komprehensif lintas framework dalam 7 referensi dan 3 template: tier berbasis risiko (MVP hingga modular monolith hingga worker asinkron), pemilihan stack/DB, state machine, kontrak API, webhook, keamanan OWASP API, queue/outbox, observability, dan checklist anti-pattern. |
| [`cloudflare-edge-fullstack`](./skills/cloudflare-edge-fullstack/SKILL.md) | Backend Edge, Keamanan & D1 | Arsitektur berbasis risiko (Tier 1 MVP hingga Tier 3 *high-trust*) untuk aplikasi fullstack single-origin di Cloudflare Workers, Hono, D1 (Drizzle ORM), dan frontend statis: *blind identity* opsional, sesi hash D1, keamanan Edge Cache, constraint SQLite, webhook/upload/Web Push defensif, dan testing D1 `node:sqlite` bersama. |
| [`interactive-story-web`](./skills/interactive-story-web/SKILL.md) | Cerita Web Interaktif & Rekap | Rekap web interaktif layar penuh ramah ponsel (gaya *Wrapped*): ritme bab, *anti-skip reveal*, minigame deterministik `Mulberry32`, audio berbasis gestur dengan *auto-ducking* SFX, latar *GPU-compositor*, avatar offline, dan kartu bagikan Canvas ramah privasi. |

---

## Contoh Output & Preview

Ingin melihat kualitas hasil tiap skill sebelum memasangnya? Berikut hasil eksekusi asli dan **contoh ilustratif** yang diberi label jelas (bukan klaim terhadap repo lama):

| Skill | Jenis Preview | Tautan Langsung |
| :--- | :--- | :--- |
| `repo-diagram` | Explorer interaktif live + 4 screenshot | [Live Demo](https://mufath.github.io/agent-skills/architecture-diagram.html) · [Preview](./skills/repo-diagram/README.md#live-preview) |
| `github-craft` | Eksekusi asli `audit-github-repo.ps1` di repo ini | [Log asli](./skills/github-craft/examples/sample-audit-output.txt) · [Preview PNG](./docs/previews/github-craft-audit.png) |
| `backend-architecture` | Paket contoh ilustratif Order Service | [Blueprint](./skills/backend-architecture/examples/sample-architecture-blueprint.md) · [ADR-001](./skills/backend-architecture/examples/sample-adr-001-outbox.md) · [API Contract](./skills/backend-architecture/examples/sample-api-contract.md) |
| `cloudflare-edge-fullstack` | Uji constraint D1 `node:sqlite` runnable | [Migration](./skills/cloudflare-edge-fullstack/examples/migrations/0001_init.sql) · [Test](./skills/cloudflare-edge-fullstack/examples/sample-d1.test.mjs) · [Preview PNG](./docs/previews/cloudflare-edge-d1-test.png) |
| `apsi-srs-craft` | BPMN 2.0 monokrom + contoh SSOT/RTM | [SSOT & RTM](./skills/apsi-srs-craft/examples/sample-ssot-and-rtm.md) · [BPMN SVG](./skills/apsi-srs-craft/examples/sample-bpmn-monochrome.svg) · [Preview PNG](./docs/previews/apsi-srs-bpmn-monochrome.png) |
| `living-ui-craft` | Demo interaktif Before vs After | [Live Demo](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html) · [Preview PNG](./docs/previews/living-ui-craft-before-after.png) |
| `interactive-story-web` | Story 4 chapter + Canvas PNG | [Live Demo](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html) · [Preview PNG](./docs/previews/interactive-story-web-preview.png) |
| `motion-craft` | Kurva easing live + rak SFX CC0 | [Live Demo](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html) · [Preview PNG](./docs/previews/motion-craft-easing-preview.png) |
| `launch-video-studio` | Storyboard interaktif arc 45 detik | [Live Demo](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html) · [Preview PNG](./docs/previews/launch-video-studio-storyboard.png) |

| `github-craft` (Audit Asli) | `backend-architecture` (Sample Pack) |
| :---: | :---: |
| [![Preview audit github-craft](./docs/previews/github-craft-audit.png)](./skills/github-craft/README.md) | [![Preview sample backend-architecture](./docs/previews/backend-architecture-sample.png)](./skills/backend-architecture/README.md) |
| **`cloudflare-edge-fullstack` (Test `node:sqlite`)** | **`apsi-srs-craft` (BPMN 2.0 Monokrom)** |
| [![Preview test D1 cloudflare-edge-fullstack](./docs/previews/cloudflare-edge-d1-test.png)](./skills/cloudflare-edge-fullstack/README.md) | [![Preview BPMN monokrom apsi-srs-craft](./docs/previews/apsi-srs-bpmn-monochrome.png)](./skills/apsi-srs-craft/README.md) |
| **`living-ui-craft` (Demo Before vs After)** | **`interactive-story-web` (Story & Share Card)** |
| [![Preview before vs after living-ui-craft](./docs/previews/living-ui-craft-before-after.png)](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html) | [![Preview demo interactive-story-web](./docs/previews/interactive-story-web-preview.png)](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html) |
| **`motion-craft` (Explorer Easing & SFX)** | **`launch-video-studio` (Storyboard 45 detik)** |
| [![Preview explorer easing motion-craft](./docs/previews/motion-craft-easing-preview.png)](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html) | [![Preview storyboard launch-video-studio](./docs/previews/launch-video-studio-storyboard.png)](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html) |

Seluruh **9/9 skill** kini dilengkapi preview terverifikasi, contoh runnable, atau demo browser interaktif di GitHub Pages.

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
    ├── cloudflare-edge-fullstack/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── github-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── interactive-story-web/
    │   ├── SKILL.md
    │   ├── README.md
    │   └── references/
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
    │   └── assets/
    ├── motion-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    └── repo-diagram/
        ├── SKILL.md
        ├── README.md
        ├── references/
        └── assets/
```

---

## Arsitektur

`agent-skills` dirancang sebagai registri **progressive disclosure** modular: saat sesi dimulai, agen AI hanya membaca `name` dan `description` singkat dari frontmatter tiap `SKILL.md`, lalu memuat alur kerja penuh, folder `references/`, template `assets/`, serta `scripts/` opsional hanya ketika tugas benar-benar membutuhkan skill tersebut.

Coba langsung [Penjelajah Arsitektur Interaktif (Live Demo)](https://mufath.github.io/agent-skills/architecture-diagram.html) di browser (atau buka [`./docs/architecture-diagram.html`](./docs/architecture-diagram.html) secara lokal) untuk fitur pan/zoom, pencarian node, tampilan **L1/L2/L3** (Overview, alur Progressive Disclosure, Anatomi Skill), mode Terang/Gelap, dan ekspor **SVG/PNG/PDF**.

### Preview Output Interaktif (`repo-diagram`)

| Light Paper (`Overview L1`) | Dark Slate (`Overview L1`) |
| :---: | :---: |
| [![Preview Light Paper overview](./docs/previews/repo-diagram-light.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) | [![Preview Dark Slate overview](./docs/previews/repo-diagram-dark.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) |
| **Drawer Inspeksi Node (`repo-diagram`)** | **Alur Sekuens (`Progressive Disclosure L2`)** |
| [![Preview drawer inspeksi](./docs/previews/repo-diagram-drawer.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) | [![Preview sekuens L2](./docs/previews/repo-diagram-sequence.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) |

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
  end

  subgraph layer_arch ["Architecture & Formal Docs"]
    sk_backend["backend-architecture (SKILL.md)"]
    sk_edge["cloudflare-edge-fullstack (SKILL.md)"]
    sk_apsi["apsi-srs-craft (SKILL.md)"]
  end

  subgraph layer_devtools ["Diagrams & GitHub Skills"]
    sk_diagram["repo-diagram (SKILL.md)"]
    sk_github["github-craft (SKILL.md)"]
  end

  subgraph layer_resources ["On-Demand Skill Layers"]
    res_refs["References (references/)"]
    res_assets["Templates & Assets (assets/)"]
    res_scripts["Helper Scripts (scripts/)"]
  end

  ext_runtimes["Global / Project Skills Dir"]
  ext_outputs["Agent Artifacts & PRs"]

  actor_dev -->|"Installs skills"| npx_cli
  actor_agent -->|"Scans frontmatter"| skill_index
  npx_cli -->|"Copies folders"| ext_runtimes
  ext_runtimes -.->|"Exposes metadata"| skill_index

  skill_index --> sk_ui
  skill_index --> sk_video
  skill_index --> sk_motion
  skill_index --> sk_story
  skill_index --> sk_backend
  skill_index --> sk_edge
  skill_index --> sk_apsi
  skill_index --> sk_diagram
  skill_index --> sk_github

  sk_ui -.->|"On-demand"| res_refs
  sk_ui -.->|"On-demand"| res_assets
  sk_video -.->|"On-demand"| res_refs
  sk_video -.->|"On-demand"| res_assets
  sk_video -->|"Runs DSP/Lottie"| res_scripts
  sk_motion -.->|"On-demand"| res_refs
  sk_motion -.->|"On-demand"| res_assets
  sk_motion -->|"Runs analyzer"| res_scripts
  sk_story -.->|"On-demand"| res_refs
  sk_backend -.->|"On-demand"| res_refs
  sk_backend -.->|"On-demand"| res_assets
  sk_edge -.->|"On-demand"| res_refs
  sk_edge -.->|"On-demand"| res_assets
  sk_apsi -.->|"On-demand"| res_refs
  sk_apsi -.->|"On-demand"| res_assets
  sk_diagram -.->|"On-demand"| res_refs
  sk_diagram -.->|"On-demand"| res_assets
  sk_github -.->|"On-demand"| res_refs
  sk_github -.->|"On-demand"| res_assets
  sk_github -->|"Runs audit PS1"| res_scripts

  res_refs -->|"Guides task"| ext_outputs
  res_assets -->|"Templates output"| ext_outputs
  res_scripts -->|"Automates checks"| ext_outputs

  class actor_dev,actor_agent client
  class npx_cli,skill_index,res_scripts infra
  class sk_ui,sk_video,sk_motion,sk_story,sk_backend,sk_edge,sk_apsi,sk_diagram,sk_github backend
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
  click sk_backend "https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md" "Open backend-architecture"
  click sk_edge "https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md" "Open cloudflare-edge-fullstack"
  click sk_apsi "https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md" "Open apsi-srs-craft"
  click sk_diagram "https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md" "Open repo-diagram"
  click sk_github "https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md" "Open github-craft"
  click res_refs "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/references" "Browse references example"
  click res_assets "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets" "Browse assets example"
  click res_scripts "https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/scripts" "Browse scripts example"
  click ext_runtimes "https://github.com/Mufath/agent-skills/blob/main/README.md" "View installation targets"
  click ext_outputs "https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/assets/interactive-diagram-template.html" "View example deliverable"
```

| Komponen | Lapisan | Path Repositori | Peran |
| :--- | :--- | :--- | :--- |
| Installer & Dokumentasi | Infra | [`README.md`](https://github.com/Mufath/agent-skills/blob/main/README.md), [`README.id.md`](https://github.com/Mufath/agent-skills/blob/main/README.id.md), [`LICENSE`](https://github.com/Mufath/agent-skills/blob/main/LICENSE) | Panduan instalasi dwibahasa (`npx skills` dan salin manual) |
| Indeks SKILL.md | Infra | [`skills/`](https://github.com/Mufath/agent-skills/tree/main/skills) | Direktori utama untuk seluruh 9 skill terisolasi |
| Skill UI, Video & Cerita | Backend | [`living-ui-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md), [`launch-video-studio`](https://github.com/Mufath/agent-skills/blob/main/skills/launch-video-studio/SKILL.md), [`motion-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md), [`interactive-story-web`](https://github.com/Mufath/agent-skills/blob/main/skills/interactive-story-web/SKILL.md) | Desain antarmuka, video peluncuran, motion graphics, dan rekap web interaktif |
| Arsitektur & Dokumen Formal | Backend | [`backend-architecture`](https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md), [`cloudflare-edge-fullstack`](https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md), [`apsi-srs-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md) | Blueprint backend, keamanan Cloudflare Workers/D1, dan dokumen APSI/SRS formal |
| Skill Diagram & GitHub | Backend | [`repo-diagram`](https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md), [`github-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md) | Diagram arsitektur terverifikasi, kebersihan repo, dokumentasi, dan CI |
| Lapisan Referensi | Data | [`repo-diagram/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/references), [`backend-architecture/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/backend-architecture/references), [`motion-craft/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/motion-craft/references) | Daftar periksa dan aturan domain sesuai kebutuhan (ada di seluruh 9 skill) |
| Lapisan Template & Aset | Data | [`repo-diagram/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets), [`launch-video-studio/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/launch-video-studio/assets), [`github-craft/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/assets) | Starter, token, dan template HTML/Markdown siap pakai (8 dari 9 skill) |
| Lapisan Skrip Bantu | Infra | [`github-craft/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/scripts), [`launch-video-studio/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/launch-video-studio/scripts), [`motion-craft/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/motion-craft/scripts) | Skrip otomasi opsional PowerShell dan Python (3 dari 9 skill) |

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
