import React from 'react';

import {
  BUILDING_COSTS,
  ENEMY_BARN_MAX_HP,
  GARRISON_CAP,
  GRID_SIZE,
  PLAYER_BARN_MAX_HP,
  TILE_SIZE,
} from '../game/constants';
import { tileToSvg } from '../game/map';
import { hasBuildingType } from '../game/mapSelectors';
import type { BuildingType, WorkerState } from '../game/types';
import type { useIncomeRate } from '../hooks/useIncomeRate';
import type { useMinimapData } from '../hooks/useMinimapData';
import {
  type FormationMode,
  SHOP_ITEMS,
  type useRTSHandlers,
} from '../hooks/useRTSHandlers';
import type { RTSGameStateReturn } from '../hooks/useRTSGameState';
import { RTSUI } from '../RTSUI';

interface CommandBarProps {
  gameState: RTSGameStateReturn;
  handlers: ReturnType<typeof useRTSHandlers>;
  selectedType: 'worker' | 'farmhouse' | 'building' | null;
  selectedWorkers: WorkerState[];
  selectedBuildingId: number | null;
  selectedAnimalHunger: number | null;
  buildMode: BuildingType | null;
  patrolMode: boolean;
  setPatrolMode: React.Dispatch<React.SetStateAction<boolean>>;
  setCamera: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  formationMode: FormationMode;
  setFormationMode: React.Dispatch<React.SetStateAction<FormationMode>>;
  underAttack: boolean;
  incomeRate: ReturnType<typeof useIncomeRate>;
  minimapData: ReturnType<typeof useMinimapData>;
  onInstantRevive: () => void;
}

// Binds game state and handlers to the RTSUI command bar.
export const CommandBar: React.FC<CommandBarProps> = ({
  gameState,
  handlers,
  selectedType,
  selectedWorkers,
  selectedBuildingId,
  selectedAnimalHunger,
  buildMode,
  patrolMode,
  setPatrolMode,
  setCamera,
  formationMode,
  setFormationMode,
  underAttack,
  incomeRate,
  minimapData,
  onInstantRevive,
}) => {
  const {
    farmhouse,
    resources,
    placedBuildings,
    setWorkers,
    upgrades,
    stance,
    setStance,
    garrisoned,
    heroRecruited,
    heroReviveCountdown,
    wave,
    heroAbilityCooldown,
    heroShoutCooldown,
    battleShoutUntil,
    harvestBoonCooldown,
    harvestBoonActive,
    blacksmithUpgrades,
    guardTowerResearched,
    trainingQueue,
    trainingProgress,
    towerGarrison,
    enemyBarnHp,
    playerBarnHp,
    barracksTech,
    earthquakeCooldown,
    heroItems,
  } = gameState;
  const farmhouseUpgradeCosts = [
    { gold: 50, lumber: 50 },
    { gold: 100, lumber: 100 },
    { gold: 200, lumber: 200 },
  ];
  const farmhouseStorage = [
    { gold: 100, lumber: 100 },
    { gold: 200, lumber: 200 },
    { gold: 400, lumber: 400 },
  ];

  return (
    <RTSUI
      selectedType={selectedType}
      selectedAnimalHunger={selectedAnimalHunger}
      selectedWorkers={selectedWorkers}
      farmhouse={farmhouse}
      farmhouseUpgradeCosts={farmhouseUpgradeCosts}
      farmhouseStorage={farmhouseStorage}
      resources={resources}
      placedBuildings={placedBuildings}
      buildingCosts={BUILDING_COSTS}
      onFarmhouseAction={handlers.handleFarmhouseAction}
      onWorkerCommand={handlers.handleWorkerCommand}
      patrolMode={patrolMode}
      onPatrolCommand={() => setPatrolMode(m => !m)}
      onHoldPosition={() =>
        setWorkers(ws =>
          ws.map(w =>
            w.selected
              ? {
                  ...w,
                  holdPosition: true,
                  movingTo: null,
                  path: [],
                  patrol: null,
                  attackMove: false,
                  attackMoveTarget: null,
                  waypoints: [],
                  state: 'idle',
                }
              : w
          )
        )
      }
      buildMode={buildMode}
      upgrades={upgrades}
      onResearch={handlers.handleResearch}
      stance={stance}
      onToggleStance={() =>
        setStance(s => (s === 'aggressive' ? 'passive' : 'aggressive'))
      }
      hasBarracks={hasBuildingType(placedBuildings, 'barracks')}
      garrisonedCount={garrisoned.length}
      garrisonCap={GARRISON_CAP}
      onGarrison={handlers.handleGarrison}
      onUngarrison={handlers.handleUngarrison}
      heroRecruited={heroRecruited}
      heroReviveCountdown={heroReviveCountdown}
      heroReviveCost={Math.min(200, 80 + wave * 5)}
      onInstantRevive={onInstantRevive}
      heroAbilityCooldown={heroAbilityCooldown}
      onHeroAbility={handlers.handleHeroAbility}
      heroShoutCooldown={heroShoutCooldown}
      battleShoutActive={battleShoutUntil > Date.now()}
      onBattleShout={handlers.handleBattleShout}
      harvestBoonCooldown={harvestBoonCooldown}
      harvestBoonActive={harvestBoonActive}
      onHarvestBoon={handlers.handleHarvestBoon}
      onRecruitHero={() => handlers.handleFarmhouseAction('recruitHero')}
      hasSiegeWorkshop={hasBuildingType(placedBuildings, 'siegeWorkshop')}
      hasMarket={hasBuildingType(placedBuildings, 'market')}
      hasBlacksmith={hasBuildingType(placedBuildings, 'blacksmith')}
      blacksmithUpgrades={blacksmithUpgrades}
      onBlacksmithUpgrade={type =>
        handlers.handleFarmhouseAction(`blacksmith:${type}`)
      }
      hasStable={hasBuildingType(placedBuildings, 'stable')}
      hasWatchtower={hasBuildingType(placedBuildings, 'watchtower')}
      guardTowerResearched={guardTowerResearched}
      onGuardTower={() => handlers.handleFarmhouseAction('guardTower')}
      trainingQueue={trainingQueue}
      trainingProgress={trainingProgress}
      towerGarrison={towerGarrison}
      onTowerGarrison={handlers.handleTowerGarrison}
      onTowerDeploy={handlers.handleTowerDeploy}
      selectedBuilding={
        placedBuildings.find(b => b.id === selectedBuildingId) ?? null
      }
      onSwordsmanCharge={handlers.handleSwordsmanCharge}
      onCavalrySprint={handlers.handleCavalrySprint}
      onMinimapClick={(tx, ty) => {
        const { isoX, isoY } = tileToSvg(tx, ty);
        const bounds = {
          minX: -((GRID_SIZE * TILE_SIZE) / 2),
          maxX: (GRID_SIZE * TILE_SIZE) / 2,
          minY: -100,
          maxY: (GRID_SIZE * TILE_SIZE) / 2,
        };
        setCamera({
          x: Math.max(bounds.minX, Math.min(bounds.maxX, -isoX + 400)),
          y: Math.max(bounds.minY, Math.min(bounds.maxY, -isoY + 200)),
        });
      }}
      minimapData={minimapData}
      enemyBarnHp={enemyBarnHp}
      enemyBarnMaxHp={ENEMY_BARN_MAX_HP}
      playerBarnHp={playerBarnHp}
      playerBarnMaxHp={PLAYER_BARN_MAX_HP}
      underAttack={underAttack}
      incomeRate={incomeRate}
      barracksTech={barracksTech}
      onBarracksTech={type =>
        handlers.handleFarmhouseAction(`barracks:${type}`)
      }
      earthquakeCooldown={earthquakeCooldown}
      onEarthquake={handlers.handleEarthquake}
      heroItems={heroItems}
      onDropItem={handlers.handleDropItem}
      onUsePotion={handlers.handleUsePotion}
      shopItems={SHOP_ITEMS}
      onBuyItem={handlers.handleBuyItem}
      formationMode={formationMode}
      onCycleFormation={() =>
        setFormationMode(m => {
          const order: FormationMode[] = ['cluster', 'line', 'wedge', 'box'];
          return order[(order.indexOf(m) + 1) % order.length]!;
        })
      }
    />
  );
};
