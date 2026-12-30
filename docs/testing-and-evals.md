# Testing in Claude Code, Codex & Live LLM Evals

Step-by-step guide to smoke-test `Mufath/agent-skills` across coding agents (**Claude Code** and **OpenAI Codex**) and run periodic trigger evaluations against a real LLM.

---

## 1. Test in Claude Code

### Step 1: Install into a clean test project (or globally)
Project-scoped (recommended for testing so unrelated work stays clean):
```bash
git clone https://github.com/Mufath/agent-skills.git
mkdir -p ./test-sandbox/.claude/skills
cp -R ./agent-skills/skills/context-grounding ./test-sandbox/.claude/skills/
```
Or install via `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill context-grounding
```
*(Global install target: `~/.claude/skills/<skill-name>/`.)*

### Step 2: Run a 3-point smoke test in a fresh session
Always start a **new Claude Code session** inside `./test-sandbox` so prior chat history does not bias routing:
1. **Trigger test (`shouldTrigger`):** Paste a `shouldTrigger` prompt from [`evals/golden-prompts.json`](../evals/golden-prompts.json). Confirm Claude Code loads the matching `SKILL.md` before acting.
2. **Disambiguation test (`shouldNotTrigger`):** Paste the matching `shouldNotTrigger` prompt in another fresh session. Confirm the skill does **not** falsely override its neighbor.
3. **Deliverable & script check:** Grade the output against every `passCriteria` item and run any bundled validator/test (e.g., `node skills/repo-diagram/scripts/validate-diagram.mjs ...` or `node skills/living-ui-craft/scripts/anti-slop-scan.mjs ...`).

### Step 3: Record platform friction
Check whether any shell command in the tested skill assumes PowerShell (`pwsh`) vs Bash, or references a tool name unique to one host. Keep notes if you plan to adjust the skill.

---

## 2. Test in OpenAI Codex

### Step 1: Install into `.agents/skills/` (or `~/.codex/skills/`)
Project-scoped (works cleanly across Codex and other compatible agents):
```bash
mkdir -p ./test-sandbox/.agents/skills
cp -R ./agent-skills/skills/repo-diagram ./test-sandbox/.agents/skills/
```
Or install via `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill repo-diagram
```

### Step 2: Run the same fresh-session smoke test
Inside `./test-sandbox`, start a fresh Codex session and verify:
1. **Trigger & non-trigger routing:** Test closely related pairs first (`business-ops-erp` vs `realtime-auction-queue` vs `backend-architecture`, and `geospatial-web-map` vs `spatial-360-twin`).
2. **Zero-dependency script portability:** Confirm helpers and tests run cleanly inside Codex's sandbox:
   ```bash
   node --test skills/<skill-name>/scripts/*.test.mjs
   ```
3. **Evidence & safety checks:** Confirm the agent respects `SKILL.md` constraints (zero em-dashes, no skipped verification, explicit uninspected boundaries).

---

## 3. Free Deterministic Benchmark (Every Commit)

Run this anytime with zero API keys (already enforced in 3-OS CI):
```bash
node scripts/eval-triggers.mjs --strict
```
This BM25/TF-IDF lexical check verifies frontmatter disambiguation across all 18 skills (`shouldTrigger` Top-1 and `shouldNotTrigger` rejection).

---

## 4. Periodic Evaluation With a Real LLM

### Option A: Zero-Cost Manual Audit (no API key needed)
1. Export the current skill catalog and golden prompts:
   ```bash
   node scripts/eval-triggers.mjs --emit-prompt > evals-input.json
   ```
2. Open a **fresh chat** in Claude, ChatGPT, or Gemini (no prior history).
3. Ask the model to pick the single best skill name (or `none`) for every `shouldTrigger` and `shouldNotTrigger` prompt using **only** `name` + `description`.
4. Score Top-1 accuracy (target `>= 90%`) and false triggers (target `<= 5%`).

### Option B: Automated Script Locally (`scripts/eval-triggers-llm.mjs`)
Always preview token usage with `--dry-run` first:
```bash
node scripts/eval-triggers-llm.mjs --dry-run
```
Then run against your chosen provider (Node 22 built-in `fetch`, zero extra packages):

**Gemini (PowerShell / Bash):**
```powershell
$env:EVAL_PROVIDER="gemini"; $env:GEMINI_API_KEY="your-key"
node scripts/eval-triggers-llm.mjs --min-accuracy 90 --max-false-trigger 5
```
```bash
EVAL_PROVIDER=gemini GEMINI_API_KEY="your-key" \
  node scripts/eval-triggers-llm.mjs --min-accuracy 90 --max-false-trigger 5
```

**OpenAI:**
```bash
EVAL_PROVIDER=openai OPENAI_API_KEY="your-key" \
  node scripts/eval-triggers-llm.mjs --model gpt-4o-mini --min-accuracy 90 --max-false-trigger 5
```

**Anthropic:**
```bash
EVAL_PROVIDER=anthropic ANTHROPIC_API_KEY="your-key" \
  node scripts/eval-triggers-llm.mjs --model claude-haiku-4-5-20251001 --min-accuracy 90 --max-false-trigger 5
```

### Option C: Scheduled / On-Demand GitHub Actions (`eval-llm.yml`)
1. Go to **GitHub -> Settings -> Secrets and variables -> Actions -> New repository secret**.
2. Add **one** secret: `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY`.
3. Open **Actions -> Live LLM Trigger Eval -> Run workflow** (`workflow_dispatch`).
   - Run with `dry_run: true` first to verify setup cleanly.
   - Then run with `dry_run: false` and your chosen provider.
4. Optional: uncomment the monthly `schedule` cron block in `.github/workflows/eval-llm.yml` (`0 2 1 * *`) once a secret is configured.

---

## 5. Avoid Overfitting Your Eval Suite

Once a month, test **3-5 casual, unscripted prompts** (mixing Indonesian and English, avoiding exact words copied from `SKILL.md` descriptions). Whenever a real prompt misfires, tighten the competing skills' YAML `description` boundaries and add the fixed case to `evals/golden-prompts.json`.

---

## 6. Recorded Verification Log

### `2026-12-30` (`v1.2.0`)
- **3-OS CI (`ubuntu-latest`, `windows-latest`, `macos-latest`):** Passed ([run `52800061731`](https://github.com/Mufath/agent-skills/actions/runs/52800061731)).
- **Live LLM Trigger Eval (`gemini-3.5-flash-lite`, `delay=4200ms`, `retries=4`):** `18/18 (100.0%)` positive Top-1 accuracy, `0/18 (0.0%)` false triggers, `0` invalid/error responses (retry recovered 8 transient HTTP `503` spikes) ([run `52799118170`](https://github.com/Mufath/agent-skills/actions/runs/52799118170)).
- **Manual isolated smoke tests (fresh session per prompt, zero shared chat history):**
  - **Claude Code (`.claude/skills/`):** `context-grounding` (brief + `CONTEXT.md`), `realtime-auction-queue` (design + `5/5` built-in tests), `spatial-360-twin` (single-context WebGL viewer + `5/5` tests + 12-node validator).
  - **OpenAI Codex (`.agents/skills/`):** `geospatial-web-map` (MapLibre corridor app + dual GeoJSON validator pass), `business-ops-erp` (multi-tenant POS/ledger spec + PostgreSQL DDL + minor-unit pricing math), `llm-app-integration` (Telegram webhook bot + strict JSON/grounding/injection guards + `6/6` tests).
  - *Scope note:* The remaining 12 skills are verified via 3-OS CI, deterministic lexical evals, and the live LLM trigger eval, not yet manually smoke-tested end-to-end inside Claude Code or Codex.
