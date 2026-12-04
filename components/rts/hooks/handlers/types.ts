// UI state the handlers need beyond what RTSGameContext provides.

import type React from 'react';

import type {
  BuildingType,
  HeroItem,
  ResourceNode,
  Resources,
  Upgrades,
} from '../../game/types';
import type { FormationMode } from '../formations';

export interface RTSHandlerContext {
  buildMode: BuildingType | null;
  setBuildMode: React.Dispatch<React.SetStateAction<BuildingType | null>>;
  setGhostTile: React.Dispatch<
    React.SetStateAction<{ x: number; y: number } | null>
  >;
  formationModeRef: React.MutableRefObject<FormationMode>;
  setDragBox: React.Dispatch<
    React.SetStateAction<{
      start: { x: number; y: number };
      end: { x: number; y: number };
    } | null>
  >;
  isDraggingRef: React.MutableRefObject<boolean>;
  buildingIdRef: React.MutableRefObject<number>;
  svgRef: React.RefObject<SVGSVGElement | null>;
  setMoveRing: React.Dispatch<
    React.SetStateAction<{ svgX: number; svgY: number; born: number } | null>
  >;
  towerGarrison: Record<number, import('../../game/types').WorkerState[]>;
  setTowerGarrison: React.Dispatch<
    React.SetStateAction<
      Record<number, import('../../game/types').WorkerState[]>
    >
  >;
  trees: ResourceNode[];
  goldMines: ResourceNode[];
  stoneNodes: ResourceNode[];
  resources: Resources;
  heroAbilityCooldown: number;
  setHeroAbilityCooldown: React.Dispatch<React.SetStateAction<number>>;
  heroShoutCooldown: number;
  setHeroShoutCooldown: React.Dispatch<React.SetStateAction<number>>;
  setBattleShoutUntil: React.Dispatch<React.SetStateAction<number>>;
  harvestBoonCooldown: number;
  harvestBoonActive: boolean;
  setHarvestBoonCooldown: React.Dispatch<React.SetStateAction<number>>;
  setHarvestBoonActive: React.Dispatch<React.SetStateAction<boolean>>;
  harvestBoonRef: React.MutableRefObject<boolean>;
  earthquakeCooldown: number;
  setEarthquakeCooldown: React.Dispatch<React.SetStateAction<number>>;
  setEarthquakeEffect: React.Dispatch<
    React.SetStateAction<{ x: number; y: number; at: number } | null>
  >;
  heroItems: HeroItem[];
  enemyBarnHp: number;
  setFarmhouse: React.Dispatch<
    React.SetStateAction<{ built: boolean; level: number }>
  >;
  heroRecruited: boolean;
  setHeroRecruited: React.Dispatch<React.SetStateAction<boolean>>;
  guardTowerResearched: boolean;
  setGuardTowerResearched: React.Dispatch<React.SetStateAction<boolean>>;
  barracksTech: { veteranTraining: boolean; warDrums: boolean };
  setBarracksTech: React.Dispatch<
    React.SetStateAction<{ veteranTraining: boolean; warDrums: boolean }>
  >;
  blacksmithUpgrades: { steelEdge: number; ironHide: number };
  setBlacksmithUpgrades: React.Dispatch<
    React.SetStateAction<{ steelEdge: number; ironHide: number }>
  >;
  trainingQueue: { type: 'swordsman' | 'cavalry' }[];
  rallyPoint: { x: number; y: number } | null;
  setRallyPoint: React.Dispatch<
    React.SetStateAction<{ x: number; y: number } | null>
  >;
  upgrades: Upgrades;
  setUpgrades: React.Dispatch<React.SetStateAction<Upgrades>>;
  setPatrolMode: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedType: React.Dispatch<
    React.SetStateAction<'worker' | 'farmhouse' | 'building' | null>
  >;
}
