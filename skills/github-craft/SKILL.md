---
name: github-craft
description: >-
  End-to-end GitHub professionalism, repository hygiene, and publishing workflow. Use whenever creating
  a new GitHub repository, initializing git, committing or pushing code, opening pull requests or
  releases, writing or updating README.md/README.id.md, setting repo descriptions/topics/homepages,
  configuring GitHub Actions CI, or auditing and polishing a GitHub profile and repositories.
---

# GitHub Craft

Maintain a consistently senior, recruiter-ready, and open-source-grade GitHub presence across every repository action: creating repos, committing, pushing, writing docs, configuring CI, opening PRs/releases, and curating a GitHub profile.

## Hard Invariants (Never Cut)

1. **Code truth over assumptions.** Always inspect the actual repository tree, `package.json` / `requirements.txt`, schemas, routes, env usage, and existing docs before writing metadata or READMEs. Never leave framework boilerplate (such as `create-next-app`), inaccurate paths (such as `cd backend` when root is the backend), broken local links (`file:///`), or artificially narrow scope claims.
2. **Pre-push hygiene gate (mandatory before every push).** Never push tracked `node_modules/`, `dist/`, `.next/`, `venv/`, local `.db` files, or `.env` files containing credentials. Ensure `.gitignore` is solid and `.env.example` exists when env vars are used.
3. **Green-only CI truthfulness.** Never add a CI badge or claim CI passes without verifying the live GitHub Actions run completes with `conclusion=success`. Never silently rewrite unrelated app logic just to satisfy noisy pre-existing lint rules; run verified checks (`tsc --noEmit`, `prisma validate`, unit tests, build, `py_compile`) and report pre-existing lint debt separately.

## Default Heuristics (Override With Evidence)

These defaults keep repositories consistent and recruiter-ready. Follow the Override Protocol in `engineering-discipline` when an existing repo's convention, org policy, or user preference differs (name the heuristic and give 1 line of evidence).

1. **Zero em-dashes (`U+2014`) in metadata and docs.** Prefer `:`, commas, parentheses, or standard hyphens (`-`) in repo descriptions, READMEs, commit messages, PR descriptions, release notes, and profile bios unless the repo's established house style uses them.
2. **Complete repository metadata on day one.** For public showcase repos, prefer:
   - A crisp 1-sentence English `description` following `[Product Name]: [Core value / problem solved] built with [2-4 key technologies].`
   - `5-9` lowercase, hyphenated GitHub `topics` matching the real stack and domain.
   - A `homepage` URL prefixed with `https://` whenever a live demo or API exists.
   - A root `LICENSE` file (default: `MIT`, or another license matching project/org requirements).
   - Exercise, tutorial, or scratch repos kept **Private** or **Archived** when curating a public profile.
3. **Bilingual documentation and Conventional Commits.** Default to clean English `README.md` (with `English` · `Bahasa Indonesia` switcher + `README.id.md` for projects with Indonesian users) and Conventional Commits (`feat:`, `fix:`, etc.) unless the repository already uses a different language or commit convention.

---

## Workflows by Activity

### 1. Creating a New Repository (`gh repo create` / `git init`)

Before pushing the initial commit:
1. Ensure `.gitignore`, `LICENSE` (MIT by default), and `.env.example` (if env vars exist) are present.
2. Replace any scaffolded boilerplate `README.md` using [assets/README-EN-TEMPLATE.md](./assets/README-EN-TEMPLATE.md) (and [assets/README-ID-TEMPLATE.md](./assets/README-ID-TEMPLATE.md) when bilingual).
3. Add a lightweight, verified CI workflow from [assets/CI-TEMPLATES.md](./assets/CI-TEMPLATES.md) if the repo has tests, TypeScript, Prisma, Vite/Next build, or Python modules.
4. Create the repo and immediately apply metadata (`--description`, `--homepage "https://..."`, `--add-topic`). See [references/repo-metadata-and-hygiene.md](./references/repo-metadata-and-hygiene.md).
5. Make a clean initial commit (`chore: initialize <project> repository` or `feat: initial <project> implementation`), push, and verify CI turns green.

### 2. Everyday Commits & Pushes (`git commit` / `git push`)

Before running `git push`:
1. Run the local pre-push audit script:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.gemini\config\skills\github-craft\scripts\audit-github-repo.ps1" -RepoPath "."
   ```
2. Review `git status` and `git diff --cached`:
   - Confirm zero secrets, zero untracked temp files (`temp_*`, debug screenshots), and zero tracked dependency/build folders.
   - Use **Conventional Commits** (`feat:`, `fix:`, `docs:`, `ci:`, `refactor:`, `test:`, `chore:`). Details in [references/commits-prs-releases-and-ci.md](./references/commits-prs-releases-and-ci.md).
3. If routes, env vars, scripts, or setup steps changed, update `README.md` (and `README.id.md` if present) and `.env.example` in the same PR or push so docs never drift.
4. When pushing to a repo with automated bot commits (like a GitHub profile repo), run `git pull --rebase origin main` cleanly if push rejects on fast-forward.

### 3. Auditing or Polishing Existing Repos & GitHub Profile

When asked to audit or clean up an account or repo:
1. Run the audit script with `-Owner <username>` to inspect metadata, topics, licenses, homepages, em-dashes, and CI status.
2. Fix quick-win metadata via `gh repo edit` first (descriptions, `https://` homepages, topics, private visibility for exercise repos).
3. Standardize READMEs following [references/readme-and-writing-style.md](./references/readme-and-writing-style.md):
   - Align mismatched repo names vs. product codenames in both title and description (e.g., `# ProductName (repo-slug)`).
   - Replace broken local `file:///` links with relative repo links (`./PRD.md`).
   - Add crisp Mermaid architecture or workflow diagrams where helpful.
4. Untrack accidentally committed bloat (`git rm -r --cached --ignore-unmatch node_modules dist .env`) after writing a proper `.gitignore`.
5. Sync the profile README (`<username>/<username>/README.md`) so *Featured Projects*, live demo links, and *Tech Stack* icons reflect real active repositories.
6. Verify every live CI workflow run via `gh api /repos/<owner>/<repo>/actions/runs?per_page=1`. Remind the user about UI-only GitHub settings (Pinned Repositories, Profile Website if `gh` token lacks `user` scope).

### 4. Pull Requests, Issues & Releases

Read [references/commits-prs-releases-and-ci.md](./references/commits-prs-releases-and-ci.md) before opening PRs or publishing tags/releases:
- Structure PRs with `Summary`, `Changes`, `Verification` (exact commands run), and screenshots for UI changes.
- Use Semantic Versioning (`v1.0.0`) with categorized release notes (`Added`, `Changed`, `Fixed`) and zero em-dashes.

---

## Bundled Files

- [references/repo-metadata-and-hygiene.md](./references/repo-metadata-and-hygiene.md) - Naming, descriptions, topics, homepage rules, visibility hygiene, `.gitignore`, `.env.example`, and licensing.
- [references/readme-and-writing-style.md](./references/readme-and-writing-style.md) - Bilingual EN/ID standard, zero-em-dash writing rules, badges, Mermaid diagrams, and anti-boilerplate checklist.
- [references/commits-prs-releases-and-ci.md](./references/commits-prs-releases-and-ci.md) - Conventional Commits, PR/Release formatting, green-only CI rules, and profile synchronization.
- [references/safety-guardrails-and-hooks.md](./references/safety-guardrails-and-hooks.md) - `/careful` destructive-command rules, `/freeze` directory scope discipline, and optional `PreToolUse` hook pattern.
- [assets/README-EN-TEMPLATE.md](./assets/README-EN-TEMPLATE.md) - Ready-to-adapt English README starter.
- [assets/README-ID-TEMPLATE.md](./assets/README-ID-TEMPLATE.md) - Ready-to-adapt Indonesian README starter.
- [assets/CI-TEMPLATES.md](./assets/CI-TEMPLATES.md) - Proven GitHub Actions CI workflows for Node/TypeScript, Next.js/Prisma, Cloudflare Workers, Vite, and Python.
- [scripts/audit-github-repo.ps1](./scripts/audit-github-repo.ps1) - Automated PowerShell pre-push and GitHub metadata checker.
