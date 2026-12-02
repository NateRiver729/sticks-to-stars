import type { Job } from "./types";

// outputs are per worker per second of work. Field workers gather a load, then walk it home.
export const JOBS: Job[] = [
  { id: "gatherer", name: "Gatherer", color: "#8fae5a", nodes: ["deadwood", "rock", "grass"], outputs: { sticks: 1, stones: 1, fiber: 1 } },
  { id: "forager", name: "Forager", color: "#c4566b", nodes: ["berry"], outputs: { food: 1.2 } },
  { id: "thinker", name: "Thinker", color: "#7f8fd1", requires: "language", stations: ["campfire", "camp"], outputs: { knowledge: 0.3 } },
  { id: "woodcutter", name: "Woodcutter", color: "#a8743f", requires: "stone_tools", nodes: ["tree"], outputs: { wood: 1 } },
  { id: "digger", name: "Clay digger", color: "#c98a5a", requires: "pottery", nodes: ["clay"], outputs: { clay: 1 } },
  { id: "farmer", name: "Farmer", color: "#d8c45a", requires: "farming", stations: ["farm"], outputs: { food: 1.6 } },
  { id: "brickmaker", name: "Brickmaker", color: "#b5523c", requires: "kilns", stations: ["kiln"], inputs: { clay: 0.5, wood: 0.2 }, outputs: { bricks: 0.4 } },
  { id: "scholar", name: "Scholar", color: "#5e7fd6", requires: "writing", stations: ["library"], outputs: { knowledge: 1 } },
  { id: "miner", name: "Miner", color: "#8a8f99", requires: "mining", nodes: ["ore"], outputs: { ore: 1 } },
  { id: "smelter", name: "Smelter", color: "#e0743a", requires: "smelting", stations: ["furnace"], inputs: { ore: 0.5, wood: 0.3 }, outputs: { metal: 0.4 }, pollution: 0.01 },
  { id: "coalminer", name: "Coal miner", color: "#4a4d55", requires: "coal", nodes: ["coal"], outputs: { coal: 1 }, pollution: 0.03 },
  { id: "steelworker", name: "Steelworker", color: "#9aa6b8", requires: "steel", stations: ["steelmill"], inputs: { metal: 0.2, coal: 0.3 }, outputs: { steel: 0.25 }, pollution: 0.05 },
  { id: "driller", name: "Oil driller", color: "#3d3a46", requires: "oil_drilling", nodes: ["oil"], outputs: { oil: 1.2 }, pollution: 0.04 },
  { id: "refiner", name: "Refinery operator", color: "#d1a03a", requires: "refining", stations: ["refinery"], inputs: { oil: 0.5 }, outputs: { fuel: 0.35, plastic: 0.2 }, pollution: 0.08 },
  { id: "engineer", name: "Chip engineer", color: "#5ac4b5", requires: "electronics", stations: ["chipfab"], inputs: { metal: 0.1, plastic: 0.2 }, outputs: { chips: 0.12 } },
  { id: "researcher", name: "Researcher", color: "#e8e8f0", requires: "computers", stations: ["lab"], outputs: { knowledge: 4 } },
  { id: "rocketeer", name: "Rocket builder", color: "#e9a23b", requires: "rocketry", stations: ["launchpad"], inputs: { steel: 0.15, fuel: 0.3, chips: 0.08 }, outputs: { parts: 0.12 } },
];
