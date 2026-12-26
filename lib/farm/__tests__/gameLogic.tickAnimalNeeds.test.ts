import { describe, expect, it } from 'vitest';

import { tickAnimalNeeds } from '../gameLogic';
import { Entity } from '../types';

const cow: Entity = {
  id: 'c',
  type: 'cow',
  x: 0,
  y: 0,
  hunger: 50,
  lastNeedUpdate: 10000,
};
const trough: Entity = { id: 't', type: 'trough', x: 0, y: 0, foodLevel: 10 };

describe('tickAnimalNeeds', () => {
  it('lowers hunger when fed from a trough', () => {
    // decay +5 then graze -20 over 10 seconds
    expect(tickAnimalNeeds(cow, 20000, [trough])?.hunger).toBe(35);
  });

  it('raises hunger when there is no trough', () => {
    expect(tickAnimalNeeds(cow, 20000, [])?.hunger).toBe(55);
  });

  it('ignores entities that are not animals', () => {
    expect(tickAnimalNeeds(trough, 20000, [trough])).toBeNull();
  });

  it('starts the clock on the first tick', () => {
    const fresh = { ...cow, lastNeedUpdate: undefined };
    expect(tickAnimalNeeds(fresh, 20000, [])).toEqual({
      hunger: 50,
      lastNeedUpdate: 20000,
    });
  });
});
