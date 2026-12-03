// The economy: stockpile, levels, techs, time and Earth's health.
// Production happens in the world (people walking and working); this file has no DOM.
import { BUILDINGS } from "../data/buildings";
import { ERAS, RESOURCES } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Amounts, ResourceId } from "../data/types";

export const FOOD_PER_PERSON = 0.12;
export const EARTH_RECOVERY = 0.02;
export const POLLUTION_DAMAGE = 0.025;
/** oxygen and water each Moon worker uses per second */
export const MOON_AIR = 0.015;

export type LogKind = "" | "hi" | "good" | "bad";
export interface LogEntry { m: string; c: LogKind }

export interface ActiveMission {
  uid: number;
  id: string;
  /** seconds since launch */
  t: number;
  /** names of the crew on board */
  crew: string[];
  /** starting angle for the drawing of the flight */
  seed: number;
  /** the spacecraft, part ids top to bottom */
  craft?: string[];
  /** real seconds this flight takes */
  duration?: number;
}

export interface GameState {
  r: Record<ResourceId, number>;
  /** building id -> how many exist */
  builds: Record<string, number>;
  /** tech id -> year discovered */
  techs: Record<string, number>;
  xp: number;
  level: number;
  year: number;
  health: number;
  /** seconds played (simulated) */
  t: number;
  log: LogEntry[];
  won: boolean;
  seen: Record<string, number>;
  missions: ActiveMission[];
  /** mission id -> times completed */
  flown: Record<string, number>;
  nextMission: number;
}

export function freshState(): GameState {
  const r = Object.fromEntries(RESOURCES.map((x) => [x.id, 0])) as Record<ResourceId, number>;
  r.food = 30;
  return { r, builds: { camp: 1 }, techs: {}, xp: 0, level: 1, year: 0, health: 100, t: 0, log: [], won: false, seen: {}, missions: [], flown: {}, nextMission: 1 };
}

export function migrate(saved: Partial<GameState>): GameState {
  const s = Object.assign(freshState(), saved);
  for (const res of RESOURCES) if (s.r[res.id] == null) s.r[res.id] = 0;
  return s;
}

export const xpNeed = (level: number) => Math.round(20 * Math.pow(level, 1.75));

const DISASTERS = [
  "An asteroid strikes the ocean.",
  "A supervolcano erupts.",
  "A solar storm scorches the grid.",
  "Crops fail across a continent.",
];

export class Game {
  s: GameState;
  onStructureChange: () => void = () => {};
  onLog: () => void = () => {};
  onLevel: () => void = () => {};

  constructor(state?: GameState, public random: () => number = Math.random) {
    this.s = state ?? freshState();
    if (!this.s.log.length) this.log("One person, alone on Earth with nothing. Click a branch, rock, tuft of grass or berry bush and they will go and gather it.", "hi");
  }

  has = (id?: string) => !id || id in this.s.techs;
  /** one person per level, wherever they are */
  get workers() { return this.s.level; }
  get population() { return this.s.level; }
  get housing() { return 1 + BUILDINGS.reduce((a, b) => a + (b.housing ?? 0) * (this.s.builds[b.id] ?? 0), 0); }
  get era() { return TECHS.reduce((m, t) => (this.has(t.id) ? Math.max(m, t.era) : m), 0); }
  get handMultiplier() { return TECHS.reduce((m, t) => (this.has(t.id) && t.handMultiplier ? Math.max(m, t.handMultiplier) : m), 1); }
  get workMultiplier() {
    let m = 1;
    for (const t of TECHS) if (this.has(t.id) && t.workBoost) m += t.workBoost;
    for (const b of BUILDINGS) if (b.workBoost) m += b.workBoost * (this.s.builds[b.id] ?? 0);
    return m;
  }
  /** Extra speed for one job from techs like Irrigation (farmers). */
  private boosts: { n: number; m: Record<string, number> } = { n: -1, m: {} };
  /** goes up whenever a tech is learned, so cached bonuses know to refresh */
  techVersion = 0;
  jobMultiplier(jobId: string) {
    const n = this.techVersion;
    if (this.boosts.n !== n) {
      const m: Record<string, number> = {};
      for (const t of TECHS) if (t.jobBoost && this.has(t.id)) for (const [j, v] of Object.entries(t.jobBoost)) m[j] = (m[j] ?? 1) + v;
      this.boosts = { n, m };
    }
    return this.boosts.m[jobId] ?? 1;
  }
  get knowledgeMultiplier() {
    let m = 1;
    for (const b of BUILDINGS) if (b.knowledgeBoost) m += b.knowledgeBoost * (this.s.builds[b.id] ?? 0);
    return m;
  }
  /** Hunger and crowding slow everyone down. */
  get efficiency() {
    const p = this.population, h = this.housing;
    return (p > h ? h / p : 1) * (this.s.r.food > 0 ? 1 : 0.6);
  }
  /** On the Moon you also need air and water. */
  get moonEfficiency() {
    return this.efficiency * (this.s.r.oxygen > 0 && this.s.r.water > 0 ? 1 : 0.5);
  }
  get foodFactor() { return 0.5 + 0.5 * (this.s.health / 100); }

  canAfford(cost: Amounts) { return Object.entries(cost).every(([k, v]) => this.s.r[k as ResourceId] >= v!); }
  pay(cost: Amounts) { for (const [k, v] of Object.entries(cost)) this.s.r[k as ResourceId] -= v!; }
  /** Most this colony can hold of a resource (knowledge is never limited). */
  cap(res: ResourceId) { return storageCapFor(res, this.s.builds); }
  /** Add to the stockpile, up to what storage holds. Returns what was actually stored. */
  add(res: ResourceId, amount: number, raw = false) {
    if (!raw && res === "knowledge") amount *= this.knowledgeMultiplier;
    if (!raw && res === "food") amount *= this.foodFactor;
    const room = Math.max(0, this.cap(res) - this.s.r[res]);
    if (amount > room) { amount = room; this.full[res] = this.s.t; }
    this.s.r[res] += amount;
    return amount;
  }
  /** resource -> game time it last overflowed storage (for warnings) */
  full: Partial<Record<ResourceId, number>> = {};
  techAvailable(id: string) {
    const t = TECHS.find((x) => x.id === id);
    return !!t && !this.has(id) && (t.requires ?? []).every(this.has);
  }

  log(m: string, c: LogKind = "") {
    this.s.log.unshift({ m: `Y${Math.max(1, Math.floor(this.s.year)).toLocaleString("en-US")}  ${m}`, c });
    this.s.log.length = Math.min(this.s.log.length, 80);
    this.onLog();
  }

  gainXP(n: number) {
    this.s.xp += n;
    while (this.s.xp >= xpNeed(this.s.level)) {
      this.s.xp -= xpNeed(this.s.level);
      this.s.level++;
      this.log(`Level ${this.s.level}. Someone new walks into camp. ${this.workers} worker${this.workers > 1 ? "s" : ""} now.`, "hi");
      this.onLevel();
    }
  }

  research(id: string) {
    const t = TECHS.find((x) => x.id === id);
    if (!t || !this.techAvailable(id) || !this.canAfford(t.cost)) return false;
    this.pay(t.cost);
    this.s.techs[id] = this.s.year;
    this.techVersion++;
    this.gainXP(10 + t.era * 15);
    this.log(`Discovered ${t.name}. ${t.description}`, "good");
    if (t.era > (this.s.seen.era ?? 0)) {
      this.s.seen.era = t.era;
      this.log(`A new era: ${ERAS[t.era].name}.`, "hi");
    }
    this.onStructureChange();
    return true;
  }

  /** Eating, the clock, and Earth. Pollution comes from the world's workers. */
  tick(dt: number, pollution: number, moonPeople = 0) {
    const s = this.s;
    if (s.won) return;
    s.r.food = Math.max(0, s.r.food - this.population * FOOD_PER_PERSON * dt);
    if (moonPeople) {
      s.r.oxygen = Math.max(0, s.r.oxygen - moonPeople * MOON_AIR * dt);
      s.r.water = Math.max(0, s.r.water - moonPeople * MOON_AIR * dt);
    }
    // the year comes from the calendar (set by the app); the sim keeps no faster clock of its own
    s.t += dt;
    s.health = Math.max(0, Math.min(100, s.health + (EARTH_RECOVERY - pollution * POLLUTION_DAMAGE) * dt));

    const sats = s.builds.satellite ?? 0;
    if (this.era >= 3 && this.random() < (0.0006 * dt) / (1 + sats)) {
      const hit = 4 + this.random() * 10;
      s.health = Math.max(0, s.health - hit);
      this.log(`${DISASTERS[Math.floor(this.random() * DISASTERS.length)]} Earth health -${hit.toFixed(0)}%.`, "bad");
    }
    if (s.health < 50 && !s.seen.h50) { s.seen.h50 = 1; this.log("Earth is getting harder to live on. Crops are failing.", "bad"); }
    if (s.health < 20 && !s.seen.h20) { s.seen.h20 = 1; this.log("Earth is dying. Look to the sky.", "bad"); }
  }
}

/** Resources that are ideas or flows rather than things you stack. */
export const UNCAPPED = new Set<string>(["knowledge"]);
/** Storage space for one resource given how many of each building you have. */
export function storageCapFor(res: string, builds: Record<string, number>) {
  if (UNCAPPED.has(res)) return Infinity;
  let cap = 0;
  for (const b of BUILDINGS) if (b.store) cap += b.store * (builds[b.id] ?? 0);
  return Math.max(cap, 300);
}
