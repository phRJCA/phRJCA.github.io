#!/usr/bin/env node
// The Literal Genie (assets/js/language-hell-traps.js): every trap has its words, texts and drawings,
// no word means two things, and a round can always be played.
// Run: node tools/language-hell-traps-check.mjs
import fs from "node:fs";
import vm from "node:vm";

const read = (f) => fs.readFileSync(new URL("../assets/js/language-hell-" + f + ".js", import.meta.url), "utf8");
const window = {};
const box = vm.createContext({ window });
for (const f of ["word-pics", "traps-pics", "traps", "i18n"]) vm.runInContext(read(f), box, { filename: f });
const T = window.LANGUAGE_HELL_TRAPS, D = window.LANGUAGE_HELL_TRAPS_PICS, P = window.LANGUAGE_HELL_WORD_PICS;
const bad = [];
let checks = 0;
const ok = (c, m) => { checks += 1; if (!c) bad.push(m); };
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");
const KANA = /[぀-ヿ一-鿿]/, HANGUL = /[가-힣]/, ACTS = ["drop", "walk", "roll", "hop", "fly", "pop"];

ok(T.JA.length === 24, `Japanese list: ${T.JA.length} traps, not 24`);
ok(T.KO.length >= 16, `Korean list: ${T.KO.length} traps, fewer than 16`);
const used = new Set(["genie", "lamp"]);
for (const [name, list, own, script] of [["ja", T.JA, "jp", KANA], ["ko", T.KO, "kr", HANGUL]]) {
  const says = new Map();
  for (const x of list) {
    const at = `${name} ${x.k}: `;
    ok(script.test(x.k) && /^[a-zāīūēō -]+$/.test(x.r), at + "loan word or romaji");
    ok(ACTS.includes(x.act) && x.say && x.say.length <= 34 && !/[^\x20-\x7e]/.test(x.say), at + "act or what it says");
    ok(x.line.en && x.line.en.length <= 64 && x.line[own] && script.test(x.line[own]) && x.line[own].length <= 40, at + "line missing or too long");
    ok(!x.real || script.test(x.real[0]) && (own === "kr" || /^[a-zāīūēō -]+$/.test(x.real[1])), at + "name of the English thing");
    for (const w of [x.en, x.bad]) ok(w.length <= 16, at + `"${w}" is too long for a tile`);
    for (const o of [T.good(x), T.silly(x)]) { used.add(o.id); ok(/^<svg.*<\/svg>$/s.test(T.draw(o.id)), at + "no drawing " + o.id); }
    // A word may be right for one trap only, and never right for one and wrong for another.
    for (const w of [x.en, x.uk, ...(x.alt || [])].filter(Boolean)) {
      ok(!says.has(norm(w)) || says.get(norm(w)) === x, at + `"${w}" is another trap's word too`);
      says.set(norm(w), x);
      const h = T.hear(list, w);
      ok(h && h.exact && h.thing.id === T.good(x).id, at + `the genie takes "${w}" for something else`);
    }
    ok(!says.has(norm(x.bad)), at + `"${x.bad}" is a right word too`);
    const h = T.hear(list, x.bad.toUpperCase());
    ok(h && h.thing.bad && h.thing.x === x, at + `"${x.bad}" does not bring its double`);
  }
  for (const x of list) ok(!says.has(norm(x.bad)), `${name} ${x.k}: "${x.bad}" is right for ${says.get(norm(x.bad))?.k}`);
  ok(list.filter((x) => x.real).length >= 5, name + ": too few English things a guest can want");
  // Tiles: four different words and drawings, the wanted one and its double always among them.
  for (const x of list) for (const want of [T.good(x), T.silly(x)]) for (let i = 0; i < 40; i += 1) {
    const c = T.choices(list, want);
    ok(c.length === 4 && new Set(c.map((o) => o.id)).size === 4 && new Set(c.map((o) => norm(o.w))).size === 4 && c.some((o) => o.w === x.en) && c.some((o) => o.w === x.bad), `${name} ${x.k}: tiles ${c.map((o) => o.w)}`);
  }
  const old = new Set(list.slice(0, 10));
  const r = T.pickRound(list, (x) => (old.has(x) ? 3 : 0), 5);
  ok(r.length === 5 && new Set(r).size === 5 && !r.some((x) => old.has(x)), name + ": a round does not start with what is still to find");
}
for (const id of D.all) {
  ok(used.has(id), "drawing nobody uses: " + id);
  ok(!/NaN|undefined|<text| id=/.test(D.svg(id)), "drawing broken: " + id);
}
for (const g of D.GUESTS) ok(new Set(["wait", "wow", "yay"].map((m) => D.guest(g, m))).size === 3 && !/NaN|undefined/.test(D.guest(g, "wow")), "guest " + g);
// The genie also knows the word school's things; a slip in a long word is heard, in a short one not.
ok(P.all.every((k) => T.hear(T.JA, P.get(k, "en").name)), "a pictured word the genie does not know");
ok(T.hear(T.JA, "apartmant")?.thing.w === "apartment" && !T.hear(T.JA, "apartmant").exact && T.hear(T.JA, "strolelr")?.thing.w === "stroller", "a small slip is not heard");
ok(!T.hear(T.JA, "cot") && !T.hear(T.JA, "") && !T.hear(T.JA, "マンション") && !T.hear(T.JA, "xyzzyx"), "the genie hears what was not said");
// The page's texts in all three languages.
const src = read("traps") + read("party");
const keys = [...new Set([...src.matchAll(/\bt\([^)]*?"(tr[A-Z]\w+)"/g)].map((m) => m[1]).concat("trFull", "trDone"))];
const i18n = read("i18n");
for (const k of keys) ok(i18n.split(`      ${k}: "`).length === 4, `text ${k} is not there three times`);
for (const m of i18n.matchAll(/^      (tr[A-Z]\w+): "/gm)) ok(keys.includes(m[1]), "text nobody uses: " + m[1]);

for (const b of bad.slice(0, 30)) console.error("FAIL " + b);
if (bad.length) { console.error(`${bad.length} of ${checks} Katakana trap checks failed.`); process.exit(1); }
console.log(`ok: ${checks} Katakana trap checks.`);
