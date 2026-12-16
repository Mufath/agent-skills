# README & Technical Writing Style Reference

## 1. Bilingual Convention (`README.md` + `README.id.md`)

- **Default primary `README.md`:** English (global engineering standard, consistent with English GitHub bio and repo descriptions).
- **Secondary `README.id.md`:** Matching Indonesian documentation for projects with Indonesian users, local domain context, or bilingual preference.
- Place a clean switcher directly under the `# Title`:

In `README.md`:
```html
<p>
  <strong>English</strong> · <a href="./README.id.md">Bahasa Indonesia</a>
</p>
```

In `README.id.md`:
```html
<p>
  <a href="./README.md">English</a> · <strong>Bahasa Indonesia</strong>
</p>
```

## 2. Writing & Tone Rules

- **Zero em-dashes (`U+2014`):** Never insert the Unicode em-dash character (`U+2014`). Use colons (`:`), commas, parentheses, or hyphens (`-`).
- **Accurate scope:** Describe what the architecture actually supports. If a prototype uses sample data from one city or organization, label it explicitly as sample/demo data instead of restricting the entire product's positioning.
- **Clarify repo vs. app naming:** If the GitHub repo slug differs from the app's brand name, state both in the title and opening sentence (e.g., `# SubSecond (Hebat-AutoSubmitter)` or `# NutriGuard MBG (endus-iot-mbg)`).
- **No hype or filler:** Skip generic AI buzzwords ("revolutionary", "seamlessly empowers", "cutting-edge next-gen"). State concrete architecture, capabilities, latency, protocols, and roles observed in the code.
- **No broken local links:** Never leave `file:///c:/...` or `file:///d:/...` paths in Markdown. Always convert to repo-relative paths (`./PRD.md`, `./docs/RUNBOOK.md`).

## 3. Standard README Section Order

1. **Title + Language Switcher + Compact Badges** (Live Demo, CI workflow status, License, 1-2 primary stack badges).
2. **Concise Summary** (2-3 sentences: what it is, who it serves, what stack powers it).
3. **Visual Preview / Screenshots** (if UI screenshots exist in GitHub assets or `docs/images/`).
4. **Key Features** (bullet points or a clean Module/Role table).
5. **Architecture or Flow Diagram** (Mermaid `flowchart LR` / `flowchart TB` for multi-layer, IoT, auth, or pipeline systems).
6. **Tech Stack / Project Structure** (compact tree showing real directories only).
7. **Getting Started / Local Setup** (exact commands matching `package.json` / `requirements.txt`, required env vars referencing `.env.example`, and seeded demo accounts if applicable).
8. **Testing / Verification** (exact test/typecheck commands).
9. **Deployment** (Vercel, Cloudflare Workers, or Windows launcher steps when relevant).
10. **License** (`Licensed under the [MIT License](./LICENSE).`).

## 4. Badge Hygiene

- Keep badges to **3-5 max** per README.
- Only include a GitHub Actions CI badge if `.github/workflows/ci.yml` exists and its latest run is **green**.
- Ensure live demo badge URLs use `https://`.
