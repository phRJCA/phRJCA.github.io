// Kanji picture hints (assets/js/language-hell-kanji-pics.js): every picture is for a character of the
// school's kanji words, has a memory line in en / jp / kr that does not spell a reading, its strokes
// are complete, its drawing is well formed with no ids or text, and make() ends on the character's
// own strokes. Run: node tools/language-hell-kanji-pics-check.mjs
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL("../assets/js/" + f, import.meta.url), "utf8");

// Just enough DOM for make().
const node = () => ({
  attrs: {}, childNodes: [], innerHTML: "",
  setAttribute(k, v) { this.attrs[k] = String(v); },
  appendChild(x) { this.childNodes.push(x); return x; }
});
const document = {
  createElementNS() {
    const el = node();
    let html = "";
    Object.defineProperty(el, "innerHTML", { set(v) { html = v; el.childNodes = [node(), node(), node()]; }, get: () => html });
    return el;
  }
};
const window = {};
new Function("window", "document", read("language-hell-kanji-pics.js"))(window, document);
new Function("window", read("language-hell-ja-data.js"))(window);
const K = window.LANGUAGE_HELL_KANJI_PICS;
const words = window.LANGUAGE_HELL_DATA_JA.kanji;
const chars = new Set(words.flatMap((e) => Array.from(e.word).filter((c) => /[一-鿿]/.test(c))));

let checks = 0;
const bad = [];
const ok = (cond, msg) => { checks += 1; if (!cond) bad.push(msg); };

function parses(svg) {
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"<>&]*")*)\s*(\/?)>/y;
  const stack = [];
  for (let i = 0; i < svg.length; i = tag.lastIndex) {
    tag.lastIndex = i;
    const m = tag.exec(svg);
    if (!m) return "bad markup at " + svg.slice(i, i + 40);
    const [, close, name, attrs, self] = m;
    if (close) { if (stack.pop() !== name) return "unbalanced </" + name + ">"; continue; }
    if (/(undefined|NaN|null)/.test(attrs)) return "undefined value on <" + name + ">";
    if (!self) stack.push(name);
  }
  return stack.length ? "unclosed <" + stack.pop() + ">" : "";
}

ok(K.all.length > 0, "no pictures");
for (const ch of K.all) {
  ok(chars.has(ch), ch + ": not in the school's kanji words");
  const readings = words.filter((e) => e.word === ch).map((e) => e.reading).filter((r) => r.length > 1);
  for (const lang of ["en", "jp", "kr"]) {
    const line = K.line(ch, lang);
    ok(!!line, ch + " " + lang + ": no memory line");
    ok(!readings.some((r) => line.includes(r)), ch + " " + lang + ": the line spells a reading");
  }
  const pic = K.make(ch);
  const [back, layer, front] = pic.el.childNodes;
  const html = pic.el.innerHTML;
  const err = parses(html);
  ok(!err, ch + ": " + err);
  ok(!/\sid="|url\(|<text|<image|href=/.test(html), ch + ": id, reference, text or image");
  ok(!/[ぁ-ゖァ-ヺ]/.test(html), ch + ": kana inside the drawing");
  ok(pic.el.attrs.viewBox === "-25 -25 150 150" && pic.el.attrs["aria-hidden"] === "true", ch + ": svg frame");
  ok(layer.childNodes.length > 0, ch + ": no strokes");
  for (const t of [0, 0.5, 1]) {
    pic.set(t);
    for (const s of layer.childNodes) {
      ok(/^M-?[\d.]+ -?[\d.]+([LC][-\d. ]+)+$/.test(s.attrs.d), ch + " t" + t + ": bad path " + s.attrs.d);
      ok(/^rgb\(\d+,\d+,\d+\)$/.test(s.attrs.stroke) && +s.attrs["stroke-width"] > 0, ch + " t" + t + ": bad colour or width");
    }
  }
  // At the end: the character's own strokes (inside its box), in ink, the details gone.
  ok(layer.childNodes.every((s) => (s.attrs.d.match(/-?[\d.]+/g) || []).every((v) => +v >= 0 && +v <= 106)), ch + ": a final stroke leaves the glyph box");
  ok(layer.childNodes.every((s) => s.attrs.stroke === "rgb(26,18,8)"), ch + ": not ink at the end");
  ok(back.attrs.opacity === "0.00" && front.attrs.opacity === "0.00", ch + ": details still shown at the end");
}
const src = read("language-hell-kanji-pics.js");
// Every stroke's picture has as many points as the character's.
for (const m of src.matchAll(/S\(\[([^\]]+)\], [^,]+, [\d.]+, \[([^\]]+)\]/g)) ok(m[1].split(",").length === m[2].split(",").length, "points differ: " + m[1]);
ok(K.make("鬱") === null && !K.has("toString"), "a character without a picture must give null");
ok(K.chars("電車").join("") === "電車" && K.chars("五月").join("") === "月", "chars()");
const size = Buffer.byteLength(src);
ok(size < 60 * 1024, "file over 60 KB: " + size);

if (bad.length) {
  console.error(bad.join("\n"));
  console.error(bad.length + " of " + checks + " checks failed");
  process.exit(1);
}
console.log("kanji pictures: " + checks + " checks passed (" + K.all.length + " of " + chars.size + " characters, " + size + " bytes)");
console.log("no picture: " + [...chars].filter((c) => !K.has(c)).join(" "));
