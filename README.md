# Sticks to Stars

You start alone on Earth with nothing. Pick up sticks and stones, level up, and every level brings one more person who can take a job off your hands. Research your way from fire to rockets while time speeds up and Earth slowly wears out, then get your people off the planet.

This is **v0.02**: a world you look down on and click around in. Your people walk out to gather branches, chop trees and mine ore, then carry their loads back to camp. You place huts, farms, kilns, furnaces and eventually a launch pad on the map. It covers 22 technologies, from fire to life support, and ends when a colony ship reaches Mars.

## How to play

- **You** are the one with the orange banner. Click branches, rocks, tall grass or berry bushes to gather them by hand. Click the camp or campfire to think (once you know Language).
- Every level brings a new worker. **Click a worker** to select them, then click a resource or building to give them that job. Or use + and − on the People tab.
- **Build** tab: pick a building, then click the map to place it. Hold Shift to place several. Right-click or Esc cancels.
- Drag to move around, scroll to zoom, Space to jump to whoever is selected, Esc to select yourself.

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
- `src/game/game.ts` is the economy: stockpile, levels, techs, time and Earth's health.
- `src/world/` is the living world: map generation, pathfinding, and the people walking around doing jobs. No DOM code, so tests run whole games.
- `src/render/` draws the world, people and buildings on a canvas (no image files; everything is drawn in code).
- `src/ui/` holds the panels and the solar system view.
- `src-tauri/` wraps the web game as a desktop app with [Tauri](https://tauri.app).
- `tests/playthrough.test.ts` plays the whole game with a simple strategy on three seeds and fails if the ending becomes unreachable.
