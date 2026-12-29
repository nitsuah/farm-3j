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
- **Touch and small screens:** tracked in #522.
- **Unit death, waves, victory and defeat, research, heroes:** not part of the
  core-loop issue (#521); tracked under #519.

## Run locally

```sh
pnpm test:journeys                      # builds, then runs every journey
pnpm test:journeys gameplay.spec.ts     # one file
pnpm test:journeys --grep @feature:move # one feature
```

Run `pnpm exec playwright install chromium` once first. Visual baselines in
`__screenshots__/` are made on CI's Linux image, so `rts.spec.ts` can differ on
other machines.
