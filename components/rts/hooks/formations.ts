export type FormationMode = 'cluster' | 'line' | 'wedge' | 'box';

export const FORMATION_OFFSETS_BY_MODE: Record<
  FormationMode,
  { dx: number; dy: number }[]
> = {
  cluster: [
    { dx: 0, dy: 0 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 1 },
    { dx: -1, dy: 1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: -1 },
  ],
  line: [
    { dx: 0, dy: 0 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 2, dy: 0 },
    { dx: -2, dy: 0 },
    { dx: 3, dy: 0 },
    { dx: -3, dy: 0 },
    { dx: 4, dy: 0 },
    { dx: -4, dy: 0 },
  ],
  wedge: [
    { dx: 0, dy: 0 },
    { dx: -1, dy: 1 },
    { dx: 1, dy: 1 },
    { dx: -2, dy: 2 },
    { dx: 0, dy: 2 },
    { dx: 2, dy: 2 },
    { dx: -3, dy: 3 },
    { dx: -1, dy: 3 },
    { dx: 1, dy: 3 },
  ],
  box: [
    { dx: 0, dy: 0 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 1, dy: 1 },
    { dx: -1, dy: 1 },
    { dx: 0, dy: 2 },
    { dx: 1, dy: 2 },
    { dx: -1, dy: 2 },
  ],
};
