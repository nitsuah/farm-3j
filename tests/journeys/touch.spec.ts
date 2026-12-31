// Touch-only play on a phone (#516): tap to select and order, drag to pan,
// pinch to zoom, hold and drag to box units, tap the minimap. The live map is asserted by behaviour only.
import type { Page } from '@playwright/test';

import { test, expect, step, trackPageErrors } from './farm3j';
import {
  gesture,
  load,
  map,
  milestone,
  play,
  scenario,
  state,
  tileAt,
  trackDiagnostics,
  unit,
  unitAt,
  worker,
} from './scenario';

test.use({ hasTouch: true, isMobile: true });

const startGame = async (page: Page) => {
  await page.goto('/rtsfarm/play');
  await page
    .getByRole('button', { name: /New Game/ })
    .first()
    .tap();
  await page.getByRole('button', { name: /Easy/ }).tap();
};

/** The map's translate() scale(), which pan and zoom write to. */
const view = (page: Page) =>
  page.locator('svg[viewBox].touch-none').evaluate(svg => svg.style.transform);

test(
  'phone player in landscape selects, orders, pans and zooms by touch',
  { tag: ['@feature:touch-controls'] },
  async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    const errors = trackPageErrors(page);
    const cdp = await page.context().newCDPSession(page);
    const idle = page.getByText('Idle', { exact: true });

    await step(
      page,
      'start a game and unpause it',
      async () => {
        await startGame(page);
        await page.getByRole('button', { name: 'Got it' }).tap();
        await page.getByRole('button', { name: '▶' }).tap();
      },
      { screenshot: false }
    );

    await step(
      page,
      'tap a farmer to select it',
      async () => {
        await page.locator('g[data-tap-select]').first().tap();
        await expect(idle).toBeVisible();
      },
      { screenshot: false }
    );

    await step(
      page,
      'tap the map to send the farmer there',
      async () => {
        const unit = page.locator('g[data-tap-select]').first();
        const box = (await unit.boundingBox())!;
        await page.touchscreen.tap(box.x + 60, box.y + 25);
        await expect(idle).toHaveCount(0);
      },
      { screenshot: false }
    );

    await step(
      page,
      'drag with one finger to pan',
      async () => {
        const before = await view(page);
        await gesture(cdp, [{ x: 300, y: 170 }], [{ x: 380, y: 190 }]);
        await expect.poll(() => view(page)).not.toBe(before);
      },
      { screenshot: false }
    );

    await step(
      page,
      'pinch with two fingers to zoom in',
      async () => {
        await gesture(
          cdp,
          [
            { x: 380, y: 170 },
            { x: 460, y: 170 },
          ],
          [
            { x: 340, y: 170 },
            { x: 500, y: 170 },
          ]
        );
        await expect.poll(() => view(page)).toContain('scale(2');
        await expect(page.getByText('Farmer', { exact: true })).toBeVisible();
      },
      { screenshot: false }
    );

    await step(
      page,
      'tap the minimap to move the camera',
      async () => {
        const before = await view(page);
        await page
          .getByRole('button', { name: /Minimap/ })
          .tap({ position: { x: 120, y: 120 } });
        await expect.poll(() => view(page)).not.toBe(before);
        // A tap near the screen edge must not leave the camera scrolling.
        const settled = await view(page);
        await page.waitForTimeout(500);
        expect(await view(page)).toBe(settled);
      },
      { screenshot: false }
    );

    expect(errors, 'uncaught page errors during touch play').toEqual([]);
  }
);

for (const [name, width, height] of [
  ['portrait', 360, 800],
  ['landscape', 844, 390],
] as const) {
  test(
    `phone player in ${name} boxes units, pans, zooms, moves and gathers`,
    { tag: ['@feature:touch-controls'] },
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors = trackDiagnostics(page);
      await load(
        page,
        scenario({
          workers: [
            unit(1, 'farmer', 3, 4),
            unit(2, 'farmer', 4, 4),
            unit(3, 'swordsman', 5, 3),
          ],
        })
      );
      await play(page);
      const cdp = await page.context().newCDPSession(page);
      const at = () => map(page).evaluate(svg => svg.style.transform);

      // Hold a finger on open ground, then drag over all three units.
      const units = await Promise.all([
        unitAt(page, 3, 4),
        unitAt(page, 4, 4),
        unitAt(page, 5, 3),
      ]);
      const from = {
        x: Math.min(...units.map(u => u.x)) - 20,
        y: Math.min(...units.map(u => u.y)) - 25,
      };
      const to = {
        x: Math.max(...units.map(u => u.x)) + 20,
        y: Math.max(...units.map(u => u.y)) + 20,
      };
      const still = await at();
      await gesture(cdp, [from], [to], 600);
      expect(await at(), 'a held drag does not pan').toBe(still);
      await milestone(page, `boxed-${name}`);

      // One tap moves everything in the box.
      const goal = await tileAt(page, 5, 6);
      await page.touchscreen.tap(goal.x, goal.y);
      await expect
        .poll(async () =>
          (await state(page)).workers.filter(w => w.y > 4.5).map(w => w.id)
        )
        .toEqual([1, 2, 3]);

      // Tap one farmer, then the tree, to gather.
      const farmer = await worker(page, 1);
      const body = await unitAt(page, farmer.x, farmer.y);
      await page.touchscreen.tap(body.x, body.y);
      const tree = await tileAt(page, 6, 4);
      await page.touchscreen.tap(tree.x, tree.y);
      await expect
        .poll(async () => (await worker(page, 1)).gathering?.type)
        .toBe('tree');

      // A drag without the hold still pans, and two fingers still zoom.
      const mid = { x: width / 2, y: height * 0.35 };
      const before = await at();
      await gesture(cdp, [mid], [{ x: mid.x + 60, y: mid.y + 20 }]);
      await expect.poll(at).not.toBe(before);
      const scale = async () =>
        Number(/scale\(([\d.]+)\)/.exec(await at())![1]);
      const zoomed = await scale();
      await gesture(
        cdp,
        [
          { x: mid.x - 30, y: mid.y },
          { x: mid.x + 30, y: mid.y },
        ],
        [
          { x: mid.x - 60, y: mid.y },
          { x: mid.x + 60, y: mid.y },
        ]
      );
      await expect.poll(scale).toBeGreaterThan(zoomed);

      expect(errors, 'page, console and request errors').toEqual([]);
    }
  );
}

test(
  'phone player in portrait taps a chicken and reads its hunger',
  { tag: ['@feature:animal-hunger'] },
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors = trackPageErrors(page);
    await load(page, scenario());

    await page.getByTestId('chicken-0').tap();
    await expect(page.getByText('🐔 Chicken')).toBeVisible();
    await page.getByRole('tab', { name: 'Status' }).tap();
    await expect(page.getByRole('meter', { name: 'Hunger' })).toBeVisible();
    await expect(page.getByText('Chicken · Hunger: 0%')).toBeVisible();
    await milestone(page, 'chicken-hunger-phone');
    expect(errors).toEqual([]);
  }
);
