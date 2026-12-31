import type {
  Upgrades,
  WorkerState,
  FarmhouseAction,
  HeroItem,
  HeroItemId,
  BuildingType,
  BuildingCost,
} from '../game/types';

export interface PlacedBuilding {
  id: number;
  type: BuildingType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  upgraded?: boolean;
  constructing?: boolean;
  constructedAt?: number;
}

export interface RTSUIProps {
  selectedType: 'worker' | 'farmhouse' | 'building' | null;
  /** Set while a chicken is selected. */
  selectedAnimalHunger?: number | null;
  selectedBuilding: PlacedBuilding | null;
  onTowerGarrison: (towerId: number, tx: number, ty: number) => void;
  selectedWorkers: WorkerState[];
  hasBarracks: boolean;
  garrisonedCount: number;
  garrisonCap: number;
  onGarrison: () => void;
  onUngarrison: () => void;
  heroRecruited: boolean;
  heroReviveCountdown: number;
  heroReviveCost: number;
  onInstantRevive: () => void;
  heroAbilityCooldown: number;
  onHeroAbility: () => void;
  heroShoutCooldown: number;
  battleShoutActive: boolean;
  onBattleShout: () => void;
  harvestBoonCooldown: number;
  harvestBoonActive: boolean;
  onHarvestBoon: () => void;
  onRecruitHero: () => void;
  hasSiegeWorkshop: boolean;
  hasMarket: boolean;
  hasBlacksmith: boolean;
  blacksmithUpgrades: { steelEdge: number; ironHide: number };
  onBlacksmithUpgrade: (type: 'steelEdge' | 'ironHide') => void;
  hasStable: boolean;
  hasWatchtower: boolean;
  guardTowerResearched: boolean;
  onGuardTower: () => void;
  trainingQueue: { type: 'swordsman' | 'cavalry' }[];
  trainingProgress: number;
  towerGarrison: Record<number, WorkerState[]>;
  onTowerDeploy: (towerId: number, tx: number, ty: number) => void;
  onSwordsmanCharge: () => void;
  onCavalrySprint: () => void;
  onMinimapClick: (tileX: number, tileY: number) => void;
  farmhouse: { built: boolean; level: number };
  farmhouseUpgradeCosts: { gold: number; lumber: number }[];
  farmhouseStorage: { gold: number; lumber: number }[];
  resources: {
    gold: number;
    lumber: number;
    stone: number;
    food: number;
    foodCap: number;
  };
  placedBuildings: PlacedBuilding[];
  buildingCosts: Record<BuildingType, BuildingCost>;
  onFarmhouseAction: (action: FarmhouseAction) => void;
  onWorkerCommand: (cmd: 'stop' | 'gather' | 'attack') => void;
  patrolMode: boolean;
  onPatrolCommand: () => void;
  onHoldPosition: () => void;
  buildMode: BuildingType | null;
  upgrades: Upgrades;
  onResearch: (type: keyof Upgrades) => void;
  stance: 'aggressive' | 'passive';
  onToggleStance: () => void;
  underAttack: boolean;
  incomeRate: { gold: number; lumber: number; stone: number };
  barracksTech: { veteranTraining: boolean; warDrums: boolean };
  onBarracksTech: (type: 'veteranTraining' | 'warDrums') => void;
  earthquakeCooldown: number;
  onEarthquake: () => void;
  heroItems: HeroItem[];
  onDropItem: (slotId: number) => void;
  onUsePotion: () => void;
  shopItems: { itemId: HeroItemId; cost: number }[];
  onBuyItem: (itemId: HeroItemId, cost: number) => void;
  formationMode: 'cluster' | 'line' | 'wedge' | 'box';
  onCycleFormation: () => void;
  enemyBarnHp: number;
  enemyBarnMaxHp: number;
  playerBarnHp: number;
  playerBarnMaxHp: number;
  minimapData: {
    workers: { x: number; y: number; selected: boolean }[];
    grunts: { x: number; y: number }[];
    enemyBarnAlive: boolean;
    buildings: { x: number; y: number; type: BuildingType }[];
    creepCamps: { x: number; y: number; cleared: boolean }[];
    goldNodes: { x: number; y: number }[];
    stoneNodes: { x: number; y: number }[];
    treeNodes: { x: number; y: number }[];
    enemyTowers: { x: number; y: number }[];
    warRams: { x: number; y: number }[];
    shamans: { x: number; y: number }[];
    trolls: { x: number; y: number }[];
    sappers: { x: number; y: number }[];
    witchDoctors: { x: number; y: number }[];
    warchiefs: { x: number; y: number }[];
    fogExplored: boolean[][];
    attackPings: { x: number; y: number; t: number }[];
    enemyWalls: { x: number; y: number }[];
    lootCrates: { x: number; y: number }[];
    droppedItems: { x: number; y: number }[];
    warlords: { x: number; y: number }[];
    lurkers: { x: number; y: number }[];
  };
}
