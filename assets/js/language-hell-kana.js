// Language Hell kana school (Learn Japanese mode only).
// A scribe in town teaches hiragana, then katakana: the player sees a kana and types its
// romaji. Each kana has a small spaced-review state saved in the hero save (hero.kana).
// The data and logic run without a page (tools/language-hell-check.mjs loads this file
// in node); the overlay is wired only when the game calls init().
(function () {
  // This file's own address, to load the picture hints beside it (same ?v=) when the school opens.
  const SELF = typeof document !== "undefined" && document.currentScript ? document.currentScript.src || "" : "";
  const CALM_KEY = "rjca-language-hell-calm";
  const STUDY_KEY = "rjca-language-hell-study";
  // The player's full-screen choice for the school ("1" on, "0" off; unset: on for small screens).
  const FULL_KEY = "rjca-language-hell-kana-full";
  const NPC = "scribe";
  const SOUND_BASE = "/assets/audio/language-hell/kana/";
  const WORD_SOUND_BASE = "/assets/audio/language-hell/kana-words/";
  const JOYO_SOUND_BASE = "/assets/audio/language-hell/kanji-words/";
  const EX_SOUND_BASE = "/assets/audio/language-hell/kanji-ex/";

  // Hiragana rows in teaching order. Each kana: [kana, canonical Hepburn, other accepted spellings...].
  // The canonical romaji is also the sound clip name (kana/<romaji>.mp3).
  // Course order (Basic Japanese 1, KANA01-03): あ か が さ ざ た だ な は ば ぱ (each voiced row right after
  // its plain row), then ま や ら わ, then the combined rows; っ and long vowels open with the combined rows.
  // Katakana the same (KANA04-06). Saves from before keep their open rows (hero.kana.v 2, see data()).
  const HIRA_ROWS = [
    ["a", "basic", [["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"]]],
    ["ka", "basic", [["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"]]],
    ["ga", "voiced", [["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"]]],
    ["sa", "basic", [["さ", "sa"], ["し", "shi", "si"], ["す", "su"], ["せ", "se"], ["そ", "so"]]],
    ["za", "voiced", [["ざ", "za"], ["じ", "ji", "zi"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"]]],
    ["ta", "basic", [["た", "ta"], ["ち", "chi", "ti"], ["つ", "tsu", "tu"], ["て", "te"], ["と", "to"]]],
    ["da", "voiced", [["だ", "da"], ["ぢ", "ji", "zi", "di"], ["づ", "zu", "du"], ["で", "de"], ["ど", "do"]]],
    ["na", "basic", [["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"]]],
    ["ha", "basic", [["は", "ha"], ["ひ", "hi"], ["ふ", "fu", "hu"], ["へ", "he"], ["ほ", "ho"]]],
    ["ba", "voiced", [["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"]]],
    ["pa", "voiced", [["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぺ", "pe"], ["ぽ", "po"]]],
    ["ma", "basic", [["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"]]],
    ["ya", "basic", [["や", "ya"], ["ゆ", "yu"], ["よ", "yo"]]],
    ["ra", "basic", [["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"]]],
    ["wa", "basic", [["わ", "wa"], ["を", "wo", "o"], ["ん", "n", "nn", "n'"]]],
    ["kya", "combo", [
      ["きゃ", "kya"], ["きゅ", "kyu"], ["きょ", "kyo"],
      ["しゃ", "sha", "sya"], ["しゅ", "shu", "syu"], ["しょ", "sho", "syo"],
      ["ちゃ", "cha", "tya", "cya"], ["ちゅ", "chu", "tyu", "cyu"], ["ちょ", "cho", "tyo", "cyo"]
    ]],
    ["nya", "combo", [
      ["にゃ", "nya"], ["にゅ", "nyu"], ["にょ", "nyo"],
      ["ひゃ", "hya"], ["ひゅ", "hyu"], ["ひょ", "hyo"],
      ["みゃ", "mya"], ["みゅ", "myu"], ["みょ", "myo"]
    ]],
    ["rya", "combo", [
      ["りゃ", "rya"], ["りゅ", "ryu"], ["りょ", "ryo"],
      ["ぎゃ", "gya"], ["ぎゅ", "gyu"], ["ぎょ", "gyo"],
      ["じゃ", "ja", "zya", "jya"], ["じゅ", "ju", "zyu", "jyu"], ["じょ", "jo", "zyo", "jyo"]
    ]],
    ["bya", "combo", [
      ["びゃ", "bya"], ["びゅ", "byu"], ["びょ", "byo"],
      ["ぴゃ", "pya"], ["ぴゅ", "pyu"], ["ぴょ", "pyo"]
    ]]
  ];

  // Katakana: same sounds, same order (hiragana code points + 0x60).
  function toKata(s) {
    return String(s).replace(/[ぁ-ゖ]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) + 0x60);
    });
  }

  const ROWS = [];
  const UNIT = {};
  HIRA_ROWS.forEach(function (r) { addRow("hira", r[0], r[1], r[2], false); });
  HIRA_ROWS.forEach(function (r) { addRow("kata", r[0], r[1], r[2], true); });
  // Extended katakana (optional, after every other row): sounds Japanese borrows from other
  // languages (ファ fa, ティ ti, ヴ vu). No hiragana twin; no floor, test or progress total needs them.
  const EXT = "extra";
  const EXT_ROWS = [
    ["fa", [["ファ", "fa"], ["フィ", "fi"], ["フェ", "fe"], ["フォ", "fo"], ["ヴ", "vu"]]],
    ["ti", [
      ["ティ", "ti", "thi"], ["ディ", "di", "dhi"], ["デュ", "dyu", "dhu"],
      ["シェ", "she", "sye"], ["ジェ", "je", "zye", "jye"], ["チェ", "che", "tye", "cye"],
      ["ツァ", "tsa"], ["ウィ", "wi"], ["ウェ", "we"]
    ]]
  ];
  EXT_ROWS.forEach(function (r) { addRow("kata", r[0], EXT, r[1], false, true); });
  function addRow(script, id, group, list, kata, own) {
    const part = own ? "ext" : group === "combo" ? 3 : ["ma", "ya", "ra", "wa"].indexOf(id) >= 0 ? 2 : 1;
    const row = { index: ROWS.length, id: script + ":" + id, script: script, group: group, part: part, units: [] };
    list.forEach(function (k) {
      const unit = kata ? toKata(k[0]) : k[0];
      row.units.push(unit);
      UNIT[unit] = { kana: unit, romaji: k[1], accept: k.slice(1), row: row.index, script: script, hira: own ? "" : k[0] };
    });
    ROWS.push(row);
  }
  const ALL = ROWS.reduce(function (a, r) { return a.concat(r.units); }, []);
  // The kana that count: progress (n / 208), the checkpoint tests and the lessons' frontier.
  const CORE = ALL.filter(function (u) { return ROWS[UNIT[u].row].group !== EXT; });
  const CORE_LAST = ROWS.filter(function (r) { return r.group !== EXT; }).length - 1;
  function unitsWhere(script, group) {
    return ROWS.filter(function (r) { return r.script === script && (!group || r.group === group); })
      .reduce(function (a, r) { return a.concat(r.units); }, []);
  }
  const BASIC_HIRA = unitsWhere("hira", "basic");

  // Marks the school does not drill on their own: known once the kana they come with is. Small っ/ッ
  // and ー come with the first combined row (きゃ/キャ), as the course teaches them after ゃゅょ.
  const TAUGHT_BY = {
    "っ": "きゃ", "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お", "ゎ": "わ",
    "ッ": "キャ", "ャ": "ヤ", "ュ": "ユ", "ョ": "ヨ", "ァ": "ア", "ィ": "イ", "ゥ": "ウ", "ェ": "エ", "ォ": "オ", "ヮ": "ワ",
    "ー": "キャ"
  };

  // Spaced review: box 0-5. Two right answers in a row (without the new-kana hint) and a
  // kana counts as learned; after that each right answer pushes its next review further out.
  const LEARNED_BOX = 2;
  const MIN = 60 * 1000;
  // Opening the school with this many due: review first.
  const REVIEW_FIRST = 5;
  const INTERVAL = [0, 0, 10 * MIN, 60 * MIN, 24 * 60 * MIN, 4 * 24 * 60 * MIN];

  let host = null;
  let els = null;
  let view = "hira";
  let drill = null;
  let busy = 0;
  let lastLearned = -1;
  let chartShown = false;

  function now() { return Date.now(); }
  function t(key, vars) { return host ? host.t(key, vars) : key; }
  function hero() { return host && host.hero ? host.hero() : null; }

  function studyJa() {
    if (host && host.study) return host.study() === "ja";
    try { return window.localStorage.getItem(STUDY_KEY) === "ja"; } catch (err) { return false; }
  }

  // hero.kana = { v: 1, u: highest unlocked row, p: { kana: { b: box, d: due ms, k: learned, s: seen, r: right, w: wrong } },
  //   w: { practice word: right answers }, wm: { practice word: misses } (wm since kana-school r20; older saves have none),
  //   dg: daily goal { d: local day "YYYY-MM-DD", n: answers that day, s: day streak, l: last day the goal was met } (r21) }
  function data(h) {
    h = h || hero();
    if (!h) return null;
    if (!h.kana || typeof h.kana !== "object" || !h.kana.p || typeof h.kana.p !== "object") h.kana = { v: SAVE_V, u: 0, p: {} };
    if (typeof h.kana.u !== "number") h.kana.u = 0;
    if ((h.kana.v | 0) < SAVE_V) {
      const was = oldOpenIds(h.kana.u);
      h.kana.u = migrateFrontier(h.kana.u);
      const o = ROWS.filter(function (r) { return r.index > h.kana.u && was[r.id]; }).map(function (r) { return r.id; });
      if (o.length) h.kana.o = o;
      h.kana.v = SAVE_V;
    }
    return h.kana;
  }
  // v 2 (BJ1 course order): u, the highest row opened, counted rows in the old order (あ…わ, then the
  // voiced rows, then the combined ones). The rows it opened stay open: the new u is the last row
  // before the first one it did not open, and the rows it opened past that are kept in o (open,
  // whatever the row before them); the rest open once the row before is learned.
  const SAVE_V = 2;
  const OLD_ORDER = ["a", "ka", "sa", "ta", "na", "ha", "ma", "ya", "ra", "wa", "ga", "za", "da", "ba", "pa", "kya", "nya", "rya", "bya"];
  function oldOpenIds(u) {
    const old = [];
    ["hira", "kata"].forEach(function (sc) { OLD_ORDER.forEach(function (id) { old.push(sc + ":" + id); }); });
    ROWS.forEach(function (r) { if (r.group === EXT) old.push(r.id); });
    const open = {};
    for (let i = 0; i <= u && i < old.length; i += 1) open[old[i]] = true;
    return open;
  }
  function migrateFrontier(u) {
    const open = oldOpenIds(u);
    let k = 0;
    while (k + 1 < ROWS.length && open[ROWS[k + 1].id]) k += 1;
    return k;
  }
  function st(unit) {
    const d = data();
    if (!d) return { b: 0, d: 0, k: 0, s: 0, r: 0, w: 0 };
    let s = d.p[unit];
    if (!s || typeof s !== "object") {
      s = { b: 0, d: 0, k: 0, s: 0, r: 0, w: 0 };
      d.p[unit] = s;
    }
    return s;
  }
  function peek(unit) {
    const d = data();
    return (d && d.p[unit]) || null;
  }
  function learned(unit) {
    const s = peek(unit);
    return !!(s && s.k);
  }
  function rowMastered(i) {
    return ROWS[i].units.every(learned);
  }
  function rowOpen(i) {
    const d = data();
    return i === 0 || (d && i <= d.u) || (i > 0 && rowMastered(i - 1)) || !!(d && d.o && d.o.indexOf(ROWS[i].id) >= 0);
  }
  function frontier() {
    for (let i = 0; i <= CORE_LAST; i += 1) {
      if (!rowMastered(i)) return rowOpen(i) ? i : Math.max(0, i - 1);
    }
    return -1;
  }
  // Kana and kanji share one review list (kanji keep their state in hero.kana.p too).
  function dueList() {
    const n = now();
    return reviewed().filter(function (u) {
      const s = peek(u);
      return s && s.k && s.d <= n;
    });
  }

  // --- Kanji -----------------------------------------------------------------------
  // Kanji words from the floor-2 lines: LANGUAGE_HELL_DATA_JA.kanji = [{ word, reading, en, kr }]
  // (ja-mode/KANJI.md). One entry per (word, reading) pair there; here a word with two readings
  // (何 なに / なん, 出 で / だ) is one card that accepts either. Entry: [word, reading, en, kr, readings, examples].
  // Verb and adjective stems (働 はたら) are listed as the kanji part only; the meaning names the
  // whole word (work (働く)).
  let kanjiCache = null;
  function kanjiList() {
    if (kanjiCache) return kanjiCache;
    const data = window.LANGUAGE_HELL_DATA_JA;
    const src = data && Array.isArray(data.kanji) ? data.kanji : [];
    const list = [];
    const by = {};
    src.forEach(function (e) {
      const word = e && (e.word || e.kanji);
      const reading = e && e.reading;
      if (typeof word !== "string" || !word || typeof reading !== "string" || !reading || UNIT[word]) return;
      let row = by[word];
      if (!row) {
        row = [word, reading, e.en || "", e.kr || "", [], []];
        by[word] = row;
        list.push(row);
      } else {
        if (e.en && row[2].split(" / ").indexOf(e.en) < 0) row[2] += " / " + e.en;
        if (e.kr && row[3].split(" / ").indexOf(e.kr) < 0) row[3] += " / " + e.kr;
      }
      if (row[4].indexOf(reading) < 0) row[4].push(reading);
      // Example sentences (ex: { ja, romaji, en, kr }), one per listed pair, with the pair's reading.
      if (e.ex && typeof e.ex.ja === "string" && e.ex.ja) row[5].push(Object.assign({}, e.ex, { reading: reading }));
    });
    kanjiCache = { list: list, by: by };
    return kanjiCache;
  }
  function kanjiOf(u) {
    return u && !UNIT[u] ? kanjiList().by[u] || joyoRow(u) : null;
  }
  // --- The joyo kanji (language-hell-kanji-joyo.js): a word for every one of the 2,136, year by year --
  // Studied like the course's kanji, in sets of about eight, with the same review state (hero.kana.p).
  // hero.kana.jy: the year studied in the Kanji tab (0 or none: the course's own sets, 1 to 6 primary
  // school, 7 to 10 secondary). The rest of the game (floors, garden, games, progress) counts only the
  // course's kanji: these words never leave the school. The file comes when somebody studies them.
  const YEARS = 10;
  let joyoState = "";  // "load", "lost"
  const joyoRows = {};
  function joyo() { return (typeof window !== "undefined" && window.LANGUAGE_HELL_KANJI_JOYO) || null; }
  function joyoRow(u) {
    const J = joyo(), x = J && Object.prototype.hasOwnProperty.call(J.BY, u) ? J.BY[u] : null;
    if (!x) return null;
    return joyoRows[u] || (joyoRows[u] = [x.w, x.r, x.en, x.kr, [x.r], []]);
  }
  function joyoOnly(u) { return !UNIT[u] && !kanjiList().by[u] && !!joyoRow(u); }
  function loadJoyo(then) {
    const late = window.LANGUAGE_HELL_LATE;
    if (joyo() || joyoState === "load" || !late) return;
    joyoState = "load";
    late.load("joyo", true).then(function () { joyoState = ""; if (then) then(); }, function () { joyoState = "lost"; if (then) then(); });
  }
  // What may come up for review: the kana, the course's kanji, and the joyo words met so far.
  function reviewed() {
    const list = ALL.concat(kanjiChars()), d = data();
    if (!d || !d.jy) return list;
    if (!joyo()) {
      if (!joyoState) loadJoyo(function () { if (isOpen()) render(); });
      return list;
    }
    return list.concat(Object.keys(d.p).filter(joyoOnly));
  }
  function year() {
    const d = data();
    return Math.max(0, Math.min(YEARS, (d && d.jy) | 0));
  }
  // A set by its number: 0, 1, 2... the course's; 1000 a year on top of that, a year's own.
  function setWords(i) {
    if (i < 1000) return kanjiSets()[i];
    return joyo() ? yearSets(Math.floor(i / 1000))[i % 1000] : undefined;
  }
  const yearCache = {};
  function yearSets(y) {
    if (!joyo()) return [];
    return yearCache[y] || (yearCache[y] = joyo().sets(y).map(function (ws) { return ws.map(function (x) { return x.w; }); }));
  }
  function yearName(y) { return y <= 6 ? t("kanjiYear", { n: y }) : t("kanjiYearHigh", { n: y - 6 }); }
  function kanjiChars() {
    return kanjiList().list.map(function (e) { return e[0]; });
  }
  // Kana typed for a kanji reading: katakana read as hiragana, spaces dropped.
  function hiraOf(s) {
    return String(s || "").replace(/[\s\u3000]/g, "").replace(/[\u30a1-\u30f6]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x60);
    });
  }
  // Real readings the cards do not teach, so typing one is "other" (a gentle try again), not a miss.
  const KANJI_OTHER = {
    "一": ["ひと"], "二": ["ふた"], "四": ["し", "よ"], "十": ["とお"], "山": ["さん"], "人": ["じん", "にん"],
    "日本": ["にっぽん"], "今": ["こん"], "何": ["なに"], "来": ["く", "こ"], "一日": ["いちにち"], "二十日": ["にじゅうにち"],
    // The joyo words that have a second reading as right as the one taught.
    "日本人": ["にっぽんじん"], "寂しい": ["さみしい"], "憧憬": ["どうけい"], "株式会社": ["かぶしきかいしゃ"],
    "頬張る": ["ほほばる"], "埋める": ["うずめる"], "私立": ["わたくしりつ"], "言う": ["ゆう"], "行く": ["ゆく"],
    "今日": ["こんにち"], "何時": ["いつ"], "潜る": ["くぐる"], "偽物": ["ぎぶつ"], "凹凸": ["でこぼこ"],
    "魚": ["うお"], "鶏": ["とり"], "餌": ["え"], "夜": ["よ"], "文": ["ふみ"], "空": ["から"], "外": ["ほか"],
    "雌": ["め"], "魂": ["たま"], "暖かい": ["あったかい"], "開ける": ["ひらける"], "体育": ["たいく"],
    "拉致": ["らっち"], "泌尿器": ["ひつにょうき"], "稲妻": ["いなづま"]
  };
  // One reading against what was typed: "ok", "part" (a start of it) or "no". Romaji, or
  // (kanji only) hiragana / katakana.
  function judgeReading(r, typed) {
    const kana = hiraOf(typed);
    if (/[\u3041-\u3096\u30fc]/.test(kana)) {
      const h = hiraOf(r);
      return kana === h ? "ok" : h.indexOf(kana) === 0 ? "part" : "no";
    }
    return judgeWord(r, typed);
  }
  // The readings right here: the shown sentence's reading (ctx), else every listed one.
  function kanjiRight(kj, ctx) {
    return ctx && kj[4].indexOf(ctx) >= 0 ? [ctx] : kj[4];
  }
  // ok: a reading right here. other: a real reading of the word, but not this sentence's (or one
  // the cards don't teach). part: a start of either (keep typing). no: a miss.
  function judgeKanji(kj, typed, ctx) {
    const right = kanjiRight(kj, ctx);
    const other = kj[4].concat(KANJI_OTHER[kj[0]] || []).filter(function (r) { return right.indexOf(r) < 0; });
    let part = false;
    for (let i = 0; i < right.length; i += 1) {
      const j = judgeReading(right[i], typed);
      if (j === "ok") return "ok";
      if (j === "part") part = true;
    }
    if (part) return "part";
    for (let i = 0; i < other.length; i += 1) {
      const j = judgeReading(other[i], typed);
      if (j === "ok") return "other";
      if (j === "part") part = true;
    }
    return part ? "part" : "no";
  }
  // "なに nani / なん nan"; with a sentence, its reading first: "しち shichi (other contexts: なな nana)".
  function kanjiAnswer(kj, ctx) {
    const say = function (r) { return r + " " + wordRomaji(r); };
    const right = kanjiRight(kj, ctx);
    const rest = kj[4].filter(function (r) { return right.indexOf(r) < 0; });
    const a = right.map(say).join(" / ");
    return rest.length ? a + " (" + t("kanjiOtherCtx", { r: rest.map(say).join(" / ") }) + ")" : a;
  }
  // The reading the shown sentence uses, or "" (no sentence: tests, trouble spots).
  function exReading() {
    return (drill && drill.ex && drill.ex.reading) || "";
  }
  // A real reading, but not this one: clear the box and say so; no miss.
  function otherReading(kj, inSentence) {
    setAns("");
    flash(t(inSentence ? "kanjiOtherReading" : "kanjiOtherReadingAny", { k: kj[0] }), 4000);
  }
  // A kanji word opens once every kana in its readings is learned.
  function openKanji(words) {
    const rows = words ? words.map(kanjiOf).filter(Boolean) : kanjiList().list;
    return rows.filter(function (e) { return e[4].every(wordKnown); }).map(function (e) { return e[0]; });
  }
  function knownKanji() {
    return kanjiChars().filter(learned);
  }

  // Kanji come in small sets, as a class learns them: one set at a time, and a set the player
  // already reads can be skipped by passing its test (only that set). Words not listed here
  // (new data) join the last set.
  // In the order a Basic Japanese 1 class meets them: 1-10 (after lesson 2), money (lesson 3),
  // weekdays (lesson 4), names and dates (lesson 5), then people, time and travel (lessons 6+).
  const KANJI_SETS = [
    ["一", "二", "三", "四", "五"],
    ["六", "七", "八", "九", "十"],
    ["百", "千", "万", "円", "百円", "千円"],
    ["月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日"],
    ["山", "川", "田中", "山田", "一月", "四月", "九月", "一日", "二十日"],
    ["学生", "先生", "会社", "会社員", "医者", "日本", "中国", "人", "本"],
    ["今", "朝", "昼", "晩", "何", "何時", "午前", "午後", "毎日"],
    ["行", "来", "学校", "来週", "去年", "駅", "電車", "自転車"]
  ];
  let setCache = null;
  function kanjiSets() {
    if (setCache) return setCache;
    const by = kanjiList().by;
    const sets = KANJI_SETS.map(function (ws) { return ws.filter(function (w) { return by[w]; }); });
    const listed = [].concat.apply([], KANJI_SETS);
    kanjiChars().forEach(function (w) { if (listed.indexOf(w) < 0) sets[sets.length - 1].push(w); });
    setCache = sets.filter(function (ws) { return ws.length; });
    return setCache;
  }
  function setDone(i) {
    const ws = setWords(i);
    return !!ws && ws.every(learned);
  }
  // The set being learned: the first one not done (-1 when all are).
  function kanjiSet() {
    const y = year();
    if (y) {
      for (let i = 0; i < yearSets(y).length; i += 1) if (!setDone(y * 1000 + i)) return y * 1000 + i;
      return -1;
    }
    const sets = kanjiSets();
    for (let i = 0; i < sets.length; i += 1) if (!setDone(i)) return i;
    return -1;
  }
  // The floor a kanji set opens (FLOOR_SETS), or 0.
  function setFloor(i) {
    const f = Object.keys(FLOOR_SETS).filter(function (k) { return FLOOR_SETS[k].indexOf(i) >= 0; })[0];
    return f ? +f : 0;
  }
  function setName(i) {
    return i < 1000 ? t("kanjiSet" + i) : t("kanjiYearSet", { y: yearName(Math.floor(i / 1000)), i: i % 1000 + 1 });
  }
  function scriptDone(script) {
    return CORE.every(function (u) { return UNIT[u].script !== script || learned(u); });
  }

  // Checkpoint tests: sentences written all in one script, typed in romaji (no particles read
  // differently from their kana, like は = wa). Three random ones; two tries each.
  const TEST_SENT = {
    hira: [
      "ちかてつで だいがくに いく", "かぞくと すしを たべました", "えきで せんせいに あいました",
      "おちゃを のみながら しんぶんを よむ", "じしょと えんぴつを かばんに いれる", "あさって ともだちと やまに いく",
      "ゆきの ひに ぼうしを かぶる", "びょういんの でんわばんごうを きく", "ひゃくえんで きっぷを かう"
    ],
    kata: [
      "レストラン デ ワイン ト パン", "ホテル ノ ベッド ト テレビ", "コンビニ デ ジュース ヲ カウ",
      "スーパー デ トマト ト メロン", "キャンプ デ コーヒー ヲ ノム", "ジョギング ノ アト ビール",
      "メニュー ニ ラーメン ト ステーキ", "エレベーター ニ ペット ト ノル", "パソコン デ ニュース ヲ ミル"
    ]
  };
  // Longest answer box a test line may need (the check tool holds every TEST_SENT line to it).
  const TEST_MAX = 80;
  const TEST_LEN = 3;
  const TEST_WAIT = 10 * MIN;
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }
  // When a failed test can be taken again (0 = now). hero.kana.tf = { hira: ms, kata: ms, j0: ms }.
  function testWait(kind) {
    const d = data();
    const at = d && d.tf ? Number(d.tf[kind]) || 0 : 0;
    return Math.max(0, at - now());
  }
  // Which test the current view offers ("hira", "kata", "j<set>"), or "".
  function testKind() {
    if (!drill || drill.test || drill.words || drill.listen || drill.trouble) return "";
    if (drill.kanji) {
      const i = drill.kset;
      return i >= 0 && setWords(i) && !setDone(i) && setWords(i).every(function (w) { return kanjiOf(w)[4].every(wordKnown); }) ? "j" + i : "";
    }
    if (drill.review) return "";
    if (view === "hira" && !scriptDone("hira")) return "hira";
    if (view === "kata" && scriptDone("hira") && !scriptDone("kata")) return "kata";
    return "";
  }
  // Passed: everything the test covered counts as learned; reviews spread over the next days.
  function passTest(kind) {
    const units = kind.charAt(0) === "j" ? setWords(+kind.slice(1)) : CORE.filter(function (u) { return UNIT[u].script === kind; });
    const n = now();
    let fresh = 0;
    units.forEach(function (u) {
      const s = st(u);
      if (!s.k) fresh += 1;
      s.s = 1;
      if (!s.k) {
        s.k = 1;
        s.b = 4;
        s.d = n + INTERVAL[4] + Math.floor(Math.random() * 3 * INTERVAL[4]);
      }
    });
    const d = data();
    if (kind === "hira") d.u = Math.max(d.u, ROWS.filter(function (r) { return r.script === "kata"; })[0].index);
    if (kind === "kata") d.u = Math.max(d.u, CORE_LAST);
    drill.nLearned = (drill.nLearned | 0) + fresh;
  }

  // Floors open as the player can read them (Learn Japanese only). Hard lock: floor 1 wants the
  // 46 basic hiragana. No floor waits on a kanji set: a line shows a kanji word only once it is
  // learned, else its reading. Returns why it is shut, or "".
  const FLOOR_SETS = {};
  function floorLock(dlvl) {
    if (!studyJa() || !hero() || !(dlvl >= 1)) return "";
    const basic = BASIC_HIRA.filter(learned).length;
    if (basic < BASIC_HIRA.length) return t("kanaLockFloor", { n: basic, m: BASIC_HIRA.length });
    const need = FLOOR_SETS[dlvl] || [];
    for (let j = 0; j < need.length; j += 1) {
      const ws = kanjiSets()[need[j]];
      if (ws && !setDone(need[j])) return t("kanjiLockFloor", { set: setName(need[j]), n: ws.filter(learned).length, m: ws.length, f: dlvl });
    }
    return "";
  }
  // Soft lock: the rest of the kana (basic katakana, voiced, combined) only warn before a floor,
  // and the player may go in anyway. Returns the warning, or "" when there is nothing to say.
  function floorWarn(dlvl) {
    if (!studyJa() || !hero() || !(dlvl >= 1) || floorLock(dlvl)) return "";
    const parts = [];
    let left = 0;
    [["kanaPartKata", unitsWhere("kata", "basic")],
      ["kanaPartVoiced", unitsWhere("hira", "voiced").concat(unitsWhere("kata", "voiced"))],
      ["kanaPartCombo", unitsWhere("hira", "combo").concat(unitsWhere("kata", "combo"))]].forEach(function (p) {
      const n = p[1].filter(function (u) { return !learned(u); }).length;
      if (n) parts.push(t(p[0], { n: n }));
      left += n;
    });
    if (!left) return "";
    const l = host && host.lang ? host.lang() : "en";
    return t("kanaWarnFloor", { list: parts.join(l === "jp" ? "、" : ", "), n: left });
  }

  // --- Public helpers for the rest of the game --------------------------------
  function knownKana() {
    const out = ALL.filter(learned);
    Object.keys(TAUGHT_BY).forEach(function (c) {
      if (learned(TAUGHT_BY[c])) out.push(c);
    });
    return out;
  }
  function isKnown(unit) {
    if (UNIT[unit]) return learned(unit);
    if (TAUGHT_BY[unit]) return learned(TAUGHT_BY[unit]);
    return false;
  }
  function romajiOf(unit) {
    return UNIT[unit] ? UNIT[unit].romaji : "";
  }
  function accepts(unit) {
    return UNIT[unit] ? UNIT[unit].accept.slice() : [];
  }
  // Kana: kana/<romaji>.mp3. Practice words and kanji words: kana-words/<slug>.mp3, where slug is
  // ja-engine's ROMAJI.clipSlug of the reading in kana (ケーキ -> keeki), the name ja-voices bakes.
  // A kanji word with two readings plays its first. A missing clip is silent (remembered by the host).
  function soundUrl(unit) {
    const r = romajiOf(unit);
    if (r) return SOUND_BASE + r.replace(/[^a-z]/g, "") + ".mp3";
    return wordSoundUrl(unit);
  }
  // A practice word or kanji word (always its word clip, even a one-kana word like て).
  function wordSoundUrl(word) {
    // The joyo words have a clip each, by their code points: 橋 and 箸 read alike, but the voice falls elsewhere.
    if (joyoOnly(word)) return JOYO_SOUND_BASE + Array.from(word).map(function (c) { return c.codePointAt(0).toString(16); }).join("-") + ".mp3";
    const kj = kanjiOf(word);
    const reading = kj ? kj[1] : word && tokens(word).length ? word : "";
    const slug = reading ? wordSlug(reading) : "";
    return slug ? WORD_SOUND_BASE + slug + ".mp3" : "";
  }
  function wordSlug(kana) {
    const R = window.LANGUAGE_HELL_ROMAJI;
    if (R && typeof R.clipSlug === "function") {
      try { return String(R.clipSlug(kana) || ""); } catch (err) { /* fall through */ }
    }
    // Without ja-engine (the node check): same shape, ー as the vowel before it.
    return wordRomaji(kana).replace(/([aeiou])-/g, "$1$1").replace(/[^a-z]/g, "");
  }
  // A kanji word's example sentence: kanji-ex/<clipSlug(ex.ja)>.mp3 (ja-voices bakes them).
  // Needs ja-engine's clipSlug (the furigana form 私[わたし] reads as わたし); without it, none.
  function exampleUrl(ex) {
    const R = window.LANGUAGE_HELL_ROMAJI;
    if (!ex || typeof ex.ja !== "string" || !R || typeof R.clipSlug !== "function") return "";
    let slug = "";
    try { slug = String(R.clipSlug(ex.ja) || ""); } catch (err) { return ""; }
    return slug ? EX_SOUND_BASE + slug + ".mp3" : "";
  }
  // The example a kanji card shows this time (merged cards like 何 and 出 take turns).
  function pickExample(kj) {
    const list = (kj && kj[5]) || [];
    if (!list.length) return null;
    const s = peek(kj[0]);
    return list[(((s && s.r) | 0) + ((s && s.w) | 0)) % list.length];
  }
  // Games (language-hell-kana-games.js): best scores live in hero.kana.g.
  function gameData() {
    const d = data();
    if (!d) return null;
    if (!d.g || typeof d.g !== "object") d.g = {};
    return d.g;
  }
  // A good game round counts as one right review for kana that are due (at most max of them):
  // the same step a right answer in the review drill gives, never more. Returns how many.
  function credit(units, max) {
    const n = now();
    let c = 0;
    (units || []).forEach(function (u) {
      // Kana, and kanji words (the Kanji tab keeps their review state the same way).
      if (c >= (max | 0) || (!UNIT[u] && !kanjiOf(u))) return;
      const s = peek(u);
      if (!s || !s.k || s.d > n) return;
      s.s = 1;
      s.r = (s.r | 0) + 1;
      s.b = Math.min(5, (s.b | 0) + 1);
      s.d = n + INTERVAL[s.b];
      c += 1;
    });
    if (c && host && host.save) host.save();
    return c;
  }
  function games() { return window.LANGUAGE_HELL_KANA_GAMES || null; }

  // When the school's body holds more than it shows (the Games tab's Play with friends, a long
  // word list), its foot fades and a "More below" button sits there until the end is in view.
  function moreHint(body, wanted) {
    if (!body) return;
    const rail = document.createElement("div");
    rail.className = "hell-kana-more-rail";
    const more = document.createElement("button");
    more.type = "button";
    more.className = "hell-kana-more";
    more.tabIndex = -1;  // keys scroll the body as ever; this is for the eye and a tap
    more.setAttribute("aria-hidden", "true");
    more.hidden = true;
    rail.appendChild(more);
    body.appendChild(rail);
    let queued = false;
    function update() {
      queued = false;
      const has = body.clientHeight > 0 && (!wanted || wanted()) && body.scrollHeight - body.clientHeight - body.scrollTop > 12;
      // Only real changes: the observer below would see each write and run this again.
      if (body.classList.contains("has-more") !== has) body.classList.toggle("has-more", has);
      if (more.hidden === has) more.hidden = !has;
      const label = "▾ " + t("kanaMore");
      if (has && more.textContent !== label) more.textContent = label;
      if (rail !== body.lastElementChild) body.appendChild(rail);
    }
    function soon() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    }
    more.addEventListener("click", function () {
      body.scrollBy({ top: Math.max(80, body.clientHeight * 0.75), behavior: "smooth" });
    });
    body.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    if (window.MutationObserver) new MutationObserver(soon).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"] });
    if (window.ResizeObserver) new ResizeObserver(soon).observe(body);
    soon();
  }
  function progress() {
    const n = CORE.filter(learned).length;
    return { learned: n, total: CORE.length, due: dueList().length, frontier: frontier() };
  }
  // Short progress tag for the scribe's name in town: kana due for review, else learned / total.
  let badgeAt = 0;
  let badgeText = "";
  function badge() {
    const n = now();
    if (n - badgeAt < 1000) return badgeText;
    badgeAt = n;
    const p = progress();
    badgeText = p.due > 0 ? " · " + t("kanaBadgeDue", { n: p.due }) : " · " + p.learned + "/" + p.total;
    return badgeText;
  }
  // The town calls this once per visit; a message only when reviews are due.
  // After a lesson: what it did and when the next review comes ("Lesson done: 3 learned,
  // 10 reviewed. Next review in 10 minutes."). The game shows it once the school closes (recap()).
  let lastRecap = "";
  function recapText(d) {
    const l = d.nLearned | 0;
    const r = d.reviewed | 0;
    if (!l && !r) return "";
    const n = now();
    let next = Infinity;
    reviewed().forEach(function (u) {
      const s = peek(u);
      if (s && s.k && s.d > n && s.d < next) next = s.d;
    });
    const msg = t("kanaRecap", { l: l, r: r });
    return next < Infinity ? joinText(msg, t("kanaGainReview", { w: whenText(next - n) })) : msg;
  }
  function recap() {
    const m = lastRecap;
    lastRecap = "";
    return m;
  }

  function townNudge() {
    if (!studyJa() || !hero()) return "";
    const n = dueList().length;
    return n > 0 ? t("kanaNudge", { n: n }) : "";
  }
  function townOpts() {
    return { school: studyJa() };
  }
  // The edge arrow: point new Japanese learners to the school until the basic hiragana
  // are learned. Returns { x, y, label } or null.
  function guide(level) {
    if (!studyJa() || !level || level.dlvl !== 0 || !level.npcs) return null;
    if (!floorLock(1)) return null;
    const npc = level.npcs.filter(function (n) { return n.id === NPC; })[0];
    return npc ? { x: npc.x, y: npc.y, label: t("kanaGuide") } : null;
  }

  // A key no romaji answer has (a digit, ., !, ?, /, @...): a miss like a wrong letter. Before, the
  // judges dropped them and waited, so "1" did nothing (the user: "it ignores"). ' and - stay
  // (n', the long vowel), spaces are ignored as before, and kana are judged as kana (kanji readings).
  function stray(typed) {
    return /[^a-z'\-\s\u3041-\u3096\u30a1-\u30fc]/i.test(String(typed || ""));
  }

  // Typed romaji against one kana: "ok" (complete), "part" (still a prefix) or "no".
  // Only the school's table: the shared matcher also takes particle readings (は = wa),
  // which would teach the wrong sound for a kana on its own.
  function judge(unit, typed) {
    if (stray(typed)) return "no";
    const v = String(typed || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!v) return "part";
    const acc = accepts(unit);
    if (acc.indexOf(v) >= 0) return "ok";
    if (acc.some(function (a) { return a.indexOf(v) === 0; })) return "part";
    return "no";
  }

  // --- Words: short everyday words built only from kana the player knows ---------
  // [kana, English, Korean]. Meanings show under the word (not with the Japanese UI).
  // Grouped by the row whose kana completes the word, in teaching order, so each row opens new words.
  const WORDS = [
    // Course order (BJ1 KANA01-07): ordinary everyday words that overlap the class's word cards. Small
    // っ/ッ, ー and hiragana long vowels (せんせい, とけい) wait for the combined rows, as the class does.
    // hira:a
    ["あい", "love", "사랑"], ["あおい", "blue", "파랗다"], ["いえ", "house", "집"], ["うえ", "up, above", "위"],
    // hira:ka
    ["あき", "autumn", "가을"], ["えき", "station", "역"], ["いけ", "pond", "연못"], ["ここ", "here", "여기"], ["かお", "face", "얼굴"],
    // hira:ga
    ["かぎ", "key", "열쇠"], ["がいこく", "foreign country", "외국"], ["ごご", "afternoon, p.m.", "오후"], ["ご", "five", "오, 다섯"],
    // hira:sa
    ["すし", "sushi", "초밥"], ["そこ", "there", "거기"], ["あそこ", "over there", "저기"], ["すこし", "a little", "조금"], ["かさ", "umbrella", "우산"],
    // hira:za
    ["かぞく", "family", "가족"], ["かじ", "fire (a blaze)", "화재"],
    // hira:ta
    ["ちかてつ", "subway", "지하철"], ["つくえ", "desk", "책상"], ["そと", "outside", "밖"], ["たかい", "expensive; tall", "비싸다; 높다"],
    ["した", "below", "아래"], ["いち", "one", "일, 하나"],
    // hira:da
    ["だいがく", "university", "대학교"], ["どこ", "where", "어디"], ["でぐち", "exit", "출구"],
    // hira:na
    ["ねこ", "cat", "고양이"], ["いぬ", "dog", "개"], ["なに", "what", "무엇"], ["さかな", "fish", "물고기"], ["に", "two", "이, 둘"],
    ["なな", "seven", "칠, 일곱"],
    // hira:ha
    ["ひと", "person", "사람"], ["はは", "(my) mother", "(우리) 어머니"], ["ふね", "ship", "배"], ["ほし", "star", "별"], ["はち", "eight", "팔, 여덟"],
    // hira:ba
    ["そば", "soba noodles", "메밀국수"], ["かぶき", "kabuki", "가부키"], ["なべ", "pot", "냄비"], ["えび", "shrimp", "새우"], ["たばこ", "cigarette", "담배"],
    // hira:pa
    ["ぴかぴか", "shiny, sparkling", "반짝반짝"], ["ぺこぺこ", "starving", "배고픈"],
    // hira:ma
    ["いま", "now", "지금"], ["うみ", "sea", "바다"], ["もしもし", "hello (on the phone)", "여보세요"], ["むすめ", "(my) daughter", "(우리) 딸"],
    ["なまえ", "name", "이름"], ["あめ", "rain", "비"],
    // hira:ya
    ["やま", "mountain", "산"], ["ゆき", "snow", "눈"], ["へや", "room", "방"], ["やすみ", "day off, break", "휴일, 휴식"], ["ふゆ", "winter", "겨울"],
    ["おみやげ", "souvenir", "기념품"],
    // hira:ra
    ["れきし", "history", "역사"], ["おもしろい", "interesting, fun", "재미있다"], ["くるま", "car", "자동차"], ["さくら", "cherry blossom", "벚꽃"],
    ["いくら", "how much", "얼마"], ["よる", "night", "밤"], ["ろく", "six", "육, 여섯"],
    // hira:wa
    ["わたし", "I, me", "나, 저"], ["にほん", "Japan", "일본"], ["でんわ", "telephone", "전화"], ["えんぴつ", "pencil", "연필"],
    ["しんぶん", "newspaper", "신문"], ["かばん", "bag", "가방"], ["まんが", "manga, comics", "만화"], ["さん", "three", "삼, 셋"], ["よん", "four", "사, 넷"],
    // hira:kya (and the words with っ or a long vowel, which open here)
    ["おちゃ", "green tea", "녹차"], ["じしょ", "dictionary", "사전"], ["しゅくだい", "homework", "숙제"], ["いしゃ", "doctor", "의사"],
    ["かいしゃ", "company", "회사"], ["きょねん", "last year", "작년"], ["きゅう", "nine", "구, 아홉"], ["てちょう", "planner, notebook", "수첩"],
    ["ざっし", "magazine", "잡지"], ["きって", "stamp", "우표"], ["きっぷ", "ticket", "표"], ["あさって", "the day after tomorrow", "모레"],
    ["せんせい", "teacher", "선생님"], ["がくせい", "student", "학생"], ["えいご", "English (language)", "영어"], ["とけい", "watch, clock", "시계"],
    ["めいし", "business card", "명함"], ["ぼうし", "hat", "모자"], ["おかあさん", "mother", "어머니"], ["いいえ", "no", "아니요"],
    // hira:nya
    ["ひゃく", "hundred", "백"], ["ひゃくえん", "100 yen", "100엔"],
    // hira:rya
    ["じゅう", "ten", "십, 열"], ["りょこう", "trip, travel", "여행"], ["ぎゅうにゅう", "milk", "우유"], ["じゅぎょう", "class, lesson", "수업"],
    // hira:bya
    ["びょういん", "hospital", "병원"], ["さんびゃく", "three hundred", "삼백"], ["はっぴゃく", "eight hundred", "팔백"],
    // kata:ka (katakana a: vowel-only words barely exist)
    ["ココア", "cocoa", "코코아"], ["カカオ", "cacao", "카카오"],
    // kata:ga
    ["エイゴ", "English (language)", "영어"], ["ギガ", "gigabytes (phone data)", "기가 (데이터)"],
    // kata:sa
    ["アイス", "ice cream", "아이스크림"], ["スシ", "sushi", "초밥"], ["スイスイ", "smoothly", "술술"],
    // kata:za
    ["ジグザグ", "zigzag", "지그재그"], ["カゾク", "family", "가족"],
    // kata:ta
    ["テスト", "test", "시험"], ["タイ", "Thailand", "태국"],
    // kata:da
    ["ドア", "door", "문"], ["デスク", "desk", "책상"],
    // kata:na
    ["テニス", "tennis", "테니스"], ["ネクタイ", "necktie", "넥타이"],
    // kata:ha
    ["ナイフ", "knife", "나이프"], ["ソフト", "software; soft", "소프트웨어; 부드러운"],
    // kata:ba
    ["バス", "bus", "버스"], ["ビデオ", "video", "비디오"], ["バイク", "motorbike", "오토바이"],
    // kata:pa
    ["ピアノ", "piano", "피아노"], ["ポスト", "mailbox", "우체통"], ["パス", "pass", "패스"],
    // kata:ma
    ["トマト", "tomato", "토마토"], ["メモ", "memo, note", "메모"], ["マスク", "mask", "마스크"],
    // kata:ya
    ["ヨガ", "yoga", "요가"], ["タイヤ", "tire", "타이어"],
    // kata:ra
    ["テレビ", "TV", "텔레비전"], ["ラジオ", "radio", "라디오"], ["トイレ", "toilet", "화장실"], ["クラス", "class", "반, 수업"],
    ["カメラ", "camera", "카메라"], ["ホテル", "hotel", "호텔"], ["ミルク", "milk", "우유, 밀크"], ["カラオケ", "karaoke", "노래방"],
    ["ゼロ", "zero", "영, 제로"],
    // kata:wa
    ["ワイン", "wine", "와인"], ["レストラン", "restaurant", "레스토랑"], ["パン", "bread", "빵"], ["ペン", "pen", "펜"], ["メロン", "melon", "멜론"],
    ["パソコン", "PC, computer", "컴퓨터"], ["コンビニ", "convenience store", "편의점"], ["パンダ", "panda", "판다"],
    // kata:kya (and the words with ッ or ー, which open here)
    ["シャツ", "shirt", "셔츠"], ["キャンプ", "camping", "캠프"], ["チャンネル", "(TV) channel", "채널"],
    ["ペット", "pet", "애완동물"], ["ベッド", "bed", "침대"], ["ビール", "beer", "맥주"], ["ケーキ", "cake", "케이크"], ["ラーメン", "ramen", "라멘"],
    ["スーパー", "supermarket", "슈퍼마켓"], ["コーヒー", "coffee", "커피"], ["バター", "butter", "버터"], ["ステーキ", "steak", "스테이크"],
    ["エレベーター", "elevator", "엘리베이터"], ["インターネット", "internet", "인터넷"], ["チョコレート", "chocolate", "초콜릿"],
    // kata:nya
    ["ニュース", "news", "뉴스"], ["メニュー", "menu", "메뉴"],
    // kata:rya
    ["ジャム", "jam", "잼"], ["ジュース", "juice", "주스"], ["ジョギング", "jogging", "조깅"], ["ジャズ", "jazz", "재즈"],
    // kata:bya
    ["コンピューター", "computer", "컴퓨터"], ["インタビュー", "interview", "인터뷰"], ["ピューマ", "puma", "퓨마"],
    // kata:fa (extended, optional): clips in VOICEVOX 琴詠ニア, the kana voice
    ["ファン", "fan", "팬"], ["フォーク", "fork", "포크"], ["カフェ", "cafe", "카페"], ["ソファー", "sofa", "소파"],
    // kata:ti (extended, optional)
    ["パーティー", "party", "파티"], ["ディナー", "dinner", "저녁 식사"], ["チェック", "check", "체크"], ["シェフ", "chef", "셰프"],
    ["ウェブ", "web", "웹"],
    // ジェ デュ ツァ ウィ (playtest r18: they had no words). ヴ has none: its common words need ヴァ / ヴィ, not taught.
    ["ジェット", "jet", "제트기"], ["ジェスチャー", "gesture", "몸짓"], ["デュエット", "duet", "이중창"],
    ["モーツァルト", "Mozart", "모차르트"], ["ハロウィン", "Halloween", "핼러윈"], ["ウィンク", "wink", "눈짓"]
  ];
  const WORD_MIN = 3;
  const SMALL_Y = "ゃゅょャュョ";
  // Small vowels join the kana before them only where that pair is taught (ファ, ティ, ウィ).
  const SMALL_V = "ァィゥェォ";

  // Kana text -> units (digraphs like きょ stay one unit; spaces and punctuation drop out).
  function tokens(text) {
    const out = [];
    const s = String(text || "");
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charAt(i);
      const two = c + s.charAt(i + 1);
      if ((SMALL_Y + SMALL_V).indexOf(s.charAt(i + 1)) >= 0 && UNIT[two]) {
        out.push(two);
        i += 1;
      } else if (UNIT[c] || c === "っ" || c === "ッ" || c === "ー") out.push(c);
    }
    return out;
  }

  // Spellings one unit may take inside a word: っ doubles the next consonant, ん is a bare
  // "n" unless a vowel or y follows, ー is "-".
  function unitAlts(toks, i) {
    const tk = toks[i];
    if (tk === "っ" || tk === "ッ") {
      const out = ["xtu", "ltu", "xtsu", "ltsu"];
      if (i + 1 < toks.length) {
        unitAlts(toks, i + 1).forEach(function (b) {
          if (/^[bcdfghjkmpqrstvwz]/.test(b) && out.indexOf(b.charAt(0)) < 0) out.push(b.charAt(0));
          if (b.indexOf("ch") === 0 && out.indexOf("t") < 0) out.push("t");
        });
      }
      return out;
    }
    if (tk === "ん" || tk === "ン") {
      const out = ["nn", "n'"];
      const next = i + 1 < toks.length ? romajiOf(toks[i + 1]) : "";
      if (!/^[aiueoy]/.test(next)) out.push("n");
      return out;
    }
    if (tk === "ー") return ["-"];
    return accepts(tk);
  }

  // Typed romaji against a whole kana word: "ok", "part" or "no". The shared matcher
  // (language-hell-romaji.js) decides when it is loaded; the table below is only a fallback.
  function judgeWord(word, typed) {
    if (stray(typed)) return "no";
    const v = String(typed || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!v) return "part";
    const R = window.LANGUAGE_HELL_ROMAJI;
    if (R && typeof R.isComplete === "function" && typeof R.matchPrefix === "function") {
      try {
        if (R.isComplete(word, v)) return "ok";
        const pm = R.matchPrefix(word, v);
        return pm && pm.ok ? "part" : "no";
      } catch (err) { /* fall back */ }
    }
    const toks = tokens(word);
    const memo = {};
    function m(i, pos) {
      const key = i + ":" + pos;
      if (key in memo) return memo[key];
      let best = 0;
      if (pos === v.length) best = i === toks.length ? 2 : 1;
      else if (i < toks.length) {
        const rest = v.slice(pos);
        const alts = unitAlts(toks, i);
        for (let a = 0; a < alts.length && best < 2; a += 1) {
          const alt = alts[a];
          if (rest.indexOf(alt) === 0) best = Math.max(best, m(i + 1, pos + alt.length));
          else if (alt.indexOf(rest) === 0) best = Math.max(best, 1);
        }
      }
      memo[key] = best;
      return best;
    }
    const r = m(0, 0);
    return r === 2 ? "ok" : r === 1 ? "part" : "no";
  }

  // Canonical romaji of a word (for the answer shown after a miss).
  function wordRomaji(word) {
    const toks = tokens(word);
    let out = "";
    toks.forEach(function (tk, i) {
      const next = i + 1 < toks.length ? romajiOf(toks[i + 1]) : "";
      if (tk === "っ" || tk === "ッ") out += next.indexOf("ch") === 0 ? "t" : next.charAt(0);
      else if (tk === "ん" || tk === "ン") out += /^[aiueoy]/.test(next) ? "n'" : "n";
      else if (tk === "ー") out += "-";
      else out += romajiOf(tk);
    });
    return out;
  }

  // True when every kana in a line is learned (ASCII such as the hero's name is ignored).
  // Kanji with a reading (仕事[しごと]) show only the kanji on screen, so a line is known only when
  // each such word is learned in the Kanji tab; the rest of the line is checked kana by kana.
  const RUBY = /([\u4e00-\u9fff々〆ヶ]+)\[([ぁ-ゖ]+)\]/g;
  function knowsLine(text) {
    const s = String(text || "");
    let ok = true;
    const rest = s.replace(RUBY, function (all, base) {
      if (!learned(base)) ok = false;
      return "";
    });
    return ok && tokens(rest).every(isKnown);
  }

  // Monster lines (DATA_JA.talks, by floor) the player can read without romaji now: the
  // school's progress shown as the game's. { floors: [[floor, n, m], ...], n, m }.
  function readable() {
    const talks = window.LANGUAGE_HELL_DATA_JA && window.LANGUAGE_HELL_DATA_JA.talks;
    const by = {};
    const add = function (f, list) {
      (list || []).forEach(function (e) { if (e && e.ja) (by[f] = by[f] || {})[e.ja] = 1; });
    };
    // Kinds that go deeper than their own lines say the floor above's there (packFloor in language-hell.js).
    const data = window.LANGUAGE_HELL_DATA;
    ((data && data.monsters) || []).forEach(function (m) {
      const pack = (talks || {})[m.talk] || {};
      for (let f = 3; f <= Math.min(m.maxDun, data.tuning.maxDlvl); f += 1) {
        let from = f;
        while (from > 0 && !pack[from]) from -= 1;
        add(f, pack[from]);
      }
    });
    Object.keys(talks || {}).forEach(function (who) {
      Object.keys(talks[who] || {}).forEach(function (f) {
        add(f, talks[who][f]);
      });
    });
    const out = { floors: [], n: 0, m: 0 };
    Object.keys(by).sort().forEach(function (f) {
      const lines = Object.keys(by[f]);
      const n = lines.filter(knowsLine).length;
      out.floors.push([f, n, lines.length]);
      out.n += n;
      out.m += lines.length;
    });
    return out;
  }

  // A hiragana long vowel (おかあさん, せんせい, とけい, ぼうし): the vowel kana after a kana of the
  // same sound (え and お also take い and う). The course teaches these with ゃゅょ and っ, so such
  // words open with the first combined row, as っ does (TAUGHT_BY).
  const LONG_V = { a: "あ", i: "い", u: "う", e: "えい", o: "おう" };
  function hiraLong(word) {
    const toks = tokens(word);
    for (let i = 1; i < toks.length; i += 1) {
      const p = UNIT[toks[i - 1]];
      if (!p || p.script !== "hira" || "あいうえお".indexOf(toks[i]) < 0) continue;
      const v = LONG_V[p.romaji.slice(-1)];
      if (v && v.indexOf(toks[i]) >= 0) return true;
    }
    return false;
  }
  function wordKnown(word) {
    const toks = tokens(word);
    return toks.length > 0 && toks.every(isKnown) && (!hiraLong(word) || isKnown("っ"));
  }
  function openWords() {
    return WORDS.filter(function (w) { return wordKnown(w[0]); });
  }
  // The last row (in teaching order) a word's kana come from.
  function topRow(word) {
    let top = -1;
    tokens(word).forEach(function (u) {
      const base = UNIT[u] ? u : TAUGHT_BY[u];
      if (base && UNIT[base]) top = Math.max(top, UNIT[base].row);
    });
    if (top >= 0 && hiraLong(word)) top = Math.max(top, UNIT[TAUGHT_BY["っ"]].row);
    return top;
  }
  // A locked Words or Kanji tab names what opens it: the row to reach and the kana still to learn
  // on the way ({ row: "か", n: 7 }), or null when that cannot be said.
  function unlockAt(kind) {
    let at = -1;
    if (kind === "words") {
      const tops = WORDS.map(function (w) { return topRow(w[0]); }).filter(function (r) { return r >= 0; }).sort(function (a, b) { return a - b; });
      at = tops.length >= WORD_MIN ? tops[WORD_MIN - 1] : -1;
    } else {
      // The kanji tab asks from the set being learned, so the first card of that set.
      const ks = kanjiSet();
      (ks >= 0 ? setWords(ks).map(kanjiOf) : kanjiList().list).forEach(function (e) {
        const r = Math.max.apply(null, e[4].map(topRow));
        if (r >= 0 && (at < 0 || r < at)) at = r;
      });
    }
    if (at < 0 || at > CORE_LAST) return null;
    let n = 0;
    for (let i = 0; i <= at; i += 1) n += ROWS[i].units.filter(function (u) { return !learned(u); }).length;
    return n ? { row: ROWS[at].units[0], n: n } : null;
  }
  // How many words a row completes: their last kana in teaching order is in that row
  // (ja-content groups WORDS the same way).
  let wordRowCache = null;
  function wordsOfRow(i) {
    if (!wordRowCache) {
      wordRowCache = {};
      WORDS.forEach(function (w) {
        const top = topRow(w[0]);
        wordRowCache[top] = (wordRowCache[top] | 0) + 1;
      });
    }
    return wordRowCache[i] | 0;
  }
  // Open words the player has not tried yet (hero.kana.w has no entry for them).
  // More new words than this at once: they are spread over the rows (see nextUnit).
  const WORD_BACKLOG = 30;
  function newWords() {
    const d = data();
    const w = (d && d.w) || {};
    return openWords().filter(function (x) { return !Object.prototype.hasOwnProperty.call(w, x[0]); });
  }

  // Kana that are easy to mix up. After a miss, the ones the player has met come up soon.
  const LOOKALIKE = [
    "ぬめ", "ねれわ", "るろ", "はほ", "いり", "さき", "さち", "あお", "こい", "つし", "まも", "ぬね", "てと",
    "シツ", "ソン", "シン", "ソツ", "クケタ", "ウワ", "コユヨ", "チテ", "ヌス", "フラヲ", "ナメ", "ノメ", "マム", "ソノ",
    // ゛ and ゜ look alike at a glance.
    "ばぱ", "びぴ", "ぶぷ", "べぺ", "ぼぽ", "バパ", "ビピ", "ブプ", "ベペ", "ボポ"
  ];
  // The look-alike drill after わ / ワ (the course's KANA02 and KANA05): each set asked together.
  const LOOK_DRILL = {
    hira: ["あお", "いり", "きさ", "てと", "まも", "はほ", "ぬね", "るろ", "ねれわ"],
    kata: ["コユヨ", "クタケ", "テチ", "マム", "ウワ", "フラヲ", "ソノ", "シツ", "ソン"]
  };
  function lookReady(script) {
    return LOOK_DRILL[script].join("").split("").every(learned);
  }
  const LOOK = {};
  LOOKALIKE.forEach(function (set) {
    set.split("").forEach(function (c) {
      LOOK[c] = (LOOK[c] || []).concat(set.split("").filter(function (o) { return o !== c && (LOOK[c] || []).indexOf(o) < 0; }));
    });
  });

  // --- Drill -------------------------------------------------------------------
  function pickFrom(list, avoid) {
    const pool = list.length > 1 ? list.filter(function (e) { return e.u !== avoid; }) : list;
    let sum = 0;
    pool.forEach(function (e) { sum += e.w; });
    let r = Math.random() * sum;
    for (let i = 0; i < pool.length; i += 1) {
      r -= pool[i].w;
      if (r <= 0) return pool[i].u;
    }
    return pool.length ? pool[pool.length - 1].u : null;
  }

  function nextUnit() {
    const last = drill.cur;
    if (drill.words) {
      const d = data();
      // Words never tried come first, in teaching order (WORDS is grouped by the row that opens
      // them, so the easiest new word is next); then the least practiced at random.
      if (openWords().length >= WORD_MIN) {
        const fresh = newWords().filter(function (w) { return w[0] !== last; });
        // A big backlog (kana learned elsewhere, or by the test): not 100+ words from あ on, but
        // one row's word at a time across the rows, the row with the fewest words read first.
        if (fresh.length > WORD_BACKLOG) {
          const readIn = {};
          openWords().forEach(function (w) {
            const r = topRow(w[0]);
            readIn[r] = (readIn[r] | 0) + (d.w && Object.prototype.hasOwnProperty.call(d.w, w[0]) ? 1 : 0);
          });
          let best = null;
          fresh.forEach(function (w) {
            const r = topRow(w[0]);
            if (!best || (readIn[r] | 0) < (readIn[best.r] | 0)) best = { w: w, r: r };
          });
          return best.w[0];
        }
        if (fresh[0]) return fresh[0][0];
      }
      const list = openWords().map(function (w) {
        const tried = d.w && Object.prototype.hasOwnProperty.call(d.w, w[0]);
        const n = (d.w && d.w[w[0]]) | 0;
        return { u: w[0], w: tried ? 1 / (1 + n) : 8 };
      });
      return list.length >= WORD_MIN ? pickFrom(list, last) : null;
    }
    if (drill.kanji) return nextFrom(kanjiCards(), last);
    // Look-alikes of a kana just missed, if the player has met them.
    while (drill.queue && drill.queue.length) {
      const q = drill.queue.shift();
      if (q !== last && peek(q) && peek(q).s) return q;
    }
    if (drill.review) {
      const due = dueList();
      if (due.length) return pickFrom(due.map(function (u) { return { u: u, w: 1 }; }), last);
      // Nothing due: practice the kana whose review is closest.
      const known = reviewed().filter(learned).sort(function (a, b) { return peek(a).d - peek(b).d; }).slice(0, 8);
      if (known.length) return pickFrom(known.map(function (u) { return { u: u, w: 1 }; }), last);
      drill.review = false;
      drill.row = Math.max(0, frontier());
      if (view === "review") view = ROWS[drill.row].script;
    }
    return nextFrom(ROWS[drill.row].units, last);
  }

  // The kanji tab's cards: the set being learned (its open words); all open ones once every set is done.
  function kanjiCards() {
    const y = year();
    if (y && !joyo()) return [];
    if (drill.kset == null || drill.kset >= 0 && setDone(drill.kset)) drill.kset = kanjiSet();
    if (drill.kset < 0) return y ? openKanji([].concat.apply([], yearSets(y))) : openKanji();
    return openKanji(setWords(drill.kset));
  }

  // Same script for two kana; kanji (no kana unit) only with kanji.
  function sameKind(a, b) {
    const ua = UNIT[a];
    const ub = UNIT[b];
    if (!ua || !ub) return !ua && !ub;
    return ROWS[ua.row].script === ROWS[ub.row].script;
  }

  // Pick from a set of units (a kana row, or the open kanji).
  function nextFrom(units, last) {
    if (!units.length) return null;
    const unseen = units.filter(function (u) { const s = peek(u); return !s || !s.s; });
    const learning = units.filter(function (u) { const s = peek(u); return s && s.s && !s.k; });
    // Meet new ones one at a time, never more than three half-learned at once.
    if (unseen.length && (learning.length < 3 || !learning.filter(function (u) { return u !== last; }).length)) return unseen[0];
    const n = now();
    const list = [];
    units.forEach(function (u) {
      const s = peek(u);
      if (!s || !s.s) return;
      list.push({ u: u, w: s.k ? (s.d <= n ? 1.2 : 0.4) : (s.b === 0 ? 4 : 2.5) });
    });
    // Mix in up to three due ones from elsewhere of the same kind: hiragana in the Hiragana tab,
    // katakana in Katakana, kanji in Kanji (the user saw kanji turn up in the kana lessons; the
    // Review tab is where everything due comes together).
    dueList().filter(function (u) { return units.indexOf(u) < 0 && sameKind(u, units[0]); }).slice(0, 3).forEach(function (u) {
      list.push({ u: u, w: 1.2 });
    });
    return pickFrom(list, last);
  }

  function newPrompt() {
    if (!drill) return;
    clearTimeout(busy);
    stopExample();
    // Muted while listening (the game's sound button): nothing to hear, so back to the lessons.
    if (drill.listen && listenMuted()) {
      drill.listen = null;
      if (els) flash(t("kanaListenMuted"), 3600);
    }
    drill.cur = drill.trouble ? troubleNext() : drill.listen ? listenNext() : nextUnit();
    if (drill.trouble && !drill.cur) {
      // Every trouble spot asked once: say how it went, back to the lessons.
      const tr = drill.trouble;
      drill.trouble = null;
      drill.banner = t(tr.look ? "kanaLookDone" : "kanaTroubleDone", { n: tr.right, m: tr.list.length });
      // Back to the lessons: the tab of the row asked next (the run sat under its items' tab).
      view = ROWS[Math.max(0, drill.row | 0)].script;
      drill.cur = nextUnit();
    }
    // Picked once per prompt: the answer moves r/w, which would swap a merged card's example.
    drill.ex = drill.trouble || drill.listen ? null : pickExample(kanjiOf(drill.cur));
    drill.exSaid = false;
    const s = drill.words ? null : peek(drill.cur);
    drill.intro = !drill.listen && !drill.trouble && !drill.words && (!s || !s.s);
    drill.missed = false;
    drill.typed = "";
    drill.gain = "";
    drill.state = "ask";
    drill.pic = "";
    prompts += 1;
    drill.fresh = !!drill.words && newWords().some(function (x) { return x[0] === drill.cur; });
    runKey = "";
    if (els) {
      setAns("");
      els.input.readOnly = false;
      els.input.disabled = (drill.words || drill.kanji) && !drill.cur;
    }
    render();
    if (drill.listen) listenSay();
    else if (drill.intro) sayExample(play(drill.cur));
    focusInput();
  }

  // --- Daily goal (gentle): right answers in lessons, reviews and the Words tab count toward a small
  // goal for the local day, and days the goal is met in a row make a streak. Nothing locks or nags:
  // a missed day only starts the streak over. Listen, Trouble spots and the games stay outside it.
  const GOAL = 10;
  function dayKey(ms, back) {
    const x = new Date(ms);
    const y = new Date(x.getFullYear(), x.getMonth(), x.getDate() - (back | 0));
    const pad = function (v) { return (v < 10 ? "0" : "") + v; };
    return y.getFullYear() + "-" + pad(y.getMonth() + 1) + "-" + pad(y.getDate());
  }
  function goalState() {
    const d = data();
    if (!d) return null;
    if (!d.dg || typeof d.dg !== "object") d.dg = { d: "", n: 0, s: 0, l: "" };
    const today = dayKey(now());
    if (d.dg.d !== today) {
      d.dg.d = today;
      d.dg.n = 0;
    }
    return d.dg;
  }
  // The streak shown: still alive when the goal was met today or yesterday.
  function goalView() {
    const g = goalState();
    if (!g) return { n: 0, m: GOAL, s: 0, done: false };
    const n = now();
    const alive = g.l === dayKey(n) || g.l === dayKey(n, 1);
    return { n: Math.min(g.n | 0, GOAL), m: GOAL, s: alive ? g.s | 0 : 0, done: g.l === dayKey(n) };
  }
  function goalTick() {
    const g = goalState();
    if (!g) return;
    g.n = (g.n | 0) + 1;
    if (g.n === GOAL && g.l !== g.d) {
      g.s = g.l === dayKey(now(), 1) ? (g.s | 0) + 1 : 1;
      g.l = g.d;
      if (els) flash(t("kanaGoalDone", { m: GOAL, s: g.s }), 3600);
    }
  }
  function renderGoal() {
    if (!els.goal) return;
    const v = goalView();
    els.goal.style.setProperty("--goal", (100 * v.n / v.m).toFixed(1) + "%");
    els.goal.classList.toggle("is-done", v.done);
    els.goalText.textContent = v.n + "/" + v.m + (v.s > 1 ? " · " + t("kanaStreak", { s: v.s }) : "");
    const label = t("kanaGoal", { n: v.n, m: v.m }) + (v.s > 0 ? ". " + t("kanaStreak", { s: v.s }) : "");
    els.goal.title = label;
    els.goal.setAttribute("aria-label", label);
  }

  // --- Trouble spots: the kana and kanji words missed most in review, practised in one go -------
  // Practice only (no review box moves, so floor locks stay as they are). Practice words keep no
  // miss count (hero.kana.w counts right answers), so the list is kana and kanji words.
  const TROUBLE_MAX = 8;
  // Items { u, word, w: misses, r: rights }: kana and kanji words from their review state, practice
  // words from hero.kana.wm / .w (a practice word like て is a word item, apart from the kana て).
  function troubleItems() {
    const d = data();
    const items = reviewed().map(function (u) {
      const s = peek(u);
      return { u: u, word: false, w: s ? s.w | 0 : 0, r: s ? s.r | 0 : 0 };
    });
    const wm = d && d.wm && typeof d.wm === "object" ? d.wm : {};
    const wr = d && d.w && typeof d.w === "object" ? d.w : {};
    WORDS.forEach(function (x) {
      if (wm[x[0]] | 0) items.push({ u: x[0], word: true, w: wm[x[0]] | 0, r: wr[x[0]] | 0 });
    });
    return items.filter(function (x) { return x.w > 0; })
      .sort(function (a, b) { return b.w - a.w || b.w / (b.w + b.r) - a.w / (a.w + a.r); })
      .slice(0, TROUBLE_MAX);
  }
  function troubleList() {
    return troubleItems().map(function (x) { return x.u; });
  }
  // The tab a trouble-spot run sits under: the kind most of its items are (hiragana, katakana,
  // kanji words or words; a tie goes to the first of those).
  function troubleTab(list) {
    const n = { hira: 0, kata: 0, kanji: 0, words: 0 };
    list.forEach(function (x) {
      const k = x.word ? "words" : UNIT[x.u] ? UNIT[x.u].script : "kanji";
      n[k === "ext" ? "kata" : k] += 1;
    });
    return ["hira", "kata", "kanji", "words"].reduce(function (a, b) { return n[b] > n[a] ? b : a; }, "hira");
  }
  function startTrouble() {
    const list = troubleItems();
    if (!drill || !list.length) return;
    drill.test = null;
    drill.listen = null;
    drill.words = false;
    drill.kanji = false;
    drill.banner = "";
    drill.trouble = { list: shuffled(list), i: 0, right: 0 };
    view = troubleTab(list);
    newPrompt();
  }
  // The look-alike drill: each set's kana together (shuffled), sets in a random order. Practice only,
  // like the trouble spots (the same run: right first time is counted, reviews are unchanged).
  function startLook(script) {
    if (!drill || !lookReady(script)) return;
    const list = [];
    shuffled(LOOK_DRILL[script]).forEach(function (set) {
      shuffled(set.split("")).forEach(function (u) { list.push({ u: u }); });
    });
    drill.test = null;
    drill.listen = null;
    drill.words = false;
    drill.kanji = false;
    drill.review = false;
    drill.banner = "";
    drill.trouble = { list: list, i: 0, right: 0, look: true };
    view = script;
    newPrompt();
  }
  function troubleNext() {
    const tr = drill.trouble;
    const it = tr.i < tr.list.length ? tr.list[tr.i++] : null;
    tr.word = !!(it && it.word);
    return it ? it.u : null;
  }
  function troubleSay(u) {
    return drill.trouble && drill.trouble.word ? playUrl(wordSoundUrl(u)) : play(u);
  }
  function troubleInput(v) {
    const u = drill.cur;
    const word = drill.trouble.word;
    const kj = word ? null : kanjiOf(u);
    const j = word ? judgeWord(u, v) : kj ? judgeKanji(kj, v) : judge(u, v);
    if (j === "other") {
      otherReading(kj);
      return;
    }
    if (j === "ok") {
      if (!drill.missed) {
        drill.trouble.right += 1;
        // Right first time: one miss off its count, so a fixed trouble spot leaves the list
        // (it stayed there for good before). The look-alike drill keeps no counts.
        if (!drill.trouble.look) uncountMiss(u, word);
      }
      drill.state = "right";
      if (host && host.sfx) host.sfx("right");
      render();
      const said = troubleSay(u);
      waitNext(900);
      holdForClip(said);
      return;
    }
    if (j !== "no") return;
    drill.typed = v.trim();
    const key = word ? slipKey([u], v) : kj ? slipKey(kj[4], v) : "";
    drill.slip = key ? { word: u, key: key } : null;
    setAns("");
    shake();
    if (host && host.sfx) host.sfx("miss");
    if (!drill.missed) {
      drill.missed = true;
      drill.state = "miss";
      troubleSay(u);
    }
    render();
  }
  function uncountMiss(u, word) {
    const d = data();
    if (!d) return;
    if (word) {
      if (d.wm && d.wm[u] > 0) d.wm[u] -= 1;
    } else {
      const st0 = peek(u);
      if (st0 && st0.w > 0) st0.w -= 1;
    }
    if (host && host.save) host.save();
  }
  function renderTrouble() {
    const tr = drill.trouble;
    const u = drill.cur;
    const kj = tr.word ? null : kanjiOf(u);
    els.lesson.textContent = t(tr.look ? "kanaLookHead" : "kanaTroubleHead", { i: tr.i, m: tr.list.length });
    setBig(u, tr.word ? tokens(u) : [u]);
    els.big.classList.toggle("is-word", !!kj || tr.word);
    els.big.classList.toggle("is-combo", !kj && !tr.word && u.length > 1);
    els.big.classList.toggle("is-right", drill.state === "right");
    els.big.classList.toggle("is-wrong", drill.state === "miss");
    els.big.title = t("kanaHear");
    els.big.setAttribute("aria-label", u + " · " + t("kanaHear"));
    els.meaning.textContent = kj ? meaningOfKanji(kj) : tr.word ? meaningOf(u) : "";
    const ans = tr.word ? wordRomaji(u) : kj ? kanjiAnswer(kj) : altText(u);
    let hint = t(tr.word ? "kanaWordAsk" : kj ? "kanjiAsk" : "kanaAsk");
    if (drill.state === "right") hint = t("kanaRight", { r: ans });
    else if (drill.missed) {
      hint = missText(ans, tr.word ? ans : kj ? wordRomaji(kj[4][0]) : UNIT[u].romaji);
      if (drill.slip && drill.slip.word === u) hint = joinText(hint, t(drill.slip.key));
    }
    els.hint.textContent = hint;
    els.hint.className = "hell-kana-hint" + (drill.state === "right" ? " is-right" : drill.missed ? " is-wrong" : "");
    showBanner();
    renderDots(tr.list.filter(function (x) { return !x.word; }).map(function (x) { return x.u; }), u);
  }
  // The Chart's trouble block: the list with how often each was missed, and one button to practise it.
  function renderTroubleBlock() {
    const list = troubleItems();
    if (!list.length) return;
    const sec = el("section", "hell-kana-chart-sec hell-kana-trouble");
    sec.appendChild(el("h3", "hell-kana-chart-h", t("kanaTrouble")));
    const row = el("p", "hell-kana-trouble-list");
    list.forEach(function (it) {
      const chip = el("span", "hell-kana-trouble-chip");
      const k = el("span", "hell-kana-trouble-k", it.u);
      k.lang = "ja";
      chip.appendChild(k);
      chip.appendChild(el("span", "hell-kana-trouble-n", " ×" + it.w));
      chip.setAttribute("aria-label", t("kanaTroubleMissed", { k: it.u, n: it.w }));
      row.appendChild(chip);
    });
    sec.appendChild(row);
    const go = el("button", "quiz-btn hell-kana-trouble-go", t("kanaTroubleGo"));
    go.type = "button";
    go.addEventListener("click", startTrouble);
    sec.appendChild(go);
    els.chart.appendChild(sec);
  }

  // --- Listen (optional): hear a learned kana or practice word, type its romaji ---------------
  // Practice only: no review box moves, so nothing here opens or shuts a floor. Needs sound.
  function listenMuted() {
    return !!(host && host.muted && host.muted());
  }
  function listenPool() {
    return {
      kana: ALL.filter(learned),
      words: WORDS.map(function (w) { return w[0]; }).filter(function (w) { return wordKnown(w) && !!wordSoundUrl(w); })
    };
  }
  // Muted, the first press says so; a second press within a few seconds turns the sound on and
  // starts. The game's Muted button sits behind the school, so "unmute first" meant closing it.
  let listenAskAt = 0;
  function startListen() {
    if (!drill) return;
    if (listenMuted()) {
      if (host && host.unmute && now() - listenAskAt < 8000) {
        listenAskAt = 0;
        host.unmute();
      } else {
        listenAskAt = now();
        flash(t(host && host.unmute ? "kanaListenUnmute" : "kanaListenMuted"), 8000);
        return;
      }
      if (listenMuted()) return;
    }
    if (!listenPool().kana.length) return;
    if (view === "games" && games()) games().stop();
    drill.test = null;
    drill.trouble = null;
    drill.words = false;
    drill.kanji = false;
    drill.banner = "";
    drill.listen = { n: 0, right: 0, word: false, last: "" };
    if (view !== "hira" && view !== "kata") view = "hira";
    newPrompt();
  }
  function stopListen() {
    if (!drill) return;
    drill.listen = null;
    drill.banner = "";
    newPrompt();
  }
  // About two in five are words once some are readable; never the same one twice in a row.
  function listenNext() {
    const L = drill.listen;
    const p = listenPool();
    L.word = p.words.length > 0 && Math.random() < 0.4;
    const all = L.word ? p.words : p.kana;
    const list = all.filter(function (u) { return u !== L.last; });
    const pick = (list.length ? list : all)[Math.floor(Math.random() * (list.length || all.length))] || null;
    L.last = pick;
    return pick;
  }
  function listenUrl(u) {
    return drill && drill.listen && drill.listen.word ? wordSoundUrl(u) : soundUrl(u);
  }
  function listenSay() {
    return drill && drill.cur ? playUrl(listenUrl(drill.cur)) : Promise.resolve(0);
  }
  function listenInput(v) {
    const L = drill.listen;
    const u = drill.cur;
    const j = L.word ? judgeWord(u, v) : judge(u, v);
    if (j === "ok") {
      if (!drill.missed) L.right += 1;
      L.n += 1;
      drill.state = "right";
      if (host && host.sfx) host.sfx("right");
      render();
      waitNext(900);
      return;
    }
    if (j !== "no") return;
    drill.typed = v.trim();
    const key = L.word ? slipKey([u], v) : "";
    drill.slip = key ? { word: u, key: key } : null;
    setAns("");
    shake();
    if (host && host.sfx) host.sfx("miss");
    if (!drill.missed) {
      // First miss: show what it was and say it again, so the sound meets its kana.
      drill.missed = true;
      drill.state = "miss";
      listenSay();
    }
    render();
  }
  function renderListen() {
    const L = drill.listen;
    const u = drill.cur;
    const shown = drill.state === "right" || drill.missed;
    els.lesson.textContent = t("kanaListenHead", { n: L.right, m: L.n });
    els.big.classList.toggle("is-word", L.word && shown);
    els.big.classList.toggle("is-combo", !L.word && shown && !!u && u.length > 1);
    els.big.classList.toggle("is-right", drill.state === "right");
    els.big.classList.toggle("is-wrong", drill.state === "miss");
    if (shown && u) setBig(u, L.word ? tokens(u) : [u]);
    else setBig("🔊", ["🔊"]);
    els.big.title = t("kanaListenAgain");
    els.big.setAttribute("aria-label", (shown && u ? u + " · " : "") + t("kanaListenAgain"));
    els.meaning.textContent = shown && L.word ? meaningOf(u) : "";
    const ans = !u ? "" : L.word ? wordRomaji(u) : altText(u);
    let hint = t("kanaListenAsk");
    if (drill.state === "right") hint = t("kanaRight", { r: ans });
    else if (drill.missed) {
      hint = missText(ans, L.word ? ans : UNIT[u].romaji);
      if (drill.slip && drill.slip.word === u) hint = joinText(hint, t(drill.slip.key));
    }
    els.hint.textContent = hint;
    els.hint.className = "hell-kana-hint" + (drill.state === "right" ? " is-right" : drill.missed ? " is-wrong" : "");
    showBanner();
    renderDots([], u);
  }

  // Asked to hear a kana (click, Space) while the game is muted: say why it is silent.
  function hear(unit) {
    if (!soundUrl(unit)) return;
    if (host && host.muted && host.muted() && els) {
      flash(t("kanaMuted"), 2600);
      return;
    }
    const said = drill && drill.listen && unit === drill.cur ? listenSay() : play(unit);
    // Heard again while a right answer waits: wait for this clip too, or the next card cuts it.
    if (drill && drill.state === "right" && drill.cur === unit) holdForClip(said);
  }

  // A short floating note under the title (does not move the drill).
  let flashTimer = 0;
  // The note is a status region: shown first and filled a moment later, or a screen reader may
  // skip text that was already there when it appeared.
  let flashFill = 0;
  function flash(msg, ms) {
    els.sound.hidden = false;
    els.sound.textContent = "";
    clearTimeout(flashFill);
    flashFill = setTimeout(function () { els.sound.textContent = msg; }, 60);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { els.sound.hidden = true; }, ms);
  }

  // Banners ("Row learned!"): inline when there is room; on a cramped phone the drill
  // scrolls to the kana and would hide them, so they show once as the floating note.
  let flashed = "";
  function showBanner() {
    const msg = drill.banner || "";
    const body = els.drill.parentNode;
    const cramped = fitting || !!body && body.clientHeight < 300 && !!window.matchMedia && window.matchMedia("(max-width: 560px)").matches;
    els.banner.textContent = msg;
    els.banner.hidden = !msg || cramped;
    // Long enough to read: about 15 characters a second, 3.2 to 8 s.
    // (The welcome only says what our keys show anyway: the first one is ringed.)
    if (msg && cramped && msg !== flashed && !(fitting && msg === t("kanaWelcomeTouch"))) flash(msg, Math.min(8000, Math.max(3200, msg.length * 65)));
    flashed = msg;
  }

  // Which clips are baked (kana/manifest.json, kana-words/manifest.json), so a speaker icon shows
  // only where a tap says something. null until both are read: no icons, the taps work as before.
  let clips = null;
  function loadClips() {
    if (clips || typeof fetch !== "function") return;
    const get = function (u) {
      return fetch(u).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    };
    Promise.all([get(SOUND_BASE + "manifest.json"), get(WORD_SOUND_BASE + "manifest.json")]).then(function (m) {
      clips = { kana: m[0].sounds || {}, words: m[1].words || {} };
      if (isOpen()) render();
    });
  }
  function hasClip(url) {
    if (!clips || !url) return false;
    if (url.indexOf(JOYO_SOUND_BASE) === 0) return true; // every one of them (tools/language-hell-brush-check.mjs)
    const slug = url.slice(url.lastIndexOf("/") + 1).replace(/\.mp3$/, "");
    if (url.indexOf(SOUND_BASE) === 0) return Object.prototype.hasOwnProperty.call(clips.kana, slug);
    if (url.indexOf(WORD_SOUND_BASE) === 0) return Object.prototype.hasOwnProperty.call(clips.words, slug);
    return false;
  }
  // The big card's speaker icon (CSS, .has-clip): the lesson and review tile already says its kana
  // when tapped; the icon shows that it does (the user asked for cards "clickable with a music
  // icon"; the chart cells keep their tap and get none). None in a test or with no baked clip.
  function markHear() {
    if (!els || !els.big) return;
    let url = "";
    if (drill && !drill.test && drill.cur) {
      url = drill.listen ? listenUrl(drill.cur) : drill.words ? wordSoundUrl(drill.cur) : soundUrl(drill.cur);
    }
    els.big.classList.toggle("has-clip", view !== "chart" && view !== "games" && hasClip(url));
  }

  // Resolves to the clip's length in seconds (0 when nothing played).
  function play(unit) {
    if (!unit) return Promise.resolve(0);
    const url = drill && drill.words ? wordSoundUrl(unit) : soundUrl(unit);
    return playUrl(url);
  }
  function playUrl(url) {
    if (!url || !host || !host.playUrl) return Promise.resolve(0);
    try {
      const p = host.playUrl(url);
      // An older host gives nothing back: guess a short word.
      return p && typeof p.then === "function" ? p.catch(function () { return 0; }) : Promise.resolve(0.8);
    } catch (err) {
      return Promise.resolve(0);
    }
  }

  // Once the example's reading shows (new card, a miss, a right answer), its sentence clip plays
  // once, after the word's own clip. A right answer waits for it (any key still moves on).
  let exTok = 0;
  let exPlaying = false;
  let exEnd = 0;
  function sayExample(wordDone, again) {
    if (!drill || !drill.kanji || drill.exSaid || !drill.ex) return false;
    const url = exampleUrl(drill.ex);
    if (!url || (host && host.muted && host.muted())) return false;
    // A right answer plays a sentence only the first time this sitting: 33 cards each held ~3 s
    // on every right answer dragged. The intro, a miss, a tap and Space still play it.
    const heard = drill.exHeard || (drill.exHeard = {});
    if (heard[url] && drill.state === "right" && !again) return false;
    heard[url] = true;
    drill.exSaid = true;
    const d = drill;
    const cur = d.cur;
    const tok = ++exTok;
    const live = function () { return drill === d && d.cur === cur && tok === exTok && isOpen(); };
    Promise.resolve(wordDone).then(function (sec) {
      if (!live()) return 0;
      return new Promise(function (res) {
        setTimeout(function () { res(live() ? playUrl(url) : 0); }, (sec || 0) * 1000 + 250);
      });
    }).then(function (sec) {
      if (!live()) return;
      exPlaying = sec > 0;
      exEnd = now() + (sec || 0) * 1000;
      // Hold a right answer on screen while the sentence plays; a missing clip moves on now.
      if (d.state === "right") waitNext(sec > 0 ? sec * 1000 + 600 : 300);
    });
    return true;
  }
  function stopExample() {
    exTok += 1;
    if (exPlaying && host && host.stopUrl) {
      try { host.stopUrl(); } catch (err) { /* silent */ }
    }
    exPlaying = false;
  }

  function answerWord(ok) {
    drill.banner = "";
    play(drill.cur);
    scoreWord(drill.cur, ok, drill.missed);
    if (ok) {
      drill.state = "right";
      if (host && host.sfx) host.sfx("right");
      if (host && host.save) host.save();
      render();
      waitNext(800);
    } else {
      drill.missed = true;
      drill.state = "miss";
      if (host && host.sfx) host.sfx("miss");
      if (host && host.save) host.save();
      render();
      setAns("");
      shake();
      focusInput();
    }
  }

  // After a right answer: short pause, then the next prompt. The input keeps focus and stays
  // editable, so a phone keyboard stays up (Android closes it on a read-only box; iOS did not), and
  // the next key skips the pause (onInput: Android keyboards send no usable keydown).
  let busyAt = 0;
  let doneText = "";
  function waitNext(ms) {
    doneText = ans;
    clearTimeout(busy);
    busyAt = now() + ms;
    busy = setTimeout(function () {
      if (isOpen()) newPrompt();
    }, ms);
  }
  // A kana clip runs 0.65-0.8 s, longer than the 650 ms pause, and a new kana's card plays its own
  // clip at once, which stopped the last one mid-sound and ran the two together. Hold the right
  // answer until its clip ends, plus a breath (any key still skips). The pause is never shortened.
  const CLIP_GAP = 220;
  function holdForClip(said) {
    const d = drill;
    const cur = d.cur;
    const t0 = now();
    Promise.resolve(said).then(function (sec) {
      if (!sec || drill !== d || d.cur !== cur || d.state !== "right" || !isOpen()) return;
      const end = t0 + sec * 1000 + CLIP_GAP;
      if (end > busyAt) waitNext(Math.max(0, end - now()));
    });
  }

  // --- Speak in the Words and Kanji drills (ja-speak) --------------------------------------
  // Hold the mic button (or Ctrl) and say the word. The game owns the microphone and the
  // recognizer (host.speak). A spoken match goes the same way as typing it; a miss never costs
  // the review box (recognition errors are not the learner's): it only shows what was heard.
  // Single kana are too short to recognize reliably, so their drills have no mic.
  let speaking = false;
  function speakGoals() {
    if (!drill || !drill.cur) return [];
    if (drill.words) return [drill.cur];
    const kj = kanjiOf(drill.cur);
    return kj ? kj[4].slice() : [];
  }
  function speakShown() {
    const sp = host && host.speak;
    return !!(sp && drill && (drill.words || drill.kanji) && drill.cur && !drill.intro &&
      drill.state === "ask" && view !== "chart" && sp.ready());
  }
  function updateMic() {
    if (!els || !els.mic) return;
    els.mic.hidden = !speaking && !speakShown();
    els.mic.classList.toggle("is-on", speaking);
    els.mic.setAttribute("aria-pressed", speaking ? "true" : "false");
    const label = t("speakBtn").replace("🎙", "").trim();
    els.mic.setAttribute("aria-label", label);
    els.mic.title = label + " (Ctrl)";
  }
  function speakDown() {
    if (speaking || !speakShown()) return;
    speaking = true;
    updateMic();
    // The tab's other words go in too, so a wrong word comes back as heard ("Heard: せんせい")
    // instead of as silence.
    const others = drill.words ? WORDS.map(function (w) { return w[0]; }) :
      kanjiList().list.reduce(function (a, e) { return a.concat(e[4]); }, []);
    const goals = speakGoals();
    host.speak.start(goals.concat(others.filter(function (w) { return goals.indexOf(w) < 0; })), speakUp).catch(function () {
      speaking = false;
      updateMic();
      flash(t("speakMic"), 2600);
    });
  }
  function speakUp() {
    if (!speaking) return;
    speaking = false;
    updateMic();
    const goals = speakGoals();
    const cur = drill && drill.cur;
    host.speak.stop().then(function (r) {
      if (!drill || drill.cur !== cur || drill.state !== "ask") return;
      const texts = [r && r.text].concat((r && r.alts) || []).filter(Boolean);
      if (!texts.length) {
        flash(t("speakNone"), 2600);
        return;
      }
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = 0; j < goals.length; j += 1) {
          if (host.speak.pass(texts[i], goals[j])) {
            setAns(wordRomaji(goals[j]));
            answer(true);
            return;
          }
        }
      }
      const hint = host.speak.hint(texts[0], goals[0] || "");
      flash(t("speakHeard", { text: host.speak.label(texts[0]) }) + " " +
        (hint ? t("speakMissPart", { line: hint }) : t("speakMiss")), 4000);
      if (host.sfx) host.sfx("miss");
    }, function () {
      flash(t("speakError"), 2600);
    });
  }

  // What one answer does to a kana's or kanji word's review state, and to the daily goal. The school's
  // drill and the memory garden (language-hell-garden.js) both count through here, so they never
  // disagree. how: { missed: the answer was already shown, intro: the new-kana hint is up }.
  // Returns { wasDue, gain: "learned", "review" or "" }. The caller saves.
  function score(unit, ok, how) {
    const s = st(unit);
    const n = now();
    const wasDue = !!s.k && s.d <= n;
    let gain = "";
    if (ok) {
      if (how && how.missed) {
        // Typed after seeing the answer: practice only.
      } else if (how && how.intro) {
        s.s = 1;
      } else if (s.k && s.d > n) {
        // Learned and not due yet: practice only. Moving the box up here would send a kana
        // to the 4-day box after one sitting, and its review would never come back soon.
        s.r = (s.r | 0) + 1;
      } else {
        s.s = 1;
        s.r = (s.r | 0) + 1;
        s.b = Math.min(5, (s.b | 0) + 1);
        if (s.b >= LEARNED_BOX && !s.k) {
          s.k = 1;
          gain = "learned";
        } else if (wasDue) gain = "review";
        s.d = n + INTERVAL[s.b];
      }
      goalTick();
    } else if (!(how && how.intro)) {
      s.s = 1;
      s.w = (s.w | 0) + 1;
      s.b = s.k ? 1 : 0;
      s.d = n;
    }
    return { wasDue: wasDue, gain: gain };
  }
  // The same for a practice word (hero.kana.w counts right answers, hero.kana.wm misses).
  function scoreWord(word, ok, missed) {
    const d = data();
    if (!d) return;
    if (!d.w || typeof d.w !== "object") d.w = {};
    // Tried once (right or wrong): no longer "new".
    if (!Object.prototype.hasOwnProperty.call(d.w, word)) d.w[word] = 0;
    if (ok) {
      if (!missed) d.w[word] = (d.w[word] | 0) + 1;
      goalTick();
    } else {
      // One miss per card (later tries only shake), kept for Trouble spots.
      if (!d.wm || typeof d.wm !== "object") d.wm = {};
      d.wm[word] = (d.wm[word] | 0) + 1;
    }
  }

  function answer(ok) {
    if (drill.words) {
      answerWord(ok);
      return;
    }
    const unit = drill.cur;
    let rowDone = false;
    const got = score(unit, ok, { missed: drill.missed, intro: drill.intro });
    const wasDue = got.wasDue;
    drill.banner = "";
    drill.gain = got.gain;
    if (ok) {
      if (got.gain === "learned") {
        drill.nLearned = (drill.nLearned | 0) + 1;
        if (!drill.review && UNIT[unit] && rowMastered(UNIT[unit].row)) rowDone = true;
      } else if (got.gain === "review") drill.reviewed = (drill.reviewed | 0) + 1;
      drill.state = "right";
      if (host && host.sfx) host.sfx("right");
    } else {
      drill.missed = true;
      drill.state = "miss";
      if (host && host.sfx) host.sfx("miss");
      if (!drill.intro) {
        // Ask this kana again soon, with its look-alikes in between.
        drill.queue = (LOOK[unit] || []).slice(0, 2).concat([unit]);
      }
    }
    // The sentence still playing (from the card's intro or a miss): let it finish, no word clip over it.
    const left = exPlaying ? exEnd - now() : 0;
    const said = left > 0 ? null : play(unit);
    const saying = said ? sayExample(said) : false;
    if (rowDone) {
      const d = data();
      const nextRow = UNIT[unit].row + 1;
      // The last core row: the extended row opens, but it is optional, so the drill goes to review.
      const intoExt = nextRow < ROWS.length && ROWS[nextRow].group === EXT && ROWS[nextRow - 1].group !== EXT;
      if (nextRow < ROWS.length && !intoExt) {
        d.u = Math.max(d.u, nextRow);
        drill.row = nextRow;
        // Last hiragana row: katakana opens (the drill moves to its tab), so say that.
        const toKata = ROWS[nextRow].script !== ROWS[UNIT[unit].row].script;
        view = ROWS[nextRow].script;
        drill.banner = t(toKata ? "kanaKataOpen" : "kanaRowDone");
        // Short: the monster lines it unlocked are counted in the Chart, not here.
        const fresh = openWords().length >= WORD_MIN ? wordsOfRow(UNIT[unit].row) : 0;
        if (fresh) drill.banner = joinText(drill.banner, t("kanaRowWords", { n: fresh }));
      } else {
        drill.banner = t(intoExt ? "kanaExtOpen" : "kanaAllDone");
        drill.review = true;
        view = "review";
      }
    } else if (drill.gain === "learned" && drill.kanji && drill.kset >= 0 && setDone(drill.kset)) {
      // A kanji set learned: say so and name the next one (the drill moves on to it).
      const was = setName(drill.kset), y = year();
      let next = kanjiSet();
      if (next < 0 && y && y < YEARS) {
        // The year is done: on to the next one.
        data().jy = y + 1;
        next = kanjiSet();
      }
      drill.banner = t(next >= 0 ? "kanjiSetDone" : "kanjiSetAll", { set: was, next: next >= 0 ? setName(next) : "" });
      drill.kset = next;
    } else if (drill.gain === "learned" && !drill.review && UNIT[unit] && ROWS[UNIT[unit].row].units.length > 5) {
      // Long rows (nine combined kana): a small win every three learned.
      const r = ROWS[UNIT[unit].row].units;
      const k = r.filter(learned).length;
      if (k % 3 === 0) drill.banner = t("kanaRowPart", { n: k, m: r.length });
    } else if (ok && wasDue && drill.review && dueList().length && drill.reviewed % 10 === 0) {
      // Reviews come in rounds of ten, so a long list still has a finish line.
      drill.banner = t("kanaReviewRound", { n: drill.reviewed, m: dueList().length });
    } else if (ok && wasDue && drill.review && !dueList().length) {
      // Last due kana done: say so, then go back to learning new ones.
      drill.banner = t("kanaReviewDone");
      if (frontier() >= 0) {
        drill.review = false;
        drill.row = frontier();
        view = ROWS[drill.row].script;
      }
    }
    if (host && host.save) host.save();
    render();
    if (ok) {
      // Saying the example: wait for it (sayExample sets the real pause); typing still skips.
      const ms = saying ? 6000 : left > 0 ? Math.max(650, left + 400) : rowDone ? 1400 : 650;
      waitNext(ms);
      if (said && !saying) holdForClip(said);
    } else {
      setAns("");
      shake();
      focusInput();
    }
  }

  // --- The answer and the text field ---------------------------------------------------
  // A phone keyboard with word suggestions does not type letters: it composes a word in the field and
  // may rewrite it whenever it likes (a correction, a tapped suggestion, a capital, a space). Setting
  // the field's text meanwhile breaks into its word, and many put the old letters back. So the answer
  // (ans) is kept apart: while the keyboard composes, the field is left alone and the answer is what
  // came after the part already used (base); once it stops, the field is made equal to the answer.
  let ans = "";
  let held = "";         // the answer's letters that stand in the used part of the field
  let base = 0;          // how much of the field is used
  let last = "";         // the field as last read (plain)
  let composing = false;
  let pending = false;   // kana or kanji being composed: shown, judged when they are done
  let gone = "";         // text just taken out of the field: a keyboard may still hold it
  let goneAt = 0;
  let latinWords = false; // this keyboard composes romaji (a vowel stayed a letter), not kana
  const RAW_MAX = 24;    // a word this long is cut off at the next answer (the field has a limit)

  // Full-width letters (ａ) and typographic marks as a plain key types them, one for one. A phone's
  // capital first letter is its own doing.
  function plain(v) {
    const f = String(v || "").replace(/[\uff21-\uff3a\uff41-\uff5a]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
      .replace(/[\uff0d\u2010-\u2015]/g, "-").replace(/[\u3000\u00a0]/g, " ").replace(/[\u2018\u2019\u02bc\uff07]/g, "'");
    return touch() ? f.replace(/[A-Z]/g, function (c) { return c.toLowerCase(); }) : f;
  }
  function setAns(v) {
    const raw = els.input.value;
    ans = v;
    pending = false;
    if (composing && (v || raw.length < RAW_MAX)) {
      held = v;
      base = raw.length;
      last = plain(raw);
      return;
    }
    composing = false;
    if (raw !== v) {
      if (touch() && !v) {
        gone = plain(raw);
        goneAt = now();
      }
      els.input.value = v;
    }
    held = "";
    base = 0;
    last = plain(v);
  }
  // The keyboard is done with its word: the field holds the answer again, and nothing else.
  function settle() {
    if (!composing && els.input.value !== ans) setAns(ans);
  }
  // Reads the field after a change. Returns null when nothing is to be judged, else the answer now
  // (v), the one before (old), and whether several letters came at once behind typed ones (many).
  function readField(e) {
    const type = (e && e.inputType) || "";
    composing = !!(e && e.isComposing);
    const raw = els.input.value;
    const f = plain(raw);
    const old = ans;
    const waited = pending;
    if (f === last && !waited) return null;
    if (gone) {
      if (f.length > gone.length && f.indexOf(gone) === 0) {
        // The word before is back, with the new letter behind it: only that letter counts.
        base = gone.length;
        held = old;
        last = gone;
      } else if (f === gone && (f.length > 1 || now() - goneAt < 60)) {
        base = f.length;
        held = old;
        last = f;
        return null;
      }
    }
    gone = "";
    let p = 0;
    while (p < f.length && p < last.length && f.charAt(p) === last.charAt(p)) p += 1;
    let q = 0;
    while (q < f.length - p && q < last.length - p && f.charAt(f.length - 1 - q) === last.charAt(last.length - 1 - q)) q += 1;
    const cut = last.slice(p, last.length - q);
    const add = f.slice(p, f.length - q);
    const other = /[^\x00-\x7f]/;  // kana, kanji, Hangul...
    const byKeyboard = touch() || composing || !e || /^(insertReplacementText|insertCompositionText|insertFromComposition)$/.test(type);
    if (cut && add && byKeyboard && !other.test(cut + add)) {
      // Letters already typed were changed into others: a correction or a suggestion, not a key.
      held = cut.trim() ? old : old.replace(/\s+$/, "") + (drill && drill.test ? " " : "");
      base = f.length;
    } else if (cut && !add) {
      // Backspace, also past the letters this answer has in the field.
      const n = Math.min(base, p + cut.length) - Math.min(base, p);
      base -= n;
      held = held.slice(0, Math.max(0, held.length - n));
    } else if (add && !cut && p < base) {
      base += add.length;
    }
    last = f;
    const fresh = f.slice(base);
    ans = held + fresh;
    // Outside the tests no answer has a space (a suggestion or a double tap brings one along).
    // Two spaces make a phone write ". ".
    if (!(drill && drill.test) && !other.test(ans)) ans = (touch() ? ans.replace(/[.,!?]\s+/g, "") : ans).replace(/\s+/g, "");
    if (composing) {
      if (other.test(fresh)) latinWords = false;
      else if (/[aiueo]/i.test(raw.slice(base))) latinWords = true;
      // Kana on their way (か, still to be 火), and a computer's Japanese input before it has any (ｋ).
      pending = other.test(fresh) || (!touch() && /[\uff21-\uff3a\uff41-\uff5a]/.test(raw.slice(base)));
      if (pending) return null;
    } else {
      pending = false;
    }
    if (ans === old && !waited) return null;
    return { v: ans, old: old, many: touch() && !!old && add.length > 1 };
  }

  // Kana or kanji typed with a Japanese input method (IME) left on: clear them and say to type romaji
  // (the game's tipIme) instead of judging them wrong. False when the answer is not to be judged.
  function foldIme() {
    // A kanji word's reading may be typed in hiragana (kanji only: kana and words stay romaji).
    // The IME turning it into kanji is not an answer: clear it and say to type the reading.
    if (kanaReadingOk() && /[\u3041-\u30fc\u3400-\u9fff]/.test(ans)) {
      if (/[\u3400-\u9fff]/.test(ans)) {
        setAns("");
        flash(t("tipKanjiKana"), 6000);
        return false;
      }
      return true;
    }
    if (/[\u3041-\u30fa\u3400-\u9fff]/.test(ans)) {
      setAns("");
      flash(t("tipIme"), 6000);
      return false;
    }
    return true;
  }
  // What the answer so far is worth: "ok", "part", "other" (kanji) or "no".
  function verdict(v) {
    const u = drill.cur;
    if (drill.listen) return drill.listen.word ? judgeWord(u, v) : judge(u, v);
    const kj = kanjiOf(u);
    if (drill.trouble) return drill.trouble.word ? judgeWord(u, v) : kj ? judgeKanji(kj, v) : judge(u, v);
    return drill.words ? judgeWord(u, v) : kj ? judgeKanji(kj, v, exReading()) : judge(u, v);
  }

  // The item asked is a kanji word (Kanji tab, review, trouble spots or the kanji test), not by ear.
  function kanaReadingOk() {
    if (!drill || drill.listen) return false;
    if (drill.test) return !!kanjiOf(drill.test.items[drill.test.i]);
    if (drill.words || (drill.trouble && drill.trouble.word)) return false;
    return !!(drill.cur && kanjiOf(drill.cur));
  }

  function onInput(e) {
    takeInput(e);
    // An input method may still have a word to say right after it ends one: the field waits for that.
    if (e) settle();
    else setTimeout(function () { settle(); renderTyped(); }, 0);
    light();
  }
  function takeInput(e) {
    const got = readField(e);
    if (!got || !foldIme()) return;
    judgeTyped(got);
  }
  function judgeTyped(got) {
    if (drill && !drill.test && drill.state === "right") {
      // Typing ahead during the pause after a right answer: the letters past the answer start
      // the next prompt (a hardware keyboard's keydown has done so already).
      const extra = ans.indexOf(doneText) === 0 ? ans.slice(doneText.length) : ans;
      if (!/[a-z'-]/i.test(extra) || doneText.indexOf(ans) === 0) {
        setAns(doneText);
        return;
      }
      clearTimeout(busy);
      newPrompt();
      setAns(extra.replace(/^\s+/, ""));
      if (drill.state === "right") return;
    }
    if (!drill || drill.test || drill.state === "right") return;
    if (!drill.cur) return;
    const v = ans;
    if (verdict(v) === "no") {
      // A whole word put behind the typed letters is the keyboard's guess: no miss, the letters stay.
      if (got.many) {
        setAns(got.old);
        return;
      }
      // A kanji's reading on a keyboard that composes: "c" may be on its way to か. A vowel that
      // stays a letter tells it types romaji; from then on a miss shows at once.
      if (composing && kanaReadingOk() && !latinWords) {
        pending = true;
        return;
      }
    }
    if (drill.listen) {
      listenInput(v);
      return;
    }
    if (drill.trouble) {
      troubleInput(v);
      return;
    }
    const kj = kanjiOf(drill.cur);
    const j = drill.words ? judgeWord(drill.cur, v) : kj ? judgeKanji(kj, v, exReading()) : judge(drill.cur, v);
    if (j === "ok") {
      answer(true);
      return;
    }
    if (j === "other") {
      otherReading(kj, !!exReading());
      return;
    }
    if (j === "no") {
      drill.typed = v.trim();
      // Word and kanji drills: the shared matcher's tip for this slip (ん before a vowel, っ, ー, small ゃ...).
      const R = window.LANGUAGE_HELL_ROMAJI;
      // Kanji drills: the first reading the letters before the slip still fit.
      if ((drill.words || kj) && R && R.slipTip) {
        const key = slipKey(drill.words ? [drill.cur] : kanjiRight(kj, exReading()), v);
        drill.slip = key ? { word: drill.cur, key: key } : null;
      }
      if (drill.missed || drill.intro) {
        // Already shown the answer (or the hint): just ask again.
        setAns("");
        shake();
        if (host && host.sfx) host.sfx("miss");
        if (drill.missed) render();
        return;
      }
      answer(false);
    }
  }

  // The shared matcher's tip for a slip in a word (ん before a vowel, っ, ー, small ゃ...), or "".
  function slipKey(reads, v) {
    const R = window.LANGUAGE_HELL_ROMAJI;
    if (!R || !R.slipTip || stray(v)) return "";  // a digit or symbol is no romaji slip: no tip
    const typed = String(v || "").toLowerCase().replace(/[^a-z'-]/g, "");
    let key = "";
    for (let i = 0; i < reads.length && !key && typed; i += 1) {
      // The key that missed is the first one the reading refuses (more than one letter can
      // land at once: a paste, an IME composition), not always the last.
      let n = typed.length - 1;
      while (n > 0 && !R.accepts(reads[i], typed.slice(0, n))) n -= 1;
      key = R.slipTip(reads[i], typed.slice(0, n), typed.charAt(n));
    }
    return key;
  }

  // --- The kana fills with light as it is typed ------------------------------------
  // There is no answer box to look at: each kana on the tile fills from the left by how much of its
  // romaji is in (も: "m" half, "mo" all), a word's kana one after the other, a kanji word by its
  // reading. The letters themselves stand small under the tile, over the real (unseen) text field.
  // Filling is only a variable per kana (--p), so a key never waits for it.
  let run = null;  // the units on the tile: [{ el, u }], or null for ✓ and …
  let runKey = "";
  // Text on the tile. toks: the units that fill one after the other. The same text again keeps its
  // elements: the fill goes on from where it is, and a screen reader does not read the tile again.
  function setBig(text, toks) {
    const key = (toks ? toks.join("|") : "-") + "/" + text;
    if (run && runKey === key && els.big.querySelector(":scope > .hell-kana-run")) return;
    runKey = key;
    run = null;
    els.big.textContent = toks ? "" : text;
    if (!toks) return;
    run = [];
    const box = el("span", "hell-kana-run");
    let at = 0;
    toks.forEach(function (u) {
      const from = text.indexOf(u, at);
      if (from > at) box.appendChild(document.createTextNode(text.slice(at, from)));
      at = from + u.length;
      const one = box.appendChild(el("span", "hell-kana-u", u));
      one.setAttribute("data-u", u);
      run.push({ el: one, u: u });
    });
    if (at < text.length) box.appendChild(document.createTextNode(text.slice(at)));
    els.big.appendChild(box);
  }
  function lettersOf(v) { return String(v || "").toLowerCase().replace(/[^a-z'-]/g, ""); }
  // How far into a sound n letters are when the answer must not show in it (a test, Listen).
  function blind(n) { return n / (n + 1); }
  // How much of one sound is typed, by the shortest spelling that still fits: "s" is half of si,
  // "sh" two thirds of shi.
  function part(v, spellings) {
    const fit = spellings.filter(function (a) { return a.indexOf(v) === 0; }).map(function (a) { return a.length; });
    return fit.length ? v.length / Math.min.apply(null, fit) : blind(v.length);
  }
  // Units of a kana word that are typed, the last one in part: "kit" of きって is 2 (き and っ).
  function wordAt(word, v) {
    const R = window.LANGUAGE_HELL_ROMAJI;
    const m = R ? R.matchPrefix(word, lettersOf(v)) : null;
    if (!m || !m.ok) return 0;
    const toks = tokens(word);
    let n = tokens(m.doneKana).length;
    let rest = m.pendingRomaji;
    // The matcher takes っ with the kana after it: its own letter fills it, the rest goes on.
    if (/^[っッ]/.test(m.nextKana) && rest && !/^[xl]/.test(rest)) {
      n += 1;
      rest = rest.slice(1);
    }
    return n >= toks.length || !rest ? n : n + part(rest, unitAlts(toks, n));
  }
  // The same place in a test line, from the letters alone: a test says right or wrong only when the
  // line is checked, so the fill moves the same way for a wrong one.
  function soundsTyped(typed) {
    let v = lettersOf(typed);
    let n = 0;
    for (;;) {
      const small = /^[xl](?:y[auo]|[aiueo])/.exec(v);
      const m = small || /^(?:-|n'|nn(?![aiueoy])|n(?=[^aiueoy'])|t(?=ch)|([bcdfghjkmpqrstvwz])(?=\1)|[b-df-hj-np-tv-z]*[aiueo])/.exec(v);
      if (!m) return { n: n, rest: v };
      v = v.slice(m[0].length);
      if (!small) n += 1;
    }
  }
  function testAt(v, units) {
    const at = soundsTyped(v);
    // A line that ends in ん is done with its single n: no letter comes to settle it.
    if (at.rest === "n" && at.n === units.length - 1 && /^[んン]$/.test(units[at.n])) return units.length;
    return Math.min(units.length, at.n + (at.rest ? blind(at.rest.length) : 0));
  }
  // A kanji word (0 to 1) by the reading the letters fit: one that is right here first.
  function kanjiAt(kj, v, ctx) {
    const reads = kanjiRight(kj, ctx).concat(kj[4], KANJI_OTHER[kj[0]] || []);
    for (let i = 0; i < reads.length; i += 1) {
      if (judgeReading(reads[i], v) === "no") continue;
      const h = hiraOf(v);
      if (/[\u3041-\u3096\u30fc]/.test(h)) return Math.min(1, h.length / reads[i].length);
      return wordAt(reads[i], v) / tokens(reads[i]).length;
    }
    return 0;
  }
  // Units filled on the tile for these letters.
  function filled(v) {
    if (!run || !v.trim()) return 0;
    if (drill.test) return kanjiOf(drill.test.items[drill.test.i]) ? blind(v.trim().length) : testAt(v, run.map(function (x) { return x.u; }));
    if (!drill.cur) return 0;
    if (drill.listen && !drill.missed) return blind(v.trim().length);
    const word = drill.listen ? drill.listen.word : drill.trouble ? drill.trouble.word : drill.words;
    if (word) return wordAt(drill.cur, v);
    const kj = kanjiOf(drill.cur);
    if (kj) return kanjiAt(kj, v, exReading());
    return judge(drill.cur, v) === "no" ? 0 : part(lettersOf(v), accepts(drill.cur));
  }
  // The unit a miss happened in: where its last good letters led.
  function slipUnit(v) {
    const kj = kanjiOf(drill.cur);
    if (run.length < 2 || kj) return 0;
    let n = v.length;
    while (n > 0 && judgeWord(drill.cur, v.slice(0, n)) === "no") n -= 1;
    return Math.min(run.length - 1, Math.floor(wordAt(drill.cur, v.slice(0, n)) + 1e-6));
  }
  function light() {
    if (!els || !drill) return;
    renderTyped();
    const v = ans;
    let to = 0;
    let slip = -1;
    if (run) {
      if (!drill.test && drill.state === "right") to = run.length;
      else if (v.trim()) to = filled(v);
      else if (!drill.test && drill.cur && drill.typed) {
        // Just missed: the box is empty again, and the kana it went wrong on stands full in red.
        slip = slipUnit(drill.typed);
        to = slip + 1;
      }
      run.forEach(function (x, i) {
        x.el.style.setProperty("--p", Math.round(100 * Math.max(0, Math.min(1, to - i))) + "%");
        x.el.classList.toggle("is-slip", i === slip);
      });
    }
    // A test line sent and not right: all of it, until a letter changes.
    const sent = !!(drill.test && !drill.test.end && drill.test.sent && drill.test.sent === v);
    els.big.classList.toggle("is-sent", sent);
    els.big.classList.toggle("is-full-on", !!run && slip < 0 && !sent && to >= run.length);
    // Words and lines: how many kana are in, for a screen reader (the field itself says the letters).
    if (pad) {
      // A new kana of the very first row says its romaji: the next key is ringed as well.
      const r = drill.intro && drill.row === 0 && !drill.test && !drill.words && !drill.kanji && !drill.listen && !drill.trouble && !drill.review && drill.cur && drill.state !== "right" ? romajiOf(drill.cur) || "" : "";
      pad.next(r && r.indexOf(v) === 0 ? r.charAt(v.length) : "");
    }
    const say = (ownKeys() && v && drill.state !== "right" ? v + ". " : "") + (run && run.length > 1 && slip < 0 && to >= 1 && drill.state !== "right" ? t("kanaFilled", { n: Math.floor(to + 1e-6), m: run.length }) : "");
    if (els.filled.textContent !== say) els.filled.textContent = say;
  }
  // The letters under the tile with the caret where it is (a slip in a test line can be mended), or
  // on a phone whose keyboard is away, what to do.
  function renderTyped() {
    if (!els.typed) return;
    const v = ans;
    const own = ownKeys();
    const on = document.activeElement === els.input || (own && !padDown);
    let at = v.length;
    try { if (els.input.value === v && els.input.selectionStart != null) at = els.input.selectionStart; } catch (err) { /* ignore */ }
    const off = els.input.hidden || els.input.disabled;
    const tap = !off && !v && touch() && (own ? padDown : !keysUp()) && !(drill && drill.state === "right" && !drill.test);
    els.answer.hidden = els.input.hidden;
    els.answer.classList.toggle("is-tap", tap);
    els.typed.textContent = tap ? t("kanaTap") : v.slice(0, at);
    if (tap || off) return;
    if (on) els.typed.appendChild(el("i", "hell-kana-caret"));
    if (at < v.length) els.typed.appendChild(document.createTextNode(v.slice(at)));
  }
  // The height a player can see: under a phone's keyboard only the visual viewport gets shorter
  // (Chrome, Samsung Internet, iPhone); a browser without it, or one that resizes the page, tells by
  // the window. Zoomed in by hand it shrinks too, so the zoom is taken out again.
  function seenH() {
    const vv = window.visualViewport;
    return vv ? vv.height * (vv.scale || 1) : window.innerHeight;
  }
  // Is a phone's keyboard up? Well short of the tallest seen at this width; or, where the page came
  // up with the keyboard already there, of the screen itself.
  let fullH = 0;
  let fullW = 0;
  function keysUp() {
    if (document.activeElement !== els.input) return false;
    const h = seenH();
    if (fullW !== window.innerWidth) {
      fullW = window.innerWidth;
      fullH = 0;
    }
    fullH = Math.max(fullH, h, window.innerHeight);
    const sc = window.screen || {};
    const tall = sc.width && sc.height ? (window.innerWidth > 1.2 * Math.min(sc.width, sc.height) ? Math.min(sc.width, sc.height) : Math.max(sc.width, sc.height)) : 0;
    return h < fullH * 0.8 || (touch() && h < tall * 0.6);
  }

  // --- The school's own romaji keys (language-hell-keys.js) ---------------------------
  // On a touch screen they are there whenever there is something to type, and no text field has the
  // focus: the phone's keyboard, its corrections and suggestions never come. A small button switches
  // to the phone's own keyboard (a kanji's reading in hiragana needs it) and back; that is remembered.
  const KEYS_KEY = "rjca-language-hell-kana-keys";
  let pad = null;
  let padFailed = false;
  let padDown = false;  // sideways: put away to reach the tabs and rows
  function loadPad() {
    if (pad || !touch() || !/language-hell-kana\.js/.test(SELF)) return;
    const s = document.createElement("script");
    s.src = SELF.replace("language-hell-kana.js", "language-hell-keys.js");
    s.onload = function () {
      pad = window.LANGUAGE_HELL_KEYS.create({ parent: els.sheet, onKey: padKey });
      if (isOpen()) render();
    };
    // Offline or refused: the phone's own keyboard it is.
    s.onerror = function () {
      padFailed = true;
      s.remove();
      if (isOpen()) render();
    };
    document.head.appendChild(s);
  }
  function ownKeys() {
    if (padFailed || !touch()) return false;
    let v = "";
    try { v = window.localStorage.getItem(KEYS_KEY); } catch (err) { /* ignore */ }
    return v !== "phone";
  }
  function asking() {
    return isOpen() && !!drill && view !== "games" && view !== "chart" && !els.input.hidden && !els.input.disabled;
  }
  function swapKeys() {
    const phone = ownKeys();
    try { window.localStorage.setItem(KEYS_KEY, phone ? "phone" : "own"); } catch (err) { /* ignore */ }
    padDown = false;
    if (!phone) els.input.blur();
    render();
    focusInput();  // inside the tap: the phone opens its keyboard
  }
  // A key of ours, or of a real keyboard while no field is in use: the same way as a typed letter.
  function padKey(k) {
    if (!asking()) return;
    if (k === "Enter") {
      if (drill.test) checkTest();
      else if (drill.state === "right") newPrompt();
      return;
    }
    if (fitting) els.panel.scrollTop = 0;
    if (!drill.test && drill.state === "right") {
      if (k === "Backspace") return;
      // Typing ahead: the next kana, and this key is its first.
      newPrompt();
      if (!asking() || drill.state === "right") return;
    }
    const old = ans;
    gone = "";
    if (k === "Backspace") {
      setAns(ans.slice(0, -1));
    } else {
      if (els.input.maxLength > 0 && ans.length >= els.input.maxLength) return;
      setAns(ans + k);
      judgeTyped({ v: ans, old: old, many: false });
    }
    light();
  }

  // --- The lesson's layout on a phone ------------------------------------------------
  // Two ways to have it on one screen, both sized by fit(): over our keys with the slim header and tabs
  // (is-dock), or, where that leaves too little (a phone sideways, or its own keyboard up), only what
  // the answer needs (is-typing): title, tabs, counters, row list and button row step aside. With a
  // phone's own keyboard the school fills exactly the part above it (suggestion bar and all: the
  // browser says how much is left).
  let typing = false;
  let fitting = false;
  let keptScroll = 0;
  let openScroll = 0;
  let prompts = 0;   // cards asked, so fit() knows its card
  let fitted = null; // the size it gave the last one
  let fieldOwn = null;
  function layout() {
    if (!els) return;
    const ask = asking();
    const own = ownKeys();
    const h = seenH();
    const w = window.innerWidth;
    const low = h < 420;
    const tight = h - (low ? 142 : 162) - 96 < 230;
    if (!tight || !ask) padDown = false;
    const keys = ask && own && !!pad && !padDown;
    const phoneKeys = ask && !own && touch() && keysUp();
    const compact = phoneKeys || (keys && tight);
    const dock = keys && !compact && w <= 560;
    const on = compact || dock;
    const root = els.root;
    const body = els.panel;
    if (els.swap) {
      els.swap.hidden = !ask || !touch() || (!pad && !padFailed) || padFailed;
      els.swap.setAttribute("aria-pressed", own ? "false" : "true");
      els.swap.setAttribute("aria-label", t(own ? "kanaKeysPhone" : "kanaKeysOwn"));
      els.swap.title = els.swap.getAttribute("aria-label");
      els.swap.classList.toggle("is-kana", own && kanaReadingOk());
      root.classList.toggle("can-swap", !els.swap.hidden);
    }
    // With our keys the field only holds the letters: not to be tapped, focused or read out.
    if (fieldOwn !== own) {
      fieldOwn = own;
      els.input.classList.toggle("is-off", own);
      els.input.tabIndex = own ? -1 : 0;
      if (own) {
        els.input.setAttribute("aria-hidden", "true");
        els.input.setAttribute("inputmode", "none");
      } else {
        els.input.removeAttribute("aria-hidden");
        els.input.removeAttribute("inputmode");
      }
    }
    if (pad) {
      pad.show(keys);
      pad.enter(!!(drill && drill.test));
      pad.el.classList.toggle("is-low", low);
    }
    if (on) {
      const vv = window.visualViewport;
      root.style.setProperty("--vh", Math.floor(h) + "px");
      root.style.setProperty("--vt", (vv && !(vv.scale > 1.01) ? Math.max(0, Math.round(vv.offsetTop)) : 0) + "px");
    }
    root.classList.toggle("is-wide", on && w > (h - (keys ? (low ? 142 : 162) : 0)) * 1.9);
    if (on !== fitting || compact !== typing) {
      // (A window that shrinks for the keyboard may already have lost its place.)
      if (on && !fitting) keptScroll = body.scrollTop || (phoneKeys ? openScroll : 0);
      const was = fitting;
      fitting = on;
      typing = compact;
      root.classList.toggle("is-typing", compact);
      root.classList.toggle("is-dock", dock);
      root.classList.toggle("is-fit", on);
      applyScreen();
      // Practice, Listen and Close: under the row list while our keys have the foot of the screen.
      const acts = els.close.parentNode;
      if (dock && acts.parentNode !== body) body.appendChild(acts);
      else if (!dock && acts.parentNode === body) body.parentNode.insertBefore(acts, body.nextSibling);
      if (on) {
        els.banner.hidden = true;
        body.scrollTop = 0;
      } else if (was) {
        els.drill.removeAttribute("data-tight");
        // The same place as before the keyboard came (with "Tap to type" back in it).
        renderTyped();
        body.scrollTop = keptScroll;
      }
    }
    if (els.out) {
      const menu = keys && compact && !drill.test && !drill.listen && !drill.trouble;
      els.out.textContent = menu ? "☰" : "✕";
      els.out.setAttribute("aria-label", menu ? t("kanaMenu") : drill && drill.test && !drill.test.end ? t("kanaTestStop") : drill && (drill.listen || drill.trouble) ? t("kanaListenStop") : t("close"));
    }
    placePic();
    if (on) fit();
    // Many tabs on a narrow screen: the open one is in sight.
    const tab = dock && Array.from(els.tabs).find(function (x) { return x.getAttribute("aria-selected") === "true"; });
    if (tab) {
      const bar = tab.parentNode;
      const gap = tab.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      bar.scrollLeft += gap - (bar.clientWidth - tab.offsetWidth) / 2;
    }
  }
  // The largest tile that leaves room for the rest. What is only nice to have goes first (data-tight:
  // 1 = the picture's sentence and the example's translation, 2 = smaller print), then the tile.
  function fit() {
    const d = els.drill;
    const wide = els.root.classList.contains("is-wide");
    const W = d.clientWidth - 16;
    const text = els.big.textContent;
    const test = els.big.classList.contains("is-test");
    const one = text.length < 2 || text === "🔊";
    const at = function (g) { d.style.setProperty("--g", g + "px"); };
    // A long test line's letters may need two lines: that room is there from the start.
    d.style.setProperty("--typed", test && text.length * 17 > (wide ? W * 0.45 : W) ? "2.7em" : "1.35em");
    let cap = test ? 46 : one ? 150 : 96;
    const box = els.big.querySelector(".hell-kana-run");
    if (!test) {
      at(50);
      const w = box ? box.getBoundingClientRect().width / 50 : 1;
      // One kana leaves its sides to the picture and its button; a word may take the whole width.
      const room = wide ? W * 0.45 : one ? W * 0.5 : W - (text.length === 2 ? 60 : 4);
      cap = Math.min(cap, Math.floor(room / Math.max(1.5, w + 0.5)));
    }
    // The readings over a kanji's example sentence come with the answer: their room is kept.
    const rt = els.ex && !els.ex.hidden ? els.ex.querySelector("rt") : null;
    const ruby = rt && !rt.textContent ? 6 : 0;
    const fits = function (g) {
      at(g);
      if (wide) d.style.setProperty("--tile-w", els.big.offsetWidth + "px");
      const end = d.getBoundingClientRect().bottom - (wide ? 1 : 4) - ruby;
      return Array.prototype.every.call(d.children, function (x) { return !x.offsetHeight || x.getBoundingClientRect().bottom <= end; });
    };
    // The card's answer came: the tile keeps its size while it still fits, and what is only nice to
    // have goes first, so nothing jumps under the player's eyes.
    const card = [prompts, W, d.clientHeight, wide].join("/");
    if (fitted && fitted.card === card && fitted.g <= cap) {
      for (let l = fitted.level; l < 4; l += 1) {
        d.setAttribute("data-tight", String(l));
        if (fits(fitted.g)) return;
      }
    }
    const want = Math.min(cap, test ? 28 : one ? 72 : 46);
    let level = 0;
    for (; level < 3; level += 1) {
      d.setAttribute("data-tight", String(level));
      if (fits(want)) break;
    }
    let lo = level < 3 ? want : Math.min(cap, 20);
    let hi = level < 3 ? cap : want;
    while (hi > lo) {
      const mid = Math.ceil((lo + hi) / 2);
      if (fits(mid)) lo = mid;
      else hi = mid - 1;
    }
    // Beside the text the tile has the whole height, however long the text is.
    if (wide && level === 3) lo = Math.min(cap, Math.floor((d.clientHeight - 8) / (test ? 3.4 : 1.5)));
    if (wide) {
      at(lo);
      while (lo > 14 && els.big.offsetHeight > d.clientHeight - 2) at(lo -= 1);
    }
    if (!fits(lo) && level === 3) {
      d.setAttribute("data-tight", "4");
      fits(lo);
    }
    fitted = { card: card, g: lo, level: level };
  }
  // A tap in the lesson: the field takes focus inside the tap, so a phone opens its keyboard. Put
  // away with Back, Android keeps the focus and opens it only on a new one.
  function tapType() {
    if (!drill || els.input.hidden || els.input.disabled) return;
    if (ownKeys()) {
      if (padDown) {
        padDown = false;
        render();
      }
      return;
    }
    if (touch() && document.activeElement === els.input && !keysUp()) els.input.blur();
    focusInput();
  }

  // --- Checkpoint test (drill.test) ---------------------------------------------
  function startTest(kind) {
    if (!drill || !kind || testWait(kind)) return;
    clearTimeout(busy);
    stopExample();
    const items = kind.charAt(0) === "j" ? shuffled(setWords(+kind.slice(1))) : shuffled(TEST_SENT[kind]).slice(0, TEST_LEN);
    drill.test = { kind: kind, items: items, i: 0, tries: 0, end: "" };
    drill.banner = "";
    // The floating note (welcome, banners) would sit over the test.
    clearTimeout(flashTimer);
    els.sound.hidden = true;
    setAns("");
    els.input.readOnly = false;
    els.input.disabled = false;
    render();
    focusInput();
  }
  function checkTest() {
    const tt = drill.test;
    if (tt.end) {
      // Pass or fail shown: Enter goes back to the drill.
      drill.test = null;
      if (tt.end === "pass" && tt.kind === "hira") view = "kata";
      if (tt.kind === "kata" || tt.kind === "hira") drill.row = Math.max(0, frontier());
      newPrompt();
      return;
    }
    // A phone's own full stops and commas are no part of the reading.
    const v = touch() ? ans.replace(/[.,!?]/g, "") : ans;
    if (!v.trim()) return;
    const item = tt.items[tt.i];
    const kj = kanjiOf(item);
    const j = kj ? judgeKanji(kj, v) : judgeWord(item, v);
    if (j === "other") {
      otherReading(kj);
      return;
    }
    const ok = j === "ok";
    if (ok) {
      tt.i += 1;
      tt.tries = 0;
      tt.sent = "";
      runKey = "";
      if (host && host.sfx) host.sfx("right");
      if (tt.i >= tt.items.length) {
        passTest(tt.kind);
        tt.end = "pass";
        if (host && host.save) host.save();
      }
    } else {
      tt.tries += 1;
      tt.sent = ans;
      if (host && host.sfx) host.sfx("miss");
      shake();
      if (tt.tries >= 2) {
        // Failed: no answer shown (the test would be learned, not the kana); try again later.
        const d = data();
        d.tf = d.tf || {};
        d.tf[tt.kind] = now() + TEST_WAIT;
        tt.end = "fail";
        if (host && host.save) host.save();
      }
    }
    // A miss keeps the answer ("Check it and try once more"), cursor at the end to fix the slip.
    if (ok || tt.end) setAns("");
    render();
    if (tt.end && els.goOn) {
      try { els.goOn.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      return;
    }
    focusInput();
    if (!ok) {
      const n = els.input.value.length;
      try { els.input.setSelectionRange(n, n); } catch (err) { /* ignore */ }
    }
  }
  function renderTest() {
    const tt = drill.test;
    const kanji = tt.kind.charAt(0) === "j";
    const name = kanji ? setName(+tt.kind.slice(1)) : t(tt.kind === "hira" ? "kanaHira" : "kanaKata");
    els.lesson.textContent = t("kanaTestHead", { name: name, i: Math.min(tt.i + 1, tt.items.length), n: tt.items.length });
    els.banner.hidden = true;
    els.dots.innerHTML = "";
    els.big.removeAttribute("title");
    els.big.removeAttribute("aria-label");
    els.big.classList.remove("is-right", "is-wrong", "is-combo", "is-word", "is-test");
    let hint = "";
    // Done: a button to go on (a phone shows no keyboard to press Enter on); the box steps aside.
    els.input.hidden = !!tt.end;
    // A phone's keyboard may show no Enter: while the test asks, a Check button in the button row
    // (always in view; under the tall test line the box's own row is a scroll away at 320 px).
    const own = ownKeys();
    const check = !tt.end && touch() && !own;
    if (els.check) {
      els.check.hidden = !check;
      els.check.textContent = t("kanaTestCheck");
    }
    if (els.goOn) {
      els.goOn.hidden = !tt.end;
      els.goOn.textContent = t("kanaTestNext");
    }
    if (tt.end === "pass") {
      setBig("✓");
      els.big.classList.add("is-right");
      // A kanji set's name is quoted as in the offer ("「動詞など」はもう読める？"): bare, 時間とお金
      // or 動詞など ran into the sentence ("動詞などを覚えた…"). Hiragana/Katakana stay bare.
      const l = host && host.lang ? host.lang() : "en";
      const shown = !kanji ? name : l === "jp" ? "「" + name + "」" : l === "kr" ? "'" + name + "'" : "\u201c" + name + "\u201d";
      hint = t("kanaTestPass", { name: shown });
    } else if (tt.end === "fail") {
      setBig("…");
      els.big.classList.add("is-wrong");
      hint = t("kanaTestFail", { w: whenText(TEST_WAIT) });
    } else {
      const item = tt.items[tt.i];
      setBig(item, kanji ? [item] : tokens(item));
      els.big.classList.add(kanji ? "is-word" : "is-test");
      hint = tt.tries ? t("kanaTestRetry") : t((kanji ? "kanjiTestAsk" : "kanaTestAsk") + (check ? "Touch" : own ? "Keys" : ""));
    }
    els.hint.textContent = hint;
    els.hint.className = "hell-kana-hint" + (tt.end === "pass" ? " is-right" : tt.end || tt.tries ? " is-wrong" : "");
  }
  // The offer under the drill: "Know hiragana already? Take the test" (or when it opens again).
  function renderTestOffer() {
    if (!els.test) return;
    const kind = view === "chart" ? "" : testKind();
    els.test.hidden = !kind;
    if (!kind) return;
    const wait = testWait(kind);
    els.test.disabled = wait > 0;
    els.test.setAttribute("data-kind", kind);
    const long = wait > 0 ? t("kanaTestWait", { w: whenText(wait) }) :
      kind.charAt(0) === "j" ? t("kanjiTestSet", { set: setName(+kind.slice(1)) }) : t(kind === "hira" ? "kanaTestHira" : "kanaTestKata");
    // A phone's slim header has room for two words; a screen reader hears the whole offer.
    els.test.textContent = "";
    els.test.appendChild(el("span", "hell-kana-test-long", long));
    els.test.appendChild(el("span", "hell-kana-test-short", wait > 0 ? t("kanaTestWaitShort", { w: whenText(wait) }) : t("kanaTestShort")));
    els.test.setAttribute("aria-label", long);
  }

  function shake() {
    const big = els.big;
    big.classList.remove("is-miss");
    void big.offsetWidth;
    big.classList.add("is-miss");
  }

  // A touch screen (no hardware Enter key to be expected).
  function touch() {
    return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  }

  function focusInput() {
    if (!els || view === "chart") return;
    // Phones: only focus on open when a hardware keyboard is likely, so the on-screen
    // keyboard doesn't cover the kana before the player has seen it.
    if (ownKeys()) {
      // No field to focus: the dialog keeps it, so a real keyboard's keys arrive.
      if (!els.root.contains(document.activeElement)) els.sheet.focus({ preventScroll: true });
      keepInputInView();
      return;
    }
    try { els.input.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    keepInputInView();
  }

  // Small screens: the drill body scrolls. Keep the input (and the hint and kana above it)
  // in view so the player never types blind; the row buttons below stay a scroll away.
  function keepInputInView() {
    if (fitting) {
      els.panel.scrollTop = 0;  // all of it fits (see fit)
      return;
    }
    // The drill box scrolls; on short landscape screens the whole card does instead, with its
    // button row pinned over the card's bottom edge.
    let body = els.input.closest(".hell-kana-body");
    if (body && body.scrollHeight <= body.clientHeight) body = els.input.closest(".hell-kana");
    if (!body || body.scrollHeight <= body.clientHeight) return;
    const box = body.getBoundingClientRect();
    const b = { top: box.top, bottom: box.bottom };
    const acts = body.querySelector(":scope > .quiz-actions");
    if (acts && getComputedStyle(acts).position === "sticky") b.bottom = Math.min(b.bottom, acts.getBoundingClientRect().top);
    const big = els.big.getBoundingClientRect();
    // The tile shows what is typed, so it counts too (beside the letters it may reach lower).
    const i = { bottom: Math.max(els.input.getBoundingClientRect().bottom, big.bottom) };
    // Scroll down to the input, but never so far that the kana's top leaves the view.
    if (i.bottom + 6 > b.bottom) body.scrollTop += Math.max(0, Math.min(i.bottom + 6 - b.bottom, big.top - b.top - 4));
    // The kana's top always shows (an input a few px short of the edge still works).
    if (big.top < b.top + 4) body.scrollTop -= b.top + 4 - big.top;
  }

  // --- Overlay -----------------------------------------------------------------
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function rowLabel(i) {
    return ROWS[i].units.join(" ");
  }

  function render() {
    if (!els || !isOpen()) return;
    updateMic();
    const p = progress();
    els.title.textContent = t(gamesOnly ? "miniGames" : "kanaTitle");
    renderFull();
    markHear();
    if (els.tabs[0]) els.tabs[0].parentNode.setAttribute("aria-label", t("kanaTitle"));
    els.count.textContent = t("kanaCount", { n: p.learned, m: p.total });
    renderGoal();
    if (els.bar) {
      // Learned kana fill the bar; kana being learned show as a lighter part after it.
      const part = ALL.filter(function (u) { const s = peek(u); return s && s.s && !s.k; }).length;
      els.bar.style.setProperty("--learned", (100 * p.learned / p.total).toFixed(2) + "%");
      els.bar.style.setProperty("--learning", (100 * part / p.total).toFixed(2) + "%");
      els.bar.setAttribute("aria-valuenow", String(p.learned));
      els.bar.setAttribute("aria-valuemax", String(p.total));
      els.bar.setAttribute("aria-valuetext", els.count.textContent);
      els.bar.setAttribute("aria-label", t("kanaTitle"));
      if (lastLearned >= 0 && p.learned > lastLearned) {
        els.count.classList.remove("is-up");
        void els.count.offsetWidth;
        els.count.classList.add("is-up");
      }
      lastLearned = p.learned;
    }
    els.tabs.forEach(function (b) {
      const k = b.getAttribute("data-kana-tab");
      b.textContent = t({ hira: "kanaHira", kata: "kanaKata", words: "kanaWords", kanji: "kanjiTab", review: "kanaReviewTab", chart: "kanaChart", games: "kgTab" }[k]);
      b.setAttribute("aria-selected", k === view ? "true" : "false");
      b.tabIndex = k === view ? 0 : -1;
      if (k === view && els.panel) els.panel.setAttribute("aria-labelledby", b.id);
      b.classList.toggle("is-on", k === view);
      if (k === "words") b.classList.toggle("is-new", view !== "words" && openWords().length >= WORD_MIN && newWords().length > 0);
      if (k === "review") {
        b.classList.toggle("is-new", view !== "review" && p.due > 0);
        b.hidden = p.learned === 0;
      }
    });
    // Nothing due: the button practices what was learned last, so it says so ("Review (0)" read as dead).
    const testing = !!(drill && drill.test && !drill.test.end);
    // Already reviewing (or practicing) in the drill: "Review (16)" over a review in progress read as
    // a second, different thing to press. There it goes back to the lessons, or hides once every
    // kana is learned (the review is then all there is).
    const inReview = !testing && !!(drill && drill.review && !drill.listen && !drill.trouble && view === "review");
    // Trouble spots: the same "Back to lessons" as Listen's button (there "Practice" read as one more
    // drill to start, and only Escape or a tab left the practice).
    const inTrouble = !testing && !!(drill && drill.trouble);
    els.review.textContent = testing ? t("kanaTestStop") : inReview || inTrouble ? t("kanaListenStop") : p.due > 0 ? t("kanaReview", { n: p.due }) : t("kanaPractice");
    // In a test it stops the test (back to the lessons), so a new player sees it too.
    els.review.hidden = (p.learned === 0 && !testing) || (inReview && frontier() < 0);
    els.toLessons.hidden = true;
    els.review.classList.toggle("is-due", p.due > 0 && !(drill && drill.review));
    if (els.listen) {
      els.listen.textContent = drill && drill.listen ? t("kanaListenStop") : t("kanaListenBtn");
      els.listen.hidden = p.learned === 0 || testing;
      els.listen.setAttribute("aria-pressed", drill && drill.listen ? "true" : "false");
    }
    els.close.textContent = t(gamesOnly ? "back" : "close");
    // A kanji word's reading may be typed in hiragana too: the box says so.
    const inKey = kanaReadingOk() ? "kanaInputKanji" : "kanaInput";
    els.input.placeholder = t(inKey);
    els.input.setAttribute("aria-label", t(inKey));
    const chart = view === "chart";
    const play = view === "games";
    // In Games the menu's Start (or a round's Go!) is the one filled button: Close stood next
    // to it just as loud.
    els.close.classList.toggle("primary", !play);
    els.chart.hidden = !chart;
    if (els.games) els.games.hidden = !play;
    els.drill.hidden = chart || play;
    if (pad) pad.names(t("kanaKeys"), { "<": t("kanaKeyBack"), ">": t("kanaTestCheck"), "-": "- (ー)", "'": "'" });
    if (chart || play) layout();
    els.rows.hidden = chart || play || view === "words" || view === "review" || !!(drill && (drill.test || drill.listen || drill.trouble));
    if (play) {
      if (els.test) els.test.hidden = true;
      if (games()) games().render();
      return;
    }
    els.root.classList.toggle("is-years", view === "kanji" && !els.rows.hidden);
    els.drill.classList.toggle("is-full", els.rows.hidden);
    if (chart) {
      const body = els.chart.parentNode;
      renderChart();
      if (!chartShown && body) body.scrollTop = 0;
      chartShown = true;
      // Keyboard: the input is hidden here, so keep focus in the dialog (on the Chart tab).
      if (!els.root.contains(document.activeElement)) {
        const tab = els.tabs.filter(function (b) { return b.getAttribute("data-kana-tab") === "chart"; })[0];
        if (tab) tab.focus({ preventScroll: true });
      }
      return;
    }
    chartShown = false;
    els.root.classList.toggle("is-still", picStill());
    renderRows();
    renderDrill();
    renderPic();
    renderTestOffer();
    light();
    layout();
  }

  // The Kanji tab's row: the course's own sets, then the joyo kanji year by year, and a way to write
  // the set being learned with the brush.
  function renderYears() {
    const now = year();
    const chip = function (text, name, y) {
      const b = el("button", "hell-kana-row hell-kana-year" + (y === now ? " is-on" : ""));
      const sets = y ? yearSets(y) : kanjiSets();
      const n = [].concat.apply([], sets), done = n.length > 0 && n.every(learned);
      b.type = "button";
      b.textContent = text;
      b.title = name;
      b.setAttribute("data-kana-year", y);
      b.setAttribute("aria-label", name + (done ? " (" + t("kanaRowLearned") + ")" : ""));
      if (done) b.classList.add("is-done");
      if (y === now) b.setAttribute("aria-current", "true");
      b.addEventListener("click", function () { pickYear(y); });
      els.rows.appendChild(b);
    };
    chip(t("kanjiCourseShort"), t("kanjiCourse"), 0);
    els.rows.appendChild(el("span", "hell-kana-yearhead", t("kanjiJoyo")));
    for (let y = 1; y <= YEARS; y += 1) chip(y <= 6 ? t("kanjiYearShort", { n: y }) : t("kanjiHighShort", { n: y - 6 }), yearName(y), y);
    if (now && drill && drill.kset >= 1000 && games()) {
      const w = el("button", "hell-kana-row hell-kana-look hell-kana-write", "✎");
      w.type = "button";
      w.setAttribute("aria-label", t("kanjiWrite"));
      w.appendChild(el("span", "", " " + t("kanjiWrite")));
      w.addEventListener("click", function () {
        const at = drill.kset, tab = els.tabs.filter(function (b) { return b.getAttribute("data-kana-tab") === "games"; })[0];
        tab.click();
        if (games()) games().openBrush(Math.floor(at / 1000), setWords(at));
      });
      els.rows.appendChild(w);
    }
    // On a phone the row is one line that slides: the year studied stays in sight.
    const on = els.rows.querySelector(".is-on");
    if (on && els.rows.scrollWidth > els.rows.clientWidth) els.rows.scrollLeft = on.offsetLeft - els.rows.offsetLeft - els.rows.clientWidth / 2 + on.offsetWidth / 2;
  }
  function pickYear(y) {
    const d = data();
    if (!d || !drill) return;
    d.jy = y;
    drill.kset = null;
    drill.banner = "";
    const again = function () {
      if (!drill || !isOpen() || view !== "kanji" || year() !== y) return;
      drill.kset = null;
      newPrompt();
    };
    if (y && !joyo()) {
      if (joyoState === "lost") joyoState = "";
      loadJoyo(again);
    }
    if (host && host.save) host.save();
    newPrompt();
  }

  function renderRows() {
    els.rows.innerHTML = "";
    if (view === "kanji") {
      renderYears();
      return;
    }
    let part = "";
    ROWS.forEach(function (r, i) {
      if (r.script !== view) return;
      // Headers by the course's lessons: あ-ぱ, ま-わ (then the look-alike drill), combined, extended.
      if (r.part !== part) {
        part = r.part;
        els.rows.appendChild(el("span", "hell-kana-group", part === EXT ? t("kanaExt") : part === 3 ? t("kanaYoon") : t("kanaPart", { n: part })));
      }
      const b = el("button", "hell-kana-row");
      b.type = "button";
      b.lang = "ja";
      b.textContent = r.group === "combo" || r.group === EXT ? r.units[0] + "…" : r.units[0];
      b.title = rowLabel(i);
      const open = rowOpen(i);
      b.disabled = !open;
      if (!open) b.title = t("kanaLocked");
      const done = rowMastered(i);
      b.setAttribute("aria-label", rowLabel(i) + (!open ? " (" + t("kanaLocked") + ")" : done ? " (" + t("kanaRowLearned") + ")" : ""));
      if (done) b.classList.add("is-done");
      if (drill && !drill.review && drill.row === i) {
        b.classList.add("is-on");
        b.setAttribute("aria-current", "true");
      }
      b.addEventListener("click", function () {
        drill.review = false;
        drill.row = i;
        drill.banner = "";
        newPrompt();
      });
      els.rows.appendChild(b);
      // After わ / ワ: the look-alike drill (あ/お, ね/れ/わ…), open once those kana are learned.
      if (r.id === r.script + ":wa") {
        const lk = el("button", "hell-kana-row hell-kana-look");
        lk.type = "button";
        lk.lang = "ja";
        lk.textContent = r.script === "kata" ? "コ/ユ" : "あ/お";
        const ready = lookReady(r.script);
        lk.disabled = !ready;
        lk.title = ready ? t("kanaLookBtn") : t("kanaLocked");
        lk.setAttribute("aria-label", t("kanaLookBtn") + (ready ? "" : " (" + t("kanaLocked") + ")"));
        lk.addEventListener("click", function () { startLook(r.script); });
        els.rows.appendChild(lk);
      }
    });
  }

  // "in 1 hour" / "1 時間後" / "1시간 후" for the next review.
  function whenText(ms) {
    const l = host && host.lang ? host.lang() : "en";
    const loc = l === "jp" ? "ja" : l === "kr" ? "ko" : "en";
    const min = Math.round(ms / MIN);
    const parts = min >= 1440 ? [Math.round(min / 1440), "day"] : min >= 60 ? [Math.round(min / 60), "hour"] : [min, "minute"];
    try {
      return new Intl.RelativeTimeFormat(loc, { numeric: "always" }).format(parts[0], parts[1]);
    } catch (err) {
      return parts[0] + " " + parts[1] + (parts[0] === 1 ? "" : "s");
    }
  }

  // --- Picture hints (language-hell-kana-pics.js): a little drawing on the tile turns into the kana.
  // On its own for a new kana and after a miss, when the answer is shown anyway, with its memory
  // line. While a kana is still being asked, only the Hint button shows it, and then without the
  // line (it says the sound). Never in a test or by ear. It is only paint over the tile: the answer
  // box is never held up, and a right answer ends it at once. Afterwards a small still of the
  // drawing stays beside the tile; with reduced motion or Calm mode the still is all there is.
  const PIC_HOLD = 1500;
  const PIC_MORPH = 1000;
  const PIC_FADE = 260;
  // Words have a picture of what they mean (language-hell-word-pics.js), kanji one per character that
  // carries one (language-hell-kanji-pics.js). Each file is fetched when it is first of use.
  const picAsked = {};
  let picRun = null;
  function pics() { return window.LANGUAGE_HELL_KANA_PICS || null; }
  function loadPics(name) {
    if (picAsked[name] || !/language-hell-kana\.js/.test(SELF)) return;
    picAsked[name] = true;
    const s = document.createElement("script");
    s.src = SELF.replace("language-hell-kana.js", "language-hell-" + name + "-pics.js");
    s.onload = function () { if (isOpen()) render(); };
    // Offline or refused: the school works without them; the next opening tries again.
    s.onerror = function () { s.remove(); };
    document.head.appendChild(s);
  }
  function wordPics() {
    if (!window.LANGUAGE_HELL_WORD_PICS) loadPics("word");
    return window.LANGUAGE_HELL_WORD_PICS || null;
  }
  function kanjiPics() {
    if (!window.LANGUAGE_HELL_KANJI_PICS) loadPics("kanji");
    return window.LANGUAGE_HELL_KANJI_PICS || null;
  }
  function langNow() { return host && host.lang ? host.lang() : window.RJCA_I18N ? window.RJCA_I18N.getLang() : "en"; }
  function picStill() {
    let calm = false;
    try { calm = window.localStorage.getItem(CALM_KEY) === "1"; } catch (err) { /* ignore */ }
    return calm || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  // What kind of picture the card has: "kana", "kanji", "word" or "" for none.
  function picKind() {
    if (!drill || !drill.cur || drill.test) return "";
    const u = drill.cur;
    if (drill.words || (drill.trouble && drill.trouble.word) || (drill.listen && drill.listen.word)) {
      const W = wordPics();
      return W && W.has(u) ? "word" : "";
    }
    if (drill.listen) return "";
    if (UNIT[u]) return pics() && pics().has(u) ? "kana" : "";
    const J = kanjiOf(u) ? kanjiPics() : null;
    return J && J.chars(u).length ? "kanji" : "";
  }
  function picFor() { return picKind() ? drill.cur : ""; }
  // The drawing that turns into the tile's text. A word of several kanji: one per character, each on
  // its own place; a character without a drawing just stands there.
  function makePic(u) {
    if (UNIT[u]) return pics().make(u);
    const J = kanjiPics();
    const chars = Array.from(u);
    if (chars.length < 2) return J.make(u);
    const box = el("span", "hell-kana-picrun");
    box.setAttribute("aria-hidden", "true");
    const parts = [];
    chars.forEach(function (ch) {
      const one = box.appendChild(el("span", ""));
      const p = J.make(ch);
      if (!p) {
        one.textContent = ch;
        return;
      }
      one.appendChild(p.el);
      parts.push(p);
    });
    return { el: box, set: function (x) { parts.forEach(function (p) { p.set(x); }); } };
  }
  function stopPic() {
    if (!picRun) return;
    cancelAnimationFrame(picRun.raf);
    picRun.pic.el.remove();
    els.big.classList.remove("is-pic");
    picRun = null;
  }
  function playPic(u) {
    stopPic();
    if (picStill() || picKind() === "word") return;
    const run = { u: u, pic: makePic(u), t0: 0, raf: 0 };
    picRun = run;
    els.big.classList.add("is-pic");
    els.big.appendChild(run.pic.el);
    const step = function (ts) {
      if (picRun !== run) return;
      if (!isOpen()) { stopPic(); return; }
      if (!run.t0) run.t0 = ts;
      const at = ts - run.t0 - PIC_HOLD;
      if (at > PIC_MORPH + PIC_FADE) {
        stopPic();
        renderPicSide();
        return;
      }
      if (at > PIC_MORPH) {
        // The strokes give way to the tile's own text: the kana itself, in its own font.
        run.pic.set(1);
        els.big.classList.remove("is-pic");
        run.pic.el.style.opacity = String(1 - (at - PIC_MORPH) / PIC_FADE);
      } else if (at > 0) {
        const x = at / PIC_MORPH;
        run.pic.set(x * x * (3 - 2 * x));
      }
      run.raf = requestAnimationFrame(step);
    };
    run.raf = requestAnimationFrame(step);
  }
  function renderPic() {
    if (!els.pic) return;
    const u = picFor();
    const kind = picKind();
    const right = !!drill && drill.state === "right";
    let shown = u && !right ? (drill.missed ? "miss" : drill.intro || (kind === "word" && drill.fresh) ? "new" : drill.pic === "hint" ? "hint" : "") : "";
    // A word's or a kanji's picture also comes with the right answer, as it is, without playing.
    if (u && right && kind !== "kana" && !drill.pic) drill.pic = "after";
    if (right) stopPic();
    else if (!shown || (picRun && picRun.u !== u)) stopPic();
    if (shown && drill.pic !== shown) {
      drill.pic = shown;
      playPic(u);
    } else if (picRun) {
      // The tile's text was just written again, which took the drawing off it.
      els.big.appendChild(picRun.pic.el);
    }
    renderPicSide();
  }
  // Beside the tile: the button, and the still once the drawing has become the kana. Under the hint:
  // the memory line, once the answer is out.
  function renderPicSide() {
    const u = picFor();
    const kind = picKind();
    const pic = u && drill.pic;
    const word = kind === "word";
    els.pic.hidden = !u;
    els.picLine.hidden = word || !(pic === "new" || pic === "miss");
    els.picLine.textContent = "";
    if (!els.picLine.hidden) picLines(u, kind).forEach(function (x) { els.picLine.appendChild(el("span", "", x + " ")); });
    if (!u) return;
    // The meaning is written on the card, but in Listen only once the answer is out.
    const quiet = !word || !!els.meaning.textContent;
    const still = pic && !picRun ? [kind, u, quiet, langNow()].join("/") : "";
    const parts = kind === "kanji" ? kanjiPics().chars(u) : [u];
    if (els.picStill.getAttribute("data-u") !== still) {
      els.picStill.setAttribute("data-u", still);
      els.picStill.textContent = "";
      if (still && word) els.picStill.innerHTML = wordPics().get(u, langNow(), { quiet: quiet }).svg;
      else if (still) parts.forEach(function (x) { els.picStill.appendChild((kind === "kanji" ? kanjiPics() : pics()).make(x).el); });
    }
    if (quiet) els.picStill.setAttribute("aria-hidden", "true");
    else els.picStill.removeAttribute("aria-hidden");
    els.pic.style.setProperty("--pn", parts.length);
    els.picStill.hidden = !still;
    els.picBtn.hidden = drill.state === "right" || (!!pic && (word || picStill()));
    const say = t(pic ? "kanaPicAgain" : "kanaPicSee");
    els.picBtn.classList.toggle("is-again", !!pic);
    els.picBtn.textContent = pic ? "↻" : t("kanaPicHint");
    els.picBtn.title = say;
    els.picBtn.setAttribute("aria-label", say);
  }
  // A word of several kanji: one line for each, with its character in front.
  function picLines(u, kind) {
    if (kind === "kana") return [pics().line(u, langNow())];
    const J = kanjiPics();
    if (Array.from(u).length < 2) return [J.line(u, langNow())];
    return J.chars(u).filter(function (x, i, all) { return all.indexOf(x) === i; }).map(function (x) { return x + " " + J.line(x, langNow()); });
  }
  // Where a word's or a kanji's picture goes: beside the tile where the lesson has the room, else in a
  // place of its own above it. That place is kept from the start (first the button, then the picture),
  // so nothing moves when it comes. A single kanji over our keys stands like a kana.
  function placePic() {
    const u = picFor();
    const own = !!u && picKind() !== "kana";
    const n = own ? +els.pic.style.getPropertyValue("--pn") || 1 : 1;
    const single = own && picKind() === "kanji" && Array.from(u).length < 2;
    let top = false;
    let beside = false;
    if (own && fitting) top = !single;
    else if (own) {
      const w = els.big.offsetWidth;
      const h = els.big.offsetHeight;
      const room = (els.drill.clientWidth - w) / 2 - 20;
      beside = room >= Math.max(64, n * 52);
      top = !beside;
      els.pic.style.setProperty("--tw", w + "px");
      els.pic.style.setProperty("--th", h + "px");
      els.pic.style.setProperty("--ps", Math.floor(beside ? Math.min(h + 8, 110, room / n) : Math.min(88, (els.drill.clientWidth - 90) / n)) + "px");
    }
    els.pic.classList.toggle("is-own", own);
    els.pic.classList.toggle("is-top", top);
    els.pic.classList.toggle("is-beside", beside);
  }
  function askPic() {
    const u = picFor();
    if (!u || drill.state === "right") return;
    if (!drill.pic) drill.pic = "hint";
    playPic(u);
    renderPicSide();
    placePic();
  }

  // First meeting. Combined kana (きゃ) show how they are built; katakana point back to the
  // hiragana with the same sound, which the player already knows.
  function introText(u, info) {
    return joinText(introBase(u, info), lookTip(u));
  }
  // A look-alike the player has already met (ツ after シ, ね after ぬ): one short warning.
  function lookTip(u) {
    const o = (LOOK[u] || []).filter(function (x) { const s = peek(x); return UNIT[x] && s && s.s; })[0];
    return o ? t("kanaLookLike", { o: o, r: UNIT[o].romaji }) : "";
  }
  function introBase(u, info) {
    const vars = { r: info.romaji, k: info.romaji };
    if (u.length === 2) {
      vars.a = u.charAt(0);
      vars.b = u.charAt(1);
      return t("kanaNewCombo", vars);
    }
    if (info.script === "kata" && info.hira && learned(info.hira)) {
      vars.h = info.hira;
      return t("kanaNewKata", vars);
    }
    // が = か + ゛, ぱ = は + ゜ (Unicode splits them): name the kana the player knows and the mark.
    const parts = typeof u.normalize === "function" ? u.normalize("NFD") : u;
    if (parts.length === 2 && UNIT[parts.charAt(0)] && learned(parts.charAt(0))) {
      vars.a = parts.charAt(0);
      vars.m = parts.charCodeAt(1) === 0x309a ? "゜" : "゛";
      return t("kanaNewVoiced", vars);
    }
    return t("kanaNew", vars);
  }

  // "Not "ra". It is ru. Type ru to go on." (what the player typed, when there was something).
  function missText(r, k) {
    return joinText(drill.typed ? t("kanaTyped", { t: drill.typed }) : "", t("kanaMiss", { r: r, k: k }));
  }

  // Two sentences: a space between, except after Japanese punctuation (「qq」ではありません。「ai」です。).
  function joinText(a, b) {
    if (!a) return b;
    if (!b) return a;
    return a + (/[。！？」]$/.test(a) ? "" : " ") + b;
  }

  function altText(unit) {
    return accepts(unit).join(" / ");
  }

  function meaningOf(word) {
    const l = host && host.lang ? host.lang() : "en";
    if (l === "jp") return "";
    const w = WORDS.filter(function (x) { return x[0] === word; })[0];
    return w ? (l === "kr" ? w[2] : w[1]) : "";
  }

  function meaningOfKanji(kj) {
    const l = host && host.lang ? host.lang() : "en";
    return l === "jp" ? "" : (l === "kr" ? kj[3] : kj[2]) || "";
  }

  // A kanji word's example sentence. While asking, only the Japanese shows (kanji without their
  // reading, so it never gives the answer away); after the answer, the reading over each kanji,
  // the romaji and the meaning.
  const RUBY_PAIR = /([\u4e00-\u9fff々〆ヶ]+)\[([ぁ-ゖ]+)\]/g;
  function renderExample(kj, open) {
    if (!els.ex) return;
    els.ex.innerHTML = "";
    const ex = drill && drill.ex;
    if (!ex) return;
    const ja = el("p", "hell-kana-ex-ja");
    ja.lang = "ja";
    let at = 0;
    const text = ex.ja;
    text.replace(RUBY_PAIR, function (all, base, reading, pos) {
      if (pos > at) ja.appendChild(document.createTextNode(text.slice(at, pos)));
      const rb = document.createElement("ruby");
      rb.appendChild(document.createTextNode(base));
      const rt = document.createElement("rt");
      rt.textContent = open ? reading : "";
      rb.appendChild(rt);
      if (base === kj[0]) rb.className = "is-word";
      ja.appendChild(rb);
      at = pos + all.length;
      return all;
    });
    if (at < text.length) ja.appendChild(document.createTextNode(text.slice(at)));
    // Open: tap the sentence to hear it again (only when there is a clip to play).
    if (open && exampleUrl(ex)) {
      ja.classList.add("is-hear");
      ja.title = t("kanaHearEx");
      ja.setAttribute("role", "button");
      ja.tabIndex = 0;
    }
    els.ex.appendChild(ja);
    if (open) {
      els.ex.appendChild(el("p", "hell-kana-ex-r", ex.romaji));
      const l = host && host.lang ? host.lang() : "en";
      const gloss = l === "jp" ? "" : l === "kr" ? ex.kr : ex.en;
      if (gloss) els.ex.appendChild(el("p", "hell-kana-ex-m", gloss));
    }
    els.ex.hidden = false;
  }

  function renderWords() {
    const open = openWords().length;
    const u = drill.cur;
    const fresh = newWords().length;
    els.lesson.textContent = t(fresh ? "kanaWordsHeadNew" : "kanaWordsHead", { n: open, k: fresh, d: open - fresh });
    showBanner();
    els.dots.innerHTML = "";
    els.big.classList.remove("is-combo");
    els.big.classList.add("is-word");
    els.big.removeAttribute("title");
    els.big.removeAttribute("aria-label");
    if (!u) {
      setBig("…");
      els.big.classList.remove("is-right", "is-wrong");
      els.meaning.textContent = "";
      const at = unlockAt("words");
      els.hint.textContent = at ? t("kanaWordsAt", at) : t("kanaWordsLocked");
      els.hint.className = "hell-kana-hint";
      showToLessons();
      return;
    }
    const r = wordRomaji(u);
    setBig(u, tokens(u));
    els.big.classList.toggle("is-right", drill.state === "right");
    els.big.classList.toggle("is-wrong", drill.state === "miss");
    els.meaning.textContent = meaningOf(u);
    let hint = t("kanaWordAsk");
    if (drill.state === "right") hint = t("kanaRight", { r: r });
    else if (drill.missed) {
      hint = missText(r, r);
      if (drill.slip && drill.slip.word === u) hint = joinText(hint, t(drill.slip.key));
    }
    els.hint.textContent = hint;
    els.hint.className = "hell-kana-hint" + (drill.state === "right" ? " is-right" : drill.missed ? " is-wrong" : "");
  }

  function renderDrill() {
    if (!drill) return;
    if (els.ex) els.ex.hidden = true;
    els.big.classList.remove("is-word", "is-test");
    els.meaning.textContent = "";
    // The field takes a whole test line; otherwise index.html's own cap stands.
    if (els.inputMax == null) els.inputMax = els.input.maxLength;
    if (drill.test) els.input.maxLength = Math.max(TEST_MAX, els.inputMax);
    else if (els.inputMax >= 0) els.input.maxLength = els.inputMax;
    else els.input.removeAttribute("maxlength");
    // A hiragana/katakana test line is a whole sentence: its letters stand smaller (kanji tests ask single words).
    els.answer.classList.toggle("is-long", !!drill.test && drill.test.kind.charAt(0) !== "j");
    if (drill.test) {
      renderTest();
      return;
    }
    els.input.hidden = false;
    if (els.goOn) els.goOn.hidden = true;
    if (els.check) els.check.hidden = true;
    if (drill.listen) {
      renderListen();
      return;
    }
    if (drill.trouble) {
      renderTrouble();
      return;
    }
    if (drill.words) {
      renderWords();
      return;
    }
    const u = drill.cur;
    const kj = kanjiOf(u);
    if (drill.kanji) {
      // The set being learned and how far along it is; every set done: all the kanji words.
      kanjiCards();
      const ks = drill.kset;
      const ws = ks >= 0 ? setWords(ks) : null;
      const fl = ws ? setFloor(ks) : 0;
      const y = year(), all = y ? [].concat.apply([], yearSets(y)) : null;
      els.lesson.textContent = y ? (ws ? t("kanjiYearHead", { y: yearName(y), i: ks % 1000 + 1, s: yearSets(y).length, n: all.filter(learned).length, m: all.length }) :
        yearName(y) + (all.length ? " · " + t("kanaRowLearned") : "")) :
        ws ? t("kanjiSetHead", { i: ks + 1, s: kanjiSets().length, set: setName(ks), n: ws.filter(learned).length, m: ws.length }) +
        (fl ? " · " + t("kanjiOpensFloor", { f: fl }) : "") :
        t("kanaKanjiHead", { n: knownKanji().length, m: kanjiList().list.length });
    } else {
      // Review: how many are still due (the banner saying so fades on a phone); none due = practice.
      const left = drill.review ? dueList().length : 0;
      els.lesson.textContent = drill.review ? (left ? t("kanaReviewLeft", { n: left }) : t("kanaReviewHead")) : t("kanaLearning", { row: rowLabel(drill.row) });
    }
    if (!u) {
      // Kanji tab before any kanji's reading is known.
      setBig("…");
      els.big.classList.remove("is-right", "is-wrong", "is-combo");
      const wait = drill.kanji && year() && !joyo();
      if (wait && !joyoState) loadJoyo(function () { if (drill && isOpen() && view === "kanji") newPrompt(); });
      const at = wait ? null : unlockAt("kanji");
      els.hint.textContent = wait ? t(joyoState === "lost" ? "kanjiJoyoLost" : "kanjiJoyoLoad") : at ? t("kanjiAt", at) : t("kanjiLocked");
      els.hint.className = "hell-kana-hint";
      showToLessons();
      els.banner.hidden = true;
      renderDots([], u);
      return;
    }
    const ctx = kj ? kanjiRight(kj, exReading())[0] : "";
    const info = kj ? { romaji: wordRomaji(ctx) } : UNIT[u];
    // Kanji: the answer shows its reading in kana with the romaji ("やま yama"), the sentence's first.
    const ansText = kj ? kanjiAnswer(kj, exReading()) : altText(u);
    setBig(u, [u]);
    if (kj) {
      els.big.removeAttribute("title");
      els.big.removeAttribute("aria-label");
      els.meaning.textContent = meaningOfKanji(kj);
    } else {
      els.big.title = t("kanaHear");
      els.big.setAttribute("aria-label", u + " · " + t("kanaHear"));
    }
    els.big.classList.toggle("is-combo", u.length > 1);
    if (kj) renderExample(kj, drill.intro || drill.missed || drill.state === "right");
    els.big.classList.toggle("is-right", drill.state === "right");
    els.big.classList.toggle("is-wrong", drill.state === "miss");
    let hint = "";
    if (drill.state === "right") {
      hint = t("kanaRight", { r: ansText });
      if (drill.gain === "learned") hint += " " + t("kanaGainLearned", { k: u });
      else if (drill.gain === "review") hint += " " + t("kanaGainReview", { w: whenText(INTERVAL[peek(u).b]) });
    } else if (drill.missed) {
      hint = missText(ansText, info.romaji);
      if (kj && drill.slip && drill.slip.word === u) hint = joinText(hint, t(drill.slip.key));
    }
    else if (drill.intro && kj) hint = t("kanjiNew", { r: kanjiRight(kj, exReading()).join(" / "), k: info.romaji });
    else if (drill.intro) hint = introText(u, info);
    else hint = t(kj ? "kanjiAsk" : "kanaAsk");
    els.hint.textContent = hint;
    els.hint.className = "hell-kana-hint" + (drill.state === "right" ? " is-right" : drill.missed ? " is-wrong" : drill.intro ? " is-new" : "");
    showBanner();
    renderDots(drill.review ? [] : drill.kanji ? (drill.kset >= 0 ? setWords(drill.kset) : kanjiCards()) : ROWS[drill.row].units, u);
  }

  // The row's kana (or the open kanji) as dots: new, learning, learned.
  // Kana rows have 3-9 dots; the open kanji can be 30+. Show a window of DOT_MAX around the
  // current one ("…" where it is cut): the heading counts them all and the Chart lists them.
  const DOT_MAX = 10;
  function renderDots(units, u) {
    els.dots.innerHTML = "";
    let from = 0;
    let to = units.length;
    if (units.length > DOT_MAX) {
      const at = Math.max(0, units.indexOf(u));
      from = Math.max(0, Math.min(units.length - DOT_MAX, at - Math.floor(DOT_MAX / 2)));
      to = from + DOT_MAX;
    }
    if (from > 0) els.dots.appendChild(el("span", "hell-kana-dot is-more", "…"));
    units.slice(from, to).forEach(function (k) {
      const s = peek(k);
      const d = el("span", "hell-kana-dot" + (s && s.k ? " is-known" : s && s.s ? " is-learning" : "") + (k === u ? " is-cur" : ""));
      const ch = el("span", "", k);
      ch.lang = "ja";
      d.appendChild(ch);
      // Colour alone says learned / learning: screen readers hear it too (as in the Chart).
      const st = s && s.k ? "kanaRowLearned" : s && s.s ? "kanaCellLearning" : "";
      if (st) d.appendChild(el("span", "hell-kana-sr", " (" + t(st) + ")"));
      els.dots.appendChild(d);
    });
    if (to < units.length) els.dots.appendChild(el("span", "hell-kana-dot is-more", "…"));
  }

  // Gojūon layout: five columns with gaps where a row has fewer kana.
  const GRID = {
    a: [0, 1, 2, 3, 4], ka: [0, 1, 2, 3, 4], sa: [0, 1, 2, 3, 4], ta: [0, 1, 2, 3, 4], na: [0, 1, 2, 3, 4],
    ha: [0, 1, 2, 3, 4], ma: [0, 1, 2, 3, 4], ya: [0, 2, 4], ra: [0, 1, 2, 3, 4], wa: [0, 4, 5]
  };
  // Chart: a side menu (Hiragana, Katakana, Kanji; Kanji opens its sets) beside the chosen part.
  // A part (or kanji set) the player has fully learned is tucked away until "Show cleared".
  let chartSel = "";
  let chartShowDone = false;
  function scriptCleared(script) {
    return CORE.every(function (u) { return UNIT[u].script !== script || learned(u); });
  }
  function renderChart() {
    els.chart.innerHTML = "";
    renderTroubleBlock();
    // Muted: "tap to hear" would not happen, so the note says how to get the sound.
    els.chart.appendChild(el("p", "hell-how hell-kana-chart-note", t(listenMuted() ? "kanaListenOff" : "kanaListen")));
    const rd = readable();
    if (rd.m) {
      const list = rd.floors.map(function (f) { return t("kanaReadFloor", { f: f[0], n: f[1], m: f[2] }); }).join(", ");
      els.chart.appendChild(el("p", "hell-how hell-kana-chart-note", t("kanaReadable", { list: list })));
    }
    const sets = kanjiSets().map(function (ws, si) { return { id: "k" + si, label: (si + 1) + ". " + setName(si), done: setDone(si) }; });
    const years = [];
    for (let y = 1; y <= YEARS; y += 1) {
      const ws = [].concat.apply([], yearSets(y));
      years.push({ id: "y" + y, label: yearName(y), done: ws.length > 0 && ws.every(learned) });
    }
    const parts = [
      { id: "hira", label: t("kanaHira"), done: scriptCleared("hira") },
      { id: "kata", label: t("kanaKata"), done: scriptCleared("kata") },
      { id: "kanji", label: t("kanjiTab"), done: sets.every(function (x) { return x.done; }) }
    ];
    // With everything cleared there is nothing to tuck away.
    const tuck = !chartShowDone && !parts.every(function (x) { return x.done; });
    const shown = function (x) { return !tuck || !x.done; };
    const isSet = function (id) { return /^k\d+$/.test(id); };
    const isYear = function (id) { return /^y\d+$/.test(id); };
    const kanjiOn = function () { return chartSel === "kanji" || isSet(chartSel) || isYear(chartSel); };
    const setsShown = sets.filter(function (x) { return !tuck || !x.done || parts[2].done; });
    let ok = parts.some(function (x) { return x.id === chartSel && shown(x); }) ||
      (isSet(chartSel) && shown(parts[2]) && setsShown.some(function (x) { return x.id === chartSel; }));
    ok = ok || isYear(chartSel);
    if (!ok) chartSel = (parts.filter(shown)[0] || parts[0]).id;
    const wrap = el("div", "hell-kana-chart-wrap");
    const nav = el("nav", "hell-kana-chart-nav");
    nav.setAttribute("aria-label", t("kanaChartMenu"));
    const item = function (x, cls, parent) {
      const b = el("button", cls + (chartSel === x.id ? " is-on" : "") + (x.done ? " is-done" : ""), x.label + (x.done ? " ✓" : ""));
      b.type = "button";
      b.setAttribute("data-chart", x.id);
      b.setAttribute("aria-pressed", chartSel === x.id ? "true" : "false");
      b.addEventListener("click", function () {
        chartSel = x.id;
        renderChart();
        const again = els.chart.querySelector('[data-chart="' + x.id + '"]');
        if (again) again.focus();
      });
      parent.appendChild(b);
    };
    parts.filter(shown).forEach(function (x) {
      item(x, "hell-kana-chart-item", nav);
      if (x.id === "kanji" && kanjiOn()) {
        const sub = el("div", "hell-kana-chart-sub");
        item({ id: "kanji", label: t("kanaChartAll"), done: false }, "hell-kana-chart-item is-sub", sub);
        setsShown.forEach(function (st) { item(st, "hell-kana-chart-item is-sub", sub); });
        sub.appendChild(el("span", "hell-kana-yearhead", t("kanjiJoyo")));
        years.forEach(function (st) { item(st, "hell-kana-chart-item is-sub", sub); });
        nav.appendChild(sub);
      }
    });
    const hidden = tuck ? parts.filter(function (x) { return x.done; }).length + (kanjiOn() ? sets.length - setsShown.length : 0) : 0;
    if (hidden || chartShowDone) {
      const tg = el("button", "hell-kana-chart-toggle", chartShowDone ? t("kanaChartHideDone") : t("kanaChartShowDone", { n: hidden }));
      tg.type = "button";
      tg.addEventListener("click", function () {
        chartShowDone = !chartShowDone;
        renderChart();
        const again = els.chart.querySelector(".hell-kana-chart-toggle");
        if (again) again.focus();
      });
      nav.appendChild(tg);
    }
    const pane = el("div", "hell-kana-chart-pane");
    if (chartSel === "hira" || chartSel === "kata") pane.appendChild(chartScript(chartSel));
    else if (isYear(chartSel)) pane.appendChild(chartYear(+chartSel.slice(1)));
    else pane.appendChild(chartKanji(chartSel === "kanji" ? -1 : +chartSel.slice(1), tuck && !parts[2].done));
    wrap.appendChild(nav);
    wrap.appendChild(pane);
    els.chart.appendChild(wrap);
  }
  function chartScript(script) {
    const sec = el("section", "hell-kana-chart-sec");
    sec.appendChild(el("h3", "hell-kana-chart-h", t(script === "hira" ? "kanaHira" : "kanaKata")));
    [["basic", 5], ["voiced", 5], ["combo", 3]].forEach(function (g) {
      const grid = el("div", "hell-kana-grid is-" + g[0]);
      ROWS.forEach(function (r) {
        if (r.script !== script || r.group !== g[0]) return;
        const id = r.id.split(":")[1];
        const slots = g[0] === "basic" ? GRID[id] : null;
        const cells = [];
        r.units.forEach(function (u, i) {
          cells[slots ? slots[i] : i] = u;
        });
        const width = slots ? (id === "wa" ? 10 : 5) : r.units.length;
        for (let i = 0; i < width; i += 1) grid.appendChild(cell(cells[i]));
      });
      sec.appendChild(grid);
    });
    if (script === "kata") {
      // Extended katakana: its own labelled block, each row starting on a new line of five.
      sec.appendChild(el("p", "hell-kana-group", t("kanaExt")));
      const grid = el("div", "hell-kana-grid is-" + EXT);
      ROWS.forEach(function (r) {
        if (r.group !== EXT) return;
        const width = Math.ceil(r.units.length / 5) * 5;
        for (let i = 0; i < width; i += 1) grid.appendChild(cell(r.units[i]));
      });
      sec.appendChild(grid);
    }
    return sec;
  }
  // Kanji: the kanji with its reading; locked until its reading's kana are learned.
  // One grid per kanji set (or only set `only`; learned sets left out with skipDone), under its
  // name (and the floor it opens, while it is not learned).
  function chartKanji(only, skipDone) {
    const sec = el("section", "hell-kana-chart-sec");
    sec.appendChild(el("h3", "hell-kana-chart-h", t("kanjiTab")));
    const open = openKanji();
    kanjiSets().forEach(function (ws, si) {
      if (only >= 0 ? si !== only : skipDone && setDone(si)) return;
      const f = setFloor(si);
      sec.appendChild(el("p", "hell-kana-chart-set", (si + 1) + ". " + setName(si) + (f && !setDone(si) ? " · " + t("kanjiOpensFloor", { f: f }) : "")));
      const grid = el("div", "hell-kana-grid is-kanji");
      ws.forEach(function (w) { grid.appendChild(kanjiCell(kanjiOf(w), open)); });
      sec.appendChild(grid);
    });
    return sec;
  }
  // A year of the joyo kanji: its words, set by set.
  function chartYear(y) {
    const sec = el("section", "hell-kana-chart-sec");
    sec.appendChild(el("h3", "hell-kana-chart-h", yearName(y)));
    if (!joyo()) {
      if (joyoState !== "lost") loadJoyo(function () { if (isOpen() && view === "chart") renderChart(); });
      sec.appendChild(el("p", "hell-kana-chart-set", t(joyoState === "lost" ? "kanjiJoyoLost" : "kanjiJoyoLoad")));
      return sec;
    }
    yearSets(y).forEach(function (ws, i) {
      const open = openKanji(ws);
      sec.appendChild(el("p", "hell-kana-chart-set", t("kanjiYearSet", { y: yearName(y), i: i + 1 })));
      const grid = el("div", "hell-kana-grid is-kanji");
      ws.forEach(function (w) { grid.appendChild(kanjiCell(kanjiOf(w), open)); });
      sec.appendChild(grid);
    });
    return sec;
  }
  function kanjiCell(e, open) {
    const st0 = peek(e[0]);
    const c = el("button", "hell-kana-cell" + (st0 && st0.k ? " is-known" : st0 && st0.s ? " is-learning" : open.indexOf(e[0]) >= 0 ? "" : " is-locked"));
    c.type = "button";
    const k = el("span", "hell-kana-cell-k", e[0]);
    k.lang = "ja";
    c.appendChild(k);
    const r = el("span", "hell-kana-cell-r", e[4].join("・"));
    r.lang = "ja";
    c.appendChild(r);
    srState(c, st0);
    c.title = meaningOfKanji(e);
    // Tap: hear the word and see its meaning (a phone has no hover title).
    c.addEventListener("click", function () {
      const m = meaningOfKanji(e);
      const muted = host && host.muted && host.muted();
      if (m || !muted) flash(e[0] + " " + e[4].join("・") + (m ? " · " + m : ""), 2600);
      if (muted) {
        if (!m) flash(t("kanaMuted"), 2600);
        return;
      }
      playUrl(wordSoundUrl(e[0]));
    });
    return c;
  }
  function cell(u) {
    if (!u) return el("span", "hell-kana-cell is-blank");
    const s = peek(u);
    const open = rowOpen(UNIT[u].row);
    const b = el("button", "hell-kana-cell" + (s && s.k ? " is-known" : s && s.s ? " is-learning" : open ? "" : " is-locked"));
    b.type = "button";
    const k = el("span", "hell-kana-cell-k", u);
    k.lang = "ja";
    b.appendChild(k);
    b.appendChild(el("span", "hell-kana-cell-r", UNIT[u].romaji));
    srState(b, s);
    b.addEventListener("click", function () { hear(u); });
    return b;
  }
  // Green/yellow say learned/learning only by colour: screen readers get it as hidden text.
  function srState(b, s) {
    const k = s && s.k ? "kanaRowLearned" : s && s.s ? "kanaCellLearning" : "";
    if (k) b.appendChild(el("span", "hell-kana-sr", " (" + t(k) + ")"));
  }

  // The lessons at the current row: its script's tab (which also leaves a review).
  function toLessons() {
    const f = frontier();
    const k = ROWS[Math.max(0, f)].script;
    const tab = els.tabs.filter(function (b) { return b.getAttribute("data-kana-tab") === k; })[0];
    if (!tab) return;
    tab.click();
    focusInput();
  }
  function showToLessons() {
    els.toLessons.textContent = t("kanaToLessons");
    els.toLessons.hidden = false;
  }

  function isOpen() {
    return !!(els && !els.root.hidden);
  }

  // Mini games from the title card: only the Games tab (no lessons, tabs or progress line), and
  // Back returns to the title. o.game: a game to have picked in the menu (a shared link).
  let gamesOnly = false;
  function open(o) {
    if (!els) return;
    data();
    ["kana", "word", "kanji"].forEach(function (k) { if (!window["LANGUAGE_HELL_" + k.toUpperCase() + "_PICS"]) picAsked[k] = false; });
    if (!(o && o.games) && !pics()) loadPics("kana");
    gamesOnly = !!(o && o.games);
    els.root.classList.toggle("is-games-only", gamesOnly);
    // Small screens (a phone, a short landscape window): the school fills the window, unless the
    // player turned that off before. Only the window: the browser's full screen needs a tap.
    if (fullWanted()) els.root.classList.add("is-full");
    lastLearned = -1;
    const f = frontier();
    // Back with a pile of reviews: those first (in rounds of ten), then new kana. Learning mode
    // mixes in only a few due ones, so the pile would keep growing.
    const due = dueList().length;
    const first = f >= 0 && (due >= REVIEW_FIRST || !!(o && o.review && due > 0));
    // Very first visit: one line on how the school works (cleared by the first answer).
    const fresh = !ALL.some(function (u) { const s = peek(u); return s && s.s; });
    drill = { row: Math.max(0, f), review: f < 0 || first, words: false, cur: null, banner: first ? t("kanaReviewFirst", { n: due }) : fresh ? t(touch() ? "kanaWelcomeTouch" : "kanaWelcome") : "", state: "ask" };
    view = f < 0 || first ? "review" : ROWS[f].script;
    if (gamesOnly) {
      // No lesson banner over the games, and a new player's pool: every kana, All sets of kanji.
      drill.banner = "";
      view = "games";
      if (games() && games().freshDefaults) games().freshDefaults(o.game);
      // No drill card either: a new kana's first card would play its sound and take focus.
      render();
      if (games()) games().show();
      return;
    }
    newPrompt();
    render();
    focusInput();
    // Opened from a click on the map: the rest of that click moves focus to the page body. Take
    // it back once the click is done (only if nothing else has it), so typing works at once.
    setTimeout(function () {
      const a = document.activeElement;
      if (isOpen() && (!a || a === document.body)) focusInput();
    }, 0);
  }

  function fullWanted() {
    let v = null;
    try { v = window.localStorage.getItem(FULL_KEY); } catch (err) { /* ignore */ }
    if (v === "1" || v === "0") return v === "1";
    return !!(window.matchMedia && window.matchMedia("(max-width: 560px), (max-height: 500px)").matches);
  }
  function rememberFull(on) {
    try { window.localStorage.setItem(FULL_KEY, on ? "1" : "0"); } catch (err) { /* ignore */ }
  }
  // Fill tab (is-full, remembered) fills the browser tab with the school; Full screen is the
  // browser's real full screen on the whole page (shared with the game's button), and while it
  // is on the school fills the screen too. Esc leaves real full screen (the browser's).
  function fsOk() {
    return !!(typeof document !== "undefined" && document.fullscreenEnabled && document.documentElement.requestFullscreen);
  }
  function isFull() {
    return !!(els && els.root.classList.contains("is-full"));
  }
  function exitFull() {
    if (!els) return;
    els.root.classList.remove("is-full");
    renderFull();
  }
  function applyScreen() {
    if (!els) return;
    els.root.classList.toggle("is-screen", !!document.fullscreenElement);
    // The page under a school that fills the tab stops scrolling (no scrollbar beside it).
    document.documentElement.classList.toggle("hell-kana-page", isFull() || fitting);
  }
  const ICON_FILL = '<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><rect x="1.5" y="3.5" width="13" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="4" y="6" width="8" height="4" rx="0.5" fill="currentColor"/></svg>';
  const ICON_FS = '<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const ICON_FS_EXIT = '<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><path d="M5.5 1.5v4h-4M14.5 5.5h-4v-4M10.5 14.5v-4h4M1.5 10.5h4v4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function renderFull() {
    if (!els || !els.full) return;
    const on = isFull();
    els.full.innerHTML = ICON_FILL;
    els.full.title = t(on ? "fillTabExit" : "fillTab");
    els.full.setAttribute("aria-label", els.full.title);
    els.full.setAttribute("aria-pressed", on ? "true" : "false");
    const fs = !!document.fullscreenElement;
    els.fs.hidden = !fsOk();
    els.fs.innerHTML = fs ? ICON_FS_EXIT : ICON_FS;
    els.fs.title = t(fs ? "fullScreenExit" : "fullScreen");
    els.fs.setAttribute("aria-label", els.fs.title);
    els.fs.setAttribute("aria-pressed", fs ? "true" : "false");
    applyScreen();
  }
  function close() {
    exitFull();
    gamesOnly = false;
    els.root.classList.remove("is-games-only");
    clearTimeout(busy);
    if (games()) games().stop();
    stopExample();
    stopPic();
    lastRecap = drill ? recapText(drill) : "";
    if (speaking) {
      // Closed mid-press: let the recognizer go, drop what it heard.
      speaking = false;
      host.speak.stop().catch(function () { /* ignore */ });
    }
    drill = null;
    if (host && host.onClose) host.onClose();
    layout();
  }

  function init(h) {
    host = h;
    const root = document.getElementById("overlay-kana");
    if (!root) return;
    els = {
      root: root,
      title: root.querySelector("#kana-title"),
      count: root.querySelector("#kana-count"),
      bar: root.querySelector("#kana-bar"),
      sound: root.querySelector("#kana-sound"),
      tabs: Array.prototype.slice.call(root.querySelectorAll("[data-kana-tab]")),
      rows: root.querySelector("#kana-rows"),
      drill: root.querySelector("#kana-drill"),
      lesson: root.querySelector("#kana-lesson"),
      big: root.querySelector("#kana-big"),
      hint: root.querySelector("#kana-hint"),
      input: root.querySelector("#kana-input"),
      banner: root.querySelector("#kana-banner"),
      dots: root.querySelector("#kana-dots"),
      meaning: root.querySelector("#kana-meaning"),
      ex: root.querySelector("#kana-ex"),
      chart: root.querySelector("#kana-chart"),
      games: root.querySelector("#kana-games"),
      review: root.querySelector("#btn-kana-review"),
      close: root.querySelector("#btn-kana-close")
    };
    // Not over a drill: it keeps its answer box in view itself, and the pill would sit on its dots.
    moreHint(root.querySelector(".hell-kana-body"), function () { return view === "games" || view === "chart"; });
    els.input.addEventListener("input", onInput);
    // Kana an IME composed are judged when it is done with them (the input events before only show them).
    els.input.addEventListener("compositionstart", function () { composing = true; });
    els.input.addEventListener("compositionend", function () { onInput(null); });
    // Checkpoint test offer, in the school's header beside the count: the body below scrolls
    // (to keep the answer box in view), so anywhere in it the offer could sit out of sight.
    els.test = document.createElement("button");
    els.test.type = "button";
    els.test.className = "hell-kana-test";
    els.test.hidden = true;
    const count = root.querySelector("#kana-count");
    if (count) count.parentNode.insertBefore(els.test, count);
    else els.drill.insertBefore(els.test, els.drill.firstChild);
    els.test.addEventListener("click", function () { startTest(els.test.getAttribute("data-kind")); });
    // Fill tab and Full screen, beside the count (see renderFull).
    els.full = document.createElement("button");
    els.full.type = "button";
    els.full.className = "hell-kana-full";
    els.fs = document.createElement("button");
    els.fs.type = "button";
    els.fs.className = "hell-kana-full";
    const fullBtns = document.createElement("span");
    fullBtns.className = "hell-kana-fullbtns";
    fullBtns.appendChild(els.full);
    fullBtns.appendChild(els.fs);
    if (count) count.parentNode.insertBefore(fullBtns, count.nextSibling);
    els.full.addEventListener("click", function () {
      const on = !isFull();
      rememberFull(on);
      els.root.classList.toggle("is-full", on);
      renderFull();
    });
    els.fs.addEventListener("click", function () {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen().catch(function () { /* ignore */ });
      } else if (fsOk()) {
        document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(function () { /* refused */ });
      }
    });
    document.addEventListener("fullscreenchange", renderFull);
    renderFull();
    // Daily goal: a small ring and "3/10" beside the count (role img: one label says it all).
    els.goal = document.createElement("span");
    els.goal.className = "hell-kana-goal";
    els.goal.setAttribute("role", "img");
    els.goal.appendChild(document.createElement("span")).className = "hell-kana-goal-ring";
    els.goalText = els.goal.appendChild(document.createElement("span"));
    els.goalText.className = "hell-kana-goal-n";
    els.goalText.setAttribute("aria-hidden", "true");
    if (count) count.parentNode.insertBefore(els.goal, count);
    // Test passed or failed: go on (Enter in the box did this; a phone has no Enter to press).
    els.goOn = document.createElement("button");
    els.goOn.type = "button";
    els.goOn.className = "quiz-btn primary hell-kana-goon";
    els.goOn.hidden = true;
    els.input.parentNode.insertBefore(els.goOn, els.input.nextSibling);
    // Locked Words / Kanji tab: a way back to the lessons that open it.
    els.toLessons = document.createElement("button");
    els.toLessons.type = "button";
    els.toLessons.className = "quiz-btn primary hell-kana-goon";
    els.toLessons.hidden = true;
    els.hint.parentNode.insertBefore(els.toLessons, els.hint.nextSibling);
    els.toLessons.addEventListener("click", toLessons);
    // Picture hints: a zero-height row above the tile holds the still (left) and the button (right);
    // the memory line goes under the hint.
    els.pic = document.createElement("div");
    els.pic.className = "hell-kana-pic";
    els.pic.hidden = true;
    els.picStill = els.pic.appendChild(document.createElement("span"));
    els.picStill.className = "hell-kana-pic-still";
    els.picStill.setAttribute("aria-hidden", "true");
    els.picBtn = els.pic.appendChild(document.createElement("button"));
    els.picBtn.type = "button";
    els.picBtn.className = "hell-kana-pic-btn";
    // The answer box keeps focus (and a phone its keyboard).
    els.picBtn.addEventListener("mousedown", function (e) { e.preventDefault(); });
    els.picBtn.addEventListener("click", askPic);
    els.big.parentNode.insertBefore(els.pic, els.big);
    els.picLine = document.createElement("p");
    els.picLine.className = "hell-kana-pic-line";
    els.picLine.setAttribute("aria-live", "polite");
    els.picLine.hidden = true;
    els.hint.parentNode.insertBefore(els.picLine, els.hint.nextSibling);
    // Listen (optional): beside Practice/Review, made here so index.html needs no change.
    els.listen = document.createElement("button");
    els.listen.type = "button";
    els.listen.className = "quiz-btn hell-kana-listen";
    els.listen.hidden = true;
    els.close.parentNode.insertBefore(els.listen, els.close);
    els.listen.addEventListener("click", function () {
      if (drill && drill.listen) stopListen();
      else startListen();
    });
    els.goOn.addEventListener("click", function () {
      if (!drill || !drill.test || !drill.test.end) return;
      checkTest();
      focusInput();
    });
    // Test on a phone: Check does what Enter in the box does.
    els.check = document.createElement("button");
    els.check.type = "button";
    els.check.className = "quiz-btn primary hell-kana-check";
    els.check.hidden = true;
    els.close.parentNode.insertBefore(els.check, els.close);
    els.check.addEventListener("click", function () {
      if (!drill || !drill.test || drill.test.end) return;
      if (ans.trim()) checkTest();
      else focusInput();
    });
    // Tab list wiring for screen readers: each tab controls the school body (one panel).
    els.panel = els.drill.parentNode;
    if (els.panel) {
      if (!els.panel.id) els.panel.id = "kana-panel";
      els.panel.setAttribute("role", "tabpanel");
    }
    els.tabs.forEach(function (b) {
      b.id = "kana-tab-" + b.getAttribute("data-kana-tab");
      if (els.panel) b.setAttribute("aria-controls", els.panel.id);
    });
    // The floating note can sit over the tab row on a small phone: a tap puts it away.
    els.sound.addEventListener("click", function (e) {
      clearTimeout(flashTimer);
      els.sound.hidden = true;
      // On a narrow screen the note lies over the tab row: a tap on it also reaches the tab (or
      // other control) underneath, so nobody has to tap twice.
      const under = e && e.clientX != null && document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const ctl = under && under.closest ? under.closest("button, [role=tab]") : null;
      if (ctl && root.contains(ctl) && !ctl.disabled) {
        ctl.click();
        if (ctl.getAttribute("role") === "tab") ctl.focus({ preventScroll: true });
        return;
      }
      focusInput();
    });
    // Screen readers: the answer box reads the meaning, the hint and (kanji) the example with it.
    els.input.setAttribute("aria-describedby", "kana-meaning kana-hint kana-ex");
    // The typed letters under the tile, and the mic after them (one row, also on phones).
    const row = document.createElement("span");
    row.className = "hell-kana-answer";
    els.big.parentNode.insertBefore(row, els.big.nextSibling);
    els.answer = row;
    // What is typed, small, with the real field over it unseen: a tap on it opens a phone's keyboard.
    els.typed = row.appendChild(document.createElement("span"));
    els.typed.className = "hell-kana-typed";
    els.typed.setAttribute("aria-hidden", "true");
    row.appendChild(els.input);
    els.filled = row.appendChild(document.createElement("span"));
    els.filled.className = "hell-kana-sr";
    els.filled.setAttribute("role", "status");
    ["focus", "blur", "keyup", "select"].forEach(function (k) { els.input.addEventListener(k, renderTyped); });
    // The keyboard came, went or changed its height (suggestion bar, emoji), or the phone was turned.
    const seen = function () {
      if (!isOpen() || !drill) return;
      layout();
      renderTyped();
      // (A phone's keyboard just put away covers nothing: the page stays where it was.)
      if (document.activeElement === els.input && (!touch() || keysUp())) keepInputInView();
    };
    window.addEventListener("resize", seen);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", seen);
      window.visualViewport.addEventListener("scroll", function () { if (typing) seen(); });
    }
    // Out of the field: look a moment later, or a tap would move things from under the finger.
    els.input.addEventListener("blur", function () { setTimeout(seen, 200); });
    els.input.addEventListener("focus", seen);
    els.panel.addEventListener("scroll", function () { if (!fitting && !keysUp()) openScroll = els.panel.scrollTop; }, { passive: true });
    // The way out while typing: one step back, as Escape.
    els.out = document.createElement("button");
    els.out.type = "button";
    els.out.className = "hell-kana-out";
    els.out.textContent = "✕";
    els.panel.parentNode.insertBefore(els.out, els.panel);
    els.out.addEventListener("click", function () {
      if (els.out.textContent === "☰") {
        padDown = true;
        render();
        return;
      }
      stepBack();
    });
    // Our keys or the phone's own keyboard.
    els.swap = document.createElement("button");
    els.swap.type = "button";
    els.swap.className = "hell-kana-swap";
    els.swap.hidden = true;
    els.panel.parentNode.insertBefore(els.swap, els.panel);
    els.swap.addEventListener("click", swapKeys);
    els.sheet = els.panel.parentNode;
    els.sheet.tabIndex = -1;
    loadPad();
    // While typing no tap takes the focus from the field: the keyboard stays from card to card.
    root.addEventListener("mousedown", function (e) { if (typing && !ownKeys() && e.target !== els.input) e.preventDefault(); });
    els.mic = document.createElement("button");
    els.mic.type = "button";
    els.mic.className = "hell-kana-mic";
    els.mic.textContent = "🎙";
    els.mic.hidden = true;
    row.appendChild(els.mic);
    els.mic.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      try { els.mic.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      speakDown();
    });
    els.mic.addEventListener("pointerup", speakUp);
    els.mic.addEventListener("pointercancel", speakUp);
    els.mic.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); speakDown(); }
    });
    els.mic.addEventListener("keyup", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); speakUp(); }
    });
    els.input.addEventListener("keydown", boxKey);
    function boxKey(e) {
      if (!drill || view === "games") return;
      if (drill.test) {
        // A test: spaces type as spaces, Enter checks the whole answer.
        if (e.key === "Enter") {
          if (e.isComposing && !touch()) return;  // the IME's own Enter
          e.preventDefault();
          checkTest();
        }
        return;
      }
      if (e.key === " " || e.key === "Spacebar") {
        // Space hears the kana again (romaji answers never need a space). With a kanji example
        // open, the word and then its sentence, as when the reading first showed.
        e.preventDefault();
        if (!drill.cur) return;
        const muted = host && host.muted && host.muted();
        if (!muted && drill.kanji && drill.ex && els.ex && els.ex.querySelector(".is-hear")) {
          stopExample();
          drill.exSaid = false;
          sayExample(play(drill.cur), true);
          return;
        }
        hear(drill.cur);
        return;
      }
      if (drill.state !== "right") return;
      if (e.key === "Enter") {
        e.preventDefault();
        newPrompt();
      } else if (e.key.length === 1 && /[a-z'-]/i.test(e.key)) {
        // Typing ahead: start the next prompt now and let this key land in it.
        newPrompt();
      }
    }
    // Type anywhere: with focus on a chip, a tab, a button or nothing, a key that could be an answer
    // moves focus to the box while it goes down, so the browser itself types it there (once).
    document.addEventListener("keydown", function (e) {
      const at = e.target;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.keyCode === 229) return;
      if (!isOpen() || !drill || view === "chart" || view === "games" || els.input.hidden || els.input.disabled) return;
      if (at === els.input || !(at === document.body || at === document.documentElement || root.contains(at))) return;
      if (at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
      const go = e.key === "Enter" || e.key === " ";
      if (!go && e.key !== "Backspace" && e.key.length !== 1) return;
      if (e.key === "\\" || e.key === "¥") return;  // the game's Fill tab key
      // Enter and Space press the button, tab or sentence that has focus.
      if (go && at !== els.sheet && at.closest("button, a, [role=button], [role=tab], [tabindex]:not([tabindex=\"-1\"])")) return;
      if (ownKeys()) {
        e.preventDefault();
        if (e.key === "Backspace" || (e.key.length === 1 && (e.key !== " " || drill.test))) padKey(e.key);
        else boxKey(e);
        return;
      }
      focusInput();
      const n = els.input.value.length;
      try { els.input.setSelectionRange(n, n); } catch (err) { /* ignore */ }
      boxKey(e);
    });
    // The tile says its kana. On a phone only its speaker corner does (all of it in Listen): the rest
    // of the tile, and of the lesson, opens the keyboard.
    els.big.addEventListener("click", function (e) {
      if (!drill) return;
      const b = els.big.getBoundingClientRect();
      const icon = Math.min(44, b.width * 0.45);
      const corner = els.big.classList.contains("has-clip") && e.clientX > b.right - icon && e.clientY < b.top + icon;
      const say = !e.detail || !touch() || drill.listen || corner;
      if (say && !drill.test && drill.cur) hear(drill.cur);
      if (e.detail && !corner) tapType();
    });
    els.drill.addEventListener("click", function (e) {
      if (!e.target.closest("button, a, input, [role=button]")) tapType();
    });
    // A press on the tile (or, on a phone, beside it) leaves the field its focus: the keyboard stays
    // up and the letters typed so far stay where they are.
    els.big.addEventListener("mousedown", function (e) { e.preventDefault(); });
    els.drill.addEventListener("mousedown", function (e) {
      if (touch() && !e.target.closest("button, a, input, [role=button]")) e.preventDefault();
    });
    loadClips();
    if (els.ex) {
      const hearEx = function (e) {
        if (!drill || !drill.ex || !e.target.closest || !e.target.closest(".is-hear")) return;
        if (host && host.muted && host.muted()) {
          flash(t("kanaMuted"), 2600);
          return;
        }
        stopExample();
        drill.exSaid = true;
        playUrl(exampleUrl(drill.ex));
        focusInput();
      };
      els.ex.addEventListener("click", hearEx);
      els.ex.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        hearEx(e);
      });
    }
    els.tabs.forEach(function (b) {
      b.addEventListener("click", function () {
        const k = b.getAttribute("data-kana-tab");
        if (view === "games" && k !== "games" && games()) games().stop();
        view = k;
        drill.test = null;
        drill.listen = null;
        drill.trouble = null;
        if (k === "games") {
          // Games: its own panel and keys; the drill waits where it was.
          clearTimeout(busy);
          stopExample();
          // The floating note (a review banner) would sit over the game's score line on a phone.
          clearTimeout(flashTimer);
          els.sound.hidden = true;
          render();
          if (games()) games().show();
          return;
        }
        if (k === "review") {
          // Review: everything due, kana and kanji together (the lesson tabs keep to their own kind).
          if (!drill.review) drill.reviewed = 0;
          drill.review = true;
          drill.words = false;
          drill.kanji = false;
          drill.banner = dueList().length ? "" : t("kanaReviewNone");
          newPrompt();
          return;
        }
        if (k === "words" || k === "kanji") {
          drill.words = k === "words";
          drill.kanji = k === "kanji";
          drill.kset = null;
          // The course's kanji all learned: the first school year is next.
          if (drill.kanji && data() && data().jy == null && kanjiSet() < 0) data().jy = 1;
          drill.review = false;
          drill.banner = "";
          newPrompt();
          return;
        }
        if (k !== "chart") {
          drill.words = false;
          drill.kanji = false;
        }
        if (k !== "chart" && drill.review) {
          // A script tab leaves Practice / Review for the lessons, where the test offer shows again
          // (only a row button did this). Reviews still due come first, as on opening the school.
          drill.review = false;
          drill.banner = "";
          if (ROWS[drill.row].script === k) {
            newPrompt();
            return;
          }
        }
        if (k !== "chart" && (!drill.cur || !UNIT[drill.cur])) {
          // Coming back from words or kanji (even a locked tab with nothing asked): pick up the current kana row.
          if (ROWS[drill.row].script === k) {
            newPrompt();
            return;
          }
        }
        if (k !== "chart" && drill && !drill.review && ROWS[drill.row].script !== k) {
          // Jump to the first open, unlearned row of that script (or its first row).
          const rows = ROWS.filter(function (r) { return r.script === k; });
          const pick = rows.filter(function (r) { return rowOpen(r.index) && !rowMastered(r.index); })[0] ||
            rows.filter(function (r) { return rowOpen(r.index); })[0];
          if (pick) {
            drill.row = pick.index;
            drill.banner = "";
            newPrompt();
            return;
          }
          // Katakana before hiragana is done: say when it opens; the hiragana drill stays.
          if (!rowOpen(rows[0].index)) drill.banner = t("kanaKataLocked");
        }
        render();
        focusInput();
      });
    });
    // Tab row: Left/Right (and Home/End) move between tabs, as in any tab list. Hidden tabs
    // (Review before anything is learned, and it comes first) are skipped.
    els.tabs.forEach(function (b) {
      b.addEventListener("keydown", function (e) {
        const shown = els.tabs.filter(function (x) { return !x.hidden; });
        const n = shown.length;
        const i = shown.indexOf(b);
        const j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n :
          e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
        if (j < 0 || i < 0) return;
        e.preventDefault();
        shown[j].click();
        shown[j].focus();
      });
    });
    els.review.addEventListener("click", function () {
      if (drill.test && !drill.test.end) {
        // "Stop test": back to the lessons; a stopped test is not a failed one (no wait).
        drill.test = null;
        newPrompt();
        return;
      }
      if (drill.trouble) {
        // In Trouble spots: back to where the drill was (as Escape does).
        drill.trouble = null;
        drill.banner = "";
        newPrompt();
        return;
      }
      if (view === "review" && !drill.listen && !drill.trouble && frontier() >= 0) {
        // In a review: back to the lessons.
        toLessons();
        return;
      }
      const rtab = els.tabs.filter(function (b) { return b.getAttribute("data-kana-tab") === "review"; })[0];
      if (rtab && view !== "review") {
        // Review (n) / Practice from another tab: the Review tab.
        if (view === "games" && games()) games().stop();
        rtab.click();
        focusInput();
        return;
      }
      drill.test = null;
      drill.listen = null;
      drill.trouble = null;
      drill.review = true;
      drill.words = false;
      drill.kanji = false;
      drill.reviewed = 0;
      drill.banner = dueList().length ? "" : t("kanaReviewNone");
      if (view === "games" && games()) games().stop();
      if (view === "chart" || view === "words" || view === "kanji" || view === "games") view = "hira";
      newPrompt();
    });
    els.close.addEventListener("click", function () {
      // In a round played alone, Back (or Close) ends the round first, as Stop does; the next press leaves.
      const g = games();
      if (view === "games" && g && g.busy && g.busy() && g.escape()) return;
      close();
    });
    // Ctrl held = the mic, as in the game (its own key handler is off while the school is open).
    root.addEventListener("keydown", function (e) {
      if (e.key === "Control") {
        if (!e.repeat) speakDown();
      } else if (e.ctrlKey && speaking) {
        // Ctrl+A / Ctrl+V / Ctrl+Backspace in the answer box: an edit, not speech. Drop the press quietly.
        speaking = false;
        host.speak.stop().catch(function () { /* ignore */ });
        updateMic();
      }
    });
    root.addEventListener("keyup", function (e) {
      if (e.key === "Control") speakUp();
    });
    // Escape from anywhere while the school is open: opened by a click on the scribe, the click
    // ends by moving focus to the page body (the map canvas takes none), out of the school, so its
    // own Escape never fired until the player clicked the answer box (the user's report).
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !isOpen() || root.contains(e.target)) return;
      escKey(e);
    });
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") escKey(e);
    });
    function escKey(e) {
      e.preventDefault();
      // Keep the game's own Escape (pause menu) from seeing it after we close.
      e.stopPropagation();
      // A game round (or its score screen) takes Escape first; the school stays open.
      if (view === "games" && games() && games().escape()) return;
      stepBack();
    }
    function stepBack() {
      // Escape steps back one level, as in the games: a test, Listen or Trouble spots go back to
      // the lessons (a test stopped this way is not failed: no wait); from the lessons it closes.
      if (drill && (drill.test || drill.listen || drill.trouble)) {
        drill.test = null;
        drill.listen = null;
        drill.trouble = null;
        drill.banner = "";
        clearTimeout(flashTimer);
        if (els.sound) els.sound.hidden = true;
        newPrompt();
        return;
      }
      close();
    }
    window.addEventListener("rjca:langchange", render);
    if (games() && els.games) games().attach(host, els.games);
  }

  window.LANGUAGE_HELL_KANA = {
    NPC: NPC,
    ROWS: ROWS,
    UNITS: UNIT,
    ALL: ALL,
    TAUGHT_BY: TAUGHT_BY,
    LOOKALIKE: LOOKALIKE,
    LOOK_DRILL: LOOK_DRILL,
    wordRow: topRow,
    migrateFrontier: migrateFrontier,
    oldOpenIds: oldOpenIds,
    init: init,
    open: open,
    close: close,
    isOpen: isOpen,
    active: studyJa,
    townOpts: townOpts,
    badge: badge,
    guide: guide,
    knownKana: knownKana,
    knownKanji: knownKanji,
    kanjiList: function () { return kanjiList().list.slice(); },
    townNudge: townNudge,
    floorLock: floorLock,
    floorWarn: floorWarn,
    kanjiSets: function () { return kanjiSets().map(function (ws) { return ws.slice(); }); },
    TEST_SENT: TEST_SENT,
    TEST_MAX: TEST_MAX,
    troubleList: function () { return troubleList().filter(function (u) { return !joyoOnly(u); }); },
    dayKey: dayKey,
    GOAL: GOAL,
    goalTick: goalTick, // the word school and new lines in fights count toward it too
    recap: recap,
    isKnown: isKnown,
    knowsLine: knowsLine,
    readable: readable,
    romajiOf: romajiOf,
    accepts: accepts,
    WORDS: WORDS,
    tokens: tokens,
    judgeWord: judgeWord,
    wordAt: wordAt,
    testAt: testAt,
    judgeKanji: judgeKanji,
    kanjiAnswer: kanjiAnswer,
    KANJI_OTHER: KANJI_OTHER,
    wordRomaji: wordRomaji,
    judge: judge,
    soundUrl: soundUrl,
    exampleUrl: exampleUrl,
    wordSoundUrl: wordSoundUrl,
    progress: progress,
    gameData: gameData,
    hasClip: hasClip,
    credit: credit,
    score: score,
    scoreWord: scoreWord,
    dueList: function () { return dueList().filter(function (u) { return !joyoOnly(u); }); },
    rowOpen: rowOpen,
    speakRefresh: function () { if (isOpen()) updateMic(); },
    renderFull: renderFull
  };
})();
