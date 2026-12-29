// Canvas versions of the player-unit SVG in WorkersLayer and
// units/renderWorkerBody (#504). Same coordinates and colours, in map viewBox
// units. No React here, so these can be tested against a recording context.
import { HERO_SHOUT_RADIUS, TILE_SIZE } from '../game/constants';
import { tileDist, tileToSvg } from '../game/map';
import type { WorkerState } from '../game/types';

export type Ctx = CanvasRenderingContext2D;

export interface Paint {
  fill?: string;
  stroke?: string;
  width?: number;
  dash?: number[];
  alpha?: number;
}

const paint = (ctx: Ctx, p: Paint, path: () => void) => {
  ctx.save();
  if (p.alpha !== undefined) ctx.globalAlpha *= p.alpha;
  ctx.beginPath();
  path();
  if (p.fill) {
    ctx.fillStyle = p.fill;
    ctx.fill();
  }
  if (p.stroke) {
    ctx.strokeStyle = p.stroke;
    ctx.lineWidth = p.width ?? 1;
    ctx.setLineDash(p.dash ?? []);
    ctx.stroke();
  }
  ctx.restore();
};

export const ellipse = (
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  p: Paint
) => paint(ctx, p, () => ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2));

export const circle = (ctx: Ctx, cx: number, cy: number, r: number, p: Paint) =>
  ellipse(ctx, cx, cy, r, r, p);

const rect = (
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  p: Paint,
  rx = 0
) =>
  paint(ctx, p, () => {
    if (rx) ctx.roundRect(x, y, w, h, rx);
    else ctx.rect(x, y, w, h);
  });

const line = (
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke: string,
  width: number
) =>
  paint(ctx, { stroke, width }, () => {
    ctx.lineCap = 'round';
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  });

/** Centred text on the alphabetic baseline, like SVG textAnchor="middle". */
export const label = (
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  size: number,
  fill = '#000',
  bold = false
) => {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
};

export function drawHpBar(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  pct: number,
  fill: string
) {
  rect(ctx, x, y, width, height, { fill: '#1e293b' });
  rect(ctx, x, y, width * Math.max(0, pct), height, { fill });
}

export function drawSelectionRing(
  ctx: Ctx,
  w: WorkerState,
  cx: number,
  isoY: number
) {
  const siege = w.unitType === 'catapult' || w.unitType === 'trebuchet';
  const colour: Partial<Record<WorkerState['unitType'], string>> = {
    hero: '#fbbf24',
    catapult: '#ea580c',
    trebuchet: '#92400e',
    swordsman: '#f87171',
  };
  ellipse(
    ctx,
    cx,
    isoY + 32,
    w.unitType === 'hero' ? 26 : siege ? 28 : 22,
    10,
    { stroke: colour[w.unitType] ?? '#38bdf8', width: 3 }
  );
}

function drawCavalry(ctx: Ctx, w: WorkerState, cx: number, y: number) {
  const coat =
    w.state === 'attacking' ? '#b45309' : w.sprinting ? '#f59e0b' : '#d97706';
  if (w.sprinting)
    ellipse(ctx, cx, y + 22, 28, 17, {
      stroke: '#f59e0b',
      width: 2,
      dash: [4, 2],
      alpha: 0.8,
    });
  ellipse(ctx, cx, y + 22, 22, 14, {
    fill: coat,
    stroke: '#78350f',
    width: 2.5,
  });
  ellipse(ctx, cx + 18, y + 12, 10, 8, {
    fill: coat,
    stroke: '#78350f',
    width: 2,
  });
  line(ctx, cx - 12, y + 30, cx - 12, y + 44, '#92400e', 4);
  line(ctx, cx + 4, y + 30, cx + 4, y + 44, '#92400e', 4);
  circle(ctx, cx + 4, y + 8, 8, {
    fill: '#fbbf24',
    stroke: '#78350f',
    width: 2,
  });
  label(ctx, '⚔️', cx + 4, y + 12, 10);
  if (w.sprinting) label(ctx, '⚡', cx - 18, y + 8, 14);
}

function drawCatapult(ctx: Ctx, cx: number, y: number) {
  rect(
    ctx,
    cx - 20,
    y + 6,
    40,
    18,
    { fill: '#78350f', stroke: '#92400e', width: 2 },
    3
  );
  const wheel = { fill: '#1c1917', stroke: '#92400e', width: 2 };
  circle(ctx, cx - 14, y + 26, 7, wheel);
  circle(ctx, cx + 14, y + 26, 7, wheel);
  line(ctx, cx, y + 14, cx - 6, y - 8, '#a16207', 3);
  circle(ctx, cx - 8, y - 12, 5, {
    fill: '#6b7280',
    stroke: '#374151',
    width: 1.5,
  });
}

function drawTrebuchet(ctx: Ctx, cx: number, y: number) {
  rect(
    ctx,
    cx - 26,
    y + 10,
    52,
    14,
    { fill: '#44231a', stroke: '#6b3d2e', width: 2 },
    2
  );
  const wheel = { fill: '#1c1917', stroke: '#6b3d2e', width: 2 };
  circle(ctx, cx - 18, y + 28, 9, wheel);
  circle(ctx, cx + 18, y + 28, 9, wheel);
  rect(
    ctx,
    cx - 6,
    y + 2,
    12,
    10,
    { fill: '#92400e', stroke: '#78350f', width: 1.5 },
    1
  );
  line(ctx, cx, y + 6, cx + 14, y - 18, '#92400e', 4);
  circle(ctx, cx + 18, y - 22, 6, {
    fill: '#9ca3af',
    stroke: '#374151',
    width: 1.5,
  });
  label(ctx, 'TREBUCHET', cx, y + 44, 7, '#fde68a', true);
}

function drawFootUnit(ctx: Ctx, w: WorkerState, cx: number, y: number) {
  const hero = w.unitType === 'hero';
  const sword = w.unitType === 'swordsman';
  const attacking = w.state === 'attacking';
  const fill = hero
    ? attacking
      ? '#92400e'
      : '#78350f'
    : sword
      ? attacking
        ? '#dc2626'
        : '#7f1d1d'
      : attacking
        ? '#fca5a5'
        : w.state === 'gathering'
          ? '#fde68a'
          : '#fbbf24';
  circle(ctx, cx, y + 18, hero ? 22 : 18, {
    fill,
    stroke: hero ? '#fbbf24' : sword ? '#450a0a' : '#78350f',
    width: hero ? 4 : 3,
  });
  if (hero) {
    paint(ctx, { fill: '#fbbf24', stroke: '#b45309', width: 1.5 }, () => {
      ctx.moveTo(cx - 10, y - 6);
      ctx.lineTo(cx - 4, y - 16);
      ctx.lineTo(cx, y - 10);
      ctx.lineTo(cx + 4, y - 16);
      ctx.lineTo(cx + 10, y - 6);
      ctx.closePath();
    });
    label(ctx, 'BARNABAS', cx, y + 44, 8, '#fde68a', true);
  }
  label(ctx, hero ? '🦸' : sword ? '⚔️' : '👨‍🌾', cx, y + 26, hero ? 18 : 16);
}

export interface WorkerScene {
  workers: WorkerState[];
  deadWorkerPositions: { x: number; y: number; t: number; unitType: string }[];
  fogVisible: boolean[][];
  battleShoutUntil: number;
  /** worker id -> time of the last hit */
  hits: ReadonlyMap<number, number>;
  now: number;
}

/** Corpses, then every worker with its rings, body, bars and badges. */
export function drawWorkers(ctx: Ctx, scene: WorkerScene) {
  const { workers, now } = scene;
  const hero = workers.find(w => w.unitType === 'hero' && w.hp > 0);
  const half = TILE_SIZE / 2;

  for (const p of scene.deadWorkerPositions) {
    if (now - p.t >= 6000 || !scene.fogVisible[p.x]?.[p.y]) continue;
    const { isoX, isoY } = tileToSvg(p.x, p.y);
    ctx.save();
    ctx.globalAlpha = 0.5 - ((now - p.t) / 6000) * 0.4;
    ellipse(ctx, isoX + half, isoY + 28, 14, 7, { fill: '#6b7280' });
    const icons: Record<string, string> = {
      hero: '🦸',
      swordsman: '⚔️',
      cavalry: '🐴',
    };
    label(ctx, icons[p.unitType] ?? '💀', isoX + half, isoY + 32, 10);
    ctx.restore();
  }

  for (const w of workers) {
    const { isoX, isoY: y } = tileToSvg(w.x, w.y);
    const cx = isoX + half;
    const near = hero ? tileDist(w.x, w.y, hero.x, hero.y) : Infinity;
    const farmer = w.unitType === 'farmer';

    if (w.unitType !== 'hero' && near <= 3)
      ellipse(ctx, cx, y + 32, 26, 12, {
        stroke: '#fbbf24',
        width: 1.5,
        dash: [3, 2],
        alpha: 0.6,
      });
    if (scene.battleShoutUntil > now && near <= HERO_SHOUT_RADIUS)
      ellipse(ctx, cx, y + 32, 30, 14, {
        stroke: '#fb923c',
        width: 2,
        dash: [5, 3],
        alpha: 0.85,
      });
    if (w.selected) drawSelectionRing(ctx, w, cx, y);
    else if (
      w.hp > 0 &&
      farmer &&
      w.state === 'idle' &&
      !w.gathering &&
      !w.attacking &&
      !w.repairing
    )
      ellipse(ctx, cx, y + 32, 20, 9, {
        stroke: '#f97316',
        width: 1.5,
        dash: [3, 2],
        alpha: 0.7,
      });

    const hit = scene.hits.get(w.id);
    const age = hit ? now - hit : Infinity;
    if (age < 200)
      ellipse(ctx, cx, y + 18, 20, 14, {
        fill: '#ef4444',
        alpha: 0.45 * (1 - age / 200),
      });
    if (w.holdPosition) label(ctx, '🛡️', cx + 14, y - 2, 12);

    if (w.unitType === 'cavalry') drawCavalry(ctx, w, cx, y);
    else if (w.unitType === 'catapult') drawCatapult(ctx, cx, y);
    else if (w.unitType === 'trebuchet') drawTrebuchet(ctx, cx, y);
    else drawFootUnit(ctx, w, cx, y);

    const hp = w.hp / w.maxHp;
    drawHpBar(
      ctx,
      cx - 16,
      y - 4,
      32,
      4,
      hp,
      hp > 0.5 ? '#4ade80' : hp > 0.25 ? '#fbbf24' : '#ef4444'
    );
    if (w.level > 0)
      label(ctx, '⭐'.repeat(w.level), cx - 18, y - 6, 10, '#fbbf24');
    if (w.state === 'idle') {
      circle(ctx, cx + 18, y - 8, 8, {
        fill: farmer ? '#fbbf24' : '#fb923c',
        alpha: farmer ? 0.9 : 0.85,
      });
      label(ctx, '!', cx + 18, y - 4, 11, '#1e293b', true);
    }
    if (w.group !== null) {
      circle(ctx, cx + 14, y + 6, 9, {
        fill: '#1e293b',
        stroke: '#fbbf24',
        width: 1.5,
      });
      label(ctx, String(w.group), cx + 14, y + 10, 10, '#fde68a', true);
    }
    const { gold, lumber, stone } = w.carrying;
    if (gold > 0 || lumber > 0 || stone > 0)
      label(
        ctx,
        `${gold > 0 ? `🪙${gold}` : ''}${lumber > 0 ? `🌲${lumber}` : ''}${stone > 0 ? `🪨${stone}` : ''}`,
        cx,
        y + 48,
        12,
        '#fde68a'
      );
  }
}
