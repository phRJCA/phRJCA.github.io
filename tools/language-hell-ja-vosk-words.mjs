#!/usr/bin/env node
// Builds the kana word list that Japanese Speak mode needs to give Vosk a grammar.
// Vosk's grammar words must be words of the model, and Japanese lines have no spaces,
// so language-hell-speak-ja.js splits each line into the longest known kana words.
//
//   node tools/language-hell-ja-vosk-words.mjs <path to vosk-model-small-ja-0.22/graph/words.txt>
//
// Writes assets/models/vosk-model-small-ja-0.22.kana.txt (one word per line, hiragana and
// katakana words only, at most 12 characters). Like the model itself it is not committed.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const src = process.argv[2];
if (!src) {
  console.error("usage: node tools/language-hell-ja-vosk-words.mjs <words.txt>");
  process.exit(1);
}
const out = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "assets", "models",
  "vosk-model-small-ja-0.22.kana.txt");
const all = fs.readFileSync(src, "utf8").split("\n").map((l) => l.split(" ")[0]);
const words = all.filter((w) => /^[ぁ-ゖァ-ヺー]{1,12}$/.test(w));
// Kanji words the kana matcher can read (READINGS in language-hell-speak-ja.js) and the model
// knows, as "kanji=reading" lines: the grammar uses them where no kana word exists (一日 for いちにち).
const known = new Set(all);
const require = createRequire(import.meta.url);
const J = require(path.join(path.dirname(new URL(import.meta.url).pathname), "..", "assets", "js", "language-hell-speak-ja.js"));
const aliases = Object.keys(J.READINGS).filter((k) => known.has(k) && !/\d/.test(k)).map((k) => k + "=" + J.READINGS[k]);
fs.writeFileSync(out, words.concat(aliases).join("\n") + "\n");
console.log(aliases.length + " kanji aliases");
console.log(words.length + " words -> " + out);
