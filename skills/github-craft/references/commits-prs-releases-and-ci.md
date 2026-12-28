# Commits, PRs, Releases, CI & Profile Sync Reference

## 1. Conventional Commits

Format: `<type>(<optional-scope>): <imperative lowercase summary>` (max ~72 chars, no trailing period, no em-dashes).

| Type | When to use |
| :--- | :--- |
| `feat` | New user-facing feature or module |
| `fix` | Bug fix |
| `docs` | README, guides, LICENSE, comments, diagrams |
| `ci` | GitHub Actions workflows or build pipelines |
| `refactor` | Code restructuring without behavior change |
| `test` | Adding or updating automated tests |
| `chore` | Tooling, `.gitignore`, `.env.example`, dependency updates |

Examples:
- `feat(pos): add QRIS payment reconciliation flow`
- `docs: add bilingual README (EN/ID) and MIT license`
- `ci: add Prisma validation and TypeScript typecheck workflow`
- `chore: untrack build artifacts and add .gitignore`

## 2. Pull Requests & Releases

### PR Description Template
```markdown
## Summary
- Concise bullet list of what changed and why.

## Changes
- Key files or modules updated.

## Verification
- Exact commands executed and observed results (e.g., `npm test`, `npx tsc --noEmit`).
```

### Semantic Versioning & Releases
- Tag format: `vMAJOR.MINOR.PATCH` (e.g., `v1.0.0`, `v1.2.1`).
- Group changelog notes under `Added`, `Changed`, `Fixed`, and `Security`.
- Use `gh release create v1.0.0 --title "v1.0.0" --notes "..."` for polished milestones.

## 3. Green-Only CI Policy

1. Inspect `package.json` / `requirements.txt` and test locally before committing `.github/workflows/ci.yml`.
2. Choose fast, deterministic, zero-secret verification steps:
   - **Node / Pure JS:** `node --test ...`
   - **TypeScript / Workers:** `npm ci`, `npm run typecheck`, `npm test`
   - **Next.js / Prisma:** `npm ci`, `npx prisma validate`, `npx prisma generate`, `npx tsc --noEmit`, unit tests (pass a safe dummy `DATABASE_URL` env var in CI)
   - **Vite Frontend:** `npm install` + `npm run build`
   - **Python Desktop/Web:** `python -m compileall -q ...` (plus `pytest` if unit tests exist)
3. After pushing `.github/workflows/ci.yml`, **always check the live run**:
   ```powershell
   gh api "/repos/<owner>/<repo>/actions/runs?per_page=1" --jq '.workflow_runs[0] | "\(.status) \(.conclusion)"'
   ```
4. If an existing repo fails `eslint` due to pre-existing code debt outside the current task scope, do **not** silently alter app logic to hide lint errors and do **not** leave a red CI badge. Keep CI focused on the verified passing gates (`prisma validate`, `tsc --noEmit`, unit tests) and report the pre-existing lint issues clearly to the user.

### Hardened CI/CD & Production Deploy Rules

- Set `permissions: contents: read` at the workflow root and `persist-credentials: false` on `actions/checkout@v4`.
- Add `concurrency` with `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` so stale PR runs cancel while active `main` deploys finish safely.
- Split `verify` and `deploy` jobs, passing built static assets (`dist/`) via `upload-artifact` / `download-artifact` with `retention-days: 1` and setting `environment: production` on the deploy job.
- Fail fast with an explicit error message if required deployment secrets (e.g., `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) are unset.
- In production-facing web repos, include tests verifying that static header files (`public/_headers`) match runtime CSP headers and that any dev-only auth/bypass route fails closed in production and on non-loopback hosts.

## 4. GitHub Profile Synchronization

Whenever shipping a major new project or completing a portfolio cleanup:
1. Update `<username>/<username>/README.md`:
   - Keep *Featured Projects* synced with the top 4-6 polished repos and their `https://` live demo URLs.
   - Keep *Tech Stack* icons aligned with languages/frameworks actually used across public repos.
   - Preserve automated marker blocks (such as `<!-- cool-readme:start -->` ... `<!-- cool-readme:end -->` or snake/bonsai widgets).
2. Rebase before pushing if GitHub Actions bots commit periodically to the profile repo (`git pull --rebase origin main`).
3. Note any UI-only items the CLI cannot edit without extra OAuth scopes (Pinned Repositories, Profile Website field when `user` scope is absent).
