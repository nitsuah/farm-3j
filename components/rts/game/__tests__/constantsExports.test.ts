import { describe, it, expect } from 'vitest';
import * as C from '../constants';

describe('constants exports', () => {
  it('exports the expected number of constants', () => {
    expect(Object.keys(C).length).toBe(269);
  });

  it('includes moved building constants', () => {
    expect(C).toHaveProperty('BUILDING_COSTS');
    expect(C).toHaveProperty('BLACKSMITH_STEEL_EDGE_COSTS');
    expect(C).toHaveProperty('TRAIN_SWORDSMAN_COST');
  });

  it('includes moved enemy constants', () => {
    expect(typeof C.ARCHER_TOWER_POS).toBe('object');
    expect(typeof C.WAR_RAM_MAX_HP).toBe('number');
    expect(typeof C.NECROMANCER_MAX_HP).toBe('number');
  });
});
