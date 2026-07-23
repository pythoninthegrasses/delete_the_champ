/*
 * Champion stat blocks + ability templates. The server instantiates these
 * when the game starts and feeds the data to the renderer on every snapshot.
 *
 * All originals were designed to mirror a classic S2/S3 archetype:
 *   Ironclad — top  tank/bruiser
 *   Hex     — mid  AP burst
 *   Bolt    — ADC  crit ranged carry
 *   Warden  — sup  enchanter / tank peel
 *   Shade   — jngl mobile assassin
 *   Emu     — jngl scout / trapper
 */

export interface AbilityTemplate {
  key: 'Q' | 'W' | 'E' | 'R';
  name: string;
  description: string;
  cooldown: number; // seconds
  cost: number; // mana
  /** Visual + gameplay tags used by client/server to render + apply effects */
  tags: string[];
  /** Authoritative impl runs server-side; receives caster/target/world state. */
  impl: AbilityImpl;
}

export type AbilityImpl = (state: AbilityCtx) => AbilityResult;

export interface AbilityCtx {
  caster: ChampionState;
  target: ChampionState | null;
  position: { x: number; y: number };
  world: WorldView;
  dt: number;
}

export interface AbilityResult {
  castTime: number; // seconds wind-up before effect applies
  effectMs: number; // duration (ms)
  damage: number; // pre-mitigation
  damageType: 'PHYSICAL' | 'MAGICAL' | 'TRUE';
  projectiles: ProjectileSpawn[];
  aoe?: { x: number; y: number; radius: number; damage: number; effect: string; effectMs: number };
  selfEffect?: { tag: string; ms: number; value: number };
  execute?: boolean; // overrides damage below threshold
  executeThreshold?: number; // 0..1 fraction
  broadcast?: string; // chat message on hit
}

export interface ProjectileSpawn {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  damageType: 'PHYSICAL' | 'MAGICAL' | 'TRUE';
  effect: string | null;
  effectMs: number;
  radius: number;
  speed: number;
  ttl: number;
  friendly: boolean;
}

export interface WorldView {
  champions: ChampionState[];
  monsters: { id: string; x: number; y: number; team: 'NEUTRAL'; alive: boolean }[];
  inRangeOf: (
    x: number,
    y: number,
    radius: number,
    pred: (c: ChampionState) => boolean,
  ) => ChampionState[];
}

export interface ChampionState {
  id: string;
  playerId: string;
  championId: string;
  role: 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT';
  team: 'BLUE' | 'RED';
  x: number;
  y: number;
  baseMoveSpeed: number;
  moveSpeed: number;
  baseAd: number;
  ad: number;
  baseAp: number;
  ap: number;
  hpMax: number;
  hp: number;
  manaMax: number;
  mana: number;
  armor: number;
  mr: number;
  attackRange: number;
  attackSpeedBase: number; // attacks per second at level 1
  attackSpeed: number; // current, after buffs/items
  critChance: number; // 0..1
  critDamage: number; // 1.5 default
  arPenFlat: number;
  arPenPct: number; // 0..1, from items (e.g. Piercer's Fang)
  cdr: number; // 0..1 cooldown reduction from items, capped at 0.4
  itemHp5: number; // HP regen per 5s granted by items
  itemMp5: number; // mana regen per 5s granted by items
  abilityPowerDamage: number; // bonus AP ratio damage tracking
  level: number;
  xp: number;
  gold: number;
  goldPer10: number; // passive gold income per 10s: base + rune/mastery Utility bonuses
  respawnTimer: number; // seconds remaining
  alive: boolean;
  killScore: number;
  deathScore: number;
  assistScore: number;
  cs: number;
  cooldowns: { Q: number; W: number; E: number; R: number };
  buffs: { tag: string; ms: number; value: number; source: string }[];
  items: string[];
  shielded: number; // amount of shield currently active
  recentDamageDealt: number; // session total — surfaced in end-of-game screen
  facing: number;
  passive: PassiveImpl | null;
  /** Level-up mutator — growth +0.85 HP/lvl, +3 AD/lvl, +3.5 armor/lvl etc. */
  levelUp?: () => void;
  /** Server-side scratch: autoattack timer (seconds until next attack). */
  __aaT?: number;
  /** Server-side scratch: last gold total seen by the item income tick. */
  __lastGold?: number;
  /** Server-side scratch: game-time (seconds) of the last item hp5/mp5 tick. */
  __lastRegen?: number;
}

export interface PassiveResult {
  onAuto?: (
    state: ChampionState,
    target: ChampionState | null,
  ) => { bonusDamage: number; bonusEffect: { tag: string; ms: number; value: number } | null };
  onTick?: (
    state: ChampionState,
    dt: number,
  ) => { hpDelta: number; other: { tag: string; ms: number; value: number } | null };
  onRespawn?: (state: ChampionState) => void;
}

export interface PassiveImpl {
  name: string;
  description: string;
  apply?: PassiveResult;
}

export interface ChampionTemplate {
  id: string;
  name: string;
  role: 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT';
  attackRange: number; // 175 melee, 550 ranged
  /**
   * Primary stats. Per-level growth below is implicit:
   *   HP >= 85, AD += 3, Armor += 3.5, AP stays at 0 unless tagged ability.
   */
  baseHp: number;
  baseMp: number;
  baseAd: number;
  baseArmor: number;
  baseMr: number;
  baseMs: number;
  attackSpeedBase: number;
  attackRangeStat: number;
  critChance: number;
  critDamage: number;
  passive: PassiveImpl;
  abilities: AbilityTemplate[];
  hue: number; // for player color highlight
}

/* ------------------------------------------------------------------ */
/* IRONCLAD — top lane tank/bruiser. Garen analogue.                  */
/* Passive: Perseverance — regenerate 1.5% max HP every second when    */
/* out of combat (no damage taken for 7s).                              */
/*------------------------------------------------------------------- */
const ironclad = {
  id: 'ironclad',
  name: 'Ironclad',
  role: 'TOP' as const,
  attackRange: 175,
  baseHp: 620,
  baseMp: 250,
  baseAd: 60,
  baseArmor: 30,
  baseMr: 28,
  baseMs: 340,
  attackSpeedBase: 0.625,
  attackRangeStat: 175,
  critChance: 0.0,
  critDamage: 1.75,
  passive: {
    name: 'Perseverance',
    description: 'Out of combat for 7s: +1.5% max HP per second.',
    apply: {
      onTick: (s, dt) => {
        const combat = s.buffs.find((b) => b.tag === 'COMBAT')?.ms ?? 0;
        if (combat > 0) return { hpDelta: 0, other: null };
        const regen = s.hpMax * 0.015 * dt;
        return { hpDelta: regen, other: null };
      },
    },
  },
  abilities: [
    {
      key: 'Q' as const,
      name: 'Bulwark Strike',
      description:
        'Next autoattack silences target and removes all slows on self. +30% movement for 1.5s.',
      cooldown: 8,
      cost: 0,
      tags: ['silence', 'movement'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 1500,
        damage: 0,
        damageType: 'PHYSICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'STRIDE', ms: 1500, value: 0.3 },
      }),
    },
    {
      key: 'W' as const,
      name: 'Steadfast',
      description: 'Reduce incoming damage by 30% for 2.5s.',
      cooldown: 14,
      cost: 0,
      tags: ['shield'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 2500,
        damage: 0,
        damageType: 'TRUE' as const,
        projectiles: [],
        selfEffect: { tag: 'DAMAGE_REDUCTION', ms: 2500, value: 0.3 },
      }),
    },
    {
      key: 'E' as const,
      name: 'Iron Cyclone',
      description:
        'Spin for 3s dealing 25 (+10% bonus HP) physical damage per second to nearby enemies.',
      cooldown: 9,
      cost: 30,
      tags: ['aoe', 'physical'],
      impl: ({ caster, world }) => {
        const radius = 280;
        const inRange = world.inRangeOf(
          caster.x,
          caster.y,
          radius,
          (c) => c.team !== caster.team && c.alive,
        );
        return {
          castTime: 0,
          effectMs: 3000,
          damage: 25 + 0.1 * caster.hpMax,
          damageType: 'PHYSICAL' as const,
          projectiles: [],
          aoe: {
            x: caster.x,
            y: caster.y,
            radius,
            damage: 25 + 0.1 * caster.hpMax,
            effect: '',
            effectMs: 500,
          },
        };
      },
    },
    {
      key: 'R' as const,
      name: 'Juggernaut',
      description:
        'Execute on enemy below 25% HP, else deal 250 + 25% missing HP as physical damage.',
      cooldown: 110,
      cost: 100,
      tags: ['execute'],
      impl: ({ caster, target }) => {
        if (!target) {
          return {
            castTime: 0,
            effectMs: 0,
            damage: 0,
            damageType: 'PHYSICAL' as const,
            projectiles: [],
          };
        }
        const dmg = 250 + 0.25 * (target.hpMax - target.hp);
        const execute = target.hp <= 0.25 * target.hpMax;
        return {
          castTime: 0.25,
          effectMs: 0,
          damage: dmg,
          damageType: 'PHYSICAL' as const,
          projectiles: [],
          execute,
          executeThreshold: 0.25,
          broadcast: execute ? 'EXECUTION' : null,
        };
      },
    },
  ],
  hue: 60,
};

/* ------------------------------------------------------------------ */
/* HEX — mid lane AP burst. Lux/Annie analogue.                        */
/* Passive: Arcane Mark — abilities mark targets for 4s; next ability   */
/* triggers the mark for +50 (+30% AP) bonus magic damage.              */
/*------------------------------------------------------------------- */
const hex = {
  id: 'hex',
  name: 'Hex',
  role: 'MID' as const,
  attackRange: 550,
  baseHp: 510,
  baseMp: 340,
  baseAd: 52,
  baseArmor: 22,
  baseMr: 30,
  baseMs: 330,
  attackSpeedBase: 0.65,
  attackRangeStat: 550,
  critChance: 0.0,
  critDamage: 1.75,
  passive: {
    name: 'Arcane Mark',
    description:
      'Abilities apply a mark for 4s. Recasting on a marked target detonates it for bonus magic damage.',
    apply: { onAuto: () => ({ bonusDamage: 0, bonusEffect: null }) },
  },
  abilities: [
    {
      key: 'Q' as const,
      name: 'Binding Sigil',
      description: 'Fire a skillshot that roots the first enemy hit for 1.5s.',
      cooldown: 9,
      cost: 60,
      tags: ['root', 'skillshot'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = 1800;
        return {
          castTime: 0,
          effectMs: 1500,
          damage: 80 + 0.5 * caster.ap,
          damageType: 'MAGICAL' as const,
          projectiles: [
            {
              x: caster.x,
              y: caster.y,
              vx: (dx / len) * speed,
              vy: (dy / len) * speed,
              damage: 80 + 0.5 * caster.ap,
              damageType: 'MAGICAL' as const,
              effect: 'ROOT',
              effectMs: 1500,
              radius: 60,
              speed,
              ttl: 1.6,
              friendly: false,
            },
          ],
        };
      },
    },
    {
      key: 'W' as const,
      name: 'Aegis Veil',
      description: 'Shield self for 180 + 50% AP for 2.5s.',
      cooldown: 12,
      cost: 70,
      tags: ['shield'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 2500,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'SHIELD', ms: 2500, value: 180 + 0.5 * caster.ap },
      }),
    },
    {
      key: 'E' as const,
      name: 'Nova Zone',
      description: 'Drop a slowing field at target location (320 radius) for 3s. 35% slow.',
      cooldown: 10,
      cost: 70,
      tags: ['aoe', 'slow'],
      impl: ({ caster, position }) => ({
        castTime: 0.2,
        effectMs: 3000,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        aoe: {
          x: position.x,
          y: position.y,
          radius: 320,
          damage: 0,
          effect: 'SLOW',
          effectMs: 3000,
        },
      }),
    },
    {
      key: 'R' as const,
      name: 'Beam of Ruin',
      description: 'Long-range laser dealing 300 + 80% AP magic damage after 0.5s cast.',
      cooldown: 75,
      cost: 100,
      tags: ['beam'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = 2400;
        return {
          castTime: 0.5,
          effectMs: 0,
          damage: 300 + 0.8 * caster.ap,
          damageType: 'MAGICAL' as const,
          projectiles: [
            {
              x: caster.x,
              y: caster.y,
              vx: (dx / len) * speed,
              vy: (dy / len) * speed,
              damage: 300 + 0.8 * caster.ap,
              damageType: 'MAGICAL' as const,
              effect: null,
              effectMs: 0,
              radius: 110,
              speed,
              ttl: 1.4,
              friendly: false,
            },
          ],
          broadcast: '🔥 BEAM OF RUIN',
        };
      },
    },
  ],
  hue: 280,
};

/* ------------------------------------------------------------------ */
/* BOLT — bot lane crit carry. Ashe/Caitlyn analogue.                  */
/* Passive: Steady — if standing still for 1.5s, next attack is always */
/* a crit.                                                             */
/*------------------------------------------------------------------- */
const bolt = {
  id: 'bolt',
  name: 'Bolt',
  role: 'ADC' as const,
  attackRange: 575,
  baseHp: 470,
  baseMp: 240,
  baseAd: 56,
  baseArmor: 20,
  baseMr: 26,
  baseMs: 330,
  attackSpeedBase: 0.7,
  attackRangeStat: 575,
  critChance: 0.0,
  critDamage: 2.0,
  passive: {
    name: 'Steady Aim',
    description: 'Standing still 1.5s grants your next attack a guaranteed crit.',
    apply: {
      onAuto: (s, t) => {
        if (!t) return { bonusDamage: 0, bonusEffect: null };
        const steadyActive = (s.buffs.find((b) => b.tag === 'STEADY')?.ms ?? 0) >= 1500;
        if (!steadyActive) return { bonusDamage: 0, bonusEffect: null };
        return { bonusDamage: 0, bonusEffect: { tag: 'STEADY_CRIT', ms: 200, value: 1 } };
      },
    },
  },
  abilities: [
    {
      key: 'Q' as const,
      name: 'Voltaic Strike',
      description: 'Empowered attack: deal 130% AD physical damage and slow by 30% for 1.5s.',
      cooldown: 8,
      cost: 40,
      tags: ['empowered'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 1500,
        damage: 1.3 * caster.ad,
        damageType: 'PHYSICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'NEXT_AUTO_EMPOWER', ms: 6000, value: 0.3 },
      }),
    },
    {
      key: 'W' as const,
      name: 'Arrow Volley',
      description: 'Fire 5 arrows in a 60° cone dealing 40% AD each.',
      cooldown: 12,
      cost: 60,
      tags: ['cone', 'aoe'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = 1500;
        const arrows: ProjectileSpawn[] = [];
        for (let i = -2; i <= 2; i++) {
          const ang = Math.atan2(dy, dx) + (i * Math.PI) / 12;
          arrows.push({
            x: caster.x,
            y: caster.y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            damage: 0.4 * caster.ad,
            damageType: 'PHYSICAL' as const,
            effect: null,
            effectMs: 0,
            radius: 30,
            speed,
            ttl: 1.2,
            friendly: false,
          });
        }
        return {
          castTime: 0,
          effectMs: 0,
          damage: 0,
          damageType: 'PHYSICAL' as const,
          projectiles: arrows,
        };
      },
    },
    {
      key: 'E' as const,
      name: 'Stormstep',
      description: 'Dash to target location (450 units). Cannot cross walls.',
      cooldown: 14,
      cost: 50,
      tags: ['dash'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const dist = Math.min(450, len);
        return {
          castTime: 0,
          effectMs: 0,
          damage: 0,
          damageType: 'PHYSICAL' as const,
          projectiles: [],
          selfEffect: { tag: 'DASH', ms: 250, value: dist, fx: dx / len, fy: dy / len } as any,
        };
      },
    },
    {
      key: 'R' as const,
      name: 'Storm Lance',
      description: 'Fire a global arrow that stuns the first champion hit for 1.5s.',
      cooldown: 100,
      cost: 100,
      tags: ['global', 'stun'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = 2400;
        return {
          castTime: 0.4,
          effectMs: 1500,
          damage: 200 + 1.0 * caster.ad,
          damageType: 'PHYSICAL' as const,
          projectiles: [
            {
              x: caster.x,
              y: caster.y,
              vx: (dx / len) * speed,
              vy: (dy / len) * speed,
              damage: 200 + 1.0 * caster.ad,
              damageType: 'PHYSICAL' as const,
              effect: 'STUN',
              effectMs: 1500,
              radius: 70,
              speed,
              ttl: 6,
              friendly: false,
            },
          ],
          broadcast: '🏹 STORM LANCE',
        };
      },
    },
  ],
  hue: 180,
};

/* ------------------------------------------------------------------ */
/* WARDEN — bot lane enchanter/tank support. Soraka/Taric analogue.    */
/* Passive: Bulwark Aura — allies within 800 units gain +8 armor.      */
/*------------------------------------------------------------------- */
const warden = {
  id: 'warden',
  name: 'Warden',
  role: 'SUPPORT' as const,
  attackRange: 175,
  baseHp: 600,
  baseMp: 280,
  baseAd: 50,
  baseArmor: 35,
  baseMr: 28,
  baseMs: 330,
  attackSpeedBase: 0.6,
  attackRangeStat: 175,
  critChance: 0.0,
  critDamage: 1.75,
  passive: {
    name: 'Bulwark Aura',
    description: 'Allies within 800 units gain +8 armor; you also gain an extra +8 armor.',
    apply: {
      onTick: (s, dt) => {
        // Aura is applied externally near allies — kept lightweight here.
        const aura = s.buffs.find((b) => b.tag === 'AURA_ARMOR')?.ms ?? 0;
        return { hpDelta: 0, other: aura > 0 ? { tag: 'AURA_ACTIVE', ms: aura, value: 8 } : null };
      },
    },
  },
  abilities: [
    {
      key: 'Q' as const,
      name: 'Renewing Light',
      description: 'Heal target ally for 120 + 50% AP. Range 700.',
      cooldown: 8,
      cost: 80,
      tags: ['heal', 'targeted'],
      impl: ({ caster }) => ({
        castTime: 0.2,
        effectMs: 0,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'QUEUED_HEAL', ms: 200, value: 120 + 0.5 * caster.ap },
      }),
    },
    {
      key: 'W' as const,
      name: 'Taunt Cry',
      description: 'Force nearby enemies to walk toward you for 1.5s.',
      cooldown: 14,
      cost: 70,
      tags: ['taunt'],
      impl: ({ caster }) => ({
        castTime: 0.1,
        effectMs: 1500,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        aoe: { x: caster.x, y: caster.y, radius: 350, damage: 0, effect: 'TAUNT', effectMs: 1500 },
        selfEffect: { tag: 'TAUNT_CASTER', ms: 1500, value: 1 },
      }),
    },
    {
      key: 'E' as const,
      name: 'Aegis Bond',
      description: 'Cast on ally: shield for 160 + 40% AP for 3s, range 700.',
      cooldown: 12,
      cost: 80,
      tags: ['shield', 'targeted'],
      impl: ({ caster }) => ({
        castTime: 0.2,
        effectMs: 3000,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'QUEUED_SHIELD', ms: 200, value: 160 + 0.4 * caster.ap },
      }),
    },
    {
      key: 'R' as const,
      name: 'Dawnbringer',
      description: 'Heal all allied champions for 300 + 60% AP instantly.',
      cooldown: 120,
      cost: 120,
      tags: ['global', 'heal'],
      impl: ({ caster }) => ({
        castTime: 0.4,
        effectMs: 0,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'GLOBAL_HEAL', ms: 0, value: 300 + 0.6 * caster.ap },
        broadcast: '🌟 DAWNBRINGER',
      }),
    },
  ],
  hue: 30,
};

/* ------------------------------------------------------------------ */
/* SHADE — jungler mobile assassin. Shaco/Nocturne analogue.           */
/* Passive: Backstab — autoattacks from behind deal +15% damage.       */
/*------------------------------------------------------------------- */
const shade = {
  id: 'shade',
  name: 'Shade',
  role: 'JUNGLE' as const,
  attackRange: 175,
  baseHp: 540,
  baseMp: 280,
  baseAd: 60,
  baseArmor: 26,
  baseMr: 28,
  baseMs: 350,
  attackSpeedBase: 0.7,
  attackRangeStat: 175,
  critChance: 0.05,
  critDamage: 1.75,
  passive: {
    name: 'Backstab',
    description: 'Autoattacks from behind deal +15% physical damage.',
    apply: {
      onAuto: (s, t) => {
        if (!t) return { bonusDamage: 0, bonusEffect: null };
        // If target is facing away from us, deal bonus damage.
        const facingTarget = Math.atan2(s.y - t.y, s.x - t.x);
        const tolerance = Math.PI / 3;
        const isBehind = Math.abs(angleDiff(facingTarget, t.facing)) > Math.PI - tolerance;
        return isBehind
          ? { bonusDamage: 0.15 * s.ad, bonusEffect: null }
          : { bonusDamage: 0, bonusEffect: null };
      },
    },
  },
  abilities: [
    {
      key: 'Q' as const,
      name: 'Phantasm',
      description:
        'Blink to target location (700 units) and leave a decoy at origin that AI-fights for 3s.',
      cooldown: 11,
      cost: 60,
      tags: ['blink', 'decoy'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const dist = Math.min(700, len);
        return {
          castTime: 0,
          effectMs: 3000,
          damage: 0,
          damageType: 'PHYSICAL' as const,
          projectiles: [],
          selfEffect: { tag: 'PHANTASM', ms: 3000, value: dist, fx: dx / len, fy: dy / len } as any,
        };
      },
    },
    {
      key: 'W' as const,
      name: 'Fear Bolt',
      description: 'Autoattack applies 1.3s fear.',
      cooldown: 14,
      cost: 70,
      tags: ['fear', 'on-hit'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 1300,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'NEXT_AUTO_FEAR', ms: 8000, value: 1 },
      }),
    },
    {
      key: 'E' as const,
      name: 'Snare Trap',
      description:
        'Drop a trap at target. Next enemy stepped on is rooted for 1.5s and takes 80 + 50% AD damage.',
      cooldown: 18,
      cost: 70,
      tags: ['trap'],
      impl: ({ caster, position }) => ({
        castTime: 0.2,
        effectMs: 90000, // lasts 90s
        damage: 80 + 0.5 * caster.ad,
        damageType: 'PHYSICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'PLACE_TRAP', ms: 200, value: 0, fx: position.x, fy: position.y } as any,
      }),
    },
    {
      key: 'R' as const,
      name: 'Shadowstrike',
      description:
        'Lock onto a visible enemy champion and blink to them, dealing 150 + 80% AD physical damage.',
      cooldown: 110,
      cost: 100,
      tags: ['global', 'dash'],
      impl: ({ caster, target }) => {
        if (!target) {
          return {
            castTime: 0,
            effectMs: 0,
            damage: 0,
            damageType: 'PHYSICAL' as const,
            projectiles: [],
          };
        }
        return {
          castTime: 1.5, // channel
          effectMs: 0,
          damage: 150 + 0.8 * caster.ad,
          damageType: 'PHYSICAL' as const,
          projectiles: [],
          selfEffect: {
            tag: 'SHADOWSTRIKE',
            ms: 1500,
            value: 0,
            fx: target.x,
            fy: target.y,
          } as any,
          broadcast: '👤 SHADOWSTRIKE',
        };
      },
    },
  ],
  hue: 320,
};

/* ------------------------------------------------------------------ */
/* EMU — scout/trapper skirmisher. Teemo analogue.                     */
/* Passive: Guerrilla Warfare — stand still 2s to camouflage (jungle    */
/* monsters ignore you); breaking camo by moving grants bonus attack   */
/* speed. This engine has no fog-of-war/vision system, so camouflage   */
/* does not hide Emu from other players — see task-016 for the scope   */
/* decision behind that simplification.                                */
/*------------------------------------------------------------------- */
const emu = {
  id: 'emu',
  name: 'Emu',
  role: 'JUNGLE' as const,
  attackRange: 550,
  baseHp: 460,
  baseMp: 300,
  baseAd: 50,
  baseArmor: 18,
  baseMr: 26,
  baseMs: 335,
  attackSpeedBase: 0.7,
  attackRangeStat: 550,
  critChance: 0.0,
  critDamage: 1.75,
  passive: {
    name: 'Guerrilla Warfare',
    description:
      'Standing still for 2s camouflages you from jungle monsters. Moving breaks camouflage and grants +50% attack speed for 3s.',
    apply: {},
  },
  abilities: [
    {
      key: 'Q' as const,
      name: 'Blinding Dart',
      description: 'Fire a skillshot that blinds the first enemy hit for 1.5s.',
      cooldown: 9,
      cost: 60,
      tags: ['blind', 'skillshot'],
      impl: ({ caster, position }) => {
        const dx = position.x - caster.x;
        const dy = position.y - caster.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = 1700;
        return {
          castTime: 0,
          effectMs: 1500,
          damage: 70 + 0.5 * caster.ap,
          damageType: 'MAGICAL' as const,
          projectiles: [
            {
              x: caster.x,
              y: caster.y,
              vx: (dx / len) * speed,
              vy: (dy / len) * speed,
              damage: 70 + 0.5 * caster.ap,
              damageType: 'MAGICAL' as const,
              effect: 'BLIND',
              effectMs: 1500,
              radius: 60,
              speed,
              ttl: 1.6,
              friendly: false,
            },
          ],
        };
      },
    },
    {
      key: 'W' as const,
      name: 'Move Quick',
      description: 'Gain 40% bonus movement speed for 4s.',
      cooldown: 15,
      cost: 50,
      tags: ['movement'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 4000,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'SWIFT', ms: 4000, value: 0.4 },
      }),
    },
    {
      key: 'E' as const,
      name: 'Toxic Shot',
      description:
        'For 6s, basic attacks apply poison dealing 20 (+15% AP) damage per second for 4s.',
      cooldown: 14,
      cost: 50,
      tags: ['on-hit', 'poison'],
      impl: ({ caster }) => ({
        castTime: 0,
        effectMs: 6000,
        damage: 0,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'TOXIC_WINDOW', ms: 6000, value: 1 },
      }),
    },
    {
      key: 'R' as const,
      name: 'Noxious Trap',
      description:
        'Place a stealthed trap. Enemies who trigger it are poisoned and slowed for 3s and take 80 + 30% AP damage.',
      cooldown: 20,
      cost: 100,
      tags: ['trap', 'poison', 'slow'],
      impl: ({ caster, position }) => ({
        castTime: 0.2,
        effectMs: 90000,
        damage: 80 + 0.3 * caster.ap,
        damageType: 'MAGICAL' as const,
        projectiles: [],
        selfEffect: { tag: 'PLACE_TRAP', ms: 200, value: 0, fx: position.x, fy: position.y } as any,
      }),
    },
  ],
  hue: 100,
};

function angleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

export const CHAMPION_TEMPLATES: Record<string, ChampionTemplate> = {
  ironclad,
  hex,
  bolt,
  warden,
  shade,
  emu,
};

export const CHAMPION_LIST = Object.values(CHAMPION_TEMPLATES);
