// Movement commands for the selected units, spread into the current formation.

import { useCallback } from 'react';

import { GRID_SIZE, TILE_SIZE } from '../../game/constants';
import { aStar } from '../../game/pathfinding';
import { INITIAL_TILES, tileToSvg } from '../../game/map';
import { ACK_ATTACK, ACK_MOVE, pickAck, Snd } from '../../game/sound';
import type { RTSGameContext } from '../context';
import { FORMATION_OFFSETS_BY_MODE } from '../formations';
import type { RTSHandlerContext } from './types';

export function useMoveCommands(ctx: RTSGameContext, ui: RTSHandlerContext) {
  const { addFloatingText, setWorkers } = ctx;
  const { formationModeRef, setMoveRing } = ui;

  const getFormationOffsets = () =>
    FORMATION_OFFSETS_BY_MODE[formationModeRef.current] ??
    FORMATION_OFFSETS_BY_MODE.cluster!;

  /** Issue a move command to selected workers using A*; spreads into formation when pure move */
  const commandMove = useCallback(
    (
      targetX: number,
      targetY: number,
      gathering?: import('../../game/types').WorkerState['gathering'],
      attacking?: import('../../game/types').WorkerState['attacking']
    ) => {
      // Flash move-target ring at destination (only for pure moves, not gather/attack)
      if (!gathering && !attacking) {
        const { isoX, isoY } = tileToSvg(targetX, targetY);
        setMoveRing({
          svgX: isoX + TILE_SIZE / 2,
          svgY: isoY + TILE_SIZE / 4,
          born: Date.now(),
        });
        Snd.move();
      }
      setWorkers(ws => {
        const selected = ws.filter(w => w.selected);
        // Voice acknowledgement — pick one speaker from selected units
        const speaker = selected[Math.floor(Math.random() * selected.length)];
        if (speaker) {
          const lines = attacking
            ? (ACK_ATTACK[speaker.unitType] ?? ACK_ATTACK.farmer)
            : (ACK_MOVE[speaker.unitType] ?? ACK_MOVE.farmer);
          const ack = pickAck(lines ?? []);
          if (ack)
            addFloatingText(
              Math.round(speaker.x),
              Math.round(speaker.y),
              ack,
              '#fde68a'
            );
        }
        let idx = 0;
        return ws.map(w => {
          if (!w.selected) return w;
          if (
            gathering &&
            (w.unitType === 'swordsman' ||
              w.unitType === 'catapult' ||
              w.unitType === 'trebuchet' ||
              w.unitType === 'hero' ||
              w.unitType === 'cavalry')
          )
            return w;
          const isFormation = !gathering && !attacking;
          const offset = isFormation
            ? (getFormationOffsets()[idx++] ?? { dx: 0, dy: 0 })
            : { dx: 0, dy: 0 };
          const tx = Math.max(0, Math.min(GRID_SIZE - 1, targetX + offset.dx));
          const ty = Math.max(0, Math.min(GRID_SIZE - 1, targetY + offset.dy));
          const dest =
            INITIAL_TILES[tx]?.[ty] === 'water'
              ? { x: targetX, y: targetY }
              : { x: tx, y: ty };
          const startTile = { x: Math.round(w.x), y: Math.round(w.y) };
          const rawPath = aStar(INITIAL_TILES, startTile, dest);
          const first = rawPath[0] ?? dest;
          return {
            ...w,
            movingTo: first,
            path: rawPath.slice(1),
            gathering: gathering ?? null,
            attacking: attacking ?? null,
            repairing: null,
            attackMove: false,
            attackMoveTarget: null,
            patrol: null,
            holdPosition: false,
            waypoints: [],
            state: 'moving',
          };
        });
      });
    },
    [addFloatingText]
  );

  // Shift+right-click: append waypoint to queue
  const commandQueueMove = useCallback((targetX: number, targetY: number) => {
    setWorkers(ws => {
      let idx = 0;
      return ws.map(w => {
        if (!w.selected) return w;
        const offset = getFormationOffsets()[idx++] ?? { dx: 0, dy: 0 };
        const tx = Math.max(0, Math.min(GRID_SIZE - 1, targetX + offset.dx));
        const ty = Math.max(0, Math.min(GRID_SIZE - 1, targetY + offset.dy));
        const dest =
          INITIAL_TILES[tx]?.[ty] === 'water'
            ? { x: targetX, y: targetY }
            : { x: tx, y: ty };
        // If unit is idle or has no movingTo, start moving immediately; otherwise append waypoint
        if (!w.movingTo && w.state !== 'moving') {
          const startTile = { x: Math.round(w.x), y: Math.round(w.y) };
          const rawPath = aStar(INITIAL_TILES, startTile, dest);
          return {
            ...w,
            movingTo: rawPath[0] ?? dest,
            path: rawPath.slice(1),
            gathering: null,
            attacking: null,
            repairing: null,
            patrol: null,
            waypoints: [],
            state: 'moving' as const,
          };
        }
        return { ...w, waypoints: [...(w.waypoints ?? []), dest] };
      });
    });
  }, []);

  return { commandMove, commandQueueMove };
}
