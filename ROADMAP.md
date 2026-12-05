# Sticks to Stars roadmap

Sticks to Stars is one unbroken game. It starts with one person picking up sticks and ends with colonies around other stars, and it is built on real science. There are 118 real elements, real minerals found in real geology, real chemistry and refining, real crops and medicine, real rocket physics and orbits, and real conditions on every world. The aim is millions of realistic details. They can only be added that fast if every system is data the simulation reads, rather than hand-written code. Each version from v0.05 onward adds one big piece of real science and the content that comes with it.

## Pillars

1. **Real science, everywhere.** Elements, minerals, reactions, temperatures, energy, masses, crop yields, doses and delta-v all use real values. Where the game simplifies something, the in-game encyclopedia says so.
2. **Everything is a thing.** Goods have a mass in kilograms, sit in stockpiles, and are carried by people, carts, trains, pipes and ships. Nothing is an abstract counter.
3. **Chains, not clicks.** A rocket takes hundreds of real steps: ore, then concentrate, then metal, then alloy, then part, then engine. Fuel takes its own chain: crude oil to kerosene, or air to liquid oxygen.
4. **Consequences are emergent.** Pollution, depletion, disease, climate and Earth's decline all come from the simulation. None of them is scripted.
5. **Hard but readable.** Things break, run out, poison you or fail to reach temperature, and the game always shows you why.
6. **Always something to click.** It stays a living world with animated people and machines. It never becomes a spreadsheet or an idle game.

## The realism engine

The game will be built on one shared science database. Each layer of the database builds on the one beneath it, and the simulation follows whatever the data says. To add a new mineral, reaction, crop or disease, you add rows of data, not new code. That's how the content can grow to thousands of materials and tens of thousands of recipes.

| Layer | What it holds | Example | Target size by v1.0 |
| --- | --- | --- | --- |
| Elements | All 118, with real atomic number, mass, melting and boiling points, abundance in Earth's crust | Copper (Cu, 29): melts at 1085 °C, 60 ppm of the crust | 118 elements, about 3,300 isotopes |
| Minerals and rocks | Real formulas and grades, which rock they occur in, and where (Earth, Moon, Mars, asteroids) | Chalcopyrite CuFeS₂ in porphyry deposits; ilmenite FeTiO₃ in lunar mare basalt | 1,000+ |
| Materials | Metals, alloys, ceramics, polymers, chemicals, fuels and foods, with real density, strength and energy content | Bronze (Cu 88%, Sn 12%), RP-1 kerosene, PET plastic | 10,000+ |
| Processes | Reactions and machines, with inputs and outputs in kg, plus temperature, energy, time and byproducts | Bloomery: hematite + charcoal at 1200 °C gives iron, slag and CO₂ | 50,000+ |
| Living things | Crops, livestock and microbes, with real growing season, water, soil needs and yield per hectare | Wheat: about 3 t/ha, 100 to 130 days, prefers 15–25 °C | 2,000+ |
| Bodies and medicine | Real human needs, diseases, nutrition and radiation dose | 0.84 kg of oxygen per person per day; scurvy without vitamin C | 1,000+ |
| Worlds | Real gravity, atmosphere, temperature, day length, radiation and geology for every body you can visit | Mars: 0.38 g, 0.6% of Earth's air pressure, 95% CO₂, perchlorate soil | Every major body, and generated exoplanets |

Every value comes with a source. The research tree comes out of the same data: a tech unlocks real processes, and a process is only possible once you can reach the temperature, purity or energy it needs.

## GTNH-level depth, scaled up

The game aims for the complexity and difficulty of GregTech: New Horizons, then goes past it, because every chain uses real chemistry and the game keeps going after Earth. Progress is gated by power tiers. Every ore has a long processing chain that produces byproducts. Big machines are structures you design and maintain. The target is more than 1,000 hours to reach another star.

### The power tier ladder

You can only reach a tier with materials made in the tier below it. Each machine runs at its own tier and can't run recipes from a higher one.

| Tier | Real-world stage | Power per site | What gates it |
| --- | --- | --- | --- |
| T0 Muscle | People and animals | About 100 W per worker | Nothing |
| T1 Water and wind | Waterwheels, windmills | 1 to 10 kW | Iron gears, millstones, precise carpentry |
| T2 Steam | Boilers and engines | 10 to 500 kW | Riveted wrought-iron boilers that can hold the pressure |
| T3 Low-voltage electric | Dynamos, motors, light | Up to 10 kW per machine | Drawn copper wire, rubber insulation, magnets |
| T4 Grid | Transformers, power lines | 100 kW to 1 MW | Silicon steel, oil-filled transformers, porcelain insulators |
| T5 High-voltage industry | Turbines, arc furnaces | 1 to 100 MW | Nickel superalloy turbine blades, graphite electrodes |
| T6 Fission | Nuclear power | About 1 GW | Enriched uranium, zirconium cladding, heavy water or graphite |
| T7 Fusion | Fusion reactors | About 10 GW | Superconducting magnets, tritium bred from lithium-6 |
| T8 Orbital | Space solar power, orbital factories | About 1 TW | Zero-g wafers and crystals, beamed power |
| T9 Stellar | Dyson swarm | 10^15 W and up | Self-replicating asteroid miners |

### Ten systems that make it brutal

1. **Ore processing with byproducts.** Every ore gives real byproducts, and skipping a step costs yield. Chalcopyrite goes through crushing, grinding, froth flotation, roasting, smelting, converting and electrorefining. It yields copper and iron, and its sulfur becomes sulfuric acid. The sludge left from refining gives up gold, silver, selenium and tellurium. Platinum-group metals only come out of nickel and copper refining residues.
2. **Purity grades.** Each material has a real purity, from 98% up to the 99.9999999% silicon that chips need. Every extra nine takes more steps, and chip-grade silicon needs the Siemens process plus float-zone refining.
3. **Circuit generations.** Relays, then vacuum tubes, transistors, integrated circuits, microprocessors, radiation-hardened space chips, photonic chips and quantum chips. Each machine tier needs circuits from its own generation.
4. **Machines you design.** Big machines are structures you lay out yourself. A blast furnace needs a shell, firebrick lining, tuyeres, a hearth and hot-blast stoves. Its size and lining set its temperature and output, and the wrong lining melts.
5. **Fluids, gases and heat.** Pipes carry real pressure, flow and temperature, and heat exchangers move heat around. Cryogenic liquids boil off, and vessels burst if they go over their pressure rating.
6. **Wear, maintenance and accidents.** Tools dull, furnace linings erode and bearings wear out, so maintenance crews need spare parts. Boilers explode, mines collapse, refineries catch fire and reactors leak. Each accident gets an investigation that shows the cause.
7. **Isotopes and nuclear chains.** Real isotope tables, decay chains and half-lives. Enrichment cascades, spent-fuel reprocessing and medical isotopes.
8. **Automation.** Work moves from people to conveyors, then automatic controls and machine settings you pick from menus, then robots and AI helpers. You never have to design computers or write code.
9. **A quest atlas.** A goal book with thousands of entries leads you through every tier. Each entry is tied to a real milestone, like the first bronze, the first steam engine or the first transistor, and the atlas doubles as the encyclopedia.
10. **Every byproduct goes somewhere.** SO2 falls as acid rain, tailings leach heavy metals, CO2 builds up and radioactive waste accumulates. You have to capture, store or deal with all of it.

### Idea bank

- **Geology:** worlds generated by plate tectonics, with ore bodies that form the way real ones do. That means porphyry copper, placer gold, banded iron, kimberlite pipes with diamonds, salt evaporites, laterites rich in nickel and bauxite, and hydrothermal veins. Plus groundwater, earthquakes and volcanoes.
- **Farming and biology:** real crop genetics and breeding, seed banks, soil life, pests, livestock breeding, fermentation (bread, beer, antibiotics), and forestry with real growth rates.
- **Medicine:** diseases that spread the way they really do, through water, air or insects. Sanitation, vaccines, antibiotics and the resistance they cause, surgery, life expectancy and space medicine.
- **People:** education and specialist careers (a smith becomes a metallurgist, then a materials scientist), apprenticeships, morale, culture, population pyramids and migration.
- **Economy:** production dashboards, trade with neighboring settlements, money, markets and contracts.
- **Energy:** every real power source. Wood, peat, coal, oil, gas, wind, water, geothermal, solar thermal and solar panels, several kinds of fission reactor, fusion, beamed power, and antimatter for storing energy.
- **Transport:** roads, canals, railways, pipelines, ports, airships, aircraft, launch loops, and space elevators that need real cable strength (carbon nanotubes).
- **Weather and climate:** seasons, storms, floods, droughts, monsoons, ocean cycles, and real climate zones on the map.
- **Astronomy:** real solar system data, including real asteroids from catalogs of over a million known bodies, and real star catalogs for the interstellar map.
- **Space engineering:** radiators and thermal control, micrometeoroids, docking, building in orbit, zero-g crystal manufacturing, tethers, aerobraking and gravity assists.
- **Habitats:** rotating stations with real spin-gravity math, regolith shielding, pressure hulls, and closed ecologies sized by the real farm area each person needs.
- **Research by experiment:** knowledge comes from instruments you build (telescopes, spectrometers, wind tunnels, particle accelerators) and the experiments you run with them.
- **Megastructures:** O'Neill cylinders, orbital rings and a Dyson swarm.
- **Difficulty modes:** permanent death for key people, and a hardcore realism mode where every value is strict.

## Where v0.04 stands

v0.04 covers the whole arc, but shallowly. A test game takes about 4 hours and reaches the Moon and Mars. There are 59 techs, click-to-send workers, building assignment, a spacecraft builder with a cutaway crew view, and generated sound and music. Its resources are abstract ("metal", "stone"), its rocket numbers are invented, and nothing has a real chemical identity yet.

## What lands in v0.05: Rocks, ores and the periodic table

v0.05 changes the ground under your feet from "stone" and "ore" into real geology and the first real metallurgy.

- **Real geology on the map.** The ground is made of real rock types: granite, basalt, limestone, sandstone, shale, clay and river gravel. Each rock type carries the minerals that really occur in it.
- **About 25 real minerals at first.** Flint, native copper, malachite, chalcopyrite, cassiterite (tin), galena (lead), hematite and magnetite (iron), native gold, coal, rock salt, limestone, clay, quartz sand and others. Each one has its real formula and a typical grade.
- **Prospecting.** A prospector job surveys an area and reveals deposits. Panning in rivers finds gold and tin, and a green stain on the rock gives away copper.
- **A periodic table screen.** All 118 elements are shown. An element lights up when you first isolate it, and each one shows its real data and what it's used for. Copper, tin, lead, gold, iron, carbon and sulfur are the first ones to find.
- **Real early metallurgy, measured in kg.** Copper is smelted from malachite with charcoal. Bronze is about 88% copper and 12% tin. Iron comes from a bloomery and has to be forged, and lime is burned from limestone. A furnace only works if it gets hot enough. A wood fire reaches about 600–900 °C, and charcoal with bellows gets past 1,100 °C. Copper melts at 1085 °C, so plain wood won't do.
- **Ore grade matters.** Lower-grade ore takes more rock to mine and haul for each kilogram of metal, and leaves more slag behind.
- **An encyclopedia.** Every rock, mineral and element gets a short real-world entry with sources, so you can learn while you play.
- **The science database in code.** Elements, minerals, materials and processes become data files the simulation reads, and later versions build on this base.

## Act 1: The real Earth economy (v0.05 to v0.10)

| Version | Real science it adds | What you can do |
| --- | --- | --- |
| v0.05 Rocks and elements | Geology, about 25 minerals, the periodic table, smelting copper, bronze and iron, furnace temperatures | Find ore by prospecting and make real metals |
| v0.06 Mass and haulage | Everything gets a mass and a volume. Stockpiles, carts, roads and rivers. Ore grade and tailings | Plan a town around real tonnages and travel distances |
| v0.07 Farming and food | Soil types and their nitrogen, phosphorus and potassium, real crops and growing seasons, irrigation, livestock, preserving food, nutrition and the diseases that come from poor diets | Feed a growing population through droughts and poor soil |
| v0.08 Chemistry | Acids and alkalis (sulfuric acid, lye, soda ash), salt electrolysis, glass, cement, steel by carbon content, ammonia from the Haber–Bosch process, medicines | Build a chemical industry where one plant's output feeds the next |
| v0.09 Oil, gas and power | Crude oil split into its real fractions (gas, naphtha, kerosene, diesel, fuel oil, bitumen), cracking, natural gas, coal and hydro power, a grid measured in real kW and MWh | Run refineries and a power grid with real efficiencies and losses |
| v0.10 Advanced materials | Aluminium (bauxite, then the Bayer and Hall–Héroult processes, which use huge amounts of power), titanium by the Kroll process, rare earths, silicon purified into wafers and chips, polymers, lithium batteries, nickel superalloys, uranium enrichment | Build what a space program needs, with every material traced back to rock |

## Act 2: Real rocket science (v0.11 to v0.15)

| Version | Real science it adds | What you can do |
| --- | --- | --- |
| v0.11 Real rockets | The Tsiolkovsky rocket equation with real engine efficiency (specific impulse): solid fuel about 250 s, kerosene and oxygen about 300 s, hydrogen and oxygen about 450 s, ion about 3,000 s. Real propellants made in your chains: liquid oxygen from air separation, hydrogen from electrolysis, kerosene from crude. Staging, gravity losses, reaching orbit at about 9.4 km/s | Design rockets that work by real physics, using fuel from your own refineries |
| v0.12 Orbits | Real orbits and Hohmann transfers, launch windows (Mars every 26 months), satellites for communications, weather and navigation | Plan missions around real transfer windows |
| v0.13 The real Moon | Regolith made of real minerals (anorthite, ilmenite, the KREEP rocks), ice in permanently shadowed craters, gravity of 1/6 g, nights 14 days long, oxygen extracted from ilmenite | Mine the Moon for oxygen, metals and water |
| v0.14 Life support | Real daily needs per person: about 0.84 kg of oxygen, 1 kg of CO₂ to remove, water and food. CO₂ scrubbers, the Sabatier reaction, electrolysis, radiation dose in mSv, bone and muscle loss | Keep crews alive, with every gram of air and water accounted for |
| v0.15 Mars and asteroids | Mars's thin CO₂ air and toxic perchlorate soil, methane fuel made on Mars by the Sabatier reaction, dust storms. Asteroid classes with real compositions: carbon-rich C-type, stony S-type, and metal M-type (iron, nickel and platinum-group metals) | Settle Mars and mine asteroids for what Earth is running out of |

## Act 3: The real solar system and Earth's decline (v0.16 to v0.20)

| Version | Real science it adds | What you can do |
| --- | --- | --- |
| v0.16 The whole system | Every planet and major moon with real conditions: Europa's ocean under the ice, Titan's methane lakes, Io's sulfur volcanoes, helium-3 in the gas giants. Time acceleration | Reach the outer planets and moons and use what they have |
| v0.17 Earth's decline | A real carbon cycle and climate sensitivity, sea level rise, ocean acidification, crop yields that fall as temperature rises, ores running out. Slow natural forces too: ice-age cycles, supervolcanoes, asteroid impacts | Watch Earth fail through real mechanisms, and decide whether to fight it or leave |
| v0.18 Exodus | Arks, seed vaults, gene banks, picking the minimum viable population, choosing what knowledge to take | Save as much of humanity and its biosphere as you can |
| v0.19 Terraforming | Real terraforming physics: Mars needs a thicker atmosphere and has no magnetic field, Venus has crushing heat and pressure. Closed ecosystems, local biology | Begin terraforming projects that take centuries to change a world |
| v0.20 The solar economy | Fusion (deuterium–tritium, then deuterium–helium-3), solar power satellites, the beginnings of a Dyson swarm | Power a civilization across the whole solar system |

## Act 4: Real interstellar travel (v0.21 to v1.0)

| Version | Real science it adds | What you can do |
| --- | --- | --- |
| v0.21 The real neighborhood | Real nearby stars at their real distances (Alpha Centauri 4.2 light years, Barnard's Star, Tau Ceti, TRAPPIST-1), with known planets plus generated details for what's still unknown | Choose targets the way astronomers do |
| v0.22 Starships | Relativistic travel times, shielding against interstellar dust, generation, sleeper and fusion ships, closed ecosystems that last centuries | Design a ship that survives the trip |
| v0.23 Alien worlds | Exoplanets built from real planetary science: tidally locked worlds, super-Earths, ocean worlds, and alien biochemistry made of real chemistry | Build a foothold under another sun |
| v1.0 Sticks to Stars | The full arc tuned, an endless sandbox, legacy stats, difficulty and realism settings | Play the whole dream on real science |

## Space and stars, expanded

Space becomes the biggest part of the game. The plan is to fill it with real places, real physics and real engineering, so that Acts 2 to 4 grow from 13 versions to about 30. The game ends at a scale where you can move stars.

### Every real place in the solar system

- **Planets and dwarf planets:** all eight planets, plus Ceres, Pluto, Eris, Haumea and Makemake. Each one has its real gravity, temperature range, atmosphere, rotation, magnetic field and radiation environment.
- **Moons:** hundreds of real moons, from big worlds like Ganymede and Titan down to captured rocks a few km across.
- **Small bodies:** real asteroids taken from catalogs of over a million known bodies, each with its real orbit and spectral class. Also comets, the Kuiper belt, and the far Oort cloud.
- **Special places:** Lagrange points, polar craters that never see sunlight, lava tubes, and Venus's cloud layer about 50 km up, where the pressure and temperature are close to Earth's.

### What each world is good for

| World | Real resources | Real problems |
| --- | --- | --- |
| Moon | Oxygen from ilmenite, polar ice, helium-3, KREEP rocks, solar power at the poles | Abrasive dust, nights 14 days long, no air |
| Mars | Methane and oxygen from CO₂ and ice, regolith bricks, deuterium | Toxic perchlorates, dust storms, radiation, 0.38 g |
| Venus | Cloud cities, CO₂, sulfuric acid as a chemical feedstock | 92 bar of pressure and about 465 °C at the surface |
| Mercury | Constant solar power, metals, ice in polar craters | Brutal heat and cold, a deep gravity well near the Sun |
| Asteroids | Water and carbon (C-type), silicates (S-type), iron, nickel and platinum metals (M-type) | Microgravity mining, long trips |
| Ceres | Water, ammonia, salts | Far from everything |
| Jupiter's moons | Europa's ocean, Ganymede's ice, Io's sulfur | Radiation deadly within days near Jupiter |
| Titan | Lakes of methane and ethane, nitrogen air, easy flying in thick air | About −180 °C |
| Gas giants | Hydrogen and helium-3 skimmed from the upper atmosphere | Huge gravity wells, storms |
| Kuiper belt and comets | Volatiles: water, nitrogen, ammonia, methane | Years of travel, dim sunlight |

### Real orbital mechanics

- Launch sites at real latitudes. Launching from near the equator gives you a free boost from Earth's spin.
- Hohmann and bi-elliptic transfers, gravity assists, aerobraking and aerocapture, and the Oberth effect.
- Low-thrust spirals for ion and plasma engines, and porkchop plots for planning launch windows.
- Halo orbits around Lagrange points, orbital decay and station-keeping.
- Space debris, including runaway debris cascades (Kessler syndrome) if you get careless in Earth orbit.

### The propulsion ladder

| Engine | Real specific impulse | What it unlocks |
| --- | --- | --- |
| Solid rocket | About 250 s | Sounding rockets, boosters |
| Kerosene and oxygen | About 300 s | Reaching orbit |
| Methane and oxygen | About 350 s | Reusable rockets, fuel you can make on Mars |
| Hydrogen and oxygen | About 450 s | Upper stages, the Moon |
| Nuclear thermal | About 900 s | Fast trips to Mars |
| Ion and Hall thrusters | 1,500 to 5,000 s | Asteroid and outer planet probes |
| Magnetoplasma (VASIMR) | Up to about 10,000 s, variable | Crewed cargo runs |
| Solar and laser sails | No fuel at all | Inner system freight, interstellar probes |
| Nuclear pulse (Orion) | Thousands to tens of thousands of s | Huge ships, fast |
| Fusion drive | Tens of thousands of s up to about a million | Outer system in weeks, slow interstellar |
| Antimatter-catalyzed and beamed sails | Very high | Reaching a few percent of light speed and beyond |

Each engine comes with real costs: waste heat that radiators have to dump, reactor mass, propellant you have to manufacture, and the radiation it gives off.

### Ships as real machines

- **Part-level design:** structural loads, max-Q, staging, thermal protection, and radiators sized to the heat they have to dump.
- **Power:** solar power falls off with the square of the distance from the Sun, so the outer system needs RTGs running on plutonium-238 or a reactor.
- **Communications:** signal delay grows with distance, from 1.3 seconds at the Moon to 4 to 24 minutes at Mars. Ground stations around the world, bandwidth limits, and relay satellites.
- **Crew:** radiation shielding by mass, spin gravity, storm shelters, food, sleep, and how long people can stay sane in a small can.
- **Assembly in orbit:** docking, refueling, swapping modules, and repairing ships far from home.

### Space infrastructure

- Fuel depots, orbital shipyards and stations at L1 and L2.
- Cycler orbits that swing between Earth and Mars forever.
- Mass drivers on the Moon, and rotating skyhooks and tethers.
- Launch loops, a space elevator (which needs real carbon nanotube cable strength), and orbital rings.

### Hazards and space weather

- Solar flares and coronal mass ejections that force crews into storm shelters, and forecasting them from observatories you build.
- The Van Allen belts, Jupiter's radiation, micrometeoroids, abrasive dust, and the constant heating and freezing of thermal cycling.
- Parts that fail over time, so you need spares and repair crews.

### Discovery and astronomy

- Telescopes you build yourself, in optical, radio and infrared, and later in space and on the far side of the Moon.
- Spectroscopy, which reads what a world is made of from its light.
- Exoplanets found by the real methods: transits, radial velocity and direct imaging. What you find depends on the instruments you build.
- Probes sent out to the edge of the heliosphere and into the interstellar medium.
- The great silence: the galaxy stays quiet and nobody answers. The mystery of why stays open.

### Interstellar, expanded

- **A real neighborhood:** the nearest stars from real catalogs, at their real distances, types and known planets. Stars farther out are generated to match real statistics.
- **Real stars:** each type has a habitable zone in the right place. M dwarfs flare, binaries complicate orbits, and white dwarfs and brown dwarfs are out there too.
- **Precursor probes:** Voyager-style probes, then laser-sail probes weighing grams that reach a fifth of light speed and send back pictures years later.
- **Ships:** generation ships whose crews' genetics and culture drift over time, sleeper ships, and embryo ships raised by machines on arrival.
- **Relativity:** time dilation, so the crew ages less than the people back home. Dust hits at 0.2c with the force of a bomb, so ships need shielding.
- **Braking:** you have to slow down at the other end, with magnetic sails or by carrying fuel for the whole stop.
- **A spread-out civilization:** messages take years, colonies drift apart, and only information is worth trading between stars.

### Megastructures and stellar engineering

- Habitats: O'Neill cylinders, Stanford tori and Bernal spheres.
- Terraforming on a planetary scale: sunshades for Venus, crashing comets into Mars, moving asteroids.
- A Dyson swarm measured in the real share of the Sun's output it captures.
- Star lifting, which mines material straight out of a star.
- A Shkadov thruster, a giant mirror that slowly moves a whole star.

### The really long game

- Real stellar evolution. The Sun gets about 10% brighter every billion years, which eventually boils Earth's oceans with no help from you, and it becomes a red giant in about 5 billion years. This is the natural death of Earth from the original idea.
- Von Neumann probes that copy themselves to explore whole regions of the galaxy.
- A legacy score on the Kardashev scale: Type I uses all the energy of a planet, Type II all the energy of a star, and Type III all the energy of a galaxy.

## Full production chains

Every advanced item comes at the end of a real industrial chain. Here are 13 of the hundreds the game will have, each with its real steps and what it leaves behind.

| Chain | Real steps | Byproducts and waste |
| --- | --- | --- |
| Iron to steel | Crush and pellet hematite. Bake coal into coke. Smelt in a blast furnace with limestone flux to get pig iron (about 4% carbon). Blow pure oxygen through it to make steel. Add manganese, chromium, nickel, molybdenum or vanadium for alloys. Cast it, then roll it into plate, beams and wire | Slag (goes into cement), coal tar, ammonia, benzene, furnace gas, CO₂ |
| Sand to chips | Melt quartz with carbon in an arc furnace (98% silicon). Turn it into trichlorosilane and distil. Grow polysilicon in a Siemens reactor, then a single crystal. Slice and polish wafers. Run photolithography (UV, then deep UV, then EUV light from tin plasma), doping with boron, phosphorus and arsenic, etching with fluorine gases, and copper wiring. Test, cut and package the chips, then solder them onto boards | Silicon tetrachloride, used acids, fluorinated gases |
| Air to rocket fuel | Separate liquid oxygen, nitrogen and argon from air by cryogenic distillation. Make hydrogen from methane or by electrolysis and liquefy it at −253 °C. Get methane from natural gas or the Sabatier reaction. Make RP-1 kerosene from crude by distillation and removing the sulfur | Boil-off losses, CO₂ from reforming |
| Bauxite to aluminium | Digest bauxite in caustic soda (the Bayer process) to get alumina. Electrolyse it in molten cryolite at about 960 °C (the Hall–Héroult process, about 14 MWh per tonne). Alloy it for airframes and tanks | Red mud, fluorides, burnt carbon anodes |
| Ilmenite to titanium | Chlorinate ilmenite or rutile into TiCl₄. Reduce it with magnesium (the Kroll process) into titanium sponge. Remelt it in a vacuum arc furnace into the Ti-6Al-4V alloy | Iron chloride, magnesium chloride (recycled) |
| Uranium to fuel | Mill the ore into yellowcake and convert it to UF₆. Enrich it in centrifuge cascades from 0.7% U-235 to 3–5%. Press it into UO₂ pellets and seal them in zirconium-clad fuel rods. After the reactor, reprocess the spent fuel | Tailings, depleted uranium, plutonium, high-level waste to turn into glass and store |
| Salt to chemicals | Electrolyse brine (the chlor-alkali process) into chlorine, caustic soda and hydrogen. These go into PVC, bleach, soap, paper and the Bayer process | Mercury or asbestos in old plants |
| Air to fertilizer | Make ammonia with Haber–Bosch (nitrogen and hydrogen over an iron catalyst at about 450 °C and 200 bar). Turn it into nitric acid (the Ostwald process), then ammonium nitrate and urea. Treat phosphate rock with sulfuric acid, and mine potash | Nitrous oxide, phosphogypsum, runoff that causes algae blooms |
| Oil to plastics | Distil crude into naphtha. Steam-crack it into ethylene, propylene, butadiene and aromatics. Polymerize those into polyethylene, polypropylene, PVC, polystyrene, nylon, PET and synthetic rubber. Make carbon black for tyres | Plastic waste, microplastics, CO₂ |
| Rare earths to magnets | Crack bastnäsite or monazite in acid. Separate neighboring elements through hundreds of solvent-extraction stages. Make neodymium and dysprosium into NdFeB magnets for motors and generators | Radioactive thorium waste, acid ponds |
| Field to table | Grow wheat, then thresh and mill it into flour and bran. Ferment with yeast. Turn milk into cheese, salt and smoke meat, and can food in tinplate. Refrigerate with ammonia, later fluorocarbons | Fluorocarbons damage the ozone layer |
| Sand to optics | Melt sand, soda ash and limestone into glass. Make lead crystal and borosilicate glass, grind telescope mirrors, and later draw ultra-pure optical fiber doped with germanium | Lead fumes, furnace CO₂ |
| Plants and mould to medicine | Get salicylic acid from willow bark, later from phenol, and turn it into aspirin. Grow penicillin from Penicillium mould in deep fermentation tanks. Grow vaccines in eggs, then in cell culture | Antibiotic resistance if you overuse them |

## New systems

These are whole new layers on top of the economy. Each one changes how you play rather than just adding more items.

- **Society and government:** you grow from a band to a tribe, a chiefdom and finally a state. Choose laws, taxes and policies like work hours, schooling and safety rules, which cut accidents but slow output. Unrest and strikes, and leaders with their own traits.
- **Rival civilizations:** other settlements grow up on the same Earth. They trade with you, compete for the best ore deposits, copy your techs or sell you theirs, and race you to orbit. When Earth starts failing, you decide whether to cooperate on the exodus.
- **A living ecology:** food webs of plants, grazers, predators and fish, with real population dynamics. Overhunting and overfishing cause collapses, invasive species spread, cutting forests causes erosion, and crops depend on pollinators. On terraformed worlds you build the ecosystem one species at a time.
- **A genetics lab:** domestication, then selective breeding, hybrid crops and gene editing. Breed crops for Martian soil and light, microbes that eat perchlorates, and bacteria that make medicines. Policy choices decide how far you're willing to go.
- **Knowledge as a real thing:** knowledge starts as oral tradition, then gets written down, kept in libraries (which can burn), printed, taught at universities and published in journals. Individual scientists each have a field. Knowledge can be lost, causing a dark age if libraries burn or the population crashes, and the exodus has to carry it.
- **Health and population:** lifespans, child mortality, aging, a population pyramid, and pandemics that spread through real contact networks.
- **Money and markets:** barter, then coins struck from your own gold, silver and copper, then banks and markets. Prices come from supply and demand.
- **Cities:** zoning, traffic, water supply and sewage with real hydraulics, and power distribution.
- **Natural disasters:** earthquakes, tsunamis, eruptions and hurricanes at real frequencies, and buildings that are made to survive them.
- **Culture:** art, music, stories and traditions that lift morale. Colonies grow their own dialects and customs over generations.
- **Modding:** the whole science database is open, so players can add elements, minerals, recipes, crops, worlds and stars. That's how the content goes from tens of thousands of entries toward millions.

## The tech tree, era by era

The full tree is planned at more than 1,000 techs. Each one is a real invention, and each unlocks real processes in the science database. Below are 16 eras with a sample of each one's techs. The 59 techs in v0.04 become the backbone of this tree.

| Era | Real span | Sample techs |
| --- | --- | --- |
| 1 Stone | Before 10,000 BCE | Fire, knapped flint, cordage, spears and atlatls, hide tanning, foraging lore, shelters, ochre pigment |
| 2 Neolithic | 10,000–4,000 BCE | Farming, pottery, weaving, domesticated animals, the plough, irrigation, mudbrick, fermentation |
| 3 Copper and bronze | 4,000–1,200 BCE | Native copper, smelting with charcoal, tin bronze, lost-wax casting, the wheel, sailing, writing, counting |
| 4 Iron | 1,200 BCE–500 CE | Bloomery iron, quenching and tempering, glassblowing, concrete, aqueducts, geometry, coinage, the water wheel |
| 5 Medieval | 500–1450 | The heavy plough, windmills, blast furnaces, mechanical clocks, lenses, paper, distillation, crop rotation |
| 6 Renaissance | 1450–1650 | The printing press, telescopes, navigation, double-entry bookkeeping, the microscope, early chemistry, the pendulum |
| 7 Enlightenment | 1650–1760 | Calculus, steam pumps, the barometer, coke smelting, porcelain, the thermometer, smallpox inoculation |
| 8 First industrial | 1760–1840 | The steam engine, puddled iron, factory spinning, canals, gas lighting, the battery, electrolysis, the locomotive |
| 9 Second industrial | 1840–1914 | Bessemer steel, oil drilling, the dynamo, AC power, the telephone, synthetic dyes, the internal combustion engine, Haber–Bosch |
| 10 Electric and radio | 1900–1945 | Vacuum tubes, radio, aircraft, plastics, rocketry, antibiotics, jet engines, radar |
| 11 Atomic | 1945–1960 | Fission, the transistor, computers, satellites, the laser, nuclear power, desalination |
| 12 Space age | 1957–1975 | Crewed spaceflight, integrated circuits, fuel cells, the Moon landing, space stations, solar cells |
| 13 Information | 1970–2010 | Microprocessors, the internet, fiber optics, GPS, lithium batteries, gene sequencing, the Space Shuttle |
| 14 Near future | 2010–2100 | Reusable rockets, CRISPR, fusion power, space resource mining, nuclear thermal rockets, quantum computers |
| 15 Interplanetary | 2100–2500 | Closed-loop habitats, terraforming, fusion drives, space elevators, orbital rings, engineered life for other worlds |
| 16 Stellar | 2500 and beyond | Antimatter factories, laser-sail fleets, generation ships, Dyson swarms, star lifting, self-replicating probes |

## Vehicles you design

- **On land:** sledges, carts and wagons, then steam locomotives, trucks, tracked crawlers and rovers for the Moon and Mars. Each one has real loads, speed, fuel use and terrain limits.
- **On water:** rafts, sailing ships, steamships, tankers and bulk carriers, then submarines for Europa's ocean.
- **In the air:** balloons, airships, planes and helicopters. Titan's thick air and low gravity make flying easy, and flying on Venus means aerostats above the clouds.
- **In space:** everything from the craft builder, plus tugs, landers, rovers, mining ships and shipyards.
- **All designed from parts:** you build vehicles from parts in your own database, with real mass, engines and fuel, the same way as the spacecraft builder.

## The physics frontier

- **Particle accelerators:** you build cyclotrons, then synchrotrons, then colliders. They make medical isotopes, tiny amounts of antimatter, and the superheavy elements 104 to 118. Like the real ones, those elements last for seconds or less.
- **Antimatter:** real production yields are tiny, about nanograms per year with today's methods. Making enough to use is a whole industry of its own, and storing it in magnetic traps is a hazard of its own.
- **Superconductors:** low-temperature, then high-temperature, then room-temperature if you can research that far. They unlock better magnets, motors, power lines and fusion.
- **Exotic materials:** graphene, carbon nanotubes, metamaterials, metallic hydrogen as a research target, and nuclear isomers for energy storage.
- **Physics of the cosmos:** gravitational wave observatories, neutrino detectors, dark matter searches. Each one is an experiment that earns knowledge, and some of the questions stay open.

## Tools for planning and running huge factories

- **Production planner:** pick a target, like 10 rockets a year, and see the whole tree of buildings, workers, power and raw ore it needs.
- **Flow charts:** see where every kg of every material comes from and goes, for your whole civilization or a single factory.
- **Bottleneck finder:** shows what's starving, what's backed up, and why.
- **Blueprints:** save a factory layout or ship design and reuse it on another world.
- **Statistics:** graphs for production, power, pollution, population and health over centuries.
- **Alerts and a logbook:** clear warnings before something runs out, breaks or explodes, and a history of everything that happened.
- **Search across everything:** find any element, mineral, recipe, building or world in one search box, with encyclopedia links.

## Living people

- **Every person is someone:** a name, an age, family, a personality, skills that grow with practice, and memories of what happened to them.
- **Careers:** an apprentice smith becomes a master, a metallurgist, and finally a materials scientist. Experts work faster, make fewer mistakes and teach others.
- **Bodies:** injuries, illness, aging and recovery. Hard labor and toxic jobs like lead smelting, mercury, coal dust and radiation leave real long-term effects.
- **Families and generations:** people have children, grow old and die. Skills and stories pass down, and so do grudges.
- **Morale:** food, housing, safety, fairness, friends and meaning all matter. Unhappy people work slowly, quit or leave.
- **Off-world bodies:** bone and muscle loss in low gravity, radiation dose over a lifetime, and children born on Mars who may never be able to visit Earth.

## Mining, from scratch to deep

- **Surface work:** surface picking, panning and placer mining, then open pits with benches and haul roads.
- **Underground:** shafts, adits and stopes, held up with timber, then steel, then rock bolts.
- **Ventilation:** air shafts and fans to clear dust, heat and firedamp (methane), which can explode.
- **Water:** mines flood, so they need pumps. The first steam engines were built to drain mines, and that's how steam power arrives here too.
- **Getting deeper and hotter:** the rock warms by about 25 °C for every km you go down, so the deepest mines need cooling.
- **Ore that runs low:** high-grade ore runs out first, so you mine lower and lower grades, moving more rock for less metal.
- **Mining on other worlds:** regolith scooping on the Moon, ice mining in polar craters, and capturing whole asteroids to mine them.

## Power grids that behave like real ones

- **DC or AC:** start with DC near the generator, then switch to AC with transformers to send power far.
- **Losses:** voltage and losses depend on wire thickness and distance, so high voltage carries power farther.
- **Keeping it stable:** frequency has to stay steady, so supply must match demand every second. Get it wrong and you get brownouts or blackouts.
- **Storage and backup:** pumped hydro, batteries, flywheels and molten salt, plus peaker plants for the evening rush.
- **Off-world power:** solar on the Moon has to survive 14-day nights, so you need reactors, batteries or a ring of panels around the poles.

## Water

- **Rivers and groundwater:** water flows downhill, rivers flood with the seasons, and wells dry up if you overpump them.
- **Clean water:** dams, aqueducts, canals, wells, pumps, water towers and treatment plants.
- **Disease:** dirty water spreads cholera and other diseases, so sewers and treatment save lives.
- **Desalination and recycling:** desalination for dry coasts, and full water recycling for space.
- **Water on other worlds:** ice on the Moon and Mars, oceans under the ice on Europa and Enceladus, and water mined from comets.

## Construction that has to stand up

- **Real materials:** timber, stone, mudbrick, fired brick, lime mortar, concrete (and Roman concrete), steel frames and reinforced concrete, each with its real strength.
- **Real failures:** taller buildings need stronger materials and foundations. Bad soil sinks, earthquakes test your designs, and building too cheaply leads to collapses.
- **Bridges:** beam, arch, suspension and cable-stayed, each with real span limits.
- **Building on other worlds:** pressure hulls, regolith shielding, sintered regolith bricks, and 3D-printed habitats on the Moon and Mars.

## Robots and AI

- **Automation in steps:** water and steam power, then electric motors, assembly lines, industrial robots, autonomous trucks and finally self-repairing machines.
- **Robots in space:** rovers, probes and robotic miners that work where people can't, with signal delays that force them to think for themselves.
- **AI:** research assistants, factory managers, and later AI that designs better machines.
- **Choices:** you decide how much to hand over. Automation frees people but can put them out of work.
- **Self-replicating machines:** the far goal, factories that build factories, ending in probes that copy themselves across the galaxy.

## Game modes and scenarios

- **The full arc:** from sticks to stars.
- **Alternative starts:** a wrecked colony on Mars, an Earth in an ice age, an Earth that already collapsed, a tidally locked exoplanet with one side always in daylight, or a generation ship arriving at a new star.
- **Challenges:** reach orbit by the year 1950, survive a supervolcano, or get 10,000 people off Earth before it fails.
- **Sandbox:** unlimited resources for building and designing.
- **Seeds:** share a world seed so friends can play the same Earth.
- **Hardcore realism:** no simplifications at all.

## A real chemistry engine

- **Reaction conditions:** each reaction has real temperature, pressure, catalyst and time requirements. Change the conditions and the yield changes.
- **Equilibrium:** reactions that don't run to completion. Push them with pressure, temperature or by pulling products out, the way Haber–Bosch trades yield against speed.
- **Catalysts:** iron for ammonia, platinum and rhodium for nitric acid, nickel for hydrogenation, zeolites for cracking. Catalysts wear out and get poisoned by impurities.
- **Separation:** distillation columns that split mixtures by real boiling points, plus crystallization, filtration, solvent extraction, membranes and centrifuges.
- **Mixtures and impurities:** feeds are never pure. Sulfur in crude oil, arsenic in copper ore and water in everything have to be removed, or they wreck the next step.
- **Hazards:** toxic, corrosive, flammable and explosive chemicals, each with its own storage and handling rules.

## Heat and thermodynamics

- **Waste heat:** every machine makes it, and you have to get rid of it with cooling water, cooling towers or radiators in space.
- **Efficiency limits:** heat engines can't beat the Carnot limit, so a hotter steam cycle means better efficiency, which needs better materials.
- **Moving heat:** heat exchangers, heat pumps and recovering heat from one process to feed another.
- **Cryogenics:** liquefying gases takes real energy, insulation, and dealing with boil-off.
- **In space:** with no air to carry heat away, you can only radiate it, so big power means huge radiators.

## Materials science

- **Real phase diagrams:** for example iron and carbon. How much carbon and how you cool it decides whether you get soft iron, tough steel or brittle cast iron.
- **Heat treatment:** quenching, tempering, annealing and case hardening, each changing strength and toughness.
- **Alloys:** bronze, brass, stainless steel, tool steels, aluminium alloys, titanium alloys, nickel superalloys and magnet alloys, each with real properties.
- **Ceramics and glass:** firebrick for furnaces, porcelain insulators, silicon carbide, and the tiles on heat shields.
- **Composites:** fiberglass, carbon fiber and Kevlar, with strength for their weight that changes what you can build.
- **Failure:** fatigue, creep, corrosion and embrittlement from hydrogen or radiation. Materials fail when you push past their limits.

## Electronics you build

- **Components:** wires, switches, relays, resistors, capacitors, coils and magnets, then vacuum tubes, transistors and chips.
- **Computers as products:** factories make computers from your own chips, and they act as a resource (compute) for research, AI helpers and flight control. You never design a CPU or write code.
- **Control systems:** thermostats, governors and controllers set up with menus and sliders to run your factories and ships.
- **Sensors and comms:** thermometers, pressure gauges, radar, radios and telescope cameras.

## Farming in depth

- **Soil chemistry:** nitrogen, phosphorus, potassium, pH and organic matter. Crops drain the soil, and rotation, manure and legumes restore it.
- **Real crops:** wheat, rice, maize, potatoes, beans, cassava, sorghum and more, each with its real climate needs, growing season, water use and yield.
- **Animals:** real feed conversion. Chickens turn feed into meat far more efficiently than cattle.
- **The green revolution:** irrigation, synthetic fertilizer, pesticides and high-yield varieties, along with their side effects.
- **Farming without soil:** hydroponics, aeroponics, vertical farms and algae tanks.
- **Farming in space:** grow lights, the real area each person needs, CO₂ enrichment, low gravity and recycling every nutrient.

## A whole planet

- **A globe:** you start on one small map and zoom out to regions, then continents, then the whole Earth.
- **Real climate bands:** tropics, deserts, temperate forests, tundra and ice caps, each with the soils, crops and resources that go with it.
- **Geology by region:** some regions are rich in copper, others in oil, coal, bauxite or uranium, so you have to expand or trade to get everything.
- **Oceans:** ocean currents, fisheries, offshore oil and seabed mining.
- **Seasons and day length:** both change with latitude, which matters for farming and solar power.

## A real climate model

- **Energy balance:** sunlight in, heat out, with albedo from ice, clouds, forests and cities.
- **Greenhouse gases:** CO₂, methane, nitrous oxide and water vapor, tracked by source and sink.
- **Carbon cycle:** oceans and forests absorb carbon, but the ocean turns more acidic as it does.
- **Feedbacks:** melting ice makes the planet darker, thawing permafrost releases methane, and warmer air holds more water vapor.
- **Effects:** ice sheets melt and seas rise, rain patterns shift, and crop yields fall as temperatures go up.
- **Long natural cycles:** ice ages driven by Earth's orbit, plus volcanic winters.

## Logistics networks

- **Rail:** trains with signals, junctions and timetables. Capacity is limited, so bad networks jam.
- **Pipelines:** real throughput that depends on pipe size and pump power.
- **Shipping:** ports, cranes and containers, with ship size limits set by canals and harbors.
- **Warehouses and inventory:** buffers, just-in-time supply, and what happens when a shipment is late.
- **Spaceports:** launch scheduling, launch windows, cargo manifests and fuel depots.

## The space track, step by step

These are 30 steps from the first rocket to moving a star. Each step is a major goal that unlocks the next.

| Step | Goal | What it takes |
| --- | --- | --- |
| 1 | Sounding rocket | Solid fuel, a nose cone that survives, recovery by parachute |
| 2 | First satellite | Reaching orbital speed, about 7.8 km/s in low orbit, plus radio tracking |
| 3 | Satellite constellations | Communications, weather and navigation. Remote sensing that finds ore deposits on Earth |
| 4 | Crewed orbit | Life support, a heat shield, an abort system, splashdown or landing |
| 5 | Space station | Docking, airlocks, attitude control, a regular resupply schedule |
| 6 | Robotic Moon landing | Precision landing, surviving the lunar night |
| 7 | Crewed Moon landing | A lander with ascent stage, spacesuits, return to Earth |
| 8 | Moon base | Habitats, power through the 14-day night, regolith shielding |
| 9 | Lunar industry | Oxygen from regolith, polar ice mining, a mass driver |
| 10 | Reusable rockets | Propulsive landing, quick turnaround, cheap orbit |
| 11 | Orbital depots and shipyards | Storing cryogenic fuel, building in orbit |
| 12 | Mars probes and landers | Entry, descent and landing through thin air: heat shield, supersonic parachute and rockets |
| 13 | Crewed Mars mission | A transfer that takes months, radiation protection, making fuel on Mars to get home |
| 14 | Mars base | Methane and oxygen from the air and ice, perchlorate cleanup, greenhouses |
| 15 | Planetary defense | Tracking near-Earth asteroids, then deflecting one with an impactor or a gravity tractor |
| 16 | Asteroid mining | Capturing and processing asteroids, water for fuel, platinum metals for Earth |
| 17 | Venus cloud station | Floating habitats about 50 km up, processing sulfuric acid |
| 18 | Nuclear propulsion | Nuclear thermal rockets, then reactor-powered electric thrusters |
| 19 | Jupiter system | Radiation-hardened ships, a base on Callisto (outside the worst of the radiation), probes into Europa's ocean |
| 20 | Saturn system | Mining ice from the rings, Titan settlements, sampling Enceladus's geysers |
| 21 | Gas giant fuel | Scooping hydrogen and helium-3 from the upper atmosphere |
| 22 | Fusion drives | Weeks instead of years to the outer planets |
| 23 | Outer system | Triton, Pluto, the Kuiper belt, capturing comets |
| 24 | Rotating habitats | O'Neill cylinders with real spin gravity |
| 25 | Solar gravitational lens telescope | Flying out to about 550 AU, where the Sun bends light enough to image exoplanets in detail |
| 26 | Laser-sail probes | Huge laser arrays sending gram-scale probes to nearby stars |
| 27 | First starship | Generation, sleeper or embryo ship to the best target |
| 28 | Second star system | Braking, surviving the arrival, building a foothold |
| 29 | Dyson swarm | Taking Mercury apart for material, capturing a growing share of the Sun's output |
| 30 | Moving a star | A Shkadov thruster, the very last goal |

## More space systems

- **Planetary defense:** a real threat that runs through the whole game. Survey telescopes find near-Earth asteroids, and you can deflect them with kinetic impactors, gravity tractors or lasers. If you miss one, an impact hits Earth hard.
- **Reentry and landing:** heat shields that burn away (ablators) or reusable tiles, skip reentry, parachutes, airbags and rocket landings. Landing is different on every world. Mars's air is too thin for parachutes alone, and on the Moon there's no air at all.
- **Crew safety:** launch abort systems, redundant systems, spacesuits, spacewalks and rescue missions.
- **Stations in detail:** modules, airlocks, gyroscopes for attitude control, life support racks, docking ports and regular resupply.
- **Remote sensing:** satellites that map minerals, crops, weather, ice and pollution on Earth and other worlds. They find ore deposits you'd never spot from the ground.
- **Space traffic and debris:** managing crowded orbits, debris collisions, deorbiting dead satellites, and cleanup missions.
- **Laser communications:** optical links with far more bandwidth, and an interplanetary internet of relays.
- **Power from space:** solar power satellites beaming energy down to Earth or to bases on other worlds.
- **Electrodynamic tethers:** at Jupiter, a long conductive tether moving through the magnetic field generates real power.
- **Helium-3 is hard:** the Moon's regolith holds only a few parts per billion, so getting useful amounts means heating huge amounts of it.
- **Venus surface probes:** the first landers only survived about an hour. Making machines that last longer is its own research path.
- **Interstellar visitors:** objects like 'Oumuamua pass through the solar system. Catch one before it leaves for a sample from another star.
- **Pulsar navigation:** real pulsars work as a galactic GPS for deep space and interstellar ships.
- **Faraway targets:** the nearest known black hole (Gaia BH1, about 1,500 light years away) as an extreme long-range goal.
- **Planetary protection:** keeping Earth microbes off Europa and Enceladus so you can tell whether life is native.
- **No faster-than-light travel:** light speed is the hard limit, and the whole interstellar game is built around it.

## How long to 100%

A rough guess, not a measurement. People usually say a full GTNH run takes a few thousand hours, and this roadmap goes well beyond it.

| Stage | Estimated hours |
| --- | --- |
| Stone Age to orbit | 800 to 1,500 |
| Settling the solar system | 1,500 to 3,000 |
| Interstellar and megastructures | 2,000 to 5,000 |
| Total to 100% (every element, every goal, a full Dyson swarm, moving a star) | About 5,000 to 10,000 |

That's about 5 to 10 years at 20 hours a week.

## The universe

The game doesn't stop at the next star. It simulates the whole universe on real astrophysics. The nearby stars come from real catalogs, and everything beyond them is generated from one world seed, using real statistics for the distribution of stars, planets and galaxies. Light speed is still the limit, so the farther you go, the more time becomes the real resource.

### The Milky Way

- **The whole galaxy:** a few hundred billion stars, generated on demand. Each region follows its real structure: the thin and thick disk, the spiral arms, the central bulge and the halo.
- **Star-forming regions:** nebulae like Orion where new stars are being born, plus open clusters and old globular clusters.
- **The galactic center:** Sagittarius A*, a black hole of about 4 million Suns, surrounded by dense, fast-moving stars and intense radiation.
- **Galactic year:** the Sun orbits the galaxy once every 230 million years or so. Speed time up far enough and you can watch the arms turn.
- **Regions that differ:** the inner galaxy is crowded and rich in heavy elements but full of radiation. The outer galaxy is calm, but heavy elements are scarce.

### Every kind of star

| Object | What it's like | Why it matters |
| --- | --- | --- |
| Red dwarfs (M) | The most common stars. Dim, long-lived, prone to flares | Habitable zones very close in. Planets tidally locked and blasted by flares |
| Sun-like stars (G, K) | Stable for billions of years | The best places for Earth-like worlds |
| Hot blue stars (O, B, A) | Huge and bright, with short lives | Intense ultraviolet, but plenty of power |
| Giants and supergiants | Old stars that have swollen up | Material to mine through star lifting, unstable environments |
| Brown dwarfs | Too small to fuse hydrogen | Dark, cold stepping stones between stars |
| White dwarfs | Dead cores the size of Earth | Can host planets, and cool slowly over trillions of years |
| Neutron stars and pulsars | City-sized balls of nuclear matter | Precise cosmic clocks for navigation, deadly radiation, planets that orbit pulsars |
| Magnetars | Neutron stars with the strongest magnetic fields known | Starquakes and bursts that can hurt things light years away |
| Black holes | Stellar, intermediate and supermassive | Accretion power, extreme time dilation near them, the deepest goals |
| Binaries and multiple stars | Two or more stars orbiting together | Planets with two suns, tricky orbits |
| Variable stars (Cepheids) | Stars that pulse in brightness | Measuring cosmic distances, as astronomers really do |

### Planets of every kind

Hot Jupiters, mini-Neptunes, super-Earths, ocean worlds, lava worlds, ice giants, tidally locked eyeball planets, planets with two suns, planets around pulsars, and rogue planets drifting between the stars with no sun at all. Each one follows real planetary science: what it's made of depends on where and around what kind of star it formed.

### Where the elements came from

The periodic table ties into the universe. Hydrogen, helium and some lithium came from the Big Bang. Stars fuse elements up to iron. Supernovae and neutron star collisions make the heaviest elements, like gold, platinum and uranium. The encyclopedia shows each element's real cosmic origin, and some regions of space really are richer in particular elements.

### Cosmic hazards

- **Supernovae:** a nearby one can strip a planet's ozone layer. You can watch for stars about to explode and prepare for them.
- **Gamma-ray bursts:** the most powerful explosions known. Rare, but a close one would be devastating.
- **Flare stars and magnetars:** bursts of radiation that can fry unshielded electronics and crews.
- **Interstellar clouds:** if the solar system drifts into a dense cloud, it can change how much cosmic radiation reaches Earth.
- **Rogue objects:** wandering planets and stars can pass close enough to disturb comets and orbits.

### Power from the cosmos

- **Accretion disks:** matter falling into a black hole releases a large share of its mass as energy, far more than fusion.
- **The Penrose process:** pulling energy from a spinning black hole, a real idea from general relativity.
- **Hawking radiation:** real, but tiny for big black holes. Only very small black holes would give off much.
- **Bussard ramjets:** collecting interstellar hydrogen for fuel, along with the real problem that the drag from scooping may cancel out the thrust.

### Other galaxies

- **The Local Group:** the Large and Small Magellanic Clouds about 160,000 to 200,000 light years away, Andromeda about 2.5 million light years away, and Triangulum.
- **Relativistic travel:** a ship that accelerates at 1 g the whole way (flipping halfway to brake) reaches Andromeda in about 28 years of crew time, while about 2.5 million years pass back home. Real special relativity makes intergalactic travel possible for the crew, just not for anyone they leave behind.
- **Galaxy types:** spirals, ellipticals, irregulars, dwarf galaxies and active galaxies with quasars.
- **The Andromeda collision:** the Milky Way and Andromeda will merge in roughly 4 to 5 billion years. Speed time up enough and it happens in your game.

### The expanding universe

- **Dark energy:** the expansion of the universe is speeding up. Galaxies beyond a certain distance are moving away so fast that even light-speed travel can never reach them.
- **A finite reachable universe:** this cosmic horizon makes the reachable universe finite, and reaching it becomes the ultimate goal.
- **Cosmology research:** observatories for the cosmic microwave background, dark matter maps, gravitational waves from colliding black holes and neutrino telescopes. Some of the deepest questions stay open, just as they are in reality.

### Life out there

- **Real astrobiology:** microbial life might exist on some worlds, depending on chemistry and conditions, and finding it is a major discovery.
- **The great silence:** as far as anyone knows, the galaxy is quiet. The game keeps it that way by default, so you're the ones who spread out.

### Deep time

Time acceleration goes all the way to billions of years, and the real future of the universe becomes the last challenge.

| When | What happens |
| --- | --- |
| About 1 billion years | The Sun is bright enough to boil away Earth's oceans |
| About 4 to 5 billion years | The Milky Way and Andromeda merge |
| About 5 billion years | The Sun becomes a red giant, then a white dwarf |
| About 100 trillion years | The last stars form. Red dwarfs fade and the era of stars ends |
| Far beyond that | Only dead stars and black holes remain. Your civilization survives by harvesting black holes |
| The very end | Black holes evaporate. The question is how long your civilization can last |

### The ultimate 100%

The 5,000 to 10,000 hours estimate covers the solar system, the first stars and the megastructures. Past that, the universe is an endless sandbox. Settle the galaxy, reach other galaxies before the cosmic horizon closes them off, and outlast the stars.

## The universe, deeper

### One zoom, from camp to cosmos

A single continuous zoom goes from one worker at your camp out to the planet, the solar system, the stellar neighborhood, the spiral arm, the whole galaxy, the Local Group, the Laniakea supercluster and finally the observable universe, about 93 billion light years across. Each level shows real structure, and you can act at every level.

### The cosmic web

- **Superclusters and filaments:** galaxies sit along vast filaments around huge empty voids. That includes Laniakea, the supercluster we live in, and the Great Attractor that pulls on it.
- **Galaxy clusters:** the Virgo cluster and others, filled with hot gas that can be detected in X-rays.
- **Voids:** regions like the Boötes Void, hundreds of millions of light years across with very few galaxies in them.
- **Dark matter:** invisible halos that hold galaxies together, mapped by the way they bend light from objects behind them.

### Light lag on the map

What you see in space is old light. A colony 100 light years away shows up as it was 100 years ago. News, discoveries and disasters spread outward at light speed, so every part of your civilization sees a different moment. You plan with outdated information, the same way real astronomers do.

### More exotic objects

- **Wolf–Rayet stars and luminous blue variables** like Eta Carinae: massive stars blowing themselves apart.
- **Hypervelocity stars:** stars flung out of the galaxy by the central black hole. In theory you could ride one.
- **Runaway stars, blue stragglers and carbon stars,** each with its own real backstory.
- **Quasars, blazars and relativistic jets:** galaxy cores powered by supermassive black holes, visible across the universe.
- **Kilonovae:** neutron star collisions that forge gold and platinum, real places where heavy elements are made.
- **Tidal disruption events:** stars torn apart by black holes.
- **Fast radio bursts and ultra-high-energy cosmic rays:** real phenomena whose sources are still being worked out. Researching them is part of the game.

### Black holes up close

- **The anatomy:** the event horizon, the photon sphere where light orbits, and spaghettification when tides tear things apart.
- **Time dilation near the horizon:** a crew orbiting close to a big black hole ages slowly while the rest of the universe moves on.
- **Gravitational slingshots:** using black holes and binary stars for huge speed boosts.
- **Mergers:** colliding black holes send out gravitational waves your observatories can detect.
- **Superradiance:** a real theoretical way to pull energy out of a spinning black hole using waves.

### Moving worlds and stars

- **Moving Earth:** as the Sun brightens, you can push Earth slowly outward with repeated asteroid flybys. That's a real proposal for saving the planet from the Sun's natural death.
- **Extending the Sun's life:** star lifting takes mass out of the Sun so it burns slower and lasts longer.
- **Stellar engines:** a Shkadov mirror, or a Caplan thruster that uses the star's own material as propellant, so you can move a star across the galaxy over millions of years.

### Galaxy-scale civilization

- **The galactic habitable zone:** some regions have enough heavy elements for rocky planets and are far enough from supernovae and the core's radiation to be safe.
- **Spreading across the galaxy:** at a tenth of light speed, self-copying probes and colonies could spread across the whole galaxy in a few million years. Time acceleration lets you watch it happen.
- **Many Dyson swarms:** each settled star becomes a power source. Kardashev Type III means using the energy of a whole galaxy.
- **Molecular clouds as resources:** giant clouds of gas and dust, some rich in organic molecules, harvested for raw material.

### Seeing back in time

The farther you look, the further back in time you see. Bigger telescopes and gravitational lenses, including using whole galaxy clusters as lenses, let you see the first galaxies, the cosmic microwave background from 380,000 years after the Big Bang, and the 13.8-billion-year history of the universe. Every new instrument is an upgrade to how deep your civilization can see.

### The far future, in full

| Era | When | What it means for you |
| --- | --- | --- |
| Stars | Now to about 100 trillion years | Plenty of energy from stars |
| Degenerate | After that, to an extremely long time out | Only white dwarfs, neutron stars and black holes left. Energy from collisions and black holes |
| Black holes | Further still | Black holes are the last power sources |
| Dark | After the last black holes evaporate | Almost nothing left. Whether protons decay is still an open question in physics |

### Physics stays honest

No faster-than-light travel, no wormholes and no warp drives. Everything in the universe follows physics as we currently understand it, and the open questions stay open.

## The universe, even deeper

### Real destinations next door

These are real systems at their real distances, with what makes each one worth the trip. Details about their planets get updated as real astronomy learns more.

| System | Distance | Why go |
| --- | --- | --- |
| Alpha Centauri A and B | About 4.4 light years | Two Sun-like stars, the closest real target for laser-sail probes |
| Proxima Centauri | About 4.2 light years | A planet in the habitable zone, battered by flares from its red dwarf |
| Barnard's Star | About 6 light years | Several small planets found recently, an old and quiet red dwarf |
| Wolf 359 | About 7.9 light years | A small flare star, a hard test for shielding |
| Sirius | About 8.6 light years | The brightest star in our sky, with a white dwarf companion |
| Epsilon Eridani | About 10.5 light years | A young star with dust and debris belts and a giant planet |
| Tau Ceti | About 12 light years | A Sun-like star with possible planets and a heavy debris disk |
| Teegarden's Star | About 12.5 light years | Two Earth-mass planets in the habitable zone |
| TRAPPIST-1 | About 40 light years | Seven Earth-sized planets, several in the habitable zone |
| Vega | About 25 light years | A bright, fast-spinning star with a huge debris disk |

### Close encounters

Stars move, and some come close. Scholz's Star passed through the outer edge of our comet cloud about 70,000 years ago. Gliese 710 will pass much closer in about 1.3 million years, right through the Oort cloud, and could knock a shower of comets toward the inner system. In a long game you can see it coming, track it, and prepare planetary defense.

### Our galactic neighborhood

The solar system sits inside the Local Bubble, a region of hot, thin gas blown out by ancient supernovae. Inside that, it's passing through the Local Interstellar Cloud. As the Sun moves through denser or thinner regions over millions of years, the heliosphere shrinks or grows and the radiation reaching the planets changes.

### Reading alien skies

- **Spectroscopy of exoplanet atmospheres:** measure the gases in an atmosphere from starlight passing through it.
- **Biosignatures:** oxygen and methane together, seasonal changes and other signs that life might be there. False positives are part of it, so you need more instruments to confirm.
- **Climate on other worlds:** tidally locked planets with one side always in daylight, thick hazes, runaway greenhouses and frozen snowballs, all from real climate physics.

### Strange system architectures

Moons of exoplanets (exomoons), planets with rings far bigger than Saturn's, Trojan planets sharing an orbit, planets in resonance chains like TRAPPIST-1's, and systems in the middle of forming, with dust disks and baby planets you can watch take shape over millions of years.

### Galactic archaeology

The Milky Way is still eating smaller galaxies. The Sagittarius dwarf galaxy is being torn apart right now, and stellar streams in the halo are the leftovers of earlier ones. Old stars that are poor in metals record the galaxy's history. Exploring the halo reveals that history, along with resources from stars born elsewhere.

### Seeding life

- **Life's limits:** extremophiles show how tough life can be. Research the origin of life with real chemistry experiments.
- **Directed panspermia:** send hardy microbes and seeds to dead or young worlds and start new biospheres.
- **Planetary protection:** keep it off worlds that might already have native life.
- **The ultimate legacy:** spread Earth's life across the galaxy, not just its people.

### The energy ladder

| Scale | Real power | What it means |
| --- | --- | --- |
| All of human civilization today | About 2 × 10¹³ W | Not yet Type I |
| All the sunlight hitting Earth | About 1.7 × 10¹⁷ W | Kardashev Type I |
| The Sun's total output | About 3.8 × 10²⁶ W | Type II, a full Dyson swarm |
| The whole Milky Way | Roughly 10³⁶ to 10³⁷ W | Type III |

### Computing at cosmic scale

- **Physical limits:** real limits apply, like the Landauer limit on the energy needed to erase a bit of information. Colder computers can do more work per joule.
- **Matrioshka brains:** layered Dyson swarms where every layer computes on the waste heat of the one inside it.
- **Computing in the far future:** as the universe cools, computers get more efficient, so a late-game civilization can do more by waiting.

### Exotic matter as research targets

The "nuclear pasta" inside neutron star crusts, quark stars, strange matter and dark matter particles. Some of these are real. Others are open hypotheses, and the game treats them as unsolved research questions rather than inventing answers.

## Landable worlds with correct chemistry

Every world with a surface can be landed on and colonized, everywhere in the universe. Every world's chemistry is correct. Where something has been measured, the game uses the real data. Where nothing has been measured, the chemistry is worked out from real physics.

### What you can land on

- **Rocky planets, moons, dwarf planets, asteroids and comets:** you can land on all of them and colonize all of them, from tiny rubble-pile asteroids to super-Earths with crushing gravity.
- **Gas and ice giants:** they have no surface to land on, so you build floating stations in their atmospheres and settle their moons.
- **Stars, neutron stars and black holes:** no landing. You work them from orbit.
- **The cost of landing depends on the world:** gravity, air, temperature and terrain all decide what lander you need and how hard it is to get back off.

### Real worlds use real measurements

For the solar system, compositions come from real measurements: Apollo and Luna samples, Mars rovers and orbiters, the Venera landers, Cassini–Huygens, Galileo, Dawn, New Horizons and meteorite studies. Each value is linked to its source in the encyclopedia.

| World | Atmosphere | Surface and crust | Gravity |
| --- | --- | --- | --- |
| Moon | Practically none, just a trace exosphere | Anorthosite highlands, basalt seas rich in ilmenite, polar ice | 0.17 g |
| Mars | About 95% CO₂, about 3% nitrogen, about 2% argon, about 0.6% of Earth's pressure | Basalt, iron oxides, sulfates, clays, toxic perchlorates, polar CO₂ and water ice | 0.38 g |
| Venus | About 96.5% CO₂, 3.5% nitrogen, sulfuric acid clouds, about 92 times Earth's pressure | Basalt plains and volcanoes, about 465 °C | 0.90 g |
| Mercury | Practically none | Low-iron, sulfur-rich crust over a huge iron core, ice in shadowed polar craters | 0.38 g |
| Titan | Mostly nitrogen with a few percent methane, about 1.5 times Earth's pressure | Water-ice bedrock, organic dunes, lakes of methane and ethane | 0.14 g |
| Europa | A trace of oxygen | Water ice with salts, over a salty ocean | 0.13 g |
| Io | A trace of sulfur dioxide | Sulfur, sulfur dioxide frost, silicate lava | 0.18 g |
| Ceres | None | Clays, carbonates, ammonia-bearing minerals, salt deposits | 0.03 g |
| Pluto | A thin nitrogen atmosphere with methane and carbon monoxide | Nitrogen ice glaciers, water ice mountains | 0.06 g |

### Generated worlds follow real physics

Planets around generated stars, and the unknown details of real exoplanets, get their chemistry from the same physics that builds real planets.

1. **Star composition:** each star gets element abundances scaled from the Sun's by its metallicity. Stars in the inner galaxy are richer in heavy elements.
2. **What condenses where:** close to the star only metals and rock condense. Past the snow line, water, ammonia and methane ices join in. That sets what each planet is built from.
3. **Mass and radius:** a planet's size and mass decide how much iron, rock, water and gas it holds, using real mass–radius relations.
4. **Layers:** planets separate into an iron core, a rocky mantle and a crust, and the crust minerals follow from the chemistry.
5. **Atmosphere:** gases come from volcanoes and impacts. Light gases escape from small or hot worlds, and the star's wind strips air from planets without a magnetic field.
6. **Climate:** the temperature comes from the star's brightness, the planet's distance, how much light it reflects and its greenhouse gases.
7. **Ore deposits:** volcanism, water and plate tectonics decide whether a world has concentrated ores or only scattered traces.

### Checking that it's right

- **Automated tests:** every composition adds up to 100%, the mass of each element is conserved, and the real worlds match measured data within the stated uncertainty.
- **Plausible generated worlds:** a generated world can never have chemistry physics wouldn't allow, like free oxygen with no source, or a light atmosphere on a hot, tiny world.
- **Honest confidence:** each world shows how certain its data is: measured, inferred from telescope observations, or modeled.

### What colonizing each world takes

- **Habitability profile:** gravity, pressure, temperature, radiation, magnetic field, day length, water and toxins (perchlorates, sulfuric acid, cyanide compounds) for every world.
- **Many ways to settle:** domes, underground bases and lava tubes, floating cities, rotating habitats in orbit, and ice-shell bases above hidden oceans.
- **Local resources:** what a colony can make on the spot comes straight from its real chemistry, like oxygen from lunar ilmenite, methane on Mars, or hydrocarbons on Titan.
- **Terraforming potential:** how far a world could be pushed toward Earth-like conditions, and how many centuries it would take.

## Signature resources: what only certain worlds have

Every world is built from the same 118 elements, because that's how physics works. Worlds become unique through rare isotopes, minerals that only form under their conditions, unusual concentrations, extreme environments, and possibly native biochemistry. Each world gets signature resources that help its colony thrive and that other colonies want, so a spread-out civilization depends on trade.

### In the solar system

| World | Signature resources | What they're good for |
| --- | --- | --- |
| Moon | Helium-3 from the solar wind, rare-earth-rich KREEP rocks, polar craters at about 25–40 K (among the coldest places known), hard vacuum, low gravity | Fusion fuel, rare earths for magnets, natural cryogenics for superconductors, clean manufacturing |
| Mars | Water rich in deuterium (several times Earth's level), perchlorates, a CO₂ atmosphere | Fusion fuel, an oxygen source and rocket oxidizer, methane fuel |
| Venus | Extremely deuterium-rich water vapor (roughly 100 times Earth's level), sulfuric acid, high-pressure chemistry | The richest nearby deuterium for fusion, chemical industry |
| Mercury | Sunlight up to about 7 times stronger than at Earth, sulfur-rich minerals, a metal-rich interior close to the surface | Solar power and raw material for a Dyson swarm |
| Metal asteroids (like Psyche) | Iron–nickel metal with concentrated platinum-group metals | Metals and catalysts without smelting |
| Carbon-rich asteroids | Water, organics, and presolar grains, stardust older than the Sun | Fuel, life support, science on the origins of the solar system |
| Comets | Primordial ices, organics including glycine (found by the Stardust mission) | Volatiles, research into the origins of life |
| Ceres | Ammonia and sodium carbonate brines | Nitrogen, which is scarce in the inner solar system, for fertilizer and air |
| Europa and Enceladus | Salty ocean water, possible life | Water, and unique biochemistry if life is found |
| Titan | Lakes and dunes of hydrocarbons and tholins, nitrogen air, cryogenic cold | Huge feedstock for plastics and chemicals |
| Io | Sulfur, sulfur dioxide, tidal heat, and electrical power from Jupiter's magnetic field | Sulfur chemistry, energy |
| Gas giants | Hydrogen, deuterium, helium-3. Saturn is easier than Jupiter because of lower gravity and less radiation | Fusion fuel on a massive scale |
| Uranus and Neptune | Helium-3, and possibly diamonds forming deep inside | Fuel, and a research target that may or may not pay off |
| Triton and Pluto | Nitrogen, carbon monoxide and methane ices | Nitrogen and carbon for outer system colonies |

### Around other stars

- **Carbon-rich systems:** where carbon outweighs oxygen, planets may form with carbide and graphite crusts instead of silicate rock. That means very different mining and chemistry.
- **Near old neutron star mergers:** regions enriched in heavy elements from these collisions, so more gold, platinum and uranium.
- **Young systems:** short-lived radioactive elements still heating planets from inside, which gives geothermal power and active geology.
- **Super-Earths:** high-pressure mineral phases that don't occur naturally on Earth.
- **Lava worlds:** exposed mantle minerals that are buried deep on Earth-like planets.
- **White dwarf systems:** planets and debris showing what rocky worlds are made of after their star died.

### Made only in space

- **Microgravity products:** perfect crystals, ZBLAN optical fiber (with far fewer flaws than fiber made on Earth), protein crystals for medicine and foam metals.
- **Vacuum products:** ultra-pure coatings and semiconductor layers grown without a clean room.

### Life as a resource

If you find native microbial life, its biochemistry is the most unique resource in the game: new enzymes, medicines and materials that exist nowhere else. Protecting it is a choice you make.

### Open questions stay open

Superheavy elements in a hypothetical "island of stability", which would last much longer than the ones made so far, are a real open question in physics. The game treats them as research that might pay off or come up empty, not as a guaranteed resource.

### How it shapes play

- **Colonies need each other:** Ceres ammonia feeds Mars farms, Venus deuterium fuels fusion everywhere, and Titan hydrocarbons become plastics for the whole outer system.
- **Choosing where to settle:** each world's signature resources make it worth settling for different reasons.
- **Trade routes:** shipping signature resources between worlds is one of the main reasons space logistics exists.

## The real solar system, object by object

### Every known object

- **Planets and moons:** all eight planets and every moon in the official catalogs. That includes Jupiter's 90-plus and Saturn's 270-plus known moons, plus every moon of Uranus, Neptune, Mars, Pluto and the other dwarf planets. New discoveries get added as they're announced.
- **Asteroids and comets:** every catalogued asteroid and comet, from public catalogs like NASA JPL's Small-Body Database, which lists over a million asteroids and thousands of comets with real orbits.
- **Every family:** near-Earth asteroids, the main belt with its real Kirkwood gaps and collision families, Hildas, Jupiter's and Neptune's Trojans, Centaurs, Kuiper belt objects, scattered disk objects and far-out bodies like Sedna.
- **Rings and dust:** Saturn's rings with their real gaps, like the Cassini Division, the faint rings of Jupiter, Uranus and Neptune, and the dust belts.

### Every object is real and landable

- **Real shapes where they're known:** asteroids and moons visited by spacecraft use their measured shape models, like Bennu, Ryugu, Eros, Itokawa, Vesta, Ceres, Arrokoth and the moons of Mars. The rest are generated from their catalog size, spin, brightness and spectral class.
- **Land on anything solid:** even a 500 m rubble pile like Bennu, where gravity is so weak that you anchor down instead of landing, and a hard jump would launch you into orbit.
- **Real properties:** each object has its real size, spin period, spectral class and estimated composition, with a confidence level shown.

### Real positions, tracked over time

- **Real ephemerides:** planet and moon positions come from real ephemerides like JPL's, and small bodies follow their catalogued orbits with perturbations from the planets.
- **A real calendar:** start from a chosen real date and every object is exactly where it really is. Fast-forward and the positions stay correct.
- **Real events:** eclipses, transits, close approaches of asteroids to Earth, oppositions and comets returning on schedule.

### The solar system map

- **Two views:** true scale, where you see just how empty space is, and a readable view with logarithmic zoom that still keeps the right order and relative positions.
- **Seamless zoom:** from the whole solar system down to a single asteroid or moon system, with orbits, labels, the real lighting from the Sun, and shadows.
- **Filters and search:** sort by type, size, spectral class, resources, explored or settled, or owned by you. Search any object by name or number.
- **A time slider:** drag time forward or back to see where everything was or will be.
- **Mission planning on the map:** porkchop plots, transfer windows, delta-v costs, flight times and light-time delays.
- **Your stuff:** every ship, station, satellite, base and cargo route, with live positions and trajectories.
- **Points of interest:** Lagrange points, sunlight and shadow, radiation belts and planned close encounters.

### The star map

- **Real stars:** every star from real catalogs like Gaia and Hipparcos, out to thousands of light years, in true 3D, colored by spectral type.
- **Real exoplanets:** every confirmed exoplanet from NASA's Exoplanet Archive, attached to its real star.
- **Moving stars:** stars move over time with their real motions, so in a long game the constellations slowly change.
- **Real constellations:** seen from Earth, with lines that stretch and fall apart as you travel away from the Sun.
- **Filters:** by distance, star type, habitable-zone planets, light-travel time and how reachable each star is with your best ship.
- **Beyond:** the star map zooms out into the generated galaxy and then into the universe.

### A much slower clock

Time slows way down, and time warp is in your hands.

| Speed | One real second equals | Used for |
| --- | --- | --- |
| 1× | About 1 game minute (a day takes about 24 real minutes) | Watching people work, building, landing |
| 10× | About 10 game minutes | Running the colony |
| 100× | About 2 game hours | Long production runs |
| 1,000× | About 17 game hours | Waiting for harvests and seasons |
| 100,000× and up | Months to years | Long space transfers, interstellar voyages and deep time |

- **Warp stops for you:** warp drops back to 1× automatically when something needs you, like an arrival, a breakdown, an emergency or a launch window.
- **Real durations:** a trip to Mars really takes months, seasons last as long as real ones, crops grow on real schedules, and people age at real speed.
- **Progress comes from you:** the calendar no longer races through whole eras. You advance as fast as your research and industry let you.
- **Deep time stays possible:** the extreme warp levels for the Sun's future, galactic events and the far future only unlock late, when your civilization can survive that long.

## Beyond 1.0

v1.0 is the whole arc, from sticks to the end of the universe, with every system working once. That's about one thousandth of the full game. After v1.0, every system is taken to full real-world breadth, one domain at a time, and then the scale goes up until nothing real is left out. The numbered list (v1.01 onward, in nineteen parts with milestones at v2.0, v3.0, v4.0, v5.0, v6.0 and v7.0) is in UPDATES.md.

### The nineteen parts

1. **The complete Earth (v1.01 to v2.0).** Plate tectonics and 40+ real ore deposit types, all approved minerals, every element and nuclide with a real production route, a full thermodynamic chemistry engine, materials from microstructure up, engineering systems at professional detail (real power flow, structures, instruments and automatic control), biology from biochemistry to whole ecosystems, a global climate and ocean model, and civilization at the scale of millions of people.
2. **The complete solar system (v2.01 to v3.0).** Rocket engines designed down to turbopumps and combustion chemistry, n-body orbits tested against JPL, every known body settled with its own industry and real terrain, solar system logistics and economy, self-copying factories and the first full Dyson swarm.
3. **The stars (v3.01 to v4.0).** A real stellar evolution and nucleosynthesis engine, planets formed from protoplanetary disks, the full Gaia catalog, and a civilization across many star systems under light lag, with colonies that run themselves.
4. **The galaxy, the universe and deep time (v4.01 to v5.0).** Galactic dynamics and chemical evolution, the Local Group and the cosmic web, travel limited by the dark energy horizon, and time warp all the way to heat death.
5. **The frontier and the engine (v5.01 to v5.22).** The physics frontier, plus an engine that handles billions of entities across 40 orders of magnitude, blueprints, co-op and shared universes.
6. **Inhumane scale (v5.23 to v6.0).** Every system and progression made absurdly large. See below.
7. **An infinite universe (v6.01 to v6.12).** See below.
8. **Engineering planets and stars (v6.13 to v6.27).** See below.
9. **Multiverse seeds (v6.28 to v6.32).** Very far off. See below.
10. **Megastructures, disasters, disease, relativity and space weather (v6.33 to v6.63).** See below.
11. **Oceans, accidents, asteroid capture and rogue planets (v6.64 to v6.84).** See below.
12. **Suits, debris, exotic mining, antimatter, long voyages, low gravity and waves (v6.85 to v7.0).** See below.
13. **Salvage, surveying, navigation and sample return (v7.01 to v7.12).** See below.
14. **Local time, skies, visitors, rings, Trojans, cold industry, lightning and giant telescopes (v7.13 to v7.29).** See below.
15. **Meteorites, caves, naked-eye astronomy, impacts, magnetic fields, seasons, reserves, tidal heat and the go-anywhere map (v7.30 to v7.39).** See below.
16. **Radon, dunes, wildfires, water worlds, heavy planets, tiny worlds and giant planet interiors (v7.40 to v7.46).** See below.
17. **Precision, measurement, blasting, bearings, nuclear waste, isotopes, clean rooms, big instruments, vibration, moving ground, shelf life and new drives, and the living universe (v7.47 to v7.59).** See below.
18. **Storms, radio quiet and escaping air (v7.60 to v7.62).** See below.
19. **Forever (v7.63 onward).** Live real data that keeps the game in step with real science, and updates that never stop.

After all nineteen parts comes **the finale: After the End of the World (Ω.1 to Ω.7)**. It always stays last. See below.

### Scale targets after 1.0

| Layer | By v1.0 | Full game |
| --- | --- | --- |
| Minerals | 1,000+ | All approved species, about 6,100 |
| Nuclides | about 3,300 listed | About 3,300 with full decay chains, decay heat and production routes |
| Chemical species | thousands | Tens of thousands with thermodynamic data |
| Materials | 10,000+ | 100,000+ |
| Processes and recipes | 50,000+ | Millions, mostly generated from the chemistry engine and checked by it |
| Living things | 2,000+ | Tens of thousands of real species |
| Medical conditions | 1,000+ | About 1,000 with a full physiology model behind them |
| Techs | 1,000+ | 50,000+ |
| Real stars | Gaia and Hipparcos neighborhood | About 1.8 billion from Gaia, with the rest of the galaxy generated |
| Solar system bodies | every catalogued object | Every catalogued object with real terrain where data exists |
| Simulated people | thousands | Millions |

### Inhumane scale

After the frontier, every system and progression in the game is made absurdly large (v5.23 to v6.0). The point is that no single person could ever finish all of it, and that it stays real: every extra tier, item and step is a real material, part, process, species or place, never filler.

| System | Full game (before this) | Inhumane target |
| --- | --- | --- |
| Power tiers | T0 to T9 | 30 tiers, each with its own voltage class, cables, transformers, hull alloy and gate material |
| Techs | 50,000+ | 1,000,000+, one for every real process, material, part and method |
| Steps to make a rocket engine | thousands | About 200,000, traced all the way back to ore |
| Parts in a large starship | thousands | Tens of millions of placed part instances |
| Machines | hundreds of types | About 30,000 (200 types × 30 tiers × 5 quality grades) |
| Multiblock size | dozens of blocks | Up to millions of blocks |
| Purity grades | a few | Up to 12 per material, each its own refining chain |
| Chain depth before one spacecraft part | about 10 levels | 50+ levels of factories that build factories |
| Alloys | hundreds | About 10,000 real named alloys |
| Chemical compounds | tens of thousands | 100,000+ |
| Standard parts | a catalog | 1,000,000+ (every bolt size, bearing series, gear module, chip) |
| Professions | dozens | 10,000 with training trees |
| Tracked items | stockpiles | Every part serialized, with history and condition |
| Species | tens of thousands | About 2 million described species |
| Diseases | about 1,000 | The full international classification, tens of thousands of codes |
| Goals and achievements | thousands | 100,000 goals, 10,000 achievements |
| People | millions | Billions across many worlds |
| Dyson swarm | a structure | A billion or more collectors, each manufactured |
| Colonies | many systems | Millions across the galaxy |
| 100% | every major goal | Every element, mineral, catalogued object and star type |

The only thing that makes this playable is automation you build yourself: planning tools, blueprints, automatic machine settings, AI helpers and standardized designs. The scale is meant to force you to build those, not to make you click more.

### An infinite universe

Everything real stays real: every catalogued star, planet, moon, asteroid, comet and galaxy sits where real data puts it. Everywhere else, the universe is generated from one seed, forever, with no edge.

- **On demand and repeatable.** Any place generates the same way every time and isn't stored until you go there or look at it, so an infinite universe fits in a normal save.
- **Physics all the way down.** Cosmic web, galaxies, star formation, stars, disks, planets, moons, terrain, geology and minerals, each step derived from the one above it.
- **Same rules as real worlds.** Every generated solid world is landable with correct chemistry and passes the same validation tests. Automated tests sample random places in the universe on every build.
- **Matches the real statistics.** Star counts, planet occurrence rates, binary fractions and galaxy populations match what astronomers measure, so a generated region looks like a real one.
- **Fills real gaps too.** Stars too faint for surveys, unseen planets around real stars and small bodies below detection limits are generated in ways consistent with what surveys would have missed. When real science finds the actual object, it replaces the generated one.
- **Honest about the unknowns.** Whether the real universe is infinite isn't settled (measurements are consistent with it), and how common life is isn't known, so both are labeled and life frequency is a setting.
- **Still bounded by physics.** Light speed and the dark energy horizon mean that from any one start you can reach only a finite part of it. New starts can begin anywhere.

### Engineering planets and stars

Earlier updates touch planetary engineering (terraforming in v0.61, moving worlds in v0.72 and v2.40, stellar engines in v3.27). Phase 33 takes it all the way, with every project computed from real energy, mass and time budgets before you start:

- **Worlds:** changing a planet's spin and day length, moving planets and moons, adding moons, building or stripping atmospheres, artificial magnetospheres, oceans from comet ice, and taking whole planets apart to build new ones.
- **Shellworlds:** atmosphere-holding shells over small worlds and gas giants, limited by real material strength.
- **Turning a gas giant into a star:** honest about the physics. Jupiter is about 80 times too light, so the route is adding mass until it ignites as a red dwarf.
- **Stars:** star lifting, extending a star's life, rejuvenation (labeled theoretical) and stellar engines that move whole systems.
- **Black holes:** making small ones, drawing power from them, and black hole drives, labeled theoretical where they are.

### Multiverse seeds (very far off)

Near the very end of the roadmap, the physical constants become settings. A multiverse seed is a new universe with its own constants, and the game works out what follows: which elements are stable, whether stars form, how long they live and what can be built. Many universes will be dead, and the game says so. This is clearly labeled hypothetical. There's no evidence other universes exist, so they are separate universes to start in, not destinations from your main save.

### Megastructures, disasters, disease, relativity and space weather

Phase 35 takes five systems that appear earlier in the roadmap and makes each one complete:

- **Megastructures at real material limits.** Space elevators, orbital rings, O'Neill cylinders, Bishop rings, ringworlds, Dyson swarms and Matrioshka brains are all checked against real material strength and stability. The game shows which ones today's materials could build, which need materials that only exist in theory, and which are impossible (a solid Dyson shell is unstable).
- **Disasters from physics.** Impacts from the real asteroid size distribution, supervolcanoes, nearby supernovae, gamma-ray bursts, rogue planets and passing stars, on every world. Nothing is scripted; everything happens at its real rate.
- **Disease that evolves.** Pathogens mutate, resistance spreads, closed habitats grow their own microbes and fungi, Earth microbes adapt to new worlds, and epidemics travel along your trade routes.
- **Real relativity.** Fast ships keep their own clocks and crews come home younger, clocks slow near massive objects, and the view from a relativistic ship looks the way physics says it should.
- **Space weather and radiation.** The solar cycle, flares and mass ejections, cosmic rays, shielding by material, and a lifetime radiation dose for every person, around every star you settle.

### Oceans, accidents, asteroid capture and rogue planets

Phase 36 completes four more systems:

- **Oceans for real.** Submersibles rated for real depths, deep-sea mining of nodules, sulfides and crusts, offshore power, undersea habitats with real diving physiology, and colonies inside the subsurface oceans of Europa, Enceladus and Ganymede.
- **Accident physics.** Fires that spread by real combustion chemistry (and behave differently in low gravity), explosions, decompression, chain collapses, reactor meltdowns and toxic releases, each traced to its real cause.
- **Asteroid capture.** Nudging asteroids into stable parking orbits for mining, as new moons, or as rock shielding, with fail-safe trajectories that can never aim one at an inhabited world.
- **Rogue planet colonies.** Finding starless worlds, heating from radioactive decay and tides, and geothermal settlements used as stepping stones between stars.

### Suits, debris, exotic mining, antimatter, long voyages, low gravity and waves

Phase 37 completes seven more systems and ends in the v7.0 milestone:

- **Spacesuits and spacewalks.** Suits designed layer by layer from real materials, with oxygen, CO₂, water, power and heat limits that run out on real timelines, and suits matched to each world's dust, cold or radiation.
- **Orbital debris.** Every fragment from every breakup tracked, Kessler cascades that can close an orbit for decades, and real cleanup methods.
- **Mining every state of matter.** Gas giant atmospheres, comet ices and the solar wind. Neutron star matter is honest: it can be studied but can't exist outside the star.
- **Antimatter.** Real production efficiencies, magnetic traps, and storage failures with the real annihilation energy.
- **Cryosleep and generation ships.** Cryosleep at its real current limits, and generation ships with real fertility, aging and genetic diversity over centuries.
- **Low gravity health.** Bone and muscle loss, vision and heart changes, and countermeasures (spin habitats, exercise, medicine) with real effectiveness.
- **Wave physics.** Sound in every atmosphere, real optics, and radio link budgets where dish size, power, frequency and distance set your data rate.

### Salvage, surveying, navigation and sample return

- **Salvage.** Every dead probe, crashed lander, wreck and abandoned station stays where it ended up and degrades over time. You can go back, make it safe and strip it for parts that are already made.
- **Surveying and mapmaking.** Maps start blank. You fill them by surveying, from chains and theodolites to laser ranging and satellites, measure the real shape of each world, and set up a positioning constellation around every world you settle.
- **Navigation before satellites.** Sundials, compasses, sextants, chronometers and star sightings with real errors. Other worlds need their own methods, since Mars has no magnetic field and the stars look different elsewhere.
- **Sample return and analysis.** Samples come home sealed and uncontaminated, and real lab instruments reveal what they contain. A new world's chemistry is learned in the lab, not handed to you.

### Local time, skies, visitors, rings, Trojans, cold industry, lightning and giant telescopes

- **Local time.** Every world keeps its own day, calendar and time zones, and crew shifts fit each world's day.
- **Skies and light.** Sunlight and solar power fall with distance, eclipses and ring shadows cut power on real schedules, and auroras appear where a world has a magnetic field.
- **Interstellar visitors.** Objects like ʻOumuamua pass through at estimated real rates, and you have one chance to catch and study each one.
- **Rings, Trojans and Lagrange points.** Real ring dynamics and stations among the ring particles, colonies on the Trojan asteroids, and settlements at stable points in every system.
- **Extreme cold industry.** On the outer moons the cold is free, so superconductors, superfluids and liquid helium are cheap, while materials and machines have to survive −200 °C.
- **Lightning and electric dust.** Lightning on four planets, and charged dust on the Moon and Mars that damages equipment.
- **Giant telescopes.** Linked telescopes across a world, then across the solar system, sharp enough to map exoplanet surfaces.

### Meteorites, caves, naked-eye astronomy, impacts, magnetic fields, seasons, reserves and tidal heat

- **Meteorites:** the first iron people worked, found early and later collected on ice, deserts and Mars, each traced to its parent asteroid.
- **Caves:** cave minerals, and saltpeter from bat guano as an early nitrate source.
- **Naked-eye astronomy:** early science from the Stone Age on, building calendars and predicting seasons and eclipses before telescopes.
- **Impacts as a tool:** steering small asteroids to dig craters, expose deep ore or make lakes.
- **Magnetic fields:** generated by each world's core, able to fade, changing radiation, compasses and atmosphere loss.
- **Seasons on every world:** from each world's real tilt and orbit.
- **Finite reserves:** real total reserves per element per world, with production that peaks and falls.
- **Tidal heat as power:** on Io, Europa, Enceladus and any tidally heated world.

### The map is a real map, everywhere

The solar system map, the star map and the galaxy and universe maps are never loading screens. They are navigable maps where you choose wherever you want to go: any star, planet, moon, asteroid or comet, real or generated, near or billions of light years away. You pick the destination, plan the trip with real physics, and go.

Every system in this roadmap is generated across the whole universe, not only in the solar system. Meteorites, caves, rings, Trojans, seasons, magnetic fields, lightning, tidal heat, finite reserves, interstellar visitors, oceans, disasters, signature resources and every other world feature appear on generated worlds wherever the physics produces them.

### Radon, dunes, wildfires, water worlds, heavy planets, tiny worlds and giant planet interiors

- **Radon:** builds up in mines, caves and sealed habitats, from uranium- and thorium-rich rock.
- **Moving dunes:** migrate on Earth, Mars and Titan and can bury what you build.
- **Wildfires:** started by lightning, spread by drought, wind, slope and fuel.
- **Water worlds:** oceans hundreds of kilometers deep over high-pressure ice, settled on floating platforms or by drilling.
- **Heavy planets:** super-Earth gravity makes leaving brutally hard under the rocket equation, and strains bodies and structures.
- **Tiny worlds:** on small asteroids a jump can exceed escape velocity, so everything is anchored.
- **Giant planet interiors:** metallic hydrogen, helium rain and possible diamond rain, studied with deep probes.

### Precision, measurement, blasting, bearings, nuclear waste, isotopes, clean rooms, big instruments, vibration, moving ground, shelf life and new drives

Twelve layers of hidden engineering that real industry can't run without. Like everything else, each one appears on worlds across the whole universe wherever the physics applies.

- **Precision as a ladder.** Machine tools build better machine tools, from hand files at about a millimeter to lapping and polishing at nanometers. No part can be made finer than the best tool you own.
- **Measurement and inspection.** Calibration chains back to reference standards, tolerances on every part, and inspection by gauges, X-ray, ultrasound and CT. Parts that skip inspection fail more often.
- **Explosives and blasting.** Black powder, nitroglycerin and dynamite, ANFO and shaped charges, for mining, tunneling and demolition, with real chemistry, storage rules and accidents.
- **Friction, lubrication and bearings.** Oils, greases and dry lubricants, plain and rolling bearings, and wear rates. In vacuum, clean metal surfaces cold-weld, so space machines need their own solutions.
- **The back end of nuclear fuel.** Spent fuel with real decay heat for centuries, cooling pools, dry casks, reprocessing and deep geological vaults.
- **Isotope separation in depth.** Calutrons, gaseous diffusion, centrifuge cascades, laser separation and chemical exchange, each isotope with its real separation cost.
- **Clean rooms and contamination.** Particle counts for chips, sterile manufacturing for medicine, and planetary protection both ways: Earth microbes kept off Europa and Enceladus, and alien samples kept out of Earth.
- **Big science instruments.** Particle colliders, neutrino detectors and gravitational wave observatories that you build to unlock discoveries, at their real sizes and costs.
- **Vibration and sound.** Resonance that shakes machines and structures apart, balancing and damping, and noise limits.
- **Ground that moves.** Landslides, sinkholes in limestone, permafrost thawing under buildings, and land sinking above mines and pumped-out aquifers.
- **Shelf life and stock.** Chemicals, food, medicine and batteries that degrade at real rates, cryogenic fuel that boils off, stock buffers and delivery lead times.
- **More launchers and fusion types.** Railguns and coilguns, muon-catalyzed fusion, and proton-boron fusion that gives off almost no neutrons, with honest limits on each.

### One simple art style at every scale

The game keeps its clean, flat look from the first campfire to the cosmic web. It never switches to realistic textures. Detail comes from real data, not from hand-painted art, so the style can hold billions of objects.

- **Each zoom level has its own simple form.** People and tools are outlined shapes; zoom out and buildings become blocks, then towns become glows, roads become lines, planets become spheres, systems become dots on ellipses, stars become points, galaxies become small sprites, and the cosmic web becomes filaments. What's too small to see is grouped into an icon, a glow or a heat map, never drawn one by one.
- **Colour always means the same thing.** Orange is yours, teal is power and flows, blue is water and cold, purple is exotic or unproven, red is danger. Stars are coloured by their real surface temperature and sized by their real brightness.
- **Worlds are painted from their chemistry.** Every planet's look is generated from its real composition, oceans, ice, clouds and lights, so millions of worlds look different without anyone drawing them.
- **A true 3D map of the universe.** Space scales (system, neighbourhood, galaxy, galaxy groups, cosmic web) are real 3D you can orbit, tilt and fly through. Stars are drawn as instanced points on the GPU (millions per frame), with drop lines to a reference plane and a grid so depth is readable. Labels and panels stay flat 2D UI, so text is always sharp.
- **No jitter at any scale.** A floating origin and nested coordinate frames keep the 40 orders of magnitude from a person to the observable universe precise, and a logarithmic zoom moves smoothly through all of them.
- **Only what's visible is drawn.** An octree of space, level of detail by distance and on-demand generation mean only nearby and visible objects exist in memory, which keeps an infinite universe fast.
- **The living universe shows on every map.** Because every object has a birth date and its own clock, scrubbing the year visibly ages the map: stars shift colour, clusters form and dissolve, nebulae fade, and everything drifts.
- **Click anything to go down to full detail.** Zooming out only changes how things are drawn, never what exists. Click any glow, dot or icon (a town on a planet in another galaxy included) and the camera zooms all the way down to that place at ground level, with every person, machine and item still there and still running.
- **The colony stays 2D.** Ground-level views (camps, factories, cities, bases) keep the current top-down 2D style. 3D is used for space, where depth matters.

### Showing everything without drowning

The game's information grows to millions of items, recipes and places. The interface follows a few fixed rules so it never becomes a wall of numbers:

- **Four depths for everything.** At a glance, an icon and a colour. Hover, and three key numbers. Click, and a docked panel. Open it fully, and the codex page with graphs, sources and history. You only go deeper when you want to.
- **Everything links to everything.** Click any item to see what makes it, what uses it, where it's stored and where it's flowing, then jump straight there. Every number with a unit links to how it was worked out.
- **One search box for the whole game.** Type anything (a mineral, a machine, a colony, a star) and jump to it from any screen.
- **Lenses on the map, not extra screens.** Power, heat, flows, wear, radiation, pollution, chemistry and light lag are overlays you switch on over the live world.
- **Chains shown as flows.** Production chains appear as flow diagrams. Solved branches fold away, the planner works out ratios, and the bottleneck finder points at the one thing holding you back.
- **Only exceptions shout.** Things that run fine stay quiet. Alerts are ranked by how much they cost you, and each one opens the exact place to fix it.
- **Workspaces you set up once.** Saved panel layouts for factory work, missions, research and colonies, switched with one key.
- **Tables that never slow down.** Any list, even 2 million colonies, is a fast table you can filter, sort, pin and compare.
- **Automation hides the busywork.** Blueprints, menu rules and planners take over the repetitive parts, so the screen shows decisions, not chores.

### The universe is alive

This is the core of the space game. The universe is not a picture: everything in it runs on its own clock, the way it does in real life, and every map shows the current state for the current game year.

- **Every star has a birth date.** Each star, real or generated, has an age, mass and composition, and changes as it ages: main sequence, subgiant, red giant, white dwarf, neutron star or black hole, on real timescales. Its color, brightness and size on the map follow from that.
- **Stars are born.** Gas clouds collapse into new clusters at real rates. Nebulae glow, form stars and blow away over a few million years.
- **Stars die.** Supernovae, novae, planetary nebulae and kilonovae happen at real rates. A star you settled can swell and swallow its inner planets.
- **Everything moves.** Stars drift with real proper motions and orbit the galactic center (once every ~230 million years for the Sun), so constellations slowly change shape and neighbors come and go. Galaxies drift and merge; Andromeda really hits the Milky Way.
- **Planets and small bodies change too.** Orbits evolve, comets break up, moons spiral in or out, atmospheres are lost, and seasons and climates shift.
- **Light lag is honest.** What you see of a distant place is how it looked when the light left. A star that already exploded can still shine on your map until the news arrives.
- **Nothing is scripted.** No event is placed for drama. Things happen because the physics says they happen, at real rates, everywhere in the infinite universe.

### Storms, radio quiet and escaping air

- **Storms on every world:** from Earth's hurricanes to Jupiter's Great Red Spot, Neptune's winds and Mars's planet-wide dust storms, all from each world's real atmosphere.
- **Radio-quiet zones:** shielded sites like the Moon's far side are the best places for radio telescopes, and your own transmitters can ruin them.
- **Worlds losing their air:** atmospheres leak to space at real rates, so gravity, temperature and magnetic fields decide what a world can keep.

### The finale: After the End of the World

The finale of all finales, and always the last thing in the game: every future update goes in before it. It opens only when every main line is done and your universe has reached heat death. After the last black hole evaporates, the game keeps going into the cold, empty universe. Time warp runs past 10¹⁰⁰ years, your last machines try to keep one record readable on the faintest energy left, and the whole save plays back on one map, from the first stick to the empty dark. It ends with one final quest at the outer edge of the quest web. That quest has its own rank, Finale, which no other quest has, and it gets its own music. There's no story here either: it's built from systems, records and real physics, with anything unproven labeled.

### Rules that hold after 1.0

- **Go anywhere.** Every map is navigable, and every system appears on worlds across the whole universe, real and generated.
- **The universe is alive.** Every star, planet, galaxy and cloud ages, moves, forms and dies on its own real clock, and every map shows its state for the current game year.
- **The finale stays last.** After the End of the World is always the final part, and every new update goes in before it.
- **No story.** Every addition is a system. Records and statistics take the place of narrative.
- **Real or labeled.** Unproven physics (proton decay, island of stability, warp metrics) is labeled and optional. Faster-than-light travel stays off by default.
- **Every solid world landable, with correct chemistry.** This applies to every world added after 1.0, including every generated galaxy.
- **Generated content is checked.** Recipes from the chemistry engine must balance mass and energy and pass Gibbs-energy checks. Generated worlds must pass the same validation tests as v0.65.
- **Depth without tedium.** Each new layer of detail, including the inhumane scale, comes with automation and planning tools, so it adds decisions rather than chores.

### How long to 100% after 1.0

Not a measurement. If v1.0 takes about 5,000 to 10,000 hours to finish completely, the full game is far beyond one lifetime of play to 100%. The real target is that a player can spend thousands of hours in any single part, such as only Earth chemistry or only stellar engineering, and still not run out of real things to do.

## Built into every version

- **Each version adds a lot of real content.** Every version brings a major real system plus hundreds of new data entries (minerals, materials, recipes, crops, diseases), and the count grows with every release.
- **Sources and honesty.** Real values carry sources in the encyclopedia. Simplifications are labeled, and time is compressed, but the ratios between quantities stay real.
- **Hard on purpose.** Each version adds new ways to fail, with a screen that explains the cause in real terms, like "the furnace reached 950 °C, but copper melts at 1085 °C".
- **Pacing.** A test bot plays a full game in every version. The game's length grows from about 4 hours now to more than 1,000 hours by v1.0.
- **Saves.** Each version loads saves from the one before it.
- **Performance.** The game stays smooth with thousands of people, goods and ships, plus a database of tens of thousands of entries.
- **Clear UI.** Search, filters, production graphs and the encyclopedia keep a huge game readable.
- **Windows only.** Each version is a Windows app built on GitHub, plus a browser preview. No Mac builds.
- **Shaped by play.** Each version is played and reviewed before the next one starts.
