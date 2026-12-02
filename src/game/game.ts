// The simulation. No DOM in here, so it runs the same in the app and in tests.
import { BUILDINGS } from "../data/buildings";
import { GATHER, JOBS } from "../data/jobs";
import { ERAS, RESOURCES } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Amounts, ResourceId } from "../data/types";

export const FOOD_PER_PERSON = 0.2;
export const EARTH_RECOVERY = 0.02;
export const POLLUTION_DAMAGE = 0.1;

export type LogKind = "" | "hi" | "good" | "bad";
export interface LogEntry { m: string; c: LogKind }

export interface GameState {
  r: Record<ResourceId, number>;
  jobs: Record<string, number>;
  builds: Record<string, number>;
  /** tech id -> year discovered */
  techs: Record<string, number>;
  xp: number;
  level: number;
  year: number;
  health: number;
  /** real seconds played (simulated) */
  t: number;
  log: LogEntry[];
  won: boolean;
  seen: Record<string, number>;
}

export function freshState(): GameState {
  const r = Object.fromEntries(RESOURCES.map((x) => [x.id, 0])) as Record<ResourceId, number>;
  r.food = 10;
  return { r, jobs: {}, builds: {}, techs: {}, xp: 0, level: 1, year: 0, health: 100, t: 0, log: [], won: false, seen: {} };
}

/** Fill in fields an older save might lack. */
export function migrate(saved: Partial<GameState>): GameState {
  const f = freshState();
  const s = Object.assign(f, saved);
  for (const res of RESOURCES) if (s.r[res.id] == null) s.r[res.id] = 0;
  return s;
}

export const xpNeed = (level: number) => Math.round(8 * Math.pow(level, 1.6));

const DISASTERS = [
  "An asteroid strikes the ocean.",
  "A supervolcano erupts.",
  "A solar storm scorches the grid.",
  "Crops fail across a continent.",
];

export class Game {
  s: GameState;
  /** per-second rates from the last tick, for display */
  rates: Partial<Record<ResourceId, number>> = {};
  pollution = 0;
  /** called when unlocks change, so the UI can rebuild its lists */
  onStructureChange: () => void = () => {};
  onLog: () => void = () => {};
  onWin: () => void = () => {};

  constructor(state?: GameState, private random: () => number = Math.random) {
    this.s = state ?? freshState();
    if (!this.s.log.length) this.log("You wake up alone on Earth with nothing. There are sticks and stones on the ground.", "hi");
  }

  // ----- derived values -----
  has = (id?: string) => !id || id in this.s.techs;
  get workers() { return this.s.level - 1; }
  get assigned() { return Object.values(this.s.jobs).reduce((a, b) => a + b, 0); }
  get population() { return this.s.level; }
  get housing() { return 1 + BUILDINGS.reduce((a, b) => a + (b.housing ?? 0) * (this.s.builds[b.id] ?? 0), 0); }
  get era() { return TECHS.reduce((m, t) => (this.has(t.id) ? Math.max(m, t.era) : m), 0); }
  get yearsPerSecond() { return ERAS[this.era].yearsPerSecond; }
  get handMultiplier() { return TECHS.reduce((m, t) => (this.has(t.id) && t.handMultiplier ? Math.max(m, t.handMultiplier) : m), 1); }
  get workMultiplier() {
    let m = 1;
    for (const t of TECHS) if (this.has(t.id) && t.workBoost) m += t.workBoost;
    for (const b of BUILDINGS) if (b.workBoost) m += b.workBoost * (this.s.builds[b.id] ?? 0);
    return m;
  }
  get knowledgeMultiplier() {
    let m = 1;
    for (const b of BUILDINGS) if (b.knowledgeBoost) m += b.knowledgeBoost * (this.s.builds[b.id] ?? 0);
    return m;
  }
  /** Hunger and crowding slow everyone down. */
  get efficiency() {
    const p = this.population, h = this.housing;
    return (p > h ? h / p : 1) * (this.s.r.food > 0 ? 1 : 0.4);
  }
  canAfford(cost: Amounts) { return Object.entries(cost).every(([k, v]) => this.s.r[k as ResourceId] >= v!); }
  private pay(cost: Amounts) { for (const [k, v] of Object.entries(cost)) this.s.r[k as ResourceId] -= v!; }
  techAvailable(id: string) {
    const t = TECHS.find((x) => x.id === id);
    return !!t && !this.has(id) && (t.requires ?? []).every(this.has);
  }
  canBuild(id: string) {
    const b = BUILDINGS.find((x) => x.id === id);
    if (!b || !this.has(b.requires) || !this.canAfford(b.cost)) return false;
    return !(b.max && (this.s.builds[id] ?? 0) >= b.max);
  }

  // ----- player actions -----
  log(m: string, c: LogKind = "") {
    this.s.log.unshift({ m: `Y${Math.floor(this.s.year).toLocaleString("en-US")}  ${m}`, c });
    this.s.log.length = Math.min(this.s.log.length, 80);
    this.onLog();
  }

  gainXP(n: number) {
    this.s.xp += n;
    while (this.s.xp >= xpNeed(this.s.level)) {
      this.s.xp -= xpNeed(this.s.level);
      this.s.level++;
      this.log(`Level ${this.s.level}. Someone new joins you. ${this.workers} worker${this.workers > 1 ? "s" : ""} now.`, "hi");
    }
  }

  gather(id: string) {
    const g = GATHER.find((x) => x.id === id);
    if (!g || !this.has(g.requires)) return;
    for (const [k, v] of Object.entries(g.give)) this.s.r[k as ResourceId] += v! * this.handMultiplier;
    this.gainXP(1);
  }

  setJob(id: string, delta: number) {
    const j = JOBS.find((x) => x.id === id);
    if (!j || !this.has(j.requires)) return;
    const cur = this.s.jobs[id] ?? 0;
    if (delta > 0 && this.assigned >= this.workers) return;
    if (delta < 0 && cur <= 0) return;
    this.s.jobs[id] = cur + delta;
  }

  research(id: string) {
    const t = TECHS.find((x) => x.id === id);
    if (!t || !this.techAvailable(id) || !this.canAfford(t.cost)) return;
    this.pay(t.cost);
    this.s.techs[id] = this.s.year;
    this.gainXP(10 + t.era * 15);
    this.log(`Discovered ${t.name}. ${t.description}`, "good");
    if (t.era > (this.s.seen.era ?? 0)) {
      this.s.seen.era = t.era;
      this.log(`A new era: ${ERAS[t.era].name}. Time now moves at ${formatScale(ERAS[t.era].yearsPerSecond)}.`, "hi");
    }
    this.onStructureChange();
  }

  build(id: string) {
    if (!this.canBuild(id)) return;
    const b = BUILDINGS.find((x) => x.id === id)!;
    this.pay(b.cost);
    this.s.builds[id] = (this.s.builds[id] ?? 0) + 1;
    this.gainXP(3);
    if (b.satellite) this.log(`Satellite ${this.s.builds[id]} reaches orbit.`, "good");
    else this.log(`Built a ${b.name.toLowerCase()}.`);
    if (b.winsGame) {
      this.s.won = true;
      this.log(`The colony ship leaves Earth in year ${Math.floor(this.s.year).toLocaleString("en-US")}.`, "hi");
      this.onWin();
    }
    this.onStructureChange();
  }

  // ----- simulation step -----
  tick(dt: number) {
    const s = this.s;
    if (s.won) return;
    const eff = this.efficiency * this.workMultiplier;
    const know = this.knowledgeMultiplier;
    const foodFactor = 0.5 + 0.5 * (s.health / 100);
    const rates: Partial<Record<ResourceId, number>> = {};
    const add = (k: ResourceId, v: number) => { rates[k] = (rates[k] ?? 0) + v; };
    let pollution = 0;

    for (const j of JOBS) {
      const n = s.jobs[j.id] ?? 0;
      if (!n || !this.has(j.requires)) continue;
      // a job can only work as fast as its inputs allow
      let f = n * eff * dt;
      if (j.inputs) for (const [k, v] of Object.entries(j.inputs)) f = Math.min(f, s.r[k as ResourceId] / v!);
      if (f <= 0) continue;
      if (j.inputs) for (const [k, v] of Object.entries(j.inputs)) { s.r[k as ResourceId] -= v! * f; add(k as ResourceId, (-v! * f) / dt); }
      let made = 0;
      for (const [k, v] of Object.entries(j.outputs)) {
        let amt = v! * f;
        if (k === "knowledge") amt *= know;
        if (k === "food") amt *= foodFactor;
        s.r[k as ResourceId] += amt;
        add(k as ResourceId, amt / dt);
        made += amt;
      }
      this.gainXP(made * 0.3);
      pollution += (j.pollution ?? 0) * n;
    }

    // everyone eats
    const eat = this.population * FOOD_PER_PERSON * dt;
    s.r.food = Math.max(0, s.r.food - eat);
    add("food", -eat / dt);

    // time passes faster in later eras, and Earth changes under you
    const yps = this.yearsPerSecond;
    s.year += yps * dt;
    s.t += dt;
    const solar = Math.pow(s.year / 2e6, 2) * 0.05; // the Sun slowly brightens over deep time
    s.health = clamp(s.health + (EARTH_RECOVERY - pollution * POLLUTION_DAMAGE - solar) * dt, 0, 100);

    // rare disasters once you're industrial; satellites see them coming
    const sats = s.builds.satellite ?? 0;
    if (this.era >= 3 && this.random() < (0.0015 * dt * Math.min(yps, 40)) / 10 / (1 + sats)) {
      const hit = 4 + this.random() * 10;
      s.health = Math.max(0, s.health - hit);
      this.log(`${DISASTERS[Math.floor(this.random() * DISASTERS.length)]} Earth health -${hit.toFixed(0)}%.`, "bad");
    }
    if (s.health < 50 && !s.seen.h50) { s.seen.h50 = 1; this.log("Earth is getting harder to live on. Crops are failing.", "bad"); }
    if (s.health < 20 && !s.seen.h20) { s.seen.h20 = 1; this.log("Earth is dying. Look to the sky.", "bad"); }

    this.rates = rates;
    this.pollution = pollution;
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function formatScale(yearsPerSecond: number) {
  const days = yearsPerSecond * 365;
  return days < 365 ? `1s = ${Math.round(days)} days` : `1s = ${yearsPerSecond} yr`;
}
