import { describe, it, expect } from 'vitest';

import {
  HERO_ITEMS,
  getTotalDropWeight,
  ELITE_DROP_CHANCE,
  rollEliteDrop,
  getItemDef,
} from '../heroItems';

describe('HERO_ITEMS', () => {
  it('boots_speed definition', () => {
    expect(HERO_ITEMS.boots_speed).toEqual({
      id: 'boots_speed',
      name: 'Speed Boots',
      emoji: '👟',
      description: 'Increases movement speed by 20%',
      speedBonus: 0.2,
    });
  });

  it('war_banner definition', () => {
    expect(HERO_ITEMS.war_banner).toEqual({
      id: 'war_banner',
      name: 'War Banner',
      emoji: '🏴',
      description: 'Grants +15% damage to allies in radius',
      damageAura: 0.15,
      radius: 3,
    });
  });

  it('healing_totem definition', () => {
    expect(HERO_ITEMS.healing_totem).toEqual({
      id: 'healing_totem',
      name: 'Healing Totem',
      emoji: '🗿',
      description: 'Heals allies 10 HP/s in radius',
      healPerSecond: 10,
      radius: 4,
    });
  });
});

describe('getTotalDropWeight', () => {
  it('sums all weights', () => {
    expect(getTotalDropWeight()).toBe(75);
  });
});

describe('ELITE_DROP_CHANCE', () => {
  it('is 0.15', () => {
    expect(ELITE_DROP_CHANCE).toBe(0.15);
  });
});

describe('rollEliteDrop', () => {
  it('returns null when rng >= ELITE_DROP_CHANCE', () => {
    expect(rollEliteDrop(() => 0.2)).toBeNull();
  });

  it('returns boots_speed when rng < chance and roll in first weight', () => {
    expect(rollEliteDrop(() => 0.1)).toBe('boots_speed');
  });

  it('returns war_banner when roll falls in second weight', () => {
    let c = 0;
    const rng = () => (c++ === 0 ? 0.1 : 31 / 75);
    expect(rollEliteDrop(rng)).toBe('war_banner');
  });

  it('returns healing_totem when roll falls in third weight', () => {
    let c = 0;
    const rng = () => (c++ === 0 ? 0.1 : 56 / 75);
    expect(rollEliteDrop(rng)).toBe('healing_totem');
  });
});

describe('getItemDef', () => {
  it('returns healing_totem definition', () => {
    expect(getItemDef('healing_totem')).toEqual({
      id: 'healing_totem',
      name: 'Healing Totem',
      emoji: '🗿',
      description: 'Heals allies 10 HP/s in radius',
      healPerSecond: 10,
      radius: 4,
    });
  });
});
