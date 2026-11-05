#!/usr/bin/env node
// Language Hell data check: node tools/language-hell-check.mjs [seeds]
// Loads the game's data, generator and text files the way the page does (no npm
// packages) and checks floors, curriculum, translations and voice clips.
// Exits 1 if anything fails.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS = path.join(ROOT, "assets", "js");
const CLIPS = path.join(ROOT, "assets", "audio", "language-hell", "voice-lines");
const SEEDS = Number(process.argv[2]) || 500;
const TRIAL_FLOORS = [1, 2];
const TOWN_NPCS = ["smith", "healer", "herbalist", "inn", "chronicler"];

const window = {};
const sandbox = vm.createContext({ window });
for (const f of ["language-hell-data.js", "language-hell-gen.js", "language-hell-i18n.js"]) {
  vm.runInContext(fs.readFileSync(path.join(JS, f), "utf8"), sandbox, { filename: f });
}
const DATA = window.LANGUAGE_HELL_DATA;
const GEN = window.LANGUAGE_HELL_GEN;
const I18N = window.LANGUAGE_HELL_I18N;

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
    if (dlvl === 2) {
      check(!!lv.bossRoom, `${where}: no boss chamber (generator fell back)`);
      if (lv.bossRoom) {
        check(dist[lv.bossRoom.y][lv.bossRoom.x] >= 0, `${where}: boss chamber not reachable`);
        check(lv.monsters.some((m) => m.type === "bub"), `${where}: Bub missing from the boss chamber`);
      }
    }
  }
}

// --- Curriculum: lines every trial monster says -------------------------------
const talks = DATA.talks;
const gloss = I18N.gloss;
// What talkScript() serves: the floor's lines, else floor 1's.
const script = (talk, dlvl) => {
  const pack = talks[talk] || {};
  return (pack[dlvl] && pack[dlvl].length ? pack[dlvl] : pack[1]) || [];
};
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
      check(fs.existsSync(path.join(CLIPS, f, slug(line) + ".mp3")), `${f}: no voice clip for "${line}"`);
    }
  }
}
// Rule 9: every line has a meaning in each learner language and a warrior echo.
for (const line of allLines) {
  for (const l of ["jp", "kr"]) check(!!(gloss[line] && gloss[line][l]), `gloss: no ${l} meaning for "${line}"`);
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
}
for (const n of TRIAL_FLOORS) check(!!ui.en["theme" + n], `ui.en: no theme${n} (floor ${n} name)`);
for (const npc of TOWN_NPCS) {
  const line = ui.en[npc + "Talk"];
  check(!!line, `ui.en: no ${npc}Talk greeting`);
  if (line) check(fs.existsSync(path.join(CLIPS, npc, slug(line) + ".mp3")), `${npc}: no voice clip for "${line}"`);
}

if (failures.length) {
  const shown = failures.slice(0, 40);
  console.log(shown.map((f) => "FAIL " + f).join("\n"));
  if (failures.length > shown.length) console.log(`... and ${failures.length - shown.length} more`);
  console.log(`\n${failures.length} of ${checks} checks failed.`);
  process.exit(1);
}
console.log(`ok: ${checks} checks (${SEEDS} seeds x floors ${TRIAL_FLOORS.join(", ")}, ${allLines.size} lines).`);
