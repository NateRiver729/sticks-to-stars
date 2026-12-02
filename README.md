# Sticks to Stars

You start alone on Earth with nothing. Pick up sticks and stones, level up, and every level brings one more person who can take a job off your hands. Research your way from fire to rockets while time speeds up and Earth slowly wears out, then get your people off the planet.

This is **v0.01**: a proof that the core loop works. It covers 22 technologies, from fire to life support, and ends when a colony ship reaches Mars.

## Play

Download the latest installer from the **Actions** tab: open the newest green "Build" run and grab `sticks-to-stars-windows` or `sticks-to-stars-mac` under Artifacts.

- **Windows:** run the `.exe` or `.msi`. SmartScreen may warn about an unknown publisher; choose "More info", then "Run anyway".
- **Mac:** open the `.dmg` and drag the app to Applications. The app isn't signed yet, so the first time, right-click it and choose Open.

Tip: "Demo speed x10" in the top bar runs the whole game in about five minutes.

## Develop

Needs Node 22 and, for the desktop app, Rust plus the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
npm install
npm run dev          # the game in a browser at http://localhost:1420
npm run tauri dev    # the game in a desktop window
npm test             # balance and data checks, including a full scripted playthrough
npm run tauri build  # build an installer for your machine
```

## How it's built

- `src/data/` holds all game content as typed data: resources and eras, jobs, buildings, techs. Adding a tech, job or building is a data change, not an engine change.
- `src/game/game.ts` is the simulation. It has no DOM code, so tests run it directly.
- `src/ui/` draws the panels and the sky / solar system view.
- `src-tauri/` wraps the web game as a desktop app with [Tauri](https://tauri.app).
- `tests/playthrough.test.ts` plays the whole game with a simple strategy on three seeds and fails if the ending becomes unreachable.
