// Language Hell: the mini games' living stage (a lantern festival on a night river).
// Hand-written WebGL 2, no library. language-hell-kana-games.js opens it behind a round and closes
// it on the way back to the menu; nothing here runs, and no GPU context exists, before that.
//
// The scene is real geometry: a river between two banks, a red bridge, a village, a shrine hill
// with torii and a pagoda, cherry trees, strings of paper lanterns. The river mirrors all of it
// (the scene is drawn a second time upside down, at a lower size). Lantern light is baked per
// vertex in four groups, one per multiplier step, so lighting the next string really warms the
// planks and trees around it and costs nothing per frame.
//
//   const S = window.LANGUAGE_HELL_STAGE;
//   S.open(box, { theme, char, frame })   box: the element to fill (a layer goes in as its first child).
//        frame(): called before each picture; it may call S.set / S.drops / S.actor.
//   S.set({ mult, theme, char })          mult 1..5: how many lantern groups are lit
//   S.actor(rect)                         where the character stands (client px: x of the feet, y, height)
//   S.drops(list)                         falling lights: [{ x, y, w, near }] in client px; land: client y of the water
//   S.hit(x, y, o) / S.miss(x, y, o)      a right answer (light bursts at x, y) / a miss (o.splash: into the water)
//   S.chime(x, y)                         a sound is heard: rings of light from x, y and ripples on the river
//   S.stones([{ x, y, w, sink }])         stones in the river (client px: x, y of the top's middle, width; sink 0..1);
//                                         S.actor's { on: "stone", lift } stands (or hops) on one, without the jetty
//   S.splash(x, y, soft)                  water thrown up there (soft: a ripple only)
//   S.trail(x, y)                         embers from a brush at x, y; S.hit's o.glyph: a character that goes up on a lantern
//   S.pose(pose, ms) / S.celebrate()      the character's pose; fireworks for a new best
//   S.close()                             stops drawing and frees the GPU context
//   S.stats()                             { gl, level, frames, avg, worst, draws, w, h } for tests
//
// Without WebGL 2 (or on a software renderer) the layer keeps its CSS backdrop. Calm mode and
// prefers-reduced-motion: a still picture, drawn again only when something changes.
(function (root) {
  const CALM_KEY = "rjca-language-hell-calm";
  // Never more than this many pixels a picture (a Retina full screen would be five million).
  const MAX_PX = 1700000;
  // Quality steps, best first: pixel ratio cap, mirror size, share of the drifting bits.
  const LEVELS = [
    { dpr: 1.5, mirror: 0.5, bits: 1 },
    { dpr: 1, mirror: 0.4, bits: 0.7 },
    { dpr: 0.75, mirror: 0.33, bits: 0.45 },
    { dpr: 0.55, mirror: 0.25, bits: 0.25 }
  ];
  const GROUPS = 5; // 0: always lit; 1..4: multiplier x2..x5

  // Where each game looks from, its night and its small touches.
  //   cam: [x, y, z, target x, y, z]; zen / hor: sky top and foot; bits: what drifts by; fx: what a right answer sends off
  const THEMES = {
    rain: { cam: [0, 2.7, 9.5, 0, 2.3, -10], zen: [0.012, 0.02, 0.075], hor: [0.1, 0.13, 0.32], bits: "petals", fx: "" },
    twins: { cam: [-1.6, 2.2, 6, 0.6, 2.3, -12], zen: [0.02, 0.012, 0.085], hor: [0.17, 0.12, 0.34], bits: "fireflies", fx: "butterfly" },
    pairs: { cam: [1.8, 3.6, 7.5, -1, 2.2, -12], zen: [0.01, 0.03, 0.075], hor: [0.08, 0.17, 0.3], bits: "petals", fx: "crane" },
    tiles: { cam: [-1.2, 2.3, 4, 1.8, 2.8, -14], zen: [0.022, 0.014, 0.06], hor: [0.22, 0.12, 0.24], bits: "leaves", fx: "leaf" },
    chain: { cam: [0, 1.7, 7, 0, 2.9, -8], zen: [0.012, 0.018, 0.08], hor: [0.12, 0.13, 0.33], bits: "fireflies", fx: "lantern" },
    sort: { cam: [0, 3.2, 8, 0, 1.9, -9], zen: [0.008, 0.028, 0.07], hor: [0.07, 0.16, 0.28], bits: "petals", fx: "koi" },
    truth: { cam: [2.2, 2.1, 5, 0.4, 2.6, -13], zen: [0.02, 0.012, 0.07], hor: [0.19, 0.12, 0.3], bits: "fireflies", fx: "ring" },
    bingo: { cam: [-1.8, 3, 8.5, 1, 2.6, -11], zen: [0.016, 0.015, 0.075], hor: [0.15, 0.12, 0.34], bits: "embers", fx: "spark" },
    pop: { cam: [0, 2.4, 5.5, 0, 1.3, -9], zen: [0.006, 0.03, 0.065], hor: [0.05, 0.17, 0.27], bits: "fireflies", fx: "koi" },
    gap: { cam: [1.4, 2, 6.5, -0.8, 2.5, -12], zen: [0.014, 0.02, 0.07], hor: [0.12, 0.14, 0.3], bits: "leaves", fx: "crane" },
    search: { cam: [-2, 2.6, 6, 0.8, 1.9, -12], zen: [0.006, 0.028, 0.055], hor: [0.06, 0.17, 0.22], bits: "swarm", fx: "ring" },
    flash: { cam: [0.8, 1.9, 5, 0, 3.2, -12], zen: [0.012, 0.014, 0.08], hor: [0.13, 0.12, 0.35], bits: "embers", fx: "lantern" },
    math: { cam: [2, 2.9, 8, 0.4, 2.3, -11], zen: [0.018, 0.016, 0.07], hor: [0.17, 0.13, 0.3], bits: "petals", fx: "spark" },
    odd: { cam: [-1.4, 2.5, 7.5, 0.4, 2.2, -10], zen: [0.008, 0.026, 0.07], hor: [0.08, 0.16, 0.29], bits: "fireflies", fx: "koi" },
    sentence: { cam: [1, 2.2, 5, 2.4, 3, -14], zen: [0.022, 0.014, 0.07], hor: [0.2, 0.13, 0.29], bits: "leaves", fx: "crane" },
    echo: { cam: [0.6, 1.9, 7, -0.3, 3.3, -11], zen: [0.01, 0.016, 0.085], hor: [0.1, 0.13, 0.34], bits: "fireflies", fx: "chime" },
    brush: { cam: [1.8, 2.5, 7.2, -0.8, 3, -12], zen: [0.016, 0.018, 0.075], hor: [0.15, 0.13, 0.32], bits: "petals", fx: "glyph" },
    stones: { cam: [0, 3.5, 8.4, 0, 1.1, -7], zen: [0.008, 0.024, 0.075], hor: [0.08, 0.15, 0.31], bits: "petals", fx: "" },
    party: { cam: [0, 3.4, 9.5, 0, 2.7, -10], zen: [0.016, 0.014, 0.08], hor: [0.16, 0.12, 0.35], bits: "embers", fx: "spark" }
  };

  Object.keys(THEMES).forEach(function (k) {
    THEMES[k].hor = THEMES[k].hor.map(function (v) { return v * 0.42; });
    THEMES[k].zen = THEMES[k].zen.map(function (v) { return v * 0.6; });
  });

  let S = null;     // the open stage
  let lastStats = null;

  // --- Small maths (column-major 4 x 4) -------------------------------------------
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  function perspective(fy, asp, n, f) {
    const t = 1 / Math.tan(fy / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  // A repeatable random stream: the same festival every time.
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // --- The land ---------------------------------------------------------------------
  function riverX(z) { return -5.5 * smooth(-15, -40, z); }
  function riverW(z) { return 5.4 + 0.7 * Math.sin(z * 0.23 + 1); }
  function land(x, z) {
    const d = Math.abs(x - riverX(z)) - riverW(z);
    if (d < 0) return -0.9 * smooth(0, 1.4, -d);
    let h = 0.42 * smooth(0, 0.8, d) + 0.1 * Math.sin(x * 0.9 + z * 0.6) * smooth(0.5, 3, d);
    h += Math.pow(Math.max(0, d - 4), 1.25) * 0.09;
    // The shrine hill (right) and a wooded one (left).
    const a = Math.hypot(x - 8.4, (z + 31) * 0.95);
    h = Math.max(h, 0.3 + 5.2 * smooth(10, 2.8, a) * smooth(0, 3, d));
    const b = Math.hypot(x + 19, z + 36);
    h += 7.5 * smooth(15, 2, b) * smooth(0, 5, d);
    return h;
  }

  // --- Building the scene ---------------------------------------------------------------
  // The static mesh: position 3, normal 3, colour 3, light 4 (one per multiplier step), base light 1,
  // glow 1 (0 none, else 1 + the group that turns it on).
  const STRIDE = 15;
  function Mesh() {
    this.v = [];
    this.i = [];
  }
  Mesh.prototype.vert = function (p, n, c, glow) {
    this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], 0, 0, 0, 0, 0, glow || 0);
    return this.v.length / STRIDE - 1;
  };
  Mesh.prototype.quad = function (a, b, c, d, col, glow) {
    const n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]));
    const k = this.vert(a, n, col, glow);
    this.vert(b, n, col, glow);
    this.vert(c, n, col, glow);
    this.vert(d, n, col, glow);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  // A box: centre of its foot, size, turn about y.
  Mesh.prototype.box = function (x, y, z, w, h, d, col, turn, glow) {
    const c = Math.cos(turn || 0), s = Math.sin(turn || 0);
    const P = function (px, py, pz) { return [x + px * c + pz * s, y + py, z - px * s + pz * c]; };
    const a = w / 2, b = d / 2;
    this.quad(P(-a, 0, b), P(a, 0, b), P(a, h, b), P(-a, h, b), col, glow);
    this.quad(P(a, 0, -b), P(-a, 0, -b), P(-a, h, -b), P(a, h, -b), col, glow);
    this.quad(P(a, 0, b), P(a, 0, -b), P(a, h, -b), P(a, h, b), col, glow);
    this.quad(P(-a, 0, -b), P(-a, 0, b), P(-a, h, b), P(-a, h, -b), col, glow);
    this.quad(P(-a, h, b), P(a, h, b), P(a, h, -b), P(-a, h, -b), col, glow);
    this.quad(P(-a, 0, -b), P(a, 0, -b), P(a, 0, b), P(-a, 0, b), col, glow);
  };
  // A beam from a to b.
  Mesh.prototype.beam = function (a, b, t, col) {
    const dir = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const u = norm(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const w = cross(dir, u);
    const P = function (o, i, j) { return [o[0] + (u[0] * i + w[0] * j) * t, o[1] + (u[1] * i + w[1] * j) * t, o[2] + (u[2] * i + w[2] * j) * t]; };
    const r = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let k = 0; k < 4; k += 1) {
      const p = r[k], q = r[(k + 1) % 4];
      this.quad(P(a, p[0], p[1]), P(a, q[0], q[1]), P(b, q[0], q[1]), P(b, p[0], p[1]), col);
    }
  };
  // A round post with 8 sides, its radius from r0 (foot) to r1.
  Mesh.prototype.post = function (a, b, r0, r1, col) {
    const dir = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const u = norm(cross(dir, Math.abs(dir[0]) > 0.9 ? [0, 0, 1] : [1, 0, 0]));
    const w = cross(dir, u);
    const k = this.v.length / STRIDE;
    for (let i = 0; i <= 8; i += 1) {
      const an = i / 8 * Math.PI * 2;
      const n = [u[0] * Math.cos(an) + w[0] * Math.sin(an), u[1] * Math.cos(an) + w[1] * Math.sin(an), u[2] * Math.cos(an) + w[2] * Math.sin(an)];
      this.vert([a[0] + n[0] * r0, a[1] + n[1] * r0, a[2] + n[2] * r0], n, col);
      this.vert([b[0] + n[0] * r1, b[1] + n[1] * r1, b[2] + n[2] * r1], n, col);
      if (i < 8) this.i.push(k + i * 2, k + i * 2 + 1, k + i * 2 + 3, k + i * 2, k + i * 2 + 3, k + i * 2 + 2);
    }
  };
  // A Japanese roof: four slopes that sweep down in a curve and turn up at the corners.
  Mesh.prototype.roof = function (x, y, z, w, d, h, lift, col, ridge) {
    const RINGS = 5, SEG = 6;
    const m = this;
    const top = ridge || 0.08;
    const at = function (r, side, s) {
      // r: 0 the ridge, 1 the eaves; s: -1..1 along the side
      const a = mix(top, w / 2, r), b = mix(0.06, d / 2, r);
      const px = side === 0 ? s * a : side === 1 ? a : side === 2 ? -s * a : -a;
      const pz = side === 0 ? b : side === 1 ? -s * b : side === 2 ? -b : s * b;
      const drop = Math.pow(1 - r, 1.7);
      return [x + px, y + h * drop + lift * Math.pow(Math.abs(s), 4) * r * r, z + pz];
    };
    for (let side = 0; side < 4; side += 1) {
      for (let i = 0; i < RINGS; i += 1) for (let j = 0; j < SEG; j += 1) {
        const r0 = i / RINGS, r1 = (i + 1) / RINGS, s0 = -1 + 2 * j / SEG, s1 = -1 + 2 * (j + 1) / SEG;
        // Tile rows: every other course a touch lighter.
        const c = i % 2 ? col : [col[0] * 1.25, col[1] * 1.25, col[2] * 1.25];
        m.quad(at(r1, side, s0), at(r1, side, s1), at(r0, side, s1), at(r0, side, s0), c);
      }
      for (let j = 0; j < SEG; j += 1) {
        // The eaves' edge.
        const a = at(1, side, -1 + 2 * j / SEG), b = at(1, side, -1 + 2 * (j + 1) / SEG);
        m.quad([a[0], a[1] - 0.1, a[2]], [b[0], b[1] - 0.1, b[2]], b, a, [col[0] * 0.6, col[1] * 0.6, col[2] * 0.6]);
      }
    }
  };

  const WOOD = [0.2, 0.125, 0.08];
  const DARKWOOD = [0.11, 0.075, 0.06];
  const RED = [0.55, 0.075, 0.045];
  const STONE = [0.26, 0.27, 0.3];
  const TILE = [0.075, 0.09, 0.135];
  const PLASTER = [0.42, 0.37, 0.3];

  // Everything that never moves, the lanterns and the leaves. Built once per page, kept for the next game.
  let built = null;
  function build() {
    if (built) return built;
    const m = new Mesh();
    const rnd = rng(77);
    const lamps = []; // { p, s (size), c (colour), g (group), k (kind), light }
    const WARM = [1, 0.34, 0.07], REDL = [1, 0.115, 0.03], PALE = [1, 0.4, 0.15], PINK = [1, 0.17, 0.1];
    const lamp = function (p, s, c, g, k, light) { lamps.push({ p: p, s: s, c: c, g: g, k: k || 0, light: light == null ? 1 : light }); };

    // Ground: finer near the river.
    const xs = [], zs = [];
    for (let i = -34; i <= 34; i += 1) xs.push(Math.sign(i) * (Math.abs(i) * 0.42 + Math.pow(Math.abs(i) / 34, 3) * 34));
    for (let j = 0; j <= 74; j += 1) zs.push(9 - j * 0.55 - Math.pow(j / 74, 2.4) * 28);
    const g0 = m.v.length / STRIDE;
    zs.forEach(function (z) {
      xs.forEach(function (x0) {
        const x = x0 + riverX(z);
        const h = land(x, z);
        const e = 0.25;
        const n = norm([land(x - e, z) - land(x + e, z), 2 * e, land(x, z - e) - land(x, z + e)]);
        const k = 0.8 + 0.4 * rnd();
        const bank = smooth(0.42, 0.1, h);
        const path = smooth(1.2, 0.5, Math.abs(Math.abs(x - riverX(z)) - riverW(z) - 1.7)) * smooth(-40, -20, z);
        const c = [mix(mix(0.045, 0.17, path), 0.12, bank) * k, mix(mix(0.085, 0.14, path), 0.12, bank) * k, mix(mix(0.06, 0.11, path), 0.13, bank) * k];
        m.vert([x, h, z], n, c);
      });
    });
    for (let j = 0; j < zs.length - 1; j += 1) for (let i = 0; i < xs.length - 1; i += 1) {
      const a = g0 + j * xs.length + i;
      m.i.push(a, a + 1, a + xs.length + 1, a, a + xs.length + 1, a + xs.length);
    }

    // Houses along the banks, with paper windows that light at x4 (a couple are lit from the start).
    const house = function (x, z, w, d, h, turnSide, g) {
      const y = land(x, z) - 0.15;
      m.box(x, y, z, w + 0.5, 0.35, d + 0.5, STONE);
      m.box(x, y + 0.3, z, w, h, d, PLASTER);
      [-1, 1].forEach(function (s) { [-1, 1].forEach(function (q) { m.box(x + s * w / 2, y + 0.3, z + q * d / 2, 0.16, h, 0.16, DARKWOOD); }); });
      m.box(x, y + 0.3 + h * 0.97, z, w + 0.1, 0.14, d + 0.1, DARKWOOD);
      m.roof(x, y + 0.35 + h, z, w + 1.5, d + 1.4, h * 0.72, 0.22, TILE, w * 0.32);
      // Shoji on the front and on the river side: lit paper behind dark bars.
      const pane = function (px, pz, across, n) {
        for (let i = 0; i < n; i += 1) {
          const o = (i - (n - 1) / 2) * 0.62;
          const q = across ? 1 : turnSide;
          const col = [1, 0.6, 0.26];
          const y0 = y + 0.55, y1 = y + 0.3 + h * 0.8;
          if (across) m.quad([px + o - 0.26, y0, pz], [px + o + 0.26, y0, pz], [px + o + 0.26, y1, pz], [px + o - 0.26, y1, pz], col, 1 + g);
          else m.quad([px, y0, pz + o + 0.26 * q], [px, y0, pz + o - 0.26 * q], [px, y1, pz + o - 0.26 * q], [px, y1, pz + o + 0.26 * q], col, 1 + g);
          const bars = 3;
          for (let b = 1; b < bars; b += 1) {
            const by = mix(y0, y1, b / bars);
            if (across) m.box(px + o, by, pz + 0.02, 0.54, 0.03, 0.03, DARKWOOD);
            else m.box(px + 0.02 * q, by, pz + o, 0.03, 0.03, 0.54, DARKWOOD);
          }
          if (across) m.box(px + o, y0, pz + 0.02, 0.03, y1 - y0, 0.03, DARKWOOD);
          else m.box(px + 0.02 * q, y0, pz + o, 0.03, y1 - y0, 0.03, DARKWOOD);
        }
      };
      pane(x, z + d / 2 + 0.02, true, Math.max(2, Math.floor(w / 0.8)));
      pane(x + turnSide * (w / 2 + 0.02), z, false, Math.max(2, Math.floor(d / 0.8)));
      // The glow the windows throw on the ground in front.
      lamp([x + turnSide * (w / 2 + 0.7), y + 0.9, z + d / 4], 0, WARM, g, 9, 0.9);
      lamp([x, y + 0.9, z + d / 2 + 0.7], 0, WARM, g, 9, 0.7);
      // A paper lantern under the eaves.
      lamp([x + turnSide * (w / 2 + 0.5), y + h * 0.86, z + d / 2 + 0.45], 0.2, REDL, g, 0, 0.8);
    };
    house(-8.9, -4.5, 3, 2.6, 1.7, 1, 3);
    house(-9.6, -10.6, 3.2, 2.8, 2, 1, 0);
    house(-9.4, -17.6, 3.4, 2.8, 1.8, 1, 3);
    house(-11.6, -24.5, 3.4, 3, 2.1, 1, 3);
    house(9.2, -8.2, 3.2, 2.8, 1.8, -1, 3);
    house(8.8, -15, 2.8, 2.6, 1.7, -1, 0);

    // The red bridge.
    const bz = -20;
    const bx0 = riverX(bz) - riverW(bz) - 1.3, bx1 = riverX(bz) + riverW(bz) + 1.3;
    const arch = function (t) { return 0.35 + 1.9 * Math.sin(Math.PI * t); };
    const BN = 26;
    for (let i = 0; i < BN; i += 1) {
      const t0 = i / BN, t1 = (i + 1) / BN;
      const a = [mix(bx0, bx1, t0), arch(t0), bz], b = [mix(bx0, bx1, t1), arch(t1), bz];
      m.quad([a[0], a[1], bz + 0.9], [b[0], b[1], bz + 0.9], [b[0], b[1], bz - 0.9], [a[0], a[1], bz - 0.9], i % 2 ? WOOD : [0.24, 0.15, 0.1]);
      [0.9, -0.9].forEach(function (o) {
        m.quad([a[0], a[1] - 0.3, bz + o], [b[0], b[1] - 0.3, bz + o], [b[0], b[1] + 0.04, bz + o], [a[0], a[1] + 0.04, bz + o], RED);
        m.beam([a[0], a[1] + 0.85, bz + o], [b[0], b[1] + 0.85, bz + o], 0.06, RED);
        m.beam([a[0], a[1] + 0.5, bz + o], [b[0], b[1] + 0.5, bz + o], 0.035, RED);
        if (i % 2 === 0) m.box(a[0], a[1], bz + o, 0.13, 1, 0.13, RED);
        if (i % 4 === 2) m.box(a[0], a[1] + 1, bz + o, 0.17, 0.09, 0.17, [0.5, 0.36, 0.12]);
      });
      if (i === 6 || i === 13 || i === 20) [0.7, -0.7].forEach(function (o) { m.post([a[0], -0.9, bz + o], [a[0], a[1], bz + o], 0.15, 0.13, RED); });
      if (i % 4 === 3) lamp([a[0], a[1] - 0.62, bz + 0.98], 0.23, REDL, 2, 0, 0.8);
    }

    // The shrine hill: a stair of torii and stone lanterns up to a pagoda.
    const torii = function (x, z, s) {
      const y = land(x, z) - 0.2;
      const w = 1.25 * s, h = 2.5 * s;
      [-1, 1].forEach(function (q) {
        m.post([x + q * w, y, z], [x + q * w * 0.93, y + h, z], 0.15 * s, 0.12 * s, RED);
        m.post([x + q * w, y, z], [x + q * w, y + 0.35 * s, z], 0.2 * s, 0.2 * s, [0.05, 0.05, 0.06]);
      });
      m.box(x, y + h * 0.76, z, w * 2.35, 0.17 * s, 0.17 * s, RED);
      for (let i = 0; i < 8; i += 1) {
        const a = -1 + i / 4, b = -1 + (i + 1) / 4;
        const ly = function (t) { return y + h + 0.24 * s * t * t; };
        m.beam([x + a * w * 1.5, ly(a), z], [x + b * w * 1.5, ly(b), z], 0.13 * s, RED);
        m.beam([x + a * w * 1.56, ly(a) + 0.2 * s, z], [x + b * w * 1.56, ly(b) + 0.2 * s, z], 0.1 * s, [0.05, 0.05, 0.07]);
      }
    };
    const stoneLamp = function (x, z, s, g) {
      const y = land(x, z) - 0.05;
      m.box(x, y, z, 0.44 * s, 0.14 * s, 0.44 * s, STONE);
      m.post([x, y + 0.1 * s, z], [x, y + 0.75 * s, z], 0.1 * s, 0.09 * s, STONE);
      m.box(x, y + 0.75 * s, z, 0.42 * s, 0.09 * s, 0.42 * s, STONE);
      m.box(x, y + 0.84 * s, z, 0.28 * s, 0.26 * s, 0.28 * s, [1, 0.62, 0.28], 0, 1 + g);
      m.roof(x, y + 1.1 * s, z, 0.66 * s, 0.66 * s, 0.24 * s, 0.05 * s, STONE, 0.04);
      lamp([x, y + 0.98 * s, z], 0.0, WARM, g, 9, 0.55);
      lamp([x, y + 0.97 * s, z + 0.2 * s], 0.13 * s, WARM, g, 8, 0);
    };
    const stair = function (t) { return [mix(7.1, 8.3, t), mix(-18.5, -28.2, t)]; };
    for (let i = 0; i < 22; i += 1) {
      const p = stair(i / 21);
      m.box(p[0], land(p[0], p[1]) - 0.2, p[1], 1.9, 0.32, 0.5, STONE);
    }
    [0.02, 0.27, 0.52, 0.76].forEach(function (t) { const p = stair(t); torii(p[0], p[1], 0.95); });
    [0.14, 0.4, 0.64, 0.9].forEach(function (t) {
      const p = stair(t);
      stoneLamp(p[0] - 1.35, p[1], 0.9, 4);
      stoneLamp(p[0] + 1.35, p[1], 0.9, 4);
    });
    const px = 8.5, pz = -31.6, py = land(px, pz) - 0.2;
    m.box(px, py, pz, 4.4, 0.6, 4.4, STONE);
    let ty = py + 0.6;
    for (let k = 0; k < 4; k += 1) {
      const w = 2.7 - k * 0.42, h = 1.25 - k * 0.08;
      m.box(px, ty, pz, w, h, w, [0.36, 0.1, 0.06]);
      [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { m.box(px + a * w / 2, ty, pz + b * w / 2, 0.17, h, 0.17, RED); }); });
      [-0.3, 0.3].forEach(function (o) {
        m.box(px + o * w, ty + 0.2, pz + w / 2 + 0.01, w * 0.32, h * 0.55, 0.04, [1, 0.62, 0.27], 0, 5);
        m.box(px - w / 2 - 0.01, ty + 0.2, pz + o * w, 0.04, h * 0.55, w * 0.32, [1, 0.62, 0.27], 0, 5);
      });
      m.box(px, ty + h, pz, w + 0.4, 0.1, w + 0.4, DARKWOOD);
      m.roof(px, ty + h + 0.08, pz, w + 1.9, w + 1.9, 0.72, 0.34, TILE, 0.2);
      [-1, 1].forEach(function (q) { lamp([px + q * (w / 2 + 0.75), ty + h - 0.1, pz + w / 2 + 0.75], 0.17, REDL, 4, 0, 1.1); });
      ty += h + 0.62;
    }
    m.post([px, ty, pz], [px, ty + 1.9, pz], 0.09, 0.03, [0.4, 0.3, 0.13]);
    for (let k = 0; k < 5; k += 1) m.post([px, ty + 0.35 + k * 0.24, pz], [px, ty + 0.4 + k * 0.24, pz], 0.22 - k * 0.025, 0.22 - k * 0.025, [0.42, 0.31, 0.13]);
    lamp([px - 1.5, py + 1.6, pz + 2.6], 0, WARM, 4, 9, 2.2);
    lamp([px, py + 1.2, pz + 3], 0, WARM, 4, 9, 2);

    // Stone lanterns along the banks (x3).
    [[-1, -1.4], [-1, -7.6], [-1, -14.2], [1, -3.4], [1, -11.8], [1, -18]].forEach(function (o) {
      stoneLamp(riverX(o[1]) + o[0] * (riverW(o[1]) + 0.75), o[1], 1, 2);
    });

    // Strings of paper lanterns over the river: poles on both banks, cords that sag.
    const cords = [];
    const string = function (z, h, sag, n, g, size, tilt) {
      const a = [riverX(z) - riverW(z) - 0.9, 0, z + tilt], b = [riverX(z) + riverW(z) + 0.9, 0, z - tilt];
      a[1] = land(a[0], a[2]) + h;
      b[1] = land(b[0], b[2]) + h;
      [a, b].forEach(function (p) {
        m.post([p[0], land(p[0], p[2]) - 0.2, p[2]], [p[0], p[1] + 0.25, p[2]], 0.09, 0.06, DARKWOOD);
        m.box(p[0], p[1] + 0.25, p[2], 0.2, 0.1, 0.2, [0.42, 0.31, 0.13]);
      });
      const at = function (t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)]; };
      for (let i = 0; i < 24; i += 1) cords.push([at(i / 24), at((i + 1) / 24)]);
      for (let i = 0; i < n; i += 1) {
        const p = at((i + 0.7) / (n + 0.4));
        lamp([p[0], p[1] - size * 1.35, p[2]], size, i % 3 === 1 ? PALE : i % 3 === 2 ? PINK : REDL, g, 0, 1);
      }
    };
    string(-2.6, 4.6, 0.75, 9, 1, 0.27, 0.5);
    string(-7.4, 4.9, 0.8, 10, 2, 0.28, -0.6);
    string(-12.4, 4.9, 0.8, 11, 1, 0.29, 0.4);
    string(-26, 5.4, 0.9, 11, 3, 0.31, 0);
    cords.forEach(function (c) { m.beam(c[0], c[1], 0.014, [0.05, 0.045, 0.05]); });

    // Cherry trees: a bent trunk and a cloud of small leaf cards.
    const leaves = [];
    const tree = function (x, z, s, pink) {
      const y = land(x, z) - 0.2;
      let p = [x, y, z];
      const lean = (riverX(z) - x) > 0 ? 1 : -1;
      const pts = [p];
      for (let i = 1; i <= 4; i += 1) {
        const q = [p[0] + lean * (0.12 + 0.12 * i) * s, p[1] + 0.72 * s, p[2] + (rnd() - 0.5) * 0.3 * s];
        m.post(p, q, 0.2 * s * (1 - i * 0.16), 0.2 * s * (1 - (i + 1) * 0.16), [0.13, 0.085, 0.08]);
        p = q;
        pts.push(p);
      }
      const puffs = [[p[0], p[1] + 0.5 * s, p[2], 1.15 * s]];
      for (let i = 0; i < 5; i += 1) {
        const an = i / 5 * 6.283 + rnd();
        const q = [p[0] + Math.cos(an) * 1.15 * s + lean * 0.3 * s, p[1] + (rnd() * 0.7 - 0.25) * s, p[2] + Math.sin(an) * 1.05 * s];
        m.post(pts[3], q, 0.07 * s, 0.03 * s, [0.13, 0.085, 0.08]);
        puffs.push([q[0], q[1], q[2], (0.75 + rnd() * 0.35) * s]);
      }
      puffs.forEach(function (f) {
        const n = Math.round((z > -10 ? 82 : 44) * f[3] / s);
        for (let i = 0; i < n; i += 1) {
          const u = rnd() * 2 - 1, an = rnd() * 6.283, r = Math.cbrt(0.25 + rnd() * 0.75) * f[3];
          const k = Math.sqrt(1 - u * u);
          const n0 = [Math.cos(an) * k, u, Math.sin(an) * k];
          const sh = 0.55 + 0.45 * (u * 0.5 + 0.5);
          const c = pink ? [0.66 * sh, 0.2 * sh, 0.3 * sh] : [0.05 * sh, 0.13 * sh, 0.075 * sh];
          leaves.push({ p: [f[0] + n0[0] * r, f[1] + n0[1] * r * 0.72, f[2] + n0[2] * r], n: n0, c: c, s: (z > -10 ? 0.12 + rnd() * 0.1 : 0.19 + rnd() * 0.15) * s, r: rnd() * 6.283 });
        }
      });
    };
    tree(-8.6, 1.2, 1.2, true);
    tree(8.8, 0.4, 1.2, true);
    tree(-7.6, -7.9, 1, true);
    tree(7.9, -5.4, 0.85, false);
    tree(7.6, -11.8, 0.95, true);
    tree(-8, -14.2, 1.1, true);
    tree(-10.8, -21, 1.4, true);
    tree(12.6, -19, 1.4, true);
    tree(15, -25, 1.8, false);
    tree(12.4, -30, 1.5, false);
    tree(4, -30.5, 1.2, true);
    tree(-14.5, -28, 1.9, false);
    tree(-19, -26, 2.1, false);
    tree(16.5, -33, 2.2, false);
    tree(-13.5, -34, 1.8, true);
    tree(3.4, -37, 1.7, false);
    tree(-2, -42, 1.8, false);

    // Little lights that float down the river (a few from the start, the rest at x4).
    for (let i = 0; i < 20; i += 1) {
      lamp([(rnd() * 2 - 1) * 3.6, 0.1, -38 + i * 2.3 + rnd()], 0.2 + rnd() * 0.06, i % 4 === 1 ? PINK : i % 4 === 3 ? PALE : WARM, i % 5 === 2 ? 0 : 3, 1, 0);
    }
    // Sky lanterns, let go at x5.
    for (let i = 0; i < 34; i += 1) lamp([(rnd() * 2 - 1) * 15, rnd() * 17, -6 - rnd() * 26], 0.24 + rnd() * 0.12, i % 3 ? WARM : PINK, 4, 2, 0);

    // Bake the lamps' light into every vertex, a channel per group.
    const lights = lamps.filter(function (l) { return l.light > 0; });
    const bake = function (p, n, out) {
      out[0] = out[1] = out[2] = out[3] = out[4] = 0;
      for (let i = 0; i < lights.length; i += 1) {
        const l = lights[i];
        const dx = l.p[0] - p[0], dy = l.p[1] - p[1], dz = l.p[2] - p[2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 120) continue;
        const d = Math.sqrt(d2) + 1e-4;
        const wrap = Math.max(0, ((dx * n[0] + dy * n[1] + dz * n[2]) / d) * 0.65 + 0.35);
        out[l.g] += l.light * wrap / (0.35 + d2 * 0.55);
      }
    };
    const o = [0, 0, 0, 0, 0];
    for (let k = 0; k < m.v.length; k += STRIDE) {
      bake([m.v[k], m.v[k + 1], m.v[k + 2]], [m.v[k + 3], m.v[k + 4], m.v[k + 5]], o);
      m.v[k + 9] = o[1];
      m.v[k + 10] = o[2];
      m.v[k + 11] = o[3];
      m.v[k + 12] = o[4];
      m.v[k + 13] = o[0];
    }
    // Leaves: one instance each: position 3, size 1, colour 3, turn 1, light 4, base 1.
    const lf = new Float32Array(leaves.length * 13);
    leaves.forEach(function (l, i) {
      bake(l.p, l.n, o);
      lf.set([l.p[0], l.p[1], l.p[2], l.s, l.c[0], l.c[1], l.c[2], l.r, o[1], o[2], o[3], o[4], o[0]], i * 13);
    });
    // Lanterns that are drawn: position 3, size 1, colour 3, then group, phase, kind, seed.
    const shown = lamps.filter(function (l) { return l.s > 0; });
    const la = new Float32Array(shown.length * 11);
    shown.forEach(function (l, i) {
      la.set([l.p[0], l.p[1], l.p[2], l.s, l.c[0], l.c[1], l.c[2], l.g, rnd(), l.k, rnd()], i * 11);
    });
    built = { v: new Float32Array(m.v), i: new Uint32Array(m.i), leaves: lf, nLeaves: leaves.length, lamps: la, nLamps: shown.length };
    return built;
  }

  // A paper lantern as a lathe: position 3, normal 3, height 0..1 (caps below 0.08 and above 0.92).
  function lanternMesh() {
    const prof = [[0.34, -1.12], [0.4, -1.1], [0.4, -0.96], [0.62, -0.9], [0.86, -0.62], [0.98, -0.3], [1, 0], [0.98, 0.3], [0.86, 0.62], [0.62, 0.9], [0.4, 0.96], [0.4, 1.1], [0.34, 1.12]];
    const v = [], ix = [], N = 14;
    prof.forEach(function (p, j) {
      const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)];
      const n0 = norm([b[1] - a[1], -(b[0] - a[0]), 0]);
      for (let i = 0; i <= N; i += 1) {
        const an = i / N * Math.PI * 2;
        v.push(Math.cos(an) * p[0], p[1], Math.sin(an) * p[0], Math.cos(an) * n0[0], n0[1], Math.sin(an) * n0[0], (p[1] + 1.12) / 2.24);
      }
    });
    for (let j = 0; j < prof.length - 1; j += 1) for (let i = 0; i < N; i += 1) {
      const a = j * (N + 1) + i;
      ix.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1);
    }
    return { v: new Float32Array(v), i: new Uint16Array(ix) };
  }

  // The jetty the character stands on, its own mesh: it is placed under their feet.
  function jettyMesh() {
    const m = new Mesh();
    const rnd = rng(5);
    for (let i = 0; i < 26; i += 1) {
      const k = 0.8 + rnd() * 0.45;
      m.box(0.55, -0.1, 0.85 - i * 0.0 - 1.35 + i * 0.27, 3.1 + rnd() * 0.12, 0.1, 0.25, [WOOD[0] * k * 1.25, WOOD[1] * k * 1.25, WOOD[2] * k * 1.25]);
    }
    [-0.9, 2].forEach(function (x) {
      m.beam([x, -0.2, -0.55], [x, -0.2, 6.6], 0.09, DARKWOOD);
      [-0.45, 1.6, 3.6].forEach(function (z) {
        m.post([x, -1.6, z], [x, 0.34, z], 0.12, 0.11, DARKWOOD);
        m.post([x, 0.18, z], [x, 0.27, z], 0.135, 0.135, [0.4, 0.33, 0.22]);
      });
    });
    // The jetty's own lamp post, always lit.
    m.post([1.86, 0, -0.36], [1.86, 1.75, -0.36], 0.05, 0.04, DARKWOOD);
    m.beam([1.9, 1.68, -0.36], [1.3, 1.68, -0.36], 0.03, DARKWOOD);
    for (let k = 0; k < m.v.length; k += STRIDE) {
      const dx = 1.36 - m.v[k], dy = 1.3 - m.v[k + 1], dz = -0.3 - m.v[k + 2];
      const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + 1e-4;
      const w = Math.max(0, ((dx * m.v[k + 3] + dy * m.v[k + 4] + dz * m.v[k + 5]) / d) * 0.7 + 0.3);
      m.v[k + 13] = 1.25 * w / (0.5 + d2 * 0.6);
      m.v[k + 9] = 0.1;
      m.v[k + 10] = 0.07;
      m.v[k + 12] = 0.12;
    }
    return { v: new Float32Array(m.v), i: new Uint32Array(m.i) };
  }

  // A river stone: flat, a little uneven, its worn top at y 0.2 and its middle at 0,0,0.
  function stoneMesh() {
    const m = new Mesh();
    const prof = [[0, 0.2], [0.62, 0.195], [0.86, 0.13], [0.98, 0], [0.9, -0.22], [0.55, -0.42]];
    const N = 16;
    const at = function (j, i) {
      const an = i / N * 6.283;
      const w = 1 + 0.05 * Math.sin(an * 2 + 0.6) + 0.035 * Math.sin(an * 5 + 2);
      return [Math.cos(an) * prof[j][0] * w, prof[j][1], Math.sin(an) * prof[j][0] * w * 0.86];
    };
    for (let j = 0; j < prof.length; j += 1) {
      const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)];
      for (let i = 0; i <= N; i += 1) {
        const an = i / N * 6.283;
        const n = j ? norm([-(b[1] - a[1]) * Math.cos(an), b[0] - a[0] > 0 ? b[0] - a[0] : 0.12, -(b[1] - a[1]) * Math.sin(an)]) : [0, 1, 0];
        // Moss on the shoulder, dark and wet at the water line.
        const s = 0.9 + 0.16 * Math.sin(i * 2.3 + j * 1.7);
        const c = j < 2 ? [0.3 * s, 0.31 * s, 0.33 * s] : j === 2 ? [0.17 * s, 0.24 * s, 0.17 * s] : [0.07 * s, 0.085 * s, 0.1 * s];
        const k = m.vert(at(j, i), n, c, 0);
        m.v[k * STRIDE + 9] = 0.16;
        m.v[k * STRIDE + 10] = 0.12;
        m.v[k * STRIDE + 11] = 0.12;
        m.v[k * STRIDE + 12] = 0.12;
        m.v[k * STRIDE + 13] = j < 2 ? 0.55 : 0.4;
      }
    }
    for (let j = 0; j < prof.length - 1; j += 1) for (let i = 0; i < N; i += 1) {
      const a = j * (N + 1) + i;
      m.i.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1);
    }
    return { v: new Float32Array(m.v), i: new Uint32Array(m.i) };
  }

  // --- Shaders ----------------------------------------------------------------------
  const HEAD = "#version 300 es\nprecision highp float;\nfloat ss(float a, float b, float x) { x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); }\n";
  // Shared by every picture shader: haze by distance, then a soft shoulder, gamma and a little grain
  // (no bands in the dark sky). uWarm: how lit the festival is, 0..1.
  const COMMON = `
uniform vec3 uCam; uniform vec3 uHor; uniform float uWarm; uniform float uLit[5];
uniform float uEnc;
vec3 hazeCol() { return mix(uHor * .75, vec3(.17, .062, .05), uWarm * .5); }
vec3 haze(vec3 c, vec3 p) {
  float d = distance(p, uCam);
  float f = 1. - exp(-pow(max(0., d - 6.) * .0185, 1.3));
  f = min(1., f + .1 * exp(-max(p.y, 0.) * 1.3) * ss(6., 26., d));
  return mix(c, hazeCol(), f);
}
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 fin(vec3 c) {
  // The mirror keeps plain light (square root of a quarter): the water does the rest.
  if (uEnc > .5) return sqrt(min(c * .25, vec3(1.)));
  c = 1. - exp(-c * 1.7);
  c = pow(c, vec3(.4545));
  c = mix(c, c * c * (3. - 2. * c), .5);
  return c + (grain(gl_FragCoord.xy) - .5) / 180.;
}
`;
  const LAMPPOS = `
uniform float uT;
uniform float uLitV[5];
// Where a lantern is now: strings sway, floats drift down the river, sky lanterns rise.
vec3 lampPos(vec3 p, vec4 m, out float size, out float lit, out float sway) {
  float g = m.x;
  int gi = int(g + .5);
  // One after another, not all at once.
  lit = clamp(uLitV[gi] * 1.7 - m.y * .7, 0., 1.);
  size = 1.;
  sway = sin(uT * 1.1 + p.x * .7 + p.z) * .07 + sin(uT * .53 + m.w * 40.) * .05;
  if (m.z > .5 && m.z < 1.5) {
    float z = -40. + mod(p.z + 40. + uT * .34, 47.);
    float cx = -5.5 * ss(-15., -40., z);
    p = vec3(cx + p.x + sin(uT * .3 + m.w * 30.) * .35, .13 + sin(uT * 1.3 + m.w * 50.) * .03, z);
    size = ss(-40., -34., z) * ss(5., 2., z);
    if (g > .5) size *= lit;
  } else if (m.z > 1.5 && m.z < 2.5) {
    float y = mod(p.y + uT * (.36 + m.w * .3), 17.);
    p = vec3(p.x + sin(uT * .22 + m.w * 60.) * .9, y + .6, p.z);
    size = ss(0., 1.6, y) * ss(17., 13., y) * lit;
  }
  return p;
}
`;
  const SRC = {
    sky: [`
in vec2 aP; out vec2 vP;
void main() { vP = aP; gl_Position = vec4(aP, .99999, 1.); }`, `
in vec2 vP; out vec4 o;
uniform mat4 uInv; uniform vec3 uZen; uniform float uT; uniform float uMirror;
float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float ridge(float a, float k, float s) { return n1(a * k + s) * .6 + n1(a * k * 2.3 + s * 3.) * .28 + n1(a * k * 6. + s) * .09; }
void main() {
  vec4 q = uInv * vec4(vP, 1., 1.);
  vec3 d = normalize(q.xyz / q.w - uCam);
  if (uMirror > .5) d.y = -d.y;
  float e = d.y;
  float az = atan(d.x, -d.z);
  vec3 c = mix(uHor, uZen, pow(clamp(e * 1.75, 0., 1.), .62));
  // The festival's own light on the low sky.
  c += vec3(.15, .045, .025) * uWarm * exp(-max(e, 0.) * 6.);
  // Milky haze, slow clouds.
  float band = exp(-pow((e - .52 + az * .32) * 3.6, 2.));
  float cl = n2(vec2(az * 3.2 + uT * .004, e * 7.)) * .6 + n2(vec2(az * 8. - uT * .006, e * 17.)) * .4;
  c += vec3(.011, .013, .032) * band * (.4 + cl);
  c = mix(c, uHor * 1.3 + vec3(.035, .01, .01) * uWarm, ss(.52, .95, cl) * .38 * ss(.02, .22, e) * ss(.72, .3, e));
  // Stars: one per cell, slow to twinkle.
  vec2 g = vec2(az * 34., e * 34.);
  vec2 id = floor(g);
  float r = h2(id);
  vec2 sp = fract(g) - .5 - (vec2(h2(id + 7.), h2(id + 13.)) - .5) * .7;
  float tw = .72 + .28 * sin(uT * (.6 + r) + r * 60.);
  float st = ss(.075 * (.5 + r * .7), 0., length(sp)) * step(.66, r) * tw;
  c += vec3(.75, .82, 1.) * st * ss(.1, .4, e) * (1. - uWarm * .35);
  // The moon, with its seas, and the light around it.
  vec3 md = normalize(vec3(-.17, .335, -1.));
  float ma = acos(clamp(dot(d, md), -1., 1.));
  float disc = ss(.0505, .0485, ma);
  vec2 mp = vec2(dot(d, normalize(cross(md, vec3(0, 1, 0)))), d.y - md.y) / .05;
  float sea = n2(mp * 1.7 + 4.) * .6 + n2(mp * 4.2) * .4;
  c = mix(c, vec3(1.2, 1.1, .85) * (.6 + .5 * sea), disc);
  c += vec3(.24, .29, .46) * (exp(-ma * 9.) * .22 + exp(-ma * 40.) * .3) * (1. - disc);
  // Three ranges of mountains with mist at their feet.
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    float h = ridge(az + 9., 3.2 + f * 1.7, 3. + f * 11.) * (.205 - f * .055) + .028 - f * .006;
    vec3 mc = mix(uHor * (.7 - f * .2), uZen * 1.5, .32 + f * .16);
    mc = mix(mc, hazeCol() * 1.12, exp(-max(e, 0.) * (17. + f * 9.)) * .85);
    c = mix(c, mc, ss(.0025, -.0025, e - h));
  }
  if (e < 0.) c = hazeCol();
  o = vec4(fin(c), 1.);
}`],
    solid: [`
in vec3 aP; in vec3 aN; in vec3 aC; in vec4 aL; in vec2 aB;
uniform mat4 uVP; uniform vec4 uMove; uniform float uMirror;
out vec3 vW; out vec3 vN; out vec3 vC; out vec4 vL; out vec2 vB;
void main() {
  vec3 p = aP * uMove.w + uMove.xyz;
  vW = p; vN = aN; vC = aC; vL = aL; vB = aB;
  if (uMirror > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
}`, `
in vec3 vW; in vec3 vN; in vec3 vC; in vec4 vL; in vec2 vB; out vec4 o;
uniform float uMirror;
void main() {
  if (uMirror > .5 && vW.y < -.02) discard;
  vec3 n = normalize(vN);
  vec3 md = normalize(vec3(-.36, .55, .35));
  vec3 sky = (uHor * .85 + vec3(.012, .018, .04)) * (.55 + .45 * n.y);
  float warm = dot(vL, vec4(uLit[1], uLit[2], uLit[3], uLit[4])) + vB.x * uLit[0];
  vec3 L = sky + vec3(.06, .085, .16) * max(0., dot(n, md)) + vec3(1., .36, .1) * warm * 1.25 + vec3(.05, .018, .008) * uWarm;
  vec3 c = vC * L;
  if (vB.y > .5) {
    float on = uLit[int(vB.y - .5)];
    c = mix(vC * .02 + uHor * .05, vC * vec3(1.1, .62, .4), on);
  }
  // A cool rim from the moon behind the scene.
  vec3 v = normalize(uCam - vW);
  c += vec3(.02, .028, .055) * pow(1. - max(0., dot(n, v)), 3.) * .55 * step(vB.y, .5);
  o = vec4(fin(haze(c, vW)), 1.);
}`],
    leaf: [`
in vec2 aQ; in vec4 iP; in vec4 iC; in vec4 iL; in float iB;
uniform mat4 uVP; uniform vec3 uRight; uniform vec3 uUp; uniform float uT; uniform float uMirror;
out vec2 vQ; out vec3 vC; out vec4 vL; out float vB; out vec3 vW; out float vR;
void main() {
  float a = iC.w + sin(uT * .9 + iP.x * 1.3 + iP.z) * .12;
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * aQ * iP.w;
  vec3 p = iP.xyz + vec3(sin(uT * .7 + iP.x + iP.y * 2.) * .035, 0., 0.) + uRight * q.x + uUp * q.y;
  vW = p; vQ = aQ; vC = iC.rgb; vL = iL; vB = iB; vR = iC.w;
  if (uMirror > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
}`, `
in vec2 vQ; in vec3 vC; in vec4 vL; in float vB; in vec3 vW; in float vR; out vec4 o;
uniform float uMirror;
void main() {
  if (uMirror > .5 && vW.y < 0.) discard;
  // A sprig: five petals or leaves, with gaps between them.
  float r = length(vQ), a = atan(vQ.y, vQ.x);
  float e = .56 + .34 * cos(a * 5. + vR * 7.) + .1 * cos(a * 11. + vR * 3.);
  float al = ss(e + .07, e - .07, r);
  if (al < .35) discard;
  float warm = dot(vL, vec4(uLit[1], uLit[2], uLit[3], uLit[4])) + vB * uLit[0];
  vec3 L = uHor * .9 + vec3(.02, .025, .045) * (vQ.y * .5 + .7) + vec3(1., .42, .2) * warm * 1.5 + vec3(.05, .018, .012) * uWarm;
  vec3 c = vC * L * (.82 + .35 * (1. - r));
  o = vec4(fin(haze(c, vW)), al);
}`],
    lamp: [LAMPPOS + `
in vec3 aP; in vec3 aN; in float aV; in vec4 iP; in vec3 iC; in vec4 iM;
uniform mat4 uVP; uniform float uMirror;
out vec3 vN; out vec3 vW; out float vV; out vec3 vC; out float vLit; out float vK; out vec3 vO;
void main() {
  float s, lit, sway;
  vec3 c = lampPos(iP.xyz, iM, s, lit, sway);
  vec3 q = aP;
  vec3 n = aN;
  if (iM.z > .5 && iM.z < 1.5) { // a square float of paper on a wooden tray
    q.xz = clamp(aP.xz * 1.6, -.78, .78); q.y = aP.y * .8 + .55;
  } else if (iM.z > 1.5 && iM.z < 2.5) { q.xz *= mix(.62, 1.02, aV); q.y *= 1.12; }
  q *= iP.w * s;
  if (iM.z < .5) { // hangs from its cord
    float k = sway;
    q.y -= iP.w * 1.2;
    q.xy = mat2(cos(k), sin(k), -sin(k), cos(k)) * q.xy;
    q.y += iP.w * 1.2;
  }
  vec3 p = c + q;
  if (iM.z > 7.5) p = vec3(0., -50., 0.);
  vN = n; vV = aV; vC = iC; vLit = lit; vK = iM.z; vW = p; vO = aP;
  if (uMirror > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
}`, `
in vec3 vN; in vec3 vW; in float vV; in vec3 vC; in float vLit; in float vK; in vec3 vO; out vec4 o;
uniform float uMirror;
void main() {
  if (uMirror > .5 && vW.y < 0.) discard;
  vec3 v = normalize(uCam - vW);
  float nv = abs(dot(normalize(vN), v));
  float cap = 1. - ss(.035, .06, vV) * ss(.965, .94, vV);
  float ribs = .84 + .16 * cos(vV * 62.);
  // Paper lit from inside: white-hot in the middle, its own colour at the edge.
  float core = pow(nv, 1.6) * (1. - abs(vV - .46) * 1.1);
  vec3 on = mix(vC * vec3(.72, .5, .5), mix(vC, vec3(1., .46, .14), .5) * 1.35, clamp(core, 0., 1.)) * ribs;
  vec3 paper = mix(vec3(.42, .36, .32), vC * vec3(.5, .5, .5), .55);
  vec3 off = paper * (uHor * .8 + vec3(.03, .035, .06) * nv) * ribs;
  vec3 c = mix(off, on, vLit);
  if (vK < .5) c = mix(c, vec3(.02, .017, .02) + vC * .06 * vLit, cap);
  if (vK > .5 && vK < 1.5) c = mix(c, vec3(.09, .05, .03) * (.6 + vLit), step(vO.y, -.62));
  o = vec4(fin(haze(c, vW)), 1.);
}`],
    glow: [LAMPPOS + `
in vec2 aQ; in vec4 iP; in vec3 iC; in vec4 iM;
uniform mat4 uVP; uniform vec3 uRight; uniform vec3 uUp; uniform float uMirror;
out vec2 vQ; out vec3 vC; out vec3 vW;
void main() {
  float s, lit, sway;
  vec3 c = lampPos(iP.xyz, iM, s, lit, sway);
  if (iM.z < .5) c.x += sway * iP.w * 1.2;
  if (iM.z > .5 && iM.z < 1.5) c.y += iP.w * .5;
  float r = iP.w * s * (iM.z > 7.5 ? 7.5 : 5.6) * lit;
  vec3 p = c + uRight * aQ.x * r + uUp * aQ.y * r;
  vQ = aQ; vW = c;
  vC = iC * lit * (.93 + .07 * sin(uT * 5. + iM.w * 90.) * sin(uT * 2.3 + iM.w * 33.));
  if (uMirror > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
}`, `
in vec2 vQ; in vec3 vC; in vec3 vW; out vec4 o;
void main() {
  float r = length(vQ);
  float a = pow(max(0., 1. - r), 2.6) * .62;
  float f = exp(-distance(vW, uCam) * .018);
  o = vec4(sqrt(vC) * vec3(1., .82, .7) * a * f, 0.);
}`],
    water: [`
in vec2 aP; uniform mat4 uVP; out vec3 vW; out vec4 vS;
void main() { vW = vec3(aP.x * 60., 0., -34. + aP.y * 46.); gl_Position = uVP * vec4(vW, 1.); vS = gl_Position; }`, `
in vec3 vW; in vec4 vS; out vec4 o;
uniform sampler2D uRef; uniform float uT; uniform vec4 uRip[10]; uniform vec3 uZen;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// Value noise with its slope.
vec3 nd(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.), du = 30. * f * f * (f * (f - 2.) + 1.);
  float a = h2(i), b = h2(i + vec2(1, 0)), c = h2(i + vec2(0, 1)), d = h2(i + vec2(1, 1));
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y,
    du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}
void main() {
  float dist = distance(vW, uCam);
  vec2 p = vW.xz;
  float fade = 1. / (1. + dist * .07);
  // Four layers, each turned another way: no grid shows.
  vec2 s = vec2(0.);
  float am = .30, fq = .95, an = .5;
  for (int i = 0; i < 4; i++) {
    mat2 m = mat2(cos(an), sin(an), -sin(an), cos(an));
    s += (nd(m * (p * vec2(1., 1.7)) * fq + uT * vec2(.13, .36) * (1. + float(i) * .45) + float(i) * 7.).yz * m) * am;
    am *= .62 * mix(1., fade, .6); fq *= 2.15; an += 1.17;
  }
  float crest = 0.;
  for (int i = 0; i < 10; i++) {
    vec4 r = uRip[i];
    if (r.w <= 0.) continue;
    float age = uT - r.z;
    vec2 q = p - r.xy; float d = length(q);
    float w = d - age * 1.5;
    float a = r.w * exp(-age * 1.25) * exp(-w * w * 9.) * ss(0., .12, age);
    s += q / max(d, .05) * a * cos(w * 13.) * 1.5;
    crest += a * max(0., cos(w * 13.));
  }
  vec3 n = normalize(vec3(-s.x * .3, 1., -s.y * .3));
  vec3 v = normalize(uCam - vW);
  vec2 uv = vS.xy / vS.w * .5 + .5;
  // The mirror was drawn upside down with the same camera: look it up in place, pushed by the waves.
  vec2 push = vec2(s.x * .03, abs(s.y) * -.07 - .004) * (1. + 5. / (1. + dist * .3));
  vec3 r = texture(uRef, clamp(uv + push, .002, .998)).rgb * .62 + texture(uRef, clamp(uv + push * 2.1, .002, .998)).rgb * .38;
  r = r * r * 4.;
  float fr = .14 + .86 * pow(1. - max(0., dot(n, v)), 4.2);
  vec3 deep = uZen * .4 + vec3(.0015, .006, .011) + vec3(.008, .003, .002) * uWarm;
  vec3 c = mix(deep, r, clamp(fr * 1.15, 0., 1.));
  // The moon's road.
  vec3 md = normalize(vec3(-.17, .335, -1.));
  float sp = pow(max(0., dot(reflect(-v, normalize(vec3(-s.x * .5, 1., -s.y * .5))), md)), 220.);
  c += vec3(.75, .8, .95) * sp * .5;
  c += (vec3(.06, .085, .15) + vec3(.3, .1, .03) * uWarm) * crest * .6;
  o = vec4(fin(haze(c, vW)), 1.);
}`],
    mist: [`
in vec2 aQ; uniform mat4 uVP; uniform vec4 uAt; out vec2 vQ; out vec3 vW;
void main() { vW = vec3(uAt.x + aQ.x * uAt.w * 9., uAt.y + aQ.y * uAt.w, uAt.z); vQ = aQ; gl_Position = uVP * vec4(vW, 1.); }`, `
in vec2 vQ; in vec3 vW; out vec4 o; uniform float uT;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float n = n2(vec2(vW.x * .32 + uT * .07 + vW.z, vW.y * 1.1)) * .65 + n2(vec2(vW.x * .8 - uT * .05, vW.y * 2.3 + vW.z)) * .35;
  float a = ss(.3, .85, n) * (1. - vQ.y * vQ.y) * ss(1., .6, abs(vQ.x)) * .3;
  o = vec4(fin(hazeCol() * 1.35), 1.) * a;
}`],
    // Drifting bits, worked out from a seed alone: petals, leaves, fireflies, embers.
    bits: [`
in vec2 aQ; in vec4 iS; uniform mat4 uVP; uniform vec3 uRight; uniform vec3 uUp; uniform float uT; uniform float uKind;
uniform vec3 uCamV;
out vec2 vQ; out float vA; out float vS; out vec3 vW;
void main() {
  vec3 p; float r; float a = 1.; float turn = 0.; vec2 q = aQ;
  float z = 4. - iS.z * 19.;
  if (uKind < 1.5) { // petals, leaves: down and across, turning over
    float v = .34 + iS.w * .3;
    float y = 7. - mod(iS.y * 7.4 + uT * v, 7.4);
    p = vec3((iS.x - .5) * 22. + sin(uT * .6 + iS.w * 40.) * .7 - (7. - y) * .28, y, z);
    r = uKind < .5 ? .062 : .085;
    turn = uT * (1. + iS.w) + iS.x * 30.;
    q.y *= .35 + .65 * abs(sin(uT * (1.1 + iS.w) + iS.y * 20.));
  } else if (uKind < 3.5) { // fireflies; a swarm keeps closer to the middle
    float w = uKind < 2.5 ? 16. : 9.;
    p = vec3((iS.x - .5) * w + sin(uT * (.3 + iS.w * .3) + iS.x * 50.) * 1.1, .35 + iS.y * iS.y * 3.4 + sin(uT * .5 + iS.y * 40.) * .35, z + cos(uT * .27 + iS.w * 30.) * .8);
    r = .15; a = ss(-.1, .8, sin(uT * (.8 + iS.w * .7) + iS.y * 60.));
  } else { // embers: up from the lanterns
    float y = mod(iS.y * 7. + uT * (.42 + iS.w * .4), 7.);
    p = vec3((iS.x - .5) * 17. + sin(uT * .8 + iS.w * 40. + y) * .5, y + .1, z);
    r = .085; a = ss(0., .6, y) * ss(7., 3., y) * (.7 + .3 * sin(uT * 4. + iS.x * 90.));
  }
  q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * q * r;
  // Nothing drifts right in front of the lens.
  a *= ss(1.2, 3., distance(p, uCamV));
  vec3 w = p + uRight * q.x + uUp * q.y;
  vQ = aQ; vA = a; vS = iS.w; vW = p;
  gl_Position = uVP * vec4(w, 1.);
}`, `
in vec2 vQ; in float vA; in float vS; in vec3 vW; out vec4 o; uniform float uKind;
void main() {
  float r = length(vQ);
  if (uKind < 1.5) {
    float e = uKind < .5 ? ss(1., .75, r + max(0., vQ.x) * .3 * abs(vQ.y)) : ss(1., .8, length(vQ * vec2(1., 1. + abs(vQ.x) * 1.6)));
    vec3 c = uKind < .5 ? vec3(.8, .43, .52) : mix(vec3(.66, .2, .06), vec3(.72, .42, .08), vS);
    c *= uHor * 1.5 + vec3(.12) + vec3(.62, .33, .2) * (.14 + uWarm);
    float a = e * vA * .9;
    o = vec4(fin(haze(c, vW)) * a, a);
  } else {
    vec3 c = uKind < 3.5 ? vec3(.75, 1., .35) : vec3(1., .46, .13);
    float a = (pow(max(0., 1. - r), 3.) * .7 + ss(.2, .08, r)) * vA;
    o = vec4(c * a * .85, 0.);
  }
}`],
    // Sparks and drops with a birth, a speed and a life: position, speed, colour, [birth, life, size, pull].
    spark: [`
in vec2 aQ; in vec3 iP; in vec3 iV; in vec3 iC; in vec4 iT;
uniform mat4 uVP; uniform vec3 uRight; uniform vec3 uUp; uniform float uT; uniform float uMirror;
out vec2 vQ; out vec3 vC;
void main() {
  float a = uT - iT.x, k = a / iT.y;
  if (a < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); vQ = vec2(0.); vC = vec3(0.); return; }
  float drag = (1. - exp(-a * 2.2)) / 2.2;
  vec3 p = iP + iV * drag + vec3(0., -iT.w * a * a * .5, 0.);
  if (p.y < .02 && iT.w > 1.) p.y = -40.;
  float r = iT.z * (1. - k * k * .7);
  vec3 w = p + uRight * aQ.x * r + uUp * aQ.y * r;
  vQ = aQ;
  vC = iC * ss(0., .08, a) * pow(1. - k, 1.4);
  if (uMirror > .5) w.y = -w.y;
  gl_Position = uVP * vec4(w, 1.);
}`, `
in vec2 vQ; in vec3 vC; out vec4 o;
void main() { float r = length(vQ); o = vec4(vC * (pow(max(0., 1. - r), 2.6) * .8 + ss(.34, .1, r)), 0.); }`],
    // One picture standing in the scene: the character, a koi, a crane, a falling light's halo.
    card: [`
in vec2 aQ; uniform mat4 uVP; uniform vec3 uRight; uniform vec3 uUp; uniform vec4 uAt; uniform vec4 uBox; uniform vec4 uUv; uniform float uMirror;
out vec2 vUv; out vec3 vW; out vec2 vQ;
void main() {
  vec2 q = aQ * uBox.xy; q = mat2(cos(uBox.z), sin(uBox.z), -sin(uBox.z), cos(uBox.z)) * q;
  vec3 p = uAt.xyz + uRight * q.x + vec3(0., 1., 0.) * q.y;
  vQ = aQ; vUv = uUv.xy + (aQ * vec2(.5, -.5) + .5) * uUv.zw; vW = p;
  if (uMirror > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
}`, `
in vec2 vUv; in vec3 vW; in vec2 vQ; out vec4 o; uniform sampler2D uTex; uniform vec4 uTint; uniform float uMode; uniform float uMirror;
void main() {
  if (uMirror > .5 && vW.y < 0.) discard;
  if (uMode > .5) { // a halo, or (2) a ring that opens
    float r = length(vQ);
    float a = uMode < 1.5 ? pow(max(0., 1. - r), 2.2) : ss(.16, 0., abs(r - .82)) ;
    o = vec4(uTint.rgb * a * uTint.a, 0.);
    return;
  }
  vec4 c = texture(uTex, vUv);
  if (c.a < .01) discard;
  vec3 lit = c.rgb / c.a * uTint.rgb;
  o = vec4(lit, 1.) * c.a * uTint.a;
}`]
  };
  function program(gl, name) {
    const src = SRC[name];
    const make = function (type, text) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      return s;
    };
    const vs = make(gl.VERTEX_SHADER, HEAD + src[0]);
    const fs = make(gl.FRAGMENT_SHADER, HEAD + COMMON + src[1]);
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error("stage shader " + name + ": " + (gl.getShaderInfoLog(vs) || "") + (gl.getShaderInfoLog(fs) || "") + (gl.getProgramInfoLog(p) || ""));
    }
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i += 1) {
      const a = gl.getActiveUniform(p, i);
      u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name);
    }
    return { p: p, u: u, a: function (k) { return gl.getAttribLocation(p, k); } };
  }

  // --- Pictures drawn once on a small canvas ----------------------------------------------
  const CELL_W = 34, CELL_H = 42; // one frame of a character, in its own units
  const POSES = [["idle", 0], ["idle", 0.5], ["cheer", 0], ["cheer", 0.2], ["hit", 0]];
  function charSheet(id) {
    const C = root.LANGUAGE_HELL_CHARS;
    const cv = root.document.createElement("canvas");
    const k = 8;
    cv.width = CELL_W * POSES.length * k;
    cv.height = CELL_H * k;
    const g = cv.getContext("2d");
    if (!C || !g) return cv;
    POSES.forEach(function (p, i) {
      g.setTransform(k, 0, 0, k, 0, 0);
      g.save();
      g.beginPath();
      g.rect(i * CELL_W, 0, CELL_W, CELL_H);
      g.clip();
      C.draw(g, id, (i + 0.5) * CELL_W, CELL_H - 22, { dir: "down", pose: p[0], t: p[1] });
      g.restore();
    });
    return cv;
  }
  // Koi, crane (wings up, wings down), butterfly (open, half shut), maple leaf, sky lantern: 128 px each.
  const PIC = { koi: 0, craneUp: 1, craneDown: 2, flyOpen: 3, flyShut: 4, leaf: 5, lantern: 6 };
  function picSheet() {
    const cv = root.document.createElement("canvas");
    cv.width = 128 * 7;
    cv.height = 128;
    const g = cv.getContext("2d");
    if (!g) return cv;
    const at = function (i, fn) {
      g.save();
      g.translate(i * 128 + 64, 64);
      fn();
      g.restore();
    };
    const poly = function (pts, fill) {
      g.beginPath();
      pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    };
    at(0, function () { // koi, swimming right
      g.fillStyle = "#fff4e6";
      g.beginPath();
      g.moveTo(52, 0);
      g.bezierCurveTo(40, -22, 0, -24, -30, -4);
      g.bezierCurveTo(-42, -10, -54, -24, -60, -20);
      g.bezierCurveTo(-56, -8, -52, 0, -60, 18);
      g.bezierCurveTo(-50, 20, -40, 10, -30, 5);
      g.bezierCurveTo(0, 24, 40, 20, 52, 0);
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = "#ff6a2a";
      [[34, -12, 17, 12], [-2, -10, 18, 12], [-32, 0, 12, 10], [16, 12, 9, 6]].forEach(function (e) { g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0.3, 0, 7); g.fill(); });
      g.fillStyle = "rgba(120,40,40,0.22)";
      g.fillRect(-64, 8, 128, 20);
      g.restore();
      g.fillStyle = "rgba(255,225,200,0.95)";
      poly([[6, -17], [-12, -36], [-20, -14]], "#ffd9bf");
      poly([[10, 13], [-2, 32], [-10, 14]], "#ffd9bf");
      g.fillStyle = "#1b1012";
      g.beginPath();
      g.arc(38, -4, 3.4, 0, 7);
      g.fill();
    });
    const crane = function (up) { // folded paper, flying right
      const w = up ? -1 : 0.75;
      poly([[-6, 2], [-20, 52 * w], [26, 4]], "#d9c7f0");
      poly([[-52, -14], [-8, 8], [6, 0]], "#f3ecff");
      poly([[-12, 8], [18, 10], [14, -4], [-4, -4]], "#fffaf2");
      poly([[14, 6], [42, -26], [16, -4]], "#f3ecff");
      poly([[42, -26], [58, -18], [38, -20]], "#ff8a6a");
      poly([[-8, 4], [0, 58 * w], [22, 2]], "#ffffff");
    };
    at(1, function () { crane(true); });
    at(2, function () { crane(false); });
    const fly = function (k) {
      [-1, 1].forEach(function (s) {
        g.save();
        g.scale(s * k, 1);
        const gr = g.createRadialGradient(6, 0, 4, 20, 0, 50);
        gr.addColorStop(0, "#fff3c4");
        gr.addColorStop(0.45, "#ffb35a");
        gr.addColorStop(1, "#ff6fa0");
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(2, -2);
        g.bezierCurveTo(14, -48, 58, -50, 54, -16);
        g.bezierCurveTo(52, 0, 26, 6, 2, 2);
        g.bezierCurveTo(30, 6, 44, 22, 32, 38);
        g.bezierCurveTo(20, 48, 6, 24, 2, 6);
        g.fill();
        g.restore();
      });
      g.fillStyle = "#3a1c28";
      g.beginPath();
      g.ellipse(0, 2, 3, 17, 0, 0, 7);
      g.fill();
    };
    at(3, function () { fly(1); });
    at(4, function () { fly(0.4); });
    at(5, function () { // maple leaf
      const pts = [];
      for (let i = 0; i < 14; i += 1) {
        const a = -Math.PI / 2 + i / 14 * Math.PI * 2;
        const r = i % 2 ? 20 : [54, 48, 42, 26, 26, 42, 48][i / 2];
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      poly(pts, "#ff6a2e");
      g.strokeStyle = "#ffc46a";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, 52);
      g.lineTo(0, -38);
      g.moveTo(0, 4);
      g.lineTo(34, -12);
      g.moveTo(0, 4);
      g.lineTo(-34, -12);
      g.stroke();
    });
    at(6, function () { // a sky lantern
      const gr = g.createLinearGradient(0, -46, 0, 46);
      gr.addColorStop(0, "#c8562a");
      gr.addColorStop(0.6, "#ffb04a");
      gr.addColorStop(1, "#fff0b8");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-24, 44);
      g.lineTo(24, 44);
      g.bezierCurveTo(42, -10, 38, -46, 0, -48);
      g.bezierCurveTo(-38, -46, -42, -10, -24, 44);
      g.fill();
      g.fillStyle = "#5a2a1a";
      g.fillRect(-24, 42, 48, 5);
    });
    return cv;
  }

  // --- Opening and closing ------------------------------------------------------------
  function wantStill() {
    let calm = false;
    try { calm = root.localStorage.getItem(CALM_KEY) === "1"; } catch (err) { /* private mode */ }
    return calm || !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function open(box, o) {
    o = o || {};
    if (S && S.box === box) {
      S.frameFn = o.frame || S.frameFn;
      if (S.lost) revive(null);
      set(o);
      return true;
    }
    close();
    const layer = root.document.createElement("div");
    layer.className = "hell-kg-stage";
    layer.setAttribute("aria-hidden", "true");
    layer.setAttribute("data-mult", "1");
    box.insertBefore(layer, box.firstChild);
    S = {
      box: box, layer: layer, gl: null, raf: 0, frameFn: o.frame || null, still: wantStill(), dirty: true,
      theme: THEMES[o.theme] ? o.theme : "rain", char: o.char || "hero", mult: 1,
      lit: [1, 0, 0, 0, 0], warm: 0, t: 40, last: 0, w: 0, h: 0, level: 0,
      actor: null, feet: null, drops: [], landY: 0, pose: "idle", poseEnd: 0, poseT: 0,
      sparks: null, sparkAt: 0, sparkLive: 0, rip: new Float32Array(40), ripAt: 0, cards: [], timers: [], lastFx: -9,
      cam: null, mouse: [0, 0], look: [0, 0], shake: 0,
      times: [], frames: 0, sum: 0, worst: 0, draws: 0, slow: 0, cost: 0
    };
    try {
      start();
    } catch (err) {
      // No scene is never an error for the player: the CSS backdrop stays.
      if (root.console && root.console.warn) root.console.warn("Language Hell stage: " + (err && err.message));
      drop();
    }
    return true;
  }

  // Let go of the GPU, keep the backdrop.
  function drop() {
    if (!S) return;
    root.cancelAnimationFrame(S.raf);
    S.raf = 0;
    const gl = S.gl;
    S.gl = null;
    if (S.canvas) {
      S.canvas.removeEventListener("webglcontextlost", onLost);
      if (gl) {
        const ext = gl.getExtension("WEBGL_lose_context");
        if (ext && !gl.isContextLost()) ext.loseContext();
      }
      S.canvas.width = S.canvas.height = 1;
      S.canvas.remove();
      S.canvas = null;
    }
    S.layer.classList.remove("has-gl");
  }
  // The phone took the graphics away (another app needed them). The backdrop stands in until they come
  // back: on the old canvas when the browser says so, else on a new one, when the player is back or at
  // the next round.
  function onLost(e) {
    e.preventDefault();
    const cv = S && S.canvas;
    drop();
    if (!cv) return;
    S.lost = cv;
    cv.addEventListener("webglcontextrestored", onBack);
  }
  function onBack(e) {
    if (S && S.lost === e.target) revive(e.target);
  }
  function revive(cv) {
    S.lost.removeEventListener("webglcontextrestored", onBack);
    const old = S.lost;
    S.lost = null;
    // Nothing made for the old context is of use, and what was in the air is gone.
    S.glyphs = null;
    S.cards = [];
    S.sparkAt = S.sparkLive = S.last = S.w = 0;
    S.dirty = true;
    try {
      start(cv);
    } catch (err) {
      if (root.console && root.console.warn) root.console.warn("Language Hell stage: " + (err && err.message));
      drop();
    }
    // Not yet to be had: asked again later.
    if (S && !S.gl) {
      S.lost = old;
      old.addEventListener("webglcontextrestored", onBack);
    }
  }

  function close() {
    if (!S) return;
    lastStats = stats();
    drop();
    S.timers.forEach(clearTimeout);
    if (S.lost) S.lost.removeEventListener("webglcontextrestored", onBack);
    if (S.ro) S.ro.disconnect();
    root.document.removeEventListener("visibilitychange", S.onVis);
    S.box.removeEventListener("pointermove", S.onMove);
    S.layer.remove();
    S = null;
  }

  function start(back) {
    const cv = back || root.document.createElement("canvas");
    const gl = cv.getContext("webgl2", { alpha: false, antialias: true, depth: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
    if (!gl) return;
    S.canvas = cv;
    S.gl = gl;
    cv.addEventListener("webglcontextlost", onLost);
    const b = build();
    const P = S.P = {};
    Object.keys(SRC).forEach(function (k) { P[k] = program(gl, k); });

    const buf = function (data, target) {
      const x = gl.createBuffer();
      gl.bindBuffer(target || gl.ARRAY_BUFFER, x);
      gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return x;
    };
    // A vertex array: list of [buffer, stride in floats, per instance, [[name, size, offset], ...]].
    const vao = function (prog, parts, index) {
      const a = gl.createVertexArray();
      gl.bindVertexArray(a);
      parts.forEach(function (q) {
        gl.bindBuffer(gl.ARRAY_BUFFER, q[0]);
        q[3].forEach(function (f) {
          const loc = prog.a(f[0]);
          if (loc < 0) return;
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, f[1], gl.FLOAT, false, q[1] * 4, f[2] * 4);
          if (q[2]) gl.vertexAttribDivisor(loc, 1);
        });
      });
      if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      gl.bindVertexArray(null);
      return a;
    };
    const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const solid = [["aP", 3, 0], ["aN", 3, 3], ["aC", 3, 6], ["aL", 4, 9], ["aB", 2, 13]];
    const V = S.V = {};
    const ib = function (d) { gl.bindVertexArray(null); return buf(d, gl.ELEMENT_ARRAY_BUFFER); };
    V.sky = vao(P.sky, [[quad, 2, 0, [["aP", 2, 0]]]]);
    V.water = vao(P.water, [[quad, 2, 0, [["aP", 2, 0]]]]);
    V.mist = vao(P.mist, [[quad, 2, 0, [["aQ", 2, 0]]]]);
    V.card = vao(P.card, [[quad, 2, 0, [["aQ", 2, 0]]]]);
    V.solid = vao(P.solid, [[buf(b.v), STRIDE, 0, solid]], ib(b.i));
    V.nSolid = b.i.length;
    const j = jettyMesh();
    V.jetty = vao(P.solid, [[buf(j.v), STRIDE, 0, solid]], ib(j.i));
    V.nJetty = j.i.length;
    const sm = stoneMesh();
    V.stone = vao(P.solid, [[buf(sm.v), STRIDE, 0, solid]], ib(sm.i));
    V.nStone = sm.i.length;
    V.leaf = vao(P.leaf, [[quad, 2, 0, [["aQ", 2, 0]]], [buf(b.leaves), 13, 1, [["iP", 4, 0], ["iC", 4, 4], ["iL", 4, 8], ["iB", 1, 12]]]]);
    V.nLeaf = b.nLeaves;
    const lm = lanternMesh();
    const inst = buf(b.lamps);
    const im = [["iP", 4, 0], ["iC", 3, 4], ["iM", 4, 7]];
    V.lamp = vao(P.lamp, [[buf(lm.v), 7, 0, [["aP", 3, 0], ["aN", 3, 3], ["aV", 1, 6]]], [inst, 11, 1, im]], ib(lm.i));
    V.nLampI = lm.i.length;
    V.glow = vao(P.glow, [[quad, 2, 0, [["aQ", 2, 0]]], [inst, 11, 1, im]]);
    V.nLamp = b.nLamps;
    const r = rng(9), seeds = new Float32Array(110 * 4);
    for (let i = 0; i < seeds.length; i += 1) seeds[i] = r();
    V.bits = vao(P.bits, [[quad, 2, 0, [["aQ", 2, 0]]], [buf(seeds), 4, 1, [["iS", 4, 0]]]]);
    // Sparks live in a ring: the oldest give way.
    S.sparks = new Float32Array(SPARKS * 13);
    for (let i = 0; i < SPARKS; i += 1) { S.sparks[i * 13 + 9] = -99; S.sparks[i * 13 + 10] = 1; }
    S.sparkBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, S.sparkBuf);
    gl.bufferData(gl.ARRAY_BUFFER, S.sparks, gl.DYNAMIC_DRAW);
    V.spark = vao(P.spark, [[quad, 2, 0, [["aQ", 2, 0]]], [S.sparkBuf, 13, 1, [["iP", 3, 0], ["iV", 3, 3], ["iC", 3, 6], ["iT", 4, 9]]]]);

    const tex = function (cvs) {
      const x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (cvs) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cvs);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return x;
    };
    S.tex = tex;
    S.charTex = tex(charSheet(S.char));
    S.picTex = tex(picSheet());
    S.refTex = tex(null);
    S.refFb = gl.createFramebuffer();
    S.refRb = gl.createRenderbuffer();

    S.layer.appendChild(cv);
    kick();
    if (S.onVis) return;
    S.onVis = function () {
      if (!S || root.document.hidden) return;
      kick();
      const mine = S;
      // Back from another app: a moment for the browser to give the old context back by itself.
      if (S.lost) S.timers.push(setTimeout(function () { if (S === mine && S.lost && !root.document.hidden) revive(null); }, 1200));
    };
    root.document.addEventListener("visibilitychange", S.onVis);
    // The view leans a little after a mouse (never on touch, never in the still picture).
    S.onMove = function (e) {
      if (!S || S.still || e.pointerType !== "mouse" || !S.w) return;
      const q = S.rect;
      S.mouse = [clamp((e.clientX - q.left) / q.width * 2 - 1, -1, 1), clamp((e.clientY - q.top) / q.height * 2 - 1, -1, 1)];
    };
    S.box.addEventListener("pointermove", S.onMove, { passive: true });
    if (root.ResizeObserver) {
      S.ro = new root.ResizeObserver(function () { if (S) { S.w = 0; S.dirty = true; kick(); } });
      S.ro.observe(S.layer);
    }
    kick();
  }

  // --- Size, camera, screen to world --------------------------------------------------
  function resize() {
    const gl = S.gl;
    const r = S.rect = S.layer.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const q = LEVELS[S.level];
    const ratio = Math.min(q.dpr, root.devicePixelRatio || 1, Math.sqrt(MAX_PX / (r.width * r.height)));
    S.w = Math.max(2, Math.round(r.width * ratio));
    S.h = Math.max(2, Math.round(r.height * ratio));
    S.canvas.width = S.w;
    S.canvas.height = S.h;
    const mw = S.mw = Math.max(2, Math.round(S.w * q.mirror)), mh = S.mh = Math.max(2, Math.round(S.h * q.mirror));
    gl.bindTexture(gl.TEXTURE_2D, S.refTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, S.refRb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, mw, mh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.refFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, S.refTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, S.refRb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }

  function camera(dt) {
    const c = THEMES[S.theme].cam;
    if (!S.cam) S.cam = c.slice();
    // A new game glides to its own view.
    const k = S.still ? 1 : 1 - Math.exp(-dt * 1.6);
    for (let i = 0; i < 6; i += 1) S.cam[i] += (c[i] - S.cam[i]) * k;
    S.look[0] += (S.mouse[0] - S.look[0]) * (1 - Math.exp(-dt * 2.5));
    S.look[1] += (S.mouse[1] - S.look[1]) * (1 - Math.exp(-dt * 2.5));
    const t = S.still ? 0 : S.t;
    S.shake = Math.max(0, S.shake - dt * 2.2);
    const e = [S.cam[0] + Math.sin(t * 0.11) * 0.28 + S.look[0] * 0.38, S.cam[1] + Math.sin(t * 0.17) * 0.09 - S.look[1] * 0.14 + S.lit[4] * 0.25, S.cam[2] + Math.sin(t * 0.07) * 0.2];
    const at = [S.cam[3] + S.look[0] * 0.2, S.cam[4] + S.lit[4] * 0.45 + Math.sin(S.t * 26) * 0.05 * S.shake * S.shake, S.cam[5]];
    const f = norm([at[0] - e[0], at[1] - e[1], at[2] - e[2]]);
    const r = norm(cross(f, [0, 1, 0]));
    const u = cross(r, f);
    const asp = S.w / S.h;
    // Tall windows open the lens upward so the banks stay in the picture.
    const fy = clamp(2 * Math.atan(Math.tan(0.4) / Math.min(asp, 1.35) * 0.82), 0.72, 1.32);
    const view = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);
    S.eye = e;
    S.right = r;
    S.up = u;
    S.fwd = f;
    S.tan = Math.tan(fy / 2);
    S.asp = asp;
    S.vp = mul(perspective(fy, asp, 0.1, 160), view);
    // Inverse for the sky: only directions are needed, so build it from the axes.
    const T = S.tan;
    S.inv = new Float32Array([r[0] * T * asp, r[1] * T * asp, r[2] * T * asp, 0, u[0] * T, u[1] * T, u[2] * T, 0, 0, 0, 0, 0, f[0] + e[0], f[1] + e[1], f[2] + e[2], 1]);
  }
  // The ray through a point on the page.
  function ray(x, y) {
    const q = S.rect;
    const nx = ((x - q.left) / q.width * 2 - 1) * S.tan * S.asp, ny = (1 - (y - q.top) / q.height * 2) * S.tan;
    return [S.fwd[0] + S.right[0] * nx + S.up[0] * ny, S.fwd[1] + S.right[1] * nx + S.up[1] * ny, S.fwd[2] + S.right[2] * nx + S.up[2] * ny];
  }
  // How far along the view a point on the page meets the height y; at most far (a point near or over the horizon).
  function depthAt(x, py, y, near, far) {
    const d = ray(x, py);
    const k = d[1] < -0.01 ? (y - S.eye[1]) / d[1] : far;
    return clamp(k, near, far);
  }
  function pointAt(x, y, depth) {
    const d = ray(x, y);
    return [S.eye[0] + d[0] * depth, S.eye[1] + d[1] * depth, S.eye[2] + d[2] * depth];
  }
  // World units per page pixel at a depth.
  function unitsPerPx(depth) { return 2 * S.tan * depth / S.rect.height; }

  // --- Sparks ---------------------------------------------------------------------------
  const SPARKS = 900;
  function spark(p, v, c, life, size, pull, delay) {
    const i = S.sparkAt * 13;
    S.sparks.set([p[0], p[1], p[2], v[0], v[1], v[2], c[0], c[1], c[2], S.t + (delay || 0), life, size, pull || 0], i);
    S.sparkAt = (S.sparkAt + 1) % SPARKS;
    S.sparkDirty = true;
    S.sparkLive = Math.max(S.sparkLive, S.t + (delay || 0) + life);
  }
  function ball() {
    const u = Math.random() * 2 - 1, a = Math.random() * 6.283, k = Math.sqrt(1 - u * u);
    return [Math.cos(a) * k, u, Math.sin(a) * k];
  }
  function ripple(x, z, amp) {
    S.rip.set([x, z, S.t, amp], S.ripAt * 4);
    S.ripAt = (S.ripAt + 1) % 10;
  }
  // A firework: a slow flower of embers high over the river. It swells in, it never flashes.
  function firework(x, y, z, hue, size) {
    const pal = [[1, 0.62, 0.22], [1, 0.36, 0.42], [0.5, 0.75, 1], [0.7, 1, 0.55], [1, 0.82, 0.5]][hue % 5];
    const n = Math.round(84 * LEVELS[S.level].bits + 16);
    for (let i = 0; i < n; i += 1) {
      const d = ball(), s = (i % 4 === 0 ? 0.55 : 1) * size * (0.92 + Math.random() * 0.16);
      const c = i % 4 === 0 ? [1, 0.86, 0.62] : pal;
      spark([x, y, z], [d[0] * s, d[1] * s, d[2] * s], [c[0] * 0.85, c[1] * 0.85, c[2] * 0.85], 1.9 + Math.random() * 0.9, 0.2, 0.42);
    }
  }
  function later(ms, fn) {
    const mine = S;
    S.timers.push(setTimeout(function () { if (S === mine && S.gl && !S.still && !root.document.hidden) fn(); }, ms));
    if (S.timers.length > 40) S.timers.splice(0, 20);
  }

  // --- What the games call -------------------------------------------------------------
  function set(o) {
    if (!S || !o) return;
    if (o.theme && THEMES[o.theme] && o.theme !== S.theme) {
      S.theme = o.theme;
      S.dirty = true;
    }
    if (o.char && o.char !== S.char) {
      S.char = o.char;
      if (S.gl) {
        S.gl.deleteTexture(S.charTex);
        S.charTex = S.tex(charSheet(o.char));
      }
      S.dirty = true;
    }
    if (o.mult != null) {
      const n = clamp(o.mult | 0, 1, GROUPS);
      if (n !== S.mult) {
        const was = S.mult;
        S.mult = n;
        S.layer.setAttribute("data-mult", String(n));
        S.dirty = true;
        if (n > was && S.gl && !S.still) {
          if (n === GROUPS) peak();
          else {
            pose("cheer", 1100);
            if (S.feet) for (let i = 0; i < 14; i += 1) spark([S.feet[0] + (Math.random() - 0.5) * 0.9, S.feet[1] + 0.2, S.feet[2]], [(Math.random() - 0.5) * 1.2, 2 + Math.random() * 2.4, (Math.random() - 0.5)], [1, 0.62, 0.24], 0.9 + Math.random() * 0.5, 0.07, 0.6);
          }
        }
      }
    }
    kick();
  }
  // x5: every light on, sky lanterns let go, three slow fireworks over the hill.
  function peak() {
    pose("cheer", 2600);
    const w = Math.min(7, 5 * S.asp);
    [[0, -0.55, 8.4, 0], [720, 0.6, 9.2, 1], [1560, 0.02, 10.2, 4]].forEach(function (f) {
      later(f[0], function () { firework(f[1] * w, f[2], -17, f[3], 7.4); });
    });
  }
  function celebrate() {
    if (!S) return;
    pose("cheer", 60000);
    if (!S.gl || S.still) return;
    const w = Math.min(7.5, 5.4 * S.asp);
    for (let i = 0; i < 7; i += 1) (function (i) {
      later(250 + i * 950, function () { firework((i % 2 ? 1 : -1) * w * (0.35 + 0.5 * Math.random()), 7 + Math.random() * 3.4, -16, i, 6.6); });
    })(i);
  }
  function pose(p, ms) {
    if (!S) return;
    S.pose = p;
    S.poseT = S.t;
    S.poseEnd = root.performance.now() + (ms || 700);
    S.dirty = true;
    kick();
    // The still picture has no loop to put the pose back.
    if (S.still) {
      const mine = S;
      S.timers.push(setTimeout(function () { if (S === mine) { S.dirty = true; kick(); } }, (ms || 700) + 30));
    }
  }
  // The light a right answer lets go at a point on the page.
  function hit(x, y, o) {
    if (!S) return;
    o = o || {};
    if (S.pose !== "cheer" || S.poseEnd < root.performance.now() + 750) pose("cheer", 750);
    if (!S.gl || S.still || !S.vp || !S.w || x == null) return;
    const depth = o.depth || S.dropDepth || 7;
    const p = pointAt(x, y, depth);
    const k = unitsPerPx(depth) * 46;
    const n = Math.round((22 + 5 * S.mult) * LEVELS[S.level].bits + 8);
    for (let i = 0; i < n; i += 1) {
      const d = ball(), s = k * (2.6 + Math.random() * 3.4);
      const c = i % 3 ? [1, 0.6, 0.22] : [1, 0.86, 0.55];
      spark(p, [d[0] * s, d[1] * s + k * 1.3, d[2] * s], c, 0.5 + Math.random() * 0.55, k * (0.09 + Math.random() * 0.09), k * 3.4);
    }
    S.cards.push({ kind: "ring", p: p, t: S.t, life: 0.55, s: k * 1.8, c: [1, 0.68, 0.32] });
    S.cards.push({ kind: "halo", p: p, t: S.t, life: 0.5, s: k * 2.6, c: [1, 0.6, 0.25] });
    fx(p, k, o);
  }
  // A few embers where the brush is.
  function trail(x, y) {
    if (!S || !S.gl || S.still || !S.vp || !S.w || S.t - (S.trailAt || 0) < 0.03) return;
    S.trailAt = S.t;
    const p = pointAt(x, y, 7), k = unitsPerPx(7) * 46;
    for (let i = 0; i < 2; i += 1) {
      const d = ball();
      spark(p, [d[0] * k * 0.7, k * (0.5 + Math.random()), d[2] * k * 0.5], [1, 0.55 + Math.random() * 0.25, 0.2], 0.55 + Math.random() * 0.5, k * (0.06 + Math.random() * 0.05), k * 1.2);
    }
    kick();
  }
  // A sky lantern with a character written on it. Three pictures take turns, so one still in the sky
  // keeps its own.
  function glyphLantern(ch) {
    const cv = root.document.createElement("canvas");
    const z = Array.from(ch).length > 1 ? 2 : 1;
    cv.width = cv.height = 128 * z;
    const g = cv.getContext("2d");
    if (!g) return -1;
    g.scale(z, z);
    const gr = g.createLinearGradient(0, 14, 0, 116);
    gr.addColorStop(0, "#e8a04c");
    gr.addColorStop(0.55, "#ffd890");
    gr.addColorStop(1, "#fff4cc");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(36, 114);
    g.lineTo(92, 114);
    g.bezierCurveTo(116, 60, 112, 12, 64, 10);
    g.bezierCurveTo(16, 12, 12, 60, 36, 114);
    g.fill();
    g.fillStyle = "#5a2a1a";
    g.fillRect(36, 110, 56, 7);
    g.fillStyle = "#7a2208";
    // A word goes from top to bottom.
    const cs = Array.from(ch), size = Math.min(58, 86 / cs.length);
    g.font = "700 " + size + 'px "Noto Sans JP", sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    cs.forEach(function (c, i) { g.fillText(c, 64, (cs.length > 1 ? 60 : 63) + (i - (cs.length - 1) / 2) * size); });
    S.glyphs = S.glyphs || [null, null, null];
    S.glyphAt = ((S.glyphAt == null ? -1 : S.glyphAt) + 1) % 3;
    if (S.glyphs[S.glyphAt]) S.gl.deleteTexture(S.glyphs[S.glyphAt]);
    S.glyphs[S.glyphAt] = S.tex(cv);
    return S.glyphAt;
  }
  // A miss: the lights gutter, the character stumbles; a landed kana goes into the water.
  function miss(x, y, o) {
    if (!S) return;
    pose("hit", 650);
    if (!S.gl || S.still || !S.vp || !S.w) return;
    S.shake = 1;
    if (x == null || !o || !o.splash) {
      if (S.feet) ripple(S.feet[0] - 0.8, S.feet[2] - 0.6, 0.6);
      return;
    }
    const depth = S.dropDepth || 7;
    const p = pointAt(x, y, depth);
    p[1] = 0.05;
    const k = unitsPerPx(depth) * 46;
    for (let i = 0; i < 30; i += 1) {
      const a = Math.random() * 6.283, s = k * (0.5 + Math.random() * 1.5);
      spark(p, [Math.cos(a) * s, k * (3.4 + Math.random() * 4.2), Math.sin(a) * s], i % 4 ? [0.42, 0.55, 0.85] : [1, 0.55, 0.3], 0.95, k * (0.07 + Math.random() * 0.07), k * 11);
    }
    ripple(p[0], p[2], 1.5);
    later(190, function () { ripple(p[0], p[2], 0.9); });
  }

  // A sound goes out from a point on the page: three rings of light, one after another, and the
  // river trembles under it.
  function chime(x, y) {
    if (!S || !S.gl || S.still || !S.vp || !S.w) return;
    const depth = S.dropDepth || 7;
    const p = pointAt(x, y, depth), k = unitsPerPx(depth) * 46;
    for (let i = 0; i < 3; i += 1) S.cards.push({ kind: "ring", p: p, t: S.t + i * 0.2, life: 1.1, s: k * 2.7, c: [0.3, 0.46, 0.56] });
    [0, 220, 440].forEach(function (ms, i) { later(ms + 60, function () { ripple(S.eye[0] * 0.4 + (i - 1) * 0.5, -0.6 - i * 0.9, 1.1); }); });
    kick();
  }

  // The game's own touch: a koi leaps, cranes go up, a lantern is let go. One at a time.
  function fx(p, k, o) {
    const kind = THEMES[S.theme].fx;
    if (!kind || S.t - S.lastFx < 0.55) return;
    S.lastFx = S.t;
    const side = Math.random() < 0.5 ? -1 : 1;
    const from = S.feet || [0, 0.4, 2];
    if (kind === "koi") {
      const wide = Math.min(3.2, 2.1 * S.asp);
      const x = side * (wide * 0.45 + Math.random() * wide * 0.5) + S.eye[0] * 0.5, z = -1.2 - Math.random() * 2.4;
      S.cards.push({ kind: "koi", p: [x, 0, z], t: S.t, life: 1.15, s: 0.52, dir: -side, h: 1.5 + Math.random() * 0.5 });
      ripple(x + side * 0.9, z, 1);
      later(1000, function () { ripple(x - side * 0.9, z, 1.2); });
    } else if (kind === "crane" || kind === "butterfly") {
      const n = kind === "crane" ? 1 : 2;
      for (let i = 0; i < n; i += 1) S.cards.push({ kind: kind, p: [from[0], from[1] + 0.9, from[2] - 0.1], t: S.t + i * 0.12, life: 3.4, s: kind === "crane" ? 0.34 : 0.15, dir: from[0] > 0 ? -1 : 1, seed: Math.random() });
    } else if (kind === "lantern") {
      S.cards.push({ kind: "lantern", p: [from[0] + (from[0] > 0 ? -0.75 : 0.75), from[1] + 0.7, from[2] - 0.4], t: S.t, life: 6.5, s: 0.26, seed: Math.random() });
    } else if (kind === "glyph") {
      if (!o || !o.glyph) return;
      const n = glyphLantern(o.glyph);
      if (n < 0) return;
      S.cards = S.cards.filter(function (c) { return c.glyph !== n; });
      S.cards.push({ kind: "lantern", glyph: n, p: p, t: S.t + 0.05, life: 5.5, s: k * (o.glyph.length > 1 ? 2.2 : 1.5), seed: Math.random() });
    } else if (kind === "chime") {
      // The sound is caught: two small lanterns go up side by side, an echo of each other.
      for (let i = 0; i < 2; i += 1) S.cards.push({ kind: "lantern", p: [from[0] + (from[0] > 0 ? -0.6 : 0.6) * (1 + i), from[1] + 0.7, from[2] - 0.4 - i * 0.5], t: S.t + i * 0.35, life: 5.5, s: 0.22 - i * 0.05, seed: Math.random() });
    } else if (kind === "leaf") {
      for (let i = 0; i < 5; i += 1) S.cards.push({ kind: "leaf", p: p, t: S.t, life: 2.2, s: k * 0.3, seed: Math.random() });
    } else if (kind === "ring") {
      ripple(from[0] * 0.3, from[2] - 2.6, 1.3);
      later(240, function () { ripple(from[0] * 0.3, from[2] - 2.6, 1); });
    } else if (kind === "spark" && S.mult > 1) firework(side * Math.min(5.5, 4 * S.asp), 7.6 + Math.random() * 1.6, -15, Math.floor(Math.random() * 5), 3.2 + S.mult * 0.35);
  }

  function actor(r) {
    if (!S) return;
    const a = S.actor;
    if (a && r && a.on === r.on && (a.lift || 0) === (r.lift || 0) && Math.abs(a.x - r.x) < 0.5 && Math.abs(a.y - r.y) < 0.5 && Math.abs(a.h - r.h) < 0.5) return;
    S.actor = r;
    S.dirty = true;
  }
  function drops(list, landY) {
    if (!S) return;
    S.drops = list || [];
    S.landY = landY || 0;
  }

  // The stones in the river. Each sends a ring over the water now and then.
  function stones(list) {
    if (!S) return;
    const had = S.stones || [];
    if (list.length === had.length && list.every(function (s, i) {
      const o = had[i];
      return Math.abs(s.x - o.x) < 0.3 && Math.abs(s.y - o.y) < 0.3 && Math.abs(s.w - o.w) < 0.3 && s.sink === o.sink;
    })) return;
    S.stones = list;
    S.dirty = true;
  }
  // A stone's place in the world: p on the water, k its half width.
  function stoneAt(s) {
    let depth = depthAt(s.x, s.y, 0.12, 2.2, 40);
    let k = unitsPerPx(depth) * s.w / 2;
    // Its top is the point given.
    depth = depthAt(s.x, s.y, 0.2 * k, 2.2, 40);
    k = unitsPerPx(depth) * s.w / 2;
    const p = pointAt(s.x, s.y, depth);
    return [p[0], p[1] - 0.2 * k - (s.sink || 0) * 0.75 * k, p[2], k];
  }
  function splash(x, y, soft) {
    if (!S || !S.gl || S.still || !S.vp || !S.w || x == null) return;
    const depth = depthAt(x, y, 0.05, 2.2, 40);
    const p = pointAt(x, y, depth), k = unitsPerPx(depth) * 46;
    ripple(p[0], p[2], soft ? 0.5 : 1.3);
    if (!soft) later(260, function () { ripple(p[0], p[2], 0.8); });
    for (let i = 0; i < (soft ? 8 : 26); i += 1) {
      const a = Math.random() * 6.283, s = k * (0.9 + Math.random() * 1.2);
      spark([p[0] + Math.cos(a) * k * 0.7, 0.05, p[2] + Math.sin(a) * k * 0.6], [Math.cos(a) * s, k * (soft ? 1.2 + Math.random() : 2.6 + Math.random() * 3.4), Math.sin(a) * s], [0.4, 0.55, 0.85], 0.8, k * (0.05 + Math.random() * 0.06), k * 10);
    }
    kick();
  }

  // --- The picture ----------------------------------------------------------------------
  function kick() {
    if (S && S.gl && !S.raf && !root.document.hidden) S.raf = root.requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!S || !S.gl) return;
    S.raf = 0;
    if (root.document.hidden) {
      S.last = 0;
      return;
    }
    // A 120 Hz screen gets every other picture.
    if (S.last && now - S.last < 11) {
      kick();
      return;
    }
    // Nothing quick on show (only the river and the lanterns): 30 pictures a second are plenty.
    const quiet = !S.still && !S.drops.length && !S.cards.length && !(S.stones && S.stones.length) && S.sparkLive <= S.t && S.pose === "idle";
    if (quiet && S.last && now - S.last < 27) {
      kick();
      return;
    }
    const gap = S.last ? now - S.last : 16;
    S.gap = gap;
    const dt = Math.min(0.06, gap / 1000);
    S.last = now;
    if (S.frameFn) {
      try { S.frameFn(); } catch (err) { /* a round that just ended */ }
      if (!S || !S.gl) return;
    }
    if (!S.w && !resize()) {
      if (!S.still) kick();
      return;
    }
    const t0 = root.performance.now();
    if (!S.still) S.t += dt;
    let moving = false;
    for (let g = 1; g < GROUPS; g += 1) {
      const to = S.mult > g ? 1 : 0;
      if (S.lit[g] !== to) {
        const k = dt * (to ? 0.95 : 1.7);
        S.lit[g] = to ? Math.min(1, S.lit[g] + k) : Math.max(0, S.lit[g] - k);
        moving = true;
      }
    }
    S.warm = (S.lit[1] + S.lit[2] + S.lit[3] + S.lit[4]) / 4;
    if (S.pose !== "idle" && root.performance.now() > S.poseEnd) {
      S.pose = "idle";
      S.dirty = true;
    }
    if (!S.still || S.dirty || moving) {
      S.dirty = false;
      camera(dt);
      picture();
      // The painted backdrop stays until there is a first picture.
      S.layer.classList.add("has-gl");
      S.draws += 1;
    }
    const cost = root.performance.now() - t0;
    if (!S.still) measure(quiet ? gap / 2 : gap, cost);
    if (!S.still || moving || S.dirty) kick();
  }

  // Slow frames: step the quality down (never back up in the same round, so it cannot flicker).
  function measure(gap, cost) {
    S.frames += 1;
    if (S.frames < 12 || gap > 400) return; // shaders warming up, or back from another tab
    S.sum += gap;
    S.count = (S.count || 0) + 1;
    S.cost += cost;
    if (gap > S.worst) S.worst = gap;
    S.times.push(gap);
    if (S.times.length < 45) return;
    const list = S.times.slice().sort(function (a, b) { return a - b; });
    S.times.length = 0;
    const mid = list[Math.floor(list.length * 0.6)];
    S.slow = mid > 23 ? S.slow + 1 : 0;
    if (S.slow < 2) return;
    S.slow = 0;
    if (S.level < LEVELS.length - 1) {
      S.level += 1;
      S.w = 0;
    } else if (mid > 55) {
      // Even the smallest picture is slow here: hold it still.
      S.still = true;
      S.cards.length = 0;
      S.drops = [];
      S.dirty = true;
    }
  }

  function common(q, mirror) {
    const gl = S.gl, u = q.u, th = THEMES[S.theme];
    gl.useProgram(q.p);
    S.hor = S.hor || th.hor.slice();
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, S.vp);
    if (u.uCam) gl.uniform3fv(u.uCam, S.eye);
    if (u.uCamV) gl.uniform3fv(u.uCamV, S.eye);
    if (u.uHor) gl.uniform3fv(u.uHor, S.hor);
    if (u.uZen) gl.uniform3fv(u.uZen, S.zen);
    if (u.uWarm) gl.uniform1f(u.uWarm, S.warm);
    if (u.uLit) gl.uniform1fv(u.uLit, S.lit);
    if (u.uLitV) gl.uniform1fv(u.uLitV, S.lit);
    if (u.uT) gl.uniform1f(u.uT, S.t);
    if (u.uRight) gl.uniform3fv(u.uRight, S.right);
    if (u.uUp) gl.uniform3fv(u.uUp, S.up);
    if (u.uMirror) gl.uniform1f(u.uMirror, mirror ? 1 : 0);
    if (u.uEnc) gl.uniform1f(u.uEnc, mirror ? 1 : 0);
    return u;
  }

  function placeActor() {
    const a = S.actor;
    if (!a || !(a.h > 8)) {
      S.feet = null;
      return;
    }
    const DECK = 0.42;
    // Feet at or over the horizon: nowhere to stand (we would look at the jetty from below).
    if (ray(a.x, a.y)[1] > -0.06) {
      S.feet = null;
      return;
    }
    const depth = depthAt(a.x, a.y, a.on ? 0.12 : DECK, 2.2, 15);
    const p = pointAt(a.x, a.y, depth);
    S.feet = p;
    S.unit = unitsPerPx(depth) * a.h; // the character's height in the world
  }

  function picture() {
    const gl = S.gl, th = THEMES[S.theme];
    // The sky's colours glide between games too.
    const k = S.still ? 1 : 0.03;
    if (!S.hor) { S.hor = th.hor.slice(); S.zen = th.zen.slice(); }
    for (let i = 0; i < 3; i += 1) {
      S.hor[i] += (th.hor[i] - S.hor[i]) * k;
      S.zen[i] += (th.zen[i] - S.zen[i]) * k;
    }
    placeActor();
    if (S.sparkDirty) {
      gl.bindBuffer(gl.ARRAY_BUFFER, S.sparkBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, S.sparks);
      S.sparkDirty = false;
    }
    S.cards = S.cards.filter(function (c) { return S.t - c.t < c.life; });
    // The falling lights keep one distance from the lens, the one where their foot line meets the water.
    if (S.drops.length && S.landY) S.dropDepth = depthAt(S.rect.left + S.rect.width / 2, S.landY, 0, 3, 16);

    // The river's mirror is redrawn every other picture: under the waves nobody can tell.
    S.odd = !S.odd;
    if (S.odd || S.still || S.draws < 2 || S.gap > 25) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, S.refFb);
      gl.viewport(0, 0, S.mw, S.mh);
      scene(true);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, S.w, S.h);
    scene(false);
  }

  function scene(mirror) {
    const gl = S.gl, V = S.V, P = S.P;
    let u;
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);

    u = common(P.solid, mirror);
    gl.uniform4f(u.uMove, 0, 0, 0, 1);
    gl.bindVertexArray(V.solid);
    gl.drawElements(gl.TRIANGLES, V.nSolid, gl.UNSIGNED_INT, 0);
    const js = S.feet ? S.unit / 1.45 : 0;
    const rocks = S.stones || [];
    if (rocks.length) {
      gl.bindVertexArray(V.stone);
      rocks.forEach(function (s, i) {
        const q = stoneAt(s);
        gl.uniform4f(u.uMove, q[0], q[1], q[2], q[3]);
        gl.drawElements(gl.TRIANGLES, V.nStone, gl.UNSIGNED_INT, 0);
        if (!mirror && !S.still && !s.sink && Math.floor(S.t * 0.9 + i * 0.37) !== Math.floor((S.t - S.gap / 1000) * 0.9 + i * 0.37)) ripple(q[0], q[2], 0.2);
      });
    }
    const onStone = !!(S.actor && S.actor.on);
    if (S.feet && !onStone) {
      gl.uniform4f(u.uMove, S.feet[0], S.feet[1], S.feet[2], js);
      gl.bindVertexArray(V.jetty);
      gl.drawElements(gl.TRIANGLES, V.nJetty, gl.UNSIGNED_INT, 0);
    }

    common(P.lamp, mirror);
    gl.bindVertexArray(V.lamp);
    gl.drawElementsInstanced(gl.TRIANGLES, V.nLampI, gl.UNSIGNED_SHORT, 0, V.nLamp);

    common(P.leaf, mirror);
    if (!mirror) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(V.leaf);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, V.nLeaf);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

    u = common(P.sky, mirror);
    gl.uniformMatrix4fv(u.uInv, false, S.inv);
    gl.bindVertexArray(V.sky);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!mirror) {
      u = common(P.water, false);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, S.refTex);
      gl.uniform1i(u.uRef, 0);
      gl.uniform4fv(u.uRip, S.rip);
      gl.bindVertexArray(V.water);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // Everything see-through from here, colours already multiplied by their alpha.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);

    if (!mirror) {
      u = common(P.mist, false);
      gl.bindVertexArray(V.mist);
      [[2, 0.9, -36, 2.6], [-3, 0.6, -27, 2], [4, 0.5, -17, 1.5], [-2, 0.35, -9.5, 1.05]].forEach(function (a) {
        gl.uniform4f(u.uAt, a[0], a[1], a[2], a[3]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    }

    common(P.glow, mirror);
    gl.bindVertexArray(V.glow);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, V.nLamp);

    if (!mirror) {
      const kind = { petals: 0, leaves: 1, fireflies: 2, swarm: 3, embers: 4 }[THEMES[S.theme].bits] || 0;
      u = common(P.bits, false);
      gl.uniform1f(u.uKind, kind);
      gl.bindVertexArray(V.bits);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round((kind < 2 ? 60 : kind === 3 ? 90 : 50) * LEVELS[S.level].bits * (1 + S.lit[4] * 0.2)));
    }

    cards(mirror, js);

    if (S.sparkLive > S.t) {
      common(P.spark, mirror);
      gl.bindVertexArray(V.spark);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, SPARKS);
    }
    gl.depthMask(true);
    gl.bindVertexArray(null);
  }

  // The character, the falling lights and the small creatures.
  function cards(mirror, js) {
    const gl = S.gl;
    const u = common(S.P.card, mirror);
    gl.bindVertexArray(S.V.card);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uTex, 0);
    const put = function (p, w, h, turn, uv, tint, mode) {
      gl.uniform4f(u.uAt, p[0], p[1], p[2], 0);
      gl.uniform4f(u.uBox, w, h, turn, 0);
      gl.uniform4f(u.uUv, uv[0], uv[1], uv[2], uv[3]);
      gl.uniform4f(u.uTint, tint[0], tint[1], tint[2], tint[3]);
      gl.uniform1f(u.uMode, mode);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const NO = [0, 0, 1, 1];
    // The falling lights: a warm halo behind each kana, a tail above it, and both in the river.
    if (S.drops.length && S.dropDepth && !S.still) {
      const px = unitsPerPx(S.dropDepth);
      S.drops.forEach(function (d) {
        const p = pointAt(d.x, d.y, S.dropDepth);
        const c = d.near ? [1, 0.3, 0.16] : [1, 0.6, 0.24];
        const r = px * d.w * 1.5;
        put(p, r, r, 0, NO, [c[0], c[1], c[2], mirror ? 0.95 : 0.62], 1);
        for (let i = 1; i < 4; i += 1) {
          const q = pointAt(d.x, d.y - d.w * 0.42 * i, S.dropDepth);
          put(q, r * (0.62 - i * 0.12), r * (0.8 - i * 0.1), 0, NO, [c[0], c[1], c[2], 0.3 / i], 1);
        }
      });
    }
    const pic = function (i) { return [(i + 0.004) / 7, 0.004, 0.992 / 7, 0.992]; };
    gl.bindTexture(gl.TEXTURE_2D, S.picTex);
    S.cards.forEach(function (c) {
      const a = S.t - c.t, q = a / c.life;
      if (a < 0) return;
      if (c.kind === "ring") {
        const r = c.s * (0.35 + 1.3 * (1 - Math.pow(1 - q, 2.4)));
        put(c.p, r, r, 0, NO, [c.c[0], c.c[1], c.c[2], 0.75 * (1 - q) * Math.min(1, a * 14)], 2);
      } else if (c.kind === "halo") {
        put(c.p, c.s, c.s, 0, NO, [c.c[0], c.c[1], c.c[2], 0.55 * (1 - q) * Math.min(1, a * 12)], 1);
      } else if (c.kind === "koi") {
        const x = c.p[0] + c.dir * (q * 2 - 1) * 0.9, y = c.h * 4 * q * (1 - q) - 0.12;
        const turn = Math.atan2(c.h * 4 * (1 - 2 * q), 1.8 * c.dir);
        const f = c.dir > 0 ? c.s : c.s;
        put([x, y, c.p[2]], f, c.dir > 0 ? c.s : -c.s, turn, pic(PIC.koi), [0.95 + S.warm * 0.1, 0.9, 0.9, Math.min(1, a * 9, (c.life - a) * 9)], 0);
      } else if (c.kind === "crane" || c.kind === "butterfly") {
        const fly = c.kind === "butterfly";
        const w = c.seed * 6.283;
        const p = [c.p[0] + c.dir * (a * (fly ? 0.5 : 1.25)) + Math.sin(a * 2.6 + w) * (fly ? 0.28 : 0.1), c.p[1] + a * (fly ? 0.62 : 0.8) + Math.sin(a * 3.3 + w) * 0.12, c.p[2] - a * (fly ? 0.4 : 1.5)];
        const up = Math.sin(a * (fly ? 17 : 9) + w) > 0;
        const al = Math.min(1, a * 4, (c.life - a) * 1.6);
        put(p, fly ? c.s : c.s * c.dir, c.s, fly ? Math.sin(a * 2 + w) * 0.4 : 0.22 * c.dir, pic(fly ? (up ? PIC.flyOpen : PIC.flyShut) : up ? PIC.craneUp : PIC.craneDown), [1, 0.95, 0.92, al], 0);
      } else if (c.kind === "lantern") {
        const p = [c.p[0] + Math.sin(a * 0.8 + c.seed * 6) * 0.25, c.p[1] + a * 0.75 + a * a * 0.04, c.p[2] - a * 0.8];
        const al = Math.min(1, a * 3, (c.life - a) * 0.8);
        put(p, c.s * 4, c.s * 4, 0, NO, [1, 0.55, 0.22, 0.42 * al], 1);
        const own = c.glyph != null;
        gl.bindTexture(gl.TEXTURE_2D, own ? S.glyphs[c.glyph] : S.picTex);
        // The mirror's cards are upside down already: a written one keeps its own way up there too.
        put(p, c.s, c.s, Math.sin(a * 1.3) * 0.08, own ? NO : pic(PIC.lantern), [1, 1, 1, al], 0);
        if (own) gl.bindTexture(gl.TEXTURE_2D, S.picTex);
      } else if (c.kind === "leaf") {
        const an = c.seed * 40 + a * (2 + c.seed), r = c.s * (3 + a * 5);
        const p = [c.p[0] + Math.cos(an) * r, c.p[1] + Math.sin(an * 0.7) * r * 0.4 + a * 0.7 - a * a * 0.3, c.p[2] + 0.1 + Math.sin(an) * r * 0.3];
        put(p, c.s * (0.35 + 0.65 * Math.abs(Math.cos(a * 4 + c.seed * 9))), c.s, a * 2 + c.seed * 9, pic(PIC.leaf), [0.95, 0.9, 0.9, Math.min(1, a * 6, (c.life - a) * 1.6)], 0);
      }
    });

    if (!S.feet) return;
    // The jetty's lamp: a paper lantern and its glow.
    if (!(S.actor && S.actor.on)) {
    const lp = [S.feet[0] + 1.36 * js, S.feet[1] + 1.34 * js, S.feet[2] - 0.3 * js];
    put(lp, 0.17 * js, 0.22 * js, S.still ? 0 : Math.sin(S.t * 1.2) * 0.07, pic(PIC.lantern), [1, 0.96, 0.9, 1], 0);
    put(lp, 1.15 * js, 1.15 * js, 0, NO, [1, 0.52, 0.2, 0.5], 1);
    }
    // The character. The figure is 36 of the cell's 42 units tall, its feet 3 above the cell's foot.
    const a = S.t - S.poseT;
    let fr = S.still ? 0 : Math.floor(S.t * 2) % 2;
    let hop = 0, lean = 0;
    if (S.pose === "cheer") {
      fr = S.still ? 3 : 2 + Math.floor(a * 5) % 2;
      hop = S.still ? 0 : Math.abs(Math.sin(a * 7.8)) * 0.17 * Math.max(0.35, 1 - a * 0.25);
    } else if (S.pose === "hit") {
      fr = 4;
      lean = S.still ? -0.12 : Math.sin(a * 17) * 0.17 * Math.max(0, 1 - a * 1.7) - 0.1;
    }
    if (S.actor && S.actor.lift) hop = S.actor.lift;
    const hh = S.unit * CELL_H / 34, hw = hh * CELL_W / CELL_H;
    const base = [S.feet[0], S.feet[1] + hh * (0.5 - 3 / CELL_H) + hop * S.unit, S.feet[2] + 0.02];
    // Night on the figure; the lamp and the festival warm it.
    const w = S.warm;
    gl.bindTexture(gl.TEXTURE_2D, S.charTex);
    put(base, hw / 2, hh / 2, lean, [fr / POSES.length, 0, 1 / POSES.length, 1], [0.94 + w * 0.12, 0.86 + w * 0.1, 0.84 + w * 0.02, 1], 0);
  }

  function stats() {
    if (!S) return lastStats;
    return {
      gl: !!S.gl, still: S.still, level: S.level, frames: S.frames, draws: S.draws, w: S.w, h: S.h, mult: S.mult, theme: S.theme,
      avg: S.count ? S.sum / S.count : 0, cost: S.count ? S.cost / S.count : 0, worst: S.worst, lit: S.lit.slice()
    };
  }

  root.LANGUAGE_HELL_STAGE = {
    THEMES: THEMES,
    open: open,
    close: close,
    set: set,
    actor: actor,
    drops: drops,
    hit: hit,
    miss: miss,
    chime: chime,
    trail: trail,
    stones: stones,
    splash: splash,
    pose: pose,
    celebrate: celebrate,
    isOpen: function () { return !!S; },
    hasGl: function () { return !!(S && S.gl); },
    isStill: function () { return S ? S.still : wantStill(); },
    stats: stats
  };
})(typeof window !== "undefined" ? window : globalThis);
