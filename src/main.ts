import "./style.css";
import { BUILDING } from "./data/buildings";
import { Game, freshState, migrate, type GameState } from "./game/game";
import { Renderer } from "./render/renderer";
import { T } from "./render/sprites";
import { Hud } from "./ui/hud";
import { createSky } from "./ui/sky";
import { World, type WorldSave } from "./world/world";

const SAVE_KEY = "sticks-to-stars-v002";
const canvas = document.getElementById("world") as HTMLCanvasElement;

function load(): { game: GameState; world: WorldSave } | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s?.game && s?.world ? { game: migrate(s.game), world: s.world } : null;
  } catch { return null; }
}

let game!: Game, world!: World, renderer!: Renderer, hud!: Hud, drawSky!: (t: number) => void;

function start(saved: ReturnType<typeof load>) {
  const fast = hud?.fast ?? false;
  game = new Game(saved?.game ?? freshState());
  world = new World(game, Math.floor(Math.random() * 1e9), saved?.world);
  renderer = new Renderer(canvas, world);
  renderer.selected = world.player;
  hud = new Hud(world, renderer);
  hud.fast = fast;
  drawSky = createSky(document.getElementById("sky") as HTMLCanvasElement, game);
  game.onStructureChange = () => hud.rebuild();
  game.onLog = () => hud.renderLog();
  world.onWin = () => hud.showWin();
  renderer.resize();
  hud.rebuild();
}

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ game: game.s, world: world.serialize() })); } catch { /* storage blocked: keep playing */ }
}

start(load());
addEventListener("resize", () => renderer.resize());

// ---------- mouse: drag to pan, click to select / command / place ----------
let down: { x: number; y: number; cx: number; cy: number } | null = null;
let dragged = false;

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
  const t = tileFromEvent(e);
  if (renderer.placing) {
    const kind = renderer.placing, size = BUILDING[kind].size;
    const tx = t.x - Math.floor((size - 1) / 2), ty = t.y - Math.floor((size - 1) / 2);
    if (world.place(kind, tx, ty)) { if (!e.shiftKey || !world.canBuild(kind)) stopPlacing(); }
    else world.popup(t.px, t.py, world.canBuild(kind) ? "Can't build here" : "Not enough materials", "#e2675c");
    hud.refresh();
    return;
  }
  const u = world.unitAt(t.px, t.py);
  if (u) { renderer.selected = u; hud.refresh(); return; }
  const who = renderer.selected ?? world.player;
  const note = world.command(who, t.x, t.y);
  if (note) world.popup(t.px, t.py - 0.3, note, note.startsWith("Needs") ? "#e2675c" : "#e6e4dc");
  hud.refresh();
}

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (renderer.placing) stopPlacing();
  else { renderer.selected = world.player; hud.refresh(); }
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
  keys.add(e.key.toLowerCase());
  if (e.key === "Escape") { if (renderer.placing) stopPlacing(); else renderer.selected = world.player; hud.refresh(); }
  if (e.key === " ") { e.preventDefault(); const u = renderer.selected ?? world.player; renderer.cam.x = u.x * T; renderer.cam.y = u.y * T; }
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());

// ---------- sidebar ----------
function stopPlacing() { renderer.placing = null; canvas.classList.remove("placing"); hud.refresh(); }

document.querySelector(".side")!.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest("button");
  if (!el) return;
  const d = el.dataset;
  if (d.tab) {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("on", b === el));
    for (const p of ["people", "build", "research"]) document.getElementById("pane-" + p)!.hidden = p !== d.tab;
    return;
  }
  if (d.j) world.assign(d.j, Number(d.d));
  else if (d.t) game.research(d.t);
  else if (d.b) {
    const b = BUILDING[d.b];
    if (b.size === 0) world.launch(d.b);
    else if (renderer.placing === d.b) stopPlacing();
    else { renderer.placing = d.b; canvas.classList.add("placing"); }
  }
  hud.refresh();
});

document.getElementById("fast")!.onclick = () => { hud.fast = !hud.fast; hud.refresh(); };
document.getElementById("solarbtn")!.onclick = () => { document.getElementById("solar")!.hidden = false; };
document.getElementById("solarclose")!.onclick = () => { document.getElementById("solar")!.hidden = true; };

const resetBtn = document.getElementById("reset")!;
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
  document.getElementById("overlay")!.hidden = true;
  start(null);
};

// handy for poking at the game from the dev tools console
(window as unknown as { __game: () => unknown }).__game = () => ({ game, world, renderer, hud });

// ---------- loop ----------
let last = performance.now(), saveT = 0, uiT = 0, helpT = 0;
function frame(now: number) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  // keyboard panning
  const pan = 600 * dt / renderer.cam.zoom;
  if (keys.has("w") || keys.has("arrowup")) renderer.cam.y -= pan;
  if (keys.has("s") || keys.has("arrowdown")) renderer.cam.y += pan;
  if (keys.has("a") || keys.has("arrowleft")) renderer.cam.x -= pan;
  if (keys.has("d") || keys.has("arrowright")) renderer.cam.x += pan;
  renderer.clampCamera();

  const steps = hud.fast ? 10 : 1;
  for (let i = 0; i < steps; i++) world.tick(dt);
  uiT += dt; saveT += dt; helpT += dt;
  if (uiT > 0.25) { uiT = 0; hud.refresh(); }
  if (saveT > 5) { saveT = 0; save(); }
  if (helpT > 25) document.getElementById("help")!.style.opacity = "0";
  renderer.draw(now);
  if (!document.getElementById("solar")!.hidden) drawSky(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener("beforeunload", save);
