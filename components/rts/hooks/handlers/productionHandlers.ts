// Farmhouse, building and training actions, worker commands and research.

import type { BuildingType, FarmhouseAction, Upgrades } from '../../game/types';
import {
  BARN_POS,
  BLACKSMITH_IRON_HIDE_COSTS,
  BLACKSMITH_STEEL_EDGE_COSTS,
  BUILDING_COSTS,
  BUILDING_REQUIRES,
  FOOD_CAP_BASE,
  FOOD_CAP_PER_LEVEL,
  GUARD_TOWER_COST,
  TRAIN_CATAPULT_COST,
  TRAIN_CAVALRY_COST,
  TRAIN_FARMER_COST,
  TRAIN_HERO_COST,
  TRAIN_QUEUE_MAX,
  TRAIN_SWORDSMAN_COST,
  TRAIN_TREBUCHET_COST,
  UPGRADE_COSTS,
  UPGRADE_MAX,
  VETERAN_TRAINING_COST,
  WAR_DRUMS_COST,
} from '../../game/constants';
import { aStar } from '../../game/pathfinding';
import { INITIAL_TILES } from '../../game/map';
import { makeUnit, nextUnitId } from '../../game/units';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function createProductionHandlers(
  ctx: RTSGameContext,
  ui: RTSHandlerContext
) {
  const {
    addFloatingText,
    farmhouse,
    gatherTimeoutsRef,
    attackTimeoutsRef,
    placedBuildings,
    setPlacedBuildings,
    setResources,
    setWorkers,
    garrisonedRef,
    towerGarrisonRef,
  } = ctx;
  const {
    setBuildMode,
    resources,
    setFarmhouse,
    heroRecruited,
    setHeroRecruited,
    guardTowerResearched,
    setGuardTowerResearched,
    barracksTech,
    setBarracksTech,
    blacksmithUpgrades,
    setBlacksmithUpgrades,
    trainingQueue,
    rallyPoint,
    upgrades,
    setUpgrades,
    setPatrolMode,
  } = ui;

  // Local constants mirrored from RTSMap (no state deps — could be top-level but
  // kept here so they live alongside their only consumer, handleFarmhouseAction).
  const farmhouseUpgradeCosts = [
    { gold: 50, lumber: 50 },
    { gold: 100, lumber: 100 },
    { gold: 200, lumber: 200 },
  ];
  const maxFarmhouseLevel = farmhouseUpgradeCosts.length - 1;

  const handleFarmhouseAction = (action: FarmhouseAction) => {
    if (action === 'build' || action === 'upgrade') {
      const level = farmhouse.built ? farmhouse.level : 0;
      const cost = farmhouseUpgradeCosts[level];
      if (!cost || (farmhouse.built && farmhouse.level >= maxFarmhouseLevel))
        return;
      if (resources.gold < cost.gold || resources.lumber < cost.lumber) return;
      setResources(r => ({
        ...r,
        gold: r.gold - cost.gold,
        lumber: r.lumber - cost.lumber,
      }));
      setFarmhouse(fh =>
        fh.built
          ? { built: true, level: fh.level + 1 }
          : { built: true, level: 1 }
      );
      setResources(r => ({
        ...r,
        foodCap: FOOD_CAP_BASE + (farmhouse.level + 1) * FOOD_CAP_PER_LEVEL,
      }));
    } else if (action === 'train') {
      if (
        resources.gold < TRAIN_FARMER_COST ||
        resources.food >= resources.foodCap
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - TRAIN_FARMER_COST,
        food: r.food + 1,
      }));
      setWorkers(ws => {
        const newId = nextUnitId(
          ws,
          garrisonedRef.current,
          towerGarrisonRef.current
        );
        const rp = rallyPoint;
        if (rp) {
          const path = aStar(INITIAL_TILES, BARN_POS, rp);
          return [
            ...ws,
            {
              ...makeUnit(newId, BARN_POS.x, BARN_POS.y, 'farmer'),
              movingTo: path[0] ?? rp,
              path: path.slice(1),
              state: 'moving' as const,
            },
          ];
        }
        return [...ws, makeUnit(newId, BARN_POS.x, BARN_POS.y, 'farmer')];
      });
    } else if (action === 'recruitHero') {
      if (
        heroRecruited ||
        resources.gold < TRAIN_HERO_COST ||
        resources.food >= resources.foodCap
      )
        return;
      setHeroRecruited(true);
      setResources(r => ({
        ...r,
        gold: r.gold - TRAIN_HERO_COST,
        food: r.food + 1,
      }));
      setWorkers(ws => {
        const newId = nextUnitId(
          ws,
          garrisonedRef.current,
          towerGarrisonRef.current
        );
        const hero = makeUnit(newId, BARN_POS.x, BARN_POS.y, 'hero');
        const rp = rallyPoint;
        if (rp) {
          const path = aStar(INITIAL_TILES, BARN_POS, rp);
          return [
            ...ws,
            {
              ...hero,
              movingTo: path[0] ?? rp,
              path: path.slice(1),
              state: 'moving',
            },
          ];
        }
        return [...ws, hero];
      });
    } else if (action === 'trainSwordsman') {
      if (
        resources.gold < TRAIN_SWORDSMAN_COST ||
        resources.food >= resources.foodCap ||
        trainingQueue.length >= TRAIN_QUEUE_MAX
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - TRAIN_SWORDSMAN_COST,
        food: r.food + 1,
      }));
      ctx.setTrainingQueue(q => [...q, { type: 'swordsman' }]);
    } else if (action === 'trainCavalry') {
      if (
        resources.gold < TRAIN_CAVALRY_COST ||
        resources.food >= resources.foodCap ||
        trainingQueue.length >= TRAIN_QUEUE_MAX
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - TRAIN_CAVALRY_COST,
        food: r.food + 1,
      }));
      ctx.setTrainingQueue(q => [...q, { type: 'cavalry' }]);
    } else if (action === 'trainCatapult') {
      if (
        resources.gold < TRAIN_CATAPULT_COST.gold ||
        resources.lumber < TRAIN_CATAPULT_COST.lumber ||
        resources.food >= resources.foodCap
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - TRAIN_CATAPULT_COST.gold,
        lumber: r.lumber - TRAIN_CATAPULT_COST.lumber,
        food: r.food + 1,
      }));
      setWorkers(ws => {
        const newId = nextUnitId(
          ws,
          garrisonedRef.current,
          towerGarrisonRef.current
        );
        const rp = rallyPoint;
        if (rp) {
          const path = aStar(INITIAL_TILES, BARN_POS, rp);
          return [
            ...ws,
            {
              ...makeUnit(newId, BARN_POS.x, BARN_POS.y, 'catapult'),
              movingTo: path[0] ?? rp,
              path: path.slice(1),
              state: 'moving' as const,
            },
          ];
        }
        return [...ws, makeUnit(newId, BARN_POS.x, BARN_POS.y, 'catapult')];
      });
    } else if (action === 'trainTrebuchet') {
      if (
        resources.gold < TRAIN_TREBUCHET_COST.gold ||
        resources.lumber < TRAIN_TREBUCHET_COST.lumber ||
        resources.stone < TRAIN_TREBUCHET_COST.stone ||
        resources.food >= resources.foodCap
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - TRAIN_TREBUCHET_COST.gold,
        lumber: r.lumber - TRAIN_TREBUCHET_COST.lumber,
        stone: r.stone - TRAIN_TREBUCHET_COST.stone,
        food: r.food + 1,
      }));
      setWorkers(ws => {
        const newId = nextUnitId(
          ws,
          garrisonedRef.current,
          towerGarrisonRef.current
        );
        const rp = rallyPoint;
        if (rp) {
          const path = aStar(INITIAL_TILES, BARN_POS, rp);
          return [
            ...ws,
            {
              ...makeUnit(newId, BARN_POS.x, BARN_POS.y, 'trebuchet'),
              movingTo: path[0] ?? rp,
              path: path.slice(1),
              state: 'moving' as const,
            },
          ];
        }
        return [...ws, makeUnit(newId, BARN_POS.x, BARN_POS.y, 'trebuchet')];
      });
    } else if (action === 'trade:lumberToGold') {
      if (resources.lumber < 50) return;
      setResources(r => ({ ...r, lumber: r.lumber - 50, gold: r.gold + 30 }));
      addFloatingText(BARN_POS.x, BARN_POS.y, '+30🪙', '#fbbf24');
    } else if (action === 'trade:stoneToGold') {
      if (resources.stone < 30) return;
      setResources(r => ({ ...r, stone: r.stone - 30, gold: r.gold + 20 }));
      addFloatingText(BARN_POS.x, BARN_POS.y, '+20🪙', '#fbbf24');
    } else if (action === 'trade:stoneToLumber') {
      if (resources.stone < 40) return;
      setResources(r => ({
        ...r,
        stone: r.stone - 40,
        lumber: r.lumber + 25,
      }));
      addFloatingText(BARN_POS.x, BARN_POS.y, '+25🌲', '#4ade80');
    } else if (action === 'blacksmith:steelEdge') {
      const level = blacksmithUpgrades.steelEdge;
      const cost = BLACKSMITH_STEEL_EDGE_COSTS[level];
      if (!cost) return;
      if (resources.gold < cost.gold || resources.stone < cost.stone) return;
      setResources(r => ({
        ...r,
        gold: r.gold - cost.gold,
        stone: r.stone - cost.stone,
      }));
      setBlacksmithUpgrades(u => ({ ...u, steelEdge: u.steelEdge + 1 }));
      addFloatingText(
        BARN_POS.x,
        BARN_POS.y,
        `⚔️ Steel Edge ${level + 1}!`,
        '#f59e0b'
      );
    } else if (action === 'blacksmith:ironHide') {
      const level = blacksmithUpgrades.ironHide;
      const cost = BLACKSMITH_IRON_HIDE_COSTS[level];
      if (!cost) return;
      if (resources.gold < cost.gold || resources.lumber < cost.lumber) return;
      setResources(r => ({
        ...r,
        gold: r.gold - cost.gold,
        lumber: r.lumber - cost.lumber,
      }));
      setBlacksmithUpgrades(u => ({ ...u, ironHide: u.ironHide + 1 }));
      addFloatingText(
        BARN_POS.x,
        BARN_POS.y,
        `🛡️ Iron Hide ${level + 1}!`,
        '#38bdf8'
      );
    } else if (action === 'guardTower') {
      if (
        guardTowerResearched ||
        resources.gold < GUARD_TOWER_COST.gold ||
        resources.stone < GUARD_TOWER_COST.stone
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - GUARD_TOWER_COST.gold,
        stone: r.stone - GUARD_TOWER_COST.stone,
      }));
      setGuardTowerResearched(true);
      addFloatingText(BARN_POS.x, BARN_POS.y, '🏰 Guard Tower!', '#22d3ee');
    } else if (action === 'barracks:veteranTraining') {
      if (
        barracksTech.veteranTraining ||
        resources.gold < VETERAN_TRAINING_COST.gold ||
        resources.lumber < VETERAN_TRAINING_COST.lumber
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - VETERAN_TRAINING_COST.gold,
        lumber: r.lumber - VETERAN_TRAINING_COST.lumber,
      }));
      setBarracksTech(t => ({ ...t, veteranTraining: true }));
      // Apply +20 maxHp to all existing combat units
      setWorkers(ws =>
        ws.map(w =>
          w.unitType === 'swordsman' ||
          w.unitType === 'cavalry' ||
          w.unitType === 'hero'
            ? { ...w, maxHp: w.maxHp + 20, hp: w.hp + 20 }
            : w
        )
      );
      addFloatingText(
        BARN_POS.x,
        BARN_POS.y,
        '🛡️ Veteran Training!',
        '#f87171'
      );
    } else if (action === 'barracks:warDrums') {
      if (
        barracksTech.warDrums ||
        resources.gold < WAR_DRUMS_COST.gold ||
        resources.lumber < WAR_DRUMS_COST.lumber
      )
        return;
      setResources(r => ({
        ...r,
        gold: r.gold - WAR_DRUMS_COST.gold,
        lumber: r.lumber - WAR_DRUMS_COST.lumber,
      }));
      setBarracksTech(t => ({ ...t, warDrums: true }));
      addFloatingText(BARN_POS.x, BARN_POS.y, '🥁 War Drums!', '#fb923c');
    } else if (action.startsWith('upgradeWall:')) {
      const bid = parseInt(action.split(':')[1] ?? '0');
      const wall = placedBuildings.find(
        b => b.id === bid && b.type === 'wall' && !b.upgraded
      );
      if (!wall || resources.gold < 50 || resources.stone < 20) return;
      setResources(r => ({ ...r, gold: r.gold - 50, stone: r.stone - 20 }));
      setPlacedBuildings(bs =>
        bs.map(b =>
          b.id === bid
            ? {
                ...b,
                upgraded: true,
                maxHp: 350,
                hp: Math.min(b.hp + 230, 350),
              }
            : b
        )
      );
      addFloatingText(wall.x, wall.y, '🪨 Stone Wall!', '#94a3b8');
    } else if (action.startsWith('build:')) {
      const btype = action.split(':')[1] as BuildingType;
      if (BUILDING_COSTS[btype]) {
        const req = BUILDING_REQUIRES[btype];
        const prereqMet =
          !req ||
          (req === 'farmhouse'
            ? farmhouse.built
            : placedBuildings.some(b => b.type === req && !b.constructing));
        if (prereqMet) setBuildMode(btype);
      }
    }
  };

  const handleWorkerCommand = (cmd: 'stop' | 'gather' | 'attack') => {
    if (cmd === 'stop') {
      Object.values(gatherTimeoutsRef.current).forEach(clearTimeout);
      Object.values(attackTimeoutsRef.current).forEach(clearTimeout);
      gatherTimeoutsRef.current = {};
      attackTimeoutsRef.current = {};
      setPatrolMode(false);
      setWorkers(ws =>
        ws.map(w =>
          w.selected
            ? {
                ...w,
                movingTo: null,
                path: [],
                gathering: null,
                attacking: null,
                repairing: null,
                attackMove: false,
                attackMoveTarget: null,
                patrol: null,
                holdPosition: false,
                waypoints: [],
                state: 'idle',
              }
            : w
        )
      );
    }
  };

  const handleResearch = (type: keyof Upgrades) => {
    const currentLevel = upgrades[type];
    if (currentLevel >= UPGRADE_MAX) return;
    const cost = UPGRADE_COSTS[type][currentLevel];
    if (!cost) return;
    if (
      resources.gold < cost.gold ||
      resources.lumber < cost.lumber ||
      resources.stone < cost.stone
    )
      return;
    setResources(r => ({
      ...r,
      gold: r.gold - cost.gold,
      lumber: r.lumber - cost.lumber,
      stone: r.stone - cost.stone,
    }));
    setUpgrades(u => ({ ...u, [type]: u[type] + 1 }));
    if (type === 'ironWill') {
      const hpBonus = 25;
      setWorkers(ws =>
        ws.map(w => ({
          ...w,
          maxHp: w.maxHp + hpBonus,
          hp: Math.min(w.hp + hpBonus, w.maxHp + hpBonus),
        }))
      );
    }
  };

  return { handleFarmhouseAction, handleWorkerCommand, handleResearch };
}
