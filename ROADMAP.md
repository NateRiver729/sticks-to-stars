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
| Elements | All 118, with real atomic number, mass, melting and boiling points, abundance in Earth's crust | Copper (Cu, 29): melts at 1085 °C, 60 ppm of the crust | 118 |
| Minerals and rocks | Real formulas and grades, which rock they occur in, and where (Earth, Moon, Mars, asteroids) | Chalcopyrite CuFeS₂ in porphyry deposits; ilmenite FeTiO₃ in lunar mare basalt | 300+ |
| Materials | Metals, alloys, ceramics, polymers, chemicals, fuels and foods, with real density, strength and energy content | Bronze (Cu 88%, Sn 12%), RP-1 kerosene, PET plastic | 2,000+ |
| Processes | Reactions and machines, with inputs and outputs in kg, plus temperature, energy, time and byproducts | Bloomery: hematite + charcoal at 1200 °C gives iron, slag and CO₂ | 10,000+ |
| Living things | Crops, livestock and microbes, with real growing season, water, soil needs and yield per hectare | Wheat: about 3 t/ha, 100 to 130 days, prefers 15–25 °C | 500+ |
| Bodies and medicine | Real human needs, diseases, nutrition and radiation dose | 0.84 kg of oxygen per person per day; scurvy without vitamin C | 300+ |
| Worlds | Real gravity, atmosphere, temperature, day length, radiation and geology for every body you can visit | Mars: 0.38 g, 0.6% of Earth's air pressure, 95% CO₂, perchlorate soil | Every major body, and generated exoplanets |

Every value comes with a source. The research tree comes out of the same data: a tech unlocks real processes, and a process is only possible once you can reach the temperature, purity or energy it needs.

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

## Built into every version

- **Each version adds a lot of real content.** Every version brings a major real system plus hundreds of new data entries (minerals, materials, recipes, crops, diseases), and the count grows with every release.
- **Sources and honesty.** Real values carry sources in the encyclopedia. Simplifications are labeled, and time is compressed, but the ratios between quantities stay real.
- **Hard on purpose.** Each version adds new ways to fail, with a screen that explains the cause in real terms, like "the furnace reached 950 °C, but copper melts at 1085 °C".
- **Pacing.** A test bot plays a full game in every version. The game's length grows from about 4 hours toward dozens of hours.
- **Saves.** Each version loads saves from the one before it.
- **Performance.** The game stays smooth with thousands of people, goods and ships, plus a database of tens of thousands of entries.
- **Clear UI.** Search, filters, production graphs and the encyclopedia keep a huge game readable.
- **Windows only.** Each version is a Windows app built on GitHub, plus a browser preview. No Mac builds.
- **Shaped by play.** Each version is played and reviewed before the next one starts.
