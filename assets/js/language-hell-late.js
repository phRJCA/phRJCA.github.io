// Language Hell: the parts the first screen can do without. The mini games (with their 3D stage and
// rooms) and the Lantern Festival are a third of the game's code; nobody needs them to see the title
// or walk the town. They load on their own once the title is idle, or at once when asked for.
//
// Until then small stand-ins answer in their place (LANGUAGE_HELL_KANA_GAMES, LANGUAGE_HELL_FESTIVAL):
// they take what the school, the halls and the game tell them, show a waiting notice where the part
// will be, and hand everything over to the real one. A file that fails or hangs can be tried again.
// Loaded before the game's other scripts. Play-tests: await LANGUAGE_HELL_LATE.load("games").
(function () {
  const SELF = document.currentScript ? document.currentScript.src : "";
  const PARTS = {
    games: { files: ["stage", "kana-games", "kana-mp"], makes: ["STAGE", "KANA_GAMES", "KANA_MP"] },
    festival: { needs: "games", files: ["festival", "festival-games"], makes: ["FESTIVAL"] },
    // The word school's drawings, its Sounds and its Sentences: no stand-in, the school does without until they are in.
    words: { files: ["word-pics", "sounds", "sentences"], makes: ["WORD_PICS", "SOUNDS", "SENTENCES"], plain: true },
    // The Japanese course's picture stories, played on the way down to a new scene.
    story: { files: ["word-pics", "story-art", "story-cast", "story-places", "story-things", "story-scenes", "story", "story-shelf"], makes: ["WORD_PICS", "STORY_ART", "STORY_SCENES", "STORY", "STORY_SHELF"], plain: true },
    // The games hall's Literal Genie (Katakana traps): asked for when its card is tapped.
    traps: { files: ["word-pics", "traps-pics", "traps"], makes: ["WORD_PICS", "TRAPS_PICS", "TRAPS"], plain: true },
    // The town's errands: asked for by the game when the hero is there; the file asks for the
    // drawings itself, in a course that has errands.
    errands: { files: ["errands"], makes: ["ERRANDS"], plain: true },
    "errands-pics": { files: ["word-pics"], makes: ["WORD_PICS"], plain: true },
    // The Japanese course's memory garden: opened by the town's goal ring (language-hell-progress.js).
    garden: { files: ["word-pics", "kana-pics", "kanji-pics", "garden"], makes: ["WORD_PICS", "KANA_PICS", "KANJI_PICS", "GARDEN"], plain: true }
  };
  // Brush Lantern's kanji: its words and one level's strokes, asked for by the game's card.
  [1, 2, 3, 4, 5].forEach(function (n) {
    PARTS["brush" + n] = { files: ["kanji-brush", "kanji-strokes-" + n], makes: ["KANJI_BRUSH", "KANJI_STROKES_" + n], plain: true };
  });
  // The same for the joyo kanji (6 to 11: school years 1 to 6; 12 to 15: secondary school). Their words
  // alone are what the kanji school studies.
  [6, 7, 8, 9, 10, 11, 12, 13, 14, 15].forEach(function (n) {
    PARTS["brush" + n] = { files: ["kanji-brush", "kanji-joyo", "kanji-strokes-" + n], makes: ["KANJI_BRUSH", "KANJI_JOYO", "KANJI_STROKES_" + n], plain: true };
  });
  PARTS.joyo = { files: ["kanji-joyo"], makes: ["KANJI_JOYO"], plain: true };
  const SLOW_MS = 12000; // after this long the notice offers another try
  const TEXT = {
    en: { load: "Loading…", slow: "Still loading. The connection is slow.", fail: "Could not load this. Check the connection.", again: "Try again", update: "A new version is ready.", refresh: "Refresh", fest: "Lantern Festival", back: "Back to town" },
    jp: { load: "読み込み中…", slow: "まだ読み込んでいます。通信が遅いようです。", fail: "読み込めませんでした。通信を確認してください。", again: "もう一度", update: "新しいバージョンがあります。", refresh: "更新", fest: "ちょうちん祭り", back: "町に戻る" },
    kr: { load: "불러오는 중…", slow: "아직 불러오는 중이에요. 연결이 느려요.", fail: "불러오지 못했어요. 연결을 확인해 주세요.", again: "다시 시도", update: "새 버전이 나왔어요.", refresh: "새로 고침", fest: "등불 축제", back: "마을로 돌아가기" }
  };

  // --- The parts' globals ------------------------------------------------------------------
  // The first copy of a file wins: after "Try again" the slow one may still arrive, and a second copy
  // would replace a game in play.
  const real = {};
  function define(name, get) {
    Object.defineProperty(window, "LANGUAGE_HELL_" + name, {
      configurable: true,
      get: get,
      set: function (v) { if (!real[name]) real[name] = v; }
    });
  }

  // --- Loading -----------------------------------------------------------------------------
  const done = {}; // file -> true once it ran
  const parts = {}; // part -> { ready, promise }
  let tries = 0;
  function script(file, urgent) {
    if (done[file]) return Promise.resolve();
    return new Promise(function (ok, no) {
      const s = document.createElement("script");
      // This file's own address, so the same ?v=. A new try asks anew instead of joining a hung one.
      s.src = SELF.replace("language-hell-late.js", "language-hell-" + file + ".js") + (tries ? "&try=" + tries : "");
      s.async = false; // in order
      if ("fetchPriority" in s) s.fetchPriority = urgent ? "high" : "low";
      s.onload = function () { done[file] = true; ok(); };
      s.onerror = function () { s.remove(); no(new Error("language-hell-" + file + ".js did not load")); };
      document.head.appendChild(s);
    });
  }
  function load(name, urgent) {
    const st = parts[name] = parts[name] || { ready: false, promise: null };
    if (st.promise) return st.promise;
    const P = PARTS[name];
    // A file after one that failed ran without it: that one runs again too.
    let gap = false;
    P.files.forEach(function (f) {
      gap = gap || !done[f];
      if (gap) done[f] = false;
    });
    const p = Promise.all((P.needs ? [load(P.needs, urgent)] : []).concat(P.files.map(function (f) { return script(f, urgent); }))).then(function () {
      if (st.ready) return;
      P.makes.forEach(function (m) { if (!(P.plain ? window["LANGUAGE_HELL_" + m] : real[m])) throw new Error("language-hell: no " + m); });
      st.ready = true;
      if (handOver[name]) handOver[name]();
    });
    st.promise = p;
    p.catch(function () { if (st.promise === p) st.promise = null; });
    return p;
  }
  function ready(name) { return !!(parts[name] && parts[name].ready); }

  // A part asked for long after the page came may be from a newer deploy than the page: then a
  // refresh is offered instead of mixing the two. No answer (offline, no file): go on.
  const born = Date.now();
  function outdated() {
    const meta = document.querySelector('meta[name="lh-build"]');
    const mine = meta ? String(meta.getAttribute("content") || "") : "";
    if (!/^\d+$/.test(mine) || Date.now() - born < 20000 || typeof fetch !== "function") return Promise.resolve(false);
    return Promise.race([
      fetch("/apps/language-hell/version.json", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return !!j && /^\d+$/.test(String(j.v)) && String(j.v) !== mine; })
        .catch(function () { return false; }),
      new Promise(function (ok) { setTimeout(ok, 3000, false); })
    ]);
  }

  // --- The waiting notice --------------------------------------------------------------------
  function text(host, key) {
    const l = host && host.lang ? host.lang() : "en";
    return (TEXT[l] || TEXT.en)[key];
  }
  // Shows in panel until the part is in; the panel's window keeps its own way out. Returns { end }.
  function wait(name, panel, host) {
    let over = false;
    let turn = 0;
    let state = "";
    const box = document.createElement("div");
    box.className = "hell-late";
    const msg = document.createElement("p");
    msg.setAttribute("role", "status");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-btn primary";
    box.appendChild(msg);
    box.appendChild(btn);
    panel.appendChild(box);
    function say(s) {
      state = s;
      box.className = "hell-late is-" + s;
      msg.textContent = text(host, s);
      btn.hidden = s === "load";
      btn.textContent = text(host, s === "update" ? "refresh" : "again");
    }
    function relabel() { say(state); }
    function go() {
      const mine = ++turn;
      say("load");
      const slow = setTimeout(function () { if (!over && mine === turn) say("slow"); }, SLOW_MS);
      outdated().then(function (old) {
        if (over || mine !== turn) return clearTimeout(slow);
        if (old) {
          clearTimeout(slow);
          return say("update");
        }
        return load(name, true).then(function () { clearTimeout(slow); }, function () {
          clearTimeout(slow);
          if (!over && mine === turn) say("fail");
        });
      });
    }
    btn.addEventListener("click", function () {
      if (state === "update") {
        try { if (host && host.save) host.save(); } catch (err) { /* reload anyway */ }
        window.location.reload();
        return;
      }
      // Leave what hangs behind and ask for the missing files again.
      tries += 1;
      Object.keys(parts).forEach(function (k) { if (!parts[k].ready) parts[k].promise = null; });
      go();
    });
    window.addEventListener("rjca:langchange", relabel);
    go();
    return {
      end: function () {
        if (over) return;
        over = true;
        window.removeEventListener("rjca:langchange", relabel);
        box.remove();
      }
    };
  }

  // --- The mini games' stand-in ----------------------------------------------------------------
  const G = { attached: null, used: null, plain: null, fresh: null, brush: null, wait: null };
  function no() { return false; }
  const gamesStandIn = {
    attach: function (h, panel) { G.attached = [h, panel]; },
    use: function (panel, source, h) { G.used = panel && source ? [panel, source, h] : null; },
    setPlain: function (on) { G.plain = !!on; },
    freshDefaults: function (id) { G.fresh = [id]; },
    show: function () {
      if (G.wait) return;
      const at = G.used ? { panel: G.used[0], host: G.used[2] } : G.attached && { panel: G.attached[1], host: G.attached[0] };
      if (at && at.panel) G.wait = wait("games", at.panel, at.host);
    },
    openBrush: function (year, words) {
      G.brush = [year, words];
      gamesStandIn.show();
    },
    render: function () { /* the notice keeps itself */ },
    stop: function () {
      if (G.wait) G.wait.end();
      G.wait = null;
      G.fresh = G.brush = null;
    },
    escape: no, busy: no, playing: no, partyOn: no
  };
  // The festival's stand-in stays for good (the game holds on to it) and passes everything on.
  const F = { host: null, wait: null };
  function festPanel() { return document.getElementById("fest-play"); }
  function festLeave() {
    if (!F.wait) return;
    festEnd();
    if (F.host && F.host.onClose) F.host.onClose();
  }
  function festEnd() {
    if (!F.wait) return;
    F.wait.end();
    F.wait = null;
    const card = document.querySelector(".hell-fest");
    if (card) card.classList.remove("is-waiting");
  }
  const festivalStandIn = {
    NPC: "keeper",
    init: function (h) {
      F.host = h;
      if (ready("festival")) return real.FESTIVAL.init(h);
      const close = document.getElementById("btn-fest-close");
      if (!close) return;
      // Its Stop button keeps its place before the music button, which the game adds next.
      const stop = document.createElement("button");
      stop.type = "button";
      stop.className = "quiz-btn";
      stop.id = "btn-fest-stop";
      stop.hidden = true;
      close.parentNode.insertBefore(stop, close);
      close.addEventListener("click", festLeave);
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape" || !F.wait) return;
        e.preventDefault();
        e.stopPropagation();
        festLeave();
      }, true);
    },
    open: function () {
      if (ready("festival")) return real.FESTIVAL.open();
      if (F.wait || !festPanel()) return;
      const card = document.querySelector(".hell-fest");
      if (card) card.classList.add("is-waiting");
      document.getElementById("fest-title").textContent = text(F.host, "fest");
      document.getElementById("btn-fest-close").textContent = text(F.host, "back");
      F.wait = wait("festival", festPanel(), F.host);
    },
    close: function () { if (ready("festival")) real.FESTIVAL.close(); else festLeave(); },
    isOpen: function () { return ready("festival") ? real.FESTIVAL.isOpen() : !!F.wait; },
    playing: function () { return ready("festival") && real.FESTIVAL.playing(); },
    inRoom: function () { return ready("festival") && real.FESTIVAL.inRoom(); },
    get net() { return ready("festival") ? real.FESTIVAL.net : null; }
  };
  const handOver = {
    games: function () {
      const K = real.KANA_GAMES;
      const wanted = !!G.wait;
      if (G.wait) G.wait.end();
      G.wait = null;
      if (G.attached) K.attach(G.attached[0], G.attached[1]);
      if (G.plain !== null) K.setPlain(G.plain);
      if (G.used) K.use(G.used[0], G.used[1], G.used[2]);
      if (!wanted) return;
      if (G.fresh) K.freshDefaults(G.fresh[0]);
      if (G.brush) K.openBrush(G.brush[0], G.brush[1]);
      else K.show();
    },
    festival: function () {
      const wanted = !!F.wait;
      festEnd();
      if (F.host) real.FESTIVAL.init(F.host);
      if (wanted) real.FESTIVAL.open();
    }
  };
  define("STAGE", function () { return real.STAGE; });
  define("KANA_MP", function () { return ready("games") ? real.KANA_MP : undefined; });
  define("KANA_GAMES", function () { return ready("games") ? real.KANA_GAMES : gamesStandIn; });
  // Its corner games add themselves to the real one while they load; without it they do nothing.
  define("FESTIVAL", function () {
    const by = document.currentScript;
    return real.FESTIVAL || (by && by.src.indexOf("-festival-games.js") > 0 ? undefined : festivalStandIn);
  });

  // --- On its own, once the title is idle --------------------------------------------------------
  // Not with the phone's data saver on: then only what is opened. The festival only for the Japanese
  // course, the one that has it.
  function quietly(name) {
    const net = navigator.connection;
    if (net && net.saveData) return;
    const go = function () { load(name).catch(function () { /* asked for again when opened, or back online */ }); };
    if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1000);
  }
  function learnsJa() { return !!window.LANGUAGE_HELL_STUDY && window.LANGUAGE_HELL_STUDY() === "ja"; }
  function idle() {
    quietly("games");
    if (learnsJa()) {
      quietly("festival");
      quietly("story");
      quietly("garden");
    }
  }
  if (/[?&]games=/.test(window.location.search)) load("games", true).catch(function () { /* the notice says so */ });
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle);
  window.addEventListener("online", idle);
  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-study="ja"]')) {
      quietly("festival");
      quietly("story");
      quietly("garden");
    }
  }, true);

  window.LANGUAGE_HELL_LATE = { load: load, ready: ready, PARTS: PARTS, TEXT: TEXT };
})();
