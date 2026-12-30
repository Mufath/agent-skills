# Public Showcase Mode (Safe & Friendly Diagrams)

Use **Public Showcase Mode** whenever an architecture diagram leaves your private team repo (social media posts, Instagram carousels, blog articles, portfolios, landing pages, or public READMEs for private apps).

*Keep the default **Internal Engineering Mode** for private docs, onboarding, and PR reviews where exact file paths, headers, and schedules help engineers debug fast.*

## 1. Why Public Mode Exists

A detailed internal diagram cannot break into a properly hardened app by itself, but it gives outsiders free reconnaissance clues: exact filenames, custom auth header names, cron timing, database table counts, and pinned package versions. Public Showcase Mode keeps the **story and tech stack crystal clear** for readers while stripping low-value internal exposure.

## 2. Redaction Rules (Internal -> Public)

| Detail | Internal Mode (Default) | Public Showcase Mode |
| :--- | :--- | :--- |
| Node labels | `Admin API (admin.ts)` | `Admin API` or `Moderation Service` |
| Source paths / repo links | Required (`blob/main/...`) | Omitted (`paths: []`) |
| Auth / webhook headers | `X-Webhook-Token` | `Signed Webhook` or `Session Auth` |
| Cron schedules | `Daily Cron (0 19 * * *)` | `Scheduled Daily Job` or `Periodic Cleanup` |
| Database sizing | `Relational DB (19 tables)` | `Relational DB (Cloudflare D1)` |
| Dependency versions | `hono@4.13.19` / `v4.13.16` | `Hono` (broad stack name only) |
| Branch / private slug | `org/private-app` + `main` | Display title (e.g. `System Overview`) |
| Manual channels | `WhatsApp Channel (manual copy)` | `Messaging Channel (manual publish)` |

## 3. Include a Friendly Tech Stack Summary

Public readers always ask *"what stack powers this?"*. Include an optional top-level `techStack` array inside `DIAGRAM_DATA` (without exact patch versions):

```json
{
  "audience": "public",
  "title": "Community Board Platform",
  "repo": "Community Board",
  "branch": "",
  "summary": "High-level public architecture showing how submissions move from web portals to moderated publishing.",
  "techStack": [
    { "layer": "Frontend", "items": ["Astro", "React", "Tailwind CSS"] },
    { "layer": "Backend", "items": ["Hono", "Cloudflare Workers"] },
    { "layer": "Data & Media", "items": ["Cloudflare D1", "Object Media CDN"] },
    { "layer": "Auth & Safety", "items": ["OAuth 2.0", "Bot Verification", "Web Push"] }
  ],
  "views": [],
  "nodes": {}
}
```

When exporting to **Markdown / README / social copy**, place a concise Tech Stack table right below the Mermaid diagram:

| Layer | Stack Used |
| :--- | :--- |
| Frontend | Astro, React, Tailwind CSS |
| Backend | Hono, Cloudflare Workers |
| Data & Media | Cloudflare D1, Object Media CDN |
| Auth & Safety | OAuth 2.0, Bot Verification, Web Push |

### Optional Friendly Mermaid Stack Strip

If you are sharing **only a single image** (no companion Markdown table), render a clean, unconnected summary subgraph at the bottom of your Markdown diagram or rely on the HTML explorer's automatic **Tech Stack bar + PNG export footer** (rendered automatically whenever `techStack` is present).

```mermaid
flowchart TB
  user_actor(("User"))
  web_app["Web Portal"]
  api_srv["API Gateway"]
  db_main[("Relational DB")]
  ext_hook["Webhook Provider"]

  user_actor -->|"Browses & submits"| web_app
  web_app -->|"HTTPS JSON"| api_srv
  api_srv -->|"Parameterized queries"| db_main
  ext_hook -->|"Signed Webhook"| api_srv
```

## 4. Validate Before Publishing

Run the validator with `--public` (or set `"audience": "public"` in `DIAGRAM_DATA`, which enables the checks automatically):

```bash
node skills/repo-diagram/scripts/validate-diagram.mjs docs/public-architecture.html --public --strict
```

The public check flags:
- Missing or empty `techStack` summary
- Source filenames or extensions inside Mermaid labels (`.ts`, `.tsx`, `.js`, `.py`, `.go`, `.sql`, `.jsonc`, `.env`, etc.)
- Specific security/webhook header names (`X-Webhook-Token`, `X-API-Key`, `X-Signature`, `Bearer `, etc.)
- Raw 5-field cron expressions (`0 19 * * *`, `*/5 * * * *`, etc.)
- Exact DB table counts (`19 tables`) and pinned patch versions (`pkg@1.2.3`, `v4.13.16`)
- Skips missing `paths[]` warnings because public exports intentionally omit private file paths

## 5. Companion Caption Checklist

Before posting publicly, double-check:
1. No secrets, tokens, internal URLs, or private repo slugs appear in the title, nodes, drawer summaries, or PNG footer.
2. Third-party services are named accurately only where appropriate (avoid revealing paid quota-limited vendor details if you are worried about abuse).
3. You state briefly that the diagram is a **high-level public overview** (internal files, security headers, and schedules intentionally omitted).
