// Campaign scenarios: fixed map, starting stock, enemy plan and one objective.
import type { ResourceNode, Resources } from './types';

export type ScenarioObjective =
  | { kind: 'destroyEnemyBarn' }
  | { kind: 'surviveWaves'; waves: number }
  | { kind: 'killBoss' };

export interface ScenarioDef {
  id: string;
  name: string;
  description: string;
  startResources: Pick<Resources, 'gold' | 'lumber' | 'stone'>;
  mapOverrides: { goldMines: ResourceNode[]; stoneNodes: ResourceNode[] };
  spawnPlan: { waveIntervalMult: number; bossWave: number | null };
  objective: ScenarioObjective;
}

export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'first-harvest',
    name: 'First Harvest',
    description: 'Build up your farm, then burn down the enemy barn.',
    startResources: { gold: 250, lumber: 140, stone: 50 },
    mapOverrides: {
      goldMines: [{ x: 6, y: 4, amount: 800 }],
      stoneNodes: [{ x: 4, y: 8, amount: 400 }],
    },
    spawnPlan: { waveIntervalMult: 1.4, bossWave: null },
    objective: { kind: 'destroyEnemyBarn' },
  },
  {
    id: 'long-night',
    name: 'The Long Night',
    description: 'Hold the farm through eight waves.',
    startResources: { gold: 180, lumber: 120, stone: 90 },
    mapOverrides: {
      goldMines: [{ x: 7, y: 3, amount: 600 }],
      stoneNodes: [
        { x: 3, y: 7, amount: 500 },
        { x: 8, y: 8, amount: 300 },
      ],
    },
    spawnPlan: { waveIntervalMult: 1.0, bossWave: null },
    objective: { kind: 'surviveWaves', waves: 8 },
  },
  {
    id: 'war-bull',
    name: 'The War Bull',
    description: 'Raise an army and bring down the War Bull.',
    startResources: { gold: 150, lumber: 80, stone: 30 },
    mapOverrides: {
      goldMines: [
        { x: 5, y: 9, amount: 700 },
        { x: 12, y: 6, amount: 500 },
      ],
      stoneNodes: [{ x: 9, y: 4, amount: 400 }],
    },
    spawnPlan: { waveIntervalMult: 0.9, bossWave: 5 },
    objective: { kind: 'killBoss' },
  },
];

export function getScenario(id: string): ScenarioDef | undefined {
  return SCENARIOS.find(s => s.id === id);
}
