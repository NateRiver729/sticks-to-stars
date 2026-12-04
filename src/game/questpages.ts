// The quest book's pages. Like the great modpack quest books: a list of chapters down the side, each
// chapter one page of quests joined by lines, several open at once, and every quest saying why it
// matters. The first page is laid out by hand; the rest follow the game's own eras:
//   First steps → for each era, "the road" (its technologies and the first of everything they open)
//   and "mastery" (the long ladders: make more, hold more, staff more) → minerals and elements.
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
  /** lines to draw, from → to, both on this page */
  edges: [string, string][];
  cols: number;
  rows: number;
}

// how much of each thing an era's technologies and buildings ask for at most: making that much is
// progression (it's on the road); making more than that is mastery
const NEED: Record<string, number[]> = {};
for (const t of TECHS) for (const [k, v] of Object.entries(t.cost)) { const a = (NEED[k] ??= []); a[t.era] = Math.max(a[t.era] ?? 0, v!); }
for (const b of BUILDINGS) { const e = TECHS.find((t) => t.id === b.requires)?.era ?? 0; for (const [k, v] of Object.entries(b.cost ?? {})) { const a = (NEED[k] ??= []); a[e] = Math.max(a[e] ?? 0, v!); } }
const needUpTo = (r: string, era: number) => Math.max(0, ...(NEED[r] ?? []).slice(0, era + 1).map((x) => x ?? 0));
const roadOf = (q: QuestDef) => {
  if (q.id.startsWith("tech:") || q.id.startsWith("part:") || q.id.startsWith("prep:") || /^(make|build|staff|recipe|mission):.*:1$/.test(q.id)) return true;
  const m = /^(make|hold|day):([^:]+):(\d+(?:\.\d+)?(?:e\d+)?)$/.exec(q.id);
  if (m) {
    // enough to build and research everything this era asks for, with a margin, is progression
    const need = needUpTo(m[2], q.chapter), n = Number(m[3]);
    if (m[1] === "make") return n <= Math.max(1e4, need * 5);
    if (m[1] === "hold") return n <= Math.max(1000, need);
    return n <= Math.max(100, need / 5);
  }
  // more of a building and more people on a job are part of getting going; each level brings a person
  if (/^build:.*:(2|3|5|10)$/.test(q.id) || /^staff:.*:(3|5|10)$/.test(q.id) || q.id.startsWith("bprep:") || q.id.startsWith("level:") || /^recipe:.*:100$/.test(q.id)) return true;
  return false;
};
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

/** A road page: one row per technology, the tech first and the first of everything it opens beside it,
 *  rows in the order you'd learn them. Tall pages fold into side-by-side columns of rows. */
function roadRows(ids: string[]): QuestPage["at"] {
  const on = new Set(ids), techs = ids.filter((id) => id.startsWith("tech:"));
  const depth: Record<string, number> = {};
  const dOf = (id: string): number => depth[id] ?? (depth[id] = Math.max(0, ...QUEST[id].req.filter((r) => on.has(r) && r.startsWith("tech:")).map((r) => dOf(r) + 1)));
  const mainAt = (id: string) => { const i = MAIN_TECHS.indexOf(id.slice(5)); return i < 0 ? 999 : i; };
  techs.sort((a, b) => dOf(a) - dOf(b) || mainAt(a) - mainAt(b) || a.localeCompare(b));
  // each other quest hangs off the latest tech on this page that it (or what it needs) depends on
  const anchor: Record<string, string | null> = {};
  const anc = (id: string, n = 0): string | null => {
    if (anchor[id] !== undefined) return anchor[id];
    if (n > 50) return null;
    let best: string | null = null;
    for (const r of QUEST[id].req) {
      const a = r.startsWith("tech:") && on.has(r) ? r : on.has(r) ? anc(r, n + 1) : null;
      if (a && (!best || techs.indexOf(a) > techs.indexOf(best))) best = a;
    }
    return (anchor[id] = best);
  };
  const kids: Record<string, string[]> = {}, loose: string[] = [];
  for (const id of ids) if (!id.startsWith("tech:")) { const a = anc(id); if (a) (kids[a] ??= []).push(id); else loose.push(id); }
  const KIND = ["bprep", "build", "staff", "make", "hold", "day", "recipe", "part", "mission", "level"];
  // by kind, then by what it's about, then up the ladder
  const order = (a: string, b: string) => KIND.indexOf(a.split(":")[0]) - KIND.indexOf(b.split(":")[0]) || (a.split(":")[1] ?? "").localeCompare(b.split(":")[1] ?? "") || QUEST[a].goal - QUEST[b].goal || a.localeCompare(b);
  // a row reads left to right: what to gather, the technology, then everything it opens
  const preps = (t: string) => ids.filter((id) => id.startsWith(`prep:${t.slice(5)}:`));
  const P = Math.max(0, ...techs.map((t) => preps(t).length));
  const WIDE = 6, rows: string[][] = [];
  for (const t of techs) {
    const k = (kids[t] ?? []).filter((id) => !id.startsWith("prep:")).sort(order), pr = preps(t);
    const lead = [...Array(P - pr.length).fill(""), ...pr];
    rows.push([...lead, t, ...k.slice(0, WIDE)]);
    for (let i = WIDE; i < k.length; i += WIDE) rows.push([...Array(P + 1).fill(""), ...k.slice(i, i + WIDE)]);
  }
  const stray = loose.filter((id) => !id.startsWith("prep:"));
  for (let i = 0; i < stray.length; i += WIDE + P + 1) rows.push(stray.slice(i, i + WIDE + P + 1));
  const width = Math.max(...rows.map((r) => r.length));
  const nb = Math.max(1, Math.round(Math.sqrt((1.8 * 84 * rows.length) / (96 * (width + 1)))));
  const per = Math.ceil(rows.length / nb), at: QuestPage["at"] = {};
  rows.forEach((r, y) => r.forEach((id, x) => { if (id) at[id] = { x: x + Math.floor(y / per) * (width + 1), y: y % per }; }));
  return at;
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
  const pos = at ?? (road ? roadRows(ids) : band(ids, layered(ids), edges));
  // on a road page, a gathering quest's line runs into its technology (not in from what opens it), and a
  // ladder that wraps onto the next row needs no line back across the page
  const shown = road ? edges.filter(([a, b]) => !/^b?prep:/.test(b) && !(pos[b].x < pos[a].x && pos[b].y > pos[a].y)) : edges;
  const ps = Object.values(pos);
  return { id, title, sub, era, quests: ids, at: pos, edges: shown, cols: Math.max(0, ...ps.map((p) => p.x)) + 1, rows: Math.max(0, ...ps.map((p) => p.y)) + 1 };
}

export const PAGES: QuestPage[] = (() => {
  const out: QuestPage[] = [];
  const by: Record<string, string[]> = {};
  for (const q of QUESTS) (by[PAGE_OF[q.id]] ??= []).push(q.id);
  out.push(makePage("first", "First steps", "One person with nothing, to a working camp", 0, by.first, Object.fromEntries(FIRST_STEPS.map((f) => [f.id, { x: f.at[0], y: f.at[1] }]))));
  ERAS.forEach((e, i) => {
    if (by[`road:${i}`]) out.push(makePage(`road:${i}`, e.name, "The road: what to gather, each technology, and everything it opens, row by row", i, by[`road:${i}`]));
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
const TECH = Object.fromEntries(TECHS.map((t) => [t.id, t]));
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
  if (kind === "prep") { const t = TECH[a]; return `Needed to learn ${t?.name ?? a}${MAIN_TECHS.includes(a) ? ", on the main line to Mars" : ""}. It opens as soon as ${t?.name ?? "the technology"} can be researched.`; }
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
