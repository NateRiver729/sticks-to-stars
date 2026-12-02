// The living world: map, buildings and the people walking around in it.
// No DOM here either, so tests can run whole games.
import { BUILDING, BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { NODE_KIND } from "../data/nodes";
import type { Job, ResourceId } from "../data/types";
import type { Game } from "../game/game";
import { generateMap, MAP_H, MAP_W, Tile, type ResourceNode } from "./map";
import { findPath } from "./path";

export const WALK_SPEED = 2.6; // tiles per second
export const WORK_TIME = 3; // seconds to gather one load
export const LOAD = 3; // a load is this many seconds' worth of a job's output rate
export const STRIKE_TIME = 0.55; // seconds per swing when you gather by hand
export const BUILD_RADIUS = 22; // how far from camp you can build

export type UnitState = "idle" | "walk" | "work" | "station" | "gather" | "think" | "hold";
export type Then = "work" | "deliver" | "station" | "gather" | "think" | "idle" | "hold";

export interface Unit {
  id: number;
  name: string;
  x: number;
  y: number;
  isPlayer?: boolean;
  job: string | null;
  state: UnitState;
  then: Then;
  path: [number, number][];
  node?: number;
  building?: number;
  orderNode?: number;
  carry?: { res: ResourceId; amt: number };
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
  units: Pick<Unit, "id" | "name" | "x" | "y" | "job" | "isPlayer">[];
  nextId: number;
}

const NAMES = ["Ash", "Bram", "Cora", "Dov", "Esk", "Fen", "Gil", "Hal", "Ivo", "Jun", "Kai", "Lir", "Mo", "Nell", "Oro", "Pim", "Quin", "Rhea", "Sol", "Tam", "Uma", "Vel", "Wren", "Xan", "Yara", "Zed"];

export class World {
  tiles: Uint8Array;
  shade: Float32Array;
  nodes: ResourceNode[];
  nodeById = new Map<number, ResourceNode>();
  buildings: PlacedBuilding[] = [];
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
  onWin: () => void = () => {};

  constructor(public game: Game, seed = Math.floor(Math.random() * 1e9), save?: WorldSave) {
    this.seed = save?.seed ?? seed;
    const map = generateMap(this.seed);
    this.tiles = map.tiles;
    this.shade = map.shade;
    this.nodes = map.nodes;
    this.camp = map.camp;
    if (save) {
      save.amounts.forEach((a, i) => { if (this.nodes[i]) this.nodes[i].amount = a; });
      this.buildings = save.buildings;
      this.nextId = save.nextId;
      for (const u of save.units) this.units.push({ ...u, state: "idle", then: "idle", path: [], timer: 0, anim: this.game.random() * 10, facing: 1 });
    } else {
      this.buildings.push({ uid: this.nextId++, kind: "camp", x: this.camp.x, y: this.camp.y });
      this.units.push(this.newUnit("You", this.camp.x + 2.5, this.camp.y + 1, true));
    }
    for (const n of this.nodes) this.nodeById.set(n.id, n);
    game.onLevel = () => this.syncUnits();
    this.syncUnits();
  }

  serialize(): WorldSave {
    return {
      seed: this.seed,
      amounts: this.nodes.map((n) => Math.round(n.amount * 10) / 10),
      buildings: this.buildings,
      units: this.units.map(({ id, name, x, y, job, isPlayer }) => ({ id, name, x, y, job, isPlayer })),
      nextId: this.nextId,
    };
  }

  private newUnit(name: string, x: number, y: number, isPlayer = false): Unit {
    return { id: this.nextId++, name, x, y, isPlayer, job: null, state: "idle", then: "idle", path: [], timer: this.game.random() * 2, anim: this.game.random() * 10, facing: 1 };
  }

  get player() { return this.units.find((u) => u.isPlayer)!; }
  get workers() { return this.units.filter((u) => !u.isPlayer); }

  /** One new person per level, arriving at camp. */
  syncUnits() {
    while (this.workers.length < this.game.workers) {
      const n = this.workers.length;
      const name = NAMES[n % NAMES.length] + (n >= NAMES.length ? ` ${Math.floor(n / NAMES.length) + 1}` : "");
      const u = this.newUnit(name, this.camp.x + 1 + (this.game.random() - 0.5) * 2, this.camp.y + 2.2);
      this.units.push(u);
      this.popup(u.x, u.y - 0.6, "new worker", "#e9a23b");
    }
  }

  // ---------- queries ----------
  isRevealed(n: ResourceNode) { return this.game.has(NODE_KIND[n.type].revealedBy); }
  canHarvest(n: ResourceNode) { return n.amount >= 1 && this.isRevealed(n) && this.game.has(NODE_KIND[n.type].requires); }
  tileAt(x: number, y: number) { return this.tiles[y * MAP_W + x]; }
  center(b: PlacedBuilding) { const s = BUILDING[b.kind].size; return { x: b.x + s / 2, y: b.y + s / 2 }; }
  jobCount(jobId: string) { return this.workers.filter((u) => u.job === jobId).length; }
  get idleWorkers() { return this.workers.filter((u) => !u.job).length; }
  strandedCount(jobId: string) { return this.workers.filter((u) => u.job === jobId && u.stranded).length; }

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
    if (!b || b.max === 0 || !this.game.has(b.requires) || !this.game.canAfford(b.cost)) return false;
    if (b.needsBuilding && !this.game.s.builds[b.needsBuilding]) return false;
    return !(b.max && (this.game.s.builds[kind] ?? 0) >= b.max);
  }

  canPlace(kind: string, tx: number, ty: number) {
    const size = BUILDING[kind].size;
    const c = { x: this.camp.x + 1, y: this.camp.y + 1 };
    if (Math.hypot(tx + size / 2 - c.x, ty + size / 2 - c.y) > BUILD_RADIUS) return false;
    for (let y = ty; y < ty + size; y++) for (let x = tx; x < tx + size; x++) {
      if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) return false;
      if (this.tileAt(x, y) === Tile.Water) return false;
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
    this.game.log(`Built a ${b.name.toLowerCase()}.`);
    this.popup(tx + b.size / 2, ty, b.name, "#e6e4dc");
    this.game.onStructureChange();
    return true;
  }

  /** Find a free spot near camp (used by tests and the "auto" option). */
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

  /** Satellites and the colony ship launch from the pad. */
  launch(kind: string) {
    const b = BUILDING[kind];
    if (!b.needsBuilding || !this.canBuild(kind)) return false;
    const pad = this.buildings.find((x) => x.kind === b.needsBuilding)!;
    this.game.pay(b.cost);
    this.game.s.builds[kind] = (this.game.s.builds[kind] ?? 0) + 1;
    this.game.gainXP(5);
    const c = this.center(pad);
    this.launches.push({ kind, t: 0, x: c.x, y: c.y });
    if (b.satellite) this.game.log(`Satellite ${this.game.s.builds[kind]} reaches orbit.`, "good");
    if (b.winsGame) {
      this.game.s.won = true;
      this.game.log(`The colony ship leaves Earth in year ${Math.floor(this.game.s.year).toLocaleString("en-US")}.`, "hi");
      setTimeout(() => this.onWin(), 3500);
    }
    this.game.onStructureChange();
    return true;
  }

  // ---------- orders ----------
  assign(jobId: string, delta: number) {
    const job = JOBS.find((j) => j.id === jobId);
    if (!job || !this.game.has(job.requires)) return false;
    const pool = delta > 0 ? this.workers.filter((u) => !u.job) : this.workers.filter((u) => u.job === jobId);
    if (!pool.length) return false;
    // move the person closest to camp
    const c = this.camp;
    pool.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    this.setJob(pool[0], delta > 0 ? jobId : null);
    return true;
  }

  private setJob(u: Unit, jobId: string | null) {
    if (u.carry) { this.deliver(u); }
    u.job = jobId;
    u.orderNode = undefined;
    u.node = undefined;
    u.building = undefined;
    u.stranded = false;
    u.state = "idle";
    u.path = [];
    u.timer = 0;
  }

  /** Click on the map with a unit selected (or yourself). Returns a short note for the UI. */
  command(u: Unit, tx: number, ty: number): string {
    const node = this.nodeAt(tx, ty);
    const bld = this.buildingAt(tx, ty);
    if (u.isPlayer) {
      if (node) {
        if (!this.canHarvest(node)) return `Needs ${needsName(node)}`;
        this.walk(u, node.x, node.y, "gather");
        u.node = node.id;
        return `Gathering ${NODE_KIND[node.type].name.toLowerCase()}`;
      }
      if (bld && (bld.kind === "campfire" || bld.kind === "camp") && this.game.has("language")) {
        const c = this.center(bld);
        this.walk(u, c.x - 0.5, c.y + 0.6, "think");
        return "Thinking";
      }
      this.walk(u, tx + 0.5, ty + 0.5, "hold");
      return "";
    }
    if (node) {
      const job = JOBS.find((j) => j.nodes?.includes(node.type) && this.game.has(j.requires));
      if (!job || !this.canHarvest(node)) return `Needs ${needsName(node)}`;
      this.setJob(u, job.id);
      u.orderNode = node.id;
      return `${u.name} is now a ${job.name.toLowerCase()}`;
    }
    if (bld) {
      const job = JOBS.find((j) => j.stations?.includes(bld.kind) && j.id !== "thinker" && this.game.has(j.requires))
        ?? (this.game.has("language") && (bld.kind === "campfire" || bld.kind === "camp") ? JOBS.find((j) => j.id === "thinker") : undefined);
      if (job) { this.setJob(u, job.id); u.building = bld.uid; return `${u.name} is now a ${job.name.toLowerCase()}`; }
    }
    this.setJob(u, null);
    this.walk(u, tx + 0.5, ty + 0.5, "hold");
    return `${u.name} has no job`;
  }

  private walk(u: Unit, x: number, y: number, then: Then) {
    const p = findPath(this.tiles, u.x - 0.5, u.y - 0.5, x - 0.5, y - 0.5);
    u.path = p ? p.map(([px, py]) => [px + 0.5, py + 0.5] as [number, number]) : [];
    if (u.path.length) u.path[u.path.length - 1] = [x, y];
    u.state = "walk";
    u.then = then;
    u.timer = 0;
  }

  // ---------- simulation ----------
  tick(dt: number) {
    const g = this.game;
    for (const n of this.nodes) { const re = NODE_KIND[n.type].regrow; if (re && n.amount < n.max) n.amount = Math.min(n.max, n.amount + re * dt); }
    const eff = g.efficiency * g.workMultiplier;
    let pollution = 0;
    for (const u of this.units) {
      u.anim += dt;
      this.step(u, dt, eff);
      const job = u.job ? JOB[u.job] : undefined;
      if (job?.pollution && (u.state === "station" || u.state === "work")) pollution += job.pollution;
    }
    this.pollution = pollution;
    g.tick(dt, pollution);
    this.track("food", -g.population * 0.2 * dt);
    for (const p of this.popups) p.t += dt;
    this.popups = this.popups.filter((p) => p.t < 1.4);
    for (const l of this.launches) l.t += dt;
    this.launches = this.launches.filter((l) => l.t < 6);
    this.flowT += dt;
    if (this.flowT >= 2) {
      const r: Partial<Record<ResourceId, number>> = {};
      for (const [k, v] of Object.entries(this.flow)) r[k as ResourceId] = v! / this.flowT;
      this.rates = r; this.flow = {}; this.flowT = 0;
    }
  }

  private track(res: ResourceId, amt: number) { this.flow[res] = (this.flow[res] ?? 0) + amt; }

  popup(x: number, y: number, text: string, color = "#e6e4dc") {
    if (this.popups.length < 40) this.popups.push({ x, y, text, t: 0, color });
  }

  private move(u: Unit, dt: number) {
    let left = WALK_SPEED * dt * (u.isPlayer ? 1.15 : 1);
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
    for (const b of this.buildings) if (BUILDING[b.kind].storage) { const c = this.center(b); const d = Math.hypot(c.x - u.x, c.y - u.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  private deliver(u: Unit) {
    if (!u.carry) return;
    const got = this.game.add(u.carry.res, u.carry.amt);
    this.track(u.carry.res, got);
    this.game.gainXP(got * 0.3);
    this.popup(u.x, u.y - 0.9, `+${fmtAmt(got)} ${u.carry.res}`, "#e9a23b");
    u.carry = undefined;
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

  private wander(u: Unit) {
    const a = this.game.random() * Math.PI * 2, r = 1.5 + this.game.random() * 2.5;
    const x = Math.round(this.camp.x + 1 + Math.cos(a) * r), y = Math.round(this.camp.y + 1 + Math.sin(a) * r);
    if (this.tileAt(x, y) !== Tile.Water) this.walk(u, x + 0.5, y + 0.5, "idle");
  }

  private step(u: Unit, dt: number, eff: number) {
    const g = this.game;
    const job = u.job ? JOB[u.job] : undefined;
    switch (u.state) {
      case "walk":
        if (this.move(u, dt)) {
          u.timer = 0;
          if (u.then === "deliver") { this.deliver(u); u.state = "idle"; }
          else u.state = u.then === "work" ? "work" : u.then === "station" ? "station" : u.then === "gather" ? "gather" : u.then === "think" ? "think" : u.then === "hold" ? "hold" : "idle";
          if (u.state === "idle") u.timer = -(1 + this.game.random() * 2); // rest a moment
        }
        return;

      case "gather": { // you, gathering by hand
        const n = u.node ? this.nodeById.get(u.node) : undefined;
        if (!n || !this.canHarvest(n)) { u.state = "hold"; u.node = undefined; return; }
        if (Math.hypot(n.x + 0.5 - u.x, n.y + 0.5 - u.y) > 1.2) { this.walk(u, n.x + 0.5, n.y + 0.5, "gather"); return; }
        u.timer += dt;
        if (u.timer >= STRIKE_TIME) {
          u.timer -= STRIKE_TIME;
          const res = NODE_KIND[n.type].gives;
          const take = Math.min(n.amount, g.handMultiplier);
          n.amount -= take;
          const got = g.add(res, take);
          this.track(res, got);
          g.gainXP(1);
          this.popup(n.x + 0.5, n.y - 0.2, `+${fmtAmt(got)}`, "#e9a23b");
        }
        return;
      }

      case "think":
        u.timer += dt;
        if (u.timer >= 0.8) { u.timer -= 0.8; const got = g.add("knowledge", g.handMultiplier * 0.5); this.track("knowledge", got); g.gainXP(1); this.popup(u.x, u.y - 1, `+${fmtAmt(got)} idea`, "#9db3ff"); }
        return;

      case "hold":
        return;

      case "work": { // field worker at a node
        const n = u.node ? this.nodeById.get(u.node) : undefined;
        if (!job || !n || !this.canHarvest(n)) { u.state = "idle"; u.node = undefined; return; }
        u.timer += dt * eff;
        if (u.timer >= WORK_TIME) {
          const res = NODE_KIND[n.type].gives;
          const rate = job.outputs[res] ?? 1;
          const take = Math.min(n.amount, rate * WORK_TIME * LOAD);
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
        let f = eff * dt;
        if (job.inputs) for (const [k, v] of Object.entries(job.inputs)) f = Math.min(f, g.s.r[k as ResourceId] / v!);
        u.timer = f > 0 ? 1 : 0; // 1 = busy (for animation), 0 = waiting on inputs
        if (f <= 0) return;
        if (job.inputs) for (const [k, v] of Object.entries(job.inputs)) { g.s.r[k as ResourceId] -= v! * f; this.track(k as ResourceId, -v! * f); }
        let made = 0;
        for (const [k, v] of Object.entries(job.outputs)) { const got = g.add(k as ResourceId, v! * f); this.track(k as ResourceId, got); made += got; }
        g.gainXP(made * 0.3);
        return;
      }

      case "idle": {
        u.timer += dt;
        if (u.timer < 0) return;
        if (u.isPlayer) { u.state = "hold"; return; }
        if (!job) { if (u.timer > 2) this.wander(u); return; }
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

const JOB = Object.fromEntries(JOBS.map((j) => [j.id, j])) as Record<string, Job>;
export { JOB };

function needsName(n: ResourceNode) {
  const req = NODE_KIND[n.type].requires;
  return req ? req.replace(/_/g, " ") : "nothing";
}

function fmtAmt(n: number) { return n >= 10 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, ""); }

export { MAP_W, MAP_H, BUILDINGS };
