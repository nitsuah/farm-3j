// Saves and the ways they fail: deleting, restarting, blocked storage, a broken
// cloud, and playing from the keyboard.
import { load, resume, scenario, state, trackDiagnostics } from './scenario';
import { expect, test } from './farm3j';
import type { Page } from '@playwright/test';

const tag = (feature: string) => ({ tag: [`@feature:${feature}`] });
const KEY = 'farm3j_rts_v2_slot0';
const saved = (page: Page) =>
  page.evaluate(key => localStorage.getItem(key), KEY);
const continueButton = (page: Page) =>
  page.getByRole('button', { name: /Continue(?! anyway)/ });
const hud = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test(
  'player deletes a save, or keeps it by cancelling',
  tag('delete-save'),
  async ({ page }) => {
    const problems = trackDiagnostics(page);
    await load(page, scenario());
    const remove = hud(page, 'Delete this save and start over');

    page.once('dialog', d => d.dismiss());
    await remove.dispatchEvent('click');
    expect(await saved(page)).not.toBeNull();

    page.once('dialog', d => d.accept());
    const deleted = page.waitForResponse(
      r => r.request().method() === 'DELETE'
    );
    await remove.dispatchEvent('click');
    await (await deleted).finished();
    await expect(page.getByText('Empty slot').first()).toBeVisible();
    await page.reload();
    await expect(page.getByText('Empty slot')).toHaveCount(3);
    expect(await saved(page)).toBeNull();
    expect(problems).toEqual([]);
  }
);

test(
  'player plays on when the cloud is down, and is told',
  tag('cloud-save-errors'),
  async ({ page }) => {
    await page.route(/\/api\/saves(\?|$)/, route =>
      route.fulfill({ status: 500, json: { error: 'down' } })
    );
    await load(page, scenario({ wave: 2 }));
    expect((await state(page)).wave).toBe(2);
    await expect(page.getByText('Saved on this device only')).toBeVisible();
    await resume(page);
    expect((await state(page)).wave).toBe(2);
  }
);

test(
  'an older cloud copy does not replace a newer save on this device',
  tag('cloud-save-errors'),
  async ({ page }) => {
    const stale = scenario({ wave: 1, savedAt: 1_000 });
    await page.route(/\/api\/saves(\?|$)/, route =>
      route.request().method() === 'GET'
        ? route.fulfill({ status: 200, json: stale })
        : route.fulfill({ status: 500, json: { error: 'down' } })
    );
    const synced = page.waitForResponse(/\/api\/saves\?/);
    await load(page, scenario({ wave: 5, savedAt: 2_000 }));
    await (await synced).finished();
    await page.waitForTimeout(500);
    expect(JSON.parse((await saved(page))!).wave).toBe(5);
  }
);

test(
  'player with storage blocked can still start and play a match',
  tag('storage-unavailable'),
  async ({ page }) => {
    const problems = trackDiagnostics(page);
    await page.addInitScript(() => {
      for (const name of ['localStorage', 'sessionStorage'])
        Object.defineProperty(window, name, {
          get() {
            throw new DOMException('blocked', 'SecurityError');
          },
        });
    });
    await page.goto('/rtsfarm/play');
    await page
      .getByRole('button', { name: /New Game/ })
      .first()
      .click();
    await page.getByRole('button', { name: /Easy/ }).click();
    await page.getByRole('button', { name: 'Got it' }).click();
    await hud(page, 'Save game').dispatchEvent('click');
    await expect(page.getByText('Save failed')).toBeVisible();
    expect(problems).toEqual([]);
  }
);

test(
  'player starts, saves and continues from the keyboard',
  tag('keyboard'),
  async ({ page }) => {
    const problems = trackDiagnostics(page);
    const press = async (name: RegExp | string) => {
      const target = page.getByRole('button', { name }).first();
      for (let i = 0; i < 80; i++) {
        if (await target.evaluate(el => el === document.activeElement)) break;
        await page.keyboard.press('Tab');
      }
      await expect(target).toBeFocused();
      await page.keyboard.press('Enter');
    };
    await page.goto('/rtsfarm/play');
    await press(/New Game/);
    await press(/Easy/);
    await press('Got it');
    await expect(hud(page, 'Save game')).toBeVisible();
    // Tab is the idle-worker key on the map; Shift+Tab goes into the HUD.
    await page.keyboard.press('Shift+Tab');
    // Space presses the focused button.
    const save = hud(page, 'Save game');
    for (let i = 0; i < 80; i++) {
      if (await save.evaluate(el => el === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(save).toBeFocused();
    await page.keyboard.press('Space');
    await expect.poll(() => saved(page)).toBeTruthy();
    // Escape goes back to the map, where Tab stays put.
    const onMap = () => page.evaluate(() => document.activeElement?.tagName);
    await page.keyboard.press('Escape');
    expect(await onMap()).toBe('BODY');
    await page.keyboard.press('Tab');
    expect(await onMap()).toBe('BODY');
    // A clicked button lets go of focus, so Tab is still the map's key.
    await save.click();
    expect(await onMap()).toBe('BODY');
    const first = JSON.parse((await saved(page))!);
    expect(first.difficultyId).toBe('easy');
    await page.reload();
    await press(/Continue(?! anyway)/);
    await expect(hud(page, 'Save game')).toBeVisible();
    await expect(continueButton(page)).toHaveCount(0);
    expect(problems).toEqual([]);
  }
);
