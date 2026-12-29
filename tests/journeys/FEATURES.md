# Journey feature inventory

Core desktop actions and the journey that covers each (`@feature:<id>` tag in
`gameplay.spec.ts`). Each journey seeds a save through `scenario.ts`, continues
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

Not covered here:

- **Deselect by clicking open ground:** the game has no such action; the
  journey deselects by selecting the barn.
- **Minimap navigation:** the minimap has no desktop click action to drive.
- **Unit death, waves, defeat, research, heroes:** not part of the
  core-loop issue (#521); tracked under #519.

## Device projects

`chromium` (1280×800) runs every journey above and `touch.spec.ts`, which drives
a phone with real touch events. The other projects run only `layout.spec.ts`: a
smoke test that the HUD fits and the basic actions are reachable.

| Project                                      | Size               | Input | Checks                                                       |
| -------------------------------------------- | ------------------ | ----- | ------------------------------------------------------------ |
| `desktop-1440`, `laptop-1024`                | 1440×900, 1024×768 | mouse | HUD, select, order, every command reachable, pan, help panel |
| `phone-landscape-844`, `phone-landscape-740` | 844×390, 740×360   | touch | the same, by tap and drag                                    |
| `phone-portrait-390`, `phone-portrait-360`   | 390×844, 360×640   | touch | rotate prompt, then the HUD after turning to landscape       |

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

Run `pnpm exec playwright install chromium` once first. Visual baselines in
`__screenshots__/` are made on CI's Linux image, so `rts.spec.ts` can differ on
other machines.
