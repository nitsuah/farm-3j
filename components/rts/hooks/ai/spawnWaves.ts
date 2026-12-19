import {
  BARN_POS,
  BOSS_HP_MULTIPLIER,
  DEMOLISHER_FIRST_WAVE,
  DEMOLISHER_MAX_HP,
  ENEMY_BARN_POS,
  ENEMY_FLANK_POSITIONS,
  ENEMY_TOWER_MAX_HP,
  ENEMY_TOWER_POSITIONS,
  ENEMY_TOWER_SPAWN_WAVES,
  ENEMY_WALL_MAX_HP,
  ENEMY_WALL_SPAWN,
  GRID_SIZE,
  LURKER_FIRST_WAVE,
  LURKER_MAX_HP,
  NECROMANCER_FIRST_WAVE,
  NECROMANCER_MAX_HP,
  SAPPER_FIRST_WAVE,
  SAPPER_MAX_HP,
  SHAMAN_FIRST_WAVE,
  SHAMAN_MAX_HP,
  TROLL_FIRST_WAVE,
  TROLL_MAX_HP,
  WARCHIEF_FIRST_WAVE,
  WARCHIEF_MAX_HP,
  WARLORD_FIRST_WAVE,
  WARLORD_MAX_HP,
  WAR_RAM_FIRST_WAVE,
  WAR_RAM_MAX_HP,
  WITCH_DOCTOR_FIRST_WAVE,
  WITCH_DOCTOR_MAX_HP,
} from '../../game/constants';
import { INITIAL_TILES, tileDist } from '../../game/map';
import { aStar } from '../../game/pathfinding';
import { Snd } from '../../game/sound';
import type {
  EnemyGrunt,
  EnemyLurker,
  EnemyNecromancer,
  EnemySapper,
  EnemyShaman,
  EnemySiege,
  EnemyTroll,
  EnemyWarchief,
  EnemyTower,
  EnemyWarlord,
  EnemyWitchDoctor,
  PlacedBuilding,
} from '../../game/types';
import type { RTSGameContext } from '../context';
import { computeGruntHp, computeGruntCount } from '../spawnHelpers';
import { getWallTileSet } from '../../game/mapSelectors';

export function spawnTowers(ctx: RTSGameContext, wave: number): void {
  const towerIdx = ENEMY_TOWER_SPAWN_WAVES.indexOf(
    wave as (typeof ENEMY_TOWER_SPAWN_WAVES)[number]
  );
  const isBossWave = wave % 10 === 0;
  if (towerIdx >= 0 && !isBossWave) {
    const pos = ENEMY_TOWER_POSITIONS[towerIdx];
    if (pos) {
      ctx.setEnemyTowers((ts: EnemyTower[]) => [
        ...ts,
        {
          id: wave,
          x: pos.x,
          y: pos.y,
          hp: ENEMY_TOWER_MAX_HP,
          maxHp: ENEMY_TOWER_MAX_HP,
        },
      ]);
      ctx.setWaveAnnouncement(`⚔️ Wave ${wave} — ENEMY TOWER BUILT!`);
    }
  } else if (isBossWave) {
    ctx.setWaveAnnouncement(`💀 Wave ${wave} — WAR BULL INCOMING!`);
  } else {
    ctx.setWaveAnnouncement(
      `⚔️ Wave ${wave}${wave % 3 === 0 ? ' — DOUBLE ASSAULT!' : '!'}`
    );
  }
  window.setTimeout(() => ctx.setWaveAnnouncement(null), 3000);
}

export function spawnWalls(ctx: RTSGameContext, wave: number): void {
  const wallPositions = ENEMY_WALL_SPAWN[wave];
  if (wallPositions) {
    ctx.setEnemyTowers((ws: EnemyTower[]) => {
      const newWalls = wallPositions
        .filter(
          (pos: { x: number; y: number }) =>
            !ws.some((w: EnemyTower) => w.x === pos.x && w.y === pos.y)
        )
        .map((pos: { x: number; y: number }) => ({
          id: ctx.enemyWallIdRef.current++,
          x: pos.x,
          y: pos.y,
          hp: ENEMY_WALL_MAX_HP,
          maxHp: ENEMY_WALL_MAX_HP,
        }));
      return [...ws, ...newWalls];
    });
  }
}

export function spawnGrunts(
  ctx: RTSGameContext,
  wave: number,
  wallSet: Set<string>
): void {
  const diffHpMult = ctx.difficulty?.gruntHpMult ?? 1;
  const gruntHp = computeGruntHp(wave, diffHpMult);
  const isBossWave = wave % 10 === 0;

  if (isBossWave) {
    const bossHp = gruntHp * BOSS_HP_MULTIPLIER;
    const cx = Math.max(0, ENEMY_BARN_POS.x - 1);
    const cy = ENEMY_BARN_POS.y;
    const bossPath = aStar(
      INITIAL_TILES,
      { x: cx, y: cy },
      BARN_POS,
      true,
      wallSet
    );
    const boss: EnemyGrunt = {
      id: ctx.gruntIdRef.current++,
      x: cx,
      y: cy,
      hp: bossHp,
      maxHp: bossHp,
      movingTo: bossPath[0] ?? BARN_POS,
      path: bossPath.slice(1),
      state: 'moving',
      isBoss: true,
    };
    ctx.setEnemyGrunts((gs: EnemyGrunt[]) => [...gs, boss]);
  }

  const count = computeGruntCount(wave);
  for (let i = 0; i < count; i++) {
    const ox = (i % 3) - 1;
    const oy = Math.floor(i / 3) % 2 === 0 ? 1 : -1;
    const cx = Math.max(0, Math.min(GRID_SIZE - 1, ENEMY_BARN_POS.x + ox));
    const cy = Math.max(0, Math.min(GRID_SIZE - 1, ENEMY_BARN_POS.y + oy));
    const path = aStar(
      INITIAL_TILES,
      { x: cx, y: cy },
      BARN_POS,
      true,
      wallSet
    );
    const grunt: EnemyGrunt = {
      id: ctx.gruntIdRef.current++,
      x: cx,
      y: cy,
      hp: gruntHp,
      maxHp: gruntHp,
      movingTo: path[0] ?? BARN_POS,
      path: path.slice(1),
      state: 'moving',
    };
    ctx.setEnemyGrunts((gs: EnemyGrunt[]) => [...gs, grunt]);
  }

  if (wave >= 8 && wave % 4 === 0) {
    ENEMY_FLANK_POSITIONS.forEach((fp: { x: number; y: number }) => {
      const fPath = aStar(INITIAL_TILES, fp, BARN_POS, true, wallSet);
      const flankGrunt: EnemyGrunt = {
        id: ctx.gruntIdRef.current++,
        x: fp.x,
        y: fp.y,
        hp: gruntHp,
        maxHp: gruntHp,
        movingTo: fPath[0] ?? BARN_POS,
        path: fPath.slice(1),
        state: 'moving',
      };
      ctx.setEnemyGrunts((gs: EnemyGrunt[]) => [...gs, flankGrunt]);
    });
    ctx.addFloatingText(BARN_POS.x, BARN_POS.y, '⚠ FLANKING!', '#f97316');
  }
}

export function spawnSiegeUnits(
  ctx: RTSGameContext,
  wave: number,
  wallSet: Set<string>
): void {
  if (wave >= WAR_RAM_FIRST_WAVE && wave % 3 === 0) {
    const rx = Math.max(0, ENEMY_BARN_POS.x - 2);
    const ry = ENEMY_BARN_POS.y;
    const nearestBuilding = ctx.placedBuildingsRef.current
      .filter((b: PlacedBuilding) => b.hp > 0)
      .reduce<PlacedBuilding | null>(
        (best, b) =>
          !best || tileDist(rx, ry, b.x, b.y) < tileDist(rx, ry, best.x, best.y)
            ? b
            : best,
        null
      );
    const ramDest = nearestBuilding ?? BARN_POS;
    const ramPath = aStar(
      INITIAL_TILES,
      { x: rx, y: ry },
      { x: ramDest.x, y: ramDest.y },
      true,
      wallSet
    );
    const ram: EnemySiege = {
      id: ctx.siegeIdRef.current++,
      x: rx,
      y: ry,
      hp: WAR_RAM_MAX_HP,
      maxHp: WAR_RAM_MAX_HP,
      movingTo: ramPath[0] ?? { x: ramDest.x, y: ramDest.y },
      path: ramPath.slice(1),
      state: 'moving',
      targetBuildingId: nearestBuilding?.id ?? -1,
    };
    ctx.setEnemySiege((prev: EnemySiege[]) => [...prev, ram]);
    ctx.setWaveAnnouncement(`🪵 Wave ${wave} — WAR RAM INCOMING!`);
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 3000);
  }

  if (wave >= DEMOLISHER_FIRST_WAVE && wave % 4 === 0) {
    const dx = Math.max(0, ENEMY_BARN_POS.x - 2);
    const dy = ENEMY_BARN_POS.y + 1;
    const nearestBuilding2 = ctx.placedBuildingsRef.current
      .filter((b: PlacedBuilding) => b.hp > 0)
      .reduce<PlacedBuilding | null>(
        (best, b) =>
          !best || tileDist(dx, dy, b.x, b.y) < tileDist(dx, dy, best.x, best.y)
            ? b
            : best,
        null
      );
    const dDest = nearestBuilding2 ?? BARN_POS;
    const dPath = aStar(
      INITIAL_TILES,
      { x: dx, y: dy },
      { x: dDest.x, y: dDest.y },
      true,
      wallSet
    );
    const demolisher: EnemySiege = {
      id: ctx.siegeIdRef.current++,
      x: dx,
      y: dy,
      hp: DEMOLISHER_MAX_HP,
      maxHp: DEMOLISHER_MAX_HP,
      movingTo: dPath[0] ?? { x: dDest.x, y: dDest.y },
      path: dPath.slice(1),
      state: 'moving',
      targetBuildingId: nearestBuilding2?.id ?? -1,
      siegeType: 'demolisher',
    };
    ctx.setEnemySiege((prev: EnemySiege[]) => [...prev, demolisher]);
    ctx.setWaveAnnouncement(
      `💣 Wave ${wave} — DEMOLISHER! Protect your buildings!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 3500);
  }
}

export function spawnSupportUnits(
  ctx: RTSGameContext,
  wave: number,
  wallSet: Set<string>
): void {
  if (wave >= SHAMAN_FIRST_WAVE && wave % 4 === 0) {
    const sx = Math.max(0, ENEMY_BARN_POS.x - 1);
    const sy = Math.max(0, ENEMY_BARN_POS.y - 1);
    const shamanPath = aStar(
      INITIAL_TILES,
      { x: sx, y: sy },
      BARN_POS,
      true,
      wallSet
    );
    const shaman: EnemyShaman = {
      id: ctx.shamanIdRef.current++,
      x: sx,
      y: sy,
      hp: SHAMAN_MAX_HP,
      maxHp: SHAMAN_MAX_HP,
      movingTo: shamanPath[0] ?? BARN_POS,
      path: shamanPath.slice(1),
      state: 'moving',
    };
    ctx.setEnemyShamans((ss: EnemyShaman[]) => [...ss, shaman]);
    ctx.setWaveAnnouncement(
      `🧙 Wave ${wave} — SHAMAN SPAWNS! Kill the healer!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 3000);
  }

  if (wave >= TROLL_FIRST_WAVE && wave % 5 === 0) {
    const tx2 = Math.max(0, ENEMY_BARN_POS.x - 1);
    const ty2 = Math.max(0, ENEMY_BARN_POS.y + 1);
    const troll: EnemyTroll = {
      id: ctx.trollIdRef.current++,
      x: tx2,
      y: ty2,
      hp: TROLL_MAX_HP,
      maxHp: TROLL_MAX_HP,
      movingTo: null,
      path: [],
      state: 'moving',
      targetType: 'barn',
      targetId: null,
    };
    ctx.setEnemyTrolls((ts: EnemyTroll[]) => [...ts, troll]);
    ctx.setWaveAnnouncement(
      `🏹 Wave ${wave} — TROLL ARCHER! Flank with cavalry!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 3000);
  }

  if (wave >= SAPPER_FIRST_WAVE && wave % 6 === 0) {
    const sx2 = Math.max(0, ENEMY_BARN_POS.x - 2);
    const sy2 = ENEMY_BARN_POS.y;
    const wallSet2 = getWallTileSet(ctx.placedBuildingsRef.current);
    const nearestWall = ctx.placedBuildingsRef.current
      .filter((b: PlacedBuilding) => b.type === 'wall' && b.hp > 0)
      .sort(
        (a, b2) => tileDist(sx2, sy2, a.x, a.y) - tileDist(sx2, sy2, b2.x, b2.y)
      )[0];
    const sapperTarget = nearestWall ?? BARN_POS;
    const sapperPath = aStar(
      INITIAL_TILES,
      { x: sx2, y: sy2 },
      { x: sapperTarget.x, y: sapperTarget.y },
      true,
      wallSet2
    );
    const sapper: EnemySapper = {
      id: ctx.sapperIdRef.current++,
      x: sx2,
      y: sy2,
      hp: SAPPER_MAX_HP,
      maxHp: SAPPER_MAX_HP,
      movingTo: sapperPath[0] ?? { x: sapperTarget.x, y: sapperTarget.y },
      path: sapperPath.slice(1),
      targetX: sapperTarget.x,
      targetY: sapperTarget.y,
      exploded: false,
    };
    ctx.setEnemySappers((ss: EnemySapper[]) => [...ss, sapper]);
    ctx.setWaveAnnouncement(
      `💥 Wave ${wave} — GOBLIN SAPPER! Kill it before it reaches your walls!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 4000);
  }
}

export function spawnMagicUnits(
  ctx: RTSGameContext,
  wave: number,
  wallSet: Set<string>
): void {
  if (wave >= NECROMANCER_FIRST_WAVE && wave % 5 === 0) {
    const nx = Math.max(0, ENEMY_BARN_POS.x - 2);
    const ny = ENEMY_BARN_POS.y - 1;
    const nPath = aStar(
      INITIAL_TILES,
      { x: nx, y: ny },
      BARN_POS,
      true,
      wallSet
    );
    const necro: EnemyNecromancer = {
      id: ctx.necromancerIdRef.current++,
      x: nx,
      y: ny,
      hp: NECROMANCER_MAX_HP,
      maxHp: NECROMANCER_MAX_HP,
      movingTo: nPath[0] ?? BARN_POS,
      path: nPath.slice(1),
      state: 'moving',
    };
    ctx.setEnemyNecromancers((ns: EnemyNecromancer[]) => [...ns, necro]);
    ctx.setWaveAnnouncement(
      `💀 Wave ${wave} — NECROMANCER! Kill it before it raises the dead!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 4000);
  }

  if (wave >= WITCH_DOCTOR_FIRST_WAVE && wave % 3 === 2) {
    const wdx = Math.max(0, ENEMY_BARN_POS.x - 1);
    const wdy = Math.max(0, ENEMY_BARN_POS.y - 2);
    const wdPath = aStar(
      INITIAL_TILES,
      { x: wdx, y: wdy },
      BARN_POS,
      true,
      wallSet
    );
    const wd: EnemyWitchDoctor = {
      id: ctx.witchDoctorIdRef.current++,
      x: wdx,
      y: wdy,
      hp: WITCH_DOCTOR_MAX_HP,
      maxHp: WITCH_DOCTOR_MAX_HP,
      movingTo: wdPath[0] ?? BARN_POS,
      path: wdPath.slice(1),
      state: 'moving',
    };
    ctx.setEnemyWitchDoctors((prev: EnemyWitchDoctor[]) => [...prev, wd]);
    ctx.setWaveAnnouncement(
      `🔮 Wave ${wave} — WITCH DOCTOR! Kill it or grunts go berserk!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 4000);
  }

  if (wave >= WARCHIEF_FIRST_WAVE && wave % 8 === 2) {
    const wx2 = Math.max(0, ENEMY_BARN_POS.x - 1);
    const wy2 = ENEMY_BARN_POS.y + 1;
    const wPath = aStar(
      INITIAL_TILES,
      { x: wx2, y: wy2 },
      BARN_POS,
      true,
      wallSet
    );
    const warchief: EnemyWarchief = {
      id: ctx.warchiefIdRef.current++,
      x: wx2,
      y: wy2,
      hp: WARCHIEF_MAX_HP,
      maxHp: WARCHIEF_MAX_HP,
      movingTo: wPath[0] ?? BARN_POS,
      path: wPath.slice(1),
      state: 'moving',
      lastStompAt: 0,
    };
    ctx.setEnemyWarchiefs((ws2: EnemyWarchief[]) => [...ws2, warchief]);
    ctx.setWaveAnnouncement(
      `👑 Wave ${wave} — WARCHIEF! Dangerous — he stomps and stuns your units!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 5000);
  }

  if (wave >= WARLORD_FIRST_WAVE && (wave - WARLORD_FIRST_WAVE) % 10 === 0) {
    const wlx = Math.max(0, ENEMY_BARN_POS.x - 2);
    const wly = ENEMY_BARN_POS.y + 2;
    const wlPath = aStar(
      INITIAL_TILES,
      { x: wlx, y: wly },
      BARN_POS,
      true,
      wallSet
    );
    const warlord: EnemyWarlord = {
      id: ctx.warlordIdRef.current++,
      x: wlx,
      y: wly,
      hp: WARLORD_MAX_HP,
      maxHp: WARLORD_MAX_HP,
      movingTo: wlPath[0] ?? BARN_POS,
      path: wlPath.slice(1),
      state: 'moving',
      lastWarCryAt: 0,
      lastShieldBashAt: 0,
    };
    ctx.setEnemyWarlords((wls: EnemyWarlord[]) => [...wls, warlord]);
    ctx.setWaveAnnouncement(
      `⚔ Wave ${wave} — WARLORD! A dread champion approaches — he War Cries and Shield Bashes!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 6000);
  }
}

export function spawnLurkers(
  ctx: RTSGameContext,
  wave: number,
  wallSet: Set<string>
): void {
  if (wave >= LURKER_FIRST_WAVE && (wave - LURKER_FIRST_WAVE) % 2 === 0) {
    const lurkerCount =
      2 + Math.min(3, Math.floor((wave - LURKER_FIRST_WAVE) / 6));
    const lurkerPositions = ENEMY_FLANK_POSITIONS.slice(
      0,
      Math.min(lurkerCount, ENEMY_FLANK_POSITIONS.length)
    );
    lurkerPositions.forEach((fp: { x: number; y: number }) => {
      const lkPath = aStar(INITIAL_TILES, fp, BARN_POS, true, wallSet);
      const lurker: EnemyLurker = {
        id: ctx.lurkerIdRef.current++,
        x: fp.x,
        y: fp.y,
        hp: LURKER_MAX_HP,
        maxHp: LURKER_MAX_HP,
        movingTo: lkPath[0] ?? BARN_POS,
        path: lkPath.slice(1),
        state: 'moving',
      };
      ctx.setEnemyLurkers((lks: EnemyLurker[]) => [...lks, lurker]);
    });
    if (wave >= LURKER_FIRST_WAVE + 10) {
      const lx = Math.max(0, ENEMY_BARN_POS.x - 1);
      const ly = Math.max(0, ENEMY_BARN_POS.y - 1);
      const lPath = aStar(
        INITIAL_TILES,
        { x: lx, y: ly },
        BARN_POS,
        true,
        wallSet
      );
      const extraLurker: EnemyLurker = {
        id: ctx.lurkerIdRef.current++,
        x: lx,
        y: ly,
        hp: LURKER_MAX_HP,
        maxHp: LURKER_MAX_HP,
        movingTo: lPath[0] ?? BARN_POS,
        path: lPath.slice(1),
        state: 'moving',
      };
      ctx.setEnemyLurkers((lks: EnemyLurker[]) => [...lks, extraLurker]);
    }
    Snd.lurkerShriek();
    ctx.setWaveAnnouncement(
      `🦇 Wave ${wave} — NIGHT LURKERS! Fast flankers strike from the shadows!`
    );
    window.setTimeout(() => ctx.setWaveAnnouncement(null), 4500);
  }
}

export function buildWavePreview(
  ctx: RTSGameContext,
  wave: number,
  nextDelay: number
): void {
  if (ctx.previewTimerRef.current) clearTimeout(ctx.previewTimerRef.current);
  const previewWave = wave + 1;
  const previewDelay = Math.max(0, nextDelay - 6000);
  ctx.previewTimerRef.current = window.setTimeout(() => {
    if (ctx.gameOverRef.current) return;
    const gruntCount = computeGruntCount(previewWave);
    const parts: string[] = [`${gruntCount} Grunts`];
    if (previewWave >= 8 && previewWave % 4 === 0)
      parts.push('2 Flanking Grunts');
    if (previewWave % 10 === 0) parts.push('1 WAR BULL 🐂');
    if (previewWave >= 8 && previewWave % 4 === 0) parts.push('1 Shaman 🧙');
    if (previewWave >= 12 && previewWave % 3 === 2)
      parts.push('1 Witch Doctor 🔮');
    if (previewWave >= 10 && previewWave % 5 === 0) parts.push('1 Troll 🏹');
    if (previewWave >= 12 && previewWave % 6 === 0) parts.push('1 Sapper 💥');
    if (previewWave >= 14 && previewWave % 4 === 0)
      parts.push('1 Demolisher 💣');
    if (previewWave >= 16 && previewWave % 5 === 0)
      parts.push('1 Necromancer 💀');
    if (previewWave >= WARCHIEF_FIRST_WAVE && previewWave % 8 === 2)
      parts.push('1 WARCHIEF 👑');
    if (
      previewWave >= WARLORD_FIRST_WAVE &&
      (previewWave - WARLORD_FIRST_WAVE) % 10 === 0
    )
      parts.push('1 ⚔ WARLORD ⚔');
    if (previewWave >= 6 && previewWave % 3 === 0) parts.push('1 War Ram 🪵');
    if (
      previewWave >= LURKER_FIRST_WAVE &&
      (previewWave - LURKER_FIRST_WAVE) % 2 === 0
    )
      parts.push('2+ 🦇 Night Lurkers');
    ctx.setWavePreview(`⚠ INCOMING Wave ${previewWave}: ${parts.join(', ')}`);
    window.setTimeout(() => ctx.setWavePreview(null), 5500);
  }, previewDelay);
}
