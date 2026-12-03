// What each thing in your stockpile really is: its material, its mass, and how it behaves.
// One unit of a resource has a real mass, chosen so the game's work rates match real ones
// (a forager picks about 1 kg of berries an hour; a person eats about 1.7 kg of food a day;
// a Moon worker breathes about 0.86 kg of oxygen a day, close to NASA's 0.84 kg design figure).
import type { ResourceId } from "../data/types";

export interface Material {
  res: ResourceId;
  /** what it really is */
  material: string;
  /** main chemical makeup: formula or plain words, with mass percent */
  makeup: [string, number][];
  /** kg in one unit; 0 for ideas */
  kgPerUnit: number;
  /** bulk density kg/m³ of a heap or stack */
  density?: number;
  /** minerals it is mostly made of (links into the encyclopedia) */
  minerals?: string[];
  /** spoils: half-life in game days at 20 °C */
  halfLifeDays?: number;
  facts: string;
  source: string;
}

export const MATERIALS: Material[] = [
  { res: "sticks", material: "Dry deadwood", makeup: [["Cellulose (C6H10O5)n", 45], ["Lignin", 25], ["Hemicellulose", 25], ["Water and ash", 5]], kgPerUnit: 0.5, density: 150, facts: "Fallen branches. Dry wood burns at about 600 °C in an open fire and gives about 15 MJ of heat per kilogram.", source: "US Forest Products Laboratory, Wood Handbook (FPL-GTR-282, 2021)" },
  { res: "stones", material: "Fieldstone", makeup: [["Quartz SiO2", 30], ["Feldspars", 50], ["Micas and others", 20]], kgPerUnit: 1, density: 1600, minerals: ["quartz", "orthoclase", "albite", "muscovite"], facts: "Loose rocks, mostly granite-like. Granite is about 2,650 kg/m³ solid; a loose heap is about 60% rock and 40% air.", source: "Mindat.org (granite); Engineering ToolBox (bulk densities)" },
  { res: "fiber", material: "Plant fibre", makeup: [["Cellulose (C6H10O5)n", 65], ["Hemicellulose", 15], ["Lignin", 5], ["Water", 15]], kgPerUnit: 0.05, density: 100, facts: "Grass and bark stripped and twisted into cord. Flax and nettle fibre were spun into thread at least 30,000 years ago.", source: "Kvavadze et al., Science 325 (2009) 1359" },
  { res: "food", material: "Mixed food", makeup: [["Water", 70], ["Carbohydrate", 20], ["Protein", 5], ["Fat", 5]], kgPerUnit: 0.01, density: 600, halfLifeDays: 2, facts: "Berries, roots and grain. Fresh food rots: roughly twice as fast for every 10 °C warmer (the Q10 rule), and almost not at all when frozen.", source: "FAO, Food Loss and Waste (2019); Labuza, Shelf-Life Dating of Foods (1982)" },
  { res: "knowledge", material: "Knowledge", makeup: [], kgPerUnit: 0, facts: "Ideas weigh nothing and never fill a storehouse.", source: "" },
  { res: "wood", material: "Green timber", makeup: [["Cellulose (C6H10O5)n", 42], ["Lignin", 25], ["Hemicellulose", 23], ["Water", 10]], kgPerUnit: 1, density: 600, facts: "Logs cut from living trees. Oak is about 750 kg/m³ when dry, pine about 500.", source: "US Forest Products Laboratory, Wood Handbook (FPL-GTR-282, 2021)" },
  { res: "clay", material: "Clay", makeup: [["Kaolinite Al2Si2O5(OH)4", 60], ["Quartz SiO2", 25], ["Iron oxides", 5], ["Water", 10]], kgPerUnit: 1, density: 1800, minerals: ["kaolinite", "quartz", "goethite"], facts: "Wet clay is plastic because its flat crystals slide over each other on films of water.", source: "Mindat.org (kaolinite); Engineering ToolBox" },
  { res: "bricks", material: "Fired clay brick", makeup: [["Silica SiO2", 55], ["Alumina Al2O3", 25], ["Iron oxide Fe2O3", 6], ["Others", 14]], kgPerUnit: 2.5, density: 1900, facts: "Clay fired at 900–1,100 °C. The red color is iron oxide. A standard brick weighs 2–3.5 kg.", source: "Brick Industry Association, Technical Note 9 (2006)" },
  { res: "ore", material: "Iron ore", makeup: [["Hematite Fe2O3", 70], ["Quartz SiO2", 20], ["Others", 10]], kgPerUnit: 1, density: 2600, minerals: ["hematite", "magnetite", "goethite"], facts: "Rock rich enough in iron minerals to be worth smelting. Today's ores run 30–65% iron.", source: "USGS Mineral Commodity Summaries 2024 (Iron ore)" },
  { res: "metal", material: "Wrought iron", makeup: [["Iron Fe", 99.5], ["Slag and carbon", 0.5]], kgPerUnit: 1, density: 7700, facts: "Iron from a bloomery: a spongy lump hammered to squeeze out the slag. Pure iron melts at 1,538 °C, hotter than early furnaces could reach.", source: "CRC Handbook of Chemistry and Physics" },
  { res: "coal", material: "Bituminous coal", makeup: [["Carbon C", 80], ["Hydrogen", 5], ["Oxygen", 8], ["Sulfur, nitrogen, ash", 7]], kgPerUnit: 1, density: 830, minerals: ["pyrite", "kaolinite", "siderite"], facts: "Plants buried in swamps about 300 million years ago. Gives about 27 MJ per kilogram, nearly twice as much as wood.", source: "US EIA; World Coal Institute, The Coal Resource (2005)" },
  { res: "steel", material: "Carbon steel", makeup: [["Iron Fe", 98.5], ["Carbon C", 0.8], ["Manganese Mn", 0.7]], kgPerUnit: 1, density: 7850, facts: "Iron with a little carbon: harder and stronger than wrought iron. Mild steel has about 0.25% carbon; tool steel around 1%.", source: "ASM Handbook, Vol. 1" },
  { res: "oil", material: "Crude oil", makeup: [["Carbon C", 84], ["Hydrogen H", 13], ["Sulfur S", 2], ["Others", 1]], kgPerUnit: 0.85, density: 850, facts: "One unit is one litre. Crude is a mix of thousands of hydrocarbons that boil between about 30 and 600 °C.", source: "Speight, The Chemistry and Technology of Petroleum (5th ed.)" },
  { res: "fuel", material: "Kerosene (RP-1)", makeup: [["Carbon C", 86], ["Hydrogen H", 14]], kgPerUnit: 0.81, density: 810, facts: "One unit is one litre. Rocket-grade kerosene was used by the Saturn V first stage and Falcon 9.", source: "NASA, RP-1 specification MIL-DTL-25576" },
  { res: "plastic", material: "Polyethylene", makeup: [["Carbon C", 85.6], ["Hydrogen H", 14.4]], kgPerUnit: 1, density: 940, facts: "Long chains of (C2H4). The most made plastic on Earth.", source: "PlasticsEurope, Plastics – the Facts 2023" },
  { res: "chips", material: "Silicon chip", makeup: [["Silicon Si", 50], ["Packaging and copper", 50]], kgPerUnit: 0.01, facts: "One unit is one packaged chip, about 10 g. The silicon inside is 99.9999999% pure.", source: "SEMI M1 silicon wafer specification" },
  { res: "parts", material: "Rocket parts", makeup: [["Aluminium alloys", 60], ["Steel", 20], ["Electronics, composites", 20]], kgPerUnit: 100, facts: "Tanks, engines and wiring, ready to bolt together.", source: "" },
  { res: "regolith", material: "Lunar regolith", makeup: [["Plagioclase (anorthite)", 50], ["Pyroxene", 25], ["Glass and others", 20], ["Ilmenite", 5]], kgPerUnit: 1, density: 1500, minerals: ["anorthite", "enstatite", "ilmenite", "forsterite"], facts: "The Moon's dust and broken rock, about 45% oxygen by mass, all locked in minerals.", source: "Heiken, Vaniman & French, Lunar Sourcebook (1991)" },
  { res: "ice", material: "Polar water ice", makeup: [["Water H2O", 95], ["Dust", 5]], kgPerUnit: 0.27, density: 900, minerals: ["ice"], facts: "Ice mixed into the soil of permanently shadowed craters, found by LCROSS in 2009 at about 5% by mass.", source: "Colaprete et al., Science 330 (2010) 463" },
  { res: "oxygen", material: "Oxygen O2", makeup: [["Oxygen O2", 100]], kgPerUnit: 0.04, facts: "One person breathes about 0.84 kg of oxygen a day (NASA's design figure).", source: "NASA, Life Support Baseline Values and Assumptions Document (2022)" },
  { res: "water", material: "Water H2O", makeup: [["Water H2O", 100]], kgPerUnit: 0.2, density: 1000, facts: "One person needs about 3.5 kg of drinking and food water a day, more for washing.", source: "NASA, Life Support Baseline Values and Assumptions Document (2022)" },
  { res: "helium3", material: "Helium-3", makeup: [["Helium-3 ³He", 100]], kgPerUnit: 0.001, facts: "A light helium isotope blown onto the Moon by the solar wind, at about 10 parts per billion in regolith. A possible fusion fuel.", source: "Wittenberg et al., Fusion Technology 10 (1986) 167" },
  { res: "copperore", material: "Copper ore", makeup: [["Malachite and other copper minerals", 30], ["Quartz SiO2", 50], ["Iron oxides and others", 20]], kgPerUnit: 1, density: 2400, minerals: ["malachite", "chalcopyrite", "azurite", "copper"], facts: "Hand-sorted ore from the weathered top of a copper deposit, stained green and blue. Early miners worked ore of 5–25% copper; big mines today profitably dig ore under 1%.", source: "Craddock, Early Metal Mining and Production (1995); USGS Mineral Commodity Summaries 2024 (Copper)" },
  { res: "tinore", material: "Tin ore (cassiterite)", makeup: [["Cassiterite SnO2", 55], ["Quartz SiO2", 35], ["Iron and titanium oxides", 10]], kgPerUnit: 1, density: 3000, minerals: ["cassiterite"], facts: "Heavy black grains of cassiterite, mostly panned from river gravel. Pure cassiterite is 78.8% tin and nearly twice as dense as quartz, which is what makes panning work.", source: "Mindat.org (cassiterite); Penhallurick, Tin in Antiquity (1986)" },
  { res: "leadore", material: "Lead ore (galena)", makeup: [["Galena PbS", 45], ["Calcite CaCO3", 35], ["Quartz and others", 20]], kgPerUnit: 1, density: 3800, minerals: ["galena", "sphalerite", "silver"], facts: "Shiny grey cubes of galena in limestone. Galena is 86.6% lead and often carries some silver, which is why the Romans mined it.", source: "Mindat.org (galena); USGS Mineral Commodity Summaries 2024 (Lead)" },
  { res: "charcoal", material: "Charcoal", makeup: [["Carbon C", 85], ["Volatiles (H, O)", 12], ["Ash", 3]], kgPerUnit: 1, density: 250, facts: "Wood baked with little air until only the carbon is left. A clamp turns 4–5 kg of dry wood into about 1 kg of charcoal. It burns at 29–33 MJ/kg with almost no smoke, and much hotter than wood.", source: "FAO, Simple Technologies for Charcoal Making (Forestry Paper 41, 1987)" },
  { res: "copper", material: "Copper", makeup: [["Copper Cu", 99], ["Arsenic, iron and others", 1]], kgPerUnit: 1, density: 8960, facts: "The first metal smelted on a large scale, from about 5000 BC. Melts at 1,085 °C. Soft and an excellent conductor: almost all wire is copper.", source: "CRC Handbook of Chemistry and Physics" },
  { res: "tin", material: "Tin", makeup: [["Tin Sn", 99.5], ["Others", 0.5]], kgPerUnit: 1, density: 7287, facts: "Melts at only 232 °C. Rare in most of the world, so Bronze Age tin was traded thousands of kilometres. Below 13 °C it slowly crumbles to grey powder ('tin pest').", source: "CRC Handbook of Chemistry and Physics" },
  { res: "bronze", material: "Tin bronze", makeup: [["Copper Cu", 88], ["Tin Sn", 12]], kgPerUnit: 1, density: 8800, facts: "Copper with about 12% tin: much harder than either metal, and it melts lower than copper (about 950–1,000 °C), so it casts well. Tools, weapons and bells for two thousand years.", source: "Copper Development Association, Cast Copper Alloys (C90700 tin bronze)" },
  { res: "lead", material: "Lead", makeup: [["Lead Pb", 99], ["Silver, antimony and others", 1]], kgPerUnit: 1, density: 11340, facts: "Heavy and soft, melts at 327 °C: easy enough to smelt in a campfire, so it was among the first metals. Used for pipes, roofs, type and later batteries. Poisonous.", source: "CRC Handbook of Chemistry and Physics" },
  { res: "slag", material: "Smelting slag", makeup: [["Fayalite Fe2SiO4 and glass", 70], ["Lime and alumina", 20], ["Metal oxides", 10]], kgPerUnit: 1, density: 1800, minerals: ["quartz"], facts: "The glassy waste left when the rock in an ore melts away from the metal. Ancient smelting sites are marked by heaps of it. Crushed slag makes good road stone.", source: "Bachmann, The Identification of Slags from Archaeological Sites (1982)" },
];

export const MATERIAL = Object.fromEntries(MATERIALS.map((m) => [m.res, m])) as Record<ResourceId, Material>;
