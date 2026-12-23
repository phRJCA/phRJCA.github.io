/* Language Hell memory garden (Japanese course): everything learned grows here, under the moon.
   It shows what the kana school saves and keeps nothing of its own:
     hero.kana.p   kana and kanji words { b: box, d: due, k: learned, s: seen }
     hero.kana.w   practice words: times answered right
   A kana is a lantern plant (hoozuki) in its row's bed, a word a flower with its picture inside or a
   paper strip with the word, a kanji word a lotus that carries a floating lantern. How well a thing is
   known is how far it has grown. What is due for review droops and a firefly waits on it.
   Watering asks for up to ten of them, and a few young words with them: see it and say it, hear it
   and find it, see its picture and find its word. Every answer counts through the school's own
   score() and scoreWord(). Who looks in (cat, heron, frog, raccoon dog, Mimo) follows from the day.
   Checked by tools/language-hell-garden-check.mjs.

   The picture: the world is as wide as the window and as long as the garden needs, painted once in
   strips (ground below, plants above) that the browser scrolls. Nothing is drawn per frame: fireflies,
   glints and lamps are small elements moved by CSS, which stop when the garden is hidden.
   Loaded late (language-hell-late.js, part "garden"); opened by language-hell-progress.js. */
(function () {
  "use strict";

  const SELF = typeof document !== "undefined" && document.currentScript ? document.currentScript.src || "" : "";
  const CALM_KEY = "rjca-language-hell-calm";
  const ROUND = 10;

  const TEXT = {
    en: { title: "Garden", close: "Close", water: "Water", plant: "Plant", numbers: "Numbers", goal: "Today's goal: {n} of {m}", hear: "Listen", next: "Go on", sound: "Which sound?", read: "How is it read?", done: "Watered!", right: "Right", answer: "It is {a}", st: ["seed", "sprout", "bud", "bloom", "glowing"], thirsty: "thirsty", row: "Bed {u}", words: "Flowers", kanji: "Pond", of: "{i} of {m}", which: "Which one do you hear?", pic: "Which word?", guest: { cat: "a cat, asleep on the warm lantern", heron: "a heron", frog: "a frog under a leaf, in the rain", tanuki: "a raccoon dog, drumming on its belly", mimo: "Mimo, here for tea" } },
    jp: { title: "庭", close: "閉じる", water: "水やり", plant: "たねまき", numbers: "きろく", goal: "今日の目標 {n}/{m}", hear: "聞く", next: "つぎへ", sound: "どの音？", read: "どう読む？", done: "水やり、できた！", right: "正解", answer: "こたえは {a}", st: ["たね", "め", "つぼみ", "花", "ひかる花"], thirsty: "水がほしい", row: "{u}の花だん", words: "花畑", kanji: "池", of: "{m}のうち{i}", which: "聞こえたのは？", pic: "どのことば？", guest: { cat: "とうろうの上で、ねむるねこ", heron: "サギ", frog: "雨の中、葉っぱのかさのカエル", tanuki: "はらつづみをうつタヌキ", mimo: "お茶に来たミモ" } },
    kr: { title: "정원", close: "닫기", water: "물 주기", plant: "심기", numbers: "기록", goal: "오늘의 목표 {n}/{m}", hear: "듣기", next: "계속", sound: "어떤 소리?", read: "어떻게 읽어요?", done: "물 주기 끝!", right: "정답", answer: "정답은 {a}", st: ["씨앗", "새싹", "꽃봉오리", "꽃", "빛나는 꽃"], thirsty: "목말라요", row: "{u} 꽃밭", words: "꽃밭", kanji: "연못", of: "{m} 중 {i}", which: "어느 것이 들려요?", pic: "어떤 단어?", guest: { cat: "따뜻한 등롱 위에서 자는 고양이", heron: "왜가리", frog: "비 오는 날, 잎사귀 우산을 쓴 개구리", tanuki: "배를 두드리는 너구리", mimo: "차 마시러 온 미모" } }
  };

  // ==== what grows here (no page needed: tools/language-hell-garden-check.mjs) =====================
  // 0 seed, 1 sprout, 2 bud, 3 bloom, 4 glowing. From a review card: seen, once right, learned (or
  // missed since), then the hour and the days between reviews...
  function stageOf(s) {
    if (!s || typeof s !== "object") return 0;
    const b = s.b | 0;
    if (!s.k) return b >= 1 ? 1 : 0;
    return b >= 4 ? 4 : b === 3 ? 3 : 2;
  }
  // ...and from a practice word's count of right answers.
  function stageOfWord(n) { return Math.max(0, Math.min(4, n | 0)); }

  // The garden as a list of plots in the order they grew: { kind: "kana" | "words" | "kanji" | "empty",
  // id, items: [{ u, kind, stage, due, row }] }. Reads the save, writes nothing.
  function model(K, hero, now) {
    const kana = (hero && hero.kana) || {};
    const p = (kana.p && typeof kana.p === "object" && kana.p) || {};
    const w = (kana.w && typeof kana.w === "object" && kana.w) || {};
    const card = function (u, kind, row) {
      const s = p[u];
      return { u: u, kind: kind, row: row, stage: stageOf(s), due: !!(s && s.k && (s.d || 0) <= now) };
    };
    const met = function (u) { const s = p[u]; return !!(s && typeof s === "object" && (s.s || s.k)); };
    // The row being learned stands in its bed as seeds; the next one is a bed still empty.
    let front = -1;
    K.ROWS.forEach(function (r, i) { if (front < 0 && r.group !== "extra" && !r.units.every(function (u) { return p[u] && p[u].k; })) front = i; });
    const kanji = K.kanjiSets().map(function (set, i) {
      return { kind: "kanji", id: "j" + i, items: set.filter(met).map(function (u) { return card(u, "kanji", i); }) };
    }).filter(function (x) { return x.items.length; });
    const byRow = {};
    K.WORDS.forEach(function (x) {
      if (!Object.prototype.hasOwnProperty.call(w, x[0])) return;
      const r = K.wordRow(x[0]);
      (byRow[r] = byRow[r] || []).push({ u: x[0], kind: "word", row: r, stage: stageOfWord(w[x[0]]), due: false });
    });
    const out = [];
    let beds = 0;
    K.ROWS.forEach(function (r, i) {
      if (i === front || r.units.some(met)) {
        out.push({ kind: "kana", id: "r" + i, script: r.script, row: i, items: r.units.filter(function (u) { return i === front || met(u); }).map(function (u) { return card(u, "kana", i); }) });
        beds += 1;
      }
      const list = byRow[i] || [];
      const parts = Math.ceil(list.length / 6);
      for (let k = 0; k < parts; k += 1) {
        out.push({ kind: "words", id: "w" + i + "-" + k, row: i, items: list.slice(Math.round(k * list.length / parts), Math.round((k + 1) * list.length / parts)) });
      }
      // A pond now and then, not all of them at the end.
      if (kanji.length && beds >= 2 && beds % 3 === 2 && (i === front || r.units.some(met))) out.push(kanji.shift());
    });
    kanji.forEach(function (x) { out.push(x); });
    const next = front < 0 ? -1 : K.ROWS.findIndex(function (r, i) { return i > front && r.group !== "extra" && !r.units.some(met); });
    if (next >= 0) {
      const at = out.findIndex(function (x) { return x.id === "r" + front; });
      out.splice(at + 1, 0, { kind: "empty", id: "e" + next, row: next, label: K.ROWS[next].units[0], items: [] });
    }
    return out;
  }

  // Where everything stands in a world W wide: { W, H, U, HZ, beds: [{ plot, x, y, w, h, cols, slots }],
  // stream: [{ x, y }], sh, free: [{ x, y, w, h }] }. The stream winds from the far pond to the near
  // edge; each band has it on another side, with beds on both banks.
  function rng(seed) {
    let s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const CELL = { kana: [35, 52, 9, 16], words: [44, 54, 6, 12], kanji: [47, 44, 16, 24], empty: [35, 52, 9, 16] }; // across, down, side, foot
  function sizes(plot, U, last) {
    const n = plot.kind === "empty" ? 5 : plot.items.length;
    const c = CELL[plot.kind];
    const want = plot.kind === "kanji" ? (last ? [4, 3, 2, 1] : [4, 3, 2]) : plot.kind === "words" ? [n > 4 ? 3 : 4, 3, 2, 1] : last ? [5, 3, 2, 1] : [5, 3];
    const seen = {};
    return want.map(function (k) { return Math.min(k, n); }).filter(function (k) { return k > 0 && !seen[k] && (seen[k] = true); }).map(function (cols) {
      const rows = Math.ceil(n / cols);
      return { cols: cols, rows: rows, w: (cols * c[0] + 2 * c[2]) * U, h: (rows * c[1] + c[3]) * U };
    });
  }
  function layout(plots, W, minH) {
    const phone = W < 640;
    const U = phone ? Math.min(1.08, W / 360) : Math.min(1.16, 0.98 + W / 11000);
    const HZ = Math.round(phone ? 214 : Math.max(210, Math.min(290, minH * 0.36)));
    const sh = (phone ? 17 : 27) * U;
    const side = sh + (phone ? 12 : 40) * U;
    const m = phone ? 6 : 26;
    const gap = (phone ? 42 : 52) * U;
    const maxH = (phone ? 252 : 300) * U;
    const wide = Math.min(W - 2 * m, (5 * CELL.kana[0] + 2 * CELL.kana[2]) * U + 6);
    const rand = rng(77);
    const beds = [];
    const free = [];
    const bands = [];
    const queue = plots.slice();
    let y = HZ + (phone ? 56 : 74) * U;
    let k = 0;
    while (queue.length || y < minH - 60) {
      const cx = phone ? (k % 2 ? W - m - wide - side : m + wide + side) : W * [0.6, 0.41, 0.57, 0.44][k % 4];
      const rects = [{ x: m, w: cx - side - m }, { x: cx + side, w: W - m - cx - side }].sort(function (a, b) { return b.w - a.w; });
      let used = 0;
      let put = 0; // a band takes at least one plot, however narrow the window
      rects.forEach(function (R, ri) {
        // Fill this bank from the top: the next plot goes where it can stand highest (sky: the height
        // already used, in columns 3 px wide), looking a little ahead for one that fits.
        const px = 3, gx = (phone ? 3 : 14) * U, gy = (phone ? 3 : 12) * U;
        const sky = new Array(Math.max(1, Math.floor(R.w / px))).fill(0);
        const mine = [];
        for (let look = 0; look < Math.min(queue.length, 9);) {
          const p = queue[look];
          let best = null;
          sizes(p, U).some(function (s) {
            const n = Math.ceil(s.w / px);
            for (let i = 0; i + n <= sky.length; i += 1) {
              const top = Math.max.apply(null, sky.slice(i, i + n));
              if (top + s.h <= maxH && (!best || top < best.top)) best = { s: s, i: i, n: n, top: top };
            }
            return !!best;
          });
          if (!best && !put && ri === 0) best = { s: sizes(p, U, true).slice(-1)[0], i: 0, n: sky.length, top: 0 };
          if (!best) { look += 1; continue; }
          put += 1;
          queue.splice(look, 1);
          mine.push({ p: p, s: best.s, x: best.i * px, y: best.top });
          const more = Math.ceil(gx / px);
          for (let i = best.i; i < Math.min(sky.length, best.i + best.n + more); i += 1) sky[i] = best.top + best.s.h + gy;
        }
        const right = mine.reduce(function (v, o) { return Math.max(v, o.x + o.s.w); }, 0);
        const lean = (R.w - right) * (phone ? 0.5 : 0.3 + 0.4 * rand());
        mine.forEach(function (o) {
          const bx = R.x + lean + o.x, by = y + o.y + (phone ? 0 : 8 * U * rand());
          beds.push({ plot: o.p, x: bx, y: by, w: o.s.w, h: o.s.h, cols: o.s.cols, slots: slots(o.p, o.s, bx, by, U, rand) });
        });
        const top = mine.length ? Math.max.apply(null, sky) : 0;
        if (mine.length && lean > 46 * U) free.push({ x: R.x, y: y, w: lean, h: top });
        if (mine.length && R.w - right - lean > 46 * U) free.push({ x: R.x + right + lean, y: y, w: R.w - right - lean, h: top });
        used = Math.max(used, top);
        R.top = top;
      });
      const h = Math.max(used, (phone ? 116 : 150) * U);
      rects.forEach(function (R) { if (h - R.top > 44 * U && R.w > 40 * U) free.push({ x: R.x, y: y + R.top, w: R.w, h: h - R.top }); });
      bands.push({ x: cx, y0: y, y1: y + h });
      y += h + gap;
      k += 1;
    }
    const H = Math.max(minH, Math.round(y + (phone ? 40 : 30) * U + (plots.length > 3 ? 70 : 0))); // the last beds clear the button
    // The stream's middle line, evenly spaced: straight along a band, swinging across between two.
    const mx = moonX(W);
    const pts = [[mx + (phone ? 6 : 20), HZ + 16 * U]];
    bands.forEach(function (b, i) {
      const h = b.y1 - b.y0, s = i % 2 ? 1 : -1;
      pts.push([b.x + s * 3 * U, b.y0 + h * 0.12], [b.x - s * 4 * U, b.y0 + h * 0.5], [b.x + s * 3 * U, b.y1 - h * 0.12]);
    });
    pts.push([W * (bands.length % 2 ? 0.34 : 0.66), H + 60]);
    return { W: W, H: H, U: U, HZ: HZ, phone: phone, beds: beds, free: free, bands: bands, stream: smooth(pts, 7), sh: sh, side: side };
  }
  function moonX(W) { return W < 640 ? W * 0.66 : W * 0.64; }
  function slots(plot, s, x, y, U, rand) {
    const c = CELL[plot.kind];
    return plot.items.map(function (it, i) {
      const r = Math.floor(i / s.cols);
      const inRow = Math.min(s.cols, plot.items.length - r * s.cols);
      const q = i % s.cols;
      const px = x + s.w / 2 + (q - (inRow - 1) / 2) * c[0] * U;
      const wob = plot.kind === "kana" ? 2.5 : plot.kind === "words" ? 5 : 6;
      return { it: it, x: px + (rand() - 0.5) * (plot.kind === "kana" ? 2 : 4) * U, y: y + (r + 1) * c[1] * U + (rand() - 0.5) * wob * U + (plot.kind === "words" && q % 2 ? 4 * U : 0) };
    });
  }
  // Catmull-Rom through the points, sampled every `step` px.
  function smooth(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i += 1) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      const n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
      for (let j = 0; j < n; j += 1) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        const f = function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); };
        out.push({ x: f(0), y: f(1) });
      }
    }
    const e = p[p.length - 1];
    out.push({ x: e[0], y: e[1] });
    return out;
  }

  // What a round waters: [{ u, kind }], at most ROUND. What is due comes first, the longest waiting
  // ahead, and a few words still young beside it (words have no due date in the school: the least
  // practised). With nothing due, words alone.
  function roundOf(K, hero, now) {
    const k = (hero && hero.kana) || {}, p = k.p || {}, w = k.w || {}, wm = k.wm || {};
    const kana = {};
    K.ALL.forEach(function (u) { kana[u] = true; });
    const due = K.dueList().sort(function (a, b) { return (p[a].d || 0) - (p[b].d || 0); }).map(function (u) { return { u: u, kind: kana[u] ? "kana" : "kanji" }; });
    const young = K.WORDS.map(function (x) { return x[0]; }).filter(function (u) { return Object.prototype.hasOwnProperty.call(w, u) && stageOfWord(w[u]) < 4; })
      .sort(function (a, b) { return (w[a] | 0) - (w[b] | 0) || (wm[b] | 0) - (wm[a] | 0); }).map(function (u) { return { u: u, kind: "word" }; });
    if (!due.length) return young.slice(0, ROUND);
    const out = due.slice(0, ROUND - Math.min(2, young.length));
    young.slice(0, Math.min(3, ROUND - out.length)).forEach(function (x, i) { out.splice(Math.min(out.length, 2 + i * 3), 0, x); });
    return out;
  }
  // The ways to ask for a thing: "sound" (see it, say it), "hear" (hear it, find the plant), "picture"
  // (see what it means, find the word). can: { muted, clip(u, kind), pic(u, kind) }.
  function waysOf(q, can) {
    const pic = can.pic(q.u, q.kind), out = [];
    if (!(q.kind === "word" && pic)) out.push("sound");
    if (pic) out.push("picture");
    if (!can.muted && can.clip(q.u, q.kind)) out.push("hear");
    return out;
  }
  // Another way than the question before, when there is one.
  function wayOf(q, can, last, rand) {
    const all = waysOf(q, can), other = all.filter(function (x) { return x !== last; });
    return shuffle(other.length ? other : all, rand)[0];
  }
  // Three other plants beside the right one (hear, picture): what the player has met first, never one
  // that sounds or means the same.
  function plantChoices(K, hero, q, rand) {
    const k = (hero && hero.kana) || {}, p = k.p || {}, w = k.w || {}, u = q.u;
    const plain = function (e) { return String(e || "").replace(/\(.*?\)/g, "").trim().toLowerCase(); };
    let pools, says, means = function () { return ""; };
    if (q.kind === "kana") {
      const row = K.ROWS.filter(function (r) { return r.units.indexOf(u) >= 0; })[0];
      const like = [].concat.apply([], (K.LOOKALIKE || []).filter(function (x) { return x.indexOf(u) >= 0; }).map(function (x) { return x.split(""); }));
      const near = [].concat.apply([], K.ROWS.filter(function (r) { return r.script === row.script && r.group === row.group; }).map(function (r) { return r.units; }));
      const met = function (x) { return p[x] && p[x].s; };
      pools = [shuffle(like, rand).filter(met).slice(0, 2), shuffle(row.units, rand).filter(met), shuffle(near, rand).filter(met), shuffle(row.units, rand), shuffle(near, rand)];
      says = function (x) { return K.romajiOf(x) ? K.accepts(x) : []; };
    } else if (q.kind === "kanji") {
      const list = K.kanjiList(), by = {};
      list.forEach(function (e) { by[e[0]] = e; });
      const all = list.map(function (e) { return e[0]; });
      const set = K.kanjiSets().filter(function (x) { return x.indexOf(u) >= 0; })[0] || [];
      pools = [shuffle(set, rand).filter(function (x) { return p[x]; }), shuffle(all, rand).filter(function (x) { return p[x]; }), shuffle(set, rand), shuffle(all, rand)];
      says = function (x) { return by[x][4].concat(K.KANJI_OTHER[x] || []); };
      means = function (x) { return plain(by[x][2]); };
    } else {
      const by = {};
      K.WORDS.forEach(function (e) { by[e[0]] = e; });
      const all = K.WORDS.map(function (e) { return e[0]; });
      const size = function (list) { return list.sort(function (a, b) { return Math.abs(a.length - u.length) - Math.abs(b.length - u.length); }); };
      const known = shuffle(all, rand).filter(function (x) { return Object.prototype.hasOwnProperty.call(w, x); });
      pools = [size(known).slice(0, 8), known, size(shuffle(all, rand))];
      says = function (x) { return [K.wordRomaji(x)]; };
      means = function (x) { return plain(by[x][1]); };
    }
    const out = [u];
    pools.forEach(function (pool) {
      shuffle(pool, rand).forEach(function (x) {
        if (out.length < 4 && !out.some(function (o) { return o === x || says(o).some(function (r) { return says(x).indexOf(r) >= 0; }) || (means(o) && means(o) === means(x)); })) out.push(x);
      });
    });
    return shuffle(out, rand);
  }
  // A word's sound beside three others of about its length.
  function wordChoices(K, hero, u, rand) {
    return plantChoices(K, hero, { u: u, kind: "word" }, rand).map(function (x) { return K.wordRomaji(x); });
  }

  // Who looks in today. Nothing is saved: it follows from the day and the garden. Mimo comes for tea
  // once today's goal is met; the others take turns, each when the garden has something for them.
  function guestsOf(K, hero, now) {
    const k = (hero && hero.kana) || {}, p = k.p || {}, g = k.dg || {}, day = K.dayKey(now);
    const known = Object.keys(p).filter(function (u) { return p[u] && p[u].k; }).length;
    const alive = g.l === day || g.l === K.dayKey(now, 1);
    const pool = [];
    if (known >= 1) pool.push("frog");
    if (known >= 5) pool.push("cat");
    if (known >= 15) pool.push("heron");
    if (known >= 46 || (alive && (g.s | 0) >= 3)) pool.push("tanuki");
    const out = g.l === day ? ["mimo"] : [];
    if (pool.length) out.push(pool[hash(day) % pool.length]);
    return out;
  }
  // Three wrong sounds beside the right one: look-alikes first, then the row, then anything met.
  function soundChoices(K, u, rand) {
    const mine = K.accepts(u);
    const row = K.ROWS.filter(function (r) { return r.units.indexOf(u) >= 0; })[0];
    const same = K.ROWS.filter(function (r) { return r.script === row.script && r.group === row.group; });
    const like = [];
    (K.LOOKALIKE || []).forEach(function (set) { if (set.indexOf(u) >= 0) like.push.apply(like, shuffle(set.split(""), rand)); });
    const out = [K.romajiOf(u)];
    const add = function (list, max) {
      shuffle(list, rand).forEach(function (x) {
        const r = K.romajiOf(x);
        if (out.length < max && r && mine.indexOf(r) < 0 && out.indexOf(r) < 0) out.push(r);
      });
    };
    add(like, 3);
    add(row.units, 4);
    add([].concat.apply([], same.map(function (r) { return r.units; })), 4);
    return shuffle(out, rand);
  }
  function readChoices(K, u, rand) {
    const list = K.kanjiList();
    const me = list.filter(function (e) { return e[0] === u; })[0];
    const set = K.kanjiSets().filter(function (s) { return s.indexOf(u) >= 0; })[0] || [];
    const bad = me[4].concat(K.KANJI_OTHER[u] || []);
    const out = [me[1]];
    [set, list.map(function (e) { return e[0]; })].forEach(function (from) {
      shuffle(from, rand).forEach(function (x) {
        const e = list.filter(function (q) { return q[0] === x; })[0];
        if (out.length < 4 && e && bad.indexOf(e[1]) < 0 && out.indexOf(e[1]) < 0) out.push(e[1]);
      });
    });
    return shuffle(out, rand);
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor((rand || Math.random)() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  window.LANGUAGE_HELL_GARDEN = { stageOf: stageOf, stageOfWord: stageOfWord, model: model, layout: layout, roundOf: roundOf, waysOf: waysOf, wayOf: wayOf, plantChoices: plantChoices, wordChoices: wordChoices, soundChoices: soundChoices, readChoices: readChoices, guestsOf: guestsOf, TEXT: TEXT, ROUND: ROUND };
  if (typeof document === "undefined" || !document.createElement) return;


  // ==== the painter ================================================================================
  // Everything is drawn in units of U px; a plant stands at its slot, up is negative y.
  const TAU = Math.PI * 2;
  const JP = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif';
  // A row's lantern colours, [rim, body, light]: warm for hiragana, cool for katakana.
  const HUES = {
    hira: [["#b8412f", "#ef7a5a", "#ffd9a0"], ["#b5642a", "#f2a24e", "#ffe7ab"], ["#a83c5e", "#ea7f9d", "#ffd6cf"], ["#9a6a1e", "#e6b84c", "#fff0b8"], ["#a2432f", "#f08f6a", "#ffe0b0"]],
    kata: [["#4d4a9e", "#8d8ce6", "#dfdcff"], ["#2d6d92", "#64b2dc", "#d3f2ff"], ["#76439a", "#bb86dd", "#f3dcff"], ["#2a7f78", "#5cc2b2", "#d6fff0"], ["#3f5aa6", "#7f9ff0", "#dbe7ff"]]
  };
  const PETALS = [["#c65b86", "#f4a5c0"], ["#c9803c", "#f8cf8e"], ["#7c67b8", "#c3b0f0"], ["#b9524a", "#f3a090"], ["#4f8fb3", "#a8dcf2"], ["#c8a13a", "#f9e59a"]];

  // Soft round lights, drawn once and stretched.
  const blobs = {};
  function blob(ctx, x, y, rx, ry, color, a) {
    let b = blobs[color];
    if (!b) {
      b = blobs[color] = document.createElement("canvas");
      b.width = b.height = 128;
      const g = b.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      [[0, 1], [0.25, 0.72], [0.5, 0.34], [0.75, 0.1], [1, 0]].forEach(function (s) { r.addColorStop(s[0], "rgba(" + color + "," + s[1] + ")"); });
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }
    const was = ctx.globalAlpha;
    ctx.globalAlpha = was * a;
    ctx.drawImage(b, x - rx, y - ry, rx * 2, ry * 2);
    ctx.globalAlpha = was;
  }
  function oval(ctx, x, y, rx, ry, fill, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function lin(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (c, i) { if (Array.isArray(c)) g.addColorStop(c[0], c[1]); else g.addColorStop(i / (stops.length - 1), c); });
    return g;
  }
  function rad(ctx, x, y, r, stops) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); });
    return g;
  }
  function path(ctx, d, fill, stroke, w) {
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(p); }
  }
  // A leaf from (x, y), length l, angle a (0 up, + right), with a lit half.
  function leaf(ctx, x, y, l, a, w, dark, light) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-w, -l * 0.5, 0, -l);
    ctx.quadraticCurveTo(w, -l * 0.5, 0, 0);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w, -l * 0.5, 0, -l);
    ctx.quadraticCurveTo(w * 0.15, -l * 0.5, 0, 0);
    ctx.fillStyle = light;
    ctx.fill();
    ctx.restore();
  }
  function text(ctx, s, x, y, size, color, weight) {
    ctx.font = (weight || 700) + " " + size + "px " + JP;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(s, x, y + size * 0.04);
  }
  // Written downwards, as on a strip of paper; long vowels and small kana as print sets them.
  function down(ctx, s, x, y, h, w, color) {
    const ch = Array.from(s);
    const size = Math.min(w, h / ch.length);
    ch.forEach(function (c, i) {
      const cy = y + h / 2 + (i - (ch.length - 1) / 2) * size;
      if (c === "ー") {
        ctx.save();
        ctx.translate(x, cy);
        ctx.rotate(Math.PI / 2);
        ctx.scale(1, -1);
        text(ctx, c, 0, 0, size * 0.98, color);
        ctx.restore();
      } else if ("ぁぃぅぇぉっゃゅょァィゥェォッャュョ".indexOf(c) >= 0) text(ctx, c, x + size * 0.12, cy - size * 0.1, size * 0.96, color);
      else text(ctx, c, x, cy, size * 0.98, color);
    });
  }

  // --- plants ----------------------------------------------------------------------------------------
  // o: { u, kind, stage, droop 0..1, row, seed, pic (Image), shade 0..1 }. A drooping plant is the same
  // plant leaning over in duller colours, never a dead one.
  const LEAFD = "#1f5a41", LEAFL = "#4f9a63", STEM = "#3c7d52";
  function plant(ctx, o) {
    if (o.kind === "kanji") return lotus(ctx, o);
    const d = o.droop || 0;
    oval(ctx, 1, 0.5, 12, 3.6, "rgba(4,14,24,0.42)");
    if (o.stage === 4 && d < 1) blob(ctx, 0, 2, 30, 10, "255,186,96", 0.5 * (1 - d));
    if (o.stage <= 1) return seedling(ctx, o);
    if (o.kind === "word") return o.pic || o.hasPic ? flower(ctx, o) : strip(ctx, o);
    return lantern(ctx, o);
  }
  // Seed and sprout, with a small wooden tag that says who is coming.
  function seedling(ctx, o) {
    oval(ctx, -3, 0, 8.5, 4, "#4a3a2c");
    oval(ctx, -3.6, -1.4, 6.4, 2.6, "#6b533c");
    if (o.stage === 0) {
      oval(ctx, -3.4, -3, 2.5, 1.9, "#e9d3a0", -0.4);
      oval(ctx, -4, -3.6, 1, 0.6, "#fff6da", -0.4);
    } else {
      path(ctx, "M-3 -2Q-4 -8 -3 -13", null, STEM, 1.7);
      leaf(ctx, -3, -12, 10, -0.95, 5, LEAFD, "#6cb878");
      leaf(ctx, -3, -12, 10, 0.75, 5, LEAFL, "#92d692");
    }
    if (o.kind === "word") return;
    const wide = o.u.length > 1 ? 17 : 13;
    path(ctx, "M9.500 1V-9", null, "#6d4c33", 2);
    ctx.fillStyle = "#c99b66";
    round(ctx, 9.5 - wide / 2, -21, wide, 13, 2);
    ctx.fill();
    ctx.fillStyle = "#e4c08a";
    round(ctx, 9.5 - wide / 2, -21, wide, 11.6, 2);
    ctx.fill();
    text(ctx, o.u, 9.5, -15.1, o.u.length > 1 ? 7.6 : 10, "#432c1a", 800);
  }
  function round(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  // The lantern plant: a stem that bends over at the top, a paper fruit hanging from it.
  function lantern(ctx, o) {
    const d = o.droop || 0;
    const st = o.stage;
    const flip = o.seed % 2 ? -1 : 1;
    const hue = HUES[o.script === "kata" ? "kata" : "hira"][(o.row || 0) % 5];
    const top = st === 2 ? 39 : 47;
    const hx = flip * (3 + d * 8), stemX = -flip * 6;
    const crown = -top + d * 11;
    path(ctx, "M" + stemX + " 0C" + (stemX - flip * 3) + " " + crown * 0.5 + " " + (stemX - flip * 2) + " " + (crown + 3) + " " + (hx - flip * 3) + " " + crown + "Q" + (hx + flip * 1) + " " + (crown + 0.5) + " " + hx + " " + (crown + 5 + d * 3), null, mix(STEM, "#4b6b4c", d), 2);
    const ld = mix(LEAFD, "#2c4f40", d), ll = mix(LEAFL, "#567a58", d);
    leaf(ctx, stemX - flip * 1, -5, 14, -flip * (1.05 + d * 0.7), 6, ld, ll);
    leaf(ctx, stemX - flip * 1, -9, 13, flip * (0.95 + d * 0.8), 5.5, ld, ll);
    if (st >= 3) leaf(ctx, stemX - flip * 1.6, -20, 11, -flip * (0.8 + d * 0.9), 4.6, ld, ll);
    const w = st === 2 ? 9.2 : 13.4, h = st === 2 ? 11 : 13.4;
    const cy = crown + 5 + d * 3 + h + 1;
    if (st === 4 && d < 1) blob(ctx, hx, cy, 34, 34, "255,196,110", 0.62 * (1 - d));
    // The husk: six ribs drawn together at the top and the tip, like paper on bamboo.
    ctx.save();
    ctx.translate(hx, cy);
    ctx.rotate(d * flip * 0.16);
    const body = "M0 " + (-h) + "C" + w * 0.9 + " " + (-h * 0.95) + " " + w * 1.25 + " " + (-h * 0.05) + " " + w * 0.72 + " " + h * 0.62 + "Q" + w * 0.4 + " " + h * 0.95 + " 0 " + h * 1.12 + "Q" + (-w * 0.4) + " " + h * 0.95 + " " + (-w * 0.72) + " " + h * 0.62 + "C" + (-w * 1.25) + " " + (-h * 0.05) + " " + (-w * 0.9) + " " + (-h * 0.95) + " 0 " + (-h) + "Z";
    let fill;
    const tired = [mix(hue[2], "#d8ccd2", 0.55), mix(hue[1], "#c4b6c2", 0.5), mix(hue[1], "#8f8198", 0.5), mix(hue[0], "#5d5270", 0.55)];
    const well = st === 4 ? ["#fffbe0", hue[2], hue[1], hue[0]] : st === 3 ? [hue[2], hue[1], hue[1], hue[0]] : ["#d8e6b0", "#a9ca8a", "#7daa69", "#4c8253"];
    fill = rad(ctx, st === 4 ? 0 : -2, st === 4 ? 1 : -2, h * 1.33, well.map(function (c, i) { return mix(c, tired[i], d); }));
    path(ctx, body, fill);
    ctx.save();
    ctx.clip(new Path2D(body));
    const rib = st === 2 ? "rgba(40,80,50,0.35)" : st === 4 && !d ? "rgba(150,60,20,0.28)" : "rgba(50,20,30,0.24)";
    [0.98, 0.55].forEach(function (q) { path(ctx, "M0 " + (-h) + "C" + w * q * 1.1 + " " + (-h * 0.6) + " " + w * q * 1.1 + " " + h * 0.5 + " 0 " + h * 1.12 + "C" + (-w * q * 1.1) + " " + h * 0.5 + " " + (-w * q * 1.1) + " " + (-h * 0.6) + " 0 " + (-h), null, rib, 0.7); });
    if (!d && st === 3) oval(ctx, -w * 0.5, -h * 0.4, w * 0.22, h * 0.34, "rgba(255,255,255,0.28)", 0.5);
    ctx.restore();
    // A little green cap where it hangs.
    path(ctx, "M-4.600 " + (-h + 1.6) + "Q0 " + (-h - 3) + " 4.600 " + (-h + 1.6) + "Q2.500 " + (-h + 0.6) + " 0 " + (-h + 2.4) + "Q-2.500 " + (-h + 0.6) + " -4.600 " + (-h + 1.6) + "Z", mix("#3f8455", "#4b6b4c", d));
    const two = o.u.length > 1;
    const size = st === 2 ? (two ? 8 : 12) : (two ? 10.6 : 16);
    const ink = st === 2 ? (d ? "#26342a" : "#17351f") : st === 4 && !d ? "#5b1c10" : d ? "#2b2636" : "#40131a";
    if (st === 3 && !d) { ctx.globalAlpha = 0.5; blob(ctx, 0, 1, 11, 11, "255,246,220", 0.9); ctx.globalAlpha = 1; }
    text(ctx, o.u, 0, 1, size, ink, 800);
    ctx.restore();
  }
  // A flower whose heart is the word's own picture.
  function flower(ctx, o) {
    const d = o.droop || 0, st = o.stage;
    const col = PETALS[o.seed % PETALS.length];
    const lean = ((o.seed % 5) - 2) * 1.1;
    const cy = st === 2 ? -27 : -31;
    path(ctx, "M0 0Q" + (-lean) + " " + cy * 0.4 + " " + lean + " " + (cy + 8), null, STEM, 2.4);
    leaf(ctx, 0, -2, 17, -1.1, 7, LEAFD, LEAFL);
    leaf(ctx, 0, -3, 16, 1.05, 7, LEAFD, LEAFL);
    if (st === 2) {
      // Still closed: petals folded over a glimpse of colour.
      ctx.save();
      ctx.translate(lean, cy);
      path(ctx, "M0 -12C9 -7 10 3 0 11C-10 3 -9 -7 0 -12Z", lin(ctx, 0, -12, 0, 11, [col[1], col[0]]));
      path(ctx, "M0 -12C4 -6 4 3 0 11C-10 3 -9 -7 0 -12Z", "rgba(255,255,255,0.18)");
      path(ctx, "M-7.500 4Q-5 12 0 13Q5 12 7.500 4Q4 8 0 6Q-4 8 -7.500 4Z", "#3f8455");
      ctx.restore();
      return;
    }
    if (st === 4) blob(ctx, lean, cy, 38, 38, "255,214,170", 0.5);
    ctx.save();
    ctx.translate(lean, cy);
    ctx.rotate(((o.seed % 7) - 3) * 0.06);
    for (let ring = 0; ring < 2; ring += 1) {
      for (let i = 0; i < 8; i += 1) {
        ctx.save();
        ctx.rotate((i + ring * 0.5) * TAU / 8);
        path(ctx, "M-3.500 -9C-8.500 -14 -6 -20 0 -20.500C6 -20 8.500 -14 3.500 -9Z", ring ? lin(ctx, 0, -21, 0, -8, [col[1], st === 4 ? "#fff3dc" : col[1]]) : col[0]);
        ctx.restore();
      }
    }
    oval(ctx, 0, 0.6, 14.2, 14.2, "rgba(60,20,40,0.3)");
    oval(ctx, 0, 0, 13.8, 13.8, st === 4 ? "#fff8e2" : "#f3ead4");
    ctx.restore();
    if (o.pic) ctx.drawImage(o.pic, lean - 11.5, cy - 11.5, 23, 23);
  }
  // A word no drawing can show: written on a strip of paper on a young bamboo, as for Tanabata.
  function strip(ctx, o) {
    const st = o.stage, flip = o.seed % 2 ? -1 : 1;
    const col = PETALS[(o.seed + 2) % PETALS.length];
    const n = Array.from(o.u).length;
    if (st === 4) blob(ctx, flip * 3, -25, 34, 38, "255,220,160", 0.5);
    path(ctx, "M" + -flip * 9 + " 0Q" + -flip * 10 + " -30 " + -flip * 4 + " -50Q0 -55 " + flip * 6 + " -52", null, "#5f9a56", 2.2);
    [[-9.6, -14], [-9.2, -28], [-6.4, -42]].forEach(function (q) { path(ctx, "M" + (flip * q[0] - 1.6) + " " + q[1] + "h3.200", null, "#9ccc83", 1); });
    [[-9, -28, -1.2], [-6.5, -42, -0.9], [-4, -50, -0.3], [6, -52, 1.9], [-9.4, -14, -1.5]].forEach(function (q) { leaf(ctx, flip * q[0], q[1], 13, flip * q[2], 3.4, LEAFD, "#6fb56a"); });
    if (st === 2) {
      ctx.fillStyle = mix(col[0], "#2e5a48", 0.3);
      round(ctx, flip * 4 - 3, -46, 6, 24, 2.5);
      ctx.fill();
      path(ctx, "M" + (flip * 4 - 3) + " -36h6", null, col[1], 1.6);
      return;
    }
    const w = n > 5 ? 13 : 15, h = 38;
    ctx.save();
    ctx.translate(flip * 4, -48);
    ctx.rotate(flip * 0.05);
    path(ctx, "M0 -3V2", null, "#e8dcc0", 0.8);
    ctx.fillStyle = st === 4 ? lin(ctx, 0, 0, 0, h, ["#fffbe8", col[1]]) : lin(ctx, 0, 0, 0, h, [mix(col[1], "#fff4e0", 0.45), col[1]]);
    round(ctx, -w / 2, 1, w, h, 1.6);
    ctx.fill();
    ctx.fillStyle = "rgba(60,20,30,0.22)";
    ctx.fillRect(-w / 2, 1, w, 2);
    down(ctx, o.u, 0, 4.5, h - 5, 11, "#46222a");
    ctx.restore();
  }
  // On the pond: a pad, a bud, a lotus; a strong one carries a lit paper lantern with the word on it.
  function lotus(ctx, o) {
    const st = o.stage, d = o.droop || 0;
    const pad = function (x, y, r, a) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.46);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a + 0.28, a + TAU - 0.28);
      ctx.closePath();
      ctx.fillStyle = rad(ctx, 0, 0, r, d ? ["#5f8064", "#3b6250", "#2c4f45"] : ["#79b877", "#43885a", "#2a6650"]);
      ctx.fill();
      ctx.strokeStyle = "rgba(170,230,190,0.32)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    };
    oval(ctx, 0, 2.5, st ? 18 : 9, st ? 7.5 : 4, "rgba(4,16,34,0.4)");
    if (st === 0) { pad(0, 0, 7, 0.6); return; }
    pad(-3, 0, 16, 0.5);
    if (st === 1) { pad(9, 3, 8, 2.4); return; }
    pad(11, 3.5, 9, 2.6);
    const pink = [mix("#c96c97", "#9a86a6", d), mix("#f8c3d6", "#cfc0d3", d)];
    const petal = function (a, l, w, c) {
      ctx.save();
      ctx.rotate(a);
      path(ctx, "M0 0C" + (-w) + " " + (-l * 0.35) + " " + (-w * 0.8) + " " + (-l * 0.8) + " 0 " + (-l) + "C" + w * 0.8 + " " + (-l * 0.8) + " " + w + " " + (-l * 0.35) + " 0 0Z", lin(ctx, 0, 0, 0, -l, [c[1], c[0]]));
      ctx.restore();
    };
    ctx.save();
    ctx.translate(-1, -1);
    if (st === 2) {
      ctx.rotate(0.5 * d);
      [-0.32, 0.32, 0].forEach(function (a) { petal(a, 20, 6, pink); });
      ctx.restore();
      tag(ctx, o, d);
      return;
    }
    const lit = st === 4 && d < 0.5;
    if (st === 4 && d < 1) {
      blob(ctx, 0, -16, 40, 36, "255,190,96", 0.7 * (1 - d));
      blob(ctx, 0, 5, 26, 9, "255,200,120", 0.5 * (1 - d));
    }
    [-1.25, 1.25, -0.85, 0.85].forEach(function (a) { petal(a * (1 + d * 0.25), 21 - d * 3, 7, pink); });
    // The lantern: four paper sides on a dark frame, the word down its front.
    const ch = Array.from(o.u).length;
    const w = 19, h = [30, 30, 35, 44][Math.min(3, ch)];
    const g = lin(ctx, 0, -h, 0, 0, (st === 4 ? ["#ffe6a6", "#fff8dc", "#ffc873"] : ["#efe4c8", "#e4d7b8", "#d5c5a2"]).map(function (c, i) { return mix(c, ["#c3cad2", "#b4bcc7", "#96a1b0"][i], d); }));
    ctx.translate(0, -3 + d * 2);
    ctx.rotate(0.12 * d);
    path(ctx, "M" + w / 2 + " " + -h + "l4.500 -2.500V-3L" + w / 2 + " 0Z", lit ? "#f0a551" : d ? "#74808f" : "#a8946f");
    path(ctx, "M" + -w / 2 + " " + -h + "l4.500 -2.500H" + (w / 2 + 4.5) + "L" + w / 2 + " " + -h + "Z", lit ? "#7a4a2a" : "#4d3b30");
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.strokeStyle = "#4b2f22";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-w / 2, -h, w, h);
    // The petals in front reach over its foot: the word stands above them.
    down(ctx, o.u, 0, -h + 1.5, h - 10, ch === 1 ? 15.5 : 12, lit ? "#5b1c10" : "#33241c");
    ctx.translate(0, 3 - d * 2);
    [-0.5, 0.5].forEach(function (a) { petal(a * 1.9, 13, 6, pink); });
    petal(0, 8, 6, pink);
    ctx.restore();
  }
  function tag(ctx, o, d) {
    const n = Array.from(o.u).length, w = 9 + n * 5;
    ctx.fillStyle = d ? "#b5a585" : "#ecd9b0";
    round(ctx, 1, -10, w, 10, 2);
    ctx.fill();
    text(ctx, o.u, 1 + w / 2, -5, n > 2 ? 6 : 7.6, "#432c1a", 800);
  }
  function mix(a, b, t) {
    const x = [1, 3, 5].map(function (i) { return Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t); });
    return "#" + x.map(function (v) { return (v < 16 ? "0" : "") + v.toString(16); }).join("");
  }
  function hash(s) { let h = 7; for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  // --- stones, lamps, trees ----------------------------------------------------------------------------
  function stone(ctx, x, y, r, seed, flat) {
    const q = rng(seed), k = flat || 0.62, p = [];
    for (let i = 0; i < 9; i += 1) { const a = i / 9 * TAU, v = r * (0.86 + q() * 0.26); p.push([x + Math.cos(a) * v, y + Math.sin(a) * v * k]); }
    const line = function (dy) {
      ctx.beginPath();
      for (let i = 0; i < 9; i += 1) { const a = p[i], b = p[(i + 1) % 9]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + dy; if (!i) ctx.moveTo(mx, my); const c = p[(i + 2) % 9]; ctx.quadraticCurveTo(b[0], b[1] + dy, (b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + dy); }
      ctx.closePath();
    };
    line(r * 0.22);
    ctx.fillStyle = "#1d2b38";
    ctx.fill();
    line(0);
    ctx.fillStyle = lin(ctx, x, y - r * k, x, y + r * k, ["#8ea4b4", "#566b7e"]);
    ctx.fill();
  }
  function moss(ctx, x, y, rx, ry, seed) {
    // A clipped bush: rounded, lit from the moon's side, with fine dabs of leaves.
    const q = rng(seed);
    oval(ctx, x + 2, y + 1, rx * 1.05, ry * 0.36, "rgba(3,16,18,0.45)");
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - rx, y);
    ctx.bezierCurveTo(x - rx * 1.08, y - ry * 1.1, x - rx * 0.4, y - ry * 1.35, x + rx * 0.1, y - ry * 1.28);
    ctx.bezierCurveTo(x + rx * 0.7, y - ry * 1.2, x + rx * 1.08, y - ry * 0.8, x + rx, y);
    ctx.quadraticCurveTo(x, y + ry * 0.3, x - rx, y);
    ctx.closePath();
    ctx.fillStyle = lin(ctx, x + rx * 0.4, y - ry * 1.3, x - rx * 0.4, y + ry * 0.2, ["#5d9d77", "#2f6e57", "#153f3a"]);
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < 26; i += 1) {
      const a = q() * TAU, v = Math.sqrt(q());
      const px = x + Math.cos(a) * v * rx, py = y - ry * 0.55 + Math.sin(a) * v * ry * 0.75;
      oval(ctx, px, py, rx * 0.13, ry * 0.09, py < y - ry * 0.6 ? "rgba(160,220,170,0.24)" : "rgba(8,40,36,0.25)");
    }
    ctx.restore();
  }
  // A clipped bush in flower.
  function azalea(ctx, x, y, rx, ry, seed) {
    moss(ctx, x, y, rx, ry, seed);
    const q = rng(seed + 5), c = [["#d9709b", "#ffc2d8"], ["#e6e3f5", "#ffffff"], ["#a77bd6", "#dcc2ff"]][seed % 3];
    for (let i = 0; i < 17; i += 1) {
      const a = Math.PI + q() * Math.PI, v = Math.sqrt(q()) * 0.9;
      const px = x + Math.cos(a) * v * rx, py = y - ry * 0.3 + Math.sin(a) * v * ry * 0.85;
      oval(ctx, px, py, rx * 0.12, rx * 0.1, c[0]);
      oval(ctx, px + rx * 0.02, py - rx * 0.03, rx * 0.065, rx * 0.055, c[1]);
    }
  }
  function iris(ctx, x, y, k, seed) {
    const q = rng(seed), blue = seed % 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    for (let i = 0; i < 9; i += 1) leaf(ctx, (i - 4) * 2.2, 1, 17 + q() * 13, (i - 4) * 0.11 + (q() - 0.5) * 0.15, 2, "#1c5b4c", "#3f8f6e");
    for (let i = 0; i < 3; i += 1) {
      const px = (i - 1) * 7 + (q() - 0.5) * 3, py = -28 - q() * 8;
      path(ctx, "M" + (px * 0.6) + " 0Q" + px * 0.7 + " " + py * 0.6 + " " + px + " " + py, null, "#3f8f6e", 1.3);
      const c = blue ? ["#5b6fd0", "#a9bcff"] : ["#8a5cc7", "#d3b2f7"];
      oval(ctx, px - 3.2, py + 1.2, 3.8, 2.1, c[0], 0.5);
      oval(ctx, px + 3.2, py + 1.2, 3.8, 2.1, c[0], -0.5);
      oval(ctx, px, py - 2.4, 2.1, 3.8, c[1]);
      oval(ctx, px, py + 1.6, 1.4, 1.8, "#ffe08a");
    }
    ctx.restore();
  }
  function fern(ctx, x, y, k, seed) {
    const q = rng(seed);
    for (let i = 0; i < 7; i += 1) {
      const a = (i - 3) * 0.42 + (q() - 0.5) * 0.2, l = (18 + q() * 9) * k;
      for (let j = 1; j < 7; j += 1) {
        const t = j / 7, px = x + Math.sin(a) * l * t * 1.25, py = y - Math.cos(a) * l * t + t * t * 9 * k;
        leaf(ctx, px, py, (7 - j * 0.75) * k, a - 1.1, 1.3 * k, "#205f50", "#3d8a6a");
        leaf(ctx, px, py, (7 - j * 0.75) * k, a + 1.1, 1.3 * k, "#205f50", "#3d8a6a");
      }
    }
  }
  // A stone lantern (h about 58 units). Its window is lit.
  function lamp(ctx, x, y, k, on) {
    const lit = on === undefined ? 1 : on;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    oval(ctx, 2, 1, 19, 6, "rgba(3,14,18,0.5)");
    if (lit) blob(ctx, 0, -2, 70, 26, "255,176,84", 0.4 * lit);
    const face = lin(ctx, -10, 0, 10, 0, ["#4d5f70", "#8fa3b2", "#5a6c7c"]);
    path(ctx, "M-13 0L-10 -6H10L13 0Q0 5 -13 0Z", face);
    path(ctx, "M-5 -5L-4 -26H4L5 -5Z", face);
    path(ctx, "M-11 -26L-8 -31H8L11 -26Q0 -22 -11 -26Z", face);
    path(ctx, "M-8 -31V-43H8V-31Z", "#3a4654");
    path(ctx, "M-5 -32V-42H5V-32Z", rad(ctx, 0, -36, 9, [mix("#43566a", "#fff6cf", lit), mix("#3b4c5f", "#ffce73", lit), mix("#33424f", "#f08c3a", lit)]));
    path(ctx, "M0 -42V-32M-5 -37H5", null, "rgba(80,40,20,0.55)", 0.9);
    path(ctx, "M-18 -42Q-9 -46 -5 -53H5Q9 -46 18 -42Q19 -46 16 -47L18 -42Q0 -37 -18 -42Z", lin(ctx, 0, -54, 0, -40, ["#a5b7c2", "#596a79"]));
    path(ctx, "M-3 -53Q-4 -58 0 -61Q4 -58 3 -53Z", "#8396a4");
    path(ctx, "M-17 -42.500Q-12 -44 -9 -47Q-13 -41 -17 -42.500Z", "#4e8a66");
    if (lit) blob(ctx, 0, -37, 34, 32, "255,190,100", 0.62 * lit);
    ctx.restore();
  }
  function tuft(ctx, x, y, k, q, light) {
    for (let i = 0; i < 5; i += 1) {
      const a = (i - 2) * 0.32 + (q() - 0.5) * 0.25, l = (8 + q() * 7) * k;
      ctx.beginPath();
      ctx.moveTo(x + (i - 2) * 1.1 * k, y);
      ctx.quadraticCurveTo(x + (i - 2) * 1.2 * k, y - l * 0.6, x + Math.sin(a) * l * 1.2, y - Math.cos(a) * l);
      ctx.strokeStyle = light ? "#4f9478" : "#256253";
      ctx.lineWidth = 1.5 * k;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }
  // Clouds of leaves on a crooked trunk: a cherry (pink) or a pine (green).
  function tree(ctx, x, y, k, kind, seed) {
    const q = rng(seed);
    const C = kind === "cherry" ? ["#4d2c52", "#8a4a78", "#d583a6", "#f9c4d3"] : kind === "maple" ? ["#5a2230", "#9c3b38", "#d96b48", "#f6a868"] : ["#0c2b31", "#174640", "#2c6a55", "#5c9c78"];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    oval(ctx, 4, 2, 44, 10, "rgba(3,14,18,0.5)");
    path(ctx, "M-7 2C-4 -20 -14 -34 -3 -56C4 -70 -6 -84 2 -98L8 -97C4 -82 12 -70 6 -54C0 -38 6 -20 9 2Q1 6 -7 2Z", lin(ctx, -10, 0, 12, 0, ["#1f1a26", "#4b3b40"]));
    path(ctx, "M2 -52Q22 -62 36 -78M0 -66Q-20 -72 -36 -86", null, "#33292f", 4);
    const tufts = kind === "pine" ? [[-38, -84, 27, 11], [38, -78, 29, 11], [-10, -104, 34, 13], [22, -118, 25, 10], [-2, -134, 22, 10], [12, -92, 24, 9]] :
      [[-36, -86, 26, 20], [38, -82, 28, 20], [-16, -108, 30, 22], [22, -112, 30, 22], [2, -132, 26, 18], [2, -90, 30, 18]];
    [0, 1, 2, 3].forEach(function (layer) {
      tufts.forEach(function (t) {
        if (kind === "pine") { oval(ctx, t[0] + layer * 1.5, t[1] - layer * 2.6, t[2] * (1 - layer * 0.17), t[3] * (1 - layer * 0.17), C[layer]); return; }
        const n = layer === 3 ? 12 : 10;
        for (let i = 0; i < n; i += 1) {
          const a = q() * TAU, v = Math.sqrt(q()) * (1 - layer * 0.12);
          const s = [9, 7.5, 5, 2.6][layer];
          oval(ctx, t[0] + Math.cos(a) * v * t[2] + layer * 2, t[1] + Math.sin(a) * v * t[3] - layer * 3, s, s * 0.8, C[layer]);
        }
      });
    });
    ctx.restore();
  }
  function bamboo(ctx, x, y, h, w, lean, front) {
    const c = front ? ["#0b2a2c", "#1d5747", "#0d3331"] : ["#1b4d50", "#2f7161", "#1d5252"];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.fillStyle = lin(ctx, -w, 0, w, 0, c);
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.fillStyle = front ? "rgba(120,190,140,0.35)" : "rgba(150,210,170,0.3)";
    for (let i = 26; i < h; i += 34) ctx.fillRect(-w / 2 - 0.5, -i, w + 1, 1.6);
    const q = rng(Math.round(x * 13 + h));
    for (let i = h * 0.3; i < h; i += 24) for (let j = 0; j < 3; j += 1) leaf(ctx, 0, -i, 17 + q() * 14, (q() < 0.5 ? -1 : 1) * (1.2 + q() * 1.1), 2.8, c[0], c[1]);
    ctx.restore();
  }

  // --- the far end: sky, moon, hills, the tea house ------------------------------------------------------
  // f for every one of the list, a rest after each n of them.
  function* each(list, n, f) {
    for (let i = 0; i < list.length; i += 1) {
      f(list[i], i);
      if (i % n === n - 1) yield;
    }
  }
  function* sky(ctx, L) {
    const W = L.W, HZ = L.HZ, q = rng(5), k = L.phone ? 1 : 1.25;
    ctx.fillStyle = lin(ctx, 0, 0, 0, HZ + 30, ["#070b22", "#141f4a", "#2c4a7c", "#6d92a8"]);
    ctx.fillRect(0, 0, W, HZ + 34);
    for (let i = 0; i < W / 9; i += 1) {
      const x = q() * W, y = Math.pow(q(), 1.5) * HZ * 0.72, r = q() < 0.12 ? 1.3 : 0.7;
      oval(ctx, x, y, r, r, "rgba(230,238,255," + (0.25 + q() * 0.6).toFixed(2) + ")");
    }
    const mx = moonX(W), my = HZ * (L.phone ? 0.4 : 0.39), mr = L.phone ? 32 : 46;
    blob(ctx, mx, my, mr * 6.4, mr * 5.2, "150,190,255", 0.42);
    blob(ctx, mx, my, mr * 2.5, mr * 2.5, "255,246,214", 0.65);
    moon(ctx, mx, my, mr);
    yield;
    [[mx - mr * 3.1, my + mr * 0.65, 78], [mx + mr * 2.3, my - mr * 0.15, 58], [W * 0.16, HZ * 0.3, 70]].forEach(function (c) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      [[0, 0, 1, 0.09], [0.35, -0.08, 0.6, 0.08], [-0.45, 0.07, 0.55, 0.06]].forEach(function (e) { blob(ctx, c[0] + e[0] * c[2] * k, c[1] + e[1] * c[2] * k, c[2] * e[2] * k * 1.3, c[2] * e[3] * k * 2, "214,226,255", 0.8); });
      ctx.restore();
    });
    // Three ranges of hills, each paler than the one before it, with mist at their feet.
    yield;
    yield* each([[0.64, 44, "#48688f", "#6f91aa", 3], [0.77, 34, "#2f5272", "#54798e", 8], [0.89, 22, "#1c4052", "#386271", 21]], 1, function (h, i) {
      const base = HZ * h[0] + 24, r = rng(h[4]), a = r() * 6, b = r() * 6;
      ctx.beginPath();
      ctx.moveTo(0, HZ + 34);
      for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, base - (Math.sin(x / (92 * k) + a) * 0.55 + Math.sin(x / (41 * k) + b) * 0.3 + Math.sin(x / (15 * k) + a) * 0.07) * h[1] * k * 0.62);
      ctx.lineTo(W, HZ + 34);
      ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, base - h[1] * k * 0.6, 0, base + 40, [h[2], h[3]]);
      ctx.fill();
      if (i === 1) pagoda(ctx, W * (L.phone ? 0.3 : 0.4), base + 2, k * (L.phone ? 0.62 : 0.8));
      for (let m = 0; m < 4; m += 1) blob(ctx, (m + r()) * W / 3.4, base + 16 * k, W * 0.26, 12 * k, "170,205,215", 0.3);
    });
    // A dark line of trees on the far bank.
    const t = rng(31);
    for (let x = -10; x < W + 20; x += 9 * k) {
      const h = (10 + t() * 15 + (Math.abs(x - mx) > 90 * k ? 9 : 0)) * k;
      if (t() < 0.3) path(ctx, "M" + (x - 6 * k) + " " + (HZ + 12) + "L" + x + " " + (HZ + 10 - h * 1.35) + "L" + (x + 6 * k) + " " + (HZ + 12) + "Z", "#12393f");
      else oval(ctx, x, HZ + 12 - h * 0.45, 9 * k, h * 0.62, t() < 0.5 ? "#15424580" : "#123a40");
    }
  }
  function moon(ctx, x, y, r) {
    oval(ctx, x, y, r, r, rad(ctx, x - r * 0.2, y - r * 0.2, r * 1.3, ["#fffdf0", "#fdf3cf", "#ecd9a4"]));
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.clip();
    // The rabbit pounding rice cakes, as Japan sees the moon's spots.
    ctx.fillStyle = "rgba(196,170,118,0.34)";
    const p = new Path2D("M-34 22C-40 4 -24 -10 -8 -6C-10 -20 -14 -38 -6 -42C0 -40 -1 -24 0 -10C4 -24 8 -40 15 -38C20 -30 10 -16 6 -6C16 -2 18 8 10 13C16 22 12 34 0 38C-14 42 -30 36 -34 22ZM26 10H48L45 34H29ZM22 -2L52 4L51 9L21 3Z");
    ctx.translate(x - r * 0.08, y + r * 0.06);
    ctx.scale(r / 62, r / 62);
    ctx.fill(p);
    ctx.restore();
  }
  function pagoda(ctx, x, y, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    for (let i = 0; i < 4; i += 1) {
      const w = 30 - i * 5, b = -i * 19;
      ctx.fillStyle = "#1d3850";
      ctx.fillRect(-w * 0.55, b - 13, w * 1.1, 14);
      ctx.fillStyle = "#ffc978";
      ctx.fillRect(-w * 0.32, b - 9, w * 0.18, 6);
      ctx.fillRect(w * 0.14, b - 9, w * 0.18, 6);
      path(ctx, "M" + -w + " " + (b - 11) + "Q" + -w * 0.5 + " " + (b - 14) + " " + -w * 0.42 + " " + (b - 21) + "H" + w * 0.42 + "Q" + w * 0.5 + " " + (b - 14) + " " + w + " " + (b - 11) + "Q0 " + (b - 8) + " " + -w + " " + (b - 11) + "Z", "#14293f");
    }
    path(ctx, "M0 -76V-97M-3 -84H3M-2.500 -88H2.500", null, "#14293f", 1.8);
    ctx.restore();
  }
  function teahouse(ctx, x, y, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    oval(ctx, 0, 4, 76, 13, "rgba(3,14,18,0.5)");
    blob(ctx, 0, 4, 112, 34, "255,180,90", 0.5);
    ctx.fillStyle = "#33241f";
    ctx.fillRect(-60, -6, 120, 7);
    ctx.fillStyle = lin(ctx, 0, -44, 0, -4, ["#ffdf98", "#ffc164", "#ee9443"]);
    ctx.fillRect(-52, -44, 104, 38);
    ctx.strokeStyle = "#4a2b20";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -52; i <= 52; i += 8.66) { ctx.moveTo(i, -44); ctx.lineTo(i, -6); }
    [-34, -24, -14].forEach(function (h) { ctx.moveTo(-52, h); ctx.lineTo(52, h); });
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    [-52, -26, 26, 52].forEach(function (h) { ctx.moveTo(h, -45); ctx.lineTo(h, -4); });
    ctx.stroke();
    // Someone's kettle, seen through the paper.
    path(ctx, "M-12 -7q-2 -9 6 -10h9q8 1 6 10ZM9 -14l6 -5M-3 -17q0 -6 4.500 -6t4.500 6", "rgba(120,60,30,0.6)", "rgba(120,60,30,0.6)", 1.6);
    path(ctx, "M-80 -40Q-52 -50 -36 -78H36Q52 -50 80 -40Q84 -45 80 -47L83 -39Q0 -30 -83 -39Z", lin(ctx, 0, -80, 0, -36, ["#4a5c7c", "#26344f", "#1a2438"]));
    ctx.strokeStyle = "rgba(170,195,225,0.22)";
    ctx.lineWidth = 1;
    for (let i = -7; i <= 7; i += 1) { ctx.beginPath(); ctx.moveTo(i * 4.8, -77); ctx.quadraticCurveTo(i * 6.4, -54, i * 10.6, -38); ctx.stroke(); }
    path(ctx, "M-40 -78Q0 -72 40 -78L38 -84Q0 -78 -38 -84Z", "#5c7092");
    [-62, 62].forEach(function (h) {
      blob(ctx, h, -28, 24, 24, "255,150,80", 0.6);
      path(ctx, "M" + h + " -40V-36", null, "#20171a", 1.4);
      oval(ctx, h, -28.5, 5.6, 7.4, rad(ctx, h, -28, 8, ["#ffe3a4", "#ff8f52", "#d9502f"]));
    });
    ctx.restore();
  }
  function bridge(ctx, x, y, w, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    const s = w / k / 2;
    oval(ctx, 0, 12, s * 0.9, 7, "rgba(3,12,26,0.5)");
    const arc = function (dy, h) { return "M" + -s + " " + (4 + dy) + "Q0 " + (-h + dy) + " " + s + " " + (4 + dy); };
    path(ctx, arc(6, 32) + "V13Q0 -20 " + -s + " 13Z", lin(ctx, 0, -16, 0, 14, ["#7a2a2c", "#3d1622"]));
    path(ctx, arc(5, 34), null, "#d9553f", 5);
    path(ctx, arc(3, 34), null, "#ff9a72", 1.2);
    [arc(-11, 38), arc(-17, 39)].forEach(function (d) { path(ctx, d, null, "#c9432f", 2.6); });
    for (let i = -3; i <= 3; i += 1) {
      const t = i / 3.2, px = t * s, py = 4 - (1 - t * t) * 19.5;
      path(ctx, "M" + px + " " + (py + 3) + "V" + (py - 18), null, "#a93427", 3);
      oval(ctx, px, py - 19, 2.5, 2.7, "#f0c069");
    }
    ctx.restore();
  }

  // --- the ground ------------------------------------------------------------------------------------------
  // Only the piece of the stream that this strip shows.
  function streamPath(L, y0, y1, lift) {
    const p = new Path2D(), far = L.sh * 2 + 40 * L.U;
    let on = false;
    L.stream.forEach(function (s) {
      if (s.y < y0 - far || s.y > y1 + far) { on = false; return; }
      if (on) p.lineTo(s.x, s.y + lift); else p.moveTo(s.x, s.y + lift);
      on = true;
    });
    return p;
  }
  function near(list, y0, y1, n, f) { return each(list.filter(function (o) { return o.y >= y0 && o.y <= y1; }), n, f); }
  // A strip's ground, in steps short enough for a slow phone (each yield is a place to rest).
  function* ground(ctx, L, y0, y1) {
    const W = L.W, HZ = L.HZ, U = L.U;
    const s = L.scenery;
    if (y0 < HZ + 40) yield* sky(ctx, L);
    yield;
    const top = HZ + 8;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, HZ + 13);
    ctx.quadraticCurveTo(W * 0.5, HZ + 3, W, HZ + 14);
    ctx.lineTo(W, L.H + 90);
    ctx.lineTo(0, L.H + 90);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = lin(ctx, 0, top, 0, L.H, [[0, "#4c8292"], [Math.min(0.1, 56 / L.H), "#2c6068"], [Math.min(0.28, 230 / L.H), "#184449"], [0.7, "#123a40"], [1, "#0a2730"]]);
    ctx.fillRect(0, top - 6, W, L.H - top + 96);
    blob(ctx, moonX(W), HZ + 60, W * (L.phone ? 0.75 : 0.42), 330, "150,208,222", 0.34);
    yield* near(s.mottle, y0 - 150, y1 + 150, 3, function (o) { blob(ctx, o.x, o.y, o.r, o.r * 0.5, o.c, o.a); });
    yield* near(s.grass, y0 - 20, y1 + 20, 12, function (o) { tuft(ctx, o.x, o.y, o.k, rng(o.s), o.l); });
    yield* near(s.dots, y0 - 6, y1 + 6, 40, function (o) { oval(ctx, o.x, o.y, o.r, o.r * 0.7, o.c); });

    // The stream: a stony bank, dark water, the moon's light down its middle.
    const line = streamPath(L, y0, y1, 0), low = streamPath(L, y0, y1, 2 * U), w = L.sh * 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const wide = function (color, k, a, dy) { ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, w * k[0] + k[1]); ctx.stroke(dy ? low : line); ctx.globalAlpha = 1; };
    wide("#0b2f33", [1, 13 * U], 0.55);
    wide("#24504e", [1, 9 * U], 1);
    wide("#0a2340", [1, 2 * U], 1);
    wide("#113459", [1, -3 * U], 1, 2 * U);
    wide("#1a4a7a", [0.74, 0], 0.6, 2 * U);
    wide("#2f6fa3", [0.46, 0], 0.4, 2 * U);
    wide("#8cc7e6", [0.16, 0], 0.3, 2 * U);
    yield;
    // The far pond, with the moon in it.
    const mx = moonX(W), px = L.phone ? 112 : 230, py = HZ + (L.phone ? 24 : 30) * 1;
    if (y0 < py + 60) {
      const rx = px * 0.86, ry = L.phone ? 15 : 20;
      oval(ctx, mx, py, rx + 7, ry + 5, "#2c5a55");
      oval(ctx, mx, py, rx, ry, lin(ctx, 0, py - ry, 0, py + ry, ["#6f9dbd", "#2b5f8e", "#17406c"]));
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(mx, py, rx, ry, 0, 0, TAU);
      ctx.clip();
      const q = rng(9);
      blob(ctx, mx, py, rx * 0.5, ry * 1.4, "255,244,206", 0.75);
      for (let i = 0; i < 26; i += 1) { const t = q(), yy = py - ry + t * ry * 2, ww = (4 + q() * 20) * (0.5 + t); ctx.globalAlpha = 0.35 + q() * 0.5; ctx.fillStyle = "#fff6d4"; ctx.fillRect(mx + (q() - 0.5) * 26 * (0.6 + t) - ww / 2, yy, ww, 1.2); }
      ctx.restore();
    }
    s.ripples.forEach(function (r) {
      if (r.y < y0 - 20 || r.y > y1 + 20) return;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.a);
      ctx.globalAlpha = r.o;
      path(ctx, "M" + -r.l + " 0Q" + -r.l * 0.5 + " -1.800 0 0T" + r.l + " 0", null, r.c, 1.3);
      ctx.restore();
    });
    yield;
    yield* near(s.bank, y0 - 20, y1 + 20, 8, function (o) { stone(ctx, o.x, o.y, o.r, o.s, 0.66); });
    yield* near(s.steps, y0 - 24, y1 + 24, 8, function (o) {
      if (o.wet) oval(ctx, o.x, o.y + 3, o.r * 1.25, o.r * 0.75, "rgba(150,205,235,0.22)");
      else oval(ctx, o.x, o.y + 2, o.r * 1.18, o.r * 0.78, "rgba(4,24,26,0.4)");
      stone(ctx, o.x, o.y, o.r, o.s, 0.52);
    });
    yield* each(L.beds.filter(function (b) { return b.y - 30 < y1 && b.y + b.h + 30 > y0; }), 1, function (b) { bed(ctx, b, L); });
    for (let y = HZ + 330; y < L.H + 260; y += 300) if (y > y0 - 420 && y < y1 + 420) [0, W].forEach(function (x) { blob(ctx, x, y, W * (L.phone ? 0.2 : 0.3), 410, "3,12,30", 0.42); });
    // Mist lies on the far part.
    if (y0 < HZ + 190) {
      ctx.fillStyle = lin(ctx, 0, HZ, 0, HZ + 170, ["rgba(140,185,200,0.34)", "rgba(110,165,180,0.1)", "rgba(110,165,180,0)"]);
      ctx.fillRect(0, HZ - 10, W, 190);
    }
    ctx.restore();
  }
  function bed(ctx, b, L) {
    const U = L.U, x = b.x, y = b.y, kind = b.plot.kind;
    const cx = x + b.w / 2;
    ctx.save();
    if (kind === "kanji") {
      const cy = y + b.h * 0.56, rx = b.w / 2 - 3 * U, ry = b.h / 2 - 5 * U;
      const q = rng(hash(b.plot.id));
      oval(ctx, cx, cy + 3 * U, rx + 6 * U, ry + 5 * U, "rgba(4,24,28,0.45)");
      oval(ctx, cx, cy, rx + 2 * U, ry + 2 * U, "#0a2340");
      oval(ctx, cx, cy + 2 * U, rx, ry, lin(ctx, 0, cy - ry, 0, cy + ry, ["#0f3155", "#1f5788", "#17426d"]));
      blob(ctx, cx + rx * 0.2, cy - ry * 0.2, rx * 0.7, ry * 0.6, "150,205,240", 0.32);
      const n = Math.round((rx + ry) / (6.4 * U));
      for (let i = 0; i < n; i += 1) { const a = (i + q() * 0.4) / n * TAU; stone(ctx, cx + Math.cos(a) * (rx + 3 * U), cy + Math.sin(a) * (ry + 3 * U), (5.5 + q() * 4) * U, i * 7 + 3, 0.66); }
      ctx.restore();
      return;
    }
    if (kind === "words") {
      // A soft patch of meadow, no border.
      blob(ctx, cx, y + b.h * 0.62, b.w * 0.72, b.h * 0.56, "96,176,120", 0.42);
      const q = rng(hash(b.plot.id));
      for (let i = 0; i < b.w * b.h / (330 * U * U); i += 1) tuft(ctx, x + q() * b.w, y + (0.24 + q() * 0.76) * b.h, 0.62 * U, q, q() < 0.5);
      for (let i = 0; i < 7; i += 1) oval(ctx, x + q() * b.w, y + (0.3 + q() * 0.7) * b.h, 1.3 * U, 1.1 * U, ["#f4d8e2", "#fff2c4", "#cfe3ff"][i % 3]);
      ctx.restore();
      return;
    }
    // A kana bed: earth behind river stones, one strip of earth for each row of plants.
    const rows = Math.max(1, Math.ceil((b.plot.items.length || 5) / b.cols));
    for (let r = 0; r < rows; r += 1) {
      const n = Math.min(b.cols, (b.plot.items.length || 5) - r * b.cols);
      const w = (n * 35 + 12) * U, x0 = cx - w / 2, yb = y + (r + 1) * 52 * U - 10 * U, h = 21 * U;
      ctx.fillStyle = "rgba(3,18,20,0.42)";
      round(ctx, x0 - 3 * U, yb + 1 * U, w + 6 * U, h + 5 * U, 13 * U);
      ctx.fill();
      const empty = kind === "empty";
      ctx.fillStyle = empty ? lin(ctx, 0, yb, 0, yb + h, ["#3f4a3e", "#4b4538"]) : lin(ctx, 0, yb, 0, yb + h, ["#33402f", "#4a3c2d", "#59452f"]);
      round(ctx, x0, yb, w, h, 11 * U);
      ctx.fill();
      ctx.save();
      ctx.clip();
      const q = rng(hash(b.plot.id) + r);
      for (let i = 0; i < w / (3 * U); i += 1) oval(ctx, x0 + q() * w, yb + q() * h, (1 + q() * 1.6) * U, (0.7 + q()) * U, q() < 0.5 ? "rgba(24,20,16,0.4)" : "rgba(150,120,84,0.3)");
      if (!empty) blob(ctx, cx, yb, w * 0.5, h * 0.5, "88,160,104", 0.4);
      if (empty) for (let i = 0; i < 5; i += 1) oval(ctx, x0 + (i + 0.5) * w / 5, yb + h * 0.52, 8 * U, 3.4 * U, "rgba(20,16,14,0.42)");
      ctx.restore();
      const m = Math.round(w / (10.5 * U));
      for (let i = 0; i <= m; i += 1) stone(ctx, x0 + i * w / m + (q() - 0.5) * 2 * U, yb + h + (i === 0 || i === m ? -5 * U : 0) + (q() - 0.5) * 2 * U, (5 + q() * 1.8) * U, i * 11 + r * 5 + hash(b.plot.id) % 90, 0.7);
    }
    ctx.restore();
  }

  // Everything that is only for the eye, set out once per layout.
  function* scenery(L) {
    const q = rng(41), U = L.U, W = L.W, s = { mottle: [], grass: [], dots: [], ripples: [], bank: [], steps: [], stand: [] };
    const free = function (x, y, pad) { return !L.beds.some(function (b) { return x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad * 0.4 && y < b.y + b.h + pad; }); };
    const water = {}; // the stream's points by height, so that a question about one place stays short
    L.stream.forEach(function (o) { const r = Math.floor(o.y / 40); (water[r] = water[r] || []).push(o); });
    const dist = function (x, y) {
      let d = 1e9;
      for (let r = Math.floor(y / 40) - 2; r <= Math.floor(y / 40) + 2; r += 1) (water[r] || []).forEach(function (o) { d = Math.min(d, Math.hypot(o.x - x, o.y - y)); });
      return d;
    };
    const y0 = L.HZ + 26, area = W * (L.H - y0);
    for (let i = 0; i < area / 5200; i += 1) s.mottle.push({ x: q() * W, y: y0 + q() * (L.H - y0), r: (40 + q() * 90) * U, c: q() < 0.55 ? "70,150,122" : q() < 0.55 ? "3,20,30" : "110,175,205", a: 0.12 + q() * 0.22 });
    for (let i = 0; i < area / 1500; i += 1) {
      const x = q() * W, y = y0 + 8 + Math.pow(q(), 0.9) * (L.H - y0);
      if (free(x, y, 2) && dist(x, y) > L.sh + 8 * U) s.grass.push({ x: x, y: y, k: (0.45 + q() * 0.45) * U, s: i * 3 + 1, l: q() < 0.4 });
      if (i % 40 === 39) yield;
    }
    for (let i = 0; i < area / 2600; i += 1) {
      const x = q() * W, y = y0 + 12 + q() * (L.H - y0);
      if (free(x, y, 2) && dist(x, y) > L.sh + 6 * U) s.dots.push({ x: x, y: y, r: (0.8 + q()) * U, c: ["#e9b9cb", "#f7edc0", "#b9d6f2", "#f3cdd8"][Math.floor(q() * 4)] });
      if (i % 40 === 39) yield;
    }
    const st = L.stream;
    // Stepping stones keep to one bank along a band and cross the water between two.
    let flip = 1, run = 0;
    const c = L.sh + (L.phone ? 11 : 25) * U;
    const mids = L.bands.slice(0, -1).map(function (b, i) { return (b.y1 + L.bands[i + 1].y0) / 2; });
    yield* each(st, 24, function (p, i) {
      if (!i || i > st.length - 4) return;
      const len = Math.hypot(st[i + 1].x - st[i - 1].x, st[i + 1].y - st[i - 1].y) || 1;
      p.tx = (st[i + 1].x - st[i - 1].x) / len;
      p.ty = (st[i + 1].y - st[i - 1].y) / len;
      run += Math.hypot(p.x - st[i - 1].x, p.y - st[i - 1].y);
      if (run < (L.phone ? 19 : 27) * U) return;
      run = 0;
      let o = 0, passed = 0, d = 1e9;
      mids.forEach(function (m) { if (p.y > m) passed += 1; if (Math.abs(p.y - m) < Math.abs(d)) d = p.y - m; });
      flip = passed % 2 ? -1 : 1;
      o = c * flip * (Math.abs(d) < 20 * U ? Math.abs(d) / (20 * U) : 1);
      const x = p.x - p.ty * o, y = p.y + p.tx * o;
      if (s.steps.some(function (v) { return Math.hypot(v.x - x, (v.y - y) * 1.3) < (L.phone ? 16 : 24) * U; })) return;
      if (!free(x, y, -2) || p.y < L.HZ + (L.phone ? 84 : 116)) return;
      s.steps.push({ x: x + (q() - 0.5) * 3 * U, y: y + (q() - 0.5) * 3 * U, r: (L.phone ? 8 : 12.5) * U * (0.9 + q() * 0.25), s: i * 3 + 2, wet: Math.abs(o) < L.sh });
    });
    const steps = function (x, y) { return s.steps.some(function (o) { return Math.hypot(o.x - x, o.y - y) < o.r + 9 * U; }); };
    yield* each(st, 12, function (p, i) {
      if (i < 3 || i > st.length - 4 || p.y < L.HZ + (L.phone ? 76 : 100)) return;
      [-1, 1].forEach(function (side) {
        if (q() < 0.3 && !steps(p.x - p.ty * side * L.sh * 1.4, p.y + p.tx * side * L.sh * 1.4)) { const o = L.sh + (1 + q() * 3) * U; s.bank.push({ x: p.x - p.ty * side * o, y: p.y + p.tx * side * o + 1, r: (3.6 + q() * 4.6) * U, s: i * 5 + side }); }
      });
      if (q() < 0.5) { const o = (q() - 0.5) * L.sh * 1.3; s.ripples.push({ x: p.x - p.ty * o, y: p.y + p.tx * o, a: Math.atan2(p.ty, p.tx) + (q() - 0.5) * 0.2, l: (5 + q() * 8) * U, o: 0.18 + q() * 0.35, c: q() < 0.3 ? "#fff3cd" : "#a9d6f0" }); }
    });
    s.steps.sort(function (a, b) { return a.y - b.y; });
    const taken = [];
    // Room for something r to each side and h tall, standing at (x, y): no bed behind it, no water, no path.
    const clear = function (x, y, r, h) {
      const ok = x - r > 2 && x + r < W - 2 && y > L.HZ + (L.phone ? 78 : 110) && dist(x, y) > L.sh + r + 5 * U && !steps(x - r * 0.6, y) && !steps(x + r * 0.6, y) &&
        !L.beds.some(function (b) { return x + r > b.x - 4 && x - r < b.x + b.w + 4 && y + 6 > b.y + (b.plot.kind === "kanji" ? -4 : 6 * U) && y - h < b.y + b.h + 5 * U; }) &&
        !taken.some(function (o) { return Math.abs(o[0] - x) < o[2] + r && Math.abs(o[1] - y) < 26 * U; });
      if (ok) taken.push([x, y, r]);
      return ok;
    };
    // Standing things, drawn among the plants by how near they are.
    const put = function (y, f, r) { s.stand.push({ y: y, r: r, draw: f }); };
    const tx = L.phone ? W * 0.2 : W * 0.2, ty = L.HZ + (L.phone ? 34 : 46), tk = L.phone ? 0.66 : 1.02;
    s.house = { x: tx, y: ty, k: tk };
    put(ty, function (g) { teahouse(g, tx, ty, tk); }, 130 * tk);
    put(ty + 3, function (g) { tree(g, tx - (L.phone ? 64 : 126), ty + 4, L.phone ? 0.66 : 1.05, "pine", 4); }, 170);
    put(L.HZ + 24, function (g) { tree(g, W - (L.phone ? 16 : 120), L.HZ + (L.phone ? 30 : 40), L.phone ? 0.7 : 1.1, "cherry", 8); }, 190);
    if (!L.phone) put(L.HZ + 26, function (g) { tree(g, tx + 150, L.HZ + 26, 0.7, "maple", 15); }, 120);
    // The warm lantern the cat likes: always there, near the tea house (on a phone across the pond).
    const cx = L.phone ? W - 74 : Math.max(W * 0.385, tx + 225), cy = L.HZ + (L.phone ? 50 : 54), ck = L.phone ? 0.86 : 1.08;
    s.warm = { x: cx, y: cy, k: ck };
    s.lamps = [{ x: cx, y: cy - 37 * ck }];
    put(cy, function (g) { lamp(g, cx, cy, ck); }, 80);
    const at = st.filter(function (p) { return p.y > L.HZ + (L.phone ? 62 : 82); })[0] || st[0];
    put(at.y + 14, function (g) { bridge(g, at.x, at.y, L.sh * 2 + (L.phone ? 44 : 74), L.phone ? 0.8 : 1.1); }, 90);
    yield;
    yield* each(L.free.slice().sort(function (a, b) { return a.y - b.y; }), 4, function (r, i) {
      const n = Math.max(1, Math.min(L.phone ? 2 : 5, Math.round(r.w * r.h / (9500 * U * U))));
      for (let j = 0; j < n; j += 1) {
        const x = r.x + r.w * (n === 1 ? 0.3 + q() * 0.4 : (j + 0.25 + q() * 0.5) / n), y = r.y + r.h * (0.45 + q() * 0.45), pick = (i * 3 + j * 2) % 7;
        if (!clear(x, y, 16 * U, (pick === 0 ? 58 : pick === 3 ? 92 : 24) * U)) continue;
        if (pick === 0) { s.lamps.push({ x: x, y: y - 37 * U }); put(y, function (g) { lamp(g, x, y, U); }, 80 * U); }
        else if (pick === 3 && r.h > 70 * U && !L.phone) put(y, function (g) { tree(g, x, y, 0.6 * U, i % 2 ? "cherry" : "maple", i + 20); }, 110 * U);
        else if (pick < 5) {
          const rr = (15 + q() * 13) * U, ss = i * 9 + j;
          put(y, function (g) { moss(g, x, y, rr, rr * 0.74, ss); moss(g, x + rr * 1.15, y + 4 * U, rr * 0.62, rr * 0.5, ss + 1); }, 60 * U);
        } else {
          const rr = (12 + q() * 9) * U, ss = i * 7 + j;
          put(y, function (g) { oval(g, x + 3, y + 4 * U, rr * 1.2, rr * 0.5, "rgba(3,16,18,0.45)"); stone(g, x, y - rr * 0.35, rr, ss, 0.78); stone(g, x + rr * 1.05, y, rr * 0.5, ss + 1, 0.74); tuft(g, x - rr * 0.9, y + 3 * U, U, rng(ss), true); }, 40 * U);
        }
      }
    });
    // A lamp beside every other band, where the path turns, so that light runs through the whole garden.
    yield* each(L.bands, 6, function (b, i) {
      if (i % (L.phone ? 2 : 1)) return;
      const y = b.y1 + 18 * U, list = (L.phone ? [0.06, 0.94] : [0.12, 0.5, 0.88]).map(function (v) { return v * W; }).filter(function (x) { return clear(x, y, 14 * U, 60 * U); });
      if (!list.length) return;
      const x = list[i % list.length];
      s.lamps.push({ x: x, y: y - 37 * U * 0.92 });
      put(y, function (g) { lamp(g, x, y, 0.92 * U); }, 80 * U);
    });
    for (let i = 0; i < area / 4300; i += 1) {
      if (i % 16 === 15) yield;
      const x = q() * W, y = L.HZ + 80 + q() * (L.H - L.HZ - 90), pick = q(), rr = (11 + q() * 12) * U, ss = i * 5 + 2;
      if (!clear(x, y, rr + 2, rr * 1.1)) continue;
      if (pick < 0.36) put(y, function (g) { azalea(g, x, y, rr, rr * 0.8, ss); }, 50 * U);
      else if (pick < 0.62) put(y, function (g) { iris(g, x, y, U, ss); }, 50 * U);
      else if (pick < 0.84) put(y, function (g) { moss(g, x, y, rr, rr * 0.74, ss); }, 50 * U);
      else put(y, function (g) { fern(g, x, y, U, ss); }, 40 * U);
    }
    // Bamboo at both edges, near the front.
    for (let i = 0; i < (L.phone ? 3 : 5); i += 1) [0, 1].forEach(function (r) {
      const x = r ? W - 4 - i * 11 : 4 + i * 11, h = (250 - i * 34) * U;
      put(L.H + 90, function (g) { bamboo(g, x, L.H + 60, h, (9 - i) * U, (r ? -1 : 1) * (0.03 + i * 0.035), true); }, 320);
    });
    return s;
  }

  // Plants and standing things of one strip, far to near. skip: a plant left out (it is being moved).
  // Returns the drawings, back to front, so that they can be done a few at a time.
  function upper(ctx, L, y0, y1, skip, x0, x1) {
    const U = L.U, all = [];
    L.beds.forEach(function (b) {
      b.slots.forEach(function (s) { if (s !== skip && s.y > y0 - 46 * U && s.y < y1 + 78 * U && !(s.x < x0 - 42 * U || s.x > x1 + 42 * U)) all.push({ y: s.y, s: s, script: b.plot.script }); });
      if (b.plot.kind === "empty" && b.y < y1 + 40 && b.y + b.h > y0 - 40) all.push({ y: b.y + b.h, sign: b });
    });
    L.scenery.stand.forEach(function (o) { if (o.y + 30 > y0 && o.y - o.r < y1) all.push({ y: o.y, f: o.draw }); });
    all.sort(function (a, b) { return a.y - b.y; });
    return all.map(function (o) { return function () {
      if (o.f) return o.f(ctx);
      ctx.save();
      if (o.sign) {
        ctx.translate(o.sign.x + o.sign.w / 2, o.sign.y + 53 * U);
        ctx.scale(U, U);
        sign(ctx, o.sign.plot.label);
      } else {
        ctx.translate(o.s.x, o.s.y);
        ctx.scale(U, U);
        plant(ctx, look(o.s, o.script));
      }
      ctx.restore();
    }; });
  }
  function look(s, script) {
    const it = s.it;
    return { u: it.u, kind: it.kind, stage: it.stage, droop: it.due ? 1 : 0, row: it.row, script: script, seed: hash(it.u), pic: PIC[it.u], hasPic: it.kind === "word" && hasPic(it.u) };
  }
  // The board on an empty bed: what will grow here next.
  function sign(ctx, u) {
    path(ctx, "M-8 2V-16M8 2V-16", null, "#5a3f2c", 2.4);
    ctx.fillStyle = "#8a633f";
    round(ctx, -16, -31, 32, 19, 3);
    ctx.fill();
    ctx.fillStyle = "#b98a58";
    round(ctx, -16, -32, 32, 17.5, 3);
    ctx.fill();
    ctx.globalAlpha = 0.62;
    text(ctx, u, 0, -23, u.length > 1 ? 11 : 13, "#3a2615", 800);
    ctx.globalAlpha = 1;
  }

  // The words' drawings as images, once each.
  const PIC = {}, BIG = {};
  function hasPic(u) { const P = window.LANGUAGE_HELL_WORD_PICS; return !!P && P.has(u); }
  function loadPics(list, big) {
    const into = big ? BIG : PIC, size = big ? 300 : 72;
    const P = window.LANGUAGE_HELL_WORD_PICS;
    if (!P) return Promise.resolve();
    return Promise.all(list.filter(function (u) { return !into[u] && P.has(u); }).map(function (u) {
      return new Promise(function (ok) {
        const im = new Image();
        im.onload = function () {
          // Kept as a bitmap: drawing an SVG again for every strip is slow.
          const c = document.createElement("canvas");
          c.width = c.height = size;
          c.getContext("2d").drawImage(im, 0, 0, size, size);
          into[u] = c;
          ok();
        };
        im.onerror = function () { ok(); };
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(P.get(u, "en", { quiet: true }).svg.replace('width="100%" height="100%"', 'width="108" height="108"'));
      });
    }));
  }

  // ==== the page ====================================================================================
  const STRIP = 300;
  let host = null, onNumbers = null, els = null, L = null, from = "", back = null, strips = [], paintJob = 0, flies = null, shown = null, round_ = null, resizeTimer = 0;
  const KANA = function () { return window.LANGUAGE_HELL_KANA; };
  function lang() { return host && host.lang ? host.lang() : "en"; }
  function t(key, vars) {
    let s = (TEXT[lang()] || TEXT.en)[key];
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(String(vars[k])); });
    return s;
  }
  function hero() { return host && host.hero ? host.hero() : null; }
  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function button(cls, label) {
    const b = el("button", cls);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    return b;
  }
  function still() {
    let calm = false;
    try { calm = window.localStorage.getItem(CALM_KEY) === "1"; } catch (err) { /* ignore */ }
    return calm || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  const CAN = '<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M20 15H45L48 42Q33 47 18 42Z" fill="#5fb7c9"/><path d="M20 15H31L30 44.500Q23 44 18 42Z" fill="#8bd5e0"/><path d="M19 33L5 15L9 12L20 24Z" fill="#4a9fb3"/><path d="M1 17L10 8L13 11L4 20Z" fill="#c4edf2"/><path d="M46 20Q61 20 57 32Q54 39 47.500 38" fill="none" stroke="#4a9fb3" stroke-width="4"/><path d="M22 15Q32 1 43 15" fill="none" stroke="#4a9fb3" stroke-width="3.600"/><ellipse cx="32.500" cy="15" rx="12.500" ry="2.800" fill="#2f7d92"/></svg>';
  const SPROUT = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40Q24 30 40 40Z" fill="#7a5638"/><path d="M24 37Q22 26 24 19" stroke="#1d6b48" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M24 21Q8 20 8 7Q23 6 24 21Z" fill="#1f7a50"/><path d="M24 18Q25 5 40 5Q41 19 24 18Z" fill="#2f9563"/></svg>';
  const SOUND = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.500q2 2.500 0 5M13 3.500q3.500 4.500 0 9" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>';

  let css = null;
  function style() {
    if (!css) css = new Promise(function (ok) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = SELF.replace("/js/language-hell-garden.js", "/css/language-hell-garden.css");
      l.onload = l.onerror = function () { ok(); };
      document.head.appendChild(l);
    });
    return css;
  }

  function build() {
    const root = el("div", "hell-overlay hell-gd");
    root.id = "overlay-garden";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "garden-title");
    root.innerHTML = '<h2 class="hell-gd-title" id="garden-title"></h2>' +
      '<div class="hell-gd-scroll"><div class="hell-gd-world"><div class="hell-gd-paint" aria-hidden="true"></div><div class="hell-gd-live" aria-hidden="true"></div><div class="hell-gd-plants"></div></div></div><div class="hell-gd-rain" aria-hidden="true"></div>' +
      '<div class="hell-gd-top"><button type="button" class="hell-gd-ring"><span></span></button><button type="button" class="hell-gd-x">✕</button></div>' +
      '<button type="button" class="hell-gd-go"><i></i><span></span></button>' +
      '<div class="hell-gd-card" hidden></div><div class="hell-gd-ask" hidden></div>';
    host.stage.appendChild(root);
    const q = function (s) { return root.querySelector(s); };
    els = { root: root, title: q(".hell-gd-title"), scroll: q(".hell-gd-scroll"), world: q(".hell-gd-world"), paint: q(".hell-gd-paint"), live: q(".hell-gd-live"), plants: q(".hell-gd-plants"), ring: q(".hell-gd-ring"), x: q(".hell-gd-x"), go: q(".hell-gd-go"), card: q(".hell-gd-card"), ask: q(".hell-gd-ask") };
    els.x.addEventListener("click", close);
    els.ring.addEventListener("click", function () { if (onNumbers) onNumbers(); });
    els.go.addEventListener("click", function () {
      if (els.go.dataset.go === "water") return water();
      hide();
      host.go(els.go.dataset.go);
    });
    let waiting = 0;
    // A tap on the open ground puts the slip away.
    els.world.addEventListener("click", function (e) { if (!e.target.closest("button")) closeCard(); });
    els.scroll.addEventListener("scroll", function () {
      if (waiting) return;
      waiting = setTimeout(function () { waiting = 0; if (L) { paintSoon(); fireflies(); } }, 90);
    }, { passive: true });
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        // A phone turned in the middle of a question: the close-up is laid out anew.
        if (isOpen() && round_ && round_.last && (round_.state === "ask" || round_.state === "shown")) { backdrop(round_.back); one(round_.last); }
        if (isOpen() && !rising) refit();
      }, 160);
    });
    root.addEventListener("keydown", onKey);
    document.addEventListener("keydown", function (e) { if (isOpen() && !root.inert && !root.contains(e.target)) onKey(e); });
  }

  function refit() { if (L && (els.scroll.clientWidth !== L.W || els.scroll.clientHeight > L.H)) grow(true); }
  // Lay the garden out from the save and paint it. keep: stay where the view is.
  // Everything at once: after a turn of the phone, or when plants came or went.
  function grow(keep) {
    if (shining) shining();
    rising = null;
    const g = rise(keep);
    while (!g.next().done);
    els.root.classList.remove("is-new");
    paintSoon();
  }
  // The garden laid out and its part in view painted, step by step; it may ask to wait (a promise).
  function* rise(keep) {
    const at = keep ? els.scroll.scrollTop / Math.max(1, L ? L.H : 1) : 0;
    const W = els.scroll.clientWidth, h = els.scroll.clientHeight;
    const plots = model(KANA(), hero(), Date.now());
    yield;
    const now = layout(plots, W, h);
    yield;
    now.scenery = yield* scenery(now);
    now.dpr = Math.min(2, window.devicePixelRatio || 1);
    L = now;
    els.world.style.height = L.H + "px";
    els.paint.textContent = "";
    strips = [];
    for (let y = 0; y < L.H; y += STRIP) strips.push({ y: y, h: Math.min(STRIP, L.H - y), done: false });
    els.scroll.scrollTop = at * L.H;
    yield;
    yield* beds();
    guests();
    yield;
    const seen = inView();
    yield loadPics([].concat.apply([], seen.map(wants)));
    for (let i = 0; i < seen.length; i += 1) while (!seen[i].done) { step(seen[i]); yield; }
    fireflies(true);
  }
  // The garden's opening: a little of rise() in every frame, so that nothing on the page stands still.
  // Hidden or grown anew meanwhile (rising is another one then), it ends with false.
  let rising = null;
  function steady(work, me) {
    return new Promise(function (ok) {
      const run = function () {
        if (rising !== me) return ok(false);
        const t0 = performance.now();
        let r;
        do r = work.next(); while (!r.done && !r.value && performance.now() - t0 < 9);
        if (r.done) ok(true);
        else if (r.value) r.value.then(function () { requestAnimationFrame(run); });
        else requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    });
  }
  function canvas(s, layer) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(L.W * L.dpr);
    c.height = Math.ceil(s.h * L.dpr);
    c.style.top = s.y + "px";
    c.style.width = L.W + "px";
    c.style.height = s.h + "px";
    c.className = layer;
    els.paint.appendChild(c);
    return c;
  }
  // The words of a strip whose pictures are not here yet.
  function wants(s) {
    const out = [];
    L.beds.forEach(function (b) { b.slots.forEach(function (p) { if (p.y > s.y - 46 * L.U && p.y < s.y + s.h + 78 * L.U && p.it.kind === "word" && !PIC[p.it.u] && hasPic(p.it.u)) out.push(p.it.u); }); });
    return out;
  }
  function* paint(s) {
    const g = canvas(s, "is-ground").getContext("2d", { alpha: false });
    g.setTransform(L.dpr, 0, 0, L.dpr, 0, -s.y * L.dpr);
    yield* ground(g, L, s.y, s.y + s.h);
    yield;
    const late = wants(s), mine = L;
    s.upper = canvas(s, "is-upper");
    const u = s.upper.getContext("2d");
    u.setTransform(L.dpr, 0, 0, L.dpr, 0, -s.y * L.dpr);
    yield* each(upper(u, L, s.y, s.y + s.h), 1, function (f) { f(); });
    s.done = true;
    // Scrolled here before its pictures came: they are put in as soon as they are here.
    if (late.length) loadPics(late).then(function () {
      if (L === mine) L.beds.forEach(function (b) { b.slots.forEach(function (p) { if (late.indexOf(p.it.u) >= 0) patch(p); }); });
    });
  }
  function step(s) {
    s.work = s.work || paint(s);
    s.work.next();
  }
  // ms: only as much of it as fits (a slow phone stays smooth), else all that is still missing.
  function paintStrip(s, ms) {
    const t0 = performance.now();
    while (!s.done && !(ms && performance.now() - t0 > ms)) step(s);
  }
  function inView() {
    const y0 = els.scroll.scrollTop - 40, y1 = y0 + els.scroll.clientHeight + 80;
    return strips.filter(function (s) { return s.y < y1 && s.y + s.h > y0; });
  }
  // One plant painted anew (or left out), and nothing beyond its own patch of ground.
  function patch(s, skip) {
    const U = L.U, x = s.x - 42 * U, y = s.y - 72 * U, w = 84 * U, h = 88 * U;
    strips.forEach(function (q) {
      if (!q.upper || q.y > y + h || q.y + q.h < y) return;
      if (!q.done) paintStrip(q);
      const u = q.upper.getContext("2d");
      u.save();
      u.setTransform(L.dpr, 0, 0, L.dpr, 0, -q.y * L.dpr);
      u.beginPath();
      u.rect(x, y, w, h);
      u.clip();
      u.clearRect(x, y, w, h);
      upper(u, L, y, y + h, skip ? s : null, x, x + w).forEach(function (f) { f(); });
      u.restore();
    });
  }
  // The strips in view at once, the others one at a time while nothing else happens.
  function paintSoon() {
    if (round_ || rising) return; // the close-up has all the time; stop() goes on with it
    inView().forEach(function (s) { paintStrip(s); });
    clearTimeout(paintJob);
    const y0 = els.scroll.scrollTop;
    const next = strips.filter(function (s) { return !s.done; }).sort(function (a, b) { return Math.abs(a.y - y0) - Math.abs(b.y - y0); })[0];
    if (!next) return;
    const run = function () {
      if (!isOpen() || strips.indexOf(next) < 0) return;
      const list = next.work || next.asked ? [] : wants(next);
      next.asked = true;
      if (list.length) return loadPics(list).then(function () { if (isOpen() && strips.indexOf(next) >= 0) paintSoon(); });
      if (!round_) paintStrip(next, 6);
      paintSoon();
    };
    paintJob = setTimeout(function () { if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 600 }); else run(); }, 24);
  }

  // A button over every plant, bed by bed; one of them is in the tab order, the arrows walk on.
  function* beds() {
    els.plants.textContent = "";
    const U = L.U;
    yield* each(L.beds.filter(function (b) { return b.slots.length; }), 1, function (b) {
      const g = el("div", "hell-gd-bed");
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", b.plot.kind === "kana" ? t("row", { u: b.plot.items[0].u }) : t(b.plot.kind));
      b.slots.forEach(function (s) {
        const c = CELL[b.plot.kind], n = button("hell-gd-plant" + (s.it.due ? " is-due" : ""), name(s.it));
        n.lang = "ja";
        n.tabIndex = -1;
        n.style.cssText = "left:" + (s.x - c[0] * U / 2).toFixed(1) + "px;top:" + (s.y - (c[1] - 4) * U).toFixed(1) + "px;width:" + (c[0] * U).toFixed(1) + "px;height:" + (c[1] * U).toFixed(1) + "px";
        n.addEventListener("click", function () { tap(s, n, b); });
        s.node = n;
        g.appendChild(n);
      });
      els.plants.appendChild(g);
    });
    const first = els.plants.querySelector(".is-due") || els.plants.querySelector("button");
    if (first) first.tabIndex = 0;
  }
  function sayAs(it) {
    const K = KANA();
    if (it.kind === "kana") return K.romajiOf(it.u);
    if (it.kind === "word") return K.wordRomaji(it.u);
    const kj = K.kanjiList().filter(function (e) { return e[0] === it.u; })[0];
    return kj ? kj[4].join(" / ") : "";
  }
  function meaning(it) {
    const K = KANA(), l = lang();
    if (l === "jp" || it.kind === "kana") return "";
    const list = it.kind === "word" ? K.WORDS : K.kanjiList(), e = list.filter(function (x) { return x[0] === it.u; })[0];
    return e ? (it.kind === "word" ? (l === "kr" ? e[2] : e[1]) : (l === "kr" ? e[3] : e[2])) : "";
  }
  function name(it) { return [it.u, sayAs(it), meaning(it), TEXT[lang()].st[it.stage], it.due ? t("thirsty") : ""].filter(Boolean).join(", "); }
  function sound(it) {
    if (host.unlock) host.unlock();
    return host.playUrl(urlOf(it));
  }
  function urlOf(it) { const K = KANA(); return it.kind === "kana" ? K.soundUrl(it.u) : K.wordSoundUrl(it.u); }
  function tap(s, node, b) {
    Array.prototype.forEach.call(els.plants.querySelectorAll('[tabindex="0"]'), function (n) { n.tabIndex = -1; });
    node.tabIndex = 0;
    if (s.it.due) return water({ u: s.it.u, kind: s.it.kind });
    if (firstVisit()) return els.go.click();
    sound(s.it);
    sway(s, b);
    card(s.it);
  }
  // What grows here, on a slip of paper where the large button was.
  function card(it) {
    els.card.textContent = "";
    els.card.appendChild(facts(it, sayAs(it)));
    const x = button("hell-gd-off", t("close"));
    x.textContent = "✕";
    x.addEventListener("click", function () { closeCard(); const n = els.plants.querySelector('[tabindex="0"]'); if (n) n.focus({ preventScroll: true }); });
    els.card.appendChild(x);
    els.card.hidden = false;
    els.go.hidden = true;
  }
  function closeCard() {
    els.card.hidden = true;
    els.card.textContent = "";
    els.go.hidden = false;
  }
  // The plant alone on a small canvas, so that it can move while the rest stays painted.
  function alone(s, b, size) {
    const U = L.U * (size || 1), c = document.createElement("canvas"), w = 84, up = 72, h = 88;
    c.width = Math.ceil(w * U * L.dpr);
    c.height = Math.ceil(h * U * L.dpr);
    c.style.width = w * U + "px";
    c.style.height = h * U + "px";
    const g = c.getContext("2d");
    g.setTransform(U * L.dpr, 0, 0, U * L.dpr, w / 2 * U * L.dpr, up * U * L.dpr);
    plant(g, look(s, b.plot.script));
    return { el: c, w: w * U, up: up * U };
  }
  function sway(s, b) {
    if (still() || shown) return;
    const a = alone(s, b), was = L;
    a.el.className = "hell-gd-sway";
    a.el.style.left = s.x - a.w / 2 + "px";
    a.el.style.top = s.y - a.up + "px";
    shown = a.el;
    patch(s, true);
    els.live.appendChild(a.el);
    setTimeout(function () {
      if (L === was) patch(s);
      a.el.remove();
      if (shown === a.el) shown = null;
    }, 1150);
  }

  // Today's guests: small drawings among the beds, each with one little thing it does when tapped.
  const GUEST = {
    cat: '<g class="breathe"><path d="M9 45Q5 32 18 28Q34 21 47 29Q56 35 53 45Q50 51 30 51Q12 51 9 45Z" fill="#f3e6d3"/><path d="M24 26Q34 22 43 27Q41 37 32 37Q24 35 24 26ZM49 33Q56 38 53 46L46 49Q43 40 49 33Z" fill="#dd8b4a"/></g><path class="tail" d="M52 45Q60 50 52 54Q42 57 32 53" fill="none" stroke="#dd8b4a" stroke-width="5" stroke-linecap="round"/><g class="nod"><path d="M8 35L9 24L17 29H22L29 24L30 36Q30 46 19 46Q8 46 8 35Z" fill="#f3e6d3"/><path d="M8 35L9 24L17 29Q15 35 8 35ZM11 29l1 3l2 -1.500Z" fill="#dd8b4a"/><path class="shut" d="M12 37q2.500 2.500 5 0M21 37q2.500 2.500 5 0" fill="none" stroke="#4a3028" stroke-width="1.500" stroke-linecap="round"/><g class="wake" fill="#4a3028"><circle cx="14.500" cy="37" r="2"/><circle cx="23.500" cy="37" r="2"/></g><path d="M18 40.500h2l-1 1.200Z" fill="#c96a5c"/></g>',
    heron: '<path d="M27 38V57M33 38V50L38 46" fill="none" stroke="#6b5a48" stroke-width="1.800" stroke-linecap="round"/><ellipse cx="27" cy="57" rx="9" ry="1.800" fill="#bfe0f0" opacity=".5"/><path d="M12 37Q19 22 35 25Q43 28 38 36Q30 43 12 37Z" fill="#dfe8f2"/><path d="M8 40Q18 27 34 30Q28 41 8 40Z" fill="#8fa3bd"/><g class="dip"><path d="M36 30Q45 24 39 15Q36 9 42 7" fill="none" stroke="#eef4fa" stroke-width="4.400" stroke-linecap="round"/><ellipse cx="43" cy="7.500" rx="4.200" ry="3.200" fill="#f5f9fd"/><path d="M46 6L59 9.500L46 10Z" fill="#e9a93c"/><path d="M41 5Q34 4 29 8" fill="none" stroke="#33415c" stroke-width="1.800" stroke-linecap="round"/><circle cx="44" cy="7" r="1" fill="#1c2436"/></g>',
    frog: '<ellipse cx="29" cy="53" rx="24" ry="6" fill="#2f7a58"/><path d="M29 53L50 49.500L52 53Z" fill="#12385f"/><path d="M40 47Q45 30 42 14" fill="none" stroke="#4f9a5c" stroke-width="2.400" stroke-linecap="round"/><path d="M14 19Q24 1 46 6Q58 10 58 21Q48 14 42 17Q30 12 14 19Z" fill="#6cc06f"/><path d="M42 16Q38 9 42 5M42 16Q50 11 55 15M42 16Q30 9 22 13" fill="none" stroke="#3f8d50" stroke-width="1.200"/><g class="hop"><path d="M12 49Q9 41 17 41M44 49Q47 41 38 41" fill="none" stroke="#58a94f" stroke-width="6" stroke-linecap="round"/><ellipse cx="28" cy="41" rx="14" ry="11" fill="#7ccb62"/><ellipse cx="28" cy="45" rx="9" ry="6.500" fill="#e6f3bd"/><circle cx="20.500" cy="30.500" r="5" fill="#7ccb62"/><circle cx="35.500" cy="30.500" r="5" fill="#7ccb62"/><circle cx="20.500" cy="30" r="3" fill="#fffdf0"/><circle cx="35.500" cy="30" r="3" fill="#fffdf0"/><circle cx="21" cy="30.300" r="1.600" fill="#22301c"/><circle cx="35" cy="30.300" r="1.600" fill="#22301c"/><path d="M20 38.500Q28 43 36 38.500" fill="none" stroke="#3b6b33" stroke-width="1.500" stroke-linecap="round"/></g>',
    tanuki: '<path d="M42 48Q58 50 56 38Q54 30 47 36Z" fill="#6e4c36"/><path d="M52 32.500Q57 34 56 41L50 40Z" fill="#3c2a22"/><ellipse cx="30" cy="42" rx="17" ry="14.500" fill="#8a6244"/><g class="drum"><ellipse cx="30" cy="44" rx="11.500" ry="10.500" fill="#f2dfbd"/></g><ellipse cx="21" cy="56" rx="6" ry="2.800" fill="#4a3428"/><ellipse cx="39" cy="56" rx="6" ry="2.800" fill="#4a3428"/><path class="arm-a" d="M15 36Q12 44 22 44" fill="none" stroke="#4a3428" stroke-width="5" stroke-linecap="round"/><path class="arm-b" d="M45 36Q48 44 38 44" fill="none" stroke="#4a3428" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="13" r="5" fill="#4a3428"/><circle cx="42" cy="13" r="5" fill="#4a3428"/><path d="M13 23Q14 10 30 10Q46 10 47 23Q44 34 30 34Q16 34 13 23Z" fill="#a57a55"/><path d="M14 23Q18 16 26 21Q24 29 17 28ZM46 23Q42 16 34 21Q36 29 43 28Z" fill="#3c2a22"/><circle cx="22" cy="22.500" r="1.900" fill="#fff"/><circle cx="38" cy="22.500" r="1.900" fill="#fff"/><ellipse cx="30" cy="27.500" rx="5" ry="4" fill="#f2dfbd"/><ellipse cx="30" cy="25.500" rx="2.200" ry="1.600" fill="#22171a"/><path d="M27 29q3 2 6 0" fill="none" stroke="#6b4630" stroke-width="1.200" stroke-linecap="round"/><path d="M30 10Q24 2 33 0Q42 3 30 10Z" fill="#5fae5a"/><path d="M30 10L34 2" stroke="#3b7d42" stroke-width="1"/>',
    mimo: '<g class="wing-l"><path d="M25 30Q17 40 11 37Q9 31 25 27Z" fill="#e3b9c9" stroke="#8a78ad" stroke-width="1"/><path d="M26 27C20 11 5 9 1 18C0 28 13 34 26 29Z" fill="#cdbfe6" stroke="#8a78ad" stroke-width="1.200"/><circle cx="11" cy="20.500" r="4.600" fill="#f3dba2"/><circle cx="11" cy="20.500" r="2.500" fill="#4a2d5e"/></g><g class="wing-r"><path d="M35 30Q43 40 49 37Q51 31 35 27Z" fill="#e3b9c9" stroke="#8a78ad" stroke-width="1"/><path d="M34 27C40 11 55 9 59 18C60 28 47 34 34 29Z" fill="#cdbfe6" stroke="#8a78ad" stroke-width="1.200"/><circle cx="49" cy="20.500" r="4.600" fill="#f3dba2"/><circle cx="49" cy="20.500" r="2.500" fill="#4a2d5e"/></g><path d="M24 28H36L43 56Q30 60 17 56Z" fill="#5b3a6e"/><path d="M28 28H32L35 58H25Z" fill="#7d5590"/><path d="M17 55.500Q30 60 43 55.500" fill="none" stroke="#e9c67f" stroke-width="2"/><path d="M27 12Q24 3 18 2M33 12Q36 3 42 2M24 6l-3.500 1M22 4l-3 2M36 6l3.500 1M38 4l3 2" fill="none" stroke="#8a6a4a" stroke-width="1.300" stroke-linecap="round"/><path d="M20 27Q22 22 30 23Q38 22 40 27Q36 32 30 31Q24 32 20 27Z" fill="#f3ead9"/><ellipse cx="30" cy="18" rx="8.500" ry="7.800" fill="#f3ead9"/><ellipse cx="26.500" cy="18" rx="1.900" ry="2.500" fill="#2a1838"/><ellipse cx="33.500" cy="18" rx="1.900" ry="2.500" fill="#2a1838"/><circle cx="27.100" cy="17" r=".7" fill="#fff"/><circle cx="34.100" cy="17" r=".7" fill="#fff"/><ellipse cx="23.700" cy="21.300" rx="1.500" ry=".8" fill="#eab0b4"/><ellipse cx="36.300" cy="21.300" rx="1.500" ry=".8" fill="#eab0b4"/><path d="M29 21.800q1 .8 2 0" fill="none" stroke="#7a4654" stroke-width=".9" stroke-linecap="round"/><g class="sip"><path d="M24 33Q24 39 28 38.500M36 33Q36 39 32 38.500" fill="none" stroke="#f3ead9" stroke-width="3.200" stroke-linecap="round"/><path d="M26 34.500H34L33 41H27Z" fill="#f8f3e8"/><ellipse cx="30" cy="34.500" rx="4" ry="1.200" fill="#b7793a"/><path class="steam" d="M28.500 32q-1.500 -2 0 -4M31.500 32q1.500 -2 0 -4" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7"/></g>'
  };
  function guests() {
    Array.prototype.forEach.call(els.world.querySelectorAll(".hell-gd-guest"), function (n) { n.remove(); });
    const list = guestsOf(KANA(), hero(), Date.now()), W = L.W, U = L.U, ph = L.phone, S = L.scenery;
    els.root.classList.toggle("is-rain", list.indexOf("frog") >= 0);
    const swim = L.stream.filter(function (o) { return o.y > L.HZ + (ph ? 150 : 170); })[0] || L.stream[4];
    const at = {
      // [middle, foot, size]
      cat: [S.warm.x + S.warm.k, S.warm.y - 50 * S.warm.k, 46 * S.warm.k],
      heron: [moonX(W) - (ph ? 62 : 132), L.HZ + (ph ? 32 : 42), ph ? 44 : 62],
      frog: [swim.x, swim.y + 14 * U, ph ? 40 : 58],
      tanuki: [ph ? W * 0.47 : W < 1000 ? W * 0.72 : S.warm.x + 84, L.HZ + (ph ? 48 : 62), ph ? 42 : 58],
      mimo: [S.house.x + (ph ? 58 : 98), S.house.y + (ph ? 9 : 16), ph ? 46 : 68]
    };
    list.forEach(function (id) {
      const p = at[id], b = button("hell-gd-guest is-" + id, t("guest")[id]);
      b.innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true">' + GUEST[id] + "</svg>";
      b.style.cssText = "left:" + (p[0] - p[2] / 2) + "px;top:" + (p[1] - p[2]) + "px;width:" + p[2] + "px;height:" + p[2] + "px";
      b.addEventListener("click", function () {
        b.classList.remove("is-hi");
        void b.offsetWidth;
        b.classList.add("is-hi");
        clearTimeout(b.hi);
        b.hi = setTimeout(function () { b.classList.remove("is-hi"); }, 1600);
      });
      els.world.appendChild(b);
    });
  }

  // Fireflies: one waits on each thirsty plant in view, a few wander; glints on the water and the lamps'
  // breath. All CSS, at most 34 elements, moved to what is in view after a scroll.
  function fireflies(fresh) {
    if (fresh || !flies) { flies = {}; els.live.textContent = ""; shown = null; }
    const y0 = els.scroll.scrollTop - 60, y1 = y0 + els.scroll.clientHeight + 120;
    const want = {};
    const add = function (key, cls, x, y, max) {
      const n = Object.keys(want).filter(function (k) { return k.charAt(0) === key.charAt(0); }).length;
      if (n < max && y > y0 && y < y1) want[key] = [cls, x, y];
    };
    L.beds.forEach(function (b) { b.slots.forEach(function (s) { if (s.it.due) add("d" + s.it.kind + s.it.u, "is-fly", s.x + 7 * L.U, s.y - 48 * L.U, 14); }); });
    const seed = firstVisit() && L.beds[0] && L.beds[0].slots[0];
    if (seed) add("d-first", "is-fly", seed.x - 5 * L.U, seed.y - 22 * L.U, 1);
    L.scenery.ripples.forEach(function (r, i) { if (i % 3 === 0) add("g" + i, "is-glint", r.x, r.y, 9); });
    L.scenery.lamps.forEach(function (r, i) { add("l" + i, "is-lamp", r.x, r.y, 4); });
    const q = rng(Math.floor(Math.max(0, y0) / 300) + 3);
    for (let i = 0; i < 7; i += 1) add("w" + Math.floor(Math.max(0, y0) / 300) + "-" + i, "is-wander", L.W * (0.08 + q() * 0.84), Math.max(L.HZ + 30, y0 + 60) + q() * (y1 - y0 - 160), 7);
    Object.keys(flies).forEach(function (k) { if (!want[k]) { flies[k].remove(); delete flies[k]; } });
    Object.keys(want).forEach(function (k) {
      if (flies[k]) return;
      const w = want[k], n = el("i", w[0]), h = hash(k);
      n.style.left = w[1].toFixed(1) + "px";
      n.style.top = w[2].toFixed(1) + "px";
      n.style.animationDelay = -(h % 5000) + "ms";
      els.live.appendChild(flies[k] = n);
    });
  }

  // Nothing planted yet: one seed waits with a light on it, and every way leads to the first lesson.
  function firstVisit() {
    const k = hero().kana || {}, p = k.p || {};
    return !Object.keys(k.w || {}).length && !Object.keys(p).some(function (u) { return p[u] && (p[u].s || p[u].k); });
  }
  function head() {
    const K = KANA(), P = window.LANGUAGE_HELL_PROGRESS, g = P.goalOf(hero(), K.dayKey(Date.now()), K.dayKey(Date.now(), 1), K.GOAL);
    els.title.textContent = t("title");
    els.x.setAttribute("aria-label", t("close"));
    els.ring.style.setProperty("--f", (100 * g.n / g.m).toFixed(1) + "%");
    els.ring.classList.toggle("is-done", g.done);
    els.ring.firstChild.textContent = g.done ? "✓" : g.n + "/" + g.m;
    els.ring.setAttribute("aria-label", t("numbers") + ". " + t("goal", { n: g.n, m: g.m }));
    const p = K.progress(), due = p.due || p.frontier < 0 ? roundOf(K, hero(), Date.now()).length : 0;
    els.go.dataset.go = due ? "water" : "kana-lesson";
    els.go.firstChild.innerHTML = due ? CAN : SPROUT;
    const first = firstVisit(), what = p.frontier >= 0 ? K.ROWS[p.frontier].units[0] : "";
    els.go.lastChild.textContent = first ? what : due ? t("water") + " " + due : (t("plant") + " " + what).trim();
    els.go.setAttribute("aria-label", first ? t("plant") + " " + what : els.go.lastChild.textContent);
    els.go.classList.toggle("is-first", first);
  }

  // ==== watering ====================================================================================
  function water(first) {
    if (round_) return;
    if (rising) { rising.end.then(function (ok) { if (ok) water(first); }); return; }
    const K = KANA();
    let list = roundOf(K, hero(), Date.now());
    if (first) list = [first].concat(list.filter(function (q) { return q.u !== first.u || q.kind !== first.kind; })).slice(0, ROUND);
    if (!list.length) return;
    closeCard();
    round_ = { list: list, i: 0, n: list.length, done: [], right: 0, way: "", met: goalMet() };
    clearTimeout(paintJob);
    els.ask.hidden = false;
    els.ask.textContent = "";
    els.root.classList.add("is-asking");
    els.ask.innerHTML = '<canvas class="hell-gd-back" aria-hidden="true"></canvas><canvas class="hell-gd-one" aria-hidden="true"></canvas><div class="hell-gd-drops" role="img"></div>' +
      '<div class="hell-gd-stage"><div class="hell-gd-cue"></div><div class="hell-gd-pour" aria-hidden="true"></div><p class="hell-gd-typed" aria-hidden="true"></p></div>' +
      '<div class="hell-gd-foot"><p class="hell-gd-say" role="status"></p><div class="hell-gd-picks"></div></div>';
    const q = function (s) { return els.ask.querySelector(s); };
    Object.assign(round_, { back: q(".hell-gd-back"), drops: q(".hell-gd-drops"), one: q(".hell-gd-one"), cue: q(".hell-gd-cue"), pour: q(".hell-gd-pour"), typed: q(".hell-gd-typed"), say: q(".hell-gd-say"), picks: q(".hell-gd-picks"), stage: q(".hell-gd-stage") });
    for (let i = 0; i < list.length; i += 1) round_.drops.appendChild(el("i"));
    round_.x = button("hell-gd-x", t("close"));
    round_.x.textContent = "✕";
    round_.x.addEventListener("click", stop);
    els.ask.appendChild(round_.x);
    round_.say.textContent = t("sound");
    backdrop(round_.back);
    const R = round_;
    const pics = list.map(picWord).filter(Boolean);
    Promise.all([loadPics(pics, true), loadPics(pics)]).then(function () { if (round_ === R) ask(); });
  }
  // The word whose drawing shows what q means ("" for none): its own, or its kanji's reading.
  function picWord(q) {
    const u = q.kind === "word" ? q.u : q.kind === "kanji" ? KANA().kanjiList().filter(function (e) { return e[0] === q.u; })[0][1] : "";
    return u && hasPic(u) ? u : "";
  }
  const can = {
    get muted() { return !!(host.muted && host.muted()); },
    clip: function (u, kind) { return KANA().hasClip(urlOf({ u: u, kind: kind })); },
    pic: function (u, kind) { return !!picWord({ u: u, kind: kind }); }
  };
  // Close up: the plant before a great moon.
  function backdrop(c) {
    const W = els.ask.clientWidth, H = els.ask.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * d;
    c.height = H * d;
    c.style.width = W + "px";
    c.style.height = H + "px";
    const g = c.getContext("2d", { alpha: false }), q = rng(12);
    g.scale(d, d);
    const S = round_.stage.getBoundingClientRect(), O = els.ask.getBoundingClientRect();
    // In a low window the answers stand beside the plant, not under it: the middle is the stage's.
    const foot = S.bottom - O.top - (W < 700 ? 60 : 50), room = foot - (S.top - O.top), mx = S.left - O.left + S.width / 2, r = Math.min(S.width * 0.39, room * 0.42), my = foot - r * 1.22;
    round_.k = Math.min(room / 66, S.width / 66, 6.6);
    round_.mx = mx;
    round_.wide = S.width;
    const cue = r * 1.16;
    round_.cue.style.cssText = "width:" + cue + "px;height:" + cue + "px;left:" + (S.width / 2 - cue / 2) + "px;top:" + (my - (S.top - O.top) - cue / 2) + "px";
    round_.pour.style.top = foot - (S.top - O.top) - 60 * round_.k + "px";
    round_.pour.style.left = S.width / 2 + 10 * round_.k + "px";
    round_.foot = foot;
    g.fillStyle = lin(g, 0, 0, 0, foot + 20, ["#060a20", "#132052", "#2f5387", "#5d8ba6"]);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i += 1) { const s = q() < 0.15 ? 1.3 : 0.7; oval(g, q() * W, q() * foot * 0.8, s, s, "rgba(230,238,255," + (0.2 + q() * 0.6).toFixed(2) + ")"); }
    blob(g, mx, my, r * 2.7, r * 2.5, "255,240,200", 0.5);
    moon(g, mx, my, r);
    [[0.94, 44, "#33587b"], [1, 24, "#234a5f"]].forEach(function (h, j) {
      g.beginPath();
      g.moveTo(0, foot + 30);
      for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, foot - h[1] * (0.6 + 0.5 * Math.sin(x / 118 + j * 2.1) * Math.sin(x / 47 + j)) + 4);
      g.lineTo(W, foot + 30);
      g.fillStyle = h[2];
      g.globalAlpha = 0.85;
      g.fill();
      g.globalAlpha = 1;
    });
    g.beginPath();
    g.moveTo(0, foot + 10);
    g.quadraticCurveTo(W * 0.5, foot - 26, W, foot + 12);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.fillStyle = lin(g, 0, foot - 16, 0, H, [[0, "#3c8069"], [0.12, "#235a50"], [0.5, "#133b3c"], [1, "#0a2329"]]);
    g.fill();
    for (let i = 0; i < 16; i += 1) blob(g, q() * W, foot + 14 + q() * (H - foot), 90 + q() * 160, 22 + q() * 26, "90,170,130", 0.12);
    for (let i = 0; i < W / 9; i += 1) { const x = q() * W, k = 0.8 + q() * 0.7; if (Math.abs(x - mx) > 44) tuft(g, x, foot + 2 + q() * 20 - (1 - Math.pow((x - W / 2) / (W / 2), 2)) * 10, k, q, q() < 0.5); }
    [0, 1].forEach(function (s) { for (let i = 0; i < (W > 700 ? 4 : 2); i += 1) bamboo(g, s ? W - i * 15 : i * 15, H, H * (0.98 - i * 0.17), 9 - i * 1.5, (s ? -1 : 1) * (0.004 + i * 0.022), true); });
    if (W > 700 && H > 480) { tree(g, W * 0.17, foot + 16, 1.7, "pine", 4); tree(g, W * 0.84, foot + 16, 1.6, "cherry", 8); }
  }
  function one(v) {
    round_.last = v;
    // v: { stage, droop, pop, flash }
    const d = Math.min(2, window.devicePixelRatio || 1), c = round_.one, W = els.ask.clientWidth, top = 0, h = els.ask.clientHeight;
    if (c.width !== Math.ceil(W * d) || c.height !== Math.ceil(h * d)) { c.width = Math.ceil(W * d); c.height = Math.ceil(h * d); c.style.width = W + "px"; c.style.height = h + "px"; }
    const g = c.getContext("2d");
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, h);
    const now = round_.now, k = round_.k * (v.pop || 1);
    if (v.flash) blob(g, round_.mx, round_.foot - top - 26 * round_.k, 60 * round_.k, 60 * round_.k, "255,244,190", v.flash);
    g.translate(round_.mx, round_.foot - top + 4);
    if (now.kind === "kanji" && !v.hidden) {
      oval(g, 0, 2, 30 * round_.k, 9 * round_.k, "#0a2340");
      oval(g, 0, 3, 28 * round_.k, 8 * round_.k, lin(g, 0, -20, 0, 30, ["#1f5788", "#143c66"]));
    } else mound(g, round_.k);
    if (v.hidden) return;
    g.scale(k, k);
    plant(g, { u: now.u, kind: now.kind, stage: v.stage, droop: v.droop, row: now.row, script: now.script, seed: hash(now.u), pic: BIG[now.u] || PIC[now.u], hasPic: now.kind === "word" && hasPic(now.u) });
  }
  // The plant's own patch of earth, close up: soil, moss, a few stones, grass in front.
  function mound(g, k) {
    const q = rng(6);
    g.save();
    g.scale(k, k);
    oval(g, 0, 2.6, 25, 6, "rgba(3,16,20,0.4)");
    oval(g, 0, 1.4, 22, 5, lin(g, 0, -4, 0, 7, ["#80603f", "#4d3827"]));
    for (let i = 0; i < 46; i += 1) { const a = q() * TAU, v = Math.sqrt(q()) * 0.94; oval(g, Math.cos(a) * v * 21, 1.4 + Math.sin(a) * v * 4.6, 0.4 + q() * 0.5, 0.25 + q() * 0.3, q() < 0.5 ? "rgba(30,20,14,0.45)" : "rgba(186,148,104,0.45)"); }
    for (let i = 0; i < 17; i += 1) { const a = -0.25 + i / 16 * (Math.PI + 0.5); stone(g, Math.cos(a) * 23, 1.4 + Math.sin(a) * 5.4, 1.7 + q() * 0.9, i * 4 + 1, 0.7); }
    for (let i = 0; i < 9; i += 1) tuft(g, (q() - 0.5) * 52, 7.4 + q() * 1.6, 0.26 + q() * 0.14, q, q() < 0.6);
    g.restore();
  }
  function stageNow(q) { const k = hero().kana || {}; return q.kind === "word" ? stageOfWord((k.w || {})[q.u]) : stageOf((k.p || {})[q.u]); }
  function ask() {
    const R = round_, K = KANA(), q = R.list[R.i];
    const row = q.kind === "kana" ? K.ROWS.findIndex(function (r) { return r.units.indexOf(q.u) >= 0; }) : 0;
    const way = R.way = wayOf(q, can, R.way);
    R.now = { u: q.u, kind: q.kind, row: row, script: q.kind === "kana" ? K.ROWS[row].script : "", stage: stageNow(q), way: way };
    R.state = "ask";
    R.typedText = "";
    R.typed.textContent = "";
    els.ask.className = "hell-gd-ask is-" + way;
    R.pour.textContent = "";
    R.cue.textContent = "";
    drops();
    one({ stage: R.now.stage, droop: way === "sound" ? 1 : 0, hidden: way !== "sound" });
    R.say.textContent = t(way === "hear" ? "which" : way === "picture" ? "pic" : q.kind === "kana" ? "sound" : "read");
    R.picks.className = "hell-gd-picks is-" + way;
    R.picks.textContent = "";
    if (way === "hear") {
      const b = button("hell-gd-speak", t("hear"));
      b.innerHTML = SOUND + "<i></i><i></i>";
      b.addEventListener("click", function () { sound(R.now); });
      R.cue.appendChild(b);
      sound(R.now);
    } else if (way === "picture") {
      const f = el("div", "hell-gd-show");
      f.innerHTML = window.LANGUAGE_HELL_WORD_PICS.get(picWord(q), lang()).svg;
      R.cue.appendChild(f);
    }
    // A young word's plant carries nothing to read yet: the word stands on the moon.
    if (way === "sound" && q.kind === "word" && R.now.stage < 3) {
      const w = el("b", "hell-gd-write" + (Array.from(q.u).length > 4 ? " is-long" : ""), q.u);
      w.lang = "ja";
      R.cue.appendChild(w);
    }
    // The answers: sounds, or plants (one of them is the right one).
    if (way === "sound") {
      R.answer = q.kind === "kana" ? K.romajiOf(q.u) : q.kind === "word" ? K.wordRomaji(q.u) : readingOf(q.u);
      (q.kind === "kana" ? soundChoices(K, q.u) : q.kind === "word" ? wordChoices(K, hero(), q.u) : readChoices(K, q.u)).forEach(function (c) { pick(c, c); });
    } else {
      R.answer = q.u;
      plantChoices(K, hero(), q).forEach(function (u) { pick(u, u, way === "hear"); });
    }
    // One size for all four: that of the longest.
    const big = ["is-long", "is-mid"].filter(function (c) { return R.picks.querySelector("." + c); })[0];
    if (big) R.picks.querySelectorAll("span").forEach(function (n) { n.className = big; });
    if (way === "sound") {
      R.stage.setAttribute("role", "img");
      R.stage.setAttribute("aria-label", q.u);
      R.stage.lang = "ja";
    } else {
      R.stage.removeAttribute("role");
      R.stage.removeAttribute("aria-label");
      R.stage.removeAttribute("lang");
    }
    // Not on the first choice: a ring there would look like a hint. The keys work from here.
    R.stage.tabIndex = -1;
    R.stage.focus({ preventScroll: true });
  }
  function readingOf(u) { return KANA().kanjiList().filter(function (e) { return e[0] === u; })[0][1]; }
  function pick(v, label, grown) {
    const R = round_, b = button("hell-gd-pick" + (grown ? " is-plant" : ""), grown ? label : ""), n = Array.from(label).length + (/[a-z]/.test(label) ? 0 : 1);
    if (/[^a-z' -]/i.test(label)) b.lang = "ja";
    b.dataset.v = v;
    b.dataset.n = String(R.picks.children.length + 1);
    if (!grown) {
      b.appendChild(el("span", n > 7 ? "is-long" : n > 4 ? "is-mid" : "", label));
    } else {
      const c = document.createElement("canvas"), d = Math.min(2, window.devicePixelRatio || 1), w = 120, h = 104, g = c.getContext("2d"), now = R.now, k = now.kind === "kanji" ? [2.1, 2.1, 1.85, 1.55][Math.min(3, Array.from(v).length)] : 1.72;
      c.width = w * d;
      c.height = h * d;
      c.style.cssText = "width:" + w + "px;height:" + h + "px";
      g.setTransform(k * d, 0, 0, k * d, w / 2 * d, (now.kind === "kanji" ? 84 : 98) * d);
      const row = KANA().ROWS.findIndex(function (r) { return r.units.indexOf(v) >= 0; });
      const o = { u: v, kind: now.kind, stage: 3, droop: 0, row: Math.max(0, row), script: row >= 0 ? KANA().ROWS[row].script : "", seed: hash(v), hasPic: now.kind === "word" && hasPic(v) };
      const draw = function () { g.clearRect(-99, -99, 198, 198); o.pic = BIG[v] || PIC[v]; plant(g, o); };
      draw();
      if (o.hasPic && !o.pic) loadPics([v], true).then(draw);
      b.appendChild(c);
    }
    b.addEventListener("click", function () { answer(v === R.answer, b); });
    R.picks.appendChild(b);
  }
  function drops() {
    const R = round_;
    Array.prototype.forEach.call(R.drops.children, function (n, i) { n.className = i < R.right ? "is-full" : ""; });
    R.drops.setAttribute("aria-label", t("of", { i: R.right, m: R.n }));
  }
  function answer(ok, b) {
    const R = round_;
    if (!R || R.state !== "ask") return;
    const K = KANA(), now = R.now;
    if (now.kind === "word") K.scoreWord(now.u, ok, false);
    else K.score(now.u, ok);
    if (host.save) host.save();
    if (host.sfx) host.sfx(ok ? "right" : "miss");
    if (b) b.classList.add(ok ? "is-right" : "is-wrong");
    Array.prototype.forEach.call(R.picks.children, function (n) { if (n.dataset.v === R.answer) n.classList.add("is-right"); });
    sound(now);
    R.cue.textContent = "";
    R.typed.textContent = "";
    const says = now.kind === "kana" ? K.romajiOf(now.u) : now.kind === "word" ? K.wordRomaji(now.u) : readingOf(now.u);
    if (!ok) {
      R.state = "shown";
      R.list.push({ u: now.u, kind: now.kind });
      one({ stage: now.stage, droop: 1 });
      els.ask.classList.add("is-shown");
      R.say.textContent = t("answer", { a: now.way === "sound" ? R.answer : now.u });
      help(now, says);
      return;
    }
    R.state = "right";
    R.right += 1;
    const to = stageNow(now);
    R.done.push({ u: now.u, kind: now.kind, row: now.row, script: now.script, a: now.stage, z: to });
    R.say.textContent = t("right") + "! " + now.u + " " + says;
    els.ask.classList.add("is-right");
    drops();
    grewUp(now.stage, to).then(function () { if (round_ === R && R.state === "right") next(); });
  }
  // The can tips, the plant drinks, stands up, and may turn into its next self.
  function grewUp(a, z) {
    const R = round_;
    if (still()) {
      one({ stage: z, droop: 0 });
      return wait(1300);
    }
    R.pour.innerHTML = CAN + new Array(9).join("<i></i>");
    const t0 = performance.now(), D = 2300, ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    return new Promise(function (ok) {
      const step = function (ts) {
        if (round_ !== R || R.state !== "right") return ok();
        const q = Math.min(1, (ts - t0) / D);
        const up = ease((q - 0.2) / 0.36), turn = (q - 0.56) / 0.22;
        const bounce = up < 1 ? 1 + 0.03 * Math.sin(up * Math.PI) : 1;
        const grew = z > a && turn > 0;
        one({ stage: grew && turn > 0.35 ? z : a, droop: 1 - up, pop: grew ? (turn < 0.35 ? 1 - 0.16 * turn / 0.35 : 0.84 + 0.16 * (1 + 2.4 * Math.pow(Math.min(1, (turn - 0.35) / 1.1) - 1, 3) + 1.4 * Math.pow(Math.min(1, (turn - 0.35) / 1.1) - 1, 2))) : bounce, flash: grew ? 0.8 * Math.max(0, 1 - Math.abs(turn - 0.35) / 0.8) : 0 });
        if (q < 1) requestAnimationFrame(step);
        else ok();
      };
      requestAnimationFrame(step);
    });
  }
  // A thing's drawing, itself, its sound, and one line: its memory line or its meaning.
  function facts(it, says) {
    const box = el("div", "hell-gd-help");
    const W = window.LANGUAGE_HELL_WORD_PICS, P = it.kind === "kana" ? window.LANGUAGE_HELL_KANA_PICS : window.LANGUAGE_HELL_KANJI_PICS;
    const word = picWord(it), chars = word || !P || it.kind === "word" ? [] : it.kind === "kana" ? [it.u].filter(P.has) : P.chars(it.u).slice(0, 2);
    if (word) { const f = el("div", "hell-gd-pic"); f.innerHTML = W.get(word, "en", { quiet: true }).svg; box.appendChild(f); }
    chars.forEach(function (c) { const f = el("div", "hell-gd-pic is-char"); f.appendChild(P.make(c).el); box.appendChild(f); });
    const say = el("div", "");
    const w = el("p", "hell-gd-word");
    w.appendChild(el("b", Array.from(it.u).length > 4 ? "is-long" : "", it.u));
    w.firstChild.lang = "ja";
    w.appendChild(el("span", "", says));
    say.appendChild(w);
    const line = it.kind === "kana" ? (chars.length ? P.line(it.u, lang()) : "") : meaning(it) || (chars.length === 1 ? P.line(chars[0], lang()) : "");
    if (line) say.appendChild(el("p", "", line));
    box.appendChild(say);
    if (urlOf(it) && !can.muted) {
      const hear = button("hell-gd-hear", t("hear"));
      hear.innerHTML = SOUND;
      hear.addEventListener("click", function () { sound(it); });
      box.appendChild(hear);
    }
    return box;
  }
  // After a miss: the thing again with its drawing and its line, until the player goes on.
  function help(now, says) {
    const R = round_, box = facts(now, says);
    const go = button("quiz-btn primary hell-gd-next");
    go.textContent = t("next");
    go.addEventListener("click", next);
    R.picks.className = "hell-gd-picks is-help";
    R.picks.textContent = "";
    R.picks.appendChild(box);
    R.picks.appendChild(go);
    go.focus({ preventScroll: true });
  }
  function next() {
    const R = round_;
    if (!R) return;
    R.i += 1;
    if (R.i < R.list.length) ask();
    else finish();
  }
  // All that drank, together before the moon: each stands up and grows, then the stone lamps light.
  function finish() {
    const R = round_, W = els.ask.clientWidth, h = els.ask.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), g = R.one.getContext("2d");
    R.state = "end";
    R.now = null;
    els.ask.className = "hell-gd-ask is-end";
    R.pour.textContent = "";
    R.cue.textContent = "";
    R.typed.textContent = "";
    R.stage.setAttribute("role", "img");
    R.stage.setAttribute("aria-label", R.done.map(function (x) { return x.u; }).join(" "));
    R.say.textContent = t("done");
    const P = window.LANGUAGE_HELL_PROGRESS, K = KANA(), goal = P.goalOf(hero(), K.dayKey(Date.now()), K.dayKey(Date.now(), 1), K.GOAL);
    R.picks.className = "hell-gd-picks is-help";
    R.picks.textContent = "";
    const dial = el("div", "hell-gd-ring is-big" + (goal.done ? " is-done" : ""));
    dial.style.setProperty("--f", 100 * goal.n / goal.m + "%");
    dial.appendChild(el("span", "", goal.done ? "✓" : goal.n + "/" + goal.m));
    dial.setAttribute("role", "img");
    dial.setAttribute("aria-label", t("goal", { n: goal.n, m: goal.m }));
    const go = button("quiz-btn primary hell-gd-next");
    go.textContent = t("next");
    go.addEventListener("click", stop);
    R.picks.appendChild(dial);
    R.picks.appendChild(go);
    go.focus({ preventScroll: true });
    // Two rows on a phone, the back one a little higher and between those in front.
    const w = R.wide, mx = R.mx, n = R.done.length, room = Math.min(w - 24, 1120), rows = n > 5 && w < 700 ? 2 : 1, per = Math.ceil(n / rows), k = Math.min(room / (per * 41 + (rows > 1 ? 20 : 0)), 3.4, R.foot / 150);
    const spots = R.done.map(function (x, i) {
      const r = rows - 1 - Math.floor(i / per), m = r ? per : n - per * (rows - 1), q = i % per;
      return { x: mx + (q - (m - 1) / 2) * 41 * k + (rows > 1 ? (r ? -9 : 9) * k : 0), y: R.foot + 6 - r * 47 * k + (q % 2) * 5 * k, i: i, it: x };
    });
    const D = 1500 + n * 130, t0 = performance.now(), ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const draw = function (ms) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, W, h);
      if (rows > 1) {
        const top = R.foot - 47 * k - 34;
        g.beginPath();
        g.moveTo(0, top + 16);
        g.quadraticCurveTo(mx, top - 22, W, top + 16);
        g.lineTo(W, R.foot + 40);
        g.lineTo(0, R.foot + 40);
        g.fillStyle = lin(g, 0, top - 4, 0, R.foot + 40, ["#3d7c6c", "#2a6458", "rgba(31,84,76,0)"]);
        g.fill();
      }
      if (R.done.some(function (x) { return x.kind === "kanji"; })) spots.forEach(function (s) { if (s.it.kind === "kanji") { oval(g, s.x, s.y, 23 * k, 8 * k, "#0a2340"); oval(g, s.x, s.y + k, 21 * k, 7 * k, "#1b4f7f"); } });
      const on = ease((ms - 300 - n * 130) / 700), lx = Math.min(w / 2 - 26, room / 2 + 40), ly = R.foot + 26;
      if (w > 700) [-1, 1].forEach(function (s) { lamp(g, mx + s * lx, ly, 2, on); });
      else [-1, 1].forEach(function (s) { lamp(g, mx + s * (w / 2 - 30), R.foot - (rows - 1) * 47 * k - 14, 1.15, on); });
      spots.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (s) {
        const v = (ms - 250 - s.i * 130) / 700, up = ease(v), pop = v > 0.5 && v < 1.4 ? 1 + 0.13 * Math.sin((v - 0.5) / 0.9 * Math.PI) : 1;
        g.save();
        g.translate(s.x, s.y);
        g.scale(k * pop, k * pop);
        plant(g, { u: s.it.u, kind: s.it.kind, stage: v > 0.6 ? s.it.z : s.it.a, droop: 0.6 * (1 - up), row: s.it.row, script: s.it.script, seed: hash(s.it.u), pic: BIG[s.it.u] || PIC[s.it.u], hasPic: s.it.kind === "word" && hasPic(s.it.u) });
        g.restore();
      });
    };
    if (still()) return draw(1e6);
    const step = function (ts) {
      if (round_ !== R) return;
      draw(ts - t0);
      if (ts - t0 < D) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // Back to the garden. After a whole round it shows once what the water did: from the lowest of them
  // up, the view goes to where they stand and one after the other lights up in its new self.
  function stop() {
    const R = round_, done = R.state === "end" ? R.done : [];
    round_ = null;
    const list = refresh(done);
    if (done.length) shine(list, done, !R.met && goalMet());
    els.ask.hidden = true;
    els.ask.textContent = "";
    els.root.classList.remove("is-asking");
    head();
    paintSoon();
    els.go.focus({ preventScroll: true });
  }
  // The painted garden brought up to date. Those that drank in this round keep their old look until
  // the light comes to them; they are returned as [{ s: slot, b: bed, it: its new self }].
  function refresh(done) {
    const now = {}, late = {}, out = [], other = [];
    const key = function (it) { return it.kind + it.u; };
    const M = model(KANA(), hero(), Date.now());
    let n = 0;
    M.forEach(function (p) { p.items.forEach(function (it) { now[key(it)] = it; n += 1; }); });
    done.forEach(function (x) { late[key(x)] = true; });
    const have = [].concat.apply([], L.beds.map(function (b) { return b.slots; }));
    const same = els.scroll.clientWidth === L.W && have.length === n && have.every(function (s) { return now[key(s.it)]; }) && L.beds.length === M.length;
    if (!same) grow(true);
    L.beds.forEach(function (b) { b.slots.forEach(function (s) {
      const it = now[key(s.it)];
      if (late[key(it)]) out.push({ s: s, b: b, it: it });
      else if (it.stage !== s.it.stage || it.due !== s.it.due) { s.it = it; other.push(s); }
    }); });
    other.forEach(function (s) { patch(s); });
    if (same) guests();
    return out;
  }
  function renew(o) {
    o.s.it = o.it;
    patch(o.s);
    o.s.node.classList.toggle("is-due", !!o.it.due);
    o.s.node.setAttribute("aria-label", name(o.it));
  }
  function goalMet() {
    const K = KANA(), g = (hero().kana || {}).dg || {};
    return g.l === K.dayKey(Date.now());
  }
  let shining = null; // ends the walk at once
  function shine(list, done, tea) {
    const h = els.scroll.clientHeight, end = L.H - h, stops = [];
    const grew = function (o) { return done.some(function (x) { return x.u === o.it.u && x.kind === o.it.kind && x.z > x.a; }); };
    // Views from the bottom up, each with all that fits above the large button; at most three of them.
    list.sort(function (a, b) { return b.s.y - a.s.y || a.s.x - b.s.x; }).forEach(function (o) {
      const last = stops[stops.length - 1];
      if (last && o.s.y - 60 * L.U > last.low - h * 0.72) last.all.push(o);
      else stops.push({ low: o.s.y, all: [o] });
    });
    stops.forEach(function (v) {
      const high = v.all[v.all.length - 1].s.y;
      v.top = Math.max(0, Math.min(end, (v.low + high) / 2 - 25 * L.U - h * 0.42));
      v.n = v.all.length + 2 * v.all.filter(grew).length;
    });
    const views = stops.filter(function (v, i) {
      // Two that come to rest at nearly the same place (the garden's end) are one.
      const near = stops.slice(0, i).filter(function (w) { return !w.gone && Math.abs(w.top - v.top) < 60; })[0];
      if (near) { near.all = near.all.concat(v.all); near.n += v.n; v.gone = true; }
      return !near;
    });
    const go = views.sort(function (a, b) { return b.n - a.n; }).slice(0, 3).sort(function (a, b) { return b.top - a.top; });
    const rest = list.filter(function (o) { return !go.some(function (v) { return v.all.indexOf(o) >= 0; }); });
    const ready = function (top) { strips.forEach(function (q) { if (!q.done && q.y < top + h && q.y + q.h > top) paintStrip(q); }); };
    rest.forEach(renew);
    ready(go[0].top);
    els.scroll.scrollTop = go[0].top;
    const light = function (o) {
      renew(o);
      const n = el("i", "is-shine" + (grew(o) ? " is-grown" : ""));
      n.style.left = o.s.x + "px";
      n.style.top = o.s.y - 26 * L.U + "px";
      els.live.appendChild(n);
      const bits = [n];
      if (grew(o) && !still()) {
        const a = alone(o.s, o.b);
        a.el.className = "hell-gd-pop";
        a.el.style.left = o.s.x - a.w / 2 + "px";
        a.el.style.top = o.s.y - a.up + "px";
        els.live.appendChild(a.el);
        bits.push(a.el);
      }
      setTimeout(function () { bits.forEach(function (x) { x.remove(); }); }, still() ? 3000 : 1700);
    };
    fireflies(true);
    if (still()) {
      go.forEach(function (v) { v.all.forEach(light); });
      fireflies();
      return;
    }
    // The walk: a timer for each step; a touch, the wheel or a key ends it, and all stand as they are now.
    const steps = [];
    let at = 650, timer = [];
    go.forEach(function (v, i) {
      if (i) { steps.push([at, function () { ready(v.top); els.scroll.scrollTo({ top: v.top, behavior: "smooth" }); }]); at += 950; }
      v.all.forEach(function (o) { steps.push([at, function () { o.lit = true; light(o); fireflies(); }]); at += 330; });
      at += 800;
    });
    // Today's goal was met in this round: last, to Mimo, who has just come for tea.
    const mimo = tea && els.world.querySelector(".hell-gd-guest.is-mimo");
    if (mimo) {
      steps.push([at, function () { ready(0); els.scroll.scrollTo({ top: 0, behavior: "smooth" }); }]);
      steps.push([at + 1000, function () { mimo.click(); }]);
      at += 1200;
    }
    const quit = function () {
      if (shining !== quit) return;
      shining = null;
      timer.forEach(clearTimeout);
      ["pointerdown", "wheel", "keydown"].forEach(function (e) { els.root.removeEventListener(e, quit, true); });
      if (!L) return;
      go.forEach(function (v) { v.all.forEach(function (o) { if (!o.lit) renew(o); }); });
      fireflies();
    };
    shining = quit;
    timer = steps.map(function (x) { return setTimeout(x[1], x[0]); }).concat(setTimeout(quit, at));
    ["pointerdown", "wheel", "keydown"].forEach(function (e) { els.root.addEventListener(e, quit, { capture: true, passive: true }); });
  }
  // Letters typed on a keyboard, judged as the school does: at the first letter that cannot be right.
  function typed(k) {
    const R = round_, K = KANA(), now = R.now;
    R.typedText += k.toLowerCase();
    const kj = now.kind === "kanji" ? K.kanjiList().filter(function (e) { return e[0] === now.u; })[0] : null;
    const j = kj ? K.judgeKanji(kj, R.typedText) : now.kind === "word" ? K.judgeWord(now.u, R.typedText) : K.judge(now.u, R.typedText);
    R.typed.textContent = R.typedText;
    if (j === "ok" || j === "no") answer(j === "ok");
    else if (j === "other") R.typedText = "";
  }

  function onKey(e) {
    if (e.defaultPrevented) return;
    const asking = !!round_;
    if (e.key === "Escape") {
      e.preventDefault();
      if (asking) stop();
      else if (!els.card.hidden) closeCard();
      else close();
    } else if (e.key === "Tab") {
      const all = Array.prototype.filter.call((asking ? els.ask : els.root).querySelectorAll("button"), function (b) { return !b.disabled && b.tabIndex >= 0 && b.offsetParent; });
      if (all.length) {
        const i = all.indexOf(document.activeElement);
        e.preventDefault();
        all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
      }
    } else if (asking) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (round_.state === "ask" && /^[1-4]$/.test(e.key)) { e.preventDefault(); const b = round_.picks.children[+e.key - 1]; if (b) b.click(); }
      else if (round_.state === "ask" && round_.way !== "hear" && /^[a-z'-]$/i.test(e.key)) { e.preventDefault(); typed(e.key); }
      else if (round_.state === "ask" && /^Arrow/.test(e.key)) {
        const all = Array.from(round_.picks.children), i = all.indexOf(document.activeElement);
        e.preventDefault();
        all[(i + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length].focus();
      }
    } else if (/^Arrow/.test(e.key) && document.activeElement && document.activeElement.classList.contains("hell-gd-plant")) {
      walk(e);
    }
    e.stopPropagation();
  }
  // To the nearest plant that way.
  function walk(e) {
    const all = [];
    L.beds.forEach(function (b) { b.slots.forEach(function (s) { all.push(s); }); });
    const at = all.filter(function (s) { return s.node === document.activeElement; })[0];
    const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    let best = null, d = 1e9;
    all.forEach(function (s) {
      const dx = s.x - at.x, dy = s.y - at.y, f = dx * v[0] + dy * v[1], o = Math.abs(dx * v[1]) + Math.abs(dy * v[0]);
      if (s !== at && f > 6 && f + o * 2.4 < d) { d = f + o * 2.4; best = s; }
    });
    e.preventDefault();
    if (!best) return;
    at.node.tabIndex = -1;
    best.node.tabIndex = 0;
    best.node.focus({ preventScroll: true });
    const y = best.y - els.scroll.clientHeight / 2;
    if (Math.abs(y - els.scroll.scrollTop) > els.scroll.clientHeight * 0.3) els.scroll.scrollTo({ top: y, behavior: still() ? "auto" : "smooth" });
  }

  // ==== open and close ================================================================================
  function isOpen() { return !!els && !els.root.hidden; }
  // o: { host (the progress page's), numbers: show today's numbers instead }. Resolves once it stands.
  function open(o) {
    host = o.host;
    onNumbers = o.numbers;
    if (!hero() || isOpen()) return Promise.resolve(false);
    back = document.activeElement;
    from = o.from || host.enter();
    if (!from) return Promise.resolve(false);
    if (!els) build();
    els.root.hidden = false;
    els.root.classList.toggle("is-still", still());
    els.root.classList.add("is-new");
    head();
    els.go.focus({ preventScroll: true });
    const fonts = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 16px "Noto Sans JP"', "あア一"), wait(900)]).catch(function () { /* the system's font does */ }) : null;
    const me = rising = {};
    me.end = Promise.all([style(), fonts]).then(function () { return steady(rise(), me); }).then(function (ok) {
      if (!ok || rising !== me) return false;
      rising = null;
      refit(); // the phone was turned meanwhile
      els.root.classList.remove("is-new");
      paintSoon();
      return true;
    });
    return me.end;
  }
  function hide() {
    const quit = shining;
    if (quit) { L = null; quit(); }
    clearTimeout(paintJob);
    round_ = null;
    rising = null;
    if (!els) return;
    els.root.hidden = true;
    els.ask.hidden = true;
    els.ask.textContent = "";
    els.root.classList.remove("is-asking");
    // The painted strips are large: let them go with the garden.
    els.paint.textContent = "";
    els.live.textContent = "";
    els.plants.textContent = "";
    Array.prototype.forEach.call(els.world.querySelectorAll(".hell-gd-guest"), function (n) { n.remove(); });
    closeCard();
    strips = [];
    flies = null;
    L = null;
  }
  function close() {
    if (!isOpen()) return;
    hide();
    host.leave(from);
    if (back && back.isConnected) back.focus({ preventScroll: true });
  }

  Object.assign(window.LANGUAGE_HELL_GARDEN, { open: open, close: close, hide: hide, isOpen: isOpen, from: function () { return from; }, plant: plant, asked: function () { const R = round_; return R && R.now && R.state === "ask" ? { u: R.now.u, kind: R.now.kind, way: R.way, answer: R.answer } : null; } });
  // This file comes quietly while the town is idle: its looks come with it, not at the first opening.
  if (window.requestIdleCallback) window.requestIdleCallback(style); else setTimeout(style, 400);
}());
