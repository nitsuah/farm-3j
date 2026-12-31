import React from 'react';

import { GRID_SIZE, TILE_SIZE } from '../game/constants';
import type { useRTSHandlers } from '../hooks/useRTSHandlers';
import type { RTSGameStateReturn } from '../hooks/useRTSGameState';
import { MapRenderer } from './MapRenderer';

type Layers = React.ComponentProps<typeof MapRenderer>;

type CanvasProps = Pick<Layers, 'svgRef' | 'camera' | 'zoom' | 'buildMode'> &
  Pick<
    Layers['terrainLayer'],
    | 'addFloatingText'
    | 'anySelected'
    | 'attackMoveMode'
    | 'attackMoveModeRef'
    | 'patrolMode'
    | 'patrolModeRef'
    | 'selectedType'
    | 'setAttackMoveMode'
    | 'setPatrolMode'
  > &
  Pick<
    Layers['effectsLayer'],
    'dayPhase' | 'dragBox' | 'floatingTexts' | 'moveRing' | 'projectiles'
  > &
  Pick<Layers['animalsLayer'], 'chickens' | 'selectedAnimalId'> &
  Pick<Layers['overlayRingsLayer'], 'ghostTile'> &
  Pick<
    Layers['buildingsLayer'],
    'selectedBuildingId' | 'setSelectedBuildingId'
  > &
  Pick<Layers['workersLayer'], 'isDraggingRef'> & {
    gameState: RTSGameStateReturn;
    handlers: ReturnType<typeof useRTSHandlers>;
    setDragBox: (box: null) => void;
    setGhostTile: (tile: null) => void;
    setSelectedAnimalId: (id: number | null) => void;
    setSelectedType: React.Dispatch<
      React.SetStateAction<'worker' | 'farmhouse' | 'building' | null>
    >;
  };

// Binds game state and handlers to the SVG map layers.
export const RTSMapCanvas: React.FC<CanvasProps> = ({
  gameState,
  handlers,
  addFloatingText,
  anySelected,
  attackMoveMode,
  attackMoveModeRef,
  buildMode,
  camera,
  chickens,
  selectedAnimalId,
  setSelectedAnimalId,
  dayPhase,
  dragBox,
  floatingTexts,
  ghostTile,
  isDraggingRef,
  moveRing,
  patrolMode,
  patrolModeRef,
  projectiles,
  selectedBuildingId,
  selectedType,
  setAttackMoveMode,
  setDragBox,
  setGhostTile,
  setPatrolMode,
  setSelectedBuildingId,
  setSelectedType,
  svgRef,
  zoom,
}) => {
  const {
    tiles,
    fogExplored,
    fogVisible,
    placedBuildings,
    resources,
    trees,
    goldMines,
    stoneNodes,
    workers,
    setWorkers,
    enemyGrunts,
    neutralCreeps,
    clearedCamps,
    enemyTowers,
    enemyWalls,
    enemySiege,
    enemyShamans,
    enemyNecromancers,
    enemyWitchDoctors,
    enemyWarchiefs,
    enemyWarlords,
    enemyLurkers,
    enemyTrolls,
    enemySappers,
    deadGruntPositions,
    deadWorkerPositions,
    lootCrates,
    droppedItems,
    capturedShrines,
    shrineCapturing,
    setShrineCapturing,
    enemyBarnHp,
    playerBarnHp,
    garrisoned,
    towerGarrison,
    battleShoutUntil,
    earthquakeEffect,
    rallyPoint,
    setRallyPoint,
    guardTowerResearched,
    trapTriggeredRef,
    workerHitRef,
    gruntHitRef,
  } = gameState;
  const viewBoxW = GRID_SIZE * TILE_SIZE * 2 + 200;
  const viewBoxH = GRID_SIZE * TILE_SIZE + 200;

  return (
    <MapRenderer
      svgRef={svgRef}
      viewBoxW={viewBoxW}
      viewBoxH={viewBoxH}
      camera={camera}
      zoom={zoom}
      buildMode={buildMode}
      onSvgMouseDown={e => {
        // A click anywhere drops the chicken; clicking one picks it again.
        if (e.button === 0) setSelectedAnimalId(null);
        handlers.handleSvgMouseDown(e);
      }}
      onSvgMouseMove={handlers.handleSvgMouseMove}
      onSvgMouseUp={handlers.handleSvgMouseUp}
      onSvgMouseLeave={() => {
        isDraggingRef.current = false;
        setDragBox(null);
        setGhostTile(null);
      }}
      terrainLayer={{
        addFloatingText,
        anySelected,
        attackMoveMode,
        attackMoveModeRef,
        buildMode,
        capturedShrines,
        commandMove: handlers.commandMove,
        commandQueueMove: handlers.commandQueueMove,
        lootCrates,
        patrolMode,
        patrolModeRef,
        selectedType,
        setAttackMoveMode,
        setPatrolMode,
        setRallyPoint,
        setShrineCapturing,
        setWorkers,
        tiles,
        workers,
      }}
      overlayRingsLayer={{
        buildMode,
        enemySiege,
        enemyTowers,
        enemyTrolls,
        enemyWarchiefs,
        fogVisible,
        ghostTile,
        guardTowerResearched,
        isTileOccupied: handlers.isTileOccupied,
        placedBuildings,
      }}
      resourceNodesLayer={{
        buildMode,
        commandMove: handlers.commandMove,
        goldMines,
        stoneNodes,
        trees,
      }}
      buildingsLayer={{
        anySelected,
        handleAssistConstruction: handlers.handleAssistConstruction,
        handleFarmhouseAction: handlers.handleFarmhouseAction,
        handleRepairBuilding: handlers.handleRepairBuilding,
        handleTowerGarrison: handlers.handleTowerGarrison,
        placedBuildings,
        resources,
        selectedBuildingId,
        setSelectedBuildingId,
        setSelectedType,
        setWorkers,
        towerGarrison,
        trapTriggeredRef,
        workers,
      }}
      enemyBaseLayer={{
        anySelected,
        enemyBarnHp,
        enemyTowers,
        enemyWalls,
        fogVisible,
        handleAttackEnemyBarn: handlers.handleAttackEnemyBarn,
        handleAttackEnemyTower: handlers.handleAttackEnemyTower,
        handleAttackEnemyWall: handlers.handleAttackEnemyWall,
      }}
      playerBarnLayer={{
        anySelected,
        buildMode,
        clientToSvg: handlers.clientToSvg,
        enemyGrunts,
        fogVisible,
        garrisoned,
        handleGarrison: handlers.handleGarrison,
        playerBarnHp,
        rallyPoint,
        selectedType,
        setRallyPoint,
        setSelectedBuildingId,
        setSelectedType,
        setWorkers,
      }}
      neutralLayer={{
        anySelected,
        capturedShrines,
        clearedCamps,
        deadGruntPositions,
        fogVisible,
        handleAttackCreep: handlers.handleAttackCreep,
        neutralCreeps,
        shrineCapturing,
      }}
      enemyGruntsLayer={{
        anySelected,
        commandMove: handlers.commandMove,
        droppedItems,
        enemyGrunts,
        enemyLurkers,
        fogVisible,
        gruntHitRef,
        handleAttackGrunt: handlers.handleAttackGrunt,
        handleAttackLurker: handlers.handleAttackLurker,
        lootCrates,
      }}
      enemySiegeCastersLayer={{
        anySelected,
        enemyNecromancers,
        enemySappers,
        enemyShamans,
        enemySiege,
        enemyWitchDoctors,
        fogVisible,
        handleAttackNecromancer: handlers.handleAttackNecromancer,
        handleAttackSapper: handlers.handleAttackSapper,
        handleAttackShaman: handlers.handleAttackShaman,
        handleAttackSiege: handlers.handleAttackSiege,
        handleAttackWitchDoctor: handlers.handleAttackWitchDoctor,
      }}
      enemyEliteLayer={{
        anySelected,
        enemyTrolls,
        enemyWarchiefs,
        enemyWarlords,
        fogVisible,
        handleAttackTroll: handlers.handleAttackTroll,
        handleAttackWarchief: handlers.handleAttackWarchief,
        handleAttackWarlord: handlers.handleAttackWarlord,
      }}
      animalsLayer={{
        chickens,
        fogExplored,
        selectable: !buildMode && !patrolMode && !attackMoveMode,
        selectedAnimalId,
        onSelectAnimal: id => {
          setSelectedType(null);
          setSelectedBuildingId(null);
          setWorkers(ws => ws.map(w => ({ ...w, selected: false })));
          setSelectedAnimalId(id);
        },
      }}
      workersLayer={{
        battleShoutUntil,
        buildMode,
        deadWorkerPositions,
        fogVisible,
        isDraggingRef,
        setSelectedBuildingId,
        setSelectedType,
        setWorkers,
        workerHitRef,
        workers,
      }}
      effectsLayer={{
        dayPhase,
        dragBox,
        earthquakeEffect,
        floatingTexts,
        fogExplored,
        fogVisible,
        moveRing,
        projectiles,
        viewBoxH,
        viewBoxW,
        workers,
      }}
    />
  );
};
