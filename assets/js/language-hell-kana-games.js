// Language Hell kana school: quick party-style games (the school's Games tab).
// Round 1: Kana Rain. Kana drift down the field; type a kana's romaji to catch it before it lands.
// A streak speeds the rain up and multiplies the points. 60 seconds or three landed kana.
// The pool and scoring helpers run without a page (tools/language-hell-check.mjs loads this
// file in node); the panel is built only when the school calls attach().
(function () {
  const ROUND_MS = 60000;
  const LIVES = 3;
  const MAX_ON = 6;
  const MIN_POOL = 5;
  // Fall time top to bottom, and the gap between new kana, at streak 0; both shrink with the streak.
  const FALL_MS = 7000;
  const SPAWN_MS = 1700;
  // Review credit for a good round: only kana due for review, at most this many.
  const CREDIT_MAX = 5;
  const CREDIT_RIGHT = 12;
  const CREDIT_LANDED = 2;
  const LANES = 5;

  let host = null;
  let root = null;
  let els = null;
  let opts = { script: "", all: false };
  let game = null;
  let raf = 0;
  let result = null;

  function K() { return window.LANGUAGE_HELL_KANA; }
  function R() { return window.LANGUAGE_HELL_ROMAJI; }
  function t(key, vars) { return host && host.t ? host.t(key, vars) : key; }
  function now() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }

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
  function mult(streak) { return 1 + Math.min(4, Math.floor(streak / 5)); }
  function fallMs(streak) { return FALL_MS / (1 + 0.07 * Math.min(streak, 30)); }
  function spawnMs(streak) { return SPAWN_MS / (1 + 0.06 * Math.min(streak, 30)); }

  // Typed romaji against one kana: "done" (a full answer), "part" (a prefix of one) or "".
  // The romaji matcher (ja-engine) decides when it is there; the kana's accepted spellings otherwise.
  function judge(unit, typed) {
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
    if (game) {
      renderHud();
      return;
    }
    root.innerHTML = "";
    if (result) renderResult();
    else renderMenu();
  }

  function renderMenu() {
    if (!opts.script) opts.script = defaultScript();
    const box = el("div", "hell-kg-menu");
    box.appendChild(el("h3", "hell-kg-name", t("kgRainName")));
    box.appendChild(el("p", "hell-kg-how", t("kgRainHow")));
    const seg = el("div", "hell-kg-seg");
    seg.setAttribute("role", "radiogroup");
    seg.setAttribute("aria-label", t("kgScript"));
    [["hira", "kanaHira"], ["kata", "kanaKata"], ["both", "kgBoth"]].forEach(function (o) {
      const b = button("hell-kg-opt", t(o[1]), function () {
        opts.script = o[0];
        render();
        const again = root.querySelector('[data-kg-script="' + o[0] + '"]');
        if (again) again.focus();
      });
      b.setAttribute("data-kg-script", o[0]);
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", opts.script === o[0] ? "true" : "false");
      b.tabIndex = opts.script === o[0] ? 0 : -1;
      b.classList.toggle("is-on", opts.script === o[0]);
      b.addEventListener("keydown", function (e) {
        const list = ["hira", "kata", "both"];
        const i = list.indexOf(o[0]);
        const j = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % 3 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + 2) % 3 : -1;
        if (j < 0) return;
        e.preventDefault();
        e.stopPropagation();
        root.querySelector('[data-kg-script="' + list[j] + '"]').click();
      });
      seg.appendChild(b);
    });
    box.appendChild(seg);
    const lab = el("label", "hell-kg-all");
    const cb = el("input");
    cb.type = "checkbox";
    cb.checked = opts.all;
    cb.addEventListener("change", function () {
      opts.all = cb.checked;
      render();
      const again = root.querySelector(".hell-kg-all input");
      if (again) again.focus();
    });
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode(" " + t("kgAll")));
    box.appendChild(lab);
    const n = pool(opts.script, opts.all).length;
    const few = n < MIN_POOL;
    box.appendChild(el("p", "hell-kg-pool" + (few ? " is-few" : ""), few ? t("kgFew", { n: MIN_POOL }) : t("kgPool", { n: n })));
    const b = best("rain");
    if (b) box.appendChild(el("p", "hell-kg-best", t("kgBest", { n: b })));
    const go = button("quiz-btn primary hell-kg-go", t("kgStart"), start);
    go.disabled = few;
    box.appendChild(go);
    root.appendChild(box);
  }

  function renderResult() {
    const r = result;
    const box = el("div", "hell-kg-menu hell-kg-result");
    box.setAttribute("role", "status");
    box.appendChild(el("h3", "hell-kg-name", t(r.why === "time" ? "kgEndTime" : "kgEndLives")));
    box.appendChild(el("p", "hell-kg-big-score", t("kgScore", { n: r.score })));
    if (r.newBest) box.appendChild(el("p", "hell-kg-newbest", t("kgNewBest")));
    else if (r.best) box.appendChild(el("p", "hell-kg-best", t("kgBest", { n: r.best })));
    box.appendChild(el("p", "hell-kg-how", t("kgResult", { n: r.right, s: r.top })));
    if (r.landed.length) {
      const p = el("p", "hell-kg-landed", t("kgLanded") + " ");
      r.landed.forEach(function (u) {
        const s = el("span", "hell-kg-chip");
        const k = el("b", "", u);
        k.lang = "ja";
        s.appendChild(k);
        s.appendChild(document.createTextNode(" " + (K() ? K().romajiOf(u) : "")));
        p.appendChild(s);
      });
      box.appendChild(p);
    }
    if (r.credited) box.appendChild(el("p", "hell-kg-credit", t("kgCredit", { n: r.credited })));
    const row = el("div", "hell-kg-actions");
    const again = button("quiz-btn primary", t("kgAgain"), start);
    row.appendChild(again);
    row.appendChild(button("quiz-btn", t("back"), function () {
      result = null;
      render();
      focusFirst();
    }));
    box.appendChild(row);
    root.appendChild(box);
    setTimeout(function () { if (again.isConnected) again.focus({ preventScroll: true }); }, 0);
  }

  function focusFirst() {
    const b = root && (root.querySelector(".hell-kg-go:not([disabled])") || root.querySelector(".hell-kg-all input"));
    if (b) b.focus({ preventScroll: true });
  }

  // --- Kana Rain --------------------------------------------------------------
  function start() {
    const list = pool(opts.script, opts.all);
    if (list.length < MIN_POOL) return;
    stop();
    result = null;
    game = {
      pool: list, drops: [], typed: "", score: 0, streak: 0, top: 0, right: 0, lives: LIVES,
      t0: now(), last: now(), nextSpawn: 0, id: 0, lastLane: -1, lastUnit: "",
      caught: {}, landed: {}, slipped: {}, ended: false
    };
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
    [els.score, els.streak, els.lives, els.time].forEach(function (e) { hud.appendChild(e); });
    root.appendChild(hud);
    els.field.setAttribute("aria-hidden", "true");
    root.appendChild(els.field);
    els.say.setAttribute("aria-live", "polite");
    els.say.lang = "ja";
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
    inp.maxLength = 6;
    inp.placeholder = t("kgInput");
    inp.setAttribute("aria-label", t("kgInput"));
    inp.addEventListener("input", onInput);
    row.appendChild(inp);
    row.appendChild(button("quiz-btn hell-kg-stop", t("kgStop"), function () { end("stop"); }));
    root.appendChild(row);
    root.appendChild(els.tip);
    renderHud();
    inp.focus({ preventScroll: true });
    raf = requestAnimationFrame(tick);
  }

  function renderHud() {
    if (!game || !els) return;
    els.score.textContent = t("kgScore", { n: game.score });
    els.streak.textContent = t("kgStreak", { n: game.streak }) + (mult(game.streak) > 1 ? " ×" + mult(game.streak) : "");
    els.streak.classList.toggle("is-hot", mult(game.streak) > 1);
    els.lives.textContent = "♥".repeat(game.lives) + "♡".repeat(LIVES - game.lives);
    els.lives.setAttribute("aria-label", t("kgLives", { n: game.lives }));
    els.lives.setAttribute("role", "img");
  }

  function spawn() {
    const g = game;
    const onScreen = g.drops.map(function (d) { return d.u; });
    const choice = g.pool.filter(function (u) { return u !== g.lastUnit && onScreen.indexOf(u) < 0; });
    const list = choice.length ? choice : g.pool;
    const u = list[Math.floor(Math.random() * list.length)];
    let lane = Math.floor(Math.random() * LANES);
    if (lane === g.lastLane) lane = (lane + 1 + Math.floor(Math.random() * (LANES - 1))) % LANES;
    const node = el("span", "hell-kg-drop" + (u.length > 1 ? " is-combo" : ""), u);
    node.lang = "ja";
    node.style.left = ((lane + 0.5) * 100 / LANES) + "%";
    els.field.appendChild(node);
    g.drops.push({ id: ++g.id, u: u, y: 0, speed: 1 / fallMs(g.streak), node: node });
    g.lastLane = lane;
    g.lastUnit = u;
    els.say.textContent = u;
  }

  function tick(ts) {
    const g = game;
    if (!g || g.ended) return;
    const tnow = typeof ts === "number" ? ts : now();
    const dt = Math.min(100, tnow - g.last);
    g.last = tnow;
    const left = ROUND_MS - (tnow - g.t0);
    if (left <= 0) {
      end("time");
      return;
    }
    els.time.textContent = t("kgTime", { n: Math.ceil(left / 1000) });
    els.time.classList.toggle("is-low", left < 10000);
    g.nextSpawn -= dt;
    if (g.nextSpawn <= 0 && g.drops.length < MAX_ON) {
      spawn();
      g.nextSpawn = spawnMs(g.streak);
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
      d.node.style.transform = "translate(-50%, " + Math.round(d.y * (h - 40)) + "px)";
      d.node.classList.toggle("is-near", d.y > 0.75);
    }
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
    d.node.textContent = d.u + " " + (K() ? K().romajiOf(d.u) : "");
    d.node.style.transform = "translate(-50%, " + Math.max(0, (els.field.clientHeight || 200) - 40) + "px)";
    setTimeout(function () { if (d.node.parentNode) d.node.parentNode.removeChild(d.node); }, 1200);
    if (host && host.sfx) host.sfx("miss");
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
    g.tail = { u: d.u, typed: typed || "" };
    g.caught[d.u] = 1;
    g.right += 1;
    g.streak += 1;
    g.top = Math.max(g.top, g.streak);
    g.score += 10 * mult(g.streak);
    d.node.classList.add("is-caught");
    setTimeout(function () { if (d.node.parentNode) d.node.parentNode.removeChild(d.node); }, 380);
    if (host && host.playUrl && K() && !(host.muted && host.muted())) host.playUrl(K().soundUrl(d.u));
    else if (host && host.sfx) host.sfx("right");
    // The next one comes sooner after a catch, so an empty field never waits long.
    if (!g.drops.length) g.nextSpawn = Math.min(g.nextSpawn, 300);
    els.tip.textContent = "";
    renderHud();
  }

  function setTyped(s) {
    game.typed = s;
    els.input.value = s;
    // Light up the kana the letters could still be.
    game.drops.forEach(function (d) {
      d.node.classList.toggle("is-aim", !!s && !!judge(d.u, s));
    });
  }

  function slip(typed, ch) {
    const g = game;
    g.streak = 0;
    // Every kana this key could have been aimed at counts as slipped (no review credit).
    g.drops.forEach(function (d) { if (judge(d.u, typed)) g.slipped[d.u] = 1; });
    let tip = "";
    const rj = R();
    if (rj && rj.slipTip && typed) {
      for (let i = 0; i < g.drops.length && !tip; i += 1) {
        if (judge(g.drops[i].u, typed)) tip = rj.slipTip(g.drops[i].u, typed, ch);
      }
    }
    els.tip.textContent = tip ? t(tip) : "";
    if (host && host.sfx) host.sfx("miss");
    els.input.classList.remove("is-shake");
    void els.input.offsetWidth;
    els.input.classList.add("is-shake");
    renderHud();
  }

  function onInput() {
    const g = game;
    if (!g || g.ended) return;
    // Full-width letters (an IME left on) read as plain ones; anything else is dropped.
    const raw = els.input.value.replace(/[Ａ-Ｚａ-ｚ]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0xfee0);
    }).toLowerCase().replace(/[^a-z'-]/g, "");
    if (/[ぁ-んァ-ヶ]/.test(els.input.value)) {
      els.tip.textContent = t("tipIme");
      setTyped(g.typed);
      return;
    }
    if (raw.length < g.typed.length || raw.indexOf(g.typed) !== 0) {
      // Backspace or an edit: take it as it is.
      setTyped(raw);
      return;
    }
    // Feed the new letters one by one.
    let typed = g.typed;
    for (let i = typed.length; i < raw.length; i += 1) {
      const ch = raw.charAt(i);
      if (!typed && g.tail && K()) {
        const more = g.tail.typed + ch;
        const longer = K().accepts(g.tail.u).some(function (a) { return a.length >= more.length && a.indexOf(more) === 0; });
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
    const g = game;
    if (!g || g.ended) return;
    g.ended = true;
    cancelAnimationFrame(raf);
    let credited = 0;
    if (why !== "stop" && earnsCredit(g) && K() && K().credit) {
      credited = K().credit(creditUnits(g), CREDIT_MAX);
    }
    const old = best("rain");
    const newBest = why !== "stop" && setBest("rain", g.score);
    result = {
      why: why, score: g.score, right: g.right, top: g.top, best: old, newBest: newBest && old > 0,
      landed: Object.keys(g.landed), credited: credited
    };
    game = null;
    els = null;
    if (why === "stop") result = null;
    render();
    if (why === "stop") focusFirst();
  }

  // --- School hooks -------------------------------------------------------------
  function attach(h, panel) {
    host = h;
    root = panel;
  }
  // The Games tab was opened.
  function show() {
    render();
    if (!game) setTimeout(focusFirst, 0);
  }
  // Leaving the tab or closing the school: a round in play just stops.
  function stop() {
    if (game) {
      game.ended = true;
      cancelAnimationFrame(raf);
      game = null;
      els = null;
    }
    result = null;
  }
  // Escape: stops a round in play (true: handled, the school stays open).
  function escape() {
    if (game) {
      end("stop");
      return true;
    }
    if (result) {
      result = null;
      render();
      focusFirst();
      return true;
    }
    return false;
  }

  window.LANGUAGE_HELL_KANA_GAMES = {
    attach: attach,
    render: render,
    show: show,
    stop: stop,
    escape: escape,
    playing: function () { return !!game; },
    // For the node check.
    pool: pool,
    judge: judge,
    target: target,
    mult: mult,
    fallMs: fallMs,
    spawnMs: spawnMs,
    creditUnits: creditUnits,
    earnsCredit: earnsCredit,
    MIN_POOL: MIN_POOL
  };
})();
