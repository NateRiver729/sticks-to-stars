// Procedural terrain and resource placement. Same seed, same world.
import type { NodeType } from "../data/types";
import { NODE_KIND } from "../data/nodes";

export const MAP_W = 96;
export const MAP_H = 72;

export enum Tile { Water, Sand, Grass, Forest, Hill }

export interface ResourceNode {
  id: number;
  type: NodeType;
  x: number;
  y: number;
  amount: number;
  max: number;
  /** small random offset and scale so the map doesn't look gridded */
  ox: number;
  oy: number;
  scale: number;
}

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function valueNoise(seed: number, scale: number) {
  const r = rng(seed);
  const gw = Math.ceil(MAP_W / scale) + 2, gh = Math.ceil(MAP_H / scale) + 2;
  const grid = Array.from({ length: gw * gh }, r);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const gx = x / scale, gy = y / scale;
    const x0 = Math.floor(gx), y0 = Math.floor(gy);
    const tx = smooth(gx - x0), ty = smooth(gy - y0);
    const v = (i: number, j: number) => grid[j * gw + i];
    const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx;
    const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

export interface MapData {
  tiles: Uint8Array;
  /** 0..1 per tile, for subtle color variation */
  shade: Float32Array;
  nodes: ResourceNode[];
  camp: { x: number; y: number };
}

export function generateMap(seed: number): MapData {
  const r = rng(seed * 7 + 3);
  const n1 = valueNoise(seed + 1, 14), n2 = valueNoise(seed + 2, 6), n3 = valueNoise(seed + 3, 3);
  const m1 = valueNoise(seed + 4, 11), m2 = valueNoise(seed + 5, 4);
  const tiles = new Uint8Array(MAP_W * MAP_H);
  const shade = new Float32Array(MAP_W * MAP_H);
  const cx = MAP_W / 2, cy = MAP_H / 2;

  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    // land in the middle, sea toward the edges
    const edge = Math.min(x, y, MAP_W - 1 - x, MAP_H - 1 - y) / 10;
    let e = n1(x, y) * 0.6 + n2(x, y) * 0.3 + n3(x, y) * 0.1;
    e = e * Math.min(1, 0.55 + edge * 0.45);
    const d = Math.hypot(x - cx, y - cy);
    if (d < 9) e = Math.max(e, 0.5 - d * 0.005); // keep the start area dry and flat-ish
    const m = m1(x, y) * 0.7 + m2(x, y) * 0.3;
    let t: Tile;
    if (e < 0.3) t = Tile.Water;
    else if (e < 0.34) t = Tile.Sand;
    else if (e > 0.66) t = Tile.Hill;
    else if (m > 0.56 && d > 4) t = Tile.Forest;
    else t = Tile.Grass;
    tiles[y * MAP_W + x] = t;
    shade[y * MAP_W + x] = n3(x, y) * 0.5 + r() * 0.5;
  }

  const camp = { x: Math.round(cx) - 1, y: Math.round(cy) - 1 };
  const nodes: ResourceNode[] = [];
  const taken = new Set<number>();
  for (let y = camp.y - 2; y <= camp.y + 3; y++) for (let x = camp.x - 2; x <= camp.x + 3; x++) taken.add(y * MAP_W + x);

  const place = (type: NodeType, x: number, y: number) => {
    const k = y * MAP_W + x;
    if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1 || taken.has(k) || tiles[k] === Tile.Water) return false;
    taken.add(k);
    const kind = NODE_KIND[type];
    const amount = Math.round(kind.amount * (0.8 + r() * 0.4));
    nodes.push({ id: nodes.length + 1, type, x, y, amount, max: amount, ox: (r() - 0.5) * 0.3, oy: (r() - 0.5) * 0.3, scale: 0.85 + r() * 0.3 });
    return true;
  };

  const nearWater = (x: number, y: number) => {
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (tiles[(y + j) * MAP_W + x + i] === Tile.Water) return true;
    return false;
  };

  for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) {
    const t = tiles[y * MAP_W + x], p = r();
    if (t === Tile.Forest) { if (p < 0.42) place("tree", x, y); else if (p < 0.5) place("deadwood", x, y); else if (p < 0.53) place("berry", x, y); }
    else if (t === Tile.Grass) {
      if (p < 0.02) place("grass", x, y); else if (p < 0.032) place("berry", x, y); else if (p < 0.042) place("rock", x, y);
      else if (p < 0.05) place("deadwood", x, y); else if (p < 0.06) place("tree", x, y);
    } else if (t === Tile.Hill) { if (p < 0.12) place("rock", x, y); else if (p < 0.17) place("ore", x, y); else if (p < 0.2) place("coal", x, y); }
    else if (t === Tile.Sand) { if (p < 0.12 && nearWater(x, y)) place("clay", x, y); }
  }

  // Make sure every resource the early game needs is within walking distance of camp.
  const ensure = (type: NodeType, count: number, minR: number, maxR: number) => {
    const ccx = camp.x + 0.5, ccy = camp.y + 0.5;
    let have = nodes.filter((n) => n.type === type && Math.hypot(n.x - ccx, n.y - ccy) <= maxR).length;
    for (let tries = 0; have < count && tries < 4000; tries++) {
      const a = r() * Math.PI * 2, d = minR + r() * (maxR - minR);
      if (place(type, Math.round(ccx + Math.cos(a) * d), Math.round(ccy + Math.sin(a) * d))) have++;
    }
  };
  ensure("deadwood", 5, 3, 7);
  ensure("rock", 4, 3, 7);
  ensure("grass", 4, 3, 7);
  ensure("berry", 5, 3, 8);
  ensure("tree", 10, 4, 11);
  ensure("clay", 3, 6, 16);
  ensure("ore", 4, 9, 18);
  ensure("coal", 4, 10, 20);
  ensure("oil", 3, 12, 22);
  return { tiles, shade, nodes, camp };
}
