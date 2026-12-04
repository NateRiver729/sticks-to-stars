// The quest book: every step from one person with nothing to a working space program, generated from
// the game's own contents so it grows with every update. Each resource, building, technology, job,
// mineral, element, mission and milestone gets a ladder of quests, and each rung needs the one below.
// A quest, once done, stays done.
import { BUILDINGS } from "../data/buildings";
import { DESIGNS } from "../data/machines";
import { JOBS } from "../data/jobs";
import { MISSIONS } from "../data/missions";
import { ERAS, RESOURCES, RESOURCE_NAME } from "../data/resources";
import { TECHS } from "../data/techs";
import type { ResourceId } from "../data/types";
import { MATERIAL } from "../science/materials";
import { MINERALS } from "../science/minerals";
import { ELEMENTS } from "../science/elements";
import { DAY } from "../core/calendar";
import type { Game } from "./game";

/** what quests measure against, worked out once per check */
export interface QuestCtx { g: Game; jobs: Record<string, number>; kW: number; /** "kind:slot:option" for every part fitted somewhere */ parts: Set<string> }
export interface QuestDef {
  id: string;
  /** era, 0 = Survival */
  chapter: number;
  /** a heading within the chapter: "Research", "Copper", "Buildings", ... */
  group: string;
  title: string;
  desc: string;
  /** quests that must be done first */
  req: string[];
  goal: number;
  measure: (c: QuestCtx) => number;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const TECH_ERA = Object.fromEntries(TECHS.map((t) => [t.id, t.era])) as Record<string, number>;
const eraOf = (tech?: string) => (tech ? TECH_ERA[tech] ?? 0 : 0);
const lastEra = ERAS.length - 1;
/** amounts ever made: 1, 5, 10, 25, 50, 100, 250, ... up to a million */
export const MAKE_STEPS = [1, 5, 10, 25, 50, 100, 250, 500, 1e3, 2.5e3, 5e3, 1e4, 2.5e4, 5e4, 1e5, 2.5e5, 5e5, 1e6];
/** amounts held at once */
export const HOLD_STEPS = [10, 100, 1e3, 1e4, 1e5];
export const BUILD_STEPS = [1, 2, 3, 5, 10, 25, 50, 100];
export const STAFF_STEPS = [1, 3, 5, 10, 25, 50];
/** the most made in one day */
export const DAY_STEPS = [1, 10, 100, 1e3, 1e4, 1e5];
export const RECIPE_STEPS = [1, 100, 1e4];

function build(): QuestDef[] {
  const q: QuestDef[] = [];
  // ---- research ----
  for (const t of TECHS) q.push({ id: `tech:${t.id}`, chapter: t.era, group: "Research", title: `Learn ${t.name}`, desc: t.description, req: (t.requires ?? []).map((r) => `tech:${r}`), goal: 1, measure: (c) => (c.g.has(t.id) ? 1 : 0) });
  for (let e = 0; e <= lastEra; e++) {
    const all = TECHS.filter((t) => t.era === e);
    if (all.length) q.push({ id: `era:${e}`, chapter: e, group: "Research", title: `Learn every ${ERAS[e].name} technology`, desc: `All ${all.length} of them: ${all.map((t) => t.name).join(", ")}.`, req: [], goal: all.length, measure: (c) => all.filter((t) => c.g.has(t.id)).length });
  }
  // ---- making things ----
  for (const r of RESOURCES) {
    const makers = JOBS.filter((j) => j.outputs[r.id] || j.recipes?.some((x) => x.outputs[r.id]));
    const first = makers.map((j) => j.requires).filter(Boolean).sort((a, b) => eraOf(a) - eraOf(b))[0];
    const ch = makers.length ? Math.min(...makers.map((j) => eraOf(j.requires))) : 0;
    const name = RESOURCE_NAME[r.id].toLowerCase(), facts = MATERIAL[r.id as ResourceId]?.facts ?? "";
    MAKE_STEPS.forEach((n, i) => {
      const prev = i ? `make:${r.id}:${MAKE_STEPS[i - 1]}` : first ? `tech:${first}` : undefined;
      q.push({ id: `make:${r.id}:${n}`, chapter: Math.min(lastEra, ch + Math.floor(i / 6)), group: RESOURCE_NAME[r.id], title: n === 1 ? `Make your first ${name}` : `Make ${fmt(n)} ${name} in all`, desc: facts, req: prev ? [prev] : [], goal: n, measure: (c) => c.g.s.made?.[r.id] ?? 0 });
    });
    DAY_STEPS.forEach((n, i) => q.push({ id: `day:${r.id}:${n}`, chapter: Math.min(lastEra, ch + i), group: RESOURCE_NAME[r.id], title: `Make ${fmt(n)} ${name} in a single day`, desc: `A steady supply, not a lucky week: it takes enough people, tools and materials all working at once.`, req: [`make:${r.id}:${n}`], goal: n, measure: (c) => c.g.s.bestDay?.[r.id] ?? 0 }));
    HOLD_STEPS.forEach((n, i) => q.push({ id: `hold:${r.id}:${n}`, chapter: Math.min(lastEra, ch + i), group: RESOURCE_NAME[r.id], title: `Hold ${fmt(n)} ${name} at once`, desc: `Stock on hand, not just made: it takes storage and a surplus.`, req: [`make:${r.id}:${n}`], goal: n, measure: (c) => c.g.s.r[r.id] ?? 0 }));
  }
  // ---- every recipe ----
  for (const j of JOBS) for (const r of j.recipes ?? []) {
    const out = Object.keys(r.outputs)[0];
    RECIPE_STEPS.forEach((n, i) => q.push({ id: `recipe:${j.id}:${r.id}:${n}`, chapter: Math.min(lastEra, eraOf(r.requires ?? j.requires) + i), group: "Recipes", title: n === 1 ? `Make ${r.name.toLowerCase()} (${j.name.toLowerCase()})` : `Make ${fmt(n)} of ${r.name.toLowerCase()}`, desc: `${Object.keys(r.inputs).map((k) => RESOURCE_NAME[k as ResourceId]?.toLowerCase() ?? k).join(", ")} into ${RESOURCE_NAME[out as ResourceId]?.toLowerCase() ?? out}.${r.minTemp ? ` Needs ${r.minTemp} °C.` : ""}`, req: [i ? `recipe:${j.id}:${r.id}:${RECIPE_STEPS[i - 1]}` : r.requires ? `tech:${r.requires}` : j.requires ? `tech:${j.requires}` : ""].filter(Boolean), goal: n, measure: (c) => c.g.s.byRecipe?.[r.id] ?? 0 }));
  }
  // ---- machine parts ----
  for (const [kind, slots] of Object.entries(DESIGNS)) {
    const b = BUILDINGS.find((x) => x.id === kind);
    if (!b) continue;
    for (const sl of slots) sl.options.forEach((o, i) => { if (!i) return; q.push({ id: `part:${kind}:${sl.id}:${o.id}`, chapter: Math.min(lastEra, Math.max(eraOf(o.requires), eraOf(b.requires))), group: "Machine parts", title: `Fit ${o.name.toLowerCase()} to a ${b.name.toLowerCase()}`, desc: o.note, req: [`build:${kind}:1`, ...(o.requires ? [`tech:${o.requires}`] : [])], goal: 1, measure: (c) => (c.parts.has(`${kind}:${sl.id}:${o.id}`) ? 1 : 0) }); });
  }
  // ---- buildings ----
  for (const b of BUILDINGS) {
    if (b.max === 0) continue;
    const steps = BUILD_STEPS.filter((n) => !b.max || n <= b.max);
    const where = b.surface === "moon" ? " on the Moon" : "";
    steps.forEach((n, i) => q.push({ id: `build:${b.id}:${n}`, chapter: Math.min(lastEra, eraOf(b.requires) + (n >= 10 ? 1 : 0)), group: "Buildings", title: n === 1 ? `Build a ${b.name.toLowerCase()}${where}` : `Have ${n} of the ${b.name.toLowerCase()}${where}`, desc: b.description, req: [i ? `build:${b.id}:${steps[i - 1]}` : b.requires ? `tech:${b.requires}` : ""].filter(Boolean), goal: n, measure: (c) => c.g.s.builds[b.id] ?? 0 }));
  }
  // ---- people at work ----
  for (const j of JOBS) STAFF_STEPS.forEach((n, i) => q.push({ id: `staff:${j.id}:${n}`, chapter: Math.min(lastEra, eraOf(j.requires) + (n >= 10 ? 1 : 0)), group: "People at work", title: `${n} ${j.name.toLowerCase()}${n === 1 ? "" : "s"} at work${j.surface === "moon" ? " on the Moon" : ""}`, desc: `${j.verb}.`, req: [i ? `staff:${j.id}:${STAFF_STEPS[i - 1]}` : j.requires ? `tech:${j.requires}` : ""].filter(Boolean), goal: n, measure: (c) => c.jobs[j.id] ?? 0 }));
  // ---- discovery: minerals and elements ----
  // a hub each, so the tree folds a hundred minerals and elements under one branch until you open it
  const minerals = (c: QuestCtx) => Object.keys(c.g.s.known).filter((k) => k.startsWith("min:")).length;
  const elements = (c: QuestCtx) => Object.keys(c.g.s.known).filter((k) => k.startsWith("el:")).length;
  q.push({ id: "hub:minerals", chapter: 0, group: "Minerals", title: "Identify your first mineral", desc: `Naturalists study the rock samples workers bring back. There are ${MINERALS.length} to find.`, req: ["tech:natural_history"], goal: 1, measure: minerals });
  q.push({ id: "hub:elements", chapter: 2, group: "Elements", title: "Know your first element", desc: `Copper, tin, gold, lead and the rest: ${ELEMENTS.length} in all, each known once your era reaches the year it was found.`, req: ["tech:mining"], goal: 1, measure: elements });
  for (const m of MINERALS) q.push({ id: `mineral:${m.id}`, chapter: m.oreOf ? 1 : 0, group: "Minerals", title: `Identify ${m.name}`, desc: `${m.formula}. ${m.facts}`, req: ["hub:minerals"], goal: 1, measure: (c) => (c.g.s.known[`min:${m.id}`] != null ? 1 : 0) });
  for (const e of ELEMENTS) {
    const ch = e.discovered <= 0 ? 2 : e.discovered < 1700 ? 2 : e.discovered < 1800 ? 3 : e.discovered < 1880 ? 4 : e.discovered < 1940 ? 5 : 6;
    q.push({ id: `element:${e.symbol}`, chapter: ch, group: "Elements", title: `Know ${e.name} (${e.symbol})`, desc: `Element ${e.z}, ${e.mass.toFixed(2)} g/mol. ${e.discovered > 0 ? `First isolated in ${e.discovered}.` : "Known since ancient times."}`, req: ["hub:elements"], goal: 1, measure: (c) => (c.g.s.known[`el:${e.symbol}`] != null ? 1 : 0) });
  }
  // ---- missions ----
  for (const m of MISSIONS) [1, 3, 10].forEach((n, i) => { if (m.once && n > 1) return; q.push({ id: `mission:${m.id}:${n}`, chapter: Math.max(7, eraOf(m.requires)), group: "Space", title: n === 1 ? `Fly ${m.name}` : `Fly ${m.name} ${n} times`, desc: m.description, req: [i ? `mission:${m.id}:${[1, 3, 10][i - 1]}` : m.requires ? `tech:${m.requires}` : ""].filter(Boolean), goal: n, measure: (c) => c.g.s.flown[m.id] ?? 0 }); });
  // ---- milestones ----
  const levels = [...Array.from({ length: 49 }, (_, i) => i + 2), ...Array.from({ length: 30 }, (_, i) => 55 + i * 5)];
  levels.forEach((l, i) => q.push({ id: `level:${l}`, chapter: Math.min(lastEra, Math.floor(Math.log2(l))), group: "Milestones", title: `Reach level ${l}`, desc: `${l} people in the colony, each one a pair of hands and a mouth to feed.`, req: i ? [`level:${levels[i - 1]}`] : [], goal: l, measure: (c) => c.g.s.level }));
  const days = [1, 3, 7, 14, 30, 60, 100, 182, 365, 730, 1000, 1826, 3652, 7305, 18262, 36525];
  days.forEach((d, i) => q.push({ id: `days:${d}`, chapter: Math.min(lastEra, Math.floor(Math.log10(d) * 2)), group: "Milestones", title: d < 365 ? `Last ${d} day${d > 1 ? "s" : ""}` : `Last ${Math.round(d / 365.25)} year${d >= 730 ? "s" : ""}`, desc: "Keep the colony alive through every season.", req: i ? [`days:${days[i - 1]}`] : [], goal: d, measure: (c) => c.g.s.t / DAY }));
  [1, 10, 100, 1e3, 1e4].forEach((kW, i) => q.push({ id: `power:${kW}`, chapter: Math.min(lastEra, 2 + i), group: "Milestones", title: `Have ${fmt(kW)} kW of power on hand`, desc: "Water wheels, windmills, engines and power stations, all at once.", req: i ? [`power:${[1, 10, 100, 1e3, 1e4][i - 1]}`] : ["tech:water_wheel"], goal: kW, measure: (c) => c.kW }));
  [10, 25, 50, 100, 250, 500].forEach((n, i) => q.push({ id: `known:${n}`, chapter: Math.min(lastEra, i), group: "Milestones", title: `Fill ${n} pages of the encyclopedia`, desc: "Minerals identified, elements known and things studied.", req: i ? [`known:${[10, 25, 50, 100, 250, 500][i - 1]}`] : [], goal: n, measure: (c) => Object.keys(c.g.s.known).length }));
  return q;
}

export const QUESTS: QuestDef[] = build();
export const QUEST = Object.fromEntries(QUESTS.map((x) => [x.id, x])) as Record<string, QuestDef>;
export const QUEST_GROUPS = [...new Set(QUESTS.map((x) => x.group))];
/** the quests each quest opens */
export const QUEST_CHILDREN: Record<string, string[]> = {};
for (const d of QUESTS) for (const r of d.req) (QUEST_CHILDREN[r] ??= []).push(d.id);

export function isDone(g: Game, id: string) { return g.s.quests?.[id] != null; }
/** all its quests before it are done */
export function isOpen(g: Game, d: QuestDef) { return d.req.every((r) => !QUEST[r] || isDone(g, r)); }
export function progress(c: QuestCtx, d: QuestDef) { return isDone(c.g, d.id) ? 1 : Math.min(1, d.measure(c) / d.goal); }

/** Mark every quest that is open and reached; returns the ones just finished. A finished quest can open
 *  the next rung, so it goes round until nothing more changes. */
export function checkQuests(c: QuestCtx): QuestDef[] {
  const s = c.g.s, done: QuestDef[] = [];
  s.quests ??= {};
  for (let pass = 0; pass < 20; pass++) {
    let more = false;
    for (const d of QUESTS) {
      if (s.quests[d.id] != null || !isOpen(c.g, d)) continue;
      if (d.measure(c) >= d.goal) { s.quests[d.id] = s.t; done.push(d); more = true; }
    }
    if (!more) break;
  }
  return done;
}
