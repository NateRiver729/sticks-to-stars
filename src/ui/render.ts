// Draws the game state into the page. rebuild() redraws lists when unlocks change;
// refresh() updates numbers and button states several times a second.
import { BUILDINGS } from "../data/buildings";
import { GATHER, JOBS } from "../data/jobs";
import { ERAS, RESOURCES, RESOURCE_NAME } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Amounts, ResourceId } from "../data/types";
import { formatScale, xpNeed, POLLUTION_DAMAGE, EARTH_RECOVERY, type Game } from "../game/game";

const $ = (id: string) => document.getElementById(id)!;
const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : n >= 100 ? Math.floor(n).toString() : n.toFixed(1));
const fmtYear = (y: number) => Math.floor(y).toLocaleString("en-US");
const lower = (k: string) => RESOURCE_NAME[k as ResourceId].toLowerCase();
const perSec = (a: Amounts) => Object.entries(a).map(([k, v]) => `${v} ${lower(k)}`).join(" + ");

export class View {
  fast = false;
  constructor(private g: Game) {}

  costHTML(c: Amounts) {
    const r = this.g.s.r;
    return Object.entries(c)
      .map(([k, v]) => `<span class="${r[k as ResourceId] >= v! ? "" : "short"}">${RESOURCE_NAME[k as ResourceId]} ${fmt(r[k as ResourceId])}/${v}</span>`)
      .join(" · ");
  }

  renderLog() {
    $("log").innerHTML = this.g.s.log.map((e) => `<div class="${e.c}">${e.m}</div>`).join("");
  }

  rebuild() {
    const g = this.g;
    $("gather").innerHTML = GATHER.filter((x) => g.has(x.requires))
      .map((x) => `<button type="button" data-g="${x.id}"><b>${x.label}</b><span>+${g.handMultiplier} ${Object.keys(x.give).map(lower).join(", ")}</span></button>`)
      .join("");
    $("jobs").innerHTML = JOBS.filter((j) => g.has(j.requires))
      .map((j) => {
        const what = (j.inputs ? perSec(j.inputs) + " → " : "") + perSec(j.outputs) + "/s";
        return `<div class="job"><span class="name">${j.name}<span class="what">${what}</span></span><button type="button" data-j="${j.id}" data-d="-1" aria-label="Remove ${j.name}">−</button><span class="n" id="jn-${j.id}">0</span><button type="button" data-j="${j.id}" data-d="1" aria-label="Add ${j.name}">+</button></div>`;
      })
      .join("");
    const avail = TECHS.filter((t) => g.techAvailable(t.id));
    $("techs").innerHTML = avail.length
      ? avail.map((t) => `<button type="button" class="card" data-t="${t.id}" id="t-${t.id}"><div class="row"><b>${t.name}</b><span class="band">${ERAS[t.era].name}</span></div><div class="desc">${t.description}</div><div class="cost" id="tc-${t.id}"></div></button>`).join("")
      : `<div class="desc">That is the end of the v0.01 tree.</div>`;
    const done = TECHS.filter((t) => g.has(t.id));
    $("donetechs").textContent = done.length ? "Known: " + done.map((t) => t.name).join(", ") : "";
    $("techcount").textContent = `${done.length}/${TECHS.length}`;
    $("builds").innerHTML = BUILDINGS.filter((b) => g.has(b.requires))
      .map((b) => `<button type="button" class="card" data-b="${b.id}" id="b-${b.id}"><div class="row"><b>${b.name}</b><span class="owned" id="bo-${b.id}"></span></div><div class="desc">${b.description}</div><div class="cost" id="bc-${b.id}"></div></button>`)
      .join("");
    this.renderLog();
    this.refresh();
  }

  refresh() {
    const g = this.g, s = g.s;
    $("year").textContent = fmtYear(s.year);
    $("band").textContent = ERAS[g.era].name;
    $("scale").textContent = formatScale(g.yearsPerSecond) + (this.fast ? " ×10" : "");
    $("lvl").textContent = `Level ${s.level}`;
    $("xpbar").style.width = ((100 * s.xp) / xpNeed(s.level)).toFixed(1) + "%";
    $("pop").textContent = `${g.population} / housing ${g.housing}`;
    $("healthk").textContent = `Earth health ${s.health.toFixed(0)}%`;
    const hb = $("healthbar");
    hb.style.width = s.health + "%";
    hb.style.background = s.health > 50 ? "var(--good)" : s.health > 20 ? "var(--ember)" : "var(--bad)";
    $("handmult").textContent = `x${g.handMultiplier}`;
    $("idle").textContent = String(g.workers - g.assigned);

    const warn: string[] = [];
    if (s.r.food <= 0) warn.push("Out of food: everyone works at 40%.");
    if (g.population > g.housing) warn.push(`Not enough housing: ${g.population} people, beds for ${g.housing}.`);
    if (g.pollution > 0.05) warn.push(`Industry is polluting Earth (-${(g.pollution * POLLUTION_DAMAGE).toFixed(2)}%/s, Earth heals ${EARTH_RECOVERY}%/s).`);
    $("warn").textContent = warn.join(" ");

    $("res").innerHTML = RESOURCES.filter((x) => s.r[x.id] > 0 || g.rates[x.id])
      .map((x) => {
        const r = g.rates[x.id] ?? 0;
        return `<div><span>${x.name}</span><span>${fmt(s.r[x.id])} <span class="rate ${r < 0 ? "neg" : ""}">${r ? (r > 0 ? "+" : "") + r.toFixed(1) + "/s" : ""}</span></span></div>`;
      })
      .join("");

    for (const j of JOBS) { const el = document.getElementById("jn-" + j.id); if (el) el.textContent = String(s.jobs[j.id] ?? 0); }
    for (const t of TECHS) {
      const el = document.getElementById("tc-" + t.id);
      if (el) { el.innerHTML = this.costHTML(t.cost); ($("t-" + t.id) as HTMLButtonElement).disabled = !g.canAfford(t.cost); }
    }
    for (const b of BUILDINGS) {
      const el = document.getElementById("bc-" + b.id);
      if (!el) continue;
      const n = s.builds[b.id] ?? 0, maxed = !!b.max && n >= b.max;
      el.innerHTML = maxed ? "Built" : this.costHTML(b.cost);
      $("bo-" + b.id).textContent = n ? `×${n}` : "";
      ($("b-" + b.id) as HTMLButtonElement).disabled = !g.canBuild(b.id);
    }
    $("fast").classList.toggle("on", this.fast);
    const sats = s.builds.satellite ?? 0;
    $("skynote").textContent = s.won ? "Your people are on Mars."
      : sats ? `${sats} satellite${sats > 1 ? "s" : ""} in orbit.`
      : g.has("rocketry") ? "Ready for your first launch."
      : "Look up. Nothing of yours is up there yet.";
  }

  showWin() {
    const s = this.g.s;
    $("overlaybox").innerHTML = `<h2>Year ${fmtYear(s.year)}: Mars</h2>
      <p>Twelve settlers land on Mars. Behind them, Earth is at ${s.health.toFixed(0)}% health.</p>
      <p>It started with one person picking up sticks. You reached level ${s.level}, discovered ${Object.keys(s.techs).length} technologies and put ${s.builds.satellite ?? 0} satellites in orbit in ${Math.round(s.t / 60)} minutes of play.</p>
      <p>This is where v0.01 ends. Colonies, life support chains and other stars come next.</p>
      <button type="button" id="keep">Keep looking</button>`;
    $("overlay").hidden = false;
    $("keep").onclick = () => { $("overlay").hidden = true; };
  }
}
