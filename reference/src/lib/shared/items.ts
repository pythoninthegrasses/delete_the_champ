/*
 * Item shop definitions — classic archetypes across six categories under
 * original names. Stats mutate applied to the buyer; passive tags are
 * checked in the server per frame.
 */

export interface ItemTemplate {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: 'STARTER' | 'BOOTS' | 'TANK' | 'PHYSICAL' | 'MAGIC' | 'UTILITY';
  /** Stat blocks applied on purchase (base values). */
  bonuses: ItemBonuses;
  passive?: ItemPassive;
}

export interface ItemBonuses {
  hp?: number;
  mp?: number;
  ad?: number;
  ap?: number;
  armor?: number;
  mr?: number;
  moveSpeedFlat?: number;
  moveSpeedPct?: number;
  attackSpeedPct?: number;
  critChance?: number; // 0..1
  hp5?: number; // HP per 5 seconds
  mp5?: number; // mana per 5 seconds
  arPenFlat?: number; // flat armor pen
  arPenPct?: number; // % armor pen
  cooldownReductionPct?: number; // 0..1
}

export type ItemPassive = {
  tag: string; // e.g. 'SLOW_ON_HIT', 'ARMOR_SHRED', 'GOLD_INCOME'
  description: string;
  magnitude: number; // generic scalar (damage, slow %, gold/period, etc.)
  period?: number; // seconds between ticks (e.g. gold gen)
};

export const ITEMS: ItemTemplate[] = [
  // ---- STARTER ---------------------------------------------------------
  {
    id: 'blade_charm',
    name: 'Blade Charm',
    description: 'A modest early edge for lane trades.',
    cost: 450,
    category: 'STARTER',
    bonuses: { ad: 8, hp: 80 },
  },
  {
    id: 'focus_band',
    name: 'Focus Band',
    description: 'Early ability power and mana sustain for casters.',
    cost: 400,
    category: 'STARTER',
    bonuses: { ap: 15, hp: 70, mp5: 5 },
  },
  {
    id: 'bulwark_fragment',
    name: 'Bulwark Fragment',
    description: 'Cheap health cushion with steady regen.',
    cost: 450,
    category: 'STARTER',
    bonuses: { hp: 110, hp5: 6 },
  },
  {
    id: 'hunters_machete',
    name: "Hunter's Machete",
    description: 'A jungler-friendly opener with a hint of damage.',
    cost: 350,
    category: 'STARTER',
    bonuses: { ad: 5, hp: 40 },
  },
  {
    id: 'sages_stone',
    name: "Sage's Stone",
    description: 'Steady HP and mana sustain — classic laning tool.',
    cost: 800,
    category: 'STARTER',
    bonuses: { hp5: 10, mp5: 7 },
  },

  // ---- BOOTS -------------------------------------------------------------
  {
    id: 'swift_boots',
    name: 'Swift Boots',
    description: 'Basic movement speed boots.',
    cost: 300,
    category: 'BOOTS',
    bonuses: { moveSpeedFlat: 45 },
  },
  {
    id: 'ironclad_treads',
    name: 'Ironclad Treads',
    description: 'Movement speed plus armor for trading into physical damage.',
    cost: 1100,
    category: 'BOOTS',
    bonuses: { moveSpeedFlat: 45, armor: 20 },
  },
  {
    id: 'warded_sabatons',
    name: 'Warded Sabatons',
    description: 'Movement speed plus magic resist for trading into casters.',
    cost: 1100,
    category: 'BOOTS',
    bonuses: { moveSpeedFlat: 45, mr: 25 },
  },
  {
    id: 'arcane_striders',
    name: 'Arcane Striders',
    description: 'Movement speed with a shot of ability power.',
    cost: 1100,
    category: 'BOOTS',
    bonuses: { moveSpeedFlat: 45, ap: 18 },
  },
  {
    id: 'berserker_greaves',
    name: "Berserker's Greaves",
    description: 'Movement speed with attack speed for auto-attack carries.',
    cost: 1100,
    category: 'BOOTS',
    bonuses: { moveSpeedFlat: 45, attackSpeedPct: 0.35 },
  },
  {
    id: 'swiftmarch_boots',
    name: 'Swiftmarch Boots',
    description: 'Pure mobility, no combat stat, for roamers and split-pushers.',
    cost: 1000,
    category: 'BOOTS',
    bonuses: { moveSpeedFlat: 60 },
  },

  // ---- TANK ----------------------------------------------------------------
  {
    id: 'titans_plate',
    name: "Titan's Plate",
    description: 'Massive health boost for survivability.',
    cost: 2750,
    category: 'TANK',
    bonuses: { hp: 800, hp5: 5 },
  },
  {
    id: 'thorn_buckle',
    name: 'Thorn Buckle',
    description: 'Armor and crit synergy — your crit inflicts armor scaling.',
    cost: 2300,
    category: 'TANK',
    bonuses: { armor: 40, critChance: 0.15 },
    passive: {
      tag: 'CRIT_ARMOR_SCALING',
      description: 'Crits deal +1.5% bonus damage per 10 armor.',
      magnitude: 0.0015,
      period: 0,
    },
  },
  {
    id: 'emberplate',
    name: 'Emberplate',
    description: 'Balanced health and armor for frontline bruisers.',
    cost: 2700,
    category: 'TANK',
    bonuses: { hp: 400, armor: 40 },
  },
  {
    id: 'glacial_core',
    name: 'Glacial Core',
    description: 'Armor, mana, and cooldown reduction for tanky casters.',
    cost: 2800,
    category: 'TANK',
    bonuses: { armor: 70, mp: 300, cooldownReductionPct: 0.20 },
  },
  {
    id: 'bramble_wall',
    name: 'Bramble Wall',
    description: 'Heavy armor stacking for anti-physical builds.',
    cost: 2700,
    category: 'TANK',
    bonuses: { armor: 80, hp: 250 },
  },
  {
    id: 'vigil_shroud',
    name: 'Vigil Shroud',
    description: 'Magic resist, health, regen, and cooldown reduction.',
    cost: 2800,
    category: 'TANK',
    bonuses: { mr: 60, hp: 350, hp5: 10, cooldownReductionPct: 0.10 },
  },
  {
    id: 'whisper_veil',
    name: 'Whisper Veil',
    description: 'Straightforward magic resist and health.',
    cost: 2600,
    category: 'TANK',
    bonuses: { mr: 65, hp: 300 },
  },
  {
    id: 'gale_mantle',
    name: 'Gale Mantle',
    description: 'Magic resist with a touch of mobility and regen.',
    cost: 2700,
    category: 'TANK',
    bonuses: { mr: 70, hp5: 8, moveSpeedPct: 0.05 },
  },

  // ---- PHYSICAL ---------------------------------------------------------
  {
    id: 'shredder_edge',
    name: "Shredder's Edge",
    description: 'AD + flat armor pen. Autoattacks apply armor shred stacks.',
    cost: 3000,
    category: 'PHYSICAL',
    bonuses: { ad: 55, arPenFlat: 10 },
    passive: {
      tag: 'ARMOR_SHRED_STACKS',
      description: 'Autoattacks reduce target armor by 5 for 5s (max 5 stacks).',
      magnitude: 5,
      period: 0,
    },
  },
  {
    id: 'frozen_grip',
    name: 'Frozen Grip',
    description: 'HP + AD. Autoattacks apply a 30% slow for 1.5s.',
    cost: 2700,
    category: 'PHYSICAL',
    bonuses: { hp: 500, ad: 25 },
    passive: {
      tag: 'SLOW_ON_HIT',
      description: 'On hit: 30% slow for 1.5s.',
      magnitude: 0.3,
      period: 1.5,
    },
  },
  {
    id: 'swift_strike',
    name: 'Swift Strike',
    description: 'Attack speed, crit, and movement speed for sustained DPS carries.',
    cost: 2800,
    category: 'PHYSICAL',
    bonuses: { attackSpeedPct: 0.25, critChance: 0.20, moveSpeedPct: 0.05 },
  },
  {
    id: 'infinity_blade',
    name: 'Infinity Blade',
    description: 'High raw attack damage with strong crit chance.',
    cost: 3300,
    category: 'PHYSICAL',
    bonuses: { ad: 80, critChance: 0.25 },
  },
  {
    id: 'sanguine_edge',
    name: 'Sanguine Edge',
    description: 'A pure damage blade for burst-oriented carries.',
    cost: 3200,
    category: 'PHYSICAL',
    bonuses: { ad: 80 },
  },
  {
    id: 'trinity_sigil',
    name: 'Trinity Sigil',
    description: 'A do-everything hybrid item for bruisers.',
    cost: 3600,
    category: 'PHYSICAL',
    bonuses: { hp: 250, ad: 30, attackSpeedPct: 0.30, mp: 150, moveSpeedPct: 0.05 },
  },
  {
    id: 'piercers_fang',
    name: "Piercer's Fang",
    description: 'Cheap AD with strong percent armor penetration.',
    cost: 1300,
    category: 'PHYSICAL',
    bonuses: { ad: 40, arPenPct: 0.30 },
  },
  {
    id: 'storm_razor',
    name: 'Storm Razor',
    description: 'Attack speed and crit for kiting carries.',
    cost: 2600,
    category: 'PHYSICAL',
    bonuses: { attackSpeedPct: 0.30, critChance: 0.20, moveSpeedPct: 0.05 },
  },

  // ---- MAGIC --------------------------------------------------------------
  {
    id: 'archmage_crown',
    name: 'Archmage Crown',
    description: 'Enormous raw ability power for late-game burst.',
    cost: 3600,
    category: 'MAGIC',
    bonuses: { ap: 120 },
  },
  {
    id: 'void_spire',
    name: 'Void Spire',
    description: 'Ability power with cooldown reduction for spell rotations.',
    cost: 2650,
    category: 'MAGIC',
    bonuses: { ap: 70, cooldownReductionPct: 0.10 },
  },
  {
    id: 'cinder_grimoire',
    name: 'Cinder Grimoire',
    description: 'Ability power with a health cushion for bruiser mages.',
    cost: 3000,
    category: 'MAGIC',
    bonuses: { ap: 60, hp: 300 },
  },
  {
    id: 'frost_codex',
    name: 'Frost Codex',
    description: 'Ability power with a large health pool for tanky casters.',
    cost: 2900,
    category: 'MAGIC',
    bonuses: { ap: 80, hp: 350 },
  },
  {
    id: 'hourglass_sigil',
    name: 'Hourglass Sigil',
    description: 'Ability power plus armor for mages facing physical damage.',
    cost: 3000,
    category: 'MAGIC',
    bonuses: { ap: 80, armor: 45 },
  },
  {
    id: 'grievous_tome',
    name: 'Grievous Tome',
    description: 'Ability power, health, and cooldown reduction.',
    cost: 2800,
    category: 'MAGIC',
    bonuses: { ap: 70, hp: 150, cooldownReductionPct: 0.15 },
  },
  {
    id: 'tempest_orb',
    name: 'Tempest Orb',
    description: 'Ability power, mana, and cooldown reduction for spellcasters.',
    cost: 3200,
    category: 'MAGIC',
    bonuses: { ap: 80, mp: 300, cooldownReductionPct: 0.10 },
  },
  {
    id: 'serpents_fang',
    name: "Serpent's Fang",
    description: 'Ability power with attack speed for on-hit casters.',
    cost: 3000,
    category: 'MAGIC',
    bonuses: { ap: 65, attackSpeedPct: 0.50 },
  },

  // ---- UTILITY ------------------------------------------------------------
  {
    id: 'gold_sigil',
    name: 'Gold Sigil',
    description: 'HP cushion plus passive gold income every 10 seconds.',
    cost: 950,
    category: 'UTILITY',
    bonuses: { hp: 150, hp5: 3 },
    passive: {
      tag: 'GOLD_INCOME',
      description: 'Generate 3 gold every 10 seconds.',
      magnitude: 3,
      period: 10,
    },
  },
  {
    id: 'aegis_locket',
    name: 'Aegis Locket',
    description: 'Health, magic resist, and regen for frontline support.',
    cost: 2200,
    category: 'UTILITY',
    bonuses: { hp: 250, mr: 30, hp5: 8 },
  },
  {
    id: 'salvation_censer',
    name: 'Salvation Censer',
    description: 'Ability power with strong health and mana regen for enchanters.',
    cost: 2300,
    category: 'UTILITY',
    bonuses: { ap: 40, hp5: 15, mp5: 10 },
  },
  {
    id: 'warband_banner',
    name: 'Warband Banner',
    description: 'Health, mana, and cooldown reduction for utility casters.',
    cost: 2400,
    category: 'UTILITY',
    bonuses: { hp: 250, mp: 250, cooldownReductionPct: 0.10 },
  },
  {
    id: 'purifier_chalice',
    name: 'Purifier Chalice',
    description: 'Magic resist with strong mana and health regen.',
    cost: 2300,
    category: 'UTILITY',
    bonuses: { mr: 30, mp5: 15, hp5: 8 },
  },
  {
    id: 'oracle_charm',
    name: 'Oracle Charm',
    description: 'Cheap dual regen for early sustain.',
    cost: 800,
    category: 'UTILITY',
    bonuses: { mp5: 12, hp5: 6 },
  },
];

export function getItem(id: string): ItemTemplate | undefined {
  return ITEMS.find((i) => i.id === id);
}
