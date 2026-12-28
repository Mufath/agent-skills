# Formal Monochrome Diagram Standards (UML 2.5, BPMN 2.0, DFD, ERD)

## 1. Why Formal Diagrams Must NOT Look Like a Rainbow

Colorful pastel/neon boxes look appealing in web dashboards or marketing decks, but in **academic theses, IEEE papers, Enterprise Architect/Visual Paradigm references, and printed SRS/APSI books**, rainbow diagrams fail three professional checks:
1. **Color carries zero standard UML/BPMN meaning** (readers waste time decoding why Actor A is purple, Service B is blue, and DB C is green).
2. **Poor grayscale print legibility** (medium blue, green, and purple boxes turn into muddy matching grays on laser printers).
3. **Visual fatigue** across 15-30 consecutive figures in a single Word/PDF report.

## 2. Default Corporate Monochrome Palette

Use **one calm, print-safe palette across every single diagram** in the report:

| Role | Fill | Stroke | Width | Text Color |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas / Background** | `#FFFFFF` | none | - | `#0F172A` |
| **Primary Node (Task, Class, Entity, Lifeline, Process)** | `#FFFFFF` | `#1E293B` | `1.2-1.5px` | `#0F172A` |
| **Container / Pool / System Boundary** | `#FFFFFF` | `#1E293B` | `1.5px` | `#0F172A` |
| **Swimlane / Subtle Group Header** | `#F8FAFC` / `#F1F5F9` | `#475569` | `1px` | `#0F172A` |
| **Activation Bar / Header Accent (optional tint)** | `#E2E8F0` | `#334155` | `1px` | `#0F172A` |
| **Secondary / Helper Note / Stereotype Box** | `#F8FAFC` | `#64748B` | `1px` dashed | `#334155` |
| **Primary Arrow / Association / Lifeline** | none | `#1E293B` | `1.2px` | `#0F172A` |
| **Return / Async / Planned-Patch Edge** | none | `#475569` | `1.2px` dashed | `#334155` |
| **Optional Single Accent (use sparingly, <= 10% area)** | `#F1F5F9` or `#EFF6FF` | `#1E3A5F` | `1.5px` | `#0F172A` |

**Hard bans for formal APSI/SRS Draw.io files:**
- **NO** rainbow per-lifeline headers (sky, cobalt, indigo, mint, emerald all in one sequence diagram).
- **NO** purple/green/yellow/red/pink filled BPMN task boxes or gateways.
- **NO** drop shadows (`shadow="0"` always), gradients, or glow effects.
- **NO** `shape=note2` yellow tabs for UML `alt`/`opt`/`loop` frames.
- **NO** decorative emojis or colorful badges inside formal shapes.

**How to show `[PLANNED PATCH]` or Error Paths without rainbow colors:**
- `[PLANNED PATCH]`: **dashed border** (`dashed=1;dashPattern=5 4;strokeWidth=1.5;strokeColor=#1E3A5F;fillColor=#F8FAFC;`) + explicit `[PLANNED PATCH]` prefix in text.
- Error / Reject End Event (BPMN): standard **thick outer circle** (`strokeWidth=3.5;fillColor=#FFFFFF;strokeColor=#0F172A;`) + clear label (`422 Auto-Reject`).
- Legend: place one crisp, compact monochrome legend strip in the bottom-left corner when combining `[AS-BUILT]` solid vs `[PLANNED PATCH]` dashed borders.

## 3. Notation Standards by Diagram Type

### A. Sequence Diagram (OMG UML 2.5)
- **Headers:** uniform white rectangle (`#FFFFFF`, stroke `#1E293B`, `rounded=0` or subtle `arcSize=4`) with stereotype (`<<boundary>>`, `<<control>>`, `<<entity>>`, `<<actor>>`). Use the **exact same color** on every header.
- **Lifelines:** vertical dashed line `#64748B` (`dashPattern=6 4`, `strokeWidth=1`).
- **Activation bars:** narrow `10-12px` white or `#E2E8F0` vertical bar (`strokeColor=#1E293B`, `rounded=0`).
- **Combined fragments (`alt`, `opt`, `loop`, `ref`):** use Draw.io's native **`shape=umlFrame`** (pentagonal top-left operator tab, white/transparent fill, `#1E293B` `1.2px` border) with dashed horizontal divider `#475569` separating `[guard]` vs `[else]`.
- **Messages:**
  - Sync call: solid arrow with filled triangle (`endArrow=block;endFill=1;strokeColor=#1E293B;`).
  - Async signal: solid arrow with open arrowhead (`endArrow=open;endFill=0;`).
  - Return message: dashed arrow with open arrowhead (`dashed=1;endArrow=open;endFill=0;strokeColor=#475569;`).
  - Number sequentially (`1:`, `2:`, `3a:`, `3b:`) with `labelBackgroundColor=#FFFFFF` so text never crosses lines unreadably.

### B. BPMN 2.0 (OMG / Camunda Standard)
- **Pools & Swimlanes:** horizontal white/faint-gray (`#FFFFFF` / `#F8FAFC` alternating) with vertical rotated header label, sharp `#334155` borders.
- **Start Event:** thin circle (`strokeWidth=1.5`, `#FFFFFF` fill, `#0F172A` border).
- **Intermediate Event:** double circle (`shape=mxgraph.bpmn.shape;perimeter=ellipsePerimeter;outline=catching;`).
- **End Event:** thick circle (`strokeWidth=3.5`, `#FFFFFF` fill, `#0F172A` border).
- **Task / Sub-process:** rounded white rectangle (`arcSize=10`, `#FFFFFF`, stroke `#1E293B`, `1.2px`).
- **Gateway (XOR `X`, AND `+`, OR `O`):** white diamond (`rhombus`) with explicit centered symbol (`X` for exclusive decision, `+` for parallel fork/join). Never leave gateways blank or yellow.
- **Sequence flow:** solid orthogonal (`rounded=0`) connector. **Message flow** (crossing pools): dashed line with open circle start (`startArrow=oval;startFill=0;dashed=1;endArrow=open;`).

### C. Use Case Diagram (OMG UML 2.5)
- **System boundary:** sharp white rectangle with top-centered system name.
- **Actors:** native Draw.io UML stick figure (`shape=umlActor;fillColor=#FFFFFF;strokeColor=#1E293B;`) placed outside the boundary (primary actors left, secondary/external systems right).
- **Use cases:** white ellipses (`#FFFFFF`, stroke `#1E293B`, `1.2px`).
- **Relationships:** solid straight lines for actor association; dashed arrows with open head for `<<include>>` and `<<extend>>` stereotypes.

### D. Activity Diagram (OMG UML 2.5)
- Vertical swimlanes (`#FFFFFF` / `#F8FAFC` alternating), solid black filled initial node (`#0F172A`), bullseye final node (`shape=doubleEllipse` or inner black circle), rounded white action nodes (`arcSize=20`), white decision diamonds with explicit bracketed guards (`[valid]` / `[invalid]`), and solid black fork/join bars (`6px` tall).

### E. DFD Level 0 / Level 1 (Gane-Sarson or Yourdon-DeMarco)
Pick **one** notation across the entire report and never mix:
- **External Entity:** sharp white rectangle (`rounded=0`, `#FFFFFF`, `#1E293B`).
- **Process:** rounded box with top ID header (`P-1.0`, Gane-Sarson) OR crisp circle (Yourdon-DeMarco).
- **Data Store:** open-right rectangle with left ID box (`DS-01 | messages`).
- **Data Flow:** orthogonal arrows labeled with **noun phrases** (`submission_payload`, `moderation_decision`), never verbs.

### F. CDM / PDM (Crow's Foot ERD)
- White table boxes (`#FFFFFF`, `#1E293B`), faint `#F1F5F9` header strip with bold entity/table name, explicit `PK` / `FK` / `UK` tags, SQL types on PDM only (omit physical types and join tables on CDM!).
- Standard Crow's Foot markers (`ERzeroToMany`, `ERmandOne`, `ERoneToMany`, `ERzeroToOne`), orthogonal lines (`rounded=0`), zero crossing tangles where avoidable.

### G. Class Diagram (UML BCE / Domain)
- Standard 3-compartment UML rectangle (`rounded=0`, `#FFFFFF`, `#1E293B`): Stereotype + Name | Attributes (`-` private, `+` public, type) | Methods (`+method(args): ReturnType`).
- Proper arrowheads: inheritance (hollow triangle), realization (dashed + hollow triangle), aggregation (hollow diamond), composition (filled diamond), dependency (dashed open arrow).

### H. Low-Fidelity Wireframes
- Neutral grayscale only (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`, `#94A3B8`, `#1E293B`), crisp grid alignment, annotated numbered callouts (`[1]`, `[2]`, `[3]`) matching the prose table below.

## 4. Typography & Print Export Checklist

- **Font family:** single clean sans-serif across all diagrams (`Arial`, `Liberation Sans`, or `Inter`).
- **Minimum font sizes:** title `13-14pt` bold, headers `10.5-11pt` bold, body/edge labels `9.5-10.5pt` regular (must remain legible when scaled down to A4 printable width `~15-16 cm`!).
- **Margins & aspect ratio:** keep diagrams compact (~`1.3:1` to `2.2:1` landscape or clean portrait); if wider than `2.4:1`, split into two sub-diagrams rather than shrinking text to microscopic specks on A4 paper.
- **Export settings:** PNG at `scale=2` (or vector SVG/PDF if target renderer supports it cleanly) with transparent/white background and `16-24px` outer border padding.
- **Grayscale sanity check:** mentally (or with image preview) verify every distinction still holds in black-and-white!
