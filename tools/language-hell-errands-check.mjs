#!/usr/bin/env node
// Errands in the English town (assets/js/language-hell-errands.js): every person, place and thing exists
// and can be walked to, every errand can be finished and only by what was asked for, every mistake has its
// answer, broken saves are mended, and ignoring the words means clearly more walking.
// Run: node tools/language-hell-errands-check.mjs [-v]
import fs from "node:fs";
import vm from "node:vm";

const read = (f) => fs.readFileSync(new URL("../assets/js/language-hell-" + f + ".js", import.meta.url), "utf8");
const window = {};
const box = vm.createContext({ window });
for (const f of ["word-pics", "gen", "errands", "i18n"]) vm.runInContext(read(f), box, { filename: f });
const X = window.LANGUAGE_HELL_ERRANDS, P = window.LANGUAGE_HELL_WORD_PICS, G = window.LANGUAGE_HELL_GEN;
const src = read("errands");
let checks = 0;
const bad = [];
const ok = (c, m) => { checks += 1; if (!c) bad.push(m); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// --- The town, walked as the game walks it: nobody walks through people, trees, posts or water.
const T = G.createTown({ school: true, hall: true });
const K = G.KIND;
const people = Object.fromEntries(T.npcs.map((n) => [n.id, [n.x, n.y]]));
const stands = new Set([...T.trees, ...T.flagPosts, [T.sign.x, T.sign.y], ...Object.values(people)].map(String));
const free = (x, y) => [K.floor, K.grass].includes((T.kind[y] || [])[x]) && !stands.has(x + "," + y);
const cache = {};
const field = ([x, y]) => cache[[x, y]] || (cache[[x, y]] = G.bfs(T.kind, x, y, (a, b) => !free(a, b)));
const START = [20, 20];
const beside = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => free(a, b) && field(START)[b][a] >= 0);
const steps = (a, b) => field(a)[b[1]][b[0]];
const door = Object.fromEntries(Object.entries(people).map(([k, p]) => [k, beside(p)[0]]));

// --- Words
const KANA = /[぀-ヿ一-鿿]/, HANGUL = /[가-힣]/;
let lines = 0;
const line = (l, at) => {
  lines += 1;
  ok(Array.isArray(l) && l.length === 3 && l.every((s) => typeof s === "string" && s), at + ": a language is missing");
  if (!Array.isArray(l) || l.length !== 3) return;
  ok(/^[\x20-\x7e]+$/.test(l[0]) && l[0].length <= 90, `${at}: the English has odd signs or is over 90 letters`);
  ok(/[.!?']$/.test(l[0]), at + ": the English does not end");
  ok(KANA.test(l[1]) && !HANGUL.test(l[1]), at + ": Japanese");
  ok(HANGUL.test(l[2]) && !/[぀-ヿ]/.test(l[2]), at + ": Korean");
  for (const s of l[0].split(/[.!?]+/)) ok(s.trim().split(/\s+/).length <= 13, `${at}: a sentence of over 13 words`);
};
for (const [k, t] of Object.entries(X.THINGS)) {
  ok(t.a.length === 3 && (!t.many || t.many.length === 3), k + ": name");
  ok(t.pic ? P.has(t.pic) : src.includes(`"${t.own}":`) || src.includes(`    ${t.own}:`), k + ": no picture");
}
for (const [who, l] of Object.entries(X.NOT_MINE)) {
  ok(!!people[who], "NOT_MINE: nobody called " + who);
  ok(l[0].includes("{A}") && l[1].includes("{a}") && l[2].includes("{a}"), who + ": does not name the thing");
  line(l, "NOT_MINE " + who);
}
for (const id of Object.keys(people)) ok(!!X.NOT_MINE[id], id + " has nothing to say to a wrong thing");
const texts = read("i18n");
for (const k of ["erAgain", "erNextUp", "erMean", "erHear", "erClose", "erYes", "erMore", "erOk"]) ok(texts.split(`      ${k}: "`).length === 4, `i18n: ${k} is not in three languages`);

// --- Each errand
ok(X.ERRANDS.length === 10, `${X.ERRANDS.length} errands`);
ok(new Set(X.ERRANDS.map((e) => e.id)).size === X.ERRANDS.length, "two errands share an id");
const FX = new Set([...src.matchAll(/id === "(\w+)"/g)].map((m) => m[1]).concat(["sword", "cat", "hide", "hat", "dinner"]));
const report = [];
X.ERRANDS.forEach((E, n) => {
  const at = E.id;
  const list = X.goods(E).map((g) => g[0]);
  ok(!!people[E.from], at + ": nobody called " + E.from);
  for (const k of list) ok(!!X.THINGS[k], `${at}: no thing ${k}`);
  line(E.ask, at + " ask");
  if (n < X.ERRANDS.length - 1) {
    line(E.next, at + " next");
    // The hint names the one who asks next, as the town does.
    const name = { inn: "innkeeper" }[X.ERRANDS[n + 1].from] || X.ERRANDS[n + 1].from;
    ok(E.next[0].toLowerCase().includes(name), `${at}: the hint does not name the ${name}`);
  } else ok(E.next === null, at + ": the last one points on");
  for (const [k, l] of Object.entries(E.no || {})) line(l, `${at} no ${k}`);
  for (const l of [...(E.few || []), E.many, E.eaten, E.again].filter(Boolean)) line(l, at);
  for (const [who, l, fx] of [...E.done, ...Object.values(E.part || {})]) {
    ok(!!people[who], `${at}: nobody called ${who} at the end`);
    line(l, at + " done");
    if (fx) ok(FX.has(fx), `${at}: no effect ${fx}`);
  }
  // Things and places: free ground that can be walked to, each its own, nothing under a click for a person.
  const spots = [...(E.things || []).map((t) => [t[1], t[2], t[0]]), ...(E.spots || [])];
  for (const [x, y, k] of spots) {
    ok(free(x, y) && steps(START, [x, y]) >= 0, `${at}: ${k} at ${x},${y} cannot be walked to`);
    if (E.id !== "party") ok(!T.npcs.some((p) => p.x === x && p.y === y), `${at}: ${k} stands on a person`);
  }
  ok(new Set(spots.map((s) => s[0] + "," + s[1])).size === spots.length, at + ": two things on one tile");
  ok(!(E.things || []).some((t) => t[1] === START[0] && t[2] === START[1]), at + ": a thing under the hero's feet");

  // Only what was asked for ends it; every other handful has its answer.
  if (E.want) {
    const max = E.max || list.length;
    let right = 0;
    for (let m = 1; m < 1 << list.length; m += 1) {
      const hand = list.filter((k, i) => m >> i & 1);
      if (hand.length > max) continue;
      const c = X.compare(E, hand);
      const want = Object.entries(E.want).flatMap(([k, q]) => Array(q).fill(k)).sort();
      if (c.is === "ok") { right += 1; ok(same([...hand].sort(), want), `${at}: ended by ${hand}`); }
      if (c.is === "thing") ok(!!(E.no && E.no[c.thing]), `${at}: no answer to ${c.thing}`);
      if (c.is === "few") ok(!!E.few, `${at}: no answer to too few`);
      if (c.is === "many") ok(!!E.many, `${at}: no answer to too many`);
    }
    ok(right > 0, at + ": cannot be finished with what there is");
    if (E.to) ok(!!people[E.to], at + ": nobody called " + E.to);
    if (E.spots) {
      ok(E.spots.filter((s) => s[3]).length === 1, at + ": not one right place");
      for (const s of E.spots) ok(s[3] || !!E.no[s[2]], `${at}: no answer at ${s[2]}`);
    }
  } else for (const k of list) ok(!!people[E.each[k]] && !!E.part[k] && E.part[k][0] === E.each[k] && !!E.no[k], `${at}: ${k}`);

  // How far one walks who understands, and one who tries everything in a random order (mean of many).
  // The second knows who asked, sees all things, and brings things to the asker (or tries people or places).
  const from = door[E.from];
  const walk = (stops) => { let d = 0, p = from; for (const s of stops) { d += steps(p, s); p = s; } return d; };
  let seed = 7;
  const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mean = (f) => { let s = 0; for (let i = 0; i < 400; i += 1) s += f(); return s / 400; };
  const upTo = (a, good) => a.slice(0, a.findIndex(good) + 1);
  const others = Object.keys(people).filter((k) => k !== E.from);
  const spot = (t) => [t[1], t[2]];
  let sharp, blind;
  if (E.each) {
    const go = Object.values(E.each);
    sharp = Math.min(walk(go.map((w) => door[w])), walk([...go].reverse().map((w) => door[w])));
    // Offers either letter to everyone: a wrong choice at the right person means coming back.
    blind = mean(() => { let o = mix(others); const need = new Set(go); const out = []; while (need.size) { for (const w of o) { if (!need.size) break; out.push(door[w]); if (need.has(w) && rnd() < 0.5) need.delete(w); } } return walk(out); });
  } else if (E.hold && E.to) {
    sharp = walk([door[E.to]]);
    blind = mean(() => walk(upTo(mix(others), (w) => w === E.to).map((w) => door[w])));
  } else if (E.hold) {
    sharp = walk([E.spots.find((s) => s[3])]);
    blind = mean(() => walk(upTo(mix(E.spots), (s) => s[3])));
  } else {
    const end = E.to ? door[E.to] : E.spots[0].slice(0, 2);
    const need = Object.values(E.want).reduce((a, b) => a + b);
    const near = (a) => { const l = a.slice(), out = []; let p = from; while (l.length) { l.sort((u, v) => steps(p, spot(u)) - steps(p, spot(v))); p = spot(l[0]); out.push(l.shift()); } return out; };
    const pick = Object.entries(E.want).flatMap(([k, q]) => near(E.things.filter((t) => t[0] === k)).slice(0, q));
    sharp = walk([...near(pick).map(spot), end]);
    blind = mean(() => { const out = []; for (let i = 0; i < 300; i += 1) { const q = need === 1 ? 1 : 1 + Math.floor(rnd() * E.max); const h = need === 1 ? [] : mix(E.things).slice(0, q); if (need === 1) return walk(upTo(mix(E.things), (t) => E.want[t[0]]).flatMap((t) => [spot(t), end])); out.push(...near(h).map(spot), end); if (X.compare(E, h.map((t) => t[0])).is === "ok") break; } return walk(out); });
  }
  report.push([at, sharp, Math.round(blind), blind / sharp]);
  ok(sharp > 0 && blind / sharp >= 1.7, `${at}: trying everything is only ${(blind / sharp).toFixed(1)} times the walk (want 1.7)`);
});
if (process.argv.includes("-v")) for (const r of report) console.log(r[0].padEnd(10), "understood:", String(r[1]).padStart(3), "tiles   guessing:", String(r[2]).padStart(4), "  x" + r[3].toFixed(1));

// The cake can reach the scribe without passing the smith, and the shortest way does pass near.
const cake = X.ERRANDS.find((e) => e.keepAway);
const shy = people[cake.keepAway];
const round = G.bfs(T.kind, ...door[cake.from], (x, y) => !free(x, y) || Math.max(Math.abs(x - shy[0]), Math.abs(y - shy[1])) <= 2);
ok(beside(people[cake.to]).some(([x, y]) => round[y][x] > 0), "cake: no way round the smith");
ok(Math.max(Math.abs(door[cake.from][0] - shy[0]), Math.abs(door[cake.from][1] - shy[1])) > 3, "cake: the smith is too near the start");

// --- Saves
const clean = { n: 0, on: 0, h: [], g: [] };
for (const r of [undefined, null, 5, "x", [], {}, { n: -1 }, { n: "2" }, { on: 1, n: 1.5, h: "a" }]) { const t = X.tidy(r); ok(t.n === 0 && Array.isArray(t.h) && Array.isArray(t.g), "a broken save: " + JSON.stringify(r)); }
ok(same(X.tidy(undefined), clean), "an old save without errands");
ok(X.tidy({ n: 99, on: 1 }).n === 10 && !X.tidy({ n: 99, on: 1 }).on, "a save past the end");
ok(same(X.tidy({ n: 3, on: 1, h: [0, 0, 2, 9, -1, "1"], g: [] }).h, [0, 2]), "things in hand twice or unknown");
ok(same(X.tidy({ n: 1, on: 1, h: [0, 1, 2] }).h, [0]), "more in hand than can be carried");
ok(same(X.tidy({ n: 7, on: 1, h: [0, 1], g: [0] }), { n: 7, on: 1, h: [1], g: [0] }), "a letter delivered and still in hand");
ok(X.tidy({ n: 7, on: 1, h: [], g: [0, 1] }).g.length === 0, "both letters delivered and no end");

for (const b of bad) console.error("FAIL " + b);
if (bad.length) { console.error(`${bad.length} of ${checks} errand checks failed.`); process.exit(1); }
console.log(`ok: ${checks} errand checks (${X.ERRANDS.length} errands, ${lines} lines).`);
