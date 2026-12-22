// Language Hell games hall (Learn English): the kana school's party games, just for fun.
// The Jester in the English town opens it. No lessons and nothing to unlock: the eight games and
// Party (language-hell-kana-games.js) play English phrases from the monsters' lines (DATA.talks),
// each with its meaning in Japanese or Korean (I18N.gloss), and rooms work as in the school
// (language-hell-kana-mp.js, the same relay). This file is the games' English content source:
// phrases fall in Phrase Rain, sentences become word tiles in Tile Scramble, words from the lines
// make the Word Chain, and Sort Rush sorts phrases by question, length or floor theme.
// Listen & Look, Pair Up, the rain and Fill the Gap play the word school's words instead, with their
// pictures and voice (schoolWords; which ones: language-hell-words.js playWords).
// Best scores live in hero.kana.en.g, the typed room name in hero.kana.en.mpn.
(function () {
  const NPC = "jester";
  // Phrases on drops, cards and bingo cells: at most this many characters.
  const SHORT = 16;
  // Words for Word Chain: this many letters or more; names never.
  const CHAIN_MIN_LEN = 3;
  const NAMES = { bob: 1, bub: 1 };
  const SORT_SIDE = 3;

  let host = null;
  let els = null;
  let open = false;
  let built = null;

  function GAMES() { return window.LANGUAGE_HELL_KANA_GAMES || null; }
  function t(key, vars) { return host && host.t ? host.t(key, vars) : key; }
  // Letters only, lower case: what a player types for a phrase ("Next, please." -> nextplease).
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z]/g, ""); }
  function wordsOf(s) { return String(s || "").split(/\s+/).map(norm).filter(Boolean); }

  // --- Content (no page needed) ------------------------------------------------
  // data: DATA (talks, themes); gloss: I18N.gloss. Returns the lists the source serves.
  function build(data, gloss) {
    const talks = (data && data.talks) || {};
    const floors = {};
    const order = [];
    Object.keys(talks).forEach(function (who) {
      Object.keys(talks[who] || {}).forEach(function (f) {
        (talks[who][f] || []).forEach(function (line) {
          if (typeof line !== "string" || !gloss || !gloss[line] || !gloss[line].jp || !gloss[line].kr) return;
          if (!floors[line]) {
            floors[line] = {};
            order.push(line);
          }
          // Floor 3 repeats lines of floor 2 for now: they are still floor 2's.
          if (+f <= 2 || !Object.keys(floors[line]).length) floors[line][f] = 1;
        });
      });
    });
    // Phrases: one per typed spelling and per meaning, so no two read or mean the same.
    const seen = {};
    const lines = order.filter(function (l) {
      const keys = ["n" + norm(l), "j" + gloss[l].jp, "k" + gloss[l].kr];
      if (keys.some(function (k) { return seen[k]; })) return false;
      keys.forEach(function (k) { seen[k] = 1; });
      return true;
    });
    const all = lines.filter(function (l) { return l.length <= SHORT; });
    const units = {};
    all.forEach(function (l) {
      const fl = Object.keys(floors[l]);
      units[l] = { script: "hira", row: -1, hira: l, floor: fl.length === 1 ? +fl[0] : 0 };
    });
    // Tile Scramble: sentences of three to seven words, [line, jp, kr].
    const words = lines.filter(function (l) {
      const n = l.split(/\s+/).length;
      return n >= 3 && n <= 7;
    }).map(function (l) { return [l, gloss[l].jp, gloss[l].kr]; });
    // Word Chain: the words of every line.
    const chainSeen = {};
    const chain = [];
    order.forEach(function (l) {
      wordsOf(l).forEach(function (w) {
        if (w.length < CHAIN_MIN_LEN || NAMES[w] || chainSeen[w]) return;
        chainSeen[w] = 1;
        chain.push([w, "", ""]);
      });
    });
    return { all: all, units: units, words: words, chain: chain, gloss: gloss };
  }

  // Look-alike phrases: those sharing the most words ("I am a doctor." / "I am a cook."), at most four.
  function looksIn(b, u) {
    if (!b.units[u]) return [];
    const mine = wordsOf(u);
    return b.all.filter(function (c) { return c !== u; }).map(function (c) {
      const theirs = wordsOf(c);
      let n = 0;
      theirs.forEach(function (w) { if (mine.indexOf(w) >= 0) n += 1; });
      return { c: c, n: n, d: Math.abs(c.length - u.length) };
    }).filter(function (e) { return e.n > 0; }).sort(function (x, y) { return y.n - x.n || x.d - y.d; }).slice(0, 4).map(function (e) { return e.c; });
  }

  // Sort Rush rules: questions or not, one or two words or more, floor 1's theme or floor 2's.
  function sortRulesIn(b, list, rnd) {
    const out = [];
    const add = function (id, a, bb, la, lb) {
      if (a.length >= SORT_SIDE && bb.length >= SORT_SIDE) out.push({ id: id, key: id, a: a, b: bb, la: la, lb: lb });
    };
    const q = function (u) { return /\?\s*$/.test(u); };
    add("ask", list.filter(q), list.filter(function (u) { return !q(u); }), ["pgSortAsk"], ["pgSortTell"]);
    const n = function (u) { return u.split(/\s+/).length; };
    add("len", list.filter(function (u) { return n(u) <= 2; }), list.filter(function (u) { return n(u) >= 3; }), ["pgSortShort"], ["pgSortLong"]);
    const fl = function (f) { return function (u) { return b.units[u] && b.units[u].floor === f; }; };
    add("floor", list.filter(fl(1)), list.filter(fl(2)), ["theme1"], ["theme2"]);
    return rnd && out.length > 1 && rnd() < 0.5 ? out.reverse() : out;
  }

  // Fill the Gap: a sentence with one word missing, and words to pick from. The gap is never the first
  // word (its capital would show), a name or a small word (a / the, is / are fit too often), and no
  // choice means nearly the same as the answer: the sentence's meaning must decide.
  const GAP_SMALL = ("the and are was not you your his her its our their this that what where how who when why " +
    "does did can much very again here him them for with from").split(" ");
  const GAP_NEAR = [["fine", "well", "ready", "welcome"], ["nice", "good"], ["job", "work"], ["doctor", "teacher", "professor"],
    ["clerk", "worker"], ["like", "enjoy"], ["everyone", "people"], ["big", "long"],
    ["take", "have", "get", "answer"], ["meal", "lunch"], ["work", "company", "office"], ["school", "class"]];
  function gapWord(s) { return String(s || "").replace(/[.,!?]+$/, ""); }
  function gapFits(tk) {
    const w = norm(tk);
    return w.length >= 3 && !NAMES[w] && GAP_SMALL.indexOf(w) < 0;
  }
  function gapNear(a, b) {
    return norm(a) === norm(b) || GAP_NEAR.some(function (g) { return g.indexOf(norm(a)) >= 0 && g.indexOf(norm(b)) >= 0; });
  }
  function shuffled(list, rnd) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rnd() * (i + 1));
      const x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }
  // { w: the sentence's row, i: the token left out, u: its word, choices: n words }, or null.
  function gapIn(words, last, n, rnd) {
    rnd = rnd || Math.random;
    const cut = function (w) { return w[0].split(/\s+/); };
    const order = shuffled(words.filter(function (w) { return w[0] !== last || words.length < 2; }), rnd);
    for (let k = 0; k < order.length; k += 1) {
      const toks = cut(order[k]);
      const at = shuffled(toks.map(function (x, i) { return i; }).filter(function (i) { return i > 0 && gapFits(toks[i]); }), rnd);
      for (let j = 0; j < at.length; j += 1) {
        const i = at[j];
        const u = gapWord(toks[i]);
        const same = [];
        const rest = [];
        words.forEach(function (w) {
          const o = cut(w);
          const frame = o.length === toks.length && o.every(function (x, m) { return m === i || norm(x) === norm(toks[m]); });
          o.forEach(function (x, m) {
            if (m > 0 && gapFits(x)) (frame && m === i ? same : rest).push(gapWord(x));
          });
        });
        const out = [u];
        // Sentences that differ in this word only first (I am a doctor. / I am a cook.), then any word.
        shuffled(same, rnd).concat(shuffled(rest, rnd)).forEach(function (x) {
          if (out.length >= n || toks.some(function (y) { return norm(y) === norm(x); })) return;
          if (!out.some(function (y) { return gapNear(x, y); })) out.push(x);
        });
        if (out.length === n) return { w: order[k], i: i, u: u, choices: shuffled(out, rnd) };
      }
    }
    return null;
  }

  // --- The word school's words --------------------------------------------------
  function W() { return window.LANGUAGE_HELL_WORDS || null; }
  // One word as the games take it. alike: some other word's picture could pass for this one's.
  function schoolWord(w) {
    const S = W();
    const x = S && Object.prototype.hasOwnProperty.call(S.WORD, w) ? S.WORD[w] : null;
    const svg = x ? S.picture(w) : "";
    if (!svg) return null;
    return {
      w: w, mean: lang() === "jp" ? x.jp : lang() === "kr" ? x.kr : "", url: S.clipUrl(w), svg: svg, rom: norm(w),
      near: function (o) { return S.alike(w, o); }, alike: Object.keys(S.WORD).some(function (o) { return o !== w && S.alike(w, o); })
    };
  }
  function schoolWords() {
    return W().playWords().map(function (p) {
      const x = schoolWord(p.w);
      return x && Object.assign(x, { known: p.known, own: p.own, wt: p.wt });
    }).filter(Boolean);
  }
  // Fill the Gap with a word: letters a learner mixes up (r and l, b and v, a and u...), two-letter
  // sounds first. The wrong ones never spell the word another way.
  const MIX = {
    sh: ["s", "ch", "th"], ch: ["sh", "t", "j"], th: ["s", "t", "f"], ee: ["i", "ea"], ea: ["i", "ee"], oo: ["u", "o"], ou: ["o", "au"],
    r: ["l", "w"], l: ["r", "n"], b: ["v", "p"], v: ["b", "f"], f: ["h", "v"], h: ["f", "w"], m: ["n", "b"], n: ["m", "l"],
    s: ["sh", "z"], t: ["d", "ch"], d: ["t", "b"], p: ["b", "t"], c: ["s", "g"], k: ["g", "t"], g: ["k", "j"], j: ["z", "g"], w: ["v", "r"],
    a: ["u", "e"], u: ["a", "o"], e: ["i", "a"], i: ["e", "a"], o: ["a", "u"]
  };
  const HARD = ["r", "l", "b", "v", "th", "sh", "f", "h", "a", "u"];
  function graphs(w) { return w.match(/sh|ch|th|ee|ea|oo|ou|./g) || []; }
  // x: a word (schoolWord). { w: [word, meaning], toks, i, u, choices }.
  function letterGap(x, n, rnd) {
    rnd = rnd || Math.random;
    const toks = graphs(x.w);
    const can = toks.map(function (k, i) { return i; }).filter(function (i) { return !!MIX[toks[i]]; });
    if (!can.length) return null;
    const hard = can.filter(function (i) { return HARD.indexOf(toks[i]) >= 0; });
    const from = hard.length && rnd() < 0.7 ? hard : can;
    const i = from[Math.floor(rnd() * from.length)];
    return { w: [x.w, x.mean], toks: toks, i: i, u: toks[i], choices: shuffled([toks[i]].concat(MIX[toks[i]].slice(0, n - 1)), rnd) };
  }

  // Typed letters against a phrase or the rest of a sentence's tiles: punctuation and spaces are
  // skipped. doneKana is the part of target the letters cover (with the punctuation after them).
  function matchPrefix(target, typed) {
    const raw = String(target || "");
    const want = norm(typed);
    let i = 0;
    const letter = function (c) { return /[a-z]/i.test(c); };
    for (let j = 0; j < want.length; j += 1) {
      while (i < raw.length && !letter(raw.charAt(i))) i += 1;
      if (i >= raw.length || raw.charAt(i).toLowerCase() !== want.charAt(j)) return { ok: false, complete: false };
      i += 1;
    }
    while (i < raw.length && !letter(raw.charAt(i))) i += 1;
    return { ok: true, complete: i >= raw.length, doneKana: raw.slice(0, i) };
  }

  // The source the games read (the kana module's shape; see language-hell-kana-games.js).
  function source(b, lang, store) {
    const meaning = function (u) {
      const g = b.gloss[u];
      if (!g) return "";
      return lang() === "kr" ? g.kr : g.jp;
    };
    // Only the school's words have a voice of their own.
    const clip = function (u) { const S = W(); return S && Object.prototype.hasOwnProperty.call(S.WORD, u) ? S.clipUrl(u) : ""; };
    const keys = {};
    ["kgRainName", "kgRainHow", "kgTwinsHow", "kgTwinsAsk", "kgTwinsPick", "kgTwinsPickTouch", "kgPairsHow",
      "kgTilesHow", "kgTilesInput", "kgTilesPick", "kgTilesPool", "kgChainHow", "kgChainWas", "kgSortHow",
      "kgTruthHow", "kgTruthWas", "kgBingoName", "kgBingoHow", "kgBingoPickTouch", "kgPool", "kgEndLives",
      "kgInput", "kgMpShare", "kgLanded", "kgMixed", "kgTipRain", "kgTipTwins", "kgTipPairs", "kgTipTiles", "kgTipChain",
      "kgTipSort", "kgTipTruth", "kgTipBingo", "kgGapHow", "kgGapSay", "kgGapPick", "kgGapPickTouch", "kgGapWas", "kgTipGap",
      "kgPopName", "kgPopHow", "kgPopPickTouch", "kgPopNew", "kgTipPop"].forEach(function (k) { keys[k] = "pg" + k.slice(2); });
    keys.kgListenHow = "pgListenHow";
    keys.kanaInput = "pgInputShort";
    keys.tipIme = "pgTipIme";
    const S = W();
    const school = S && S.playWords ? schoolWords : null;
    return {
      lang: "en",
      // The word school's words (null without the school).
      school: school,
      schoolWord: school ? schoolWord : null,
      answered: school ? S.played : null,
      letterGap: letterGap,
      ALL: b.all.slice(),
      UNITS: b.units,
      WORDS: b.words,
      keys: keys,
      matcher: { matchPrefix: matchPrefix },
      isKnown: function () { return true; },
      isOpen: function () { return open; },
      romajiOf: meaning,
      wordRomaji: meaning,
      accepts: function (u) { return [norm(u)]; },
      // A sentence's tiles are its words; a single word's are its letters (Word Chain lights the last).
      tokens: function (s) {
        s = String(s || "");
        return /\s/.test(s) ? s.split(/\s+/).filter(Boolean) : s.split("");
      },
      soundUrl: clip,
      wordSoundUrl: clip,
      looks: function (u) { return looksIn(b, u); },
      sortRules: function (list, rnd) { return sortRulesIn(b, list, rnd); },
      gapQ: gapIn,
      chainWords: function () { return b.chain.slice(); },
      // Decoy tiles: words of other sentences that this one has not got.
      tileDecoys: function (toks, n, rnd) {
        const have = toks.map(norm);
        const pool = [];
        b.words.forEach(function (w) {
          w[0].split(/\s+/).forEach(function (x) {
            if (have.indexOf(norm(x)) < 0 && pool.indexOf(x) < 0) pool.push(x);
          });
        });
        const out = [];
        while (out.length < n && pool.length) out.push(pool.splice(Math.floor((rnd || Math.random)() * pool.length), 1)[0]);
        return out;
      },
      data: store,
      gameData: function () {
        const d = store();
        if (!d) return null;
        if (!d.g || typeof d.g !== "object") d.g = {};
        return d.g;
      }
    };
  }

  // --- Page -------------------------------------------------------------------
  // The save box: hero.kana.en (hero.kana in the school's shape when it is new).
  function store() {
    const h = host && host.hero ? host.hero() : null;
    if (!h) return null;
    if (!h.kana || typeof h.kana !== "object" || !h.kana.p || typeof h.kana.p !== "object") h.kana = { v: 1, u: 0, p: {} };
    if (!h.kana.en || typeof h.kana.en !== "object") h.kana.en = {};
    return h.kana.en;
  }

  function lang() { return host && host.lang ? host.lang() : "en"; }

  // The game's side with the word school's sound. A phrase has no clip: the plain "right" sound instead.
  function gameHost() {
    const s = W() && W().sound ? W().sound() : null;
    if (!s) return host;
    return Object.assign({}, host, {
      stopUrl: s.stopUrl,
      unmute: s.unmute,
      playUrl: function (url, vol) {
        if (url) return s.playUrl(url, vol);
        if (host.sfx) host.sfx("right");
        return Promise.resolve(0);
      }
    });
  }

  function texts() {
    if (!els) return;
    els.title.textContent = t("hallSign");
    els.lead.textContent = t("pgLead");
    els.close.textContent = t("pgClose");
  }

  function close() {
    if (!open) return;
    open = false;
    const g = GAMES();
    if (g) {
      g.stop();
      g.use(null);
    }
    if (host && host.onClose) host.onClose();
  }

  // The hall's own game beside the party games: the Literal Genie (language-hell-traps.js), loaded
  // when its card is tapped. It covers the hall's window and gives it back when it closes.
  const TRAPS_THUMB = '<svg viewBox="0 0 120 80" focusable="false"><path d="M30 66q-7-6 3-12t-5-11q-14-3-15-15 0-13 17-13t17 13q-1 12-12 15 7 7-1 12-6 4-4 11Z" fill="#7a56a8"/><circle cx="30" cy="24" r="13" fill="#a582cf"/><circle cx="25" cy="24" r="2" fill="#1a1208"/><circle cx="35" cy="24" r="2" fill="#1a1208"/><path d="M24 29q6 6 12 0" fill="none" stroke="#1a1208" stroke-width="2" stroke-linecap="round"/><path d="M18 18q1-11 12-11t12 11q-12-5-24 0Z" fill="#23978b"/><g><path d="M58 66V34h12v32ZM98 66V34h12v32Z" fill="#fbe3b0"/><path d="M70 66V44h28v22Z" fill="#fffdf6"/><path d="M56 35l8-14 8 14ZM96 35l8-14 8 14Z" fill="#3d80c4"/><path d="M68 45l16-14 16 14Z" fill="#d4483a"/><path d="M79 66V56q5-6 10 0v10Z" fill="#8b5a33"/></g></svg>';
  function openTraps() {
    const L = window.LANGUAGE_HELL_LATE;
    if (!L || !open) return;
    L.load("traps", true).then(function () {
      if (!open) return;
      texts();
      window.LANGUAGE_HELL_TRAPS.open(els.root.querySelector(".hell-card"), host, store, function () {
        const g = GAMES();
        if (open && g && !g.playing()) g.render();
        const b = els.panel.querySelector('[data-kg-extra="traps"]');
        if (b) b.focus({ preventScroll: true });
      });
    }).catch(function () { els.lead.textContent = (L.TEXT[lang()] || L.TEXT.en).fail; });
  }
  function extra() {
    const d = store();
    return [{ id: "traps", name: t("trName"), how: t("trHow"), thumb: TRAPS_THUMB, best: d && d.tr ? d.tr.best || 0 : 0, open: openTraps }];
  }

  function show() {
    const g = GAMES();
    if (!els || !g || !g.use) return;
    if (!built) built = build(window.LANGUAGE_HELL_DATA, host && host.gloss ? host.gloss : null);
    open = true;
    texts();
    const s = source(built, lang, store);
    s.extra = extra;
    g.use(els.panel, s, gameHost());
    g.show();
  }

  function init(h) {
    host = h;
    const root = document.getElementById("overlay-party");
    if (!root) return;
    els = {
      root: root,
      title: root.querySelector("#party-title"),
      lead: root.querySelector("#party-lead"),
      panel: root.querySelector("#party-games"),
      close: root.querySelector("#btn-party-close")
    };
    els.close.addEventListener("click", function () {
      // In a round played alone, Back ends the round first, as Stop does; the next press leaves.
      const g = GAMES();
      if (g && g.busy && g.busy() && g.escape()) return;
      close();
    });
    root.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      // Keep the game's own Escape (pause menu) from seeing it after we close.
      e.stopPropagation();
      const g = GAMES();
      // A game round, a countdown or a score screen takes Escape first; the hall stays open.
      if (g && g.escape()) return;
      close();
    });
    window.addEventListener("rjca:langchange", function () {
      if (!open) return;
      texts();
      const g = GAMES();
      if (g && !g.playing()) g.render();
    });
  }

  window.LANGUAGE_HELL_PARTY = {
    NPC: NPC,
    init: init,
    open: show,
    close: close,
    isOpen: function () { return open; },
    // For the node check.
    build: build,
    source: source,
    matchPrefix: matchPrefix,
    looksIn: looksIn,
    gapIn: gapIn,
    gapNear: gapNear,
    letterGap: letterGap,
    graphs: graphs,
    MIX: MIX,
    sortRulesIn: sortRulesIn
  };
})();
