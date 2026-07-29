# AGENTS.md

This file provides guidance to AI agents when working with code in this repository.

## What this repo is

A demo repo for a talk on adding AI skills via `npx skills`. It is **not** a real
product — it's scaffolding to compare how an agent builds the same task with vs.
without skills installed. `main` itself has no `src/`; the Astro app only exists on
the demo branches (`no-skills`, `skills`, `impeccable`), each built independently by
a fresh agent from the same brief (`docs/prompt.md`). See `README.md` and
`docs/notes.md` for the full experiment design and observed results — read those
before assuming this is a normal app checkout.

Do not merge the demo branches into `main`, and do not "fix" divergences between
them — the divergence is the point.

## Source material vs. shippable assets

- `reference/` mirrors real files from `~/git/llmao` (a SvelteKit game) verbatim:
  champion definitions (`reference/src/lib/shared/champions.ts`), map/objective
  constants (`constants.ts`, `items.ts`), the existing landing page
  (`reference/src/routes/+page.svelte`), and design docs. Treat this as read-only
  brand/content source — an agent building the teaser page reads from here, it does
  not edit it.
- `public/` mirrors the shippable assets (favicon, champion sprite sheets, an
  optimized map texture) for direct use in the built site. Riot-IP-flagged art is
  intentionally excluded — not every champion has a sprite (see `docs/notes.md`'s
  Ironclad note).

## Toolchain: Deno + Task, not npm/npx

This project mirrors `llmao`'s own toolchain, retargeted from Vite/SvelteKit to
Astro. Astro binaries are installed into `node_modules` via Deno but invoked
through `deno run -A node_modules/.bin/astro ...`, never via `npx astro` directly.

```bash
task install     # deno install --node-modules-dir=auto
task dev         # astro dev   (host 0.0.0.0, port 6420)
task build       # astro build -> dist/
task preview     # astro preview
task check       # astro check (type-check)
task clean       # rm node_modules, dist, .astro, deno.lock
```

`taskfile.yml` at the root delegates to `taskfiles/deno.yml`. Equivalent
`deno task <name>` commands are defined directly in `deno.jsonc` if Task isn't
available. When extending the Astro setup, extend these files' conventions —
don't replace them with plain npm scripts.

## Pre-commit

`prek` (see `.pre-commit-config.yml`) runs on changed files: `deno fmt`, `deno lint`,
stylelint (`--fix`), and markdownlint (`--fix`, config `.markdownlint.jsonc`).
`deno fmt`/`deno lint` scope is `src/**/*.{ts,tsx,js,jsx}` per `deno.jsonc`'s `fmt`
block (2-space indent, 100-col width, semicolons, single quotes).

## Context7

Always use Context7 MCP when I need library/API documentation, code generation, setup or configuration steps without me having to explicitly ask.

### Libraries

- websites/deckset_english_lproj
- websites/taskfile_dev
