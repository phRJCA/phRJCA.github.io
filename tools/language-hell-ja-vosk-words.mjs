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

const src = process.argv[2];
if (!src) {
  console.error("usage: node tools/language-hell-ja-vosk-words.mjs <words.txt>");
  process.exit(1);
}
const out = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "assets", "models",
  "vosk-model-small-ja-0.22.kana.txt");
const words = fs.readFileSync(src, "utf8").split("\n").map((l) => l.split(" ")[0])
  .filter((w) => /^[ぁ-ゖァ-ヺー]{1,12}$/.test(w));
fs.writeFileSync(out, words.join("\n") + "\n");
console.log(words.length + " words -> " + out);
