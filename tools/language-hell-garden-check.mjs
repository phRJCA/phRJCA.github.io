// The memory garden's pure parts: which plant stands for what, how far it has grown, who is thirsty,
// what a round asks and offers, who looks in, and that an answer in the garden counts exactly as
// the same answer in the school. No browser.
// Run: node tools/language-hell-garden-check.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL("../assets/js/" + f, import.meta.url), "utf8");
const NOON = new Date(2026, 11, 20, 12, 0).getTime();
let clock = NOON;
class FakeDate extends Date {
  constructor(...a) { super(...(a.length ? a : [clock])); }
  static now() { return clock; }
}
const window = {};
const sandbox = vm.createContext({ window, document: { getElementById: () => null }, Date: FakeDate });
for (const f of ["data", "romaji", "ja-data", "kana", "progress", "word-pics", "garden"]) {
  vm.runInContext(read("language-hell-" + f + ".js"), sandbox, { filename: f });
}
const K = window.LANGUAGE_HELL_KANA, G = window.LANGUAGE_HELL_GARDEN, W = window.LANGUAGE_HELL_WORD_PICS;

let checks = 0;
const bad = [];
const ok = (c, msg) => { checks += 1; if (!c && bad.length < 40) bad.push(msg); };
const is = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), msg + ": " + JSON.stringify(a) + " != " + JSON.stringify(b));
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const DAY = 24 * 3600e3;

let hero = {};
K.init({ hero: () => hero, t: (k) => k });
// rows learned, words tried, kanji sets learned; every nth card is due.
const save = (rows, words, sets, nth) => {
  const h = { kana: { v: 2, u: Math.max(0, rows - 1), p: {}, w: {} } };
  let i = 0;
  const put = (u) => { i += 1; const due = nth && i % nth === 0; h.kana.p[u] = { b: 2 + i % 4, k: 1, s: 1, r: 3, w: 0, d: due ? clock - i * 60e3 : clock + DAY }; };
  K.ROWS.slice(0, rows).forEach((r) => r.units.forEach(put));
  K.kanjiSets().slice(0, sets).forEach((s) => s.forEach(put));
  K.WORDS.slice(0, words).forEach((w, n) => { h.kana.w[w[0]] = n % 6; });
  return h;
};
const items = (m) => [].concat(...m.map((p) => p.items));
const SAVES = { empty: () => ({ kana: { v: 2, u: 0, p: {} } }), small: () => save(4, 6, 0, 3), medium: () => save(13, 34, 2, 6), full: () => save(K.ROWS.length, K.WORDS.length, 99, 10) };

// --- stages
is([undefined, { b: 0 }, { b: 1 }, { b: 2, k: 1 }, { b: 1, k: 1 }, { b: 3, k: 1 }, { b: 4, k: 1 }, { b: 5, k: 1 }].map(G.stageOf), [0, 0, 1, 2, 2, 3, 4, 4], "card stages");
is([undefined, 0, 1, 2, 3, 4, 50].map(G.stageOfWord), [0, 0, 1, 2, 3, 4, 4], "word stages");

for (const [name, make] of Object.entries(SAVES)) {
  hero = make();
  const before = JSON.stringify(hero);
  const all = items(G.model(K, hero, clock));
  const p = (hero.kana || {}).p || {}, w = (hero.kana || {}).w || {};
  // --- one plant for each thing learned, none twice
  const names = all.map((x) => x.kind + x.u);
  ok(new Set(names).size === names.length, name + ": a plant stands twice");
  Object.keys(p).forEach((u) => ok(all.some((x) => x.u === u && x.kind !== "word"), name + ": no plant for " + u));
  Object.keys(w).forEach((u) => ok(all.some((x) => x.u === u && x.kind === "word"), name + ": no plant for the word " + u));
  all.forEach((x) => ok(x.stage === (x.kind === "word" ? G.stageOfWord(w[x.u]) : G.stageOf(p[x.u])), name + ": stage of " + x.u));
  is(all.filter((x) => x.due).map((x) => x.u).sort(), K.dueList().sort(), name + ": thirsty = the school's reviews");
  // --- the layout: everything has its place, inside, on every width
  for (const width of [320, 360, 768, 1280, 1920]) {
    const L = G.layout(G.model(K, hero, clock), width, 780);
    const at = [].concat(...L.beds.map((b) => b.slots));
    const got = at.map((s) => s.it.kind + s.it.u);
    ok(names.every((n) => got.includes(n)), `${name} ${width}: a plant without a place`);
    ok(at.every((s) => s.x > 8 && s.x < width - 8 && s.y > 0 && s.y < L.H), `${name} ${width}: a plant outside`);
    for (let i = 0; i < L.beds.length; i += 1) for (let j = i + 1; j < L.beds.length; j += 1) {
      const a = L.beds[i], b = L.beds[j];
      ok(a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5 || a.y + a.h <= b.y + 0.5 || b.y + b.h <= a.y + 0.5, `${name} ${width}: beds ${i} and ${j} overlap`);
    }
  }
  // --- a round
  const R = G.roundOf(K, hero, clock);
  ok(R.length <= G.ROUND, name + ": round too long");
  ok(new Set(R.map((q) => q.kind + q.u)).size === R.length, name + ": asked twice");
  R.forEach((q) => ok(q.kind === "word" ? q.u in w : K.dueList().includes(q.u), name + ": not learned or not due: " + q.u));
  const due = K.dueList().length;
  ok(R.filter((q) => q.kind !== "word").length >= Math.min(due, G.ROUND - 2), name + ": reviews left out for words");
  const times = R.filter((q) => q.kind !== "word").map((q) => p[q.u].d);
  is(times, times.slice().sort((a, b) => a - b), name + ": longest waiting first");
  G.guestsOf(K, hero, clock);
  is(JSON.stringify(hero), before, name + ": looking writes nothing");
}
hero = {};
is(G.roundOf(K, hero, clock), [], "an empty garden has nothing to water");

// --- the choices: four, the right one among them, no second right one
const MEANS = {};
K.WORDS.forEach((w) => { MEANS[w[0]] = w[1]; });
K.kanjiList().forEach((e) => { MEANS[e[0]] = e[2]; });
const readings = (u, kind) => kind === "kana" ? K.accepts(u) : kind === "word" ? [K.wordRomaji(u)] : K.kanjiList().find((e) => e[0] === u)[4].concat(K.KANJI_OTHER[u] || []);
const things = K.ALL.map((u) => ({ u, kind: "kana" })).concat(K.WORDS.map((w) => ({ u: w[0], kind: "word" })), K.kanjiList().map((e) => ({ u: e[0], kind: "kanji" })));
for (const make of [SAVES.small, SAVES.full]) {
  hero = make();
  for (const q of things) for (let i = 0; i < 4; i += 1) {
    const c = G.plantChoices(K, hero, q, rand);
    ok(c.length === 4 && new Set(c).size === 4 && c.includes(q.u), "plants for " + q.u + ": " + c);
    c.filter((x) => x !== q.u).forEach((x) => {
      ok(!readings(x, q.kind).some((r) => readings(q.u, q.kind).includes(r)), `${x} sounds like ${q.u}`);
      if (q.kind !== "kana") ok(MEANS[x] !== MEANS[q.u], `${x} means the same as ${q.u}`);
    });
    if (q.kind === "word") {
      const s = G.wordChoices(K, hero, q.u, rand);
      ok(s.length === 4 && new Set(s).size === 4 && s.includes(K.wordRomaji(q.u)), "sounds for " + q.u + ": " + s);
      ok(s.filter((x) => K.judgeWord(q.u, x) === "ok").length === 1, "two right sounds for " + q.u + ": " + s);
    } else if (q.kind === "kana") {
      const s = G.soundChoices(K, q.u, rand);
      ok(s.length === 4 && new Set(s).size === 4 && s.filter((x) => K.judge(q.u, x) === "ok").length === 1, "sounds for " + q.u + ": " + s);
    } else {
      const e = K.kanjiList().find((x) => x[0] === q.u), s = G.readChoices(K, q.u, rand);
      ok(s.length === 4 && new Set(s).size === 4 && s.includes(e[1]) && s.filter((x) => readings(q.u, "kanji").includes(x)).length === 1, "readings for " + q.u + ": " + s);
    }
  }
}

// --- the ways to ask
const pic = (u, kind) => kind === "word" ? W.has(u) : kind === "kanji" && W.has(K.kanjiList().find((e) => e[0] === u)[1]);
for (const q of things) {
  const loud = G.waysOf(q, { muted: false, clip: () => true, pic }), mute = G.waysOf(q, { muted: true, clip: () => true, pic });
  ok(mute.length > 0 && !mute.includes("hear"), "muted: " + q.u + " " + mute);
  ok(loud.includes("hear") && !G.waysOf(q, { muted: false, clip: () => false, pic }).includes("hear"), "hearing: " + q.u + " " + loud);
  ok(loud.includes("picture") === pic(q.u, q.kind), "picture: " + q.u);
  loud.forEach((last) => ok(G.wayOf(q, { muted: false, clip: () => true, pic }, last, rand) !== last, "the same way twice: " + q.u));
}

// --- an answer counts as in the school: the same card, the same day's goal, whatever was asked
{
  const one = () => { const h = save(6, 12, 1, 2); return h; };
  hero = one();
  const round = G.roundOf(K, hero, clock);
  ok(round.some((q) => q.kind === "word") && round.some((q) => q.kind === "kana"), "a round mixes words and kana");
  for (const q of round) {
    for (const right of [true, false]) {
      hero = one();
      const was = hero.kana.p[q.u] && { ...hero.kana.p[q.u] }, n = hero.kana.w[q.u] | 0;
      if (q.kind === "word") K.scoreWord(q.u, right, false);
      else K.score(q.u, right);
      if (q.kind === "word") {
        is([hero.kana.w[q.u] | 0, ((hero.kana.wm || {})[q.u]) | 0], right ? [n + 1, 0] : [n, 1], "word " + q.u);
      } else {
        const c = hero.kana.p[q.u];
        is([c.b, c.k, c.r, c.w], right ? [Math.min(5, was.b + 1), 1, was.r + 1, was.w] : [1, 1, was.r, was.w + 1], "card " + q.u);
        ok(K.dueList().includes(q.u) === !right, "thirsty after: " + q.u);
      }
      is((hero.kana.dg || {}).n | 0, right ? 1 : 0, "the goal counts " + q.u + " once");
    }
  }
}

// --- guests: the same all day, only with a garden to visit, Mimo when the goal is met
{
  is(G.guestsOf(K, {}, clock), [], "nobody visits an empty plot");
  hero = SAVES.full();
  const seen = new Set();
  for (let d = 0; d < 60; d += 1) {
    clock = NOON + d * DAY;
    const list = G.guestsOf(K, hero, clock);
    is(G.guestsOf(K, hero, clock + 5 * 3600e3), list, "a guest stays the day");
    ok(list.length === 1, "one guest a day");
    list.forEach((x) => seen.add(x));
  }
  is([...seen].sort(), ["cat", "frog", "heron", "tanuki"], "everybody comes by in two months");
  clock = NOON;
  for (let i = 0; i < K.GOAL; i += 1) K.goalTick();
  ok(G.guestsOf(K, hero, clock).includes("mimo"), "Mimo comes for tea when the goal is met");
  ok(!G.guestsOf(K, hero, clock + DAY).includes("mimo"), "and is gone the next day");
}

// --- the texts: every language says everything
const keys = (o) => Object.keys(o).sort();
for (const l of ["jp", "kr"]) {
  is(keys(G.TEXT[l]), keys(G.TEXT.en), "texts in " + l);
  is(keys(G.TEXT[l].guest), keys(G.TEXT.en.guest), "guests in " + l);
}

if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`garden check: ${checks} checks ok`);
