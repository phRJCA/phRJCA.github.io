// Language Hell: procedural cathedral-music candidates (original compositions)
// for dungeon floors 1-4. Reuses the instruments, mix bus and seamless loop
// folding of tools/language-hell-town-synth.mjs and adds choir, pipe organ,
// church bell, water drip, celesta and dark low strings. Renders float WAVs,
// then ffmpeg makes 128 kbps stereo mp3s at the loudness of the shipped
// cathedral bed (-28.7 LUFS). Deterministic (seeded).
//
// Shipped: e (Hollow Nave) is ambience/cathedral.mp3 (picked by the user over
// the old static-heavy bed); a-d and f-i were the other audition candidates.
// To rebuild it: render e and copy cathedral-e.mp3 over ambience/cathedral.mp3.
// e is an intro played once (a far door shutting, the room coming up), then a body
// that loops (introLoop); the run prints its loop samples, which go in BED_LOOP in
// assets/js/language-hell.js.
//
//   node tools/language-hell-cathedral-synth.mjs [outDir] [a|b|c|d ...]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import {
  SR, TAU, makeRng, mtof, Mix, attackRamp, fadeTail, pluck, bowed, pad, bell, wind, drum, noiseBed, mel,
  writeWavFloat, measure, introLoop, bedInto,
} from "./language-hell-town-synth.mjs";

const TARGET_LUFS = -28.7;
// E is mostly silence between sounds: matched to -28.7 its events would be far
// louder than in the current bed, so it sits lower (its loudest moments still land near the current bed's).
const TARGET_FOR = { e: -35 };

// ---------- helpers ----------
function lowpass(buf, a) { // one-pole, a = 0..1 (smaller = darker)
  let y = 0;
  for (let i = 0; i < buf.length; i++) { y += (buf[i] - y) * a; buf[i] = y; }
  return buf;
}
function envelope(out, att, dur, rel, curve = "cos") {
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    let e;
    if (t < att) e = curve === "lin" ? t / att : 0.5 - 0.5 * Math.cos(Math.PI * t / att);
    else if (t < dur) e = 1;
    else e = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (t - dur) / rel));
    out[i] *= e;
  }
  return out;
}

// ---------- new instruments ----------
// choir: several detuned singers per note, glottal-ish harmonic series shaped
// by vowel formants, slow independent vibrato and pitch drift
const VOWELS = {
  ah: [[730, 1, 90], [1090, 0.5, 110], [2440, 0.18, 170]],
  oo: [[300, 1, 60], [870, 0.3, 90], [2240, 0.06, 150]],
  eh: [[530, 1, 80], [1840, 0.45, 130], [2480, 0.2, 170]],
};
function choir(notes, dur, o = {}) {
  const att = o.attack ?? 1.6, rel = o.release ?? 2.2, r = o.rng || Math.random;
  const vowel = VOWELS[o.vowel ?? "ah"], singers = o.singers ?? 3, breath = o.breath ?? 0.04;
  const n = Math.round((dur + rel) * SR), out = new Float32Array(n);
  const formant = (f) => {
    let a = 0.04;
    for (const [fc, g, bw] of vowel) a += g / (1 + Math.pow((f - fc) / bw, 2));
    return a;
  };
  for (const m of notes) for (let s = 0; s < singers; s++) {
    const f0 = mtof(m) * (1 + (r() - 0.5) * 0.008);
    const H = [];
    for (let k = 1; f0 * k < 4200; k++) H.push(formant(f0 * k) / Math.pow(k, 0.6));
    const vR = 4.6 + r() * 1.2, vD = 0.0035 + r() * 0.003, dR = 0.07 + r() * 0.1;
    let ph = r() * TAU, vp = r() * TAU, dp = r() * TAU;
    const g = 1 / (notes.length * singers);
    for (let i = 0; i < n; i++) {
      vp += TAU * vR / SR; dp += TAU * dR / SR;
      ph += TAU * f0 * (1 + vD * Math.sin(vp) + 0.002 * Math.sin(dp)) / SR;
      let v = 0;
      for (let k = 0; k < H.length; k++) v += H[k] * Math.sin(ph * (k + 1));
      out[i] += g * v;
    }
  }
  if (breath) { // airy noise through the first formant
    let lp = 0, bp = 0;
    for (let i = 0; i < n; i++) {
      lp += ((r() * 2 - 1) - lp) * 0.12; bp += (lp - bp) * 0.02;
      out[i] += (lp - bp) * breath;
    }
  }
  return envelope(out, att, dur, rel);
}

// pipe organ: principal + octave + twelfth + fifteenth, steady wind, chiff
function organ(notes, dur, o = {}) {
  const att = o.attack ?? 0.12, rel = o.release ?? 0.6, r = o.rng || Math.random;
  const stops = o.stops ?? [[1, 1], [2, 0.45], [3, 0.22], [4, 0.2], [6, 0.06], [8, 0.05]];
  const n = Math.round((dur + rel) * SR), out = new Float32Array(n);
  for (const m of notes) {
    const f = mtof(m);
    for (const [k, a] of stops) {
      if (f * k > 7000) continue;
      // each rank a hair out of tune: slow beating like a real organ
      const w = TAU * f * k * (1 + (r() - 0.5) * 0.0012) / SR, amp = a / notes.length;
      let p = r() * TAU;
      for (let i = 0; i < n; i++) { out[i] += amp * Math.sin(p); p += w; }
    }
    // chiff: brief breathy onset at the pipe's mouth
    let lp = 0;
    const cn = Math.round(0.08 * SR);
    for (let i = 0; i < cn && i < n; i++) {
      lp += ((r() * 2 - 1) - lp) * 0.25;
      out[i] += lp * 0.25 * (1 - i / cn) / notes.length;
    }
  }
  return envelope(out, att, dur, rel);
}

// church bell: hum, prime, minor tierce, quint, nominal; lower partials ring longest
function churchBell(f, o = {}) {
  const len = o.len ?? 14, r = o.rng || Math.random;
  const parts = [[0.5, 0.7, 9], [1, 0.9, 6], [1.19, 0.6, 4.5], [1.5, 0.35, 3.5], [2, 0.6, 3], [2.51, 0.25, 1.8], [3.01, 0.18, 1.2], [4.08, 0.08, 0.7]];
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (const [ratio, a, d] of parts) {
    const beat = (r() - 0.5) * 0.8, w1 = TAU * f * ratio / SR, w2 = TAU * (f * ratio + beat) / SR;
    for (let i = 0; i < n; i++) out[i] += 0.5 * a * Math.exp(-i / (d * SR)) * (Math.sin(w1 * i) + Math.sin(w2 * i));
  }
  let lp = 0; // clapper strike
  for (let i = 0; i < Math.round(0.02 * SR); i++) { lp += ((r() * 2 - 1) - lp) * 0.4; out[i] += lp * 0.6 * (1 - i / (0.02 * SR)); }
  attackRamp(out, 1); fadeTail(out, 300);
  return out;
}

// water drip into a pool: a short rising "plink"
function drip(r, o = {}) {
  const f0 = o.f ?? (900 + r() * 1500), rise = 1.6 + r() * 1.4, d = 0.025 + r() * 0.03;
  const n = Math.round(0.25 * SR), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += TAU * f0 * (1 + rise * Math.min(t, 0.04) / 0.04 * 0.5) / SR;
    out[i] = Math.exp(-t / d) * Math.sin(ph);
  }
  attackRamp(out, 0.4); fadeTail(out, 20);
  return out;
}

// celesta: struck steel bar in a wooden resonator; nearly pure, soft hammer
function celesta(f, o = {}) {
  const len = o.len ?? 4, decay = o.decay ?? 1.6, r = o.rng || Math.random;
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (const [ratio, a, d] of [[1, 1, decay], [2, 0.12, decay * 0.5], [4.02, 0.22, decay * 0.18], [9.1, 0.05, 0.06]]) {
    if (f * ratio > 15000) continue;
    const w = TAU * f * ratio / SR;
    for (let i = 0; i < n; i++) out[i] += a * Math.exp(-i / (d * SR)) * Math.sin(w * i);
  }
  let lp = 0;
  for (let i = 0; i < Math.round(0.004 * SR); i++) { lp += ((r() * 2 - 1) - lp) * 0.3; out[i] += lp * 0.15; }
  attackRamp(out, 0.8); fadeTail(out, 40);
  return out;
}

// dark low string (cello/bass section): the town fiddle, lowpassed, slower vibrato
function lowString(m, dur, o = {}) {
  const buf = bowed(mtof(m), dur, { attack: o.attack ?? 0.08, release: o.release ?? 0.25, rng: o.rng });
  return lowpass(buf, o.lp ?? 0.08);
}

// ---------- A: Vigil (choir and organ) ----------
// D minor; one chord every 6 s over a pedal D, a solo voice in the second half
function pieceA() {
  const r = makeRng(5101);
  const step = 6, chords = [
    [50, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64],
    [50, 57, 62, 69], [53, 57, 60, 65], [48, 55, 64, 67], [45, 57, 62, 64],
    [51, 58, 63, 67], [50, 57, 62, 65], [46, 55, 62, 67], [45, 57, 61, 64],
    [46, 57, 62, 65], [43, 55, 62, 70], [45, 52, 61, 64], [45, 55, 62, 64],
  ];
  const mix = new Mix(step * chords.length, 14);
  chords.forEach((ch, i) => {
    const t = i * step;
    mix.add(choir(ch, step - 0.4, { vowel: i % 4 === 3 ? "oo" : "ah", attack: 2, release: 2.6, rng: r }), t, 0.5, (i % 2 ? 0.12 : -0.12), 0.7);
    mix.add(organ([ch[0] - 12], step - 0.2, { attack: 0.4, release: 1.2, stops: [[1, 1], [2, 0.5], [4, 0.15]], rng: r }), t, 0.09, 0, 0.5);
  });
  // pedal drone: D1 + D2 on a soft 16' stop, the whole loop (folded)
  mix.add(organ([26, 38], mix.loopN / SR, { attack: 0.01, release: 0.01, stops: [[1, 1], [2, 0.3], [3, 0.08]], rng: r }), 0, 0.06, 0, 0.3);
  // solo soprano ("oo") over chords 9-16
  const tune = "5:2 6:1 5:1 | 4:4 | 3:2 4:1 3:1 | 2:4 | 3:2 4:2 | 5:3 4:1 | 3:2 2:2 | 1#:4";
  for (const n of mel(tune.replace("#", ""), [0, 2, 3, 5, 7, 8, 10], 62, step / 4).notes) {
    const m = n.t >= step * 7 ? n.m - 1 : n.m; // last note: the leading tone C#
    mix.add(choir([m], n.dur * 0.97, { vowel: "oo", singers: 2, attack: 0.5, release: 1.2, breath: 0.02, rng: r }), 8 * step + n.t, 0.18, 0.25, 0.8);
  }
  // one distant bell at the turn of each half
  mix.add(churchBell(mtof(50), { rng: r }), 0, 0.05, -0.4, 0.9);
  mix.add(churchBell(mtof(45), { rng: r }), 8 * step, 0.04, 0.4, 0.9);
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.01, cycles: 2, depth: 0.5 });
  mix.addLoopBed(wL, wR, 0.02, 0.2);
  return mix.render({ room: 0.93, damp: 0.35, wet: 0.9 });
}

// ---------- B: Drowned Bells (bells, dripping water, cave air) ----------
function pieceB() {
  const r = makeRng(5202);
  const loop = 96;
  const mix = new Mix(loop, 16);
  // sub drone (D, A) that breathes
  mix.add(pad([26, 33, 38], loop, { attack: 0.01, release: 0.01, harmonics: 4, tilt: 2.2, detunes: [-0.003, 0, 0.003], rng: r }), 0, 0.22, 0, 0.3);
  // the great bell tolls, far away: D3 every 16 s, a smaller bell answers
  for (let t = 0; t < loop; t += 16) {
    mix.add(churchBell(mtof(50), { len: 15, rng: r }), t, 0.16, -0.25, 1);
    const ans = [57, 53, 58, 55, 57, 60][t / 16];
    mix.add(churchBell(mtof(ans), { len: 10, rng: r }), t + 6 + r() * 2, 0.07, 0.35, 1);
  }
  // faint high chimes, as if from another hall
  for (let t = 3; t < loop - 2; t += 7 + r() * 9) {
    const m = [74, 77, 81, 70, 72][Math.floor(r() * 5)];
    mix.add(bell(mtof(m), { decay: 3.5, index: 1.1, ratio: 2.76, len: 6 }), t, 0.025, r() * 1.6 - 0.8, 1);
  }
  // drips: a few steady leaks plus random ones
  const leaks = [[1300, 2.9, -0.6], [2100, 4.3, 0.5], [1700, 6.1, 0.1]];
  for (const [f, every, pan] of leaks) {
    for (let t = r() * every; t < loop; t += every * (0.9 + r() * 0.2))
      mix.add(drip(r, { f: f * (0.97 + r() * 0.06) }), t, 0.05, pan, 0.6);
  }
  for (let t = 0.4; t < loop; t += 0.8 + r() * 2.5)
    mix.add(drip(r), t, 0.02 + r() * 0.03, r() * 1.8 - 0.9, 0.8);
  // cave wind
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.008, cycles: 3, depth: 0.7 });
  mix.addLoopBed(wL, wR, 0.09, 0.4);
  return mix.render({ room: 0.95, damp: 0.2, wet: 1.0 });
}

// ---------- C: Stone Pulse (tense low strings and a heartbeat) ----------
function pieceC() {
  const r = makeRng(5303);
  const beat = 60 / 66, bar = beat * 4, bars = 24, eighth = beat / 2;
  const mix = new Mix(bar * bars, 12);
  // low string ostinato: D, and every few bars a half step up for unease
  const roots = [38, 38, 38, 39, 38, 38, 36, 37, 38, 38, 39, 39, 41, 39, 38, 37, 38, 38, 38, 39, 34, 36, 37, 37];
  for (let b = 0; b < bars; b++) for (let e = 0; e < 8; e++) {
    const m = roots[b], accent = e === 0 || e === 3 || e === 6;
    const g = (accent ? 0.13 : 0.08) * (0.9 + r() * 0.2);
    mix.add(lowString(m, eighth * 0.75, { rng: r }), b * bar + e * eighth, g, -0.2, 0.35);
    if (accent) mix.add(lowString(m - 12, eighth * 0.9, { rng: r, lp: 0.05 }), b * bar + e * eighth, g * 0.9, 0, 0.3);
  }
  // heartbeat: lub-dub on beat 1, softer on beat 3
  for (let b = 0; b < bars; b++) for (const [q, g] of [[0, 0.28], [2, 0.16]]) {
    const t = b * bar + q * beat;
    mix.add(drum({ f0: 62, f1: 36, decay: 0.32, noise: 0.05, rng: r }), t, g, 0, 0.25);
    mix.add(drum({ f0: 55, f1: 34, decay: 0.26, noise: 0.03, rng: r }), t + 0.22, g * 0.7, 0, 0.25);
  }
  // high string cluster swells: a rubbing minor second that grows and fades
  const swells = [[0, [62, 63]], [4, [65, 66]], [8, [62, 63, 69]], [12, [67, 68]], [16, [62, 63]], [20, [61, 62, 68]]];
  for (const [b, ns] of swells) for (const m of ns)
    mix.add(lowpass(bowed(mtof(m), bar * 3.4, { attack: bar * 2.6, release: bar * 0.9, rng: r }), 0.25), b * bar, 0.03, m % 2 ? 0.45 : -0.45, 0.8);
  // a slow cello lament over bars 8-20
  const tune = "1:4 | 3:3 2:1 | 1:2 7,:2 | 1:4 | 4:3 3:1 | 2:2 1:2 | 7,:4 | 1:4 | 2:2 3:2 | 1:4 | 7,:2 6,:2 | 5,:4";
  for (const n of mel(tune, [0, 1, 3, 5, 7, 8, 11], 50, beat).notes)
    mix.add(lowString(n.m, n.dur * 0.95, { attack: 0.3, release: 0.5, lp: 0.12, rng: r }), 8 * bar + n.t, 0.1, 0.3, 0.6);
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.01, cycles: 4, depth: 0.6 });
  mix.addLoopBed(wL, wR, 0.03, 0.3);
  return mix.render({ room: 0.88, damp: 0.4, wet: 0.7 });
}

// ---------- D: Glass Reliquary (sparse eerie celesta) ----------
// D with a raised fourth and leading tone (Hungarian minor), lots of silence
function pieceD() {
  const r = makeRng(5404);
  const beat = 60 / 52, bar = beat * 4, bars = 20;
  const mix = new Mix(bar * bars, 12);
  const HUN = [0, 2, 3, 6, 7, 8, 11];
  const cel = (m, t, g, pan) => mix.add(celesta(mtof(m), { rng: r, decay: 1.8 }), t + (r() - 0.5) * 0.02, g, pan, 0.75);
  const phrase1 = "5:1 6:1 5:1 4:1 | 5:3 r:1 | 3:1 4:1 3:1 2:1 | 1:4";
  const phrase2 = "8:1 7:1 6:2 | 5:2 r:2 | 6:1 5:1 4:1 3:1 | 4:3 r:1";
  const phrase3 = "3:1 r:1 5:1 r:1 | 8:2 7:2 | 6:1 4:1 3:1 2:1 | 1:2 7,:2";
  const placeMel = (src, startBar, g, pan) => { for (const n of mel(src, HUN, 74, beat).notes) cel(n.m, startBar * bar + n.t, g, pan); };
  placeMel(phrase1, 2, 0.12, -0.2);
  placeMel(phrase2, 6, 0.11, 0.2);
  placeMel(phrase1, 12, 0.1, 0.15);
  placeMel(phrase3, 16, 0.11, -0.15);
  // low celesta echoes an octave down, answering each phrase
  for (const b of [5, 9, 15, 19]) for (const [q, m] of [[1, 62], [2.5, 69], [3, 68]]) cel(m - 12, b * bar + q * beat, 0.06, 0.4);
  // high glassy pad (string harmonics), very soft
  const chords = [[74, 81], [74, 80], [73, 80], [74, 78], [74, 81]];
  chords.forEach((ch, i) => mix.add(pad(ch, bar * 4 - 1, { attack: 3.5, release: 4, harmonics: 2, tilt: 3, detunes: [-0.002, 0.002], rng: r }), i * 4 * bar, 0.03, 0, 0.8));
  // low hum: D2 and an uneasy G#2 that comes and goes
  mix.add(pad([38, 50], bar * bars, { attack: 0.01, release: 0.01, harmonics: 5, tilt: 1.8, rng: r }), 0, 0.04, 0, 0.3);
  for (const b of [4, 14]) mix.add(pad([44], bar * 4, { attack: 4, release: 4, harmonics: 4, tilt: 2, rng: r }), b * bar, 0.04, 0, 0.4);
  // a distant bell, and the odd drip
  mix.add(churchBell(mtof(38 + 12), { rng: r, len: 12 }), 10 * bar, 0.05, -0.5, 1);
  for (let t = 1.2; t < bar * bars - 1; t += 4 + r() * 6) mix.add(drip(r), t, 0.02, r() * 1.6 - 0.8, 0.9);
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.012, cycles: 3, depth: 0.6 });
  mix.addLoopBed(wL, wR, 0.025, 0.3);
  return mix.render({ room: 0.92, damp: 0.25, wet: 0.85 });
}


// ---------- more instruments (second round) ----------
// pitch-falling drip (the current bed's kind)
function dripFall(r, o = {}) {
  const f0 = o.f ?? (1400 + r() * 1400), fall = 0.35 + r() * 0.3, d = 0.03 + r() * 0.04;
  const n = Math.round(0.3 * SR), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += TAU * f0 * (1 - fall * Math.min(1, t / 0.06)) / SR;
    out[i] = Math.exp(-t / d) * Math.sin(ph);
  }
  attackRamp(out, 0.4); fadeTail(out, 20);
  return out;
}
// bandpass helper (RBJ), returns a stepping function
function bpf(fc, q) {
  const w = TAU * fc / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al;
  const b0 = al / a0, b2 = -al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => { const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
}
// stone grit scrape: rough noise through a slowly moving band
function scrape(r, dur, o = {}) {
  const n = Math.round(dur * SR), out = new Float32Array(n);
  const lo = o.lo ?? 350, hi = o.hi ?? 1200;
  let grain = 0;
  for (let blk = 0; blk < n; blk += 256) {
    const x = blk / n, fc = lo + (hi - lo) * (0.5 - 0.5 * Math.cos(TAU * x * (o.sweeps ?? 1)));
    const f = bpf(fc, o.q ?? 2.5);
    for (let i = blk; i < Math.min(n, blk + 256); i++) {
      if (r() < 0.004) grain = 1; grain *= 0.996;
      const env = Math.sin(Math.PI * i / n);
      out[i] = f((r() * 2 - 1) * (0.25 + grain)) * env;
    }
  }
  return out;
}
// wooden creak: stick-slip pulse train exciting body resonances
function creak(r, dur, o = {}) {
  const n = Math.round(dur * SR), out = new Float32Array(n);
  const res = (o.res ?? [380, 920, 1750]).map((f, k) => [bpf(f * (0.95 + r() * 0.1), 12), [1, 0.6, 0.3][k]]);
  const rate0 = 25 + r() * 30, rate1 = rate0 * (0.6 + r() * 0.9);
  let next = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    let imp = 0;
    if (i >= next) { imp = 1; next = i + SR / (rate0 + (rate1 - rate0) * x) * (0.85 + r() * 0.3); }
    const env = Math.pow(Math.sin(Math.PI * x), 0.6);
    let v = 0;
    for (const [f, g] of res) v += f(imp) * g;
    out[i] = v * env;
  }
  return out;
}
// heavy door far off: low boom, latch clack
function doorThud(r) {
  const b = drum({ f0: 75, f1: 40, decay: 0.45, noise: 0.35, noiseLp: 0.08, rng: r });
  const out = new Float32Array(b.length + Math.round(0.4 * SR));
  out.set(b, 0);
  const k = knockMetal(r, 1800);
  for (let i = 0; i < k.length; i++) out[Math.round(0.03 * SR) + i] += k[i] * 0.25;
  return out;
}
// small metal click (chain link, latch)
function knockMetal(r, base = 2600) {
  const n = Math.round(0.08 * SR), out = new Float32Array(n);
  for (const [ratio, a, d] of [[1, 1, 0.012], [2.32, 0.6, 0.008], [3.93, 0.4, 0.005]]) {
    const w = TAU * base * ratio * (0.92 + r() * 0.16) / SR;
    for (let i = 0; i < n; i++) out[i] += a * Math.exp(-i / (d * SR)) * Math.sin(w * i);
  }
  attackRamp(out, 0.2);
  return out;
}
function chainRattle(r, dur = 0.8) {
  const out = new Float32Array(Math.round((dur + 0.1) * SR));
  for (let t = 0; t < dur; t += 0.015 + r() * 0.07) {
    const c = knockMetal(r, 1800 + r() * 2500), s0 = Math.round(t * SR), g = 0.4 + r() * 0.6;
    for (let i = 0; i < c.length && s0 + i < out.length; i++) out[s0 + i] += c[i] * g * (1 - t / dur * 0.6);
  }
  return out;
}
// bowed / struck gong: low inharmonic partials, swelling or struck
function gong(f, o = {}) {
  const len = o.len ?? 14, swell = o.swell ?? 0, r = o.rng || Math.random;
  const parts = [[1, 1, 7], [1.47, 0.6, 5], [2.09, 0.5, 4], [2.56, 0.35, 3], [3.2, 0.25, 2.2], [4.1, 0.15, 1.5]];
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (const [ratio, a, d] of parts) {
    const w = TAU * f * ratio / SR, wb = TAU * (f * ratio + 0.3 + r() * 0.4) / SR;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const env = swell ? Math.min(1, t / swell) * Math.exp(-Math.max(0, t - swell) / d) : Math.exp(-t / d);
      out[i] += 0.5 * a * env * (Math.sin(w * i) + Math.sin(wb * i));
    }
  }
  attackRamp(out, swell ? 50 : 2); fadeTail(out, 400);
  return out;
}
// ember crackle
function crackle(r) {
  const n = Math.round(0.03 * SR), out = new Float32Array(n);
  const f = bpf(1500 + r() * 3000, 3);
  for (let i = 0; i < n; i++) out[i] = f(r() * 2 - 1) * Math.exp(-i / (0.004 * SR));
  return out;
}
// deep metal groan: falling low tone, lowpassed
function groan(m, dur, r) {
  const n = Math.round(dur * SR), out = new Float32Array(n);
  let ph = 0;
  const drop = 1 + r() * 2;
  for (let i = 0; i < n; i++) {
    const x = i / n, f = mtof(m - drop * x) * (1 + 0.01 * Math.sin(TAU * 3.1 * i / SR + r() * 0.2));
    ph += TAU * f / SR;
    let v = 0;
    for (let k = 1; k <= 12; k++) v += Math.sin(ph * k) / k * (1 + 0.5 * Math.sin(TAU * x * 3 + k));
    out[i] = v * Math.sin(Math.PI * x);
  }
  return lowpass(lowpass(out, 0.06), 0.1);
}

// ---------- E: Hollow Nave (the current bed's sounds, on near-silence) ----------
function pieceE(intro = false) {
  const r = makeRng(5505);
  const loop = 90, rev = { room: 0.95, damp: 0.3, wet: 0.9 };
  const mix = new Mix(intro ? 4 : loop, 14);
  // the faintest room tone, far below the old static
  bedInto(mix, intro, Math.round(loop * SR), r, { lp: 0.004, cycles: 2, depth: 0.4 }, 0.012, 0.1, 1.5);
  if (intro) { // a far door shutting behind you, the room coming up, then the first drips
    mix.add(doorThud(r), 0.15, 0.12, -0.2, 0.9);
    mix.add(dripFall(r, { f: 1500 }), 2.6, 0.05, -0.4, 0.7);
    return { mix, rev };
  }
  // pitch-falling drips: a slow leak and strays
  for (let t = 2; t < loop; t += 5 + r() * 4) mix.add(dripFall(r, { f: 1500 * (0.95 + r() * 0.1) }), t, 0.06, -0.4, 0.7);
  for (let t = 4; t < loop; t += 6 + r() * 9) mix.add(dripFall(r), t, 0.04, r() * 1.6 - 0.8, 0.8);
  // grit scrapes and pew creaks
  for (const t of [9, 33, 61, 80]) mix.add(scrape(r, 1.2 + r() * 1.5), t, 0.06, r() * 1.2 - 0.6, 0.6);
  for (const t of [17, 44, 70]) mix.add(creak(r, 0.6 + r() * 0.8), t, 0.05, r() * 1.4 - 0.7, 0.6);
  // doors far off, at the old spots
  for (const t of [26, 47, 75]) mix.add(doorThud(r), t, 0.1, r() * 0.8 - 0.4, 0.9);
  // pipe breath: an organ pipe barely sounding, twice a loop
  mix.add(wind(mtof(38), 7, { breath: 0.1, harm: [1, 0.2, 0.05], attack: 3, release: 3, vibDepth: 0.001, rng: r }), 12, 0.03, -0.2, 0.7);
  mix.add(wind(mtof(45), 6, { breath: 0.1, harm: [1, 0.2, 0.05], attack: 3, release: 3, vibDepth: 0.001, rng: r }), 55, 0.025, 0.2, 0.7);
  // rare ping
  mix.add(bell(mtof(86), { decay: 2.5, index: 0.8, ratio: 2.76, len: 5 }), 38, 0.02, 0.5, 1);
  return { mix, rev, loopAt: 19 }; // the loop wraps while the low pipe is sounding
}

// ---------- F: Night Office (distant monks' chant) ----------
function pieceF() {
  const r = makeRng(5606);
  const beat = 0.75, loop = 96;
  const mix = new Mix(loop, 16);
  const D = [0, 2, 3, 5, 7, 9, 10]; // D dorian
  const chant = (src, start, vowel) => {
    for (const n of mel(src, D, 50, beat).notes) {
      const v = choir([n.m], n.dur * 0.98, { vowel, singers: 4, attack: 0.18, release: 0.5, breath: 0.015, rng: r });
      mix.add(lowpass(v, 0.18), start + n.t, 0.22, 0.1, 1);
    }
  };
  // ison: a low held drone under each phrase
  const phrases = [
    [4, "1:2 2:1 3:2 4:1 3:1 2:1 | 3:3 2:1 1:4", "ah"],
    [28, "3:1 4:1 5:3 4:1 5:1 6:1 5:2 | 4:1 3:1 2:2 3:4", "oo"],
    [52, "5:2 6:1 5:1 4:2 3:1 4:1 | 5:4 4:1 3:1 2:2 | 1:4", "eh"],
    [76, "1:1 3:1 2:1 1:1 7,:2 1:4", "oo"],
  ];
  for (const [start, src, vowel] of phrases) {
    const len = mel(src, D, 50, beat).len;
    mix.add(lowpass(choir([38], len + 1.5, { vowel: "oo", singers: 3, attack: 1.2, release: 2, rng: r }), 0.15), start - 1, 0.16, -0.1, 1);
    chant(src, start, vowel);
  }
  // a handbell before each office, and a far door
  for (const t of [2, 50]) mix.add(bell(mtof(81), { decay: 3, index: 1, ratio: 2.76, len: 6 }), t, 0.03, 0.4, 1);
  mix.add(doorThud(r), 70, 0.12, -0.5, 1);
  for (let t = 3; t < loop; t += 7 + r() * 8) mix.add(dripFall(r), t, 0.02, r() * 1.6 - 0.8, 0.9);
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.005, cycles: 2, depth: 0.4 });
  mix.addLoopBed(wL, wR, 0.012, 0.2);
  return mix.render({ room: 0.96, damp: 0.35, wet: 1.0 });
}

// ---------- G: Ember Crypt (bowed gongs, bowls, embers) ----------
function pieceG() {
  const r = makeRng(5707);
  const loop = 96;
  const mix = new Mix(loop, 18);
  // bowed gongs swelling up, overlapping
  const swells = [[0, 38], [12, 41], [24, 36], [36, 38], [48, 43], [60, 39], [72, 38], [84, 36]];
  for (const [t, m] of swells) mix.add(gong(mtof(m + 12), { swell: 5, len: 16, rng: r }), t, 0.09, r() * 0.6 - 0.3, 0.6);
  // a struck gong at each half
  for (const t of [0, 48]) mix.add(gong(mtof(38), { len: 16, rng: r }), t, 0.12, 0, 0.6);
  // a slow pulse in the dark: sub pad with breathing tremolo (period divides the loop)
  const sub = pad([26, 33], loop, { attack: 2, release: 2, harmonics: 3, tilt: 2.4, rng: r });
  for (let i = 0; i < sub.length; i++) sub[i] *= 0.6 + 0.4 * Math.sin(TAU * i / (6 * SR));
  mix.add(sub, 0, 0.2, 0, 0.2);
  // high bowl answers
  for (const t of [18, 42, 66, 90]) mix.add(gong(mtof(74 + [0, 3, -2, 5][(t / 24) | 0]), { len: 9, rng: r }), t, 0.025, r() * 1.4 - 0.7, 0.8);
  // embers
  for (let t = 0.2; t < loop; t += 0.15 + r() * 1.2) mix.add(crackle(r), t, 0.04 * (0.3 + r()), r() * 1.6 - 0.8, 0.3);
  return mix.render({ room: 0.92, damp: 0.4, wet: 0.8 });
}

// ---------- H: Rust and Chain (dungeon iron) ----------
function pieceH() {
  const r = makeRng(5808);
  const loop = 84;
  const mix = new Mix(loop, 14);
  // two low drones a hair apart: slow, uneasy beating
  mix.add(pad([38], loop, { attack: 2, release: 2, harmonics: 7, tilt: 1.6, detunes: [0], rng: r }), 0, 0.08, -0.3, 0.3);
  mix.add(pad([38.25], loop, { attack: 2, release: 2, harmonics: 7, tilt: 1.6, detunes: [0], rng: r }), 0, 0.08, 0.3, 0.3);
  // chains rattling, hammer on iron far away, metal scrapes, groans
  for (const t of [5, 19, 31, 47, 58, 73]) mix.add(chainRattle(r, 0.5 + r() * 1.2), t, 0.12, r() * 1.6 - 0.8, 0.6);
  for (let t = 2; t < loop - 1; t += 9 + r() * 5) {
    for (let k = 0; k < 2 + (r() * 2 | 0); k++) {
      mix.add(bell(mtof(79 + (r() * 3 | 0)), { decay: 0.9, index: 3.5, ratio: 1.414, len: 2.5 }), t + k * 0.62, 0.05, 0.6, 1);
      mix.add(drum({ f0: 120, f1: 70, decay: 0.08, noise: 0.5, rng: r }), t + k * 0.62, 0.08, 0.6, 1);
    }
  }
  for (const t of [11, 39, 66]) mix.add(scrape(r, 2.5, { lo: 1200, hi: 3200, q: 6, sweeps: 2 }), t, 0.05, r() * 1.2 - 0.6, 0.7);
  for (const t of [24, 52, 79]) mix.add(groan(38, 4, r), t, 0.12, r() * 0.8 - 0.4, 0.6);
  for (let t = 1; t < loop; t += 3 + r() * 5) mix.add(dripFall(r), t, 0.025, r() * 1.6 - 0.8, 0.8);
  const [wL, wR] = noiseBed(mix.loopN, r, { lp: 0.008, cycles: 3, depth: 0.6 });
  mix.addLoopBed(wL, wR, 0.02, 0.3);
  return mix.render({ room: 0.88, damp: 0.35, wet: 0.75 });
}

// ---------- I: Candle Harp (slow dark harp, for focus) ----------
function pieceI() {
  const r = makeRng(5909);
  const beat = 60 / 60, bar = beat * 3, bars = 32, trip = beat / 3;
  const mix = new Mix(bar * bars, 12);
  const harp = (m, t, g, pan) => mix.add(pluck(mtof(m), { decay: 2.6, bright: 0.35, pos: 0.3, hiDamp: 0.5, len: 5, rng: r }), t + (r() - 0.5) * 0.012, g, pan, 0.6);
  // i - VI - iv - V, then i - VII - VI - V (D minor), 4 bars each chord
  const prog = [[38, 50, 53, 57], [34, 46, 50, 53], [31, 43, 46, 50], [33, 45, 49, 52], [38, 50, 53, 57], [36, 48, 52, 55], [34, 46, 50, 53], [33, 45, 49, 52]];
  for (let b = 0; b < bars; b++) {
    const ch = prog[Math.floor(b / 4)];
    harp(ch[0], b * bar, 0.12, -0.3);
    const up = [ch[1], ch[2], ch[3], ch[1] + 12, ch[3], ch[2]];
    up.forEach((m, k) => { if (k < 3 || b % 2 === 1) harp(m, b * bar + beat + k * trip, 0.06, -0.1 + k * 0.05); });
  }
  // a slow melody on the upper harp, second half
  const tune = "5:3 | 6:2 5:1 | 4:3 | 3:3 | 4:2 3:1 | 2:3 | 3:3 | 5,:3 | 1:3 | 3:2 2:1 | 1:3 | 7,:3 | 1:2 2:1 | 3:3 | 2:3 | 2:3";
  for (const n of mel(tune, [0, 2, 3, 5, 7, 8, 10], 62, beat).notes) harp(n.m, 16 * bar + n.t, 0.1, 0.25);
  // dark pad and a far bowl
  prog.forEach((ch, i) => mix.add(pad(ch.slice(1), bar * 4 - 0.5, { attack: 2.5, release: 3, harmonics: 4, tilt: 2, rng: r }), i * 4 * bar, 0.035, 0, 0.6));
  mix.add(gong(mtof(62), { len: 10, rng: r }), 0, 0.02, 0.4, 0.8);
  for (let t = 5; t < bar * bars; t += 9 + r() * 10) mix.add(dripFall(r), t, 0.015, r() * 1.6 - 0.8, 0.9);
  return mix.render({ room: 0.9, damp: 0.35, wet: 0.7 });
}

// ---------- output ----------
const PIECES = { a: pieceA, b: pieceB, c: pieceC, d: pieceD, e: pieceE, f: pieceF, g: pieceG, h: pieceH, i: pieceI };
const outDir = process.argv[2] || "assets/audio/language-hell/ambience/cathedral-audition";
const which = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(PIECES);
fs.mkdirSync(outDir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lh-cathedral-"));
for (const k of which) {
  const t0 = Date.now();
  const res = PIECES[k]();
  let L, R, lp = null;
  if (Array.isArray(res)) [L, R] = res;
  else { lp = introLoop(PIECES[k]); ({ L, R } = lp); }
  let pk = 0;
  for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = 0; i < L.length; i++) { L[i] *= 0.5 / pk; R[i] *= 0.5 / pk; }
  const wav = path.join(tmp, `cathedral-${k}.wav`);
  writeWavFloat(wav, L, R);
  const m = measure(wav);
  const mp3 = path.join(outDir, `cathedral-${k}.mp3`);
  const encode = (gain) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", wav, "-af", `volume=${gain.toFixed(2)}dB`,
    "-c:a", "libmp3lame", "-b:a", "128k", "-ar", String(SR), "-ac", "2", mp3]);
  const target = TARGET_FOR[k] ?? TARGET_LUFS;
  let gain = target - m.I;
  encode(gain);
  let after = measure(mp3);
  if (Math.abs(after.I - target) > 0.15) {
    gain += target - after.I;
    encode(gain);
    after = measure(mp3);
  }
  console.log(`cathedral-${k}: ${(L.length / SR).toFixed(1)} s, ${after.I} LUFS, peak ${after.peak} dBFS, ${(Date.now() - t0) / 1000}s`);
  if (lp) console.log(`   intro ${(lp.intro / SR).toFixed(2)} s, loop samples ${lp.loopStart}-${lp.loopEnd} (${(lp.loopStart / SR).toFixed(2)}-${(lp.loopEnd / SR).toFixed(2)} s), music before both loop ends differs by ${(lp.same * 0.5 / pk).toExponential(1)}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
