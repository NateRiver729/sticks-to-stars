# Sticks to Stars: every update

This list covers everything in the roadmap, split into updates you can ask for one at a time. For example, say "do v0.05". They're in build order, because each one builds on the ones before it. Each update is playable on its own and follows the "Built into every version" rules: real data with sources, new ways to fail, saves that carry over, a full test game, and a Windows build.

Already done: v0.01 to v0.04.

## Phase 1: Foundations on Earth

| Update | Name | What it adds |
| --- | --- | --- |
| v0.05 | UI built for everything (smooth, clean, quality of life, settings, saves, music, seasons) | A new interface made to hold the whole roadmap before the systems arrive. A scalable layout with docked, resizable panels and tabs; one shared panel style for buildings, people, machines, planets and ships; tables that stay fast with millions of rows (sorting, filtering, search); a zoom system that can go from a camp to a galaxy; a time-controls bar for the slow clock and warp; an alert and notification center; tooltips that link into the encyclopedia; unit display (kg, K, Pa, AU, light years) and big-number formatting; keyboard shortcuts; UI scaling and readable text at any resolution; colorblind-safe palettes; and the existing v0.04 screens moved onto it. Full details below the table |
| v0.06 | Science database and slow clock | Elements, minerals, materials and processes stored as data. A periodic table screen and an encyclopedia with sources. The new slow clock (1× is about 1 game minute per second) with time warp that stops by itself when something needs you |
| v0.07 | Rocks and ores | Real rock types on the map, about 25 real minerals with formulas and grades, prospecting and panning |
| v0.08 | First metals | Charcoal, real furnace temperatures, copper, tin, bronze, lead and bloomery iron, ore grade and slag |
| v0.09 | Mass and haulage | Everything has a mass in kg, stockpiles at each building, haulers, carts, roads and storage limits |
| v0.10 | Living people | Each person has skills that grow, a career path, aging, family, injuries, health effects from their job, and morale |
| v0.11 | Farming | Soil nitrogen, phosphorus, potassium and pH, real crops and seasons, livestock with real feed use, preserving food, nutrition |
| v0.12 | Water | Rivers, floods, wells, irrigation, aqueducts, sewers, and diseases spread by dirty water |
| v0.13 | Construction | Real material strength, lime mortar and concrete, foundations, collapses and bridges |
| v0.14 | Deep mining | Open pits, shafts, timbering, ventilation and firedamp, flooding and pumps, ore running out |
| v0.15 | Water, wind and steam (tiers T0 to T2) | Waterwheels, windmills, boilers with pressure ratings that can explode, steam engines first used to pump out mines |

### v0.05 in detail: smooth, clean, and full of quality of life

**Smooth and clean**
- Locked 60 fps or better, with rendering that only redraws what changed and panels that never stutter while the world runs.
- Eased animations on every panel, tab, tooltip and camera move, with smooth zoom and pan (inertia, zoom to cursor).
- One clean visual style: a consistent type scale, spacing grid, icon set and color tokens, light and dark themes, and no clutter. Detail appears when you ask for it.
- Instant feedback: every click gets a sound and a visual response, hover states everywhere, and loading never blocks the screen.

**Quality of life**
- Undo and redo for building placement, assignments and queues.
- Command palette (Ctrl+K) to jump to any building, person, resource, tech or screen by typing.
- Fully rebindable keyboard shortcuts, with a cheat sheet on ?.
- Drag to select many workers or buildings and give orders in bulk. Copy and paste building settings.
- Repeat and infinite craft queues, reorder by dragging, and "craft max" buttons.
- Pin any resource, building or goal to an always-visible tracker.
- Smart tooltips: hover anything to see what it is, what makes it, what uses it and where it is, with shift-hover for full detail and a click into the encyclopedia.
- Recipe lookup both ways: "how do I make this?" and "what can I make with this?".
- Notification center with filters, mute per type, and click-to-jump to the cause.
- Bookmarked camera spots and a minimap.
- Pause from anywhere, with orders allowed while paused, plus speed keys 1–5.
- Autosave with several rotating slots, quick save and quick load, and save thumbnails.
- Search and filter boxes in every list. Sort tables by any column.
- Resource rates shown as per minute, per hour or per day, with trend arrows and small history graphs.
- Idle worker alert and a one-click "next idle worker" button.
- Hotbar for building and favorite actions.
- Panels that remember their size, position and tab, and layouts you can save.
- Settings for UI scale, text size, colorblind modes, reduced motion, audio channels, edge scrolling and confirm prompts.
- First-run hints that teach the new UI, and a way to turn them off.

**Menus and pages**
- A real main menu: Continue, New game, Load, Settings, Credits, Quit.
- Settings page with tabs:
  - Graphics: resolution, fullscreen or windowed, frame cap, quality, animations, weather effects.
  - Interface: UI scale, text size, theme, tooltip delay, number format, units (metric, with optional Kelvin or Celsius), date format.
  - Audio: master, music, effects, ambience and UI volume, music variety, mute when the window is in the background.
  - Gameplay: autosave interval and slots, pause on alerts, warp auto-stop rules, edge scrolling, confirm prompts, hints.
  - Controls: every key rebindable, mouse sensitivity, invert zoom.
  - Accessibility: colorblind modes, high contrast, reduced motion, larger cursor, subtitles for sound cues.
- Saves page: every save with a thumbnail, date, playtime, in-game date and population. Rename, duplicate, delete, sort and search saves. Open the saves folder. Autosaves and manual saves kept apart.
- Pause menu and a stats page for the current game.

**Music, lots of it**
- A big soundtrack generated live by the game's own music engine, so it never loops the same way twice.
- Music for each situation: a calm day, night, building, research, danger, a launch, space, the Moon, and the main menu.
- Music for each era, so the sound grows from drums and flutes in the stone age to orchestras, synths and beyond.
- Music for each season, plus small musical cues for discoveries, finished buildings and new workers.
- Smooth crossfades between tracks, and a music player in settings for picking or skipping tracks.

**Seasons**
- Spring, summer, autumn and winter, each with its own look: colors, snow, falling leaves, longer or shorter days, weather and ambient sounds. Each season has its own music too.
- In v0.05 the seasons are for look and sound. Their real effect on crops and people arrives with farming in v0.11.

## Phase 2: The industrial Earth

| Update | Name | What it adds |
| --- | --- | --- |
| v0.16 | Machines you design | Big machines like blast furnaces built piece by piece, wear, maintenance crews and spare parts, accidents with investigations |
| v0.17 | Planning tools | A production planner, flow charts, a bottleneck finder, statistics, alerts, search across everything, and the quest atlas goal book |
| v0.18 | Chemistry engine | Reaction temperature, pressure and catalysts, equilibrium, distillation and separation, impurities, chemical hazards. Acids, alkalis, soda ash and glass |
| v0.19 | Iron to steel | Coke ovens, the blast furnace and its byproducts, oxygen steelmaking, alloys, the iron–carbon phase diagram and heat treatment |
| v0.20 | Heat and fluids | Waste heat, efficiency limits, heat exchangers, cooling towers, pipes with real pressure and flow, tanks |
| v0.21 | Electricity (tiers T3 and T4) | Dynamos, DC and AC, transformers, line losses, keeping supply and demand balanced, blackouts, energy storage |
| v0.22 | Oil and gas | Drilling, splitting crude into its real fractions, cracking, natural gas, fuels |
| v0.23 | Industrial chemicals | Plastics from oil, salt electrolysis into chlorine and caustic soda, Haber–Bosch fertilizer, phosphate and potash |
| v0.24 | Logistics and vehicles | Rail with signals and timetables, ports and ships, warehouses, and land and water vehicles designed from parts |
| v0.25 | Medicine and health | Real diseases, vaccines, antibiotics and resistance, pandemics spreading through contact networks, a population pyramid |
| v0.26 | Society and government | Growing from a band to a state, laws, taxes, policies, unrest and strikes |
| v0.27 | Money, markets and rivals | Coins made from your own metals, banks and prices, plus rival settlements that trade, compete for ore and race you |
| v0.28 | A whole planet | Zoom from your map out to the whole globe, regions with different geology and climate, oceans, expanding into new regions |
| v0.29 | Climate and ecology | A real carbon cycle and climate feedbacks, every byproduct tracked, food webs, overhunting and overfishing collapses |
| v0.30 | Weather and disasters | Seasons, storms, droughts, earthquakes, tsunamis, eruptions at real frequencies, buildings designed to survive them |
| v0.31 | Electronics and computers | Relays, vacuum tubes and radio, then logic gates and a working computer built from parts |
| v0.32 | Advanced materials | Aluminium (Bayer and Hall–Héroult), titanium (Kroll), rare-earth magnets, composites, ceramics, purity grades |
| v0.33 | Sand to chips | Purifying silicon, growing crystals, lithography, circuit generations up to microprocessors |
| v0.34 | High voltage and automation (tier T5) | Turbines and arc furnaces, assembly lines, robots, programmable factories and AI helpers |
| v0.35 | Nuclear power (tier T6) | The uranium fuel chain, real isotopes and decay, reactors, reprocessing and waste |
| v0.36 | Knowledge and genetics | Libraries and universities, knowledge that can be lost, selective breeding, and a gene editing lab |
| v0.37 | Flight | Balloons, airships, planes and helicopters, designed from parts |

## Phase 3: Real rocketry and near space

| Update | Name | What it adds |
| --- | --- | --- |
| v0.38 | Real rocket physics | The rocket equation, real engine efficiency, propellant chains (liquid oxygen, liquid hydrogen, RP-1, methane), staging, max-Q, sounding rockets |
| v0.39 | Orbits and satellites | Real orbital mechanics, the first satellite, constellations, remote sensing that finds ore, space debris |
| v0.40 | Crewed spaceflight | Basic life support, heat shields and reentry, abort systems, spacesuits, crewed orbit |
| v0.41 | Real solar system map | Every planet and major moon at real positions on a real calendar, true-scale and readable views, filters, a time slider |
| v0.42 | Space stations | Modules, docking, airlocks, attitude control, resupply |
| v0.43 | The real Moon | Landing, real regolith chemistry, a Moon base, getting power through 14-day nights |
| v0.44 | Lunar industry and signature resources | Oxygen from ilmenite, polar ice, helium-3, KREEP, a mass driver, and the signature resource system |
| v0.45 | Full life support | Air, water and food tracked to the gram, the Sabatier reaction, radiation dose, bone and muscle loss |
| v0.46 | Reusable rockets and shipyards | Propulsive landing, fuel depots, storing cryogenic fuel, building in orbit |
| v0.47 | Mission planning | Porkchop plots, transfer windows, gravity assists, aerobraking, communication delays and ground stations |
| v0.48 | Mars | Landing through thin air, a crewed mission, a Mars base, making methane on Mars, perchlorate cleanup |
| v0.49 | Every known small body and planetary defense | Over a million catalogued asteroids and comets with real orbits and shapes, all landable. Tracking near-Earth asteroids and deflecting them |
| v0.50 | Asteroid mining | C, S and M types, mining in microgravity, capturing asteroids |
| v0.51 | Venus and Mercury | Cloud stations, Venus deuterium and sulfuric acid, Mercury's solar power and metals |
| v0.52 | Nuclear propulsion | Nuclear thermal rockets, ion and plasma thrusters, RTGs, radiation-hardened parts |
| v0.53 | Jupiter system | Every Jupiter moon, its radiation, a base on Callisto, probes into Europa's ocean, power from Io and tethers |
| v0.54 | Saturn system | Every Saturn moon, mining ice from the rings, Titan settlements, Enceladus, planetary protection |
| v0.55 | Outer solar system | Uranus and Neptune and all their moons, Triton, Pluto, the Kuiper belt, comets, scooping fuel from gas giants |
| v0.56 | Space infrastructure | Cyclers, skyhooks, a space elevator, launch loops, orbital rings, beamed power, laser communications |
| v0.57 | Space hazards | Solar flares and storm shelters, radiation belts, micrometeoroids, reliability and repairs |
| v0.58 | Rotating habitats | O'Neill cylinders and stations with real spin gravity |
| v0.59 | Fusion (tier T7) | Deuterium–tritium and deuterium–helium-3 reactors, superconductors, fusion drives |
| v0.60 | Exodus | Earth's decline from the climate model, arks, seed vaults, gene banks, choosing what to take |
| v0.61 | Terraforming | Real terraforming physics for Mars and Venus, closed ecosystems, seeding life |
| v0.62 | Solar economy | Trade routes for signature resources, colonies that need each other, colony societies |
| v0.63 | Telescopes and discovery | Optical, radio and infrared telescopes, spectroscopy, exoplanet detection, the solar gravitational lens telescope at 550 AU |

## Phase 4: The stars

| Update | Name | What it adds |
| --- | --- | --- |
| v0.64 | Real star map | Real stars from Gaia and Hipparcos, every confirmed exoplanet, stars that move, constellations that change as you travel |
| v0.65 | Landable worlds with correct chemistry | Planets generated from real formation physics, validation tests, habitability profiles for every world |
| v0.66 | Interstellar precursors | Laser-sail probes, deep space probes, light lag on the map |
| v0.67 | Starships | Generation, sleeper and embryo ships, relativity, dust shielding, braking with magnetic sails |
| v0.68 | The real neighborhood | Alpha Centauri, Proxima, Barnard's Star, TRAPPIST-1 and the other real destinations, and a foothold in a second system |
| v0.69 | Every kind of star | Flaring red dwarfs, white dwarfs, pulsars for navigation, binaries, carbon worlds, lava worlds, unusual planetary systems |
| v0.70 | Alien skies and life | Reading exoplanet atmospheres, biosignatures and false positives, microbial life as a resource |
| v0.71 | Dyson swarms (tiers T8 and T9) | Orbital industry, taking Mercury apart, star lifting, Matrioshka brains |
| v0.72 | Moving worlds and stars | Moving Earth outward with asteroid flybys, stellar engines, the Gliese 710 flyby |

## Phase 5: The universe

| Update | Name | What it adds |
| --- | --- | --- |
| v0.73 | The Milky Way | The whole galaxy generated, regions, the galactic habitable zone, galactic archaeology, molecular clouds, where the elements came from, supernovae and gamma-ray bursts |
| v0.74 | Black holes | Their anatomy, time dilation, accretion power, the Penrose process, superradiance, mergers and gravitational waves |
| v0.75 | A galaxy-wide civilization | Self-copying probes, spreading across the galaxy, many Dyson swarms, Kardashev Type III |
| v0.76 | Physics frontier | Particle accelerators and superheavy elements, antimatter production, exotic materials, cosmology observatories |
| v0.77 | Other galaxies | The Local Group, relativistic travel between galaxies, the Andromeda collision |
| v0.78 | The cosmic web | Superclusters and voids, the dark energy horizon, seeing back in time, one zoom from your camp to the whole cosmos |
| v0.79 | Deep time | The Sun's real evolution, the far future eras, the age of black holes, cosmic computing |

## Phase 6: Finishing

| Update | Name | What it adds |
| --- | --- | --- |
| v0.80 | Game modes | Alternative starts, challenges, sandbox, shared seeds, hardcore realism |
| v0.81 | Modding | The whole science database opened up for players to add elements, recipes, crops, worlds and stars |
| v1.0 | Sticks to Stars | Full balancing and polish, every system tuned together, about 5,000 to 10,000 hours to 100% |

## Notes

- The tech tree grows with every update, toward the 1,000+ real techs in the roadmap.
- The order can change. If you want something sooner, ask for it, and I'll say what it depends on.
- Some updates are much bigger than others and may take more than one session.

