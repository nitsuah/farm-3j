// Waves, defeat, research and the hero (#519), from seeded saves. Waves are
// reached by fast-forwarding the page clock instead of waiting for them.
import type { Page } from '@playwright/test';

import { TRAIN_HERO_COST } from '../../components/rts/game/constants';
import { test, expect } from './farm3j';
import {
  building,
  load,
  milestone,
  orderTo,
  play,
  resume,
  scenario,
  selectBarn,
  selectUnit,
  state,
  trackDiagnostics,
  unit,
} from './scenario';

let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = trackDiagnostics(page);
});
test.afterEach(() => {
  expect(errors, 'page, console and request errors').toEqual([]);
});

const tag = (feature: string) => ({ tag: [`@feature:${feature}`] });

/** Longer than the first wave's delay on Easy. */
const FIRST_WAVE_MS = 60_000;

async function startFirstWave(page: Page) {
  await play(page);
  await page.clock.fastForward(FIRST_WAVE_MS);
}

/** Select the barn and open one tab of its command card. */
async function barnTab(page: Page, name: RegExp) {
  await selectBarn(page);
  await page.getByRole('button', { name }).first().click();
}

test('player meets the first enemy wave', tag('waves'), async ({ page }) => {
  await page.clock.install();
  await load(page, scenario());
  await startFirstWave(page);
  await expect(page.getByText('Wave 1', { exact: true })).toBeVisible();
  expect((await state(page)).wave).toBe(1);
  await milestone(page, 'wave');
});

test(
  'an undefended barn falls to a wave and the player loses',
  tag('defeat'),
  async ({ page }) => {
    await page.clock.install();
    // One hit left, and the only unit stands far from the barn.
    await load(
      page,
      scenario({ workers: [unit(1, 'farmer', 1, 22)], playerBarnHp: 1 })
    );
    await startFirstWave(page);
    // Grunts cross the whole map, so watch them at triple speed.
    const speed = page.getByRole('button', { name: /^(▶|⏸|▶▶|▶▶▶)$/ });
    await speed.dispatchEvent('click');
    await speed.dispatchEvent('click');
    await expect(speed).toHaveText('▶▶▶');
    await expect(page.getByText('Defeat!')).toBeVisible({ timeout: 60_000 });
    await expect(
      page.getByText('Your barn was destroyed by enemy forces.')
    ).toBeVisible();
    await milestone(page, 'defeat');
  }
);

test(
  'player researches an upgrade that survives a reload',
  tag('research'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    await barnTab(page, /Tech/);
    await page.getByRole('button', { name: /HP/ }).click();

    const after = await state(page);
    expect(after.upgrades.ironWill).toBe(1);
    expect(after.resources).not.toEqual(save.resources);
    expect(after.workers.map(w => w.maxHp)).toEqual([125, 125]);
    await milestone(page, 'research');

    await resume(page);
    expect((await state(page)).upgrades.ironWill).toBe(1);
  }
);

test(
  'player recruits one hero, and still has only one after a reload',
  tag('hero-recruit'),
  async ({ page }) => {
    const save = scenario({
      placedBuildings: [building(1, 'barracks', 8, 4)],
      buildingNextId: 2,
    });
    await load(page, save);
    await barnTab(page, /Train/);
    await page.getByRole('button', { name: /Recruit Hero/ }).click();

    const after = await state(page);
    expect(after.workers.filter(w => w.unitType === 'hero')).toHaveLength(1);
    expect(after.resources.gold).toBe(save.resources.gold - TRAIN_HERO_COST);
    await milestone(page, 'hero');

    await resume(page);
    await barnTab(page, /Train/);
    await expect(
      page.getByRole('button', { name: /Hero Active/ })
    ).toBeDisabled();
  }
);

test(
  'a fallen hero is still reviving after a reload and can be bought back',
  tag('hero-revive'),
  async ({ page }) => {
    const save = scenario({
      placedBuildings: [building(1, 'barracks', 8, 4)],
      buildingNextId: 2,
      workers: [unit(1, 'farmer', 3, 4), unit(2, 'hero', 5, 3, { hp: 0 })],
      heroRecruited: true,
    });
    await load(page, save);
    await barnTab(page, /Train/);
    await expect(page.getByText(/Barnabas reviving/)).toBeVisible();
    // The save no longer holds the hero, only the fact that they are down.
    expect((await state(page)).workers).toHaveLength(1);

    await resume(page);
    await barnTab(page, /Train/);
    await expect(page.getByText(/Barnabas reviving/)).toBeVisible();
    await page.getByRole('button', { name: /Revive Now/ }).click();

    const after = await state(page);
    expect(after.workers.filter(w => w.unitType === 'hero')).toHaveLength(1);
    expect(after.resources.gold).toBeLessThan(save.resources.gold);
  }
);

test(
  'a unit still in training survives a reload',
  tag('training-queue'),
  async ({ page }) => {
    const save = scenario({
      placedBuildings: [building(1, 'barracks', 14, 14)],
      buildingNextId: 2,
    });
    await load(page, save);
    await barnTab(page, /Train/);
    await page.getByRole('button', { name: /Swordsman/ }).click();
    const queued = await state(page);
    expect(queued.trainingQueue).toEqual([{ type: 'swordsman' }]);

    await resume(page);
    await expect
      .poll(async () => (await state(page)).workers.length, { timeout: 20_000 })
      .toBe(save.workers.length + 1);
    const done = await state(page);
    expect(done.trainingQueue).toBeUndefined();
    expect(done.resources).toEqual(queued.resources);
  }
);

test(
  'player upgrades the barn to its last level',
  tag('barn-upgrade'),
  async ({ page }) => {
    await load(page, scenario({ farmhouse: { built: true, level: 2 } }));
    await barnTab(page, /Base/);
    const upgrade = page.getByRole('button', { name: /Upgrade Barn/ });
    await upgrade.click();
    await expect(upgrade).toHaveCount(0);
    await resume(page);
    expect((await state(page)).farmhouse.level).toBe(3);
  }
);

test(
  'player shelters a unit in the barn and deploys it after a reload',
  tag('garrison'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    await selectUnit(page, save.workers[0]!);
    await page.getByRole('button', { name: /Garrison \(/ }).click();
    expect((await state(page)).workers.map(w => w.id)).toEqual([2]);

    await resume(page);
    await selectBarn(page);
    await page.getByRole('button', { name: '🚪 Deploy', exact: true }).click();
    expect((await state(page)).workers.map(w => w.id).sort()).toEqual([1, 2]);
  }
);

test(
  'player starts over after a match ends',
  tag('play-again'),
  async ({ page }) => {
    await load(
      page,
      scenario({ workers: [unit(1, 'swordsman', 21, 21)], enemyBarnHp: 1 })
    );
    await page.keyboard.press('Tab');
    await orderTo(page, 22, 22);
    await play(page);
    await page.getByRole('button', { name: 'Play Again' }).click();
    await expect(page.getByText('Empty slot')).toHaveCount(3);

    await page
      .getByRole('button', { name: /New Game/ })
      .first()
      .click();
    await page.getByRole('button', { name: /Easy/ }).click();
    // Deleting the old save holds off writes for half a second.
    await expect.poll(() => state(page)).not.toBeNull();
    const fresh = await state(page);
    expect(fresh.killCount).toBe(0);
    expect(fresh.wave).toBe(0);
    expect(fresh.enemyBarnHp).toBeGreaterThan(1);
  }
);
