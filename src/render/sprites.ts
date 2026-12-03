// Everything on the map is drawn with code, no image files. Coordinates are world pixels.
export const T = 32; // pixels per tile at zoom 1

type C = CanvasRenderingContext2D;

const shadow = (c: C, x: number, y: number, rx: number, ry = rx * 0.35) => {
  c.fillStyle = "rgba(10,14,8,.28)";
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
};
const circle = (c: C, x: number, y: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

// ---------- resource nodes (x, y = bottom centre of the tile) ----------
/** mix two #rrggbb colors */
const mix = (a: string, b: string, f: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(",")})`;
};

export function drawNode(c: C, type: string, x: number, y: number, scale: number, frac: number, t: number, busy: boolean, tint?: string) {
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
      c.fillStyle = tint ? mix("#7d7f84", tint, 0.55) : "#7d7f84";
      c.beginPath(); c.moveTo(x - 12 * k, y - 3); c.lineTo(x - 9 * k, y - 12 * k); c.lineTo(x - 1 * k, y - 15 * k); c.lineTo(x + 8 * k, y - 11 * k); c.lineTo(x + 12 * k, y - 3); c.closePath(); c.fill();
      c.fillStyle = tint ? mix("#9a9ca1", tint, 0.45) : "#9a9ca1";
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
    case "coppervein": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 3, 13 * k);
      c.fillStyle = "#6a5a4c";
      c.beginPath(); c.moveTo(x - 13 * k, y - 3); c.lineTo(x - 9 * k, y - 15 * k); c.lineTo(x + 2 * k, y - 18 * k); c.lineTo(x + 12 * k, y - 11 * k); c.lineTo(x + 13 * k, y - 3); c.closePath(); c.fill();
      c.fillStyle = "#3f9e7a"; // malachite green
      c.beginPath(); c.moveTo(x - 7 * k, y - 12 * k); c.lineTo(x + 1 * k, y - 15 * k); c.lineTo(x + 5 * k, y - 9 * k); c.lineTo(x - 3 * k, y - 7 * k); c.closePath(); c.fill();
      for (const [a, b] of [[7, -6], [-9, -6], [3, -5]]) circle(c, x + a * k, y + b * k, 1.8 * k, "#2f6fb5"); // azurite blue
      circle(c, x + 8 * k, y - 11 * k, 1.5 * k, "#c8743a");
      if (busy) circle(c, x + 1 * k, y - 14 * k, 2.5 * k + Math.sin(t * 20) * 0.6, "rgba(255,210,140,.7)");
      return;
    }
    case "galena": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 3, 12 * k);
      c.fillStyle = "#cfcabb"; // limestone host
      c.beginPath(); c.moveTo(x - 12 * k, y - 3); c.lineTo(x - 10 * k, y - 13 * k); c.lineTo(x + 3 * k, y - 16 * k); c.lineTo(x + 12 * k, y - 9 * k); c.lineTo(x + 12 * k, y - 3); c.closePath(); c.fill();
      c.fillStyle = "#6c7480";
      for (const [a, b, r] of [[-4, -10, 3.2], [3, -12, 2.6], [5, -6, 2.4], [-7, -6, 2]]) c.fillRect(x + (a - r / 2) * k, y + (b - r / 2) * k, r * k, r * k);
      c.fillStyle = "#c6ccd6";
      for (const [a, b] of [[-5, -11], [2.5, -13], [4.5, -7]]) c.fillRect(x + a * k, y + b * k, 1.1 * k, 1.1 * k);
      if (busy) circle(c, x, y - 12 * k, 2.4 * k + Math.sin(t * 20) * 0.6, "rgba(255,210,140,.7)");
      return;
    }
    case "tinlode": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 3, 12 * k);
      c.fillStyle = "#b9a3a0"; // granite host
      c.beginPath(); c.moveTo(x - 12 * k, y - 3); c.lineTo(x - 8 * k, y - 14 * k); c.lineTo(x + 4 * k, y - 17 * k); c.lineTo(x + 12 * k, y - 8 * k); c.lineTo(x + 12 * k, y - 3); c.closePath(); c.fill();
      c.strokeStyle = "#e9e4d8"; c.lineWidth = 2 * k; // a quartz vein with cassiterite
      c.beginPath(); c.moveTo(x - 9 * k, y - 5 * k); c.lineTo(x + 8 * k, y - 13 * k); c.stroke();
      for (const [a, b] of [[-5, -7], [0, -9], [5, -11.5]]) circle(c, x + a * k, y + b * k, 1.7 * k, "#2a2220");
      if (busy) circle(c, x, y - 10 * k, 2.4 * k + Math.sin(t * 20) * 0.6, "rgba(255,210,140,.7)");
      return;
    }
    case "placer": {
      const k = s * (0.7 + 0.3 * frac);
      c.fillStyle = "rgba(170,150,110,.85)";
      c.beginPath(); c.ellipse(x, y - 5, 13 * k, 5 * k, 0, 0, 7); c.fill();
      for (const [a, b, r, col] of [[-7, -5, 2.2, "#8d8a80"], [-2, -7, 1.8, "#a59e8c"], [4, -4, 2.4, "#7c7a74"], [8, -6, 1.5, "#9b968a"], [1, -3, 1.4, "#2b2624"], [-4, -3, 1.1, "#2b2624"]] as [number, number, number, string][]) circle(c, x + a * k, y + b * k, r * k, col);
      const glint = 0.5 + 0.5 * Math.sin(t * 3 + x);
      circle(c, x + 5 * k, y - 7 * k, 0.9 * k, `rgba(255,224,130,${0.4 + glint * 0.5})`);
      if (busy) { c.strokeStyle = "rgba(200,230,255,.7)"; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y - 5, 6 * k + Math.sin(t * 6) * 2, 2.5 * k, 0, 0, 7); c.stroke(); }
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
    // ----- the Moon -----
    case "regolith": {
      const k = s * (0.6 + 0.4 * frac);
      c.fillStyle = "#8e8e95"; c.beginPath(); c.ellipse(x, y - 5, 13 * k, 6 * k, 0, 0, 7); c.fill();
      c.fillStyle = "#b4b4bb"; c.beginPath(); c.ellipse(x - 2, y - 7, 8 * k, 3.5 * k, 0, 0, 7); c.fill();
      for (const [a, b] of [[-8, -4], [6, -6], [2, -3]]) circle(c, x + a * k, y + b * k, 1.2 * k, "#6f6f76");
      if (busy) for (let i = 0; i < 3; i++) circle(c, x + Math.sin(t * 9 + i * 2) * 8, y - 10 - ((t * 2 + i / 3) % 1) * 10, 1.4, "rgba(200,200,210,.6)");
      return;
    }
    case "ilmenite": {
      const k = s * (0.65 + 0.35 * frac);
      shadow(c, x, y - 3, 12 * k);
      c.fillStyle = "#3d3f47";
      c.beginPath(); c.moveTo(x - 12 * k, y - 3); c.lineTo(x - 7 * k, y - 15 * k); c.lineTo(x + 4 * k, y - 17 * k); c.lineTo(x + 12 * k, y - 8 * k); c.lineTo(x + 11 * k, y - 3); c.closePath(); c.fill();
      for (const [a, b] of [[-4, -9], [3, -13], [7, -6], [-7, -5]]) circle(c, x + a * k, y + b * k, 1.6 * k, "#b9c2d6");
      if (busy) circle(c, x + 2 * k, y - 13 * k, 2.4 * k + Math.sin(t * 20) * 0.6, "rgba(220,230,255,.7)");
      return;
    }
    case "ice": {
      const k = s * (0.6 + 0.4 * frac);
      c.fillStyle = "rgba(160,215,240,.85)";
      c.beginPath(); c.moveTo(x - 10 * k, y - 3); c.lineTo(x - 6 * k, y - 13 * k); c.lineTo(x, y - 9 * k); c.lineTo(x + 5 * k, y - 16 * k); c.lineTo(x + 10 * k, y - 3); c.closePath(); c.fill();
      c.fillStyle = "rgba(235,250,255,.9)"; c.beginPath(); c.moveTo(x + 5 * k, y - 16 * k); c.lineTo(x + 7 * k, y - 8 * k); c.lineTo(x + 3 * k, y - 8 * k); c.closePath(); c.fill();
      if (Math.sin(t * 2 + x) > 0.9) circle(c, x - 5 * k, y - 11 * k, 1.5, "#fff");
      return;
    }
    case "helium3": {
      c.fillStyle = "#2c2c33"; c.beginPath(); c.ellipse(x, y - 5, 13 * s, 5.5 * s, 0, 0, 7); c.fill();
      const glow = 0.25 + 0.2 * Math.sin(t * 2 + x * 0.1);
      c.fillStyle = `rgba(200,160,255,${glow * frac + 0.1})`; c.beginPath(); c.ellipse(x, y - 6, 9 * s, 3.5 * s, 0, 0, 7); c.fill();
      if (busy) { c.fillStyle = "#c0c4cf"; c.fillRect(x - 2, y - 18, 4, 12); c.fillStyle = "#d9b8ff"; c.fillRect(x - 4, y - 20, 8, 3); }
      return;
    }
  }
}

// ---------- buildings (x, y = top-left in world px, size in tiles) ----------
export function drawBuilding(c: C, kind: string, x: number, y: number, size: number, t: number, busy: boolean, extra: { stock?: number; rocketReady?: boolean; spin?: number; field?: { stage: string; grown: number; weeds: number; crop?: string } }) {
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
      const f = extra.field;
      c.fillStyle = "#6b5232"; c.fillRect(x + 2, y + 6, w - 4, w - 8);
      if (!f || f.stage === "fallow") {
        // bare or tilled earth with a little stubble
        c.strokeStyle = "#5a4328"; c.lineWidth = 2;
        for (let r = 0; r < 6; r++) { c.beginPath(); c.moveTo(x + 6, y + 12 + r * 8.5); c.lineTo(x + w - 6, y + 12 + r * 8.5); c.stroke(); }
      } else {
        // green while growing, turning gold as it ripens; peas stay green
        const g = Math.min(1, f.grown), pea = f.crop === "pea";
        const ripe = f.stage === "ripe" ? 1 : Math.max(0, (g - 0.65) / 0.35);
        const col = pea ? `rgb(${90 + ripe * 60},${150 - ripe * 10},${60 + ripe * 10})` : `rgb(${110 + ripe * 110},${160 + ripe * 30},${60 - ripe * 10})`;
        for (let r = 0; r < 6; r++) {
          c.strokeStyle = col; c.lineWidth = 1.5 + 3 * g;
          c.beginPath(); c.moveTo(x + 6, y + 12 + r * 8.5); c.lineTo(x + w - 6, y + 12 + r * 8.5); c.stroke();
        }
        if (f.weeds > 0.2) { c.fillStyle = "#4f7f2f"; for (let i = 0; i < f.weeds * 14; i++) c.fillRect(x + 6 + ((i * 37) % (w - 12)), y + 10 + ((i * 53) % (w - 16)), 3, 3); }
      }
      c.strokeStyle = "#8f6840"; c.lineWidth = 1.5; c.strokeRect(x + 1, y + 5, w - 2, w - 6);
      return;
    }
    case "pasture": {
      c.fillStyle = "#6f9a46"; c.fillRect(x + 2, y + 4, w - 4, w - 6);
      c.strokeStyle = "#8f6840"; c.lineWidth = 2; c.strokeRect(x + 2, y + 4, w - 4, w - 6);
      for (let i = 0; i < 6; i++) { c.fillStyle = "#7a5a3a"; c.fillRect(x + 2 + i * ((w - 6) / 5), y + 2, 2, 6); }
      // a few cattle wandering slowly
      for (let i = 0; i < 4; i++) {
        const px = cx + Math.sin(t * 0.05 + i * 1.7) * w * 0.3, py = y + w * 0.3 + i * w * 0.15 + Math.cos(t * 0.04 + i) * 3;
        c.fillStyle = i % 2 ? "#5a3d28" : "#e8e0d0"; c.fillRect(px - 6, py - 3, 12, 6);
        c.fillRect(px + (Math.sin(t * 0.05 + i * 1.7) > 0 ? 5 : -8), py - 5, 4, 4);
        c.fillStyle = "#2a2018"; c.fillRect(px - 5, py + 3, 2, 3); c.fillRect(px + 3, py + 3, 2, 3);
      }
      return;
    }
    case "mineshaft":
      shadow(c, cx, by - 4, 12);
      c.fillStyle = "#3a3330"; c.fillRect(cx - 8, by - 10, 16, 7);
      c.strokeStyle = "#7a5a3a"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx - 10, by - 4); c.lineTo(cx - 2, by - 34); c.lineTo(cx + 10, by - 4); c.stroke();
      c.beginPath(); c.moveTo(cx - 6, by - 18); c.lineTo(cx + 6, by - 18); c.stroke();
      c.fillStyle = "#5a4a3a"; c.beginPath(); c.arc(cx - 2, by - 33, 5, 0, 7); c.fill();
      c.strokeStyle = "#2a2018"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - 2 + Math.cos(t * 2) * 4, by - 33 + Math.sin(t * 2) * 4); c.lineTo(cx - 2, by - 33); c.stroke();
      c.strokeStyle = "#c9b48a"; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + 3, by - 33); c.lineTo(cx + 3, by - 10); c.stroke();
      return;
    case "workshop":
      shadow(c, cx, by - 4, 12);
      c.fillStyle = "#7a5e40"; c.fillRect(cx - 12, by - 20, 24, 16);
      c.fillStyle = "#5a4430"; c.beginPath(); c.moveTo(cx - 14, by - 20); c.lineTo(cx, by - 30); c.lineTo(cx + 14, by - 20); c.closePath(); c.fill();
      c.fillStyle = "#3a2a1a"; c.fillRect(cx - 9, by - 14, 8, 10);
      c.fillStyle = busy ? `rgba(255,${150 + Math.sin(t * 12) * 40},60,1)` : "#2a1a14"; c.fillRect(cx + 3, by - 13, 6, 5); // the forge
      c.fillStyle = "#4a4a4a"; c.fillRect(cx + 6, by - 34, 4, 12);
      return;
    case "saltern":
      shadow(c, cx, by - 4, 12);
      c.fillStyle = "#6a6a70"; c.fillRect(cx - 12, by - 10, 24, 6); // the pan
      c.fillStyle = "#e8e8e0"; c.fillRect(cx - 10, by - 12, 20, 3);
      c.fillStyle = busy ? `rgba(255,${150 + Math.sin(t * 9) * 40},60,1)` : "#2a1a14"; c.fillRect(cx - 6, by - 5, 12, 2);
      c.fillStyle = "#6e5232"; c.fillRect(cx - 13, by - 26, 3, 16); c.fillRect(cx + 10, by - 26, 3, 16); c.fillRect(cx - 13, by - 27, 26, 3);
      if (busy) for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; c.fillStyle = `rgba(240,240,240,${0.5 * (1 - k)})`; c.beginPath(); c.arc(cx - 4 + i * 4, by - 14 - k * 14, 2 + k * 3, 0, 7); c.fill(); }
      return;
    case "ashery":
      shadow(c, cx, by - 4, 11);
      c.fillStyle = "#5a4a3a"; c.fillRect(cx - 10, by - 16, 9, 12); c.fillStyle = "#3a3a3a"; c.beginPath(); c.ellipse(cx + 5, by - 7, 7, 4, 0, 0, 7); c.fill(); // leach tub and kettle
      c.fillStyle = "#9a948a"; c.beginPath(); c.ellipse(cx - 5.5, by - 16, 5, 2, 0, 0, 7); c.fill();
      if (busy) { c.fillStyle = `rgba(255,${140 + Math.sin(t * 10) * 30},60,0.9)`; c.fillRect(cx + 1, by - 4, 8, 2); }
      return;
    case "glassworks":
      shadow(c, cx, by - 4, 13);
      c.fillStyle = "#9a5e48"; c.beginPath(); c.moveTo(cx - 12, by - 4); c.lineTo(cx - 6, by - 32); c.lineTo(cx + 6, by - 32); c.lineTo(cx + 12, by - 4); c.closePath(); c.fill(); // the cone
      c.fillStyle = busy ? `rgba(255,${170 + Math.sin(t * 8) * 40},80,1)` : "#2a1a14"; c.beginPath(); c.arc(cx, by - 8, 4, Math.PI, 0); c.fill();
      c.fillStyle = "rgba(143,209,216,0.9)"; c.fillRect(cx + 7, by - 9, 3, 5);
      return;
    case "powerstation":
      shadow(c, cx, by - 3, w / 2 - 4);
      c.fillStyle = "#8a5a44"; c.fillRect(x + 6, by - 30, w * 0.62, 26); // turbine hall
      c.fillStyle = "#6a4434"; c.beginPath(); c.moveTo(x + 4, by - 30); c.lineTo(x + 6 + w * 0.31, by - 40); c.lineTo(x + 8 + w * 0.62, by - 30); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,220,140,.8)"; for (let i = 0; i < 4; i++) c.fillRect(x + 12 + i * 9, by - 22, 4, 7);
      c.fillStyle = "#5a5a58"; c.fillRect(x + w - 20, by - 60, 8, 56); c.fillRect(x + w - 32, by - 52, 7, 48); // chimneys
      if (busy) for (let i = 0; i < 4; i++) { const k = (t * 0.35 + i / 4) % 1; c.fillStyle = `rgba(150,145,140,${0.5 * (1 - k)})`; c.beginPath(); c.arc(x + w - 16 + k * 8, by - 62 - k * 20, 3 + k * 7, 0, 7); c.fill(); }
      return;
    case "batteries":
      shadow(c, cx, by - 4, 12);
      c.fillStyle = "#7a5a48"; c.fillRect(cx - 12, by - 20, 24, 16); c.fillStyle = "#5a4034"; c.fillRect(cx - 13, by - 22, 26, 3);
      c.fillStyle = "#3a3a40"; for (let i = 0; i < 4; i++) c.fillRect(cx - 9 + i * 5, by - 14, 3, 8);
      c.fillStyle = busy ? "#f2d36b" : "#6a6a5a"; c.fillRect(cx - 2, by - 29, 4, 7); c.beginPath(); c.moveTo(cx + 3, by - 29); c.lineTo(cx - 1, by - 24); c.lineTo(cx + 1, by - 24); c.lineTo(cx - 2, by - 20); c.fill();
      return;
    case "waterworks":
      shadow(c, cx, by - 4, 12);
      c.fillStyle = "#9a6a50"; c.fillRect(cx - 11, by - 22, 16, 18); c.fillStyle = "#7a4a38"; c.beginPath(); c.moveTo(cx - 13, by - 22); c.lineTo(cx - 3, by - 30); c.lineTo(cx + 7, by - 22); c.closePath(); c.fill();
      c.fillStyle = "#5a5a60"; c.fillRect(cx + 7, by - 36, 4, 32); // standpipe
      c.fillStyle = "#4a6a8a"; c.fillRect(cx - 14, by - 6, 28, 2); // the main
      if (busy) { c.fillStyle = "rgba(160,200,240,0.8)"; c.fillRect(cx - 14 + ((t * 20) % 28), by - 6, 3, 2); }
      return;
    case "tank":
      shadow(c, cx, by - 4, 11);
      c.fillStyle = "#8a4a34"; c.fillRect(cx - 11, by - 8, 22, 4);
      c.fillStyle = "#6a7078"; c.fillRect(cx - 10, by - 26, 20, 18); c.fillStyle = "#7d848c"; c.beginPath(); c.ellipse(cx, by - 26, 10, 3, 0, 0, 7); c.fill();
      c.strokeStyle = "#4a5058"; c.lineWidth = 1; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(cx - 10, by - 26 + i * 6); c.lineTo(cx + 10, by - 26 + i * 6); c.stroke(); }
      return;
    case "coolingtower":
      shadow(c, cx, by - 4, 11);
      c.fillStyle = "#8a7a60"; c.beginPath(); c.moveTo(cx - 11, by - 4); c.lineTo(cx - 7, by - 32); c.lineTo(cx + 7, by - 32); c.lineTo(cx + 11, by - 4); c.closePath(); c.fill();
      c.strokeStyle = "#6a5a44"; c.lineWidth = 1; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(cx - 11 + i * 0.8, by - 4 - i * 6); c.lineTo(cx + 11 - i * 0.8, by - 4 - i * 6); c.stroke(); }
      for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; c.fillStyle = `rgba(240,240,245,${0.5 * (1 - k)})`; c.beginPath(); c.arc(cx + Math.sin(i + t) * 2, by - 34 - k * 18, 3 + k * 6, 0, 7); c.fill(); }
      return;
    case "cokeoven":
      shadow(c, cx, by - 4, 13);
      c.fillStyle = "#8a4a34"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx - 9 + i * 9, by - 4, 5, Math.PI, 0); c.fill(); } // a row of beehives
      c.fillStyle = "#6a3a2a"; c.fillRect(cx - 14, by - 5, 28, 2);
      c.fillStyle = busy ? `rgba(255,${120 + Math.sin(t * 7) * 40},40,1)` : "#2a1a14"; for (let i = 0; i < 3; i++) c.fillRect(cx - 10 + i * 9, by - 6, 2, 2);
      if (busy) for (let i = 0; i < 3; i++) { const k = (t * 0.3 + i / 3) % 1; c.fillStyle = `rgba(70,66,64,${0.5 * (1 - k)})`; c.beginPath(); c.arc(cx - 9 + i * 9, by - 10 - k * 16, 2 + k * 4, 0, 7); c.fill(); }
      return;
    case "blastfurnace":
      shadow(c, cx, by - 3, w / 2 - 4);
      c.fillStyle = "#8a7a68"; c.beginPath(); c.moveTo(cx - 16, by - 4); c.lineTo(cx - 9, by - 52); c.lineTo(cx + 9, by - 52); c.lineTo(cx + 16, by - 4); c.closePath(); c.fill(); // the stack
      c.fillStyle = "#6a5a4a"; c.fillRect(cx - 11, by - 56, 22, 5);
      c.strokeStyle = "#5a4430"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 9, by - 50); c.lineTo(x + w - 6, by - 50); c.lineTo(x + w - 6, by - 4); c.stroke(); // charging bridge
      c.fillStyle = busy ? `rgba(255,${150 + Math.sin(t * 10) * 50},40,1)` : "#2a1a14"; c.beginPath(); c.arc(cx, by - 8, 5, Math.PI, 0); c.fill(); // tap hole
      if (busy) { c.fillStyle = "rgba(255,170,60,0.9)"; c.fillRect(x + 6, by - 4, cx - x - 6, 2); } // iron running to the pig beds
      if (busy) for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; c.fillStyle = `rgba(160,150,140,${0.45 * (1 - k)})`; c.beginPath(); c.arc(cx + k * 6, by - 58 - k * 18, 3 + k * 6, 0, 7); c.fill(); }
      return;
    case "clinic":
      shadow(c, cx, by - 4, 13);
      c.fillStyle = "#e8e2d4"; c.fillRect(cx - 12, by - 20, 24, 16);
      c.fillStyle = "#8a6a4a"; c.beginPath(); c.moveTo(cx - 14, by - 20); c.lineTo(cx, by - 30); c.lineTo(cx + 14, by - 20); c.closePath(); c.fill();
      c.fillStyle = "#c83a3a"; c.fillRect(cx - 2, by - 28, 4, 10); c.fillRect(cx - 5, by - 25, 10, 4); // the cross
      c.fillStyle = "#5a4636"; c.fillRect(cx - 3, by - 11, 6, 7);
      c.fillStyle = busy ? "rgba(255,230,160,.85)" : "#7a7a80"; c.fillRect(cx - 10, by - 15, 4, 4); c.fillRect(cx + 6, by - 15, 4, 4);
      return;
    case "pharmacy":
      shadow(c, cx, by - 4, 13);
      c.fillStyle = "#9a6a54"; c.fillRect(cx - 12, by - 22, 24, 18);
      c.fillStyle = "#6a4a3a"; c.fillRect(cx - 13, by - 24, 26, 3);
      c.fillStyle = "#bfe0ea"; c.fillRect(cx - 9, by - 18, 18, 7); // the lab window
      c.fillStyle = busy ? "#e0c050" : "#a0a8a0"; c.beginPath(); c.moveTo(cx - 5, by - 12); c.lineTo(cx - 3, by - 16); c.lineTo(cx - 1, by - 12); c.fill(); // flasks
      c.fillStyle = busy ? "#70c080" : "#a0a8a0"; c.beginPath(); c.moveTo(cx + 2, by - 12); c.lineTo(cx + 4, by - 16); c.lineTo(cx + 6, by - 12); c.fill();
      c.fillStyle = "#5a5a58"; c.fillRect(cx + 7, by - 32, 4, 9);
      return;
    case "garage":
      shadow(c, cx, by - 3, w / 2 - 4);
      c.fillStyle = "#8a6c58"; c.fillRect(x + 6, by - 28, w - 12, 24);
      c.fillStyle = "#6a5040"; c.fillRect(x + 4, by - 31, w - 8, 4);
      c.fillStyle = "#3a3a40"; for (let i = 0; i < 3; i++) c.fillRect(x + 10 + i * ((w - 26) / 2), by - 22, (w - 34) / 3, 18); // three doors
      c.fillStyle = "#c84030"; c.fillRect(cx - 3, by - 40, 6, 9); c.fillStyle = "#e8e0d0"; c.fillRect(cx - 2, by - 38, 4, 2); // fuel pump
      return;
    case "engineshed":
      shadow(c, cx, by - 3, w / 2 - 2);
      c.fillStyle = "#7a4e3a"; c.fillRect(x + 4, by - 30, w - 8, 26);
      c.fillStyle = "#5a382a"; c.beginPath(); c.moveTo(x + 2, by - 30); c.lineTo(cx, by - 40); c.lineTo(x + w - 2, by - 30); c.closePath(); c.fill();
      c.fillStyle = "#2a2420"; for (const dx of [-12, 4]) { c.beginPath(); c.moveTo(cx + dx, by - 4); c.lineTo(cx + dx, by - 18); c.arc(cx + dx + 4, by - 18, 4, Math.PI, 0); c.lineTo(cx + dx + 8, by - 4); c.fill(); } // arched doors
      c.fillStyle = "#4a6a8a"; c.fillRect(x + w - 14, by - 46, 10, 8); c.fillStyle = "#3a3a3a"; c.fillRect(x + w - 13, by - 38, 2, 8); c.fillRect(x + w - 7, by - 38, 2, 8); // water tank
      if (busy) for (let i = 0; i < 2; i++) { const k = (t * 0.4 + i / 2) % 1; c.fillStyle = `rgba(200,200,205,${0.4 * (1 - k)})`; c.beginPath(); c.arc(cx - 6 + k * 4, by - 42 - k * 14, 3 + k * 5, 0, 7); c.fill(); }
      return;
    case "cellhouse":
      shadow(c, cx, by - 3, w / 2 - 4);
      c.fillStyle = "#8a6a58"; c.fillRect(x + 4, by - 26, w - 8, 22); // the long hall
      c.fillStyle = "#6a4c40"; c.beginPath(); c.moveTo(x + 2, by - 26); c.lineTo(cx, by - 36); c.lineTo(x + w - 2, by - 26); c.closePath(); c.fill();
      c.fillStyle = busy ? "rgba(190,240,120,.85)" : "#4a4a44"; for (let i = 0; i < 5; i++) c.fillRect(x + 9 + i * ((w - 22) / 4), by - 18, 4, 8); // cell windows
      c.strokeStyle = "#c08a40"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, by - 30); c.lineTo(x + 6, by - 44); c.lineTo(x - 2, by - 44); c.stroke(); // busbar in
      if (busy) for (let i = 0; i < 2; i++) { const k = (t * 0.3 + i / 2) % 1; c.fillStyle = `rgba(200,230,140,${0.35 * (1 - k)})`; c.beginPath(); c.arc(x + w - 10 + k * 5, by - 38 - k * 14, 2 + k * 5, 0, 7); c.fill(); }
      return;
    case "ammoniaplant":
      shadow(c, cx, by - 3, w / 2 - 2);
      c.fillStyle = "#7a7e88"; c.fillRect(x + 6, by - 20, w * 0.4, 16); // compressor house
      c.fillStyle = "#b8bcc6"; c.fillRect(x + w * 0.55, by - 50, 10, 46); c.fillStyle = "#d0d4dc"; c.beginPath(); c.ellipse(x + w * 0.55 + 5, by - 50, 5, 2.5, 0, 0, 7); c.fill(); // converter
      c.fillStyle = "#9aa0aa"; c.beginPath(); c.arc(x + w - 12, by - 12, 8, 0, 7); c.fill(); // ammonia sphere
      c.strokeStyle = "#5a5e66"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 6 + w * 0.4, by - 14); c.lineTo(x + w * 0.55, by - 14); c.moveTo(x + w * 0.55 + 10, by - 30); c.lineTo(x + w - 12, by - 30); c.lineTo(x + w - 12, by - 20); c.stroke();
      c.fillStyle = "#5a5a58"; c.fillRect(x + 10, by - 44, 6, 24); // stack
      if (busy) for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; c.fillStyle = `rgba(230,230,235,${0.5 * (1 - k)})`; c.beginPath(); c.arc(x + 13 + k * 6, by - 46 - k * 16, 3 + k * 5, 0, 7); c.fill(); }
      return;
    case "chemworks":
      shadow(c, cx, by - 3, w / 2 - 4);
      c.fillStyle = "#7a7064"; c.fillRect(x + 6, by - 24, w * 0.55, 20); // lead chambers
      c.fillStyle = "#8a8f99"; c.fillRect(x + 8, by - 26, w * 0.55 - 4, 3);
      c.fillStyle = "#6a3a2a"; c.fillRect(x + w - 18, by - 48, 7, 44); // the stack
      c.fillStyle = "#5a5a58"; c.beginPath(); c.arc(x + w * 0.72, by - 10, 7, 0, 7); c.fill(); // vat
      if (busy) for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; c.fillStyle = `rgba(200,210,150,${0.45 * (1 - k)})`; c.beginPath(); c.arc(x + w - 14.5 + k * 8, by - 50 - k * 18, 3 + k * 6, 0, 7); c.fill(); }
      return;
    case "waterwheel": {
      shadow(c, cx, by - 4, 12);
      c.fillStyle = "#6e5232"; c.fillRect(cx - 12, by - 22, 7, 18); // the mill house
      c.fillStyle = "#8a6a44"; c.fillRect(cx - 13, by - 24, 9, 3);
      const a = t * 0.8 * Math.min(1, (extra.spin ?? 0) / 2), r = 11, wx = cx + 4, wy = by - 14;
      c.strokeStyle = "#5a4430"; c.lineWidth = 2; c.beginPath(); c.arc(wx, wy, r, 0, 7); c.stroke();
      c.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) { const q = a + (i * Math.PI) / 4; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(q) * (r + 2), wy + Math.sin(q) * (r + 2)); c.stroke(); }
      c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(wx, wy, 2.5, 0, 7); c.fill();
      if ((extra.spin ?? 0) > 0) { c.fillStyle = "rgba(200,230,255,0.6)"; c.fillRect(wx - r - 1, by - 5 + Math.sin(t * 4), 2 * r + 2, 2); }
      return;
    }
    case "windmill": {
      shadow(c, cx, by - 4, 10);
      c.fillStyle = "#b8a68a"; c.beginPath(); c.moveTo(cx - 9, by - 4); c.lineTo(cx - 5, by - 34); c.lineTo(cx + 5, by - 34); c.lineTo(cx + 9, by - 4); c.closePath(); c.fill();
      c.fillStyle = "#6e5232"; c.beginPath(); c.moveTo(cx - 7, by - 34); c.lineTo(cx, by - 41); c.lineTo(cx + 7, by - 34); c.closePath(); c.fill();
      c.fillStyle = "#3a2a1a"; c.fillRect(cx - 2.5, by - 13, 5, 9);
      const a = t * 0.6 * Math.min(1.5, (extra.spin ?? 0) / 5), hx = cx, hy = by - 33;
      for (let i = 0; i < 4; i++) {
        const q = a + (i * Math.PI) / 2, ex = Math.cos(q), ey = Math.sin(q), nx = -ey, ny = ex;
        c.strokeStyle = "#5a4430"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + ex * 20, hy + ey * 20); c.stroke();
        c.fillStyle = "rgba(235,228,210,0.9)"; c.beginPath(); c.moveTo(hx + ex * 6, hy + ey * 6); c.lineTo(hx + ex * 20, hy + ey * 20); c.lineTo(hx + ex * 20 + nx * 4, hy + ey * 20 + ny * 4); c.lineTo(hx + ex * 6 + nx * 4, hy + ey * 6 + ny * 4); c.closePath(); c.fill();
      }
      c.fillStyle = "#2a2018"; c.beginPath(); c.arc(hx, hy, 2, 0, 7); c.fill();
      return;
    }
    case "steamengine": {
      shadow(c, cx, by - 4, 13);
      c.fillStyle = "#9a4e38"; c.fillRect(cx - 12, by - 26, 16, 22); // engine house
      c.fillStyle = "#6a2e22"; c.beginPath(); c.moveTo(cx - 14, by - 26); c.lineTo(cx - 4, by - 34); c.lineTo(cx + 6, by - 26); c.closePath(); c.fill();
      c.fillStyle = "#5a2a1e"; c.fillRect(cx + 6, by - 40, 5, 36); // chimney
      const rock = Math.sin(t * 2.2) * (busy ? 0.25 : 0);
      c.save(); c.translate(cx - 4, by - 28); c.rotate(rock); c.fillStyle = "#3a3330"; c.fillRect(-12, -2, 24, 4); c.restore(); // the beam
      if (busy) for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; c.fillStyle = `rgba(90,90,90,${0.5 * (1 - k)})`; c.beginPath(); c.arc(cx + 8.5 + k * 6, by - 42 - k * 16, 2 + k * 5, 0, 7); c.fill(); }
      c.fillStyle = "#2a1a14"; c.fillRect(cx - 8, by - 12, 6, 8);
      return;
    }
    case "well":
      shadow(c, cx, by - 4, 11);
      c.fillStyle = "#8e8a80"; c.beginPath(); c.ellipse(cx, by - 8, 11, 6, 0, 0, 7); c.fill();
      c.fillStyle = "#2a4a66"; c.beginPath(); c.ellipse(cx, by - 9, 7, 3.5, 0, 0, 7); c.fill();
      c.fillStyle = "#6e5232"; c.fillRect(cx - 10, by - 28, 3, 20); c.fillRect(cx + 7, by - 28, 3, 20); c.fillRect(cx - 10, by - 29, 20, 3);
      c.strokeStyle = "#c9b48a"; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, by - 26); c.lineTo(cx, by - 14 + Math.sin(t) * 2); c.stroke();
      c.fillStyle = "#7a5a3a"; c.fillRect(cx - 2.5, by - 15 + Math.sin(t) * 2, 5, 4);
      return;
    case "granary":
      shadow(c, cx, by - 3, w / 2 - 4);
      c.fillStyle = "#6e5232"; for (let i = 0; i < 4; i++) c.fillRect(x + 8 + i * ((w - 18) / 3), by - 10, 3, 8);
      c.fillStyle = "#a88456"; c.fillRect(x + 6, by - 32, w - 12, 22);
      c.fillStyle = "#c9a356"; c.beginPath(); c.moveTo(x + 2, by - 30); c.lineTo(cx, by - 46); c.lineTo(x + w - 2, by - 30); c.closePath(); c.fill();
      c.fillStyle = "#3a2a1a"; c.fillRect(cx - 4, by - 24, 8, 12);
      return;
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
    case "clamp": {
      // a turf-covered mound of stacked wood, smouldering
      shadow(c, cx, by - 3, 15);
      c.fillStyle = "#5b4a33"; c.beginPath(); c.ellipse(cx, by - 5, 14, 11, 0, Math.PI, 0); c.lineTo(cx + 14, by - 3); c.lineTo(cx - 14, by - 3); c.fill();
      c.fillStyle = "#6f8a3e"; for (const [a, b] of [[-8, -10], [-2, -14], [5, -11], [9, -7], [-11, -6]]) { c.beginPath(); c.ellipse(cx + a, by + b, 3.2, 1.8, 0, 0, 7); c.fill(); }
      c.fillStyle = "#2a2220"; c.fillRect(cx - 2, by - 16, 4, 3);
      if (busy) for (let i = 0; i < 3; i++) {
        const k = (t * 0.6 + i / 3) % 1;
        c.fillStyle = `rgba(190,190,190,${0.35 * (1 - k)})`;
        c.beginPath(); c.arc(cx + Math.sin(t * 2 + i) * 3 + k * 4, by - 18 - k * 18, 2.5 + k * 4, 0, 7); c.fill();
      }
      return;
    }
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
    // ----- the Moon -----
    case "lander": {
      shadow(c, cx, by - 4, w / 2);
      c.strokeStyle = "#b8bcc6"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx - 10, by - 20); c.lineTo(x + 6, by - 4); c.moveTo(cx + 10, by - 20); c.lineTo(x + w - 6, by - 4); c.stroke();
      c.fillStyle = "#d9b44a"; c.fillRect(cx - 14, by - 30, 28, 14);
      c.fillStyle = "#c8ccd4"; c.beginPath(); c.moveTo(cx - 10, by - 30); c.lineTo(cx - 7, by - 44); c.lineTo(cx + 7, by - 44); c.lineTo(cx + 10, by - 30); c.fill();
      c.fillStyle = "#2b2f38"; c.fillRect(cx - 4, by - 41, 8, 5);
      c.strokeStyle = "#e6e4dc"; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + 8, by - 44); c.lineTo(cx + 8, by - 56); c.stroke();
      c.fillStyle = "#c0392b"; c.fillRect(cx + 8, by - 56, 9, 5); c.fillStyle = "#eef0f5"; c.fillRect(cx + 8, by - 53, 9, 2);
      return;
    }
    case "habitat": {
      shadow(c, cx, by - 3, w / 2);
      const g = c.createLinearGradient(x, by - 40, x + w, by);
      g.addColorStop(0, "#f2f3f6"); g.addColorStop(1, "#a7abb5");
      c.fillStyle = g; c.beginPath(); c.arc(cx, by - 6, w / 2 - 4, Math.PI, 0); c.fill();
      c.fillStyle = "#5c6270"; c.fillRect(x + 4, by - 7, w - 8, 4);
      c.fillStyle = "#ffd88a"; for (let i = 0; i < 3; i++) c.fillRect(cx - 14 + i * 12, by - 18, 5, 4);
      c.fillStyle = "#3b4150"; c.fillRect(cx - 4, by - 12, 8, 9);
      return;
    }
    case "o2plant": {
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#c8ccd4"; c.fillRect(x + 6, by - 24, w - 26, 21);
      for (const a of [w - 16, w - 8]) { c.fillStyle = "#7cc9d8"; c.beginPath(); c.roundRect(x + a - 5, by - 34, 10, 31, 5); c.fill(); }
      c.fillStyle = busy ? `rgb(255,${120 + Math.sin(t * 10) * 40},60)` : "#3a3f4a"; c.fillRect(x + 12, by - 16, 12, 6);
      if (busy) for (let i = 0; i < 3; i++) circle(c, x + w - 12, by - 38 - ((t + i / 3) % 1) * 14, 2, "rgba(124,201,216,.5)");
      return;
    }
    case "waterplant": {
      shadow(c, cx, by - 3, 13);
      c.fillStyle = "#c8ccd4"; c.fillRect(x + 6, by - 18, w - 12, 15);
      c.fillStyle = "#5a9de0"; c.beginPath(); c.arc(cx, by - 18, 9, Math.PI, 0); c.fill();
      if (busy) { c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(cx - 3, by - 21 - Math.sin(t * 4) * 2, 2, 0, 7); c.fill(); }
      return;
    }
    case "moonlab": {
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#d9dce4"; c.fillRect(x + 6, by - 20, w - 12, 17);
      c.save(); c.translate(cx, by - 26); c.rotate(-0.6 + Math.sin(t * 0.2) * 0.3);
      c.fillStyle = "#eef0f5"; c.beginPath(); c.ellipse(0, 0, 18, 7, 0, Math.PI, 0); c.fill();
      c.strokeStyle = "#8a93a6"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -12); c.stroke();
      c.restore();
      return;
    }
    case "stockpile": {
      // a marked patch with stakes, a log stack and a few sacks
      c.fillStyle = "rgba(120,96,60,.45)"; c.fillRect(x + 2, y + 6, w - 4, w - 8);
      c.strokeStyle = "#6b4c2c"; c.lineWidth = 1.5; for (const [px, py] of [[x + 3, y + 7], [x + w - 3, y + 7], [x + 3, by - 3], [x + w - 3, by - 3]]) { c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 6); c.stroke(); }
      c.fillStyle = "#8f6840"; for (let i = 0; i < 3; i++) circle(c, x + 9 + i * 5, by - 9, 2.6, "#8f6840");
      circle(c, x + 11.5, by - 13, 2.6, "#a8743f"); circle(c, x + 16.5, by - 13, 2.6, "#a8743f");
      c.fillStyle = "#c9b48a"; c.beginPath(); c.ellipse(x + w - 9, by - 9, 4, 5, 0, 0, 7); c.fill();
      return;
    }
    case "moonwarehouse": {
      shadow(c, cx, by - 3, w / 2);
      c.fillStyle = "#9a9aa2"; c.beginPath(); c.ellipse(cx, by - 8, w / 2 - 4, 14, 0, Math.PI, 0); c.fill();
      c.fillStyle = "#7d7d86"; c.fillRect(x + 4, by - 9, w - 8, 6);
      c.fillStyle = "#3d4250"; c.fillRect(cx - 6, by - 16, 12, 10);
      c.fillStyle = "#e9a23b"; c.fillRect(cx - 6, by - 17, 12, 2);
      return;
    }
    case "naturalist": {
      shadow(c, cx, by - 4, 14);
      c.fillStyle = "#7d6a4a"; c.fillRect(x + 6, by - 15, w - 12, 12);
      c.fillStyle = "#5f8f5a"; c.beginPath(); c.moveTo(x + 2, by - 13); c.lineTo(cx, by - 30); c.lineTo(x + w - 2, by - 13); c.closePath(); c.fill();
      c.fillStyle = "#4b7547"; c.beginPath(); c.moveTo(cx, by - 30); c.lineTo(x + w - 2, by - 13); c.lineTo(cx + 3, by - 13); c.closePath(); c.fill();
      // a table of samples out front
      c.fillStyle = "#6b4c2c"; c.fillRect(x + w - 13, by - 6, 10, 2);
      for (let i = 0; i < 3; i++) circle(c, x + w - 11 + i * 3.5, by - 7.5, 1.4, ["#7a3b33", "#e8e6df", "#2f8f5b"][i]);
      c.fillStyle = busy ? "#ffd88a" : "#3a2a1a"; c.fillRect(x + 9, by - 11, 5, 5);
      return;
    }
    case "rootcellar": {
      shadow(c, cx, by - 3, 14);
      c.fillStyle = "#6f8a4a"; c.beginPath(); c.ellipse(cx, by - 8, 14, 9, 0, Math.PI, 0); c.fill();
      c.fillStyle = "#8a8a84"; c.beginPath(); c.arc(cx, by - 4, 7, Math.PI, 0); c.fill();
      c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(cx, by - 4, 4.5, Math.PI, 0); c.fill();
      return;
    }
    case "solarfarm": {
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) {
        const px = x + 5 + k * 19, py = y + 10 + r * 26;
        c.strokeStyle = "#8a8f99"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 7, py + 12); c.lineTo(px + 7, py + 18); c.stroke();
        c.fillStyle = "#24407a"; c.beginPath(); c.moveTo(px, py + 12); c.lineTo(px + 3, py); c.lineTo(px + 17, py); c.lineTo(px + 14, py + 12); c.closePath(); c.fill();
        c.strokeStyle = "rgba(160,200,255,.5)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(px + 8.5, py); c.lineTo(px + 7, py + 12); c.moveTo(px + 1.5, py + 6); c.lineTo(px + 15.5, py + 6); c.stroke();
      }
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
export interface GuyLook { shirt: string; skin: string; hair: string; walking: boolean; working: boolean; anim: number; facing: number; carry?: string; tool?: "axe" | "pick" | "none"; isPlayer?: boolean; selected?: boolean; sitting?: boolean; suit?: boolean }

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
  if (g.suit) { // helmet with a gold visor; the shirt colour shows as a stripe
    circle(c, x, body - 19, 4.6, "#eef0f5");
    c.fillStyle = "#d9a83a"; c.beginPath(); c.ellipse(x + 1.2 * g.facing, body - 19, 2.8, 2.2, 0, 0, 7); c.fill();
    c.fillStyle = "#cfd3dc"; c.fillRect(x - 4 - 3 * g.facing, body - 16, 3, 7);
  } else {
    circle(c, x, body - 19, 3.6, g.skin);
    c.fillStyle = g.hair; c.beginPath(); c.arc(x, body - 20, 3.7, Math.PI * 1.05, Math.PI * 1.95); c.fill();
  }
  if (g.carry) { c.fillStyle = g.carry; c.beginPath(); c.roundRect(x - 4 - 3 * g.facing, body - 17, 6, 7, 1.5); c.fill(); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1; c.stroke(); }
  if (g.isPlayer) { // a little banner so you can always spot yourself
    c.fillStyle = "#e9a23b"; c.beginPath(); c.moveTo(x - 3.5, body - 28); c.lineTo(x + 3.5, body - 28); c.lineTo(x, body - 24); c.closePath(); c.fill();
  }
}

/** A handcart or an ox cart with its load, drawn ahead of the person pushing or leading it. */
export function drawCart(c: C, x: number, y: number, facing: number, kind: string, load: string | undefined, anim: number, moving: boolean) {
  const f = facing, roll = moving ? anim * 8 : 0;
  const wheel = (wx: number, wy: number, r: number) => {
    c.strokeStyle = "#4a3624"; c.lineWidth = 1.4; c.beginPath(); c.arc(wx, wy, r, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(wx + Math.cos(roll) * r, wy + Math.sin(roll) * r); c.lineTo(wx - Math.cos(roll) * r, wy - Math.sin(roll) * r); c.stroke();
  };
  const disc = (wx: number, wy: number, r: number) => { c.fillStyle = "#26262a"; c.beginPath(); c.arc(wx, wy, r, 0, 7); c.fill(); c.fillStyle = "#8a8a90"; c.beginPath(); c.arc(wx, wy, r * 0.4, 0, 7); c.fill(); };
  if (kind === "lorry") {
    // cab in front, bed behind, the driver inside
    const cx = x + 4 * f;
    shadow(c, cx, y, 16, 3);
    c.fillStyle = "#3d5a7a"; c.fillRect(cx + (f > 0 ? 6 : -16), y - 17, 10, 11); // cab
    c.fillStyle = "#bcd8ec"; c.fillRect(cx + (f > 0 ? 11 : -15), y - 15, 4, 4); // windscreen
    c.fillStyle = "#6a5440"; c.fillRect(cx - (f > 0 ? 16 : -6), y - 12, 22, 6); // bed
    if (load) { c.fillStyle = load; c.beginPath(); c.roundRect(cx - (f > 0 ? 15 : -7), y - 17, 20, 6, 2); c.fill(); }
    disc(cx - 9 * f, y - 4, 3.5); disc(cx + 10 * f, y - 4, 3.5);
    return;
  }
  if (kind === "steam_loco" || kind === "diesel_loco" || kind === "wagonway") {
    // the engine (or horse) ahead, a wagon behind
    const wx = x - 6 * f, ex = x + 14 * f;
    shadow(c, x + 4 * f, y, 22, 3);
    c.fillStyle = "#5a4a3a"; c.fillRect(wx - 9, y - 12, 18, 7); // wagon
    if (load) { c.fillStyle = load; c.beginPath(); c.roundRect(wx - 8, y - 16, 16, 5, 2); c.fill(); }
    wheel(wx - 5, y - 4, 3); wheel(wx + 5, y - 4, 3);
    if (kind === "wagonway") {
      const step = moving ? Math.sin(anim * 7) : 0;
      c.strokeStyle = "#5a4232"; c.lineWidth = 2;
      for (const lx of [-5, -2, 3, 6]) { c.beginPath(); c.moveTo(ex + lx, y - 8); c.lineTo(ex + lx + (lx < 0 ? step : -step) * 1.5, y - 1); c.stroke(); }
      c.fillStyle = "#6e4a30"; c.beginPath(); c.ellipse(ex, y - 11, 8, 4.5, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(ex + 8 * f, y - 14, 3, 2.4, 0, 0, 7); c.fill();
      return;
    }
    if (kind === "steam_loco") {
      c.fillStyle = "#2a2c30"; c.fillRect(ex - 10, y - 15, 16, 9); // boiler
      c.fillStyle = "#3a3d44"; c.fillRect(ex - (f > 0 ? 12 : -6), y - 20, 6, 14); // cab
      c.fillStyle = "#1e1e22"; c.fillRect(ex + 3 * f - 1.5, y - 21, 3, 6); // chimney
      if (moving) for (let i = 0; i < 3; i++) { const k = (anim * 0.9 + i / 3) % 1; c.fillStyle = `rgba(220,220,225,${0.5 * (1 - k)})`; c.beginPath(); c.arc(ex + 3 * f - k * 8 * f, y - 23 - k * 8, 2 + k * 3, 0, 7); c.fill(); }
      c.fillStyle = "#b8402a"; c.fillRect(ex - 10, y - 7, 16, 2);
    } else {
      c.fillStyle = "#c8a032"; c.fillRect(ex - 11, y - 17, 20, 11); // hood
      c.fillStyle = "#2a2c30"; c.fillRect(ex - 11, y - 9, 20, 2);
      c.fillStyle = "#bcd8ec"; c.fillRect(ex + (f > 0 ? 3 : -8), y - 15, 4, 3);
    }
    disc(ex - 6, y - 4, 3); disc(ex + 4, y - 4, 3);
    return;
  }
  load = load ?? "#ccc";
  if (kind === "handcart") {
    const cx = x + 10 * f;
    shadow(c, cx, y, 7, 2.2);
    c.strokeStyle = "#6b4a2b"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 3 * f, y - 9); c.lineTo(cx - 4 * f, y - 7); c.stroke();
    c.fillStyle = "#8a6440"; c.fillRect(cx - 6, y - 10, 12, 5);
    c.fillStyle = load; c.beginPath(); c.roundRect(cx - 5, y - 14, 10, 5, 2); c.fill();
    wheel(cx, y - 3, 3);
    return;
  }
  // ox cart: the ox walks ahead, the cart between it and the driver
  const cx = x + 11 * f, ox = x + 25 * f, step = moving ? Math.sin(anim * 7) : 0;
  shadow(c, cx, y, 9, 2.6); shadow(c, ox, y, 9, 2.6);
  c.fillStyle = "#8a6440"; c.fillRect(cx - 8, y - 12, 16, 6);
  c.fillStyle = load; c.beginPath(); c.roundRect(cx - 7, y - 17, 14, 6, 2); c.fill();
  wheel(cx - 4, y - 4, 4); wheel(cx + 4, y - 4, 4);
  c.strokeStyle = "#6b4a2b"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx + 8 * f, y - 9); c.lineTo(ox - 6 * f, y - 10); c.stroke();
  c.strokeStyle = "#5a4232"; c.lineWidth = 2;
  for (const lx of [-5, -2, 3, 6]) { c.beginPath(); c.moveTo(ox + lx, y - 8); c.lineTo(ox + lx + (lx < 0 ? step : -step) * 1.5, y - 1); c.stroke(); }
  c.fillStyle = "#8b6a4f"; c.beginPath(); c.ellipse(ox, y - 11, 8, 4.5, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(ox + 8 * f, y - 13, 3.2, 2.6, 0, 0, 7); c.fill();
  c.strokeStyle = "#e9e1cf"; c.lineWidth = 1; c.beginPath(); c.moveTo(ox + 7 * f, y - 15); c.lineTo(ox + 5 * f, y - 18); c.moveTo(ox + 9 * f, y - 15); c.lineTo(ox + 11 * f, y - 18); c.stroke();
}

export const RESOURCE_COLOR: Record<string, string> = {
  sticks: "#8f6840", stones: "#8a8c91", fiber: "#b9c46a", food: "#d8394f", wood: "#a8743f", clay: "#b9764a",
  ore: "#d27a3a", coal: "#24252a", oil: "#121216", knowledge: "#9db3ff", bricks: "#b5523c", metal: "#b8bcc6",
  steel: "#7d8796", fuel: "#e9733b", plastic: "#e6e8ee", chips: "#5ac4b5", parts: "#eef0f5",
  regolith: "#a4a4ab", ice: "#a0d7f0", oxygen: "#7cc9d8", water: "#5a9de0", helium3: "#d9b8ff",
  copperore: "#3f9e7a", tinore: "#3a302c", leadore: "#6c7480",
  charcoal: "#2a2726", copper: "#c8743a", tin: "#c9ccd1", bronze: "#b08d57", lead: "#5d6470", slag: "#3d3f3a",
};
