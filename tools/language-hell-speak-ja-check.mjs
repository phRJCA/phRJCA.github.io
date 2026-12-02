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
  ["ねこ", "ねこ", true],
  ["わたしはいぬです", "わたしは ねこです", false],
  ["はい", "いいえ", false],
  ["ねご", "ねこ", false],
  ["せんせいです", "がくせいです", false],
  ["コーヒーがきらいです", "コーヒーが すきです", false],
  ["", "はじめまして", false]
];

let bad = 0;
CASES.forEach(([heard, goal, want]) => {
  const r = J.score(heard, goal);
  if (r.pass !== want) {
    bad += 1;
    console.error("FAIL", JSON.stringify(heard), "vs", JSON.stringify(goal), "score", r.score.toFixed(2), "want pass", want);
  }
});
const words = path.join(here, "..", "assets", "models", "vosk-model-small-ja-0.22.kana.txt");
if (fs.existsSync(words)) {
  const set = new Set(fs.readFileSync(words, "utf8").split("\n"));
  ["わたしは ねこです。", "よろしく おねがいします！", "ぶちょうは こわいです"].forEach((l) => {
    const seg = J.segment(l, (w) => set.has(w));
    if (seg.join("") !== l.replace(/[^ぁ-ゖァ-ヺー]/g, "")) {
      bad += 1;
      console.error("FAIL segment", l, "->", seg.join(" "));
    }
  });
}
if (bad) process.exit(1);
console.log("ok: " + CASES.length + " kana matcher checks" + (fs.existsSync(words) ? " + grammar splits" : "") + ".");
