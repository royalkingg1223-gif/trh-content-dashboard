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

THESIS: Present monthly agency video deliverables as a simple, Notion-style database workspace (Calendar cards, List table, Departments & Channels, and right-hand Side Peek) floated cleanly over the WebGL1 "Waves" shader so medical leaders understand their monthly schedule at first glance.
OWN-WORLD: Synchronized Ocean Dark (`#031C26` abyssal ground, `rgba(8,25,36,0.82)` glass header/intro, `rgba(9,30,44,0.88)` cells, `rgba(13,41,59,0.92)` calendar cards, `#5AD2F4` ocean cyan accent, `#EAF9FF` ink) and Clinical Light (`#EAF9FF` porcelain scrim, `rgba(255,255,255,0.86)` frosted chrome, `rgba(255,255,255,0.94)` cells, `#FFFFFF` cards, `#1B6CA8` medical cerulean accent, `#06202C` ink) paired with `Public Sans` (`tabular-nums`).
STORY: A clinic director opens `/`, reads the Monthly Content Calendar intro and above-calendar Monthly Delivery Overview strip, clicks any department pill (`All`, `Sexology`, `Gynecology`, `General Medicine`, `Orthopedic`) or view tab (`Calendar`, `List`, `Departments & Channels`), reads full video titles on calendar cards, and clicks `Watch Live` or opens the Side Peek drawer.
FIRST VIEWPORT: Clean 56px frosted top bar (`TRH Content Calendar`, Light/Dark theme switch, `Export CSV`) over a centered 1360px Notion page flow: intro block, Monthly Delivery Overview strip, unified database toolbar (view tabs, `Today < > December 2026`, search, 1-click department pills, format/channel/status selects), and readable Notion calendar cards.
FORM: Notion-style Database Workspace floating over a paused-aware WebGL1 Waves background (`#031C26`, `#1B6CA8`, `#5AD2F4`, `#EAF9FF`).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
