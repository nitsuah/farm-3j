// Golden-master characterization of RTSMap. The snapshots were recorded before
// the component was split into modules; a change here means markup, wiring or
// behaviour changed.

import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import * as mapModule from '../../RTSMap';
import RTSMap from '../../RTSMap';
import type { RTSUI } from '../../RTSUI';
import { BARN_POS } from '../../game/constants';
import { Snd } from '../../game/sound';
import type { SaveData, WorkerState } from '../../game/types';
import { makeUnit } from '../../game/units';
import type { MapRenderer } from '../../map/MapRenderer';
import type { RTSGameContext } from '../../hooks/context';
import type { BotSnapshot } from '../../hooks/useBotController';
import type { RTSGameStateReturn } from '../../hooks/useRTSGameState';
import type { RTSHandlerContext } from '../../hooks/useRTSHandlers';
import type { DamageLogPanel } from '../../hud/DamageLogPanel';
import type { QuickStartPanel } from '../../hud/QuickStartPanel';
import type { ResourceBar } from '../../hud/ResourceBar';
import { DIFFICULTY_CONFIGS } from '../../RTSGameRoot';
import { resetSeen, seen } from './capture';
import {
  digest,
  encode,
  installEnv,
  markNodes,
  markup,
  nodeReuse,
  NOW,
  summarize,
  type TestEnv,
} from './support';

vi.mock('../../RTSUI', async original => {
  const actual = await original<typeof import('../../RTSUI')>();
  const { captured } = await import('./capture');
  return { ...actual, RTSUI: captured('RTSUI', actual.RTSUI) };
});
vi.mock('../../map/MapRenderer', async original => {
  const actual = await original<typeof import('../../map/MapRenderer')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    MapRenderer: captured('MapRenderer', actual.MapRenderer),
  };
});
vi.mock('../../hud/GameOverOverlay', async original => {
  const actual = await original<typeof import('../../hud/GameOverOverlay')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    GameOverOverlay: captured('GameOverOverlay', actual.GameOverOverlay),
  };
});
vi.mock('../../hud/AlertsOverlay', async original => {
  const actual = await original<typeof import('../../hud/AlertsOverlay')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    AlertsOverlay: captured('AlertsOverlay', actual.AlertsOverlay),
  };
});
vi.mock('../../hud/DamageLogPanel', async original => {
  const actual = await original<typeof import('../../hud/DamageLogPanel')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    DamageLogPanel: captured('DamageLogPanel', actual.DamageLogPanel),
  };
});
vi.mock('../../hud/BuffIndicators', async original => {
  const actual = await original<typeof import('../../hud/BuffIndicators')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    BuffIndicators: captured('BuffIndicators', actual.BuffIndicators),
  };
});
vi.mock('../../hud/ResourceBar', async original => {
  const actual = await original<typeof import('../../hud/ResourceBar')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    ResourceBar: captured('ResourceBar', actual.ResourceBar),
  };
});
vi.mock('../../hud/ControlGroupChips', async original => {
  const actual = await original<typeof import('../../hud/ControlGroupChips')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    ControlGroupChips: captured('ControlGroupChips', actual.ControlGroupChips),
  };
});
vi.mock('../../hud/ControlGroupBar', async original => {
  const actual = await original<typeof import('../../hud/ControlGroupBar')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    ControlGroupBar: captured('ControlGroupBar', actual.ControlGroupBar),
  };
});
vi.mock('../../hud/MinimapPanel', async original => {
  const actual = await original<typeof import('../../hud/MinimapPanel')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    MinimapPanel: captured('MinimapPanel', actual.MinimapPanel),
  };
});
vi.mock('../../hud/QuickStartPanel', async original => {
  const actual = await original<typeof import('../../hud/QuickStartPanel')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    QuickStartPanel: captured('QuickStartPanel', actual.QuickStartPanel),
  };
});
vi.mock('../../hud/AchievementPanel', async original => {
  const actual = await original<typeof import('../../hud/AchievementPanel')>();
  const { captured } = await import('./capture');
  return {
    ...actual,
    AchievementPanel: captured('AchievementPanel', actual.AchievementPanel),
  };
});
vi.mock('../../hooks/useRTSGameState', async original => {
  const actual = await original<typeof import('../../hooks/useRTSGameState')>();
  const { observed } = await import('./capture');
  return {
    ...actual,
    useRTSGameState: observed('state', actual.useRTSGameState),
  };
});
vi.mock('../../hooks/useRTSHandlers', async original => {
  const actual = await original<typeof import('../../hooks/useRTSHandlers')>();
  const { observed, seen } = await import('./capture');
  const useLogged: typeof actual.useRTSHandlers = (ctx, ui) => {
    const handlers = actual.useRTSHandlers(ctx, ui);
    return Object.fromEntries(
      Object.entries(handlers).map(([name, fn]) => [
        name,
        (...args: unknown[]) => {
          seen.calls.push(
            `${name}(${args.map(a => (typeof a === 'object' ? 'obj' : String(a))).join()})`
          );
          return (fn as (...a: unknown[]) => unknown)(...args);
        },
      ])
    ) as unknown as typeof handlers;
  };
  return { ...actual, useRTSHandlers: observed('handlers', useLogged) };
});
vi.mock('../../hooks/useWaveSpawner', async original => {
  const actual = await original<typeof import('../../hooks/useWaveSpawner')>();
  const { observed } = await import('./capture');
  return {
    ...actual,
    useWaveSpawner: observed('waveSpawner', actual.useWaveSpawner),
  };
});
vi.mock('../../hooks/useKeyboardControls', async original => {
  const actual =
    await original<typeof import('../../hooks/useKeyboardControls')>();
  const { observed } = await import('./capture');
  return {
    ...actual,
    useKeyboardControls: observed('keyboard', actual.useKeyboardControls),
  };
});
vi.mock('../../hooks/useBotCommands', async original => {
  const actual = await original<typeof import('../../hooks/useBotCommands')>();
  const { observed } = await import('./capture');
  return {
    ...actual,
    useBotCommands: observed('botCommands', actual.useBotCommands),
  };
});
vi.mock('../../hooks/useBotController', async original => {
  const actual =
    await original<typeof import('../../hooks/useBotController')>();
  const { observed } = await import('./capture');
  return {
    ...actual,
    useBotController: observed('botController', actual.useBotController),
  };
});
vi.mock('../../hooks/useAchievementTracking', async original => {
  const actual =
    await original<typeof import('../../hooks/useAchievementTracking')>();
  const { observed } = await import('./capture');
  return {
    ...actual,
    useAchievementTracking: observed(
      'achievementTracking',
      actual.useAchievementTracking
    ),
  };
});
vi.mock('../../game/sound', async original => {
  const actual = await original<typeof import('../../game/sound')>();
  const { seen } = await import('./capture');
  return {
    ...actual,
    startAmbient: (isNight: boolean) => {
      seen.calls.push(`sound startAmbient ${isNight}`);
    },
    stopAmbient: () => {
      seen.calls.push('sound stopAmbient');
    },
  };
});
vi.mock('../../game/persistence', async original => {
  const actual = await original<typeof import('../../game/persistence')>();
  const { seen } = await import('./capture');
  return {
    ...actual,
    writeSave: (...args: Parameters<typeof actual.writeSave>) => {
      const state = seen.last.state as
        { incomeAccRef: { current: unknown } } | undefined;
      seen.calls.push(
        `writeSave slot=${args[1]} income=${JSON.stringify(state?.incomeAccRef.current)} ${JSON.stringify(args[0], (k, v: unknown) => (k === 'fogExplored' ? 'fog' : v))}`
      );
    },
    saveHighScore: async (entry: unknown) => {
      seen.calls.push(`saveHighScore ${JSON.stringify(entry)}`);
    },
  };
});

type UIProps = React.ComponentProps<typeof RTSUI>;
type MapProps = React.ComponentProps<typeof MapRenderer>;
type Props = React.ComponentProps<typeof RTSMap>;

const state = () => seen.last.state as RTSGameStateReturn;
const ui = () => seen.last.RTSUI as UIProps;
const map = () => seen.last.MapRenderer as MapProps;
const bar = () =>
  seen.last.ResourceBar as React.ComponentProps<typeof ResourceBar>;
const damage = () =>
  seen.last.DamageLogPanel as React.ComponentProps<typeof DamageLogPanel>;
const quickStart = () =>
  seen.last.QuickStartPanel as React.ComponentProps<typeof QuickStartPanel>;
const gameCtx = () => (seen.last['waveSpawner:args'] as [RTSGameContext])[0];
const handlerCtx = () =>
  (seen.last['handlers:args'] as [RTSGameContext, RTSHandlerContext])[1];

interface Mounted {
  env: TestEnv;
  root: HTMLElement;
  rerender: (props?: Props) => void;
  unmount: () => void;
  advance: (ms: number) => void;
  props: Props;
}

const SOUNDS = Object.keys(Snd) as (keyof typeof Snd)[];

function withMap(
  props: Props,
  run: (m: Mounted) => void,
  seed?: () => void
): void {
  const env = installEnv();
  resetSeen();
  const spies = SOUNDS.filter(name => typeof Snd[name] === 'function').map(
    name =>
      vi.spyOn(Snd, name).mockImplementation(() => {
        seen.calls.push(`sound ${name}`);
      })
  );
  try {
    seed?.();
    const view = render(<RTSMap {...props} />);
    try {
      run({
        env,
        props,
        root: view.container,
        rerender: (next = props) => view.rerender(<RTSMap {...next} />),
        unmount: view.unmount,
        advance: ms => {
          act(() => {
            vi.advanceTimersByTime(ms);
          });
        },
      });
    } finally {
      view.unmount();
    }
  } finally {
    spies.forEach(spy => spy.mockRestore());
    env.restore();
  }
}

/** The page, with the very large SVG maps collapsed to a digest. */
function page(root: Element): string {
  const copy = root.cloneNode(true) as Element;
  copy.querySelectorAll('svg').forEach(svg => {
    if (svg.querySelectorAll('*').length > 40)
      svg.replaceWith(`svg#${digest(svg.outerHTML)} ${svg.outerHTML.length}`);
  });
  return markup(copy.innerHTML);
}

function pageDiff(before: string, after: string): string[] {
  const counts = new Map<string, number>();
  before.split('\n').forEach(l => counts.set(l, (counts.get(l) ?? 0) + 1));
  const added: string[] = [];
  after.split('\n').forEach(l => {
    const n = counts.get(l) ?? 0;
    if (n > 0) counts.set(l, n - 1);
    else added.push(`+ ${l}`);
  });
  const removed = [...counts].flatMap(([l, n]) =>
    Array.from({ length: n }, () => `- ${l}`)
  );
  return [`page#${digest(after)}`, ...removed, ...added];
}

/** Names each value after where it came from, to pin the wiring. */
function wiring(props: object): string[] {
  const sources = new Map<unknown, string>();
  const add = (prefix: string, bag: object | undefined) =>
    Object.entries(bag ?? {}).forEach(([k, v]) => {
      if (v && (typeof v === 'object' || typeof v === 'function'))
        if (!sources.has(v)) sources.set(v, `${prefix}.${k}`);
    });
  add('state', state());
  add('handlers', seen.last.handlers as object);
  add('ctx', gameCtx());
  const describe = (v: unknown, depth: number): string => {
    const source = sources.get(v);
    if (source) return source;
    if (typeof v === 'function') return 'local fn';
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const keys = Object.keys(v);
      if (depth < 1 && keys.length > 0 && !(v instanceof Set))
        return `{ ${keys
          .sort()
          .map(
            k =>
              `${k}: ${describe((v as Record<string, unknown>)[k], depth + 1)}`
          )
          .join(', ')} }`;
    }
    return summarize(v, 120);
  };
  return Object.keys(props)
    .sort()
    .map(k => `${k}: ${describe((props as Record<string, unknown>)[k], 0)}`);
}

const COMPONENTS = [
  'GameOverOverlay',
  'AlertsOverlay',
  'DamageLogPanel',
  'BuffIndicators',
  'ResourceBar',
  'ControlGroupChips',
  'MinimapPanel',
  'MapRenderer',
  'ControlGroupBar',
  'RTSUI',
  'QuickStartPanel',
];

const SAVE: SaveData = {
  version: 1,
  resources: { gold: 400, lumber: 300, stone: 200, food: 3, foodCap: 20 },
  workers: [
    {
      id: 1,
      x: 3.4,
      y: 3.6,
      hp: 20,
      maxHp: 40,
      unitType: 'farmer',
      group: 1,
      xp: 10,
      level: 0,
      gathering: null,
      state: 'idle',
    },
    {
      id: 2,
      x: 5,
      y: 5,
      hp: 90,
      maxHp: 120,
      unitType: 'swordsman',
      group: null,
      xp: 130,
      level: 2,
      gathering: null,
      state: 'idle',
    },
  ],
  trees: [
    { x: 4, y: 2, amount: 10 },
    { x: 5, y: 2, amount: 0 },
  ],
  goldMines: [
    { x: 4, y: 5, amount: 0 },
    { x: 9, y: 9, amount: 50 },
  ],
  stoneNodes: [{ x: 8, y: 2, amount: 30 }],
  placedBuildings: [
    { id: 1, type: 'barracks', x: 6, y: 6, hp: 50, maxHp: 200 },
    { id: 2, type: 'watchtower', x: 7, y: 6, hp: 150, maxHp: 150 },
    { id: 3, type: 'market', x: 8, y: 6, hp: 100, maxHp: 100 },
    { id: 4, type: 'blacksmith', x: 9, y: 6, hp: 100, maxHp: 100 },
  ] as SaveData['placedBuildings'],
  buildingNextId: 5,
  farmhouse: { built: true, level: 2 },
  upgrades: { sharperTools: 1, swiftHarvest: 0, ironWill: 0 },
  wave: 4,
  killCount: 0,
  totalGold: 10,
  totalLumber: 20,
  totalStone: 30,
  playerBarnHp: 200,
  enemyBarnHp: 350,
  rallyPoint: { x: 6, y: 8 },
  fogExplored: [],
  guardTowerResearched: false,
  barracksTech: { veteranTraining: false, warDrums: false },
  blacksmithUpgrades: { steelEdge: 1, ironHide: 0 },
};

const seedSave = () =>
  localStorage.setItem('farm3j_rts_v2_slot1', JSON.stringify(SAVE));

const hero = (extra: Partial<WorkerState> = {}): WorkerState => ({
  ...makeUnit(50, 8, 8, 'hero'),
  ...extra,
});

const heroes = () =>
  encode(
    state()
      .workers.filter(w => w.unitType === 'hero')
      .map(w => [w.id, w.x, w.y, w.hp, w.maxHp, w.xp, w.level])
  );

const texts = () =>
  (map().effectsLayer.floatingTexts as { text: string; color: string }[]).map(
    t => `${t.text} ${t.color}`
  );

const rootStyle = (root: Element) =>
  root.firstElementChild!.getAttribute('style');

const DEMO: Props = { difficulty: DIFFICULTY_CONFIGS.demo, slot: -1 };

// Several cases step minutes of game time; allow for a loaded CI runner.
describe('RTSMap golden master', { timeout: 30_000 }, () => {
  it('exports the same names', () => {
    expect(
      Object.entries(mapModule)
        .map(([k, v]) => `${k}:${typeof v}`)
        .sort()
    ).toMatchSnapshot();
    expect(encode(mapModule.BUILDING_REQUIRES)).toMatchSnapshot();
  });

  const WORLDS: Record<string, { props: Props; seed?: () => void }> = {
    fresh: { props: {} },
    demo: { props: DEMO },
    saved: {
      props: { slot: 1, difficulty: DIFFICULTY_CONFIGS.hard },
      seed: seedSave,
    },
  };

  it.each(Object.keys(WORLDS))('first render: %s', name => {
    const { props, seed } = WORLDS[name]!;
    withMap(
      props,
      ({ root, env }) => {
        expect(page(root)).toMatchSnapshot('page');
        expect(digest(root.innerHTML)).toMatchSnapshot('full markup');
        for (const component of COMPONENTS) {
          const p = seen.last[component] as object | undefined;
          expect(p ? wiring(p) : 'not rendered').toMatchSnapshot(component);
        }
        expect(wiring(gameCtx())).toMatchSnapshot('game context');
        expect(wiring(handlerCtx())).toMatchSnapshot('handler context');
        expect(
          wiring((seen.last['keyboard:args'] as unknown[])[2] as object)
        ).toMatchSnapshot('keyboard params');
        expect(
          wiring((seen.last['achievementTracking:args'] as [object])[0])
        ).toMatchSnapshot('achievement params');
        const botArgs = seen.last['botController:args'] as [
          unknown,
          unknown,
          React.RefObject<BotSnapshot | null>,
          boolean,
        ];
        expect(botArgs[3]).toMatchSnapshot('is demo');
        expect(summarize(botArgs[2].current, 100)).toMatchSnapshot(
          'bot snapshot'
        );
        expect(seen.mounts).toMatchSnapshot('mount effects');
        expect(seen.calls).toMatchSnapshot('calls');
        expect(env.fetches).toMatchSnapshot('fetches');
      },
      seed
    );
  });

  it.each(Object.keys(WORLDS))('registers timers and listeners: %s', name => {
    const { props, seed } = WORLDS[name]!;
    const env = installEnv();
    resetSeen();
    const log: string[] = [];
    const interval = vi.spyOn(window, 'setInterval');
    const clear = vi.spyOn(window, 'clearInterval');
    const listen = vi.spyOn(window, 'addEventListener');
    const unlisten = vi.spyOn(window, 'removeEventListener');
    try {
      seed?.();
      const view = render(<RTSMap {...props} />);
      log.push(...interval.mock.calls.map(c => `interval ${c[1]}`));
      log.push(...listen.mock.calls.map(c => `listen ${c[0]}`));
      log.push(`cleared during mount ${clear.mock.calls.length}`);
      interval.mockClear();
      view.rerender(<RTSMap {...props} />);
      log.push(`intervals on equal rerender ${interval.mock.calls.length}`);
      clear.mockClear();
      unlisten.mockClear();
      view.unmount();
      log.push(`cleared on unmount ${clear.mock.calls.length}`);
      log.push(...unlisten.mock.calls.map(c => `unlisten ${c[0]}`));
      log.push(`timers left ${vi.getTimerCount()}`);
      expect(log).toMatchSnapshot();
    } finally {
      interval.mockRestore();
      clear.mockRestore();
      listen.mockRestore();
      unlisten.mockRestore();
      env.restore();
    }
  });

  it('keeps identities and DOM nodes across an equal rerender', () => {
    withMap({}, ({ root, rerender }) => {
      const grab = () => ({
        doSave: bar().doSave,
        addDmgLog: gameCtx().addDmgLog,
        addFloatingText: gameCtx().addFloatingText,
        addProjectile: gameCtx().addProjectile,
        onAchievement: gameCtx().onAchievement,
        underAttackRef: gameCtx().triggerUnderAttackRef,
        underAttack: gameCtx().triggerUnderAttackRef.current,
        shake: gameCtx().triggerShakeRef.current,
        minimapData: ui().minimapData,
        formationModeRef: handlerCtx().formationModeRef,
        isDraggingRef: handlerCtx().isDraggingRef,
        tracking: (
          seen.last['achievementTracking:args'] as [{ onAchievement: unknown }]
        )[0].onAchievement,
      });
      const before = grab();
      const html = root.innerHTML;
      seen.mounts.length = 0;
      markNodes(root);
      rerender();
      const after = grab();
      expect(
        (Object.keys(before) as (keyof typeof before)[]).filter(
          k => before[k] !== after[k]
        )
      ).toEqual([]);
      expect(root.innerHTML).toBe(html);
      expect(nodeReuse(root)).not.toContain('<-new');
      expect(seen.mounts).toEqual([]);
    });
  });

  it('recreates doSave and minimapData only for their dependencies', () => {
    const changes: [string, () => void][] = [
      ['resources', () => state().setResources(r => ({ ...r }))],
      ['workers', () => state().setWorkers(w => [...w])],
      ['enemyGrunts', () => state().setEnemyGrunts(v => [...v])],
      ['enemyBarnHp', () => state().setEnemyBarnHp(7)],
      ['playerBarnHp', () => state().setPlayerBarnHp(8)],
      ['placedBuildings', () => state().setPlacedBuildings(v => [...v])],
      ['clearedCamps', () => state().setClearedCamps(v => new Set(v))],
      ['goldMines', () => state().setGoldMines(v => [...v])],
      ['stoneNodes', () => state().setStoneNodes(v => [...v])],
      ['trees', () => state().setTrees(v => [...v])],
      ['enemyTowers', () => state().setEnemyTowers(v => [...v])],
      ['enemySiege', () => state().setEnemySiege(v => [...v])],
      ['enemyShamans', () => state().setEnemyShamans(v => [...v])],
      ['enemyTrolls', () => state().setEnemyTrolls(v => [...v])],
      ['enemySappers', () => state().setEnemySappers(v => [...v])],
      ['enemyWitchDoctors', () => state().setEnemyWitchDoctors(v => [...v])],
      ['enemyWarchiefs', () => state().setEnemyWarchiefs(v => [...v])],
      ['enemyNecromancers', () => state().setEnemyNecromancers(v => [...v])],
      ['fogExplored', () => state().setFogExplored(v => [...v])],
      ['fogVisible', () => state().setFogVisible(v => [...v])],
      ['pings', () => gameCtx().triggerUnderAttackRef.current({ x: 1, y: 2 })],
      ['enemyWalls', () => state().setEnemyWalls(v => [...v])],
      ['lootCrates', () => state().setLootCrates(v => [...v])],
      ['droppedItems', () => state().setDroppedItems(v => [...v])],
      ['enemyWarlords', () => state().setEnemyWarlords(v => [...v])],
      ['enemyLurkers', () => state().setEnemyLurkers(v => [...v])],
      ['farmhouse', () => state().setFarmhouse(v => ({ ...v }))],
      ['upgrades', () => state().setUpgrades(v => ({ ...v }))],
      ['wave', () => state().setWave(3)],
      ['killCount', () => state().setKillCount(2)],
      ['totalGold', () => state().setTotalGold(3)],
      ['totalLumber', () => state().setTotalLumber(4)],
      ['totalStone', () => state().setTotalStone(5)],
      ['rallyPoint', () => state().setRallyPoint({ x: 1, y: 1 })],
      ['guardTower', () => state().setGuardTowerResearched(true)],
      ['barracksTech', () => state().setBarracksTech(v => ({ ...v }))],
      ['blacksmith', () => state().setBlacksmithUpgrades(v => ({ ...v }))],
      ['stance', () => state().setStance('passive')],
    ];
    withMap({}, () => {
      const log = changes.map(([name, change]) => {
        const save = bar().doSave;
        const minimap = ui().minimapData;
        const achievement = gameCtx().onAchievement;
        act(change);
        return `${name} doSave=${save !== bar().doSave} minimap=${minimap !== ui().minimapData} achievement=${achievement !== gameCtx().onAchievement}`;
      });
      expect(log).toMatchSnapshot();
    });
  });

  it('builds minimap data from living entities only', () => {
    withMap({}, () => {
      const pair = (extra: object = {}) => [
        { id: 1, x: 1, y: 2, hp: 5, amount: 5, ...extra },
        { id: 2, x: 3, y: 4, hp: 0, amount: 0, ...extra },
      ];
      const s = () =>
        state() as unknown as Record<string, (v: unknown) => void>;
      act(() => {
        for (const setter of [
          'setEnemyTowers',
          'setGoldMines',
          'setStoneNodes',
          'setTrees',
          'setEnemySiege',
          'setEnemyShamans',
          'setEnemyTrolls',
          'setEnemyWitchDoctors',
          'setEnemyWarchiefs',
          'setEnemyWalls',
          'setEnemyWarlords',
          'setEnemyLurkers',
          'setLootCrates',
          'setDroppedItems',
          'setEnemyGrunts',
        ])
          s()[setter]!(pair({ state: 'idle', maxHp: 5, itemId: 'tome_xp' }));
        s().setEnemySappers!([
          ...pair({ exploded: false, maxHp: 5 }),
          { id: 3, x: 9, y: 9, hp: 4, maxHp: 5, exploded: true },
        ]);
        state().setClearedCamps(new Set([1]));
        state().setEnemyBarnHp(0);
      });
      expect(
        Object.entries(ui().minimapData).map(
          ([k, v]) => `${k} ${summarize(v, 300)}`
        )
      ).toMatchSnapshot();
    });
  });

  it('keeps the last fifty damage entries', () => {
    withMap({}, ({ root, advance }) => {
      const before = page(root);
      act(() => gameCtx().addDmgLog('grunt', 3));
      expect(encode(damage().damageLog)).toMatchSnapshot('one');
      for (let i = 0; i < 55; i++) {
        advance(10);
        act(() => gameCtx().addDmgLog(`hit ${i}`, i));
      }
      expect(damage().damageLog).toHaveLength(50);
      expect(summarize(damage().damageLog, 100)).toMatchSnapshot('capped');
      act(() => damage().setDamageLogOpen(true));
      expect(pageDiff(before, page(root))).toMatchSnapshot('open');
      act(() => damage().setDamageLog([]));
      expect(damage().damageLog).toEqual([]);
    });
  });

  it('raises and expires the under-attack alert', () => {
    withMap({}, ({ root, advance }) => {
      const log: string[] = [];
      const snap = (label: string) =>
        log.push(
          `${label} attack=${ui().underAttack} pings=${encode(ui().minimapData.attackPings.map(p => [p.x, p.y, p.t - NOW]))}`
        );
      const before = page(root);
      const hit = (pos?: { x: number; y: number }) =>
        act(() => gameCtx().triggerUnderAttackRef.current(pos));
      snap('start');
      hit({ x: 4, y: 5 });
      snap('hit');
      expect(pageDiff(before, page(root))).toMatchSnapshot('alert');
      advance(2600);
      snap('ping aged, memo untouched');
      act(() => state().setLootCrates([]));
      snap('memo recomputed');
      hit({ x: 6, y: 7 });
      snap('second hit');
      advance(3100);
      snap('still raised');
      hit();
      snap('hit without position');
      advance(3999);
      snap('just before expiry');
      advance(1);
      snap('expired');
      hit({ x: 8, y: 8 });
      snap('old pings pruned');
      expect(log).toMatchSnapshot();
    });
  });

  it('saves on demand, on a timer and before unload', () => {
    withMap(
      { slot: 1, difficulty: DIFFICULTY_CONFIGS.hard },
      ({ root, advance }) => {
        const saves = () => seen.calls.filter(c => c.startsWith('writeSave'));
        const before = page(root);
        act(() => bar().doSave());
        expect(saves()).toMatchSnapshot('manual');
        expect(bar().saveStatus).toBe('saved');
        expect(pageDiff(before, page(root))).toMatchSnapshot('saved page');
        advance(1999);
        expect(bar().saveStatus).toBe('saved');
        advance(1);
        expect(bar().saveStatus).toBe('idle');

        seen.calls.length = 0;
        act(() => {
          state().incomeAccRef.current = { gold: 1, lumber: 2, stone: 3 };
        });
        advance(27999);
        expect(saves()).toHaveLength(0);
        advance(1);
        expect(saves()).toMatchSnapshot('autosave');
        expect(encode(bar().incomeRate)).toMatchSnapshot('income');
        expect(encode(ui().incomeRate)).toMatchSnapshot('ui income');
        expect(encode(state().incomeAccRef.current)).toMatchSnapshot('reset');

        seen.calls.length = 0;
        advance(20000);
        act(() => state().setTotalGold(77));
        advance(10000);
        expect(saves()).toHaveLength(0);
        expect(encode(bar().incomeRate)).toMatchSnapshot('income again');
        advance(20000);
        expect(saves()).toMatchSnapshot('autosave restarted');

        // A change that only lives in refs is still saved.
        seen.calls.length = 0;
        act(() => state().setWorkers([hero({ x: 1.6, y: 2.2 })]));
        act(() => {
          window.dispatchEvent(new Event('beforeunload'));
        });
        expect(saves()).toMatchSnapshot('unload');

        seen.calls.length = 0;
        act(() => state().setGameOver('defeat'));
        act(() => {
          window.dispatchEvent(new Event('beforeunload'));
        });
        advance(90000);
        expect(saves()).toHaveLength(0);
      },
      seedSave
    );
  });

  it('unlocks achievements once and shows a toast', () => {
    withMap({}, ({ root, advance }) => {
      const before = page(root);
      act(() => gameCtx().onAchievement('first_blood'));
      expect(pageDiff(before, page(root))).toMatchSnapshot('toast');
      advance(4499);
      expect(page(root)).toContain('Achievement Unlocked');
      advance(1);
      expect(page(root)).not.toContain('Achievement Unlocked');
      act(() => gameCtx().onAchievement('first_blood'));
      act(() => gameCtx().onAchievement('not_a_thing'));
      expect(page(root)).not.toContain('Achievement Unlocked');
      act(() => state().setKillCount(100));
      expect(pageDiff(before, page(root))).toMatchSnapshot('tracked');
      expect(seen.calls).toMatchSnapshot('sounds');
      advance(5000);

      const button = root.querySelector('button[aria-label="Achievements"]')!;
      seen.mounts.length = 0;
      markNodes(root);
      fireEvent.click(button);
      expect(pageDiff(before, page(root))).toMatchSnapshot('panel');
      expect(digest(nodeReuse(root))).toMatchSnapshot('panel nodes');
      const panel = seen.last.AchievementPanel as { onClose: () => void };
      act(() => panel.onClose());
      fireEvent.click(button);
      fireEvent.click(button);
      expect(seen.mounts).toMatchSnapshot('panel mounts');
      expect(root.querySelector('button[aria-label="Achievements"]')).toBe(
        button
      );
    });
  });

  it.each(['victory', 'defeat'] as const)('ends the game once: %s', result => {
    withMap({}, ({ root, advance, rerender }) => {
      const before = page(root);
      advance(65_400);
      act(() => {
        state().setWave(6);
        state().setTotalGold(88);
      });
      seen.calls.length = 0;
      seen.mounts.length = 0;
      markNodes(root);
      act(() => state().setGameOver(result));
      expect(digest(nodeReuse(root))).toMatchSnapshot('nodes');
      expect(pageDiff(before, page(root))).toMatchSnapshot('page');
      act(() => state().setKillCount(3));
      rerender();
      advance(40000);
      expect(
        seen.calls.filter(c => !c.startsWith('sound achievement'))
      ).toMatchSnapshot('calls');
      expect(seen.mounts).toMatchSnapshot('mounts');
      expect(wiring(seen.last.GameOverOverlay as object)).toMatchSnapshot(
        'overlay'
      );
    });
  });

  it('restarts the demo five seconds after it ends', () => {
    const restarts: string[] = [];
    const props: Props = {
      ...DEMO,
      onNewGame: () => restarts.push('new game'),
    };
    withMap(props, ({ advance, rerender }) => {
      advance(6000);
      act(() => state().setGameOver('victory'));
      advance(4999);
      expect(restarts).toEqual([]);
      advance(1);
      expect(restarts).toEqual(['new game']);
      act(() => state().setGameOver(null));
      act(() => state().setGameOver('defeat'));
      advance(3000);
      rerender({ ...props, onNewGame: () => restarts.push('replaced') });
      advance(4999);
      expect(restarts).toEqual(['new game']);
      advance(1);
      expect(restarts).toEqual(['new game', 'replaced']);
    });
    withMap({ onNewGame: props.onNewGame }, ({ advance }) => {
      restarts.length = 0;
      act(() => state().setGameOver('victory'));
      advance(20000);
      expect(restarts).toEqual([]);
    });
    withMap(DEMO, ({ advance }) => {
      act(() => state().setGameOver('victory'));
      expect(() => advance(6000)).not.toThrow();
    });
  });

  it('respawns cleared creep camps after three minutes', () => {
    withMap({}, ({ advance }) => {
      const log: string[] = [];
      const snap = (label: string) =>
        log.push(
          `${label} cleared=${encode(state().clearedCamps)} marks=${Object.keys(state().campClearedAtRef.current).join()} creeps=${encode(state().neutralCreeps.map(c => [c.id, c.campId, c.x, c.y, c.hp]))} texts=${texts().join('|')}`
        );
      act(() => {
        state().campClearedAtRef.current[1] = NOW;
        state().setClearedCamps(new Set([1, 2]));
        state().setNeutralCreeps(cs => cs.filter(c => c.campId !== 1));
      });
      advance(200_000);
      snap('paused');
      act(() => state().setGameSpeed(1));
      act(() => {
        state().campClearedAtRef.current[1] = Date.now() - 170_000;
      });
      advance(5000);
      snap('too early');
      advance(5000);
      snap('respawned');
      advance(5000);
      snap('afterwards');
      act(() => {
        state().setGameOver('victory');
        state().campClearedAtRef.current[2] = NOW;
      });
      advance(10000);
      snap('game over');
      expect(log).toMatchSnapshot();
    });
  });

  it('turns a dead hero into a revive countdown and back', () => {
    withMap({}, ({ advance }) => {
      const log: string[] = [];
      const snap = (label: string) =>
        log.push(
          `${label} heroes=${heroes()} at=${state().heroReviveAt === null ? null : state().heroReviveAt! - Date.now()} countdown=${state().heroReviveCountdown} xp=${encode(state().heroXpRef.current)} texts=${texts().join('|')}`
        );
      act(() => state().setWorkers(w => [...w, hero({ hp: 0 })]));
      snap('dead but never recruited');
      act(() => {
        state().setWave(5);
        state().setWorkers(w => w.filter(x => x.unitType !== 'hero'));
      });
      act(() => state().setHeroRecruited(true));
      snap('recruited without a hero');
      act(() =>
        state().setWorkers(w => [...w, hero({ hp: 0, xp: 150, level: 2 })])
      );
      snap('fell');
      advance(500);
      snap('counting');
      advance(29000);
      snap('nearly');
      advance(500);
      snap('returned');
      advance(2000);
      snap('settled');
      act(() => {
        state().setWave(100);
        state().setWorkers(w =>
          w.map(x => (x.unitType === 'hero' ? { ...x, hp: -3 } : x))
        );
      });
      snap('capped delay');
      act(() => {
        state().heroXpRef.current = null;
        state().setHeroReviveAt(Date.now() + 700);
      });
      advance(1000);
      snap('revived without experience');
      act(() => {
        state().setGameOver('defeat');
        state().setWorkers(w =>
          w.map(x => (x.unitType === 'hero' ? { ...x, hp: 0 } : x))
        );
      });
      snap('no countdown after game over');
      expect(log).toMatchSnapshot();
    });
  });

  it('sells an instant revive', () => {
    withMap({}, () => {
      const log: string[] = [];
      const snap = (label: string) =>
        log.push(
          `${label} cost=${ui().heroReviveCost} gold=${state().resources.gold} at=${state().heroReviveAt} heroes=${heroes()} texts=${texts().join('|')}`
        );
      act(() => {
        state().setWave(3);
        state().setResources(r => ({ ...r, gold: 94 }));
        state().setHeroReviveAt(NOW + 50000);
      });
      act(() => ui().onInstantRevive());
      snap('too poor');
      act(() => state().setResources(r => ({ ...r, gold: 95 })));
      act(() => ui().onInstantRevive());
      snap('bought fresh');
      act(() => {
        state().setWave(90);
        state().setResources(r => ({ ...r, gold: 500 }));
        state().setWorkers([]);
        state().heroXpRef.current = { xp: 200, level: 2 };
      });
      act(() => ui().onInstantRevive());
      snap('bought veteran');
      expect(log).toMatchSnapshot();
    });
  });

  it('handles the command card callbacks', () => {
    withMap({}, ({ root }) => {
      const log: string[] = [];
      const before = page(root);
      act(() => ui().onPatrolCommand());
      log.push(
        `patrol ${ui().patrolMode} ref=${(map().terrainLayer.patrolModeRef as React.RefObject<boolean>).current}`
      );
      expect(pageDiff(before, page(root))).toMatchSnapshot('patrol page');
      act(() => ui().onPatrolCommand());
      log.push(`patrol ${ui().patrolMode}`);
      act(() =>
        state().setWorkers(ws =>
          ws.map((w, i) => ({
            ...w,
            selected: i < 2,
            attackMove: true,
            attackMoveTarget: { x: 1, y: 1 },
            waypoints: [{ x: 2, y: 2 }],
            patrol: { a: { x: 0, y: 0 }, b: { x: 1, y: 1 }, heading: 'a' },
          }))
        )
      );
      act(() => ui().onHoldPosition());
      log.push(`hold ${digest(encode(state().workers))}`);
      log.push(encode(state().workers[0]));
      log.push(encode(state().workers[2]));
      for (let i = 0; i < 2; i++) {
        act(() => ui().onToggleStance());
        log.push(`stance ${ui().stance}`);
      }
      for (let i = 0; i < 5; i++) {
        act(() => ui().onCycleFormation());
        log.push(
          `formation ${ui().formationMode} ref=${handlerCtx().formationModeRef.current}`
        );
      }
      for (const [x, y] of [
        [0, 0],
        [12, 12],
        [25, 25],
        [25, 0],
        [0, 25],
        [-40, 90],
      ]) {
        act(() => ui().onMinimapClick(x!, y!));
        log.push(`minimap ${x},${y} camera=${encode(map().camera)}`);
      }
      seen.calls.length = 0;
      act(() => ui().onRecruitHero());
      act(() => ui().onBlacksmithUpgrade('ironHide'));
      act(() => ui().onGuardTower());
      act(() => ui().onBarracksTech('warDrums'));
      log.push(...seen.calls.filter(c => c.startsWith('handle')));
      act(() => state().setBattleShoutUntil(Date.now() + 5));
      log.push(`shout ${ui().battleShoutActive}`);
      act(() => state().setBattleShoutUntil(Date.now()));
      log.push(`shout ${ui().battleShoutActive}`);
      for (const type of [
        'barracks',
        'siegeWorkshop',
        'market',
        'blacksmith',
        'stable',
        'watchtower',
      ] as const) {
        act(() =>
          state().setPlacedBuildings([
            { id: 9, type, x: 1, y: 1, hp: 5, maxHp: 5 },
          ])
        );
        log.push(
          `${type} ${[ui().hasBarracks, ui().hasSiegeWorkshop, ui().hasMarket, ui().hasBlacksmith, ui().hasStable, ui().hasWatchtower].join()}`
        );
      }
      act(() => state().setGarrisoned([hero()]));
      log.push(`garrison ${ui().garrisonedCount}/${ui().garrisonCap}`);
      expect(log).toMatchSnapshot();
    });
  });

  it('selects a building for the command card', () => {
    withMap(
      { slot: 1 },
      ({ root }) => {
        const before = page(root);
        const setters = map().buildingsLayer as unknown as {
          setSelectedBuildingId: (id: number) => void;
          setSelectedType: (t: string) => void;
        };
        act(() => {
          setters.setSelectedBuildingId(2);
          setters.setSelectedType('building');
        });
        expect(encode(ui().selectedBuilding)).toMatchSnapshot('selected');
        expect(pageDiff(before, page(root))).toMatchSnapshot('page');
        act(() => setters.setSelectedBuildingId(99));
        expect(ui().selectedBuilding).toBeNull();
      },
      seedSave
    );
  });

  it('keeps the barn menu tab while the game changes around it', () => {
    withMap(
      { slot: 1 },
      ({ root, advance }) => {
        act(() => handlerCtx().setSelectedType('farmhouse'));
        const tab = () =>
          [...root.querySelectorAll('button')].find(
            b => b.textContent === '🔬 Tech'
          )!;
        const node = tab();
        fireEvent.click(node);
        seen.mounts.length = 0;
        act(() => state().setResources(r => ({ ...r, gold: 1 })));
        act(() => gameCtx().onAchievement('first_blood'));
        act(() => gameCtx().triggerUnderAttackRef.current({ x: 1, y: 1 }));
        fireEvent.click(
          root.querySelector('button[aria-label="Achievements"]')!
        );
        advance(5000);
        act(() => state().setGameOver('victory'));
        expect(tab()).toBe(node);
        expect(node.className).toMatchSnapshot();
        expect(seen.mounts).toMatchSnapshot('mounts');
      },
      seedSave
    );
  });

  it('pauses behind the quick start panel', () => {
    withMap({}, () => {
      const log: number[] = [];
      log.push(state().gameSpeed);
      act(() => quickStart().onClose());
      log.push(state().gameSpeed);
      act(() => state().setGameSpeed(3));
      act(() => quickStart().onOpen());
      log.push(state().gameSpeed);
      act(() => quickStart().onClose());
      log.push(state().gameSpeed);
      expect(log).toMatchSnapshot();
    });
  });

  it('cancels placement and drags from the page and the map', () => {
    withMap({}, ({ root }) => {
      const page0 = root.firstElementChild!;
      expect(fireEvent.contextMenu(page0)).toBe(true);
      const before = page(root);
      act(() => {
        handlerCtx().setBuildMode('wall');
        handlerCtx().setGhostTile({ x: 3, y: 3 });
      });
      expect(pageDiff(before, page(root))).toMatchSnapshot('placing');
      expect(fireEvent.contextMenu(page0)).toBe(false);
      expect(ui().buildMode).toBeNull();
      expect(map().overlayRingsLayer.ghostTile).toBeNull();
      act(() => {
        handlerCtx().isDraggingRef.current = true;
        handlerCtx().setDragBox({ start: { x: 1, y: 1 }, end: { x: 9, y: 9 } });
        handlerCtx().setGhostTile({ x: 4, y: 4 });
      });
      expect(encode(map().effectsLayer.dragBox)).toMatchSnapshot('dragging');
      act(() => map().onSvgMouseLeave());
      expect(handlerCtx().isDraggingRef.current).toBe(false);
      expect(map().effectsLayer.dragBox).toBeNull();
      expect(map().overlayRingsLayer.ghostTile).toBeNull();
      const keys = (seen.last['keyboard:args'] as unknown[])[2] as {
        setAttackMoveMode: (v: boolean) => void;
        setControlGroups: (v: Record<number, number[]>) => void;
        setChickens: (v: unknown[]) => void;
      };
      act(() => {
        keys.setAttackMoveMode(true);
        keys.setControlGroups({ 1: [1, 2] });
        keys.setChickens([{ id: 0, x: BARN_POS.x, y: BARN_POS.y, facing: -1 }]);
      });
      expect(
        (map().terrainLayer.attackMoveModeRef as React.RefObject<boolean>)
          .current
      ).toBe(true);
      expect(pageDiff(before, page(root))).toMatchSnapshot('modes');
    });
  });

  it('shakes the screen and toggles sound', () => {
    withMap({}, ({ root, advance }) => {
      expect(rootStyle(root)).toBeNull();
      act(() => gameCtx().triggerShakeRef.current(2));
      expect(rootStyle(root)).toMatchSnapshot('shaking');
      advance(400);
      expect(rootStyle(root) ?? '').toBe('');
      const log = [bar().soundMuted];
      try {
        act(() => bar().toggleMute());
        log.push(bar().soundMuted);
        log.push(localStorage.getItem('farm3j_muted') === '1');
      } finally {
        act(() => bar().toggleMute());
      }
      log.push(bar().soundMuted);
      expect(log).toMatchSnapshot('mute');
    });
  });
});
