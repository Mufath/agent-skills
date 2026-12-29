# PRODUCT.md

Keep this file focused on **product truth** (who it serves, what job each screen does, and what must stay honest). Keep colors, typography, shadows, and component tokens in `DESIGN.md`.

## Product Identity
- **Name:** `<Product Name>`
- **One-liner:** `<Concrete problem solved in one plain sentence. Zero hype.>`
- **Primary language(s):** `<en | id | bilingual>`
- **Platform / surface:** `<web app | marketing site | mobile PWA | admin dashboard | desktop widget>`

## Audience & Context
- **Primary user:** `<Who uses this daily and what device/connection they are on>`
- **Secondary user:** `<Moderator, admin, buyer, or reviewer>`
- **Emotional register:** `<Calm utility | Warm community | Editorial trust | Focused studio>`

## Page Intent Map

Classify every key route so agents design the right surface rather than defaulting every screen to a landing page:

| Route | Intent (`persuade` / `operate` / `read` / `experience`) | Primary Task | Success Condition |
| :--- | :--- | :--- | :--- |
| `/` | `persuade` | Understand value & start first action | User reaches primary action in `<= 2` clicks |
| `/app` | `operate` | Complete core daily workflow | Low fatigue, fast scan, inline validation |
| `/docs` | `read` | Find accurate answer or reference | Clear hierarchy, readable line length (`<= 70ch`) |
| `/admin` | `operate` | Review, moderate, or configure safely | Zero accidental destructive actions |

## Voice & Copy Rules
- **Do say:** `<Direct, grounded words used by real users>`
- **Never say:** `<Hype clichés, vague AI buzzwords, internal DB/crypto jargon>`
- **Punctuation:** Zero em-dashes (`U+2014`); prefer `:`, commas, parentheses, or `-`.

## Hard Product Constraints
- **Real data only:** Never invent fake growth stats, testimonials, or unverified uptime numbers.
- **Trust & privacy:** `<e.g., anonymous sender protection, explicit consent, no PII in share cards>`
- **Auth / gating:** `<e.g., dev-only mock state required to preview gated routes locally>`
