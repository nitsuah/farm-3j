// Golden-master characterization of RTSUI. The snapshots were recorded before
// the component was split into modules; a change here means markup or
// behaviour changed.

import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import * as uiModule from '../../RTSUI';
import { RTSUI } from '../../RTSUI';
import { BUILDING_COSTS } from '../../game/constants';
import type {
  BuildingType,
  HeroItem,
  PlacedBuilding,
  WorkerState,
} from '../../game/types';
import { makeUnit } from '../../game/units';
import {
  digest,
  encode,
  markNodes,
  markup,
  nodeReuse,
  NOW,
  withEnv,
} from './support';

type Props = React.ComponentProps<typeof RTSUI>;

const TYPES = Object.keys(BUILDING_COSTS) as BuildingType[];

const unit = (
  id: number,
  type: WorkerState['unitType'] = 'farmer',
  extra: Partial<WorkerState> = {}
): WorkerState => ({ ...makeUnit(id, 3, 3, type), selected: true, ...extra });

const building = (
  type: BuildingType,
  extra: Partial<PlacedBuilding> = {}
): PlacedBuilding => ({
  id: 4,
  type,
  x: 6,
  y: 7,
  hp: 100,
  maxHp: 100,
  ...extra,
});

const MINIMAP: Props['minimapData'] = {
  workers: [
    { x: 1, y: 1, selected: true },
    { x: 2, y: 1, selected: false },
  ],
  grunts: [{ x: 3, y: 1 }],
  enemyBarnAlive: true,
  buildings: [{ x: 4, y: 1, type: 'wall' }],
  creepCamps: [
    { x: 5, y: 1, cleared: true },
    { x: 6, y: 1, cleared: false },
  ],
  goldNodes: [{ x: 7, y: 1 }],
  stoneNodes: [{ x: 8, y: 1 }],
  treeNodes: [{ x: 9, y: 1 }],
  enemyTowers: [{ x: 10, y: 1 }],
  warRams: [{ x: 11, y: 1 }],
  shamans: [{ x: 12, y: 1 }],
  trolls: [{ x: 13, y: 1 }],
  sappers: [{ x: 14, y: 1 }],
  witchDoctors: [{ x: 15, y: 1 }],
  warchiefs: [{ x: 16, y: 1 }],
  fogExplored: [
    [true, false],
    [false, true],
  ],
  attackPings: [
    { x: 17, y: 1, t: NOW },
    { x: 18, y: 1, t: NOW - 2000 },
  ],
  enemyWalls: [{ x: 19, y: 1 }],
  lootCrates: [{ x: 20, y: 1 }],
  droppedItems: [{ x: 21, y: 1 }],
  warlords: [{ x: 22, y: 1 }],
  lurkers: [{ x: 23, y: 1 }],
};

const EMPTY_MINIMAP: Props['minimapData'] = {
  workers: [],
  grunts: [],
  enemyBarnAlive: false,
  buildings: [],
  creepCamps: [],
  goldNodes: [],
  stoneNodes: [],
  treeNodes: [],
  enemyTowers: [],
  warRams: [],
  shamans: [],
  trolls: [],
  sappers: [],
  witchDoctors: [],
  warchiefs: [],
  fogExplored: [],
  attackPings: [],
  enemyWalls: [],
  lootCrates: [],
  droppedItems: [],
  warlords: [],
  lurkers: [],
};

const RICH = { gold: 999, lumber: 999, stone: 999, food: 4, foodCap: 20 };

function makeProps(log: string[], extra: Partial<Props> = {}): Props {
  const rec =
    (name: string) =>
    (...args: unknown[]) => {
      const shown = args.map(a =>
        a && typeof a === 'object' && 'nativeEvent' in a ? 'event' : encode(a)
      );
      log.push(`${name}(${shown.join(',')})`);
    };
  return {
    selectedType: null,
    selectedBuilding: null,
    onTowerGarrison: rec('onTowerGarrison'),
    selectedWorkers: [],
    hasBarracks: true,
    garrisonedCount: 0,
    garrisonCap: 5,
    onGarrison: rec('onGarrison'),
    onUngarrison: rec('onUngarrison'),
    heroRecruited: false,
    heroReviveCountdown: 0,
    heroReviveCost: 90,
    onInstantRevive: rec('onInstantRevive'),
    heroAbilityCooldown: 0,
    onHeroAbility: rec('onHeroAbility'),
    heroShoutCooldown: 0,
    battleShoutActive: false,
    onBattleShout: rec('onBattleShout'),
    harvestBoonCooldown: 0,
    harvestBoonActive: false,
    onHarvestBoon: rec('onHarvestBoon'),
    onRecruitHero: rec('onRecruitHero'),
    hasSiegeWorkshop: true,
    hasMarket: true,
    hasBlacksmith: true,
    blacksmithUpgrades: { steelEdge: 0, ironHide: 1 },
    onBlacksmithUpgrade: rec('onBlacksmithUpgrade'),
    hasStable: true,
    hasWatchtower: true,
    guardTowerResearched: false,
    onGuardTower: rec('onGuardTower'),
    trainingQueue: [{ type: 'swordsman' }],
    trainingProgress: 0.5,
    towerGarrison: {},
    onTowerDeploy: rec('onTowerDeploy'),
    onSwordsmanCharge: rec('onSwordsmanCharge'),
    onCavalrySprint: rec('onCavalrySprint'),
    onMinimapClick: rec('onMinimapClick'),
    farmhouse: { built: true, level: 1 },
    farmhouseUpgradeCosts: [
      { gold: 50, lumber: 50 },
      { gold: 100, lumber: 100 },
      { gold: 200, lumber: 200 },
    ],
    farmhouseStorage: [
      { gold: 100, lumber: 100 },
      { gold: 200, lumber: 200 },
      { gold: 400, lumber: 400 },
    ],
    resources: RICH,
    placedBuildings: [],
    buildingCosts: BUILDING_COSTS,
    onFarmhouseAction: rec('onFarmhouseAction'),
    onWorkerCommand: rec('onWorkerCommand'),
    patrolMode: false,
    onPatrolCommand: rec('onPatrolCommand'),
    onHoldPosition: rec('onHoldPosition'),
    buildMode: null,
    upgrades: { sharperTools: 0, swiftHarvest: 1, ironWill: 2 },
    onResearch: rec('onResearch'),
    stance: 'aggressive',
    onToggleStance: rec('onToggleStance'),
    underAttack: false,
    incomeRate: { gold: 0, lumber: 0, stone: 0 },
    barracksTech: { veteranTraining: false, warDrums: true },
    onBarracksTech: rec('onBarracksTech'),
    earthquakeCooldown: 0,
    onEarthquake: rec('onEarthquake'),
    heroItems: [],
    onDropItem: rec('onDropItem'),
    onUsePotion: rec('onUsePotion'),
    shopItems: [
      { itemId: 'boots_speed', cost: 80 },
      { itemId: 'battle_sword', cost: 5000 },
      { itemId: 'no_such_item' as HeroItem['itemId'], cost: 1 },
    ],
    onBuyItem: rec('onBuyItem'),
    formationMode: 'cluster',
    onCycleFormation: rec('onCycleFormation'),
    enemyBarnHp: 300,
    enemyBarnMaxHp: 500,
    playerBarnHp: 200,
    playerBarnMaxHp: 300,
    minimapData: EMPTY_MINIMAP,
    ...extra,
  };
}

// The left (selection) and middle (command) columns hold almost every branch.
// The status column is snapshotted by the status scenarios; elsewhere its
// digest is enough to notice a change.
function panels(root: Element, full: boolean): string {
  const grid = root.firstElementChild!.firstElementChild!;
  const [info, commands, status] = [...grid.children];
  return markup(
    [
      info!.outerHTML,
      commands!.outerHTML,
      full ? status!.outerHTML : `status#${digest(status!.outerHTML)}`,
      `page#${digest(root.innerHTML)}`,
    ].join('\n')
  );
}

function stubRect(svg: Element): void {
  svg.getBoundingClientRect = () =>
    ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
}

/** Click each control on its own fresh render and record the calls. */
function probe(extra: Partial<Props>, prepare?: (root: Element) => void) {
  const out: string[] = [];
  let count = 1;
  for (let i = 0; i < count; i++) {
    const log: string[] = [];
    const view = render(<RTSUI {...makeProps(log, extra)} />);
    prepare?.(view.container);
    const buttons = [...view.container.querySelectorAll('button')];
    count = buttons.length;
    const button = buttons[i];
    if (button) {
      log.length = 0;
      fireEvent.click(button);
      out.push(
        `${i} [${button.textContent}] disabled=${button.disabled} ${log.join(';')}`
      );
    }
    view.unmount();
  }
  return out;
}

function snapshotUI(extra: Partial<Props>, full = false): void {
  withEnv(() => {
    const view = render(<RTSUI {...makeProps([], extra)} />);
    expect(panels(view.container, full)).toMatchSnapshot('markup');
    view.unmount();
    expect(probe(extra)).toMatchSnapshot('clicks');
  });
}

const workerSel = (...selectedWorkers: WorkerState[]): Partial<Props> => ({
  selectedType: 'worker',
  selectedWorkers,
});

const heroItems = (n: number): HeroItem[] =>
  (['healing_potion', 'boots_speed', 'battle_sword'] as const)
    .slice(0, n)
    .map((itemId, i) => ({ id: i + 1, itemId }));

const SCENARIOS: Record<string, Partial<Props>> = {
  'nothing selected': {},
  'worker type without workers': { selectedType: 'worker' },
  'farmer idle': workerSel(unit(1)),
  'farmer in a group': workerSel(unit(1, 'farmer', { group: 3 })),
  'swordsman ready': workerSel(unit(1, 'swordsman')),
  'swordsman charging': workerSel(unit(1, 'swordsman', { chargeCooldown: 7 })),
  'swordsmen one ready': workerSel(
    unit(1, 'swordsman', { chargeCooldown: 7 }),
    unit(2, 'swordsman', { group: 1 })
  ),
  'swordsmen none ready': workerSel(
    unit(1, 'swordsman', { chargeCooldown: 7 }),
    unit(2, 'swordsman', { chargeCooldown: 9, state: 'moving' })
  ),
  'cavalry ready': workerSel(unit(1, 'cavalry')),
  'cavalry cooling': workerSel(unit(1, 'cavalry', { sprintCooldown: 11 })),
  'cavalry sprinting': workerSel(
    unit(1, 'cavalry', { sprinting: true, sprintCooldown: 20 }),
    unit(2, 'cavalry')
  ),
  catapult: workerSel(unit(1, 'catapult')),
  trebuchet: workerSel(unit(1, 'trebuchet'), unit(2, 'farmer')),
  mixed: workerSel(
    unit(1, 'farmer', { state: 'gathering' }),
    unit(2, 'swordsman'),
    unit(3, 'cavalry')
  ),
  farmers: workerSel(unit(1), unit(2, 'farmer', { state: 'returning' })),
  hero: workerSel(unit(1, 'hero')),
  'hero leader of many': workerSel(
    unit(1, 'hero', { level: 3, xp: 999, group: 2 }),
    unit(2, 'swordsman')
  ),
  'hero level two with items': {
    ...workerSel(unit(1, 'hero', { level: 2 })),
    heroItems: heroItems(3),
    heroRecruited: true,
  },
  'hero cooling': {
    ...workerSel(unit(1, 'hero', { level: 3 })),
    heroAbilityCooldown: 4,
    heroShoutCooldown: 5,
    earthquakeCooldown: 6,
    harvestBoonCooldown: 7,
  },
  'hero buffs active': {
    ...workerSel(unit(1, 'hero', { level: 3 })),
    battleShoutActive: true,
    harvestBoonActive: true,
  },
  'patrol mode, passive, garrison full': {
    ...workerSel(unit(1)),
    patrolMode: true,
    stance: 'passive',
    garrisonedCount: 5,
  },
  'barn built': { selectedType: 'farmhouse' },
  'barn unbuilt': {
    selectedType: 'farmhouse',
    farmhouse: { built: false, level: 0 },
    playerBarnHp: 10,
  },
  'barn beyond storage table, garrisoned': {
    selectedType: 'farmhouse',
    farmhouse: { built: true, level: 9 },
    playerBarnHp: -5,
    garrisonedCount: 2,
    heroRecruited: true,
    heroReviveCountdown: 12,
  },
  'building type without a building': { selectedType: 'building' },
  'building type without a building, placing': {
    selectedType: 'building',
    buildMode: 'wall',
  },
  'supply store, full inventory': {
    selectedType: 'building',
    selectedBuilding: building('supplyStore'),
    heroItems: heroItems(3),
  },
  'supply store, poor': {
    selectedType: 'building',
    selectedBuilding: building('supplyStore', { hp: 30 }),
    resources: { gold: 1, lumber: 0, stone: 0, food: 0, foodCap: 0 },
  },
  'unknown building type': {
    selectedType: 'building',
    selectedBuilding: building('mystery' as BuildingType),
  },
  'farmhouse while placing': { selectedType: 'farmhouse', buildMode: 'market' },
  'worker while placing': { ...workerSel(unit(1)), buildMode: 'ballista' },
};

describe('RTSUI golden master', () => {
  it('exports the same names', () => {
    expect(Object.keys(uiModule).sort()).toMatchSnapshot();
    expect(
      encode([uiModule.UPGRADE_COSTS, uiModule.UPGRADE_MAX])
    ).toMatchSnapshot();
  });

  it.each(Object.keys(SCENARIOS))('%s', name => {
    snapshotUI(SCENARIOS[name]!);
  });

  it.each([
    'idle',
    'moving',
    'gathering',
    'returning',
    'attacking',
    'repairing',
    'dancing',
  ])('state label: %s', state => {
    snapshotUI(
      workerSel(
        unit(1, 'farmer', {
          state: state as WorkerState['state'],
          gathering: { type: 'stone', idx: 0 },
        })
      )
    );
  });

  it.each([
    'enemyBarn',
    'grunt',
    'shaman',
    'troll',
    'sapper',
    'siege',
    'enemyTower',
    'creep',
    'warlord',
  ])('attack target: %s', targetType => {
    for (const patrol of [
      null,
      { a: { x: 0, y: 0 }, b: { x: 1, y: 1 }, heading: 'a' as const },
    ])
      snapshotUI(
        workerSel(
          unit(1, 'swordsman', {
            state: 'attacking',
            patrol,
            gathering: { type: 'gold', idx: 0 },
            attacking: { targetType } as WorkerState['attacking'],
          })
        )
      );
  });

  it.each([
    [0, 0, 0],
    [5, 0, 0],
    [0, 6, 0],
    [0, 0, 7],
    [5, 6, 7],
  ])('carrying %i gold %i lumber %i stone', (gold, lumber, stone) => {
    snapshotUI(
      workerSel(unit(1, 'farmer', { carrying: { gold, lumber, stone } }))
    );
  });

  it.each([
    [0, 0],
    [0, 25],
    [1, 70],
    [2, 120],
    [3, 500],
    [4, 500],
    [7, 3],
    [-1, 3],
  ])('veterancy level %i xp %i', (level, xp) => {
    if (level === 7 || level === -1) {
      // Out-of-table levels: record whatever happens, including a throw.
      let outcome = 'rendered';
      withEnv(() => {
        try {
          const view = render(
            <RTSUI
              {...makeProps([], workerSel(unit(1, 'farmer', { level, xp })))}
            />
          );
          outcome = panels(view.container, false);
        } catch (error) {
          outcome = `threw ${(error as Error).constructor.name}`;
        }
      });
      expect(outcome).toMatchSnapshot();
    } else snapshotUI(workerSel(unit(1, 'farmer', { level, xp })));
  });

  it.each([100, 51, 50, 26, 25, 0, -10])('unit HP %i of 100', hp => {
    snapshotUI(workerSel(unit(1, 'farmer', { hp, maxHp: 100 })));
  });

  it.each(TYPES)('selected building: %s', type => {
    for (const [hp, count] of [
      [100, 0],
      [40, 1],
      [10, 3],
    ] as const)
      snapshotUI({
        selectedType: 'building',
        selectedBuilding: building(type, { hp }),
        towerGarrison: count
          ? { 4: Array.from({ length: count }, (_, i) => unit(20 + i)) }
          : {},
      });
  });

  it.each(TYPES)('build mode: %s', type => {
    snapshotUI({ buildMode: type });
  });

  it.each(['cluster', 'line', 'wedge', 'box'] as const)(
    'formation: %s',
    formationMode => {
      snapshotUI({ ...workerSel(unit(1), unit(2)), formationMode });
    }
  );

  it.each([
    [0, 10],
    [5, 10],
    [6, 10],
    [8, 10],
    [9, 10],
    [10, 10],
    [11, 10],
    [0, 0],
  ])('status column with population %i of %i', (food, foodCap) => {
    snapshotUI({ resources: { ...RICH, food, foodCap } }, true);
  });

  it('status column with every minimap entity', () => {
    snapshotUI({ minimapData: MINIMAP, enemyBarnHp: -4 }, true);
  });

  it('converts minimap clicks to tiles', () => {
    withEnv(() => {
      const log: string[] = [];
      const view = render(<RTSUI {...makeProps(log)} />);
      const svg = view.container.querySelector('svg')!;
      stubRect(svg);
      for (const [clientX, clientY] of [
        [10, 20],
        [210, 120],
        [110, 70],
        [13, 23],
        [0, 0],
      ])
        fireEvent.click(svg, { clientX, clientY });
      expect(log).toMatchSnapshot();
    });
  });

  it.each(['🏚 Base', '⚔️ Train', '🏗 Build', '🔬 Tech'])(
    'build menu tab: %s',
    label => {
      const extra: Partial<Props> = {
        selectedType: 'farmhouse',
        garrisonedCount: 1,
        towerGarrison: { 4: [unit(30)] },
        placedBuildings: [building('watchtower')],
      };
      const open = (root: Element) => {
        const tab = [...root.querySelectorAll('button')].find(
          b => b.textContent === label
        )!;
        fireEvent.click(tab);
      };
      withEnv(() => {
        const view = render(<RTSUI {...makeProps([], extra)} />);
        open(view.container);
        expect(panels(view.container, false)).toMatchSnapshot('markup');
        view.unmount();
        expect(probe(extra, open)).toMatchSnapshot('clicks');
      });
    }
  );

  it('keeps build menu state and DOM nodes across rerenders', () => {
    withEnv(() => {
      const log: string[] = [];
      const base = makeProps(log, { selectedType: 'farmhouse' });
      const view = render(<RTSUI {...base} />);
      const root = view.container;
      const tab = () =>
        [...root.querySelectorAll('button')].find(
          b => b.textContent === '🔬 Tech'
        );
      fireEvent.click(tab()!);
      const hero = workerSel(unit(1, 'hero', { level: 3 }), unit(2, 'cavalry'));
      const steps: [string, Props][] = [
        ['equal', base],
        ['resources changed', { ...base, resources: { ...RICH, gold: 1 } }],
        ['placing from the barn', { ...base, buildMode: 'wall' }],
        ['placement cancelled', base],
        ['to many units', { ...base, ...hero }],
        ['unit cooldowns', { ...base, ...hero, heroAbilityCooldown: 3 }],
        [
          'swordsman joins',
          {
            ...base,
            selectedType: 'worker',
            selectedWorkers: [...hero.selectedWorkers!, unit(3, 'swordsman')],
          },
        ],
        ['to one unit', { ...base, ...workerSel(unit(1)) }],
        [
          'to watchtower',
          {
            ...base,
            selectedType: 'building',
            selectedBuilding: building('watchtower', { hp: 20 }),
          },
        ],
        [
          'to supply store',
          {
            ...base,
            selectedType: 'building',
            selectedBuilding: building('supplyStore'),
          },
        ],
        ['to build mode', { ...base, selectedType: null, buildMode: 'market' }],
        ['to nothing', { ...base, selectedType: null }],
        ['back to barn', base],
      ];
      for (const [name, props] of steps) {
        markNodes(root);
        view.rerender(<RTSUI {...props} />);
        expect(nodeReuse(root)).toMatchSnapshot(name);
        expect(tab()?.className ?? 'no tabs').toMatchSnapshot(`${name} tab`);
      }
    });
  });

  it('calls the callbacks of the latest rerender', () => {
    withEnv(() => {
      const first: string[] = [];
      const second: string[] = [];
      const extra = workerSel(unit(1, 'swordsman'));
      const view = render(<RTSUI {...makeProps(first, extra)} />);
      view.rerender(<RTSUI {...makeProps(second, extra)} />);
      view.container
        .querySelectorAll('button')
        .forEach(b => fireEvent.click(b));
      expect(first).toEqual([]);
      expect(second).toMatchSnapshot();
    });
  });

  it('reads the clock only for attack pings', () => {
    withEnv(() => {
      const spy = vi.spyOn(Date, 'now');
      try {
        render(<RTSUI {...makeProps([], { minimapData: MINIMAP })} />);
        expect(spy.mock.calls.length).toMatchSnapshot();
      } finally {
        spy.mockRestore();
      }
    });
  });
});
