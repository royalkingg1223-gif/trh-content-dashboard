---
name: TRH Content Calendar
description: Dual Ocean Dark and Clinical Light medical scheduling workspace floated above a WebGL1 Waves shader canvas for TRH Medical Network's 4 departments and 16 social channels.
colors:
  primary: "#5ad2f4"
  primary-hover: "#83e0fa"
  primary-ink: "#031c26"
  primary-light: "#1b6ca8"
  primary-light-hover: "#145585"
  primary-light-ink: "#ffffff"
  ocean-abyss: "#031c26"
  ocean-glass: "rgba(8, 25, 36, 0.82)"
  ocean-cell: "rgba(9, 30, 44, 0.88)"
  ocean-active: "rgba(17, 50, 70, 0.92)"
  ocean-hairline: "rgba(90, 210, 244, 0.15)"
  light-glass: "rgba(255, 255, 255, 0.86)"
  light-cell: "rgba(255, 255, 255, 0.94)"
  light-outside: "#f2f9fd"
  light-active: "#e6f4fc"
  light-hairline: "#d8eaf4"
  ink-primary: "#eaf9ff"
  ink-secondary: "#cbe6f2"
  ink-muted: "#8fb6c9"
  ink-light-primary: "#06202c"
  ink-light-secondary: "#244659"
  ink-light-muted: "#4b6c80"
  dept-sexology: "#5ad2f4"
  dept-sexology-light: "#0e7490"
  dept-gynecology: "#60a5fa"
  dept-gynecology-light: "#1b6ca8"
  dept-general: "#a78bfa"
  dept-general-light: "#5b4b9e"
  dept-orthopedic: "#fbbf24"
  dept-orthopedic-light: "#b45309"
  status-posted: "#34d399"
  status-queued: "#fbbf24"
  status-scheduled: "#60a5fa"
  status-failed: "#fb7185"
typography:
  display:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.sm}"
    padding: "6px 13px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.primary-ink}"
  button-ghost:
    backgroundColor: "{colors.ocean-active}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "6px 13px"
  input-search:
    backgroundColor: "{colors.ocean-glass}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "6px 11px 6px 33px"
  calendar-cell:
    backgroundColor: "{colors.ocean-cell}"
    textColor: "{colors.ink-secondary}"
    padding: "6px"
---

# Design System: TRH Content Calendar

## Overview

**Creative North Star: "Clinical Ocean Clarity"**

TRH Content Calendar pairs a zero-library WebGL1 "Waves" shader canvas (`#031C26`, `#1B6CA8`, `#5AD2F4`, `#EAF9FF`) with a calm, high-contrast dual theme system (`data-theme="dark"` and `data-theme="light"`) tailored for hospital and clinic leadership. Instead of placing text directly over bright cyan or ice wave crests, every interactive calendar panel, summary strip, and filter rail floats cleanly above protective backdrop scrims on frosted slate or porcelain surfaces that strictly exceed WCAG AA contrast.

The opening viewport puts monthly delivery totals directly above the live calendar grid (`Reels & Shorts`, `Weekly Long Videos`, `Publishing Today`, and conditional `Pending / Rescheduling`), while keeping all technical internals strictly isolated from `/` and `/api/dashboard`.

**Key Characteristics:**
- Dual Ocean Dark and Clinical Light themes synchronized with the WebGL1 Waves palette (`#031C26` to `#EAF9FF`), toggleable from the header and persisted in `localStorage`.
- Protective viewport scrims and `16px` frosted glass header/sidebar layers allowing soft ocean motion through margins without compromising text contrast (`>= 4.5:1`).
- Above-the-calendar Monthly Delivery Overview strip acting as both a 5-second executive summary and an interactive click-to-filter control.
- Strict 3-step body type scale (`18px`, `14px`, `13px`) plus a `22px` header wordmark in `Public Sans` with `tabular-nums` alignment and zero text below `13px`.

## Colors

Synchronized ocean pigments provide distinct dark and light contrast envelopes while preserving identical department identity across views.

### Primary
- **Ocean Cyan** (`#5ad2f4` in Dark / `#1b6ca8` Clinical Cerulean in Light): Reserved for Today circular date indicators, active view tabs, active overview filter indicators, primary action buttons, progress fills, and Watch Live Post links.
- **Primary Button Ink**: Deep Abyssal (`#031c26`) inside Ocean Cyan fills in Dark mode (`> 9:1` contrast) and crisp White (`#ffffff`) inside Clinical Cerulean fills in Light mode (`5.39:1` contrast).

### Secondary
- **Sexology**: Ocean Cyan (`#5ad2f4` dark / `#0e7490` light).
- **Gynecology**: Clinical Cerulean (`#60a5fa` dark / `#1b6ca8` light).
- **General Medicine**: Indigo Slate (`#a78bfa` dark / `#5b4b9e` light).
- **Orthopedic**: Warm Amber (`#fbbf24` dark / `#b45309` light).

### Neutral
- **Backdrop Scrims**: Deep vignette (`rgba(3, 28, 38, 0.42)` to `rgba(3, 18, 28, 0.72)`) in Ocean Dark and soft porcelain wash (`rgba(234, 249, 255, 0.74)` to `rgba(255, 255, 255, 0.86)`) in Clinical Light over the WebGL1 canvas.
- **Glass Chrome (Header & Sidebar)**: `rgba(8, 25, 36, 0.82)` with `1px solid rgba(90, 210, 244, 0.16)` in Dark; `rgba(255, 255, 255, 0.86)` with `1px solid rgba(27, 108, 168, 0.15)` in Light.
- **Calendar Cells & Panels**: `rgba(9, 30, 44, 0.88)` (active `rgba(17, 50, 70, 0.92)`) with `rgba(90, 210, 244, 0.15)` hairlines in Dark; `rgba(255, 255, 255, 0.94)` (outside `#f2f9fd`, active `#e6f4fc`) with `#d8eaf4` hairlines in Light.
- **Text Hierarchy**: `#eaf9ff` / `#cbe6f2` / `#8fb6c9` in Dark; `#06202c` / `#244659` / `#4b6c80` in Light.

### Named Rules
**The Protected Glass Rule.** Never render calendar text or controls directly over raw shader pixels; always anchor text inside scrim-backed translucent slate (`0.82–0.92` alpha) or porcelain (`0.86–0.94` alpha) surfaces so every label exceeds `4.5:1` contrast even over bright wave crests.

## Typography

**Display Font:** `Public Sans` (fallback: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`)
**Body Font:** `Public Sans` (fallback: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`)

**Character:** Single-family humanist grotesk tuned for clinical clarity and fast numerical scanning via `font-variant-numeric: tabular-nums` across dates, times, quota counters, and overview metrics. Only `/admin` uses `ui-monospace` for webhook URLs and curl examples.

### Hierarchy
- **Display** (`700`, `1.375rem` / `22px`, line-height `1.2`, tracking `-0.025em`): Header brand wordmark (`TRH Content Calendar`).
- **Headline** (`600`–`700`, `1.125rem` / `18px`, line-height `1.3`, tracking `-0.015em`): Active period label (`December 2026`), modal dialog headings, department section headings, and Week day numbers.
- **Body** (`400`–`600`, `0.875rem` / `14px`, line-height `1.45`): Overview metric titles, sidebar headings, buttons, Schedule titles, Channel handles, and form controls.
- **Label** (`500`–`600`, `0.8125rem` / `13px`, line-height `1.4`): Calendar event pills, overview helper text, quota counts, timestamps, status labels, Week 1 to 4 Long Video slots, and weekdays.

### Named Rules
**The Three-Step Body Rule.** Beyond the `22px` header brand wordmark, use only `18px`, `14px`, and `13px` sizes across body and sidebar UI, relying on weight and semantic ink rather than intermediate font sizes or `< 13px` labels.

## Layout

Full-viewport Notion-style single-column page layout (`min-block-size: 100dvh`) anchored by a minimal `56px` frosted top bar (`TRH Content Calendar`, theme switch, `Export CSV`) above a centered `1360px` container holding the intro sheet, Monthly Delivery Overview strip, and unified database workspace (`Calendar`, `List`, and `Departments & Channels` tabs with inline 1-click department pills and month navigation). Below `1120px`, overview and channel grids step to 2 columns; below `760px`, the List table collapses into stacked rows and the right-hand Side Peek centers as a dialog; at `680px` and below (including `390px` mobile), overview and channel rows stack into single columns while Calendar scrolls horizontally inside `.month-shell`.

## Elevation & Depth

Hierarchy comes from the fixed WebGL1 canvas (`z-index: 0`), viewport legibility scrim (`z-index: 1`), frosted `backdrop-filter: blur(16px)` header/sidebar chrome, and floating `1px` bordered schedule panels (`z-index: 2`). Interactive elements rely on crisp background/border transitions rather than heavy drop shadows; only modal `<dialog>` layers add ambient depth over blurred modal backdrops.

### Named Rules
**The Motion-Aware Canvas Rule.** The fullscreen WebGL1 shader pauses `requestAnimationFrame` automatically whenever `document.hidden === true` (preserving elapsed time cleanly) and renders a single static frame when `prefers-reduced-motion: reduce` is enabled.

## Shapes

Compact architectural radii (`6px` controls and overview actions, `10px` calendar stage panels and brand icon, `14px` dialogs) pair with `999px` circular pills exclusively for mini-calendar days, Today indicators, status dots, and quota tracks. Calendar day cells remain flush rectangular compartments separated by continuous `1px` hairlines.

## Components

### Buttons
- **Shape:** Rectangular radius (`6px`), minimum `36px` height, `6px 13px` padding.
- **Primary:** Ocean Cyan (`#5ad2f4`) with `#031c26` ink in Dark; Clinical Cerulean (`#1b6ca8`) with `#ffffff` ink in Light.
- **Ghost / Theme Switcher:** Elevated frosted surface with `1px` hairline border shifting fill and border tone cleanly on hover.

### Monthly Delivery Overview Strip
- **Style:** Unified frosted glass bar (`1px solid var(--border-glass)`, `10px` radius) divided by `1px` hairlines into 3 interactive filter buttons (`Reels & Shorts`, `Weekly Long Videos`, `Publishing Today`) plus a conditional 4th (`Pending / Rescheduling`) surfaced strictly when `failedCount > 0`.
- **State:** Pressing a button sets `aria-pressed="true"`, marks its bottom edge with `2px` accent, and filters the active view or toggles back to all items.

### Channels Department Panel
- **Style:** Single unified frosted panel per department combining a department header + monthly goal summary, a 4-column Week 1 to 4 Long Video status band (`Live / Posted`, `Publishing today`, `Scheduled`, `Rescheduling` with direct `Watch Live Post` links), and a 4-column dedicated channel grid (`YouTube Channel`, `Instagram (Doctor Personal)`, `Instagram (Department Clinic)`, `Facebook Page`).

### Modal Dialogs
- **Style:** Native `<dialog closedby="any">` panels with `@starting-style` fade/scale open transitions (disabled under `prefers-reduced-motion: reduce`), `overscroll-behavior: contain`, and a prominent `Watch Live Post` callout whenever a published URL is available.

## Do's and Don'ts

### Do:
- **Do** float every calendar panel, overview bar, and sidebar surface over protective scrims so text remains `>= 4.5:1` readable in both Dark and Light themes.
- **Do** keep client route `/` 100% white-labeled with plain clinical status language (`Live / Posted`, `Publishing today`, `Scheduled`, `Rescheduling`) and direct `Watch Live Post` links.
- **Do** honor `prefers-reduced-motion` and `visibilitychange` pausing across both CSS transitions and `/waves-bg.js`.

### Don't:
- **Don't** surface `Grok`, `bot`, `webhook`, `API`, `ML`, `automation`, `scraper`, `sample`, or `preview` anywhere on `/` or in public `/api/dashboard` responses.
- **Don't** use `transition: all`, em-dashes, eyebrow kickers above headings, tracked-out `ALL CAPS` micro-labels, or body text smaller than `13px` (`0.8125rem`).
- **Don't** wrap cards inside bordered cards or add `> 1px` colored left/right accent stripes.
