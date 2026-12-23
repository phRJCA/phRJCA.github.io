/* Language Hell ink: what a fight looks like. You write, and the ink strikes.
     - each kana typed is pressed into the label, and a wisp of its ink flies to the hero's blade;
     - a finished line is one big brush stroke across the monster, with the line's key word in it;
     - a beaten monster folds into a paper figure of itself and flutters off;
     - lines without a slip paint a circle round the hero's feet (RING). Once it is closed, the next
       line is the great stroke, and that one reaches every awake monster near;
     - a boss makes an entrance, and beating one is a picture of its own.
   Only pictures: the hit is already done when a stroke starts, and no key ever waits for one.
   Strokes and words are painted once to small canvases; a frame only lays them down.
   The kana are written with this file's own brush (KANA below), kanji and English words with the
   device's font, roughened. language-hell.js owns the fight and calls in here. */
(function () {
  "use strict";

  // --- The key word of a line (no page needed) -------------------------------------------------
  // A word that carries the line: a kanji word if there is one, else the longest word that is not
  // just grammar. line: with its readings, 日本[にほん]の 本[ほん]です。
  const DULL = {};
  ("これ それ あれ この その あの ここ そこ あそこ どの わたし わたしたち あなた はい いいえ いえ ええ あ あっ え えっ お おっ ああ う そう では じゃ でも そして それから から まで です でした ます " +
   "ありません ありますか あります います いますか ですか とても あまり もう まだ よ ね か は が を に で と も の へ さん ちょっと いつも なん なんの だれ だれの どう さあ また いま わたしの あなたの どうぞ").split(" ").forEach(function (w) { DULL[w] = true; });
  // Words that end like a particle or an ending but are whole.
  const WHOLE = {};
  "こんにちは こんばんは では いもうと おとうと ひと おと くに なに いか なか ばか しずか にぎやか いくら もの きもの たべもの のみもの かいもの くだもの いちご りんご たまご ごご ほんと なっとう あと ひとり だれか いつか どこか ところ おんなのひと おとこのひと はこ せんせい しごと えいが くじ ようか おかあさん おとうさん まど もと そと よにん このまえ".split(" ").forEach(function (w) { WHOLE[w] = true; });
  const ENDS = ["じゃありません", "ですが", "ではありません", "でしたか", "でした", "ですか", "ですよ", "ですね", "です"];
  const TAILS = ["からは", "までは", "には", "では", "から", "まで", "より", "じゃ", "は", "が", "を", "に", "で", "と", "も", "の", "へ", "や", "か", "よ", "ね"];
  function bareWord(w) {
    let i;
    for (i = 0; i < ENDS.length; i += 1) {
      if (w.length > ENDS[i].length && w.slice(-ENDS[i].length) === ENDS[i]) { w = w.slice(0, -ENDS[i].length); break; }
    }
    if (WHOLE[w]) return w;
    if (/^(しんせつ|きれい|すてき|にぎやか|しずか)な$/.test(w)) return w.slice(0, -1);
    if (/ます(か|よ|ね)$/.test(w) || /(ません|ました|ましょう)(か|よ|ね)?$/.test(w)) w = w.replace(/(か|よ|ね)$/, "");
    else {
      for (i = 0; i < TAILS.length; i += 1) {
        const n = TAILS[i].length;
        if (w.length > n + 1 && w.slice(-n) === TAILS[i]) { w = w.slice(0, -n); break; }
      }
    }
    if (w.length > 3 && !WHOLE[w] && /さん$/.test(w)) w = w.slice(0, -2);
    if (w.length > 7) w = w.replace(/(ませんでした|しました|しましょう|しません|します)$/, ""); // べんきょう, not all of べんきょうしました
    return w;
  }
  const RUBY = /([一-龯々〆ヶ]+)\[([^\]]+)\]/g;
  const wordOf = new Map();
  function keyWord(line) {
    const src = String(line || "");
    if (wordOf.has(src)) return wordOf.get(src);
    let best = "";
    if (/[ぁ-ヿ]/.test(src)) {
      // Kanji: the longest of the line's kanji words, as it is written.
      src.replace(RUBY, function (all, base) {
        if (base.length > best.length && base !== "私" && base !== "何") best = base;
        return all;
      });
      if (!best) {
        let score = 0;
        const words = src.replace(/\[[^\]]*\]/g, "").split(/[\s。、？！?!.,「」・…～]+/).filter(Boolean);
        words.forEach(function (raw, i) {
          const w = bareWord(raw);
          if (!w || DULL[w]) return;
          // Katakana words are names and things; a verb says less than what it is about.
          const s = Math.min(w.length, 5) + (/^[ァ-ヿ]+$/.test(w) ? 2 : 0) - (/(ます|ません|ました|ましょう)$/.test(w) ? 1.5 : 0) - i * 0.01;
          if (s > score) { score = s; best = w; }
        });
        if (!best) best = words.map(bareWord).sort(function (a, b) { return b.length - a.length; })[0] || "";
      }
    } else {
      let score = 0;
      src.replace(/[A-Za-z][A-Za-z'’-]*/g, function (w, i) {
        const low = w.toLowerCase();
        const dull = /^(a|an|the|is|are|am|was|were|be|been|do|does|did|to|of|in|on|at|for|and|or|but|i|i'm|you|he|she|it|it's|we|they|my|your|his|her|its|our|their|me|him|us|them|this|that|these|those|have|has|had|will|would|can|could|not|don't|with|from|as|so|there|here|very|too|just|what|who|how|when|where|why)$/.test(low);
        const s = (dull ? 0.2 : 1) * Math.min(w.length, 9) - i * 0.001;
        if (s > score) { score = s; best = w; }
        return w;
      });
      best = best.toLowerCase();
    }
    if (wordOf.size > 1500) wordOf.clear();
    wordOf.set(src, best);
    return best;
  }

  // --- The brush -------------------------------------------------------------------------------
  // Each kana's strokes: points on the centre line (0-100 both ways), a point given twice is a sharp
  // corner, strokes split by "/". The hiragana are those of the Brush Lantern (language-hell-kana-games.js),
  // which is not loaded yet when the first monster falls.
  const KANA = {
    あ: "14 23 33 24 56 24 81 20/43 8 40 25 39 50 41 70 45 87/68 32 62 48 52 64 38 78 24 82 15 74 19 58 35 45 57 41 74 43 86 56 85 72 74 83 56 89", い: "18 17 19 45 23 68 30 81 36 84 43 80 52 61/70 21 79 36 85 54 88 73",
    う: "29 14 50 17 73 19/17 44 34 39 54 37 69 42 76 55 71 71 57 81 32 89", え: "30 13 50 16 71 18/18 40 40 39 70 35 70 35 43 63 16 90 16 90 36 70 36 70 45 64 53 64 59 73 64 84 75 87 91 85",
    お: "11 30 35 30 61 25/37 7 37 40 37 75 36 84 31 87 20 84 14 73 20 60 35 54 58 50 75 53 83 66 78 79 66 85 52 87/70 23 82 29 93 37", か: "7 36 30 35 52 33 60 35 63 44 62 62 59 78 53 85 44 86 34 85/39 8 33 40 24 68 13 90/75 22 84 37 92 58",
    き: "17 23 45 24 79 18/16 44 50 44 85 39/51 8 56 25 64 45 76 66 76 66 64 64 52 63/27 60 23 71 28 81 40 87 74 86", く: "68 11 44 33 28 46 26 50 28 54 45 67 69 91",
    け: "21 10 16 40 16 65 21 89/39 35 65 35 92 33/71 9 72 40 71 60 64 78 50 91", こ: "22 22 50 23 78 22/24 57 21 70 26 81 42 86 84 82",
    さ: "15 28 45 30 86 24/55 8 63 30 79 60 79 60 66 59 52 57/27 55 23 68 30 81 46 88 76 85", し: "29 9 28 45 28 72 35 84 49 88 66 83 87 66",
    す: "9 26 50 25 93 25/58 8 58 40 61 50 59 62 49 68 39 66 34 56 37 46 48 42 57 46 62 55 60 70 50 82 31 90", せ: "5 41 48 38 93 34/69 10 69 40 67 57 63 61 56 61 50 60/30 13 30 50 31 74 38 84 52 85 82 83",
    そ: "25 17 73 14 73 14 33 47 33 47 10 52 10 52 45 48 88 46 88 46 70 48 70 48 50 53 39 65 42 79 55 87 75 87", た: "10 28 35 29 61 25/40 8 35 38 26 65 16 90/54 44 72 43 90 44/52 63 50 74 57 83 70 86 91 84",
    ち: "11 26 40 27 78 22/38 8 32 38 23 68 23 68 24 67 24 67 33 54 48 49 66 49 78 57 79 71 68 83 50 88 32 86", つ: "9 40 36 29 62 26 79 33 86 50 78 69 60 79 35 82",
    て: "8 26 45 22 88 19 88 19 66 22 66 22 50 31 41 50 43 68 54 80 78 86", と: "27 11 40 41/80 24 48 41 28 56 25 71 33 82 50 86 85 83",
    な: "9 28 33 29 57 24/40 8 31 42 13 72/67 25 80 30 91 39/65 38 65 62 66 78 60 87 50 89 38 85 37 74 46 66 60 66 74 70 88 82", に: "22 11 17 40 16 62 20 90/45 25 66 26 87 25/46 60 46 72 52 80 64 83 90 81",
    ぬ: "17 19 26 45 38 66/55 9 51 35 40 62 28 79 18 83 12 73 15 55 30 38 50 28 70 28 82 37 84 54 78 73 70 83 62 86 53 81 54 70 64 66 78 69 95 83", ね: "34 8 32 45 31 92/7 31 36 28 36 28 22 55 8 76 8 76 28 50 28 50 40 37 55 28 68 27 79 36 82 55 78 75 70 84 60 86 50 80 51 70 62 64 76 67 94 81",
    の: "52 24 46 50 37 70 27 80 17 76 12 60 17 42 32 26 52 20 72 25 85 42 84 62 74 78 51 87", は: "21 11 16 45 16 68 19 92/39 33 65 34 91 30/69 10 70 45 71 68 70 79 62 87 50 87 41 80 43 69 55 65 72 67 92 81",
    ひ: "10 23 28 21 49 17 49 17 31 36 20 56 20 74 31 86 46 89 62 83 73 66 73 45 68 14 68 14 70 16 70 16 76 38 91 59", へ: "10 64 25 46 37 31 42 29 48 33 65 54 91 81",
    ほ: "21 11 16 45 15 68 19 92/42 20 65 20 89 18/41 44 65 43 91 42/68 20 69 45 70 68 69 79 62 86 50 87 41 80 43 69 55 65 72 68 90 82", ま: "18 23 50 24 84 21/18 44 50 46 85 43/53 7 53 40 54 65 54 79 47 87 35 89 24 84 23 73 32 66 48 66 64 69 84 84",
    み: "22 19 42 18 60 15 60 15 45 50 34 72 24 80 14 77 12 65 20 53 36 48 54 48 72 54 93 67/81 35 78 55 70 73 51 90", む: "9 26 33 26 57 23/33 8 33 40 36 54 34 65 27 72 18 69 14 58 18 46 27 43 34 46 34 46 31 68 31 68 31 80 38 87 55 88 72 85 78 77 78 60/70 21 81 29 90 40",
    め: "21 16 30 42 42 62 50 76/63 10 57 35 44 63 30 79 20 81 13 70 16 52 31 36 52 28 70 29 84 41 86 60 75 78 53 88", も: "40 8 36 35 34 62 36 78 45 87 60 88 75 80 83 66 81 54 75 46/11 26 35 30 62 29/9 52 35 55 61 54",
    や: "7 49 35 36 60 28 78 28 88 40 83 53 70 59 53 56/43 9 58 21/19 17 33 48 43 72 50 92", ゆ: "20 16 17 38 17 58 20 77 20 77 18 57 18 57 28 38 44 28 62 25 79 31 87 49 80 67 64 73 48 70 36 57/55 8 58 35 57 62 52 78 38 92",
    よ: "56 33 84 31/50 8 50 40 51 65 50 78 43 87 31 88 19 84 17 73 26 64 42 63 60 66 83 83", ら: "32 13 52 18 71 21/27 26 25 45 22 68 22 68 23 66 23 66 33 53 48 47 64 47 77 56 80 69 72 82 53 88 31 87",
    り: "29 8 26 30 25 50 26 65/59 18 70 25 75 45 72 68 60 82 37 89", る: "23 18 50 17 72 15 72 15 40 43 14 65 14 65 14 65 33 51 52 45 70 50 81 65 76 80 62 87 47 88 35 85 33 74 43 67 54 70 60 82",
    れ: "34 8 32 45 31 92/7 31 36 28 36 28 22 55 8 76 8 76 28 51 28 51 45 34 63 27 74 33 76 48 73 68 74 80 82 84 96 76", ろ: "22 19 50 18 73 15 73 15 40 43 13 67 13 67 13 67 32 52 52 46 70 49 80 62 78 76 66 85 50 88 32 87",
    わ: "34 8 32 45 31 92/7 31 36 28 36 28 22 55 8 76 8 76 28 50 28 50 44 37 62 31 78 35 87 50 85 66 75 78 54 84", を: "11 24 45 24 74 21/42 8 33 32 13 61 13 61 27 50 27 50 36 41 47 43 54 54 56 74/87 39 62 51 42 61 33 73 36 84 50 88 81 86",
    ん: "50 11 30 48 12 90 12 90 22 72 22 72 32 56 45 50 55 54 56 70 59 82 67 87 78 81 91 60",
    ふ: "44 10 54 14 60 22 50 30/48 36 40 48 56 60 60 74 50 84 34 82/24 54 20 66 12 76/76 50 84 60 90 74",
    ア: "16 20 50 20 84 19 84 19 74 36 58 49/51 36 48 62 26 88", イ: "76 12 52 38 16 58/52 40 52 64 52 90", ウ: "50 8 50 22/18 26 17 38 18 50/18 26 50 26 83 25 83 25 76 56 36 90",
    エ: "20 22 50 21 80 20/50 22 50 52 50 80/10 82 50 81 90 80", オ: "12 32 50 31 88 29/62 8 62 50 61 86 61 86 48 78/60 34 40 58 12 76", カ: "14 32 50 30 82 28 82 28 80 62 70 86 70 86 56 78/46 8 42 48 14 88",
    キ: "18 32 50 28 80 23/12 60 50 55 88 50/42 8 50 48 58 92", ク: "40 8 32 28 14 48/38 24 60 23 80 22 80 22 66 62 26 90", ケ: "34 8 28 30 10 50/30 30 60 29 90 28/62 30 58 64 34 90",
    コ: "18 22 50 21 80 20 80 20 80 50 79 82/16 80 50 80 80 79", サ: "8 32 50 31 92 30/30 10 30 36 31 60/70 8 70 52 40 90", シ: "22 14 30 20 37 27/12 36 20 42 28 49/16 84 52 70 86 28",
    ス: "20 18 48 18 76 16 76 16 54 56 12 86/54 52 72 68 88 86", セ: "8 42 50 34 88 26 88 26 80 42 66 54/34 10 34 50 36 78 52 84 86 80", ソ: "18 18 26 28 32 42/82 14 72 56 30 90",
    タ: "40 8 32 28 12 50/38 24 60 23 80 22 80 22 66 62 24 90/32 42 50 52 66 64", チ: "74 10 50 20 22 24/10 46 50 44 90 42/52 22 50 60 26 90", ツ: "14 22 22 34 28 46/42 16 49 28 54 40/84 16 74 60 32 90",
    テ: "24 16 50 15 76 14/8 42 50 41 92 39/54 42 50 68 28 90", ト: "36 8 36 50 36 92/38 38 58 48 78 62", ナ: "10 34 50 32 90 30/54 8 52 56 24 92", ニ: "22 26 50 25 78 24/10 76 50 75 90 74",
    ヌ: "18 18 48 18 78 16 78 16 58 62 16 88/28 40 52 56 78 80", ネ: "48 6 52 12 56 18/16 30 48 29 78 27 78 27 50 56 10 76/50 52 50 72 50 94/62 54 76 62 86 72", ノ: "76 12 64 56 18 88",
    ハ: "34 22 26 52 10 80/62 20 78 46 90 78", ヒ: "80 26 56 38 24 44/22 12 22 48 22 76 34 84 58 84 84 80", フ: "16 20 50 20 82 18 82 18 72 62 26 90", ヘ: "8 60 22 44 34 32 42 32 64 54 92 78",
    ホ: "10 30 50 29 90 28/50 8 50 50 50 88 50 88 40 80/28 48 22 62 10 76/70 48 80 60 90 74", マ: "12 22 50 21 86 19 86 19 68 46 46 62/32 50 46 64 60 82", ミ: "26 12 50 18 74 26/24 40 48 46 72 54/16 68 48 76 80 88",
    ム: "46 10 34 48 18 78 18 78 50 76 84 70/66 50 78 68 90 88", メ: "74 10 60 56 14 90/26 34 50 50 78 74", モ: "20 22 50 21 80 20/10 48 50 47 90 46/46 22 44 60 46 80 58 86 84 84",
    ヤ: "10 40 50 32 86 24 86 24 78 40 64 52/32 10 44 50 54 92", ユ: "22 26 48 25 70 24 70 24 68 52 64 78/8 80 50 79 92 78", ヨ: "20 18 50 17 80 16 80 16 80 50 79 86/22 48 50 47 78 46/18 82 50 81 79 80",
    ラ: "24 16 50 15 76 14/14 42 50 41 84 40 84 40 74 72 34 92", リ: "28 14 28 36 28 58/72 10 72 54 40 92", ル: "32 16 32 56 10 88/58 12 58 50 58 84 58 84 78 72 92 52", レ: "26 12 26 50 26 84 26 84 60 70 88 42",
    ロ: "20 22 20 50 21 82/20 22 50 21 80 20 80 20 79 50 78 82/21 78 50 78 78 77", ワ: "18 20 18 34 19 48/18 20 50 19 84 18 84 18 78 60 34 90", ヲ: "14 20 50 19 84 18 84 18 74 64 28 90/20 44 50 43 78 42",
    ン: "16 20 28 28 38 38/14 84 54 70 88 28", ー: "10 52 50 49 90 50"
  };
  const SMALL = { っ: "つ", ゃ: "や", ゅ: "ゆ", ょ: "よ", ぁ: "あ", ぃ: "い", ぅ: "う", ぇ: "え", ぉ: "お", ッ: "ツ", ャ: "ヤ", ュ: "ユ", ョ: "ヨ", ァ: "ア", ィ: "イ", ゥ: "ウ", ェ: "エ", ォ: "オ" };

  function rnd(seed) {
    let a = seed >>> 0 || 1;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const TURN = Math.PI * 2;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - (1 - t) * (1 - t) * (1 - t); }
  // Even points along a smooth line through p (flat list of x, y): [x, y, normal x, normal y, 0-1].
  function trace(p, n) {
    const q = [];
    for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]);
    const fine = [q[0]];
    for (let i = 0; i < q.length - 1; i += 1) {
      const b = q[i], c = q[i + 1];
      if (b[0] === c[0] && b[1] === c[1]) continue;
      const a = q[Math.max(0, i - 1)], d = q[Math.min(q.length - 1, i + 2)];
      for (let k = 1; k <= 12; k += 1) {
        const t = k / 12, t2 = t * t, t3 = t2 * t;
        fine.push([0, 1].map(function (j) {
          return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * (c[j] - a[j]) / 2 + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * (d[j] - b[j]) / 2;
        }));
      }
    }
    const at = [0];
    for (let i = 1; i < fine.length; i += 1) at.push(at[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
    const all = at[at.length - 1] || 1;
    const out = [];
    let j = 1;
    for (let i = 0; i <= n; i += 1) {
      const want = all * i / n;
      while (j < fine.length - 1 && at[j] < want) j += 1;
      const k = clamp((want - at[j - 1]) / Math.max(1e-6, at[j] - at[j - 1]));
      out.push([fine[j - 1][0] + (fine[j][0] - fine[j - 1][0]) * k, fine[j - 1][1] + (fine[j][1] - fine[j - 1][1]) * k, 0, 0, i / n]);
    }
    out.forEach(function (o, i) {
      const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      o[2] = -(b[1] - a[1]) / d;
      o[3] = (b[0] - a[0]) / d;
    });
    out.len = all;
    return out;
  }

  // One kana in brush strokes, in a box of size s with its top left corner at (x, y).
  function kanaStrokes(ch) {
    const small = SMALL[ch];
    const parts = (small || ch).normalize("NFD");
    const base = KANA[parts.charAt(0)];
    if (!base) return null;
    const list = base.split("/").map(function (s) { return s.split(" ").map(Number); });
    const mark = parts.charCodeAt(1);
    const f = small ? 0.68 : mark ? 0.92 : 1;
    const ox = small ? 14 : 0;
    const oy = small ? 32 : mark ? 8 : 0;
    const out = list.map(function (p) { return { p: p.map(function (v, i) { return v * f + (i % 2 ? oy : ox); }), w: small ? 0.82 : 1 }; });
    if (mark === 0x3099) out.push({ p: [80, 2, 84, 9, 88, 17], w: 0.8, dot: true }, { p: [92, -4, 96, 3, 100, 11], w: 0.8, dot: true });
    if (mark === 0x309a) out.push({ p: [91, -2, 98, 4, 91, 12, 84, 5, 91, -2], w: 0.5 });
    return out;
  }
  function brushKana(g, ch, x, y, s, seed) {
    const strokes = kanaStrokes(ch);
    if (!strokes) return false;
    const r = rnd(seed);
    strokes.forEach(function (st) {
      const line = trace(st.p, 26);
      const short = line.len < 30;
      const full = (short ? 14.5 : 13) * st.w;
      const left = [], right = [];
      line.forEach(function (o) {
        const t = o[4];
        // Pressed down, drawn along (thin across, thick down), lifted.
        const down = Math.abs(o[2]); // how far the line runs down the page
        let w = full * (0.66 + 0.4 * down);
        if (short) w *= 0.45 + 0.75 * Math.min(1, t * 1.6) - 0.35 * Math.max(0, t - 0.75) * 4;
        else {
          w *= 0.86 + 0.34 * Math.exp(-Math.pow((t - 0.07) / 0.07, 2));
          w *= Math.min(1, 0.45 + t * 9);
          if (t > 0.72) w *= 1 - 0.72 * Math.pow((t - 0.72) / 0.28, 1.4);
        }
        w = w / 2 * (0.95 + r() * 0.1);
        // The brush leans: its tip runs along the upper left side.
        left.push([o[0] + o[2] * w * 1.06, o[1] + o[3] * w * 1.06]);
        right.push([o[0] - o[2] * w * 0.94, o[1] - o[3] * w * 0.94]);
      });
      const at = function (p) { return [x + p[0] * s / 100, y + p[1] * s / 100]; };
      g.beginPath();
      left.concat(right.reverse()).forEach(function (p, i) {
        const q = at(p);
        if (i) g.lineTo(q[0], q[1]);
        else g.moveTo(q[0], q[1]);
      });
      g.closePath();
      g.fill();
      const a = at(line[1]);
      g.beginPath();
      g.arc(a[0], a[1], full * s / 100 * (short ? 0.22 : 0.4), 0, Math.PI * 2);
      g.fill();
      // Where the brush runs dry.
      if (line.len > 62) {
        g.save();
        g.globalCompositeOperation = "destination-out";
        g.lineCap = "round";
        for (let i = 0; i < 3; i += 1) {
          const off = (r() - 0.5) * full * 0.6;
          const from = 14 + Math.floor(r() * 5);
          g.lineWidth = s / 100 * (0.7 + r() * 0.9);
          g.strokeStyle = "rgba(0,0,0," + (0.45 + r() * 0.4).toFixed(2) + ")";
          g.beginPath();
          for (let k = from; k < Math.min(26, from + 7 + r() * 5); k += 1) {
            const q = at([line[k][0] + line[k][2] * off, line[k][1] + line[k][3] * off]);
            if (k === from) g.moveTo(q[0], q[1]);
            else g.lineTo(q[0], q[1]);
          }
          g.stroke();
        }
        g.restore();
      }
    });
    return true;
  }

  // A big stroke: many bristles, each with its own ink. Wet and full where the brush lands, streaks
  // where it runs dry, a few drops thrown ahead.
  const SHAPES = [
    { p: [-74, 9, -44, -1, 0, 1, 40, -4, 76, -14], w: 17, lean: -0.06, x: -9, y: 0 },
    { p: [-66, 27, -28, 13, 14, -5, 68, -34], w: 16, lean: -0.36, x: -8, y: 4 },
    { p: [-70, -25, -34, -16, 8, 2, 72, 24], w: 16, lean: 0.28, x: -8, y: -5 },
    { p: [-74, -1, -46, -13, -8, 1, 30, 9, 76, -11], w: 16.5, lean: 0.1, x: -8, y: -2 },
    { p: [-68, 13, -44, -5, 0, -12, 42, -6, 70, 14], w: 16.5, lean: 0, x: -7, y: -9 },
    { p: [3, -54, 0, -28, 2, 0, -3, 28, 4, 58], w: 17, lean: 0, x: 1, y: -14, tall: true }
  ];
  // dry: how much of the ink is gone (0, or more for what stays when a stroke soaks away).
  function paintStroke(g, shape, seed, pal, dry) {
    const r = rnd(seed);
    const line = shape.line;
    const n = line.length - 1;
    const hairs = 86;
    const wave = [r() * 9, r() * 9, r() * 9, r() * 9];
    g.lineCap = "round";
    g.lineJoin = "round";
    if (!dry) {
      // The wet part: one full body with an uneven rim, rounded where the brush came down.
      const upto = Math.round(n * 0.3);
      const rim = function (side, i) {
        const o = line[i];
        const w = shape.w * width(o[4]) * (0.955 + 0.03 * Math.sin(i * 0.6 + wave[side > 0 ? 0 : 1]) + 0.02 * Math.sin(i * 1.9 + wave[2]));
        return [o[0] + o[2] * w * side, o[1] + o[3] * w * side];
      };
      const o0 = line[0];
      const w0 = shape.w * width(0);
      g.fillStyle = pal[0];
      g.beginPath();
      for (let i = 0; i <= upto; i += 1) { const q = rim(1, i); g.lineTo(q[0], q[1]); }
      // It ends in tongues between the hairs, some short, some long.
      const tongues = 15;
      for (let k = 0; k < tongues; k += 1) {
        const u = 1 - 2 * (k + 0.5) / tongues;
        const mid = 1 - u * u;
        const out = Math.round(n * (0.36 + (k % 2 ? 0.03 : 0.12 + r() * 0.26) * (0.4 + 0.6 * mid)));
        // Along the way of the brush, thinner and thinner, and back on the other side.
        const lick = function (i, side) {
          const o = line[Math.min(n, i)];
          const w = shape.w * width(o[4]) * (u * 0.95 + side * 0.9 / tongues * (out - i) / (out - upto - 1));
          g.lineTo(o[0] + o[2] * w, o[1] + o[3] * w);
        };
        for (let i = upto + 1; i < out; i += 3) lick(i, 1);
        lick(out, 0);
        for (let i = out - (out - upto - 2) % 3 - 1; i > upto; i -= 3) lick(i, -1);
      }
      for (let i = upto; i >= 0; i -= 1) { const q = rim(-1, i); g.lineTo(q[0], q[1]); }
      for (let k = 1; k < 12; k += 1) {
        const a = Math.PI * k / 12;
        const b = -Math.sin(a) * w0 * (0.5 + 0.05 * Math.sin(k * 2.3 + wave[3])), c = -Math.cos(a) * w0;
        g.lineTo(o0[0] + o0[2] * c + o0[3] * b, o0[1] + o0[3] * c - o0[2] * b);
      }
      g.closePath();
      g.fill();
    }
    for (let j = 0; j < hairs; j += 1) {
      const u = j / (hairs - 1) * 2 - 1;
      const own = r();
      const ink = 0.92 + own * 0.5 - dry;
      const from = Math.round(n * (0.02 + own * 0.05));
      const to = Math.round(n * (1 - 0.2 * r() * r() - 0.04 * u * u));
      const wide = shape.w * 2 / hairs * (1 + own * 0.9);
      const tone = pal[own < 0.12 ? 2 : own < 0.4 ? 1 : 0];
      // Hairs that stick together leave the same gaps.
      const tuft = Math.sin(j * 0.42 + wave[0]) * 0.2 + Math.sin(j * 1.13 + wave[1]) * 0.17;
      let run = [];
      const flush = function (thin) {
        if (run.length > 1) {
          g.strokeStyle = tone;
          g.globalAlpha = run[0][2] < 0.42 && tone !== pal[0] ? 0.34 : 0.96;
          g.lineWidth = wide * (thin ? 0.7 : 1);
          g.beginPath();
          run.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
          g.stroke();
        }
        run = [];
      };
      for (let i = from; i <= to; i += 1) {
        const o = line[i];
        const t = o[4];
        const wet = ink - t * 0.7 - Math.max(0, t - 0.52) * 1.3 + tuft * (0.4 + t) + Math.sin(t * 27 + j * 2.4 + wave[2]) * 0.09;
        if (wet < 0.1) { flush(true); continue; }
        // The hairs part as the brush lifts.
        const w = shape.w * width(t) * (1 + 0.1 * Math.max(0, t - 0.6));
        run.push([o[0] + o[2] * w * u, o[1] + o[3] * w * u, t]);
      }
      flush(false);
    }
    g.globalAlpha = 1;
    if (dry) return;
    // Drops: a few behind where it landed, more ahead of where it left.
    const drop = function (x, y, s, ang) {
      g.fillStyle = pal[0];
      g.beginPath();
      g.ellipse(x, y, s * (1.2 + r()), s, ang, 0, Math.PI * 2);
      g.fill();
    };
    const a = line[0], b = line[n];
    const go = Math.atan2(b[1] - line[n - 6][1], b[0] - line[n - 6][0]);
    for (let i = 0; i < 5; i += 1) drop(a[0] + (r() - 0.55) * 15, a[1] + (r() - 0.5) * 34, 0.5 + r() * r() * 1.7, r() * 3);
    for (let i = 0; i < 8; i += 1) {
      const far = 2 + r() * 13;
      const side = (r() - 0.5) * 20;
      drop(b[0] + Math.cos(go) * far - Math.sin(go) * side, b[1] + Math.sin(go) * far + Math.cos(go) * side, 0.4 + r() * 0.9, go);
    }
  }
  // How wide the brush is pressed along the way.
  function width(t) {
    return Math.min(1, 0.72 + t * 5) * (1 + 0.16 * Math.exp(-Math.pow((t - 0.1) / 0.09, 2))) * (1 - 0.3 * Math.pow(t, 3));
  }

  // --- The circle: a streak you can see (no page needed) ----------------------------------------
  // A line without a slip paints one part of it, a line read without romaji two. A slip takes one
  // part away, at most one a line. Closed, it is spent on the next finished line.
  const RING = { full: 6, line: 1, read: 2, slip: 1, near: 3, target: 1.5, others: 0.7 };
  function newRing() { return { n: 0, slip: false }; }
  // True when it cost something (a second slip in the same line does not).
  function ringSlip(r) {
    if (r.slip) return false;
    r.slip = true;
    r.n = Math.max(0, r.n - RING.slip);
    return true;
  }
  // A line is finished. read: no romaji was on the screen. -> { great, gain, closed }
  function ringLine(r, read) {
    const clean = !r.slip;
    r.slip = false;
    if (r.n >= RING.full) {
      r.n = 0;
      return { great: true, gain: 0, closed: false };
    }
    const was = r.n;
    if (clean) r.n = Math.min(RING.full, r.n + (read ? RING.read : RING.line));
    return { great: false, gain: r.n - was, closed: r.n >= RING.full };
  }
  // The great stroke wears the others down; a boss never falls to a stroke meant for another.
  function ringHurt(hp, dmg, boss) {
    const left = hp - Math.max(1, Math.round(dmg * RING.others));
    return boss ? Math.max(1, left) : left;
  }

  // The few words this file ever says, each once (English, Japanese, Korean).
  const TEXT = {
    en: { closed: "The circle is closed. Your next line strikes everyone near!", read: "Read without romaji: twice the ink!" },
    jp: { closed: "円がとじた！次の一行は、まわりのみんなにとどく。", read: "ローマ字なしで読めた！墨が2倍。" },
    kr: { closed: "원이 완성됐어요! 다음 한 줄은 주위 모두를 칩니다.", read: "로마자 없이 읽었어요! 먹이 두 배." }
  };
  function say(key, lang) { return (TEXT[lang] || TEXT.en)[key]; }

  // --- Paper figures ---------------------------------------------------------------------------
  // What a beaten monster folds into: flat facets around (0, 0), about 30 across. Tones: 0 dark,
  // 1 its own colour, 2 light, 3 the paper's white side, 4 ink, 5 gold. "m" facets are drawn on both sides.
  const EYES = [4, "m", 3, -3, 6, -4.4, 6.6, -1.4, 3.6, -0.6];
  const FIGS = {
    imp: [[3, "m", 3, -8, 12.5, -18, 9.5, -5], [1, -12, -6, 0, -9.5, 12, -6, 8.5, 5, 0, 13, -8.5, 5], [2, 0, -9.5, -12, -6, -8.5, 5, 0, 1], [0, 0, 1, 8.5, 5, 0, 13], EYES, [3, -4.5, 5, 4.5, 5, 0, 8.4]],
    goblin: [[0, "m", 8, -5, 23, -9, 8, 3], [2, "m", 8, -5, 23, -9, 9, -1], [1, -10, -8, 10, -8, 11, 2, 0, 13, -11, 2], [2, -10, -8, 10, -8, 0, 0], [0, 11, 2, 0, 13, 0, 3], EYES, [2, -2.6, 1, 2.6, 1, 0, 7]],
    ghost: [[2, "m", 8, -3, 19, 1, 9, 5], [1, -10, -10, 0, -16, 10, -10, 11, 12, 5.5, 8, 0, 13, -5.5, 8, -11, 12], [2, 0, -16, -10, -10, -11, 12, -5.5, 8, 0, -4], [0, 0, -4, 11, 12, 5.5, 8, 0, 13], EYES, [4, -2.4, 3, 2.4, 3, 0, 7.4]],
    skull: [[3, -11, -11, 0, -14, 11, -11, 13, -1, 7.5, 5, 7, 12, -7, 12, -7.5, 5, -13, -1], [2, 0, -14, 11, -11, 13, -1, 7.5, 5, 7, 12, 0, 12], [4, "m", 2.4, -4, 8.6, -5, 8, 0.6, 3.6, 1.4], [4, 0, 1.6, 1.9, 5, -1.9, 5], [0, "m", 1.2, 8, 2.1, 8, 2.1, 12, 1.2, 12]],
    kabuto: [[5, "m", 2, -5, 15, -21, 9.5, -3], [1, -17, 6, 0, -12, 17, 6], [2, 0, -12, -17, 6, 0, 6], [0, -17, 6, 17, 6, 11, 13, -11, 13], [5, 0, -9, 4.4, -3, 0, 3, -4.4, -3], [4, "m", 2.6, 7.4, 7.6, 7.4, 6.6, 9.6, 3.2, 9.6]],
    dog: [[1, -11, -9, 11, -9, 13.5, 1, 0, 13, -13.5, 1], [2, -11, -9, 11, -9, 0, 1], [0, "m", 10, -10, 19, 5, 5.5, -4], [3, -5.5, 3.6, 5.5, 3.6, 0, 13], [4, -2.6, 3.4, 2.6, 3.4, 0, 6.8], [4, "m", 3.2, -2.6, 6, -3.4, 6.2, -0.4, 3.8, 0]],
    // Bub: horns, a red tie. Mimo: four wings, two feathers.
    bub: [[7, "m", 5, -9, 13, -22, 10.5, -5], [0, "m", 9, -5, 17, 1, 9, 5], [1, -11, -9, 11, -9, 12, 3, 0, 14, -12, 3], [2, -11, -9, 11, -9, 0, 0], [0, 12, 3, 0, 14, 0, 4], [4, "m", 1.6, -3.4, 7.6, -6.6, 7.2, -4.8, 2.4, -1.8], [6, "m", 2.6, -2.6, 6.6, -4, 6, -0.8, 3.4, -0.2], [6, -1.7, 4, 1.7, 4, 2.6, 13, 0, 17, -2.6, 13]],
    moth: [[1, "m", 2, -3, 26, -21, 28, -2, 8, 5], [2, "m", 2, -3, 26, -21, 17, -4], [5, "m", 17, -11, 23, -12, 20, -6], [0, "m", 3, 3, 21, 5, 15, 17, 4, 10], [8, "m", 6, 5, 18, 7, 13, 13], [4, "m", 1, -11, 7, -21, 8.4, -19.6, 2.6, -10], [3, 0, -13, 6, -8, 4.4, 1, 0, 15, -4.4, 1, -6, -8], [0, 0, 1, 4.4, 1, 0, 15, -4.4, 1], [4, "m", 1.2, -7, 4.4, -7.6, 3.8, -4, 1.6, -4]],
    bat: [[0, "m", 3, -7, 9, -19, 11, -4], [1, -11, -6, 0, -9, 11, -6, 9, 6, 0, 13, -9, 6], [2, 0, -9, -11, -6, -9, 6, 0, 2], EYES, [3, "m", 1.4, 5, 4.6, 5, 3, 9.4]]
  };
  const FIG_OF = { imp: "imp", goblin: "goblin", zombie: "ghost", ghoul: "ghost", skeleton: "skull", archer: "skull", axe: "skull", knight: "kabuto", beast: "dog", fiend: "bat", bub: "bub", moth: "moth" };
  const OWN_WINGS = { moth: true };

  // --- In the game -----------------------------------------------------------------------------
  const PAPER = ["#fff3d9", "#eedcb6", "#ffffff"];
  const RED = ["#c8372d", "#a62a22", "#e0644c"];
  const GOLD = ["#ffe3a0", "#edbb55", "#fff6dc"];
  const WORD_INK = "#1c120d";
  const FOLD_LIFE = 1.95;
  // host: { ctx, canvas, screenOf(x, y), cam(), zoom(), still(), blade(), glow(rgb, x, y, r, a), tint(hex, k) }
  function create(host) {
    const ctx = host.ctx;
    let Z = 0; // sharpness of the painted pieces, in pixels a unit
    let made = {};
    let strokes = [], wisps = [], stamps = [], blots = [];
    let spring = new Map(); // what a monster dropped -> its hop
    let last = -1, lastWay = -1, stop = 0, seed = 7;
    let push = { t: 0, x: 0, y: 0 };
    let charge = 0, full = 0;
    const ring = newRing();
    let ringSeen = 0, ringTurn = 0, ringWarm = 0; // the part of the circle on the floor, on its way to ring.n
    let circles = [], seal = 9; // great strokes; seconds since the last "read" seal
    let act = null; // a boss: { kind: "enter" | "win", age, life, ... }
    // Each stroke's picture is no larger than the stroke: every empty pixel is paid for in every frame.
    const lines = SHAPES.map(function (s) {
      const line = trace(s.p, 84);
      const xs = line.map(function (o) { return o[0]; }), ys = line.map(function (o) { return o[1]; });
      const left = Math.min.apply(null, xs) - (s.tall ? 21 : 12), top = Math.min.apply(null, ys) - (s.tall ? 12 : 21);
      return Object.assign({}, s, {
        line: line, ax: -left, ay: -top,
        wide: Math.max.apply(null, xs) + (s.tall ? 21 : 17) - left, high: Math.max.apply(null, ys) + (s.tall ? 17 : 21) - top
      });
    });

    function sheet(w, h, ax, ay, paint) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil(w * Z));
      c.height = Math.max(1, Math.ceil(h * Z));
      const g = c.getContext("2d");
      g.scale(Z, Z);
      g.translate(ax, ay);
      paint(g, c);
      return { c: c, w: c.width / Z, h: c.height / Z, ax: ax, ay: ay };
    }
    // The same shape in one dark colour, laid under it a little lower: light strokes keep an edge on
    // light stone.
    function edge(g, c, dx, dy, colour) {
      const d = document.createElement("canvas");
      d.width = c.width;
      d.height = c.height;
      const h = d.getContext("2d");
      h.drawImage(c, 0, 0);
      h.globalCompositeOperation = "source-in";
      h.fillStyle = colour;
      h.fillRect(0, 0, d.width, d.height);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "destination-over";
      g.drawImage(d, dx * Z, dy * Z);
      g.restore();
    }
    function strokeArt(i, strong, dry) {
      const key = "s" + i + (strong ? "g" : "") + (dry ? "d" : "");
      if (!made[key]) {
        const s = lines[i];
        made[key] = sheet(s.wide, s.high, s.ax, s.ay, function (g, c) {
          paintStroke(g, s, 11 + i * 17, strong ? GOLD : PAPER, dry ? 0.52 : 0);
          edge(g, c, 0.6, 1.4, "rgba(24,12,4,0.5)");
        });
      }
      return made[key];
    }
    function wordArt(word, tall) {
      const key = "w" + (tall ? "|" : "") + word;
      if (made[key]) return made[key];
      const kana = /[ぁ-ヿ一-龯]/.test(word);
      const n = word.length;
      const size = kana ? Math.min(tall ? 27 : 29, (tall ? 112 : 116) / n) : Math.min(27, 190 / n);
      const step = size * (kana && n > 1 ? 0.96 : 1);
      const w = tall ? size + 6 : kana ? step * n + 8 : Math.min(136, n * size * 0.66 + 12);
      const h = tall ? step * n + 8 : size + 12;
      made[key] = sheet(w, h, w / 2, h / 2, function (g, c) {
        writeWord(g);
        // A light rim: the word reads where the stroke under it runs dry, too.
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { edge(g, c, d[0], d[1], "rgba(255,243,217,0.55)"); });
      });
      keepWord(key);
      function writeWord(g) {
        g.fillStyle = WORD_INK;
        g.strokeStyle = WORD_INK;
        g.textAlign = "center";
        g.textBaseline = "middle";
        if (!kana) {
          g.font = "italic 700 " + size.toFixed(1) + "px Cinzel, Georgia, serif";
          g.fillText(word, 0, 1, 124);
          return;
        }
        for (let i = 0; i < n; i += 1) {
          const ch = word.charAt(i);
          const at = (i - (n - 1) / 2) * step;
          const cx = tall ? 0 : at, cy = tall ? at : 0;
          g.save();
          g.translate(cx, cy);
          if (tall && ch === "ー") g.rotate(Math.PI / 2);
          if (!brushKana(g, ch, -size / 2, -size / 2, size, 5 + i * 13 + ch.charCodeAt(0))) {
            g.font = "700 " + (size * 0.98).toFixed(1) + "px \"Hiragino Mincho ProN\", \"Yu Mincho\", \"Noto Serif CJK JP\", \"Noto Serif JP\", \"Noto Sans JP\", serif";
            g.lineWidth = size * 0.035;
            g.lineJoin = "round";
            g.fillText(ch, 0, size * 0.04);
            g.strokeText(ch, 0, size * 0.04);
          }
          g.restore();
        }
      }
      return made[key];
    }
    // A circle in one stroke, seen from above; the floor's slant is put on when it is drawn.
    function circleArt(big, gold) {
      const key = "o" + (big ? "b" : "") + (gold ? "g" : "");
      if (!made[key]) {
        const R = big ? 100 : 32, w = big ? 11 : 3.7, n = 84;
        const line = [];
        for (let i = 0; i <= n; i += 1) {
          const a = i / n * TURN, r = R * (1 + 0.02 * Math.sin(a * 2 + 1) - 0.03 * i / n);
          line.push([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a), i / n]);
        }
        const out = R + w + (big ? 16 : 5);
        const sharp = Z;
        if (big) Z *= 0.7;
        made[key] = sheet(out * 2, out * 2, out, out, function (g, c) {
          paintStroke(g, { line: line, w: w }, big ? 31 : 47, gold ? GOLD : PAPER, 0);
          if (!big) edge(g, c, 0, 1.4, "rgba(20,10,4,0.6)");
        });
        Z = sharp;
      }
      return made[key];
    }
    // The first part k (0-1) of a circle's stroke, with the brush's teeth at its end. In the circle's own space.
    function pie(k, R, on) {
      const g = on || ctx;
      if (k >= 1) return;
      const a = TURN * k;
      g.beginPath();
      g.moveTo(0, 0);
      const n = Math.max(2, Math.ceil(k * 18));
      for (let i = 0; i <= n; i += 1) {
        const b = -0.16 + (a + 0.16) * i / n;
        g.lineTo(Math.cos(b) * R, Math.sin(b) * R);
      }
      [0.93, 0.85, 0.78, 0.7].forEach(function (d, i) { g.lineTo(Math.cos(a + (i % 2 ? -0.05 : 0.07)) * R * d, Math.sin(a + (i % 2 ? -0.05 : 0.07)) * R * d); });
      g.closePath();
      g.clip();
    }
    // Kana (or a short English word) in light ink, one under the other.
    function nameArt(text, colour, size) {
      const key = "n" + colour + size + text;
      if (!made[key]) {
        const kana = canPaint(text);
        const n = kana ? text.length : 1;
        const w = kana ? size + 8 : text.length * size * 0.7 + 12;
        made[key] = sheet(w, size * n + 8, w / 2, (size * n + 8) / 2, function (g) {
          g.fillStyle = colour;
          if (!kana) {
            g.font = "italic 700 " + size + "px Cinzel, Georgia, serif";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText(text, 0, 1);
            return;
          }
          for (let i = 0; i < n; i += 1) brushKana(g, text.charAt(i), -size / 2, (i - n / 2) * size, size, 23 + i * 7);
        });
      }
      return made[key];
    }
    function canPaint(text) { return Array.from(text).every(function (ch) { return !!kanaStrokes(ch); }); }
    // A red seal, as at the end of a piece of calligraphy.
    function sealArt(text) {
      const key = "e" + text;
      if (!made[key]) {
        const n = text.length, size = 11, h = n * size + 5, w = size + 6;
        made[key] = sheet(w + 2, h + 2, w / 2 + 1, h / 2 + 1, function (g) {
          const r = rnd(9);
          g.fillStyle = RED[0];
          g.beginPath();
          g.roundRect(-w / 2, -h / 2, w, h, 3.4);
          g.fill();
          g.fillStyle = "#fff3e0";
          for (let i = 0; i < n; i += 1) brushKana(g, text.charAt(i), -size / 2, (i - n / 2) * size, size, 3 + i);
          // Not every spot of it took the colour.
          g.globalCompositeOperation = "destination-out";
          for (let i = 0; i < 9; i += 1) {
            g.beginPath();
            g.arc((r() - 0.5) * w, (r() - 0.5) * h, 0.25 + r() * 0.45, 0, TURN);
            g.fill();
          }
        });
      }
      return made[key];
    }
    function drawSeal(text, x, y, age, life, k) {
      const a = sealArt(text);
      const still = host.still();
      const p = (k || 1) * (still ? 1 : 1 + 0.7 * (1 - ease(clamp(age / 0.12))));
      ctx.save();
      ctx.globalAlpha = Math.min(clamp(age / 0.06), clamp((life - age) / 0.25));
      ctx.translate(x, y);
      ctx.rotate(-0.07);
      ctx.drawImage(a.c, -a.ax * p, -a.ay * p, a.w * p, a.h * p);
      ctx.restore();
    }
    function blotArt() {
      if (!made.blot) {
        made.blot = sheet(40, 32, 20, 16, function (g) {
          const r = rnd(5);
          [[0, 0, 1, 0.36], [0, 0, 0.78, 0.55]].forEach(function (b) {
            g.fillStyle = "rgba(134,112,214," + b[3] + ")";
            g.beginPath();
            for (let i = 0; i <= 26; i += 1) {
              const a = i / 26 * Math.PI * 2;
              const d = b[2] * (1 + 0.13 * Math.sin(a * 5 + 1) + 0.1 * Math.sin(a * 3));
              g.lineTo(Math.cos(a) * 13 * d, Math.sin(a) * 10 * d);
            }
            g.fill();
            for (let i = 0; i < 4; i += 1) {
              const a = r() * 6.3;
              g.beginPath();
              g.arc(Math.cos(a) * 16, Math.sin(a) * 12.5, 0.6 + r() * 1.1, 0, Math.PI * 2);
              g.fill();
            }
          });
        });
      }
      return made.blot;
    }
    // Pieces are painted at the size they are shown; a new zoom paints them again, one a frame.
    let warmAt = 0;
    function fitZoom() {
      const z = Math.max(1, Math.min(3, host.zoom()));
      if (!Z || z > Z * 1.25 || z < Z * 0.6) {
        Z = z;
        made = {};
        words = [];
        warmAt = ringWarm = 0;
      }
    }
    function warm() {
      fitZoom();
      if (warmAt < SHAPES.length * 4) {
        strokeArt(warmAt % SHAPES.length, warmAt >= SHAPES.length * 2, Math.floor(warmAt / SHAPES.length) % 2 === 1);
        warmAt += 1;
      } else if (ringWarm < 4) {
        circleArt(ringWarm > 1, ringWarm % 2 === 0);
        ringWarm += 1;
      }
    }
    // The word of a line that is being typed, painted before it is needed.
    function ready(word) {
      if (word && Z) wordArt(word, false);
    }
    // Words are the only pictures that keep coming: the last WORDS stay, however long a fight is.
    const WORDS = 24;
    let words = [];
    function keepWord(key) {
      words.push(key);
      while (words.length > WORDS) delete made[words.shift()];
    }
    // What is kept: { pieces, words, megabytes }.
    function stock() {
      const all = Object.keys(made).filter(function (k) { return made[k].c; });
      const px = all.reduce(function (n, k) { return n + made[k].c.width * made[k].c.height; }, 0);
      return { pieces: all.length, words: words.length, megabytes: Math.round(px * 4 / 1048576 * 10) / 10 };
    }

    // --- What happened ---
    // Kana (or an English word) number i of mon's line is typed. frac: how much of the line is.
    function pressed(mon, text, i, frac) {
      full = frac;
      if (/^[\s。、？！?!.,]*$/.test(text)) return;
      stamps.push({ mon: mon, raw: mon.raw, text: text, i: i, age: 0, sent: false });
      if (stamps.length > 8) stamps.shift();
    }
    function slipped(mon) {
      if (!mon) return;
      // Slip after slip is one blot that stays, not a flicker.
      const b = blots.find(function (o) { return o.mon === mon; });
      if (b) b.age = Math.min(b.age, 0.14);
      else blots.push({ mon: mon, age: 0 });
    }
    // o: { word, dir (1 = from the left), kind: "hit" | "strong" | "kill", gold: a critical hit }
    function strike(x, y, o) {
      fitZoom();
      const kill = o.kind === "kill";
      const strong = kill || o.kind === "strong";
      const word = o.word || "";
      const tallOk = /^[ぁ-ヿ一-龯]{1,3}$/.test(word);
      const asked = o.shape != null ? o.shape : api.next; // a test wants to see this one
      let i = asked != null ? asked : last;
      if (asked != null) last = -1;
      while (i === last || (SHAPES[i].tall && !tallOk)) i = Math.floor(Math.random() * SHAPES.length);
      last = i;
      // The one before is gone while this one grows, its word first: only one can be read at a time.
      strokes.forEach(function (s) { if (s.gone == null) s.gone = 0; });
      wisps = [];
      seed += 1;
      const r = rnd(seed * 97);
      const drops = [];
      for (let k = 0; k < (strong ? 9 : 5); k += 1) drops.push([r(), (r() - 0.5) * 1.1, 60 + r() * 120, 0.7 + r() * 1.3]);
      let k = kill ? 0.82 : strong ? 0.8 : 0.7;
      if (word && !SHAPES[i].tall) {
        // On a narrow screen the word gets as small as the room beside the hero (who is always in the
        // middle of it) asks for.
        const half = host.canvas.width / 2 / host.zoom();
        const side = Math.abs(host.screenOf(x, y).x - host.canvas.width / 2) > 8;
        k = Math.max(0.5, Math.min(k, (side ? half - 19 : half * 2 - 8) / wordArt(word, false).w));
      }
      strokes.push({
        x: x, y: y, i: i, dir: o.dir < 0 ? -1 : 1, word: word, gold: !!o.gold, k: k,
        // A plain hit clears the view soon: the monster under it is still there to be read.
        age: 0, grow: 0.08, hold: kill ? 0.34 : strong ? 0.28 : 0.2, life: kill ? 0.58 : strong ? 0.5 : 0.34, drops: drops
      });
      charge = full = 0;
      if (strong && !host.still()) {
        stop = 0.055;
        const lean = lines[i].tall ? Math.PI / 2 : lines[i].lean;
        push = { t: 0.16, x: Math.cos(lean) * (o.dir < 0 ? -1 : 1) * 3, y: Math.sin(lean) * 3 };
      }
    }
    // A line is finished: the circle grows, or is spent (then the stroke is the great one).
    function finished(read) {
      const r = ringLine(ring, read);
      if (read && r.gain > 0) seal = 0;
      return r;
    }
    function lapse() { ringSlip(ring); }
    // The great stroke: round the hero at (x, y), from the monster at (tx, ty) on.
    function great(x, y, tx, ty) {
      const a = host.screenOf(x, y), b = host.screenOf(tx, ty);
      circles.push({ x: x, y: y, from: Math.atan2((b.y - a.y) * 2, b.x - a.x), age: 0 });
      if (circles.length > 2) circles.shift();
    }

    // --- Bosses ---
    // o: { mon, x, y, name, scale, paint(pose), moth, say(): the boss's line, once it stands,
    // saying(): true while that is heard; the scene stays for it, LISTEN seconds at most }
    const SAY_AT = 0.95, LISTEN = 3.5;
    function arrive(o) {
      fitZoom();
      act = Object.assign({ kind: "enter", age: 0, life: host.still() ? 1.9 : 2.25 }, o);
      act.out = act.life - 0.3;
    }
    // o: { x, y, dir, word, name, eyes, scale, paint(), hero(), done() }
    // saying(): as above; the card waits for the last line.
    function win(o) { act = Object.assign({ kind: "win", age: 0, life: 3.9, out: 3.89, bits: null }, o); }
    // A key: the entrance leaves at once (the key does its work all the same); the last picture gives way
    // to the card once it has been seen for a moment.
    function skip() {
      if (!act) return;
      if (act.kind === "enter") {
        act.age = Math.max(act.age, act.out);
        act.say = act.saying = null;
      }
      else if (act.age > 0.9) {
        act.age = act.life;
        act.saying = null;
      }
    }
    function loot(it, far) { spring.set(it, { age: 0, side: Math.random() < 0.5 ? -1 : 1, wait: far }); }

    function step(dt) {
      warm();
      if (act) {
        act.age += dt;
        if (act.say && act.age >= SAY_AT) {
          act.say();
          act.say = null;
        }
        if (act.saying && act.age > act.out) {
          act.kept = (act.kept || 0) + dt;
          if (act.kept < LISTEN && act.saying()) act.age = act.out;
          else act.saying = null;
        }
        if (act.age >= act.life) {
          const a = act;
          act = null;
          if (a.done) a.done();
        }
      }
      if (stop > 0) {
        stop -= dt;
        // Held for a moment where the stroke is at its fullest (the newest: one that leaves holds nothing).
        const now = strokes[strokes.length - 1];
        if (now && now.age >= now.grow) return;
      }
      const older = function (o) { o.age += dt; if (o.gone != null) o.gone += dt; };
      strokes.forEach(older);
      stamps.forEach(older);
      wisps.forEach(older);
      blots.forEach(older);
      circles.forEach(older);
      seal += dt;
      const want = ring.n / RING.full;
      ringSeen += (want - ringSeen) * Math.min(1, dt * 9);
      if (Math.abs(want - ringSeen) < 0.004) ringSeen = want;
      ringTurn = want >= 1 ? ringTurn + dt : 0; // seconds it has been closed
      circles = circles.filter(function (c) { return c.age < 0.8; });
      strokes = strokes.filter(function (s) { return s.age < s.life && !(s.gone >= GONE); });
      stamps = stamps.filter(function (s) { return s.age < 0.26; });
      wisps = wisps.filter(function (w) { return w.age < w.life; });
      blots = blots.filter(function (b) { return b.age < 0.55; });
      spring.forEach(function (s, it) { s.age += dt; if (s.age > s.wait + 0.75) spring.delete(it); });
      if (push.t > 0) push.t -= dt;
      charge += (full - charge) * Math.min(1, dt * 14);
    }
    // True while a strong hit is held: the monsters wait, the player never does.
    function held() { return stop > 0 || !!act; }
    function nudge(cam) {
      if (act && act.kind === "enter" && !host.still()) {
        // The view leans over to the boss and back.
        const p = (narrow() ? 0.97 : 0.7) * ease(clamp(act.age / 0.4)) * (1 - ease(clamp((act.age - act.out) / 0.3)));
        const b = host.screenOf(act.x, act.y);
        cam.x += (b.x - host.canvas.width / 2) * p;
        cam.y += (b.y - host.canvas.height / 2) * p;
      }
      if (push.t <= 0) return;
      const k = push.t / 0.16;
      const s = k * k * Math.cos((1 - k) * 7);
      cam.x -= push.x * s;
      cam.y -= push.y * s;
    }
    // all: the circle too (back in town, or another hero).
    function clear(all) {
      strokes = []; wisps = []; stamps = []; blots = []; circles = [];
      act = null;
      if (all) {
        ring.n = ringSeen = 0;
        ring.slip = false;
      }
      spring.clear();
      charge = full = stop = 0;
    }

    // --- Drawing ---
    // As far as the brush has come, as a clip: the hairs do not arrive all at once.
    const TEETH = [0, 5, -3, 7, 1, 9, 3, 6, -2, 4, 0];
    function sweep(line, b, half) {
      const n = line.length - 1;
      const to = Math.max(1, Math.round(b * n));
      const gap = Math.max(1, Math.round(to / 12));
      ctx.beginPath();
      ctx.moveTo(line[0][0] + line[0][2] * half - 24 * line[0][3], line[0][1] + line[0][3] * half + 24 * line[0][2]);
      for (let i = 0; i < to; i += gap) ctx.lineTo(line[i][0] + line[i][2] * half, line[i][1] + line[i][3] * half);
      const o = line[to];
      for (let i = 0; i < TEETH.length; i += 1) {
        const u = 1 - 2 * i / (TEETH.length - 1);
        ctx.lineTo(o[0] + o[2] * 22 * u + o[3] * TEETH[i], o[1] + o[3] * 22 * u - o[2] * TEETH[i]);
      }
      for (let i = to - 1; i >= 0; i -= gap) ctx.lineTo(line[i][0] - line[i][2] * half, line[i][1] - line[i][3] * half);
      ctx.lineTo(line[0][0] - line[0][2] * half - 24 * line[0][3], line[0][1] - line[0][3] * half + 24 * line[0][2]);
      ctx.closePath();
      ctx.clip();
    }
    const GONE = 0.08; // seconds a stroke needs to leave when the next one comes
    function drawStroke(s) {
      const rush = s.gone == null ? 1 : clamp(1 - s.gone / GONE);
      const still = host.still();
      const at = host.screenOf(s.x, s.y);
      const shape = lines[s.i];
      const art = strokeArt(s.i, s.gold);
      const grown = still ? 1 : ease(clamp(s.age / s.grow));
      const off = clamp((s.age - s.hold) / (s.life - s.hold));
      ctx.save();
      // It starts at the blade and goes on past the monster, as far as its word stays on the screen.
      let mid = at.x + (shape.tall ? 4 : 68 * s.k - 24) * s.dir;
      if (s.word) {
        const own = wordArt(s.word, shape.tall).w * s.k / 2;
        const half = host.canvas.width / 2 / host.zoom() - own - 3;
        const off = shape.x * s.dir * s.k - host.canvas.width / 2;
        let word = mid + off; // from the middle of the screen, where the hero is
        if (!shape.tall && Math.abs(at.x - host.canvas.width / 2) > 8) word = s.dir * Math.max(s.dir * word, own + 17);
        if (half > 0) mid = Math.max(-half, Math.min(half, word)) - off;
      }
      ctx.translate(mid, at.y + 5);
      ctx.scale(s.dir * s.k, s.k);
      ctx.save();
      if (!still && grown < 1) sweep(shape.line, grown, 40);
      const seen = still ? Math.min(clamp(s.age / 0.1), 1 - off) : 1;
      if (off > 0.12 && !still) {
        // It soaks away: the body goes first, the streaks stay a little longer.
        const d = strokeArt(s.i, s.gold, true);
        ctx.globalAlpha = clamp((1 - off) * 1.7) * rush;
        ctx.drawImage(d.c, -d.ax, -d.ay, d.w, d.h);
      }
      ctx.globalAlpha = (still ? seen : clamp(1 - off * 1.7)) * rush;
      if (ctx.globalAlpha > 0) ctx.drawImage(art.c, -art.ax, -art.ay, art.w, art.h);
      ctx.globalAlpha = (still ? seen : clamp(1.15 - off * 1.5)) * clamp(rush * 2 - 1);
      if (s.word) {
        const w = wordArt(s.word, shape.tall);
        const pop = still ? 1 : 1 + 0.12 * (1 - ease(clamp((s.age - 0.03) / 0.12)));
        ctx.translate(shape.x, shape.y);
        ctx.scale(s.dir * pop, pop);
        if (!shape.tall) ctx.rotate(shape.lean * s.dir);
        ctx.drawImage(w.c, -w.ax, -w.ay, w.w, w.h);
      }
      ctx.restore();
      if (!still && s.age > s.grow * 0.5) {
        // Drops thrown on by the stroke.
        const t = s.age - s.grow * 0.5;
        const b = shape.line[shape.line.length - 1], a = shape.line[shape.line.length - 9];
        const go = Math.atan2(b[1] - a[1], b[0] - a[0]);
        ctx.globalAlpha = clamp(1.3 - t * 3.6) * rush;
        if (ctx.globalAlpha > 0) {
          ctx.fillStyle = (s.gold ? GOLD : PAPER)[0];
          ctx.beginPath();
          s.drops.forEach(function (d) {
            const slow = (1 - Math.exp(-6 * t)) / 6;
            const x = b[0] - 24 * d[0] + Math.cos(go + d[1]) * d[2] * slow;
            const y = b[1] + Math.sin(go + d[1]) * d[2] * slow + 130 * t * t;
            ctx.moveTo(x + d[3], y);
            ctx.arc(x, y, d[3], 0, Math.PI * 2);
          });
          ctx.fill();
        }
      }
      ctx.restore();
    }
    // On the floor, before anything that stands on it.
    function floor() {
      if (ringSeen <= 0.004) return;
      const h = host.hero();
      const p = host.screenOf(h.x, h.y);
      const closed = ring.n >= RING.full && ringSeen === 1;
      ctx.save();
      ctx.translate(p.x, p.y + 18);
      if (closed) host.glow("255,214,130", 0, 0, 44, host.still() ? 0.42 : 0.42 + 0.12 * Math.sin(ringTurn * 3), 0.5);
      if (ringSeen === ring.n / RING.full) {
        // Nothing moves: one small picture, laid down as it is.
        const key = "f" + ring.n;
        if (!made[key]) made[key] = sheet(82, 42, 41, 21, function (g) { layCircle(g, closed, ringSeen); });
        const f = made[key];
        ctx.drawImage(f.c, -f.ax, -f.ay, f.w, f.h);
      } else layCircle(ctx, false, ringSeen);
      ctx.restore();
    }
    // The circle on the floor: a faint track, and the part that is painted.
    function layCircle(g, gold, k) {
      const a = circleArt(false, gold);
      g.scale(1, 0.5);
      g.rotate(2.2);
      g.globalAlpha = 0.24;
      g.drawImage(a.c, -a.ax, -a.ay, a.w, a.h);
      g.globalAlpha = 0.95;
      pie(k, 44, g);
      g.drawImage(a.c, -a.ax, -a.ay, a.w, a.h);
    }
    function drawCircle(c) {
      const p = host.screenOf(c.x, c.y);
      const still = host.still();
      const a = circleArt(true, true);
      const off = clamp((c.age - 0.4) / 0.4);
      ctx.save();
      ctx.translate(p.x, p.y + 14);
      const k = still ? 1 : 1 + 0.05 * ease(clamp(c.age / 0.8));
      ctx.scale(k, k * 0.5);
      ctx.rotate(c.from);
      ctx.globalAlpha = still ? Math.min(clamp(c.age / 0.1), 1 - off) : 1 - off;
      if (!still) pie(0.06 + 0.94 * ease(clamp(c.age / 0.22)), 140);
      ctx.drawImage(a.c, -a.ax, -a.ay, a.w, a.h);
      ctx.restore();
    }
    // In the world, under the labels...
    function under() {
      circles.forEach(drawCircle);
      if (charge > 0.02 && full > 0) {
        const b = host.blade();
        host.glow("255,232,180", b.x, b.y, 4 + 7 * charge, 0.35 + 0.45 * charge);
      }
      strokes.forEach(drawStroke);
      if (seal < 1.1) {
        const h = host.hero(), p = host.screenOf(h.x, h.y);
        drawSeal("よめた", p.x - (h.face || 1) * 23, p.y + 19, seal, 1.1, 0.8);
      }
      if (act && act.kind === "enter") drawEntrance();
    }
    // ...and over them: only the drops on their way to the blade.
    function over() {
      if (wisps.length && !host.still()) drawWisps();
    }
    function drawWisps() {
      const b = host.blade();
      const cam = host.cam();
      const ox = host.canvas.width / 2 - cam.x, oy = host.canvas.height / 2 - cam.y;
      wisps.forEach(function (w) {
        const t = w.age / w.life;
        const x0 = w.x + ox, y0 = w.y + oy;
        const mx = (x0 + b.x) / 2 + w.bend * (b.y - y0) * 0.6, my = (y0 + b.y) / 2 - w.bend * (b.x - x0) * 0.6 - 7;
        // A drop with a long tail.
        const p = function (q) {
          const e = q * q * (1.6 - 0.6 * q), u = 1 - e;
          return [u * u * x0 + 2 * u * e * mx + e * e * b.x, u * u * y0 + 2 * u * e * my + e * e * b.y];
        };
        const head = p(Math.min(1, t * 1.05)), mid = p(clamp(t * 1.05 - 0.1)), tail = p(clamp(t * 1.05 - 0.24));
        const go = Math.atan2(head[1] - mid[1], head[0] - mid[0]);
        const r = 2 * (1 - 0.4 * t);
        ctx.fillStyle = "#fff0cd";
        ctx.beginPath();
        ctx.arc(head[0], head[1], r, go - 1.7, go + 1.7);
        ctx.quadraticCurveTo(mid[0] - Math.sin(go) * r * 0.5, mid[1] + Math.cos(go) * r * 0.5, tail[0], tail[1]);
        ctx.quadraticCurveTo(mid[0] + Math.sin(go) * r * 0.5, mid[1] - Math.cos(go) * r * 0.5, head[0] + Math.cos(go - 1.7) * r, head[1] + Math.sin(go - 1.7) * r);
        ctx.globalAlpha = 0.92;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    }
    // In a label: a blot under the letters where the slip was...
    function labelBlot(mon, x, y) {
      for (let i = 0; i < blots.length; i += 1) {
        const b = blots[i];
        if (b.mon !== mon) continue;
        const a = blotArt();
        const k = host.still() ? 1 : 0.55 + 0.45 * ease(clamp(b.age / 0.12));
        ctx.globalAlpha = clamp((0.55 - b.age) / 0.35);
        ctx.drawImage(a.c, x - a.ax * k, y - a.ay * k, a.w * k, a.h * k);
        ctx.globalAlpha = 1;
      }
    }
    // ...and the kana just typed, pressed in. (x, y): where the line's text starts, on its baseline;
    // k: label units to canvas pixels. ctx.font is the line's own.
    function labelStamps(mon, shown, x, y, size, k) {
      const still = host.still();
      for (let i = 0; i < stamps.length; i += 1) {
        const s = stamps[i];
        if (s.mon !== mon || s.raw !== mon.raw) continue;
        const left = x + ctx.measureText(shown.slice(0, s.i)).width;
        const w = ctx.measureText(s.text).width;
        const cx = left + w / 2, cy = y - size * 0.36;
        if (!s.sent) {
          s.sent = true;
          if (!still) {
            const z = host.zoom(), c = host.canvas, cam = host.cam();
            wisps.push({ x: (cx * k - c.width / 2) / z + cam.x, y: (cy * k - c.height / 2) / z + cam.y, age: 0, life: 0.3, bend: (i + s.i) % 2 ? 0.5 : -0.5 });
            if (wisps.length > 6) wisps.shift();
          }
        }
        const t = clamp(s.age / 0.26);
        host.glow("190,255,228", cx, cy, Math.min(26, w / 2 + size * 0.7), 0.75 * (1 - t));
        if (still) continue;
        const p = 1 + 0.55 * (1 - ease(clamp(t * 1.5)));
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(p, p);
        ctx.globalAlpha = 1 - t * t;
        ctx.textAlign = "center";
        ctx.fillStyle = "#f2fff9";
        ctx.fillText(s.text, 0, 0);
        ctx.restore();
      }
    }

    // How a kind of monster takes a hit. k: 1 (just struck) to 0.
    const pose = { x: 0, y: 0, r: 0, sx: 1, sy: 1 };
    function flinch(fam, k) {
      const t = 1 - k, up = Math.sin(t * Math.PI);
      pose.x = -5 * k * k;
      pose.y = 0;
      pose.r = 0;
      pose.sx = pose.sy = 1;
      if (fam === "imp" || fam === "goblin") { // knocked off its feet
        pose.y = -13 * up;
        pose.r = -0.75 * up;
        pose.sy = 1 + 0.12 * up;
      } else if (fam === "skeleton" || fam === "archer" || fam === "axe") { // rattles
        pose.x += Math.sin(t * 34) * 2.6 * k;
        pose.r = Math.sin(t * 27) * 0.13 * k;
        pose.y = -2 * up;
      } else if (fam === "knight") { // stiff as a board
        pose.r = -0.36 * Math.sin(Math.min(1, t * 1.6) * Math.PI);
      } else if (fam === "zombie" || fam === "ghoul") { // folds up in the middle, slowly back
        pose.sy = 1 - 0.26 * k;
        pose.sx = 1 + 0.2 * k;
        pose.r = 0.16 * up;
      } else if (fam === "beast") { // flat on the floor
        pose.sy = 1 - 0.42 * k * k;
        pose.sx = 1 + 0.34 * k * k;
      } else if (fam === "bub") { // jelly
        pose.sx = 1 + Math.sin(t * 19) * 0.13 * k;
        pose.sy = 2 - pose.sx;
      } else { // blown back
        pose.x = -10 * k * k;
        pose.y = -5 * up;
      }
      return pose;
    }

    function facet(pts, from, fill, flip) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let i = from; i < pts.length; i += 2) {
        if (i === from) ctx.moveTo(pts[i] * flip, pts[i + 1]);
        else ctx.lineTo(pts[i] * flip, pts[i + 1]);
      }
      ctx.closePath();
      ctx.fill();
    }
    function tones(colour) {
      const key = "c" + colour;
      if (!made[key]) made[key] = [host.tint(colour, 0.62), host.tint(colour, 1.08), host.tint(colour, 1.36), "#fff6e2", "#2a1c18", "#f2c14e", "#c8372d", "#efe2c4", "#e8b9c6"];
      return made[key];
    }
    function figure(fam, colour, flap) {
      const c = tones(colour);
      const wing = 1 - flap * 1.5;
      ctx.save();
      ctx.scale(1, wing);
      if (!OWN_WINGS[fam]) [1, -1].forEach(function (d) {
        facet([7, 1, 30, -15, 25, 2], 0, c[3], d);
        facet([7, 1, 25, 2, 12, 7], 0, c[2], d);
      });
      ctx.restore();
      (FIGS[FIG_OF[fam]] || FIGS.ghost).forEach(function (f) {
        const both = f[1] === "m";
        facet(f, both ? 2 : 1, c[f[0]], 1);
        if (both) facet(f, 2, c[f[0]], -1);
      });
    }
    // A beaten monster, t seconds after its last line: held, flattened to a sheet of paper, folded
    // twice, and off it goes. o: { fam, colour, face, scale, way, paint() } at its feet.
    function fold(t, x, y, o) {
      const c = tones(o.colour);
      const mid = 15 * o.scale;
      ctx.save();
      ctx.translate(x, y);
      if (host.still()) {
        // Calm: the paper figure sits there a while and fades.
        ctx.globalAlpha = Math.min(clamp((t - 0.45) / 0.2), clamp((FOLD_LIFE - t) / 0.4));
        if (ctx.globalAlpha <= 0) { ctx.restore(); return; }
        ctx.translate(0, -14);
        ctx.scale(0.75 * (o.big || 1), 0.75 * (o.big || 1));
        figure(o.fam, o.colour, 0.2);
        ctx.restore();
        return;
      }
      const lay = clamp((t - 0.34) / 0.1), one = clamp((t - 0.5) / 0.14), two = clamp((t - 0.66) / 0.14);
      if (t < 0.57) {
        // Struck, then flat on its sheet; the first fold shuts it.
        const k = clamp(1 - t / 0.24);
        const wide = one < 0.5 ? Math.cos(one * Math.PI) : 0;
        ctx.translate(-o.face * 6 * (1 - k), -mid);
        ctx.rotate(-0.16 * o.face * (1 - lay) * Math.min(1, t * 14));
        ctx.scale(Math.max(0.02, wide), 1);
        if (lay > 0) {
          const s = (12 + 5 * o.scale) * ease(lay);
          facet([0, -s * 1.15, s, 0, 0, s * 1.15, -s, 0], 0, c[3], 1);
          facet([0, -s * 1.15, s, 0, 0, s * 1.15], 0, "#ecd9b2", 1);
        }
        ctx.save();
        const f = 1 - 0.28 * lay;
        ctx.translate(0, mid);
        ctx.scale(o.face * o.scale * f, o.scale * f);
        ctx.translate(0, -18 - 5 * lay);
        o.paint();
        ctx.restore();
      } else if (t < 0.73) {
        // Half of it, the monster's colour outside.
        const wide = one < 1 ? -Math.cos(one * Math.PI) : two < 0.5 ? Math.cos(two * Math.PI) : 0;
        const s = 12 + 5 * o.scale;
        ctx.translate(-o.face * 6, -mid);
        ctx.scale(Math.max(0.02, wide), 1);
        facet([0, -s * 1.1, s * 0.95, s * 0.4, -s * 0.95, s * 0.4], 0, c[1], 1);
        facet([0, -s * 1.1, 0, s * 0.4, -s * 0.95, s * 0.4], 0, c[2], 1);
      } else {
        const g = t - 0.73;
        const pop = g < 0.22 ? 1 + 0.32 * Math.sin(g / 0.22 * Math.PI) * (1 - g / 0.22) : 1;
        const wide = two < 1 ? Math.max(0.05, -Math.cos(two * Math.PI)) : 1;
        // Lands, bows, and flies: round in a loop, or away in a zigzag, or up like a cork.
        const fly = clamp((g - 0.3) / (FOLD_LIFE - 1.03));
        const bow = g > 0.1 && g < 0.34 ? Math.sin((g - 0.1) / 0.24 * Math.PI) : 0;
        const away = -o.face;
        let dx = 0, dy = -2 * Math.abs(Math.sin(Math.min(1, g / 0.12) * Math.PI)) * 3, turn = bow * 0.45 * o.face;
        if (fly > 0) {
          const f = fly * (0.35 + 0.65 * fly);
          if (o.way === 0) {
            const a = f * Math.PI * 2;
            dx = away * (f * 46 + Math.sin(a) * 17);
            dy = -f * 66 - (1 - Math.cos(a)) * 9;
            turn = away * Math.sin(a) * 0.5;
          } else if (o.way === 1) {
            dx = away * f * 34 + Math.sin(f * 11) * 11;
            dy = -f * 84;
            turn = Math.cos(f * 11) * 0.32;
          } else {
            dx = away * f * f * 60;
            dy = -Math.sin(f * 2.2) * 62 - f * 14;
            turn = away * f * 0.7;
          }
        }
        const beat = fly > 0 ? 0.5 - 0.5 * Math.cos(g * 34) : 0.12 + 0.2 * bow;
        ctx.globalAlpha = clamp((1 - fly) / 0.28);
        ctx.translate(-o.face * 6 + dx, -mid + dy);
        ctx.rotate(turn);
        const s = pop * (0.6 + 0.14 * o.scale) * (1 - 0.2 * fly) * (o.big || 1);
        ctx.scale(s * wide, s * (1 - 0.12 * bow));
        figure(o.fam, o.colour, beat);
      }
      ctx.restore();
    }
    // --- A boss comes in ---
    // The light goes, a circle is drawn, and it takes its pose in front of it; its name is written beside.
    const bossPose = { t: 0, moving: false, sw: 0, a: 0 };
    function narrow() { return host.canvas.width / 2 / host.zoom() < 150; }
    function drawEntrance() {
      const o = act, t = o.age, still = host.still();
      const seen = Math.min(clamp(t / (still ? 0.4 : 0.22)), clamp((o.life - t) / (o.life - o.out)));
      const hw = host.canvas.width / 2 / host.zoom(), hh = host.canvas.height / 2 / host.zoom();
      const mx = host.canvas.width / 2, my = host.canvas.height / 2;
      const p = host.screenOf(o.x, o.y);
      const foot = p.y + 18;
      ctx.save();
      ctx.globalAlpha = 0.8 * seen;
      ctx.fillStyle = "#0b0613";
      ctx.fillRect(mx - hw - 8, my - hh - 8, hw * 2 + 16, hh * 2 + 16);
      ctx.globalAlpha = seen;
      const drawn = still ? 1 : ease(clamp((t - 0.36) / 0.34));
      host.glow(o.moth ? "214,170,255" : "255,170,96", p.x, foot - 24, 92, 0.55 * seen * (0.4 + 0.6 * drawn));
      if (drawn > 0) {
        const a = circleArt(true, true);
        ctx.save();
        ctx.translate(p.x, foot - 24);
        ctx.scale(narrow() ? 0.43 : 0.5, narrow() ? 0.43 : 0.5);
        ctx.rotate(2.4);
        if (drawn < 1) pie(drawn, 140);
        ctx.globalAlpha = seen;
        ctx.drawImage(a.c, -a.ax, -a.ay, a.w, a.h);
        ctx.restore();
      }
      // The pose.
      let dx = 0, dy = 0, sx = 1, sy = 1, turn = 0;
      bossPose.t = t;
      bossPose.a = 0;
      if (!still) {
        if (o.moth) {
          // Up, round in a loop and down again, a curtsy, the cup up.
          const f = clamp(t / 0.9), e = f * f * (3 - 2 * f), round = e * TURN;
          dx = Math.sin(round) * 34;
          dy = -(1 - Math.cos(round)) * 27;
          turn = Math.sin(round) * 0.34;
          bossPose.a = f < 1 ? 0.5 + 0.5 * Math.sin(t * 26) : 0;
          const c = clamp((t - 0.95) / 0.42);
          sy = 1 - 0.13 * Math.sin(c * Math.PI);
          turn += 0.16 * Math.sin(c * Math.PI);
          if (t > 1.4) bossPose.a = ease(clamp((t - 1.4) / 0.2));
        } else {
          // One great leap, a landing that shakes, then he shows off.
          const f = clamp((t - 0.06) / 0.36);
          dy = -Math.sin(f * Math.PI) * 62;
          const l = clamp((t - 0.42) / 0.36);
          const wob = l < 1 && f >= 1 ? Math.cos(l * 9) * (1 - l) * 0.3 : 0;
          sy = 1 - wob;
          sx = 1 + wob * 0.8;
          const laugh = clamp((t - 1.15) / 0.6);
          if (laugh > 0 && laugh < 1) dy = -Math.abs(Math.sin(laugh * Math.PI * 3)) * 5;
          bossPose.a = ease(clamp((t - 0.88) / 0.2));
        }
      }
      const low = clamp(1 + dy / 120);
      ctx.globalAlpha = 0.5 * seen * low;
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.ellipse(p.x + dx, foot, 22 * (0.6 + 0.4 * low), 8 * (0.6 + 0.4 * low), 0, 0, TURN);
      ctx.fill();
      if (!still && !o.moth && t > 0.42 && t < 0.84) {
        // Dust from under his feet.
        const d = (t - 0.42) / 0.42;
        for (let i = 0; i < 8; i += 1) {
          const s = i % 2 ? 1 : -1;
          host.glow("226,206,178", p.x + s * (16 + (20 + i * 4) * ease(d)), foot - 3 - (i % 3) * 3 * d, 8 + 7 * d, 0.5 * (1 - d));
        }
      }
      const big = o.scale * (1 + 0.14 * seen);
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.translate(p.x + dx, foot + dy);
      ctx.rotate(turn);
      ctx.scale((o.face || 1) * big * sx, big * sy);
      ctx.translate(0, -18);
      o.paint(bossPose);
      ctx.restore();
      // The name, one sign after the other, at the side with more room.
      const side = p.x > mx + 14 && narrow() ? -1 : 1;
      const nx = Math.max(mx - hw + 20, Math.min(mx + hw - 20, p.x + side * 69));
      const kana = canPaint(o.name);
      const art = nameArt(o.name, "#fff0d2", kana ? 34 : 26);
      const n = kana ? o.name.length : 1;
      const ny = foot - 40;
      ctx.save();
      ctx.translate(kana ? nx : p.x, kana ? ny : foot + 44);
      for (let i = 0; i < n; i += 1) {
        const k = still ? 1 : clamp((t - 0.72 - i * 0.24) / 0.26);
        if (k <= 0) break;
        const h = art.h / n, y0 = -art.ay + h * i;
        ctx.save();
        ctx.beginPath();
        // Uncovered from the upper left on, the way it is written.
        const w = art.w + h, to = -art.ax - h + (w + h) * k;
        ctx.moveTo(-art.ax - h, y0 - 1);
        ctx.lineTo(to + h, y0 - 1);
        ctx.lineTo(to, y0 + h + 1);
        ctx.lineTo(-art.ax - h, y0 + h + 1);
        ctx.closePath();
        ctx.clip();
        ctx.globalAlpha = seen;
        ctx.drawImage(art.c, -art.ax, -art.ay, art.w, art.h);
        ctx.restore();
      }
      ctx.restore();
      if (kana && t > 1.42) drawSeal("ボス", nx + side * 2, ny + art.h / 2 + 18, t - 1.42, o.life - 1.42, 1);
      ctx.restore();
    }

    // --- A boss is beaten ---
    // The last stroke, then the whole fight as one ink picture; the picture folds up into the boss's
    // paper figure, which bows and flies off in a shower of paper.
    const PAGE_IN = 0.34, PAGE_FULL = 0.62, PAGE_OUT = 1.95, PAGE_GONE = 2.3;
    // Before anything of a frame is drawn: the picture's two layers. The figures are painted on the
    // game's own canvas (their painters know no other) and taken off it again.
    function prepare() {
      const o = act;
      if (!o || o.kind !== "win" || o.page || o.age <= 0) return;
      const W = host.canvas.width, H = host.canvas.height;
      const U = Math.min(W / 240, H / 240), uw = W / U / 2, uh = H / U / 2; // half sizes, in the picture's units
      const tall = uh > uw * 1.25;
      const bx = Math.min(74, uw - 66), by = tall ? 34 : 78, hx = -Math.min(98, uw - 44), hy = tall ? 122 : 92;
      const Zwas = Z;
      const put = function (g) { g.setTransform(U, 0, 0, U, W / 2, H / 2); };
      const boss = function (g) {
        g.translate(bx, by);
        g.rotate(0.2);
        g.scale(-o.scale * 1.95, o.scale * 1.95);
        g.translate(0, -18);
      };
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      put(ctx);
      boss(ctx);
      o.paint();
      ctx.restore();
      ctx.save();
      put(ctx);
      ctx.translate(hx, hy);
      ctx.scale(2.5, 2.5);
      ctx.rotate(0.1);
      ctx.translate(0, -18);
      o.hero();
      ctx.restore();
      ctx.restore();
      const layer = function () {
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        return c;
      };
      const ink = layer(), ig = ink.getContext("2d");
      ig.drawImage(host.canvas, 0, 0);
      ig.globalCompositeOperation = "source-atop";
      ig.fillStyle = "rgba(28,18,13,0.84)";
      ig.fillRect(0, 0, W, H);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.restore();
      const page = layer(), g = page.getContext("2d");
      g.fillStyle = "#ecdcb9";
      g.fillRect(0, 0, W, H);
      put(g);
      const r = rnd(77);
      // Fibres of the paper, a low sun, the ground in thin ink.
      g.lineCap = "round";
      for (let i = 0; i < 150; i += 1) {
        g.strokeStyle = i % 3 ? "rgba(150,118,70,0.17)" : "rgba(255,250,232,0.5)";
        g.lineWidth = 0.35 + r() * 0.5;
        const x = (r() * 2 - 1) * uw, y = (r() * 2 - 1) * uh, a = r() * 6.3, l = 3 + r() * 8;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.5) * l * 1.7, y + Math.sin(a + 0.5) * l * 1.7);
        g.stroke();
      }
      g.fillStyle = "#e9b04a";
      g.beginPath();
      for (let i = 0; i <= 180; i += 1) {
        const a = i / 180 * TURN, d = 55 * (1 + 0.008 * Math.sin(a * 9) + 0.006 * Math.sin(a * 23));
        g.lineTo(bx - 4 + Math.cos(a) * d, by - 50 + Math.sin(a) * d);
      }
      g.fill();
      [[by + 3, 1.25, 0.55], [hy + 4, 0.95, 0.4]].forEach(function (l, i) {
        g.save();
        g.translate(i ? hx + 26 : bx - 34, l[0]);
        g.scale(l[1], 0.42 * l[1]);
        g.globalAlpha = l[2];
        const under = layerStroke(3, ["#5b4a3c", "#7a6652", "#3f3128"], i ? 15 : 12);
        g.drawImage(under.c, -under.ax, -under.ay, under.w, under.h);
        g.restore();
      });
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(ink, 0, 0);
      put(g);
      // Screwed-up eyes: that one hit home.
      g.save();
      boss(g);
      g.strokeStyle = "#f6e8c8";
      g.lineWidth = 0.75;
      g.lineCap = g.lineJoin = "round";
      o.eyes.forEach(function (e, i) {
        const d = i ? -1 : 1;
        g.beginPath();
        g.moveTo(e[0] + d * 1.3, e[1] - 1.3);
        g.lineTo(e[0] - d * 0.9, e[1]);
        g.lineTo(e[0] + d * 1.3, e[1] + 1.3);
        g.stroke();
      });
      g.restore();
      // The great red stroke with the word of the last line.
      Z = Math.min(U * 1.4, 5);
      const s = lines[1], k = Math.min(2.05, uw * 2 / 142);
      const art = layerStroke(1, RED, 28);
      o.brush = { art: art, line: s.line, k: k, x: tall ? 0 : -Math.min(36, uw - 100), y: tall ? by - 148 : -46, U: U, word: null };
      if (o.word) {
        const kana = /[ぁ-ヿ一-龯]/.test(o.word);
        const size = Math.min(kana ? 33 : 26, (kana ? 108 : 170) / o.word.length);
        o.brush.word = sheet(150, 50, 75, 25, function (w) { lightWord(w, o.word, kana, size); });
      }
      o.name0 = canPaint(o.name) ? nameArt(o.name, "#2a1c14", 15) : null;
      o.nameAt = [tall ? uw - 18 : Math.min(uw - 18, bx + 82), tall ? by + 44 : by - 52];
      if (o.name0) g.drawImage(o.name0.c, o.nameAt[0] - o.name0.ax, o.nameAt[1] - o.name0.ay, o.name0.w, o.name0.h);
      o.seal = canPaint(o.name) ? sealArt("やった") : null;
      Z = Zwas;
      ["n#2a1c1415" + o.name, "eやった"].forEach(function (key) { delete made[key]; });
      o.page = page;
    }
    function layerStroke(i, pal, seed0) {
      const s = lines[i];
      return sheet(s.wide, s.high, s.ax, s.ay, function (g) { paintStroke(g, s, seed0, pal, 0); });
    }
    function lightWord(g, word, kana, size) {
      g.fillStyle = "#fff3dc";
      g.textAlign = "center";
      g.textBaseline = "middle";
      if (!kana) {
        g.font = "italic 700 " + size.toFixed(1) + "px Cinzel, Georgia, serif";
        g.fillText(word, 0, 1, 124);
        return;
      }
      for (let i = 0; i < word.length; i += 1) {
        const x = (i - (word.length - 1) / 2) * size * 0.97;
        if (brushKana(g, word.charAt(i), x - size / 2, -size / 2, size, 5 + i * 13 + word.charCodeAt(i))) continue;
        g.font = "700 " + (size * 0.98).toFixed(1) + "px \"Hiragino Mincho ProN\", \"Yu Mincho\", \"Noto Serif CJK JP\", \"Noto Serif JP\", \"Noto Sans JP\", serif";
        g.fillText(word.charAt(i), x, size * 0.04);
      }
    }
    // The picture's stroke, word and seal, on g in the picture's own units.
    function drawBrush(g, o, t) {
      const b = o.brush, still = host.still();
      const grown = still ? 1 : ease(clamp((t - PAGE_FULL + 0.04) / 0.16));
      if (grown <= 0) return;
      g.save();
      g.translate(b.x, b.y);
      g.scale(b.k, b.k);
      g.save();
      if (grown < 1) sweep(b.line, grown, 40);
      g.drawImage(b.art.c, -b.art.ax, -b.art.ay, b.art.w, b.art.h);
      const w = b.word;
      if (w) {
        const pop = still ? 1 : 1 + 0.12 * (1 - ease(clamp((t - PAGE_FULL - 0.02) / 0.14)));
        g.translate(SHAPES[1].x, SHAPES[1].y);
        g.rotate(SHAPES[1].lean);
        g.scale(pop, pop);
        g.drawImage(w.c, -w.ax, -w.ay, w.w, w.h);
      }
      g.restore();
      g.restore();
      const st = t - PAGE_FULL - 0.42;
      if (o.seal && (st > 0 || still)) {
        const p = still ? 1.25 : 1.25 * (1 + 0.8 * (1 - ease(clamp(st / 0.12))));
        g.save();
        g.translate(o.nameAt[0], o.nameAt[1] + (o.name0 ? o.name0.h / 2 : 0) + 26);
        g.rotate(-0.07);
        g.globalAlpha = still ? 1 : clamp(st / 0.05);
        g.drawImage(o.seal.c, -o.seal.ax * p, -o.seal.ay * p, o.seal.w * p, o.seal.h * p);
        g.restore();
      }
    }
    // True while nothing of the game can be seen behind the picture.
    function covers() { return !!(act && act.page && act.age >= PAGE_FULL + (host.still() ? 0.2 : 0) && act.age < PAGE_OUT); }
    // Over everything, in canvas pixels.
    function picture() {
      const o = act;
      if (!o || o.kind !== "win" || !o.page || o.age < PAGE_IN) return;
      const W = host.canvas.width, H = host.canvas.height, t = o.age, still = host.still(), U = o.brush.U;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (still) {
        ctx.globalAlpha = Math.min(clamp((t - PAGE_IN) / 0.45), clamp((PAGE_GONE + 0.1 - t) / 0.45));
        if (ctx.globalAlpha > 0) {
          if (!o.whole) mergeBrush(o);
          ctx.drawImage(o.page, 0, 0);
        }
      } else if (t < PAGE_OUT) {
        if (t < PAGE_FULL) {
          // It comes over the scene like one wide brush.
          const k = ease(clamp((t - PAGE_IN) / (PAGE_FULL - PAGE_IN)));
          const to = -W * 0.25 + W * 1.5 * k, n = 12;
          ctx.beginPath();
          ctx.moveTo(-W, 0);
          for (let i = 0; i <= n; i += 1) ctx.lineTo(to + (TEETH[i % TEETH.length] - 3) * W * 0.014 - i / n * W * 0.2, H * i / n);
          ctx.lineTo(-W, H);
          ctx.closePath();
          ctx.clip();
        }
        ctx.drawImage(o.page, 0, 0);
        ctx.setTransform(U, 0, 0, U, W / 2, H / 2);
        drawBrush(ctx, o, t);
      } else if (t < PAGE_GONE) {
        if (!o.whole) mergeBrush(o);
        // Folded in half, in half again, smaller each time, over to where the boss stood.
        const k = clamp((t - PAGE_OUT) / (PAGE_GONE - PAGE_OUT)), e = k * k * (3 - 2 * k);
        const z = host.zoom(), p = host.screenOf(o.x, o.y);
        const px = W / 2 + (p.x - W / 2) * z, py = H / 2 + (p.y - 8 - H / 2) * z;
        const size = Math.pow(0.05, e);
        ctx.translate(W / 2 + (px - W / 2) * e, H / 2 + (py - H / 2) * e);
        ctx.rotate(-0.5 * e * (o.dir || 1));
        ctx.scale(size * Math.max(0.04, Math.abs(Math.cos(k * Math.PI * 2))), size * H / Math.max(W, H) * (W > H ? W / H : 1));
        if (k > 0.25 && k < 0.75) {
          ctx.fillStyle = "#f7ecd2";
          ctx.fillRect(-W / 2, -H / 2, W, H);
        } else ctx.drawImage(o.page, -W / 2, -H / 2);
      } else drawBits(o, t - PAGE_GONE, W, H);
      ctx.restore();
    }
    function mergeBrush(o) {
      const g = o.page.getContext("2d");
      const U = o.brush.U;
      g.setTransform(U, 0, 0, U, o.page.width / 2, o.page.height / 2);
      drawBrush(g, o, 9);
      o.whole = true;
    }
    const BITS = ["#fff3d9", "#f2c14e", "#c8372d", "#6ee7c5", "#e8b9c6"];
    function drawBits(o, t, W, H) {
      const z = host.zoom(), p = host.screenOf(o.x, o.y);
      const x0 = W / 2 + (p.x - W / 2) * z, y0 = H / 2 + (p.y - 8 - H / 2) * z;
      if (!o.bits) {
        const r = rnd(o.word.length * 91 + 5);
        o.bits = [];
        for (let i = 0; i < 44; i += 1) o.bits.push([(r() - 0.5) * 230, -90 - r() * 150, r() * 6.3, 5 + r() * 6, 1.7 + r() * 1.9, i % BITS.length]);
      }
      // Thrown up fast, then slowly down, turning over.
      const up = (1 - Math.exp(-3.4 * t)) / 3.4;
      ctx.globalAlpha = clamp((o.life - PAGE_GONE - t) / 0.4);
      BITS.forEach(function (col, c) {
        ctx.fillStyle = col;
        ctx.beginPath();
        o.bits.forEach(function (b) {
          if (b[5] !== c) return;
          const x = x0 + z * (b[0] * up * 1.5 + Math.sin(t * b[3] * 0.6 + b[2]) * 5);
          const y = y0 + z * (b[1] * up * 1.5 + 34 * t * t);
          const w = b[4] * z * Math.cos(t * b[3] + b[2]), h = b[4] * z * 0.75, a = b[2] + t * 1.2;
          const ca = Math.cos(a), sa = Math.sin(a);
          ctx.moveTo(x - w * ca + h * sa, y - w * sa - h * ca);
          ctx.lineTo(x + w * ca + h * sa, y + w * sa - h * ca);
          ctx.lineTo(x + w * ca - h * sa, y + w * sa + h * ca);
          ctx.lineTo(x - w * ca - h * sa, y - w * sa + h * ca);
          ctx.closePath();
        });
        ctx.fill();
      });
    }
    function way() {
      let w = lastWay;
      while (w === lastWay) w = Math.floor(Math.random() * 3);
      lastWay = w;
      return w;
    }
    // Where a thing that was just dropped is on its way to the floor: null = not out yet.
    const hopAt = { x: 0, y: 0, down: true };
    function hop(it) {
      const s = spring.get(it);
      hopAt.x = hopAt.y = 0;
      hopAt.down = true;
      if (!s || host.still()) return hopAt;
      const t = (s.age - s.wait) / 0.6;
      if (t < 0) return null;
      if (t < 1) {
        hopAt.down = false;
        hopAt.x = s.side * 9 * (Math.min(1, t * 1.25) - 1);
        hopAt.y = t < 0.6 ? -26 * Math.sin(t / 0.6 * Math.PI) : -7 * Math.sin((t - 0.6) / 0.4 * Math.PI);
      }
      return hopAt;
    }
    const api = {
      stock: stock, ring: ring, finished: finished, lapse: lapse, great: great, floor: floor,
      arrive: arrive, win: win, skip: skip, prepare: prepare, covers: covers, picture: picture, POP: PAGE_GONE,
      // "enter" or "win" while a boss has the stage, else "".
      stage: function () { return act ? act.kind : ""; },
      // The boss that is drawn by its own entrance just now.
      hides: function (mon) { return !!act && act.kind === "enter" && act.mon === mon; },
      next: null, pressed: pressed, slipped: slipped, strike: strike, ready: ready, loot: loot, hop: hop, step: step, held: held, nudge: nudge, clear: clear,
      under: under, over: over, figure: figure, labelBlot: labelBlot, labelStamps: labelStamps, flinch: flinch, fold: fold, way: way,
      striking: function () { return strokes.length > 0; },
      busy: function () { return strokes.length + wisps.length + stamps.length; }
    };
    return api;
  }

  const API = { keyWord: keyWord, bareWord: bareWord, canBrush: function (ch) { return !!kanaStrokes(ch); }, create: create, FOLD_LIFE: FOLD_LIFE,
    RING: RING, newRing: newRing, ringSlip: ringSlip, ringLine: ringLine, ringHurt: ringHurt, say: say, TEXT: TEXT, FIGS: FIGS, FIG_OF: FIG_OF, SHAPES: SHAPES };
  if (typeof window !== "undefined") window.LANGUAGE_HELL_INK = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
