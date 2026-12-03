import type { Job } from "./types";

// outputs are per worker per second of work. Field workers gather a load, then walk it home.
export const JOBS: Job[] = [
  { id: "gatherer", name: "Gatherer", verb: "Gather sticks, stones and fiber", surface: "earth", color: "#8fae5a", nodes: ["deadwood", "rock", "grass"], outputs: { sticks: 1, stones: 1, fiber: 1 } },
  { id: "forager", name: "Forager", verb: "Forage berries", surface: "earth", color: "#c4566b", nodes: ["berry"], outputs: { food: 1.6 } },
  { id: "hauler", name: "Hauler", verb: "Haul goods to storage", surface: "earth", color: "#b9a27a", hauls: true, outputs: {} },
  { id: "thinker", name: "Thinker", verb: "Think by the fire", surface: "earth", color: "#7f8fd1", requires: "language", stations: ["campfire", "camp"], outputs: { knowledge: 0.25 } },
  { id: "naturalist", name: "Naturalist", verb: "Study samples at the hut", surface: "earth", color: "#6fb58a", requires: "natural_history", stations: ["naturalist"], outputs: { knowledge: 0.12 } },
  { id: "woodcutter", name: "Woodcutter", verb: "Chop trees", surface: "earth", color: "#a8743f", requires: "stone_tools", nodes: ["tree"], outputs: { wood: 1.5 } },
  { id: "digger", name: "Clay digger", verb: "Dig clay", surface: "earth", color: "#c98a5a", requires: "pottery", nodes: ["clay"], outputs: { clay: 1.4 } },
  { id: "farmer", name: "Farmer", verb: "Farm a field", surface: "earth", color: "#d8c45a", requires: "farming", stations: ["farm"], outputs: { grain: 0.4, pulses: 0.25 } },
  { id: "quarrier", name: "Quarrier", verb: "Cut limestone from outcrops", surface: "earth", color: "#d8d1b8", requires: "lime_burning", nodes: ["rock"], rocks: ["limestone", "marble"], takes: "limestone", outputs: { limestone: 1 } },
  { id: "limeburner", name: "Lime burner", verb: "Burn lime at the lime kiln", surface: "earth", color: "#e8e4d8", requires: "lime_burning", stations: ["limekiln"], outputs: { lime: 0.28, cement: 0.3 },
    // CaCO3 -> CaO + CO2 loses 44% of the mass; Portland clinker is about 3 parts limestone to 1 of clay
    recipes: [
      { id: "lime", name: "Quicklime", inputs: { limestone: 0.5, wood: 0.4 }, outputs: { lime: 0.28 }, fuel: "wood", minTemp: 800, process: ["lime_burning"] },
      { id: "cement", name: "Portland cement", requires: "concrete", inputs: { limestone: 0.45, clay: 0.15, coal: 0.12 }, outputs: { cement: 0.3 }, fuel: "charcoal", minTemp: 1000, process: ["clinkering"] },
    ] },
  { id: "builder", name: "Builder", verb: "Mend worn buildings and bridges", surface: "earth", color: "#c9a56a", requires: "masonry", repairs: true, outputs: { knowledge: 0.01 } },
  { id: "herder", name: "Herder", verb: "Tend cattle on the pasture", surface: "earth", color: "#9c7b54", requires: "animal_husbandry", stations: ["pasture"], outputs: { milk: 0.05 } },
  { id: "brickmaker", name: "Brickmaker", verb: "Fire bricks at a kiln", surface: "earth", color: "#b5523c", requires: "kilns", stations: ["kiln"], inputs: { clay: 0.4, wood: 0.1 }, outputs: { bricks: 0.35 } },
  { id: "scholar", name: "Scholar", verb: "Study at the library", surface: "earth", color: "#5e7fd6", requires: "writing", stations: ["library"], outputs: { knowledge: 0.8 } },
  { id: "miner", name: "Miner", verb: "Mine ore", surface: "earth", color: "#8a8f99", requires: "mining", nodes: ["ore", "coppervein", "galena", "tinlode"], outputs: { ore: 1, copperore: 1, leadore: 1, tinore: 0.8 } },
  { id: "shaftminer", name: "Shaft miner", verb: "Sink the shaft and work the deep ore", surface: "earth", color: "#6d7380", requires: "shaft_mining", stations: ["mineshaft"], inputs: { wood: 0.02 }, outputs: { ore: 0.9, copperore: 0.9, leadore: 0.9, tinore: 0.7, coal: 0.9 } },
  { id: "prospector", name: "Prospector", verb: "Search the land for buried ore", surface: "earth", color: "#c9a14a", requires: "prospecting", prospects: true, outputs: { knowledge: 0.03 } },
  { id: "panner", name: "Panner", verb: "Pan river gravel for tin", surface: "earth", color: "#7fb0c4", requires: "panning", nodes: ["placer"], outputs: { tinore: 0.35 } },
  { id: "collier", name: "Charcoal burner", verb: "Burn charcoal in a clamp", surface: "earth", color: "#3a3330", requires: "charcoal_burning", stations: ["clamp"], inputs: { wood: 0.8 }, outputs: { charcoal: 0.18 }, pollution: 0.004 },
  { id: "smelter", name: "Smelter", verb: "Smelt metal at a furnace", surface: "earth", color: "#e0743a", requires: "smelting", stations: ["furnace"], outputs: { lead: 0.14, copper: 0.077, tin: 0.144, bronze: 0.25, metal: 0.216, slag: 0.45 }, pollution: 0.01,
    // per worker per game minute, at the ore grade each recipe is balanced for (REF_GRADE): richer ore gives more metal
    recipes: [
      { id: "lead", name: "Lead", inputs: { leadore: 0.5, wood: 0.15 }, outputs: { lead: 0.135, slag: 0.3 }, fuel: "wood", minTemp: 800, ore: "leadore", process: ["lead_roasting", "lead_reduction"] },
      { id: "copper", name: "Copper", inputs: { copperore: 0.6, charcoal: 0.1 }, outputs: { copper: 0.077, slag: 0.45 }, fuel: "charcoal", minTemp: 1100, ore: "copperore", process: ["copper_smelting"] },
      { id: "tin", name: "Tin", inputs: { tinore: 0.4, charcoal: 0.08 }, outputs: { tin: 0.144, slag: 0.22 }, fuel: "charcoal", minTemp: 1000, ore: "tinore", process: ["tin_smelting"] },
      { id: "bronze", name: "Bronze", requires: "bronze_working", inputs: { copper: 0.22, tin: 0.03, charcoal: 0.03 }, outputs: { bronze: 0.25 }, fuel: "charcoal", minTemp: 1050 },
      { id: "iron", name: "Bloomery iron", requires: "iron_smelting", inputs: { ore: 0.8, charcoal: 0.2 }, outputs: { metal: 0.216, slag: 0.5 }, fuel: "charcoal", minTemp: 1200, ore: "ore", process: ["bloomery", "charcoal"] },
    ] },
  { id: "coalminer", name: "Coal miner", verb: "Mine coal", surface: "earth", color: "#4a4d55", requires: "coal", nodes: ["coal"], outputs: { coal: 1 }, pollution: 0.03 },
  { id: "steelworker", name: "Steelworker", verb: "Make steel at the mill", surface: "earth", color: "#9aa6b8", requires: "steel", stations: ["steelmill"], inputs: { metal: 0.2, coal: 0.3 }, outputs: { steel: 0.22 }, pollution: 0.05 },
  { id: "driller", name: "Oil driller", verb: "Pump oil", surface: "earth", color: "#3d3a46", requires: "oil_drilling", nodes: ["oil"], outputs: { oil: 1.8 }, pollution: 0.04 },
  { id: "refiner", name: "Refinery operator", verb: "Run the refinery", surface: "earth", color: "#d1a03a", requires: "refining", stations: ["refinery"], inputs: { oil: 0.5 }, outputs: { fuel: 0.4, plastic: 0.3 }, pollution: 0.08 },
  { id: "engineer", name: "Chip engineer", verb: "Make chips at the fab", surface: "earth", color: "#5ac4b5", requires: "electronics", stations: ["chipfab"], inputs: { copper: 0.1, plastic: 0.15 }, outputs: { chips: 0.15 } },
  { id: "researcher", name: "Researcher", verb: "Research at the lab", surface: "earth", color: "#e8e8f0", requires: "computers", stations: ["lab"], outputs: { knowledge: 3.5 } },
  { id: "rocketeer", name: "Rocket builder", verb: "Build rocket parts at the pad", surface: "earth", color: "#e9a23b", requires: "rocketry", stations: ["launchpad"], inputs: { steel: 0.15, fuel: 0.3, chips: 0.08 }, outputs: { parts: 0.1 } },
  // Moon
  { id: "moonhauler", name: "Lunar hauler", verb: "Haul goods to the depot", surface: "moon", color: "#b9a27a", requires: "lunar_landing", hauls: true, outputs: {} },
  { id: "regolithminer", name: "Regolith miner", verb: "Scoop regolith", surface: "moon", color: "#c9c9cf", requires: "lunar_landing", nodes: ["regolith"], outputs: { regolith: 1.4 } },
  { id: "moonminer", name: "Lunar miner", verb: "Mine ilmenite", surface: "moon", color: "#8a8f99", requires: "lunar_landing", nodes: ["ilmenite"], outputs: { ore: 0.8 } },
  { id: "iceminer", name: "Ice miner", verb: "Cut shadowed ice", surface: "moon", color: "#9fd3e8", requires: "ice_mining", nodes: ["ice"], outputs: { ice: 1.6 } },
  { id: "o2tech", name: "Oxygen technician", verb: "Bake oxygen from regolith", surface: "moon", color: "#7cc9d8", requires: "regolith_processing", stations: ["o2plant"], inputs: { regolith: 0.3 }, outputs: { oxygen: 0.4 } },
  { id: "watertech", name: "Water technician", verb: "Melt ice into water", surface: "moon", color: "#5a9de0", requires: "ice_mining", stations: ["waterplant"], inputs: { ice: 0.3 }, outputs: { water: 0.4 } },
  { id: "he3miner", name: "Helium-3 harvester", verb: "Harvest helium-3", surface: "moon", color: "#d9b8ff", requires: "helium3", nodes: ["helium3"], outputs: { helium3: 0.6 } },
  { id: "lunarscientist", name: "Lunar scientist", verb: "Do science at the base", surface: "moon", color: "#e8e8f0", requires: "lunar_landing", stations: ["lander", "moonlab"], outputs: { knowledge: 3 } },
];
