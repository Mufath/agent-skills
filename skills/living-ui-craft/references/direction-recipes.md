# Living Direction Recipes (Concrete Palettes & Typography)

Pick **one** coherent direction grounded in the product's actual identity so interfaces never drift into generic purple-blue AI slop or sterile gray SaaS templates.

---

## Recipe 1: Warm Paper & Tactile Ink *(Craft.do / Community / Editorial)*
Best for: student/community portals, knowledge bases, note tools, indie writing apps.
- **Canvas flow (zero-seam):** Sky `#BCE6FF` -> `#E8F6FF` -> Warm Butter `#FDF6E4` -> Soft Lavender `#F2EEFF` -> Mint Footer `#E6F4EB`
- **Ink:** Primary `#141210`, Secondary `#57534E`, Muted `#78716C`
- **Accents:** Ink pill `#141210` over pastel, Cobalt `#1D4ED8` for form focus/links
- **Pastel note cards:** Mint `#9EE2B4`, Sky `#B9E6FE`, Lavender `#D9D6FE`, Butter `#FEF0C7`, Rose `#FFE4E8`, Orange `#FFDCB8`
- **Typography:** `Fraunces` (editorial display, selective italic) + `Plus Jakarta Sans` (body) + `JetBrains Mono` (`tabular-nums`)
- **Texture & Physics:** `.paper-grain` (desktop-only), `.btn-tactile`, gentle card tilt (`-1deg`/`1deg`), overlapping dual-cards.

---

## Recipe 2: Apple-Clean Frost & Precision Ink *(Modern Product / Developer / Utility)*
Best for: SaaS dashboards, diagram explorers, productivity apps, developer platforms, launch portals.
- **Canvas:** Crisp alabaster `#F5F5F7` (Light) | Deep charcoal-slate `#0B1120` (Dark)
- **Chrome:** `.glass-chrome` (`saturate(180%) blur(18px)`, specular inner top highlight `inset 0 1px 0 rgba(255,255,255,0.72)`)
- **Ink:** Primary `#1D1D1F` (Light) / `#F5F5F7` (Dark), Secondary `#6E6E73` / `#94A3B8`
- **Accents:** System Blue `#0071E3` (hover `#0077ED` / `#005BB5`) paired with calm semantic tints (`#DCFCE7`/`#15803D`, `#FEF3C7`/`#92400E`, `#FEE2E2`/`#B91C1C`)
- **Typography:** `Bricolage Grotesque` or `-apple-system, 'Plus Jakarta Sans'` (`letter-spacing: -0.025em`) + `JetBrains Mono` (`tabular-nums`)
- **Details:** Squircle-feel radii (`14px` controls, `22px` cards, `28px` sheets), sliding pill segmented controls (`useSlidingPill`), quiet `1px` hairlines (`rgba(0,0,0,0.08)`), zero noisy gradients.

---

## Recipe 3: Sunlit Botanical & Calm Health *(Wellness / Sustainability / Local Brands)*
Best for: climate/air apps, wellness trackers, local F&B, educational platforms.
- **Canvas flow:** Warm Linen `#FAF7F2` -> Soft Sage `#EAF3EC` -> Pale Mist `#E4EFEA`
- **Ink:** Deep Forest Ink `#122019`, Secondary `#43574C`, Muted `#64766C`
- **Accents:** Botanical Green `#1B6B45` (primary), Warm Clay/Terracotta `#C26538` (secondary highlight)
- **Typography:** `Fraunces` (display) + `Inter` / `Plus Jakarta Sans` (body) + `JetBrains Mono` (metrics)
- **Details:** Rounded organic photography framing, quiet pill tags, gentle vertical breathing rhythm.

---

## Recipe 4: Dark Obsidian Studio *(Creative Tools / Audio / Night-Mode Dashboards)*
Best for: IDE themes, audio/video editors, analytics command centers, developer tooling.
- **Canvas:** Obsidian `#0A0B0E` with subtle radial ambient anchor near edge (never full-screen glowing purple soup!)
- **Elevated Surface:** `#12141A` / `#181B23` with crisp `1px` border `rgba(255,255,255,0.08)`
- **Ink:** Primary `#F4F5F7`, Secondary `#9CA3AF`, Muted `#6B7280`
- **Accents:** Single surgical accent (e.g., Warm Amber `#F59E0B`, Electric Ice `#38BDF8`, or Emerald `#34D399` at `< 5%` surface area)
- **Typography:** Tight grotesque (`Bricolage Grotesque` / `Geist` / `Inter`) + `JetBrains Mono` (`tabular-nums`)
- **Details:** Unified translucent sidebar/topbar chrome, crisp keyboard shortcut caps (`kbd`), smooth compositor hover highlights.

---

## Recipe 5: Modular Bento Widget Board *(Optional: Telemetry & Glanceable Dashboards)*
Best for: mobile-first dashboards, weather/air/health trackers, IoT control panels, KPI snapshots where users scan status in under 2 seconds.
- **Canvas:** Neutral grouped background (`#F2F2F7` light) with tight consistent bento gaps (`12px-16px`) and continuous squircle radii (`22px-26px`).
- **2-Tier Card Contrast (avoid flat all-white grids AND washed pastel cards):**
  - **Atmospheric / Hero Widgets:** Rich solid system colors (e.g., cobalt `#0A84FF`, emerald `#059669`, amber `#f59e0b` with **dark ink**, crimson `#e11d48`) with translucent inner chips (`white/15` on dark fills, `black/10` on amber). Never fill an entire card with weak pastel washes (`bg-green-50`, `bg-red-50`).
  - **Data / Action Widgets:** Pure `#FFFFFF` surface, whisper-soft shadow (`0 4px 20px rgba(0,0,0,0.04)`), hairline `1px solid rgba(0,0,0,0.04)`.
- **Typography & Controls:** System sans (`SF Pro` / `Inter`) with tight display numerals (`32px-40px` bold **`tabular-nums`**) and automatic unit/currency conversions paired inline so users avoid mental math. Use single-track segmented controls (`useSlidingPill`) instead of rows of loose filter pills ("chip soup").

---

## Quick Anti-Generic Sanity Check (Before Writing CSS)
1. **Can you name the physical material?** (Warm paper, frosted glass, linen, matte obsidian.) If not, it will look AI-generic.
2. **Are headings tighter (`-0.02em` to `-0.03em`) and numbers `tabular-nums`?**
3. **Do buttons feel tactile on hover/press (`transform` spring) instead of static color swaps?**
4. **Do tabs/segmented controls slide smoothly (`useSlidingPill`) instead of snapping?**
5. **Is there at least one human detail** (real sample copy, interactive prop, or tailored card composition) instead of 3 cloned placeholder icon cards?
