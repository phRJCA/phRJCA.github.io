/* Language Hell: how the village looks. An evening village between a forest and a lake, with a
   brook round it. Only drawing: the map, what blocks the way and the saves are not touched.

   The ground is painted in large pieces, once, and then copied; every house and tree is one
   picture. Two villages on the same map: the Japanese one (tiled roofs, paper windows, cherry
   and pine) and the English one (timber frames, slate, oak and birch).

   Units: 1 tile = 64 x 32 px on the screen before zoom, z = px upwards. */
(function () {
  "use strict";

  const TW = 64;
  const TH = 32;
  const CW = 128; // a piece of ground, in units
  const CH = 128;

  // Where the brook runs, in tiles: in from the forest, round the houses, out to the lake.
  const BROOK = [
    [22.6, -7], [21.9, -1], [22.5, 5], [21.4, 10], [21.7, 13.6], [19.2, 15.2], [15.4, 15.1], [13, 16.2],
    [12.4, 18.6], [12.7, 21.4], [12.3, 24.6], [12.8, 27.4], [15.4, 29.3], [19.6, 29.2], [23.6, 30.6], [27.4, 30.2],
    [31, 32.6], [34, 35.4], [37.4, 38.4], [42.5, 41.5]
  ];
  const BROOK_W = 0.42;

  const LOOK = {
    ja: {
      grass: [[58, 104, 66], [84, 128, 70], [44, 86, 64]], path: [186, 166, 136], pathDark: [142, 122, 98],
      stone: ["#b9b2a6", "#a69f96", "#c7bda9", "#9a958f"], seam: "#5d5144", cell: 3,
      flowers: ["#f6f1ff", "#c9a4e6", "#f5a9c4"], petals: ["#ffc4d9", "#f59dbd", "#ffe3ee"],
      trees: ["sakura", "pine", "maple", "pine", "sakura"], wild: ["pine", "pine", "bamboo", "maple", "sakura", "pine"]
    },
    en: {
      grass: [[66, 116, 58], [98, 138, 62], [46, 92, 56]], path: [184, 158, 118], pathDark: [136, 110, 80],
      stone: ["#b3a68f", "#9d927f", "#c3b598", "#8f8778"], seam: "#584a38", cell: 4,
      flowers: ["#fff6da", "#e4574a", "#7f8ff0"], petals: ["#e0a13c", "#c96a2c", "#f0cf6a"],
      trees: ["oak", "birch", "fir", "oak", "apple"], wild: ["fir", "oak", "fir", "birch", "oak", "fir"]
    }
  };

  function create(k) {
    const ctx = k.ctx;
    const canvas = k.canvas;
    const KIND = k.KIND;
    const hash = k.hash;
    const rngOf = k.rngOf;
    const poly = k.poly;
    const tone = k.tone;
    const glow = k.glow;
    let v = null;
    let level = null;
    let ja = true;
    let L = LOOK.ja;
    let brook = null; // the brook as many short pieces, with the way along it
    let near9 = [];
    let warmZ = 0;
    let todo = [];
    let ducks = 0;
    let pieces = {}; // painted ground
    let pieceZ = 0;
    let wild = null; // the trees of the forest edge
    let back = null; // sky and hills

    const X = function (x, y) { return (x - y) * (TW / 2) + v.ox; };
    const Y = function (x, y) { return (x + y) * (TH / 2) + v.oy; };
    const at = function (x, y, z) { return [(x - y) * (TW / 2), (x + y) * (TH / 2) - (z || 0)]; };
    const lerp = function (a, b, t) { return a + (b - a) * t; };
    const lerp3 = function (a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
    const smooth = function (a, b, t) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    function noise(x, y, n) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const fx = x - ix;
      const fy = y - iy;
      const u = fx * fx * (3 - 2 * fx);
      const w = fy * fy * (3 - 2 * fy);
      return lerp(lerp(hash(ix, iy, n), hash(ix + 1, iy, n), u), lerp(hash(ix, iy + 1, n), hash(ix + 1, iy + 1, n), u), w);
    }
    function kindAt(x, y) { return level.kind[y] ? level.kind[y][x] : undefined; }
    function paved(x, y) {
      const c = kindAt(x, y);
      return c === KIND.floor || c === KIND.door || c === KIND.stairsDown || c === KIND.pillar;
    }

    // --- The brook -----------------------------------------------------------------------------
    function makeBrook() {
      const out = [];
      const p = BROOK;
      let len = 0;
      for (let i = 0; i < p.length - 1; i += 1) {
        const a = p[Math.max(0, i - 1)];
        const b = p[i];
        const c = p[i + 1];
        const d = p[Math.min(p.length - 1, i + 2)];
        const n = 8;
        for (let j = 0; j < n; j += 1) {
          const t = j / n;
          const f = function (q) {
            return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
          };
          const q = { x: f(0), y: f(1), len: 0 };
          if (out.length) len += Math.hypot(q.x - out[out.length - 1].x, q.y - out[out.length - 1].y);
          q.len = len;
          out.push(q);
        }
      }
      brook = { p: out, len: len };
      // The ducks keep to the water below the bridges.
      ducks = 0;
      out.forEach(function (q) { if (q.y < 27.6 && q.x < 14) ducks = q.len; });
    }
    function brookNear(x, y, list) {
      let best = 99;
      for (let i = 0; i < list.length; i += 1) {
        const a = brook.p[list[i]];
        const b = brook.p[list[i] + 1];
        const ux = b.x - a.x;
        const uy = b.y - a.y;
        const t = Math.max(0, Math.min(1, ((x - a.x) * ux + (y - a.y) * uy) / (ux * ux + uy * uy)));
        const d = Math.hypot(x - a.x - ux * t, y - a.y - uy * t);
        if (d < best) best = d;
      }
      return best;
    }
    function brookAt(s) {
      const p = brook.p;
      let lo = 0;
      let hi = p.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (p[m].len <= s) lo = m; else hi = m;
      }
      const t = (s - p[lo].len) / Math.max(1e-6, p[hi].len - p[lo].len);
      return { x: lerp(p[lo].x, p[hi].x, t), y: lerp(p[lo].y, p[hi].y, t), dx: p[hi].x - p[lo].x, dy: p[hi].y - p[lo].y };
    }
    // How far into the lake (tiles past its shore; below 0: land).
    function lakeAt(x, y) {
      if (x < 39 && y < 39) return -1.7;
      return Math.max(x, y) - 40.7 - noise(x * 0.35, y * 0.35, 61) * 1.6;
    }
    function wet(x, y) {
      const list = [];
      for (let i = 0; i < brook.p.length - 1; i += 1) if (Math.abs(brook.p[i].x - x) < 2 && Math.abs(brook.p[i].y - y) < 2) list.push(i);
      return list.length ? brookNear(x, y, list) < BROOK_W : false;
    }

    // --- The ground ----------------------------------------------------------------------------
    // How far a point is from the paving (0 inside it).
    function pathDist(x, y) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      if (paved(ix, iy)) return 0;
      let d = 9;
      for (let j = -1; j <= 1; j += 1) {
        for (let i = -1; i <= 1; i += 1) {
          if (!paved(ix + i, iy + j)) continue;
          const dx = i < 0 ? x - ix : i > 0 ? ix + 1 - x : 0;
          const dy = j < 0 ? y - iy : j > 0 ? iy + 1 - y : 0;
          d = Math.min(d, Math.hypot(dx, dy));
        }
      }
      return d;
    }
    // The nine tiles round one: 0 no paving, 1 some, 2 nothing but paving. Asked for every dot.
    function around(ix, iy) {
      const key = (iy + 20) * 100 + ix + 20;
      if (near9[key] === undefined) {
        let n = 0;
        for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) if (paved(ix + i, iy + j)) n += 1;
        near9[key] = n === 9 ? 2 : n ? 1 : 0;
      }
      return near9[key];
    }
    // How deep inside the paving (tiles from its nearest edge, up to 1).
    function pathDeep(x, y) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const at9 = around(ix, iy);
      if (!at9) return -9;
      if (at9 === 2) return 1;
      if (!paved(ix, iy)) return -pathDist(x, y);
      let d = 1;
      for (let j = -1; j <= 1; j += 1) {
        for (let i = -1; i <= 1; i += 1) {
          if (paved(ix + i, iy + j) || kindAt(ix + i, iy + j) === KIND.building) continue;
          const dx = i < 0 ? x - ix : i > 0 ? ix + 1 - x : 0;
          const dy = j < 0 ? y - iy : j > 0 ? iy + 1 - y : 0;
          d = Math.min(d, Math.hypot(dx, dy));
        }
      }
      return d;
    }
    function paintPiece(cx, cy) {
      const X0 = cx * CW;
      const Y0 = cy * CH;
      const c = document.createElement("canvas");
      c.width = Math.ceil(CW * pieceZ) + 1;
      c.height = Math.ceil(CH * pieceZ) + 1;
      const g = c.getContext("2d");
      // Tiles this piece shows.
      const s0 = Math.floor(Y0 / 16) - 3;
      const s1 = Math.ceil((Y0 + CH) / 16) + 3;
      const d0 = Math.floor(X0 / 32) - 3;
      const d1 = Math.ceil((X0 + CW) / 32) + 3;
      const near = [];
      for (let i = 0; i < brook.p.length - 1; i += 1) {
        const s = brook.p[i].x + brook.p[i].y;
        const d = brook.p[i].x - brook.p[i].y;
        if (s > s0 && s < s1 && d > d0 && d < d1) near.push(i);
      }
      // 1. Colours: meadow, trodden earth, water. One dot a unit, then stretched.
      const pad = 2;
      const W = CW + pad * 2;
      const H = CH + pad * 2;
      const b = document.createElement("canvas");
      b.width = W;
      b.height = H;
      const bg = b.getContext("2d");
      const img = bg.createImageData(W, H);
      const px = img.data;
      const G = L.grass;
      // For every square of 16 dots, the bits of the brook that matter there.
      const segs = [];
      if (near.length) {
        for (let j = 0; j * 16 < H; j += 1) {
          for (let i = 0; i * 16 < W; i += 1) {
            const wx = X0 + i * 16 + 8 - pad;
            const wy = Y0 + j * 16 + 8 - pad;
            const x = wx / TW + wy / TH;
            const y = wy / TH - wx / TW;
            const own = near.filter(function (n) { return brookNear(x, y, [n]) < 1.25; });
            segs[j * 20 + i] = own.length ? own : null;
          }
        }
      }
      let o = 0;
      for (let j = 0; j < H; j += 1) {
        for (let i = 0; i < W; i += 1, o += 4) {
          const wx = X0 + i - pad;
          const wy = Y0 + j - pad;
          const x = wx / TW + wy / TH;
          const y = wy / TH - wx / TW;
          const land = x > 0 && y > 0 ? 9 : Math.min(x, y) + 5.5 + noise(x * 0.8, y * 0.8, 9) * 1.5;
          if (land < 0) continue;
          const n1 = noise(x * 0.22, y * 0.22, 1);
          const n2 = noise(x * 0.9, y * 0.9, 2);
          const n3 = noise(x * 3.1, y * 3.1, 3);
          const n4 = noise(x * 9, y * 9, 4);
          const m = n1 * 0.6 + n2 * 0.4;
          const A = m < 0.5 ? G[2] : G[0];
          const B = m < 0.5 ? G[0] : G[1];
          const f = m < 0.5 ? m * 2 : m * 2 - 1;
          const lit = 0.86 + n3 * 0.2 + n4 * 0.1;
          let r = lerp(A[0], B[0], f) * lit;
          let gg = lerp(A[1], B[1], f) * lit;
          let bb = lerp(A[2], B[2], f) * lit;
          // The forest floor beyond the fence.
          const out = smooth(2.2, -1.5, Math.min(x, y));
          if (out) { r = lerp(r, 34, out * 0.7); gg = lerp(gg, 56, out * 0.7); bb = lerp(bb, 48, out * 0.7); }
          const wob = (n3 - 0.5) * 0.3 + (n4 - 0.5) * 0.12;
          const deep = pathDeep(x, y) + wob;
          const p = smooth(-0.16, 0.02, deep);
          if (p) {
            const e = L.path;
            const q = L.pathDark;
            const h = 0.35 + n2 * 0.4 + n4 * 0.25;
            const rim = 1 - 0.3 * smooth(0.12, -0.14, deep);
            r = lerp(r, lerp(q[0], e[0], h) * rim, p);
            gg = lerp(gg, lerp(q[1], e[1], h) * rim, p);
            bb = lerp(bb, lerp(q[2], e[2], h) * rim, p);
          }
          // Water: a wet bank, then shallows, then deep blue.
          let depth = -1;
          const some = near.length ? segs[(j >> 4) * 20 + (i >> 4)] : null;
          if (some) depth = BROOK_W - brookNear(x, y, some) + wob * 0.3;
          const lake = lakeAt(x, y) * 0.7 + wob * 0.4;
          if (lake > depth) depth = lake;
          if (depth > -0.22) {
            const bank = smooth(-0.22, -0.03, depth);
            r = lerp(r, 96, bank * 0.75); gg = lerp(gg, 86, bank * 0.75); bb = lerp(bb, 70, bank * 0.75);
            const w = smooth(-0.02, 0.07, depth);
            const dd = smooth(0.02, 0.5, depth);
            const wave = 0.9 + n3 * 0.12 + n4 * 0.08;
            r = lerp(r, lerp(118, 62, dd) * wave, w); gg = lerp(gg, lerp(172, 124, dd) * wave, w); bb = lerp(bb, lerp(168, 150, dd) * wave, w);
          }
          px[o] = r;
          px[o + 1] = gg;
          px[o + 2] = bb;
          px[o + 3] = 255 * smooth(0, 0.5, land);
        }
      }
      bg.putImageData(img, 0, 0);
      g.scale(pieceZ, pieceZ);
      g.imageSmoothingQuality = "high";
      g.drawImage(b, -pad, -pad);
      g.translate(-X0, -Y0);
      const each = function (fn) {
        for (let s = s0; s <= s1; s += 1) {
          for (let d = d0; d <= d1; d += 1) {
            if ((s + d) & 1) continue;
            const x = (s + d) / 2;
            const y = (s - d) / 2;
            if (x > -7 && y > -7 && x < 46 && y < 46) fn(x, y);
          }
        }
      };
      // 2. Paving: stones that fit each other, fewer towards the edge.
      const N = L.cell;
      const corner = function (i, j) {
        const row = ja ? 0 : (j & 1) * 0.5;
        return at((i + row + (hash(i, j, 21) - 0.5) * 0.5) / N, (j + (hash(i, j, 22) - 0.5) * 0.5) / N);
      };
      const stones = {};
      const add = function (key, fn) { (stones[key] = stones[key] || new Path2D()); fn(stones[key]); };
      each(function (x, y) {
        if (!paved(x, y)) return;
        for (let j = 0; j < N; j += 1) {
          for (let i = 0; i < N; i += 1) {
            const I = x * N + i;
            const J = y * N + j;
            const mx = x + (i + 0.5) / N;
            const my = y + (j + 0.5) / N;
            const deep = pathDeep(mx, my);
            const r = hash(I, J, 23);
            if (r > 0.45 + deep * 1.9 || r > 0.97) continue;
            if (near.length && brookNear(mx, my, near) < BROOK_W + 0.12) continue;
            const q = [corner(I, J), corner(I + 1, J), corner(I + 1, J + 1), corner(I, J + 1)];
            const mid = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
            // Rings of lighter stone round the well.
            const ring = Math.hypot(mx - 20, my - 23);
            const light = ring < 4 ? 0.5 + 0.5 * Math.sin(ring * 4.2) : 0.4;
            const col = Math.floor(hash(I, J, 24) * 2 + light * 2.2) % 4;
            const shape = function (dy, f) {
              return function (path) {
                const w = q.map(function (e) { return [mid[0] + (e[0] - mid[0]) * f, mid[1] + (e[1] - mid[1]) * f + dy]; });
                for (let n = 0; n < 4; n += 1) {
                  const a = w[n];
                  const e = w[(n + 1) % 4];
                  const z = w[(n + 2) % 4];
                  if (!n) path.moveTo(a[0] * 0.2 + e[0] * 0.8, a[1] * 0.2 + e[1] * 0.8);
                  path.quadraticCurveTo(e[0], e[1], e[0] * 0.8 + z[0] * 0.2, e[1] * 0.8 + z[1] * 0.2);
                  path.lineTo(e[0] * 0.2 + z[0] * 0.8, e[1] * 0.2 + z[1] * 0.8);
                }
                path.closePath();
              };
            };
            add("a", shape(0.9, 0.95));
            add("b" + col, shape(0, 0.9));
            add("c", shape(-0.5, 0.62));
          }
        }
      });
      if (stones.a) {
        g.globalAlpha = 0.75;
        g.fillStyle = L.seam;
        g.fill(stones.a);
        g.globalAlpha = 1;
        for (let n = 0; n < 4; n += 1) if (stones["b" + n]) { g.fillStyle = L.stone[n]; g.fill(stones["b" + n]); }
        g.fillStyle = "rgba(255,248,230,0.13)";
        g.fill(stones.c);
      }
      // 3. Grass blades and flowers, growing over the edges.
      const blades = {};
      const blade = function (n, x0, y0, lean, tall) {
        const p = blades[n] = blades[n] || new Path2D();
        p.moveTo(x0, y0);
        p.quadraticCurveTo(x0 + lean * 0.2, y0 - tall * 0.6, x0 + lean, y0 - tall);
      };
      const dots = [];
      each(function (x, y) {
        const rnd = rngOf(x * 97 + y * 1013 + 5000);
        const drift = noise(x * 0.45, y * 0.45, 31);
        for (let n = 0; n < 15; n += 1) {
          const fx = x + rnd();
          const fy = y + rnd();
          const a = rnd();
          const e = rnd();
          if (Math.min(fx, fy) < -4.5 || lakeAt(fx, fy) > -0.35) continue;
          const pd = pathDist(fx, fy);
          if (pd < 0.05 && !(pathDeep(fx, fy) < 0.1 && a < 0.5)) continue;
          if (near.length && brookNear(fx, fy, near) < BROOK_W + 0.06) continue;
          const q = at(fx, fy);
          const edge = pd < 0.3 ? 1.35 : 1;
          const tuft = Math.floor(e * 4);
          for (let m = -1; m <= 1; m += 1) blade(tuft, q[0] + m * 0.9, q[1], m * 1.5 + (a - 0.5) * 2.4, (2.2 + e * 3.4) * edge * (m ? 0.75 : 1));
          if (drift > 0.56 && n < (drift - 0.5) * 26 && pd > 0.1) dots.push([q[0], q[1] - 2.6 - e * 2, 0.7 + a * 0.7, Math.floor(noise(x * 0.3, y * 0.3, 33) * 2.99)]);
        }
      });
      g.lineCap = "round";
      g.lineWidth = 0.75;
      (ja ? ["#2f6146", "#3f7a4e", "#69a05e", "#8dbb6c"] : ["#33663a", "#468040", "#7aa64c", "#a3bf5c"]).forEach(function (col, n) {
        if (!blades[n]) return;
        g.strokeStyle = col;
        g.stroke(blades[n]);
      });
      dots.forEach(function (d) {
        g.fillStyle = L.flowers[d[3]];
        g.beginPath();
        g.arc(d[0] - d[2] * 0.6, d[1], d[2] * 0.7, 0, 7);
        g.arc(d[0] + d[2] * 0.6, d[1], d[2] * 0.7, 0, 7);
        g.arc(d[0], d[1] - d[2] * 0.6, d[2] * 0.7, 0, 7);
        g.fill();
      });
      // 4. The brook's stones, reeds and bridges.
      near.forEach(function (i) {
        const a = brook.p[i];
        const e = brook.p[i + 1];
        const l = Math.hypot(e.x - a.x, e.y - a.y) || 1;
        const nx = -(e.y - a.y) / l;
        const ny = (e.x - a.x) / l;
        for (let n = 0; n < 4; n += 1) {
          const r = hash(i, n, 41);
          const side = n % 2 ? 1 : -1;
          const t = hash(i, n, 42);
          const off = side * (BROOK_W + 0.05 + r * 0.12);
          const fx = lerp(a.x, e.x, t) + nx * off;
          const fy = lerp(a.y, e.y, t) + ny * off;
          if (lakeAt(fx, fy) > -0.2 || pathDist(fx, fy) < 0.05) continue;
          const q = at(fx, fy);
          if (r < 0.6) {
            const R = 2 + r * 4.5;
            g.fillStyle = "rgba(16,24,34,0.45)";
            g.beginPath();
            g.ellipse(q[0] + 0.8, q[1] + 1.2, R * 1.1, R * 0.62, 0, 0, 7);
            g.fill();
            g.fillStyle = ["#7d7f86", "#8f8e8c", "#6c7078"][n % 3];
            g.beginPath();
            g.ellipse(q[0], q[1] - R * 0.2, R, R * 0.66, 0, 0, 7);
            g.fill();
            g.fillStyle = "rgba(235,240,255,0.25)";
            g.beginPath();
            g.ellipse(q[0] - R * 0.2, q[1] - R * 0.46, R * 0.6, R * 0.28, 0, 0, 7);
            g.fill();
          } else {
            g.lineWidth = 0.9;
            for (let m = 0; m < 6; m += 1) {
              g.strokeStyle = m % 2 ? "#4f7f52" : "#6f9a58";
              g.beginPath();
              g.moveTo(q[0] + m - 3, q[1] + 1);
              g.quadraticCurveTo(q[0] + m - 3, q[1] - 5, q[0] + (m - 2.5) * 2.4, q[1] - 7 - hash(i, m, 43) * 6);
              g.stroke();
            }
          }
        }
      });
      each(function (x, y) {
        if (!paved(x, y) || !near.length || brookNear(x + 0.5, y + 0.5, near) > 1.2) return;
        planks(g, x, y, near);
      });
      // 5. Shadows of houses and trees: the moon stands behind the forest, on the left.
      shadows(g);
      // 6. What the trees let fall.
      (level.trees || []).concat(GARDEN()).forEach(function (t, n) {
        const p = at(t[0] + 0.5, t[1] + 0.5);
        if (p[0] < X0 - 90 || p[0] > X0 + CW + 90 || p[1] < Y0 - 60 || p[1] > Y0 + CH + 60) return;
        const name = t[2] || L.trees[n % L.trees.length];
        if (["pine", "fir", "bamboo"].indexOf(name) >= 0) return;
        const cols = name === "sakura" || name === "apple" ? ["#ffc4d9", "#f7a7c4", "#ffe3ee"] : ["#e0813c", "#c9502c", "#f0b44a"];
        for (let i = 0; i < 90; i += 1) {
          const a = hash(n, i, 51) * 6.28;
          const r = Math.sqrt(hash(n, i, 52)) * 78;
          g.fillStyle = cols[i % 3];
          g.globalAlpha = 0.9 - r / 140;
          g.beginPath();
          g.ellipse(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.5, 1.3, 0.75, a, 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      });
      return c;
    }
    // A plank bridge where a road meets the brook: only the tiles over the water.
    function planks(g, x, y, near) {
      const along = kindAt(x - 1, y) === KIND.floor || kindAt(x + 1, y) === KIND.floor;
      const n = 7;
      for (let i = 0; i < n; i += 1) {
        const a = x + i / n;
        const m = a + 0.5 / n;
        if (!along || brookNear(m, y + 0.5, near) > BROOK_W + 0.34) continue;
        const col = ["#8a5f3c", "#7c5435", "#976a44"][Math.floor(hash(x * 7 + i, y, 44) * 3)];
        poly(g, [at(a, y, 2), at(a + 1 / n, y, 2), at(a + 1 / n, y + 1, 2), at(a, y + 1, 2)], "#2c1d14");
        poly(g, [at(a + 0.012, y, 3), at(a + 1 / n - 0.012, y, 3), at(a + 1 / n - 0.012, y + 1, 3), at(a + 0.012, y + 1, 3)], col);
        poly(g, [at(a + 0.012, y, 3), at(a + 0.04, y, 3), at(a + 0.04, y + 1, 3), at(a + 0.012, y + 1, 3)], "rgba(255,226,180,0.22)");
      }
      // Rails on the bridge's outer sides.
      if (!along) return;
      [[0, y - 1], [1, y + 1]].forEach(function (s) {
        if (kindAt(x, s[1]) === KIND.floor) return;
        const yy = y + s[0];
        const x0 = 12.5 - 0.85;
        if (x !== 12) return;
        const col = ja ? "#b23a2c" : "#7a5436";
        const dark = ja ? "#6e2018" : "#4a3020";
        for (let i = 0; i <= 3; i += 1) {
          const px = x0 + i * 0.57;
          const p = at(px, yy);
          g.fillStyle = dark;
          g.fillRect(p[0] - 1.6, p[1] - 13, 3.6, 14);
          g.fillStyle = col;
          g.fillRect(p[0] - 1.6, p[1] - 13, 2.4, 14);
          g.fillStyle = "#d8b45c";
          g.fillRect(p[0] - 1.8, p[1] - 14.5, 3.6, 2);
        }
        [11, 6].forEach(function (z) {
          poly(g, [at(x0, yy, z), at(x0 + 1.71, yy, z), at(x0 + 1.71, yy, z - 2), at(x0, yy, z - 2)], col);
        });
      });
    }
    function shadows(g) {
      const cast = function (x0, y0, x1, y1, len) {
        // Falls to the lower right (towards +x).
        for (let i = 0; i < 5; i += 1) {
          const l = len * (0.72 + i * 0.09);
          const e = (i - 2) * 0.05;
          poly(g, [at(x0, y1), at(x1, y1 + e), at(x1 + l, y1 - l * 0.12 + e), at(x1 + l, y0 + l * 0.3 - e), at(x1, y0)], "rgba(14,20,48,0.075)");
        }
      };
      const soft = function (x0, y0, x1, y1) {
        for (let i = 3; i > 0; i -= 1) {
          const e = i * 0.1;
          poly(g, [at(x0 - e, y0 - e), at(x1 + e, y0 - e), at(x1 + e, y1 + e), at(x0 - e, y1 + e)], "rgba(12,14,30,0.16)");
        }
      };
      level.buildings.forEach(function (b) {
        if (b.label === "well" || b.label === "hallProp") return;
        cast(b.x, b.y, b.x + b.w, b.y + b.h, b.label === "cathedral" ? 3 : b.label === "innSign" ? 1.8 : 1.1);
        soft(b.x, b.y, b.x + b.w, b.y + b.h);
      });
      (level.trees || []).forEach(function (t) {
        const p = at(t[0] + 0.75, t[1] + 0.45);
        [[30, 12], [22, 9], [13, 6]].forEach(function (r) {
          g.fillStyle = "rgba(12,18,42,0.15)";
          g.beginPath();
          g.ellipse(p[0], p[1], r[0], r[1], 0.1, 0, 7);
          g.fill();
        });
      });
    }
    // Copies the pieces in view; new ones are painted a few at a time.
    function ground(quality) {
      const z = Math.min(3, Math.round(v.zoom * (quality ? 1 : 0.55) * 100) / 100);
      if (z !== pieceZ) { pieceZ = z; pieces = {}; }
      const x0 = -v.ox - canvas.width / 2 * (1 / v.zoom - 1);
      const y0 = -v.oy - canvas.height / 2 * (1 / v.zoom - 1);
      const c0 = Math.floor(x0 / CW);
      const c1 = Math.floor((x0 + canvas.width / v.zoom) / CW);
      const r0 = Math.floor(y0 / CH);
      const r1 = Math.floor((y0 + canvas.height / v.zoom) / CH);
      const want = [];
      const t0 = performance.now();
      for (let r = r0 - 1; r <= r1 + 1; r += 1) {
        for (let c = c0 - 1; c <= c1 + 1; c += 1) {
          const inside = r >= r0 && r <= r1 && c >= c0 && c <= c1;
          want.push({ c: c, r: r, in: inside, d: Math.hypot(c - (c0 + c1) / 2, (r - (r0 + r1) / 2) * 0.7) + (inside ? 0 : 50) });
        }
      }
      want.sort(function (a, b) { return a.d - b.d; });
      const first = !pieces.any;
      pieces.any = true;
      want.forEach(function (w) {
        const key = w.c + "_" + w.r;
        let p = pieces[key];
        if (!p) {
          // Those on show come first; the ones round it one at a time while nothing else is due.
          if (performance.now() - t0 > (w.in ? (first || v.still ? 1e9 : 9) : 0.8)) return;
          p = pieces[key] = { c: paintPiece(w.c, w.r), t: 0 };
        }
        p.t = v.frame;
        if (w.in) ctx.drawImage(p.c, w.c * CW + v.ox, w.r * CH + v.oy, p.c.width / pieceZ, p.c.height / pieceZ);
      });
      const keys = Object.keys(pieces);
      if (keys.length > want.length + 20) {
        keys.filter(function (q) { return q !== "any"; }).sort(function (a, b) { return pieces[a].t - pieces[b].t; }).slice(0, 20).forEach(function (q) {
          if (pieces[q].t !== v.frame) delete pieces[q];
        });
      }
    }

    // --- Beyond the forest: sky, moon, hills, a skyline ------------------------------------------
    function backdrop() {
      const W = 900;
      const H = 420;
      if (!back) {
        const q = 1.5;
        back = document.createElement("canvas");
        back.width = W * q;
        back.height = H * q;
        const g = back.getContext("2d");
        g.scale(q, q);
        const s = g.createLinearGradient(0, 0, 0, H);
        s.addColorStop(0, "#2a3568");
        s.addColorStop(0.4, "#5b5c9a");
        s.addColorStop(0.62, "#a77f9c");
        s.addColorStop(1, "#5a6690");
        g.fillStyle = s;
        g.fillRect(0, 0, W, H);
        const rnd = rngOf(88);
        for (let i = 0; i < 120; i += 1) {
          g.fillStyle = "rgba(240,244,255," + (0.3 + rnd() * 0.6).toFixed(2) + ")";
          g.fillRect(rnd() * W, rnd() * rnd() * 190, 1.2, 1.2);
        }
        const mo = g.createRadialGradient(300, 90, 20, 300, 90, 170);
        mo.addColorStop(0, "rgba(255,248,225,0.6)");
        mo.addColorStop(1, "rgba(200,210,255,0)");
        g.fillStyle = mo;
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#fff8e2";
        g.beginPath();
        g.arc(300, 90, 26, 0, 7);
        g.fill();
        [["#7f7aa8", 210, 60, 0.011], ["#62668f", 240, 46, 0.017], ["#475579", 270, 34, 0.026]].forEach(function (h, n) {
          g.fillStyle = h[0];
          g.beginPath();
          g.moveTo(0, H);
          for (let x = 0; x <= W; x += 6) g.lineTo(x, h[1] - h[2] * (0.5 + 0.5 * Math.sin(x * h[3] + n * 2)) - noise(x * 0.05, n, 5) * 14);
          g.lineTo(W, H);
          g.fill();
          if (n === 1) (ja ? pagoda : castle)(g, 560, 214);
          const m = g.createLinearGradient(0, h[1] - 20, 0, h[1] + 60);
          m.addColorStop(0, "rgba(190,190,225,0)");
          m.addColorStop(1, "rgba(190,190,225,0.4)");
          g.fillStyle = m;
          g.fillRect(0, h[1] - 20, W, 90);
        });
      }
      const z = Math.max(canvas.width / v.zoom / W, 1) * 1.12;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      ctx.drawImage(back, cx - W * z / 2 - (v.camX * 0.05) % 40, cy - canvas.height / 2 / v.zoom - 20 - v.camY * 0.05, W * z, H * z);
    }
    function pagoda(g, x, y) {
      g.fillStyle = "#3c4468";
      for (let i = 0; i < 5; i += 1) {
        const w = 26 - i * 3.6;
        const b = y - i * 16;
        g.fillRect(x - w * 0.5, b - 11, w, 12);
        g.beginPath();
        g.moveTo(x - w * 1.15, b - 9);
        g.quadraticCurveTo(x - w * 0.6, b - 12, x - w * 0.4, b - 18);
        g.lineTo(x + w * 0.4, b - 18);
        g.quadraticCurveTo(x + w * 0.6, b - 12, x + w * 1.15, b - 9);
        g.fill();
        g.fillStyle = "#ffcb7a";
        g.fillRect(x - 3, b - 7, 2, 4);
        g.fillRect(x + 1, b - 7, 2, 4);
        g.fillStyle = "#3c4468";
      }
      g.fillRect(x - 0.8, y - 110, 1.6, 30);
    }
    function castle(g, x, y) {
      g.fillStyle = "#424a70";
      [[-34, 44, 12], [-14, 60, 16], [10, 78, 14], [32, 50, 12]].forEach(function (t) {
        g.fillRect(x + t[0], y - t[1], t[2], t[1] + 12);
        g.beginPath();
        g.moveTo(x + t[0] - 3, y - t[1]);
        g.lineTo(x + t[0] + t[2] / 2, y - t[1] - 24);
        g.lineTo(x + t[0] + t[2] + 3, y - t[1]);
        g.fill();
      });
      g.fillRect(x - 40, y - 26, 90, 40);
      g.fillStyle = "#ffcb7a";
      [[-6, -40], [16, -58], [36, -34], [-28, -30], [4, -14], [22, -14]].forEach(function (w) { g.fillRect(x + w[0], y + w[1], 2.4, 4.5); });
    }

    // --- Trees ---------------------------------------------------------------------------------
    const LEAF = {
      sakura: { h: 74, r: 34, cols: ["#93485c", "#d0708a", "#f49cae", "#ffd6da"], trunk: "#3d2a2e" },
      apple: { h: 60, r: 28, cols: ["#3f6b3a", "#6f8f4c", "#e6a9bb", "#ffe4ea"], trunk: "#4a3526" },
      maple: { h: 66, r: 30, cols: ["#6e2430", "#a83a34", "#d9603a", "#f6a04e"], trunk: "#3a2824" },
      oak: { h: 74, r: 34, cols: ["#234630", "#35633a", "#57873f", "#93b050"], trunk: "#46321f" },
      birch: { h: 78, r: 24, cols: ["#5d5f2c", "#8f8434", "#c7a53c", "#efd168"], trunk: "#d9d4c8" },
      pine: { h: 80, r: 30, cols: ["#1d3d3a", "#2b5648", "#44775a", "#74a071"], trunk: "#4a3228" },
      fir: { h: 92, r: 24, cols: ["#17352f", "#24503f", "#3a6e4e", "#66966a"], trunk: "#3c2a20" },
      bamboo: { h: 92, r: 22, cols: ["#2f6644", "#4c8a52", "#7cb360", "#b4d67c"], trunk: "#7fa558" }
    };
    function leaves(g, rnd, x, y, r, flat, cols, n) {
      g.fillStyle = cols[0];
      g.beginPath();
      g.ellipse(x, y, r, r * flat, 0, 0, 7);
      g.fill();
      for (let i = 0; i < n; i += 1) {
        const a = rnd() * 6.28;
        const d = Math.sqrt(rnd());
        const lx = Math.cos(a) * d;
        const ly = Math.sin(a) * d;
        // The moon lights the upper left.
        const lit = (-lx * 0.45 - ly * 0.9 + 1) / 2 + (rnd() - 0.5) * 0.45;
        g.fillStyle = cols[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        g.beginPath();
        g.ellipse(x + lx * r * 1.06, y + ly * r * flat * 1.06, 2.5 + rnd() * 1.6, 1.4 + rnd() * 0.8, rnd() * 3, 0, 7);
        g.fill();
      }
    }
    function trunk(g, x, h, w, col, lean) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x - w * 1.5, 1);
      g.quadraticCurveTo(x - w * 0.6, -h * 0.2, x - w * 0.6 + lean, -h);
      g.lineTo(x + w * 0.6 + lean, -h);
      g.quadraticCurveTo(x + w * 0.7, -h * 0.2, x + w * 1.6, 1);
      g.fill();
      g.fillStyle = "rgba(255,235,220,0.16)";
      g.beginPath();
      g.moveTo(x - w * 1.3, 0);
      g.quadraticCurveTo(x - w * 0.5, -h * 0.2, x - w * 0.5 + lean, -h);
      g.lineTo(x - w * 0.1 + lean, -h);
      g.quadraticCurveTo(x - w * 0.1, -h * 0.2, x - w * 0.6, 0);
      g.fill();
    }
    // part 0: trunk, 1: crown (it moves in the wind).
    function treePart(name, n, part) {
      const T = LEAF[name];
      return k.sprite("tree" + name + n + part, 110, 130, 55, 122, function (g) {
        const rnd = rngOf(n * 31 + name.length * 7 + 3);
        const h = T.h * (0.9 + rnd() * 0.2);
        const lean = (rnd() - 0.5) * 8;
        if (name === "bamboo") {
          for (let i = 0; i < 9; i += 1) {
            const x = (i - 4) * 4 + rnd() * 3;
            const hh = h * (0.7 + rnd() * 0.35);
            const bend = (rnd() - 0.4) * 12;
            if (!part) {
              g.strokeStyle = i % 2 ? "#6d9650" : "#8db865";
              g.lineWidth = 2;
              g.beginPath();
              g.moveTo(x, rnd() * 4);
              g.quadraticCurveTo(x, -hh * 0.6, x + bend, -hh);
              g.stroke();
              g.fillStyle = "rgba(20,40,20,0.5)";
              for (let z = 8; z < hh; z += 9) g.fillRect(x - 1 + bend * (z / hh) * (z / hh), -z, 2, 0.9);
            } else {
              for (let j = 0; j < 16; j += 1) {
                const t = 0.4 + rnd() * 0.65;
                g.strokeStyle = T.cols[Math.floor(rnd() * 4)];
                g.lineWidth = 1.5;
                const px = x + bend * t * t;
                const py = -hh * t;
                g.beginPath();
                g.moveTo(px, py);
                g.lineTo(px + (rnd() - 0.5) * 17, py + 3 + rnd() * 6);
                g.stroke();
              }
            }
          }
          return;
        }
        if (!part) {
          trunk(g, 0, name === "fir" ? h * 0.3 : h * 0.72, name === "birch" ? 2 : 3.4, T.trunk, name === "fir" ? 0 : lean);
          if (name === "birch") {
            g.fillStyle = "#3a3634";
            for (let i = 0; i < 9; i += 1) g.fillRect(-2 + rnd() * 2 + lean * i / 14, -4 - i * 5.4, 1.6 + rnd() * 1.6, 1);
          }
          if (name !== "fir") {
            g.strokeStyle = T.trunk;
            g.lineCap = "round";
            [[-1, 0.42, 20], [1, 0.52, 18], [-0.5, 0.62, 13]].forEach(function (b) {
              g.lineWidth = 2.4;
              g.beginPath();
              g.moveTo(lean * b[1], -h * b[1]);
              g.quadraticCurveTo(b[0] * b[2] * 0.7, -h * (b[1] + 0.1), b[0] * b[2], -h * (b[1] + 0.28));
              g.stroke();
            });
          }
          return;
        }
        if (name === "fir") {
          for (let i = 0; i < 6; i += 1) {
            const t = i / 5;
            const r = lerp(T.r, 6, t);
            leaves(g, rnd, 0, -h * (0.2 + 0.72 * t), r, 0.42, T.cols, Math.round(20 + r * 3.4));
          }
          poly(g, [[-4, -h * 0.9], [4, -h * 0.9], [0, -h * 1.08]], T.cols[2]);
          return;
        }
        if (name === "pine") {
          // Flat clouds of needles, as a gardener cuts them.
          [[-19, 0.5, 17], [20, 0.62, 16], [-9, 0.76, 17], [11, 0.9, 15], [-1, 1.04, 13]].forEach(function (b) {
            leaves(g, rnd, b[0] + lean * b[1], -h * b[1], b[2], 0.44, T.cols, 80);
          });
          return;
        }
        const top = -h * 0.94;
        [[0, 0, 1], [-0.72, 0.28, 0.66], [0.74, 0.24, 0.68], [-0.4, -0.34, 0.66], [0.42, -0.36, 0.62], [0.05, 0.42, 0.62]].forEach(function (b) {
          leaves(g, rnd, lean + b[0] * T.r, top + 6 + b[1] * T.r, T.r * b[2] * 0.82, 0.8, T.cols, Math.round(T.r * b[2] * 6.4));
        });
      });
    }
    function tree(name, n, x, y, size, a) {
      const px = X(x, y);
      const py = Y(x, y);
      const q = size || 1;
      if (px < v.x0 - 60 * q || px > v.x1 + 60 * q || py < v.y0 - 8 || py > v.y1 + 125 * q) return;
      const t = v.still ? 0 : Math.sin(v.t * 0.9 + x * 1.3 + y * 0.7) * 0.014 + Math.sin(v.t * 2.3 + x * 2.1) * 0.005;
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(q, q);
      if (a) ctx.globalAlpha = a;
      k.put(treePart(name, n, 0), 0, 0);
      ctx.transform(1, 0, -t, 1, 0, 0);
      k.put(treePart(name, n, 1), 0, 0);
      ctx.restore();
    }
    // One of the map's own trees.
    function townTree(i) {
      const p = level.trees[i];
      // Someone behind it stays in view.
      const dd = (v.hx - v.hy) - (p[0] - p[1]);
      const ds = p[0] + p[1] - v.hx - v.hy;
      const hid = Math.abs(dd) < 1.2 && ds > 0 && ds < 6.5;
      tree(L.trees[i % L.trees.length], i % 3, p[0] + 0.5, p[1] + 0.5, 1.05, hid ? 0.45 : 1);
    }
    // Trees that stand on the houses' own ground, behind or beside them (nobody walks there).
    function GARDEN() {
      return ja ? [[23, 18.6, "sakura"]] : [[23, 18.6, "apple"]];
    }
    function forest() {
      if (!wild) {
        wild = [];
        for (let s = -10; s < 84; s += 1) {
          for (let x = -5; x < 41; x += 1) {
            const y = s - x;
            if (y < -5 || y > 41) continue;
            const edge = Math.min(x, y);
            if (edge > 1 || Math.max(x, y) > 40) continue;
            if (level.trees.some(function (t) { return Math.abs(t[0] - x) < 1.5 && Math.abs(t[1] - y) < 1.5; })) continue;
            const r = hash(x, y, 71);
            if (r < (edge > 0 ? 0.55 : edge > -2 ? 0.3 : 0.12)) continue;
            wild.push({ x: x + 0.2 + hash(x, y, 72) * 0.6, y: y + 0.2 + hash(x, y, 73) * 0.6, n: Math.floor(hash(x, y, 74) * 3), k: L.wild[Math.floor(hash(x, y, 75) * L.wild.length)], q: 0.95 + hash(x, y, 76) * 0.45 });
          }
        }
        wild = wild.filter(function (t) { return !wet(t.x, t.y); });
      }
      wild.forEach(function (t) { tree(t.k, t.n, t.x, t.y, t.q); });
    }
    // Bushes and fence of the border tiles.
    function border(x, y) {
      const inTown = function (a, b) {
        const c = kindAt(a, b);
        return c !== undefined && c !== KIND.dirt;
      };
      const far = x >= level.w - 2 || y >= level.h - 2;
      if (wet(x + 0.5, y + 0.5)) return;
      const n = Math.floor(hash(x, y, 81) * 5);
      if (far || hash(x, y, 82) > 0.45) k.put(bush(n), X(x + 0.5, y + 0.5), Y(x + 0.5, y + 0.5));
      const run = function (x0, y0, x1, y1) {
        ctx.save();
        ctx.translate(v.ox, v.oy);
        const wood = ja ? "#a98f58" : "#8a6644";
        const dark = ja ? "#5f4c2c" : "#4a3424";
        [10, 5].forEach(function (z) {
          poly(ctx, [at(x0, y0, z), at(x1, y1, z), at(x1, y1, z - 2), at(x0, y0, z - 2)], wood);
        });
        for (let i = 0; i <= 2; i += 1) {
          const p = at(lerp(x0, x1, i / 2), lerp(y0, y1, i / 2));
          ctx.fillStyle = dark;
          ctx.fillRect(p[0] - 1.4, p[1] - 14, 3, 15);
          ctx.fillStyle = wood;
          ctx.fillRect(p[0] - 1.4, p[1] - 14, 1.8, 15);
        }
        ctx.restore();
      };
      if (inTown(x + 1, y)) run(x + 0.9, y, x + 0.9, y + 1);
      if (inTown(x, y + 1)) run(x, y + 0.9, x + 1, y + 0.9);
      if (inTown(x - 1, y)) run(x + 0.1, y, x + 0.1, y + 1);
      if (inTown(x, y - 1)) run(x, y + 0.1, x + 1, y + 0.1);
    }
    function bush(n) {
      return k.sprite("bush" + n, 48, 36, 24, 26, function (g) {
        const rnd = rngOf(n * 17 + 9);
        g.fillStyle = "rgba(10,16,34,0.35)";
        g.beginPath();
        g.ellipse(2, 3, 18, 6, 0, 0, 7);
        g.fill();
        const cols = ja ? ["#24493c", "#356349", "#548459", "#8ab173"] : ["#2a4f30", "#3f6e3a", "#669148", "#a2bb62"];
        leaves(g, rnd, -8, -4, 10, 0.75, cols, 60);
        leaves(g, rnd, 8, -5, 11, 0.75, cols, 66);
        leaves(g, rnd, 0, -10, 10, 0.75, cols, 60);
        if (n > 2) {
          for (let i = 0; i < 14; i += 1) {
            g.fillStyle = ja ? (n === 3 ? "#e0607a" : "#b9a6e0") : (n === 3 ? "#f3c9d2" : "#f2e7b0");
            g.beginPath();
            g.arc((rnd() - 0.5) * 32, -6 + (rnd() - 0.6) * 14, 1.7, 0, 7);
            g.fill();
          }
        }
      });
    }

    // --- Houses --------------------------------------------------------------------------------
    // Everything below draws into one house's picture; [0, 0] is its north corner.
    // A wall as a flat sheet: across in tiles, up in px. side 0 looks to the lower left (y = at),
    // side 1 to the lower right (x = at).
    function sheet(g, side, where, fn) {
      g.save();
      if (side) g.transform(-32, 16, 0, -1, where * 32, where * 16);
      else g.transform(32, 16, 0, -1, -where * 32, where * 16);
      fn(g);
      g.restore();
    }
    function shadeOf(hex, side) { return side ? tone(hex, -0.3) : hex; }
    function wall(g, side, where, a0, a1, z0, z1, mat) {
      sheet(g, side, where, function () {
        const rnd = rngOf(Math.round(a0 * 10 + a1 * 100 + z0 + where * 1000) + side);
        const w = a1 - a0;
        const h = z1 - z0;
        g.fillStyle = shadeOf(mat.base, side);
        g.fillRect(a0, z0, w, h);
        if (mat.kind === "stone") {
          let row = 0;
          for (let z = z0; z < z1 - 0.5; z += mat.size || 5) {
            const hh = Math.min(mat.size || 5, z1 - z);
            let a = a0 - (row % 2 ? 0.12 : 0);
            while (a < a1) {
              const ww = 0.2 + rnd() * 0.16;
              const l = Math.max(a0, a);
              const r = Math.min(a1, a + ww);
              if (r > l) {
                g.fillStyle = shadeOf(mat.cols[Math.floor(rnd() * mat.cols.length)], side);
                g.fillRect(l + 0.008, z + 0.4, r - l - 0.016, hh - 0.7);
                g.fillStyle = "rgba(255,250,235,0.12)";
                g.fillRect(l + 0.008, z + hh - 0.9, r - l - 0.016, 0.6);
              }
              a += ww;
            }
            row += 1;
          }
        } else if (mat.kind === "boards") {
          for (let z = z0; z < z1; z += 4) {
            g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.1)" : "rgba(255,230,190,0.07)";
            g.fillRect(a0, z, w, 4);
            g.fillStyle = "rgba(10,6,4,0.4)";
            g.fillRect(a0, z, w, 0.6);
          }
        } else if (mat.kind === "upright") {
          for (let a = a0; a < a1 - 0.01; a += 0.125) {
            g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.12)" : "rgba(255,230,190,0.08)";
            g.fillRect(a, z0, 0.125, h);
            g.fillStyle = "rgba(10,6,4,0.45)";
            g.fillRect(a, z0, 0.018, h);
          }
        } else {
          for (let i = 0; i < w * 16; i += 1) {
            g.fillStyle = rnd() < 0.5 ? "rgba(120,90,60,0.07)" : "rgba(255,255,255,0.07)";
            g.fillRect(a0 + rnd() * w * 0.9, z0 + rnd() * h * 0.8, 0.1 + rnd() * 0.2, 1 + rnd() * 3);
          }
        }
        // Damp at the foot, the roof's shadow at the top.
        const f = g.createLinearGradient(0, z0, 0, z1);
        f.addColorStop(0, "rgba(20,16,28,0.34)");
        f.addColorStop(0.2, "rgba(20,16,28,0)");
        f.addColorStop(0.62, "rgba(16,12,28,0)");
        f.addColorStop(1, "rgba(16,12,28,0.52)");
        g.fillStyle = f;
        g.fillRect(a0, z0, w, h);
      });
    }
    function beams(g, side, where, list, col) {
      sheet(g, side, where, function () {
        list.forEach(function (b) {
          g.fillStyle = shadeOf(col, side);
          g.fillRect(b[0], b[1], b[2], b[3]);
          g.fillStyle = "rgba(255,230,190,0.16)";
          if (b[2] > b[3] / 30) g.fillRect(b[0], b[1] + b[3] - 0.6, b[2], 0.6);
          else g.fillRect(b[0], b[1], 0.018, b[3]);
        });
      });
    }
    // A lit window. shoji: paper behind a lattice; else small panes with shutters.
    function win(g, side, where, a, z, w, h, o) {
      o = o || {};
      sheet(g, side, where, function () {
        const fr = o.frame || (ja ? "#3a2820" : "#4a3220");
        if (!ja && !o.plain) {
          const c = o.shutter || "#4c6a58";
          [a - w / 2 - 0.13, a + w / 2 + 0.02].forEach(function (s) {
            g.fillStyle = shadeOf(c, side);
            g.fillRect(s, z, 0.11, h);
            g.fillStyle = "rgba(0,0,0,0.25)";
            for (let i = 1; i < h; i += 2) g.fillRect(s + 0.015, z + i, 0.08, 0.7);
          });
        }
        g.fillStyle = fr;
        g.fillRect(a - w / 2 - 0.03, z - 1, w + 0.06, h + 2);
        const l = g.createLinearGradient(0, z, 0, z + h);
        l.addColorStop(0, o.low || "#ffdf94");
        l.addColorStop(0.55, o.mid || "#ffc567");
        l.addColorStop(1, o.high || "#e8923c");
        g.fillStyle = l;
        g.fillRect(a - w / 2, z, w, h);
        g.fillStyle = fr;
        const cols = o.cols || Math.max(2, Math.round(w / (ja ? 0.1 : 0.12)));
        for (let i = 1; i < cols; i += 1) g.fillRect(a - w / 2 + w * i / cols - 0.007, z, 0.014, h);
        const rows = o.rows || Math.max(2, Math.round(h / (ja ? 4 : 3.4)));
        for (let i = 1; i < rows; i += 1) g.fillRect(a - w / 2, z + h * i / rows - 0.3, w, 0.6);
        g.fillStyle = tone(fr, 0.2);
        g.fillRect(a - w / 2 - 0.05, z - 2.2, w + 0.1, 1.4);
        if (o.box) {
          g.fillStyle = shadeOf("#6b4a2e", side);
          g.fillRect(a - w / 2 - 0.04, z - 6, w + 0.08, 4);
          for (let i = 0; i < 9; i += 1) {
            g.fillStyle = i % 3 ? ["#e4574a", "#f3b9c6", "#ffe08a"][i % 3] : "#4f8a4a";
            g.beginPath();
            g.ellipse(a - w / 2 + w * i / 8, z - 1.6 + (i % 2) * 1.2, 0.045, 1.5, 0, 0, 7);
            g.fill();
          }
        }
      });
    }
    function lancet(g, side, where, a, z, w, h, cols) {
      sheet(g, side, where, function () {
        const arch = function (m, up) {
          g.beginPath();
          g.moveTo(a - w / 2 - m, z - up);
          g.lineTo(a - w / 2 - m, z + h * 0.6);
          g.quadraticCurveTo(a - w / 2 - m, z + h * 0.9, a, z + h + up);
          g.quadraticCurveTo(a + w / 2 + m, z + h * 0.9, a + w / 2 + m, z + h * 0.6);
          g.lineTo(a + w / 2 + m, z - up);
          g.closePath();
          g.fill();
        };
        g.fillStyle = shadeOf("#c0b9b4", side);
        arch(0.04, 1.4);
        const l = g.createLinearGradient(0, z, 0, z + h);
        cols.forEach(function (c, i) { l.addColorStop(i / (cols.length - 1), c); });
        g.fillStyle = l;
        arch(0, 0);
        g.fillStyle = "rgba(24,20,40,0.85)";
        g.fillRect(a - 0.01, z, 0.02, h * 0.95);
        for (let i = 1; i < 4; i += 1) g.fillRect(a - w / 2, z + h * i * 0.2, w, 0.7);
      });
    }
    function door(g, side, where, a, z, w, h, o) {
      o = o || {};
      sheet(g, side, where, function () {
        g.fillStyle = o.frame || "#2c1d16";
        g.fillRect(a - w / 2 - 0.06, z, w + 0.12, h + 3);
        if (ja && !o.solid) {
          const l = g.createLinearGradient(0, z, 0, z + h);
          l.addColorStop(0, "#ffe2a0");
          l.addColorStop(1, "#eda048");
          g.fillStyle = l;
          g.fillRect(a - w / 2, z, w, h);
          g.fillStyle = "#3a2820";
          g.fillRect(a - 0.018, z, 0.036, h);
          for (let i = 1; i < 6; i += 1) g.fillRect(a - w / 2 + w * i / 6 - 0.006, z + h * 0.28, 0.012, h * 0.72);
          for (let i = 1; i < 5; i += 1) g.fillRect(a - w / 2, z + h * (0.28 + i * 0.16), w, 0.6);
          g.fillStyle = "#6b4a34";
          g.fillRect(a - w / 2, z, w, h * 0.28);
        } else {
          g.fillStyle = shadeOf(o.col || "#7a4c2a", side);
          g.fillRect(a - w / 2, z, w, h);
          g.fillStyle = "rgba(0,0,0,0.3)";
          for (let i = 1; i < 5; i += 1) g.fillRect(a - w / 2 + w * i / 5, z, 0.014, h);
          g.fillStyle = "#2a2a30";
          g.fillRect(a - w / 2, z + h * 0.2, w * 0.7, 1.6);
          g.fillRect(a - w / 2, z + h * 0.74, w * 0.7, 1.6);
          g.fillStyle = "#e0b45a";
          g.fillRect(a + w * 0.28, z + h * 0.45, 0.05, 2);
        }
        if (o.open) {
          const l = g.createLinearGradient(0, z, 0, z + h);
          l.addColorStop(0, "#ffd88a");
          l.addColorStop(1, "#7a3c18");
          g.fillStyle = l;
          g.fillRect(a - w / 2, z, w, h);
        }
        if (o.noren) {
          for (let i = 0; i < 4; i += 1) {
            g.fillStyle = shadeOf(o.noren, side);
            g.fillRect(a - w / 2 - 0.04 + (w + 0.08) * i / 4, z + h * 0.6, (w + 0.08) / 4 - 0.014, h * 0.42);
          }
          g.fillStyle = "#f6ecd8";
          g.beginPath();
          g.ellipse(a, z + h * 0.82, 0.07, 2.4, 0, 0, 7);
          g.fill();
        }
      });
    }
    // One side of a roof. eA-eB: its eave, rA-rB: its ridge ([x, y, z]); t runs down from the ridge.
    function slope(g, eA, eB, rA, rB, o) {
      const rows = o.rows;
      const cols = o.cols;
      const pt = function (u, t) {
        const p = lerp3(lerp3(rA, rB, u), lerp3(eA, eB, u), t);
        const e = Math.abs(2 * u - 1);
        p[2] += -(o.sag || 0) * 4 * t * (1 - t) + (o.lift || 0) * e * e * e * e * t * t;
        return at(p[0], p[1], p[2]);
      };
      const line = function (t, from, to) {
        const out = [];
        for (let i = 0; i <= 14; i += 1) out.push(pt(lerp(from, to, i / 14), t));
        return out;
      };
      const base = o.dark ? tone(o.col, -0.34) : o.col;
      poly(g, line(0, 0, 1).concat(line(1, 1, 0)), base);
      const rnd = rngOf(o.seed || 5);
      if (o.kind === "thatch") {
        g.lineWidth = 0.9;
        for (let i = 0; i < 520; i += 1) {
          const u = rnd();
          const t = rnd() * 0.93;
          const a = pt(u, t);
          const b = pt(u + (rnd() - 0.5) * 0.02, Math.min(1, t + 0.08 + rnd() * 0.08));
          g.strokeStyle = ["rgba(60,44,22,0.5)", "rgba(236,206,140,0.4)", "rgba(120,92,50,0.5)"][i % 3];
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
          g.stroke();
        }
        [0.34, 0.68].forEach(function (t) {
          poly(g, line(t, 0, 1).concat(line(t + 0.05, 1, 0)), "rgba(40,28,14,0.22)");
        });
      } else {
        for (let r = 0; r < rows; r += 1) {
          const t0 = r / rows;
          const t1 = (r + 1) / rows;
          const off = o.kind === "tile" ? 0 : (r % 2) * 0.5;
          for (let c = 0; c < cols; c += 1) {
            const u0 = Math.max(0, (c + off - 0.5 * (off ? 1 : 0)) / cols);
            const u1 = Math.min(1, u0 + 1 / cols);
            const q = rnd();
            if (q < 0.62) poly(g, [pt(u0, t0), pt(u1, t0), pt(u1, t1), pt(u0, t1)], q < 0.32 ? "rgba(10,10,26,0.17)" : "rgba(255,240,220,0.09)");
            if (o.kind !== "tile") {
              const a = pt(u1, t0);
              const b = pt(u1, t1);
              g.strokeStyle = "rgba(8,8,18,0.36)";
              g.lineWidth = 0.6;
              g.beginPath();
              g.moveTo(a[0], a[1]);
              g.lineTo(b[0], b[1]);
              g.stroke();
            }
          }
          const l = line(t1, 0, 1);
          [["rgba(8,8,22,0.42)", 0.9, 0], ["rgba(226,232,255,0.2)", 0.5, 0.9]].forEach(function (s) {
            g.strokeStyle = s[0];
            g.lineWidth = s[1];
            g.beginPath();
            l.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1] + s[2]); else g.moveTo(p[0], p[1] + s[2]); });
            g.stroke();
          });
        }
        if (o.kind === "tile") {
          // Round tiles running down to the eave.
          for (let c = 0; c <= cols; c += 1) {
            const u = c / cols;
            [["rgba(8,10,28,0.5)", 1.9, 0.6], [tone(o.col, o.dark ? -0.16 : 0.16), 1.1, 0]].forEach(function (s) {
              g.strokeStyle = s[0];
              g.lineWidth = s[1];
              g.beginPath();
              for (let i = 0; i <= 6; i += 1) {
                const p = pt(u, i / 6);
                if (i) g.lineTo(p[0] + s[2], p[1]); else g.moveTo(p[0] + s[2], p[1]);
              }
              g.stroke();
            });
          }
        }
      }
      // Moonlight along the upper part.
      const m0 = pt(0.5, 0);
      const m1 = pt(0.5, 1);
      const l = g.createLinearGradient(m0[0], m0[1], m1[0], m1[1]);
      l.addColorStop(0, o.dark ? "rgba(150,170,255,0.06)" : "rgba(190,205,255,0.2)");
      l.addColorStop(0.5, "rgba(150,170,255,0)");
      l.addColorStop(1, "rgba(6,6,20,0.22)");
      poly(g, line(0, 0, 1).concat(line(1, 1, 0)), l);
      if (o.back) return;
      // The eave's edge.
      const th = o.thick || 3;
      const e = line(1, 0, 1);
      poly(g, e.concat(line(1, 1, 0).map(function (p) { return [p[0], p[1] + th]; })), o.edge || tone(o.col, -0.5));
      if (o.kind === "tile") {
        for (let c = 0; c <= cols; c += 1) {
          const p = pt(c / cols, 1);
          g.fillStyle = tone(o.col, 0.22);
          g.beginPath();
          g.arc(p[0], p[1] + 1, 1.5, 0, 7);
          g.fill();
          g.fillStyle = tone(o.col, -0.4);
          g.beginPath();
          g.arc(p[0], p[1] + 1, 0.7, 0, 7);
          g.fill();
        }
      }
    }
    // A whole roof over x0..x1, y0..y1. ridge: "x" or "y"; hip: how far its ends lean in (0: gables).
    function roof(g, x0, y0, x1, y1, z, o) {
      const e = o.eave == null ? 0.3 : o.eave;
      const swap = o.ridge === "y";
      const p = function (a, b, h) { return swap ? [b, a, h] : [a, b, h]; };
      const A0 = (swap ? y0 : x0) - e * (o.hip ? 1 : 0.6);
      const A1 = (swap ? y1 : x1) + e * (o.hip ? 1 : 0.6);
      const B0 = (swap ? x0 : y0) - e;
      const B1 = (swap ? x1 : y1) + e;
      const mid = (B0 + B1) / 2;
      const hip = o.hip || 0;
      const low = z - (o.drop == null ? 3 : o.drop);
      const top = z + o.rise;
      const R0 = p(A0 + hip, mid, top);
      const R1 = p(A1 - hip, mid, top);
      const len = A1 - A0;
      const s = { kind: o.kind, col: o.col, sag: o.sag || 0, lift: o.lift || 0, thick: o.thick, edge: o.edge, seed: o.seed };
      const cols = Math.round(len * (o.kind === "tile" ? 5 : 4.4));
      const rows = o.rows || Math.max(4, Math.round((B1 - B0) * 2.6));
      slope(g, p(A0, B0, low), p(A1, B0, low), R0, R1, Object.assign({}, s, { cols: cols, rows: rows, back: true, dark: !swap }));
      if (hip) {
        const sideways = Object.assign({}, s, { cols: Math.round((B1 - B0) * 5), rows: rows, dark: !swap });
        slope(g, p(A1, swap ? B0 : B0, low), p(A1, B1, low), R1, R1, sideways);
      } else {
        // The gable: the wall goes on up under the roof.
        const w = swap ? y1 : x1;
        const b0 = swap ? x0 : y0;
        const b1 = swap ? x1 : y1;
        const m2 = (b0 + b1) / 2;
        const g0 = p(w, b0, z);
        const g1 = p(w, b1, z);
        const gt = p(w, m2, top - 3);
        const tri = [at(g0[0], g0[1], g0[2]), at(g1[0], g1[1], g1[2]), at(gt[0], gt[1], gt[2])];
        poly(g, tri, shadeOf(o.gable || "#8a7a68", swap ? 0 : 1));
        g.save();
        g.beginPath();
        tri.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
        g.clip();
        if (o.onGable) o.onGable(swap ? 0 : 1, w, m2);
        g.restore();
      }
      slope(g, p(A0, B1, low), p(A1, B1, low), R0, R1, Object.assign({}, s, { cols: cols, rows: rows, dark: swap }));
      if (!hip) {
        // Barge boards on the gable's edges.
        [B0, B1].forEach(function (b, i) {
          const n = 8;
          const up = [];
          const dn = [];
          for (let j = 0; j <= n; j += 1) {
            const t = j / n;
            const q = lerp3(p(A1, mid, top), p(A1, b, low), t);
            q[2] += -(o.sag || 0) * 4 * t * (1 - t) + (o.lift || 0) * t * t;
            up.push(at(q[0], q[1], q[2]));
            dn.unshift(at(q[0], q[1], q[2] - 4));
          }
          poly(g, up.concat(dn), o.barge || tone(o.col, i ? -0.2 : -0.45));
        });
      }
      // The ridge.
      const h = o.crest == null ? 4 : o.crest;
      if (h) {
        const a = at(R0[0], R0[1], R0[2]);
        const b = at(R1[0], R1[1], R1[2]);
        const body = o.crestCol || tone(o.col, -0.1);
        poly(g, [[a[0], a[1] + 1.5], [b[0], b[1] + 1.5], [b[0], b[1] - h], [a[0], a[1] - h]], body);
        poly(g, [[a[0], a[1] - h + 1.2], [b[0], b[1] - h + 1.2], [b[0], b[1] - h], [a[0], a[1] - h]], "rgba(225,232,255,0.4)");
        if (o.kind === "tile") {
          [a, b].forEach(function (q) {
            poly(g, [[q[0] - 3.4, q[1] + 2], [q[0] + 3.4, q[1] + 2], [q[0] + 2.6, q[1] - h - 2], [q[0], q[1] - h - 6], [q[0] - 2.6, q[1] - h - 2]], tone(o.col, -0.3));
            g.fillStyle = "#d8b45c";
            g.beginPath();
            g.arc(q[0], q[1] - h + 1, 1.3, 0, 7);
            g.fill();
          });
        }
      }
      return { a: at(R0[0], R0[1], R0[2]), b: at(R1[0], R1[1], R1[2]), low: low };
    }
    function chimney(g, x, y, z, h, w) {
      const a = w || 0.26;
      const s = function (dx, dy, dz) { return at(x + dx, y + dy, z + dz); };
      const col = "#7a6a62";
      poly(g, [s(-a, a, 0), s(a, a, 0), s(a, a, h), s(-a, a, h)], col);
      poly(g, [s(a, -a, 0), s(a, a, 0), s(a, a, h), s(a, -a, h)], tone(col, -0.35));
      poly(g, [s(-a, -a, h), s(a, -a, h), s(a, a, h), s(-a, a, h)], "#2a2226");
      const e = a + 0.06;
      poly(g, [s(-e, e, h - 4), s(e, e, h - 4), s(e, e, h), s(-e, e, h)], tone(col, 0.2));
      poly(g, [s(e, -e, h - 4), s(e, e, h - 4), s(e, e, h), s(e, -e, h)], tone(col, -0.2));
      g.fillStyle = "rgba(0,0,0,0.2)";
      for (let q = 5; q < h - 5; q += 5) g.fillRect(s(-a, a, q)[0], s(0, a, q)[1], a * 32, 0.7);
    }
    function lampOn(g, x, y, z, r, col) {
      const p = at(x, y, z);
      g.fillStyle = "#1e1414";
      g.fillRect(p[0] - 0.5, p[1] - r * 2.3, 1, r);
      const l = g.createLinearGradient(0, p[1] - r * 1.3, 0, p[1] + r * 1.3);
      l.addColorStop(0, col || "#d63c28");
      l.addColorStop(0.5, col ? "#fff0b8" : "#ffa057");
      l.addColorStop(1, col || "#c2301e");
      g.fillStyle = l;
      g.beginPath();
      g.ellipse(p[0], p[1], r, r * 1.3, 0, 0, 7);
      g.fill();
      g.fillStyle = "#1e1414";
      g.fillRect(p[0] - r * 0.55, p[1] - r * 1.45, r * 1.1, 1.4);
      g.fillRect(p[0] - r * 0.55, p[1] + r * 1.15, r * 1.1, 1.4);
    }
    function crate(g, x, y, s, h, col) {
      const p = function (a, b, z) { return at(x + a * s, y + b * s, z); };
      poly(g, [p(0, 1, 0), p(1, 1, 0), p(1, 1, h), p(0, 1, h)], col);
      poly(g, [p(1, 0, 0), p(1, 1, 0), p(1, 1, h), p(1, 0, h)], tone(col, -0.32));
      poly(g, [p(0, 0, h), p(1, 0, h), p(1, 1, h), p(0, 1, h)], tone(col, 0.18));
    }
    const PLASTER = { base: "#e2d6c2" };
    const CREAM = { base: "#dccba6" };
    const STONE = { kind: "stone", base: "#5f5a5e", cols: ["#8a848a", "#7b767e", "#989298", "#827c80"], size: 5 };
    const PALE = { kind: "stone", base: "#6c6c7a", cols: ["#a3a4b2", "#9496a6", "#b0b0bb", "#9a9bab"], size: 6 };
    const DARKWOOD = { kind: "upright", base: "#5a4030" };
    const BOARDS = { kind: "boards", base: "#6e5038" };

    const PAINT = {
      smithSign: function (g, b, open) {
        const w = b.w;
        const d = b.h;
        const H = 40;
        wall(g, 0, d, 0, w, 0, 9, STONE);
        wall(g, 1, w, 0, d, 0, 9, STONE);
        wall(g, 0, d, 0, w, 9, H, ja ? DARKWOOD : BOARDS);
        wall(g, 1, w, 0, d, 9, H, ja ? DARKWOOD : { kind: "stone", base: "#5f5a5e", cols: STONE.cols, size: 6 });
        beams(g, 0, d, [[0, 0, 0.09, H], [0.98, 0, 0.09, H], [1.93, 0, 0.09, H], [w - 0.09, 0, 0.09, H], [0, 33, w, 3]], "#38261c");
        beams(g, 1, w, [[0, 0, 0.09, H], [d - 0.09, 0, 0.09, H], [0, 33, d, 3]], "#38261c");
        // The open forge: fire, an anvil in front of it.
        sheet(g, 0, d, function () {
          g.fillStyle = "#1a0f0d";
          g.fillRect(1.07, 0, 0.86, 31);
          const f = g.createLinearGradient(0, 0, 0, 24);
          f.addColorStop(0, "#ffdf80");
          f.addColorStop(0.35, "#ff8a30");
          f.addColorStop(1, "rgba(120,24,10,0.1)");
          g.fillStyle = f;
          g.fillRect(1.1, 0, 0.8, 29);
          if (!open) {
            g.fillStyle = "#4a3222";
            g.fillRect(1.1, 0, 0.22, 24);
            g.fillRect(1.68, 0, 0.22, 24);
          }
          g.fillStyle = "#2a2a34";
          g.fillRect(1.4, 0, 0.12, 5);
          g.fillRect(1.32, 5, 0.32, 3.4);
        });
        if (ja) {
          sheet(g, 0, d, function () {
            g.fillStyle = "#2f4a78";
            for (let i = 0; i < 4; i += 1) g.fillRect(1.05 + i * 0.225, 25, 0.21, 8);
          });
        }
        win(g, 0, d, 0.52, 12, 0.5, 11);
        win(g, 0, d, 2.5, 12, 0.46, 11);
        win(g, 1, w, 1.5, 12, 0.8, 11);
        // Tools on the wall and firewood.
        sheet(g, 1, w, function () {
          g.fillStyle = "#4a4a56";
          [0.35, 0.5, 0.65].forEach(function (a, i) { g.fillRect(a, 12, 0.03, 12 - i * 2); g.fillRect(a - 0.04, 22 - i * 2, 0.11, 3); });
          for (let r = 0; r < 3; r += 1) {
            for (let i = 0; i < 6 - r; i += 1) {
              g.fillStyle = i % 2 ? "#b08558" : "#96704a";
              g.beginPath();
              g.ellipse(2.2 + i * 0.12 + r * 0.06, 2 + r * 3.6, 0.058, 1.9, 0, 0, 7);
              g.fill();
            }
          }
        });
        const o = ja ? { kind: "tile", col: "#4d5468", hip: 0.9, rise: 30, sag: 4, lift: 5, eave: 0.28, ridge: "x" }
          : { kind: "shingle", col: "#6d4a3a", rise: 34, eave: 0.26, ridge: "x", gable: "#6e5038" };
        roof(g, 0, 0, w, d, H, o);
        chimney(g, 0.95, 0.85, H + 8, 36, 0.24);
        if (!ja) lampOn(g, 0.98, d + 0.16, 24, 3.2, "#8a6430");
        else [0.03, 2.97].forEach(function (a) { lampOn(g, a, d + 0.22, 24, 4.4); });
      },
      innSign: function (g, b, open) {
        const w = b.w;
        const d = b.h;
        const M = 37;
        const H = 78;
        wall(g, 0, d, 0, w, 0, 6, STONE);
        wall(g, 1, w, 0, d, 0, 6, STONE);
        if (ja) {
          wall(g, 0, d, 0, w, 6, M, PLASTER);
          wall(g, 1, w, 0, d, 6, M, PLASTER);
          beams(g, 0, d, [0, 0.98, 1.96, 2.94, 3.92].map(function (a) { return [a, 0, 0.08, M]; }).concat([[0, 28, w, 2]]), "#452c20");
          beams(g, 1, w, [0, 0.95, 1.95, 2.92].map(function (a) { return [a, 0, 0.08, M]; }).concat([[0, 28, d, 2]]), "#452c20");
          [0.52, 1.5, 2.48, 3.46].forEach(function (a) { win(g, 0, d, a, 8, 0.74, 15, { rows: 3 }); });
          win(g, 1, w, 0.52, 9, 0.6, 14, { rows: 3 });
          win(g, 1, w, 2.46, 9, 0.6, 14, { rows: 3 });
          door(g, 1, w, 1.5, 0, 0.74, 23, { noren: "#8e2f36", open: open });
          wall(g, 0, d - 0.25, 0.25, w - 0.25, M, H, PLASTER);
          wall(g, 1, w - 0.25, 0.25, d - 0.25, M, H, PLASTER);
          beams(g, 0, d - 0.25, [[0.25, M, 0.07, H - M], [1.96, M, 0.08, H - M], [w - 0.32, M, 0.07, H - M], [0.25, H - 7, w - 0.5, 2]], "#452c20");
          beams(g, 1, w - 0.25, [[0.25, M, 0.07, H - M], [1.46, M, 0.08, H - M], [d - 0.32, M, 0.07, H - M], [0.25, H - 7, d - 0.5, 2]], "#452c20");
          [0.72, 1.4, 2.6, 3.28].forEach(function (a) { win(g, 0, d - 0.25, a, M + 14, 0.52, 14, { rows: 3 }); });
          [0.85, 2.1].forEach(function (a) { win(g, 1, w - 0.25, a, M + 14, 0.62, 14, { rows: 3 }); });
          // The little roof between the floors.
          const s = { kind: "tile", col: "#4a5a72", sag: 1.5, lift: 3, rows: 3, thick: 2.4 };
          slope(g, [-0.2, d + 0.28, M - 4], [w + 0.28, d + 0.28, M - 4], [0.2, d - 0.25, M + 6], [w - 0.25, d - 0.25, M + 6], Object.assign({ cols: 22 }, s));
          slope(g, [w + 0.28, -0.2, M - 4], [w + 0.28, d + 0.28, M - 4], [w - 0.25, 0.2, M + 6], [w - 0.25, d - 0.25, M + 6], Object.assign({ cols: 17, dark: true }, s));
          roof(g, 0.25, 0.25, w - 0.25, d - 0.25, H, { kind: "tile", col: "#4a5a72", hip: 1, rise: 32, sag: 5, lift: 6, eave: 0.34, ridge: "x" });
          [0.6, 1.5, 2.5, 3.4].forEach(function (a) { lampOn(g, a, d + 0.3, 24, 4); });
          [0.75, 2.25].forEach(function (a) { lampOn(g, w + 0.3, a, 24, 4.6); });
        } else {
          wall(g, 0, d, 0, w, 6, M, BOARDS);
          wall(g, 1, w, 0, d, 6, M, BOARDS);
          [0.6, 1.55, 2.45, 3.4].forEach(function (a) { win(g, 0, d, a, 10, 0.42, 13, { shutter: "#5c3a2a" }); });
          win(g, 1, w, 0.5, 10, 0.4, 13, { shutter: "#5c3a2a" });
          win(g, 1, w, 2.5, 10, 0.4, 13, { shutter: "#5c3a2a" });
          door(g, 1, w, 1.5, 0, 0.56, 24, { open: open, col: "#6b3a26" });
          // The upper floor stands out over the street, in timber and cream.
          const q = 0.14;
          wall(g, 0, d + q, 0, w + q, M, H, CREAM);
          wall(g, 1, w + q, 0, d + q, M, H, CREAM);
          const frame = function (len) {
            const l = [[0, M, len, 3.4], [0, H - 4, len, 3], [0, M + 14, len, 2]];
            for (let i = 0; i <= 5; i += 1) l.push([i * (len - 0.07) / 5, M, 0.07, H - M]);
            return l;
          };
          beams(g, 0, d + q, frame(w + q), "#4a2f20");
          beams(g, 1, w + q, frame(d + q), "#4a2f20");
          [0.8, 2.07, 3.3].forEach(function (a) { win(g, 0, d + q, a, M + 11, 0.44, 13, { box: true, shutter: "#8a3a32" }); });
          [0.9, 2.25].forEach(function (a) { win(g, 1, w + q, a, M + 11, 0.42, 13, { box: true, shutter: "#8a3a32" }); });
          roof(g, 0, 0, w + q, d + q, H, {
            kind: "shingle", col: "#8c4434", rise: 44, eave: 0.26, ridge: "x", gable: "#dccba6",
            onGable: function (side, w2, m) { beams(g, side, w2, [[m - 0.04, H, 0.08, 40], [0, H + 12, 4, 2.4]], "#4a2f20"); win(g, side, w2, m, H + 15, 0.34, 11, { plain: true }); }
          });
          chimney(g, 0.8, 1.1, H + 16, 40, 0.28);
          lampOn(g, w + 0.24, 1.02, 25, 3.4, "#8a6430");
          lampOn(g, w + 0.24, 1.98, 25, 3.4, "#8a6430");
        }
      },
      herbalistSign: function (g, b, open) {
        const w = b.w;
        const d = b.h;
        const H = 32;
        wall(g, 0, d, 0, w, 0, 5, STONE);
        wall(g, 1, w, 0, d, 0, 5, STONE);
        wall(g, 0, d, 0, w, 5, H, ja ? { base: "#c8b48e" } : { base: "#cdbd94" });
        wall(g, 1, w, 0, d, 5, H, ja ? { base: "#c8b48e" } : { base: "#cdbd94" });
        beams(g, 0, d, [[0, 0, 0.08, H], [1.46, 0, 0.08, H], [w - 0.08, 0, 0.08, H]], "#4a3422");
        beams(g, 1, w, [[0, 0, 0.08, H], [0.92, 0, 0.07, H], [d - 0.08, 0, 0.08, H]], "#4a3422");
        win(g, 0, d, 0.78, 8, 0.6, 14);
        win(g, 0, d, 2.2, 8, 0.6, 14);
        door(g, 1, w, 1.48, 0, 0.6, 24, { noren: ja ? "#4d6b3f" : null, open: open, col: "#54663a" });
        // Bunches of herbs drying under the eave, jars on a shelf.
        sheet(g, 1, w, function () {
          ["#6f9a4a", "#a882c8", "#d6a344", "#7fae5c"].forEach(function (c, i) {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(0.2 + i * 0.19, 23, 0.06, 3.8, 0, 0, 7);
            g.fill();
          });
          g.fillStyle = "#4a3422";
          g.fillRect(0.12, 6, 0.74, 1.4);
          ["#7fe0a8", "#e8b45a", "#b48ae0", "#78c0e8"].forEach(function (c, i) {
            g.fillStyle = c;
            g.fillRect(0.17 + i * 0.17, 7.4, 0.1, 3.8);
          });
        });
        roof(g, 0, 0, w, d, H, { kind: "thatch", col: "#a98a54", hip: ja ? 0.7 : 0.55, rise: 32, sag: -3, eave: 0.26, ridge: "x", thick: 5, edge: "#6e5530", crest: 5, crestCol: "#7a5f36", drop: 4 });
        if (ja) {
          for (let i = 0; i < 4; i += 1) {
            const p = at(0.95 + i * 0.4, 1, H + 35);
            g.strokeStyle = "#4a3422";
            g.lineWidth = 1.8;
            g.beginPath();
            g.moveTo(p[0] - 5, p[1] + 5);
            g.lineTo(p[0] + 4, p[1] - 7);
            g.moveTo(p[0] + 5, p[1] + 5);
            g.lineTo(p[0] - 4, p[1] - 7);
            g.stroke();
          }
        } else chimney(g, 0.75, 0.7, H + 10, 28, 0.2);
      },
      schoolSign: function (g, b, open) {
        const w = b.w;
        const d = b.h;
        const H = 39;
        wall(g, 0, d, 0, w, 0, 12, { kind: "upright", base: "#6a4a34" });
        wall(g, 1, w, 0, d, 0, 12, { kind: "upright", base: "#6a4a34" });
        wall(g, 0, d, 0, w, 12, H, PLASTER);
        wall(g, 1, w, 0, d, 12, H, PLASTER);
        beams(g, 0, d, [0, 0.98, 1.95, w - 0.08].map(function (a) { return [a, 0, 0.08, H]; }).concat([[0, 32, w, 2]]), "#4a2f22");
        beams(g, 1, w, [0, 0.94, d - 0.08].map(function (a) { return [a, 0, 0.08, H]; }).concat([[0, 32, d, 2]]), "#4a2f22");
        [0.52, 1.5, 2.46].forEach(function (a) { win(g, 0, d, a, 13, 0.74, 15, { rows: 3 }); });
        win(g, 1, w, 0.5, 13, 0.6, 15, { rows: 3 });
        door(g, 1, w, 1.46, 0, 0.7, 28, { open: open, noren: "#2f4f8a" });
        roof(g, 0, 0, w, d, H, { kind: "tile", col: "#3f6088", hip: 0.62, rise: 30, sag: 4, lift: 6, eave: 0.3, ridge: "x" });
        lampOn(g, w + 0.28, 0.95, 24, 4.4);
        // The board on the ridge.
        const p = at(w / 2, d / 2, H + 32);
        g.fillStyle = "#3a2418";
        g.fillRect(p[0] - 9, p[1] - 6, 2, 8);
        g.fillRect(p[0] + 7, p[1] - 6, 2, 8);
        g.fillStyle = "#4a2c1c";
        g.fillRect(p[0] - 13, p[1] - 29, 26, 25);
        g.fillStyle = "#f8eed8";
        g.fillRect(p[0] - 11, p[1] - 27, 22, 21);
        poly(g, [[p[0] - 17, p[1] - 28], [p[0] + 17, p[1] - 28], [p[0] + 11, p[1] - 35], [p[0] - 11, p[1] - 35]], "#3f6088");
        g.fillStyle = "#b8323c";
        g.font = "700 16px \"Noto Sans JP\", sans-serif";
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        const letter = ja ? "あ" : "Aa";
        const ink = g.measureText(letter);
        g.fillText(letter, p[0], p[1] - 16.5 + (ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2);
      },
      hallSign: function (g, b, open) {
        const w = b.w;
        const d = b.h;
        const H = 39;
        const paint = { kind: "upright", base: "#7c3038" };
        wall(g, 0, d, 0, w, 0, H, paint);
        wall(g, 1, w, 0, d, 0, H, paint);
        const gold = "#d8ac4c";
        beams(g, 0, d, [0, w - 0.1].map(function (a) { return [a, 0, 0.1, H]; }).concat([[0, 0, w, 3], [0, 30, w, 2]]), gold);
        beams(g, 1, w, [0, d - 0.1].map(function (a) { return [a, 0, 0.1, H]; }).concat([[0, 0, d, 3], [0, 30, d, 2]]), gold);
        [0.62, 1.5, 2.38].forEach(function (a) { win(g, 0, d, a, 9, 0.5, 15, { plain: true, frame: "#e2c078" }); });
        win(g, 1, w, 0.5, 9, 0.48, 15, { plain: true, frame: "#e2c078" });
        door(g, 1, w, 1.46, 0, 0.62, 26, { open: open, solid: true, col: "#2f5a7a" });
        const r = { kind: "shingle", col: "#a8323a", hip: 1.2, rise: 42, sag: 7, eave: 0.28, ridge: "x", crest: 0 };
        roof(g, 0, 0, w, d, H, r);
        // Cream stripes up the tent roof, gold edge, a star on top.
        const e = 0.28;
        const top = [w / 2, d / 2, H + 42];
        const stripe = function (A, B, R0, R1, n, dark) {
          for (let i = 1; i < n; i += 2) {
            const left = [];
            const right = [];
            for (let j = 0; j <= 6; j += 1) {
              const t = j / 6;
              [[i / n, left], [(i + 1) / n, right]].forEach(function (s) {
                const q = lerp3(lerp3(R0, R1, s[0]), lerp3(A, B, s[0]), t);
                s[1].push(at(q[0], q[1], q[2] - 7 * 4 * t * (1 - t)));
              });
            }
            poly(g, left.concat(right.reverse()), dark ? "#b7a079" : "#f0dfb8");
          }
        };
        stripe([-e, d + e, H - 3], [w + e, d + e, H - 3], [-e + 1.2, d / 2, top[2]], [w + e - 1.2, d / 2, top[2]], 9, false);
        stripe([w + e, -e, H - 3], [w + e, d + e, H - 3], [w + e - 1.2, d / 2, top[2]], [w + e - 1.2, d / 2, top[2]], 7, true);
        [[[-e, d + e], [w + e, d + e], 14], [[w + e, d + e], [w + e, -e], 11]].forEach(function (s) {
          for (let i = 0; i < s[2]; i += 1) {
            const p0 = at(lerp(s[0][0], s[1][0], i / s[2]), lerp(s[0][1], s[1][1], i / s[2]), H - 5);
            const p1 = at(lerp(s[0][0], s[1][0], (i + 1) / s[2]), lerp(s[0][1], s[1][1], (i + 1) / s[2]), H - 5);
            g.fillStyle = i % 2 ? "#f0dfb8" : "#c23c44";
            g.beginPath();
            g.moveTo(p0[0], p0[1]);
            g.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 13, p1[0], p1[1]);
            g.fill();
            g.fillStyle = "#ffdf8a";
            g.beginPath();
            g.arc(p0[0], p0[1] + 0.5, 1.4, 0, 7);
            g.fill();
          }
        });
        const p = at(top[0], top[1], top[2]);
        const star = [];
        for (let i = 0; i < 10; i += 1) {
          const R = i % 2 ? 5 : 11.5;
          star.push([p[0] + Math.cos(-1.571 + i * 0.6283) * R, p[1] - 13 + Math.sin(-1.571 + i * 0.6283) * R]);
        }
        g.fillStyle = "#4a3020";
        g.fillRect(p[0] - 1.2, p[1] - 6, 2.4, 8);
        poly(g, star, "#ffd766");
        g.strokeStyle = "#a9762a";
        g.lineWidth = 1;
        g.stroke();
      },
      healerSign: function (g, b, open) {
        const glass = ["#ffd98a", "#f0a060", "#c86a9a", "#7a86e8"];
        const RT = ja ? { kind: "tile", col: "#4c5f8a", sag: 4, lift: 5 } : { kind: "shingle", col: "#54688e" };
        if (b.nosign) {
          // The porch, with the door.
          const w = b.w;
          const d = b.h;
          const H = 38;
          wall(g, 1, w, 0, d, 0, 6, STONE);
          wall(g, 0, d, 0, w, 0, 6, STONE);
          wall(g, 1, w, 0, d, 6, H, ja ? PLASTER : PALE);
          wall(g, 0, d, 0, w, 6, H, ja ? PLASTER : PALE);
          if (ja) {
            beams(g, 0, d, [0, 0.98, 1.94, w - 0.08].map(function (a) { return [a, 0, 0.08, H]; }).concat([[0, 27, w, 2.4]]), "#7a3a2c");
            beams(g, 1, w, [0, 0.98, d - 0.08].map(function (a) { return [a, 0, 0.08, H]; }).concat([[0, 27, d, 2.4]]), "#7a3a2c");
          }
          lancet(g, 0, d, 0.5, 9, 0.36, 17, glass);
          lancet(g, 0, d, 2.5, 9, 0.36, 17, glass);
          [0.55, 1.45].forEach(function (a) { lancet(g, 1, w, a, 9, 0.34, 17, glass); });
          door(g, 0, d, 1.48, 0, 0.72, 23, { solid: !ja, open: open, col: "#7a4a2c" });
          roof(g, 0, 0, w, d, H, Object.assign({
            rise: 36, eave: 0.26, ridge: "y", gable: ja ? "#e2d6c2" : "#a3a4b2",
            onGable: function (side, w2, m) {
              const p = at(m, w2, H + 14);
              g.fillStyle = "#f3cf7a";
              g.beginPath();
              g.arc(p[0], p[1], 6, 0, 7);
              g.fill();
              g.strokeStyle = "#5a4a5a";
              g.lineWidth = 1.2;
              for (let i = 0; i < 4; i += 1) {
                g.beginPath();
                g.moveTo(p[0] - Math.cos(i * 0.785) * 6, p[1] - Math.sin(i * 0.785) * 6);
                g.lineTo(p[0] + Math.cos(i * 0.785) * 6, p[1] + Math.sin(i * 0.785) * 6);
                g.stroke();
              }
              g.beginPath();
              g.arc(p[0], p[1], 6, 0, 7);
              g.stroke();
            }
          }, RT));
          [0.98, 1.98].forEach(function (a) { lampOn(g, a, d + 0.24, 21, ja ? 4.4 : 3.4, ja ? null : "#8a6430"); });
          return;
        }
        // A strip of garden, the nave, a bell tower at its corner.
        const H = 50;
        wall(g, 0, 4, 1, 5, 0, 8, STONE);
        wall(g, 1, 5, 0, 4, 0, 8, STONE);
        wall(g, 0, 4, 1, 5, 8, H, ja ? PLASTER : PALE);
        wall(g, 1, 5, 0, 4, 8, H, ja ? PLASTER : PALE);
        if (ja) {
          beams(g, 1, 5, [0, 1, 2, 3].map(function (a) { return [a, 0, 0.09, H]; }).concat([[0, 40, 4, 2.6], [0, 8, 4, 2]]), "#7a3a2c");
          beams(g, 0, 4, [[1, 0, 0.09, H], [1, 40, 4, 2.6]], "#7a3a2c");
        } else {
          [0, 1, 2, 3].forEach(function (a) { wall(g, 1, 5.12, a, a + 0.16, 0, 36, PALE); });
        }
        [0.55, 1.55, 2.55].forEach(function (a) { lancet(g, 1, 5, a, 13, 0.4, 25, glass); });
        lancet(g, 0, 4, 1.5, 16, 0.36, 22, glass);
        roof(g, 1, 0, 5, 4, H, Object.assign({ rise: 54, eave: 0.28, ridge: "y", gable: ja ? "#e2d6c2" : "#a3a4b2" }, RT));
        // The garden wall and its bushes; the tree is drawn on its own (it moves).
        const bushAt = function (x, y, n) { const p = at(x, y); g.save(); g.translate(p[0], p[1]); const s = bush(n); g.drawImage(s.c, -s.ax * 0.8, -s.ay * 0.8, s.w * 0.8, s.h * 0.8); g.restore(); };
        bushAt(0.55, 1.4, 1);
        bushAt(0.6, 2.4, 3);
        bushAt(0.5, 4.3, 4);
        wall(g, 0, 5, 0, 1, 0, 11, STONE);
        wall(g, 1, 1, 4, 5, 0, 11, STONE);
        poly(g, [at(0, 4.86, 11), at(1, 4.86, 11), at(1, 5, 11), at(0, 5, 11)], "#a8a2a8");
        // The tower.
        const T = 96;
        wall(g, 0, 5, 4, 5, 0, T, ja ? PLASTER : PALE);
        wall(g, 1, 5, 4, 5, 0, T, ja ? PLASTER : PALE);
        const tb = ja ? "#7a3a2c" : "#c0b9b4";
        beams(g, 0, 5, [[4, 0, 0.08, T], [4.92, 0, 0.08, T], [4, 40, 1, 2.4], [4, 66, 1, 2.4], [4, T - 3, 1, 3]], tb);
        beams(g, 1, 5, [[4, 0, 0.08, T], [4.92, 0, 0.08, T], [4, 40, 1, 2.4], [4, 66, 1, 2.4], [4, T - 3, 1, 3]], tb);
        [0, 1].forEach(function (side) {
          lancet(g, side, 5, 4.5, 72, 0.44, 19, ["#2a2036", "#3a2c4a"]);
          lancet(g, side, 5, 4.5, 14, 0.36, 20, glass);
        });
        const bell = at(4.75, 5, 80);
        g.fillStyle = "#d8a94c";
        g.beginPath();
        g.arc(bell[0] - 8, bell[1] + 4, 4, 3.14, 0);
        g.fill();
        g.fillRect(bell[0] - 13, bell[1] + 4, 10, 2);
        roof(g, 4, 4, 5, 5, T, Object.assign({ rise: 40, hip: 0.8, eave: 0.3, ridge: "x", crest: 0, rows: 7 }, RT));
        const p = at(4.5, 4.5, T + 40);
        g.fillStyle = "#e8c468";
        g.fillRect(p[0] - 1.2, p[1] - 17, 2.4, 19);
        g.fillRect(p[0] - 5.5, p[1] - 11.5, 11, 2.4);
      },
      cathedral: function (g, b) {
        const w = b.w;
        const d = b.h;
        const H = 92;
        const glass = ["#ffb05a", "#d8567a", "#8a62d8", "#5a78e8"];
        const slate = "#3d4a72";
        const st = { kind: "stone", base: "#4c5068", cols: ["#7e849e", "#70768f", "#8b90a8", "#777d97"], size: 7 };
        // Aisle, buttresses, nave.
        wall(g, 1, w, 0, d - 2, 0, 46, st);
        for (let i = 0; i < 6; i += 1) lancet(g, 1, w, i + 0.55, 10, 0.4, 28, glass);
        slope(g, [w + 0.12, -0.1, 44], [w + 0.12, d - 2, 44], [w - 0.7, -0.1, 64], [w - 0.7, d - 2, 64], { kind: "shingle", col: slate, cols: 26, rows: 4, dark: true });
        wall(g, 1, w - 0.7, 0, d - 2, 62, H, st);
        for (let i = 0; i < 6; i += 1) lancet(g, 1, w - 0.7, i + 0.55, 66, 0.34, 20, glass);
        for (let i = 0; i < 6; i += 1) {
          wall(g, 1, w + 0.26, i + 0.02, i + 0.2, 0, 50, st);
          const q = at(w + 0.26, i + 0.11, 50);
          poly(g, [[q[0] - 4, q[1] + 1], [q[0] + 4, q[1] - 2], [q[0], q[1] - 15]], "#565f86");
        }
        roof(g, 0.7, 0, w - 0.7, d - 1.2, H, { kind: "shingle", col: slate, rise: 66, eave: 0.24, ridge: "y", gable: "#7e849e", crestCol: "#c9a24c", crest: 3 });
        // The spire over the crossing.
        const spire = function (cx, cy, z, r, h) {
          const e = [at(cx - r, cy + r, z), at(cx + r, cy + r, z), at(cx + r, cy - r, z), at(cx, cy, z + h)];
          poly(g, [e[0], e[1], e[3]], "#4a5884");
          poly(g, [e[1], e[2], e[3]], "#2c3558");
          g.strokeStyle = "rgba(200,212,255,0.4)";
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(e[0][0], e[0][1]);
          g.lineTo(e[3][0], e[3][1]);
          g.stroke();
          for (let i = 1; i < 9; i += 1) {
            const t = i / 9;
            g.strokeStyle = "rgba(10,12,30,0.35)";
            g.beginPath();
            g.moveTo(lerp(e[0][0], e[3][0], t), lerp(e[0][1], e[3][1], t));
            g.lineTo(lerp(e[1][0], e[3][0], t), lerp(e[1][1], e[3][1], t));
            g.lineTo(lerp(e[2][0], e[3][0], t), lerp(e[2][1], e[3][1], t));
            g.stroke();
          }
          g.fillStyle = "#e8c468";
          g.fillRect(e[3][0] - 1.2, e[3][1] - 15, 2.4, 17);
          g.fillRect(e[3][0] - 5, e[3][1] - 10.5, 10, 2.2);
        };
        wall(g, 0, 3.45, w / 2 - 0.45, w / 2 + 0.45, H + 40, H + 88, st);
        wall(g, 1, w / 2 + 0.45, 2.55, 3.45, H + 40, H + 88, st);
        spire(w / 2, 3, H + 86, 0.58, 84);
        // The porch between the towers, with its bad light.
        wall(g, 0, d - 0.12, 1.3, 3.7, 0, H + 6, st);
        roof(g, 1.3, d - 1.4, 3.7, d - 0.12, H + 6, { kind: "shingle", col: slate, rise: 34, eave: 0.12, ridge: "y", gable: "#7e849e", crestCol: "#c9a24c", crest: 3 });
        const face = function (a, z, r) {
          sheet(g, 0, d - 0.12, function () {
            g.fillStyle = "#c0bccb";
            g.beginPath();
            g.ellipse(a, z, r + 0.07, (r + 0.07) * 34, 0, 0, 7);
            g.fill();
            for (let i = 0; i < 12; i += 1) {
              g.fillStyle = ["#e8607e", "#f0b850", "#6a86f0", "#a868e0"][i % 4];
              g.beginPath();
              g.moveTo(a, z);
              for (let j = 0; j <= 3; j += 1) {
                const q = (i + 0.06 + 0.88 * j / 3) * 0.5236;
                g.lineTo(a + Math.cos(q) * r, z + Math.sin(q) * r * 34);
              }
              g.fill();
            }
            g.fillStyle = "#ffe6a8";
            g.beginPath();
            g.ellipse(a, z, r * 0.26, r * 9, 0, 0, 7);
            g.fill();
          });
        };
        face(2.5, 82, 0.46);
        sheet(g, 0, d - 0.12, function () {
          const arch = function (m, h, col) {
            g.fillStyle = col;
            g.beginPath();
            g.moveTo(2.5 - m, 0);
            g.lineTo(2.5 - m, h * 0.55);
            g.quadraticCurveTo(2.5 - m, h * 0.86, 2.5, h);
            g.quadraticCurveTo(2.5 + m, h * 0.86, 2.5 + m, h * 0.55);
            g.lineTo(2.5 + m, 0);
            g.fill();
          };
          arch(0.78, 62, "#b8b4c4");
          arch(0.7, 58, "#4a4460");
          arch(0.63, 54, "#9a94aa");
          const l = g.createLinearGradient(0, 0, 0, 46);
          l.addColorStop(0, "#ffd47a");
          l.addColorStop(0.35, "#f07a30");
          l.addColorStop(1, "#4a140e");
          arch(0.55, 49, l);
          arch(0.24, 31, "rgba(255,240,190,0.5)");
        });
        poly(g, [at(1.8, d - 0.12, 0), at(3.2, d - 0.12, 0), at(3.2, d + 0.12, 0), at(1.8, d + 0.12, 0)], "#d88a4c");
        // Two towers.
        const T = 140;
        [[0, 1.4], [3.6, 5]].forEach(function (x) {
          wall(g, 0, d, x[0], x[1], 0, T, st);
          wall(g, 1, x[1], d - 1.4, d, 0, T, st);
          const m = (x[0] + x[1]) / 2;
          const band = [[x[0] - 0.04, 44, 1.48, 3], [x[0] - 0.04, 94, 1.48, 3], [x[0] - 0.06, T - 4, 1.52, 5], [x[0], 0, 0.15, T], [x[1] - 0.15, 0, 0.15, T]];
          beams(g, 0, d, band, "#a4a8be");
          beams(g, 1, x[1], band.map(function (q) { return [q[0] - x[0] + d - 1.4, q[1], q[2], q[3]]; }), "#a4a8be");
          lancet(g, 0, d, m, 10, 0.5, 28, glass);
          lancet(g, 0, d, m, 54, 0.5, 32, glass);
          lancet(g, 0, d, m, 102, 0.6, 28, ["#332a48", "#241e36"]);
          lancet(g, 1, x[1], d - 0.7, 54, 0.5, 32, glass);
          lancet(g, 1, x[1], d - 0.7, 10, 0.5, 28, glass);
          lancet(g, 1, x[1], d - 0.7, 102, 0.6, 28, ["#332a48", "#241e36"]);
          spire(m, d - 0.7, T, 0.8, 92);
        });
      },
      well: function (g, b) {
        const c = at(1, 1);
        const x = c[0];
        const y = c[1] - 4;
        g.fillStyle = "rgba(10,14,34,0.4)";
        g.beginPath();
        g.ellipse(x + 3, y + 5, 35, 17, 0, 0, 7);
        g.fill();
        // The drum, stone by stone.
        const R = 29;
        const F = 0.47;
        const top = -21;
        g.fillStyle = "#4e4a50";
        g.beginPath();
        g.ellipse(x, y, R, R * F, 0, 0, 3.1416);
        g.lineTo(x - R, y + top);
        g.lineTo(x + R, y + top);
        g.fill();
        const rnd = rngOf(6);
        for (let r = 0; r < 4; r += 1) {
          const n = 9;
          for (let i = 0; i < n; i += 1) {
            const a0 = Math.PI * (i + (r % 2) * 0.5) / n;
            const a1 = Math.min(Math.PI, a0 + Math.PI / n);
            const z0 = r * 5.2;
            const pt = function (a, z) { return [x - Math.cos(a) * R, y + Math.sin(a) * R * F - z]; };
            poly(g, [pt(a0 + 0.02, z0 + 0.5), pt(a1 - 0.02, z0 + 0.5), pt(a1 - 0.02, z0 + 4.8), pt(a0 + 0.02, z0 + 4.8)], tone(["#99939a", "#87818a", "#a8a2a4"][Math.floor(rnd() * 3)], a0 > 1.7 ? -0.3 : -0.04));
          }
        }
        g.fillStyle = "#bdb6b4";
        g.beginPath();
        g.ellipse(x, y + top, R + 1.5, (R + 1.5) * F, 0, 0, 7);
        g.fill();
        g.fillStyle = "#2a2630";
        g.beginPath();
        g.ellipse(x, y + top + 0.5, R - 6, (R - 6) * F, 0, 0, 7);
        g.fill();
        g.fillStyle = "#2d6a8c";
        g.beginPath();
        g.ellipse(x, y + top + 3, R - 8, (R - 8) * F * 0.86, 0, 0, 7);
        g.fill();
        g.fillStyle = "rgba(225,238,255,0.55)";
        g.beginPath();
        g.ellipse(x - 6, y + top + 1, 6, 1.8, 0, 0, 7);
        g.fill();
        // Posts, a roof like the houses', a bucket.
        const wood = ja ? "#8a3a2a" : "#6b4a30";
        [-24, 21].forEach(function (dx) {
          g.fillStyle = tone(wood, -0.35);
          g.fillRect(x + dx, y + top - 31, 4.6, 33);
          g.fillStyle = wood;
          g.fillRect(x + dx, y + top - 31, 2.8, 33);
        });
        g.fillStyle = tone(wood, -0.15);
        g.fillRect(x - 25, y + top - 31, 51, 3.4);
        g.strokeStyle = "#d9c08a";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x, y + top - 32);
        g.lineTo(x, y + top - 14);
        g.stroke();
        poly(g, [[x - 5, y + top - 14], [x + 5, y + top - 14], [x + 4, y + top - 5], [x - 4, y + top - 5]], "#9a6c40");
        g.fillStyle = "#5a5a66";
        g.fillRect(x - 5, y + top - 12, 10, 1.3);
        g.save();
        g.translate(0, y + top - c[1] - 40 + 32);
        const o = ja ? { kind: "tile", col: "#4d5a78", hip: 0.5, rise: 24, sag: 2.5, lift: 4 } : { kind: "shingle", col: "#8c4434", rise: 28, gable: "#6b4a30" };
        roof(g, 0.32, 0.45, 1.68, 1.55, 0, Object.assign({ eave: 0.16, ridge: "x", drop: 0, crest: 3 }, o));
        g.restore();
      },
      hallProp: function (g) {
        const c = at(0.5, 0.5);
        g.translate(c[0], c[1] + 3);
        g.fillStyle = "rgba(10,14,34,0.4)";
        g.beginPath();
        g.ellipse(1, 2, 15, 7, 0, 0, 7);
        g.fill();
        for (let i = 0; i < 8; i += 1) {
          const a = i / 8;
          g.fillStyle = tone(i % 2 ? "#f0dfb8" : "#c23c44", a > 0.55 ? -0.3 : 0);
          g.beginPath();
          g.moveTo(-11 + 22 * a, -22);
          g.lineTo(-11 + 22 * (a + 0.13), -22);
          g.quadraticCurveTo(-13 + 26 * (a + 0.13), -11, -11 + 22 * (a + 0.13), 1.5);
          g.lineTo(-11 + 22 * a, 1.5);
          g.quadraticCurveTo(-13 + 26 * a, -11, -11 + 22 * a, -22);
          g.fill();
        }
        g.fillStyle = "#d8ac4c";
        g.fillRect(-12, -18, 24, 2.2);
        g.fillRect(-12, -5, 24, 2.2);
        g.fillStyle = "#4a2024";
        g.beginPath();
        g.ellipse(0, -22, 11, 4.6, 0, 0, 7);
        g.fill();
        [[-6, -23, "#ffd05a"], [1, -24, "#58a6d8"], [6, -22, "#f0dfb8"], [-1, -20.5, "#7dd6a0"], [2, -28, "#e85a5a"]].forEach(function (q) {
          g.fillStyle = q[2];
          g.beginPath();
          g.arc(q[0], q[1], 3.4, 0, 7);
          g.fill();
          g.fillStyle = "rgba(255,255,255,0.5)";
          g.beginPath();
          g.arc(q[0] - 1, q[1] - 1.2, 1, 0, 7);
          g.fill();
        });
      }
    };
    // How high a house's picture reaches over its ground.
    const TALL = { cathedral: 290, healerSign: 170, innSign: 150, smithSign: 105, herbalistSign: 90, schoolSign: 125, hallSign: 125, well: 100, hallProp: 40 };
    function doorOpen(b) {
      return (level.doors || []).some(function (d) { return d.open && d.x >= b.x && d.x < b.x + b.w && d.y >= b.y && d.y < b.y + b.h; });
    }
    function picture(b) {
      const up = TALL[b.label] || 100;
      const half0 = b.h * 32 + 26;
      const half1 = b.w * 32 + 26;
      const down = (b.w + b.h) * 16 + 24;
      const open = doorOpen(b);
      const key = "house" + b.label + (b.nosign ? "n" : "") + (open ? "o" : "") + (ja ? "j" : "e");
      return k.sprite(key, half0 + half1, up + down, half0, up, function (g) { PAINT[b.label](g, b, open); }, Math.min(1, 3 / v.zoom));
    }
    // Just after arriving, paints what is not in view yet, one picture a frame, so that nothing
    // has to be painted in the middle of a walk.
    function warm() {
      if (warmZ !== v.zoom) {
        warmZ = v.zoom;
        todo = [];
        level.trees.forEach(function (t, i) { [0, 1].forEach(function (part) { todo.push(function () { treePart(L.trees[i % L.trees.length], i % 3, part); }); }); });
        level.buildings.forEach(function (b) { todo.push(function () { picture(b); }); });
        L.wild.forEach(function (name) { [0, 1, 2].forEach(function (n) { [0, 1].forEach(function (part) { todo.unshift(function () { treePart(name, n, part); }); }); }); });
      }
      const t0 = performance.now();
      while (todo.length && performance.now() - t0 < 2) todo.pop()();
    }
    function house(b) {
      const up = TALL[b.label] || 100;
      const px = X(b.x, b.y);
      const py = Y(b.x, b.y);
      const half0 = b.h * 32 + 26;
      const half1 = b.w * 32 + 26;
      const down = (b.w + b.h) * 16 + 24;
      if (px + half1 < v.x0 || px - half0 > v.x1 || py - up > v.y1 || py + down < v.y0) return;
      k.put(picture(b), px, py);
      if (b.label === "healerSign" && !b.nosign) {
        const t = GARDEN()[0];
        tree(t[2], 1, t[0] + 0.5, t[1] + 0.5, 1.1);
      }
      if (b.label === "smithSign") k.smoke(px + (0.95 - 0.85) * 32, py + 1.8 * 16 - 88);
      if (b.label === "innSign" && !ja) k.smoke(px + (0.8 - 1.1) * 32, py + 1.9 * 16 - 138);
      if (b.label === "herbalistSign") {
        if (!ja) k.smoke(px + 1, py + 1.45 * 16 - 74);
        cauldron(b);
        cat(px + (2.2 - 1) * 32, py + 3.2 * 16 - 65);
      }
    }
    function cauldron(b) {
      const x = X(b.x + b.w + 0.35, b.y + b.h * 0.55);
      const y = Y(b.x + b.w + 0.35, b.y + b.h * 0.55) + 6;
      const s = k.sprite("cauldron", 44, 52, 22, 36, function (g) {
        g.strokeStyle = "#4a3422";
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(-12, 8);
        g.lineTo(-1, -26);
        g.lineTo(12, 7);
        g.moveTo(-1, -26);
        g.lineTo(0, -10);
        g.stroke();
        [[-7, 6], [0, 8], [7, 6]].forEach(function (p) {
          g.fillStyle = "#ff8a30";
          g.beginPath();
          g.ellipse(p[0], p[1], 3.4, 2, 0, 0, 7);
          g.fill();
        });
        g.fillStyle = "#26242c";
        g.beginPath();
        g.ellipse(0, -1, 10.5, 8, 0, 0, 7);
        g.fill();
        g.fillStyle = "#44414e";
        g.beginPath();
        g.ellipse(0, -6, 10, 4.2, 0, 0, 7);
        g.fill();
        g.fillStyle = "#6be07c";
        g.beginPath();
        g.ellipse(0, -6, 7.8, 3, 0, 0, 7);
        g.fill();
      });
      k.put(s, x, y);
      for (let n = 0; n < 4; n += 1) {
        const l = v.still ? (n + 0.5) / 4 : (v.t * 0.5 + n / 4) % 1;
        ctx.globalAlpha = 0.7 * (1 - l);
        ctx.fillStyle = "#a8ffb0";
        ctx.beginPath();
        ctx.arc(x + Math.sin(n * 2.4 + l * 4) * 5, y - 8 - l * 16, 1.5 - l * 0.7, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // The herbalist's cat, asleep on the thatch; its tail moves.
    function cat(x, y) {
      const t = v.still ? 0 : Math.sin(v.t * 1.4) * 3;
      const col = ja ? "#f2ece2" : "#3a3238";
      ctx.strokeStyle = col;
      ctx.lineCap = "round";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 1);
      ctx.quadraticCurveTo(x + 12, y + 3, x + 11 + t * 0.4, y - 3 - t);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, 7.5, 4 + (v.still ? 0 : Math.sin(v.t * 1.9) * 0.25), 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 6, y - 1.6, 3.4, 0, 7);
      ctx.moveTo(x - 9, y - 3);
      ctx.lineTo(x - 8.4, y - 7);
      ctx.lineTo(x - 6.2, y - 4.4);
      ctx.moveTo(x - 5.8, y - 4.4);
      ctx.lineTo(x - 3.6, y - 6.8);
      ctx.lineTo(x - 3, y - 2.8);
      ctx.fill();
      if (ja) {
        ctx.fillStyle = "#d98a3c";
        ctx.beginPath();
        ctx.ellipse(x + 2, y - 2, 3, 1.8, 0.2, 0, 7);
        ctx.fill();
      }
    }

    // --- Things on the road ----------------------------------------------------------------------
    function post() {
      return k.sprite("post", 40, 62, 20, 54, function (g) {
        g.fillStyle = "rgba(10,14,34,0.4)";
        g.beginPath();
        g.ellipse(1, 2, 9, 4, 0, 0, 7);
        g.fill();
        g.fillStyle = "#33221c";
        g.fillRect(-1.6, -47, 3.6, 49);
        g.fillStyle = "#6e4a38";
        g.fillRect(-1.6, -47, 1.8, 49);
        g.fillRect(-1, -46, 13, 2);
        poly(g, [[-7, -46], [15, -46], [8, -51], [-1, -51]], "#46506c");
      });
    }
    // The lantern of a new hero's first steps: bigger, and dark until its word is typed.
    function lamp(tx, ty, lit) {
      ctx.save();
      ctx.translate(X(tx + 0.5, ty + 0.5), Y(tx + 0.5, ty + 0.5));
      ctx.scale(1.3, 1.3);
      k.put(post(), 0, 0);
      ctx.translate(9, -44);
      if (!v.still) ctx.rotate(Math.sin(v.t * 1.3) * 0.08);
      k.put(lit ? paper() : k.sprite("paperOff", 20, 28, 10, 2, function (g) {
        g.fillStyle = "#6a6470";
        g.beginPath();
        g.ellipse(0, 11, 6.6, 8.4, 0, 0, 7);
        g.fill();
        g.strokeStyle = "rgba(20,16,30,0.55)";
        g.lineWidth = 0.6;
        for (let i = -2; i <= 2; i += 1) {
          g.beginPath();
          g.ellipse(0, 11 + i * 2.9, 6.6 * Math.sqrt(1 - i * i * 0.1), 1.3, 0, 0, 3.14);
          g.stroke();
        }
        g.fillStyle = "#241614";
        g.fillRect(-3.4, 1.6, 6.8, 1.8);
        g.fillRect(-3.4, 18.6, 6.8, 1.8);
      }), 0, 0);
      ctx.restore();
    }
    function paper() {
      return k.sprite("paper", 20, 28, 10, 2, function (g) {
        const l = g.createLinearGradient(0, 2, 0, 20);
        l.addColorStop(0, "#d83a26");
        l.addColorStop(0.5, "#ffb060");
        l.addColorStop(1, "#c42e1c");
        g.fillStyle = l;
        g.beginPath();
        g.ellipse(0, 11, 6.6, 8.4, 0, 0, 7);
        g.fill();
        g.strokeStyle = "rgba(90,16,10,0.4)";
        g.lineWidth = 0.6;
        for (let i = -2; i <= 2; i += 1) {
          g.beginPath();
          g.ellipse(0, 11 + i * 2.9, 6.6 * Math.sqrt(1 - i * i * 0.1), 1.3, 0, 0, 3.14);
          g.stroke();
        }
        g.fillStyle = "#241614";
        g.fillRect(-3.4, 1.6, 6.8, 1.8);
        g.fillRect(-3.4, 18.6, 6.8, 1.8);
        g.fillRect(-0.4, 20, 0.8, 5);
      });
    }
    function lantern(tx, ty) {
      const x = X(tx + 0.5, ty + 0.5);
      const y = Y(tx + 0.5, ty + 0.5);
      if (x < v.x0 - 30 || x > v.x1 + 30 || y < v.y0 - 10 || y > v.y1 + 60) return;
      const s = post();
      k.put(s, x, y);
      ctx.save();
      ctx.translate(x + 9, y - 44);
      if (!v.still) ctx.rotate(Math.sin(v.t * 1.3 + tx) * 0.08);
      k.put(paper(), 0, 0);
      ctx.restore();
    }
    function torii(tr) {
      const s = k.sprite("torii", 150, 130, 100, 92, function (g) {
        const a = at(0.5, 0);
        const b = at(0.5, tr.h);
        const RED = "#c8402e";
        const post = function (p) {
          g.fillStyle = "rgba(10,14,34,0.4)";
          g.beginPath();
          g.ellipse(p[0] + 2, p[1] + 1, 9, 4.4, 0, 0, 7);
          g.fill();
          const l = g.createLinearGradient(p[0] - 4.5, 0, p[0] + 4.5, 0);
          l.addColorStop(0, "#e8664c");
          l.addColorStop(0.5, RED);
          l.addColorStop(1, "#7c1e18");
          g.fillStyle = l;
          g.fillRect(p[0] - 4.2, p[1] - 66, 8.4, 66);
          g.fillStyle = "#2a1c20";
          g.fillRect(p[0] - 4.8, p[1] - 5, 9.6, 6);
        };
        const beam = function (z, h, over, bend, col) {
          const pts = [];
          const low = [];
          for (let i = 0; i <= 12; i += 1) {
            const t = -over + (1 + 2 * over) * i / 12;
            const e = (2 * i / 12 - 1);
            const q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - z - bend * e * e];
            pts.push(q);
            low.unshift([q[0], q[1] + h]);
          }
          poly(g, pts.concat(low), col);
        };
        post(a);
        beam(48, 6.5, 0.14, 0, "#a8301f");
        poly(g, [[(a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2 - 62], [(a[0] + b[0]) / 2 + 5, (a[1] + b[1]) / 2 - 62], [(a[0] + b[0]) / 2 + 5, (a[1] + b[1]) / 2 - 46], [(a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2 - 46]], "#2a1c20");
        beam(68, 7.5, 0.26, 4, RED);
        beam(73, 5, 0.32, 6, "#39405c");
        beam(74.4, 1.6, 0.32, 6, "#7480a4");
        // The straw rope with its paper strips.
        g.strokeStyle = "#e6d6a4";
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(a[0], a[1] - 44);
        g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 34, b[0], b[1] - 44);
        g.stroke();
        g.fillStyle = "#fffaf0";
        [0.28, 0.5, 0.72].forEach(function (t) {
          const x = lerp(a[0], b[0], t);
          const y = lerp(a[1], b[1], t) - 44 + 20 * t * (1 - t);
          poly(g, [[x - 2, y], [x + 2, y], [x + 4, y + 5], [x + 1, y + 5], [x + 3, y + 11], [x - 2, y + 6], [x, y + 5]], "#fffaf0");
        });
        post(b);
      });
      k.put(s, X(tr.x, tr.y), Y(tr.x, tr.y));
    }
    // Cords round the square: paper lanterns, or flags and small lamps.
    const CORDS = [
      [[21, 20, 34], [23.1, 21, 44], 8], [[18, 20, 34], [17, 23, 30], 9]
    ];
    function cords() {
      CORDS.forEach(function (c, n) {
        const a = [X(c[0][0], c[0][1]), Y(c[0][0], c[0][1]) - c[0][2]];
        const b = [X(c[1][0], c[1][1]), Y(c[1][0], c[1][1]) - c[1][2]];
        if (Math.max(a[0], b[0]) < v.x0 || Math.min(a[0], b[0]) > v.x1 || Math.min(a[1], b[1]) > v.y1 || Math.max(a[1], b[1]) < v.y0 - 40) return;
        const sway = v.still ? 0 : Math.sin(v.t * 1.1 + n) * 1.2;
        const pt = function (t) { return [lerp(a[0], b[0], t) + sway * 4 * t * (1 - t), lerp(a[1], b[1], t) + c[2] * 4 * t * (1 - t)]; };
        ctx.strokeStyle = "#1c1418";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        for (let i = 0; i <= 10; i += 1) { const p = pt(i / 10); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
        ctx.stroke();
        const m = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (ja ? 20 : 11)));
        for (let i = 1; i < m; i += 1) {
          const p = pt(i / m);
          if (ja) {
            ctx.save();
            ctx.translate(p[0], p[1]);
            ctx.scale(0.62, 0.62);
            k.put(paper(), 0, 0);
            ctx.restore();
          } else {
            poly(ctx, [[p[0] - 3.4, p[1]], [p[0] + 3.4, p[1]], [p[0] + sway, p[1] + 8]], ["#e0b045", "#c23c44", "#3f7fa8", "#f0dfb8"][i % 4]);
          }
        }
      });
    }
    // Where the cords' lights hang, for the light picture.
    function cordLights() {
      return CORDS.map(function (c) { return { x: (c[0][0] + c[1][0]) / 2, y: (c[0][1] + c[1][1]) / 2, z: (c[0][2] + c[1][2]) / 2 - c[2] }; });
    }

    // --- Moving things ---------------------------------------------------------------------------
    function water() {
      const t = v.still ? 2 : v.t;
      // Light running down the brook.
      ctx.save();
      ctx.lineCap = "round";
      const soft = new Path2D();
      const bright = new Path2D();
      for (let i = 0; i < 150; i += 1) {
        const s = (hash(i, 1, 91) * brook.len + t * (0.5 + hash(i, 2, 91) * 0.4)) % brook.len;
        const p = brookAt(s);
        const l = Math.hypot(p.dx, p.dy) || 1;
        const off = (hash(i, 3, 91) - 0.5) * BROOK_W * 1.3;
        const x = p.x - p.dy / l * off;
        const y = p.y + p.dx / l * off;
        const q = [X(x, y), Y(x, y)];
        if (q[0] < v.x0 - 10 || q[0] > v.x1 + 10 || q[1] < v.y0 - 10 || q[1] > v.y1 + 10) continue;
        if (lakeAt(x, y) > 0 || (p.x > 11.6 && p.x < 13.2 && paved(Math.floor(x), Math.floor(y)))) continue;
        const len = 0.1 + hash(i, 4, 91) * 0.22;
        const e = [X(x + p.dx / l * len, y + p.dy / l * len), Y(x + p.dx / l * len, y + p.dy / l * len)];
        const path = i % 3 ? soft : bright;
        path.moveTo(q[0], q[1]);
        path.lineTo(e[0], e[1]);
      }
      ctx.strokeStyle = "rgba(150,196,230,0.4)";
      ctx.lineWidth = 1.1;
      ctx.stroke(soft);
      ctx.strokeStyle = "rgba(236,246,255,0.75)";
      ctx.lineWidth = 0.9;
      ctx.stroke(bright);
      // The lake: short level lines that come and go; the moon's road among them.
      const w = new Path2D();
      const m = new Path2D();
      const gx = 20;
      const gy = 6;
      if (Math.max((v.x1 - v.ox) / TW + (v.y1 - v.oy) / TH, (v.y1 - v.oy) / TH - (v.x0 - v.ox) / TW) > 40) {
        for (let r = Math.floor((v.y0 - v.oy) / gy); r * gy + v.oy < v.y1; r += 1) {
          for (let c = Math.floor((v.x0 - v.ox) / gx) - 1; c * gx + v.ox < v.x1; c += 1) {
            const wx = c * gx + hash(c, r, 95) * gx + Math.sin(t * 0.5 + r) * 3;
            const wy = r * gy + hash(c, r, 96) * gy;
            const x = wx / TW + wy / TH;
            const y = wy / TH - wx / TW;
            if (Math.max(x, y) < 40.5 || lakeAt(x, y) < 0.25) continue;
            const a = Math.sin(t * 0.9 + hash(c, r, 97) * 6.28);
            if (a < 0.1) continue;
            const len = 4 + a * 9;
            const path = Math.abs(wx) < 60 + 40 * hash(c, r, 98) ? m : w;
            path.moveTo(wx + v.ox - len / 2, wy + v.oy);
            path.lineTo(wx + v.ox + len / 2, wy + v.oy);
          }
        }
        ctx.strokeStyle = "rgba(170,206,232,0.5)";
        ctx.lineWidth = 1;
        ctx.stroke(w);
        ctx.strokeStyle = "rgba(255,246,214,0.85)";
        ctx.lineWidth = 1.3;
        ctx.stroke(m);
      }
      ctx.restore();
      // Two ducks on the brook.
      [0, 1].forEach(function (n) {
        const span = 9;
        const f = v.still ? 0.4 : 0.5 - 0.5 * Math.cos(t * 0.05 + n * 0.12);
        const s = ducks + 0.6 + f * span + n * 0.8;
        const p = brookAt(Math.min(brook.len - 1, s));
        const dir = (p.dx - p.dy) * (Math.sin(t * 0.05 + n * 0.12) >= 0 ? 1 : -1) >= 0 ? 1 : -1;
        if (paved(Math.floor(p.x), Math.floor(p.y))) return;
        const x = X(p.x, p.y);
        const y = Y(p.x, p.y) + (v.still ? 0 : Math.sin(t * 2 + n) * 0.5);
        if (x < v.x0 - 12 || x > v.x1 + 12 || y < v.y0 - 12 || y > v.y1 + 12) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * (n ? 0.8 : 0.95), n ? 0.8 : 0.95);
        ctx.strokeStyle = "rgba(230,242,255,0.5)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(-2, 2, 11, 3.6, 0, 0.6, 5.6);
        ctx.stroke();
        ctx.fillStyle = n ? "#a58460" : "#d9d2c6";
        ctx.beginPath();
        ctx.ellipse(0, -1, 7, 4, 0, 0, 7);
        ctx.moveTo(-5, -2);
        ctx.lineTo(-10, -5);
        ctx.lineTo(-4, -4);
        ctx.fill();
        ctx.fillStyle = n ? "#8a6a48" : "#2f6b52";
        ctx.beginPath();
        ctx.arc(6, -6, 2.9, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e8a23c";
        ctx.fillRect(8.4, -6.2, 3, 1.5);
        ctx.restore();
      });
    }
    // Rings round the hero's feet while they wade.
    function wade() {
      if (!wet(v.hx + 0.5, v.hy + 0.75)) return;
      const x = X(v.hx + 0.5, v.hy + 0.5);
      const y = Y(v.hx + 0.5, v.hy + 0.5) + 2;
      ctx.fillStyle = "rgba(84,136,160,0.72)";
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 3.4, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(235,246,255,0.75)";
      ctx.lineWidth = 0.9;
      for (let i = 0; i < 2; i += 1) {
        const l = v.still ? 0.3 + i * 0.4 : (v.t * 0.8 + i * 0.5) % 1;
        ctx.globalAlpha = 1 - l;
        ctx.beginPath();
        ctx.ellipse(x, y, 8 + l * 12, 3 + l * 5, 0, 0, 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // Petals or leaves on the wind, over the whole view.
    function petals() {
      const W = v.x1 - v.x0 + 60;
      const H = v.y1 - v.y0 + 60;
      const t = v.still ? 5 : v.t;
      const n = Math.round(Math.min(34, W * H / 6200) * (ja ? 1 : 0.55));
      for (let i = 0; i < n; i += 1) {
        const sp = 0.7 + hash(i, 1, 101) * 0.7;
        const x = v.x0 - 30 + (((hash(i, 2, 101) * W + t * 13 * sp + v.ox) % W) + W) % W;
        const y = v.y0 - 30 + (((hash(i, 3, 101) * H + t * 8 * sp + v.oy + Math.sin(t * 0.8 + i) * 9) % H) + H) % H;
        const a = t * (0.8 + sp) + i;
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = L.petals[i % 3];
        ctx.beginPath();
        ctx.ellipse(x, y, 2, 1.25 * Math.abs(Math.cos(a)) + 0.35, a * 0.6, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Mist lying over the forest edge and the lake.
    function mist() {
      const s = k.sprite("vmist", 200, 60, 100, 30, function (g) {
        g.scale(1, 0.3);
        const m = g.createRadialGradient(0, 0, 0, 0, 0, 100);
        m.addColorStop(0, "rgba(184,196,240,0.36)");
        m.addColorStop(0.5, "rgba(176,188,236,0.14)");
        m.addColorStop(1, "rgba(176,188,236,0)");
        g.fillStyle = m;
        g.fillRect(-100, -100, 200, 200);
      }, 0.3);
      const t = v.still ? 0 : v.t;
      for (let i = 0; i < 40; i += 1) {
        const far = i % 4 === 0;
        const along = hash(i, 1, 111) * 46 - 2 + Math.sin(t * 0.05 + i) * 1.6;
        const out = far ? 42 + hash(i, 2, 111) * 3 : -hash(i, 2, 111) * 4;
        const x = X(i % 2 ? along : out, i % 2 ? out : along);
        const y = Y(i % 2 ? along : out, i % 2 ? out : along);
        const w = 130 + hash(i, 3, 111) * 130;
        if (x + w < v.x0 || x - w > v.x1 || y + 40 < v.y0 || y - 40 > v.y1) continue;
        ctx.drawImage(s.c, x - w, y - w * 0.3, w * 2, w * 0.6);
      }
    }

    function begin(view, english) {
      v = view;
      const hw = canvas.width / 2 / v.zoom;
      const hh = canvas.height / 2 / v.zoom;
      v.x0 = canvas.width / 2 - hw;
      v.x1 = canvas.width / 2 + hw;
      v.y0 = canvas.height / 2 - hh;
      v.y1 = canvas.height / 2 + hh;
      if (level !== v.level) {
        if (ja !== !english) { back = null; k.clear(); }
        level = v.level;
        ja = !english;
        L = ja ? LOOK.ja : LOOK.en;
        pieces = {};
        wild = null;
        warmZ = 0;
        near9 = [];
        makeBrook();
      }
    }
    // Leaving the village: its pictures can go.
    function rest() { pieces = {}; level = null; back = null; }

    return {
      begin: begin, warm: warm, rest: rest, backdrop: backdrop, ground: ground, water: water, forest: forest, border: border, tree: townTree, house: house,
      lantern: lantern,
      lamp: lamp, torii: torii, cords: cords, cordLights: cordLights, wade: wade, petals: petals, mist: mist
    };
  }

  window.LANGUAGE_HELL_VILLAGE = { create: create };
})();
