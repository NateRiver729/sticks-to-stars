import type { GatherAction, Job } from "./types";

export const GATHER: GatherAction[] = [
  { id: "sticks", label: "Pick up sticks", give: { sticks: 1 } },
  { id: "stones", label: "Pick up stones", give: { stones: 1 } },
  { id: "fiber", label: "Pull fiber", give: { fiber: 1 } },
  { id: "food", label: "Forage berries", give: { food: 1 } },
  { id: "wood", label: "Chop wood", give: { wood: 1 }, requires: "stone_tools" },
  { id: "clay", label: "Dig clay", give: { clay: 1 }, requires: "pottery" },
  { id: "ore", label: "Mine ore", give: { ore: 1 }, requires: "mining" },
  { id: "think", label: "Think", give: { knowledge: 1 }, requires: "language" },
];

export const JOBS: Job[] = [
  { id: "gatherer", name: "Gatherer", outputs: { sticks: 0.5, stones: 0.4, fiber: 0.3 } },
  { id: "forager", name: "Forager", outputs: { food: 0.6 } },
  { id: "thinker", name: "Thinker", requires: "language", outputs: { knowledge: 0.3 } },
  { id: "woodcutter", name: "Woodcutter", requires: "stone_tools", outputs: { wood: 0.5 } },
  { id: "digger", name: "Clay digger", requires: "pottery", outputs: { clay: 0.5 } },
  { id: "farmer", name: "Farmer", requires: "farming", outputs: { food: 1.6 } },
  { id: "brickmaker", name: "Brickmaker", requires: "kilns", inputs: { clay: 0.5, wood: 0.2 }, outputs: { bricks: 0.4 } },
  { id: "scholar", name: "Scholar", requires: "writing", outputs: { knowledge: 1 } },
  { id: "miner", name: "Miner", requires: "mining", outputs: { ore: 0.5 } },
  { id: "smelter", name: "Smelter", requires: "smelting", inputs: { ore: 0.4, wood: 0.3 }, outputs: { metal: 0.3 }, pollution: 0.01 },
  { id: "coalminer", name: "Coal miner", requires: "coal", outputs: { coal: 0.5 }, pollution: 0.03 },
  { id: "steelworker", name: "Steelworker", requires: "steel", inputs: { metal: 0.3, coal: 0.3 }, outputs: { steel: 0.25 }, pollution: 0.05 },
  { id: "driller", name: "Oil driller", requires: "oil_drilling", outputs: { oil: 0.6 }, pollution: 0.04 },
  { id: "refiner", name: "Refinery operator", requires: "refining", inputs: { oil: 0.5 }, outputs: { fuel: 0.35, plastic: 0.2 }, pollution: 0.08 },
  { id: "engineer", name: "Chip engineer", requires: "electronics", inputs: { metal: 0.2, plastic: 0.2 }, outputs: { chips: 0.12 } },
  { id: "researcher", name: "Researcher", requires: "computers", outputs: { knowledge: 4 } },
  { id: "rocketeer", name: "Rocket builder", requires: "rocketry", inputs: { steel: 0.3, fuel: 0.4, chips: 0.1 }, outputs: { parts: 0.12 } },
];
