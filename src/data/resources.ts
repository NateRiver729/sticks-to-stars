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
  { id: "ore", name: "Ore" },
  { id: "metal", name: "Metal" },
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
];

export const RESOURCE_NAME = Object.fromEntries(RESOURCES.map((r) => [r.id, r.name])) as Record<ResourceId, string>;

export const ERAS: Era[] = [
  { name: "Survival", yearsPerSecond: 0.5 },
  { name: "Settlement", yearsPerSecond: 2 },
  { name: "Metal", yearsPerSecond: 5 },
  { name: "Industry", yearsPerSecond: 10 },
  { name: "Petroleum", yearsPerSecond: 20 },
  { name: "Electric", yearsPerSecond: 40 },
  { name: "Information", yearsPerSecond: 80 },
  { name: "Orbital", yearsPerSecond: 100 },
  { name: "Interplanetary", yearsPerSecond: 200 },
];
