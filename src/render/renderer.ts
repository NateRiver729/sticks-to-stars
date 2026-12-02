// Draws the world onto the main canvas each frame.
import { BUILDING } from "../data/buildings";
import { JOB, type Unit, type World, BUILD_RADIUS } from "../world/world";
import { MAP_H, MAP_W, Tile } from "../world/map";
import { drawBuilding, drawGuy, drawNode, drawRocket, RESOURCE_COLOR, T } from "./sprites";

export interface Camera { x: number; y: number; zoom: number }

const SKIN = ["#e0b48f", "#c68d63", "#8d5a3b", "#f1c9a5", "#a8714b"];
const HAIR = ["#2b1d14", "#5a3a22", "#1c1c1c", "#a0662e", "#d9c08a"];

const TILE_COLORS: Record<number, [number, number, number]> = {
  [Tile.Water]: [44, 92, 136],
  [Tile.Sand]: [214, 196, 140],
  [Tile.Grass]: [104, 150, 72],
  [Tile.Forest]: [74, 118, 56],
  [Tile.Hill]: [132, 126, 110],
};

export class Renderer {
  cam: Camera;
  private terrain: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  hoverTile: { x: number; y: number } | null = null;
  placing: string | null = null;
  selected: Unit | null = null;

  constructor(private canvas: HTMLCanvasElement, private world: World) {
    this.ctx = canvas.getContext("2d")!;
    this.terrain = this.paintTerrain();
    this.cam = { x: (world.camp.x + 1) * T, y: (world.camp.y + 1) * T, zoom: 1.6 };
  }

  private paintTerrain() {
    const w = this.world;
    const cv = document.createElement("canvas");
    cv.width = MAP_W * T; cv.height = MAP_H * T;
    const c = cv.getContext("2d")!;
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = w.tiles[y * MAP_W + x], s = w.shade[y * MAP_W + x];
      const [r, g, b] = TILE_COLORS[t];
      const k = 0.9 + s * 0.18;
      c.fillStyle = `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`;
      c.fillRect(x * T, y * T, T, T);
    }
    // soften: blend each tile into its neighbours a little (via a blurred copy), then add texture
    const soft = document.createElement("canvas");
    soft.width = MAP_W; soft.height = MAP_H;
    const sc = soft.getContext("2d")!;
    sc.drawImage(cv, 0, 0, MAP_W, MAP_H);
    c.globalAlpha = 1; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.drawImage(soft, 0, 0, MAP_W, MAP_H, 0, 0, MAP_W * T, MAP_H * T);
    c.globalAlpha = 1;
    const rand = mulberry(w.seed);
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = w.tiles[y * MAP_W + x];
      if (t === Tile.Grass || t === Tile.Forest) {
        for (let i = 0; i < 5; i++) {
          c.strokeStyle = t === Tile.Forest ? "rgba(40,80,30,.45)" : "rgba(150,190,100,.4)"; c.lineWidth = 1;
          const px = x * T + rand() * T, py = y * T + rand() * T;
          c.beginPath(); c.moveTo(px, py); c.lineTo(px + (rand() - 0.5) * 3, py - 3 - rand() * 3); c.stroke();
        }
      } else if (t === Tile.Hill) {
        for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(90,86,76,.5)"; c.fillRect(x * T + rand() * T, y * T + rand() * T, 2, 2); }
      }
    }
    return cv;
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.round(r.width * devicePixelRatio);
    this.canvas.height = Math.round(r.height * devicePixelRatio);
  }

  /** screen px (CSS) -> world px */
  toWorld(sx: number, sy: number) {
    const z = this.cam.zoom;
    const w = this.canvas.width / devicePixelRatio, h = this.canvas.height / devicePixelRatio;
    return { x: (sx - w / 2) / z + this.cam.x, y: (sy - h / 2) / z + this.cam.y };
  }

  clampCamera() {
    this.cam.zoom = Math.max(0.6, Math.min(3, this.cam.zoom));
    this.cam.x = Math.max(0, Math.min(MAP_W * T, this.cam.x));
    this.cam.y = Math.max(0, Math.min(MAP_H * T, this.cam.y));
  }

  draw(time: number) {
    const c = this.ctx, w = this.world, g = w.game, cam = this.cam;
    const t = time / 1000;
    const dpr = devicePixelRatio;
    const W = this.canvas.width, H = this.canvas.height;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#1d3f5e"; c.fillRect(0, 0, W, H);
    const z = cam.zoom * dpr;
    c.setTransform(z, 0, 0, z, W / 2 - cam.x * z, H / 2 - cam.y * z);
    c.imageSmoothingEnabled = true;

    // visible area in tiles
    const x0 = Math.max(0, Math.floor((cam.x - W / 2 / z) / T) - 2), x1 = Math.min(MAP_W, Math.ceil((cam.x + W / 2 / z) / T) + 2);
    const y0 = Math.max(0, Math.floor((cam.y - H / 2 / z) / T) - 2), y1 = Math.min(MAP_H, Math.ceil((cam.y + H / 2 / z) / T) + 3);
    c.drawImage(this.terrain, x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T, x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T);

    // glinting water
    c.strokeStyle = "rgba(220,240,255,.22)"; c.lineWidth = 1.2;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (w.tiles[y * MAP_W + x] !== Tile.Water) continue;
      const p = Math.sin(t * 1.5 + x * 1.7 + y * 2.3);
      if (p > 0.6) { const px = x * T + 8 + Math.sin(x * 3.1) * 6, py = y * T + 12 + Math.cos(y * 2.7) * 6; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 8, py); c.stroke(); }
    }

    // a dying Earth browns the land
    const decay = 1 - g.s.health / 100;
    if (decay > 0.02) { c.fillStyle = `rgba(120,86,40,${decay * 0.45})`; c.fillRect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); }

    // build area while placing
    if (this.placing) {
      c.strokeStyle = "rgba(233,162,59,.6)"; c.setLineDash([8, 6]); c.lineWidth = 2;
      c.beginPath(); c.arc((w.camp.x + 1) * T, (w.camp.y + 1) * T, BUILD_RADIUS * T, 0, 7); c.stroke(); c.setLineDash([]);
    }

    // everything that stands up gets sorted by its foot so things overlap correctly
    const items: { y: number; draw: () => void }[] = [];
    const busyNodes = new Set<number>();
    const busyBuildings = new Set<number>();
    for (const u of w.units) {
      if (u.state === "work" && u.node) busyNodes.add(u.node);
      if (u.state === "station" && u.timer > 0 && u.building) busyBuildings.add(u.building);
    }
    for (const n of w.nodes) {
      if (n.x < x0 || n.x >= x1 || n.y < y0 || n.y >= y1 || n.amount < 1 || !w.isRevealed(n)) continue;
      const px = (n.x + 0.5 + n.ox) * T, py = (n.y + 0.9 + n.oy) * T;
      items.push({ y: py, draw: () => drawNode(c, n.type, px, py, n.scale, Math.min(1, n.amount / n.max), t, busyNodes.has(n.id)) });
    }
    const stock = Object.values(g.s.r).reduce((a, b) => a + b, 0);
    const rocketReady = w.canBuild("satellite") || w.canBuild("colonyship");
    for (const b of w.buildings) {
      const size = BUILDING[b.kind].size;
      if (b.x + size < x0 || b.x > x1 || b.y + size < y0 || b.y > y1 + 2) continue;
      items.push({ y: (b.y + size) * T - 1, draw: () => drawBuilding(c, b.kind, b.x * T, b.y * T, size, t, busyBuildings.has(b.uid), { stock, rocketReady }) });
    }
    for (const u of w.units) {
      if (u.x < x0 - 1 || u.x > x1 + 1 || u.y < y0 - 1 || u.y > y1 + 1) continue;
      items.push({ y: u.y * T, draw: () => this.drawUnit(u) });
    }
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    // smoke from polluting work
    for (const b of w.buildings) {
      if (!busyBuildings.has(b.uid) || !["furnace", "steelmill", "refinery", "kiln"].includes(b.kind)) continue;
      const size = BUILDING[b.kind].size, sx = b.kind === "steelmill" ? (b.x + size) * T - 12 : b.kind === "furnace" ? b.x * T + T / 2 + 6 : (b.x + size / 2) * T;
      const sy = b.kind === "steelmill" ? (b.y + size) * T - 58 : b.kind === "furnace" ? (b.y + size) * T - 40 : (b.y + size) * T - 22;
      for (let i = 0; i < 5; i++) {
        const k = ((t * 0.5 + i / 5) % 1);
        c.fillStyle = `rgba(70,70,75,${0.35 * (1 - k)})`;
        c.beginPath(); c.arc(sx + Math.sin(k * 5 + i) * 6 + k * 14, sy - k * 50, 4 + k * 10, 0, 7); c.fill();
      }
    }

    // placement ghost
    if (this.placing && this.hoverTile) {
      const b = BUILDING[this.placing], size = b.size;
      const tx = this.hoverTile.x - Math.floor((size - 1) / 2), ty = this.hoverTile.y - Math.floor((size - 1) / 2);
      const ok = w.canPlace(this.placing, tx, ty) && w.canBuild(this.placing);
      c.globalAlpha = 0.6;
      drawBuilding(c, this.placing, tx * T, ty * T, size, t, false, {});
      c.globalAlpha = 1;
      c.fillStyle = ok ? "rgba(124,201,138,.25)" : "rgba(226,103,92,.3)";
      c.fillRect(tx * T, ty * T, size * T, size * T);
      c.strokeStyle = ok ? "#7cc98a" : "#e2675c"; c.lineWidth = 2; c.strokeRect(tx * T, ty * T, size * T, size * T);
    } else if (this.hoverTile) {
      const node = w.nodeAt(this.hoverTile.x, this.hoverTile.y);
      if (node) { c.strokeStyle = w.canHarvest(node) ? "rgba(255,255,255,.7)" : "rgba(226,103,92,.8)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse((node.x + 0.5) * T, (node.y + 0.85) * T, 13, 5, 0, 0, 7); c.stroke(); }
    }

    // rockets
    for (const l of w.launches) {
      const k = Math.max(0, l.t - 0.6);
      const lift = k * k * 90;
      for (let i = 0; i < 12; i++) {
        const age = (l.t * 3 + i / 12) % 1;
        c.fillStyle = `rgba(220,220,225,${0.4 * (1 - age)})`;
        c.beginPath(); c.arc(l.x * T + Math.sin(i * 7) * age * 30, l.y * T + 6 - lift * 0.3 * age, 6 + age * 22, 0, 7); c.fill();
      }
      drawRocket(c, l.x * T, l.y * T + 6 - lift, l.kind === "colonyship" ? 1.6 : 1, Math.min(1, l.t), t);
    }

    // floating numbers
    c.textAlign = "center"; c.font = "600 9px 'IBM Plex Mono', monospace";
    for (const p of w.popups) {
      c.globalAlpha = Math.max(0, 1 - p.t / 1.4);
      c.fillStyle = "rgba(0,0,0,.55)"; c.fillText(p.text, p.x * T + 0.8, (p.y - p.t * 0.8) * T + 0.8);
      c.fillStyle = p.color; c.fillText(p.text, p.x * T, (p.y - p.t * 0.8) * T);
    }
    c.globalAlpha = 1;

    // haze over everything when Earth is very sick
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (w.pollution > 0.3 || decay > 0.4) {
      c.fillStyle = `rgba(110,100,80,${Math.min(0.25, w.pollution * 0.08 + Math.max(0, decay - 0.4) * 0.3)})`;
      c.fillRect(0, 0, W, H);
    }
  }

  private drawUnit(u: Unit) {
    const job = u.job ? JOB[u.job] : undefined;
    const tool = job?.nodes?.includes("tree") ? "axe" : job?.nodes?.some((n) => n === "ore" || n === "coal" || n === "rock") ? "pick" : "none";
    const working = u.state === "work" || u.state === "gather" || (u.state === "station" && u.timer > 0) || u.state === "think";
    drawGuy(this.ctx, u.x * T, u.y * T, {
      shirt: u.isPlayer ? "#e9a23b" : job?.color ?? "#9a9488",
      skin: SKIN[u.id % SKIN.length],
      hair: HAIR[(u.id * 7) % HAIR.length],
      walking: u.state === "walk",
      working,
      anim: u.anim,
      facing: u.facing,
      carry: u.carry ? RESOURCE_COLOR[u.carry.res] ?? "#ccc" : undefined,
      tool: u.isPlayer && u.state === "gather" ? "pick" : tool,
      isPlayer: u.isPlayer,
      selected: this.selected === u,
      sitting: u.state === "think" || (u.job === "thinker" && u.state === "station") || (u.job === "scholar" && u.state === "station"),
    });
  }
}

function mulberry(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
