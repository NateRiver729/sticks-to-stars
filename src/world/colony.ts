// Everything you run: the economy, Earth, the Moon base and the space program.
import { MISSION, MISSIONS } from "../data/missions";
import { addCost, autoDesign, craftCost, flightTime, problems, stats } from "../game/craft";
import { FOOD_PER_PERSON, MOON_AIR, type Game } from "../game/game";
import { World, type WorldSave } from "./world";

export interface ColonySave { earth: WorldSave; moon?: WorldSave; peopleEver: number }

export class Colony {
  earth: World;
  moon?: World;
  onWin: () => void = () => {};
  /** a mission just changed state: the UI may want to react */
  onMission: (msg: string) => void = () => {};

  constructor(public game: Game, seed = Math.floor(Math.random() * 1e9), save?: ColonySave) {
    this.earth = new World(game, "earth", seed, save?.earth);
    if (save?.moon) this.moon = new World(game, "moon", seed + 1, save.moon);
    this.earth.peopleEver = save?.peopleEver ?? this.earth.workers.length;
    this.earth.elsewhere = () => (this.moon?.workers.length ?? 0) + this.inFlight;
    game.onLevel = () => this.earth.syncUnits();
    this.earth.syncUnits();
  }

  serialize(): ColonySave {
    return { earth: this.earth.serialize(), moon: this.moon?.serialize(), peopleEver: this.earth.peopleEver };
  }

  get inFlight() { return this.game.s.missions.reduce((a, m) => a + m.crew.length, 0); }
  get moonPeople() { return this.moon?.workers.length ?? 0; }
  surface(id: "earth" | "moon") { return id === "moon" ? this.moon : this.earth; }

  tick(dt: number) {
    this.earth.tick(dt);
    this.moon?.tick(dt);
    this.game.tick(dt, this.earth.pollution, this.moonPeople);
    this.earth.track("food", -this.game.population * FOOD_PER_PERSON * dt);
    if (this.moonPeople) { this.moon!.track("oxygen", -this.moonPeople * MOON_AIR * dt); this.moon!.track("water", -this.moonPeople * MOON_AIR * dt); }
    for (const m of [...this.game.s.missions]) {
      m.t += dt;
      if (m.t >= (m.duration ?? MISSION[m.id].duration)) this.complete(m.uid);
    }
  }

  private designs = new Map<string, { key: number; d: string[] }>();
  /** The cheapest craft that can fly this mission with what you know now. */
  design(id: string) {
    const key = this.game.techVersion;
    let e = this.designs.get(id);
    if (!e || e.key !== key) { e = { key, d: autoDesign(MISSION[id], this.game.has) }; this.designs.set(id, e); }
    return e.d;
  }
  /** Supplies plus the craft. */
  totalCost(id: string, design = this.design(id)) { return addCost(MISSION[id].cost, craftCost(design)); }

  /** Why a mission can't launch right now, or null if it can. */
  blocker(id: string, design?: string[]): string | null {
    const def = MISSION[id], g = this.game;
    if (!g.has(def.requires)) return `Needs ${def.requires.replace(/_/g, " ")}`;
    for (const a of def.after ?? []) if (!g.s.flown[a]) return `Fly "${MISSION[a].name}" first`;
    if (!g.s.builds.launchpad) return "Needs a launch pad";
    if (def.once && (g.s.flown[id] || g.s.missions.some((m) => m.id === id))) return g.s.flown[id] ? "Done" : "In flight";
    if (def.effect === "moonCrew" && !this.moon) return "Needs a Moon base";
    const d = design ?? this.design(id);
    const bad = problems(d, def);
    if (bad.length) return bad[0];
    if (!g.canAfford(this.totalCost(id, d))) return "Not enough materials";
    if (def.crew && this.earth.idleWorkers < def.crew) return `Needs ${def.crew} idle workers on Earth`;
    return null;
  }

  available() { return MISSIONS.filter((m) => this.game.has(m.requires)); }

  launch(id: string, design?: string[]) {
    if (this.blocker(id, design)) return false;
    const def = MISSION[id], g = this.game, d = design ?? this.design(id);
    const crew = def.crew ? this.earth.takeCrew(def.crew) : [];
    if (!crew) return false;
    g.pay(this.totalCost(id, d));
    g.s.missions.push({ uid: g.s.nextMission++, id, t: 0, crew, seed: g.random(), craft: [...d], duration: flightTime(d, def) });
    this.earth.rocketFx(id);
    g.log(`Launch! ${def.name}${crew.length ? ` with ${crew.join(", ")}` : ""}.`, "hi");
    this.onMission(`${def.name} launched`);
    g.onStructureChange();
    return true;
  }

  private complete(uid: number) {
    const g = this.game;
    const m = g.s.missions.find((x) => x.uid === uid)!;
    const def = MISSION[m.id];
    g.s.missions = g.s.missions.filter((x) => x.uid !== uid);
    g.s.flown[m.id] = (g.s.flown[m.id] ?? 0) + 1;
    if (def.reward.knowledge) g.add("knowledge", def.reward.knowledge * (1 + 0.3 * stats(m.craft ?? []).science));
    if (def.reward.resources) for (const [k, v] of Object.entries(def.reward.resources)) g.s.r[k as "food"] += v!;
    if (def.reward.xp) g.gainXP(def.reward.xp);
    switch (def.effect) {
      case "moonSurvey": g.s.seen.moonSurveyed = 1; break;
      case "moonLanding":
        this.moon = new World(g, "moon", this.earth.seed + 1);
        this.moon.addCrew(m.crew);
        g.s.builds.lander = 1;
        g.log("The Eagle has landed. You have a base on the Moon.", "hi");
        break;
      case "moonCrew": this.moon?.addCrew(m.crew); break;
      case "win":
        g.s.won = true;
        g.log(`The colony ship lands on Mars in year ${Math.floor(g.s.year).toLocaleString("en-US")}.`, "hi");
        this.onWin();
        break;
    }
    if (def.returns) this.earth.addCrew(m.crew);
    if (def.effect !== "moonLanding" && def.effect !== "win") g.log(`${def.name} complete.${def.reward.knowledge ? ` +${def.reward.knowledge} knowledge.` : ""}`, "good");
    this.onMission(`${def.name} complete`);
    g.onStructureChange();
  }
}
