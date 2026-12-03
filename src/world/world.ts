// A living surface (Earth or the Moon): map, buildings and the people walking around in it.
// No DOM here, so tests can run whole games.
import { BUILDING } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { NODE_KIND } from "../data/nodes";
import type { Job, ResourceId, Surface } from "../data/types";
import type { Game } from "../game/game";
import { generateMap, type ResourceNode } from "./map";
import { findPath } from "./path";

export const WALK_SPEED = 2.4; // tiles per second
export const WORK_TIME = 6; // seconds to gather one load
export const LOAD = 2; // a load is this many seconds' worth of a job's output rate (per second of work)
export const BUILD_RADIUS = 26; // how far from camp you can build
export const BUFFER = 30; // finished goods a building holds before work stops
export const HAUL_LOAD = 15; // what one person carries in a trip
/** Ideas, not things: these skip the output pile and storage. */
const ABSTRACT = new Set<string>(["knowledge"]);

export type UnitState = "idle" | "walk" | "work" | "station" | "hold";
export type Then = "work" | "deliver" | "station" | "idle" | "hold" | "pickup";

export interface Unit {
  id: number;
  name: string;
  x: number;
  y: number;
  job: string | null;
  state: UnitState;
  then: Then;
  path: [number, number][];
  node?: number;
  building?: number;
  orderNode?: number;
  carry?: { res: ResourceId; amt: number; hauled?: boolean };
  /** a hauler's (or self-hauling worker's) pickup building */
  haulFrom?: number;
  /** why a station worker is waiting, for the UI */
  waiting?: "inputs" | "full";
  timer: number;
  /** animation clock */
  anim: number;
  facing: 1 | -1;
  /** true while a station worker has no building to work in */
  stranded?: boolean;
}

export interface PlacedBuilding { uid: number; kind: string; x: number; y: number }
export interface Popup { x: number; y: number; text: string; t: number; color: string }
export interface Launch { kind: string; t: number; x: number; y: number }

export interface WorldSave {
  seed: number;
  amounts: number[];
  buildings: PlacedBuilding[];
  units: Pick<Unit, "id" | "name" | "x" | "y" | "job" | "building">[];
  nextId: number;
  /** finished goods waiting at buildings: [building uid, amounts] */
  piles?: [number, Partial<Record<ResourceId, number>>][];
}

export const NAMES = ["Ash", "Bram", "Cora", "Dov", "Esk", "Fen", "Gil", "Hal", "Ivo", "Jun", "Kai", "Lir", "Mo", "Nell", "Oro", "Pim", "Quin", "Rhea", "Sol", "Tam", "Uma", "Vel", "Wren", "Xan", "Yara", "Zed"];

export const JOB = Object.fromEntries(JOBS.map((j) => [j.id, j])) as Record<string, Job>;

export class World {
  w: number;
  h: number;
  tiles: Uint8Array;
  shade: Float32Array;
  blocks: (t: number) => boolean;
  nodes: ResourceNode[];
  nodeById = new Map<number, ResourceNode>();
  buildings: PlacedBuilding[] = [];
  /** finished goods waiting at each building for someone to carry them to storage */
  piles = new Map<number, Partial<Record<ResourceId, number>>>();
  units: Unit[] = [];
  popups: Popup[] = [];
  launches: Launch[] = [];
  camp: { x: number; y: number };
  seed: number;
  nextId = 1;
  pollution = 0;
  /** resource -> per-second rate over the last couple of seconds */
  rates: Partial<Record<ResourceId, number>> = {};
  private flow: Partial<Record<ResourceId, number>> = {};
  private flowT = 0;
  /** people who exist but aren't on this surface (Moon base, in flight) */
  elsewhere: () => number = () => 0;
  /** called when a new person arrives (so names stay unique across surfaces) */
  nameFor: (n: number) => string = (n) => NAMES[n % NAMES.length] + (n >= NAMES.length ? ` ${Math.floor(n / NAMES.length) + 1}` : "");
  peopleEver = 0;

  constructor(public game: Game, public surface: Surface = "earth", seed = Math.floor(Math.random() * 1e9), save?: WorldSave) {
    this.seed = save?.seed ?? seed;
    const map = generateMap(this.seed, surface);
    this.w = map.w; this.h = map.h;
    this.tiles = map.tiles;
    this.shade = map.shade;
    this.blocks = map.blocks;
    this.nodes = map.nodes;
    this.camp = map.camp;
    if (save) {
      save.amounts.forEach((a, i) => { if (this.nodes[i]) this.nodes[i].amount = a; });
      this.buildings = save.buildings;
      this.nextId = save.nextId;
      for (const [uid, a] of save.piles ?? []) this.piles.set(uid, { ...a });
      for (const u of save.units) this.units.push({ ...u, state: "idle", then: "idle", path: [], timer: 0, anim: this.game.random() * 10, facing: 1 });
    } else if (surface === "earth") {
      this.buildings.push({ uid: this.nextId++, kind: "camp", x: this.camp.x, y: this.camp.y });
      this.units.push(this.newUnit(this.nameFor(0), this.camp.x + 2.5, this.camp.y + 1.5));
      this.peopleEver = 1;
    } else {
      this.buildings.push({ uid: this.nextId++, kind: "lander", x: this.camp.x, y: this.camp.y });
    }
    for (const n of this.nodes) this.nodeById.set(n.id, n);
  }

  serialize(): WorldSave {
    return {
      seed: this.seed,
      amounts: this.nodes.map((n) => Math.round(n.amount * 10) / 10),
      buildings: this.buildings,
      units: this.units.map(({ id, name, x, y, job, building }) => ({ id, name, x, y, job, building })),
      nextId: this.nextId,
      piles: [...this.piles].filter(([, a]) => pileTotal(a) > 0.01).map(([uid, a]) => [uid, { ...a }]),
    };
  }

  private newUnit(name: string, x: number, y: number): Unit {
    return { id: this.nextId++, name, x, y, job: null, state: "idle", then: "idle", path: [], timer: this.game.random() * 2, anim: this.game.random() * 10, facing: 1 };
  }

  /** everyone on this surface (there is no player character: you give the orders) */
  get workers() { return this.units; }

  /** One new person per level, arriving at camp (Earth only). */
  syncUnits() {
    if (this.surface !== "earth") return;
    while (this.workers.length + this.elsewhere() < this.game.workers) {
      const u = this.newUnit(this.nameFor(this.peopleEver++), this.camp.x + 1 + (this.game.random() - 0.5) * 2, this.camp.y + 2.2);
      this.units.push(u);
      this.popup(u.x, u.y - 0.6, `${u.name} arrives`, "#e9a23b");
    }
  }

  /** Crew boarding a rocket: idle workers leave this surface. */
  takeCrew(n: number): string[] | null {
    const idle = this.workers.filter((u) => !u.job);
    if (idle.length < n) return null;
    const crew = idle.slice(0, n);
    this.units = this.units.filter((u) => !crew.includes(u));
    return crew.map((u) => u.name);
  }

  /** Crew arriving: they walk out of the lander / camp. */
  addCrew(names: string[]) {
    const c = this.storages()[0] ?? { x: this.camp.x, y: this.camp.y };
    names.forEach((name, i) => {
      const u = this.newUnit(name, c.x + 1 + (i - 1) * 0.6, c.y + 2.3);
      this.units.push(u);
      this.popup(u.x, u.y - 0.8, `${name} is here`, "#e9a23b");
    });
  }

  // ---------- queries ----------
  isRevealed(n: ResourceNode) { return this.game.has(NODE_KIND[n.type].revealedBy); }
  canHarvest(n: ResourceNode) { return n.amount >= 1 && this.isRevealed(n) && this.game.has(NODE_KIND[n.type].requires); }
  tileAt(x: number, y: number) { return this.tiles[y * this.w + x]; }
  center(b: PlacedBuilding) { const s = BUILDING[b.kind].size; return { x: b.x + s / 2, y: b.y + s / 2 }; }
  jobCount(jobId: string) { return this.workers.filter((u) => u.job === jobId).length; }
  get idleWorkers() { return this.workers.filter((u) => !u.job).length; }
  strandedCount(jobId: string) { return this.workers.filter((u) => u.job === jobId && u.stranded).length; }
  jobsHere() { return JOBS.filter((j) => j.surface === this.surface && this.game.has(j.requires)); }
  private storages() { return this.buildings.filter((b) => BUILDING[b.kind].storage); }
  get efficiency() { return (this.surface === "moon" ? this.game.moonEfficiency : this.game.efficiency) * this.game.workMultiplier; }

  nodeAt(tx: number, ty: number) {
    return this.nodes.find((n) => n.x === tx && n.y === ty && n.amount >= 1 && this.isRevealed(n));
  }
  buildingAt(tx: number, ty: number) {
    return this.buildings.find((b) => { const s = BUILDING[b.kind].size; return tx >= b.x && ty >= b.y && tx < b.x + s && ty < b.y + s; });
  }
  /** px, py in tile units */
  unitAt(px: number, py: number) {
    let best: Unit | undefined, bd = 0.6;
    for (const u of this.units) { const d = Math.hypot(u.x - px, u.y - 0.35 - py); if (d < bd) { bd = d; best = u; } }
    return best;
  }

  // ---------- building ----------
  canBuild(kind: string) {
    const b = BUILDING[kind];
    if (!b || b.surface !== this.surface || b.max === 0 || !this.game.has(b.requires) || !this.game.canAfford(b.cost)) return false;
    if (b.needsBuilding && !this.game.s.builds[b.needsBuilding]) return false;
    return !(b.max && (this.game.s.builds[kind] ?? 0) >= b.max);
  }

  canPlace(kind: string, tx: number, ty: number) {
    const size = BUILDING[kind].size;
    const c = { x: this.camp.x + 1, y: this.camp.y + 1 };
    if (Math.hypot(tx + size / 2 - c.x, ty + size / 2 - c.y) > BUILD_RADIUS) return false;
    for (let y = ty; y < ty + size; y++) for (let x = tx; x < tx + size; x++) {
      if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1) return false;
      const t = this.tileAt(x, y);
      if (this.blocks(t) || (this.surface === "moon" && t === 0)) return false; // no building in water or in a crater
      if (this.buildingAt(x, y)) return false;
      if (this.nodes.some((n) => n.x === x && n.y === y && n.amount >= 1 && this.isRevealed(n))) return false;
    }
    return true;
  }

  place(kind: string, tx: number, ty: number) {
    if (!this.canBuild(kind) || !this.canPlace(kind, tx, ty)) return false;
    const b = BUILDING[kind];
    this.game.pay(b.cost);
    this.buildings.push({ uid: this.nextId++, kind, x: tx, y: ty });
    this.game.s.builds[kind] = (this.game.s.builds[kind] ?? 0) + 1;
    this.game.gainXP(3);
    this.game.log(`Built a ${b.name.toLowerCase()}${this.surface === "moon" ? " on the Moon" : ""}.`);
    this.popup(tx + b.size / 2, ty, b.name, "#e6e4dc");
    this.game.onStructureChange();
    return true;
  }

  /** Take a building down. Its workers become free; `refund` is the share of the cost given back. */
  remove(b: PlacedBuilding, refund = 0.5) {
    const i = this.buildings.indexOf(b);
    if (i < 0 || BUILDING[b.kind].max === 0) return false;
    const def = BUILDING[b.kind];
    if (def.storage && this.storages().length <= 1) return false; // never remove the last place to drop loads
    for (const u of this.units) if (u.building === b.uid || u.haulFrom === b.uid) this.setJob(u, null);
    for (const [k, v] of Object.entries(this.piles.get(b.uid) ?? {})) this.game.add(k as ResourceId, v!, true);
    this.piles.delete(b.uid);
    this.buildings.splice(i, 1);
    this.game.s.builds[b.kind] = Math.max(0, (this.game.s.builds[b.kind] ?? 1) - 1);
    for (const [k, v] of Object.entries(def.cost)) this.game.s.r[k as ResourceId] += v! * refund;
    this.popup(b.x + def.size / 2, b.y, refund >= 1 ? "Undone" : "Demolished", "#e2675c");
    this.game.onStructureChange();
    return true;
  }

  /** Find a free spot near camp (used by tests). */
  autoPlace(kind: string) {
    if (!this.canBuild(kind)) return false;
    const c = { x: this.camp.x, y: this.camp.y };
    for (let r = 2; r < BUILD_RADIUS; r++) for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const tx = Math.round(c.x + Math.cos(ang) * r), ty = Math.round(c.y + Math.sin(ang) * r);
      if (this.canPlace(kind, tx, ty)) return this.place(kind, tx, ty);
    }
    return false;
  }

  /** Satellites launch straight from the pad. */
  launchSatellite() {
    if (!this.canBuild("satellite")) return false;
    const b = BUILDING.satellite;
    this.game.pay(b.cost);
    this.game.s.builds.satellite = (this.game.s.builds.satellite ?? 0) + 1;
    this.game.gainXP(5);
    this.rocketFx("satellite");
    this.game.log(`Satellite ${this.game.s.builds.satellite} reaches orbit.`, "good");
    this.game.onStructureChange();
    return true;
  }

  rocketFx(kind: string) {
    const pad = this.buildings.find((x) => x.kind === "launchpad");
    if (!pad) return;
    const c = this.center(pad);
    this.launches.push({ kind, t: 0, x: c.x, y: c.y });
  }

  // ---------- orders ----------
  /** Used by tests: give a job to the idle worker nearest camp, or take one away. */
  assign(jobId: string, delta: number) {
    const job = JOB[jobId];
    if (!job || job.surface !== this.surface || !this.game.has(job.requires)) return false;
    const pool = delta > 0 ? this.workers.filter((u) => !u.job) : this.workers.filter((u) => u.job === jobId);
    if (!pool.length) return false;
    const c = this.camp;
    pool.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    this.setJob(pool[0], delta > 0 ? jobId : null);
    return true;
  }

  setJob(u: Unit, jobId: string | null) {
    if (u.carry) this.deliver(u);
    u.job = jobId;
    u.orderNode = undefined;
    u.node = undefined;
    u.building = undefined;
    u.haulFrom = undefined;
    u.waiting = undefined;
    u.stranded = false;
    u.state = "idle";
    u.path = [];
    u.timer = 0;
    if (jobId) this.popup(u.x, u.y - 1, JOB[jobId].name, JOB[jobId].color);
  }

  /** The job someone would do at this resource, if any. */
  jobForNode(node: ResourceNode) { return this.jobsHere().find((j) => j.nodes?.includes(node.type)); }

  /** The jobs that are done at this kind of building. */
  jobsAt(kind: string) {
    return this.jobsHere().filter((j) => j.stations?.includes(kind));
  }

  /** People at work in a building. */
  workersAt(uid: number) { return this.units.filter((u) => u.building === uid && u.job && JOB[u.job].stations); }

  /** Click on a resource: the nearest free person goes to work it. Returns a short note for the UI. */
  send(tx: number, ty: number): string {
    const node = this.nodeAt(tx, ty);
    if (!node) return "";
    const job = this.jobForNode(node);
    if (!job || !this.canHarvest(node)) return `Needs ${needsName(node)}`;
    const free = this.units.filter((u) => !u.job);
    if (!free.length) return "Nobody is free. Stop someone's work first.";
    free.sort((a, b) => Math.hypot(a.x - node.x, a.y - node.y) - Math.hypot(b.x - node.x, b.y - node.y));
    const u = free[0];
    this.setJob(u, job.id);
    u.orderNode = node.id;
    return `${u.name}: ${job.verb.toLowerCase()}`;
  }

  /** Put someone to work in a particular building. */
  assignTo(u: Unit, b: PlacedBuilding, jobId?: string) {
    const job = jobId ? JOB[jobId] : this.jobsAt(b.kind)[0];
    if (!job || !job.stations?.includes(b.kind)) return false;
    if (this.workersAt(b.uid).filter((x) => x !== u).length >= (BUILDING[b.kind].capacity ?? 0)) return false;
    this.setJob(u, job.id);
    u.building = b.uid;
    return true;
  }

  /** Point someone at a particular resource with the job that fits it. */
  sendTo(u: Unit, node: ResourceNode) {
    const job = this.jobForNode(node);
    if (!job || !this.canHarvest(node)) return false;
    this.setJob(u, job.id);
    u.orderNode = node.id;
    return true;
  }

  private walk(u: Unit, x: number, y: number, then: Then) {
    const p = findPath(this.tiles, this.w, this.h, this.blocks, u.x - 0.5, u.y - 0.5, x - 0.5, y - 0.5);
    u.path = p ? p.map(([px, py]) => [px + 0.5, py + 0.5] as [number, number]) : [];
    if (u.path.length) u.path[u.path.length - 1] = [x, y];
    u.state = "walk";
    u.then = then;
    u.timer = 0;
  }

  // ---------- simulation ----------
  tick(dt: number) {
    for (const n of this.nodes) { const re = NODE_KIND[n.type].regrow; if (re && n.amount < n.max) n.amount = Math.min(n.max, n.amount + re * dt); }
    const eff = this.efficiency;
    let pollution = 0;
    for (const u of this.units) {
      u.anim += dt;
      this.step(u, dt, eff);
      const job = u.job ? JOB[u.job] : undefined;
      if (job?.pollution && (u.state === "station" || u.state === "work")) pollution += job.pollution;
    }
    this.pollution = pollution;
    for (const p of this.popups) p.t += dt;
    this.popups = this.popups.filter((p) => p.t < 1.6);
    for (const l of this.launches) l.t += dt;
    this.launches = this.launches.filter((l) => l.t < 7);
    this.flowT += dt;
    if (this.flowT >= 3) {
      const r: Partial<Record<ResourceId, number>> = {};
      for (const [k, v] of Object.entries(this.flow)) r[k as ResourceId] = v! / this.flowT;
      this.rates = r; this.flow = {}; this.flowT = 0;
    }
  }

  track(res: ResourceId, amt: number) { this.flow[res] = (this.flow[res] ?? 0) + amt; }

  popup(x: number, y: number, text: string, color = "#e6e4dc") {
    if (this.popups.length < 40) this.popups.push({ x, y, text, t: 0, color });
  }

  private move(u: Unit, dt: number) {
    let left = WALK_SPEED * dt * (this.surface === "moon" ? 0.8 : 1);
    while (left > 0 && u.path.length) {
      const [tx, ty] = u.path[0];
      const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.01) u.facing = dx > 0 ? 1 : -1;
      if (d <= left) { u.x = tx; u.y = ty; u.path.shift(); left -= d; }
      else { u.x += (dx / d) * left; u.y += (dy / d) * left; left = 0; }
    }
    return u.path.length === 0;
  }

  private nearestStorage(u: Unit) {
    let best = this.buildings[0], bd = Infinity;
    for (const b of this.storages()) { const c = this.center(b); const d = Math.hypot(c.x - u.x, c.y - u.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  private deliver(u: Unit) {
    if (!u.carry) return;
    const got = this.game.add(u.carry.res, u.carry.amt, !!u.carry.hauled);
    if (!u.carry.hauled) { this.track(u.carry.res, got); this.game.gainXP(got * 0.2); }
    if (got + 0.01 < u.carry.amt) this.popup(u.x, u.y - 0.9, `Storage full: ${u.carry.res}`, "#e2675c");
    else this.popup(u.x, u.y - 0.9, `+${fmtAmt(got)} ${u.carry.res}`, "#e9a23b");
    u.carry = undefined;
    u.haulFrom = undefined;
  }

  private pickNode(u: Unit, job: Job): ResourceNode | undefined {
    if (u.orderNode) {
      const n = this.nodeById.get(u.orderNode);
      if (n && this.canHarvest(n)) return n;
      u.orderNode = undefined;
    }
    let types = job.nodes!;
    if (types.length > 1) {
      // gatherers fetch whatever the camp is shortest on
      const r = this.game.s.r;
      types = [...types].sort((a, b) => r[NODE_KIND[a].gives] - r[NODE_KIND[b].gives]);
    }
    for (const type of types) {
      let best: ResourceNode | undefined, bd = Infinity;
      for (const n of this.nodes) {
        if (n.type !== type || !this.canHarvest(n)) continue;
        let claims = 0;
        for (const o of this.units) if (o !== u && o.node === n.id) claims++;
        if (claims >= 2) continue;
        const d = Math.hypot(n.x - u.x, n.y - u.y) + claims * 3;
        if (d < bd) { bd = d; best = n; }
      }
      if (best) return best;
    }
    return undefined;
  }

  private pickStation(u: Unit, job: Job) {
    const occupancy = (b: PlacedBuilding) => this.units.filter((o) => o !== u && o.building === b.uid && o.job).length;
    if (u.building) {
      const b = this.buildings.find((x) => x.uid === u.building);
      if (b && job.stations!.includes(b.kind) && occupancy(b) < (BUILDING[b.kind].capacity ?? 0)) return b;
    }
    let best: PlacedBuilding | undefined, bd = Infinity;
    for (const kind of job.stations!) {
      for (const b of this.buildings) {
        if (b.kind !== kind || occupancy(b) >= (BUILDING[kind].capacity ?? 0)) continue;
        const c = this.center(b), d = Math.hypot(c.x - u.x, c.y - u.y);
        if (d < bd) { bd = d; best = b; }
      }
      if (best) return best;
    }
    return undefined;
  }

  pileOf(uid: number) { let p = this.piles.get(uid); if (!p) { p = {}; this.piles.set(uid, p); } return p; }
  /** Goods waiting at a building, in total. */
  pileAt(uid: number) { return pileTotal(this.piles.get(uid) ?? {}); }
  /** Is there a hauler on this surface? Then station workers keep working instead of carrying. */
  private haulersFree() { return this.units.some((o) => o.job && JOB[o.job].hauls); }
  /** Take the biggest load from a building's pile and set off for storage. */
  private takeLoad(u: Unit, b: PlacedBuilding) {
    const pile = this.pileOf(b.uid);
    let best: ResourceId | undefined, amt = 0;
    for (const [k, v] of Object.entries(pile)) if (v! > amt) { amt = v!; best = k as ResourceId; }
    if (!best || amt < 0.5) return false;
    const take = Math.min(amt, HAUL_LOAD);
    pile[best] = amt - take;
    u.carry = { res: best, amt: take, hauled: true };
    const s = this.nearestStorage(u), c = this.center(s);
    this.walk(u, c.x + (this.game.random() - 0.5) * 1.2, c.y + BUILDING[s.kind].size / 2 + 0.1, "deliver");
    return true;
  }
  private startHaul(u: Unit, b: PlacedBuilding) { u.haulFrom = b.uid; u.waiting = undefined; this.takeLoad(u, b); }
  private pickup(u: Unit) {
    const b = this.buildings.find((x) => x.uid === u.haulFrom);
    if (!b || !this.takeLoad(u, b)) { u.haulFrom = undefined; u.state = "idle"; u.timer = 0; }
  }
  /** The fullest pile that isn't already being fetched by enough haulers. */
  private pickPile(u: Unit) {
    let best: PlacedBuilding | undefined, score = 0;
    for (const b of this.buildings) {
      const total = this.pileAt(b.uid);
      if (total < 3) continue;
      const coming = this.units.filter((o) => o !== u && o.haulFrom === b.uid).length;
      const left = total - coming * HAUL_LOAD;
      if (left < 3) continue;
      const c = this.center(b), d = Math.hypot(c.x - u.x, c.y - u.y);
      const s = left / (4 + d) + (total >= BUFFER ? 10 : 0);
      if (s > score) { score = s; best = b; }
    }
    return best;
  }

  private wander(u: Unit) {
    const a = this.game.random() * Math.PI * 2, r = 1.5 + this.game.random() * 2.5;
    const x = Math.round(this.camp.x + 1 + Math.cos(a) * r), y = Math.round(this.camp.y + 1 + Math.sin(a) * r);
    if (x > 0 && y > 0 && x < this.w && y < this.h && !this.blocks(this.tileAt(x, y))) this.walk(u, x + 0.5, y + 0.5, "idle");
  }

  private step(u: Unit, dt: number, eff: number) {
    const g = this.game;
    const job = u.job ? JOB[u.job] : undefined;
    switch (u.state) {
      case "walk":
        if (this.move(u, dt)) {
          u.timer = 0;
          if (u.then === "deliver") { const self = u.carry?.hauled && !!(u.job && JOB[u.job].stations); this.deliver(u); u.state = "idle"; u.timer = self ? 0 : -(1 + this.game.random() * 2); }
          else if (u.then === "pickup") this.pickup(u);
          else if (u.then === "idle") { u.state = "idle"; u.timer = -(1 + this.game.random() * 3); }
          else u.state = u.then;
        }
        return;

      case "hold":
        return;

      case "work": { // field worker at a node
        const n = u.node ? this.nodeById.get(u.node) : undefined;
        if (!job || !n || !this.canHarvest(n)) { u.state = "idle"; u.node = undefined; return; }
        u.timer += dt * eff;
        if (u.timer >= WORK_TIME) {
          const res = NODE_KIND[n.type].gives;
          // better tools speed up everyone who gathers on Earth
          const rate = (job.outputs[res] ?? 1) * (this.surface === "earth" ? g.handMultiplier : 1) * g.jobMultiplier(job.id);
          const take = Math.min(n.amount, rate * WORK_TIME * LOAD / 2);
          n.amount -= take;
          u.carry = { res, amt: take };
          u.node = undefined;
          const s = this.nearestStorage(u), c = this.center(s);
          this.walk(u, c.x + (this.game.random() - 0.5) * 1.2, c.y + BUILDING[s.kind].size / 2 + 0.1, "deliver");
        }
        return;
      }

      case "station": {
        const b = this.buildings.find((x) => x.uid === u.building);
        if (!job || !b) { u.state = "idle"; return; }
        const pile = this.pileOf(b.uid);
        const physical = Object.keys(job.outputs).some((k) => !ABSTRACT.has(k));
        if (physical && pileTotal(pile) >= BUFFER) {
          u.timer = 0; u.waiting = "full";
          // nobody hauls here: carry a load to storage yourself
          if (!this.haulersFree()) this.startHaul(u, b);
          return;
        }
        let f = eff * dt * g.jobMultiplier(job.id);
        if (job.inputs) for (const [k, v] of Object.entries(job.inputs)) f = Math.min(f, g.s.r[k as ResourceId] / v!);
        u.timer = f > 0 ? 1 : 0; // 1 = busy (for animation), 0 = waiting on inputs
        u.waiting = f > 0 ? undefined : "inputs";
        if (f <= 0) return;
        if (job.inputs) for (const [k, v] of Object.entries(job.inputs)) { g.s.r[k as ResourceId] -= v! * f; this.track(k as ResourceId, -v! * f); }
        let made = 0;
        for (const [k, v] of Object.entries(job.outputs)) {
          if (ABSTRACT.has(k)) { const got = g.add(k as ResourceId, v! * f); this.track(k as ResourceId, got); made += got; continue; }
          const amt = v! * f * (k === "food" ? g.foodFactor : 1);
          pile[k as ResourceId] = (pile[k as ResourceId] ?? 0) + amt;
          this.track(k as ResourceId, amt); made += amt;
        }
        g.gainXP(made * 0.2);
        // without haulers, workers take their own goods once a decent load builds up
        if (physical && !this.haulersFree() && pileTotal(pile) >= HAUL_LOAD) this.startHaul(u, b);
        return;
      }

      case "idle": {
        u.timer += dt;
        if (u.timer < 0) return;
        if (!job) { if (u.timer > 3) this.wander(u); return; }
        if (job.hauls) {
          const b = this.pickPile(u);
          if (!b) { if (u.timer > 3) { u.timer = 0; this.wander(u); } return; }
          u.haulFrom = b.uid;
          const size = BUILDING[b.kind].size;
          this.walk(u, b.x + size / 2 + (this.game.random() - 0.5) * 0.6, b.y + size + 0.2, "pickup");
          return;
        }
        if (job.nodes) {
          const n = this.pickNode(u, job);
          if (!n) { if (u.timer > 3) { u.timer = 0; this.wander(u); } return; }
          u.node = n.id;
          this.walk(u, n.x + 0.5 + (this.game.random() - 0.5) * 0.4, n.y + 0.85, "work");
        } else if (job.stations) {
          const b = this.pickStation(u, job);
          if (!b) { u.stranded = true; if (u.timer > 3) { u.timer = 0; this.wander(u); } return; }
          u.stranded = false;
          u.building = b.uid;
          const size = BUILDING[b.kind].size;
          const slot = this.units.filter((o) => o.building === b.uid && o !== u).length;
          const ang = slot * 2.1 + 0.6;
          this.walk(u, b.x + size / 2 + Math.cos(ang) * (size / 2 + 0.2), b.y + size + 0.15 + Math.sin(ang) * 0.25, "station");
        }
        return;
      }
    }
  }
}

function needsName(n: ResourceNode) {
  const req = NODE_KIND[n.type].requires;
  return req ? req.replace(/_/g, " ") : "nothing";
}

export function fmtAmt(n: number) { return n >= 10 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, ""); }
export function pileTotal(a: Partial<Record<ResourceId, number>>) { let t = 0; for (const v of Object.values(a)) t += v ?? 0; return t; }
