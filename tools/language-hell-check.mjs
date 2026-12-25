#!/usr/bin/env node
// Language Hell data check: node tools/language-hell-check.mjs [seeds]
// Loads the game's data, generator and text files the way the page does (no npm
// packages) and checks floors, curriculum, translations and voice clips.
// Exits 1 if anything fails.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { runRomajiChecks } from "./language-hell-romaji-check.mjs";
import { runSceneChecks } from "./language-hell-en-scenes-check.mjs";
import { runWordChecks } from "./language-hell-words-check.mjs";
import { runFestivalChecks } from "./language-hell-festival-check.mjs";
import { runSavesChecks } from "./language-hell-saves-check.mjs";
import { runDealChecks } from "./language-hell-deal-check.mjs";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS = path.join(ROOT, "assets", "js");
// Whether a kana or word clip is baked, from the manifests (kana.js reads the same ones).
const KANA_CLIPS = Object.fromEntries([["kana", "sounds"], ["kana-words", "words"]].map(([d, k]) => [d, JSON.parse(fs.readFileSync(path.join(ROOT, "assets", "audio", "language-hell", d, "manifest.json"), "utf8"))[k]]));
const bakedClip = (u) => { const m = /([^/]+)\/([^/]+)\.mp3$/.exec(u || ""); return !!(m && KANA_CLIPS[m[1]] && Object.hasOwn(KANA_CLIPS[m[1]], m[2])); };
const CLIPS = path.join(ROOT, "assets", "audio", "language-hell", "voice-lines");
const SEEDS = Number(process.argv[2]) || 500;
const TRIAL_FLOORS = [1, 2, 3];
const BOSSES = { 2: "bub", 3: "mimo" };
const TOWN_NPCS = ["smith", "healer", "herbalist", "inn", "chronicler"];

const window = {};
// A plain context where Node has one: the usual kind sends every Math, String or window the game
// code looks up through an interceptor, about a third of the time the floors take.
const sandbox = vm.createContext(vm.constants && vm.constants.DONT_CONTEXTIFY);
sandbox.window = window;
for (const f of ["language-hell-data.js", "language-hell-gen.js", "language-hell-i18n.js", "language-hell-romaji.js", "language-hell-ja-data.js", "language-hell-kana.js", "language-hell-chars.js", "language-hell-word-pics.js", "language-hell-kana-games.js", "language-hell-party.js"]) {
  vm.runInContext(fs.readFileSync(path.join(JS, f), "utf8"), sandbox, { filename: f });
}
const DATA = window.LANGUAGE_HELL_DATA;
const GEN = window.LANGUAGE_HELL_GEN;
const I18N = window.LANGUAGE_HELL_I18N;
const ROMAJI = window.LANGUAGE_HELL_ROMAJI;
const DATA_JA = window.LANGUAGE_HELL_DATA_JA;
const KANA = window.LANGUAGE_HELL_KANA;
const GAMES = window.LANGUAGE_HELL_KANA_GAMES;
const CHARS = window.LANGUAGE_HELL_CHARS;

const failures = [];
let checks = 0;
function check(ok, msg) {
  checks += 1;
  if (!ok) failures.push(msg);
}

// Same rules as the game's norm() and the voice clip names (clipSlug).
const norm = (s) => s.toLowerCase().replace(/[^a-z'\s]/g, " ").replace(/\s+/g, " ").trim();
const slug = (s) => norm(s).replace(/ /g, "-");

// --- Floors: every trial floor is playable from the up stairs ---------------
for (const dlvl of TRIAL_FLOORS) {
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    const lv = GEN.createLevel(dlvl, seed, DATA);
    const where = `floor ${dlvl} seed ${seed}`;
    const dist = GEN.bfs(lv.kind, lv.up.x, lv.up.y);
    check(dist[lv.down.y][lv.down.x] >= 0, `${where}: down stairs not reachable from up stairs`);
    check(lv.monsters.length > 0, `${where}: no monsters`);
    // The same walk with every chest, barrel and monster in the way: none of them shuts a passage
    // for good, but the stairs themselves must be free to stand on.
    check(![lv.up, lv.down].some((s) => lv.objects.concat(lv.monsters).some((o) => o.x === s.x && o.y === s.y)), `${where}: something stands on the stairs`);
    check(lv.monsters.every((m) => dist[m.y][m.x] >= 0) && lv.objects.every((o) => dist[o.y][o.x] >= 0), `${where}: a monster or object nobody can reach`);
    const bosses = lv.monsters.filter((m) => DATA.monsters.find((d) => d.id === m.type).boss);
    check(bosses.length === (BOSSES[dlvl] ? 1 : 0), `${where}: ${bosses.length} bosses`);
    if (BOSSES[dlvl]) {
      check(!!lv.bossRoom, `${where}: no boss chamber (generator fell back)`);
      if (lv.bossRoom) {
        check(dist[lv.bossRoom.y][lv.bossRoom.x] >= 0, `${where}: boss chamber not reachable`);
        check(lv.monsters.some((m) => m.type === BOSSES[dlvl] && m.x === lv.bossRoom.x && m.y === lv.bossRoom.y), `${where}: ${BOSSES[dlvl]} missing from the boss chamber`);
      }
    }
  }
}

// --- Curriculum: lines every trial monster says -------------------------------
const talks = DATA.talks;
const gloss = I18N.gloss;
// What talkScript() serves: the floor's lines, else those of the nearest floor above (packFloor).
function floorPack(pack, dlvl) {
  for (let f = dlvl; f > 0; f -= 1) if (pack && pack[f] && pack[f].length) return pack[f];
  return [];
}
const script = (talk, dlvl) => {
  return floorPack(talks[talk], dlvl);
};
// Whose clips say a kind's English lines (VOICE's enClips: Mimo has Bub's for now).
const CLIP_OF = Object.fromEntries([...fs.readFileSync(path.join(JS, "language-hell.js"), "utf8").matchAll(/\n    "?([\w-]+)"?: \{ rate: [^\n]*enClips: "([\w-]+)"/g)].map((m) => [m[1], m[2]]));
const allLines = new Set();
for (const dlvl of TRIAL_FLOORS) {
  const onFloor = DATA.monsters.filter((m) => m.minDun <= dlvl && dlvl <= m.maxDun);
  const families = [...new Set(onFloor.map((m) => m.talk || m.id))];
  for (const m of onFloor) {
    const talk = m.talk || m.id;
    check(!!talks[talk], `monster ${m.id}: talk id "${talk}" has no lines in DATA.talks`);
    check(script(talk, dlvl).length > 0, `monster ${m.id}: nothing to say on floor ${dlvl}`);
  }
  // Rule 8: openings must not collide, or the first letters target the wrong monster.
  const openings = families.map((f) => [f, norm(script(f, dlvl)[0] || "")]);
  for (const [a, oa] of openings) {
    for (const [b, ob] of openings) {
      if (a >= b) continue;
      const clash = oa === ob || (ob + " ").startsWith(oa + " ") || (oa + " ").startsWith(ob + " ");
      check(!clash, `floor ${dlvl}: openings of ${a} ("${oa}") and ${b} ("${ob}") collide`);
    }
  }
  for (const f of families) {
    for (const line of script(f, dlvl)) {
      allLines.add(line);
      check(!/\d/.test(line), `${f} floor ${dlvl}: digits in "${line}" (write numbers as words)`);
      check(norm(line).length > 0, `${f} floor ${dlvl}: "${line}" has nothing to type`);
      check(fs.existsSync(path.join(CLIPS, CLIP_OF[f] || f, slug(line) + ".mp3")), `${f}: no voice clip for "${line}"`);
    }
  }
}
// Rule 9: every line has a meaning in each learner language and a warrior echo.
for (const line of allLines) {
  for (const l of ["jp", "kr"]) check(!!(gloss[line] && gloss[line][l]), `gloss: no ${l} meaning for "${line}"`);
  // One short meaning in the right script (it sits under a monster label).
  const gj = (gloss[line] || {}).jp || "", gk = (gloss[line] || {}).kr || "";
  check(/[\u3040-\u30ff\u4e00-\u9fff]/.test(gj) && /[\uac00-\ud7a3]/.test(gk), `gloss: "${line}" needs Japanese jp and Korean kr text`);
  check(!/[／/]/.test(gj + gk) && gj.length <= 30 && gk.length <= 30, `gloss: "${line}" should be one short meaning (no "／" options, 30 characters max)`);
  check(fs.existsSync(path.join(CLIPS, "warrior", slug(line) + ".mp3")), `warrior: no echo clip for "${line}"`);
}
for (const line of Object.keys(gloss)) {
  check(allLines.has(line), `gloss: "${line}" is not a trial line any more (remove it)`);
}

// --- Interface text: every language has every key -----------------------------
const ui = I18N.ui;
for (const l of ["jp", "kr"]) {
  for (const key of Object.keys(ui.en)) check(key in ui[l], `ui.${l}: missing "${key}"`);
  for (const key of Object.keys(ui[l])) check(key in ui.en, `ui.${l}: "${key}" is not in ui.en`);
  // Same {placeholders} as English, or the game shows a blank (tutorMeaning has no English text).
  const ph = (x) => [...String(x || "").matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  for (const key of Object.keys(ui.en)) {
    if (key in ui[l] && ui.en[key]) check(ph(ui[l][key]) === ph(ui.en[key]), `ui.${l}.${key}: placeholders {${ph(ui[l][key])}} differ from English {${ph(ui.en[key])}}`);
  }
}
for (const n of TRIAL_FLOORS) check(!!ui.en["theme" + n], `ui.en: no theme${n} (floor ${n} name)`);
for (const npc of TOWN_NPCS) {
  const line = ui.en[npc + "Talk"];
  check(!!line, `ui.en: no ${npc}Talk greeting`);
  if (line) check(fs.existsSync(path.join(CLIPS, npc, slug(line) + ".mp3")), `${npc}: no voice clip for "${line}"`);
}
// The hero also says the tutorial line (default name "Hero") and the Simplify spell word.
{
  const game = fs.readFileSync(path.join(ROOT, "assets/js/language-hell.js"), "utf8");
  const tutor = (game.match(/const TUTOR_LINE = "([^"]+)"/) || [])[1];
  check(!!tutor, "language-hell.js: TUTOR_LINE not found");
  for (const line of [tutor && tutor.replace(/\{name\}/g, "Hero"), "Simplify"].filter(Boolean)) {
    check(fs.existsSync(path.join(CLIPS, "warrior", slug(line) + ".mp3")), `warrior: no voice clip for "${line}"`);
  }
}
// English typing: the game's norm() is the one above, and displayPrefix (the green typed part) keeps
// pace with every letter of every English line, the tutorial line with odd hero names included
// (Ann-Marie: "-" is a space, so the green part must not stall at "Ann-").
{
  const game = fs.readFileSync(path.join(ROOT, "assets/js/language-hell.js"), "utf8");
  check(game.includes('.replace(/[^a-z\'\\s]/g, " ")\n      .replace(/\\s+/g, " ")'), "language-hell.js: norm() no longer matches the check's norm");
  const src = (game.match(/\n  function displayPrefix\(shown, typed\) \{[\s\S]*?\n  \}\n/) || [])[0];
  check(!!src, "language-hell.js: displayPrefix not found");
  if (src) {
    const displayPrefix = new Function("norm", src + "; return displayPrefix;")(norm);
    const tutor = (game.match(/const TUTOR_LINE = "([^"]+)"/) || [])[1] || "";
    const NAMES = ["Hero", "Ann-Marie", "O'Neil", "Mary Jane", "Jo-Ann Lee", "N'", "Bo-", "-o", "D'Arcy-Smith"];
    const en = [...allLines].filter((l) => !/[\u3041-\u30ff]/.test(l));
    const lines = [...en, ...NAMES.map((n) => tutor.replace(/\{name\}/g, n))];
    for (const line of lines) {
      const goal = norm(line);
      for (let i = 1; i <= goal.length; i += 1) {
        const typed = goal.slice(0, i);
        const shown = displayPrefix(line, typed);
        if (norm(shown) !== typed.trim()) {
          check(false, `displayPrefix("${line}", "${typed}") is "${shown}": the green part does not keep pace`);
          break;
        }
      }
      check(displayPrefix(line, goal) === line, `displayPrefix("${line}"): the whole line typed is not all green`);
    }
    // heroName: a phone's curly apostrophe and dashes fold to ' and - (O’Neil stays O'Neil).
    const hn = (game.match(/\n  function heroName\(name\) \{[\s\S]*?\n  \}\n/) || [])[0];
    check(!!hn, "language-hell.js: heroName not found");
    if (hn) {
      const heroName = new Function(hn + "; return heroName;")();
      for (const [inp, want] of [["O\u2019Neil", "O'Neil"], ["Ann\u2013Marie", "Ann-Marie"], ["José", "Jose"], ["  Mary   Jane ", "Mary Jane"], ["R2-D2", "R-D"], ["", "Hero"], ["ボブ", "Hero"]]) {
        check(heroName(inp) === want, `heroName("${inp}") is "${heroName(inp)}", want "${want}"`);
      }
    }
    // The tutorial takes "-" for that space too, as a fight does.
    check(/function tutorKey[\s\S]*?e\.key === "-" \? " "/.test(game), 'tutorial: "-" should type the space of a hyphen in English, as in a fight');
  }
}
// Arrow keys: the step the hero takes from a tile (arrowStep). One arrow goes straight across the
// screen; a shut way is slid along, never back; two arrows reach the tiles one arrow cannot.
{
  const game = fs.readFileSync(path.join(ROOT, "assets/js/language-hell.js"), "utf8");
  const src = (game.match(/\n  function arrowStep\([^)]*\) \{[\s\S]*?\n  \}\n/) || [])[0];
  check(!!src, "language-hell.js: arrowStep (the arrow keys' next tile) not found");
  if (src) {
    const arrowStep = new Function(src + "; return arrowStep;")();
    const ONE = { up: [-1, -1], down: [1, 1], left: [-1, 1], right: [1, -1] };
    // # wall, D closed door, N someone, the rest ground. Returns every tile walked, the first included.
    const walk = (map, from, d, n) => {
      const at = (x, y) => (map[y] || "")[x] || "#";
      const out = [from];
      let last = null;
      for (let i = 0; i < n; i += 1) {
        const [x, y] = out[out.length - 1];
        const s = arrowStep(x, y, d[0], d[1], (a, b) => !"#D".includes(at(a, b)), (a, b) => at(a, b) === "N", (a, b) => at(a, b) === "D", last);
        if (!s) break;
        last = d[0] && d[1] && !(s[0] && s[1]) ? s : null;
        out.push([x + s[0], y + s[1]]);
      }
      return out;
    };
    const open = Array(9).fill(".........");
    Object.entries(ONE).forEach(([k, d]) => {
      check(JSON.stringify(walk(open, [4, 4], d, 3)) === JSON.stringify([0, 1, 2, 3].map((i) => [4 + d[0] * i, 4 + d[1] * i])), "arrow " + k + ": not straight across open ground");
    });
    [
      ["along a wall", ["#######", ".......", "......."], [5, 1], "up", 9, "0,1"],
      ["into a corner", ["####", "#...", "#...", "#..."], [3, 3], "up", 9, "1,1"],
      ["round a post", [".....", ".....", "..#..", ".....", "....."], [3, 3], "up", 2, "1,3"],
      ["past the corner of a wall", ["....", "##..", "...."], [2, 2], "up", 2, "2,0"],
      ["through a gap in a wall, from beside it", ["#.###", "#.###", ".....", "....."], [3, 2], "up", 4, "1,0"],
      ["up to a closed door", ["#.###", "#D###", ".....", "....."], [3, 2], "up", 9, "1,2"],
      ["a passage along the grid", ["#####", ".....", "#####"], [4, 1], "left", 9, "0,1"],
      ["round someone in the way", [".....", ".....", "..N..", ".....", "....."], [3, 3], "up", 3, "0,1"]
    ].forEach(([what, map, from, k, n, want]) => {
      const got = walk(map, from, ONE[k], n);
      check(got[got.length - 1].join() === want, "arrow " + k + ", " + what + ": ends at " + got[got.length - 1].join() + ", want " + want + " (" + got.join(" ") + ")");
    });
    // On real floors: no step goes back, none cuts a corner, and taps of one or two arrows reach
    // every tile a click can (doors open).
    const DIRS = Object.values(ONE).concat([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const levels = [["town", GEN.createTown({ school: true, fest: true })]];
    for (let seed = 1; seed <= 12; seed += 1) TRIAL_FLOORS.forEach((f) => levels.push(["seed " + seed + " floor " + f, GEN.createLevel(f, seed, DATA)]));
    levels.forEach(([name, L]) => {
      const ok = (x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h && GEN.walkable(L.kind[y][x]);
      const none = () => false;
      const flood = (next) => {
        const from = L.start || L.up;
        const seen = new Set([from.y * L.w + from.x]);
        for (const k of seen) next(k % L.w, Math.floor(k / L.w)).forEach(([x, y]) => { if (ok(x, y)) seen.add(y * L.w + x); });
        return seen;
      };
      const all = flood((x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]);
      let bad = 0;
      const byArrow = flood((x, y) => DIRS.map((d) => {
        const s = arrowStep(x, y, d[0], d[1], ok, none, none, null);
        if (!s) return [x, y];
        if (s[0] * d[0] + s[1] * d[1] <= 0 || (s[0] && s[1] && (!ok(x + s[0], y) || !ok(x, y + s[1])))) bad += 1;
        return [x + s[0], y + s[1]];
      }));
      check(byArrow.size === all.size && all.size > 50, "arrows on " + name + ": reach " + byArrow.size + " tiles of " + all.size);
      check(!bad, "arrows on " + name + ": " + bad + " steps go back or cut a corner");
    });
  }
}
// The phone's Type field (touchType): its input events, diffed by fieldDiff into Backspaces and
// letters, must leave a line where the same keys typed on a keyboard would. A model game takes a
// key when the line still fits (English: norm prefix, "-" as space; Japanese: the romaji matcher)
// and refuses it otherwise, as the real one does.
{
  const game = fs.readFileSync(path.join(ROOT, "assets/js/language-hell.js"), "utf8");
  const src = (game.match(/\n  function fieldDiff\(last, v, took\) \{[\s\S]*?\n  \}\n/) || [])[0];
  check(!!src, "language-hell.js: fieldDiff (the phone Type field's diff) not found");
  if (src) {
    const fieldDiff = new Function(src + "; return fieldDiff;")();
    // A line already done (its letters are 0 in took): the keyboard's later corrections of it send nothing.
    const diff = (last, v, took) => { const d = fieldDiff(last, v, took); return [d.keep, d.back, d.gone, d.add.join(""), d.tail].join(); };
    const done = (n, live) => Array(n).fill(0).concat(Array(live || 0).fill(true));
    [
      ["a capital and a full stop", "...evening", "...Evening. ", done(10), "10,0,0,. ,0"],
      ["another word", "...evening", "...evenly ", done(10), "7,0,3,,0"],
      ["another word, the next line begun", "...eveninghow", "...evenly how", done(10, 3), "7,0,3,,3"],
      ["a space put between the lines", "...eveninghow", "...evening how", done(10, 3), "10,3,0, how,0"],
      ["Backspace into a done line", "...evening", "...evenin", done(10), "9,0,0,,0"],
      ["a capital in the line being typed", "...good", "...Good", Array(7).fill(true), "7,0,0,,0"]
    ].forEach(([what, last, v, took, want]) => {
      const got = diff(last, v, took);
      check(got === want, "phone Type field: " + what + ": " + got + ", want " + want);
    });
    const model = (line) => {
      const ja = /[\u3041-\u30ff]/.test(line);
      const goal = norm(line);
      let typed = "";
      return {
        key(k) {
          if (k === "Backspace") { typed = typed.slice(0, -1); return; }
          if (k.length !== 1 || !/[a-zA-Z' -]/.test(k)) return;
          let ch = k.toLowerCase();
          if (ja && ch === " ") return;
          if (!ja && ch === "-") ch = " ";
          const next = typed + ch;
          if (ja ? ROMAJI.accepts(line, next) : goal.indexOf(next) === 0) typed = next;
        },
        get typed() { return typed; }
      };
    };
    // events: field values in order; "R" resets the field to its dots (an input event that was not mid-composition).
    const viaField = (line, events) => {
      const g = model(line);
      const BASE = "...";
      let last = BASE;
      let took = [true, true, true];
      for (const v of events) {
        if (v === "R") { last = BASE; took = [true, true, true]; continue; }
        const d = fieldDiff(last, v, took);
        for (let i = 0; i < d.back; i += 1) g.key("Backspace");
        const now = took.slice(0, d.keep);
        for (const ch of d.add) { const before = g.typed; g.key(ch); now.push(g.typed !== before); }
        took = now;
        last = v;
      }
      return g.typed;
    };
    const viaKeys = (line, keys) => { const g = model(line); for (const k of keys) g.key(k); return g.typed; };
    const letters = (s) => s.split("").flatMap((c) => ["..." + c, "R"]);
    const cases = [
      // Plain letters, one input event each (the field resets after each).
      ["Don't stop, Bob!", letters("don't"), ["d", "o", "n", "'", "t"], "smart-punctuation-free letters"],
      // iPhone smart punctuation: the apostrophe arrives curly.
      ["Don't stop, Bob!", letters("don\u2019t stop"), "don't stop".split(""), "a curly apostrophe types '"],
      // Backspace on the dot baseline deletes the last letter typed, as the key does.
      ["Hello there.", [...letters("hel"), "..", "R", "..", "R"], ["h", "e", "l", "Backspace", "Backspace"], "Backspace past the dots"],
      // A keyboard composing a word (Gboard): a refused letter stays in the field; its correction
      // must not delete a good letter.
      ["Hello there.", ["...h", "...he", "...hel", "...helo", "...hello", "R"], ["h", "e", "l", "o", "l", "o"], "an autocorrected composing word"],
      ["Hello there.", ["...h", "...he", "...hex", "...he", "...hel", "R"], ["h", "e", "l"], "a refused letter deleted while composing (it was never in the line: nothing else goes)"],
      // Autocorrect or a suggestion inserting a whole word at once.
      ["The cat sat.", ["...the ", "R", "...cat", "R"], "the cat".split(""), "a whole word inserted"],
      // An en dash from smart punctuation in a hyphenated name types the space.
      ["Hello. My name is Ann-Marie.", letters("hello my name is ann\u2013marie"), "hello my name is ann-marie".split(""), "an en dash types -"],
      // Japanese: a kana IME composing types nothing; the romaji after it goes in.
      ["こんにちは。", ["...こ", "...こん", "R", ...letters("konnichiha")], "konnichiha".split(""), "kana from an IME are refused, not counted"],
      ["こんにちは。", ["...k", "...ko", "...kon", "...konn", "...konni", "R"], "konni".split(""), "romaji composed in one go"],
      ["こんにちは。", ["...k", "...kx", "...ko", "R", ...letters("nnichiha")], "konnichiha".split(""), "a refused key fixed while composing (it was never in the line)"]
    ];
    for (const [line, events, keys, what] of cases) {
      const a = viaField(line, events);
      const b = viaKeys(line, keys);
      check(a === b, `phone Type field, ${what} ("${line}"): the field gives "${a}", keys give "${b}"`);
    }
  }
}
// The kana school's answer box and Kana Rain fold a phone's smart punctuation as the game's Type
// field does (fieldDiff): ’ ‘ ʼ to ' (n' for ん), ‐ – — to - (ー).
{
  const kanaSrc = fs.readFileSync(path.join(ROOT, "assets/js/language-hell-kana.js"), "utf8");
  const gamesSrc = fs.readFileSync(path.join(ROOT, "assets/js/language-hell-kana-games.js"), "utf8");
  for (const [name, src] of [["kana school (foldIme)", kanaSrc], ["Kana Rain (onInput)", gamesSrc]]) {
    check(/\[\\u2018\\u2019\\u02bc\\uff07\]\/g, "'"/.test(src), `${name}: curly apostrophes (’ ‘ ʼ) should fold to '`);
    check(/\[\\uff0d\\u2010-\\u2015\]\/g, "-"/.test(src), `${name}: dashes (‐ – —) should fold to -`);
  }
}
// English clip manifest lists exactly the clips on disk.
{
  const em = JSON.parse(fs.readFileSync(path.join(CLIPS, "manifest.json"), "utf8")).voices || {};
  const dirs = fs.readdirSync(CLIPS).filter((d) => fs.statSync(path.join(CLIPS, d)).isDirectory());
  for (const who of new Set([...dirs, ...Object.keys(em)])) {
    const disk = dirs.includes(who) ? fs.readdirSync(path.join(CLIPS, who)).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)).sort() : [];
    check(JSON.stringify(disk) === JSON.stringify([...(em[who] || [])].sort()), `voice-lines manifest: ${who} differs from the files on disk`);
  }
}

// --- i18n: no key defined twice in one language pack (the later copy silently wins) ---
{
  const src = fs.readFileSync(path.join(ROOT, "assets/js/language-hell-i18n.js"), "utf8").split("\n");
  let pack = null;
  let seen = null;
  src.forEach((line, i) => {
    const head = /^    ([a-z]{2}): \{/.exec(line);
    if (head) { pack = head[1]; seen = new Map(); return; }
    const key = /^      ([A-Za-z0-9_]+):/.exec(line);
    if (!pack || !key) return;
    check(!seen.has(key[1]), `i18n ${pack}: key "${key[1]}" defined twice (lines ${seen.get(key[1])} and ${i + 1})`);
    seen.set(key[1], i + 1);
  });
}

// --- Japanese study (study=ja): romaji matcher and DATA_JA lines -------------
{
  const r = runRomajiChecks();
  checks += r.checks;
  failures.push(...r.failures);
}
let jaLines = 0;
// An entry is { ja, romaji, en, kr }; the romaji must type the kana line.
function checkJaEntry(e, where) {
  check(!!e && typeof e.ja === "string" && e.ja.trim().length > 0, `${where}: no ja text`);
  if (!e || typeof e.ja !== "string") return;
  for (const k of ["romaji", "en", "kr"]) check(typeof e[k] === "string" && e[k].trim().length > 0, `${where}: "${e.ja}" has no ${k}`);
  const bad = ROMAJI.untypeable(e.ja);
  check(bad.length === 0, `${where}: "${e.ja}" has characters romaji can't type: ${bad.join(" ")}`);
  const kana = e.ja.replace(/\{name\}/g, "Hero");
  check(ROMAJI.hintRomaji(kana).length > 0, `${where}: "${e.ja}" has nothing to type`);
  if (typeof e.romaji === "string") {
    const typed = e.romaji.replace(/\{name\}/g, "hero").toLowerCase().replace(/[^a-z'-]/g, "");
    check(ROMAJI.isComplete(kana, typed), `${where}: romaji "${e.romaji}" does not type "${e.ja}"`);
  }
  jaLines += 1;
}
check(!!DATA_JA && !!DATA_JA.talks, "DATA_JA: language-hell-ja-data.js has no talks");
if (DATA_JA && DATA_JA.talks) {
  const jaScript = (talk, dlvl) => {
    return floorPack(DATA_JA.talks[talk], dlvl);
  };
  for (const dlvl of TRIAL_FLOORS) {
    const onFloor = DATA.monsters.filter((m) => m.minDun <= dlvl && dlvl <= m.maxDun);
    const families = [...new Set(onFloor.map((m) => m.talk || m.id))];
    for (const f of families) {
      const lines = jaScript(f, dlvl);
      check(lines.length > 0, `DATA_JA: ${f} has nothing to say on floor ${dlvl}`);
      lines.forEach((e, i) => checkJaEntry(e, `DATA_JA ${f} floor ${dlvl} #${i + 1}`));
      // Floor 1 is kana only (kanji with readings, 日本[にほん], may start on floor 2).
      if (dlvl === 1) lines.forEach((e) => check(!/\[/.test((e && e.ja) || ""), `DATA_JA ${f} floor 1: "${e && e.ja}" uses kanji (floor 1 is kana only)`));
    }
    // Openings must not be prefixes of each other in romaji (first letters pick the target),
    // per scene: talkScript() serves one scene's lines, in order, so its first line opens.
    // Every monster has scene 1 lines, so it always has something to say.
    for (const f of families) check(jaScript(f, dlvl).some((e) => (e.scene || 1) === 1), `DATA_JA: ${f} has no scene 1 lines on floor ${dlvl}`);
    const scenes = [...new Set(families.flatMap((f) => jaScript(f, dlvl).map((e) => e.scene || 1)))];
    for (const sc of scenes) {
      const openings = families.map((f) => [f, ROMAJI.hintRomaji((jaScript(f, dlvl).find((e) => (e.scene || 1) === sc) || {}).ja || "")]);
      for (const [a, oa] of openings) {
        for (const [b, ob] of openings) {
          if (a >= b || !oa || !ob) continue;
          check(!oa.startsWith(ob) && !ob.startsWith(oa), `DATA_JA floor ${dlvl} scene ${sc}: openings of ${a} ("${oa}") and ${b} ("${ob}") collide`);
        }
      }
    }
  }
  // Scenes run 1..n without a gap, and each of floors 1 and 2 (floor 3 repeats floor 2's lines) has enough lines of every scene to open the
  // next one there (SCENE_CLEAR lines beaten).
  const gameSrc = fs.readFileSync(path.join(JS, "language-hell.js"), "utf8");
  const clearN = Number((gameSrc.match(/const SCENE_CLEAR = (\d+);/) || [])[1]);
  check(clearN > 0, "language-hell.js: SCENE_CLEAR not found");
  const sceneLines = {};
  for (const pack of Object.values(DATA_JA.talks)) {
    for (const [fl, list] of Object.entries(pack)) {
      for (const e of list || []) ((sceneLines[e.scene || 1] = sceneLines[e.scene || 1] || {})[fl] = sceneLines[e.scene || 1][fl] || new Set()).add(e.ja);
    }
  }
  const lastScene = Math.max(...Object.keys(sceneLines).map(Number));
  check(lastScene >= 17, `DATA_JA: the last scene is ${lastScene}, want the 17 scenes of lessons 1-8`);
  for (let sc = 1; sc <= lastScene; sc += 1) {
    for (const fl of [1, 2]) {
      const n = ((sceneLines[sc] || {})[fl] || new Set()).size;
      check(n >= clearN, `DATA_JA scene ${sc}: ${n} lines on floor ${fl}, fewer than the ${clearN} that open the next scene`);
    }
  }
  // Every scene has a name in the three languages, and the Course setting's last lesson opens the
  // last scene.
  const uiText = window.LANGUAGE_HELL_I18N.ui;
  const lessonScene = JSON.parse((gameSrc.match(/const LESSON_SCENE = (\[[^\]]*\]);/) || [])[1] || "[]");
  for (let sc = 1; sc <= lastScene; sc += 1) {
    const missing = ["en", "jp", "kr"].filter((l) => !(uiText[l] || {})["scene" + sc]);
    check(!missing.length, `i18n: scene${sc} has no name in ${missing.join(", ")}`);
  }
  const courseTop = lessonScene[lessonScene.length - 1];
  check(courseTop === lastScene, `language-hell.js: LESSON_SCENE ends at scene ${courseTop}, the last scene is ${lastScene}`);
  // Playing Step by step, no player is ever stuck in a scene, however hard they hit.
  runDealChecks(gameSrc, DATA, GEN, DATA_JA, check);
  if (DATA_JA.tutor) checkJaEntry(DATA_JA.tutor, "DATA_JA tutor");
  for (const [w, e] of Object.entries(DATA_JA.words || {})) checkJaEntry(e, `DATA_JA word ${w}`);
}

// --- Kana school (Learn Japanese) ------------------------------------------------
{
  const scripts = { hira: /^[\u3041-\u3096]+$/, kata: /^[\u30a1-\u30f6]+$/ };
  const seen = new Set();
  for (const script of ["hira", "kata"]) {
    const rows = KANA.ROWS.filter((r) => r.script === script);
    const count = (g) => rows.filter((r) => r.group === g).reduce((n, r) => n + r.units.length, 0);
    check(count("basic") === 46, `kana ${script}: ${count("basic")} basic kana, want 46`);
    check(count("voiced") === 25, `kana ${script}: ${count("voiced")} voiced kana, want 25`);
    check(count("combo") === 33, `kana ${script}: ${count("combo")} combined kana, want 33`);
    for (const r of rows) {
      for (const u of r.units) {
        const info = KANA.UNITS[u];
        check(scripts[script].test(u), `kana ${u}: not ${script}`);
        check(!seen.has(u), `kana ${u}: listed twice`);
        seen.add(u);
        check(info.accept[0] === info.romaji, `kana ${u}: canonical romaji is not the first accepted spelling`);
        for (const a of info.accept) {
          check(/^[a-z']+$/.test(a), `kana ${u}: bad spelling "${a}"`);
          check(KANA.judge(u, a) === "ok", `kana ${u}: "${a}" not accepted`);
        }
        check(/^\/assets\/audio\/language-hell\/kana\/[a-z]+\.mp3$/.test(KANA.soundUrl(u)), `kana ${u}: bad sound url`);
      }
    }
  }
  // Extended katakana (ファ ティ ヴ…): one optional group after every other row, outside the
  // 208 that progress, the tests and the floors count; ファ reads as one kana inside a word.
  {
    const ext = KANA.ROWS.filter((r) => r.group === "extra");
    const extUnits = ext.flatMap((r) => r.units);
    check(extUnits.length === 14, `kana extended: ${extUnits.length} kana, want 14`);
    check(ext.every((r) => r.script === "kata" && r.index > KANA.ROWS.filter((x) => x.group !== "extra").length - 1), "kana extended: rows must be katakana and come after every other row");
    check(KANA.progress().total === 208, `kana progress: total ${KANA.progress().total}, want 208 (extended kana are optional)`);
    check(extUnits.every((u) => KANA.UNITS[u].hira === ""), "kana extended: no hiragana twin expected");
    check(KANA.tokens("ファン").join("|") === "ファ|ン" && KANA.tokens("パーティー").join("|") === "パ|ー|ティ|ー", `kana extended: tokens split ${KANA.tokens("ファン").join("|")} / ${KANA.tokens("パーティー").join("|")}`);
  }
  // Daily goal: local-day keys roll over months and years (the streak compares today with yesterday).
  {
    const jan1 = new Date(2027, 0, 1, 9).getTime();
    check(KANA.dayKey(jan1) === "2027-01-01" && KANA.dayKey(jan1, 1) === "2026-12-31", `kana goal: dayKey ${KANA.dayKey(jan1)} / ${KANA.dayKey(jan1, 1)}`);
    check(KANA.dayKey(new Date(2028, 2, 1, 0, 5).getTime(), 1) === "2028-02-29", "kana goal: dayKey misses the leap day");
    check(KANA.GOAL >= 5 && KANA.GOAL <= 20, `kana goal: ${KANA.GOAL} a day is not gentle`);
  }
  // Practice words: every kana is taught, the shown answer is accepted, meanings exist.
  const words = new Set();
  for (const [w, en, kr] of KANA.WORDS) {
    check(!words.has(w), `kana word ${w}: listed twice`);
    words.add(w);
    check(KANA.tokens(w).join("") === w, `kana word ${w}: has characters the school does not teach`);
    check(KANA.judgeWord(w, KANA.wordRomaji(w)) === "ok", `kana word ${w}: its own romaji "${KANA.wordRomaji(w)}" is not accepted`);
    check(!!en && !!kr, `kana word ${w}: missing en or kr meaning`);
  }
  // Words come in teaching order (grouped by the row that completes them), and every row
  // except katakana a (vowel-only katakana words barely exist) opens at least two words.
  {
    const rowOf = {};
    KANA.ROWS.forEach((r) => r.units.forEach((u) => { rowOf[u] = r.index; }));
    // The row that opens a word: its last kana's row (っ ッ ー count as their TAUGHT_BY kana), and a
    // hiragana long vowel waits for the first combined row too (KANA.wordRow).
    const unlock = (w) => {
      const r = Math.max(...KANA.tokens(w).map((t) => rowOf[KANA.TAUGHT_BY[t] || t]));
      return Number.isInteger(r) ? Math.max(r, KANA.wordRow(w)) : r;
    };
    let prev = -1;
    const opened = {};
    for (const [w] of KANA.WORDS) {
      const u = unlock(w);
      check(Number.isInteger(u), `kana word ${w}: uses a kana no row teaches`);
      check(u >= prev, `kana word ${w}: out of teaching order (opens at row ${u} after a row ${prev} word)`);
      prev = u;
      opened[u] = (opened[u] || 0) + 1;
    }
    for (const r of KANA.ROWS) {
      if (r.id === "kata:a") continue;
      check((opened[r.index] || 0) >= 2, `kana words: row ${r.id} opens ${opened[r.index] || 0} words (want 2+)`);
    }
  }
  // Course order (BJ1): voiced rows right after their plain row, ま-わ after them; saves from the old
  // order (hero.kana.u counted あ…わ, voiced, combined) keep every row they had open.
  {
    const ids = KANA.ROWS.map((r) => r.id);
    check(ids.slice(0, 15).join(" ") === "hira:a hira:ka hira:ga hira:sa hira:za hira:ta hira:da hira:na hira:ha hira:ba hira:pa hira:ma hira:ya hira:ra hira:wa", `kana rows: not in course order (${ids.slice(0, 15).join(" ")})`);
    const OLD = ["a", "ka", "sa", "ta", "na", "ha", "ma", "ya", "ra", "wa", "ga", "za", "da", "ba", "pa", "kya", "nya", "rya", "bya"];
    const oldIds = ["hira", "kata"].flatMap((sc) => OLD.map((id) => sc + ":" + id));
    for (let u = 0; u < oldIds.length; u += 1) {
      const nu = KANA.migrateFrontier(u);
      const was = new Set(oldIds.slice(0, u + 1));
      check(ids.slice(0, nu + 1).every((id) => was.has(id)), `kana save v1 u=${u}: opens ${ids[nu]} it never had`);
      check(nu + 1 >= ids.length || !was.has(ids[nu + 1]), `kana save v1 u=${u}: stops before ${ids[nu + 1]} it had open`);
      const kept = KANA.oldOpenIds(u);
      check([...was].every((id) => kept[id]), `kana save v1 u=${u}: forgets a row it had open`);
    }
    for (const set of [...KANA.LOOK_DRILL.hira, ...KANA.LOOK_DRILL.kata]) for (const c of set) check(!!KANA.UNITS[c], `look-alike drill: ${c} is not taught`);
  }
  // Kanji tab: built from DATA_JA.kanji (one card per word, readings merged); every reading is
  // kana the school teaches and accepted as typed, meanings exist, sound URL is a kana-words clip.
  const kanji = KANA.kanjiList();
  check(kanji.length > 0, "kanji: the list is empty");
  for (const [k, reading, en, kr, readings] of kanji) {
    check(!KANA.UNITS[k] && /^[\u4e00-\u9fff々]+$/.test(k), `kanji ${k}: not a kanji word`);
    for (const r of readings) {
      check(KANA.tokens(r).join("") === r, `kanji ${k}: reading ${r} has kana the school does not teach`);
      check(KANA.judgeWord(r, KANA.wordRomaji(r)) === "ok", `kanji ${k}: reading romaji "${KANA.wordRomaji(r)}" is not accepted`);
    }
    check(readings[0] === reading, `kanji ${k}: first reading mismatch`);
    check(!!en && !!kr, `kanji ${k}: missing en or kr meaning`);
    check(/^\/assets\/audio\/language-hell\/kana-words\/[a-z]+\.mp3$/.test(KANA.soundUrl(k)), `kanji ${k}: bad sound url ${KANA.soundUrl(k)}`);
  }
  // Context readings: a card with a sentence takes only that sentence's reading; another real
  // reading is "other" (a try again, not a miss); with no sentence every listed reading is ok.
  for (const kj of kanji) {
    for (const ex of kj[5]) {
      check(kj[4].includes(ex.reading) && ex.ja.includes(kj[0] + "[" + ex.reading + "]"), `kanji ${kj[0]}: example reading ${ex.reading} not in ${ex.ja}`);
      check(KANA.judgeKanji(kj, KANA.wordRomaji(ex.reading), ex.reading) === "ok", `kanji ${kj[0]}: sentence reading ${ex.reading} (romaji) not ok`);
      check(KANA.judgeKanji(kj, ex.reading, ex.reading) === "ok", `kanji ${kj[0]}: sentence reading ${ex.reading} (hiragana) not ok`);
      for (const r of kj[4].concat(KANA.KANJI_OTHER[kj[0]] || [])) {
        if (r === ex.reading || KANA.wordRomaji(ex.reading).startsWith(KANA.wordRomaji(r))) continue;
        check(KANA.judgeKanji(kj, r, ex.reading) === "other", `kanji ${kj[0]}: ${r} in ${ex.ja} should be other, got ${KANA.judgeKanji(kj, r, ex.reading)}`);
        check(KANA.judgeKanji(kj, KANA.wordRomaji(r), ex.reading) === "other", `kanji ${kj[0]}: ${KANA.wordRomaji(r)} in ${ex.ja} should be other`);
      }
    }
    for (const r of kj[4]) check(KANA.judgeKanji(kj, r) === "ok", `kanji ${kj[0]}: no sentence, listed ${r} should be ok`);
    check(KANA.judgeKanji(kj, "qqq") === "no" && KANA.judgeKanji(kj, "qqq", kj[1]) === "no", `kanji ${kj[0]}: qqq should be a miss`);
  }
  // A word there is a course card or one of the joyo words (a file of its own, loaded late).
  const joyo = {};
  new Function("window", fs.readFileSync(path.join(JS, "language-hell-kanji-joyo.js"), "utf8"))(joyo);
  const JOYO = joyo.LANGUAGE_HELL_KANJI_JOYO.BY;
  for (const [w, rs] of Object.entries(KANA.KANJI_OTHER)) {
    const card = kanji.find((kj) => kj[0] === w), taught = card ? card[4] : JOYO[w] ? [JOYO[w].r] : [];
    check(card || JOYO[w], `KANJI_OTHER: ${w} is neither a kanji card nor a joyo word`);
    for (const r of rs) check(KANA.tokens(r).join("") === r && !taught.includes(r), `KANJI_OTHER ${w}: ${r} untaught kana or already listed`);
  }
  {
    const nana = kanji.find((kj) => kj[0] === "七");
    if (nana) {
      check(KANA.judgeKanji(nana, "shichi", "しち") === "ok" && KANA.judgeKanji(nana, "しち", "しち") === "ok", "七 しち sentence: shichi / しち ok");
      check(KANA.judgeKanji(nana, "nana", "しち") === "other" && KANA.judgeKanji(nana, "なな", "しち") === "other", "七 しち sentence: nana is other");
      check(KANA.judgeKanji(nana, "shi", "しち") === "part", "七 しち sentence: shi waits");
      check(KANA.kanjiAnswer(nana, "しち").indexOf("しち") === 0, "七 しち sentence: answer leads with しち");
    }
    const yon = kanji.find((kj) => kj[0] === "四");
    if (yon) check(KANA.judgeKanji(yon, "shi", "よん") === "other" && KANA.judgeKanji(yon, "yon", "よん") === "ok", "四 よん sentence: shi other, yon ok");
  }
  // Example sentences play kanji-ex/<clipSlug(ex.ja)>.mp3 (ja-voices' names) after the answer.
  for (const e of DATA_JA.kanji || []) {
    if (!e || !e.ex) continue;
    const want = "/assets/audio/language-hell/kanji-ex/" + ROMAJI.clipSlug(e.ex.ja) + ".mp3";
    check(KANA.exampleUrl(e.ex) === want && /\/[a-z][a-z-]*\.mp3$/.test(want), `kanji ${e.word}: example clip url ${KANA.exampleUrl(e.ex)} (want ${want})`);
    // ...and the clip is there (Naoko says them: see the top of tools/ja_voice/bake_ja.py).
    check(fs.existsSync(path.join(ROOT, want)), `kanji ${e.word}: no example clip ${want}`);
  }
  // No kanji-ex clip is left over from an example that is gone.
  {
    const used = new Set((DATA_JA.kanji || []).filter((e) => e && e.ex).map((e) => ROMAJI.clipSlug(e.ex.ja) + ".mp3"));
    const dir = path.join(ROOT, "assets", "audio", "language-hell", "kanji-ex");
    if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith(".mp3")) check(used.has(f), `kanji-ex/${f}: no kanji example uses it`);
  }
  for (const [w] of KANA.WORDS) check(/^\/assets\/audio\/language-hell\/kana-words\/[a-z]+\.mp3$/.test(KANA.wordSoundUrl(w)), `kana word ${w}: bad sound url ${KANA.wordSoundUrl(w)}`);
  // Every practice word has its clip (Naoko says them: see the top of tools/ja_voice/bake_ja.py).
  for (const [w] of KANA.WORDS) check(fs.existsSync(path.join(ROOT, KANA.wordSoundUrl(w))), `kana word ${w}: no clip ${KANA.wordSoundUrl(w)}`);
  for (const set of KANA.LOOKALIKE) for (const c of set) check(!!KANA.UNITS[c], `kana look-alike ${c} is not taught`);
  // Checkpoint tests: each line is in its own script only and passes with its own romaji
  // (with or without the spaces); the kanji sets hold every kanji card exactly once.
  for (const script of ["hira", "kata"]) {
    for (const line of KANA.TEST_SENT[script]) {
      const toks = KANA.tokens(line);
      check(toks.join("") === line.replace(/ /g, ""), `test line ${line}: has characters the school does not teach`);
      check(toks.every((u) => (KANA.UNITS[KANA.TAUGHT_BY[u] || u] || { script: script }).script === script || u === "ー"), `test line ${line}: mixes scripts`);
      const r = KANA.wordRomaji(line);
      check(KANA.judgeWord(line, r) === "ok", `test line ${line}: its own romaji "${r}" is not accepted`);
      const spaced = line.split(" ").map((w) => KANA.wordRomaji(w)).join(" ");
      check(KANA.judgeWord(line, spaced) === "ok", `test line ${line}: spaced romaji "${spaced}" is not accepted`);
      // The answer box takes at least TEST_MAX letters in a test: room for the long spelling too.
      const longest = line.split(" ").map((w) => KANA.wordRomaji(w).replace(/([aiueo])/g, "$1$1")).join(" ");
      check(longest.length <= KANA.TEST_MAX, `test line ${line}: "${longest}" is longer than the answer box (${KANA.TEST_MAX})`);
    }
  }
  // Test lines and kanji readings with the learner spellings (si/ti/tu/zi/hu/sya..., ー as the
  // vowel again, を/ヲ as o): all accepted. Common slips (a dropped っ, long vowel or ー, a single n
  // before a vowel or the な row, m for ん) are refused with a tip, never silently.
  {
    const SUBS = [["shi", "si"], ["chi", "ti"], ["tsu", "tu"], ["ji", "zi"], ["fu", "hu"], ["sha", "sya"], ["sho", "syo"], ["shu", "syu"],
      ["cha", "tya"], ["cho", "tyo"], ["ja", "zya"], ["ju", "zyu"], ["jo", "zyo"], ["wo", "o"]];
    const items = [...KANA.TEST_SENT.hira, ...KANA.TEST_SENT.kata, ...(DATA_JA.kanji || []).map((k) => k.reading)];
    for (const w of items) {
      const r = KANA.wordRomaji(w);
      for (const [a, b] of SUBS) if (r.includes(a)) check(KANA.judgeWord(w, r.split(a).join(b)) === "ok", `${w}: "${r.split(a).join(b)}" (${a} as ${b}) is not accepted`);
      if (r.includes("-")) check(KANA.judgeWord(w, r.replace(/([aiueo])-/g, "$1$1")) === "ok", `${w}: ー typed as its vowel again is not accepted`);
      const slips = [r.replace(/([kstpgzdbcfhj])\1/, "$1"), r.replace(/ou/, "o"), /[td]e ?i ?(ru|ma|ta|te|na)/.test(r) ? r : r.replace(/ei/, "e"), r.replace(/nn([aiueo])/, "n$1"), r.replace(/n'/, "n"), r.replace(/n([bmp])/, "m$1"), r.replace(/-/, "")];
      for (const v of slips) {
        if (v === r) continue;
        check(KANA.judgeWord(w, v) !== "ok", `${w}: the slip "${v}" is accepted`);
        const t = v.replace(/ /g, "");
        let i = 0;
        while (i < t.length && ROMAJI.accepts(w, t.slice(0, i + 1))) i += 1;
        const tip = i >= t.length ? ROMAJI.slipTip(w, t, "") : ROMAJI.slipTip(w, t.slice(0, i), t.charAt(i));
        check(!!tip, `${w}: the slip "${v}" gets no tip`);
      }
    }
  }
  {
    const sets = KANA.kanjiSets();
    const seen = sets.flat();
    check(sets.length >= 2 && sets.every((s) => s.length >= 3 && s.length <= 9), `kanji sets: ${sets.map((s) => s.length).join(",")} cards (want 3-9 each)`);
    check(new Set(seen).size === seen.length && seen.length === kanji.length, `kanji sets: ${seen.length} cards, ${kanji.length} kanji (each once)`);
  }
  for (const [small, base] of Object.entries(KANA.TAUGHT_BY)) check(!!KANA.UNITS[base], `kana: ${small} taught by unknown ${base}`);
  // The school hut and scribe exist only when asked for, and the scribe can be reached.
  const plain = GEN.createTown();
  check(!plain.npcs.some((n) => n.id === KANA.NPC), "town: scribe shows up without the school option");
  check(!plain.buildings.some((b) => b.label === "schoolSign"), "town: school hut shows up without the school option");
  const town = GEN.createTown({ school: true });
  const scribe = town.npcs.find((n) => n.id === KANA.NPC);
  check(!!scribe, "town: no scribe with the school option");
  if (scribe) {
    const dist = GEN.bfs(town.kind, town.start.x, town.start.y);
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (dist[scribe.y + dy] || [])[scribe.x + dx] >= 0);
    check(near, "town: scribe not reachable from the town start");
    check(dist[town.down.y][town.down.x] >= 0, "town (school): cathedral not reachable");
  }
  for (const key of ["scribeName", "schoolSign"]) check(!!ui.en[key], `ui.en: no ${key}`);
}

// --- Every Japanese line with odd hero names, typed fast (no spaces) ----------------------
// Names keep letters, space, ' and - (heroName); each {name} line must complete with the name typed
// as written or without its punctuation, and the data's own romaji must complete every line.
{
  const NAMES = ["Hero", "Ann-Marie", "O'Neil", "Mary Jane", "Nn", "N'", "Jun", "Anne", "Bo-", "-o", "Oo", "Wa", "X"];
  const lines = [];
  (function walk(v) {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      if (typeof v.ja === "string") lines.push(v);
      Object.values(v).forEach(walk);
    }
  })(DATA_JA);
  let nameLines = 0;
  for (const e of lines) {
    const hasName = e.ja.includes("{name}");
    if (hasName) nameLines += 1;
    for (const nm of hasName ? NAMES : ["Hero"]) {
      const line = e.ja.replace(/\{name\}/g, nm);
      const fast = (ROMAJI.hintRomaji(line) || "").toLowerCase().replace(/[^a-z'-]/g, "");
      check(ROMAJI.isComplete(line, fast), `ja line ${line}: its romaji typed fast "${fast}" does not complete it`);
      if (e.romaji) {
        const own = e.romaji.replace(/\{name\}/g, nm).toLowerCase().replace(/[^a-z'-]/g, "");
        check(ROMAJI.isComplete(line, own), `ja line ${line}: the data romaji "${e.romaji}" does not complete it`);
      }
      if (hasName) {
        const typedName = nm.toLowerCase().replace(/[^a-z'-]/g, "");
        const bare = fast.replace(typedName, nm.toLowerCase().replace(/[^a-z]/g, ""));
        check(ROMAJI.isComplete(line, bare), `ja line ${line}: the name typed without its punctuation ("${bare}") does not complete it`);
        // A wrong key inside the name is not a kana slip: no tip.
        const at = fast.lastIndexOf(typedName);
        if (at >= 0 && typedName.length > 1) check(ROMAJI.slipTip(line, fast.slice(0, at + 1), "q") === "", `ja line ${line}: a slip inside the name gets a kana tip`);
      }
    }
  }
  check(nameLines >= 1, "ja lines: no {name} line to test hero names on");
}

// --- Play-as characters (language-hell-chars.js) ---------------------------------------
{
  check(!!CHARS, "chars: LANGUAGE_HELL_CHARS missing");
  if (CHARS) {
    check(CHARS.IDS[0] === "hero" && CHARS.IDS.length === 5, "chars: the hero first, then four characters");
    check(CHARS.clean("nobody") === "hero" && CHARS.clean("wick") === "wick", "chars: clean() falls back to the hero");
    const seen = new Set();
    for (const id of CHARS.IDS) {
      const c = CHARS.get(id);
      for (const l of ["en", "jp", "kr"]) {
        check(!!(c.name && c.name[l]), `chars ${id}: no ${l} name`);
        check(!!(c.about && c.about[l]), `chars ${id}: no ${l} line about them`);
        if (c.name && c.name[l]) {
          check(!seen.has(l + c.name[l]), `chars ${id}: ${l} name "${c.name[l]}" used twice`);
          seen.add(l + c.name[l]);
        }
      }
      check(/^#[0-9a-f]{6}$/i.test(c.color || ""), `chars ${id}: no colour`);
      if (id === "hero") continue;
      for (const lang of ["en", "ja"]) {
        const set = CHARS.LINES[id] && CHARS.LINES[id][lang];
        check(!!set, `chars ${id}: no ${lang} lines`);
        if (!set) continue;
        for (const k of CHARS.KEYS) check(typeof set[k] === "string" && set[k].trim().length > 0, `chars ${id} ${lang}: no "${k}" line`);
        check(Object.keys(set).every((k) => CHARS.KEYS.includes(k)), `chars ${id} ${lang}: a line with an unknown key`);
        // Japanese lines in kana (the bake reads them as written); ん typed as n/nn only matters for typing.
        if (lang === "ja") for (const k of CHARS.KEYS) check(!/[a-z]/i.test(set[k] || ""), `chars ${id} ja ${k}: Latin letters in a Japanese line`);
      }
    }
    // The room relay knows the same characters (it sends anything else as the hero).
    const worker = fs.readFileSync(path.join(ROOT, "workers/language-hell-rooms/src/index.js"), "utf8");
    const wm = worker.match(/const CHARS = (\[[^\]]*\]);/);
    check(!!wm && JSON.stringify(JSON.parse(wm[1])) === JSON.stringify(CHARS.IDS), "chars: the room relay's CHARS should match LANGUAGE_HELL_CHARS.IDS (redeploy the worker after changing it)");
    // Clips (play-as/<id>/<en|ja>/<key>.mp3): once the folder is baked, every line has its clip
    // and no clip is left over. Before the bake the lines are simply silent.
    const pa = path.join(ROOT, "assets", "audio", "language-hell", "play-as");
    if (fs.existsSync(pa)) {
      for (const id of CHARS.IDS.slice(1)) for (const lang of ["en", "ja"]) {
        const dir = path.join(pa, id, lang);
        const have = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")) : [];
        for (const k of CHARS.KEYS) check(have.includes(k + ".mp3"), `chars ${id} ${lang}: no clip for "${k}" (play-as/${id}/${lang}/${k}.mp3)`);
        for (const f of have) check(CHARS.KEYS.includes(f.replace(/\.mp3$/, "")), `chars ${id} ${lang}: unused clip ${f}`);
      }
    }
    // Every moment has a line for every character in both languages.
    for (const m of CHARS.MOMENTS) for (const id of CHARS.IDS.slice(1)) for (const lang of ["en", "ja"]) check(!!CHARS.line(id, m, lang), `chars ${id}: no ${lang} line for ${m}`);
  }
}

// --- Kana school games (language-hell-kana-games.js) -----------------------------------
{
  check(!!GAMES, "kana games: LANGUAGE_HELL_KANA_GAMES missing");
  if (GAMES) {
    // Kana Rain: every accepted spelling catches its kana, and each shorter piece of it waits.
    for (const u of KANA.ALL) {
      for (const a of KANA.accepts(u)) {
        check(GAMES.judge(u, a) === "done", `kana rain ${u}: "${a}" does not catch it`);
        for (let i = 1; i < a.length; i += 1) {
          const j = GAMES.judge(u, a.slice(0, i));
          check(j === "part" || j === "done", `kana rain ${u}: "${a.slice(0, i)}" (start of "${a}") is judged a miss`);
        }
      }
      check(GAMES.judge(u, "zq") === "", `kana rain ${u}: "zq" should miss`);
    }
    // Two on screen: the lower one is caught; "n" waits while な could still follow, "ka" does not wait.
    const drops = [{ u: "か", y: 0.2 }, { u: "か", y: 0.6 }];
    check(GAMES.target(drops, "ka").hit === drops[1], "kana rain: the lower of two matching kana is not the one caught");
    const nn = GAMES.target([{ u: "ん", y: 0.1 }, { u: "な", y: 0.5 }], "n");
    check(nn.hit && nn.hit.u === "ん" && nn.wait, `kana rain: "n" with ん and な on screen should wait (got ${JSON.stringify(nn && { hit: nn.hit && nn.hit.u, wait: nn.wait })})`);
    const lone = GAMES.target([{ u: "ん", y: 0.1 }], "n");
    check(lone.hit && !lone.wait, 'kana rain: "n" with only ん on screen should catch it at once');
    check(!GAMES.target([{ u: "し", y: 0.1 }], "x").ok, 'kana rain: "x" for し should be a miss');
    // ん is n only (never m), and a wrong key gets the matcher's tip, a first key included.
    check(GAMES.judge("ん", "m") === "", 'kana rain: "m" should not catch ん');
    check(!GAMES.target([{ u: "ん", y: 0.1 }], "m").ok, 'kana rain: "m" for a lone ん should be a miss');
    const tipOf = (drops, typed, ch) => GAMES.slipTipFor(drops.map((u, i) => ({ u, y: i / 10 })), typed, ch);
    check(tipOf(["ん"], "", "m") === "tipNm", `kana rain: "m" for ん should get tipNm (got "${tipOf(["ん"], "", "m")}")`);
    check(tipOf(["し", "ん"], "", "m") === "tipNm", "kana rain: the ん tip should be found past a kana the key was not aimed at");
    check(tipOf(["きゃ"], "ki", "a") === "tipYa", `kana rain: "kia" for きゃ should get tipYa (got "${tipOf(["きゃ"], "ki", "a")}")`);
    check(tipOf(["し"], "", "x") === "", 'kana rain: "x" for し has no tip');
    check(tipOf(["か"], "k", "x") === "", 'kana rain: "kx" for か has no tip');
    check(KANA.judgeWord("しんぶん", "shimbun") === "no" && KANA.judgeWord("しんぶん", "shinbun") === "ok", "kana words: ん before b is n (shinbun), never m");
    check(KANA.judgeWord("こんにちは", "konnichiha") === "ok" && KANA.judgeWord("こんにちは", "konichiha") === "no", "kana words: ん before に needs nn");
    check(KANA.judgeWord("ほん", "hon") === "ok" && KANA.judgeWord("ほん", "honn") === "ok", "kana words: a final ん takes n or nn");
    // Pools: all of a script with "all"; nothing learned without it (no hero in node).
    check(GAMES.pool("hira", true).length === 104, `kana rain: hiragana pool ${GAMES.pool("hira", true).length}, want 104`);
    check(GAMES.pool("both", true).length === 222, `kana rain: both pool ${GAMES.pool("both", true).length}, want 222 (208 + 14 extended)`);
    check(GAMES.pool("hira", false).length === 0, "kana rain: unlearned kana in the learned-only pool");
    // Speed: faster (shorter fall and gap) as the streak grows, capped.
    check(GAMES.fallMs(10) < GAMES.fallMs(0) && GAMES.fallMs(30) === GAMES.fallMs(99), "kana rain: fall time should shrink with the streak and stop at 30");
    check(GAMES.spawnMs(10) < GAMES.spawnMs(0) && GAMES.fallMs(30) > 1500, "kana rain: spawn gap should shrink, and the fastest fall stay over 1.5 s");
    // Kanji Rain: each word ±1 s around the kanji speed (kana keep one speed); never under 3 s.
    {
      const mid = GAMES.rainFallMs(0, true, 0.5);
      check(GAMES.rainFallMs(0, false, 0) === GAMES.fallMs(0) && GAMES.rainFallMs(0, false, 1) === GAMES.fallMs(0), "kana rain: every drop should fall at one speed");
      check(Math.abs(GAMES.rainFallMs(0, true, 0) - (mid - 1000)) < 1e-6 && Math.abs(GAMES.rainFallMs(0, true, 1) - (mid + 1000)) < 1e-6, "kanji rain: a word should fall up to 1 s faster or slower than the kanji speed");
      check(GAMES.rainFallMs(99, true, 0) > 3000, "kanji rain: the fastest word should still take over 3 s");
    }
    check(GAMES.mult(0) === 1 && GAMES.mult(5) === 2 && GAMES.mult(100) === 5, "kana rain: multiplier should be 1, then +1 every 5 in a streak, up to 5");
    // Review credit: only clean catches, and only for a good round.
    const g = { right: 12, caught: { "あ": 1, "い": 1, "う": 1 }, landed: { "い": 1 }, slipped: { "う": 1 } };
    check(JSON.stringify(GAMES.creditUnits(g)) === '["あ"]', "kana rain: credit should skip landed and mis-keyed kana");
    check(GAMES.earnsCredit(g) && !GAMES.earnsCredit({ right: 11, landed: {} }), "kana rain: credit needs 12 caught and at most 2 landed");
    check(typeof KANA.credit === "function" && KANA.credit(["あ"], 5) === 0, "kana: credit() without a hero should give nothing");
    // Twin Trouble: look-alike sets name real kana; every question has n different choices, the
    // answer among them, one script and length, and no two a romaji cannot tell apart.
    for (const set of KANA.LOOKALIKE) for (const c of set) check(!!KANA.UNITS[c], `twin trouble: look-alike ${c} is not a school kana`);
    check(GAMES.sameSound("じ", "ぢ") && GAMES.sameSound("ズ", "ヅ") && !GAMES.sameSound("シ", "ツ"), "twin trouble: sameSound wrong for じ/ぢ, ズ/ヅ or シ/ツ");
    const everything = GAMES.pool("both", true);
    for (const u of KANA.ALL) {
      for (const n of [2, 3]) {
        const cs = GAMES.twinChoices(u, everything, n);
        const info = KANA.UNITS[u];
        check(cs.length === n && new Set(cs).size === n && cs.includes(u), `twin trouble ${u}: choices ${cs.join("")} (want ${n} different, with ${u})`);
        check(cs.every((c) => KANA.UNITS[c].script === info.script && c.length === u.length), `twin trouble ${u}: choices ${cs.join("")} mix scripts or lengths`);
        check(cs.every((c) => c === u || !GAMES.sameSound(c, u)), `twin trouble ${u}: choices ${cs.join("")} have two that sound the same`);
      }
    }
    const sh = GAMES.twinChoices("シ", everything, 2);
    check(GAMES.looks("シ").includes(sh.find((c) => c !== "シ")), `twin trouble: シ should be asked against a look-alike, got ${sh.join("")}`);
    // A small pool (the a-row only) still gives choices; the last kana never comes twice in a row.
    const small = KANA.ROWS[0].units;
    check(GAMES.twinChoices("あ", small, 3).length === 3, "twin trouble: a five-kana pool should still give 3 choices");
    let again = 0;
    for (let i = 0; i < 300; i += 1) if (GAMES.twinPick(small, "あ") === "あ") again += 1;
    check(again === 0, "twin trouble: the same kana came twice in a row");
    check(GAMES.twinMs(0) === 4500 && GAMES.twinMs(10) < GAMES.twinMs(0) && GAMES.twinMs(100) === 1600, "twin trouble: the bar should start at 4.5 s and shrink to 1.6 s");
    check(GAMES.twinCount(0) === 2 && GAMES.twinCount(8) === 3, "twin trouble: 2 choices, then 3 from a streak of 8");
    // Pair Up: hiragana+katakana pairs are real twins; every board has its pairs once each, and no
    // two cards read the same (じ/ぢ "ji", か/カ "ka" never share a board).
    const pk = GAMES.pairsPool("kata", "both", true);
    check(pk.length === 104 && pk.every((p) => KANA.UNITS[p.b].hira === p.a && KANA.UNITS[p.a].script === "hira"), `pair up: ${pk.length} hiragana+katakana pairs (want 104, each a real pair)`);
    for (const [mode, script] of [["romaji", "hira"], ["romaji", "both"], ["kata", "both"]]) {
      const pp = GAMES.pairsPool(mode, script, true);
      for (let i = 0; i < 200; i += 1) {
        const cards = GAMES.pairsDeal(pp, 6);
        const faces = cards.map((c) => c.face);
        const keys = {};
        for (const c of cards) keys[c.key] = (keys[c.key] || 0) + 1;
        check(cards.length === 12 && Object.values(keys).every((n) => n === 2), `pair up ${mode}/${script}: a board is not 6 pairs (${faces.join(" ")})`);
        check(new Set(faces).size === 12, `pair up ${mode}/${script}: two cards read the same (${faces.join(" ")})`);
        if (mode === "romaji") check(cards.every((c) => c.side === "a" || KANA.accepts(c.key)[0] === c.face), `pair up: a romaji card does not match its kana (${faces.join(" ")})`);
        const romaji = cards.filter((c) => c.side === "a").map((c) => KANA.romajiOf(c.units[0]));
        check(mode !== "romaji" || new Set(romaji).size === 6, `pair up ${mode}/${script}: two kana with the same romaji on a board`);
      }
    }
    // A small pool still deals what it has; the next board avoids the last one's pairs when it can.
    const pa = GAMES.pairsPool("romaji", "hira", true).filter((p) => KANA.ROWS[0].units.includes(p.key));
    check(GAMES.pairsDeal(pa, 6).length === 10, "pair up: a five-kana pool should deal 5 pairs");
    const p12 = GAMES.pairsPool("romaji", "hira", true).slice(0, 12);
    const first = GAMES.pairsDeal(p12, 6).map((c) => c.key);
    const next = GAMES.pairsDeal(p12, 6, first).map((c) => c.key);
    check(!next.some((k) => first.includes(k)), "pair up: the next board should not repeat the last board's pairs when the pool has enough");
    check(GAMES.pairsPeekMs(0) > GAMES.pairsPeekMs(2) && GAMES.pairsPeekMs(0) === 4000 && GAMES.pairsPeekMs(99) === 2500 && GAMES.pairsShowMs(0) === 1500 && GAMES.pairsShowMs(99) === 1000, "pair up: the look and the wrong-pair time should shrink each board, 4 s down to 2.5 s and 1.5 s down to 1 s");
    // Tile Scramble: every practice word of two tiles or more is in play; its own romaji covers all of its
    // tiles; decoys are look-alikes of the same script that are not in the word.
    const tw = GAMES.tilesPool("both", true);
    check(tw.length === KANA.WORDS.filter((w) => KANA.tokens(w[0]).length >= 2).length, `tile scramble: ${tw.length} words in play`);
    check(GAMES.tilesPool("hira", true).length + GAMES.tilesPool("kata", true).length === tw.length, "tile scramble: hiragana and katakana words should split the list");
    check(GAMES.tilesPool("both", false).length === 0, "tile scramble: words with unlearned kana in the learned-only pool");
    for (const [w] of tw) {
      const toks = KANA.tokens(w);
      const r = KANA.wordRomaji(w);
      check(GAMES.tilesCovered(toks, 0, r) === toks.length, `tile scramble ${w}: "${r}" does not cover all ${toks.length} tiles`);
      check(GAMES.tilesStarted(toks, 0, r.charAt(0)) === (GAMES.tilesCovered(toks, 0, r.charAt(0)) < 1) && !GAMES.tilesStarted(toks, 0, r) && !GAMES.tilesStarted(toks, 0, ""), `tile scramble ${w}: a first letter lights the first tile, a whole word none`);
      check(GAMES.tilesCovered(toks, 0, "q") === -1 || toks[0].startsWith("く") || toks[0].startsWith("ク"), `tile scramble ${w}: "q" should not match`);
      const tiles = GAMES.tilesDeal(w, 2);
      const extra = tiles.slice();
      for (const tk of toks) extra.splice(extra.indexOf(tk), 1);
      check(extra.length <= 2 && extra.every((c) => !toks.includes(c) && toks.some((u) => GAMES.looks(u).includes(c) && KANA.UNITS[c].script === KANA.UNITS[u].script)), `tile scramble ${w}: bad decoys ${extra.join("")}`);
      if (toks.length > 1) check(GAMES.tilesCovered(toks, 1, KANA.wordRomaji(toks.slice(1).join(""))) === toks.length - 1, `tile scramble ${w}: romaji after a tapped first tile does not cover the rest`);
    }
    check(GAMES.tilesDecoys(0) === 0 && GAMES.tilesDecoys(4) === 1 && GAMES.tilesDecoys(10) === 2, "tile scramble: decoys 0, then 1 from a streak of 4, 2 from 10");
    // Kanji modes: nothing known without a hero; with all, every kanji word pairs with its reading, boards
    // never show two cards that read the same, and Tile Scramble builds each reading from its own tiles.
    const kl = KANA.kanjiList();
    // Kanji pools: "every" is the whole list; true (the kana box) no longer opens the kanji, the set picker does.
    check(GAMES.kanjiPool(false).length === 0 && GAMES.kanjiPool("every").length === kl.length && kl.length >= 30, `kanji games: pool ${GAMES.kanjiPool("every").length} of ${kl.length} kanji words`);
    const kp = GAMES.pairsPool("kanji", "", "every");
    check(kp.every((p) => KANA.kanjiList().some((e) => e[0] === p.a && e[1] === p.b)), "pair up kanji: a pair is not a kanji word and its reading");
    for (let i = 0; i < 200; i += 1) {
      const faces = GAMES.pairsDeal(kp, 6).map((c) => c.face);
      check(faces.length === 12 && new Set(faces).size === 12, `pair up kanji: a board is not 6 pairs of different cards (${faces.join(" ")})`);
    }
    const kt = GAMES.tilesPool("", "every", "kanji");
    check(kt.length >= 20 && kt.every((w) => w[3] && KANA.tokens(w[0]).length >= 2), `tile scramble kanji: ${kt.length} words, each [reading, en, kr, kanji] of 2+ tiles`);
    for (const w of kt) check(GAMES.tilesCovered(KANA.tokens(w[0]), 0, KANA.wordRomaji(w[0])) === KANA.tokens(w[0]).length, `tile scramble kanji ${w[3]}: its reading's romaji does not cover its tiles`);
    // Party: every game when all kana are in; none without a hero; medals by score per round.
    check(JSON.stringify(GAMES.partyGames("both", true)) === '["rain","twins","pairs","tiles","chain","sort","truth","bingo","pop","gap","search","flash","brush","stones"]', `party: games with all kana ${GAMES.partyGames("both", true)}`);
    // Word Chain (しりとり): heads and tails as hiragana, small kana big, ー skipped.
    check(GAMES.chainHead("カメラ") === "か" && GAMES.chainTail("カメラ") === "ら", "word chain: カメラ starts with か and ends with ら");
    check(GAMES.chainTail("いしゃ") === "や" && GAMES.chainTail("コーヒー") === "ひ" && GAMES.chainTail("ほん") === "ん", "word chain: いしゃ -> や, コーヒー -> ひ, ほん -> ん");
    check(GAMES.chainTailIndex("コーヒー") === 2, "word chain: コーヒー lights ヒ (the token before the final ー)");
    const cw = GAMES.chainPool("both", true);
    const cl = GAMES.chainLinks(cw);
    check(cl.length >= 20, `word chain: only ${cl.length} words link up with all kana`);
    check(cl.every((w) => GAMES.chainTail(w[0]) !== "ん"), "word chain: a word ending in ん counted as linking");
    check(GAMES.chainLinks(GAMES.chainPool("both", false)).length === 0, "word chain: words link with nothing learned");
    for (const [w] of cl) {
      for (const n of [2, 3]) {
        for (const trap of [false, true]) {
          const q = GAMES.chainChoices(w, cw, n, trap);
          const tail = GAMES.chainTail(w);
          if (!q) { check(false, `word chain ${w}: no choices though it links`); continue; }
          const starts = q.choices.filter((x) => GAMES.chainHead(x) === tail);
          check(q.choices.length === n && new Set(q.choices).size === n && q.choices.includes(q.right) && !q.choices.includes(w), `word chain ${w}: choices ${q.choices.join(" ")}`);
          check(GAMES.chainHead(q.right) === tail && GAMES.chainTail(q.right) !== "ん", `word chain ${w}: right word ${q.right} does not follow`);
          // Only the right word starts right, apart from a trap that ends in ん.
          check(starts.every((x) => x === q.right || GAMES.chainTail(x) === "ん") && (trap || starts.length === 1), `word chain ${w}: two right answers (${starts.join(" ")})`);
        }
      }
    }
    {
      // A word used lately is the right answer only when nothing else follows.
      const nexts = (w) => cw.filter((x) => x[0] !== w && GAMES.chainHead(x[0]) === GAMES.chainTail(w) && GAMES.chainTail(x[0]) !== "ん").map((x) => x[0]);
      const w = cl.map((x) => x[0]).find((x) => nexts(x).length >= 2);
      const q = GAMES.chainChoices(w, cw, 2, false, null, nexts(w).slice(1));
      check(q.right === nexts(w)[0], `word chain ${w}: a recent word ${q.right} was the answer though ${nexts(w)[0]} was free`);
    }
    // Sort Rush: rules by pool; both sides of each rule disjoint and SORT_SIDE strong.
    const allK = GAMES.pool("both", true);
    const rules = GAMES.sortRules(allK);
    check(JSON.stringify(rules.map((r) => r.id)) === '["script","marks","rows"]', `sort rush: rules with all kana ${rules.map((r) => r.id)}`);
    for (const r of rules) check(r.a.length >= 3 && r.b.length >= 3 && r.a.every((u) => r.b.indexOf(u) < 0), `sort rush ${r.id}: sides too small or shared`);
    check(GAMES.sortRules(GAMES.pool("hira", true)).every((r) => r.id !== "script"), "sort rush: hiragana alone has a script rule");
    check(GAMES.marked("が") && GAMES.marked("ぱ") && GAMES.marked("ガ") && !GAMES.marked("か"), "sort rush: marks");
    check(GAMES.plainRow("か") === GAMES.plainRow("カ") && GAMES.plainRow("か") !== GAMES.plainRow("さ") && GAMES.plainRow("が") === -1 && GAMES.plainRow("きゃ") === -1, "sort rush: rows");
    check(GAMES.sortRule(allK, "script").id !== "script", "sort rush: the same rule twice in a row");
    {
      // Rows the only kind (hiragana alone, nothing marked): the next rule is two other rows.
      const hiraPlain = GAMES.pool("hira", true).filter((u) => GAMES.plainRow(u) >= 0);
      const r1 = GAMES.sortRule(hiraPlain, "");
      check(r1.id === "rows" && [...Array(20)].every(() => GAMES.sortRule(hiraPlain, r1.key).key !== r1.key), "sort rush: the same two rows twice in a row");
    }
    check(GAMES.sortMs(0) > GAMES.sortMs(20) && GAMES.chainMs(0) > GAMES.chainMs(20), "sort rush / word chain: the bar gets shorter with the streak");
    // True or False: half true, a false romaji is never one the kana reads as.
    {
      const K = window.LANGUAGE_HELL_KANA;
      let yes = 0;
      const pk = GAMES.pool("both", true);
      for (let i = 0; i < 2000; i += 1) {
        const q = GAMES.truthQ(pk, "");
        if (q.yes) { yes += 1; check(q.r === K.romajiOf(q.u), `true or false ${q.u}: "true" with ${q.r}`); }
        else check(K.accepts(q.u).indexOf(q.r) < 0 && q.r !== K.romajiOf(q.u), `true or false ${q.u}: "false" with its own romaji ${q.r}`);
      }
      check(yes > 850 && yes < 1150, `true or false: ${yes} of 2000 true`);
      check(GAMES.truthMs(0) > GAMES.truthMs(20), "true or false: the bar gets shorter with the streak");
    }
    // Kana Bingo: 8 lines on a 3x3 card, 9 kana that read apart, calls only on open cells.
    {
      check(GAMES.BINGO_LINES.length === 8 && GAMES.BINGO_LINES.every((l) => l.length === 3), "bingo: 8 lines of 3");
      for (let i = 0; i < 200; i += 1) {
        const card = GAMES.bingoCard(GAMES.pool("both", true));
        check(card && card.length === 9 && new Set(card).size === 9, "bingo: a card of 9 kana");
        check(card.every((a, j) => card.every((b, k) => j === k || !window.LANGUAGE_HELL_KANA.accepts(a).some((r) => window.LANGUAGE_HELL_KANA.accepts(b).indexOf(r) >= 0))), `bingo: two kana that read the same on ${card.join("")}`);
        const marked = [];
        let last = [];
        for (let n = 0; n < 9; n += 1) {
          const c = GAMES.bingoCalls(marked, last);
          check(c.length === Math.min(2, 9 - n) && c.every((x) => !marked[x]) && new Set(c).size === c.length, `bingo: calls ${c} with ${n} marked`);
          marked[c[0]] = true;
          last = c;
        }
        check(GAMES.bingoDone(marked).length === 8, "bingo: a full card has every line");
      }
      check(GAMES.bingoDone([true, true, true]).length === 1 && GAMES.bingoDone([true, , , , true, , , , true]).length === 1, "bingo: a row and a diagonal");
      check(GAMES.bingoCard(GAMES.pool("hira", false).slice(0, 5)) === null, "bingo: a card from 5 kana");
    }
    // Kana Pop: about 4 in 10 pops are the target; a decoy never reads like it.
    {
      const KK = window.LANGUAGE_HELL_KANA;
      const pk = GAMES.pool("both", true);
      let hits = 0;
      for (let i = 0; i < 2000; i += 1) {
        const tg = pk[i % pk.length];
        const u = GAMES.popKana(tg, pk);
        if (u === tg) hits += 1;
        else check(!KK.accepts(u).some((r) => KK.accepts(tg).indexOf(r) >= 0), `kana pop: decoy ${u} reads like ${tg}`);
      }
      check(hits > 700 && hits < 1000, `kana pop: ${hits} of 2000 pops were the target`);
      check(GAMES.popUpMs(0) > GAMES.popUpMs(20) && GAMES.popEveryMs(0) > GAMES.popEveryMs(20), "kana pop: quicker with the streak");
    }
    // Fill the Gap: one right choice; no wrong choice spells another practice word.
    {
      const KK = window.LANGUAGE_HELL_KANA;
      const words = GAMES.tilesPool("both", true, "kana");
      const spelled = new Set(words.map((w) => w[0]));
      const pk = GAMES.pool("both", true);
      for (let i = 0; i < 1500; i += 1) {
        const q = GAMES.gapQ(words, pk, "", i % 2 ? 3 : 2);
        if (!q) { check(false, "fill the gap: no question"); continue; }
        const toks = KK.tokens(q.w[0]);
        check(toks[q.i] === q.u && q.u !== "ー" && q.choices.includes(q.u) && new Set(q.choices).size === q.choices.length && q.choices.length === (i % 2 ? 3 : 2), `fill the gap ${q.w[0]}: ${q.u} / ${q.choices}`);
        check(q.choices.every((c) => c === q.u || (!spelled.has(toks.map((x, j) => (j === q.i ? c : x)).join("")) && !KK.accepts(c).some((r) => KK.accepts(q.u).indexOf(r) >= 0))), `fill the gap ${q.w[0]}: a second right answer in ${q.choices}`);
      }
      check(GAMES.gapMs(0) > GAMES.gapMs(20), "fill the gap: the bar gets shorter with the streak");
    }
    // Fill the Gap in the English hall: a word of a sentence, never the first, among words that do
    // not mean nearly the same; the sentence stands in the list with its meanings.
    {
      const HALL = window.LANGUAGE_HELL_PARTY;
      const hall = HALL.build(DATA, I18N.gloss);
      for (let i = 0; i < 1500; i += 1) {
        const n = i % 2 ? 3 : 2;
        const q = HALL.gapIn(hall.words, "", n);
        if (!q) { check(false, "english fill the gap: no question"); continue; }
        const tk = q.w[0].split(/\s+/)[q.i];
        check(q.i > 0 && /^[.,!?]*$/.test(tk.slice(q.u.length)) && tk.startsWith(q.u) && q.choices.length === n && q.choices.includes(q.u), `english fill the gap ${q.w[0]}: ${q.u} / ${q.choices}`);
        check(q.choices.every((c, j) => q.choices.every((d, k) => j === k || !HALL.gapNear(c, d))), `english fill the gap ${q.w[0]}: a second right answer in ${q.choices}`);
      }
    }
    // Each hall: every game its menu offers can build a first question, and so can every party game.
    {
      const HALL = window.LANGUAGE_HELL_PARTY;
      const lang = () => "jp";
      const english = HALL.source(HALL.build(DATA, I18N.gloss), lang, () => null);
      const hall = (name, kanji, script, all) => {
        const ids = GAMES.offered(kanji);
        check(ids.length >= 8, `${name}: only ${ids.length} games offered`);
        for (const id of new Set([...ids, ...GAMES.partyGames(script, all, kanji)])) {
          for (let i = 0; i < 20; i += 1) if (!GAMES.firstQ(id, script, all, kanji)) { check(false, `${name}: ${id} is offered but cannot build a first question`); break; }
          check(true, "");
        }
        return ids;
      };
      GAMES.withClips(bakedClip, () => hall("kana hall", false, "both", true));
      GAMES.withClips(bakedClip, () => hall("kanji hall", true, "", "every"));
      const en = GAMES.withSource(english, () => hall("english hall", false, "both", true));
      GAMES.withSource(english, () => {
        for (const u of english.ALL) for (const n of [2, 3]) check(GAMES.twinChoices(u, english.ALL, n).length === n, `english twin trouble ${u}: fewer than ${n} choices`);
      });
      // Its texts speak of phrases and words, never of kana or romaji.
      for (const id of en) {
        const cap = id[0].toUpperCase() + id.slice(1);
        for (const k of [`kg${cap}Name`, `kg${cap}How`, `kg${cap}Pick`, `kg${cap}PickTouch`, `kgTip${cap}`]) {
          for (const l of ["en", "jp", "kr"]) {
            const s = ui[l][english.keys[k] || k];
            if (english.keys[k]) check(!!s, `english hall ${id} ${l}: no text for ${english.keys[k]}`);
            check(!/kana|romaji|かな|カナ|ローマ字|가나|로마자/i.test(s || ""), `english hall ${id} ${l}: ${k} speaks of kana`);
          }
        }
      }
      check(en.includes("gap") && !en.includes("search"), `english hall: games ${en.join(",")}`);
    }
    // Word Search: the grid hides each word along touching cells; the path check is strict.
    {
      const KK = window.LANGUAGE_HELL_KANA;
      const sw = GAMES.searchWords("both", true);
      const pk = GAMES.pool("both", true);
      check(sw.length >= 20 && sw.every((w) => KK.tokens(w[0]).length <= 4 && !w[0].includes("ー")), `word search: ${sw.length} words`);
      for (const w of sw) {
        const toks = KK.tokens(w[0]);
        const g = GAMES.searchGrid(toks, pk);
        check(g && g.cells.length === 16 && g.cells.every(Boolean) && GAMES.searchPathOk(g.cells, g.path, toks), `word search ${w[0]}: grid ${g && g.cells.join("")}`);
      }
      check(GAMES.searchAdj(0, 5) && GAMES.searchAdj(5, 0) && GAMES.searchAdj(1, 2) && !GAMES.searchAdj(3, 4) && !GAMES.searchAdj(0, 2) && !GAMES.searchAdj(0, 0), "word search: touching cells");
      check(!GAMES.searchPathOk(["ね", "こ"], [0, 0], ["ね", "ね"]) && !GAMES.searchPathOk(["ね", "x", "こ"], [0, 2], ["ね", "こ"]), "word search: a cell twice or a gap is no path");
      check(GAMES.searchMs(4, 0) > GAMES.searchMs(2, 0) && GAMES.searchMs(3, 0) > GAMES.searchMs(3, 20), "word search: longer words get longer, a streak shorter");
    }
    // Flash Read: n choices with different meanings, the word's among them.
    {
      const fw = GAMES.flashWords("both", true);
      for (let i = 0; i < 1500; i += 1) {
        const n = i % 2 ? 3 : 2;
        const q = GAMES.flashQ(fw, "", n);
        check(q && q.choices.length === n && q.choices.includes(q.w) && new Set(q.choices.map((c) => c[1])).size === n && new Set(q.choices.map((c) => c[2])).size === n, `flash read ${q && q.w[0]}: choices`);
      }
      check(GAMES.flashShowMs(0) > GAMES.flashShowMs(20) && GAMES.flashMs(0) > GAMES.flashMs(20), "flash read: shorter with the streak");
    }
    // Echo Lanterns: only baked clips, the answer among lanterns that all sound different, and what a
    // word is misheard as is never the word itself. Muted: not in a party.
    {
      const KK = window.LANGUAGE_HELL_KANA;
      check(!GAMES.partyGames("both", true).includes("echo"), "echo: offered without a clip");
      GAMES.withClips(bakedClip, () => {
        check(GAMES.partyGames("both", true).includes("echo") && GAMES.partyGames("", "every", true).includes("echo"), "echo: not in a party with its clips there");
        for (const [name, set] of [["hira", GAMES.echoSet("hira", true)], ["both", GAMES.echoSet("both", true)], ["kanji", GAMES.echoSet("", "every", true)]]) {
          check(set.kanji.length >= 20 || (set.units.length >= 60 && set.words.length >= 30), `echo ${name}: ${set.units.length} kana, ${set.words.length} words, ${set.kanji.length} kanji`);
          let last = "";
          for (let i = 0; i < 1500; i += 1) {
            const n = i % 2 ? 4 : 3;
            const q = GAMES.echoQ(set, last, n);
            const read = q && q.choices.map((c) => (q.kanji ? KK.kanjiList().find((e) => e[0] === c.t)[1] : q.word ? KK.wordRomaji(c.t) : KK.romajiOf(c.t)));
            check(q && q.right !== last && bakedClip(q.url) && q.choices.length >= 3 && q.choices.length <= n && q.choices.filter((c) => c.t === q.right).length === 1 && new Set(read).size === read.length, `echo ${name}: ${q && JSON.stringify(q)}`);
            if (q && q.units.length === 1 && !q.word) check(!q.choices.some((c) => c.t !== q.right && GAMES.sameSound(c.t, q.right)), `echo ${name}: ${q.right} beside one that sounds the same`);
            last = q ? q.right : "";
          }
        }
      });
      const heard = (w) => GAMES.mishear(w).map((x) => x.t);
      check(heard("きって").includes("きて") && heard("せんせい").includes("せんせ") && heard("ケーキ").includes("ケキ") && !heard("きって").includes("きって"), "echo: small っ and long vowels are what is misheard");
      check(GAMES.earWhy("か", "が") === "voice" && GAMES.earWhy("し", "ち") === "hiss" && GAMES.earWhy("ツ", "ス") === "hiss" && GAMES.echoMs(0) > GAMES.echoMs(20), "echo: why two sound alike");
    }
    // The fill: how much of each kana the letters are, and which falling kana gets it.
    {
      const at = (toks, v) => GAMES.typedParts(toks, v).map((p) => Math.round(p * 100)).join();
      for (const [toks, v, want] of [["も", "m", "50"], ["も", "mo", "100"], ["し", "s", "50"], ["し", "sh", "67"], ["し", "si", "100"], ["し", "shi", "100"], ["きょ", "k", "33"], ["きょ", "ky", "67"], ["ん", "n", "100"], ["も", "k", "0"], ["も", "", "0"],
        ["き,っ,て", "ki", "100,0,0"], ["き,っ,て", "kit", "100,100,0"], ["き,っ,て", "kitt", "100,100,50"], ["き,っ,て", "kitte", "100,100,100"]]) check(at(toks.split(","), v) === want, `fill ${toks} ${v}: ${at(toks.split(","), v)}, not ${want}`);
      check(Math.round(100 * GAMES.dropParts("山", "ya", ["やま"])[0]) === 50 && Math.round(100 * GAMES.dropParts("山", "yam", ["さん", "やま"])[0]) === 75, "fill: a kanji word by its reading");
      const drops = [{ u: "ま", y: 0.2 }, { u: "も", y: 0.6 }, { u: "か", y: 0.9 }];
      check(GAMES.aimOf(drops, "m").u === "も" && GAMES.aimOf(drops, "ma").u === "ま" && GAMES.aimOf(drops, "") === null && GAMES.aimOf(drops, "s") === null, "fill: only the kana that would be caught");
      check(GAMES.aimOf([{ u: "な", y: 0.8 }, { u: "ん", y: 0.1 }], "n").u === "ん", "fill: n fills ん, which it would catch, not な");
    }
    // The start cards' pictures: every game has one for each kind it is played in, a right answer, a miss
    // and a still, and every step names a piece that is in the picture.
    for (const id of GAMES.GAMES.concat("party")) {
      const d = GAMES.DEMOS[id];
      check(!!d, `demo ${id}: missing`);
      if (!d) continue;
      if (id !== "party") check(!!d.kanji === (GAMES.KANJI_GAMES.includes(id) || id === "brush"), `demo ${id}: a kanji picture exactly when it has a kanji kind`);
      for (const kanji of [false, true]) {
        if (!(kanji ? d.kanji : d.kana || d.kanji)) continue;
        const s = GAMES.demoFor(id, kanji);
        const has = (n) => s.svg.includes(`data-d="${n}"`);
        for (const [part, steps] of [["right", s.right.map((x) => x.slice(1))], ["miss", (s.miss || []).map((x) => x.slice(1))], ["still", s.still]]) {
          for (const x of steps) check(has(x[1]) && (x[0] !== "hand" || !!s.at[x[1]]), `demo ${id} ${part}: no piece ${x[1]}`);
          if (id !== "party") check(steps.some((x) => x[0] === (part === "miss" ? "no" : "ok")), `demo ${id} ${part}: no mark`);
        }
        check(!/undefined|NaN/.test(s.svg), `demo ${id}: broken picture`);
      }
    }
    // Brush Lantern: each stroke can be drawn (also with a small wobble), and not backwards, out of
    // order or in a straight line from end to end past its curves; the arrow keys draw it too.
    {
      const KK = window.LANGUAGE_HELL_KANA;
      const COUNT = { あ: 3, い: 2, う: 2, え: 2, お: 3, か: 3, き: 4, く: 1, け: 3, こ: 2, さ: 3, し: 1, す: 2, せ: 3, そ: 1, た: 4, ち: 2, つ: 1, て: 1, と: 2, な: 4, に: 3, ぬ: 2, ね: 2, の: 1, は: 3, ひ: 1, へ: 1, ほ: 4, ま: 3, み: 2, む: 3, め: 2, も: 3, や: 3, ゆ: 2, よ: 2, ら: 2, り: 2, る: 1, れ: 2, ろ: 1, わ: 2, を: 3, ん: 1 };
      check(Object.keys(GAMES.STROKES).sort().join("") === Object.keys(COUNT).sort().join("") && GAMES.brushPool(true).length === 45, "brush: the 45 kana");
      const draw = (path, pts, tol) => {
        let at = 0;
        for (let i = 1; i < pts.length && at >= 0 && !GAMES.brushDone(path, at); i += 1) at = GAMES.brushMove(path, at, pts[i - 1], pts[i], tol);
        return at >= 0 && GAMES.brushLift(path, at);
      };
      for (const u of Object.keys(GAMES.STROKES)) {
        const paths = GAMES.brushPaths(u);
        check(KK.UNITS[u] && paths.length === COUNT[u], `brush ${u}: ${paths.length} strokes`);
        check(paths.flat().every((p) => p[0] >= 0 && p[0] <= 100 && p[1] >= 0 && p[1] <= 100), `brush ${u}: off the paper`);
        paths.forEach((path, si) => {
          const end = path[path.length - 1];
          for (const step of [1, 4]) {
            const pts = path.filter((p, i) => i % step === 0 || i === path.length - 1);
            check(draw(path, pts, 11), `brush ${u} ${si + 1}: its own line does not draw it (every ${step})`);
            check(draw(path, pts.map((p, i) => [p[0] + Math.sin(i) * 5, p[1] + Math.cos(i * 1.7) * 5]), 11), `brush ${u} ${si + 1}: a small wobble loses it`);
          }
          check(GAMES.brushDown(paths, si, 0, path[0], 17) === "go", `brush ${u} ${si + 1}: cannot start at the dot`);
          if (Math.hypot(end[0] - path[0][0], end[1] - path[0][1]) > 17) check(GAMES.brushDown(paths, si, 0, end, 13) === "back", `brush ${u} ${si + 1}: may start at its end`);
          check(GAMES.brushDown(paths, si, 0, end, 17) !== "go" || !draw(path, [...path].reverse(), 14), `brush ${u} ${si + 1}: drawn backwards passes`);
          const len = path.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);
          if (len > 1.7 * Math.hypot(end[0] - path[0][0], end[1] - path[0][1])) check(!draw(path, [path[0], end], 11), `brush ${u} ${si + 1}: a straight line passes for it`);
          const turns = GAMES.brushTurns(path);
          check(turns.length && turns[turns.length - 1].to === path.length - 1 && turns.every((x, i) => (!i || x.to > turns[i - 1].to) && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].filter((k) => GAMES.brushKeyFits(x, k)).length >= 1), `brush ${u} ${si + 1}: no arrow for a part`);
        });
      }
      check(GAMES.brushDown(GAMES.brushPaths("い"), 0, 0, GAMES.brushPaths("い")[1][0], 13) === "order" && GAMES.brushDown(GAMES.brushPaths("い"), 0, 0, [50, 95], 13) === "", "brush: stroke order, and a tap beside the line");
      check(!GAMES.partyGames("kata", true).includes("brush") && GAMES.partyGames("hira", true).includes("brush") && !GAMES.KANJI_GAMES.includes("brush") && !GAMES.partyGames("", "every", true).includes("brush"), "brush: hiragana only in a party (its kanji: language-hell-brush-check.mjs)");
    }
    // Stepping Stones: each kana of each word gets three stones, the right one once, none that sounds like it.
    {
      const KK = window.LANGUAGE_HELL_KANA;
      for (const [kind, script] of [["kana", "both"], ["kanji", ""]]) for (const w of GAMES.tilesPool(script, kind === "kanji" ? "every" : true, kind)) {
        const toks = KK.tokens(w[0]);
        toks.forEach((u, i) => {
          for (let k = 0; k < 4; k += 1) {
            const c = GAMES.stoneChoices(toks, i, 3);
            check(c && c.length === 3 && new Set(c).size === 3 && c.filter((x) => x === u).length === 1 && !c.some((x) => x !== u && KK.UNITS[u] && GAMES.sameSound(x, u)), `stones ${w[0]} ${u}: ${c}`);
            if (u === "っ" && c) check(c.includes("つ"), `stones ${w[0]}: っ without つ beside it`);
          }
        });
      }
      check(GAMES.stoneMs(0) > GAMES.stoneMs(30) && GAMES.stoneMs(99) >= 2500, "stones: the river's pace");
    }
    // A party plays at most PARTY_MAX games.
    check(GAMES.PARTY_MAX === 6 && GAMES.partyGames("both", true).length > GAMES.PARTY_MAX, "party: more games than a party plays");
    // Rooms: only the games the deployed room server knows, all of them real games.
    check(GAMES.ROOM_GAMES.every((g) => GAMES.GAMES.includes(g)), "rooms: a room game that is not a game");
    check(GAMES.partyGames("both", false).length === 0, "party: games ready with nothing learned");
    check(GAMES.partyMedal(399, 4) === "" && GAMES.partyMedal(400, 4) === "bronze" && GAMES.partyMedal(1000, 4) === "silver" && GAMES.partyMedal(2000, 4) === "gold" && GAMES.partyMedal(500, 2) === "silver", "party: medal lines should be 100 / 250 / 500 points per round");
    check(GAMES.PARTY_MS === 30000, "party: rounds should be 30 s");
    // The card between party rounds says how to play the next game (kana and kanji parties).
    for (const id of GAMES.GAMES) {
      for (const kanji of [false, true]) {
        // In node t() gives the key: every language needs a text for it.
        const key = GAMES.partyTip(id, kanji);
        for (const l of ["en", "jp", "kr"]) check(!!(ui[l] && ui[l][key]), `party tip ${id}${kanji ? " kanji" : ""} ${l}: no text for ${key}`);
      }
    }
    // The kanji-word party: every kanji mode with everything ticked, none without a hero.
    const known = (id) => GAMES.ROOM_GAMES.indexOf(id) >= 0;
    check(JSON.stringify(GAMES.partyGames("", "every", true).filter(known)) === JSON.stringify(GAMES.KANJI_GAMES.filter(known)), `party kanji: games ${GAMES.partyGames("", "every", true).join(",")}`);
    check(GAMES.KANJI_GAMES.every((id) => GAMES.GAMES.indexOf(id) >= 0 && (known(id) || GAMES.NEW_GAMES.indexOf(id) >= 0)) && !GAMES.NEW_GAMES.some(known), "kanji games: each is a game, and the newer ones stay out of rooms until the room server knows them");
    check(GAMES.bestId("rain", true) === "rainKanji" && GAMES.bestId("rain", false) === "rain" && GAMES.bestId("chain", true) === "chain", "kanji games: own bests");
    {
      // Kanji modes: words one per reading; True or False readings (a false one is never the word's own);
      // Pop decoys never the target's reading; the gap's choices hold the answer once, no choice spells
      // another word of the list; Rain judges a reading typed in romaji.
      const kw = GAMES.kanjiWords("every");
      check(new Set(kw.map((e) => e[1])).size === kw.length, "kanji words: two read the same");
      const reads = {};
      kw.forEach((e) => { reads[e[0]] = e[4] && e[4].length ? e[4] : [e[1]]; });
      let yes = 0;
      for (let i = 0; i < 400; i += 1) {
        const q = GAMES.truthQK(kw, "");
        if (q.yes) yes += 1;
        check(q.yes === (reads[q.u].indexOf(q.r) >= 0), `truth kanji: ${q.u} ${q.r} marked ${q.yes}`);
      }
      check(yes > 120 && yes < 280, `truth kanji: ${yes} of 400 true`);
      const words = kw.map((e) => e[0]);
      for (let i = 0; i < 300; i += 1) {
        const tg = words[i % words.length];
        const d = GAMES.popKanji(tg, words);
        check(d === tg || kw.find((e) => e[0] === d)[1] !== kw.find((e) => e[0] === tg)[1], `pop kanji: ${d} reads like ${tg}`);
      }
      const gw = GAMES.kanjiGapWords("every");
      check(gw.length >= 10, `gap kanji: only ${gw.length} words`);
      const spelled = new Set(GAMES.kanjiPool("every").map((e) => e[0]));
      for (let i = 0; i < 300; i += 1) {
        const q = GAMES.gapQK(gw, "", 2 + (i % 2));
        check(!!q, "gap kanji: no question");
        if (!q) break;
        const cs = Array.from(q.w[0]);
        check(cs[q.i] === q.u && q.choices.filter((c) => c === q.u).length === 1 && new Set(q.choices).size === q.choices.length && q.choices.length === 2 + (i % 2), `gap kanji: bad choices ${q.w[0]} ${q.choices}`);
        q.choices.filter((c) => c !== q.u).forEach((c) => { const c2 = cs.slice(); c2[q.i] = c; check(!spelled.has(c2.join("")), `gap kanji: ${c2.join("")} is a word too`); });
      }
      const fw = GAMES.kanjiFlashWords("every");
      for (let i = 0; i < 100; i += 1) {
        const q = GAMES.flashQ(fw, "", 3);
        check(!!q && q.choices.indexOf(q.w) >= 0 && new Set(q.choices.map((c) => c[1])).size === 3, "flash kanji: choices");
      }
      check(GAMES.judgeReading(["やま"], "yama") === "done" && GAMES.judgeReading(["やま"], "ya") === "part" && GAMES.judgeReading(["やま"], "yu") === "" &&
        GAMES.judgeReading(["なに", "なん"], "nan") !== "" && GAMES.judgeReading(["にじゅうよっか"], "nijuuyokka") === "done", "rain kanji: readings judged");
      // Kanji Math: numbers in kanji; every sum right, its answer once among distinct choices.
      check(GAMES.kanjiNum(3) === "三" && GAMES.kanjiNum(10) === "十" && GAMES.kanjiNum(23) === "二十三" && GAMES.kanjiNum(105) === "百五" &&
        GAMES.kanjiNum(1000) === "千" && GAMES.kanjiNum(10000) === "一万" && GAMES.kanjiNum(12000) === "一万二千" && GAMES.kanjiNum(15) === "十五", "math: kanji numbers");
      const nums = GAMES.mathNums("every");
      check(nums.length === 102 && nums.includes(99) && nums.includes(10000), `math: ${nums.length} numbers with all`);
      const ops = { "+": 0, "-": 0, "×": 0 };
      for (let i = 0; i < 500; i += 1) {
        const q = GAMES.mathQ(nums, "", 2 + (i % 2));
        check(!!q, "math: no sum");
        if (!q) break;
        ops[q.op] += 1;
        const c = q.op === "+" ? q.a + q.b : q.op === "-" ? q.a - q.b : q.a * q.b;
        check(c === q.c && nums.includes(c) && q.choices.filter((x) => x === c).length === 1 && new Set(q.choices).size === q.choices.length && q.choices.every((x) => nums.includes(x)), `math: ${q.a} ${q.op} ${q.b} = ${q.c} ${q.choices}`);
      }
      check(ops["+"] > 100 && ops["-"] > 80 && ops["×"] > 30, `math: ops ${JSON.stringify(ops)}`);
      // Odd One Out: three words of one kind and one of another; no other word is odd by kind.
      const allW = GAMES.kanjiPool("every").map((e) => e[0]);
      Object.values(GAMES.KANJI_KINDS).flat().forEach((w) => check(allW.includes(w), `odd: kind word ${w} not in the kanji list`));
      for (let i = 0; i < 300; i += 1) {
        const q = GAMES.oddQ(allW, "");
        check(!!q, "odd: no question");
        if (!q) break;
        const kinds = q.words.map(GAMES.kindOf);
        check(q.words.length === 4 && new Set(q.words).size === 4 && kinds.filter((k) => k === q.kind).length === 3 && GAMES.kindOf(q.odd) !== q.kind && q.words.includes(q.odd), `odd: ${q.words} (${kinds})`);
      }
      // Sentence Fill: the sentence holds the word; the answer once; no choice reads like it.
      const rowsAll = GAMES.kanjiPool("every");
      for (let i = 0; i < 300; i += 1) {
        const q = GAMES.sentQ(rowsAll, "", 2 + (i % 2));
        check(!!q, "sentence: no question");
        if (!q) break;
        const own = q.w[4];
        check(q.ex.ja.includes(q.w[0] + "[") && q.choices.filter((c) => c === q.w[0]).length === 1 && new Set(q.choices).size === q.choices.length, `sentence: ${q.w[0]} ${q.choices}`);
        q.choices.filter((c) => c !== q.w[0]).forEach((c) => { const r = rowsAll.find((e) => e[0] === c); check(!r[4].some((x) => own.includes(x)), `sentence: ${c} reads like ${q.w[0]}`); });
      }
      check(GAMES.KANJI_ONLY.every((id) => GAMES.KANJI_GAMES.includes(id) && GAMES.bestId(id, true) === id), "kanji-only games: listed, own best ids");
      for (const id of GAMES.KANJI_GAMES) {
        check(GAMES.withClips(bakedClip, () => GAMES.kanjiReady(id, "every")), `kanji ${id}: not ready with everything ticked`);
        check(!GAMES.kanjiReady(id, false), `kanji ${id}: ready without a hero`);
      }
    }
    check(GAMES.partyGames("", false, true).length === 0, "party kanji: games ready without a hero");
    // Twin Trouble, kanji: single look-alike kanji. Every set has 2+ kanji, all with a row, and at
    // least one the course teaches; readings differ within a set; each kanji has a look-alike; each
    // question holds its answer, n distinct look-alikes (fewer only when it has fewer), never the same
    // reading; hints in en / jp / kr; nothing without a hero.
    const tk = GAMES.twinKanjiPool("every");
    const rowOf = Object.fromEntries(GAMES.KANJI_TWIN_ROWS.map((r) => [r[0], r]));
    const courseK = new Set(KANA.kanjiList().flatMap((e) => Array.from(e[0])));
    check(tk.length >= GAMES.TWIN_KANJI_MIN && tk.length === GAMES.KANJI_TWIN_ROWS.length, `twin kanji: ${tk.length} kanji with all, ${GAMES.KANJI_TWIN_ROWS.length} rows`);
    check(new Set(GAMES.KANJI_TWIN_ROWS.map((r) => r[0])).size === GAMES.KANJI_TWIN_ROWS.length, "twin kanji: a kanji has two rows");
    for (const r of GAMES.KANJI_TWIN_ROWS) check(r.length === 5 && r.every((x) => typeof x === "string" && x) && /^[ぁ-ん()]+$/.test(r[1]) && /^[ぁ-んー]+$/.test(r[2]), `twin kanji ${r[0]}: a bad row ${r.join(" ")}`);
    for (const set of GAMES.KANJI_TWIN_SETS) {
      const ks = Array.from(set);
      check(ks.length >= 2 && ks.every((c) => rowOf[c]), `twin kanji set ${set}: too small or a kanji without a row`);
      const taught = (st) => Array.from(st).some((c) => courseK.has(c));
      check(taught(set) || GAMES.KANJI_TWIN_SETS.some((o) => o !== set && taught(o) && ks.some((c) => o.includes(c))), `twin kanji set ${set}: no kanji the course teaches, nor a set next to one`);
      check(new Set(ks.map((c) => rowOf[c] && rowOf[c][1])).size === ks.length, `twin kanji set ${set}: two read the same`);
    }
    check(GAMES.twinKanjiPool(false).length === 0, "twin kanji: kanji in the learned-only pool without a hero");
    for (const [w] of tk) {
      const near = GAMES.kanjiTwinsOf(w);
      check(near.length >= 1, `twin kanji ${w}: no look-alike`);
      for (const n of [2, 3]) {
        const c = GAMES.twinKanjiChoices(w, tk, n);
        const want = Math.min(n, near.length + 1);
        check(c.length === want && c.includes(w) && new Set(c).size === want && c.every((x) => x === w || near.includes(x)), `twin kanji ${w}: choices ${c.join(" ")} for n=${n}`);
        check(c.filter((x) => rowOf[x][1] === rowOf[w][1]).length === 1, `twin kanji ${w}: a choice reads the same`);
      }
      for (const l of ["en", "jp", "kr"]) check(GAMES.twinKanjiHint(w, l).length > 0, `twin kanji ${w}: no ${l} hint`);
    }
    check(GAMES.twinKanjiNext(tk, tk[0][0]) !== tk[0][0], "twin kanji: the same kanji twice in a row");
    for (const l of ["en", "jp", "kr"]) check(/\{n\}/.test((ui[l] || {}).kgTwinsLookPool || ""), `twin kanji ${l}: kgTwinsLookPool needs {n}`);
    check(GAMES.kanjiShare("会社", "会社員") && !GAMES.kanjiShare("会社", "会社") && GAMES.kanjiLookAlike("人", "大") && !GAMES.kanjiLookAlike("私", "駅"), "twin kanji: share / look-alike tests");
    check(GAMES.twinKanjiPick(tk, tk[0][0]) !== tk[0][0], "twin kanji: the same word twice in a row");
    for (const l of ["en", "jp", "kr"]) {
      check(/\{r\}/.test((ui[l] || {}).kgTwinsAskKanji || ""), `twin kanji ${l}: kgTwinsAskKanji needs {r}`);
    }
    // Key hints have touch wording (shown on a coarse pointer) that names no key.
    for (const l of ["en", "jp", "kr"]) {
      for (const k of ["kgPairsGo", "kgTwinsPick", "kgHearAgain"]) {
        const v = ui[l] && ui[l][k + "Touch"];
        check(!!v && !/Enter|Space|スペース|스페이스|矢印|화살표|arrow|1[,、] ?2/.test(v), `kana games ${l}: ${k}Touch missing or names a key ("${v}")`);
      }
    }
    // Balance (tools/language-hell-kana-balance.mjs reads these): every number it needs, positive.
    const TUNE = GAMES.TUNE || {};
    for (const k of ["LIVES", "MAX_ON", "MULT_EVERY", "MULT_MAX", "RAIN_PTS", "TWIN_PTS", "PAIR_PTS", "PAIRS_CLEAR", "PAIRS_N", "TILE_PTS", "TILE_PER", "TWIN_PENALTY", "ROUND_MS", "TWIN_MS", "PAIRS_MS", "TILES_MS", "PARTY_MS", "TWIN_KANJI_PTS", "PAIR_KANJI_PTS", "TILE_KANJI_PTS", "TILE_KANJI_PER"]) {
      check(TUNE[k] > 0, `kana games balance: TUNE.${k} missing or not positive`);
    }
    check(GAMES.mult(0) === 1 && GAMES.mult(TUNE.MULT_EVERY) === 2 && GAMES.mult(1000) === TUNE.MULT_MAX, "kana games: the streak multiplier should step every MULT_EVERY up to MULT_MAX");
    // Kanji words take longer to read: Twin Trouble's kanji bar is never shorter than the kana one.
    check([0, 5, 10, 20, 40].every((n) => GAMES.twinKanjiMs(n) >= GAMES.twinMs(n)), "twin kanji: the bar is shorter than for kana");
    // A beginner keeps up at the start of Kana Rain: a new kana no faster than every 2.5 s, and the
    // gap still shrinks with the streak (to under a second at the cap).
    check(GAMES.spawnMs(0) >= 2500 && GAMES.spawnMs(30) < 1000, `kana rain: spawn gap ${GAMES.spawnMs(0)} ms at streak 0, ${Math.round(GAMES.spawnMs(30))} ms at 30`);
  }
}

// --- Japanese content (ja-content): what the engine block above does not cover --------
// The romaji is the canonical hint (spaces between words allowed), the packs mirror
// DATA.talks, text is kana (kanji only as 漢字[かな] after floor 1), {name} only in the tutor line.
if (DATA_JA && DATA_JA.talks) {
  const jt = DATA_JA.talks;
  const KANA_ONLY = /^[ぁ-ゖァ-ヺー\s　、。！？「」・…]+$/;
  const readings = (ja) => ROMAJI.readingText(ja);
  const extra = (e, where, opts) => {
    if (!e || typeof e.ja !== "string" || typeof e.romaji !== "string") return;
    const hasName = e.ja.includes("{name}");
    check(!hasName || opts.name, `${where}: {name} only belongs in the tutor line`);
    check(hasName === e.romaji.includes("{name}"), `${where}: {name} in only one of ja / romaji`);
    const text = (opts.kanji ? readings(e.ja) : e.ja).split("{name}").join("");
    check(KANA_ONLY.test(text), `${where}: "${e.ja}" is not kana and punctuation${opts.kanji ? " (kanji need [reading])" : ""}`);
    check(/^[a-z' -]+$/.test(e.romaji.split("{name}").join("")), `${where}: romaji "${e.romaji}" has characters other than a-z ' - and spaces`);
    const sub = (x) => x.split("{name}").join("bob");
    const hint = ROMAJI.hintRomaji(sub(e.ja));
    // Particles are spelled as said (watashi wa, eki e, byouin e, konnichiwa). The hint may spell them
    // as said or as written (ha, he); either matches.
    const said = sub(e.romaji).split(" ").join("");
    const asWrittenData = sub(e.romaji).split(" ").map((w) => (w === "wa" ? "ha" : w === "e" ? "he" : w.replace(/^(konnichi|konban)wa$/, "$1ha"))).join("");
    const asWritten = ROMAJI.toRomaji(sub(e.ja)).replace(/\s+/g, "");
    check([hint, asWritten].some((h) => h === said || h === asWrittenData), `${where}: romaji "${e.romaji}" is not the canonical hint "${hint}" (particles as said: wa, e)`);
    // The game shows e.romaji as the hint only when it spells the same letters as the hint (romajiOf);
    // otherwise the learner sees the glued fallback ("shigotoni"), so every data line must match.
    check(hint === said, `${where}: romaji "${e.romaji}" is not shown as the hint (letters differ from "${hint}"), so the glued form shows`);
    check(!/(^| )(ha|he)( |$)/.test(e.romaji) && !/(konnichi|konban)ha/.test(e.romaji), `${where}: romaji "${e.romaji}" spells the particle は/へ as written; use wa / e`);
  };
  const jaWarnings = [];
  // Polite form: every sentence ends in a polite ending or is a set phrase beginners learn whole.
  const POLITE_END = /(です|ます|ました|ません|でした|ましょう|ください|ですか|ますか|ましたか|ませんか|でしたか|ですね|ますね|ですよ|ですが|どうぞ)$/;
  const SET_PHRASES = new Set(["こんにちは", "こんばんは", "どうも", "さようなら", "すみません", "はじめまして",
    "ごめんなさい", "おやすみなさい", "どういたしまして", "いらっしゃいませ", "ようこそ", "ごきげんよう", "のちほど",
    "おげんきで", "また あした", "また らいしゅう", "また かいしゃで", "バイバイ", "おや", "ありがとう", "はい", "ええ",
    "よい いちにちを", "よい たびを", "つぎの かた", "どうぞ", "おだいじに", "ようこそ", "たびびとさん", "せんせい",
    "みなさん", "さあ", "しょうしょう おまちください", "いいえ", "ごめんください", "こちらこそ", "どうぞ よろしく", "しつれいですが", "じゃ", "いらっしゃい", "あ"]);
  const polite = (e, where) => {
    if (!e || typeof e.ja !== "string") return;
    const parts = ROMAJI.readingText(e.ja).split(/[、。！？]/).map((x) => x.trim()).filter(Boolean);
    // "あなたは？" (and you?) is a whole polite question in a conversation.
    const topicAsk = /は？$/.test(e.ja) ? parts[parts.length - 1] : null;
    for (const part of parts) {
      check(POLITE_END.test(part) || SET_PHRASES.has(part) || part === topicAsk, `${where}: "${part}" in "${e.ja}" is not polite form or a known set phrase`);
    }
  };
  // Glosses: a meaning, not a copy of the Japanese; English starts with a capital, Korean is in Hangul.
  const gloss = (e, where) => {
    if (!e) return;
    check(typeof e.en === "string" && /^[A-Z]/.test(e.en) && !/[぀-ヿ]/.test(e.en), `${where}: en "${e.en}" should be English starting with a capital`);
    check(typeof e.kr === "string" && /[가-힣]/.test(e.kr) && !/[぀-ヿ]/.test(e.kr), `${where}: kr "${e.kr}" should be Korean`);
    check(typeof e.ja === "string" && !/\s{2,}|\s[、。！？]|^\s|\s$/.test(e.ja), `${where}: "${e.ja}" has stray spaces`);
  };
  for (const talk of Object.keys(DATA.talks)) {
    for (const fl of Object.keys(DATA.talks[talk])) {
      const en = DATA.talks[talk][fl];
      const ja = (jt[talk] || {})[fl];
      check(Array.isArray(ja) && ja.length > 0, `DATA_JA: talks.${talk}[${fl}] missing (DATA.talks has it)`);
      // Scene packs hold several short exchanges; each scene is about one English pack long.
      if (Array.isArray(ja)) {
        const per = {};
        ja.forEach((e) => { const sc = (e && e.scene) || 1; per[sc] = (per[sc] || 0) + 1; });
        for (const [sc, n] of Object.entries(per)) check(n <= en.length + 2, `DATA_JA: talks.${talk}[${fl}] scene ${sc} has ${n} lines, English has ${en.length}`);
      }
    }
  }
  for (const talk of Object.keys(jt)) {
    check(!!DATA.talks[talk], `DATA_JA: talks.${talk} is not a talk pack in DATA.talks`);
    for (const fl of Object.keys(jt[talk])) {
      check(!!(DATA.talks[talk] || {})[fl], `DATA_JA: talks.${talk}[${fl}] has no English floor to mirror`);
      const lines = jt[talk][fl] || [];
      lines.forEach((e, i) => extra(e, `DATA_JA ${talk} floor ${fl} #${i + 1}`, { kanji: Number(fl) > 1 }));
      lines.forEach((e, i) => gloss(e, `DATA_JA ${talk} floor ${fl} #${i + 1}`));
      // One monster's lines start with different letters, so a stray first key never
      // reads as another of its lines, and each line has its own opening sound.
      // Per scene: a monster says one scene's lines (talkScript), so letters repeat across scenes.
      for (const sc of new Set(lines.map((e) => (e && e.scene) || 1))) {
        const firsts = lines.filter((e) => ((e && e.scene) || 1) === sc).map((e) => (e && e.romaji ? e.romaji[0] : ""));
        const dup = firsts.filter((c, i) => c && firsts.indexOf(c) !== i);
        check(!dup.length, `DATA_JA ${talk} floor ${fl} scene ${sc}: lines share first letters ${[...new Set(dup)].join(", ")}`);
      }
      const seenJa = lines.map((e) => e && e.ja);
      check(new Set(seenJa).size === seenJa.length, `DATA_JA ${talk} floor ${fl}: a line is listed twice`);
      lines.forEach((e, i) => polite(e, `DATA_JA ${talk} floor ${fl} #${i + 1}`));
    }
  }
  const avg = (ls) => ls.reduce((a, e) => a + ROMAJI.hintRomaji(e.ja).length, 0) / Math.max(1, ls.length);
  if (jt.bub && jt.bub[2]) {
    const others = Object.keys(jt).filter((k) => k !== "bub" && jt[k][2]).flatMap((k) => jt[k][2]);
    check(avg(jt.bub[2]) > avg(others), "DATA_JA: Bub's lines should be longer than the other floor 2 lines");
  }
  check(!!DATA_JA.tutor, "DATA_JA: no tutor line");
  if (DATA_JA.tutor) {
    extra(DATA_JA.tutor, "DATA_JA tutor", { name: true });
    check(DATA_JA.tutor.ja.includes("{name}"), "DATA_JA tutor: the practice line should contain {name}");
  }
  const words = DATA_JA.words || {};
  const needWords = [...new Set([...Object.values(DATA.containers), ...DATA.shrines.map((s) => s.word), "Simplify"])];
  for (const w of needWords) check(!!words[w], `DATA_JA: words.${w} missing (the game types it on objects or to cast)`);
  for (const [w, e] of Object.entries(words)) extra(e, `DATA_JA word ${w}`, {});
  for (const key of Object.keys(DATA_JA.town || {})) check(key in ui.en, `DATA_JA: town.${key} is not a ui.en key`);
  for (const npc of TOWN_NPCS) {
    const e = (DATA_JA.town || {})[npc + "Talk"];
    check(!!e, `DATA_JA: town.${npc}Talk missing`);
    if (e) {
      checkJaEntry(e, `DATA_JA town ${npc}Talk`);
      extra(e, `DATA_JA town ${npc}Talk`, {});
      gloss(e, `DATA_JA town ${npc}Talk`);
      polite(e, `DATA_JA town ${npc}Talk`);
    }
  }
  // Kanji: well-formed 漢字[かな] pairs, each pair in DATA_JA.kanji, only in floor 2+ talk lines.
  const KANJI_CH = /[\u3400-\u9fff\uf900-\ufaff々〆]/;
  const kanjiList = Array.isArray(DATA_JA.kanji) ? DATA_JA.kanji : [];
  const known = new Set();
  for (const k of kanjiList) {
    const where = `DATA_JA kanji ${k && k.word}[${k && k.reading}]`;
    check(!!k && /^[\u3400-\u9fff\uf900-\ufaff々]+$/.test(k.word || ""), `${where}: word should be kanji only`);
    check(!!k && /^[\u3041-\u3096]+$/.test(k.reading || ""), `${where}: reading should be hiragana only`);
    check(!!k && !!k.en && !!k.kr, `${where}: missing en or kr meaning`);
    if (k) {
      check(!known.has(k.word + "[" + k.reading + "]"), `${where}: listed twice`);
      known.add(k.word + "[" + k.reading + "]");
    }
  }
  const used = new Set();
  const rubyOk = (ja, where, allowed) => {
    if (typeof ja !== "string") return;
    // Brackets come only as base[reading]: a kanji run, then hiragana, closed.
    const stripped = ja.replace(/[\u3400-\u9fff\uf900-\ufaff々〆]+\[[\u3041-\u3096]+\]/g, "");
    check(!/[\[\]]/.test(stripped), `${where}: "${ja}" has a malformed reading (want 漢字[かな])`);
    check(!KANJI_CH.test(stripped), `${where}: "${ja}" has kanji without a reading`);
    const pairs = [...ja.matchAll(/([\u3400-\u9fff\uf900-\ufaff々〆]+)\[([^\]]*)\]/g)];
    check(allowed || pairs.length === 0, `${where}: "${ja}" uses kanji (only floor 2+ talk lines may)`);
    for (const [, base, reading] of pairs) {
      used.add(base + "[" + reading + "]");
      check(known.has(base + "[" + reading + "]"), `${where}: ${base}[${reading}] is not in DATA_JA.kanji`);
    }
  };
  for (const talk of Object.keys(jt)) {
    for (const fl of Object.keys(jt[talk])) {
      (jt[talk][fl] || []).forEach((e, i) => rubyOk(e && e.ja, `DATA_JA ${talk} floor ${fl} #${i + 1}`, Number(fl) > 1));
    }
  }
  if (DATA_JA.tutor) rubyOk(DATA_JA.tutor.ja, "DATA_JA tutor", false);
  for (const [w, e] of Object.entries(DATA_JA.words || {})) rubyOk(e && e.ja, `DATA_JA word ${w}`, false);
  for (const [k, e] of Object.entries(DATA_JA.town || {})) rubyOk(e && e.ja, `DATA_JA town ${k}`, false);
  for (const key of known) check(used.has(key), `DATA_JA kanji ${key}: no line uses it (remove it)`);
  // Each kanji word has one short example sentence that uses it (and no other kanji).
  for (const k of kanjiList) {
    if (!k) continue;
    const key = k.word + "[" + k.reading + "]";
    const where = `DATA_JA kanji ${key} example`;
    check(!!k.ex, `${where}: missing`);
    if (!k.ex) continue;
    checkJaEntry(k.ex, where);
    extra(k.ex, where, { kanji: true });
    gloss(k.ex, where);
    polite(k.ex, where);
    const pairs = [...String(k.ex.ja).matchAll(/([\u3400-\u9fff\uf900-\ufaff々〆]+)\[([^\]]*)\]/g)].map((m) => m[1] + "[" + m[2] + "]");
    check(pairs.includes(key), `${where}: "${k.ex.ja}" does not use ${key}`);
    check(pairs.every((x) => x === key), `${where}: "${k.ex.ja}" uses other kanji (${pairs.filter((x) => x !== key).join(" ")})`);
    const stripped = String(k.ex.ja).replace(/[\u3400-\u9fff\uf900-\ufaff々〆]+\[[\u3041-\u3096]+\]/g, "");
    check(!/[\[\]]/.test(stripped) && !KANJI_CH.test(stripped), `${where}: "${k.ex.ja}" has a malformed reading or bare kanji`);
    check(ROMAJI.hintRomaji(k.ex.ja).length <= 40, `${where}: "${k.ex.ja}" is long for a beginner example`);
  }
  // Kanji example clips live at kanji-ex/<clipSlug(ex.ja)>.mp3: two examples must not share a slug.
  const exSlugs = {};
  for (const k of DATA_JA.kanji || []) {
    if (!k || !k.ex || typeof k.ex.ja !== "string") continue;
    const sl = ROMAJI.clipSlug(k.ex.ja);
    check(!exSlugs[sl], `DATA_JA kanji ${k.word}: example clip slug "${sl}" is also ${exSlugs[sl]}'s`);
    exSlugs[sl] = exSlugs[sl] || k.word + "[" + k.reading + "]";
  }
  if (jaWarnings.length) console.log(jaWarnings.map((w) => "note DATA_JA " + w).join("\n"));
}

// --- Speak mode probe (ja-content): each line as a recognizer writes it ----------------
// tools/language-hell-ja-written.json holds every talk/town line in ordinary kanji spelling. A missing
// one fails, and so does a written form the Speak matcher would not pass (a reading to add).
if (DATA_JA && DATA_JA.talks) {
  const WRITTEN = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "language-hell-ja-written.json"), "utf8")).lines;
  const jaLinesAll = new Set();
  for (const packs of Object.values(DATA_JA.talks)) for (const list of Object.values(packs)) (list || []).forEach((e) => e && e.ja && jaLinesAll.add(e.ja));
  Object.values(DATA_JA.town || {}).forEach((e) => e && e.ja && jaLinesAll.add(e.ja));
  for (const l of jaLinesAll) check(typeof WRITTEN[l] === "string" || Array.isArray(WRITTEN[l]), `ja-written: no written form for "${l}" (add it to tools/language-hell-ja-written.json)`);
  for (const k of Object.keys(WRITTEN)) check(jaLinesAll.has(k), `ja-written: "${k}" is not a DATA_JA line any more`);
  const prevWindow = globalThis.window;
  globalThis.window = window;
  let SJ = null;
  try { SJ = createRequire(import.meta.url)(path.join(JS, "language-hell-speak-ja.js")); } catch (err) { SJ = null; }
  globalThis.window = prevWindow;
  if (SJ && SJ.score) {
    const misses = [];
    for (const [goal, forms] of Object.entries(WRITTEN)) {
      if (!jaLinesAll.has(goal)) continue;
      for (const heard of [].concat(forms)) {
        const r = SJ.score(heard, goal);
        if (!r.pass) misses.push(`${heard} (read ${r.heard}, want ${r.want})`);
      }
    }
    check(!misses.length, `speak-ja: ${misses.length} lines fail as a recognizer writes them (add readings to language-hell-speak-ja.js): ` + misses.join("; "));
  }
}

// --- i18n: a key defined twice in one language pack (the later copy silently wins) ---
// A note, not a failure: renaming a key needs a code change by its owner.
{
  const lines = fs.readFileSync(path.join(JS, "language-hell-i18n.js"), "utf8").split("\n");
  let pack = "", seen = {};
  const dups = [];
  lines.forEach((l, i) => {
    const p = l.match(/^\s{4}([a-z]{2})\s*:\s*\{/);
    if (p) { pack = p[1]; seen = {}; return; }
    const m = l.match(/^\s{6}([A-Za-z0-9_]+)\s*:/);
    if (!m || !pack) return;
    if (seen[m[1]]) dups.push(`${pack}.${m[1]} (lines ${seen[m[1]]} and ${i + 1})`);
    seen[m[1]] = i + 1;
  });
  if (dups.length) console.log("note i18n: key defined twice, the later copy wins: " + dups.join(", "));
  // Every English UI key has a jp and a kr text (a missing one shows English in that UI).
  const U = I18N && I18N.ui;
  if (U && U.en) {
    for (const l of ["jp", "kr"]) {
      const miss = Object.keys(U.en).filter((k) => !U[l] || !(k in U[l]));
      check(miss.length === 0, `i18n ${l}: no text for ${miss.join(", ")}`);
    }
  }
  // Korean particles after a filled-in word follow its last sound: Hangul, kana and romaji, also
  // across a closing quote, bracket or full stop; after kanji and digits both forms stay written.
  for (const [raw, want] of [["팔시온을(를)", "팔시온을"], ["사브르을(를)", "사브르를"], ["ねこ은(는)", "ねこ는"], ["ほん은(는)", "ほん은"],
    ["コーヒー을(를)", "コーヒー를"], ["(hon)은(는)", "(hon)은"], ["shi을(를)", "shi를"], ["'안녕하세요.'은(는)", "'안녕하세요.'는"],
    ["\"n\"(이)에요", "\"n\"이에요"], ["ka(이)라고", "ka라고"], ["こ(으)로", "こ로"], ["집(으)로", "집으로"], ["서울(으)로", "서울로"], ["本을(를)", "本을(를)"]]) {
    check(I18N.krParticles(raw) === want, `kr particles: "${raw}" gives "${I18N.krParticles(raw)}", not "${want}"`);
  }
  // Every base item and monster has a jp and kr name (I18N.names, keyed by data id).
  if (I18N && I18N.names) {
    const ids = [];
    for (const k of ["shields", "helms", "armors", "rings", "amulets", "weapons", "monsters"]) (DATA[k] || []).forEach((x) => x && x.id && ids.push(x.id));
    for (const id of ids) {
      const n = I18N.names[id];
      check(!!n && typeof n.jp === "string" && n.jp.length > 0 && typeof n.kr === "string" && n.kr.length > 0, `i18n names: no jp/kr name for "${id}"`);
    }
  }
  // Every magic prefix and suffix has a jp and kr name (I18N.affixes, keyed by the English name).
  if (I18N && I18N.affixes) {
    for (const [k, list] of [["prefix", DATA.prefixes], ["suffix", DATA.suffixes]]) {
      for (const a of list || []) {
        const n = I18N.affixes[k] && I18N.affixes[k][a.name];
        check(!!n && !!n.jp && !!n.kr, `i18n affixes: no jp/kr ${k} for "${a.name}"`);
      }
    }
  }
}

// --- Japanese clips (study=ja): manifests match the files ----------------------
const AUDIO = path.dirname(CLIPS);
const KANA_DIR = path.join(AUDIO, "kana");
if (fs.existsSync(path.join(KANA_DIR, "manifest.json"))) {
  const km = JSON.parse(fs.readFileSync(path.join(KANA_DIR, "manifest.json"), "utf8"));
  for (const s of Object.keys(km.sounds)) check(fs.existsSync(path.join(KANA_DIR, s + ".mp3")), `kana: no clip ${s}.mp3`);
  for (const [k, s] of Object.entries(km.kana)) check(s in km.sounds, `kana: ${k} -> ${s} has no sound entry`);
  // The school plays kana/<slug>.mp3 from its own romaji: every taught kana's slug must be baked
  // (a rebake that renames clips would otherwise go silent with no error).
  for (const u of KANA.ALL) {
    const s = KANA.soundUrl(u).split("/").pop().replace(/\.mp3$/, "");
    check(s in km.sounds, `kana ${u}: plays ${s}.mp3, which the clip manifest has no entry for`);
    if (u in km.kana) check(km.kana[u] === s, `kana ${u}: plays ${s}.mp3 but the manifest bakes it as ${km.kana[u]}`);
  }
  for (const k of "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん") {
    check(k in km.kana, `kana: no clip for ${k}`);
  }
}
const JA_CLIPS = path.join(AUDIO, "voice-lines-ja");
if (fs.existsSync(path.join(JA_CLIPS, "manifest.json"))) {
  const jm = JSON.parse(fs.readFileSync(path.join(JA_CLIPS, "manifest.json"), "utf8"));
  for (const [who, list] of Object.entries(jm.voices)) {
    for (const s of list) check(fs.existsSync(path.join(JA_CLIPS, who, s + ".mp3")), `voice-lines-ja: no clip ${who}/${s}.mp3`);
  }
}

// --- CSS: braces balance (a merge once dropped a "}" and every rule after it was lost) ---
{
  const cssPath = path.join(ROOT, "assets", "css", "language-hell.css");
  const css = fs.readFileSync(cssPath, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  const open = [];
  let line = 1;
  for (const c of css) {
    if (c === "\n") line += 1;
    else if (c === "{") open.push(line);
    else if (c === "}") {
      check(open.length > 0, `css: extra "}" at language-hell.css:${line}`);
      open.pop();
    }
  }
  check(open.length === 0, `css: "{" at language-hell.css:${open.join(", ")} is never closed`);
  // A rule's selector never sits inside another plain rule's declarations (the dropped-brace symptom).
  let depth = 0;
  const atDepth = [];
  css.split("\n").forEach((l, i) => {
    const t = l.trim();
    if (depth > 0 && !atDepth[depth - 1] && /^[.#a-z*:\[][^;{}]*\{\s*$/i.test(t)) {
      check(false, `css: rule "${t}" opens inside another rule at language-hell.css:${i + 1}`);
    }
    for (const c of l) {
      if (c === "{") { atDepth[depth] = /^@/.test(t); depth += 1; }
      else if (c === "}") depth = Math.max(0, depth - 1);
    }
  });
}

// The labels' keep-clear box for the hero must cover the drawn figure (drawPerson: head
// arc at y 1.4 r 5.2 over the feet point, shadow ellipse at +18 r 3.2; weapon to x 18).
// When it sat at -50..+8, phone labels covered the hero's body.
{
  const game = fs.readFileSync(path.join(JS, "language-hell.js"), "utf8");
  const m = game.match(/const HERO_BOX = \{ side: (-?[\d.]+), top: (-?[\d.]+), bottom: (-?[\d.]+) \}/);
  check(!!m, "language-hell.js: HERO_BOX (the hero's label keep-clear box) not found");
  if (m) {
    const [side, top, bottom] = m.slice(1).map(Number);
    check(top <= -4 && top >= -14, `HERO_BOX.top ${top}: should start at the head (about -4 to -14), not far above it`);
    check(bottom >= 19 && bottom <= 26, `HERO_BOX.bottom ${bottom}: should reach the feet and shadow (19 to 26)`);
    check(side >= 16 && side <= 24, `HERO_BOX.side ${side}: should reach the held weapon (16 to 24)`);
  }
}

// --- Lantern Festival grounds (language-hell-festival.js) ---
// Loaded on top of the kana files, with the few page hooks it touches at load stubbed.
{
  window.addEventListener = window.addEventListener || (() => {});
  vm.runInContext(fs.readFileSync(path.join(JS, "language-hell-festival.js"), "utf8"), sandbox, { filename: "language-hell-festival.js" });
  const F = window.LANGUAGE_HELL_FESTIVAL;
  check(!!F, "festival: LANGUAGE_HELL_FESTIVAL not defined");
  if (F) {
    const A = F.API;
    // Every mat, every arena tile one can stand on and the keeper's side reach the gate (and so each other).
    const from = { x: 26, y: 9 };
    Object.keys(A.ZONES).forEach((id) => {
      const z = A.ZONES[id];
      check(F.canStand(z.mat.x, z.mat.y, null) && F.matAt(z.mat.x, z.mat.y) === id, `festival: ${id} mat not a mat`);
      check(F.pathTo(from.x, from.y, z.mat.x, z.mat.y, null).length > 0, `festival: ${id} mat unreachable from the gate`);
      check(!A.inZone(z, z.mat.x, z.mat.y), `festival: ${id} mat inside its arena`);
      let open = 0;
      for (let y = z.y; y < z.y + z.h; y += 1) {
        for (let x = z.x; x < z.x + z.w; x += 1) {
          if (!F.canStand(x, y, z)) continue;
          open += 1;
          check(F.pathTo(from.x, from.y, x, y, null).length > 0, `festival: ${id} tile ${x},${y} unreachable`);
        }
      }
      check(open >= 16, `festival: ${id} arena has only ${open} free tiles`);
      Object.keys(A.ZONES).forEach((o) => {
        if (o === id) return;
        const q = A.ZONES[o];
        const apart = z.x + z.w <= q.x || q.x + q.w <= z.x || z.y + z.h <= q.y || q.y + q.h <= z.y;
        check(apart, `festival: arenas ${id} and ${o} overlap`);
      });
    });
    check(F.validCode(F.cleanCode(" ab-c2 ")) && !F.validCode("ABI1"), "festival: room code cleaning");
    // The corner games (language-hell-festival-games.js).
    vm.runInContext(fs.readFileSync(path.join(JS, "language-hell-festival-games.js"), "utf8"), sandbox, { filename: "language-hell-festival-games.js" });
    const GT = F.GAMES_TEST;
    check(!!GT && !!F.ENGINES.floor, "festival: corner games not registered");
    if (GT) {
      // Kana Floor: each deal shows the sound on a tile, never leaves a tile empty, and puts a
      // look-alike beside the sound when it has one (あ next to お).
      const pool = GT.kanaPool().map((u) => KANA.ALL.indexOf(u));
      check(pool.length >= 8 && pool.every((i) => i >= 0), "festival floor: kana pool (fresh hero) too small");
      const looks = (id) => {
        const u = KANA.ALL[id];
        const set = KANA.LOOKALIKE.filter((s) => s.includes(u)).join("");
        return Array.from(new Set(Array.from(set))).filter((c) => c !== u).map((c) => KANA.ALL.indexOf(c)).filter((i) => i >= 0);
      };
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const same = (a, b) => KANA.UNITS[KANA.ALL[a]].romaji === KANA.UNITS[KANA.ALL[b]].romaji;
      let besideOk = 0;
      let besideAll = 0;
      KANA.ALL.slice(0, 46).forEach((u, target) => {
        const cells = GT.floorDeal(target, pool, same, looks, rnd, 6, 4);
        check(cells.length === 24 && cells.every((c) => c >= 0), `festival floor: deal for ${u} has empty tiles`);
        check(cells.some((c) => same(c, target)), `festival floor: deal for ${u} lacks the sound`);
        if (looks(target).length) {
          besideAll += 1;
          const near = cells.some((c, i) => same(c, target) && [i - 1, i + 1, i - 6, i + 6].some((j) => j >= 0 && j < 24 && looks(target).includes(cells[j])));
          if (near) besideOk += 1;
        }
      });
      check(besideOk === besideAll, `festival floor: look-alikes beside the sound in only ${besideOk} of ${besideAll} deals`);
      // Kanji mode: every look-alike kanji row has a reading and a meaning in en and kr.
      const rows = window.LANGUAGE_HELL_KANA_GAMES.KANJI_TWIN_ROWS;
      rows.forEach((r) => check(!!r[1] && !!r[3] && !!r[4], `festival floor: twin row ${r[0]} lacks reading or meaning`));
      check(rows.some((r, i) => GT.twinLooks(i).length > 0), "festival floor: no look-alike kanji rows");
      // Sentences (Sentence Bridge, Siege's boss): 3-5 cards, kanji cards line up with kana
      // cards, every kana card types with its own romaji, no card twice in one sentence, meanings.
      GT.SENTENCES.forEach((sn) => {
        const [kana, kanji, en, kr] = sn;
        const tag = kana.join(" ");
        check(kana.length >= 3 && kana.length <= 5, `festival sentence "${tag}": ${kana.length} cards (3 to 5)`);
        check(kanji.length === kana.length, `festival sentence "${tag}": kanji cards don't line up`);
        check(new Set(kana).size === kana.length, `festival sentence "${tag}": a card twice`);
        check(!!en && !!kr, `festival sentence "${tag}": no meaning`);
        kana.forEach((c) => {
          check(/^[\u3041-\u3096\u30a1-\u30fa\u30fc]+$/.test(c), `festival sentence "${tag}": card ${c} is not all kana`);
          check(KANA.judgeWord(c, KANA.wordRomaji(c).replace(/n'/g, "nn")) === "ok", `festival sentence "${tag}": card ${c} doesn't take ${KANA.wordRomaji(c)}`);
        });
      });
      check(KANA.judgeWord("は", "wa") === "ok" && KANA.judgeWord("を", "o") === "ok" && KANA.judgeWord("へ", "e") === "ok", "festival sentences: particles は/を/へ must take wa/o/e");
      ["jp", "kr"].forEach((l) => {
        const miss = Object.keys(GT.GX.en).filter((k) => !GT.GX[l][k]);
        check(miss.length === 0, `festival games ${l}: no text for ${miss.join(", ")}`);
      });
    }
    // Every festival text in every language.
    ["jp", "kr"].forEach((l) => {
      const miss = Object.keys(A.TX.en).filter((k) => !A.TX[l][k]);
      check(miss.length === 0, `festival ${l}: no text for ${miss.join(", ")}`);
    });
  }
}

// Kana picture hints: only basic hiragana, each stroke's picture and kana with as many points (they
// morph point to point), and a memory line in every language.
{
  const file = "language-hell-kana-pics.js";
  const src = fs.readFileSync(path.join(JS, file), "utf8");
  vm.runInContext(src, sandbox, { filename: file });
  const P = window.LANGUAGE_HELL_KANA_PICS;
  const basic = window.LANGUAGE_HELL_KANA.ROWS.filter((r) => r.script === "hira" && r.group === "basic").flatMap((r) => r.units);
  check(P.all.length > 0, "kana pictures: none");
  P.all.forEach((k) => {
    check(basic.includes(k), `kana picture ${k}: not a basic hiragana`);
    const said = ["en", "jp", "kr"].map((l) => P.line(k, l));
    check(said.every(Boolean) && new Set(said).size === 3, `kana picture ${k}: a memory line is missing in one language`);
  });
  for (const m of src.matchAll(/k: \[([^\]]*)\],\s*p: \[([^\]]*)\]/g)) {
    const [a, b] = [m[1], m[2]].map((x) => x.split(",").map(Number));
    check(a.length === b.length && a.length % 2 === 0 && a.concat(b).every(Number.isFinite), `kana picture stroke "${m[1].slice(0, 24)}...": points do not pair up`);
  }
}

// The kana school fills the kana being typed. A test line's fill counts sounds without looking at the
// answer (it must say nothing about right or wrong): on a right line it must sit where a word's does.
{
  const K = window.LANGUAGE_HELL_KANA;
  const R = window.LANGUAGE_HELL_ROMAJI;
  Object.values(K.TEST_SENT).flat().concat(K.WORDS.map((w) => w[0])).forEach((text) => {
    const units = K.tokens(text);
    const canon = K.wordRomaji(text);
    [canon, canon.replace(/shi/g, "si").replace(/tsu/g, "tu").replace(/chi/g, "ti").replace(/fu/g, "hu").replace(/ji/g, "zi")].forEach((full) => {
      let last = 0;
      for (let n = 1; n <= full.length; n += 1) {
        const typed = full.slice(0, n);
        if (!R.matchPrefix(text, typed).ok) continue;
        const at = K.wordAt(text, typed);
        const blind = K.testAt(typed, units);
        check(at > last - 1e-9 && at <= units.length, `kana fill "${text}" typed "${typed}": ${last} went to ${at}`);
        last = at;
        // A last n may still be ん or the start of な, and a っ is settled one letter later.
        check(Math.floor(blind) === Math.floor(at) || (blind < at && at - blind <= 1), `kana test fill "${text}" typed "${typed}": ${blind}, a word's is ${at}`);
      }
      if (R.isComplete(text, full)) check(last === units.length && K.testAt(full, units) === units.length, `kana fill "${text}": "${full}" fills ${last} / ${K.testAt(full, units)} of ${units.length}`);
    });
  });
  [["も", "m", 0.5], ["し", "s", 0.5], ["し", "sh", 2 / 3], ["あ", "a", 1], ["きゃ", "ky", 2 / 3], ["きって", "kit", 2], ["きって", "kitt", 2.5]].forEach(([w, v, want]) =>
    check(Math.abs(K.wordAt(w, v) - want) < 1e-9, `kana fill ${w} "${v}": ${K.wordAt(w, v)}, want ${want}`));
}

// --- English scenes: language-hell-en-scenes-check.mjs. A line without its clips is not ready to ship. ---
{
  const s = runSceneChecks();
  checks += s.checks + 1;
  failures.push(...s.bad);
  if (s.missing.length) failures.push(`en scenes: ${s.missing.length} voice clips to record (node tools/language-hell-en-scenes-check.mjs --to-record)`);
}

// The school's own romaji keys: every kana, word, reading and test line can be typed on them, as it is shown.
{
  const src = fs.readFileSync(path.join(JS, "language-hell-keys.js"), "utf8");
  vm.runInContext(src, sandbox, { filename: "language-hell-keys.js" });
  const keys = window.LANGUAGE_HELL_KEYS.ROWS.join("");
  const K = window.LANGUAGE_HELL_KANA;
  check(new Set(keys).size === keys.length && window.LANGUAGE_HELL_KEYS.ROWS.every((r) => r.length === 9), "romaji keys: rows of nine, each key once");
  K.ALL.map((u) => K.romajiOf(u)).concat(K.WORDS.map((w) => w[0]).concat(Object.values(K.TEST_SENT).flat(), K.kanjiList().flatMap((e) => e[4])).map((w) => K.wordRomaji(w))).forEach((r) => {
    check(Array.from(r).every((c) => c === " " || keys.includes(c)), `romaji keys: "${r}" needs a key that is not there`);
  });
}

// --- Save slots and the course of old saves: language-hell-saves-check.mjs ---
{
  const f = runSavesChecks();
  checks += f.checks;
  failures.push(...f.bad);
}

// --- Festival rooms (what a host may send) and the typing box: language-hell-festival-check.mjs ---
{
  const f = runFestivalChecks();
  checks += f.checks;
  failures.push(...f.bad);
}

// --- Word school (Learn English): language-hell-words-check.mjs ---
{
  const w = runWordChecks();
  checks += w.checks;
  failures.push(...w.bad);
}

if (failures.length) {
  const shown = failures.slice(0, 40);
  console.log(shown.map((f) => "FAIL " + f).join("\n"));
  if (failures.length > shown.length) console.log(`... and ${failures.length - shown.length} more`);
  console.log(`\n${failures.length} of ${checks} checks failed.`);
  process.exit(1);
}
console.log(`ok: ${checks} checks (${SEEDS} seeds x floors ${TRIAL_FLOORS.join(", ")}, ${allLines.size} lines, ${jaLines} ja lines).`);
