// Every handler returned by useRTSHandlers, invoked with representative args.

import type React from 'react';

import { BUILDING_COSTS, GRID_SIZE } from '../../../game/constants';
import type { FarmhouseAction, HeroItemId } from '../../../game/types';
import type { Handlers } from './useRTSHandlersHarness';

export interface Call {
  name: string;
  run: (h: Handlers, log: string[]) => void;
}

const mouse = (log: string[], x = 0, y = 0, button = 0) =>
  ({
    button,
    clientX: x,
    clientY: y,
    preventDefault: () => log.push('preventDefault'),
    stopPropagation: () => log.push('stopPropagation'),
  }) as unknown as React.MouseEvent<SVGSVGElement>;

const calls: Call[] = [];
const add = (name: string, run: Call['run']) => calls.push({ name, run });

add('clientToSvg', (h, log) =>
  log.push(JSON.stringify(h.clientToSvg(100, 50)))
);
add('isTileOccupied grid', (h, log) => {
  let rows = '';
  for (let x = -1; x <= GRID_SIZE; x++) {
    for (let y = -1; y <= GRID_SIZE; y++)
      rows += h.isTileOccupied(x, y) ? '1' : '0';
    rows += ',';
  }
  log.push(rows);
});

add('commandMove pure', h => h.commandMove(10, 14));
add('commandMove into water', h => h.commandMove(1, 7));
add('commandMove at edge', h => h.commandMove(24, 0));
add('commandMove gather', h => h.commandMove(3, 8, { type: 'tree', idx: 0 }));
add('commandMove attack', h =>
  h.commandMove(9, 9, null, { targetType: 'grunt', gruntId: 1 })
);
add('commandQueueMove', h => {
  h.commandQueueMove(10, 14);
  h.commandQueueMove(1, 7);
});

for (const button of [0, 2])
  add(`mouse down button ${button}`, (h, log) =>
    h.handleSvgMouseDown(mouse(log, 40, 60, button))
  );
add('mouse move', (h, log) => h.handleSvgMouseMove(mouse(log, 700, 300)));
add('mouse down then move then up', (h, log) => {
  h.handleSvgMouseDown(mouse(log, 0, 0));
  h.handleSvgMouseMove(mouse(log, 900, 600));
  h.handleSvgMouseUp(mouse(log, 900, 600));
});
for (const [x, y, button] of [
  [800, 400, 0],
  [700, 250, 0],
  [820, 330, 2],
  [-5000, -5000, 0],
  [2000, 1500, 0],
  [3, -1, 0],
] as const)
  add(`mouse up ${x},${y} b${button}`, (h, log) =>
    h.handleSvgMouseUp(mouse(log, x, y, button))
  );

for (const id of [1, 2, 9]) {
  add(`tower garrison ${id}`, h => h.handleTowerGarrison(id, 4, 12));
  add(`tower deploy ${id}`, h => h.handleTowerDeploy(id, 4, 12));
}
add('garrison', h => h.handleGarrison());
add('ungarrison', h => h.handleUngarrison());
add('hero ability', h => h.handleHeroAbility());
add('battle shout', h => h.handleBattleShout());
add('harvest boon', h => h.handleHarvestBoon());
add('earthquake', h => h.handleEarthquake());
add('swordsman charge', h => h.handleSwordsmanCharge());
add('cavalry sprint', h => h.handleCavalrySprint());

for (const item of [
  'boots_speed',
  'battle_sword',
  'shield_pendant',
  'healing_potion',
  'tome_xp',
] as HeroItemId[]) {
  add(`buy ${item}`, h => h.handleBuyItem(item, 75));
  add(`buy ${item} unaffordable`, h => h.handleBuyItem(item, 1_000_000));
}
for (const slot of [1, 2, 9])
  add(`drop item ${slot}`, h => h.handleDropItem(slot));
add('use potion', h => h.handleUsePotion());

const actions: FarmhouseAction[] = [
  'build',
  'upgrade',
  'train',
  'recruitHero',
  'trainSwordsman',
  'trainCavalry',
  'trainCatapult',
  'trainTrebuchet',
  'trade:lumberToGold',
  'trade:stoneToGold',
  'trade:stoneToLumber',
  'blacksmith:steelEdge',
  'blacksmith:ironHide',
  'guardTower',
  'barracks:veteranTraining',
  'barracks:warDrums',
  'upgradeWall:1',
  'upgradeWall:2',
  'upgradeWall:99',
  ...(Object.keys(BUILDING_COSTS) as (keyof typeof BUILDING_COSTS)[]).map(
    b => `build:${b}` as const
  ),
  'build:nonsense' as FarmhouseAction,
];
for (const action of actions)
  add(`farmhouse ${action}`, h => h.handleFarmhouseAction(action));

add('worker command stop', h => h.handleWorkerCommand('stop'));
add('worker command gather', h => h.handleWorkerCommand('gather'));
for (const type of ['sharperTools', 'swiftHarvest', 'ironWill'] as const)
  add(`research ${type}`, h => h.handleResearch(type));

for (const id of [1, 3, 99])
  add(`assist construction ${id}`, (h, log) =>
    h.handleAssistConstruction(id, 4, 12, mouse(log))
  );
add('repair building', (h, log) => h.handleRepairBuilding(2, 9, 4, mouse(log)));

add('attack enemy barn', (h, log) => h.handleAttackEnemyBarn(mouse(log)));
add('attack enemy tower', (h, log) => {
  h.handleAttackEnemyTower(3, 18, 18, mouse(log));
  h.handleAttackEnemyTower(4, 0, 5, mouse(log));
});
add('attack enemy wall', (h, log) =>
  h.handleAttackEnemyWall(5, 17, 12, mouse(log))
);
const unitAttacks = [
  'handleAttackGrunt',
  'handleAttackSiege',
  'handleAttackShaman',
  'handleAttackNecromancer',
  'handleAttackWitchDoctor',
  'handleAttackWarchief',
  'handleAttackWarlord',
  'handleAttackLurker',
  'handleAttackTroll',
  'handleAttackSapper',
  'handleAttackCreep',
] as const;
for (const key of unitAttacks) {
  add(key, (h, log) => h[key](1, mouse(log)));
  add(`${key} second target`, (h, log) => h[key](2, mouse(log)));
  add(`${key} missing target`, (h, log) => h[key](77, mouse(log)));
}

export const CALLS = calls;
