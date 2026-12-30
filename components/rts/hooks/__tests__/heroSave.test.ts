import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SaveData, SaveWorker } from '../../game/types';
import { useGarrisonHeroState } from '../state/useGarrisonHeroState';

const hero = { id: 1, unitType: 'hero' } as SaveWorker;
const load = (save: Partial<SaveData>) =>
  renderHook(() =>
    useGarrisonHeroState({ wave: 3, workers: [], ...save } as SaveData)
  ).result.current;

describe('hero state from a save', () => {
  it('counts a hero on the field as recruited in older saves', () => {
    const state = load({ workers: [hero] });
    expect(state.heroRecruited).toBe(true);
    expect(state.heroReviveAt).toBeNull();
  });

  it('keeps reviving a fallen hero with their level', () => {
    const state = load({ heroRecruited: true, heroXp: { xp: 40, level: 2 } });
    expect(state.heroReviveAt).toBeGreaterThan(Date.now());
    expect(state.heroXpRef.current).toEqual({ xp: 40, level: 2 });
  });

  it('leaves a match without a hero alone', () => {
    const state = load({});
    expect(state.heroRecruited).toBe(false);
    expect(state.heroReviveAt).toBeNull();
  });
});
