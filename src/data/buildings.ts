import type { Building } from "./types";

export const BUILDINGS: Building[] = [
  { id: "camp", name: "Camp", description: "Where it all started. Workers bring everything here.", cost: {}, size: 2, storage: true, max: 0, capacity: 99 },
  { id: "leanto", name: "Lean-to", description: "Sleeps 1 more person.", cost: { sticks: 12, fiber: 6 }, size: 1, housing: 1 },
  { id: "campfire", name: "Campfire", description: "Everyone works 10% faster. Thinkers sit here. Max 1.", requires: "fire", cost: { sticks: 20, stones: 10 }, size: 1, max: 1, workBoost: 0.1, capacity: 6 },
  { id: "hut", name: "Hut", description: "Sleeps 2.", requires: "shelter", cost: { wood: 20, stones: 15, fiber: 10 }, size: 1, housing: 2 },
  { id: "farm", name: "Farm field", description: "Up to 3 farmers work it.", requires: "farming", cost: { wood: 15, stones: 10 }, size: 2, capacity: 3 },
  { id: "kiln", name: "Kiln", description: "Up to 3 brickmakers.", requires: "kilns", cost: { clay: 20, stones: 20 }, size: 1, capacity: 3 },
  { id: "house", name: "Brick house", description: "Sleeps 4.", requires: "masonry", cost: { bricks: 30, wood: 15 }, size: 1, housing: 4 },
  { id: "library", name: "Library", description: "+25% knowledge. Up to 4 scholars. Max 3.", requires: "writing", cost: { bricks: 60, knowledge: 40 }, size: 2, max: 3, knowledgeBoost: 0.25, capacity: 4 },
  { id: "furnace", name: "Furnace", description: "Up to 3 smelters.", requires: "smelting", cost: { bricks: 20, stones: 30 }, size: 1, capacity: 3 },
  { id: "warehouse", name: "Storehouse", description: "Workers can drop loads here too.", requires: "masonry", cost: { bricks: 25, wood: 25 }, size: 2, storage: true },
  { id: "steelmill", name: "Steel mill", description: "Up to 6 steelworkers.", requires: "steel", cost: { bricks: 60, metal: 40 }, size: 2, capacity: 6 },
  { id: "apartment", name: "Apartment block", description: "Sleeps 12.", requires: "industrial_building", cost: { steel: 40, bricks: 80 }, size: 2, housing: 12 },
  { id: "refinery", name: "Refinery", description: "Up to 4 operators.", requires: "refining", cost: { steel: 60, bricks: 40 }, size: 2, capacity: 4 },
  { id: "chipfab", name: "Chip fab", description: "Up to 4 engineers.", requires: "electronics", cost: { steel: 60, plastic: 40 }, size: 2, capacity: 4 },
  { id: "lab", name: "Research lab", description: "Up to 6 researchers.", requires: "computers", cost: { steel: 50, chips: 20 }, size: 2, capacity: 6 },
  { id: "launchpad", name: "Launch pad", description: "Up to 6 rocket builders. Launches satellites and ships.", requires: "rocketry", cost: { steel: 120, bricks: 60 }, size: 3, max: 1, capacity: 6 },
  { id: "satellite", name: "Satellite", description: "+10% knowledge, cuts disaster risk. Launches from the pad.", requires: "rocketry", needsBuilding: "launchpad", cost: { parts: 8, fuel: 40 }, size: 0, knowledgeBoost: 0.1, satellite: true },
  { id: "colonyship", name: "Colony ship", description: "Carries 12 settlers to Mars. Ends v0.02.", requires: "life_support", needsBuilding: "launchpad", cost: { parts: 40, fuel: 200, food: 150, steel: 120 }, size: 0, max: 1, winsGame: true },
];

export const BUILDING = Object.fromEntries(BUILDINGS.map((b) => [b.id, b])) as Record<string, Building>;
