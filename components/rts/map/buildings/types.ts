import type React from 'react';

import type {
  FarmhouseAction,
  PlacedBuilding,
  Resources,
  WorkerState,
} from '../../game/types';

export interface BuildingsLayerProps {
  anySelected: boolean;
  handleAssistConstruction: (
    buildingId: number,
    bx: number,
    by: number,
    e: React.MouseEvent
  ) => void;
  handleFarmhouseAction: (action: FarmhouseAction) => void;
  handleRepairBuilding: (
    buildingId: number,
    bx: number,
    by: number,
    e: React.MouseEvent
  ) => void;
  handleTowerGarrison: (towerId: number, tx: number, ty: number) => void;
  placedBuildings: PlacedBuilding[];
  resources: Resources;
  selectedBuildingId: number | null;
  setSelectedBuildingId: React.Dispatch<React.SetStateAction<number | null>>;
  setSelectedType: React.Dispatch<
    React.SetStateAction<'worker' | 'farmhouse' | 'building' | null>
  >;
  setWorkers: React.Dispatch<React.SetStateAction<WorkerState[]>>;
  towerGarrison: Record<number, WorkerState[]>;
  trapTriggeredRef: React.RefObject<Record<number, number>>;
  workers: WorkerState[];
}
