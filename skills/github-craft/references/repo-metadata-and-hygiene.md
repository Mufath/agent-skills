# Repository Metadata & Hygiene Reference

## 1. Repository Description Formula

Keep descriptions to **1 concise English sentence (90-160 characters)** with **zero em-dashes**:

```text
[Product Name]: [Core purpose or user value] built with [2-4 primary technologies].
```

Examples:
- `NEXORA: Business Operating System & BI platform for retail SMEs with POS, inventory, purchasing, cashflow, demand forecasting, and recommendations.`
- `SubSecond: Serverless zero-browser assignment auto-submitter for UNAIR Hebat e-learning built on Cloudflare Workers & Durable Objects.`
- `Crowdsensed hyper-local air quality & microclimate monitoring platform for urban EV fleets, built with SwiftUI (Swift 6) & an interactive web prototype.`

Avoid:
- Leaving description empty (`null`).
- Overly vague 2-word descriptions (`Business Intelligence`, `My project`).
- Em-dashes (`U+2014`).

## 2. GitHub Topics (`5-9` Tags)

Apply lowercase kebab-case topics via `gh repo edit <owner>/<repo> --add-topic "t1,t2,..."`:
- **2-3 Core Stack tags:** `nextjs`, `typescript`, `python`, `swiftui`, `cloudflare-workers`, `prisma`, `supabase`
- **2-3 Domain tags:** `business-intelligence`, `iot`, `mqtt`, `pharmacy`, `air-quality`, `desktop-app`, `agent-skills`
- **1-2 Notable Feature/Tool tags:** `recharts`, `better-auth`, `pywebview`, `durable-objects`, `tailwindcss`

## 3. Homepage URL Rules

- Always include the `https://` protocol (e.g., `https://app.vercel.app`, never `app.vercel.app`).
- Verify the URL matches the actual live deployment or API before setting it.
- Leave empty for CLI tools, desktop apps, or local libraries without a web page.

## 4. Visibility & Portfolio Curation

- **Public:** Production apps, portfolio prototypes, open-source tools, libraries, curated skills, and profile repo (`<user>/<user>`).
- **Private (or Archived):** GitHub Skills exercises, tutorial clones, unfinished scratchpads, and test repos.
  ```powershell
  gh repo edit <owner>/<repo> --visibility private --accept-visibility-change-consequences
  ```

## 5. `.gitignore` & Secret Hygiene

Verify every repository has a `.gitignore` covering at least:
- **Node/TS:** `node_modules/`, `dist/`, `.next/`, `out/`, `.turbo/`, `coverage/`
- **Python:** `__pycache__/`, `*.pyc`, `venv/`, `.venv/`, `*.egg-info/`
- **Secrets & Local Data:** `.env`, `.env.local`, `.env.*.local`, `.dev.vars`, `*.db`, `*.db-journal`
- **OS/Editor:** `.DS_Store`, `Thumbs.db`

If build outputs or `.env` were accidentally committed earlier:
1. Add `.gitignore` first.
2. Untrack without deleting local copies:
   ```powershell
   git rm -r --cached --ignore-unmatch node_modules dist .next .env
   ```
3. Keep `.env.example` (or `.dev.vars.example`) tracked with safe placeholder values only. If real credentials were ever committed to a public repo, immediately warn the user to rotate them.

## 6. Licensing

- Default to a root `LICENSE` file using the **MIT License** with the current year and author name (`Muhammad Fathurrabbany Muhasiby (Mufath)`) unless the project explicitly uses another license.
- Verify GitHub recognizes `spdx_id: MIT` after pushing.

## 7. Public Web SEO & Binary Asset Hygiene (Optional)

For deployed public web apps (SPAs, landing pages, portfolios):
- Include `robots.txt`, `sitemap.xml`, `<link rel="canonical">`, Open Graph / Twitter metadata, and clean `favicon`/`apple-touch-icon` links.
- Remove commented verification placeholders (e.g., commented `google-site-verification` meta tags) once HTML file or DNS verification is active.
- Avoid committing identical copies of large binary logos/images across multiple folders (`public/`, `src/assets/`, `native/`); keep one canonical source or copy during build.
