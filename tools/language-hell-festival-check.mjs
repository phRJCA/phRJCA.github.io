// Lantern Festival rooms and typing, without a browser:
//   node tools/language-hell-festival-check.mjs      (language-hell-check.mjs runs it too)
// 1. A guest in a room, over a fake WebSocket: normal rounds of each corner game still work, and no
//    value a host can send stops the picture (each event is followed by a drawing of the game), moves
//    a hero off the field or puts a score in the save that no round can give.
// 2. The typing box with phone keyboards that compose a word: letters are used once, also when the
//    keyboard puts old letters back after the box was emptied.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const JS = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "assets", "js");

export function runFestivalChecks() {
  const bad = [];
  let checks = 0;
  const check = (c, msg) => { checks += 1; if (!c) bad.push("festival " + msg); };
  const tryIt = (msg, fn) => {
    checks += 1;
    try { return fn(); } catch (err) { bad.push("festival " + msg + ": " + (err && err.message)); return undefined; }
  };

  // A canvas that, like a real one, throws on what a real one throws on.
  const ctx = new Proxy({}, {
    get(t, p) {
      if (p in t) return t[p];
      if (p === "measureText") return (s) => ({ width: String(s).length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (p === "arc") return (x, y, r) => { if (r < 0) throw new Error("negative radius"); };
      return () => {};
    },
    set(t, p, v) { t[p] = v; return true; }
  });
  // --- A page with a fake socket ---
  const sockets = [];
  class FakeSocket {
    constructor(url) { this.url = url; this.sent = []; sockets.push(this); }
    send(m) { this.sent.push(m); }
    close() { /* closed */ }
  }
  const timers = { setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {} };
  // Elements that take anything: only what the page keeps in them matters here.
  const element = () => {
    const kept = { value: "", hidden: false, textContent: "", innerHTML: "", isConnected: true, clientWidth: 1200, clientHeight: 800, dataset: {} };
    const p = new Proxy(function () {}, {
      get(t, k) {
        if (k in kept) return kept[k];
        if (k === "classList") return { toggle: () => {}, add: () => {}, remove: () => {}, contains: () => false };
        if (k === "style") return {};
        if (k === "querySelector") return () => element();
        if (k === "getContext") return () => ctx;
        if (k === "getBoundingClientRect") return () => ({ left: 0, top: 0, width: 1200, height: 800 });
        if (typeof k === "symbol") return undefined;
        return () => p;
      },
      set(t, k, v) { kept[k] = v; return true; }
    });
    return p;
  };
  const document = { hidden: false, getElementById: element, createElement: element, createTextNode: element, addEventListener: () => {} };
  const window = { addEventListener: () => {}, requestAnimationFrame: () => 0, cancelAnimationFrame: () => {} };
  const box = vm.createContext({ window, document, WebSocket: FakeSocket, console, performance, ...timers });
  for (const f of ["language-hell-romaji.js", "language-hell-ja-data.js", "language-hell-kana.js", "language-hell-kana-games.js", "language-hell-festival.js", "language-hell-festival-games.js"]) {
    vm.runInContext(fs.readFileSync(path.join(JS, f), "utf8"), box, { filename: f });
  }
  const F = window.LANGUAGE_HELL_FESTIVAL;
  const A = F.API;
  const hero = { name: "Me", fest: { b: {} } };
  let saves = 0;
  tryIt("init", () => F.init({ hero: () => hero, save: () => { saves += 1; }, t: (k) => k, lang: () => "en" }));

  function draw() {
    const g = A.game();
    if (!g) return;
    if (g.eng.drawGround) g.eng.drawGround(ctx, g);
    if (g.eng.drawTop) g.eng.drawTop(ctx, g);
    if (g.eng.drawHud) { g.eng.drawHud(ctx, g, 390, 600); g.eng.drawHud(ctx, g, 1200, 800); }
  }

  let sock = null;
  const from = (m) => sock.onmessage({ data: JSON.stringify(m) });
  const ev = (e, a) => from({ t: "ev", e, a });
  const roster = (n, you) => from({
    t: "roster", you: "p" + you, host: "p0", game: "rain", set: "kana", fest: true,
    players: Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "P" + i, n: 0, done: false, slot: i, char: "hero" }))
  });
  // I am hero 1, a guest; hero 0 hosts; two spirits.
  function join() {
    F.net.configure("ws://localhost:1");
    F.net.join("ABCD", "Me");
    sock = sockets[sockets.length - 1];
    if (sock.onopen) sock.onopen();
    roster(2, 1);
    ev("sync", [-1, 0, 2]);
  }
  tryIt("joining a room", join);
  check(A.myRef() === 1 && !A.authority(), "guest: not hero 1 of a room");
  if (bad.length) return { checks, bad };

  const REFS = [0, 1, 8, 9];
  const ID = { floor: 0, siege: 1, oni: 2, bridge: 3 };
  const begin = (id, kanji) => ev("game", [ID[id], kanji ? 1 : 0, 5].concat(REFS));
  const cells = Array.from({ length: 24 }, (_, i) => i);

  // --- Normal rounds, as any host sends them ---
  tryIt("floor: a normal round", () => {
    begin("floor");
    for (let r = 1; r <= 12; r += 1) { ev("round", [r, 12, 3, 3000].concat(cells)); draw(); ev("fall", [r, 0]); draw(); }
    const st = A.game().st;
    check(st.r === 12 && st.target === 3 && st.cells.length === 24 && st.beatMs === 3000, "floor: a normal round is not taken as sent");
    check(A.game().scores[1] === 12 && !A.game().scores[0], "floor: scores of a normal game");
    ev("end", [0, 0, 1, 12, 8, 4, 9, 3]);
    check(hero.fest.b.floor === 12, "floor: my best of 12 is not saved");
  });
  tryIt("siege: a normal round", () => {
    begin("siege", true);
    ev("wave", [1, 4]);
    ev("mob", [1, 0, 0, 180, 30, 480]);
    ev("mob", [2, 1, 0, 200, 30, 480]);
    draw();
    const st = A.game().st;
    check(st.mobs[1].sx === 18 && st.mobs[1].speed === 0.48 && st.mobs[2].kind === 1, "siege: a normal spirit is not taken as sent");
    ev("kill", [1, 1]);
    ev("hp", [9, 2]);
    check(A.game().scores[1] === 1 && st.hp === 9 && !Object.keys(st.mobs).length, "siege: kill and shrine");
    ev("boss", [3, 0, 180, 30, 160, 0, 1, 8, 9]);
    draw();
    A.game().eng.type(A.game(), "ha");
    check(sock.sent.some((m) => m === JSON.stringify({ t: "act", e: "word", a: [3, 1] })), "siege: my card of the big spirit's sentence is not sent");
    ev("word", [3, 1, 1]);
    check(A.game().scores[1] === 3 && st.boss.done[1] === 1, "siege: a card typed");
    ev("kill", [3, -1]);
    draw();
    ev("end", [0, 5, 1, 8, 8, 5, 9, 5]);
    check(hero.fest.b.siege === 8, "siege: my best of 8 is not saved");
  });
  tryIt("oni: a normal round", () => {
    begin("oni");
    ev("round", [90000]);
    ev("tag", [-1, 0, 4, 2500]);
    draw();
    const st = A.game().st;
    check(st.oni === 0 && st.id === 4 && st.endAt - A.now() === 90000 && st.safeUntil - A.now() === 2500, "oni: a normal tag is not taken as sent");
    ev("tag", [0, 1, 5, 2500]);
    draw();
    ev("end", [0, 30, 1, 60, 8, 0, 9, 0]);
    check(hero.fest.b.oni === 60, "oni: my best of 60 is not saved");
  });
  tryIt("bridge: a normal round", () => {
    begin("bridge");
    ev("cards", [1, 5, 0, 1, 0, 9, 8]);
    draw();
    check(A.game().st.sent === 0 && A.game().st.holders.join() === "1,0,9,8", "bridge: normal cards are not taken as sent");
    ev("miss", [1, 2]);
    ev("cross", [1, 20000]);
    draw();
    check(A.game().scores[1] === 5, "bridge: points for crossing early");
    ev("end", [0, 25, 1, 25, 8, 25, 9, 25]);
    check(hero.fest.b.bridge === 25, "bridge: my best of 25 is not saved");
  });
  tryIt("stopped by the host", () => {
    begin("oni");
    ev("round", [90000]);
    ev("end", [-1, 0, 0, 3, 1, 4, 8, 0, 9, 0]);
    check(!A.game(), "a game the host stopped goes on");
  });

  // --- Joining while a game runs: its events mean nothing here, the next game does ---
  tryIt("late joiner", () => {
    ev("boss", [3, 0, 180, 30, 160, 0, 1]);
    ev("mob", [1, 0, 0, 180, 30, 480]);
    ev("end", [0, 5, 8, 5]);
    check(!A.game(), "late joiner: a game out of nowhere");
    // A game I am not in (I came in a moment too late): I watch it.
    ev("game", [ID.bridge, 0, 5, 0, 8, 9]);
    ev("cards", [1, 5, 0, 0, 8, 9]);
    draw();
    const was = hero.fest.b.bridge;
    ev("end", [0, 25, 8, 25, 9, 25]);
    check(hero.fest.b.bridge === was, "watching a game changed my best");
  });

  // --- A host with other lists (an older or newer page): blank words, never a stop ---
  // --- and a host that sends anything at all ---
  const ODD = [-1000000, -7, -1, 0, 1, 2, 3, 5, 8, 9, 11, 12, 47, 63, 999, 99999, 1000000];
  let seed = 11;
  const rnd = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
  const odd = () => ODD[rnd(ODD.length)];
  const first = new Set();
  const wild = (id, kanji, e, a) => {
    const tag = `${id}${kanji ? " kanji" : ""}: ${e} from the host`;
    checks += 1;
    try {
      ev(e, a);
      draw();
      const g = A.game();
      if (g && g.eng.typing && g.eng.typing(g)) for (const s of ["", "k", "ka", "n", "wa"]) g.eng.type(g, s);
      if (g && g.eng.tickAll) g.eng.tickAll(g, 16);
      if (g) draw();
    } catch (err) {
      const key = tag + err.message;
      if (!first.has(key)) bad.push(`festival ${tag} [${a.slice(0, 10)}] throws: ${err.message}`);
      first.add(key);
    }
    A.heroList().forEach((h) => {
      const ok = h.x >= 0 && h.y >= 0 && h.x < F.FW && h.y < F.FH;
      if (!ok && e === "bot" && !first.has(tag + "off")) { bad.push(`festival ${tag} [${a.slice(0, 10)}]: hero ${h.ref} stands off the field`); first.add(tag + "off"); }
    });
  };
  const EVENTS = ["round", "beat", "fall", "score", "bot", "oni", "tag", "cards", "cross", "wave", "mob", "kill", "hp", "boss", "sync", "word", "miss"];
  for (const id of Object.keys(ID)) {
    for (const kanji of [false, true]) {
      if (!A.game()) begin(id, kanji);
      // The one that froze the picture, then a sentence longer than any, spirits all in one place...
      if (id === "siege") {
        wild(id, kanji, "boss", [7, 99999, 200, 100, 500, 1]);
        wild(id, kanji, "boss", [8, -3, 200, 100, 500, 1]);
        wild(id, kanji, "boss", [9, 0, 200, 100, 500].concat(new Array(43).fill(1)));
        wild(id, kanji, "boss", [10]);
        wild(id, kanji, "mob", [11]);
        wild(id, kanji, "mob", [12, 0, 99999, 200, 40, 480]);
        wild(id, kanji, "mob", [13, 1, 99999, 200, 40, 480]);
        Object.values(A.game().st.mobs).forEach((m) => check([m.sx, m.sy, m.speed].every(Number.isFinite), `siege: spirit ${m.id} is nowhere`));
      }
      if (id === "bridge") {
        wild(id, kanji, "cards", [1, 5, 0].concat(new Array(45).fill(1)));
        check(A.game().st.holders.length <= A.RIVER.w, "bridge: more word cards than planks");
        wild(id, kanji, "miss", [700, 0]);
      }
      for (let i = 0; i < 700; i += 1) {
        const e = EVENTS[rnd(EVENTS.length)];
        wild(id, kanji, e, Array.from({ length: [0, 1, 2, 3, 5, 6, 9, 28, 48][rnd(9)] }, odd));
      }
      if (id === "siege") {
        for (let i = 0; i < 400; i += 1) ev("mob", [1000 + i, 0, 1, 200, 40, 0]);
        check(Object.keys(A.game().st.mobs).length <= 100, "siege: the host can fill the page with spirits without end");
      }
      const was = hero.fest.b[id];
      tryIt(`${id}: a false end`, () => ev("end", [0, 5, 1, 1000000, 1, 999, 77, 4]));
      check(!A.game(), `${id}: end does not end it`);
      check(hero.fest.b[id] === was, `${id}: a score no round can give (${hero.fest.b[id]}) went into the save`);
      check(saves > 0, "saves are not counted");
    }
  }
  tryIt("a game with odd heroes", () => {
    ev("game", [ID.floor, 0, 5, 1, 1, -4, 700, 0]);
    check(A.game().refs.join() === "1,0", `game: heroes ${A.game().refs.join()}, want 1,0`);
    ev("end", []);
    ev("game", [99, 0, 5, 1]);
    ev("game", []);
    ev("game", [-1]);
  });
  tryIt("odd steps", () => {
    from({ t: "p", id: "p0", x: 63, y: 63, f: 1 });
    from({ t: "p", id: "p0" });
    const h = A.heroes()[0];
    check(h.x < F.FW && h.y < F.FH && Number.isFinite(h.x), "a player's step leads off the field");
    from({ t: "p", id: "p0", x: 12, y: 9, f: -1 });
    check(h.x === 12 && h.y === 9 && h.f === -1, "a normal step is not taken");
    ev("bot", [8, 13, 9, -1]);
    check(A.heroes()[8] && A.heroes()[8].x === 13, "a spirit's normal step is not taken");
  });
  // --- The typing box ---
  // The keyboards: "plain" types letters; "word" composes a word and starts a new one when the page
  // empties the box; "stubborn" keeps its word and writes the old letters back with the next one.
  check(typeof F.makeTyper === "function", "typing: no makeTyper");
  if (typeof F.makeTyper === "function") {
    const play = (kind, words, keys) => {
      const input = { value: "" };
      let clock = 0;
      const ty = F.makeTyper(input, { touch: () => true, now: () => clock });
      const log = [];
      const left = words.slice();
      const read = (e) => {
        if (ty.read(e) && !ty.unguess((v) => left.some((x) => x.startsWith(v)))) {
          const text = ty.text();
          const i = left.indexOf(text);
          if (i >= 0) { log.push(text); left.splice(i, 1); ty.set(""); } else if (text && !left.some((w) => w.startsWith(text))) log.push("MISS " + text);
        }
        ty.settle();
      };
      let w = "";     // the word being composed
      let done = "";  // what stands in the box before it
      const put = (v) => { input.value = v; read({ isComposing: kind !== "plain", inputType: kind === "plain" ? "insertText" : "insertCompositionText" }); };
      for (const c of keys) {
        clock += 150;
        if (c === "|") { read(null); if (kind === "word") { w = ""; done = input.value; } }  // the word is committed
        else if (c === "<") { w = (kind === "plain" ? input.value : w).slice(0, -1); put(kind === "word" ? done + w : w); }
        else if (c === "!") ty.set("");                                           // Enter: the box is cleared
        else if (c === "0") { ty.reset(); if (kind === "word") w = done = ""; }   // the box is emptied for good
        else {
          if (kind === "plain") w = input.value;
          if (kind === "word" && input.value === "") w = done = "";
          w += c;
          put(kind === "word" ? done + w : w);
        }
      }
      return { log: log.join(" "), text: ty.text(), field: input.value };
    };
    for (const kind of ["plain", "word", "stubborn"]) {
      const is = (what, r, log, text) => check(r.log === log && r.text === text, `typing (${kind}): ${what}: got "${r.log}" and "${r.text}" left, want "${log}" and "${text}"`);
      is("three words", play(kind, ["ka", "sa", "mo"], "kasamo"), "ka sa mo", "");
      is("the same word twice", play(kind, ["ka", "ka"], "kaka"), "ka ka", "");
      is("one-letter words", play(kind, ["a", "a", "i"], "aai"), "a a i", "");
      is("committed between", play(kind, ["ka", "sa"], "ka|sa"), "ka sa", "");
      is("committed in the middle of the next", play(kind, ["ka", "sa"], "kas|a"), "ka sa", "");
      is("a wrong key, then Enter", play(kind, ["ka"], "kx!ka"), "MISS kx ka", "");
      is("Backspace", play(kind, ["ka", "sa"], "kasx<a"), "ka MISS sx sa", "");
      is("emptied by the game", play(kind, ["ka", "sa"], "k0sa"), "sa", "");
      is("a long run in one breath", play(kind, new Array(20).fill("ka"), "ka".repeat(20)), new Array(20).fill("ka").join(" "), "");
    }
    const inp = { value: "" };
    const ty = F.makeTyper(inp, { touch: () => true, now: () => 0 });
    const type = (v, o) => { inp.value = v; if (ty.read(Object.assign({ isComposing: true, inputType: "insertCompositionText" }, o))) ty.unguess((x) => "shi".startsWith(x)); ty.settle(); };
    for (const [guess, then] of [["she ", "shi"], ["should ", "shi"]]) {
      ty.reset();
      type("s");
      type("sh");
      type(guess, { isComposing: false, inputType: "insertText" });
      check(ty.text() === "sh" && inp.value === "sh", `typing: a tapped suggestion "${guess}" leaves "${ty.text()}"`);
      type(then);
      check(ty.text() === "shi", `typing: after a tapped suggestion: "${ty.text()}"`);
    }
    ty.reset();
    type("Ka");
    check(ty.text() === "ka", `typing: a phone's capital: ${ty.text()}`);
    // A computer's Japanese keyboard: kanji readings may be typed in kana.
    const pc = { value: "" };
    const t2 = F.makeTyper(pc, { touch: () => false, now: () => 0 });
    for (const v of ["\uff53", "\u3057", "\u3057\uff47", "\u3057\u3054", "\u3057\u3054\uff54", "\u3057\u3054\u3068"]) { pc.value = v; t2.read({ isComposing: true, inputType: "insertCompositionText" }); }
    check(t2.text() === "\u3057\u3054\u3068" && pc.value === t2.text(), "typing: a reading in kana from a Japanese keyboard");
  }
  return { checks, bad };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = runFestivalChecks();
  if (r.bad.length) {
    console.log(r.bad.slice(0, 40).map((b) => "FAIL " + b).join("\n"));
    console.log(`\n${r.bad.length} of ${r.checks} festival checks failed.`);
    process.exit(1);
  }
  console.log(`All ${r.checks} festival checks passed.`);
}
