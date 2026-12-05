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
| v0.31 | Electronics and computers | Relays, vacuum tubes and radio, then transistors and the first computers, made in factories and used as compute |
| v0.32 | Advanced materials | Aluminium (Bayer and Hall–Héroult), titanium (Kroll), rare-earth magnets, composites, ceramics, purity grades |
| v0.33 | Sand to chips | Purifying silicon, growing crystals, lithography, circuit generations up to microprocessors |
| v0.34 | High voltage and automation (tier T5) | Turbines and arc furnaces, assembly lines, robots, automated factories set up from menus, and AI helpers |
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

## After 1.0: the other 999/1000

v1.0 builds every system once, from sticks to the end of the universe. After v1.0 the game goes back through every one of those systems and takes it to full real-world breadth, then raises the scale until nothing is left out. The same rules still apply: real data with sources, no story, every solid world landable with correct chemistry, light speed as the limit, and a full test game plus a Windows build for every update.

Numbering: updates run v1.01, v1.02 and so on. Each big part ends in a milestone release (v2.0, v3.0, v4.0, v5.0, v6.0, v7.0) that tunes everything in that part together.

| Part | Updates | Milestone | Scope |
| --- | --- | --- | --- |
| A. The complete Earth | v1.01 to v1.99 | v2.0 | Every rock, element, reaction, material, machine, organism and system on one planet |
| B. The complete solar system | v2.01 to v2.50 | v3.0 | Engineering-grade spaceflight and every known body settled with its own industry |
| C. The stars | v3.01 to v3.30 | v4.0 | A real stellar physics engine and a civilization spread across many star systems |
| D. The galaxy, the universe and deep time | v4.01 to v4.40 | v5.0 | Galactic dynamics, cosmology, other galaxies, and time all the way to heat death |
| E. The frontier and the engine | v5.01 to v5.22 | none | The physics frontier and an engine built for universe scale |
| F. Inhumane scale | v5.23 to v5.70 | v6.0 | Every system and progression made absurdly large: 30 power tiers, a million techs, millions of parts, billions of people |
| G. An infinite universe | v6.01 to v6.12 | none | Beyond every real catalogued object, a seeded, endless universe generated from physics, every world landable with correct chemistry |
| H. Engineering planets and stars | v6.13 to v6.27 | none | Moving planets and moons, building atmospheres, taking worlds apart, turning a gas giant into a star, star lifting, stellar engines, black hole engineering |
| I. Multiverse seeds | v6.28 to v6.32 | none | Very far off and clearly hypothetical: universes with different physical constants |
| J. Megastructures, disasters, disease, relativity and space weather | v6.33 to v6.63 | none | Megastructures at real material limits, physics-driven disasters, evolving pathogens, time dilation and radiation for every crew |
| K. Oceans, accidents, asteroid capture and rogue planets | v6.64 to v6.84 | none | Deep-sea mining and undersea habitats, ocean colonies under alien ice, fire and explosion physics, capturing asteroids, starless worlds |
| M. Suits, debris, exotic mining, antimatter, long voyages, low gravity and waves | v6.85 to v6.99 | v7.0 | Layered spacesuits, Kessler cascades, mining every state of matter, antimatter traps, cryosleep and generation ship biology, low gravity health, real radio link budgets |
| N. Salvage, surveying, navigation and sample return | v7.01 to v7.12 | none | Wrecks that stay where they fall, maps built by surveying, navigation by stars and chronometers, rocks brought home and analyzed |
| O. Local time, skies, visitors, rings, Trojans, cold industry, lightning and giant telescopes | v7.13 to v7.29 | none | Every world's own clock and sky, interstellar visitors, ring and Trojan colonies, free cold, electric weather, solar-system-sized telescopes |
| P. Meteorites, caves, naked-eye astronomy, impacts, magnetic fields, seasons, reserves, tidal heat and the go-anywhere map | v7.30 to v7.39 | none | Plus every system generated on worlds across the whole universe |
| Q. Radon, dunes, wildfires, water worlds, heavy planets, tiny worlds and giant planet interiors | v7.40 to v7.46 | none | Hidden radiation, moving sand, natural fire, ocean planets, super-Earth gravity wells, asteroid microgravity, what lies inside gas giants |
| R. Precision, measurement, blasting, bearings, nuclear waste, isotopes, clean rooms, big instruments, vibration, moving ground, shelf life and new drives, and the living universe | v7.47 to v7.59 | none | The hidden engineering under every industry, from tool precision and inspection to blasting, bearings, waste, clean rooms and shelf life |
| S. Storms, radio quiet and escaping air | v7.60 to v7.62 | none | Weather on every world, protecting radio-quiet sites, atmospheres leaking to space |
| T. Forever | v7.63 onward | none | Updates that never stop |

## Phase 7: Every rock and mineral

| Update | Name | What it adds |
| --- | --- | --- |
| v1.01 | Plate tectonics engine | Plates that rift, collide and subduct. Each map's geology is generated from a real tectonic history, so mountains, basins and ore belts sit where physics puts them |
| v1.02 | Ore deposit models | More than 40 real deposit types form where the geology allows: porphyry copper, VMS, SEDEX, skarn, kimberlite pipes, laterite nickel, banded iron formations, placers, evaporites, Mississippi Valley lead–zinc, IOCG, orogenic gold, roll-front uranium |
| v1.03 | Every known mineral | The full approved mineral list (about 6,100 species) with formula, crystal system, hardness, density, cleavage, and whether it's worth mining |
| v1.04 | Identifying minerals | Hand lens, streak plate, acid test, thin sections under a microscope, X-ray diffraction and assay labs. Getting it wrong costs you |
| v1.05 | How rocks form | Magma differentiation (Bowen's reaction series), sediment transport and burial, metamorphic facies by pressure and temperature, and rock textures you can read |
| v1.06 | Geochemistry and geophysics | Soil and stream sampling, anomalies and pathfinder elements, plus magnetic, gravity, seismic, electromagnetic and radiometric surveys |
| v1.07 | Resource estimation | Drilling programs, core logging, block models, cut-off grades, reserves versus resources, dilution and recovery |
| v1.08 | Mine engineering | Room and pillar, longwall, block caving, sublevel stoping, cut and fill. Rock mechanics, rockbursts, subsidence, and tailings dams that can fail |
| v1.09 | Mineral processing in full | Crushing and grinding circuits sized by work index, flotation reagents, gravity, magnetic and electrostatic separation, heap and tank leaching, thickeners, full mass balances |
| v1.10 | Groundwater | Aquifers, permeability, drawdown cones, contamination plumes and the real chemistry of acid mine drainage |
| v1.11 | Volcanoes and earthquakes in depth | Real magma chemistry, eruption sizes on the VEI scale, fault models, seismic hazard maps, geothermal power |
| v1.12 | Gems, salts and industrial minerals | Diamond grading, corundum, beryl, plus clays, zeolites, gypsum, potash, borates, phosphate rock and specialty sands |

## Phase 8: Every element and isotope

| Update | Name | What it adds |
| --- | --- | --- |
| v1.13 | All 118 elements produced | Every element gets a real production route, or the real reason it can't be made in bulk, with real abundance and price ranges |
| v1.14 | The full chart of nuclides | About 3,300 known nuclides with half-lives, decay modes, branching ratios and decay heat. Every radioactive material ages correctly in storage |
| v1.15 | Byproduct metals | Gallium from bauxite, germanium and indium from zinc, tellurium and selenium from copper refinery slimes, rhenium from molybdenite, hafnium from zirconium. You only get them by running the main chain |
| v1.16 | Rare earth separation | Monazite, bastnäsite and ionic clays, hundreds of solvent-extraction stages, and thorium handling |
| v1.17 | Platinum group metals | Matte smelting and refinery chemistry that separates platinum, palladium, rhodium, ruthenium, iridium and osmium one by one |
| v1.18 | Air separation and noble gases | Cryogenic distillation of air for nitrogen, oxygen, argon, neon, krypton and xenon, plus helium from natural gas |
| v1.19 | Halogens and alkali metals | Bromine from brine, iodine from seaweed and caliche, fluorine (and why it's so dangerous), lithium from brine and spodumene, sodium, potassium and cesium |
| v1.20 | Isotope separation | Gaseous diffusion, centrifuges, laser methods, heavy water, boron-10, lithium-6, carbon-13 and oxygen-18, each costed in real separative work |
| v1.21 | Radiochemistry and medical isotopes | Molybdenum-99 and technetium-99m, cobalt-60, research reactors, hot cells, dosimetry |
| v1.22 | Transuranic elements | Plutonium, americium, curium and californium made in reactors, plus heavy-element targets for accelerators |
| v1.23 | Ultra-purity | Zone refining, purity from 99.9999% to 99.9999999%, impurity spec sheets, and contamination tracked in parts per billion |
| v1.24 | Toxicology | Real exposure limits for beryllium, mercury, cadmium, arsenic, thallium and the rest, workplace monitoring and cleanup |

## Phase 9: Complete chemistry

| Update | Name | What it adds |
| --- | --- | --- |
| v1.25 | Thermodynamic database | Enthalpy, entropy and heat capacity for thousands of species. Gibbs energy decides whether a reaction will run at all |
| v1.26 | Kinetics and reactors | Rate laws, activation energy, batch, stirred-tank and plug-flow reactors, and runaway reactions |
| v1.27 | Unit operations | Distillation columns stage by stage, absorption, extraction, crystallization, drying, filtration, membranes and adsorption |
| v1.28 | Process design | Flowsheets you draw, recycle loops, mass and energy balances solved live, piping and instrument diagrams, control loops |
| v1.29 | Electrochemistry | Electrolysis cells and overpotentials, batteries designed from their chemistry (lead–acid to lithium to solid state), fuel cells, corrosion and cathodic protection |
| v1.30 | Organic chemistry | Functional groups and real reaction classes (substitution, addition, oxidation, condensation, Grignard, Friedel–Crafts and more), building molecules step by step |
| v1.31 | Petrochemicals in full | Steam crackers, aromatics, olefins and the whole tree of intermediates: ethylene oxide, styrene, acrylonitrile, caprolactam and hundreds more |
| v1.32 | Polymers | Chain and step growth, molecular weight, about 100 real polymers with real properties, additives and recycling |
| v1.33 | Catalysis | Making catalysts, supports, poisoning and regeneration, zeolites and enzymes |
| v1.34 | Coal chemistry and synthetic fuels | Coal tar, gasification, Fischer–Tropsch, methanol to olefins |
| v1.35 | Fine chemicals and medicines | Multi-step synthesis with real yields, chirality and purity, real drugs from aspirin to antibiotics, and testing as a process |
| v1.36 | Specialty chemicals | Dyes, pigments, coatings, adhesives, surfactants and lubricants |
| v1.37 | Industrial gases and cryogenics | Every hydrogen production route, ammonia, CO₂ capture, liquefaction cycles |
| v1.38 | Process safety | Hazard reviews, relief valves, flammability limits, dust explosions, toxic releases with real plume models |

## Phase 10: Materials and manufacturing

| Update | Name | What it adds |
| --- | --- | --- |
| v1.39 | Microstructure engine | Grains and phases, phase diagrams for hundreds of alloy systems, and properties calculated from the structure |
| v1.40 | Shaping metal | Casting, forging, rolling, extrusion and drawing, with real defects, yields and heat treatment schedules |
| v1.41 | Machining and tolerances | Lathes, mills and grinders, cutting speeds, tool wear, fits and tolerances. Parts that don't fit fail |
| v1.42 | Welding and joining | Welding processes, heat-affected zones, inspection, fatigue cracks |
| v1.43 | Standard parts | A catalog of fasteners, bearings, gears, springs, seals and motors. Machines are assembled from them |
| v1.44 | Measurement and quality | Instruments, calibration chains, statistical process control, scrap rates |
| v1.45 | Glass, ceramics and refractories | Furnace linings that wear out, optical glass, technical ceramics |
| v1.46 | Composites | Glass, carbon and aramid fibers, resins, layups, autoclaves, damage tolerance |
| v1.47 | Optics and photonics | Lenses, mirrors, coatings, every major laser type, fiber optics |
| v1.48 | Semiconductors to the frontier | Process nodes from 10 µm down to 2 nm, EUV lithography, yield, fabs as megaprojects, plus gallium arsenide, gallium nitride and silicon carbide |
| v1.49 | Superconductors and magnets | Low and high temperature superconductors, wire manufacturing, cryogenic plants |
| v1.50 | Nanomaterials | Carbon nanotubes, graphene, nanoparticles, atomic layer deposition |
| v1.51 | 3D printing | Metal and polymer additive manufacturing, later printing on other worlds from local materials |
| v1.52 | Materials testing | Tensile, fatigue, creep, fracture toughness and radiation damage tests. Every datasheet is earned by testing |

## Phase 11: Engineering systems in full

| Update | Name | What it adds |
| --- | --- | --- |
| v1.53 | Real power flow | Load-flow solving, reactive power, frequency control, protection relays, grid stability and cascading blackouts |
| v1.54 | Power plants by design | Rankine, Brayton and combined cycles, hydro dams, wind and solar farms on real resource maps, pumped hydro, batteries and hydrogen storage |
| v1.55 | Fluid networks in full | Compressible flow, water hammer, pump curves, gas pipelines, district heating |
| v1.56 | Structures | Load paths, beams, trusses and shells, wind and earthquake loads, skyscrapers, dams and bridges designed and checked |
| v1.57 | Buildings and climate control | Heat loss, ventilation, air quality and building energy use |
| v1.58 | Instruments and alarms | Gauges and sensors on every process variable, alarms, and controllers set with menus and sliders (no code) |
| v1.59 | Compute as a resource | Data centers built from your own chips. Compute speeds up research, runs AI helpers and plans logistics (no CPU design) |
| v1.60 | Networks | Telegraph, telephone, radio links and packet networks, an in-game internet linking your settlements, with real latency and bandwidth |
| v1.61 | Software and AI | Operating systems, databases and machine learning trained on your own game data. AI that runs factories needs compute you built |
| v1.62 | Robotics in depth | Kinematics, grippers, mobile robots, swarms, maintenance robots |
| v1.63 | Vehicles in full | Engines by type, transmissions, aerodynamics, ship hulls, wing design |
| v1.64 | Rail and roads in full | Gradients, curves, signal blocks and traffic simulation |
| v1.65 | Reliability engineering | Failure rates, redundancy, preventive maintenance schedules and spare-parts logistics |
| v1.66 | Megaprojects | Canals, tunnels and giant dams built over years by thousands of workers and their supply chains |

## Phase 12: Life in full

| Update | Name | What it adds |
| --- | --- | --- |
| v1.67 | Biochemistry | Metabolic pathways and nutrients down to vitamins and trace minerals, with every food's real composition |
| v1.68 | Human physiology | Heart, lungs, kidneys, temperature regulation and sleep modeled per person. Injury and illness act on the model |
| v1.69 | Medicine in full | Diagnostics, imaging, surgery, about 1,000 real conditions, drug interactions, hospitals as systems |
| v1.70 | Genetics | Real genomes for crops and livestock, inheritance, mutation, population genetics, inbreeding |
| v1.71 | Microbiology and fermentation | Bacteria, yeasts, fungi and viruses, and the industries built on them: brewing, vinegar, antibiotics, enzymes, citric acid |
| v1.72 | Agriculture in full | Hundreds of real crop varieties, pests and diseases, rotation, soil carbon, irrigation salting, machinery, greenhouses and vertical farms |
| v1.73 | Animals in full | Real breeds, feed conversion, veterinary care, fisheries and aquaculture |
| v1.74 | Ecology in full | Thousands of real species in food webs, population dynamics, invasive species, extinction and rewilding |
| v1.75 | Forestry and wood chemistry | Tree growth models, sustainable yield, pulp, paper, lignin and cellulose |
| v1.76 | Synthetic biology | Engineered microbes that make fuels, plastics and drugs, and bioleaching that pulls metal from ore |
| v1.77 | Closed ecosystems | Sealed habitats with carbon, nitrogen, phosphorus and oxygen balanced over years, and the real ways they collapse |
| v1.78 | Space biology | Plants and microbes in low gravity and high radiation, food production on every world |
| v1.79 | Human adaptation | Long-term effects of low gravity and radiation, and populations that drift genetically over generations |
| v1.80 | Suspended animation research | Cryobiology at its real current limits, with what's possible and what stays research clearly marked |

## Phase 13: The whole Earth, simulated

| Update | Name | What it adds |
| --- | --- | --- |
| v1.81 | Global grid | The whole planet at fine resolution, with real Earth topography as an option or generated Earth-like worlds |
| v1.82 | Atmosphere model | Circulation cells, jet streams, monsoons and fronts that produce real weather |
| v1.83 | Ocean model | Currents, the thermohaline circulation, upwelling, sea ice and tides |
| v1.84 | Ice ages | Glaciers, ice sheets and Milankovitch cycles over tens of thousands of years |
| v1.85 | Planet-wide element cycles | Carbon, nitrogen, phosphorus, sulfur and water tracked across the whole Earth |
| v1.86 | Moving biomes | Vegetation follows the climate: deserts spread and forests migrate |
| v1.87 | Geological time on Earth | Erosion, sea level and plate motion over millions of years when you warp |
| v1.88 | Earth's natural death | The Sun brightens about 1% every 110 million years, the carbonate–silicate cycle fails and the oceans are lost. It all comes out of the models, nothing is scripted |
| v1.89 | Pollution at planet scale | Pollution transport, ozone chemistry, soil erosion, ocean acidification and cleanup |
| v1.90 | Geoengineering | Solar shades, stratospheric aerosols and carbon removal, with real side effects |
| v1.91 | Extreme hazards | Supervolcanoes, impacts with real crater physics, megatsunamis and magnetic field reversals |
| v1.92 | Earth observation | Your satellites measure all of the above, and the data feeds your planning tools |

## Phase 14: Civilization at scale

| Update | Name | What it adds |
| --- | --- | --- |
| v1.93 | Millions of people | Every person still simulated with needs, skills and family, at the scale of whole countries |
| v1.94 | Cities | Zoning, districts, housing, utilities, traffic and growth patterns |
| v1.95 | Education and research institutions | Training pipelines and specialties, with research output tied to real people |
| v1.96 | Economy in full | Input–output tables, labor markets, prices, inflation and credit, with many settlements and rival nations acting as economic agents |
| v1.97 | Rules and standards | Laws, regulations, engineering standards and permits as systems with measurable effects |
| v1.98 | World trade | Shipping lanes, ports, tariffs and chokepoints |
| v1.99 | Earth balancing pass | Every Earth system tuned together |
| v2.0 | The complete Earth | Milestone release: one planet simulated in full |

## Phase 15: Rocketry at engineering detail

| Update | Name | What it adds |
| --- | --- | --- |
| v2.01 | Combustion chemistry | Chemical equilibrium for every propellant pair, specific impulse calculated from the chemistry, exotic propellants |
| v2.02 | Engine cycles | Pressure-fed, gas generator, expander, staged combustion and full-flow cycles, with turbopumps designed part by part |
| v2.03 | Nozzles, injectors and cooling | Regenerative, ablative and film cooling, and combustion instability |
| v2.04 | Solid and hybrid motors | Grain geometry and burn rates |
| v2.05 | Ascent and aerodynamics | Drag, heating and trajectory optimization |
| v2.06 | Rocket structures | Tanks, pressurization, buckling and mass fraction |
| v2.07 | Guidance, navigation and control | Star trackers, gyroscopes and flight computers configured from menus |
| v2.08 | Reentry and heat shields | Ablators, tiles, plasma blackout and entry corridors at every world with air |
| v2.09 | Spacecraft systems | Power, thermal, communications, propulsion and data handling, each designed and sized |
| v2.10 | Life support at component level | CO₂ scrubbers, oxygen generators and water recovery units, each of which fails and needs spares |
| v2.11 | Spacewalks and suits | Suit pressure, prebreathing, tools and dust |
| v2.12 | Launch sites | Pads, ranges, ground systems and weather rules |
| v2.13 | Testing | Static fires, test stands, qualification and failure investigations |
| v2.14 | Advanced propulsion in full | Hall and gridded ion thrusters, magnetoplasma and MPD thrusters, solar sails, nuclear pulse and fission fragment designs, all with real physics |

## Phase 16: Orbits at full fidelity

| Update | Name | What it adds |
| --- | --- | --- |
| v2.15 | N-body orbits | Real perturbations, planetary oblateness, resonances, Lagrange points and halo orbits |
| v2.16 | Low-energy transfers | The interplanetary transport network and ballistic capture |
| v2.17 | Deep-space navigation | Ranging and orbit determination with real errors |
| v2.18 | Debris environment | Collisions in crowded orbits, where a Kessler cascade can emerge |
| v2.19 | Rendezvous and docking in full | Proximity operations, approach corridors, capture |
| v2.20 | Long-term orbit evolution | Tides, the Yarkovsky effect and orbits that change over millions of years |
| v2.21 | Ephemeris accuracy | Positions tested against JPL data to set tolerances |
| v2.22 | Automated flight plans | Navigation across the whole solar system that keeps working during warp |

## Phase 17: Every world, settled

| Update | Name | What it adds |
| --- | --- | --- |
| v2.23 | Planetary interiors | Cores, mantles and crusts modeled per world, with seismology on other worlds |
| v2.24 | Real terrain everywhere | Surfaces built from real elevation data (LRO, MRO, MESSENGER and other missions) where it exists, and from physics everywhere else |
| v2.25 | Lava tubes and caves | Real candidate sites, used as radiation shelters |
| v2.26 | Regolith engineering | Sintering, compaction, dust toxicity and abrasion |
| v2.27 | Mars in full | Dust storms, seasonal CO₂ caps, brines, mapped subsurface ice and ancient lakebeds |
| v2.28 | Venus in full | Atmosphere dynamics, a 465 °C surface, high-temperature electronics and floating cities |
| v2.29 | Mercury in full | Polar ice, sulfur, thermal extremes and mass drivers |
| v2.30 | Icy moons in full | Subsurface oceans, drilling through ice shells, cryovolcanoes and ocean chemistry |
| v2.31 | Titan in full | Hydrocarbon lakes, methane weather and industry built on a nitrogen atmosphere |
| v2.32 | Gas giant atmospheres | Floating stations, helium-3 mining and deep probes |
| v2.33 | Small bodies in full | Rubble piles, spin, regolith and comet outgassing, with every catalogued object landable |
| v2.34 | The far edge | Trans-Neptunian objects, the Oort cloud and long-period comets, where the Sun's influence ends |
| v2.35 | Local industry on every world | Each world gets its own production chains from what it actually has |
| v2.36 | Space manufacturing | Zero-gravity alloys, perfect crystals, ZBLAN fiber and vacuum processes |
| v2.37 | Solar system logistics | Automated freight, depots and cyclers across millions of kilometers |
| v2.38 | Interplanetary economy | Colonies that specialize, trade and set prices around real transit times |
| v2.39 | Planetary engineering in full | Domes and paraterraforming, orbital mirrors, comet ice deliveries, cooling Venus, a magnetic shield for Mars |
| v2.40 | Moving moons and planets | Real orbital energy budgets for moving whole bodies |

## Phase 18: Industry at solar system scale

| Update | Name | What it adds |
| --- | --- | --- |
| v2.41 | Self-copying factories | Seed factories that build copies of themselves from local material, with real error rates |
| v2.42 | Space solar power | Solar power satellites and beamed power networks |
| v2.43 | Asteroid disassembly | Taking whole asteroids apart for material |
| v2.44 | The first Dyson swarm in full | Mercury mined to build collectors, with every stage as real industry |
| v2.45 | Gas giant engineering | What can and can't be done with a gas giant's mass |
| v2.46 | Antimatter at scale | Production at its real efficiency limits, storage and handling |
| v2.47 | Megastructures of the solar system | Space elevators and orbital rings around many worlds, Bishop rings |
| v2.48 | Computing infrastructure | The first shells of a Matrioshka brain |
| v2.49 | Planetary defense in full | Every hazard catalogued, tracked and handled |
| v2.50 | Solar system balancing pass | Every solar system system tuned together |
| v3.0 | The complete solar system | Milestone release: every known body reachable and settled |

## Phase 19: The stellar physics engine

| Update | Name | What it adds |
| --- | --- | --- |
| v3.01 | Stellar structure and evolution | A real stellar evolution model (hydrostatic balance, fusion, convection) behind every star |
| v3.02 | Nucleosynthesis | The proton–proton chain, CNO cycle, triple-alpha, s-process and r-process, and what each star actually makes |
| v3.03 | Star formation | Molecular clouds collapsing into clusters, with the real distribution of star masses |
| v3.04 | Planet formation | Protoplanetary disks, snow lines, planetesimals and migration. Planets form from the disk and get correct chemistry from it |
| v3.05 | Binary star evolution | Mass transfer, common envelopes, blue stragglers |
| v3.06 | Variable stars | Cepheids, RR Lyrae, flares and starspots |
| v3.07 | How stars die | Every supernova type, novae, kilonovae and planetary nebulae, with their ejecta as resources |
| v3.08 | Compact objects | White dwarfs, neutron stars, magnetars and black holes in their real environments |
| v3.09 | Brown dwarfs and rogue planets | Failed stars and worlds with no star at all |
| v3.10 | Stellar winds and habitability | Astrospheres, and how habitability changes over a star's whole life |
| v3.11 | The full Gaia catalog | About 1.8 billion real stars with positions and motions, and the rest generated to match |
| v3.12 | Exoplanet catalog sync | Every confirmed exoplanet, kept up to date from the catalogs |

## Phase 20: A civilization across the stars

| Update | Name | What it adds |
| --- | --- | --- |
| v3.13 | Interstellar logistics | What's worth shipping across light years: information, seeds, rare isotopes |
| v3.14 | Interstellar communication | Relay networks and links focused through the Sun's gravitational lens |
| v3.15 | Colonies that run themselves | Under years of light lag, you set policies and colonies carry them out |
| v3.16 | Relativity in full | Time dilation in the calendar, Doppler shift and aberration in the view, interstellar medium hazards |
| v3.17 | Starship design in full | Every system at engineering detail, built for centuries of reliability |
| v3.18 | Generation ships as closed systems | Mass balances over centuries and population genetics on board |
| v3.19 | Sleeper and embryo ships | Research gated by real biological limits |
| v3.20 | Red dwarf systems | Tidal locking, flares and terminator-zone settlements |
| v3.21 | Giants and binaries | Settling systems with giant stars and two or more suns |
| v3.22 | White dwarf and pulsar planets | Settling around dead stars |
| v3.23 | Rogue planet bases | Living on worlds heated only from inside |
| v3.24 | Exomoon colonies | Moons of giant exoplanets |
| v3.25 | Terraforming exoplanets | Real terraforming physics on worlds around other stars |
| v3.26 | Interstellar resources | Stars sorted by metal content, rare isotopes from neutron star merger debris, star lifting |
| v3.27 | Stellar megastructures in full | Dyson swarm variants, Shkadov and Caplan thrusters, star lifting at scale |
| v3.28 | Self-copying probes in full | Probes that build copies at each new star |
| v3.29 | Multi-system economy | Trade and specialization across many star systems |
| v3.30 | Stars balancing pass | Everything at stellar scale tuned together |
| v4.0 | The stars | Milestone release |

## Phase 21: The galaxy in full

| Update | Name | What it adds |
| --- | --- | --- |
| v4.01 | Galactic dynamics | Stars orbit the galactic center, spiral density waves, and close encounters over millions of years |
| v4.02 | The interstellar medium | Gas phases, dust, magnetic fields and cosmic rays |
| v4.03 | Galactic chemical evolution | Metallicity gradients and element enrichment over billions of years |
| v4.04 | The galactic center | Sagittarius A*, the nuclear star cluster, the S-stars and the hostile core |
| v4.05 | Globular clusters and the halo | Ancient, metal-poor stars |
| v4.06 | Open clusters and stellar streams | Star families and the remains of torn-apart clusters |
| v4.07 | Nebulae as resources | Harvesting gas and dust |
| v4.08 | Galactic hazards over time | Supernova and gamma-ray burst rates, passing through spiral arms, Oort cloud disturbances |
| v4.09 | Satellite galaxies | The Large and Small Magellanic Clouds and the Sagittarius dwarf |
| v4.10 | Galaxy-wide expansion model | How fast a civilization really spreads, from percolation models |
| v4.11 | Galactic communication | Messages that take thousands of years |
| v4.12 | Galactic engineering | Moving stars and managing supernova risk |
| v4.13 | Hypervelocity stars | Stars flung out of the galaxy, used as vehicles |
| v4.14 | Galaxy balancing pass | Everything at galactic scale tuned together |

## Phase 22: The universe in full

| Update | Name | What it adds |
| --- | --- | --- |
| v4.15 | The Local Group in full | Andromeda, Triangulum and dozens of dwarf galaxies at real distances and velocities |
| v4.16 | Cosmological model | The ΛCDM expansion history, and the difference between comoving and proper distance in travel |
| v4.17 | Large-scale structure | Real galaxy survey data plus simulation for the rest |
| v4.18 | Galaxy types and evolution | Ellipticals, starbursts, quasars and active galactic nuclei |
| v4.19 | Intergalactic travel | Relativistic trips limited by the dark energy horizon |
| v4.20 | Galaxy mergers | The Milky Way and Andromeda collide in about 4.5 billion years |
| v4.21 | The early universe as science | The cosmic microwave background and what it tells you |
| v4.22 | Dark matter and dark energy | As measured, with what can and can't be used |
| v4.23 | Gravitational wave astronomy | Observatories that hear mergers across the universe |
| v4.24 | Cosmic rays and neutrinos | Detectors and what they reveal |
| v4.25 | Seeing back in time | Lookback views of distant galaxies as they were |
| v4.26 | The reachable universe | The event horizon at roughly 16 billion light years. Galaxies past it are gone for good |
| v4.27 | Intergalactic colonization | Settling other galaxies |
| v4.28 | Universe balancing pass | Everything at cosmic scale tuned together |

## Phase 23: Deep time to the end

| Update | Name | What it adds |
| --- | --- | --- |
| v4.29 | Logarithmic warp | Time controls that reach 10¹⁰⁰ years |
| v4.30 | The end of star formation | Star birth fades over trillions of years |
| v4.31 | Red dwarfs as the last homes | The longest-lived stars and how to live around them |
| v4.32 | The degenerate era | White dwarfs cool, and brown dwarf collisions now and then make new stars |
| v4.33 | Galaxies evaporate | Stars are ejected and central black holes grow |
| v4.34 | Proton decay | Marked as hypothetical, an optional setting based on current experimental limits |
| v4.35 | The black hole era | Hawking radiation as the last power source |
| v4.36 | Far future energy | Reversible computing, cold computing and the Landauer limit |
| v4.37 | The last galaxy | The Local Group merged into one galaxy, with everything else beyond the horizon |
| v4.38 | Heat death | The real final state |
| v4.39 | Records across deep time | Statistics for what your civilization achieved in each era |
| v4.40 | Deep time balancing pass | Everything from now to the end tuned together |
| v5.0 | To the end of time | Milestone release |

## Phase 24: The physics frontier in full

| Update | Name | What it adds |
| --- | --- | --- |
| v5.01 | Particle physics | Accelerators, detectors and the Standard Model as a research tree |
| v5.02 | Quark–gluon plasma and exotic matter | Real exotic states of matter as research targets |
| v5.03 | The island of stability | Superheavy element research based on real predictions, clearly labeled where unproven |
| v5.04 | Antimatter in full | Exotic atoms, long-term storage, the real limits of antimatter engines |
| v5.05 | Quantum computing | Qubits by type, error correction, and quantum chemistry speeding up your research |
| v5.06 | Quantum and metamaterials | Topological materials and metamaterials |
| v5.07 | Every fusion fuel | Deuterium–deuterium, proton–boron and catalyzed fusion, each with real physics |
| v5.08 | Gravitational engineering | What general relativity really allows, with real numbers |
| v5.09 | Hypothetical physics mode | Off by default and clearly labeled: warp metrics and wormholes with their energy problems stated honestly |
| v5.10 | Frontier balancing pass | The research frontier tuned against the rest of the game |

## Phase 25: The engine at universe scale

| Update | Name | What it adds |
| --- | --- | --- |
| v5.11 | Multithreaded simulation | The sim spread across every CPU core |
| v5.12 | GPU simulation | Fluids, climate, orbits and populations computed on the graphics card |
| v5.13 | 40 orders of magnitude | Level of detail from a single grain of ore to the observable universe |
| v5.14 | Billions of entities | Saves and memory that handle billions of people, machines and objects, streamed from disk |
| v5.15 | Deterministic replays | Rewind and replay any game exactly |
| v5.16 | Blueprints | Save, share and stamp down whole factories, ships and colonies as blueprints, with automatic material lists |
| v5.17 | In-game data analysis | Charts, queries and exports for every number in the simulation |
| v5.18 | Mod SDK in full | Tools for adding whole new systems, not just data |
| v5.19 | Co-op | Several players sharing one civilization |
| v5.20 | Shared universes | Many players in one universe, with light lag between them |
| v5.21 | Languages and accessibility | Translations, screen readers and controller support |
| v5.22 | Performance pass | Smooth at every scale on ordinary Windows PCs |

## Phase 26: Progression with no ceiling

| Update | Name | What it adds |
| --- | --- | --- |
| v5.23 | 30 power tiers | The T0 to T9 ladder split into 30 tiers. Each tier has its own voltage class, cable and insulation materials, transformers, machine hull alloy, and a gate material that needs the whole previous tier to make |
| v5.24 | A million techs | A tech tree of more than 1,000,000 nodes generated from the science database. Every real process, material, part and method is a tech with real prerequisites |
| v5.25 | Full bills of materials | Every product traced back to ore. A steam engine takes about 2,000 steps, a jet engine about 50,000, a rocket engine about 200,000, and a starship tens of millions of part instances |
| v5.26 | Every machine at every tier | About 200 machine types across 30 tiers and 5 quality grades, each with its own recipe: roughly 30,000 machines |
| v5.27 | Giant multiblocks | Structures from hundreds to millions of blocks (fusion plants, chip fabs, shipyards, Dyson foundries), where every block is a placed part with a job |
| v5.28 | Purity ladders | Every material in up to 12 purity grades. Higher tiers demand higher grades, and every grade step is its own refining chain |
| v5.29 | Research that needs evidence | Research uses up samples, instrument time and data. About 40 kinds of lab instruments, each with its own tiers, and experiments that fail |
| v5.30 | 100,000 goals | The quest atlas grows to 100,000 goals and 10,000 achievements, with ones for every element, mineral, world and star type |

## Phase 27: Industry at inhuman scale

| Update | Name | What it adds |
| --- | --- | --- |
| v5.31 | Every ore, every route | All ~6,100 minerals with every known way to process them, and each route has byproduct streams that must go somewhere |
| v5.32 | No voiding | Every slag, off-gas, sludge and tailing is processed, stored or becomes pollution. Nothing disappears |
| v5.33 | Every alloy | About 10,000 real named alloys (steels by grade, aluminium series, superalloys, solders), each with its own spec |
| v5.34 | 100,000 compounds | A chemical inventory of more than 100,000 real compounds, each needing its own route |
| v5.35 | A million standard parts | Every bolt size, bearing series, gear module and chip as its own item, made, stocked and specified |
| v5.36 | Wear on every component | Every machine has a parts list, every part wears on its own, and every replacement has to be made |
| v5.37 | Tooling | Machines need tools, dies, molds, jigs and fixtures, all made by other machines, and all of them wear |
| v5.38 | Factories for factories | Chains 50 or more levels deep before you get a single spacecraft part |

## Phase 28: People and logistics at inhuman scale

| Update | Name | What it adds |
| --- | --- | --- |
| v5.39 | 10,000 professions | Real professions and skills, each with training trees and certification |
| v5.40 | Expertise takes decades | Experts take years to train, skills fade without use, and knowledge has to be taught person to person |
| v5.41 | Every item tracked | Serial numbers, history, location and condition for every part in every machine |
| v5.42 | Packaging and handling | Pallets, containers, packaging materials and loading equipment, with packaging as its own chain |
| v5.43 | Thousands of networks | Fluid, gas and power networks by the thousand on every world |
| v5.44 | The maintenance economy | A large share of your workforce just keeps everything running, as in real industry |
| v5.45 | Billions of people | Billions of people across many worlds, each one simulated |
| v5.46 | Standards drift | Voltages, threads, fuel specs and connectors differ between colonies unless you standardize them |

## Phase 29: Life at inhuman scale

| Update | Name | What it adds |
| --- | --- | --- |
| v5.47 | Every variety and breed | Tens of thousands of crop varieties and every livestock breed, with real genomes |
| v5.48 | Every described species | The roughly 2 million species known to science in the encyclopedia, with ecosystems built from them |
| v5.49 | Nutrition per person | Every person's diet tracked down to micronutrients |
| v5.50 | Every known disease | The full international disease classification (tens of thousands of codes) as data |
| v5.51 | Biotech libraries | Enzyme, strain and gene libraries, where every engineered organism is its own research project |
| v5.52 | Ecosystems on every world | Built species by species, wherever you settle |

## Phase 30: Space at inhuman scale

| Update | Name | What it adds |
| --- | --- | --- |
| v5.53 | Ships at full part count | Every valve, wire harness and fastener placed. A large ship has millions of parts |
| v5.54 | Every engine, developed | Every engine cycle, propellant and size is its own design to develop, test and qualify |
| v5.55 | Launch campaigns | Hundreds of launches to build one station, each with its own logistics |
| v5.56 | Rebuild on every world | Each new world rebuilds its production chains from local resources plus only what you ship there |
| v5.57 | Millions of mining targets | Every catalogued small body is its own mining target with its own composition |
| v5.58 | Life support by the gram everywhere | Every ship and base tracks every consumable, millions of them |
| v5.59 | Megastructures part by part | A Dyson swarm of a billion or more collectors, each one a manufactured object |
| v5.60 | Centuries per mission | Interstellar missions that take centuries of game time each |
| v5.61 | Billions of star systems | Every one with full planet chemistry |
| v5.62 | Millions of colonies | Colonizing the galaxy one colony at a time |

## Phase 31: Completion at inhuman scale

| Update | Name | What it adds |
| --- | --- | --- |
| v5.63 | 100% means everything | Every element made, every mineral found, every catalogued object landed on, every star type visited |
| v5.64 | Completion tracking | Progress tracked across billions of entries |
| v5.65 | Projects that take centuries | Some builds take game centuries even at the highest allowed warp |
| v5.66 | Full realism mode | Every labeled simplification turned off |
| v5.67 | One save, all of time | An ironman run from sticks to heat death |
| v5.68 | Personal records | Detailed stats on every run, kept locally |
| v5.69 | Automation to survive it | Planning tools and AI helpers, all built in-game, that make this scale possible to manage |
| v5.70 | Inhumane balancing pass | Everything at full scale tuned together |
| v6.0 | Inhumane | Milestone release |

## Phase 32: An infinite universe

| Update | Name | What it adds |
| --- | --- | --- |
| v6.01 | Real where known, generated everywhere else | Catalogued objects stay fixed and exact. The generator fills every gap: stars too faint for surveys, unseen planets around real stars, moons and small bodies below detection limits, all consistent with what surveys would have missed |
| v6.02 | One seed, generated on demand | Any place in the universe generates the same way every time from the universe seed, and nothing is stored until you visit or observe it |
| v6.03 | No edge | Coordinates go on forever. The universe continues past the observable horizon with no boundary (real measurements are consistent with an infinite flat universe, though it isn't proven, and the game says so) |
| v6.04 | Generated from physics, top down | Cosmic web, then galaxies from dark matter halo statistics, then each galaxy's star formation history, then stars by mass and metal content, then disks, planets, moons, surfaces and minerals |
| v6.05 | Every generated world landable | Every solid world anywhere, with correct chemistry, passing the same validation tests as v0.65. Tests sample random places in the universe on every build |
| v6.06 | Statistics that match reality | Star counts, planet occurrence rates (from Kepler and TESS), binary fractions and galaxy populations match the measured distributions, checked by automated tests |
| v6.07 | Detail down to the rock | Any generated world has terrain, geology, ore deposits and signature resources at the same depth as Earth |
| v6.08 | Life where physics allows | Microbial biospheres on generated worlds that could support them. How common life is stays a setting, because nobody knows the real answer |
| v6.09 | Rare things at real rates | Most of the universe is empty. Rare objects, like hypervelocity stars, odd planetary systems and extreme stars, appear at their estimated real frequencies |
| v6.10 | Your own catalog | Generated objects get catalog names when you observe them, so your star catalog grows as you explore |
| v6.11 | Infinite but bounded by physics | Light speed and the dark energy horizon still apply, so from any start you can only ever reach a finite part. New starts can begin anywhere in the infinite universe |
| v6.12 | Universe settings | Universe seed, how common life is, and whether our own neighborhood is real or generated too |

## Phase 33: Engineering planets and stars

| Update | Name | What it adds |
| --- | --- | --- |
| v6.13 | Engineering calculator | Every planet-scale project computed with real energy, mass and time budgets before you commit, so you see that it takes 10²⁸ joules and 40,000 years before you start |
| v6.14 | Spinning worlds up and down | Changing day length with steered impacts, mass drivers and tidal methods, such as giving Venus a usable day |
| v6.15 | Moving planets | Shifting orbits with repeated flybys of steered asteroids or by thrusting with a moon, on real timescales of thousands to millions of years |
| v6.16 | Moving and adding moons | Capturing, relocating or building moons, such as giving Mars a large moon, with tidal heating and orbital decay as side effects |
| v6.17 | Building and removing atmospheres | Importing nitrogen and water from comets and outer moons, stripping or locking away Venus's CO₂, and losses to the solar wind over time |
| v6.18 | Artificial magnetospheres | A magnetic shield at Mars's L1 point and superconducting rings around whole worlds |
| v6.19 | Oceans and climates on demand | Seeding oceans from comet ice, albedo engineering, and orbital mirrors and shades at planet scale |
| v6.20 | Taking planets apart and building new ones | Disassembling whole planets with real gravitational binding energy budgets, then assembling new worlds from the material |
| v6.21 | Shellworlds | Shells holding an atmosphere over small worlds or gas giants, limited by real material strength |
| v6.22 | Turning a gas giant into a star | Jupiter is about 80 times too light to fuse hydrogen, so the only real route is adding mass, by merging gas giants or pouring in star-lifted material, until it ignites as a red dwarf. Deuterium burning in a brown dwarf comes first along the way |
| v6.23 | Star lifting in full | Thermal, Huff-n-Puff and rotation-driven lifting. Removing mass extends a star's life, and the lifted gas is a source of heavy elements |
| v6.24 | Rejuvenating stars | Mixing fresh hydrogen into a star's core to extend its life. Theoretical, and labeled that way |
| v6.25 | Stellar engines in full | Shkadov and Caplan thrusters moving whole star systems, including steering away from supernovae and close encounters |
| v6.26 | Black hole engineering | The energy budget for making a small black hole, power from Hawking radiation and the Penrose process, and black hole drives, labeled theoretical where they are |
| v6.27 | The limits | Every engineering project at the edge of what physics allows, with the real numbers for what's impossible and why |

## Phase 34: Multiverse seeds (very far off)

| Update | Name | What it adds |
| --- | --- | --- |
| v6.28 | Physics as settings | The engine's constants (the fine-structure constant, the strength of gravity, particle masses, the cosmological constant) become parameters, set to their measured values by default |
| v6.29 | Consequences computed | Changing a constant changes everything that follows from it: which elements are stable, how chemistry works, how long stars live, whether stars or galaxies form at all |
| v6.30 | Multiverse seeds | A new universe is a seed plus a set of constants. Many will have no stars, no chemistry or no life, and the game shows that honestly |
| v6.31 | Clearly hypothetical | There's no evidence other universes exist or could be reached, so these are separate "what if" universes to start in, not places your main save can travel to |
| v6.32 | Universe browser | Compare universes side by side: their elements, stars, worlds and what can be built in them |

## Phase 35: Megastructures, disasters, disease, relativity and space weather in full

These go deeper than the earlier versions of each (megastructures in v0.56, v0.58, v2.47 and v3.27; disasters in v0.30 and v1.91; disease in v0.25 and v1.69; relativity in v0.67 and v3.16; space weather in v0.57).

| Update | Name | What it adds |
| --- | --- | --- |
| v6.33 | Material limits engine | Every megastructure checked against real tensile strength, specific strength, buckling and stability, showing which real materials could build it. An Earth space elevator needs carbon nanotube or graphene strength; the Moon and Mars can use materials that exist today |
| v6.34 | Space elevators everywhere | One for any world that can support it, with cable taper, climbers, oscillations and debris strikes |
| v6.35 | Orbital rings and launch loops | Actively supported structures, their dynamic stability and the ways they fail |
| v6.36 | O'Neill cylinders and Stanford tori | Spin gravity within comfortable rotation rates, hull stress, shielding mass, and interior ecosystems and weather |
| v6.37 | Bishop rings and McKendree cylinders | The real size limits of the biggest spun habitats |
| v6.38 | Ringworlds | What a ringworld really needs: materials far beyond anything known, and constant station-keeping because the ring is unstable. Labeled as beyond known materials |
| v6.39 | Dyson swarms, bubbles and shells | Why a solid shell is unstable and can't be built, and why swarms are the real option |
| v6.40 | Matrioshka brains | Nested shells of computers around a star, with real thermodynamic limits |
| v6.41 | Megastructure failures | Cascading collapse, debris and dynamic loads |
| v6.42 | Impacts | Asteroids and comets from the real size distribution, crater scaling, airbursts and global effects, on every world |
| v6.43 | Supervolcanoes and flood basalts | Real recurrence rates and volcanic winters, plus volcanism on other worlds such as Io |
| v6.44 | Nearby supernovae | Real rates, distance thresholds, ozone loss and the rise in cosmic rays |
| v6.45 | Gamma-ray bursts | Rare, beamed and sterilizing at close range |
| v6.46 | Rogue planets and passing stars | Visitors that disturb orbits and send comet showers in from the Oort cloud |
| v6.47 | Disasters on every world | Marsquakes, Titan floods, quakes in Europa's ice shell, flares on red dwarf colonies. All from the simulation, none scripted |
| v6.48 | Pathogens that evolve | Real mutation rates, the tradeoff between spread and severity, and immune escape over time |
| v6.49 | Drug resistance in full | Resistance spreading through populations and habitats in response to how you use treatments |
| v6.50 | Disease in closed habitats | Microbiome drift, fungus and bacteria growing in stations (as on the real ISS and Mir), and immune changes in space |
| v6.51 | New diseases on new worlds | Earth microbes adapting to new environments everywhere, and native microbes where a world has life, with the unknowns labeled |
| v6.52 | Quarantine and planetary protection in full | Protecting other worlds from us and us from them |
| v6.53 | Epidemics across worlds | Disease spreading along trade routes and ship schedules, with light lag slowing the response |
| v6.54 | Special relativity in full | Every fast ship keeps its own clock, crews age less than people at home, and colony calendars have to be reconciled |
| v6.55 | Gravitational time dilation | Clocks running slow near neutron stars and black holes, and relativity corrections in navigation |
| v6.56 | Relativistic views | Aberration, Doppler colors and the searchlight effect in the ship view |
| v6.57 | Relativistic hazards | Interstellar gas and dust hitting at a fraction of light speed, and the cosmic background blueshifted into heat |
| v6.58 | Space weather model | The solar cycle, flares and coronal mass ejections spreading through the solar system at real speeds |
| v6.59 | Cosmic rays | The real galactic cosmic ray spectrum, how the Sun's activity changes it, and secondary particles |
| v6.60 | Shielding in full | Shielding by material (water, polyethylene, regolith), secondary radiation from heavy shields, active magnetic shields and storm shelters |
| v6.61 | Dose for every person | Lifetime dose, cancer risk, acute radiation sickness and nervous system effects tracked for every crew member and colonist |
| v6.62 | Other stars' weather | Flare stars, stellar winds and astrospheres for every colony |
| v6.63 | Radiation and machines | Bit flips in electronics, degrading solar panels and geomagnetic storms hitting power grids on every world |

## Phase 36: Oceans, accidents, asteroid capture and rogue planets in full

These go deeper than the earlier versions (the ocean model in v1.83, icy moons in v2.30, process safety in v1.38, asteroid capture in v0.50 and rogue planet bases in v3.23).

| Update | Name | What it adds |
| --- | --- | --- |
| v6.64 | The deep sea | Submersibles and pressure hulls rated for real depths, down to about 1,100 bar at the bottom of the Challenger Deep |
| v6.65 | Deep-sea mining | Polymetallic nodules, seafloor massive sulfides and cobalt-rich crusts, with sediment plumes and seabed damage tracked |
| v6.66 | Offshore industry | Oil and gas platforms, offshore wind, tidal and wave power, and ocean thermal energy |
| v6.67 | Undersea habitats | Saturation diving, heliox breathing gas, real decompression schedules, and stations on the seabed |
| v6.68 | Currents and tides in full | Ocean currents and tides that matter for shipping, power and where things drift |
| v6.69 | Subsurface ocean colonies | Melting through kilometers of ice on Europa, Enceladus and Ganymede, then sealed habitats inside the ocean, with real pressure, temperature and chemistry |
| v6.70 | Fire | Fires that spread by real combustion chemistry and heat transfer, with toxic smoke. Flames behave differently in low gravity and in other atmospheres |
| v6.71 | Explosions | Deflagration versus detonation, overpressure, boiling liquid expansions and dust explosions |
| v6.72 | Decompression | Hull breaches with real gas flow, slow leaks versus explosive decompression, and sealing bulkheads |
| v6.73 | Collapses | Structural failures that chain from one part to the next |
| v6.74 | Meltdowns | Reactor physics, decay heat, loss of coolant and containment |
| v6.75 | Chemical releases | Toxic gas dispersing with the wind and terrain |
| v6.76 | Accident investigation | Every accident traced to its real cause, with the fix shown |
| v6.77 | Capture methods | Gravity tractors, mass drivers on the asteroid itself, ion beam shepherds, aerocapture and lunar flybys |
| v6.78 | Parking orbits | Distant retrograde orbits, Lagrange points and high Earth orbit, chosen for stability |
| v6.79 | Captured moons and shields | Captured asteroids as new moons (checked for long-term stability) or as rock shielding for stations and ships |
| v6.80 | Capture safety | Fail-safe trajectories so a mistake can never send a rock toward an inhabited world |
| v6.81 | Finding rogue planets | Microlensing and infrared surveys for worlds with no star |
| v6.82 | Rogue planet heat | Heat from radioactive decay and from tidal flexing by moons, modeled per world |
| v6.83 | Liquid water without a star | A thick hydrogen atmosphere could keep surface water liquid on a starless world. Theoretical, and labeled that way |
| v6.84 | Rogue planet colonies | Geothermal-powered settlements, and rogue planets as stepping stones between stars |

## Phase 37: Suits, debris, exotic mining, antimatter, long voyages, low gravity and waves in full

These go deeper than the earlier versions (suits in v0.40 and v2.11, debris in v0.39 and v2.18, gas giant scooping in v0.55 and v2.32, antimatter in v2.46 and v5.04, starships in v0.67, v3.18 and v3.19, bone and muscle loss in v0.45 and v1.79, and laser communications in v0.56).

| Update | Name | What it adds |
| --- | --- | --- |
| v6.85 | Spacesuits layer by layer | Pressure bladder, restraint layer, insulation, micrometeoroid layer and cooling garment, each made from a material you choose, with the real tradeoff between suit pressure and mobility |
| v6.86 | Spacewalk limits | Oxygen, CO₂ scrubbing, water, battery and heat rejection that run out on real timelines, plus prebreathing and decompression sickness |
| v6.87 | Suits for every world | Abrasive lunar dust, Mars dust and perchlorates, Titan's cold, Europa's radiation, and suits matched to each |
| v6.88 | Debris, fragment by fragment | Real breakup models for collisions and explosions, every fragment tracked, and conjunction alerts for your ships and stations |
| v6.89 | Kessler cascades and cleanup | Cascades that can close an orbit for decades, and cleanup with nets, lasers, drag sails and design rules |
| v6.90 | Mining gases, ices and the solar wind | Floating scoops in gas giant atmospheres for hydrogen and helium-3, comet ices, and solar wind gases implanted in regolith or caught directly |
| v6.91 | Exotic matter, honestly | Neutron star matter can't exist outside the star's gravity, so it can be studied but never hauled away. Plasmas and degenerate matter follow the same honesty |
| v6.92 | Antimatter production and traps | Real production efficiencies (a tiny fraction of the energy put in comes back as antimatter), and Penning and magnetic traps |
| v6.93 | Antimatter storage risk | Trap failures with the real annihilation energy calculated, and the safety distances that follow |
| v6.94 | Cryosleep at real limits | What can actually be preserved today, what's still research, and what happens to a body that's revived |
| v6.95 | Generation ships, biologically | Fertility, aging, minimum viable population and genetic diversity over centuries on board |
| v6.96 | Low gravity health | Bone loss of about 1% a month in weightlessness, muscle loss, vision changes, fluid shifts and heart changes, with partial gravity effects on the Moon and Mars |
| v6.97 | Countermeasures | Spin gravity habitats, exercise regimens, medicines and diet, each with real effectiveness |
| v6.98 | Sound and light | Sound that travels differently in each atmosphere (and not at all in vacuum), and light, optics and visibility by real physics |
| v6.99 | Radio and dishes | Real link budgets: transmitter power, dish size, frequency and distance decide your data rate, so a probe at Neptune needs a bigger dish than one at the Moon |
| v7.0 | Every system in full | Milestone release |

## Phase 38: Salvage, surveying, navigation and sample return

| Update | Name | What it adds |
| --- | --- | --- |
| v7.01 | Wrecks stay where they fall | Dead probes, crashed landers, wrecked ships and abandoned stations persist at their real positions, in orbit or on the ground, slowly degrading from radiation, dust and corrosion |
| v7.02 | Salvage operations | Reaching wrecks, making them safe (leftover fuel, pressure, radioactive sources) and stripping them for parts and materials, with each part's condition tracked |
| v7.03 | Salvage at every scale | From a field of broken carts to derelict stations and dead starships, with recovered parts often worth more than raw ore because they're already made |
| v7.04 | Surveying | Chains, compasses, theodolites and triangulation, then laser ranging, building maps of your land piece by piece |
| v7.05 | Measuring the shape of a world | Geodesy on every world: its real shape, gravity field and reference grid, measured by you |
| v7.06 | Mapmaking | Maps that start blank and fill in as you survey, from hand-drawn charts to satellite mapping, with errors until they're checked |
| v7.07 | Positioning systems everywhere | GPS-style satellite constellations around each world you settle, with real orbital geometry and accuracy |
| v7.08 | Navigation before satellites | Sundials, magnetic compasses (where a world has a magnetic field), sextants, ship chronometers and star sightings, each with real errors |
| v7.09 | Navigation on other worlds | No magnetic field on Mars and different stars in the sky elsewhere, so each world needs its own methods |
| v7.10 | Sample return | Collecting, sealing and bringing samples home from other worlds without contaminating them, as with real missions |
| v7.11 | The analysis lab | Real instruments (mass spectrometers, electron microscopes, X-ray fluorescence and diffraction, isotope analysis) that reveal what a sample contains, at real precision |
| v7.12 | Results drive discovery | What the lab finds updates the encyclopedia and unlocks the chains that use it, so a new world's chemistry is learned, not given |

## Phase 39: Local time, skies, visitors, rings, Trojans, cold industry, lightning and giant telescopes

| Update | Name | What it adds |
| --- | --- | --- |
| v7.13 | Local time on every world | Each world keeps its own day (a Mars sol is 24 h 39 min), calendar and time zones, and the game can show any colony's local time |
| v7.14 | Shifts that fit the day | Work and sleep schedules matched to each world's day length, with fatigue when they don't fit, and tidally locked worlds with no day at all |
| v7.15 | Real sunlight everywhere | Light and solar power that fall with distance (Saturn gets about 1% of Earth's sunlight), with real sky colors on each world |
| v7.16 | Eclipses and shadows | Eclipses, planetary shadows and ring shadows that cut solar power on real schedules |
| v7.17 | Auroras and magnetic fields | Auroras wherever a world has a magnetic field and an atmosphere, linked to space weather |
| v7.18 | Visitors from other stars | Interstellar objects like ʻOumuamua and Borisov arriving at estimated real rates on real hyperbolic paths |
| v7.19 | Catching a visitor | Intercept missions planned against the clock, flybys and sample capture before the object leaves forever, and material from another star system |
| v7.20 | Ring dynamics | Ring particles, gaps, shepherd moons and resonances modeled for every ringed world |
| v7.21 | Living in the rings | Stations among Saturn's ring particles, mining ring ice and rock, and keeping clear of collisions |
| v7.22 | The Trojans | Settling the asteroid swarms that share Jupiter's orbit, and the Trojans of other planets |
| v7.23 | Lagrange settlements everywhere | Stations at the stable points of every planet–moon and star–planet pair, with stability checked per point |
| v7.24 | Extreme cold industry | Liquid helium, superfluids and superconductors on the outer moons, where the cold is free and keeping things warm is the hard part |
| v7.25 | Cold-world materials | Materials that turn brittle in the cold, ice as a building material, and machines designed for −200 °C |
| v7.26 | Lightning | Lightning on Earth, Venus, Jupiter and Saturn at real rates, with strikes, fires and protection systems |
| v7.27 | Electric dust | Static charge on Moon and Mars dust, dust devils and storms that damage electronics and coat solar panels |
| v7.28 | Linked telescopes | Interferometers linking telescopes across a world, as with real radio arrays and the Event Horizon Telescope |
| v7.29 | Telescopes the size of the solar system | Arrays spread across planets and space, sharp enough to map the surfaces of planets around other stars |

## Phase 40: Meteorites, caves, naked-eye astronomy, impacts, magnetic fields, seasons, finite reserves, tidal heat, and a map you can go anywhere in

| Update | Name | What it adds |
| --- | --- | --- |
| v7.30 | Meteorites | Meteorites fall at real rates. Iron meteorites are the first iron people ever worked, found early and later collected on ice sheets, deserts and Mars, each traced to its parent asteroid type |
| v7.31 | Caves | Limestone caves form from real rock and water chemistry. Exploring them yields cave minerals, and bat guano gives saltpeter, an early nitrate source |
| v7.32 | Naked-eye astronomy | From the Stone Age on, tracking the Sun, Moon, planets and stars builds calendars and predicts seasons and eclipses. It's real early science that unlocks research long before telescopes |
| v7.33 | Impacts as a tool | Steering small asteroids to dig craters, expose deep ore or make lakes, with real crater scaling and real risks |
| v7.34 | Planetary magnetic fields | Each world's field comes from its core's dynamo and can fade over time, as Mars's did, changing radiation, compasses and atmosphere loss |
| v7.35 | Seasons on every world | Seasons from each world's real tilt and orbit: Mars, Titan's 7-year seasons, Uranus tipped on its side with 21-year seasons, and eccentric orbits with lopsided years |
| v7.36 | Finite reserves | Every element has real total reserves on each world, so production rises, peaks and falls. Helium on Earth really runs out |
| v7.37 | Tidal heat as power | Tapping the heat tides pump into moons like Io, Europa and Enceladus |
| v7.38 | A universe map you can go anywhere in | The solar system, star and galaxy maps are real navigable maps, not loading screens. Pick any star, planet, moon or asteroid, real or generated, and plan a trip there |
| v7.39 | Everything everywhere | Every system on this list (meteorites, caves, rings, Trojans, seasons, magnetic fields, lightning, tidal heat, finite reserves, interstellar visitors and the rest) is generated on worlds across the whole universe, not just in the solar system |

## Phase 41: Radon, dunes, wildfires, water worlds, heavy planets, tiny worlds and giant planet interiors

Like everything else, each of these appears on worlds across the whole universe wherever the physics produces it.

| Update | Name | What it adds |
| --- | --- | --- |
| v7.40 | Radon and natural radioactivity | Radon building up in mines, caves and sealed habitats, uranium- and thorium-rich rock as a hidden hazard, and ventilation and monitoring to deal with it |
| v7.41 | Moving dunes | Sand and dust dunes that migrate at real rates on Earth, Mars and Titan, burying roads, pipes and bases |
| v7.42 | Wildfires | Natural fires started by lightning and spread by drought, wind, slope and fuel, sweeping forests and farms by season |
| v7.43 | Water worlds | Planets with oceans hundreds of kilometers deep over floors of high-pressure ice (ice VII and beyond), settled on floating platforms or by drilling to the ice |
| v7.44 | Heavy planets | On a super-Earth with 2 to 3 times Earth's gravity, the rocket equation makes leaving brutally hard, so it takes different rockets, launch loops or elevators. Heavy gravity also strains bodies and structures |
| v7.45 | Tiny-world gravity | On small asteroids you can throw a rock, or jump, faster than escape velocity. Everything must be anchored, dust floats for hours, and mining works differently |
| v7.46 | Inside giant planets | Metallic hydrogen, helium rain in Saturn and possible diamond rain in Uranus and Neptune, studied with deep probes, with unproven parts labeled |

## Phase 42: Precision, measurement, blasting, bearings, nuclear waste, isotopes, clean rooms, big instruments, vibration, moving ground, shelf life and new drives, and the living universe

Like everything else, each of these appears on worlds across the whole universe wherever the physics applies.

| Update | Name | What it adds |
| --- | --- | --- |
| v7.47 | Precision as a ladder | Machine tools that build better machine tools: hand files (about 1 mm), lathes and mills, grinders, then lapping and diamond turning down to nanometers. No part can be made finer than your best tool |
| v7.48 | Measurement and calibration | Gauges, micrometers, interferometers and reference standards, with calibration chains that drift and must be checked. Every part carries a measured tolerance |
| v7.49 | Inspection | Visual, gauge, X-ray, ultrasound and CT inspection with real detection limits. Parts that skip inspection fail more often, and failures trace back to the defect |
| v7.50 | Explosives and blasting | Black powder, nitroglycerin and dynamite, ANFO and shaped charges for mining, tunnels and demolition, with real chemistry, safe storage and accidents |
| v7.51 | Friction, lubrication and bearings | Oils, greases and dry lubricants, plain, ball and magnetic bearings, and real wear rates. In vacuum, clean metal cold-welds, so space machines need special materials |
| v7.52 | The back end of nuclear fuel | Spent fuel with real decay heat for centuries, cooling pools, dry casks, reprocessing (PUREX and successors) and deep geological vaults |
| v7.53 | Isotope separation in depth | Calutrons, gaseous diffusion, centrifuge cascades, laser separation and chemical exchange, with each isotope's real separation work and cost |
| v7.54 | Clean rooms and contamination | Particle counts from ISO 9 down to ISO 1 for chips, sterile manufacturing for medicine, and planetary protection both ways, on every world |
| v7.55 | Big science instruments | Particle colliders, neutrino detectors and gravitational wave observatories built at real sizes and costs, each unlocking discoveries |
| v7.56 | Vibration and sound | Resonance that shakes machines, bridges and rockets apart (pogo oscillation included), balancing and damping, and noise limits |
| v7.57 | Ground that moves | Landslides, limestone sinkholes, permafrost thawing under buildings, and subsidence above mines and pumped-out aquifers |
| v7.58 | Shelf life, stock and new drives | Chemicals, food, medicine and batteries that degrade at real rates, boil-off, stock buffers and lead times. Plus railguns, coilguns, muon-catalyzed fusion and proton-boron fusion, with honest limits |
| v7.59 | The living universe | Every star, planet, galaxy and gas cloud, real or generated, runs on its own clock: stars are born in collapsing clouds, age by their real mass and composition, swell and die as supernovae or white dwarfs; everything drifts and orbits, constellations change shape, galaxies merge. Every map shows the current game year, seen through real light lag. This rule also applies to every earlier update |

## Phase 43: Storms, radio quiet and escaping air

Like everything else, these appear on worlds across the whole universe.

| Update | Name | What it adds |
| --- | --- | --- |
| v7.60 | Storms on every world | Storms driven by each world's real atmosphere: hurricanes on Earth, Jupiter's Great Red Spot, winds near 2,000 km/h on Neptune, methane storms on Titan, and planet-wide dust storms on Mars, all affecting flights, landings, power and buildings |
| v7.61 | Radio-quiet zones | Places shielded from radio noise, like the far side of the Moon, are the best sites for radio telescopes. Your own transmitters, satellites and power lines add noise that can ruin them, so quiet zones have to be protected |
| v7.62 | Worlds losing their air | Atmospheres leak into space at real rates through heat (Jeans escape), the solar wind and impacts. A world's gravity, temperature and magnetic field decide whether it can keep the air it has, or air you give it |

## Phase 44: Forever

| Update | Name | What it adds |
| --- | --- | --- |
| v7.63 | Live real data | New JPL, Gaia, exoplanet and mineral data pulled in as real science publishes it. Newly discovered real objects replace the generated ones at those spots |
| v7.64 | Science that changes | When real measurements change, the game changes with them, and old saves get a migration |
| v7.65 | New starts | Begin as a colony ship, a dying world or an empty galaxy anywhere in the infinite universe, using every system above |
| v7.66 | Very long research | Experiments that take decades or centuries of game time |
| v7.67 and on | Never finished | More depth in every system, one update at a time, for as long as there's real science left to add |

## The finale: After the End of the World

This is always the very last thing in the game. Every future update, Forever included, goes in before it, so it stays the finale of all finales. It opens only when every main line in every part of the quest book is done and your universe has reached heat death (v4.38). Like the rest of the game, it has no story: it's built from systems, records and real physics, with anything unproven labeled.

| Update | Name | What it adds |
| --- | --- | --- |
| Ω.1 | After the end of the world | A new and final part of the quest book, shown as the outermost ring of the whole web. It opens after heat death, when the last black hole has evaporated (about 10¹⁰⁰ years) and the universe is a cold, almost empty space with a horizon glowing at about 10⁻³⁰ K |
| Ω.2 | The last warp | Time warp past 10¹⁰⁰ years into the empty universe. Nothing real happens any more, and the game says so. Ideas like vacuum decay or recurrence are shown only as labeled hypotheticals |
| Ω.3 | The last machines | Whatever you built to last keeps running on the last tiny energy differences, using reversible computing at the Landauer limit for the horizon's temperature. The aim is to keep one record readable for as long as physics allows |
| Ω.4 | Everything you did | Your whole save played back on one map, from one person picking up a stick to the empty universe, with every record, quest, world and machine you ever had. It is your own history, not a story |
| Ω.5 | The final quest | One quest, alone at the outer edge of the web, with its own rank above Mythic: **Finale**. No other quest in the game has it. Its tasks draw on every part of the game, from the first stick to the last joule |
| Ω.6 | Its own sound | A final piece of music and ambience for the empty universe, slow and quiet, made only for this part |
| Ω.7 | After the after | When it's done, start again with one person and a stick or in a new multiverse seed (labeled hypothetical), carrying records and unlocks only. Never free items |

## Notes

- The tech tree grows with every update, toward the 1,000+ real techs in the roadmap.
- The order can change. If you want something sooner, ask for it, and I'll say what it depends on.
- v1.0 is about 1/1000 of the full game. Everything after it (v1.01 onward) deepens each system to full real-world breadth.
- Some updates are much bigger than others and may take more than one session.

