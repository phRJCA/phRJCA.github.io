// The daily goal and the progress page's counting: the school's own counter (goalTick) driven on a
// fake clock, the page's reading of it (goalOf), and that fights and the word school feed it.
// Run: node tools/language-hell-progress-check.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL("../assets/js/" + f, import.meta.url), "utf8");
let clock = new Date(2026, 11, 20, 12, 0).getTime();
class FakeDate extends Date {
  constructor(...a) { super(...(a.length ? a : [clock])); }
  static now() { return clock; }
}
const window = {};
const document = { getElementById: () => null };
const sandbox = vm.createContext({ window, document, Date: FakeDate });
for (const f of ["language-hell-data.js", "language-hell-romaji.js", "language-hell-ja-data.js", "language-hell-kana.js", "language-hell-progress.js"]) {
  vm.runInContext(read(f), sandbox, { filename: f });
}
const K = window.LANGUAGE_HELL_KANA;
const P = window.LANGUAGE_HELL_PROGRESS;

let checks = 0;
const bad = [];
const is = (got, want, msg) => { checks += 1; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(msg + ": " + JSON.stringify(got) + " != " + JSON.stringify(want)); };

let hero = {};
K.init({ hero: () => hero, t: (k) => k });
const view = () => P.goalOf(hero, K.dayKey(clock), K.dayKey(clock, 1), K.GOAL);
const tick = (n) => { for (let i = 0; i < n; i += 1) K.goalTick(); };
const day = () => { clock += 24 * 3600e3; };
const M = K.GOAL;

is(view(), { n: 0, m: M, s: 0, done: false }, "a new hero");
is(hero, {}, "reading the goal writes nothing");
hero = { kana: { v: 2, u: 3, p: { "あ": { b: 2, k: 1 } } } };
const old = JSON.stringify(hero);
view();
is(JSON.stringify(hero), old, "an old save is only read");

tick(M - 1);
is(view(), { n: M - 1, m: M, s: 0, done: false }, "one short");
tick(1);
is(view(), { n: M, m: M, s: 1, done: true }, "reached");
tick(7);
is(view(), { n: M, m: M, s: 1, done: true }, "more on the same day adds no day");
day();
is(view(), { n: 0, m: M, s: 1, done: false }, "next morning: empty ring, streak kept");
tick(M);
is(view(), { n: M, m: M, s: 2, done: true }, "second day");
day();
tick(3);
day();
is(view(), { n: 0, m: M, s: 0, done: false }, "a missed goal just shows nothing");
tick(M);
is(view(), { n: M, m: M, s: 1, done: true }, "and starts over");
is(Object.keys(hero.kana.dg).sort(), ["d", "l", "n", "s"], "the saved shape is the school's");

is([P.cardLevel(undefined), P.cardLevel({ b: 1, k: 0 }), P.cardLevel({ b: 2, k: 1 }), P.cardLevel({ b: 4, k: 1 })], [0, 1, 2, 3], "card levels");
is([P.countLevel(undefined), P.countLevel(1), P.countLevel(3), P.countLevel(9)], [0, 1, 2, 3], "count levels");

const game = read("language-hell.js");
is(/if \(!e\.n\) \{[^}]*KANA\.goalTick\(\)/.test(game), true, "a newly beaten line counts");
is(/if \(!q\.missed && [^\n]*goalTick\(\)/.test(read("language-hell-words.js")), true, "a word school answer counts");

if (bad.length) { console.log(bad.join("\n")); console.log("FAILED " + bad.length + " of " + checks); process.exit(1); }
console.log("OK " + checks + " checks");
