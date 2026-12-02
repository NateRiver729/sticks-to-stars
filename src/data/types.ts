// Shapes for all game content. Content lives in plain data files next to this one,
// so the tech tree and production chains can grow without touching the engine.

export type ResourceId =
  | "sticks" | "stones" | "fiber" | "food" | "knowledge" | "wood" | "clay" | "bricks"
  | "ore" | "metal" | "coal" | "steel" | "oil" | "fuel" | "plastic" | "chips" | "parts";

export type Amounts = Partial<Record<ResourceId, number>>;

export interface Resource {
  id: ResourceId;
  name: string;
}

export interface Era {
  name: string;
  /** Game years that pass per real second while this is your most advanced era. */
  yearsPerSecond: number;
}

export type NodeType = "deadwood" | "rock" | "grass" | "berry" | "tree" | "clay" | "ore" | "coal" | "oil";

export interface NodeKind {
  id: NodeType;
  name: string;
  /** What one harvest gives. */
  gives: ResourceId;
  /** Tech needed to harvest it. */
  requires?: string;
  /** Hidden on the map until this tech is known. */
  revealedBy?: string;
  /** Starting amount. */
  amount: number;
  /** Amount regained per second (0 = finite). */
  regrow?: number;
}

export interface Job {
  id: string;
  name: string;
  requires?: string;
  /** Field jobs walk to these map nodes and carry loads home. */
  nodes?: NodeType[];
  /** Station jobs work inside one of these buildings. */
  stations?: string[];
  /** Shirt color for workers with this job. */
  color: string;
  /** Consumed per worker per second. */
  inputs?: Amounts;
  /** Produced per worker per second. */
  outputs: Amounts;
  /** Earth damage per worker. */
  pollution?: number;
}

export interface Building {
  id: string;
  name: string;
  description: string;
  requires?: string;
  cost: Amounts;
  /** Tiles per side on the map. 0 = not placed (launched from a pad instead). */
  size: number;
  /** How many workers can work inside at once. */
  capacity?: number;
  /** Workers drop loads here. */
  storage?: boolean;
  /** Needs this building to exist (launches). */
  needsBuilding?: string;
  max?: number;
  housing?: number;
  workBoost?: number;
  knowledgeBoost?: number;
  satellite?: boolean;
  /** Building this ends the current version of the game. */
  winsGame?: boolean;
}

export interface Tech {
  id: string;
  name: string;
  /** Index into ERAS. */
  era: number;
  requires?: string[];
  cost: Amounts;
  description: string;
  /** Multiplier for gathering by hand (highest one owned wins). */
  handMultiplier?: number;
  /** Added to every worker's speed. */
  workBoost?: number;
}
