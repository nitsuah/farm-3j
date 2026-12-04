// Deterministic world for the tickWorkers golden-master test.
// Every side effect (setter, ref mutation, sound, projectile, timeout,
// Date.now / Math.random call) is appended to a text log.

import { vi } from 'vitest';

import { Snd } from '../../../game/sound';
import type {
  EnemyGrunt,
  HeroItem,
  LootCrate,
  NeutralCreep,
  PlacedBuilding,
  ResourceNode,
  Resources,
  Upgrades,
  WorkerState,
} from '../../../game/types';
import { tickWorkers } from '../../ai/tickWorkers';
import type { RTSGameContext } from '../../context';

export interface Foe {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  [extra: string]: unknown;
}

export interface World {
  workers: WorkerState[];
  grunts?: Foe[];
  creeps?: Foe[];
  siege?: Foe[];
  shamans?: Foe[];
  trolls?: Foe[];
  sappers?: Foe[];
  necromancers?: Foe[];
  witchDoctors?: Foe[];
  warchiefs?: Foe[];
  warlords?: Foe[];
  lurkers?: Foe[];
  towers?: Foe[];
  walls?: Foe[];
  trees?: ResourceNode[];
  goldMines?: ResourceNode[];
  stoneNodes?: ResourceNode[];
  buildings?: PlacedBuilding[];
  crates?: LootCrate[];
  heroItems?: HeroItem[];
  upgrades?: Upgrades;
  blacksmith?: { steelEdge: number; ironHide: number };
  warDrums?: boolean;
  warBuff?: boolean;
  plentyBuff?: boolean;
  harvestBoon?: boolean;
  shouting?: boolean;
  stance?: 'aggressive' | 'passive';
  barnHp?: number;
  sally?: number[];
  lastStand?: boolean;
  upkeep?: number;
  wave?: number;
}

export interface RunOptions {
  rounds?: number;
  dt?: number;
  // Fire pending timers only on these rounds (default: every round).
  fireOn?: (round: number) => boolean;
  // Mutate the world after the tick and before timers fire.
  beforeFire?: (ctx: RTSGameContext, round: number) => void;
  seed?: number;
}

export function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const START_TIME = 1_000_000;

const show = (v: unknown): string =>
  v === undefined ? 'undefined' : JSON.stringify(v);

function diffRecord(a: unknown, b: unknown): string {
  if (a === b) return 'same';
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  )
    return show(b);
  const ra = a as Record<string, unknown>;
  const rb = b as Record<string, unknown>;
  const keys = Array.from(
    new Set([...Object.keys(ra), ...Object.keys(rb)])
  ).filter(k => show(ra[k]) !== show(rb[k]));
  return `new{${keys.map(k => `${k}:${show(rb[k])}`).join(',')}}`;
}

export function diffValue(prev: unknown, next: unknown): string {
  if (prev === next) return 'same-ref';
  if (Array.isArray(prev) && Array.isArray(next)) {
    const parts = next
      .map((item, i) => [i, diffRecord(prev[i], item)] as const)
      .filter(([, d]) => d !== 'same')
      .map(([i, d]) => `${i}:${d}`);
    return `len ${prev.length}->${next.length} ${parts.join(' ')}`;
  }
  if (prev && next && typeof next === 'object') return diffRecord(prev, next);
  return `${show(prev)}->${show(next)}`;
}

// Runs a scenario and returns the full ordered log of observable behaviour.
export function runScenario(world: World, opts: RunOptions = {}): string[] {
  const log: string[] = [];
  const queue: (() => void)[] = [];
  const timers = new Map<number, { fn: () => void; ms: number }>();
  let nextTimer = 1;
  let clock = START_TIME;
  const rng = makeRng(opts.seed ?? 7);

  const spies = [
    vi.spyOn(Date, 'now').mockImplementation(() => {
      clock += 1;
      log.push('Date.now');
      return clock;
    }),
    vi.spyOn(Math, 'random').mockImplementation(() => {
      const v = rng();
      log.push(`Math.random ${v}`);
      return v;
    }),
    vi.spyOn(window, 'setTimeout').mockImplementation(((
      fn: () => void,
      ms: number
    ) => {
      const id = nextTimer++;
      timers.set(id, { fn, ms });
      log.push(`setTimeout #${id} ${ms}`);
      return id;
    }) as unknown as typeof window.setTimeout),
    vi.spyOn(globalThis, 'clearTimeout').mockImplementation(((id: number) => {
      timers.delete(id);
      log.push(`clearTimeout #${id}`);
    }) as unknown as typeof globalThis.clearTimeout),
  ];
  for (const name of Object.keys(Snd) as (keyof typeof Snd)[]) {
    spies.push(
      vi.spyOn(Snd, name).mockImplementation((() => {
        log.push(`Snd.${name}`);
      }) as never) as never
    );
  }

  const ref = <T>(current: T) => ({ current });
  const w = structuredClone(world);

  const refs = {
    attackTimeoutsRef: ref<Record<number, number>>({}),
    barracksTechRef: ref({
      veteranTraining: false,
      warDrums: w.warDrums ?? false,
    }),
    battleShoutUntilRef: ref(w.shouting ? START_TIME + 10_000_000 : 0),
    blacksmithUpgradesRef: ref(w.blacksmith ?? { steelEdge: 0, ironHide: 0 }),
    buildingRepairTimeoutsRef: ref<Record<number, number>>({}),
    dropItemIdRef: ref(500),
    enemyBarnHpRef: ref(w.barnHp ?? 200),
    enemyGruntsRef: ref(w.grunts ?? []),
    enemyLurkersRef: ref(w.lurkers ?? []),
    enemyNecromancersRef: ref(w.necromancers ?? []),
    enemySappersRef: ref(w.sappers ?? []),
    enemyShamansRef: ref(w.shamans ?? []),
    enemySiegeRef: ref(w.siege ?? []),
    enemyTowersRef: ref(w.towers ?? []),
    enemyTrollsRef: ref(w.trolls ?? []),
    enemyWallsRef: ref(w.walls ?? []),
    enemyWarchiefsRef: ref(w.warchiefs ?? []),
    enemyWarlordsRef: ref(w.warlords ?? []),
    enemyWitchDoctorsRef: ref(w.witchDoctors ?? []),
    gatherTimeoutsRef: ref<Record<number, number>>({}),
    goldMinesRef: ref(w.goldMines ?? []),
    gruntHitRef: ref(new Map<number, number>()),
    gruntIdRef: ref(900),
    harvestBoonRef: ref(w.harvestBoon ?? false),
    heroItemsRef: ref(w.heroItems ?? []),
    incomeAccRef: ref({ gold: 0, lumber: 0, stone: 0 }),
    lastStandEnrageRef: ref(w.lastStand ?? false),
    lootCratesRef: ref(w.crates ?? []),
    neutralCreepsRef: ref((w.creeps ?? []) as unknown as NeutralCreep[]),
    placedBuildingsRef: ref(w.buildings ?? []),
    repairTimeoutsRef: ref<Record<number, number>>({}),
    sallyForthThresholdsRef: ref(new Set<number>(w.sally ?? [])),
    shrinePlentyBuffRef: ref(w.plentyBuff ?? false),
    shrineWarBuffRef: ref(w.warBuff ?? false),
    stanceRef: ref(w.stance ?? 'passive'),
    stoneNodesRef: ref(w.stoneNodes ?? []),
    treesRef: ref(w.trees ?? []),
    upgradesRef: ref(
      w.upgrades ?? { sharperTools: 0, swiftHarvest: 0, ironWill: 0 }
    ),
    upkeepMultRef: ref(w.upkeep ?? 1),
    waveRef: ref(w.wave ?? 3),
    workersRef: ref(w.workers),
  };

  const resources: Resources = {
    gold: 100,
    lumber: 100,
    stone: 100,
    food: 1,
    foodCap: 10,
  };

  // Setters are queued and flushed afterwards, like React state updates:
  // code that reads a ref right after calling a setter sees the old value.
  const setter = (name: string, box: { current: unknown }) =>
    vi.fn((action: unknown) => {
      log.push(
        typeof action === 'function'
          ? `${name}(fn)`
          : `${name}(${show(action)})`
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
    });

  const flush = () => {
    let job = queue.shift();
    while (job) {
      job();
      job = queue.shift();
    }
  };

  const ctx = {
    ...refs,
    addFloatingText: vi.fn((...args: unknown[]) => {
      log.push(`addFloatingText ${show(args)}`);
    }),
    addProjectile: vi.fn((...args: unknown[]) => {
      log.push(`addProjectile ${show(args)}`);
    }),
    onAchievement: vi.fn((id: string) => {
      log.push(`onAchievement ${id}`);
    }),
    setDroppedItems: setter('setDroppedItems', ref<unknown>([])),
    setEnemyBarnHp: setter('setEnemyBarnHp', refs.enemyBarnHpRef),
    setEnemyGrunts: setter('setEnemyGrunts', refs.enemyGruntsRef),
    setEnemyLurkers: setter('setEnemyLurkers', refs.enemyLurkersRef),
    setEnemyNecromancers: setter(
      'setEnemyNecromancers',
      refs.enemyNecromancersRef
    ),
    setEnemySappers: setter('setEnemySappers', refs.enemySappersRef),
    setEnemyShamans: setter('setEnemyShamans', refs.enemyShamansRef),
    setEnemySiege: setter('setEnemySiege', refs.enemySiegeRef),
    setEnemyTowers: setter('setEnemyTowers', refs.enemyTowersRef),
    setEnemyTrolls: setter('setEnemyTrolls', refs.enemyTrollsRef),
    setEnemyWalls: setter('setEnemyWalls', refs.enemyWallsRef),
    setEnemyWarchiefs: setter('setEnemyWarchiefs', refs.enemyWarchiefsRef),
    setEnemyWarlords: setter('setEnemyWarlords', refs.enemyWarlordsRef),
    setEnemyWitchDoctors: setter(
      'setEnemyWitchDoctors',
      refs.enemyWitchDoctorsRef
    ),
    setGameOver: setter('setGameOver', ref<unknown>(null)),
    setGoldMines: setter('setGoldMines', refs.goldMinesRef),
    setLootCrates: setter('setLootCrates', refs.lootCratesRef),
    setNeutralCreeps: setter('setNeutralCreeps', refs.neutralCreepsRef),
    setPlacedBuildings: setter('setPlacedBuildings', refs.placedBuildingsRef),
    setResources: setter('setResources', ref<unknown>(resources)),
    setStoneNodes: setter('setStoneNodes', refs.stoneNodesRef),
    setTotalGold: setter('setTotalGold', ref<unknown>(0)),
    setTotalLumber: setter('setTotalLumber', ref<unknown>(0)),
    setTotalStone: setter('setTotalStone', ref<unknown>(0)),
    setTrees: setter('setTrees', refs.treesRef),
    setWaveAnnouncement: setter('setWaveAnnouncement', ref<unknown>(null)),
    setWorkers: setter('setWorkers', refs.workersRef),
  } as unknown as RTSGameContext;

  const dumpRefs = () => {
    log.push(
      `refs attack=${show(refs.attackTimeoutsRef.current)} gather=${show(
        refs.gatherTimeoutsRef.current
      )} repair=${show(refs.repairTimeoutsRef.current)} building=${show(
        refs.buildingRepairTimeoutsRef.current
      )}`
    );
    log.push(
      `refs income=${show(refs.incomeAccRef.current)} gruntHit=${show([
        ...refs.gruntHitRef.current,
      ])} sally=${show([...refs.sallyForthThresholdsRef.current])} lastStand=${
        refs.lastStandEnrageRef.current
      } gruntId=${refs.gruntIdRef.current} dropId=${refs.dropItemIdRef.current}`
    );
  };

  try {
    const rounds = opts.rounds ?? 3;
    for (let round = 0; round < rounds; round++) {
      log.push(`--- round ${round}`);
      const input = refs.workersRef.current;
      const output = tickWorkers(input, ctx, opts.dt ?? 0.1);
      log.push(`result len ${input.length}->${output.length}`);
      output.forEach(u => {
        const before = input.find(i => i.id === u.id);
        log.push(`  worker ${u.id}: ${diffRecord(before, u)}`);
      });
      refs.workersRef.current = output;
      flush();
      dumpRefs();
      opts.beforeFire?.(ctx, round);
      if (opts.fireOn && !opts.fireOn(round)) continue;
      for (const [id, timer] of Array.from(timers)) {
        if (!timers.delete(id)) continue;
        log.push(`fire #${id}`);
        timer.fn();
        flush();
      }
      dumpRefs();
    }
    return log;
  } finally {
    spies.forEach(s => s.mockRestore());
  }
}

export function makeWorker(overrides: Partial<WorkerState> = {}): WorkerState {
  return {
    id: 1,
    x: 5,
    y: 5,
    selected: false,
    movingTo: null,
    path: [],
    gathering: null,
    attacking: null,
    repairing: null,
    chargeCooldown: 0,
    sprintCooldown: 0,
    sprinting: false,
    waypoints: [],
    attackMove: false,
    attackMoveTarget: null,
    carrying: { gold: 0, lumber: 0, stone: 0 },
    state: 'idle',
    group: null,
    hp: 100,
    maxHp: 100,
    patrol: null,
    holdPosition: false,
    unitType: 'swordsman',
    xp: 0,
    level: 0,
    ...overrides,
  };
}

export function foe(id: number, x: number, y: number, extra = {}): Foe {
  return { id, x, y, hp: 100, maxHp: 100, ...extra };
}

export function building(
  id: number,
  type: PlacedBuilding['type'],
  x: number,
  y: number,
  hp = 100,
  maxHp = 100
): PlacedBuilding {
  return { id, type, x, y, hp, maxHp };
}

export function grunt(id: number, x: number, y: number, extra = {}): Foe {
  return foe(id, x, y, {
    movingTo: null,
    path: [],
    state: 'moving',
    ...extra,
  }) satisfies Partial<EnemyGrunt> as Foe;
}
