// Source checks for the science database: the numbers must agree with the references they cite,
// formulas must parse, reactions must balance, and the sky must match real astronomical events.
import { describe, it, expect } from "vitest";
import { ELEMENTS, ELEMENT } from "../src/science/elements";
import { MINERALS } from "../src/science/minerals";
import { MATERIALS, MATERIAL } from "../src/science/materials";
import { PROCESSES } from "../src/science/processes";
import { parseFormula, molarMass, massPercent, balanced } from "../src/science/chem";
import { RESOURCES } from "../src/data/resources";
import { JOBS } from "../src/data/jobs";
import { NODE_KINDS } from "../src/data/nodes";
import { LOCATIONS } from "../src/data/locations";
import { dayLength, moment, DAY } from "../src/core/calendar";
import { nextPhase, sunEq, toHorizon, moonPhase } from "../src/science/sky";
import { FOOD_PER_PERSON, MOON_AIR } from "../src/game/game";

describe("elements", () => {
  it("has all 118, numbered 1 to 118, with unique symbols", () => {
    expect(ELEMENTS.length).toBe(118);
    ELEMENTS.forEach((e, i) => expect(e.z).toBe(i + 1));
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
  });
  it("matches IUPAC standard atomic weights and CRC melting points", () => {
    const w: [string, number][] = [["H", 1.008], ["C", 12.011], ["O", 15.999], ["Fe", 55.845], ["Cu", 63.546], ["Au", 196.966569], ["U", 238.02891]];
    for (const [s, m] of w) expect(ELEMENT[s].mass, s).toBeCloseTo(m, 3);
    expect(ELEMENT.Fe.melt!).toBeGreaterThan(1805); expect(ELEMENT.Fe.melt!).toBeLessThan(1815); // 1811 K
    expect(ELEMENT.Cu.melt!).toBeCloseTo(1357.77, 0);
    expect(ELEMENT.W.melt!).toBeGreaterThan(3680); // tungsten, highest of the metals
  });
  it("knows what is solid, liquid and gas at room temperature", () => {
    for (const s of ["H", "He", "N", "O", "F", "Ne", "Cl", "Ar", "Kr", "Xe", "Rn"]) expect(ELEMENT[s].phase, s).toBe("gas");
    for (const s of ["Hg", "Br"]) expect(ELEMENT[s].phase, s).toBe("liquid");
    for (const s of ["Fe", "C", "Si", "Ga", "Au"]) expect(ELEMENT[s].phase, s).toBe("solid");
  });
  it("puts oxygen and silicon at the top of the crust", () => {
    const top = [...ELEMENTS].filter((e) => e.crust != null).sort((a, b) => b.crust! - a.crust!).slice(0, 2).map((e) => e.symbol);
    expect(top).toEqual(["O", "Si"]);
  });
});

describe("minerals", () => {
  it("every formula parses into real elements", () => {
    for (const m of MINERALS) for (const el of Object.keys(parseFormula(m.formula))) expect(ELEMENT[el], `${m.id}: ${el}`).toBeTruthy();
  });
  it("element percentages match the published Webmineral figures", () => {
    for (const m of MINERALS) {
      const [el, pct] = m.check;
      expect(Math.abs(massPercent(m.formula)[el] - pct), `${m.id} ${el}`).toBeLessThan(0.1);
    }
  });
  it("molar masses come out right for well-known compounds", () => {
    expect(molarMass("H2O")).toBeCloseTo(18.015, 2);
    expect(molarMass("CaCO3")).toBeCloseTo(100.086, 2);
    expect(molarMass("CaSO4·2H2O")).toBeCloseTo(172.17, 1);
    expect(molarMass("Cu2CO3(OH)2")).toBeCloseTo(221.11, 1);
  });
  it("has sensible hardness and density, and is found somewhere real", () => {
    const nodes = new Set(NODE_KINDS.map((n) => n.id as string));
    for (const m of MINERALS) {
      expect(m.mohs[0] >= 1 && m.mohs[1] <= 10 && m.mohs[0] <= m.mohs[1], m.id).toBe(true);
      expect(m.density > 0.5 && m.density < 22, m.id).toBe(true);
      for (const n of m.found) expect(nodes.has(n), `${m.id} in ${n}`).toBe(true);
      expect(m.source.length, m.id).toBeGreaterThan(5);
    }
    expect(new Set(MINERALS.map((m) => m.id)).size).toBe(MINERALS.length);
  });
});

describe("materials", () => {
  it("describes every resource", () => {
    for (const r of RESOURCES) expect(MATERIAL[r.id], r.id).toBeTruthy();
    expect(MATERIALS.length).toBe(RESOURCES.length);
  });
  it("makeups add up to 100%", () => {
    for (const m of MATERIALS) if (m.makeup.length) expect(Math.abs(m.makeup.reduce((a, [, p]) => a + p, 0) - 100), m.res).toBeLessThan(1.01);
  });
  it("gives a person a realistic daily food and oxygen need", () => {
    const foodKg = FOOD_PER_PERSON * DAY * MATERIAL.food.kgPerUnit; // about 1.7 kg of food a day
    expect(foodKg).toBeGreaterThan(1.2); expect(foodKg).toBeLessThan(2.5);
    const o2Kg = MOON_AIR * DAY * MATERIAL.oxygen.kgPerUnit; // NASA: 0.84 kg a day
    expect(Math.abs(o2Kg - 0.84) / 0.84).toBeLessThan(0.1);
  });
  it("cites a source for everything you can hold", () => {
    for (const m of MATERIALS) if (m.kgPerUnit > 0 && m.res !== "parts") expect(m.source.length, m.res).toBeGreaterThan(5);
  });
});

describe("chemistry", () => {
  it("every reaction balances", () => {
    for (const p of PROCESSES) expect(balanced(p.equation), `${p.id}: ${p.equation}`).toBe(true);
    expect(balanced("H2 + O2 -> H2O")).toBe(false);
  });
  it("every process is done by a real job", () => {
    const jobs = new Set(JOBS.map((j) => j.id));
    for (const p of PROCESSES) for (const j of p.jobs) expect(jobs.has(j), `${p.id}: ${j}`).toBe(true);
  });
});

describe("climate and calendar", () => {
  it("every location has twelve months of data and a source", () => {
    for (const l of LOCATIONS) {
      expect(l.tempC.length, l.id).toBe(12);
      expect(l.wetDays.length, l.id).toBe(12);
      expect(Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180).toBe(true);
      expect(l.source.length).toBeGreaterThan(10);
    }
  });
  it("has real day lengths (sunrise equation)", () => {
    const hours = (lat: number, doy: number) => dayLength(lat, doy).daylight * 24;
    expect(hours(51.5, 171)).toBeGreaterThan(16.3); expect(hours(51.5, 171)).toBeLessThan(16.9); // London, June solstice: 16 h 38 min
    expect(hours(51.5, 354)).toBeGreaterThan(7.6); expect(hours(51.5, 354)).toBeLessThan(8.1); // December: 7 h 50 min
    expect(Math.abs(hours(0, 100) - 12.1)).toBeLessThan(0.15); // equator: about 12 h 7 min all year
    expect(hours(62, 171)).toBeGreaterThan(19.5); // Yakutsk white nights
  });
  it("names seasons by hemisphere, and wet and dry in the tropics", () => {
    const july = (loc: string) => moment({ t: 105 * DAY, seed: 1, loc }); // 20 March + 105 days = 3 July
    expect(july("thames").seasonName).toBe("Summer");
    expect(july("outback").seasonName).toBe("Winter");
    expect(["Wet season", "Dry season"]).toContain(july("rift").seasonName);
  });
  it("is cold in a Siberian January and hot in a Luxor July", () => {
    const afternoon = (0.6 - 7 / 24) * DAY; // the clock starts at 07:00
    const jan = 302 * DAY + afternoon, jul = 120 * DAY + afternoon;
    expect(moment({ t: jan, seed: 3, loc: "taiga" }).kelvin - 273.15).toBeLessThan(-20);
    expect(moment({ t: jul, seed: 3, loc: "nile" }).kelvin - 273.15).toBeGreaterThan(32);
  });
});

describe("the sky", () => {
  it("puts the full and new moons of March 2026 on the right days", () => {
    // full moon 3 March 2026 11:38 UTC (a total lunar eclipse); new moon 19 March 2026 01:23 UTC (USNO)
    const full = nextPhase(Date.UTC(2026, 1, 25), 0.5), nw = nextPhase(Date.UTC(2026, 2, 10), 0);
    expect(Math.abs(full - Date.UTC(2026, 2, 3, 11, 38)) / 3.6e6).toBeLessThan(12);
    expect(Math.abs(nw - Date.UTC(2026, 2, 19, 1, 23)) / 3.6e6).toBeLessThan(12);
    expect(moonPhase(Date.UTC(2026, 2, 3, 12)).lit).toBeGreaterThan(0.98);
  });
  it("has the Sun at the solstice declination and the right noon height", () => {
    expect(sunEq(Date.UTC(2026, 5, 21, 8, 24)).dec).toBeCloseTo(23.44, 1);
    // London at local noon on the March equinox: 90 - 51.5 = 38.5 degrees
    const noon = Date.UTC(2026, 2, 20, 12, 7);
    expect(Math.abs(toHorizon(sunEq(noon), noon, 51.5, -0.13).alt - 38.5)).toBeLessThan(1.2);
  });
  it("keeps Polaris at the height of your latitude", () => {
    const t = Date.UTC(2026, 6, 1, 22);
    expect(Math.abs(toHorizon({ ra: 2.53 * 15, dec: 89.264 }, t, 51.5, 0).alt - 51.5)).toBeLessThan(1);
  });
});
