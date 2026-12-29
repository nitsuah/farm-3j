import React from 'react';

import {
  renderSiegeBody,
  renderShamanBody,
  renderNecromancerBody,
  renderWitchDoctorBody,
  renderSapperBody,
} from './units/renderCasterBodies';
import { tileToSvg } from '../game/map';
import type {
  EnemyNecromancer,
  EnemySapper,
  EnemyShaman,
  EnemySiege,
  EnemyWitchDoctor,
} from '../game/types';

interface EnemySiegeCastersLayerProps {
  anySelected: boolean;
  enemyNecromancers: EnemyNecromancer[];
  enemySappers: EnemySapper[];
  enemyShamans: EnemyShaman[];
  enemySiege: EnemySiege[];
  enemyWitchDoctors: EnemyWitchDoctor[];
  fogVisible: boolean[][];
  handleAttackNecromancer: (necroId: number, e: React.MouseEvent) => void;
  handleAttackSapper: (sapperId: number, e: React.MouseEvent) => void;
  handleAttackShaman: (shamanId: number, e: React.MouseEvent) => void;
  handleAttackSiege: (siegeId: number, e: React.MouseEvent) => void;
  handleAttackWitchDoctor: (wdId: number, e: React.MouseEvent) => void;
}

export const EnemySiegeCastersLayer: React.FC<EnemySiegeCastersLayerProps> = ({
  anySelected,
  enemyNecromancers,
  enemySappers,
  enemyShamans,
  enemySiege,
  enemyWitchDoctors,
  fogVisible,
  handleAttackNecromancer,
  handleAttackSapper,
  handleAttackShaman,
  handleAttackSiege,
  handleAttackWitchDoctor,
}) => {
  return (
    <>
      {/* War Rams & Demolishers (enemy siege units) */}
      {enemySiege
        .filter(r => r.hp > 0 && fogVisible[Math.round(r.x)]?.[Math.round(r.y)])
        .map(r => {
          const { isoX, isoY } = tileToSvg(r.x, r.y);
          return (
            <g
              key={`ram-${r.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackSiege(r.id, e)}
            >
              {renderSiegeBody(r, isoX, isoY)}
            </g>
          );
        })}

      {/* Enemy Shamans */}
      {enemyShamans
        .filter(s => s.hp > 0 && fogVisible[Math.round(s.x)]?.[Math.round(s.y)])
        .map(s => {
          const { isoX, isoY } = tileToSvg(s.x, s.y);
          return (
            <g
              key={`shaman-${s.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackShaman(s.id, e)}
            >
              {renderShamanBody(s, isoX, isoY)}
            </g>
          );
        })}

      {/* Necromancers */}
      {enemyNecromancers
        .filter(n => n.hp > 0 && fogVisible[Math.round(n.x)]?.[Math.round(n.y)])
        .map(n => {
          const { isoX, isoY } = tileToSvg(n.x, n.y);
          return (
            <g
              key={`necro-${n.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackNecromancer(n.id, e)}
            >
              {renderNecromancerBody(n, isoX, isoY)}
            </g>
          );
        })}

      {/* Witch Doctors */}
      {enemyWitchDoctors
        .filter(d => d.hp > 0 && fogVisible[Math.round(d.x)]?.[Math.round(d.y)])
        .map(wd => {
          const { isoX, isoY } = tileToSvg(wd.x, wd.y);
          return (
            <g
              key={`wd-${wd.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackWitchDoctor(wd.id, e)}
            >
              {renderWitchDoctorBody(wd, isoX, isoY)}
            </g>
          );
        })}

      {/* Goblin Sappers */}
      {enemySappers
        .filter(
          s =>
            s.hp > 0 &&
            !s.exploded &&
            fogVisible[Math.round(s.x)]?.[Math.round(s.y)]
        )
        .map(s => {
          const { isoX, isoY } = tileToSvg(s.x, s.y);
          return (
            <g
              key={`sapper-${s.id}`}
              style={{ cursor: anySelected ? 'crosshair' : 'default' }}
              onContextMenu={e => handleAttackSapper(s.id, e)}
            >
              {renderSapperBody(s, isoX, isoY)}
            </g>
          );
        })}
    </>
  );
};
