// Desktop core-loop journeys (#521). Each starts from a seeded save, stays
// paused while it sets orders, and asserts on the game's saved state.
import { test, expect } from './farm3j';
import {
  load,
  map,
  milestone,
  orderTo,
  play,
  scenario,
  selectBarn,
  selectUnit,
  state,
  tileAt,
  trackDiagnostics,
  unit,
  unitAt,
  worker,
} from './scenario';

let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = trackDiagnostics(page);
});
test.afterEach(() => {
  expect(errors, 'page, console and request errors').toEqual([]);
});

const tag = (feature: string) => ({ tag: [`@feature:${feature}`] });
test(
  'player selects one, several and all units',
  tag('selection'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    await milestone(page, 'match-start');
    const [farmer, sword] = save.workers;

    await selectUnit(page, farmer!);
    await expect(page.getByText('Farmer', { exact: true })).toBeVisible();
    await milestone(page, 'selection');

    await selectUnit(page, sword!, true);
    await expect(page.getByText(/Mixed/)).toBeVisible();

    await selectUnit(page, farmer!);
    await page.keyboard.press('Control+a');
    await expect(page.getByText(/Mixed/)).toBeVisible();

    // A drag box around both.
    const a = await unitAt(page, farmer!.x, farmer!.y);
    const b = await unitAt(page, sword!.x, sword!.y);
    await selectUnit(page, farmer!);
    await page.mouse.move(Math.min(a.x, b.x) - 30, Math.min(a.y, b.y) - 30);
    await page.mouse.down();
    await page.mouse.move(Math.max(a.x, b.x) + 30, Math.max(a.y, b.y) + 30, {
      steps: 5,
    });
    await page.mouse.up();
    await expect(page.getByText(/Mixed/)).toBeVisible();

    // Selecting the barn deselects the units.
    await selectBarn(page);
    await expect(page.getByText(/Mixed/)).toBeHidden();
  }
);

test('player orders a unit to move', tag('move'), async ({ page }) => {
  const save = scenario();
  await load(page, save);
  await selectUnit(page, save.workers[1]!);
  await orderTo(page, 5, 7);
  await play(page);
  await expect
    .poll(async () => {
      const w = await worker(page, 2);
      return [w.x, w.y];
    })
    .toEqual([5, 7]);
});

for (const [resource, node] of [
  ['lumber', { x: 6, y: 4 }],
  ['gold', { x: 4, y: 6 }],
  ['stone', { x: 6, y: 6 }],
] as const) {
  test(
    `farmer gathers ${resource} and deposits it`,
    tag(`gather-${resource}`),
    async ({ page }) => {
      const save = scenario({ workers: [unit(1, 'farmer', 3, 4)] });
      await load(page, save);
      await selectUnit(page, save.workers[0]!);
      await orderTo(page, node.x, node.y);
      await play(page);
      await expect
        .poll(async () => (await state(page)).resources[resource], {
          timeout: 45_000,
        })
        .toBeGreaterThan(save.resources[resource]);
    }
  );
}

test(
  'player pauses, resumes and changes speed',
  tag('game-speed'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    await selectUnit(page, save.workers[1]!);
    await orderTo(page, 5, 8);

    // Paused: the order is queued but nothing walks.
    await page.waitForTimeout(1500);
    expect((await worker(page, 2)).y).toBe(3);

    await play(page);
    await expect.poll(async () => (await worker(page, 2)).y).toBeGreaterThan(3);

    await page.keyboard.press(' ');
    await expect(
      page.getByRole('button', { name: '▶', exact: true })
    ).toBeVisible();
    const paused = await worker(page, 2);
    await page.waitForTimeout(1500);
    expect(await worker(page, 2)).toMatchObject({ x: paused.x, y: paused.y });

    const speed = page.getByRole('button', { name: /^(▶|⏸|▶▶|▶▶▶)$/ });
    await speed.click();
    await expect(speed).toHaveText('⏸');
    await speed.click();
    await expect(speed).toHaveText('▶▶');
    await milestone(page, 'pause-and-speed');
  }
);

test(
  'player holds, stops and patrols units',
  tag('unit-orders'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    const sword = save.workers[1]!;
    await selectUnit(page, sword);

    // Stop cancels a queued move.
    await orderTo(page, 5, 8);
    expect((await worker(page, 2)).state).toBe('moving');
    await page.keyboard.press('Delete');
    await play(page);
    await page.waitForTimeout(1500);
    expect(await worker(page, 2)).toMatchObject({ x: 5, y: 3 });
    await page.keyboard.press(' ');

    // Hold position cancels it too.
    await orderTo(page, 5, 8);
    expect((await worker(page, 2)).state).toBe('moving');
    await page.keyboard.press('h');
    await play(page);
    await page.waitForTimeout(1500);
    expect(await worker(page, 2)).toMatchObject({ x: 5, y: 3 });

    // Patrol releases the hold, walks out and comes back.
    await page.keyboard.press('p');
    await orderTo(page, 5, 6);
    // Ranges, not exact endpoints: the unit turns within a frame or two.
    await expect
      .poll(async () => (await worker(page, 2)).y)
      .toBeGreaterThanOrEqual(5);
    await expect
      .poll(async () => (await worker(page, 2)).y)
      .toBeLessThanOrEqual(4);
  }
);

test('player attack-moves a unit', tag('attack-move'), async ({ page }) => {
  const save = scenario();
  await load(page, save);
  await selectUnit(page, save.workers[1]!);
  // The banner proves 'a' armed the order, and leaves once the order is given.
  const armed = page.getByText(/Atk-Move/);
  // A held unit never walks, so arriving below proves the order released it.
  await page.keyboard.press('h');
  await page.keyboard.press('a');
  await expect(armed).toBeVisible();
  await orderTo(page, 5, 7);
  await expect(armed).toBeHidden();
  await play(page);
  await expect.poll(async () => (await worker(page, 2)).y).toBe(7);
});

test(
  'player makes and recalls a control group',
  tag('control-groups'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    const [farmer, sword] = save.workers;
    await selectUnit(page, sword!);
    await page.keyboard.press('Control+1');
    await selectUnit(page, farmer!);
    await page.keyboard.press('1');
    await expect(page.getByText('⚔️ Swordsman')).toBeVisible();
    expect((await worker(page, 2)).group).toBe(1);
  }
);

test('player pans and zooms the camera', tag('camera'), async ({ page }) => {
  await load(page, scenario());
  const view = () =>
    map(page).evaluate(svg => (svg as SVGElement).style.transform);
  const start = await view();
  await page.mouse.move(640, 300);

  await page.keyboard.down('d');
  await expect.poll(view).not.toBe(start);
  await page.keyboard.up('d');

  await page.mouse.wheel(0, -200);
  await expect.poll(view).not.toContain('scale(1)');
});

test('player trains a farmer at the barn', tag('train'), async ({ page }) => {
  const save = scenario();
  await load(page, save);
  await selectBarn(page);
  await page.getByRole('button', { name: /Farmer \d+/ }).click();
  const after = await state(page);
  expect(after.workers).toHaveLength(save.workers.length + 1);
  expect(after.resources.gold).toBeLessThan(save.resources.gold);
  expect(after.resources.food).toBe(save.resources.food + 1);
  await milestone(page, 'train');
});

test(
  'player places a building and a farmer finishes it',
  tag('construction'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    await selectBarn(page);
    await page
      .getByRole('button', { name: /Build$/ })
      .first()
      .click();
    await page.getByRole('button', { name: /Lumber Shed/ }).click();
    const p = await tileAt(page, 5, 5);
    await page.mouse.move(p.x, p.y);
    await page.mouse.click(p.x, p.y);

    const placed = await state(page);
    expect(placed.placedBuildings).toMatchObject([
      { type: 'lumberShed', x: 5, y: 5, constructing: true },
    ]);
    expect(placed.resources.lumber).toBeLessThan(save.resources.lumber);
    await milestone(page, 'build');

    await selectUnit(page, save.workers[0]!);
    await orderTo(page, 5, 5);
    // Only the assist handler says this; the building would finish on its own.
    await expect(page.getByText('🔨 Assist!')).toBeVisible();
    await play(page);
    await expect
      .poll(
        async () => !!(await state(page)).placedBuildings[0]!.constructing,
        {
          timeout: 60_000,
        }
      )
      .toBe(false);
  }
);

test('swordsman attacks the enemy barn', tag('combat'), async ({ page }) => {
  const save = scenario({ workers: [unit(1, 'swordsman', 21, 21)] });
  await load(page, save);
  // Tab selects the idle unit and centres the camera on it.
  await page.keyboard.press('Tab');
  await orderTo(page, 22, 22);
  await play(page);
  await expect
    .poll(async () => (await state(page)).enemyBarnHp, { timeout: 30_000 })
    .toBeLessThan(save.enemyBarnHp);
  await milestone(page, 'combat');
  // The barn hits back.
  await expect
    .poll(async () => (await worker(page, 1)).hp, { timeout: 30_000 })
    .toBeLessThan(100);
});

test(
  'player destroys the enemy barn and wins',
  tag('victory'),
  async ({ page }) => {
    const save = scenario({
      workers: [unit(1, 'swordsman', 21, 21)],
      enemyBarnHp: 1,
    });
    await load(page, save);
    await page.keyboard.press('Tab');
    await orderTo(page, 22, 22);
    await play(page);
    await expect(page.getByText(/Victory/i).first()).toBeVisible();
    await milestone(page, 'game-over');
  }
);

test(
  'player checks a hungry chicken and sees it graze',
  tag('animal-hunger'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    const meter = page.getByRole('meter', { name: 'Hunger' });
    const hunger = async () =>
      Number(await meter.getAttribute('aria-valuenow'));
    await expect(page.getByTestId('feed-trough')).toBeVisible();
    await expect(meter).toHaveCount(0);

    await page.getByTestId('chicken-0').click();
    await expect(meter).toHaveAttribute('title', 'Hunger: 0%');
    await expect(page.getByText('Chicken · Hunger: 0%')).toBeVisible();
    await milestone(page, 'chicken-selected');

    // Paused: no decay. Running: it gets hungrier.
    await play(page);
    await expect.poll(hunger, { timeout: 30_000 }).toBeGreaterThan(2);

    await selectUnit(page, save.workers[0]!);
    await expect(meter).toHaveCount(0);
  }
);

test(
  'player right-clicks a chicken and the unit still gets the order',
  tag('animal-hunger'),
  async ({ page }) => {
    const save = scenario();
    await load(page, save);
    const farmer = save.workers[0]!;
    await selectUnit(page, farmer);
    await page.getByTestId('chicken-0').click({ button: 'right' });
    await play(page);
    await expect
      .poll(async () => {
        const w = await worker(page, farmer.id);
        return w.x !== farmer.x || w.y !== farmer.y;
      })
      .toBe(true);
  }
);
