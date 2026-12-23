#!/usr/bin/env node
// Can every player hear, and clear, every Japanese scene? Simulated players (Step by step) go down
// the floors of their one map again and again and beat every monster. The dealing is the game's
// own code, lifted out of language-hell.js, so a change there is what gets tested here. It fails if a
// player is still short of the last scene after MAX_TRIPS trips.
// Then many floor 2 maps for scenes 12-17: the newest scene's own kind must be on every one, the floor
// hardly harder for it, and the scene's conversation heard whole more often than without it.
// And a player who types well: no slip, every line read without romaji, so the circle (RING in
// language-hell-ink.js) closes as often as it can. The great stroke must be worth having, and must not
// make a floor trivial or take so many lines away that a scene is never heard.
// By itself: node tools/language-hell-deal-check.mjs [another language-hell.js]
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const JS = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "assets", "js");
// Average damage of a hit: the first sword, a better one, a strong one. The stronger the hero, the
// fewer lines each monster lives to say.
const HITS = [4, 6, 9];
const MAPS = 12;
const MAX_TRIPS = 30;
const REAL = ["packFloor", "talkScript", "bossBeaten", "sceneScript", "shuffled", "sceneCleared", "sceneTop", "noteScene", "freshTalk", "setLine", "byId", "spawnMonsters", "accOf", "withWeakLine", "chebyshev", "withSceneKind"];
const KIND_MAPS = 200;
const INK = (() => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(JS, "language-hell-ink.js"), "utf8"), { window });
  return window.LANGUAGE_HELL_INK;
})();

function random(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A game with nothing but its dealing: the real functions, the few things they use as stand-ins.
function dealer(src, DATA, DATA_JA, without) {
  const lift = REAL.map((name) => {
    const at = src.indexOf(`\n  function ${name}(`);
    const end = src.indexOf("\n  }\n", at);
    if (at < 0 || end < 0) throw new Error(`language-hell.js has no function ${name}()`);
    return name === without ? `\n  function ${name}(list) { return list; }\n` : src.slice(at, end + 5);
  }).join("");
  const line = (re) => (src.match(re) || [""])[0];
  const talks = {}, scenes = {}, sceneLines = {};
  let last = 1;
  for (const [talk, pack] of Object.entries(DATA_JA.talks)) {
    talks[talk] = {};
    scenes[talk] = {};
    for (const [floor, list] of Object.entries(pack)) {
      talks[talk][floor] = list.map((e) => e.ja);
      scenes[talk][floor] = list.map((e) => e.scene || 1);
      for (const e of list) {
        const s = sceneLines[e.scene || 1] = sceneLines[e.scene || 1] || [];
        if (!s.includes(e.ja)) s.push(e.ja);
        last = Math.max(last, e.scene || 1);
      }
    }
  }
  return new Function("DATA", "TALKS", "JA_SCENE", "SCENE_LINES", "SCENE_LAST", "Math", "avg", "INK", "well", `
    "use strict";
    const T = DATA.tuning;
    const hero = { name: "Hero", phrasebook: {}, bossDefeated: false, beaten: {} };
    let level = null, monsters = [], target = null, picked = null, lesson = 0;
    ${line(/const SCENE_CLEAR = \d+;/)}
    ${line(/const LESSON_SCENE = \[[^\]]*\];/)}
    const SET = { map: JA_SCENE, lines: SCENE_LINES, max: SCENE_LAST, lesson: LESSON_SCENE };
    const sceneSet = () => SET, courseLesson = () => lesson, sceneName = () => "";
    ${line(/let sceneNext = \{\};/)}
    ${line(/const SCENE_KIND_N = \d+;/)}
    ${line(/const SCENE_KIND_FAR = \d+;/)}
    const isJa = () => true, talksSrc = () => TALKS, avgHit = () => avg;
    const lineGoal = () => "", swapTime = () => 0, toast = () => {}, warmStory = () => {}, t = () => "";
    ${lift}
    return {
      sceneTop,
      // The floor as a player finds it whose newest open scene is n.
      visit(lv, n) {
        level = lv;
        LESSON_SCENE[1] = n;
        lesson = 1;
        spawnMonsters(lv.monsters);
        return monsters;
      },
      // One floor: every monster in a random order, line by line, until its health or lines run out.
      floor(lv) {
        level = lv;
        spawnMonsters(lv.monsters);
        const ring = INK.newRing();
        for (const m of shuffled(monsters)) {
          for (let i = 0; i < m.lines.length && m.hp > 0; i += 1) {
            const pb = hero.phrasebook[m.lines[i]] = hero.phrasebook[m.lines[i]] || { n: 0, keys: 9, miss: 0 };
            pb.n += 1;
            m.awake = true;
            noteScene();
            const great = well && INK.ringLine(ring, true).great;
            if (!m.type.boss) m.hp -= avg * (0.6 + 0.8 * Math.random()) * (great ? INK.RING.target : 1);
            if (great) for (const o of monsters) if (o !== m && o.hp > 0 && chebyshev(o.x, o.y, m.x, m.y) <= 5) o.hp = INK.ringHurt(o.hp, avg * (0.6 + 0.8 * Math.random()), o.type.boss);
          }
          if (m.type.id === "bub") hero.bossDefeated = true;
          else if (m.type.boss) hero.beaten[m.type.id] = true;
        }
      }
    };`).bind(null, DATA, talks, scenes, sceneLines, last);
}

export function runDealChecks(src, DATA, GEN, DATA_JA, check) {
  const make = dealer(src, DATA, DATA_JA);
  const last = Math.max(...Object.values(DATA_JA.talks).flatMap((p) => Object.values(p).flat().map((e) => e.scene || 1)));
  const maps = [];
  for (let i = 1; i <= MAPS; i += 1) maps.push([1, 2, 3].map((f) => GEN.createLevel(f, i * 7919, DATA)));
  const trips = {};
  for (const [avg, well] of [...HITS.map((h) => [h, false]), ...HITS.map((h) => [h, true])]) {
    const short = [];
    const who = avg + (well ? " and typing well" : "");
    trips[who] = 0;
    maps.forEach((floors, i) => {
      const rng = random(avg * 1000 + i);
      const g = make(Object.create(Math, { random: { value: rng } }), avg, INK, well);
      let n = 0;
      while (n < MAX_TRIPS && g.sceneTop() < last) {
        n += 1;
        floors.forEach((lv) => g.floor(lv));
      }
      trips[who] = Math.max(trips[who], n);
      if (g.sceneTop() < last) short.push(g.sceneTop());
    });
    check(!short.length, `dealing: hitting for ${who}, ${short.length} of ${MAPS} players never open scene ${last} in ${MAX_TRIPS} trips (they stop at scene ${[...new Set(short)].join(", ")})`);
  }
  return { trips, floors: runFloorChecks(DATA, GEN, check), well: runWellChecks(DATA, GEN, check), kinds: runKindChecks(src, DATA, GEN, DATA_JA, check) };
}

// What each floor asks of a hero, over many maps: monster health, lines to type, damage taken if no
// blow is dodged, experience. A line takes LINE_S seconds (20 words a minute); monsters standing
// together come together, and each strikes until its turn to fall. Heroes as they get there: level by
// the experience of the floors before, with the sword and armour their gold buys by then.
const LINE_S = 8;
const HEROES = { 1: { lvl: 1, hit: 4.3, ac: 1 }, 2: { lvl: 2, hit: 5, ac: 4 }, 3: { lvl: 3, hit: 7, ac: 6 } };
const FLOOR_MAPS = 150;
function runFloorChecks(DATA, GEN, check) {
  const rng = random(33);
  const type = Object.fromEntries(DATA.monsters.map((m) => [m.id, m]));
  const ask = (floor, hero) => {
    const mul = Object.assign({ hp: 1, dmg: 1, exp: 1 }, DATA.themes[floor]);
    const r = { floor, lvl: hero.lvl, n: 0, health: 0, lines: 0, damage: 0, xp: 0, groups: [] };
    for (let i = 1; i <= FLOOR_MAPS; i += 1) {
      const left = GEN.createLevel(floor, i * 7919, DATA).monsters.filter((m) => !type[m.type].boss);
      while (left.length) {
        const group = [left.pop()];
        for (let k = left.length - 1; k >= 0; k -= 1) if (Math.max(Math.abs(left[k].x - group[0].x), Math.abs(left[k].y - group[0].y)) <= 5) group.push(...left.splice(k, 1));
        let time = 0, hurt = 0;
        for (const m of group) {
          const t = type[m.type];
          const hp = Math.max(1, Math.floor((t.hpMin + rng() * (t.hpMax - t.hpMin + 1)) / 2)) * DATA.tuning.hpMul * mul.hp;
          const lines = Math.ceil(hp / hero.hit);
          time += lines * LINE_S;
          hurt += time / DATA.tuning.meleeCooldown * Math.max(15, 30 + t.toHit + 2 * (t.level - hero.lvl) - hero.ac) / 100 * (t.dmgMin + t.dmgMax) / 2 * mul.dmg;
          r.n += 1;
          r.health += hp;
          r.lines += lines;
          r.xp += t.exp * mul.exp * (1 + (t.level - hero.lvl) / 10);
        }
        r.damage += hurt;
        r.groups.push(hurt);
      }
    }
    for (const k of ["n", "health", "lines", "damage", "xp"]) r[k] = Math.round(r[k] / FLOOR_MAPS);
    r.groups.sort((a, b) => a - b);
    r.hard = Math.round(r.groups[Math.floor(r.groups.length * 0.95)]);
    return r;
  };
  // As met, and floor 2 again with the hero who has beaten Bub: the same hero must find floor 3 harder.
  const out = [ask(1, HEROES[1]), ask(2, HEROES[2]), ask(3, HEROES[3])];
  const again = ask(2, HEROES[3]);
  check(out[2].damage > again.damage * 1.15 && out[2].health > again.health * 1.15, `floor 3 is not clearly harder than floor 2 for the same hero (damage ${out[2].damage} to ${again.damage}, health ${out[2].health} to ${again.health})`);
  check(out[2].damage < out[1].damage * 1.25 && out[2].hard < out[1].hard * 1.25, `floor 3 asks too much of a hero fresh from Bub: damage ${out[2].damage}, a hard group ${out[2].hard}; floor 2 asked ${out[1].damage} and ${out[1].hard}`);
  check(out[2].xp > out[1].xp, `floor 3 gives less experience (${out[2].xp}) than floor 2 (${out[1].xp})`);
  return { met: out, again };
}

// The same floors fought line by line, with and without the circle. A line takes WELL_S seconds (45 words
// a minute). The monsters of a group stand round the hero, so each great stroke reaches all of them:
// the most it can ever do.
const WELL_S = 3.6;
function runWellChecks(DATA, GEN, check) {
  const type = Object.fromEntries(DATA.monsters.map((m) => [m.id, m]));
  const fight = (floor, hero, circle) => {
    const rng = random(floor * 100);
    const mul = Object.assign({ hp: 1, dmg: 1 }, DATA.themes[floor]);
    const r = { floor, lines: 0, damage: 0, great: 0, reached: 0 };
    for (let i = 1; i <= FLOOR_MAPS; i += 1) {
      const ring = INK.newRing();
      const left = GEN.createLevel(floor, i * 7919, DATA).monsters.filter((m) => !type[m.type].boss);
      while (left.length) {
        const group = [left.pop()];
        for (let k = left.length - 1; k >= 0; k -= 1) if (Math.max(Math.abs(left[k].x - group[0].x), Math.abs(left[k].y - group[0].y)) <= 5) group.push(...left.splice(k, 1));
        const foes = group.map((m) => {
          const t = type[m.type];
          return { t, hp: Math.max(1, Math.floor((t.hpMin + rng() * (t.hpMax - t.hpMin + 1)) / 2)) * DATA.tuning.hpMul * mul.hp };
        });
        const hit = () => hero.hit * (0.7 + 0.6 * rng());
        while (foes.some((f) => f.hp > 0)) {
          const alive = foes.filter((f) => f.hp > 0);
          r.lines += 1;
          for (const f of alive) r.damage += WELL_S / DATA.tuning.meleeCooldown * Math.max(15, 30 + f.t.toHit + 2 * (f.t.level - hero.lvl) - hero.ac) / 100 * (f.t.dmgMin + f.t.dmgMax) / 2 * mul.dmg;
          const great = circle && INK.ringLine(ring, true).great;
          alive[0].hp -= hit() * (great ? INK.RING.target : 1);
          if (!great) continue;
          r.great += 1;
          for (const f of alive.slice(1)) { f.hp = INK.ringHurt(f.hp, hit(), false); r.reached += 1; }
        }
      }
    }
    r.reached = +(1 + r.reached / Math.max(1, r.great)).toFixed(1);
    for (const k of ["lines", "damage", "great"]) r[k] = Math.round(r[k] / FLOOR_MAPS);
    return r;
  };
  return [1, 2, 3].map((floor) => {
    const plain = fight(floor, HEROES[floor], false), circle = fight(floor, HEROES[floor], true);
    const lines = circle.lines / plain.lines, damage = circle.damage / plain.damage;
    check(lines < 0.95, `floor ${floor}: the great stroke saves a player who types well only ${((1 - lines) * 100).toFixed(0)}% of the lines`);
    check(lines > 0.75 && damage > 0.7, `floor ${floor}: too easy for a player who types well: ${(lines * 100).toFixed(0)}% of the lines and ${(damage * 100).toFixed(0)}% of the damage are left`);
    return { floor, plain, circle, lines, damage };
  });
}

// Scenes 12-17 on floor 2, with withSceneKind() and as it was without it.
function runKindChecks(src, DATA, GEN, DATA_JA, check) {
  const seeds = random(2026);
  const maps = Array.from({ length: KIND_MAPS }, () => GEN.createLevel(2, Math.floor(seeds() * 4294967296), DATA));
  const talkOf = (id) => DATA.monsters.find((d) => d.id === id).talk;
  const make = (without) => dealer(src, DATA, DATA_JA, without)(Object.create(Math, { random: { value: random(7) } }), 4.3, INK, false);
  const now = make(), before = make("withSceneKind");
  const out = [];
  // Floor 1 nearly always has every kind: a map there changes only if the newest scene's kind is missing.
  const speaks = (t, floor, scene) => ((DATA_JA.talks[t] || {})[floor] || []).some((e) => e.scene === scene);
  let first = 0;
  for (let i = 0; i < 40; i += 1) {
    const lv = GEN.createLevel(1, Math.floor(seeds() * 4294967296), DATA);
    for (let scene = 1; scene <= 17; scene += 1) {
      const has = (list, id) => list.some((m) => DATA.monsters.some((d) => d.id === id(m) && d.text === "sentence" && speaks(d.talk, 1, scene)));
      const ms = now.visit(lv, scene);
      if (has(lv.monsters, (m) => m.type) ? ms.some((m, k) => m.type.id !== lv.monsters[k].type) : !has(ms, (m) => m.type.id)) first += 1;
    }
  }
  check(!first, `floor 1: ${first} visits without the newest scene's kind, or changed although it was there`);
  for (let scene = 12; scene <= 17; scene += 1) {
    const own = [...new Set(DATA.monsters.filter((d) => !d.boss && d.text === "sentence" && ((DATA_JA.talks[d.talk] || {})[2] || []).some((e) => e.scene === scene)).map((d) => d.talk))];
    const r = { scene, own: own.join("/"), missing: 0, whole: [0, 0], health: [0, 0], damage: [0, 0] };
    let absent = 0, moved = 0, near = 0, stripped = 0;
    for (const lv of maps) {
      const count = {};
      lv.monsters.forEach((m) => { const t = talkOf(m.type); count[t] = (count[t] || 0) + 1; });
      const lacks = !own.some((t) => count[t]);
      if (lacks) r.missing += 1;
      [before, now].forEach((g, k) => {
        const ms = g.visit(lv, scene);
        if (own.some((t) => {
          const said = new Set(ms.filter((m) => m.type.talk === t).flatMap((m) => m.lines));
          const all = DATA_JA.talks[t][2].filter((e) => e.scene === scene);
          return all.length && all.every((e) => said.has(e.ja));
        })) r.whole[k] += 1;
        if (lacks) for (const m of ms) {
          if (m.type.boss) continue;
          r.health[k] += (m.type.hpMin + m.type.hpMax) / 2;
          r.damage[k] += (m.type.dmgMin + m.type.dmgMax) / 2;
        }
        if (!k) return;
        if (!ms.some((m) => own.includes(m.type.talk))) absent += 1;
        if (ms.length !== lv.monsters.length || ms.some((m, i) => m.x !== lv.monsters[i].x || m.y !== lv.monsters[i].y)) moved += 1;
        const left = {};
        ms.forEach((m, i) => {
          left[m.type.talk] = (left[m.type.talk] || 0) + 1;
          if (m.type.id === lv.monsters[i].type) return;
          if (Math.max(Math.abs(m.x - lv.up.x), Math.abs(m.y - lv.up.y)) < 12) near += 1;
          if (!lacks || lv.monsters[i].type === "bub") moved += 1;
        });
        for (const t in count) if ((left[t] || 0) < Math.min(3, count[t])) stripped += 1;
      });
    }
    const more = (a) => a[1] / a[0] - 1;
    const where = `scene ${scene} on floor 2`;
    check(!absent, `${where}: ${absent} of ${KIND_MAPS} maps have no ${r.own}`);
    check(!moved, `${where}: ${moved} maps changed in more than the kind of a few monsters`);
    check(!near, `${where}: ${near} monsters changed right by the stairs`);
    check(!stripped, `${where}: another kind lost its last monsters on ${stripped} maps`);
    check(more(r.health) < 0.06 && more(r.damage) < 0.06, `${where}: harder by ${(100 * more(r.health)).toFixed(1)}% health, ${(100 * more(r.damage)).toFixed(1)}% damage`);
    check(r.whole[1] > r.whole[0], `${where}: the talk is heard whole on ${r.whole[1]} of ${KIND_MAPS} maps, ${r.whole[0]} without its own kind`);
    out.push(r);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const window = {};
  const box = vm.createContext({ window });
  for (const f of ["data", "gen", "romaji", "ja-data"]) vm.runInContext(fs.readFileSync(path.join(JS, `language-hell-${f}.js`), "utf8"), box);
  const bad = [];
  let n = 0;
  const { trips, floors, well, kinds } = runDealChecks(fs.readFileSync(process.argv[2] || path.join(JS, "language-hell.js"), "utf8"),
    window.LANGUAGE_HELL_DATA, window.LANGUAGE_HELL_GEN, window.LANGUAGE_HELL_DATA_JA, (ok, msg) => { n += 1; if (!ok) bad.push(msg); });
  bad.forEach((m) => console.log("FAIL " + m));
  console.log(bad.length ? `${bad.length} of ${n} dealing checks failed.` : `ok: ${n} dealing checks (most trips to the last scene: ${Object.keys(trips).map((h) => `${trips[h]} hitting for ${h}`).join(", ")}).`);
  const row = (f, who) => console.log(`floor ${f.floor}, ${who} level ${f.lvl}: ${f.n} monsters, health ${f.health}, ${f.lines} lines, damage ${f.damage} (a hard group ${f.hard}), experience ${f.xp}`);
  floors.met.forEach((f) => row(f, "as met at"));
  row(floors.again, "again at");
  for (const w of well) console.log(`floor ${w.floor}, typing well: ${w.plain.lines} lines without the circle, ${w.circle.lines} with it (${Math.round(w.lines * 100)}%); damage ${w.plain.damage} -> ${w.circle.damage} (${Math.round(w.damage * 100)}%); ${w.circle.great} great strokes, each reaching ${w.circle.reached}`);
  const pct = (x) => Math.round((100 * x) / KIND_MAPS) + "%";
  const plus = (a) => ((a[1] / a[0] - 1) * 100).toFixed(1) + "%";
  for (const k of kinds) console.log(`scene ${k.scene} (${k.own}): missing on ${pct(k.missing)} of floor 2 maps; heard whole ${pct(k.whole[0])} -> ${pct(k.whole[1])}; on those maps health ${plus(k.health)}, damage ${plus(k.damage)}`);
  process.exit(bad.length ? 1 : 0);
}
