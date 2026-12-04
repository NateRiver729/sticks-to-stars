// The quest book's pages. Like the great modpack quest books: a list of chapters down the side, each
// chapter one page of quests joined by lines, several open at once, and every quest saying why it
// matters. The first page is laid out by hand; the rest follow the game's own eras:
//   First steps → for each era, "the road" (its technologies and the first of everything they open)
//   and "mastery" (the long ladders: make more, hold more, staff more) → minerals and elements.
import { CHAPTERS } from "../data/questnames";
import { QUEST, QUESTS, QUEST_CHILDREN, FIRST_STEPS, type QuestDef } from "./questbook";
import { MAIN_TECHS } from "./mainline";
import { ERAS, RESOURCE_NAME } from "../data/resources";
import { TECHS } from "../data/techs";
import { BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import type { ResourceId } from "../data/types";
import { ELEMENTS } from "../science/elements";

export interface QuestPage {
  id: string;
  title: string;
  /** one line under the title */
  sub: string;
  era: number;
  quests: string[];
  /** grid position of each quest (columns left to right, rows top to bottom) */
  at: Record<string, { x: number; y: number }>;
  /** headings drawn on the page (difficulty tiers), in grid units */
  labels?: { x: number; y: number; text: string; sub?: string; /** a banner over this quest */ of?: string }[];
  /** lines to draw, from → to, both on this page */
  edges: [string, string][];
  cols: number;
  rows: number;
}

// the road: each technology, the one gathering quest before it, the first of everything it opens, and
// the era's goal. Everything that counts higher (make 5, 10, 25...) is mastery.
const roadOf = (q: QuestDef) => q.id.startsWith("tech:") || q.id.startsWith("prep:") || q.id.startsWith("part:") || q.id.startsWith("era:") || q.id.startsWith("start:") || q.id.startsWith("ms:") || /^(make|build|staff|recipe|mission):.*:1$/.test(q.id);

/** Prestige: how much a quest is worth, from its difficulty and how much rides on it. Every quest has one
 *  of five ranks, each with its own frame: 1 Common, 2 Notable, 3 Major, 4 Epic, 5 Legendary. */
export type Prestige = 1 | 2 | 3 | 4 | 5;
export const PRESTIGE_NAME = ["", "Common", "Notable", "Major", "Epic", "Legendary"] as const;
export const PRESTIGE_WHY = ["", "A small step.", "Opens something new, or takes real effort.", "A real milestone: a technology, a big stock, a long stretch.", "Hard and important: a dear technology, the main line, a huge goal.", "A turning point: an era finished, a flight made."] as const;
let _prest: Record<string, Prestige> | null = null;
export function prestigeOf(id: string): Prestige {
  if (!_prest) {
    _prest = {};
    const leads: Record<string, number> = {};
    for (const q of QUESTS) for (const r of q.req) leads[r] = (leads[r] ?? 0) + 1;
    // the dearest fifth of each era's technologies are Epic
    const dear = new Set<string>();
    const eras = new Map<number, typeof TECHS>();
    for (const t of TECHS) (eras.get(t.era) ?? eras.set(t.era, []).get(t.era)!).push(t);
    for (const ts of eras.values()) { const by = [...ts].sort((a, b) => (b.cost.knowledge ?? 0) - (a.cost.knowledge ?? 0)); by.slice(0, Math.max(1, Math.round(by.length / 5))).forEach((t) => dear.add(t.id)); }
    const mag = (n: number, steps: number[]) => 1 + steps.filter((v) => n >= v).length;
    for (const q of QUESTS) {
      const [k, what, n] = q.id.split(":"), num = Number(n);
      let p: number;
      if (k === "era" || k === "mission" || q.id === "fs:camp") p = 5;
      else if (k === "start") p = 4;
      else if (k === "ms") p = what === "days" && num >= 36525 ? 5 : what === "bodies" && num >= 26 ? 4 : 3;
      else if (k === "tech") p = MAIN_TECHS.includes(what) || dear.has(what) ? 4 : 3;
      else if (k === "prep") p = MAIN_TECHS.includes(what) ? 2 : 1;
      else if (k === "make") p = mag(num, [1e3, 1e5]);
      else if (k === "hold") p = mag(num, [1e3, 1e5]) + 0;
      else if (k === "day") p = mag(num, [1, 1e3, 1e5]);
      else if (k === "build" || k === "staff" || k === "recipe") p = num <= 1 ? 2 : num >= 25 ? 3 : 2;
      else if (k === "part") p = 2;
      else if (k === "level") p = mag(Number(what), [3, 10, 50, 200]);
      else if (k === "days") p = mag(Number(what), [365, 3652, 36525]);
      else if (k === "hub") p = 3;
      else p = 1;
      // a quest many others wait on is worth a step more
      if ((leads[q.id] ?? 0) >= 6 && p < 4) p++;
      _prest[q.id] = Math.max(1, Math.min(5, p)) as Prestige;
    }
  }
  return _prest[id] ?? 1;
}
const TECH = Object.fromEntries(TECHS.map((t) => [t.id, t]));

function pageFor(q: QuestDef): string {
  if (q.group === "First steps") return "first";
  if (q.id === "hub:minerals" || q.id.startsWith("mineral:")) return "minerals";
  if (q.id === "hub:elements" || q.id.startsWith("element:")) return "elements";
  return roadOf(q) ? `road:${q.chapter}` : `more:${q.chapter}`;
}
export const PAGE_OF: Record<string, string> = Object.fromEntries(QUESTS.map((q) => [q.id, pageFor(q)]));

/** Layered layout: a quest sits one column right of the furthest quest it needs on the same page. Rows
 *  are ordered so lines run as straight as they can (each quest near the average row of what it needs). */
function layered(ids: string[]): QuestPage["at"] {
  const on = new Set(ids), col: Record<string, number> = {};
  const parents = (id: string) => [...QUEST[id].req, ...(QUEST[id].links ?? [])].filter((r) => on.has(r));
  const depth = (id: string, seen = 0): number => {
    if (col[id] != null) return col[id];
    if (seen > 400) return 0;
    const ps = parents(id);
    return (col[id] = ps.length ? 1 + Math.max(...ps.map((p) => depth(p, seen + 1))) : 0);
  };
  for (const id of ids) depth(id);
  const byCol: string[][] = [];
  for (const id of ids) (byCol[col[id]] ??= []).push(id);
  const row: Record<string, number> = {};
  // first column: technologies first (in main-line order), then by heading, then ladders in order
  const mainAt = (id: string) => { const i = MAIN_TECHS.indexOf(id.slice(5)); return id.startsWith("tech:") ? (i < 0 ? 500 : i) : 1000; };
  const base = (a: string, b: string) => mainAt(a) - mainAt(b) || QUEST[a].group.localeCompare(QUEST[b].group) || QUEST[a].goal - QUEST[b].goal || a.localeCompare(b);
  byCol.forEach((c, i) => {
    if (!c) return;
    if (i === 0) c.sort(base);
    else {
      const bary = (id: string) => { const ps = parents(id); return ps.length ? ps.reduce((s, p) => s + row[p], 0) / ps.length : 0; };
      c.sort((a, b) => bary(a) - bary(b) || base(a, b));
    }
    // keep each quest as close as it can to the row of what it needs, without two in one cell
    let next = 0;
    for (const id of c) {
      const ps = parents(id);
      const want = i && ps.length ? Math.round(ps.reduce((s, p) => s + row[p], 0) / ps.length) : next;
      row[id] = Math.max(next, want);
      next = row[id] + 1;
    }
  });
  return Object.fromEntries(ids.map((id) => [id, { x: col[id], y: row[id] }]));
}

/** An era's page, built like First steps but bigger: its technologies split into difficulty tiers from
 *  cheap to dear, left to right. In each tier every technology has its gathering quest just before it and
 *  the first of everything it opens just after; the era's goal waits at the far right. */
function eraPage(ids: string[]): { at: QuestPage["at"]; labels: NonNullable<QuestPage["labels"]>; links: [string, string][] } {
  const on = new Set(ids), techs = ids.filter((id) => id.startsWith("tech:"));
  const cost = (id: string) => TECH[id.slice(5)]?.cost.knowledge ?? 0;
  const depth: Record<string, number> = {};
  const dOf = (id: string): number => depth[id] ?? (depth[id] = Math.max(0, ...QUEST[id].req.filter((r) => on.has(r) && r.startsWith("tech:")).map((r) => dOf(r) + 1)));
  // tiers by cost, then pushed right so nothing sits in an earlier tier than a technology it needs here
  const T = Math.max(1, Math.min(5, Math.ceil(techs.length / 5)));
  const byCost = [...techs].sort((a, b) => cost(a) - cost(b) || a.localeCompare(b));
  const tier: Record<string, number> = {};
  byCost.forEach((t, i) => (tier[t] = Math.floor((i * T) / byCost.length)));
  for (const t of [...techs].sort((a, b) => dOf(a) - dOf(b))) for (const r of QUEST[t].req) if (on.has(r)) tier[t] = Math.max(tier[t], tier[r]);
  // what hangs off each technology: the first of everything it opens (or what those need)
  const anchor: Record<string, string | null> = {};
  const anc = (id: string, n = 0): string | null => {
    if (anchor[id] !== undefined) return anchor[id];
    if (n > 50) return null;
    let best: string | null = null;
    for (const r of QUEST[id].req) {
      const a = r.startsWith("tech:") && on.has(r) ? r : on.has(r) ? anc(r, n + 1) : null;
      if (a && (!best || tier[a] > tier[best] || (tier[a] === tier[best] && dOf(a) > dOf(best)))) best = a;
    }
    return (anchor[id] = best);
  };
  const kids: Record<string, string[]> = {}, loose: string[] = [];
  const KIND = ["build", "staff", "make", "recipe", "part", "mission"];
  for (const id of ids) {
    if (id.startsWith("tech:") || id.startsWith("prep:") || id.startsWith("era:") || id.startsWith("start:")) continue;
    const a = anc(id);
    if (a) (kids[a] ??= []).push(id); else loose.push(id);
  }
  const order = (a: string, b: string) => KIND.indexOf(a.split(":")[0]) - KIND.indexOf(b.split(":")[0]) || a.localeCompare(b);
  const at: QuestPage["at"] = {}, labels: NonNullable<QuestPage["labels"]> = [];
  // the way in, alone at the far left
  const start = ids.find((id) => id.startsWith("start:"));
  let x0 = start ? 2 : 0;
  // anything already open from before (no technology of this era behind it) gets a short column first
  if (loose.length) {
    loose.sort(order).forEach((id, i) => (at[id] = { x: x0 + (i % 2), y: Math.floor(i / 2) }));
    x0 += 3;
  }
  const lastTier = Math.max(0, ...techs.map((t) => tier[t]));
  for (let k = 0; k <= lastTier; k++) {
    const list = techs.filter((t) => tier[t] === k).sort((a, b) => dOf(a) - dOf(b) || cost(a) - cost(b) || a.localeCompare(b));
    if (!list.length) continue;
    let y = 0;
    for (const t of list) {
      const prep = `prep:${t.slice(5)}`, ks = (kids[t] ?? []).sort(order);
      if (on.has(prep)) at[prep] = { x: x0, y };
      at[t] = { x: x0 + 1, y };
      ks.forEach((id, i) => (at[id] = { x: x0 + 2 + (i % 2), y: y + Math.floor(i / 2) }));
      y += Math.max(1, Math.ceil(ks.length / 2));
    }
    x0 += 4;
  }
  // the era's goal at the far right, fed by the last tier
  const goal = ids.find((id) => id.startsWith("era:"));
  const links: [string, string][] = [];
  if (start) {
    // the start feeds the first technologies of the page, and sits level with them
    const first = techs.filter((t) => tier[t] === 0);
    const heads = first.map((t) => (at[`prep:${t.slice(5)}`] ? `prep:${t.slice(5)}` : t)).filter((h) => at[h]);
    const ys = heads.map((h) => at[h].y);
    at[start] = { x: 0, y: ys.length ? Math.round((Math.min(...ys) + Math.max(...ys)) / 2) : 0 };
    labels.push({ x: 0, y: at[start].y, text: "Start", of: start });
    for (const h of heads) links.push([start, h]);
    for (const id of loose) links.push([start, id]);
  }
  if (goal) {
    const last = techs.filter((t) => tier[t] === lastTier);
    const ys = last.map((t) => at[t].y);
    at[goal] = { x: x0, y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) };
    for (const t of last) links.push([t, goal]);
    labels.push({ x: at[goal].x, y: at[goal].y, text: "End", of: goal });
  }
  return { at, labels, links };
}

/** A tall page folds into side-by-side bands, cut only between rows that no line crosses. */
function band(ids: string[], pos: QuestPage["at"], edges: [string, string][]): QuestPage["at"] {
  const rows = Math.max(...ids.map((id) => pos[id].y)) + 1;
  const cols = Math.max(...ids.map((id) => pos[id].x)) + 1;
  // aim for a page about twice as wide as it is tall (a cell is ~96 wide, ~84 tall)
  const nb = Math.max(1, Math.round(Math.sqrt((1.8 * 84 * rows) / (96 * (cols + 1)))));
  if (nb < 2) return pos;
  const target = Math.ceil(rows / nb);
  // a cut after row r is clean if no edge spans it
  const crossing = new Array(rows).fill(0);
  for (const [a, b] of edges) { const lo = Math.min(pos[a].y, pos[b].y), hi = Math.max(pos[a].y, pos[b].y); for (let r = lo; r < hi; r++) crossing[r]++; }
  const bands = Math.ceil(rows / target), size = rows / bands, cuts: number[] = [];
  for (let k = 1; k < bands; k++) {
    const want = Math.round(k * size);
    // the cut near the target crossed by fewest lines (clean if it can be)
    let best = -1;
    for (let d = 0; d < size * 0.45; d++) for (const r of [want - 1 + d, want - 1 - d]) {
      if (r <= (cuts.at(-1) ?? -1) || r >= rows - 1) continue;
      if (best < 0 || crossing[r] < crossing[best]) best = r;
    }
    if (best >= 0) cuts.push(best);
  }
  const out: QuestPage["at"] = {};
  for (const id of ids) {
    const p = pos[id], b = cuts.filter((c) => p.y > c).length, top = b ? cuts[b - 1] + 1 : 0;
    out[id] = { x: p.x + b * (cols + 1), y: p.y - top };
  }
  return out;
}

/** where an element sits in the periodic table (group 1–18 as x, period as y; the f-block below) */
export function tableCell(z: number): { x: number; y: number } {
  const starts = [1, 3, 11, 19, 37, 55, 87, 119];
  const p = starts.findIndex((s, i) => z >= s && z < starts[i + 1]);
  const o = z - starts[p];
  if (p === 0) return { x: z === 1 ? 0 : 17, y: 0 };
  if (p <= 2) return { x: o < 2 ? o : o + 10, y: p };
  if (p <= 4) return { x: o, y: p };
  if (o < 2) return { x: o, y: p };
  if (o < 17) return { x: o + 1, y: p + 3.4 }; // lanthanides and actinides, in their own rows below
  return { x: o - 14, y: p };
}

function makePage(id: string, title: string, sub: string, era: number, ids: string[], at?: QuestPage["at"], hubLines = true): QuestPage {
  const on = new Set(ids);
  const edges: [string, string][] = [];
  for (const q of ids) for (const r of [...QUEST[q].req, ...(QUEST[q].links ?? [])]) if (on.has(r) && (hubLines || !r.startsWith("hub:"))) edges.push([r, q]);
  const road = id.startsWith("road:");
  let pos = at, labels: QuestPage["labels"];
  let shown = edges;
  if (road) {
    const e = eraPage(ids);
    pos = e.at; labels = e.labels;
    // a gathering quest's line runs into its technology, not in from the technologies before it
    shown = [...edges.filter(([, b]) => !b.startsWith("prep:")), ...e.links];
  }
  pos ??= band(ids, layered(ids), edges);
  if (id === "first") labels = [{ x: pos["make:sticks:1"].x, y: pos["make:sticks:1"].y, text: "Start", of: "make:sticks:1" }, { x: pos["fs:camp"].x, y: pos["fs:camp"].y, text: "End", of: "fs:camp" }];
  const ps = Object.values(pos);
  return { id, title, sub, era, quests: ids, at: pos, labels, edges: shown, cols: Math.max(0, ...ps.map((p) => p.x)) + 1, rows: Math.max(0, ...ps.map((p) => p.y)) + 1 };
}

export const PAGES: QuestPage[] = (() => {
  const out: QuestPage[] = [];
  const by: Record<string, string[]> = {};
  for (const q of QUESTS) (by[PAGE_OF[q.id]] ??= []).push(q.id);
  out.push(makePage("first", "First steps", "One person with nothing, to a working camp", 0, by.first, Object.fromEntries(FIRST_STEPS.map((f) => [f.id, { x: f.at[0], y: f.at[1] }]))));
  ERAS.forEach((e, i) => {
    if (by[`road:${i}`]) out.push(makePage(`road:${i}`, CHAPTERS[i]?.name ?? e.name, `${e.name}: from ${CHAPTERS[i]?.start ?? "the start"} to ${CHAPTERS[i]?.end ?? "the end"}. Bigger frames are worth more`, i, by[`road:${i}`]));
    if (i === 0 && by.minerals) {
      const ms = by.minerals.filter((m) => m !== "hub:minerals").sort((a, b) => QUEST[a].title.localeCompare(QUEST[b].title));
      out.push(makePage("minerals", "Minerals", "Every rock sample your naturalists can name", 0, by.minerals, { "hub:minerals": { x: 0, y: 0 }, ...Object.fromEntries(ms.map((m, k) => [m, { x: 1 + (k % 8), y: Math.floor(k / 8) }])) }, false));
    }
    if (by[`more:${i}`]) out.push(makePage(`more:${i}`, `${e.name}: mastery`, "Optional: the long ladders past what the era needs. Make, hold, build and staff far more", i, by[`more:${i}`]));
    if (i === 2 && by.elements) {
      const at: QuestPage["at"] = { "hub:elements": { x: 0, y: 8.4 } };
      for (const e of ELEMENTS) if (QUEST[`element:${e.symbol}`]) { const c = tableCell(e.z); at[`element:${e.symbol}`] = { x: c.x + 1, y: c.y }; }
      out.push(makePage("elements", "Elements", "The periodic table, element by element", 2, by.elements, at, false));
    }
  });
  return out;
})();
export const PAGE: Record<string, QuestPage> = Object.fromEntries(PAGES.map((p) => [p.id, p]));

// ---- why each quest matters, worked out from what uses what ----
const lower = (r: string) => (RESOURCE_NAME[r as ResourceId] ?? r).toLowerCase();
const list = (xs: string[], n = 3) => (xs.length > n ? `${xs.slice(0, n).join(", ")} and ${xs.length - n} more` : xs.join(xs.length === 2 ? " and " : ", "));
const USED_BY: Record<string, string[]> = {};
for (const t of TECHS) for (const k of Object.keys(t.cost)) if (k !== "knowledge") (USED_BY[k] ??= []).push(t.name);
for (const b of BUILDINGS) for (const k of Object.keys(b.cost ?? {})) (USED_BY[k] ??= []).push(`the ${b.name.toLowerCase()}`);
for (const j of JOBS) for (const r of j.recipes ?? []) for (const k of Object.keys(r.inputs)) (USED_BY[k] ??= []).push(r.name.toLowerCase());
for (const k of Object.keys(USED_BY)) USED_BY[k] = [...new Set(USED_BY[k])];

/** One or two plain sentences: what this quest is for and what it leads to. */
export function whyOf(id: string): string {
  const q = QUEST[id];
  if (!q) return "";
  const [kind, a] = id.split(":");
  const leads = (QUEST_CHILDREN[id] ?? []).filter((k) => PAGE_OF[k] === PAGE_OF[id]).length;
  const tail = leads ? ` Opens ${leads} more quest${leads === 1 ? "" : "s"} on this page.` : "";
  if (kind === "tech") {
    const t = TECH[a];
    const opens = [...BUILDINGS.filter((b) => b.requires === a).map((b) => b.name), ...JOBS.filter((j) => j.requires === a).map((j) => j.name)];
    const next = TECHS.filter((x) => x.requires?.includes(a)).map((x) => x.name);
    const main = MAIN_TECHS.includes(a) ? "On the main line to Mars. " : "";
    return `${main}${opens.length ? `Opens ${list(opens)}. ` : ""}${next.length ? `Leads to ${list(next)}.` : t ? "" : ""}`.trim() + tail;
  }
  if (kind === "make" || kind === "hold" || kind === "day") {
    const used = USED_BY[a] ?? [];
    return (used.length ? `${RESOURCE_NAME[a as ResourceId] ?? a} goes into ${list(used)}.` : `${RESOURCE_NAME[a as ResourceId] ?? a} is kept for later eras.`) + tail;
  }
  if (kind === "build") {
    const jobs = JOBS.filter((j) => j.stations?.includes(a)).map((j) => j.name.toLowerCase());
    return (jobs.length ? `Where ${list(jobs)}${jobs.length === 1 ? " works" : "s work"}.` : "") + tail;
  }
  if (kind === "prep") { const t = TECH[a]; return `Everything ${t?.name ?? a} costs, in store at once${MAIN_TECHS.includes(a) ? ". It's on the main line to Mars" : ""}. Opens as soon as ${t?.name ?? "the technology"} can be researched.`; }
  if (kind === "era") return `The end of ${CHAPTERS[Number(a)]?.name ?? "this line"}: every one of its technologies learned. ${CHAPTERS[Number(a) + 1] ? `It opens ${CHAPTERS[Number(a) + 1].name}.` : "The end of the road."}`;
  if (kind === "start") return `${CHAPTERS[Number(a)]?.startWhy ?? ""} Everything on this page follows from here.`;
  if (kind === "ms") return q.desc;
  if (kind === "staff") return `More hands on this job means more of what it makes.${tail}`;
  if (kind === "recipe") return `A new way to make ${lower(Object.keys(JOBS.flatMap((j) => j.recipes ?? []).find((r) => r.id === id.split(":")[2])?.outputs ?? {})[0] ?? "")}.${tail}`;
  if (kind === "mission") return `Each flight teaches what the next one needs.${tail}`;
  if (kind === "level") return `Every level brings one more person to camp.${tail}`;
  return tail.trim();
}

/** The page to open the book on: the first page with quests open and not done. */
export function currentPage(done: (id: string) => boolean, open: (q: QuestDef) => boolean): QuestPage {
  return PAGES.find((p) => p.quests.some((id) => !done(id) && open(QUEST[id]))) ?? PAGES[0];
}
