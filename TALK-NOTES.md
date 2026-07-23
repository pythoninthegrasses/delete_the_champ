# Talk notes: `npx skills` demo

Not committed to the `no-skills`/`skills` branches — kept on `main` so the demo
branches' diff stays clean and presentable.

## Setup recap

Both branches start from the same commit (`chore: scaffold llmao teaser demo
baseline`), get the identical brief (`PROMPT.md`), and were built by a fresh
Sonnet 5 agent with no web search / no internet access. The only difference
going in: the `skills` branch has

```bash
git diff no-skills skills -- .claude
```

→ two files added, nothing else: `.claude/skills/astro/SKILL.md` and
`.claude/skills/chrome-devtools-axi/SKILL.md` (200 lines total), installed with:

```bash
npx skills add https://github.com/astrolicious/agent-skills --skill astro
npx skills add kunchenguid/chrome-devtools-axi --skill chrome-devtools-axi
```

Both branches build cleanly from a fresh `deno task install && deno task build`
(verified independently, artifacts not committed).

## The headline contrast — a real bug the skills run caught

Neither champion roster nor sprite set is a clean match: `reference/` mirrors
six champions, but only five champion sprite sheets exist (`jinx`, `katarina`,
`lux`, `teemo`, `veigar`) — there's no sprite for `Ironclad`.

- **`no-skills` build** silently reused the **`towers` (turret) sprite** as
  Ironclad's champion icon — a visible, misleading bug that shipped in the
  final static build with nothing to catch it. See
  `git show no-skills:src/data/content.ts` line ~24.
- **`skills` build**: after `deno task build`, the agent used
  `chrome-devtools-axi` to actually render the preview in headless Chrome,
  pull the accessibility tree, and screenshot both viewports. It caught the
  mismatch itself (Ironclad's icon isn't a character, it's a turret), and
  replaced it with a hue-tinted monogram badge instead of shipping it.

This is the clip to show: same prompt, same missing asset, same model — one
build ships a visible content bug, the other one catches and fixes it, because
one had a tool that could actually *look at* its own output.

## Secondary contrasts

- **Structure**: the `skills` build refactored to an extracted
  `ChampionCard.astro` component and gave the sprite icon
  `role="img"`/`aria-label` (accessibility annotations it added off the back of
  inspecting the a11y tree). The `no-skills` build kept everything inline in
  `index.html`/`index.astro` with no accessibility pass.
- **Astro skill impact was minor in practice** — the subagent report says its
  guidance was mostly generic (CLI/project-structure conventions) and didn't
  change anything the model would've gotten right anyway from training data,
  since only stable-since-v2 Astro APIs were used. Framed honestly in the
  talk: for a fast-moving library the astro skill's value shows up more on
  *newer* APIs than the ones this small demo exercised. The chrome-devtools-axi
  skill was the one that actually changed the outcome.
- **Environment friction worth mentioning live**: `npx -y chrome-devtools-axi`
  itself misbehaved in the subagent's sandbox (npx misrouted the package name
  into npm's own arg parser); the agent worked around it with
  `npm exec -y -- chrome-devtools-axi <cmd>`. Good live-demo talking point on
  its own — skills don't remove all friction, but they gave the agent a path
  to work around it and still verify its output, instead of just not checking.

## Suggested narration order

1. Show `git log --oneline --all --graph` — same baseline, two branches.
2. Show the two-file `.claude/skills` diff — that's the *entire* setup cost.
3. Show Ironclad's card side by side (screenshot both `dist/index.html`) —
   turret icon vs. monogram badge.
4. Explain why: chrome-devtools-axi let the skills agent literally see what it
   shipped; the no-skills agent had no way to check.
5. One line on `npx skills add <repo> --skill <name>` syntax + note it defaults
   to project-local `.claude/skills/`, so this is fully reproducible/committable.
