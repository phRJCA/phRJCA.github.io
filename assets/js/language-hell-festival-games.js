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
      oniChase: "Type the oni's reading, then catch {name}!",
      oniArmed: "Got it! Now run to the oni: your hero chases it, arrow keys steer.",
      oniCloser: "Get next to the oni first.",
      oniTagged: "{a} took the mask from {b}!",
      oniSafe: "The new oni is safe for a moment.",
      timeLeft: "{n} s left",
      points: "Points {n}",
      bridgeHow: "Each hero holds a word. Stand on the planks in the sentence's order (1 is the first word) to cross. Don't stand on someone else's plank!",
      yourWord: "Your word: {w}",
      noWord: "No card this round: watch from the bank.",
      fellIn: "{name} stood on the wrong plank and fell in!",
      crossed: "Crossed!",
      bridgeHint: "Read the Japanese! The meaning shows in {n} s.",
      bridgeBonus: "Crossed before the hint: +2!",
      tooSlow: "The lanterns dim… the order was:",
      siegeHow: "Spirits are coming for the shrine! Type the word a spirit carries (in romaji) and your hero strikes it.",
      siegeHowKanji: "Spirits are coming for the shrine! Type the reading of the word a spirit carries; kanji spirits are tougher.",
      wave: "Wave {n} / {total}",
      shrine: "Shrine",
      bossCome: "The big spirit carries a sentence: each hero types their own words!",
      bossYours: "Your words: {w}",
      bossDone: "Your words are done: wait for the others!",
      won: "The shrine stands! The spirits go home.",
      lost: "The shrine's lanterns went out…"
    },
    jp: {
      floorHow: "太鼓が鳴る前に、その音のタイルへ走ろう！まちがったタイルはくずれます。",
      floorHowKanji: "太鼓が鳴る前に、読みと意味に合う漢字へ走ろう！",
      round: "ラウンド {n} / {total}",
      ready: "じゅんびして…",
      score: "スコア {n}",
      oniHow: "鬼のお面をつけている人は1秒ごとに1点。鬼のとなりで読みを入力すると、お面をうばえます！",
      oniYou: "あなたが鬼！にげよう（矢印キーかタップ）。",
      oniChase: "鬼の読みを入力して、{name}をつかまえよう！",
      oniArmed: "正解！鬼のところへ走ろう。勇者が自分で追いかけます（矢印キーでも動けます）。",
      oniCloser: "まず鬼のとなりに行こう。",
      oniTagged: "{a}が{b}からお面をうばった！",
      oniSafe: "新しい鬼は少しのあいだ無敵！",
      timeLeft: "のこり {n} 秒",
      points: "ポイント {n}",
      bridgeHow: "みんな単語を1枚ずつ持っています。文の順番に板の上に立つと（1が最初の単語）、橋をわたれます。ほかの人の板に立たないで！",
      yourWord: "あなたの単語：{w}",
      noWord: "このラウンドはカードなし。岸から見ていよう。",
      fellIn: "{name}がちがう板に立って、川に落ちた！",
      crossed: "わたれた！",
      bridgeHint: "日本語を読んでならべよう！",
      bridgeBonus: "はやくわたれた：+2！",
      tooSlow: "ちょうちんが暗くなった…正しい順番は：",
      siegeHow: "精霊がおやしろに向かってくる！精霊が持つ単語をローマ字で入力すると、勇者がこうげきします。",
      siegeHowKanji: "精霊がおやしろに向かってくる！精霊が持つ単語の読みを入力しよう。漢字の精霊は手ごわいよ。",
      wave: "ウェーブ {n} / {total}",
      shrine: "おやしろ",
      bossCome: "大きな精霊は文を持っている：それぞれ自分の単語を入力しよう！",
      bossYours: "あなたの単語：{w}",
      bossDone: "自分の単語は終わり。ほかの人を待とう！",
      won: "おやしろは守られた！精霊たちは帰っていく。",
      lost: "おやしろのちょうちんが消えてしまった…"
    },
    kr: {
      floorHow: "북이 울리기 전에 그 소리의 타일로 달려가세요! 틀린 타일은 무너져요.",
      floorHowKanji: "북이 울리기 전에 읽기와 뜻에 맞는 한자로 달려가세요!",
      round: "라운드 {n} / {total}",
      ready: "준비하세요…",
      score: "점수 {n}",
      oniHow: "오니 가면을 쓴 사람은 1초마다 1점. 오니 옆에서 읽기를 입력하면 가면을 빼앗아요!",
      oniYou: "내가 오니! 도망가세요 (방향키나 탭).",
      oniChase: "오니의 읽기를 입력하고 {name}을(를) 잡으세요!",
      oniArmed: "정답! 오니에게 달려가요. 영웅이 알아서 쫓아가요(방향키로도 움직여요).",
      oniCloser: "먼저 오니 옆으로 가세요.",
      oniTagged: "{a}님이 {b}님의 가면을 빼앗았어요!",
      oniSafe: "새 오니는 잠깐 무적이에요.",
      timeLeft: "{n}초 남음",
      points: "포인트 {n}",
      bridgeHow: "모두 단어 카드를 하나씩 들고 있어요. 문장 순서대로 판자 위에 서면(1이 첫 단어) 다리를 건너요. 다른 사람의 판자에 서지 마세요!",
      yourWord: "내 단어: {w}",
      noWord: "이번 라운드는 카드가 없어요. 강가에서 지켜보세요.",
      fellIn: "{name}님이 틀린 판자에 서서 강에 빠졌어요!",
      crossed: "건넜어요!",
      bridgeHint: "일본어를 읽어 보세요! {n}초 뒤에 뜻이 나와요.",
      bridgeBonus: "힌트 전에 건넜어요: +2!",
      tooSlow: "등불이 어두워졌어요… 정답 순서는:",
      siegeHow: "정령들이 신사로 몰려와요! 정령이 든 단어를 로마자로 입력하면 영웅이 공격해요.",
      siegeHowKanji: "정령들이 신사로 몰려와요! 정령이 든 단어의 읽기를 입력하세요. 한자 정령은 더 강해요.",
      wave: "웨이브 {n} / {total}",
      shrine: "신사",
      bossCome: "큰 정령이 문장을 들고 있어요. 각자 자기 단어를 입력하세요!",
      bossYours: "내 단어: {w}",
      bossDone: "내 단어는 끝! 다른 사람을 기다려요!",
      won: "신사를 지켰어요! 정령들이 돌아가요.",
      lost: "신사의 등불이 꺼져 버렸어요…"
    }
  };
  function gx(key, vars) {
    const l = A.lang();
    let s = (GX[l] && GX[l][key]) || GX.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return l === "kr" ? window.LANGUAGE_HELL_I18N.krParticles(s) : s;
  }
  const FONT_JA = "\"Noto Sans JP\", \"DM Sans\", sans-serif";
  // A kana or word centred on (x, cy) by its ink, whatever the font's own metrics: Noto Sans JP's
  // line box sits its glyphs low, and a hand-set nudge only fits one size.
  function fillMid(ctx, s, x, cy, maxW) {
    const was = ctx.textBaseline;
    ctx.textBaseline = "alphabetic";
    const m = ctx.measureText(s);
    const y = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    if (maxW) ctx.fillText(s, x, y, maxW);
    else ctx.fillText(s, x, y);
    ctx.textBaseline = was;
  }
  const FONT_UI = "\"DM Sans\", \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";

  // The top banner: under the corner's round and score lines on a narrow canvas.
  function bannerY(cw) { return cw < 560 ? 70 : 8; }
  function oniSmall(cw, ch) { return cw < 560 && ch < 300; }
  function floorSmall(cw, ch) { return cw < 560 && ch < 340; }
  // Room for a strip of px css px above the arena (a game's view hook): the camera moves up by it.
  function stripView(goal, cw, ch, px) {
    const rows = goal.h * px / Math.max(60, ch - px);
    const tall = goal.w * ch / cw;
    // On a tall canvas the width decides the zoom: the strip is that many rows of it.
    const top = tall > goal.h + rows ? px * goal.w / cw : rows;
    goal.y -= top;
    goal.h = Math.max(goal.h + top, tall);
    return true;
  }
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

  // --- Red tips (Siege, Oni Tag) -------------------------------------------------------------
  // The mini games' tips for a wrong key, by the same rules: the romaji rule that was broken
  // (kgTNn, kgTTsu...), or where a kanji's typed reading is used instead; never the answer.
  // words: what the letters could be aimed at, [{ w: as shown, rs: its readings in kana,
  // kanji }], likeliest first. text: the whole wrong text.
  function missTip(words, text) {
    const R = window.LANGUAGE_HELL_ROMAJI;
    const KG = G();
    if (!R || !R.slipTip) return "";
    // Kana from an IME: kanji readings take it, the rest needs plain letters.
    if (/[\u3041-\u3096\u30a1-\u30f6]/.test(text)) return words.every(function (x) { return x.kanji; }) ? "" : A.t("tipIme");
    const typed = String(text).toLowerCase();
    const shown = words.map(function (x) { return x.w; });
    if (KG && KG.readTraps && KG.pickTrap) {
      for (let i = 0; i < words.length; i += 1) {
        if (!words[i].kanji) continue;
        const tr = KG.readTraps(words[i].w).filter(function (x) {
          const m = R.matchPrefix(x.kana, typed);
          return m && m.ok;
        })[0];
        if (tr) return KG.pickTrap(words[i].w, tr.kana, shown);
      }
    }
    // One wrong key after letters that fitted; more than that says nothing about a rule.
    const fit = typed.slice(0, -1);
    const ch = typed.slice(-1);
    for (let i = 0; i < words.length; i += 1) {
      for (let j = 0; j < words[i].rs.length; j += 1) {
        const r = words[i].rs[j];
        // ん alone: its rule would be the answer.
        if (/^[んン]$/.test(r) || !R.matchPrefix(r, fit).ok) continue;
        const key = R.slipTip(r, fit, ch);
        if (key) return A.t("kgT" + key.replace(/^tip/, ""));
      }
    }
    return "";
  }
  // A real reading of the word, but not the one it has here (the box is neither right nor red).
  function otherTip(w) { return A.t("kgReadTrapPlain", { c: w, k: w }); }

  // --- Kana Floor (the dance stage) --------------------------------------------------------
  // A grid of tiles painted with kana (or look-alike kanji). A prompt shows a sound (or a
  // reading and meaning); heroes run to a matching tile before the drum. Heroes off a matching
  // tile at the beat: the tile crumbles and they sit dazed a moment. Look-alikes sit next to the
  // right tiles.
  const FLOOR = A.ZONES.floor;
  const FLOOR_ROUNDS = 12;
  const FLOOR_GAP_MS = 1300;
  const FLOOR_STUN_MS = 1200;
  // The drum quickens: 3.4 s in round 1, 1.5 s by the last rounds (a walk across the stage is
  // about 1.2 s). From round 5 the sound is on one tile only, ringed by look-alikes.
  function floorBeatMs(r) { return Math.max(1500, 3600 - r * 175); }
  const FLOOR_SINGLE_FROM = 5;
  const FLOOR_BEAT_MAX = 10000;
  function floorCells() { return FLOOR.w * FLOOR.h; }
  function cellOf(x, y) {
    if (!A.inZone(FLOOR, x, y)) return -1;
    return (y - FLOOR.y) * FLOOR.w + (x - FLOOR.x);
  }
  // A deal: cells (ids) with the target on two cells far apart and look-alikes beside them.
  // pool: ids to fill with; same(a, b): the two ids read the same; looks(id): look-alike ids.
  // single: the target on one tile only, with up to three look-alikes around it.
  function floorDeal(target, pool, same, looks, rnd, cols, rows, single) {
    const n = cols * rows;
    const cells = new Array(n).fill(-1);
    const a = Math.floor(rnd() * n);
    let b = -1;
    for (let tries = 0; tries < 40 && !single; tries += 1) {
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
      A.shuffle(looks(target).slice(), rnd).slice(0, single ? 3 : 2).forEach(function (l, i) {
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
    // The most a hero can score (here and in the other corners): a host's "end" can't say more.
    most: FLOOR_ROUNDS,
    // A small stage: the prompt gets its own strip above the tiles.
    view: function (goal, cw, ch) { return floorSmall(cw, ch) ? stripView(goal, cw, ch, 50) : false; },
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
      const r = st.r + 1;
      const single = r >= FLOOR_SINGLE_FROM;
      if (st.kanji) {
        pool = twinRows().map(function (_, i) { return i; });
        target = pool[Math.floor(rnd() * pool.length)];
        cells = floorDeal(target, pool, function (a, b) { return a === b; }, twinLooks, rnd, FLOOR.w, FLOOR.h, single);
      } else {
        pool = kanaPool().map(kanaIdx).filter(function (i) { return i >= 0; });
        target = pool[Math.floor(rnd() * pool.length)];
        cells = floorDeal(target, pool, function (a, b) { return floorSame(st, a, b); }, function (id) {
          return kanaLooks(kanaAt(id)).map(kanaIdx).filter(function (i) { return i >= 0; });
        }, rnd, FLOOR.w, FLOOR.h, single);
      }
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
        st.r = A.clamp(a[0], 1, FLOOR_ROUNDS);
        st.total = a[1] | 0;
        st.target = a[2] | 0;
        st.beatMs = A.clamp(a[3], 1, FLOOR_BEAT_MAX);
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
          // A two-letter sound (ぎゃ) or word is drawn smaller, so it stays inside its tile.
          const gl = floorGlyph(st, st.cells[c]);
          ctx.font = "600 " + (gl.length > 1 ? 28 / gl.length : st.kanji ? 20 : 21) + "px " + FONT_JA;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          fillMid(ctx, gl, X + T / 2, Y + T / 2);
        }
      }
    },
    // A hero standing on a tile hides its glyph: show it again small in the tile's corner.
    drawTop: function (ctx, game) {
      const st = game.st;
      if (!st.cells.length) return;
      const k = Math.max(0.6, Math.min(1.4, A.labelSize() / 12));
      const seen = {};
      A.heroList().forEach(function (h) {
        const c = cellOf(h.x, h.y);
        if (c < 0 || seen[c] || st.crumble[c]) return;
        seen[c] = 1;
        const X = (FLOOR.x + (c % FLOOR.w)) * T;
        const Y = (FLOOR.y + Math.floor(c / FLOOR.w)) * T;
        const g = floorGlyph(st, st.cells[c]);
        const sz = 11 * k;
        ctx.font = "700 " + sz + "px " + FONT_JA;
        const w = Math.max(sz + 4, ctx.measureText(g).width + 5);
        const right = st.phase === "after" && floorSame(st, st.cells[c], st.target);
        ctx.fillStyle = right ? "rgba(22,101,52,0.92)" : "rgba(40,24,14,0.9)";
        ctx.fillRect(X + T - w - 1, Y + 1, w, sz + 4);
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        fillMid(ctx, g, X + T - w / 2 - 1, Y + 3 + sz / 2);
      });
    },
    drawHud: function (ctx, game, cw, ch) {
      const small = floorSmall(cw, ch);
      const by = small ? 1 : bannerY(cw);
      // Its middle: right of the round and score lines on a small stage.
      const mid = small ? (cw + 96) / 2 : cw / 2;
      const st = game.st;
      const mine = game.scores[A.myRef()] || 0;
      // The prompt banner and the drum's timer.
      const p = st.phase === "go" || st.phase === "after" ? floorPrompt(st) : gx("ready");
      const big = st.phase === "go" || st.phase === "after";
      if (small) {
        ctx.fillStyle = "rgba(14,10,18,0.85)";
        ctx.fillRect(0, 0, cw, 50);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "700 " + (big ? 26 : 18) + "px " + (st.kanji ? FONT_JA : FONT_UI);
      const room = small ? cw - 104 : cw - 12;
      const w = Math.min(room, Math.max(small ? 100 : 160, ctx.measureText(p).width + 40));
      ctx.fillStyle = "rgba(14,10,18,0.82)";
      ctx.fillRect(mid - w / 2, by, w, big ? 48 : 34);
      ctx.fillStyle = "#fde68a";
      ctx.fillText(p, mid, by + 6, w - 12);
      if (st.phase === "go") {
        const left = Math.max(0, st.beatAt - A.now()) / (st.beatMs || 1);
        ctx.fillStyle = left < 0.3 ? "#e11d48" : "#f59e0b";
        ctx.fillRect(mid - w / 2 + 6, by + 48 - 6, (w - 12) * left, 3);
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
    // A point a second (and a second or two for a page that ticks slowly in the background).
    most: ONI_MS / 1000 + 5,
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
        st.endAt = A.now() + A.clamp(a[0], 0, ONI_MS);
      } else if (e === "tag") {
        const was = a[0] | 0;
        st.oni = a[1] | 0;
        st.id = a[2] | 0;
        st.safeUntil = A.now() + A.clamp(a[3], 0, ONI_SAFE_MS);
        const hs = A.heroes();
        if (was >= 0 && hs[was] && hs[st.oni]) A.say(gx("oniTagged", { a: A.heroName(hs[st.oni]), b: A.heroName(hs[was]) }), 3000);
        if (st.oni === A.myRef()) {
          if (was >= 0) A.sfx("type");
          A.say(gx("oniYou"), 4000);
        }
        const inp = A.input();
        if (inp) {
          A.setTyped("");
          inp.classList.remove("is-ready", "is-miss");
        }
        st.armed = -1;
        st.miss = false;
        A.tip("");
        A.renderInput();
        game.refs.forEach(function (r) { if (hs[r]) hs[r].read = 0; });
      }
    },
    tickAll: function (game, dt) {
      const st = game.st;
      if (st.oni >= 0 && game.scores[st.oni] != null) game.scores[st.oni] += dt / 1000;
      oni.chase(game);
    },
    tick: function (game) {
      const st = game.st;
      if (A.now() >= st.endAt && !st.over) {
        st.over = true;
        A.endGame();
        return;
      }
      // The oni left the room: the mask goes to someone still playing.
      const hs = A.heroes();
      if (st.oni >= 0 && !hs[st.oni] && !st.over) {
        const here = game.refs.filter(function (r) { return hs[r]; });
        if (here.length) A.emit("tag", [-1, here[Math.floor(Math.random() * here.length)], oniNewId(st, st.id), ONI_SAFE_MS]);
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
      if (j === "other") A.tip(otherTip(oniGlyph(st)));
      else if (j === "no" && !st.miss) {
        const row = st.kanji ? K().kanjiList()[st.id] : null;
        A.tip(missTip([{ w: oniGlyph(st), rs: row ? row[4] : [kanaAt(st.id)], kanji: st.kanji }], text));
      } else if (j === "ok") A.tip("");
      st.miss = j === "no";
      if (inp) inp.classList.toggle("is-miss", j === "no");
      if (inp) inp.classList.toggle("is-ready", j === "ok");
      if (j !== "ok") {
        st.armed = -1;
        return;
      }
      // A right reading stays ready: the tag goes off as soon as I'm next to the oni.
      if (st.armed !== st.id) {
        st.armed = st.id;
        st.sentAt = -1e9;
        A.say(gx("oniArmed"), 3000);
      }
      oni.chase(game);
    },
    fits: function (game, text) { return oniJudge(game.st, text) !== "no"; },
    // My ready reading: walk to the oni (unless I'm steering by hand) and tag it once in reach.
    chase: function (game) {
      const st = game.st;
      if (st.armed !== st.id || st.oni === A.myRef() || st.over) return;
      const m = A.me();
      const o = A.heroes()[st.oni];
      if (!m || !o || m.stun > 0) return;
      const now = A.now();
      if (cheb(m, o) <= ONI_REACH) {
        if (now >= st.safeUntil && now - st.sentAt > 400) {
          st.sentAt = now;
          A.act("tag", [st.id]);
        }
        return;
      }
      if (now - A.manualAt() < 800 || m.moveT > 0) return;
      if (now - (st.chaseAt || 0) < 250 && m.path.length) return;
      st.chaseAt = now;
      A.walkTo(m, o.x, o.y);
      if (m.path.length) m.path.pop();
    },
    enter: function (game) {
      const inp = A.input();
      if (inp) {
        A.setTyped("");
        inp.classList.remove("is-miss", "is-ready");
      }
      game.st.armed = -1;
      game.st.miss = false;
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
        // A spirit oni tires: it steps a little slower than the chasers, so they can catch it.
        h.botWait = 260 + Math.random() * 420;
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
      // Spirits read from two tiles away (the host allows that much slack anyway).
      if (cheb(h, o) <= ONI_REACH_HOST) {
        if (A.now() < st.safeUntil) return;
        if (!h.readMs) h.readMs = 1100 + Math.random() * 1500;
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
    },
    drawTop: function (ctx, game) {
      const st = game.st;
      const o = A.heroes()[st.oni];
      if (!o) return;
      const s = A.heroScreen(o);
      const g = oniGlyph(st);
      if (!g) return;
      // The kana it holds, in a bubble over its head.
      const fs = Math.max(st.kanji ? 15 : 17, A.px(20));
      ctx.font = "700 " + fs + "px " + FONT_JA;
      const h2 = fs * 1.3;
      const w = Math.max(h2, ctx.measureText(g).width + fs * 0.6);
      const v = A.view();
      const bx = Math.max(v.x + w / 2 + 3, Math.min(v.x + v.w - w / 2 - 3, s.x));
      // Over the head; under the feet's name where the top of the view is too close.
      const bt = s.y - 12 - h2 < v.y + A.px(st.bannerPx || 0) ? s.y + 24 + A.labelSize() : s.y - 12 - h2;
      ctx.fillStyle = "rgba(250,244,230,0.97)";
      ctx.fillRect(bx - w / 2, bt, w, h2);
      ctx.strokeStyle = "#c0392b";
      ctx.lineWidth = Math.max(1.5, A.px(2));
      ctx.strokeRect(bx - w / 2, bt, w, h2);
      ctx.fillStyle = "#1a1210";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      fillMid(ctx, g, bx, bt + h2 / 2);
    },
    // A small stage: the time, the points and the task get their own strip above the yard.
    view: function (goal, cw, ch) { return oniSmall(cw, ch) ? stripView(goal, cw, ch, 42) : false; },
    drawHud: function (ctx, game, cw, ch) {
      const small = oniSmall(cw, ch);
      const by = small ? 20 : bannerY(cw);
      const st = game.st;
      st.bannerPx = by + (small ? 22 : 28);
      const left = Math.max(0, Math.ceil((st.endAt - A.now()) / 1000));
      ctx.font = "600 13px " + FONT_UI;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#f1ece0";
      const pts = gx("points", { n: Math.floor(game.scores[A.myRef()] || 0) });
      if (small) {
        ctx.fillStyle = "rgba(14,10,18,0.85)";
        ctx.fillRect(0, 0, cw, 42);
        ctx.fillStyle = "#f1ece0";
        ctx.font = "600 12px " + FONT_UI;
        ctx.fillText(gx("timeLeft", { n: left }) + " · " + pts, 10, 5);
      } else {
        ctx.fillText(gx("timeLeft", { n: left }), 12, 12);
        ctx.fillText(pts, 12, 30);
      }
      const hs = A.heroes();
      const o = hs[st.oni];
      if (!o) return;
      const msg = st.oni === A.myRef() ? gx("oniYou") : gx("oniChase", { name: A.heroName(o) });
      ctx.fillStyle = st.oni === A.myRef() ? "#fca5a5" : "#fde68a";
      if (small) {
        ctx.font = "700 13px " + FONT_UI;
        ctx.fillText(msg, 10, by, cw - 20);
        return;
      }
      ctx.font = "700 15px " + FONT_UI;
      ctx.textAlign = "center";
      const w = Math.min(cw - 20, ctx.measureText(msg).width + 30);
      ctx.fillStyle = "rgba(14,10,18,0.82)";
      ctx.fillRect(cw / 2 - w / 2, by, w, 28);
      ctx.fillStyle = st.oni === A.myRef() ? "#fca5a5" : "#fde68a";
      ctx.fillText(msg, cw / 2, by + 6, cw - 30);
    }
  };
  F.ENGINES.oni = oni;

  // --- Sentences (Sentence Bridge, and Siege's boss) ----------------------------------------
  // Beginner sentences split into word cards: [kana cards, kanji cards, English, Korean].
  // The kana cards are what a player types (Siege); kanji cards show with their reading.
  const SENTENCES = [
    [["わたし", "は", "がくせい", "です"], ["私", "は", "学生", "です"], "I am a student.", "저는 학생입니다."],
    [["たなかさん", "は", "せんせい", "です"], ["田中さん", "は", "先生", "です"], "Ms. Tanaka is a teacher.", "다나카 씨는 선생님입니다."],
    [["これ", "は", "ほん", "です"], ["これ", "は", "本", "です"], "This is a book.", "이것은 책입니다."],
    [["やまださん", "は", "かいしゃいん", "です"], ["山田さん", "は", "会社員", "です"], "Mr. Yamada is an office worker.", "야마다 씨는 회사원입니다."],
    [["いま", "なんじ", "です", "か"], ["今", "何時", "です", "か"], "What time is it now?", "지금 몇 시입니까?"],
    [["まいにち", "がっこう", "へ", "いきます"], ["毎日", "学校", "へ", "行きます"], "I go to school every day.", "매일 학교에 갑니다."],
    [["あさ", "コーヒー", "を", "のみます"], ["朝", "コーヒー", "を", "飲みます"], "I drink coffee in the morning.", "아침에 커피를 마십니다."],
    [["ここ", "は", "にほん", "です"], ["ここ", "は", "日本", "です"], "This is Japan.", "여기는 일본입니다."],
    [["わたし", "は", "いしゃ", "では", "ありません"], ["私", "は", "医者", "では", "ありません"], "I am not a doctor.", "저는 의사가 아닙니다."],
    [["ねこ", "が", "すき", "です"], ["ねこ", "が", "好き", "です"], "I like cats.", "고양이를 좋아합니다."],
    [["ほん", "を", "よみます"], ["本", "を", "読みます"], "I read a book.", "책을 읽습니다."],
    [["みず", "を", "ください"], ["水", "を", "ください"], "Water, please.", "물 주세요."],
    [["えき", "は", "どこ", "です", "か"], ["駅", "は", "どこ", "です", "か"], "Where is the station?", "역은 어디입니까?"],
    [["あした", "は", "やすみ", "です"], ["明日", "は", "休み", "です"], "Tomorrow is a day off.", "내일은 쉬는 날입니다."],
    [["ともだち", "と", "はなします"], ["友だち", "と", "話します"], "I talk with a friend.", "친구와 이야기합니다."],
    [["やま", "は", "たかい", "です"], ["山", "は", "高い", "です"], "The mountain is tall.", "산은 높습니다."],
    [["かわ", "で", "およぎます"], ["川", "で", "泳ぎます"], "I swim in the river.", "강에서 수영합니다."],
    [["せんせい", "は", "ちゅうごくじん", "です"], ["先生", "は", "中国人", "です"], "The teacher is Chinese.", "선생님은 중국인입니다."],
    [["きんようび", "に", "えいが", "を", "みます"], ["金曜日", "に", "映画", "を", "見ます"], "I watch a movie on Friday.", "금요일에 영화를 봅니다."],
    [["これ", "は", "いくら", "です", "か"], ["これ", "は", "いくら", "です", "か"], "How much is this?", "이것은 얼마입니까?"],
    [["おちゃ", "を", "のみません"], ["お茶", "を", "飲みません"], "I don't drink tea.", "차를 마시지 않습니다."],
    [["ごご", "に", "べんきょう", "します"], ["午後", "に", "勉強", "します"], "I study in the afternoon.", "오후에 공부합니다."]
  ];
  function sentenceMeaning(i) {
    const s = SENTENCES[i];
    if (!s) return "";
    return A.lang() === "kr" ? s[3] : A.lang() === "jp" ? "" : s[2];
  }
  // Card c of sentence i: { w: shown, r: reading (kanji cards only) }.
  function card(i, c, kanji) {
    const s = SENTENCES[i];
    if (!s) return { w: "", r: "" };
    const k = s[0][c] || "";
    const j = s[1][c] || k;
    return kanji && j !== k ? { w: j, r: k } : { w: k, r: "" };
  }

  // --- Sentence Bridge (SE corner) ------------------------------------------------------------
  // Each hero holds a word card of a sentence; the word planks over the river are numbered from
  // the west bank. When every card holder stands on their word's plank at once, everyone crosses.
  // Standing on another word's plank (more than a moment) drops that hero in the river: back to
  // the bank, and 3 s off the clock. 5 sentences, 30 s each.
  const BRIDGE = A.ZONES.bridge;
  const PLANK0 = A.RIVER.x;
  const PY = A.PLANK_Y;
  const BRIDGE_ROUNDS = 5;
  const BRIDGE_MS = 25000;
  // The meaning (en / kr) shows only after this long: first try the Japanese itself.
  const BRIDGE_HINT_MS = 10000;
  const BRIDGE_WRONG_MS = 700;
  const BRIDGE_PENALTY_MS = 3000;
  const BRIDGE_GAP_MS = 2600;
  // Bank spots below the arena's top rows, so a hero's card isn't hidden under the banner.
  const BANK = [[17, 13], [18, 14], [16, 16], [18, 17], [16, 13], [17, 18], [15, 15], [19, 13], [15, 18], [19, 16], [16, 14], [18, 16]];
  function bankSpot(i) {
    const p = BANK[i % BANK.length];
    return A.spotNear(p[0], p[1], BRIDGE);
  }
  function plankAt(x, y, n) {
    if (y !== PY || x < PLANK0 || x >= PLANK0 + n) return -1;
    return x - PLANK0;
  }
  const bridge = {
    // 3 a sentence, and 2 more before the hint.
    most: BRIDGE_ROUNDS * 5,
    // Most sentences crossed: a win (fireworks).
    won: function (game) { return (game.st.crosses || 0) * 2 > BRIDGE_ROUNDS; },
    // Everyone crosses together: one team score in the results.
    coop: true,
    spawn: function (i) { return bankSpot(i); },
    begin: function (game) {
      game.st = { kanji: A.mode() === "kanji", r: 0, sent: -1, holders: [], phase: "wait", timer: 1500, endAt: 0, wrong: {}, flash: {}, used: [] };
      A.say(gx("bridgeHow"), 8000);
    },
    deal: function (game) {
      const st = game.st;
      const hs = A.heroes();
      const n = game.refs.length;
      const fits = SENTENCES.map(function (_, i) { return i; }).filter(function (i) {
        const len = SENTENCES[i][0].length;
        return len <= Math.max(3, n) && st.used.indexOf(i) < 0;
      });
      const pickFrom = fits.length ? fits : SENTENCES.map(function (_, i) { return i; }).filter(function (i) { return SENTENCES[i][0].length <= Math.max(3, n); });
      const sent = pickFrom[Math.floor(Math.random() * pickFrom.length)];
      st.used.push(sent);
      const len = SENTENCES[sent][0].length;
      // Players hold cards first (spirits fill the rest); who holds which word is shuffled.
      const people = A.shuffle(game.refs.filter(function (r) { return hs[r] && !hs[r].bot; }));
      const spirits = A.shuffle(game.refs.filter(function (r) { return !hs[r] || hs[r].bot; }));
      const holders = A.shuffle(people.concat(spirits).slice(0, len));
      A.emit("cards", [st.r + 1, BRIDGE_ROUNDS, sent].concat(holders));
    },
    ev: function (game, e, a) {
      const st = game.st;
      const hs = A.heroes();
      if (e === "cards") {
        st.r = A.clamp(a[0], 1, BRIDGE_ROUNDS);
        st.sent = a[2] | 0;
        // A word a plank, no more (a sentence this page does not have shows blank cards).
        st.holders = a.slice(3, 3 + (SENTENCES[st.sent] ? SENTENCES[st.sent][0].length : A.RIVER.w));
        st.endAt = A.now() + BRIDGE_MS;
        st.hintAt = A.now() + BRIDGE_HINT_MS;
        st.phase = "go";
        st.wrong = {};
        st.flash = {};
        st.crossed = false;
        game.refs.forEach(function (r, i) {
          const h = hs[r];
          if (!h) return;
          h.plan = null;
          if (h.me || (h.bot && A.authority())) {
            const sp = bankSpot(i);
            A.place(h, sp.x, sp.y);
          }
        });
        const mine = st.holders.indexOf(A.myRef());
        if (game.refs.indexOf(A.myRef()) >= 0) {
          A.say(mine >= 0 ? gx("yourWord", { w: card(st.sent, mine, st.kanji).w }) : gx("noWord"), 5000);
        }
      } else if (e === "miss") {
        const ref = a[0] | 0;
        if (game.refs.indexOf(ref) < 0) return;
        const h = hs[ref];
        st.flash[a[1] | 0] = A.now();
        st.endAt -= BRIDGE_PENALTY_MS;
        if (h) {
          A.say(gx("fellIn", { name: A.heroName(h) }), 3000);
          if (h.me || (h.bot && A.authority())) {
            const sp = bankSpot(game.refs.indexOf(ref));
            A.place(h, sp.x, sp.y);
          }
          h.stun = 1000;
          h.plan = null;
        }
        if (ref === A.myRef()) A.sfx("miss");
      } else if (e === "cross") {
        st.phase = "after";
        st.crossed = (a[1] | 0) >= 0;
        st.timer = BRIDGE_GAP_MS;
        if (st.crossed) {
          st.crosses = (st.crosses || 0) + 1;
          const early = (a[1] | 0) > BRIDGE_MS - BRIDGE_HINT_MS;
          const pts = 3 + (early ? 2 : 0);
          game.refs.forEach(function (r) { game.scores[r] = (game.scores[r] || 0) + pts; });
          A.say((early ? gx("bridgeBonus") : gx("crossed")) + " " + sentenceLine(st), 4000);
          A.sfx("type");
        } else {
          A.say(gx("tooSlow") + " " + sentenceLine(st), 5000);
        }
      }
    },
    tick: function (game, dt) {
      const st = game.st;
      const hs = A.heroes();
      if (st.phase === "go") {
        const n = st.holders.length;
        let all = n > 0;
        st.holders.forEach(function (ref, i) {
          const h = hs[ref];
          if (!h || h.x !== PLANK0 + i || h.y !== PY) all = false;
        });
        if (all) {
          A.emit("cross", [st.r, Math.max(0, Math.round(st.endAt - A.now()))]);
          return;
        }
        if (A.now() >= st.endAt) {
          A.emit("cross", [st.r, -1]);
          return;
        }
        // Someone on another word's plank (not just passing over it).
        game.refs.forEach(function (ref) {
          const h = hs[ref];
          if (!h) return;
          const p = plankAt(h.x, h.y, n);
          if (p < 0 || st.holders[p] === ref) {
            st.wrong[ref] = 0;
            return;
          }
          st.wrong[ref] = (st.wrong[ref] || 0) + dt;
          if (st.wrong[ref] >= BRIDGE_WRONG_MS) {
            st.wrong[ref] = 0;
            A.emit("miss", [ref, p]);
          }
        });
        return;
      }
      st.timer -= dt;
      if (st.timer > 0) return;
      if (st.phase === "after" && st.r >= BRIDGE_ROUNDS) {
        st.phase = "done";
        A.endGame();
        return;
      }
      if (st.phase === "wait" || st.phase === "after") {
        st.phase = "dealing";
        bridge.deal(game);
      }
    },
    // A spirit with a card thinks a few seconds, then walks to its word's plank.
    bot: function (game, h, dt) {
      const st = game.st;
      if (st.phase !== "go" || h.stun > 0) return;
      const i = st.holders.indexOf(h.ref);
      if (i < 0) return;
      if (!h.plan) h.plan = { wait: 1800 + Math.random() * 3200 };
      if (h.plan.wait > 0) {
        h.plan.wait -= dt;
        if (h.plan.wait <= 0) A.walkTo(h, PLANK0 + i, PY);
      }
    },
    // Heroes side by side on the planks: their names would run together (the tray's chips
    // say who holds what).
    hideName: function (game, h) {
      return game.st.holders.length > 0 && plankAt(h.x, h.y, A.RIVER.w) >= 0;
    },
    // Room under the arena for the sentence tray.
    view: function (goal, cw, ch) {
      goal.h += ch < 520 ? 3.6 : 2.6;
      return true;
    },
    drawGround: function (ctx, game) {
      const st = game.st;
      const n = st.holders.length;
      const now = A.now();
      const hs = A.heroes();
      for (let i = 0; i < A.RIVER.w; i += 1) {
        const X = (PLANK0 + i) * T;
        const Y = PY * T;
        // Planks past the sentence's last word are not part of this round.
        if (i >= n) {
          ctx.fillStyle = "rgba(8,6,12,0.55)";
          ctx.fillRect(X, Y, T, T);
          continue;
        }
        const h = hs[st.holders[i]];
        const ok = h && h.x === PLANK0 + i && h.y === PY;
        if (ok || (st.phase === "after" && st.crossed)) {
          ctx.fillStyle = "rgba(110,231,160,0.4)";
          ctx.fillRect(X + 2, Y + 2, T - 4, T - 4);
        }
        const f = st.flash[i];
        if (f && now - f < 700) {
          ctx.fillStyle = "rgba(225,29,72," + (0.6 * (1 - (now - f) / 700)) + ")";
          ctx.fillRect(X, Y, T, T);
        }
        // The plank's number, big and centred, in a dark disc so it reads on the red wood.
        const k = Math.max(1, A.labelSize() / 12);
        const r = Math.min(T * 0.36, 7 * k);
        ctx.fillStyle = "rgba(20,12,10,0.75)";
        ctx.beginPath();
        ctx.arc(X + T / 2, Y + T - r - 1, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde68a";
        ctx.font = "800 " + (r * 1.35) + "px " + FONT_UI;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), X + T / 2, Y + T - r - 0.5);
      }
    },
    // Word cards over the holders' heads, on top of everything, at a steady size on screen.
    drawTop: function (ctx, game) {
      const st = game.st;
      if (st.sent < 0) return;
      const hs = A.heroes();
      const k = A.labelSize() / 12;
      // Mine last, so it is never covered.
      const order = st.holders.map(function (ref, i) { return i; }).sort(function (a, b) {
        return (st.holders[a] === A.myRef()) - (st.holders[b] === A.myRef());
      });
      order.forEach(function (i) {
        const h = hs[st.holders[i]];
        if (!h) return;
        const s = A.heroScreen(h);
        const c = card(st.sent, i, st.kanji);
        const fw = 15 * k;
        const fr = 9 * k;
        ctx.font = "700 " + fw + "px " + FONT_JA;
        let w = ctx.measureText(c.w).width;
        if (c.r) {
          ctx.font = "600 " + fr + "px " + FONT_JA;
          w = Math.max(w, ctx.measureText(c.r).width);
        }
        w += 12 * k;
        const hgt = (c.r ? 32 : 22) * k;
        const top = s.y - 16 - hgt - 4 * k;
        const ok = h.x === PLANK0 + i && h.y === PY;
        cardBox(ctx, s.x - w / 2, top, w, hgt, 4 * k, h.me ? "#fde68a" : "#faf4e6", ok ? "#16a34a" : h.me ? "#b45309" : "#7a1f26", (ok ? 2.2 : 1.4) * k);
        // A little tail down to the holder.
        ctx.fillStyle = h.me ? "#fde68a" : "#faf4e6";
        ctx.beginPath();
        ctx.moveTo(s.x - 3 * k, top + hgt - 0.5);
        ctx.lineTo(s.x + 3 * k, top + hgt - 0.5);
        ctx.lineTo(s.x, top + hgt + 4 * k);
        ctx.fill();
        ctx.fillStyle = "#1a1210";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (c.r) {
          ctx.fillStyle = "#6b4f3a";
          ctx.font = "600 " + fr + "px " + FONT_JA;
          ctx.fillText(c.r, s.x, top + 8 * k);
          ctx.fillStyle = "#1a1210";
          ctx.font = "700 " + fw + "px " + FONT_JA;
          ctx.fillText(c.w, s.x, top + 21.5 * k);
        } else {
          ctx.font = "700 " + fw + "px " + FONT_JA;
          fillMid(ctx, c.w, s.x, top + hgt / 2);
        }
      });
    },
    drawHud: function (ctx, game, cw, ch) {
      const by = bannerY(cw);
      const st = game.st;
      const hs = A.heroes();
      ctx.font = "600 13px " + FONT_UI;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#f1ece0";
      ctx.fillText(gx("round", { n: Math.max(1, st.r), total: BRIDGE_ROUNDS }), 12, 12);
      if (st.phase === "go") ctx.fillText(gx("timeLeft", { n: Math.max(0, Math.ceil((st.endAt - A.now()) / 1000)) }), 12, 30);
      ctx.fillText(gx("score", { n: game.scores[A.myRef()] || 0 }), 12, 48);
      if (st.sent < 0) return;
      // Top: what the sentence means (and, after the round, the sentence itself).
      let meaning = sentenceMeaning(st.sent);
      const hintIn = Math.ceil(((st.hintAt || 0) - A.now()) / 1000);
      if (st.phase === "go" && hintIn > 0) meaning = gx("bridgeHint", { n: hintIn });
      const top = st.phase === "after" ? sentenceLine(st) : meaning;
      if (top) {
        const jaTop = st.phase === "after";
        ctx.font = "700 " + (cw < 560 ? 16 : 19) + "px " + (jaTop ? FONT_JA : FONT_UI);
        ctx.textAlign = "center";
        const w = Math.min(cw - 20, ctx.measureText(top).width + 34);
        cardBox(ctx, cw / 2 - w / 2, by, w, 34, 8, "rgba(14,10,18,0.86)", jaTop ? (st.crossed ? "#16a34a" : "#b45309") : "rgba(253,230,138,0.45)", 1.5);
        ctx.fillStyle = "#fde68a";
        ctx.textBaseline = "middle";
        ctx.fillText(top, cw / 2, by + 17.5, cw - 34);
      }
      // Bottom: the sentence tray. One slot per plank: the card of whoever stands on it now
      // (green if it is that word's plank), or the right card after the round.
      const n = st.holders.length;
      if (!n) return;
      const gap = 6;
      const sw = Math.min(132, (cw - 24 - gap * (n - 1)) / n);
      const sh = st.kanji ? 58 : 48;
      const tw = sw * n + gap * (n - 1);
      const x0 = cw / 2 - tw / 2;
      const y0 = ch - sh - 12;
      // The cards in play, by holder (not in sentence order), so everyone can read them.
      const chips = [];
      game.refs.forEach(function (ref) {
        const i = st.holders.indexOf(ref);
        if (i >= 0 && hs[ref]) chips.push({ i: i, ref: ref });
      });
      ctx.font = "700 14px " + FONT_JA;
      let cwSum = 0;
      chips.forEach(function (c) {
        const cd = card(st.sent, c.i, st.kanji);
        ctx.font = "700 17px " + FONT_JA;
        let ww = ctx.measureText(cd.w).width;
        if (cd.r) {
          ctx.font = "600 10px " + FONT_JA;
          ww = Math.max(ww, ctx.measureText(cd.r).width);
        }
        ctx.font = "600 11px " + FONT_UI;
        c.w = Math.max(ww, ctx.measureText(A.heroName(hs[c.ref])).width) + 18;
        cwSum += c.w + 6;
      });
      const fit = Math.min(1, (cw - 24) / Math.max(1, cwSum));
      let cx = cw / 2 - (cwSum * fit) / 2;
      const chH = st.kanji ? 50 : 40;
      const cy = y0 - chH - 10;
      ctx.fillStyle = "rgba(14,10,18,0.7)";
      ctx.fillRect(0, cy - 8, cw, ch - cy + 8);
      chips.forEach(function (c) {
        const cd = card(st.sent, c.i, st.kanji);
        const h = hs[c.ref];
        const w = c.w * fit;
        const placed = h.x === PLANK0 + c.i && h.y === PY;
        cardBox(ctx, cx, cy, w, chH, 6, h.me ? "rgba(253,230,138,0.95)" : "rgba(250,244,230,0.92)", placed ? "#16a34a" : "rgba(0,0,0,0)", 2);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#1a1210";
        const dy = st.kanji ? 10 : 0;
        if (cd.r) {
          ctx.fillStyle = "#6b4f3a";
          ctx.font = "600 " + Math.round(10 * fit) + "px " + FONT_JA;
          ctx.fillText(cd.r, cx + w / 2, cy + 8, w - 6);
          ctx.fillStyle = "#1a1210";
        }
        ctx.font = "700 " + Math.round(17 * fit) + "px " + FONT_JA;
        ctx.fillText(cd.w, cx + w / 2, cy + 14 + dy, w - 6);
        ctx.fillStyle = "#6b4f3a";
        ctx.font = "600 " + Math.round(11 * fit) + "px " + FONT_UI;
        ctx.fillText(A.heroName(h), cx + w / 2, cy + 31 + dy, w - 6);
        cx += (c.w + 6) * fit;
      });
      for (let i = 0; i < n; i += 1) {
        const x = x0 + i * (sw + gap);
        let who = -1;
        game.refs.forEach(function (ref) {
          const h = hs[ref];
          if (h && h.x === PLANK0 + i && h.y === PY) who = ref;
        });
        let ci = -1;
        let edge = "rgba(241,212,138,0.35)";
        let fill = "rgba(40,24,22,0.85)";
        if (st.phase === "after") {
          ci = i;
          edge = st.crossed ? "#16a34a" : "#f59e0b";
          fill = "rgba(250,244,230,0.95)";
        } else if (who >= 0 && st.holders.indexOf(who) >= 0) {
          ci = st.holders.indexOf(who);
          const right = ci === i;
          edge = right ? "#16a34a" : "#e11d48";
          fill = right ? "rgba(220,252,231,0.96)" : "rgba(254,226,226,0.96)";
        }
        cardBox(ctx, x, y0, sw, sh, 8, fill, edge, ci >= 0 ? 2.2 : 1.2);
        // Plank number, top left.
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.font = "800 11px " + FONT_UI;
        ctx.fillStyle = ci >= 0 ? "#7a1f26" : "#f1d48a";
        ctx.fillText(String(i + 1), x + 6, y0 + 4);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (ci < 0) {
          ctx.fillStyle = "rgba(241,212,138,0.35)";
          ctx.font = "700 18px " + FONT_UI;
          ctx.fillText("?", x + sw / 2, y0 + sh / 2 + 2);
          continue;
        }
        const cd = card(st.sent, ci, st.kanji);
        const big = Math.min(20, sw / Math.max(1, cd.w.length) * 0.9);
        if (cd.r) {
          ctx.fillStyle = "#6b4f3a";
          ctx.font = "600 " + Math.min(11, big * 0.6) + "px " + FONT_JA;
          ctx.fillText(cd.r, x + sw / 2, y0 + 16, sw - 8);
        }
        ctx.fillStyle = "#1a1210";
        ctx.font = "700 " + big + "px " + FONT_JA;
        if (cd.r) ctx.fillText(cd.w, x + sw / 2, y0 + 37, sw - 8);
        else fillMid(ctx, cd.w, x + sw / 2, y0 + sh / 2, sw - 8);
      }
    }
  };
  // A rounded card.
  function cardBox(ctx, x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke && lw) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  // The sentence in order, as its cards read ("私 は 学生 です").
  function sentenceLine(st) {
    const s = SENTENCES[st.sent];
    if (!s) return "";
    return s[0].map(function (_, i) { return card(st.sent, i, st.kanji).w; }).join(" ");
  }
  F.ENGINES.bridge = bridge;

  // --- Siege (the shrine, NE corner, co-op) ---------------------------------------------------
  // Spirits walk in from the courtyard's edges toward the shrine, each carrying a word. Typing a
  // word (its romaji; a kanji word by its reading) makes your hero strike that spirit. Three
  // waves, then a big spirit whose sentence is split between the heroes: each types their own
  // cards. A spirit at the shrine costs it a lantern (10); the big one puts them all out.
  const SIEGE = A.ZONES.siege;
  const SHRINE = { x: 24, y: 5 };
  const SIEGE_HP = 10;
  // Four waves, each bigger, quicker to come and faster on its feet.
  const WAVES = [
    { n: 8, every: 1500, speed: 0.48 },
    { n: 10, every: 1200, speed: 0.56 },
    { n: 12, every: 1000, speed: 0.64 },
    { n: 14, every: 850, speed: 0.72 }
  ];
  const BOSS_SPEED = 0.16;
  // More spirits than ever come at once (a wave and the big one).
  const MOBS_MAX = 40;
  // Where a spirit comes in (sent in tenths of a tile): in the courtyard.
  function mobFrom(x, y) {
    return { x: A.clamp(x, SIEGE.x * 10, (SIEGE.x + SIEGE.w) * 10) / 10, y: A.clamp(y, SIEGE.y * 10, (SIEGE.y + SIEGE.h) * 10) / 10 };
  }
  const REACH = 1.25;
  // Kana words the player can read (2-5 kana); too few: the first words of the list.
  function siegeKanaWords() {
    const kana = K();
    if (!kana || !kana.WORDS) return [];
    const ok = [];
    kana.WORDS.forEach(function (w, i) {
      const toks = kana.tokens(w[0]);
      if (toks.length >= 2 && toks.length <= 5 && toks.every(kana.isKnown)) ok.push(i);
    });
    if (ok.length >= 6) return ok;
    return kana.WORDS.map(function (_, i) { return i; }).slice(0, 24);
  }
  // Learned kanji words (index in kanjiList); too few: the first two kanji sets (numbers).
  function siegeKanjiWords() {
    const known = knownKanjiIdx();
    if (known.length >= 4) return known;
    const kana = K();
    const sets = kana.kanjiSets ? kana.kanjiSets() : [];
    const list = kana.kanjiList();
    const out = [];
    (sets[0] || []).concat(sets[1] || []).forEach(function (wd) {
      for (let i = 0; i < list.length; i += 1) if (list[i][0] === wd) out.push(i);
    });
    return out;
  }
  // The words of the big spirit's sentence, as typed ([] for a sentence this page does not have).
  function bossWords(st) {
    const s = st.boss && SENTENCES[st.boss.sent];
    return s ? s[0] : [];
  }
  function mobWord(m) {
    if (m.kind === 1) return (K().kanjiList()[m.word] || [""])[0];
    return (K().WORDS[m.word] || [""])[0];
  }
  function mobJudge(m, typed) {
    const kana = K();
    if (m.kind === 1) {
      const row = kana.kanjiList()[m.word];
      const j = row ? kana.judgeKanji(row, typed) : "no";
      return j === "other" ? "part" : j;
    }
    return kana.judgeWord((kana.WORDS[m.word] || [""])[0], typed);
  }
  // Does text start (or finish) any word on the field, or one of my sentence cards?
  function siegeFits(st, text) {
    const me = A.myRef();
    const anyMob = Object.keys(st.mobs).some(function (k) {
      const m = st.mobs[k];
      return m.kind !== 2 && mobJudge(m, text) !== "no";
    });
    if (anyMob) return true;
    return bossCardsOf(st, me).some(function (c) {
      return K().judgeWord(bossWords(st)[c], text) !== "no";
    });
  }
  // What a wrong key could have been aimed at, for its tip: the words nearest the shrine first,
  // then my cards of the big spirit's sentence.
  function siegeAims(st, now) {
    return Object.keys(st.mobs).map(function (k) { return st.mobs[k]; }).filter(function (m) { return m.kind !== 2; })
      .sort(function (a, b) { return mobPos(a, now).left - mobPos(b, now).left; })
      .map(function (m) {
        const row = m.kind === 1 ? K().kanjiList()[m.word] : null;
        return { w: mobWord(m), rs: row ? row[4] : [mobWord(m)], kanji: !!row };
      })
      .concat(bossCardsOf(st, A.myRef()).map(function (c) {
        return { w: bossWords(st)[c], rs: [bossWords(st)[c]], kanji: false };
      }));
  }
  function mobPos(m, now) {
    const dx = SHRINE.x - m.sx;
    const dy = SHRINE.y - m.sy;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const go = Math.max(0, Math.min(d - REACH + 0.05, (now - m.born) / 1000 * m.speed));
    return { x: m.sx + dx / d * go, y: m.sy + dy / d * go, left: d - go };
  }
  // A start on the courtyard's edge (in tile units, tile centres at +0.5).
  function edgeSpot(rnd) {
    const side = Math.floor(rnd() * 4);
    const x0 = SIEGE.x + 0.5;
    const x1 = SIEGE.x + SIEGE.w - 0.5;
    const y0 = SIEGE.y + 0.4;
    const y1 = SIEGE.y + SIEGE.h - 0.5;
    if (side === 0) return { x: x0, y: y0 + rnd() * (y1 - y0) };
    if (side === 1) return { x: x1, y: y0 + rnd() * (y1 - y0) };
    if (side === 2) return { x: x0 + rnd() * (x1 - x0), y: y0 };
    return { x: x0 + rnd() * (x1 - x0), y: y1 };
  }
  function bossCardsOf(st, ref) {
    const out = [];
    if (!st.boss) return out;
    st.boss.refs.forEach(function (r, i) { if (!st.boss.done[i] && bossRef(st, i) === ref) out.push(i); });
    return out;
  }
  // Who types card i: the hero it was dealt to, or, when that one has left the room, the next one
  // in the deal who is still here (every page works it out alike).
  function bossRef(st, i) {
    const refs = st.boss.refs;
    const hs = A.heroes();
    if (hs[refs[i]]) return refs[i];
    for (let k = 1; k <= refs.length; k += 1) {
      const r = refs[(i + k) % refs.length];
      if (hs[r]) return r;
    }
    const all = (A.game() ? A.game().refs : []).filter(function (r) { return hs[r]; });
    return all.length ? all[i % all.length] : refs[i];
  }
  const siege = {
    // Every spirit a kanji one struck by the same hero (2 each), the big spirit's 5, and all its
    // words (2 each).
    most: WAVES.reduce(function (n, w) { return n + w.n; }, 0) * 2 + 5 + 2 * SENTENCES.reduce(function (n, s) { return Math.max(n, s[0].length); }, 0),
    // The big spirit driven off: a win (fireworks).
    won: function (game) { return !!game.st.won; },
    typing: function (game) { return game.refs.indexOf(A.myRef()) >= 0; },
    // Narrow (phones): the score strip gets its own room above the courtyard, so no word is under it.
    view: function (goal, cw, ch) {
      if (cw >= 420) return false;
      return stripView(goal, cw, ch, 44);
    },
    spawn: function (i) {
      const sp = [[22, 6], [25, 6], [22, 3], [25, 3], [21, 5], [26, 5], [23, 7], [24, 2], [20, 4], [27, 4], [23, 2], [24, 7]];
      const p = sp[i % sp.length];
      return A.spotNear(p[0], p[1], SIEGE);
    },
    begin: function (game) {
      game.st = { kanji: A.mode() === "kanji", hp: SIEGE_HP, wave: 0, mobs: {}, bolts: [], boss: null, nextId: 1, queue: 0, spawnT: 1500, phase: "wave", gap: 0, over: false };
      A.say(game.st.kanji ? gx("siegeHowKanji") : gx("siegeHow"), 7000);
    },
    start: function (game) {
      game.st.words = siegeKanaWords();
      game.st.kwords = game.st.kanji ? siegeKanjiWords() : [];
      A.emit("wave", [1, WAVES.length]);
    },
    ev: function (game, e, a) {
      const st = game.st;
      const hs = A.heroes();
      const now = A.now();
      if (e === "wave") {
        st.wave = A.clamp(a[0], 1, WAVES.length);
        if (A.authority()) {
          st.queue = WAVES[st.wave - 1].n;
          st.spawnT = 1200;
        }
      } else if (e === "mob") {
        if (a.length < 6 || Object.keys(st.mobs).length >= MOBS_MAX) return;
        const from = mobFrom(a[3], a[4]);
        st.mobs[a[0]] = { id: a[0] | 0, kind: a[1] === 1 ? 1 : 0, word: a[2] | 0, sx: from.x, sy: from.y, speed: Math.max(0, a[5]) / 1000, born: now };
      } else if (e === "boss") {
        if (a.length < 5) return;
        const id = a[0] | 0;
        const from = mobFrom(a[2], a[3]);
        st.boss = { id: id, sent: a[1] | 0, refs: [], done: {} };
        // One hero a word. (With a sentence this page does not have, it still comes, without words.)
        st.boss.refs = a.slice(5, 5 + bossWords(st).length);
        st.mobs[id] = { id: id, kind: 2, word: a[1] | 0, sx: from.x, sy: from.y, speed: Math.max(0, a[4]) / 1000, born: now };
        A.say(gx("bossCome"), 5000);
      } else if (e === "kill") {
        const m = st.mobs[a[0]];
        const ref = a[1] | 0;
        if (m) {
          const p = mobPos(m, now);
          const h = hs[ref];
          if (h) st.bolts.push({ fx: h.px + 0.5, fy: h.py + 0.2, tx: p.x, ty: p.y, at: now });
          st.bolts.push({ puff: true, tx: p.x, ty: p.y, at: now });
          delete st.mobs[a[0]];
          if (game.refs.indexOf(ref) >= 0) game.scores[ref] = (game.scores[ref] || 0) + (m.kind === 1 ? 2 : 1);
          if (m.kind === 2) {
            // Won: every page says so itself.
            st.won = true;
            st.boss = null;
            A.say(gx("won"), 6000);
          }
          if (m.kind === 2) game.refs.forEach(function (r) { game.scores[r] = (game.scores[r] || 0) + 5; });
          if (ref === A.myRef()) A.sfx("type");
        }
      } else if (e === "word") {
        if (!st.boss || st.boss.id !== (a[0] | 0)) return;
        const c = a[1] | 0;
        if (st.boss.done[c] || st.boss.refs[c] == null) return;
        st.boss.done[c] = 1;
        const ref = a[2] | 0;
        if (game.refs.indexOf(ref) >= 0) game.scores[ref] = (game.scores[ref] || 0) + 2;
        const m = st.mobs[st.boss.id];
        const h = hs[ref];
        if (m && h) {
          const p = mobPos(m, now);
          st.bolts.push({ fx: h.px + 0.5, fy: h.py + 0.2, tx: p.x, ty: p.y, at: now });
        }
        if (ref === A.myRef()) A.sfx("type");
      } else if (e === "hp") {
        st.hp = A.clamp(a[0], 0, SIEGE_HP);
        const m = st.mobs[a[1]];
        if (m) st.bolts.push({ puff: true, red: true, tx: SHRINE.x, ty: SHRINE.y, at: now });
        delete st.mobs[a[1]];
        if (st.boss && st.boss.id === (a[1] | 0)) st.boss = null;
        if (st.hp <= 0) A.say(gx("lost"), 6000);
        if (game.refs.indexOf(A.myRef()) >= 0) A.sfx("miss");
      }
    },
    tick: function (game, dt) {
      const st = game.st;
      if (st.over) return;
      const now = A.now();
      // Spirits at the shrine.
      Object.keys(st.mobs).forEach(function (k) {
        const m = st.mobs[k];
        if (mobPos(m, now).left <= REACH) {
          // The big spirit at the shrine puts out every lantern left.
          const hp = m.kind === 2 ? 0 : Math.max(0, st.hp - 1);
          A.emit("hp", [hp, m.id]);
        }
      });
      if (st.hp <= 0) {
        st.over = true;
        A.endGame();
        return;
      }
      // The big spirit, its words all typed.
      if (st.boss && st.boss.refs.every(function (_, i) { return st.boss.done[i]; })) {
        A.emit("kill", [st.boss.id, -1]);
        st.over = true;
        st.endIn = 1500;
      }
      if (st.endIn != null) return;
      if (st.queue > 0) {
        st.spawnT -= dt;
        if (st.spawnT > 0) return;
        const wv = WAVES[st.wave - 1];
        st.spawnT = wv.every;
        st.queue -= 1;
        const kanji = st.kanji && st.kwords.length && Math.random() < 0.4;
        const pool = kanji ? st.kwords : st.words;
        const p = edgeSpot(Math.random);
        const spd = wv.speed * (kanji ? 0.8 : 1);
        A.emit("mob", [st.nextId++, kanji ? 1 : 0, pool[Math.floor(Math.random() * pool.length)], Math.round(p.x * 10), Math.round(p.y * 10), Math.round(spd * 1000)]);
        return;
      }
      if (Object.keys(st.mobs).length || st.boss) return;
      st.gap += dt;
      if (st.gap < 2000) return;
      st.gap = 0;
      if (st.wave < WAVES.length) {
        A.emit("wave", [st.wave + 1, WAVES.length]);
        return;
      }
      if (!st.bossSent) {
        st.bossSent = true;
        // The big spirit: a sentence, each card typed by one hero (players first, round robin).
        const sent = Math.floor(Math.random() * SENTENCES.length);
        const hs = A.heroes();
        const order = A.shuffle(game.refs.filter(function (r) { return hs[r] && !hs[r].bot; })).concat(A.shuffle(game.refs.filter(function (r) { return !hs[r] || hs[r].bot; })));
        const refs = SENTENCES[sent][0].map(function (_, i) { return order[i % order.length]; });
        const p = edgeSpot(Math.random);
        A.emit("boss", [st.nextId++, sent, Math.round(p.x * 10), Math.round(p.y * 10), Math.round(BOSS_SPEED * 1000)].concat(refs));
      }
    },
    tickAll: function (game, dt) {
      const st = game.st;
      if (st.endIn != null && A.authority()) {
        st.endIn -= dt;
        if (st.endIn <= 0) {
          st.endIn = null;
          A.endGame();
        }
      }
      const now = A.now();
      st.bolts = st.bolts.filter(function (b) { return now - b.at < 450; });
    },
    act: function (game, ref, e, a) {
      const st = game.st;
      if (st.over) return;
      if (e === "hit") {
        const m = st.mobs[a[0]];
        if (m && m.kind !== 2) A.emit("kill", [m.id, ref]);
      } else if (e === "word") {
        if (!st.boss || st.boss.id !== (a[0] | 0)) return;
        const c = a[1] | 0;
        if (st.boss.refs[c] != null && bossRef(st, c) === ref && !st.boss.done[c]) A.emit("word", [st.boss.id, c, ref]);
      }
    },
    fits: function (game, text) { return siegeFits(game.st, text); },
    type: function (game, text) {
      const st = game.st;
      const inp = A.input();
      const now = A.now();
      // A word ending in ん is done at its first n; someone who types ん as nn leaves an n behind.
      // Right after such a word, a leading n that fits nothing is dropped (and not shown red).
      if (st.nGrace && now < st.nGrace && text.charAt(0) === "n") {
        if (text.length === 1) {
          // Wait for the next key: it says whether this n starts a word or was left over.
          if (inp) inp.classList.remove("is-miss");
          return;
        }
        if (!siegeFits(st, text)) {
          text = text.slice(1);
          A.setTyped(text);
        }
        st.nGrace = 0;
      } else if (text) {
        st.nGrace = 0;
      }
      let best = null;
      let part = false;
      let other = "";
      Object.keys(st.mobs).forEach(function (k) {
        const m = st.mobs[k];
        if (m.kind === 2) return;
        const j = mobJudge(m, text);
        if (m.kind === 1 && K().kanjiList()[m.word] && K().judgeKanji(K().kanjiList()[m.word], text) === "other") other = mobWord(m);
        if (j === "part") part = true;
        if (j === "ok") {
          const left = mobPos(m, now).left;
          if (!best || left < best.left) best = { m: m, left: left };
        }
      });
      // My cards of the big spirit's sentence.
      let card = -1;
      bossCardsOf(st, A.myRef()).forEach(function (c) {
        const w = bossWords(st)[c];
        const j = K().judgeWord(w, text);
        if (j === "ok" && card < 0) card = c;
        if (j === "part") part = true;
      });
      if ((best || card >= 0) && /[^n]n$|^n$/.test(text)) st.nGrace = now + 2500;
      if (best) {
        A.setTyped("");
        A.act("hit", [best.m.id]);
      } else if (card >= 0) {
        A.setTyped("");
        A.act("word", [st.boss.id, card]);
      }
      const miss = !best && card < 0 && !part && !!text;
      if (best || card >= 0) A.tip("");
      else if (other) A.tip(otherTip(other));
      else if (miss && !st.miss) A.tip(missTip(siegeAims(st, now), text));
      st.miss = miss;
      if (inp) inp.classList.toggle("is-miss", miss);
    },
    enter: function (game) {
      const inp = A.input();
      if (inp) {
        A.setTyped("");
        inp.classList.remove("is-miss");
      }
      game.st.miss = false;
    },
    // Spirits strike a spirit every few seconds (nearest the shrine first), and type their cards.
    bot: function (game, h, dt) {
      const st = game.st;
      if (st.over) return;
      h.fire = (h.fire == null ? 1500 + Math.random() * 2000 : h.fire) - dt;
      if (h.fire > 0) return;
      h.fire = 2900 + Math.random() * 2300;
      const mine = bossCardsOf(st, h.ref);
      if (mine.length) {
        A.emit("word", [st.boss.id, mine[0], h.ref]);
        return;
      }
      const now = A.now();
      let best = null;
      Object.keys(st.mobs).forEach(function (k) {
        const m = st.mobs[k];
        if (m.kind === 2) return;
        const left = mobPos(m, now).left + Math.random() * 1.5;
        if (!best || left < best.left) best = { m: m, left: left };
      });
      if (best) A.emit("kill", [best.m.id, h.ref]);
    },
    items: function (ctx, game, items) {
      const st = game.st;
      const now = A.now();
      Object.keys(st.mobs).forEach(function (k) {
        const m = st.mobs[k];
        const p = mobPos(m, now);
        items.push({ y: p.y - 0.5, d: function () { drawMob(ctx, m, p); } });
      });
    },
    drawTop: function (ctx, game) {
      const st = game.st;
      const now = A.now();
      // The words, over heroes and names; the ones nearest the shrine last, on top.
      const typed = A.typed();
      Object.keys(st.mobs).map(function (k) { return st.mobs[k]; }).map(function (m) { return { m: m, p: mobPos(m, now) }; })
        .sort(function (a, b) { return b.p.left - a.p.left; })
        .forEach(function (o) { drawMobWord(ctx, st, o.m, o.p, typed); });
      st.bolts.forEach(function (b) {
        const k = (now - b.at) / 450;
        if (b.puff) {
          ctx.fillStyle = b.red ? "rgba(225,29,72," + (0.6 * (1 - k)) + ")" : "rgba(255,240,200," + (0.7 * (1 - k)) + ")";
          ctx.beginPath();
          ctx.arc(b.tx * T, b.ty * T - 8, 8 + k * 16, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        ctx.strokeStyle = "rgba(255,220,120," + (1 - k) + ")";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.fx * T, b.fy * T);
        ctx.lineTo(b.tx * T, b.ty * T - 8);
        ctx.stroke();
      });
    },
    drawHud: function (ctx, game, cw, ch) {
      const by = bannerY(cw);
      const st = game.st;
      st.strip = cw < 420 ? 40 : 0;
      ctx.font = "600 13px " + FONT_UI;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#f1ece0";
      const wave = gx("wave", { n: Math.max(1, st.wave), total: WAVES.length });
      const score = gx("score", { n: game.scores[A.myRef()] || 0 });
      if (cw < 420) {
        // Narrow (phones): one compact line, small lanterns under it, on a dark strip, so the
        // courtyard's top rows (where spirits come in) stay in view.
        ctx.fillStyle = "rgba(14,10,18,0.7)";
        ctx.fillRect(0, 0, cw, 40);
        ctx.fillStyle = "#f1ece0";
        ctx.font = "600 12px " + FONT_UI;
        ctx.fillText(wave + " · " + score, 10, 6);
        for (let i = 0; i < SIEGE_HP; i += 1) {
          ctx.fillStyle = i < st.hp ? "#f59e0b" : "rgba(255,255,255,0.15)";
          ctx.beginPath();
          ctx.arc(14 + i * 10, 30, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillText(wave, 12, 12);
        ctx.fillText(score, 12, 30);
        // The shrine's lanterns.
        ctx.fillText(gx("shrine"), 12, 50);
        for (let i = 0; i < SIEGE_HP; i += 1) {
          ctx.fillStyle = i < st.hp ? "#f59e0b" : "rgba(255,255,255,0.15)";
          ctx.beginPath();
          ctx.arc(18 + i * 13, 74, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (st.boss) {
        const mine = bossCardsOf(st, A.myRef());
        const msg = mine.length ? gx("bossYours", { w: mine.map(function (c) { return card(st.boss.sent, c, st.kanji).w; }).join("  ") }) : gx("bossDone");
        if (cw < 420) {
          // In the strip, right of the lanterns (the big spirit's cards are just under it); only
          // the words when the whole line doesn't fit.
          const room = cw - 128;
          ctx.font = "700 13px " + FONT_JA;
          ctx.textAlign = "right";
          ctx.fillStyle = "#fde68a";
          const short = mine.length ? mine.map(function (c) { return card(st.boss.sent, c, st.kanji).w; }).join("  ") : msg;
          ctx.fillText(ctx.measureText(msg).width <= room ? msg : short, cw - 10, 22, room);
          return;
        }
        ctx.font = "700 15px " + FONT_JA;
        if (ch < 300) {
          // A short stage: under the lanterns, clear of the courtyard.
          ctx.fillStyle = "#fde68a";
          ctx.fillText(msg, 12, 92, cw / 2 - 20);
          return;
        }
        ctx.textAlign = "center";
        const w = Math.min(cw - 20, ctx.measureText(msg).width + 30);
        ctx.fillStyle = "rgba(14,10,18,0.82)";
        ctx.fillRect(cw / 2 - w / 2, by, w, 28);
        ctx.fillStyle = "#fde68a";
        ctx.fillText(msg, cw / 2, by + 6, cw - 30);
      }
    }
  };
  // A spirit: a dark wisp with red eyes, a cold light behind it so it stands out from the stones.
  function mobR(m) { return m.kind === 2 ? 15 : m.kind === 1 ? 10 : 8; }
  function mobBob(m) { return Math.sin(A.now() / 260 + m.id) * 2; }
  function drawMob(ctx, m, p) {
    const X = p.x * T;
    const Y = p.y * T;
    const big = m.kind === 2;
    const r = mobR(m);
    const bob = mobBob(m);
    A.drawGlow(ctx, m.kind === 1 ? "255,120,170" : "170,150,255", X, Y - r + bob, r * 2.6, 0.5);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(X, Y + 6, r, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = big ? "#3a1a4a" : m.kind === 1 ? "#4a2440" : "#2e2a4a";
    ctx.beginPath();
    ctx.arc(X, Y - r + bob, r, Math.PI, 0);
    ctx.lineTo(X + r, Y + bob);
    for (let i = 0; i < 4; i += 1) ctx.lineTo(X + r - (i + 0.5) * (r / 2), Y + bob + (i % 2 ? 0 : 3));
    ctx.lineTo(X - r, Y + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ff5a4a";
    ctx.fillRect(X - r * 0.45, Y - r + bob - 1, r * 0.25, r * 0.25);
    ctx.fillRect(X + r * 0.2, Y - r + bob - 1, r * 0.25, r * 0.25);
  }
  // Its word in a pill over it (lit while typing matches), at least 14 px on screen whatever the
  // zoom, and never past the edge of the view.
  function drawMobWord(ctx, st, m, p, typed) {
    const X = p.x * T;
    const v = A.view();
    // (Room for the pill over it at the top of a short view.)
    const strip = A.px(st.strip || 0);
    const top = Math.max(v.y + strip + A.px(m.kind === 2 ? 28 : 25), p.y * T - 2 * mobR(m) + mobBob(m));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (m.kind === 2) {
      if (!st.boss) return;
      // The sentence's cards in a row: typed ones dim, mine lit.
      const cards = bossWords(st).map(function (_, i) { return card(st.boss.sent, i, st.kanji).w; });
      const fs = Math.max(11, A.px(13));
      const pad = fs * 0.75;
      ctx.font = "700 " + fs + "px " + FONT_JA;
      const ws = cards.map(function (c) { return ctx.measureText(c).width + pad; });
      const total = ws.reduce(function (x, y) { return x + y + fs * 0.25; }, -fs * 0.25);
      const h = fs * 1.55;
      let x = Math.max(v.x + 2, Math.min(v.x + v.w - total - 2, X - total / 2));
      cards.forEach(function (c, i) {
        const done = st.boss.done[i];
        const mine = bossRef(st, i) === A.myRef();
        ctx.fillStyle = done ? "rgba(80,80,80,0.6)" : mine ? "rgba(253,230,138,0.97)" : "rgba(250,244,230,0.92)";
        ctx.fillRect(x, top - h - 4, ws[i], h);
        ctx.fillStyle = done ? "#bbb" : "#1a1210";
        fillMid(ctx, c, x + ws[i] / 2, top - h / 2 - 4);
        x += ws[i] + fs * 0.25;
      });
      return;
    }
    const word = mobWord(m);
    const lit = typed && mobJudge(m, typed) === "part";
    const fs = Math.max(m.kind === 1 ? 13 : 12, A.px(m.kind === 1 ? 15 : 14));
    ctx.font = "700 " + fs + "px " + FONT_JA;
    const w = ctx.measureText(word).width + fs * 0.8;
    const h = fs * 1.42;
    const cx = Math.max(v.x + w / 2 + 2, Math.min(v.x + v.w - w / 2 - 2, X));
    ctx.fillStyle = lit ? "rgba(253,230,138,0.97)" : m.kind === 1 ? "rgba(255,225,225,0.96)" : "rgba(250,244,230,0.95)";
    ctx.fillRect(cx - w / 2, top - h - 3, w, h);
    ctx.fillStyle = "#1a1210";
    fillMid(ctx, word, cx, top - h / 2 - 3);
  }
  F.ENGINES.siege = siege;

  // For the node check.
  F.GAMES_TEST = {
    floorDeal: floorDeal,
    kanaPool: kanaPool,
    twinLooks: twinLooks,
    missTip: missTip,
    SENTENCES: SENTENCES,
    GX: GX
  };
})();
