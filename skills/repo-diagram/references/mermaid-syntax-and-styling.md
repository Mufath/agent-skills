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

### A. L1 System Overview (`flowchart TB`)
```mermaid
flowchart TB
    subgraph layer_client ["Client Layer"]
        web_ui["Astro Pages & React UI"]
    end

    subgraph layer_api ["API & Security Layer"]
        sec_mw["Security & CSRF Middleware"]
        api_router["Hono API Routes"]
    end

    subgraph layer_data ["Data Layer"]
        db_main[("Cloudflare D1 (SQLite)")]
    end

    subgraph layer_ext ["External Services"]
        oauth_google["Google OAuth 2.0"]
        media_cdn["Cloudinary Media"]
    end

    web_ui -->|"HTTPS / JSON"| sec_mw
    sec_mw --> api_router
    api_router -->|"Drizzle ORM"| db_main
    api_router -.->|"OIDC Login"| oauth_google
    web_ui -.->|"Signed Upload"| media_cdn

    classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0C4A6E
    classDef backend fill:#E0E7FF,stroke:#4F46E5,stroke-width:1.5px,color:#1E1B4B
    classDef data fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px,color:#14532D
    classDef external fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F
    classDef security fill:#FFE4E6,stroke:#E11D48,stroke-width:1.5px,color:#881337

    class web_ui client
    class api_router backend
    class sec_mw security
    class db_main data
    class oauth_google,media_cdn external
```

### B. L2 Request / Integration Flow (`sequenceDiagram`)
Keep participant count `<= 6`, use `autonumber`, and show both happy path and critical guard/failure branch (`alt`/`else`).

### C. L3 Schema (`erDiagram`)
Focus on **core tables and keys** (3-6 key columns per table, not every single timestamp column unless critical). Quote attribute comments only if needed and avoid spaces inside attribute names.

### D. L3 Lifecycle (`stateDiagram-v2`)
Use clear lowercase state names matching the real DB enum values (`pending`, `approved`, `rejected`, `published`, `takedown`), always showing `[*]` start and terminal states.
