# Safety Guardrails & Runtime Hooks

Practical guardrails inspired by `/careful` and `/freeze` workflows to prevent accidental data loss, destructive git actions, or out-of-scope edits when agents run shell commands.

## 1. Destructive-Command Gate (`/careful` Rules)

Require **explicit user confirmation** (never run silently) before executing any of these:

| Category | High-Risk Commands / Patterns | Safer Alternative |
| :--- | :--- | :--- |
| Git history | `git push --force`, `git reset --hard`, `git clean -fd`, `git rebase` on shared branch | `git push --force-with-lease`, `git stash`, or create a backup branch first |
| File deletion | Recursive delete outside temp/build folders (`rm -rf`, `Remove-Item -Recurse -Force` on source/docs) | Inspect exact paths first, move to trash/archive, or confirm list |
| Database ops | `DROP TABLE`, `TRUNCATE`, `DELETE` without `WHERE`, remote migration apply on production DB | Test on local/staging D1/SQLite first and verify backup/export |
| Secrets & env | Printing raw `.env`, tokens, private keys, or pasting credentials into commits/logs | Check key names only (`(Get-Content .env) -replace '=.*','=***'`) |
| Production deploy | Unverified manual deploy bypassing CI, or pushing UI changes before localhost QA | Merge through PR + verified checks |

## 2. Directory Scope Lock (`/freeze` Discipline)

When fixing a bug, updating docs, or working inside a monorepo:

1. Declare the **allowed write scope** explicitly before editing (e.g., `docs/` only, or `skills/repo-diagram/` only).
2. Run `git status` and `git diff --stat` before committing to confirm **zero accidental edits** outside that scope.
3. Never modify generated reports, archival folders, or unrelated app code unless explicitly requested.

## 3. Optional Claude Code / Agent `PreToolUse` Hook Pattern

If your agent runtime supports shell pre-tool hooks, add a small deterministic guard script that blocks high-risk commands with exit code `2` until confirmed:

```js
// Example guard check (pseudo-policy for PreToolUse hook)
const BLOCKED = [
  /git\s+push\s+(?:--force|-f)\b/i,
  /git\s+reset\s+--hard\b/i,
  /git\s+clean\s+-[a-z]*f/i,
  /\b(?:DROP\s+TABLE|TRUNCATE\s+TABLE)\b/i,
  /\brm\s+-rf\s+(?:\/|~|\.\.)\b/i,
];
```

Keep hooks narrow and readable so they catch genuine disasters without blocking normal everyday builds and tests.
