#!/usr/bin/env node
// The parts of a fight's ink (assets/js/language-hell-ink.js) that need no page: the circle that a
// streak paints, the key word of every Japanese line, the brush's kana, the paper figures, the texts.
// By itself: node tools/language-hell-ink-check.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const JS = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "assets", "js");
const read = (f) => fs.readFileSync(path.join(JS, f), "utf8");
const window = {};
const box = vm.createContext({ window });
for (const f of ["data", "gen", "romaji", "ja-data", "i18n", "ink"]) vm.runInContext(read(`language-hell-${f}.js`), box);
const INK = window.LANGUAGE_HELL_INK, DATA = window.LANGUAGE_HELL_DATA, JA = window.LANGUAGE_HELL_DATA_JA, ROMAJI = window.LANGUAGE_HELL_ROMAJI;
const game = read("language-hell.js");
const bad = [];
let n = 0;
const check = (ok, msg) => { n += 1; if (!ok) bad.push(msg); };

// --- The circle ---
const R = INK.RING;
const lines = (list, r = INK.newRing()) => { const out = list.map((k) => { for (let i = 0; i < (k.slips || 0); i += 1) INK.ringSlip(r); return INK.ringLine(r, !!k.read); }); return { r, out }; };
const many = (k, o = {}) => Array.from({ length: k }, () => o);
{
  const clean = lines(many(R.full + 1));
  check(clean.out.findIndex((o) => o.great) === R.full, "clean lines: the great stroke does not come right after the circle closes");
  check(clean.out[R.full - 1].closed && !clean.out[R.full - 2].closed, "closed is not told on the line that closes the circle");
  check(clean.r.n === 0, "the great stroke does not spend the circle");
  const good = lines(many(R.full, { read: true })).out.findIndex((o) => o.great);
  check(good > 1 && good < R.full, `reading without romaji does not bring the great stroke sooner (line ${good + 1})`);
  const r = INK.newRing();
  r.n = 4;
  check(INK.ringSlip(r) && r.n === 4 - R.slip, "a slip does not take one part");
  check(!INK.ringSlip(r) && r.n === 4 - R.slip, "a second slip in the same line takes another part");
  check(INK.ringLine(r, true).gain === 0 && r.n === 4 - R.slip, "a line with a slip still fills the circle");
  check(INK.ringLine(r, false).gain === R.line, "the line after one with a slip does not count again");
  check(R.slip < R.full / 2, "one slip wipes out half a streak");
  const empty = INK.newRing();
  INK.ringSlip(empty);
  check(empty.n === 0, "a slip takes an empty circle below nothing");
  const full = INK.newRing();
  full.n = R.full;
  INK.ringSlip(full);
  check(!INK.ringLine(full, true).great, "a slip in the line of the great stroke does not hold it back");
  check(lines([{}, { read: true }], full).out[1].great, "after a slip the closed circle does not come back with the next good line");
  // A slip in every line never gets there; one in four still does.
  check(!lines(many(60, { slips: 3 })).out.some((o) => o.great), "a slip in every line still gives a great stroke");
  check(lines(Array.from({ length: 40 }, (_, i) => ({ slips: i % 4 === 3 ? 1 : 0 }))).out.some((o) => o.great), "one slip in four lines never lets the circle close");
}
check(INK.ringHurt(100, 10, false) === 100 - Math.round(10 * R.others) && INK.ringHurt(3, 1, false) === 2, "the great stroke's harm to the others is off");
check(INK.ringHurt(2, 50, true) === 1 && INK.ringHurt(2, 50, false) <= 0, "a boss can fall to a stroke meant for another, or nobody can");
check(R.others <= 1 && R.target >= 1 && R.near <= 4, "the great stroke is out of proportion");

// --- The key word of every Japanese line ---
let all = 0, brushed = 0;
const odd = new Set(), strange = new Set();
for (const pack of Object.values(JA.talks)) for (const list of Object.values(pack)) for (const e of list) {
  const w = INK.keyWord(e.ja);
  all += 1;
  if (!w || w.length > 8 || /[\s。、？！\[\]]/.test(w) || !ROMAJI.displayText(e.ja).replace(/\s/g, "").includes(w)) odd.add(`${e.ja} -> ${w}`);
  for (const ch of w || "") {
    if (/[ぁ-ゖァ-ヺー]/.test(ch)) { brushed += 1; if (!INK.canBrush(ch)) strange.add(ch); }
  }
}
check(all > 300, `only ${all} Japanese lines were read`);
check(!odd.size, `key words that are empty, too long or not in the line: ${[...odd].slice(0, 6).join("; ")}`);
check(!strange.size, `kana the brush cannot write: ${[...strange].join(" ")}`);
check(INK.keyWord("I am a student.") && !/\s/.test(INK.keyWord("I am a student.")), "no key word for an English line");
const every = [];
for (let c = 0x3041; c <= 0x3093; c += 1) every.push(String.fromCharCode(c));
for (let c = 0x30a1; c <= 0x30f3; c += 1) every.push(String.fromCharCode(c));
const cannot = every.filter((ch) => !"ゎゐゑヮヰヱ".includes(ch) && !INK.canBrush(ch));
check(!cannot.length, `kana without strokes: ${cannot.join(" ")}`);
// The names of the bosses and the seals are brushed as well.
const names = window.LANGUAGE_HELL_I18N.names;
for (const m of DATA.monsters.filter((d) => d.boss)) {
  const jp = names[m.id] && names[m.id].jp;
  check(jp && [...jp].every(INK.canBrush), `the name of ${m.id} cannot be brushed`);
}
for (const s of ["よめた", "やった", "ボス"]) check([...s].every(INK.canBrush), `the seal ${s} cannot be brushed`);

// --- Paper figures: one for every kind of monster, each facet at least a triangle ---
const fams = JSON.parse(game.match(/const MON_FAMILY = (\{[\s\S]*?\});/)[1].replace(/([{,]\s*)([a-z]+):/g, '$1"$2":'));
for (const m of DATA.monsters) check(INK.FIGS[INK.FIG_OF[fams[m.id]]], `${m.id} has no paper figure`);
const bosses = DATA.monsters.filter((d) => d.boss).map((d) => INK.FIG_OF[fams[d.id]]);
const others = DATA.monsters.filter((d) => !d.boss).map((d) => INK.FIG_OF[fams[d.id]]);
check(new Set(bosses).size === bosses.length && !bosses.some((f) => others.includes(f)), "a boss shares its paper figure");
for (const [name, facets] of Object.entries(INK.FIGS)) facets.forEach((f, i) => {
  const pts = f.slice(f[1] === "m" ? 2 : 1);
  check(pts.length >= 6 && pts.length % 2 === 0 && pts.every(Number.isFinite), `figure ${name}, facet ${i}: bad points`);
  check(Number.isInteger(f[0]) && f[0] >= 0 && f[0] <= 8, `figure ${name}, facet ${i}: no such tone`);
});
check(INK.SHAPES.length >= 4 && INK.SHAPES.filter((s) => !s.tall).length >= 3, "too few shapes of strokes: they would repeat");

// --- Texts ---
const T = INK.TEXT;
for (const l of ["jp", "kr"]) for (const k of Object.keys(T.en)) check(T[l][k], `no ${l} text for ${k}`);
check(!/[A-Za-z]/.test(T.jp.closed + T.kr.closed), "an ink text is not translated");
for (const t of Object.values(T)) for (const s of Object.values(t)) check(s.length <= 64, `too many words: ${s}`);
check(INK.say("closed", "xx") === T.en.closed, "an unknown language does not fall back to English");

bad.forEach((m) => console.log("FAIL " + m));
console.log(bad.length ? `${bad.length} of ${n} ink checks failed.` : `ok: ${n} ink checks (${all} lines, ${brushed} brushed kana).`);
process.exit(bad.length ? 1 : 0);
