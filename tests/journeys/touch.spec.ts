// Touch-only play on a phone (#516): tap to select and order, drag to pan,
// pinch to zoom, tap the minimap. The live map is asserted by behaviour only.
import type { CDPSession, Page } from '@playwright/test';

import { test, expect, step, trackPageErrors } from './farm3j';

test.use({ hasTouch: true, isMobile: true });

type Point = { x: number; y: number };

/** Move fingers from `from` to `to` through real browser touch events. */
async function gesture(cdp: CDPSession, from: Point[], to: Point[]) {
  const send = (type: string, points: Point[]) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: points.map((p, id) => ({ ...p, id })),
    });
  await send('touchStart', from);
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

test(
  'phone player in portrait is asked to rotate',
  { tag: ['@feature:touch-controls'] },
  async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await step(
      page,
      'start a game and see the rotate prompt',
      async () => {
        await startGame(page);
        await expect(
          page.getByRole('status').filter({ hasText: /rotate/i })
        ).toBeVisible();
      },
      { screenshot: false }
    );
  }
);
