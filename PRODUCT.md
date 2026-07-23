# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Players who already know the lane-and-jungle MOBA genre (League of Legends
and similar) and are curious about `llmao`, a re-themed take on it. This
surface is a pre-launch teaser: the visitor's job is to size up the game in
under a minute — read the hook, scan the champion roster, see the map and
its objectives — not to play.

## Product Purpose

`llmao` (Low-Latency Massive Arena Online) is a 5v5 lane-and-jungle MOBA,
rethemed from scratch: six handcrafted champions, a three-lane map with
river/jungle/pits, and two epic-monster objectives. This page is the static
teaser/landing page announcing it ahead of the real client (SvelteKit +
PixiJS), which lives in a separate, unreleased repo mirrored here read-only
under `reference/`.

## Positioning

No install, no client, no login: a nickname and a room code are the entire
onboarding. That is the product's own stated mechanism (`reference/src/routes/+page.svelte`)
and the teaser's central hook, not marketing language invented for this page.

## Operating Context

Static build only (`deno task install && deno task build` → `dist/`), no
backend, no live game on this surface. The real game runs in-browser via
PixiJS; this teaser only needs to represent it faithfully, not run it.

## Capabilities and Constraints

- Toolchain is Deno + Task, not npm/npx directly (`deno.jsonc`, `taskfile.yml`,
  `taskfiles/deno.yml`); bins run via `deno run -A node_modules/.bin/astro`.
- Content (champion stats, map/objective data, hero copy) is sourced verbatim
  from `reference/` — champion definitions, map/objective constants, and the
  existing landing page — and mirrored into `src/data/content.ts`. This page
  does not invent new copy or new game facts.
- No internet access during development; only local package resolution.
- `reference/` and `public/` are out of scope for this surface's design work
  — mirrored source material and shippable assets, not this page's files.

## Brand Commitments

- Wordmark: `llmao`, backronym "Low-Latency Massive Arena Online".
- Confirmed palette (from the real app's `reference/src/app.css`, the
  authoritative brand source): near-black background (`#0b0d10` →
  `#0d1118`), foreground `#e7eaf0` / dim `#8f9aaa`, accent cyan `#4ad9ff`,
  accent purple `#a36bff`, plus semantic warn/bad/good/gold tokens.
  This is a genuine brand commitment, not an AI-generated default — preserve
  it rather than replacing it.
- Voice: terse, confident, gamer-facing HUD language ("no login", "no
  client", "room code"), not corporate SaaS copy.

## Evidence on Hand

- `reference/src/lib/shared/champions.ts` — six champions (Ironclad, Hex,
  Bolt, Warden, Shade, Emu), one per lane role, each with a named passive
  and ultimate.
- `reference/src/lib/shared/constants.ts` / `reference/docs/design.md` — map
  features and two epic monsters (Rift Colossus, Infernal Drake) with real
  HP/damage/respawn/buff values.
- `reference/src/routes/+page.svelte` — the real app's own lobby copy and
  no-login hook, which this teaser's room-code section restates.
- No testimonials, pricing, or release date exist; none should be invented.

## Product Principles

1. This is a teaser, not the product: it represents `llmao` faithfully and
   sells the pitch, but never simulates gameplay it doesn't have.
2. Preserve the real app's established visual identity (palette, wordmark,
   voice) as brand fact, not as a starting point to be redesigned away.
3. Every game fact shown (champion kit, monster stat) must trace back to
   `reference/`; do not fabricate numbers or lore.
4. No login/room-code simplicity is the product's actual differentiator —
   keep it the load-bearing hook, not a footnote.
