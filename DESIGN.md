---
name: llmao
description: Low-Latency Massive Arena Online — a re-themed 5v5 lane-and-jungle MOBA teaser
colors:
  bg: "#0b0d10"
  bg-2: "#131820"
  bg-3: "#1a2030"
  fg: "#e7eaf0"
  fg-dim: "#8f9aaa"
  accent: "#4ad9ff"
  accent-2: "#a36bff"
  warn: "#ffae5a"
  bad: "#ff5a7a"
  good: "#5aff9a"
  gold: "#ffd54a"
typography:
  display:
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontWeight: 800
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontWeight: 700
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontWeight: 400
    lineHeight: 1.5
  data:
    fontFamily: "ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace"
    description: "HUD tags, role labels, room codes, stat readouts — anything the player expects as a fixed-width game value."
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
components:
  btn-primary:
    backgroundColor: "linear-gradient(120deg, {colors.accent}, {colors.accent-2})"
    textColor: "#0b0d10"
    rounded: "{rounded.md}"
    padding: "0.65rem 1.2rem"
  hud-tag:
    backgroundColor: "rgba(74, 217, 255, 0.1)"
    textColor: "{colors.accent}"
    typography: "{typography.data}"
    rounded: "{rounded.sm}"
    padding: "0.15rem 0.5rem"
---

## Overview

`llmao` is a re-themed 5v5 lane-and-jungle MOBA. This teaser is a Persuade
surface: one scroll, no login, sell the pitch (roster, map, objectives,
room-code hook) before the real client ships. The visual world is inherited
from the actual game shell (`reference/src/app.css`), not invented for this
page — a near-black HUD aesthetic with a cyan/purple accent pair, restrained
to system fonts because there is no network access to fetch a display face.

## Colors

Canvas is near-black (`bg` → `bg-2`, a fixed top-to-bottom gradient, not an
animated one). `fg`/`fg-dim` carry text hierarchy. `accent` (cyan) is the
primary interactive/action hue — links, focus, the CTA button, data
highlights. `accent-2` (purple) is a secondary atmosphere hue: it appears in
the CTA gradient and as a smaller counter-glow in the hero background, never
alone as a primary action color. Semantic tokens (`warn`/`bad`/`good`/`gold`)
exist in the shared palette for future in-game UI reuse but are unused on
this static teaser, which has no error/success states to show.

Gradient use is scoped to *surfaces* (buttons, atmospheric glows) — never to
text. Emphasis on text (the wordmark, headings) comes from a solid `accent`
color plus weight and an optional soft glow (`text-shadow`), not a
background-clip gradient run through the glyphs.

## Typography

Single family (Inter) carries prose and display, differentiated by weight
and tracking rather than a second display face — offline builds can't fetch
one, and a second family was worth adding only where it earns a real role.
That role is data: HUD tags, champion role labels, room codes, and the
epic-monster stat ledger (HP/damage/respawn/buff) all use the monospace
`data` role so numbers align and read as instrumentation, not prose.

Scale steps by weight and size together: hero h1 (800, tight tracking) >
section h2 (700) > card/row h3 (700, smaller) > body (400). Body measure is
capped (`.lede` 60ch, `.section-lede` 65ch, `.room-code p` 70ch).

## Layout

Single-column scroll: hero → champions → map/objectives → room-code CTA →
footer, `max-width: 1080px` sections centered with consistent horizontal
padding. Two data-heavy sections (champions, epic monsters) are built as one
continuous panel with internal hairline-divided rows, not a grid of
same-size icon+heading+text cards — a champion-select-list and a stat-ledger
reads distinctly from a marketing card grid and scales to six rows / two
rows without looking sparse or repetitive. Both collapse to a stacked
single-column layout under ~760px, with the ledger switching to label+value
pairs via `data-label`/`::before` at the narrowest width.

## Elevation & Depth

One elevation idiom: `.panel` (translucent dark fill + 1px cyan-tinted
border + backdrop blur). No drop shadows are layered on top of that border —
declaring both would create the "ghost card" look. The hero background has
exactly one authored motion (`drift`, a slow asymmetric glow pan), not a
separate animation per section.

## Shapes

Corner radius: 12px for panels/cards/images, 8px for buttons and inputs, 4px
for small HUD-tag chips. No pill shapes outside of small tags.

## Components

- **btn-primary** — the CTA surface treatment. Cyan-to-purple gradient fill,
  near-black text, 600 weight. This is the one place a two-color gradient is
  appropriate: it's a surface, not text, and it's the confirmed brand button
  style from the real app shell.
- **hud-tag** — small monospace chip for tags/labels (`5v5`, role names,
  monster analogues). Cyan-tinted translucent fill and border.
- **champion-roster / champion-row** — one bordered panel containing
  divided rows (sprite + name/role, passive, ultimate) instead of a repeated
  card grid.
- **objective-ledger / ledger-row** — header + data rows in one panel,
  monospace numeric columns, zebra-striped rows for scanability.

## Do's and Don'ts

- Do keep `accent`/`accent-2` as the only brand hues; do not introduce a new
  primary color to "colorize" the page further — it's already a deliberate
  two-hue system.
- Do use the monospace `data` role for anything numeric, tabular, or
  HUD-flavored; don't use it for prose.
- Don't put a gradient through text. Solid `accent` + weight (+ optional
  `text-shadow` glow) carries emphasis instead.
- Don't reintroduce a same-size icon+heading+text card grid for repeating
  content (champions, objectives); use a divided-row panel/ledger instead.
- Don't combine a 1px border and a soft drop shadow on the same element.
- Don't add a second animated background moment per section; one authored
  hero motion is the ceiling for this surface.
