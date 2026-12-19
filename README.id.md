# agent-skills

<p>
  <a href="./README.md">English</a> · <strong>Bahasa Indonesia</strong>
</p>

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Kompatibel-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-0F172A" alt="Kompatibilitas Agen" />
  <img src="https://img.shields.io/badge/Pola-Progressive%20Disclosure-10B981" alt="Progressive Disclosure" />
</p>

Koleksi kurasi *AI agent skills* modular yang telah teruji produksi untuk **Google Antigravity** (serta ekosistem *Agent Skills* yang kompatibel seperti **Claude Code** dan **Codex**).

Setiap skill berada di subfoldernya sendiri di dalam `skills/<skill-name>/` dan menerapkan prinsip **progressive disclosure**: hanya `name` dan `description` singkat yang dimuat saat awal sesi sampai tugas benar-benar membutuhkannya, sehingga memasang banyak skill tidak memboroskan token konteks.

---

## Katalog Skill

| Skill | Fokus | Ringkasan |
| :--- | :--- | :--- |
| [`living-ui-craft`](./skills/living-ui-craft/SKILL.md) | Desain UI/UX, Motion & Anti-Slop | Alur kerja UI/UX menyeluruh untuk web app, landing page, dashboard admin, widget, dan tema kustom. Mencegah tampilan AI slop generik maupun template monokrom yang kaku, menjaga kesetiaan referensi, alur warna mulus, kontrol interaktif modern, performa scroll 60fps, dan QA visual di localhost. |
| [`launch-video-studio`](./skills/launch-video-studio/SKILL.md) | Video Peluncuran & Kit Media Sosial | Alur produksi menyeluruh untuk video peluncuran produk/merek berdurasi 40–60 detik (beserta carousel `4:5`, sampul Reel `9:16`, dan Story loop mulus) menggunakan Remotion dan sintesis audio DSP Python berbasis UI produk nyata. |
| [`motion-craft`](./skills/motion-craft/SKILL.md) | Motion Graphics Multi-Arketipe | Sistem arahan dan *kinetic craft* lintas-engine untuk 8 arketipe utama (UI morph, iklan brand-flip, editorial minimalis, lyric/AMV/pop 60fps, dunia kamera OS 3D, bumper LED panggung termasuk tirai palindrome `2:1`, film design-system prosedural, dan edit hybrid footage asli) plus bonus B-roll kolase kertas. Mendukung HyperFrames, Remotion, Motion Canvas, Revideo, Manim, GSAP/Playwright, Blender `bpy`, FFmpeg+Python, dan AE ExtendScript. |
| [`github-craft`](./skills/github-craft/SKILL.md) | Kebersihan GitHub, Dokumen & CI | Alur kerja profesionalisme GitHub menyeluruh: metadata repo, README bilingual bebas em-dash, kebersihan `.gitignore`/secret, Conventional Commits, workflow CI hijau, dan skrip audit PowerShell otomatis. |

---

## Struktur Repositori

```text
agent-skills/
├── README.md
├── README.id.md
├── LICENSE
└── skills/
    ├── github-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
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
    └── motion-craft/
        ├── SKILL.md
        ├── README.md
        ├── references/
        ├── assets/
        └── scripts/
```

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
