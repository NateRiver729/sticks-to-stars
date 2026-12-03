// The panels floating over the surface views. rebuild() redraws lists when unlocks change;
// refresh() updates numbers and button states a few times a second.
import { BUILDING, BUILDINGS } from "../data/buildings";
import { NODE_KIND } from "../data/nodes";
import { ERAS, RESOURCES, RESOURCE_NAME } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Amounts, ResourceId } from "../data/types";
import { EARTH_RECOVERY, POLLUTION_DAMAGE, formatScale, xpNeed } from "../game/game";
import { RESOURCE_COLOR } from "../render/sprites";
import type { Renderer } from "../render/renderer";
import type { Colony } from "../world/colony";
import { JOB, type PlacedBuilding, type Unit } from "../world/world";

const $ = (id: string) => document.getElementById(id)!;
export const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : n >= 100 ? Math.floor(n).toString() : n.toFixed(1));
export const fmtYear = (y: number) => Math.floor(y).toLocaleString("en-US");
const lower = (k: string) => RESOURCE_NAME[k as ResourceId].toLowerCase();
const perSec = (a: Amounts) => Object.entries(a).map(([k, v]) => `${v} ${lower(k)}`).join(" + ");

export function costHTML(r: Record<ResourceId, number>, c: Amounts) {
  return Object.entries(c)
    .map(([k, v]) => `<span class="${r[k as ResourceId] >= v! ? "" : "short"}">${RESOURCE_NAME[k as ResourceId]} ${fmt(r[k as ResourceId])}/${v}</span>`)
    .join(" · ");
}

export function doing(u: Unit) {
  const job = u.job ? JOB[u.job] : undefined;
  if (!job) return u.state === "walk" ? "Walking" : "Idle";
  if (u.stranded) return `Needs a ${BUILDING[job.stations![0]].name.toLowerCase()}`;
  if (u.carry) return `Carrying ${fmt(u.carry.amt)} ${lower(u.carry.res)}`;
  if (u.state === "work") return "Working";
  if (u.state === "station") return u.timer > 0 ? "Working" : "Waiting for materials";
  return "Walking";
}

export class Hud {
  fast = false;
  /** the building whose panel is open, if any */
  building: PlacedBuilding | null = null;
  private rosterKey = "";
  constructor(private c: Colony, private r: Renderer) {}

  private get w() { return this.r.current; }
  private get g() { return this.c.game; }

  renderLog() {
    $("log").innerHTML = this.g.s.log.slice(0, 6).reverse().map((e) => `<div class="${e.c}">${e.m}</div>`).join("");
  }

  rebuild() {
    const g = this.g, w = this.w;
    $("builds").innerHTML = BUILDINGS.filter((b) => b.max !== 0 && b.surface === w.surface && g.has(b.requires))
      .map((b) => `<button type="button" class="card" data-b="${b.id}" id="b-${b.id}"><div class="row"><b>${b.name}</b><span class="owned" id="bo-${b.id}"></span></div><div class="desc">${b.description}</div><div class="cost" id="bc-${b.id}"></div></button>`)
      .join("") || `<div class="hint">Nothing to build here yet.</div>`;
    $("vt-moon").hidden = !this.c.moon;
    $("vt-space").hidden = false;
    $("vt-missions").hidden = !g.has("rocketry");
    this.rosterKey = "";
    this.renderLog();
    this.refresh();
  }

  refresh() {
    const w = this.w, g = this.g, s = g.s;
    $("year").textContent = fmtYear(s.year);
    $("band").textContent = ERAS[g.era].name;
    $("scale").textContent = formatScale(g.yearsPerSecond) + (this.fast ? " ×10" : "");
    $("lvl").textContent = `Level ${s.level}`;
    $("xpbar").style.width = ((100 * s.xp) / xpNeed(s.level)).toFixed(1) + "%";
    $("pop").textContent = `${g.population} / beds ${g.housing}`;
    $("healthk").textContent = `Earth ${s.health.toFixed(0)}%`;
    const hb = $("healthbar");
    hb.style.width = s.health + "%";
    hb.style.background = s.health > 50 ? "var(--good)" : s.health > 20 ? "var(--ember)" : "var(--bad)";
    const affordable = TECHS.filter((t) => g.techAvailable(t.id) && g.canAfford(t.cost)).length;
    $("techbadge").textContent = affordable ? String(affordable) : "";
    $("missionbadge").textContent = s.missions.length ? String(s.missions.length) : "";
    const idleEarth = this.c.earth.idleWorkers, idleMoon = this.c.moon?.idleWorkers ?? 0;
    $("earthbadge").textContent = idleEarth ? String(idleEarth) : "";
    $("moonbadge").textContent = idleMoon ? String(idleMoon) : "";
    $("idlebadge").textContent = w.idleWorkers ? `${w.idleWorkers} idle` : "";

    const warn: string[] = [];
    if (s.r.food <= 0) warn.push("Out of food: everyone works at 60%. Send someone to pick berries or farm.");
    if (g.population > g.housing) warn.push(`Not enough beds: ${g.population} people, ${g.housing} beds.`);
    if (w.surface === "earth" && w.pollution > 0.05) warn.push(`Industry is hurting Earth (-${(w.pollution * POLLUTION_DAMAGE).toFixed(3)}%/s, it heals ${EARTH_RECOVERY}%/s).`);
    if (w.surface === "moon" && (s.r.oxygen <= 0 || s.r.water <= 0)) warn.push("The base is short of oxygen or water: Moon crews work at half speed.");
    $("warn").textContent = warn.join(" ");

    const moonRes = new Set(["regolith", "ice", "oxygen", "water", "helium3"]);
    $("res").innerHTML = RESOURCES.filter((x) => (s.r[x.id] > 0.05 || w.rates[x.id]) && (w.surface === "moon" || !moonRes.has(x.id) || s.r[x.id] > 0.05))
      .map((x) => {
        const rate = w.rates[x.id] ?? 0;
        return `<div><span><i class="sw" style="background:${RESOURCE_COLOR[x.id] ?? "#888"}"></i>${x.name}</span><span>${fmt(s.r[x.id])}<span class="rate ${rate < 0 ? "neg" : ""}">${Math.abs(rate) >= 0.05 ? (rate > 0 ? "+" : "") + rate.toFixed(1) : ""}</span></span></div>`;
      })
      .join("");

    this.renderRoster();
    this.renderSelected();

    for (const b of BUILDINGS) {
      const el = document.getElementById("bc-" + b.id);
      if (!el) continue;
      const n = s.builds[b.id] ?? 0, maxed = !!b.max && n >= b.max;
      const needs = b.needsBuilding && !s.builds[b.needsBuilding] ? `Needs a ${BUILDING[b.needsBuilding].name.toLowerCase()}` : "";
      el.innerHTML = maxed ? "Built" : needs || costHTML(s.r, b.cost);
      $("bo-" + b.id).textContent = n ? `×${n}` : "";
      const card = $("b-" + b.id) as HTMLButtonElement;
      card.disabled = !w.canBuild(b.id);
      card.classList.toggle("active", this.r.placing === b.id);
    }
    $("fast").classList.toggle("on", this.fast);
    this.renderInfo();
  }

  /** Everyone on this surface by name. Click a name to select them. */
  private renderRoster() {
    const w = this.w;
    const people = w.workers;
    const key = people.map((u) => `${u.id}:${u.job}`).join(",") + "|" + this.r.selected?.id;
    if (key !== this.rosterKey) {
      this.rosterKey = key;
      $("roster").innerHTML = people.map((u) => {
        const job = u.job ? JOB[u.job] : undefined;
        return `<button type="button" class="person ${this.r.selected === u ? "on" : ""}" data-u="${u.id}"><span class="dot" style="background:${job?.color ?? "#5d6070"}"></span><span class="nm">${u.name}</span><span class="jb ${job ? "" : "idle"}">${job?.name ?? "Free"}</span><span class="st" id="st-${u.id}"></span></button>`;
      }).join("");
    }
    for (const u of people) { const el = document.getElementById("st-" + u.id); if (el) el.textContent = doing(u); }
  }

  /** The selected person (with a Work button per job) or the open building panel. */
  private renderSelected() {
    const box = $("selected");
    if (this.building && this.w.buildings.includes(this.building)) return this.renderBuilding(box, this.building);
    this.building = null;
    const u = this.r.selected, w = this.w, g = this.g;
    if (!u || !w.units.includes(u)) {
      const key = "none";
      if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = `<div class="hint">Click a resource on the map and the nearest free person goes to work it. Click a building to choose who works there. Click a name below to give that person a job.</div>`; }
      return;
    }
    const jobs = w.jobsHere();
    const key = `u${u.id}:${u.job}:${jobs.map((j) => j.id).join(",")}:${Object.values(g.s.builds).join(",")}`;
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      const btn = (id: string) => {
        const j = JOB[id];
        const where = j.nodes ? j.nodes.map((n) => NODE_KIND[n].name.toLowerCase()).join(", ") : j.stations!.map((s) => BUILDING[s].name.toLowerCase()).join(" or ");
        const noStation = j.stations && !j.stations.some((s) => g.s.builds[s]);
        const what = (j.inputs ? perSec(j.inputs) + " → " : "") + perSec(j.outputs) + "/s";
        return `<button type="button" class="work ${u.job === id ? "on" : ""}" data-work="${id}" ${noStation ? "disabled" : ""} title="${j.name}: ${where}. ${what}"><span class="dot" style="background:${j.color}"></span><span><b>${j.verb}</b><small>${noStation ? `needs a ${BUILDING[j.stations![0]].name.toLowerCase()}` : what}</small></span></button>`;
      };
      box.innerHTML = `<div class="row-between"><h3>${u.name}</h3><span class="row-gap">${u.job ? `<button type="button" data-work="">Stop work</button>` : ""}<button type="button" data-close="1" aria-label="Close">✕</button></span></div>
        <div class="sub" id="seldo"></div>
        <div class="worklist">${jobs.map((j) => btn(j.id)).join("")}</div>`;
    }
    const job = u.job ? JOB[u.job] : undefined;
    $("seldo").textContent = (job ? job.name : "Free") + " · " + doing(u);
  }

  /** A building's panel: who works here, and buttons to add or remove people. */
  private renderBuilding(box: HTMLElement, b: PlacedBuilding) {
    const w = this.w, def = BUILDING[b.kind];
    const jobs = w.jobsAt(b.kind);
    const here = w.workersAt(b.uid);
    const cap = def.capacity ?? 0;
    const others = w.workers.filter((u) => !here.includes(u)).sort((a, c) => (a.job ? 1 : 0) - (c.job ? 1 : 0));
    const key = `b${b.uid}:${here.map((u) => u.id + (u.job ?? "")).join()}:${others.map((u) => u.id + (u.job ?? "")).join()}`;
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      const facts = [def.housing ? `Sleeps ${def.housing}` : "", def.storage ? "Workers drop their loads here" : "", def.workBoost ? `Everyone +${Math.round(def.workBoost * 100)}%` : "", def.knowledgeBoost ? `Knowledge +${Math.round(def.knowledgeBoost * 100)}%` : ""].filter(Boolean).join(" · ");
      let body = "";
      if (jobs.length && cap) {
        const full = here.length >= cap;
        body = `<div class="row-between"><b>${jobs.map((j) => j.name).join(" / ")}</b><span class="tag">${here.length} of ${cap < 99 ? cap : "any"}</span></div>
          ${jobs.length > 1 ? `<div class="hint">${jobs.map((j) => j.verb).join(" · ")}</div>` : `<div class="hint">${jobs[0].verb}: ${(jobs[0].inputs ? perSec(jobs[0].inputs) + " → " : "") + perSec(jobs[0].outputs)}/s each</div>`}
          <div class="slots">${here.map((u) => `<div class="slot"><span class="dot" style="background:${JOB[u.job!].color}"></span><span>${u.name}</span><span class="tag">${doing(u)}</span><button type="button" data-unassign="${u.id}">Remove</button></div>`).join("") || `<div class="hint">Nobody works here yet.</div>`}</div>
          <button type="button" class="primary" data-addnext="1" ${full || !others.some((u) => !u.job) ? "disabled" : ""}>Add the next free person</button>
          ${full ? `<div class="hint">Full. Build another ${def.name.toLowerCase()} for more workers.</div>` : others.length ? `<div class="hint">Or pick someone (people with a job will switch):</div><div class="pick">${others.map((u) => `<button type="button" data-assign="${u.id}"><span class="dot" style="background:${u.job ? JOB[u.job].color : "#5d6070"}"></span>${u.name}<small>${u.job ? JOB[u.job].name : "free"}</small></button>`).join("")}</div>` : ""}`;
      } else body = `<div class="hint">Nobody works in a ${def.name.toLowerCase()}.</div>`;
      box.innerHTML = `<div class="row-between"><h3>${def.name}</h3><button type="button" data-close="1" aria-label="Close">✕</button></div>
        <div class="sub">${def.description}${facts ? ` ${facts}.` : ""}</div>${body}`;
    }
  }

  renderInfo() {
    const w = this.w, h = this.r.hoverTile;
    let html = "";
    if (h) {
      const n = w.nodeAt(h.x, h.y);
      const b = w.buildingAt(h.x, h.y);
      const u = w.unitAt(h.x + 0.5, h.y + 0.5);
      if (u) html = `<b>${u.name}</b> · ${u.job ? JOB[u.job].name : "free"} · ${doing(u)}`;
      else if (n) {
        const k = NODE_KIND[n.type];
        const need = !w.game.has(k.requires) ? ` · needs ${k.requires!.replace(/_/g, " ")}` : "";
        html = `<b>${k.name}</b>: ${Math.floor(n.amount)} ${lower(k.gives)} left${need}`;
      } else if (b) {
        const def = BUILDING[b.kind];
        const inside = w.units.filter((x) => x.building === b.uid && x.state === "station").length;
        html = `<b>${def.name}</b>${def.capacity && def.capacity < 99 ? ` · ${inside}/${def.capacity} working` : ""}`;
      }
    }
    $("info").innerHTML = html || (w.surface === "moon" ? "The Moon base. Drag to look around." : "Drag to look around, scroll to zoom.");
  }

  showWin() {
    const s = this.g.s;
    $("overlaybox").innerHTML = `<h2>Year ${fmtYear(s.year)}: Mars</h2>
      <p>The colony ship touches down on Mars. Behind them, Earth is at ${s.health.toFixed(0)}% health and ${this.c.moonPeople} people keep the Moon base running.</p>
      <p>It started with one person picking up sticks. You reached level ${s.level}, discovered ${Object.keys(s.techs).length} technologies and flew ${Object.values(s.flown).reduce((a, b) => a + b, 0)} missions in ${Math.round(s.t / 60)} minutes.</p>
      <p>This is where v0.04 ends. Mars bases, the outer moons and other stars come next.</p>
      <button type="button" id="keep">Keep playing</button>`;
    $("overlay").hidden = false;
    $("keep").onclick = () => { $("overlay").hidden = true; };
  }
}
