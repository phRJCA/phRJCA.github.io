// Language Hell kana school (Learn Japanese mode only).
// A scribe in town teaches hiragana, then katakana: the player sees a kana and types its
// romaji. Each kana has a small spaced-review state saved in the hero save (hero.kana).
// The data and logic run without a page (tools/language-hell-check.mjs loads this file
// in node); the overlay is wired only when the game calls init().
(function () {
  const STUDY_KEY = "rjca-language-hell-study";
  const NPC = "scribe";
  const SOUND_BASE = "/assets/audio/language-hell/kana/";

  // Hiragana rows in teaching order. Each kana: [kana, canonical Hepburn, other accepted spellings...].
  // The canonical romaji is also the sound clip name (kana/<romaji>.mp3).
  const HIRA_ROWS = [
    ["a", "basic", [["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"]]],
    ["ka", "basic", [["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"]]],
    ["sa", "basic", [["さ", "sa"], ["し", "shi", "si"], ["す", "su"], ["せ", "se"], ["そ", "so"]]],
    ["ta", "basic", [["た", "ta"], ["ち", "chi", "ti"], ["つ", "tsu", "tu"], ["て", "te"], ["と", "to"]]],
    ["na", "basic", [["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"]]],
    ["ha", "basic", [["は", "ha"], ["ひ", "hi"], ["ふ", "fu", "hu"], ["へ", "he"], ["ほ", "ho"]]],
    ["ma", "basic", [["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"]]],
    ["ya", "basic", [["や", "ya"], ["ゆ", "yu"], ["よ", "yo"]]],
    ["ra", "basic", [["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"]]],
    ["wa", "basic", [["わ", "wa"], ["を", "wo", "o"], ["ん", "n", "nn", "n'"]]],
    ["ga", "voiced", [["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"]]],
    ["za", "voiced", [["ざ", "za"], ["じ", "ji", "zi"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"]]],
    ["da", "voiced", [["だ", "da"], ["ぢ", "ji", "zi", "di"], ["づ", "zu", "du"], ["で", "de"], ["ど", "do"]]],
    ["ba", "voiced", [["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"]]],
    ["pa", "voiced", [["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぺ", "pe"], ["ぽ", "po"]]],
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
  function addRow(script, id, group, list, kata) {
    const row = { index: ROWS.length, id: script + ":" + id, script: script, group: group, units: [] };
    list.forEach(function (k) {
      const unit = kata ? toKata(k[0]) : k[0];
      row.units.push(unit);
      UNIT[unit] = { kana: unit, romaji: k[1], accept: k.slice(1), row: row.index, script: script };
    });
    ROWS.push(row);
  }
  const ALL = ROWS.reduce(function (a, r) { return a.concat(r.units); }, []);
  const BASIC_HIRA = ROWS.filter(function (r) { return r.script === "hira" && r.group === "basic"; })
    .reduce(function (a, r) { return a.concat(r.units); }, []);

  // Marks the school does not drill on their own: known once the kana they come with is.
  const TAUGHT_BY = {
    "っ": "つ", "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お", "ゎ": "わ",
    "ッ": "ツ", "ャ": "ヤ", "ュ": "ユ", "ョ": "ヨ", "ァ": "ア", "ィ": "イ", "ゥ": "ウ", "ェ": "エ", "ォ": "オ", "ヮ": "ワ",
    "ー": "ア"
  };

  // Spaced review: box 0-5. Two right answers in a row (without the new-kana hint) and a
  // kana counts as learned; after that each right answer pushes its next review further out.
  const LEARNED_BOX = 2;
  const MIN = 60 * 1000;
  const INTERVAL = [0, 0, 10 * MIN, 60 * MIN, 24 * 60 * MIN, 4 * 24 * 60 * MIN];

  let host = null;
  let els = null;
  let view = "hira";
  let drill = null;
  let busy = 0;

  function now() { return Date.now(); }
  function t(key, vars) { return host ? host.t(key, vars) : key; }
  function hero() { return host && host.hero ? host.hero() : null; }

  function studyJa() {
    if (host && host.study) return host.study() === "ja";
    try { return window.localStorage.getItem(STUDY_KEY) === "ja"; } catch (err) { return false; }
  }

  // hero.kana = { v: 1, u: highest unlocked row, p: { kana: { b: box, d: due ms, k: learned, s: seen, r: right, w: wrong } } }
  function data(h) {
    h = h || hero();
    if (!h) return null;
    if (!h.kana || typeof h.kana !== "object" || !h.kana.p || typeof h.kana.p !== "object") h.kana = { v: 1, u: 0, p: {} };
    if (typeof h.kana.u !== "number") h.kana.u = 0;
    return h.kana;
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
    return i === 0 || (d && i <= d.u) || (i > 0 && rowMastered(i - 1));
  }
  function frontier() {
    for (let i = 0; i < ROWS.length; i += 1) {
      if (!rowMastered(i)) return rowOpen(i) ? i : Math.max(0, i - 1);
    }
    return -1;
  }
  function dueList() {
    const n = now();
    return ALL.filter(function (u) {
      const s = peek(u);
      return s && s.k && s.d <= n;
    });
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
  function soundUrl(unit) {
    const r = romajiOf(unit);
    return r ? SOUND_BASE + r.replace(/[^a-z]/g, "") + ".mp3" : "";
  }
  function progress() {
    const n = ALL.filter(learned).length;
    return { learned: n, total: ALL.length, due: dueList().length, frontier: frontier() };
  }
  function townOpts() {
    return { school: studyJa() };
  }
  // The edge arrow: point new Japanese learners to the school until the basic hiragana
  // are learned. Returns { x, y, label } or null.
  function guide(level) {
    if (!studyJa() || !level || level.dlvl !== 0 || !level.npcs) return null;
    if (BASIC_HIRA.every(learned)) return null;
    const npc = level.npcs.filter(function (n) { return n.id === NPC; })[0];
    return npc ? { x: npc.x, y: npc.y, label: t("kanaGuide") } : null;
  }

  // Typed romaji against one kana: "ok" (complete), "part" (still a prefix) or "no".
  // The shared converter (ja-engine) wins when present; the table here is the fallback.
  function judge(unit, typed) {
    const v = String(typed || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!v) return "part";
    const R = window.LANGUAGE_HELL_ROMAJI;
    const acc = accepts(unit);
    if (acc.indexOf(v) >= 0) return "ok";
    if (R && typeof R.isComplete === "function") {
      try { if (R.isComplete(unit, v)) return "ok"; } catch (err) { /* fall back */ }
    }
    if (acc.some(function (a) { return a.indexOf(v) === 0; })) return "part";
    if (R && typeof R.matchPrefix === "function") {
      try {
        const m = R.matchPrefix(unit, v);
        if (m && m.ok) return "part";
      } catch (err) { /* fall back */ }
    }
    return "no";
  }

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
    if (drill.review) {
      const due = dueList();
      if (due.length) return pickFrom(due.map(function (u) { return { u: u, w: 1 }; }), last);
      // Nothing due: practice the kana whose review is closest.
      const known = ALL.filter(learned).sort(function (a, b) { return peek(a).d - peek(b).d; }).slice(0, 8);
      if (known.length) return pickFrom(known.map(function (u) { return { u: u, w: 1 }; }), last);
      drill.review = false;
      drill.row = Math.max(0, frontier());
    }
    const row = ROWS[drill.row];
    const unseen = row.units.filter(function (u) { const s = peek(u); return !s || !s.s; });
    const learning = row.units.filter(function (u) { const s = peek(u); return s && s.s && !s.k; });
    // Meet new kana one at a time, never more than three half-learned at once.
    if (unseen.length && (learning.length < 3 || !learning.filter(function (u) { return u !== last; }).length)) return unseen[0];
    const n = now();
    const list = [];
    row.units.forEach(function (u) {
      const s = peek(u);
      if (!s || !s.s) return;
      list.push({ u: u, w: s.k ? (s.d <= n ? 1.2 : 0.4) : (s.b === 0 ? 4 : 2.5) });
    });
    // Mix in up to three due kana from rows already learned.
    dueList().filter(function (u) { return UNIT[u].row !== drill.row; }).slice(0, 3).forEach(function (u) {
      list.push({ u: u, w: 1.2 });
    });
    return pickFrom(list, last);
  }

  function newPrompt() {
    if (!drill) return;
    clearTimeout(busy);
    drill.cur = nextUnit();
    const s = peek(drill.cur);
    drill.intro = !s || !s.s;
    drill.missed = false;
    drill.state = "ask";
    if (els) {
      els.input.value = "";
      els.input.disabled = false;
    }
    render();
    if (drill.intro) play(drill.cur);
    focusInput();
  }

  function play(unit) {
    const url = soundUrl(unit);
    if (url && host && host.playUrl) {
      try { host.playUrl(url); } catch (err) { /* silent */ }
    }
  }

  function answer(ok) {
    const unit = drill.cur;
    const s = st(unit);
    const n = now();
    let rowDone = false;
    drill.banner = "";
    if (ok) {
      if (drill.missed) {
        // Typed after seeing the answer: practice only.
      } else if (drill.intro) {
        s.s = 1;
      } else {
        s.s = 1;
        s.r = (s.r | 0) + 1;
        s.b = Math.min(5, (s.b | 0) + 1);
        if (s.b >= LEARNED_BOX && !s.k) {
          s.k = 1;
          if (!drill.review && rowMastered(UNIT[unit].row)) rowDone = true;
        }
        s.d = n + INTERVAL[s.b];
      }
      drill.state = "right";
      if (host && host.sfx) host.sfx("right");
    } else {
      if (!drill.intro) {
        s.s = 1;
        s.w = (s.w | 0) + 1;
        s.b = s.k ? 1 : 0;
        s.d = n;
      }
      drill.missed = true;
      drill.state = "miss";
      if (host && host.sfx) host.sfx("miss");
    }
    play(unit);
    if (rowDone) {
      const d = data();
      const nextRow = UNIT[unit].row + 1;
      if (nextRow < ROWS.length) {
        d.u = Math.max(d.u, nextRow);
        drill.row = nextRow;
        view = ROWS[nextRow].script;
        drill.banner = t("kanaRowDone");
      } else {
        drill.banner = t("kanaAllDone");
        drill.review = true;
      }
    }
    if (host && host.save) host.save();
    render();
    if (ok) {
      els.input.disabled = true;
      clearTimeout(busy);
      busy = setTimeout(function () {
        if (isOpen()) newPrompt();
      }, rowDone ? 1400 : 650);
    } else {
      els.input.value = "";
      shake();
      focusInput();
    }
  }

  function onInput() {
    if (!drill || drill.state === "right") return;
    const v = els.input.value;
    const j = judge(drill.cur, v);
    if (j === "ok") {
      answer(true);
      return;
    }
    if (j === "no") {
      if (drill.missed || drill.intro) {
        // Already shown the answer (or the hint): just ask again.
        els.input.value = "";
        shake();
        if (host && host.sfx) host.sfx("miss");
        return;
      }
      answer(false);
    }
  }

  function shake() {
    const big = els.big;
    big.classList.remove("is-miss");
    void big.offsetWidth;
    big.classList.add("is-miss");
  }

  function focusInput() {
    if (!els || view === "chart") return;
    // Phones: only focus on open when a hardware keyboard is likely, so the on-screen
    // keyboard doesn't cover the kana before the player has seen it.
    try { els.input.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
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
    const p = progress();
    els.title.textContent = t("kanaTitle");
    els.count.textContent = t("kanaCount", { n: p.learned, m: p.total });
    els.tabs.forEach(function (b) {
      const k = b.getAttribute("data-kana-tab");
      b.textContent = t(k === "hira" ? "kanaHira" : k === "kata" ? "kanaKata" : "kanaChart");
      b.setAttribute("aria-selected", k === view ? "true" : "false");
      b.classList.toggle("is-on", k === view);
    });
    els.review.textContent = t("kanaReview", { n: p.due });
    els.review.hidden = p.learned === 0;
    els.close.textContent = t("close");
    els.input.placeholder = t("kanaInput");
    const chart = view === "chart";
    els.chart.hidden = !chart;
    els.drill.hidden = chart;
    els.rows.hidden = chart;
    if (chart) {
      renderChart();
      return;
    }
    renderRows();
    renderDrill();
  }

  function renderRows() {
    els.rows.innerHTML = "";
    let group = "";
    ROWS.forEach(function (r, i) {
      if (r.script !== view) return;
      if (r.group !== group) {
        group = r.group;
        els.rows.appendChild(el("span", "hell-kana-group", t(group === "basic" ? "kanaBasic" : group === "voiced" ? "kanaDaku" : "kanaYoon")));
      }
      const b = el("button", "hell-kana-row");
      b.type = "button";
      b.lang = "ja";
      b.textContent = r.group === "combo" ? r.units[0] + "…" : r.units[0];
      b.title = rowLabel(i);
      const open = rowOpen(i);
      b.disabled = !open;
      if (!open) b.title = t("kanaLocked");
      if (rowMastered(i)) b.classList.add("is-done");
      if (drill && !drill.review && drill.row === i) b.classList.add("is-on");
      b.addEventListener("click", function () {
        drill.review = false;
        drill.row = i;
        drill.banner = "";
        newPrompt();
      });
      els.rows.appendChild(b);
    });
  }

  function renderDrill() {
    if (!drill || !drill.cur) return;
    const u = drill.cur;
    const info = UNIT[u];
    els.lesson.textContent = drill.review ? t("kanaReviewHead") : t("kanaLearning", { row: rowLabel(drill.row) });
    els.big.textContent = u;
    els.big.classList.toggle("is-combo", u.length > 1);
    els.big.classList.toggle("is-right", drill.state === "right");
    els.big.classList.toggle("is-wrong", drill.state === "miss");
    let hint = "";
    if (drill.state === "right") hint = t("kanaRight", { r: info.romaji });
    else if (drill.missed) hint = t("kanaMiss", { r: info.romaji, k: info.romaji });
    else if (drill.intro) hint = t("kanaNew", { r: info.romaji, k: info.romaji });
    else hint = t("kanaAsk");
    els.hint.textContent = hint;
    els.hint.className = "hell-kana-hint" + (drill.state === "right" ? " is-right" : drill.missed ? " is-wrong" : drill.intro ? " is-new" : "");
    els.banner.textContent = drill.banner || "";
    els.banner.hidden = !drill.banner;
    // The row's kana as dots: new, learning, learned.
    els.dots.innerHTML = "";
    const units = drill.review ? [] : ROWS[drill.row].units;
    units.forEach(function (k) {
      const s = peek(k);
      const d = el("span", "hell-kana-dot" + (s && s.k ? " is-known" : s && s.s ? " is-learning" : "") + (k === u ? " is-cur" : ""), k);
      d.lang = "ja";
      els.dots.appendChild(d);
    });
  }

  // Gojūon layout: five columns with gaps where a row has fewer kana.
  const GRID = {
    a: [0, 1, 2, 3, 4], ka: [0, 1, 2, 3, 4], sa: [0, 1, 2, 3, 4], ta: [0, 1, 2, 3, 4], na: [0, 1, 2, 3, 4],
    ha: [0, 1, 2, 3, 4], ma: [0, 1, 2, 3, 4], ya: [0, 2, 4], ra: [0, 1, 2, 3, 4], wa: [0, 4, 5]
  };
  function renderChart() {
    els.chart.innerHTML = "";
    els.chart.appendChild(el("p", "hell-how hell-kana-chart-note", t("kanaListen")));
    ["hira", "kata"].forEach(function (script) {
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
      els.chart.appendChild(sec);
    });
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
    b.addEventListener("click", function () { play(u); });
    return b;
  }

  function isOpen() {
    return !!(els && !els.root.hidden);
  }

  function open() {
    if (!els) return;
    data();
    const f = frontier();
    drill = { row: Math.max(0, f), review: f < 0, cur: null, banner: "", state: "ask" };
    view = f < 0 ? "hira" : ROWS[f].script;
    newPrompt();
    render();
    focusInput();
  }

  function close() {
    clearTimeout(busy);
    drill = null;
    if (host && host.onClose) host.onClose();
  }

  function init(h) {
    host = h;
    const root = document.getElementById("overlay-kana");
    if (!root) return;
    els = {
      root: root,
      title: root.querySelector("#kana-title"),
      count: root.querySelector("#kana-count"),
      tabs: Array.prototype.slice.call(root.querySelectorAll("[data-kana-tab]")),
      rows: root.querySelector("#kana-rows"),
      drill: root.querySelector("#kana-drill"),
      lesson: root.querySelector("#kana-lesson"),
      big: root.querySelector("#kana-big"),
      hint: root.querySelector("#kana-hint"),
      input: root.querySelector("#kana-input"),
      banner: root.querySelector("#kana-banner"),
      dots: root.querySelector("#kana-dots"),
      chart: root.querySelector("#kana-chart"),
      review: root.querySelector("#btn-kana-review"),
      close: root.querySelector("#btn-kana-close")
    };
    els.input.addEventListener("input", onInput);
    els.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && drill && drill.state === "right") {
        e.preventDefault();
        clearTimeout(busy);
        newPrompt();
      }
    });
    els.big.addEventListener("click", function () { if (drill && drill.cur) play(drill.cur); });
    els.tabs.forEach(function (b) {
      b.addEventListener("click", function () {
        const k = b.getAttribute("data-kana-tab");
        view = k;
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
          if (!rowOpen(rows[0].index)) drill.banner = t("kanaLocked");
        }
        render();
        focusInput();
      });
    });
    els.review.addEventListener("click", function () {
      drill.review = true;
      drill.banner = dueList().length ? "" : t("kanaReviewNone");
      if (view === "chart") view = "hira";
      newPrompt();
    });
    els.close.addEventListener("click", close);
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        // Keep the game's own Escape (pause menu) from seeing it after we close.
        e.stopPropagation();
        close();
      }
    });
    window.addEventListener("rjca:langchange", render);
  }

  window.LANGUAGE_HELL_KANA = {
    NPC: NPC,
    ROWS: ROWS,
    UNITS: UNIT,
    ALL: ALL,
    TAUGHT_BY: TAUGHT_BY,
    init: init,
    open: open,
    close: close,
    isOpen: isOpen,
    active: studyJa,
    townOpts: townOpts,
    guide: guide,
    knownKana: knownKana,
    isKnown: isKnown,
    romajiOf: romajiOf,
    accepts: accepts,
    judge: judge,
    soundUrl: soundUrl,
    progress: progress
  };
})();
