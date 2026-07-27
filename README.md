# delete_the_champ

Demo repo for a talk on adding AI skills to a repo via `npx skills`.

## What this is

Two branches build the identical task — an Astro static teaser page for
`llmao` (an unreleased League-of-Legends-style clone) — under identical
conditions (Sonnet 5, no web search, offline), with exactly one variable
changed between them: whether AI skills are installed.

- **`no-skills`** — baseline only. The agent has no `.claude/skills/`.
- **`skills`** — baseline plus two skills installed via `npx skills add`:
  - [`astro`](https://github.com/astrolicious/agent-skills) — current Astro
    project conventions, so the agent isn't relying on stale training data.
  - [`chrome-devtools-axi`](https://github.com/kunchenguid/chrome-devtools-axi) —
    lets the agent render its own build in headless Chrome and inspect the
    accessibility tree to verify its output, instead of guessing.

Both branches receive the exact same brief: [`docs/prompt.md`](./docs/prompt.md).

## Source material

`reference/` mirrors real files from `~/git/llmao` verbatim (champion
definitions, map/objective constants, the existing landing page, design docs)
so the agent has a genuine brand and content source to build from, fully
offline. `public/` mirrors the shippable assets (favicon, champion sprite
sheets, an optimized map texture). Riot-IP-flagged source art from `llmao`'s
gitignored `img/` directory is intentionally excluded.

## Toolchain

Deno + [Task](https://taskfile.dev), mirroring the `llmao` project's own
setup, retargeted from Vite/SvelteKit to Astro:

```
deno task install   # deno install --node-modules-dir=auto
deno task dev        # astro dev
deno task build       # astro build -> dist/
deno task preview     # astro preview
deno task check       # astro check
```

(Or `task install`, `task build`, etc. via the root `taskfile.yml`.)

Pre-commit hooks (`prek`, see `.pre-commit-config.yml`) run deno fmt/lint,
stylelint, and markdownlint on changed files.

## Reproducing the demo

```
git checkout no-skills   # or: git checkout skills
```

then run a fresh Claude Code session (Sonnet 5, web search disabled) with
`docs/prompt.md` as the task.

See `docs/notes.md` (on `main`) for the observed contrast between the branches.
