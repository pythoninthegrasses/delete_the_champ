# Map visual design

How the procedural PixiJS map approximates its reference image, and the
rules to follow when extending it. Code is the source of truth for exact
values — this doc explains intent. Verification workflow lives in
[development.md](development.md).

## Target and what "parity" means

The reference is `img/summoners_rift.jpg`, a Summoner's Rift map render.
It is gitignored (Riot IP — never commit it or bake it into a texture);
plain `fd` won't find it, use `fd -I`. Parity means matching its *tone and
shape language* procedurally — palette values, silhouette irregularity,
density of detail — not copying pixels. Everything on the map is drawn
from primitives in `src/lib/client/game.ts`.

## Gap analysis (what the near-replica pass fixed)

An earlier build had correct *layout* (lane routes, river diagonal, pits,
mirrored bases) but read as an abstract facsimile: an axis-aligned square
with a bright tan "racetrack" border, a fat straight mid diagonal,
bullseye objective pits, a flat blue S-band river, and a uniform tree-dot
jungle. A supervised iteration pass (hermes planner + local builder,
screenshot-gated each step) closed the look gap:

1. **Objective pits** no longer draw as concentric-disc bullseyes. Each
   is an irregular water alcove carved off the river (a single
   noise-perturbed blob in the river tone) with boulders only on the
   outer rim arc (respecting `openingAngle`) and one soft creature glow —
   no ring/reticle stroke of any kind.
2. **Lanes** follow a superellipse circuit. TOP+BOT are arcs of one
   squarish superellipse (`LANE_LOOP` in `constants.ts`: a = b, n ≈ 10,
   centered on the map center), sampled densely and drawn as ONE
   continuous path per paint layer — never per-segment strokes, which
   left visible round-cap "pipe ends" at joints and corners. Lane ends
   extend under the base plazas so no end cap is ever visible. The road
   itself is a *subtle* dirt track (one muted `lane.mid` fill plus a
   faint narrow `lane.lit` center) only slightly warmer than the grass;
   the corridor is defined mostly by the gray walls and jungle beside
   it. Gameplay waypoints and turrets are snapped onto the arc.
3. **River** meanders (9 point-symmetric waypoints) and widens into pools
   only at the two pits; no bright centerline stripe.
4. **Jungle** reads as clustered canopy masses with camp clearings and
   brush lobes, grounded by ambient-occlusion halos, not empty grass.
5. **Tone** is a bright midday grass-green, evenly lit edge to edge
   (vignette pushed to ~0.04, no global tint pass), with low-amplitude
   fbm mottle between the mid and lit grass stops for texture. Value
   structure comes from the dark canopy/wall *objects* against the
   bright ground — not from shadow painted onto the grass. An attempted
   ambient-occlusion pass (shadow halos on the ground around groves,
   walls, and rocks) was tried and reverted: detached low-alpha shadow
   blobs read as stains/cloud-shadows, not depth.
6. **Bases** read as light-gray stone plazas (nexus, inhibitors, base
   turret tower sprites, and a distinct fountain pool offset behind the
   Nexus toward the back corner) rather than a bare glowing crystal.
7. **Arena boundary** is a rough square, not a disc. The play-area edge
   polygon in `drawSurround` uses a high-exponent superellipse radius
   `r(a) = R / (|cos a|^n + |sin a|^n)^(1/n)` (parameters in
   `RENDER.playAreaShape`: exponent 20, inset 60, wobble 280, 240
   samples) plus the organic noise wobble, so the grass field reaches
   all four map corners and both base plazas sit ON the field. An
   earlier constant-radius version stranded the bases ~2000 units
   outside the field in dark surround. Everything downstream (grass
   cutout, cliff bevel, tree bands, warm lip) consumes the same
   `edgePts` polygon, so the shape lives in exactly one place.
8. **Palette** is restrained: grass/jungle/lane ramps were desaturated
   30–40% in HSL at *constant lightness* (muted olive, not neon lime) —
   never darken lightness to add mood; that reads as dusk and was
   reverted once already.

Before/after full-map screenshots live under `img/`
(`summoners_rift_before.png` vs `summoners_rift_after.png`, both
gitignored); retake them with the `__debugGame` zoom recipe in
development.md when re-evaluating.

## Palette

All colors live in `src/lib/client/render-config.ts` (`PALETTE`); nothing
in `game.ts` hardcodes a terrain color except team/objective accents.
Ramps are dark→light within a family; pick from the ramp, don't invent
new hexes inline.

Values below are indicative only — `render-config.ts` is authoritative and
the ramps were lifted to a bright-midday range during the near-replica
pass (grass toward emerald, walls to medium gray, plaza to light granite).

| Ramp | Role | Values (dark → light) |
| --- | --- | --- |
| grass | open ground base + patch variation | deep `48613e`, mid `86a16c` (field), lit `a6be89`, patch `9ab17b`, pale `c2d0a4`, warm `c5c594`, brow `394a32` (under-tree only) |
| jungle | canopy, floor beds, brush | shadow `2e3e29`, floor `3c512f`/`50673b`, canopy `50673b`/`657f4b`/`849b5d`/`a1b573`, bush `809b5d`/`afc283` |
| rock | walls, pit rims, surround | shadow `2a3329`, dark `525c4d`, mid `8a9484`, lit `b0b8a4`, pale `d0d6c2` |
| water | river, pools | bank `4a6038`, shore `6a9078`, mid `4a6e8c` (pit floor), deep `2c466a`, bright `6589a4`, shimmer `b8d6e0` |
| lane | worn dirt roads | shadow `4a4435`, edge `5f5643`, dark `726954`, mid `908568` (fill), lit `a99e7f`, pale `beb594` |
| base | plaza stone | shadow `2f3438`, plinth `7e858d`, platform `b0b7be`, mid `c9d0d6`, rim `dde2e7`, pale `eef2f5`, fountain `5a87a0` |

Light comes from the top-left (`RENDER.LIGHT`, normalized (-0.6, -0.8)).
Highlights offset opposite the light vector; shadows offset along it.

## Layer stack and baking

Static terrain is drawn once at init and baked to a RenderTexture
(`RENDER.bakeTerrain`, `bakeScale` 0.5 → 6400 px texture). Bake order in
`drawTerrain`:

1. ground (gradient + grass patches)
2. surround (rock border, forest frame, dark border ring)
3. jungle floor (quadrant beds, groves, brush)
4. foliage (wall ribbons with canopy)
5. river (banks, pools, water, shimmer)
6. bases (plazas, rings, fountain glow)
7. grade (intentionally empty — the reference has no global overlay tint
   or dark scratch pass; the slot stays in the orchestrator so pass order
   is stable. Do not refill it with ground-shadow "AO" blobs: that was
   tried and reverted — see the tone note above)
8. vignette

Lanes bake to a second texture layered above the terrain; camp markers
stay live (simple shapes). Because terrain bakes once, **every terrain
edit needs a hard reload to show up** — HMR alone won't rebake.

## Per-feature treatment rules

- **Lanes** are low-contrast worn dirt drawn as ONE continuous path per
  paint layer over a densely sampled `LANE_LOOP` superellipse arc
  (TOP/BOT) or the straight MID polyline — never per-segment strokes,
  which leave visible round-cap "pipe ends" at every joint. Ends extend
  under the base plazas. No bright center stripe, no endpoint caps.
- **River** meanders (9 authored waypoints, point-symmetric through map
  center) and widens into `TERRAIN_FEATURES.riverPools` at each pit. One
  soft mid-tone depth stroke; sparse direction-aligned shimmer flecks,
  never a continuous bright stripe. Bank edges are noise-perturbed.
- **Objective pits** are alcoves off the river: an irregular water basin
  in the river tone (one noise-perturbed blob, no ring stroke), a boulder
  arc (`rockOutcrop`) only on the outer rim with a gap at `openingAngle`,
  conifers behind the rim, and a single soft creature glow.
- **Walls** are forested earth masses, not bare rock: dark jungle-floor
  underlay, rock ribbon strokes, dense staggered conifer rows.
- **Jungle quadrants** get two-layer dark floor blobs and clustered
  groves (5–9 conifers each) so inter-lane space reads as canopy.
- **Brush** is 2–3 overlapping small lobes with dense tufts — clumped
  grass, not an island.
- **Bases** are light-gray terraced stone plazas (nexus, inhibitors, base
  turret towers) with a distinct fountain pool offset behind the Nexus,
  toward the back corner — derived in `game.ts` from `NEXUS[team]` and the
  map center so RED mirrors BLUE automatically.
- **Map edge** is a rough-square boundary (see gap-analysis item 7;
  parameters in `RENDER.playAreaShape`) framed by a perimeter tree band,
  dark ring overlay, and a deep-forest renderer background so nothing
  outside the world shows through. The band's tree count scales off
  `polygonLength(edgePts)` (never a hardcoded count) so a longer boundary
  gets proportionally more trees, stepping 300–650 units inward. The two
  neutral map corners (NW/SE, between the `LANE_LOOP` arc and the
  boundary) carry procedural jungle pockets — clustered groves + rock
  outcrops scattered inside angular windows of the boundary
  parameterization, one loop run for both corners (no hand-authored
  mirror). All perimeter/pocket scatter rejects points within ~350 world
  units of the `LANE_LOOP` arc and inside the base plazas.
- **Symmetry**: BLUE-side features are authored; RED mirrors through the
  map center via `mirrorPoint` (`mirrorWallRibbon`, `mirrorBrushIsland`).
  Never hand-author the red copy.
- **Determinism**: all scatter uses seeded PRNGs (`scatterRandom`,
  `seedFromId`, `makeNoise2D`) so rebakes are identical frame to frame.

## Rendering gotchas

- PixiJS v8 honours **one `stroke()` per path** — chained strokes are
  silently dropped. Re-issue the path for each stroke. Audit with
  `rg '\.stroke\([^)]*\)\s*\.stroke\(' src/lib/client`.
- World-space coordinates live only in `src/lib/shared/constants.ts`;
  presentation knobs only in `render-config.ts`. `tests/map.test.js`
  guards bounds and mirror symmetry — run `task test` after constants
  changes.
