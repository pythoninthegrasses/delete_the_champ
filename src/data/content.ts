/*
 * Teaser copy sourced from the real llmao codebase mirrored into
 * reference/: champion stat blocks (reference/src/lib/shared/champions.ts),
 * map/objective constants (reference/src/lib/shared/constants.ts), and the
 * existing landing page (reference/src/routes/+page.svelte).
 */

export interface ChampionSummary {
  id: string;
  name: string;
  role: string;
  analogue: string;
  /** Null when no matching character sheet ships in public/sprites — falls
   *  back to a hue-tinted monogram badge instead of a mismatched sprite. */
  sprite: { sheet: string; width: number; height: number } | null;
  /** hue from reference/src/lib/shared/champions.ts, used by the fallback badge. */
  hue: number;
  passive: { name: string; description: string };
  ultimate: { name: string; description: string };
}

export const CHAMPIONS: ChampionSummary[] = [
  {
    id: 'ironclad',
    name: 'Ironclad',
    role: 'TOP',
    analogue: 'tank / bruiser',
    // No matching tank/bruiser character sheet ships in public/sprites (only
    // jinx/katarina/lux/teemo/veigar) — fall back to a hue badge rather than
    // showing the unrelated turret sprite as a "champion".
    sprite: null,
    hue: 60,
    passive: {
      name: 'Perseverance',
      description: 'Out of combat for 7s: regenerate 1.5% max HP per second.',
    },
    ultimate: {
      name: 'Juggernaut',
      description: 'Executes below 25% HP, else deals 250 + 25% missing HP physical damage.',
    },
  },
  {
    id: 'hex',
    name: 'Hex',
    role: 'MID',
    analogue: 'AP burst mage',
    sprite: { sheet: 'lux', width: 28, height: 31 },
    passive: {
      name: 'Arcane Mark',
      description:
        'Abilities mark targets for 4s; the next ability detonates the mark for bonus magic damage.',
    },
    ultimate: {
      name: 'Beam of Ruin',
      description: 'Long-range laser dealing 300 + 80% AP magic damage after a 0.5s cast.',
    },
  },
  {
    id: 'bolt',
    name: 'Bolt',
    role: 'ADC',
    analogue: 'crit ranged carry',
    sprite: { sheet: 'jinx', width: 28, height: 31 },
    passive: {
      name: 'Steady Aim',
      description: 'Standing still for 1.5s grants your next attack a guaranteed crit.',
    },
    ultimate: {
      name: 'Storm Lance',
      description: 'A global arrow that stuns the first champion hit for 1.5s.',
    },
  },
  {
    id: 'warden',
    name: 'Warden',
    role: 'SUPPORT',
    analogue: 'enchanter / peel tank',
    sprite: { sheet: 'veigar', width: 28, height: 25 },
    passive: {
      name: 'Bulwark Aura',
      description: 'Allies within 800 units gain +8 armor; you gain the same.',
    },
    ultimate: {
      name: 'Dawnbringer',
      description: 'Heals every allied champion for 300 + 60% AP instantly.',
    },
  },
  {
    id: 'shade',
    name: 'Shade',
    role: 'JUNGLE',
    analogue: 'mobile assassin',
    sprite: { sheet: 'katarina', width: 28, height: 27 },
    passive: {
      name: 'Backstab',
      description: 'Autoattacks from behind deal +15% physical damage.',
    },
    ultimate: {
      name: 'Shadowstrike',
      description:
        'Locks onto a visible enemy and blinks to them for 150 + 80% AD physical damage.',
    },
  },
  {
    id: 'emu',
    name: 'Emu',
    role: 'JUNGLE',
    analogue: 'scout / trapper',
    sprite: { sheet: 'teemo', width: 28, height: 40 },
    passive: {
      name: 'Guerrilla Warfare',
      description:
        'Standing still for 2s camouflages you from jungle monsters; breaking it grants +50% attack speed for 3s.',
    },
    ultimate: {
      name: 'Snare Trap',
      description: 'Drops a trap that roots the next enemy who steps on it for 1.5s.',
    },
  },
];

export interface EpicMonster {
  id: string;
  label: string;
  analogue: string;
  hp: number;
  damage: number;
  respawnMinutes: number;
  teamBuff: string;
}

export const EPIC_MONSTERS: EpicMonster[] = [
  {
    id: 'rift',
    label: 'Rift Colossus',
    analogue: 'baron analogue',
    hp: 6000,
    damage: 80,
    respawnMinutes: 6,
    teamBuff: 'RIFT_BUFF',
  },
  {
    id: 'infernal',
    label: 'Infernal Drake',
    analogue: 'dragon analogue',
    hp: 4200,
    damage: 65,
    respawnMinutes: 5,
    teamBuff: 'DRAGON_BUFF',
  },
];

export const MAP_FEATURES = [
  'Three-lane map with a superellipse lane loop, meandering river, and mirrored bases',
  'Jungle camps and brush lobes cut into four quadrants around the lanes',
  'Two contested epic-monster pits carved into river alcoves, one per side of the map',
];
