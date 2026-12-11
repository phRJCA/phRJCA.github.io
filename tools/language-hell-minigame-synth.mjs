// Language Hell: procedural mini-game music candidates (original compositions).
// Pure Node, no dependencies beyond ffmpeg. Instruments and the seamless-loop mix bus
// come from language-hell-town-synth.mjs; this file adds chip, mallet, drum-kit and reed
// voices. Every piece is folded at its loop length, so it loops without a seam, and the
// master filters run twice over the loop so their state wraps too. Deterministic (seeded).
//
//   node tools/language-hell-minigame-synth.mjs [outDir] [1..10 ...] [--game] [--lufs=-18]
// The game ships 9 (Island Errand, mini games), 2 (Lantern Hop, festival games) and 1, 5, 6, 8, 10
// as choices:
//   node tools/language-hell-minigame-synth.mjs assets/audio/language-hell/ambience 9 2 1 5 6 8 10 --game
// Those seven are an intro (played once) and a body that loops; the run prints each loop's samples,
// which go in MUSIC_LOOP in assets/js/language-hell.js.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  SR, TAU, makeRng, mtof, Mix, freeverb, attackRamp, fadeTail, pluck, wind, pad, bell, drum, knock, noiseBed, mel,
  writeWavFloat, measure,
} from "./language-hell-town-synth.mjs";

// ---------- mix bus with stem meters ----------
const SEAM_WIN = 4;
// set while rendering a piece's intro: { from } = when its tune may come in (s)
let INTRO = null;
// tune parts: the longest stretch with no new tune note shows where the music seems to stop
const MELODY = new Set(["lead", "flute", "shamisen-lead", "kalimba", "marimba-lead", "celesta", "clarinet", "musicbox", "pan", "accordion", "pizz-lead", "whistle", "bell"]);
class SMix extends Mix {
  constructor(loopSec, tail = 6) { super(loopSec, tail); this.loopSec = loopSec; this.stem = {}; this.head = {}; this.tail = {}; this.tune = []; this.intro = INTRO; }
  put(tag, buf, t, gain = 1, pan = 0, send = 0.2) {
    if (this.intro) { // the intro is played once: nothing wraps, and the tune comes in only for its last bar
      if (t < 0 || (MELODY.has(tag) && t < this.intro.from - 1e-6)) return;
    } else if (t < 0) t += this.loopSec; // a pickup or early jitter before bar 1 belongs at the loop's end
    if (MELODY.has(tag)) this.tune.push(t % this.loopSec);
    let e = 0;
    for (let i = 0; i < buf.length; i++) e += buf[i] * buf[i];
    e *= gain * gain;
    this.stem[tag] = (this.stem[tag] || 0) + e;
    // what plays in the 4 s either side of the wrap, to catch parts that stop or start at the seam
    if (t < SEAM_WIN) this.head[tag] = (this.head[tag] || 0) + e;
    if (t >= this.loopSec - SEAM_WIN) this.tail[tag] = (this.tail[tag] || 0) + e;
    this.add(buf, t, gain, pan, send);
  }
  // folded (circular) and linear (one pass, tail kept) renders from one reverb run
  renderBoth({ room = 0.84, damp = 0.25, wet = 0.6 } = {}) {
    const [rL, rR] = freeverb(this.wL, this.wR, room, damp);
    const fL = new Float32Array(this.loopN), fR = new Float32Array(this.loopN);
    const lL = new Float32Array(this.n), lR = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) {
      const vL = this.dL[i] + rL[i] * wet, vR = this.dR[i] + rR[i] * wet;
      lL[i] = vL; lR[i] = vR;
      fL[i % this.loopN] += vL; fR[i % this.loopN] += vR;
    }
    return { fold: [fL, fR], linear: [lL, lR] };
  }
  tuneGap() { // longest gap between tune notes, round the loop
    const ts = this.tune.slice().sort((a, b) => a - b);
    let best = { gap: this.loopSec, at: 0 };
    if (!ts.length) return best;
    best = { gap: ts[0] + this.loopSec - ts[ts.length - 1], at: ts[ts.length - 1] };
    for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > best.gap) best = { gap: ts[i] - ts[i - 1], at: ts[i - 1] };
    return best;
  }
  seamParts() {
    const out = [];
    for (const tag of Object.keys(this.stem)) {
      const h = 10 * Math.log10((this.head[tag] || 1e-12) / SEAM_WIN), tl = 10 * Math.log10((this.tail[tag] || 1e-12) / SEAM_WIN);
      const mean = 10 * Math.log10(this.stem[tag] / this.loopSec);
      if (Math.max(h, tl) > mean - 12 && Math.abs(h - tl) > 9) out.push(`${tag} ${tl > h ? "stops" : "starts"} at the wrap (${(tl - h).toFixed(0)} dB)`);
    }
    return out;
  }
}

// ---------- extra instruments ----------
const TBL = 2048;
const tables = new Map();
function harmAmp(kind, k) {
  switch (kind) {
    case "sine": return k === 1 ? 1 : 0;
    case "square": return k % 2 ? 1 / k : 0;
    case "pulse25": return Math.sin(Math.PI * k * 0.25) / k;
    case "pulse12": return Math.sin(Math.PI * k * 0.125) / k;
    case "tri": return k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / (k * k) : 0;
    case "saw": return 1 / k;
    case "reed": return [1, 0.75, 0.6, 0.42, 0.35, 0.22, 0.16, 0.1, 0.07, 0.05][k - 1] || 0;
    case "brass": return [1, 0.8, 0.5, 0.3, 0.17, 0.09, 0.05][k - 1] || 0;
    case "clar": return [1, 0.06, 0.55, 0.05, 0.3, 0.04, 0.16, 0.03, 0.08][k - 1] || 0;
    case "bassoon": return [0.7, 1, 0.65, 0.45, 0.25, 0.12, 0.06][k - 1] || 0;
    case "ocarina": return [1, 0.1, 0.04][k - 1] || 0;
    default: throw new Error(kind);
  }
}
function table(kind, nh) {
  const key = kind + ":" + nh;
  if (tables.has(key)) return tables.get(key);
  const t = new Float32Array(TBL + 1);
  for (let k = 1; k <= nh; k++) {
    const a = harmAmp(kind, k);
    if (!a) continue;
    for (let i = 0; i <= TBL; i++) t[i] += a * Math.sin(TAU * k * i / TBL);
  }
  let pk = 0;
  for (let i = 0; i <= TBL; i++) pk = Math.max(pk, Math.abs(t[i]));
  for (let i = 0; i <= TBL; i++) t[i] /= pk;
  tables.set(key, t);
  return t;
}

// wavetable oscillator with ADSR, vibrato, slide, detuned unison, tremolo, one-pole lowpass
function osc(f, dur, o = {}) {
  const kind = o.kind ?? "square", maxF = o.maxF ?? 5000;
  const att = o.att ?? 0.005, dec = o.dec ?? 0.12, sus = o.sus ?? 0.7, rel = o.rel ?? 0.06;
  const vibD = o.vibD ?? 0, vibR = o.vibR ?? 5.5, vibDel = o.vibDel ?? 0.2;
  const slide = o.slide ?? 0, slideT = o.slideT ?? 0.05;
  const det = o.detune ?? [0], trem = o.trem ?? 0, tremR = o.tremR ?? 6;
  const lpA = o.lp ? 1 - Math.exp(-TAU * o.lp / SR) : 0;
  const nh = Math.max(1, Math.floor(maxF / f));
  const tb = table(kind, nh);
  const n = Math.round((dur + rel) * SR), out = new Float32Array(n);
  const ph = det.map((_, i) => i * 0.31);
  let vph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env;
    if (t < att) env = t / att;
    else if (t < dur) env = sus + (1 - sus) * Math.exp(-(t - att) / dec);
    else {
      const e0 = sus + (1 - sus) * Math.exp(-(dur - att) / dec);
      env = e0 * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, (t - dur) / rel)));
    }
    vph += TAU * vibR / SR;
    const vib = t < vibDel ? 0 : vibD * Math.min(1, (t - vibDel) / 0.25) * Math.sin(vph);
    const s = slide && t < slideT ? slide * (1 - t / slideT) : 0;
    const fi = f * Math.pow(2, s / 12) * (1 + vib);
    let v = 0;
    for (let d = 0; d < det.length; d++) {
      ph[d] += fi * (1 + det[d]) / SR;
      ph[d] -= Math.floor(ph[d]);
      const x = ph[d] * TBL, j = x | 0, fr = x - j;
      v += tb[j] + (tb[j + 1] - tb[j]) * fr;
    }
    v /= det.length;
    if (trem) v *= 1 - trem * (0.5 + 0.5 * Math.sin(TAU * tremR * t));
    if (lpA) { lp += (v - lp) * lpA; v = lp; }
    out[i] = v * env;
  }
  return out;
}

// modal percussion: [ratio, amp, decay s]; mallets, tines, metal
function modal(f, parts, o = {}) {
  const sc = o.decayScale ?? 1, beat = o.beat ?? 0;
  const len = Math.max(...parts.map((p) => p[2])) * sc * 6 + 0.02;
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (const [ratio, a, d] of parts) {
    const fk = f * ratio;
    if (fk > SR * 0.45) continue;
    const g = Math.exp(-1 / (d * sc * SR)), w = TAU * fk / SR;
    let amp = a;
    for (let i = 0; i < n; i++) {
      const bt = beat ? 1 - beat * 0.5 * (1 - Math.cos(TAU * 2.5 * i / SR)) : 1;
      out[i] += amp * Math.sin(w * i) * bt;
      amp *= g;
      if (amp < 1e-5) break;
    }
  }
  if (o.thump) { // soft mallet contact
    const tn = Math.round(0.008 * SR);
    for (let i = 0; i < tn && i < n; i++) out[i] += o.thump * Math.sin(TAU * f * 0.5 * i / SR) * (1 - i / tn);
  }
  attackRamp(out, o.attackMs ?? 1.2); fadeTail(out, 10);
  return out;
}
const marimba = (f) => modal(f, [[1, 1, 0.55], [3.98, 0.22, 0.13], [9.2, 0.05, 0.04]], { decayScale: Math.pow(330 / f, 0.35), thump: 0.15 });
const kalimba = (f) => modal(f, [[1, 1, 1.0], [5.6, 0.16, 0.12], [13.3, 0.04, 0.03]], { thump: 0.25 });
const glock = (f) => modal(f, [[1, 1, 1.4], [2.76, 0.2, 0.35], [5.4, 0.06, 0.12]], { attackMs: 1.5 });
const musicBox = (f) => modal(f, [[1, 1, 1.7], [4.1, 0.1, 0.25], [10.2, 0.03, 0.06]], { attackMs: 1.5 });
const celesta = (f) => modal(f, [[1, 1, 1.1], [4, 0.12, 0.2], [2, 0.05, 0.3]], { attackMs: 2 });
const vibes = (f) => modal(f, [[1, 1, 1.4], [4, 0.12, 0.3], [10, 0.025, 0.07]], { beat: 0.35, attackMs: 2 });
const steelPan = (f) => {
  const a = modal(f, [[1, 1, 0.8], [2, 0.42, 0.5], [3, 0.16, 0.3], [4.02, 0.06, 0.18]], { attackMs: 4 });
  const b = modal(f * 1.003, [[1, 0.5, 0.7]], { attackMs: 4 });
  for (let i = 0; i < b.length && i < a.length; i++) a[i] += b[i];
  return a;
};
const ePiano = (f) => {
  const a = bell(f, { ratio: 1, index: 1.1, decay: 1.3, len: 3 });
  const t = modal(f * 2, [[1, 0.12, 0.25]]);
  for (let i = 0; i < t.length; i++) a[i] += t[i];
  return a;
};
const pizz = (f) => pluck(f, { len: 0.9, decay: 0.26, bright: 0.35, pos: 0.25, hiDamp: 1.1, partials: 10 });
const nylon = (f, d = 0.9) => pluck(f, { len: 2, decay: d, bright: 0.3, pos: 0.18, partials: 12, hiDamp: 0.7 });
const upright = (f) => pluck(f, { len: 1.6, decay: 0.55, bright: 0.12, pos: 0.15, partials: 9, hiDamp: 0.9 });
const shamisen = (f) => lowpass(pluck(f, { len: 1.2, decay: 0.45, bright: 0.85, pos: 0.07, hiDamp: 0.3, partials: 14, click: 0.25 }), 3800);

function lowpass(buf, fc) {
  const a = 1 - Math.exp(-TAU * fc / SR);
  let y = 0;
  for (let i = 0; i < buf.length; i++) { y += (buf[i] - y) * a; buf[i] = y; }
  return buf;
}
// filtered noise burst (hats, shakers, snares, brushes)
function noiseHit(r, o = {}) {
  const decay = o.decay ?? 0.04, att = o.att ?? 0.001, len = att + decay * 6;
  const lpA = 1 - Math.exp(-TAU * (o.lp ?? 7000) / SR), hpA = 1 - Math.exp(-TAU * (o.hp ?? 3000) / SR);
  const n = Math.round(len * SR), out = new Float32Array(n);
  let lp = 0, hp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    lp += ((r() * 2 - 1) - lp) * lpA;
    hp += (lp - hp) * hpA;
    const env = t < att ? t / att : Math.exp(-(t - att) / decay);
    out[i] = (lp - hp) * env;
  }
  if (o.tone) for (let i = 0; i < n; i++) out[i] += o.tone[1] * Math.sin(TAU * o.tone[0] * i / SR) * Math.exp(-i / (o.tone[2] * SR));
  fadeTail(out, 5);
  return out;
}
const kick = (r, g = 1) => drum({ f0: 125, f1: 50, decay: 0.2 * g, noise: 0.04, rng: r });
const snare = (r) => noiseHit(r, { decay: 0.09, lp: 5200, hp: 900, tone: [190, 0.5, 0.05] });
const brush = (r) => noiseHit(r, { decay: 0.12, att: 0.012, lp: 4500, hp: 1200 });
const hat = (r, d = 0.03) => noiseHit(r, { decay: d, lp: 8000, hp: 5000 });
const shaker = (r) => noiseHit(r, { decay: 0.035, att: 0.008, lp: 6500, hp: 3500 });
const clap = (r) => {
  const out = new Float32Array(Math.round(0.4 * SR));
  for (const [d, a] of [[0, 0.6], [0.011, 0.7], [0.022, 1]]) {
    const h = noiseHit(r, { decay: d === 0.022 ? 0.07 : 0.008, lp: 4200, hp: 1100 });
    const s = Math.round(d * SR);
    for (let i = 0; i < h.length && s + i < out.length; i++) out[s + i] += h[i] * a;
  }
  return out;
};
const woodblock = (f = 820) => modal(f, [[1, 1, 0.045], [2.31, 0.3, 0.02]]);
const conga = (r, f = 240) => drum({ f0: f * 1.15, f1: f, decay: 0.13, noise: 0.08, noiseLp: 0.15, rng: r });
const taiko = (r) => drum({ f0: 108, f1: 66, decay: 0.42, noise: 0.25, noiseLp: 0.08, rng: r });
const chappa = () => lowpass(modal(1650, [[1, 1, 0.1], [1.47, 0.7, 0.08], [2.09, 0.4, 0.06]]), 5000);
const ride = () => lowpass(modal(1020, [[1, 0.6, 0.35], [1.53, 0.5, 0.3], [2.37, 0.4, 0.22], [3.1, 0.25, 0.15]], { attackMs: 1 }), 5500);

function glide(f0, f1, dur) { // soft ghostly sine glide
  const n = Math.round(dur * SR), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    const f = f0 * Math.pow(f1 / f0, x * x * (3 - 2 * x));
    ph += TAU * f * (1 + 0.012 * Math.sin(TAU * 5 * i / SR)) / SR;
    out[i] = Math.sin(ph) * Math.sin(Math.PI * x);
  }
  return out;
}

// ---------- harmony ----------
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUAL = {
  "": [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9],
  sus4: [0, 5, 7], "7sus": [0, 5, 7, 10], m7b5: [0, 3, 6, 10],
};
function chord(name) {
  const m = name.match(/^([A-G])([#b]?)(.*)$/);
  const pc = (PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12;
  if (!(m[3] in QUAL)) throw new Error("chord " + name);
  return { pc, iv: QUAL[m[3]] };
}
const rootIn = (ch, low) => low + ((ch.pc - low) % 12 + 12) % 12;
// close voicing, lowest note at or above `low`
function voicing(ch, low) {
  return ch.iv.map((i) => (ch.pc + i) % 12).map((pc) => low + ((pc - low) % 12 + 12) % 12).sort((a, b) => a - b);
}

// ---------- notation helpers ----------
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const HMINOR = [0, 2, 3, 5, 7, 8, 11];
const YO = [0, 2, 5, 7, 9];

// play a melody; swing delays off-beat eighths by swing * eighth
function play(mix, tag, str, scale, root, unit, t0, make, o = {}) {
  const { notes, len } = mel(str, scale, root, unit);
  if (INTRO && !o.bridge) return len; // an intro has only the bridge's run into the tune
  if (o.expect && Math.abs(len - o.expect) > 1e-6) throw new Error(`${tag}: melody is ${len / unit} units, want ${o.expect / unit}`);
  const beat = o.beat ?? unit, r = o.rng;
  let prev = null;
  for (const n of notes) {
    let t = n.t, dur = n.dur;
    if (o.swing) {
      const p = t / (beat / 2), ip = Math.round(p);
      if (Math.abs(p - ip) < 1e-6 && ip % 2 === 1) { t += o.swing * beat / 2; dur -= o.swing * beat / 2; }
    }
    const m = n.m + (o.transpose ?? 0);
    const buf = make(mtof(m), dur, { prev, m });
    prev = m;
    const jit = r ? (r() - 0.5) * 0.008 : 0, vel = r ? 0.9 + r() * 0.15 : 1;
    mix.put(tag, buf, t0 + t + jit, (o.gain ?? 0.1) * vel, o.pan ?? 0, o.send ?? 0.2);
  }
  return len;
}
// step pattern, "." = rest; swing delays odd steps
function pat(str, step, t0, fn, swing = 0) {
  const s = str.replace(/[\s|]/g, "");
  for (let i = 0; i < s.length; i++) if (s[i] !== ".") fn(t0 + i * step + (i % 2 ? swing * step : 0), s[i], i);
  return s.length * step;
}
const bars = (s) => s.trim().split(/\s+/);

// ======================= pieces =======================

// 1. Pixel Picnic: chiptune bounce, C major, 140 bpm
function p1(intro = false) {
  const r = makeRng(9101);
  const beat = 60 / 140, bar = beat * 4;
  const A = bars("C Am F G C Am Dm G"), B = bars("F G Em Am F G C C");
  const prog = intro ? bars("C G") : [...A, ...A, ...B, ...A, ...bars("C Am F G")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 4);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 36);
    pat("RORORORO", beat / 2, t, (tt, c) => mix.put("bass", osc(mtof(c === "R" ? root : root + 12), beat * 0.38, { kind: "tri", maxF: 2500, dec: 0.08, sus: 0.8, rel: 0.03 }), tt, 0.15, 0, 0.05));
    const v = voicing(ch, 60), seq = [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1].map((k) => v[k % v.length] + (k === 2 && b % 2 ? 12 : 0));
    seq.forEach((m, i) => mix.put("arp", osc(mtof(m), beat * 0.2, { kind: "pulse12", maxF: 4500, dec: 0.05, sus: 0.4, rel: 0.02 }), t + i * beat / 4, 0.045, 0.35, 0.15));
    pat("k.......k.k.....", beat / 4, t, (tt) => mix.put("kick", kick(r, 0.8), tt, 0.2, 0, 0));
    pat(b === last ? "....s...s.s.ssss" : "....s.......s...", beat / 4, t, (tt, c, i) => mix.put("snare", noiseHit(r, { decay: 0.06, lp: 6000, hp: 1500 }), tt, b === last && i > 4 ? 0.1 + 0.012 * i : 0.22, 0, 0.1));
    pat("h.h.h.h.h.h.h.hh", beat / 4, t, (tt) => mix.put("hat", hat(r, 0.02), tt, 0.06, -0.3, 0));
  });
  const tuneA =
    "1:.5 3:.5 5:1 6:.5 5:.5 3:1 | 4:.5 4:.5 6:.5 4:.5 3:1 2:1 | 1:.5 3:.5 5:.5 8:.5 7:1 5:1 | 6:.5 5:.5 4:.5 2:.5 1:2 | " +
    "3:.5 5:.5 8:1 7:.5 6:.5 5:1 | 6:.5 6:.5 8:.5 6:.5 5:1 3:1 | 4:.5 3:.5 2:.5 3:.5 4:.5 5:.5 6:.5 7:.5 | 8:2 7:.5 5:.5 3:.5 2:.5";
  const tuneB = "6:1 5:.5 6:.5 8:1 6:1 | 5:1.5 3:.5 2:2 | 4:1 3:.5 4:.5 6:1 5:1 | 3:1.5 2:.5 3:2 | " +
    "6:1 5:.5 6:.5 8:1 9:1 | 10:1.5 9:.5 7:2 | 8:1 6:.5 5:.5 4:.5 3:.5 2:.5 3:.5 | 1:2 3:.5 2:.5 7,:.5 5,:.5";
  const lead = (f, d) => osc(f, Math.min(d * 0.85, d - 0.03), { kind: "pulse25", maxF: 4500, dec: 0.15, sus: 0.65, rel: 0.05, vibD: 0.006, vibDel: 0.18 });
  const echo = (f, d) => osc(f, Math.min(d * 0.85, d - 0.03), { kind: "pulse12", maxF: 4000, dec: 0.1, sus: 0.5, rel: 0.04 });
  const L = (tune, b, o) => play(mix, "lead", tune, MAJOR, 72, beat, b * bar, lead, { gain: 0.17, pan: -0.05, rng: r, expect: 8 * bar, ...o });
  L(tuneA, 0); L(tuneA, 8); L(tuneB, 16); L(tuneA, 24);
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "lead", "5:.5 6:.5 5:.5 3:.5 1:1 3:1 | 6:.5 5:.5 6:.5 8:.5 6:1 3:1 | 4:.5 6:.5 8:.5 6:.5 4:.5 6:.5 8:1 | 7:.5 6:.5 5:.5 4:.5 3:.5 2:.5 5,:.5 7,:.5",
    MAJOR, 72, beat, (prog.length - 4) * bar, lead, { bridge: true, gain: 0.15, pan: -0.05, rng: r, expect: 4 * bar });
  play(mix, "echo", tuneA, MAJOR, 60, beat, 8 * bar + beat / 2, echo, { gain: 0.07, pan: 0.4, rng: r });
  play(mix, "echo", tuneB, MAJOR, 60, beat, 16 * bar + beat / 2, echo, { gain: 0.07, pan: 0.4, rng: r });
  return { mix, loopAt: 4.5 * bar, introFrom: 1 * bar, rev: { room: 0.6, damp: 0.4, wet: 0.3 } };
}

// 2. Lantern Hop: festival flavour, D yo pentatonic, 120 bpm
function p2(intro = false) {
  const r = makeRng(9202);
  const beat = 0.5, bar = 2;
  const A = bars("D5 G5 A5 D5 G5 E5 A5 D5"), B = bars("G5 A5 D5 D5 G5 A5 E5 A5");
  const prog = intro ? bars("D5 A5") : [...A, ...A, ...B, ...A, ...bars("G5 A5 G5 A5")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 5);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 38);
    pat("x.....x.x.......", beat / 4, t, (tt, c, i) => mix.put("bass", upright(mtof(i === 6 ? root + 7 : root)), tt, 0.24, 0, 0.1));
    pat(b === last ? "D.k.D.k.D.DkDkDD" : b % 4 === 3 ? "D..kD.k.D.D.DkDk" : "D..kD.k.D..kD.k.", beat / 4, t, (tt, c) => {
      if (c === "D") mix.put("taiko", taiko(r), tt, 0.15, 0, 0.25);
      else mix.put("ka", knock(), tt, 0.07, 0.3, 0.15);
    });
    pat("..c...c.", beat / 2, t, (tt) => mix.put("chappa", chappa(), tt, 0.04, -0.35, 0.2));
    { // shamisen ostinato
      const st = [0, 12, 7, 12, 0, 7, 12, 7];
      pat("x.xx.x.x", beat / 2, t, (tt, c, i) => mix.put("shamisen", shamisen(mtof(rootIn(ch, 50) + st[i])), tt, 0.12, 0.3, 0.2));
    }
    if (b % 4 === 0) mix.put("drone", pad([50, 57], bar * 4 - 0.5, { attack: 2, release: 2, harmonics: 4, rng: r }), t, 0.03, 0, 0.4);
  });
  const tune =
    "1:.5 2:.5 4:1 5:.5 4:.5 2:1 | 3:1 4:.5 3:.5 2:1 1:1 | 4:.5 5:.5 6:1 7:.5 6:.5 5:1 | 4:1.5 2:.5 1:2 | " +
    "6:.5 7:.5 8:1 7:.5 6:.5 4:1 | 5:1 6:.5 5:.5 4:1 2:1 | 3:.5 4:.5 5:.5 4:.5 2:1 3:.5 2:.5 | 1:2 2:.5 1:.5 4,:.5 5,:.5";
  const call =
    "6:.5 6:.5 5:.5 4:.5 5:1 r:1 | 4:.5 4:.5 5:.5 4:.5 2:1 r:1 | 1:.5 2:.5 4:.5 2:.5 1:1 r:1 | 1:.5 2:.5 4:.5 5:.5 6:2 | " +
    "8:.5 8:.5 7:.5 6:.5 7:1 r:1 | 7:.5 6:.5 5:.5 4:.5 5:1 r:1 | 2:.5 4:.5 5:.5 7:.5 5:1 r:1 | 4:2 5:.5 4:.5 2:.5 1:.5";
  const flute = (f, d, { prev, m }) => wind(f, d * 0.9, { breath: 0.035, harm: [1, 0.16, 0.05, 0.015], vibDepth: 0.006, vibDelay: 0.25, slide: prev != null && prev < m && d >= 0.9 ? -1.5 : 0, slideTime: 0.08, rng: r });
  for (const b0 of [0, 8, 24]) play(mix, "flute", tune, YO, 74, beat, b0 * bar, flute, { gain: 0.1, pan: -0.1, send: 0.35, rng: r, expect: 8 * bar });
  play(mix, "shamisen-lead", call, YO, 62, beat, 16 * bar, (f) => shamisen(f), { gain: 0.22, pan: 0.15, rng: r, expect: 8 * bar });
  play(mix, "flute", call, YO, 74, beat, 16 * bar + beat * 2, flute, { gain: 0.05, pan: -0.3, send: 0.5, rng: r });
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "flute", "3:1 5:.5 3:.5 2:1 3:1 | 4:1.5 5:.5 4:1 2:1 | 6:.5 5:.5 3:.5 5:.5 6:1 8:1 | 7:1 6:.5 5:.5 4:.5 2:.5 4,:.5 5,:.5",
    YO, 74, beat, (prog.length - 4) * bar, flute, { bridge: true, gain: 0.1, pan: -0.1, send: 0.35, rng: r, expect: 4 * bar });
  return { mix, loopAt: 4.5 * bar, introFrom: 1 * bar, rev: { room: 0.78, damp: 0.35, wet: 0.45 } };
}

// 3. Plucky Pumpkins: quirky pizzicato, G harmonic minor, 104 bpm
function p3() {
  const r = makeRng(9303);
  const beat = 60 / 104, bar = beat * 4;
  const A = bars("Gm D7 Gm D7 Gm Cm D7 Gm"), B = bars("Eb Bb Cm D7 Eb Bb Cm D7");
  const prog = [...bars("Gm D7 Gm D7"), ...A, ...B, ...A, ...bars("Gm Cm D7 D7")];
  const mix = new SMix(bar * prog.length, 4);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 40);
    const fifth = root + 7 > 52 ? root - 5 : root + 7;
    mix.put("bass", pizz(mtof(root)), t, 0.3, -0.1, 0.15);
    mix.put("bass", pizz(mtof(fifth)), t + 2 * beat, 0.26, -0.1, 0.15);
    const v = voicing(ch, 57).slice(0, 3);
    for (const q of [1, 3]) for (const m of v) mix.put("chords", pizz(mtof(m)), t + q * beat + (r() - 0.5) * 0.01, 0.075, 0.25, 0.2);
    if (b < 4 || (b >= 12 && b < 20) || b >= 28) pat(".t.t.t.t", beat / 2, t, (tt, c, i) => mix.put("block", woodblock(i % 4 === 1 ? 900 : 760), tt, 0.08, 0.4, 0.15));
  });
  const tuneA =
    "1:.5 r:.5 5:.5 r:.5 4:.5 3:.5 2:.5 1:.5 | 7,:.5 r:.5 2:.5 r:.5 5,:1 r:1 | 1:.5 r:.5 3:.5 r:.5 6:.5 5:.5 4:.5 3:.5 | 2:.5 3:.5 2:.5 7,:.5 5,:1 r:1 | " +
    "5:.5 r:.5 8:.5 r:.5 7:.5 6:.5 5:.5 4:.5 | 4:.5 r:.5 6:.5 r:.5 4:1 3:1 | 2:.5 3:.5 4:.5 5:.5 7,:.5 2:.5 4:.5 2:.5 | 1:1 5,:1 1:1 r:1";
  const tuneB = "3:2 2:1 1:1 | 5:2 4:1 3:1 | 4:2 6:1 8:1 | 5:3 r:1 | 6:2 5:1 3:1 | 4:1 5:1 3:2 | 4:1 3:1 4:1 6:1 | 7,:3 r:1";
  const P = (b0) => play(mix, "pizz-lead", tuneA, HMINOR, 79, beat, b0 * bar, (f) => pizz(f), { gain: 0.2, pan: 0.05, rng: r, expect: 8 * bar });
  P(4); P(20);
  play(mix, "glock", tuneA, HMINOR, 91, beat, 20 * bar, (f) => glock(f), { gain: 0.03, pan: 0.3, send: 0.3, rng: r });
  const clar = (f, d) => osc(f, d * 0.95, { kind: "clar", maxF: 3500, att: 0.04, dec: 0.3, sus: 0.85, rel: 0.12, vibD: 0.005, vibDel: 0.3, lp: 3000 });
  play(mix, "clarinet", tuneB, HMINOR, 67, beat, 12 * bar, clar, { gain: 0.13, pan: -0.15, send: 0.3, rng: r, expect: 8 * bar });
  return { mix, rev: { room: 0.75, damp: 0.4, wet: 0.4 } };
}

// 4. Cosy Crunch: lo-fi bounce, F major, 92 bpm, swung sixteenths
function p4() {
  const r = makeRng(9404);
  const beat = 60 / 92, bar = beat * 4, sw = 0.22;
  const A = bars("Bbmaj7 Am7 Gm7 Fmaj7 Bbmaj7 Am7 Gm7 Fmaj7"), B = bars("Dm7 Gm7 C7sus C7 Dm7 Gm7 C7sus C7");
  const prog = [...A.slice(0, 4), ...A, ...A, ...B, ...bars("Bbmaj7 Am7 Gm7 C7")];
  const mix = new SMix(bar * prog.length, 5);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 38);
    const v = voicing(ch, 55);
    for (const m of v) mix.put("epiano", ePiano(mtof(m)), t + (r() - 0.5) * 0.012, 0.06, -0.2, 0.3);
    for (const m of v) mix.put("epiano", ePiano(mtof(m + 12 > 76 ? m : m + 12)), t + beat * 2.5 + sw * beat / 4 + 0.01, 0.025, 0.3, 0.4);
    pat("x.....x...x.....", beat / 4, t, (tt, c, i) => mix.put("bass", upright(mtof(i === 10 ? root + 7 : root)), tt, 0.3, 0, 0.05), sw);
    pat(b % 2 ? "k.....k...k..k.." : "k.....k.k.......", beat / 4, t, (tt) => mix.put("kick", kick(r, 1.1), tt, 0.28, 0, 0), sw);
    pat("....s.......s...", beat / 4, t, (tt) => mix.put("snare", brush(r), tt, 0.3, 0.05, 0.15), sw);
    pat("h.h.h.h.h.h.h.h.", beat / 4, t, (tt, c, i) => mix.put("hat", hat(r, 0.025), tt, i % 4 ? 0.045 : 0.06, -0.35, 0), sw);
    if (b >= 4) pat("ssssssssssssssss", beat / 4, t, (tt, c, i) => mix.put("shaker", shaker(r), tt, i % 2 ? 0.025 : 0.035, 0.4, 0), sw);
  });
  const [nL, nR] = noiseBed(mix.loopN, r, { lp: 0.04, cycles: 4, depth: 0.3 });
  mix.addLoopBed(nL, nR, 0.004, 0);
  const tuneA =
    "3:.5 4:.5 6:1 5:.5 3:1.5 | 2:.5 3:.5 5:1 r:2 | 4:.5 2:.5 6,:.5 1:.5 2:1 r:1 | 3:1.5 1:.5 r:2 | " +
    "3:.5 4:.5 6:1 8:.5 6:1.5 | 7:.5 5:.5 3:1 r:2 | 4:.5 5:.5 4:.5 2:.5 6,:1 1:1 | 1:3 r:1";
  const tuneB = "6:2 5:1 4:1 | 4:2 2:2 | 1:2 2:1 4:1 | 3:4 | 6:2 8:1 6:1 | 5:2 4:2 | 4:2 5:1 6:1 | 5:3 r:1";
  for (const b0 of [4, 12]) play(mix, "kalimba", tuneA, MAJOR, 77, beat, b0 * bar, (f) => kalimba(f), { gain: 0.17, pan: 0.1, send: 0.3, swing: sw, rng: r, expect: 8 * bar });
  play(mix, "kalimba", tuneA, MAJOR, 65, beat, 12 * bar + beat * 0.5, (f) => kalimba(f), { gain: 0.06, pan: -0.4, send: 0.4, swing: sw, rng: r });
  const whistle = (f, d) => wind(f, d * 0.92, { breath: 0.02, harm: [1, 0.08, 0.02], vibDepth: 0.007, vibDelay: 0.3, attack: 0.09, rng: r });
  play(mix, "whistle", tuneB, MAJOR, 65, beat, 20 * bar, whistle, { gain: 0.08, pan: -0.1, send: 0.45, rng: r, expect: 8 * bar });
  return { mix, rev: { room: 0.7, damp: 0.6, wet: 0.35 } };
}

// 5. Marimba Market: marimba and kalimba, D major, 116 bpm
function p5(intro = false) {
  const r = makeRng(9505);
  const beat = 60 / 116, bar = beat * 4;
  const A = bars("D G D A D G A D"), B = bars("Bm F#m G A Bm G Em A");
  const prog = intro ? bars("D A") : [...A, ...A, ...B, ...A, ...bars("D G A A")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 5);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 38);
    const v = voicing(ch, 62), idx = [0, 1, 2, 0, 1, 2, 1, 2];
    idx.forEach((k, i) => mix.put("marimba", marimba(mtof(v[k])), t + i * beat / 2 + (r() - 0.5) * 0.008, (i === 0 || i === 3 || i === 6 ? 0.1 : 0.065), 0.25, 0.2));
    pat("x..x..x.", beat / 2, t, (tt, c, i) => mix.put("bass", marimba(mtof(i === 3 ? root + 7 : root)), tt, 0.19, -0.1, 0.1));
    pat(b === last ? "x..x..x.x.xxx.xx" : "x..x..x.x.x.....", beat / 4, t, (tt, c, i) => mix.put("drum", conga(r, i % 3 ? 210 : 165), tt, 0.13, -0.3, 0.15));
    pat("s.s.s.s.s.s.s.s.", beat / 4, t, (tt, c, i) => mix.put("shaker", shaker(r), tt, i % 4 ? 0.03 : 0.045, 0.4, 0));
  });
  const tuneA =
    "5:.5 5:.5 6:.5 5:.5 3:1 1:1 | 4:.5 4:.5 6:.5 4:.5 2:1 r:1 | 3:.5 3:.5 5:.5 3:.5 2:1 1:1 | 2:1 3:1 5:1 r:1 | " +
    "5:.5 6:.5 8:1 6:.5 5:.5 3:1 | 4:.5 6:.5 8:.5 6:.5 4:1 3:1 | 2:.5 3:.5 2:.5 7,:.5 5,:1 r:1 | 1:2 3:.5 4:.5 3:.5 4:.5";
  const tuneB = "3:1 2:1 3:1 4:1 | 5:2 3:2 | 4:1 3:1 2:1 1:1 | 2:3 r:1 | 3:1 4:1 5:1 6:1 | 6:2 4:2 | 4:1 5:1 6:1 4:1 | 5:4";
  for (const b0 of [0, 8, 24]) play(mix, "kalimba", tuneA, MAJOR, 74, beat, b0 * bar, (f) => kalimba(f), { gain: 0.16, pan: -0.15, send: 0.3, rng: r, expect: 8 * bar });
  play(mix, "kalimba", tuneA, MAJOR, 62, beat, 8 * bar, (f) => marimba(f), { gain: 0.06, pan: 0.4, rng: r });
  // B: rolled marimba lead
  play(mix, "marimba-lead", tuneB, MAJOR, 74, beat, 16 * bar, (f, d) => {
    const n = Math.max(1, Math.round(d / (beat / 4))), out = new Float32Array(Math.round((d + 1) * SR));
    for (let k = 0; k < n; k++) { const h = marimba(f), s = Math.round(k * beat / 4 * SR), g = k ? 0.45 : 1; for (let i = 0; i < h.length && s + i < out.length; i++) out[s + i] += h[i] * g; }
    return out;
  }, { gain: 0.24, pan: -0.15, send: 0.3, rng: r, expect: 8 * bar });
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "kalimba", "3:.5 5:.5 8:.5 5:.5 3:.5 5:.5 8:1 | 8:.5 6:.5 4:.5 6:.5 8:1 6:1 | 7:.5 5:.5 2:.5 5:.5 7:1 5:1 | 5:.5 4:.5 3:.5 2:.5 1:.5 2:.5 3:.5 4:.5",
    MAJOR, 74, beat, (prog.length - 4) * bar, (f) => kalimba(f), { bridge: true, gain: 0.16, pan: -0.15, send: 0.3, rng: r, expect: 4 * bar });
  return { mix, loopAt: 4.5 * bar, introFrom: 1 * bar, rev: { room: 0.72, damp: 0.4, wet: 0.35 } };
}

// 6. Spooky Swing: spooky-cute jazz, A minor, 132 bpm swung
function p6(intro = false) {
  const r = makeRng(9606);
  const beat = 60 / 132, bar = beat * 4, sw = 0.33;
  const A = bars("Am Am Dm Dm E7 E7 Am E7"), B = bars("F E7 Am Am Dm Am B7 E7");
  const prog = intro ? bars("Am E7") : [...A, ...A, ...B, ...A, ...bars("Am Dm E7 E7")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 5);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 40);
    const nx = chord(prog[(b + 1) % prog.length]), nroot = rootIn(nx, 40);
    const tones = ch.iv.map((i) => root + i);
    const walk = [root, tones[1 + Math.floor(r() * (tones.length - 1))], tones[2] ?? root + 7, nroot + (r() < 0.5 ? 1 : -1)];
    walk.forEach((m, q) => mix.put("bass", upright(mtof(m)), t + q * beat, 0.3, -0.05, 0.1));
    pat("r..r.r..", beat / 2, t, (tt) => mix.put("ride", ride(), tt, 0.055, 0.35, 0.15), sw);
    pat(b === last ? "..b.bbbb" : "..b...b.", beat / 2, t, (tt) => mix.put("brush", brush(r), tt, 0.18, -0.1, 0.15), sw);
    pat("k.k.k.k.", beat / 2, t, (tt) => mix.put("kick", kick(r, 0.8), tt, 0.12, 0, 0));
    const v = voicing(ch, 57);
    for (const m of v) mix.put("vibes", vibes(mtof(m)), t + beat * 1.5 + sw * beat / 2, 0.035, 0.25, 0.35);
    if (b % 2) for (const m of v) mix.put("vibes", vibes(mtof(m)), t + beat * 3.5 + sw * beat / 2, 0.025, 0.25, 0.35);
  });
  const tuneA =
    "5:.5 3:.5 1:.5 3:.5 5:1 r:1 | 6:.5 5:.5 4:.5 3:.5 2:1 r:1 | 4:.5 6:.5 8:.5 6:.5 4:1 r:1 | 5:.5 4:.5 3:.5 2:.5 1:1 r:1 | " +
    "7,:.5 2:.5 4:.5 5:.5 7:1 r:1 | 6:.5 5:.5 4:.5 2:.5 7,:1 r:1 | 1:.5 3:.5 5:.5 8:.5 7:.5 6:.5 5:.5 3:.5 | 2:1 7,:1 5,:1 7,:.5 2:.5";
  const tuneB = "6:1.5 5:.5 6:1 8:1 | 7:2 5:1 r:1 | 8:1 5:1 3:1 1:1 | 3:1 2:1 1:1 7,:1 | 4:1 6:1 8:1 9:1 | 8:1.5 7:.5 8:2 | 9:1 8:1 9:1 r:1 | 7:2 6:.5 5:.5 4:.5 2:.5";
  const clar = (f, d) => osc(f, d * 0.9, { kind: "clar", maxF: 3200, att: 0.03, dec: 0.25, sus: 0.8, rel: 0.1, vibD: 0.006, vibDel: 0.2, lp: 2800 });
  const o = { beat, swing: sw, rng: r, expect: 8 * bar };
  play(mix, "celesta", tuneA, HMINOR, 81, beat, 0, (f) => celesta(f), { ...o, gain: 0.14, pan: 0.1, send: 0.35 });
  play(mix, "clarinet", tuneA, HMINOR, 69, beat, 8 * bar, clar, { ...o, gain: 0.12, pan: -0.1, send: 0.3 });
  play(mix, "celesta", tuneB, HMINOR, 81, beat, 16 * bar, (f) => celesta(f), { ...o, gain: 0.11, pan: 0.2, send: 0.35 });
  play(mix, "clarinet", tuneB, HMINOR, 69, beat, 16 * bar, clar, { ...o, gain: 0.08, pan: -0.2, send: 0.3 });
  play(mix, "celesta", tuneA, HMINOR, 81, beat, 24 * bar, (f) => celesta(f), { ...o, gain: 0.14, pan: 0.1, send: 0.35 });
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "celesta", "1:.5 2:.5 3:.5 5:.5 8:1 5:1 | 4:.5 6:.5 8:.5 6:.5 4:1 3:1 | 7,:.5 2:.5 5:.5 7:.5 6:1 5:1 | 4:.5 2:.5 7,:.5 2:.5 4:.5 5:.5 3:.5 4:.5",
    HMINOR, 81, beat, (prog.length - 4) * bar, (f) => celesta(f), { bridge: true, ...o, gain: 0.13, pan: 0.1, send: 0.35, expect: 4 * bar });
  play(mix, "clarinet", "3:4 | 4:4 | 7,:4 | 2:4", HMINOR, 69, beat, (prog.length - 4) * bar, clar, { bridge: true, ...o, gain: 0.06, pan: -0.2, send: 0.35, expect: 4 * bar });
  return { mix, loopAt: 4.5 * bar, introFrom: 1 * bar, rev: { room: 0.8, damp: 0.45, wet: 0.4 } };
}

// 7. Arcade Fizz: soft arcade synth-pop, E minor, 124 bpm
function p7() {
  const r = makeRng(9707);
  const beat = 60 / 124, bar = beat * 4;
  const A = bars("Em C D Bm Am Em C D"), B = bars("C D Em Em C D B7 B7");
  const prog = [...bars("Em C D Bm"), ...A, ...B, ...A, ...B];
  const mix = new SMix(bar * prog.length, 4);
  const pump = (buf, t0) => { for (let i = 0; i < buf.length; i++) { const tb = ((t0 + i / SR) % beat) / beat; buf[i] *= 1 - 0.55 * Math.exp(-tb * 7); } return buf; };
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 40);
    const v = voicing(ch, 57);
    const padBuf = new Float32Array(Math.round((bar + 0.3) * SR));
    for (const m of v) { const o = osc(mtof(m), bar - 0.05, { kind: "saw", maxF: 2600, att: 0.08, dec: 0.5, sus: 0.8, rel: 0.25, detune: [-0.004, 0.004], lp: 2200 }); for (let i = 0; i < o.length && i < padBuf.length; i++) padBuf[i] += o[i]; }
    mix.put("pad", pump(padBuf, t), t, 0.035, 0, 0.35);
    pat(".b.b.b.b.b.b.b.b", beat / 4, t, (tt, c, i) => mix.put("bass", pump(osc(mtof(root), beat * 0.2, { kind: "saw", maxF: 1400, dec: 0.08, sus: 0.6, rel: 0.03, lp: 900 }), tt), tt, 0.2, 0, 0));
    pat("k...k...k...k...", beat / 4, t, (tt) => mix.put("kick", kick(r, 0.9), tt, 0.15, 0, 0));
    pat("....c.......c...", beat / 4, t, (tt) => mix.put("clap", clap(r), tt, 0.14, 0.05, 0.25));
    pat("..h...h...h...h.", beat / 4, t, (tt) => mix.put("hat", hat(r, 0.05), tt, 0.04, 0.3, 0.05));
    if (b >= 4) {
      const vv = voicing(ch, 64), seq = [0, 1, 2, 1, 2, 0, 1, 2, 0, 1, 2, 1, 2, 0, 1, 2];
      seq.forEach((k, i) => mix.put("arp", osc(mtof(vv[k % vv.length] + (i >= 8 && k === 2 ? 12 : 0)), beat * 0.15, { kind: "pulse25", maxF: 4000, dec: 0.05, sus: 0.3, rel: 0.04, lp: 3500 }), t + i * beat / 4, 0.028, i % 2 ? 0.45 : -0.45, 0.3));
    }
  });
  const tuneA =
    "5:.75 5:.25 r:.5 3:.5 5:.5 6:.5 5:1 | 3:.75 3:.25 r:.5 1:.5 3:.5 5:.5 3:1 | 4:.75 4:.25 r:.5 2:.5 4:.5 7:.5 6:.5 4:.5 | 5:2 2:1 r:1 | " +
    "6:.75 6:.25 r:.5 4:.5 6:.5 8:.5 6:1 | 5:.75 5:.25 r:.5 3:.5 5:.5 8:.5 7:1 | 6:.5 5:.5 3:.5 5:.5 6:1 5:.5 3:.5 | 4:2 2:1 r:1";
  const tuneB = "3:2 5:2 | 4:2 2:2 | 5:2 3:2 | r:4 | 3:2 5:2 | 4:2 6:2 | 5:4 | r:4";
  const lead = (f, d, { prev, m }) => osc(f, d * 0.85, { kind: "square", maxF: 3800, att: 0.008, dec: 0.2, sus: 0.6, rel: 0.08, vibD: 0.005, vibDel: 0.22, lp: 3200, slide: prev != null && Math.abs(prev - m) <= 5 ? prev - m : 0, slideT: 0.035 });
  play(mix, "lead", tuneA, MINOR, 76, beat, 4 * bar, lead, { gain: 0.1, pan: 0, send: 0.25, rng: r, expect: 8 * bar });
  play(mix, "lead", tuneA, MINOR, 76, beat, 20 * bar, lead, { gain: 0.1, pan: 0, send: 0.25, rng: r, expect: 8 * bar });
  play(mix, "lead2", tuneA, MINOR, 64, beat, 20 * bar, (f, d) => osc(f, d * 0.85, { kind: "pulse25", maxF: 3000, dec: 0.2, sus: 0.5, rel: 0.06, lp: 2400 }), { gain: 0.045, pan: 0.3, rng: r });
  for (const b0 of [12, 28]) play(mix, "bell", tuneB, MINOR, 76, beat, b0 * bar, (f) => bell(f, { ratio: 3.5, index: 1.2, decay: 1.2, len: 3 }), { gain: 0.07, pan: -0.2, send: 0.45, rng: r, expect: 8 * bar });
  return { mix, rev: { room: 0.7, damp: 0.5, wet: 0.35 } };
}

// 8. Haunted Hopscotch: spooky-cute 6/8, D harmonic minor, dotted quarter 76
function p8(intro = false) {
  const r = makeRng(9808);
  const e8 = 60 / 76 / 3, bar = e8 * 6;
  const A = bars("Dm Dm A7 A7 Dm Dm Gm A7"), B = bars("Bb F Gm A7 Bb F Gm A7");
  const prog = intro ? bars("Dm A7") : [...A, ...B, ...A, ...B, ...A, ...bars("Dm Dm A7 A7")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 5);
  const bassoon = (f, d) => osc(f, d, { kind: "bassoon", maxF: 2500, att: 0.015, dec: 0.12, sus: 0.6, rel: 0.06, lp: 1800 });
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 38);
    mix.put("bassoon", bassoon(mtof(root), e8 * 0.7), t, 0.3, -0.15, 0.15);
    mix.put("bassoon", bassoon(mtof(root + 7), e8 * 0.7), t + 3 * e8, 0.25, -0.15, 0.15);
    const v = voicing(ch, 57).slice(0, 3);
    for (const k of [2, 5]) for (const m of v) mix.put("chords", pizz(mtof(m)), t + k * e8 + (r() - 0.5) * 0.008, 0.06, 0.3, 0.25);
    pat(b === last ? "t.tttt" : "t..t..", e8, t, (tt, c, i) => mix.put("block", woodblock(i ? 700 : 840), tt, 0.07, 0.45, 0.2));
    if (b % 4 === 0) mix.put("ooh", pad(voicing(ch, 62), bar * 4 - 0.5, { attack: 1.2, release: 1.5, harmonics: 3, tilt: 2.2, rng: r }), t, 0.025, 0, 0.5);
  });
  const ghost = [8, 24];
  for (const b0 of ghost) mix.put("ghost", glide(mtof(81), mtof(69), bar * 1.5), b0 * bar, 0.045, 0.5, 0.6);
  const tuneA =
    "5:1 3:1 1:1 5:2 3:1 | 4:1 3:1 2:1 1:3 | 7,:1 2:1 4:1 5:2 4:1 | 3:1 2:1 7,:1 5,:3 | " +
    "1:1 3:1 5:1 8:2 7:1 | 6:1 5:1 3:1 5:3 | 4:1 6:1 8:1 6:1 4:1 6:1 | 5:2 7,:1 1:3";
  const tuneB = "6:3 5:3 | 3:3 5:3 | 4:2 6:1 8:3 | 7:3 5:3 | 8:2 6:1 4:3 | 5:2 3:1 1:3 | 2:2 4:1 6:3 | 5:3 7,:3";
  const o = { rng: r, expect: 8 * bar };
  for (const b0 of [0, 16, 32]) play(mix, "musicbox", tuneA, HMINOR, 74, e8, b0 * bar, (f) => musicBox(f), { ...o, gain: 0.11, pan: 0.1, send: 0.35 });
  for (const b0 of [8, 24]) {
    play(mix, "musicbox", tuneB, HMINOR, 74, e8, b0 * bar, (f) => musicBox(f), { ...o, gain: 0.09, pan: 0.1, send: 0.4 });
    play(mix, "bassoon-lead", tuneB, HMINOR, 62, e8, b0 * bar, (f, d) => bassoon(f, d * 0.9), { ...o, gain: 0.07, pan: -0.25, send: 0.3 });
  }
  play(mix, "musicbox", tuneA, HMINOR, 86, e8, 16 * bar + e8 * 3, (f) => musicBox(f), { gain: 0.035, pan: -0.4, send: 0.5, rng: r });
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "musicbox", "1:1 2:1 3:1 5:2 3:1 | 8:1 7:1 6:1 5:1 4:1 3:1 | 2:1 7,:1 2:1 4:2 2:1 | 5:1 4:1 3:1 2:1 7,:1 2:1",
    HMINOR, 74, e8, (prog.length - 4) * bar, (f) => musicBox(f), { bridge: true, ...o, gain: 0.11, pan: 0.1, send: 0.35, expect: 4 * bar });
  play(mix, "bassoon-lead", "5:6 | 3:6 | 2:6 | 7,:6", HMINOR, 62, e8, (prog.length - 4) * bar, (f, d) => bassoon(f, d * 0.9), { bridge: true, ...o, gain: 0.06, pan: -0.25, send: 0.3, expect: 4 * bar });
  return { mix, loopAt: 5.5 * bar, introFrom: 1 * bar, rev: { room: 0.82, damp: 0.45, wet: 0.45 } };
}

// 9. Island Errand: calypso lite with steel pan, G major, 112 bpm
function p9(intro = false) {
  const r = makeRng(9909);
  const beat = 60 / 112, bar = beat * 4;
  const A = bars("G C D G G C D7 G"), B = bars("Em Am D G C G D7 G");
  const prog = intro ? bars("G D7") : [...A, ...A, ...B, ...A, ...bars("G C D7 D7")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 5);
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 40);
    pat("x..xx.x.", beat / 2, t, (tt, c, i) => mix.put("bass", upright(mtof(i === 3 ? root + 7 : i === 6 ? root + 12 : root)), tt, 0.28, 0, 0.05));
    const v = voicing(ch, 59).slice(0, 3);
    pat(".s.s.s.s", beat / 2, t, (tt) => v.forEach((m, k) => mix.put("strum", nylon(mtof(m), 0.25), tt + k * 0.008, 0.06, 0.3, 0.2)));
    pat(b === last ? "..o.o.oo.oo.oooo" : b % 2 ? "..o.o.oo..o.o.o." : "..o.o.o...o.o.oo", beat / 4, t, (tt, c, i) => mix.put("conga", conga(r, i % 4 === 2 ? 260 : 200), tt, 0.11, -0.35, 0.15));
    pat("c..c..c...c.c...", beat / 4, t, (tt) => mix.put("clave", knock(), tt, 0.05, 0.45, 0.15));
    pat("ssssssssssssssss", beat / 4, t, (tt, c, i) => mix.put("shaker", shaker(r), tt, i % 2 ? 0.025 : 0.04, 0.3, 0));
    pat("k.......k.......", beat / 4, t, (tt) => mix.put("kick", kick(r, 0.9), tt, 0.16, 0, 0));
  });
  const tuneA =
    "3:.5 5:1 3:.5 5:.5 6:.5 5:1 | 4:.5 6:1 4:.5 6:.5 8:.5 6:1 | 5:.5 7:1 5:.5 2:.5 4:.5 5:1 | 3:1.5 2:.5 1:2 | " +
    "5:.5 6:.5 5:.5 3:1 5:.5 8:1 | 8:.5 6:1 5:.5 4:1 3:1 | 2:.5 4:.5 5:.5 7:.5 6:.5 4:.5 2:1 | 1:2 5,:.5 7,:.5 1:.5 2:.5";
  const tuneB = "3:1 2:1 3:1 5:1 | 6:2 4:1 2:1 | 5:1 4:1 2:1 7,:1 | 1:2 2:.5 3:.5 2:.5 3:.5 | 4:1 6:1 8:1 6:1 | 5:1.5 3:.5 1:2 | 2:1 4:1 6:.5 5:.5 4:1 | 3:2 2:.5 1:.5 7,:.5 2:.5";
  const pan = (f, d) => {
    if (d < 0.9) return steelPan(f);
    const n = Math.round(d / (beat / 4)), out = new Float32Array(Math.round((d + 1.5) * SR)); // rolled long notes
    for (let k = 0; k < n; k++) { const h = steelPan(f), s = Math.round(k * beat / 4 * SR), g = k ? 0.35 : 1; for (let i = 0; i < h.length && s + i < out.length; i++) out[s + i] += h[i] * g; }
    return out;
  };
  for (const b0 of [0, 8, 24]) play(mix, "pan", tuneA, MAJOR, 67, beat, b0 * bar, pan, { gain: 0.12, pan: -0.1, send: 0.3, rng: r, expect: 8 * bar });
  play(mix, "pan", tuneB, MAJOR, 67, beat, 16 * bar, pan, { gain: 0.1, pan: -0.1, send: 0.35, rng: r, expect: 8 * bar });
  play(mix, "pan2", tuneA, MAJOR, 55, beat, 8 * bar, (f) => marimba(f), { gain: 0.05, pan: 0.35, rng: r });
  play(mix, "pan2", tuneB, MAJOR, 55, beat, 16 * bar, (f) => marimba(f), { gain: 0.06, pan: 0.35, rng: r });
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "pan", "5:.5 3:.5 1:.5 3:.5 5:1 8:1 | 8:.5 6:.5 4:.5 6:.5 8:1 6:1 | 7:.5 5:.5 4:.5 2:.5 7,:1 2:1 | 4:.5 5:.5 4:.5 2:.5 7,:.5 5,:.5 1:.5 2:.5",
    MAJOR, 67, beat, (prog.length - 4) * bar, pan, { bridge: true, gain: 0.11, pan: -0.1, send: 0.3, rng: r, expect: 4 * bar });
  return { mix, loopAt: 4.5 * bar, introFrom: 1 * bar, rev: { room: 0.7, damp: 0.4, wet: 0.35 } };
}

// 10. Goblin Polka: accordion and tuba, F major, 2/4 at 112
function p10(intro = false) {
  const r = makeRng(10010);
  const beat = 60 / 112, bar = beat * 2;
  const A = bars("F F C7 C7 C7 C7 F F F F C7 C7 C7 C7 F F"), B = bars("Bb Bb F F C7 C7 F F Bb Bb F F C7 C7 F F");
  const prog = intro ? bars("F F C7 C7") : [...A, ...B, ...A, ...B, ...bars("C7 C7 C7 C7")]; // the tune returns right after the wrap
  const last = prog.length - 1;
  const mix = new SMix(bar * prog.length, 4);
  const tuba = (f, d) => osc(f, d, { kind: "brass", maxF: 1600, att: 0.02, dec: 0.1, sus: 0.7, rel: 0.06, lp: 1200 });
  const acc = (f, d, o = {}) => osc(f, d, { kind: "reed", maxF: 3600, att: 0.02, dec: 0.2, sus: 0.85, rel: 0.06, detune: [-0.0035, 0, 0.0035], trem: 0.08, tremR: 5, lp: 3000, ...o });
  prog.forEach((name, b) => {
    const ch = chord(name), t = b * bar, root = rootIn(ch, 36);
    mix.put("tuba", tuba(mtof(root), beat * 0.45), t, 0.18, -0.1, 0.1);
    mix.put("tuba", tuba(mtof(root + 7 > 47 ? root - 5 : root + 7), beat * 0.45), t + beat, 0.15, -0.1, 0.1);
    const v = voicing(ch, 57);
    for (const k of [0.5, 1.5]) for (const m of v) mix.put("chords", acc(mtof(m), beat * 0.22, { detune: [-0.003, 0.003], trem: 0 }), t + k * beat, 0.055, 0.3, 0.15);
    pat(b === last ? ".s.sssss" : ".s.s..", b === last ? beat / 4 : beat / 2, t, (tt) => mix.put("snare", brush(r), tt, 0.07, 0.15, 0.15));
    pat("k.k.", beat / 2, t, (tt) => mix.put("kick", kick(r, 0.7), tt, 0.13, 0, 0));
  });
  const tuneA =
    "1:.5 3:.5 5:.5 3:.5 | 8:.5 5:.5 3:1 | 7,:.5 2:.5 4:.5 2:.5 | 5:.5 4:.5 2:1 | 7,:.5 2:.5 5:.5 4:.5 | 2:.5 7,:.5 5,:1 | 3:.5 5:.5 8:.5 7:.5 | 8:1 r:1 | " +
    "1:.5 3:.5 5:.5 3:.5 | 8:.5 5:.5 6:1 | 5:.5 4:.5 2:.5 7,:.5 | 5,:1 r:1 | 2:.5 4:.5 5:.5 7:.5 | 9:.5 7:.5 5:1 | 6:.5 5:.5 3:.5 2:.5 | 1:1 5,:.5 7,:.5";
  const tuneB =
    "4:1 6:1 | 8:1.5 6:.5 | 5:1 3:1 | 1:2 | 2:1 4:1 | 5:1.5 7,:.5 | 1:.5 3:.5 5:.5 3:.5 | 1:1 5,:.5 7,:.5 | " +
    "4:1 6:1 | 8:1.5 6:.5 | 5:1 3:1 | 1:2 | 2:1 4:1 | 5:1.5 7,:.5 | 3:.5 2:.5 3:.5 5:.5 | 8:1 7:.5 5:.5";
  const lead = (f, d) => acc(f, d * 0.85);
  for (const b0 of [0, 32]) play(mix, "accordion", tuneA, MAJOR, 65, beat, b0 * bar, lead, { gain: 0.2, pan: 0.05, send: 0.2, rng: r, expect: 16 * bar });
  for (const b0 of [16, 48]) {
    play(mix, "accordion", tuneB, MAJOR, 65, beat, b0 * bar, lead, { gain: 0.18, pan: 0.05, send: 0.2, rng: r, expect: 16 * bar });
    play(mix, "glock", tuneB, MAJOR, 89, beat, b0 * bar, (f) => glock(f), { gain: 0.025, pan: -0.35, send: 0.35, rng: r });
  }
  // bridge: the tune never stops; it runs on through the last 4 bars and straight into bar 1
  play(mix, "accordion", "5,:.5 7,:.5 2:.5 4:.5 | 5:.5 4:.5 2:.5 7,:.5 | 2:.5 4:.5 5:.5 7:.5 | 5:.5 2:.5 5,:.5 7,:.5",
    MAJOR, 65, beat, (prog.length - 4) * bar, lead, { bridge: true, gain: 0.18, pan: 0.05, send: 0.2, rng: r, expect: 4 * bar });
  return { mix, loopAt: 8.5 * bar, introFrom: 2 * bar, rev: { room: 0.65, damp: 0.45, wet: 0.3 } };
}

const PIECES = {
  1: [p1, "pixel", "Pixel Picnic", "chiptune bounce: soft square-wave lead, bubbling arps, triangle bass (C major, 140 bpm)"],
  2: [p2, "lantern", "Lantern Hop", "festival flavour: taiko and wood clicks, shamisen-like plucks, bamboo-flute lead (D pentatonic, 120 bpm)"],
  3: [p3, "pumpkins", "Plucky Pumpkins", "quirky pizzicato strings with woodblock, clarinet in the middle (G minor, 104 bpm)"],
  4: [p4, "crunch", "Cosy Crunch", "lo-fi bounce: warm e-piano, brushes, upright bass, kalimba tune (F major, 92 bpm)"],
  5: [p5, "marimba", "Marimba Market", "marimba groove with hand drums and a kalimba tune (D major, 116 bpm)"],
  6: [p6, "swing", "Spooky Swing", "spooky-cute swing: walking bass, vibes, celesta and clarinet (A minor, 132 bpm)"],
  7: [p7, "arcade", "Arcade Fizz", "soft arcade synth-pop: pumping pad, sparkly arps, gliding square lead (E minor, 124 bpm)"],
  8: [p8, "hopscotch", "Haunted Hopscotch", "spooky-cute 6/8 skip: music box, bouncy bassoon, a little ghost glide (D minor)"],
  9: [p9, "island", "Island Errand", "light calypso: steel pan, nylon strums, congas and shaker (G major, 112 bpm)"],
  10: [p10, "polka", "Goblin Polka", "toy-box polka: accordion, tuba oom-pah, brushed snare (F major, 112 bpm)"],
};

// The file starts mid-phrase (rot s into the piece), so its first moment carries straight on from its
// last: the wrap falls inside a melody with every part playing, never at the top of the tune.
// The render is circular (folded), so turning it is seamless.
function rotate([L, R], rot) {
  const n = L.length, k = ((Math.round(rot * SR) % n) + n) % n;
  if (!k) return [L, R];
  const turn = (x) => { const y = new Float32Array(n); y.set(x.subarray(k)); y.set(x.subarray(0, k), n - k); return y; };
  return [turn(L), turn(R)];
}

// ---------- master: seamless loop filters ----------
function biquadLoop(L, R, type, fc, q = 0.707, passes = 2) {
  const w = TAU * fc / SR, al = Math.sin(w) / (2 * q), cw = Math.cos(w), a0 = 1 + al;
  const b = type === "lp" ? [(1 - cw) / 2, 1 - cw, (1 - cw) / 2] : [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2];
  const c = [b[0] / a0, b[1] / a0, b[2] / a0, -2 * cw / a0, (1 - al) / a0];
  for (const x of [L, R]) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const n = x.length, out = new Float32Array(n);
    for (let pass = 2 - passes; pass < 2; pass++) for (let i = 0; i < n; i++) { // a first pass primes the state for a circular loop
      const v = x[i], y = c[0] * v + c[1] * x1 + c[2] * x2 - c[3] * y1 - c[4] * y2;
      x2 = x1; x1 = v; y2 = y1; y1 = y;
      if (pass) out[i] = y;
    }
    x.set(out);
  }
}

function seamReport(L, R) {
  const n = L.length;
  let sum = 0;
  for (let i = 1; i < n; i++) sum += Math.abs(L[i] - L[i - 1]);
  const mean = sum / (n - 1);
  return Math.max(Math.abs(L[0] - L[n - 1]), Math.abs(R[0] - R[n - 1])) / mean;
}

function main() {
  const args = process.argv.slice(2);
  const lufsArg = args.find((a) => a.startsWith("--lufs="));
  // --game: the game's files, minigame-<slug>.mp3 at the town bed's loudness (-22.9 LUFS);
  // without it, numbered audition files at -18 LUFS.
  const game = args.includes("--game");
  const TARGET = lufsArg ? parseFloat(lufsArg.slice(7)) : game ? -22.9 : -18;
  const rest = args.filter((a) => !a.startsWith("--"));
  const outDir = rest[0] || "minigame-music";
  const which = rest.slice(1).length ? rest.slice(1) : Object.keys(PIECES);
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lh-mg-"));
  const info = {};
  for (const k of which) {
    const t0 = Date.now();
    const [fn, slug, title, desc] = PIECES[k];
    const res = fn(), { mix, rot } = res;
    let L, R, loopStart = 0, loopEnd, same = 0;
    if (res.loopAt != null) {
      // intro + body: the intro (played once) opens on the home chord and runs into the tune's top;
      // then the piece plays through once, and the loop region is [intro + loopAt, intro + piece +
      // loopAt): it wraps mid-phrase, where both sides of the wrap hold the same music.
      const body = mix.renderBoth(res.rev);
      INTRO = { from: res.introFrom };
      const ir = fn(true);
      INTRO = null;
      const I = ir.mix.renderBoth(ir.rev).linear;
      const Li = ir.mix.loopN, T = mix.loopN, Rn = Math.round(res.loopAt * SR);
      if (mix.n > T + Rn) throw new Error(`${k}: loopAt must outlast the ${((mix.n - T) / SR).toFixed(1)} s tail`);
      const N = Li + T + Rn;
      L = new Float32Array(N); R = new Float32Array(N);
      for (let i = 0; i < I[0].length && i < N; i++) { L[i] += I[0][i]; R[i] += I[1][i]; }
      for (let x = 0; x < T; x++) { L[Li + x] += body.linear[0][x]; R[Li + x] += body.linear[1][x]; }
      for (let x = 0; x < Rn; x++) { L[Li + T + x] += body.fold[0][x]; R[Li + T + x] += body.fold[1][x]; }
      biquadLoop(L, R, "hp", 35, 0.707, 1);
      biquadLoop(L, R, "lp", 8500, 0.707, 1);
      loopStart = Li + Rn; loopEnd = N;
      // the 2 s before each end of the loop must be the same music
      for (let x = 1; x <= 2 * SR; x++) same = Math.max(same, Math.abs(L[loopStart - x] - L[loopEnd - x]));
    } else {
      [L, R] = rotate(mix.render(res.rev), rot || 0);
      biquadLoop(L, R, "hp", 35);
      biquadLoop(L, R, "lp", 8500);
      loopEnd = L.length;
    }
    let pk = 0;
    for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    for (let i = 0; i < L.length; i++) { L[i] *= 0.5 / pk; R[i] *= 0.5 / pk; }
    const seam = seamReport(L.subarray(loopStart, loopEnd), R.subarray(loopStart, loopEnd));
    const wav = path.join(tmp, `mg-${k}.wav`);
    writeWavFloat(wav, L, R);
    const m = measure(wav);
    const name = game ? `minigame-${slug}.mp3` : `minigame-${String(k).padStart(2, "0")}.mp3`;
    const mp3 = path.join(outDir, name);
    const encode = (gain) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", wav, "-af", `volume=${gain.toFixed(2)}dB`,
      "-c:a", "libmp3lame", "-b:a", "128k", "-ar", String(SR), "-ac", "2", mp3]);
    let gain = TARGET - m.I;
    encode(gain);
    let after = measure(mp3);
    if (Math.abs(after.I - TARGET) > 0.15) { gain += TARGET - after.I; encode(gain); after = measure(mp3); }
    const stems = Object.entries(mix.stem).map(([s, e]) => `${s} ${(10 * Math.log10(e / mix.loopN / (pk * pk) + 1e-12) + 20 * Math.log10(0.5)).toFixed(1)}`).join(", ");
    info[k] = { file: name, slug, title, desc, loopStart, loopEnd, samples: L.length, seconds: +(L.length / SR).toFixed(3), lufs: after.I, peak: after.peak };
    const sp = rot || loopStart ? [] : mix.seamParts(), tg = mix.tuneGap();
    if (loopStart) console.log(`   intro ${(loopStart / SR - res.loopAt).toFixed(2)} s, loop ${(loopStart / SR).toFixed(3)}-${(loopEnd / SR).toFixed(3)} s (samples ${loopStart}-${loopEnd}), music before both loop ends differs by ${same.toExponential(1)}`);
    console.log(`${k} ${title}: ${(L.length / SR).toFixed(1)} s, ${after.I} LUFS, peak ${after.peak} dBFS, seam ${seam.toFixed(2)}x mean step, ${(Date.now() - t0) / 1000}s\n   longest tune gap ${tg.gap.toFixed(2)} s at ${tg.at.toFixed(1)} s\n   stems dB: ${stems}${sp.length ? "\n   SEAM: " + sp.join("; ") : ""}`);
  }
  if (game) { fs.rmSync(tmp, { recursive: true, force: true }); return; }
  const infoFile = path.join(outDir, "tracks.json");
  let prev = {};
  try { prev = JSON.parse(fs.readFileSync(infoFile, "utf8")); } catch (err) { /* none yet */ }
  fs.writeFileSync(infoFile, JSON.stringify({ ...prev, ...info }, null, 2));
  fs.rmSync(tmp, { recursive: true, force: true });
}

export { PIECES };
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
