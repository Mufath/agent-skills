# JSON-IR & Fail-Closed Validation

Inspired by deterministic diagram compilers (such as structured JSON-IR pipelines), treat `DIAGRAM_DATA` as the **single source of truth** rather than letting an LLM blindly emit fragile HTML or unverified node coordinates.

## 1. Fail-Closed Workflow

Always run these steps in order before handing off a diagram:

1. **Extract real repo evidence:** Gather exact entrypoints, routes, schemas, crons, webhooks, and helper callers from disk.
2. **Author `DIAGRAM_DATA` (JSON-IR):** Populate `repo`, `branch`, `summary`, `views[]`, and `nodes{}` with real file/directory paths and verified `connections.in` / `connections.out`.
3. **Run the deterministic validator:**
   ```bash
   node skills/repo-diagram/scripts/validate-diagram.mjs docs/architecture-diagram.html --root .
   ```
   Pass `--strict` in CI or PR checks to fail on warnings too.
4. **Render & inspect in a real browser:** Verify ELK layout routing, Light/Dark contrast, click-to-inspect drawer links, and PNG/SVG/PDF export.

## 2. What `validate-diagram.mjs` Enforces

| Check | Level | Why It Matters |
| :--- | :--- | :--- |
| Required top-level schema (`repo`, `branch`, `summary`, `views`, `nodes`) | Error | Prevents blank explorer crashes |
| Valid view types (`flowchart`, `sequence`, `er`, `state`) and unique IDs | Error | Avoids broken tab state |
| Zero raw HTML tags (`<br>`, `<div>`, `<b>`, etc.) in Mermaid source | Error | Preserves `securityLevel: 'strict'` & GitHub portability |
| Reserved Mermaid node IDs (`end`, `graph`, `class`, `style`, etc.) | Error | Stops silent Mermaid parser failures |
| Dangling `connections.in` / `connections.out` node references | Error | Catches ghost nodes and stale renames |
| Every `paths[].path` exists on disk (when `--root` is supplied) | Error | Blocks hallucinated files and stale paths |
| Overview (`L1`) node count guideline (warn if `> 22` or `< 6`) | Warning | Keeps diagrams readable without spaghetti |
| Concise edge labels (`<= 4` words) | Warning | Prevents clipped pills and wide corridors |
| Non-standard semantic layer names | Warning | Keeps semantic color palette consistent |
| Em-dash (`U+2014`) inside Mermaid source | Warning | Preserves clean repository style |
| Public-mode checks (`--public` / `audience: "public"`): missing `techStack`, filenames/extensions, auth headers, cron schedules, table counts, exact patch versions, leaked `paths[]` | Warning | Keeps public portfolio/social diagrams friendly and reconnaissance-safe |

## 3. PR / Change-Verification Gate

When a pull request adds routes, tables, external SDKs, or removes folders:

1. Update `DIAGRAM_DATA` (and README Mermaid if committed).
2. Re-run `node validate-diagram.mjs docs/architecture-diagram.html --root .`.
3. Treat any missing-path or dangling-edge failure as a **blocking CI issue**, just like a failing type check.
