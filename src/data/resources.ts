import type { Era, Resource, ResourceId } from "./types";

export const RESOURCES: Resource[] = [
  { id: "sticks", name: "Sticks" },
  { id: "stones", name: "Stones" },
  { id: "fiber", name: "Fiber" },
  { id: "food", name: "Food" },
  { id: "knowledge", name: "Knowledge" },
  { id: "wood", name: "Wood" },
  { id: "clay", name: "Clay" },
  { id: "bricks", name: "Bricks" },
  { id: "ore", name: "Iron ore" },
  { id: "metal", name: "Iron" },
  { id: "coal", name: "Coal" },
  { id: "steel", name: "Steel" },
  { id: "oil", name: "Crude oil" },
  { id: "fuel", name: "Fuel" },
  { id: "plastic", name: "Plastic" },
  { id: "chips", name: "Chips" },
  { id: "parts", name: "Rocket parts" },
  { id: "regolith", name: "Regolith" },
  { id: "ice", name: "Lunar ice" },
  { id: "oxygen", name: "Oxygen" },
  { id: "water", name: "Water" },
  { id: "helium3", name: "Helium-3" },
  { id: "copperore", name: "Copper ore" },
  { id: "tinore", name: "Tin ore" },
  { id: "leadore", name: "Lead ore" },
  { id: "charcoal", name: "Charcoal" },
  { id: "copper", name: "Copper" },
  { id: "tin", name: "Tin" },
  { id: "bronze", name: "Bronze" },
  { id: "lead", name: "Lead" },
  { id: "slag", name: "Slag" },
];

export const RESOURCE_NAME = Object.fromEntries(RESOURCES.map((r) => [r.id, r.name])) as Record<ResourceId, string>;

export const ERAS: Era[] = [
  { name: "Survival" },
  { name: "Settlement" },
  { name: "Metal" },
  { name: "Industry" },
  { name: "Petroleum" },
  { name: "Electric" },
  { name: "Information" },
  { name: "Orbital" },
  { name: "Interplanetary" },
];
