'use client';
// Player input handlers, composed from the per-domain modules in ./handlers/.
// The call order below fixes the React hook order.

import type { RTSGameContext } from './context';
import { FORMATION_OFFSETS_BY_MODE, type FormationMode } from './formations';
import { createProductionHandlers } from './handlers/productionHandlers';
import type { RTSHandlerContext } from './handlers/types';
import { useAttackCommands } from './handlers/useAttackCommands';
import { useBuildingInteractions } from './handlers/useBuildingInteractions';
import { useBuildingPlacement } from './handlers/useBuildingPlacement';
import { useGarrisonHandlers } from './handlers/useGarrisonHandlers';
import { useHeroAbilityHandlers } from './handlers/useHeroAbilityHandlers';
import { useMapHelpers } from './handlers/useMapHelpers';
import { useMoveCommands } from './handlers/useMoveCommands';
import { useShopHandlers } from './handlers/useShopHandlers';
import { useUnitAbilityHandlers } from './handlers/useUnitAbilityHandlers';

export { FORMATION_OFFSETS_BY_MODE };
export type { FormationMode };
// Re-exported so existing import paths keep working.
export { SHOP_ITEMS } from './handlers/shopItems';
export type { RTSHandlerContext };

export function useRTSHandlers(ctx: RTSGameContext, ui: RTSHandlerContext) {
  // Derived
  const anySelected = ctx.workers.some(w => w.selected);

  const { isTileOccupied, clientToSvg } = useMapHelpers(ctx, ui);
  const {
    handleTowerGarrison,
    handleTowerDeploy,
    handleGarrison,
    handleUngarrison,
  } = useGarrisonHandlers(ctx, ui);
  const { handleHeroAbility, handleBattleShout, handleHarvestBoon } =
    useHeroAbilityHandlers(ctx, ui);
  const { handleBuyItem, handleDropItem, handleUsePotion } = useShopHandlers(
    ctx,
    ui
  );
  const { handleEarthquake, handleSwordsmanCharge, handleCavalrySprint } =
    useUnitAbilityHandlers(ctx, ui);
  const { commandMove, commandQueueMove } = useMoveCommands(ctx, ui);
  const { handleSvgMouseDown, handleSvgMouseMove, handleSvgMouseUp } =
    useBuildingPlacement(ctx, ui, {
      clientToSvg,
      isTileOccupied,
    });
  const { handleFarmhouseAction, handleWorkerCommand, handleResearch } =
    createProductionHandlers(ctx, ui);
  const { handleAssistConstruction, handleRepairBuilding } =
    useBuildingInteractions(ctx, anySelected);
  const {
    handleAttackEnemyBarn,
    handleAttackEnemyTower,
    handleAttackEnemyWall,
    handleAttackGrunt,
    handleAttackSiege,
    handleAttackShaman,
    handleAttackNecromancer,
    handleAttackWitchDoctor,
    handleAttackWarchief,
    handleAttackWarlord,
    handleAttackLurker,
    handleAttackTroll,
    handleAttackSapper,
    handleAttackCreep,
  } = useAttackCommands(ctx, ui, { anySelected, commandMove });

  return {
    // helpers (also used in JSX)
    clientToSvg,
    commandMove,
    commandQueueMove,
    isTileOccupied,
    // SVG mouse
    handleSvgMouseDown,
    handleSvgMouseMove,
    handleSvgMouseUp,
    // tower garrison
    handleTowerGarrison,
    handleTowerDeploy,
    // barn garrison
    handleGarrison,
    handleUngarrison,
    // hero abilities
    handleHeroAbility,
    handleBattleShout,
    handleHarvestBoon,
    // shop
    handleBuyItem,
    handleDropItem,
    handleUsePotion,
    // earthquake
    handleEarthquake,
    // unit specials
    handleSwordsmanCharge,
    handleCavalrySprint,
    // farmhouse / buildings / training
    handleFarmhouseAction,
    handleWorkerCommand,
    handleResearch,
    handleAssistConstruction,
    handleRepairBuilding,
    // attack commands
    handleAttackEnemyBarn,
    handleAttackEnemyTower,
    handleAttackEnemyWall,
    handleAttackGrunt,
    handleAttackSiege,
    handleAttackShaman,
    handleAttackNecromancer,
    handleAttackWitchDoctor,
    handleAttackWarchief,
    handleAttackWarlord,
    handleAttackLurker,
    handleAttackTroll,
    handleAttackSapper,
    handleAttackCreep,
  };
}
