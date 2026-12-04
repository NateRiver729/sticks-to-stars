// v0.15: deep mining. Shafts beside deposits, timbering, a deep reserve, water and pumps, bad air, firedamp.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { MINING, SHAFT_DEPOSITS } from "../src/data/mining";
import { DAY } from "../src/core/calendar";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  for (const t of ["stone_tools", "mining", "carpentry", "metal_tools", "shaft_mining", "coal"]) g.s.techs[t] = 1;
  Object.assign(g.s.r, { food: 1300, wood: 1000, stones: 500 });
  g.s.builds.house = 5;
  return { g, c, w: c.earth };
}
/** a free tile beside a revealed deposit of one of these kinds */
function shaftSite(w: Colony["earth"], types = SHAFT_DEPOSITS) {
  const camp = w.camp;
  const nodes = w.nodes.filter((n) => types.includes(n.type) && w.isRevealed(n)).sort((a, b) => Math.hypot(a.x - camp.x, a.y - camp.y) - Math.hypot(b.x - camp.x, b.y - camp.y));
  // a spot beside one of these deposits and no other kind (a shaft works the deposit beside it)
  const other = (x: number, y: number) => w.nodes.some((o) => !types.includes(o.type) && SHAFT_DEPOSITS.includes(o.type) && Math.abs(o.x - x) <= 1 && Math.abs(o.y - y) <= 1);
  for (const n of nodes) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (w.canPlace("mineshaft", n.x + dx, n.y + dy) && !other(n.x + dx, n.y + dy)) return { x: n.x + dx, y: n.y + dy, n };
  return null;
}

describe("v0.15 shafts", () => {
  it("can only go beside a deposit, one shaft each, with a reserve five times the surface", () => {
    const { w } = setup();
    // somewhere far from any deposit
    let far: { x: number; y: number } | null = null;
    for (let y = w.camp.y - 12; y < w.camp.y + 12 && !far; y++) for (let x = w.camp.x - 12; x < w.camp.x + 12 && !far; x++) {
      if (!w.nodes.some((n) => SHAFT_DEPOSITS.includes(n.type) && Math.abs(n.x - x) <= 1 && Math.abs(n.y - y) <= 1) && w.canPlace("hut", x, y)) far = { x, y };
    }
    if (far) expect(w.canPlace("mineshaft", far.x, far.y)).toBe(false);
    const site = shaftSite(w);
    expect(site).toBeTruthy();
    expect(w.place("mineshaft", site!.x, site!.y)).toBe(true);
    const b = w.buildings.find((x) => x.kind === "mineshaft")!;
    expect(b.mine!.node).toBe(site!.n.id);
    expect(b.mine!.reserve).toBe(site!.n.max * MINING.reserveMult);
  });

  it("shaft miners sink the shaft using timber, then bring up ore and the mine deepens", () => {
    const { g, c, w } = setup();
    const site = shaftSite(w, ["ore", "coppervein", "galena", "tinlode"])!;
    w.place("mineshaft", site.x, site.y);
    const b = w.buildings.find((x) => x.kind === "mineshaft")!;
    for (const u of w.workers.slice(0, 1)) w.assignTo(u, b, "shaftminer");
    const wood = g.s.r.wood;
    for (let t = 0; t < 30 * DAY && b.mine!.depth < MINING.firstLevel + 0.5; t++) { g.s.r.food = 1300; b.mine!.water = 0; c.tick(1); }
    expect(b.mine!.depth).toBeGreaterThan(MINING.firstLevel);
    expect(g.s.r.wood).toBeLessThan(wood - MINING.firstLevel * MINING.timberPerM + 1);
    const got = (w.pileAt(b.uid)) + g.s.r[b.mine!.res];
    expect(got).toBeGreaterThan(0);
    expect(b.mine!.reserve).toBeLessThan(site.n.max * MINING.reserveMult);
  });
});

describe("v0.15 water and air", () => {
  it("water seeps in below the water table and floods the mine unless pumped", () => {
    const { g, w } = setup();
    const site = shaftSite(w)!;
    w.place("mineshaft", site.x, site.y);
    const b = w.buildings.find((x) => x.kind === "mineshaft")!;
    b.mine!.depth = 5;
    expect(w.mineInflow(b)).toBe(0);
    b.mine!.depth = 80;
    const inflow = w.mineInflow(b);
    expect(inflow).toBeGreaterThan(0);
    expect(w.minePumping(b)).toBe(0);
    g.s.techs.horse_gin = 1;
    expect(w.minePumping(b)).toBe(MINING.gin);
    // knowing about steam isn't enough: since v0.16 the pumps need an engine or a wheel driving them
    g.s.techs.steam_power = 1;
    expect(w.minePumping(b)).toBe(MINING.gin);
  });

  it("bad air below 40 m halves the work until ventilation", () => {
    const { g, w } = setup();
    const site = shaftSite(w)!;
    w.place("mineshaft", site.x, site.y);
    const b = w.buildings.find((x) => x.kind === "mineshaft")!;
    b.mine!.depth = 30;
    expect(w.mineAir(b)).toBe(1);
    b.mine!.depth = 60;
    expect(w.mineAir(b)).toBe(0.5);
    g.s.techs.ventilation = 1;
    expect(w.mineAir(b)).toBe(1);
  });

  it("firedamp threatens coal mines only, and ventilation and the safety lamp cut it", () => {
    const { g, w } = setup();
    const site = shaftSite(w, ["coal"]);
    if (!site) return;
    w.place("mineshaft", site.x, site.y);
    const b = w.buildings.find((x) => x.kind === "mineshaft")!;
    b.mine!.depth = 100;
    const open = w.firedampRisk(b);
    expect(open).toBeCloseTo(MINING.firedamp);
    g.s.techs.ventilation = 1;
    const vent = w.firedampRisk(b);
    g.s.techs.safety_lamp = 1;
    expect(vent).toBeLessThan(open);
    expect(w.firedampRisk(b)).toBeCloseTo(vent / 10);
    b.mine!.coal = false;
    expect(w.firedampRisk(b)).toBe(0);
  });
});

describe("v0.15 saves", () => {
  it("keep the mine", () => {
    const { g, c, w } = setup();
    const site = shaftSite(w)!;
    w.place("mineshaft", site.x, site.y);
    const b = w.buildings.find((x) => x.kind === "mineshaft")!;
    b.mine!.depth = 33.5; b.mine!.water = 7;
    const c2 = new Colony(new Game(JSON.parse(JSON.stringify(g.s))), 4, JSON.parse(JSON.stringify(c.serialize())));
    expect(c2.earth.buildings.find((x) => x.kind === "mineshaft")!.mine).toMatchObject({ depth: 33.5, water: 7, node: site.n.id });
  });
});
