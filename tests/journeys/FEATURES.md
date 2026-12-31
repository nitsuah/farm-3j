# Journey feature inventory

Player-facing features and the journey that covers each (`@feature:<id>` tag in
`gameplay.spec.ts`, `progression.spec.ts` and `resilience.spec.ts`). Each journey seeds a save through `scenario.ts`, continues
it, and asserts on the game's own saved state.

| Player action                              | Covered by       |
| ------------------------------------------ | ---------------- |
| Start a new match, save, reload, continue  | `rts.spec.ts`    |
| Select, multi-select, drag box, deselect   | `selection`      |
| Move                                       | `move`           |
| Gather lumber, gold, stone and deposit     | `gather-*`       |
| Pause, resume, change speed                | `game-speed`     |
| Stop, hold, patrol                         | `unit-orders`    |
| Attack-move                                | `attack-move`    |
| Make and recall a control group            | `control-groups` |
| Pan and zoom the camera                    | `camera`         |
| Train a unit and pay for it                | `train`          |
| Place a building, pay, have it built       | `construction`   |
| Attack the enemy barn and take damage back | `combat`         |
| Destroy the enemy barn and win             | `victory`        |
| Meet an enemy wave                         | `waves`          |
| Lose when the barn falls                   | `defeat`         |
| Research an upgrade, kept across a reload  | `research`       |
| Recruit the hero, once                     | `hero-recruit`   |
| Fallen hero keeps reviving; buy them back  | `hero-revive`    |
| Play by touch in portrait and landscape    | `touch.spec.ts`  |
| Delete a save, or cancel                   | `delete-save`    |
| Play on while the cloud save is failing    | `cloud-save-*`   |
| Play with browser storage blocked          | `storage-*`      |
| Check a chicken's hunger, mouse and touch  | `animal-hunger`  |
| Start, save and continue by keyboard       | `keyboard`       |
| Keep units in training across a reload     | `training-queue` |
| Upgrade the barn to its last level         | `barn-upgrade`   |
| Shelter a unit in the barn and deploy it   | `garrison`       |
| Start over after a match ends              | `play-again`     |

## Not covered by a journey

These have no journey on purpose: each repeats a path covered above with other
numbers, or is display and sound that Vitest covers.

- **Core loop:** formations, idle-worker button, repair.
- **Economy and base:** population cap, upkeep, invalid building placement.
- **Construction and technology:** every building type, build prerequisites,
  blacksmith, barracks and guard-tower upgrades, watchtower garrison.
- **Military:** training each unit type, hero items and abilities, special enemy
  types, bosses, unit death.
- **Game systems:** day and night, audio controls, achievements, buffs, damage
  log, quick-start content.
- **Accessibility and resilience:** ordering units by keyboard (the game has
  no way to), reduced motion, background tab.
- **No action to drive:** deselect by clicking open ground (the game has none),
  and desktop clicks on the floating minimap (it takes taps only).

## Device projects

`chromium` (1280×800) runs every journey above and `touch.spec.ts`, which drives
a phone with real touch events. The other projects run only `layout.spec.ts`: a
smoke test that the HUD fits and the basic actions are reachable.

| Project                                      | Size               | Input | Checks                                                       |
| -------------------------------------------- | ------------------ | ----- | ------------------------------------------------------------ |
| `desktop-1440`, `laptop-1024`                | 1440×900, 1024×768 | mouse | HUD, select, order, every command reachable, pan, help panel |
| `phone-landscape-844`, `phone-landscape-740` | 844×390, 740×360   | touch | the same, by tap and drag                                    |
| `phone-portrait-390`, `phone-portrait-360`   | 390×844, 360×640   | touch | HUD tabs, select, order, then turning to landscape           |

Safe-area insets are not covered: desktop Chromium does not emulate a notch.

## Evidence bundle

Each PR, nightly and manual run of the Journeys workflow uploads one artifact,
`journeys-report`, kept for 14 days:

| Path                            | Content                                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `journeys-report/summary.md`    | commit, branch, time, and each test's project and size                                   |
| `journeys-report/report.json`   | Playwright's JSON results                                                                |
| `journeys-report/html/`         | browsable report: open `index.html`                                                      |
| `test-results/journeys/<test>/` | video of every test; milestone screenshots; on failure, the failure screenshot and trace |

The journeys use seeded, synthetic saves, so the recordings hold no user data.

## Run locally

```sh
pnpm test:journeys                      # builds, then runs every journey
pnpm test:journeys gameplay.spec.ts     # one file
pnpm test:journeys --grep @feature:move # one feature
pnpm test:journeys --project phone-landscape-740 # one size
```

To get CI's evidence, open the Journeys run in GitHub Actions and download the
`journeys-report` artifact, or run `gh run download <run-id> -n journeys-report`.

Run `pnpm exec playwright install chromium` once first. Visual baselines in
`__screenshots__/` are made on CI's Linux image, so `rts.spec.ts` can differ on
other machines.
