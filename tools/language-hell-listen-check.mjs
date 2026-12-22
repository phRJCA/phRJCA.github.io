// Listen & Look (assets/js/language-hell-kana-games.js): every word it asks has a baked clip that is on
// disk and a drawing, no two pictures on a question could both be the answer, it gets harder with the
// streak, and it stays out of the kanji kind, the rooms, the English hall and a muted party.
// Run: node tools/language-hell-listen-check.mjs
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const at = (f) => new URL("../" + f, import.meta.url);
const window = {};
const box = vm.createContext({ window });
const run = (f) => vm.runInContext(readFileSync(at(`assets/js/language-hell-${f}.js`), "utf8"), box, { filename: f });
["data", "gen", "i18n", "romaji", "ja-data", "kana", "chars", "kana-games"].forEach(run);
const K = window.LANGUAGE_HELL_KANA, G = window.LANGUAGE_HELL_KANA_GAMES;
const words = JSON.parse(readFileSync(at("assets/audio/language-hell/kana-words/manifest.json"), "utf8")).words;
const baked = (u) => { const m = /kana-words\/([^/]+)\.mp3$/.exec(u || ""); return !!m && Object.hasOwn(words, m[1]); };
let checks = 0;
const bad = [];
const ok = (v, msg) => { checks += 1; if (!v) bad.push(msg); };

ok(G.withClips(baked, () => G.listenSet()).length === 0, "words without the drawings loaded");
run("word-pics");
const P = window.LANGUAGE_HELL_WORD_PICS;
ok(G.listenSet().length === 0 && !G.firstQ("listen", "both", true), "words without a clip");
G.withClips(baked, () => {
  const set = G.listenSet();
  ok(set.length >= 90, `only ${set.length} words`);
  for (const x of set) {
    ok(P.has(x.w) && K.WORDS.some((w) => w[0] === x.w), `${x.w}: no drawing or not a practice word`);
    ok(existsSync(at(x.url.slice(1))), `${x.w}: no file ${x.url}`);
    ok(x.svg.includes('aria-hidden="true"') && x.en && x.kr && x.rom, `${x.w}: drawing read out, or no meaning`);
  }
  const by = (w) => set.find((x) => x.w === w);
  for (const [a, b] of [["すし", "スシ"], ["つくえ", "デスク"], ["ぎゅうにゅう", "ミルク"], ["はは", "かぞく"], ["ひと", "いしゃ"], ["うみ", "ふね"]]) ok(G.samePic(by(a), by(b)), `${a} and ${b} on one question`);
  ok(!G.samePic(by("ねこ"), by("いぬ")), "a cat is not a dog");
  ok(G.soundsLike("kitte", "kippu") > G.soundsLike("kitte", "yama") && G.soundsLike("neko", "neko") === 1, "which words sound alike");

  const mean = [];
  for (const near of [0, 1, 2, 3]) for (const n of near === 3 ? [4] : [3, 4]) {
    let sum = 0, recent = [];
    for (let i = 0; i < 1500; i += 1) {
      const q = G.listenQ(set, recent, n, near);
      ok(q && q.choices.length === n && q.choices[q.right].url === q.url && !recent.includes(q.choices[q.right].w), `bad question (near ${near}, ${n})`);
      if (!q) break;
      ok(q.choices.every((a, j) => q.choices.every((b, k) => j === k || !G.samePic(a, b))), `two that fit: ${q.choices.map((c) => c.w)}`);
      q.choices.forEach((c, j) => { if (j !== q.right) sum += G.soundsLike(q.choices[q.right].rom, c.rom) / (n - 1); });
      recent = recent.concat(q.choices[q.right].w).slice(-12);
    }
    if (n === 4) mean.push(sum / 1500);
  }
  ok(mean.every((v, i) => !i || v > mean[i - 1] + 0.05), `the others should sound more alike each step: ${mean.map((v) => v.toFixed(2))}`);
  for (const x of set) ok(!!G.listenQ([x, ...set.filter((y) => y !== x)], set.filter((y) => y !== x).map((y) => y.w), 4, 3), `${x.w}: cannot be asked`);

  // Every word is in play with nothing learned; never as kanji, in a room or in the English hall.
  ok(!!G.firstQ("listen", "hira", false) && !G.firstQ("listen", "both", true, true), "a beginner can play it, the kanji kind has none");
  ok(G.partyGames("both", true).includes("listen") && !G.partyGames("", "every", true).includes("listen"), "in the kana party only");
  G.withSource({ lang: "en", ALL: [] }, () => ok(!G.firstQ("listen", "both", true), "offered in the English hall"));
});
ok(G.GAMES.includes("listen") && G.NEW_GAMES.includes("listen") && !G.ROOM_GAMES.includes("listen") && !G.KANJI_GAMES.includes("listen"), "its lists");
ok(G.listenCount(0) === 3 && G.listenCount(99) === 4 && G.listenNear(0) === 0 && G.listenNear(99) === 3 && G.listenMs(0) > G.listenMs(10) && G.listenMs(999) === 3000, "harder with the streak");

const text = readFileSync(at("assets/js/language-hell-i18n.js"), "utf8");
for (const k of ["kgLine_listen", "kgTipListen", ...["Name", "How", "Pick", "PickTouch", "Result", "Mixed", "Load", "Lost"].map((x) => "kgListen" + x)]) ok(text.split(`      ${k}: "`).length === 4, `${k}: not in all three languages`);

if (bad.length) {
  console.error([...new Set(bad)].slice(0, 30).join("\n"));
  process.exit(1);
}
console.log(`language-hell-listen-check: ${checks} checks passed`);
