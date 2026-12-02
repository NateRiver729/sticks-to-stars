import type { Building } from "./types";

export const BUILDINGS: Building[] = [
  { id: "leanto", name: "Lean-to", description: "Sleeps 1 more person.", cost: { sticks: 12, fiber: 6 }, housing: 1 },
  { id: "campfire", name: "Campfire", description: "Everyone works 10% faster. Max 1.", requires: "fire", cost: { sticks: 20, stones: 10 }, max: 1, workBoost: 0.1 },
  { id: "hut", name: "Hut", description: "Sleeps 2.", requires: "shelter", cost: { wood: 20, stones: 15, fiber: 10 }, housing: 2 },
  { id: "house", name: "Brick house", description: "Sleeps 4.", requires: "masonry", cost: { bricks: 30, wood: 15 }, housing: 4 },
  { id: "library", name: "Library", description: "+25% knowledge. Max 3.", requires: "writing", cost: { bricks: 60, knowledge: 40 }, max: 3, knowledgeBoost: 0.25 },
  { id: "apartment", name: "Apartment block", description: "Sleeps 12.", requires: "industrial_building", cost: { steel: 40, bricks: 80 }, housing: 12 },
  { id: "satellite", name: "Satellite", description: "+10% knowledge, cuts disaster risk. Launches into orbit.", requires: "rocketry", cost: { parts: 8, fuel: 40 }, knowledgeBoost: 0.1, satellite: true },
  { id: "colonyship", name: "Colony ship", description: "Carries 12 settlers to Mars. Ends v0.01.", requires: "life_support", cost: { parts: 40, fuel: 200, food: 150, steel: 120 }, max: 1, winsGame: true },
];
