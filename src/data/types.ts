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

export interface GatherAction {
  id: string;
  label: string;
  give: Amounts;
  /** Tech needed before this shows up. */
  requires?: string;
}

export interface Job {
  id: string;
  name: string;
  requires?: string;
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
