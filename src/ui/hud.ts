// The panels floating over the world. rebuild() redraws lists when unlocks change;
// refresh() updates numbers and button states a few times a second.
import { BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { NODE_KIND } from "../data/nodes";
import { ERAS, RESOURCES, RESOURCE_NAME } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Amounts, ResourceId } from "../data/types";
import { EARTH_RECOVERY, POLLUTION_DAMAGE, formatScale, xpNeed } from "../game/game";
import { RESOURCE_COLOR } from "../render/sprites";
import type { Renderer } from "../render/renderer";
import { JOB, type World } from "../world/world";

const $ = (id: string) => document.getElementById(id)!;
const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : n >= 100 ? Math.floor(n).toString() : n.toFixed(1));
const fmtYear = (y: number) => Math.floor(y).toLocaleString("en-US");
const lower = (k: string) => RESOURCE_NAME[k as ResourceId].toLowerCase();
const perSec = (a: Amounts) => Object.entries(a).map(([k, v]) => `${v} ${lower(k)}`).join(" + ");

export class Hud {
  fast = false;
  constructor(private w: World, private r: Renderer) {}

  private get g() { return this.w.game; }

  costHTML(c: Amounts) {
    const res = this.g.s.r;
    return Object.entries(c)
      .map(([k, v]) => `<span class="${res[k as ResourceId] >= v! ? "" : "short"}">${RESOURCE_NAME[k as ResourceId]} ${fmt(res[k as ResourceId])}/${v}</span>`)
      .join(" · ");
  }

  renderLog() {
    $("log").innerHTML = this.g.s.log.slice(0, 6).reverse().map((e) => `<div class="${e.c}">${e.m}</div>`).join("");
  }

  rebuild() {
    const g = this.g;
    $("jobs").innerHTML = JOBS.filter((j) => g.has(j.requires))
      .map((j) => {
        const where = j.nodes ? `gathers at ${j.nodes.map((n) => NODE_KIND[n].name.toLowerCase()).join(", ")}` : `works at the ${j.stations!.map((s) => BUILDINGS.find((b) => b.id === s)!.name.toLowerCase()).join(" or ")}`;
        const what = (j.inputs ? perSec(j.inputs) + " → " : "") + perSec(j.outputs) + "/s";
        return `<div class="job" title="${where}"><span class="dot" style="background:${j.color}"></span><span class="name">${j.name}<span class="what" id="jw-${j.id}">${what}</span></span><button type="button" data-j="${j.id}" data-d="-1" aria-label="Remove ${j.name}">−</button><span class="n" id="jn-${j.id}">0</span><button type="button" data-j="${j.id}" data-d="1" aria-label="Add ${j.name}">+</button></div>`;
      })
      .join("");
    const avail = TECHS.filter((t) => g.techAvailable(t.id));
    $("techs").innerHTML = avail.length
      ? avail.map((t) => `<button type="button" class="card" data-t="${t.id}" id="t-${t.id}"><div class="row"><b>${t.name}</b><span class="band">${ERAS[t.era].name}</span></div><div class="desc">${t.description}</div><div class="cost" id="tc-${t.id}"></div></button>`).join("")
      : `<div class="hint">That is the end of the v0.02 tree.</div>`;
    const done = TECHS.filter((t) => g.has(t.id));
    $("donetechs").textContent = done.length ? "Known: " + done.map((t) => t.name).join(", ") : "";
    $("builds").innerHTML = BUILDINGS.filter((b) => b.max !== 0 && g.has(b.requires))
      .map((b) => `<button type="button" class="card" data-b="${b.id}" id="b-${b.id}"><div class="row"><b>${b.name}</b><span class="owned" id="bo-${b.id}"></span></div><div class="desc">${b.description}</div><div class="cost" id="bc-${b.id}"></div></button>`)
      .join("");
    $("solarbtn").hidden = !g.has("rocketry");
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
    const idle = w.idleWorkers;
    $("idle").textContent = String(idle);
    $("idlebadge").textContent = idle ? `${idle} idle` : "";
    const affordable = TECHS.filter((t) => g.techAvailable(t.id) && g.canAfford(t.cost)).length;
    $("techbadge").textContent = affordable ? `${affordable} ready` : "";

    const warn: string[] = [];
    if (s.r.food <= 0) warn.push("Out of food: everyone works at 40%. Put people on berries or farms.");
    if (g.population > g.housing) warn.push(`Not enough beds: ${g.population} people, ${g.housing} beds. Build shelter.`);
    if (w.pollution > 0.05) warn.push(`Industry is hurting Earth (-${(w.pollution * POLLUTION_DAMAGE).toFixed(2)}%/s, it heals ${EARTH_RECOVERY}%/s).`);
    $("warn").textContent = warn.join(" ");

    $("res").innerHTML = RESOURCES.filter((x) => s.r[x.id] > 0.05 || w.rates[x.id])
      .map((x) => {
        const r = w.rates[x.id] ?? 0;
        return `<div><span><i class="sw" style="background:${RESOURCE_COLOR[x.id] ?? "#888"}"></i>${x.name}</span><span>${fmt(s.r[x.id])}<span class="rate ${r < 0 ? "neg" : ""}">${Math.abs(r) >= 0.05 ? (r > 0 ? "+" : "") + r.toFixed(1) : ""}</span></span></div>`;
      })
      .join("");

    for (const j of JOBS) {
      const el = document.getElementById("jn-" + j.id);
      if (!el) continue;
      el.textContent = String(w.jobCount(j.id));
      const stranded = w.strandedCount(j.id);
      const what = document.getElementById("jw-" + j.id)!;
      if (stranded) { what.textContent = `${stranded} waiting: build a ${BUILDINGS.find((b) => b.id === j.stations![0])!.name.toLowerCase()}`; what.classList.add("bad"); }
      else if (what.classList.contains("bad")) { what.classList.remove("bad"); what.textContent = (j.inputs ? perSec(j.inputs) + " → " : "") + perSec(j.outputs) + "/s"; }
    }
    for (const t of TECHS) {
      const el = document.getElementById("tc-" + t.id);
      if (el) { el.innerHTML = this.costHTML(t.cost); ($("t-" + t.id) as HTMLButtonElement).disabled = !g.canAfford(t.cost); }
    }
    for (const b of BUILDINGS) {
      const el = document.getElementById("bc-" + b.id);
      if (!el) continue;
      const n = s.builds[b.id] ?? 0, maxed = !!b.max && n >= b.max;
      const needs = b.needsBuilding && !s.builds[b.needsBuilding] ? `Needs a ${BUILDINGS.find((x) => x.id === b.needsBuilding)!.name.toLowerCase()}` : "";
      el.innerHTML = maxed ? "Built" : needs || this.costHTML(b.cost);
      $("bo-" + b.id).textContent = n ? `×${n}` : "";
      const card = $("b-" + b.id) as HTMLButtonElement;
      card.disabled = !w.canBuild(b.id);
      card.classList.toggle("active", this.r.placing === b.id);
    }
    $("fast").classList.toggle("on", this.fast);
    this.renderInfo();
  }

  renderInfo() {
    const w = this.w, u = this.r.selected, h = this.r.hoverTile;
    let html = "";
    if (u) {
      const job = u.job ? JOB[u.job] : undefined;
      const doing = u.isPlayer
        ? u.state === "gather" ? "Gathering by hand" : u.state === "think" ? "Thinking by the fire" : u.state === "walk" ? "Walking" : "Waiting for orders"
        : !job ? "No job. Wandering around camp." : u.stranded ? `Needs a ${BUILDINGS.find((b) => b.id === job.stations![0])!.name.toLowerCase()} to work in`
        : u.carry ? `Carrying ${fmt(u.carry.amt)} ${lower(u.carry.res)} home` : u.state === "work" ? "Working" : u.state === "station" ? (u.timer > 0 ? "Working" : "Waiting for materials") : "Walking";
      html += `<h3>${u.isPlayer ? "You" : u.name}</h3><div class="sub">${u.isPlayer ? "Click resources to gather by hand. Click the camp or campfire to think." : job?.name ?? "Unassigned"} · ${doing}</div>`;
    }
    if (h) {
      const n = w.nodeAt(h.x, h.y);
      const b = w.buildingAt(h.x, h.y);
      if (n) {
        const k = NODE_KIND[n.type];
        const need = !w.game.has(k.requires) ? ` · needs ${k.requires!.replace(/_/g, " ")}` : "";
        html += `<div class="sub"><b>${k.name}</b>: ${Math.floor(n.amount)} ${lower(k.gives)} left${need}</div>`;
      } else if (b) {
        const def = BUILDINGS.find((x) => x.id === b.kind)!;
        const inside = w.units.filter((x) => x.building === b.uid && x.state === "station").length;
        html += `<div class="sub"><b>${def.name}</b>${def.capacity && def.capacity < 99 ? ` · ${inside}/${def.capacity} working` : ""}</div>`;
      }
    }
    $("info").innerHTML = html || `<div class="sub">Click anything on the map.</div>`;
  }

  showWin() {
    const s = this.g.s;
    $("overlaybox").innerHTML = `<h2>Year ${fmtYear(s.year)}: Mars</h2>
      <p>Twelve settlers land on Mars. Behind them, Earth is at ${s.health.toFixed(0)}% health.</p>
      <p>It started with one person picking up sticks. You reached level ${s.level}, discovered ${Object.keys(s.techs).length} technologies and put ${s.builds.satellite ?? 0} satellites in orbit in ${Math.round(s.t / 60)} minutes of play.</p>
      <p>This is where v0.02 ends. Colonies, life support and other stars come next.</p>
      <button type="button" id="keep">Keep looking</button>`;
    $("overlay").hidden = false;
    $("keep").onclick = () => { $("overlay").hidden = true; };
  }
}
