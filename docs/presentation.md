theme: Next!!, 3
autoscale: true
build-lists: true
slidenumbers: true
footer: Meetup - OKC WebDevs / Pythonistas
code-language: bash
time-budget: 7

---

[.text: alignment(left)]
[.list: alignment(left)]

# [fit] **One Brief, Three Branches**

## What `npx skills` Changes

### A demo repo, three fresh agents, one variable each

^ Same brief, same starting point, same model.

^ The only thing that changes branch to branch: what skills were installed.

^ ~7 minutes. Let's walk it.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **The Experiment**

## One baseline. Three branches. One variable each

```text
main
 └─ no-skills           (plain build, no skills)
     ├─ skills          (+ astro, chrome-devtools-axi)
     └─ impeccable      (+ impeccable, design-only pass over no-skills)
```

- Same brief (`docs/prompt.md`): build an Astro teaser page from real source material
- Same fresh Sonnet 5 agent, **offline** (no web search)
- Every branch builds cleanly from `deno task install && deno task build`

^ impeccable branches off the *finished* no-skills page: same content, same bug, so its diff is a pure design delta.

^ Build artifacts are gitignored, not committed; verified independently for each branch.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **The Thesis**

## Skills vs. trusting an offline agent

- **Without web access**, an agent falls back on training data and best guesses; it can't verify what it doesn't know, and it can't see what it ships.
- **Skills** hand it something concrete: a way to check its own work, or domain-specific judgment it wouldn't otherwise apply.
- **The honest caveat:** web search/fetch would close *some* of these gaps too.
- Skills close them more precisely and work offline.

^ This isn't "skills vs nothing." It's skills vs. an agent flying blind on a specific language/framework/library.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **Branch 1: `no-skills`**

## The baseline

![right](img/no-skills-hero.jpg)

- Works. Ships a real Astro static build.
- `Inter` everywhere, a cyan→purple gradient run straight across the wordmark
- Uniform icon + heading + text champion cards
- Ships one real bug

^ Nothing wrong with this page at a glance. That's the point: it looks fine until you look closer.

^ Bug is in the ironclad card showing a random turret (slide 7)

---

[.text: alignment(left)]
[.list: alignment(left)]

# **Branch 2: `skills`**

## The entire setup cost

```bash
npx skills add https://github.com/astrolicious/agent-skills --skill astro
npx skills add kunchenguid/chrome-devtools-axi --skill chrome-devtools-axi
```

```text
git diff no-skills skills -- .claude
→ .claude/skills/astro/SKILL.md
→ .claude/skills/chrome-devtools-axi/SKILL.md
```

**Two files. Nothing else.**

^ That's the whole install: two SKILL.md files, nothing else changed about the environment.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **`no-skills` vs `skills`**

![inline fit](img/cmp-ironclad.png)

^ `reference/` mirrors six champions; only five sprite sheets exist. no-skills silently reused the turret sprite (`sprite: { sheet: 'towers' }`) as Ironclad's icon: a visible, misleading bug that shipped with nothing to catch it.

^ skills caught the mismatch and replaced it with a hue-tinted monogram badge instead.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **Why It Caught the Bug**

## `chrome-devtools-axi` let the agent *see* what it shipped

- Rendered its own preview in **headless Chrome**
- Pulled the **accessibility tree**
- Screenshotted **both viewports**

^ This is the core mechanism: the agent verified its own output instead of trusting its first draft.

---

[.text: alignment(left)]
[.list: alignment(left)]
[.build-lists: false]

# **Why It Caught the Bug**

## `chrome-devtools-axi` let the agent *see* what it shipped

- Rendered its own preview in **headless Chrome**
- Pulled the **accessibility tree**
- Screenshotted **both viewports**

The agent caught the mismatch itself: no human in the loop.

^ This is the core mechanism: the agent verified its own output instead of trusting its first draft.

---

[.text: alignment(left), text-scale(0.80)]
[.list: alignment(left), text-scale(0.80)]
[.inline-code: text-scale(0.80)]
[.autoscale: false]

# **Honest Scorecard for skills**

## Beyond the catch, it's incremental

- **Gains:** extracted `ChampionCard.astro`, `role="img"`/`aria-label` on the sprite icon, one mobile grid fix, `compressHTML: true`
- **Regressions:** dropped `tsconfig.json` strict mode, deleted `src/env.d.ts`, lost a `.sr-only` utility and a global `img` reset
- **`astro` skill's guidance:** mostly generic project-structure/CLI knowledge that didn't change anything; stable-since-v2 APIs the model already knew

^ Live-demo friction: npx -y chrome-devtools-axi misrouted in the sandbox; the agent worked around it with npm exec -y -- chrome-devtools-axi.

^ Skills don't remove all friction: they give the agent a path through it, and something to verify against.

---

[.text: alignment(left), text-scale(0.80)]
[.list: alignment(left), text-scale(0.80)]
[.inline-code: text-scale(0.80)]
[.autoscale: false]
[.build-lists: false]

# **Honest Scorecard for skills**

## Beyond the catch, it's incremental

- **Gains:** extracted `ChampionCard.astro`, `role="img"`/`aria-label` on the sprite icon, one mobile grid fix, `compressHTML: true`
- **Regressions:** dropped `tsconfig.json` strict mode, deleted `src/env.d.ts`, lost a `.sr-only` utility and a global `img` reset
- **`astro` skill's guidance:** mostly generic project-structure/CLI knowledge that didn't change anything; stable-since-v2 APIs the model already knew

`chrome-devtools-axi` is what changed the outcome; `astro` mattered less than expected

^ Live-demo friction: npx -y chrome-devtools-axi misrouted in the sandbox; the agent worked around it with npm exec -y -- chrome-devtools-axi.

^ Skills don't remove all friction: they give the agent a path through it, and something to verify against.

---

[.text: alignment(left), text-scale(0.80)]
[.list: alignment(left), text-scale(0.80)]
[.autoscale: false]

# **Branch 3: `impeccable`**

## A design-vocabulary skill

```bash
npx skills add pbakaus/impeccable
```

- 23 commands: `polish`, `bolder`, `delight`, `animate`, `critique`, `audit`, …
- **58 detector rules, no LLM, no API key**: pure static analysis
- Targets named AI-UI tells: *"`Inter` for everything, purple-to-blue gradients,
  cards nested in cards"*

^ Branched off the finished no-skills page: same copy, same champions, same Ironclad bug; content was explicitly out of scope for this pass.

^ Holds under "offline": no network call, no model call, just rules.

---

[.text: alignment(left), text-scale(0.80)]
[.list: alignment(left), text-scale(0.80)]
[.autoscale: false]
[.build-lists: false]

# **Branch 3: `impeccable`**

## A design-vocabulary skill

```bash
npx skills add pbakaus/impeccable
```

- 23 commands: `polish`, `bolder`, `delight`, `animate`, `critique`, `audit`, …
- **58 detector rules, no LLM, no API key**: pure static analysis
- Targets named AI-UI tells: *"`Inter` for everything, purple-to-blue gradients,
  cards nested in cards"*

The `no-skills` page has both tells **verbatim**.

^ Branched off the finished no-skills page: same copy, same champions, same Ironclad bug; content was explicitly out of scope for this pass.

^ Holds under "offline": no network call, no model call, just rules.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **The Visual Payoff**

## `no-skills` vs `impeccable`

![inline fit](img/cmp-hero.png)

^ Gradient wordmark → solid `--accent` + matched glow. Detector: 1 finding (`gradient-text`) before, 0 after. Same neon read as before; just not the anti-pattern impeccable names.

^ Note that the agent *still* missed the gradient in the "Coming soon" button

---

[.text: alignment(left)]
[.list: alignment(left)]

# **The Visual Payoff**

## Card grid → roster list

![inline fit](img/cmp-roster.png)

^ Uniform icon+heading+text cards (explicitly banned in impeccable's craft-floor guidance) became a single panel with hairline-divided rows. Monospace given a real job: HUD tags, role labels, stat columns, not "Inter for everything." Reads like a champion-select screen now, not a SaaS template grid.

---

[.text: alignment(left)]
[.list: alignment(left)]

# **The Honest Asterisk**

## A design-polish skill still needs a second pass

The row-layout redesign introduced its **own** real bug during verification:

```text
daf1000 fix: prevent champion role text from overflowing into ability column
d6f403b fix: replace Ironclad's mismatched turret sprite with a hue badge
d61d231 style: stack champion role tag and analogue text on separate lines
```

Ironclad's role text ("tank / bruiser") overflowed a fixed-width flex column
into the passive-ability text next to it (`.champion-meta` had no
`flex-wrap`).

**Caught by eye during a manual screenshot check, not by the skill itself.**

^ Good, honest line for the talk: a design-polish skill changes what you're guarding against, not whether you still need to look.

---

[.text: alignment(left), text-scale(0.75)]
[.list: alignment(left), text-scale(0.75)]
[.autoscale: false]

# **Takeaway**

## Skills change your leverage, not your obligation to verify

- `chrome-devtools-axi`: the agent could *see* its own output and catch a real bug
- `impeccable`: 58 offline rules caught named anti-patterns no eyeballing would flag by habit
- Both still needed a manual review; leverage isn't a replacement for verification

^ This is the line to leave the room with.

---

[.text: alignment(left), text-scale(0.75)]
[.list: alignment(left), text-scale(0.75)]
[.autoscale: false]
[.build-lists: false]

# **Takeaway**

## Skills change your leverage, not your obligation to verify

- `chrome-devtools-axi`: the agent could *see* its own output and catch a real bug
- `impeccable`: 58 offline rules caught named anti-patterns no eyeballing would flag by habit
- Both still needed a manual review; leverage isn't a replacement for verification

**The caveat still holds:** web search would have narrowed some of this gap,
just not as precisely, and not offline.

^ This is the line to leave the room with.

---

[.text: alignment(left)]
[.list: alignment(left)]
[.autoscale: false]
[.inline-code: text-scale(0.7)]

# **Try It**

`npx skills add https://github.com/astrolicious/agent-skills --skill astro`
`npx skills add kunchenguid/chrome-devtools-axi --skill chrome-devtools-axi`
`npx skills add pbakaus/impeccable`

![inline original](img/qr.png)

^ Thanks for watching, happy to discuss offline.
