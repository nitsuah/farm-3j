import React from 'react';

import { BuildMenu } from '../BuildMenu';
import type { RTSUIProps } from '../rtsUiTypes';

// The barn build menu.
export const BarnCommands: React.FC<RTSUIProps> = ({
  farmhouse,
  farmhouseUpgradeCosts,
  resources,
  buildingCosts,
  onFarmhouseAction,
  upgrades,
  onResearch,
  hasBarracks,
  hasStable,
  hasSiegeWorkshop,
  hasMarket,
  hasBlacksmith,
  hasWatchtower,
  guardTowerResearched,
  onGuardTower,
  trainingQueue,
  trainingProgress,
  towerGarrison,
  onTowerDeploy,
  placedBuildings,
  heroReviveCountdown,
  heroReviveCost,
  onInstantRevive,
  heroRecruited,
  onRecruitHero,
  garrisonedCount,
  onUngarrison,
  blacksmithUpgrades,
  onBlacksmithUpgrade,
  barracksTech,
  onBarracksTech,
}) => (
  <div className="flex flex-col gap-1">
    <BuildMenu
      farmhouse={farmhouse}
      farmhouseUpgradeCosts={farmhouseUpgradeCosts}
      resources={resources}
      buildingCosts={buildingCosts}
      onFarmhouseAction={onFarmhouseAction}
      upgrades={upgrades}
      onResearch={onResearch}
      hasBarracks={hasBarracks}
      hasStable={hasStable}
      hasSiegeWorkshop={hasSiegeWorkshop}
      hasMarket={hasMarket}
      hasBlacksmith={hasBlacksmith}
      hasWatchtower={hasWatchtower}
      guardTowerResearched={guardTowerResearched}
      onGuardTower={onGuardTower}
      trainingQueue={trainingQueue}
      trainingProgress={trainingProgress}
      towerGarrison={towerGarrison}
      onTowerDeploy={onTowerDeploy}
      placedBuildings={placedBuildings}
      heroReviveCountdown={heroReviveCountdown}
      heroReviveCost={heroReviveCost}
      onInstantRevive={onInstantRevive}
      heroRecruited={heroRecruited}
      onRecruitHero={onRecruitHero}
      garrisonedCount={garrisonedCount}
      onUngarrison={onUngarrison}
      blacksmithUpgrades={blacksmithUpgrades}
      onBlacksmithUpgrade={onBlacksmithUpgrade}
      barracksTech={barracksTech}
      onBarracksTech={onBarracksTech}
    />
  </div>
);
