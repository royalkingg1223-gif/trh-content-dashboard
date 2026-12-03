# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary user (Client):** TRH medical leadership and clinic managers checking monthly social video delivery across their 4 departments without needing technical training or Notion navigation.
- **Secondary user (Agency team on `/admin`):** Content coordinators and automation scripts scheduling monthly videos, updating account handles, and logging live post URLs.

## Product Purpose

Provide a crystal-clear, Google Calendar-style monthly delivery tracker for TRH so the client immediately understands:
1. What is scheduled, publishing today, or already live across every day, week, and month.
2. Exact monthly progress toward **25 Reels/Shorts per department (100/month)** and **1 Long Video per week per department (4/department, 16/month)**.
3. Direct, one-click clickable links to every published post across all **16 managed accounts** (YouTube Channel, Instagram Personal, Instagram Department, Facebook Page for each of the 4 departments).

## Positioning

A zero-clutter, white-labeled client calendar portal on `/` that reads like Google Calendar rather than a complex spreadsheet or project-management database, paired with a separate `/admin` operations console so clients never see internal bot, API, or automation details.

## Operating Context

- **4 Medical Departments:** Sexology, Gynecology, General Medicine, Orthopedic.
- **16 Social Channels:** 4 per department (`YouTube Channel`, `Instagram Personal`, `Instagram Department`, `Facebook Page`).
- **Monthly Cadence:** 25 Reels/Shorts per category (combining Personal IG + Department IG and short-form cross-posts = 100/month) plus 4 Weekly Long Videos per category (16/month), scheduled in `Asia/Kolkata` (IST).
- **Client vs. Agency Separation:** `/` serves exclusively the pure, read-only Client Calendar Portal. `/admin` serves Agency Operations (create/edit items, update the 16 handles, inspect webhook logs).

## Capabilities and Constraints

- Existing Node.js 24 + `node:sqlite` REST server (`server.js`, `src/server.js`, `src/db.js`).
- Pure client privacy constraint: `/` must **never** display internal tool names, bot names, API integrations, ML costs, webhook URLs, or "sample/preview" developer disclaimers.
- Responsive across desktop (wide calendar rail + main grid) and mobile (`390x844` drawer/compact controls).
- Dark theme explicitly requested by the user, with a Google Calendar workspace layout: left sidebar (mini-calendar, 4 department checkboxes, quota summary) + main `Month / Week / Schedule` calendar grid and account/deliverable inspection.

## Brand Commitments

- **Organization:** TRH Medical Network
- **Tone:** Calm, clear, executive, non-technical medical clinic reporting.
- **Visual Direction:** Dark-theme Google Calendar workspace (`/` client portal) with instant legibility.

## Evidence on Hand

- Seeded realistic schedules for November 2026 (completed 100 Reels + 16 Long Videos) and December 2026 (116 scheduled/published items across the 4 departments and 16 accounts) in `src/seed.js`.
- Verified backend API and webhook pipeline in `tests/api.test.js` (5 passing tests).

## Product Principles

1. **Calendar first, spreadsheets optional:** The primary view is a familiar Google Calendar layout (`Month`, `Week`, and `Schedule` list) so any client understands their posting schedule in 5 seconds.
2. **White-labeled client clarity:** Plain human language only on `/`; all agency mechanics live separately on `/admin`.
3. **One-click live proof:** Every published calendar event surfaces a direct clickable **Watch Live** link without digging through menus.
4. **Instant department & channel filtering:** Toggling any of the 4 departments or 4 platform roles updates the calendar, mini-calendar markers, and quota progress immediately.

## Accessibility & Inclusion

- WCAG AA contrast across dark surfaces (`>= 4.5:1` for body text and event labels), keyboard-navigable calendar cells, accessible modal dialogs, and `prefers-reduced-motion` support.
