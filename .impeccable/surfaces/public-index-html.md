---
version: 1
slug: "public-index-html"
primary_target: "public/index.html"
related_targets:
  - "public/styles.css"
  - "public/app.js"
  - "public/waves-bg.js"
---

# Surface Brief: TRH Client Content Calendar (/)

- **Scope & Mode:** Primary client-facing workspace (`Operate` mode).
- **Audience & Job:** TRH medical leadership checking monthly social video delivery across 4 departments (Sexology, Gynecology, General Medicine, Orthopedic) and 16 channels, inspecting monthly delivery totals in under 5 seconds, and opening live published posts in one click.
- **Constraints:** Pure white-labeled client experience on `/` (all agency tools isolated to `/admin` and `?scope=admin`). Zero mentions of bots, webhooks, APIs, ML, scrapers, or sample/preview terminology. Dual Ocean Dark (`data-theme="dark"`) and Clinical Light (`data-theme="light"`) themes paired with the WebGL1 "Waves" shader background, strict `>= 4.5:1` contrast via frosted slate/porcelain surfaces and protective scrims, max 3 body font sizes (`18px`, `14px`, `13px`) plus `22px` header wordmark, zero `< 13px` text, zero em-dashes or eyebrow kickers.

## Direction contract

THESIS: Float a dual-theme frosted clinical calendar workspace above the living WebGL1 "Waves" ocean shader so medical directors verify their monthly 100-reel and 16-long-video delivery in under five seconds with zero agency jargon.
OWN-WORLD: Synchronized Ocean Dark (`#031C26` abyssal ground, `rgba(8,25,36,0.82)` glass chrome, `rgba(9,30,44,0.88)` cells, `#5AD2F4` ocean cyan accent, `#EAF9FF` ink) and Clinical Light (`#EAF9FF` porcelain scrim, `rgba(255,255,255,0.86)` frosted chrome, `rgba(255,255,255,0.94)` cells, `#1B6CA8` medical cerulean accent, `#06202C` ink) paired with `Public Sans` (`tabular-nums`).
STORY: A clinic director opens `/`, reads the above-calendar Monthly Delivery Overview strip (`Reels & Shorts`, `Weekly Long Videos`, `Publishing Today`, and conditional `Pending / Rescheduling`), clicks any summary metric or department filter to narrow the view, inspects Week 1 to 4 Long Video status pills in Channels, and clicks `Watch Live Post` in one step.
FIRST VIEWPORT: Single-line 62px frosted header (sidebar toggle, brand title, `Today` + period navigation, search, `Month | Week | Schedule | Channels`, Light/Dark theme switcher, `Export CSV`) over a 276px frosted filter sidebar beside the floating Monthly Delivery Overview strip and Month grid.
FORM: Clinical Ocean Dual-Theme Calendar Shell floating over a paused-aware WebGL1 Waves background (`#031C26`, `#1B6CA8`, `#5AD2F4`, `#EAF9FF`).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
