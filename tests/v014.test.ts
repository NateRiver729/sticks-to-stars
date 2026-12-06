// v0.14: construction. Material strength, lime and cement, ground bearing and foundations, wear,
// collapses, builders, and bridges.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng, Tile } from "../src/world/map";
import { BEARING, BUILD_MATERIAL, STRUCTURE } from "../src/data/construction";
import { BUILDING } from "../src/data/buildings";
import { ROCKS } from "../src/science/rocks";
import { ROAD_BY_KEY, ROADS } from "../src/data/roads";
import { DAY } from "../src/core/calendar";
import { findPath } from "../src/world/path";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  g.s.r.food = 1300;
  return { g, c, w: c.earth };
}

describe("v0.14 materials and ground", () => {
  it("uses real strengths: steel beats timber beats masonry, and masonry has almost no tension", () => {
    const m = BUILD_MATERIAL;
    expect(m.steel.compress).toBeGreaterThan(m.timber.compress);
    expect(m.concrete.compress).toBeGreaterThan(m.lime.compress);
    expect(m.lime.compress).toBeGreaterThan(m.drystone.compress);
    for (const id of ["drystone", "brick", "lime"]) expect(m[id].tension).toBeLessThan(m[id].compress / 20);
    expect(m.timber.tension).toBeGreaterThan(m.timber.compress); // wood is stronger pulled along the grain
  });

  it("gives every rock a bearing value, soft river gravel lowest and igneous rock highest", () => {
    for (const r of ROCKS) expect(BEARING[r.id], r.id).toBeGreaterThan(0);
    expect(BEARING.alluvium).toBeLessThan(BEARING.shale);
    expect(BEARING.granite).toBeGreaterThanOrEqual(BEARING.limestone);
    // every structure's load is believable: under a few hundred kPa
    for (const [id, s] of Object.entries(STRUCTURE)) { expect(BUILDING[id], id).toBeTruthy(); expect(s.load).toBeLessThan(400); expect(s.life).toBeGreaterThan(1); }
  });

  it("heavy buildings sink on soft wet ground until footings spread the load", () => {
    const { g, w } = setup();
    const i = w.tiles.findIndex((t, k) => t !== Tile.Water && ROCKS[w.rock[k]].id === "alluvium" && w.distToWater(k % w.w, (k / w.w) | 0) <= 2);
    if (i < 0) return;
    const x = i % w.w, y = (i / w.w) | 0;
    expect(w.overloadAt("launchpad", x, y)).toBeGreaterThan(1);
    expect(w.overloadAt("hut", x, y)).toBeLessThan(1);
    g.s.techs.foundations = 1;
    const withFootings = w.overloadAt("launchpad", x, y);
    g.s.techs.concrete = 1; g.s.r.cement = 1000;
    expect(w.overloadAt("launchpad", x, y)).toBeLessThan(withFootings);
  });
});

describe("v0.14 lime", () => {
  it("quarriers cut limestone only from limestone or marble outcrops", () => {
    const { g, c, w } = setup();
    g.s.techs.kilns = 1; g.s.techs.lime_burning = 1;
    g.s.builds.house = 5;
    w.assign("quarrier", 1);
    const u = w.workers[0];
    for (let t = 0; t < 2 * DAY && g.s.r.limestone < 1; t++) { g.s.r.food = 1300; c.tick(1); if (u.node) { const n = w.nodes.find((x) => x.id === u.node)!; expect(["limestone", "marble"]).toContain(w.rockAt(n.x, n.y).id); } }
    expect(g.s.r.limestone).toBeGreaterThan(0);
  });

  it("masonry goes up in lime mortar when there's lime, and lasts three times longer", () => {
    const { g, w } = setup();
    g.s.techs.masonry = 1; g.s.techs.kilns = 1; g.s.techs.lime_burning = 1;
    Object.assign(g.s.r, { bricks: 200, wood: 200, lime: 0 });
    w.autoPlace("house");
    const plain = w.buildings.find((b) => b.kind === "house")!;
    expect(plain.mortar).toBeFalsy();
    g.s.techs.lime_mortar = 1; g.s.r.lime = 50;
    w.autoPlace("house");
    const limed = w.buildings.filter((b) => b.kind === "house")[1];
    expect(limed.mortar).toBe(true);
    expect(g.s.r.lime).toBe(50 - Math.ceil(35 * 0.2));
    if (w.loadRatio(plain) <= 1 && w.loadRatio(limed) <= 1) expect(w.wearRate(limed)).toBeCloseTo(w.wearRate(plain) / 3);
    // undoing gives the lime back
    w.remove(limed, 1);
    expect(g.s.r.lime).toBe(50);
  });
});

describe("v0.14 wear, collapse and repair", () => {
  it("worn-out buildings fall down and hurt whoever is inside", () => {
    const { g, c, w } = setup();
    g.s.techs.shelter = 1;
    Object.assign(g.s.r, { wood: 100, stones: 100, fiber: 100 });
    w.autoPlace("hut");
    const hut = w.buildings.find((b) => b.kind === "hut")!;
    const u = w.workers[0];
    u.x = hut.x + 0.5; u.y = hut.y + 0.5; u.state = "hold";
    hut.wear = 0.9999999;
    const hp = u.hp;
    let fell = false;
    w.onCollapse = () => { fell = true; };
    for (let t = 0; t < 60 && !fell; t++) c.tick(1);
    expect(fell).toBe(true);
    expect(w.buildings.includes(hut)).toBe(false);
    expect(u.hp).toBeLessThan(hp);
    expect(g.s.builds.hut).toBe(0);
  });

  it("builders mend the most worn building with a little of its materials", () => {
    const { g, c, w } = setup();
    g.s.techs.shelter = 1; g.s.techs.masonry = 1;
    Object.assign(g.s.r, { wood: 300, stones: 300, fiber: 300 });
    w.autoPlace("hut");
    const hut = w.buildings.find((b) => b.kind === "hut")!;
    hut.wear = 0.6;
    w.assign("builder", 1);
    const wood = g.s.r.wood;
    for (let t = 0; t < DAY && (hut.wear ?? 0) > 0.05; t++) { g.s.r.food = 1300; c.tick(1); }
    expect(hut.wear!).toBeLessThan(0.3);
    expect(g.s.r.wood).toBeLessThan(wood);
  });

  it("timber rots faster in a wet place than a dry one", () => {
    const wet = setup(), dry = setup();
    wet.g.s.loc = "amazon"; dry.g.s.loc = "outback";
    for (const s of [wet, dry]) { s.g.s.techs.shelter = 1; Object.assign(s.g.s.r, { wood: 100, stones: 100, fiber: 100 }); s.w.autoPlace("hut"); }
    const rate = (s: typeof wet) => s.w.wearRate(s.w.buildings.find((b) => b.kind === "hut")!);
    expect(rate(wet)).toBeGreaterThan(rate(dry) * 1.5);
  });
});

describe("v0.14 bridges", () => {
  it("cross water from a bank, only as far as the kind allows, and people walk over them", () => {
    const { g, w } = setup();
    g.s.techs.timber_bridges = 1;
    g.s.r.wood = 1000;
    // a water tile next to land
    let bank = -1;
    for (let i = w.w; i < w.tiles.length - w.w && bank < 0; i++) {
      const x = i % w.w; if (x < 2 || x > w.w - 3) continue;
      if (w.tiles[i] === Tile.Water && w.tiles[i - 1] !== Tile.Water) bank = i;
    }
    expect(bank).toBeGreaterThan(0);
    const bx = bank % w.w, by = (bank / w.w) | 0;
    expect(w.canRoad("gravel", bx, by)).toBe(false);
    expect(w.canRoad("bridge_timber", bx, by)).toBe(true);
    expect(w.canRoad("bridge_timber", bx - 1, by)).toBe(false); // that's land
    expect(w.buildRoad("bridge_timber", bx, by)).toBe(true);
    expect(g.s.r.wood).toBe(988);
    expect(w.bridgeReach(bx, by)).toBe(1);
    // reach grows one tile at a time out over the water
    let x = bx + 1, laid = 1;
    while (x < w.w - 1 && w.tiles[by * w.w + x] === Tile.Water && w.bridgeReach(x, by) <= 3) { expect(w.buildRoad("bridge_timber", x, by)).toBe(true); x++; laid++; }
    if (w.tiles[by * w.w + x] === Tile.Water && w.bridgeReach(x, by) > 3) expect(w.canRoad("bridge_timber", x, by)).toBe(false);
    // the walkable map has the bridge as land
    expect(w.walkTiles()[bank]).not.toBe(Tile.Water);
    const p = findPath(w.walkTiles(), w.w, w.h, w.blocks, bx - 1, by, bx, by);
    expect(p).not.toBeNull();
    expect(laid).toBeGreaterThan(0);
  });

  it("are made of what's in the table and need their technology", () => {
    for (const k of ["bridge_timber", "bridge_stone", "bridge_steel"]) { expect(ROAD_BY_KEY[k].bridge).toBe(true); expect(ROAD_BY_KEY[k].requires).toBeTruthy(); }
    ROADS.forEach((r, i) => expect(r.id).toBe(i));
  });
});

describe("v0.14 saves", () => {
  it("keep wear, mortar, footings and bridges", () => {
    const { g, c, w } = setup();
    g.s.techs.shelter = 1; g.s.techs.timber_bridges = 1;
    Object.assign(g.s.r, { wood: 300, stones: 300, fiber: 300 });
    w.autoPlace("hut");
    const hut = w.buildings.find((b) => b.kind === "hut")!;
    hut.wear = 0.42; hut.mortar = true; hut.footing = "stone";
    const i = w.tiles.findIndex((t, k) => t === Tile.Water && w.tiles[k - 1] !== Tile.Water && k % w.w > 1 && k % w.w < w.w - 2 && k > 2 * w.w && k < w.tiles.length - 2 * w.w);
    expect(w.canRoad("bridge_timber", i % w.w, (i / w.w) | 0)).toBe(true);
    w.buildRoad("bridge_timber", i % w.w, (i / w.w) | 0);
    const c2 = new Colony(new Game(JSON.parse(JSON.stringify(g.s))), 4, JSON.parse(JSON.stringify(c.serialize())));
    expect(c2.earth.buildings.find((b) => b.kind === "hut")).toMatchObject({ wear: 0.42, mortar: true, footing: "stone" });
    expect(c2.earth.roads[i]).toBe(ROAD_BY_KEY.bridge_timber.id);
  });
});
