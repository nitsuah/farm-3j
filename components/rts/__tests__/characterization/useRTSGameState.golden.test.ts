// Golden-master characterization of useRTSGameState. The snapshots were
// recorded before the hook was split into modules; a change here means
// behaviour changed.

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_GOLD_MINES,
  DEFAULT_TREES,
  makeCreeps,
  makeWorker,
  useRTSGameState,
  type RTSGameStateReturn,
} from '../../hooks/useRTSGameState';
import * as stateModule from '../../hooks/useRTSGameState';
import type { SaveData } from '../../game/types';
import type { SaveSlot } from '../../game/persistence';
import { DIFFICULTY_CONFIGS, type DifficultyConfig } from '../../RTSGameRoot';
import { digest, encode, summarize, withEnv, type TestEnv } from './support';

interface Props {
  slot: SaveSlot;
  difficulty: DifficultyConfig | undefined;
}

type Bag = Record<string, unknown>;

const bag = (state: RTSGameStateReturn): Bag => state as unknown as Bag;

const isRef = (v: unknown): v is { current: unknown } =>
  !!v && typeof v === 'object' && Object.keys(v).join() === 'current';

function describeState(state: RTSGameStateReturn): string {
  return Object.entries(bag(state))
    .map(([key, v]) =>
      isRef(v)
        ? `${key} ref ${summarize(v.current)}`
        : typeof v === 'function'
          ? `${key} fn/${v.length}`
          : `${key} = ${summarize(v)}`
    )
    .join('\n');
}

const SAVED_FOG = Array.from({ length: 25 }, (_, x) =>
  Array.from({ length: 25 }, (_, y) => (x + y) % 3 === 0)
);

const FULL_SAVE: SaveData = {
  version: 1,
  resources: { gold: 11, lumber: 22, stone: 33, food: 9, foodCap: 10 },
  workers: [
    {
      id: 4,
      x: 1,
      y: 2,
      hp: 12,
      maxHp: 60,
      unitType: 'swordsman',
      group: 2,
      xp: 30,
      level: 1,
      gathering: null,
      state: 'moving',
    },
    {
      id: 5,
      x: 2,
      y: 3,
      hp: 40,
      maxHp: 40,
      unitType: 'farmer',
      group: null,
      gathering: { type: 'tree', idx: 1 },
      state: 'gathering',
    },
    {
      id: 6,
      x: 3,
      y: 3,
      hp: 40,
      maxHp: 40,
      unitType: 'farmer',
      group: null,
      state: 'returning',
    },
    {
      id: 7,
      x: 4,
      y: 3,
      hp: 40,
      maxHp: 40,
      unitType: 'hero',
      group: null,
      xp: 5,
      level: 2,
      state: 'attacking',
    },
  ] as unknown as SaveData['workers'],
  trees: [{ x: 1, y: 1, amount: 5 }],
  goldMines: [{ x: 2, y: 2, amount: 6 }],
  stoneNodes: [{ x: 3, y: 3, amount: 7 }],
  placedBuildings: [
    { id: 1, type: 'wall', x: 5, y: 5, hp: 10, maxHp: 80 },
    { id: 2, type: 'barracks', x: 6, y: 5 },
    { id: 3, type: 'nonsense', x: 7, y: 5 },
  ] as unknown as SaveData['placedBuildings'],
  buildingNextId: 9,
  farmhouse: { built: true, level: 2 },
  upgrades: { sharperTools: 1, swiftHarvest: 2, ironWill: 1 },
  wave: 8,
  killCount: 41,
  totalGold: 900,
  totalLumber: 800,
  totalStone: 700,
  playerBarnHp: 123,
  enemyBarnHp: 234,
  rallyPoint: { x: 9, y: 9 },
  fogExplored: SAVED_FOG,
  guardTowerResearched: true,
  barracksTech: { veteranTraining: true, warDrums: false },
  blacksmithUpgrades: { steelEdge: 2, ironHide: 1 },
};

const LEGACY_SAVE = {
  version: 1,
  resources: { gold: 1, lumber: 2, stone: 3, food: 0, foodCap: 0 },
  workers: [],
  goldMine: { x: 8, y: 8, amount: 55 },
  placedBuildings: [],
  fogExplored: [[true]],
};

const SLOT1 = 'farm3j_rts_v2_slot1';

const WORLDS: Record<string, { props: Props; save?: unknown }> = {
  fresh: { props: { slot: 0, difficulty: undefined } },
  hard: { props: { slot: 0, difficulty: DIFFICULTY_CONFIGS.hard } },
  demo: { props: { slot: -1, difficulty: DIFFICULTY_CONFIGS.demo } },
  full: {
    props: { slot: 1, difficulty: DIFFICULTY_CONFIGS.easy },
    save: FULL_SAVE,
  },
  legacy: { props: { slot: 1, difficulty: undefined }, save: LEGACY_SAVE },
};

function mount(world: string, run: Run): void {
  withEnv(env => {
    const { props, save } = WORLDS[world]!;
    if (save) localStorage.setItem(SLOT1, JSON.stringify(save));
    let renders = 0;
    const hook = renderHook(
      (p: Props) => {
        renders++;
        return useRTSGameState(p.slot, p.difficulty);
      },
      { initialProps: props }
    );
    try {
      run({ env, hook, props, renders: () => renders });
    } finally {
      hook.unmount();
    }
  });
}

type Run = (ctx: {
  env: TestEnv;
  hook: {
    result: { current: RTSGameStateReturn };
    rerender: (p?: Props) => void;
    unmount: () => void;
  };
  props: Props;
  renders: () => number;
}) => void;

const changedKeys = (before: Bag, after: Bag): string[] =>
  Object.keys(after).filter(k => before[k] !== after[k]);

/** Plain encodings of every value and ref, for before/after diffs. */
const flatten = (state: RTSGameStateReturn): Record<string, string> =>
  Object.fromEntries(
    Object.entries(bag(state)).map(([k, v]) => [
      k,
      summarize(isRef(v) ? v.current : v, 200),
    ])
  );

const diff = (a: Record<string, string>, b: Record<string, string>): string[] =>
  Object.keys(b)
    .filter(k => a[k] !== b[k])
    .map(k => `${k}: ${a[k]} -> ${b[k]}`);

const SENTINELS: Record<string, unknown> = {
  setFogExplored: [[true, false]],
  setFogVisible: [[false, true]],
  setPlacedBuildings: [{ id: 70, type: 'wall', x: 1, y: 1, hp: 1, maxHp: 2 }],
  setResources: { gold: 1, lumber: 1, stone: 1, food: 6, foodCap: 10 },
  setTrees: [{ x: 9, y: 9, amount: 1 }],
  setGoldMines: [{ x: 8, y: 9, amount: 2 }],
  setStoneNodes: [{ x: 7, y: 9, amount: 3 }],
  setWorkers: [{ id: 99, chargeCooldown: 0, sprintCooldown: 0 }],
  setEnemyGrunts: [{ id: 1 }],
  setNeutralCreeps: [{ id: 2 }],
  setClearedCamps: new Set([3]),
  setWave: 17,
  setEnemyTowers: [{ id: 4 }],
  setEnemyWalls: [{ id: 5 }],
  setEnemySiege: [{ id: 6 }],
  setEnemyShamans: [{ id: 7 }],
  setEnemyNecromancers: [{ id: 8 }],
  setEnemyWitchDoctors: [{ id: 9 }],
  setEnemyWarchiefs: [{ id: 10 }],
  setEnemyWarlords: [{ id: 11 }],
  setEnemyLurkers: [{ id: 12 }],
  setEnemyTrolls: [{ id: 13 }],
  setEnemySappers: [{ id: 14 }],
  setDeadGruntPositions: [{ x: 1, y: 2, t: 3 }],
  setDeadWorkerPositions: [{ x: 4, y: 5, t: 6, unitType: 'hero' }],
  setLootCrates: [{ id: 15 }],
  setHeroItems: [{ slotId: 16 }],
  setDroppedItems: [{ id: 17 }],
  setWaveAnnouncement: 'announce',
  setWavePreview: 'preview',
  setGameOver: 'victory',
  setNextWaveAt: 12345,
  setCapturedShrines: new Set([18]),
  setShrineCapturing: { shrineId: 1, workerId: 2, startedAt: 3 },
  setShrineWarBuff: true,
  setShrinePlentyBuff: true,
  setGameSpeed: 3,
  setEnemyBarnHp: 19,
  setPlayerBarnHp: 20,
  setGarrisoned: [{ id: 21 }],
  setTowerGarrison: { 22: [] },
  setHeroRecruited: true,
  setHeroReviveAt: 23,
  setHeroReviveCountdown: 24,
  setHeroAbilityCooldown: 25,
  setHeroShoutCooldown: 26,
  setBattleShoutUntil: 27,
  setHarvestBoonCooldown: 28,
  setHarvestBoonActive: true,
  setEarthquakeCooldown: 29,
  setEarthquakeEffect: { x: 1, y: 2, at: 3 },
  setKillCount: 30,
  setTotalGold: 31,
  setTotalLumber: 32,
  setTotalStone: 33,
  setFarmhouse: { built: true, level: 3 },
  setRallyPoint: { x: 6, y: 7 },
  setStance: 'passive',
  setUpgrades: { sharperTools: 3, swiftHarvest: 3, ironWill: 3 },
  setBlacksmithUpgrades: { steelEdge: 1, ironHide: 2 },
  setGuardTowerResearched: true,
  setBarracksTech: { veteranTraining: true, warDrums: true },
  setTrainingQueue: [{ type: 'cavalry' }],
  setTrainingProgress: 34,
};

const call = (state: RTSGameStateReturn, name: string, value: unknown) =>
  (bag(state)[name] as (v: unknown) => void)(value);

describe('useRTSGameState golden master', () => {
  it('exports the same names', () => {
    expect(Object.keys(stateModule).sort()).toMatchSnapshot();
  });

  it('builds the same workers, creeps and default world', () => {
    expect(encode(makeWorker(3, 4, 5))).toMatchSnapshot('worker');
    expect(encode(makeCreeps())).toMatchSnapshot('creeps');
    expect(makeCreeps()).not.toBe(makeCreeps());
    expect(digest(encode([DEFAULT_TREES, DEFAULT_GOLD_MINES]))).toMatchSnapshot(
      'default world'
    );
  });

  it.each(Object.keys(WORLDS))('initial state: %s', world => {
    mount(world, ({ env, hook }) => {
      expect(Object.keys(hook.result.current).join('\n')).toMatchSnapshot(
        'keys in order'
      );
      expect(describeState(hook.result.current)).toMatchSnapshot('state');
      expect(digest(encode(hook.result.current.tiles))).toMatchSnapshot(
        'tiles'
      );
      expect(env.fetches).toMatchSnapshot('fetches');
    });
  });

  it('syncs from the cloud once per mount', () => {
    mount('fresh', ({ env, hook, props }) => {
      hook.rerender(props);
      hook.rerender({ slot: 2, difficulty: DIFFICULTY_CONFIGS.hard });
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(env.fetches).toHaveLength(1);
    });
  });

  it('has a sentinel for every setter', () => {
    mount('fresh', ({ hook }) => {
      expect(
        Object.keys(hook.result.current)
          .filter(k => /^set[A-Z]/.test(k))
          .sort()
      ).toEqual(Object.keys(SENTINELS).sort());
    });
  });

  it.each(Object.keys(SENTINELS))('effect of %s', name => {
    mount('fresh', ({ hook, props }) => {
      const before = hook.result.current;
      const flat = flatten(before);
      act(() => call(hook.result.current, name, SENTINELS[name]));
      const after = hook.result.current;
      expect(diff(flat, flatten(after))).toMatchSnapshot('values');
      expect(changedKeys(bag(before), bag(after))).toMatchSnapshot(
        'identities'
      );
      hook.rerender(props);
      expect(changedKeys(bag(after), bag(hook.result.current))).toEqual([]);
    });
  });

  it('keeps every identity across an equal rerender', () => {
    for (const world of Object.keys(WORLDS)) {
      mount(world, ({ hook, props }) => {
        const before = bag(hook.result.current);
        hook.rerender(props);
        expect(changedKeys(before, bag(hook.result.current))).toEqual([]);
      });
    }
  });

  it('ignores new slot and difficulty after mount', () => {
    mount('full', ({ hook }) => {
      const before = bag(hook.result.current);
      hook.rerender({ slot: 2, difficulty: DIFFICULTY_CONFIGS.hard });
      expect(changedKeys(before, bag(hook.result.current))).toEqual([]);
    });
  });

  it.each([
    [0, 0],
    [5, 0],
    [5, 10],
    [6, 10],
    [8, 10],
    [9, 10],
  ])('upkeep at food %i of %i', (food, foodCap) => {
    mount('fresh', ({ hook }) => {
      act(() =>
        hook.result.current.setResources(r => ({ ...r, food, foodCap }))
      );
      const s = hook.result.current;
      expect([
        s.upkeepPct,
        s.upkeepMult,
        s.upkeepMultRef.current,
      ]).toMatchSnapshot();
    });
  });

  it('schedules the same intervals in the same order', () => {
    withEnv(() => {
      const spy = vi.spyOn(window, 'setInterval');
      const clear = vi.spyOn(window, 'clearInterval');
      try {
        const hook = renderHook(() => useRTSGameState(0, undefined));
        // Delay plus callback source shows which effect registered when.
        const log = () =>
          spy.mock.calls.map(c => `${c[1]} ${digest(String(c[0]))}`);
        expect(log()).toMatchSnapshot('mount');
        const s = () => hook.result.current;
        const order = [
          'setHeroAbilityCooldown',
          'setHeroShoutCooldown',
          'setHarvestBoonCooldown',
          'setEarthquakeCooldown',
        ];
        act(() => order.forEach(name => call(s(), name, 3)));
        expect(spy.mock.calls.length).toMatchSnapshot('with cooldowns');
        hook.unmount();
        expect(clear.mock.calls.length).toMatchSnapshot('cleared');
        expect(vi.getTimerCount()).toBe(0);
      } finally {
        spy.mockRestore();
        clear.mockRestore();
      }
    });
  });

  it('counts cooldowns down every second and re-renders on each tick', () => {
    mount('fresh', ({ hook, renders }) => {
      const s = () => hook.result.current;
      const log: string[] = [];
      const snap = (label: string) =>
        log.push(
          `${label} renders=${renders()} hero=${s().heroAbilityCooldown} shout=${s().heroShoutCooldown} boon=${s().harvestBoonCooldown} quake=${s().earthquakeCooldown} workers=${s()
            .workers.map(w => `${w.chargeCooldown}/${w.sprintCooldown}`)
            .join(',')}`
        );
      const tick = (label: string) => {
        const workers = s().workers;
        act(() => {
          vi.advanceTimersByTime(1000);
        });
        snap(`${label} sameWorkers=${workers === s().workers}`);
      };
      snap('start');
      tick('idle');
      act(() => {
        s().setHeroAbilityCooldown(2);
        s().setHeroShoutCooldown(1);
        s().setHarvestBoonCooldown(3);
        s().setEarthquakeCooldown(1);
        s().setWorkers(ws =>
          ws.map((w, i) => ({
            ...w,
            chargeCooldown: i === 0 ? 2 : 0,
            sprintCooldown: i === 1 ? 1 : 0,
          }))
        );
      });
      const untouched = s().workers[2];
      tick('one');
      expect(s().workers[2]).toBe(untouched);
      tick('two');
      tick('three');
      tick('four');
      expect(log).toMatchSnapshot();
    });
  });
});
