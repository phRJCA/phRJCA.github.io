// The parts loaded late (assets/js/language-hell-late.js): their files exist and are not in the page as
// well, the stand-ins answer everything the game asks before the real ones are in, and what they were
// told is handed over. Run: node tools/language-hell-late-check.mjs
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const at = (f) => new URL("../" + f, import.meta.url);
const read = (f) => readFileSync(at(f), "utf8");
const page = read("apps/language-hell/index.html");
let checks = 0;
const bad = [];
const ok = (v, msg) => { checks += 1; if (!v) bad.push(msg); };

const scripts = [];
const node = () => ({ children: [], className: "", classList: { add() {}, remove() {} }, parentNode: { insertBefore() {} }, setAttribute() {}, addEventListener() {}, appendChild(c) { this.children.push(c); }, remove() {} });
const document = {
  currentScript: { src: "https://x/assets/js/language-hell-late.js?v=7" }, readyState: "loading", head: { appendChild: (s) => scripts.push(s) },
  createElement: node, getElementById: node, querySelector: () => null, addEventListener() {}
};
const window = { addEventListener() {}, location: { search: "" } };
const run = (src) => vm.runInNewContext(src, { window, document, navigator: {}, setTimeout: () => 0, clearTimeout() {} });
run(read("assets/js/language-hell-late.js"));
const L = window.LANGUAGE_HELL_LATE;

const names = [...page.matchAll(/<script src="\/assets\/js\/([\w-]+)\.js/g)].map((m) => m[1]);
ok(names.indexOf("language-hell-late") >= 0 && names.indexOf("language-hell-late") < names.findIndex((n) => /^language-hell(?!-late)/.test(n)), "the page loads language-hell-late.js before the game's other scripts");
const files = Object.values(L.PARTS).flatMap((p) => p.files);
for (const f of files) {
  ok(existsSync(at(`assets/js/language-hell-${f}.js`)), `late: no file language-hell-${f}.js`);
  ok(!names.includes("language-hell-" + f), `late: language-hell-${f}.js is in the page as well`);
}
for (const [k, p] of Object.entries(L.PARTS)) for (const m of p.makes) ok(p.files.some((f) => read(`assets/js/language-hell-${f}.js`).includes(`LANGUAGE_HELL_${m} = `)), `late: no file of "${k}" makes LANGUAGE_HELL_${m}`);
for (const l of ["en", "jp", "kr"]) for (const k of Object.keys(L.TEXT.en)) ok(!!(L.TEXT[l] || {})[k], `late: no ${l} text for ${k}`);

// Everything the game asks of a part that may not be in yet.
const G = window.LANGUAGE_HELL_KANA_GAMES;
const F = window.LANGUAGE_HELL_FESTIVAL;
const exported = read("assets/js/language-hell-kana-games.js").split("window.LANGUAGE_HELL_KANA_GAMES = {")[1];
const asked = (file, res) => { const s = read("assets/js/" + file); return new Set(res.flatMap((r) => [...s.matchAll(r)].map((m) => m[1]))); };
for (const [f, res] of [["language-hell-kana.js", [/\bgames\(\)\.(\w+)/g]], ["language-hell-party.js", [/\bg\.(\w+)\(/g]], ["language-hell.js", [/\bKG\.(\w+)/g]]]) {
  const got = new Set([...asked(f, res)].filter((k) => new RegExp(`^ {4}${k}:`, "m").test(exported)));
  ok(got.size > 0, `late: ${f} asks the games nothing (has its way of asking changed?)`);
  for (const k of got) ok(typeof G[k] === "function", `late: ${f} calls ${k}() on the games, which their stand-in lacks`);
}
for (const k of asked("language-hell.js", [/\bFEST\.(\w+)/g])) ok(k in F, `late: language-hell.js uses FEST.${k}, which the stand-in lacks`);
ok(F.NPC === (/const NPC = "(\w+)"/.exec(read("assets/js/language-hell-festival.js")) || [])[1], "late: the festival's keeper has another id");

// Told before, handed over after; the first copy of a file stays.
const told = [];
const spy = new Proxy({}, { get: (o, k) => (...a) => { told.push([k, ...a]); } });
G.attach("host", "panel");
G.setPlain(true);
const p = L.load("games");
ok(scripts.length === 3 && scripts.every((s) => s.src.endsWith(".js?v=7") && s.async === false), "late: the files carry the page's ?v= and run in order");
window.LANGUAGE_HELL_STAGE = {};
window.LANGUAGE_HELL_KANA_GAMES = spy;
window.LANGUAGE_HELL_KANA_MP = {};
scripts.forEach((s) => s.onload());
await p;
ok(JSON.stringify(told) === '[["attach","host","panel"],["setPlain",true]]', "late: handed over " + JSON.stringify(told));
window.LANGUAGE_HELL_KANA_GAMES = {};
ok(window.LANGUAGE_HELL_KANA_GAMES === spy, "late: a second copy of the games replaced the first");

for (const b of bad) console.error("FAIL " + b);
if (bad.length) { console.error(`${bad.length} of ${checks} late-loading checks failed.`); process.exit(1); }
console.log(`ok: ${checks} late-loading checks.`);
