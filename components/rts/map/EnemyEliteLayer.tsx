import React from 'react';

import {
  renderTrollBody,
  renderWarchiefBody,
  renderWarlordBody,
} from './units/renderEliteBodies';
import { tileToSvg } from '../game/map';
import type { EnemyTroll, EnemyWarchief, EnemyWarlord } from '../game/types';

interface EnemyEliteLayerProps {
  anySelected: boolean;
  enemyTrolls: EnemyTroll[];
  enemyWarchiefs: EnemyWarchief[];
  enemyWarlords: EnemyWarlord[];
  fogVisible: boolean[][];
  handleAttackTroll: (trollId: number, e: React.MouseEvent) => void;
  handleAttackWarchief: (warchiefId: number, e: React.MouseEvent) => void;
  handleAttackWarlord: (warlordId: number, e: React.MouseEvent) => void;
}

export const EnemyEliteLayer: React.FC<EnemyEliteLayerProps> = ({
  anySelected,
  enemyTrolls,
  enemyWarchiefs,
  enemyWarlords,
  fogVisible,
  handleAttackTroll,
  handleAttackWarchief,
  handleAttackWarlord,
}) => {
  return (
    <>
      {/* Enemy Troll Archers */}
      {enemyTrolls
        .filter(t => t.hp > 0 && fogVisible[Math.round(t.x)]?.[Math.round(t.y)])
        .map(t => {
          const { isoX, isoY } = tileToSvg(t.x, t.y);
          return (
            <g
              key={`troll-${t.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackTroll(t.id, e)}
            >
              {renderTrollBody(t, isoX, isoY)}
            </g>
          );
        })}

      {/* Enemy Warchiefs */}
      {enemyWarchiefs
        .filter(
          wc2 =>
            wc2.hp > 0 && fogVisible[Math.round(wc2.x)]?.[Math.round(wc2.y)]
        )
        .map(wc2 => {
          const { isoX, isoY } = tileToSvg(wc2.x, wc2.y);
          return (
            <g
              key={`warchief-${wc2.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackWarchief(wc2.id, e)}
            >
              {renderWarchiefBody(wc2, isoX, isoY)}
            </g>
          );
        })}
      {/* Enemy Warlords (wave 20+ boss) */}
      {enemyWarlords
        .filter(
          wl => wl.hp > 0 && fogVisible[Math.round(wl.x)]?.[Math.round(wl.y)]
        )
        .map(wl => {
          const { isoX, isoY } = tileToSvg(wl.x, wl.y);
          return (
            <g
              key={`warlord-${wl.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackWarlord(wl.id, e)}
            >
              {renderWarlordBody(wl, isoX, isoY)}
            </g>
          );
        })}
    </>
  );
};
