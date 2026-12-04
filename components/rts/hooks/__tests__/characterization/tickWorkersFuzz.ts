// Seeded random worlds: crowded interactions between branches that the
// hand-written scenarios do not combine.

import type { WorkerState } from '../../../game/types';
import {
  building,
  foe,
  grunt,
  makeRng,
  makeWorker,
  type Foe,
  type World,
} from './tickWorkersHarness';

export function randomWorld(seed: number): World {
  const r = makeRng(seed);
  const int = (n: number) => Math.floor(r() * n);
  const pick = <T>(list: readonly T[]) => list[int(list.length)]!;
  const chance = (p: number) => r() < p;
  const hub = pick([
    { x: 3, y: 3 },
    { x: 9, y: 9 },
    { x: 19, y: 19 },
  ]);
  const near = () => ({
    x: hub.x + pick([-2, -1, -0.5, 0, 0, 0.5, 1, 2]),
    y: hub.y + pick([-2, -1, -0.5, 0, 0, 0.5, 1, 2]),
  });

  const foes = (): Foe[] =>
    chance(0.45)
      ? [1, 2].map(id => {
          const p = near();
          return foe(id, p.x, p.y, {
            hp: pick([0, 1, 20, 500]),
            exploded: chance(0.15),
            isBoss: chance(0.2),
          });
        })
      : [];

  const attack = (): WorkerState['attacking'] => {
    const id = pick([1, 2, 3]);
    return pick([
      { targetType: 'enemyBarn' },
      { targetType: 'grunt', gruntId: id },
      { targetType: 'creep', creepId: id },
      { targetType: 'enemyTower', towerId: id },
      { targetType: 'enemyWall', wallId: id },
      { targetType: 'siege', siegeId: id },
      { targetType: 'shaman', shamanId: id },
      { targetType: 'troll', trollId: id },
      { targetType: 'sapper', sapperId: id },
      { targetType: 'necromancer', necromancerId: id },
      { targetType: 'witchDoctor', witchDoctorId: id },
      { targetType: 'warchief', warchiefId: id },
      { targetType: 'warlord', warlordId: id },
      { targetType: 'lurker', lurkerId: id },
    ] as const);
  };

  const workers = Array.from({ length: 2 + int(7) }, (_, i) => {
    const at = near();
    const gatherType = pick(['tree', 'gold', 'stone'] as const);
    return makeWorker({
      id: i + 1,
      ...at,
      unitType: pick([
        'farmer',
        'farmer',
        'swordsman',
        'hero',
        'catapult',
        'cavalry',
        'trebuchet',
      ] as const),
      state: pick([
        'idle',
        'idle',
        'moving',
        'gathering',
        'returning',
        'attacking',
        'attacking',
        'repairing',
      ] as const),
      movingTo: chance(0.35) ? (chance(0.6) ? { ...at } : near()) : null,
      path: chance(0.2) ? [near(), near()] : [],
      waypoints: chance(0.15) ? [near()] : [],
      gathering: chance(0.45) ? { type: gatherType, idx: int(3) } : null,
      attacking: chance(0.5) ? attack() : null,
      repairing: chance(0.2) ? { buildingId: 1 + int(5) } : null,
      carrying: {
        gold: pick([0, 0, 10]),
        lumber: pick([0, 0, 10]),
        stone: pick([0, 0, 10]),
      },
      attackMove: chance(0.2),
      attackMoveTarget: chance(0.5) ? near() : null,
      holdPosition: chance(0.15),
      sprinting: chance(0.2),
      patrol: chance(0.12) ? { a: near(), b: near(), heading: 'a' } : null,
      stunUntil: chance(0.05) ? 2_000_000 : undefined,
      hp: pick([0, 3, 50, 100, 100, 100]),
      xp: pick([0, 35, 115, 275]),
      level: int(3),
    });
  });

  const nodes = () =>
    Array.from({ length: int(4) }, () => ({
      ...near(),
      amount: pick([0, 5, 10, 200]),
    }));

  return {
    workers,
    grunts: foes().map(f => grunt(f.id, f.x, f.y, { hp: f.hp })),
    creeps: foes(),
    siege: foes().map(f => ({
      ...f,
      siegeType: pick(['ram', 'demolisher']),
    })),
    shamans: foes(),
    trolls: foes(),
    sappers: foes(),
    necromancers: foes(),
    witchDoctors: foes(),
    warchiefs: foes(),
    warlords: foes(),
    lurkers: foes(),
    towers: foes(),
    walls: foes(),
    trees: nodes(),
    goldMines: nodes(),
    stoneNodes: nodes(),
    buildings: Array.from({ length: int(6) }, (_, i) => {
      const p = chance(0.2) ? { x: 2, y: 2 } : near();
      return building(
        i + 1,
        pick(['lumberShed', 'miningCamp', 'wall', 'barracks'] as const),
        p.x,
        p.y,
        pick([0, 10, 96, 100])
      );
    }),
    crates: chance(0.3)
      ? [{ id: 1, ...hub, gold: 5, lumber: 2, stone: 0 }]
      : [],
    heroItems: chance(0.4)
      ? [
          { id: 1, itemId: 'boots_speed' },
          { id: 2, itemId: 'battle_sword' },
          { id: 3, itemId: 'shield_pendant' },
        ]
      : [],
    upgrades: { sharperTools: int(3), swiftHarvest: int(3), ironWill: 0 },
    blacksmith: { steelEdge: int(3), ironHide: int(3) },
    warDrums: chance(0.3),
    warBuff: chance(0.3),
    plentyBuff: chance(0.3),
    harvestBoon: chance(0.3),
    shouting: chance(0.3),
    stance: pick(['aggressive', 'passive'] as const),
    barnHp: pick([0, 12, 105, 200]),
    sally: [150, 100, 50],
    lastStand: chance(0.2),
    upkeep: pick([1, 0.8]),
    wave: 1 + int(8),
  };
}
