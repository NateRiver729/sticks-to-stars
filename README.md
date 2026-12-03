# Sticks to Stars

You start alone on Earth with nothing. Pick up sticks and stones, level up, and every level brings one more person who can take a job off your hands. Research your way from fire to rockets while time speeds up and Earth slowly wears out, then get your people off the planet.

This is **v0.04**. You give the orders instead of walking around yourself. There are 59 technologies on the tech tree, a solar system you can explore from the very first minute, a hangar where you build each spacecraft from parts, and sound effects and music, all made in code.

## How to play

- **Click a resource** (a branch, rock, tree, berry bush, ore, ...) and the nearest free person walks over and starts working it.
- **Click a building** to open its panel: see who works there, remove people, add the next free person, or pick someone by name.
- **Click a person** (on the map or in the People list) to give them a job with one of their Work buttons.
- Every level brings one more person. People only work when you send them.
- **Build** tab: pick a building, then click the map to place it. Hold Shift to place several. Right-click or Esc cancels.
- The tabs along the top switch views while the colony keeps running:
  - **Earth** and **Moon**: the two surfaces. The Moon opens after the first crewed landing; its crew needs oxygen and water.
  - **Solar system**: drag, zoom and click planets, moons, the asteroid belt and Halley's Comet. Open from the start.
  - **Missions**: press **Design craft** to open the hangar. Add tanks, engines, boosters, a capsule, a lander and more, and check range, liftoff thrust and seats before you launch. In flight you see the picture, the telemetry, a flight log, and a cutaway of the craft with fuel draining and the crew inside.
  - **Tech tree**: the whole research tree. Click a technology to see what it unlocks and research it.
- **Sound** and **Music** buttons in the top bar turn them on and off.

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

- `src/data/` holds all game content as typed data: resources and eras, jobs, buildings, techs, missions, spacecraft parts and solar system bodies. Adding a tech, job or building is a data change, not an engine change.
- `src/game/game.ts` is the economy: stockpile, levels, techs, time and Earth's health. `craft.ts` works out whether a spacecraft design can fly a mission.
- `src/world/` is the living world: map generation, pathfinding, and the people walking around doing jobs on Earth and the Moon. `colony.ts` ties the surfaces and the space program together. No DOM code, so tests run whole games.
- `src/render/` draws the world, people and buildings on a canvas (no image files; everything is drawn in code).
- `src/ui/` holds the panels, the tech tree, the solar system view and mission control with the hangar.
- `src/audio/` makes every sound effect and the music live with the Web Audio API (no audio files).
- `src-tauri/` wraps the web game as a desktop app with [Tauri](https://tauri.app).
- `tests/playthrough.test.ts` plays the whole game with a simple strategy on three seeds and fails if the ending becomes unreachable.
