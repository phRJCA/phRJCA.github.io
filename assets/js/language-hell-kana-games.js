// Language Hell kana school: quick party-style games (the school's Games tab).
// Kana Rain: kana drift down the field; type a kana's romaji to catch it before it lands.
// A streak speeds the rain up and multiplies the points. 60 seconds or three landed kana.
// Twin Trouble: a romaji (or its sound) and two or three kana that look alike; pick the right one
// before the bar runs out. The bar gets shorter with the streak; a miss costs 2 seconds. 45 seconds.
// Pair Up: a memory race. A board of face-down cards, kana and romaji (or hiragana and katakana);
// a look at them all, then flip two at a time to pair them. Clear as many boards as you can in 90 s.
// Tile Scramble: a practice word's meaning and its kana as shuffled tiles; tap them in order or type
// the romaji. A streak adds look-alike decoy tiles. 60 seconds.
// Kanji: Pair Up can pair kanji words with their readings, and Tile Scramble can build a kanji word's
// reading, from the kanji words the player has learned at the school or met in the dungeon.
// Word Chain: a word, and 2-3 words to follow it; pick the one that starts with its last kana
// (しりとり: ねこ -> こえ -> えき ...). From a streak of 6 a word that ends in ん joins the choices: it
// starts right but breaks the chain. 45 seconds.
// Sort Rush: kana come one at a time; send each left or right by the rule on the two sides
// (hiragana | katakana, with ゛゜ | without, one row | another). The rule changes every 8 kana. 45 s.
// True or False (まるばつ): a kana and a romaji; ○ if they match, ✕ if not (a false one is often a
// look-alike's romaji). The bar gets shorter with the streak; a miss costs 2 seconds. 45 seconds.
// Kana Bingo: a 3x3 card of kana; two romaji are called at a time, mark either kana. A row, column or
// diagonal scores a bingo bonus; a full card brings a new one. 45 seconds.
// Kana Pop: kana pop up in a 3x3 field and duck down again; hit only the kana of the romaji shown
// (a look-alike costs 2 seconds). The kana to hit changes every 5 hits. 45 seconds.
// Fill the Gap: a word with one kana missing and its meaning; pick the missing kana from 2-3
// look-alikes before the bar runs out. 45 seconds.
// Word Search: a word's romaji and meaning; find its kana in a 4x4 grid and tap them in order, each
// next to the last (diagonals too). 45 seconds.
// Flash Read: a practice word shows for a moment and hides; pick its meaning from 2-3. The flash
// gets shorter with the streak. 45 seconds.
// Listen & Look: a word is spoken; tap its picture (language-hell-word-pics.js). Nothing to read, so
// every word with a clip and a drawing is in play from the start. 45 seconds.
// The English hall's school words (src.school, language-hell-party.js): Listen & Look, Pair Up, the rain
// and Fill the Gap play the word school's words with their pictures and voice (opts.kind "words"); the
// last three can play the monsters' phrases instead ("phrases"), as rooms always do.
// Party: every game that has enough kana, 30 seconds each in a random order, one running total, a
// card between rounds and a bronze, silver or gold medal at the end.
// Rooms (language-hell-kana-mp.js): a player hosts a room, friends join with its code, the host
// starts a game for everyone and each plays it on their own screen, with the room's scores beside.
// Play as (language-hell-chars.js): the main hero or one of four characters, picked above the games
// and in each game's window; its voice cheers at the start, on streaks, after a lost streak and at the
// end (Japanese lines in the school, English in the games hall), and rooms show everyone's pick.
// The pool and scoring helpers run without a page (tools/language-hell-check.mjs loads this
// file in node); the panel is built only when the school calls attach().
(function () {
  const ROUND_MS = 60000;
  const LIVES = 3;
  const MAX_ON = 6;
  const MIN_POOL = 5;
  // Fall time top to bottom, and the gap between new kana, at streak 0; both shrink with the streak.
  const FALL_MS = 8000;
  const SPAWN_MS = 2600;
  // Review credit for a good round: only kana due for review, at most this many.
  const CREDIT_MAX = 5;
  const CREDIT_RIGHT = 12;
  const CREDIT_LANDED = 2;
  const LANES = 5;
  const TWIN_MS = 45000;
  const TWIN_PENALTY = 2000;
  // A wrong answer the player picked (not one the bar ran out on) also costs half the answer's
  // points, never below 0, so tapping at random doesn't pay.
  const MISS_SHARE = 0.5;
  const GAMES = ["rain", "twins", "pairs", "tiles", "chain", "sort", "truth", "bingo", "pop", "gap", "search", "flash", "math", "odd", "sentence", "echo", "brush", "stones", "listen"];
  // Kanji-only games (Kanji Math, Odd One Out, Sentence Fill): under the Kanji filter only, no kana mode.
  const KANJI_ONLY = ["math", "odd", "sentence"];
  // The games a room can start: the room server (workers/language-hell-rooms) checks the name, so
  // its GAMES must list each of these. Redeploy the worker before a site with new names goes live.
  // The games with a kanji mode (the Kanji filter shows these): kanji words in place of kana.
  const KANJI_GAMES = ["rain", "twins", "pairs", "tiles", "truth", "bingo", "pop", "gap", "flash", "math", "odd", "sentence", "echo", "stones"];
  const ROOM_GAMES = ["rain", "twins", "pairs", "tiles", "chain", "sort", "truth", "bingo", "pop", "gap", "search", "flash", "math", "odd", "sentence"];
  // Not in rooms yet: the room server does not know their names.
  const NEW_GAMES = ["echo", "brush", "stones", "listen"];
  // All listening: no sound, no game.
  const EAR_GAMES = ["echo", "listen"];
  // The English hall's games that play school words or phrases, and what a caught picture scores.
  const WORD_GAMES = ["pairs", "rain", "gap"];
  const RAIN_WORD_PTS = 8;
  const BACK_AFTER = 3; // a missed school word is asked again after this many others
  const TILES_MS = 60000;
  const TILES_MIN = 3;
  const PARTY_MS = 30000;
  const PARTY_GAP_MS = 4500;
  // Medal lines per round played (a party of four: 400 / 1000 / 2000).
  const MEDAL = { bronze: 100, silver: 250, gold: 500 };
  const PAIRS_MS = 90000;
  const PAIRS_N = 6;
  const PAIRS_MIN = 4;
  // Twin Trouble's kanji mode: kanji words known (or met) before it shows.
  const TWIN_KANJI_MIN = 4;
  // Twin Trouble's kanji: the chosen words' own look-alike kanji, repeated as needed; two make a round.
  const TWIN_LOOK_MIN = 2;
  const PAIRS_COLS = 4;
  // Points (balanced with bot players so a 30 s round of each game scores about the same).
  const MULT_EVERY = 5;
  const MULT_MAX = 5;
  const RAIN_PTS = 5;
  const TWIN_PTS = 10;
  const PAIR_PTS = 7; // 10 until the slower look (2026-12-12): a longer look remembers more cards
  const PAIRS_CLEAR = 50;
  const TILE_PTS = 20;
  const TILE_PER = 4;
  // The kanji modes (balanced the same way, with bots that know 5 / 14 / all kanji words).
  const TWIN_KANJI_PTS = 14;
  const PAIR_KANJI_PTS = 10;
  const TILE_KANJI_PTS = 28;
  const TILE_KANJI_PER = 5;
  // Word Chain and Sort Rush.
  const CHAIN_MS = 45000;
  const CHAIN_MIN = 4;
  const CHAIN_TRAP = 6;
  const CHAIN_PTS = 20;
  const SORT_MS = 45000;
  const SORT_EVERY = 8;
  const SORT_SIDE = 3;
  const SORT_PTS = 7;
  // A party plays at most this many games (picked at random from those the pool can play).
  const PARTY_MAX = 6;
  // True or False and Kana Bingo.
  const TRUTH_MS = 45000;
  const TRUTH_PTS = 6;
  const BINGO_MS = 45000;
  const BINGO_SIZE = 3;
  const BINGO_PTS = 3;
  const BINGO_LINE = 9;
  const BINGO_CLEAR = 15;
  // Kana Pop and Fill the Gap.
  const POP_MS = 45000;
  const POP_PTS = 6;
  const POP_SWITCH = 5;
  const POP_MAX_UP = 3;
  const GAP_MS = 45000;
  const GAP_PTS = 13;
  // Word Search and Flash Read.
  const SEARCH_MS = 45000;
  const SEARCH_SIZE = 4;
  const SEARCH_PTS = 9;
  const SEARCH_PER = 3;
  const FLASH_MS = 45000;
  const FLASH_PTS = 12;
  // Kanji modes: a kanji word takes longer to read than a kana, so Rain falls slower (fall and spawn
  // times x RAIN_KANJI_SLOW) and the answers score more.
  // Kanji Math, Odd One Out, Sentence Fill: 45 s rounds; points per right answer.
  const MATH_MS = 45000;
  const MATH_PTS = 16;
  const ODD_MS = 45000;
  const ODD_PTS = 15;
  const SENT_MS = 45000;
  const SENT_PTS = 19;
  // Echo Lanterns (listening): 45 s; a word takes longer to hear and read than a kana.
  const ECHO_MS = 45000;
  const ECHO_PTS = 14;
  const ECHO_WORD_PTS = 18;
  const ECHO_KANJI_PTS = 20;
  const ECHO_WORD_EXTRA = 900;
  // Brush Lantern (writing): points for a kana and for each of its strokes.
  const LISTEN_MS = 45000;
  const LISTEN_PTS = 18;
  const BRUSH_MS = 45000;
  const BRUSH_PTS = 10;
  const BRUSH_PER = 6;
  // Stepping Stones (spelling): points a hop, and for a word spelled without a slip.
  const STONE_MS = 45000;
  const STONE_PTS = 9;
  const STONE_WORD = 12;
  const STONE_KANJI_PTS = 10;
  const STONE_KANJI_WORD = 14;
  const RAIN_KANJI_SLOW = 1.7;
  // Kanji Rain: each word falls up to 1 s faster or slower than that, so they don't move in step.
  const RAIN_KANJI_JITTER = 1000;
  // True or False, kanji: more time on the bar to read the word.
  const TRUTH_KANJI_EXTRA = 600;
  const RAIN_KANJI_PTS = 8;
  const TRUTH_KANJI_PTS = 9;
  const POP_KANJI_PTS = 8;
  const GAP_KANJI_PTS = 18;
  const FLASH_KANJI_PTS = 17;

  let host = null;
  let root = null;
  let els = null;
  // set: the menu's Kana / Kanji filter; it sets twins, words, mode and party to match (party is the
  // one the room relay passes on, so kanjiOn() reads that).
  let opts = { game: "rain", set: "kana", script: "", all: false, ear: false, mode: "romaji", words: "kana", twins: "kana", party: "kana", kLearned: true, kSets: [] };
  let game = null;
  let raf = 0;
  let result = null;
  // The last round stopped alone ({ id, score }), shown on the menu until a game starts.
  let stoppedNote = null;
  // A party in progress: { order, i, total, rounds: [{ id, score }], credited, between, timer }.
  let party = null;
  // Rooms: a room game counting down ({ game, n, timer }), the live score strip, the result's room
  // board, the score sender, the host's party order, and a note when this player's pool was too small.
  let countdown = null;
  let liveEl = null;
  let boardEl = null;
  let liveTimer = 0;
  let roomOrder = [];
  let roomNote = "";
  // Who took over as host after the host left ({ name, you }), shown until the next game starts.
  let hostNote = null;
  // The host when the room result was drawn: a new host redraws it (Again and Back to the room).
  let resultHost = "";

  // Content source. Without one (src null) the games play the kana school's kana and words; with one
  // (use(panel, source, host): the English town's games hall) they play its items instead. A source has
  // the kana module's shape (ALL, UNITS, isKnown, romajiOf, accepts, tokens, WORDS, gameData...) plus
  // optional hooks: looks, sortRules, chainWords, tileDecoys, data, keys (i18n keys it words its own way),
  // matcher (in place of the romaji matcher) and lang (the language of its items).
  let src = null;
  let kanaHost = null;
  let kanaRoot = null;
  const kanaOpts = opts;
  const srcOpts = { game: "listen", kind: "words", set: "kana", script: "hira", all: false, ear: false, mode: "romaji", words: "kana", twins: "kana", party: "kana", kLearned: true, kSets: [] };
  function K() { return src || window.LANGUAGE_HELL_KANA; }
  // --- The word school's words in the English hall
  // [{ w, mean, url, svg, rom, known, near, wt }], or [] while the drawings load (and in the Japanese course).
  function schoolSet() { return src && src.school && wordPics() ? src.school() : []; }
  // This game plays school words now, not phrases. Rooms play phrases: the same for everyone.
  function wordKind(id) {
    return !!(src && src.school) && opts.kind === "words" && WORD_GAMES.indexOf(id) >= 0 && !inRoom() && (!party || party.words);
  }
  function schoolWord(u) { return src && src.schoolWord ? src.schoolWord(u) : null; }
  function schoolSays(w, how) { if (src && src.answered) src.answered(w, how); }
  // One of a list, by weight where its words have one (the heavier, the more often).
  function drawOne(list, rnd) {
    if (!list.length || list[0].wt === undefined) return list[Math.floor(rnd() * list.length)];
    let n = rnd() * list.reduce(function (a, x) { return a + x.wt; }, 0);
    for (let i = 0; i < list.length; i += 1) if ((n -= list[i].wt) < 0) return list[i];
    return list[list.length - 1];
  }
  // A word missed in this round comes back after a few others: its name when it is due, else "".
  function missedAgain(g, w) { (g.back = g.back || []).push({ w: w, at: (g.asked | 0) + BACK_AFTER }); }
  function cameBack(g) {
    g.asked = (g.asked | 0) + 1;
    return g.back && g.back.length && g.back[0].at < g.asked ? g.back.shift().w : "";
  }
  function picBox(svg) {
    const p = el("span", "hell-kg-pic");
    p.innerHTML = svg;
    return p;
  }
  // A school word by its letters, each unseen until it is typed or shown.
  function blankWord(w) {
    const run = el("span", "hell-kg-blanks");
    w.split("").forEach(function (c) { run.appendChild(el("span", c === " " ? "is-gap" : "", c)); });
    return run;
  }
  function lightBlanks(node, n) {
    node.querySelectorAll(".hell-kg-blanks > span:not(.is-gap)").forEach(function (e, i) { e.classList.toggle("is-in", i < n); });
  }
  // The language of the items on cards, tiles and drops.
  // The page's language (en / jp / kr), for hints written per language.
  function hostLang() { return host && host.lang ? host.lang() : "en"; }
  function ulang() { return src ? src.lang || "en" : "ja"; }
  // The room module, when rooms are on (a relay address is set).
  function MP() {
    const m = typeof window !== "undefined" ? window.LANGUAGE_HELL_KANA_MP : null;
    return m && m.available() ? m : null;
  }
  function inRoom() { const m = MP(); return !!(m && m.inRoom()); }
  function R() { return src ? src.matcher || null : window.LANGUAGE_HELL_ROMAJI; }
  function t(key, vars) {
    if (src && src.keys && src.keys[key]) key = src.keys[key];
    return host && host.t ? host.t(key, vars) : key;
  }
  // The rounds' clock. It stands still while the first question of a first round waits for its answer.
  let clockOff = 0;
  let clockAt = 0;
  function realNow() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  function now() { return (clockAt || realNow()) - clockOff; }
  function holdClock(on) {
    if (on && !clockAt) clockAt = realNow();
    else if (!on && clockAt) {
      clockOff += realNow() - clockAt;
      clockAt = 0;
    }
  }

  // --- Pool and scoring (no page needed) -------------------------------------
  // The kana a round draws from: learned ones (all of the script with all=true), one script or both.
  function pool(script, all) {
    const kana = K();
    if (!kana) return [];
    return kana.ALL.filter(function (u) {
      const s = kana.UNITS[u].script;
      if (script && script !== "both" && s !== script) return false;
      return all || kana.isKnown(u);
    });
  }
  // Both scripts once any katakana is learned, else hiragana.
  function defaultScript() {
    const kana = K();
    if (!kana) return "hira";
    return kana.ALL.some(function (u) { return kana.UNITS[u].script === "kata" && kana.isKnown(u); }) ? "both" : "hira";
  }
  // A touch screen (coarse pointer): hints say tap, not keys.
  function touch() {
    return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  }
  // The touch wording of a key hint where there is one ("kgPairsGo" -> "kgPairsGoTouch").
  function hint(key) { return t(touch() ? key + "Touch" : key); }
  function mult(streak) { return 1 + Math.min(MULT_MAX - 1, Math.floor(streak / MULT_EVERY)); }
  function missPts(base) { return Math.round(base * MISS_SHARE); }
  function loseMiss(g, base) {
    g.score = Math.max(0, g.score - missPts(base));
    if (!els || !els.score) return;
    els.score.classList.remove("is-pen");
    void els.score.offsetWidth;
    els.score.classList.add("is-pen");
  }
  function fallMs(streak) { return FALL_MS / (1 + 0.07 * Math.min(streak, 30)); }
  // One drop's fall time: kana fall at fallMs, kanji words slower and each ±RAIN_KANJI_JITTER (r: 0..1).
  function rainFallMs(streak, kanji, r) {
    if (!kanji) return fallMs(streak);
    return fallMs(streak) * RAIN_KANJI_SLOW + (2 * r - 1) * RAIN_KANJI_JITTER;
  }
  function spawnMs(streak) { return SPAWN_MS / (1 + 0.08 * Math.min(streak, 30)); }

  // Typed romaji against one kana: "done" (a full answer), "part" (a prefix of one) or "".
  // The romaji matcher (ja-engine) decides when it is there; the kana's accepted spellings otherwise.
  function judge(unit, typed) {
    const rs = game && game.reads ? game.reads[unit] : null;
    if (rs) return judgeReading(rs, typed);
    if (!typed) return "part";
    const rj = R();
    if (rj && typeof rj.matchPrefix === "function") {
      const m = rj.matchPrefix(unit, typed);
      if (m && m.ok) return m.complete ? "done" : "part";
      return "";
    }
    const acc = K() ? K().accepts(unit) : [];
    if (acc.indexOf(typed) >= 0) return "done";
    return acc.some(function (a) { return a.indexOf(typed) === 0; }) ? "part" : "";
  }
  // Kanji Rain: typed romaji against a kanji word's readings (any of them).
  function judgeReading(rs, typed) {
    if (!typed) return "part";
    const rj = R();
    if (!rj || typeof rj.matchPrefix !== "function") return "";
    let part = false;
    for (let i = 0; i < rs.length; i += 1) {
      const m = rj.matchPrefix(rs[i], typed);
      if (m && m.ok) {
        if (m.complete) return "done";
        part = true;
      }
    }
    return part ? "part" : "";
  }
  // Which falling kana a typed string catches: the lowest one it completes, unless it could still
  // grow into another one ("n" for ん with な on screen: wait for the next key). Returns
  // { hit: drop or null, wait: bool, ok: bool }.
  function target(drops, typed) {
    let hit = null;
    let part = false;
    drops.forEach(function (d) {
      const j = judge(d.u, typed);
      if (j === "done" && (!hit || d.y > hit.y)) hit = d;
      // Still a prefix of another kana's answer (a kana's own longer spelling, "nn", never waits).
      if (j === "part") part = true;
    });
    return { hit: hit, wait: !!hit && part, ok: !!hit || part };
  }
  // The units a round may credit: caught cleanly, never landed, never mis-keyed.
  function creditUnits(g) {
    return Object.keys(g.caught).filter(function (u) { return !g.landed[u] && !g.slipped[u]; });
  }
  function earnsCredit(g) {
    return g.right >= CREDIT_RIGHT && Object.keys(g.landed).length <= CREDIT_LANDED;
  }

  // Twin Trouble: the school's look-alike sets (KANA.LOOKALIKE), as a map kana -> look-alikes.
  let lookMap = null;
  function looks(u) {
    if (src) return src.looks ? src.looks(u) : [];
    if (!lookMap) {
      lookMap = {};
      ((K() && K().LOOKALIKE) || []).forEach(function (set) {
        const cs = set.split("");
        cs.forEach(function (c) {
          lookMap[c] = (lookMap[c] || []).concat(cs.filter(function (o) { return o !== c && (lookMap[c] || []).indexOf(o) < 0; }));
        });
      });
    }
    return lookMap[u] || [];
  }
  // Two kana a romaji cannot tell apart (じ/ぢ both ji, ず/づ both zu) never share a question.
  function sameSound(a, b) {
    const kana = K();
    if (!kana) return a === b;
    const x = kana.accepts(a);
    return kana.accepts(b).some(function (r) { return x.indexOf(r) >= 0; });
  }
  // The choices for one question: u, then its look-alikes (from the pool first), then other kana of
  // its script and length, shuffled. n is 2 or 3.
  function twinChoices(u, list, n, rnd) {
    const kana = K();
    rnd = rnd || Math.random;
    const out = [u];
    const ok = function (c) { return c && kana.UNITS[c] && out.indexOf(c) < 0 && !sameSound(c, u); };
    const add = function (cands) {
      shuffle(cands.filter(ok), rnd).forEach(function (c) { if (out.length < n && ok(c)) out.push(c); });
    };
    const lk = looks(u);
    add(lk.filter(function (c) { return list.indexOf(c) >= 0; }));
    add(lk);
    const like = function (c) { return kana.UNITS[c].script === kana.UNITS[u].script && c.length === u.length; };
    add(list.filter(like));
    add(kana.ALL.filter(like));
    // The English hall: a phrase that shares no word and has a length of its own takes any phrases.
    if (src) add(list);
    return shuffle(out, rnd);
  }
  function shuffle(a, rnd) {
    const b = a.slice();
    rnd = rnd || Math.random;
    for (let i = b.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rnd() * (i + 1));
      const x = b[i];
      b[i] = b[j];
      b[j] = x;
    }
    return b;
  }
  // The next kana to ask: ones with a look-alike in the pool come up three times as often.
  function twinPick(list, last, rnd) {
    rnd = rnd || Math.random;
    const w = list.filter(function (u) { return u !== last || list.length < 2; }).map(function (u) {
      return { u: u, w: looks(u).some(function (c) { return list.indexOf(c) >= 0; }) ? 3 : 1 };
    });
    let sum = 0;
    w.forEach(function (e) { sum += e.w; });
    let r = rnd() * sum;
    for (let i = 0; i < w.length; i += 1) {
      r -= w[i].w;
      if (r <= 0) return w[i].u;
    }
    return w.length ? w[w.length - 1].u : null;
  }
  // Time for one question, and how many choices, by streak.
  function twinMs(streak) { return Math.max(1600, 4500 - 120 * streak); }
  // Kanji words take longer to read: the bar starts longer and never gets as short.
  function twinKanjiMs(streak) { return Math.max(2200, 5500 - 120 * streak); }
  function twinCount(streak) { return streak >= 8 ? 3 : 2; }

  // Twin Trouble, kanji words: a reading (しごと) and 2-3 known kanji words to pick from. The wrong
  // ones share a kanji with it (会社 / 会社員) or have a look-alike kanji (人 / 大, 行 / 待), else any
  // known word; never one with the same reading. Sets of kanji that are easy to mix up:
  const KANJI_LOOKS = ["人入大太犬天", "行待往", "仕何働休体", "日目白百", "本木休体", "時待持", "生先", "学字",
    "会今", "社私", "語話読", "九丸", "五王", "円同", "出山", "来米", "長馬", "朝明", "院完", "病痛",
    "医区", "者着", "英央", "強弱", "駅験", "電雷", "週調", "好妹"];
  function kanjiShare(a, b) {
    return a !== b && a.split("").some(function (c) { return b.indexOf(c) >= 0; });
  }
  // Each kanji of the sets with the others it shares a set with.
  const LOOKS_LIKE = new Map();
  KANJI_LOOKS.forEach(function (set) {
    set.split("").forEach(function (x) { LOOKS_LIKE.set(x, (LOOKS_LIKE.get(x) || "") + set.split(x).join("")); });
  });
  function kanjiLookAlike(a, b) {
    if (a === b) return false;
    for (let i = 0; i < a.length; i += 1) {
      const near = LOOKS_LIKE.get(a.charAt(i));
      if (!near) continue;
      for (let j = 0; j < b.length; j += 1) if (near.indexOf(b.charAt(j)) >= 0) return true;
    }
    return false;
  }
  // Twin Trouble, kanji: single kanji that really look alike (土 / 士, 末 / 未, 日 / 目 / 田), as kana
  // Twin Trouble does with シ / ツ. Each set holds a kanji the course teaches or shares one with a set
  // that does; the others are common ones. A row: kanji, reading (okurigana in brackets), a word that uses it (in kana, so
  // it gives nothing away), English, Korean. Readings differ within a set.
  const KANJI_TWIN_ROWS = [
    ["土", "つち", "どようび", "earth", "흙"], ["士", "し", "ぶし", "samurai", "선비"],
    ["末", "すえ", "しゅうまつ", "end", "끝"], ["未", "み", "みらい", "not yet", "아직"],
    ["日", "ひ", "まいにち", "sun, day", "해, 날"], ["目", "め", "めがね", "eye", "눈"],
    ["田", "た", "たなか", "rice field", "논"], ["白", "しろ", "しろい", "white", "흰색"],
    ["百", "ひゃく", "ひゃくえん", "hundred", "백"], ["自", "じ", "じぶん", "self", "스스로"],
    ["人", "ひと", "にほんじん", "person", "사람"], ["入", "はい(る)", "いりぐち", "enter", "들어가다"],
    ["八", "はち", "はちがつ", "eight", "여덟"],
    ["大", "おお(きい)", "だいがく", "big", "크다"], ["犬", "いぬ", "こいぬ", "dog", "개"],
    ["太", "ふと(い)", "たいよう", "thick", "굵다"], ["天", "てん", "てんき", "sky", "하늘"],
    ["夫", "おっと", "ふうふ", "husband", "남편"],
    ["午", "ご", "ごぜん", "noon", "낮"], ["牛", "うし", "ぎゅうにゅう", "cow", "소"],
    ["千", "せん", "せんえん", "thousand", "천"], ["干", "ほ(す)", "ほしがき", "dry", "말리다"],
    ["五", "ご", "ごがつ", "five", "다섯"], ["王", "おう", "おうさま", "king", "왕"], ["玉", "たま", "めだま", "ball", "구슬"],
    ["主", "しゅ", "しゅじん", "master", "주인"],
    ["木", "き", "もくようび", "tree", "나무"], ["本", "ほん", "にほん", "book", "책"],
    ["休", "やす(む)", "やすみ", "rest", "쉬다"], ["体", "からだ", "たいいく", "body", "몸"],
    ["力", "ちから", "ちからもち", "power", "힘"], ["刀", "かたな", "にほんとう", "sword", "칼"],
    ["九", "きゅう", "きゅうじゅう", "nine", "아홉"], ["丸", "まる", "まるい", "round", "둥글다"],
    ["時", "とき", "なんじ", "time", "때"], ["待", "ま(つ)", "まちあわせ", "wait", "기다리다"],
    ["持", "も(つ)", "もちもの", "hold", "들다"],
    ["学", "がく", "がっこう", "study", "배우다"], ["字", "じ", "かんじ", "letter", "글자"],
    ["円", "えん", "ひゃくえん", "yen, circle", "엔, 원"], ["同", "おな(じ)", "どうじ", "same", "같다"],
    ["万", "まん", "いちまん", "ten thousand", "만"], ["方", "ほう", "ほうこう", "direction", "방향"],
    ["東", "ひがし", "ひがしぐち", "east", "동쪽"], ["車", "くるま", "でんしゃ", "car", "차"],
    ["今", "いま", "いまから", "now", "지금"], ["令", "れい", "めいれい", "order", "명령"],
    ["金", "きん", "きんようび", "gold, money", "금, 돈"], ["全", "ぜん", "ぜんぶ", "all", "전부"],
    ["月", "つき", "げつようび", "moon, month", "달"], ["用", "よう", "ようじ", "use", "쓰다"],
    ["毎", "まい", "まいにち", "every", "매"], ["海", "うみ", "うみべ", "sea", "바다"],
    ["電", "でん", "でんしゃ", "electricity", "전기"], ["雷", "かみなり", "らいう", "thunder", "천둥"]
  ];
  // The sets: a choice's wrong ones come from the sets its kanji is in.
  const KANJI_TWIN_SETS = ["土士", "木本末未", "日目田白", "白百", "目自", "人入八", "人大", "大犬太天夫", "午牛",
    "千干", "五王", "王玉主", "本体休", "力刀九", "九丸", "時待持", "学字", "円同", "万方", "東車", "今令",
    "金全", "月用", "毎海", "電雷"];
  const KANJI_TWIN = {};
  KANJI_TWIN_ROWS.forEach(function (r) { KANJI_TWIN[r[0]] = r; });
  // A kanji's look-alikes: the others in its sets.
  function kanjiTwinsOf(u) {
    const out = [];
    KANJI_TWIN_SETS.forEach(function (set) {
      if (set.indexOf(u) < 0) return;
      Array.from(set).forEach(function (c) { if (c !== u && out.indexOf(c) < 0) out.push(c); });
    });
    return out;
  }
  // The pool (the answers): every look-alike kanji (EVERY), or only the kanji of the chosen words
  // (Learned and the ticked sets) that have look-alike rows. A small pool repeats its own kanji
  // rather than asking for ones outside the choice.
  function twinKanjiPool(all) {
    if (all === EVERY) return KANJI_TWIN_ROWS.slice();
    const met = {};
    kanjiPool(all).forEach(function (e) { Array.from(e[0]).forEach(function (c) { met[c] = 1; }); });
    return KANJI_TWIN_ROWS.filter(function (r) { return met[r[0]] && kanjiTwinsOf(r[0]).length; });
  }
  // The choices: u and up to n - 1 of its look-alikes, never the same reading. Look-alikes in the pool
  // (the chosen kanji) come first and alone; one from outside comes only when u has none inside.
  function twinKanjiChoices(u, list, n, rnd) {
    rnd = rnd || Math.random;
    const r = KANJI_TWIN[u] ? KANJI_TWIN[u][1] : "";
    const near = kanjiTwinsOf(u).filter(function (c) { return KANJI_TWIN[c] && KANJI_TWIN[c][1] !== r; });
    const inside = near.filter(function (c) { return (list || []).some(function (e) { return e[0] === c; }); });
    return shuffle([u].concat(shuffle(inside.length ? inside : near, rnd).slice(0, n - 1)), rnd);
  }
  // The next kanji: any in the pool but the last one.
  function twinKanjiNext(list, last, rnd) {
    rnd = rnd || Math.random;
    const ks = list.map(function (e) { return e[0]; }).filter(function (c) { return c !== last || list.length < 2; });
    return ks[Math.floor(rnd() * ks.length)] || null;
  }
  // The hint under a reading: the meaning in the UI's language (Japanese: none) and a word using it.
  function twinKanjiHint(u, lang) {
    const r = KANJI_TWIN[u];
    if (!r) return "";
    return lang === "jp" ? r[2] : (lang === "kr" ? r[4] : r[3]) + " · " + r[2];
  }
  // The next word: ones with a sharer or look-alike in the pool come up three times as often.
  function twinKanjiPick(list, last, rnd) {
    rnd = rnd || Math.random;
    const words = list.map(function (e) { return e[0]; });
    const w = words.filter(function (u) { return u !== last || words.length < 2; }).map(function (u) {
      return { u: u, w: words.some(function (c) { return kanjiShare(u, c) || kanjiLookAlike(u, c); }) ? 3 : 1 };
    });
    let sum = 0;
    w.forEach(function (e) { sum += e.w; });
    let r = rnd() * sum;
    for (let i = 0; i < w.length; i += 1) {
      r -= w[i].w;
      if (r <= 0) return w[i].u;
    }
    return w.length ? w[w.length - 1].u : null;
  }

  // Party helpers.
  function roundMs(full) { return party ? PARTY_MS : full; }
  // The games a party can play with these options (each needs its own minimum pool).
  // kanji: the kanji-word party (Pair Up kanji + reading, Tile Scramble kanji words, Twin Trouble kanji words).
  // A game's first question from what is in play, built as its round builds it; null when it cannot
  // be made. Start is on only when there is one, and the node check asks for one in each hall.
  function firstQ(id, script, all, kanji) {
    const list = kanji ? [] : pool(script, all);
    const full = list.length >= MIN_POOL;
    if (id === "echo") return echoQ(echoSet(script, all, kanji), "", 3);
    if (id === "listen") return kanji || inRoom() && src ? null : listenQ(listenSet(), [], 3, 0);
    if (id === "stones") {
      const ws = src ? [] : tilesPool(script, all, kanji ? "kanji" : "kana");
      return ws.length >= TILES_MIN ? stoneChoices(K().tokens(ws[0][0]), 0, 3) : null;
    }
    // Hiragana only: a katakana-only party leaves it out.
    if (id === "brush") return script !== "kata" && brushPool(all).length >= MIN_POOL ? brushPaths(brushPool(all)[0]) : null;
    if (kanji) {
      if (!kanjiReady(id, all)) return null;
      const rows = kanjiWords(all);
      if (id === "rain" || id === "pop") return rows[0] || null;
      if (id === "twins") return twinKanjiNext(twinKanjiPool(all), "");
      if (id === "pairs") return pairsDeal(pairsPool("kanji", script, all), PAIRS_N);
      if (id === "tiles") return tilesDeal(tilesPool(script, all, "kanji")[0][0], 0);
      if (id === "truth") return truthQK(rows, "");
      if (id === "bingo") return bingoCard(rows.map(function (e) { return e[0]; }), null, function (a, b) { return a === b; });
      // Gap, Flash Read, Kanji Math, Odd One Out, Sentence Fill: kanjiReady has just built one.
      return true;
    }
    if (id === "rain") return full ? list[0] : null;
    if (id === "twins") {
      const u = full ? twinPick(list, "") : null;
      const c = u ? twinChoices(u, list, 2) : [];
      return c.length === 2 ? c : null;
    }
    if (id === "pairs") {
      const ps = pairsPool("romaji", script, all);
      const cards = ps.length >= PAIRS_MIN ? pairsDeal(ps, PAIRS_N) : [];
      return cards.length === PAIRS_N * 2 ? cards : null;
    }
    if (id === "sort") return full ? sortRule(list) : null;
    if (id === "truth") return full ? truthQ(list, "") : null;
    if (id === "bingo") return list.length >= bingoMin() ? bingoCard(list) : null;
    if (id === "pop") return full && list.some(function (u) { return !sameSound(u, list[0]); }) ? list[0] : null;
    if (id === "chain") {
      const words = chainPool(script, all);
      const links = chainLinks(words);
      return links.length >= CHAIN_MIN ? chainChoices(links[0][0], words, 2, false) : null;
    }
    const words = id === "search" ? searchWords(script, all) : id === "flash" ? flashWords(script, all) : tilesPool(script, all, "kana");
    if (words.length < TILES_MIN) return null;
    if (id === "tiles") return tilesDeal(words[0][0], 0);
    if (id === "gap") return gapQ(words, list, "", 2);
    if (id === "search") return searchGrid(K().tokens(words[0][0]), list);
    if (id === "flash") return flashQ(words, "", 2);
    return null;
  }
  // The games a hall shows. The English hall leaves out what its phrases cannot make (Word Search
  // hides kana in a grid), rather than show a Start that is always off.
  function offered(kanji) {
    // Brush Lantern has its kana and its kanji on its own card.
    if (kanji) return KANJI_GAMES.concat("brush");
    const list = GAMES.filter(function (id) { return KANJI_ONLY.indexOf(id) < 0 && (!src || id !== "listen" && !!firstQ(id, "both", true)); });
    // The English hall opens with Listen & Look (its window says so while the pictures load).
    return src && src.school ? ["listen"].concat(list) : list;
  }
  function partyGames(script, all, kanji) {
    const out = [];
    // No sound, no listening game.
    if (kanji) return KANJI_GAMES.filter(function (id) { return kanjiReady(id, all) && (id !== "echo" || canHear()); });
    if (pool(script, all).length >= MIN_POOL) out.push("rain", "twins");
    if (pairsPool("romaji", script, all).length >= PAIRS_MIN) out.push("pairs");
    if (tilesPool(script, all, "kana").length >= TILES_MIN) out.push("tiles");
    if (chainLinks(chainPool(script, all)).length >= CHAIN_MIN) out.push("chain");
    if (pool(script, all).length >= MIN_POOL && sortRules(pool(script, all)).length) out.push("sort");
    if (pool(script, all).length >= MIN_POOL) out.push("truth");
    if (pool(script, all).length >= bingoMin() && bingoCard(pool(script, all))) out.push("bingo");
    if (pool(script, all).length >= MIN_POOL) out.push("pop");
    if (tilesPool(script, all, "kana").length >= TILES_MIN) out.push("gap");
    if (searchWords(script, all).length >= TILES_MIN) out.push("search");
    if (flashWords(script, all).length >= TILES_MIN) out.push("flash");
    if (canHear() && firstQ("echo", script, all)) out.push("echo");
    if (firstQ("brush", script, all)) out.push("brush");
    if (firstQ("stones", script, all)) out.push("stones");
    if (canHear() && firstQ("listen", script, all)) out.push("listen");
    return out;
  }
  function partyMedal(total, rounds) {
    const n = Math.max(1, rounds | 0);
    return total >= MEDAL.gold * n ? "gold" : total >= MEDAL.silver * n ? "silver" : total >= MEDAL.bronze * n ? "bronze" : "";
  }

  // Pair Up. Pairs a board can use: [kana, romaji] for each kana in the pool ("romaji" mode), or
  // [hiragana, katakana] where both are in the pool ("kata" mode). Each pair: { key, a, b, units }.
  // Kanji words (KANA.kanjiList rows: [word, reading, en, kr, readings, examples]) learned at the
  // school or met in the dungeon (hero.kanji["仕事[しごと]"] with met or a right answer); all: every one.
  // The games' kanji words: the learned ones (opts.kLearned, on by default) and every word of the
  // sets ticked in the picker (opts.kSets: indices into KANA.kanjiSets(), e.g. 0 = Numbers 1-5).
  // kanjiPool(EVERY) is the whole list. `all` (the kana "include not learned" box) does not apply.
  const EVERY = "every";
  function kanjiSetList() {
    const kana = K();
    return kana && kana.kanjiSets ? kana.kanjiSets() : [];
  }
  function kanjiPool(all) {
    const kana = K();
    if (!kana || !kana.kanjiList) return [];
    const list = kana.kanjiList();
    if (all === EVERY) return list;
    const ticked = {};
    const sets = kanjiSetList();
    (opts.kSets || []).forEach(function (i) { (sets[i] || []).forEach(function (w) { ticked[w] = 1; }); });
    if (!opts.kLearned) return list.filter(function (e) { return ticked[e[0]]; });
    const learned = kana.knownKanji ? kana.knownKanji() : [];
    const h = host && host.hero ? host.hero() : null;
    const met = {};
    if (h && h.kanji && typeof h.kanji === "object") {
      Object.keys(h.kanji).forEach(function (k) {
        const r = h.kanji[k];
        if (r && (r.met || r.ok > 0)) met[k.split("[")[0]] = 1;
      });
    }
    return list.filter(function (e) { return ticked[e[0]] || learned.indexOf(e[0]) >= 0 || met[e[0]]; });
  }
  // Which kanji words the games use: Learned, All sets, then a box per set (Numbers 1-5, ...).
  // The picker draws a line before this set (Numbers 1-5 ... Names and dates | People ...).
  const KSET_BREAK = 5;
  function kanjiPicker() {
    const sets = kanjiSetList();
    // Folded away under one line that says what is picked.
    const fold = el("details", "hell-kg-kfold");
    fold.open = setsOpen;
    fold.addEventListener("toggle", function () { if (fold.isConnected) setsOpen = fold.open; });
    const box = el("fieldset", "hell-kg-ksets");
    box.setAttribute("aria-label", t("kgKanjiFrom"));
    const on = opts.kSets || [];
    box.appendChild(checkbox("hell-kg-cb-klearned", t("kgKanjiLearned"), opts.kLearned, false, function (v) { opts.kLearned = v; }));
    const every = sets.length > 0 && sets.every(function (ws, i) { return on.indexOf(i) >= 0; });
    box.appendChild(checkbox("hell-kg-cb-kall", t("kgKanjiAllSets"), every, false, function (v) {
      opts.kSets = v ? sets.map(function (ws, i) { return i; }) : [];
    }));
    // The sets start on a row of their own, under Learned / All sets, in course order.
    const picked = every ? t("kgKanjiAllSets") : (opts.kLearned ? [t("kgKanjiLearned")] : []).concat(on.length ? ["+" + on.length] : []).join(" ") || "–";
    const sum = el("summary", "hell-kg-ksum", t("kgKanjiFrom") + (hostLang() === "jp" ? "：" : ": "));
    sum.appendChild(el("b", "", picked));
    fold.appendChild(sum);
    fold.appendChild(box);
    const top = el("span", "hell-kg-ksets-rule is-top");
    top.setAttribute("aria-hidden", "true");
    box.appendChild(top);
    sets.forEach(function (ws, i) {
      // A quiet line between the first five sets and the rest (no text; not focusable).
      if (i === KSET_BREAK) {
        const rule = el("span", "hell-kg-ksets-rule");
        rule.setAttribute("aria-hidden", "true");
        box.appendChild(rule);
      }
      const name = t("kanjiSet" + i);
      box.appendChild(checkbox("hell-kg-cb-k" + i, name === "kanjiSet" + i ? ws.slice(0, 3).join(" ") : name, on.indexOf(i) >= 0, false, function (v) {
        const next = (opts.kSets || []).filter(function (j) { return j !== i; });
        if (v) next.push(i);
        opts.kSets = next.sort(function (a, b) { return a - b; });
      }));
    });
    return fold;
  }
  // --- Kanji modes ---------------------------------------------------------------
  // The Kanji filter is on (in a party: the party's kind).
  function kanjiOn() { return party ? !!party.kanji : opts.party === "kanji"; }
  const HAN = /^[\u3400-\u9fff\uf900-\ufaff々]+$/;
  // Kanji words, one per reading (rows as kanjiPool: [word, reading, en, kr, readings, examples]).
  function kanjiWords(all) {
    const seen = {};
    return kanjiPool(all).filter(function (e) {
      if (seen[e[1]]) return false;
      seen[e[1]] = 1;
      return true;
    });
  }
  // Words for Flash Read ([word, en, kr, reading]) and Fill the Gap (the same, two kanji or more).
  function kanjiFlashWords(all) {
    return kanjiPool(all).filter(function (e) { return e[2] && e[3]; }).map(function (e) { return [e[0], e[2], e[3], e[1]]; });
  }
  function kanjiGapWords(all) {
    return kanjiFlashWords(all).filter(function (w) { return Array.from(w[0]).length >= 2 && HAN.test(w[0]); });
  }
  // Every kanji of the school's list (the gap's fillers) and every word it spells.
  function kanjiAlphabet() {
    const out = [];
    kanjiPool(EVERY).forEach(function (e) { Array.from(e[0]).forEach(function (c) { if (HAN.test(c) && out.indexOf(c) < 0) out.push(c); }); });
    return out;
  }
  // How many items a kanji game has, how many it needs, and whether it can start.
  function kanjiCount(id, all) {
    if (id === "twins") return twinKanjiPool(all).length;
    if (id === "pairs") return pairsPool("kanji", "", all).length;
    if (id === "tiles" || id === "stones") return tilesPool("", all, "kanji").length;
    if (id === "gap") return kanjiGapWords(all).length;
    if (id === "flash") return kanjiFlashWords(all).length;
    if (id === "math") return mathNums(all).length;
    if (id === "echo") return echoSet("", all, true).kanji.length;
    if (id === "odd") return kanjiPool(all).filter(function (e) { return kindOf(e[0]); }).length;
    return kanjiWords(all).length;
  }
  function kanjiNeed(id) {
    if (id === "math") return 5;
    if (id === "odd") return 4;
    if (id === "sentence") return TILES_MIN;
    return id === "pairs" ? PAIRS_MIN : id === "tiles" || id === "stones" || id === "gap" || id === "flash" ? TILES_MIN : id === "bingo" ? bingoMin() : id === "twins" ? TWIN_LOOK_MIN : TWIN_KANJI_MIN;
  }
  function kanjiReady(id, all) {
    if (KANJI_GAMES.indexOf(id) < 0 || kanjiCount(id, all) < kanjiNeed(id)) return false;
    if (id === "echo") return !!echoQ(echoSet("", all, true), "", 3);
    if (id === "gap") return !!gapQK(kanjiGapWords(all), "", 2);
    if (id === "flash") return !!flashQ(kanjiFlashWords(all), "", 2);
    if (id === "math") return !!mathQ(mathNums(all), "", 3);
    if (id === "odd") return !!oddQ(kanjiPool(all).map(function (e) { return e[0]; }), "");
    if (id === "sentence") return !!sentQ(kanjiPool(all), "", 3);
    return true;
  }
  // What a kanji word reads (its first reading), for calls, notes and labels.
  function kanjiRead(list) {
    const read = {};
    list.forEach(function (e) { read[e[0]] = e[1]; });
    return read;
  }

  // --- Reading traps -------------------------------------------------------------------
  // Each kanji's readings in the school's kanji words, to cut a word's reading kanji by kanji
  // (月曜日 げつ・よう・び, 山田 やま・だ). A word that will not cut (一日 ついたち) has no trap tips.
  const CHAR_READS = {
    "一": ["いち"], "二": ["に"], "三": ["さん"], "四": ["よん", "し"], "五": ["ご"], "六": ["ろく"],
    "七": ["なな", "しち"], "八": ["はち"], "九": ["きゅう", "く"], "十": ["じゅう"], "百": ["ひゃく"],
    "千": ["せん"], "万": ["まん"], "円": ["えん"], "月": ["げつ", "がつ"], "曜": ["よう"],
    "日": ["にち", "び", "に"], "火": ["か"], "水": ["すい"], "木": ["もく"], "金": ["きん"], "土": ["ど"],
    "山": ["やま"], "川": ["かわ"], "田": ["た", "だ"], "中": ["なか", "ちゅう"], "学": ["がく", "がっ"],
    "生": ["せい"], "先": ["せん"], "会": ["かい"], "社": ["しゃ"], "員": ["いん"], "医": ["い"],
    "者": ["しゃ"], "本": ["ほん"], "国": ["ごく"], "人": ["ひと"], "今": ["いま"], "朝": ["あさ"],
    "昼": ["ひる"], "晩": ["ばん"], "何": ["なん"], "時": ["じ"], "午": ["ご"], "前": ["ぜん"], "後": ["ご"],
    "毎": ["まい"], "行": ["い"], "来": ["き", "らい"], "校": ["こう"], "週": ["しゅう"], "去": ["きょ"],
    "年": ["ねん"], "駅": ["えき"], "電": ["でん"], "車": ["しゃ"], "自": ["じ"], "転": ["てん"]
  };
  // A reading cut kanji by kanji, or null.
  function cutReading(word, reading) {
    const cs = Array.from(word);
    const go = function (i, rest) {
      if (i === cs.length) return rest ? null : [];
      const rs = CHAR_READS[cs[i]] || [];
      for (let k = 0; k < rs.length; k += 1) {
        if (rest.indexOf(rs[k]) !== 0) continue;
        const tail = go(i + 1, rest.slice(rs[k].length));
        if (tail) return [rs[k]].concat(tail);
      }
      return null;
    };
    return go(0, reading);
  }
  // Where each kanji reading is used: "来|らい" -> [[来週, らいしゅう, 来週]] (the school's own words).
  let readUse = null;
  function readUses() {
    if (readUse) return readUse;
    readUse = {};
    const kana = K();
    ((kana && kana.kanjiList && !src) ? kana.kanjiList() : []).forEach(function (e) {
      (e[4] && e[4].length ? e[4] : [e[1]]).forEach(function (r) {
        const cut = cutReading(e[0], r);
        if (!cut) return;
        // [shown word, its reading, the school's word]: 来ます is shown for 来.
        const use = (verbForm(e, r) || [e[0], r]).concat([e[0]]);
        Array.from(e[0]).forEach(function (c, i) {
          const key = c + "|" + cut[i];
          (readUse[key] = readUse[key] || []).push(use);
        });
      });
    });
    return readUse;
  }
  // A verb stem (来 き, 行 い: its meaning names 来る) as the school's sentence says it, in the
  // ます form: [来ます, きます]. Null for other words.
  function verbForm(e, r) {
    if (!new RegExp("\\(" + e[0] + "[ぁ-ん]+\\)").test(e[2] || "")) return null;
    const exs = e[5] || [];
    for (let i = 0; i < exs.length; i += 1) {
      const m = String(exs[i].ja || "").match(new RegExp(e[0] + "\\[" + r + "\\]([ぁ-ん]+)"));
      if (m) {
        const okuri = m[1].replace(/ました$|ません$|ませんでした$/, "ます");
        return [e[0] + okuri, r + okuri];
      }
    }
    return null;
  }
  // The other readings a kanji word could be misread with: one kanji read as it is in another of
  // the school's words. [{ kana (the whole misread), c, r (that kanji's other reading) }].
  function readTraps(word) {
    const kana = K();
    const row = kana && kana.kanjiList && !src ? kana.kanjiList().filter(function (e) { return e[0] === word; })[0] : null;
    if (!row) return [];
    const own = row[4] && row[4].length ? row[4] : [row[1]];
    const cut = cutReading(word, row[1]);
    if (!cut) return [];
    const uses = readUses();
    const out = [];
    Array.from(word).forEach(function (c, i) {
      (CHAR_READS[c] || []).forEach(function (r) {
        if (r === cut[i]) return;
        const whole = cut.slice(0, i).join("") + r + cut.slice(i + 1).join("");
        if (own.indexOf(whole) >= 0) return;
        if ((uses[c + "|" + r] || []).some(function (u) { return u[2] !== word; })) out.push({ kana: whole, c: c, r: r });
      });
    });
    return out;
  }
  function romaOf(kana) { return R() && R().toRomaji ? R().toRomaji(kana) : ""; }
  // The red tip for a misread, as a hint that never gives the answer away: where the reading
  // typed or picked is used, then "Here it has another reading." The example is never the word
  // itself or one in avoid (the question's own word, words on screen); with none left, only
  // "来 has more than one reading."
  function readTrapText(word, tr, avoid) {
    const skip = [word].concat(avoid || []);
    const ex = (readUses()[tr.c + "|" + tr.r] || []).filter(function (u) { return skip.indexOf(u[2]) < 0; })[0];
    if (!ex) return t("kgReadTrapPlain", { c: tr.c, k: tr.c });
    // A reading ending in っ (がっ in 学校) shows the letter it doubles there: gak.
    let rr = romaOf(tr.r);
    if (/[っッ]$/.test(tr.r)) {
      const at = ex[1].indexOf(tr.r);
      const next = at >= 0 ? romaOf(ex[1].charAt(at + tr.r.length)) : "";
      rr = romaOf(tr.r.slice(0, -1)) + (next ? next.charAt(0) : "");
    }
    return t(ex[0] === tr.c ? "kgReadTrapOwn" : "kgReadTrap", { r: tr.r, rr: rr, c: tr.c, k: tr.c, ex: ex[0], exr: ex[1] });
  }
  // A pick of word for a reading it does not have, when that reading is one of its misreads.
  // Also a reading that is another word's whose shared kanji reads differently there (来 picked
  // for らいしゅう: 来週 reads 来 as らい).
  function pickTrap(word, reading, avoid) {
    const tr = readTraps(word).filter(function (x) { return x.kana === reading; })[0];
    if (tr) return readTrapText(word, tr, avoid);
    const kana = K();
    if (!kana || !kana.kanjiList || src || !reading) return "";
    const list = kana.kanjiList();
    const mine = list.filter(function (e) { return e[0] === word; })[0];
    const myCut = mine ? cutReading(word, mine[1]) : null;
    if (!myCut) return "";
    const cs = Array.from(word);
    for (let i = 0; i < list.length; i += 1) {
      const e = list[i];
      if (e[0] === word || (e[4] && e[4].length ? e[4] : [e[1]]).indexOf(reading) < 0) continue;
      const cut = cutReading(e[0], reading);
      if (!cut) continue;
      const es = Array.from(e[0]);
      for (let j = 0; j < cs.length; j += 1) {
        const k = es.indexOf(cs[j]);
        if (k >= 0 && cut[k] !== myCut[j]) return readTrapText(word, { c: cs[j], r: cut[k] }, avoid);
      }
    }
    return "";
  }
  // The matcher's tip keys (tipNn, tipTsu...) as the games' own wording: the rule only, never an
  // example that could be the word being typed (kgTNn, kgTTsu...).
  function trapKey(key) { return "kgT" + String(key).replace(/^tip/, ""); }
  // A known beginner trap, shown in red under the line it belongs to (one at a time: it replaces
  // the last). text "" clears it.
  function showTrap(node, text) {
    if (!node) return;
    const old = node.querySelector(".hell-kg-trap");
    if (old) old.parentNode.removeChild(old);
    if (!text) return;
    const s = el("span", "hell-kg-trap", text);
    s.lang = ulang();
    node.appendChild(s);
  }
  // True or False, kanji: word u and a reading r; a wrong reading is a word's that shares a kanji or
  // looks like it where one can, never one of u's own readings.
  function truthQK(list, last, rnd) {
    rnd = rnd || Math.random;
    const u = twinKanjiPick(list.map(function (e) { return [e[0], e[1]]; }), last, rnd);
    const row = list.filter(function (e) { return e[0] === u; })[0];
    const own = row[4] && row[4].length ? row[4] : [row[1]];
    if (rnd() < 0.5) return { u: u, r: row[1], yes: true };
    const fits = list.filter(function (e) { return e[0] !== u && own.indexOf(e[1]) < 0; });
    const near = fits.filter(function (e) { return kanjiShare(u, e[0]) || kanjiLookAlike(u, e[0]); });
    const from = near.length && rnd() < 0.7 ? near : fits;
    if (!from.length) return { u: u, r: row[1], yes: true };
    return { u: u, r: from[Math.floor(rnd() * from.length)][1], yes: false };
  }
  // Kanji Pop: the target about 4 times in 10, else a word that shares a kanji or looks like it (or any).
  function popKanji(target, words, rnd) {
    rnd = rnd || Math.random;
    if (rnd() < 0.42) return target;
    const others = words.filter(function (w) { return w !== target; });
    const near = others.filter(function (w) { return kanjiShare(target, w) || kanjiLookAlike(target, w); });
    const from = near.length && rnd() < 0.6 ? near : others;
    return from.length ? from[Math.floor(rnd() * from.length)] : target;
  }
  // Fill the Gap, kanji: word w ([word, en, kr, reading]) with kanji i missing, the kanji u and n
  // choices: look-alikes first, then kanji of the words in play, then any of the list. A choice that
  // would spell another word of the list is left out.
  function gapQK(words, last, n, rnd) {
    rnd = rnd || Math.random;
    const abc = kanjiAlphabet();
    const spelled = {};
    kanjiPool(EVERY).forEach(function (e) { spelled[e[0]] = 1; });
    const near = [];
    words.forEach(function (w) { Array.from(w[0]).forEach(function (c) { if (near.indexOf(c) < 0) near.push(c); }); });
    const order = shuffle(words.filter(function (w) { return w[0] !== last || words.length < 2; }), rnd);
    for (let k = 0; k < order.length; k += 1) {
      const w = order[k];
      const cs = Array.from(w[0]);
      const at = shuffle(cs.map(function (x, i) { return i; }), rnd);
      for (let j = 0; j < at.length; j += 1) {
        const i = at[j];
        const u = cs[i];
        const lk = [];
        KANJI_LOOKS.forEach(function (set) { if (set.indexOf(u) >= 0) Array.from(set).forEach(function (c) { if (c !== u && lk.indexOf(c) < 0) lk.push(c); }); });
        const wrong = [];
        shuffle(lk, rnd).concat(shuffle(near, rnd), shuffle(abc, rnd)).forEach(function (c) {
          if (wrong.length >= n - 1 || c === u || wrong.indexOf(c) >= 0) return;
          const c2 = cs.slice();
          c2[i] = c;
          if (!spelled[c2.join("")]) wrong.push(c);
        });
        if (wrong.length === n - 1) return { w: w, i: i, u: u, choices: shuffle([u].concat(wrong), rnd) };
      }
    }
    return null;
  }
  // A kanji game's own best (rainKanji...), apart from the kana one.
  function bestId(id, kanji) { return wordKind(id) ? id + "Words" : kanji && (KANJI_GAMES.indexOf(id) >= 0 || id === "brush") && KANJI_ONLY.indexOf(id) < 0 ? id + "Kanji" : id; }

  // --- Kanji Math helpers ----------------------------------------------------------
  // The number kanji and their values.
  const NUM_KANJI = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10, "百": 100, "千": 1000, "万": 10000 };
  // A number in kanji (1 to 99999): 二十三, 百五, 三千, 一万二千.
  function kanjiNum(n) {
    const D = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    let out = "";
    const man = Math.floor(n / 10000);
    if (man) out += D[man] + "万";
    n %= 10000;
    [[1000, "千"], [100, "百"], [10, "十"]].forEach(function (u) {
      const d = Math.floor(n / u[0]);
      if (d) out += (d > 1 ? D[d] : "") + u[1];
      n %= u[0];
    });
    return out + D[n];
  }
  // The numbers a round can use: one to ten as learned (or all); with 十, the tens and teens made of
  // learned digits (二十, 十三, 四十五); 百, 千 and 万 when learned.
  function mathNums(all) {
    const known = {};
    kanjiPool(all).forEach(function (e) { if (NUM_KANJI[e[0]]) known[e[0]] = 1; });
    const out = [];
    const ok = function (n) { return Array.from(kanjiNum(n)).every(function (c) { return known[c]; }); };
    for (let n = 1; n <= 99; n += 1) if (ok(n)) out.push(n);
    [100, 1000, 10000].forEach(function (n) { if (ok(n)) out.push(n); });
    return out;
  }
  // A sum: a op b = c, all three in nums; op "+", "-" or "×". The choices: c and the nearest other
  // numbers (c±1 and c±10 first). null when no sum fits.
  function mathQ(nums, last, n, rnd) {
    rnd = rnd || Math.random;
    if (nums.length < 3) return null;
    const has = {};
    nums.forEach(function (x) { has[x] = 1; });
    for (let k = 0; k < 300; k += 1) {
      const r = rnd();
      const op = r < 0.45 ? "+" : r < 0.8 ? "-" : "×";
      let a = nums[Math.floor(rnd() * nums.length)];
      let b = nums[Math.floor(rnd() * nums.length)];
      if (op === "×") {
        // A small times table: b from two to ten, a whatever keeps the product in play.
        const bs = nums.filter(function (x) { return x >= 2 && x <= 10; });
        if (!bs.length) continue;
        b = bs[Math.floor(rnd() * bs.length)];
        const as = nums.filter(function (x) { return x >= 2 && has[x * b]; });
        if (!as.length) continue;
        a = as[Math.floor(rnd() * as.length)];
      }
      const c = op === "+" ? a + b : op === "-" ? a - b : a * b;
      if (c <= 0 || !has[c] || (op === "×" && (a === 1 || b === 1))) continue;
      const key = a + op + b;
      if (key === last && k < 250) continue;
      const near = nums.filter(function (x) { return x !== c; }).sort(function (x, y) {
        const dx = Math.abs(x - c), dy = Math.abs(y - c);
        const px = dx === 1 || dx === 10 ? 0 : 1, py = dy === 1 || dy === 10 ? 0 : 1;
        return px - py || dx - dy;
      });
      if (near.length < n - 1) return null;
      const wrong = shuffle(near.slice(0, Math.max(n, 4)), rnd).slice(0, n - 1);
      return { a: a, b: b, op: op, c: c, key: key, choices: shuffle([c].concat(wrong), rnd) };
    }
    return null;
  }
  function mathMs(streak) { return Math.max(3000, 7000 - 120 * streak); }

  // --- Odd One Out helpers -----------------------------------------------------------
  // Kinds of kanji words (the meaning, not the look): three of one kind and one of another.
  const KANJI_KINDS = {
    number: ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "百", "千", "万"],
    money: ["円", "百円", "千円"],
    day: ["月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日"],
    date: ["一月", "四月", "九月", "一日", "二十日"],
    person: ["田中", "山田", "学生", "先生", "会社員", "医者", "人"],
    time: ["今", "朝", "昼", "晩", "何時", "午前", "午後", "毎日", "来週", "去年"],
    place: ["山", "川", "日本", "中国", "会社", "学校", "駅"],
    thing: ["本", "電車", "自転車"]
  };
  function kindOf(w) {
    const ks = Object.keys(KANJI_KINDS);
    for (let i = 0; i < ks.length; i += 1) if (KANJI_KINDS[ks[i]].indexOf(w) >= 0) return ks[i];
    return "";
  }
  // A question from the words in play: three of a kind (not the last kind asked) and one other; the
  // odd one shares a kanji with the three where it can (一日 among the days). { kind, words, odd } or null.
  function oddQ(words, last, rnd) {
    rnd = rnd || Math.random;
    const by = {};
    words.forEach(function (w) { const k = kindOf(w); if (k) (by[k] = by[k] || []).push(w); });
    const kinds = Object.keys(by).filter(function (k) { return by[k].length >= 3; });
    const others = function (k) { return words.filter(function (w) { const o = kindOf(w); return o && o !== k; }); };
    const fit = kinds.filter(function (k) { return others(k).length && (k !== last || kinds.length < 2); });
    if (!fit.length) return null;
    const kind = fit[Math.floor(rnd() * fit.length)];
    const three = shuffle(by[kind], rnd).slice(0, 3);
    const rest = others(kind);
    const near = rest.filter(function (w) { return three.some(function (x) { return kanjiShare(w, x) || kanjiLookAlike(w, x); }); });
    const from = near.length && rnd() < 0.7 ? near : rest;
    const odd = from[Math.floor(rnd() * from.length)];
    return { kind: kind, odd: odd, words: shuffle(three.concat([odd]), rnd) };
  }
  function oddMs(streak) { return Math.max(3000, 6500 - 110 * streak); }

  // --- Sentence Fill helpers -----------------------------------------------------------
  // A question: an example sentence of a word in play with the word taken out (its reading stays over
  // the gap), and n words to fill it: words of the same kind first, then ones that share a kanji or
  // look alike, then any; never one that reads like the answer. { w (row), ex, choices } or null.
  function sentQ(rows, last, n, rnd) {
    rnd = rnd || Math.random;
    const from = rows.filter(function (e) {
      return e[5] && e[5].some(function (x) { return x.ja.indexOf(e[0] + "[") >= 0; }) && (e[0] !== last || rows.length < 2);
    });
    if (!from.length) return null;
    const w = from[Math.floor(rnd() * from.length)];
    const exs = w[5].filter(function (x) { return x.ja.indexOf(w[0] + "[") >= 0; });
    const ex = exs[Math.floor(rnd() * exs.length)];
    const own = w[4] && w[4].length ? w[4] : [w[1]];
    const out = [w[0]];
    const ok = function (e) { return out.indexOf(e[0]) < 0 && own.indexOf(e[1]) < 0 && !(e[4] || []).some(function (r) { return own.indexOf(r) >= 0; }); };
    const add = function (list) { shuffle(list, rnd).forEach(function (e) { if (out.length < n && ok(e)) out.push(e[0]); }); };
    const k = kindOf(w[0]);
    add(rows.filter(function (e) { return k && kindOf(e[0]) === k; }));
    add(rows.filter(function (e) { return kanjiShare(w[0], e[0]) || kanjiLookAlike(w[0], e[0]); }));
    add(rows);
    if (out.length < n) return null;
    return { w: w, ex: ex, choices: shuffle(out, rnd) };
  }
  function sentMs(streak) { return Math.max(3500, 8000 - 130 * streak); }

  function pairsPool(mode, script, all) {
    const kana = K();
    if (!kana) return [];
    if (mode === "kanji") {
      return kanjiPool(all).map(function (e) { return { key: e[0], a: e[0], b: e[1], units: [e[0]] }; });
    }
    if (mode === "kata") {
      const list = pool("both", all);
      return list.filter(function (u) { return kana.UNITS[u].script === "hira"; }).map(function (h) {
        const k = list.filter(function (x) { return kana.UNITS[x].script === "kata" && kana.UNITS[x].hira === h; })[0];
        return k ? { key: h, a: h, b: k, units: [h, k] } : null;
      }).filter(Boolean);
    }
    return pool(script, all).map(function (u) { return { key: u, a: u, b: kana.romajiOf(u), units: [u] }; });
  }
  // School words: the word and its picture (b: what the picture shows, for a screen reader).
  function pairsWords(set) {
    return set.map(function (x) {
      return { key: x.w, a: x.w, b: x.mean || t("pgPicture"), units: [x.w], svg: x.svg, wt: x.wt, near: function (p) { return x.near(p.key); } };
    });
  }
  // One board: up to n pairs whose cards all read differently (じ and ぢ are both "ji"), as
  // 2n shuffled cards { id, key, face, side ("a" kana, "b" romaji or katakana) }. avoid: keys of the last board.
  function pairsDeal(pairs, n, avoid, rnd) {
    rnd = rnd || Math.random;
    const fresh = pairs.filter(function (p) { return !avoid || avoid.indexOf(p.key) < 0; });
    // School words: the ones to practise first, and no two pictures on a board that could swap words.
    if (pairs.length && pairs[0].wt !== undefined) {
      const left = fresh.slice();
      fresh.length = 0;
      while (left.length) fresh.push(left.splice(left.indexOf(drawOne(left, rnd)), 1)[0]);
    }
    const order = (pairs.length && pairs[0].wt !== undefined ? fresh : shuffle(fresh, rnd)).concat(shuffle(pairs.filter(function (p) { return fresh.indexOf(p) < 0; }), rnd));
    const faces = [];
    const pick = [];
    order.forEach(function (p) {
      if (pick.length >= n || faces.indexOf(p.a) >= 0 || (!p.svg && faces.indexOf(p.b) >= 0) || (p.near && pick.some(p.near))) return;
      pick.push(p);
      faces.push(p.a, p.b);
    });
    let id = 0;
    const cards = [];
    pick.forEach(function (p) {
      cards.push({ id: id++, key: p.key, face: p.a, side: "a", units: p.units });
      cards.push({ id: id++, key: p.key, face: p.b, side: "b", units: p.units, svg: p.svg });
    });
    return shuffle(cards, rnd);
  }
  // The look at the whole board before it turns over, and how long a wrong pair stays up: shorter each
  // board, but always long enough to take in (4 s, then 0.5 s less a board to 2.5 s; 1.5 s to 1 s).
  function pairsPeekMs(board) { return Math.max(2500, 4000 - 500 * board); }
  function pairsShowMs(board) { return Math.max(1000, 1500 - 250 * board); }

  // Tile Scramble. Words (KANA.WORDS: [kana, en, kr]) of two tiles or more, all kana known (or all),
  // in the chosen script (a word with any katakana counts as katakana).
  // words "kanji": kanji words of two reading tiles or more, as [reading, en, kr, kanji].
  function tilesPool(script, all, words) {
    const kana = K();
    if (!kana) return [];
    if (words === "kanji") {
      return kanjiPool(all).filter(function (e) { return kana.tokens(e[1]).length >= 2; }).map(function (e) {
        return [e[1], e[2], e[3], e[0]];
      });
    }
    return kana.WORDS.filter(function (w) {
      const toks = kana.tokens(w[0]);
      if (toks.length < 2) return false;
      const kata = /[\u30a1-\u30fa]/.test(w[0]);
      if (script === "hira" && kata) return false;
      if (script === "kata" && !kata) return false;
      return all || toks.every(kana.isKnown);
    });
  }
  // The tiles for one word: its tokens plus decoys (look-alikes of its kana, same script, not in it).
  function tilesDeal(word, decoys, rnd) {
    const kana = K();
    rnd = rnd || Math.random;
    const toks = kana.tokens(word);
    if (kana.tileDecoys) return shuffle(toks.concat(kana.tileDecoys(toks, decoys, rnd)), rnd);
    const extra = [];
    shuffle(toks.filter(function (u) { return kana.UNITS[u]; }), rnd).forEach(function (u) {
      looks(u).forEach(function (c) {
        if (extra.length < decoys && toks.indexOf(c) < 0 && extra.indexOf(c) < 0 && kana.UNITS[c] && kana.UNITS[c].script === kana.UNITS[u].script) extra.push(c);
      });
    });
    return shuffle(toks.concat(extra), rnd);
  }
  function tilesDecoys(streak) { return streak >= 10 ? 2 : streak >= 4 ? 1 : 0; }
  // How many tokens of toks (from start) the romaji typed covers, by the matcher's finished kana; -1 if it cannot match.
  function tilesCovered(toks, start, typed) {
    const rest = toks.slice(start).join("");
    const rj = R();
    let done = "";
    if (rj && rj.matchPrefix) {
      const m = rj.matchPrefix(rest, typed);
      if (!m || !m.ok) return -1;
      done = m.complete ? rest : (m.doneKana || "");
    } else {
      return -1;
    }
    let n = 0;
    let len = 0;
    for (let i = start; i < toks.length && len + toks[i].length <= done.length; i += 1) {
      len += toks[i].length;
      n += 1;
    }
    return n;
  }
  // Letters typed since the last finished kana, a right start of the next one. The second n of a
  // finished ん ("nn") starts nothing.
  function tilesStarted(toks, start, typed) {
    if (!typed) return false;
    const n = tilesCovered(toks, start, typed);
    if (n < 0 || start + n >= toks.length) return false;
    if (n === 0) return true;
    if (tilesCovered(toks, start, typed.slice(0, -1)) < n) return false;
    return !(toks[start + n - 1] === "ん" && /n[n']$/.test(typed) && tilesCovered(toks, start, typed.slice(0, -2)) < n);
  }

  // How much of each of toks the letters typed (from its start) fill, 0 to 1 each: "m" is half of も,
  // "kit" of きって is all of き and っ. A sound counts against the shortest spelling that still fits:
  // "s" is half of si, "sh" two thirds of shi. English: a word by its letters.
  function typedParts(toks, typed) {
    const none = toks.map(function () { return 0; });
    const kana = K(), rj = R();
    if (!typed || !kana || !rj || !rj.matchPrefix) return none;
    const m = rj.matchPrefix(toks.join(src ? " " : ""), typed);
    if (!m || !m.ok) return none;
    if (m.complete) return toks.map(function () { return 1; });
    if (src) {
      let left = typed.replace(/[^a-z]/gi, "").length;
      return toks.map(function (w) {
        const all = w.replace(/[^a-z]/gi, "").length;
        const p = all ? Math.min(1, left / all) : 0;
        left = Math.max(0, left - all);
        return p;
      });
    }
    let n = tilesCovered(toks, 0, typed);
    let rest = tilesStarted(toks, 0, typed) ? m.pendingRomaji || "" : "";
    const out = toks.map(function (u, i) { return i < n ? 1 : 0; });
    // っ goes with the kana after it: its own letter fills it, the rest goes on.
    if (/^[っッ]$/.test(toks[n] || "") && rest && !/^[xl]/.test(rest)) {
      out[n] = 1;
      n += 1;
      rest = rest.slice(1);
    }
    if (rest && n < toks.length) {
      const fit = kana.accepts(toks[n]).filter(function (a) { return a.indexOf(rest) === 0; }).map(function (a) { return a.length; });
      out[n] = fit.length ? rest.length / Math.min.apply(null, fit) : rest.length / (rest.length + 1);
    }
    return out;
  }
  // A falling kana, kanji word or phrase: the pieces that fill one after the other, and how far. A
  // kanji word fills as one, by the reading being typed.
  function dropPieces(u) { return src ? u.split(/\s+/).filter(Boolean) : [u]; }
  function dropParts(u, typed, reads) {
    if (!reads) return typedParts(dropPieces(u), typed);
    for (let i = 0; i < reads.length; i += 1) {
      if (!typed || !judgeReading([reads[i]], typed)) continue;
      const p = typedParts(K().tokens(reads[i]), typed);
      return [p.reduce(function (a, b) { return a + b; }, 0) / p.length];
    }
    return [0];
  }
  // The one the letters go to: what they would catch, else the lowest they could still become.
  function aimOf(drops, typed) {
    if (!typed) return null;
    const hit = target(drops, typed).hit;
    if (hit) return hit;
    return drops.reduce(function (a, d) { return judge(d.u, typed) === "part" && (!a || d.y > a.y) ? d : a; }, null);
  }
  // Text that can fill with light (the kana school's look: --p on each piece).
  function fillText(pieces, parts) {
    const run = el("span", "hell-kana-run");
    pieces.forEach(function (s, i) {
      if (i && src) run.appendChild(document.createTextNode(" "));
      const one = el("span", "hell-kana-u", s);
      one.setAttribute("data-u", s);
      run.appendChild(one);
    });
    setFill(run, parts);
    return run;
  }
  function setFill(run, parts) {
    run.querySelectorAll(".hell-kana-u").forEach(function (one, i) {
      const p = Math.round(100 * (parts && parts[i] || 0)) + "%";
      if (one.style.getPropertyValue("--p") !== p) one.style.setProperty("--p", p);
    });
  }

  // --- Word Chain (しりとり) helpers ----------------------------------------------
  // Small kana end a word as their big ones (いしゃ -> や); a long-vowel mark is skipped (コーヒー -> ひ).
  const SMALL_BIG = { "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お", "っ": "つ", "ゎ": "わ" };
  function toHira(s) {
    return String(s || "").replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
  }
  // The kana a word starts with, as hiragana (カメラ starts with か, しゃしん with し).
  function chainHead(w) { return toHira(w).charAt(0); }
  // The kana the next word must start with.
  function chainTail(w) {
    const toks = K().tokens(w).filter(function (x) { return x !== "ー"; });
    let l = toHira(toks[toks.length - 1] || "");
    l = l.charAt(l.length - 1);
    return SMALL_BIG[l] || l;
  }
  // The token of a word to light up as its end (the one before a final ー).
  function chainTailIndex(w) {
    const toks = K().tokens(w);
    let i = toks.length - 1;
    while (i > 0 && toks[i] === "ー") i -= 1;
    return i;
  }
  // The words a chain can use: practice words of two kana or more, every kana known (or all).
  function chainPool(script, all) { return src && src.chainWords ? src.chainWords() : tilesPool(script, all, "kana"); }
  // The words with another word to follow them, one that does not end in ん (never one ending in ん).
  function chainLinks(list) {
    const heads = {};
    list.forEach(function (w) { if (chainTail(w[0]) === "ん") return; const h = chainHead(w[0]); (heads[h] = heads[h] || []).push(w[0]); });
    return list.filter(function (w) {
      const tl = chainTail(w[0]);
      return tl !== "ん" && (heads[tl] || []).some(function (x) { return x !== w[0]; });
    });
  }
  // The choices after word w: one word that starts with its last kana (one that leads on, if it can),
  // with trap on also one that starts right but ends in ん, then words that start with a look-alike of
  // that kana or one of its row, then any. n words, shuffled; null when nothing follows w. recent: words
  // used lately, the right word only when nothing else follows.
  function chainChoices(w, list, n, trap, rnd, recent) {
    rnd = rnd || Math.random;
    recent = recent || [];
    const kana = K();
    const tail = chainTail(w);
    const links = chainLinks(list).map(function (x) { return x[0]; });
    const goods = list.filter(function (x) { return x[0] !== w && chainHead(x[0]) === tail && chainTail(x[0]) !== "ん"; }).map(function (x) { return x[0]; });
    if (!goods.length) return null;
    const leads = goods.filter(function (x) { return links.indexOf(x) >= 0; });
    // A word used lately only when nothing else fits, so a chain does not go round in a loop.
    const fresh = function (a) { return a.filter(function (x) { return recent.indexOf(x) < 0; }); };
    const right = shuffle([fresh(leads), fresh(goods), leads, goods].filter(function (a) { return a.length; })[0], rnd)[0];
    const out = [right];
    const ok = function (x) { return out.indexOf(x) < 0 && x !== w && chainHead(x) !== tail; };
    if (trap) {
      const traps = list.filter(function (x) { return x[0] !== w && chainHead(x[0]) === tail && chainTail(x[0]) === "ん"; });
      if (traps.length && out.length < n) out.push(shuffle(traps, rnd)[0][0]);
    }
    const words = list.map(function (x) { return x[0]; });
    const row = kana.UNITS[tail] ? kana.UNITS[tail].row : -1;
    const add = function (cands) {
      shuffle(cands.filter(ok), rnd).forEach(function (x) { if (out.length < n && ok(x)) out.push(x); });
    };
    add(words.filter(function (x) { return looks(tail).indexOf(chainHead(x)) >= 0; }));
    add(words.filter(function (x) { const u = kana.UNITS[chainHead(x)]; return !!u && u.row === row; }));
    add(words);
    return { right: right, choices: shuffle(out, rnd) };
  }
  function chainMs(streak) { return Math.max(2600, 6000 - 120 * streak); }

  // --- Sort Rush helpers -----------------------------------------------------------
  function marked(u) { return /[゙゚]/.test(String(u).normalize("NFD")); }
  // The row of a plain single kana (か row for か and カ); -1 for a combined one or one with marks.
  function plainRow(u) {
    const kana = K();
    const x = kana.UNITS[u];
    if (!x || u.length > 1 || marked(u)) return -1;
    return kana.UNITS[x.hira] ? kana.UNITS[x.hira].row : x.row;
  }
  // The rules a pool can play, each side with SORT_SIDE kana or more:
  // { id, a: [kana], b: [kana], la: [key, vars], lb: [key, vars] }.
  function sortRules(list, rnd) {
    rnd = rnd || Math.random;
    if (src) return src.sortRules ? src.sortRules(list, rnd) : [];
    const kana = K();
    const out = [];
    const hira = list.filter(function (u) { return kana.UNITS[u].script === "hira"; });
    const kata = list.filter(function (u) { return kana.UNITS[u].script === "kata"; });
    if (hira.length >= SORT_SIDE && kata.length >= SORT_SIDE) out.push({ id: "script", key: "script", a: hira, b: kata, la: ["kanaHira"], lb: ["kanaKata"] });
    const mk = list.filter(marked);
    const plain = list.filter(function (u) { return !marked(u); });
    if (mk.length >= SORT_SIDE && plain.length >= SORT_SIDE) out.push({ id: "marks", key: "marks", a: plain, b: mk, la: ["kgSortPlain"], lb: ["kgSortMarked"] });
    const rows = {};
    list.forEach(function (u) { const r = plainRow(u); if (r >= 0) (rows[r] = rows[r] || []).push(u); });
    const full = shuffle(Object.keys(rows).filter(function (r) { return rows[r].length >= Math.min(SORT_SIDE, 2); }), rnd);
    if (full.length >= 2 && rows[full[0]].length + rows[full[1]].length >= SORT_SIDE + 2) {
      const ra = Math.min(+full[0], +full[1]);
      const rb = Math.max(+full[0], +full[1]);
      // Named by the row's first kana, in the script the row's kana are in (あ row, or ア row).
      const first = function (r) {
        const sc = kana.UNITS[rows[r][0]].script;
        return kana.ALL.filter(function (u) { return plainRow(u) === r && kana.UNITS[u].script === sc; })[0] || rows[r][0];
      };
      out.push({ id: "rows", key: "rows:" + ra + "-" + rb, a: rows[ra], b: rows[rb], la: ["kgSortRow", { k: first(ra) }], lb: ["kgSortRow", { k: first(rb) }] });
    }
    return out;
  }
  // The next rule: another kind than last (a rule's key, or its id) when there is a choice; with rows
  // the only kind, two other rows when the pool has them.
  function sortRule(list, last, rnd) {
    rnd = rnd || Math.random;
    last = last || "";
    const lastId = last.split(":")[0];
    let rules = sortRules(list, rnd);
    let other = rules.filter(function (r) { return r.id !== lastId; });
    for (let i = 0; !other.length && i < 8; i += 1) {
      rules = sortRules(list, rnd);
      other = rules.filter(function (r) { return r.key !== last; });
    }
    return (other.length ? other : rules)[Math.floor(rnd() * (other.length || rules.length))] || null;
  }
  function sortMs(streak) { return Math.max(1100, 3000 - 80 * streak); }

  // --- True or False helpers -------------------------------------------------------
  // A question: kana u and a romaji r; yes when r is u's. A false romaji is a look-alike's when it can be
  // (し with "tsu" for つ), else another kana's of the pool; never one u also reads as (じ/ぢ "ji").
  function truthQ(list, last, rnd) {
    rnd = rnd || Math.random;
    const kana = K();
    const u = twinPick(list, last, rnd);
    const own = kana.romajiOf(u);
    if (rnd() < 0.5) return { u: u, r: own, yes: true };
    const fits = function (c) { return c !== u && kana.UNITS[c] && !sameSound(c, u) && kana.romajiOf(c) !== own; };
    const lk = looks(u).filter(fits);
    const inPool = lk.filter(function (c) { return list.indexOf(c) >= 0; });
    const others = list.filter(fits);
    const from = inPool.length && rnd() < 0.8 ? inPool : lk.length && rnd() < 0.6 ? lk : others.length ? others : lk;
    if (!from.length) return { u: u, r: own, yes: true };
    return { u: u, r: kana.romajiOf(from[Math.floor(rnd() * from.length)]), yes: false };
  }
  function truthMs(streak) { return Math.max(1300, 3400 - 90 * streak); }

  // --- Kana Bingo helpers ----------------------------------------------------------
  // The lines of a 3x3 card: rows, columns, the two diagonals (cell indexes 0..8).
  const BINGO_LINES = (function () {
    const n = BINGO_SIZE;
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const row = [];
      const col = [];
      for (let j = 0; j < n; j += 1) { row.push(i * n + j); col.push(j * n + i); }
      out.push(row, col);
    }
    const d1 = [];
    const d2 = [];
    for (let i = 0; i < n; i += 1) { d1.push(i * n + i); d2.push(i * n + n - 1 - i); }
    out.push(d1, d2);
    return out;
  })();
  // A card: n*n kana of the pool, no two that read the same (じ and ぢ); null when the pool is short.
  // same: two items that read alike (kana: じ and ぢ; kanji words come one per reading).
  function bingoCard(list, rnd, same) {
    same = same || sameSound;
    const out = [];
    shuffle(list, rnd).forEach(function (u) {
      if (out.length < BINGO_SIZE * BINGO_SIZE && out.every(function (c) { return !same(c, u); })) out.push(u);
    });
    return out.length === BINGO_SIZE * BINGO_SIZE ? out : null;
  }
  // The calls: up to two unmarked cells (indexes), never the ones just called when others are left.
  function bingoCalls(marked, last, rnd) {
    rnd = rnd || Math.random;
    const open = [];
    for (let i = 0; i < BINGO_SIZE * BINGO_SIZE; i += 1) if (!marked[i]) open.push(i);
    const fresh = open.filter(function (i) { return (last || []).indexOf(i) < 0; });
    const from = fresh.length >= 2 || fresh.length === open.length ? fresh : open;
    const a = shuffle(from, rnd).slice(0, 2);
    if (a.length < 2 && open.length >= 2) a.push(shuffle(open.filter(function (i) { return a.indexOf(i) < 0; }), rnd)[0]);
    return a;
  }
  // The lines a card has whole.
  function bingoDone(marked) {
    return BINGO_LINES.filter(function (l) { return l.every(function (i) { return marked[i]; }); });
  }
  function bingoMs(streak) { return Math.max(2200, 5000 - 100 * streak); }
  function bingoMin() { return BINGO_SIZE * BINGO_SIZE + 1; }

  // --- Kana Pop helpers -------------------------------------------------------------
  // What pops up next, while target is the kana to hit: the target about 4 times in 10, else a decoy
  // (a look-alike from the pool when there is one), never a kana that reads like the target (じ/ぢ).
  function popKana(target, list, rnd) {
    rnd = rnd || Math.random;
    if (rnd() < 0.42) return target;
    const fits = function (c) { return c !== target && K().UNITS[c] && !sameSound(c, target); };
    const lk = looks(target).filter(function (c) { return fits(c) && list.indexOf(c) >= 0; });
    const others = list.filter(fits);
    const from = lk.length && rnd() < 0.6 ? lk : others.length ? others : looks(target).filter(fits);
    return from.length ? from[Math.floor(rnd() * from.length)] : target;
  }
  // How long a kana stays up, and how often one pops, by the streak.
  function popUpMs(streak) { return Math.max(750, 2000 - 60 * streak); }
  function popEveryMs(streak) { return Math.max(300, 700 - 18 * streak); }

  // --- Fill the Gap helpers ----------------------------------------------------------
  // A question from the practice words: word w with token i missing (a kana, not ー), the missing kana
  // u and n choices (u and look-alikes of its script). A choice that would spell another practice word
  // is left out, so only one choice is right. null when no word gives n choices.
  function gapQ(words, list, last, n, rnd) {
    // The English hall: a sentence with one word missing.
    if (src) return src.gapQ ? src.gapQ(words, last, n, rnd) : null;
    rnd = rnd || Math.random;
    const kana = K();
    const spelled = {};
    words.forEach(function (w) { spelled[w[0]] = 1; });
    const order = shuffle(words.filter(function (w) { return w[0] !== last || words.length < 2; }), rnd);
    for (let k = 0; k < order.length; k += 1) {
      const w = order[k];
      const toks = kana.tokens(w[0]);
      const at = shuffle(toks.map(function (x, i) { return i; }).filter(function (i) { return kana.UNITS[toks[i]] && toks[i] !== "ー"; }), rnd);
      for (let j = 0; j < at.length; j += 1) {
        const i = at[j];
        const u = toks[i];
        const wrong = twinChoices(u, list, n + 3, rnd).filter(function (c) {
          if (c === u) return false;
          const t2 = toks.slice();
          t2[i] = c;
          return !spelled[t2.join("")];
        }).slice(0, n - 1);
        if (wrong.length === n - 1) return { w: w, i: i, u: u, choices: shuffle([u].concat(wrong), rnd) };
      }
    }
    return null;
  }
  function gapMs(streak) { return Math.max(2200, 5200 - 110 * streak); }

  // --- Word Search helpers -----------------------------------------------------------
  // The words the grid can hide: practice words of 2-4 kana, no ー.
  function searchWords(script, all) {
    return tilesPool(script, all, "kana").filter(function (w) {
      const toks = K().tokens(w[0]);
      return toks.length <= SEARCH_SIZE && toks.every(function (u) { return K().UNITS[u] && u !== "ー"; });
    });
  }
  // Cells a and b touch (sideways, up/down or diagonal) on the 4x4 grid.
  function searchAdj(a, b) {
    const n = SEARCH_SIZE;
    return a !== b && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1 && Math.abs((a % n) - (b % n)) <= 1;
  }
  // A path of cells spells toks: each cell the next token, each touching the last, none twice.
  function searchPathOk(cells, path, toks) {
    return path.length === toks.length && path.every(function (c, i) {
      return cells[c] === toks[i] && path.indexOf(c) === i && (i === 0 || searchAdj(path[i - 1], c));
    });
  }
  // A grid hiding toks along a random path; the other cells are look-alikes of its kana (from the pool
  // first) and other kana of the pool. { cells, path } or null.
  function searchGrid(toks, list, rnd) {
    rnd = rnd || Math.random;
    const n = SEARCH_SIZE * SEARCH_SIZE;
    let path = null;
    const walk = function (p) {
      if (p.length === toks.length) return p;
      const next = [];
      for (let c = 0; c < n; c += 1) if (p.indexOf(c) < 0 && (!p.length || searchAdj(p[p.length - 1], c))) next.push(c);
      const order = shuffle(next, rnd);
      for (let i = 0; i < order.length; i += 1) {
        const r = walk(p.concat([order[i]]));
        if (r) return r;
      }
      return null;
    };
    path = walk([]);
    if (!path) return null;
    const cells = [];
    path.forEach(function (c, i) { cells[c] = toks[i]; });
    const kana = K();
    const script = kana.UNITS[toks[0]] ? kana.UNITS[toks[0]].script : "hira";
    const lk = [];
    toks.forEach(function (u) { looks(u).forEach(function (c) { if (kana.UNITS[c] && kana.UNITS[c].script === script && lk.indexOf(c) < 0) lk.push(c); }); });
    const same = list.filter(function (u) { return kana.UNITS[u] && kana.UNITS[u].script === script && u.length === 1; });
    const fillers = same.length >= 4 ? same : list.filter(function (u) { return kana.UNITS[u]; });
    for (let c = 0; c < n; c += 1) {
      if (cells[c]) continue;
      const lkIn = lk.filter(function (u) { return list.indexOf(u) >= 0; });
      const from = rnd() < 0.45 && (lkIn.length || lk.length) ? (lkIn.length ? lkIn : lk) : fillers;
      cells[c] = from[Math.floor(rnd() * from.length)];
    }
    return { cells: cells, path: path };
  }
  function searchMs(len, streak) { return Math.max(3500, 4000 + 1500 * len - 150 * streak); }

  // --- Flash Read helpers ----------------------------------------------------------------
  // A question: word w and n words whose meanings are the choices (w's among them), each meaning
  // different in both glosses; the others look like w where they can (same length, a shared kana).
  function flashQ(words, last, n, rnd) {
    rnd = rnd || Math.random;
    const kana = K();
    const pickFrom = words.filter(function (w) { return w[1] && w[2] && (w[0] !== last || words.length < 2); });
    if (!pickFrom.length) return null;
    const w = pickFrom[Math.floor(rnd() * pickFrom.length)];
    const toks = kana.tokens(w[0]);
    const out = [w];
    const ok = function (x) { return out.every(function (o) { return o[0] !== x[0] && o[1] !== x[1] && o[2] !== x[2]; }) && x[1] && x[2]; };
    const like = function (x) {
      const t2 = kana.tokens(x[0]);
      return t2.length === toks.length || t2.some(function (u) { return toks.indexOf(u) >= 0; });
    };
    shuffle(words.filter(like), rnd).concat(shuffle(words, rnd)).forEach(function (x) { if (out.length < n && ok(x)) out.push(x); });
    if (out.length < n) return null;
    return { w: w, choices: shuffle(out, rnd) };
  }
  function flashShowMs(streak) { return Math.max(600, 2000 - 60 * streak); }
  function flashMs(streak) { return Math.max(2600, 5500 - 100 * streak); }

  // --- Echo Lanterns helpers -------------------------------------------------------
  // Baked clips only: the manifests say which exist (kana.js reads them). clipTest: the node check's.
  let clipTest = null;
  function baked(url) {
    if (!url || src) return false;
    if (clipTest) return clipTest(url);
    const kana = window.LANGUAGE_HELL_KANA;
    return !!(kana && kana.hasClip && kana.hasClip(url));
  }
  function canHear() { return !(host && host.muted && host.muted()); }
  const BARE = new Map();
  function bareKana(u) {
    let b = BARE.get(u);
    if (b === undefined) BARE.set(u, b = String(u).normalize("NFD").replace(/[゙゚]/g, ""));
    return b;
  }
  // Kana that start alike to a new ear, besides the pairs that differ by ゛ or ゜.
  const EAR_SETS = ["しひ", "らだ", "ぬむ", "にみ", "ねめ", "のも", "なま", "ふう", "はわ", "りに", "れえ"];
  // Why b is easy to hear as a: "voice" (か/が), "hiss" (し/ち, つ/す), "start" (ら/だ), "look" (looks alike only), "".
  function earWhy(a, b) {
    if (a !== b && bareKana(a) === bareKana(b)) return "voice";
    const h = function (c) { return c.length === 1 && /[ァ-ヶ]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c; };
    const x = h(a), y = h(b);
    if ("しちじつすず".indexOf(x) >= 0 && "しちじつすず".indexOf(y) >= 0) return "hiss";
    if (EAR_SETS.some(function (s) { return s.indexOf(x) >= 0 && s.indexOf(y) >= 0; })) return "start";
    if (a.length === 2 && b.length === 2) {
      if (a.charAt(1) === b.charAt(1) && earWhy(a.charAt(0), b.charAt(0))) return earWhy(a.charAt(0), b.charAt(0));
      if (a.charAt(0) === b.charAt(0)) return "yoon";
    }
    return looks(a).indexOf(b) >= 0 ? "look" : "";
  }
  // What a word could be misheard as: [{ t, why, u }], each a different sound. u: the kana changed.
  function mishear(word) {
    const kana = K();
    const toks = kana.tokens(word);
    const kata = /[ァ-ヶ]/.test(word);
    const seen = {};
    seen[kana.wordRomaji(word)] = 1;
    const out = [];
    const add = function (i, put, why, u) {
      const s = toks.slice(0, i).concat(put, toks.slice(i + 1)).join("");
      const r = kana.tokens(s).length ? kana.wordRomaji(s) : "";
      if (!r || seen[r]) return;
      seen[r] = 1;
      out.push({ t: s, why: why, u: u && kana.UNITS[u] ? u : "" });
    };
    const rom = function (i) { return toks[i] && kana.UNITS[toks[i]] ? kana.romajiOf(toks[i]) : ""; };
    toks.forEach(function (tk, i) {
      const before = rom(i - 1), after = toks[i + 1] || "", r = rom(i);
      if (tk === "っ" || tk === "ッ") { add(i, [], "tsu", toks[i + 1]); return; }
      const longer = tk === "ー" || (tk === "う" && /[ou]$/.test(before)) || (tk === "い" && /e$/.test(before)) || (tk === "お" && /o$/.test(before));
      if (longer) { add(i, [], "long", toks[i - 1]); return; }
      if (!r) return;
      if (i > 0 && before && /^[kstpc]/.test(r) && before !== "n") add(i, [kata ? "ッ" : "っ", tk], "tsu", tk);
      // A short o or u made long (never before a vowel, where it would only blur).
      if (/[^aiueo][ou]$/.test(r) && !/^[あいうえおアイウエオー]/.test(after)) add(i, [tk, kata ? "ー" : "う"], "long", tk);
      kana.ALL.forEach(function (c) {
        if (kana.UNITS[c].script !== kana.UNITS[tk].script || sameSound(c, tk)) return;
        const why = earWhy(tk, c);
        if (/voice|hiss|start/.test(why)) add(i, [c], why, tk);
      });
    });
    return out;
  }
  // What a round can ask: kana with a clip, words with a clip, or kanji words with one.
  function echoSet(script, all, kanji) {
    const kana = K();
    if (!kana || src) return { units: [], words: [], kanji: [] };
    if (kanji) return { units: [], words: [], kanji: kanjiWords(all).filter(function (e) { return baked(kana.wordSoundUrl(e[0])); }) };
    return {
      units: pool(script, all).filter(function (u) { return baked(kana.soundUrl(u)); }),
      words: tilesPool(script, all, "kana").filter(function (w) { return baked(kana.wordSoundUrl(w[0])) && mishear(w[0]).length >= 2; }),
      kanji: []
    };
  }
  // A question: { right, url, read, units, word, choices: [{ t, why, u }] }, n lanterns that all sound
  // different. Words come up a little under half the time once three can be asked.
  function echoQ(set, last, n, rnd) {
    rnd = rnd || Math.random;
    const kana = K();
    if (!kana) return null;
    const one = function (list, of) {
      const fresh = list.filter(function (x) { return of(x) !== last; });
      return (fresh.length ? fresh : list)[Math.floor(rnd() * (fresh.length || list.length))];
    };
    if (set.kanji.length >= Math.max(TWIN_KANJI_MIN, n)) {
      const e = one(set.kanji, function (x) { return x[0]; });
      const own = e[4] && e[4].length ? e[4] : [e[1]];
      const rest = shuffle(set.kanji.filter(function (x) {
        return x[0] !== e[0] && !(x[4] && x[4].length ? x[4] : [x[1]]).some(function (r) { return own.indexOf(r) >= 0; });
      }), rnd);
      const near = rest.filter(function (x) { return kanjiShare(e[0], x[0]) || kanjiLookAlike(e[0], x[0]); });
      const wrong = near.concat(rest.filter(function (x) { return near.indexOf(x) < 0; })).slice(0, n - 1);
      if (wrong.length < n - 1) return null;
      return {
        right: e[0], url: kana.wordSoundUrl(e[0]), read: e[1], reading: e[1], units: [e[0]], word: true, kanji: true,
        choices: shuffle([e].concat(wrong).map(function (x) { return { t: x[0], why: "", u: "" }; }), rnd)
      };
    }
    const words = set.words.length >= TILES_MIN;
    if (set.units.length < MIN_POOL && !words) return null;
    if (words && (set.units.length < MIN_POOL || rnd() < 0.45)) {
      const w = one(set.words, function (x) { return x[0]; });
      const wrong = shuffle(mishear(w[0]), rnd);
      // Length and small っ first: the two a new ear loses most often.
      wrong.sort(function (a, b) { return (/long|tsu/.test(b.why) ? 1 : 0) - (/long|tsu/.test(a.why) ? 1 : 0); });
      return {
        right: w[0], url: kana.wordSoundUrl(w[0]), read: kana.wordRomaji(w[0]), word: true,
        units: kana.tokens(w[0]).filter(function (u) { return !!kana.UNITS[u]; }),
        choices: shuffle([{ t: w[0], why: "", u: "" }].concat(wrong.slice(0, n - 1)), rnd)
      };
    }
    const u = one(set.units, function (x) { return x; });
    const out = [u];
    const add = function (list) {
      shuffle(list, rnd).forEach(function (c) {
        if (out.length < n && !out.some(function (o) { return sameSound(o, c); })) out.push(c);
      });
    };
    const mates = kana.ALL.filter(function (c) { return kana.UNITS[c].script === kana.UNITS[u].script && c.length === u.length && c !== u; });
    add(mates.filter(function (c) { return /voice|hiss|start/.test(earWhy(u, c)); }));
    // One that only looks alike keeps the eye honest; then the same row, then any.
    add(mates.filter(function (c) { return earWhy(u, c) === "look" || earWhy(u, c) === "yoon"; }));
    add(mates.filter(function (c) { return kana.UNITS[c].row === kana.UNITS[u].row; }));
    add(mates);
    if (out.length < n) return null;
    return {
      right: u, url: kana.soundUrl(u), read: kana.romajiOf(u), units: [u], word: false,
      choices: shuffle(out, rnd).map(function (c) { return { t: c, why: c === u ? "" : earWhy(u, c), u: c === u ? "" : u }; })
    };
  }
  function echoCount(streak) { return streak >= 8 ? 4 : 3; }
  function echoMs(streak) { return Math.max(2600, 6000 - 110 * streak); }

  // --- Listen & Look helpers --------------------------------------------------------
  // The drawings come with the word school's part (language-hell-late.js), asked for when first of use.
  let picsAsked = false;
  let picsLost = false; // they did not come: said in the game's window, tried again at its next opening
  function wordPics() {
    const P = window.LANGUAGE_HELL_WORD_PICS || null;
    const late = window.LANGUAGE_HELL_LATE;
    if (P || (src && !src.school) || picsAsked || picsLost || !late) return P;
    picsAsked = true;
    const show = function () {
      picsAsked = false;
      if (sheet && !game && !party && !result && root && !root.hidden) {
        render();
        focusFirst();
      }
    };
    late.load("words", true).then(show, function () {
      picsLost = true;
      show();
    });
    return null;
  }
  // Words whose drawings could each pass for the other's word: never on the same question.
  const PIC_NEAR = ["ひと はは おかあさん かぞく カゾク せんせい いしゃ がくせい ヨガ かお", "かお かぶき マスク", "いえ かじ へや", "えき ちかてつ バス",
    "でぐち ドア", "うみ ふね いけ", "すし スシ えび さかな", "そば ラーメン", "コーヒー ココア カカオ チョコレート おちゃ", "よる ほし", "りょこう ジェット",
    "しんぶん まんが", "テスト えんぴつ ペン", "いしゃ びょういん", "かいしゃ ホテル びょういん"].map(function (x) { return x.split(" "); });
  // Every practice word with a clip and a drawing: [{ w, url, svg, rom, en, kr }].
  function listenSet() {
    if (src) return schoolSet();
    const kana = K(), P = wordPics();
    if (!kana || !P) return [];
    return kana.WORDS.filter(function (w) { return P.has(w[0]) && baked(kana.wordSoundUrl(w[0])); }).map(function (w) {
      return { w: w[0], url: kana.wordSoundUrl(w[0]), svg: P.get(w[0], "en", { quiet: true }).svg, rom: kana.wordRomaji(w[0]), en: P.get(w[0], "en").name, kr: P.get(w[0], "kr").name };
    });
  }
  function samePic(a, b) {
    if (a.near) return a.w === b.w || a.near(b.w);
    return a.svg === b.svg || a.url === b.url || PIC_NEAR.some(function (s) { return s.indexOf(a.w) >= 0 && s.indexOf(b.w) >= 0; });
  }
  // How alike two words sound, 0 to 1: the letters one shares with the other, in order; the same start counts more.
  function soundsLike(a, b) {
    const x = a.replace(/-/g, ""), y = b.replace(/-/g, "");
    let row = [];
    for (let j = 0; j <= y.length; j += 1) row.push(j);
    for (let i = 1; i <= x.length; i += 1) {
      const next = [i];
      for (let j = 1; j <= y.length; j += 1) next.push(Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (x.charAt(i - 1) === y.charAt(j - 1) ? 0 : 1)));
      row = next;
    }
    return 0.75 * (1 - row[y.length] / Math.max(x.length, y.length)) + (x.slice(0, 2) === y.slice(0, 2) ? 0.25 : x.charAt(0) === y.charAt(0) ? 0.12 : 0);
  }
  // A question: { url, right (its place), choices: n of listenSet's }. near: how many of the wrong ones
  // sound like the word; the others sound nothing like it. recent: the words asked lately.
  // must: the word to ask, when one is to come back.
  function listenQ(set, recent, n, near, rnd, must) {
    rnd = rnd || Math.random;
    const back = must ? set.filter(function (x) { return x.w === must; }) : [];
    const fresh = back.length ? back : set.filter(function (x) { return recent.indexOf(x.w) < 0; });
    if (!fresh.length) return null;
    const a = drawOne(fresh, rnd);
    const others = set.filter(function (x) { return !samePic(a, x); }).map(function (x) { return { x: x, s: soundsLike(a.rom, x.rom) }; })
      .sort(function (p, q) { return q.s - p.s; }).map(function (o) { return o.x; });
    const out = [a];
    const add = function (list, upTo) {
      shuffle(list, rnd).forEach(function (x) {
        if (out.length < upTo && !out.some(function (o) { return samePic(o, x); })) out.push(x);
      });
    };
    add(others.slice(0, 5), 1 + near);
    add(others.slice(others.length >> 1), n);
    // A small set of school words: any of its others.
    if (a.near) add(others, n);
    if (out.length < n) return null;
    const choices = shuffle(out, rnd);
    return { url: a.url, right: choices.indexOf(a), choices: choices };
  }
  function listenCount(streak) { return streak >= 4 ? 4 : 3; }
  function listenNear(streak) { return streak >= 10 ? 3 : streak >= 6 ? 2 : streak >= 2 ? 1 : 0; }
  function listenMs(streak) { return Math.max(3000, 7500 - 150 * streak); }
  function listenMeaning(x) { if (src) return x.mean; const l = hostLang(); return l === "jp" ? "" : l === "kr" ? x.kr : x.en; }

  // --- Brush Lantern helpers -------------------------------------------------------
  // Each hiragana's strokes in writing order, each from where the brush goes down to where it lifts:
  // points on the centre line (0-100 both ways; a point given twice is a sharp corner), strokes split
  // by "/". Lines after language-hell-kana-pics.js, put in the school order by hand. ふ is left out:
  // which way its left dot is drawn could not be settled.
  const STROKES = {
    あ: "14 23 33 24 56 24 81 20/43 8 40 25 39 50 41 70 45 87/68 32 62 48 52 64 38 78 24 82 15 74 19 58 35 45 57 41 74 43 86 56 85 72 74 83 56 89", い: "18 17 19 45 23 68 30 81 36 84 43 80 52 61/70 21 79 36 85 54 88 73",
    う: "29 14 50 17 73 19/17 44 34 39 54 37 69 42 76 55 71 71 57 81 32 89", え: "30 13 50 16 71 18/18 40 40 39 70 35 70 35 43 63 16 90 16 90 36 70 36 70 45 64 53 64 59 73 64 84 75 87 91 85",
    お: "11 30 35 30 61 25/37 7 37 40 37 75 36 84 31 87 20 84 14 73 20 60 35 54 58 50 75 53 83 66 78 79 66 85 52 87/70 23 82 29 93 37", か: "7 36 30 35 52 33 60 35 63 44 62 62 59 78 53 85 44 86 34 85/39 8 33 40 24 68 13 90/75 22 84 37 92 58",
    き: "17 23 45 24 79 18/16 44 50 44 85 39/51 8 56 25 64 45 76 66 76 66 64 64 52 63/27 60 23 71 28 81 40 87 74 86", く: "68 11 44 33 28 46 26 50 28 54 45 67 69 91",
    け: "21 10 16 40 16 65 21 89/39 35 65 35 92 33/71 9 72 40 71 60 64 78 50 91", こ: "22 22 50 23 78 22/24 57 21 70 26 81 42 86 84 82",
    さ: "15 28 45 30 86 24/55 8 63 30 79 60 79 60 66 59 52 57/27 55 23 68 30 81 46 88 76 85", し: "29 9 28 45 28 72 35 84 49 88 66 83 87 66",
    す: "9 26 50 25 93 25/58 8 58 40 61 50 59 62 49 68 39 66 34 56 37 46 48 42 57 46 62 55 60 70 50 82 31 90", せ: "5 41 48 38 93 34/69 10 69 40 67 57 63 61 56 61 50 60/30 13 30 50 31 74 38 84 52 85 82 83",
    そ: "25 17 73 14 73 14 33 47 33 47 10 52 10 52 45 48 88 46 88 46 70 48 70 48 50 53 39 65 42 79 55 87 75 87", た: "10 28 35 29 61 25/40 8 35 38 26 65 16 90/54 44 72 43 90 44/52 63 50 74 57 83 70 86 91 84",
    ち: "11 26 40 27 78 22/38 8 32 38 23 68 23 68 24 67 24 67 33 54 48 49 66 49 78 57 79 71 68 83 50 88 32 86", つ: "9 40 36 29 62 26 79 33 86 50 78 69 60 79 35 82",
    て: "8 26 45 22 88 19 88 19 66 22 66 22 50 31 41 50 43 68 54 80 78 86", と: "27 11 40 41/80 24 48 41 28 56 25 71 33 82 50 86 85 83",
    な: "9 28 33 29 57 24/40 8 31 42 13 72/67 25 80 30 91 39/65 38 65 62 66 78 60 87 50 89 38 85 37 74 46 66 60 66 74 70 88 82", に: "22 11 17 40 16 62 20 90/45 25 66 26 87 25/46 60 46 72 52 80 64 83 90 81",
    ぬ: "17 19 26 45 38 66/55 9 51 35 40 62 28 79 18 83 12 73 15 55 30 38 50 28 70 28 82 37 84 54 78 73 70 83 62 86 53 81 54 70 64 66 78 69 95 83", ね: "34 8 32 45 31 92/7 31 36 28 36 28 22 55 8 76 8 76 28 50 28 50 40 37 55 28 68 27 79 36 82 55 78 75 70 84 60 86 50 80 51 70 62 64 76 67 94 81",
    の: "52 24 46 50 37 70 27 80 17 76 12 60 17 42 32 26 52 20 72 25 85 42 84 62 74 78 51 87", は: "21 11 16 45 16 68 19 92/39 33 65 34 91 30/69 10 70 45 71 68 70 79 62 87 50 87 41 80 43 69 55 65 72 67 92 81",
    ひ: "10 23 28 21 49 17 49 17 31 36 20 56 20 74 31 86 46 89 62 83 73 66 73 45 68 14 68 14 70 16 70 16 76 38 91 59", へ: "10 64 25 46 37 31 42 29 48 33 65 54 91 81",
    ほ: "21 11 16 45 15 68 19 92/42 20 65 20 89 18/41 44 65 43 91 42/68 20 69 45 70 68 69 79 62 86 50 87 41 80 43 69 55 65 72 68 90 82", ま: "18 23 50 24 84 21/18 44 50 46 85 43/53 7 53 40 54 65 54 79 47 87 35 89 24 84 23 73 32 66 48 66 64 69 84 84",
    み: "22 19 42 18 60 15 60 15 45 50 34 72 24 80 14 77 12 65 20 53 36 48 54 48 72 54 93 67/81 35 78 55 70 73 51 90", む: "9 26 33 26 57 23/33 8 33 40 36 54 34 65 27 72 18 69 14 58 18 46 27 43 34 46 34 46 31 68 31 68 31 80 38 87 55 88 72 85 78 77 78 60/70 21 81 29 90 40",
    め: "21 16 30 42 42 62 50 76/63 10 57 35 44 63 30 79 20 81 13 70 16 52 31 36 52 28 70 29 84 41 86 60 75 78 53 88", も: "40 8 36 35 34 62 36 78 45 87 60 88 75 80 83 66 81 54 75 46/11 26 35 30 62 29/9 52 35 55 61 54",
    や: "7 49 35 36 60 28 78 28 88 40 83 53 70 59 53 56/43 9 58 21/19 17 33 48 43 72 50 92", ゆ: "20 16 17 38 17 58 20 77 20 77 18 57 18 57 28 38 44 28 62 25 79 31 87 49 80 67 64 73 48 70 36 57/55 8 58 35 57 62 52 78 38 92",
    よ: "56 33 84 31/50 8 50 40 51 65 50 78 43 87 31 88 19 84 17 73 26 64 42 63 60 66 83 83", ら: "32 13 52 18 71 21/27 26 25 45 22 68 22 68 23 66 23 66 33 53 48 47 64 47 77 56 80 69 72 82 53 88 31 87",
    り: "29 8 26 30 25 50 26 65/59 18 70 25 75 45 72 68 60 82 37 89", る: "23 18 50 17 72 15 72 15 40 43 14 65 14 65 14 65 33 51 52 45 70 50 81 65 76 80 62 87 47 88 35 85 33 74 43 67 54 70 60 82",
    れ: "34 8 32 45 31 92/7 31 36 28 36 28 22 55 8 76 8 76 28 51 28 51 45 34 63 27 74 33 76 48 73 68 74 80 82 84 96 76", ろ: "22 19 50 18 73 15 73 15 40 43 13 67 13 67 13 67 32 52 52 46 70 49 80 62 78 76 66 85 50 88 32 87",
    わ: "34 8 32 45 31 92/7 31 36 28 36 28 22 55 8 76 8 76 28 50 28 50 44 37 62 31 78 35 87 50 85 66 75 78 54 84", を: "11 24 45 24 74 21/42 8 33 32 13 61 13 61 27 50 27 50 36 41 47 43 54 54 56 74/87 39 62 51 42 61 33 73 36 84 50 88 81 86",
    ん: "50 11 30 48 12 90 12 90 22 72 22 72 32 56 45 50 55 54 56 70 59 82 67 87 78 81 91 60"
  };
  const BRUSH_ALL = Object.keys(STROKES);
  const BRUSH_STEP = 2;
  const brushMade = {};
  // A kana's strokes as close, even points along the smooth line (about 2 apart).
  function brushPaths(u) {
    if (brushMade[u]) return brushMade[u];
    if (!STROKES[u]) return null;
    brushMade[u] = STROKES[u].split("/").map(function (s) {
      const v = s.split(" ").map(Number);
      const q = [];
      for (let i = 0; i < v.length; i += 2) q.push([v[i], v[i + 1]]);
      const fine = [q[0]];
      for (let i = 0; i < q.length - 1; i += 1) {
        const b = q[i], c = q[i + 1];
        if (b[0] === c[0] && b[1] === c[1]) continue;
        const a = q[Math.max(0, i - 1)], d = q[Math.min(q.length - 1, i + 2)];
        const m1 = [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], m2 = [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
        for (let k = 1; k <= 16; k += 1) {
          const t1 = k / 16, t2 = t1 * t1, t3 = t2 * t1;
          fine.push([0, 1].map(function (j) {
            return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t1) * m1[j] + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * m2[j];
          }));
        }
      }
      const out = [fine[0]];
      let gone = 0;
      for (let i = 1; i < fine.length; i += 1) {
        gone += far(fine[i], fine[i - 1]);
        if (gone >= BRUSH_STEP) {
          out.push(fine[i]);
          gone = 0;
        }
      }
      const last = fine[fine.length - 1];
      if (far(out[out.length - 1], last) > 0.6) out.push(last);
      return out;
    });
    return brushMade[u];
  }
  function far(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  // Where a stroke may begin: "go" at its start (or where it was left off, at), "back" at its other
  // end, "order" at another stroke still to come, "" anywhere else (no harm done). near: how close counts.
  function brushDown(paths, si, at, p, near) {
    const path = paths[si];
    const d = far(p, path[at || 0]);
    if (d <= near) return "go";
    if (at) return "";
    if (far(p, path[path.length - 1]) <= near) return "back";
    for (let k = si + 1; k < paths.length; k += 1) if (far(p, paths[k][0]) <= near * 0.8) return "order";
    return "";
  }
  // How far the ink gets when the brush moves from a to p: the new place along the path, or -1 when
  // the brush has clearly left it. Only what lies just ahead can be reached, so the way round matters
  // and a loop cannot be skipped.
  function brushMove(path, at, a, p, tol) {
    const n = Math.max(1, Math.ceil(far(a, p) / 3));
    for (let i = 1; i <= n; i += 1) {
      const q = [a[0] + (p[0] - a[0]) * i / n, a[1] + (p[1] - a[1]) * i / n];
      // The closest place ahead, the nearer along the line the better: where a stroke turns back on
      // itself (ん, ゆ) the ink must not run on to the way back before the brush has turned.
      let next = at, near = Infinity, cost = Infinity;
      for (let j = Math.max(0, at - 10); j < Math.min(path.length, at + 9); j += 1) {
        const d = far(q, path[j]);
        near = Math.min(near, d);
        if (j < at || d > tol) continue;
        const c = d + (j - at) * 0.4;
        if (c < cost) {
          cost = c;
          next = j;
        }
      }
      if (near > tol * 1.7) return -1;
      at = next;
    }
    return at;
  }
  function brushDone(path, at) { return at >= path.length - 3; }
  // Lifted just short of the end: close enough.
  function brushLift(path, at) { return path.length - 1 - at <= Math.max(5, path.length * 0.15); }
  // For the arrow keys: a stroke cut where it turns, [{ to, x, y }] with each part's direction. An
  // arrow fits when it points more or less that way (a slant takes either of its two).
  function brushTurns(path) {
    const out = [];
    const way = function (a, b) { return Math.atan2(path[b][1] - path[a][1], path[b][0] - path[a][0]); };
    let from = 0;
    for (let i = 4; i < path.length; i += 1) {
      const whole = way(from, i - 2), here = way(Math.max(from, i - 3), i);
      const turn = Math.abs(Math.atan2(Math.sin(here - whole), Math.cos(here - whole)));
      if (turn > 0.95 && i - from > 5 && path.length - i > 4) {
        out.push([from, i - 1]);
        from = i - 1;
      }
    }
    out.push([from, path.length - 1]);
    return out.map(function (s) {
      const w = way(s[0], s[1]);
      return { to: s[1], x: Math.cos(w), y: Math.sin(w) };
    });
  }
  const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  function brushKeyFits(turn, key) { const a = ARROWS[key]; return !!a && a[0] * turn.x + a[1] * turn.y > 0.38; }
  // The hiragana a round asks for: the pool's single ones with strokes here.
  function brushPool(all) { return src || !K() ? [] : pool("hira", all).filter(function (u) { return !!STROKES[u]; }); }
  function brushPts(strokes) { return BRUSH_PTS + BRUSH_PER * strokes; }

  // Its kanji (words, judging: language-hell-kanji-brush.js; strokes: one data file a level). What the
  // player picked last (kanji or kana, the level, from memory or not) and how far each kanji has come
  // (k1: written once, the faint shape is next; k2: known) are kept in this browser, not with the hero:
  // the mini games of the title card save nothing of a hero's.
  const BRUSH_LEVELS = ["山", "雪", "機", "響", "鬱"];
  // The joyo kanji by school year, then secondary school in four steps: levels 6 to 15 of the data.
  const BRUSH_YEARS = ["森", "魚", "島", "城", "夢", "宝", "猫", "嵐", "剣", "麓"];
  const BRUSH_KEY = "rjca-language-hell-brush";
  let brushNow = null;
  let brushLast = [];  // the words of the round before
  let brushAsked = 0;  // the level whose files are on their way
  let brushLost = 0;   // the level whose files did not come
  function KB() { return typeof window !== "undefined" ? window.LANGUAGE_HELL_KANJI_BRUSH || null : null; }
  function brushStrokes(lv) { return window["LANGUAGE_HELL_KANJI_STROKES_" + lv]; }
  function brushReady(lv) { return !!(KB() && brushStrokes(lv)); }
  function brushOpt(k, v) {
    if (!brushNow) {
      let x = null;
      try { x = JSON.parse(window.localStorage.getItem(BRUSH_KEY)); } catch (err) { /* none kept, or not ours */ }
      x = x && typeof x === "object" ? x : {};
      const text = function (s) { return typeof s === "string" ? s : ""; };
      // kanji: 0 kana, 1 the five levels (lv), 2 the joyo kanji (year); was: 1 or 2, whichever was last.
      const kind = Math.max(0, Math.min(2, x.kanji | 0));
      brushNow = { kanji: kind, was: x.was === 2 ? 2 : 1, lv: Math.max(1, Math.min(BRUSH_LEVELS.length, x.lv | 0)), year: Math.max(1, Math.min(BRUSH_YEARS.length, x.year | 0)), mem: x.mem ? 1 : 0, k1: text(x.k1), k2: text(x.k2) };
    }
    if (v !== undefined && v !== brushNow[k]) {
      brushNow[k] = v;
      try { window.localStorage.setItem(BRUSH_KEY, JSON.stringify(brushNow)); } catch (err) { /* only until the page goes */ }
    }
    return brushNow[k];
  }
  function brushKnown() {
    const out = {};
    Array.from(brushOpt("k1")).forEach(function (c) { out[c] = 1; });
    Array.from(brushOpt("k2")).forEach(function (c) { out[c] = 2; });
    return out;
  }
  function brushLearn(c, n) {
    if ((brushKnown()[c] | 0) === Math.min(2, n)) return;
    ["k1", "k2"].forEach(function (k, i) {
      const s = brushOpt(k).split(c).join("") + (Math.min(2, n) === i + 1 ? c : "");
      if (s !== brushOpt(k)) brushOpt(k, s);
    });
  }
  // Brush Lantern plays kanji now. Never in the English hall, a party or a room.
  function brushKanji() { return !src && !party && !inRoom() && !!brushOpt("kanji"); }
  // The level its data goes by: 1 to 5, or 6 to 15 for the joyo kanji.
  function brushLv() { return brushOpt("kanji") === 2 ? BRUSH_LEVELS.length + brushOpt("year") : brushOpt("lv"); }
  function brushKind(n) {
    brushOpt("kanji", n);
    if (n) brushOpt("was", n);
    brushOnly = null;
  }
  // A set of the kanji school to write (openBrush): { lv, words }, until another level is picked.
  let brushOnly = null;
  function brushSet(lv) { return brushOnly && brushOnly.lv === lv ? brushOnly.words.map(KB().find).filter(Boolean) : null; }
  // The level's files, asked for as its card opens.
  function brushLoad(lv) {
    const late = window.LANGUAGE_HELL_LATE;
    if (brushReady(lv) || brushAsked === lv || brushLost === lv || !late) return;
    brushAsked = lv;
    const show = function (lost) {
      if (brushAsked === lv) brushAsked = 0;
      if (lost) brushLost = lv;
      if (sheet && opts.game === "brush" && !game && !party && !result && root && !root.hidden) {
        const on = document.activeElement, mine = on && on.closest && on.closest(".hell-kg-sheet") ? focusSel(on) : "";
        render();
        const again = mine && find(mine);
        if (again && !again.disabled) again.focus();
        else focusFirst();
      }
    };
    late.load("brush" + lv, true).then(function () { show(false); }, function () { show(true); });
  }
  // A game's best as its box and its window show it: the brush has one for the hiragana and one a level.
  function bestOf(id, kanji) { return id === "brush" && brushKanji() ? "brushKanji" + brushLv() : bestId(id, kanji); }

  // --- Stepping Stones helpers -----------------------------------------------------
  // The stones for one kana of a word: the right one (toks[i]) and n - 1 others that do not sound the
  // same: look-alikes, sound-alikes and the word's other kana first. A long mark or a small っ stands
  // beside kana, and つ is always there to be told from っ.
  function stoneChoices(toks, i, n, rnd) {
    rnd = rnd || Math.random;
    const kana = K();
    const u = toks[i];
    const kata = toks.some(function (x) { return /[ァ-ヶ]/.test(x); });
    const script = kata ? "kata" : "hira";
    const out = [u];
    const add = function (list) {
      list.forEach(function (c) {
        if (out.length < n && kana.UNITS[c] && kana.UNITS[c].script === script && !out.some(function (o) { return o === c || sameSound(o, c); })) out.push(c);
      });
    };
    if (u === "っ") add(["つ"]);
    if (u === "ッ") add(["ツ"]);
    const near = kana.UNITS[u] ? shuffle(looks(u).concat(kana.ALL.filter(function (c) { return c.length === u.length && /voice|hiss|start/.test(earWhy(u, c)); })), rnd) : [];
    add(near.slice(0, 2));
    add(shuffle(toks, rnd));
    add(near);
    add(shuffle(kana.ALL.filter(function (c) { return c.length === 1; }), rnd));
    return out.length === n ? shuffle(out, rnd) : null;
  }
  function stoneMs(streak) { return Math.max(2600, 6200 - 110 * streak); }

  // --- Saved bests (hero.kana.g) ---------------------------------------------
  function best(id) {
    const g = K() && K().gameData ? K().gameData() : null;
    return g ? (g[id] | 0) : 0;
  }
  function setBest(id, n) {
    const g = K() && K().gameData ? K().gameData() : null;
    if (!g || n <= (g[id] | 0)) return false;
    g[id] = n;
    if (host && host.save) host.save();
    return true;
  }

  // --- Panel ------------------------------------------------------------------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(cls, text, fn) {
    const b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }

  function render() {
    if (!root) return;
    root.classList.toggle("is-plain", plain);
    if (game) {
      if (game.hud) game.hud();
      return;
    }
    root.innerHTML = "";
    stageSync();
    removeSheet();
    tip = null;
    if (countdown) renderCountdown();
    else if (party && party.between) renderBetween();
    else if (result && result.party) renderPartyResult();
    else if (result) renderResult();
    else renderMenu();
  }

  // A row of radio buttons (arrows move, as in any radio group); onPick re-renders the menu.
  function radios(label, attr, list, cur, onPick) {
    const seg = el("div", "hell-kg-seg");
    seg.setAttribute("role", "radiogroup");
    seg.setAttribute("aria-label", label);
    list.forEach(function (o, i) {
      const b = button("hell-kg-opt", o[1], function () {
        onPick(o[0]);
        render();
        const again = find("[" + attr + '="' + o[0] + '"]');
        if (again) again.focus();
      });
      b.setAttribute(attr, o[0]);
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", cur === o[0] ? "true" : "false");
      b.tabIndex = cur === o[0] ? 0 : -1;
      b.classList.toggle("is-on", cur === o[0]);
      b.addEventListener("keydown", function (e) {
        const n = list.length;
        const j = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + n - 1) % n : -1;
        if (j < 0) return;
        e.preventDefault();
        e.stopPropagation();
        find("[" + attr + '="' + list[j][0] + '"]').click();
      });
      seg.appendChild(b);
    });
    return seg;
  }
  // The game picker: a box per game (a radio, as the pills were) with a moving picture of the game
  // and its name; the rules sit behind the box's ? (hover, focus or a tap), not under the menu.
  // A kanji game's rules: kgTwinsKanjiHow, kgRainKanjiHow...
  function howKey(id) {
    if (id === "brush" && brushKanji()) return "kgBrushKanjiHow";
    if (opts.set === "kanji" && !src && KANJI_GAMES.indexOf(id) >= 0 && KANJI_ONLY.indexOf(id) < 0) return howKeyKana(id).replace(/How$/, "KanjiHow");
    return howKeyKana(id);
  }
  function howKeyKana(id) {
    if (wordKind(id)) return "pg" + id.charAt(0).toUpperCase() + id.slice(1) + "WordsHow";
    return { twins: "kgTwinsHow", pairs: "kgPairsHow", tiles: "kgTilesHow", chain: "kgChainHow", sort: "kgSortHow", truth: "kgTruthHow", bingo: "kgBingoHow", pop: "kgPopHow", gap: "kgGapHow", search: "kgSearchHow", flash: "kgFlashHow", math: "kgMathHow", odd: "kgOddHow", sentence: "kgSentHow", echo: "kgEchoHow", brush: "kgBrushHow", stones: "kgStonesHow", listen: "kgListenHow", party: "kgPartyHow" }[id] || "kgRainHow";
  }
  let tip = null;
  // The game's own window (rules, options, Start) over the picker, open after a game is tapped.
  let sheet = false;
  let rulesOpen = false; // its full rules
  let setsOpen = false;  // its list of kanji sets
  function closeTip() {
    if (!tip) return;
    tip.el.remove();
    tip.btn.setAttribute("aria-expanded", "false");
    tip = null;
  }
  function openTip(btn, text, pinned) {
    if (tip && tip.btn === btn) {
      if (pinned && !tip.pinned) {
        closeTip();
        openTip(btn, text, true);
      }
      return;
    }
    closeTip();
    const box = el("div", "hell-kg-tip", text);
    box.id = "hell-kg-tip";
    box.setAttribute("role", "tooltip");
    root.appendChild(box);
    // Under the ?, kept inside the games panel.
    const r = btn.getBoundingClientRect();
    const host = root.getBoundingClientRect();
    const w = box.offsetWidth;
    let left = r.left + r.width / 2 - host.left - w / 2;
    left = Math.max(4, Math.min(left, host.width - w - 4));
    box.style.left = left + "px";
    box.style.top = (r.bottom - host.top + 6) + "px";
    btn.setAttribute("aria-expanded", "true");
    tip = { el: box, btn: btn, pinned: !!pinned };
    // A tap anywhere else puts a pinned tip away.
    if (pinned) {
      const away = function (e) {
        if (!tip || tip.btn !== btn) return document.removeEventListener("pointerdown", away, true);
        if (e.target === btn || box.contains(e.target)) return;
        document.removeEventListener("pointerdown", away, true);
        closeTip();
      };
      document.addEventListener("pointerdown", away, true);
    }
  }
  // A ? that shows its text on hover, focus or a tap (a tap pins it until the next tap).
  function tipButton(text, label) {
    const q = button("hell-kg-q", "?", function (e) {
      e.stopPropagation();
      if (tip && tip.btn === q && tip.pinned) closeTip();
      else openTip(q, text(), true);
    });
    q.setAttribute("aria-label", label);
    q.setAttribute("aria-expanded", "false");
    q.setAttribute("aria-describedby", "hell-kg-tip");
    q.addEventListener("mouseenter", function () { openTip(q, text(), false); });
    q.addEventListener("mouseleave", function () { if (tip && tip.btn === q && !tip.pinned) closeTip(); });
    q.addEventListener("focus", function () { openTip(q, text(), false); });
    q.addEventListener("blur", function () { if (tip && tip.btn === q) closeTip(); });
    q.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && tip) {
        e.preventDefault();
        e.stopPropagation();
        closeTip();
      }
    });
    return q;
  }
  // Party (every game at random) has a box of its own: on top on a phone, on the left from 640 px
  // (as in the title card's mini games); the games stay together in their grid. Arrow keys go Party,
  // then the games. top: above Party in its column (Play with friends); side: under Party (Play as,
  // in the school and the games hall).
  function gameCards(games, onPick, side, top) {
    const list = ["party"].concat(games);
    const wrap = el("div", "hell-kg-pick");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", t("kgPick"));
    const solo = el("div", "hell-kg-party-slot");
    const grid = el("div", "hell-kg-cards");
    // Rows of five or four, whichever leaves the fuller last row.
    const count = games.length + (src && src.extra && !inRoom() ? src.extra().length : 0);
    const over = function (c) { return (count % c || c) / c; };
    grid.style.setProperty("--cols", over(5) >= over(4) ? 5 : 4);
    wrap.appendChild(solo);
    wrap.appendChild(grid);
    // The English hall on a phone, before the first game ever: the games stand above rooms and Party.
    const scores = src && src.school && src.gameData() || null;
    if (scores && !Object.keys(scores).some(function (k) { return scores[k] > 0; })) wrap.classList.add("is-first");
    if (top) {
      solo.appendChild(top);
      solo.classList.add("has-top");
    }
    list.forEach(function (id, i) {
      const card = el("div", "hell-kg-card" + (opts.game === id ? " is-on" : ""));
      // A tap opens the game's window; arrow keys only move between the boxes.
      const pick = button("hell-kg-card-pick", "", function () {
        closeTip();
        onPick(id);
        sheet = true;
        render();
        focusFirst();
      });
      pick.setAttribute("data-kg-game", id);
      pick.setAttribute("aria-haspopup", "dialog");
      pick.tabIndex = opts.game === id ? 0 : -1;
      const pic = el("span", "hell-kg-thumb");
      pic.setAttribute("aria-hidden", "true");
      pic.innerHTML = thumbFor(id);
      pick.appendChild(pic);
      pick.appendChild(el("span", "hell-kg-card-name", gameName(id)));
      // The best score of what the filter shows (Kana or Kanji), as the game's window has it.
      const kj = opts.set === "kanji" && !src;
      const top1 = best(id === "party" ? partyId(kj) : bestOf(id, kj));
      if (top1) pick.appendChild(el("span", "hell-kg-card-best", t("kgBest", { n: top1 })));
      pick.addEventListener("keydown", function (e) {
        const n = list.length;
        const j = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + n - 1) % n : -1;
        if (j < 0) return;
        e.preventDefault();
        e.stopPropagation();
        closeTip();
        onPick(list[j]);
        render();
        const next = root.querySelector('[data-kg-game="' + list[j] + '"]');
        if (next) next.focus();
      });
      card.appendChild(pick);
      card.appendChild(tipButton(function () { return t(howKey(id)); }, t("kgHowTo", { name: gameName(id) })));
      (id === "party" ? solo : grid).appendChild(card);
    });
    // The source's own games (the English hall's Literal Genie): each opens itself, second in the menu; not in a room.
    if (src && src.extra && !inRoom()) src.extra().forEach(function (x) {
      const card = el("div", "hell-kg-card");
      const pick = button("hell-kg-card-pick", "", function () { closeTip(); x.open(); });
      pick.setAttribute("data-kg-extra", x.id);
      const pic = el("span", "hell-kg-thumb");
      pic.setAttribute("aria-hidden", "true");
      pic.innerHTML = x.thumb;
      pick.appendChild(pic);
      pick.appendChild(el("span", "hell-kg-card-name", x.name));
      if (x.best) pick.appendChild(el("span", "hell-kg-card-best", t("kgBest", { n: x.best })));
      card.appendChild(pick);
      card.appendChild(tipButton(function () { return x.how; }, t("kgHowTo", { name: x.name })));
      grid.insertBefore(card, grid.children[1] || null);
    });
    if (side) solo.appendChild(side);
    return wrap;
  }
  // The picture for the menu: under the Kanji filter its kana and romaji turn into kanji and readings.
  const THUMB_KANJI = {
    rain: [["あ", "山"], ["か", "川"], ["さ", "日"], ["ka", "kawa"]],
    twins: [["nu", "ひと"], ["め", "入"], ["ぬ", "人"]],
    pairs: [["か", "山"], ["ka", "やま"], ["ね", "川"], ["ne", "かわ"]],
    tiles: [["cat", "山"], ["ね", "や"], ["こ", "ま"]],
    truth: [["し", "山"], ["ツ", "出"], ["shi", "やま"]],
    bingo: [["あ", "一"], ["き", "二"], ["す", "三"], ["て", "四"], ["の", "五"], ["ひ", "六"], ["む", "七"], ["よ", "八"], ["る", "九"]],
    pop: [["ka", "やま"], ["か", "山"], ["が", "出"]],
    echo: [["し", "山"], ["ち", "川"], ["ひ", "出"]],
    gap: [["cat", "かいしゃ"], ["ね", "会"], ["ろ", "私"], ["こ", "社"]],
    flash: [["さかな", "先生"], ["fish", "teacher"], ["sky", "doctor"]],
    party: [["あ", "山"], ["ka", "やま"], ["ネ", "川"]]
  };
  // The English games hall: English phrases and their Japanese meanings, as its games play them
  // (Phrase Rain drops "Hi.", Twin Trouble asks いいえ and offers No / Go, Word Chain goes cat > tea > art...).
  const THUMB_EN = {
    rain: [["あ", "Hi"], ["か", "Yes"], ["さ", "No"], ["ka", "hi"]],
    twins: [["nu", "いいえ"], ["め", "Go"], ["ぬ", "No"]],
    pairs: [["か", "Hi"], ["ka", "やあ"], ["ね", "No"], ["ne", "いや"]],
    tiles: [["cat", "どうぞ"], ["ね", "Go"], ["こ", "on"]],
    chain: [["ねこ", "cat"], ["こえ", "tea"], ["えき", "art"]],
    sort: [["あ", "?"], ["ア", "."], ["か", "Who?"], ["カ", "Hi."]],
    truth: [["し", "Hi"], ["ツ", "No"], ["shi", "やあ"]],
    bingo: [["あ", "hi"], ["き", "no"], ["す", "go"], ["て", "up"], ["の", "on"], ["ひ", "ok"], ["む", "me"], ["よ", "we"], ["る", "so"]],
    pop: [["ka", "やあ"], ["か", "Hi"], ["が", "He"]],
    gap: [["cat", "ねこ"], ["ね", "ca"], ["ろ", "x"], ["こ", "t"]],
    search: [["neko", "no"], ["ね", "n"], ["こ", "o"], ["ぬ", "k"], ["る", "a"], ["わ", "e"], ["め", "t"], ["れ", "s"], ["た", "i"],
      ["そ", "m"], ["の", "u"], ["に", "p"], ["あ", "r"], ["う", "g"], ["ろ", "h"], ["て", "l"], ["か", "d"]],
    flash: [["さかな", "Thanks"], ["fish", "ありがとう"], ["sky", "だいじょうぶ"]],
    party: [["あ", "Hi"], ["ka", "やあ"], ["ネ", "No"]]
  };
  // The same with the school's words: "@cat" is the cat's picture.
  const THUMB_WORDS = {
    rain: [["あ", "@cat"], ["か", "@fish"], ["さ", "@star"], ["ka", "cat"]],
    pairs: [["か", "cat"], ["ka", "@cat"], ["ね", "fish"], ["ne", "@fish"]],
    gap: [["cat", "@cat"], ["ね", "ca"], ["ろ", "p"], ["こ", "t"]]
  };
  function thumbFor(id) {
    let svg = thumbSvg(id);
    const subs = wordKind(id) ? THUMB_WORDS[id] : src ? THUMB_EN[id] : opts.set === "kanji" ? THUMB_KANJI[id] : null;
    if (!subs) return svg;
    subs.forEach(function (p) { svg = svg.split(">" + p[0] + "<").join(">" + p[1] + "<"); });
    if (wordKind(id) && id === "pairs") svg = svg.replace(/font-size="\d+">(cat|fish)</g, 'font-size="11">$1<');
    if (wordKind(id)) svg = svg.replace(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>@(\w+)<\/text>/g, function (m, x, y, k) {
      return '<g transform="translate(' + x + " " + (y - (id === "gap" ? 3 : 5)) + ') scale(' + (id === "gap" ? 0.4 : 0.55) + ')">' + DEMO_PICS[k] + "</g>";
    });
    return svg;
  }
  // Small moving pictures of each game (SVG + CSS, so they stay sharp and follow the theme; still
  // under prefers-reduced-motion). 120 x 80.
  function thumbSvg(id) {
    const T = function (x, y, s, cls, size) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || "") + '"' + (size ? ' font-size="' + size + '"' : "") + ">" + s + "</text>"; };
    const R = function (x, y, w, h, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" class="' + cls + '"/>'; };
    let g = "";
    if (id === "rain") {
      g = '<line x1="8" y1="70" x2="112" y2="70" class="t-line"/>' +
        '<g class="t-fall t-d0">' + R(16, -17, 24, 23, "t-card") + T(28, 1, "あ", "t-kana", 18) + "</g>" +
        '<g class="t-fall t-d1">' + R(48, -17, 24, 23, "t-card") + T(60, 1, "か", "t-kana", 18) + "</g>" +
        '<g class="t-fall t-d2">' + R(80, -17, 24, 23, "t-card") + T(92, 1, "さ", "t-kana", 18) + "</g>" +
        T(60, 78, "ka", "t-typed t-blink", 9);
    } else if (id === "twins") {
      g = T(60, 20, "nu", "t-roma", 13) +
        R(22, 32, 32, 36, "t-card") + T(38, 57, "め", "t-kana", 20) +
        R(66, 32, 32, 36, "t-card t-win") + T(82, 57, "ぬ", "t-kana", 20);
    } else if (id === "pairs") {
      const c = [[6, "か"], [34, "ka"], [62, "ね"], [90, "ne"]];
      c.forEach(function (o, i) {
        g += '<g class="t-flip t-d' + i + '" style="transform-origin:' + (o[0] + 12) + 'px 40px">' + R(o[0] - 1, 20, 26, 40, "t-card") + T(o[0] + 12, 46, o[1], o[1].length > 1 ? "t-roma" : "t-kana", o[1].length > 1 ? 11 : 16) + "</g>";
      });
    } else if (id === "tiles") {
      g = T(60, 16, "cat", "t-roma", 10) +
        R(34, 24, 24, 24, "t-slot") + R(62, 24, 24, 24, "t-slot") +
        '<g class="t-tile-a">' + R(34, 52, 24, 24, "t-card") + T(46, 69, "ね", "t-kana", 15) + "</g>" +
        '<g class="t-tile-b">' + R(62, 52, 24, 24, "t-card") + T(74, 69, "こ", "t-kana", 15) + "</g>";
    } else if (id === "chain") {
      g = '<g class="t-pop t-d0">' + R(4, 28, 34, 25, "t-card") + T(21, 45, "ねこ", "t-kana", 13) + "</g>" +
        '<g class="t-pop t-d1">' + R(43, 28, 34, 25, "t-card") + T(60, 45, "こえ", "t-kana", 13) + T(40.5, 66, "→", "t-roma", 12) + "</g>" +
        '<g class="t-pop t-d2">' + R(82, 28, 34, 25, "t-card") + T(99, 45, "えき", "t-kana", 13) + T(79.5, 66, "→", "t-roma", 12) + "</g>";
    } else if (id === "sort") {
      g = R(6, 14, 28, 52, "t-slot") + T(20, 46, "あ", "t-kana", 14) +
        R(86, 14, 28, 52, "t-slot") + T(100, 46, "ア", "t-kana", 14) +
        '<g class="t-sort-l">' + T(60, 47, "か", "t-kana t-hot", 20) + "</g>" +
        '<g class="t-sort-r">' + T(60, 47, "カ", "t-kana t-hot", 20) + "</g>";
    } else if (id === "truth") {
      g = '<g class="t-swap-a">' + T(46, 44, "し", "t-kana", 22) + T(80, 42, "shi", "t-roma", 12) + T(60, 72, "○", "t-ok", 16) + "</g>" +
        '<g class="t-swap-b">' + T(46, 44, "ツ", "t-kana", 22) + T(80, 42, "shi", "t-roma", 12) + T(60, 72, "✕", "t-bad", 16) + "</g>";
    } else if (id === "bingo") {
      const k = ["あ", "き", "す", "て", "の", "ひ", "む", "よ", "る"];
      k.forEach(function (c, i) {
        const x = 33 + (i % 3) * 19;
        const y = 10 + Math.floor(i / 3) * 21;
        const hit = i === 0 || i === 4 || i === 8;
        g += R(x, y, 17, 19, "t-card" + (hit ? " t-mark t-d" + (i / 4) : "")) + T(x + 8.5, y + 14, c, "t-kana", 11);
      });
      g += '<line x1="36" y1="13" x2="84" y2="70" class="t-bingo"/>';
    } else if (id === "pop") {
      // Holes; the called kana and a look-alike pop up in turn.
      for (let i = 0; i < 9; i += 1) g += R(34 + (i % 3) * 18, 20 + Math.floor(i / 3) * 19, 16, 17, "t-slot");
      g += T(60, 13, "ka", "t-roma", 10) +
        '<g class="t-pop t-d0">' + R(52, 39, 16, 17, "t-card") + T(60, 52, "か", "t-kana t-hot", 12) + "</g>" +
        '<g class="t-pop t-d1">' + R(70, 58, 16, 17, "t-card") + T(78, 71, "が", "t-kana", 12) + "</g>" +
        '<g class="t-pop t-d2">' + R(34, 20, 16, 17, "t-card") + T(42, 33, "か", "t-kana t-hot", 12) + "</g>";
    } else if (id === "search") {
      // A 4x4 grid; ね, こ light up in turn along a path.
      const k = ["ぬ", "ね", "る", "わ", "め", "れ", "こ", "た", "そ", "の", "に", "あ", "う", "ろ", "て", "か"];
      k.forEach(function (c, i) {
        const x = 30 + (i % 4) * 15;
        const y = 14 + Math.floor(i / 4) * 16;
        const hit = i === 1 ? " t-mark t-d0" : i === 6 ? " t-mark t-d1" : "";
        g += R(x, y, 14, 15, "t-card" + hit) + T(x + 7, y + 11.5, c, "t-kana", 9);
      });
      g += T(60, 9, "neko", "t-roma", 8);
    } else if (id === "flash") {
      // A word flashes, then the meaning lights.
      g = '<g class="t-swap-a">' + T(60, 32, "さかな", "t-kana", 18) + "</g>" +
        '<g class="t-swap-b">' + T(60, 32, "?", "t-roma", 18) + "</g>" +
        R(24, 44, 72, 13, "t-card") + T(60, 54, "fish", "t-roma", 9) +
        R(24, 60, 72, 13, "t-card") + T(60, 70, "sky", "t-roma", 9);
    } else if (id === "math") {
      // 三 + 四 = ?, then 七 lights.
      g = T(60, 30, "三＋四＝", "t-kana", 15) +
        '<g class="t-swap-a">' + T(60, 52, "？", "t-roma", 15) + "</g>" +
        '<g class="t-swap-b">' + T(60, 52, "七", "t-kana t-hot", 16) + "</g>" +
        R(18, 60, 24, 16, "t-card") + T(30, 72, "六", "t-kana", 10) +
        R(48, 60, 24, 16, "t-card t-win") + T(60, 72, "七", "t-kana", 10) +
        R(78, 60, 24, 16, "t-card") + T(90, 72, "八", "t-kana", 10);
    } else if (id === "odd") {
      // Three days and 日本: the odd one lights.
      const w = [["月曜日", 8], ["火曜日", 8], ["日本", 10], ["水曜日", 8]];
      w.forEach(function (o, i) {
        const x = 8 + (i % 2) * 54, y = 12 + Math.floor(i / 2) * 32;
        g += R(x, y, 50, 26, "t-card" + (i === 2 ? " t-mark t-d1" : "")) + T(x + 25, y + 17, o[0], "t-kana", o[1]);
      });
    } else if (id === "sentence") {
      // 山[やま]へ: the gap under its reading fills in.
      g = T(42, 22, "やま", "t-roma", 8) + R(30, 26, 24, 22, "t-slot") +
        '<g class="t-tile-a">' + T(42, 43, "山", "t-kana t-hot", 15) + "</g>" + T(80, 43, "へ いく", "t-kana", 11) +
        T(60, 66, "to the mountains", "t-roma", 7);
    } else if (id === "echo") {
      // A sound goes out; the lantern that says it lights.
      g = '<circle cx="60" cy="17" r="7" class="t-medal"/>' +
        '<g class="t-pop t-d0"><circle cx="60" cy="17" r="12" class="t-ring"/></g><g class="t-pop t-d1"><circle cx="60" cy="17" r="17" class="t-ring"/></g>' +
        '<path d="M4 33Q60 43 116 33" class="t-ring"/>' +
        [["し", 25, 40], ["ち", 60, 42], ["ひ", 95, 40]].map(function (o, i) {
          return '<rect x="' + (o[1] - 6) + '" y="' + (o[2] - 4) + '" width="12" height="4" class="t-rim"/><rect x="' + (o[1] - 13) + '" y="' + o[2] + '" width="26" height="28" rx="9" class="t-card' + (i === 1 ? " t-win" : "") + '"/>' + T(o[1], o[2] + 20, o[0], "t-kana", 16);
        }).join("");
    } else if (id === "listen") {
      // A sound goes out; its picture lights.
      g = '<circle cx="60" cy="17" r="7" class="t-medal"/>' +
        '<g class="t-pop t-d0"><circle cx="60" cy="17" r="12" class="t-ring"/></g><g class="t-pop t-d1"><circle cx="60" cy="17" r="17" class="t-ring"/></g>' +
        [["fish", 22], ["cat", 60], ["star", 98]].map(function (o, i) {
          return R(o[1] - 16, 38, 32, 34, "t-card" + (i === 1 ? " t-win" : "")) + '<g transform="translate(' + o[1] + ' 55) scale(.72)">' + DEMO_PICS[o[0]] + "</g>";
        }).join("");
    } else if (id === "brush") {
      // く (or 人) is drawn on a paper lantern, a dot at the brush.
      const kj = opts.set === "kanji" && !src;
      g = kj ? '<rect x="50" y="7" width="20" height="5" class="t-rim"/><rect x="30" y="11" width="60" height="58" rx="14" class="t-card"/><rect x="50" y="68" width="20" height="5" class="t-rim"/>' +
        '<path d="M61 20Q58 42 40 58M59 36Q66 50 81 59" class="t-ghost"/><path d="M61 20Q58 42 40 58M59 36Q66 50 81 59" class="t-ink"/><circle cx="61" cy="20" r="4.5" class="t-dot"/>' :
        '<rect x="50" y="7" width="20" height="5" class="t-rim"/><rect x="30" y="11" width="60" height="58" rx="14" class="t-card"/><rect x="50" y="68" width="20" height="5" class="t-rim"/>' +
        '<path d="M74 21L48 40L75 60" class="t-ghost"/><path d="M74 21L48 40L75 60" class="t-ink"/><circle cx="74" cy="21" r="4.5" class="t-dot"/>';
    } else if (id === "stones") {
      // A hop from stone to stone, spelling ねこ.
      const stone = function (x, y, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + w + '" ry="' + w * 0.3 + '" class="t-stone"/>'; };
      g = '<path d="M2 34q10 -4 20 0t20 0 20 0 20 0 20 0 20 0M2 54q10 -4 20 0t20 0 20 0 20 0 20 0 20 0" class="t-wave"/>' +
        stone(26, 36, 13) + stone(60, 33, 13) + stone(94, 36, 13) + stone(60, 67, 18) +
        [["ぬ", 26, 11], ["ね", 60, 8], ["わ", 94, 11]].map(function (o, i) { return R(o[1] - 11, o[2], 22, 22, "t-card" + (i === 1 ? " t-win" : "")) + T(o[1], o[2] + 16, o[0], "t-kana", 14); }).join("") +
        '<g class="t-hop"><circle cx="60" cy="50" r="5" class="t-medal"/><path d="M53 65q7 -14 14 0z" class="t-medal"/></g>';
    } else if (id === "gap") {
      // ね_ (cat): the missing こ slides into its place.
      g = T(60, 14, "cat", "t-roma", 10) +
        T(46, 43, "ね", "t-kana", 20) + R(62, 24, 24, 24, "t-slot") +
        R(20, 52, 24, 24, "t-card") + T(32, 69, "ろ", "t-kana", 15) +
        '<g class="t-tile-a">' + R(62, 52, 24, 24, "t-card") + T(74, 69, "こ", "t-kana", 15) + "</g>";
    } else {
      g = '<g class="t-spin">' + R(16, 22, 26, 34, "t-card") + T(29, 45, "あ", "t-kana", 15) +
        R(47, 22, 26, 34, "t-card") + T(60, 45, "ka", "t-roma", 11) +
        R(78, 22, 26, 34, "t-card") + T(91, 45, "ネ", "t-kana", 15) + "</g>" +
        '<circle cx="60" cy="68" r="7" class="t-medal"/>';
    }
    return '<svg viewBox="0 0 120 80" class="hell-kg-svg hell-kg-svg-' + id + '" focusable="false">' + g + "</svg>";
  }
  // --- Picture demos ----------------------------------------------------------------
  // How a game is played, shown instead of told: its own pieces on a small night scene, one right
  // answer, then one miss, over and over. Still (reduced motion): one picture with both marked.
  // A demo is { svg, at, right, miss, still }; a step is [ms to wait, what, piece, ...]:
  // hand (go to a piece), tap, ok / no (the mark), show (the right one lights), on (a class),
  // go (move by x, y), txt (new text), fill (0 to 1), hide, see.
  // What presses a card: a finger, or a mouse's arrow. The tip is at 9, 2 (finger) or 3, 2 (arrow) of 24.
  const FINGER = "M9 1.5a2 2 0 0 1 2 2V10l6.6 1.5a2.4 2.4 0 0 1 1.9 2.7l-.9 5.4A3.4 3.4 0 0 1 15.2 22.5H10a3.6 3.6 0 0 1-2.9-1.5L2.7 15a1.7 1.7 0 0 1 2.6-2.100L7 14.5v-11a2 2 0 0 1 2-2z";
  const ARROW = "M3 2v16l4.6-3.6 3 6.6 3.4-1.5-2.9-6.4 5.9-.5z";
  const DEMO_WORDS = {
    cat: ["cat", "猫", "고양이"], fish: ["fish", "魚", "물고기"], sky: ["sky", "空", "하늘"],
    teacher: ["teacher", "先生", "선생님"], doctor: ["doctor", "医者", "의사"], hill: ["to the mountain", "山へ行く", "산으로 간다"],
    thanks: ["ありがとう", "ありがとう", "고마워요"], fine: ["だいじょうぶ", "だいじょうぶ", "괜찮아요"], no: ["いいえ", "いいえ", "아니요"],
    hi: ["やあ", "やあ", "안녕"], please: ["お入りください", "お入りください", "들어오세요"], how: ["お元気ですか？", "お元気ですか？", "어떻게 지내요?"]
  };
  // Small pictures for Listen & Look's card and demo (they show before the word drawings are in), around 0, 0.
  const DEMO_PICS = {
    cat: '<path d="M-15 -3L-14 -19L-4 -12H4L14 -19L15 -3Z" fill="#e98236"/><circle cy="1" r="15" fill="#e98236"/><ellipse cy="7" rx="7" ry="5" fill="#fff6e2"/><circle cx="-6" cy="-1" r="2.2" fill="#1a1208"/><circle cx="6" cy="-1" r="2.2" fill="#1a1208"/><path d="M0 5v2m-3 2q3 2 6 0M-10 6l-8 -1M-10 9l-7 2M10 6l8 -1M10 9l7 2" fill="none" stroke="#1a1208" stroke-width="1.3" stroke-linecap="round"/>',
    fish: '<path d="M7 0L19 -10V10Z" fill="#e8a923"/><ellipse cx="-3" rx="15" ry="10" fill="#3d80c4"/><path d="M-6 -9Q0 -17 6 -8Z" fill="#e8a923"/><circle cx="-11" cy="-2" r="3" fill="#fff"/><circle cx="-11.5" cy="-2" r="1.5" fill="#1a1208"/><path d="M-3 -5q4 5 0 10M3 -4q3 4 0 8" fill="none" stroke="#8cc3e6" stroke-width="1.5"/>',
    star: '<path d="M0 -17L5 -6L17 -5L8 3L11 15L0 9L-11 15L-8 3L-17 -5L-5 -6Z" fill="#f7cf4f" stroke="#e8a923" stroke-width="2" stroke-linejoin="round"/>'
  };
  // What each demo is about, for kana, kanji words and English phrases. The node check reads this too.
  const DEMOS = {
    rain: { kana: ["か", "ka", "さ"], kanji: ["山", "yama", "川"], en: ["Hi.", "hi", "Yes."], words: ["@cat", "cat", "@fish"] },
    twins: { kana: ["nu", "ぬ", "め"], kanji: ["ひと", "人", "入"], en: ["$no", "No.", "Go."] },
    pairs: { kana: ["か", "ka", "ね", "sa"], kata: ["か", "カ", "ね", "サ"], kanji: ["山", "やま", "川", "ひ"], en: ["Hi.", "$hi", "Yes.", "$no"], words: ["cat", "@cat", "fish", "@star"] },
    tiles: { kana: ["$cat", ["ね", "こ"]], kanji: ["山", ["や", "ま"]], en: ["$please", ["Come", "in."]] },
    chain: { kana: ["ね", "こ", "こえ", "えき"], en: ["ca", "t", "tea", "sun"] },
    sort: { kana: ["あ", "ア", "か", "カ"], en: ["?", ".", "Who?", "Hi."] },
    truth: { kana: ["し", "shi", "ツ"], kanji: ["山", "やま", "川"], en: ["Hi.", "$hi", "No."] },
    bingo: { kana: ["あきすてのひむよる", "no", "me"], kanji: ["一二三四五六七八九", "ご", "に"], en: [["Hi.", "No.", "Go.", "Up.", "Yes.", "Sit.", "Run.", "Me.", "So."], "はい", "いいえ"] },
    pop: { kana: ["ka", "か", "が"], kanji: ["やま", "山", "出"], en: ["$hi", "Hi.", "He."] },
    gap: { kana: ["$cat", "ね", "こ", "ろ"], kanji: ["かいしゃ", "会", "社", "私"], en: ["$how", "How are", "you", "tea"], words: ["@cat", "ca", "t", "p"] },
    search: { kana: ["neko", "ぬねるわめれこたそのにあうろてか", 1, 6, 2] },
    flash: { kana: ["さかな", "$fish", "$sky"], kanji: ["先生", "$teacher", "$doctor"], en: ["Thanks.", "$thanks", "$fine"] },
    math: { kanji: ["三 ＋ 四 ＝", "七", "六", "八"] },
    odd: { kanji: ["月曜日", "火曜日", "日本", "水曜日"] },
    sentence: { kanji: ["やま", "山", "川", "へ 行く", "$hill"] },
    echo: { kana: ["chi", "ち", "し", "ひ"], kanji: ["yama", "山", "川", "出"] },
    brush: { kana: ["ku", "く"], kanji: ["ひと", "人"] },
    stones: { kana: ["$cat", "ね", "こ", "ぬ", "わ"], kanji: ["猫", "ね", "こ", "ぬ", "わ"] },
    listen: { kana: ["neko", "cat", "fish", "star"], en: ["cat", "cat", "fish", "star"] },
    party: { kana: ["か", "ぬ", "○"], kanji: ["山", "人", "○"], en: ["Hi.", "No.", "○"] }
  };
  function demoData(id, kanji) {
    const d = DEMOS[id] || DEMOS.rain;
    return (wordKind(id) && d.words) || (src && d.en) || (kanji && d.kanji) || (id === "pairs" && opts.mode === "kata" && d.kata) || d.kana || d.kanji;
  }
  function demoFor(id, kanji) {
    const c = demoData(id, kanji);
    const say = function (s) {
      const w = String(s).charAt(0) === "$" ? DEMO_WORDS[s.slice(1)] : null;
      return w ? w[{ jp: 1, kr: 2 }[hostLang()] || 0] : s;
    };
    const at = {};
    const nums = !touch();
    const wide = function (s) { return Array.from(s).reduce(function (n, x) { return n + (x.charCodeAt(0) > 0x2e7f ? 1 : 0.63); }, 0); };
    // A text no wider than w.
    const text = function (x, y, s, size, cls, w) {
      if (String(s).charAt(0) === "@") return '<g transform="translate(' + x + " " + y + ") scale(" + r1(Math.min(1.1, size / 20)) + ')">' + DEMO_PICS[s.slice(1)] + "</g>";
      const z = w ? Math.min(size, w / Math.max(0.6, wide(s))) : size;
      return '<text x="' + x + '" y="' + r1(y + z * 0.36) + '" font-size="' + r1(z) + '" class="' + (cls || "") + '">' + s + "</text>";
    };
    const box = function (w, h, cls, r) { return '<rect x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '" rx="' + (r || 6) + '" class="' + cls + '"/>'; };
    // One moving piece, drawn around its own middle.
    const piece = function (name, x, y, inner, cls) {
      at[name] = [x, y];
      return '<g transform="translate(' + x + " " + y + ')"><g class="d-p ' + (cls || "") + '" data-d="' + name + '">' + inner + "</g></g>";
    };
    const key = function (w, h, n) { return nums && n ? '<g class="d-key" transform="translate(' + (-w / 2 + 3) + " " + (-h / 2 + 3) + ')"><circle r="7"/>' + text(0, 0, String(n), 9.5) + "</g>" : ""; };
    const tile = function (name, x, y, w, h, s, n, cls) {
      return piece(name, x, y, box(w, h, "d-card") + '<g class="d-face">' + text(0, 0, s, Math.min(h * 0.62, 26), "d-ink", w - 8) + "</g>" + key(w, h, n), cls);
    };
    const lantern = function (name, x, y, s, n, cls) {
      return piece(name, x, y, '<rect x="-8" y="-25" width="16" height="5" class="t-rim"/><rect x="-8" y="20" width="16" height="5" class="t-rim"/>' +
        box(42, 42, "d-card d-lamp", 13) + '<clipPath id="kg-d-' + name + '"><rect class="d-fill-cut" x="-18" y="-18" width="36" height="36"/></clipPath>' +
        '<g class="d-fill" clip-path="url(#kg-d-' + name + ')"><rect x="-18" y="-15" width="36" height="30" rx="3"/></g>' +
        text(0, 0, s, 24, "d-ink", 36) + key(42, 42, n), cls);
    };
    const ask = function (s, y, size) { return piece("ask", 120, y || 20, box(Math.max(40, wide(s) * (size || 20) + 18), (size || 20) + 11, "d-ask", 9) + text(0, 0, s, size || 20, "d-bright", 210)); };
    const slot = function (name, x, y, w, h, s) { return piece(name, x, y, box(w, h, "t-slot") + text(0, 0, s || "", Math.min(24, h * 0.6), "d-bright", w - 6)); };
    const picks = function (list, y, h, draw) {
      const w = Math.min(70, 210 / list.length - 10);
      return list.map(function (s, i) { return (draw || tile)("c" + i, 120 + (i - (list.length - 1) / 2) * (w + 12), y, w, h, s, i + 1); }).join("");
    };
    // The plain question: tap the right one; then the same question with a wrong one.
    const pick = function (svg, yes, no, extra) {
      extra = extra || {};
      return { svg: svg, right: (extra.pre || []).concat([[700, "hand", yes], [650, "tap", yes], [160, "ok", yes]], extra.done || []),
        miss: (extra.pre || []).concat([[700, "hand", no], [650, "tap", no], [160, "no", no], [350, "show", yes]]),
        still: (extra.stillPre || []).concat([["ok", yes], ["no", no], ["hand", yes]], extra.done ? extra.done.map(function (s) { return s.slice(1); }) : []) };
    };
    let d;
    if (id === "twins") {
      d = pick(ask(say(c[0]), 26, 22) + picks([c[2], c[1]], 86, 58), "c1", "c0");
    } else if (id === "gap") {
      const lead = wide(c[1]) * 26, w = Math.max(32, wide(c[2]) * 24 + 10), x0 = 120 - (lead + w + 8) / 2;
      d = pick(piece("mean", 120, 13, text(0, 0, say(c[0]), 14, "d-soft", 220)) + piece("lead", x0 + lead / 2, 46, text(0, 0, c[1], 26, "d-bright")) +
        slot("gap", x0 + lead + 8 + w / 2, 46, w, 34) + picks([c[3], c[2]], 100, 44), "c1", "c0", { done: [[250, "txt", "gap", c[2]]] });
    } else if (id === "flash") {
      d = pick(ask(c[0], 28, 24) + picks([say(c[2]), say(c[1])], 92, 40), "c1", "c0", { pre: [[1100, "txt", "ask", "?"]] });
    } else if (id === "math") {
      d = pick(piece("sum", 100, 34, text(0, 0, c[0], 25, "d-bright")) + slot("gap", 190, 34, 34, 34, "?") + picks([c[2], c[1], c[3]], 94, 48), "c1", "c2", { done: [[250, "txt", "gap", c[1]]] });
    } else if (id === "odd") {
      d = pick(c.map(function (s, i) { return tile("c" + i, 68 + (i % 2) * 104, 38 + Math.floor(i / 2) * 58, 92, 46, s, i + 1); }).join(""), "c2", "c1");
    } else if (id === "sentence") {
      d = pick(piece("ruby", 76, 13, text(0, 0, c[0], 12, "d-soft")) + slot("gap", 76, 40, 36, 34) + piece("rest", 146, 40, text(0, 0, c[3], 22, "d-bright")) +
        piece("mean", 120, 69, text(0, 0, say(c[4]), 11, "d-soft", 220)) + picks([c[2], c[1]], 104, 40), "c1", "c0", { done: [[250, "txt", "gap", c[1]]] });
    } else if (id === "echo" || id === "listen") {
      const lamps = function (n, x, y, w, h, s, i) { return lantern(n, x, y, s, i); };
      const cards = function (n, x, y, w, h, s, i) { return piece(n, x, y, box(60, 60, "d-card", 9) + '<g transform="scale(1.2)">' + DEMO_PICS[s] + "</g>" + key(60, 60, i)); };
      d = pick(piece("ear", 120, 24, '<circle r="15" class="d-hear"/><path d="M-7 -3h4l5 -5v16l-5 -5h-4z" class="d-horn"/><path d="M5 -4q4 4 0 8" class="d-wave"/>') +
        piece("w1", 120, 24, '<circle r="21" class="t-ring"/>', "d-sound") + piece("w2", 120, 24, '<circle r="28" class="t-ring"/>', "d-sound is-late") +
        piece("said", 172, 24, text(0, 0, "♪ " + c[0], 15, "d-soft")) + picks([c[2], c[1], c[3]], 94, 0, id === "listen" ? cards : lamps), "c1", "c0");
    } else if (id === "truth") {
      const face = function (s) { return [0, "txt", "word", s]; };
      const svg = piece("word", 84, 42, box(62, 56, "d-card") + text(0, 0, c[0], 34, "d-ink", 52)) + piece("say", 162, 42, text(0, 0, say(c[1]), 24, "d-bright", 80)) +
        piece("c0", 84, 104, box(66, 38, "d-btn is-yes", 10) + '<circle r="11" class="d-ring"/>') + piece("c1", 156, 104, box(66, 38, "d-btn is-no", 10) + '<path d="M-9 -9L9 9M9 -9L-9 9" class="d-ring"/>');
      d = { svg: svg, right: [[800, "hand", "c0"], [650, "tap", "c0"], [160, "ok", "c0"]],
        miss: [face(c[2]), [800, "hand", "c0"], [650, "tap", "c0"], [160, "no", "c0"], [350, "show", "c1"]], still: [["ok", "c0"], ["hand", "c0"]] };
    } else if (id === "sort") {
      const side = function (n, x, s) { return piece(n, x, 66, box(58, 104, "t-slot", 10) + text(0, -32, s, 26, "d-bright")); };
      d = { svg: side("l", 40, c[0]) + side("r", 200, c[1]) + tile("card", 120, 66, 56, 56, c[2]),
        right: [[800, "hand", "card"], [500, "tap", "card"], [100, "go", "card", -80, 14], [0, "hand", "l"], [500, "ok", "l"]],
        miss: [[0, "txt", "card", c[3]], [800, "hand", "card"], [500, "tap", "card"], [100, "go", "card", -80, 14], [0, "hand", "l"], [500, "no", "l"], [350, "show", "r"]],
        still: [["go", "card", -80, 14], ["ok", "l"], ["hand", "l"]] };
    } else if (id === "bingo") {
      const cells = Array.from(c[0]);
      const svg = piece("ask", 52, 66, box(68, 40, "d-ask", 9) + text(0, 0, c[1], 22, "d-bright", 60)) +
        cells.map(function (s, i) { return tile("b" + i, 124 + (i % 3) * 40, 26 + Math.floor(i / 3) * 40, 37, 37, s); }).join("") + piece("line", 164, 66, '<path d="M-56 -56L56 56" class="d-line"/>', "is-off");
      const pre = [[0, "on", "b0", "is-mark"], [0, "on", "b8", "is-mark"]];
      d = { svg: svg, right: pre.concat([[800, "hand", "b4"], [650, "tap", "b4"], [120, "on", "b4", "is-mark"], [200, "ok", "b4"], [250, "see", "line"]]),
        miss: pre.concat([[800, "hand", "b5"], [650, "tap", "b5"], [160, "no", "b5"], [350, "show", "b4"]]),
        still: [["on", "b0", "is-mark"], ["on", "b8", "is-mark"], ["ok", "b4"], ["see", "line"], ["no", "b5"], ["hand", "b4"]] };
    } else if (id === "pop") {
      let svg = piece("ask", 52, 66, box(68, 40, "d-ask", 9) + text(0, 0, say(c[0]), 22, "d-bright", 60));
      for (let i = 0; i < 9; i += 1) svg += slot("h" + i, 124 + (i % 3) * 40, 26 + Math.floor(i / 3) * 40, 36, 36);
      svg += tile("yes", 164, 66, 34, 34, c[1], 0, "is-off") + tile("no", 204, 26, 34, 34, c[2], 0, "is-off");
      d = { svg: svg, right: [[500, "see", "yes"], [350, "hand", "yes"], [550, "tap", "yes"], [130, "ok", "yes"]],
        miss: [[500, "see", "no"], [350, "hand", "no"], [550, "tap", "no"], [130, "no", "no"], [350, "see", "yes"], [0, "show", "yes"]],
        still: [["see", "yes"], ["see", "no"], ["ok", "yes"], ["no", "no"], ["hand", "yes"]] };
    } else if (id === "search") {
      const svg = piece("ask", 52, 66, box(68, 36, "d-ask", 9) + text(0, 0, c[0], 19, "d-bright", 60)) +
        Array.from(c[1]).map(function (s, i) { return tile("b" + i, 122 + (i % 4) * 29, 22 + Math.floor(i / 4) * 29.5, 27, 27, s); }).join("");
      const a = "b" + c[2], b = "b" + c[3], x = "b" + c[4];
      d = { svg: svg, right: [[700, "hand", a], [550, "tap", a], [100, "on", a, "is-mark"], [350, "hand", b], [550, "tap", b], [100, "on", b, "is-mark"], [100, "ok", b]],
        miss: [[700, "hand", a], [550, "tap", a], [100, "on", a, "is-mark"], [350, "hand", x], [550, "tap", x], [130, "no", x], [350, "show", b]],
        still: [["on", a, "is-mark"], ["on", b, "is-mark"], ["ok", b], ["no", x], ["hand", b]] };
    } else if (id === "pairs") {
      // Six cards face down; two of a pair, then two that are not.
      const faces = [c[0], c[2], "", "", c[1], c[3]];
      const svg = faces.map(function (s, i) { return piece("c" + i, 56 + (i % 3) * 64, 36 + Math.floor(i / 3) * 60, box(52, 50, "d-card") + '<g class="d-face">' + text(0, 0, say(s) || "?", 24, "d-ink", 44) + "</g>" + box(52, 50, "d-back") + text(0, 0, "?", 24, "d-back-q"), "is-down"); }).join("");
      const flip = function (n) { return [[600, "hand", n], [500, "tap", n], [100, "on", n, "is-up"]]; };
      d = { svg: svg, right: flip("c0").concat(flip("c4"), [[350, "ok", "c4"], [0, "show", "c0"]]), miss: flip("c1").concat(flip("c5"), [[350, "no", "c5"], [0, "on", "c1", "is-bad"]]),
        still: [["on", "c0", "is-up"], ["on", "c4", "is-up"], ["ok", "c4"], ["show", "c0"], ["hand", "c4"]] };
    } else if (id === "tiles") {
      const w = src ? 58 : 44, x = [120 - w / 2 - 5, 120 + w / 2 + 5];
      const svg = ask(say(c[0]), 18, 17) + slot("s0", x[0], 60, w, 36) + slot("s1", x[1], 60, w, 36) + tile("t1", x[0], 106, w, 38, c[1][1]) + tile("t0", x[1], 106, w, 38, c[1][0]);
      const up = function (n, dx) { return [[600, "hand", n], [520, "tap", n], [120, "go", n, dx, -46]]; };
      d = { svg: svg, right: up("t0", x[0] - x[1]).concat(up("t1", x[1] - x[0]), [[450, "ok", "t1"], [0, "show", "t0"]]),
        miss: [[700, "hand", "t1"], [600, "tap", "t1"], [130, "no", "t1"], [350, "show", "t0"]],
        still: [["go", "t0", x[0] - x[1], -46], ["go", "t1", x[1] - x[0], -46], ["show", "t0"], ["ok", "t1"], ["hand", "t1"]] };
    } else if (id === "chain") {
      const w = wide(c[0]) * 28, v = wide(c[1]) * 28, x0 = 120 - (w + v) / 2;
      d = pick(piece("word", 120, 32, box(w + v + 26, 46, "d-card")) + piece("lead", x0 + w / 2, 32, text(0, 0, c[0], 28, "d-ink")) +
        piece("tail", x0 + w + v / 2, 32, box(v + 5, 36, "d-hot", 5) + text(0, 0, c[1], 28, "d-ink")) + picks([c[3], c[2]], 98, 44), "c1", "c0");
    } else if (id === "stones") {
      const stone = function (n, x, y, s, i) { return piece(n, x, y, '<ellipse cy="21" rx="24" ry="7" class="t-stone"/>' + box(32, 32, "d-card") + text(0, 0, s, 22, "d-ink") + key(32, 32, i)); };
      const svg = piece("ask", 52, 15, text(0, 0, say(c[0]), 16, "d-bright", 92)) + slot("s0", 140, 15, 24, 24) + slot("s1", 168, 15, 24, 24) +
        '<path d="M0 74q15 -5 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0M0 104q15 -5 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0" class="t-wave"/>' +
        '<ellipse cx="120" cy="124" rx="28" ry="7" class="t-stone"/>' + stone("c0", 56, 54, c[3], 1) + stone("c1", 120, 54, c[1], 2) + stone("c2", 184, 54, c[4], 3) +
        piece("me", 120, 108, '<circle cy="-8" r="7" class="t-medal"/><path d="M-9 13q9 -19 18 0z" class="t-medal"/>');
      d = { svg: svg, right: [[700, "hand", "c1"], [600, "tap", "c1"], [130, "go", "me", 0, -46], [420, "ok", "c1"], [100, "txt", "s0", c[1]]],
        miss: [[700, "hand", "c2"], [600, "tap", "c2"], [130, "no", "c2"], [500, "on", "c2", "is-sunk"], [100, "show", "c1"]],
        still: [["ok", "c1"], ["txt", "s0", c[1]], ["no", "c2"], ["hand", "c1"]] };
    } else if (id === "brush" && kanji) {
      // 人: its first stroke is there, the hand writes the second.
      const one = '<path d="M2 -38Q-2 6 -34 36" class="', two = '<path d="M-1 -10Q8 20 36 36" class="';
      const svg = piece("ask", 38, 24, text(0, 0, c[0], 18, "d-bright")) + piece("paper", 124, 66, '<rect x="-14" y="-62" width="28" height="7" class="t-rim"/><rect x="-14" y="55" width="28" height="7" class="t-rim"/>' + box(108, 110, "d-card d-lamp", 22) + one + 'd-inked"/>' + two + 't-ghost d-stroke"/>' + two + 'd-draw"/><path d="M36 36L16 24" class="d-draw is-bad"/>') +
        piece("start", 123, 56, '<circle r="8" class="t-dot"/>' + text(0, 0, "2", 10, "d-white")) + piece("end", 160, 102, "") + piece("mid", 136, 86, "");
      d = { svg: svg, right: [[700, "hand", "start"], [600, "on", "paper", "is-drawn"], [0, "on", "hand", "is-slow"], [40, "hand", "mid"], [560, "hand", "end"], [650, "ok", "paper"]],
        miss: [[700, "hand", "end"], [600, "on", "paper", "is-slip"], [0, "on", "hand", "is-slow"], [40, "go", "hand", 140, 90], [500, "no", "paper"], [300, "show", "start"]],
        still: [["on", "paper", "is-drawn"], ["ok", "paper"], ["hand", "end"]] };
    } else if (id === "brush") {
      const line = '<path d="M20 -34L-20 0L22 36" class="';
      const svg = piece("ask", 40, 24, text(0, 0, c[0], 22, "d-bright")) + piece("paper", 120, 66, '<rect x="-14" y="-62" width="28" height="7" class="t-rim"/><rect x="-14" y="55" width="28" height="7" class="t-rim"/>' + box(108, 110, "d-card d-lamp", 22) + line + 't-ghost d-stroke"/>' + line + 'd-draw"/>' + '<path d="M22 36L4 21" class="d-draw is-bad"/>') +
        piece("start", 140, 32, '<circle r="8" class="t-dot"/>' + text(0, 0, "1", 10, "d-white")) + piece("end", 142, 102, "") + piece("mid", 100, 66, "");
      d = { svg: svg, right: [[700, "hand", "start"], [600, "on", "paper", "is-drawn"], [0, "on", "hand", "is-slow"], [40, "hand", "mid"], [560, "hand", "end"], [650, "ok", "paper"]],
        miss: [[700, "hand", "end"], [600, "on", "paper", "is-slip"], [0, "on", "hand", "is-slow"], [40, "go", "hand", 124, 87], [500, "no", "paper"], [300, "show", "start"]],
        still: [["on", "paper", "is-drawn"], ["ok", "paper"], ["hand", "end"]] };
    } else if (id === "party") {
      const svg = [0, 1, 2].map(function (i) { return lantern("c" + i, 56 + i * 64, 48, c[i]) + piece("n" + i, 56 + i * 64, 90, text(0, 0, "+" + [40, 35, 50][i], 17, "d-bright"), "is-off"); }).join("") +
        piece("cup", 120, 112, '<path d="M-10 -14h20v8q0 9 -10 10q-10 -1 -10 -10z M-3 4h6v5h5v4h-16v-4h5z" class="t-medal"/>', "is-off");
      const go = [];
      const all = [];
      [0, 1, 2].forEach(function (i) { go.push([i ? 500 : 600, "show", "c" + i], [250, "see", "n" + i]); all.push(["show", "c" + i], ["see", "n" + i]); });
      d = { svg: svg, right: go.concat([[500, "see", "cup"]]), miss: null, still: all.concat([["see", "cup"]]), hand: false };
    } else {
      // Rain: the letters fill the falling one; the next one is not typed in time.
      const all = c[1].split("");
      const svg = '<path d="M0 116q15 -5 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0" class="d-water"/>' + lantern("a", 78, 26, c[0]) + lantern("b", 168, 26, c[2], 0, "is-off") +
        piece("keys", 78, 104, box(96, 26, "d-ask", 8) + text(0, 0, "", 18, "d-bright", 88)) + piece("splash", 168, 112, '<path d="M-16 0q-6 -14 -12 -16M0 -4v-18M16 0q6 -14 12 -16" class="d-splash"/>', "is-off");
      const right = [[0, "on", "a", "is-falling"], [300, "go", "a", 0, 30]];
      all.forEach(function (x, i) { right.push([i ? 330 : 700, "txt", "keys", c[1].slice(0, i + 1)], [0, "fill", "a", (i + 1) / all.length]); });
      d = { svg: svg, right: right.concat([[250, "ok", "a"]]), hand: false,
        miss: [[0, "hide", "a"], [0, "see", "b"], [0, "on", "b", "is-falling"], [300, "go", "b", 0, 72], [1500, "see", "splash"], [0, "no", "b"]],
        still: [["go", "a", 0, 14], ["txt", "keys", c[1]], ["fill", "a", 1], ["ok", "a"], ["see", "b"], ["go", "b", 0, 62], ["see", "splash"], ["no", "b"]] };
    }
    at.hand = [212, 118];
    d.svg = '<svg viewBox="0 0 240 132" focusable="false" aria-hidden="true">' + d.svg +
      (d.hand === false ? "" : '<g transform="translate(212 118)"><g class="d-p d-hand" data-d="hand"><path transform="' + (touch() ? "translate(-10 -3) scale(1.15)" : "translate(-3 -2)") + '" d="' + (touch() ? FINGER : ARROW) + '"/></g></g>') + "</svg>";
    d.at = at;
    return d;
  }
  function demoStep(box, d, s) {
    const n = box.querySelector('[data-d="' + s[1] + '"]');
    const move = function (e, x, y) { e.style.transform = "translate(" + r1(x) + "px," + r1(y) + "px)"; };
    if (!n) return;
    if (s[0] === "hand" || s[0] === "tap") {
      const h = box.querySelector(".d-hand");
      if (!h) return;
      if (s[0] === "hand") move(h, d.at[s[1]][0] - 212 + 9, d.at[s[1]][1] - 118 + 9);
      else {
        h.classList.remove("is-tap");
        void h.getBoundingClientRect();
        h.classList.add("is-tap");
      }
    } else if (s[0] === "go") move(n, s[2], s[3]);
    else if (s[0] === "on") n.classList.add(s[2]);
    else if (s[0] === "see") n.classList.remove("is-off");
    else if (s[0] === "hide") n.classList.add("is-off");
    else if (s[0] === "show") n.classList.add("is-good");
    else if (s[0] === "fill") n.querySelector(".d-fill-cut").style.transform = "scaleX(" + s[2] + ")";
    else if (s[0] === "txt") {
      const x = [].slice.call(n.querySelectorAll("text")).pop();
      if (x) x.textContent = s[2];
    } else {
      n.classList.add(s[0] === "ok" ? "is-good" : "is-bad");
      const b = n.getBBox();
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "d-mark is-" + s[0]);
      g.setAttribute("transform", "translate(" + r1(Math.min(b.x + b.width - 3, 40)) + " " + r1(b.y + 5) + ")");
      g.innerHTML = '<g><circle r="10"/><path d="' + (s[0] === "ok" ? "M-4.5 0.5L-1.2 4L5 -3.6" : "M-3.7 -3.7L3.7 3.7M3.7 -3.7L-3.7 3.7") + '"/></g>';
      n.appendChild(g);
    }
  }
  function stillMotion() { return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  // The demo's box. still: one picture (a party's card between rounds, reduced motion).
  function demoBox(id, kanji, still) {
    const box = el("div", "hell-kg-demo is-" + id);
    const d = demoFor(id, kanji);
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = d.svg;
    if (still || stillMotion()) {
      box.classList.add("is-still");
      // Marks need the picture's own sizes: once it is on the page.
      requestAnimationFrame(function () { d.still.forEach(function (s) { demoStep(box, d, s); }); });
      return box;
    }
    let miss = false;
    const run = function () {
      if (!box.isConnected) return;
      box.innerHTML = d.svg;
      const steps = miss ? d.miss : d.right;
      let i = 0;
      const next = function () {
        if (!box.isConnected) return;
        if (i >= steps.length) {
          miss = !miss && !!d.miss;
          setTimeout(run, 1500);
          return;
        }
        setTimeout(function () {
          if (!box.isConnected) return;
          demoStep(box, d, steps[i].slice(1));
          i += 1;
          next();
        }, steps[i][0]);
      };
      next();
    };
    requestAnimationFrame(run);
    return box;
  }
  // The one line under the picture.
  function demoLine(id) { return t(id === "brush" && brushKanji() ? "kgLine_brushKanji" : "kgLine_" + (DEMOS[id] ? id : "rain")); }

  function checkbox(cls, text, on, disabled, onChange) {
    const lab = el("label", "hell-kg-all " + cls);
    const cb = el("input");
    cb.type = "checkbox";
    cb.checked = on;
    cb.disabled = disabled;
    cb.addEventListener("change", function () {
      onChange(cb.checked);
      render();
      const again = find("." + cls + " input");
      if (again) again.focus();
    });
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode(" " + text));
    if (disabled) lab.classList.add("is-off");
    return lab;
  }
  // The score line; in a party it also shows the running total.
  function scoreText(n) {
    return party ? t("kgScore", { n: n }) + " · " + t("kgPartyTotal", { n: party.total + n }) : t("kgScore", { n: n });
  }
  function gameName(id) {
    // Under the Kanji filter: Kanji Rain, Kanji Bingo, Kanji Pop.
    if (opts.set === "kanji" && !src && ["rain", "bingo", "pop"].indexOf(id) >= 0) return t({ rain: "kgRainNameKanji", bingo: "kgBingoNameKanji", pop: "kgPopNameKanji" }[id]);
    if (id === "rain" && wordKind(id)) return t("pgRainWordsName");
    return t({ twins: "kgTwinsName", pairs: "kgPairsName", tiles: "kgTilesName", chain: "kgChainName", sort: "kgSortName", truth: "kgTruthName", bingo: "kgBingoName", pop: "kgPopName", gap: "kgGapName", search: "kgSearchName", flash: "kgFlashName", math: "kgMathName", odd: "kgOddName", sentence: "kgSentName", echo: "kgEchoName", brush: "kgBrushName", stones: "kgStonesName", listen: "kgListenName", party: "kgPartyName" }[id] || "kgRainName");
  }

  function renderMenu() {
    if (!opts.script) opts.script = defaultScript();
    const mp = MP();
    if (mp && mp.state() !== "off") {
      root.appendChild(roomBar());
      // In a room only the host picks and starts; the others wait for the start.
      if (!mp.isHost()) {
        renderWaiting();
        return;
      }
    }
    // Play with friends (Host / Join) heads the Party column: on top on a phone, top left from 640 px
    // (school, games hall and title card alike).
    const friends = MP() && MP().state() === "off" ? friendsBox() : null;
    // A round stopped alone ends without a score screen: its score stays on the menu until the next.
    if (stoppedNote && !inRoom()) {
      const sn = el("p", "hell-kg-stopped", t(stoppedNote.id === "party" ? "kgStoppedParty" : "kgStopped", { name: gameName(stoppedNote.id), n: stoppedNote.score }));
      sn.setAttribute("role", "status");
      root.appendChild(sn);
    }
    // Play as goes in the Party column (under the Party box), where the window has room for it.
    const as = playAsRow(false);
    // The mini-game music, picked right here (language-hell.js makes the button; Settings has it too).
    if (host && host.musicButton) {
      const row = el("div", "hell-kg-music");
      row.appendChild(host.musicButton());
      root.appendChild(row);
    }
    const box = el("div", "hell-kg-menu");
    // Kana or Kanji: the filter shows only the games that play that kind (a source has no kanji).
    if (src) opts.set = "kana";
    else box.appendChild(setFilter());
    const kanji = opts.set === "kanji";
    syncSet();
    // The hall's school words need their drawings: asked for as it opens.
    if (src && src.school) wordPics();
    // In a room: only the games the room server can start.
    const list = inRoom() ? offered(kanji).filter(function (id) { return ROOM_GAMES.indexOf(id) >= 0; }) : offered(kanji);
    if (list.indexOf(opts.game) < 0 && opts.game !== "party") opts.game = list[0];
    // The others see the host's pick and its kind (the Kana / Kanji filter can change both).
    if (inRoom() && MP().isHost()) {
      const r = MP().room();
      if (r.game !== opts.game || (r.set && r.set !== opts.set)) MP().pick(opts.game, opts.set);
    }
    box.appendChild(gameCards(list, function (v) {
      opts.game = v;
      if (inRoom()) MP().pick(v, opts.set);
    }, as, friends));
    root.appendChild(box);
    if (!sheet) return;
    const dlg = gameSheet(opts.game);
    sheetOptions(dlg.querySelector(".hell-kg-dialog-set"), kanji);
    // What is in play, the best score and Start stay in sight whatever the settings take.
    const foot = el("div", "hell-kg-dialog-foot");
    const info = el("div", "hell-kg-dialog-info");
    foot.appendChild(info);
    [].slice.call(dlg.querySelectorAll(".hell-kg-pool, .hell-kg-unmute, .hell-kg-best:not(.is-medals)")).forEach(function (e) { info.appendChild(e); });
    foot.appendChild(dlg.querySelector(".hell-kg-go"));
    dlg.appendChild(foot);
  }
  // A game's settings, what is in play, its best score and Start.
  function sheetOptions(pane, kanji) {
    if (opts.game === "party") {
      renderPartyMenu(pane);
      return;
    }
    if (opts.game === "brush" && !src) {
      brushOptions(pane);
      return;
    }
    if (kanji) {
      renderKanjiOptions(pane);
      return;
    }
    const pairs = opts.game === "pairs";
    const twins = opts.game === "twins";
    if (pairs && !src) {
      pane.appendChild(radios(t("kgPairsMode"), "data-kg-mode", [["romaji", t("kgPairsRomaji")], ["kata", t("kgPairsKata")]], opts.mode, function (v) { opts.mode = v; }));
    }
    // Hiragana with katakana always takes both scripts.
    // A source's items are all in play: no script to pick, nothing to include.
    // Listen & Look needs no reading: every word is in play.
    const ear = opts.game === "listen";
    if ((!pairs || opts.mode === "romaji") && !src && opts.game !== "brush" && !ear) pane.appendChild(radios(t("kgScript"), "data-kg-script", [["hira", t("kanaHira")], ["kata", t("kanaKata")], ["both", t("kgBoth")]], opts.script, function (v) { opts.script = v; }));
    if (!src && !ear) pane.appendChild(checkbox("hell-kg-cb-all", t("kgAll"), opts.all, false, function (v) { opts.all = v; }));
    if (twins && !src) {
      // Listening needs sound: with the game muted the box is off and says why.
      const muted = !!(host && host.muted && host.muted());
      pane.appendChild(checkbox("hell-kg-cb-ear", t(muted ? "kgEarMuted" : "kgEar"), opts.ear && !muted, muted, function (v) { opts.ear = v; }));
    }
    if (src && src.school && !inRoom() && WORD_GAMES.indexOf(opts.game) >= 0) {
      pane.appendChild(radios(t("pgKind"), "data-kg-kind", [["words", t("pgKindWords")], ["phrases", t("pgKindPhrases")]], opts.kind, function (v) { opts.kind = v; }));
      if (wordKind(opts.game)) {
        newGameFoot(pane, schoolSet().length > 0, schoolLine());
        return;
      }
    }
    if (NEW_GAMES.indexOf(opts.game) >= 0) {
      newGameFoot(pane, firstQ(opts.game, newScript(opts.game), opts.all), newGameCount(opts.game));
      return;
    }
    const tiles = opts.game === "tiles";
    const chain = opts.game === "chain";
    const sort = opts.game === "sort";
    const gap = opts.game === "gap";
    const n = pairs ? pairsPool(opts.mode, opts.script, opts.all).length : tiles ? tilesPool(opts.script, opts.all, "kana").length :
      gap ? tilesPool(opts.script, opts.all, "kana").length :
      opts.game === "search" ? searchWords(opts.script, opts.all).length :
      opts.game === "flash" ? flashWords(opts.script, opts.all).length :
      chain ? chainLinks(chainPool(opts.script, opts.all)).length : pool(opts.script, opts.all).length;
    const min = pairs ? PAIRS_MIN : tiles || gap || opts.game === "search" || opts.game === "flash" ? TILES_MIN : chain ? CHAIN_MIN : opts.game === "bingo" ? bingoMin() : MIN_POOL;
    // Sort Rush also needs a rule with enough kana on both sides; Bingo a card of kana that read apart.
    const few = n < min || (sort && !sortRules(pool(opts.script, opts.all)).length) || (opts.game === "bingo" && !bingoCard(pool(opts.script, opts.all))) ||
      (gap && !gapQ(tilesPool(opts.script, opts.all, "kana"), pool(opts.script, opts.all), "", 2)) ||
      (opts.game === "flash" && !flashQ(flashWords(opts.script, opts.all), "", 2));
    pane.appendChild(el("p", "hell-kg-pool" + (few ? " is-few" : ""), chain ?
      (few ? t("kgChainFew", { n: min }) : t("kgChainPool", { n: n })) : sort && few ?
      t("kgSortFew") : pairs ?
      (few ? t("kgPairsFew", { n: min }) : t("kgPairsPool", { n: n })) : tiles || gap || opts.game === "search" || opts.game === "flash" ?
      (few ? t("kgTilesFew", { n: min }) : t("kgTilesPool", { n: n })) :
      (few ? t("kgFew", { n: min }) : t("kgPool", { n: n }))));
    const b = best(bestId(opts.game));
    if (b) pane.appendChild(el("p", "hell-kg-best", t("kgBest", { n: b })));
    const go = button("quiz-btn primary hell-kg-go", t(inRoom() ? "kgMpStartAll" : "kgStart"), play);
    go.disabled = few;
    pane.appendChild(go);
  }
  // Brush Lantern's window: kana or kanji; for kanji a level (each button a kanji of it) and whether
  // the guide is wanted at all.
  function brushOptions(pane) {
    const kj = brushKanji(), lv = brushLv(), joyo = brushOpt("kanji") === 2;
    pane.appendChild(radios(t("kgSet"), "data-kg-brush", [["kana", t("kgSetKana")], ["kanji", t("kgSetKanji")], ["joyo", t("kgBrushJoyo")]], !kj ? "kana" : joyo ? "joyo" : "kanji", function (v) { brushKind(["kana", "kanji", "joyo"].indexOf(v)); }));
    if (!kj) {
      pane.appendChild(checkbox("hell-kg-cb-all", t("kgAll"), opts.all, false, function (v) { opts.all = v; }));
      newGameFoot(pane, firstQ("brush", "hira", opts.all), newGameCount("brush"));
      return;
    }
    const faces = joyo ? BRUSH_YEARS : BRUSH_LEVELS, J = window.LANGUAGE_HELL_KANJI_JOYO, known = joyo && J ? brushKnown() : {};
    const row = radios(t("kgBrushLevel"), "data-kg-level", faces.map(function (c, i) { return [i + 1, ""]; }), joyo ? brushOpt("year") : lv, function (v) {
      brushOpt(joyo ? "year" : "lv", v);
      brushOnly = null;
    });
    row.classList.add("hell-kg-brush-levels");
    row.classList.toggle("is-joyo", joyo);
    [].forEach.call(row.children, function (b, i) {
      const k = el("b", "", faces[i]);
      k.lang = "ja";
      k.setAttribute("aria-hidden", "true");
      b.appendChild(k);
      b.appendChild(el("span", "", !joyo ? t("kgBrushLv" + (i + 1)) : i < 6 ? t("kgBrushYear", { n: i + 1 }) : t("kgBrushSec", { n: i - 5 })));
      if (!joyo) return;
      // How much of the year is written: half for one that was written once, whole from memory.
      const cs = J ? Array.from(J.KANJI[i]) : [], bar = b.appendChild(el("i", "hell-kg-brush-bar"));
      bar.style.setProperty("--p", cs.length ? cs.reduce(function (n, c) { return n + (known[c] | 0); }, 0) / cs.length / 2 : 0);
    });
    pane.appendChild(row);
    pane.appendChild(checkbox("hell-kg-cb-mem", t("kgBrushMem"), !!brushOpt("mem"), false, function (v) { brushOpt("mem", v ? 1 : 0); }));
    brushLoad(lv);
    const ready = brushReady(lv), lost = brushLost === lv;
    const set = ready ? brushSet(lv) : null;
    let line = "";
    if (set) line = t("kgBrushSet", { w: set.map(function (x) { return x.w; }).join("、") });
    else if (ready && joyo) {
      const all = Array.from(J.KANJI.join("")), mine = Array.from(J.KANJI[lv - BRUSH_LEVELS.length - 1]), by = function (c) { return known[c] === 2; };
      line = t("kgBrushJoyoN", { n: mine.filter(by).length, m: mine.length, a: all.filter(by).length, b: all.length });
    } else if (ready) line = t("kgTilesPool", { n: KB().LEVELS[lv - 1].length });
    newGameFoot(pane, ready || lost, line || t(lost ? "kgBrushLost" : "kgBrushLoad"));
    if (!ready && lost) {
      const go = pane.querySelector(".hell-kg-go"), again = button(go.className, t("kgBrushRetry"), function () {
        brushLost = 0;
        render();
        focusFirst();
      });
      go.replaceWith(again);
    }
  }
  // What the school words in play are: the learner's own, a few easy ones, or both.
  function schoolLine() {
    const set = schoolSet();
    if (!set.length) return t(picsLost ? "kgListenLost" : "kgListenLoad");
    const mine = set.filter(function (x) { return x.own; }).length;
    return t(!mine ? "pgWordsEasy" : mine < set.length ? "pgWordsMixed" : "pgWordsMine", { n: mine || set.length });
  }
  // The foot of a newer game's window: what is in play, the best score, Start. The listening game says
  // so when the sound is off, and can turn it on.
  // Brush Lantern writes hiragana whatever script was picked for another game.
  function newScript(id) { return id === "brush" ? "hira" : opts.script; }
  function newGameCount(id) {
    if (src) return schoolLine();
    if (id === "stones") {
      const n = tilesPool(opts.script, opts.all, "kana").length;
      return n >= TILES_MIN ? t("kgTilesPool", { n: n }) : t("kgTilesFew", { n: TILES_MIN });
    }
    if (id === "listen") {
      const n = listenSet().length;
      return n ? t("kgTilesPool", { n: n }) : t(picsLost ? "kgListenLost" : "kgListenLoad");
    }
    if (!firstQ(id, newScript(id), opts.all)) return t("kgFew", { n: MIN_POOL });
    if (id === "brush") return t("kgPool", { n: brushPool(opts.all).length });
    const s = echoSet(opts.script, opts.all);
    return t("kgEchoPool", { n: s.units.length + s.words.length });
  }
  function newGameFoot(pane, ready, line) {
    const id = opts.game;
    const deaf = EAR_GAMES.indexOf(id) >= 0 && !canHear();
    pane.appendChild(el("p", "hell-kg-pool" + (ready ? "" : " is-few"), line));
    if (deaf) {
      const p = el("p", "hell-kg-pool is-few hell-kg-deaf", t("kgEchoMuted"));
      p.setAttribute("role", "status");
      pane.appendChild(p);
      if (host && host.unmute) pane.appendChild(button("quiz-btn hell-kg-unmute", t("kgEchoUnmute"), function () {
        host.unmute();
        render();
        focusFirst();
      }));
    }
    const b = best(bestOf(id, opts.set === "kanji" && !src));
    if (b) pane.appendChild(el("p", "hell-kg-best", t("kgBest", { n: b })));
    const go = button("quiz-btn primary hell-kg-go", t("kgStart"), play);
    go.disabled = !ready || deaf;
    pane.appendChild(go);
  }
  // The Kana / Kanji filter over the games.
  function setFilter() {
    const row = radios(t("kgSet"), "data-kg-set", [["kana", t("kgSetKana")], ["kanji", t("kgSetKanji")]], opts.set, function (v) {
      opts.set = v;
      // Brush Lantern goes along with the filter; its own card can change it back.
      brushKind(v === "kanji" ? brushOpt("was") : 0);
      closeTip();
    });
    row.classList.add("hell-kg-set");
    return row;
  }
  // The filter decides each game's kind: kanji words in twins, pairs, tiles and party, or kana.
  function syncSet() {
    const kanji = opts.set === "kanji";
    opts.twins = kanji ? "kanji" : "kana";
    opts.words = kanji ? "kanji" : "kana";
    opts.party = kanji ? "kanji" : "kana";
    if (kanji) opts.mode = "kanji";
    else if (opts.mode === "kanji") opts.mode = "romaji";
  }
  // A kanji game's window: include every kanji, how many words are in play, best, Start.
  function renderKanjiOptions(pane) {
    const id = opts.game;
    pane.appendChild(kanjiPicker());
    const n = kanjiCount(id, opts.all);
    const min = kanjiNeed(id);
    const few = !kanjiReady(id, opts.all);
    if (NEW_GAMES.indexOf(id) >= 0) {
      newGameFoot(pane, !few, t(few ? "kgKanjiFew" : "kgTwinsKanjiPool", { n: few ? min : n }));
      return;
    }
    // Kanji Math needs number kanji: its hint names the Numbers sets.
    pane.appendChild(el("p", "hell-kg-pool" + (few ? " is-few" : ""), few ? t(id === "math" ? "kgMathFewKanji" : "kgKanjiFew", { n: min }) :
      t(id === "pairs" ? "kgPairsPool" : id === "math" ? "kgMathPool" : id === "twins" ? "kgTwinsLookPool" : "kgTwinsKanjiPool", { n: n })));
    const b = best(bestId(id, true));
    if (b) pane.appendChild(el("p", "hell-kg-best", t("kgBest", { n: b })));
    const go = button("quiz-btn primary hell-kg-go", t(inRoom() ? "kgMpStartAll" : "kgStart"), play);
    go.disabled = few;
    pane.appendChild(go);
  }

  // The game's window: name, a picture of how it is played with one line under it, then the options
  // and Start (added by renderMenu). The full rules are behind the ? (a screen reader always has them).
  // Modal: Tab stays inside, Esc, × or a tap outside closes it and goes back to the game's box.
  function gameSheet(id) {
    const back = el("div", "hell-kg-sheet");
    back.addEventListener("click", function (e) { if (e.target === back) closeSheet(); });
    const dlg = el("div", "hell-kg-dialog");
    dlg.setAttribute("role", "dialog");
    dlg.setAttribute("aria-modal", "true");
    dlg.setAttribute("aria-labelledby", "hell-kg-dialog-name");
    dlg.setAttribute("aria-describedby", "hell-kg-dialog-how");
    const head = el("div", "hell-kg-dialog-head");
    const name = el("h3", "hell-kg-name", gameName(id));
    name.id = "hell-kg-dialog-name";
    head.appendChild(name);
    const rules = button("hell-kg-close hell-kg-rules", "?", function () {
      rulesOpen = !rulesOpen;
      showRules();
    });
    rules.setAttribute("aria-label", t("kgHowTo", { name: gameName(id) }));
    head.appendChild(rules);
    const x = button("hell-kg-close", "×", closeSheet);
    x.setAttribute("aria-label", t("close"));
    head.appendChild(x);
    dlg.appendChild(head);
    const body = el("div", "hell-kg-dialog-body");
    const see = el("div", "hell-kg-dialog-see");
    see.appendChild(demoBox(id, id === "brush" ? brushKanji() : opts.set === "kanji" && !src));
    see.appendChild(el("p", "hell-kg-dialog-line", demoLine(id)));
    const how = el("p", "hell-kg-how hell-kg-dialog-how", t(howKey(id)));
    how.id = "hell-kg-dialog-how";
    see.appendChild(how);
    const showRules = function () {
      see.classList.toggle("is-rules", rulesOpen);
      rules.setAttribute("aria-expanded", rulesOpen ? "true" : "false");
      if (rulesOpen) body.scrollTop = 0;
    };
    showRules();
    body.appendChild(see);
    const set = el("div", "hell-kg-dialog-set");
    const as = playAsRow(true);
    if (as) set.appendChild(as);
    body.appendChild(set);
    dlg.appendChild(body);
    dlg.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      const f = [].slice.call(dlg.querySelectorAll("button, input, summary")).filter(function (b) { return !b.disabled && b.tabIndex >= 0 && b.offsetParent; });
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    back.appendChild(dlg);
    // Over the whole school window (its body is a layer of its own, under the school's header).
    const win = root.closest(".hell-kana") || root;
    win.classList.add("has-kg-sheet");
    win.appendChild(back);
    return dlg;
  }
  // The game's window first (it sits outside root, over the school), then the panel.
  function find(sel) {
    const w = document.querySelector(".hell-kg-sheet");
    return (w && w.querySelector(sel)) || (root && root.querySelector(sel));
  }
  // A selector that finds this control again after a re-render (an option, a box, Start or ×).
  function focusSel(e) {
    const attr = [].slice.call(e.attributes || []).filter(function (x) { return /^data-kg-/.test(x.name); })[0];
    if (attr) return "[" + attr.name + '="' + attr.value + '"]';
    const lab = e.closest("label");
    const cb = lab && [].slice.call(lab.classList).filter(function (c) { return /^hell-kg-cb-/.test(c); })[0];
    if (cb) return "." + cb + " input";
    const own = ["hell-kg-go", "hell-kg-close"].filter(function (c) { return e.classList.contains(c); })[0];
    return own ? ".hell-kg-sheet ." + own : "";
  }
  function removeSheet() {
    const old = document.querySelector(".hell-kg-sheet");
    if (!old) return;
    old.parentNode.classList.remove("has-kg-sheet");
    old.remove();
  }
  function closeSheet() {
    if (!sheet) return;
    sheet = false;
    rulesOpen = false;
    picsLost = false;
    brushLost = 0;
    render();
    const card = root && root.querySelector('[data-kg-game="' + opts.game + '"]');
    if (card) card.focus({ preventScroll: true });
  }

  function renderResult() {
    const r = result;
    const box = el("div", "hell-kg-menu hell-kg-result");
    box.setAttribute("role", "status");
    box.appendChild(resultFigure(r));
    box.appendChild(el("h3", "hell-kg-name", t(r.brushLv ? (r.landed.length && !r.practised ? "kgBrushKanjiOver" : "kgBrushKanjiEnd") : r.why === "time" ? "kgEndTime" : r.why === "stop" ? "kgMpStopped" : "kgEndLives")));
    box.appendChild(el("p", "hell-kg-how", gameName(r.game)));
    box.appendChild(bigScore("kgScore", r.score, r));
    if (r.newBest) box.appendChild(el("p", "hell-kg-newbest", t("kgNewBest")));
    else if (r.best) box.appendChild(el("p", "hell-kg-best", t("kgBest", { n: r.best })));
    box.appendChild(el("p", "hell-kg-how", t(r.brushLv ? "kgBrushKanjiResult" : { twins: "kgTwinsResult", pairs: "kgPairsResult", tiles: "kgTilesResult", chain: "kgChainResult", sort: "kgSortResult", truth: "kgTruthResult", bingo: "kgBingoResult", pop: "kgPopResult", gap: "kgGapResult", search: "kgSearchResult", flash: "kgFlashResult", math: "kgMathResult", odd: "kgOddResult", sentence: "kgSentResult", echo: "kgEchoResult", brush: "kgBrushResult", stones: "kgStonesResult", listen: "kgListenResult" }[r.game] || "kgResult", { n: r.right, s: r.top, b: (r.game === "bingo" ? r.bingos : r.boards) | 0 })));
    if (r.practised) box.appendChild(el("p", "hell-kg-pracdone", t(r.brushLv ? "kgBrushKanjiPracDone" : r.game === "brush" ? "kgBrushPracDone" : "kgPracDone", { n: r.practised })));
    if (r.brushLv) brushWrote(box, r);
    if (r.landed.length) missedCards(box, r);
    if (r.credited) box.appendChild(el("p", "hell-kg-credit", t(r.credited === 1 ? "kgCredit1" : "kgCredit", { n: r.credited })));
    const again = resultActions(box);
    root.appendChild(box);
    resultShow(r);
    setTimeout(function () { if (again.isConnected) again.focus({ preventScroll: true }); }, 0);
  }
  // Brush Lantern's kanji: the words written well, each on a small lantern.
  function brushWrote(box, r) {
    const good = r.wrote.filter(function (x) { return x.ok; });
    if (!good.length) return;
    box.appendChild(el("p", "hell-kg-landed", t("kgBrushKanjiWrote")));
    const list = el("div", "hell-kg-missed hell-kg-wrote");
    list.setAttribute("role", "list");
    good.forEach(function (x) {
      const c = list.appendChild(el("div", "hell-kg-miss"));
      c.setAttribute("role", "listitem");
      c.lang = "ja";
      c.appendChild(el("b", "", x.w));
      c.appendChild(el("span", "", x.r));
    });
    box.appendChild(list);
  }

  // The play-as character on a score screen: cheering after a win, knocked back after a loss.
  function resultFigure(r) {
    const C = CH();
    const box = el("div", "hell-kg-result-char");
    if (!C) return box;
    const id = curChar();
    const ic = C.icon(id, { size: 128, pose: r.win ? "cheer" : "idle" });
    C.animate(ic, id, { pose: r.win ? "cheer" : "idle" });
    box.appendChild(ic);
    return box;
  }

  // The score counts up once. A screen reader gets the final number straight away.
  function bigScore(key, n, r) {
    const p = el("p", "hell-kg-big-score");
    p.appendChild(el("span", "hell-kana-sr", t(key, { n: n })));
    const seen = el("span", "", t(key, { n: n }));
    seen.setAttribute("aria-hidden", "true");
    p.appendChild(seen);
    if (r.shown || n < 2 || (ST() && ST().isStill())) return p;
    const T0 = now();
    const step = function () {
      const k = Math.min(1, (now() - T0) / 1000);
      seen.textContent = t(key, { n: Math.round(n * (1 - Math.pow(1 - k, 3))) });
      if (k < 1 && result === r) requestAnimationFrame(step);
    };
    seen.textContent = t(key, { n: 0 });
    requestAnimationFrame(step);
    return p;
  }

  // The score screen's scene: a new best (or a gold medal) lights the whole festival, with slow
  // fireworks; a good round cheers; a lost one stumbles. Once per result.
  function resultShow(r) {
    root.classList.toggle("is-newbest", !!r.newBest);
    const s = ST();
    const party5 = r.newBest || r.medal === "gold";
    if (s) s.set({ mult: party5 ? 5 : r.win ? 3 : 1 });
    if (r.shown) return;
    r.shown = true;
    if (!s) return;
    if (party5) s.celebrate();
    else if (r.win) s.pose("cheer", 2600);
    else s.pose("hit", 900);
  }

  // The missed kana or words as cards: a tap says one, with the lesson tile's speaker icon, where
  // its clip is baked; the others are plain cards.
  function clipOf(u) {
    const own = schoolWord(u);
    if (own && canHear()) return own.url;
    const kana = window.LANGUAGE_HELL_KANA;
    if (src || !kana || !kana.hasClip || !host || !host.playUrl) return "";
    const url = kana.soundUrl(u);
    return kana.hasClip(url) ? url : "";
  }
  function missedCards(box, r) {
    box.classList.toggle("is-words", !!r.words);
    box.appendChild(el("p", "hell-kg-landed", t(r.brushLv ? "kgBrushKanjiMissed" : r.words ? (canHear() ? "kgListenMixed" : "pgWordsMissed") : r.game === "rain" ? "kgLanded" : r.game === "listen" ? "kgListenMixed" : "kgMixed")));
    const list = el("div", "hell-kg-missed");
    list.setAttribute("role", "list");
    const seen = r.game === "listen" && !src ? listenSet() : [];
    r.landed.forEach(function (u) {
      const pic = schoolWord(u) || seen.filter(function (x) { return x.w === u; })[0];
      const label = pic ? listenMeaning(pic) : unitLabel(u);
      const url = clipOf(u);
      const item = el("div", "hell-kg-miss-item");
      item.setAttribute("role", "listitem");
      const c = url ? button("hell-kg-miss has-clip", "", function () { host.playUrl(url); }) : el("div", "hell-kg-miss");
      if (pic) {
        c.classList.add("is-pic");
        c.appendChild(el("span", "hell-kg-pic")).innerHTML = pic.svg;
      }
      const k = el("b", "", u);
      k.lang = ulang();
      c.appendChild(k);
      if (label) c.appendChild(el("span", "", label));
      if (url) c.setAttribute("aria-label", t("kgHearCard", { k: u, r: label || (pic ? pic.rom : "") }));
      item.appendChild(c);
      list.appendChild(item);
    });
    box.appendChild(list);
  }

  // --- Practise these ------------------------------------------------------------------
  // A calm round of only the missed ones, on Kana Rain's typing (type-ahead, nn, the phone keyboard,
  // the red tips). One hangs in the lantern light until it is typed: no timer, no lives, no score,
  // no best, no review credit. One that was mistyped or shown comes back once at the end. Then, or
  // on Stop or Escape, back to the same score screen.
  function kanjiRow(u) {
    const kana = K();
    return !src && kana && kana.kanjiList ? kana.kanjiList().filter(function (e) { return e[0] === u; })[0] : null;
  }
  function practiceUnits(r) {
    if (!r || r.room || !r.landed || party || inRoom() || !K()) return [];
    return r.landed.filter(function (u) { return src ? !!judge(u, "") && !!u : K().UNITS[u] || kanjiRow(u) || r.brushLv && KB().find(u); });
  }
  function startPractise() {
    const back = result;
    const units = practiceUnits(back);
    if (game || !units.length) return;
    if (back.game === "brush") {
      // Missed with the brush: practised with the brush.
      startBrush(back, units);
      stageSync();
      toTop();
      return;
    }
    const reads = {}, read = {};
    let kanji = false;
    units.forEach(function (u) {
      const e = src || K().UNITS[u] ? null : kanjiRow(u);
      if (!e) return;
      kanji = true;
      reads[u] = e[4] && e[4].length ? e[4] : [e[1]];
      read[u] = e[1];
    });
    result = null;
    game = {
      kind: "practise", calm: true, back: back, kanji: false, words: kanji, reads: kanji ? reads : null, read: read,
      queue: shuffle(units.slice()), total: units.length, done: 0, redo: {}, drops: [], typed: "",
      score: 0, streak: 0, top: 0, right: 0, lives: LIVES, id: 0, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: renderHud, end: endPractise
    };
    rainPanel();
    stageSync();
    toTop();
    nextCalm();
  }
  function nextCalm() {
    const g = game;
    if (!g || !g.calm || g.ended) return;
    if (!g.queue.length) {
      // The last one's light first, then the score screen.
      g.timer = setTimeout(function () { if (game === g) endPractise("done"); }, 700);
      return;
    }
    const u = g.queue.shift();
    const node = el("span", "hell-kg-drop is-calm" + (Array.from(u).length > 1 ? " is-combo" : "") + (Array.from(u).length > 2 ? " is-word" : ""));
    const own = schoolWord(u);
    if (own) {
      node.classList.add("is-pic");
      node.appendChild(picBox(own.svg));
      node.appendChild(blankWord(u));
    } else node.appendChild(fillText(dropPieces(u)));
    node.lang = ulang();
    node.style.left = "50%";
    els.field.appendChild(node);
    g.drops = [{ id: ++g.id, u: u, h: node.offsetHeight, y: 0, node: node }];
    els.say.textContent = own && own.mean || u;
    renderHud();
  }
  // Show me: its reading and its sound; it still has to be typed.
  function showCalm() {
    const g = game;
    const d = g && g.calm ? g.drops[0] : null;
    if (!d) return;
    redoCalm(d.u);
    d.node.classList.add("is-told");
    els.tip.textContent = (src ? d.u + (unitLabel(d.u) ? " = " + unitLabel(d.u) : "") : t("kgPracIs", { k: d.u, r: unitLabel(d.u) })) + (g.redo[d.u] === 1 ? " " + t("kgPracAgain") : "");
    const url = clipOf(d.u);
    if (url && !(host.muted && host.muted())) host.playUrl(url);
    els.input.focus({ preventScroll: true });
  }
  function redoCalm(u) {
    const g = game;
    if (g.redo[u]) return;
    g.redo[u] = 1;
    g.queue.push(u);
  }
  function endPractise(why) {
    const g = game;
    if (!g || !g.calm || g.ended) return;
    g.ended = true;
    clearTimeout(g.timer);
    game = null;
    els = null;
    result = g.back;
    if (why === "done") result.practised = g.total;
    render();
  }

  // A kana's romaji, or a kanji word's reading.
  function unitLabel(u) {
    const own = schoolWord(u);
    if (own) return own.mean;
    // The English hall: a phrase's or a whole sentence's meaning.
    if (src) return K().romajiOf(u) || "";
    const kana = K();
    if (!kana) return "";
    if (kana.UNITS[u]) return kana.romajiOf(u);
    const e = kana.kanjiList ? kana.kanjiList().filter(function (x) { return x[0] === u; })[0] : null;
    const w = !e && KB() ? KB().find(u) : null;
    return e ? e[1] : w ? w.r : "";
  }

  function focusFirst() {
    const b = root && (find(".hell-kg-go:not([disabled])") || find(".hell-kg-cb-all input") || find(".hell-kg-sheet .hell-kg-close") ||
      root.querySelector('.hell-kg-card-pick[tabindex="0"]') || root.querySelector(".hell-kg-leave"));
    if (!b) return;
    b.focus({ preventScroll: true });
    // The game's window scrolls on its own.
    if (b.closest(".hell-kg-sheet")) return;
    // A tall menu on a small phone (Pair Up's extra row): scroll the school body, not the page, to Start.
    const body = root.parentNode;
    // With Play with friends on top, the school stays at the top: Start keeps the focus (Enter
    // starts), and the body's "More below" shows there is more under the games.
    if (root.querySelector(".hell-kg-mp")) {
      if (body) body.scrollTop = 0;
      return;
    }
    if (body && body.getBoundingClientRect) {
      const over = b.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom;
      if (over > 0) body.scrollTop += over + 8;
    }
  }

  function start() {
    sheet = false;
    removeSheet();
    if (EAR_GAMES.indexOf(opts.game) < 0) sayAs("start", { gap: 0 });
    dropCoach();
    easyFirst = opts.game !== "party" && firstEver(opts.game, opts.game === "brush" ? brushKanji() : kanjiOn() && !src);
    // Held before the round is built: building the scene can take a slow phone a moment.
    holdClock(easyFirst);
    if (opts.game === "party") startParty();
    else if (opts.game === "tiles") startTiles();
    else if (opts.game === "chain") startChain();
    else if (opts.game === "sort") startSort();
    else if (opts.game === "truth") startTruth();
    else if (opts.game === "bingo") startBingo();
    else if (opts.game === "pop") startPop();
    else if (opts.game === "gap") startGap();
    else if (opts.game === "search") startSearch();
    else if (opts.game === "flash") startFlash();
    else if (opts.game === "stones") startStones();
    else if (opts.game === "brush") startBrush();
    else if (opts.game === "echo") startEcho();
    else if (opts.game === "listen") startListen();
    else if (KANJI_ONLY.indexOf(opts.game) >= 0) startPick(opts.game);
    else if (opts.game === "pairs") startPairs();
    else if (opts.game === "twins") startTwins();
    else startRain();
    stageSync();
    toTop();
    startBeats();
    startCoach();
  }
  // --- A first round's first question ---------------------------------------------------
  // The very first time a game is played (each kind, kana or kanji), its first question is an easy one,
  // a hand or a key shows the answer, and the clock stands still until the player has answered.
  // Never in a room or a party: there everyone's rounds are equally long.
  let coach = null;       // { g, el, id }
  let easyFirst = false;  // the round being started gets an easy first question
  function seenId(id, kanji) { return "seen_" + bestId(id, kanji); }
  function firstEver(id, kanji) {
    const d = K() && K().gameData ? K().gameData() : null;
    return !!d && !party && !inRoom() && !d[seenId(id, kanji)] && !best(bestId(id, kanji));
  }
  // The easiest of a list for a first question (the smallest f), else the list as it is.
  function easy(list, f) {
    if (!easyFirst || !list.length) return list;
    const low = Math.min.apply(null, list.map(f));
    return list.filter(function (x) { return f(x) === low; });
  }
  function startCoach() {
    const g = game;
    if (!g || !easyFirst || !els) {
      easyFirst = false;
      holdClock(false);
      return;
    }
    holdClock(true);
    coach = { g: g, id: seenId(g.kind || "rain", !!g.kanji), el: root.appendChild(el("div", "hell-kg-coach")) };
    coach.el.setAttribute("aria-hidden", "true");
    // Nothing pops up while the clock stands still: the one to hit is up from the start.
    if (g.kind === "pop") {
      g.holes[4] = { u: g.target, until: now() + 4000 };
      holeLabels();
    }
    const look = function () {
      if (!coach || coach.g !== g || g.ended) return;
      if (root.contains(coach.el)) coachLook();
      requestAnimationFrame(look);
    };
    look();
  }
  // The first answer is in: the clock runs. Stepping Stones goes on showing the way to the word's end.
  function coachDone(more) {
    if (!coach) return;
    holdClock(false);
    if (!coach.saved) {
      coach.saved = true;
      const d = K() && K().gameData ? K().gameData() : null;
      if (d) {
        d[coach.id] = 1;
        if (host && host.save) host.save();
      }
    }
    if (more) return;
    coach.el.remove();
    coach = null;
    easyFirst = false;
  }
  function dropCoach() {
    if (coach) coach.el.remove();
    coach = null;
    easyFirst = false;
    holdClock(false);
  }
  // What to press now: { node, key } (key: what a keyboard presses, else a hand), or { at } a place.
  function coachAim(g) {
    const nth = function (box, i, key) { return i >= 0 && box ? { node: box[i], key: key || String(i + 1) } : null; };
    const q = g.q;
    if (g.kind === "pairs") {
      if (g.lock) return null;
      const up = g.up.length === 1 ? g.cards[g.up[0]] : null;
      const i = up ? g.cards.findIndex(function (c) { return c !== up && c.key === up.key; }) : g.cards.findIndex(function (c) { return !c.done && !c.open; });
      return nth(els.grid.querySelectorAll(".hell-kg-card"), i, " ");
    }
    if (g.kind === "tiles") {
      if (g.lock || !g.toks) return null;
      const n = placed();
      return nth(els.tiles.children, g.tiles.findIndex(function (x, k) { return !g.used[k] && x === g.toks[n]; }), " ");
    }
    if (g.kind === "pop") return nth(els.holes, g.holes.findIndex(function (h) { return h && h.u === g.target; }));
    if (g.kind === "stones") {
      if (g.lock || !g.row) return null;
      const i = g.row.stones.findIndex(function (s) { return s.u === g.toks[g.at]; });
      return i < 0 ? null : { node: g.row.stones[i].node, key: String(i + 1) };
    }
    if (!g.kind) {
      const d = aimOf(g.drops, g.typed) || g.drops[0];
      if (!d) return null;
      const left = keysLeft(d.u, g);
      return { node: d.node, keys: left };
    }
    if (g.lock || !q) return null;
    if (g.kind === "brush") {
      const p = q.paths[q.si];
      if (!p || q.pen || q.guide) return null;
      const f = stillMotion() ? 0 : Math.min(1, (realNow() % 1900) / 1300);
      const m = padToPage(p[Math.min(p.length - 1, q.at + Math.round((p.length - 1 - q.at) * f))]);
      return { at: m };
    }
    if (g.kind === "sort") return { node: q.side ? els.right : els.left, key: q.side ? "→" : "←" };
    if (g.kind === "truth") return { node: q.yes ? els.yes : els.no, key: q.yes ? "O" : "X" };
    if (g.kind === "bingo") return nth(els.cells, g.calls[0], " ");
    if (g.kind === "search") return nth(els.cells, q.sol[g.path.length], " ");
    const box = els.choices.querySelectorAll(".hell-kg-choice");
    if (g.kind === "echo") return q.t0 ? nth(box, q.choices.findIndex(function (c) { return c.t === q.right; })) : null;
    if (g.kind === "listen" && !q.t0) return null;
    if (g.kind === "flash") return nth(box, q.choices.indexOf(q.w));
    if (typeof q.right === "number") return nth(box, q.right);
    return nth(box, q.choices.indexOf(g.kind === "chain" ? q.right : q.u));
  }
  // The letters a falling one still wants: what is typed is taken off the front.
  function keysLeft(u, g) {
    const all = src ? u.toLowerCase().replace(/[^a-z]/g, "") : g.reads ? romaOf(g.reads[u][0]) : K().romajiOf(u);
    return { all: all, n: g.typed && all.indexOf(g.typed) === 0 ? g.typed.length : 0 };
  }
  function coachLook() {
    const c = coach.el, a = coachAim(coach.g);
    c.hidden = !a;
    if (!a) return;
    const all = root.getBoundingClientRect();
    const b = a.node ? a.node.getBoundingClientRect() : { left: a.at[0], top: a.at[1], width: 0, height: 0 };
    c.style.cssText = "left:" + (b.left - all.left + root.scrollLeft).toFixed(1) + "px;top:" + (b.top - all.top + root.scrollTop).toFixed(1) + "px;width:" + b.width.toFixed(1) + "px;height:" + b.height.toFixed(1) + "px";
    const hand = !a.keys && (touch() || !a.key || a.key === " ");
    const look = a.keys ? a.keys.all + a.keys.n : hand ? "hand" : a.key;
    c.classList.toggle("is-spot", !a.node);
    if (c.getAttribute("data-look") === look) return;
    c.setAttribute("data-look", look);
    c.innerHTML = "";
    if (a.keys) {
      const row = c.appendChild(el("span", "hell-kg-coach-keys"));
      // A long one (an English phrase is on its lantern already): only the letters around the next.
      const from = a.keys.all.length > 8 ? a.keys.n : 0;
      a.keys.all.slice(from, from + 8).split("").forEach(function (x, i) { row.appendChild(el("kbd", from + i < a.keys.n ? "is-in" : from + i === a.keys.n ? "is-now" : "", x)); });
    } else if (hand) c.innerHTML = '<svg class="hell-kg-coach-hand" viewBox="0 0 24 24" focusable="false"><path d="' + (touch() ? FINGER : ARROW) + '"/></svg>';
    else c.appendChild(el("kbd", "is-now", a.key));
  }

  // A game starts at the top of the school's body (the menu may have scrolled it down to Start).
  function toTop() {
    if (game && root && root.parentNode) root.parentNode.scrollTop = 0;
    // The games hall's window stands in the page itself: all of it comes into sight.
    if (!game || !src || !stageBox) return;
    const b = stageBox.getBoundingClientRect();
    if (b.top < 0 || b.bottom > window.innerHeight) window.scrollBy(0, b.height > window.innerHeight ? b.top : b.top < 0 ? b.top : b.bottom - window.innerHeight);
  }

  // The end of any round: review credit, best score, the score screen ("stop": straight back to the menu).
  function finish(id, g, why) {
    g.ended = true;
    dropCoach();
    cancelAnimationFrame(raf);
    clearTimeout(g.timer);
    let credited = 0;
    // School words answered in the round are kept, whatever the score.
    if (g.school && host && host.save) host.save();
    if (why !== "stop" && earnsCredit(g) && K() && K().credit) {
      credited = K().credit(creditUnits(g), CREDIT_MAX);
    }
    if (party) {
      // A party round: its score joins the total and the next round's card comes up (Escape ends the party).
      game = null;
      els = null;
      if (why === "stop") {
        quitParty();
        return;
      }
      party.rounds.push({ id: id, score: g.score });
      party.total += g.score;
      party.credited += credited;
      nextRound();
      return;
    }
    const bid = g.bid || bestId(id, !!g.kanji);
    const old = best(bid);
    const newBest = why !== "stop" && setBest(bid, g.score);
    // In a room a stopped round still ends with the room's scores (and counts what was scored).
    const room = inRoom();
    // The host's Stop ends the round for everyone: all go back to the room (as Back to the room).
    const hostStop = why === "stop" && room && MP().isHost();
    if (hostStop) {
      clearInterval(liveTimer);
      MP().lobby();
    } else if (room) roomDone(g.score);
    stoppedNote = why === "stop" && !room ? { id: id, score: g.score } : null;
    result = why === "stop" && (!room || hostStop) ? null : {
      game: id, why: why, score: g.score, right: g.right, top: g.top, best: old, newBest: newBest && old > 0,
      landed: Object.keys(g.landed), credited: credited, boards: g.boards | 0, bingos: g.bingos | 0, room: room, words: !!g.school,
      brushLv: g.bid ? g.lv : 0, wrote: g.wrote
    };
    if (result) result.win = sayEnd(g.score, old, newBest, why);
    game = null;
    els = null;
    render();
    if (!result) focusFirst();
  }

  // --- Kana Rain --------------------------------------------------------------
  function startRain() {
    // Kanji: kanji words fall; type a reading.
    const kanji = kanjiOn() && !src;
    const rows = kanji ? kanjiWords(opts.all) : null;
    const set = wordKind("rain") ? schoolSet() : null;
    const list = set ? set.map(function (x) { return x.w; }) : kanji ? rows.map(function (e) { return e[0]; }) : pool(opts.script, opts.all);
    if (list.length < (kanji ? TWIN_KANJI_MIN : MIN_POOL)) return;
    stop();
    result = null;
    let reads = null;
    if (kanji) {
      reads = {};
      rows.forEach(function (e) { reads[e[0]] = e[4] && e[4].length ? e[4] : [e[1]]; });
    }
    game = {
      kanji: kanji, reads: reads, read: kanji ? kanjiRead(rows) : null,
      school: set, pool: list, drops: [], typed: "", score: 0, streak: 0, top: 0, right: 0, lives: LIVES,
      t0: now(), last: now(), nextSpawn: 0, id: 0, lastLane: -1, lastUnit: "",
      caught: {}, landed: {}, slipped: {}, ended: false, hud: renderHud, end: end
    };
    rainPanel();
    renderHud();
    raf = requestAnimationFrame(tick);
  }

  // The field, the score line and the answer box (Practise these uses them too).
  function rainPanel() {
    const calm = !!game.calm;
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      lives: el("span", "hell-kg-lives"),
      time: el("span", "hell-kg-time"),
      field: el("div", "hell-kg-field"),
      say: el("p", "hell-kana-sr"),
      tip: el("p", "hell-kg-tip"),
      input: el("input", "hell-kana-input hell-kg-input")
    };
    els.time.setAttribute("aria-hidden", "true");
    (calm ? [els.score] : [els.score, els.streak, els.lives, els.time]).forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.field.setAttribute("aria-hidden", "true");
    root.appendChild(els.field);
    els.say.setAttribute("aria-live", "polite");
    els.say.lang = ulang();
    root.appendChild(els.say);
    els.tip.setAttribute("aria-live", "polite");
    const row = el("div", "hell-kg-play");
    const inp = els.input;
    inp.type = "text";
    inp.lang = "en";
    inp.autocomplete = "off";
    inp.setAttribute("autocapitalize", "off");
    inp.setAttribute("autocorrect", "off");
    inp.spellcheck = false;
    // The placeholder is the school's short "romaji" (the full "Type the romaji" is the label): at
    // 320 px the long one was cut off beside the Stop button.
    inp.placeholder = t("kanaInput");
    inp.setAttribute("aria-label", t("kgInput"));
    row.appendChild(fieldFor(inp, onInput));
    if (calm) row.appendChild(button("quiz-btn hell-kg-skip", t("kgPracShow"), showCalm));
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { if (game) game.end("stop"); }));
    root.appendChild(row);
    root.appendChild(els.tip);
    if (calm) els.tip.textContent = t("kgPracHow");
    keySlot();
    inp.focus({ preventScroll: true });
  }

  function renderHud() {
    if (!game || !els) return;
    if (game.calm) {
      els.score.textContent = t("kgPracHud", { n: Math.min(game.total, game.done + 1), m: game.total });
      return;
    }
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.lives.textContent = "♥".repeat(game.lives) + "♡".repeat(LIVES - game.lives);
    els.lives.setAttribute("aria-label", t("kgLives", { n: game.lives }));
    els.lives.setAttribute("role", "img");
  }

  function spawn() {
    const g = game;
    const onScreen = g.drops.map(function (d) { return d.u; });
    const choice = easy(g.pool.filter(function (u) { return u !== g.lastUnit && onScreen.indexOf(u) < 0; }), function (u) { const k = keysLeft(u, g).all; return k.length + (k === "n" ? 1 : 0); });
    const list = choice.length ? choice : g.pool;
    const own = g.school ? nextPicture(g, choice) : null;
    if (g.school && !own) return;
    const u = own ? own.w : list[Math.floor(Math.random() * list.length)];
    // English phrases need room: a narrow field has three wide lanes instead of five.
    const lanes = src && els.field.clientWidth < 480 ? 3 : LANES;
    let lane = Math.floor(Math.random() * lanes);
    if (lane === g.lastLane) lane = (lane + 1 + Math.floor(Math.random() * (lanes - 1))) % lanes;
    const node = el("span", "hell-kg-drop" + (u.length > 1 ? " is-combo" : "") + (g.kanji && u.length > 2 ? " is-word" : ""));
    if (own) {
      node.classList.add("is-pic");
      node.appendChild(picBox(own.svg));
      node.appendChild(blankWord(u));
      // A word not learned yet is written out until it was caught once; then, as for one that another
      // picture could pass for, only its first letter shows.
      node.classList.toggle("is-told", !own.known && !g.caught[u]);
      node.classList.toggle("is-hint", own.alike || !own.known);
    } else node.appendChild(fillText(dropPieces(u)));
    node.lang = ulang();
    node.style.left = ((lane + 0.5) * 100 / lanes) + "%";
    els.field.appendChild(node);
    // Its height once (the size follows the window): how far it falls before it lands.
    g.drops.push({ id: ++g.id, u: u, h: node.offsetHeight, y: easyFirst ? 0.35 : 0, speed: 1 / (own ? pictureFallMs(g.streak, u) : rainFallMs(g.streak, g.kanji, Math.random())), node: node });
    g.lastLane = lane;
    g.lastUnit = u;
    els.say.textContent = own && own.mean || u;
  }
  // The next falling picture: none like one that is up, and no word that starts another ("pen" would
  // wait for "pencil").
  function nextPicture(g, choice) {
    const list = g.school.filter(function (x) {
      return choice.indexOf(x.w) >= 0 && !g.drops.some(function (d) { return x.near(d.u) || d.u.indexOf(x.w) === 0 || x.w.indexOf(d.u) === 0; });
    });
    return list.length ? drawOne(list, Math.random) : null;
  }
  // A picture's word has to come to mind first, and a long one takes longer to type.
  function pictureFallMs(streak, w) { return fallMs(streak) * (1.2 + 0.07 * Math.max(0, w.length - 4)); }

  function tick() {
    const g = game;
    if (!g || g.ended) return;
    const tnow = now();
    const dt = Math.min(100, tnow - g.last);
    g.last = tnow;
    const left = roundMs(ROUND_MS) - (tnow - g.t0);
    if (left <= 0) {
      end("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    g.nextSpawn -= dt;
    if (g.nextSpawn <= 0 && g.drops.length < MAX_ON) {
      spawn();
      g.nextSpawn = spawnMs(g.streak) * (g.kanji ? RAIN_KANJI_SLOW : 1);
    }
    const h = els.field.clientHeight || 200;
    for (let i = g.drops.length - 1; i >= 0; i -= 1) {
      const d = g.drops[i];
      d.y += dt * d.speed;
      if (d.y >= 1) {
        land(d);
        if (!game || g.ended) return;
        continue;
      }
      d.node.style.transform = "translate(-50%, " + Math.round(d.y * (h - (d.h || 40))) + "px)";
      d.node.classList.toggle("is-near", d.y > 0.75);
      // Halfway down, a picture gives its first letter away.
      if (g.school && d.y > 0.5) d.node.classList.add("is-hint");
    }
    // Which one the letters go to changes as kana come, land and pass each other.
    if (g.typed) fillDrops();
    raf = requestAnimationFrame(tick);
  }

  function remove(d) {
    const g = game;
    g.drops = g.drops.filter(function (x) { return x !== d; });
  }

  function land(d) {
    const g = game;
    remove(d);
    g.landed[d.u] = 1;
    g.lives -= 1;
    g.streak = 0;
    // Show what it was where it fell, then let it fade.
    d.node.classList.add("is-landed");
    if (g.school) {
      d.node.classList.add("is-told");
      schoolSays(d.u, "late");
      g.school.forEach(function (x) { if (x.w === d.u) x.wt += 4; });
    } else d.node.textContent = d.u + " " + (g.kanji ? g.read[d.u] : K() ? K().romajiOf(d.u) : "");
    d.node.style.transform = "translate(-50%, " + Math.max(0, (els.field.clientHeight || 200) - (d.h || 40)) + "px)";
    setTimeout(function () { if (d.node.parentNode) d.node.parentNode.removeChild(d.node); }, g.school ? 1800 : 1200);
    missed(d.node, true);
    els.field.classList.remove("is-hit");
    void els.field.offsetWidth;
    els.field.classList.add("is-hit");
    // The typed letters may have been aimed at it.
    if (g.typed && !target(g.drops, g.typed).ok) setTyped("");
    renderHud();
    if (g.lives <= 0) end("lives");
  }

  function catchDrop(d, typed) {
    const g = game;
    remove(d);
    // Caught on a short spelling ("n" for ん): the rest of a longer one ("nn", "n'") is swallowed.
    g.tail = { u: d.u, typed: typed || "", rs: g.reads ? g.reads[d.u] : null };
    g.caught[d.u] = 1;
    g.right += 1;
    g.streak += 1;
    g.top = Math.max(g.top, g.streak);
    g.score += (g.kanji ? RAIN_KANJI_PTS : g.school ? RAIN_WORD_PTS : RAIN_PTS) * mult(g.streak);
    if (g.school) schoolSays(d.u, "right");
    lightAt(d.node);
    if (schoolWord(d.u)) lightBlanks(d.node, 99);
    else setFill(d.node, dropPieces(d.u).map(function () { return 1; }));
    d.node.classList.add("is-caught");
    setTimeout(function () { if (d.node.parentNode) d.node.parentNode.removeChild(d.node); }, 380);
    const url = !K() ? "" : g.calm ? clipOf(d.u) : g.kanji ? (K().wordSoundUrl ? K().wordSoundUrl(g.read[d.u]) : "") : K().soundUrl(d.u);
    if (url && host && host.playUrl && !(host.muted && host.muted())) host.playUrl(url);
    else if (host && host.sfx) host.sfx("right");
    // The next one comes sooner after a catch, so an empty field never waits long.
    if (!g.drops.length) g.nextSpawn = Math.min(g.nextSpawn, 300);
    els.tip.textContent = "";
    renderHud();
    if (g.calm) {
      // Done with it, unless it is still to come back.
      if (g.queue.indexOf(d.u) < 0) g.done += 1;
      nextCalm();
    }
  }

  // The shared matcher's tip for a wrong key, from the first kana on screen the letters were aimed
  // at. A first key counts too: "m" for ん explains that ん is typed n (tipNm).
  function slipTipFor(drops, typed, ch) {
    const rj = R();
    if (!rj || !rj.slipTip) return "";
    if (game && game.reads) return kanjiSlipTip(drops, typed, ch);
    for (let i = 0; i < drops.length; i += 1) {
      if (!judge(drops[i].u, typed)) continue;
      const tip = rj.slipTip(drops[i].u, typed || "", ch);
      if (tip) return tip;
    }
    return "";
  }

  // Kanji Rain: a word's reading typed with another reading of one of its kanji (きしゅう for
  // 来週), or a romaji trap inside a reading (senen for せんえん). Returns the tip's text.
  function kanjiSlipTip(drops, typed, ch) {
    const rj = R();
    const more = (typed || "") + (ch || "");
    for (let i = 0; i < drops.length; i += 1) {
      const tr = readTraps(drops[i].u).filter(function (x) {
        const m = rj.matchPrefix(x.kana, more);
        return m && m.ok;
      })[0];
      if (tr) return readTrapText(drops[i].u, tr, drops.map(function (d) { return d.u; }));
    }
    for (let i = 0; i < drops.length; i += 1) {
      const rs = game.reads[drops[i].u] || [];
      for (let j = 0; j < rs.length; j += 1) {
        if (!judgeReading([rs[j]], typed)) continue;
        const tip = rj.slipTip(rs[j], typed || "", ch);
        if (tip) return t(trapKey(tip));
      }
    }
    return "";
  }

  // --- The answer and the text field (as in the kana school) ---------------------------
  // A phone keyboard with word suggestions composes a word in the field and may rewrite it whenever it
  // likes. Emptying the field meanwhile breaks into its word, and some put the old letters back. So
  // the answer is kept apart: while the keyboard composes, the field is left alone and only what comes
  // after its used part (base) counts; the player sees the answer (els.typed), not the field.
  const FIELD_MAX = 200;
  const FIELD_CUT = 48;  // a composed word this long is cut off once its letters are used
  const NOT_LATIN = /[\u3041-\u3096\u30a1-\u30f6\u3131-\u318e\u3400-\u9fff\uac00-\ud7a3]/;
  let fld = null;
  function plainKeys(v) {
    // Full-width letters (an IME left on) and a phone's smart punctuation, one for one.
    return String(v || "").replace(/[\uff21-\uff3a\uff41-\uff5a]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
      .replace(/[\u2018\u2019\u02bc\uff07]/g, "'").replace(/[\uff0d\u2010-\u2015]/g, "-").replace(/[A-Z]/g, function (c) { return c.toLowerCase(); });
  }
  function letters(v) { return v.replace(/[^a-z'-]/g, ""); }
  // take(raw, many): a game's own judging of the answer as it now stands.
  function fieldFor(inp, take) {
    fld = { ans: "", held: "", base: 0, last: "", composing: false, pending: false, gone: "", goneAt: 0 };
    const mine = fld;
    const read = function (e) {
      if (fld !== mine || !game || game.ended) return;
      const got = fieldRead(e);
      if (got && got.ime) {
        els.tip.textContent = t("tipIme");
        if (!mine.composing) fieldSet(game.typed);
      } else if (got) take(got.v, got.many);
      // An input method may still have a word to say right after it ends one: the field waits for that.
      const done = function () {
        if (fld !== mine || !els || els.input !== inp) return;
        if (!mine.composing && inp.value !== mine.ans) fieldSet(mine.ans);
        fieldShow();
      };
      if (e) done();
      else setTimeout(done, 0);
    };
    inp.maxLength = FIELD_MAX;
    inp.addEventListener("compositionstart", function () { mine.composing = true; });
    inp.addEventListener("input", read);
    inp.addEventListener("compositionend", function () { read(null); });
    const box = el("div", "hell-kg-box");
    els.typed = el("span", "hell-kg-typed");
    els.typed.setAttribute("aria-hidden", "true");
    box.appendChild(inp);
    box.appendChild(els.typed);
    return box;
  }
  function fieldShow() {
    const apart = els.input.value !== fld.ans && !(fld.pending && fld.composing);
    els.input.parentNode.classList.toggle("is-apart", apart);
    els.typed.textContent = apart ? fld.ans : "";
    if (apart) els.typed.appendChild(el("i", "hell-kana-caret"));
  }
  function fieldSet(v) {
    const raw = els.input.value;
    fld.ans = v;
    fld.pending = false;
    if (fld.composing && (v || raw.length < FIELD_CUT)) {
      fld.held = v;
      fld.base = raw.length;
      fld.last = plainKeys(raw);
    } else {
      fld.composing = false;
      if (raw !== v) {
        if (touch() && !v) {
          fld.gone = plainKeys(raw);
          fld.goneAt = realNow();
        }
        els.input.value = v;
      }
      fld.held = "";
      fld.base = 0;
      fld.last = v;
    }
    fieldShow();
  }
  // Reads the field after a change: null when nothing is to be judged; { ime } when kana came; else the
  // answer now (v) and whether several letters came at once behind typed ones (many).
  function fieldRead(e) {
    const f = fld;
    const type = (e && e.inputType) || "";
    f.composing = !!(e && e.isComposing);
    const raw = els.input.value;
    const v = plainKeys(raw);
    const old = f.ans;
    const waited = f.pending;
    if (v === f.last && !waited) return null;
    if (f.gone) {
      if (v.length > f.gone.length && v.indexOf(f.gone) === 0) {
        // The word before is back, with the new letter behind it: only that letter counts.
        f.base = f.gone.length;
        f.held = old;
        f.last = f.gone;
      } else if (v === f.gone && (v.length > 1 || realNow() - f.goneAt < 60)) {
        f.base = v.length;
        f.held = old;
        f.last = v;
        return null;
      }
    }
    f.gone = "";
    let p = 0;
    while (p < v.length && p < f.last.length && v.charAt(p) === f.last.charAt(p)) p += 1;
    let q = 0;
    while (q < v.length - p && q < f.last.length - p && v.charAt(v.length - 1 - q) === f.last.charAt(f.last.length - 1 - q)) q += 1;
    const cut = f.last.slice(p, f.last.length - q);
    const add = v.slice(p, v.length - q);
    const byKeyboard = touch() || f.composing || !e || /^(insertReplacementText|insertCompositionText|insertFromComposition)$/.test(type);
    let many = touch() && !!old && letters(add).length > 1;
    if (cut && add && byKeyboard && !NOT_LATIN.test(cut + add)) {
      // Letters already typed were changed into others: a correction or a suggestion, not a key.
      f.held = old;
      f.base = v.length;
      many = false;
    } else if (cut && !add) {
      // Backspace, also past the letters this answer has in the field.
      const end = Math.min(f.base, p + cut.length);
      const from = Math.min(f.base, p);
      f.held = f.held.slice(0, Math.max(0, f.held.length - letters(f.last.slice(from, end)).length));
      f.base -= end - from;
    } else if (add && !cut && p < f.base) f.base += add.length;
    f.last = v;
    const fresh = v.slice(f.base);
    if (NOT_LATIN.test(fresh)) {
      // Kana on their way (or done): nothing is judged, the line says to type romaji.
      f.pending = f.composing;
      return { ime: true };
    }
    f.pending = f.composing && /[\uff21-\uff3a\uff41-\uff5a]/.test(raw.slice(f.base));
    if (f.pending) return null;
    f.ans = f.held + letters(fresh);
    return f.ans === old && !waited ? null : { v: f.ans, many: many };
  }

  function setTyped(s) {
    game.typed = s;
    fieldSet(s);
    fillDrops();
  }
  // The kana the letters go to fills by how much of it is typed; the others stay plain.
  function fillDrops() {
    const g = game;
    const aim = aimOf(g.drops, g.typed);
    g.drops.forEach(function (d) {
      if (schoolWord(d.u)) lightBlanks(d.node, d === aim ? letters(g.typed).length : 0);
      else setFill(d.node, d === aim ? dropParts(d.u, g.typed, g.reads && g.reads[d.u]) : null);
    });
  }

  function slip(typed, ch) {
    const g = game;
    // Practise these: a key after the last one is no slip.
    if (g.calm && !g.drops.length) return;
    if (g.calm) redoCalm(g.drops[0].u);
    g.streak = 0;
    // Every kana this key could have been aimed at counts as slipped (no review credit).
    g.drops.forEach(function (d) { if (judge(d.u, typed)) g.slipped[d.u] = 1; });
    const tip = slipTipFor(g.drops, typed, ch);
    els.tip.textContent = "";
    showTrap(els.tip, tip ? (g.reads ? tip : t(trapKey(tip))) : "");
    missed();
    els.input.classList.remove("is-shake");
    void els.input.offsetWidth;
    els.input.classList.add("is-shake");
    renderHud();
  }

  function onInput(raw, many) {
    const g = game;
    if (!g || g.ended) return;
    if (raw.length < g.typed.length || raw.indexOf(g.typed) !== 0) {
      // Backspace or an edit: take it as it is.
      setTyped(raw);
      return;
    }
    // A whole word put behind the typed letters is the keyboard's guess: when it fits nothing it is no
    // miss, the letters stay.
    if (many && !target(g.drops, raw).ok) {
      setTyped(g.typed);
      return;
    }
    // Feed the new letters one by one.
    let typed = g.typed;
    for (let i = typed.length; i < raw.length; i += 1) {
      const ch = raw.charAt(i);
      if (!typed && g.tail && K()) {
        const more = g.tail.typed + ch;
        // A kanji word: still on one of its readings ("sen" + "n" for せん).
        const longer = g.tail.rs ? g.tail.rs.some(function (r) { const m = R() && R().matchPrefix(r, more); return !!(m && m.ok); }) :
          K().accepts(g.tail.u).some(function (a) { return a.length >= more.length && a.indexOf(more) === 0; });
        if (longer && !target(g.drops, ch).hit) {
          g.tail.typed = more;
          continue;
        }
      }
      g.tail = null;
      let next = typed + ch;
      let m = target(g.drops, next);
      if (!m.ok && typed) {
        // The letters so far were a whole answer that had to wait ("n" for ん): catch it, start over.
        const prev = target(g.drops, typed);
        if (prev.hit) {
          catchDrop(prev.hit, typed);
          g.tail = null;
          next = ch;
          m = target(g.drops, next);
        }
      }
      if (!m.ok) {
        slip(typed, ch);
        typed = "";
        continue;
      }
      if (m.hit && !m.wait) {
        catchDrop(m.hit, next);
        typed = "";
        continue;
      }
      typed = next;
    }
    setTyped(typed);
  }

  function end(why) {
    if (!game || game.ended) return;
    finish("rain", game, why);
  }

  // --- Twin Trouble -------------------------------------------------------------
  function startTwins() {
    // A party plays the kana mode.
    const kanji = party ? party.kanji : opts.twins === "kanji";
    const list = kanji ? twinKanjiPool(opts.all) : pool(opts.script, opts.all);
    if (list.length < (kanji ? TWIN_LOOK_MIN : MIN_POOL)) return;
    stop();
    result = null;
    const ear = !kanji && opts.ear && !party && !(host && host.muted && host.muted());
    const read = {};
    if (kanji) list.forEach(function (e) { read[e[0]] = e[1]; });
    game = {
      kind: "twins", pool: list, kanji: kanji, read: read, ear: ear, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(TWIN_MS), q: null, last: "", lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: twinHud, end: endTwins
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      ask: el("button", "hell-kg-ask"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      choices: el("div", "hell-kg-choices"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    // The prompt: the romaji, or a speaker that plays the kana again.
    els.ask.type = "button";
    els.ask.addEventListener("click", function () { if (game && game.ear && game.q) hearQ(); });
    root.appendChild(els.ask);
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.choices.setAttribute("role", "group");
    els.choices.tabIndex = -1;
    root.appendChild(els.choices);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endTwins("stop"); }));
    root.appendChild(row);
    nextQ();
    raf = requestAnimationFrame(twinTick);
  }

  function twinHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.choices.setAttribute("aria-label", hint("kgTwinsPick"));
    if (game.q) {
      els.ask.setAttribute("aria-label", game.ear ? hint("kgHearAgain") : twinAsk(game));
    }
  }

  // The question: "Which kana is ki?", or for a kanji word "Which kanji is しごと?".
  function twinAsk(g) {
    return g.kanji ? t("kgTwinsAskKanji", { r: g.read[g.q.u] + " (" + twinKanjiHint(g.q.u, hostLang()) + ")" }) : t("kgTwinsAsk", { r: K().romajiOf(g.q.u) });
  }
  // What a choice reads: its romaji, or a kanji word's reading.
  function twinReading(g, c) { return g.kanji ? g.read[c] || "" : K().romajiOf(c); }

  function hearQ() {
    if (host && host.playUrl && game && game.q) host.playUrl(K().soundUrl(game.q.u));
  }

  function nextQ() {
    const g = game;
    if (!g || g.ended) return;
    const u = g.kanji ? twinKanjiNext(g.pool, g.last) : twinPick(g.pool, g.last);
    g.last = u;
    const n = twinCount(g.streak);
    // A first question's other choice looks nothing like it (kanji: they come in sets of look-alikes).
    const plainOne = easyFirst && !g.kanji ? shuffle(g.pool.filter(function (x) { return x !== u && x.length === u.length && looks(u).indexOf(x) < 0 && !sameSound(x, u); }))[0] : null;
    g.q = { u: u, choices: plainOne ? shuffle([u, plainOne]) : g.kanji ? twinKanjiChoices(u, g.pool, n) : twinChoices(u, g.pool, n), t0: now(), limit: g.kanji ? twinKanjiMs(g.streak) : twinMs(g.streak) };
    g.lock = false;
    els.ask.textContent = g.ear ? "🔊" : g.kanji ? g.read[u] : K().romajiOf(u);
    // Kanji: the meaning and a word that uses it under the reading, so は(る) / ほ(す) is one kanji.
    if (g.kanji) {
      const hintEl = el("span", "hell-kg-ask-hint", twinKanjiHint(u, hostLang()));
      els.ask.appendChild(hintEl);
    }
    els.ask.classList.toggle("is-ear", g.ear);
    els.ask.classList.toggle("is-reading", g.kanji);
    els.ask.tabIndex = g.ear ? 0 : -1;
    els.ask.lang = g.ear ? "" : g.kanji ? "ja" : "en";
    els.choices.innerHTML = "";
    els.choices.classList.toggle("is-three", g.q.choices.length > 2);
    // Kanji words take smaller type by their length (会社員 in a third of 320 px).
    const jp = host && host.lang && host.lang() === "jp";
    const tap = touch();
    g.q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerTwin(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      const k = el("span", "hell-kg-kana", c);
      k.lang = ulang();
      b.appendChild(num);
      b.appendChild(k);
      // The number is the key to press; a touch screen has none to press.
      b.setAttribute("aria-label", tap ? c : (i + 1) + (jp ? "：" : ": ") + c);
      els.choices.appendChild(b);
    });
    // Screen readers hear the question and the choices in one go.
    // The question in the UI language ("be はどのかな？"), then the choices with its own comma.
    els.say.textContent = (g.ear ? hint("kgHearAgain") : twinAsk(g)) + " " +
      g.q.choices.map(function (c, i) { return tap ? c : (i + 1) + " " + c; }).join(jp ? "、" : ", ");
    twinHud();
    if (g.ear) hearQ();
    els.choices.focus({ preventScroll: true });
  }

  // Number keys anywhere in the panel (the Stop button too); Space replays in Listen mode.
  function twinKey(e) {
    if (!game || game.ended || game.kind !== "twins" || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 3) {
      e.preventDefault();
      if (game.q && n <= game.q.choices.length) answerTwin(n - 1);
    } else if (e.key === " " && game.ear && !(e.target.closest && e.target.closest(".hell-kg-stop"))) {
      e.preventDefault();
      hearQ();
    }
  }

  function answerTwin(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    const q = g.q;
    const ok = i >= 0 && q.choices[i] === q.u;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (g.kanji ? TWIN_KANJI_PTS : TWIN_PTS) * mult(g.streak);
      g.caught[q.u] = 1;
      btns[i].classList.add("is-right");
      lightAt(btns[i]);
      if (host && host.playUrl && !g.ear && !g.kanji && !(host.muted && host.muted())) host.playUrl(K().soundUrl(q.u));
      else if (host && host.sfx) host.sfx("right");
      g.timer = setTimeout(nextQ, 260);
    } else {
      // A miss or the bar ran out: show which was which, take 2 seconds off the round.
      g.streak = 0;
      g.landed[q.u] = 1;
      g.endAt -= TWIN_PENALTY;
      if (i >= 0) loseMiss(g, g.kanji ? TWIN_KANJI_PTS : TWIN_PTS);
      if (i >= 0) btns[i].classList.add("is-wrong");
      q.choices.forEach(function (c, j) {
        if (c === q.u) btns[j].classList.add("is-right");
        const r = el("span", "hell-kg-romaji", twinReading(g, c));
        if (g.kanji) r.lang = ulang();
        btns[j].appendChild(r);
      });
      els.say.textContent = t("kgTwinsWas", { k: q.u, r: twinReading(g, q.u) });
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
      g.timer = setTimeout(nextQ, 1100);
    }
    twinHud();
  }

  function twinTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "twins") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endTwins("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerTwin(-1);
    }
    raf = requestAnimationFrame(twinTick);
  }

  function endTwins(why) {
    if (!game || game.ended) return;
    finish("twins", game, why);
  }

  // --- Pair Up ------------------------------------------------------------------
  function startPairs() {
    // A party plays the kana modes (kana + romaji, kana words).
    const mode = party ? (party.kanji ? "kanji" : "romaji") : opts.mode;
    const set = wordKind("pairs") ? schoolSet() : null;
    const pairs = set ? pairsWords(set) : pairsPool(mode, opts.script, opts.all);
    if (pairs.length < PAIRS_MIN) return;
    stop();
    result = null;
    game = {
      kind: "pairs", school: set, pairs: pairs, mode: mode, kanji: mode === "kanji", score: 0, streak: 0, top: 0, right: 0, boards: 0, board: 0,
      endAt: now() + roundMs(PAIRS_MS), cards: [], up: [], seen: {}, lock: true, focus: 0, last: null, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: pairsHud, end: endPairs
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      note: el("p", "hell-kg-note"),
      grid: el("div", "hell-kg-grid"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    // The board: the cards, and the "Look!" / "Board cleared!" note laid over them (no extra line).
    const board = el("div", "hell-kg-board");
    els.note.setAttribute("aria-hidden", "true");
    els.grid.setAttribute("role", "grid");
    els.grid.addEventListener("keydown", pairsKey);
    board.appendChild(els.grid);
    board.appendChild(els.note);
    root.appendChild(board);
    els.say.setAttribute("aria-live", "polite");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endPairs("stop"); }));
    root.appendChild(row);
    pairsHud();
    deal();
    // Start was removed with the menu: without this, focus fell to the page while the cards
    // showed (Escape still worked, but a screen reader lost its place). The face-up cards are
    // locked, so arrows can read them before they turn.
    focusCard(game.focus);
    raf = requestAnimationFrame(pairsTick);
  }

  // A new board: every card face up for a moment, then face down.
  function deal() {
    const g = game;
    g.cards = pairsDeal(g.pairs, PAIRS_N, g.last, Math.random);
    g.last = g.cards.map(function (c) { return c.key; });
    g.cards.forEach(function (c) { c.open = true; c.done = false; });
    g.up = [];
    g.seen = {};
    g.lock = true;
    g.focus = Math.min(g.focus, g.cards.length - 1);
    drawCards();
    els.note.textContent = t("kgPairsLook");
    els.say.textContent = t("kgPairsLook");
    g.timer = setTimeout(function () {
      if (game !== g || g.ended) return;
      g.cards.forEach(function (c) { c.open = false; });
      g.lock = false;
      els.note.textContent = "";
      els.say.textContent = hint("kgPairsGo");
      drawCards();
      focusCard(g.focus);
    }, pairsPeekMs(g.board));
  }

  function cardLabel(c, i) {
    const pos = t("kgPairsCard", { n: i + 1, r: Math.floor(i / PAIRS_COLS) + 1, c: (i % PAIRS_COLS) + 1 });
    // Japanese takes its own colon: "カード1（1行1列）：か".
    const sep = host && host.lang && host.lang() === "jp" ? "：" : ": ";
    if (c.done) return pos + sep + c.face + " ✓";
    return c.open ? pos + sep + c.face : pos + sep + t("kgPairsHidden");
  }

  // Cards are buttons in rows of four (one tab stop; arrows move, Enter or Space flips).
  function drawCards() {
    const g = game;
    const had = els.grid.contains(document.activeElement);
    els.grid.innerHTML = "";
    els.grid.setAttribute("aria-label", t("kgPairsName"));
    let row = null;
    g.cards.forEach(function (c, i) {
      if (i % PAIRS_COLS === 0) {
        row = el("div", "hell-kg-row");
        row.setAttribute("role", "row");
        els.grid.appendChild(row);
      }
      const cell = el("div", "hell-kg-cell");
      cell.setAttribute("role", "gridcell");
      // Side and length classes only face up: on a face-down card they would size its "?" and give the card away.
      const up = c.open || c.done;
      const b = button("hell-kg-card" + (up ? " is-open" : "") + (c.done ? " is-done" : "") + (up && c.side === "b" && g.mode === "romaji" ? " is-romaji" : "") + (!up ? "" : c.face.length > 4 ? " is-longer" : c.face.length > 2 ? " is-long" : c.face.length === 2 ? " is-two" : ""), "", function () {
        g.focus = i;
        flip(i);
      });
      const f = el("span", "hell-kg-face", up && c.svg ? "" : c.open || c.done ? c.face : "?");
      if (up && c.svg) {
        b.classList.add("is-pic");
        f.appendChild(picBox(c.svg));
      } else if (up && g.school) b.classList.add("is-en-word");
      f.lang = c.open || c.done ? (c.side === "b" && g.mode === "romaji" ? "en" : "ja") : "en";
      b.appendChild(f);
      b.setAttribute("aria-label", cardLabel(c, i));
      b.tabIndex = i === g.focus ? 0 : -1;
      b.setAttribute("data-i", String(i));
      if (c.wrong) b.classList.add("is-wrong");
      cell.appendChild(b);
      row.appendChild(cell);
    });
    if (had) focusCard(g.focus);
  }

  function focusCard(i) {
    const b = els && els.grid.querySelector('[data-i="' + i + '"]');
    if (!b) return;
    els.grid.querySelectorAll(".hell-kg-card").forEach(function (x) { x.tabIndex = -1; });
    b.tabIndex = 0;
    b.focus({ preventScroll: true });
  }

  function pairsKey(e) {
    const g = game;
    if (!g || g.ended || g.kind !== "pairs") return;
    const n = g.cards.length;
    const i = g.focus;
    const j = e.key === "ArrowRight" ? Math.min(n - 1, i + 1) : e.key === "ArrowLeft" ? Math.max(0, i - 1) :
      e.key === "ArrowDown" ? (i + PAIRS_COLS < n ? i + PAIRS_COLS : i) : e.key === "ArrowUp" ? (i - PAIRS_COLS >= 0 ? i - PAIRS_COLS : i) :
      e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    e.stopPropagation();
    g.focus = j;
    focusCard(j);
  }

  function flip(i) {
    const g = game;
    if (!g || g.ended || g.lock) return;
    const c = g.cards[i];
    if (!c || c.done || c.open) return;
    // A wrong pair still showing: a new flip turns it back at once.
    if (g.up.length === 2) {
      clearTimeout(g.timer);
      hideUp();
    }
    c.open = true;
    g.up.push(i);
    if (g.up.length === 2) judgePair();
    else {
      els.say.textContent = c.face;
      // An English word says itself as it turns.
      if (g.school && c.side === "a" && canHear() && host.playUrl) host.playUrl(K().soundUrl(c.units[0]));
      drawCards();
    }
  }

  function hideUp() {
    const g = game;
    g.up.forEach(function (k) {
      const c = g.cards[k];
      c.open = false;
      c.wrong = false;
    });
    g.up = [];
  }

  function judgePair() {
    const g = game;
    const a = g.cards[g.up[0]];
    const b = g.cards[g.up[1]];
    if (a.key === b.key) {
      a.done = b.done = true;
      a.open = b.open = false;
      g.up = [];
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (g.mode === "kanji" ? PAIR_KANJI_PTS : PAIR_PTS) * mult(g.streak);
      a.units.forEach(function (u) { g.caught[u] = 1; });
      els.say.textContent = t("kgPairsMatch", { a: a.face, b: b.face });
      lightAt(els.grid.querySelector('[data-i="' + g.cards.indexOf(b) + '"]'));
      if (host && host.playUrl && K() && !(host.muted && host.muted())) host.playUrl(K().soundUrl(a.units[0]));
      else if (host && host.sfx) host.sfx("right");
      drawCards();
      if (g.cards.every(function (c) { return c.done; })) {
        // Board cleared: a bonus, and the next board comes a little faster.
        g.boards += 1;
        g.board += 1;
        g.score += PAIRS_CLEAR;
        g.lock = true;
        els.note.textContent = t("kgPairsClear");
        els.say.textContent = t("kgPairsClear");
        g.timer = setTimeout(function () { if (game === g && !g.ended) deal(); }, 700);
      }
    } else {
      // Both cards seen before: the player could have known (no review credit, listed as mixed up).
      g.streak = 0;
      [a, b].forEach(function (c) {
        c.wrong = true;
        c.units.forEach(function (u) { g.slipped[u] = 1; });
      });
      if (g.seen[a.id] && g.seen[b.id]) {
        a.units.forEach(function (u) { g.landed[u] = 1; });
        b.units.forEach(function (u) { g.landed[u] = 1; });
      }
      els.say.textContent = t("kgPairsNo", { a: a.face, b: b.face });
      missed();
      drawCards();
      g.timer = setTimeout(function () {
        if (game !== g || g.ended || g.up.length !== 2) return;
        hideUp();
        drawCards();
      }, pairsShowMs(g.board));
    }
    g.seen[a.id] = g.seen[b.id] = 1;
    pairsHud();
  }

  function pairsHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
  }

  function pairsTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "pairs") return;
    const left = g.endAt - now();
    if (left <= 0) {
      endPairs("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    raf = requestAnimationFrame(pairsTick);
  }

  function endPairs(why) {
    if (!game || game.ended) return;
    finish("pairs", game, why);
  }

  // --- Tile Scramble -------------------------------------------------------------
  function startTiles() {
    const kinds = party ? (party.kanji ? "kanji" : "kana") : opts.words;
    const words = tilesPool(opts.script, opts.all, kinds);
    if (words.length < TILES_MIN) return;
    stop();
    result = null;
    game = {
      kind: "tiles", words: words, kanji: kinds === "kanji", score: 0, streak: 0, top: 0, right: 0, endAt: now() + roundMs(TILES_MS),
      w: null, toks: [], tiles: [], used: [], base: 0, typed: "", misses: 0, last: "", lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: tilesHud, end: endTiles
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      clue: el("p", "hell-kg-clue"),
      kanji: el("p", "hell-kg-kanji"),
      slots: el("div", "hell-kg-slots"),
      tiles: el("div", "hell-kg-tiles"),
      input: el("input", "hell-kana-input hell-kg-input"),
      tip: el("p", "hell-kg-tip"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    // Kanji words: the word itself above its meaning; the tiles spell its reading.
    els.kanji.lang = ulang();
    els.kanji.hidden = kinds !== "kanji";
    root.appendChild(els.kanji);
    root.appendChild(els.clue);
    els.slots.lang = ulang();
    els.slots.setAttribute("aria-hidden", "true");
    root.appendChild(els.slots);
    els.tiles.setAttribute("role", "group");
    root.appendChild(els.tiles);
    const row = el("div", "hell-kg-play");
    const inp = els.input;
    inp.type = "text";
    inp.lang = "en";
    inp.autocomplete = "off";
    inp.setAttribute("autocapitalize", "off");
    inp.setAttribute("autocorrect", "off");
    inp.spellcheck = false;
    row.appendChild(fieldFor(inp, tilesInput));
    row.appendChild(button("quiz-btn hell-kg-skip", t("kgTilesSkip"), skipWord));
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endTiles("stop"); }));
    root.appendChild(row);
    els.tip.setAttribute("aria-live", "polite");
    root.appendChild(els.tip);
    els.say.setAttribute("aria-live", "polite");
    root.appendChild(els.say);
    keySlot();
    tilesHud();
    nextWord();
    inp.focus({ preventScroll: true });
    raf = requestAnimationFrame(tilesTick);
  }

  function meaning(w) {
    const l = host && host.lang ? host.lang() : "en";
    // The jp interface has no Japanese gloss for these words: the English one is the clue there.
    return l === "kr" ? w[2] : w[1];
  }

  function nextWord() {
    const g = game;
    if (!g || g.ended) return;
    const list = easy(g.words.filter(function (w) { return w[0] !== g.last; }), function (w) { return w[0].length; });
    const w = (list.length ? list : g.words)[Math.floor(Math.random() * (list.length || g.words.length))];
    g.w = w;
    g.last = w[0];
    g.toks = K().tokens(w[0]);
    g.tiles = tilesDeal(w[0], tilesDecoys(g.streak));
    g.used = g.tiles.map(function () { return false; });
    g.base = 0;
    g.typed = "";
    g.misses = 0;
    g.lock = false;
    fieldSet("");
    els.tip.textContent = "";
    els.kanji.textContent = w[3] || "";
    els.clue.textContent = meaning(w);
    const jp = host && host.lang && host.lang() === "jp";
    els.say.textContent = (w[3] ? w[3] + (jp ? "、" : " — ") : "") + t("kgTilesMeaning", { m: meaning(w) }) + (jp ? "。" + g.tiles.join("、") : " — " + g.tiles.join(" "));
    drawTiles();
    tilesHud();
  }

  function placed() {
    const g = game;
    const c = g.typed ? tilesCovered(g.toks, g.base, g.typed) : 0;
    return g.base + Math.max(0, c);
  }

  function drawTiles() {
    const g = game;
    const n = placed();
    // Mark the tiles the typed romaji has used, in order (the first unused tile with each token's text).
    g.used = g.tiles.map(function () { return false; });
    for (let i = 0; i < n; i += 1) {
      const j = g.tiles.findIndex(function (x, k) { return !g.used[k] && x === g.toks[i]; });
      if (j >= 0) g.used[j] = true;
    }
    els.slots.innerHTML = "";
    g.toks.forEach(function (tk, i) {
      const sl = el("span", "hell-kg-slot" + (i < n ? " is-on" : ""), i < n ? tk : "");
      els.slots.appendChild(sl);
    });
    const had = els.tiles.contains(document.activeElement);
    els.tiles.innerHTML = "";
    els.tiles.setAttribute("aria-label", t("kgTilesPick"));
    const reveal = g.misses >= 2;
    // The kana being typed fills by how much of it is in ("m" is half of も); with っ, two may.
    const fill = {};
    typedParts(g.toks.slice(g.base), g.typed).forEach(function (p, i) {
      if (g.base + i < n || !p) return;
      const j = g.tiles.findIndex(function (x, k) { return !g.used[k] && !fill[k] && x === g.toks[g.base + i]; });
      if (j >= 0) fill[j] = p;
    });
    g.tiles.forEach(function (tk, i) {
      const b = button("hell-kg-tile" + (g.used[i] ? " is-used" : ""), "", function () { tapTile(i); });
      const k = el("span", "hell-kg-kana");
      k.appendChild(fillText([tk], [fill[i] || 0]));
      k.lang = ulang();
      b.appendChild(k);
      // Two misses on a word: each tile shows its romaji.
      if (reveal) b.appendChild(el("span", "hell-kg-romaji", tileRomaji(tk)));
      b.disabled = g.used[i];
      b.setAttribute("aria-label", (i + 1) + (host && host.lang && host.lang() === "jp" ? "：" : ": ") + tk + (reveal ? " " + tileRomaji(tk) : ""));
      b.setAttribute("data-i", String(i));
      els.tiles.appendChild(b);
    });
    if (had) {
      const next = els.tiles.querySelector(".hell-kg-tile:not([disabled])");
      if (next) next.focus({ preventScroll: true });
      else els.input.focus({ preventScroll: true });
    }
    // The full hint is the label; the placeholder is the school's short "romaji" so it fits a
    // phone's input beside Skip and Stop ("Type the romaji" was cut off at 320 px).
    els.input.placeholder = t("kanaInput");
    els.input.setAttribute("aria-label", t("kgTilesInput"));
  }

  function tileRomaji(tk) {
    const kana = K();
    if (kana.UNITS[tk]) return kana.romajiOf(tk);
    return tk === "ー" ? "-" : tk === "っ" || tk === "ッ" ? "(xtu)" : "";
  }

  function tapTile(i) {
    const g = game;
    if (!g || g.ended || g.lock || g.used[i]) return;
    const n = placed();
    if (g.tiles[i] === g.toks[n]) {
      // Tapping starts the romaji over from the next tile.
      g.base = n + 1;
      g.typed = "";
      fieldSet("");
      progressWord();
    } else {
      wordMiss(g.toks[n], "");
    }
  }

  function tilesInput(raw, many) {
    const g = game;
    if (!g || g.ended) return;
    if (g.lock) {
      // Typing during the pause after a word: start the next word now and let the keys land in it.
      if (raw.length <= g.typed.length || many) {
        fieldSet(g.typed);
        return;
      }
      raw = raw.indexOf(g.typed) === 0 ? raw.slice(g.typed.length) : raw;
      clearTimeout(g.timer);
      els.slots.classList.remove("is-done");
      nextWord();
    }
    if (raw.length < g.typed.length) {
      // Backspace: take it as it is (never below the tiles already placed by tapping).
      g.typed = raw;
      fieldSet(raw);
      drawTiles();
      return;
    }
    // A suggestion that does not fit the word is the keyboard's guess, no miss.
    if (many && tilesCovered(g.toks, g.base, raw) < 0) {
      fieldSet(g.typed);
      return;
    }
    let typed = g.typed;
    for (let i = typed.length; i < raw.length; i += 1) {
      const next = typed + raw.charAt(i);
      if (tilesCovered(g.toks, g.base, next) < 0) {
        const at = placed();
        let tip = "";
        const rj = R();
        if (rj && rj.slipTip) tip = rj.slipTip(g.toks.slice(g.base).join(""), typed, raw.charAt(i));
        g.typed = typed;
        fieldSet(typed);
        wordMiss(g.toks[at], tip);
        return;
      }
      typed = next;
    }
    g.typed = typed;
    fieldSet(typed);
    progressWord();
  }

  function progressWord() {
    const g = game;
    const n = placed();
    drawTiles();
    if (n < g.toks.length) return;
    // The whole word: points by length, the streak multiplier, and the word's clip (when not muted).
    g.lock = true;
    g.right += 1;
    g.streak += 1;
    g.top = Math.max(g.top, g.streak);
    g.score += (g.w[3] ? TILE_KANJI_PTS + TILE_KANJI_PER * g.toks.length : TILE_PTS + TILE_PER * g.toks.length) * mult(g.streak);
    // A kanji word is credited as the word; a kana word as its kana.
    if (!g.misses) {
      if (g.w[3]) g.caught[g.w[3]] = 1;
      else g.toks.forEach(function (u) { if (K().UNITS[u]) g.caught[u] = 1; });
    }
    els.slots.classList.add("is-done");
    lightAt(els.slots);
    els.say.textContent = t("kgTilesDone", { w: wordShown(g.w), r: K().wordRomaji(g.w[0]) });
    if (host && host.playUrl && !(host.muted && host.muted())) host.playUrl(K().wordSoundUrl(g.w[3] || g.w[0]));
    else if (host && host.sfx) host.sfx("right");
    tilesHud();
    g.timer = setTimeout(function () {
      if (game !== g || g.ended) return;
      els.slots.classList.remove("is-done");
      nextWord();
    }, 650);
  }

  // "仕事 しごと" for a kanji word, the kana for a kana word.
  function wordShown(w) { return w[3] ? w[3] + " " + w[0] : w[0]; }

  function wordMiss(tk, tip) {
    const g = game;
    g.streak = 0;
    g.misses += 1;
    if (g.w[3]) {
      g.slipped[g.w[3]] = 1;
      g.landed[g.w[3]] = 1;
    } else if (tk && K().UNITS[tk]) {
      g.slipped[tk] = 1;
      g.landed[tk] = 1;
    }
    els.tip.textContent = tip ? "" : g.misses === 2 ? t("kgTilesReveal") : "";
    showTrap(els.tip, tip ? t(trapKey(tip)) : "");
    // A miss with nothing to show still tells a screen reader (a trailing space makes a repeat count as new).
    if (!els.tip.textContent) els.say.textContent = t("kgTilesMiss") + (els.say.textContent.slice(-1) === "\u00a0" ? "" : "\u00a0");
    missed();
    els.tiles.classList.remove("is-shake");
    void els.tiles.offsetWidth;
    els.tiles.classList.add("is-shake");
    drawTiles();
    tilesHud();
  }

  function skipWord() {
    const g = game;
    if (!g || g.ended || g.lock) return;
    coachDone();
    g.streak = 0;
    if (g.w[3]) {
      g.landed[g.w[3]] = 1;
      g.slipped[g.w[3]] = 1;
    } else g.toks.slice(placed()).forEach(function (u) { if (K().UNITS[u]) { g.landed[u] = 1; g.slipped[u] = 1; } });
    g.lock = true;
    els.say.textContent = t("kgTilesWas", { w: wordShown(g.w), r: K().wordRomaji(g.w[0]) });
    els.tip.textContent = t("kgTilesWas", { w: wordShown(g.w), r: K().wordRomaji(g.w[0]) });
    g.base = g.toks.length;
    g.typed = "";
    fieldSet("");
    drawTiles();
    tilesHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextWord(); }, 1200);
    els.input.focus({ preventScroll: true });
  }

  function tilesHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    if (game.w && !game.lock) els.clue.textContent = meaning(game.w);
  }

  function tilesTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "tiles") return;
    const left = g.endAt - now();
    if (left <= 0) {
      endTiles("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    raf = requestAnimationFrame(tilesTick);
  }

  function endTiles(why) {
    if (!game || game.ended) return;
    finish("tiles", game, why);
  }

  // --- Word Chain ---------------------------------------------------------------
  function startChain() {
    const words = chainPool(opts.script, opts.all);
    const links = chainLinks(words);
    if (links.length < CHAIN_MIN) return;
    stop();
    result = null;
    game = {
      kind: "chain", words: words, links: links, cur: null, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(CHAIN_MS), q: null, lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: chainHud, end: endChain
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      word: el("p", "hell-kg-chain-word"),
      mean: el("p", "hell-kg-chain-mean"),
      next: el("p", "hell-kg-chain-next"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      choices: el("div", "hell-kg-choices is-list"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.word.lang = ulang();
    [els.word, els.mean, els.next].forEach(function (e) { e.setAttribute("aria-hidden", "true"); root.appendChild(e); });
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.choices.setAttribute("role", "group");
    els.choices.tabIndex = -1;
    root.appendChild(els.choices);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endChain("stop"); }));
    root.appendChild(row);
    game.cur = game.links[Math.floor(Math.random() * game.links.length)];
    nextChain("");
    raf = requestAnimationFrame(chainTick);
  }

  function wordOf(g, w) { return g.words.filter(function (x) { return x[0] === w; })[0] || [w, "", ""]; }

  function chainHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.choices.setAttribute("aria-label", hint("kgChainPick"));
  }

  // The current word, its last kana lit; pre: a line said before the question ("New chain: ...").
  function nextChain(pre) {
    const g = game;
    if (!g || g.ended) return;
    g.recent = (g.recent || []).concat([g.cur[0]]).slice(-12);
    let q = chainChoices(g.cur[0], g.words, twinCount(g.streak), g.streak >= CHAIN_TRAP, null, g.recent);
    if (!q) {
      // Nothing follows this word: a new chain starts from another word.
      const others = g.links.filter(function (w) { return w[0] !== g.cur[0]; });
      g.cur = (others.length ? others : g.links)[Math.floor(Math.random() * (others.length || g.links.length))];
      pre = t("kgChainNew", { w: g.cur[0] });
      q = chainChoices(g.cur[0], g.words, twinCount(g.streak), g.streak >= CHAIN_TRAP, null, g.recent);
      if (!q) return;
    }
    g.q = { right: q.right, choices: q.choices, tail: chainTail(g.cur[0]), t0: now(), limit: chainMs(g.streak) };
    g.lock = false;
    const toks = K().tokens(g.cur[0]);
    const lit = chainTailIndex(g.cur[0]);
    els.word.innerHTML = "";
    toks.forEach(function (tk, i) { els.word.appendChild(i === lit ? el("mark", "hell-kg-tail", tk) : document.createTextNode(tk)); });
    els.mean.textContent = meaning(wordOf(g, g.cur[0]));
    els.next.textContent = t("kgChainAsk", { k: g.q.tail });
    els.next.lang = "";
    els.choices.innerHTML = "";
    const jp = host && host.lang && host.lang() === "jp";
    const tap = touch();
    g.q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerChain(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      const k = el("span", "hell-kg-kana", c);
      k.lang = ulang();
      b.appendChild(num);
      b.appendChild(k);
      b.setAttribute("aria-label", tap ? c : (i + 1) + (jp ? "：" : ": ") + c);
      els.choices.appendChild(b);
    });
    // A word without a meaning (the games hall's English words) is said on its own.
    const mn = meaning(wordOf(g, g.cur[0]));
    els.say.textContent = (pre ? pre + " " : "") + g.cur[0] + (mn ? " (" + mn + ")" : "") + ". " + t("kgChainAsk", { k: g.q.tail }) + (jp ? "：" : ": ") +
      g.q.choices.map(function (c, i) { return tap ? c : (i + 1) + " " + c; }).join(jp ? "、" : ", ");
    chainHud();
    els.choices.focus({ preventScroll: true });
  }

  function answerChain(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    const q = g.q;
    const pickW = i >= 0 ? q.choices[i] : "";
    const ok = pickW === q.right;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    const kana = K();
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += CHAIN_PTS * mult(g.streak);
      kana.tokens(q.right).forEach(function (u) { if (kana.UNITS[u]) g.caught[u] = 1; });
      btns[i].classList.add("is-right");
      lightAt(btns[i]);
      if (host && host.playUrl && !(host.muted && host.muted())) host.playUrl(kana.wordSoundUrl(q.right));
      else if (host && host.sfx) host.sfx("right");
    } else {
      // A miss, a word that ends in ん, or the bar ran out: show the link, take 2 seconds off.
      g.streak = 0;
      if (kana.UNITS[q.tail]) g.landed[q.tail] = 1;
      g.endAt -= TWIN_PENALTY;
      if (i >= 0) loseMiss(g, CHAIN_PTS);
      if (i >= 0) btns[i].classList.add("is-wrong");
      q.choices.forEach(function (c, j) {
        if (c === q.right) btns[j].classList.add("is-right");
        btns[j].appendChild(el("span", "hell-kg-romaji", kana.wordRomaji(c)));
      });
      const broke = pickW && chainHead(pickW) === q.tail && chainTail(pickW) === "ん";
      els.say.textContent = broke ? t("kgChainBreak", { w: pickW }) : t("kgChainWas", { w: q.right, r: kana.wordRomaji(q.right) });
      els.next.textContent = els.say.textContent;
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
    }
    // The chain goes on from the right word either way.
    g.cur = wordOf(g, q.right);
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextChain(""); }, ok ? 450 : 1500);
    chainHud();
  }

  function chainTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "chain") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endChain("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerChain(-1);
    }
    raf = requestAnimationFrame(chainTick);
  }

  function endChain(why) {
    if (!game || game.ended) return;
    finish("chain", game, why);
  }

  // --- Sort Rush --------------------------------------------------------------------
  function startSort() {
    const list = pool(opts.script, opts.all);
    if (list.length < MIN_POOL || !sortRules(list).length) return;
    stop();
    result = null;
    game = {
      kind: "sort", pool: list, rule: null, inRule: 0, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(SORT_MS), q: null, last: "", lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: sortHud, end: endSort
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      card: el("p", "hell-kg-sort-card"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      bins: el("div", "hell-kg-bins"),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.card.lang = ulang();
    els.card.setAttribute("aria-hidden", "true");
    root.appendChild(els.card);
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.left = button("hell-kg-bin is-left", "", function () { answerSort(0); });
    els.right = button("hell-kg-bin is-right", "", function () { answerSort(1); });
    els.bins.setAttribute("role", "group");
    els.bins.tabIndex = -1;
    els.bins.appendChild(els.left);
    els.bins.appendChild(els.right);
    root.appendChild(els.bins);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endSort("stop"); }));
    root.appendChild(row);
    newRule();
    raf = requestAnimationFrame(sortTick);
  }

  function sortLabel(l) { return t(l[0], l[1]); }

  // A new rule on the two sides: a short pause to read it, then the next kana.
  function newRule() {
    const g = game;
    g.rule = sortRule(g.pool, g.rule && g.rule.key);
    g.inRule = 0;
    g.lock = true;
    g.q = null;
    const a = sortLabel(g.rule.la);
    const b = sortLabel(g.rule.lb);
    els.left.innerHTML = "";
    els.right.innerHTML = "";
    els.left.appendChild(el("span", "hell-kg-arrow", "←"));
    els.left.appendChild(el("span", "hell-kg-bin-name", a));
    els.right.appendChild(el("span", "hell-kg-bin-name", b));
    els.right.appendChild(el("span", "hell-kg-arrow", "→"));
    els.left.querySelector(".hell-kg-arrow").setAttribute("aria-hidden", "true");
    els.right.querySelector(".hell-kg-arrow").setAttribute("aria-hidden", "true");
    els.left.setAttribute("aria-label", t("kgSortLeft", { a: a }));
    els.right.setAttribute("aria-label", t("kgSortRight", { b: b }));
    els.card.textContent = "";
    els.note.textContent = t("kgSortNew", { a: a, b: b });
    els.say.textContent = t("kgSortNew", { a: a, b: b });
    els.bins.classList.remove("is-new");
    void els.bins.offsetWidth;
    els.bins.classList.add("is-new");
    sortHud();
    els.bins.focus({ preventScroll: true });
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextSort(); }, 1100);
  }

  function nextSort() {
    const g = game;
    if (!g || g.ended) return;
    if (g.inRule >= SORT_EVERY) {
      newRule();
      return;
    }
    // Either side half the time (a side with fewer kana comes up as often), never the same kana twice.
    const sideList = (Math.random() < 0.5 ? g.rule.a : g.rule.b).filter(function (u) { return u !== g.last; });
    const u = sideList[Math.floor(Math.random() * sideList.length)];
    g.last = u;
    g.q = { u: u, side: g.rule.a.indexOf(u) >= 0 ? 0 : 1, t0: now(), limit: sortMs(g.streak) };
    g.lock = false;
    // Two or three characters (ぎゃ, ファ) get a smaller face so they fit the card (the user saw ぎゃ spill out).
    els.card.className = "hell-kg-sort-card" + (u.length > 2 ? " is-three" : u.length === 2 ? " is-two" : "");
    els.left.classList.remove("is-show");
    els.right.classList.remove("is-show");
    els.card.textContent = "";
    els.card.appendChild(el("span", "hell-kg-sort-face", u));
    els.note.textContent = "";
    els.say.textContent = t("kgSortAsk", { k: u });
    sortHud();
  }

  function sortHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.bins.setAttribute("aria-label", hint("kgSortPick"));
  }

  function answerSort(side) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    const q = g.q;
    const ok = side === q.side;
    g.inRule += 1;
    const bin = q.side ? els.right : els.left;
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += SORT_PTS * mult(g.streak);
      els.card.classList.add(side ? "is-go-right" : "is-go-left");
      lightAt(bin);
      if (host && host.sfx) host.sfx("right");
    } else {
      // The wrong side or the bar ran out: show where it goes, take 2 seconds off.
      g.streak = 0;
      g.landed[q.u] = 1;
      g.endAt -= TWIN_PENALTY;
      if (side >= 0) loseMiss(g, SORT_PTS);
      els.card.classList.add("is-wrong");
      bin.classList.remove("is-show");
      void bin.offsetWidth;
      bin.classList.add("is-show");
      const where = sortLabel(q.side ? g.rule.lb : g.rule.la);
      els.note.textContent = t("kgSortWas", { k: q.u, r: K().romajiOf(q.u), s: where });
      els.say.textContent = els.note.textContent;
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
    }
    sortHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextSort(); }, ok ? 200 : 1200);
  }

  function sortTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "sort") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endSort("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerSort(-1);
    } else {
      els.fill.style.transform = "scaleX(1)";
    }
    raf = requestAnimationFrame(sortTick);
  }

  function endSort(why) {
    if (!game || game.ended) return;
    finish("sort", game, why);
  }

  // Keys in a round: 1 / 2 / 3 pick in Twin Trouble and Word Chain, ← / → (or 1 / 2) sort.
  function gameKey(e) {
    if (!game || game.ended || e.ctrlKey || e.metaKey || e.altKey) return;
    if (game.kind === "twins") {
      twinKey(e);
      return;
    }
    const n = parseInt(e.key, 10);
    if (game.kind === "chain" && n >= 1 && n <= 3) {
      e.preventDefault();
      if (game.q && n <= game.q.choices.length) answerChain(n - 1);
    } else if (game.kind === "gap" && n >= 1 && n <= 3) {
      e.preventDefault();
      if (game.q && n <= game.q.choices.length) answerGap(n - 1);
    } else if (game.kind === "flash" && n >= 1 && n <= 3) {
      e.preventDefault();
      if (game.q && n <= game.q.choices.length) answerFlash(n - 1);
    } else if (KANJI_ONLY.indexOf(game.kind) >= 0 && n >= 1 && n <= 4) {
      e.preventDefault();
      if (game.q && n <= game.q.choices.length) answerPick(n - 1);
    } else if (EAR_GAMES.indexOf(game.kind) >= 0 && (n >= 1 && n <= 4 || String(e.key).toLowerCase() === "r")) {
      e.preventDefault();
      if (!(n >= 1)) hearEcho();
      else if (game.q && n <= game.q.choices.length) game.answer(n - 1);
    } else if (game.kind === "stones" && n >= 1 && n <= 3) {
      e.preventDefault();
      pickStone(n - 1);
    } else if (game.kind === "pop" && n >= 1 && n <= 9) {
      e.preventDefault();
      hitPop(n - 1);
    } else if (game.kind === "sort") {
      const side = e.key === "ArrowLeft" || e.key === "1" ? 0 : e.key === "ArrowRight" || e.key === "2" ? 1 : -1;
      if (side < 0) return;
      e.preventDefault();
      e.stopPropagation();
      answerSort(side);
    } else if (game.kind === "truth") {
      // ○: O, ← or 1; ✕: X, → or 2 (on the Stop button too).
      const k = String(e.key).toLowerCase();
      const yes = k === "o" || k === "arrowleft" || k === "1" ? true : k === "x" || k === "arrowright" || k === "2" ? false : null;
      if (yes === null) return;
      e.preventDefault();
      e.stopPropagation();
      answerTruth(yes);
    }
  }

  // --- True or False ----------------------------------------------------------------
  function startTruth() {
    // Kanji: a kanji word and a reading.
    const kanji = kanjiOn() && !src;
    const list = kanji ? kanjiWords(opts.all) : pool(opts.script, opts.all);
    if (list.length < (kanji ? TWIN_KANJI_MIN : MIN_POOL)) return;
    stop();
    result = null;
    game = {
      kind: "truth", pool: list, kanji: kanji, read: kanji ? kanjiRead(list) : null, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(TRUTH_MS), q: null, last: "", lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: truthHud, end: endTruth
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      card: el("p", "hell-kg-truth"),
      kana: el("span", "hell-kg-truth-kana"),
      eq: el("span", "hell-kg-truth-eq", "="),
      romaji: el("span", "hell-kg-truth-romaji"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      choices: el("div", "hell-kg-choices hell-kg-tf"),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.kana.lang = ulang();
    els.romaji.lang = game.kanji ? "ja" : "en";
    if (game.kanji) els.card.classList.add("is-kanji");
    [els.kana, els.eq, els.romaji].forEach(function (e) { els.card.appendChild(e); });
    els.card.setAttribute("aria-hidden", "true");
    root.appendChild(els.card);
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.choices.setAttribute("role", "group");
    els.choices.tabIndex = -1;
    els.yes = button("hell-kg-choice hell-kg-yes", "", function () { answerTruth(true); });
    els.no = button("hell-kg-choice hell-kg-no", "", function () { answerTruth(false); });
    [[els.yes, "○", "kgTruthYes"], [els.no, "✕", "kgTruthNo"]].forEach(function (x) {
      const mark = el("span", "hell-kg-mark", x[1]);
      mark.setAttribute("aria-hidden", "true");
      x[0].appendChild(mark);
      x[0].appendChild(el("span", "hell-kg-mark-name", t(x[2])));
      els.choices.appendChild(x[0]);
    });
    root.appendChild(els.choices);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endTruth("stop"); }));
    root.appendChild(row);
    nextTruth();
    raf = requestAnimationFrame(truthTick);
  }

  function truthHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.choices.setAttribute("aria-label", hint("kgTruthPick"));
  }

  function nextTruth() {
    const g = game;
    if (!g || g.ended) return;
    const q = g.kanji ? truthQK(g.pool, g.last) : truthQ(g.pool, g.last);
    g.last = q.u;
    g.q = { u: q.u, r: q.r, yes: q.yes, t0: now(), limit: truthMs(g.streak) + (g.kanji ? TRUTH_KANJI_EXTRA : 0) };
    g.lock = false;
    els.kana.textContent = q.u;
    els.romaji.textContent = q.r;
    els.card.className = "hell-kg-truth" + (g.kanji ? " is-kanji" : "");
    els.yes.classList.remove("is-right", "is-wrong");
    els.no.classList.remove("is-right", "is-wrong");
    els.note.textContent = "";
    els.say.textContent = t("kgTruthAsk", { k: q.u, r: q.r });
    truthHud();
    els.choices.focus({ preventScroll: true });
  }

  // yes: the player said ○ (null: the bar ran out).
  function answerTruth(yes) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    const q = g.q;
    const ok = yes === q.yes;
    const right = q.yes ? els.yes : els.no;
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (g.kanji ? TRUTH_KANJI_PTS : TRUTH_PTS) * mult(g.streak);
      g.caught[q.u] = 1;
      right.classList.add("is-right");
      els.card.classList.add("is-right");
      lightAt(right);
      if (host && host.sfx) host.sfx("right");
    } else {
      // The wrong mark or the bar ran out: say what the kana reads, take 2 seconds off.
      g.streak = 0;
      g.landed[q.u] = 1;
      g.endAt -= TWIN_PENALTY;
      if (yes !== null) loseMiss(g, g.kanji ? TRUTH_KANJI_PTS : TRUTH_PTS);
      if (yes !== null) (yes ? els.yes : els.no).classList.add("is-wrong");
      right.classList.add("is-right");
      els.card.classList.add("is-wrong");
      els.note.textContent = t("kgTruthWas", { k: q.u, r: g.kanji ? g.read[q.u] : K().romajiOf(q.u) });
      els.say.textContent = els.note.textContent;
      // ○ for another kanji's reading of this word (らいしゅう for 来... ): say where that one is used.
      if (g.kanji && yes) showTrap(els.note, pickTrap(q.u, q.r, [q.u]));
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
    }
    truthHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextTruth(); }, ok ? 260 : 1300);
  }

  function truthTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "truth") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endTruth("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerTruth(null);
    }
    raf = requestAnimationFrame(truthTick);
  }

  function endTruth(why) {
    if (!game || game.ended) return;
    finish("truth", game, why);
  }

  // --- Kana Bingo -------------------------------------------------------------------
  function startBingo() {
    // Kanji: a card of kanji words; the calls are readings.
    const kanji = kanjiOn() && !src;
    const rows = kanji ? kanjiWords(opts.all) : null;
    const list = kanji ? rows.map(function (e) { return e[0]; }) : pool(opts.script, opts.all);
    const same = kanji ? function (a, b) { return a === b; } : null;
    if (list.length < bingoMin() || !bingoCard(list, null, same)) return;
    stop();
    result = null;
    game = {
      kind: "bingo", pool: list, kanji: kanji, read: kanji ? kanjiRead(rows) : null, same: same, card: null, marked: [], lines: 0, calls: [], score: 0, streak: 0, top: 0, right: 0,
      boards: 0, bingos: 0, at: 0, t0: now(), endAt: now() + roundMs(BINGO_MS), q: null, lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: bingoHud, end: endBingo
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      call: el("p", "hell-kg-call"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      grid: el("div", "hell-kg-bingo"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.call.setAttribute("aria-hidden", "true");
    root.appendChild(els.call);
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.grid.setAttribute("role", "group");
    els.grid.addEventListener("keydown", bingoKey);
    root.appendChild(els.grid);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endBingo("stop"); }));
    root.appendChild(row);
    newCard("");
    raf = requestAnimationFrame(bingoTick);
  }

  // A new card; pre: a line said first ("Full card! ...").
  function newCard(pre) {
    const g = game;
    g.card = bingoCard(g.pool, null, g.same);
    g.marked = [];
    g.lines = 0;
    g.calls = [];
    els.grid.innerHTML = "";
    els.cells = g.card.map(function (u, i) {
      // A combined kana (きゃ) takes smaller type to fit its cell.
      const b = button("hell-kg-bcell" + (u.length > 1 ? " is-two" : "") + (u.length > 2 ? " is-word" : ""), "", function () { markBingo(i); });
      const k = el("span", "hell-kg-kana", u);
      k.lang = ulang();
      b.appendChild(k);
      b.tabIndex = i === g.at ? 0 : -1;
      els.grid.appendChild(b);
      return b;
    });
    cellLabels();
    nextCalls(pre);
    if (els.cells[g.at]) els.cells[g.at].focus({ preventScroll: true });
  }

  function cellLabels() {
    const g = game;
    els.cells.forEach(function (b, i) {
      b.setAttribute("aria-label", g.marked[i] ? t("kgBingoMarked", { k: g.card[i] }) : g.card[i]);
      b.setAttribute("aria-pressed", g.marked[i] ? "true" : "false");
      b.classList.toggle("is-marked", !!g.marked[i]);
    });
  }

  // What a cell is called by: its romaji, or a kanji word's reading.
  function callOf(g, u) { return g.kanji ? g.read[u] : K().romajiOf(u); }
  function callText(g) {
    const r = g.calls.map(function (i) { return callOf(g, g.card[i]); });
    return r.length > 1 ? t("kgBingoCall", { a: r[0], b: r[1] }) : t("kgBingoCall1", { a: r[0] });
  }

  function nextCalls(pre) {
    const g = game;
    if (!g || g.ended) return;
    g.calls = bingoCalls(g.marked, g.calls);
    g.q = { t0: now(), limit: bingoMs(g.streak) };
    g.lock = false;
    els.cells.forEach(function (b) { b.classList.remove("is-show", "is-wrong", "is-line"); });
    els.call.innerHTML = "";
    g.calls.forEach(function (i, j) {
      if (j) els.call.appendChild(el("span", "hell-kg-call-or", "·"));
      const r = el("span", "hell-kg-call-r", callOf(g, g.card[i]));
      r.lang = g.kanji ? "ja" : "en";
      els.call.appendChild(r);
    });
    els.say.textContent = (pre ? pre + " " : "") + callText(g);
    bingoHud();
  }

  function bingoHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.grid.setAttribute("aria-label", hint("kgBingoPick") + " · " + callText(game));
  }

  // Arrow keys move along the card (Home / End too); Enter or Space marks (the buttons' own click).
  function bingoKey(e) {
    const g = game;
    if (!g || g.ended || g.kind !== "bingo") return;
    const n = BINGO_SIZE;
    const i = g.at;
    const to = e.key === "ArrowLeft" ? (i % n ? i - 1 : i) : e.key === "ArrowRight" ? (i % n < n - 1 ? i + 1 : i) :
      e.key === "ArrowUp" ? (i >= n ? i - n : i) : e.key === "ArrowDown" ? (i < n * (n - 1) ? i + n : i) :
      e.key === "Home" ? 0 : e.key === "End" ? n * n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    moveAt(to);
  }
  function moveAt(i) {
    const g = game;
    g.at = i;
    els.cells.forEach(function (b, j) { b.tabIndex = j === i ? 0 : -1; });
    els.cells[i].focus({ preventScroll: true });
  }

  // i: the cell marked (-1: the bar ran out).
  function markBingo(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    if (i >= 0) {
      if (g.marked[i]) return;
      if (g.at !== i) moveAt(i);
    }
    g.lock = true;
    const ok = i >= 0 && g.calls.indexOf(i) >= 0;
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += BINGO_PTS * mult(g.streak);
      g.caught[g.card[i]] = 1;
      g.marked[i] = true;
      cellLabels();
      lightAt(els.cells[i]);
      const done = bingoDone(g.marked);
      const fresh = done.length - g.lines;
      g.lines = done.length;
      let pre = "";
      if (fresh > 0) {
        g.bingos += fresh;
        g.score += BINGO_LINE * fresh * mult(g.streak);
        done.slice(-fresh).forEach(function (l) { l.forEach(function (j) { els.cells[j].classList.add("is-line"); }); });
        pre = t("kgBingoLine");
      }
      if (host && host.sfx) host.sfx("right");
      bingoHud();
      if (g.marked.filter(Boolean).length === g.card.length) {
        g.boards += 1;
        g.score += BINGO_CLEAR;
        bingoHud();
        els.say.textContent = t("kgBingoFull");
        g.timer = setTimeout(function () { if (game === g && !g.ended) newCard(t("kgBingoFull")); }, 700);
        return;
      }
      if (pre) els.say.textContent = pre;
      g.timer = setTimeout(function () { if (game === g && !g.ended) nextCalls(pre); }, fresh > 0 ? 600 : 220);
      return;
    }
    // A kana not called, or the bar ran out: light the called ones (a wrong mark costs 2 seconds).
    g.streak = 0;
    g.calls.forEach(function (j) { els.cells[j].classList.add("is-show"); });
    if (i >= 0) {
      g.landed[g.card[i]] = 1;
      g.endAt -= TWIN_PENALTY;
      loseMiss(g, BINGO_PTS);
      els.cells[i].classList.add("is-wrong");
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
      missed();
    }
    const was = g.calls.map(function (j) { return g.card[j] + " (" + callOf(g, g.card[j]) + ")"; }).join(", ");
    els.say.textContent = t(i >= 0 ? "kgBingoWas" : "kgBingoLate", { w: was });
    bingoHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextCalls(""); }, 1200);
  }

  function bingoTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "bingo") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endBingo("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) markBingo(-1);
    }
    raf = requestAnimationFrame(bingoTick);
  }

  function endBingo(why) {
    if (!game || game.ended) return;
    finish("bingo", game, why);
  }

  // --- Kana Pop ---------------------------------------------------------------------
  function startPop() {
    // Kanji: kanji words pop up; the reading shown says which to hit.
    const kanji = kanjiOn() && !src;
    const rows = kanji ? kanjiWords(opts.all) : null;
    const list = kanji ? rows.map(function (e) { return e[0]; }) : pool(opts.script, opts.all);
    if (list.length < (kanji ? TWIN_KANJI_MIN : MIN_POOL)) return;
    stop();
    result = null;
    game = {
      kind: "pop", pool: list, kanji: kanji, read: kanji ? kanjiRead(rows) : null,
      kp: kanji ? rows.map(function (e) { return [e[0], e[1]]; }) : null, target: "", hits: 0, holes: [], nextAt: 0, lastTarget: 0, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(POP_MS), lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: popHud, end: endPop
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      find: el("p", "hell-kg-call hell-kg-pop-find"),
      field: el("div", "hell-kg-bingo hell-kg-pop"),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr"),
      pops: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.find.setAttribute("aria-hidden", "true");
    root.appendChild(els.find);
    els.field.setAttribute("role", "group");
    els.field.tabIndex = -1;
    const tap = touch();
    els.holes = [];
    for (let i = 0; i < BINGO_SIZE * BINGO_SIZE; i += 1) {
      const b = button("hell-kg-bcell hell-kg-hole", "", (function (j) { return function () { hitPop(j); }; })(i));
      if (!tap) {
        const num = el("span", "hell-kg-num", String(i + 1));
        num.setAttribute("aria-hidden", "true");
        b.appendChild(num);
      }
      const k = el("span", "hell-kg-kana", "");
      k.lang = ulang();
      b.appendChild(k);
      els.field.appendChild(b);
      els.holes.push(b);
      game.holes.push(null);
    }
    root.appendChild(els.field);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    // What pops up, said politely (a screen reader keeps up as it can).
    els.pops.setAttribute("aria-live", "polite");
    root.appendChild(els.pops);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endPop("stop"); }));
    root.appendChild(row);
    newTarget();
    game.nextAt = now() + 500;
    holeLabels();
    els.field.focus({ preventScroll: true });
    raf = requestAnimationFrame(popTick);
  }

  function newTarget() {
    const g = game;
    g.target = g.kanji ? twinKanjiPick(g.kp, g.target) : twinPick(g.pool, g.target);
    g.lastTarget = now();
    // Kana up for the old target duck down.
    g.holes = g.holes.map(function () { return null; });
    holeLabels();
    els.find.innerHTML = "";
    els.find.appendChild(el("span", "hell-kg-call-or", t("kgPopHit")));
    const r = el("span", "hell-kg-call-r", callOf(g, g.target));
    r.lang = g.kanji ? "ja" : "en";
    els.find.appendChild(r);
    els.say.textContent = t("kgPopNew", { r: callOf(g, g.target) });
    popHud();
  }

  function holeLabels() {
    const g = game;
    const tap = touch();
    els.holes.forEach(function (b, i) {
      const h = g.holes[i];
      b.querySelector(".hell-kg-kana").textContent = h ? h.u : "";
      b.classList.toggle("is-up", !!h);
      b.classList.toggle("is-two", !!h && h.u.length > 1);
      b.classList.toggle("is-word", !!h && h.u.length > 2);
      const what = h ? h.u : t("kgPopEmpty");
      b.setAttribute("aria-label", tap ? what : (i + 1) + ": " + what);
    });
  }

  function popHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.field.setAttribute("aria-label", hint("kgPopPick") + " · " + t("kgPopNew", { r: callOf(game, game.target) }));
  }

  function hitPop(i) {
    const g = game;
    if (!g || g.ended || g.lock) return;
    const h = g.holes[i];
    if (!h) return;
    const b = els.holes[i];
    g.holes[i] = null;
    if (h.u === g.target) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.hits += 1;
      g.score += (g.kanji ? POP_KANJI_PTS : POP_PTS) * mult(g.streak);
      g.caught[g.target] = 1;
      els.note.textContent = "";
      b.classList.remove("is-hit", "is-wrong");
      void b.offsetWidth;
      b.classList.add("is-hit");
      lightAt(b);
      if (host && host.sfx) host.sfx("right");
      holeLabels();
      popHud();
      if (g.hits % POP_SWITCH === 0) {
        g.lock = true;
        g.timer = setTimeout(function () {
          if (game !== g || g.ended) return;
          g.lock = false;
          newTarget();
          g.nextAt = now() + 400;
        }, 350);
      }
      return;
    }
    // A look-alike (or another kana): 2 seconds off.
    g.streak = 0;
    g.landed[g.target] = 1;
    g.endAt -= TWIN_PENALTY;
    loseMiss(g, g.kanji ? POP_KANJI_PTS : POP_PTS);
    b.classList.remove("is-hit", "is-wrong");
    void b.offsetWidth;
    b.classList.add("is-wrong");
    els.note.textContent = t("kgPopWas", { k: h.u, r: callOf(g, h.u), t: g.kanji ? callOf(g, g.target) : g.target });
    els.say.textContent = els.note.textContent;
    if (g.kanji) showTrap(els.note, pickTrap(h.u, callOf(g, g.target), [g.target]));
    missed();
    els.time.classList.remove("is-pen");
    void els.time.offsetWidth;
    els.time.classList.add("is-pen");
    holeLabels();
    popHud();
  }

  function popTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "pop") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endPop("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (!g.lock) {
      let changed = false;
      // Kana whose time is up duck down; a target that got away breaks the streak.
      g.holes.forEach(function (h, i) {
        if (h && tnow >= h.until) {
          g.holes[i] = null;
          changed = true;
          if (h.u === g.target) {
            g.streak = 0;
            els.note.textContent = t("kgPopGone", { k: h.u });
            popHud();
          }
        }
      });
      const up = g.holes.filter(Boolean).length;
      if (tnow >= g.nextAt && up < POP_MAX_UP) {
        const open = [];
        g.holes.forEach(function (h, i) { if (!h) open.push(i); });
        const i = open[Math.floor(Math.random() * open.length)];
        // The target shows at least every 1.6 seconds.
        const targetUp = g.holes.some(function (h) { return h && h.u === g.target; });
        const u = !targetUp && tnow - g.lastTarget > 1600 ? g.target : g.kanji ? popKanji(g.target, g.pool) : popKana(g.target, g.pool);
        if (u === g.target) g.lastTarget = tnow;
        g.holes[i] = { u: u, until: tnow + popUpMs(g.streak) };
        g.nextAt = tnow + popEveryMs(g.streak) * (0.7 + 0.6 * Math.random());
        els.holes[i].classList.remove("is-hit", "is-wrong");
        els.pops.textContent = (touch() ? "" : (i + 1) + ": ") + u;
        changed = true;
      }
      if (changed) holeLabels();
    }
    raf = requestAnimationFrame(popTick);
  }

  function endPop(why) {
    if (!game || game.ended) return;
    finish("pop", game, why);
  }

  // --- Fill the Gap ------------------------------------------------------------------
  function startGap() {
    // Kanji: a kanji word with one kanji missing, its reading and meaning the clue.
    const kanji = kanjiOn() && !src;
    const set = wordKind("gap") ? schoolSet() : null;
    const words = set || (kanji ? kanjiGapWords(opts.all) : tilesPool(opts.script, opts.all, "kana"));
    // Look-alikes come from the kana in play first (twinChoices fills up from the whole script).
    const list = kanji ? [] : pool(opts.script, opts.all);
    if (words.length < TILES_MIN || !(set ? src.letterGap(drawOne(set, Math.random), 2) : kanji ? gapQK(words, "", 2) : gapQ(words, list, "", 2))) return;
    stop();
    result = null;
    game = {
      kind: "gap", school: set, recent: [], words: words, list: list, kanji: kanji, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(GAP_MS), q: null, last: "", lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: gapHud, end: endGap
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      word: el("p", "hell-kg-chain-word"),
      mean: el("p", "hell-kg-chain-mean is-clue"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      choices: el("div", "hell-kg-choices"),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.word.lang = ulang();
    if (set) {
      els.pic = el("div", "hell-kg-gap-pic");
      els.pic.setAttribute("aria-hidden", "true");
      root.appendChild(els.pic);
      els.word.classList.add("is-letters");
    }
    [els.word, els.mean].forEach(function (e) { e.setAttribute("aria-hidden", "true"); root.appendChild(e); });
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.choices.setAttribute("role", "group");
    els.choices.tabIndex = -1;
    root.appendChild(els.choices);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endGap("stop"); }));
    root.appendChild(row);
    nextGap();
    raf = requestAnimationFrame(gapTick);
  }

  function gapHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.choices.setAttribute("aria-label", hint(game.school ? "pgGapWordsPick" : "kgGapPick"));
  }
  // School words: the next word and its missing letters.
  function nextLetters(g) {
    const back = cameBack(g);
    const fresh = g.words.filter(function (x) { return back ? x.w === back : g.recent.indexOf(x.w) < 0; });
    const x = drawOne(fresh.length ? fresh : g.words, Math.random);
    g.recent = g.recent.concat(x.w).slice(-Math.min(12, g.words.length >> 1));
    return src.letterGap(x, twinCount(g.streak)) || src.letterGap(x, 2);
  }

  // The word with its gap (or, filled: the missing kana lit).
  function drawGap(filled) {
    const g = game;
    const toks = gapToks(g, g.q.w);
    els.word.innerHTML = "";
    toks.forEach(function (tk, i) {
      if (src && i && !g.school) els.word.appendChild(document.createTextNode(" "));
      if (i !== g.q.i) els.word.appendChild(document.createTextNode(tk));
      else {
        els.word.appendChild(el("mark", filled ? "hell-kg-tail" : "hell-kg-gap", filled ? g.q.u : "?"));
        // An English word's comma or full stop stays in the sentence.
        if (src) els.word.appendChild(document.createTextNode(tk.slice(g.q.u.length)));
      }
    });
  }

  // A word's pieces: kana tokens, or a kanji word's characters.
  function gapToks(g, w) { return g.school ? g.q.toks : g.kanji ? Array.from(w[0]) : K().tokens(w[0]); }
  function nextGap() {
    const g = game;
    if (!g || g.ended) return;
    const q = g.school ? nextLetters(g) : g.kanji ? gapQK(g.words, g.last, twinCount(g.streak)) || gapQK(g.words, g.last, 2) :
      gapQ(g.words, g.list, g.last, twinCount(g.streak)) || gapQ(g.words, g.list, g.last, 2);
    if (!q) {
      endGap("time");
      return;
    }
    g.last = q.w[0];
    g.q = { w: q.w, i: q.i, u: q.u, choices: q.choices, toks: q.toks, t0: now(), limit: gapMs(g.streak) };
    if (g.school) els.pic.innerHTML = schoolWord(q.w[0]).svg;
    g.lock = false;
    drawGap(false);
    els.mean.textContent = g.school ? "" : g.kanji ? q.w[3] + " · " + meaning(q.w) : meaning(q.w);
    els.note.textContent = "";
    els.choices.innerHTML = "";
    els.choices.classList.toggle("is-three", q.choices.length > 2);
    const jp = host && host.lang && host.lang() === "jp";
    const tap = touch();
    q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerGap(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      const k = el("span", "hell-kg-kana", c);
      k.lang = ulang();
      b.appendChild(num);
      b.appendChild(k);
      b.setAttribute("aria-label", tap ? c : (i + 1) + (jp ? "：" : ": ") + c);
      els.choices.appendChild(b);
    });
    const toks = gapToks(g, q.w);
    const shown = toks.map(function (tk, i) { return i === q.i ? (src ? "___" + tk.slice(q.u.length) : "＿") : tk; }).join(src && !g.school ? " " : "");
    els.say.textContent = (g.school ? t("pgGapWordsSay", { w: shown, m: q.w[1] }) : g.kanji ? t("kgGapSayKanji", { w: shown, r: q.w[3], m: meaning(q.w) }) : t("kgGapSay", { w: shown, m: meaning(q.w) })) + " " +
      q.choices.map(function (c, i) { return tap ? c : (i + 1) + " " + c; }).join(jp ? "、" : ", ");
    gapHud();
    els.choices.focus({ preventScroll: true });
  }

  function answerGap(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    const q = g.q;
    const ok = i >= 0 && q.choices[i] === q.u;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    const kana = K();
    drawGap(true);
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (g.kanji ? GAP_KANJI_PTS : GAP_PTS) * mult(g.streak);
      if (g.school) schoolSays(q.w[0], "right");
      // A kanji word or an English sentence is credited (and missed) whole.
      g.caught[g.kanji || src ? q.w[0] : q.u] = 1;
      btns[i].classList.add("is-right");
      lightAt(btns[i]);
      const url = kana.wordSoundUrl ? kana.wordSoundUrl(g.kanji ? q.w[3] : q.w[0]) : "";
      if (url && host && host.playUrl && !(host.muted && host.muted())) host.playUrl(url);
      else if (host && host.sfx) host.sfx("right");
    } else {
      g.streak = 0;
      g.landed[g.kanji || src ? q.w[0] : q.u] = 1;
      if (g.school) {
        schoolSays(q.w[0], i >= 0 ? "miss" : "late");
        missedAgain(g, q.w[0]);
      }
      g.endAt -= TWIN_PENALTY;
      if (i >= 0) loseMiss(g, g.kanji ? GAP_KANJI_PTS : GAP_PTS);
      if (i >= 0) btns[i].classList.add("is-wrong");
      q.choices.forEach(function (c, j) {
        if (c === q.u) btns[j].classList.add("is-right");
        if (!g.kanji && !src) btns[j].appendChild(el("span", "hell-kg-romaji", kana.romajiOf(c)));
      });
      if (g.school) els.note.textContent = q.w[0] + (q.w[1] ? " · " + q.w[1] : "");
      else els.note.textContent = t("kgGapWas", { k: q.u, w: q.w[0], r: g.kanji ? q.w[3] : kana.wordRomaji(q.w[0]) });
      els.say.textContent = els.note.textContent;
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
    }
    gapHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextGap(); }, ok ? 550 : 1600);
  }

  function gapTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "gap") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endGap("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerGap(-1);
    }
    raf = requestAnimationFrame(gapTick);
  }

  function endGap(why) {
    if (!game || game.ended) return;
    finish("gap", game, why);
  }

  // --- Word Search ------------------------------------------------------------------
  function startSearch() {
    const words = searchWords(opts.script, opts.all);
    const list = pool(opts.script, opts.all);
    if (words.length < TILES_MIN) return;
    stop();
    result = null;
    game = {
      kind: "search", words: words, list: list, cells: [], path: [], q: null, last: "", at: 0, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(SEARCH_MS), lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: searchHud, end: endSearch
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      clue: el("p", "hell-kg-call hell-kg-search-clue"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      grid: el("div", "hell-kg-bingo hell-kg-search"),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.clue.setAttribute("aria-hidden", "true");
    root.appendChild(els.clue);
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.grid.setAttribute("role", "group");
    els.grid.addEventListener("keydown", searchKey);
    root.appendChild(els.grid);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endSearch("stop"); }));
    root.appendChild(row);
    nextSearch();
    raf = requestAnimationFrame(searchTick);
  }

  function nextSearch() {
    const g = game;
    if (!g || g.ended) return;
    const pickFrom = easy(g.words.filter(function (w) { return w[0] !== g.last || g.words.length < 2; }), function (w) { return w[0].length; });
    const w = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    const toks = K().tokens(w[0]);
    const grid = searchGrid(toks, g.list);
    g.last = w[0];
    g.q = { w: w, toks: toks, sol: grid.path, t0: now(), limit: searchMs(toks.length, g.streak) };
    g.cells = grid.cells;
    g.path = [];
    g.lock = false;
    els.grid.innerHTML = "";
    els.cells = g.cells.map(function (u, i) {
      const b = button("hell-kg-bcell hell-kg-scell" + (u.length > 1 ? " is-two" : ""), "", function () { tapSearch(i); });
      const k = el("span", "hell-kg-kana", u);
      k.lang = "ja";
      b.appendChild(k);
      b.tabIndex = i === g.at ? 0 : -1;
      els.grid.appendChild(b);
      return b;
    });
    els.clue.innerHTML = "";
    const r = el("span", "hell-kg-call-r", K().wordRomaji(w[0]));
    r.lang = "en";
    els.clue.appendChild(r);
    els.clue.appendChild(el("span", "hell-kg-call-or", meaning(w)));
    els.note.textContent = "";
    searchLabels();
    els.say.textContent = t("kgSearchAsk", { r: K().wordRomaji(w[0]), m: meaning(w) });
    searchHud();
    if (els.cells[g.at]) els.cells[g.at].focus({ preventScroll: true });
  }

  function searchLabels() {
    const g = game;
    els.cells.forEach(function (b, i) {
      const n = g.path.indexOf(i);
      b.classList.toggle("is-marked", n >= 0);
      b.setAttribute("aria-pressed", n >= 0 ? "true" : "false");
      b.setAttribute("aria-label", n >= 0 ? t("kgSearchPicked", { k: g.cells[i], n: n + 1 }) : g.cells[i]);
    });
  }

  function searchHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    if (game.q) els.grid.setAttribute("aria-label", hint("kgSearchPick") + " · " + t("kgSearchAsk", { r: K().wordRomaji(game.q.w[0]), m: meaning(game.q.w) }));
  }

  // Arrow keys move on the 4x4 grid (Home / End too); Enter or Space taps.
  function searchKey(e) {
    const g = game;
    if (!g || g.ended || g.kind !== "search") return;
    const n = SEARCH_SIZE;
    const i = g.at;
    const to = e.key === "ArrowLeft" ? (i % n ? i - 1 : i) : e.key === "ArrowRight" ? (i % n < n - 1 ? i + 1 : i) :
      e.key === "ArrowUp" ? (i >= n ? i - n : i) : e.key === "ArrowDown" ? (i < n * (n - 1) ? i + n : i) :
      e.key === "Home" ? 0 : e.key === "End" ? n * n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    searchAt(to);
  }
  function searchAt(i) {
    const g = game;
    g.at = i;
    els.cells.forEach(function (b, j) { b.tabIndex = j === i ? 0 : -1; });
    els.cells[i].focus({ preventScroll: true });
  }

  function tapSearch(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    if (g.at !== i) searchAt(i);
    const q = g.q;
    const last = g.path[g.path.length - 1];
    if (g.path.indexOf(i) >= 0) {
      // The last kana again takes it back.
      if (i === last) {
        g.path.pop();
        searchLabels();
        els.say.textContent = t("kgSearchBack", { k: g.cells[i] });
      }
      return;
    }
    const want = q.toks[g.path.length];
    if (g.cells[i] === want && (last === undefined || searchAdj(last, i))) {
      g.path.push(i);
      searchLabels();
      if (g.path.length < q.toks.length) {
        els.say.textContent = t("kgSearchPicked", { k: g.cells[i], n: g.path.length });
        return;
      }
      g.lock = true;
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (SEARCH_PTS + SEARCH_PER * q.toks.length) * mult(g.streak);
      q.toks.forEach(function (u) { g.caught[u] = 1; });
      g.path.forEach(function (c) { els.cells[c].classList.add("is-line"); });
      lightAt(els.cells[i]);
      if (host && host.playUrl && !(host.muted && host.muted())) host.playUrl(K().wordSoundUrl(q.w[0]));
      else if (host && host.sfx) host.sfx("right");
      els.say.textContent = t("kgSearchFound", { w: q.w[0] });
      searchHud();
      g.timer = setTimeout(function () { if (game === g && !g.ended) nextSearch(); }, 550);
      return;
    }
    // Not the next kana, or not next to the last: 2 seconds off, start the word again.
    g.streak = 0;
    g.landed[want] = 1;
    g.endAt -= TWIN_PENALTY;
    loseMiss(g, SEARCH_PTS);
    const b = els.cells[i];
    b.classList.remove("is-wrong");
    void b.offsetWidth;
    b.classList.add("is-wrong");
    g.path = [];
    searchLabels();
    els.note.textContent = t("kgSearchWrong", { k: want, r: K().romajiOf(want) });
    els.say.textContent = els.note.textContent;
    missed();
    els.time.classList.remove("is-pen");
    void els.time.offsetWidth;
    els.time.classList.add("is-pen");
    searchHud();
  }

  function searchTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "search") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endSearch("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) {
        // Too slow: show where the word was, then the next one.
        g.lock = true;
        g.streak = 0;
        g.q.sol.forEach(function (c) { els.cells[c].classList.add("is-show"); });
        els.note.textContent = t("kgSearchWas", { w: g.q.w[0], r: K().wordRomaji(g.q.w[0]) });
        els.say.textContent = els.note.textContent;
        searchHud();
        g.timer = setTimeout(function () { if (game === g && !g.ended) nextSearch(); }, 1500);
      }
    }
    raf = requestAnimationFrame(searchTick);
  }

  function endSearch(why) {
    if (!game || game.ended) return;
    finish("search", game, why);
  }

  // --- Flash Read -------------------------------------------------------------------
  function flashWords(script, all) {
    return tilesPool(script, all, "kana").filter(function (w) { return w[1] && w[2]; });
  }
  function startFlash() {
    // Kanji: kanji words flash ([word, en, kr, reading]).
    const kanji = kanjiOn() && !src;
    const words = kanji ? kanjiFlashWords(opts.all) : flashWords(opts.script, opts.all);
    if (words.length < TILES_MIN || !flashQ(words, "", 2)) return;
    stop();
    result = null;
    game = {
      kind: "flash", words: words, kanji: kanji, q: null, last: "", score: 0, streak: 0, top: 0, right: 0,
      t0: now(), endAt: now() + roundMs(FLASH_MS), lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: flashHud, end: endFlash
    };
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      word: el("p", "hell-kg-chain-word hell-kg-flash"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      choices: el("div", "hell-kg-choices is-list is-mean"),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.word.lang = ulang();
    els.word.setAttribute("aria-hidden", "true");
    root.appendChild(els.word);
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.choices.setAttribute("role", "group");
    els.choices.tabIndex = -1;
    root.appendChild(els.choices);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endFlash("stop"); }));
    root.appendChild(row);
    nextFlash();
    raf = requestAnimationFrame(flashTick);
  }

  function flashHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.choices.setAttribute("aria-label", hint("kgFlashPick"));
  }

  function nextFlash() {
    const g = game;
    if (!g || g.ended) return;
    const q = flashQ(g.words, g.last, twinCount(g.streak)) || flashQ(g.words, g.last, 2);
    g.last = q.w[0];
    g.q = { w: q.w, choices: q.choices, t0: now(), show: flashShowMs(g.streak), limit: flashMs(g.streak), hidden: false };
    g.lock = false;
    els.word.textContent = q.w[0];
    els.word.classList.remove("is-hidden");
    els.note.textContent = "";
    els.choices.innerHTML = "";
    const jp = host && host.lang && host.lang() === "jp";
    const tap = touch();
    q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerFlash(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      b.appendChild(num);
      b.appendChild(el("span", "hell-kg-mean-txt", meaning(c)));
      b.setAttribute("aria-label", tap ? meaning(c) : (i + 1) + (jp ? "：" : ": ") + meaning(c));
      els.choices.appendChild(b);
    });
    els.say.textContent = t("kgFlashAsk", { w: q.w[0] }) + " " +
      q.choices.map(function (c, i) { return tap ? meaning(c) : (i + 1) + " " + meaning(c); }).join(jp ? "、" : ", ");
    flashHud();
    els.choices.focus({ preventScroll: true });
  }

  function answerFlash(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    const q = g.q;
    const ok = i >= 0 && q.choices[i] === q.w;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    const kana = K();
    els.word.textContent = q.w[0];
    els.word.classList.remove("is-hidden");
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (g.kanji ? FLASH_KANJI_PTS : FLASH_PTS) * mult(g.streak);
      if (g.kanji) g.caught[q.w[0]] = 1;
      else kana.tokens(q.w[0]).forEach(function (u) { if (kana.UNITS[u]) g.caught[u] = 1; });
      btns[i].classList.add("is-right");
      lightAt(btns[i]);
      const url = kana.wordSoundUrl ? kana.wordSoundUrl(g.kanji ? q.w[3] : q.w[0]) : "";
      if (url && host && host.playUrl && !(host.muted && host.muted())) host.playUrl(url);
      else if (host && host.sfx) host.sfx("right");
    } else {
      g.streak = 0;
      if (g.kanji) g.landed[q.w[0]] = 1;
      g.endAt -= TWIN_PENALTY;
      if (i >= 0) loseMiss(g, g.kanji ? FLASH_KANJI_PTS : FLASH_PTS);
      if (i >= 0) btns[i].classList.add("is-wrong");
      q.choices.forEach(function (c, j) { if (c === q.w) btns[j].classList.add("is-right"); });
      els.note.textContent = t("kgFlashWas", { w: q.w[0], r: g.kanji ? q.w[3] : kana.wordRomaji(q.w[0]), m: meaning(q.w) });
      els.say.textContent = els.note.textContent;
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
    }
    flashHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextFlash(); }, ok ? 500 : 1700);
  }

  function flashTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "flash") return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endFlash("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      // The word hides after its flash.
      if (!g.q.hidden && tnow - g.q.t0 >= g.q.show) {
        g.q.hidden = true;
        els.word.textContent = "?";
        els.word.classList.add("is-hidden");
      }
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerFlash(-1);
    }
    raf = requestAnimationFrame(flashTick);
  }

  function endFlash(why) {
    if (!game || game.ended) return;
    finish("flash", game, why);
  }

  // --- Kanji Math, Odd One Out, Sentence Fill ---------------------------------------
  // One runner for the three kanji-only games: a question on top, a bar, 2 to 4 choices (keys 1-4 or
  // a tap), a note after a miss (2 seconds off). Each kind makes its questions (pickMake).
  function startPick(kind) {
    const rows = kanjiPool(opts.all);
    const g0 = { kind: kind, rows: rows, words: rows.map(function (e) { return e[0]; }), nums: kind === "math" ? mathNums(opts.all) : null, last: "", streak: 0 };
    if (!kanjiReady(kind, opts.all) || !pickMake(g0)) return;
    stop();
    result = null;
    const ms = kind === "math" ? MATH_MS : kind === "odd" ? ODD_MS : SENT_MS;
    game = Object.assign(g0, {
      kanji: true, score: 0, top: 0, right: 0, t0: now(), endAt: now() + roundMs(ms), q: null, lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: pickHud, end: function (why) { endPick(why); }
    });
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = {
      score: el("span", "hell-kg-score"),
      streak: el("span", "hell-kg-streak"),
      time: el("span", "hell-kg-time"),
      word: el("p", "hell-kg-chain-word hell-kg-pick-q hell-kg-pick-" + kind),
      sub: el("p", "hell-kg-chain-mean"),
      bar: el("div", "hell-kg-qbar"),
      fill: el("span"),
      choices: el("div", "hell-kg-choices" + (kind === "odd" ? " is-four" : "")),
      note: el("p", "hell-kg-sort-note"),
      say: el("p", "hell-kana-sr")
    };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.word.lang = "ja";
    [els.word, els.sub].forEach(function (e) { e.setAttribute("aria-hidden", "true"); root.appendChild(e); });
    els.bar.setAttribute("aria-hidden", "true");
    els.bar.appendChild(els.fill);
    root.appendChild(els.bar);
    els.choices.setAttribute("role", "group");
    els.choices.tabIndex = -1;
    root.appendChild(els.choices);
    root.appendChild(els.note);
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { endPick("stop"); }));
    root.appendChild(row);
    nextPick();
    raf = requestAnimationFrame(pickTick);
  }
  // The next question of g's kind: { show(el, done), sub, say, choices: [text], right, credit, was, limit, key }.
  function pickMake(g) {
    const n = twinCount(g.streak);
    if (g.kind === "math") {
      const q = mathQ(g.nums, g.last, n) || mathQ(g.nums, g.last, 2);
      if (!q) return null;
      const sym = { "+": "＋", "-": "−", "×": "×" }[q.op];
      const line = kanjiNum(q.a) + " " + sym + " " + kanjiNum(q.b) + " ＝ ";
      const used = Array.from(kanjiNum(q.a) + kanjiNum(q.b) + kanjiNum(q.c)).filter(function (c) { return NUM_KANJI[c]; });
      return {
        key: q.key, limit: mathMs(g.streak),
        show: function (e, done) { e.textContent = line + (done ? kanjiNum(q.c) : "？"); },
        sub: "", say: t("kgMathAsk", { q: line + "？" }),
        choices: q.choices.map(kanjiNum), right: q.choices.indexOf(q.c), credit: used,
        was: t("kgMathWas", { q: line + kanjiNum(q.c), n: q.a + " " + q.op.replace("-", "−") + " " + q.b + " = " + q.c })
      };
    }
    if (g.kind === "odd") {
      const q = oddQ(g.words, g.last);
      if (!q) return null;
      return {
        key: q.kind, limit: oddMs(g.streak),
        show: function (e) { e.textContent = t("kgOddAsk"); },
        sub: "", say: t("kgOddAsk"),
        choices: q.words, right: q.words.indexOf(q.odd), credit: q.words,
        was: t("kgOddWas", { w: q.odd, k: t("kgKind_" + q.kind), o: t("kgKind_" + kindOf(q.odd)) })
      };
    }
    const q = sentQ(g.rows, g.last, n) || sentQ(g.rows, g.last, 2);
    if (!q) return null;
    const lang = host && host.lang ? host.lang() : "en";
    const tr = lang === "kr" ? q.ex.kr || q.ex.en : q.ex.en;
    const plain = q.ex.ja.replace(/\[[^\]]*\]/g, "");
    return {
      key: q.w[0], limit: sentMs(g.streak),
      show: function (e, done) { drawSentence(e, q.ex.ja, q.w[0], done, q.choices); },
      sub: tr, say: t("kgSentAsk", { s: plain.replace(q.w[0], "＿"), r: q.ex.reading || q.w[1], m: tr }),
      choices: q.choices, right: q.choices.indexOf(q.w[0]), credit: [q.w[0]], reading: q.ex.reading || q.w[1],
      was: t("kgSentWas", { w: q.w[0], r: q.ex.reading || q.w[1], s: plain })
    };
  }
  // A sentence with furigana (word[reading]) as ruby; the answer's place shows ？ under its reading
  // (or, done, the word lit). The place is as wide as the longest choice and its reading (furigana
  // are half size), the same before and after, so its width says nothing about which is right and
  // the reading sits over it without spilling.
  function drawSentence(e, ja, word, done, choices) {
    e.innerHTML = "";
    const re = /([㐀-鿿豈-﫿々]+)\[([^\]]+)\]/g;
    let at = 0;
    let m;
    let gap = false;
    while ((m = re.exec(ja))) {
      if (m.index > at) e.appendChild(document.createTextNode(ja.slice(at, m.index)));
      const r = el("ruby", "");
      const isGap = !gap && m[1].slice(-word.length) === word;
      if (isGap) {
        gap = true;
        const pre = m[1].slice(0, m[1].length - word.length);
        if (pre) e.appendChild(document.createTextNode(pre));
        const slot = el("mark", "hell-kg-sent-slot " + (done ? "hell-kg-tail" : "hell-kg-gap"), done ? word : "？");
        const longest = Math.max.apply(null, (choices || [word]).map(function (c) { return Array.from(c).length; }));
        slot.style.width = (Math.max(longest, Math.ceil(Array.from(m[2]).length / 2)) + 0.8) + "em";
        r.appendChild(slot);
      } else r.appendChild(document.createTextNode(m[1]));
      r.appendChild(el("rt", "", m[2]));
      e.appendChild(r);
      at = m.index + m[0].length;
    }
    if (at < ja.length) e.appendChild(document.createTextNode(ja.slice(at)));
  }
  function pickHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
    els.choices.setAttribute("aria-label", hint("kgPickPick"));
  }
  function nextPick() {
    const g = game;
    if (!g || g.ended) return;
    const q = pickMake(g);
    if (!q) {
      endPick("time");
      return;
    }
    g.last = q.key;
    g.q = Object.assign(q, { t0: now() });
    g.lock = false;
    q.show(els.word, false);
    els.sub.textContent = q.sub;
    els.sub.hidden = !q.sub;
    els.note.textContent = "";
    els.choices.innerHTML = "";
    els.choices.classList.toggle("is-three", q.choices.length === 3);
    const jp = host && host.lang && host.lang() === "jp";
    const tap = touch();
    const longest = Math.max.apply(null, q.choices.map(function (c) { return Array.from(c).length; }));
    els.choices.classList.toggle("is-word", longest === 2);
    els.choices.classList.toggle("is-word3", longest > 2);
    q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerPick(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      const k = el("span", "hell-kg-kana", c);
      k.lang = "ja";
      b.appendChild(num);
      b.appendChild(k);
      b.setAttribute("aria-label", tap ? c : (i + 1) + (jp ? "：" : ": ") + c);
      els.choices.appendChild(b);
    });
    els.say.textContent = q.say + " " + q.choices.map(function (c, i) { return tap ? c : (i + 1) + " " + c; }).join(jp ? "、" : ", ");
    pickHud();
    els.choices.focus({ preventScroll: true });
  }
  function answerPick(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q || KANJI_ONLY.indexOf(g.kind) < 0) return;
    g.lock = true;
    const q = g.q;
    const ok = i === q.right;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    q.show(els.word, true);
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += (g.kind === "math" ? MATH_PTS : g.kind === "odd" ? ODD_PTS : SENT_PTS) * mult(g.streak);
      q.credit.forEach(function (w) { g.caught[w] = 1; });
      btns[i].classList.add("is-right");
      lightAt(btns[i]);
      if (host && host.sfx) host.sfx("right");
    } else {
      g.streak = 0;
      g.endAt -= TWIN_PENALTY;
      if (i >= 0) loseMiss(g, g.kind === "math" ? MATH_PTS : g.kind === "odd" ? ODD_PTS : SENT_PTS);
      q.credit.forEach(function (w) { g.landed[w] = 1; });
      if (i >= 0) btns[i].classList.add("is-wrong");
      if (btns[q.right]) btns[q.right].classList.add("is-right");
      els.note.textContent = q.was;
      els.say.textContent = q.was;
      // Sentence Fill: a word picked for a reading that is one of its misreads.
      if (q.reading && i >= 0) showTrap(els.note, pickTrap(q.choices[i], q.reading, q.choices));
      missed();
      els.time.classList.remove("is-pen");
      void els.time.offsetWidth;
      els.time.classList.add("is-pen");
    }
    pickHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextPick(); }, ok ? 450 : 1800);
  }
  function pickTick() {
    const g = game;
    if (!g || g.ended || KANJI_ONLY.indexOf(g.kind) < 0) return;
    const tnow = now();
    const left = g.endAt - tnow;
    if (left <= 0) {
      endPick("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    if (g.q && !g.lock) {
      const f = Math.max(0, 1 - (tnow - g.q.t0) / g.q.limit);
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) answerPick(-1);
    }
    raf = requestAnimationFrame(pickTick);
  }
  function endPick(why) {
    if (!game || game.ended) return;
    // The credit only counts kanji words of the list (the numbers of a sum are list words too).
    Object.keys(game.caught).forEach(function (w) { if (!kanjiPool(EVERY).some(function (e) { return e[0] === w; })) delete game.caught[w]; });
    finish(game.kind, game, why);
  }

  // --- Echo Lanterns: listening ---------------------------------------------------
  // A kana, a word or (kanji mode) a kanji word is spoken; the lanterns are what it could have been.
  // Only sounds with a baked clip are asked. The question's bar starts when the sound does.
  function startEcho() {
    const kanji = kanjiOn() && !src;
    const set = echoSet(opts.script, opts.all, kanji);
    if (!echoQ(set, "", 3)) return;
    if (!canHear()) return;
    stop();
    result = null;
    const g = game = {
      kind: "echo", set: set, kanji: kanji, q: null, last: "", bad: {}, fails: 0, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), seen: now(), endAt: now() + roundMs(ECHO_MS), lock: true, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: echoHud, end: endEcho, next: nextEcho, answer: answerEcho
    };
    earPanel("is-lanterns");
    echoHud();
    // The first sound waits until the scene has settled.
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextEcho(); }, 500);
    raf = requestAnimationFrame(echoTick);
  }
  // The middle of a listening game: the speaker (it turns the sound on when that is off), the bar, the answers.
  function earPanel(cls) {
    roundPanel(function () {
      els.say2 = button("hell-kg-hear", "", function () {
        if (!canHear() && host && host.unmute) host.unmute();
        else hearEcho();
        els.choices.focus({ preventScroll: true });
      });
      els.say2.appendChild(el("span", "hell-kg-hear-ic"));
      els.hearTxt = els.say2.appendChild(el("span", "hell-kg-hear-txt", hint("kgEchoAgain")));
      root.appendChild(els.say2);
      els.bar = el("div", "hell-kg-qbar");
      els.fill = el("span");
      els.bar.setAttribute("aria-hidden", "true");
      els.bar.appendChild(els.fill);
      root.appendChild(els.bar);
      els.choices = el("div", "hell-kg-choices " + cls);
      els.choices.setAttribute("role", "group");
      els.choices.tabIndex = -1;
      root.appendChild(els.choices);
    });
  }

  // The score line, the game's own middle (mid), a note, a screen reader's line and Stop.
  function roundPanel(mid, more) {
    root.innerHTML = "";
    const hud = el("div", "hell-kg-hud");
    els = { score: el("span", "hell-kg-score"), streak: el("span", "hell-kg-streak"), time: el("span", "hell-kg-time") };
    els.time.setAttribute("aria-hidden", "true");
    [els.score, els.streak, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    mid();
    els.note = el("p", "hell-kg-sort-note");
    root.appendChild(els.note);
    els.say = el("p", "hell-kana-sr");
    els.say.setAttribute("aria-live", "assertive");
    root.appendChild(els.say);
    const row = el("div", "hell-kg-actions");
    (more || []).forEach(function (b) { row.appendChild(b); });
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { if (game) game.end("stop"); }));
    root.appendChild(row);
  }
  // Score and streak, for the games that need no more on their score line.
  function plainHud() {
    if (!game || !els) return;
    els.score.textContent = scoreText(game.score);
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    streakLook();
  }
  // The round's clock. False when the time is up (the round has ended).
  function clock(g, tnow) {
    const left = g.endAt - tnow;
    if (left <= 0) {
      g.end("time");
      return false;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    return true;
  }
  // A miss: the streak goes, 2 seconds go, and a wrong pick (not a timeout) also costs points.
  function roundMiss(g, pts) {
    g.streak = 0;
    g.endAt -= TWIN_PENALTY;
    if (pts) loseMiss(g, pts);
    els.time.classList.remove("is-pen");
    void els.time.offsetWidth;
    els.time.classList.add("is-pen");
  }

  function echoHud() {
    if (!game || !els) return;
    plainHud();
    els.choices.setAttribute("aria-label", hint("kgEchoPick"));
  }

  function nextEcho() {
    const g = game;
    if (!g || g.ended) return;
    const n = echoCount(g.streak);
    let q = null;
    for (let i = 0; i < 12 && !q; i += 1) {
      const x = echoQ(g.set, g.last, n) || echoQ(g.set, g.last, 3);
      if (x && !g.bad[x.url]) q = x;
    }
    if (!q) {
      endEcho("time");
      return;
    }
    g.last = q.right;
    q.limit = echoMs(g.streak) + (q.word ? ECHO_WORD_EXTRA : 0);
    q.t0 = 0;
    g.q = q;
    g.lock = false;
    els.note.textContent = "";
    els.fill.style.transform = "scaleX(1)";
    els.bar.classList.remove("is-low");
    els.choices.innerHTML = "";
    els.choices.style.setProperty("--n", q.choices.length);
    els.choices.classList.toggle("is-words", q.word);
    const jp = hostLang() === "jp";
    q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerEcho(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      b.appendChild(num);
      const k = el("span", "hell-kg-kana", c.t);
      k.lang = "ja";
      b.appendChild(k);
      b.setAttribute("aria-label", touch() ? c.t : (i + 1) + (jp ? "：" : ": ") + c.t);
      els.choices.appendChild(b);
    });
    // The choices are not read out over the sound: Tab or the arrows read them.
    echoHud();
    els.choices.focus({ preventScroll: true });
    hearEcho();
  }

  // Plays the question's clip (both listening games). The bar starts with the first sound; a clip that cannot be fetched
  // is dropped from the round and another question comes, at no cost.
  function hearEcho() {
    const g = game;
    if (!g || g.ended || !g.q || g.lock) return;
    const q = g.q;
    if (!canHear()) return;
    // Asked again while it still loads: the new request cancels the old one, which then answers 0.
    // Only the newest one can say that the sound is not to be had.
    const ask = q.asks = (q.asks || 0) + 1;
    const p = host && host.playUrl ? host.playUrl(q.url) : null;
    const go = function (sec) {
      if (game !== g || g.ended || g.q !== q || !sec && ask !== q.asks) return;
      if (!sec) {
        if (!canHear() || q.t0) return;
        g.bad[q.url] = 1;
        g.fails += 1;
        if (g.fails >= 5) g.end("time");
        else g.next();
        return;
      }
      g.fails = 0;
      if (!q.t0) q.t0 = now();
      const b = els.say2.querySelector(".hell-kg-hear-ic").getBoundingClientRect();
      if (ST() && ST().chime) ST().chime(b.left + b.width / 2, b.top + b.height / 2);
      els.say2.classList.remove("is-saying");
      void els.say2.offsetWidth;
      els.say2.classList.add("is-saying");
    };
    if (p && typeof p.then === "function") p.then(go, function () { go(0); });
    else go(1);
  }

  function answerEcho(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q || (i >= 0 && !g.q.t0)) return;
    g.lock = true;
    const q = g.q;
    const pick = i >= 0 ? q.choices[i] : null;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    const ok = !!pick && pick.t === q.right;
    const pts = g.kanji ? ECHO_KANJI_PTS : q.word ? ECHO_WORD_PTS : ECHO_PTS;
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += pts * mult(g.streak);
      q.units.forEach(function (u) { g.caught[u] = 1; });
      btns[i].classList.add("is-right");
      lightAt(btns[i]);
      if (host && host.sfx) host.sfx("right");
    } else {
      roundMiss(g, pick ? pts : 0);
      // The kana the wrong lantern changed, or the word's own.
      (pick && pick.u ? [pick.u] : q.units).forEach(function (u) { g.landed[u] = 1; g.slipped[u] = 1; });
      if (pick) btns[i].classList.add("is-wrong");
      q.choices.forEach(function (c, j) { if (c.t === q.right) btns[j].classList.add("is-right"); });
      els.note.textContent = t("kgEchoWas", { w: q.right, r: q.read });
      els.say.textContent = els.note.textContent;
      showTrap(els.note, pick ? echoTip(pick, q) : "");
      missed();
    }
    echoHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextEcho(); }, ok ? 450 : 1900);
  }
  // The rule behind a wrong pick, once the answer is on show.
  function echoTip(pick, q) {
    if (q.kanji) return pickTrap(pick.t, q.reading, [q.right]);
    const key = { long: "kgEarTipLong", tsu: "kgEarTipTsu", voice: "kgEarTipVoice", hiss: "kgEarTipHiss", start: "kgEarTipStart", look: "kgEarTipLook" }[pick.why];
    return key ? t(key) : "";
  }

  function echoTick() {
    const g = game;
    if (!g || g.ended || !g.answer) return;
    const tnow = now();
    const dt = Math.max(0, tnow - g.seen);
    g.seen = tnow;
    // Muted in the middle of a round: the clocks stand still and the line says why.
    const deaf = !canHear();
    if (deaf !== !!g.deaf) {
      g.deaf = deaf;
      els.say2.disabled = deaf && !(host && host.unmute);
      els.hearTxt.textContent = deaf && host && host.unmute ? t("kgEchoUnmute") : hint("kgEchoAgain");
      if (!g.lock || deaf) els.note.textContent = deaf ? t("kgEchoMuted") : "";
      if (!deaf) hearEcho();
    }
    const waits = deaf || (g.q && !g.q.t0);
    if (waits) {
      g.endAt += dt;
      if (g.q && g.q.t0) g.q.t0 += dt;
    }
    if (!clock(g, tnow)) return;
    if (g.q && g.q.t0 && !g.lock) {
      const f = Math.max(0, Math.min(1, 1 - (tnow - g.q.t0) / g.q.limit));
      els.fill.style.transform = "scaleX(" + f.toFixed(3) + ")";
      els.bar.classList.toggle("is-low", f < 0.3);
      if (f <= 0) g.answer(-1);
    }
    raf = requestAnimationFrame(echoTick);
  }

  function endEcho(why) {
    if (!game || game.ended) return;
    if (host && host.stopUrl) host.stopUrl();
    finish(game.kind, game, why);
  }

  // --- Listen & Look: a word is spoken, its picture is tapped --------------------------
  // Runs on Echo Lanterns' sound and clocks (hearEcho, echoTick).
  function startListen() {
    const set = listenSet();
    if (!canHear() || !listenQ(set, [], 3, 0)) return;
    stop();
    result = null;
    const g = game = {
      kind: "listen", school: src ? set : null, set: set, q: null, recent: [], bad: {}, fails: 0, score: 0, streak: 0, top: 0, right: 0,
      t0: now(), seen: now(), endAt: now() + roundMs(LISTEN_MS), lock: true, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: listenHud, end: endEcho, next: nextListen, answer: answerListen
    };
    earPanel("is-pics");
    listenHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextListen(); }, 500);
    raf = requestAnimationFrame(echoTick);
  }
  function listenHud() {
    if (!game || !els) return;
    plainHud();
    els.choices.setAttribute("aria-label", hint("kgListenPick"));
  }
  function nextListen() {
    const g = game;
    if (!g || g.ended) return;
    const set = g.set.filter(function (x) { return !g.bad[x.url]; });
    const q = listenQ(set, g.recent, listenCount(g.streak), listenNear(g.streak), null, g.school ? cameBack(g) : "") || listenQ(set, [], 3, 0);
    if (!q) {
      g.end("time");
      return;
    }
    g.recent = g.recent.concat(q.choices[q.right].w).slice(-(g.school ? Math.min(12, set.length >> 1) : 12));
    q.limit = listenMs(g.streak);
    q.t0 = 0;
    g.q = q;
    g.lock = false;
    els.note.textContent = "";
    els.fill.style.transform = "scaleX(1)";
    els.bar.classList.remove("is-low");
    els.choices.innerHTML = "";
    els.choices.style.setProperty("--n", q.choices.length);
    const jp = hostLang() === "jp";
    q.choices.forEach(function (c, i) {
      const b = button("hell-kg-choice", "", function () { answerListen(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      b.appendChild(num);
      b.appendChild(el("span", "hell-kg-pic")).innerHTML = c.svg;
      // What the picture shows, in the player's language.
      const name = src ? c.mean || c.w : jp ? c.w : listenMeaning(c);
      b.setAttribute("aria-label", touch() ? name : (i + 1) + (jp ? "：" : ": ") + name);
      els.choices.appendChild(b);
    });
    listenHud();
    els.choices.focus({ preventScroll: true });
    hearEcho();
  }
  function answerListen(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q || (i >= 0 && (!g.q.t0 || !g.q.choices[i]))) return;
    g.lock = true;
    const q = g.q, a = q.choices[q.right], ok = i === q.right;
    const btns = els.choices.querySelectorAll(".hell-kg-choice");
    const means = listenMeaning(a);
    btns[q.right].classList.add("is-right");
    if (g.school) {
      schoolSays(a.w, ok ? "right" : i >= 0 ? "miss" : "late");
      if (!ok) missedAgain(g, a.w);
    }
    if (ok) {
      g.right += 1;
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += LISTEN_PTS * mult(g.streak);
      lightAt(btns[i]);
      if (host && host.sfx) host.sfx("right");
      els.note.textContent = a.w + (means ? " · " + means : "");
    } else {
      roundMiss(g, i >= 0 ? LISTEN_PTS : 0);
      g.landed[a.w] = 1;
      if (i >= 0) btns[i].classList.add("is-wrong");
      els.note.textContent = src ? a.w + (means ? " · " + means : "") : t("kgEchoWas", { w: a.w, r: a.rom }) + (means && means.toLowerCase() !== a.rom ? " " + means.charAt(0).toUpperCase() + means.slice(1) + "." : "");
      els.say.textContent = els.note.textContent;
      missed();
      // The word once more, over its picture.
      setTimeout(function () {
        if (game === g && !g.ended && g.q === q && canHear() && host && host.playUrl) host.playUrl(q.url);
      }, 450);
    }
    listenHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextListen(); }, ok ? 700 : 2400);
  }

  // --- Brush Lantern: writing -------------------------------------------------------
  // A sound is named; its hiragana is traced stroke by stroke on a paper lantern, in order and from
  // the dot. Small wobbles are fine and a lifted brush may go on where it stopped. A stroke begun at
  // the wrong end or out of order, or a brush that clearly leaves the line, costs the streak only.
  // Arrow keys draw too: each press inks the stroke as far as its next turn.
  // calm: Practise these (a list of kana, no clock, no score).
  function startBrush(back, units) {
    if (back ? back.brushLv : brushKanji()) return startBrushKanji(back, units);
    const calm = !!units;
    const list = calm ? units : brushPool(opts.all);
    if (!calm && list.length < MIN_POOL) return;
    if (calm) result = null;
    else {
      stop();
      result = null;
    }
    const g = game = {
      kind: "brush", pool: list, calm: calm, back: back, queue: calm ? shuffle(list) : [], total: list.length, done: 0,
      q: null, last: "", score: 0, streak: 0, top: 0, right: 0, t0: now(), endAt: now() + roundMs(BRUSH_MS), lock: false, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: brushHud, end: calm ? endPractise : endBrush
    };
    roundPanel(function () {
      els.ask = el("p", "hell-kg-chain-word hell-kg-brush-ask");
      root.appendChild(els.ask);
      els.pad = el("div", "hell-kg-pad");
      els.pad.tabIndex = 0;
      els.pad.setAttribute("role", "group");
      els.pad.innerHTML = '<svg viewBox="-9 -9 118 118" aria-hidden="true" focusable="false"><g class="p-ghost"></g><g class="p-way"></g><g class="p-ink"></g><g class="p-dot"></g></svg>';
      els.svg = els.pad.firstChild;
      els.pad.addEventListener("pointerdown", brushOn);
      els.pad.addEventListener("pointermove", brushOver);
      ["pointerup", "pointercancel"].forEach(function (k) { els.pad.addEventListener(k, brushOff); });
      els.pad.addEventListener("keydown", brushKey);
      root.appendChild(els.pad);
    }, [button("quiz-btn hell-kg-skip", t("kgTilesSkip"), skipBrush)]);
    if (calm) els.time.hidden = els.streak.hidden = true;
    nextBrush();
    if (!calm) raf = requestAnimationFrame(brushTick);
    return g;
  }

  function brushHud() {
    const g = game;
    if (!g || !els) return;
    if (g.calm) {
      els.score.textContent = t("kgPracHud", { n: Math.min(g.total, g.done + 1), m: g.total });
      return;
    }
    plainHud();
  }

  function nextBrush() {
    const g = game;
    if (!g || g.ended) return;
    if (g.calm && !g.queue.length) {
      endPractise("done");
      return;
    }
    const rest = g.pool.filter(function (u) { return u !== g.last; });
    const some = easy(rest, function (x) { return brushPaths(x).length; });
    const u = g.calm ? g.queue.shift() : some[Math.floor(Math.random() * some.length)];
    g.last = u;
    g.q = { u: u, paths: brushPaths(u), si: 0, at: 0, pen: null, id: null, slips: 0 };
    g.lock = false;
    els.ask.textContent = t("kgBrushAsk", { r: K().romajiOf(u) });
    els.note.textContent = "";
    els.pad.classList.remove("is-lit", "is-shown");
    drawBrush();
    sayBrush(true);
    brushHud();
    els.pad.focus({ preventScroll: true });
  }

  function sayBrush(fresh) {
    const q = game.q;
    const line = t("kgBrushStroke", { n: q.si + 1, m: q.paths.length });
    els.pad.setAttribute("aria-label", t("kgBrushAsk", { r: K().romajiOf(q.u) }) + " " + line + " " + hint("kgBrushPad"));
    els.say.textContent = (fresh ? t("kgBrushAsk", { r: K().romajiOf(q.u) }) + " " : "") + line;
  }

  function brushD(path, from, to) {
    let d = "M" + path[from].map(r1).join(" ");
    for (let i = from + 1; i <= to; i += 1) d += "L" + path[i].map(r1).join(" ");
    return d;
  }
  function r1(v) { return Math.round(v * 10) / 10; }

  // The paper: the whole kana faintly, the stroke to draw a little darker with small arrows (gone
  // from ×3 on, back after a slip), the ink so far, and the numbered dot where the brush goes down.
  function drawBrush() {
    const g = game, q = g.q;
    const G = function (c) { return els.svg.querySelector("." + c); };
    G("p-ghost").innerHTML = q.paths.map(function (p, i) {
      return i < q.si ? "" : '<path class="' + (i === q.si ? "is-now" : "") + '" d="' + brushD(p, 0, p.length - 1) + '"/>';
    }).join("");
    let ink = "";
    for (let i = 0; i < q.si; i += 1) ink += '<path d="' + brushD(q.paths[i], 0, q.paths[i].length - 1) + '"/>';
    G("p-ink").innerHTML = ink + '<path class="is-wet"/>';
    q.wet = els.svg.querySelector(".is-wet");
    let way = "", dot = "";
    const p = q.paths[q.si];
    if (p) {
      if (g.calm || mult(g.streak) < 3 || q.slips) {
        for (let j = 7; j < p.length - 1; j += 8) {
          const a = Math.atan2(p[j][1] - p[j - 2][1], p[j][0] - p[j - 2][0]) * 57.296;
          way += '<path transform="translate(' + p[j].map(r1).join(" ") + ") rotate(" + r1(a) + ')" d="M-1.6 -2.6L1.6 0L-1.6 2.6"/>';
        }
      }
      dot = '<circle r="6.2"/><text y="3.1">' + (q.si + 1) + "</text>";
    }
    G("p-way").innerHTML = way;
    G("p-dot").innerHTML = dot;
    wetInk();
  }
  // The ink of the stroke being drawn, and the dot at its tip.
  function wetInk() {
    const q = game.q, p = q.paths[q.si];
    if (!p) return;
    q.wet.setAttribute("d", q.at > 0 ? brushD(p, 0, q.at) : "");
    els.svg.querySelector(".p-dot").setAttribute("transform", "translate(" + p[q.at].map(r1).join(" ") + ")");
  }

  function padPoint(e) {
    const m = els.svg.getScreenCTM().inverse();
    return [e.clientX * m.a + e.clientY * m.c + m.e, e.clientX * m.b + e.clientY * m.d + m.f];
  }
  // A place on the paper as a place on the page (for the stage's light).
  function padToPage(p) {
    const m = els.svg.getScreenCTM();
    return [p[0] * m.a + p[1] * m.c + m.e, p[0] * m.b + p[1] * m.d + m.f];
  }

  function brushOn(e) {
    const g = game;
    if (!g || g.ended || g.lock || !g.q || g.q.pen || (e.button && e.button !== 0)) return;
    e.preventDefault();
    els.pad.focus({ preventScroll: true });
    const q = g.q, p = padPoint(e);
    // A finger covers what it points at: it gets more room than a mouse.
    q.tol = e.pointerType === "mouse" ? 11 : 14;
    const how = brushDown(q.paths, q.si, q.at, p, e.pointerType === "mouse" ? 13 : 17);
    if (how === "back" || how === "order") {
      brushSlip(how);
      return;
    }
    if (how !== "go") {
      // Beside the dot: no harm, the dot shows itself.
      const d = els.svg.querySelector(".p-dot");
      d.classList.remove("is-here");
      void els.pad.offsetWidth;
      d.classList.add("is-here");
      return;
    }
    q.pen = p;
    q.id = e.pointerId;
    try { els.pad.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that has gone */ }
  }
  function brushOver(e) {
    const g = game;
    if (!g || g.ended || !g.q || !g.q.pen || e.pointerId !== g.q.id) return;
    e.preventDefault();
    const q = g.q;
    const more = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    const list = more.length ? more : [e];
    for (let i = 0; i < list.length; i += 1) {
      const p = padPoint(list[i]);
      const path = q.paths[q.si];
      const at = brushMove(path, q.at, q.pen, p, q.tol);
      if (at < 0) {
        brushSlip("off");
        return;
      }
      q.pen = p;
      q.at = at;
      if (brushDone(path, at)) {
        strokeDone();
        return;
      }
    }
    wetInk();
    trail(q.paths[q.si][q.at]);
  }
  function brushOff(e) {
    const g = game;
    if (!g || !g.q || !g.q.pen || e.pointerId !== g.q.id) return;
    const q = g.q;
    q.pen = null;
    // Lifted earlier: it can go on from there.
    if (brushLift(q.paths[q.si], q.at)) strokeDone();
  }
  // The kana goes up beside the paper, left and right in turn; over its top corners on a narrow screen.
  function glyphUp(u) {
    const s = ST();
    if (!s || !s.hit) return;
    const b = els.pad.getBoundingClientRect(), all = root.getBoundingClientRect();
    const side = game.right % 2 ? -1 : 1;
    const wide = all.width > b.width * 1.7;
    s.hit(b.left + b.width * (0.5 + side * (wide ? 0.72 : 0.38)), b.top + b.height * (wide ? 0.45 : -0.04), { glyph: u });
  }
  function trail(p) {
    const s = ST();
    if (!s || !s.trail) return;
    const a = padToPage(p);
    s.trail(a[0], a[1]);
  }

  function brushKey(e) {
    const g = game;
    if (!g || g.ended || !g.q || !ARROWS[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (g.lock || g.q.pen) return;
    const q = g.q, path = q.paths[q.si];
    const turn = brushTurns(path).filter(function (x) { return x.to > q.at; })[0];
    if (!turn) return;
    if (!brushKeyFits(turn, e.key)) {
      if (e.repeat) return;
      brushSlip("key");
      return;
    }
    q.at = turn.to;
    if (brushDone(path, q.at)) strokeDone();
    else wetInk();
    if (game === g && g.q === q) trail(path[Math.min(turn.to, path.length - 1)]);
  }

  // Wrong end, wrong stroke, or off the line: the stroke starts over and the streak is gone.
  function brushSlip(why) {
    const g = game, q = g.q;
    q.pen = null;
    if (why !== "key") q.at = 0;
    q.slips += 1;
    g.streak = 0;
    g.slipped[q.u] = 1;
    g.landed[q.u] = 1;
    if (g.calm) redoCalm(q.u);
    els.note.textContent = "";
    showTrap(els.note, t({ back: "kgBrushTipBack", order: "kgBrushTipOrder", off: "kgBrushTipOff", key: "kgBrushTipKey" }[why]));
    els.say.textContent = els.note.textContent;
    missed();
    els.pad.classList.remove("is-shake");
    void els.pad.offsetWidth;
    els.pad.classList.add("is-shake");
    drawBrush();
    brushHud();
  }

  function strokeDone() {
    const g = game, q = g.q;
    const end = q.paths[q.si][q.paths[q.si].length - 1];
    q.pen = null;
    q.si += 1;
    q.at = 0;
    trail(end);
    if (q.si < q.paths.length) {
      if (host && host.sfx) host.sfx("right");
      drawBrush();
      sayBrush(false);
      return;
    }
    coachDone();
    // The whole kana: it lights up, is heard, and goes up into the sky.
    g.lock = true;
    g.right += 1;
    if (g.calm) {
      if (g.queue.indexOf(q.u) < 0) g.done += 1;
    } else {
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += brushPts(q.paths.length) * mult(g.streak);
      if (!q.slips) g.caught[q.u] = 1;
    }
    drawBrush();
    els.note.textContent = "";
    els.pad.classList.add("is-lit");
    els.say.textContent = t("kgBrushDone", { k: q.u, r: K().romajiOf(q.u) });
    const url = K().soundUrl(q.u);
    if (url && canHear() && host && host.playUrl) host.playUrl(url);
    else if (host && host.sfx) host.sfx("right");
    glyphUp(q.u);
    brushHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextBrush(); }, 650);
  }

  // Skip: the kana shows itself for a moment and counts as missed.
  function skipBrush() {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    g.lock = true;
    coachDone();
    g.q.pen = null;
    g.streak = 0;
    g.landed[g.q.u] = 1;
    g.slipped[g.q.u] = 1;
    if (g.calm) g.done += 1;
    els.pad.classList.add("is-shown");
    els.note.textContent = t("kgPracIs", { k: g.q.u, r: K().romajiOf(g.q.u) });
    brushHud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextBrush(); }, 1000);
    els.pad.focus({ preventScroll: true });
  }

  function brushTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "brush") return;
    if (!clock(g, now())) return;
    raf = requestAnimationFrame(brushTick);
  }

  function endBrush(why) {
    if (!game || game.ended) return;
    clearTimeout(game.idle);
    finish("brush", game, why);
  }

  // --- Brush Lantern: kanji ----------------------------------------------------------
  // A word is asked by its reading and meaning; its kanji are written one after the other on the same
  // paper lantern, its kana are simply there. A kanji new to the player has the line to follow, as the
  // hiragana have; when it comes back only its faint shape, then nothing: it is written freely, judged
  // stroke by stroke, and the ink settles into the right shape. Stuck or wrong, the next stroke shows
  // itself for a moment. No clock: a round is a few words. The words, and what counts as right, are in
  // language-hell-kanji-brush.js; the strokes in one data file a level. All loaded when first asked for.
  // back: Practise these (the score screen it came from), with units, the words.
  const KANJI_IDLE = 8000;
  function startBrushKanji(back, units) {
    const B = KB(), calm = !!back, lv = calm ? back.brushLv : brushLv();
    if (!brushReady(lv)) return;
    const words = calm ? units.map(B.find).filter(Boolean) : B.pick(lv, brushKnown(), brushLast, easyFirst, null, brushSet(lv));
    if (!words.length) return;
    if (!calm) {
      stop();
      brushLast = words.map(function (x) { return x.w; });
    }
    result = null;
    const g = game = {
      kind: "brush", kanji: true, bid: "brushKanji" + lv, lv: lv, calm: calm, back: back,
      // Practice: each word with the line, then all of them again with only the faint shape.
      queue: calm ? shuffle(words).concat(shuffle(words)) : words, steps: calm ? words.length * 2 : words.length, total: words.length, step: 0,
      w: null, ci: 0, ok: true, wrote: [], q: null, score: 0, streak: 0, top: 0, right: 0, t0: now(), lock: false, timer: 0, idle: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: brushKanjiHud, end: calm ? endPractise : endBrush
    };
    roundPanel(function () {
      els.ask = el("div", "hell-kg-brush-word");
      root.appendChild(els.ask);
      els.pad = el("div", "hell-kg-pad is-kanji");
      els.pad.tabIndex = 0;
      els.pad.setAttribute("role", "group");
      els.pad.innerHTML = '<svg viewBox="3.5 3.5 93 93" aria-hidden="true" focusable="false"><path class="p-cross" d="M50 7V93M7 50H93"/><g class="p-ghost"></g><g class="p-way"></g><g class="p-ink"></g><g class="p-show"></g><g class="p-dot"></g></svg>';
      els.svg = els.pad.firstChild;
      els.pad.addEventListener("pointerdown", kanjiDown);
      els.pad.addEventListener("pointermove", kanjiOver);
      ["pointerup", "pointercancel"].forEach(function (k) { els.pad.addEventListener(k, kanjiOff); });
      els.pad.addEventListener("keydown", kanjiKey);
      root.appendChild(els.pad);
    }, [button("quiz-btn hell-kg-skip", t("kgTilesSkip"), skipKanji)]);
    els.note.hidden = true;
    if (calm) els.time.hidden = els.streak.hidden = true;
    else {
      els.time.classList.add("is-pips");
      words.forEach(function () { els.time.appendChild(el("i")); });
    }
    nextKanjiWord();
    return g;
  }

  // In place of the clock a small lantern for each word, lit once it is written.
  function brushKanjiHud() {
    const g = game;
    if (!g || !els) return;
    if (g.calm) {
      els.score.textContent = t("kgPracHud", { n: g.step, m: g.steps });
      return;
    }
    plainHud();
    [].forEach.call(els.time.children, function (p, i) {
      p.className = i < g.wrote.length ? (g.wrote[i].ok ? "is-lit" : "is-dim") : i === g.wrote.length ? "is-now" : "";
    });
  }

  function brushHint(x) { const l = hostLang(); return l === "jp" ? x.jp : l === "kr" ? x.kr : x.en; }
  function nextKanjiWord() {
    const g = game;
    if (!g || g.ended) return;
    if (!g.queue.length) {
      g.end("done");
      return;
    }
    const x = g.w = g.queue.shift();
    g.step += 1;
    g.ci = -1;
    g.ok = true;
    els.ask.innerHTML = "";
    const word = el("span", "hell-kg-brush-line");
    word.lang = "ja";
    word.appendChild(el("span", "hell-kg-brush-read", x.r));
    const row = word.appendChild(el("span", "hell-kg-brush-slots"));
    els.slots = Array.from(x.w).map(function (c) {
      const kj = KB().isKanji(c);
      return row.appendChild(el("b", kj ? "is-slot" : "", kj ? "" : c));
    });
    els.ask.appendChild(word);
    const m = brushHint(x);
    if (m) els.ask.appendChild(el("span", "hell-kg-brush-mean", m));
    nextKanji();
  }

  function nextKanji() {
    const g = game;
    if (!g || g.ended) return;
    const B = KB(), cs = Array.from(g.w.w);
    let i = g.ci + 1;
    while (i < cs.length && !B.isKanji(cs[i])) i += 1;
    g.ci = i;
    const c = cs[i], paths = B.paths(brushStrokes(g.lv)[c]);
    const guide = g.calm ? (g.step > g.total ? 1 : 0) : brushOpt("mem") ? 2 : brushKnown()[c] | 0;
    g.q = { u: c, paths: paths, rooms: B.rooms(paths), w: B.width(paths.length), guide: guide, si: 0, at: 0, pen: null, id: null, raw: null, helped: {}, slips: 0, show: 0 };
    g.lock = false;
    els.slots.forEach(function (s, k) { s.classList.toggle("is-now", k === i); });
    els.pad.classList.remove("is-lit", "is-shown", "is-free");
    els.pad.classList.toggle("is-free", guide === 2);
    els.pad.style.setProperty("--w", g.q.w);
    drawKanji();
    sayKanji(true);
    brushKanjiHud();
    kanjiIdle();
    els.pad.focus({ preventScroll: true });
  }

  function sayKanji(fresh) {
    const g = game, q = g.q, ask = t("kgBrushKanjiAsk", { r: g.w.r }) + (brushHint(g.w) ? " " + brushHint(g.w) + "." : "");
    const line = t("kgBrushStroke", { n: q.si + 1, m: q.paths.length });
    els.pad.setAttribute("aria-label", ask + " " + line);
    els.say.textContent = (fresh ? ask + " " : "") + line;
  }

  // The paper: with the line, all strokes still to come faintly, the next one darker with its arrows and
  // its dot; then the faint shape alone; from memory only the ink and the paper's cross.
  function drawKanji() {
    const g = game, q = g.q;
    const G = function (c) { return els.svg.querySelector("." + c); };
    const whole = function (p) { return brushD(p, 0, p.length - 1); };
    G("p-ghost").innerHTML = q.paths.map(function (p, i) {
      return i < q.si ? "" : '<path class="' + (i === q.si && !q.guide ? "is-now" : "") + '" d="' + whole(p) + '"/>';
    }).join("");
    G("p-ink").innerHTML = q.paths.slice(0, q.si).map(function (p, i) {
      return '<path class="' + (i === q.si - 1 && q.guide === 2 ? "is-new" : "") + '" d="' + whole(p) + '"/>';
    }).join("") + '<path class="is-wet"/>';
    q.wet = els.svg.querySelector(".is-wet");
    G("p-show").innerHTML = "";
    const p = q.paths[q.si];
    let way = "";
    if (p && !q.guide) {
      const z = r1(0.35 + q.w / 16);
      const step = p.length > 30 ? 8 : 6;
      for (let j = Math.min(step, p.length >> 1); j < p.length - 1; j += step) {
        const a = Math.atan2(p[j][1] - p[j - 2][1], p[j][0] - p[j - 2][0]) * 57.296;
        way += '<path transform="translate(' + p[j].map(r1).join(" ") + ") rotate(" + r1(a) + ") scale(" + z + ')" d="M-1.6 -2.6L1.6 0L-1.6 2.6"/>';
      }
    }
    G("p-way").innerHTML = way;
    G("p-dot").innerHTML = p ? kanjiDot(q) : "";
    wetKanji();
  }
  function kanjiDot(q) {
    const r = Math.max(3.3, Math.min(5.2, q.w * 0.72));
    return '<circle r="' + r1(r) + '"/><text y="' + r1(r * 0.5) + '" style="font-size:' + r1(r * 1.35) + 'px">' + (q.si + 1) + "</text>";
  }
  function wetKanji() {
    const q = game.q, p = q.paths[q.si];
    if (!p) return;
    const free = q.raw && q.guide === 2;
    q.wet.setAttribute("d", free ? brushD(q.raw, 0, q.raw.length - 1) : q.at > 0 ? brushD(p, 0, q.at) : "");
    const d = els.svg.querySelector(".p-dot");
    d.setAttribute("transform", "translate(" + p[q.at].map(r1).join(" ") + ")");
    // Without the line the dot only marks where a lifted brush goes on.
    d.style.display = !q.guide || q.at > 0 && !q.pen ? "" : "none";
  }

  // The next stroke draws itself once and is gone again. Seeing it counts as one help a stroke,
  // however often it is seen.
  function showStroke() {
    const g = game, q = g.q, p = q.paths[q.si];
    if (!p) return;
    if (!q.helped[q.si]) {
      q.helped[q.si] = 1;
      q.slips += 1;
    }
    const box = els.svg.querySelector(".p-show");
    const mine = q.show += 1;
    box.innerHTML = '<path pathLength="1" d="' + brushD(p, 0, p.length - 1) + '"/><g transform="translate(' + p[0].map(r1).join(" ") + ')">' + kanjiDot(q) + "</g>";
    setTimeout(function () { if (game === g && g.q === q && q.show === mine) box.innerHTML = ""; }, 1700);
  }
  // Nothing written for a while, without the line: the next stroke shows itself.
  function kanjiIdle() {
    const g = game, q = g.q;
    clearTimeout(g.idle);
    if (!q.guide) return;
    g.idle = setTimeout(function () {
      if (game !== g || g.ended || g.q !== q || g.lock || q.pen) return;
      showStroke();
      kanjiIdle();
    }, KANJI_IDLE);
  }

  function kanjiDown(e) {
    const g = game, B = KB();
    if (!g || g.ended || g.lock || !g.q || g.q.pen || (e.button && e.button !== 0)) return;
    e.preventDefault();
    els.pad.focus({ preventScroll: true });
    clearTimeout(g.idle);
    const q = g.q, p = padPoint(e), mouse = e.pointerType === "mouse";
    if (q.guide === 2) q.at = 0;
    else {
      const how = B.down(q.paths, q.rooms, q.si, q.at, p, mouse);
      if (how === "back" || how === "order") {
        kanjiSlip(how);
        return;
      }
      if (how !== "go") {
        // Beside the line: no harm. The dot shows itself, or without one the stroke.
        if (q.guide) showStroke();
        else {
          const d = els.svg.querySelector(".p-dot");
          d.classList.remove("is-here");
          void els.pad.offsetWidth;
          d.classList.add("is-here");
        }
        kanjiIdle();
        return;
      }
      // The finger is never quite on the line: what it is off by goes with it at first, and fades.
      const a = q.paths[q.si][q.at];
      q.off = [a[0] - p[0], a[1] - p[1]];
      q.tol = B.tol(q.rooms[q.si], mouse);
      q.tip = a;
      q.from = q.at;
    }
    q.gone = 0;
    q.pen = p;
    q.raw = [p];
    q.id = e.pointerId;
    wetKanji();
    try { els.pad.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that has gone */ }
  }
  function kanjiOver(e) {
    const g = game;
    if (!g || g.ended || !g.q || !g.q.pen || e.pointerId !== g.q.id) return;
    e.preventDefault();
    const B = KB(), q = g.q;
    const more = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    const list = more.length ? more : [e];
    for (let i = 0; i < list.length; i += 1) {
      const p = padPoint(list[i]), d = far(p, q.pen);
      if (d < 0.3) continue;
      q.gone += d;
      q.raw.push(p);
      q.pen = p;
      if (q.guide === 2) continue;
      const f = Math.max(0, 1 - q.gone / 25), s = [p[0] + q.off[0] * f, p[1] + q.off[1] * f];
      const at = brushMove(q.paths[q.si], q.at, q.tip, s, q.tol);
      if (at < 0) {
        kanjiSlip("off");
        return;
      }
      q.tip = s;
      q.at = at;
      if (B.done(q.paths[q.si], at)) {
        kanjiStroke();
        return;
      }
    }
    wetKanji();
    trail(q.guide === 2 ? q.pen : q.paths[q.si][q.at]);
  }
  function kanjiOff(e) {
    const g = game, B = KB();
    if (!g || !g.q || !g.q.pen || e.pointerId !== g.q.id) return;
    const q = g.q, raw = q.raw;
    const how = e.type === "pointercancel" ? "" : B.judge(raw, q.paths, q.rooms, q.si);
    q.pen = null;
    if (q.guide === 2) {
      q.raw = null;
      if (how === "go") kanjiStroke();
      else if (how === "tap") showStroke();
      else if (how) kanjiSlip(how);
      if (game === g && !g.lock && !g.ended) {
        wetKanji();
        kanjiIdle();
      }
      return;
    }
    if (how && (B.lift(q.paths[q.si], q.at, q.tip) || how === "go" && !q.from)) {
      kanjiStroke();
      return;
    }
    // Written the other way from beside its start: nothing followed the brush.
    if (how === "back" && q.at < 2) {
      kanjiSlip("back");
      return;
    }
    // Lifted earlier: it can go on from there.
    wetKanji();
    kanjiIdle();
  }

  function kanjiKey(e) {
    const g = game;
    if (!g || g.ended || !g.q || !ARROWS[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (g.lock || g.q.pen) return;
    const q = g.q, path = q.paths[q.si];
    const turn = brushTurns(path).filter(function (x) { return x.to > q.at; })[0];
    if (!turn) return;
    if (!brushKeyFits(turn, e.key)) {
      if (!e.repeat) kanjiSlip("key");
      return;
    }
    q.at = turn.to;
    if (KB().done(path, q.at)) kanjiStroke();
    else {
      wetKanji();
      kanjiIdle();
    }
    if (game === g && g.q === q) trail(path[path.length - 1]);
  }

  // Not that way: the stroke shows how it goes, and is there to be written again.
  function kanjiSlip(why) {
    const g = game, q = g.q;
    q.pen = null;
    q.raw = null;
    if (why !== "key") q.at = 0;
    els.say.textContent = t({ back: "kgBrushTipBack", order: "kgBrushTipOrder", off: "kgBrushTipOff", key: "kgBrushTipKey" }[why]);
    wetKanji();
    showStroke();
    kanjiIdle();
  }

  function kanjiStroke() {
    const g = game, q = g.q, p = q.paths[q.si];
    q.pen = null;
    q.raw = null;
    q.si += 1;
    q.at = 0;
    q.show += 1;
    trail(p[p.length - 1]);
    drawKanji();
    if (q.si < q.paths.length) {
      if (host && host.sfx) host.sfx("right");
      sayKanji(false);
      kanjiIdle();
      return;
    }
    coachDone();
    const n = q.paths.length, ok = KB().clean(n, q.slips);
    g.right += 1;
    if (!g.calm) {
      if (ok) g.streak += 1;
      else g.streak = 0;
      g.top = Math.max(g.top, g.streak);
      g.score += KB().points(n, q.guide) * mult(g.streak);
      // Written well: less of a guide the next time. Not well: a little more again.
      brushLearn(q.u, ok ? Math.max(q.guide + 1, brushKnown()[q.u] | 0) : Math.min(brushKnown()[q.u] | 0, Math.max(0, q.guide - 1)));
    }
    els.pad.classList.add("is-lit");
    kanjiIn(ok, "is-in");
  }
  // The kanji on the paper goes to its place in the word; the last one sends the whole word up.
  function kanjiIn(ok, cls) {
    const g = game, q = g.q;
    g.lock = true;
    clearTimeout(g.idle);
    if (!ok) g.ok = false;
    const s = els.slots[g.ci];
    s.textContent = q.u;
    s.classList.add(cls);
    s.classList.remove("is-now");
    const last = !Array.from(g.w.w).slice(g.ci + 1).some(KB().isKanji);
    if (!last) {
      if (cls === "is-in") {
        if (host && host.sfx) host.sfx("right");
        const b = els.pad.getBoundingClientRect(), st = ST();
        if (st && st.hit) st.hit(b.left + b.width / 2, b.top + b.height * 0.1);
      }
      brushKanjiHud();
      g.timer = setTimeout(function () { if (game === g && !g.ended) nextKanji(); }, cls === "is-in" ? 520 : 1100);
      return;
    }
    const w = g.w;
    if (!g.ok) g.landed[w.w] = 1;
    g.wrote.push({ w: w.w, r: w.r, ok: g.ok });
    els.say.textContent = t("kgBrushDone", { k: w.w, r: w.r });
    els.ask.classList.add("is-done");
    if (cls === "is-in") {
      const row = kanjiRow(w.w), J = window.LANGUAGE_HELL_KANJI_JOYO, jy = !row && J && Object.prototype.hasOwnProperty.call(J.BY, w.w) && J.BY[w.w];
      const url = row && row[1] === w.r ? K().wordSoundUrl(w.r) : jy && jy.r === w.r && K() ? K().wordSoundUrl(w.w) : "";
      if (canHear() && baked(url) && host.playUrl) host.playUrl(url);
      else if (host && host.sfx) host.sfx("right");
      glyphUp(w.w);
    }
    brushKanjiHud();
    g.timer = setTimeout(function () {
      if (game !== g || g.ended) return;
      els.ask.classList.remove("is-done");
      nextKanjiWord();
    }, 1300);
  }

  // Skip: the kanji shows itself, takes its place, and the word is one to practise.
  function skipKanji() {
    const g = game;
    if (!g || g.ended || g.lock || !g.q) return;
    coachDone();
    g.q.pen = null;
    g.streak = 0;
    if (!g.calm) brushLearn(g.q.u, 0);
    els.pad.classList.add("is-shown");
    els.svg.querySelector(".p-show").innerHTML = "";
    kanjiIn(false, "is-told");
    els.pad.focus({ preventScroll: true });
  }

  // --- Stepping Stones: spelling ----------------------------------------------------
  // A word's meaning (or, kanji mode, the kanji word) is shown; its kana come down the river three at a
  // time, each on a stone, and the character hops from one to the next. A wrong stone wobbles and
  // sinks; a row that drifts past shows its kana and the next one comes.
  function startStones() {
    const kanji = kanjiOn() && !src;
    const words = src ? [] : tilesPool(opts.script, opts.all, kanji ? "kanji" : "kana");
    if (words.length < TILES_MIN) return;
    stop();
    result = null;
    const g = game = {
      kind: "stones", words: words, kanji: kanji, w: null, last: "", toks: [], at: 0, row: null, clean: true,
      hop: null, stand: { x: 0.5, sink: 0, born: 0 }, old: [], score: 0, streak: 0, top: 0, right: 0, done: 0,
      t0: now(), endAt: now() + roundMs(STONE_MS), lock: true, timer: 0,
      caught: {}, landed: {}, slipped: {}, ended: false, hud: plainHud, end: endStones
    };
    roundPanel(function () {
      els.kanji = el("p", "hell-kg-kanji");
      els.kanji.lang = ulang();
      els.kanji.hidden = !kanji;
      root.appendChild(els.kanji);
      els.clue = el("p", "hell-kg-clue");
      root.appendChild(els.clue);
      els.slots = el("div", "hell-kg-slots");
      els.slots.lang = ulang();
      els.slots.setAttribute("aria-hidden", "true");
      root.appendChild(els.slots);
      els.river = el("div", "hell-kg-river");
      els.river.setAttribute("role", "group");
      els.river.setAttribute("aria-label", hint("kgStonesPick"));
      els.river.tabIndex = -1;
      root.appendChild(els.river);
    });
    g.hud();
    g.timer = setTimeout(function () { if (game === g && !g.ended) nextStoneWord(); }, 450);
    raf = requestAnimationFrame(stonesTick);
  }

  function nextStoneWord() {
    const g = game;
    if (!g || g.ended) return;
    const list = easy(g.words.filter(function (w) { return w[0] !== g.last; }), function (w) { return w[0].length; });
    g.w = list[Math.floor(Math.random() * list.length)];
    g.last = g.w[0];
    g.toks = K().tokens(g.w[0]);
    g.at = 0;
    g.clean = true;
    els.kanji.textContent = g.w[3] || "";
    els.clue.textContent = meaning(g.w);
    els.slots.classList.remove("is-done");
    els.note.textContent = "";
    stoneSlots();
    nextRow();
    const jp = hostLang() === "jp";
    els.say.textContent = (g.w[3] ? g.w[3] + (jp ? "、" : " — ") : "") + t("kgTilesMeaning", { m: meaning(g.w) }) + (jp ? "。" : " — ") + g.row.stones.map(function (s, i) { return (i + 1) + " " + s.u; }).join(jp ? "、" : ", ");
  }
  function stoneSlots(missed) {
    const g = game;
    els.slots.innerHTML = "";
    g.toks.forEach(function (tk, i) {
      els.slots.appendChild(el("span", "hell-kg-slot" + (i < g.at ? " is-on" : i === g.at ? " is-next" : "") + (i === missed ? " is-shown" : ""), i < g.at ? tk : ""));
    });
  }

  // The next three stones, upstream.
  function nextRow() {
    const g = game;
    const list = stoneChoices(g.toks, g.at, 3);
    const had = els.river.contains(document.activeElement);
    g.lock = false;
    const limit = stoneMs(g.streak);
    // The first stones ever wait a little way down the river.
    g.row = { t0: now() - (easyFirst ? limit * 0.3 : 0), limit: limit, missed: false, stones: list.map(function (u, i) {
      const b = button("hell-kg-stone", "", function () { pickStone(i); });
      const num = el("span", "hell-kg-num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      b.appendChild(num);
      const k = el("span", "hell-kg-kana" + (u.length > 1 ? " is-two" : ""), u);
      k.lang = "ja";
      b.appendChild(k);
      b.setAttribute("aria-label", touch() ? u : (i + 1) + (hostLang() === "jp" ? "：" : ": ") + u);
      els.river.appendChild(b);
      return { u: u, node: b, x: [0.18, 0.5, 0.82][i], sink: 0, gone: 0 };
    }) };
    if (had || document.activeElement === document.body) els.river.focus({ preventScroll: true });
    placeStones(now());
  }

  function stonePts(g) { return g.kanji ? STONE_KANJI_PTS : STONE_PTS; }
  function pickStone(i) {
    const g = game;
    if (!g || g.ended || g.lock || !g.row) return;
    const s = g.row.stones[i];
    if (!s || s.gone) return;
    const u = g.toks[g.at];
    if (s.u !== u) {
      // The wrong stone goes under; the others stay for another try, now for no points.
      coachDone();
      s.gone = now();
      s.node.disabled = true;
      s.node.classList.add("is-gone");
      const first = !g.row.missed;
      g.row.missed = true;
      g.clean = false;
      roundMiss(g, stonePts(g));
      if (first) markStone(u, s.u);
      missed();
      if (ST() && ST().splash) ST().splash(s.px, s.py);
      els.say.textContent = t("kgStonesNo", { k: s.u });
      g.hud();
      if (els.river.contains(document.activeElement) || document.activeElement === document.body) els.river.focus({ preventScroll: true });
      return;
    }
    g.lock = true;
    const ok = !g.row.missed;
    if (ok) {
      g.streak += 1;
      g.top = Math.max(g.top, g.streak);
      g.score += stonePts(g) * mult(g.streak);
      if (K().UNITS[u] && !g.kanji) g.caught[u] = 1;
    }
    g.right += 1;
    s.node.classList.add("is-right");
    if (host && host.sfx) host.sfx("right");
    coachDone(true);
    g.hop = { t0: now(), s: s, x: s.x, y: s.y, from: g.stand.x };
    g.at += 1;
    stoneSlots();
    if (g.row.missed) stoneTip(u, g.row.stones);
    else els.note.textContent = "";
    els.say.textContent = u;
    if (g.at >= g.toks.length) stoneWordDone();
    g.hud();
  }
  // The kana missed counts for Practise these (kanji mode: the word).
  function markStone(u, pick) {
    const g = game;
    const id = g.kanji ? g.w[3] : u;
    g.landed[id] = 1;
    g.slipped[id] = 1;
    g.row.pick = pick;
  }
  // Once the kana is known: how it differs from the one stepped on.
  function stoneTip(u) {
    const g = game;
    els.note.textContent = "";
    const kana = K();
    const r = kana.UNITS[u] ? kana.romajiOf(u) : "";
    els.note.appendChild(el("span", "", r ? t("kgEchoWas", { w: u, r: r }) : u));
    const p = g.row && g.row.pick;
    let tip = "";
    if (u === "っ" || u === "ッ") tip = t("kgEarTipTsu");
    else if (u === "ー") tip = t("kgEarTipLong");
    else if (p && kana.UNITS[p] && kana.UNITS[u]) {
      const why = earWhy(u, p);
      if (why === "voice") tip = t("kgEarTipVoice");
      else if (why === "look" || looks(u).indexOf(p) >= 0) tip = t("kgStonesTipLook", { a: u, r: r, b: p, s: kana.romajiOf(p) });
    }
    showTrap(els.note, tip);
  }
  function stoneWordDone() {
    const g = game;
    g.done += 1;
    if (g.clean) {
      g.score += (g.kanji ? STONE_KANJI_WORD : STONE_WORD) * mult(g.streak);
      if (g.kanji) g.caught[g.w[3]] = 1;
    }
    els.slots.classList.add("is-done");
    els.say.textContent = g.w[0] + " " + K().wordRomaji(g.w[0]);
    const url = K().wordSoundUrl ? K().wordSoundUrl(g.w[3] || g.w[0]) : "";
    if (baked(url) && canHear() && host && host.playUrl) host.playUrl(url);
    lightAt(els.slots);
  }

  // The row has drifted past: the kana is shown in its slot, and the character waits for the next.
  function rowPast() {
    const g = game, u = g.toks[g.at];
    g.lock = true;
    g.clean = false;
    if (!g.row.missed) {
      roundMiss(g, 0);
      markStone(u, "");
      missed();
    }
    g.row.past = now();
    g.missed = u;
    g.row.stones.forEach(function (s) {
      if (s.u === u) s.node.classList.add("is-right");
      else if (ST() && ST().splash) ST().splash(s.px, s.py, true);
    });
    g.at += 1;
    stoneSlots(g.at - 1);
    stoneTip(u);
    els.say.textContent = els.note.textContent;
    g.hud();
    const row = g.row;
    g.timer = setTimeout(function () {
      if (game !== g || g.ended || g.row !== row) return;
      dropRow();
      if (g.at >= g.toks.length) nextStoneWord();
      else nextRow();
    }, 1500);
  }
  function dropRow() {
    const g = game;
    if (g.row) g.row.stones.forEach(function (s) { s.node.remove(); });
    g.row = null;
  }

  // Where everything is at tnow. The river box: y 0 is upstream, 1 where the character stands. The row
  // comes down and grows; after a hop the world slides until the stone landed on is the one stood on.
  const HOP_MS = 340, SETTLE_MS = 300;
  function placeStones(tnow) {
    const g = game;
    if (!g || !els || !els.river) return;
    const box = els.river.getBoundingClientRect();
    if (!box.width) return;
    const still = ST() && ST().isStill();
    const home = 0.93;
    const list = [];
    const put = function (x, y, sink, node, s, hide) {
      const k = 0.62 + 0.38 * Math.max(0, Math.min(1.15, y / home));
      const px = box.left + box.width * (0.5 + (x - 0.5) * (0.72 + 0.28 * Math.min(1, y / home))), py = box.top + box.height * y;
      if (s) { s.px = px; s.py = py; }
      if (node) node.style.transform = "translate(" + (px - box.left).toFixed(1) + "px," + (py - box.top + sink * 26).toFixed(1) + "px) translate(-50%,-100%) scale(" + k.toFixed(3) + ")";
      list.push({ x: px, y: py, w: stoneW * k, sink: sink, hide: hide });
      return [px, py, k];
    };
    const w0 = els.river.querySelector(".hell-kg-stone");
    if (w0 && w0.offsetWidth) stoneW = w0.offsetWidth * 1.42;
    let feet = null, lift = 0, slide = 0;
    const h = g.hop;
    if (h) {
      const a = tnow - h.t0;
      const p = still ? 1 : Math.min(1, a / HOP_MS);
      slide = still ? 1 : Math.max(0, Math.min(1, (a - HOP_MS) / SETTLE_MS));
      slide = slide * slide * (3 - 2 * slide);
      h.p = p;
      h.slide = slide;
      if (p >= 1 && !h.landed) {
        h.landed = true;
        if (ST() && ST().splash) ST().splash(h.s.px, h.s.py, true);
        h.s.node.classList.add("is-stood");
      }
    }
    // The stone stood on (or left behind).
    const st = g.stand;
    const at0 = put(st.x, home + slide * 0.5, 0, null, null, slide >= 1);
    feet = at0;
    if (g.row) g.row.stones.forEach(function (s) {
      let y;
      if (h) y = h.s === s ? h.y + (home - h.y) * slide : h.y + slide * 0.7;
      else {
        // Held still, the row comes down in a few steps.
        const f = Math.min(1, (tnow - g.row.t0) / g.row.limit);
        y = (still ? Math.floor(f * 5) / 5 : f) * 0.46 + 0.16;
      }
      if (g.row.past) y = 0.62;
      let x = s.x;
      if (h) x = h.s === s ? h.x + (0.5 - h.x) * slide : h.x === s.x ? s.x : s.x + (s.x - h.x) * slide * 0.3;
      let sink = 0;
      // Drifted past: the wrong ones go under, the right one stays lit for a moment.
      if (g.row.past && s.u !== g.missed) sink = still ? 1 : Math.max(0, Math.min(1, (tnow - g.row.past) / 700));
      if (s.gone) {
        const a = (tnow - s.gone) / 1000;
        if (!still && a < 0.35) x += Math.sin(a * 42) * 0.012;
        sink = still ? 1 : Math.max(0, Math.min(1, (a - 0.25) / 0.7));
      }
      s.y = y;
      const q = put(x, y, sink, s.node, s, sink >= 1);
      // The card stepped on makes room for the character; the ones left behind fade.
      s.node.style.opacity = sink ? String(Math.max(0, 1 - sink * 1.4)) : h ? String(Math.max(0, h.s === s ? 1.15 - h.p * 1.15 : 1 - h.slide * 2)) : "";
      if (h && h.s === s) {
        const p = h.p;
        feet = [at0[0] + (q[0] - at0[0]) * p, at0[1] + (q[1] - at0[1]) * p, at0[2] + (q[2] - at0[2]) * p];
        lift = Math.sin(p * Math.PI) * 0.62;
      }
    });
    // The character: its box is where the stage draws it.
    if (actorEl && actorEl.isConnected) {
      const all = root.getBoundingClientRect();
      const hgt = Math.max(30, Math.min(stoneW * 1.12, box.height * 0.36)) * (0.55 + 0.45 * feet[2]);
      g.feet = { x: feet[0], y: feet[1] - 0.05 * stoneW * feet[2], h: hgt, lift: lift, on: "stone" };
      actorEl.style.cssText = "right:auto;bottom:auto;left:" + (feet[0] - all.left).toFixed(1) + "px;top:" + (g.feet.y - all.top - hgt * (1 + lift)).toFixed(1) + "px;height:" + hgt.toFixed(1) + "px;transform:translateX(-50%)";
    }
    g.stones = list.filter(function (s) { return !s.hide; });
    // No 3D here: the stones are plain shapes.
    if (!(ST() && ST().hasGl())) flatStones(box);
    else if (els.flat) els.flat.splice(0).forEach(function (d) { d.remove(); });
  }
  let stoneW = 90;
  function flatStones(box) {
    const g = game;
    els.flat = els.flat || [];
    while (els.flat.length < g.stones.length) {
      const d = el("i", "hell-kg-rock");
      els.river.insertBefore(d, els.river.firstChild);
      els.flat.push(d);
    }
    els.flat.forEach(function (d, i) {
      const s = g.stones[i];
      d.hidden = !s;
      if (s) d.style.cssText = "left:" + (s.x - box.left - s.w / 2) + "px;top:" + (s.y - box.top - s.w * 0.12) + "px;width:" + s.w + "px;height:" + s.w * 0.36 + "px;opacity:" + (1 - s.sink);
    });
  }

  function stonesTick() {
    const g = game;
    if (!g || g.ended || g.kind !== "stones") return;
    const tnow = now();
    if (!clock(g, tnow)) return;
    placeStones(tnow);
    if (g.hop && g.hop.slide >= 1) {
      const wordOver = g.at >= g.toks.length;
      // Landed and settled: the next stones come.
      if (!g.hop.rest) g.hop.rest = tnow + (wordOver ? 420 : g.row.missed ? 700 : 0);
      if (tnow >= g.hop.rest) {
        g.hop = null;
        dropRow();
        if (wordOver) nextStoneWord();
        else nextRow();
      }
    } else if (g.row && !g.hop && !g.row.past && !g.lock && tnow - g.row.t0 >= g.row.limit) rowPast();
    raf = requestAnimationFrame(stonesTick);
  }

  function endStones(why) {
    if (!game || game.ended) return;
    finish("stones", game, why);
  }

  // --- Party ----------------------------------------------------------------------
  function renderPartyMenu(box) {
    // Kana or kanji words, as the menu's filter says.
    const kanji = opts.party === "kanji";
    if (!kanji && !src) box.appendChild(radios(t("kgScript"), "data-kg-script", [["hira", t("kanaHira")], ["kata", t("kanaKata")], ["both", t("kgBoth")]], opts.script, function (v) { opts.script = v; }));
    if (!src) box.appendChild(kanji ? kanjiPicker() : checkbox("hell-kg-cb-all", t("kgAll"), opts.all, false, function (v) { opts.all = v; }));
    const list = partyGames(opts.script, opts.all, kanji);
    const few = list.length < 2;
    box.appendChild(el("p", "hell-kg-pool" + (few ? " is-few" : ""), few ? t(kanji ? "kgPartyFewKanji" : "kgPartyFew") : t("kgPartyPool", { n: list.length })));
    // Medals for the rounds a party plays (up to PARTY_MAX of the games ready).
    const n = Math.min(list.length, PARTY_MAX) || 4;
    box.appendChild(el("p", "hell-kg-best is-medals", t("kgPartyMedals", { b: MEDAL.bronze * n, s: MEDAL.silver * n, g: MEDAL.gold * n })));
    const b = best(partyId(kanji));
    if (b) box.appendChild(el("p", "hell-kg-best", t("kgBest", { n: b })));
    const go = button("quiz-btn primary hell-kg-go", t(inRoom() ? "kgMpStartAll" : "kgStart"), play);
    go.disabled = few;
    box.appendChild(go);
  }

  // The kanji-word party keeps its own best.
  function partyId(kanji) { return kanji ? "partyKanji" : "party"; }

  function startParty(order) {
    const kanji = opts.party === "kanji";
    // In a room, only the games the room server knows.
    const list = partyGames(opts.script, opts.all, kanji).filter(function (g) { return !inRoom() || ROOM_GAMES.indexOf(g) >= 0; });
    if (list.length < 2) return;
    stop();
    // A room party plays the host's order (the games this player can play of it).
    const mine = order && order.length ? order.filter(function (g) { return list.indexOf(g) >= 0; }) : [];
    party = { order: mine.length >= 2 ? mine : shuffle(list).slice(0, PARTY_MAX), i: -1, total: 0, rounds: [], credited: 0, between: false, timer: 0, kanji: kanji, words: !!src && schoolSet().length > 0 };
    nextRound();
    if (party) {
      sayAs("start");
      startBeats();
    }
  }

  // The card between rounds: what comes next, the total so far; Go (or a short wait) starts it.
  function nextRound() {
    const p = party;
    p.i += 1;
    if (p.i >= p.order.length) {
      endParty();
      return;
    }
    p.between = true;
    p.startAt = Date.now() + PARTY_GAP_MS;
    render();
    clearTimeout(p.timer);
    p.timer = setTimeout(function () { if (party === p && p.between) startRound(); }, PARTY_GAP_MS);
  }

  function renderBetween() {
    const p = party;
    const box = el("div", "hell-kg-menu hell-kg-between");
    box.setAttribute("role", "status");
    box.appendChild(el("p", "hell-kg-how", t("kgPartyRound", { n: p.i + 1, m: p.order.length })));
    const last = p.rounds[p.rounds.length - 1];
    if (last) box.appendChild(el("p", "hell-kg-best", t("kgPartyLast", { g: gameName(last.id), n: last.score })));
    box.appendChild(el("h3", "hell-kg-name hell-kg-next", t("kgPartyNext", { g: gameName(p.order[p.i]) })));
    // One line on how to play it: a party may be the first time a player meets a game.
    box.appendChild(demoBox(p.order[p.i], p.kanji, true));
    box.appendChild(el("p", "hell-kg-how hell-kg-tip-next", partyTip(p.order[p.i], p.kanji)));
    // Before round 1 there is no total yet: a big "Total 0" only took room.
    if (p.i > 0) box.appendChild(el("p", "hell-kg-big-score", t("kgPartyTotal", { n: p.total })));
    if (inRoom()) {
      liveEl = el("div", "hell-kg-live");
      box.appendChild(liveEl);
    }
    const go = button("quiz-btn primary hell-kg-go", t("kgPartyGo"), startRound);
    // Stop as in a round (Escape did it too, but a phone has no Escape).
    const row = el("div", "hell-kg-between-row");
    row.appendChild(go);
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), quitParty));
    box.appendChild(row);
    // The next round starts by itself after a short wait: say so, or a player who looked away
    // came back to a round already over with 0 points. Seen only (a status line read out every
    // second would talk over the card).
    const auto = el("p", "hell-kg-how hell-kg-auto", "");
    auto.setAttribute("aria-hidden", "true");
    box.appendChild(auto);
    const tick = function () {
      if (!auto.isConnected || party !== p || !p.between) return;
      auto.textContent = t("kgPartyAuto", { n: Math.max(1, Math.ceil((p.startAt - Date.now()) / 1000)) });
      setTimeout(tick, 250);
    };
    root.appendChild(box);
    tick();
    drawBoard(liveEl, true);
    setTimeout(function () { if (go.isConnected) go.focus({ preventScroll: true }); }, 0);
  }

  function partyTip(id, kanji) {
    if (wordKind(id)) return t("pgTip" + id.charAt(0).toUpperCase() + id.slice(1) + "Words");
    const key = { rain: "kgTipRain", twins: "kgTipTwins", pairs: "kgTipPairs", tiles: "kgTipTiles", chain: "kgTipChain", sort: "kgTipSort", truth: "kgTipTruth", bingo: "kgTipBingo", pop: "kgTipPop", gap: "kgTipGap", search: "kgTipSearch", flash: "kgTipFlash", math: "kgTipMath", odd: "kgTipOdd", sentence: "kgTipSent", echo: "kgTipEcho", brush: "kgTipBrush", stones: "kgTipStones", listen: "kgTipListen" }[id] || "kgTipRain";
    return t(kanji && KANJI_GAMES.indexOf(id) >= 0 && KANJI_ONLY.indexOf(id) < 0 ? key + "Kanji" : key);
  }

  function startRound() {
    const p = party;
    if (!p || !p.between) return;
    clearTimeout(p.timer);
    p.between = false;
    const id = p.order[p.i];
    if (id === "twins") startTwins();
    else if (id === "pairs") startPairs();
    else if (id === "tiles") startTiles();
    else if (id === "chain") startChain();
    else if (id === "sort") startSort();
    else if (id === "truth") startTruth();
    else if (id === "bingo") startBingo();
    else if (id === "pop") startPop();
    else if (id === "gap") startGap();
    else if (id === "search") startSearch();
    else if (id === "flash") startFlash();
    else if (id === "stones") startStones();
    else if (id === "brush") startBrush();
    else if (id === "echo") startEcho();
    else if (id === "listen") startListen();
    else if (KANJI_ONLY.indexOf(id) >= 0) startPick(id);
    else startRain();
    // A game with too few kana left would not start: skip it.
    if (!game) nextRound();
    else {
      stageSync();
      addLive();
      toTop();
    }
  }

  function endParty() {
    const p = party;
    const medal = partyMedal(p.total, p.order.length);
    const old = best(partyId(p.kanji));
    const newBest = setBest(partyId(p.kanji), p.total);
    party = null;
    const room = inRoom();
    if (room) roomDone(p.total);
    result = {
      party: true, game: "party", total: p.total, rounds: p.rounds, medal: medal, rmax: p.order.length,
      best: old, newBest: newBest && old > 0, credited: p.credited, room: room
    };
    result.win = sayEnd(p.total, old, newBest, "time", medal || "none");
    render();
  }

  // Escape or Stop in a party: back to the menu, nothing saved.
  function quitParty() {
    if (party) clearTimeout(party.timer);
    stoppedNote = party && !inRoom() ? { id: "party", score: party.total } : null;
    // The host's Stop ends the party for everyone (all go back to the room).
    if (party && inRoom() && MP().isHost()) {
      clearInterval(liveTimer);
      MP().lobby();
    } else if (party && inRoom()) roomDone(party.total);
    party = null;
    result = null;
    render();
    focusFirst();
  }

  function renderPartyResult() {
    const r = result;
    const box = el("div", "hell-kg-menu hell-kg-result");
    box.setAttribute("role", "status");
    box.appendChild(resultFigure(r));
    box.appendChild(el("h3", "hell-kg-name", t("kgPartyDone")));
    const m = el("p", "hell-kg-medal" + (r.medal ? " is-" + r.medal : ""), t({ gold: "kgMedalGold", silver: "kgMedalSilver", bronze: "kgMedalBronze" }[r.medal] || "kgMedalNone"));
    box.appendChild(m);
    box.appendChild(bigScore("kgPartyTotal", r.total, r));
    if (r.newBest) box.appendChild(el("p", "hell-kg-newbest", t("kgNewBest")));
    else if (r.best) box.appendChild(el("p", "hell-kg-best", t("kgBest", { n: r.best })));
    const ul = el("ul", "hell-kg-rounds");
    r.rounds.forEach(function (x) { ul.appendChild(el("li", "", t("kgPartyLast", { g: gameName(x.id), n: x.score }))); });
    box.appendChild(ul);
    if (r.credited) box.appendChild(el("p", "hell-kg-credit", t(r.credited === 1 ? "kgCredit1" : "kgCredit", { n: r.credited })));
    const again = resultActions(box);
    root.appendChild(box);
    resultShow(r);
    setTimeout(function () { if (again.isConnected) again.focus({ preventScroll: true }); }, 0);
  }

  // --- Rooms (play with friends) -------------------------------------------------
  // Start: in a room the host starts the game for everyone (the start comes back to the host too).
  function play() {
    sheet = false;
    removeSheet();
    if (inRoom()) {
      if (!MP().isHost()) return;
      const order = opts.game === "party" ? shuffle(partyGames(opts.script, opts.all, opts.party === "kanji").filter(function (g) { return ROOM_GAMES.indexOf(g) >= 0; })).slice(0, PARTY_MAX) : [];
      MP().start(opts.game, { script: opts.script, all: opts.all, mode: opts.mode, words: opts.words, twins: opts.twins, party: opts.party }, order);
      return;
    }
    start();
  }

  // Enough kana for the current options (as the menu's Start checks).
  function poolOk() {
    const g = opts.game;
    if (g === "party") return partyGames(opts.script, opts.all, opts.party === "kanji").length >= 2;
    if (opts.party === "kanji" && !src) return kanjiReady(g, opts.all);
    if (g === "pairs") return pairsPool(opts.mode, opts.script, opts.all).length >= PAIRS_MIN;
    if (g === "tiles") return tilesPool(opts.script, opts.all, opts.words).length >= TILES_MIN;
    if (g === "chain") return chainLinks(chainPool(opts.script, opts.all)).length >= CHAIN_MIN;
    if (g === "sort") return pool(opts.script, opts.all).length >= MIN_POOL && sortRules(pool(opts.script, opts.all)).length > 0;
    if (g === "bingo") return pool(opts.script, opts.all).length >= bingoMin() && !!bingoCard(pool(opts.script, opts.all));
    if (g === "gap") return tilesPool(opts.script, opts.all, "kana").length >= TILES_MIN;
    if (g === "search") return searchWords(opts.script, opts.all).length >= TILES_MIN;
    if (g === "flash") return flashWords(opts.script, opts.all).length >= TILES_MIN;
    if (NEW_GAMES.indexOf(g) >= 0) return !!firstQ(g, newScript(g), opts.all);
    return pool(opts.script, opts.all).length >= MIN_POOL;
  }

  // The host started a game: everyone takes the host's options and counts down 3, 2, 1.
  function roomBegin(m) {
    if (!root) return;
    // Only games this page knows (the relay checks too; a relay set with ?mp= might not).
    if (!m || (GAMES.indexOf(m.game) < 0 && m.game !== "party")) return;
    const kana = K();
    // The school is closed: this player sits the game out.
    if (kana && kana.isOpen && !kana.isOpen()) return;
    if (root.hidden) {
      const tab = document.querySelector('[data-kana-tab="games"]');
      if (tab) tab.click();
    }
    cancelCountdown();
    if (party) clearTimeout(party.timer);
    party = null;
    stop();
    result = null;
    const o = m.opts || {};
    // Own keys only: "k in opts" is also true for "__proto__", which would swap opts' prototype.
    Object.keys(o).forEach(function (k) { if (Object.prototype.hasOwnProperty.call(opts, k) && k !== "game") opts[k] = o[k]; });
    opts.ear = false;
    // The host's Kana / Kanji filter travels as the party kind.
    opts.set = opts.party === "kanji" ? "kanji" : "kana";
    // A source plays its own items: the host's kana options (script, kanji modes) do not apply.
    if (src) Object.keys(srcOpts).forEach(function (k) { if (k !== "game") opts[k] = srcOpts[k]; });
    opts.game = m.game;
    roomOrder = Array.isArray(m.order) ? m.order.filter(function (g) { return GAMES.indexOf(g) >= 0; }) : [];
    roomNote = "";
    hostNote = null;
    if (!poolOk()) {
      // Too few kana learned for the host's game: this player gets every kana for it.
      opts.all = true;
      if (opts.party === "kanji") opts.kSets = kanjiSetList().map(function (ws, i) { return i; });
      roomNote = "kgMpAllOn";
    }
    const c = { game: m.game, n: 3, timer: 0 };
    countdown = c;
    c.timer = setInterval(function () {
      if (countdown !== c) return;
      c.n -= 1;
      if (c.n > 0) {
        render();
        return;
      }
      cancelCountdown();
      if (opts.game === "party") startParty(roomOrder);
      else start();
      if (game) addLive();
    }, 1000);
    render();
  }

  function cancelCountdown() {
    if (countdown) clearInterval(countdown.timer);
    countdown = null;
  }

  function renderCountdown() {
    const box = el("div", "hell-kg-menu hell-kg-between");
    box.setAttribute("role", "status");
    box.appendChild(el("h3", "hell-kg-name hell-kg-next", gameName(countdown.game)));
    box.appendChild(el("p", "hell-kg-how", t("kgMpGetReady")));
    box.appendChild(el("p", "hell-kg-big-score hell-kg-count", String(countdown.n)));
    if (roomNote) box.appendChild(el("p", "hell-kg-pool", t(roomNote)));
    root.appendChild(box);
  }

  // The room's scores at the top of a round in play; this player's score goes out as it changes.
  function addLive() {
    if (!inRoom() || !root) return;
    liveEl = el("div", "hell-kg-live");
    root.insertBefore(liveEl, root.firstChild);
    drawBoard(liveEl, true);
    startScores();
  }
  function startScores() {
    clearInterval(liveTimer);
    liveTimer = setInterval(function () {
      if (!inRoom() || (!game && !party)) {
        clearInterval(liveTimer);
        return;
      }
      MP().score((party ? party.total : 0) + (game ? game.score : 0));
    }, 250);
  }

  function roomDone(n) {
    clearInterval(liveTimer);
    if (inRoom()) MP().done(n);
  }

  // Players by score. live: one compact line for a round in play; else a list with who still plays.
  function drawBoard(box, live) {
    const mp = MP();
    if (!box || !box.isConnected || !mp) return;
    const r = mp.room();
    box.innerHTML = "";
    const list = r.players.slice().sort(function (a, b) { return (b.n | 0) - (a.n | 0); });
    const ol = el("ol", "hell-kg-board" + (live ? " is-live" : ""));
    ol.setAttribute("aria-label", t("kgMpBoard"));
    list.forEach(function (p) {
      const li = el("li", p.id === r.you ? "is-you" : "");
      const ic = charIcon(p.char, live ? 18 : 22);
      if (ic) li.appendChild(ic);
      li.appendChild(el("span", "hell-kg-board-name", p.id === r.you ? t("kgMpYouName", { name: p.name }) : p.name));
      li.appendChild(el("span", "hell-kg-board-n", String(p.n | 0)));
      if (!live && !p.done) li.appendChild(el("span", "hell-kg-board-still", t("kgMpStill")));
      ol.appendChild(li);
    });
    box.appendChild(ol);
    if (live && hostNote) box.appendChild(hostLine());
  }

  // A result's buttons; in a room also the room's scores. Returns the button to focus.
  function resultActions(box) {
    const room = !!(result && result.room && inRoom());
    resultHost = room ? hostKey() : "";
    if (room) {
      box.appendChild(el("h4", "hell-kg-board-head", t("kgMpBoard")));
      boardEl = el("div", "hell-kg-roomboard");
      box.appendChild(boardEl);
      if (hostNote) box.appendChild(hostLine());
    }
    const row = el("div", "hell-kg-actions");
    // "All games", not "Back": the window's own Back (or Close) sits just below and leaves.
    const back = button("quiz-btn", t(room ? "kgMpToRoom" : "kgToGames"), function () {
      if (room && MP().isHost()) MP().lobby();
      result = null;
      render();
      focusFirst();
    });
    let first = back;
    if (room && !MP().isHost()) {
      // Only the host starts the next game.
      box.appendChild(el("p", "hell-kg-how", t("kgMpWaitNext", { name: MP().hostName() })));
    } else {
      first = button("quiz-btn primary", t("kgAgain"), play);
      row.appendChild(first);
      if (practiceUnits(result).length) row.appendChild(button("quiz-btn hell-kg-practise", t("kgPractise"), startPractise));
    }
    row.appendChild(back);
    box.appendChild(row);
    // The board fills in once the box is on the page.
    if (room) setTimeout(function () { drawBoard(boardEl, false); }, 0);
    return first;
  }

  // --- The stage (language-hell-stage.js) -----------------------------------------
  // A lantern festival on a night river behind every round, the cards between a party's rounds and
  // the score screen. It opens with the first of them and is closed (its GPU context freed) on the
  // way back to the menu. The window's tabs and buttons step aside meanwhile (.is-round), so the
  // game has the whole window; Stop and Escape leave it.
  let stageBox = null;
  let actorEl = null;
  let actorAge = 0;
  function ST() { return typeof window !== "undefined" ? window.LANGUAGE_HELL_STAGE || null : null; }
  // Listen & Look has Echo Lanterns' night: its rings of light go with a sound.
  function stageTheme() { const k = stageGame(); return k === "listen" ? "echo" : k; }
  function stageGame() {
    if (game) return game.calm ? game.back.game : game.kind || "rain";
    if (party) return party.order[party.i] || "party";
    if (countdown) return countdown.game;
    return result ? result.game : "party";
  }
  function stageSync() {
    const on = !!root && !root.hidden && !!(game || party || countdown || result);
    if (!on) {
      stageOff();
      return;
    }
    const box = root.closest ? root.closest(".hell-kana") : null;
    if (!box) return;
    if (stageBox && stageBox !== box) stageOff();
    stageBox = box;
    box.classList.add("is-round");
    root.classList.toggle("is-live", !!game);
    if (!typingNow()) tellTyping(false);
    // Stepping Stones moves the character itself; every other screen leaves it to the layout.
    root.classList.toggle("is-stones", !!game && game.kind === "stones");
    if (actorEl && !(game && game.kind === "stones")) actorEl.style.cssText = "";
    // Where the character stands: an empty box the layout places, the scene draws in it.
    if (!actorEl || !root.contains(actorEl)) {
      actorEl = el("div", "hell-kg-actor");
      actorEl.setAttribute("aria-hidden", "true");
      root.appendChild(actorEl);
    }
    actorAge = 0;
    fitKeyboard();
    watchWords();
    const s = ST();
    if (!s) return;
    s.open(box, { theme: stageTheme(), char: curChar(), frame: stageFrame });
    s.drops([], 0);
    if (s.stones) s.stones([]);
    stageFrame();
  }
  function stageOff() {
    if (!typingNow()) tellTyping(false);
    if (ST()) ST().close();
    if (fitter) fitter.disconnect();
    fitter = null;
    if (stageBox) {
      stageBox.classList.remove("is-round");
      stageBox.style.maxHeight = "";
    }
    if (root) root.classList.remove("is-live");
    stageBox = null;
    actorEl = null;
  }
  // Before every picture: the streak's lights, the falling kana, the character's place.
  function stageFrame() {
    const s = ST();
    if (!s) return;
    const g = game;
    if (g && !g.ended) s.set({ mult: mult(g.streak) });
    else if (!result) s.set({ mult: 1 });
    if (g && g.drops && !g.calm && els && els.field) {
      const f = els.field.getBoundingClientRect();
      s.drops(g.drops.map(function (d) {
        const h = d.h || 40;
        return { x: f.left + parseFloat(d.node.style.left) / 100 * f.width, y: f.top + d.y * (f.height - h) + h / 2, w: h, near: d.y > 0.75 };
      }), f.bottom - 4);
    }
    if (g && g.kind === "stones" && !g.ended) {
      s.stones(g.stones || []);
      if (g.feet) s.actor(g.feet);
      actorAge = 0;
      return;
    }
    if (actorAge <= 0 && actorEl && actorEl.isConnected) {
      actorAge = 20;
      const a = actorEl.getBoundingClientRect();
      s.actor({ x: a.left + a.width / 2, y: a.bottom, h: a.height });
    }
    actorAge -= 1;
  }
  // A right answer lets light go from its card; a miss makes the character stumble (and a kana that
  // landed splashes into the river).
  function lightAt(node, o) {
    coachDone();
    const s = ST();
    if (!s || !s.isOpen() || !node) return;
    const b = node.getBoundingClientRect();
    s.hit(b.left + b.width / 2, b.top + b.height / 2, o);
  }
  function missed(node, splash) {
    coachDone();
    if (host && host.sfx) host.sfx("miss");
    const s = ST();
    if (!s || !s.isOpen()) return;
    const b = node ? node.getBoundingClientRect() : null;
    if (b) s.miss(b.left + b.width / 2, b.bottom, { splash: !!splash });
    else s.miss();
  }
  // How wide a word is, in kana (a Latin letter is a little over half of one), as --len on its box:
  // the play area's CSS shrinks a long word to fit. Set before the next picture, whatever wrote it.
  const FIT = ".hell-kg-chain-word, .hell-kg-kanji, .hell-kg-kana, .hell-kg-face, .hell-kg-truth, .hell-kg-call, .hell-kg-clue";
  function textLen(node) {
    let n = 0;
    Array.from(node.textContent).forEach(function (c) { n += c.charCodeAt(0) > 0x2e7f ? 1 : 0.6; });
    return Math.max(1, Math.round(n * 10) / 10);
  }
  function fitWords(list) {
    const seen = [];
    list.forEach(function (m) {
      const at = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!at) return;
      const up = at.closest(FIT);
      if (up && seen.indexOf(up) < 0) seen.push(up);
      if (m.addedNodes.length) at.querySelectorAll(FIT).forEach(function (e) { if (seen.indexOf(e) < 0) seen.push(e); });
    });
    seen.forEach(function (e) { e.style.setProperty("--len", textLen(e)); });
  }
  let fitter = null;
  function watchWords() {
    if (fitter || typeof MutationObserver === "undefined") return;
    fitter = new MutationObserver(fitWords);
    fitter.observe(root, { childList: true, subtree: true, characterData: true });
    root.querySelectorAll(FIT).forEach(function (e) { e.style.setProperty("--len", textLen(e)); });
  }

  // The streak's pill: gold from x2, how far to the next step along its foot, and x5's own look.
  function streakLook() {
    const n = game.streak;
    const m = mult(n);
    els.streak.classList.toggle("is-hot", m > 1);
    els.streak.classList.toggle("is-max", m >= MULT_MAX);
    els.streak.style.setProperty("--to-next", m >= MULT_MAX ? 1 : (n % MULT_EVERY) / MULT_EVERY);
    // The English hall: a star beside the score from the moment it passes the best one.
    if (!src || party || !src.school) return;
    if (game.old === undefined) game.old = best(bestId(game.kind || "rain"));
    const past = game.old > 0 && game.score > game.old;
    if (past && !game.past && ST() && ST().isOpen()) ST().pose("cheer", 1500);
    game.past = past;
    els.score.classList.toggle("is-past", past);
  }
  // A phone's keyboard covers the page's foot without changing its height: the window ends above it.
  function fitKeyboard() {
    const v = typeof window !== "undefined" ? window.visualViewport : null;
    if (!stageBox || !v) return;
    const covered = window.innerHeight - v.height > 120 && v.scale < 1.05;
    if (!covered) {
      stageBox.style.maxHeight = "";
      return;
    }
    const top = stageBox.getBoundingClientRect().top;
    stageBox.style.maxHeight = Math.max(200, Math.round(v.offsetTop + v.height - Math.max(0, top))) + "px";
    actorAge = 0;
  }
  if (typeof window !== "undefined" && window.visualViewport && window.visualViewport.addEventListener) window.visualViewport.addEventListener("resize", fitKeyboard);

  // --- Play as ---------------------------------------------------------------
  function CH() { return typeof window !== "undefined" ? window.LANGUAGE_HELL_CHARS || null : null; }
  // Mini games from the title card (setPlain): no Play as there (the characters belong to the
  // festival and the town); every figure and voice is the hero's.
  let plain = false;
  function curChar() {
    const C = CH();
    return plain || !C ? "hero" : C.current();
  }
  // Voice lines in the language being learned: English in the games hall, Japanese in the school.
  function voiceLang() { return src && src.lang === "en" ? "en" : "ja"; }
  function sayAs(moment, o) {
    const C = CH();
    if (!C || (host && host.muted && host.muted())) return;
    C.say(curChar(), moment, voiceLang(), o);
  }
  function charName(id) {
    const C = CH();
    return C ? C.nameOf(id, hostLang(), cleanRoomName(heroName())) : "";
  }
  // A small still figure (a roster's player); null without the module or a page.
  function charIcon(id, size) {
    const C = CH();
    if (!C || typeof document === "undefined") return null;
    return C.icon(C.clean(id), { size: size || 22 });
  }
  function pickChar(id) {
    const C = CH();
    if (!C) return;
    id = C.set(id);
    if (inRoom() && MP().setChar) MP().setChar(id);
    render();
    const again = find('[data-kg-char="' + id + '"]');
    if (again) again.focus({ preventScroll: true });
    sayAs("pick", { gap: 0 });
  }
  // The "Play as" row: a radio per character (picture and name); compact in a game's window.
  function playAsRow(compact) {
    const C = CH();
    if (!C || plain) return null;
    const cur = C.current();
    const wrap = el("div", "hell-kg-playas" + (compact ? " is-compact" : ""));
    wrap.appendChild(el("span", "hell-kg-playas-label", t("kgPlayAs")));
    const seg = el("div", "hell-kg-playas-list");
    seg.setAttribute("role", "radiogroup");
    seg.setAttribute("aria-label", t("kgPlayAs"));
    C.IDS.forEach(function (id, i) {
      const on = id === cur;
      const b = button("hell-kg-playas-opt", null, function () { pickChar(id); });
      b.setAttribute("data-kg-char", id);
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle("is-on", on);
      b.title = C.aboutOf(id, hostLang());
      const ic = C.icon(id, { size: compact ? 30 : 40, pose: "idle" });
      if (on) C.animate(ic, id, { pose: "idle" });
      b.appendChild(ic);
      b.appendChild(el("span", "hell-kg-playas-name", charName(id)));
      b.addEventListener("keydown", function (e) {
        const n = C.IDS.length;
        const j = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + n - 1) % n : -1;
        if (j < 0) return;
        e.preventDefault();
        e.stopPropagation();
        const next = find('[data-kg-char="' + C.IDS[j] + '"]');
        if (next) next.click();
      });
      seg.appendChild(b);
    });
    wrap.appendChild(seg);
    if (!compact) wrap.appendChild(el("p", "hell-kg-playas-about", C.aboutOf(cur, hostLang())));
    return wrap;
  }
  // Voice beats while a round plays: a line on a streak of 5 (a cheer at 10, 20 ...) and after a
  // streak of 3 or more is lost. Watches the round's streak, so no game needs its own hook.
  let beatTimer = 0;
  let beat = null;
  function startBeats() {
    clearInterval(beatTimer);
    beat = { g: null, streak: 0 };
    beatTimer = setInterval(function () {
      if (!game && !party) {
        clearInterval(beatTimer);
        beatTimer = 0;
        return;
      }
      const g = game;
      if (!g || g.ended) return;
      if (beat.g !== g) {
        beat = { g: g, streak: g.streak | 0 };
        return;
      }
      const st = g.streak | 0;
      // A listening round has sounds of its own to hear.
      if (EAR_GAMES.indexOf(g.kind) >= 0) return;
      if (st !== beat.streak) {
        // At least 5 s between beats, so a fast streak doesn't talk over the game.
        if (st > beat.streak && st >= 5 && st % 5 === 0) sayAs(st % 10 === 0 ? "cheer" : "correct", { gap: 5 });
        else if (st === 0 && beat.streak >= 3) sayAs("miss", { gap: 2 });
        beat.streak = st;
      }
    }, 200);
  }
  // A round's end: win (a new best, top of the room, a gold or silver medal) or lose.
  function sayEnd(score, old, newBest, why, medal) {
    let win;
    if (medal) win = medal === "gold" || medal === "silver";
    else if (why === "lives" || !score) win = false;
    else if (inRoom()) {
      const r = MP().room();
      win = r.players.every(function (p) { return p.id === r.you || (p.n | 0) <= score; });
    } else win = newBest || !old || score >= old * 0.8;
    sayAs(win ? "win" : "lose", { gap: 0 });
    return win;
  }

  function heroName() {
    const h = host && host.hero ? host.hero() : null;
    return h && h.name ? String(h.name) : "";
  }

  // The name others see in a room: the hero's name unless the player typed another one
  // (kept in the save as hero.kana.mpn). Letters of any script, digits, spaces, ' and -; 16 at most.
  const ROOM_NAME_MAX = 16;
  function cleanRoomName(s) {
    let n = String(s || "");
    try { n = n.normalize("NFC"); } catch (err) { /* old engines: keep as is */ }
    try { n = n.replace(/[^\p{L}\p{M}\p{N}' -]/gu, ""); } catch (err) { n = n.replace(/[^A-Za-z0-9' -]/g, ""); }
    return Array.from(n.replace(/\s+/g, " ").trim()).slice(0, ROOM_NAME_MAX).join("").trim();
  }
  // Where the typed name is kept: hero.kana (the school), or the source's own save box.
  function nameBox() {
    if (src) return src.data ? src.data() : null;
    const h = host && host.hero ? host.hero() : null;
    return h && h.kana && typeof h.kana === "object" ? h.kana : null;
  }
  function roomName() {
    const box = nameBox();
    const own = box && typeof box.mpn === "string" ? cleanRoomName(box.mpn) : "";
    return own || cleanRoomName(heroName());
  }
  // Remember the typed name (only when it differs from the hero's; empty goes back to the hero's).
  function setRoomName(s) {
    const box = nameBox();
    if (!box) return;
    const n = cleanRoomName(s);
    if (n && n !== cleanRoomName(heroName())) box.mpn = n;
    else delete box.mpn;
  }

  function roomBar() {
    const mp = MP();
    const r = mp.room();
    const bar = el("div", "hell-kg-room");
    const head = el("p", "hell-kg-room-code");
    head.appendChild(document.createTextNode(t("kgMpRoom") + " "));
    head.appendChild(el("b", "", r.code));
    bar.appendChild(head);
    if (mp.inRoom()) {
      const ul = el("ul", "hell-kg-room-players");
      ul.setAttribute("aria-label", t("kgMpPlayers"));
      r.players.forEach(function (p) {
        const tags = [];
        if (p.id === r.host) tags.push(t("kgMpHostTag"));
        if (p.id === r.you) tags.push(t("kgMpYou"));
        const li = el("li", p.id === r.you ? "is-you" : "", tags.length ? t("kgMpTagged", { name: p.name, tags: tags.join(t("kgMpSep")) }) : p.name);
        const ic = charIcon(p.char, 22);
        if (ic) {
          li.insertBefore(ic, li.firstChild);
          li.title = charName(p.char);
        }
        ul.appendChild(li);
      });
      bar.appendChild(ul);
      if (hostNote) bar.appendChild(hostLine());
      if (mp.isHost() && r.players.length < 2) bar.appendChild(el("p", "hell-kg-how", t("kgMpShare", { code: r.code })));
    }
    bar.appendChild(button("quiz-btn hell-kg-leave", t("kgMpLeave"), function () {
      hostNote = null;
      MP().leave();
      render();
      focusFirst();
    }));
    return bar;
  }

  // Who hosts, and whether it is me (a rejoin gives me a new id under the same host).
  function hostKey() {
    const r = MP().room();
    return r.host + "|" + r.you;
  }
  function hostLine() {
    const p = el("p", "hell-kg-room-note", hostNote.you ? t("kgMpYouHost") : t("kgMpNewHost", { name: hostNote.name }));
    p.setAttribute("role", "status");
    return p;
  }

  function renderWaiting() {
    const mp = MP();
    const box = el("div", "hell-kg-menu hell-kg-wait");
    box.setAttribute("role", "status");
    if (mp.state() === "connecting") {
      box.appendChild(el("p", "hell-kg-how", t(mp.rejoining && mp.rejoining() ? "kgMpRejoin" : "kgMpConnecting")));
    } else {
      // The host's kind of game (Kanji Rain, not Kana Rain); the start sets it again.
      const rs = mp.room().set;
      if (!src && (rs === "kana" || rs === "kanji") && rs !== opts.set) {
        opts.set = rs;
        syncSet();
      }
      box.appendChild(el("h3", "hell-kg-name", gameName(mp.room().game)));
      box.appendChild(el("p", "hell-kg-how", t("kgMpWait", { name: mp.hostName() })));
    }
    root.appendChild(box);
    // Guests pick who they play as while they wait.
    const as = playAsRow(false);
    if (as) root.appendChild(as);
  }

  // Under the menu: host a room, or join one with its code.
  function friendsBox() {
    const mp = MP();
    const box = el("div", "hell-kg-mp");
    // One compact block on top: the title with its ? (how rooms work), then name, Host and Join.
    const head = el("div", "hell-kg-mp-top");
    head.appendChild(el("h3", "hell-kg-mp-head", t("kgMpHead")));
    head.appendChild(tipButton(function () { return t("kgMpHow"); }, t("kgMpHelp")));
    box.appendChild(head);
    // Your name in the room: the hero's by default; change it here before hosting or joining.
    const nameRow = el("label", "hell-kg-mp-name");
    nameRow.appendChild(el("span", "hell-kg-mp-name-label", t("kgMpName")));
    const nameInp = el("input", "hell-kana-input hell-kg-name-input");
    nameInp.type = "text";
    nameInp.maxLength = 24;
    nameInp.autocomplete = "off";
    nameInp.setAttribute("autocorrect", "off");
    nameInp.spellcheck = false;
    nameInp.value = roomName();
    nameInp.placeholder = cleanRoomName(heroName()) || t("kgMpName");
    nameRow.appendChild(nameInp);
    box.appendChild(nameRow);
    // Keep the typed name for this visit (the menu redraws), and in the save on host or join.
    nameInp.addEventListener("input", function () { setRoomName(nameInp.value); });
    function useName() {
      setRoomName(nameInp.value);
      if (host && host.save) host.save();
      return roomName();
    }
    const row = el("div", "hell-kg-mp-row");
    row.appendChild(button("quiz-btn hell-kg-host", t("kgMpHost"), function () { MP().host(useName()); }));
    const inp = el("input", "hell-kana-input hell-kg-code");
    inp.type = "text";
    inp.lang = "en";
    inp.maxLength = 4;
    inp.autocomplete = "off";
    inp.setAttribute("autocapitalize", "characters");
    inp.setAttribute("autocorrect", "off");
    inp.spellcheck = false;
    inp.placeholder = t("kgMpCode");
    inp.setAttribute("aria-label", t("kgMpCode"));
    const join = button("quiz-btn hell-kg-join", t("kgMpJoin"), function () { MP().join(inp.value, useName()); });
    inp.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      e.stopPropagation();
      join.click();
    });
    row.appendChild(inp);
    row.appendChild(join);
    box.appendChild(row);
    const err = mp.error();
    if (err) {
      const key = { missing: "kgMpErrMissing", taken: "kgMpErrTaken", full: "kgMpErrFull", bad: "kgMpErrBad", closed: "kgMpErrClosed" }[err] || "kgMpErrNet";
      const p = el("p", "hell-kg-pool is-few", t(key));
      p.setAttribute("role", "alert");
      box.appendChild(p);
    }
    return box;
  }

  // The relay's address (the panel's data-mp-url; with ?debug=1, ?mp= can point at a local one).
  function roomSetup() {
    const mp = typeof window !== "undefined" ? window.LANGUAGE_HELL_KANA_MP : null;
    if (!mp || !root) return;
    let u = root.getAttribute("data-mp-url") || "";
    try {
      const q = new URLSearchParams(window.location.search);
      // Local relays only (wrangler dev): a shared link must not send players' names elsewhere.
      if (q.get("debug") === "1" && /^wss?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/.test(q.get("mp") || "")) u = q.get("mp");
    } catch (err) { /* no query */ }
    mp.configure(u);
    mp.on({
      // The host left: the room passed host on (the longest in the room); say who has it now.
      host: function (h) {
        hostNote = { name: h.name, you: !!h.you };
        if (h.you) sayAs("turn", { gap: 0 });
        sheet = false;
        removeSheet();
      },
      change: function () {
        if (game || party) {
          drawBoard(liveEl, true);
          return;
        }
        if (countdown) return;
        if (result) {
          // A new host gets Again and Back to the room; the others see who starts next.
          if (result.room && inRoom() && hostKey() !== resultHost) {
            render();
            return;
          }
          drawBoard(boardEl, false);
          return;
        }
        // The menu: keep focus in the panel when it was there (Host and Join go away on joining).
        // In the game's window (outside root) it goes back to the same option, or to Start.
        const a = document.activeElement;
        const inSheet = !!(a && a.closest && a.closest(".hell-kg-sheet"));
        const had = !!(inSheet || root.contains(a) || a === document.body);
        const onChar = !!(a && a.hasAttribute && a.hasAttribute("data-kg-char"));
        const key = inSheet || onChar ? focusSel(a) : "";
        render();
        const back = key && find(key);
        if (back) back.focus({ preventScroll: true });
        else if (had && !root.hidden) focusFirst();
      },
      scores: function () {
        drawBoard(liveEl, true);
        drawBoard(boardEl, false);
      },
      start: roomBegin,
      // The host went back to the room: a round in play stops and everyone sees the room's menu.
      lobby: function () {
        cancelCountdown();
        clearInterval(liveTimer);
        if (party) clearTimeout(party.timer);
        party = null;
        stop();
        result = null;
        render();
        if (!root.hidden) focusFirst();
      }
    });
  }

  // --- Typing without a click on the box ------------------------------------------
  // In the games you type in, a letter typed anywhere goes to the answer: the box takes the focus
  // while the key goes down, and the browser then writes the letter there, once. Shortcuts, an IME,
  // Escape, Enter, Space and any other field are left alone.
  // An on-screen keyboard (another module's): letters by a call instead of the field. typing() is the
  // typing game in play, or null; its slot is an empty box under the answer row, shown by softKeys.
  let soft = false;
  let onTyping = null;
  let typingOn = false;
  function tellTyping(on) {
    if (!on && !typingOn) return;
    typingOn = on;
    if (onTyping) onTyping(on);
  }
  function typingNow() { return game && !game.ended && els && els.input && els.input.isConnected ? game : null; }
  function typeLetter(k) {
    const g = typingNow();
    if (!g || g.lock && g.kind !== "tiles") return false;
    let v = g.typed;
    if (k === "Backspace") v = v.slice(0, -1);
    else if (/^[a-z'-]$/i.test(k)) v += k.toLowerCase();
    else return false;
    if (g.kind === "tiles") tilesInput(v);
    else onInput(v);
    return true;
  }
  // The field stops asking for the phone's own keyboard while the on-screen one is out.
  function softKeys(on) {
    soft = !!on;
    if (!typingNow()) return;
    if (soft) els.input.setAttribute("inputmode", "none");
    else els.input.removeAttribute("inputmode");
    if (els.keys) els.keys.hidden = !soft;
  }
  function keySlot() {
    els.keys = root.appendChild(el("div", "hell-kg-keys"));
    softKeys(soft);
    tellTyping(true);
  }

  function typeAnywhere(e) {
    if (!game || game.ended || !els || !els.input || !root || root.hidden || !els.input.isConnected) return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.keyCode === 229) return;
    if (!/^[a-zａ-ｚ'-]$/i.test(e.key) && e.key !== "Backspace") return;
    const at = e.target && e.target.closest ? e.target : null;
    if (at && (at === els.input || at.isContentEditable || at.closest("input, textarea, select"))) return;
    // Another window over the game (a menu, a dialog) keeps its keys.
    const win = at ? at.closest('[role="dialog"], [aria-modal="true"], dialog') : null;
    if (win && !win.contains(root)) return;
    els.input.focus({ preventScroll: true });
  }
  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("keydown", typeAnywhere);

  // --- School hooks -------------------------------------------------------------
  function attach(h, panel) {
    host = h;
    root = panel;
    kanaHost = h;
    kanaRoot = panel;
    if (root) root.addEventListener("keydown", gameKey);
    roomSetup();
  }
  // Play on another panel with another content source (the English games hall), or with no panel go
  // back to the school's. Anything in play stops; a room stays joined. The relay address is the
  // school panel's (or this panel's data-mp-url when the school has none).
  function use(panel, source, h) {
    cancelCountdown();
    if (party) clearTimeout(party.timer);
    party = null;
    stop();
    stageOff();
    if (root) root.innerHTML = "";
    if (panel && source) {
      if (!panel.hasAttribute("data-kg-keys")) {
        panel.setAttribute("data-kg-keys", "");
        panel.addEventListener("keydown", gameKey);
      }
      const first = !root;
      root = panel;
      src = source;
      host = h || host;
      opts = srcOpts;
      if (first) roomSetup();
    } else {
      root = kanaRoot;
      src = null;
      host = kanaHost;
      opts = kanaOpts;
    }
  }
  // The Games tab was opened.
  function show() {
    // Mini-game music (language-hell.js): on while the games are shown, off when stop() leaves them.
    if (host && host.music) host.music("games");
    render();
    if (!game) setTimeout(focusFirst, 0);
  }
  // Mini games from the title card (often a new player who has learned nothing): every kana, and All
  // sets of kanji, when what is learned is too little to play. id picks a game, as a shared link
  // asks ("flash", or "kanji-flash" for its kanji kind; the kanji-only games need no prefix).
  function freshDefaults(id) {
    if (src) return;
    if (pool("", false).length < MIN_POOL) opts.all = true;
    if (kanjiPool(false).length < TWIN_KANJI_MIN) opts.kSets = kanjiSetList().map(function (w, i) { return i; });
    if (typeof id !== "string" || !id) return;
    const kj = id.indexOf("kanji-") === 0;
    const g = kj ? id.slice(6) : id === "joyo-brush" ? "brush" : id;
    if (g === "brush") brushKind(id === "joyo-brush" ? 2 : kj ? 1 : 0);
    if ((kj || id === "joyo-brush" || KANJI_ONLY.indexOf(g) >= 0) && (KANJI_GAMES.indexOf(g) >= 0 || g === "brush")) {
      opts.set = "kanji";
      opts.game = g;
    } else if (!kj && GAMES.indexOf(g) >= 0) {
      opts.set = "kana";
      opts.game = g;
    }
  }
  // From the kanji school: Brush Lantern's window, ready to write these joyo words (year 1 to 10).
  function openBrush(year, words) {
    brushKind(2);
    brushOpt("year", year);
    brushOnly = { lv: BRUSH_LEVELS.length + year, words: words.slice() };
    opts.set = "kanji";
    opts.game = "brush";
    result = null;
    sheet = true;
    show();
  }
  // Leaving the tab or closing the school: a round in play just stops.
  function stop() {
    stoppedNote = null;
    if (game) {
      game.ended = true;
      if (coach) dropCoach();
      cancelAnimationFrame(raf);
      clearTimeout(game.timer);
      game = null;
      els = null;
      // The stopped round's cards and kana leave the (hidden) panel too.
      if (root) root.innerHTML = "";
    }
    result = null;
  }
  // Escape: stops a round in play (true: handled, the school stays open).
  function escape() {
    if (countdown) {
      // Sit this room game out.
      cancelCountdown();
      render();
      focusFirst();
      return true;
    }
    if (game) {
      game.end("stop");
      return true;
    }
    if (party) {
      quitParty();
      return true;
    }
    if (result) {
      result = null;
      render();
      focusFirst();
      return true;
    }
    if (sheet) {
      closeSheet();
      return true;
    }
    return false;
  }

  window.LANGUAGE_HELL_KANA_GAMES = {
    attach: attach,
    use: use,
    render: render,
    show: show,
    // Leaving the tab or closing the school also ends a party.
    stop: function () {
      if (host && host.music) host.music(null);
      sheet = false;
      removeSheet();
      cancelCountdown();
      if (party) clearTimeout(party.timer);
      const had = !!party;
      party = null;
      stop();
      if (had && root) root.innerHTML = "";
      stageOff();
    },
    escape: escape,
    freshDefaults: freshDefaults,
    openBrush: openBrush,
    setPlain: function (on) { plain = !!on; },
    isPlain: function () { return plain; },
    playing: function () { return !!game; },
    // For an on-screen keyboard (see typeLetter). onTyping(fn): fn(true) when a typing game puts up its
    // answer box, fn(false) when it goes.
    typing: function () { return typingNow() ? { slot: els.keys, field: els.input, typed: typingNow().typed } : null; },
    typeLetter: typeLetter,
    softKeys: softKeys,
    onTyping: function (fn) { onTyping = fn; },
    // A round (or a party) runs alone: the window's Back stops it first, as Stop and Escape do.
    busy: function () { return !inRoom() && !!(game || party); },
    partyOn: function () { return !!party; },
    // For the node check.
    pool: pool,
    judge: judge,
    target: target,
    slipTipFor: slipTipFor,
    pickTrap: pickTrap,
    readTraps: readTraps,
    mult: mult,
    fallMs: fallMs,
    spawnMs: spawnMs,
    creditUnits: creditUnits,
    earnsCredit: earnsCredit,
    MIN_POOL: MIN_POOL,
    looks: looks,
    sameSound: sameSound,
    twinChoices: twinChoices,
    twinPick: twinPick,
    twinMs: twinMs,
    twinCount: twinCount,
    twinKanjiMs: twinKanjiMs,
    twinKanjiPool: twinKanjiPool,
    twinKanjiChoices: twinKanjiChoices,
    twinKanjiNext: twinKanjiNext,
    twinKanjiHint: twinKanjiHint,
    kanjiTwinsOf: kanjiTwinsOf,
    KANJI_TWIN_ROWS: KANJI_TWIN_ROWS,
    KANJI_TWIN_SETS: KANJI_TWIN_SETS,
    twinKanjiPick: twinKanjiPick,
    kanjiShare: kanjiShare,
    kanjiLookAlike: kanjiLookAlike,
    TWIN_KANJI_MIN: TWIN_KANJI_MIN,
    pairsPool: pairsPool,
    pairsWords: pairsWords,
    schoolSet: schoolSet,
    drawOne: drawOne,
    WORD_GAMES: WORD_GAMES,
    pairsDeal: pairsDeal,
    rainFallMs: rainFallMs,
    missPts: missPts,
    pairsPeekMs: pairsPeekMs,
    pairsShowMs: pairsShowMs,
    tilesPool: tilesPool,
    tilesDeal: tilesDeal,
    tilesDecoys: tilesDecoys,
    tilesCovered: tilesCovered,
    tilesStarted: tilesStarted,
    typedParts: typedParts,
    demoFor: demoFor,
    demoBox: demoBox,
    DEMOS: DEMOS,
    dropParts: dropParts,
    aimOf: aimOf,
    kanjiPool: kanjiPool,
    partyGames: partyGames,
    firstQ: firstQ,
    offered: offered,
    // Runs fn with an English source in place, as in its hall.
    withSource: function (s, fn) { const was = src; src = s; try { return fn(); } finally { src = was; } },
    partyTip: partyTip,
    chainHead: chainHead,
    chainTail: chainTail,
    chainTailIndex: chainTailIndex,
    chainPool: chainPool,
    chainLinks: chainLinks,
    chainChoices: chainChoices,
    chainMs: chainMs,
    sortRules: sortRules,
    sortRule: sortRule,
    sortMs: sortMs,
    truthQ: truthQ,
    truthMs: truthMs,
    bingoCard: bingoCard,
    bingoCalls: bingoCalls,
    bingoDone: bingoDone,
    bingoMs: bingoMs,
    bingoMin: bingoMin,
    popKana: popKana,
    popUpMs: popUpMs,
    popEveryMs: popEveryMs,
    gapQ: gapQ,
    gapMs: gapMs,
    searchWords: searchWords,
    searchAdj: searchAdj,
    searchPathOk: searchPathOk,
    searchGrid: searchGrid,
    searchMs: searchMs,
    flashWords: flashWords,
    KANJI_GAMES: KANJI_GAMES,
    KANJI_ONLY: KANJI_ONLY,
    kanjiNum: kanjiNum,
    mathNums: mathNums,
    mathQ: mathQ,
    mathMs: mathMs,
    KANJI_KINDS: KANJI_KINDS,
    kindOf: kindOf,
    oddQ: oddQ,
    oddMs: oddMs,
    sentQ: sentQ,
    sentMs: sentMs,
    kanjiWords: kanjiWords,
    kanjiFlashWords: kanjiFlashWords,
    kanjiGapWords: kanjiGapWords,
    kanjiReady: kanjiReady,
    kanjiNeed: kanjiNeed,
    judgeReading: judgeReading,
    truthQK: truthQK,
    popKanji: popKanji,
    gapQK: gapQK,
    bestId: bestId,
    flashQ: flashQ,
    flashShowMs: flashShowMs,
    flashMs: flashMs,
    echoSet: echoSet,
    echoQ: echoQ,
    echoMs: echoMs,
    echoCount: echoCount,
    mishear: mishear,
    listenSet: listenSet,
    listenQ: listenQ,
    listenCount: listenCount,
    listenNear: listenNear,
    listenMs: listenMs,
    samePic: samePic,
    soundsLike: soundsLike,
    earWhy: earWhy,
    STROKES: STROKES,
    brushPaths: brushPaths,
    brushDown: brushDown,
    brushMove: brushMove,
    brushDone: brushDone,
    brushLift: brushLift,
    brushTurns: brushTurns,
    brushKeyFits: brushKeyFits,
    brushPool: brushPool,
    brushPts: brushPts,
    BRUSH_LEVELS: BRUSH_LEVELS,
    stoneChoices: stoneChoices,
    stoneMs: stoneMs,
    // Runs fn with the clips a test names as baked (node reads the manifests itself).
    withClips: function (test, fn) { const was = clipTest; clipTest = test; try { return fn(); } finally { clipTest = was; } },
    BINGO_LINES: BINGO_LINES,
    plainRow: plainRow,
    marked: marked,
    GAMES: GAMES,
    ROOM_GAMES: ROOM_GAMES,
    NEW_GAMES: NEW_GAMES,
    partyMedal: partyMedal,
    PARTY_MS: PARTY_MS,
    PARTY_MAX: PARTY_MAX,
    // The numbers the balance bots read.
    TUNE: {
      LIVES: LIVES, MAX_ON: MAX_ON, MULT_EVERY: MULT_EVERY, MULT_MAX: MULT_MAX, RAIN_PTS: RAIN_PTS, TWIN_PTS: TWIN_PTS,
      PAIR_PTS: PAIR_PTS, PAIRS_CLEAR: PAIRS_CLEAR, PAIRS_N: PAIRS_N, TILE_PTS: TILE_PTS, TILE_PER: TILE_PER,
      TWIN_PENALTY: TWIN_PENALTY, ROUND_MS: ROUND_MS, TWIN_MS: TWIN_MS, PAIRS_MS: PAIRS_MS, TILES_MS: TILES_MS,
      PARTY_MS: PARTY_MS, MEDAL: MEDAL, CHAIN_MS: CHAIN_MS, CHAIN_PTS: CHAIN_PTS, CHAIN_TRAP: CHAIN_TRAP, CHAIN_MIN: CHAIN_MIN,
      SORT_MS: SORT_MS, SORT_PTS: SORT_PTS, SORT_EVERY: SORT_EVERY, TWIN_KANJI_PTS: TWIN_KANJI_PTS, PAIR_KANJI_PTS: PAIR_KANJI_PTS,
      TILE_KANJI_PTS: TILE_KANJI_PTS, TILE_KANJI_PER: TILE_KANJI_PER, TRUTH_MS: TRUTH_MS, TRUTH_PTS: TRUTH_PTS,
      BINGO_MS: BINGO_MS, BINGO_SIZE: BINGO_SIZE, BINGO_PTS: BINGO_PTS, BINGO_LINE: BINGO_LINE, BINGO_CLEAR: BINGO_CLEAR,
      TILES_MIN: TILES_MIN, POP_MS: POP_MS, POP_PTS: POP_PTS, POP_SWITCH: POP_SWITCH, POP_MAX_UP: POP_MAX_UP, GAP_MS: GAP_MS, GAP_PTS: GAP_PTS,
      SEARCH_MS: SEARCH_MS, SEARCH_PTS: SEARCH_PTS, SEARCH_PER: SEARCH_PER, FLASH_MS: FLASH_MS, FLASH_PTS: FLASH_PTS,
      RAIN_KANJI_SLOW: RAIN_KANJI_SLOW, RAIN_KANJI_PTS: RAIN_KANJI_PTS, TRUTH_KANJI_PTS: TRUTH_KANJI_PTS, POP_KANJI_PTS: POP_KANJI_PTS,
      GAP_KANJI_PTS: GAP_KANJI_PTS, FLASH_KANJI_PTS: FLASH_KANJI_PTS,
      MATH_MS: MATH_MS, MATH_PTS: MATH_PTS, ODD_MS: ODD_MS, ODD_PTS: ODD_PTS, SENT_MS: SENT_MS, SENT_PTS: SENT_PTS, STONE_MS: STONE_MS, STONE_PTS: STONE_PTS, STONE_WORD: STONE_WORD, STONE_KANJI_PTS: STONE_KANJI_PTS, STONE_KANJI_WORD: STONE_KANJI_WORD, BRUSH_MS: BRUSH_MS, LISTEN_MS: LISTEN_MS, LISTEN_PTS: LISTEN_PTS, ECHO_MS: ECHO_MS, ECHO_PTS: ECHO_PTS, ECHO_WORD_PTS: ECHO_WORD_PTS, ECHO_KANJI_PTS: ECHO_KANJI_PTS, ECHO_WORD_EXTRA: ECHO_WORD_EXTRA, TRUTH_KANJI_EXTRA: TRUTH_KANJI_EXTRA
    }
  };
})();
