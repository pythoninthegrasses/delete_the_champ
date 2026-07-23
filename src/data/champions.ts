// Content transcribed from reference/src/lib/shared/champions.ts (name, role,
// passive, ultimate) for the teaser page. Not a runtime import of the game
// engine — that file exports server-authoritative ability implementations
// this static page has no use for.

export interface ChampionSummary {
  id: string;
  name: string;
  role: string;
  roleLabel: string;
  passiveName: string;
  passiveDesc: string;
  ultimateName: string;
  ultimateDesc: string;
  /** Set when a real character sheet exists in public/sprites for this champion. */
  sprite: string | null;
  frame: 'down_0' | 'blue_outer_idle';
  /** hue from reference/src/lib/shared/champions.ts — used for the monogram
   *  fallback badge when no matching character sprite is available. */
  hue: number;
}

export const CHAMPIONS: ChampionSummary[] = [
  {
    id: 'ironclad',
    name: 'Ironclad',
    role: 'TOP',
    roleLabel: 'tank / bruiser',
    passiveName: 'Perseverance',
    passiveDesc: 'Out of combat for 7s: regenerate 1.5% max HP per second.',
    ultimateName: 'Juggernaut',
    ultimateDesc: 'Executes below 25% HP, else deals 250 + 25% missing HP physical damage.',
    // No matching tank/bruiser character sheet ships in public/sprites (only
    // jinx/katarina/lux/teemo/veigar) — fall back to a hue badge rather than
    // showing the unrelated turret sprite as a "champion".
    sprite: null,
    frame: 'blue_outer_idle',
    hue: 60,
  },
  {
    id: 'hex',
    name: 'Hex',
    role: 'MID',
    roleLabel: 'AP burst mage',
    passiveName: 'Arcane Mark',
    passiveDesc:
      'Abilities mark targets for 4s; the next ability detonates the mark for bonus magic damage.',
    ultimateName: 'Beam of Ruin',
    ultimateDesc: 'Long-range laser dealing 300 + 80% AP magic damage after a 0.5s cast.',
    sprite: 'lux',
    frame: 'down_0',
    hue: 280,
  },
  {
    id: 'bolt',
    name: 'Bolt',
    role: 'ADC',
    roleLabel: 'crit ranged carry',
    passiveName: 'Steady Aim',
    passiveDesc: 'Standing still for 1.5s grants your next attack a guaranteed crit.',
    ultimateName: 'Storm Lance',
    ultimateDesc: 'A global arrow that stuns the first champion hit for 1.5s.',
    sprite: 'jinx',
    frame: 'down_0',
    hue: 180,
  },
  {
    id: 'warden',
    name: 'Warden',
    role: 'SUPPORT',
    roleLabel: 'enchanter / peel tank',
    passiveName: 'Bulwark Aura',
    passiveDesc: 'Allies within 800 units gain +8 armor; you gain the same.',
    ultimateName: 'Dawnbringer',
    ultimateDesc: 'Heals every allied champion for 300 + 60% AP instantly.',
    sprite: 'veigar',
    frame: 'down_0',
    hue: 30,
  },
  {
    id: 'shade',
    name: 'Shade',
    role: 'JUNGLE',
    roleLabel: 'mobile assassin',
    passiveName: 'Backstab',
    passiveDesc: 'Autoattacks from behind deal +15% physical damage.',
    ultimateName: 'Shadowstrike',
    ultimateDesc: 'Locks onto a visible enemy and blinks to them for 150 + 80% AD physical damage.',
    sprite: 'katarina',
    frame: 'down_0',
    hue: 320,
  },
  {
    id: 'emu',
    name: 'Emu',
    role: 'JUNGLE',
    roleLabel: 'scout / trapper',
    passiveName: 'Guerrilla Warfare',
    passiveDesc:
      'Standing still for 2s camouflages you from jungle monsters; moving breaks it and grants +50% attack speed for 3s.',
    ultimateName: 'Noxious Trap',
    ultimateDesc:
      'Places a stealthed trap: enemies who trigger it are poisoned and slowed, taking 80 + 30% AP damage.',
    sprite: 'teemo',
    frame: 'down_0',
    hue: 100,
  },
];

export interface ObjectiveSummary {
  id: string;
  label: string;
  analogue: string;
  hp: number;
  damage: number;
  respawnMinutes: number;
  teamBuff: string;
}

// Transcribed from reference/src/lib/shared/constants.ts OBJECTIVES.
export const OBJECTIVES: ObjectiveSummary[] = [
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
