#!/usr/bin/env node
// Kana school games balance: node tools/language-hell-kana-balance.mjs [trials]
// Bot players of three skill levels (beginner: 10 kana, slow; average: 46 kana; fast: every kana)
// play each game by its rules on a timing model, full rounds and 30 s party rounds, and a party.
// It reads the game's numbers (LANGUAGE_HELL_KANA_GAMES.TUNE and its speed helpers), so after a
// change to them, run it and compare: a 30 s round of each game should score about the same for
// each bot, the beginner should usually reach bronze, the average bot silver about half the time.
// Word Chain and Sort Rush join a bot's kana party when the game would offer them.
// The kanji modes and the kanji party run with bots that know 5 / 14 / all kanji words.
// Overrides for trying numbers: OV='{"RAIN_PTS":6}', FALL=8000, SPAWN=2600, KMS=5500,2200,120
// (Twin Trouble kanji bar: start, floor, step), ONLY=kanji (one group) (env).
// Not a pass/fail check: the bots' timings were checked against bots playing the real page.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS = path.join(ROOT, "assets", "js");
const window = {};
const sandbox = vm.createContext({ window });
for (const f of ["language-hell-data.js", "language-hell-gen.js", "language-hell-i18n.js", "language-hell-romaji.js", "language-hell-ja-data.js", "language-hell-kana.js", "language-hell-kana-games.js"]) {
  vm.runInContext(fs.readFileSync(path.join(JS, f), "utf8"), sandbox, { filename: f });
}
const K = window.LANGUAGE_HELL_KANA;
const G = window.LANGUAGE_HELL_KANA_GAMES;
const T = Object.assign({}, G.TUNE, JSON.parse(process.env.OV || "{}"));
if (process.env.KMS) { const [base, floor, step] = process.env.KMS.split(",").map(Number); G.twinKanjiMs = (s) => Math.max(floor, base - step * s); }
if (process.env.FALL) G.fallMs = (s) => Number(process.env.FALL) / (1 + 0.07 * Math.min(s, 30));
// A wrong pick costs half the answer's points in the game (not a timeout); 0 for an older game file.
const miss = (p) => (G.missPts ? G.missPts(p) : 0);
if (process.env.SPAWN) G.spawnMs = (s) => Number(process.env.SPAWN) / (1 + 0.08 * Math.min(s, 30));
const TRIALS = Number(process.argv[2]) || 300;

const hira = G.pool("hira", true);
const both = G.pool("both", true);
const BOTS = {
  beginner: { known: hira.slice(0, 10), read: 1500, key: 260, err: 0.12, twin: 2300, twinErr: 0.18, peek: 0.15, mem: 0.45, flip: 1100, think: 2600, tile: 1300, tileErr: 0.12 },
  average: { known: hira.slice(0, 46), read: 750, key: 170, err: 0.06, twin: 1300, twinErr: 0.08, peek: 0.35, mem: 0.7, flip: 650, think: 1500, tile: 650, tileErr: 0.05 },
  fast: { known: both, read: 380, key: 110, err: 0.025, twin: 750, twinErr: 0.03, peek: 0.6, mem: 0.92, flip: 380, think: 800, tile: 330, tileErr: 0.02 }
};
// Kanji modes: words known (first of the school's list), time to answer a kanji question (twin),
// to read a kanji card when flipped (kread, on top of flip), to recall a kanji word's reading (kthink).
const kanjiAll = K.kanjiList().map((e) => e[0]);
Object.assign(BOTS.beginner, { kanji: kanjiAll.slice(0, 5), ktwin: 2800, ktwinErr: 0.2, kread: 500, kthink: 3400 });
Object.assign(BOTS.average, { kanji: kanjiAll.slice(0, 14), ktwin: 1600, ktwinErr: 0.1, kread: 250, kthink: 2000 });
Object.assign(BOTS.fast, { kanji: kanjiAll, ktwin: 900, ktwinErr: 0.04, kread: 100, kthink: 1000 });
// Word Chain: time to read the word and pick the next one (chain), mistake rate (chainErr), extra
// chance of picking the ん trap once it shows (trapErr). Sort Rush: time to place a kana (sort), mistakes.
Object.assign(BOTS.beginner, { chain: 3600, chainErr: 0.16, trapErr: 0.2, sort: 1500, sortErr: 0.14 });
Object.assign(BOTS.average, { chain: 2200, chainErr: 0.08, trapErr: 0.08, sort: 900, sortErr: 0.07 });
Object.assign(BOTS.fast, { chain: 1250, chainErr: 0.03, trapErr: 0.03, sort: 520, sortErr: 0.03 });
// True or False: time to judge a kana and a romaji (truth), mistakes. Kana Bingo: time to find a called
// kana on the card (bingo), mistakes, and whether the bot picks the call that finishes a line (smart).
Object.assign(BOTS.beginner, { truth: 1700, truthErr: 0.14, bingo: 2600, bingoErr: 0.1, smart: 0.1 });
Object.assign(BOTS.average, { truth: 1000, truthErr: 0.07, bingo: 1600, bingoErr: 0.05, smart: 0.5 });
Object.assign(BOTS.fast, { truth: 600, truthErr: 0.03, bingo: 950, bingoErr: 0.02, smart: 0.9 });
// Kana Pop: time to spot and hit the target once it is up (pop), chance of hitting a look-alike
// instead while one is up (popErr). Fill the Gap: time to read the word and pick (gap), mistakes.
Object.assign(BOTS.beginner, { pop: 1300, popErr: 0.12, gap: 2700, gapErr: 0.14 });
Object.assign(BOTS.average, { pop: 800, popErr: 0.06, gap: 1650, gapErr: 0.07 });
Object.assign(BOTS.fast, { pop: 500, popErr: 0.025, gap: 950, gapErr: 0.03 });
// Word Search: time to find the first kana (seek), then each next one (step), chance a tap is wrong
// (searchErr). Flash Read: time to read a word (flash), mistakes; reading slower than the flash
// makes mistakes likelier.
Object.assign(BOTS.beginner, { seek: 2600, step: 950, searchErr: 0.06, flash: 2300, flashErr: 0.15 });
Object.assign(BOTS.average, { seek: 1500, step: 560, searchErr: 0.03, flash: 1350, flashErr: 0.07 });
Object.assign(BOTS.fast, { seek: 850, step: 320, searchErr: 0.012, flash: 750, flashErr: 0.03 });
// Kanji Math, Odd One Out, Sentence Fill: time to answer (math, odd, sent), mistakes.
Object.assign(BOTS.beginner, { math: 3800, mathErr: 0.15, odd: 3300, oddErr: 0.15, sent: 4300, sentErr: 0.16 });
Object.assign(BOTS.average, { math: 2300, mathErr: 0.07, odd: 2000, oddErr: 0.07, sent: 2600, sentErr: 0.08 });
Object.assign(BOTS.fast, { math: 1300, mathErr: 0.03, odd: 1150, oddErr: 0.03, sent: 1500, sentErr: 0.03 });
// Echo Lanterns: time to hear the sound and pick a lantern (echo), mistakes; a word takes 600 ms more.
Object.assign(BOTS.beginner, { echo: 2500, echoErr: 0.17 });
Object.assign(BOTS.average, { echo: 1650, echoErr: 0.09 });
Object.assign(BOTS.fast, { echo: 1050, echoErr: 0.035 });
// Listen & Look: time to hear a word and find its picture, mistakes (more when the others sound alike).
Object.assign(BOTS.beginner, { listen: 2700, listenErr: 0.14 });
Object.assign(BOTS.average, { listen: 1900, listenErr: 0.07 });
Object.assign(BOTS.fast, { listen: 1350, listenErr: 0.025 });
// Brush Lantern: time to place the brush and draw one stroke (brush), to find the kana's first dot
// (look), slips per stroke.
Object.assign(BOTS.beginner, { brush: 1800, look: 700, brushErr: 0.13 });
Object.assign(BOTS.average, { brush: 1150, look: 500, brushErr: 0.06 });
Object.assign(BOTS.fast, { brush: 700, look: 300, brushErr: 0.02 });
// Stepping Stones: time to read a new word's meaning (word) and to find its next kana (stone), mistakes.
Object.assign(BOTS.beginner, { word: 1900, stone: 1900, stoneErr: 0.15 });
Object.assign(BOTS.average, { word: 1100, stone: 1050, stoneErr: 0.07 });
Object.assign(BOTS.fast, { word: 650, stone: 600, stoneErr: 0.025 });
const jit = (ms) => ms * (0.7 + 0.6 * Math.random());
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const mult = (s) => 1 + Math.min(T.MULT_MAX - 1, Math.floor(s / T.MULT_EVERY));

function rain(b, ms) {
  let t = 0, nextSpawn = 0, lives = T.LIVES, streak = 0, score = 0, busy = 0, aim = null, right = 0;
  let drops = [];
  const dt = 10;
  while (t < ms && lives > 0) {
    nextSpawn -= dt;
    if (nextSpawn <= 0 && drops.length < T.MAX_ON) {
      drops.push({ u: pick(b.known), y: 0, speed: 1 / (G.rainFallMs ? G.rainFallMs(streak, b.kmode, Math.random()) : G.fallMs(streak) * (b.kmode ? T.RAIN_KANJI_SLOW : 1)) });
      nextSpawn = G.spawnMs(streak) * (b.kmode ? T.RAIN_KANJI_SLOW : 1);
    }
    for (const d of drops.slice()) {
      d.y += dt * d.speed;
      if (d.y >= 1) { drops = drops.filter((x) => x !== d); lives -= 1; streak = 0; if (aim === d) { aim = null; busy = t; } }
    }
    if (!aim && drops.length && t >= busy) {
      aim = drops.reduce((a, d) => (d.y > a.y ? d : a));
      let need = jit(b.read) + (b.romaji ? b.romaji(aim.u) : K.romajiOf(aim.u)).length * jit(b.key);
      if (Math.random() < b.err) { streak = 0; need += 500; }
      busy = t + need;
    }
    if (aim && t >= busy) {
      drops = drops.filter((x) => x !== aim); aim = null;
      streak += 1; right += 1; score += (b.kmode ? T.RAIN_KANJI_PTS : T.RAIN_PTS) * mult(streak);
      if (!drops.length) nextSpawn = Math.min(nextSpawn, 300);
    }
    t += dt;
  }
  return { score, right, ended: lives <= 0 ? "lives" : "time", t };
}

function twins(b, ms, kanji) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  const pts = kanji ? T.TWIN_KANJI_PTS : T.TWIN_PTS;
  while (t < end) {
    const n = G.twinCount(streak);
    const limit = kanji ? G.twinKanjiMs(streak) : G.twinMs(streak);
    const take = jit(kanji ? b.ktwin : b.twin) * (n > 2 ? 1.15 : 1);
    const ok = take <= limit && Math.random() > (kanji ? b.ktwinErr : b.twinErr) * (n > 2 ? 1.4 : 1);
    if (ok) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += pts * mult(streak); t += 260;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(kanji ? T.TWIN_KANJI_PTS : T.TWIN_PTS)); t += 1100;
    }
  }
  return { score, right };
}

function pairs(b, ms, kanji) {
  let t = 0, streak = 0, score = 0, right = 0, board = 0;
  // A kanji board has as many pairs as words known (up to PAIRS_N), and each card takes reading.
  const nPairs = kanji ? Math.min(T.PAIRS_N, b.kanji.length) : T.PAIRS_N;
  const flip = kanji ? b.flip + b.kread : b.flip;
  while (t < ms) {
    // Pairs of cards at shuffled positions (ids only matter).
    const ids = [];
    for (let i = 0; i < nPairs; i += 1) ids.push(i, i);
    ids.sort(() => Math.random() - 0.5);
    const peek = G.pairsPeekMs(board);
    t += peek;
    const know = new Map(); // position -> id (remembered)
    const peekP = Math.min(0.95, b.peek * peek / 1800);
    ids.forEach((id, i) => { if (Math.random() < peekP) know.set(i, id); });
    const done = new Set();
    while (done.size < ids.length && t < ms) {
      const open = (i) => { t += jit(flip); return ids[i]; };
      // A known pair: flip both.
      let pair = null;
      for (const [i, id] of know) {
        if (done.has(i)) continue;
        for (const [j, id2] of know) if (j !== i && !done.has(j) && id2 === id) { pair = [i, j]; break; }
        if (pair) break;
      }
      let a, c;
      if (pair) { [a, c] = pair; open(a); open(c); }
      else {
        const unknown = ids.map((_, i) => i).filter((i) => !done.has(i) && !know.has(i));
        a = unknown.length ? pick(unknown) : pick(ids.map((_, i) => i).filter((i) => !done.has(i)));
        const ida = open(a);
        let partner = [...know].find(([j, id]) => j !== a && !done.has(j) && id === ida);
        if (partner) c = partner[0];
        else {
          const rest = unknown.filter((i) => i !== a);
          c = rest.length ? pick(rest) : pick(ids.map((_, i) => i).filter((i) => !done.has(i) && i !== a));
        }
        open(c);
      }
      if (t >= ms) break;
      if (ids[a] === ids[c]) {
        done.add(a); done.add(c); know.delete(a); know.delete(c);
        streak += 1; right += 1; score += (kanji ? T.PAIR_KANJI_PTS : T.PAIR_PTS) * mult(streak);
      } else {
        streak = 0;
        if (Math.random() < b.mem) know.set(a, ids[a]);
        if (Math.random() < b.mem) know.set(c, ids[c]);
        t += 250; // looking at the wrong pair
      }
    }
    if (done.size === ids.length && t < ms) { score += T.PAIRS_CLEAR; board += 1; t += 700; }
  }
  return { score, right, boards: board };
}

function tiles(b, ms, words, kanji) {
  let t = 0, streak = 0, score = 0, right = 0;
  while (t < ms) {
    const w = pick(words);
    const toks = K.tokens(w[0]);
    const decoys = G.tilesDecoys(streak);
    t += jit(kanji ? b.kthink : b.think) * (1 + 0.15 * decoys);
    let misses = 0;
    for (const tk of toks) {
      t += jit(b.tile) + K.romajiOf(tk).length * jit(b.key);
      if (Math.random() < b.tileErr * (1 + 0.5 * decoys)) { misses += 1; streak = 0; t += 700; }
    }
    if (t >= ms) break;
    streak += 1; right += 1; score += (kanji ? T.TILE_KANJI_PTS + T.TILE_KANJI_PER * toks.length : T.TILE_PTS + T.TILE_PER * toks.length) * mult(streak);
    t += b === BOTS.fast ? 200 : 650;
  }
  return { score, right };
}

function chain(b, ms) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const n = G.twinCount(streak);
    const limit = G.chainMs(streak);
    const take = jit(b.chain) * (n > 2 ? 1.15 : 1);
    const err = b.chainErr * (n > 2 ? 1.4 : 1) + (streak >= T.CHAIN_TRAP ? b.trapErr : 0);
    if (take <= limit && Math.random() > err) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += T.CHAIN_PTS * mult(streak); t += 450;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(T.CHAIN_PTS)); t += 1500;
    }
  }
  return { score, right };
}

function sort(b, ms) {
  let t = 1100, end = ms, streak = 0, score = 0, right = 0, inRule = 0;
  while (t < end) {
    if (inRule >= T.SORT_EVERY) { inRule = 0; t += 1100 + jit(b.sort); continue; } // a new rule to read
    const limit = G.sortMs(streak);
    const take = jit(b.sort) * (inRule === 0 ? 1.4 : 1);
    inRule += 1;
    if (take <= limit && Math.random() > b.sortErr) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += T.SORT_PTS * mult(streak); t += 200;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(T.SORT_PTS)); t += 1200;
    }
  }
  return { score, right };
}

function truth(b, ms) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const limit = G.truthMs(streak) + (b.kmode ? T.TRUTH_KANJI_EXTRA : 0);
    const take = jit(b.truth);
    if (take <= limit && Math.random() > b.truthErr) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += (b.kmode ? T.TRUTH_KANJI_PTS : T.TRUTH_PTS) * mult(streak); t += 260;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(b.kmode ? T.TRUTH_KANJI_PTS : T.TRUTH_PTS)); t += 1300;
    }
  }
  return { score, right };
}

function bingo(b, ms) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0, marked = [], lines = 0, calls = [];
  while (t < end) {
    calls = G.bingoCalls(marked, calls);
    const limit = G.bingoMs(streak);
    const take = jit(b.bingo) * (calls.length > 1 ? 1 : 1.3);
    if (take <= limit && Math.random() > b.bingoErr) {
      t += take; if (t >= end) break;
      // A smart pick: the call that finishes the most lines.
      const gain = (i) => { const m = marked.slice(); m[i] = true; return G.bingoDone(m).length; };
      const i = Math.random() < b.smart ? calls.slice().sort((x, y) => gain(y) - gain(x))[0] : pick(calls);
      marked[i] = true;
      streak += 1; right += 1; score += T.BINGO_PTS * mult(streak);
      const fresh = G.bingoDone(marked).length - lines;
      lines += fresh;
      if (fresh > 0) score += T.BINGO_LINE * fresh * mult(streak);
      if (marked.filter(Boolean).length === 9) { score += T.BINGO_CLEAR; marked = []; lines = 0; calls = []; t += 700; }
      else t += fresh > 0 ? 600 : 220;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; if (take <= limit) { end -= T.TWIN_PENALTY; score = Math.max(0, score - miss(T.BINGO_PTS)); } t += 1200;
    }
  }
  return { score, right };
}

function pop(b, ms) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0, hits = 0, nextAt = 500, lastTarget = 0, busy = 0;
  let holes = []; // { target, until, seenAt }
  const dt = 10;
  while (t < end) {
    holes = holes.filter((h) => { if (t >= h.until) { if (h.target) streak = 0; return false; } return true; });
    if (t >= nextAt && holes.length < T.POP_MAX_UP) {
      const tUp = holes.some((h) => h.target);
      const target = (!tUp && t - lastTarget > 1600) || Math.random() < 0.42;
      if (target) lastTarget = t;
      // A decoy the bot will hit by mistake (popErr of them), when it gets to it.
      holes.push({ target, slip: !target && Math.random() < b.popErr, until: t + G.popUpMs(streak), at: t + jit(b.pop) });
      nextAt = t + G.popEveryMs(streak) * (0.7 + 0.6 * Math.random());
    }
    if (t >= busy) {
      const decoy = holes.find((h) => h.slip && t >= h.at);
      const tg = holes.find((h) => h.target && t >= h.at);
      if (tg) {
        holes = holes.filter((h) => h !== tg);
        streak += 1; right += 1; hits += 1; score += (b.kmode ? T.POP_KANJI_PTS : T.POP_PTS) * mult(streak); busy = t + 120;
        if (hits % T.POP_SWITCH === 0) { holes = []; t += 350; nextAt = t + 400; }
      } else if (decoy) {
        holes = holes.filter((h) => h !== decoy);
        streak = 0; end -= T.TWIN_PENALTY; score = Math.max(0, score - miss(b.kmode ? T.POP_KANJI_PTS : T.POP_PTS)); busy = t + 500;
      }
    }
    t += dt;
  }
  return { score, right };
}

function gap(b, ms) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const n = G.twinCount(streak);
    const limit = G.gapMs(streak);
    const take = jit(b.gap) * (n > 2 ? 1.15 : 1);
    if (take <= limit && Math.random() > b.gapErr * (n > 2 ? 1.4 : 1)) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += (b.kmode ? T.GAP_KANJI_PTS : T.GAP_PTS) * mult(streak); t += 550;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(b.kmode ? T.GAP_KANJI_PTS : T.GAP_PTS)); t += 1600;
    }
  }
  return { score, right };
}

function search(b, ms, words) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const len = K.tokens(pick(words)[0]).length;
    const limit = G.searchMs(len, streak);
    let took = 0;
    let done = false;
    while (took < limit) {
      took += jit(b.seek);
      let ok = true;
      for (let i = 1; i < len && ok; i += 1) { took += jit(b.step); if (Math.random() < b.searchErr) ok = false; }
      if (Math.random() < b.searchErr) ok = false;
      if (ok && took <= limit) { done = true; break; }
      if (!ok) { streak = 0; end -= T.TWIN_PENALTY; score = Math.max(0, score - miss(T.SEARCH_PTS)); took += 300; }
    }
    t += Math.min(took, limit); if (t >= end) break;
    if (done) { streak += 1; right += 1; score += (T.SEARCH_PTS + T.SEARCH_PER * len) * mult(streak); t += 550; }
    else { streak = 0; t += 1500; }
  }
  return { score, right };
}

function flash(b, ms) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const n = G.twinCount(streak);
    const limit = G.flashMs(streak);
    const take = jit(b.flash) * (n > 2 ? 1.15 : 1);
    const err = b.flashErr * (n > 2 ? 1.3 : 1) * (take > G.flashShowMs(streak) ? 1.8 : 1);
    if (take <= limit && Math.random() > err) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += (b.kmode ? T.FLASH_KANJI_PTS : T.FLASH_PTS) * mult(streak); t += 500;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(b.kmode ? T.FLASH_KANJI_PTS : T.FLASH_PTS)); t += 1700;
    }
  }
  return { score, right };
}

// A pick game (Kanji Math, Odd One Out, Sentence Fill): answer within the bar or miss (2 s off).
function pickGame(b, ms, kind) {
  let t = 0, end = ms, streak = 0, score = 0, right = 0;
  const limitOf = kind === "math" ? G.mathMs : kind === "odd" ? G.oddMs : G.sentMs;
  const pts = kind === "math" ? T.MATH_PTS : kind === "odd" ? T.ODD_PTS : T.SENT_PTS;
  const base = b[kind], err = b[kind + "Err"];
  while (t < end) {
    const limit = limitOf(streak);
    const take = jit(base) * (G.twinCount(streak) > 2 ? 1.12 : 1);
    if (take <= limit && Math.random() > err) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += pts * mult(streak); t += 450;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(pts)); t += 1800;
    }
  }
  return { score, right };
}

function echo(b, ms) {
  let t = 500, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const four = G.echoCount(streak) > 3, word = b.kmode || Math.random() < 0.45;
    const pts = b.kmode ? T.ECHO_KANJI_PTS : word ? T.ECHO_WORD_PTS : T.ECHO_PTS;
    const limit = G.echoMs(streak) + (word ? T.ECHO_WORD_EXTRA : 0);
    const take = (jit(b.echo) + (word ? 600 : 0)) * (four ? 1.12 : 1);
    if (take <= limit && Math.random() > b.echoErr * (four ? 1.3 : 1)) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += pts * mult(streak); t += 450;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(pts)); t += 1900;
    }
  }
  return { score, right };
}

function listen(b, ms) {
  let t = 500, end = ms, streak = 0, score = 0, right = 0;
  while (t < end) {
    const near = G.listenNear(streak), limit = G.listenMs(streak);
    const take = jit(b.listen) * (G.listenCount(streak) > 3 ? 1.1 : 1);
    if (take <= limit && Math.random() > b.listenErr * (1 + near * 0.2)) {
      t += take; if (t >= end) break;
      streak += 1; right += 1; score += T.LISTEN_PTS * mult(streak); t += 700;
    } else {
      t += Math.min(take, limit); if (t >= end) break;
      streak = 0; end -= T.TWIN_PENALTY; if (take <= limit) score = Math.max(0, score - miss(T.LISTEN_PTS)); t += 2400;
    }
  }
  return { score, right };
}

function brush(b, ms) {
  const units = Object.keys(G.STROKES);
  let t = 0, streak = 0, score = 0, right = 0;
  while (t < ms) {
    const paths = G.brushPaths(units[Math.floor(Math.random() * units.length)]);
    t += jit(b.look);
    for (const p of paths) {
      // A long, winding stroke takes longer than a short one (about 40 samples is the middle).
      const take = b.brush * (0.5 + p.length / 80);
      while (Math.random() < b.brushErr) { streak = 0; t += jit(take) * 0.6 + 400; }
      t += jit(take);
    }
    if (t >= ms) break;
    streak += 1; right += 1; score += G.brushPts(paths.length) * mult(streak); t += 650;
  }
  return { score, right };
}

function stones(b, ms, words) {
  let t = 450, end = ms, streak = 0, score = 0, right = 0;
  const hop = b.kmode ? T.STONE_KANJI_PTS : T.STONE_PTS, bonus = b.kmode ? T.STONE_KANJI_WORD : T.STONE_WORD;
  while (t < end) {
    const n = K.tokens(words[Math.floor(Math.random() * words.length)][0]).length;
    let clean = true;
    for (let i = 0; i < n && t < end; i += 1) {
      const take = jit(b.stone) + (i ? 0 : jit(b.word));
      if (take > G.stoneMs(streak)) {
        t += G.stoneMs(streak) + 1500; streak = 0; clean = false; end -= T.TWIN_PENALTY;
      } else if (Math.random() < b.stoneErr) {
        // The wrong stone, then the right one for nothing.
        t += take + jit(b.stone) * 0.6 + 640 + 700; streak = 0; clean = false; end -= T.TWIN_PENALTY; score = Math.max(0, score - miss(hop)); right += 1;
      } else {
        t += take; if (t >= end) break;
        streak += 1; right += 1; score += hop * mult(streak); t += 640;
      }
    }
    if (t >= end) break;
    if (clean) score += bonus * mult(streak);
    t += 420;
  }
  return { score, right };
}

const stats = (xs) => { const s = xs.slice().sort((a, b) => a - b); const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return { p10: q(0.1), med: q(0.5), p90: q(0.9) }; };
const fmt = (o) => `${String(o.p10).padStart(5)} ${String(o.med).padStart(5)} ${String(o.p90).padStart(5)}`;

const full = { rain: T.ROUND_MS, twins: T.TWIN_MS, pairs: T.PAIRS_MS, tiles: T.TILES_MS, chain: T.CHAIN_MS, sort: T.SORT_MS, truth: T.TRUTH_MS, bingo: T.BINGO_MS, pop: T.POP_MS, gap: T.GAP_MS, search: T.SEARCH_MS, flash: T.FLASH_MS, math: T.MATH_MS, odd: T.ODD_MS, sent: T.SENT_MS, echo: T.ECHO_MS, listen: T.LISTEN_MS, brush: T.BRUSH_MS, stones: T.STONE_MS };
const sets = [];
for (const [name, b] of Object.entries(BOTS)) {
  const words = G.tilesPool("both", true, "kana").filter((w) => K.tokens(w[0]).every((u) => b.known.includes(u)));
  const games = { rain: (ms) => rain(b, ms), twins: (ms) => twins(b, ms), pairs: (ms) => pairs(b, ms) };
  if (words.length >= 3) games.tiles = (ms) => tiles(b, ms, words);
  if (words.length >= 3) games.stones = (ms) => stones(b, ms, words);
  // As the party picks: Word Chain with enough linking words, Sort Rush with a rule to play.
  const links = G.chainLinks(words).length;
  if (links >= G.TUNE.CHAIN_MIN) games.chain = (ms) => chain(b, ms);
  if (G.sortRules(b.known).length) games.sort = (ms) => sort(b, ms);
  games.truth = (ms) => truth(b, ms);
  if (b.known.length >= G.bingoMin() && G.bingoCard(b.known)) games.bingo = (ms) => bingo(b, ms);
  games.pop = (ms) => pop(b, ms);
  if (words.length >= G.TUNE.TILES_MIN) games.gap = (ms) => gap(b, ms);
  const sw = words.filter((w) => K.tokens(w[0]).length <= 4 && !w[0].includes("ー"));
  if (sw.length >= G.TUNE.TILES_MIN) games.search = (ms) => search(b, ms, sw);
  if (words.length >= G.TUNE.TILES_MIN) games.flash = (ms) => flash(b, ms);
  games.echo = (ms) => echo(b, ms);
  games.listen = (ms) => listen(b, ms);
  games.brush = (ms) => brush(b, ms);
  sets.push([`${name}: ${b.known.length} kana, ${words.length} tile words, ${links} chain words`, games]);
}
for (const [name, b] of Object.entries(BOTS)) {
  // The kanji modes and the kanji party, with the words this bot knows.
  const words = G.tilesPool("", "every", "kanji").filter((w) => b.kanji.includes(w[3]));
  const games = { twins: (ms) => twins(b, ms, true), pairs: (ms) => pairs(b, ms, true) };
  if (words.length >= 3) games.tiles = (ms) => tiles(b, ms, words, true);
  if (words.length >= 3) games.stones = (ms) => stones(kb, ms, words);
  // The other kanji modes: the kana bot's timings, slower (a kanji word takes longer to read) and
  // with more mistakes; Rain types the word's reading.
  const slow = { beginner: 1.35, average: 1.25, fast: 1.15 }[name] || 1.25;
  const kw = G.kanjiWords(true).filter((e) => b.kanji.includes(e[0]));
  const readOf = {};
  kw.forEach((e) => { readOf[e[0]] = K.wordRomaji(e[1]); });
  const kb = Object.assign({}, b, {
    kmode: true, known: kw.map((e) => e[0]), romaji: (u) => readOf[u], read: b.read * slow + b.kread,
    truth: b.truth * slow, truthErr: b.truthErr * 1.3, bingo: b.bingo * slow, bingoErr: b.bingoErr * 1.3,
    pop: b.pop * slow, popErr: b.popErr * 1.3, gap: b.gap * slow, gapErr: b.gapErr * 1.3, flash: b.flash * slow, flashErr: b.flashErr * 1.3
  });
  if (kw.length >= G.TWIN_KANJI_MIN) {
    games.rain = (ms) => rain(kb, ms);
    games.truth = (ms) => truth(kb, ms);
    games.pop = (ms) => pop(kb, ms);
  }
  if (kw.length >= G.bingoMin()) games.bingo = (ms) => bingo(kb, ms);
  const gw = G.kanjiGapWords(true).filter((w) => b.kanji.includes(w[0]));
  if (gw.length >= G.TUNE.TILES_MIN) games.gap = (ms) => gap(kb, ms);
  if (G.kanjiFlashWords(true).filter((w) => b.kanji.includes(w[0])).length >= G.TUNE.TILES_MIN) games.flash = (ms) => flash(kb, ms);
  games.echo = (ms) => echo(kb, ms);
  // The kanji-only games, as kanjiReady offers them with this bot's words.
  const kpool = K.kanjiList().filter((e) => b.kanji.includes(e[0]));
  const nums = [];
  for (let n = 1; n <= 99; n += 1) if (Array.from(G.kanjiNum(n)).every((c) => b.kanji.includes(c))) nums.push(n);
  if (nums.length >= 5 && G.mathQ(nums, "", 3)) games.math = (ms) => pickGame(b, ms, "math");
  if (G.oddQ(kpool.map((e) => e[0]), "")) games.odd = (ms) => pickGame(b, ms, "odd");
  if (kpool.length >= 3 && G.sentQ(kpool, "", 3)) games.sent = (ms) => pickGame(b, ms, "sent");
  sets.push([`kanji ${name}: ${b.kanji.length} words, ${words.length} tile words`, games]);
}
const only = process.env.ONLY || "";
for (const [title, games] of sets) {
  if (only && !title.startsWith(only)) continue;
  console.log(`\n${title}   [p10 med p90]`);
  const party = [];
  const per = {};
  for (const g of Object.keys(games)) {
    const f = [], p = [];
    let lives = 0;
    for (let i = 0; i < TRIALS; i += 1) {
      const r = games[g](full[g]); f.push(r.score); if (r.ended === "lives") lives += 1;
      p.push(games[g](T.PARTY_MS).score);
    }
    per[g] = p;
    console.log(`  ${g.padEnd(6)} full ${fmt(stats(f))}   30 s ${fmt(stats(p))}${g === "rain" ? `   (lost all lives in ${Math.round(100 * lives / TRIALS)}% of full rounds)` : ""}`);
  }
  // A party plays up to PARTY_MAX of these games, picked at random.
  const n = Math.min(Object.keys(games).length, G.PARTY_MAX || 99);
  for (let i = 0; i < TRIALS; i += 1) {
    const some = Object.keys(games).sort(() => Math.random() - 0.5).slice(0, n);
    party.push(some.reduce((s, g) => s + per[g][i], 0));
  }
  const ps = stats(party);
  const medals = { gold: 0, silver: 0, bronze: 0, none: 0 };
  party.forEach((s) => { medals[G.partyMedal(s, n) || "none"] += 1; });
  console.log(`  party (${n} rounds) ${fmt(ps)}   medals: ` + Object.entries(medals).map(([k, v]) => `${k} ${Math.round(100 * v / TRIALS)}%`).join(", "));
}
