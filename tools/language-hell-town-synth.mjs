// Language Hell: procedural town-music candidates (original compositions).
// Pure Node, no dependencies: renders float WAVs, then ffmpeg makes 128 kbps
// stereo mp3s at the same loudness as the shipped town bed (-22.9 LUFS).
// Every piece is folded at its loop length (notes and reverb that ring past
// the end are added back onto the start), so it loops without a seam.
//
// Shipped: a (Village Morning) is ambience/town.mp3 for English study, d (Paper
// Garden) is ambience/town-ja.mp3 for Japanese; b (tavern) and c (dusk) were the
// other audition candidates. The render is deterministic (seeded).
// a and d are an intro played once, then a body that loops (introLoop): the run
// prints each loop's samples, which go in BED_LOOP in assets/js/language-hell.js.
// To rebuild: render a d, copy town-a.mp3 over town.mp3 and town-d.mp3 over town-ja.mp3.
//
//   node tools/language-hell-town-synth.mjs [outDir] [a|b|c|d ...]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SR = 44100;
const TAU = Math.PI * 2;
const TARGET_LUFS = -22.9;

function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---------- mix bus ----------
class Mix {
  constructor(loopSec, tailSec = 10) {
    this.loopN = Math.round(loopSec * SR);
    this.n = this.loopN + Math.round(tailSec * SR);
    this.dL = new Float32Array(this.n); this.dR = new Float32Array(this.n);
    this.wL = new Float32Array(this.n); this.wR = new Float32Array(this.n);
  }
  add(buf, tSec, gain = 1, pan = 0, send = 0.3) {
    const s0 = Math.round(tSec * SR);
    const a = (pan + 1) * Math.PI / 4;
    const gl = gain * Math.cos(a), gr = gain * Math.sin(a);
    for (let i = 0; i < buf.length; i++) {
      const j = s0 + i;
      if (j < 0) continue;
      if (j >= this.n) break;
      const v = buf[i];
      this.dL[j] += v * gl; this.dR[j] += v * gr;
      this.wL[j] += v * gl * send; this.wR[j] += v * gr * send;
    }
  }
  // a buffer exactly loopN long, already seamless (noise beds)
  addLoopBed(L, R, gain = 1, send = 0) {
    for (let i = 0; i < this.loopN; i++) {
      this.dL[i] += L[i] * gain; this.dR[i] += R[i] * gain;
      this.wL[i] += L[i] * gain * send; this.wR[i] += R[i] * gain * send;
    }
  }
  render({ room = 0.84, damp = 0.25, wet = 0.6 } = {}) {
    const [rL, rR] = freeverb(this.wL, this.wR, room, damp);
    const L = new Float32Array(this.loopN), R = new Float32Array(this.loopN);
    for (let i = 0; i < this.n; i++) {
      const k = i % this.loopN;
      L[k] += this.dL[i] + rL[i] * wet;
      R[k] += this.dR[i] + rR[i] * wet;
    }
    return [L, R];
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
}

// Intro + loop body. fn(false) is the piece ({ mix, rev, loopAt }, rendered circularly), fn(true)
// its intro, played once. The file is the intro, one pass of the piece, then the piece's first
// loopAt seconds again (folded, so its ringing tail is in them); the loop is
// [intro + loopAt, intro + piece + loopAt): it wraps mid-phrase, and the music before both of its
// ends is the same, so the wrap just carries on. loopAt must outlast both tails.
function introLoop(fn) {
  const b = fn(false), body = b.mix.renderBoth(b.rev);
  const ir = fn(true), I = ir.mix.renderBoth(ir.rev).linear;
  const Li = ir.mix.loopN, T = b.mix.loopN, Rn = Math.round(b.loopAt * SR);
  if (b.mix.n - T > Rn || ir.mix.n - Li > Rn) throw new Error("loopAt must outlast the reverb tails");
  const N = Li + T + Rn, L = new Float32Array(N), R = new Float32Array(N);
  for (let i = 0; i < I[0].length; i++) { L[i] += I[0][i]; R[i] += I[1][i]; }
  for (let x = 0; x < T; x++) { L[Li + x] += body.linear[0][x]; R[Li + x] += body.linear[1][x]; }
  for (let x = 0; x < Rn; x++) { L[Li + T + x] += body.fold[0][x]; R[Li + T + x] += body.fold[1][x]; }
  const loopStart = Li + Rn, loopEnd = N;
  let same = 0; // the 2 s before each end of the loop must be the same music
  for (let x = 1; x <= 2 * SR; x++) same = Math.max(same, Math.abs(L[loopStart - x] - L[loopEnd - x]), Math.abs(R[loopStart - x] - R[loopEnd - x]));
  return { L, R, loopStart, loopEnd, same, intro: Li };
}
// A seamless noise bed n samples long. In an intro it is the bed's last mix.loopN samples, faded in,
// so it runs straight on into the piece's bed.
function bedInto(mix, intro, n, r, o, gain, send, fade = 2.5) {
  const [L, R] = noiseBed(n, r, o);
  if (!intro) return mix.addLoopBed(L, R, gain, send);
  const k = mix.loopN, a = L.slice(n - k), b = R.slice(n - k);
  for (let i = 0; i < k; i++) { const e = Math.min(1, i / (fade * SR)); a[i] *= e; b[i] *= e; }
  mix.addLoopBed(a, b, gain, send);
}

function freeverb(inL, inR, room, damp) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const aps = [556, 441, 341, 225];
  const run = (inp, spread) => {
    const n = inp.length, out = new Float32Array(n);
    const cb = combs.map((l) => ({ b: new Float32Array(l + spread), i: 0, f: 0 }));
    const ab = aps.map((l) => ({ b: new Float32Array(l + spread), i: 0 }));
    for (let t = 0; t < n; t++) {
      const x = inp[t] * 0.015;
      let y = 0;
      for (const c of cb) {
        const o = c.b[c.i];
        c.f = o * (1 - damp) + c.f * damp;
        c.b[c.i] = x + c.f * room;
        if (++c.i >= c.b.length) c.i = 0;
        y += o;
      }
      for (const a of ab) {
        const o = a.b[a.i];
        a.b[a.i] = y + o * 0.5;
        if (++a.i >= a.b.length) a.i = 0;
        y = o - y;
      }
      out[t] = y;
    }
    return out;
  };
  return [run(inL, 0), run(inR, 23)];
}

// ---------- instruments ----------
function attackRamp(out, ms) {
  const n = Math.min(out.length, Math.round(ms * SR / 1000));
  for (let i = 0; i < n; i++) out[i] *= i / n;
}
function fadeTail(out, ms) {
  const n = Math.min(out.length, Math.round(ms * SR / 1000));
  for (let i = 0; i < n; i++) out[out.length - 1 - i] *= i / n;
}

// additive plucked string (lute, harp, koto, bass)
function pluck(f, o = {}) {
  const len = o.len ?? 3, decay = o.decay ?? 1.4, bright = o.bright ?? 0.5;
  const pos = o.pos ?? 0.2, hiDamp = o.hiDamp ?? 0.6, inharm = o.inharm ?? 0.00015;
  const nP = o.partials ?? 14;
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (let k = 1; k <= nP; k++) {
    const fk = f * k * Math.sqrt(1 + inharm * k * k);
    if (fk > SR * 0.42) break;
    const amp = (Math.abs(Math.sin(Math.PI * k * pos)) + 0.05) / Math.pow(k, 1.7 - bright);
    const tau = decay / (1 + hiDamp * (k - 1));
    const g = Math.exp(-1 / (tau * SR)), w = TAU * fk / SR;
    const c2 = 2 * g * Math.cos(w), g2 = g * g;
    let y2 = 0, y1 = Math.sin(w) * amp;
    out[0] += 0; out[1 < n ? 1 : 0] += y1;
    for (let i = 2; i < n; i++) {
      const y = c2 * y1 - g2 * y2;
      out[i] += y; y2 = y1; y1 = y;
      if ((i & 1023) === 0 && Math.abs(y1) < 1e-6 && Math.abs(y2) < 1e-6) break;
    }
  }
  if (o.click) { // short noise tick for the plectrum/finger
    const r = o.rng || Math.random; let lp = 0;
    const cn = Math.round(0.006 * SR);
    for (let i = 0; i < cn && i < n; i++) {
      lp += ((r() * 2 - 1) - lp) * 0.5;
      out[i] += lp * o.click * (1 - i / cn);
    }
  }
  attackRamp(out, 1.5); fadeTail(out, 30);
  return out;
}

// breathy wind voice (recorder, flute, shakuhachi, whistle)
function wind(f, dur, o = {}) {
  const harm = o.harm ?? [1, 0.22, 0.07, 0.03];
  const att = o.attack ?? 0.07, rel = o.release ?? 0.18;
  const vibR = o.vibRate ?? 5, vibD = o.vibDepth ?? 0.005, vibDel = o.vibDelay ?? 0.35;
  const breath = o.breath ?? 0.06, slide = o.slide ?? 0, slideT = o.slideTime ?? 0.15;
  const r = o.rng || Math.random;
  const n = Math.round((dur + rel) * SR), out = new Float32Array(n);
  let ph = 0, vph = r() * TAU;
  // two-pole resonator on noise, tuned to the note
  const bq = (fc, q) => {
    const w = TAU * fc / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al;
    return { b0: al / a0, b2: -al / a0, a1: -2 * Math.cos(w) / a0, a2: (1 - al) / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
  };
  const step = (s, x) => {
    const y = s.b0 * x + s.b2 * s.x2 - s.a1 * s.y1 - s.a2 * s.y2;
    s.x2 = s.x1; s.x1 = x; s.y2 = s.y1; s.y1 = y; return y;
  };
  const r1 = bq(f, 6), r2 = bq(f * 2, 5), hiss = bq(Math.min(f * 5, 9000), 0.8);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env;
    if (t < att) env = Math.sin((t / att) * Math.PI / 2);
    else if (t < dur) env = 1 - 0.08 * Math.min(1, (t - att) / Math.max(0.01, dur - att));
    else env = 0.92 * Math.cos(Math.min(1, (t - dur) / rel) * Math.PI / 2);
    const vibAmt = t < vibDel ? 0 : Math.min(1, (t - vibDel) / 0.4) * vibD;
    vph += TAU * vibR / SR;
    let semi = 0;
    if (slide && t < slideT) semi = slide * (1 - t / slideT) * (1 - t / slideT);
    const fi = f * Math.pow(2, semi / 12) * (1 + vibAmt * Math.sin(vph));
    ph += TAU * fi / SR;
    let v = 0;
    for (let k = 0; k < harm.length; k++) v += harm[k] * Math.sin(ph * (k + 1));
    const nz = r() * 2 - 1;
    const b = step(r1, nz) * 1.0 + step(r2, nz) * 0.5 + step(hiss, nz) * 0.15;
    const chiff = t < att * 1.6 ? (1 - t / (att * 1.6)) * 2.5 : 1;
    out[i] = env * (v + b * breath * chiff * 6);
  }
  return out;
}

// bowed string (fiddle): bright additive with vibrato and bow-noise
function bowed(f, dur, o = {}) {
  const att = o.attack ?? 0.05, rel = o.release ?? 0.12, r = o.rng || Math.random;
  const n = Math.round((dur + rel) * SR), out = new Float32Array(n);
  const H = [];
  for (let k = 1; k <= 18 && f * k < 9000; k++) {
    // body resonances around 500 Hz and 2.8 kHz
    const fk = f * k;
    const body = 1 + 0.9 * Math.exp(-Math.pow((fk - 520) / 260, 2)) + 0.7 * Math.exp(-Math.pow((fk - 2800) / 900, 2));
    H.push(body / Math.pow(k, 1.15));
  }
  let ph = 0, vph = r() * TAU, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env;
    if (t < att) env = t / att;
    else if (t < dur) env = 1 - 0.15 * Math.sin(Math.min(1, (t - att) / Math.max(0.02, dur - att)) * Math.PI);
    else env = 0.9 * (1 - Math.min(1, (t - dur) / rel));
    const vib = t < 0.18 ? 0 : Math.min(1, (t - 0.18) / 0.25) * 0.0055;
    vph += TAU * 5.6 / SR;
    ph += TAU * f * (1 + vib * Math.sin(vph)) / SR;
    let v = 0;
    for (let k = 0; k < H.length; k++) v += H[k] * Math.sin(ph * (k + 1));
    lp += ((r() * 2 - 1) - lp) * 0.3;
    out[i] = env * (v * 0.5 + lp * 0.05);
  }
  return out;
}

// sustained pad: detuned additive voices with slow swell
function pad(notes, dur, o = {}) {
  const att = o.attack ?? 1.8, rel = o.release ?? 2.5, nh = o.harmonics ?? 6;
  const tilt = o.tilt ?? 1.5, r = o.rng || Math.random, odd = o.oddBoost ?? 0;
  const n = Math.round((dur + rel) * SR), out = new Float32Array(n);
  const detunes = o.detunes ?? [-0.004, 0, 0.0045];
  const osc = [];
  for (const m of notes) for (const d of detunes) {
    const f = mtof(m) * (1 + d);
    for (let k = 1; k <= nh; k++) {
      if (f * k > 8000) break;
      osc.push({ w: TAU * f * k / SR, a: (1 + (k % 2 ? odd : 0)) / Math.pow(k, tilt), p: r() * TAU });
    }
  }
  const norm = 1 / (notes.length * detunes.length);
  for (const s of osc) {
    const a = s.a * norm;
    let p = s.p;
    for (let i = 0; i < n; i++) { out[i] += a * Math.sin(p); p += s.w; }
  }
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env;
    if (t < att) env = 0.5 - 0.5 * Math.cos(Math.PI * t / att);
    else if (t < dur) env = 1;
    else env = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (t - dur) / rel));
    out[i] *= env;
  }
  return out;
}

// FM bell
function bell(f, o = {}) {
  const len = o.len ?? 5, decay = o.decay ?? 2.2, ratio = o.ratio ?? 3.5, index = o.index ?? 2.2;
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const I = index * Math.exp(-t / (decay * 0.35));
    out[i] = Math.exp(-t / decay) * Math.sin(TAU * f * t + I * Math.sin(TAU * f * ratio * t));
  }
  attackRamp(out, 2); fadeTail(out, 50);
  return out;
}

// singing bowl / temple bell: inharmonic partials, slow beating
function bowl(f, o = {}) {
  const len = o.len ?? 12;
  const parts = [[1, 1, 9], [2.71, 0.5, 6], [5.15, 0.25, 3.5], [8.43, 0.12, 2]];
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (const [ratio, a, d] of parts) for (const beat of [-0.35, 0.35]) {
    const w = TAU * (f * ratio + beat) / SR;
    for (let i = 0; i < n; i++) out[i] += 0.5 * a * Math.exp(-i / (d * SR)) * Math.sin(w * i);
  }
  attackRamp(out, 4); fadeTail(out, 200);
  return out;
}

// frame drum / low boom
function drum(o = {}) {
  const f0 = o.f0 ?? 95, f1 = o.f1 ?? 58, decay = o.decay ?? 0.28, nz = o.noise ?? 0.25;
  const r = o.rng || Math.random, len = decay * 5;
  const n = Math.round(len * SR), out = new Float32Array(n);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = f1 + (f0 - f1) * Math.exp(-t / 0.04);
    ph += TAU * f / SR;
    lp += ((r() * 2 - 1) - lp) * (o.noiseLp ?? 0.25);
    out[i] = Math.exp(-t / decay) * Math.sin(ph) + nz * lp * Math.exp(-t / 0.025);
  }
  attackRamp(out, 0.8); fadeTail(out, 20);
  return out;
}

// wood knock (bamboo, hollow)
function knock(o = {}) {
  const n = Math.round(0.5 * SR), out = new Float32Array(n);
  for (const [f, a, d] of [[420, 1, 0.09], [1130, 0.45, 0.04], [2290, 0.15, 0.02]]) {
    for (let i = 0; i < n; i++) out[i] += a * Math.exp(-i / (d * SR)) * Math.sin(TAU * f * i / SR);
  }
  attackRamp(out, 0.5);
  return out;
}

function chirp(r, o = {}) { // small songbird
  const notes = 2 + Math.floor(r() * 4), out = [];
  const base = (o.base ?? 2600) + r() * 1200;
  let total = 0;
  const segs = [];
  for (let k = 0; k < notes; k++) {
    const d = 0.04 + r() * 0.07, f0 = base * (0.9 + r() * 0.5), f1 = f0 * (0.8 + r() * 0.6);
    segs.push([d, f0, f1]); total += d + 0.03 + r() * 0.05;
  }
  const buf = new Float32Array(Math.round((total + 0.1) * SR));
  let t0 = 0;
  for (const [d, f0, f1] of segs) {
    const s0 = Math.round(t0 * SR), n = Math.round(d * SR);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const x = i / n, f = f0 + (f1 - f0) * x;
      ph += TAU * f / SR;
      buf[s0 + i] += Math.sin(Math.PI * x) * Math.sin(ph + 0.3 * Math.sin(TAU * 38 * i / SR));
    }
    t0 += d + 0.03 + r() * 0.05;
  }
  return buf;
}

function cricket(r) { // three quick pulses
  const pulses = 3 + Math.floor(r() * 2), f = 4300 + r() * 500;
  const buf = new Float32Array(Math.round(0.03 * pulses * SR + 0.05 * SR));
  for (let p = 0; p < pulses; p++) {
    const s0 = Math.round(p * 0.03 * SR), n = Math.round(0.016 * SR);
    for (let i = 0; i < n; i++) buf[s0 + i] += Math.sin(Math.PI * i / n) * Math.sin(TAU * f * i / SR);
  }
  return buf;
}

// circular noise bed: filtered twice around the loop so the ends meet
function noiseBed(loopN, r, o = {}) {
  const lpA = o.lp ?? 0.02, hpA = o.hp ?? 0.002, cycles = o.cycles ?? 3, depth = o.depth ?? 0.6;
  const mk = () => {
    const raw = new Float32Array(loopN);
    for (let i = 0; i < loopN; i++) raw[i] = r() * 2 - 1;
    const out = new Float32Array(loopN);
    let lp = 0, lp2 = 0, hp = 0;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < loopN; i++) {
      lp += (raw[i] - lp) * lpA; lp2 += (lp - lp2) * lpA;
      hp += (lp2 - hp) * hpA;
      if (pass) out[i] = lp2 - hp;
    }
    return out;
  };
  const L = mk(), R = mk();
  let pk = 0;
  for (let i = 0; i < loopN; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const ph = r() * TAU;
  for (let i = 0; i < loopN; i++) {
    const x = i / loopN;
    const m = 1 - depth * (0.5 + 0.5 * Math.sin(TAU * cycles * x + ph)) * (0.7 + 0.3 * Math.sin(TAU * (cycles * 2 + 1) * x));
    L[i] = L[i] / pk * m; R[i] = R[i] / pk * m;
  }
  return [L, R];
}

// ---------- notation ----------
// "5:1.5 6:.5 | 8,:2 r:1"  degree:duration, "," lowers / "'" raises an octave
function mel(str, scale, root, unit) {
  const out = [];
  let t = 0;
  for (const tok of str.split(/\s+/)) {
    if (!tok || tok === "|") continue;
    const [d, durS] = tok.split(":");
    const dur = parseFloat(durS) * unit;
    if (d !== "r") {
      const down = (d.match(/,/g) || []).length, up = (d.match(/'/g) || []).length;
      const n = parseInt(d, 10) - 1, L = scale.length;
      const oct = Math.floor(n / L), idx = ((n % L) + L) % L;
      out.push({ t, dur, m: root + 12 * (oct + up - down) + scale[idx] });
    }
    t += dur;
  }
  return { notes: out, len: t };
}

const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const YO = [0, 2, 5, 7, 9];

// ---------- A: calm medieval village ----------
function pieceA(intro = false) {
  const r = makeRng(1101);
  const beat = 60 / 76, bar = beat * 4, bars = 32;
  const prog = [
    [50, 57, 62, 65], [48, 55, 60, 64], [43, 55, 59, 62], [50, 57, 62, 65],
    [41, 53, 57, 60], [48, 55, 60, 64], [45, 52, 57, 60], [50, 57, 62, 65],
  ];
  const arp = [0, 1, 2, 3, 2, 1, 2, 3];
  const rev = { room: 0.8, damp: 0.35, wet: 0.5 };
  const bed = (mix) => bedInto(mix, intro, Math.round(bar * bars * SR), makeRng(1102), { lp: 0.05, cycles: 2, depth: 0.5 }, 0.006, 0.2);
  if (intro) { // two bars of lute on D minor and A minor, the drone coming in, a bird, and the recorder's pickup
    const mix = new Mix(bar * 2);
    [prog[0], prog[6]].forEach((ch, b) => {
      for (let e = 0; e < 8; e++) {
        const vel = (e === 0 ? 1 : e === 4 ? 0.8 : 0.55) * (0.85 + r() * 0.2) * (b === 0 && e < 4 ? 0.75 : 1);
        mix.add(pluck(mtof(ch[arp[e]]), { decay: 1.3, bright: 0.45, pos: 0.17, click: 0.15, rng: r }), b * bar + e * beat / 2, 0.16 * vel, -0.25 + (e % 2) * 0.12, 0.25);
      }
    });
    mix.add(pad([38, 45], bar * 2 + 1, { attack: 2.5, release: 2.5, harmonics: 5, rng: r }), 0, 0.06, 0, 0.5);
    mix.add(chirp(r), bar * 0.8, 0.016, 0.5, 0.5);
    for (const n of mel("5,:.5 7,:.5", DORIAN, 74, beat).notes) mix.add(
      wind(mtof(n.m), n.dur * 0.92, { breath: 0.05, harm: [1, 0.12, 0.05, 0.02], vibDepth: 0.004, rng: r }), 2 * bar - beat + n.t, 0.085, 0.2, 0.4);
    bed(mix);
    return { mix, rev };
  }
  const mix = new Mix(bar * bars);
  for (let b = 0; b < bars; b++) {
    const ch = prog[Math.floor(b / 2) % 8];
    for (let e = 0; e < 8; e++) {
      if (b >= 16 && b < 24 && e % 2 === 1 && r() < 0.5) continue; // thinner middle
      const m = ch[arp[e]] + (e === 0 ? 0 : 0);
      const t = b * bar + e * beat / 2 + (r() - 0.5) * 0.012;
      const vel = (e === 0 ? 1 : e === 4 ? 0.8 : 0.55) * (0.85 + r() * 0.2);
      mix.add(pluck(mtof(m), { decay: 1.3, bright: 0.45, pos: 0.17, click: 0.15, rng: r }), t, 0.16 * vel, -0.25 + (e % 2) * 0.12, 0.25);
    }
  }
  // drone D2 + A2, one swell per 8 bars
  for (let b = 0; b < bars; b += 8) mix.add(pad([38, 45], bar * 8 - 1.5, { attack: 3, release: 3, harmonics: 5, rng: r }), b * bar, 0.07, 0, 0.5);
  // soft string chords in the second pass
  for (let b = 16; b < 32; b += 2) {
    const ch = prog[Math.floor(b / 2) % 8].slice(1).map((m) => m + 12);
    mix.add(pad(ch, bar * 2 - 0.6, { attack: 1.4, release: 1.6, harmonics: 7, tilt: 1.6, rng: r }), b * bar, 0.05, 0.1, 0.6);
  }
  const tune =
    "1:1 3:1 5:2 | 6:1 5:1 4:1 3:1 | 2:1.5 3:.5 4:2 | 3:1 2:1 7,:2 | " +
    "2:2 4:1 6:1 | 5:3 r:1 | 4:1 3:1 2:1 3:1 | 1:3 r:1 | " +
    "3:1 5:1 8:2 | 7:1 8:1 9:2 | 8:1.5 7:.5 5:2 | 4:1 5:1 3:2 | " +
    "3:1 2:1 1:1 2:1 | 5:3 r:1 | 4:1 3:.5 2:.5 3:1 2:1 | 1:4";
  const { notes } = mel(tune, DORIAN, 74, beat);
  const rec = (n, off, g) => mix.add(
    wind(mtof(n.m), n.dur * 0.92, { breath: 0.05, harm: [1, 0.12, 0.05, 0.02], vibDepth: 0.004, rng: r }),
    off + n.t + (r() - 0.5) * 0.01, g, 0.2, 0.4);
  for (const n of notes) rec(n, 0, 0.09);
  // the second time, the last bar runs on into the tune's first note instead of holding it
  for (const n of notes) if (n.t >= 8 * bar - 0.001 && n.t < 15 * bar - 0.001) rec(n, 16 * bar, 0.085);
  for (const n of mel("1:2 2:1 7,:1", DORIAN, 74, beat).notes) rec(n, 31 * bar, 0.085);
  // harp counter-line (bars 17-24): quarter notes from the chord, high
  for (let b = 16; b < 24; b++) {
    const ch = prog[Math.floor(b / 2) % 8];
    for (let q = 0; q < 4; q += (r() < 0.3 ? 2 : 1)) {
      const m = ch[1 + Math.floor(r() * 3)] + 24;
      mix.add(pluck(mtof(m), { decay: 2.4, bright: 0.25, pos: 0.5, partials: 6, rng: r }), b * bar + q * beat, 0.07, 0.35, 0.6);
    }
  }
  // birds
  for (let k = 0; k < 14; k++) {
    const t = r() * (bar * bars - 2);
    mix.add(chirp(r), t, 0.012 + r() * 0.012, r() * 1.6 - 0.8, 0.5);
  }
  bed(mix);
  return { mix, rev, loopAt: 4.5 * bar }; // the loop wraps in the tune's second phrase
}

// ---------- B: warm tavern folk ----------
function pieceB() {
  const r = makeRng(2202);
  const eighth = 60 / 180, bar = eighth * 6;
  const A = ["G", "C", "G", "D", "G", "C", "D", "G"], B = ["Em", "C", "G", "D", "Em", "C", "D", "D"];
  const I = ["G", "C", "G", "D", "G", "C", "D", "D"];
  const form = [...A, ...A, ...B, ...B, ...I];
  const bars = form.length;
  const mix = new Mix(bar * bars);
  const CH = { G: [43, 55, 59, 62, 67], C: [48, 55, 60, 64, 67], D: [50, 57, 62, 66, 69], Em: [40, 52, 59, 64, 67] };
  for (let b = 0; b < bars; b++) {
    const ch = CH[form[b]], t0 = b * bar;
    // strums: strong on 1 and 4, light on 3 and 6
    for (const [e, strong] of [[0, 1], [2, 0], [3, 1], [5, 0]]) {
      const notes = strong ? ch.slice(1) : ch.slice(3);
      const down = e === 0 || e === 3;
      const ord = down ? notes : [...notes].reverse();
      ord.forEach((m, k) => {
        mix.add(pluck(mtof(m), { decay: strong ? 0.9 : 0.5, bright: 0.55, pos: 0.15, click: 0.2, len: 2, rng: r }),
          t0 + e * eighth + k * 0.013 + (r() - 0.5) * 0.01, (strong ? 0.07 : 0.045) * (0.85 + r() * 0.3), -0.35, 0.25);
      });
    }
    // bass: root then fifth
    mix.add(pluck(mtof(ch[0] - 12 < 36 ? ch[0] : ch[0] - 12), { decay: 1.1, bright: 0.2, partials: 8, len: 2.5, rng: r }), t0, 0.2, 0, 0.15);
    mix.add(pluck(mtof((ch[0] - 12 < 36 ? ch[0] : ch[0] - 12) + 7), { decay: 0.9, bright: 0.2, partials: 8, len: 2, rng: r }), t0 + 3 * eighth, 0.15, 0, 0.15);
    // frame drum
    mix.add(drum({ rng: r }), t0, 0.22, 0.1, 0.2);
    mix.add(drum({ f0: 110, f1: 70, decay: 0.2, rng: r }), t0 + 3 * eighth, 0.13, 0.1, 0.2);
    for (const e of [2, 5]) mix.add(drum({ f0: 260, f1: 210, decay: 0.05, noise: 0.8, noiseLp: 0.6, rng: r }), t0 + e * eighth, 0.05, 0.25, 0.2);
  }
  const tuneA =
    "5:2 3:1 1:2 3:1 | 4:2 6:1 8:2 6:1 | 5:1 4:1 3:1 2:2 3:1 | 2:3 5,:3 | " +
    "5:2 3:1 5:2 8:1 | 8:2 7:1 6:2 4:1 | 5:1 6:1 5:1 4:1 3:1 2:1 | 1:3 5,:1 6,:1 7,:1";
  const tuneB =
    "6:2 7:1 8:2 7:1 | 6:2 5:1 4:3 | 3:1 4:1 5:1 8:2 5:1 | 6:3 5:3 | " +
    "9:2 8:1 7:2 6:1 | 8:2 6:1 4:2 3:1 | 2:1 3:1 4:1 5:1 6:1 7:1 | 9:2 7:1 5:3";
  const tuneI = "5:6 | 6:6 | 5:3 3:3 | 2:6 | 3:6 | 4:3 6:3 | 5:6 | 2:3 7,:3";
  const fid = (src, off, g) => {
    for (const n of mel(src, MAJOR, 67, eighth).notes)
      mix.add(bowed(mtof(n.m), n.dur * 0.9, { rng: r }), off + n.t + (r() - 0.5) * 0.008, g * (0.9 + r() * 0.15), 0.3, 0.35);
  };
  const whistle = (src, off, g, oct = 12) => {
    for (const n of mel(src, MAJOR, 67 + oct, eighth).notes)
      mix.add(wind(mtof(n.m), n.dur * 0.85, { breath: 0.035, harm: [1, 0.08, 0.04], vibDepth: 0.0035, attack: 0.03, rng: r }),
        off + n.t, g, -0.1, 0.4);
  };
  fid(tuneA, 0, 0.05);
  fid(tuneA, 8 * bar, 0.045); whistle(tuneA, 8 * bar, 0.07);
  fid(tuneB, 16 * bar, 0.05);
  fid(tuneB, 24 * bar, 0.045); whistle(tuneB, 24 * bar, 0.06);
  whistle(tuneI, 32 * bar, 0.08, 0);
  // fire crackle bed: sparse filtered pops
  for (let k = 0; k < Math.round(bars * bar * 3); k++) {
    const t = r() * (bars * bar - 0.2);
    const n = Math.round((0.002 + r() * 0.01) * SR), buf = new Float32Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) { lp += ((r() * 2 - 1) - lp) * 0.6; buf[i] = lp * (1 - i / n); }
    mix.add(buf, t, 0.02 + r() * 0.04, r() * 1.2 - 0.6, 0.3);
  }
  const [hL, hR] = noiseBed(mix.loopN, r, { lp: 0.03, cycles: 5, depth: 0.4 });
  mix.addLoopBed(hL, hR, 0.007, 0.1);
  return mix.render({ room: 0.72, damp: 0.45, wet: 0.45 });
}

// ---------- C: mysterious dusk ----------
function pieceC() {
  const r = makeRng(3303);
  const beat = 60 / 56, bar = beat * 4, bars = 24;
  const mix = new Mix(bar * bars, 12);
  const chords = [
    [45, 57, 60, 64, 71], [45, 58, 62, 65], [45, 57, 62, 65, 69],
    [45, 57, 60, 65, 69], [45, 55, 58, 62, 67], [40, 52, 57, 59, 64],
  ];
  chords.forEach((ch, i) => {
    mix.add(pad(ch, bar * 4 - 1, { attack: 3, release: 4, harmonics: 5, tilt: 1.9, detunes: [-0.006, 0, 0.005], rng: r }), i * 4 * bar, 0.1, 0, 0.6);
    mix.add(pad([ch[0] - 12], bar * 4 - 1, { attack: 2.5, release: 3.5, harmonics: 3, tilt: 2.2, rng: r }), i * 4 * bar, 0.09, 0, 0.3);
  });
  // bell motif + sparse chord bells
  const motif = [[0, 76], [1, 77], [2, 76], [3, 72], [5, 71], [6, 69]];
  for (const startBar of [0, 12]) for (const [q, m] of motif)
    mix.add(bell(mtof(m), { decay: 2.6, index: 1.8 }), startBar * bar + q * beat, 0.05, -0.3 + q * 0.1, 0.7);
  for (let b = 0; b < bars; b++) {
    if (b === 0 || b === 1 || b === 12 || b === 13) continue;
    if (r() < 0.55) {
      const ch = chords[Math.floor(b / 4)];
      const m = ch[1 + Math.floor(r() * (ch.length - 1))] + 12 * (1 + Math.floor(r() * 2));
      mix.add(bell(mtof(m), { decay: 3, index: 1.2 + r(), ratio: 3.5 }), b * bar + Math.floor(r() * 4) * beat, 0.03, r() * 1.4 - 0.7, 0.8);
    }
  }
  // alto flute line, bars 9-24
  const tune =
    "4:3 5:1 | 6:4 | 5:2 4:1 3:1 | 4:4 | 3:2 1:2 | 2:4 | 1:6 r:2 | " +
    "7,:3 1:1 | 2:2 4:2 | 3:4 | r:4 | 1:2 7,:2 | 5,:4 | 6,:2 5,:2 | 5,:4";
  for (const n of mel(tune, PHRYGIAN, 69, beat).notes)
    mix.add(wind(mtof(n.m), n.dur * 0.95, { breath: 0.1, harm: [1, 0.15, 0.04], attack: 0.25, release: 0.5, vibRate: 4.6, vibDepth: 0.004, vibDelay: 0.6, rng: r }),
      8 * bar + n.t, 0.07, 0.15, 0.6);
  // distant low boom every 4 bars
  for (let b = 2; b < bars; b += 4) mix.add(drum({ f0: 70, f1: 42, decay: 0.7, noise: 0.1, rng: r }), b * bar, 0.16, 0, 0.6);
  // crickets
  let t = 0.5;
  while (t < bar * bars - 1) {
    mix.add(cricket(r), t, 0.006, 0.6, 0.2);
    if (r() < 0.6) mix.add(cricket(r), t + 0.37, 0.004, -0.5, 0.2);
    t += 0.7 + r() * 0.9;
  }
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.015, cycles: 4, depth: 0.75 });
  mix.addLoopBed(wL, wR, 0.03, 0.3);
  return mix.render({ room: 0.88, damp: 0.3, wet: 0.75 });
}

// ---------- D: gentle Japanese garden ----------
function pieceD(intro = false) {
  const r = makeRng(4404);
  const beat = 60 / 66, bar = beat * 4, bars = 28, eighth = beat / 2;
  const rev = { room: 0.86, damp: 0.3, wet: 0.65 };
  const mix = new Mix(bar * (intro ? 2 : bars), 12);
  const koto = (m, t, g, pan = -0.3) => mix.add(
    pluck(mtof(m), { decay: 1.5, bright: 0.75, pos: 0.11, hiDamp: 0.9, inharm: 0.0004, click: 0.35, len: 3.5, rng: r }),
    t + (r() - 0.5) * 0.01, g, pan, 0.35);
  const deg = (d, root) => root + 12 * Math.floor((d - 1) / 5) + YO[((d - 1) % 5 + 5) % 5];
  // sho-like reed clusters, breathing every 4 bars
  if (intro) { // a temple bowl, the sho breathing in, the low koto, then one bar of the koto pattern
    const deg0 = (d, root) => root + 12 * Math.floor((d - 1) / 5) + YO[((d - 1) % 5 + 5) % 5];
    mix.add(bowl(mtof(50)), 0.05, 0.07, 0.1, 0.5);
    mix.add(pad([62, 64, 69, 71], bar * 2 + 0.6, { attack: 2.6, release: 2.4, harmonics: 8, tilt: 1.1, oddBoost: 0.6, detunes: [-0.002, 0.002], rng: r }), 0, 0.03, 0, 0.5);
    koto(deg0(1, 38), 0.05, 0.12, -0.45);
    koto(deg0(5, 38), 2 * beat, 0.08, -0.45);
    [[0, 1], [4, 0.6], [2, 0.75], [4, 0.6], [5, 0.85], [4, 0.6], [2, 0.7]].forEach(([o, v], e) => koto(deg0(1 + o, 50), bar + e * eighth, 0.1 * v));
    bedInto(mix, true, Math.round(bar * bars * SR), makeRng(4405), { lp: 0.03, cycles: 3, depth: 0.6 }, 0.006, 0.2);
    return { mix, rev };
  }
  const clusters = [[62, 64, 69, 71], [62, 64, 69, 71], [57, 62, 64, 69], [62, 64, 69, 71], [62, 67, 69, 74], [57, 62, 64, 69], [62, 64, 69, 71]];
  clusters.forEach((cl, i) => mix.add(pad(cl, bar * 4 - 1.2, { attack: 2.4, release: 2.4, harmonics: 8, tilt: 1.1, oddBoost: 0.6, detunes: [-0.002, 0.002], rng: r }), i * 4 * bar, 0.035, 0, 0.5));
  mix.add(pad([38], bar * bars - 3, { attack: 3, release: 3, harmonics: 4, tilt: 2, rng: r }), 0, 0.05, 0, 0.3);
  // koto patterns (intro bars 0-3, A 4-11, A' 20-27)
  const pat = [[0, 1], [4, 0.6], [2, 0.75], [4, 0.6], [5, 0.85], [4, 0.6], [2, 0.7], [null, 0]];
  const centers = [1, 1, 3, 1, 1, 3, 2, 1, 4, 3, 2, 1];
  const playPattern = (b, c) => pat.forEach(([o, v], e) => {
    if (o === null) return;
    if (e % 2 === 1 && r() < 0.35) return;
    koto(deg(c + o, 50), b * bar + e * eighth, 0.11 * v);
  });
  for (let b = 0; b < 4; b++) playPattern(b, centers[b]);
  for (let b = 4; b < 12; b++) playPattern(b, centers[b]);
  for (let b = 20; b < 28; b++) playPattern(b, centers[b - 16]);
  const sweep = (t) => { for (let k = 0; k < 6; k++) koto(deg(1 + k, 62), t + k * 0.045, 0.06 + k * 0.008, -0.4 + k * 0.1); };
  sweep(0); sweep(12 * bar - 6 * 0.045 - 0.05);
  // B section (bars 12-19): koto melody over low koto bass
  const kotoTune =
    "6:1 5:1 4:2 3:2 4:2 | 5:2 6:2 4:4 | 3:1 4:1 5:2 4:2 2:2 | 1:4 2:2 3:2 | " +
    "4:2 6:2 7:4 | 6:1 7:1 6:2 5:4 | 4:2 3:2 2:2 3:2 | 4:8";
  for (const n of mel(kotoTune, YO, 62, eighth).notes) koto(n.m, 12 * bar + n.t, 0.12, -0.15);
  [1, 4, 3, 1, 4, 3, 2, 4].forEach((d, k) => koto(deg(d, 38), (12 + k) * bar, 0.12, -0.45));
  // shakuhachi
  const shak = (src, off) => {
    for (const n of mel(src, YO, 62, beat).notes) {
      const long = n.dur > beat * 1.5;
      mix.add(wind(mtof(n.m), n.dur * 0.93, {
        breath: 0.14, harm: [1, 0.3, 0.1, 0.05, 0.02], attack: long ? 0.18 : 0.08, release: 0.35,
        vibRate: 4.3, vibDepth: long ? 0.009 : 0.003, vibDelay: long ? 0.7 : 0.4,
        slide: long && r() < 0.6 ? -1 : 0, slideTime: 0.22, rng: r,
      }), off + n.t, 0.075, 0.25, 0.55);
    }
  };
  shak("6:3 7:1 | 6:2 5:2 | 4:6 r:2 | 5:2 6:2 | 7:3 8:1 | 7:2 5:2 | 6:4", 4 * bar);
  shak("4:2 5:2 | 6:4 | 8:3 7:1 | 6:2 4:2 | 5:4 | 4:2 3:2 | 2:2 3:2 | 1:2 3:2", 20 * bar);
  // a soft line over the koto's opening bars, so the shakuhachi runs on from the end into bar 1
  shak("5:4 | 6:2 5:2 | 4:4 | 3:2 5:2", 0);
  // temple bowl at the B section, bamboo knock near the end
  mix.add(bowl(mtof(50)), 12 * bar, 0.07, 0.1, 0.5);
  mix.add(bowl(mtof(57)), 0, 0.045, -0.1, 0.5);
  mix.add(knock(), 26 * bar + 2 * beat, 0.08, 0.5, 0.5);
  bedInto(mix, false, mix.loopN, makeRng(4405), { lp: 0.03, cycles: 3, depth: 0.6 }, 0.006, 0.2);
  return { mix, rev, loopAt: 5.5 * bar }; // the loop wraps in the shakuhachi's first phrase
}

// ---------- output ----------
function writeWavFloat(file, L, R) {
  const n = L.length, data = Buffer.alloc(n * 8);
  for (let i = 0; i < n; i++) { data.writeFloatLE(L[i], i * 8); data.writeFloatLE(R[i], i * 8 + 4); }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

function measure(file) {
  const p = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
  const I = p.stderr.match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0];
  const pk = (p.stderr.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop();
  return { I: parseFloat(I), peak: pk ? parseFloat(pk.match(/-?[\d.]+/)[0]) : null };
}

const PIECES = { a: pieceA, b: pieceB, c: pieceC, d: pieceD };
function main() {
const outDir = process.argv[2] || "assets/audio/language-hell/ambience/town-audition";
const which = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(PIECES);
fs.mkdirSync(outDir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lh-town-"));
for (const k of which) {
  const t0 = Date.now();
  const res = PIECES[k]();
  let L, R, lp = null;
  if (Array.isArray(res)) [L, R] = res;
  else { lp = introLoop(PIECES[k]); ({ L, R } = lp); }
  let pk = 0;
  for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = 0; i < L.length; i++) { L[i] *= 0.5 / pk; R[i] *= 0.5 / pk; }
  const wav = path.join(tmp, `town-${k}.wav`);
  writeWavFloat(wav, L, R);
  const m = measure(wav);
  const mp3 = path.join(outDir, `town-${k}.mp3`);
  const encode = (gain) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", wav, "-af", `volume=${gain.toFixed(2)}dB`,
    "-c:a", "libmp3lame", "-b:a", "128k", "-ar", String(SR), "-ac", "2", mp3]);
  let gain = TARGET_LUFS - m.I;
  encode(gain);
  let after = measure(mp3);
  if (Math.abs(after.I - TARGET_LUFS) > 0.15) { // the encoder shifts loudness a little
    gain += TARGET_LUFS - after.I;
    encode(gain);
    after = measure(mp3);
  }
  console.log(`town-${k}: ${(L.length / SR).toFixed(1)} s, ${after.I} LUFS, peak ${after.peak} dBFS, ${(Date.now() - t0) / 1000}s`);
  if (lp) console.log(`   intro ${(lp.intro / SR).toFixed(2)} s, loop samples ${lp.loopStart}-${lp.loopEnd} (${(lp.loopStart / SR).toFixed(2)}-${(lp.loopEnd / SR).toFixed(2)} s), music before both loop ends differs by ${(lp.same * 0.5 / pk).toExponential(1)}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
}

// shared with tools/language-hell-cathedral-synth.mjs
export {
  SR, TAU, makeRng, mtof, Mix, freeverb, attackRamp, fadeTail, pluck, wind, bowed, pad, bell, bowl,
  drum, knock, noiseBed, mel, writeWavFloat, measure, introLoop, bedInto,
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
