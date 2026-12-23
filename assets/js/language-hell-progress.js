/* Language Hell progress page: how far you have come, as a picture, with today's small goal.
   It reads what the schools and fights already save and keeps nothing of its own:
     hero.kana.p   kana and kanji words { b: box, k: learned }     (language-hell-kana.js)
     hero.kana.w   practice words: times answered right
     hero.kana.en.sch.p  English words { b, k, s }                 (language-hell-words.js)
     hero.kana.dg  the daily goal and streak { d, n, s, l }        (counted by the kana school)
     hero.phrasebook     lines met in fights
   A ring in the town's HUD fills with today's goal; it and a button on the pause card open the page.
   Nothing here scolds: a missed day just shows an empty ring. */
(function () {
  "use strict";

  const TEXT = {
    en: { title: "My progress", today: "Today", done: "Done for today!", streak: "{s} days in a row", day1: "1 day in a row", review: "Review {n}", lesson: "Next lesson", practice: "Practice", kana: "Kana", words: "Words", kanji: "Kanji", path: "Path", lines: "Lines", close: "Close", hear: "Listen", goal: "Today's goal: {n} of {m}", l0: "not yet", l1: "started", l2: "learned", l3: "strong", scene: "Scene {n}: {d} of {m} lines", locked: "Not open yet", none: "Nothing here yet. Your first fight starts it.", hira: "Hiragana", kata: "Katakana" },
    jp: { title: "きろく", today: "今日", done: "今日のぶん、できた！", streak: "{s}日つづけて", day1: "1日目", review: "復習 {n}", lesson: "次のレッスン", practice: "れんしゅう", kana: "かな", words: "ことば", kanji: "漢字", path: "道のり", lines: "せりふ", close: "閉じる", hear: "聞く", goal: "今日の目標 {n}/{m}", l0: "まだ", l1: "れんしゅう中", l2: "おぼえた", l3: "ばっちり", scene: "場面{n}：{m}のうち{d}", locked: "まだ開いていない", none: "まだ何もない。最初のたたかいから。", hira: "ひらがな", kata: "カタカナ" },
    kr: { title: "내 기록", today: "오늘", done: "오늘 목표 달성!", streak: "{s}일 연속", day1: "1일째", review: "복습 {n}", lesson: "다음 수업", practice: "연습", kana: "가나", words: "단어", kanji: "한자", path: "여정", lines: "대사", close: "닫기", hear: "듣기", goal: "오늘의 목표 {n}/{m}", l0: "아직", l1: "연습 중", l2: "익힘", l3: "탄탄", scene: "장면 {n}: {m}줄 중 {d}줄", locked: "아직 잠김", none: "아직 없어요. 첫 싸움부터 시작해요.", hira: "히라가나", kata: "가타카나" }
  };

  // --- what the save says (no page needed: tools/language-hell-progress-check.mjs) -----------
  // Today's goal as the school counts it, read without writing into the save. The streak shows while
  // the goal was met today or yesterday.
  function goalOf(hero, today, yesterday, m) {
    const g = hero && hero.kana && hero.kana.dg;
    if (!g || typeof g !== "object") return { n: 0, m: m, s: 0, done: false };
    const done = g.l === today;
    return { n: done ? m : g.d === today ? Math.min(g.n | 0, m) : 0, m: m, s: done || g.l === yesterday ? g.s | 0 : 0, done: done };
  }
  // 0 not yet, 1 started, 2 learned, 3 strong: from a review card ({ b, k })...
  function cardLevel(s) {
    if (!s || typeof s !== "object") return 0;
    if (!s.k) return 1;
    return (s.b | 0) >= 4 ? 3 : 2;
  }
  // ...and from a practice word's count of right answers.
  function countLevel(n) { n |= 0; return n <= 0 ? 0 : n === 1 ? 1 : n < 4 ? 2 : 3; }

  let host = null;
  let els = null;
  let ring = null;
  let tab = "";
  let from = "";
  let opener = null;
  let picsAsked = false;
  let timer = 0;
  let party = 0;
  let seen = null; // { hero, done }: to notice the goal being reached
  const SELF = typeof document !== "undefined" && document.currentScript ? document.currentScript.src : "";

  function lang() { return host && host.lang ? host.lang() : "en"; }
  function t(key, vars) {
    let s = (TEXT[lang()] || TEXT.en)[key] || TEXT.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(String(vars[k])); });
    return s;
  }
  const KANA = function () { return window.LANGUAGE_HELL_KANA || null; };
  const WORDS = function () { return window.LANGUAGE_HELL_WORDS || null; };
  const PICS = function () { return window.LANGUAGE_HELL_WORD_PICS || null; };
  function ja() { return !!host && host.study() === "ja"; }
  function hero() { return host && host.hero ? host.hero() : null; }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function today() {
    const K = KANA();
    return K ? goalOf(hero(), K.dayKey(Date.now()), K.dayKey(Date.now(), 1), K.GOAL) : { n: 0, m: 10, s: 0, done: false };
  }
  function loadPics() {
    if (PICS() || picsAsked || !SELF) return;
    picsAsked = true;
    const s = document.createElement("script");
    s.src = SELF.replace("language-hell-progress.js", "language-hell-word-pics.js");
    s.onload = function () { if (isOpen()) render(); };
    s.onerror = function () { picsAsked = false; s.remove(); };
    document.head.appendChild(s);
  }

  const FLAME = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c.8 3 5 4.2 5 8.4A5 5 0 0 1 3 9.6C3 7.6 4 6.4 4.8 5c.3 1 1 1.600 1.6 1.700C6.200 4.600 6.800 2.600 8 1z" fill="#fb923c"/><path d="M8 8c.5 1.500 2 2 2 3.800a2 2 0 0 1-4 0c0-1.500 1.500-2 2-3.800z" fill="#fde68a"/></svg>';
  const SPARK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l1.800 5.200L15 8l-5.200 1.800L8 15l-1.800-5.200L1 8l5.200-1.800z" fill="currentColor"/></svg>';
  const SOUND = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.500q2 2.500 0 5M13 3.500q3.500 4.500 0 9" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>';
  const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.500 3.500L13 4.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // --- what to do next ------------------------------------------------------------------------
  function next() {
    if (ja()) {
      const K = KANA();
      if (!K) return null;
      const p = K.progress();
      if (p.due > 0) return { go: "kana-review", text: t("review", { n: p.due }) };
      if (p.frontier >= 0) return { go: "kana-lesson", text: t("lesson"), sub: K.ROWS[p.frontier].units[0] };
      return { go: "kana-lesson", text: t("practice") };
    }
    const W = WORDS();
    if (!W) return null;
    const due = W.dueList().length;
    if (due) return { go: "words", text: t("review", { n: due }) };
    const i = W.LESSONS.findIndex(function (l) { return !l.words.every(W.learned); });
    if (i < 0) return { go: "words", text: t("practice") };
    return { go: "words", text: t("lesson"), sub: W.LESSONS[i].name[lang()] || W.LESSONS[i].name.en };
  }

  // --- the things on the page -------------------------------------------------------------------
  // Each: { key, lv, face (text or svg), big, reading, meaning, sound() }.
  function kanaItems(script) {
    const K = KANA(), h = hero(), p = (h && h.kana && h.kana.p) || {};
    return K.ROWS.filter(function (r) { return r.script === script; }).map(function (r) {
      return r.units.map(function (u) {
        const romaji = K.romajiOf(u);
        return { key: u, lv: cardLevel(p[u]), text: u, big: u, reading: romaji, meaning: "", col: Math.max(0, "aiueo".indexOf(romaji.slice(-1))), sound: function () { host.playUrl(K.soundUrl(u)); } };
      });
    });
  }
  function jaWordItems() {
    const K = KANA(), h = hero(), w = (h && h.kana && h.kana.w) || {}, P = PICS();
    return K.WORDS.filter(function (x) { return (P && P.has(x[0])) || w[x[0]]; }).map(function (x) {
      const pic = P && P.get(x[0], "en", { quiet: true });
      const meaning = lang() === "jp" ? "" : lang() === "kr" ? x[2] : x[1];
      return { key: x[0], lv: countLevel(w[x[0]]), svg: pic ? pic.svg : "", text: x[0], big: x[0], reading: K.wordRomaji(x[0]), meaning: meaning, sound: function () { host.playUrl(K.wordSoundUrl(x[0])); } };
    });
  }
  function kanjiItems() {
    const K = KANA(), h = hero(), p = (h && h.kana && h.kana.p) || {};
    return K.kanjiList().map(function (e) {
      const meaning = lang() === "jp" ? "" : lang() === "kr" ? e[3] : e[2];
      return { key: e[0], lv: cardLevel(p[e[0]]), text: e[0], big: e[0], reading: e[4].join(" / "), meaning: meaning, sound: function () { host.playUrl(K.wordSoundUrl(e[0])); } };
    });
  }
  function enWordGroups() {
    const W = WORDS(), P = PICS(), h = hero();
    const p = (h && h.kana && h.kana.en && h.kana.en.sch && h.kana.en.sch.p) || {};
    const byName = {};
    if (P) P.all.concat(P.more).forEach(function (k) { byName[P.get(k, "en").name] = k; });
    return W.LESSONS.map(function (l) {
      return {
        name: l.name[lang()] || l.name.en,
        items: l.words.map(function (w) {
          const info = W.WORD[w];
          const pic = P && P.get(byName[info.pic], "en", { quiet: true });
          const s = p[w];
          const meaning = lang() === "jp" ? info.jp : lang() === "kr" ? info.kr : "";
          return { key: w, lv: s && (s.s || s.k) ? cardLevel(s) : 0, svg: pic ? pic.svg : "", text: w, big: w, reading: "", meaning: meaning, sound: function () { host.say(w); } };
        })
      };
    });
  }
  function lineItem(raw) {
    const x = host.line(raw);
    return { key: raw, lv: x.beaten ? 2 : 0, text: x.text, big: x.text, reading: x.reading, meaning: x.meaning, sound: function () { host.say(raw, x.talk); } };
  }

  // --- drawing the page -------------------------------------------------------------------------
  function tile(it, cls) {
    const b = el("button", "hell-prog-tile " + (cls || "") + " lv" + it.lv);
    b.type = "button";
    if (it.svg) {
      b.innerHTML = it.svg;
      b.classList.add("is-pic");
    } else b.textContent = it.text;
    if (it.text.length > 2) b.classList.add("is-wide");
    b.setAttribute("aria-label", it.text + ", " + t("l" + it.lv));
    b.addEventListener("click", function () { show(it, b); });
    return b;
  }
  function grid(items, cls) {
    const g = el("div", "hell-prog-grid " + (cls || ""));
    items.forEach(function (it) { g.appendChild(tile(it)); });
    return g;
  }
  function count(items) { return items.filter(function (it) { return it.lv >= 2; }).length + " / " + items.length; }
  function head(text, items) {
    const h = el("h3", "hell-prog-h", text);
    if (items) h.appendChild(el("span", "", count(items)));
    return h;
  }

  function tabs() { return ja() ? ["kana", "words", "kanji", "path"] : ["words", "lines"]; }
  function fill() {
    const box = els.body;
    box.textContent = "";
    if (tab === "kana") {
      ["hira", "kata"].forEach(function (script) {
        const rows = kanaItems(script);
        box.appendChild(head(t(script), [].concat.apply([], rows)));
        const chart = el("div", "hell-prog-chart");
        chart.lang = "ja";
        rows.forEach(function (row, i) {
          row.forEach(function (it) {
            const b = tile(it, "is-kana");
            b.style.gridColumn = String(it.col + 1);
            b.style.gridRow = String(i + 1);
            chart.appendChild(b);
          });
        });
        box.appendChild(chart);
      });
    } else if (tab === "words" && ja()) {
      const items = jaWordItems();
      box.appendChild(head(t("words"), items));
      const g = grid(items);
      g.lang = "ja";
      box.appendChild(g);
    } else if (tab === "words") {
      enWordGroups().forEach(function (group) {
        box.appendChild(head(group.name, group.items));
        const g = grid(group.items);
        g.lang = "en";
        box.appendChild(g);
      });
    } else if (tab === "kanji") {
      const items = kanjiItems();
      box.appendChild(head(t("kanji"), items));
      const g = grid(items, "is-kanji");
      g.lang = "ja";
      box.appendChild(g);
    } else if (tab === "path") {
      path(box);
    } else {
      const items = host.beaten().map(lineItem);
      box.appendChild(head(t("lines") + (items.length ? " " + items.length : "")));
      if (!items.length) box.appendChild(el("p", "hell-prog-none", t("none")));
      const list = el("div", "hell-prog-lines");
      items.forEach(function (it) { list.appendChild(tile(it, "is-line")); });
      box.appendChild(list);
    }
  }
  // The course's scenes as a winding path: cleared, here now, still shut.
  function path(box) {
    const scenes = host.scenes();
    const list = el("ol", "hell-prog-path");
    let here = null;
    scenes.forEach(function (s, i) {
      const li = el("li", "p" + [1, 2, 3, 2][i % 4] + ([1, 2].indexOf(i % 4) >= 0 ? " from-l" : " from-r"));
      const b = el("button", "hell-prog-node" + (s.cleared ? " is-done" : s.open ? " is-open" : " is-shut"));
      b.type = "button";
      b.style.setProperty("--f", Math.round(100 * s.done / Math.max(1, s.lines.length)) + "%");
      const inner = el("span", "");
      if (s.cleared) inner.innerHTML = CHECK;
      else inner.textContent = String(s.n);
      b.appendChild(inner);
      b.setAttribute("aria-label", t("scene", { n: s.n, d: s.done, m: s.lines.length }) + (s.open ? "" : ", " + t("locked")));
      b.disabled = !s.open;
      b.addEventListener("click", function () { showScene(s, b); });
      if (s.open && !s.cleared && !here) {
        here = li;
        b.classList.add("is-here");
      }
      li.appendChild(b);
      list.appendChild(li);
    });
    box.appendChild(list);
    if (here) setTimeout(function () { if (here.isConnected) els.body.scrollTop = Math.max(0, here.offsetTop - els.body.clientHeight / 2); }, 0);
  }

  // --- the card for one thing ---------------------------------------------------------------------
  function soundButton(it) {
    const b = el("button", "hell-prog-hear");
    b.type = "button";
    b.innerHTML = SOUND;
    b.setAttribute("aria-label", t("hear"));
    b.addEventListener("click", function () { play(it); });
    return b;
  }
  function play(it) {
    if (host.unlock) host.unlock();
    it.sound();
  }
  let back = null;
  function openCard(build, focusBack) {
    const card = els.card;
    card.textContent = "";
    back = focusBack;
    const x = el("button", "hell-prog-x is-card");
    x.type = "button";
    x.textContent = "✕";
    x.setAttribute("aria-label", t("close"));
    x.addEventListener("click", closeCard);
    build(card);
    card.appendChild(x);
    card.hidden = false;
    const first = card.querySelector(".hell-prog-hear") || x;
    first.focus({ preventScroll: true });
  }
  function closeCard() {
    els.card.hidden = true;
    if (back && back.isConnected) back.focus({ preventScroll: true });
  }
  function show(it, b) {
    openCard(function (card) {
      const big = el("div", "hell-prog-big" + (it.svg ? " is-pic" : String(it.big).length > 4 ? " is-long" : ""));
      if (it.svg) big.innerHTML = it.svg;
      else big.textContent = it.big;
      card.appendChild(big);
      const info = el("div", "hell-prog-info");
      if (it.svg) info.appendChild(el("p", "hell-prog-word", it.big));
      if (it.reading) info.appendChild(el("p", "hell-prog-read", it.reading));
      if (it.meaning) info.appendChild(el("p", "hell-prog-mean", it.meaning));
      info.appendChild(el("p", "hell-prog-lv lv" + it.lv, t("l" + it.lv)));
      card.appendChild(info);
      card.appendChild(soundButton(it));
    }, b);
    play(it);
  }
  function showScene(s, b) {
    openCard(function (card) {
      const list = el("ul", "hell-prog-scene");
      list.lang = "ja";
      s.lines.forEach(function (raw) {
        const it = lineItem(raw);
        const li = el("li", "lv" + it.lv);
        const row = el("button", "");
        row.type = "button";
        row.appendChild(el("span", "", it.text));
        const sub = [it.reading, it.meaning].filter(Boolean).join(" · ");
        if (sub) row.appendChild(el("small", "", sub));
        row.addEventListener("click", function () { play(it); });
        li.appendChild(row);
        list.appendChild(li);
      });
      card.appendChild(list);
    }, b);
  }

  function renderHead() {
    const g = today();
    els.title.textContent = t("title");
    els.x.setAttribute("aria-label", t("close"));
    els.dial.style.setProperty("--f", (100 * g.n / g.m).toFixed(1) + "%");
    els.dial.classList.toggle("is-done", g.done);
    els.dial.setAttribute("aria-label", t("goal", { n: g.n, m: g.m }));
    els.dialText.innerHTML = g.done ? CHECK : "";
    if (!g.done) els.dialText.textContent = g.n + "/" + g.m;
    els.todayText.textContent = g.done ? t("done") : t("today");
    els.streak.hidden = g.s < 1;
    els.streak.innerHTML = g.s < 1 ? "" : FLAME;
    if (g.s >= 1) els.streak.appendChild(document.createTextNode(g.s === 1 ? t("day1") : t("streak", { s: g.s })));
    const n = next();
    els.go.hidden = !n;
    if (n) {
      els.go.textContent = n.text;
      if (n.sub) els.go.appendChild(el("span", "", n.sub));
      els.go.dataset.go = n.go;
    }
  }
  function render() {
    if (!els || !isOpen()) return;
    const list = tabs();
    if (list.indexOf(tab) < 0) tab = list[0];
    renderHead();
    els.tabs.textContent = "";
    list.forEach(function (k) {
      const b = el("button", "hell-prog-tab" + (k === tab ? " is-on" : ""), t(k));
      b.type = "button";
      b.setAttribute("aria-pressed", k === tab ? "true" : "false");
      b.addEventListener("click", function () {
        tab = k;
        els.card.hidden = true;
        els.body.scrollTop = 0;
        render();
        const on = els.tabs.querySelector(".is-on");
        if (on) on.focus({ preventScroll: true });
      });
      els.tabs.appendChild(b);
    });
    const top = els.body.scrollTop;
    fill();
    els.body.scrollTop = top;
  }

  // --- open and close ------------------------------------------------------------------------------
  function build() {
    const root = el("div", "hell-overlay hell-prog-overlay");
    root.id = "overlay-progress";
    root.hidden = true;
    root.innerHTML =
      '<div class="hell-card hell-prog" role="dialog" aria-modal="true" aria-labelledby="progress-title">' +
        '<div class="hell-prog-head"><h2 id="progress-title"></h2><button type="button" class="hell-prog-x">✕</button></div>' +
        '<div class="hell-prog-today"><div class="hell-prog-dial" role="img"><span></span></div>' +
          '<div class="hell-prog-say"><p class="hell-prog-when"></p><p class="hell-prog-streak"></p></div>' +
          '<button type="button" class="quiz-btn primary hell-prog-go"></button></div>' +
        '<div class="hell-prog-tabs" role="group"></div>' +
        '<div class="hell-prog-body"></div>' +
        '<div class="hell-prog-card" hidden></div>' +
      "</div>";
    host.stage.appendChild(root);
    const q = function (s) { return root.querySelector(s); };
    els = {
      root: root, title: q("#progress-title"), x: q(".hell-prog-head .hell-prog-x"), dial: q(".hell-prog-dial"), dialText: q(".hell-prog-dial span"),
      todayText: q(".hell-prog-when"), streak: q(".hell-prog-streak"), go: q(".hell-prog-go"), tabs: q(".hell-prog-tabs"), body: q(".hell-prog-body"), card: q(".hell-prog-card")
    };
    els.x.addEventListener("click", close);
    els.go.addEventListener("click", function () {
      const where = els.go.dataset.go;
      hide();
      host.go(where);
    });
    const onKey = function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        if (els.card.hidden) close();
        else closeCard();
      } else if (e.key === "Tab") {
        const scope = els.card.hidden ? root : els.card;
        const all = Array.prototype.filter.call(scope.querySelectorAll("button"), function (b) { return !b.disabled && b.offsetParent; });
        if (!all.length) return;
        const i = all.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); all[all.length - 1].focus(); }
        else if (!e.shiftKey && (i === all.length - 1 || i < 0)) { e.preventDefault(); all[0].focus(); }
      }
      e.stopPropagation();
    };
    root.addEventListener("keydown", onKey);
    // A click on plain text leaves the focus on the page's body: Escape and Tab work from there too.
    // (Not when another tab took the save over: its card is up then, and this page is inert.)
    document.addEventListener("keydown", function (e) {
      if (isOpen() && !root.inert && !root.contains(e.target) && (e.key === "Escape" || e.key === "Tab")) onKey(e);
    });
  }
  function isOpen() { return !!els && !els.root.hidden; }
  // Learn Japanese: the ring and the pause card open the memory garden (language-hell-garden.js, a late
  // part), and its small ring opens this page. Without it (no connection) this page opens as before.
  function visit() {
    const late = window.LANGUAGE_HELL_LATE;
    if (!ja() || !late) return open();
    let gone = false;
    const end = function (then) {
      clearTimeout(plain);
      if (ring) ring.classList.remove("is-loading");
      if (!gone) then();
      gone = true;
    };
    const plain = setTimeout(function () { end(open); }, 5000);
    if (ring) ring.classList.add("is-loading");
    late.load("garden", true).then(function () { end(function () { garden(""); }); }, function () { end(open); });
  }
  function garden(was) {
    const G = window.LANGUAGE_HELL_GARDEN;
    G.open({ host: host, from: was, numbers: function () {
      const w = G.from();
      G.hide();
      open(w);
    } });
  }
  let toGarden = false;
  function open(was) {
    if (!host || !hero() || isOpen()) return;
    opener = document.activeElement;
    toGarden = typeof was === "string" && !!was;
    from = toGarden ? was : host.enter();
    if (!from) return;
    if (!els) build();
    loadPics();
    els.root.hidden = false;
    els.card.hidden = true;
    els.body.scrollTop = 0;
    render();
    (els.go.hidden ? els.x : els.go).focus({ preventScroll: true });
  }
  function hide() {
    if (els) els.root.hidden = true;
    if (ring) ring.hidden = true;
  }
  function close() {
    if (!isOpen()) return;
    hide();
    if (toGarden) return garden(from);
    host.leave(from);
    if (from === "play" && opener && opener.isConnected && opener === ring) tick();
  }

  // --- the ring in town and the pause card's button ---------------------------------------------
  function tick() {
    const h = hero();
    if (!h || !ring) return;
    const g = today();
    if (seen && seen.hero === h && g.done && !seen.done) party = Date.now() + 5000;
    seen = { hero: h, done: g.done };
    const on = !!host.ring();
    ring.hidden = !on;
    if (!on) return;
    ring.style.setProperty("--f", (100 * g.n / g.m).toFixed(1) + "%");
    ring.classList.toggle("is-done", g.done);
    const cheer = g.done && Date.now() < party;
    if (cheer && !ring.classList.contains("is-party")) ring.lastChild.textContent = t("done");
    else if (!cheer) ring.lastChild.textContent = "";
    ring.classList.toggle("is-party", cheer);
    const label = t("title") + ". " + (g.done ? t("done") : t("goal", { n: g.n, m: g.m }));
    if (ring.getAttribute("aria-label") !== label) {
      ring.setAttribute("aria-label", label);
      ring.title = label;
      ring.firstChild.innerHTML = g.done ? CHECK : SPARK;
    }
  }
  function init(h) {
    host = h;
    const view = host.stage.querySelector("#hell-hud .hell-view");
    const menu = host.stage.querySelector("#hell-pause-btn");
    if (view) {
      ring = el("button", "hell-prog-ring");
      ring.type = "button";
      ring.id = "hell-prog-ring";
      ring.hidden = true;
      ring.appendChild(el("span", "hell-prog-ring-in"));
      const say = el("span", "hell-prog-ring-say");
      say.setAttribute("role", "status");
      ring.appendChild(say);
      ring.addEventListener("click", function () {
        ring.blur();
        visit();
      });
      view.insertBefore(ring, menu && menu.parentNode === view ? menu : null);
    }
    // In the pause card's title row: a row of its own would make the card scroll in a low window.
    const title = host.stage.querySelector("#overlay-pause .hell-pause-head");
    if (title) {
      const b = el("button", "hell-prog-open");
      b.type = "button";
      b.id = "btn-progress";
      b.innerHTML = SPARK;
      b.appendChild(el("span", "", ""));
      b.addEventListener("click", visit);
      title.insertBefore(b, title.querySelector(".hell-ui-lang"));
    }
    clearInterval(timer);
    timer = setInterval(function () {
      const b = document.getElementById("btn-progress");
      if (b && b.lastChild.textContent !== t("title")) {
        b.lastChild.textContent = t("title");
        b.title = t("title"); // a phone shows the star alone
        b.setAttribute("aria-label", t("title"));
      }
      tick();
    }, 500);
  }

  window.LANGUAGE_HELL_PROGRESS = {
    init: init,
    open: open,
    close: close,
    isOpen: isOpen,
    goalOf: goalOf,
    cardLevel: cardLevel,
    countLevel: countLevel
  };
}());
