# github-craft

A global AI agent skill for maintaining **senior-grade GitHub professionalism, repository hygiene, and publishing workflows** across every git and GitHub action: creating repos, committing, pushing, writing bilingual docs, configuring green-only CI, opening PRs/releases, and curating a GitHub profile.

---

## Sample Output

Real output from running `scripts/audit-github-repo.ps1` on `Mufath/agent-skills` (raw log: [`examples/sample-audit-output.txt`](./examples/sample-audit-output.txt)):

![Sample outputs bento showcase](../../assets/previews/sample-outputs-showcase.svg)

**Example Prompt -> Output:**
- **Prompt:** `"Audit this repo before I push and make sure the README, metadata, and CI are clean."`
- **What you get:** Pre-push `audit-github-repo.ps1` report, updated zero-em-dash bilingual README (`README.md` + `README.id.md`), `gh repo edit` metadata commands (description, 5-9 topics, `https://` homepage), and verified green-only GitHub Actions CI.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/github-craft/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/github-craft/
```

Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill github-craft
```

Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\github-craft" "$env:USERPROFILE\.gemini\config\skills\github-craft"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/github-craft/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Core GitHub professionalism standards and activity workflows (new repo, commit/push, audit/polish, PRs/releases) |
| `references/repo-metadata-and-hygiene.md` | Description formula, 5-9 topics, `https://` homepage rules, visibility curation, `.gitignore`, secrets, and MIT licensing |
| `references/readme-and-writing-style.md` | Bilingual EN/ID standard, zero-em-dash writing rules, Mermaid diagrams, and anti-boilerplate checklist |
| `references/commits-prs-releases-and-ci.md` | Conventional Commits, PR/Release templates, green-only CI verification, and profile README sync |
| `assets/README-EN-TEMPLATE.md` | Ready-to-adapt English README starter |
| `assets/README-ID-TEMPLATE.md` | Ready-to-adapt Indonesian README starter |
| `assets/CI-TEMPLATES.md` | Verified GitHub Actions CI workflows for Next.js/Prisma, Cloudflare Workers, pnpm, Node `node:test`, and Python |
| `scripts/audit-github-repo.ps1` | Automated PowerShell pre-push and live GitHub metadata/CI auditor |
