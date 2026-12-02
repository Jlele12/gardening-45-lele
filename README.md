# Foxglove Hollow

A cozy 2D gardening game for desktop browsers — original art, sounds and names, plain ES modules on a single canvas, no libraries and no network requests. Sow beds across a spring-to-autumn season, water them with a finite can, compost what needs it, and harvest crops that ripen on different schedules for coins that buy more seeds, a sprinkler and compost.

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Jlele12/gardening-45-lele/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Jlele12/gardening-45-lele/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

## Play

Any static server pointed at `game/` works; the repo ships one for convenience:

```
node serve.ts          # then open http://localhost:8080
```

## How to play

- **Mouse** — hover a bed, then click to act with the held tool. Click the sack cells in the side panel to choose a seed; the strip beneath buys more.
- **Keyboard** — `1`–`5` tools (seeds, can, hand, compost, hand), `Q`–`E` or `,`/`.` cycle seeds, `Space` ends the day, `W`/`A`/`S`/`D` or arrows move the selection.
- The side panel shows the season and day, the forecast, your coins, the seed sack and the harvest pantry.
- Crops: quickroot pays fast and cheap, dewpod wants steady water, sunbrand loves clear skies, emberkin ripens late for a big payout, frostbell survives a cold snap, brambleberry keeps giving across several days.

## Structure

`game/src/` is split by job: `config.js` (tuning constants), `crops.js` (the crop table), `weather.js` (sky and forecasts), `random.js` (seeded RNG), `world.js` (the simulation: planting, watering, growth, economy, the season), `render.js` (all drawing), `input.js` (mouse and keyboard), `audio.js` (WebAudio sound effects), `main.js` (the loop and wiring) and `shots.js` (deterministic staged scenes for the screenshots).

`main.ts` at the repo root hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
