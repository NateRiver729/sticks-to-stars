// The solar system you can pan, zoom and click. Distances are squashed (square root of AU)
// so Mercury and Neptune fit on one screen; the planets move on their real periods.
import { BODIES, BODY } from "../data/bodies";
import { MISSION, MISSIONS } from "../data/missions";
import type { Body } from "../data/types";
import type { Colony } from "../world/colony";
import { costHTML } from "./hud";

const K = 62; // px per sqrt(AU) at zoom 1
const DAYS_PER_SEC = 24;

function hash(s: string) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; }

/** Distance from the parent for a body at time `yr` (years), in AU, with angle. Handles eccentric orbits. */
function orbitAt(b: Body, yr: number) {
  const phase0 = hash(b.id) * Math.PI * 2;
  let period = b.period;
  if (b.type === "moon") period = Math.sign(period) * Math.max(Math.abs(period), 0.05); // slow the fastest moons so you can see them
  const M = phase0 + (2 * Math.PI * yr) / period;
  const e = b.ecc ?? 0;
  if (!e) return { r: b.orbit, a: M };
  let E = M;
  for (let i = 0; i < 8; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
  return { r: b.orbit * (1 - e * Math.cos(E)), a: nu + hash(b.id + "w") * 6.283 };
}

export class SolarView {
  private ctx: CanvasRenderingContext2D;
  private cam = { x: 0, y: 0, zoom: 1 };
  private yr = 0;
  private speed = 1;
  private sel = "earth";
  private follow: string | null = null;
  private belt: { a: number; r: number; s: number }[] = [];
  private stars: { x: number; y: number; b: number }[] = [];
  private screen: Record<string, { x: number; y: number; r: number }> = {};
  private panelKey = "";
  onVisit: (surface: "earth" | "moon") => void = () => {};
  onOpenMission: () => void = () => {};
  onDesign: (missionId: string) => void = () => {};

  constructor(private canvas: HTMLCanvasElement, private panel: HTMLElement, private colony: Colony) {
    this.ctx = canvas.getContext("2d")!;
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 420; i++) this.belt.push({ a: rnd() * 6.283, r: 2.1 + rnd() * 1.2 + (rnd() - 0.5) * 0.2, s: rnd() });
    for (let i = 0; i < 260; i++) this.stars.push({ x: rnd(), y: rnd(), b: rnd() });

    let down: { x: number; y: number; cx: number; cy: number; moved: boolean } | null = null;
    canvas.addEventListener("mousedown", (e) => { down = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y, moved: false }; });
    addEventListener("mousemove", (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.hypot(dx, dy) > 4) { down.moved = true; this.follow = null; }
      this.cam.x = down.cx - dx / this.cam.zoom; this.cam.y = down.cy - dy / this.cam.zoom;
    });
    addEventListener("mouseup", (e) => {
      if (!down) return;
      const moved = down.moved; down = null;
      if (moved || e.target !== canvas) return;
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      let best: string | null = null, bd = Infinity;
      for (const [id, p] of Object.entries(this.screen)) { const d = Math.hypot(p.x - mx, p.y - my); if (d < Math.max(10, p.r + 4) && d < bd) { bd = d; best = id; } }
      if (best) this.select(best);
    });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width / 2, my = e.clientY - r.top - r.height / 2;
      const before = { x: mx / this.cam.zoom + this.cam.x, y: my / this.cam.zoom + this.cam.y };
      this.cam.zoom = Math.max(0.35, Math.min(40, this.cam.zoom * Math.exp(-e.deltaY * 0.0015)));
      if (!this.follow) { this.cam.x = before.x - mx / this.cam.zoom; this.cam.y = before.y - my / this.cam.zoom; }
    }, { passive: false });

    panel.addEventListener("click", (e) => {
      const el = (e.target as HTMLElement).closest("button");
      if (!el) return;
      const d = el.dataset;
      if (d.launch) { this.colony.launch(d.launch); this.panelKey = ""; }
      if (d.design) { this.onDesign(d.design); return; }
      if (d.visit) this.onVisit(d.visit as "earth" | "moon");
      if (d.focus) { this.follow = this.sel; this.cam.zoom = Math.max(this.cam.zoom, BODY[this.sel].type === "moon" || BODY[this.sel].parent !== "sun" ? 14 : 5); }
      if (d.flights) this.onOpenMission();
      if (d.body) this.select(d.body);
      this.refreshPanel(true);
    });
    document.getElementById("solarspeed")!.addEventListener("click", (e) => {
      const el = (e.target as HTMLElement).closest("button");
      if (!el?.dataset.spd) return;
      this.speed = Number(el.dataset.spd);
      document.querySelectorAll("#solarspeed button").forEach((b) => b.classList.toggle("on", b === el));
    });
  }

  select(id: string) { this.sel = id; this.follow = id; this.panelKey = ""; this.refreshPanel(true); }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.round(r.width * devicePixelRatio);
    this.canvas.height = Math.round(r.height * devicePixelRatio);
  }

  /** how far a moon is drawn from its planet, in screen px: readable at every zoom */
  private moonDist(b: Body) {
    const z = Math.min(8, this.cam.zoom);
    return BODY[b.parent!].size * (0.55 + 0.45 * z ** 0.7) + 3 + b.orbit * 2.2 * z ** 0.6;
  }

  /** world position (px at zoom 1) of a body */
  private posOf(id: string): { x: number; y: number } {
    const b = BODY[id];
    if (!b.parent) return { x: 0, y: 0 };
    const p = this.posOf(b.parent);
    const o = orbitAt(b, this.yr);
    if (b.parent === "sun") { const r = K * Math.sqrt(o.r); return { x: p.x + Math.cos(o.a) * r, y: p.y + Math.sin(o.a) * r * 0.92 }; }
    // moons: a readable distance that opens up as you zoom in
    const r = this.moonDist(b) / this.cam.zoom;
    return { x: p.x + Math.cos(o.a) * r, y: p.y + Math.sin(o.a) * r };
  }

  draw(dt: number, now: number) {
    this.yr += (dt * DAYS_PER_SEC * this.speed) / 365.25;
    const c = this.ctx, W = this.canvas.width, H = this.canvas.height, dpr = devicePixelRatio;
    if (this.follow) { const p = this.posOf(this.follow); this.cam.x += (p.x - this.cam.x) * Math.min(1, dt * 6); this.cam.y += (p.y - this.cam.y) * Math.min(1, dt * 6); }
    const z = this.cam.zoom;
    const S = (x: number, y: number) => ({ x: (x - this.cam.x) * z + W / dpr / 2, y: (y - this.cam.y) * z + H / dpr / 2 });
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = "#04050a"; c.fillRect(0, 0, W, H);
    for (const s of this.stars) { c.fillStyle = `rgba(255,255,255,${0.15 + s.b * 0.5})`; c.fillRect(s.x * W / dpr, s.y * H / dpr, s.b > 0.9 ? 1.6 : 1, s.b > 0.9 ? 1.6 : 1); }

    // orbits
    c.lineWidth = 1;
    for (const b of BODIES) {
      if (!b.parent) continue;
      const p = this.posOf(b.parent), ps = S(p.x, p.y);
      c.strokeStyle = b.id === this.sel ? "rgba(233,162,59,.55)" : b.type === "comet" ? "rgba(160,200,255,.18)" : b.parent === "sun" ? "rgba(140,150,180,.22)" : "rgba(140,150,180,.14)";
      if (b.parent !== "sun") {
        if (z < 1.5 && b.parent !== this.sel && b.id !== this.sel && b.parent !== "earth") continue;
        const r = this.moonDist(b);
        c.beginPath(); c.arc(ps.x, ps.y, r, 0, 7); c.stroke();
      } else if (b.ecc) {
        c.beginPath();
        const w0 = hash(b.id + "w") * 6.283;
        for (let i = 0; i <= 120; i++) {
          const nu = (i / 120) * 6.283, e = b.ecc;
          const rr = (b.orbit * (1 - e * e)) / (1 + e * Math.cos(nu));
          const R = K * Math.sqrt(rr) * z;
          const x = ps.x + Math.cos(nu + w0) * R, y = ps.y + Math.sin(nu + w0) * R * 0.92;
          if (i) c.lineTo(x, y); else c.moveTo(x, y);
        }
        c.stroke();
      } else {
        const R = K * Math.sqrt(b.orbit) * z;
        c.beginPath(); c.ellipse(ps.x, ps.y, R, R * 0.92, 0, 0, 7); c.stroke();
      }
    }

    // asteroid belt
    const sun = S(0, 0);
    for (const a of this.belt) {
      const ang = a.a + (2 * Math.PI * this.yr) / Math.pow(a.r, 1.5);
      const R = K * Math.sqrt(a.r) * z;
      c.fillStyle = `rgba(180,170,150,${0.25 + a.s * 0.35})`;
      c.fillRect(sun.x + Math.cos(ang) * R, sun.y + Math.sin(ang) * R * 0.92, a.s > 0.8 ? 1.6 : 1, a.s > 0.8 ? 1.6 : 1);
    }

    // missions in flight
    const g = this.colony.game;
    g.s.missions.forEach((m, mi) => {
      const def = MISSION[m.id];
      const k = Math.min(1, m.t / def.duration);
      const e = this.posOf("earth"), t = this.posOf(def.target);
      const a = S(e.x, e.y), b = S(t.x, t.y);
      let x: number, y: number;
      if (def.target === "earth") { const ang = now / 600 + m.seed * 6; const r = 10 + 6 * z ** 0.3; x = a.x + Math.cos(ang) * r; y = a.y + Math.sin(ang) * r; }
      else {
        // a curved transfer arc bowing away from the Sun
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const ox = mx - sun.x, oy = my - sun.y, ol = Math.hypot(ox, oy) || 1;
        const bow = Math.hypot(b.x - a.x, b.y - a.y) * 0.25;
        const cx = mx + (ox / ol) * bow, cy = my + (oy / ol) * bow;
        c.strokeStyle = "rgba(233,162,59,.35)"; c.setLineDash([4, 5]);
        c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(cx, cy, b.x, b.y); c.stroke(); c.setLineDash([]);
        x = (1 - k) ** 2 * a.x + 2 * (1 - k) * k * cx + k * k * b.x;
        y = (1 - k) ** 2 * a.y + 2 * (1 - k) * k * cy + k * k * b.y;
      }
      c.fillStyle = "#ffd27a"; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
      c.fillStyle = "rgba(255,210,122,.25)"; c.beginPath(); c.arc(x, y, 6 + Math.sin(now / 150) * 1.5, 0, 7); c.fill();
      if (z >= 2.5 || g.s.missions.length === 1) { c.font = "10px 'IBM Plex Mono', monospace"; c.fillStyle = "#e9a23b"; c.textAlign = "left"; c.fillText(def.name, x + 8, y - 6 - mi * 11); }
    });

    // bodies
    this.screen = {};
    const order = [...BODIES].sort((a, b) => (a.type === "moon" ? 1 : 0) - (b.type === "moon" ? 1 : 0));
    for (const b of order) {
      const p = this.posOf(b.id), s = S(p.x, p.y);
      const r = b.type === "star" ? Math.max(6, b.size * Math.min(2.5, z ** 0.6)) : Math.max(1.4, b.size * (0.55 + 0.45 * Math.min(8, z) ** 0.7));
      if (b.type === "moon") { const pr = BODY[b.parent!]; const pp = S(this.posOf(pr.id).x, this.posOf(pr.id).y); if (Math.hypot(pp.x - s.x, pp.y - s.y) < 3) continue; }
      this.screen[b.id] = { x: s.x, y: s.y, r };
      if (s.x < -50 || s.y < -50 || s.x > W / dpr + 50 || s.y > H / dpr + 50) continue;
      if (b.type === "star") {
        const gr = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 4);
        gr.addColorStop(0, "rgba(255,220,140,.9)"); gr.addColorStop(0.3, "rgba(255,180,80,.25)"); gr.addColorStop(1, "rgba(255,160,60,0)");
        c.fillStyle = gr; c.beginPath(); c.arc(s.x, s.y, r * 4, 0, 7); c.fill();
      }
      if (b.type === "comet") {
        const d = Math.hypot(s.x - sun.x, s.y - sun.y) || 1;
        const len = Math.max(6, 60 * z / Math.max(0.5, orbitAt(b, this.yr).r));
        const tx = s.x + ((s.x - sun.x) / d) * Math.min(len, 160), ty = s.y + ((s.y - sun.y) / d) * Math.min(len, 160);
        const tg = c.createLinearGradient(s.x, s.y, tx, ty);
        tg.addColorStop(0, "rgba(200,230,255,.6)"); tg.addColorStop(1, "rgba(200,230,255,0)");
        c.strokeStyle = tg; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(tx, ty); c.stroke();
      }
      if (b.rings) { c.strokeStyle = "rgba(220,200,150,.65)"; c.lineWidth = Math.max(1, r * 0.35); c.beginPath(); c.ellipse(s.x, s.y, r * 2.1, r * 0.7, -0.35, 0, 7); c.stroke(); }
      // lit from the Sun
      const ang = Math.atan2(sun.y - s.y, sun.x - s.x);
      const gr = c.createRadialGradient(s.x + Math.cos(ang) * r * 0.4, s.y + Math.sin(ang) * r * 0.4, r * 0.1, s.x, s.y, r);
      gr.addColorStop(0, b.color); gr.addColorStop(1, b.type === "star" ? "#ffb347" : shade(b.color, 0.35));
      c.fillStyle = gr; c.beginPath(); c.arc(s.x, s.y, r, 0, 7); c.fill();
      if (b.color2 && r > 5) { c.save(); c.beginPath(); c.arc(s.x, s.y, r, 0, 7); c.clip(); c.fillStyle = b.color2; for (let i = -2; i <= 2; i++) c.fillRect(s.x - r, s.y + i * r * 0.36, r * 2, r * 0.12); c.restore(); }
      if (b.id === "earth" && r > 4) { c.fillStyle = "rgba(90,160,80,.8)"; c.beginPath(); c.arc(s.x - r * 0.25, s.y - r * 0.1, r * 0.35, 0, 7); c.fill(); }
      if (b.id === this.sel) { c.strokeStyle = "#e9a23b"; c.lineWidth = 1.5; c.beginPath(); c.arc(s.x, s.y, r + 5, 0, 7); c.stroke(); }
      const label = b.type === "planet" || b.type === "star" || b.type === "dwarf" || b.id === this.sel || (b.type === "moon" && z > 4) || (b.type !== "moon" && z > 2);
      if (label) {
        c.font = `${b.type === "planet" ? 600 : 400} 11px 'IBM Plex Sans', sans-serif`; c.textAlign = "center";
        c.fillStyle = b.id === this.sel ? "#e9a23b" : "rgba(230,228,220,.8)";
        c.fillText(b.name, s.x, s.y + r + 13);
      }
      // your Moon base
      if (b.id === "moon" && this.colony.moon) { c.fillStyle = "#7cc98a"; c.beginPath(); c.arc(s.x + r * 0.6, s.y - r * 0.6, 2.2, 0, 7); c.fill(); }
      if (b.id === "earth") { const sats = g.s.builds.satellite ?? 0; for (let i = 0; i < sats; i++) { const a2 = now / 900 + i * 2.1; c.fillStyle = "#cfd3dc"; c.fillRect(s.x + Math.cos(a2) * (r + 4) - 1, s.y + Math.sin(a2) * (r + 4) - 1, 2, 2); } }
    }
    document.getElementById("solardate")!.textContent = `Orbit clock: day ${Math.floor(this.yr * 365.25).toLocaleString("en-US")}`;
  }

  refreshPanel(force = false) {
    const b = BODY[this.sel], c = this.colony, g = c.game;
    const missions = MISSIONS.filter((m) => m.target === b.id || (b.id === "vesta" && m.target === "ceres"));
    const key = missions.map((m) => (c.blocker(m.id) ?? "go") + (g.s.flown[m.id] ?? 0)).join("|") + b.id + g.s.missions.length;
    if (!force && key === this.panelKey) return;
    this.panelKey = key;
    const parent = b.parent && b.parent !== "sun" ? BODY[b.parent] : null;
    const dist = b.parent === "sun" ? `${b.orbit} AU from the Sun${b.ecc ? ` on average (eccentricity ${b.ecc})` : ""}` : parent ? `Moon of ${parent.name}` : "The centre";
    const kids = BODIES.filter((x) => x.parent === b.id);
    const mHTML = missions.map((m) => {
      const why = c.blocker(m.id);
      const flown = g.s.flown[m.id] ?? 0;
      const unlocked = g.has(m.requires);
      return `<div class="mcard"><div class="row-between"><b>${m.name}</b><span class="tag">${m.crew ? `${m.crew} crew` : "uncrewed"} · ${m.duration}s</span></div>
        <div class="desc">${m.description}</div>
        ${unlocked ? `<div class="cost">${costHTML(g.s.r, c.totalCost(m.id))}</div>` : ""}
        <div class="row-between"><span class="${why && why !== "Done" ? "short" : "good"}">${why ?? "Ready to launch"}${flown && why !== "Done" ? ` · flown ${flown}×` : ""}</span>${unlocked && why !== "Done" ? `<span class="row-gap"><button type="button" data-design="${m.id}">Design craft</button><button type="button" class="primary" data-launch="${m.id}" ${why ? "disabled" : ""}>Launch</button></span>` : ""}</div></div>`;
    }).join("");
    this.panel.innerHTML = `<div class="row-between"><h2>${b.name}</h2><span class="tag">${b.type}</span></div>
      <div class="facts"><span>Gravity</span><b>${b.gravity}</b><span>Day</span><b>${b.day}</b><span>Orbit</span><b>${dist}</b>${b.parent && b.period ? `<span>Year</span><b>${Math.abs(b.period) >= 1 ? Math.abs(b.period).toFixed(1) + " Earth years" : Math.round(Math.abs(b.period) * 365.25 * 10) / 10 + " days"}${b.period < 0 ? " (backwards)" : ""}</b>` : ""}</div>
      <p>${b.facts}</p>
      <div class="hint">Resources: ${b.resources.join(", ")}</div>
      ${kids.length ? `<div class="kids">${kids.map((k) => `<button type="button" data-body="${k.id}">${k.name}</button>`).join("")}</div>` : ""}
      <div class="row-gap"><button type="button" data-focus="1">Zoom in</button>${b.id === "earth" ? `<button type="button" data-visit="earth">Go to Earth</button>` : ""}${b.id === "moon" && c.moon ? `<button type="button" data-visit="moon">Go to Moon base</button>` : ""}${g.s.missions.length ? `<button type="button" data-flights="1">Flights (${g.s.missions.length})</button>` : ""}</div>
      ${mHTML ? `<h3>Missions</h3>${mHTML}` : g.has("rocketry") ? `<div class="hint">No missions here yet. Later versions will reach further.</div>` : ""}`;
  }
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`;
}
