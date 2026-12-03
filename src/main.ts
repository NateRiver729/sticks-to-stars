import "./style.css";
import { BUILDING } from "./data/buildings";
import { MISSION } from "./data/missions";
import { Game, freshState, migrate, type GameState } from "./game/game";
import { Renderer } from "./render/renderer";
import { T } from "./render/sprites";
import { Hud } from "./ui/hud";
import { MissionsView } from "./ui/missions";
import { SolarView } from "./ui/solar";
import { TechTree } from "./ui/techtree";
import { Colony, type ColonySave } from "./world/colony";

const SAVE_KEY = "sticks-to-stars-v003";
const canvas = document.getElementById("world") as HTMLCanvasElement;
const $ = (id: string) => document.getElementById(id)!;

type View = "earth" | "moon" | "space" | "missions" | "tech";

function load(): { game: GameState; colony: ColonySave } | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s?.game && s?.colony ? { game: migrate(s.game), colony: s.colony } : null;
  } catch { return null; }
}

let game!: Game, colony!: Colony, renderer!: Renderer, hud!: Hud, solar!: SolarView, missions!: MissionsView, tree!: TechTree;
let view: View = "earth";

function start(saved: ReturnType<typeof load>) {
  const fast = hud?.fast ?? false;
  game = new Game(saved?.game ?? freshState());
  colony = new Colony(game, saved?.colony.earth.seed ?? Math.floor(Math.random() * 1e9), saved?.colony);
  renderer = new Renderer(canvas, colony.earth);
  renderer.selected = colony.earth.player ?? null;
  hud = new Hud(colony, renderer);
  hud.fast = fast;
  solar = new SolarView($("solar") as HTMLCanvasElement, $("solarpanel"), colony);
  solar.onVisit = (s) => setView(s);
  solar.onOpenMission = () => setView("missions");
  missions = new MissionsView($("flightcam") as HTMLCanvasElement, colony);
  tree = new TechTree($("view-tech"), game);
  game.onStructureChange = () => hud.rebuild();
  game.onLog = () => hud.renderLog();
  colony.onWin = () => hud.showWin();
  colony.onMission = (msg) => { toast(msg); if (msg.endsWith("complete")) missions.done.push({ name: msg.replace(/ complete$/, ""), text: "arrived" }); };
  view = "earth";
  setView("earth");
}

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ game: game.s, colony: colony.serialize() })); } catch { /* storage blocked: keep playing */ }
}

function setView(v: View) {
  if (v === "moon" && !colony.moon) v = "earth";
  view = v;
  document.querySelectorAll<HTMLButtonElement>(".view").forEach((b) => b.classList.toggle("on", b.dataset.view === v));
  const surface = v === "earth" || v === "moon";
  for (const id of ["side", "info", "log", "flights"]) $(id).hidden = !surface;
  $("help").hidden = !surface;
  $("view-space").hidden = v !== "space";
  $("view-missions").hidden = v !== "missions";
  $("view-tech").hidden = v !== "tech";
  if (surface) { renderer.setWorld(v === "moon" ? colony.moon! : colony.earth); renderer.resize(); }
  if (v === "space") { solar.resize(); solar.refreshPanel(true); }
  if (v === "missions") { missions.resize(); missions.refresh(); }
  if (v === "tech") tree.focus();
  hud.rebuild();
  fitTop();
}

let toastT = 0;
function toast(msg: string) {
  const el = $("help");
  el.textContent = msg; el.style.opacity = "1"; toastT = 4;
}

start(load());
function fitTop() { document.documentElement.style.setProperty("--top", Math.ceil(document.querySelector(".top")!.getBoundingClientRect().bottom + 8) + "px"); }
fitTop();
addEventListener("resize", () => { fitTop(); renderer.resize(); solar.resize(); missions.resize(); });

document.querySelector(".views")!.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
  if (el?.dataset.view) setView(el.dataset.view as View);
});

// ---------- mouse on the surface: drag to pan, click to select / command / place ----------
let down: { x: number; y: number; cx: number; cy: number } | null = null;
let dragged = false;
const world = () => renderer.current;

function tileFromEvent(e: MouseEvent) {
  const p = renderer.toWorld(e.clientX, e.clientY);
  return { x: Math.floor(p.x / T), y: Math.floor(p.y / T), px: p.x / T, py: p.y / T };
}

canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  down = { x: e.clientX, y: e.clientY, cx: renderer.cam.x, cy: renderer.cam.y };
  dragged = false;
});
addEventListener("mousemove", (e) => {
  if (down) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!dragged && Math.hypot(dx, dy) > 5) { dragged = true; canvas.classList.add("dragging"); }
    if (dragged) { renderer.cam.x = down.cx - dx / renderer.cam.zoom; renderer.cam.y = down.cy - dy / renderer.cam.zoom; renderer.clampCamera(); }
  }
  if (e.target === canvas) { const t = tileFromEvent(e); renderer.hoverTile = { x: t.x, y: t.y }; }
  else renderer.hoverTile = null;
});
addEventListener("mouseup", (e) => {
  if (!down) return;
  const wasDrag = dragged;
  down = null; dragged = false; canvas.classList.remove("dragging");
  if (wasDrag || e.target !== canvas) return;
  click(e);
});

function click(e: MouseEvent) {
  const w = world(), t = tileFromEvent(e);
  if (renderer.placing) {
    const kind = renderer.placing, size = BUILDING[kind].size;
    const tx = t.x - Math.floor((size - 1) / 2), ty = t.y - Math.floor((size - 1) / 2);
    if (w.place(kind, tx, ty)) { if (!e.shiftKey || !w.canBuild(kind)) stopPlacing(); }
    else w.popup(t.px, t.py, w.canBuild(kind) ? "Can't build here" : "Not enough materials", "#e2675c");
    hud.refresh();
    return;
  }
  const u = w.unitAt(t.px, t.py);
  if (u) { renderer.selected = u; hud.refresh(); return; }
  const who = renderer.selected && w.units.includes(renderer.selected) ? renderer.selected : w.player;
  if (!who) return;
  const note = w.command(who, t.x, t.y);
  if (note) w.popup(t.px, t.py - 0.3, note, note.startsWith("Needs") ? "#e2675c" : "#e6e4dc");
  hud.refresh();
}

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (renderer.placing) stopPlacing();
  else { renderer.selected = world().player ?? null; hud.refresh(); }
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  const before = renderer.toWorld(e.clientX, e.clientY);
  renderer.cam.zoom *= Math.exp(-e.deltaY * 0.0015);
  renderer.clampCamera();
  const after = renderer.toWorld(e.clientX, e.clientY);
  renderer.cam.x += before.x - after.x; renderer.cam.y += before.y - after.y;
  renderer.clampCamera();
}, { passive: false });

// ---------- keyboard ----------
const keys = new Set<string>();
addEventListener("keydown", (e) => {
  if (view !== "earth" && view !== "moon") return;
  keys.add(e.key.toLowerCase());
  if (e.key === "Escape") { if (renderer.placing) stopPlacing(); else renderer.selected = world().player ?? null; hud.refresh(); }
  if (e.key === " ") { e.preventDefault(); const u = renderer.selected ?? world().player; if (u) { renderer.cam.x = u.x * T; renderer.cam.y = u.y * T; } }
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());

// ---------- sidebar ----------
function stopPlacing() { renderer.placing = null; canvas.classList.remove("placing"); hud.refresh(); }

$("side").addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest("button");
  if (!el) return;
  const d = el.dataset, w = world();
  if (d.tab) {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("on", b === el));
    for (const p of ["people", "build"]) $("pane-" + p).hidden = p !== d.tab;
    return;
  }
  if (d.u) {
    const u = w.units.find((x) => x.id === Number(d.u));
    if (u) { renderer.selected = u; renderer.cam.x = u.x * T; renderer.cam.y = u.y * T; renderer.clampCamera(); }
  } else if (d.work !== undefined) {
    const u = renderer.selected;
    if (u && w.units.includes(u)) w.setJob(u, d.work || null);
  } else if (d.b) {
    const b = BUILDING[d.b];
    if (b.size === 0) w.launchSatellite();
    else if (renderer.placing === d.b) stopPlacing();
    else { renderer.placing = d.b; canvas.classList.add("placing"); }
  }
  hud.refresh();
});

$("flights").addEventListener("click", () => setView("missions"));
function renderFlights() {
  $("flights").innerHTML = game.s.missions.map((m) => {
    const def = MISSION[m.id];
    return `<button type="button" title="Open mission control"><b>${def.name}</b><span class="pbar"><i style="width:${Math.min(100, (m.t / def.duration) * 100).toFixed(1)}%"></i></span><span class="tag">${Math.max(0, Math.ceil(def.duration - m.t))}s to arrival</span></button>`;
  }).join("");
}

$("fast").onclick = () => { hud.fast = !hud.fast; hud.refresh(); };

const resetBtn = $("reset");
let resetArmed = false;
resetBtn.onclick = () => {
  if (!resetArmed) {
    resetArmed = true;
    resetBtn.textContent = "Click again to wipe";
    setTimeout(() => { resetArmed = false; resetBtn.textContent = "New game"; }, 3000);
    return;
  }
  resetArmed = false;
  resetBtn.textContent = "New game";
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  $("overlay").hidden = true;
  start(null);
};

// handy for poking at the game from the dev tools console
(window as unknown as { __game: () => unknown }).__game = () => ({ game, colony, renderer, hud, setView });

// ---------- loop: the colony always runs, whatever you are looking at ----------
let last = performance.now(), saveT = 0, uiT = 0, helpT = 0;
function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const surface = view === "earth" || view === "moon";
  if (surface) {
    const pan = 600 * dt / renderer.cam.zoom;
    if (keys.has("w") || keys.has("arrowup")) renderer.cam.y -= pan;
    if (keys.has("s") || keys.has("arrowdown")) renderer.cam.y += pan;
    if (keys.has("a") || keys.has("arrowleft")) renderer.cam.x -= pan;
    if (keys.has("d") || keys.has("arrowright")) renderer.cam.x += pan;
    renderer.clampCamera();
  }
  const hadMoon = !!colony.moon;
  const steps = hud.fast ? 10 : 1;
  for (let i = 0; i < steps; i++) colony.tick(dt);
  if (!hadMoon && colony.moon) hud.rebuild();
  uiT += dt; saveT += dt; helpT += dt;
  if (uiT > 0.25) {
    uiT = 0;
    hud.refresh();
    if (surface) renderFlights();
    if (view === "space") solar.refreshPanel();
    if (view === "missions") missions.refresh();
    if (view === "tech") tree.refresh();
  }
  if (saveT > 5) { saveT = 0; save(); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $("help").style.opacity = "0"; }
  else if (helpT > 25) $("help").style.opacity = "0";
  if (surface) renderer.draw(now);
  if (view === "space") solar.draw(dt, now);
  if (view === "missions") missions.draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener("beforeunload", save);
