# SSOT Registry, Audit Tagging & Requirements Traceability

## 1. Zero-Guessing Evidence Rules

An APSI/SRS report loses credibility the moment a diagram claims a feature, table, or endpoint exists when it does not.
- Inspect the real codebase, database schema/migrations, route definitions, config files, and test suites before writing.
- Use automated extraction scripts (e.g., counting LOC, endpoints per role, tables, tests into `scripts/audit-metrics.csv`) instead of estimating numbers by eye.
- Tag **every** behavior, endpoint, or diagram node explicitly when gaps exist:
  - **`[AS-BUILT]`**: verified present in current source code.
  - **`[PLANNED PATCH]`**: recommended remediation or upcoming enhancement not yet merged.
  - **`[OUT OF SCOPE]`**: intentionally excluded from the current release.

## 2. Locked SSOT ID Taxonomy

Define all prefixes once in `index.qmd` and reuse them identically across prose, tables, diagrams, and test cases:

| Prefix | Meaning | Example |
| :--- | :--- | :--- |
| `ROL-xx` | Internal user role / actor | `ROL-01` Public, `ROL-02` Member, `ROL-03` Moderator |
| `EXT-xx` | External system / third-party API | `EXT-01` Google OIDC, `EXT-02` Object Storage |
| `PB-xx` | Business process (As-Is / To-Be) | `PB-01` Submission & Intake |
| `MOD-xx` | Functional module | `MOD-03` Messaging & Media |
| `FR-xx` | Functional requirement | `FR-04` Create submission |
| `NFR-xx` | Non-functional requirement (measurable!) | `NFR-02` p95 API latency < 300ms |
| `UC-xx` | Use case | `UC-04` Submit message |
| `P-xx` | DFD process number | `P-3.0` Process submission |
| `DS-xx` | DFD data store | `DS-02` Messages Table |
| `API-xx` | REST/RPC endpoint | `API-11` `POST /api/messages` |
| `SEQ-xx` | Sequence diagram ID | `SEQ-02` Media Upload & Submit |
| `ACT-xx` | Activity diagram ID | `ACT-02` Submission Triage |
| `AUD-xx` | Pre-release / code audit finding | `AUD-01` Missing atomic state guard |
| `TC-xx` | Test case (`TC-AUD-xx` for regression) | `TC-AUD-01` Concurrent approve returns `409` |

Rules:
- Never recycle a retired ID for a different concept.
- Never abbreviate a module name differently between chapters (use the exact SSOT label).
- Make every `NFR-xx` testable with a concrete metric (avoid vague words like "fast", "secure", "user-friendly").

## 3. Audit Finding Registry (`AUD-xx`) Format

Structure each audit finding objectively so engineering can act on it directly:

| Field | Guidance |
| :--- | :--- |
| **ID & Title** | `AUD-01`: Missing atomic state-machine guard on moderation actions |
| **Severity** | `Kritis` / `Tinggi` / `Menengah` / `Rendah` (based on data integrity, safety, security, or uptime impact) |
| **Evidence Location** | Exact file path + endpoint ID (`worker/routes/admin.ts`, `API-15..API-18`) |
| **Root Cause & Impact** | What fails concretely (e.g., concurrent clicks double-increment strikes) |
| **Target Patch** | Concrete minimal fix tagged `[PLANNED PATCH]` |
| **Definition of Done** | Linked regression test case (`TC-AUD-01` passes with expected HTTP status and DB state) |

## 4. Requirements Traceability Matrix (RTM)

Place the consolidated RTM in the final chapter (`10-rtm-audit.qmd`) to prove completeness in both directions (forward: no unimplemented requirement; backward: no undocumented orphan code):

| `PB` | `MOD` | `FR` | `UC` | `P` (DFD) | `API` | `SEQ` / `ACT` | `AUD` | `TC` | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PB-01` | `MOD-03` | `FR-04` | `UC-04` | `P-3.0` | `API-11` | `SEQ-02`, `ACT-02` | `AUD-04` | `TC-04`, `TC-AUD-04` | `[AS-BUILT]` + `[PLANNED PATCH]` |

Audit checks before finalizing RTM:
1. Every `FR-xx` appears in at least one `UC-xx`, `API-xx`, and `TC-xx`.
2. Every `AUD-xx` maps to at least one `TC-AUD-xx` regression test.
3. No broken cross-chapter IDs (run a quick regex grep across all `.qmd` files checking every cited `FR-`/`API-`/`AUD-`/`TC-` exists in `index.qmd` or its defining chapter).
