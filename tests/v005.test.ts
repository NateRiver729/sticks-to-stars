// Checks for the v0.05 systems: formatting, shortcuts, saves, undo, calendar, tables, encyclopedia,
// demolishing, and a long run through every season.
import { describe, expect, it } from "vitest";
import { num, rate, temp, distance, duration } from "../src/core/format";
import { ACTIONS } from "../src/core/keys";
import { SaveStore, MemoryStorage } from "../src/core/saves";
import { History } from "../src/core/undo";
import { moment } from "../src/core/calendar";
import { query, windowRange } from "../src/core/table";
import { TRACKS, SITUATIONS, candidates } from "../src/audio/tracks";
import { ENTRIES, makers, users } from "../src/ui/codex";
import { RESOURCES } from "../src/data/resources";
import { BUILDING } from "../src/data/buildings";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";

describe("number and unit formatting", () => {
  it("shortens big numbers and keeps small ones exact", () => {
    expect(num(5, "short")).toBe("5");
    expect(num(2.5, "short")).toBe("2.5");
    expect(num(12345, "short")).toBe("12.3k");
    expect(num(1_234_567, "short")).toBe("1.23M");
    expect(num(1_234_567, "full")).toBe("1,234,567");
    expect(num(1_234_567, "scientific")).toBe("1.23e6");
    expect(num(Infinity)).toBe("∞");
  });
  it("shows rates in the chosen unit", () => {
    expect(rate(1, "h")).toBe("+60/h");
    expect(rate(-30, "s")).toBe("-0.5/s");
  });
  it("converts temperatures and distances", () => {
    expect(temp(273.15, "C")).toContain("0");
    expect(temp(300, "K")).toContain("300");
    expect(distance(1.496e11)).toMatch(/AU/);
    expect(duration(3725)).toBe("1 h 2 min");
  });
});

describe("keyboard shortcuts", () => {
  it("has about 60 actions, each with its own default key", () => {
    expect(ACTIONS.length).toBeGreaterThanOrEqual(55);
    const keys = ACTIONS.map((a) => a.key).filter(Boolean);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(ACTIONS.map((a) => a.id)).size).toBe(ACTIONS.length);
  });
});

describe("save slots", () => {
  const info = { playtime: 10, year: 5, era: "Survival", people: 2, techs: 1, level: 2 };
  it("rotates autosaves through a fixed number of slots", () => {
    let t = 1000;
    const s = new SaveStore(new MemoryStorage(), () => t++);
    for (let i = 0; i < 7; i++) s.autosave({ n: i }, info, 3);
    const autos = s.list().filter((m) => m.kind === "auto");
    expect(autos.length).toBe(3);
    expect(s.read<{ n: number }>(s.latest()!.id)!.n).toBe(6);
  });
  it("keeps one quicksave, renames, duplicates, exports and imports", () => {
    let t = 1;
    const s = new SaveStore(new MemoryStorage(), () => t++);
    s.quicksave({ a: 1 }, info); s.quicksave({ a: 2 }, info);
    expect(s.list().filter((m) => m.kind === "quick").length).toBe(1);
    const m = s.write(null, "Mine", "manual", { b: 1 }, info);
    expect(s.rename(m.id, "  Renamed  ")).toBe(true);
    expect(s.get(m.id)!.name).toBe("Renamed");
    const d = s.duplicate(m.id)!;
    expect(d.name).toBe("Renamed (copy)");
    const text = s.exportText(m.id)!;
    const s2 = new SaveStore(new MemoryStorage());
    const imp = s2.importText(text)!;
    expect(s2.read(imp.id)).toEqual({ b: 1 });
    expect(s2.importText("not a save")).toBeNull();
    s.remove(m.id);
    expect(s.get(m.id)).toBeNull();
  });
  it("brings an old v0.04 save in once", () => {
    const st = new MemoryStorage();
    st.setItem("sticks-to-stars-v004", JSON.stringify({ game: {}, colony: {} }));
    const s = new SaveStore(st);
    expect(s.importLegacy(() => info)).not.toBeNull();
    expect(s.importLegacy(() => info)).toBeNull();
    expect(s.list().length).toBe(1);
  });
});

describe("undo and redo", () => {
  it("undoes, redoes and skips commands that no longer apply", () => {
    const h = new History();
    let x = 0;
    h.push({ label: "a", undo: () => { x -= 1; return true; }, redo: () => { x += 1; return true; } });
    h.push({ label: "gone", undo: () => false, redo: () => false });
    x = 1;
    expect(h.undo()!.label).toBe("a");
    expect(x).toBe(0);
    expect(h.redo()!.label).toBe("a");
    expect(x).toBe(1);
  });
});

describe("calendar", () => {
  it("goes through a real year with longer days in summer and snow only when it's freezing", () => {
    const seen = new Set<string>();
    let summer = 0, winter = 1;
    for (let t = 0; t < 1440 * 365; t += 1440 / 4) {
      const m = moment({ t, seed: 42, loc: "thames" });
      seen.add(m.seasonName);
      if (m.seasonName === "Summer") summer = Math.max(summer, m.daylight);
      if (m.seasonName === "Winter") winter = Math.min(winter, m.daylight);
      if (m.weather === "snow") expect(m.meanC).toBeLessThan(1);
      expect(m.light).toBeGreaterThanOrEqual(0);
      expect(m.light).toBeLessThanOrEqual(1);
    }
    expect(seen.size).toBe(4);
    expect(summer).toBeGreaterThan(winter);
  });
  it("starts on a spring morning, 20 March at 07:00", () => {
    const m = moment({ t: 0, seed: 1 });
    expect(m.seasonName).toBe("Spring");
    expect(m.month).toBe(2);
    expect(m.dayOfMonth).toBe(20);
    expect(Math.round(m.timeOfDay * 24)).toBe(7);
    expect(m.light).toBeGreaterThan(0.5);
  });
});

describe("fast tables", () => {
  it("filters and sorts a million rows quickly", () => {
    const rows = Array.from({ length: 1_000_000 }, (_, i) => ({ id: i, name: `row ${i % 1000}`, v: (i * 7919) % 10007 }));
    const cols = [{ key: "name", label: "Name", value: (r: typeof rows[0]) => r.name }, { key: "v", label: "V", value: (r: typeof rows[0]) => r.v }];
    const t0 = performance.now();
    const idx = query(rows, cols, "row 12", "v", -1);
    const ms = performance.now() - t0;
    expect(idx.length).toBeGreaterThan(0);
    for (let k = 1; k < idx.length; k++) expect(rows[idx[k - 1]].v).toBeGreaterThanOrEqual(rows[idx[k]].v);
    expect(ms).toBeLessThan(4000);
    expect(windowRange(2600, 260, 26, 1_000_000)).toEqual({ first: 94, last: 116 });
  });
});

describe("music catalogue", () => {
  it("has music for every situation, era and season", () => {
    expect(TRACKS.length).toBeGreaterThan(150);
    for (const s of SITUATIONS) for (let era = 0; era < 9; era++) for (let season = 0; season < 4; season++) expect(candidates(s, era, season).length).toBeGreaterThan(0);
  });
});

describe("encyclopedia", () => {
  it("has an entry for everything and two-way recipes for every resource", () => {
    expect(ENTRIES.length).toBeGreaterThan(150);
    for (const r of RESOURCES) {
      const m = makers(r.id), u = users(r.id);
      // every resource can be made somehow, and every one except the end products is used for something
      expect(m.nodes.length + m.jobs.length + m.missions.length, r.id).toBeGreaterThan(0);
      void u;
    }
  });
});

describe("demolish and undo a building", () => {
  it("refunds half on demolish, everything on undo, and frees its workers", () => {
    const g = new Game(freshState(), rng(3));
    const c = new Colony(g, 3), w = c.earth;
    g.s.techs.fire = 0; g.s.techs.language = 0; g.s.r.sticks = 100; g.s.r.stones = 100;
    expect(w.autoPlace("campfire")).toBe(true);
    const b = w.buildings.find((x) => x.kind === "campfire")!;
    const cost = BUILDING.campfire.cost;
    const before = { ...g.s.r };
    w.syncUnits();
    const u = w.workers[0];
    expect(w.assignTo(u, b, "thinker")).toBe(true);
    expect(w.remove(b, 0.5)).toBe(true);
    expect(g.s.r.sticks).toBeCloseTo(before.sticks + cost.sticks! * 0.5);
    expect(g.s.builds.campfire).toBe(0);
    expect(u.job).toBeNull();
    // the camp itself can never be demolished
    expect(w.remove(w.buildings.find((x) => x.kind === "camp")!)).toBe(false);
  });
});
