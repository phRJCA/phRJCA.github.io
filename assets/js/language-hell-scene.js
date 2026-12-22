/* Language Hell: how the dungeon looks. Worn stone, torches and candles, soft light and shadow.
   Only drawing: it reads the level (tiles, what is explored and in sight) and never changes it.
   Decoration is placed by a hash of the level's seed, not by the game's random numbers, so the
   seeded levels come out the same with or without it.

   Every piece (stone, wall, flame, glow) is painted once at the screen's sharpness and then only
   copied. The floor's light is a small picture with one pixel per tile, stretched over the stones;
   walls take the light of the floor in front of them. */
(function () {
  "use strict";

  const TW = 64;
  const TH = 32;
  const WALL_H = 28;
  const MOODS = {
    // Floor 1: the nave. Pale limestone, moon through the windows, warm torches.
    nave: {
      stone: ["#a09789", "#938a7d", "#aca291", "#8b8379"], gap: "#2b2521", moss: "#5d6b46",
      left: ["#857d86", "#7a727d", "#8f8790"], right: ["#5c5562", "#534d5a", "#655e6b"], trim: "#a59ca0",
      top: "#4b4652", ambient: [38, 40, 62], hero: [255, 232, 200], torch: [255, 158, 74], flame: "amber", speck: "255,236,200"
    },
    // Floor 2: the crypt. Damp green-grey stone, bones and chains, lower light.
    crypt: {
      stone: ["#7f8478", "#747a70", "#8a8c7c", "#6c736c"], gap: "#1b211d", moss: "#4f7040",
      left: ["#6b7069", "#61675f", "#757a70"], right: ["#474d49", "#3f4541", "#505651"], trim: "#8a8e80",
      top: "#3a403d", ambient: [24, 44, 46], hero: [255, 230, 192], torch: [255, 142, 58], flame: "amber", speck: "170,230,190"
    },
    // Floor 3: the night garden. Violet stone gone soft with moss, glass lanterns, glowing mushrooms.
    garden: {
      stone: ["#7d74a0", "#736a96", "#877dab", "#6b638d"], gap: "#191430", moss: "#3f9a8c",
      left: ["#6d6296", "#63588b", "#776ba1"], right: ["#453c69", "#3e355f", "#4d4474"], trim: "#a294c9",
      top: "#352d55", ambient: [40, 32, 84], hero: [240, 226, 255], torch: [120, 226, 214], flame: "glass", speck: "170,255,226"
    },
    // Mimo's parlour on it: plum and rose, warm lanterns.
    parlor: {
      stone: ["#96708f", "#8b6685", "#a17a98", "#825e7c"], gap: "#26132a", moss: "#d6a5bd",
      left: ["#8a5f86", "#7f567b", "#956a90"], right: ["#573857", "#4e324f", "#613f60"], trim: "#d9ae9f",
      top: "#48304c", ambient: [66, 38, 72], hero: [255, 228, 214], torch: [255, 190, 128], flame: "glass", speck: "255,222,170"
    },
    // The boss's chamber: black-red stone round an old seal.
    boss: {
      stone: ["#75666a", "#6a5c61", "#7f6e6f", "#61555b"], gap: "#1c1013", moss: "#5a2c30",
      left: ["#6e5a60", "#644f56", "#775f64"], right: ["#48383f", "#403138", "#503d44"], trim: "#96716a",
      top: "#3d2f36", ambient: [58, 24, 32], hero: [255, 226, 194], torch: [255, 104, 58], flame: "red", speck: "255,130,70"
    }
  };
  // How the stones of a tile are laid ([u0, v0, u1, v1] in the tile's own square).
  const LAYOUTS = [
    [[0, 0, 1, 1]],
    [[0, 0, 0.5, 1], [0.5, 0, 1, 1]],
    [[0, 0, 1, 0.5], [0, 0.5, 1, 1]],
    [[0, 0, 0.62, 1], [0.62, 0, 1, 0.45], [0.62, 0.45, 1, 1]],
    [[0, 0, 1, 0.6], [0, 0.6, 0.4, 1], [0.4, 0.6, 1, 1]],
    [[0, 0, 0.45, 0.5], [0.45, 0, 1, 0.5], [0, 0.5, 0.6, 1], [0.6, 0.5, 1, 1]],
    [[0, 0, 0.38, 1], [0.38, 0, 1, 0.55], [0.38, 0.55, 1, 1]]
  ];
  const FLOORS = 16;
  const WALLS = 10;

  function hash(a, b, c) {
    let h = (a * 374761393 + b * 668265263 + (c || 0) * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rngOf(seed) {
    let i = 0;
    return function () {
      i += 1;
      return hash(seed, i, 77);
    };
  }
  function mix(hex, to, k) {
    const a = parseInt(hex.slice(1), 16);
    const b = parseInt(to.slice(1), 16);
    const f = function (s) { return Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); };
    return "rgb(" + f(16) + "," + f(8) + "," + f(0) + ")";
  }
  // Lighter (k > 0) or darker (k < 0).
  function tone(hex, k) { return mix(hex, k > 0 ? "#fff4e0" : "#0a070c", Math.abs(k)); }

  function create(host) {
    const ctx = host.ctx;
    const canvas = host.canvas;
    const KIND = host.KIND;
    let cache = {};
    let Z = 0;
    let v = null; // this frame's view
    let level = null;
    let plan = null; // where the level's decoration stands
    let vis = null; // how much each tile is in sight, eased
    let known = null; // how much each tile has been discovered, eased
    let bright = null; // this frame's brightness per tile
    const map = document.createElement("canvas");
    const mapCtx = map.getContext("2d", { willReadFrequently: true });
    let mapImg = null;
    // The same light, four times the size and smooth. The careful smoothing is only done here, on a
    // small picture: over the whole screen it halved the frame rate.
    const soft = document.createElement("canvas");
    const softCtx = soft.getContext("2d");

    // --- Painted once -------------------------------------------------------------------------
    // w x h units with the origin at (ax, ay); q: sharpness (1 = the screen's).
    function sprite(key, w, h, ax, ay, paint, q) {
      let s = cache[key];
      if (!s) {
        const z = Math.max(0.25, Z * (q || 1));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.ceil(w * z));
        c.height = Math.max(1, Math.ceil(h * z));
        const g = c.getContext("2d");
        g.scale(z, z);
        g.translate(ax, ay);
        paint(g);
        s = cache[key] = { c: c, w: c.width / z, h: c.height / z, ax: ax, ay: ay };
      }
      return s;
    }
    function put(s, x, y) { ctx.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h); }
    // The same shape, all in one dark colour (laid over a piece to take its light away).
    function shade(key, s) {
      let d = cache[key];
      if (!d) {
        const c = document.createElement("canvas");
        c.width = s.c.width;
        c.height = s.c.height;
        const g = c.getContext("2d");
        g.drawImage(s.c, 0, 0);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = "#07060c";
        g.fillRect(0, 0, c.width, c.height);
        d = cache[key] = { c: c, w: s.w, h: s.h, ax: s.ax, ay: s.ay };
      }
      return d;
    }
    function dim(key, s, x, y, k) {
      if (k > 0.985) return;
      ctx.globalAlpha = Math.min(1, 1 - k);
      put(shade(key, s), x, y);
      ctx.globalAlpha = 1;
    }
    function glow(rgb, x, y, r, a, flat) {
      const s = sprite("glow" + rgb, 64, 64, 32, 32, function (g) {
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 32);
        gr.addColorStop(0, "rgba(" + rgb + ",0.9)");
        gr.addColorStop(0.25, "rgba(" + rgb + ",0.42)");
        gr.addColorStop(0.6, "rgba(" + rgb + ",0.1)");
        gr.addColorStop(1, "rgba(" + rgb + ",0)");
        g.fillStyle = gr;
        g.fillRect(-32, -32, 64, 64);
      }, 0.5);
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      const ry = r * (flat || 1);
      ctx.drawImage(s.c, x - r, y - ry, r * 2, ry * 2);
      ctx.globalAlpha = 1;
    }

    // A point of a tile (u to the lower right, w to the lower left, z up) on the screen.
    function P(u, w, z) { return [(u - w) * (TW / 2), (u + w) * (TH / 2) - (z || 0)]; }
    function poly(g, pts, fill) {
      g.beginPath();
      pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    // A box standing on the tile: its top, its lower left face and its lower right face.
    function box(g, u0, w0, u1, w1, z0, z1, top, left, right) {
      poly(g, [P(u0, w1, z0), P(u1, w1, z0), P(u1, w1, z1), P(u0, w1, z1)], left);
      poly(g, [P(u1, w0, z0), P(u1, w1, z0), P(u1, w1, z1), P(u1, w0, z1)], right);
      poly(g, [P(u0, w0, z1), P(u1, w0, z1), P(u1, w1, z1), P(u0, w1, z1)], top);
    }
    function speckle(g, rnd, n, u0, w0, uw, wh, size, dark, light) {
      for (let i = 0; i < n; i += 1) {
        g.fillStyle = rnd() < 0.6 ? "rgba(0,0,0," + (dark * (0.4 + rnd() * 0.6)).toFixed(3) + ")" : "rgba(255,244,225," + (light * (0.4 + rnd() * 0.6)).toFixed(3) + ")";
        const s = size * (0.5 + rnd());
        g.fillRect(u0 + rnd() * uw, w0 + rnd() * wh, s, s * (0.6 + rnd() * 0.8));
      }
    }

    // --- Floor --------------------------------------------------------------------------------
    function paintFloor(g, M, n) {
      const rnd = rngOf(n * 31 + 7);
      g.save();
      // A hair larger than the tile, so no gap shows between two of them.
      g.beginPath();
      g.moveTo(0, -0.5);
      g.lineTo(TW / 2 + 1, TH / 2);
      g.lineTo(0, TH + 0.5);
      g.lineTo(-TW / 2 - 1, TH / 2);
      g.closePath();
      g.clip();
      g.fillStyle = M.gap;
      g.fillRect(-TW, -TH, TW * 2, TH * 3);
      g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
      const lay = LAYOUTS[[0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 0, 3, 5, 6][n % FLOORS]];
      const gap = 0.017;
      lay.forEach(function (r) {
        const col = M.stone[Math.floor(rnd() * M.stone.length)];
        const u0 = r[0] + gap;
        const w0 = r[1] + gap;
        const u1 = r[2] - gap;
        const w1 = r[3] - gap;
        const c = function () { return 0.01 + rnd() * 0.05; };
        // The stone, its corners worn off.
        g.beginPath();
        g.moveTo(u0 + c(), w0);
        g.lineTo(u1 - c(), w0);
        g.lineTo(u1, w0 + c());
        g.lineTo(u1, w1 - c());
        g.lineTo(u1 - c(), w1);
        g.lineTo(u0 + c(), w1);
        g.lineTo(u0, w1 - c());
        g.lineTo(u0, w0 + c());
        g.closePath();
        g.fillStyle = tone(col, (rnd() - 0.5) * 0.16);
        g.fill();
        g.save();
        g.clip();
        // Worn smooth in the middle, grimy at the edges.
        const mu = (u0 + u1) / 2 + (rnd() - 0.5) * 0.2;
        const mw = (w0 + w1) / 2 + (rnd() - 0.5) * 0.2;
        const gr = g.createRadialGradient(mu, mw, 0.02, mu, mw, 0.62);
        gr.addColorStop(0, "rgba(255,240,215,0.13)");
        gr.addColorStop(0.55, "rgba(0,0,0,0)");
        gr.addColorStop(1, "rgba(0,0,0,0.26)");
        g.fillStyle = gr;
        g.fillRect(u0, w0, u1 - u0, w1 - w0);
        speckle(g, rnd, Math.round(70 * (u1 - u0) * (w1 - w0)) + 8, u0, w0, u1 - u0, w1 - w0, 0.018, 0.16, 0.13);
        // Light catches the far edges, the near ones fall away.
        g.lineWidth = 0.022;
        g.strokeStyle = "rgba(255,244,222,0.24)";
        g.beginPath();
        g.moveTo(u0, w1);
        g.lineTo(u0, w0);
        g.lineTo(u1, w0);
        g.stroke();
        g.strokeStyle = "rgba(0,0,0,0.36)";
        g.beginPath();
        g.moveTo(u1, w0);
        g.lineTo(u1, w1);
        g.lineTo(u0, w1);
        g.stroke();
        g.restore();
      });
      if (n === 5 || n === 9 || n === 14) {
        // A crack, with a lit lip.
        let u = 0.1 + rnd() * 0.6;
        let w = n === 9 ? 0.4 : 0.05;
        const lean = n === 14 ? 0.7 : 0.35;
        const pts = [[u, w]];
        while (w < 0.85 && pts.length < 9) {
          u = Math.max(0.05, Math.min(0.95, u + (rnd() - lean) * 0.2));
          w += 0.08 + rnd() * 0.12;
          pts.push([u, w]);
        }
        [[0.012, "rgba(255,244,222,0.16)", 0.016], [0, "rgba(10,6,8,0.62)", 0.014]].forEach(function (s) {
          g.strokeStyle = s[1];
          g.lineWidth = s[2];
          g.beginPath();
          pts.forEach(function (p, i) { if (i) g.lineTo(p[0] + s[0], p[1] + s[0]); else g.moveTo(p[0] + s[0], p[1] + s[0]); });
          g.stroke();
        });
      }
      if (n % 5 === 2 || n === 13) {
        // Moss (in the boss's chamber: old stains) along the joints.
        g.fillStyle = M.moss;
        for (let i = 0; i < 26; i += 1) {
          g.globalAlpha = 0.12 + rnd() * 0.3;
          const along = rnd();
          const off = rnd() * rnd() * 0.12;
          const r = 0.012 + rnd() * 0.03;
          g.beginPath();
          if (i % 2) g.arc(along, off, r, 0, 7);
          else g.arc(off, along, r, 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      g.restore();
    }
    function floorSprite(mood, n) {
      return sprite("f" + mood + n, TW + 2, TH + 1, TW / 2 + 1, 0.5, function (g) { paintFloor(g, MOODS[mood], n); });
    }
    // The dark where floor meets a wall: side 0 = the wall at the tile's upper right edge, 1 = upper left,
    // 2 = only the far corner.
    function contact(side) {
      return sprite("ao" + side, TW + 2, TH + 1, TW / 2 + 1, 0.5, function (g) {
        g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
        const gr = side === 2 ? g.createRadialGradient(0, 0, 0, 0, 0, 0.55) : side ? g.createLinearGradient(0, 0, 0.6, 0) : g.createLinearGradient(0, 0, 0, 0.6);
        gr.addColorStop(0, "rgba(5,3,8,0.62)");
        gr.addColorStop(0.35, "rgba(5,3,8,0.28)");
        gr.addColorStop(1, "rgba(5,3,8,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, 1, 1);
      }, 0.5);
    }
    // Small things lying on the floor.
    function litter(kind, n) {
      return sprite("lit" + kind + n, TW, TH, TW / 2, 0, function (g) {
        const rnd = rngOf(n * 97 + kind.length * 13);
        if (kind === "puddle") {
          g.fillStyle = "rgba(12,22,28,0.5)";
          g.beginPath();
          g.ellipse(-2 + rnd() * 4, 16, 15 + rnd() * 4, 6, 0.05, 0, 7);
          g.ellipse(8, 19, 8, 3.4, 0, 0, 7);
          g.fill();
          g.strokeStyle = "rgba(190,225,230,0.3)";
          g.lineWidth = 0.6;
          g.beginPath();
          g.ellipse(-2, 15, 11, 3.6, 0, 3.4, 5.2);
          g.stroke();
          return;
        }
        if (kind === "shrooms") {
          // Glowing mushrooms (their light is in the plan, their shine in air()).
          SHROOMS[n % SHROOMS.length].forEach(function (m) {
            const x = m[0];
            const y = m[1];
            const s = m[2];
            g.fillStyle = "rgba(8,4,20,0.42)";
            g.beginPath();
            g.ellipse(x + 1, y + 0.3, s * 1.1, s * 0.45, 0, 0, 7);
            g.fill();
            g.fillStyle = "#d9d2f0";
            poly(g, [[x - s * 0.24, y], [x - s * 0.17, y - s * 1.3], [x + s * 0.17, y - s * 1.3], [x + s * 0.24, y]], "#d9d2f0");
            const gr = g.createLinearGradient(0, y - s * 2.3, 0, y - s);
            gr.addColorStop(0, "#c8fff0");
            gr.addColorStop(1, "#3fb8ac");
            g.fillStyle = gr;
            g.beginPath();
            g.moveTo(x - s, y - s * 1.15);
            g.bezierCurveTo(x - s, y - s * 2.6, x + s, y - s * 2.6, x + s, y - s * 1.15);
            g.quadraticCurveTo(x, y - s * 0.8, x - s, y - s * 1.15);
            g.fill();
            g.fillStyle = "rgba(255,255,255,0.75)";
            g.beginPath();
            g.arc(x - s * 0.35, y - s * 1.75, s * 0.14, 0, 7);
            g.arc(x + s * 0.3, y - s * 1.55, s * 0.11, 0, 7);
            g.fill();
          });
          return;
        }
        if (kind === "petals") {
          for (let i = 0; i < 8; i += 1) {
            g.fillStyle = ["#f3c9de", "#e7aecb", "#fbe6f0"][i % 3];
            g.globalAlpha = 0.8;
            g.beginPath();
            g.ellipse((rnd() - 0.5) * 34, 16 + (rnd() - 0.5) * 14, 1.7, 0.85, rnd() * 3, 0, 7);
            g.fill();
          }
          g.globalAlpha = 1;
          return;
        }
        const bones = kind === "bones";
        for (let i = 0; i < (bones ? 5 : 11); i += 1) {
          const x = (rnd() - 0.5) * 30;
          const y = 16 + (rnd() - 0.5) * 12;
          if (bones) {
            const a = rnd() * 3.1;
            const l = 2.4 + rnd() * 2;
            const dx = Math.cos(a) * l;
            const dy = Math.sin(a) * l * 0.5;
            g.lineCap = "round";
            [["rgba(0,0,0,0.4)", 0.9, 1.7], ["#b9b096", 0, 1.3]].forEach(function (s) {
              g.strokeStyle = s[0];
              g.lineWidth = s[2];
              g.beginPath();
              g.moveTo(x - dx, y - dy + s[1]);
              g.lineTo(x + dx, y + dy + s[1]);
              g.stroke();
            });
            g.fillStyle = "#c6bda3";
            [[-1, -0.6], [-1, 0.6], [1, -0.6], [1, 0.6]].forEach(function (e) {
              g.beginPath();
              g.arc(x + dx * e[0], y + dy * e[0] + e[1], 0.8, 0, 7);
              g.fill();
            });
          } else {
            const r = 0.8 + rnd() * 2;
            g.fillStyle = "rgba(0,0,0,0.38)";
            g.beginPath();
            g.ellipse(x + 0.6, y + r * 0.5, r * 1.25, r * 0.6, 0, 0, 7);
            g.fill();
            poly(g, [[x - r, y], [x - r * 0.4, y - r], [x + r * 0.7, y - r * 0.8], [x + r, y + r * 0.2], [x, y + r * 0.55]], "#847b76");
            poly(g, [[x - r, y], [x - r * 0.4, y - r], [x + r * 0.7, y - r * 0.8], [x, y - r * 0.15]], "#a39a90");
          }
        }
        if (bones && n % 2) {
          g.fillStyle = "#c9c0a6";
          g.beginPath();
          g.arc(4, 12, 3, 0, 7);
          g.fill();
          g.fillRect(2.4, 13.4, 3.2, 2.2);
          g.fillStyle = "#2a231c";
          g.beginPath();
          g.arc(3, 12.4, 0.8, 0, 7);
          g.arc(5.2, 12.4, 0.8, 0, 7);
          g.fill();
        }
      });
    }
    const SHROOMS = [
      [[-5, 15, 3.4], [2, 19, 4.4], [7, 14, 2.4]],
      [[-3, 18, 4.6], [5, 16, 3]],
      [[-7, 17, 2.6], [-1, 14, 3.2], [4, 20, 3.8], [10, 17, 2.2]]
    ];
    // Bright dust gathering on a tile; k: how near it is to bursting (0 to 1).
    function dustTile(x, y, k) {
      const X = sx(x, y);
      const Y = sy(x, y) + TH / 2;
      const edge = function (r) {
        ctx.beginPath();
        ctx.moveTo(X, Y - TH / 2 * r);
        ctx.lineTo(X + TW / 2 * r, Y);
        ctx.lineTo(X, Y + TH / 2 * r);
        ctx.lineTo(X - TW / 2 * r, Y);
        ctx.closePath();
      };
      ctx.save();
      // Fills from the middle: full is when it bursts.
      edge(0.94);
      ctx.fillStyle = "rgba(255,196,110,0.2)";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "rgba(255,232,178,0.95)";
      ctx.stroke();
      edge(0.94 * Math.max(0.05, k));
      ctx.fillStyle = "rgba(255,205,120,0.55)";
      ctx.fill();
      if (!v.still) {
        ctx.globalCompositeOperation = "lighter";
        for (let n = 0; n < 7; n += 1) {
          const fall = (v.t * 0.7 + hash(n, x, y)) % 1;
          glow("255,222,150", X + (hash(n, y, x) - 0.5) * TW * 0.6, Y - (1 - fall) * 46, 1.8, fall * 0.9);
        }
      }
      ctx.restore();
    }
    // A worn carpet, w x h tiles, lying from the corner of its first tile.
    function rug(w, h) {
      return sprite("rug" + w + "x" + h, (w + h) * TW / 2, (w + h) * TH / 2, h * TW / 2, 0, function (g) {
        const rnd = rngOf(w * 7 + h);
        g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
        const a = 0.16;
        const rect = function (i, col) {
          g.fillStyle = col;
          g.fillRect(a + i, a + i, w - 2 * (a + i), h - 2 * (a + i));
        };
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.fillRect(a + 0.05, a + 0.05, w - 2 * a, h - 2 * a);
        rect(0, "#5a1a22");
        rect(0.07, "#b08a45");
        rect(0.11, "#6c1f29");
        rect(0.24, "#a27c3c");
        rect(0.26, "#7a2530");
        const cu = w / 2;
        for (let i = 0; i < h; i += 1) {
          const cw = i + 0.5;
          g.fillStyle = "#a88343";
          g.beginPath();
          g.moveTo(cu, cw - 0.26);
          g.lineTo(cu + 0.26, cw);
          g.lineTo(cu, cw + 0.26);
          g.lineTo(cu - 0.26, cw);
          g.closePath();
          g.fill();
          g.fillStyle = "#5a1a22";
          g.beginPath();
          g.moveTo(cu, cw - 0.16);
          g.lineTo(cu + 0.16, cw);
          g.lineTo(cu, cw + 0.16);
          g.lineTo(cu - 0.16, cw);
          g.closePath();
          g.fill();
        }
        // Worn: threadbare patches and a few holes at the edge.
        speckle(g, rnd, 260 * w * h / 6, a, a, w - 2 * a, h - 2 * a, 0.03, 0.22, 0.09);
        g.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 9; i += 1) {
          g.beginPath();
          g.arc(rnd() < 0.5 ? a : w - a, a + rnd() * (h - 2 * a), 0.03 + rnd() * 0.07, 0, 7);
          g.fill();
        }
      }, 0.7);
    }
    // Mimo's floor: a round flower of eight petals laid in the stone.
    function rosette(lit) {
      return sprite("rosette" + lit, 5 * TW, 5 * TH, 2.5 * TW, 2.5 * TH, function (g) {
        g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
        const col = lit ? "rgba(255,206,150," : "rgba(58,24,62,";
        g.strokeStyle = col + "0.8)";
        [[2.3, 0.08], [2.14, 0.03], [0.42, 0.05]].forEach(function (r) {
          g.lineWidth = r[1];
          g.beginPath();
          g.arc(0, 0, r[0], 0, 7);
          g.stroke();
        });
        g.lineWidth = 0.05;
        for (let i = 0; i < 8; i += 1) {
          g.save();
          g.rotate(i * Math.PI / 4);
          g.beginPath();
          g.moveTo(0.46, 0);
          g.bezierCurveTo(0.9, -0.62, 1.7, -0.5, 2.05, 0);
          g.bezierCurveTo(1.7, 0.5, 0.9, 0.62, 0.46, 0);
          g.fillStyle = col + (lit ? "0.07)" : "0.2)");
          g.fill();
          g.stroke();
          g.restore();
        }
      }, 0.6);
    }
    // The grate over the stairs down while the boss keeps them shut.
    function lid() {
      return sprite("lid", TW + 8, TH + 20, TW / 2 + 4, 14, function (g) {
        [["#121016", 3.4, 0], ["#8a8490", 1.5, -0.7]].forEach(function (s) {
          g.strokeStyle = s[0];
          g.lineWidth = s[1];
          g.lineCap = "round";
          g.beginPath();
          for (let i = 0; i < 5; i += 1) {
            const at = 0.14 + i * 0.18;
            [[P(at, 0.1, 4), P(at, 0.9, 4)], [P(0.1, at, 4), P(0.9, at, 4)]].forEach(function (e) {
              g.moveTo(e[0][0], e[0][1] + s[2]);
              g.lineTo(e[1][0], e[1][1] + s[2]);
            });
          }
          g.stroke();
        });
        // A lock in the middle.
        const m = P(0.5, 0.5, 4);
        g.strokeStyle = "#b08a45";
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(m[0], m[1] - 3.5, 3.2, Math.PI, 0);
        g.stroke();
        g.fillStyle = "#d4a33a";
        g.fillRect(m[0] - 5, m[1] - 3.6, 10, 8);
        g.fillStyle = "#3a2508";
        g.fillRect(m[0] - 0.9, m[1] - 1.4, 1.8, 3.8);
      });
    }
    // The seal on the floor of the boss's chamber, 5 x 5 tiles.
    function seal(lit) {
      return sprite("seal" + lit, 5 * TW, 5 * TH, 2.5 * TW, 2.5 * TH, function (g) {
        g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
        const col = lit ? "rgba(255,84,56," : "rgba(38,8,14,";
        const ring = function (r, w, a) {
          g.strokeStyle = col + a + ")";
          g.lineWidth = w;
          g.beginPath();
          g.arc(0, 0, r, 0, 7);
          g.stroke();
        };
        ring(2.3, 0.09, 0.85);
        ring(2.12, 0.03, 0.7);
        ring(1.62, 0.05, 0.8);
        ring(0.62, 0.05, 0.8);
        g.lineWidth = 0.05;
        g.strokeStyle = col + "0.8)";
        for (let k = 0; k < 2; k += 1) {
          g.beginPath();
          for (let i = 0; i < 4; i += 1) {
            const a = k * Math.PI / 4 + i * Math.PI / 2;
            if (i) g.lineTo(Math.cos(a) * 1.62, Math.sin(a) * 1.62);
            else g.moveTo(Math.cos(a) * 1.62, Math.sin(a) * 1.62);
          }
          g.closePath();
          g.stroke();
        }
        // Made-up signs between the rings (no real letters: nothing here is to be read).
        for (let i = 0; i < 16; i += 1) {
          g.save();
          g.rotate(i * Math.PI / 8 + 0.2);
          g.translate(1.87, 0);
          g.beginPath();
          g.moveTo(-0.13, -0.1);
          g.lineTo(0.13, i % 3 ? -0.1 : 0.02);
          g.lineTo(i % 2 ? 0 : 0.13, 0.12);
          if (i % 4 < 2) g.arc(0, 0, 0.05, 0, 7);
          g.stroke();
          g.restore();
        }
      }, 0.6);
    }
    // Moonlight on the floor in front of a window (side 0: a wall's lower left face, 1: lower right).
    function moon(side) {
      return sprite("moon" + side, TW * 2.4, TH * 2.4, TW * 1.2, 0, function (g) {
        if (side) g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
        else g.transform(-TW / 2, TH / 2, TW / 2, TH / 2, 0, 0);
        // Along the light: from the wall outwards.
        g.filter = "blur(" + Math.max(1, Math.round(Z * 0.7)) + "px)";
        const gr = g.createLinearGradient(0.1, 0, 2, 0);
        gr.addColorStop(0, "rgba(120,160,235,0)");
        gr.addColorStop(0.25, "rgba(130,170,240,0.62)");
        gr.addColorStop(1, "rgba(120,160,235,0.1)");
        g.fillStyle = gr;
        [[0.27, 0.49], [0.52, 0.74]].forEach(function (p) {
          [[0.3, 0.86], [0.94, 1.46]].forEach(function (q) { g.fillRect(q[0], p[0], q[1] - q[0], p[1] - p[0]); });
          g.beginPath();
          g.moveTo(1.54, p[0]);
          g.lineTo(1.9, 0.505);
          g.lineTo(1.54, p[1]);
          g.closePath();
          g.fill();
        });
      }, 0.5);
    }

    // --- Walls --------------------------------------------------------------------------------
    // Paint on a wall's face: s runs along it (0 to 1, left to right on the screen), t is px up (negative).
    function onFace(g, side) {
      if (side) g.transform(TW / 2, -TH / 2, 0, 1, 0, TH);
      else g.transform(TW / 2, TH / 2, 0, 1, -TW / 2, TH / 2);
    }
    function paintFace(g, M, side, n, h) {
      const rnd = rngOf(n * 53 + side * 17 + 3);
      const cols = side ? M.right : M.left;
      g.save();
      onFace(g, side);
      g.fillStyle = M.gap;
      g.fillRect(-0.004, -h, 1.012, h + 0.5);
      const rows = 4;
      const z0 = 3.4;
      const rh = (h - z0 - 2.8) / rows;
      for (let r = 0; r < rows; r += 1) {
        const top = -(z0 + rh * (r + 1));
        // Half a stone over on every other course; a stone that runs into the next tile has the
        // same colour on both sides of the join.
        const cuts = r % 2 ? [0, 0.25, 0.75, 1] : [0, 0.5, 1];
        for (let i = 0; i + 1 < cuts.length; i += 1) {
          const over = r % 2 && (i === 0 || i === 2);
          const col = over ? cols[r % cols.length] : cols[Math.floor(rnd() * cols.length)];
          const a = cuts[i] + (r % 2 && i === 0 ? 0 : 0.012);
          const b = cuts[i + 1] - (r % 2 && i === 2 ? 0 : 0.012);
          g.fillStyle = tone(col, over ? 0 : (rnd() - 0.5) * 0.18);
          g.fillRect(a, top + 0.35, b - a, rh - 0.7);
          g.fillStyle = "rgba(255,244,226,0.16)";
          g.fillRect(a, top + 0.35, b - a, 0.55);
          g.fillStyle = "rgba(0,0,0,0.28)";
          g.fillRect(a, top + rh - 0.95, b - a, 0.6);
          speckle(g, rnd, 7, a, top + 0.6, b - a - 0.02, rh - 1.6, 0, 0, 0);
          for (let k = 0; k < 7; k += 1) {
            g.fillStyle = rnd() < 0.6 ? "rgba(0,0,0,0.13)" : "rgba(255,244,226,0.09)";
            g.fillRect(a + rnd() * (b - a - 0.04), top + 0.6 + rnd() * (rh - 1.8), 0.012 + rnd() * 0.03, 0.4 + rnd() * 0.6);
          }
        }
      }
      // A foot of larger stone, and a moulding under the top.
      g.fillStyle = tone(cols[0], -0.12);
      g.fillRect(-0.004, -z0, 1.012, z0 + 0.4);
      g.fillStyle = "rgba(255,244,226,0.2)";
      g.fillRect(-0.004, -z0, 1.012, 0.5);
      g.fillStyle = side ? tone(M.trim, -0.36) : tone(M.trim, -0.08);
      g.fillRect(-0.004, -h, 1.012, 2.4);
      g.fillStyle = "rgba(0,0,0,0.34)";
      g.fillRect(-0.004, -h + 2.4, 1.012, 0.9);
      // Damp and dark towards the floor.
      const gr = g.createLinearGradient(0, -h, 0, 0);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(0.55, "rgba(0,0,0,0.05)");
      gr.addColorStop(1, "rgba(0,0,0,0.42)");
      g.fillStyle = gr;
      g.fillRect(-0.004, -h, 1.012, h + 0.4);
      if (n % 3 === 1) {
        // Moss creeping up from the foot.
        g.fillStyle = M.moss;
        for (let i = 0; i < 22; i += 1) {
          g.globalAlpha = 0.14 + rnd() * 0.26;
          g.fillRect(rnd() * 0.94, -rnd() * rnd() * 11 - 0.8, 0.02 + rnd() * 0.05, 0.6 + rnd() * 1.4);
        }
        g.globalAlpha = 1;
      }
      if (n === 6) {
        g.strokeStyle = "rgba(8,5,8,0.6)";
        g.lineWidth = 0.02;
        g.beginPath();
        g.moveTo(0.4, -h + 3);
        [[0.46, 7], [0.4, 11], [0.52, 15], [0.5, 19]].forEach(function (p) { g.lineTo(p[0], -h + p[1]); });
        g.stroke();
      }
      g.restore();
    }
    function face(mood, side, n, h) {
      return sprite("w" + mood + side + n + "_" + h, TW + 2, TH + h + 2, TW / 2 + 1, h + 1, function (g) { paintFace(g, MOODS[mood], side, n, h); });
    }
    // A dark that is deepest at one end of a face and gone at the other (end 0: its left end).
    function fade(side, end, h) {
      return sprite("fade" + side + end + "_" + h, TW + 2, TH + h + 2, TW / 2 + 1, h + 1, function (g) {
        onFace(g, side);
        const gr = end ? g.createLinearGradient(1, 0, 0, 0) : g.createLinearGradient(0, 0, 1, 0);
        for (let i = 0; i <= 6; i += 1) gr.addColorStop(i / 6, "rgba(7,6,12," + (1 - i / 6).toFixed(3) + ")");
        g.fillStyle = gr;
        g.fillRect(-0.006, -h - 0.4, 1.016, h + 0.9);
      }, 0.4);
    }
    function wallTop(mood, n) {
      return sprite("t" + mood + n, TW + 2, TH + 1, TW / 2 + 1, 0.5, function (g) {
        const M = MOODS[mood];
        const rnd = rngOf(n * 11 + 5);
        poly(g, [[0, -0.5], [TW / 2 + 1, TH / 2], [0, TH + 0.5], [-TW / 2 - 1, TH / 2]], tone(M.top, -0.3));
        g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0);
        LAYOUTS[[1, 2, 0, 5, 3, 4][n % 6]].forEach(function (r) {
          g.fillStyle = tone(M.top, (rnd() - 0.45) * 0.16);
          g.fillRect(r[0] + 0.012, r[1] + 0.012, r[2] - r[0] - 0.024, r[3] - r[1] - 0.024);
        });
        speckle(g, rnd, 50, 0, 0, 0.98, 0.98, 0.02, 0.2, 0.08);
      });
    }
    // The lit lip along a wall's open edge.
    function lip(mood, side) {
      return sprite("lip" + mood + side, TW + 2, TH + 2, TW / 2 + 1, 1, function (g) {
        const M = MOODS[mood];
        const e = side ? [P(1, 0), P(1, 1), P(0.93, 1), P(0.93, 0)] : [P(0, 1), P(1, 1), P(1, 0.93), P(0, 0.93)];
        poly(g, e, tone(M.trim, side ? -0.3 : -0.02));
      });
    }

    // Things on a wall's face.
    function deco(kind, side, mood) {
      return sprite("d" + kind + side + mood, TW + 2, TH + WALL_H + 2, TW / 2 + 1, WALL_H + 1, function (g) {
        const M = MOODS[mood];
        const iron = "#1d1a20";
        onFace(g, side);
        if (kind === "torch" && M.flame === "glass") {
          // A round glass lantern on a hook (its light is drawn over it, in air()).
          g.strokeStyle = iron;
          g.lineWidth = 0.05;
          g.beginPath();
          g.moveTo(0.5, -23.5);
          g.lineTo(0.5, -20.5);
          g.stroke();
          g.fillStyle = "#b9a4d8";
          g.fillRect(0.42, -20.8, 0.16, 1.5);
          g.fillStyle = "rgba(" + M.torch.join(",") + ",0.55)";
          g.beginPath();
          g.ellipse(0.5, -15.6, 0.13, 4.1, 0, 0, 7);
          g.fill();
          g.fillStyle = "rgba(255,255,255,0.5)";
          g.beginPath();
          g.ellipse(0.45, -17, 0.03, 1.2, 0, 0, 7);
          g.fill();
          g.fillStyle = "#b9a4d8";
          g.fillRect(0.43, -11.9, 0.14, 1.1);
        } else if (kind === "ivy") {
          // Ivy over the top of the wall, with small pale flowers.
          const rnd = rngOf(side * 5 + 11);
          [[0.1, 9], [0.26, 16], [0.42, 11], [0.6, 19], [0.77, 12], [0.92, 8]].forEach(function (c, i) {
            g.strokeStyle = "#2c6a5c";
            g.lineWidth = 0.022;
            g.beginPath();
            g.moveTo(c[0], -25);
            g.quadraticCurveTo(c[0] + 0.05, -25 + c[1] / 2, c[0] - 0.02, -25 + c[1]);
            g.stroke();
            for (let t = 0; t < c[1]; t += 1.9) {
              g.fillStyle = ["#3f9a7c", "#2f8070", "#58b48c"][Math.floor(rnd() * 3)];
              g.beginPath();
              g.ellipse(c[0] + (rnd() - 0.4) * 0.09, -24.6 + t, 0.045, 1.05, 0.5, 0, 7);
              g.fill();
            }
            if (i % 2) {
              const y = -25 + c[1];
              g.fillStyle = "#f6dcec";
              [[0, -1.1], [0.034, -0.3], [0.02, 0.8], [-0.02, 0.8], [-0.034, -0.3]].forEach(function (p) {
                g.beginPath();
                g.ellipse(c[0] - 0.02 + p[0], y + p[1], 0.022, 0.7, 0, 0, 7);
                g.fill();
              });
              g.fillStyle = "#f2b84e";
              g.beginPath();
              g.ellipse(c[0] - 0.02, y, 0.015, 0.5, 0, 0, 7);
              g.fill();
            }
          });
        } else if (kind === "torch") {
          g.fillStyle = iron;
          g.fillRect(0.45, -17, 0.1, 8);
          g.fillStyle = "#3b353c";
          g.fillRect(0.46, -16.6, 0.03, 7);
          g.fillStyle = "#6a4a2a";
          g.fillRect(0.475, -19.5, 0.06, 7);
          g.fillStyle = "#4a434c";
          g.fillRect(0.41, -20, 0.18, 2);
          g.fillStyle = "#2a252b";
          g.fillRect(0.44, -18, 0.12, 1.1);
        } else if (kind === "window") {
          const arch = function (s0, s1, t0, spring, tip) {
            g.beginPath();
            g.moveTo(s0, t0);
            g.lineTo(s0, spring);
            g.quadraticCurveTo(s0 + 0.01, (spring + tip) / 2 - 1.4, (s0 + s1) / 2, tip);
            g.quadraticCurveTo(s1 - 0.01, (spring + tip) / 2 - 1.4, s1, spring);
            g.lineTo(s1, t0);
            g.closePath();
          };
          g.fillStyle = side ? tone(M.trim, -0.42) : tone(M.trim, -0.16);
          arch(0.2, 0.8, -5.6, -15.5, -24.8);
          g.fill();
          g.fillStyle = "#0b1020";
          arch(0.26, 0.74, -7, -15.5, -23.3);
          g.fill();
          g.save();
          g.clip();
          const gl = g.createLinearGradient(0, -23, 0, -7);
          gl.addColorStop(0, "#9ec0ff");
          gl.addColorStop(0.5, "#5b80cf");
          gl.addColorStop(1, "#34508e");
          g.fillStyle = gl;
          g.fillRect(0.2, -25, 0.6, 20);
          // A few coloured panes.
          [[0.28, -12, "#b0405a"], [0.55, -16, "#c79a45"], [0.28, -19, "#4a9a8a"], [0.6, -10.5, "#6a58b8"]].forEach(function (p) {
            g.globalAlpha = 0.6;
            g.fillStyle = p[2];
            g.fillRect(p[0], p[1], 0.13, 3);
          });
          g.globalAlpha = 1;
          g.restore();
          g.fillStyle = "#231f28";
          g.fillRect(0.487, -23, 0.03, 16);
          [-10.6, -14.4, -18.2].forEach(function (t) { g.fillRect(0.26, t, 0.48, 0.6); });
          g.fillStyle = side ? tone(M.trim, -0.3) : tone(M.trim, 0.05);
          g.fillRect(0.17, -6.4, 0.66, 1.4);
        } else if (kind === "banner") {
          const red = mood === "boss" ? "#6d141c" : "#5c2030";
          g.fillStyle = iron;
          g.fillRect(0.26, -24, 0.48, 1);
          g.fillStyle = "rgba(0,0,0,0.35)";
          g.fillRect(0.33, -23, 0.4, 15);
          g.fillStyle = red;
          g.beginPath();
          g.moveTo(0.3, -23.2);
          g.lineTo(0.7, -23.2);
          g.lineTo(0.7, -9);
          g.lineTo(0.6, -11.4);
          g.lineTo(0.5, -7.4);
          g.lineTo(0.4, -10.8);
          g.lineTo(0.3, -8.6);
          g.closePath();
          g.fill();
          g.fillStyle = "rgba(0,0,0,0.2)";
          g.fillRect(0.37, -23, 0.05, 12);
          g.fillRect(0.56, -23, 0.06, 12.5);
          g.strokeStyle = "#b08a45";
          g.lineWidth = 0.03;
          g.beginPath();
          g.moveTo(0.5, -20.6);
          g.lineTo(0.6, -17.4);
          g.lineTo(0.5, -14.2);
          g.lineTo(0.4, -17.4);
          g.closePath();
          g.stroke();
        } else if (kind === "niche") {
          g.fillStyle = side ? tone(M.trim, -0.45) : tone(M.trim, -0.2);
          g.fillRect(0.24, -20.5, 0.52, 13.5);
          g.fillStyle = "#0c0d0d";
          g.fillRect(0.29, -19.3, 0.42, 11);
          // A skull on the shelf.
          g.fillStyle = "#b8b097";
          g.beginPath();
          g.ellipse(0.5, -12.6, 0.105, 3, 0, 0, 7);
          g.fill();
          g.fillRect(0.44, -11, 0.12, 2.5);
          g.fillStyle = "#17130f";
          g.beginPath();
          g.ellipse(0.46, -12.3, 0.03, 0.95, 0, 0, 7);
          g.ellipse(0.54, -12.3, 0.03, 0.95, 0, 0, 7);
          g.fill();
          g.fillRect(0.49, -11, 0.02, 0.8);
          g.fillStyle = side ? tone(M.trim, -0.3) : tone(M.trim, 0);
          g.fillRect(0.22, -8.2, 0.56, 1.2);
        } else if (kind === "chains") {
          g.strokeStyle = "#8d8a86";
          [[0.32, 13], [0.62, 17]].forEach(function (c) {
            g.fillStyle = iron;
            g.fillRect(c[0] - 0.04, -23.4, 0.08, 2);
            for (let t = 0; t < c[1]; t += 2) {
              g.lineWidth = 0.02;
              g.strokeStyle = "#0d0b0e";
              g.strokeRect(c[0] - 0.02, -21.4 + t + 0.3, 0.045, 1.5);
              g.strokeStyle = "#8d8a86";
              g.strokeRect(c[0] - 0.02, -21.6 + t, 0.04, 1.4);
            }
          });
        } else if (kind === "web") {
          g.strokeStyle = "rgba(220,226,222,0.34)";
          g.lineWidth = 0.008;
          const c = [0.02, -24.8];
          const ends = [[0.5, -24.6], [0.42, -17], [0.24, -12], [0.03, -10]];
          ends.forEach(function (e) {
            g.beginPath();
            g.moveTo(c[0], c[1]);
            g.lineTo(e[0], e[1]);
            g.stroke();
          });
          [0.35, 0.6, 0.85].forEach(function (k) {
            g.beginPath();
            ends.forEach(function (e, i) {
              const x = c[0] + (e[0] - c[0]) * k;
              const y = c[1] + (e[1] - c[1]) * k;
              if (i) g.lineTo(x, y);
              else g.moveTo(x, y);
            });
            g.stroke();
          });
        }
      });
    }
    // Eight pictures of a flame; which: amber or red.
    function flame(which, n) {
      return sprite("fl" + which + n, 14, 20, 7, 17, function (g) {
        const cols = which === "red" ? ["#c2231a", "#ff6a2c", "#ffc27a"] : ["#d8541a", "#ffa52e", "#ffe9a8"];
        const a = n / 8 * Math.PI * 2;
        cols.forEach(function (c, i) {
          const k = 1 - i * 0.29;
          const hgt = (11 + Math.sin(a * 2) * 1.3) * k;
          const w = 3.5 * k;
          const lean = Math.sin(a) * 1.5 * k;
          g.fillStyle = c;
          g.globalAlpha = i ? 0.95 : 0.8;
          g.beginPath();
          g.moveTo(-w, -1);
          g.bezierCurveTo(-w * 1.25, -hgt * 0.45, lean - w * 0.5, -hgt * 0.6, lean, -hgt);
          g.bezierCurveTo(lean + w * 0.35, -hgt * 0.62, w * 1.3, -hgt * 0.4, w, -1);
          g.quadraticCurveTo(0, 1.6, -w, -1);
          g.fill();
        });
      });
    }
    function candles(n) {
      return sprite("can" + n, 20, 20, 10, 16, function (g) {
        const rnd = rngOf(n * 5 + 1);
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.beginPath();
        g.ellipse(0, 0.6, 7.6, 3, 0, 0, 7);
        g.fill();
        g.fillStyle = "#b8ad92";
        g.beginPath();
        g.ellipse(0, 0.2, 6, 2.2, 0, 0, 7);
        g.fill();
        CANDLES.forEach(function (c) {
          const hgt = c[2] - rnd() * 1.4;
          g.fillStyle = "#d9cfb2";
          g.fillRect(c[0] - 1.1, c[1] - hgt, 2.2, hgt);
          g.fillStyle = "#a99d80";
          g.fillRect(c[0] + 0.3, c[1] - hgt, 0.8, hgt);
          g.fillStyle = "#f0e7ca";
          g.beginPath();
          g.ellipse(c[0], c[1] - hgt, 1.1, 0.5, 0, 0, 7);
          g.fill();
        });
      });
    }
    const CANDLES = [[-3, 0, 5], [0.4, -0.9, 8], [3.2, 0.5, 4]];

    // --- Pillars, doors, stairs ---------------------------------------------------------------
    function pillar(mood) {
      return sprite("pil" + mood, 52, 82, 26, 52, function (g) {
        const M = MOODS[mood];
        g.save();
        g.translate(0, 17);
        g.scale(1, 0.5);
        const sh = g.createRadialGradient(0, 0, 14, 0, 0, 26);
        sh.addColorStop(0, "rgba(4,2,8,0.6)");
        sh.addColorStop(1, "rgba(4,2,8,0)");
        g.fillStyle = sh;
        g.fillRect(-26, -26, 52, 52);
        g.restore();
        box(g, 0.16, 0.16, 0.84, 0.84, 0, 4, tone(M.trim, -0.12), M.left[0], M.right[0]);
        box(g, 0.23, 0.23, 0.77, 0.77, 4, 7, tone(M.trim, 0), M.left[2], M.right[2]);
        const gr = g.createLinearGradient(-11, 0, 11, 0);
        gr.addColorStop(0, tone(M.left[0], -0.35));
        gr.addColorStop(0.3, tone(M.left[2], 0.16));
        gr.addColorStop(0.62, tone(M.right[2], 0));
        gr.addColorStop(1, tone(M.right[1], -0.4));
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(-10.5, 9);
        g.ellipse(0, 9, 10.5, 5, 0, Math.PI, 0, true);
        g.lineTo(9.4, -31);
        g.lineTo(-9.4, -31);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(0,0,0,0.2)";
        g.lineWidth = 0.8;
        [-6.6, -2.4, 2.4, 6.6].forEach(function (x) {
          g.beginPath();
          g.moveTo(x, 12.6 - Math.abs(x) * 0.18);
          g.lineTo(x * 0.9, -30);
          g.stroke();
        });
        [-8, -22].forEach(function (y) {
          g.strokeStyle = "rgba(0,0,0,0.26)";
          g.beginPath();
          g.ellipse(0, y, 10, 4.4, 0, 0.1, Math.PI - 0.1);
          g.stroke();
        });
        box(g, 0.24, 0.24, 0.76, 0.76, 44, 47, tone(M.trim, -0.2), M.left[1], M.right[1]);
        box(g, 0.2, 0.2, 0.8, 0.8, 47, 50.5, tone(M.top, 0.1), tone(M.trim, -0.1), tone(M.trim, -0.4));
      });
    }
    // Frame (and leaf) of a doorway standing across the middle of its tile. side 0: the wall runs
    // to the lower right, 1: to the lower left. what: shut, open or bars.
    function gate(mood, side, what) {
      return sprite("gate" + mood + side + what, TW + 8, TH + 46, TW / 2 + 4, 44, function (g) {
        const M = MOODS[mood];
        const H = 34;
        const plane = function (off) {
          g.save();
          if (side) g.transform(TW / 2, -TH / 2, 0, 1, -TW / 4 + off * TW / 2, TH * 0.75 + off * TH / 2);
          else g.transform(TW / 2, TH / 2, 0, 1, -TW / 4 - off * TW / 2, TH / 4 + off * TH / 2);
        };
        const frame = function (jamb, head) {
          g.fillStyle = jamb;
          g.fillRect(-0.02, -H, 0.17, H);
          g.fillRect(0.85, -H, 0.17, H);
          g.fillStyle = head;
          g.beginPath();
          g.moveTo(-0.02, -H - 4);
          g.lineTo(1.02, -H - 4);
          g.lineTo(1.02, -H + 9);
          g.lineTo(0.85, -H + 9);
          g.quadraticCurveTo(0.8, -H + 1.5, 0.5, -H + 0.5);
          g.quadraticCurveTo(0.2, -H + 1.5, 0.15, -H + 9);
          g.lineTo(-0.02, -H + 9);
          g.closePath();
          g.fill();
        };
        const cols = side ? M.right : M.left;
        // The passage wall behind the arch, then its roof and its open side.
        const B = -0.17;
        const F = 0.13;
        const at = function (along, off, z) { return side ? P(0.5 + off, 1 - along, z) : P(along, 0.5 + off, z); };
        plane(B);
        frame(tone(cols[1], -0.5), tone(cols[1], -0.5));
        g.restore();
        poly(g, [at(0.15, B, 0), at(0.15, F, 0), at(0.15, F, 27), at(0.15, B, 27)], tone(M.right[1], -0.3));
        if (side) poly(g, [at(0.85, B, 0), at(0.85, F, 0), at(0.85, F, 27), at(0.85, B, 27)], tone(M.left[1], -0.3));
        {
          {
            plane(-0.02);
            if (what === "open") {
              // The leaf stands back against the passage.
              g.fillStyle = "rgba(4,3,6,0.55)";
              g.fillRect(0.15, -H + 5, 0.7, H - 5);
            } else {
              g.beginPath();
              g.moveTo(0.14, 0);
              g.lineTo(0.14, -H + 9);
              g.quadraticCurveTo(0.2, -H + 1.5, 0.5, -H + 0.5);
              g.quadraticCurveTo(0.8, -H + 1.5, 0.86, -H + 9);
              g.lineTo(0.86, 0);
              g.closePath();
              g.save();
              g.clip();
              if (what === "bars") {
                g.fillStyle = "rgba(4,3,6,0.5)";
                g.fillRect(0, -H, 1, H);
                for (let b = 0; b < 6; b += 1) {
                  g.fillStyle = "#16141a";
                  g.fillRect(0.19 + b * 0.115, -H, 0.05, H);
                  g.fillStyle = "#77727a";
                  g.fillRect(0.195 + b * 0.115, -H, 0.018, H);
                }
                [-24, -9].forEach(function (t) {
                  g.fillStyle = "#16141a";
                  g.fillRect(0.1, t, 0.8, 2);
                  g.fillStyle = "#6a656d";
                  g.fillRect(0.1, t, 0.8, 0.6);
                });
              } else {
                for (let b = 0; b < 5; b += 1) {
                  g.fillStyle = side ? ["#5b3a20", "#664224", "#553519"][b % 3] : ["#7c5029", "#8a5b30", "#734823"][b % 3];
                  g.fillRect(0.14 + b * 0.146, -H, 0.138, H);
                }
                g.fillStyle = "rgba(0,0,0,0.2)";
                for (let b = 0; b < 14; b += 1) g.fillRect(0.16 + hash(b, 3) * 0.64, -hash(b, 4) * 28 - 2, 0.012, 3.4);
                [-23.5, -8.5].forEach(function (t) {
                  g.fillStyle = "#1c191e";
                  g.fillRect(0.14, t, 0.72, 2.6);
                  g.fillStyle = "#5a545c";
                  g.fillRect(0.14, t, 0.72, 0.6);
                  for (let b = 0; b < 5; b += 1) {
                    g.fillStyle = "#8a848c";
                    g.fillRect(0.2 + b * 0.146, t + 0.9, 0.022, 0.8);
                  }
                });
                g.strokeStyle = "#d4a33a";
                g.lineWidth = 0.028;
                g.beginPath();
                g.ellipse(0.73, -14, 0.05, 1.7, 0, 0, 7);
                g.stroke();
              }
              g.restore();
            }
            g.restore();
          }
        }
        poly(g, [at(-0.02, B, 38), at(1.02, B, 38), at(1.02, F, 38), at(-0.02, F, 38)], tone(M.top, 0.06));
        // Only the lower right side shows; on the lower left run it is the arch's near end.
        if (side) poly(g, [at(-0.02, B, 0), at(-0.02, F, 0), at(-0.02, F, 38), at(-0.02, B, 38)], tone(M.left[1], -0.08));
        else poly(g, [at(1.02, B, 0), at(1.02, F, 0), at(1.02, F, 38), at(1.02, B, 38)], tone(M.right[1], -0.08));
        plane(F);
        frame(tone(cols[2], 0.06), tone(cols[0], 0.04));
        g.strokeStyle = "rgba(0,0,0,0.3)";
        g.lineWidth = 0.7;
        [-6, -12.5, -19].forEach(function (t) {
          g.beginPath();
          g.moveTo(-0.02, t);
          g.lineTo(0.15, t);
          g.moveTo(0.85, t);
          g.lineTo(1.02, t);
          g.stroke();
        });
        g.fillStyle = side ? tone(M.trim, -0.24) : tone(M.trim, 0.08);
        g.fillRect(-0.05, -H - 5.4, 1.1, 2);
        g.fillRect(0.44, -H - 4, 0.12, 6);
        g.restore();
        if (what === "open") {
          // The opened leaf, seen nearly edge on.
          const a = side ? P(0.5 - 0.1, 0.86) : P(0.14, 0.5 - 0.1);
          const b = side ? P(0.5 - 0.62, 0.9) : P(0.1, 0.5 - 0.62);
          poly(g, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] - 25], [a[0], a[1] - 26]], "#6a4524");
          poly(g, [[a[0], a[1] - 21], [b[0], b[1] - 20], [b[0], b[1] - 22], [a[0], a[1] - 23]], "#1c191e");
          poly(g, [[a[0], a[1] - 7], [b[0], b[1] - 6.6], [b[0], b[1] - 8.6], [a[0], a[1] - 9]], "#1c191e");
        }
      });
    }
    function stairsUp(mood) {
      return sprite("up" + mood, TW + 8, TH + 58, TW / 2 + 4, 55, function (g) {
        const M = MOODS[mood];
        g.save();
        g.translate(-1, 17);
        g.scale(1, 0.5);
        const sh = g.createRadialGradient(0, 0, 18, 0, 0, 34);
        sh.addColorStop(0, "rgba(4,2,8,0.6)");
        sh.addColorStop(1, "rgba(4,2,8,0)");
        g.fillStyle = sh;
        g.fillRect(-34, -34, 68, 68);
        g.restore();
        const st = "#b7ab95";
        // The archway at the back, light falling through it.
        const back = function (off, jamb, head, inside) {
          g.save();
          g.transform(TW / 2, TH / 2, 0, 1, -off * TW / 2, off * TH / 2);
          if (inside) {
            const gr = g.createLinearGradient(0, -46, 0, -10);
            gr.addColorStop(0, "#fff3cf");
            gr.addColorStop(0.5, "#f3cf8a");
            gr.addColorStop(1, "#a8793f");
            g.fillStyle = gr;
            g.fillRect(0.16, -46, 0.68, 42);
          }
          g.fillStyle = jamb;
          g.fillRect(0, -36, 0.18, 36);
          g.fillRect(0.82, -36, 0.18, 36);
          g.fillStyle = head;
          g.beginPath();
          g.moveTo(0, -36);
          g.quadraticCurveTo(0.04, -48, 0.5, -52);
          g.quadraticCurveTo(0.96, -48, 1, -36);
          g.lineTo(0.82, -36);
          g.quadraticCurveTo(0.78, -43.5, 0.5, -46);
          g.quadraticCurveTo(0.22, -43.5, 0.18, -36);
          g.closePath();
          g.fill();
          g.restore();
        };
        back(0, tone(M.left[1], -0.4), tone(M.left[1], -0.4), true);
        back(0.06, tone(M.left[1], -0.3), tone(M.left[1], -0.3), false);
        back(0.12, tone(st, -0.2), tone(st, -0.08), false);
        for (let i = 4; i >= 0; i -= 1) {
          const w1 = 0.2 + (4 - i) * 0.17;
          box(g, 0.08, w1 - 0.17 + 0.0, 0.92, w1 + 0.02, 0, (i + 1) * 3.4, tone(st, 0.1 - (4 - i) * 0.03), tone(st, -0.34), tone(st, -0.58));
          g.strokeStyle = "rgba(255,246,224,0.5)";
          g.lineWidth = 0.6;
          const a = P(0.08, w1 + 0.02, (i + 1) * 3.4);
          const b = P(0.92, w1 + 0.02, (i + 1) * 3.4);
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
          g.stroke();
        }
      });
    }
    function stairsDown(mood) {
      return sprite("down" + mood, TW + 8, TH + 20, TW / 2 + 4, 14, function (g) {
        const M = MOODS[mood];
        const st = "#8d8078";
        // A raised rim round the pit.
        box(g, 0.02, 0.02, 0.98, 0.98, 0, 3, tone(st, 0.06), tone(st, -0.38), tone(st, -0.6));
        const hole = [P(0.13, 0.13, 3), P(0.87, 0.13, 3), P(0.87, 0.87, 3), P(0.13, 0.87, 3)];
        g.save();
        poly(g, hole, "#0a0506");
        g.clip();
        // The two far sides, then the steps going down and away.
        poly(g, [P(0.13, 0.13, 3), P(0.87, 0.13, 3), P(0.87, 0.13, -30), P(0.13, 0.13, -30)], tone(M.left[1], -0.55));
        poly(g, [P(0.13, 0.13, 3), P(0.13, 0.87, 3), P(0.13, 0.87, -30), P(0.13, 0.13, -30)], tone(M.right[1], -0.6));
        // Highest at the back, down towards the viewer, so every step shows its edge.
        for (let i = 0; i < 5; i += 1) {
          const w0 = 0.13 + i * 0.148;
          const w1 = w0 + 0.148;
          const z = 1.5 - i * 4.2;
          box(g, 0.13, w0, 0.87, w1, z - 4.2, z, mix("#b5a493", "#3a0f0a", i * 0.17), mix("#7a6a60", "#22080a", i * 0.18), "#120608");
          const a = P(0.13, w1, z);
          const b = P(0.87, w1, z);
          g.strokeStyle = "rgba(255,214,170," + (0.6 - i * 0.09).toFixed(2) + ")";
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
          g.stroke();
        }
        const gr = g.createRadialGradient(-6, 22, 1, -6, 22, 20);
        gr.addColorStop(0, "rgba(255,92,40,0.6)");
        gr.addColorStop(1, "rgba(255,70,30,0)");
        g.fillStyle = gr;
        g.fillRect(-40, -20, 80, 60);
        g.restore();
        g.strokeStyle = "rgba(255,238,214,0.35)";
        g.lineWidth = 0.7;
        const e = [P(0.02, 0.98, 3), P(0.02, 0.02, 3), P(0.98, 0.02, 3)];
        g.beginPath();
        e.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
        g.stroke();
      });
    }

    // --- A level's decoration -----------------------------------------------------------------
    function kindAt(x, y) { return level.kind[y] ? level.kind[y][x] : undefined; }
    function solid(x, y) {
      const k = kindAt(x, y);
      return k === undefined || k === KIND.wall || k === KIND.building || k === KIND.dirt;
    }
    function wallLike(x, y) {
      const k = kindAt(x, y);
      return k === KIND.wall || k === KIND.building || k === KIND.pillar || k === KIND.grate || k === KIND.door;
    }
    function floorMood() { return level.dlvl === 3 ? "garden" : level.dlvl === 2 ? "crypt" : "nave"; }
    function moodAt(x, y) {
      const b = level.bossRoom;
      if (b && b.x0 != null && x >= b.x0 && x < b.x0 + b.w && y >= b.y0 && y < b.y0 + b.h) return level.dlvl === 3 ? "parlor" : "boss";
      return floorMood();
    }
    function makePlan(objects) {
      const W = level.w;
      const H = level.h;
      const seed = (level.seed | 0) + level.dlvl * 101;
      const p = {
        W: W, face: {}, floor: {}, candles: {}, rugs: [], lights: [],
        r: new Float32Array(W * H), g: new Float32Array(W * H), b: new Float32Array(W * H), phase: new Float32Array(W * H), grime: new Float32Array(W * H)
      };
      const taken = {};
      (objects || []).forEach(function (o) { taken[o.x + "," + o.y] = 1; });
      const spots = [];
      for (let y = 1; y < H - 1; y += 1) {
        for (let x = 1; x < W - 1; x += 1) {
          // Slow blotches of grime over the stones, larger than a tile.
          const n = Math.sin(x * 0.9 + seed) * Math.sin(y * 0.8 + seed * 0.7) * 0.5 + Math.sin(x * 0.31 + y * 0.43 + seed) * 0.5;
          p.grime[y * W + x] = 0.92 + n * 0.08 - hash(x, y, seed) * 0.07;
          const k = level.kind[y][x];
          if (k === KIND.wall) {
            [0, 1].forEach(function (side) {
              const fx = x + (side ? 1 : 0);
              const fy = y + (side ? 0 : 1);
              if (kindAt(fx, fy) !== KIND.floor) return;
              const straight = side
                ? kindAt(x, y - 1) === KIND.wall && kindAt(x, y + 1) === KIND.wall && kindAt(x + 1, y - 1) === KIND.floor && kindAt(x + 1, y + 1) === KIND.floor
                : kindAt(x - 1, y) === KIND.wall && kindAt(x + 1, y) === KIND.wall && kindAt(x - 1, y + 1) === KIND.floor && kindAt(x + 1, y + 1) === KIND.floor;
              spots.push({ x: x, y: y, side: side, fx: fx, fy: fy, straight: straight, o: hash(x, y, seed + side * 7) });
            });
          } else if (k === KIND.floor && !taken[x + "," + y]) {
            const r = hash(x, y, seed + 40);
            if (level.dlvl === 3) {
              if (r < 0.03) {
                p.floor[y * W + x] = ["shrooms", Math.floor(r * 100) % 3];
                light(p, x, y, 2.8, [96, 220, 196], 0.55);
              } else if (r < 0.065) p.floor[y * W + x] = ["petals", Math.floor(r * 1000) % 4];
            } else if (r < 0.018) p.floor[y * W + x] = ["rubble", Math.floor(r * 400)];
            else if (level.dlvl === 2 && r < 0.045) p.floor[y * W + x] = ["bones", Math.floor(r * 100) % 4];
            else if (level.dlvl === 2 && r < 0.06) p.floor[y * W + x] = ["puddle", Math.floor(r * 1000) % 3];
            const corner = solid(x - 1, y) && solid(x, y - 1);
            if (corner && hash(x, y, seed + 60) < 0.6) p.candles[y * W + x] = 1;
          }
        }
      }
      spots.sort(function (a, b) { return a.o - b.o; });
      const far = function (list, s, d) {
        return list.every(function (t) { return Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) >= d; });
      };
      const used = [];
      const add = function (s, what) {
        p.face[s.y * W + s.x + "_" + s.side] = what;
        used.push(s);
      };
      // Torches first, well apart; windows, banners and the rest in between.
      spots.forEach(function (s) {
        if (!s.straight || !far(used, s, 5)) return;
        add(s, "torch");
        const M = MOODS[moodAt(s.fx, s.fy)];
        light(p, s.fx, s.fy, 5.2, M.torch, 0.95);
      });
      spots.forEach(function (s) {
        if (!s.straight || !far(used, s, 2)) return;
        const r = hash(s.x, s.y, seed + 90);
        const mood = moodAt(s.fx, s.fy);
        if (mood === "nave") { if (r < 0.5) add(s, "window"); else if (r < 0.72) add(s, "banner"); }
        else if (mood === "garden" || mood === "parlor") { if (r < 0.75) add(s, "ivy"); }
        else if (mood === "boss") { if (r < 0.7) add(s, "banner"); }
        else if (r < 0.34) add(s, "niche");
        else if (r < 0.52) add(s, "chains");
        else if (r < 0.7) add(s, "web");
      });
      spots.forEach(function (s) {
        if (p.face[s.y * W + s.x + "_" + s.side] === "window") light(p, s.fx, s.fy, 3, [120, 160, 240], 0.34);
      });
      Object.keys(p.candles).forEach(function (i) { light(p, i % W, Math.floor(i / W), 2.6, [255, 178, 96], 0.5); });
      if (level.up) light(p, level.up.x, level.up.y, 3.6, [255, 222, 160], 0.6);
      if (level.down) light(p, level.down.x, level.down.y, 3.2, [255, 92, 48], 0.6);
      if (level.dlvl === 1) {
        // A few old carpets where a stretch of floor is free.
        const free = [];
        for (let y = 2; y < H - 6; y += 1) {
          for (let x = 2; x < W - 6; x += 1) {
            const o = hash(x, y, seed + 120);
            if (o < 0.05) free.push({ x: x, y: y, o: o });
          }
        }
        free.sort(function (a, b) { return a.o - b.o; });
        free.forEach(function (f, i) {
          if (p.rugs.length >= 7) return;
          const w = i % 2 ? 2 : 5;
          const h = i % 2 ? 5 : 2;
          for (let y = -1; y <= h; y += 1) for (let x = -1; x <= w; x += 1) if (kindAt(f.x + x, f.y + y) !== KIND.floor) return;
          if (p.rugs.some(function (r) { return Math.abs(r.x - f.x) < 9 && Math.abs(r.y - f.y) < 9; })) return;
          p.rugs.push({ x: f.x, y: f.y, w: w, h: h });
        });
      }
      return p;
    }
    // A lamp's light on the tiles it reaches (walls stop it).
    function light(p, x0, y0, r, rgb, power) {
      const R = Math.ceil(r);
      const ph = hash(x0, y0, 9) * 6.28;
      for (let y = y0 - R; y <= y0 + R; y += 1) {
        for (let x = x0 - R; x <= x0 + R; x += 1) {
          if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
          const d = Math.sqrt((x - x0) * (x - x0) + (y - y0) * (y - y0));
          if (d >= r || !host.los(x0, y0, x, y)) continue;
          const f = (1 - d / r);
          const k = f * f * (3 - 2 * f) * power;
          const i = y * level.w + x;
          p.r[i] += rgb[0] * k;
          p.g[i] += rgb[1] * k;
          p.b[i] += rgb[2] * k;
          p.phase[i] = ph;
        }
      }
    }

    // --- The town, in the evening -------------------------------------------------------------
    // The whole picture (houses and people too) is laid under a blue dusk; lamps, windows and doors
    // keep their part of it warm. Signs and names are written over it afterwards, at full strength.
    const DUSK = [122, 122, 176];
    function pool(p, x0, y0, r, rgb, power) {
      const ph = hash(Math.round(x0 * 7), Math.round(y0 * 7), 9) * 6.28;
      for (let y = Math.floor(y0 - r); y <= y0 + r; y += 1) {
        for (let x = Math.floor(x0 - r); x <= x0 + r; x += 1) {
          if (x < 0 || y < 0 || x >= p.W || y >= p.H) continue;
          const f = 1 - Math.sqrt((x - x0) * (x - x0) + (y - y0) * (y - y0)) / r;
          if (f <= 0) continue;
          const k = f * f * (3 - 2 * f) * power;
          const i = y * p.W + x;
          p.r[i] += rgb[0] * k;
          p.g[i] += rgb[1] * k;
          p.b[i] += rgb[2] * k;
          p.phase[i] = ph;
        }
      }
    }
    // Lamps: { x, y, up (px over the tile's middle), rgb, r, a }. They get a pool of light and a glow.
    const WARM = [255, 176, 92];
    const HOUSES = (function () {
      const FIRE = [255, 118, 44];
      const GLASS = [214, 150, 255];
      const w = function (x, y, up, size) { return [x, y, up, WARM, 2.3, 0.44, size || 17, 0.34]; };
      const both = {
        cathedral: [
          [2.5, 7.7, 16, [255, 128, 60], 4.4, 0.95, 46, 0.55], [2.5, 7.88, 82, [240, 150, 200], 3, 0.6, 34, 0.42],
          [0.7, 8, 26, GLASS, 2.6, 0.5, 22, 0.32], [4.3, 8, 26, GLASS, 2.6, 0.5, 22, 0.32],
          [0.7, 8, 72, GLASS, 2.2, 0.4, 22, 0.3], [4.3, 8, 72, GLASS, 2.2, 0.4, 22, 0.3],
          [5, 1.5, 26, GLASS, 2.6, 0.45, 20, 0.28], [5, 3.5, 26, GLASS, 2.6, 0.45, 20, 0.28], [5, 5.5, 26, GLASS, 2.6, 0.45, 20, 0.28]
        ],
        smithSign: [[1.5, 3.1, 9, FIRE, 4, 0.85, 34, 0.55], w(0.5, 3, 17), w(2.5, 3, 17), w(3, 1.5, 17)],
        healerSign: [[5, 0.55, 26, WARM, 2.2, 0.4, 20, 0.3], [5, 1.55, 26, WARM, 2.2, 0.4, 20, 0.3], [5, 2.55, 26, WARM, 2.2, 0.4, 20, 0.3], [4.5, 5, 24, WARM, 2, 0.4, 17, 0.3], [0.6, 3, 40, [255, 190, 200], 2.6, 0.3]],
        healerSign2: [[1.5, 2.1, 12, WARM, 3.4, 0.66, 28, 0.4], w(0.5, 2, 18), w(2.5, 2, 18), w(3, 1, 18)],
        herbalistSign: [w(0.8, 2.1, 15), w(2.2, 2.1, 15), [3.05, 1.5, 11, WARM, 2.8, 0.5, 20, 0.34], [3.35, 1.1, 8, [110, 255, 130], 2.6, 0.46, 22, 0.4]],
        well: [[1, 1.4, 30, [200, 214, 255], 2.6, 0.3]]
      };
      const inn = [w(0.6, 3.1, 18), w(1.6, 3.1, 18), w(2.6, 3.1, 18), w(3.4, 3.1, 18), [4.1, 1.5, 16, WARM, 3.4, 0.66, 28, 0.4], w(1, 2.8, 57), w(2.9, 2.8, 57), w(3.8, 0.9, 57), w(3.8, 2.1, 57)];
      const small = [w(0.5, 2, 17), w(1.5, 2, 17), w(2.5, 2, 17), [3.05, 1.45, 12, WARM, 3.2, 0.62, 26, 0.4]];
      return {
        ja: Object.assign({ innSign: inn, schoolSign: small.concat([[1.5, 1, 50, [255, 232, 196], 2.2, 0.8]]) }, both),
        en: Object.assign({ innSign: inn, schoolSign: small.concat([[1.5, 1, 50, [255, 232, 196], 2.2, 0.8]]), hallSign: small.concat([[1.5, 1, 40, [255, 214, 150], 2.6, 0.6, 30, 0.2]]), hallProp: [[0.5, 0.8, 8, WARM, 2, 0.4]] }, both)
      };
    })();
    function makeTown() {
      const W = level.w;
      const H = level.h;
      const p = { W: W, H: H, face: {}, lamps: [], r: new Float32Array(W * H), g: new Float32Array(W * H), b: new Float32Array(W * H), phase: new Float32Array(W * H) };
      const lamp = function (x, y, up, rgb, r, power, size, a) {
        // What stands up by so many px is seen over the tiles behind it.
        const back = up / TH;
        pool(p, x - back * 0.5, y - back * 0.5, r, rgb, power);
        if (size) p.lamps.push({ x: x, y: y, up: up, rgb: rgb.join(","), r: size, a: a, n: p.lamps.length });
      };
      (level.lanterns || []).forEach(function (l) { lamp(l[0] + 0.14, l[1] - 0.14, 33, [255, 150, 78], 3.4, 0.62, 27, 0.6); });
      (level.flagPosts || []).forEach(function (l) { lamp(l[0], l[1], 45, [255, 214, 150], 2.8, 0.4); });
      if (level.torii) {
        lamp(level.torii.x, level.torii.y, 20, [255, 150, 90], 3.4, 0.5);
        lamp(level.torii.x, level.torii.y + 1, 20, [255, 150, 90], 3.4, 0.5);
      }
      // Whatever has writing on it stands in good light.
      if (level.sign) lamp(level.sign.x, level.sign.y, 40, [255, 214, 160], 3, 0.8);
      // Houses: where their windows, doors and lamps are ([x, y, up] in the house, colour, reach,
      // power, size of the glow, its strength). A lamp lights the ground and the wall behind it.
      const LIT = v.english ? HOUSES.en : HOUSES.ja;
      (level.buildings || []).forEach(function (b) {
        (LIT[b.label + (b.nosign ? "2" : "")] || []).forEach(function (l) {
          const x = b.x + l[0] - 0.5;
          const y = b.y + l[1] - 0.5;
          const up = l[2];
          pool(p, x + 0.4, y + 0.4, l[4], l[3], l[5]);
          pool(p, x - up / TH, y - up / TH, l[4] * 0.62, l[3], l[5] * 0.95);
          if (l[6]) p.lamps.push({ x: x, y: y, up: up, rgb: l[3].join(","), r: l[6], a: l[7], n: p.lamps.length });
        });
      });
      village.cordLights().forEach(function (c) { lamp(c.x - 0.5, c.y - 0.5, c.z, WARM, 3, v.english ? 0.2 : 0.36); });
      return p;
    }
    function townLight() {
      const x0 = Math.floor((v.s0 + v.d0) / 2) - 1;
      const x1 = Math.ceil((v.s1 + v.d1) / 2) + 1;
      const y0 = Math.floor((v.s0 - v.d1) / 2) - 1;
      const y1 = Math.ceil((v.s1 - v.d0) / 2) + 1;
      const w = x1 - x0 + 1;
      const h = y1 - y0 + 1;
      sizeLight(w, h);
      const d = mapImg.data;
      let j = 0;
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          // Beyond the edge it is dusk too: the cathedral's roof reaches out there.
          const i = x >= 0 && y >= 0 && x < plan.W && y < plan.H ? y * plan.W + x : -1;
          const f = Math.max(0, 1 - Math.hypot(x + 0.5 - v.hx, y + 0.5 - v.hy) / 4.6);
          const near = 0.42 * f * f * (3 - 2 * f);
          const wave = v.still || i < 0 ? 1 : 1 + 0.04 * Math.sin(v.t * 3.7 + plan.phase[i]) + 0.025 * Math.sin(v.t * 8.3 + plan.phase[i] * 3);
          let r = DUSK[0] + 255 * near + (i < 0 ? 0 : plan.r[i] * wave);
          let g = DUSK[1] + 226 * near + (i < 0 ? 0 : plan.g[i] * wave);
          let b = DUSK[2] + 176 * near + (i < 0 ? 0 : plan.b[i] * wave);
          const top = Math.max(r, g, b);
          if (top > 215) {
            const cut = (215 + 40 * (1 - Math.exp((215 - top) / 90))) / top;
            r *= cut;
            g *= cut;
            b *= cut;
          }
          d[j] = r;
          d[j + 1] = g;
          d[j + 2] = b;
          d[j + 3] = 255;
          j += 4;
        }
      }
      showLight(x0, y0, w, h);
    }
    function townGround() {
      village.backdrop();
      village.ground(v.quality);
      if (!v.still) village.warm();
      village.water();
      village.forest();
    }
    // Smoke from a chimney at a point of the screen.
    function smoke(x, y) {
      for (let n = 0; n < 5; n += 1) {
        const life = v.still ? (n + 0.5) / 5 : (v.t * 0.16 + n / 5) % 1;
        ctx.globalAlpha = 0.34 * Math.sin(Math.min(1, life * 1.15) * Math.PI);
        ctx.fillStyle = "#aeb0c2";
        ctx.beginPath();
        ctx.arc(x + Math.sin(life * 5 + n) * 3 + life * 9, y - life * 34, 2.4 + life * 6, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Over everything but the writing: the dusk, the lamps' glow, fireflies over the grass.
    function townAir() {
      layLight();
      village.mist();
      if (v.quality) village.petals();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      plan.lamps.forEach(function (l) {
        const s = l.x + l.y;
        const d = l.x - l.y;
        if (s < v.s0 - 2 || s > v.s1 + 2 || d < v.d0 - 2 || d > v.d1 + 2) return;
        const f = v.still ? 1 : 1 + 0.07 * Math.sin(v.t * 3.3 + l.n * 2) + 0.04 * Math.sin(v.t * 9.1 + l.n);
        glow(l.rgb, sx(l.x, l.y), sy(l.x, l.y) + TH / 2 - l.up, l.r, l.a * f);
      });
      const out = 1 - village.square();
      if (v.quality && out) {
        const RW = 420;
        const RH = 260;
        const hx = sx(v.hx, v.hy);
        const hy = sy(v.hx, v.hy);
        const t = v.still ? 3 : v.t;
        for (let n = 0; n < 7; n += 1) {
          const wx = hash(n, 11) * RW + Math.sin(t * 0.32 + n * 1.9) * 22;
          const wy = hash(n, 13) * RH + Math.sin(t * 0.41 + n * 2.7) * 13;
          const x = hx + ((wx + v.ox - hx) % RW + RW * 1.5) % RW - RW / 2;
          const y = hy + ((wy + v.oy - hy) % RH + RH * 1.5) % RH - RH / 2;
          // Only over grass.
          const gx = (x - v.ox) / TW + (y + 6 - v.oy) / TH;
          const gy = (y + 6 - v.oy) / TH - (x - v.ox) / TW;
          if (kindAt(Math.floor(gx), Math.floor(gy)) !== KIND.grass) continue;
          const a = Math.max(0, Math.sin(t * 1.1 + n * 2.3)) * out;
          if (!a) continue;
          glow("214,255,130", x, y, 5.5, a * 0.5);
          glow("240,255,190", x, y, 1.6, a);
        }
      }
      ctx.restore();
    }

    // --- Behind the title ---------------------------------------------------------------------
    // The cathedral on its hill, the town below it and the lantern road, at night. The view itself
    // is painted once for the size of the screen; only lights, mist, smoke, bats and fireflies move.
    let view = null;
    function paintView(W, H) {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d");
      const rnd = rngOf(4242);
      const tall = W < H * 1.15; // a phone held upright: the card covers the middle
      const u = tall ? Math.min(W / 430, H / 844) : Math.min(W / 1440, H / 800);
      const ground = tall ? H * 0.8 : H * 0.74;
      const lights = []; // { x, y, r, rgb, a }
      const sky = g.createLinearGradient(0, 0, 0, ground);
      sky.addColorStop(0, "#090d24");
      sky.addColorStop(0.5, "#1c2350");
      sky.addColorStop(0.82, "#4a3a66");
      sky.addColorStop(1, "#8a5562");
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      const stars = [];
      for (let i = 0; i < 170; i += 1) {
        const x = rnd() * W;
        const y = rnd() * rnd() * ground * 0.85;
        const r = (0.5 + rnd() * rnd() * 1.3) * u;
        g.fillStyle = "rgba(226,232,255," + (0.25 + rnd() * 0.55).toFixed(2) + ")";
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
        if (i % 12 === 0) stars.push([x, y, r]);
      }
      // The moon.
      const mx = tall ? W * 0.86 : W * 0.2;
      const my = tall ? H * 0.055 : H * 0.13;
      const mr = (tall ? 19 : 36) * u;
      const halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 6);
      halo.addColorStop(0, "rgba(190,205,255,0.34)");
      halo.addColorStop(1, "rgba(150,170,255,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#f1ecd8";
      g.beginPath();
      g.arc(mx, my, mr, 0, 7);
      g.fill();
      g.fillStyle = "rgba(170,160,150,0.28)";
      [[-0.3, -0.2, 0.24], [0.25, 0.15, 0.3], [-0.1, 0.5, 0.16], [0.4, -0.45, 0.13]].forEach(function (m) {
        g.beginPath();
        g.arc(mx + m[0] * mr, my + m[1] * mr, m[2] * mr, 0, 7);
        g.fill();
      });
      const ridge = function (base, high, step, col, seed) {
        const r2 = rngOf(seed);
        g.beginPath();
        g.moveTo(0, H);
        let y = base;
        for (let x = 0; x <= W + step; x += step) {
          y = base - high * (0.35 + 0.65 * r2()) * (0.6 + 0.4 * Math.sin(x / W * 7 + seed));
          g.lineTo(x, y);
        }
        g.lineTo(W, H);
        g.closePath();
        g.fillStyle = col;
        g.fill();
      };
      ridge(ground - 20 * u, 150 * u, 90 * u, "#3a3560", 5);
      ridge(ground - 4 * u, 80 * u, 70 * u, "#2a2a50", 9);

      // The cathedral. Units: s px each, from the middle of its foot.
      const cx = tall ? W * 0.5 : W * 0.165;
      const s = tall ? Math.min(W / 260, H / 1060) : u * 1.75;
      const foot = tall ? H * 0.205 : ground - 26 * u; // on a phone: over the card
      const hill = function (x, y, w, h, col) {
        g.beginPath();
        g.moveTo(x - w, H);
        g.bezierCurveTo(x - w * 0.6, y + h * 0.1, x - w * 0.4, y, x, y);
        g.bezierCurveTo(x + w * 0.4, y, x + w * 0.6, y + h * 0.1, x + w, H);
        g.closePath();
        g.fillStyle = col;
        g.fill();
      };
      hill(cx, foot - 6 * s, 330 * s, 90 * s, "#1c2140");
      const T = function (x, y) { return [cx + x * s, foot - y * s]; };
      const shape = function (pts, col) { poly(g, pts.map(function (p) { return T(p[0], p[1]); }), col); };
      const stone = function (x0, x1, h, col, lit) {
        shape([[x0, 0], [x1, 0], [x1, h], [x0, h]], col);
        // Moonlight down one edge, courses of stone.
        shape([[x1 - 2.4, 0], [x1, 0], [x1, h], [x1 - 2.4, h]], lit);
        g.fillStyle = "rgba(0,0,0,0.16)";
        for (let y = 7; y < h; y += 7) g.fillRect(T(x0, 0)[0], T(0, y)[1], (x1 - x0) * s, 0.7 * s);
      };
      const spire = function (x, w, y, h) {
        shape([[x - w, y], [x + w, y], [x, y + h]], "#20264a");
        shape([[x + w * 0.2, y], [x + w, y], [x, y + h]], "#39447a");
        shape([[x - 0.7, y + h - 2], [x + 0.7, y + h - 2], [x + 0.7, y + h + 11], [x - 0.7, y + h + 11]], "#c9a94f");
        shape([[x - 3.6, y + h + 5], [x + 3.6, y + h + 5], [x + 3.6, y + h + 6.6], [x - 3.6, y + h + 6.6]], "#c9a94f");
      };
      const lancet = function (x, y, w, h, cols, r) {
        g.beginPath();
        const a = T(x - w, y);
        const b = T(x - w, y + h * 0.62);
        const t = T(x, y + h);
        const d = T(x + w, y + h * 0.62);
        const e = T(x + w, y);
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.quadraticCurveTo(b[0], T(0, y + h * 0.86)[1], t[0], t[1]);
        g.quadraticCurveTo(d[0], T(0, y + h * 0.86)[1], d[0], d[1]);
        g.lineTo(e[0], e[1]);
        g.closePath();
        const gl = g.createLinearGradient(0, t[1], 0, a[1]);
        cols.forEach(function (k, i) { gl.addColorStop(i / (cols.length - 1), k); });
        g.fillStyle = gl;
        g.fill();
        g.fillStyle = "#1a1e38";
        g.fillRect(T(x, 0)[0] - 0.4 * s, t[1], 0.8 * s, h * s);
        g.fillRect(a[0], T(0, y + h * 0.4)[1], w * 2 * s, 0.8 * s);
        const m = T(x, y + h * 0.45);
        lights.push({ x: m[0], y: m[1], r: (r || 13) * s, rgb: "190,150,255", a: 0.3 });
      };
      // Side aisles with buttresses, the nave, two towers and the crossing spire.
      stone(-74, 74, 34, "#262c50", "#46528a");
      shape([[-80, 34], [80, 34], [62, 46], [-62, 46]], "#1c2142");
      [-71, -54, 54, 71].forEach(function (x) {
        stone(x - 2.4, x + 2.4, 40, "#2e3560", "#5562a0");
        shape([[x - 2.8, 40], [x + 2.8, 40], [x, 49]], "#39447a");
      });
      stone(-46, 46, 74, "#2b3159", "#4d5a96");
      shape([[-50, 74], [50, 74], [0, 104]], "#20264a");
      shape([[8, 74], [50, 74], [0, 104]], "#2f3866");
      stone(-9, 9, 112, "#2e3560", "#5562a0");
      spire(0, 11, 112, 46);
      [-36, 36].forEach(function (x) {
        stone(x - 13, x + 13, 104, "#2e3560", "#5b69a8");
        shape([[x - 15, 104], [x + 15, 104], [x + 15, 107], [x - 15, 107]], "#4a568e");
        spire(x, 14, 107, 40);
        lancet(x, 78, 4, 18, ["#6f8fe8", "#a46fd0"], 11);
        lancet(x, 46, 4, 20, ["#e0a24e", "#b0507a", "#5a6fd0"], 13);
      });
      [-63, 63].forEach(function (x) { lancet(x, 9, 3.4, 17, ["#5aa0b8", "#8a62c8"], 10); });
      // The rose window, and the door with its bad light.
      const rose = T(0, 62);
      g.fillStyle = "#454f86";
      g.beginPath();
      g.arc(rose[0], rose[1], 12.4 * s, 0, 7);
      g.fill();
      for (let i = 0; i < 12; i += 1) {
        g.beginPath();
        g.moveTo(rose[0], rose[1]);
        g.arc(rose[0], rose[1], 10.8 * s, i * Math.PI / 6 + 0.05, (i + 1) * Math.PI / 6 - 0.05);
        g.closePath();
        g.fillStyle = ["#d8587a", "#e8b04e", "#6a86e8", "#a068d8"][i % 4];
        g.fill();
      }
      g.fillStyle = "#ffe2a0";
      g.beginPath();
      g.arc(rose[0], rose[1], 3 * s, 0, 7);
      g.fill();
      lights.push({ x: rose[0], y: rose[1], r: 30 * s, rgb: "240,150,190", a: 0.42 });
      shape([[-13, 0], [13, 0], [13, 24], [0, 38], [-13, 24]], "#454f86");
      shape([[-9.5, 0], [9.5, 0], [9.5, 22], [0, 33], [-9.5, 22]], "#5a1712");
      shape([[-7, 0], [7, 0], [7, 18], [0, 27], [-7, 18]], "#c2461e");
      shape([[-4.4, 0], [4.4, 0], [4.4, 12], [0, 19], [-4.4, 12]], "#ffab4c");
      const door = T(0, 9);
      lights.push({ x: door[0], y: door[1], r: 40 * s, rgb: "255,110,50", a: 0.5 });

      // The hill the town stands on.
      g.beginPath();
      g.moveTo(0, ground + 6 * u);
      g.bezierCurveTo(W * 0.3, ground - 26 * u, W * 0.6, ground + 14 * u, W, ground - 16 * u);
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.closePath();
      const near = g.createLinearGradient(0, ground - 20 * u, 0, H);
      near.addColorStop(0, "#1b2b3c");
      near.addColorStop(1, "#0a1118");
      g.fillStyle = near;
      g.fill();
      const smokes = [];
      const house = function (x, y, w, h, roof, wall, smokeToo) {
        const k = u * (tall ? 0.9 : 1.25);
        w *= k;
        h *= k;
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.beginPath();
        g.ellipse(x, y, w * 0.62, 5 * k, 0, 0, 7);
        g.fill();
        g.fillStyle = wall;
        g.fillRect(x - w / 2, y - h, w, h);
        g.fillStyle = "rgba(0,0,0,0.2)";
        for (let i = 1; i < 5; i += 1) g.fillRect(x - w / 2, y - h * i / 5, w, 0.8 * k);
        if (smokeToo) {
          g.fillStyle = "#1b1620";
          g.fillRect(x + w * 0.22, y - h - 40 * k, 7 * k, 28 * k);
          smokes.push([x + w * 0.22 + 3.5 * k, y - h - 42 * k, k]);
        }
        poly(g, [[x - w * 0.6, y - h + 2 * k], [x + w * 0.6, y - h + 2 * k], [x + w * 0.36, y - h - 26 * k], [x - w * 0.36, y - h - 26 * k]], roof);
        poly(g, [[x + w * 0.42, y - h + 2 * k], [x + w * 0.6, y - h + 2 * k], [x + w * 0.36, y - h - 26 * k], [x + w * 0.29, y - h - 26 * k]], "rgba(150,170,255,0.18)");
        const n = Math.max(1, Math.round(w / (34 * k)));
        for (let i = 0; i < n; i += 1) {
          const wx = x - w / 2 + w * (i + 0.5) / n;
          g.fillStyle = "#241a14";
          g.fillRect(wx - 6 * k, y - h * 0.72, 12 * k, 13 * k);
          g.fillStyle = "#ffcf7c";
          g.fillRect(wx - 4.6 * k, y - h * 0.72 + 1.4 * k, 9.2 * k, 10.2 * k);
          g.fillStyle = "#4a3420";
          g.fillRect(wx - 0.5 * k, y - h * 0.72, k, 13 * k);
          g.fillRect(wx - 5 * k, y - h * 0.72 + 6 * k, 10 * k, k);
          lights.push({ x: wx, y: y - h * 0.72 + 6 * k, r: 24 * k, rgb: "255,180,96", a: 0.4 });
        }
      };
      const tree = function (x, y, k) {
        g.fillStyle = "#101820";
        g.fillRect(x - 2 * k, y - 22 * k, 4 * k, 22 * k);
        [["#122430", 0, -34, 17], ["#172d38", -9, -28, 12], ["#1b3340", 8, -38, 11]].forEach(function (t) {
          g.fillStyle = t[0];
          g.beginPath();
          g.ellipse(x + t[1] * k, y + t[2] * k, t[3] * k, t[3] * 0.86 * k, 0, 0, 7);
          g.fill();
        });
      };
      const at = function (f) { return f * W; };
      if (tall) {
        house(at(0.14), ground + 8 * u, 74, 34, "#4a2228", "#4a3a34", true);
        house(at(0.88), ground - 2 * u, 84, 36, "#2a3350", "#46424c", false);
      } else {
        tree(at(0.655), ground + 4 * u, 1.3 * u);
        house(at(0.71), ground + 4 * u, 92, 40, "#2a3350", "#4a4650", false);
        house(at(0.95), ground - 6 * u, 90, 42, "#4a3424", "#46382e", true);
        house(at(0.83), ground + 18 * u, 126, 48, "#5a2428", "#5a4032", true);
        tree(at(0.9), ground + 14 * u, 1.5 * u);
      }
      // The lantern road, coming towards us.
      const from = tall ? [W * 0.5, ground + 4 * u] : [W * 0.6, ground + 14 * u];
      const to = tall ? [W * 0.5, H * 1.02] : [W * 0.5, H * 1.05];
      const half = tall ? [12 * u, 120 * u] : [22 * u, 330 * u];
      poly(g, [[from[0] - half[0], from[1]], [from[0] + half[0], from[1]], [to[0] + half[1], to[1]], [to[0] - half[1], to[1]]], "rgba(120,92,84,0.36)");
      for (let i = 0; i < 90; i += 1) {
        const t = rnd() * rnd();
        const mid = from[0] + (to[0] - from[0]) * t;
        const w = half[0] + (half[1] - half[0]) * t;
        g.fillStyle = i % 2 ? "rgba(190,160,140,0.2)" : "rgba(20,14,20,0.3)";
        g.beginPath();
        g.ellipse(mid + (rnd() * 2 - 1) * w * 0.92, from[1] + (to[1] - from[1]) * t, (2 + 9 * t) * u, (0.9 + 3.6 * t) * u, 0, 0, 7);
        g.fill();
      }
      const posts = [];
      [0.05, 0.2, 0.42, 0.72].forEach(function (t, i) {
        [-1, 1].forEach(function (side) {
          const w = half[0] + (half[1] - half[0]) * t;
          posts.push([from[0] + (to[0] - from[0]) * t + side * (w + 12 * u), from[1] + (to[1] - from[1]) * t, (0.55 + t * 1.75) * u * (tall ? 0.75 : 1.05), i]);
        });
      });
      posts.forEach(function (p) {
        const k = p[2];
        g.fillStyle = "#1c1216";
        g.fillRect(p[0] - 1.4 * k, p[1] - 44 * k, 2.8 * k, 44 * k);
        const lg = g.createLinearGradient(0, p[1] - 58 * k, 0, p[1] - 38 * k);
        lg.addColorStop(0, "#d23a28");
        lg.addColorStop(0.5, "#ff8c4a");
        lg.addColorStop(1, "#c8321f");
        g.fillStyle = lg;
        g.beginPath();
        g.ellipse(p[0], p[1] - 48 * k, 7.4 * k, 10 * k, 0, 0, 7);
        g.fill();
        g.fillStyle = "#1c1216";
        g.fillRect(p[0] - 4 * k, p[1] - 59.5 * k, 8 * k, 2.6 * k);
        g.fillRect(p[0] - 4 * k, p[1] - 39.5 * k, 8 * k, 2.6 * k);
        lights.push({ x: p[0], y: p[1] - 48 * k, r: 40 * k, rgb: "255,140,70", a: 0.55 });
        lights.push({ x: p[0], y: p[1], r: 46 * k, rgb: "255,150,80", a: 0.26, flat: 0.34 });
      });
      // Grass in front.
      g.lineCap = "round";
      for (let i = 0; i < W / (3.2 * u); i += 1) {
        const x = rnd() * W;
        const h = (10 + rnd() * 26) * u;
        g.strokeStyle = ["#0a141a", "#0e1c22", "#13262b"][i % 3];
        g.lineWidth = (1.2 + rnd() * 1.6) * u;
        g.beginPath();
        g.moveTo(x, H + 2);
        g.quadraticCurveTo(x, H - h * 0.6, x + (rnd() - 0.5) * 16 * u, H - h);
        g.stroke();
      }
      return { c: c, W: W, H: H, u: u, ground: ground, stars: stars, lights: lights, smokes: smokes, tip: T(0, 130), s: s, door: door };
    }
    function mist() {
      return sprite("mist", 256, 64, 128, 32, function (g) {
        g.scale(1, 0.25);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 128);
        gr.addColorStop(0, "rgba(170,180,225,0.34)");
        gr.addColorStop(0.5, "rgba(160,170,220,0.13)");
        gr.addColorStop(1, "rgba(160,170,220,0)");
        g.fillStyle = gr;
        g.fillRect(-128, -128, 256, 256);
      }, 0.3);
    }
    // t: seconds; still: nothing moves.
    function title(t, still) {
      const W = canvas.width;
      const H = canvas.height;
      if (!Z) Z = 2;
      if (!view || view.W !== W || view.H !== H) view = paintView(W, H);
      const u = view.u;
      v = { t: still ? 4 : t, still: still };
      ctx.drawImage(view.c, 0, 0);
      ctx.save();
      const m = mist();
      for (let n = 0; n < 6; n += 1) {
        const w = (520 + n * 90) * u;
        const x = ((hash(n, 21) * (W + w) + v.t * (5 + n * 2) * u) % (W + w)) - w / 2;
        ctx.globalAlpha = 0.6;
        ctx.drawImage(m.c, x - w / 2, view.ground + (n * 15 - 46) * u, w, w * 0.16);
      }
      ctx.globalAlpha = 1;
      view.smokes.forEach(function (p) {
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.scale(p[2], p[2]);
        smoke(0, 0);
        ctx.restore();
      });
      // Three bats round the spire.
      ctx.fillStyle = "#0c1024";
      for (let n = 0; n < 3; n += 1) {
        const a = v.t * (0.42 + n * 0.07) + n * 2.2;
        const k = view.s * (1.5 - 0.4 * Math.sin(a));
        const x = view.tip[0] + Math.cos(a) * (62 + n * 16) * view.s;
        const y = view.tip[1] + (Math.sin(a) * 15 + n * 9 + Math.sin(v.t * 1.7 + n) * 4) * view.s;
        const f = Math.sin(v.t * 11 + n * 2) * 2.6;
        ctx.beginPath();
        ctx.moveTo(x, y + 0.9 * k);
        ctx.quadraticCurveTo(x - 2.4 * k, y - (1 + f * 0.5) * k, x - 5.4 * k, y - f * k * 0.7);
        ctx.quadraticCurveTo(x - 2.8 * k, y + 0.6 * k, x, y - 0.7 * k);
        ctx.quadraticCurveTo(x + 2.8 * k, y + 0.6 * k, x + 5.4 * k, y - f * k * 0.7);
        ctx.quadraticCurveTo(x + 2.4 * k, y - (1 + f * 0.5) * k, x, y + 0.9 * k);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      view.stars.forEach(function (p, i) {
        glow("220,230,255", p[0], p[1], p[2] * 4.5, 0.35 + 0.35 * Math.sin(v.t * 1.4 + i * 2.1));
      });
      view.lights.forEach(function (l, i) {
        glow(l.rgb, l.x, l.y, l.r, l.a * (still ? 1 : 1 + 0.1 * Math.sin(v.t * 2.9 + i * 1.7) + 0.05 * Math.sin(v.t * 8.7 + i)), l.flat);
      });
      // Embers from the cathedral's door, fireflies over the grass.
      for (let n = 0; n < 9; n += 1) {
        const life = (v.t * (0.09 + hash(n, 31) * 0.06) + hash(n, 32)) % 1;
        glow("255,150,80", view.door[0] + (Math.sin(life * 6 + n) * 9 + (hash(n, 33) - 0.5) * 22) * view.s, view.door[1] - life * 88 * view.s, 1.7 * view.s, Math.sin(life * Math.PI) * 0.9);
      }
      for (let n = 0; n < 14; n += 1) {
        const x = (hash(n, 41) * W + Math.sin(v.t * 0.33 + n * 1.9) * 46 * u);
        const y = view.ground + 20 * u + hash(n, 42) * (H - view.ground - 30 * u) + Math.sin(v.t * 0.45 + n * 2.7) * 17 * u;
        const a = Math.max(0, Math.sin(v.t * 1.05 + n * 2.3));
        if (!a) continue;
        glow("214,255,130", x, y, 11 * u, a * 0.5);
        glow("240,255,190", x, y, 3.2 * u, a);
      }
      ctx.restore();
    }

    let frames = 0;
    const village = window.LANGUAGE_HELL_VILLAGE.create({
      ctx: ctx, canvas: canvas, KIND: KIND, hash: hash, rngOf: rngOf, poly: poly, tone: tone, glow: glow, sprite: sprite, put: put,
      smoke: smoke, clear: function () { cache = {}; }
    });

    // --- A frame ------------------------------------------------------------------------------
    // view: { level, objects, lit, explored, hx, hy, camX, camY, zoom, t (s), dt, still, quality, radius }
    function begin(view) {
      v = view;
      const z = Math.min(6.5, Math.round(v.zoom * (v.quality ? 1 : 0.6) * 100) / 100);
      if (z !== Z) {
        Z = z;
        cache = {};
      }
      const fresh = level !== v.level;
      level = v.level;
      // (The village needs the size of the view, set below.)
      if (fresh) {
        const n = level.w * level.h;
        vis = new Float32Array(n);
        known = new Float32Array(n);
        bright = new Float32Array(n);
      }
      // What the screen shows, in tiles along both diagonals.
      const hw = canvas.width / 2 / v.zoom;
      const hh = canvas.height / 2 / v.zoom;
      v.ox = canvas.width / 2 - v.camX;
      v.oy = canvas.height / 2 - v.camY;
      v.d0 = Math.floor((v.camX - hw) / (TW / 2)) - 1;
      v.d1 = Math.ceil((v.camX + hw) / (TW / 2)) + 1;
      v.s0 = Math.max(0, Math.floor((v.camY - hh) / (TH / 2)) - 2);
      // Walls and pillars below the edge still reach up into view.
      v.s1 = Math.min(level.w + level.h - 2, Math.ceil((v.camY + hh) / (TH / 2)) + 4);
      v.town = level.dlvl === 0;
      v.frame = (frames += 1);
      if (v.town) village.begin(v, v.english);
      else if (fresh) village.rest();
      if (fresh) plan = v.town ? makeTown() : makePlan(v.objects);
      // The cathedral is tall: its walls show long before its foot does.
      if (v.town) {
        v.s1 = Math.min(level.w + level.h - 2, v.s1 + 5);
        townLight();
      } else makeLight(fresh || v.still);
    }
    // Runs fn(x, y) over the tiles in view, back to front.
    function each(fn) {
      for (let s = v.s0; s <= v.s1; s += 1) {
        const y0 = Math.max(0, s - level.w + 1, Math.ceil((s - v.d1) / 2));
        const y1 = Math.min(level.h - 1, s, Math.floor((s - v.d0) / 2));
        for (let y = y0; y <= y1; y += 1) {
          if (v.town || v.explored[y][s - y]) fn(s - y, y);
        }
      }
    }
    function sizeLight(w, h) {
      if (map.width === w && map.height === h && mapImg) return;
      map.width = w;
      map.height = h;
      mapImg = mapCtx.createImageData(w, h);
    }
    // Lays the light over what has been drawn so far.
    function layLight() {
      if (!v.map) return;
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "low";
      ctx.transform(TW / 2, TH / 2, -TW / 2, TH / 2, sx(v.map[0], v.map[1]), sy(v.map[0], v.map[1]));
      ctx.drawImage(soft, 0, 0, map.width, map.height);
      ctx.restore();
    }
    function makeLight(now) {
      const x0 = Math.max(0, Math.floor((v.s0 + v.d0) / 2) - 1);
      const x1 = Math.min(level.w - 1, Math.ceil((v.s1 + v.d1) / 2) + 1);
      const y0 = Math.max(0, Math.floor((v.s0 - v.d1) / 2) - 1);
      const y1 = Math.min(level.h - 1, Math.ceil((v.s1 - v.d0) / 2) + 1);
      const w = x1 - x0 + 1;
      const h = y1 - y0 + 1;
      if (w < 1 || h < 1) { v.map = null; return; }
      sizeLight(w, h);
      const d = mapImg.data;
      const W = level.w;
      const ease = now ? 1 : Math.min(1, v.dt * 7);
      const nave = MOODS[floorMood()];
      const room = MOODS[level.dlvl === 3 ? "parlor" : "boss"];
      let j = 0;
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const i = y * W + x;
          const see = v.lit[y][x] > 0 ? 1 : 0;
          vis[i] += (see - vis[i]) * ease;
          known[i] += ((v.explored[y][x] ? 1 : 0) - known[i]) * ease;
          const M = level.bossRoom && MOODS[moodAt(x, y)] === room ? room : nave;
          const dx = x - v.hx;
          const dy = y - v.hy;
          const f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / (v.radius + 0.5));
          const near = vis[i] * (0.09 + 0.8 * f * f * (1.7 - 0.7 * f));
          const wave = v.still ? 1 : 1 + 0.05 * Math.sin(v.t * 5.1 + plan.phase[i]) + 0.035 * Math.sin(v.t * 11.7 + plan.phase[i] * 3);
          const lamp = wave * (0.42 + 0.58 * vis[i]);
          const k = known[i] * (plan.grime[i] || 0.9);
          let r = (M.ambient[0] + M.hero[0] * near + plan.r[i] * lamp) * k;
          let g = (M.ambient[1] + M.hero[1] * near + plan.g[i] * lamp) * k;
          let b = (M.ambient[2] + M.hero[2] * near + plan.b[i] * lamp) * k;
          // Too much light at once keeps its colour (cut off channel by channel, orange turns yellow).
          const top = Math.max(r, g, b);
          if (top > 215) {
            const cut = (215 + 40 * (1 - Math.exp((215 - top) / 90))) / top;
            r *= cut;
            g *= cut;
            b *= cut;
          }
          d[j] = r;
          d[j + 1] = g;
          d[j + 2] = b;
          d[j + 3] = 255;
          j += 4;
          bright[i] = Math.min(1, (r * 0.5 + g * 0.38 + b * 0.12) / 200);
        }
      }
      showLight(x0, y0, w, h);
    }
    // The finished light picture, smoothed.
    function showLight(x0, y0, w, h) {
      mapCtx.putImageData(mapImg, 0, 0);
      if (soft.width !== w * 4 || soft.height !== h * 4) {
        soft.width = w * 4;
        soft.height = h * 4;
      }
      softCtx.imageSmoothingQuality = "high";
      softCtx.drawImage(map, 0, 0, w * 4, h * 4);
      v.map = [x0, y0];
    }
    function brightAt(x, y) { return bright && bright[y * level.w + x] || 0; }

    function sx(x, y) { return (x - y) * (TW / 2) + v.ox; }
    function sy(x, y) { return (x + y) * (TH / 2) + v.oy; }

    // Which stones lie here; most of the cracked ones give way to whole ones.
    function stoneAt(x, y) {
      const n = Math.floor(hash(x, y, level.seed | 0) * FLOORS);
      return (n === 5 || n === 9 || n === 14) && hash(x, y, 31) < 0.6 ? (n + 3) % FLOORS : n;
    }
    // The whole floor, then its light.
    function ground() {
      const W = level.w;
      each(function (x, y) {
        const k = level.kind[y][x];
        if (k === KIND.dirt || k === KIND.wall || k === KIND.building) return;
        const X = sx(x, y);
        const Y = sy(x, y);
        put(floorSprite(moodAt(x, y), stoneAt(x, y)), X, Y);
        const l = plan.floor[y * W + x];
        if (l) put(litter(l[0], l[1]), X, Y);
      });
      const inView = function (r) {
        const s = r.x + r.y;
        const d = r.x - r.y;
        return s <= v.s1 && s + r.w + r.h >= v.s0 && d - r.h <= v.d1 && d + r.w >= v.d0;
      };
      plan.rugs.forEach(function (r) {
        // Whole or not at all: an unexplored part lies in the dark anyway.
        if (inView(r)) put(rug(r.w, r.h), sx(r.x, r.y), sy(r.x, r.y));
      });
      const b = level.bossRoom;
      const sealOn = b && b.x0 != null && v.explored[b.y] && v.explored[b.y][b.x];
      const mark = level.dlvl === 3 ? rosette : seal;
      if (sealOn) put(mark(0), sx(b.x + 0.5, b.y + 0.5), sy(b.x + 0.5, b.y + 0.5));
      each(function (x, y) {
        const k = level.kind[y][x];
        if (k === KIND.dirt || k === KIND.wall || k === KIND.building) return;
        const n = solid(x, y - 1);
        const w = solid(x - 1, y);
        const X = sx(x, y);
        const Y = sy(x, y);
        if (n) put(contact(0), X, Y);
        if (w) put(contact(1), X, Y);
        if (!n && !w && solid(x - 1, y - 1)) put(contact(2), X, Y);
      });
      layLight();
      // Light that lies on the floor by itself.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      each(function (x, y) {
        if (level.kind[y][x] !== KIND.wall) return;
        for (let side = 0; side < 2; side += 1) {
          if (plan.face[y * W + x + "_" + side] !== "window") continue;
          const fx = x + (side ? 1 : 0);
          const fy = y + (side ? 0 : 1);
          ctx.globalAlpha = known[fy * W + fx] * (0.3 + 0.35 * vis[fy * W + fx]);
          put(moon(side), sx(fx, fy), sy(fx, fy));
        }
      });
      if (sealOn) {
        ctx.globalAlpha = known[b.y * W + b.x] * (v.still ? 0.4 : 0.38 + 0.12 * Math.sin(v.t * 1.3));
        put(mark(1), sx(b.x + 0.5, b.y + 0.5), sy(b.x + 0.5, b.y + 0.5));
      }
      ctx.restore();
      (v.dust || []).forEach(function (d) { dustTile(d.x, d.y, 1 - d.left / d.all); });
    }

    // A face's light at both its ends, from the floor in front of it.
    function faceLight(x, y, side) {
      const fx = x + (side ? 1 : 0);
      const fy = y + (side ? 0 : 1);
      const own = Math.max(brightAt(fx, fy), 0.05);
      const nb = function (d) {
        const nx = fx + (side ? 0 : d);
        const ny = fy + (side ? d : 0);
        const k = kindAt(nx, ny);
        return k === undefined || k === KIND.dirt || k === KIND.wall ? own : (own + brightAt(nx, ny)) / 2;
      };
      // Left end first (on the lower right face that is the nearer end).
      return side ? [nb(1), nb(-1)] : [nb(-1), nb(1)];
    }
    function wall(x, y, h) {
      const X = sx(x, y);
      const Y = sy(x, y);
      const W = level.w;
      const n = Math.floor(hash(x, y, (level.seed | 0) + 5) * WALLS);
      const own = brightAt(x, y);
      let mood = moodAt(x, y);
      for (let side = 0; side < 2; side += 1) {
        const fx = x + (side ? 1 : 0);
        const fy = y + (side ? 0 : 1);
        if (wallLike(fx, fy)) continue;
        const M = kindAt(fx, fy) === KIND.dirt || kindAt(fx, fy) === undefined ? mood : moodAt(fx, fy);
        put(face(M, side, n, h), X, Y);
        const what = plan.face[y * W + x + "_" + side];
        if (what) put(deco(what, side, M), X, Y - (h - WALL_H) * 0.5);
        let l = kindAt(fx, fy) === KIND.dirt ? [own * 0.55, own * 0.55] : faceLight(x, y, side);
        if (what === "torch") l = [Math.max(l[0], 0.8 * shown(x, y, side)), Math.max(l[1], 0.8 * shown(x, y, side))];
        for (let e = 0; e < 2; e += 1) {
          const k = 1 - Math.min(1, l[e] * 1.12);
          if (k < 0.02) continue;
          ctx.globalAlpha = k;
          put(fade(side, e, h), X, Y);
        }
        ctx.globalAlpha = 1;
      }
      const t = wallTop(mood, n);
      put(t, X, Y - h);
      const kTop = Math.min(1, own * 0.9 + 0.04);
      dim("dim" + "top", t, X, Y - h, kTop);
      if (own > 0.08) {
        ctx.globalAlpha = Math.min(1, own * 1.15);
        if (!wallLike(x, y + 1)) put(lip(mood, 0), X, Y - h);
        if (!wallLike(x + 1, y)) put(lip(mood, 1), X, Y - h);
        ctx.globalAlpha = 1;
      }
    }
    // How well a lamp on this face may show: only once the floor in front of it is discovered.
    function shown(x, y, side) { return known[(y + 1 - side) * level.w + x + side]; }
    function piece(key, s, x, y, k) {
      put(s, sx(x, y), sy(x, y));
      dim("dim" + key, s, sx(x, y), sy(x, y), k);
    }
    function acrossOf(x, y) {
      // The wall this doorway stands in runs to the lower right (0) or lower left (1).
      return wallLike(x - 1, y) && wallLike(x + 1, y) ? 0 : 1;
    }
    // Everything on a tile but its floor.
    function tile(x, y, k, h) {
      const W = level.w;
      const mood = moodAt(x, y);
      const b = Math.max(0.1, Math.min(1, brightAt(x, y) * 1.15));
      if (k === KIND.wall || k === KIND.building) wall(x, y, h);
      else if (k === KIND.pillar) piece("pil" + mood, pillar(mood), x, y, b);
      else if (k === KIND.door || k === KIND.grate) {
        const d = k === KIND.door ? host.doorAt(x, y) : null;
        const what = k === KIND.grate ? "bars" : d && d.open ? "open" : "shut";
        const side = acrossOf(x, y);
        piece("gate" + mood + side + what, gate(mood, side, what), x, y, b);
      } else if (k === KIND.stairsUp) piece("up" + mood, stairsUp(mood), x, y, Math.max(b, 0.45));
      else if (k === KIND.stairsDown) {
        piece("down" + mood, stairsDown(mood), x, y, Math.max(b, 0.45));
        if (v.shut) piece("lid", lid(), x, y, Math.max(b, 0.45));
      }
      else if (plan.candles[y * W + x]) {
        const X = sx(x, y);
        const Y = sy(x, y) + 9;
        put(candles(x % 3), X, Y);
        dim("dimcan" + (x % 3), candles(x % 3), X, Y, Math.max(b, 0.5));
        const a = known[y * W + x];
        CANDLES.forEach(function (c, i) {
          const f = flame("amber", frameOf(x * 7 + y * 3 + i * 2));
          ctx.globalAlpha = a;
          ctx.drawImage(f.c, X + c[0] - 2.4, Y + c[1] - c[2] - 5.4, 4.8, 6.8);
        });
        ctx.globalAlpha = 1;
      }
    }
    function frameOf(n) { return v.still ? n % 8 : Math.floor(v.t * 9 + n) % 8; }

    // Flames, their glow, and what drifts in the air: over the walls, under every word.
    function air() {
      const W = level.w;
      const flames = [];
      each(function (x, y) {
        const i = y * W + x;
        if (level.kind[y][x] === KIND.wall) {
          for (let side = 0; side < 2; side += 1) {
            if (plan.face[i + "_" + side] !== "torch") continue;
            flames.push([sx(x, y) + (side ? 16.5 : -16.5), sy(x, y) + 4.5, (y + 1 - side) * W + x + side, MOODS[moodAt(x + side, y + 1 - side)], x * 3 + y]);
          }
        }
      });
      flames.forEach(function (f) {
        if (f[3].flame === "glass") return; // a lantern: only its glow
        const s = flame(f[3].flame, frameOf(f[4]));
        ctx.globalAlpha = known[f[2]];
        put(s, f[0], f[1]);
      });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      flames.forEach(function (f) {
        const a = known[f[2]] * (0.5 + (v.still ? 0 : 0.05 * Math.sin(v.t * 6 + f[4])));
        glow(f[3].torch.join(","), f[0], f[1] - 4, 40, a);
        if (!v.quality || f[3].flame === "glass") return;
        glow(f[3].torch.join(","), f[0], f[1] - 5, 11, a * 1.1);
        if (v.still) return;
        // Sparks going up.
        for (let n = 0; n < 3; n += 1) {
          const life = (v.t * (0.32 + hash(f[4], n) * 0.2) + hash(n, f[4], 3)) % 1;
          const sxp = f[0] + Math.sin(life * 7 + n * 2 + f[4]) * 3.4 * life;
          glow(f[3].torch.join(","), sxp, f[1] - 9 - life * 26, 1.3, known[f[2]] * (1 - life) * 0.95);
        }
      });
      each(function (x, y) {
        const lying = plan.floor[y * W + x];
        if (lying && lying[0] === "shrooms") {
          glow("120,240,214", sx(x, y), sy(x, y) + 11, 20, known[y * W + x] * (0.34 + (v.still ? 0 : 0.07 * Math.sin(v.t * 1.4 + x * 2 + y))));
        }
        if (plan.candles[y * W + x]) glow("255,178,96", sx(x, y), sy(x, y) + 3, 19, 0.34 * known[y * W + x]);
        const k = level.kind[y][x];
        if (k === KIND.stairsUp) glow("255,226,168", sx(x, y) + 13, sy(x, y) - 16, 36, 0.36 * known[y * W + x]);
        else if (k === KIND.stairsDown) glow("255,92,48", sx(x, y), sy(x, y) + 11, 38, 0.36 * known[y * W + x], 0.6);
      });
      if (v.quality > 1 && !v.still) {
        // Dust (embers in the boss's chamber) in the hero's light, drifting with the room.
        const M = MOODS[moodAt(Math.round(v.hx), Math.round(v.hy))];
        const up = M === MOODS.boss ? 13 : -2.2;
        const RW = 330;
        const RH = 210;
        for (let n = 0; n < 34; n += 1) {
          const wx = hash(n, 1) * RW + v.t * (2 + hash(n, 2) * 3) + Math.sin(v.t * 0.6 + n) * 5;
          const wy = hash(n, 3) * RH - v.t * (up + hash(n, 4) * 2) + Math.cos(v.t * 0.5 + n * 2) * 4;
          const hx = sx(v.hx, v.hy);
          const hy = sy(v.hx, v.hy) + 8;
          const x = ((wx + v.ox - hx) % RW + RW * 1.5) % RW - RW / 2;
          const y = ((wy + v.oy - hy) % RH + RH * 1.5) % RH - RH / 2;
          const near = 1 - Math.sqrt(x * x / (RW * RW / 4) + y * y / (RH * RH / 4));
          if (near <= 0) continue;
          glow(M.speck, hx + x, hy + y, 0.9 + hash(n, 5) * 0.9, near * (0.35 + 0.35 * Math.sin(v.t * 0.9 + n * 1.7)));
        }
      }
      ctx.restore();
    }

    // A soft shadow under something at a tile, falling away from the hero's lamp.
    function shadow(x, y, size, a) {
      const s = sprite("shadow", 64, 64, 32, 32, function (g) {
        const gr = g.createRadialGradient(0, 0, 4, 0, 0, 32);
        gr.addColorStop(0, "rgba(4,2,8,0.85)");
        gr.addColorStop(0.5, "rgba(4,2,8,0.42)");
        gr.addColorStop(1, "rgba(4,2,8,0)");
        g.fillStyle = gr;
        g.fillRect(-32, -32, 64, 64);
      }, 0.3);
      // Worked out on the floor's own plane, then flattened like the floor.
      const dx = (x - y) - (v.hx - v.hy);
      const dy = (x + y) - (v.hx + v.hy);
      const d = Math.sqrt(dx * dx + dy * dy);
      const reach = Math.min(1, d) * 8 * size;
      ctx.save();
      ctx.translate(sx(x, y), sy(x, y) + 17);
      ctx.scale(1, 0.5);
      if (d > 0.01) ctx.rotate(Math.atan2(dy, dx));
      ctx.globalAlpha = a == null ? 0.6 : a;
      ctx.drawImage(s.c, -10 * size, -10 * size, 20 * size + reach * 2, 20 * size);
      ctx.restore();
    }

    return {
      begin: begin, each: each, ground: ground, tile: tile, air: air, townGround: townGround, townAir: townAir, town: village, title: title, shadow: shadow, glow: glow,
      brightAt: brightAt,
      sprites: function () { return Object.keys(cache).length; }
    };
  }

  window.LANGUAGE_HELL_SCENE = { create: create };
})();
