import type { Tech } from "./types";

// era: 0 Survival, 1 Settlement, 2 Metal, 3 Industry, 4 Petroleum,
//      5 Electric, 6 Information, 7 Orbital, 8 Interplanetary
export const TECHS: Tech[] = [
  { id: "fire", name: "Fire", era: 0, cost: { sticks: 15, stones: 5 }, description: "Unlocks the campfire." },
  { id: "stone_tools", name: "Stone tools", era: 0, cost: { sticks: 10, stones: 15, fiber: 5 }, description: "Hands gather x2. Woodcutters.", handMultiplier: 2 },
  { id: "language", name: "Language", era: 0, cost: { food: 15, sticks: 10 }, description: "Thinkers produce knowledge." },
  { id: "shelter", name: "Shelter", era: 0, requires: ["stone_tools"], cost: { wood: 15, fiber: 10 }, description: "Unlocks huts." },
  { id: "pottery", name: "Pottery", era: 1, requires: ["fire", "language"], cost: { knowledge: 12, wood: 10 }, description: "Clay diggers." },
  { id: "farming", name: "Farming", era: 1, requires: ["language"], cost: { knowledge: 20, food: 30 }, description: "Farmers grow far more food." },
  { id: "kilns", name: "Kilns", era: 1, requires: ["pottery"], cost: { knowledge: 30, clay: 30 }, description: "Brickmakers." },
  { id: "masonry", name: "Masonry", era: 1, requires: ["kilns"], cost: { knowledge: 40, bricks: 20 }, description: "Brick houses." },
  { id: "writing", name: "Writing", era: 1, requires: ["farming", "pottery"], cost: { knowledge: 60, clay: 20 }, description: "Scholars and libraries." },
  { id: "mining", name: "Mining", era: 2, requires: ["stone_tools"], cost: { knowledge: 50, wood: 40, stones: 60 }, description: "Miners dig ore." },
  { id: "smelting", name: "Smelting", era: 2, requires: ["mining", "kilns"], cost: { knowledge: 80, ore: 40 }, description: "Smelters turn ore into metal." },
  { id: "metal_tools", name: "Metal tools", era: 2, requires: ["smelting"], cost: { knowledge: 100, metal: 30 }, description: "Hands gather x4. All workers +25%.", handMultiplier: 4, workBoost: 0.25 },
  { id: "coal", name: "Coal", era: 3, requires: ["metal_tools"], cost: { knowledge: 180, metal: 40 }, description: "Coal miners. The air starts to change." },
  { id: "steel", name: "Steel", era: 3, requires: ["coal"], cost: { knowledge: 260, coal: 80, metal: 60 }, description: "Steelworkers." },
  { id: "industrial_building", name: "Industrial building", era: 3, requires: ["steel", "masonry"], cost: { knowledge: 300, steel: 50 }, description: "Apartment blocks." },
  { id: "oil_drilling", name: "Oil drilling", era: 4, requires: ["steel"], cost: { knowledge: 420, steel: 60 }, description: "Oil drillers." },
  { id: "refining", name: "Refining", era: 4, requires: ["oil_drilling"], cost: { knowledge: 520, oil: 100 }, description: "Refineries make fuel and plastic." },
  { id: "electricity", name: "Electricity", era: 5, requires: ["steel"], cost: { knowledge: 500, metal: 120, coal: 120 }, description: "All workers +50%.", workBoost: 0.5 },
  { id: "electronics", name: "Electronics", era: 6, requires: ["electricity", "refining"], cost: { knowledge: 900, plastic: 60 }, description: "Chip engineers." },
  { id: "computers", name: "Computers", era: 6, requires: ["electronics"], cost: { knowledge: 1400, chips: 30 }, description: "Researchers (4 knowledge/s each)." },
  { id: "rocketry", name: "Rocketry", era: 7, requires: ["computers"], cost: { knowledge: 2600, chips: 50, fuel: 150 }, description: "Rocket builders and satellites." },
  { id: "life_support", name: "Life support", era: 8, requires: ["rocketry"], cost: { knowledge: 5000, parts: 20 }, description: "Closed-loop air, water and food. Colony ships." },
];
