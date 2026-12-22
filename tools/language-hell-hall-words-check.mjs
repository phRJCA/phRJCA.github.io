// The games hall with the word school's words (language-hell-party.js, language-hell-words.js playWords and
// played, language-hell-kana-games.js): which words come up, what an answer does to the school's review, and
// that Listen & Look, Pair Up, Picture Rain and Fill the Gap can always ask something with one right answer.
// Run: node tools/language-hell-hall-words-check.mjs
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const at = (f) => new URL("../" + f, import.meta.url);
const window = {};
const box = vm.createContext({ window });
["word-pics", "data", "gen", "i18n", "romaji", "ja-data", "kana", "chars", "words", "party", "kana-games"].forEach((f) => vm.runInContext(readFileSync(at(`assets/js/language-hell-${f}.js`), "utf8"), box, { filename: f }));
const W = window.LANGUAGE_HELL_WORDS, H = window.LANGUAGE_HELL_PARTY, G = window.LANGUAGE_HELL_KANA_GAMES, ui = window.LANGUAGE_HELL_I18N;
let checks = 0;
const bad = [];
const ok = (v, m) => { checks += 1; if (!v) bad.push(m); };
const ALL = Object.keys(W.WORD), DAY = 864e5;
let hero = null;
W.init({ hero: () => hero, lang: () => "jp", t: (k) => k });
const learner = (words, more = {}) => { hero = { kana: { v: 1, u: 0, p: {}, en: { sch: { l: 0, p: Object.fromEntries(words.map((w) => [w, { b: 3, d: Date.now() + DAY, k: 1, s: 1, ...more[w] }])) } } } }; };
const save = () => JSON.stringify(hero);

// --- Which words
hero = null;
ok(W.playWords().length === 10, "no hero yet: easy words");
for (const [name, words] of [["new", []], ["three", ALL.slice(0, 3)], ["people only", W.LESSONS.find((l) => l.id === "people").words], ["middle", ALL.slice(0, 12)], ["full", ALL]]) {
  learner(words);
  const before = save();
  const got = W.playWords();
  ok(save() === before, `${name}: looking up the words changed the save`);
  ok(words.every((w) => got.some((x) => x.w === w && x.own && x.known)), `${name}: a learned word is missing`);
  ok(new Set(got.map((x) => x.w)).size === got.length && got.every((x) => W.WORD[x.w] && x.wt >= 1), `${name}: a word twice, or unknown`);
  ok(words.length >= 12 ? got.length === words.length : got.length >= 10 && got.filter((x) => !x.own).length <= 10, `${name}: ${got.length} words`);
}
learner(ALL.slice(0, 12), { cat: { m: 3 }, dog: { d: 1 } });
const wt = Object.fromEntries(W.playWords().map((x) => [x.w, x.wt]));
ok(wt.cat > wt.dog && wt.dog > wt.fish, `missed most, then due, then the rest: ${wt.cat} ${wt.dog} ${wt.fish}`);
{
  const n = {};
  for (let i = 0; i < 6000; i += 1) { const x = G.drawOne(W.playWords(), Math.random); n[x.w] = (n[x.w] || 0) + 1; }
  ok(n.cat > 4 * n.fish && Object.keys(n).length === 12, `a missed word should come up more, the others still: ${n.cat} ${n.fish}`);
}

// --- What an answer does: never a box, "learned", or a review put off.
learner(ALL.slice(0, 12), { cat: { m: 2 } });
const cat = hero.kana.en.sch.p.cat, was = { ...cat };
W.played("cat", "right");
ok(cat.m === 1 && cat.b === was.b && cat.k === was.k && cat.d === was.d, "a right answer only makes a missed word rarer");
W.played("cat", "late");
ok(cat.m === 2 && cat.b === was.b && cat.d === was.d, "time running out only makes it come up more");
W.played("cat", "miss");
ok(cat.m === 3 && cat.b === was.b && cat.k === 1 && cat.d <= Date.now(), "a wrong pick brings the review to now, and takes nothing away");
W.played("cat", "miss");
ok(cat.m === 3, "missed lately stops at 3");
{
  const p = W.progress ? W.progress() : null, before = save();
  W.played("piano", "right");
  W.played("nothing", "miss");
  ok(save() === before, "a right answer to a new word, or no word at all, leaves no trace");
  W.played("piano", "miss");
  ok(!W.learned("piano") && !hero.kana.en.sch.p.piano.s, "a game does not introduce a school word");
  W.grade("cat", "right");
  ok(cat.m === 2 && cat.b === was.b + 1, "the school's right answer counts too");
}

// --- The games
box.document = { getElementById: () => null };
const I = ui.gloss;
for (const l of ["en", "jp", "kr"]) for (const [name, words] of [["new", []], ["people only", W.LESSONS.find((x) => x.id === "people").words], ["town only", W.LESSONS.find((x) => x.id === "town").words], ["middle", ALL.slice(0, 12)], ["old school", ALL.slice(0, 72)], ["doing words only", W.LESSONS.find((x) => x.id === "daily").words], ["feelings only", W.LESSONS.find((x) => x.id === "feel").words], ["new half", ALL.slice(72)], ["full", ALL]]) {
  const host = { hero: () => hero, lang: () => l, t: (k) => k };
  W.init(host);
  H.init(host);
  learner(words);
  const src = H.source(H.build(window.LANGUAGE_HELL_DATA, I), () => l, () => null);
  const who = `${name} (${l})`;
  G.withSource(src, () => {
    ok(G.offered(false)[0] === "listen", `${who}: Listen & Look comes first`);
    ok(G.WORD_GAMES.every((g) => G.offered(false).includes(g)) && G.partyGames("both", true).includes("listen"), `${who}: a game is missing`);
    const set = G.schoolSet();
    ok(set.length >= 8, `${who}: ${set.length} words`);
    for (const x of set) {
      ok(existsSync(at(x.url.slice(1))) && x.svg.includes("<svg") && src.soundUrl(x.w) === x.url, `${who} ${x.w}: no clip or picture`);
      ok(l === "en" ? x.mean === "" : !!x.mean, `${who} ${x.w}: meaning`);
    }
    // Listen & Look: every step of the streak, one right picture, no two that could both be it.
    let recent = [];
    for (let i = 0; i < 400; i += 1) {
      const streak = i % 14;
      const q = G.listenQ(set, recent, G.listenCount(streak), G.listenNear(streak));
      ok(q && q.choices.length === G.listenCount(streak) && q.choices[q.right].url === q.url, `${who}: no listening question at streak ${streak}`);
      if (!q) break;
      ok(q.choices.every((a, j) => q.choices.every((b, k) => j === k || !G.samePic(a, b))), `${who}: two that fit: ${q.choices.map((c) => c.w)}`);
      recent = recent.concat(q.choices[q.right].w).slice(-Math.min(12, set.length >> 1));
    }
    for (const x of set) ok(G.listenQ(set, set.map((y) => y.w), 3, 0, null, x.w)?.url === x.url, `${who} ${x.w}: cannot come back after a miss`);
    // Pair Up: full boards, no picture that could be another card's.
    let last = null;
    for (let i = 0; i < 60; i += 1) {
      const cards = G.pairsDeal(G.pairsWords(set), 6, last);
      const keys = [...new Set(cards.map((c) => c.key))];
      ok(cards.length === 12 && keys.length === 6 && cards.filter((c) => c.svg).length === 6, `${who}: a board of ${cards.length} cards`);
      ok(keys.every((a) => keys.every((b) => a === b || !W.alike(a, b))), `${who}: alike on one board: ${keys}`);
      last = cards.map((c) => c.key);
    }
    // Fill the Gap: the letters put back spell the word, no choice twice; hard letters are asked.
    for (const x of set) for (let i = 0; i < 12; i += 1) {
      const n = 2 + (i % 2), q = H.letterGap(x, n);
      ok(q && q.toks.join("") === x.w && q.toks[q.i] === q.u && q.choices.length === n && new Set(q.choices).size === n && q.choices.includes(q.u), `${who} ${x.w}: gap ${JSON.stringify(q)}`);
    }
    ok(src.soundUrl("Hi.") === "" && src.schoolWord("Hi.") === null, `${who}: a phrase taken for a school word`);
  });
}
ok(H.graphs("ship").join() === "sh,i,p" && H.graphs("bus").join() === "b,u,s", "letters in twos");
ok(H.MIX.r.includes("l") && H.MIX.l.includes("r") && H.MIX.b.includes("v") && H.MIX.th.includes("s"), "the pairs Japanese ears mix up");
for (const [k, v] of Object.entries(H.MIX)) ok(!v.includes(k) && v.length >= 2, `${k}: its own wrong choice`);

// --- Its texts, in all three languages
for (const l of ["en", "jp", "kr"]) for (const k of ["pgKind", "pgKindWords", "pgKindPhrases", "pgPicture", "pgWordsMine", "pgWordsMixed", "pgWordsEasy", "pgWordsMissed", "pgListenHow", "pgRainWordsName", "pgGapWordsSay", "pgGapWordsPick", "pgGapWordsPickTouch", ...["Pairs", "Rain", "Gap"].flatMap((g) => [`pg${g}WordsHow`, `pgTip${g}Words`])]) ok(!!ui.ui[l][k], `${l}: no text for ${k}`);

if (bad.length) {
  console.error([...new Set(bad)].slice(0, 30).join("\n"));
  process.exit(1);
}
console.log(`language-hell-hall-words-check: ${checks} checks passed`);
