// Layout smoke test run at every device size (#522): the HUD fits, the basic
// actions are reachable, and portrait says to rotate.
import { test, expect } from './farm3j';
import {
  gesture,
  load,
  map,
  milestone,
  play,
  scenario,
  tileAt,
  trackDiagnostics,
  unitAt,
  worker,
} from './scenario';

test(
  'player reads the HUD, selects, orders, pans and opens help',
  { tag: ['@feature:layout', '@landscape'] },
  async ({ page, hasTouch }) => {
    const errors = trackDiagnostics(page);
    const save = scenario();
    await load(page, save);
    const press = async (p: { x: number; y: number }, order = false) => {
      if (hasTouch) await page.touchscreen.tap(p.x, p.y);
      else
        await page.mouse.click(p.x, p.y, {
          button: order ? 'right' : 'left',
        });
    };

    // The top bar is wholly on screen and clear of the command panel.
    const speed = page.getByRole('button', { name: '▶', exact: true });
    const saveButton = page.getByRole('button', { name: 'Save game' });
    await expect(speed).toBeInViewport({ ratio: 1 });
    await expect(saveButton).toBeInViewport({ ratio: 1 });
    const panel = page.getByText('Selection', { exact: true });
    await expect(panel).toBeInViewport({ ratio: 1 });
    const top = (await saveButton.boundingBox())!;
    expect((await panel.boundingBox())!.y).toBeGreaterThan(top.y + top.height);

    await press(await unitAt(page, 5, 3));
    await expect(page.getByText('⚔️ Swordsman')).toBeVisible();

    await milestone(page, 'hud');

    // Every command can be reached, scrolling the panel on short screens.
    for (const name of [/Stop/, /Hold/, /Charge/]) {
      const button = page.getByRole('button', { name }).first();
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeInViewport({ ratio: 1 });
    }

    await press(await tileAt(page, 5, 5), true);
    await play(page);
    await expect.poll(async () => (await worker(page, 2)).y).toBe(5);

    const view = () =>
      map(page).evaluate(svg => (svg as SVGElement).style.transform);
    const before = await view();
    if (hasTouch) {
      const { width, height } = page.viewportSize()!;
      const from = { x: width / 2, y: height * 0.4 };
      const cdp = await page.context().newCDPSession(page);
      await gesture(cdp, [from], [{ x: from.x + 80, y: from.y + 20 }]);
      await expect.poll(view).not.toBe(before);
    } else {
      await page.keyboard.down('d');
      await expect.poll(view).not.toBe(before);
      await page.keyboard.up('d');
    }

    const help = page.getByRole('button', { name: 'Quick start help' });
    const gotIt = page.getByRole('button', { name: 'Got it' });
    await help.click();
    await expect(gotIt).toBeVisible();
    await gotIt.scrollIntoViewIfNeeded();
    await gotIt.click();
    await expect(gotIt).toBeHidden();

    expect(errors, 'page, console and request errors').toEqual([]);
  }
);

test(
  'phone player in portrait is told to rotate, then plays in landscape',
  { tag: ['@feature:layout', '@portrait'] },
  async ({ page }) => {
    const errors = trackDiagnostics(page);
    await page.goto('/rtsfarm/play');
    await page
      .getByRole('button', { name: /New Game/ })
      .first()
      .tap();
    await page.getByRole('button', { name: /Easy/ }).tap();
    const prompt = page.getByRole('status').filter({ hasText: /rotate/i });
    await expect(prompt).toBeInViewport();
    await milestone(page, 'rotate-prompt');

    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width: height, height: width });
    await expect(prompt).toBeHidden();
    await expect(
      page.getByRole('button', { name: 'Save game' })
    ).toBeInViewport({ ratio: 1 });

    expect(errors, 'page, console and request errors').toEqual([]);
  }
);
