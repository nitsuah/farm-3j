// Fake context for the useRTSHandlers golden-master test. Setters, sounds,
// timers, Date.now and Math.random are recorded into an ordered text log.

import { renderHook } from '@testing-library/react';

import { Snd } from '../../../game/sound';
import type { WorkerState } from '../../../game/types';
import type { RTSGameContext } from '../../context';
import { useRTSHandlers, type RTSHandlerContext } from '../../useRTSHandlers';
import { diffValue, foe, makeRng, makeWorker } from './tickWorkersHarness';

export type Handlers = ReturnType<typeof useRTSHandlers>;

const show = (v: unknown): string =>
  v === undefined ? 'undefined' : JSON.stringify(v);

// ---------- worlds ----------

export interface WorldData {
  // reactive values, passed as props
  props: Record<string, unknown>;
  // initial ref contents
  refs: Record<string, unknown>;
}

const squad = (selected: boolean): WorkerState[] => [
  makeWorker({
    id: 1,
    unitType: 'hero',
    x: 6,
    y: 6,
    selected,
    level: 3,
    xp: 100,
    hp: 60,
    maxHp: 150,
  }),
  makeWorker({ id: 2, unitType: 'farmer', x: 7, y: 6, selected }),
  makeWorker({ id: 3, unitType: 'swordsman', x: 6, y: 7, selected }),
  makeWorker({ id: 4, unitType: 'cavalry', x: 8, y: 8, selected }),
  makeWorker({ id: 5, unitType: 'catapult', x: 4, y: 4, selected }),
  makeWorker({ id: 6, unitType: 'trebuchet', x: 4, y: 5, selected }),
  makeWorker({
    id: 7,
    unitType: 'farmer',
    x: 15,
    y: 15,
    selected,
    state: 'moving',
    movingTo: { x: 16, y: 16 },
    assistBuildId: 3,
  }),
  makeWorker({ id: 8, unitType: 'swordsman', x: 2, y: 20 }),
];

const enemies = (x: number, y: number) => [
  foe(1, x, y, { movingTo: null, path: [], state: 'moving' }),
  foe(2, x + 9, y + 9, { movingTo: null, path: [], state: 'moving' }),
  foe(3, x + 1, y + 0.4, { hp: 0, movingTo: null, path: [] }),
];

const rich = (): WorldData => ({
  props: {
    farmhouse: { built: true, level: 1 },
    workers: squad(true),
    placedBuildings: [
      { id: 1, type: 'wall', x: 10, y: 9, hp: 80, maxHp: 120 },
      { id: 2, type: 'barracks', x: 9, y: 4, hp: 80, maxHp: 120 },
      {
        id: 3,
        type: 'watchtower',
        x: 4,
        y: 12,
        hp: 1,
        maxHp: 150,
        constructing: true,
      },
    ],
    buildMode: null,
    trees: [
      { x: 3, y: 8, amount: 10 },
      { x: 3, y: 9, amount: 0 },
    ],
    goldMines: [
      { x: 12, y: 3, amount: 10 },
      { x: 12, y: 4, amount: 0 },
    ],
    stoneNodes: [
      { x: 16, y: 9, amount: 10 },
      { x: 16, y: 10, amount: 0 },
    ],
    resources: {
      gold: 5000,
      lumber: 5000,
      stone: 5000,
      food: 3,
      foodCap: 50,
    },
    heroAbilityCooldown: 0,
    heroShoutCooldown: 0,
    harvestBoonCooldown: 0,
    harvestBoonActive: false,
    earthquakeCooldown: 0,
    heroItems: [
      { id: 1, itemId: 'battle_sword' },
      { id: 2, itemId: 'healing_potion' },
    ],
    enemyBarnHp: 200,
    heroRecruited: false,
    guardTowerResearched: false,
    barracksTech: { veteranTraining: false, warDrums: false },
    blacksmithUpgrades: { steelEdge: 0, ironHide: 1 },
    trainingQueue: [],
    rallyPoint: null,
    upgrades: { sharperTools: 1, swiftHarvest: 0, ironWill: 2 },
    towerGarrison: {},
  },
  refs: {
    workersRef: squad(true),
    formationModeRef: 'cluster',
    isDraggingRef: false,
    buildingIdRef: 40,
    dropItemIdRef: 70,
    harvestBoonRef: false,
    blacksmithUpgradesRef: { steelEdge: 1, ironHide: 0 },
    upgradesRef: { sharperTools: 1, swiftHarvest: 0, ironWill: 2 },
    shrineWarBuffRef: true,
    garrisonedRef: [],
    towerGarrisonRef: {},
    gatherTimeoutsRef: { 2: 801, 7: 802 },
    attackTimeoutsRef: { 3: 803 },
    heroItemsRef: [
      { id: 1, itemId: 'battle_sword' },
      { id: 2, itemId: 'healing_potion' },
    ],
    enemyGruntsRef: enemies(7, 7),
    enemyShamansRef: enemies(5, 6),
    enemyTrollsRef: enemies(6, 5),
    enemySiegeRef: enemies(8, 6),
    enemyWarchiefsRef: enemies(5, 5),
    enemyWarlordsRef: enemies(9, 9),
    enemySappersRef: enemies(3, 3),
    enemyNecromancersRef: enemies(11, 13),
    enemyWitchDoctorsRef: enemies(13, 11),
    enemyLurkersRef: enemies(14, 14),
    neutralCreepsRef: enemies(1, 14),
  },
});

const vary = (props: object, refs: object = {}) => {
  const base = rich();
  return {
    props: { ...base.props, ...props },
    refs: { ...base.refs, ...refs },
  } as WorldData;
};

export const WORLDS: Record<string, () => WorldData> = {
  rich,
  poor: () =>
    vary({
      resources: { gold: 0, lumber: 0, stone: 0, food: 5, foodCap: 5 },
      farmhouse: { built: false, level: 0 },
      placedBuildings: [],
      enemyBarnHp: 0,
    }),
  nothingSelected: () =>
    vary({ workers: squad(false) }, { workersRef: squad(false) }),
  cooldowns: () =>
    vary({
      heroAbilityCooldown: 3,
      heroShoutCooldown: 3,
      harvestBoonCooldown: 3,
      earthquakeCooldown: 3,
      heroRecruited: true,
      guardTowerResearched: true,
      barracksTech: { veteranTraining: true, warDrums: true },
      blacksmithUpgrades: { steelEdge: 2, ironHide: 2 },
      upgrades: { sharperTools: 3, swiftHarvest: 3, ironWill: 3 },
      farmhouse: { built: true, level: 2 },
      trainingQueue: Array.from({ length: 5 }, () => ({ type: 'cavalry' })),
      heroItems: [],
    }),
  boonActive: () => vary({ harvestBoonActive: true }),
  greenHero: () => {
    const green = squad(true).map(w =>
      w.unitType === 'hero' ? { ...w, level: 0, xp: 0, hp: 150 } : w
    );
    return vary({ workers: green }, { workersRef: green });
  },
  noHeroNoEnemies: () => {
    const rest = squad(true).filter(w => w.unitType !== 'hero');
    return vary(
      { workers: rest, heroItems: [{ id: 2, itemId: 'healing_potion' }] },
      {
        workersRef: rest,
        enemyGruntsRef: [],
        enemySiegeRef: [],
        enemyShamansRef: [],
        enemyTrollsRef: [],
        enemySappersRef: [],
        enemyNecromancersRef: [],
        enemyWitchDoctorsRef: [],
        enemyWarchiefsRef: [],
        enemyWarlordsRef: [],
        enemyLurkersRef: [],
        neutralCreepsRef: [],
        gatherTimeoutsRef: {},
        attackTimeoutsRef: {},
      }
    );
  },
  rallyAndBuild: () =>
    vary(
      {
        rallyPoint: { x: 9, y: 14 },
        buildMode: 'barracks',
        farmhouse: { built: true, level: 0 },
        blacksmithUpgrades: { steelEdge: 1, ironHide: 0 },
        upgrades: { sharperTools: 0, swiftHarvest: 1, ironWill: 0 },
      },
      { formationModeRef: 'wedge', isDraggingRef: true }
    ),
  dragging: () =>
    vary(
      {},
      {
        isDraggingRef: true,
        formationModeRef: 'line',
        shrineWarBuffRef: false,
        heroItemsRef: [
          { id: 1, itemId: 'battle_sword' },
          { id: 2, itemId: 'shield_pendant' },
          { id: 3, itemId: 'boots_speed' },
        ],
        garrisonedRef: squad(false).slice(0, 2),
        towerGarrisonRef: { 1: squad(false).slice(0, 3), 2: squad(false) },
      }
    ),
  partialGarrison: () =>
    vary(
      { towerGarrison: {} },
      {
        garrisonedRef: Array.from({ length: 4 }, (_, i) =>
          makeWorker({ id: 90 + i })
        ),
        towerGarrisonRef: { 1: squad(false).slice(0, 2) },
        formationModeRef: 'bogus',
      }
    ),
};

// ---------- recording environment ----------

type Patch = [object, string, unknown];

function patchGlobals(patches: Patch[]) {
  const originals = patches.map(([target, key, value]) => {
    const record = target as Record<string, unknown>;
    const original = record[key];
    record[key] = value;
    return () => {
      record[key] = original;
    };
  });
  return () => originals.reverse().forEach(undo => undo());
}

export interface Env {
  log: string[];
  flush: () => void;
  props: (data: WorldData, generation: number) => HookProps;
  refs: Record<string, { current: unknown }>;
  dump: () => void;
  restore: () => void;
  seed: (key: string, value: unknown) => void;
}

export interface HookProps {
  ctx: RTSGameContext;
  ui: RTSHandlerContext;
}

const CTX_SETTERS = [
  'setDroppedItems',
  'setEnemyGrunts',
  'setEnemyNecromancers',
  'setEnemySappers',
  'setEnemyShamans',
  'setEnemySiege',
  'setEnemyTrolls',
  'setEnemyWarchiefs',
  'setEnemyWarlords',
  'setEnemyWitchDoctors',
  'setGarrisoned',
  'setHeroItems',
  'setPlacedBuildings',
  'setResources',
  'setWorkers',
  'setTrainingQueue',
];

const UI_SETTERS = [
  'setBuildMode',
  'setGhostTile',
  'setDragBox',
  'setMoveRing',
  'setTowerGarrison',
  'setHeroAbilityCooldown',
  'setHeroShoutCooldown',
  'setBattleShoutUntil',
  'setHarvestBoonCooldown',
  'setHarvestBoonActive',
  'setEarthquakeCooldown',
  'setEarthquakeEffect',
  'setFarmhouse',
  'setHeroRecruited',
  'setGuardTowerResearched',
  'setBarracksTech',
  'setBlacksmithUpgrades',
  'setRallyPoint',
  'setUpgrades',
  'setPatrolMode',
  'setSelectedType',
];

const CTX_PROPS = ['farmhouse', 'workers', 'placedBuildings'];

const UI_REFS = [
  'formationModeRef',
  'isDraggingRef',
  'buildingIdRef',
  'harvestBoonRef',
];

export const SETTER_KEYS = [...CTX_SETTERS, ...UI_SETTERS, 'addFloatingText'];

export function createEnv(data: WorldData): Env {
  const log: string[] = [];
  const queue: (() => void)[] = [];
  const timers = new Map<number, () => void>();
  let nextTimer = 1;
  let clock = 5_000_000;
  const rng = makeRng(11);

  // Patched by hand: thousands of vi.spyOn registrations exhaust the worker.
  const restore = patchGlobals([
    [
      Date,
      'now',
      () => {
        clock += 1;
        log.push('Date.now');
        return clock;
      },
    ],
    [
      Math,
      'random',
      () => {
        log.push('Math.random');
        return rng();
      },
    ],
    [
      window,
      'setTimeout',
      (fn: () => void, ms: number) => {
        const id = nextTimer++;
        timers.set(id, fn);
        log.push(`setTimeout #${id} ${ms}`);
        return id;
      },
    ],
    [
      globalThis,
      'clearTimeout',
      (id: number) => {
        log.push(`clearTimeout ${id}`);
      },
    ],
    ...Object.keys(Snd).map(
      name =>
        [
          Snd,
          name,
          () => {
            log.push(`Snd.${name}`);
          },
        ] as Patch
    ),
  ]);

  const refs: Record<string, { current: unknown }> = {};
  for (const [k, v] of Object.entries(data.refs))
    refs[k] = { current: structuredClone(v) };
  const identity = { dx: 3, dy: -2 };
  refs.svgRef = {
    current: {
      createSVGPoint: () => {
        const pt = {
          x: 0,
          y: 0,
          matrixTransform: (m: typeof identity) => ({
            x: pt.x + m.dx,
            y: pt.y + m.dy,
          }),
        };
        return pt;
      },
      getScreenCTM: () => ({ inverse: () => identity }),
    },
  };

  const state: Record<string, unknown> = {};
  const boxFor = (name: string) => {
    const key = name.slice(3);
    const refNames: Record<string, string> = {
      Workers: 'workersRef',
      EnemyGrunts: 'enemyGruntsRef',
      EnemyShamans: 'enemyShamansRef',
      EnemyTrolls: 'enemyTrollsRef',
      EnemySiege: 'enemySiegeRef',
      EnemyWarchiefs: 'enemyWarchiefsRef',
      Garrisoned: 'garrisonedRef',
      HeroItems: 'heroItemsRef',
      TowerGarrison: 'towerGarrisonRef',
    };
    const refName = refNames[key];
    if (refName) return refs[refName]!;
    const prop = key[0]!.toLowerCase() + key.slice(1);
    if (!(prop in state))
      state[prop] = structuredClone(
        data.props[prop] ?? (prop === 'droppedItems' ? [] : null)
      );
    return {
      get current() {
        return state[prop];
      },
      set current(v: unknown) {
        state[prop] = v;
      },
    };
  };

  const setter = (name: string, generation: number) => {
    const box = boxFor(name);
    return (action: unknown) => {
      log.push(
        typeof action === 'function'
          ? `${name}@${generation}(fn)`
          : `${name}@${generation}(${show(action)})`
      );
      queue.push(() => {
        const prev = box.current;
        const next =
          typeof action === 'function'
            ? (action as (p: unknown) => unknown)(prev)
            : action;
        box.current = next;
        log.push(`  apply ${name}: ${diffValue(prev, next)}`);
      });
    };
  };

  // Props objects are built once per generation; values come from `next`.
  const props = (next: WorldData, generation: number): HookProps => {
    const ctx: Record<string, unknown> = {
      addFloatingText: (...args: unknown[]) => {
        log.push(`addFloatingText@${generation} ${show(args)}`);
      },
    };
    const ui: Record<string, unknown> = { svgRef: refs.svgRef };
    for (const [k, r] of Object.entries(refs))
      (UI_REFS.includes(k) ? ui : ctx)[k] = r;
    ui.formationModeRef = refs.formationModeRef;
    for (const name of CTX_SETTERS) ctx[name] = setter(name, generation);
    for (const name of UI_SETTERS) ui[name] = setter(name, generation);
    for (const [k, v] of Object.entries(next.props))
      (CTX_PROPS.includes(k) ? ctx : ui)[k] = structuredClone(v);
    return { ctx, ui } as unknown as HookProps;
  };

  return {
    log,
    refs,
    props,
    seed: (key: string, value: unknown) => {
      const name = `set${key[0]!.toUpperCase()}${key.slice(1)}`;
      if (SETTER_KEYS.includes(name))
        boxFor(name).current = structuredClone(value);
    },
    flush: () => {
      let job = queue.shift();
      while (job) {
        job();
        job = queue.shift();
      }
      for (const [id, fn] of Array.from(timers)) {
        timers.delete(id);
        log.push(`fire #${id}`);
        fn();
        let after = queue.shift();
        while (after) {
          after();
          after = queue.shift();
        }
      }
    },
    dump: () => {
      for (const k of [
        'isDraggingRef',
        'buildingIdRef',
        'dropItemIdRef',
        'harvestBoonRef',
        'gatherTimeoutsRef',
        'attackTimeoutsRef',
      ])
        log.push(`ref ${k}=${show(refs[k]!.current)}`);
    },
    restore,
  };
}

export function renderHandlers(initial: HookProps) {
  return renderHook((p: HookProps) => useRTSHandlers(p.ctx, p.ui), {
    initialProps: initial,
  });
}
