// All sound is made in code with the Web Audio API: no audio files.
// sfx() plays short effects; the music is generated live and changes with the era and the view.

type Sfx = "click" | "order" | "deny" | "build" | "research" | "level" | "launch" | "arrive" | "chop" | "pick" | "dig" | "coin" | "alarm";

let ctx: AudioContext | null = null;
let master: GainNode, sfxBus: GainNode, musicBus: GainNode, reverb: ConvolverNode;
let noiseBuf: AudioBuffer;
const prefs = { sound: true, music: true };
try { Object.assign(prefs, JSON.parse(localStorage.getItem("sts-audio") ?? "{}")); } catch { /* storage blocked */ }

function savePrefs() { try { localStorage.setItem("sts-audio", JSON.stringify(prefs)); } catch { /* ignore */ } }

/** Browsers only allow sound after the first click or key press. */
export function unlockAudio() {
  if (ctx) { if (ctx.state === "suspended") void ctx.resume(); return; }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sound ? 0.7 : 0; sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? 0.32 : 0; musicBus.connect(master);
  // a soft hall reverb made from decaying noise
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  reverb.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = 0.35; reverb.connect(wet); wet.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  music.start();
}

export function soundOn() { return prefs.sound; }
export function musicOn() { return prefs.music; }
export function toggleSound() { prefs.sound = !prefs.sound; savePrefs(); if (ctx) sfxBus.gain.setTargetAtTime(prefs.sound ? 0.7 : 0, ctx.currentTime, 0.05); return prefs.sound; }
export function toggleMusic() { prefs.music = !prefs.music; savePrefs(); if (ctx) musicBus.gain.setTargetAtTime(prefs.music ? 0.32 : 0, ctx.currentTime, 0.3); return prefs.music; }

// ---------- building blocks ----------
function tone(freq: number, t: number, dur: number, opts: { type?: OscillatorType; vol?: number; bus?: AudioNode; attack?: number; slide?: number; wet?: boolean; filter?: number } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(freq, t);
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * opts.slide), t + dur);
  const a = opts.attack ?? 0.005, v = opts.vol ?? 0.3;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node: AudioNode = o;
  if (opts.filter) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = opts.filter; o.connect(f); node = f; }
  node.connect(g);
  g.connect(opts.bus ?? sfxBus);
  if (opts.wet) g.connect(reverb);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(t: number, dur: number, opts: { vol?: number; freq?: number; q?: number; type?: BiquadFilterType; bus?: AudioNode; sweep?: number } = {}) {
  if (!ctx) return;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = opts.type ?? "bandpass"; f.frequency.setValueAtTime(opts.freq ?? 1000, t); f.Q.value = opts.q ?? 1;
  if (opts.sweep) f.frequency.exponentialRampToValueAtTime(opts.sweep, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(opts.vol ?? 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(opts.bus ?? sfxBus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}

// ---------- effects ----------
const lastPlayed: Partial<Record<Sfx, number>> = {};
export function sfx(name: Sfx, vol = 1) {
  if (!ctx || !prefs.sound) return;
  const t = ctx.currentTime;
  // don't stack the same sound many times in one instant
  if ((lastPlayed[name] ?? -1) > t - 0.05) return;
  lastPlayed[name] = t;
  switch (name) {
    case "click": tone(900, t, 0.06, { type: "triangle", vol: 0.12 * vol }); break;
    case "order": tone(520, t, 0.09, { type: "triangle", vol: 0.16 * vol }); tone(780, t + 0.06, 0.12, { type: "triangle", vol: 0.14 * vol }); break;
    case "deny": tone(220, t, 0.18, { type: "square", vol: 0.06 * vol, filter: 900 }); tone(180, t + 0.09, 0.2, { type: "square", vol: 0.06 * vol, filter: 900 }); break;
    case "build":
      for (let i = 0; i < 3; i++) { noise(t + i * 0.13, 0.08, { vol: 0.35 * vol, freq: 700, q: 3 }); tone(160 - i * 10, t + i * 0.13, 0.1, { type: "triangle", vol: 0.2 * vol }); }
      break;
    case "research": [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.6, { type: "sine", vol: 0.12 * vol, wet: true })); break;
    case "level": [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.07, 0.9, { type: "triangle", vol: 0.12 * vol, wet: true })); break;
    case "coin": tone(1320, t, 0.12, { type: "sine", vol: 0.06 * vol }); break;
    case "chop": noise(t, 0.07, { vol: 0.22 * vol, freq: 1800, q: 2 }); tone(240, t, 0.07, { type: "triangle", vol: 0.12 * vol, slide: 0.6 }); break;
    case "pick": tone(2400 + Math.random() * 400, t, 0.09, { type: "square", vol: 0.05 * vol, filter: 4000 }); noise(t, 0.05, { vol: 0.15 * vol, freq: 3500, q: 4 }); break;
    case "dig": noise(t, 0.16, { vol: 0.2 * vol, freq: 500, q: 0.8, sweep: 250 }); break;
    case "launch":
      noise(t, 6, { vol: 0.5 * vol, freq: 120, type: "lowpass", sweep: 60 });
      noise(t, 3, { vol: 0.25 * vol, freq: 900, q: 0.5, sweep: 300 });
      tone(55, t, 5, { type: "sawtooth", vol: 0.12 * vol, filter: 200, slide: 0.7, attack: 0.4 });
      break;
    case "arrive": [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * 0.12, 1.2, { type: "sine", vol: 0.1 * vol, wet: true })); break;
    case "alarm": for (let i = 0; i < 3; i++) tone(880, t + i * 0.3, 0.18, { type: "square", vol: 0.05 * vol, filter: 2000 }); break;
  }
}

// ---------- generative music ----------
// A slow loop of chords from a scale. Early eras are warm plucks; later eras add synth arpeggios;
// space views turn into a drifting drone with sparkles.
type Mood = "earth" | "space";
const SCALES = [[0, 2, 4, 7, 9], [0, 2, 3, 7, 8], [0, 2, 4, 7, 11], [0, 3, 5, 7, 10]];
const PROGRESSIONS = [[0, 5, 3, 4], [0, 3, 5, 4], [0, 4, 5, 3]];

const music = {
  era: 0,
  mood: "earth" as Mood,
  step: 0,
  next: 0,
  timer: 0 as number | ReturnType<typeof setInterval>,
  start() {
    if (!ctx) return;
    this.next = ctx.currentTime + 0.3;
    this.timer = setInterval(() => this.schedule(), 100);
  },
  schedule() {
    if (!ctx || ctx.state !== "running") return;
    const beat = this.mood === "space" ? 0.75 : this.era >= 5 ? 0.32 : 0.42;
    while (this.next < ctx.currentTime + 0.4) { this.play(this.step, this.next, beat); this.step++; this.next += beat; }
  },
  play(step: number, t: number, beat: number) {
    if (!prefs.music) return;
    const scale = SCALES[this.mood === "space" ? 3 : Math.min(3, Math.floor(this.era / 3))];
    const prog = PROGRESSIONS[Math.floor(step / 64) % PROGRESSIONS.length];
    const bar = Math.floor(step / 16), inBar = step % 16;
    const root = 146.83 * Math.pow(2, scale[prog[bar % 4] % scale.length] / 12); // around D3
    const note = (deg: number, oct = 0) => root * Math.pow(2, (scale[((deg % 5) + 5) % 5] + 12 * (Math.floor(deg / 5) + oct)) / 12);
    if (inBar === 0) {
      // pad chord for the whole bar
      for (const d of [0, 2, 4]) tone(note(d), t, beat * 16, { type: this.era >= 5 || this.mood === "space" ? "sawtooth" : "triangle", vol: 0.035, bus: musicBus, attack: beat * 4, filter: this.mood === "space" ? 600 : 900, wet: true });
      tone(root / 2, t, beat * 15, { type: "sine", vol: 0.08, bus: musicBus, attack: 0.2 });
    }
    if (this.mood === "space") {
      if (Math.random() < 0.18) tone(note(Math.floor(Math.random() * 7), 2), t, beat * 6, { type: "sine", vol: 0.03, bus: musicBus, wet: true, attack: 0.05 });
      return;
    }
    // a little melody: mostly steps, sometimes rests
    const r = Math.sin(step * 12.9898 + bar * 78.233) * 43758.5453, rnd = r - Math.floor(r);
    if (inBar % 2 === 0 && rnd < 0.62) {
      const deg = Math.floor(rnd * 9);
      tone(note(deg, 1), t, beat * 2.5, { type: this.era >= 5 ? "square" : "triangle", vol: this.era >= 5 ? 0.025 : 0.05, bus: musicBus, filter: 2200, wet: true });
    }
    if (this.era >= 3 && inBar % 4 === 2) noise(t, 0.05, { vol: 0.04, freq: 7000, q: 1, bus: musicBus });
    if (this.era >= 5) tone(note(inBar % 3 * 2, 0), t, beat * 0.9, { type: "sawtooth", vol: 0.015, bus: musicBus, filter: 1400 });
    if (this.era >= 1 && inBar % 8 === 0) tone(60, t, 0.25, { type: "sine", vol: 0.1, bus: musicBus, slide: 0.5 });
  },
};

export function setMusicMood(era: number, mood: Mood) { music.era = era; music.mood = mood; }
