// Procedural terrain and resource placement. Same seed, same world.
import type { NodeType, Surface } from "../data/types";
import { NODE_KIND } from "../data/nodes";

export const MAP_SIZE: Record<Surface, { w: number; h: number }> = {
  earth: { w: 150, h: 110 },
  moon: { w: 90, h: 70 },
};

/** On the Moon: Sand = dark mare, Grass = grey highland, Forest = bright ejecta, Hill = crater rim, Water = shadowed crater floor. */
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

function valueNoise(seed: number, scale: number, w: number, h: number) {
  const r = rng(seed);
  const gw = Math.ceil(w / scale) + 3, gh = Math.ceil(h / scale) + 3;
  const grid = Array.from({ length: gw * gh }, r);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const gx = Math.max(0, x / scale), gy = Math.max(0, y / scale);
    const x0 = Math.min(gw - 2, Math.floor(gx)), y0 = Math.min(gh - 2, Math.floor(gy));
    const tx = smooth(Math.min(1, gx - x0)), ty = smooth(Math.min(1, gy - y0));
    const v = (i: number, j: number) => grid[j * gw + i];
    const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx;
    const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

export interface MapData {
  w: number;
  h: number;
  tiles: Uint8Array;
  /** 0..1 per tile, for subtle color variation */
  shade: Float32Array;
  nodes: ResourceNode[];
  camp: { x: number; y: number };
  /** Water tiles block walking on Earth. On the Moon nothing blocks. */
  blocks: (t: number) => boolean;
}

export function generateMap(seed: number, surface: Surface = "earth"): MapData {
  const { w, h } = MAP_SIZE[surface];
  const r = rng(seed * 7 + 3);
  const tiles = new Uint8Array(w * h);
  const shade = new Float32Array(w * h);
  const cx = w / 2, cy = h / 2;
  const n1 = valueNoise(seed + 1, 16, w, h), n2 = valueNoise(seed + 2, 6, w, h), n3 = valueNoise(seed + 3, 3, w, h);
  const m1 = valueNoise(seed + 4, 12, w, h), m2 = valueNoise(seed + 5, 4, w, h);

  if (surface === "earth") {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y) / 12;
      let e = n1(x, y) * 0.6 + n2(x, y) * 0.3 + n3(x, y) * 0.1;
      e = e * Math.min(1, 0.55 + edge * 0.45);
      const d = Math.hypot(x - cx, y - cy);
      if (d < 10) e = Math.max(e, 0.5 - d * 0.005); // keep the start area dry
      const m = m1(x, y) * 0.7 + m2(x, y) * 0.3;
      let t: Tile;
      if (e < 0.3) t = Tile.Water;
      else if (e < 0.34) t = Tile.Sand;
      else if (e > 0.66) t = Tile.Hill;
      else if (m > 0.56 && d > 4) t = Tile.Forest;
      else t = Tile.Grass;
      tiles[y * w + x] = t;
      shade[y * w + x] = n3(x, y) * 0.5 + r() * 0.5;
    }
  } else {
    // grey highlands with dark maria, pocked with craters
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = n1(x, y) * 0.7 + n2(x, y) * 0.3;
      tiles[y * w + x] = e < 0.42 ? Tile.Sand : (m2(x, y) > 0.7 ? Tile.Forest : Tile.Grass);
      shade[y * w + x] = n3(x, y) * 0.5 + r() * 0.5;
    }
    for (let i = 0; i < 26; i++) {
      const rad = 2 + r() * (i < 4 ? 6 : 3);
      const ccx = r() * w, ccy = r() * h;
      if (Math.hypot(ccx - cx, ccy - cy) < rad + 5) continue;
      for (let y = Math.floor(ccy - rad - 1); y <= ccy + rad + 1; y++) for (let x = Math.floor(ccx - rad - 1); x <= ccx + rad + 1; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const d = Math.hypot(x - ccx, y - ccy);
        if (d < rad - 0.8) tiles[y * w + x] = Tile.Water;
        else if (d < rad + 0.8) tiles[y * w + x] = Tile.Hill;
      }
    }
  }

  const camp = { x: Math.round(cx) - 1, y: Math.round(cy) - 1 };
  const nodes: ResourceNode[] = [];
  const taken = new Set<number>();
  for (let y = camp.y - 2; y <= camp.y + 3; y++) for (let x = camp.x - 2; x <= camp.x + 3; x++) taken.add(y * w + x);
  const blocks = surface === "earth" ? (t: number) => t === Tile.Water : () => false;

  const place = (type: NodeType, x: number, y: number) => {
    const k = y * w + x;
    if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1 || taken.has(k) || blocks(tiles[k])) return false;
    taken.add(k);
    const kind = NODE_KIND[type];
    const amount = Math.round(kind.amount * (0.8 + r() * 0.4));
    nodes.push({ id: nodes.length + 1, type, x, y, amount, max: amount, ox: (r() - 0.5) * 0.3, oy: (r() - 0.5) * 0.3, scale: 0.85 + r() * 0.3 });
    return true;
  };
  const nearWater = (x: number, y: number) => {
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (tiles[(y + j) * w + x + i] === Tile.Water) return true;
    return false;
  };

  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const t = tiles[y * w + x], p = r();
    if (surface === "earth") {
      if (t === Tile.Forest) { if (p < 0.42) place("tree", x, y); else if (p < 0.49) place("deadwood", x, y); else if (p < 0.52) place("berry", x, y); }
      else if (t === Tile.Grass) {
        if (p < 0.018) place("grass", x, y); else if (p < 0.028) place("berry", x, y); else if (p < 0.037) place("rock", x, y);
        else if (p < 0.044) place("deadwood", x, y); else if (p < 0.054) place("tree", x, y);
      } else if (t === Tile.Hill) { if (p < 0.11) place("rock", x, y); else if (p < 0.15) place("ore", x, y); else if (p < 0.18) place("coal", x, y); }
      else if (t === Tile.Sand) { if (p < 0.1 && nearWater(x, y)) place("clay", x, y); else if (p < 0.012) place("oil", x, y); }
    } else {
      if (t === Tile.Water) { if (p < 0.18) place("ice", x, y); }
      else if (t === Tile.Hill) { if (p < 0.1) place("ilmenite", x, y); }
      else if (t === Tile.Sand) { if (p < 0.03) place("helium3", x, y); else if (p < 0.05) place("regolith", x, y); }
      else { if (p < 0.035) place("regolith", x, y); else if (p < 0.045) place("ilmenite", x, y); }
    }
  }

  // Make sure what the early game needs is within walking distance of camp.
  const ensure = (type: NodeType, count: number, minR: number, maxR: number) => {
    const ccx = camp.x + 0.5, ccy = camp.y + 0.5;
    let have = nodes.filter((n) => n.type === type && Math.hypot(n.x - ccx, n.y - ccy) <= maxR).length;
    for (let tries = 0; have < count && tries < 4000; tries++) {
      const a = r() * Math.PI * 2, d = minR + r() * (maxR - minR);
      if (place(type, Math.round(ccx + Math.cos(a) * d), Math.round(ccy + Math.sin(a) * d))) have++;
    }
  };
  if (surface === "earth") {
    ensure("deadwood", 5, 3, 8);
    ensure("rock", 4, 3, 8);
    ensure("grass", 4, 3, 8);
    ensure("berry", 5, 3, 9);
    ensure("tree", 10, 4, 12);
    ensure("clay", 3, 7, 18);
    ensure("ore", 6, 10, 20);
    ensure("coal", 6, 12, 22);
    ensure("oil", 4, 14, 24);
  } else {
    ensure("regolith", 6, 3, 10);
    ensure("ilmenite", 4, 5, 14);
    ensure("ice", 5, 8, 22);
    ensure("helium3", 4, 8, 20);
  }
  return { w, h, tiles, shade, nodes, camp, blocks };
}
