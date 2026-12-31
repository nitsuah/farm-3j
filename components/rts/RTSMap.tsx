'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';

import {
  type FormationMode,
  type RTSHandlerContext,
  useRTSHandlers,
} from './hooks/useRTSHandlers';

import { BARN_POS } from './game/constants';
import type { BuildingType } from './game/types';
import type { SaveSlot } from './game/persistence';
import { cameraForTile, readCameraView } from './game/camera';
import { QuickStartPanel } from './hud/QuickStartPanel';
import { useDayNight } from './hooks/useDayNight';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useViewportMode } from './hooks/useViewportMode';
import {
  getSoundMuted,
  setSoundMuted,
  getAmbientVolume,
  setAmbientVolume,
} from './game/sound';
import { AchievementButton } from './hud/AchievementButton';
import { AchievementPanel } from './hud/AchievementPanel';
import { AchievementToast } from './hud/AchievementToast';
import { AlertsOverlay } from './hud/AlertsOverlay';
import { BuffIndicators } from './hud/BuffIndicators';
import { CommandBar } from './hud/CommandBar';
import { ControlGroupBar } from './hud/ControlGroupBar';
import { ControlGroupChips } from './hud/ControlGroupChips';
import { DamageLogPanel } from './hud/DamageLogPanel';
import { DemoBadge } from './hud/DemoBadge';
import { GameOverOverlay } from './hud/GameOverOverlay';
import { MinimapPanel } from './hud/MinimapPanel';
import { ResourceBar } from './hud/ResourceBar';
import { RTSMapCanvas } from './map/RTSMapCanvas';
import { useAchievements } from './hooks/useAchievements';
import { useCampRespawn } from './hooks/useCampRespawn';
import { useDamageLog } from './hooks/useDamageLog';
import { useDemoMode } from './hooks/useDemoMode';
import { useGameEndTracking } from './hooks/useGameEndTracking';
import { useAnimalNeeds } from './hooks/useAnimalNeeds';
import { useGameLoop } from './hooks/useGameLoop';
import { useGameSave } from './hooks/useGameSave';
import { useHeroRevive } from './hooks/useHeroRevive';
import { useIncomeRate } from './hooks/useIncomeRate';
import { useMinimapData } from './hooks/useMinimapData';
import { useProduction } from './hooks/useProduction';
import { useSaveOnUnload } from './hooks/useSaveOnUnload';
import { useTowerCombat } from './hooks/useTowerCombat';
import { useUnderAttackAlert } from './hooks/useUnderAttackAlert';
import { useWaveSpawner } from './hooks/useWaveSpawner';
import { useWorldTicks } from './hooks/useWorldTicks';
import { useFloatingText } from './hooks/useFloatingText';
import { usePanZoom } from './hooks/usePanZoom';
import { useProjectiles } from './hooks/useProjectiles';
import { useRTSGameState } from './hooks/useRTSGameState';
import type { RTSGameContext } from './hooks/context';

// Re-exported for backwards compatibility — previously defined in this file.
export { BUILDING_REQUIRES } from './game/constants';

import type { DifficultyConfig } from './RTSGameRoot';

// Starting zoom on a portrait screen.
const PORTRAIT_ZOOM = 1.4;

const RTSMap: React.FC<{
  onNewGame?: () => void;
  difficulty?: DifficultyConfig;
  slot?: SaveSlot;
}> = ({ onNewGame, difficulty, slot = 0 }) => {
  // ── Game state (state declarations, ref-sync effects) ──────────────────────
  const gameState = useRTSGameState(slot, difficulty);
  const {
    // Tiles / fog — state values used directly in JSX (refs come via gameCtx spread)
    tiles,
    fogExplored,
    fogVisible,
    // Buildings
    placedBuildings,
    buildingIdRef,
    // Resources
    resources,
    // Resource nodes
    trees,
    goldMines,
    stoneNodes,
    // Workers
    workers,
    setWorkers,
    // Enemy grunts (state value used in minimap / JSX)
    enemyGrunts,
    // Wave
    wave,
    // Enemy unit state values (used directly in JSX / minimap)
    enemySiege,
    enemyShamans,
    enemyWarchiefs,
    enemyWarlords,
    enemyLurkers,
    enemyTrolls,
    enemySappers,
    // Loot & items
    heroItems,
    // Wave UI
    waveAnnouncement,
    wavePreview,
    // Game over
    gameOver,
    gameOverRef,
    // Wave timers
    nextWaveAt,
    waveTimerRemainingRef,
    // Shrines
    shrineWarBuff,
    shrinePlentyBuff,
    // Game speed
    gameSpeed,
    setGameSpeed,
    gameSpeedRef,
    // Barn HP
    enemyBarnHp,
    playerBarnHp,
    // Garrison
    towerGarrison,
    setTowerGarrison,
    // Hero
    heroRecruited,
    setHeroRecruited,
    heroAbilityCooldown,
    setHeroAbilityCooldown,
    heroShoutCooldown,
    setHeroShoutCooldown,
    setBattleShoutUntil,
    harvestBoonCooldown,
    setHarvestBoonCooldown,
    harvestBoonActive,
    setHarvestBoonActive,
    harvestBoonRef,
    earthquakeCooldown,
    setEarthquakeCooldown,
    setEarthquakeEffect,
    // Kill / resource totals
    killCount,
    totalGold,
    totalLumber,
    totalStone,
    // Farmhouse
    setFarmhouse,
    // Rally point
    rallyPoint,
    setRallyPoint,
    // Upgrades
    upgrades,
    setUpgrades,
    // Blacksmith
    blacksmithUpgrades,
    setBlacksmithUpgrades,
    // Guard tower
    guardTowerResearched,
    setGuardTowerResearched,
    // Barracks tech
    barracksTech,
    setBarracksTech,
    // Upkeep
    upkeepMult,
    // Training
    trainingQueue,
    // Night / income refs used directly in RTSMap effects
    isNightRef,
    incomeAccRef,
  } = gameState;

  // ── UI-only state (stays in RTSMap) ───────────────────────────────────────
  const {
    svgRef,
    zoom,
    setZoom,
    camera,
    setCamera,
    screenShake,
    triggerShake: _triggerShake,
    triggerShakeRef,
  } = usePanZoom();
  const [soundMuted, setSoundMutedState] = useState(getSoundMuted);
  const [ambientVolume, setAmbientVolumeState] = useState(getAmbientVolume);
  const changeAmbientVolume = (volume: number) => {
    setAmbientVolumeState(volume);
    setAmbientVolume(volume);
  };
  const toggleMute = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setSoundMutedState(next);
  };

  const [dragBox, setDragBox] = useState<{
    start: { x: number; y: number };
    end: { x: number; y: number };
  } | null>(null);
  const isDraggingRef = useRef(false);
  const [buildMode, setBuildMode] = useState<BuildingType | null>(null);
  const [ghostTile, setGhostTile] = useState<{ x: number; y: number } | null>(
    null
  );
  const [controlGroups, setControlGroups] = useState<Record<number, number[]>>(
    {}
  );
  const [formationMode, setFormationMode] = useState<FormationMode>('cluster');
  const formationModeRef = useRef<FormationMode>('cluster');
  useEffect(() => {
    formationModeRef.current = formationMode;
  }, [formationMode]);
  const idleWorkerIndexRef = useRef(0);
  const lastGroupKeyRef = useRef<{ num: number; t: number } | null>(null);
  // Barn chickens: wander near the barn and graze at the feed trough
  const [chickens, setChickens] = useState<
    { id: number; x: number; y: number; facing: 1 | -1 }[]
  >(() =>
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: BARN_POS.x + (i % 3) - 1,
      y: BARN_POS.y + Math.floor(i / 3) + 1,
      facing: 1 as const,
    }))
  );
  const {
    hunger: animalHunger,
    needsRef: animalNeedsRef,
    tickAnimals,
  } = useAnimalNeeds(chickens);
  const [selectedAnimalId, setSelectedAnimalId] = useState<number | null>(null);
  const {
    damageLog,
    setDamageLog,
    damageLogOpen,
    setDamageLogOpen,
    addDmgLog,
  } = useDamageLog();
  const { startTimeRef, gameEndTime } = useGameEndTracking(gameState);

  const [selectedType, setSelectedType] = useState<
    'worker' | 'farmhouse' | 'building' | null
  >('worker');
  const [selectedBuildingId, setSelectedBuildingId] = useState<number | null>(
    null
  );
  const [patrolMode, setPatrolMode] = useState(false);
  const patrolModeRef = useRef(false);
  useEffect(() => {
    patrolModeRef.current = patrolMode;
  }, [patrolMode]);
  const [attackMoveMode, setAttackMoveMode] = useState(false);
  const attackMoveModeRef = useRef(false);
  useEffect(() => {
    attackMoveModeRef.current = attackMoveMode;
  }, [attackMoveMode]);
  // Day/Night cycle
  const { dayPhase, dayProgress, phaseAnnouncement } = useDayNight({
    isNightRef,
    gameOver,
    gameOverRef,
    soundMuted,
  });

  const { underAttack, minimapPings, triggerUnderAttackRef } =
    useUnderAttackAlert();
  const { saveStatus, doSave } = useGameSave(gameState, difficulty, slot);
  const {
    achievementToast,
    achievementPanelOpen,
    setAchievementPanelOpen,
    triggerAchievement,
  } = useAchievements(gameState);
  const incomeRate = useIncomeRate(incomeAccRef);
  useSaveOnUnload(doSave, gameOverRef);

  const { floatingTexts, addFloatingText } = useFloatingText();

  useCampRespawn(gameState, addFloatingText);
  const { onInstantRevive } = useHeroRevive(gameState, addFloatingText);

  const { projectiles, addProjectile, moveRing, setMoveRing } =
    useProjectiles();

  // Fog of war: updated in the animate loop to avoid useEffect cascade

  const gameCtx: RTSGameContext = {
    ...gameState,
    difficulty,
    onAchievement: triggerAchievement,
    addDmgLog,
    addFloatingText,
    addProjectile,
    triggerShakeRef,
    triggerUnderAttackRef,
  };
  useWaveSpawner(gameCtx);
  useWorldTicks(gameCtx);
  useTowerCombat(gameCtx);
  useProduction(gameCtx);

  const handlerCtx: RTSHandlerContext = {
    buildMode,
    setBuildMode,
    setGhostTile,
    formationModeRef,
    setDragBox,
    isDraggingRef,
    buildingIdRef,
    svgRef,
    setMoveRing,
    towerGarrison,
    setTowerGarrison,
    trees,
    goldMines,
    stoneNodes,
    resources,
    heroAbilityCooldown,
    setHeroAbilityCooldown,
    heroShoutCooldown,
    setHeroShoutCooldown,
    setBattleShoutUntil,
    harvestBoonCooldown,
    harvestBoonActive,
    setHarvestBoonCooldown,
    setHarvestBoonActive,
    harvestBoonRef,
    earthquakeCooldown,
    setEarthquakeCooldown,
    setEarthquakeEffect,
    heroItems,
    enemyBarnHp,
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
    setRallyPoint,
    upgrades,
    setUpgrades,
    setPatrolMode,
    setSelectedType,
  };
  const handlers = useRTSHandlers(gameCtx, handlerCtx);
  const speedBeforeHelpRef = useRef(gameSpeed);

  // Start the view on the player's barn instead of the map corner.
  useEffect(() => {
    const view = readCameraView(svgRef.current);
    if (!view) return;
    // A portrait phone is narrow: start closer so units are big enough to tap.
    if (window.innerHeight > window.innerWidth) {
      view.zoom = PORTRAIT_ZOOM;
      setZoom(PORTRAIT_ZOOM);
    }
    setCamera(cameraForTile(BARN_POS.x, BARN_POS.y, view));
  }, [setCamera, setZoom, svgRef]);

  // Touch screens can tap the minimap to move the camera.
  const [coarsePointer, setCoarsePointer] = useState(false);
  useEffect(() => {
    setCoarsePointer(!!window.matchMedia?.('(pointer: coarse)').matches);
  }, []);
  const navigateTo = useCallback(
    (tx: number, ty: number) => {
      const view = readCameraView(svgRef.current);
      if (view) setCamera(cameraForTile(tx, ty, view));
    },
    [setCamera, svgRef]
  );

  // Keyboard controls (chicken wander, Escape/Space, Ctrl+A, hotkeys, control groups)
  useKeyboardControls(gameCtx, handlers, {
    svgRef,
    setCamera,
    setGameSpeed,
    setBuildMode,
    setGhostTile,
    setPatrolMode,
    setAttackMoveMode,
    setSelectedType,
    setControlGroups,
    setChickens,
    animalNeedsRef,
    idleWorkerIndexRef,
    lastGroupKeyRef,
  });

  useGameLoop(gameCtx, tickAnimals);

  const isDemo = useDemoMode(gameState, gameCtx, difficulty, onNewGame);

  const selectedWorkers = workers.filter(w => w.selected);
  const anySelected = selectedWorkers.length > 0;

  // Selecting anything else, or Escape, drops the chicken.
  const otherSelection = selectedType !== null || anySelected;
  useEffect(() => {
    if (otherSelection) setSelectedAnimalId(null);
  }, [otherSelection]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAnimalId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const selectedAnimalHunger = otherSelection
    ? null
    : (animalHunger[selectedAnimalId ?? -1] ?? null);
  const minimapData = useMinimapData(gameState, minimapPings);

  return (
    <div
      className="absolute inset-0 overflow-clip bg-black"
      style={
        screenShake > 0
          ? {
              transform: `translate(${(Math.random() - 0.5) * 6 * screenShake}px, ${(Math.random() - 0.5) * 6 * screenShake}px)`,
            }
          : undefined
      }
      onContextMenu={e => {
        if (buildMode) {
          e.preventDefault();
          setBuildMode(null);
          setGhostTile(null);
        }
      }}
    >
      <GameOverOverlay
        {...{
          gameEndTime,
          gameOver,
          isDemo,
          killCount,
          onNewGame,
          placedBuildings,
          slot,
          startTimeRef,
          totalGold,
          totalLumber,
          totalStone,
          wave,
          workers,
        }}
      />
      <AlertsOverlay
        {...{
          gameOver,
          gameSpeed,
          playerBarnHp,
          underAttack,
          waveAnnouncement,
          wavePreview,
        }}
      />
      <DamageLogPanel
        {...{
          damageLog,
          damageLogOpen,
          idleWorkerIndexRef,
          setCamera,
          setDamageLog,
          setDamageLogOpen,
          setSelectedType,
          setWorkers,
          svgRef,
          underAttack,
          workers,
        }}
      />
      <BuffIndicators
        {...{ dayPhase, phaseAnnouncement, shrinePlentyBuff, shrineWarBuff }}
      />
      <ResourceBar
        {...{
          attackMoveMode,
          buildMode,
          difficulty,
          dayPhase,
          dayProgress,
          doSave,
          enemyGrunts,
          enemySappers,
          enemyShamans,
          enemySiege,
          enemyTrolls,
          enemyWarchiefs,
          gameOver,
          gameSpeed,
          incomeRate,
          killCount,
          nextWaveAt,
          onNewGame,
          patrolMode,
          resources,
          saveStatus,
          setGameSpeed,
          setZoom,
          slot,
          soundMuted,
          startTimeRef,
          toggleMute,
          ambientVolume,
          onAmbientVolumeChange: changeAmbientVolume,
          upkeepMult,
          wave,
          waveTimerRemainingRef,
          zoom,
        }}
      />
      <ControlGroupChips {...{ controlGroups, setSelectedType, setWorkers }} />
      {!gameOver && (
        <MinimapPanel
          {...{
            enemyGrunts,
            enemyLurkers,
            enemySappers,
            enemyShamans,
            enemySiege,
            enemyTrolls,
            enemyWarchiefs,
            enemyWarlords,
            fogExplored,
            fogVisible,
            placedBuildings,
            tiles,
            workers,
          }}
          {...(coarsePointer && { onNavigate: navigateTo })}
        />
      )}
      {/* SVG map */}
      <RTSMapCanvas
        {...{
          gameState,
          handlers,
          addFloatingText,
          anySelected,
          attackMoveMode,
          attackMoveModeRef,
          buildMode,
          camera,
          chickens,
          selectedAnimalId: otherSelection ? null : selectedAnimalId,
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
        }}
      />

      <ControlGroupBar {...{ controlGroups, workers }} />
      <CommandBar
        {...{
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
        }}
      />
      {!isDemo && (
        <QuickStartPanel
          onOpen={() => {
            speedBeforeHelpRef.current = gameSpeedRef.current;
            setGameSpeed(0);
          }}
          onClose={() => setGameSpeed(speedBeforeHelpRef.current)}
        />
      )}
      {isDemo && <DemoBadge />}
      {/* Achievement panel button */}
      <AchievementButton
        {...{ achievementPanelOpen, setAchievementPanelOpen }}
      />
      {/* Achievement panel */}
      {achievementPanelOpen && (
        <AchievementPanel onClose={() => setAchievementPanelOpen(false)} />
      )}
      {/* Achievement unlock toast */}
      {achievementToast && <AchievementToast {...{ achievementToast }} />}
    </div>
  );
};

export default RTSMap;
