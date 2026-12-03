// Visual flourishes: the animated main-menu sky, click ripples, view fades and celebration banners.
// Everything respects the reduced-motion and animations settings.
import { motionOK } from "../core/settings";

/** The main menu's living backdrop: drifting stars, a turning planet with its moon, shooting stars. */
export class MenuSky {
  private raf = 0;
  private stars: { x: number; y: number; z: number; t: number }[] = [];
  private shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  constructor(private cv: HTMLCanvasElement) {
    for (let i = 0; i < 520; i++) this.stars.push({ x: Math.random(), y: Math.random(), z: Math.random(), t: Math.random() * 6 });
  }
  start() {
    const loop = (now: number) => { this.draw(now); this.raf = requestAnimationFrame(loop); };
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  private draw(now: number) {
    const cv = this.cv;
    if (!cv.isConnected) { this.stop(); return; }
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio);
    if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
    const c = cv.getContext("2d")!, W = cv.width, H = cv.height, t = motionOK() ? now / 1000 : 0;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#05060d"); bg.addColorStop(1, "#0b0f1d");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // nebula glow
    for (const [x, y, rad, col] of [[0.18, 0.25, 0.55, "rgba(233,162,59,.10)"], [0.82, 0.8, 0.6, "rgba(90,140,220,.12)"], [0.6, 0.15, 0.35, "rgba(170,90,200,.06)"]] as [number, number, number, string][]) {
      const g = c.createRadialGradient(W * (x + Math.sin(t * 0.05) * 0.02), H * y, 0, W * x, H * y, Math.max(W, H) * rad);
      g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    // stars drift right to left at three depths and twinkle
    for (const s of this.stars) {
      const x = (((s.x - t * 0.004 * (0.3 + s.z)) % 1) + 1) % 1;
      const a = 0.25 + s.z * 0.6 * (0.75 + 0.25 * Math.sin(t * 2 + s.t));
      c.fillStyle = `rgba(255,255,255,${a})`;
      const sz = (s.z > 0.93 ? 2 : 1) * d;
      c.fillRect(x * W, s.y * H, sz, sz);
    }
    // a planet in the lower right, slowly turning, with its moon
    const R = Math.min(W, H) * 0.42, px = W * 0.86, py = H * 1.02;
    const atm = c.createRadialGradient(px, py, R * 0.95, px, py, R * 1.12);
    atm.addColorStop(0, "rgba(120,180,255,.35)"); atm.addColorStop(1, "rgba(120,180,255,0)");
    c.fillStyle = atm; c.beginPath(); c.arc(px, py, R * 1.12, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(px, py, R, 0, 7); c.clip();
    const sea = c.createRadialGradient(px - R * 0.4, py - R * 0.5, R * 0.1, px, py, R);
    sea.addColorStop(0, "#3d78b8"); sea.addColorStop(1, "#0d2440");
    c.fillStyle = sea; c.fillRect(px - R, py - R, R * 2, R * 2);
    for (let i = 0; i < 9; i++) {
      const lx = px - R + ((i * 0.27 + t * 0.006) % 1.4) * R * 2 - R * 0.4, ly = py - R * 0.75 + (i % 4) * R * 0.22;
      c.fillStyle = "rgba(96,150,84,.75)"; c.beginPath(); c.ellipse(lx, ly, R * (0.12 + (i % 3) * 0.05), R * 0.07, 0.3, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(lx + R * 0.15, ly - R * 0.05, R * 0.2, R * 0.025, 0, 0, 7); c.fill();
    }
    const shade = c.createLinearGradient(px - R, py - R, px + R * 0.6, py + R * 0.2);
    shade.addColorStop(0, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,10,.75)");
    c.fillStyle = shade; c.fillRect(px - R, py - R, R * 2, R * 2);
    c.restore();
    const ma = t * 0.12 + 2.2, mx = px + Math.cos(ma) * R * 0.95, my = py - R * 1.22 + Math.sin(ma) * R * 0.12;
    { c.fillStyle = "#c9c9cf"; c.beginPath(); c.arc(mx, my, R * 0.06, 0, 7); c.fill(); c.fillStyle = "rgba(0,0,10,.55)"; c.beginPath(); c.arc(mx + R * 0.02, my + R * 0.01, R * 0.055, 0, 7); c.fill(); }
    // now and then a shooting star
    if (motionOK()) {
      if (!this.shoot && Math.random() < 0.006) this.shoot = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.4, vx: (6 + Math.random() * 6) * d, vy: (2 + Math.random() * 2) * d, life: 1 };
      const s = this.shoot;
      if (s) {
        const g = c.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
        g.addColorStop(0, `rgba(255,240,210,${s.life})`); g.addColorStop(1, "rgba(255,240,210,0)");
        c.strokeStyle = g; c.lineWidth = 1.5 * d; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 12, s.y - s.vy * 12); c.stroke();
        s.x += s.vx; s.y += s.vy; s.life -= 0.02;
        if (s.life <= 0) this.shoot = null;
      }
    }
  }
}

/** A soft ripple from the click point on every button. */
export function installRipples() {
  document.addEventListener("pointerdown", (e) => {
    if (!motionOK()) return;
    const b = (e.target as HTMLElement).closest<HTMLElement>("button:not(:disabled), .btn-like");
    if (!b || b.classList.contains("no-ripple")) return;
    const r = b.getBoundingClientRect();
    const zoom = r.width / (b.offsetWidth || r.width) || 1;
    const s = document.createElement("span");
    s.className = "ripple";
    const size = Math.max(b.offsetWidth, b.offsetHeight) * 2;
    s.style.width = s.style.height = size + "px";
    s.style.left = (e.clientX - r.left) / zoom - size / 2 + "px";
    s.style.top = (e.clientY - r.top) / zoom - size / 2 + "px";
    b.appendChild(s);
    setTimeout(() => s.remove(), 600);
  }, true);
}

/** A quick fade when switching views, so changes never pop. */
export function fadeView() {
  if (!motionOK()) return;
  let el = document.getElementById("viewfade");
  if (!el) { el = document.createElement("div"); el.id = "viewfade"; document.body.appendChild(el); }
  el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
}

/** A banner across the screen for big moments: a new level, a new era, a landing. */
export function celebrate(title: string, sub: string, tone: "gold" | "blue" | "green" = "gold") {
  const el = document.createElement("div");
  el.className = `celebrate ${tone} ui`;
  el.innerHTML = `<div class="cb-line"></div><h2></h2><p></p><div class="cb-line"></div>`;
  el.querySelector("h2")!.textContent = title;
  el.querySelector("p")!.textContent = sub;
  document.body.appendChild(el);
  if (motionOK()) {
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("i");
      s.className = "spark";
      s.style.setProperty("--dx", (Math.random() - 0.5) * 520 + "px");
      s.style.setProperty("--dy", (Math.random() - 0.7) * 220 + "px");
      s.style.animationDelay = Math.random() * 0.25 + "s";
      el.appendChild(s);
    }
  }
  requestAnimationFrame(() => el.classList.add("in"));
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 700); }, 3200);
}
