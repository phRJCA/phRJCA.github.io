// Language Hell word school (Learn English): the scribe's school in the English town.
// A picture asks, the player types the English word, and its letters light up one by one. A new word
// shows its letters first (type along); after that the letters are blank. Small themed lessons, spaced
// review, and "I know these" to skip a lesson word by word. Pictures: language-hell-word-pics.js,
// looked up by their English name and loaded when the school first opens.
// Progress lives in hero.kana.en.sch = { l: lesson, p: { word: { b: box, d: due ms, k: learned, s: seen } } }.
// The data and logic run without a page (tools/language-hell-words-check.mjs); init() wires the overlay.
(function () {
  const SELF = typeof document !== "undefined" && document.currentScript ? document.currentScript.src || "" : "";
  const NPC = "scribe";
  const MIN = 60 * 1000;
  // Wait after each box, the kana school's steps: learned at box 2.
  const INTERVAL = [0, 0, 10 * MIN, 60 * MIN, 24 * 60 * MIN, 4 * 24 * 60 * MIN];
  const LEARNED_BOX = 2;
  const AT_ONCE = 3;   // new words in play at the same time
  const PAUSE = 700;   // the finished word stays this long

  // [id, [name en, jp, kr], words]: word = [English, Japanese, Korean, picture's name if another].
  const LESSONS = [
    ["home", ["At home", "うち", "집"], [
      ["cat", "ねこ", "고양이"], ["dog", "犬", "개"], ["fish", "魚", "물고기"],
      ["bed", "ベッド", "침대"], ["door", "ドア", "문"], ["house", "家", "집"]]],
    ["bag", ["In my bag", "かばんの中", "가방 속"], [
      ["bag", "かばん", "가방"], ["pen", "ペン", "펜"], ["hat", "ぼうし", "모자"],
      ["key", "かぎ", "열쇠"], ["watch", "腕時計", "손목시계"], ["umbrella", "かさ", "우산"]]],
    ["food", ["Breakfast", "朝ごはん", "아침 식사"], [
      ["jam", "ジャム", "잼"], ["milk", "牛乳", "우유"], ["bread", "パン", "빵"],
      ["butter", "バター", "버터"], ["tomato", "トマト", "토마토"], ["coffee", "コーヒー", "커피"]]],
    ["outside", ["Outside", "外", "바깥"], [
      ["sea", "海", "바다"], ["star", "星", "별"], ["rain", "雨", "비"],
      ["snow", "雪", "눈"], ["night", "夜", "밤"], ["mountain", "山", "산"]]],
    ["sweets", ["Sweets", "おやつ", "간식"], [
      ["tea", "お茶", "차", "green tea"], ["cake", "ケーキ", "케이크"], ["melon", "メロン", "멜론"],
      ["juice", "ジュース", "주스"], ["ice cream", "アイスクリーム", "아이스크림"], ["chocolate", "チョコレート", "초콜릿"]]],
    ["going", ["On the way", "お出かけ", "외출"], [
      ["car", "車", "자동차"], ["bus", "バス", "버스"], ["ship", "船", "배"],
      ["ticket", "切符", "표"], ["station", "駅", "역"], ["subway", "地下鉄", "지하철"]]],
    ["people", ["People", "人", "사람들"], [
      ["mother", "お母さん", "어머니"], ["person", "人", "사람"], ["family", "家族", "가족"],
      ["doctor", "医者", "의사"], ["teacher", "先生", "선생님"], ["student", "学生", "학생"]]],
    ["room", ["My room", "部屋", "내 방"], [
      ["room", "部屋", "방"], ["desk", "机", "책상"], ["sofa", "ソファー", "소파"],
      ["radio", "ラジオ", "라디오"], ["shirt", "シャツ", "셔츠"], ["computer", "パソコン", "컴퓨터"]]],
    ["kitchen", ["Kitchen", "台所", "부엌"], [
      ["pot", "なべ", "냄비"], ["fork", "フォーク", "포크"], ["knife", "ナイフ", "칼"],
      ["steak", "ステーキ", "스테이크"], ["shrimp", "えび", "새우"], ["sushi", "すし", "초밥"]]],
    ["fun", ["Free time", "遊び", "여가"], [
      ["piano", "ピアノ", "피아노"], ["tennis", "テニス", "테니스"], ["comics", "漫画", "만화"],
      ["camera", "カメラ", "카메라"], ["camping", "キャンプ", "캠핑"], ["trip", "旅行", "여행"]]],
    ["study", ["Study", "勉強", "공부"], [
      ["test", "テスト", "시험"], ["pencil", "鉛筆", "연필"], ["stamp", "切手", "우표"],
      ["telephone", "電話", "전화"], ["newspaper", "新聞", "신문"], ["university", "大学", "대학교"]]],
    ["town", ["In town", "町", "시내"], [
      ["exit", "出口", "출구"], ["hotel", "ホテル", "호텔"], ["toilet", "トイレ", "화장실"],
      ["company", "会社", "회사"], ["hospital", "病院", "병원"], ["elevator", "エレベーター", "엘리베이터"]]]
  ].map(function (l) {
    return { id: l[0], name: { en: l[1][0], jp: l[1][1], kr: l[1][2] }, words: l[2].map(function (w) { return w[0]; }), rows: l[2] };
  });
  const WORD = {};
  LESSONS.forEach(function (l, i) {
    l.rows.forEach(function (w) { WORD[w[0]] = { en: w[0], jp: w[1], kr: w[2], pic: w[3] || w[0], lesson: i }; });
  });
  const ALL = Object.keys(WORD);

  let host = null;
  let els = null;
  let q = null;        // the word on screen: { w, mode: "new" | "ask", at: letters in, slips, shown, right }
  let lesson = 0;
  let test = null;     // "I know these": { left: [words], missed: n }
  let review = false;
  let asked = 0;
  let fresh = 0;       // words learned since the school was opened
  let last = "";
  let timer = 0;

  function now() { return Date.now(); }
  function t(key, vars) { return host && host.t ? host.t(key, vars) : key; }
  function lang() { return host && host.lang ? host.lang() : "en"; }
  function letters(w) { return String(w).toLowerCase().replace(/[^a-z]/g, ""); }

  // --- Progress ----------------------------------------------------------------
  function store() {
    const h = host && host.hero ? host.hero() : null;
    if (!h) return null;
    // The games hall's save box (language-hell-party.js store()).
    if (!h.kana || typeof h.kana !== "object" || !h.kana.p || typeof h.kana.p !== "object") h.kana = { v: 1, u: 0, p: {} };
    if (!h.kana.en || typeof h.kana.en !== "object") h.kana.en = {};
    const e = h.kana.en;
    if (!e.sch || typeof e.sch !== "object") e.sch = { l: 0, p: {} };
    if (!e.sch.p || typeof e.sch.p !== "object") e.sch.p = {};
    return e.sch;
  }
  // Reads without making anything: the town asks every frame.
  function peek(w) {
    const h = host && host.hero ? host.hero() : null;
    const s = h && h.kana && h.kana.en && h.kana.en.sch;
    const v = s && s.p && s.p[w];
    return v && typeof v === "object" ? v : null;
  }
  function st(w) {
    const d = store();
    if (!d) return { b: 0, d: 0, k: 0, s: 0 };
    if (!d.p[w] || typeof d.p[w] !== "object") d.p[w] = { b: 0, d: 0, k: 0, s: 0 };
    return d.p[w];
  }
  function learned(w) { const s = peek(w); return !!(s && s.k); }
  function dueList() {
    const n = now();
    return ALL.filter(function (w) { const s = peek(w); return !!(s && s.k && s.d <= n); });
  }
  function progress() { return { learned: ALL.filter(learned).length, total: ALL.length, due: dueList().length }; }
  function lessonDone(i) { return LESSONS[i].words.every(learned); }
  function firstOpen() {
    for (let i = 0; i < LESSONS.length; i += 1) if (!lessonDone(i)) return i;
    return -1;
  }

  // An answer. how: "right", "help" (right after one hint: the box stays) or "miss" (was shown).
  function grade(w, how) {
    const s = st(w);
    const was = s.k;
    s.s = 1;
    if (how === "right") s.b = Math.min(INTERVAL.length - 1, (s.b | 0) + 1);
    else if (how === "miss") s.b = s.k ? 1 : 0;
    if (s.b >= LEARNED_BOX) s.k = 1;
    s.d = now() + (s.k ? Math.max(10 * MIN, INTERVAL[s.b]) : 0);
    if (s.k && !was) fresh += 1;
  }
  // Known already, shown in the test: learned, back for review over the next days.
  function pass(w) {
    const s = st(w);
    if (!s.k) fresh += 1;
    s.s = 1;
    s.k = 1;
    s.b = Math.max(s.b | 0, 4);
    s.d = now() + INTERVAL[4] + Math.floor(Math.random() * 3 * INTERVAL[4]);
  }

  // The next word: { w, mode } or null when the lesson (or the review) is done.
  function choose(o) {
    const words = LESSONS[o.lesson].words;
    const other = function (w) { return w !== o.last; };
    const due = dueList().filter(other);
    if (o.test) return o.test.left.length ? { w: o.test.left[0], mode: "ask" } : null;
    if (o.review) {
      const left = dueList();
      const list = due.length ? due : left;
      return list.length ? { w: list[0], mode: "ask" } : null;
    }
    const open = words.filter(function (w) { return !learned(w); });
    if (!open.length) return null;
    if (due.length && o.asked % 4 === 3) return { w: due[0], mode: "ask" };
    const seen = open.filter(function (w) { const s = peek(w); return s && s.s; });
    const unseen = open.filter(function (w) { return seen.indexOf(w) < 0; });
    const ready = seen.filter(other);
    if (unseen.length && (seen.length < 2 || (seen.length < AT_ONCE && o.asked % 2 === 0) || !ready.length)) return { w: unseen[0], mode: "new" };
    if (ready.length) {
      // The one asked longest ago.
      ready.sort(function (a, b) { return (o.when[a] || 0) - (o.when[b] || 0); });
      return { w: ready[0], mode: "ask" };
    }
    // Only the last word is left: a learned one in between, so it is not simply copied.
    const rest = words.filter(function (w) { return learned(w) && other(w); });
    return { w: rest.length ? rest[Math.floor(Math.random() * rest.length)] : open[0], mode: "ask" };
  }
  const when = {};

  // --- Typing --------------------------------------------------------------------
  // Only what is new in the field counts, letter by letter, so a phone keyboard may keep composing its
  // word (Gboard, Samsung): nothing is rewritten under it. Letters that do not fit are left out, so
  // there is nothing to delete either. prev, next: the field before and now. Returns the new letters.
  function added(prev, next) {
    prev = String(prev).toLowerCase();
    next = String(next).toLowerCase();
    let p = 0;
    while (p < prev.length && p < next.length && prev.charAt(p) === next.charAt(p)) p += 1;
    let z = 0;
    while (z < next.length - p && z < prev.length - p && next.charAt(next.length - 1 - z) === prev.charAt(prev.length - 1 - z)) z += 1;
    // Something typed before was changed: a deletion, a correction or a suggestion, not a key.
    if (p + z < prev.length || z > 0) return "";
    return next.slice(p);
  }
  // Emptying the field does not empty every phone keyboard: some put their old word back with the next
  // key ("cat" cleared, then d gives "catd"). old: the text cleared last. Returns the field without it.
  function fresher(old, next) {
    const a = String(old).toLowerCase();
    const b = String(next).toLowerCase();
    if (!a) return next;
    if (b.indexOf(a) === 0) return next.slice(a.length);
    // Part of it back (a Backspace in the old word). One letter alone is a key like any other.
    return b.length > 1 && a.indexOf(b) === 0 ? "" : next;
  }
  // One letter against the word: "in", "done" or "no".
  function key(cur, ch) {
    const want = letters(cur.w);
    if (want.charAt(cur.at) !== ch) return "no";
    cur.at += 1;
    return cur.at >= want.length ? "done" : "in";
  }

  // --- Page ------------------------------------------------------------------------
  let seenText = "";     // the field as last read
  let cleared = "";      // what the field held when it was last emptied
  let composing = false;
  let picsAsked = false;
  let byName = null;

  function empty() {
    if (els.in.value) cleared = els.in.value;
    seenText = els.in.value = "";
  }
  function touch() { return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pics() { return window.LANGUAGE_HELL_WORD_PICS || null; }
  function loadPics() {
    if (pics() || picsAsked || !SELF) return;
    picsAsked = true;
    const s = document.createElement("script");
    s.src = SELF.replace("language-hell-words.js", "language-hell-word-pics.js");
    s.onload = function () { if (isOpen()) render(); };
    s.onerror = function () { picsAsked = false; s.remove(); };
    document.head.appendChild(s);
  }
  function drawing(w) {
    const P = pics();
    if (!P) return "";
    if (!byName) {
      byName = {};
      P.all.forEach(function (k) { byName[P.get(k, "en").name] = k; });
    }
    const pic = P.get(byName[WORD[w].pic], "en", { quiet: true });
    return pic ? pic.svg : "";
  }
  function meaning(w) { return lang() === "jp" ? WORD[w].jp : lang() === "kr" ? WORD[w].kr : ""; }

  function build() {
    const root = el("div", "hell-overlay hell-words-overlay");
    root.id = "overlay-words";
    root.hidden = true;
    root.innerHTML =
      '<div class="hell-card hell-sheet hell-words" role="dialog" aria-modal="true" aria-labelledby="words-title">' +
        '<div class="hell-words-head"><h2 id="words-title"></h2><p class="hell-words-count"></p>' +
          '<button type="button" class="hell-words-x"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>' +
        '<div class="hell-words-row"><div class="hell-words-lessons" role="group"></div>' +
          '<button type="button" class="hell-words-go is-back" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '<button type="button" class="hell-words-go is-on" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
        '<div class="hell-words-main">' +
          '<div class="hell-words-pic"></div>' +
          '<p class="hell-words-mean"></p>' +
          '<div class="hell-words-answer"><div class="hell-words-letters" aria-hidden="true"></div>' +
            '<input class="hell-words-in" type="text" lang="en" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"></div>' +
          '<p class="hell-words-say" role="status"></p>' +
        '</div>' +
        '<div class="hell-words-set" aria-hidden="true"></div>' +
        '<div class="quiz-actions hell-words-acts"><button type="button" class="quiz-btn hell-words-show"></button>' +
          '<button type="button" class="quiz-btn hell-words-test"></button><button type="button" class="quiz-btn primary hell-words-next" hidden></button></div>' +
      '</div>';
    return root;
  }
  function find(c) { return els.root.querySelector(".hell-words-" + c); }

  function init(h) {
    host = h;
    els.root = document.getElementById("overlay-words");
    ["count", "row", "lessons", "main", "pic", "mean", "letters", "in", "say", "set", "show", "test", "next", "x", "acts"].forEach(function (k) { els[k] = find(k); });
    els.title = document.getElementById("words-title");
    els.in.addEventListener("input", onInput);
    els.in.addEventListener("compositionstart", function () { composing = true; });
    els.in.addEventListener("compositionend", function () { composing = false; onInput(null); });
    els.in.addEventListener("focus", renderSay);
    els.in.addEventListener("blur", renderSay);
    els.main.addEventListener("click", focus);
    els.x.addEventListener("click", close);
    els.lessons.addEventListener("scroll", rowEnds, { passive: true });
    els.row.querySelectorAll(".hell-words-go").forEach(function (b, i) {
      b.addEventListener("click", function () {
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        els.lessons.scrollBy({ left: (i ? 0.75 : -0.75) * els.lessons.clientWidth, behavior: still ? "auto" : "smooth" });
        focus();
      });
    });
    els.show.addEventListener("click", function () { reveal(); focus(); });
    els.test.addEventListener("click", function () { startTest(); focus(); });
    els.next.addEventListener("click", function () { goOn(); focus(); });
    // Wherever the focus is while the school is open: Escape leaves, a letter goes to the word.
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        // The game's own Escape (its pause screen) must not see it after we close.
        e.stopPropagation();
        close();
      } else if (q && e.target !== els.in && /^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) focus();
    }, true);
    window.addEventListener("rjca:langchange", function () { if (isOpen()) render(); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fit);
      window.visualViewport.addEventListener("scroll", fit);
    }
    window.addEventListener("resize", fit);
  }

  // A phone: the school fills what the keyboard leaves of the window (language-hell-words.css is-phone).
  function fit() {
    if (!isOpen()) return;
    const v = window.visualViewport;
    const h = v ? v.height : window.innerHeight;
    const phone = window.innerWidth <= 640 || window.innerHeight <= 500;
    els.root.classList.toggle("is-phone", phone);
    els.root.classList.toggle("is-short", phone && h < 470);
    els.root.style.setProperty("--words-h", Math.round(h) + "px");
    els.root.style.setProperty("--words-top", Math.round(v ? v.offsetTop : 0) + "px");
    document.documentElement.classList.toggle("hell-words-page", phone);
    rowEnds();
  }

  // The lesson row fades, with an arrow, on the side where more lessons follow.
  function rowEnds() {
    const r = els.lessons;
    els.row.classList.toggle("has-back", r.scrollLeft > 4);
    els.row.classList.toggle("has-more", r.scrollLeft + r.clientWidth < r.scrollWidth - 4);
  }

  function isOpen() { return !!(els && els.root && !els.root.hidden); }
  // The field, or on the "done" card (no field there) its button, so Enter goes on.
  function focus() {
    try { (q ? els.in : els.next).focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }

  // known: from the guide's "I know easy words": straight to "I know these" for the first lesson.
  function open(known) {
    if (!els) return;
    loadPics();
    const d = store();
    fresh = 0;
    asked = 0;
    last = "";
    test = null;
    const f = firstOpen();
    lesson = d && d.l >= 0 && d.l < LESSONS.length && !lessonDone(d.l) ? d.l : Math.max(0, f);
    // Words waiting for review come first; with every lesson done there is only review.
    review = dueList().length > 0;
    empty();
    fit();
    if (known === true && f >= 0) {
      lesson = f;
      startTest();
    } else next();
    // The click on the map that opened the school still moves the focus: take it once that is done.
    setTimeout(function () { if (isOpen()) focus(); }, 0);
  }
  function close() {
    if (!isOpen()) return;
    clearTimeout(timer);
    q = null;
    els.root.hidden = true;
    document.documentElement.classList.remove("hell-words-page");
    if (host && host.onClose) host.onClose(fresh ? t("wsRecap", { n: fresh }) : "");
  }

  function next() {
    clearTimeout(timer);
    const c = choose({ lesson: lesson, review: review, test: test, asked: asked, last: last, when: when });
    q = c ? { w: c.w, mode: c.mode, at: 0, slips: 0, shown: c.mode === "new", right: false } : null;
    if (!composing) empty();
    render();
    // The field is gone on the "done" card and back after it: the focus follows (a phone's keyboard closes).
    if (!q || document.activeElement === document.body || document.activeElement === els.next) focus();
  }
  function pickLesson(i) {
    lesson = i;
    review = false;
    test = null;
    last = "";
    const d = store();
    if (d) {
      d.l = i;
      if (host.save) host.save();
    }
    next();
  }
  // From the "done" card: the next unfinished lesson, or back round for practice.
  function goOn() {
    if (q) return;
    if (review) {
      review = false;
      if (firstOpen() < 0) { close(); return; }
      pickLesson(lessonDone(lesson) ? firstOpen() : lesson);
      return;
    }
    if (test && test.missed) { pickLesson(lesson); return; }
    const f = firstOpen();
    if (f < 0) { close(); return; }
    pickLesson(f);
  }
  function startTest() {
    review = false;
    test = { left: LESSONS[lesson].words.filter(function (w) { return !learned(w); }), missed: 0 };
    next();
  }

  function onInput(e) {
    if (e) composing = !!e.isComposing;
    const was = seenText;
    const v = els.in.value;
    seenText = v;
    const add = added(was, was ? v : fresher(cleared, v));
    if (v) cleared = "";
    if (/[^\x00-\x7f]/.test(add)) {
      // Kana or Hangul: another keyboard is on.
      say("pgTipIme");
      if (!composing) empty();
      return;
    }
    const keys = letters(add);
    if (!keys || !q || q.right) return;
    // Several letters at once behind typed ones is a phone keyboard's suggestion, not typing.
    if (touch() && keys.length > 1 && q.at > 0) return;
    for (let i = 0; i < keys.length && q && !q.right; i += 1) take(keys.charAt(i));
    // Nobody is composing and the field gets long: start it over.
    if (!composing && els.in.value.length > 60) empty();
  }
  function take(ch) {
    const r = key(q, ch);
    if (r === "no") {
      if (host.sfx) host.sfx("miss");
      shake();
      // The wrong letter stays in the tile's corner until the right one is typed.
      q.wrong = ch;
      if (q.shown) { renderLetters(); return; }
      q.slips += 1;
      // One slip: the letter that comes next is shown. Another: the whole word.
      if (q.slips > 1) reveal();
      else renderLetters();
      return;
    }
    if (host.sfx) host.sfx("type");
    q.wrong = "";
    renderLetters();
    if (r === "done") finish();
  }
  function reveal() {
    if (!q || q.right || q.shown) return;
    q.shown = true;
    q.missed = true;
    render();
  }
  function finish() {
    const w = q.w;
    q.right = true;
    if (test) {
      if (q.missed) {
        test.missed += 1;
        st(w).s = 1;
      } else pass(w);
      test.left = test.left.filter(function (x) { return x !== w; });
    } else if (q.mode === "new") st(w).s = 1;
    else grade(w, q.missed ? "miss" : q.slips ? "help" : "right");
    if (!q.missed && window.LANGUAGE_HELL_KANA && window.LANGUAGE_HELL_KANA.goalTick) window.LANGUAGE_HELL_KANA.goalTick(); // the daily goal
    asked += 1;
    when[w] = asked;
    last = w;
    if (host.save) host.save();
    render();
    timer = setTimeout(function () { if (isOpen()) next(); }, PAUSE);
  }
  function shake() {
    els.letters.classList.remove("is-shake");
    void els.letters.offsetWidth;
    els.letters.classList.add("is-shake");
  }

  let sayKey = "";
  function say(k) { sayKey = k; renderSay(); }
  function renderSay() {
    if (!els || !els.say || !isOpen()) return;
    const away = q && !q.right && document.activeElement !== els.in;
    els.say.textContent = sayKey ? t(sayKey) : away && touch() ? t("wsTap") : q && q.mode === "new" && !q.right && asked === 0 ? t("wsFirst") : "";
  }

  function renderLetters() {
    els.letters.textContent = "";
    if (!q) return;
    let i = 0;
    q.w.split(" ").forEach(function (part) {
      const box = el("span", "hell-words-part");
      part.split("").forEach(function (c) {
        const lit = i < q.at;
        const hint = !lit && (q.shown || (q.slips && i === q.at));
        const s = el("span", "hell-words-l" + (lit ? " is-lit" : hint ? " is-ghost" : "") + (i === q.at && !q.right ? " is-next" : ""), lit || hint ? c : "");
        if (q.wrong && i === q.at) {
          s.classList.add("is-wrong");
          s.appendChild(el("span", "hell-words-bad", q.wrong));
        }
        box.appendChild(s);
        i += 1;
      });
      els.letters.appendChild(box);
    });
    els.letters.classList.toggle("is-long", i > 8);
    els.letters.classList.toggle("is-right", q.right);
    els.in.setAttribute("aria-label", t("wsInput", { n: i }) + (q.shown ? ": " + q.w : ""));
  }

  function render() {
    if (!isOpen() && !q) return;
    sayKey = "";
    const p = progress();
    els.title.textContent = t("schoolSign");
    els.count.textContent = p.learned + " / " + p.total;
    els.x.setAttribute("aria-label", t("pgClose"));
    renderLessons();
    els.root.classList.toggle("is-end", !q);
    els.pic.classList.toggle("is-right", !!(q && q.right));
    els.in.disabled = false;
    els.show.hidden = !q || q.shown || q.right;
    els.show.textContent = t("wsShow");
    const knows = q && !test && !review && !lessonDone(lesson);
    els.test.hidden = !knows;
    els.test.textContent = t("wsTest");
    els.next.hidden = !!q;
    if (q) {
      els.pic.innerHTML = drawing(q.w);
      els.mean.textContent = meaning(q.w);
    } else {
      els.pic.innerHTML = '<div class="hell-words-all">' + LESSONS[lesson].words.map(function (w) {
        return '<span class="' + (learned(w) ? "is-known" : "") + '">' + drawing(w) + "</span>";
      }).join("") + "</div>";
      if (review) els.pic.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8l12 27 29 3-22 20 6 29-25-15-25 15 6-29L9 38l29-3z" fill="#f7cf4f" stroke="#e8a923" stroke-width="3" stroke-linejoin="round"/></svg>';
      els.mean.textContent = review ? t("wsReviewed") : test && test.missed ? t("wsTested", { n: test.missed }) : t("wsDone", { name: LESSONS[lesson].name[lang()] || LESSONS[lesson].name.en });
      els.next.textContent = firstOpen() < 0 ? t("pgClose") : t("wsNext");
    }
    renderLetters();
    renderSet();
    renderSay();
  }

  function renderLessons() {
    const box = els.lessons;
    if (box.children.length !== LESSONS.length) {
      box.textContent = "";
      LESSONS.forEach(function (l, i) {
        const b = el("button", "hell-words-lesson");
        b.type = "button";
        b.appendChild(el("span", "hell-words-ico"));
        b.appendChild(el("span", "hell-words-name"));
        b.addEventListener("click", function () { pickLesson(i); focus(); });
        box.appendChild(b);
      });
    }
    LESSONS.forEach(function (l, i) {
      const b = box.children[i];
      const on = !review && i === lesson;
      const ico = b.firstChild;
      if (!ico.firstChild) ico.innerHTML = drawing(l.words[0]);
      b.lastChild.textContent = l.name[lang()] || l.name.en;
      b.classList.toggle("is-on", on);
      b.classList.toggle("is-done", lessonDone(i));
      b.style.setProperty("--done", Math.round(100 * l.words.filter(learned).length / l.words.length) + "%");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on && box.getAttribute("data-on") !== String(i)) {
        box.setAttribute("data-on", i);
        box.scrollLeft = Math.max(0, b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2);
      }
    });
    rowEnds();
  }
  // The lesson's six pictures: lit when learned.
  function renderSet() {
    els.set.textContent = "";
    if (!q || review) return;
    LESSONS[lesson].words.forEach(function (w) {
      const s = el("span", (learned(w) ? "is-known" : "") + (w === q.w ? " is-cur" : ""));
      s.innerHTML = drawing(w);
      els.set.appendChild(s);
    });
  }

  // --- Town ------------------------------------------------------------------------
  let badgeAt = 0;
  let badgeText = "";
  function badge() {
    const n = now();
    if (n - badgeAt < 1000) return badgeText;
    badgeAt = n;
    const p = progress();
    badgeText = p.due ? " · " + t("kanaBadgeDue", { n: p.due }) : " · " + p.learned + "/" + p.total;
    return badgeText;
  }
  // The edge arrow points a new hero to the school until one lesson is learned.
  function guide(level) {
    if (!level || level.dlvl !== 0 || !level.npcs || LESSONS.some(function (l, i) { return lessonDone(i); })) return null;
    const npc = level.npcs.filter(function (n) { return n.id === NPC; })[0];
    return npc ? { x: npc.x, y: npc.y, label: t("schoolSign") } : null;
  }
  function nudge() {
    const n = dueList().length;
    return n ? t("wsNudge", { n: n }) : "";
  }

  // The overlay is in the page before language-hell.js looks its overlays up.
  if (typeof document !== "undefined" && document.getElementById) {
    const party = document.getElementById("overlay-party");
    if (party && party.parentNode) {
      els = {};
      party.parentNode.insertBefore(build(), party);
    }
  }

  window.LANGUAGE_HELL_WORDS = {
    NPC: NPC,
    init: function (h) { if (els) init(h); else host = h; },
    open: open,
    close: close,
    isOpen: isOpen,
    badge: badge,
    guide: guide,
    nudge: nudge,
    // For the node check.
    LESSONS: LESSONS,
    WORD: WORD,
    added: added,
    fresher: fresher,
    key: key,
    choose: choose,
    grade: grade,
    pass: pass,
    learned: learned,
    dueList: dueList,
    seen: function (w) { st(w).s = 1; },
    letters: letters
  };
})();
