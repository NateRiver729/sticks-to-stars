// The sky panel: a night sky from the ground, then a solar system map once you have rockets.
import type { Game } from "../game/game";

const PLANETS: [name: string, orbit: number, speed: number, color: string, size: number][] = [
  ["Mercury", 0.13, 4.1, "#9c948a", 2],
  ["Venus", 0.22, 1.6, "#d8b67a", 3.5],
  ["Earth", 0.32, 1, "#6fa8dc", 4],
  ["Mars", 0.44, 0.53, "#d06b4a", 3],
  ["Jupiter", 0.68, 0.08, "#c9a77c", 8],
  ["Saturn", 0.9, 0.034, "#d9c48f", 7],
];

export function createSky(canvas: HTMLCanvasElement, g: Game) {
  const cx = canvas.getContext("2d")!;
  const stars = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random()]);

  return function draw(ts: number) {
    const s = devicePixelRatio;
    const W = (canvas.width = canvas.clientWidth * s), H = (canvas.height = canvas.clientHeight * s);
    cx.fillStyle = "#0b0d13";
    cx.fillRect(0, 0, W, H);
    for (const [x, y, b] of stars) { cx.fillStyle = `rgba(230,228,220,${0.15 + b * 0.5})`; cx.fillRect(x * W, y * H, s, s); }

    if (!g.has("rocketry")) {
      // the view from the ground: horizon, moon, and a campfire glow once you have one
      cx.fillStyle = "#151924";
      cx.fillRect(0, H * 0.78, W, H * 0.22);
      if (g.s.builds.campfire) {
        const glow = cx.createRadialGradient(W * 0.2, H * 0.8, 0, W * 0.2, H * 0.8, 60 * s);
        glow.addColorStop(0, "rgba(233,162,59,.55)");
        glow.addColorStop(1, "rgba(233,162,59,0)");
        cx.fillStyle = glow;
        cx.fillRect(0, 0, W, H);
      }
      cx.fillStyle = "#e6e4dc";
      cx.beginPath(); cx.arc(W * 0.8, H * 0.22, 14 * s, 0, 7); cx.fill();
      return;
    }

    // solar system map (not to scale)
    const mx = W / 2, my = H / 2, t = ts / 1000, sun = 10 * s;
    const sg = cx.createRadialGradient(mx, my, 0, mx, my, sun * 3);
    sg.addColorStop(0, "#ffd27a");
    sg.addColorStop(1, "rgba(255,180,60,0)");
    cx.fillStyle = sg;
    cx.beginPath(); cx.arc(mx, my, sun * 3, 0, 7); cx.fill();
    cx.font = `${10 * s}px "IBM Plex Mono", monospace`;
    const R = Math.max((W / 2) * 0.95, Math.min(W / 2, H / 2) * 0.98);
    for (const [name, r, speed, color, size] of PLANETS) {
      const rr = r * R;
      cx.strokeStyle = "rgba(121,180,221,.12)"; cx.lineWidth = s;
      cx.beginPath(); cx.ellipse(mx, my, rr, rr * 0.42, 0, 0, 7); cx.stroke();
      const a = t * speed * 0.25 + r * 20, px = mx + Math.cos(a) * rr, py = my + Math.sin(a) * rr * 0.42;
      let c = color;
      if (name === "Earth") {
        // Earth browns as it loses health
        const h = g.s.health / 100;
        c = `rgb(${Math.round(111 + 89 * (1 - h))},${Math.round(168 * h + 90 * (1 - h))},${Math.round(220 * h + 70 * (1 - h))})`;
      }
      cx.fillStyle = c;
      cx.beginPath(); cx.arc(px, py, size * s, 0, 7); cx.fill();
      if (name === "Earth" || name === "Mars" || name === "Jupiter") {
        cx.fillStyle = "rgba(230,228,220,.6)";
        cx.fillText(name, px + size * s + 4 * s, py - 4 * s);
      }
      if (name === "Earth") {
        const sats = g.s.builds.satellite ?? 0;
        for (let i = 0; i < sats; i++) {
          const sa = t * 2 + i * (6.283 / Math.max(1, sats));
          cx.fillStyle = "#e9a23b";
          cx.fillRect(px + Math.cos(sa) * 12 * s - s, py + Math.sin(sa) * 7 * s - s, 2 * s, 2 * s);
        }
      }
      if (name === "Mars" && g.s.won) {
        cx.strokeStyle = "#e9a23b"; cx.lineWidth = 1.5 * s;
        cx.beginPath(); cx.arc(px, py, 8 * s, 0, 7); cx.stroke();
      }
    }
  };
}
