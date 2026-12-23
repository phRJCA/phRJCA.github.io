// The Japanese course's picture stories: every spoken line is a line of the course with a clip of that
// speaker's voice, every question has exactly one right reply, and everything a scene names (acts,
// moods, things, pictures, places, players) exists. Stories and shelf speak en, jp and kr.
// Run: node tools/language-hell-story-check.mjs
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const at = (f) => new URL("../" + f, import.meta.url);
const read = (f) => readFileSync(at("assets/js/language-hell-" + f + ".js"), "utf8");
const window = { addEventListener() {}, LANGUAGE_HELL_STORY_HOST: { help: () => "", lang: () => "en" } };
const document = { currentScript: { src: "" }, createElement: () => ({}), getElementById: () => null, head: { appendChild() {} } };
const sandbox = vm.createContext({ window, document });

// The files as language-hell-late.js names them, so none is forgotten there.
const list = /story: \{ files: \[([^\]]+)\]/.exec(read("late"))[1].match(/[a-z-]+/g);
for (const f of ["ja-data", "romaji", ...list]) vm.runInContext(read(f), sandbox, { filename: f });
const A = window.LANGUAGE_HELL_STORY_ART;
const S = window.LANGUAGE_HELL_STORY;
const SCENES = window.LANGUAGE_HELL_STORY_SCENES;
const R = window.LANGUAGE_HELL_ROMAJI;

// Voices still being recorded: until such a speaker has a folder of clips, her lines are listed, not
// faults (the story shows them with the browser's own voice or in silence).
const COMING = ["mimo"].filter((k) => !existsSync(at("assets/audio/language-hell/voice-lines-ja/" + k)));
const silent = new Set();

let checks = 0;
const bad = [];
const ok = (yes, msg) => { checks += 1; if (!yes) bad.push(msg); };

const lines = {}; // line -> the first scene it belongs to
let last = 0;
for (const levels of Object.values(window.LANGUAGE_HELL_DATA_JA.talks)) {
  for (const l of Object.values(levels)) for (const e of l) {
    lines[e.ja] = Math.min(lines[e.ja] || 99, e.scene || 99);
    last = Math.max(last, e.scene || 0);
  }
}
for (let n = 1; n <= last; n += 1) ok(S.has(n), "scene " + n + " has no story");

for (const [n, scene] of Object.entries(SCENES)) {
  const tag = "story " + n + ": ";
  ok(A.PLACES[scene.place], tag + "no place " + scene.place);
  ok(A.LIGHT[scene.place], tag + "no light for " + scene.place);
  ok(scene.cast[0] === "hero" && scene.cast.length >= 2 && scene.cast.length <= 3, tag + "cast " + scene.cast);
  scene.cast.forEach((k) => ok(A.CAST[k], tag + "nobody called " + k));
  scene.cast.slice(1).forEach((k) => ok(S.AROUND[k], tag + "how long the sounds before and after " + k + "'s words are is not in AROUND"));
  const player = (k) => ({ hero: "hero", mon: scene.cast[1], third: scene.cast[2] }[k] || k);
  const change = (x, inside) => {
    if (!x) return;
    if (x.act) ok(S.ACTS[x.act], tag + "no act " + x.act);
    if (x.mood) ok(S.MOODS[x.mood], tag + "no mood " + x.mood);
    for (const h of [x.hold, x.holdB]) if (h) ok(A.THINGS[h], tag + "no thing " + h);
    if (inside && x.third) ok(scene.cast[2], tag + "moves a third player who is not there");
  };
  const pic = (x) => {
    const k = x.pic || x;
    if (k.startsWith("word:")) ok(A.pic(k), tag + "no picture " + k);
    else ok(A.PICS[k], tag + "no picture " + k);
  };
  let choices = 0;
  const walk = (steps) => steps.forEach((x) => {
    for (const c of [x, ...Object.values(x.cues || {})]) {
      change(c, true);
      [c.hero, c.mon, c.third].forEach((y) => change(y));
      for (const p of c.put || []) {
        ok(A.THINGS[p.thing], tag + "no thing " + p.thing);
        if (p.by) ok(scene.cast.includes(player(p.by)), tag + "a thing by " + p.by);
      }
      for (const [, w] of c.fx || []) ok(scene.cast.includes(player(w)), tag + "sparks at " + w);
    }
    if (x.pics && x.pics !== 1) Object.values(x.pics).forEach(pic);
    if (x.pic) pic(x.pic);
    if (x.say) {
      const who = player(x.who || "hero");
      ok(scene.cast.includes(who), tag + who + " speaks but is not there");
      ok(x.say in lines, tag + "not a line of the course: " + x.say);
      const voice = who === "hero" ? "warrior" : who;
      const file = voice + "/" + R.clipSlug(x.say) + ".mp3";
      if (COMING.includes(voice)) silent.add("  " + tag + file + "  " + x.say);
      else ok(existsSync(at("assets/audio/language-hell/voice-lines-ja/" + file)), tag + voice + " has no clip for " + x.say);
      const words = S.wordsOf(x.say).length;
      for (const i of [...Object.keys(x.pics === 1 ? {} : x.pics || {}), ...Object.keys(x.cues || {})]) ok(+i < words, tag + "no word " + i + " in " + x.say);
    }
    if (x.ask) {
      choices += 1;
      ok(x.ask.length >= 2 && x.ask.length <= 3, tag + x.ask.length + " replies");
      ok(x.ask.filter((a) => a.ok).length === 1, tag + "not exactly one right reply: " + x.ask.map((a) => a.say));
      ok(new Set(x.ask.map((a) => a.say)).size === x.ask.length, tag + "the same reply twice");
      x.ask.forEach((a) => ok(a.ok || (a.oops && a.oops.length), tag + "nothing funny happens after " + a.say));
      if (x.of) walk([x.of]);
    }
    walk(x.ask || []);
    walk(x.then || []);
    walk(x.oops || []);
  });
  walk(scene.steps);
  ok(choices === 2 || choices === 3, tag + choices + " choices");
}

for (const [name, T] of [["story", S.TEXT], ["shelf", window.LANGUAGE_HELL_STORY_SHELF.TEXT]]) {
  for (const l of ["en", "jp", "kr"]) for (const k of Object.keys(T.en)) {
    ok(T[l] && T[l][k], name + ": no " + l + " text for " + k);
    ok(((T[l] || {})[k] || "").includes("{n}") === T.en[k].includes("{n}"), name + ": {n} in " + l + " " + k);
  }
}

if (process.argv.includes("--later")) {
  // To look at, not a fault: lines a story borrows from a scene still to come.
  const seen = new Set();
  const see = (n, l) => l.forEach((x) => { if (x.say && lines[x.say] > +n) seen.add(n + " <- " + lines[x.say] + "  " + (x.ok ? "RIGHT " : x.who || "wrong") + "  " + x.say); [x.ask, x.then, x.oops].forEach((y) => y && see(n, y)); });
  Object.entries(SCENES).forEach(([n, s]) => see(n, s.steps));
  console.log([...seen].join("\n"));
}
if (bad.length) {
  console.error([...new Set(bad)].join("\n"));
  console.error(bad.length + " problems");
  process.exit(1);
}
if (silent.size) console.log("clips still to come:\n" + [...silent].join("\n"));
console.log("stories: " + checks + " checks, " + Object.keys(SCENES).length + " scenes, all fine");
