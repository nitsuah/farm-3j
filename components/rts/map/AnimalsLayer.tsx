import React from 'react';

import { TROUGH_POS } from '../game/animals';
import { TILE_SIZE } from '../game/constants';
import { Snd } from '../game/sound';
import { tileToSvg } from '../game/map';

export interface AnimalsLayerProps {
  chickens: { id: number; x: number; y: number; facing: 1 | -1 }[];
  fogExplored: boolean[][];
  /** Off while a click means something else (build, patrol, attack-move). */
  selectable: boolean;
  selectedAnimalId: number | null;
  onSelectAnimal: (id: number) => void;
}

const centre = (tx: number, ty: number) => {
  const { isoX, isoY } = tileToSvg(tx, ty);
  return { cx: isoX + TILE_SIZE / 2, cy: isoY + TILE_SIZE * 0.65 };
};

// The feed trough and the barn chickens, drawn under the units.
export const AnimalsLayer: React.FC<AnimalsLayerProps> = React.memo(
  ({ chickens, fogExplored, selectable, selectedAnimalId, onSelectAnimal }) => {
    const trough = centre(TROUGH_POS.x, TROUGH_POS.y);
    return (
      <g>
        <g
          data-testid="feed-trough"
          transform={`translate(${trough.cx},${trough.cy})`}
          pointerEvents="none"
        >
          <title>Feed trough</title>
          <path d="M-18,-4 L18,-4 L13,7 L-13,7 Z" fill="#78350f" />
          <ellipse cx={0} cy={-4} rx={18} ry={4} fill="#451a03" />
          <ellipse cx={0} cy={-5} rx={14} ry={3} fill="#facc15" />
        </g>

        {chickens.map(c => {
          if (!fogExplored[c.x]?.[c.y]) return null;
          const { cx, cy } = centre(c.x, c.y);
          return (
            <g
              key={`chicken-${c.id}`}
              data-testid={`chicken-${c.id}`}
              transform={`translate(${cx},${cy}) scale(${c.facing},1)`}
              pointerEvents={selectable ? 'auto' : 'none'}
              style={{ cursor: 'pointer' }}
              // A tap selects it; unlike data-tap-select, holding it still boxes.
              data-animal
              onClick={e => {
                e.stopPropagation();
                Snd.select();
                onSelectAnimal(c.id);
              }}
            >
              {/* Bigger than the bird, so a finger can hit it. */}
              <circle r={12} fill="transparent" />
              {selectedAnimalId === c.id && (
                <ellipse
                  cx={0}
                  cy={6}
                  rx={14}
                  ry={6}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth={1.5}
                />
              )}
              <ellipse cx={0} cy={0} rx={7} ry={5} fill="#f5f5dc" />
              <circle cx={8} cy={-4} r={4} fill="#f5f5dc" />
              <polygon points="12,-4 14,-3 12,-2" fill="#f59e0b" />
              <polygon points="8,-8 7,-6 9,-6 8,-8" fill="#ef4444" />
              <circle cx={9} cy={-5} r={1} fill="#1e293b" />
              <polygon points="-7,-1 -11,-4 -9,0" fill="#e2e8f0" />
              <line
                x1={-2}
                y1={4}
                x2={-2}
                y2={8}
                stroke="#f59e0b"
                strokeWidth={1.5}
              />
              <line
                x1={3}
                y1={4}
                x2={3}
                y2={8}
                stroke="#f59e0b"
                strokeWidth={1.5}
              />
            </g>
          );
        })}
      </g>
    );
  }
);
AnimalsLayer.displayName = 'AnimalsLayer';
