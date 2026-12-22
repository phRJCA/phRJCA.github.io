// Word pictures (assets/js/language-hell-word-pics.js): every key is a real practice word, every
// picture is well-formed SVG, and nothing carries an id (so copies can't clash on one page).
// Run: node tools/language-hell-word-pics-check.mjs
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL("../assets/js/" + f, import.meta.url), "utf8");
const window = {};
new Function("window", read("language-hell-word-pics.js"))(window);
const P = window.LANGUAGE_HELL_WORD_PICS;

const school = read("language-hell-kana.js");
const block = school.slice(school.indexOf("const WORDS = ["), school.indexOf("const WORD_MIN"));
const words = new Set([...block.matchAll(/\["([ぁ-ゖァ-ヺー]+)",/g)].map((m) => m[1]));

let checks = 0;
const bad = [];
const ok = (cond, msg) => { checks += 1; if (!cond) bad.push(msg); };

// A strict little XML reader: tags nest and close, attributes are quoted and not repeated.
function parses(svg) {
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"<>&]*")*)\s*(\/?)>/y;
  const stack = [];
  let roots = 0;
  for (let i = 0; i < svg.length; i = tag.lastIndex) {
    tag.lastIndex = i;
    const m = tag.exec(svg);
    if (!m) return "bad markup at " + svg.slice(i, i + 40);
    const [, close, name, attrs, self] = m;
    if (close) { if (stack.pop() !== name) return "unbalanced </" + name + ">"; continue; }
    const names = [...attrs.matchAll(/([\w:-]+)="/g)].map((a) => a[1]);
    if (new Set(names).size !== names.length) return "repeated attribute on <" + name + ">";
    if (/(undefined|NaN|null)/.test(attrs)) return "undefined value on <" + name + ">";
    if (!stack.length) roots += 1;
    if (!self) stack.push(name);
  }
  return stack.length ? "unclosed <" + stack.pop() + ">" : roots === 1 ? "" : "not one root";
}

ok(words.size > 150, "could not read the school's WORDS list");
ok(P.all.length > 0, "no pictures");
for (const w of P.all) {
  ok(words.has(w), w + ": not a practice word");
  for (const lang of ["en", "jp", "kr"]) {
    const pic = P.get(w, lang);
    ok(!!pic && !!pic.name && !/["<>&]/.test(pic.name), w + " " + lang + ": no accessible name");
    if (!pic) continue;
    const err = parses(pic.svg);
    ok(!err, w + " " + lang + ": " + err);
    ok(!/\sid="|url\(|<text|<image|href=/.test(pic.svg), w + ": id, reference, text or image");
    ok(pic.svg.includes('aria-label="' + pic.name + '"'), w + " " + lang + ": name not on the svg");
  }
  ok(!/[ぁ-ゖァ-ヺ]/.test(P.get(w, "en").svg), w + ": kana inside the drawing");
  ok(P.get(w, "en", { quiet: true }).svg.includes('aria-hidden="true"'), w + ": quiet is not hidden");
}
ok(P.get("きょねん", "en") === null && !P.has("toString"), "a word without a picture must give null");

const size = Buffer.byteLength(read("language-hell-word-pics.js"));
ok(size < 60 * 1024, "file over 60 KB: " + size);

if (bad.length) {
  console.error(bad.join("\n"));
  console.error(bad.length + " of " + checks + " checks failed");
  process.exit(1);
}
const drawings = new Set(P.all.map((w) => P.get(w, "en").svg)).size;
console.log("word pictures: " + checks + " checks passed (" + drawings + " drawings, " + P.all.length + " words, " + size + " bytes)");
