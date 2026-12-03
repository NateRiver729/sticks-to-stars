// The encyclopedia: every resource, building, job, tech, mission, part, place on the map and world,
// with links between them. It also answers "how do I make this?" and "what can I make with this?",
// and gives the smart tooltips their text.
import { BODIES, BODY } from "../data/bodies";
import { BUILDING, BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { MISSION, MISSIONS } from "../data/missions";
import { NODE_KIND, NODE_KINDS } from "../data/nodes";
import { PART, PARTS } from "../data/parts";
import { ERAS, RESOURCES, RESOURCE_NAME } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Amounts, ResourceId } from "../data/types";
import { esc, num } from "../core/format";
import { fuzzy } from "../core/fuzzy";
import type { Game } from "../game/game";
import { JOB } from "../world/world";

export type EntryKind = "res" | "bld" | "job" | "tech" | "mission" | "part" | "node" | "body";
export const KIND_LABEL: Record<EntryKind, string> = { res: "Resources", bld: "Buildings", job: "Jobs", tech: "Technologies", mission: "Missions", part: "Spacecraft parts", node: "On the map", body: "Solar system" };
const TECH = Object.fromEntries(TECHS.map((t) => [t.id, t]));

export interface Entry { kind: EntryKind; id: string; name: string; summary: string }

/** One list of everything, for search and the index. */
export const ENTRIES: Entry[] = [
  ...RESOURCES.map((r) => ({ kind: "res" as const, id: r.id, name: r.name, summary: "Resource" })),
  ...BUILDINGS.filter((b) => b.max !== 0 || b.id === "camp").map((b) => ({ kind: "bld" as const, id: b.id, name: b.name, summary: b.description })),
  ...JOBS.map((j) => ({ kind: "job" as const, id: j.id, name: j.name, summary: j.verb })),
  ...TECHS.map((t) => ({ kind: "tech" as const, id: t.id, name: t.name, summary: t.description })),
  ...MISSIONS.map((m) => ({ kind: "mission" as const, id: m.id, name: m.name, summary: m.description })),
  ...PARTS.map((p) => ({ kind: "part" as const, id: p.id, name: p.name, summary: p.description })),
  ...NODE_KINDS.map((n) => ({ kind: "node" as const, id: n.id, name: n.name, summary: `Gives ${RESOURCE_NAME[n.gives].toLowerCase()}` })),
  ...BODIES.map((b) => ({ kind: "body" as const, id: b.id, name: b.name, summary: b.facts })),
];
export const ENTRY = new Map(ENTRIES.map((e) => [`${e.kind}:${e.id}`, e]));

const has = (a: Amounts | undefined, r: string) => !!a && (a as Record<string, number>)[r] != null;
const link = (kind: EntryKind, id: string, label?: string) => {
  const e = ENTRY.get(`${kind}:${id}`);
  return `<a class="cx-link" data-cx="${kind}:${id}" data-tip="${kind}:${id}">${esc(label ?? e?.name ?? id)}</a>`;
};
const amounts = (a: Amounts, per = "") => Object.entries(a).map(([k, v]) => `${num(v!)} ${link("res", k)}${per}`).join(", ");
const techName = (id?: string) => (id ? link("tech", id) : "nothing");

/** Ways to get a resource. */
export function makers(r: ResourceId) {
  return {
    nodes: NODE_KINDS.filter((n) => n.gives === r),
    jobs: JOBS.filter((j) => has(j.outputs, r)),
    missions: MISSIONS.filter((m) => has(m.reward.resources, r) || (r === "knowledge" && m.reward.knowledge)),
  };
}
/** Things that use a resource. */
export function users(r: ResourceId) {
  return {
    jobs: JOBS.filter((j) => has(j.inputs, r)),
    buildings: BUILDINGS.filter((b) => b.max !== 0 && has(b.cost, r)),
    techs: TECHS.filter((t) => has(t.cost, r)),
    missions: MISSIONS.filter((m) => has(m.cost, r)),
    parts: PARTS.filter((p) => has(p.cost, r)),
  };
}

const list = (title: string, items: string[]) => items.length ? `<h4>${title}</h4><div class="cx-chips">${items.join("")}</div>` : "";

/** The full article for an entry. */
export function article(kind: EntryKind, id: string, g: Game): string {
  const e = ENTRY.get(`${kind}:${id}`);
  if (!e) return `<p class="hint">Nothing in the encyclopedia about that yet.</p>`;
  const head = `<div class="cx-kind">${KIND_LABEL[kind]}</div><h3>${esc(e.name)}</h3>`;
  switch (kind) {
    case "res": {
      const r = id as ResourceId, m = makers(r), u = users(r);
      return `${head}<p>You have <b>${num(g.s.r[r] ?? 0)}</b>.</p>
        <h4 class="cx-q">How do I make this?</h4>
        ${m.nodes.length + m.jobs.length + m.missions.length ? "" : `<p class="hint">Nothing makes it yet.</p>`}
        ${list("Gathered from", m.nodes.map((n) => link("node", n.id)))}
        ${list("Made by", m.jobs.map((j) => link("job", j.id) + (j.inputs ? `<small> from ${Object.keys(j.inputs).map((k) => RESOURCE_NAME[k as ResourceId].toLowerCase()).join(" + ")}</small>` : "")))}
        ${list("Brought home by", m.missions.map((x) => link("mission", x.id)))}
        <h4 class="cx-q">What can I make with this?</h4>
        ${list("Turned into", u.jobs.map((j) => link("job", j.id) + `<small> → ${Object.keys(j.outputs).map((k) => RESOURCE_NAME[k as ResourceId].toLowerCase()).join(", ")}</small>`))}
        ${list("Builds", u.buildings.map((b) => link("bld", b.id)))}
        ${list("Researches", u.techs.map((t) => link("tech", t.id)))}
        ${list("Spacecraft parts", u.parts.map((p) => link("part", p.id)))}
        ${list("Missions", u.missions.map((x) => link("mission", x.id)))}`;
    }
    case "bld": {
      const b = BUILDING[id], jobs = JOBS.filter((j) => j.stations?.includes(id));
      const facts = [b.size ? `${b.size}×${b.size} tiles` : "Launched from the pad", b.capacity && b.capacity < 99 ? `${b.capacity} workers` : "", b.housing ? `Sleeps ${b.housing}` : "", b.storage ? "Storage: workers drop loads here" : "", b.workBoost ? `Everyone works ${Math.round(b.workBoost * 100)}% faster` : "", b.knowledgeBoost ? `Knowledge +${Math.round(b.knowledgeBoost * 100)}%` : "", b.max ? `At most ${b.max}` : ""].filter(Boolean);
      return `${head}<p>${esc(b.description)}</p><div class="cx-facts">${facts.map((f) => `<span>${f}</span>`).join("")}</div>
        <h4>Cost</h4><p>${amounts(b.cost) || "Free"}</p>
        <h4>Unlocked by</h4><p>${techName(b.requires)}${b.needsBuilding ? `, and needs a ${link("bld", b.needsBuilding)}` : ""}</p>
        ${list("Jobs inside", jobs.map((j) => link("job", j.id)))}
        <p class="hint">You have ${g.s.builds[id] ?? 0}.</p>`;
    }
    case "job": {
      const j = JOB[id];
      const where = j.nodes ? j.nodes.map((n) => link("node", n)) : (j.stations ?? []).map((s) => link("bld", s));
      return `${head}<p>${esc(j.verb)}. ${j.surface === "moon" ? "On the Moon." : ""}</p>
        <h4>Each worker, per second of work</h4><p>${j.inputs ? `Uses ${amounts(j.inputs)}<br>` : ""}Makes ${amounts(j.outputs)}</p>
        ${list(j.nodes ? "Works at" : "Works in", where)}
        <h4>Unlocked by</h4><p>${techName(j.requires)}</p>
        ${j.pollution ? `<p class="bad">Pollutes Earth while working.</p>` : ""}`;
    }
    case "tech": {
      const t = TECH[id];
      const unlocks = [...BUILDINGS.filter((b) => b.requires === id).map((b) => link("bld", b.id)), ...JOBS.filter((j) => j.requires === id).map((j) => link("job", j.id)), ...TECHS.filter((x) => x.requires?.includes(id)).map((x) => link("tech", x.id)), ...MISSIONS.filter((m) => m.requires === id).map((m) => link("mission", m.id)), ...PARTS.filter((p) => p.requires === id).map((p) => link("part", p.id)), ...NODE_KINDS.filter((n) => n.requires === id || n.revealedBy === id).map((n) => link("node", n.id))];
      const known = id in g.s.techs;
      return `${head}<div class="cx-kind">${ERAS[t.era].name} era</div><p>${esc(t.description)}</p>
        <p class="${known ? "good" : ""}">${known ? `Discovered in year ${Math.floor(g.s.techs[id]).toLocaleString("en-US")}.` : "Not discovered yet."}</p>
        <h4>Cost</h4><p>${amounts(t.cost)}</p>
        ${list("Needs first", (t.requires ?? []).map((r) => link("tech", r)))}
        ${list("Unlocks", unlocks)}`;
    }
    case "mission": {
      const m = MISSION[id];
      const needs = [`${m.needs.dv} km/s of delta-v`, m.needs.lands ? "landing legs" : "", m.needs.shield ? "a heat shield" : "", m.needs.power ? "power" : "", m.needs.cargo ? "a cargo bay" : "", m.needs.habitat ? "a habitat" : ""].filter(Boolean);
      return `${head}<p>${esc(m.description)}</p>
        <h4>Goes to</h4><p>${link("body", m.target)}</p>
        <h4>The spacecraft needs</h4><p>${needs.join(", ")}${m.crew ? `, and seats for ${m.crew}` : ""}</p>
        <h4>Supplies</h4><p>${amounts(m.cost)}</p>
        <h4>Unlocked by</h4><p>${techName(m.requires)}${m.after?.length ? `, after ${m.after.map((a) => link("mission", a)).join(", ")}` : ""}</p>
        <p class="hint">Flown ${g.s.flown[id] ?? 0} times.</p>`;
    }
    case "part": {
      const p = PART[id];
      const facts = [`${p.mass} t`, p.fuel ? `${p.fuel} t of fuel` : "", p.thrust ? `${p.thrust} t of thrust` : "", p.seats ? `${p.seats} seats` : "", p.lands ? "Landing legs" : "", p.shield ? "Heat shield" : "", p.power ? "Power" : "", p.cargo ? "Cargo" : "", p.habitat ? "Habitat" : "", p.ion ? "Ion drive" : "", p.solid ? "Solid fuel" : ""].filter(Boolean);
      return `${head}<p>${esc(p.description)}</p><div class="cx-facts">${facts.map((f) => `<span>${f}</span>`).join("")}</div><h4>Cost</h4><p>${amounts(p.cost)}</p><h4>Unlocked by</h4><p>${techName(p.requires)}</p>`;
    }
    case "node": {
      const n = NODE_KIND[id as keyof typeof NODE_KIND];
      return `${head}<p>Gives ${link("res", n.gives)} on ${n.surface === "moon" ? "the Moon" : "Earth"}. Starts with ${n.amount}${n.regrow ? " and grows back slowly" : " and runs out"}.</p>
        ${list("Worked by", JOBS.filter((j) => j.nodes?.includes(n.id)).map((j) => link("job", j.id)))}
        ${n.requires ? `<h4>Needs</h4><p>${techName(n.requires)}</p>` : ""}${n.revealedBy ? `<h4>Found with</h4><p>${techName(n.revealedBy)}</p>` : ""}`;
    }
    case "body": {
      const b = BODY[id];
      return `${head}<p>${esc(b.facts)}</p><div class="cx-facts"><span>Gravity ${esc(b.gravity)}</span><span>Day ${esc(b.day)}</span>${b.parent && b.parent !== "sun" ? `<span>Orbits ${esc(BODY[b.parent].name)}</span>` : b.type !== "star" ? `<span>${b.orbit} AU from the Sun</span>` : ""}</div>
        ${list("Resources", b.resources.map((r) => `<span class="cx-chip">${esc(r)}</span>`))}
        ${list("Missions", MISSIONS.filter((m) => m.target === id).map((m) => link("mission", m.id)))}`;
    }
  }
}

/** Short tooltip text. With detail, includes the two-way recipe lookup. */
export function tip(kind: string, id: string, detail: boolean, g: Game): string | null {
  const e = ENTRY.get(`${kind}:${id}`);
  if (!e) return null;
  const head = `<div class="tip-h"><b>${esc(e.name)}</b><span>${KIND_LABEL[kind as EntryKind].replace(/s$/, "")}</span></div>`;
  if (kind === "res") {
    const r = id as ResourceId, m = makers(r), u = users(r);
    const from = [...m.nodes.map((n) => n.name), ...m.jobs.map((j) => j.name)].slice(0, detail ? 12 : 3);
    const to = [...u.jobs.map((j) => j.name), ...u.buildings.map((b) => b.name), ...u.techs.map((t) => t.name)];
    return `${head}<div class="tip-row"><span>Have</span><b>${num(g.s.r[r] ?? 0)}${Number.isFinite(g.cap(r)) ? ` of ${num(g.cap(r))} storage` : ""}</b></div>
      <div class="tip-row"><span>From</span><b>${esc(from.join(", ") || "nothing yet")}</b></div>
      <div class="tip-row"><span>Used for</span><b>${esc(to.slice(0, detail ? 40 : 4).join(", ") || "nothing yet")}${!detail && to.length > 4 ? ` +${to.length - 4}` : ""}</b></div>`;
  }
  if (kind === "bld") {
    const b = BUILDING[id];
    return `${head}<div class="tip-text">${esc(b.description)}</div><div class="tip-row"><span>Cost</span><b>${Object.entries(b.cost).map(([k, v]) => `${num(v!)} ${RESOURCE_NAME[k as ResourceId].toLowerCase()}`).join(", ")}</b></div>${detail ? `<div class="tip-row"><span>Size</span><b>${b.size}×${b.size}</b></div><div class="tip-row"><span>Unlocked by</span><b>${esc(b.requires ? TECH[b.requires]?.name ?? b.requires : "start")}</b></div>` : ""}`;
  }
  if (kind === "job") {
    const j = JOB[id];
    return `${head}<div class="tip-text">${esc(j.verb)}</div><div class="tip-row"><span>Makes</span><b>${Object.entries(j.outputs).map(([k, v]) => `${v}/s ${RESOURCE_NAME[k as ResourceId].toLowerCase()}`).join(", ")}</b></div>${j.inputs ? `<div class="tip-row"><span>Uses</span><b>${Object.entries(j.inputs).map(([k, v]) => `${v}/s ${RESOURCE_NAME[k as ResourceId].toLowerCase()}`).join(", ")}</b></div>` : ""}`;
  }
  return `${head}<div class="tip-text">${esc(detail ? e.summary : e.summary.slice(0, 140))}</div>`;
}

/** The encyclopedia window's contents: search + index on the left, article on the right. */
export class Codex {
  current: string | null = null;
  private history: string[] = [];
  private q = "";
  constructor(private box: HTMLElement, private g: () => Game) {
    box.innerHTML = `<div class="cx"><div class="cx-side"><input type="search" class="cx-search" placeholder="Search the encyclopedia" aria-label="Search the encyclopedia"><div class="cx-index"></div></div><div class="cx-main"><div class="cx-nav"><button type="button" class="icon" data-back="1" data-tip="text:Back">‹</button></div><article class="cx-article"></article></div></div>`;
    const input = box.querySelector<HTMLInputElement>(".cx-search")!;
    input.addEventListener("input", () => { this.q = input.value; this.renderIndex(); });
    box.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const l = t.closest<HTMLElement>("[data-cx]");
      if (l) { e.preventDefault(); this.show(l.dataset.cx!); return; }
      if (t.closest("[data-back]") && this.history.length) { this.current = null; this.show(this.history.pop()!, false); }
    });
    this.renderIndex();
  }
  show(key: string, push = true) {
    if (push && this.current && this.current !== key) this.history.push(this.current);
    this.current = key;
    const [kind, id] = key.split(":");
    this.box.querySelector(".cx-article")!.innerHTML = article(kind as EntryKind, id, this.g());
    const nav = this.box.querySelector(".cx-nav")!;
    nav.querySelector("[data-pinkey]")?.remove();
    if (kind === "res" || kind === "bld" || kind === "tech") nav.insertAdjacentHTML("beforeend", `<button type="button" data-pinkey="${key}" data-tip="text:Pin to the tracker">◇ Pin</button>`);
    this.box.querySelectorAll<HTMLElement>(".cx-index [data-cx]").forEach((x) => x.classList.toggle("on", x.dataset.cx === key));
    this.box.querySelector(".cx-main")!.scrollTop = 0;
  }
  refresh() { if (this.current) { const [k, id] = this.current.split(":"); this.box.querySelector(".cx-article")!.innerHTML = article(k as EntryKind, id, this.g()); } }
  private renderIndex() {
    const q = this.q.trim();
    let html = "";
    if (q) {
      const hits = ENTRIES.map((e) => ({ e, s: Math.max(fuzzy(q, e.name), fuzzy(q, e.summary) - 40) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 80);
      html = hits.map(({ e }) => `<a class="cx-row" data-cx="${e.kind}:${e.id}"><span>${esc(e.name)}</span><small>${KIND_LABEL[e.kind].replace(/s$/, "")}</small></a>`).join("") || `<p class="hint">Nothing matches.</p>`;
    } else {
      for (const k of Object.keys(KIND_LABEL) as EntryKind[]) {
        const rows = ENTRIES.filter((e) => e.kind === k);
        html += `<details ${k === "res" ? "open" : ""}><summary>${KIND_LABEL[k]} <small>${rows.length}</small></summary>${rows.map((e) => `<a class="cx-row" data-cx="${e.kind}:${e.id}"><span>${esc(e.name)}</span></a>`).join("")}</details>`;
      }
    }
    this.box.querySelector(".cx-index")!.innerHTML = html;
  }
}
