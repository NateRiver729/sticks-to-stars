// Everything on the map is drawn with code, no image files. Coordinates are world pixels.
export const T = 32; // pixels per tile at zoom 1

type C = CanvasRenderingContext2D;

const shadow = (c: C, x: number, y: number, rx: number, ry = rx * 0.35) => {
  c.fillStyle = "rgba(10,14,8,.28)";
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
};
const circle = (c: C, x: number, y: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

// ---------- resource nodes (x, y = bottom centre of the tile) ----------
export function drawNode(c: C, type: string, x: number, y: number, scale: number, frac: number, t: number, busy: boolean) {
  const s = scale;
  switch (type) {
    case "tree": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 2, 12 * k);
      c.fillStyle = "#6b4a2b"; c.fillRect(x - 2.5 * k, y - 14 * k, 5 * k, 13 * k);
      const sway = Math.sin(t * 1.3 + x * 0.05) * 0.8;
      circle(c, x - 6 * k + sway, y - 18 * k, 8 * k, "#2f5e2c");
      circle(c, x + 6 * k + sway, y - 19 * k, 8 * k, "#2c5829");
      circle(c, x + sway, y - 26 * k, 9.5 * k, "#376b31");
      circle(c, x - 2 * k + sway, y - 28 * k, 4.5 * k, "#4b8540");
      return;
    }
    case "deadwood": {
      shadow(c, x, y - 4, 11 * s);
      c.lineCap = "round";
      const n = Math.max(1, Math.ceil(frac * 4));
      const sticks = [[-10, -6, 8, -10], [-7, -12, 10, -5], [-9, -3, 6, -13], [-3, -4, 11, -11]];
      for (let i = 0; i < n; i++) {
        const [a, b, d, e] = sticks[i];
        c.strokeStyle = i % 2 ? "#7a5634" : "#8f6840"; c.lineWidth = 2.6 * s;
        c.beginPath(); c.moveTo(x + a * s, y + b * s); c.lineTo(x + d * s, y + e * s); c.stroke();
      }
      return;
    }
    case "rock": {
      const k = s * (0.6 + 0.4 * frac);
      shadow(c, x, y - 3, 12 * k);
      c.fillStyle = "#7d7f84";
      c.beginPath(); c.moveTo(x - 12 * k, y - 3); c.lineTo(x - 9 * k, y - 12 * k); c.lineTo(x - 1 * k, y - 15 * k); c.lineTo(x + 8 * k, y - 11 * k); c.lineTo(x + 12 * k, y - 3); c.closePath(); c.fill();
      c.fillStyle = "#9a9ca1";
      c.beginPath(); c.moveTo(x - 8 * k, y - 11 * k); c.lineTo(x - 1 * k, y - 14 * k); c.lineTo(x + 4 * k, y - 11 * k); c.lineTo(x - 3 * k, y - 8 * k); c.closePath(); c.fill();
      circle(c, x + 9 * k, y - 4, 3.5 * k, "#6c6e73");
      return;
    }
    case "grass": {
      c.lineCap = "round"; c.lineWidth = 1.6 * s;
      const n = Math.max(3, Math.round(9 * frac));
      for (let i = 0; i < n; i++) {
        const bx = x + (i - n / 2) * 2.4 * s, sway = Math.sin(t * 2 + i + x * 0.1) * 2.5;
        c.strokeStyle = i % 2 ? "#b9c46a" : "#9fb456";
        c.beginPath(); c.moveTo(bx, y - 2); c.quadraticCurveTo(bx + sway * 0.5, y - 10 * s, bx + sway, y - (14 + (i % 3) * 3) * s); c.stroke();
      }
      return;
    }
    case "berry": {
      shadow(c, x, y - 3, 11 * s);
      circle(c, x - 4 * s, y - 9 * s, 7 * s, "#2f6a35");
      circle(c, x + 5 * s, y - 8 * s, 6.5 * s, "#2b6131");
      circle(c, x, y - 13 * s, 7 * s, "#367a3c");
      const dots = [[-6, -11], [3, -14], [6, -7], [-2, -6], [-1, -16], [8, -11], [-7, -6]];
      const n = Math.round(frac * dots.length);
      for (let i = 0; i < n; i++) circle(c, x + dots[i][0] * s, y + dots[i][1] * s, 1.8 * s, "#d8394f");
      return;
    }
    case "clay": {
      c.fillStyle = "#b9764a";
      c.beginPath(); c.ellipse(x, y - 7, 13 * s * (0.6 + 0.4 * frac), 6 * s, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(90,50,25,.6)"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x - 7 * s, y - 8); c.lineTo(x + 2 * s, y - 6); c.moveTo(x - 1 * s, y - 10); c.lineTo(x + 7 * s, y - 8); c.stroke();
      return;
    }
    case "ore": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 3, 13 * k);
      c.fillStyle = "#55555c";
      c.beginPath(); c.moveTo(x - 13 * k, y - 3); c.lineTo(x - 8 * k, y - 16 * k); c.lineTo(x + 3 * k, y - 19 * k); c.lineTo(x + 12 * k, y - 10 * k); c.lineTo(x + 13 * k, y - 3); c.closePath(); c.fill();
      for (const [a, b] of [[-5, -10], [2, -14], [6, -7], [-8, -6], [0, -6]]) circle(c, x + a * k, y + b * k, 1.9 * k, "#d27a3a");
      if (busy) circle(c, x + 2 * k, y - 14 * k, 2.5 * k + Math.sin(t * 20) * 0.6, "rgba(255,210,140,.7)");
      return;
    }
    case "coal": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 3, 12 * k);
      for (const [a, b, r] of [[-6, -6, 6], [4, -7, 7], [-1, -12, 6], [8, -3, 4]]) circle(c, x + a * k, y + b * k, r * k, "#24252a");
      circle(c, x - 2 * k, y - 14 * k, 2 * k, "#5a5d68");
      return;
    }
    case "oil": {
      c.fillStyle = "#121216";
      c.beginPath(); c.ellipse(x, y - 7, 12 * s, 5.5 * s, 0, 0, 7); c.fill();
      c.strokeStyle = `hsla(${(t * 40 + x) % 360},60%,60%,.35)`; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(x - 2, y - 8, 6 * s, 2.2 * s, 0, 0, 7); c.stroke();
      if (busy) { // a little pump jack
        const a = Math.sin(t * 3) * 0.35;
        c.fillStyle = "#3b3f49"; c.fillRect(x - 1.5, y - 22, 3, 16);
        c.save(); c.translate(x, y - 22); c.rotate(a);
        c.fillStyle = "#d1a03a"; c.fillRect(-12, -2, 24, 4); c.fillStyle = "#3b3f49"; c.fillRect(-14, -4, 5, 8);
        c.restore();
      }
      return;
    }
  }
}

// ---------- buildings (x, y = top-left in world px, size in tiles) ----------
export function drawBuilding(c: C, kind: string, x: number, y: number, size: number, t: number, busy: boolean, extra: { stock?: number; rocketReady?: boolean }) {
  const w = size * T, cx = x + w / 2, by = y + w; // bottom
  switch (kind) {
    case "camp": {
      c.fillStyle = "#8a7350"; c.beginPath(); c.ellipse(cx, by - w * 0.4, w * 0.48, w * 0.36, 0, 0, 7); c.fill();
      // goods pile grows with the stockpile
      const piles = Math.min(6, 1 + Math.floor(Math.log10(1 + (extra.stock ?? 0)) * 1.6));
      const cols = ["#8f6840", "#7d7f84", "#b9c46a", "#d8394f", "#a8743f", "#b9764a"];
      for (let i = 0; i < piles; i++) { c.fillStyle = cols[i]; c.fillRect(x + 8 + (i % 3) * 9, by - 18 - Math.floor(i / 3) * 7, 8, 7); }
      // tarp shelter
      c.fillStyle = "#a35a3c"; c.beginPath(); c.moveTo(cx + 4, by - 10); c.lineTo(cx + 18, by - 38); c.lineTo(cx + 30, by - 10); c.closePath(); c.fill();
      c.fillStyle = "#7d4129"; c.beginPath(); c.moveTo(cx + 18, by - 38); c.lineTo(cx + 30, by - 10); c.lineTo(cx + 22, by - 10); c.closePath(); c.fill();
      c.strokeStyle = "#5b4128"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, by - 8); c.lineTo(x + 6, by - 46); c.stroke();
      c.fillStyle = "#e9a23b"; c.beginPath(); c.moveTo(x + 6, by - 46); c.lineTo(x + 20 + Math.sin(t * 4) * 2, by - 42); c.lineTo(x + 6, by - 38); c.fill();
      return;
    }
    case "leanto":
      shadow(c, cx, by - 4, 14);
      c.strokeStyle = "#7a5634"; c.lineWidth = 2.5; c.lineCap = "round";
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + 4 + i * 4.5, by - 4); c.lineTo(x + 8 + i * 3, by - 24); c.stroke(); }
      c.fillStyle = "#9fb456"; c.fillRect(x + 6, by - 26, 20, 4);
      return;
    case "campfire": {
      const g = c.createRadialGradient(cx, by - 10, 0, cx, by - 10, 46);
      g.addColorStop(0, "rgba(255,170,60,.35)"); g.addColorStop(1, "rgba(255,170,60,0)");
      c.fillStyle = g; c.fillRect(cx - 46, by - 56, 92, 92);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; circle(c, cx + Math.cos(a) * 10, by - 9 + Math.sin(a) * 5, 3, "#77777c"); }
      for (let i = 0; i < 3; i++) {
        const h = 12 + Math.sin(t * 9 + i * 2) * 4;
        c.fillStyle = i === 1 ? "#ffd27a" : "#e9733b";
        c.beginPath(); c.moveTo(cx - 6 + i * 4, by - 8); c.quadraticCurveTo(cx - 4 + i * 4, by - 8 - h, cx - 2 + i * 4 + Math.sin(t * 7 + i), by - 10 - h); c.quadraticCurveTo(cx + i * 4, by - 8 - h / 2, cx + 2 + i * 4, by - 8); c.fill();
      }
      return;
    }
    case "hut":
      shadow(c, cx, by - 4, 15);
      c.fillStyle = "#8b6a44"; c.fillRect(x + 5, by - 16, w - 10, 13);
      c.fillStyle = "#c9a356"; c.beginPath(); c.moveTo(x + 1, by - 14); c.lineTo(cx, by - 34); c.lineTo(x + w - 1, by - 14); c.closePath(); c.fill();
      c.fillStyle = "#a9853e"; c.beginPath(); c.moveTo(cx, by - 34); c.lineTo(x + w - 1, by - 14); c.lineTo(cx + 3, by - 14); c.closePath(); c.fill();
      c.fillStyle = "#3a2a1a"; c.fillRect(cx - 3, by - 11, 6, 8);
      return;
    case "farm": {
      c.fillStyle = "#6b5232"; c.fillRect(x + 2, y + 6, w - 4, w - 8);
      const ripe = (Math.sin(t * 0.3 + x) + 1) / 2;
      for (let r = 0; r < 6; r++) {
        c.strokeStyle = r % 2 ? "#7fae4a" : `rgb(${170 + ripe * 60},${180 + ripe * 20},70)`; c.lineWidth = 4;
        c.beginPath(); c.moveTo(x + 6, y + 12 + r * 8.5); c.lineTo(x + w - 6, y + 12 + r * 8.5); c.stroke();
      }
      c.strokeStyle = "#8f6840"; c.lineWidth = 1.5; c.strokeRect(x + 1, y + 5, w - 2, w - 6);
      return;
    }
    case "kiln":
      shadow(c, cx, by - 4, 14);
      c.fillStyle = "#a8583e"; c.beginPath(); c.arc(cx, by - 10, 13, Math.PI, 0); c.lineTo(cx + 13, by - 4); c.lineTo(cx - 13, by - 4); c.fill();
      c.fillStyle = busy ? `rgba(255,${140 + Math.sin(t * 10) * 30},60,1)` : "#2a1a14"; c.beginPath(); c.arc(cx, by - 6, 5, Math.PI, 0); c.fill();
      return;
    case "house":
      shadow(c, cx, by - 3, 15);
      c.fillStyle = "#b5523c"; c.fillRect(x + 4, by - 20, w - 8, 17);
      c.fillStyle = "#6e2f25"; c.beginPath(); c.moveTo(x + 1, by - 19); c.lineTo(cx, by - 34); c.lineTo(x + w - 1, by - 19); c.closePath(); c.fill();
      c.fillStyle = "#ffd88a"; c.fillRect(x + 8, by - 15, 5, 5); c.fillRect(x + w - 13, by - 15, 5, 5);
      c.fillStyle = "#3a2318"; c.fillRect(cx - 3, by - 11, 6, 8);
      return;
    case "library":
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#c8c3b4"; c.fillRect(x + 6, by - 34, w - 12, 31);
      c.fillStyle = "#e4dfd0"; c.beginPath(); c.moveTo(x + 2, by - 34); c.lineTo(cx, by - 50); c.lineTo(x + w - 2, by - 34); c.closePath(); c.fill();
      c.fillStyle = "#a9a393"; for (let i = 0; i < 5; i++) c.fillRect(x + 10 + i * ((w - 24) / 4), by - 32, 4, 27);
      c.fillStyle = "#e4dfd0"; c.fillRect(x + 4, by - 6, w - 8, 4);
      return;
    case "furnace":
      shadow(c, cx, by - 3, 13);
      c.fillStyle = "#6d6a66"; c.fillRect(x + 6, by - 20, w - 12, 17);
      c.fillStyle = "#57534f"; c.fillRect(cx + 2, by - 40, 8, 22);
      c.fillStyle = busy ? `rgb(255,${130 + Math.sin(t * 12) * 40},50)` : "#2a2420"; c.fillRect(x + 10, by - 13, 8, 7);
      return;
    case "warehouse":
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#8a5a35"; c.fillRect(x + 4, by - 30, w - 8, 27);
      c.fillStyle = "#5e3a22"; c.beginPath(); c.moveTo(x, by - 28); c.lineTo(cx, by - 46); c.lineTo(x + w, by - 28); c.closePath(); c.fill();
      c.strokeStyle = "#e6e4dc"; c.lineWidth = 2; c.strokeRect(cx - 9, by - 20, 18, 17);
      c.beginPath(); c.moveTo(cx - 9, by - 20); c.lineTo(cx + 9, by - 3); c.moveTo(cx + 9, by - 20); c.lineTo(cx - 9, by - 3); c.stroke();
      return;
    case "steelmill":
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#5b6270"; c.fillRect(x + 3, by - 30, w - 6, 27);
      c.fillStyle = "#475060"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 3 + i * 14.5, by - 30); c.lineTo(x + 3 + i * 14.5, by - 40); c.lineTo(x + 17 + i * 14.5, by - 30); c.fill(); }
      c.fillStyle = "#3a404c"; c.fillRect(x + w - 16, by - 58, 8, 30); c.fillRect(x + w - 28, by - 52, 7, 24);
      if (busy) { c.fillStyle = `rgba(255,140,50,${0.6 + Math.sin(t * 8) * 0.3})`; c.fillRect(x + 10, by - 16, 20, 8); }
      return;
    case "apartment":
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#7c8394"; c.fillRect(x + 8, by - 76, w - 16, 73);
      for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
        const lit = Math.sin(r * 7.3 + k * 3.1 + Math.floor(t / 4)) > 0;
        c.fillStyle = lit ? "#ffd88a" : "#4a5060"; c.fillRect(x + 13 + k * 11, by - 71 + r * 8.5, 6, 5);
      }
      return;
    case "refinery":
      shadow(c, cx, by - 3, w / 2);
      for (const [a, r] of [[16, 11], [38, 9]]) { c.fillStyle = "#c8ccd4"; c.fillRect(x + a - r, by - 20, r * 2, 17); c.fillStyle = "#e0e3e8"; c.beginPath(); c.ellipse(x + a, by - 20, r, 4, 0, 0, 7); c.fill(); }
      c.fillStyle = "#6b7280"; c.fillRect(x + w - 12, by - 62, 5, 59);
      if (busy) { c.fillStyle = "#ffb347"; c.beginPath(); c.moveTo(x + w - 13, by - 62); c.quadraticCurveTo(x + w - 10 + Math.sin(t * 12) * 3, by - 78, x + w - 6, by - 62); c.fill(); }
      return;
    case "chipfab":
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#e6e8ee"; c.fillRect(x + 4, by - 28, w - 8, 25);
      c.fillStyle = "#5ac4b5"; c.fillRect(x + 4, by - 16, w - 8, 4);
      c.fillStyle = "#c2c7d2"; c.fillRect(x + 10, by - 36, 14, 8); c.fillRect(x + 32, by - 34, 10, 6);
      return;
    case "lab":
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#d9dce4"; c.fillRect(x + 6, by - 22, w - 12, 19);
      c.fillStyle = "#eef0f5"; c.beginPath(); c.arc(cx, by - 22, 16, Math.PI, 0); c.fill();
      c.strokeStyle = "#8a93a6"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, by - 38); c.lineTo(cx + 10, by - 52); c.stroke();
      circle(c, cx + 10, by - 52, 2.5 + Math.sin(t * 5) * 0.8, "#e9a23b");
      return;
    case "launchpad": {
      c.fillStyle = "#8d9099"; c.fillRect(x + 4, y + 10, w - 8, w - 12);
      c.strokeStyle = "#e9a23b"; c.lineWidth = 2; c.beginPath(); c.arc(cx, y + w / 2 + 4, w / 3, 0, 7); c.stroke();
      c.fillStyle = "#59606e"; c.fillRect(x + w - 20, y - 30, 7, w + 22);
      for (let i = 0; i < 6; i++) { c.strokeStyle = "#59606e"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + w - 20, y - 26 + i * 16); c.lineTo(x + w - 13, y - 18 + i * 16); c.stroke(); }
      if (extra.rocketReady) drawRocket(c, cx, y + w / 2 + 6, 1, 0, t);
      return;
    }
  }
}

export function drawRocket(c: C, x: number, y: number, scale: number, thrust: number, t: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  if (thrust > 0) {
    const h = 18 + thrust * 30 + Math.sin(t * 40) * 4;
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#fff3c4"); g.addColorStop(0.4, "#ffb347"); g.addColorStop(1, "rgba(233,90,40,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, h * 1.2, 6, 0); c.fill();
  }
  c.fillStyle = "#eef0f5"; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -40); c.quadraticCurveTo(0, -60, 6, -40); c.lineTo(6, 0); c.closePath(); c.fill();
  c.fillStyle = "#c0392b"; c.beginPath(); c.moveTo(-6, -2); c.lineTo(-12, 4); c.lineTo(-6, -14); c.fill(); c.beginPath(); c.moveTo(6, -2); c.lineTo(12, 4); c.lineTo(6, -14); c.fill();
  circle(c, 0, -32, 2.5, "#5ab4dd");
  c.restore();
}

// ---------- people ----------
export interface GuyLook { shirt: string; skin: string; hair: string; walking: boolean; working: boolean; anim: number; facing: number; carry?: string; tool?: "axe" | "pick" | "none"; isPlayer?: boolean; selected?: boolean; sitting?: boolean }

export function drawGuy(c: C, x: number, y: number, g: GuyLook) {
  if (g.selected) { c.strokeStyle = "#e9a23b"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, 9, 3.6, 0, 0, 7); c.stroke(); }
  shadow(c, x, y, 6, 2.2);
  const step = g.walking ? Math.sin(g.anim * 13) : 0;
  const bob = g.walking ? Math.abs(step) * 1.2 : g.working ? Math.abs(Math.sin(g.anim * 6)) * 0.8 : 0;
  const top = y - bob;
  // legs
  c.strokeStyle = "#3b3530"; c.lineWidth = 2.2; c.lineCap = "round";
  if (g.sitting) { c.beginPath(); c.moveTo(x - 2, top - 5); c.lineTo(x + 3 * g.facing, top - 3); c.moveTo(x + 1, top - 5); c.lineTo(x + 5 * g.facing, top - 3); c.stroke(); }
  else { c.beginPath(); c.moveTo(x - 1.5, top - 7); c.lineTo(x - 1.5 + step * 2.5, top - 1); c.moveTo(x + 1.5, top - 7); c.lineTo(x + 1.5 - step * 2.5, top - 1); c.stroke(); }
  const body = g.sitting ? top - 3 : top;
  // shirt
  c.fillStyle = g.shirt; c.beginPath(); c.roundRect(x - 4, body - 15, 8, 9, 2.5); c.fill();
  // arms + tool
  const swing = g.working ? Math.sin(g.anim * 9) : g.walking ? -step * 0.5 : 0;
  c.save(); c.translate(x + 2.5 * g.facing, body - 13); c.rotate(g.facing * (0.4 + swing * 0.9));
  c.strokeStyle = g.skin; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 6); c.stroke();
  if (g.tool === "axe" || g.tool === "pick") {
    c.strokeStyle = "#6b4a2b"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -4); c.stroke();
    c.strokeStyle = "#b8bcc6"; c.lineWidth = 2; c.beginPath();
    if (g.tool === "axe") { c.moveTo(0, -4); c.lineTo(3 * g.facing, -2); } else { c.moveTo(-3, -4); c.quadraticCurveTo(0, -6, 3, -4); }
    c.stroke();
  }
  c.restore();
  c.strokeStyle = g.skin; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 2.5 * g.facing, body - 13); c.lineTo(x - 3 * g.facing - swing * 1.5, body - 8); c.stroke();
  // head
  circle(c, x, body - 19, 3.6, g.skin);
  c.fillStyle = g.hair; c.beginPath(); c.arc(x, body - 20, 3.7, Math.PI * 1.05, Math.PI * 1.95); c.fill();
  if (g.carry) { c.fillStyle = g.carry; c.beginPath(); c.roundRect(x - 4 - 3 * g.facing, body - 17, 6, 7, 1.5); c.fill(); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1; c.stroke(); }
  if (g.isPlayer) { // a little banner so you can always spot yourself
    c.fillStyle = "#e9a23b"; c.beginPath(); c.moveTo(x - 3.5, body - 28); c.lineTo(x + 3.5, body - 28); c.lineTo(x, body - 24); c.closePath(); c.fill();
  }
}

export const RESOURCE_COLOR: Record<string, string> = {
  sticks: "#8f6840", stones: "#8a8c91", fiber: "#b9c46a", food: "#d8394f", wood: "#a8743f", clay: "#b9764a",
  ore: "#d27a3a", coal: "#24252a", oil: "#121216", knowledge: "#9db3ff",
};
