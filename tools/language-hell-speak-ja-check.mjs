#!/usr/bin/env node
// Checks the kana matcher of Japanese Speak mode (assets/js/language-hell-speak-ja.js):
// what a recognizer may write for a line must pass, a different line must not.
//   node tools/language-hell-speak-ja-check.mjs
// With the kana word list built (tools/language-hell-ja-vosk-words.mjs) it also prints how
// beginner lines are split for Vosk's grammar.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const here = path.dirname(new URL(import.meta.url).pathname);
const J = require(path.join(here, "..", "assets", "js", "language-hell-speak-ja.js"));

// [heard, goal, should pass]
const CASES = [
  ["はじめまして", "はじめまして。", true],
  ["初めまして", "はじめまして", true],
  ["私は学生です", "わたしは がくせいです。", true],
  ["わたしわがくせいです", "わたしは がくせいです", true],
  ["えーと、わたしはねこです", "わたしは ねこです", true],
  ["コーヒーがすきです", "コーヒーが すきです。", true],
  ["こおひいがすきです", "コーヒーが すきです", true],
  ["おとうさん", "おとーさん", true],
  ["よろしくお願いします", "よろしく おねがいします", true],
  ["よろしくおねがいしま", "よろしく おねがいします", true],
  ["あのひとはせんせいです", "あのひとは せんせいです", true],
  ["3時です", "さんじです", true],
  ["今日は", "こんにちは", true],
  ["親、こんにちは。", "おや、こんにちは。", true],
  ["親 こんにちは", "おや、こんにちは。", true],
  ["ねこ", "ねこ", true],
  ["わたしはいぬです", "わたしは ねこです", false],
  ["はい", "いいえ", false],
  ["ねご", "ねこ", false],
  ["せんせいです", "がくせいです", false],
  ["コーヒーがきらいです", "コーヒーが すきです", false],
  ["", "はじめまして", false],
  // The hero's name ({name}, or letters once filled in) takes whatever is said there.
  ["こんにちは。わたしの なまえは アールジェイです", "こんにちは。わたしの なまえは {name}です。", true],
  ["こんにちは。わたしの なまえは です", "こんにちは。わたしの なまえは Rjcaです。", true],
  ["こんにちは。わたしの なまえは アールジェイでした", "こんにちは。わたしの なまえは Rjcaです。", true],
  ["こんにちは。あなたの なまえは なんですか", "こんにちは。わたしの なまえは Rjcaです。", false],
  // A goal with no kana (the game's romaji goal unresolved) never matches.
  ["konnichiha", "konnichiha", false],
  ["こんにちは", "konnichiha", false],
  // Kanji a recognizer writes for content words.
  ["仕事は9時からです", "しごとは くじからです。", true],
  ["本日は大きな会議があります", "ほんじつは おおきな かいぎが あります。", true],
  ["銀行で働いています", "ぎんこうで はたらいて います。", true],
  ["何のお仕事ですか", "なんの おしごとですか。", true],
  ["100円です", "ひゃくえんです。", true],
  // The model drops the h of ひゃ: half a mistake, so a 6-mora line still passes; a short one does not.
  ["や くえん です", "百円[ひゃくえん]です。", true],
  ["やく", "ひゃく", false],
  // Written forms from ja-content's speak probe: 良い is いい or よい, 大事 beats a learned 大[おお].
  ["良い一日を。", "よい 一日[いちにち]を。", true],
  ["良いですよ。", "いいですよ。", true],
  ["お大事に！", "おだいじに！", true],
  ["ご機嫌いかがですか？", "ごきげん いかがですか。", true],
  // Lines with their own readings (日本[にほん]): kana or the same kanji both match.
  ["日本人です", "日本人[にほんじん]です。", true],
  ["にほんじんです", "日本人[にほんじん]です。", true],
  ["東京に行きます", "東京[とうきょう]に いきます。", true],
  ["きょうとに いきます", "東京[とうきょう]に いきます。", false],
  // Scenes 12-17 as a recognizer writes them.
  ["手紙です。", "てがみです。", true],
  ["今日は誕生日です。", "きょうは たんじょうびです。", true],
  ["今日は", "きょうは たんじょうびです。", false],
  ["こんにちは。今日は", "きょうは たんじょうびです。", false],
  ["家は古いですが、静かです。", "うちは ふるいですが、しずかです。", true],
  ["お茶はいかがですか？", "おちゃは いかがですか。", true],
  ["じゃ、今日は箸で食べましょう。", "じゃ、きょうは はしで たべましょう。", true],
  ["私は何も食べません。", "わたしは なにも のみません。", false],
  ["お母さんに何をあげますか？", "おかあさんに なにを あげますか。", true]
];
if (J.tidy("おしごと は なんです か") !== "おしごとは なんですか") { console.error("FAIL tidy", J.tidy("おしごと は なんです か")); process.exitCode = 1; }
// The hint on a miss brackets what was not heard.
[["わたしはいぬです", "わたしは ねこです。", "わたしは ［ねこ］です。"],
  ["わたしは", "わたしは ねこです。", "わたしは ［ねこです］。"],
  ["はじめまして", "はじめまして。", ""],
  ["お仕事は なん", "お仕事[しごと]は 何[なん]ですか。", "お仕事は 何［ですか］。"],
  ["おしごとは", "お仕事[しごと]は 何[なん]ですか。", "お仕事は ［何（なん）ですか］。"],
  ["わたしは がっこうに", "私[わたし]は 学校[がっこう]に 行[い]きます。", "私は 学校に ［行（い）きます］。"],
  ["だいがく で", "大学[だいがく]で おしえて います。", "大学で ［おしえて います］。"],
  // Another line entirely: no bracket hint (the plain miss message shows).
  ["さようなら", "お仕事[しごと]は 何[なん]ですか。", ""]].forEach(([heard, goal, want]) => {
  const got = J.missHint(heard, goal);
  if (got !== want) {
    console.error("FAIL missHint", heard, goal, "->", JSON.stringify(got), "want", JSON.stringify(want));
    process.exitCode = 1;
  }
});

let bad = 0;
// Every Japanese line of the game must match itself when said as shown.
globalThis.window = {};
const dataFile = path.join(here, "..", "assets", "js", "language-hell-ja-data.js");
const LINES = new Set();
if (fs.existsSync(dataFile)) {
  require(dataFile);
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") {
      if (typeof o.ja === "string") LINES.add(o.ja);
      Object.values(o).forEach(walk);
    }
  })(globalThis.window.LANGUAGE_HELL_DATA_JA);
}
delete globalThis.window;
LINES.forEach((l) => {
  const shown = l.replace(/\{name\}/g, "Rjca");
  if (!J.score(shown, l).pass) {
    bad += 1;
    console.error("FAIL line does not match itself:", l);
  }
});
CASES.forEach(([heard, goal, want]) => {
  const r = J.score(heard, goal);
  if (r.pass !== want) {
    bad += 1;
    console.error("FAIL", JSON.stringify(heard), "vs", JSON.stringify(goal), "score", r.score.toFixed(2), "want pass", want);
  }
});
// No game line may pass as another one (lines that differ only in punctuation are the same line).
const ALL = [...LINES];
let pairs = 0;
ALL.forEach((a) => ALL.forEach((b) => {
  if (a === b || J.units(a).join("") === J.units(b).join("")) return;
  pairs += 1;
  if (J.score(a.replace(/\{name\}/g, "Rjca"), b).pass) {
    bad += 1;
    console.error("FAIL", JSON.stringify(a), "passes as", JSON.stringify(b));
  }
}));
const words = path.join(here, "..", "assets", "models", "vosk-model-small-ja-0.22.kana.txt");
if (fs.existsSync(words)) {
  const set = new Set(fs.readFileSync(words, "utf8").split("\n"));
  ["わたしは ねこです。", "よろしく おねがいします！", "ぶちょうは こわいです"].concat([...LINES]).forEach((l) => {
    const seg = J.segment(l, (w) => set.has(w)).filter((w) => w !== "[unk]");
    if (seg.join("") !== l.replace(/\{name\}/g, "").replace(/[^ぁ-ゖァ-ヺー]/g, "")) {
      bad += 1;
      console.error("FAIL segment", l, "->", seg.join(" "));
    }
  });
}
if (bad) process.exit(1);
console.log("ok: " + CASES.length + " kana matcher checks, " + LINES.size + " game lines (" + pairs + " pairs apart)" + (fs.existsSync(words) ? " + grammar splits" : "") + ".");
