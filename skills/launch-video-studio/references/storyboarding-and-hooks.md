# Storyboarding, Copywriting & Hook Engineering

## 1. Product-Truth Discovery (Do Before Writing Copy or Colors)

Never start from generic SaaS templates ("Revolutionize your workflow with AI ✨"). Extract facts straight from the user's product:

- **Visual Theme Fidelity:** If the product uses warm paper `#FAF8F5`, editorial serif + pastel cards (Craft.do / Notion / Padlet style), build the video in that exact light pastel palette. Only use dark cyberpunk/neon-slate when the product itself is dark-mode dev tooling.
- **Exact Vocabulary & Constraints:** Check existing guidelines (e.g., `DESIGN.md`, `README`, landing page copy):
  - Pronouns (e.g., consistent `"kamu"` vs `"Anda"`, or first/second-person English style).
  - Domain-specific bans (e.g., forbidden jargon, banned nicknames, no em-dashes `U+2014`, no misleading priority claims when backend queues are FIFO, no ephemeral rules/numbers the owner plans to change).
  - Real URLs, real route names (`/status`, `/kirim`, `/lapor`), real sample items, real categories.

---

## 2. The 3-Beat High-Retention Opening Hook (First 4–6 Seconds)

Viewers decide whether to keep watching within **0.5–1.5 seconds**. Never waste `f0–f45` on a slow gradient fade-in.

Structure Scene 0 (`0.0s – ~5.6s`) into **three overlapping beats**:

1. **Beat 1 - Immediate Tangible Anchor + Question (`0.0s – ~2.0s`):**
   - Bring the relatable "before" object or pain UI onto frame by `f2`–`f26` (e.g., an old cluttered manual form, spreadsheet, or messy inbox) + 2 tiny floating pain chips staggered at `f30` and `f46`.
   - Ask one short relatable question above it (6–8 words max).
2. **Beat 2 - Sharp Contrast + Clear Read Hold (`~1.8s – ~3.7s`):**
   - Swap to the contrasting punchline (e.g., *"No more forms with zero certainty."* / *"Bukan lagi lewat isian yang tanpa kepastian."*).
   - Whip the old UI cleanly off-screen with `DirectionalBlur` smear (`inCubic` exit).
   - **CRITICAL READ-TIME RULE:** Never let a full-sentence Beat 2 disappear in `< 0.50s` after words finish appearing. Lock **at least `0.75s–0.95s` (`45–57 frames @ 60fps`) of 100% opaque, sharp hold time** after the last word settles, then glide out smoothly over `~30 frames` (`0.50s`) while overlapping slightly (`10–15 frames`) with Beat 3's entrance!
3. **Beat 3 - Colorful Payoff & Transformation (`~3.5s – ~5.6s`):**
   - Radial depth-of-field pastel/product cards bloom around the transformation statement (aim for crisp rhythm or subtle rhyme: *"Dari formulir sederhana, kini jadi ruang yang berwarna."*).
   - Sweep a `HighlightSweep` behind the payoff word (`~0.8–1.0s` before scene exit) so the eye locks onto the payoff right before Title Reveal.

---

## 3. Macro 11-Scene Launch Arc (40–50 Seconds Total)

For a comprehensive product launch (`~45s`), pace scenes across clean 3.5–5.2s musical phrases so every feature breathes:

1. **S1 (`~5.5s`) - 3-Beat Hook:** Relatable problem -> contrast -> colorful shift.
2. **S2 (`~4.0s`) - Brand Title Reveal:** Bracketed lockup `[ icon + product ]` blooming out of blur -> 3 rapid rhythm chips (`Faster. Cleaner. Safer.`) rushing straight into the musical **BEAT DROP**.
3. **S3 (`~4.2s`) - Hero Living Showcase (Lands on Beat Drop!):** Full brand hero with animated sky/ambient assets + live card preview -> Mac cursor sweeps in smoothly, hovers, clicks primary CTA (`click ripple` zooms camera into next scene!).
4. **S4 (`~4.2s`) - Taxonomy / Capability Wall (`01`):** 3D tilted multi-row wall displaying all real categories/modules + highlighter editorial thesis.
5. **S5 (`~4.2s`) - Privacy / Core Architecture (`02`):** 3D tilted mechanism cards showing how the hard thing works (e.g., real-time scramble hash, sync engine, or pipeline diagram).
6. **S6 (`~5.0s`) - Live Interactive Flow (`03`):** High-res UI composer typing realistically (`typedSlice` + key ticks), selecting category/attachment thumbnail, pressing Submit.
7. **S7 (`~4.2s`) - Safeguards / Triage / Rules (`04`):** Clean moderation/validation card showing safe acceptance vs protective swipe-rejection (without feeling punitive) + secondary safety action.
8. **S8 (`~4.2s`) - Native Output Showcase (`05`):** Realistic render of where work actually lands (WhatsApp Channel card, Slack thread, PDF report, mobile screen) including media attachment + reply/poll thread.
9. **S9 (`~4.2s`) - Real-Time Status / Notifications (`06`):** Live thread tracker (`/status`) paired with native push notification `ding` banners sliding in on screen.
10. **S10 (`~3.4s`) - Bento Convergence (Pre-Finale Climax):** 6 concise feature tiles pull rapidly toward center, collapsing into an elevated circular Brand Disc -> white/pastel bloom right on the musical climax.
11. **S11 (`~3.0s`) - Bright Brand End Card (Natural Finale):** Logo wordmark + `WordBlurReveal` tagline (`"Short. Memorable. Rhyming."`) + primary dark ink URL pill (`domain.tld ->`) + subtle brand landscape base.

For shorter **25–30s Reels/TikTok**, trim S4, S7, or merge S8+S9 while keeping **S1 Hook -> S2/S3 Drop -> Core Interactive Demo -> S10 Bento -> S11 End Card**.

---

## 4. Copywriting Hygiene Checklist

- **Sentence economy:** Every slide or on-screen beat should be readable out loud cleanly in the exact duration it stays sharp on screen (`<= 3.5–4.5 words per second` max including cognitive scan).
- **Avoid unnatural phrasing:** Test multi-beat lines together sequentially (`Beat 1 -> Beat 2 -> Beat 3`). If Beat 2 & Beat 3 repeat the same noun ("form... form..."), refactor so each sentence advances the story cleanly.
- **Keep companion copy mutually exclusive:** When launching 1 video + 2 carousels side-by-side, assign distinct roles so captions never feel copy-pasted:
  - *Post A:* Origin story, warmth, why it changed, what it holds.
  - *Video (Middle):* Release excitement, invitation to watch the full reveal.
  - *Post B:* Step-by-step usage tutorial & community guidelines.
- **No AI slop tells:** Never drop floating emoji badges (`New ✨`), `v3.0` pills, fake percentages (`+340% productivity`), or gratuitous em-dashes (`U+2014`) if the brand forbids them.
