// The save slots (language-hell.js, from SLOT_KEY to save()) on a pretend storage: which course a save
// of any age belongs to, that looking never writes, playing an undecided save, and moving one.
// Run: node tools/language-hell-saves-check.mjs (language-hell-check.mjs runs it too)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const SAVE = "rjca-language-hell";
const STUDY = SAVE + "-study";
// What saves held as the game grew (git history): each has what the ones before it had.
const HERO = { name: "Hero", level: 12, xp: 900, gold: 5000, life: 50, mana: 20, inv: [{ id: "heal" }], belt: [], weapon: { id: "sword" }, dlvl: 0, seed: 7, x: 5, y: 6 };
const seen = (...lines) => ({ zombie: { seen: lines } });
const met = (...lines) => Object.fromEntries(lines.map((l) => [l, { talk: "zombie", n: 2, keys: 9, miss: 1, pos: {}, ms: 900 }]));
const cards = (...units) => Object.fromEntries(units.map((u) => [u, { b: 1, d: 0, k: 1, s: 3, r: 3, w: 0 }]));
const EN = ["Good morning.", "How are you?", "My name is {name}.", "See you."];
const JA = ["おはようございます。", "お元気ですか。", "なまえは {name}です。", "またね。"];

export function runSavesChecks() {
  const src = readFileSync(new URL("../assets/js/language-hell.js", import.meta.url), "utf8");
  const from = src.indexOf('  const SLOT_KEY = "');
  const to = src.indexOf("  function save() {", from);
  const text = "const SAVE = " + JSON.stringify(SAVE) + ', STUDY_KEY = SAVE + "-study", STUDIES = ["en", "ja"], JA_HERO = "勇者"; let study = "en";\n' +
    "function storeSetting(k, v) { try { localStorage.setItem(k, v); } catch (err) {} }\n" + src.slice(from, to) +
    "\nnoteOldStudy(); this.T = { studyOf, listSlots, currentSlot, newSlotId, useSlot, deleteSlot, moveSlot, studyToSave, slotRaw, setStudy: function (s) { study = s; storeSetting(STUDY_KEY, s); } };";
  let checks = 0;
  const bad = [];
  const is = (got, want, msg) => { checks += 1; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push("saves: " + msg + ": " + JSON.stringify(got).slice(0, 160) + ", want " + JSON.stringify(want).slice(0, 160)); };

  const shelf = (saves, setting) => {
    const m = new Map();
    saves.forEach((s, i) => m.set(i ? SAVE + ":" + (i + 1) : SAVE, typeof s === "string" ? s : JSON.stringify(s)));
    if (setting) m.set(STUDY, setting);
    const st = {
      map: m, full: false,
      get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => { if (st.full) throw new Error("full"); m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }
    };
    return st;
  };
  const saved = (st) => [...st.map].filter(([k]) => k === SAVE || k.startsWith(SAVE + ":")).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => k + "=" + v);
  // One page load (a tab).
  const page = (st) => { const c = vm.createContext({ localStorage: st }); vm.runInContext(text, c); return c.T; };
  const shown = (T) => ["ja", "en"].map((c) => T.listSlots(c).map((s) => s.id).join(",")).join("|");
  // Continue a save under a course, change it, and save it, as continueSlot() and save() do.
  const play = (st, T, id, course, change) => {
    const raw = T.slotRaw(id);
    const s = T.studyOf(raw) || course;
    T.setStudy(s);
    T.useSlot(id);
    const hero = Object.assign({}, raw, { study: s, unsure: ["en", "ja"].indexOf(raw.study) < 0 });
    if (change) change(hero);
    const out = Object.assign({}, hero, { at: 1, study: T.studyToSave(hero) });
    delete out.unsure;
    st.setItem(id === "1" ? SAVE : SAVE + ":" + id, JSON.stringify(out));
  };

  // --- The course of a save, by age. Setting: what the old page was set to.
  const ages = [
    ["October, English lines in the bestiary", { bestiary: seen("good morning", "how are you") }, null, "en"],
    ["October, nothing met", { bestiary: {} }, null, ""],
    ["November, phrasebook", { phrasebook: met(...EN), bestiary: seen("good morning") }, "ja", "en"],
    ["2 December, Japanese lines", { phrasebook: met(...JA), kana: { v: 1, u: 0, p: {} } }, "en", "ja"],
    ["kana school only", { kana: { v: 1, u: 2, p: cards("あ", "い", "う") } }, "en", "ja"],
    ["kana school opened, nothing answered", { kana: { v: 2, u: 0, p: { "あ": { b: 0, d: 0, k: 0, s: 0, r: 0, w: 0 } } } }, "en", "en"],
    ["kanji words", { kanji: { "水[みず]": { ok: 2, miss: 0, last: 0, met: true } } }, null, "ja"],
    ["the Japanese course's own name", { name: "勇者" }, "en", "ja"],
    ["English with one Japanese line", { phrasebook: met(...EN, JA[0]) }, "ja", "en"],
    ["English with one kana answered", { phrasebook: met(...EN), kana: { v: 1, u: 0, p: { "あ": { b: 0, s: 1, r: 0, w: 1, k: 0 } } } }, "ja", "en"],
    ["Japanese with one English line", { phrasebook: met(...JA, EN[0]) }, "en", "ja"],
    ["many kana against one English line", { phrasebook: met(EN[0]), kana: { v: 1, u: 2, p: cards("あ", "い", "う") } }, "en", "ja"],
    ["half and half, set to English", { phrasebook: met(...EN, ...JA) }, "en", "en"],
    ["half and half, set to Japanese", { phrasebook: met(...EN, ...JA) }, "ja", "ja"],
    ["half and half, no setting", { phrasebook: met(...EN, ...JA) }, null, ""],
    ["festival best only", { fest: { b: { siege: 9 } } }, "ja", "ja"],
    ["slots (20 December): it says", { study: "ja", at: 5, phrasebook: met(...EN) }, "en", "ja"],
    ["the word school", { kana: { v: 2, u: 0, p: {}, en: { sch: { l: 0, p: cards("cat", "dog") } } } }, "ja", "en"],
    ["damaged parts", { phrasebook: [null], bestiary: { a: null, b: { seen: 3 } }, kana: 5, kanji: "x" }, null, ""]
  ];
  ages.forEach(([name, part, setting, want]) => {
    const st = shelf([Object.assign({}, HERO, part)], setting);
    const before = saved(st);
    const T = page(st);
    is(T.studyOf(T.slotRaw("1")), want, name);
    is(shown(T), want === "ja" ? "1|" : want === "en" ? "|1" : "1|1", name + ", shown");
    T.currentSlot("ja"); T.currentSlot("en");
    page(st);
    is(saved(st), before, name + ": showing the title wrote to the save");
    // Played for a moment, nothing learned: at home in the same place on the next visit.
    const start = want || "ja";
    play(st, T, "1", start);
    is(page(st).studyOf(JSON.parse(st.getItem(SAVE))), want, name + ", after opening it");
  });

  // --- Undecided: opened under one course it stays under both, until something learned tells.
  ["ja", "en"].forEach((c) => {
    const st = shelf([HERO]);
    play(st, page(st), "1", c);
    is(shown(page(st)), "1|1", "undecided, opened under " + c);
    play(st, page(st), "1", c, (h) => { h.phrasebook = met((c === "ja" ? JA : EN)[0]); });
    is(JSON.parse(st.getItem(SAVE)).study, c, "undecided, a line learned in " + c);
    is(shown(page(st)), c === "ja" ? "1|" : "|1", "then shown in " + c);
  });
  {
    // Half and half goes by the old setting, also after the other course was played.
    const st = shelf([Object.assign({}, HERO, { phrasebook: met(...EN, ...JA) })], "en");
    const T = page(st);
    T.setStudy("ja");
    is(shown(page(st)), "|1", "half and half after a Japanese hero was played");
  }

  // --- Moving: only the course changes, there and back; the other saves and the other course's hero stay.
  for (let n = 1; n <= 6; n += 1) {
    const list = [];
    for (let i = 0; i < n; i += 1) list.push(Object.assign({}, HERO, { study: i % 2 ? "en" : "ja", at: 100 - i, gold: i, phrasebook: met(...EN, ...JA), kana: { v: 2, u: 1, p: cards("あ") } }));
    const st = shelf(list, "ja");
    const T = page(st);
    is(T.listSlots("ja").length + T.listSlots("en").length, n, n + " saves");
    is(T.newSlotId(), String(n + 1), n + " saves, the next slot");
    T.useSlot("1");
    const enHero = n > 1 ? "2" : "1";
    if (n > 1) st.setItem(SAVE + "-slot-en", "2");
    const was = saved(st);
    is(T.moveSlot("1", "en"), true, "moves");
    const now = JSON.parse(st.getItem(SAVE));
    is(now, Object.assign({}, list[0], { study: "en" }), n + " saves: moved, all it held is there");
    is(saved(st).slice(1), was.slice(1), n + " saves: the others are untouched");
    const T2 = page(st);
    is(T2.currentSlot("en"), enHero, n + " saves: English goes on with its own hero");
    is(T2.listSlots("ja").some((s) => s.id === "1"), false, "no longer Japanese");
    is(T2.moveSlot("1", "ja"), true, "moves back");
    is(saved(st), was, n + " saves: moved back, as before");
    T2.deleteSlot("1");
    is(saved(st), was.slice(1), n + " saves: one deleted, the others stay");
  }
  {
    const st = shelf([Object.assign({}, HERO, { study: "ja" })]);
    const T = page(st);
    const was = saved(st);
    st.full = true;
    is(T.moveSlot("1", "en"), false, "a full storage refuses the move");
    is(saved(st), was, "and the save is as it was");
    is(T.moveSlot("7", "en"), false, "no such save");
    is(T.moveSlot("1", "fr"), false, "no such course");
  }
  {
    // Two tabs: the title of one, looked up again after the other moved the save.
    const st = shelf([Object.assign({}, HERO, { study: "ja" })]);
    const A = page(st);
    const B = page(st);
    B.moveSlot("1", "en");
    is([A.currentSlot("ja"), A.currentSlot("en")], [null, "1"], "the other tab sees the move");
  }
  {
    // A save that can't be read keeps its slot: a new hero takes another one.
    const st = shelf(['{"name":"Ann","level":12', "", Object.assign({}, HERO, { study: "en" })]);
    const T = page(st);
    const was = saved(st);
    is(shown(T), "|3", "unreadable saves are not shown");
    is(T.newSlotId(), "4", "and a new hero takes none of their slots");
    is(saved(st), was, "their text is kept");
  }
  return { checks, bad };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { bad, checks } = runSavesChecks();
  bad.forEach((m) => console.log("FAIL " + m));
  console.log(bad.length ? `${bad.length} of ${checks} save checks failed.` : `ok: ${checks} save checks.`);
  process.exit(bad.length ? 1 : 0);
}
