import type { NodeKind } from "./types";

export const NODE_KINDS: NodeKind[] = [
  { id: "deadwood", name: "Fallen branches", gives: "sticks", amount: 40, regrow: 0.05 },
  { id: "rock", name: "Loose rocks", gives: "stones", amount: 80 },
  { id: "grass", name: "Tall grass", gives: "fiber", amount: 30, regrow: 0.06 },
  { id: "berry", name: "Berry bush", gives: "food", amount: 30, regrow: 0.08 },
  { id: "tree", name: "Tree", gives: "wood", requires: "stone_tools", amount: 60, regrow: 0.02 },
  { id: "clay", name: "Clay bank", gives: "clay", requires: "pottery", amount: 300 },
  { id: "ore", name: "Ore outcrop", gives: "ore", requires: "mining", amount: 600 },
  { id: "coal", name: "Coal seam", gives: "coal", requires: "coal", revealedBy: "coal", amount: 1500 },
  { id: "oil", name: "Oil seep", gives: "oil", requires: "oil_drilling", revealedBy: "oil_drilling", amount: 4000 },
];

export const NODE_KIND = Object.fromEntries(NODE_KINDS.map((n) => [n.id, n])) as Record<NodeKind["id"], NodeKind>;
