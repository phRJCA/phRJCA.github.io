#!/usr/bin/env node
// Word school (assets/js/language-hell-words.js): every word has its picture and both meanings, typing
// counts letters the way keyboards send them, a lesson can be finished, and the English town is walkable.
// The Sentences tab: its tiles, orders, words, articles and pictures.
// Run: node tools/language-hell-words-check.mjs   (language-hell-check.mjs runs it too)
import fs from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

export function runWordChecks() {
  const read = (f) => fs.readFileSync(new URL("../assets/js/" + f, import.meta.url), "utf8");
  const window = {};
  const box = vm.createContext({ window });
  for (const f of ["language-hell-word-pics.js", "language-hell-gen.js", "language-hell-words.js", "language-hell-sounds.js", "language-hell-sentences.js"]) vm.runInContext(read(f), box, { filename: f });
  const W = window.LANGUAGE_HELL_WORDS, P = window.LANGUAGE_HELL_WORD_PICS, GEN = window.LANGUAGE_HELL_GEN, S = window.LANGUAGE_HELL_SOUNDS, T = window.LANGUAGE_HELL_SENTENCES;
  const bad = [];
  let checks = 0;
  const ok = (c, m) => { checks += 1; if (!c) bad.push("word school: " + m); };

  // --- Content
  const names = new Set(P.all.concat(P.more).map((k) => P.get(k, "en").name));
  const all = W.LESSONS.flatMap((l) => l.words);
  ok(new Set(all).size === all.length, "a word is in two lessons");
  ok(new Set(W.LESSONS.map((l) => l.id)).size === W.LESSONS.length, "two lessons share an id");
  for (const l of W.LESSONS) {
    ok(l.words.length === 6, `${l.id}: not six words`);
    ok(l.name.en && /[぀-ヿ一-鿿]/.test(l.name.jp) && /[가-힣]/.test(l.name.kr), `${l.id}: name missing in a language`);
    ok(new Set(l.rows.map((r) => r[1])).size === 6 && new Set(l.rows.map((r) => r[2])).size === 6, `${l.id}: two words share a meaning`);
  }
  for (const w of all) {
    const x = W.WORD[w];
    ok(names.has(x.pic), `${w}: no picture named "${x.pic}"`);
    ok(/[぀-ヿ一-鿿]/.test(x.jp) && /[가-힣]/.test(x.kr), `${w}: Japanese or Korean meaning missing`);
    ok(/^[a-z ]+$/.test(w.replace(/ TV$/, " tv")) && W.letters(w).length <= 12, `${w}: letters and spaces only, 12 letters at most`);
  }

  // The first 72 words and their lessons stay as saves know them; then 36 doing and 36 describing words.
  ok(createHash("sha1").update(JSON.stringify(W.LESSONS.slice(0, 12).map((l) => [l.id, l.words]))).digest("hex").slice(0, 12) === "f36dabdf3394", "the first twelve lessons changed: old saves count on them");
  ok(all.length === 144 && W.LESSONS.length === 24, `${all.length} words in ${W.LESSONS.length} lessons`);
  ok(P.more.every((k) => W.WORD[k.slice(3)] && W.WORD[k.slice(3)].lesson >= 12) && all.slice(72).every((w) => P.has("en:" + w)), "a doing or describing word without its drawing, or a drawing without its word");
  ok(new Set(all.map(W.letters)).size === all.length, "two words are typed the same");
  // Pictures that could answer for each other are named on both sides, and only with words that exist.
  for (const [w, list] of Object.entries(W.SHOWS)) for (const o of list) ok(W.WORD[w] && W.WORD[o] && w !== o && W.alike(w, o) && W.alike(o, w), `alike: ${w} and ${o}`);
  for (const [a, b] of [["big", "tall"], ["see", "look"], ["see", "watch TV"], ["hear", "listen"], ["borrow", "lend"], ["put on", "wear"], ["heavy", "strong"], ["sleep", "sleepy"], ["eat", "delicious"], ["thirsty", "drink"], ["hot", "cold"], ["full", "empty"], ["new", "old"], ["open", "close"], ["push", "pull"], ["fast", "run"], ["loud", "hear"], ["dirty", "clean"]]) ok(W.alike(a, b) && W.alike(b, a), `${a} and ${b} could stand in one question`);
  for (const w of all) ok(all.filter((o) => o !== w && !W.alike(w, o)).length > 100, `${w}: hardly any picture may stand beside it`);
  // Written alike, said in two ways: the recording tool must be told which.
  for (const w of ["read", "close"]) ok(fs.readFileSync(new URL("./language-hell-bake-words.py", import.meta.url), "utf8").includes(`"${w}": "[${w}](/`), `${w}: the recording tool is not told how to say it`);
  // The mixed-up pairs: both words of a pair carry the same line, in every language and short.
  const noted = all.filter((w) => W.WORD[w].note);
  ok(noted.length === 9, `${noted.length} words with a line about their pair`);
  for (const w of noted) { const n = W.WORD[w].note; ok(n.en.length <= 60 && /[ぁ-ん].*。$/.test(n.jp) && n.jp.length <= 32 && /[가-힣].*\.$/.test(n.kr) && n.kr.length <= 40, `${w}: its line is missing or long`); }
  {
    // A save from before: all 72 learned, one missed. Nothing in it moves, and the new lessons are next.
    const p = Object.fromEntries(all.slice(0, 72).map((w, i) => [w, { b: 5, d: Date.now() + 9e8 + i, k: 1, s: 1 }]));
    p.cat.m = 2;
    const old = { kana: { v: 1, u: 0, p: {}, en: { sch: { l: 11, p, snd: { lr: 9 }, snt: { this: 6 } } } } };
    const was = JSON.stringify(old);
    W.init({ hero: () => old, lang: () => "jp", t: (k, v) => k + (v ? JSON.stringify(v) : "") });
    ok(all.slice(0, 72).every(W.learned) && !W.dueList().length && W.badge() === " · 72/144", "an old save: learned words or the counter " + W.badge());
    ok(W.playWords().length === 72 && JSON.stringify(old) === was, "an old save was changed by reading it");
    ok(W.choose({ lesson: 12, review: false, test: null, asked: 0, last: "", when: {} }).w === W.LESSONS[12].words[0], "an old save: the first new lesson");
  }

  // --- Typing: what a field holds after each event, and the letters that must count.
  const run = (fields) => { let was = "", out = ""; for (const f of fields) { out += W.letters(W.added(was, f)); was = f; } return out; };
  ok(run(["c", "ca", "cat"]) === "cat", "a plain keyboard");
  ok(run(["C", "Ca", "Cat"]) === "cat", "a phone's capital first letter");
  ok(run(["c", "ca", "cat", "cat ", "cat d"]) === "catd", "a space after the word");
  ok(run(["c", "ca", "ca", "cat"]) === "cat", "the same text sent twice (a composition's end)");
  ok(run(["c", "cx", "c", "ca", "cat"]) === "cxat", "Backspace is no letter");
  ok(run(["ct", "cat"]) === "ct", "a correction inside the word is no key");
  ok(run(["bee", "beer"]) === "beer" && run(["b", "be", "bee"]) === "bee", "a double letter");
  ok(run(["teh", "the"]) === "teh", "an autocorrected word is no key");
  // The field was emptied ("cat"), but the keyboard kept its word: only what is new counts.
  ok(W.fresher("cat", "catd") === "d" && W.fresher("Cat", "cat") === "" && W.fresher("cat", "ca") === "", "an old word put back by the keyboard is no typing");
  ok(W.fresher("cat", "d") === "d" && W.fresher("cat", "c") === "c" && W.fresher("cat", "do") === "do" && W.fresher("", "cat") === "cat", "new letters after an emptied field count");
  const cur = { w: "ice cream", at: 0 };
  ok([..."icecrea"].every((c) => W.key(cur, c) === "in") && W.key(cur, "x") === "no" && cur.at === 7 && W.key(cur, "m") === "done", "letters against a word with a space");

  // --- Listening: a clip for every word and none besides; a round and its four pictures.
  const words = Object.keys(W.WORD);
  const clips = new URL("../assets/audio/language-hell/en-words/", import.meta.url);
  const files = fs.existsSync(clips) ? fs.readdirSync(clips).filter((f) => f.endsWith(".mp3")).sort() : [];
  ok(JSON.stringify(files) === JSON.stringify([...new Set(words.concat(Object.keys(S.WORD)))].map((w) => W.clipUrl(w).split("/").pop()).sort()), "the clips on disk are not the school's words and sounds");
  files.forEach((f) => { const n = fs.statSync(new URL(f, clips)).size; ok(n > 2000 && n < 40000, `${f}: ${n} bytes`); });
  for (const known of [words.slice(0, 4), words.slice(0, 7), words]) for (let i = 0; i < 60; i += 1) {
    const list = W.listenList(known);
    ok(list.length === 10 && list.every((w, k) => known.includes(w) && w !== list[k - 1]), "a listening round repeats a word at once: " + list);
    const w = known[i % known.length];
    const o = W.options(w, known);
    ok(o.length === 4 && new Set(o).size === 4 && o.includes(w) && !o.some((x, k) => o.some((y, j) => j > k && W.alike(x, y))), `${w}: four pictures ${o}`);
  }

  // --- Sounds: pairs of two different words, each with its meanings, a tip a phone can show, and a picture.
  const seenWord = new Set();
  for (const g of S.GROUPS) {
    ok(["en", "jp", "kr"].every((k) => g.tip[k] && g.tip[k].length <= 90), `sound ${g.id}: tip missing or long`);
    ok(g.pairs.length === 4 && g.pairs.every((x) => x.length === 2 && x[0] !== x[1]), `sound ${g.id}: four pairs of two`);
    for (const w of g.pairs.flat()) {
      ok(!seenWord.has(w), `sound word ${w} twice`);
      seenWord.add(w);
      ok(/[\u3041-\u30ff\u4e00-\u9fff]/.test(S.WORD[w].jp) && /[가-힣]/.test(S.WORD[w].kr), `${w}: Japanese or Korean meaning missing`);
      ok(!!S.svg(w) !== !!W.WORD[w], `${w}: one picture, its own or the school word's`);
      ok(!/NaN|undefined/.test(S.svg(w)), `${w}: broken drawing`);
    }
    for (let i = 0; i < 40; i += 1) { const l = W.listenList(g.pairs.flat()); ok(l.length === 10 && new Set(l).size === 8, `sound ${g.id}: a round asks every word`); }
  }

  // --- Sentences: the tiles make the sentence, in one order (or a listed other one), from known words.
  const draw = (w) => { const k = W.WORD[w] && P.all.find((x) => P.get(x, "en").name === W.WORD[w].pic); return k ? P.get(k, "en", { quiet: true }).svg : ""; };
  const said = new Set();
  ok(T.PATTERNS.length === 8 && new Set(T.PATTERNS.map((p) => p.id)).size === 8, "sentences: eight patterns");
  for (const p of T.PATTERNS) {
    ok(["en", "jp", "kr"].every((k) => p.tip[k] && p.tip[k].length <= 90), `pattern ${p.id}: tip missing or long`);
    ok(/[\u3041-\u30ff]/.test(p.tip.jp) && /[가-힣]/.test(p.tip.kr), `pattern ${p.id}: tip in the wrong language`);
    ok(p.list.length === 6, `pattern ${p.id}: not six sentences`);
    for (const s of p.list) {
      const at = `"${s.en}"`;
      ok(!said.has(s.en), `${at} twice`);
      said.add(s.en);
      ok(/[\u3041-\u30ff].*。$/.test(s.jp) && /[가-힣].*[.?]$/.test(s.kr) && s.kr.endsWith(s.end), `${at}: Japanese or Korean meaning missing`);
      ok(s.jp.endsWith("か。") === (s.end === "?") && /^[.?]$/.test(s.end), `${at}: a question in one language only`);
      const line = s.tiles.join(" ");
      ok(line[0].toUpperCase() + line.slice(1) + s.end === s.en, `${at}: its tiles say "${line}"`);
      ok(s.tiles.length >= 3 && s.tiles.length <= 7 && s.extra.length <= 2, `${at}: ${s.tiles.length} tiles, ${s.extra.length} extra`);
      for (const w of s.tiles.concat(s.extra)) ok(T.SMALL.includes(w) || W.WORD[w] || W.WORD[w.replace(/s$/, "")], `${at}: "${w}" is not known to the school`);
      ok(s.extra.every((w) => T.SMALL.includes(w) && !s.tiles.includes(w)), `${at}: an extra tile that belongs, or is no small word`);
      // a / an by sound: "university" starts like "you".
      s.tiles.forEach((w, i) => { if (w === "a" || w === "an") ok((w === "an") === (/^[aeiou]/.test(s.tiles[i + 1]) && s.tiles[i + 1] !== "university"), `${at}: ${w} ${s.tiles[i + 1]}`); });
      // Every order of the tiles, the extra ones too: only the listed ones are right.
      const right = new Set([s.tiles, ...s.also].map((x) => x.join("|")));
      ok(right.size === 1 + s.also.length && s.also.every((x) => [...x].sort().join() === [...s.tiles].sort().join()), `${at}: another order with other tiles`);
      const found = new Set();
      const all = s.tiles.concat(s.extra);
      const walk = (line, left) => {
        if (line.length === s.tiles.length) { if (T.judge(s, line).ok) found.add(line.join("|")); return; }
        // Only what can still be right, or its first wrong step, needs a look.
        left.forEach((w, i) => {
          const next = line.concat(w), key = next.join("|");
          if ([...right].some((x) => (x + "|").startsWith(key + "|"))) walk(next, left.filter((y, j) => j !== i));
          else ok(!T.judge(s, next.concat(left.filter((y, j) => j !== i)).slice(0, s.tiles.length)).ok, `${at}: "${next.join(" ")}..." taken as right`);
        });
      };
      walk([], all);
      ok(found.size === right.size && [...found].every((x) => right.has(x)), `${at}: right orders ${[...found]}`);
      const hits = T.judge(s, [s.tiles[1], s.tiles[0], ...s.tiles.slice(2)]);
      ok(!hits.ok && hits.hits.length === s.tiles.length && hits.hits.some((x) => !x), `${at}: two tiles changed over`);
      for (let i = 0; i < 20; i += 1) { const d = T.deal(s); ok([...d].sort().join() === [...all].sort().join() && !T.judge(s, d).ok, `${at}: dealt ${d}`); }
      const pic = T.scene(s, draw);
      ok(pic.startsWith("<svg") && !/NaN|undefined/.test(pic) && (pic.match(/<svg/g) || []).length === 1, `${at}: no picture, or a broken one`);
      // Typed with spaces or without, every tile lands in its place.
      for (const text of [s.en.slice(0, -1), s.en.slice(0, -1).replace(/ /g, "")]) {
        const free = all.slice(), put = [];
        let buf = "", bad1 = 0;
        for (const ch of (text.toLowerCase() + " ").replace(/'/g, "")) {
          const r = T.type(free, buf, ch === " " ? "" : ch);
          buf = r.buf;
          if (r.no) bad1 += 1;
          if (r.put) { put.push(r.put); free.splice(free.indexOf(r.put), 1); }
        }
        // Without spaces "a" runs into the next word; only "an", "in" and "is" may then be read another way.
        if (text.includes(" ") || !bad1) ok(put.join(" ") === s.tiles.join(" "), `${at}: typed "${text}" gives "${put.join(" ")}"`);
        if (text.includes(" ")) ok(!bad1, `${at}: a typed letter was refused`);
      }
    }
    for (let i = 0; i < 20; i += 1) { const r = T.round(p); ok(r.length === 6 && new Set(r).size === 6, `pattern ${p.id}: a round asks each sentence once`); }
  }
  ok(T.type(["a", "an", "cat"], "a", "c").put === "a" && T.type(["a", "an", "cat"], "a", "c").buf === "c", "a word typed without a space");
  ok(T.type(["a", "cat"], "", "x").no === true && T.type(["ice cream"], "ice", "").put === "", "typing: a letter that fits nothing, a space inside a tile");

  // --- A learner who types everything right finishes every lesson, and never meets a new word blank.
  const hero = {};
  W.init({ hero: () => hero });
  W.LESSONS.forEach((l, i) => {
    const o = { lesson: i, review: false, test: null, asked: 0, last: "", when: {} };
    const shown = new Set();
    let n = 0;
    for (; n < 80; n += 1) {
      const c = W.choose(o);
      if (!c) break;
      if (c.mode === "new") { shown.add(c.w); W.seen(c.w); } else {
        ok(shown.has(c.w) || W.learned(c.w), `${l.id}: "${c.w}" asked blank before it was shown`);
        W.grade(c.w, "right");
      }
      ok(c.w !== o.last, `${l.id}: "${c.w}" twice in a row`);
      o.last = c.w; o.asked += 1; o.when[c.w] = o.asked;
    }
    ok(l.words.every(W.learned), `${l.id}: not finished after ${n} words`);
    ok(n >= 18 && n <= 24, `${l.id}: ${n} words to finish it`);
  });
  ok(W.dueList().length === 0, "a word is due at once after it was learned");
  // Misses never finish a lesson, and a miss on a learned word brings it back sooner but keeps it.
  hero.kana.en.sch.p = {};
  W.seen("cat");
  for (let i = 0; i < 5; i += 1) W.grade("cat", "miss");
  W.grade("cat", "help");
  ok(!W.learned("cat"), "learned by missing");
  W.pass("dog");
  const far = hero.kana.en.sch.p.dog.d;
  W.grade("dog", "miss");
  ok(W.learned("dog") && hero.kana.en.sch.p.dog.d < far, "a missed learned word");
  ok(JSON.stringify(hero).length < 200 * 10, "the save grew too big");

  // --- The English town: school and games hall both reachable from the start.
  const t = GEN.createTown({ school: true, hall: true });
  const dist = GEN.bfs(t.kind, t.start.x, t.start.y);
  for (const id of ["scribe", "jester", "smith", "healer", "inn", "chronicler", "herbalist"]) {
    const n = t.npcs.filter((x) => x.id === id)[0];
    ok(!!n && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => dist[n.y + b][n.x + a] >= 0), `town: ${id} cannot be reached`);
  }
  ok(dist[t.down.y][t.down.x] >= 0, "town: the cathedral cannot be reached");
  ok(["schoolSign", "hallSign"].every((s) => t.buildings.filter((b) => b.label === s).length === 1), "town: one school and one hall");
  ok(t.trees.every(([x, y]) => t.kind[y][x] !== GEN.KIND.floor), "town: a tree on a road");
  // Walked as the game walks it: trees, posts, the sign and the people stand in the way.
  const stands = new Set([...t.trees, ...t.flagPosts, [t.sign.x, t.sign.y], ...t.npcs.map((n) => [n.x, n.y])].map(([x, y]) => x + "," + y));
  const walk = GEN.bfs(t.kind, t.start.x, t.start.y, (x, y) => stands.has(x + "," + y) || t.kind[y][x] === GEN.KIND.door);
  const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => (walk[y + b] || [])[x + a] >= 0);
  for (const n of t.npcs) ok(beside(n.x, n.y), `town: ${n.id} cannot be walked to past what stands about`);
  ok(beside(t.sign.x, t.sign.y), "town: the sign cannot be reached");
  ok(t.npcs.some((n) => n.id === t.sign.to), "town: the sign points to nobody");
  ok([...t.flagPosts, [t.sign.x, t.sign.y]].every(([x, y]) => t.kind[y][x] === GEN.KIND.grass), "town: a post or the sign on a road");
  // The hall keeps well away from the brook (its line is read from the map's code).
  const line = read("language-hell-gen.js").match(/const BROOK = (\[[\s\S]*?\]);/);
  ok(!!line, "town: no BROOK in language-hell-gen.js");
  if (line) {
    const brook = JSON.parse(line[1]);
    const hall = t.buildings.find((b) => b.label === "hallSign");
    let near = Infinity;
    for (let i = 0; i + 1 < brook.length; i += 1) for (let j = 0; j <= 20; j += 1) {
      const x = brook[i][0] + (brook[i + 1][0] - brook[i][0]) * j / 20;
      const y = brook[i][1] + (brook[i + 1][1] - brook[i][1]) * j / 20;
      near = Math.min(near, Math.hypot(Math.max(hall.x - x, 0, x - hall.x - hall.w), Math.max(hall.y - y, 0, y - hall.y - hall.h)));
    }
    ok(near >= 6, `town: the games hall is ${near.toFixed(1)} tiles from the brook (want 6)`);
  }
  // The Japanese town's map. If it is changed on purpose, put the new sum here.
  const j = GEN.createTown({ school: true, fest: true });
  ok(!j.flagPosts && !j.sign.to && !j.npcs.some((n) => n.id === "jester"), "japanese town: something of the games hall is in it");
  const sum = createHash("sha1").update(JSON.stringify([j.kind, j.start, j.npcs, j.buildings, j.trees, j.lanterns, j.torii, j.sign])).digest("hex").slice(0, 12);
  ok(sum === "b9d95be145a1", `japanese town: its map changed (${sum})`);
  return { bad, checks };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { bad, checks } = runWordChecks();
  if (bad.length) { console.error(bad.join("\n") + `\n${bad.length} of ${checks} word school checks failed`); process.exit(1); }
  console.log(`word school: ${checks} checks passed`);
}
