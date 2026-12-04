// Golden-master characterization of BuildingsLayer. The snapshots were
// recorded before the layer was split into modules; a change here means
// markup or behaviour changed.

import React from 'react';
import { createEvent, fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import * as layerModule from '../../map/BuildingsLayer';
import { BuildingsLayer } from '../../map/BuildingsLayer';
import { CONSTRUCTION_MS } from '../../game/constants';
import type { BuildingType, PlacedBuilding } from '../../game/types';
import { makeUnit } from '../../game/units';
import { encode, markNodes, markup, nodeReuse, NOW, withEnv } from './support';

type Props = React.ComponentProps<typeof BuildingsLayer>;

const TYPES: BuildingType[] = [
  'farmhouse',
  'lumberShed',
  'watchtower',
  'wall',
  'windmill',
  'barracks',
  'siegeWorkshop',
  'market',
  'blacksmith',
  'granary',
  'stable',
  'spikeTrap',
  'frostTower',
  'ballista',
  'poisonTower',
  'supplyStore',
  'miningCamp',
];

const building = (
  type: BuildingType,
  extra: Partial<PlacedBuilding> = {}
): PlacedBuilding => ({
  id: 1,
  type,
  x: 6,
  y: 4,
  hp: 100,
  maxHp: 100,
  ...extra,
});

const worker = (
  id: number,
  extra: Partial<ReturnType<typeof makeUnit>> = {}
) => ({
  ...makeUnit(id, 3, 3, 'farmer'),
  ...extra,
});

interface World {
  log: string[];
  workers: Props['workers'];
  selectedBuildingId: number | null;
  selectedType: 'worker' | 'farmhouse' | 'building' | null;
  props: (extra?: Partial<Props>) => Props;
}

// Setters write into the world object, so a rerender with replaced state also
// reaches whatever the setters read and write.
function createWorld(): World {
  const world: World = {
    log: [],
    workers: [worker(1, { selected: true }), worker(2)],
    selectedBuildingId: null,
    selectedType: 'worker',
    props: (extra = {}) => {
      if (extra.workers) world.workers = extra.workers;
      return {
        anySelected: false,
        handleAssistConstruction: (id, x, y, e) =>
          world.log.push(`assist ${id} ${x} ${y} ${e.type}`),
        handleFarmhouseAction: action => world.log.push(`farmhouse ${action}`),
        handleRepairBuilding: (id, x, y, e) =>
          world.log.push(`repair ${id} ${x} ${y} ${e.type}`),
        handleTowerGarrison: (id, x, y) =>
          world.log.push(`garrison ${id} ${x} ${y}`),
        placedBuildings: [],
        resources: { gold: 500, lumber: 500, stone: 500, food: 5, foodCap: 10 },
        selectedBuildingId: world.selectedBuildingId,
        setSelectedBuildingId: v => {
          world.selectedBuildingId =
            typeof v === 'function' ? v(world.selectedBuildingId) : v;
          world.log.push(`selectedBuildingId=${world.selectedBuildingId}`);
        },
        setSelectedType: v => {
          world.selectedType =
            typeof v === 'function' ? v(world.selectedType) : v;
          world.log.push(`selectedType=${world.selectedType}`);
        },
        setWorkers: v => {
          world.workers = typeof v === 'function' ? v(world.workers) : v;
          world.log.push(
            `workers=${world.workers.map(w => `${w.id}:${w.selected}`).join()}`
          );
        },
        towerGarrison: {},
        trapTriggeredRef: { current: {} },
        workers: world.workers,
        ...extra,
      };
    },
  };
  return world;
}

const tree = (props: Props, world: World) => (
  <svg
    onClick={() => world.log.push('bubbled click')}
    onContextMenu={() => world.log.push('bubbled contextmenu')}
  >
    <BuildingsLayer {...props} />
  </svg>
);

/** Click and right-click every element, recording what each one does. */
function probe(root: Element, world: World): string[] {
  const out: string[] = [];
  const svg = root.querySelector('svg')!;
  [...svg.querySelectorAll('*')].forEach((el, i) => {
    for (const kind of ['click', 'contextMenu'] as const) {
      world.log.length = 0;
      const event = createEvent[kind](el);
      fireEvent(el, event);
      const entry = world.log.join('; ');
      if (event.defaultPrevented || !entry.startsWith('bubbled'))
        out.push(
          `${i} ${el.tagName} ${kind} prevented=${event.defaultPrevented}: ${entry}`
        );
    }
  });
  return out;
}

function snapshotLayer(extra: Partial<Props>): void {
  withEnv(() => {
    const world = createWorld();
    const view = render(tree(world.props(extra), world));
    expect(markup(view.container.innerHTML)).toMatchSnapshot('markup');
    expect(probe(view.container, world)).toMatchSnapshot('events');
    view.unmount();
  });
}

const SCENARIOS: Record<string, (type: BuildingType) => Partial<Props>> = {
  healthy: type => ({ placedBuildings: [building(type)] }),
  'healthy, units selected, building selected': type => ({
    placedBuildings: [building(type)],
    anySelected: true,
    selectedBuildingId: 1,
  }),
  damaged: type => ({ placedBuildings: [building(type, { hp: 60 })] }),
  'damaged, units selected': type => ({
    placedBuildings: [building(type, { hp: 40 })],
    anySelected: true,
  }),
  critical: type => ({
    placedBuildings: [building(type, { hp: 10 })],
    selectedBuildingId: 1,
  }),
  destroyed: type => ({
    placedBuildings: [building(type, { hp: 0 })],
    selectedBuildingId: 1,
  }),
  upgraded: type => ({
    placedBuildings: [building(type, { upgraded: true })],
  }),
  'upgraded and damaged, units selected': type => ({
    placedBuildings: [building(type, { upgraded: true, hp: 25 })],
    anySelected: true,
  }),
  constructing: type => ({
    placedBuildings: [
      building(type, { constructing: true, constructedAt: NOW - 1500 }),
    ],
  }),
};

describe('BuildingsLayer golden master', () => {
  it('exports the same names', () => {
    expect(Object.keys(layerModule).sort()).toMatchSnapshot();
  });

  for (const [name, scenario] of Object.entries(SCENARIOS))
    it.each(TYPES)(`${name}: %s`, type => {
      snapshotLayer(scenario(type));
    });

  it.each([
    ['no timestamp', {}, []],
    ['finished', { constructedAt: NOW - CONSTRUCTION_MS * 2 }, []],
    [
      'assisted',
      { constructedAt: NOW - 2000 },
      [
        worker(1, { assistBuildId: 1 }),
        worker(2, { assistBuildId: 1 }),
        worker(3, { assistBuildId: 1, hp: 0 }),
        worker(4, { assistBuildId: 2 }),
      ],
    ],
    ['damaged', { constructedAt: NOW - 100, hp: 10 }, []],
  ] as const)('construction: %s', (_name, extra, workers) => {
    for (const anySelected of [false, true])
      snapshotLayer({
        placedBuildings: [
          building('barracks', { constructing: true, ...extra }),
        ],
        workers: [...workers],
        anySelected,
      });
  });

  it.each([
    [50, 20],
    [49, 20],
    [50, 19],
    [0, 0],
  ])('wall upgrade with %i gold and %i stone', (gold, stone) => {
    for (const hp of [100, 70])
      for (const anySelected of [false, true])
        snapshotLayer({
          placedBuildings: [building('wall', { hp })],
          resources: { gold, lumber: 0, stone, food: 0, foodCap: 0 },
          anySelected,
        });
  });

  it.each([0, 1, 2, 3])('watchtower with %i garrisoned', count => {
    for (const hp of [100, 80])
      for (const anySelected of [false, true])
        snapshotLayer({
          placedBuildings: [building('watchtower', { hp })],
          towerGarrison: {
            1: Array.from({ length: count }, (_, i) => worker(10 + i)),
          },
          anySelected,
        });
  });

  it.each([
    ['never triggered', 0],
    ['just triggered', NOW - 10],
    ['almost rearmed', NOW - 29999],
    ['rearmed', NOW - 30000],
  ])('spike trap: %s', (_name, at) => {
    snapshotLayer({
      placedBuildings: [building('spikeTrap')],
      trapTriggeredRef: { current: at ? { 1: at } : {} },
    });
  });

  it.each([100, 51, 50, 26, 25, 24, 1])('HP thresholds at %i', hp => {
    snapshotLayer({ placedBuildings: [building('farmhouse', { hp })] });
  });

  it('renders a whole town in order', () => {
    snapshotLayer({
      placedBuildings: TYPES.map((type, i) =>
        building(type, {
          id: i + 1,
          x: i,
          y: i % 5,
          hp: [100, 60, 20, 0][i % 4]!,
          constructing: i % 7 === 6,
          constructedAt: NOW - 3000,
        })
      ),
      selectedBuildingId: 2,
      anySelected: true,
    });
  });

  it('renders nothing without buildings', () => {
    snapshotLayer({});
  });

  it('keeps the same DOM nodes across equal and changed rerenders', () => {
    withEnv(() => {
      const world = createWorld();
      const buildings = TYPES.map((type, i) =>
        building(type, { id: i + 1, x: i, constructing: true })
      );
      const first = world.props({ placedBuildings: buildings });
      const view = render(tree(first, world));
      const root = view.container;
      const steps: [string, () => Props][] = [
        ['equal', () => first],
        [
          'construction finished',
          () => ({
            ...first,
            placedBuildings: buildings.map(b => ({
              ...b,
              constructing: false,
            })),
          }),
        ],
        [
          'damaged and selected',
          () => ({
            ...first,
            selectedBuildingId: 3,
            anySelected: true,
            placedBuildings: buildings.map(b => ({
              ...b,
              constructing: false,
              hp: 10,
              upgraded: true,
            })),
          }),
        ],
        [
          'reordered and removed',
          () => ({
            ...first,
            placedBuildings: buildings
              .map(b => ({ ...b, constructing: false }))
              .reverse()
              .slice(3),
          }),
        ],
        [
          'types swapped under the same ids',
          () => ({
            ...first,
            placedBuildings: buildings.map((b, i) => ({
              ...b,
              type: TYPES[(i + 1) % TYPES.length]!,
              constructing: false,
              hp: 50,
            })),
          }),
        ],
      ];
      for (const [name, next] of steps) {
        markNodes(root);
        view.rerender(tree(next(), world));
        expect(nodeReuse(root)).toMatchSnapshot(name);
      }
    });
  });

  it('selects through the setters of the latest rerender', () => {
    withEnv(() => {
      const before = createWorld();
      const after = createWorld();
      const base = before.props({ placedBuildings: [building('farmhouse')] });
      const view = render(tree(base, before));
      const replaced = after.props({
        placedBuildings: [building('market')],
        workers: [worker(5, { selected: true }), worker(6, { selected: true })],
      });
      view.rerender(tree(replaced, after));
      before.log.length = 0;
      after.log.length = 0;
      const targets = view.container.querySelectorAll(
        'polygon[fill="transparent"]'
      );
      expect(targets).toHaveLength(1);
      fireEvent.click(targets[0]!);
      expect(before.log).toEqual([]);
      expect(after.log).toMatchSnapshot();
      expect(encode(after.workers.map(w => w.selected))).toBe('"00"');
    });
  });

  it('reads the clock once per effect', () => {
    const reads = (extra: Partial<Props>) =>
      withEnv(() => {
        const spy = vi.spyOn(Date, 'now');
        try {
          const world = createWorld();
          render(tree(world.props(extra), world)).unmount();
          return spy.mock.calls.length;
        } finally {
          spy.mockRestore();
        }
      });
    const wall = (id: number) => building('wall', { id, hp: 10 });
    expect({
      construction: reads({
        placedBuildings: [building('barracks', { id: 1, constructing: true })],
      }),
      trap: reads({
        placedBuildings: [building('spikeTrap', { id: 2 })],
        trapTriggeredRef: { current: { 2: NOW - 5 } },
      }),
      oneFire: reads({ placedBuildings: [wall(3)] }),
      twoFires: reads({ placedBuildings: [wall(3), wall(4)] }),
    }).toMatchSnapshot();
  });
});
