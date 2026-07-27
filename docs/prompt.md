# Build prompt

Build an Astro static teaser/landing page for the game whose source material
lives in `reference/` (mirrored verbatim from its real codebase), using the
assets in `public/`. Match its brand: palette, wordmark, headline, champions.

Include:

- A hero section with the wordmark, backronym/tagline, and headline.
- A champions section covering the champions defined in
  `reference/src/lib/shared/champions.ts` (name, role, passive, ultimate).
- A features/objectives section referencing the map and epic monsters
  (`reference/src/lib/shared/constants.ts`, `reference/docs/design.md`).
- The no-login, share-a-room-code hook from
  `reference/src/routes/+page.svelte`.

This repo uses Deno + Task as its toolchain, not npm/npx directly — scaffold
Astro to run under Deno, matching the existing `deno.jsonc` / `taskfile.yml` /
`taskfiles/deno.yml` conventions already in this repo (`deno task install`,
`deno task build`, bins invoked via `deno run -A node_modules/.bin/astro`).
Do not replace these files' conventions; extend them if Astro needs additional
tasks.

Produce a working static build: `deno task install` then `deno task build`
must succeed and produce `dist/`.

You have no internet access. Work only from local files and what you already
know.
