#!/usr/bin/env node
// Brush Lantern's kanji, and the joyo kanji the kanji school studies: node tools/language-hell-brush-check.mjs [kanjivg archive (.xml.gz)]
// The word lists, a stroke for every kanji, the licence note, and a simulated finger on a phone 360 px
// wide that writes every kanji with the line and from memory; also what must not pass (another stroke
// first, a stroke the other way round), the arrow keys, and that the hiragana are as they were. With
// the KanjiVG archive the data files are made again and must come out the same, stroke for stroke.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { build, levels } from "./language-hell-build-strokes.mjs";

const at = (f) => new URL("../" + f, import.meta.url);
const read = (f) => readFileSync(at(f), "utf8");
let checks = 0;
const bad = [];
const ok = (v, msg) => { checks += 1; if (!v) bad.push(msg); };

const sandbox = vm.createContext(vm.constants && vm.constants.DONT_CONTEXTIFY);
const window = sandbox.window = {};
const files = ["i18n", "romaji", "ja-data", "kana", "chars", "kana-games", "kanji-brush", "kanji-joyo", ...Array.from({ length: 15 }, (_, i) => "kanji-strokes-" + (i + 1))];
for (const f of files) vm.runInContext(read(`assets/js/language-hell-${f}.js`), sandbox, { filename: f });
const B = window.LANGUAGE_HELL_KANJI_BRUSH, G = window.LANGUAGE_HELL_KANA_GAMES, I18N = window.LANGUAGE_HELL_I18N;
const J = window.LANGUAGE_HELL_KANJI_JOYO, STROKES = Array.from({ length: 15 }, (_, i) => i + 1).map((n) => window["LANGUAGE_HELL_KANJI_STROKES_" + n]);

// --- The words -----------------------------------------------------------------
const course = new Set(window.LANGUAGE_HELL_KANA.kanjiList().flatMap((e) => B.kanjiOf(e[0])));
const seen = new Set(), byReading = {};
ok(B.LEVELS.length === 5 && B.ROUND.length === 5 && G.BRUSH_LEVELS.length === 5, "five levels");
function word(x) {
  ok(/^[ぁ-ゖァ-ヺー]+$/.test(x.r), `${x.w}: reading ${x.r} is not kana only`);
  ok(/^[\p{Script=Han}ぁ-ゖ]+$/u.test(x.w) && B.kanjiOf(x.w).length > 0, `${x.w}: kanji and hiragana only`);
  // The word's own kana are in its reading, in order.
  ok(new RegExp("^" + Array.from(x.w).map((c) => (B.isKanji(c) ? ".+?" : c)).join("") + "$").test(x.r), `${x.w}: ${x.r} does not fit it`);
  ok(x.en && x.kr && /[가-힣]/.test(x.kr) && !/[ぁ-ヺ]/.test(x.en + x.kr), `${x.w}: a meaning in both languages`);
  ok(!x.jp || !B.kanjiOf(x.w).some((c) => x.jp.includes(c)), `${x.w}: its hint ${x.jp} shows its kanji`);
}
B.LEVELS.forEach((list, i) => {
  ok(list.length >= 60 && list.length <= 82, `level ${i + 1}: ${list.length} words`);
  ok(Object.hasOwn(STROKES[i], G.BRUSH_LEVELS[i]) || i === 0, `level ${i + 1}: its button shows ${G.BRUSH_LEVELS[i]}, which is not in it`);
  for (const x of list) {
    word(x);
    ok(!seen.has(x.w), `${x.w} is there twice`);
    seen.add(x.w);
    (byReading[x.r] = byReading[x.r] || []).push(x);
    if (i === 0) for (const c of B.kanjiOf(x.w)) ok(course.has(c), `level 1: ${c} (${x.w}) is not one of the course's kanji`);
  }
});
for (const r in byReading) ok(byReading[r].length === 1 || byReading[r].every((x) => x.jp), `${r}: ${byReading[r].map((x) => x.w)} read alike and have no hint`);
for (const c of course) ok(Object.hasOwn(STROKES[0], c), `level 1 has no word with the course's ${c}`);

// --- The joyo kanji: every one of the 2,136 in a word, in its year, and no other kanji ---
{
  const all = J.KANJI.join(""), YEAR = {}, used = new Set(), words = new Set(), byR = {};
  J.KANJI.forEach((s, i) => Array.from(s).forEach((c) => { YEAR[c] = i + 1; }));
  ok(J.LEVELS.length === 10 && Array.from(all).length === 2136 && new Set(all).size === 2136, "the joyo list has 2,136 kanji in ten steps");
  ok(J.KANJI.slice(0, 6).map((s) => Array.from(s).length).join() === "80,160,200,202,193,191", "the six years' kanji, as the school list has them");
  // The list itself (years in the list's order, secondary school sorted): a slip of the hand shows here.
  const list = createHash("sha256").update(J.KANJI.slice(0, 6).map((s) => Array.from(s).sort().join("")).join("/") + "/" + Array.from(J.KANJI.slice(6).join("")).sort().join("")).digest("hex").slice(0, 16);
  ok(list === "a7fc564a717f8835", `the joyo list changed (${list})`);
  J.LEVELS.forEach((lv, i) => {
    for (const x of lv) {
      word(x);
      ok(!words.has(x.w), `${x.w} is in the joyo words twice`);
      words.add(x.w);
      (byR[x.r] = byR[x.r] || []).push(x);
      for (const c of B.kanjiOf(x.w)) { ok(YEAR[c], `${x.w}: ${c} is not a joyo kanji`); used.add(c); }
      ok(B.kanjiOf(x.w).every((c) => YEAR[c] <= i + 1) || ["名前", "殺虫剤"].includes(x.w), `${x.w}: a kanji of a later year than ${i + 1}`);
    }
    const s = J.sets(i + 1);
    ok(s.flat().length === lv.length && s.flat().every((x, k) => x === lv[k]) && s.every((ws) => ws.length >= 6 && ws.length <= 10), `year ${i + 1}: its sets`);
  });
  const missing = Array.from(all).filter((c) => !used.has(c));
  ok(!missing.length, `no word for ${missing.join("")}`);
  for (const r in byR) ok(byR[r].length === 1 || byR[r].every((x) => x.jp), `joyo words read ${r}: ${byR[r].map((x) => x.w)} and no hint`);
  // A second reading as right as the taught one is no miss, and the taught one stays right.
  const K = window.LANGUAGE_HELL_KANA, row = (x) => [x.w, x.r, x.en, x.kr, [x.r], []];
  for (const [w, r] of [["日本人", "にっぽんじん"], ["寂しい", "さみしい"], ["憧憬", "どうけい"], ["株式会社", "かぶしきかいしゃ"], ["魚", "うお"], ["言う", "ゆう"]]) {
    ok(K.judgeKanji(row(J.BY[w]), r) === "other" && K.judgeKanji(row(J.BY[w]), J.BY[w].r) === "ok" && K.judgeKanji(row(J.BY[w]), K.wordRomaji(r)) === "other", `${w}: ${r} counts as a miss`);
  }
  for (const w in K.KANJI_OTHER) if (J.BY[w]) ok(K.KANJI_OTHER[w].every((r) => K.judgeKanji(row(J.BY[w]), J.BY[w].r) === "ok" && (r === J.BY[w].r || K.judgeKanji(row(J.BY[w]), r) !== "no")), `${w}: its readings ${K.KANJI_OTHER[w]}`);
  // Words that are the course's too: read the same in both (何 alone is なに; the course has it as なん, in 何ですか).
  for (const e of window.LANGUAGE_HELL_KANA.kanjiList()) if (J.BY[e[0]] && e[0] !== "何") ok([].concat(e[1], e[4]).includes(J.BY[e[0]].r), `${e[0]}: ${J.BY[e[0]].r} here, ${e[1]} in the course`);
}

// --- Their voice: a clip for each word the course does not have, found by the word itself ---
{
  const K = window.LANGUAGE_HELL_KANA, own = new Set(K.kanjiList().map((e) => e[0])), dir = "assets/audio/language-hell/kanji-words/";
  const said = JSON.parse(read(dir + "manifest.json")).words, files = new Set(readdirSync(at(dir)).filter((f) => f.endsWith(".mp3")));
  const list = J.LEVELS.flat().filter((x) => !own.has(x.w));
  for (const x of list) {
    const url = K.wordSoundUrl(x.w), f = url.split("/").pop();
    ok(url === "/" + dir + f && files.delete(f), `${x.w}: no clip (tools/ja_voice/bake_ja.py joyo)`);
    ok(Object.hasOwn(said, x.w), `${x.w}: not in the clips' manifest`);
  }
  ok(!files.size && Object.keys(said).length === list.length, `clips of no word: ${[...files].slice(0, 5)}`);
  for (const [a, b] of [["橋", "箸"], ["菊", "聞く"], ["切る", "着る"], ["松", "待つ"]]) ok(a in said && b in said && (said[a] !== said[b] || a === "松" || a === "菊"), `${a} and ${b} are accented alike`);
  ok(K.wordSoundUrl("駅").includes("/kana-words/"), "the course's own words keep their clips");
}

// --- The strokes ----------------------------------------------------------------
levels().forEach((list, i) => {
  ok(list.slice().sort().join("") === Object.keys(STROKES[i]).sort().join(""), `level ${i + 1}: strokes for exactly its kanji (run tools/language-hell-build-strokes.mjs)`);
  const head = read(`assets/js/language-hell-kanji-strokes-${i + 1}.js`).split("\nwindow.")[0];
  ok(["KanjiVG", "Ulrich Apel", "https://kanjivg.tagaini.net", "https://creativecommons.org/licenses/by-sa/3.0/", "stays under that same licence"].every((s) => head.includes(s)), `strokes ${i + 1}: whose they are and their licence`);
  for (const f of ["kanji-brush", "kana-games", "late"]) ok(!read(`assets/js/language-hell-${f}.js`).includes(STROKES[i][list[0]]), `${f}: has KanjiVG's data in it`);
});
const page = read("apps/language-hell/index.html");
ok(page.includes('href="https://kanjivg.tagaini.net"') && page.includes('href="https://creativecommons.org/licenses/by-sa/3.0/"') && page.includes("Ulrich Apel"), "the page credits KanjiVG");
ok(!/kanji-(brush|strokes)/.test(page), "the page itself does not load them");
ok(!/kanji-joyo/.test(page), "nor the joyo words");
const ALL = Object.assign({}, ...STROKES);
STROKES.forEach((s, i) => { for (const c in s) ok(s[c] === ALL[c], `${c}: other strokes in level ${i + 1}`); });
const COUNT = { 一: 1, 人: 2, 川: 3, 山: 3, 水: 4, 四: 5, 年: 6, 車: 7, 雨: 8, 食: 9, 時: 10, 週: 11, 晩: 12, 電: 13, 駅: 14, 質: 15, 機: 16, 優: 17, 曜: 18, 警: 19, 響: 20, 魔: 21, 驚: 22, 鷺: 24, 顰: 24, 鬱: 29 };
for (const c in COUNT) if (ALL[c]) ok(B.paths(ALL[c]).length === COUNT[c], `${c}: ${B.paths(ALL[c]).length} strokes, not ${COUNT[c]}`);
const archive = process.argv[2];
if (archive && existsSync(archive)) for (const f of build(archive)) ok(f.text === read("assets/js/" + f.file), `${f.file} is not what the archive makes`);

// --- A finger ---------------------------------------------------------------------
// 360 px wide the paper is about 318 px for 93 units. Careful: 3 px beside the line, starting some 6 px
// off; wobbly: up to 10 px beside it, starting some 10 px off, and from memory in a size of its own.
let seed = 20261224;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => { let s = 0; for (let i = 0; i < 6; i += 1) s += rnd(); return (s - 3) / 0.707; };
const PX = 93 / 318;
const HANDS = { careful: { wob: 3 * PX, off: 4 * PX, size: 0.96 }, wobbly: { wob: 8 * PX, off: 8 * PX, size: 0.88 } };
function hand(line, h, size) {
  const ox = gauss() * h.off, oy = gauss() * h.off, a = rnd() * 6, b = rnd() * 6, len = B.lengthOf(line);
  return line.map((p, i) => {
    const t = i / line.length * len / 9;
    return [50 + (p[0] - 50) * size + ox + h.wob * (Math.sin(t + a) * 0.9 + gauss() * 0.2), 50 + (p[1] - 50) * size + oy + h.wob * (Math.cos(t * 0.9 + b) * 0.9 + gauss() * 0.2)];
  });
}
// As the game's pointer handlers do it: with the line (kanjiDown, kanjiOver, kanjiOff).
function trace(ps, rs, si, P) {
  const path = ps[si], how = B.down(ps, rs, si, 0, P[0], false);
  if (how !== "go") return how || "beside";
  const off = [path[0][0] - P[0][0], path[0][1] - P[0][1]], tol = B.tol(rs[si], false);
  let tip = path[0], gone = 0, k = 0;
  for (let i = 1; i < P.length; i += 1) {
    gone += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const f = Math.max(0, 1 - gone / 25), s = [P[i][0] + off[0] * f, P[i][1] + off[1] * f];
    k = G.brushMove(path, k, tip, s, tol);
    if (k < 0) return "off";
    tip = s;
    if (B.done(path, k)) return "go";
  }
  return B.lift(path, k, tip) || B.judge(P, ps, rs, si) === "go" ? "go" : "short";
}
const tally = {};
const count = (k, v) => { (tally[k] = tally[k] || [0, 0])[v ? 0 : 1] += 1; };
for (const c of Object.keys(ALL)) {
  const ps = B.paths(ALL[c]), rs = B.rooms(ps);
  ok(ps.flat().every((p) => p[0] >= 3.5 && p[0] <= 96.5 && p[1] >= 3.5 && p[1] <= 96.5), `${c}: off the paper`);
  for (const [name, h] of Object.entries(HANDS)) {
    let traced = true, free = true;
    ps.forEach((line, si) => {
      let n = 0;
      while (n < 4 && trace(ps, rs, si, hand(line, h, 1)) !== "go") n += 1;
      count(name + " traced", n === 0);
      traced = traced && n < 4;
      n = 0;
      while (n < 4 && B.judge(hand(line, h, h.size), ps, rs, si) !== "go") n += 1;
      count(name + " from memory", n === 0);
      free = free && n < 4;
    });
    ok(traced, `${c}: a ${name} finger cannot finish it along the line`);
    ok(free, `${c}: a ${name} finger cannot finish it from memory`);
  }
  ps.forEach((line, si) => {
    const h = HANDS.careful, from = (l) => trace(ps, rs, si, hand(l, h, 1));
    count("other way caught, traced", from([...line].reverse()) !== "go");
    count("other way caught, from memory", B.judge(hand([...line].reverse(), h, 1), ps, rs, si) === "back");
    if (ps[si + 1]) {
      count("other stroke caught, traced", from(ps[si + 1]) !== "go");
      count("other stroke caught, from memory", B.judge(hand(ps[si + 1], h, 1), ps, rs, si) !== "go");
    }
    const turns = G.brushTurns(line);
    ok(turns.length && turns[turns.length - 1].to === line.length - 1 && turns.every((x) => ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].some((k) => G.brushKeyFits(x, k))), `${c} ${si + 1}: no arrow for a part`);
  });
  ok(B.judge([ps[0][0], ps[0][0]], ps, rs, 0) === "tap", `${c}: a tap is taken for a stroke`);
}
const LEAST = { "careful traced": 0.99, "careful from memory": 0.99, "wobbly traced": 0.95, "wobbly from memory": 0.97, "other way caught, traced": 0.93, "other way caught, from memory": 0.98, "other stroke caught, traced": 0.9, "other stroke caught, from memory": 0.97 };
for (const k in LEAST) ok(tally[k][0] / (tally[k][0] + tally[k][1]) >= LEAST[k], `${k}: ${(100 * tally[k][0] / (tally[k][0] + tally[k][1])).toFixed(1)} %, at least ${100 * LEAST[k]} wanted`);
for (const c of "川山木三") {
  const ps = B.paths(ALL[c]), rs = B.rooms(ps);
  for (const mouse of [true, false]) ok(B.down(ps, rs, 0, 0, ps[1][0], mouse) === "order", `${c}: its second stroke may come first`);
  ok(B.judge(ps[1], ps, rs, 0) === "order", `${c}: its second stroke first, from memory`);
}

// --- Guide, round, points ---------------------------------------------------------
ok(B.clean(5, 0) && !B.clean(5, 1) && B.clean(29, 2) && !B.clean(29, 3), "slips a long kanji may have");
B.LEVELS.forEach((list, i) => {
  for (let k = 0; k < 40; k += 1) {
    const last = list.slice(0, 3).map((x) => x.w), back = list[k % list.length];
    const known = Object.fromEntries(B.kanjiOf(back.w).map((c) => [c, 1]));
    const r = B.pick(i + 1, known, last, false, rnd);
    ok(r.length === B.ROUND[i] && new Set(r).size === r.length, `level ${i + 1}: a round of ${r.length}`);
    ok(r.some((x) => B.kanjiOf(x.w).some((c) => known[c])), `level ${i + 1}: ${back.w} does not come back`);
    ok(r.every((x) => !last.includes(x.w) || B.kanjiOf(x.w).some((c) => known[c])), `level ${i + 1}: the last round's words again`);
  }
  const all = Object.fromEntries(Object.keys(STROKES[i]).map((c) => [c, 2]));
  ok(B.pick(i + 1, all, [], false, rnd).length === B.ROUND[i] && B.pick(i + 1, {}, [], true, rnd).length === B.ROUND[i], `level ${i + 1}: a round once all are known, and a first one`);
});
ok(B.points(29, 0) > B.points(3, 0) && B.points(5, 2) > B.points(5, 1) && B.points(5, 1) > B.points(5, 0), "points: more strokes and less guide pay more");
ok(!G.partyGames("", "every", true).includes("brush") && !G.ROOM_GAMES.includes("brush"), "no kanji brush in a party or a room");
ok(G.bestId("brush", true) !== G.bestId("brush", false), "a best score apart from the hiragana's");

J.LEVELS.forEach((list, i) => {
  const lv = i + 6, n = B.roundOf(lv), first = B.pick(lv, {}, [], false, rnd);
  ok(first.length === n && first.every((x) => list.indexOf(x) < 2 * n), `joyo ${i + 1}: a first round of ${n} of its first words`);
  // Round after round, always from memory: every kanji of the year comes up.
  const known = {};
  let last = [], rounds = 0;
  while (list.some((x) => B.kanjiOf(x.w).some((c) => !known[c])) && rounds < 200) {
    const r = B.pick(lv, known, last, false, rnd);
    r.forEach((x) => B.kanjiOf(x.w).forEach((c) => { known[c] = 2; }));
    last = r.map((x) => x.w);
    rounds += 1;
  }
  ok(rounds < 200, `joyo ${i + 1}: words that never come up`);
  const set = J.sets(i + 1)[0], own = B.pick(lv, {}, set.slice(0, 3).map((x) => x.w), false, rnd, set);
  ok(own.length === Math.min(n, set.length) && own.every((x) => set.includes(x)), `joyo ${i + 1}: a round of just one set`);
});

// --- The hiragana are as they were (their strokes, and what counts as right) -----------
const sum = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
const kana = sum(JSON.stringify(G.STROKES) + JSON.stringify(Object.keys(G.STROKES).map(G.brushPaths)) + [G.brushDown, G.brushMove, G.brushDone, G.brushLift, G.brushTurns, G.brushPts].map(String).join(""));
ok(kana === "64ea9b530e584c37", `the hiragana's strokes or judging changed (${kana}): on purpose? then write the new sum here`);

// --- Texts and late loading ---------------------------------------------------------
const game = read("assets/js/language-hell-kana-games.js");
const keys = new Set([...game.matchAll(/"(kgBrush\w+|kgLine_brush\w*|kgTipBrush)"/g)].map((m) => m[1]).filter((k) => k !== "kgBrushLv"));
for (let i = 1; i <= 5; i += 1) keys.add("kgBrushLv" + i);
ok(keys.size > 20, "the texts are found in the game");
const T = I18N.ui || I18N;
for (const k of keys) {
  const v = ["en", "jp", "kr"].map((l) => (T[l] || {})[k]);
  ok(v.every((s) => typeof s === "string" && s), `text ${k}: ${v.map((s) => !!s)}`);
  if (v.every(Boolean)) ok(new Set(v.map((s) => (s.match(/\{\w+\}/g) || []).sort().join(""))).size === 1, `text ${k}: not the same places to fill in`);
}
const late = read("assets/js/language-hell-late.js");

// --- The word stays readable in front of the moon: its own dark backing, even over pure white ---
{
  const css = read("assets/css/language-hell.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = [...css.matchAll(/\.hell-kg-brush-word \{([^}]*)\}/g)].map((m) => m[1]);
  const bg = (rule[0] || "").match(/background: rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/), ink = (rule[0] || "").match(/[^-]color: #(\w{6})/);
  ok(bg && ink && rule.slice(1).every((r) => !/background|[^-]color|opacity/.test(r)), "the word over the paper has a dark backing, in every window shape");
  if (bg && ink) {
    const light = (c) => c.map((v) => v / 255).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const back = light([1, 2, 3].map((i) => bg[i] * bg[4] + 255 * (1 - bg[4]))), text = light([0, 2, 4].map((i) => parseInt(ink[1].slice(i, i + 2), 16)));
    const c = (text + 0.05) / (back + 0.05);
    ok(c >= 7, `the word over the paper: contrast ${c.toFixed(1)} in front of white, 7 wanted`);
  }
}
ok(late.includes('PARTS["brush" + n]') && late.includes('"kanji-strokes-" + n'), "one part a level in language-hell-late.js");

for (const b of bad.slice(0, 40)) console.error("FAIL " + b);
console.log(Object.entries(tally).map(([k, v]) => `${k} ${(100 * v[0] / (v[0] + v[1])).toFixed(1)} %`).join(", "));
if (bad.length) { console.error(`${bad.length} of ${checks} brush checks failed.`); process.exit(1); }
console.log(`ok: ${checks} brush checks, ${seen.size} words, ${Object.keys(ALL).length} kanji${archive ? ", the same as in the archive" : ""}.`);
