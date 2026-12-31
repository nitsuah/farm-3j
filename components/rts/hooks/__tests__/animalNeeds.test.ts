import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { stepChoices, tickHunger, TROUGH_POS } from '../../game/animals';
import { useAnimalNeeds } from '../useAnimalNeeds';

const away = { x: TROUGH_POS.x + 4, y: TROUGH_POS.y };
const start = { hunger: 50, lastNeedUpdate: 0 };

describe('chicken hunger', () => {
  it('rises 0.5 a second away from the trough', () => {
    expect(tickHunger(start, away, 10_000).hunger).toBe(55);
  });

  it('takes 2 a second off beside the trough, net of the 0.5 decay', () => {
    const beside = { x: TROUGH_POS.x + 1, y: TROUGH_POS.y + 1 };
    expect(tickHunger(start, beside, 10_000).hunger).toBe(35);
  });

  it('does not feed two tiles out', () => {
    const near = { x: TROUGH_POS.x + 2, y: TROUGH_POS.y };
    expect(tickHunger(start, near, 10_000).hunger).toBe(55);
  });

  it('follows the game clock, one tick at a time', () => {
    const { result } = renderHook(() => useAnimalNeeds([away]));
    act(() => {
      for (let i = 0; i < 100; i++) result.current.tickAnimals(0.1);
    });
    expect(result.current.hunger).toEqual([5]);
  });
});

describe('chicken steps', () => {
  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
  ];

  it('wanders while fed', () => {
    expect(stepChoices(away, 10, dirs)).toEqual(dirs);
  });

  it('heads for the trough when hungry', () => {
    expect(stepChoices(away, 40, dirs)[0]).toEqual({ dx: -1, dy: 0 });
  });

  it('stays at the trough until full', () => {
    expect(stepChoices(TROUGH_POS, 12, dirs)).toEqual([]);
    expect(stepChoices(TROUGH_POS, 0.2, dirs)).toEqual(dirs);
  });
});
