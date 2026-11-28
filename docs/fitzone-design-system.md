---
name: "FITZONE — Kinetic Obsidian & Electric Orange"
description: "High-contrast athletic design system pairing deep obsidian surfaces, crisp white typography, and electric orange accents for the FITZONE international fitness platform."
---

## Overview

FITZONE is a premium international fitness and performance club. The design system embodies raw athletic energy and architectural precision: deep obsidian blacks create a focused, high-contrast stage, electric orange drives primary calls to action and performance highlights, and crisp white typography commands attention. Every screen balances editorial gym photography with disciplined, data-clear UI across marketing pages, member portals, and administrative operations.

## Colors

The palette anchors on obsidian neutral surfaces (`#131313` base, `#0E0E0E` deepest recessed, `#1C1B1B` to `#353534` elevated containers) paired with crisp light ink (`#FFFFFF` and `#E5E2E1`) and FITZONE Electric Orange (`#FF5708` primary container / `#FFB59C` high-contrast orange text). Semantic status roles (`success`, `warning`, `error`) are reserved strictly for membership status, payment states, and operational alerts.

```yaml
colors:
  brand-orange: "#FF5708"
  on-brand-orange: "#1C0800"
  brand-white: "#FFFFFF"
  on-brand-white: "#131313"
  primary: "#FFB59C"
  on-primary: "#5C1900"
  primary-container: "#FF5708"
  on-primary-container: "#1C0800"
  secondary: "#E27046"
  on-secondary: "#1C0800"
  secondary-container: "#842B05"
  on-secondary-container: "#FFA080"
  tertiary: "#A1C9FF"
  on-tertiary: "#00325A"
  background: "#131313"
  on-background: "#FFFFFF"
  surface: "#131313"
  surface-dim: "#0E0E0E"
  surface-bright: "#3A3939"
  surface-container-lowest: "#0E0E0E"
  surface-container-low: "#1C1B1B"
  surface-container: "#201F1F"
  surface-container-high: "#2A2A2A"
  surface-container-highest: "#353534"
  on-surface: "#FFFFFF"
  on-surface-variant: "#C8C6C5"
  outline: "#929090"
  outline-variant: "#353534"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  success: "#4EDEA3"
  on-success: "#003824"
  success-container: "#005236"
  on-success-container: "#6FFBBE"
  warning: "#FFB95F"
  on-warning: "#472A00"
  warning-container: "#653E00"
  on-warning-container: "#FFDDB8"
```

## Typography

FITZONE pairs **Afacad Flux** (geometric athletic display) for high-impact headlines and section titles with **Instrument Sans** (neo-grotesque) for clean UI controls and body copy, and **Spline Sans Mono** for membership IDs, pricing figures, workout metrics, and timestamps (`tabular-nums`).

```yaml
typography:
  display-xl:
    fontFamily: "Afacad Flux"
    fontSize: 64px
    fontWeight: 800
    lineHeight: 68px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "Afacad Flux"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Afacad Flux"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Afacad Flux"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
```

## Layout & Spacing

Marketing pages (`Home`, `About`, `Services`, `Membership Plans`) use a **12-column Fluid Max-Width Grid** (`max-w-7xl`, `1280px`) with `24px` page margins on mobile and `48px` on desktop, generous `64px–96px` vertical section spacing, and `24px` card gutters. Application portals (`User Dashboard`, `Profile`, `Payment History`, `Admin Dashboard`) use a persistent left sidebar (`256px` on `lg:` desktop, collapsible drawer on mobile/tablet) paired with a main content canvas (`32px` padding, `24px` grid gaps). Auth screens (`Login`, `Signup`) use a split-screen architectural layout on desktop (editorial photography left, focused form right) collapsing to a single-column centered card on mobile.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed through **tonal surface layering** and crisp **1px low-contrast borders** (`outline-variant` `#353534`) rather than heavy drop shadows. Background canvas sits at `surface` (`#131313`), primary cards sit at `surface-container-low` (`#1C1B1B`) or `surface-container` (`#201F1F`), and interactive hover or featured pricing tiers step up to `surface-container-high` (`#2A2A2A`) with a crisp `brand-orange` border accent on the recommended plan. No glassmorphism blur or neon glow blobs.

## Shapes

Architectural, disciplined radii with sharp athletic energy: buttons and inputs use `8px` (`DEFAULT`), cards and pricing tiers use `12px` (`md`) to `16px` (`lg`), and status pills/avatars use `full`.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, kinetic, and immediate. Hover transitions on buttons, cards, and navigation links complete in `150ms` using `transform` and `color` only. Section reveals and interactive tab/panel switches decelerate smoothly over `250ms` with `cubic-bezier(0.2, 0, 0, 1)`. All animations respect `prefers-reduced-motion` and never animate layout properties.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, confident, athletic, and empowering — never cheesy or overly salesy. Use active verbs ("Start Training", "Lock Your Rate", "Book Session", "Download Receipt").
- **Capitalisation:** Headlines use bold Title Case or uppercase display kickers; UI labels, navigation, and buttons use clean Title Case or Sentence case consistently.
- **Numbers & Dates:** All prices (`$79/mo`), member IDs (`FZ-88412`), dates (`Nov 24, 2026`), and workout metrics (`18 sessions`) use `Spline Sans Mono` with `tabular-nums`.

## Do's and Don'ts

- **Do** use `brand-orange` (`#FF5708`) with `on-brand-orange` (`#1C0800`) for primary CTAs and featured plan badges so text contrast exceeds 4.5:1.
- **Do** use `on-surface` (`#FFFFFF`) and `on-surface-variant` (`#C8C6C5`) on dark obsidian surfaces for crisp legibility.
- **Don't** use pure `#000000` for large reading surfaces; use `surface` (`#131313`) and `surface-container-low` (`#1C1B1B`).
- **Don't** use generic Tailwind color classes (`bg-orange-500`, `text-gray-400`), arbitrary hex values, or arbitrary pixel sizes.
- **Don't** use purple/blue gradients, neon glow blobs, or `backdrop-blur`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html`: `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html`: `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html`: `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html`: `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html`: `typography-display`, `typography-body`, `typography-label`
