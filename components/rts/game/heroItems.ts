// Hero item definitions and elite drop table logic

export type HeroItemKind = 'boots_speed' | 'war_banner' | 'healing_totem';

export interface HeroItemDef {
  id: HeroItemKind;
  name: string;
  emoji: string;
  description: string;
  speedBonus?: number;
  damageAura?: number;
  healPerSecond?: number;
  radius?: number;
}

export const HERO_ITEMS: Record<HeroItemKind, HeroItemDef> = {
  boots_speed: {
    id: 'boots_speed',
    name: 'Speed Boots',
    emoji: '👟',
    description: 'Increases movement speed by 20%',
    speedBonus: 0.2,
  },
  war_banner: {
    id: 'war_banner',
    name: 'War Banner',
    emoji: '🏴',
    description: 'Grants +15% damage to allies in radius',
    damageAura: 0.15,
    radius: 3,
  },
  healing_totem: {
    id: 'healing_totem',
    name: 'Healing Totem',
    emoji: '🗿',
    description: 'Heals allies 10 HP/s in radius',
    healPerSecond: 10,
    radius: 4,
  },
};

export interface EliteDropEntry {
  itemId: HeroItemKind;
  weight: number;
}

export const ELITE_DROP_TABLE = [
  { itemId: 'boots_speed', weight: 30 },
  { itemId: 'war_banner', weight: 25 },
  { itemId: 'healing_totem', weight: 20 },
] as const;

export const ELITE_DROP_CHANCE = 0.15;

export function getTotalDropWeight(): number {
  return ELITE_DROP_TABLE.reduce((sum, e) => sum + e.weight, 0);
}

export function rollEliteDrop(
  rng: () => number = Math.random
): HeroItemKind | null {
  if (rng() >= ELITE_DROP_CHANCE) return null;
  const total = getTotalDropWeight();
  let roll = rng() * total;
  for (const entry of ELITE_DROP_TABLE) {
    roll -= entry.weight;
    if (roll <= 0) return entry.itemId;
  }
  return ELITE_DROP_TABLE[2].itemId;
}

export function getItemDef(itemId: HeroItemKind): HeroItemDef {
  return HERO_ITEMS[itemId]!;
}
