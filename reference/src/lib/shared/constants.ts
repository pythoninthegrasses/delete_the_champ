/*
 * Shared game constants — used by both the authoritative server and the
 * PixiJS renderer so client/server stay in lockstep.
 */

export const GAME_NAME = 'llmao';
export const GAME_TAGLINE = 'Low-Latency Massive Arena Online';
export const GAME_VERSION = '0.1.0';

/** Map dimensions (world space units). */
export const MAP = {
  width: 12800,
  height: 12800,
  /** Display viewport half-extents; the camera follows the player's champion. */
  cameraMinX: 0,
  cameraMinY: 0,
};

/** Mirror a point through the map center — RED geometry derives from BLUE. */
const mirrorPoint = (point: { x: number; y: number }) => ({
  x: MAP.width - point.x,
  y: MAP.height - point.y,
});

/*
 * Lane paths — polyline waypoints used for minion/AI navigation, plus
 * the superellipse that anchors each lane as a continuous arc.
 *
 * Layout follows the classic three-lane frame: TOP runs along the
 * outer-loop superellipse from the blue base exit, counterclockwise
 * through the WEST edge and NW corner and NORTH edge to the red base
 * exit; BOT is the mirror other half (south-east). MID stays the
 * straight diagonal. Each lane snaps to the SAME superellipse so the
 * road is drawn as ONE continuous arc (no per-segment capsule ends).
 *
 * World coordinates live HERE — `LANE_LOOP` is the source of truth for
 * the outer-lane geometry. The renderer (game.ts) samples 48+ points
 * along the arc and draws each paint layer as a single path.
 */
const LANE_LOOP = {
  // Squarish superellipse |(x-cx)/a|^n + |(y-cy)/b|^n = 1 centered on
  // MAP center. n=10 gives the squircle corners the reference has
  // (visibly rounded but still tight at the NW/SE corners), a=b=5252
  // fits the lane spine close to the existing corner waypoint (1500,
  // 1500). The renderer derives cx and cy from MAP.width/2 — never
  // hardcoded twice.
  a: 5252,
  b: 5252,
  n: 10,
} as const;

/**
 * Snap a point to (or near) the closest matching point on the
 * superellipse at the given orientation. Used by tests/constants to
 * snap authored waypoints + turrets + torch anchors onto the arc.
 *
 * `preferT` is the math-angle (radians) we want to land nearest.
 *   west       = π
 *   north      = π/2
 *   south      = 3π/2
 *   east       = 0  /  2π
 *   north-west = 3π/4
 *   south-west = 5π/4
 *   north-east = π/4
 *   south-east = 7π/4
 */
export const LANE_LOOP_GEOMETRY = LANE_LOOP;

export const LANES = {
  TOP: {
    // WP0/WP4 recalibrated (task-037) onto the blue/red base plazas
    // painted in the pre-rendered map image (static/textures/map). WP1–WP3
    // keep their original WEST / NW-CORNER / NORTH superellipse placement,
    // nudged the minimum amount needed to clear painted water/rock pixels
    // (see docs/development.md for the calibration method).
    waypoints: [
      { x: 2370, y: 10330 }, // blue plaza exit, aligned to the painted base
      { x: 1148, y: 6400 }, // math angle π (true west)
      { x: 1676, y: 1846 }, // NW corner, nudged off the painted coastline
      { x: 6421, y: 1172 }, // math angle π/2 (true north), nudged onto grass
      { x: 10430, y: 2470 }, // red plaza exit, aligned to the painted base
    ],
    color: 0x9ad8ff,
  },
  MID: {
    // Straight diagonal from base to base, with the middle waypoint
    // pulled slightly off the y=x diagonal toward the blue side. MID
    // is NOT a superellipse arc — it's drawn as one straight continuous
    // polyline with two segments so the diagonal reads cleanly.
    // Endpoints recalibrated (task-037) onto the painted base plazas.
    waypoints: [
      { x: 2450, y: 10400 },
      { x: 6100, y: 6700 },
      { x: 10300, y: 2600 },
    ],
    color: 0xc9f5a8,
  },
  BOT: {
    // Lane DIRECTION: from blue base exit (SW side of the map) →
    // south edge → SE corner → east edge → red base exit (NE side).
    // This also matches the superellipse arc swept CW from t=3π/4
    // (SW) through south (π/2) → SE (π/4) → east (0) → NE (-π/4).
    //
    // Waypoints are authored independently from TOP — they only need
    // to be on the BOT half of the superellipse (SE quadrant). Mirror
    // reflection through MAP center is NOT required for LANES (test
    // suite enforces lane count + handedness only). Base-adjacent
    // endpoints recalibrated (task-037) onto the painted base plazas;
    // the SE corner is nudged off a painted rock outcrop.
    waypoints: [
      { x: 2480, y: 10530 }, // blue exit (painted base plaza)
      { x: 6500, y: 12100 }, // south edge mid (past center)
      { x: 11373, y: 11417 }, // SE corner, nudged off rock
      { x: 12200, y: 6400 }, // east edge (above center, mirror WP1)
      { x: 10650, y: 2580 }, // red exit (painted base plaza)
    ],
    color: 0xffb1d4,
  },
} as const;

/** Spawn positions for each role — near each team's base, facing its lanes.
 *  RED is generated from BLUE via the implicit mirror (the test suite verifies
 *  MID/ADC/SUPPORT are true point-reflections of BLUE through the map center).
 *  Recalibrated (task-037) onto the base plaza painted in the pre-rendered
 *  map image — shifted as a cluster so the relative role layout is unchanged. */
export const SPAWN = {
  BLUE: {
    TOP: { x: 2100, y: 10200 }, // matches LANES.TOP WP0
    JUNGLE: { x: 3250, y: 9400 },
    MID: { x: 2450, y: 10400 }, // matches LANES.MID WP0
    ADC: { x: 2472, y: 10591 }, // matches LANES.BOT WP0 (the duo lane)
    SUPPORT: { x: 2950, y: 10500 }, // just north of ADC inside the plaza
  },
  RED: {
    TOP: { x: 10700, y: 2600 }, // matches mirror of LANES.TOP WP0
    JUNGLE: { x: 9550, y: 3400 },
    MID: { x: 10350, y: 2400 }, // mirror of BLUE.MID
    ADC: { x: 10328, y: 2209 }, // mirror of BLUE.ADC
    SUPPORT: { x: 9850, y: 2300 }, // mirror of BLUE.SUPPORT
  },
} as const;

export const ROLES = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'] as const;
export type Role = (typeof ROLES)[number];

export const TEAMS = ['BLUE', 'RED'] as const;
export type Team = (typeof TEAMS)[number];

/*
 * Jungle camp definitions. Three classic archetypes, placed inside the two
 * blue-side jungle quadrants: shades + wolves in the west triangle (between
 * TOP and MID), golems in the south triangle (between MID and BOT).
 *
 * Positions nestle into the new lane curve:
 *   • shades sit just south of the west-edge TOP lane bend, between the
 *     west-jungle wall and the riverbank,
 *   • wolves are tucked against the south end of the west-jungle wall,
 *     slightly west so the pack reads as a den surrounded by dense tree
 *     cover rather than floating in open grass,
 *   • golems lie in the south triangle, just north of the golem pocket wall.
 */
export const JUNGLE_CAMPS = [
  // Shades — solo caster analogue (wraiths)
  {
    id: 'shades',
    label: 'Shade Hollow',
    spawn: { x: 4650, y: 6650 },
    monsters: [
      {
        id: 'shade_lord',
        hp: 800,
        damage: 25,
        attackSpeed: 0.6,
        xp: 80,
        gold: 45,
        magicResist: 0,
      },
      {
        id: 'shade_minion',
        hp: 320,
        damage: 12,
        attackSpeed: 0.6,
        xp: 20,
        gold: 15,
        count: 2,
        magicResist: 0,
      },
    ],
    respawnMs: 60000,
    color: 0xa36bff,
  },
  // Pack Wolves — duo melee analogue (wolves)
  {
    id: 'wolves',
    label: 'Pack Den',
    spawn: { x: 2950, y: 8750 },
    monsters: [
      {
        id: 'wolf_alpha',
        hp: 1100,
        damage: 32,
        attackSpeed: 0.55,
        xp: 100,
        gold: 55,
        magicResist: 0,
      },
      {
        id: 'wolf_pup',
        hp: 380,
        damage: 14,
        attackSpeed: 0.6,
        xp: 22,
        gold: 18,
        count: 2,
        magicResist: 0,
      },
    ],
    respawnMs: 60000,
    color: 0x9ad8ff,
  },
  // Stone Golems — duo bruiser analogue (wolves/golems)
  {
    id: 'golems',
    label: 'Stone Sanctum',
    spawn: { x: 9350, y: 10650 },
    monsters: [
      {
        id: 'golem_big',
        hp: 1600,
        damage: 40,
        attackSpeed: 0.4,
        xp: 120,
        gold: 70,
        magicResist: 30,
      },
      {
        id: 'golem_small',
        hp: 600,
        damage: 18,
        attackSpeed: 0.5,
        xp: 25,
        gold: 20,
        count: 1,
        magicResist: 0,
      },
    ],
    respawnMs: 60000,
    color: 0xbfa78a,
  },
] as const;

/** Red-side mirror copy for symmetry. */
export const JUNGLE_CAMPS_RED = JUNGLE_CAMPS.map((camp) => ({
  ...camp,
  spawn: mirrorPoint(camp.spawn),
}));

/*
 * Jungle region rects (world space) — the four triangular quadrants framed
 * by the lane loop and split by the river, approximated as rects: west and
 * south belong to blue, north and east are their red mirrors. Sized to
 * fit the new lane curves so each quadrant cleanly contains its two
 * jungle camps without spilling into the river corridor.
 */
export const JUNGLE_QUADRANTS = [
  { x: 1850, y: 5200, w: 3100, h: 5500 }, // west (blue, TOP↔MID)
  { x: 5450, y: 7800, w: 5550, h: 3150 }, // south (blue, MID↔BOT)
  { x: 1850, y: 1850, w: 5550, h: 3150 }, // north (red, mirror of south)
  { x: 7850, y: 2050, w: 3100, h: 5500 }, // east (red, mirror of west)
] as const;

/*
 * Major objective pits (baron/dragon analogues), carved into the riverbank:
 * the Rift Colossus in the upper-west stretch of the river, the Infernal
 * Drake in its mirrored lower-east stretch. Spawn sits inside the alcove
 * pit floor (i.e. a few hundred units off the river centre-line), so the
 * pit reads as a bowl carved out of the bank rather than a disc on the
 * water.
 */
export const OBJECTIVES = [
  {
    id: 'rift',
    label: 'Rift Colossus', // baron analogue
    spawn: { x: 4550, y: 3300 },
    radius: 580,
    respawnMs: 6 * 60 * 1000,
    hp: 6000,
    damage: 80,
    attackSpeed: 0.35,
    xp: 800,
    gold: 300,
    teamBuff: 'RIFT_BUFF',
  },
  {
    id: 'infernal',
    label: 'Infernal Drake', // dragon analogue
    spawn: { x: 8250, y: 9500 },
    radius: 580,
    respawnMs: 5 * 60 * 1000,
    hp: 4200,
    damage: 65,
    attackSpeed: 0.45,
    xp: 500,
    gold: 250,
    teamBuff: 'DRAGON_BUFF',
  },
] as const;

/*
 * Turret placements per lane, ordered [outer, inner, inhibitor, nexus]
 * from the map center toward the owning base.
 *
 * Every coordinate is MEASURED off the painted structure in the
 * pre-rendered map art (task-038): each anchor is the bottom-center
 * ("foot") of a painted turret, converted from image pixels via
 * world = px / imageDim * 12800 (image is 2188x1920, so the axes scale
 * differently). Turret sprites are bottom-center anchored, so the sprite
 * foot lands exactly on the painted foot.
 *
 * RED is hand-measured the same way, NOT mirror-derived: the art is
 * hand-painted and only approximately 180°-symmetric, so mirroring BLUE
 * cannot land RED sprites on RED's painted structures. (The old
 * mirrorTurrets derivation also implicitly swapped lanes: the mirror of
 * the west-edge TOP corridor is the east-edge BOT corridor.) Lanes are
 * assigned by corridor: TOP = west+north edges, MID = diagonal,
 * BOT = south+east edges, matching LANES.
 *
 * If the map art is ever regenerated, re-measure these anchors against
 * the new art (see docs/development.md for the method).
 */
const BLUE_TURRETS = {
  TOP: [
    // West-edge corridor pair, then the plaza's north-west road pair.
    { x: 1720, y: 4400, type: 'OUTER' },
    { x: 1995, y: 7273, type: 'INNER' },
    { x: 1667, y: 9133, type: 'INHIBITOR' },
    { x: 1679, y: 9693, type: 'NEXUS' },
  ],
  MID: [
    // Field turret on the mid approach, then the plaza's north-east
    // road pair, then the small turret painted beside the nexus.
    { x: 4785, y: 8787, type: 'OUTER' },
    { x: 3656, y: 9573, type: 'INNER' },
    { x: 3358, y: 9993, type: 'INHIBITOR' },
    { x: 2480, y: 10987, type: 'NEXUS' },
  ],
  BOT: [
    // South-edge corridor turret, then the plaza's south road pair.
    { x: 6353, y: 11353, type: 'OUTER' },
    { x: 4154, y: 11573, type: 'INNER' },
    { x: 3498, y: 11580, type: 'INHIBITOR' },
    // No painted counterpart exists for BLUE BOT NEXUS (the art has one
    // nexus-adjacent turret where RED has two); placed lane-consistently
    // on the plaza's south road between the nexus and the inhibitor
    // turret. Nothing for task-039 to erase here.
    { x: 2750, y: 11467, type: 'NEXUS' },
  ],
} as const;

const RED_TURRETS = {
  TOP: [
    // North-edge corridor pair, then the plaza's north-west road pair.
    { x: 4329, y: 2080, type: 'OUTER' },
    { x: 7043, y: 2427, type: 'INNER' },
    { x: 9033, y: 2173, type: 'INHIBITOR' },
    { x: 9694, y: 2193, type: 'NEXUS' },
  ],
  MID: [
    // Field turret on the mid approach, plaza diagonal pair, then the
    // turret painted just west of the nexus.
    { x: 7921, y: 5893, type: 'OUTER' },
    { x: 9606, y: 3907, type: 'INNER' },
    { x: 9945, y: 3647, type: 'INHIBITOR' },
    { x: 10694, y: 2613, type: 'NEXUS' },
  ],
  BOT: [
    // East-edge corridor pair, then the plaza's east road pair.
    { x: 11964, y: 8967, type: 'OUTER' },
    { x: 11460, y: 6107, type: 'INNER' },
    { x: 11577, y: 4387, type: 'INHIBITOR' },
    { x: 11057, y: 2947, type: 'NEXUS' },
  ],
} as const;

export const TURRETS = {
  BLUE: BLUE_TURRETS,
  RED: RED_TURRETS,
} as const;

/** Win condition: destroy enemy nexus. */
// Measured onto the foot of the crystal nexus structure painted at each
// base plaza in the pre-rendered map image (task-038, same method as
// TURRETS — hand-measured per team, not mirrored). NOTE: the nexus has no
// dynamic world sprite (only NEXUS-tier turrets render atlas art), so the
// painted nexus IS its visual — task-039's art cleanup must leave the two
// painted nexus structures in place.
export const NEXUS = {
  BLUE: { x: 2018, y: 11400, hp: 4000, radius: 220 },
  RED: { x: 11238, y: 2653, hp: 4000, radius: 220 },
};

/** Networking. */
export const NET = {
  TICK_RATE: 30,
  TICK_MS: 1000 / 30,
  ROOM_CODE_LENGTH: 5,
};

/** XP thresholds per level (1..18). */
export const XP_TABLE = [
  0,
  280,
  660,
  1140,
  1720,
  2400,
  3180,
  4060,
  5040,
  6120,
  7300,
  8580,
  9960,
  11440,
  13020,
  14700,
  16480,
  18360,
];

/**
 * Per-level stat growth applied on each level-up (levels 2..18). This is the
 * single source of truth for champion scaling — the engine's levelUp mutator
 * reads these values rather than hard-coding them. Concrete per-champion
 * tuning is deferred to individual champion tasks.
 */
export const STAT_GROWTH = {
  hp: 85,
  ad: 3,
  armor: 3.5,
  mr: 1.5,
};

/** Base passive gold income, gold per 10s, before rune/mastery Utility bonuses. */
export const BASE_GOLD_PER_10 = 2;

/**
 * Attack range at or above which a champion's autoattack is delivered as a
 * travelling projectile; below it the attack lands instantly (melee).
 */
export const RANGED_ATTACK_THRESHOLD = 300;

/** Vision / fog constants. */
export const VISION = {
  CHAMPION_BASE: 1200,
  TURRET_BASE: 900,
};

/**
 * River — the perpendicular diagonal (y=x) crossing through map center,
 * with both objective pits (RIFT_COLOSSUS, INFERNAL_DRAKE) carved into its
 * banks. Bases and the MID lane sit on the OTHER diagonal (x+y ~= 12800),
 * so the river never crosses a base. Waypoints follow a real S-curve,
 * point-symmetric through the map center so BLUE/RED stay fair.
 */
export const RIVER = {
  // Narrower corridor than before — kisses each pool's edge then continues
  // through the centre; the meander shape is now visibly different from a
  // straight band. Each waypoint's mirror is also a waypoint (point
  // symmetry), and the ends step inward at each pit so the pool reads as
  // a widened alcove rather than a separate lake.
  waypoints: [
    { x: 3000, y: 2700 },
    { x: 3850, y: 3450 },
    { x: 4700, y: 4350 },
    { x: 5400, y: 5550 },
    { x: 6300, y: 6550 },
    { x: 7350, y: 7200 },
    { x: 8050, y: 8350 },
    { x: 8950, y: 9300 },
    { x: 9800, y: 10300 },
  ],
  // Narrower than the 1000 used before; the river alone is a more
  // thread-like meander now. Pool rx/ry (below) widen the corridor
  // locally to read as an alcove around each pit.
  width: 780,
};

/** Corner base platform radius, centered on each team's NEXUS position. */
export const BASE = {
  radius: 1600,
};

/*
 * Turret combat tuning — single source of truth for the authoritative
 * server (spawnTurrets / turretFire read these). Re-audited for TASK-027:
 *
 * - Previously every tier shared damage {melee:152, ranged:90}, range 850,
 *   attackSpeed 0.7 (~63 champ DPS, no ramp) so a champion could facetank a
 *   turret. LoL turrets escalate: +40% damage per consecutive shot on the
 *   same champion, capped at 2 bonus stacks (max 1.8x), which is what makes
 *   diving lethal. We adopt that ramp and give each tier a distinct champ
 *   base so deeper turrets hit harder, matching LoL's inner>outer scaling.
 * - `minionDamage` stays high enough to one-shot caster minions and chunk
 *   melee minions; it does NOT ramp.
 * - attackSpeed raised 0.7 -> 0.83 (LoL turret cadence ~1.2s/shot) so the
 *   ramp reaches full value quickly and a lingering champion dies in a
 *   bounded ~8-14s depending on HP/tier.
 */
export const TURRET_COMBAT = {
  range: 850,
  attackSpeed: 0.83,
  // Flat damage to minions per tier (no ramp).
  minionDamage: { OUTER: 160, INNER: 175, INHIBITOR: 190, NEXUS: 210 },
  // Base pre-ramp damage to champions per tier.
  champBaseDamage: { OUTER: 152, INNER: 170, INHIBITOR: 185, NEXUS: 200 },
  // Ramp applied to champion damage: +rampPerStack per consecutive shot on the
  // same champion, capped at rampMaxStacks bonus stacks (1.0 -> 1.4 -> 1.8x).
  rampPerStack: 0.4,
  rampMaxStacks: 2,
  // HP: base + per-tier bonus (unchanged from the prior spawnTurrets values).
  hpBase: 1500,
  hpBonus: { OUTER: 0, INNER: 500, INHIBITOR: 700, NEXUS: 400 },
} as const;

/*
 * Base fountain — each team's nexus fires a rapidly-escalating true-damage
 * beam at the nearest ENEMY unit inside its zone, deleting anyone who
 * lingers. The zone is anchored to each team's NEXUS position with a radius
 * derived from BASE.radius (single source of truth — never hand-copied).
 * DPS climbs from baseDps by rampDpsPerSec for every second the beam stays
 * locked on the same target, so even a tank melts within a few seconds.
 */
export const FOUNTAIN = {
  radius: BASE.radius,
  baseDps: 400,
  rampDpsPerSec: 700,
} as const;

/** Renderer camera defaults — shared so the client doesn't hand-roll its own copy. */
export const CAMERA = {
  ZOOM: 0.45,
};

const BLUE_WALL_RIBBONS = [
  // Separates TOP lane's west-edge run from the west jungle quadrant.
  // Reshaped to better match the new lane kink at the NW elbow.
  {
    id: 'blue-west-jungle-wall',
    kind: 'cliff',
    width: 340,
    points: [
      { x: 1750, y: 10600 },
      { x: 2000, y: 8900 },
      { x: 2400, y: 7300 },
      { x: 2800, y: 6200 },
    ],
  },
  // North-west shoulder of MID, walling the west jungle corridor.
  {
    id: 'blue-mid-north-wall',
    kind: 'wall',
    width: 320,
    points: [
      { x: 3050, y: 8800 },
      { x: 4200, y: 7600 },
      { x: 5300, y: 6600 },
    ],
  },
  // South-east shoulder of MID, walling the south jungle corridor.
  {
    id: 'blue-mid-south-wall',
    kind: 'wall',
    width: 320,
    points: [
      { x: 3700, y: 10250 },
      { x: 4850, y: 9100 },
      { x: 5900, y: 8000 },
    ],
  },
  // Separates BOT lane's south-edge run from the south jungle quadrant.
  {
    id: 'blue-south-jungle-wall',
    kind: 'cliff',
    width: 340,
    points: [
      { x: 3450, y: 11050 },
      { x: 5450, y: 10750 },
      { x: 7600, y: 10400 },
      { x: 9550, y: 9950 },
    ],
  },
  // Frames the drake pit's NORTH side (between pit and the river pool
  // midpoint). Pushed inward so it doesn't sit on top of the pit floor.
  {
    id: 'blue-river-bank-wall',
    kind: 'wall',
    width: 300,
    points: [
      { x: 6700, y: 8200 },
      { x: 7300, y: 9100 },
      { x: 7450, y: 10100 },
    ],
  },
  // Pockets the wolf camp against the west jungle wall (re-aligned
  // slightly to wrap around the new camp spawn point).
  {
    id: 'blue-wolf-den-wall',
    kind: 'wall',
    width: 320,
    points: [
      { x: 2350, y: 9650 },
      { x: 3200, y: 9450 },
      { x: 3850, y: 8850 },
    ],
  },
  // Backs the shade camp toward the blue riverbank.
  {
    id: 'blue-shade-riverbank-wall',
    kind: 'wall',
    width: 300,
    points: [
      { x: 3650, y: 6300 },
      { x: 4400, y: 5900 },
      { x: 5150, y: 5600 },
    ],
  },
  // Encloses the golem pocket in the south-east jungle.
  {
    id: 'blue-golem-pocket-wall',
    kind: 'wall',
    width: 320,
    points: [
      { x: 8300, y: 10850 },
      { x: 8950, y: 10250 },
      { x: 9850, y: 9850 },
    ],
  },
  // Inner spine between MID's south shoulder and BOT's approach.
  {
    id: 'blue-south-inner-wall',
    kind: 'wall',
    width: 300,
    points: [
      { x: 5600, y: 9550 },
      { x: 6500, y: 9350 },
      { x: 7200, y: 9050 },
    ],
  },
  // NEW: outer ring of the top base, between base plaza and the west
  // jungle — splits the base plaza from the cliff band.
  {
    id: 'blue-top-base-perimeter',
    kind: 'cliff',
    width: 320,
    points: [
      { x: 1950, y: 11850 },
      { x: 2100, y: 11350 },
      { x: 2150, y: 10800 },
    ],
  },
] as const;

const CENTRAL_WALL_RIBBONS = [
  {
    id: 'center-west-river-gate',
    kind: 'cliff',
    width: 340,
    points: [
      { x: 5000, y: 5900 },
      { x: 5800, y: 6600 },
      { x: 6600, y: 7300 },
    ],
  },
  {
    id: 'center-east-river-gate',
    kind: 'cliff',
    width: 340,
    points: [
      { x: MAP.width - 5000, y: MAP.height - 5900 },
      { x: MAP.width - 5800, y: MAP.height - 6600 },
      { x: MAP.width - 6600, y: MAP.height - 7300 },
    ],
  },
] as const;

const mirrorWallRibbon = (wall: (typeof BLUE_WALL_RIBBONS)[number]) => ({
  ...wall,
  id: wall.id.replace('blue-', 'red-'),
  mirrorOf: wall.id,
  points: wall.points.map(mirrorPoint),
});

const BLUE_BRUSH_ISLANDS = [
  // Slightly smaller and more readable as a discrete shape than before.
  // All values stay within the in-bounds rule (center ± rx/ry ≤ MAP).
  { id: 'blue-shade-brush', center: { x: 4250, y: 7150 }, rx: 360, ry: 240, seed: 4101 },
  { id: 'blue-wolf-brush', center: { x: 2950, y: 9250 }, rx: 340, ry: 230, seed: 4102 },
  { id: 'blue-golem-brush', center: { x: 9350, y: 10150 }, rx: 340, ry: 225, seed: 4103 },
  { id: 'blue-river-brush', center: { x: 5800, y: 7100 }, rx: 330, ry: 220, seed: 4104 },
  { id: 'blue-top-lane-brush', center: { x: 1750, y: 5300 }, rx: 280, ry: 200, seed: 4105 },
  { id: 'blue-bot-lane-brush', center: { x: 5300, y: 11050 }, rx: 280, ry: 200, seed: 4106 },
] as const;

const CENTRAL_BRUSH_ISLANDS = [
  // Mid-brush lobes flanking the central fight, just south of the river.
  { id: 'mid-west-brush', center: { x: 4850, y: 7050 }, rx: 310, ry: 210, seed: 4201 },
  { id: 'mid-east-brush', center: { x: 7950, y: 5650 }, rx: 310, ry: 210, seed: 4202 },
] as const;

const mirrorBrushIsland = (brush: (typeof BLUE_BRUSH_ISLANDS)[number]) => ({
  ...brush,
  id: brush.id.replace('blue-', 'red-'),
  mirrorOf: brush.id,
  center: mirrorPoint(brush.center),
});

/*
 * Lakes where the river widens around each objective pit (baron NW, dragon
 * SE in the reference). Exact mirrors of each other through the map center.
 * Slightly larger and oval-shaped vertically so the pool reads as a
 * reservoir around the pit floor.
 */
const RIVER_POOLS = [
  { objectiveId: 'rift', center: { x: 4550, y: 3500 }, rx: 1600, ry: 1200, seed: 6101 },
  { objectiveId: 'infernal', center: { x: 8250, y: 9300 }, rx: 1600, ry: 1200, seed: 6102 },
] as const;

/** Authored decorative terrain anchors. Renderer derives details procedurally. */
export const TERRAIN_FEATURES = {
  riverPools: RIVER_POOLS,
  wallRibbons: [
    ...BLUE_WALL_RIBBONS,
    ...CENTRAL_WALL_RIBBONS,
    ...BLUE_WALL_RIBBONS.map(mirrorWallRibbon),
  ],
  brushIslands: [
    ...BLUE_BRUSH_ISLANDS,
    ...CENTRAL_BRUSH_ISLANDS,
    ...BLUE_BRUSH_ISLANDS.map(mirrorBrushIsland),
  ],
  baseTerraces: [
    // Wider outer ring (1700 vs the previous 1500) so each base reads as
    // a proper terraced plaza fanning out from the nexus rather than a
    // tight crystal platform. mirrorOf mirrors RED through the centre.
    {
      team: 'BLUE',
      radii: [1700, 1280, 880, 540],
      gateLane: 'BOT',
      wallThickness: 200,
      mirrorOf: undefined as undefined | 'RED',
    },
    {
      team: 'RED',
      radii: [1700, 1280, 880, 540],
      gateLane: 'TOP',
      wallThickness: 200,
      mirrorOf: 'BLUE' as undefined | 'BLUE',
    },
  ],
  laneStoneBands: [
    // Thinner worn paths than before (180->140, 200->160). The lane now
    // reads as a track of dirt visible mostly because it's framed by dark
    // jungle on either side; the `shoulderWidth` is the wider soft falloff,
    // the inner `width` is the actual dirt corridor.
    { lane: 'TOP', width: 140, cobbleSpacing: 480, shoulderWidth: 460 },
    { lane: 'MID', width: 160, cobbleSpacing: 420, shoulderWidth: 500 },
    { lane: 'BOT', width: 140, cobbleSpacing: 480, shoulderWidth: 460 },
  ],
  // Two torch posts per lane segment, assorted along alternating sides —
  // covers the new lane shape without needing more entries than the test
  // minimum of 12 (we ship 14 now).
  torchPosts: [
    { lane: 'TOP', segment: 0, t: 0.35, side: 1 },
    { lane: 'TOP', segment: 1, t: 0.3, side: -1 },
    { lane: 'TOP', segment: 1, t: 0.75, side: 1 },
    { lane: 'TOP', segment: 2, t: 0.4, side: -1 },
    { lane: 'TOP', segment: 3, t: 0.5, side: 1 },
    { lane: 'MID', segment: 0, t: 0.2, side: 1 },
    { lane: 'MID', segment: 0, t: 0.7, side: -1 },
    { lane: 'MID', segment: 1, t: 0.25, side: 1 },
    { lane: 'MID', segment: 1, t: 0.75, side: -1 },
    { lane: 'BOT', segment: 0, t: 0.35, side: -1 },
    { lane: 'BOT', segment: 1, t: 0.3, side: 1 },
    { lane: 'BOT', segment: 1, t: 0.8, side: -1 },
    { lane: 'BOT', segment: 2, t: 0.4, side: 1 },
    { lane: 'BOT', segment: 3, t: 0.5, side: -1 },
  ],
  // Wider pits, wider rims, larger opening (the gap facing the river
  // through which a creature could be smited). openingAngle is in radians;
  // +/-pi/4 leaves a clear ~90° channel onto the water.
  objectivePitRims: [
    { objectiveId: 'rift', radiusPadding: 240, openingAngle: 2.62, rimWidth: 160 },
    { objectiveId: 'infernal', radiusPadding: 240, openingAngle: -0.52, rimWidth: 160 },
  ],
} as const;
