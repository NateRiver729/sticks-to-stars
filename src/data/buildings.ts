import type { Building } from "./types";

export const BUILDINGS: Building[] = [
  { id: "camp", name: "Camp", description: "Where it all started. Workers bring everything here. Holds 300 of each thing.", surface: "earth", cost: {}, size: 2, storage: true, store: 300, max: 0, capacity: 99 },
  { id: "stockpile", name: "Stockpile", description: "A marked patch of ground. Holds 150 more of each thing.", surface: "earth", cost: { sticks: 30, stones: 20 }, size: 1, storage: true, store: 150 },
  { id: "leanto", name: "Lean-to", description: "Sleeps 1 more person.", surface: "earth", cost: { sticks: 15, fiber: 8 }, size: 1, housing: 1 },
  { id: "campfire", name: "Campfire", description: "Everyone works 10% faster. Thinkers sit here. Max 1.", surface: "earth", requires: "fire", cost: { sticks: 25, stones: 12 }, size: 1, max: 1, workBoost: 0.1, capacity: 6 },
  { id: "hut", name: "Hut", description: "Sleeps 2.", surface: "earth", requires: "shelter", cost: { wood: 25, stones: 20, fiber: 12 }, size: 1, housing: 2 },
  { id: "naturalist", name: "Naturalist's hut", description: "Up to 2 naturalists study the samples your workers bring back. Each one identified unlocks its encyclopedia page.", surface: "earth", requires: "natural_history", cost: { sticks: 20, stones: 15, fiber: 10 }, size: 1, capacity: 2 },
  { id: "rootcellar", name: "Root cellar", description: "A cool pit lined with stone. Food spoils half as fast. Max 1.", surface: "earth", requires: "root_cellars", cost: { wood: 20, stones: 30 }, size: 1, max: 1 },
  { id: "farm", name: "Farm field", description: "Four hectares. Farmers till and sow it when the weather allows, weed it while it grows and reap it when it ripens. The soil comes from the rock underneath. Up to 3 farmers.", surface: "earth", requires: "farming", cost: { wood: 20, stones: 12 }, size: 2, capacity: 3 },
  { id: "pasture", name: "Pasture", description: "Ten head of cattle on fenced grass. A herder brings in milk, less in winter. Their dung feeds fields within 12 tiles. Up to 2 herders.", surface: "earth", requires: "animal_husbandry", cost: { wood: 40, fiber: 30, food: 80 }, size: 3, capacity: 2 },
  { id: "well", name: "Well", description: "A shaft dug to the water table and lined with stone. Clean water for 30 to 300 people, depending on the rock below.", surface: "earth", requires: "wells", cost: { stones: 30, wood: 10 }, size: 1 },
  { id: "limekiln", name: "Lime kiln", description: "A stone kiln where limestone is burned to quicklime for mortar, and later clinker for cement. Up to 2 lime burners.", surface: "earth", requires: "lime_burning", cost: { stones: 50, clay: 20 }, size: 1, capacity: 2 },
  { id: "granary", name: "Granary", description: "A raised, dry store safe from damp and mice. Grain and peas keep three times longer.", surface: "earth", requires: "farming", cost: { wood: 40, stones: 30 }, size: 2, max: 1 },
  { id: "kiln", name: "Kiln", description: "Up to 3 brickmakers.", surface: "earth", requires: "kilns", cost: { clay: 25, stones: 25 }, size: 1, capacity: 3 },
  { id: "house", name: "Brick house", description: "Sleeps 4.", surface: "earth", requires: "masonry", cost: { bricks: 35, wood: 20 }, size: 1, housing: 4 },
  { id: "library", name: "Library", description: "+25% knowledge. Up to 4 scholars. Max 3.", surface: "earth", requires: "writing", cost: { bricks: 70, knowledge: 50 }, size: 2, max: 3, knowledgeBoost: 0.25, capacity: 4 },
  { id: "clamp", name: "Charcoal clamp", description: "A mound of stacked wood covered in turf and earth, burned slowly with little air. About a fifth of the wood's mass comes out as charcoal. Up to 2 charcoal burners.", surface: "earth", requires: "charcoal_burning", cost: { sticks: 20, stones: 15, clay: 10 }, size: 1, capacity: 2 },
  { id: "furnace", name: "Furnace", description: "A clay-lined shaft furnace. Up to 3 smelters. It makes whatever is needed most, or the one thing you choose. Wood gets it to about 850 °C, charcoal to 1,150 °C, and bellows add 150 °C more.", surface: "earth", requires: "smelting", cost: { bricks: 25, stones: 35 }, size: 1, capacity: 3 },
  { id: "warehouse", name: "Storehouse", description: "Holds 500 more of each thing. Workers and haulers drop loads here too.", surface: "earth", requires: "masonry", cost: { bricks: 30, wood: 30 }, size: 2, storage: true, store: 500 },
  { id: "steelmill", name: "Steel mill", description: "Up to 6 steelworkers.", surface: "earth", requires: "steel", cost: { bricks: 70, metal: 50 }, size: 2, capacity: 6 },
  { id: "apartment", name: "Apartment block", description: "Sleeps 12.", surface: "earth", requires: "industrial_building", cost: { steel: 50, bricks: 90 }, size: 2, housing: 12 },
  { id: "refinery", name: "Refinery", description: "Up to 4 operators.", surface: "earth", requires: "refining", cost: { steel: 70, bricks: 50 }, size: 2, capacity: 4 },
  { id: "chipfab", name: "Chip fab", description: "Up to 4 engineers.", surface: "earth", requires: "electronics", cost: { steel: 70, plastic: 50 }, size: 2, capacity: 4 },
  { id: "lab", name: "Research lab", description: "Up to 6 researchers.", surface: "earth", requires: "computers", cost: { steel: 60, chips: 25 }, size: 2, capacity: 6 },
  { id: "launchpad", name: "Launch pad", description: "Up to 6 rocket builders. Every mission launches from here.", surface: "earth", requires: "rocketry", cost: { steel: 140, bricks: 70 }, size: 3, max: 1, capacity: 6 },
  { id: "satellite", name: "Satellite", description: "+10% knowledge, cuts disaster risk. Launches from the pad.", surface: "earth", requires: "rocketry", needsBuilding: "launchpad", cost: { parts: 8, fuel: 40 }, size: 0, knowledgeBoost: 0.1, satellite: true },
  // Moon
  { id: "lander", name: "Lunar lander", description: "Your first base on the Moon. Holds 300 of each thing, 3 bunks, room for 2 scientists.", surface: "moon", cost: {}, size: 2, storage: true, store: 300, max: 0, housing: 3, capacity: 2 },
  { id: "moonwarehouse", name: "Supply depot", description: "A buried store on the Moon. Holds 400 more of each thing.", surface: "moon", requires: "lunar_landing", cost: { steel: 30, regolith: 40 }, size: 2, storage: true, store: 400 },
  { id: "habitat", name: "Habitat dome", description: "Pressurised dome. Sleeps 3.", surface: "moon", requires: "lunar_landing", cost: { steel: 40, regolith: 40 }, size: 2, housing: 3 },
  { id: "o2plant", name: "Oxygen plant", description: "Bakes oxygen out of regolith. Up to 3 technicians.", surface: "moon", requires: "regolith_processing", cost: { steel: 40, regolith: 50 }, size: 2, capacity: 3 },
  { id: "waterplant", name: "Ice melter", description: "Turns lunar ice into water. Up to 3 technicians.", surface: "moon", requires: "ice_mining", cost: { steel: 35, regolith: 30 }, size: 1, capacity: 3 },
  { id: "moonlab", name: "Lunar observatory", description: "+15% knowledge. Up to 4 scientists.", surface: "moon", requires: "lunar_landing", cost: { steel: 60, chips: 30, regolith: 60 }, size: 2, max: 2, knowledgeBoost: 0.15, capacity: 4 },
  { id: "solarfarm", name: "Solar array", description: "Two weeks of sunlight a month. Moon workers +20%.", surface: "moon", requires: "regolith_processing", cost: { steel: 30, chips: 15 }, size: 2, workBoost: 0.2 },
];

export const BUILDING = Object.fromEntries(BUILDINGS.map((b) => [b.id, b])) as Record<string, Building>;
