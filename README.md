# Sticks to Stars

You start alone on Earth with nothing. Pick up sticks and stones, level up, and every level brings one more person who can take a job off your hands. Research your way from fire to rockets while time speeds up and Earth slowly wears out, then get your people off the planet.

This is **v0.03**. Everything is slower and bigger: levels take longer, each trip to a tree or rock takes real time and brings back a small load, and a full game takes several hours. There are 29 technologies on a tech tree you can scroll through, a solar system with 26 bodies, 12 space missions you can follow live, and a second surface: the Moon.

## How to play

- **You** are the one with the orange banner. Click branches, rocks, tall grass or berry bushes to gather them by hand. Click the camp or campfire to think (once you know Language).
- Every level brings a new worker. Workers do nothing until you send them. Pick someone from the **People** list (or click them on the map) and press one of their **Work** buttons, or click a resource or building on the map to send them there.
- **Build** tab: pick a building, then click the map to place it. Hold Shift to place several. Right-click or Esc cancels.
- The tabs along the top switch views while the colony keeps running:
  - **Earth** and **Moon**: the two surfaces you can walk around on. The Moon opens after the first crewed landing; its crew needs oxygen and water.
  - **Solar system**: drag, zoom and click planets, moons, the asteroid belt and Halley's Comet. Missions launch from here too.
  - **Missions**: every flight in the air with a live picture, phases, telemetry and a flight log.
  - **Tech tree**: the whole research tree. Click a technology to see what it unlocks and research it.
- Drag to move around, scroll to zoom, Space to jump to whoever is selected, Esc to select yourself.

## Play

Download the latest Windows installer from the **Actions** tab: open the newest green "Build" run and grab `sticks-to-stars-windows` under Artifacts.

- **Windows:** run the `.exe` or `.msi`. SmartScreen may warn about an unknown publisher; choose "More info", then "Run anyway".

Tip: "Speed ×10" in the top bar runs the simulation ten times faster.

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

- `src/data/` holds all game content as typed data: resources and eras, jobs, buildings, techs, missions and solar system bodies. Adding a tech, job or building is a data change, not an engine change.
- `src/game/game.ts` is the economy: stockpile, levels, techs, time and Earth's health.
- `src/world/` is the living world: map generation, pathfinding, and the people walking around doing jobs on Earth and the Moon. `colony.ts` ties the surfaces and the space program together. No DOM code, so tests run whole games.
- `src/render/` draws the world, people and buildings on a canvas (no image files; everything is drawn in code).
- `src/ui/` holds the panels, the tech tree, the solar system view and mission control.
- `src-tauri/` wraps the web game as a desktop app with [Tauri](https://tauri.app).
- `tests/playthrough.test.ts` plays the whole game with a simple strategy on three seeds and fails if the ending becomes unreachable.
