import "./style.css";
import { Game, freshState } from "./game/game";
import { loadGame, saveGame } from "./game/save";
import { View } from "./ui/render";
import { createSky } from "./ui/sky";

let game = new Game(loadGame() ?? undefined);
let view = new View(game);
let drawSky = createSky(document.getElementById("sky") as HTMLCanvasElement, game);

function wire(g: Game) {
  g.onStructureChange = () => view.rebuild();
  g.onLog = () => view.renderLog();
  g.onWin = () => view.showWin();
}
wire(game);

document.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest("button");
  if (!el) return;
  const d = el.dataset;
  if (d.g) game.gather(d.g);
  else if (d.j) game.setJob(d.j, Number(d.d));
  else if (d.t) game.research(d.t);
  else if (d.b) game.build(d.b);
  else return;
  view.refresh();
});

const fastBtn = document.getElementById("fast")!;
fastBtn.onclick = () => { view.fast = !view.fast; view.refresh(); };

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
  const fast = view.fast;
  game = new Game(freshState());
  view = new View(game);
  view.fast = fast;
  drawSky = createSky(document.getElementById("sky") as HTMLCanvasElement, game);
  wire(game);
  saveGame(game.s);
  document.getElementById("overlay")!.hidden = true;
  view.rebuild();
};

let last = performance.now(), saveT = 0, uiT = 0;
function frame(now: number) {
  let dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (view.fast) dt *= 10;
  game.tick(dt);
  uiT += dt; saveT += dt;
  if (uiT > 0.2) { uiT = 0; view.refresh(); }
  if (saveT > 5) { saveT = 0; saveGame(game.s); }
  drawSky(now);
  requestAnimationFrame(frame);
}

view.rebuild();
requestAnimationFrame(frame);
