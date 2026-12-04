// Hand-written scenarios that walk each branch of the worker state machine.

import type { WorkerState } from '../../../game/types';
import {
  START_TIME,
  building,
  foe,
  grunt,
  makeWorker,
  type RunOptions,
  type World,
} from './tickWorkersHarness';

export interface Scenario {
  name: string;
  world: World;
  opts?: RunOptions;
}

const out: Scenario[] = [];
const add = (name: string, world: World, opts?: RunOptions) =>
  out.push({ name, world, opts });
const w = makeWorker;

// Enemy lists, in the priority order the attack-move scan checks them.
const TARGETS = [
  ['grunt', 'grunts', 'gruntId'],
  ['creep', 'creeps', 'creepId'],
  ['siege', 'siege', 'siegeId'],
  ['shaman', 'shamans', 'shamanId'],
  ['troll', 'trolls', 'trollId'],
  ['sapper', 'sappers', 'sapperId'],
  ['necromancer', 'necromancers', 'necromancerId'],
  ['witchDoctor', 'witchDoctors', 'witchDoctorId'],
  ['warchief', 'warchiefs', 'warchiefId'],
  ['warlord', 'warlords', 'warlordId'],
  ['lurker', 'lurkers', 'lurkerId'],
] as const;

const allEnemies = (x: number, y: number, upTo = 0): Partial<World> => {
  const world: Record<string, unknown> = {};
  TARGETS.slice(upTo).forEach(([, list], i) => {
    world[list] = [foe(10 + i, x, y)];
  });
  return world as Partial<World>;
};

// ---------- stun ----------
add('stunned and recovered units', {
  workers: [
    w({ id: 1, stunUntil: START_TIME + 5000, movingTo: { x: 8, y: 8 } }),
    w({ id: 2, stunUntil: 5, movingTo: { x: 8, y: 8 }, state: 'moving' }),
    w({ id: 3, hp: 0 }),
  ],
});

// ---------- attack-move / hold / aggressive scans ----------
const marching = () =>
  w({
    attackMove: true,
    attackMoveTarget: { x: 15, y: 15 },
    state: 'moving',
    movingTo: { x: 6, y: 6 },
    path: [{ x: 7, y: 7 }],
  });

TARGETS.forEach((_, i) => {
  const name = TARGETS[i]![0];
  add(`attack-move scan finds ${name} first`, {
    workers: [marching()],
    ...allEnemies(6, 5, i),
  });
  add(`hold position scan from ${name}`, {
    workers: [w({ holdPosition: true })],
    ...allEnemies(6, 5, i),
  });
  add(`aggressive scan from ${name}`, {
    workers: [w()],
    stance: 'aggressive',
    ...allEnemies(7, 5, i),
  });
});
add('attack-move scan with dead and exploded enemies keeps marching', {
  workers: [marching()],
  grunts: [foe(1, 5, 5, { hp: 0 })],
  sappers: [foe(2, 5, 5, { exploded: true })],
});
add('attack-move resumes march when idle', {
  workers: [
    w({ id: 1, attackMove: true, attackMoveTarget: { x: 12, y: 13 } }),
    w({ id: 2, attackMove: true, attackMoveTarget: { x: 5.2, y: 5.1 } }),
    w({
      id: 3,
      attackMove: true,
      attackMoveTarget: { x: 9, y: 9 },
      state: 'gathering',
    }),
  ],
});
add('hold position excluded unit types and states', {
  workers: [
    w({ id: 1, holdPosition: true, unitType: 'farmer' }),
    w({ id: 2, holdPosition: true, unitType: 'catapult' }),
    w({ id: 3, holdPosition: true, unitType: 'trebuchet' }),
    w({ id: 4, holdPosition: true, state: 'moving', movingTo: { x: 9, y: 9 } }),
    w({ id: 5, holdPosition: true, state: 'gathering' }),
    w({ id: 6, holdPosition: true, x: 20, y: 3 }),
  ],
  grunts: [grunt(1, 6, 5)],
});
add('hold position drops dead targets', {
  workers: [
    w({
      id: 1,
      holdPosition: true,
      state: 'attacking',
      attacking: { targetType: 'grunt', gruntId: 1 },
    }),
    w({
      id: 2,
      holdPosition: true,
      state: 'attacking',
      attacking: { targetType: 'siege', siegeId: 2 },
    }),
    w({
      id: 3,
      holdPosition: true,
      state: 'attacking',
      attacking: { targetType: 'grunt', gruntId: 3 },
    }),
    w({
      id: 4,
      holdPosition: true,
      state: 'attacking',
      attacking: { targetType: 'troll', trollId: 99 },
    }),
  ],
  grunts: [grunt(1, 6, 5, { hp: 0 }), grunt(3, 6, 5)],
});
add('aggressive stance exclusions', {
  stance: 'aggressive',
  workers: [
    w({ id: 1, unitType: 'farmer' }),
    w({ id: 2, unitType: 'catapult' }),
    w({ id: 3, unitType: 'trebuchet' }),
    w({
      id: 4,
      patrol: { a: { x: 5, y: 5 }, b: { x: 9, y: 9 }, heading: 'a' },
    }),
    w({ id: 5, x: 20, y: 3 }),
  ],
  grunts: [grunt(1, 6, 5)],
});

// ---------- movement ----------
const arrive = (extra: Partial<WorkerState>) =>
  w({
    x: 5,
    y: 5,
    movingTo: { x: 5.05, y: 5 },
    state: 'moving',
    ...extra,
  });

add('movement steps, path advance and arrivals', {
  workers: [
    w({ id: 1, state: 'moving', movingTo: { x: 9, y: 5 } }),
    arrive({ id: 2, path: [{ x: 6, y: 6 }] }),
    arrive({ id: 3, gathering: { type: 'tree', idx: 0 } }),
    arrive({ id: 4, attacking: { targetType: 'enemyBarn' } }),
    arrive({ id: 5, repairing: { buildingId: 1 } }),
    arrive({
      id: 6,
      waypoints: [
        { x: 8, y: 9 },
        { x: 3, y: 3 },
      ],
    }),
    arrive({ id: 7 }),
  ],
  trees: [{ x: 5, y: 5, amount: 50 }],
  buildings: [building(1, 'barracks', 5, 5, 50)],
});
add('movement speeds per unit type, sprint and hero boots', {
  workers: (
    ['farmer', 'swordsman', 'hero', 'catapult', 'cavalry', 'trebuchet'] as const
  ).flatMap((unitType, i) => [
    w({
      id: i * 2 + 1,
      unitType,
      state: 'moving',
      movingTo: { x: 15, y: 9 },
    }),
    w({
      id: i * 2 + 2,
      unitType,
      sprinting: true,
      state: 'moving',
      movingTo: { x: 5.2, y: 5 },
    }),
  ]),
  heroItems: [
    { id: 1, itemId: 'boots_speed' },
    { id: 2, itemId: 'battle_sword' },
  ],
  grunts: [grunt(1, 5.3, 5), grunt(2, 12, 12), grunt(3, 5, 5.2, { hp: 0 })],
});
add('loot crate pickup', {
  workers: [
    arrive({ id: 1, unitType: 'farmer' }),
    arrive({ id: 2, unitType: 'swordsman', x: 8, movingTo: { x: 8, y: 5 } }),
    arrive({ id: 3, unitType: 'farmer', x: 11, movingTo: { x: 11, y: 5 } }),
  ],
  crates: [
    { id: 1, x: 5, y: 5, gold: 10, lumber: 0, stone: 3 },
    { id: 2, x: 8, y: 5, gold: 1, lumber: 1, stone: 1 },
    { id: 3, x: 11, y: 5, gold: 0, lumber: 4, stone: 0 },
  ],
});

// ---------- returning to a drop-off ----------
const returning = (
  id: number,
  at: { x: number; y: number },
  extra: Partial<WorkerState>
) =>
  w({
    id,
    unitType: 'farmer',
    x: at.x,
    y: at.y,
    movingTo: { ...at },
    state: 'returning',
    ...extra,
  });
const barn = { x: 2, y: 2 };
const loads = {
  tree: { gold: 0, lumber: 10, stone: 0 },
  gold: { gold: 10, lumber: 0, stone: 0 },
  stone: { gold: 0, lumber: 0, stone: 10 },
};
(['tree', 'gold', 'stone'] as const).forEach(type => {
  const key =
    type === 'tree' ? 'trees' : type === 'gold' ? 'goldMines' : 'stoneNodes';
  const workers = (unitType: WorkerState['unitType']) => [
    returning(1, barn, {
      unitType,
      carrying: loads[type],
      gathering: { type, idx: 0 },
    }),
  ];
  add(`deposit ${type} and go back to live node`, {
    workers: workers('farmer'),
    upkeep: 0.75,
    [key]: [{ x: 10, y: 4, amount: 100 }],
  });
  add(`deposit ${type} with depleted node picks nearest alternative`, {
    workers: workers('farmer'),
    [key]: [
      { x: 10, y: 4, amount: 0 },
      { x: 18, y: 18, amount: 40 },
      { x: 4, y: 9, amount: 40 },
      { x: 3, y: 3, amount: 0 },
    ],
  });
  add(`deposit ${type} with nothing left goes idle`, {
    workers: workers('farmer'),
    [key]: [{ x: 10, y: 4, amount: 0 }],
  });
  add(`deposit ${type} non-farmer with missing node`, {
    workers: workers('swordsman'),
    [key]: [],
  });
});
add('drop-off at lumber shed and mining camp', {
  workers: [
    returning(1, { x: 9, y: 9 }, { carrying: loads.tree }),
    returning(2, { x: 12, y: 4 }, { carrying: loads.gold }),
    returning(3, { x: 12, y: 4 }, { carrying: loads.stone }),
    returning(4, { x: 15, y: 15 }, { carrying: loads.tree }),
    returning(5, { x: 12, y: 4 }, { carrying: loads.tree }),
    returning(6, barn, {}),
    returning(7, { x: 7, y: 7 }, { carrying: loads.tree, waypoints: [barn] }),
  ],
  buildings: [
    building(1, 'lumberShed', 9, 9),
    building(2, 'miningCamp', 12, 4),
    building(3, 'lumberShed', 15, 15, 0),
  ],
});

// ---------- gathering ----------
const gatherer = (
  id: number,
  type: 'tree' | 'gold' | 'stone',
  extra: Partial<WorkerState> = {}
) =>
  w({
    id,
    unitType: 'farmer',
    state: 'gathering',
    gathering: { type, idx: 0 },
    ...extra,
  });
(['tree', 'gold', 'stone'] as const).forEach(type => {
  const key =
    type === 'tree' ? 'trees' : type === 'gold' ? 'goldMines' : 'stoneNodes';
  const camp = type === 'tree' ? 'lumberShed' : 'miningCamp';
  const full = { carrying: loads[type] };
  add(`gather ${type} full load returns to barn`, {
    workers: [gatherer(1, type, full)],
  });
  add(`gather ${type} full load returns to nearest drop-off`, {
    workers: [gatherer(1, type, full)],
    buildings: [
      building(1, camp, 15, 15),
      building(2, camp, 7, 6),
      building(3, camp, 5, 6, 0),
      building(4, camp, 11, 4),
    ],
  });
  add(`gather ${type} timer depletes node`, {
    workers: [gatherer(1, type), gatherer(2, type, { x: 6 })],
    [key]: [{ x: 5, y: 6, amount: 15 }],
  });
  add(`gather ${type} timer with buffs and drop-offs`, {
    workers: [gatherer(1, type)],
    [key]: [{ x: 5, y: 6, amount: 500 }],
    upgrades: { sharperTools: 0, swiftHarvest: 2, ironWill: 0 },
    plentyBuff: true,
    harvestBoon: true,
    buildings: [building(1, camp, 15, 15), building(2, camp, 7, 6)],
  });
  add(
    `gather ${type} timer after worker was reassigned`,
    { workers: [gatherer(1, type), gatherer(2, type)] },
    {
      beforeFire: (ctx, round) => {
        if (round !== 0) return;
        const [a, b] = ctx.workersRef.current!;
        ctx.workersRef.current![0] = { ...a!, state: 'idle' };
        ctx.workersRef.current![1] = { ...b!, gathering: null };
      },
    }
  );
  add(
    `gather ${type} pending timer is not rescheduled`,
    {
      workers: [gatherer(1, type)],
      [key]: [{ x: 5, y: 6, amount: 500 }],
    },
    { rounds: 4, fireOn: r => r % 2 === 1 }
  );
});

// ---------- attacking ----------
const attacker = (
  id: number,
  attacking: WorkerState['attacking'],
  extra: Partial<WorkerState> = {}
) => w({ id, state: 'attacking', attacking, ...extra });

const squad = (attacking: WorkerState['attacking']) => [
  attacker(1, attacking, {
    unitType: 'hero',
    level: 1,
    xp: 30,
    hp: 90,
    maxHp: 150,
  }),
  attacker(2, attacking, { unitType: 'swordsman', x: 6, xp: 115, level: 1 }),
  attacker(3, attacking, { unitType: 'cavalry', y: 6, xp: 270, level: 2 }),
  attacker(4, attacking, { unitType: 'farmer', x: 4 }),
  w({ id: 5, x: 5, y: 4, xp: 39 }),
  w({ id: 6, x: 20, y: 3 }),
];

const attackBuffs: Partial<World> = {
  upgrades: { sharperTools: 1, swiftHarvest: 0, ironWill: 0 },
  blacksmith: { steelEdge: 2, ironHide: 1 },
  warDrums: true,
  warBuff: true,
  heroItems: [
    { id: 1, itemId: 'battle_sword' },
    { id: 2, itemId: 'shield_pendant' },
  ],
};

const COMBAT = [
  ...TARGETS,
  ['enemyTower', 'towers', 'towerId'],
  ['enemyWall', 'walls', 'wallId'],
] as const;

COMBAT.forEach(([targetType, list, idKey]) => {
  const attacking = {
    targetType,
    [idKey]: 50,
  } as unknown as WorkerState['attacking'];
  const enemy = (x: number, y: number, extra = {}) => ({
    [list]: [foe(50, x, y, extra)],
  });
  add(`attack ${targetType} missing target`, { workers: squad(attacking) });
  add(`attack ${targetType} chases distant target`, {
    workers: [attacker(1, attacking)],
    ...enemy(14.4, 13.6),
  });
  add(`attack ${targetType} just inside chase range`, {
    workers: [attacker(1, attacking)],
    ...enemy(6.6, 5),
  });
  add(`attack ${targetType} non-lethal with buffs`, {
    workers: squad(attacking),
    ...enemy(5.4, 5.3, { hp: 2000, maxHp: 2000 }),
    ...attackBuffs,
  });
  add(`attack ${targetType} lethal shares xp`, {
    workers: squad(attacking),
    ...enemy(5.4, 5.3, { hp: 1 }),
    ...attackBuffs,
  });
  add(
    `attack ${targetType} lethal without buffs`,
    { workers: squad(attacking), ...enemy(5.4, 5.3, { hp: 12 }) },
    { seed: 99 }
  );
  add(
    `attack ${targetType} with shout and pending timer`,
    {
      workers: [
        attacker(1, attacking, { unitType: 'hero', x: 12, y: 12 }),
        attacker(2, attacking),
        attacker(3, attacking, { x: 6, y: 5 }),
      ],
      shouting: true,
      ...enemy(5.4, 5.3, { hp: 2000 }),
    },
    { rounds: 4, fireOn: r => r % 2 === 1 }
  );
});
add('attack boss grunt', {
  workers: squad({ targetType: 'grunt', gruntId: 50 }),
  grunts: [grunt(50, 5.4, 5.3, { hp: 5, isBoss: true })],
});
add('morale aura near and far from hero', {
  workers: [
    w({ id: 1, unitType: 'hero' }),
    attacker(2, { targetType: 'grunt', gruntId: 50 }, { x: 6 }),
    attacker(3, { targetType: 'grunt', gruntId: 51 }, { x: 8.5 }),
    attacker(4, { targetType: 'grunt', gruntId: 52 }, { x: 15 }),
  ],
  shouting: true,
  grunts: [grunt(50, 6, 5), grunt(51, 8.5, 5), grunt(52, 15, 5)],
});

const raid = { targetType: 'enemyBarn' } as const;
const barnRaiders = () => [
  attacker(1, raid, { unitType: 'hero', x: 21, y: 21 }),
  attacker(2, raid, { x: 21, y: 22, hp: 3 }),
];
add('attack enemy barn chips hp', { workers: barnRaiders() });
add('attack enemy barn crosses sally thresholds and last stand', {
  workers: barnRaiders(),
  barnHp: 110,
  sally: [150, 100, 90, 40],
  grunts: [grunt(1, 20, 20), grunt(2, 20, 20, { hp: 0 })],
  buildings: [building(1, 'wall', 21, 22), building(2, 'wall', 15, 15)],
  heroItems: [{ id: 1, itemId: 'shield_pendant' }],
  blacksmith: { steelEdge: 0, ironHide: 3 },
});
add('attack enemy barn after last stand already triggered', {
  workers: barnRaiders(),
  barnHp: 60,
  sally: [50],
  lastStand: true,
});
add('attack enemy barn victory', { workers: barnRaiders(), barnHp: 10 });
add(
  'attack enemy barn cancelled before timer fires',
  { workers: barnRaiders() },
  {
    beforeFire: ctx => {
      ctx.workersRef.current!.forEach((u, i) => {
        ctx.workersRef.current![i] = { ...u, state: 'idle', attacking: null };
      });
    },
  }
);

// ---------- siege auto-fire ----------
add('catapult splash on nearest grunt', {
  workers: [
    w({ id: 1, unitType: 'catapult' }),
    w({ id: 2, unitType: 'catapult', x: 20, y: 3 }),
  ],
  grunts: [grunt(1, 9, 5), grunt(2, 8, 5), grunt(3, 8.5, 6), grunt(4, 18, 18)],
});
add('trebuchet shells barn', {
  workers: [
    w({ id: 1, unitType: 'trebuchet', x: 18, y: 18 }),
    w({ id: 2, unitType: 'trebuchet', x: 21, y: 21 }),
    w({ id: 3, unitType: 'trebuchet', x: 3, y: 3 }),
  ],
});
add('trebuchet prefers tower outside minimum range', {
  workers: [w({ id: 1, unitType: 'trebuchet', x: 18, y: 18 })],
  towers: [
    foe(1, 19, 18),
    foe(2, 14, 18, { hp: 0 }),
    foe(3, 13, 18, { hp: 50 }),
    foe(4, 2, 2),
  ],
});
add('trebuchet crosses sally thresholds', {
  workers: [w({ id: 1, unitType: 'trebuchet', x: 18, y: 18 })],
  barnHp: 100,
  sally: [75, 25],
  buildings: [building(1, 'wall', 10, 10)],
  wave: 6,
});
add('trebuchet victory', {
  workers: [w({ id: 1, unitType: 'trebuchet', x: 18, y: 18 })],
  barnHp: 30,
});

// ---------- repair, barn heal, burning buildings, patrol ----------
const repairer = (id: number, buildingId: number) =>
  w({ id, unitType: 'farmer', state: 'repairing', repairing: { buildingId } });
add('building repair until full', {
  workers: [repairer(1, 1), repairer(2, 2), repairer(3, 77)],
  buildings: [building(1, 'barracks', 5, 5, 97), building(2, 'wall', 6, 5, 20)],
});
add(
  'building repair timer cleared when worker leaves',
  { workers: [repairer(1, 1)], buildings: [building(1, 'wall', 5, 5, 20)] },
  {
    fireOn: () => false,
    beforeFire: (ctx, round) => {
      if (round === 0)
        ctx.workersRef.current![0] = {
          ...ctx.workersRef.current![0]!,
          state: 'idle',
          repairing: null,
        };
    },
  }
);
add('barn heal', {
  workers: [
    w({ id: 1, x: 3, y: 3, hp: 50 }),
    w({ id: 2, x: 3, y: 2, hp: 99 }),
    w({ id: 3, x: 15, y: 15, hp: 50 }),
    w({ id: 4, x: 2, y: 3, hp: 100 }),
  ],
});
add(
  'barn heal timer cleared when worker moves off',
  { workers: [w({ id: 1, x: 3, y: 3, hp: 50 })] },
  {
    fireOn: () => false,
    beforeFire: (ctx, round) => {
      if (round === 0)
        ctx.workersRef.current![0] = {
          ...ctx.workersRef.current![0]!,
          state: 'moving',
          movingTo: { x: 9, y: 9 },
        };
    },
  }
);
add(
  'barn heal timer fires after worker changed state',
  { workers: [w({ id: 1, x: 3, y: 3, hp: 50 })] },
  {
    beforeFire: ctx => {
      ctx.workersRef.current![0] = {
        ...ctx.workersRef.current![0]!,
        state: 'gathering',
      };
    },
  }
);
add(
  'barn heal timer cleared when worker starts gathering',
  { workers: [w({ id: 1, x: 3, y: 3, hp: 50 })] },
  {
    fireOn: () => false,
    beforeFire: (ctx, round) => {
      if (round === 0)
        ctx.workersRef.current![0] = {
          ...ctx.workersRef.current![0]!,
          state: 'gathering',
        };
    },
  }
);
add('idle farmer runs to burning building', {
  workers: [
    w({ id: 1, unitType: 'farmer' }),
    w({ id: 2, unitType: 'swordsman' }),
  ],
  buildings: [building(1, 'barracks', 7, 6, 10)],
});
add(
  'patrol turns around',
  {
    workers: [
      w({
        id: 1,
        patrol: { a: { x: 5, y: 5 }, b: { x: 6, y: 5 }, heading: 'a' },
      }),
      w({
        id: 2,
        patrol: { a: { x: 5, y: 5 }, b: { x: 6, y: 5 }, heading: 'b' },
        hp: 40,
        x: 3,
        y: 3,
      }),
    ],
  },
  { rounds: 6, dt: 1 }
);

export const SCENARIOS = out;
