import { describe, expect, it } from 'vitest';

import { BARN_POS, ENEMY_BARN_POS, GRID_SIZE } from '../constants';
import { getScenario, SCENARIOS } from '../scenarios';

describe('campaign scenarios', () => {
  it('has three, each found by its id', () => {
    expect(SCENARIOS).toHaveLength(3);
    for (const s of SCENARIOS) expect(getScenario(s.id)).toBe(s);
    expect(new Set(SCENARIOS.map(s => s.id)).size).toBe(3);
    expect(getScenario('missing')).toBeUndefined();
  });

  it('covers each objective once', () => {
    expect(SCENARIOS.map(s => s.objective.kind)).toEqual([
      'destroyEnemyBarn',
      'surviveWaves',
      'killBoss',
    ]);
  });

  it('keeps resource nodes on the map and off both barns', () => {
    const barns = [BARN_POS, ENEMY_BARN_POS].map(p => `${p.x},${p.y}`);
    const allNodes = [];
    for (const { mapOverrides } of SCENARIOS) {
      for (const n of [...mapOverrides.goldMines, ...mapOverrides.stoneNodes]) {
        allNodes.push(n);
        expect(n.x >= 0 && n.x < GRID_SIZE).toBe(true);
        expect(n.y >= 0 && n.y < GRID_SIZE).toBe(true);
        expect(barns).not.toContain(`${n.x},${n.y}`);
        expect(n.amount).toBeGreaterThan(0);
      }
    }
    const uniqueCoords = new Set(allNodes.map(n => `${n.x},${n.y}`));
    expect(uniqueCoords.size).toBe(allNodes.length);
  });
});
