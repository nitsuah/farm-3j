// Seeded matches for the gameplay journeys: write a save, Continue it, act on
// the map by tile, and read the outcome back from the game's own save.
import type { CDPSession, Page } from '@playwright/test';

import {
  BARN_POS,
  BUILDING_MAX_HP,
  GRID_SIZE,
  TILE_SIZE,
} from '../../components/rts/game/constants';
import { tileToSvg } from '../../components/rts/game/map';
import type {
  BuildingType,
  PlacedBuilding,
  SaveData,
  SaveWorker,
  UnitType,
} from '../../components/rts/game/types';
import { expect, test, trackPageErrors } from './farm3j';

const KEY = 'farm3j_rts_v2_slot0';

/** Page errors, console errors and failed requests, for the journey to assert on. */
export function trackDiagnostics(page: Page): string[] {
  const problems = trackPageErrors(page);
  page.on('console', m => {
    // Failed loads are reported below, with their URL.
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource'))
      problems.push(`console: ${m.text()}`);
  });
  page.on('response', r => {
    // The fixture itself answers 404 for "no cloud save yet".
    const noCloudSave =
      r.status() === 404 && /\/api\/(saves|highscores)\?/.test(r.url());
    if (r.status() >= 400 && !noCloudSave)
      problems.push(`response: ${r.status()} ${r.url()}`);
  });
  page.on('requestfailed', r => {
    const reason = r.failure()?.errorText ?? '';
    // Fonts are blocked on purpose.
    if (/fonts\.(googleapis|gstatic)/.test(r.url())) return;
    // A reload drops the favicon and any navigation still in flight.
    const dropped =
      r.isNavigationRequest() ||
      /\/icon\.svg\?/.test(r.url()) ||
      // A cloud save still being sent; the local copy is already written.
      (r.method() === 'POST' && /\/api\/saves$/.test(r.url()));
    if (dropped && /ERR_ABORTED/.test(reason)) return;
    problems.push(`request: ${r.method()} ${r.url()} ${reason}`);
  });
  return problems;
}

export function unit(
  id: number,
  unitType: UnitType,
  x: number,
  y: number,
  extra: Partial<SaveWorker> = {}
): SaveWorker {
  return {
    id,
    unitType,
    x,
    y,
    hp: 100,
    maxHp: 100,
    group: null,
    state: 'idle',
    gathering: null,
    ...extra,
  };
}

export function scenario(overrides: Partial<SaveData> = {}): SaveData {
  return {
    version: 1,
    resources: { gold: 500, lumber: 500, stone: 500, food: 2, foodCap: 20 },
    workers: [unit(1, 'farmer', 3, 4), unit(2, 'swordsman', 5, 3)],
    trees: [{ x: 6, y: 4, amount: 100 }],
    goldMines: [{ x: 4, y: 6, amount: 100 }],
    stoneNodes: [{ x: 6, y: 6, amount: 100 }],
    placedBuildings: [],
    buildingNextId: 1,
    farmhouse: { built: true, level: 1 },
    upgrades: { sharperTools: 0, swiftHarvest: 0, ironWill: 0 },
    wave: 0,
    killCount: 0,
    totalGold: 0,
    totalLumber: 0,
    totalStone: 0,
    playerBarnHp: 300,
    enemyBarnHp: 200,
    rallyPoint: null,
    fogExplored: Array.from({ length: GRID_SIZE }, () =>
      Array<boolean>(GRID_SIZE).fill(true)
    ),
    difficultyId: 'easy',
    ...overrides,
  };
}

/** Keep a screenshot of a key state in the run's evidence bundle. */
export async function milestone(page: Page, name: string) {
  const path = test.info().outputPath(`${name}.png`);
  await page.screenshot({ path });
  await test.info().attach(name, { path, contentType: 'image/png' });
}

/** Continue the scenario from slot 1. The match starts paused. */
export async function load(page: Page, save: SaveData) {
  // Seed once: a later reload must see what the game itself saved.
  await page.goto('/rtsfarm/play');
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key!, value!),
    [KEY, JSON.stringify(save)]
  );
  await resume(page);
}

/** Reload the page and Continue from what is in slot 1. */
export async function resume(page: Page) {
  await page.reload();
  await page.getByRole('button', { name: /Continue(?! anyway)/ }).click();
  const quickStart = page.getByRole('button', { name: 'Got it' });
  const saveButton = page.getByRole('button', { name: 'Save game' });
  await expect(quickStart.or(saveButton).first()).toBeVisible();
  if (await quickStart.isVisible()) await quickStart.click();
  await expect(map(page)).toBeVisible();
}

export const map = (page: Page) => page.locator('svg[viewBox].select-none');

/**
 * Click a top-bar button without moving the pointer there: the bar is in the
 * edge-scroll zone, and hovering it would drift the camera.
 */
const clickHud = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).dispatchEvent('click');

/** Save the game and read it back. */
export async function state(page: Page): Promise<SaveData> {
  await clickHud(page, 'Save game');
  return page.evaluate(
    key => JSON.parse(localStorage.getItem(key)!) as SaveData,
    KEY
  );
}

export const worker = async (page: Page, id: number) =>
  (await state(page)).workers.find(w => w.id === id)!;

async function onScreen(page: Page, svgX: number, svgY: number) {
  return map(page).evaluate(
    (svg, [x, y]) => {
      const p = new DOMPoint(x, y).matrixTransform(
        (svg as SVGSVGElement).getScreenCTM()!
      );
      return { x: p.x, y: p.y };
    },
    [svgX, svgY]
  );
}

/** Screen position of the middle of a tile. */
export function tileAt(page: Page, tx: number, ty: number) {
  const { isoX, isoY } = tileToSvg(tx, ty);
  return onScreen(page, isoX + TILE_SIZE, isoY + TILE_SIZE / 2);
}

/** Screen position of the body of a unit standing on a tile. */
export function unitAt(page: Page, tx: number, ty: number) {
  const { isoX, isoY } = tileToSvg(tx, ty);
  return onScreen(page, isoX + TILE_SIZE / 2, isoY + 18);
}

export async function selectUnit(page: Page, w: SaveWorker, ctrl = false) {
  const p = await unitAt(page, w.x, w.y);
  if (ctrl) await page.keyboard.down('Control');
  await page.mouse.click(p.x, p.y);
  if (ctrl) await page.keyboard.up('Control');
}

export async function orderTo(page: Page, tx: number, ty: number) {
  const p = await tileAt(page, tx, ty);
  await page.mouse.click(p.x, p.y, { button: 'right' });
}

export async function selectBarn(page: Page) {
  const p = await tileAt(page, BARN_POS.x, BARN_POS.y);
  await page.mouse.click(p.x, p.y);
}

/** Start or resume the simulation at 1x. */
export async function play(page: Page) {
  await clickHud(page, '▶');
}

type Point = { x: number; y: number };

/**
 * Move fingers from `from` to `to` through real browser touch events, resting
 * them for `holdMs` first.
 */
export async function gesture(
  cdp: CDPSession,
  from: Point[],
  to: Point[],
  holdMs = 0
) {
  const send = (type: string, points: Point[]) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: points.map((p, id) => ({ ...p, id })),
    });
  await send('touchStart', from);
  if (holdMs) await new Promise(done => setTimeout(done, holdMs));
  for (let i = 1; i <= 5; i++) {
    await send(
      'touchMove',
      from.map((p, n) => ({
        x: p.x + ((to[n]!.x - p.x) * i) / 5,
        y: p.y + ((to[n]!.y - p.y) * i) / 5,
      }))
    );
  }
  await send('touchEnd', []);
}

/** A finished building on the map, ready to seed. */
export function building(
  id: number,
  type: BuildingType,
  x: number,
  y: number
): PlacedBuilding {
  const maxHp = BUILDING_MAX_HP[type];
  return { id, type, x, y, hp: maxHp, maxHp, constructing: false };
}
