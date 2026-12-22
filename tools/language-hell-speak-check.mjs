#!/usr/bin/env node
// English Speak-mode matcher check: node tools/language-hell-speak-check.mjs
// Uses assets/js/language-hell-speak-en.js (the matcher the game uses) on the game's English
// lines. Fails (exit 1) on any false match:
//  - a game line, said exactly, that strikes a different line;
//  - a recorded recognizer output (offline Vosk on the game's voice clips, Vosk/Chrome on
//    accented test clips) that strikes the wrong line, or misses a line it should strike.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS = path.join(ROOT, "assets", "js");
const require = createRequire(import.meta.url);
const EN = require(path.join(JS, "language-hell-speak-en.js"));
const window = {};
vm.runInContext(fs.readFileSync(path.join(JS, "language-hell-data.js"), "utf8"), vm.createContext({ window }));
const DATA = window.LANGUAGE_HELL_DATA;
vm.runInContext(fs.readFileSync(path.join(JS, "language-hell-en-scenes.js"), "utf8"), vm.createContext({ window }));

// The game's English lines in typed form (as englishLines() in language-hell.js).
const lines = [];
const add = (raw) => {
  if (typeof raw !== "string" || raw.includes("{")) return;
  const g = EN.normBasic(raw);
  if (g && !lines.includes(g)) lines.push(g);
};
for (const k of Object.keys(DATA.talks || {})) for (const f of Object.keys(DATA.talks[k])) (DATA.talks[k][f] || []).forEach(add);
window.LANGUAGE_HELL_EN_SCENES.each((l) => add(l[0]));
for (const k of Object.keys(DATA.spells || {})) (DATA.spells[k].lines || []).forEach(add);
for (const k of Object.keys(DATA.containers || {})) add(DATA.containers[k]);
(DATA.shrines || []).forEach((s) => add(s.word));

const fails = [];
let n = 0;
// The line in `reach` that `heard` strikes ("" for none): the best score, if it passes.
function strike(heard, reach) {
  const words = EN.spokenWords(heard);
  let best = null;
  for (const g of reach) {
    const want = EN.goalWords(g);
    const score = EN.wordScore(words, want);
    if (!best || score > best.score) best = { g, score, want };
  }
  return best && EN.speakPass(best.score, best.want, words) ? best.g : "";
}

// 1. Every line strikes itself.
for (const g of lines) {
  n++;
  if (!EN.says(g, g)) fails.push(`line does not match itself: "${g}"`);
}
// 2. No line, said exactly, strikes another line.
for (const a of lines) for (const b of lines) {
  if (a === b) continue;
  n++;
  if (EN.says(a, b)) fails.push(`false match between lines: saying "${a}" strikes "${b}"`);
}
// 3. Recorded recognizer outputs: [heard, lines in reach, expected strike or ""].
const CASES = [
  // Spellings recognizers use for game words.
  ["high", ["hi", "bye"], "hi"],
  ["by", ["bye", "hi"], "bye"],
  ["I need it by 5:00", ["i need it by five o'clock", "i finish at five"], "i need it by five o'clock"],
  ["I'm a teacher", ["i am a teacher", "i am a doctor"], "i am a teacher"],
  ["okay", ["i am ok", "it is ok"], ""],
  ["I am okay", ["i am ok", "it is ok"], "i am ok"],
  ["uh good morning", ["good morning", "good evening"], "good morning"],
  ["my name is Bub you are fired", ["my name is bub you are fired"], "my name is bub you are fired"],
  // Vosk writes a line with one small word off (accented clips): accepted.
  ["have a nice to day", ["have a nice day", "nice to meet you", "good night"], "have a nice day"],
  ["can i help you you", ["can i help you", "thank you", "i help people"], "can i help you"],
  ["i work at bank", ["i work at a bank", "i work at a school", "i work at a company"], "i work at a bank"],
  ["am a doctor", ["i am a doctor", "i am a teacher", "i am a clerk"], "i am a doctor"],
  ["nice to meet you you", ["nice to meet you", "nice to work with you", "see you later"], "nice to meet you"],
  // Near-misses with a wrong or missing lesson word: never a strike.
  ["i am clerk", ["i am a doctor", "i am a teacher"], ""],
  ["i teacher", ["i am a teacher", "i am a doctor", "i am a student"], ""],
  ["where do you", ["where do you work", "what do you do"], ""],
  ["where do you like", ["where do you work", "what do you do"], ""],
  ["what do you study", ["what do you do", "where do you work"], ""],
  ["excuse you me", ["excuse me", "i am sorry"], ""],
  ["how where you", ["how are you", "where do you work"], "how are you"], // accented "are" (Vosk)
  ["go to morning everyone", ["good morning everyone", "good morning", "good afternoon"], ""],
  ["long is over", ["class is over", "it is ok", "that is ok"], ""],
  ["good night help you", ["can i help you", "i can", "i help people"], ""],
  ["see you", ["see you later", "thank you"], ""],
  ["thank you", ["thank you doctor", "see you"], ""],
  ["good", ["goodbye", "good morning"], ""],
  ["i am a", ["i am sorry", "i am a student"], ""],
  ["I am lucky", ["i am a teacher", "i am a doctor"], ""],
  ["can I hear you", ["can i help you", "thank you"], ""],
  ["have not nice today", ["have a nice day", "nice to meet you"], ""],
];
for (const [heard, reach, want] of CASES) {
  n++;
  const got = strike(heard, reach);
  if (got !== want) fails.push(`"${heard}" in reach of [${reach.join(" | ")}]: struck "${got}", expected "${want}"`);
}

// 4. Hands-free reads Vosk's raw words leniently (EN.looseWords): still no line, said exactly,
// strikes another, and these recorded outputs land where expected.
function strikeLoose(heard, reach) {
  const said = EN.spokenWords(heard);
  let best = null;
  for (const g of reach) {
    const want = EN.goalWords(g);
    const words = EN.looseWords(said, want);
    const score = EN.wordScore(words, want);
    const pass = EN.speakPass(score, want, words);
    if (!best || (pass && !best.pass) || (pass === best.pass && score > best.score)) best = { g, score, pass };
  }
  return best && best.pass ? best.g : "";
}
for (const a of lines) for (const b of lines) {
  if (a === b) continue;
  n++;
  if (strikeLoose(a, [b])) fails.push(`loose: saying "${a}" strikes "${b}"`);
}
const LOOSE = [
  ["good night [unk]", ["good night", "good morning", "goodbye"], "good night"],
  ["good bye", ["goodbye", "good night", "bye"], "goodbye"],
  ["i am a sorry", ["i am sorry", "i am a student", "excuse me"], "i am sorry"],
  ["excuse you me", ["excuse me", "i am sorry", "nice to meet you"], "excuse me"],
  ["next please you", ["next please", "please wait", "can i help you"], "next please"],
  ["good evening good", ["good evening", "good morning", "good night"], "good evening"],
  ["good goodbye", ["goodbye", "good night", "bye"], "goodbye"],
  ["morning good", ["good morning", "good evening", "good night"], "good morning"],
  ["night good", ["good morning", "goodbye"], ""],
  // Still not a strike: a lesson word missing, wrong or added.
  ["i work [unk]", ["i work at a bank", "i work at a school"], ""],
  ["where do you [unk]", ["where do you work", "what do you do"], ""],
  ["how where you", ["how are you", "where do you work"], "how are you"], // accented "are" (Vosk)
  ["you are welcome", ["welcome", "thank you"], ""],
  ["i am a [unk]", ["i am a teacher", "i am a doctor"], ""],
];
for (const [heard, reach, want] of LOOSE) {
  n++;
  const got = strikeLoose(heard, reach);
  if (got !== want) fails.push(`loose: "${heard}" in reach of [${reach.join(" | ")}]: struck "${got}", expected "${want}"`);
}

if (fails.length) {
  console.error(fails.join("\n"));
  console.error(`FAILED: ${fails.length} of ${n} speak checks.`);
  process.exit(1);
}
console.log(`ok: ${n} English speak checks (${lines.length} lines, ${CASES.length} recognizer cases, ${LOOSE.length} hands-free).`);
