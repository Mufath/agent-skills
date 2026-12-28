# Mermaid Syntax Safety, Semantic Styling & Recipes

## 1. Strict Syntax Safety Rules (Prevent Broken Renders)

Most broken AI-generated Mermaid diagrams fail on tiny parser edge cases. Check every rule below:

1. **Always quote node labels** whenever they contain spaces, parentheses, brackets, slashes, colons, dots, ampersands, quotes, or punctuation:
   - Good: `api_gw["Hono API (Workers)"]`
   - Bad: `api_gw[Hono API (Workers)]` (breaks parser on `(` and `)`)
2. **Avoid HTML tags inside labels** (`<br/>`, `<b>`, `<i>`, `<small>`) for maximum portability across strict Mermaid/GitHub/editor renderers. Use concise plain text labels (3-6 words max). Put extra detail in the inspector drawer or Component-to-Path table.
3. **Never use Mermaid reserved keywords as node IDs.** Forbidden IDs include:
   `end`, `graph`, `flowchart`, `subgraph`, `style`, `class`, `classDef`, `linkStyle`, `click`, `default`, `direction`, `call`, `href`, `state`, `note`, `loop`, `alt`, `opt`, `par`.
   Use descriptive `snake_case` IDs like `end_node`, `state_store`, `auth_layer`, `api_router`.
4. **Keep subgraph titles quoted with an explicit ID:**
   - Good: `subgraph layer_api ["API & Domain Layer"]`
   - Bad: `subgraph API & Domain Layer`
5. **Quote edge labels that contain special chars (`()`, `/`, `:`, `&`, `+`)** and keep them <= 4 words:
   - Good: `web_ui -->|"HTTPS / JSON"| api_router`
   - Bad: `web_ui -->|HTTPS / JSON (with cookies)| api_router`
6. **Avoid `direction` clashes inside deeply nested subgraphs** unless you verify the rendered layout; prefer one clean top-level direction (`flowchart TB` for layered architectures, `flowchart LR` for data pipelines).
7. **Always close every `subgraph` with `end`.** Count openings and closings explicitly.
8. **Avoid double quotes inside double-quoted labels.** Replace inner quotes with single quotes or rewrite cleanly.
9. **Database cylinder syntax:** `db_main[("PostgreSQL (Primary)")]` (quotes inside parentheses!).
10. **Keep diagram arrows clean:** use `-->` for primary sync flow, `-.->` for async/optional/shared-type dependencies, and `<-->` sparingly for bidirectional sync.

## 2. Accessible Semantic `classDef` Palettes

Avoid neon glows and harsh rainbow boxes. Use crisp, high-contrast semantic colors where each hue clearly identifies one architectural layer.

### Palette A: Light Paper (Default for READMEs, Light Docs & Print)

```mermaid
classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0C4A6E
classDef backend fill:#E0E7FF,stroke:#4F46E5,stroke-width:1.5px,color:#1E1B4B
classDef data fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px,color:#14532D
classDef external fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F
classDef security fill:#FFE4E6,stroke:#E11D48,stroke-width:1.5px,color:#881337
classDef infra fill:#F1F5F9,stroke:#475569,stroke-width:1.5px,color:#0F172A
```

### Palette B: Dark Slate (For Dark Docs / Dark Mode Explorer)

```mermaid
classDef client fill:#0C4A6E,stroke:#38BDF8,stroke-width:1.5px,color:#E0F2FE
classDef backend fill:#312E81,stroke:#818CF8,stroke-width:1.5px,color:#E0E7FF
classDef data fill:#14532D,stroke:#4ADE80,stroke-width:1.5px,color:#DCFCE7
classDef external fill:#78350F,stroke:#FBBF24,stroke-width:1.5px,color:#FEF3C7
classDef security fill:#881337,stroke:#FB7185,stroke-width:1.5px,color:#FFE4E6
classDef infra fill:#1E293B,stroke:#94A3B8,stroke-width:1.5px,color:#F1F5F9
```

Assign classes cleanly at the bottom (easier to maintain than `:::class` clutter on edges):
```mermaid
class web_ui,pwa_sw client
class api_router,mod_service backend
class db_main data
class oauth_ext,storage_ext external
class auth_guard security
class ci_cd,cron_job infra
```

Keep subgraph container boxes neutral and quiet (soft dashed border, light translucent background) so the colored nodes stand out:
```mermaid
style layer_client fill:#F8FAFC,stroke:#CBD5E1,stroke-width:1px,color:#334155
style layer_backend fill:#F8FAFC,stroke:#CBD5E1,stroke-width:1px,color:#334155
style layer_data fill:#F8FAFC,stroke:#CBD5E1,stroke-width:1px,color:#334155
style layer_external fill:#FFFBEB,stroke:#FDE68A,stroke-width:1px,color:#92400E
```

## 3. Clickable Node Directives (`click`)

For GitHub-hosted repositories (replace `owner`, `repo`, `branch`):
```mermaid
click web_ui "https://github.com/owner/repo/tree/main/src/pages" "Open frontend pages"
click api_router "https://github.com/owner/repo/blob/main/worker/index.ts" "Open API entrypoint"
click db_main "https://github.com/owner/repo/blob/main/worker/db/schema.ts" "Open database schema"
```

Important rendering caveats:
- Some strict renderers (including Mermaid `securityLevel: 'strict'` and certain GitHub embeds) **disable or sandbox `click` links**.
- **Best practice for Markdown/README:** include `click` directives for tools that honor them **and** always place the clickable Markdown Component-to-Path table right beneath the diagram so navigation works everywhere.
- **Best practice for Interactive HTML Explorer:** keep Mermaid at `securityLevel: 'strict'` (no unsafe script execution inside diagrams) and bind click events cleanly in JavaScript against rendered SVG `[id*="flowchart-<nodeId>-"]` node elements to open the rich side drawer.

## 4. Clean Recipes by Diagram Type

### A. L1 Story-Map System Overview (`flowchart TB`)
Start with human actors at the top (`(("..."))`), flow downward through portals, middleware/API routes, pure logic/helpers, and real data stores, and keep external dependencies outside owned-code boxes:

```mermaid
flowchart TB
    actor_user(("User"))
    actor_admin(("Admin"))

    subgraph layer_client ["Portals & UI"]
        web_ui["Submit Portal (KirimPortal.tsx)"]
        admin_ui["Admin Queue (ModerationQueuePanel.tsx)"]
    end

    subgraph layer_api ["Worker API & Middleware"]
        sec_mw["Security & Session MW (auth.ts)"]
        msg_api["Messages API (messages.ts)"]
        admin_api["Admin API (admin.ts)"]
        auth_api["Auth API (auth.ts)"]
    end

    subgraph layer_logic ["Shared Rules & Helpers"]
        triage_lib["Triage Rules (shared/triage.ts)"]
        crypto_lib["Crypto & Sessions (crypto.ts)"]
    end

    subgraph layer_data ["Data Store"]
        db_main[("Cloudflare D1 (schema.ts)")]
    end

    oauth_google["Google OAuth 2.0"]
    media_cdn["Cloudinary Media"]
    wa_channel["WhatsApp Channel"]

    actor_user -->|"Submits"| web_ui
    actor_admin -->|"Reviews"| admin_ui
    web_ui -->|"HTTPS / JSON"| sec_mw
    admin_ui -->|"Session cookie"| sec_mw
    sec_mw --> msg_api
    sec_mw --> admin_api
    sec_mw -.->|"Signs in"| auth_api
    auth_api -->|"Hashes email"| crypto_lib
    auth_api -.->|"OIDC login"| oauth_google
    msg_api -.->|"Scores risk"| triage_lib
    msg_api -->|"Saves message"| db_main
    admin_api -->|"Updates status"| db_main
    admin_api -.->|"Manual copy"| wa_channel
    web_ui -.->|"Signed upload"| media_cdn

    classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0C4A6E
    classDef backend fill:#E0E7FF,stroke:#4F46E5,stroke-width:1.5px,color:#1E1B4B
    classDef data fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px,color:#14532D
    classDef external fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F
    classDef security fill:#FFE4E6,stroke:#E11D48,stroke-width:1.5px,color:#881337
    classDef infra fill:#F1F5F9,stroke:#475569,stroke-width:1.5px,color:#0F172A

    class actor_user,actor_admin,web_ui,admin_ui client
    class msg_api,admin_api,auth_api backend
    class sec_mw security
    class triage_lib,crypto_lib infra
    class db_main data
    class oauth_google,media_cdn,wa_channel external
```

### B. L2 Request / Integration Flow (`sequenceDiagram`)
Keep participant count `<= 6`, use `autonumber`, and show both happy path and critical guard/failure branch (`alt`/`else`).

### C. L3 Schema (`erDiagram`)
Focus on **core tables and keys** (3-6 key columns per table, never mix populated tables with empty bare boxes) and **declare entities before relationships** so Mermaid places hub tables cleanly without diagonal lines cutting across other boxes. Quote attribute comments only if needed and avoid spaces inside attribute names.

### D. L3 Lifecycle (`stateDiagram-v2`)
- Use clear lowercase state names matching real DB enum values (`pending`, `approved`, `rejected`, `published`, `takedown`).
- When showing 2+ independent entities in one chart, wrap **each** entity in its own composite state (`state "Order Lifecycle" as order_life { ... }`). Alias duplicate DB enum names cleanly (`state "rejected" as cap_rejected`) instead of attaching an external `note right of`, which stretches sibling composite containers vertically with dead whitespace.
- Keep transition labels concise (`<= 3` words) and use `state: { curve: 'basis', nodeSpacing: 44, rankSpacing: 52, padding: 12 }` for smooth, balanced UML state curves (avoid `curve: 'linear'` on `stateDiagram-v2`, which looks jagged).

### E. Clean Layout & Anti-Spaghetti Rules
- **Use Mermaid v11 `@mermaid-js/layout-elk` (`layout: 'elk'`) for `flowchart TB` architecture maps** (with automatic fallback to `dagre` when offline/unavailable). ELK produces the crisp, symmetrical, 90-degree orthogonal routing with straight perpendicular arrowheads seen in GitHub's native Mermaid viewer. Avoid `curve: 'stepBefore'` under `dagre`, because its final horizontal jog bends vertical arrowheads sideways above target boxes.
- **Avoid unnecessary `~~~` invisible link hacks or premature subgraph-to-node shortcuts when using ELK**; let direct `node --> node` edges sit naturally so ELK balances rows symmetrically around the central data store and external services.
- **Give every edge and ER relationship label a solid capsule pill background** (`fill: var(--surface); stroke: var(--border); opacity: 1`) so arrows never cut unreadably behind floating text.
- **Declare Mermaid `svg` pixel `width`/`height` explicitly from `viewBox`** inside HTML explorers so `position: absolute` pan/zoom containers never collapse SVGs to Chromium's `300px` fallback width.
- **Drive Dark Mode cleanly via `theme: 'base'` + `themeVariables` + ER `.row-rect-odd`/`.row-rect-even` CSS overrides** rather than hardcoding light inline `style` lines on subgraphs.
