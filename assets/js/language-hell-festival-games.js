// Language Hell: the Lantern Festival's corner games (language-hell-festival.js runs the field,
// the room and the heroes; each game here is an engine it calls). The authority (alone, or the
// room's host) deals rounds and judges; every page draws the same state from the events.
// Ids in events: kana by KANA.ALL index, look-alike kanji by KANJI_TWIN_ROWS index.
(function () {
  const F = window.LANGUAGE_HELL_FESTIVAL;
  if (!F) return;
  const A = F.API;
  const T = A.T;

  // Game texts (en, jp, kr), apart from the field's.
  const GX = {
    en: {
      floorHow: "Run to the tile that reads the sound before the drum! Wrong tiles crumble.",
      floorHowKanji: "Run to the kanji that matches the reading and meaning before the drum!",
      round: "Round {n} / {total}",
      ready: "Get ready…",
      score: "Score {n}",
      oniHow: "Whoever wears the oni mask earns a point each second. Get next to the oni and type its reading to take the mask!",
      oniYou: "You wear the mask! Run (arrow keys or tap).",
      oniChase: "Catch {name}: stand next to the oni and type the reading.",
      oniCloser: "Get next to the oni first.",
      oniTagged: "{a} took the mask from {b}!",
      oniSafe: "The new oni is safe for a moment.",
      timeLeft: "{n} s left",
      points: "Points {n}"
    },
    jp: {
      floorHow: "太鼓が鳴る前に、その音のタイルへ走ろう！まちがったタイルはくずれます。",
      floorHowKanji: "太鼓が鳴る前に、読みと意味に合う漢字へ走ろう！",
      round: "ラウンド {n} / {total}",
      ready: "じゅんびして…",
      score: "スコア {n}",
      oniHow: "鬼のお面をつけている人は1秒ごとに1点。鬼のとなりで読みを入力すると、お面をうばえます！",
      oniYou: "あなたが鬼！にげよう（矢印キーかタップ）。",
      oniChase: "{name}をつかまえよう：鬼のとなりに立って読みを入力。",
      oniCloser: "まず鬼のとなりに行こう。",
      oniTagged: "{a}が{b}からお面をうばった！",
      oniSafe: "新しい鬼は少しのあいだ安全です。",
      timeLeft: "のこり {n} 秒",
      points: "ポイント {n}"
    },
    kr: {
      floorHow: "북이 울리기 전에 그 소리의 타일로 달려가세요! 틀린 타일은 무너져요.",
      floorHowKanji: "북이 울리기 전에 읽기와 뜻에 맞는 한자로 달려가세요!",
      round: "라운드 {n} / {total}",
      ready: "준비하세요…",
      score: "점수 {n}",
      oniHow: "오니 가면을 쓴 사람은 1초마다 1점. 오니 옆에서 읽기를 입력하면 가면을 빼앗아요!",
      oniYou: "당신이 오니예요! 도망가세요 (방향키나 탭).",
      oniChase: "{name} 잡기: 오니 옆에 서서 읽기를 입력하세요.",
      oniCloser: "먼저 오니 옆으로 가세요.",
      oniTagged: "{a} 님이 {b} 님의 가면을 빼앗았어요!",
      oniSafe: "새 오니는 잠깐 안전해요.",
      timeLeft: "{n}초 남음",
      points: "포인트 {n}"
    }
  };
  function gx(key, vars) {
    const l = A.lang();
    let s = (GX[l] && GX[l][key]) || GX.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  const FONT_JA = "\"Noto Sans JP\", \"DM Sans\", sans-serif";
  const FONT_UI = "\"DM Sans\", \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";

  function K() { return A.KANA(); }
  function G() { return A.KGAMES(); }

  // --- Content pools -----------------------------------------------------------------------
  // Kana the player knows (or the first basic hiragana rows while there are too few).
  const MIN_KANA = 8;
  function kanaPool() {
    const kana = K();
    if (!kana) return [];
    let known = (kana.knownKana ? kana.knownKana() : []).filter(function (u) { return kana.UNITS[u]; });
    if (known.length < MIN_KANA) {
      known = kana.ALL.filter(function (u) {
        const un = kana.UNITS[u];
        return un.script === "hira" && kana.ROWS[un.row].group === "basic";
      }).slice(0, 15);
    }
    return known;
  }
  function kanaIdx(u) { return K().ALL.indexOf(u); }
  function kanaAt(i) { return K().ALL[i] || ""; }
  function romaji(u) { return K().UNITS[u] ? K().UNITS[u].romaji : ""; }
  let lookMap = null;
  function kanaLooks(u) {
    if (!lookMap) {
      lookMap = {};
      (K().LOOKALIKE || []).forEach(function (set) {
        const cs = Array.from(set);
        cs.forEach(function (c) {
          lookMap[c] = (lookMap[c] || []).concat(cs.filter(function (o) { return o !== c && (lookMap[c] || []).indexOf(o) < 0; }));
        });
      });
    }
    return lookMap[u] || [];
  }
  function twinRows() { return (G() && G().KANJI_TWIN_ROWS) || []; }
  function twinLooks(i) {
    const rows = twinRows();
    const r = rows[i];
    if (!r || !G().kanjiTwinsOf) return [];
    return G().kanjiTwinsOf(r[0]).map(function (c) {
      for (let j = 0; j < rows.length; j += 1) if (rows[j][0] === c) return j;
      return -1;
    }).filter(function (j) { return j >= 0; });
  }

  // --- Kana Floor (the dance stage) --------------------------------------------------------
  // A grid of tiles painted with kana (or look-alike kanji). A prompt shows a sound (or a
  // reading and meaning); heroes run to a matching tile before the drum. Heroes off a matching
  // tile at the beat: the tile crumbles and they sit dazed a moment. Look-alikes sit next to the
  // right tiles.
  const FLOOR = A.ZONES.floor;
  const FLOOR_ROUNDS = 12;
  const FLOOR_GAP_MS = 1300;
  const FLOOR_STUN_MS = 1200;
  function floorBeatMs(r) { return Math.max(2200, 4300 - r * 180); }
  function floorCells() { return FLOOR.w * FLOOR.h; }
  function cellOf(x, y) {
    if (!A.inZone(FLOOR, x, y)) return -1;
    return (y - FLOOR.y) * FLOOR.w + (x - FLOOR.x);
  }
  // A deal: cells (ids) with the target on two cells far apart and look-alikes beside them.
  // pool: ids to fill with; same(a, b): the two ids read the same; looks(id): look-alike ids.
  function floorDeal(target, pool, same, looks, rnd, cols, rows) {
    const n = cols * rows;
    const cells = new Array(n).fill(-1);
    const a = Math.floor(rnd() * n);
    let b = -1;
    for (let tries = 0; tries < 40; tries += 1) {
      const c = Math.floor(rnd() * n);
      const d = Math.abs((c % cols) - (a % cols)) + Math.abs(Math.floor(c / cols) - Math.floor(a / cols));
      if (d >= 4) { b = c; break; }
    }
    [a, b].forEach(function (c) {
      if (c < 0) return;
      cells[c] = target;
      const near = A.shuffle([c - 1, c + 1, c - cols, c + cols], rnd).filter(function (x) {
        if (x < 0 || x >= n) return false;
        // Left/right neighbours stay on the same row.
        if ((x === c - 1 || x === c + 1) && Math.floor(x / cols) !== Math.floor(c / cols)) return false;
        return true;
      });
      A.shuffle(looks(target).slice(), rnd).slice(0, 2).forEach(function (l, i) {
        const x = near[i];
        if (x != null && cells[x] === -1 && !same(l, target)) cells[x] = l;
      });
    });
    const fillers = A.shuffle(pool.filter(function (p) { return !same(p, target); }), rnd);
    let k = 0;
    for (let i = 0; i < n; i += 1) {
      if (cells[i] !== -1) continue;
      if (!fillers.length) { cells[i] = target; continue; }
      cells[i] = fillers[k % fillers.length];
      k += 1;
    }
    return cells;
  }
  function floorSame(st, a, b) {
    if (a === b) return true;
    if (st.kanji) return false;
    return romaji(kanaAt(a)) === romaji(kanaAt(b));
  }
  function floorGlyph(st, id) {
    if (st.kanji) return (twinRows()[id] || [""])[0];
    return kanaAt(id);
  }
  function floorPrompt(st) {
    if (st.target < 0) return "";
    if (st.kanji) {
      const r = twinRows()[st.target] || [];
      const mean = A.lang() === "kr" ? r[4] : A.lang() === "jp" ? "" : r[3];
      return (r[1] || "") + (mean ? " · " + mean : "");
    }
    return romaji(kanaAt(st.target));
  }

  const floor = {
    kanjiReady: function () { return twinRows().length >= 6; },
    spawn: function (i) {
      return { x: FLOOR.x + ((i * 2 + 1) % FLOOR.w), y: FLOOR.y + (Math.floor((i * 2) / FLOOR.w) % FLOOR.h) };
    },
    begin: function (game) {
      game.st = { kanji: A.mode() === "kanji", r: 0, target: -1, cells: [], beatAt: 0, phase: "wait", crumble: {}, fell: {}, timer: 1600 };
      A.say(game.st.kanji ? gx("floorHowKanji") : gx("floorHow"), 6000);
    },
    // The authority's deal for round r.
    deal: function (game) {
      const st = game.st;
      const rnd = Math.random;
      let pool;
      let target;
      let cells;
      if (st.kanji) {
        pool = twinRows().map(function (_, i) { return i; });
        target = pool[Math.floor(rnd() * pool.length)];
        cells = floorDeal(target, pool, function (a, b) { return a === b; }, twinLooks, rnd, FLOOR.w, FLOOR.h);
      } else {
        pool = kanaPool().map(kanaIdx).filter(function (i) { return i >= 0; });
        target = pool[Math.floor(rnd() * pool.length)];
        cells = floorDeal(target, pool, function (a, b) { return floorSame(st, a, b); }, function (id) {
          return kanaLooks(kanaAt(id)).map(kanaIdx).filter(function (i) { return i >= 0; });
        }, rnd, FLOOR.w, FLOOR.h);
      }
      const r = st.r + 1;
      A.emit("round", [r, FLOOR_ROUNDS, target, floorBeatMs(r)].concat(cells));
    },
    tick: function (game, dt) {
      const st = game.st;
      if (st.phase === "go") {
        if (A.now() < st.beatAt) return;
        // The drum: who stands on a matching tile?
        const fell = [];
        game.refs.forEach(function (ref) {
          const h = A.heroes()[ref];
          if (!h) return;
          const c = cellOf(h.x, h.y);
          if (c < 0 || !floorSame(st, st.cells[c], st.target)) fell.push(ref);
        });
        A.emit("fall", [st.r].concat(fell));
        st.timer = FLOOR_GAP_MS;
        return;
      }
      st.timer -= dt;
      if (st.timer > 0) return;
      if (st.phase === "after" && st.r >= FLOOR_ROUNDS) {
        st.phase = "done";
        A.endGame();
        return;
      }
      if (st.phase === "wait" || st.phase === "after") {
        st.phase = "dealing";
        floor.deal(game);
      }
    },
    ev: function (game, e, a) {
      const st = game.st;
      if (e === "round") {
        st.r = a[0] | 0;
        st.total = a[1] | 0;
        st.target = a[2] | 0;
        st.beatMs = a[3] | 0;
        st.beatAt = A.now() + st.beatMs;
        st.cells = a.slice(4, 4 + floorCells());
        st.crumble = {};
        st.fell = {};
        st.phase = "go";
        game.refs.forEach(function (r) {
          const h = A.heroes()[r];
          if (h && h.bot) { h.plan = null; h.path = []; }
        });
      } else if (e === "fall") {
        if ((a[0] | 0) !== st.r) return;
        const fell = a.slice(1);
        st.phase = "after";
        st.timer = FLOOR_GAP_MS;
        game.refs.forEach(function (ref) {
          const h = A.heroes()[ref];
          if (fell.indexOf(ref) >= 0) {
            st.fell[ref] = 1;
            if (h) {
              const c = cellOf(h.x, h.y);
              if (c >= 0) st.crumble[c] = A.now();
              h.stun = FLOOR_STUN_MS;
              h.path = [];
            }
          } else {
            game.scores[ref] = (game.scores[ref] || 0) + 1;
          }
        });
        if (fell.indexOf(A.myRef()) >= 0) A.sfx("miss");
        else if (game.refs.indexOf(A.myRef()) >= 0) A.sfx("type");
      }
    },
    // A spirit picks a tile a moment after the prompt: usually a right one.
    bot: function (game, h, dt) {
      const st = game.st;
      if (st.phase !== "go" || h.stun > 0) return;
      if (!h.plan) h.plan = { wait: 600 + Math.random() * 1500, right: Math.random() < 0.62 };
      if (h.plan.wait > 0) {
        h.plan.wait -= dt;
        if (h.plan.wait <= 0) {
          const cands = [];
          st.cells.forEach(function (id, c) {
            const ok = floorSame(st, id, st.target);
            if (ok === h.plan.right) cands.push(c);
          });
          if (!cands.length) return;
          let best = cands[0];
          let bd = 1e9;
          cands.forEach(function (c) {
            const x = FLOOR.x + (c % FLOOR.w);
            const y = FLOOR.y + Math.floor(c / FLOOR.w);
            const d = Math.abs(x - h.x) + Math.abs(y - h.y) + Math.random() * 2;
            if (d < bd) { bd = d; best = c; }
          });
          A.walkTo(h, FLOOR.x + (best % FLOOR.w), FLOOR.y + Math.floor(best / FLOOR.w));
        }
      }
    },
    drawGround: function (ctx, game) {
      const st = game.st;
      const now = A.now();
      for (let c = 0; c < floorCells(); c += 1) {
        const X = (FLOOR.x + (c % FLOOR.w)) * T;
        const Y = (FLOOR.y + Math.floor(c / FLOOR.w)) * T;
        const crumbled = st.crumble[c];
        const right = st.phase === "after" && st.cells.length && floorSame(st, st.cells[c], st.target);
        ctx.fillStyle = ((c % FLOOR.w) + Math.floor(c / FLOOR.w)) % 2 ? "#7b5434" : "#6a462a";
        ctx.fillRect(X + 1, Y + 1, T - 2, T - 2);
        if (right) {
          ctx.fillStyle = "rgba(110,231,160,0.35)";
          ctx.fillRect(X + 1, Y + 1, T - 2, T - 2);
        }
        if (crumbled) {
          const k = Math.min(1, (now - crumbled) / 400);
          ctx.fillStyle = "rgba(8,6,10," + (0.85 * k) + ")";
          ctx.fillRect(X + 3, Y + 3, T - 6, T - 6);
          ctx.strokeStyle = "rgba(180,120,80," + (0.7 * (1 - k * 0.5)) + ")";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(X + 6, Y + 8);
          ctx.lineTo(X + 16, Y + 18);
          ctx.lineTo(X + 26, Y + 10);
          ctx.moveTo(X + 16, Y + 18);
          ctx.lineTo(X + 14, Y + 28);
          ctx.stroke();
        }
        if (st.cells.length && !crumbled) {
          ctx.fillStyle = right ? "#eafff2" : "#f6ead2";
          ctx.font = "600 " + (st.kanji ? 20 : 21) + "px " + FONT_JA;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(floorGlyph(st, st.cells[c]), X + T / 2, Y + T / 2 + 1);
        }
      }
    },
    drawHud: function (ctx, game, cw) {
      const st = game.st;
      const mine = game.scores[A.myRef()] || 0;
      // The prompt banner and the drum's timer.
      const p = st.phase === "go" || st.phase === "after" ? floorPrompt(st) : gx("ready");
      const big = st.phase === "go" || st.phase === "after";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "700 " + (big ? 26 : 18) + "px " + (st.kanji ? FONT_JA : FONT_UI);
      const w = Math.max(160, ctx.measureText(p).width + 40);
      ctx.fillStyle = "rgba(14,10,18,0.82)";
      ctx.fillRect(cw / 2 - w / 2, 8, w, big ? 48 : 34);
      ctx.fillStyle = "#fde68a";
      ctx.fillText(p, cw / 2, 14);
      if (st.phase === "go") {
        const left = Math.max(0, st.beatAt - A.now()) / (st.beatMs || 1);
        ctx.fillStyle = left < 0.3 ? "#e11d48" : "#f59e0b";
        ctx.fillRect(cw / 2 - w / 2 + 6, 8 + 48 - 6, (w - 12) * left, 3);
      }
      ctx.font = "600 13px " + FONT_UI;
      ctx.textAlign = "left";
      ctx.fillStyle = "#f1ece0";
      ctx.fillText(gx("round", { n: Math.max(1, st.r), total: FLOOR_ROUNDS }), 12, 12);
      ctx.fillText(gx("score", { n: mine }), 12, 30);
    }
  };

  F.ENGINES.floor = floor;

  // --- Oni Tag (Setsubun, SW corner) ---------------------------------------------------------
  // One hero wears the oni mask and holds a kana (or a kanji word). The mask earns a point a
  // second. A hero next to the oni types its reading to take the mask (and a new kana); the new
  // oni is safe for a moment. Most points after the time wins.
  const ONI = A.ZONES.oni;
  const ONI_MS = 90000;
  const ONI_SAFE_MS = 2500;
  // The host's reach is a tile more than a page's own (the host sees steps a little late).
  const ONI_REACH = 1;
  const ONI_REACH_HOST = 2;
  function cheb(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); }
  function knownKanjiIdx() {
    const kana = K();
    if (!kana || !kana.kanjiList) return [];
    const list = kana.kanjiList();
    const known = kana.knownKanji ? kana.knownKanji() : [];
    return known.map(function (w) {
      for (let i = 0; i < list.length; i += 1) if (list[i][0] === w) return i;
      return -1;
    }).filter(function (i) { return i >= 0; });
  }
  function oniGlyph(st) {
    if (st.id < 0) return "";
    if (st.kanji) return (K().kanjiList()[st.id] || [""])[0];
    return kanaAt(st.id);
  }
  function oniJudge(st, typed) {
    const kana = K();
    if (st.kanji) {
      const row = kana.kanjiList()[st.id];
      return row ? kana.judgeKanji(row, typed) : "no";
    }
    return kana.judge(kanaAt(st.id), typed);
  }
  function oniNewId(st, old) {
    const pool = st.kanji ? knownKanjiIdx() : kanaPool().map(kanaIdx).filter(function (i) { return i >= 0; });
    const others = pool.filter(function (i) { return i !== old; });
    const from = others.length ? others : pool;
    return from[Math.floor(Math.random() * from.length)];
  }
  const oni = {
    kanjiReady: function () { return knownKanjiIdx().length >= 3; },
    typing: function (game) {
      return game.st.oni !== A.myRef() && game.refs.indexOf(A.myRef()) >= 0;
    },
    spawn: function (i, n) {
      const sp = [[2, 12], [9, 12], [2, 18], [9, 18], [5, 15], [6, 12], [1, 15], [10, 15], [5, 18], [3, 14], [8, 14], [6, 17]];
      const p = sp[i % sp.length];
      return A.spotNear(p[0], p[1], ONI);
    },
    begin: function (game) {
      game.st = { kanji: A.mode() === "kanji", oni: -1, id: -1, safeUntil: 0, endAt: A.now() + ONI_MS };
      A.say(gx("oniHow"), 7000);
    },
    start: function (game) {
      const first = game.refs[Math.floor(Math.random() * game.refs.length)];
      A.emit("round", [ONI_MS]);
      A.emit("tag", [-1, first, oniNewId(game.st, -1), ONI_SAFE_MS]);
    },
    ev: function (game, e, a) {
      const st = game.st;
      if (e === "round") {
        st.endAt = A.now() + (a[0] | 0);
      } else if (e === "tag") {
        const was = a[0] | 0;
        st.oni = a[1] | 0;
        st.id = a[2] | 0;
        st.safeUntil = A.now() + (a[3] | 0);
        const hs = A.heroes();
        if (was >= 0 && hs[was] && hs[st.oni]) A.say(gx("oniTagged", { a: A.heroName(hs[st.oni]), b: A.heroName(hs[was]) }), 3000);
        if (st.oni === A.myRef()) {
          if (was >= 0) A.sfx("type");
          A.say(gx("oniYou"), 4000);
        }
        const inp = A.input();
        if (inp) inp.value = "";
        A.renderInput();
        game.refs.forEach(function (r) { if (hs[r]) hs[r].read = 0; });
      }
    },
    tickAll: function (game, dt) {
      const st = game.st;
      if (st.oni >= 0 && game.scores[st.oni] != null) game.scores[st.oni] += dt / 1000;
    },
    tick: function (game) {
      if (A.now() >= game.st.endAt && !game.st.over) {
        game.st.over = true;
        A.endGame();
      }
    },
    // The authority's check of a tag (a guest's act, a bot, or me).
    tryTag: function (game, ref, id) {
      const st = game.st;
      const hs = A.heroes();
      if (ref === st.oni || id !== st.id || A.now() < st.safeUntil || st.over) return false;
      const a = hs[ref];
      const o = hs[st.oni];
      if (!a || !o || cheb(a, o) > ONI_REACH_HOST) return false;
      A.emit("tag", [st.oni, ref, oniNewId(st, st.id), ONI_SAFE_MS]);
      return true;
    },
    act: function (game, ref, e, a) {
      if (e === "tag") oni.tryTag(game, ref, a[0] | 0);
    },
    type: function (game, text) {
      const st = game.st;
      const inp = A.input();
      const j = oniJudge(st, text);
      if (inp) inp.classList.toggle("is-miss", j === "no");
      if (j !== "ok") return;
      const m = A.me();
      const o = A.heroes()[st.oni];
      if (!m || !o || cheb(m, o) > ONI_REACH) {
        A.say(gx("oniCloser"), 2000);
        return;
      }
      if (A.now() < st.safeUntil) {
        A.say(gx("oniSafe"), 2000);
        return;
      }
      if (inp) inp.value = "";
      A.act("tag", [st.id]);
    },
    enter: function (game) {
      const inp = A.input();
      if (inp) {
        inp.value = "";
        inp.classList.remove("is-miss");
      }
    },
    // Spirits: the oni runs (not always at full speed); the others chase it and, next to it, read
    // its kana in a second or three.
    bot: function (game, h, dt) {
      const st = game.st;
      const hs = A.heroes();
      const o = hs[st.oni];
      if (!o || h.stun > 0 || st.over) return;
      if (h.ref === st.oni) {
        if (h.moveT > 0 || h.path.length) return;
        h.botWait = (h.botWait || 0) - dt;
        if (h.botWait > 0) return;
        h.botWait = 120 + Math.random() * 260;
        let best = null;
        let bd = -1;
        [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].forEach(function (d) {
          const x = h.x + d[0];
          const y = h.y + d[1];
          if ((d[0] || d[1]) && !A.canStand(x, y, ONI)) return;
          let near = 99;
          game.refs.forEach(function (r) {
            if (r === h.ref || !hs[r]) return;
            near = Math.min(near, Math.abs(hs[r].x - x) + Math.abs(hs[r].y - y));
          });
          const score = near + Math.random() * 1.5;
          if (score > bd) { bd = score; best = [x, y]; }
        });
        if (best && (best[0] !== h.x || best[1] !== h.y)) A.walkTo(h, best[0], best[1]);
        return;
      }
      if (cheb(h, o) <= ONI_REACH) {
        if (A.now() < st.safeUntil) return;
        if (!h.readMs) h.readMs = 1400 + Math.random() * 1800;
        h.read = (h.read || 0) + dt;
        if (h.read >= h.readMs) {
          h.read = 0;
          h.readMs = 0;
          oni.tryTag(game, h.ref, st.id);
        }
        return;
      }
      h.read = 0;
      if (h.moveT > 0) return;
      h.botWait = (h.botWait || 0) - dt;
      if (h.botWait > 0 && h.path.length) return;
      h.botWait = 350;
      A.walkTo(h, o.x, o.y);
      // Stop next to the oni, not on it.
      if (h.path.length) h.path.pop();
    },
    drawOn: function (ctx, game, h, s) {
      const st = game.st;
      if (h.ref !== st.oni) return;
      const now = A.now();
      // The mask: a red face with two horns.
      ctx.fillStyle = "#c0392b";
      ctx.beginPath();
      ctx.arc(s.x, s.y + 1.4, 5.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f1d48a";
      ctx.beginPath();
      ctx.moveTo(s.x - 4.5, s.y - 2);
      ctx.lineTo(s.x - 6, s.y - 9);
      ctx.lineTo(s.x - 2, s.y - 3.5);
      ctx.moveTo(s.x + 4.5, s.y - 2);
      ctx.lineTo(s.x + 6, s.y - 9);
      ctx.lineTo(s.x + 2, s.y - 3.5);
      ctx.fill();
      ctx.fillStyle = "#1a0a08";
      ctx.fillRect(s.x - 3, s.y + 0.5, 2, 1.5);
      ctx.fillRect(s.x + 1, s.y + 0.5, 2, 1.5);
      if (now < st.safeUntil) {
        ctx.strokeStyle = "rgba(255,230,140," + (0.5 + 0.4 * Math.sin(now / 80)) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y + 8, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
      // The kana it holds, in a bubble over its head.
      const g = oniGlyph(st);
      ctx.font = "700 " + (st.kanji ? 15 : 17) + "px " + FONT_JA;
      const w = Math.max(22, ctx.measureText(g).width + 10);
      ctx.fillStyle = "rgba(250,244,230,0.95)";
      ctx.fillRect(s.x - w / 2, s.y - 34, w, 22);
      ctx.strokeStyle = "#c0392b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(s.x - w / 2, s.y - 34, w, 22);
      ctx.fillStyle = "#1a1210";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(g, s.x, s.y - 22.5);
    },
    drawHud: function (ctx, game, cw) {
      const st = game.st;
      const left = Math.max(0, Math.ceil((st.endAt - A.now()) / 1000));
      ctx.font = "600 13px " + FONT_UI;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#f1ece0";
      ctx.fillText(gx("timeLeft", { n: left }), 12, 12);
      ctx.fillText(gx("points", { n: Math.floor(game.scores[A.myRef()] || 0) }), 12, 30);
      const hs = A.heroes();
      const o = hs[st.oni];
      if (!o) return;
      const msg = st.oni === A.myRef() ? gx("oniYou") : gx("oniChase", { name: A.heroName(o) });
      ctx.font = "700 15px " + FONT_UI;
      ctx.textAlign = "center";
      const w = Math.min(cw - 20, ctx.measureText(msg).width + 30);
      ctx.fillStyle = "rgba(14,10,18,0.82)";
      ctx.fillRect(cw / 2 - w / 2, 8, w, 28);
      ctx.fillStyle = st.oni === A.myRef() ? "#fca5a5" : "#fde68a";
      ctx.fillText(msg, cw / 2, 14, cw - 30);
    }
  };
  F.ENGINES.oni = oni;

  // For the node check.
  F.GAMES_TEST = {
    floorDeal: floorDeal,
    kanaPool: kanaPool,
    twinLooks: twinLooks,
    GX: GX
  };
})();
