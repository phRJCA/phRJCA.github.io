/* Speak mode for the "Learn Japanese" study (study=ja). Loaded after language-hell-speak.js.
   - window.LANGUAGE_HELL_SPEAK_JA: the kana matcher the game uses with study=ja (units, pass)
     plus a Japanese recognizer with the same API as the English engine.
   - window.LANGUAGE_HELL_SPEAK is wrapped: while study=ja its core calls (load, start, stop...)
     go to the Japanese engine; everything else, and everything with study=en, is the English
     engine untouched.
   Recognizers, as in English: Vosk (small Japanese model, ~50 MB once, then browser cache) is
   given only the lines in reach, split into words it knows, and picks one or none; the
   browser's SpeechRecognition (lang ja-JP; Chrome sends the audio to Google) for the rest.
   Matching is on kana: both sides become hiragana morae (katakana folded, known kanji read,
   punctuation dropped, long vowels and は/わ, へ/え, を/お spelled alike), then scored like
   English words. See ja-mode/SPEAK.md in the side-session notes for model, hosting and tests. */
(function (root) {
  "use strict";

  // --- Kana matcher (pure; also module.exports for node checks) ---------------------------
  // Kanji a recognizer writes for beginner words, read as kana (longest first when applied).
  const READINGS = {
    "私": "わたし", "僕": "ぼく", "俺": "おれ", "名前": "なまえ", "猫": "ねこ", "犬": "いぬ",
    "日本人": "にほんじん", "日本語": "にほんご", "日本": "にほん", "英語": "えいご", "韓国": "かんこく",
    "学生": "がくせい", "先生": "せんせい", "会社員": "かいしゃいん", "会社": "かいしゃ", "仕事": "しごと",
    "医者": "いしゃ", "店員": "てんいん", "上司": "じょうし", "社長": "しゃちょう", "部長": "ぶちょう",
    "今日": "きょう", "明日": "あした", "昨日": "きのう", "毎日": "まいにち", "今": "いま", "何時": "なんじ",
    "何": "なに", "誰": "だれ", "元気": "げんき", "大丈夫": "だいじょうぶ", "本当": "ほんとう",
    "大好き": "だいすき", "好き": "すき", "嫌い": "きらい", "お願い": "おねがい", "願い": "ねがい",
    "宜しく": "よろしく", "有難う": "ありがとう", "御座います": "ございます", "下さい": "ください",
    "始めまして": "はじめまして", "初めまして": "はじめまして", "今日は": "こんにちは", "今晩は": "こんばんは",
    "お休み": "おやすみ", "御免": "ごめん", "済みません": "すみません", "失礼": "しつれい",
    "水": "みず", "本": "ほん", "家": "いえ", "町": "まち", "駅": "えき", "店": "みせ", "国": "くに",
    "友達": "ともだち", "家族": "かぞく", "趣味": "しゅみ", "料理": "りょうり", "音楽": "おんがく",
    "行きます": "いきます", "来ます": "きます", "帰ります": "かえります", "食べます": "たべます",
    "飲みます": "のみます", "見ます": "みます", "読みます": "よみます", "書きます": "かきます",
    "働きます": "はたらきます", "休みます": "やすみます", "分かります": "わかります", "分かりました": "わかりました",
    // Words of the beginner content (ja-content), as a recognizer may write them.
    "会議": "かいぎ", "銀行員": "ぎんこういん", "銀行": "ぎんこう", "病院": "びょういん", "学校": "がっこう",
    "大学": "だいがく", "教授": "きょうじゅ", "運転手": "うんてんしゅ", "勉強": "べんきょう", "一日": "いちにち",
    "一緒": "いっしょ", "頑張り": "がんばり", "会い": "あい", "新しい": "あたらしい", "大きな": "おおきな",
    "開ける": "あける", "閉める": "しめる", "壊す": "こわす", "祈る": "いのる", "飲む": "のむ", "助け": "たすけ",
    "旅人": "たびびと", "旅": "たび", "次": "つぎ", "質問": "しつもん", "少々": "しょうしょう", "授業": "じゅぎょう",
    "座って": "すわって", "出して": "だして", "出て": "でて", "駄目": "だめ", "遅刻": "ちこく", "電話": "でんわ",
    "長い": "ながい", "後ほど": "のちほど", "乗って": "のって", "働いて": "はたらいて", "働き": "はたらき",
    "早く": "はやく", "百円": "ひゃくえん", "昼休み": "ひるやすみ", "部下": "ぶか", "本日": "ほんじつ",
    "皆さん": "みなさん", "召し上がって": "めしあがって", "申し訳": "もうしわけ", "戻って": "もどって",
    "薬草": "やくそう", "休んで": "やすんで", "来週": "らいしゅう", "首": "くび", "終わり": "おわり",
    "待ち": "まち", "帰らない": "かえらない", "教えて": "おしえて", "来て": "きて", "要り": "いり", "有り": "あり",
    "居ます": "います", "良い": "いい", "御機嫌": "ごきげん", "ご機嫌": "ごきげん", "機嫌": "きげん", "注文": "ちゅうもん", "お釣り": "おつり",
    "疲れ様": "つかれさま", "お疲れ": "おつかれ", "掛け": "かけ", "決まり": "きまり", "先に": "さきに", "件": "けん",
    "パン屋": "ぱんや", "失礼します": "しつれいします", "勤めて": "つとめて", "一緒に": "いっしょに",
    "何です": "なんです", "何の": "なんの", "何を": "なにを", "朝": "あさ", "英語": "えいご",
    "9時": "くじ", "4時": "よじ", "7時": "しちじ", "100": "ひゃく",
    // Written forms a recognizer prints for the game's kana lines (ja-content's speak probe).
    "天気": "てんき", "忙しい": "いそがしい", "早い": "はやい", "速い": "はやい", "剣": "けん",
    "大事": "だいじ", "出て": "でて",
    // おや (oh) comes back as 親 (parent), same sound; 親切 keeps its own reading.
    "親切": "しんせつ", "親": "おや",
    // Lessons 6-8 (scenes 12-17): stems, so 食べます, 食べません and 食べましょう all read.
    "食べ": "たべ", "飲み": "のみ", "買い": "かい", "書き": "かき", "送り": "おくり", "見ま": "みま",
    "上げ": "あげ", "貰い": "もらい", "何も": "なにも", "手紙": "てがみ", "手で": "てで", "箸": "はし", "橋": "はし",
    "野菜": "やさい", "中国語": "ちゅうごくご", "肉": "にく", "昼ご飯": "ひるごはん", "ご飯": "ごはん", "映画": "えいが", "頭": "あたま",
    "お茶": "おちゃ", "お菓子": "おかし", "花": "はな", "母": "はは", "お母さん": "おかあさん", "誕生日": "たんじょうび",
    "部屋": "へや", "夜": "よる", "小さい": "ちいさい", "寒い": "さむい", "高い": "たかい", "古い": "ふるい",
    "静か": "しずか", "綺麗": "きれい", "素敵": "すてき", "美味しい": "おいしい", "如何": "いかが",
    "庭": "にわ", "暗い": "くらい", "熱い": "あつい", "蝶々": "ちょうちょう", "蛾": "が", "勇者": "ゆうしゃ", "一杯": "いっぱい",
    "気を付けて": "きをつけて", "気をつけて": "きをつけて", "気を付け": "きをつけ",
    "時": "じ", "分": "ふん", "円": "えん", "歳": "さい", "人": "ひと", "方": "かた", "大": "だい"
  };
  const READ_KEYS = Object.keys(READINGS).sort(function (a, b) { return b.length - a.length; });
  const DIGITS = ["ぜろ", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう", "じゅう",
    "じゅういち", "じゅうに"];
  const SMALL = "ゃゅょぁぃぅぇぉゎ";
  // Vowel row of each hiragana (for long vowels written ー, あ, い, う, え or お).
  const ROWS = {
    a: "あかがさざただなはばぱまやらわぁゃゎ", i: "いきぎしじちぢにひびぴみりぃ",
    u: "うくぐすずつづぬふぶぷむゆるぅゅゔ", e: "えけげせぜてでねへべぺめれぇ",
    o: "おこごそぞとどのほぼぽもよろをぉょ"
  };
  function vowelOf(ch) {
    if (!ch) return "";
    for (const v in ROWS) if (ROWS[v].indexOf(ch) >= 0) return v;
    return "";
  }
  // Hesitations said before a line, as a recognizer writes them (only the drawn-out forms,
  // so a line starting with あの or ええ keeps them).
  const FILLER_RE = /^(?:\s|[、。,.!?！？]|ええと|えーと|えっと|えー+|あのー+|うーん|あー+)+/;

  function toHira(s) {
    return s.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
  }
  // Lines may carry their own readings: 日本[にほん]. Each one read is remembered, so a
  // recognizer that writes 日本 for that line is read the same way.
  const LEARNED = {};
  // The learned and built-in kanji, longest first; made again when a new one is learned.
  let readKeys = null;
  const RUBY_RE = /([\u3400-\u9fff々]+)\[([ぁ-ゖァ-ヺー]+)\]/g;
  function readRuby(s) {
    return String(s || "").replace(RUBY_RE, function (m, kanji, kana) {
      if (!(kanji in LEARNED)) readKeys = null;
      LEARNED[kanji] = toHira(kana);
      return kana;
    });
  }
  // Every reading in the game's Japanese lines, learned once (the heard side may come first).
  let learnedAll = false;
  function learnAll() {
    if (learnedAll) return;
    const data = typeof window !== "undefined" ? window.LANGUAGE_HELL_DATA_JA : null;
    if (!data) return;
    learnedAll = true;
    (function walk(o) {
      if (typeof o === "string") { if (o.indexOf("[") >= 0) readRuby(o); }
      else if (o && typeof o === "object") Object.keys(o).forEach(function (k) { walk(o[k]); });
    })(data);
  }
  function readKanji(s) {
    learnAll();
    s = readRuby(s);
    // Every reading is of a kanji or a number: kana alone has nothing to read.
    if (!/[\d\u3400-\u9fff々]/.test(s)) return s;
    // Readings learned from the lines (大[おお]きな) and the built-in list, longest first together:
    // 大事 must win over a learned 大. A learned reading wins over a built-in one of the same length.
    if (!readKeys) {
      readKeys = Object.keys(LEARNED).concat(READ_KEYS.filter(function (k) { return !(k in LEARNED); }))
        .sort(function (a, b) { return b.length - a.length; });
    }
    readKeys.forEach(function (k) {
      if (s.indexOf(k) >= 0) s = s.split(k).join(k in LEARNED ? LEARNED[k] : READINGS[k]);
    });
    return s.replace(/\d+/g, function (n) { return DIGITS[+n] || n; });
  }
  // Text -> comparable kana string: hiragana, kanji kept when unknown, everything else dropped.
  // Letters (the hero's name in a line, or a word written in romaji) become one "*".
  function kanaForm(text) {
    let s = String(text || "").normalize("NFKC");
    s = toHira(readKanji(s)).replace(/\{name\}/g, "*").replace(/[A-Za-z][A-Za-z'.-]*/g, "*");
    s = s.replace(/[^ぁ-ゖー\u3400-\u9fff々*]/g, "");
    // Particles and twin kana spelled one way (both sides get the same folding).
    s = s.replace(/は/g, "わ").replace(/へ/g, "え").replace(/を/g, "お").replace(/づ/g, "ず").replace(/ぢ/g, "じ");
    // Long vowels: drop ー and a vowel kana that repeats the previous kana's vowel
    // (おう/おお, えい/ええ, ああ, いい, うう), so "おとうさん" = "おとーさん" = "おとさん".
    let out = "";
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charAt(i);
      if (c === "ー") continue;
      const prev = out.charAt(out.length - 1);
      const pv = vowelOf(prev);
      if (pv && "あいうえお".indexOf(c) >= 0 && prev !== "ん" && prev !== "っ") {
        const cv = vowelOf(c);
        if (cv === pv || (pv === "o" && cv === "u") || (pv === "e" && cv === "i")) continue;
      }
      out += c;
    }
    return out;
  }
  function splitUnits(s) {
    const units = [];
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charAt(i);
      if (SMALL.indexOf(c) >= 0 && units.length) units[units.length - 1] += c;
      else units.push(c);
    }
    return units;
  }
  // Morae of a goal line. "*" (the hero's name) matches anything said there. A goal with
  // no kana at all (romaji, an English word) gives no units, so nothing can match it.
  function units(text) {
    const s = kanaForm(text);
    return s.replace(/\*/g, "") ? splitUnits(s) : [];
  }
  // Morae of what was heard, hesitations at the start dropped.
  function heardUnits(text) {
    const raw = toHira(String(text || "").normalize("NFKC"));
    const rest = raw.replace(FILLER_RE, "");
    return units(rest || raw);
  }
  function size(want) {
    return want.filter(function (u) { return u !== "*"; }).length;
  }
  // Edit distance over morae, as English scores words; a "*" in the goal takes any morae for free.
  // The small ja model drops the h of ひゃ/ひゅ/ひょ (百円 -> "や くえん"): those count half a mistake.
  const NEAR = { "ひゃ": "や", "ひゅ": "ゆ", "ひょ": "よ" };
  function subCost(a, b) {
    if (a === b) return 0;
    return NEAR[a] === b || NEAR[b] === a ? 0.5 : 1;
  }
  function editScore(heard, want) {
    const d = [];
    for (let i = 0; i <= heard.length; i += 1) {
      d[i] = [];
      for (let j = 0; j <= want.length; j += 1) {
        const w = want[j - 1];
        if (j === 0) d[i][j] = i;
        else if (w === "*") d[i][j] = Math.min(d[i][j - 1], i ? d[i - 1][j] : Infinity);
        else if (i === 0) d[i][j] = d[i][j - 1] + 1;
        else d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + subCost(heard[i - 1], w));
      }
    }
    return Math.max(0, 1 - d[heard.length][want.length] / Math.max(size(want), 1));
  }
  // Short lines (up to 4 morae: はい, ねこ, どうも) must be said exactly; longer ones may be off
  // by about one mora in eight (a recognizer that writes きょう for きょ, or drops a っ).
  function pass(score, want) {
    const n = want ? size(want) : 0;
    if (!n) return false;
    if (n <= 4) return score === 1;
    return score >= 0.85;
  }
  // Kanji words with two everyday readings: a recognizer prints 良い for both いい and よい.
  // 今日は is also きょうは (today), not only the greeting; 家 is いえ or うち.
  const EITHER = { "良い": ["いい", "よい"], "今日は": ["きょうは"], "家": ["いえ", "うち"] };
  function score(heardText, goal) {
    const w = units(goal);
    let best = null;
    [String(heardText || "")].concat(Object.keys(EITHER).reduce(function (alts, k) {
      return String(heardText || "").indexOf(k) < 0 ? alts : alts.concat(EITHER[k].map(function (r) {
        return String(heardText).split(k).join(r);
      }));
    }, [])).forEach(function (text) {
      const h = heardUnits(text);
      const sc = editScore(h, w);
      if (!best || sc > best.score) best = { score: sc, pass: pass(sc, w), heard: h.join(""), want: w.join("") };
    });
    return best;
  }

  // Split a line into words of the model's kana list, for Vosk's grammar. Long words and
  // particles win ("わたし は", not "わた しは"): the split with the largest sum of squared
  // word lengths, plus a bonus per particle.
  const PARTICLES = ["は", "が", "を", "に", "で", "と", "も", "の", "か", "ね", "よ", "へ", "から", "まで", "です", "ます", "ですか", "ますか"];
  // Spaces and punctuation in the line are word boundaries (the content puts a space after
  // each word + particle, like beginner readers), so each chunk is split on its own.
  // alias(kana) may give a model word written in kanji for a kana span (一日 for いちにち).
  function segment(line, has, alias) {
    const out = [];
    const text = readRuby(String(line || "").normalize("NFKC")).replace(/\{name\}|[A-Za-z][A-Za-z'-]*/g, "\u0001");
    text.split(/([^ぁ-ゖァ-ヺー\u0001]+|\u0001)/).forEach(function (chunk) {
      // The hero's name: Vosk can't know it, so the grammar takes any sound ([unk]) there.
      if (chunk === "\u0001") out.push("[unk]");
      else if (/^[ぁ-ゖァ-ヺー]+$/.test(chunk)) segmentChunk(chunk, has, alias).forEach(function (w) { out.push(w); });
    });
    return out;
  }
  function segmentChunk(s, has, alias) {
    const n = s.length;
    const best = [{ val: 0, words: [] }];
    for (let i = 1; i <= n; i += 1) {
      best[i] = null;
      for (let k = Math.max(0, i - 12); k < i; k += 1) {
        if (!best[k]) continue;
        const w = s.slice(k, i);
        const word = has(w) ? w : alias ? alias(w) : "";
        if (!word) continue;
        const v = best[k].val + w.length * w.length + (PARTICLES.indexOf(w) >= 0 ? 3 : 0);
        if (!best[i] || v > best[i].val) best[i] = { val: v, words: best[k].words.concat([word]) };
      }
      // A kana no word covers: skip it rather than lose the whole line.
      if (!best[i] && best[i - 1]) best[i] = { val: best[i - 1].val - 5, words: best[i - 1].words };
    }
    return best[n] ? best[n].words : [];
  }

  // --- Feedback for the learner ------------------------------------------------------------
  // Vosk's words written like the game's lines: particles and endings join the word before
  // ("おしごと は なんです か" -> "おしごとは なんですか").
  function tidy(text) {
    const out = [];
    String(text || "").split(/\s+/).filter(Boolean).forEach(function (w) {
      if (out.length && PARTICLES.indexOf(w) >= 0) out[out.length - 1] += w;
      else out.push(w);
    });
    return out.join(" ");
  }
  // A line as shown on screen: readings dropped (日本[にほん] -> 日本).
  function plain(text) {
    return String(text || "").replace(/\[[ぁ-ゖァ-ヺー]+\]/g, "");
  }
  // The same in kana (readings and known kanji read), for romaji and for comparing by eye.
  function kanaText(text) {
    return readKanji(String(text || "").normalize("NFKC"));
  }
  // One mora folded for comparison (the particle and twin-kana spellings of kanaForm).
  function foldUnit(u) {
    return toHira(u).replace(/は/g, "わ").replace(/へ/g, "え").replace(/を/g, "お").replace(/づ/g, "ず").replace(/ぢ/g, "じ");
  }
  // The goal line with the morae that were not heard in ［ ］ ("わたしは ［ねこ］です"), or "" when
  // every mora was heard. Long vowels may show up as missed; this is a hint, not the score.
  function missHint(heardText, goal) {
    // Kanji with a reading (日本[にほん]) stay one group: shown as kanji when all of it was heard,
    // as 日本（にほん） inside the brackets when not. Other text is read to kana.
    const toks = [];
    const groups = [];
    const src = String(goal || "").normalize("NFKC");
    let at = 0;
    function addKana(g, group) {
      for (let i = 0; i < g.length; i += 1) {
        const c = g.charAt(i);
        if (/[ぁ-ゖァ-ヺー]/.test(c)) {
          const prev = toks[toks.length - 1];
          if (SMALL.indexOf(toHira(c)) >= 0 && prev && prev.mora && prev.group === group) prev.text += c;
          else toks.push({ text: c, mora: true, group: group });
        } else toks.push({ text: c, mora: false, group: group });
      }
    }
    src.replace(RUBY_RE, function (m, kanji, kana, pos) {
      addKana(kanaText(src.slice(at, pos)), -1);
      groups.push({ kanji: kanji, kana: kana });
      addKana(kana, groups.length - 1);
      at = pos + m.length;
      return m;
    });
    addKana(kanaText(src.slice(at)), -1);
    const want = toks.filter(function (t) { return t.mora; });
    const heard = splitUnits(toHira(kanaText(heardText)).replace(/[^ぁ-ゖー]/g, ""));
    const W = want.map(function (t) { return foldUnit(t.text); });
    const H = heard.map(foldUnit);
    const d = [];
    for (let i = 0; i <= H.length; i += 1) {
      d[i] = [];
      for (let j = 0; j <= W.length; j += 1) {
        if (!i || !j) d[i][j] = i + j;
        else d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (H[i - 1] === W[j - 1] ? 0 : 1));
      }
    }
    let i = H.length;
    let j = W.length;
    while (j > 0) {
      if (i > 0 && d[i][j] === d[i - 1][j - 1] + (H[i - 1] === W[j - 1] ? 0 : 1)) {
        want[j - 1].ok = H[i - 1] === W[j - 1];
        i -= 1;
        j -= 1;
      } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) i -= 1;
      else { want[j - 1].ok = false; j -= 1; }
    }
    if (want.every(function (t) { return t.ok; })) return "";
    // Most of what was heard fits no part of the line: that was another line (or noise), so
    // there is no part to point at. A right first half ("だいがくで" of a longer line) still gets one.
    const fit = want.filter(function (t) { return t.ok; }).length;
    if (fit < 2 || fit * 2 < H.length) return "";
    toks.forEach(function (t) { if (t.group >= 0 && t.mora && !t.ok) groups[t.group].miss = true; });
    const missAt = toks.map(function (t) { return t.group >= 0 ? !!groups[t.group].miss : t.mora && !t.ok; });
    // A space or mark between two missed parts stays inside one bracket.
    toks.forEach(function (t, i) {
      if (t.mora || t.group >= 0) return;
      let a = i - 1;
      let b = i + 1;
      while (a >= 0 && !toks[a].mora && toks[a].group < 0) a -= 1;
      while (b < toks.length && !toks[b].mora && toks[b].group < 0) b += 1;
      missAt[i] = a >= 0 && b < toks.length && missAt[a] && missAt[b];
    });
    let out = "";
    let open = false;
    toks.forEach(function (t, i) {
      const g = t.group >= 0 ? groups[t.group] : null;
      const miss = missAt[i];
      if (miss && !open) { out += "［"; open = true; }
      if (!miss && open) { out += "］"; open = false; }
      if (!g) out += t.text;
      else if (!toks[i - 1] || toks[i - 1].group !== t.group) out += g.miss ? g.kanji + "（" + g.kana + "）" : g.kanji;
    });
    if (open) out += "］";
    return out;
  }

  const api = {
    kanaForm: kanaForm, units: units, heardUnits: heardUnits, editScore: editScore, pass: pass, score: score, segment: segment,
    plain: plain, kanaText: kanaText, missHint: missHint, tidy: tidy,
    READINGS: READINGS
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window === "undefined" || typeof location === "undefined") return;

  // --- Study switch --------------------------------------------------------------------
  const STUDY_KEY = "rjca-language-hell-study";
  function active() {
    try {
      if (typeof window.LANGUAGE_HELL_STUDY === "function") return window.LANGUAGE_HELL_STUDY() === "ja";
      return localStorage.getItem(STUDY_KEY) === "ja";
    } catch (err) { return false; }
  }
  api.active = active;

  // --- Japanese recognizer -------------------------------------------------------------
  const PARAM = new URLSearchParams(location.search).get("asr");
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let useWeb = !!SR && PARAM !== "vosk";
  const useVosk = PARAM !== "web";
  const VOSK_LIB = "https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js";
  // Subresource Integrity: the browser refuses the file if the CDN ever serves different bytes.
  const VOSK_SRI = "sha384-nqyY8clHf93uBYFkgkACShMTuvE3U57yXSJaf0Ws+XgzcoUe6OB/1BiOfHqKOWeg";
  const VOSK_MODEL = "/assets/models/vosk-model-small-ja-0.22.tar.gz";
  const VOSK_WORDS = "/assets/models/vosk-model-small-ja-0.22.kana.txt";
  const MAX_SECONDS = 8;
  const TAIL_MS = 350;
  const FINAL_MS = 4000;

  let voskModel = null;
  let voskLoad = null;
  let voskFail = false;
  let wordSet = null;
  let aliasOf = {};
  const hasWord = function (w) { return !!wordSet && wordSet.has(w); };
  const aliasWord = function (w) { return aliasOf[w] || ""; };

  function loadVosk(onProgress) {
    if (!useVosk || voskFail) return Promise.resolve(null);
    if (voskModel) return Promise.resolve(voskModel);
    if (voskLoad) return voskLoad;
    const lib = new Promise(function (resolve, reject) {
      if (window.Vosk) { resolve(); return; }
      const tag = document.createElement("script");
      tag.src = VOSK_LIB;
      tag.integrity = VOSK_SRI;
      tag.crossOrigin = "anonymous";
      tag.onload = resolve;
      tag.onerror = function () { reject(new Error("vosk library")); };
      document.head.appendChild(tag);
    });
    const words = fetch(VOSK_WORDS).then(function (r) {
      if (!r.ok) throw new Error("vosk words " + r.status);
      return r.text();
    }).then(function (txt) {
      const list = txt.split("\n").filter(Boolean);
      wordSet = new Set(list.filter(function (w) { return w.indexOf("=") < 0; }));
      list.forEach(function (w) {
        const i = w.indexOf("=");
        if (i > 0) aliasOf[w.slice(i + 1)] = w.slice(0, i);
      });
    });
    if (onProgress) onProgress(0);
    // The model files are not in git (like the English model): a site without them answers 404.
    const model = fetch(VOSK_MODEL, { method: "HEAD" }).then(function (r) {
      if (!r.ok) throw new Error("vosk model " + r.status);
    });
    voskLoad = Promise.all([lib, words, model]).then(function () {
      return window.Vosk.createModel(VOSK_MODEL);
    }).then(function (m) {
      voskModel = m;
      if (onProgress) onProgress(1);
      return m;
    }, function (err) {
      voskFail = true;
      voskLoad = null;
      api.missing = /\b404\b/.test(String(err && err.message));
      // With the browser recognizer the game still works; say once why it may hear less.
      if (api.missing && useWeb && api.onMissing) api.onMissing();
      return null;
    });
    return voskLoad;
  }

  // Each wanted line -> its grammar phrase (model words joined by spaces).
  // Every Japanese line of the game (window.LANGUAGE_HELL_DATA_JA), as decoys: given only
  // the lines in reach, Vosk forces any sentence onto one of them (こんばんは came back as
  // はじめまして in a play-test). With the other lines in its grammar too, a line out of reach
  // wins instead and the press is a miss.
  let decoyCache = null;
  function decoys() {
    if (decoyCache) return decoyCache;
    const out = [];
    (function walk(o) {
      if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === "object") {
        if (typeof o.ja === "string" && out.indexOf(o.ja) < 0) out.push(o.ja);
        Object.keys(o).forEach(function (k) { walk(o[k]); });
      }
    })(window.LANGUAGE_HELL_DATA_JA);
    decoyCache = out;
    return out;
  }
  function gramEntry(shown, decoy) {
    const words = segment(shown, hasWord, aliasWord);
    const kana = words.filter(function (w) { return w !== "[unk]"; });
    if (!kana.length) return null;
    return { line: shown, phrase: words.join(" "), key: kanaForm(kana.join("")), name: kana.length < words.length, decoy: decoy };
  }
  // Lines come as the game's goals (romaji); api.resolve (set by the game) gives the kana shown.
  function grammarOf(lines) {
    const out = [];
    const keys = {};
    lines.forEach(function (l) {
      const g = gramEntry(api.resolve ? api.resolve(l) : l, false);
      if (g && !keys[g.key]) { keys[g.key] = 1; out.push(g); }
    });
    if (!out.length) return out;
    decoys().forEach(function (l) {
      const g = gramEntry(l, true);
      if (g && !keys[g.key]) { keys[g.key] = 1; out.push(g); }
    });
    return out;
  }

  // What Vosk said, as one of the lines, or "". [unk] at the very start or end is dropped
  // (the Japanese model often hears the breath or silence before a line as one, tested on
  // 5 of 12 clips); an [unk] between words means the player said something else.
  function voskLine(segs, gram, timed, loudSec) {
    // Vosk's words must explain most of what was said: a 2 s sentence decoded as one short word
    // plus silence (はちじに いえを でます -> "あける") is no match. Offline, every right answer
    // covered at least half the loud time; those sentence mix-ups covered about 0.3.
    if (timed && timed.length && loudSec > 0.8 && wordSpan(timed) < 0.4 * loudSec) return "";
    const said = segs.join(" ").split(" ").filter(Boolean);
    while (said[0] === "[unk]") said.shift();
    while (said.length && said[said.length - 1] === "[unk]") said.pop();
    if (!said.length) return "";
    const unk = said.indexOf("[unk]") >= 0;
    const key = kanaForm(said.filter(function (w) { return w !== "[unk]"; }).join(""));
    // An [unk] inside is fine only where a line has the hero's name.
    const hit = gram.filter(function (g) { return g.key === key && (!unk || g.name); })[0];
    if (hit) return hit.decoy ? "" : hit.line;
    // One stray word at either edge (Vosk adds 少々 or は after a short line): the rest must be
    // exactly a line in reach. Runs only when the whole answer is no line, decoys included.
    const words = said.filter(function (w) { return w !== "[unk]"; });
    for (let a = 0; a <= 1; a += 1) {
      for (let b = 0; b <= 1; b += 1) {
        if (!a && !b) continue;
        const part = words.slice(a, words.length - b);
        if (part.length < 1 || part.length === words.length) continue;
        const k = kanaForm(part.join(""));
        const g = gram.filter(function (x) { return x.key === k; })[0];
        if (g && !g.decoy) return g.line;
      }
    }
    // Not exactly a line (a dropped or extra word, "ですか" for "です"): score the words with
    // the kana matcher. The best line must be in reach, pass, and beat every decoy.
    const heard = splitUnits(key);
    let best = null;
    let bestDecoy = 0;
    gram.forEach(function (g) {
      const sc = editScore(heard, units(g.line));
      if (g.decoy) bestDecoy = Math.max(bestDecoy, sc);
      else if (!best || sc > best.sc) best = { g: g, sc: sc };
    });
    if (!best || best.sc <= bestDecoy || !pass(best.sc, units(best.g.line))) return "";
    return best.g.line;
  }

  function newRecognizer(rate, gram) {
    const grammar = gram.map(function (g) { return g.phrase; });
    grammar.push("[unk]");
    const rec = new voskModel.KaldiRecognizer(rate, JSON.stringify(grammar));
    // Word timings: how long an [unk] at the edge lasted (an onset blip or a whole sentence).
    try { rec.setWords(true); } catch (err) { /* older vosk-browser: no timings */ }
    return rec;
  }

  // How long the press was loud: 4096-sample blocks whose level is at least a quarter of the
  // loudest block. Vosk's answer must explain most of that (a sentence decoded as one short word
  // plus silence is no match).
  function loudness() {
    const blocks = [];
    return {
      add: function (data, rate) {
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) sum += data[i] * data[i];
        blocks.push({ rms: Math.sqrt(sum / Math.max(1, data.length)), sec: data.length / rate });
      },
      seconds: function () {
        let peak = 0;
        blocks.forEach(function (b) { peak = Math.max(peak, b.rms); });
        if (!peak) return 0;
        return blocks.reduce(function (a, b) { return a + (b.rms >= peak / 4 ? b.sec : 0); }, 0);
      }
    };
  }
  // Seconds from the first to the last word Vosk heard (not [unk]).
  function wordSpan(words) {
    const w = (words || []).filter(function (x) { return x.word !== "[unk]"; });
    return w.length ? w[w.length - 1].end - w[0].start : 0;
  }

  function voskStart(track, gram) {
    if (!voskModel || !gram.length) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const rec = newRecognizer(ctx.sampleRate, gram);
    const v = { ctx: ctx, rec: rec, segs: [], words: [], waiters: [], loud: loudness() };
    rec.on("result", function (m) {
      if (v.dead) return; // a late answer must not leak into the next press
      const t = (m && m.result && m.result.text) || "";
      if (t) v.segs.push(t);
      if (m && m.result && m.result.result) v.words = v.words.concat(m.result.result);
      v.waiters.splice(0).forEach(function (w) { w(); });
    });
    const src = ctx.createMediaStreamSource(new MediaStream([track]));
    const node = ctx.createScriptProcessor(4096, 1, 1);
    node.onaudioprocess = function (e) {
      try { rec.acceptWaveform(e.inputBuffer); } catch (err) { /* recognizer gone */ }
      v.loud.add(e.inputBuffer.getChannelData(0), e.inputBuffer.sampleRate);
    };
    src.connect(node);
    node.connect(ctx.destination);
    v.src = src;
    v.node = node;
    if (ctx.state === "suspended") ctx.resume();
    return v;
  }

  async function voskStop(v, gram) {
    const done = new Promise(function (r) { v.waiters.push(r); });
    try { v.rec.retrieveFinalResult(); } catch (err) { /* ignore */ }
    // The final result usually comes in a few hundred ms; a big grammar can take longer.
    await Promise.race([done, new Promise(function (r) { setTimeout(r, FINAL_MS); })]);
    v.dead = true;
    try { v.node.disconnect(); v.src.disconnect(); } catch (err) { /* ignore */ }
    try { v.rec.remove(); } catch (err) { /* ignore */ }
    v.ctx.close();
    return voskLine(v.segs, gram, v.words, v.loud.seconds());
  }

  let web = null;
  function webStart(track) {
    return new Promise(function (resolve, reject) {
      const rec = new SR();
      rec.lang = "ja-JP";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      const st = { rec: rec, finals: [], interim: "", alts: [], conf: 0, error: "", started: false };
      st.ended = new Promise(function (done) { rec.onend = done; });
      rec.onstart = function () { st.started = true; resolve(st); };
      rec.onresult = function (e) {
        st.finals = [];
        st.interim = "";
        st.alts = [];
        for (let i = 0; i < e.results.length; i += 1) {
          const res = e.results[i];
          if (res.isFinal) st.finals.push(res[0].transcript);
          else st.interim += res[0].transcript;
        }
        if (e.results.length === 1 && e.results[0].isFinal) {
          for (let j = 0; j < e.results[0].length; j += 1) st.alts.push(e.results[0][j].transcript.trim());
          st.conf = e.results[0][0].confidence || 0;
        }
      };
      rec.onerror = function (e) {
        st.error = e.error || "error";
        if (st.error === "network" || st.error === "service-not-allowed" || st.error === "language-not-supported") useWeb = false;
        if (!st.started) reject(new Error(st.error));
      };
      try {
        if (track) {
          try { rec.start(track); } catch (err) { rec.start(); }
        } else rec.start();
      } catch (err) {
        reject(err);
      }
    });
  }
  async function webStop(st) {
    st.rec.stop();
    await st.ended;
    if (st.error && st.error !== "no-speech" && st.error !== "aborted") throw new Error(st.error);
    const text = (st.finals.join("") || st.interim).trim();
    return { text: text, alts: st.alts, conf: st.conf, engine: "web" };
  }

  let sess = null;
  let stopTimer = 0;

  async function start(onMax, track, lines) {
    if (sess) return;
    if (!voskModel) loadVosk();
    const want = [];
    (lines || []).forEach(function (l) { if (l && want.indexOf(l) < 0) want.push(l); });
    let mic = null;
    if (!track) {
      mic = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      track = mic.getAudioTracks()[0];
    }
    const gram = voskModel ? grammarOf(want) : [];
    const s = { mic: mic, gram: gram, vosk: voskStart(track, gram), web: null };
    sess = s;
    if (useWeb) {
      try { s.web = await webStart(track); } catch (err) { s.web = null; }
    }
    if (!s.vosk && !s.web) {
      sess = null;
      if (mic) mic.getTracks().forEach(function (tr) { tr.stop(); });
      throw new Error("no recognizer");
    }
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { if (sess === s && onMax) onMax(); }, MAX_SECONDS * 1000);
  }

  async function stop() {
    const s = sess;
    sess = null;
    clearTimeout(stopTimer);
    if (!s) return { text: "", alts: [], engine: "none", ms: 0 };
    const t0 = performance.now();
    await new Promise(function (r) { setTimeout(r, TAIL_MS); });
    let out = null;
    if (s.vosk) {
      const line = await voskStop(s.vosk, s.gram);
      if (line) {
        out = { text: line, alts: [], engine: "vosk" };
        // Vosk always picks one of its lines; the browser's answer (within 0.4 s) can overrule.
        if (s.web) {
          const second = await Promise.race([
            webStop(s.web).catch(function () { return null; }),
            new Promise(function (r) { setTimeout(function () { r(null); }, 400); })
          ]);
          if (second) out.web = { text: second.text, alts: second.alts, conf: second.conf };
          else { try { s.web.rec.abort(); } catch (err) { /* ignore */ } }
          s.web = null;
        }
      }
    }
    if (!out && s.web) {
      try { out = await webStop(s.web); } catch (err) { out = null; }
    }
    if (s.mic) s.mic.getTracks().forEach(function (tr) { tr.stop(); });
    out = out || { text: "", alts: [], engine: s.vosk ? "vosk" : "web" };
    // What Vosk heard, word by word (for play-tests and the debug overlay).
    if (s.vosk) out.voskRaw = s.vosk.segs.join(" | ");
    out.ms = Math.round(performance.now() - t0);
    return out;
  }

  // Test helper: run an audio file through Vosk with the given lines (no microphone, no
  // playback). Returns { text: the line Vosk chose or "", raw: Vosk's words }.
  async function voskFile(url, lines) {
    await loadVosk();
    if (!voskModel) throw new Error("vosk not loaded");
    const buf = await (await fetch(url)).arrayBuffer();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const audio = await ctx.decodeAudioData(buf);
    ctx.close();
    const gram = grammarOf(lines);
    const rec = newRecognizer(audio.sampleRate, gram);
    const segs = [];
    let words = [];
    const loud = loudness();
    let final = false;
    let finish = null;
    const done = new Promise(function (resolve) { finish = resolve; });
    rec.on("result", function (m) {
      const t = (m && m.result && m.result.text) || "";
      if (t) segs.push(t);
      if (m && m.result && m.result.result) words = words.concat(m.result.result);
      if (final) finish();
    });
    // Fed in 4096-sample blocks like the microphone path (one big buffer loses the start of
    // 48 kHz clips), then half a second of silence, like a released key.
    const data = audio.getChannelData(0);
    const total = data.length + Math.round(audio.sampleRate / 2);
    for (let i = 0; i < total; i += 4096) {
      const n = Math.min(4096, total - i);
      const blk = new AudioBuffer({ length: n, sampleRate: audio.sampleRate, numberOfChannels: 1 });
      if (i < data.length) blk.copyToChannel(data.subarray(i, Math.min(data.length, i + n)), 0);
      loud.add(blk.getChannelData(0), audio.sampleRate);
      rec.acceptWaveform(blk);
    }
    const t0 = performance.now();
    final = true;
    rec.retrieveFinalResult();
    await Promise.race([done, new Promise(function (r) { setTimeout(r, 10000); })]);
    const finalMs = Math.round(performance.now() - t0);
    try { rec.remove(); } catch (err) { /* ignore */ }
    const loudSec = loud.seconds();
    return { text: voskLine(segs, gram, words, loudSec), raw: segs.join(" | "), words: words, loudSec: loudSec, span: wordSpan(words), finalMs: finalMs, grammar: gram.length };
  }

  // --- Hands-free in Japanese ------------------------------------------------------------
  // Same shape as the English engine's (no key, Vosk only, nothing sent anywhere). The English
  // engine keeps the microphone open (warm); a voice detector here, on that same track, starts a
  // Japanese Vosk recognizer for the lines in reach with the sound just before the voice, and the
  // utterance ends after HANDS_END_MS of quiet. Before this, hands-free with study=ja went to the
  // English engine, which listened for Japanese lines with the English model and missed them.
  const HANDS_END_MS = 700;
  const HANDS_PREROLL_MS = 450;
  const HCHUNK = 2048; // ~43 ms at 48 kHz
  let hands = null; // the listening pipeline: { track, ctx, src, node, rate, ring, ringAt, floor, run, sinceVoice, chunkMs }
  let handsCb = null;
  let handsWant = [];
  let handsGram = null;
  let hushUntil = 0;
  let hs = null; // the utterance being heard: { rec, gram, segs, words, loud, t0, ending }

  function handsOpen(track) {
    if (hands && hands.track === track && track.readyState === "live") return;
    handsClose();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const h = {
      track: track, ctx: ctx, rate: ctx.sampleRate,
      ring: new Float32Array(Math.ceil(ctx.sampleRate * HANDS_PREROLL_MS / 1000 / HCHUNK + 1) * HCHUNK), ringAt: 0,
      floor: 0.01, run: 0, sinceVoice: 1e9, chunkMs: HCHUNK / ctx.sampleRate * 1000
    };
    h.src = ctx.createMediaStreamSource(new MediaStream([track]));
    h.node = ctx.createScriptProcessor(HCHUNK, 1, 1);
    h.node.onaudioprocess = function (e) { handsChunk(h, e.inputBuffer.getChannelData(0)); };
    h.src.connect(h.node);
    h.node.connect(ctx.destination);
    if (ctx.state === "suspended") ctx.resume();
    hands = h;
  }
  function handsClose() {
    handsDrop();
    const h = hands;
    hands = null;
    if (!h) return;
    try { h.node.disconnect(); h.src.disconnect(); } catch (err) { /* ignore */ }
    try { h.ctx.close(); } catch (err) { /* ignore */ }
  }
  // The voice detector of the English engine: the floor follows the quietest recent sound (fast
  // down, slow up), and voice is anything ~10 dB above it.
  function handsChunk(h, data) {
    if (hands !== h) return;
    let p = 0;
    for (let i = 0; i < data.length; i += 1) p += data[i] * data[i];
    const rms = Math.sqrt(p / data.length);
    h.floor = rms < h.floor ? h.floor * 0.6 + rms * 0.4 : Math.min(h.floor * 1.003, 0.05);
    const loud = rms > Math.max(h.floor * 3.2, 0.004);
    h.run = loud ? h.run + 1 : 0;
    if (loud) h.sinceVoice = 0;
    else h.sinceVoice += h.chunkMs;
    h.ring.set(data, h.ringAt);
    h.ringAt = (h.ringAt + data.length) % h.ring.length;
    const u = hs;
    if (u && !u.ending) {
      handsFeed(u, data, h.rate);
      if (handsCb && handsCb.update) {
        handsCb.update({ vosk: "", web: "", voiced: true, silentMs: h.sinceVoice, handsFree: true });
      }
      if (h.sinceVoice >= HANDS_END_MS || performance.now() - u.t0 > MAX_SECONDS * 1000) handsEnd(u);
      return;
    }
    if (!u && h.run >= 2 && performance.now() > hushUntil) handsBegin(h);
  }
  function handsFeed(u, data, rate) {
    try { u.rec.acceptWaveformFloat(data, rate); } catch (err) { /* recognizer gone */ }
    u.loud.add(data, rate);
  }
  function handsBegin(h) {
    if (!voskModel || !handsWant.length) return;
    if (!handsGram) handsGram = grammarOf(handsWant);
    if (!handsGram.length) return;
    let rec;
    try { rec = newRecognizer(h.rate, handsGram); } catch (err) { return; }
    const u = { rec: rec, gram: handsGram, segs: [], words: [], loud: loudness(), t0: performance.now(), ending: false, waiters: [] };
    rec.on("result", function (m) {
      if (hs !== u) return; // a dropped utterance must not leak into the next one
      const t = (m && m.result && m.result.text) || "";
      if (t) u.segs.push(t);
      if (m && m.result && m.result.result) u.words = u.words.concat(m.result.result);
      u.waiters.splice(0).forEach(function (w) { w(); });
    });
    hs = u;
    // The sound just before the detector fired (the start of the first mora).
    const n = h.ring.length;
    const pre = new Float32Array(n);
    for (let i = 0; i < n; i += 1) pre[i] = h.ring[(h.ringAt + i) % n];
    for (let i = 0; i < n; i += HCHUNK) handsFeed(u, pre.subarray(i, i + HCHUNK), h.rate);
  }
  async function handsEnd(u) {
    if (hs !== u || u.ending) return;
    u.ending = true;
    const t0 = performance.now();
    const done = new Promise(function (r) { u.waiters.push(r); });
    try { u.rec.retrieveFinalResult(); } catch (err) { /* ignore */ }
    await Promise.race([done, new Promise(function (r) { setTimeout(r, FINAL_MS); })]);
    if (hs !== u) return; // hushed or switched off meanwhile
    hs = null;
    try { u.rec.remove(); } catch (err) { /* ignore */ }
    const line = voskLine(u.segs, u.gram, u.words, u.loud.seconds());
    const out = { text: line, alts: [], engine: "vosk", handsFree: true, raw: u.segs.join(" | "), ms: Math.round(performance.now() - t0) };
    if (handsCb && handsCb.done) handsCb.done(out);
  }
  // End the utterance without an answer.
  function handsDrop() {
    const u = hs;
    hs = null;
    if (u) { try { u.rec.remove(); } catch (err) { /* ignore */ } }
  }
  function handsPrepare(lines) {
    const want = [];
    (lines || []).forEach(function (l) { if (l && want.indexOf(l) < 0) want.push(l); });
    if (want.join("\n") !== handsWant.join("\n")) {
      handsWant = want;
      handsGram = null;
    }
  }
  function handsFree(on, cb) {
    // The English engine must not listen for these lines with its own model.
    if (EN_RAW && EN_RAW.handsFree) EN_RAW.handsFree(false);
    if (!on || !useVosk || voskFail) {
      handsCb = null;
      handsClose();
      return false;
    }
    handsCb = cb || null;
    if (!voskModel) loadVosk();
    const track = EN_RAW && EN_RAW.micTrack ? EN_RAW.micTrack() : null;
    if (track && track.readyState === "live") handsOpen(track);
    else handsClose(); // the microphone is not open yet: next time
    return true;
  }
  const EN_RAW = root.LANGUAGE_HELL_SPEAK || null;

  Object.assign(api, {
    model: VOSK_MODEL,
    engine: function () {
      return [voskModel ? "vosk-ja" : "", useWeb ? "web-ja" : ""].filter(Boolean).join("+") || "loading";
    },
    // The browser recognizer answers at once; Vosk joins when downloaded. Without one, wait for Vosk.
    load: function (onProgress) {
      const v = loadVosk(onProgress);
      if (useWeb) return Promise.resolve();
      return v.then(function (m) {
        if (m) return;
        const err = new Error("no japanese recognizer");
        err.code = api.missing ? "ja-missing" : "ja-failed";
        throw err;
      });
    },
    // The game only calls load() when not ready, and the browser recognizer is ready at once,
    // so asking also starts the Vosk download in the background.
    isReady: function () {
      if (!voskModel) loadVosk();
      return useWeb || !!voskModel;
    },
    isListening: function () { return !!sess; },
    supported: function () {
      return !!SR || !!(window.AudioContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    },
    start: start,
    stop: stop,
    voskFile: voskFile,
    // Hands-free (see above): the game calls these through the routed LANGUAGE_HELL_SPEAK.
    handsFree: handsFree,
    canHandsFree: function () { return useVosk && !voskFail; },
    hush: function (ms) {
      hushUntil = Math.max(hushUntil, performance.now() + ms);
      handsDrop();
    },
    finish: handsDrop,
    prepare: function (lines) {
      handsPrepare(lines);
      // Nothing for the English engine to build for Japanese lines.
      if (EN_RAW && EN_RAW.prepare) EN_RAW.prepare([]);
    },
    grammarOf: function (lines) { return loadVosk().then(function () { return grammarOf(lines); }); }
  });
  root.LANGUAGE_HELL_SPEAK_JA = api;

  // --- Route the game's Speak calls by study --------------------------------------------
  const EN = root.LANGUAGE_HELL_SPEAK;
  if (!EN || typeof Proxy === "undefined") return;
  const CORE = ["model", "engine", "load", "isReady", "isListening", "supported", "start", "stop",
    "handsFree", "canHandsFree", "hush", "finish", "prepare"];
  root.LANGUAGE_HELL_SPEAK = new Proxy(EN, {
    get: function (target, key) {
      // Study switched to English: the Japanese hands-free listener stops.
      if (key === "handsFree" && hands && !active()) { handsCb = null; handsClose(); }
      // A Japanese session still listening finishes in Japanese even if the study changed.
      if (CORE.indexOf(key) >= 0 && (sess || active())) return api[key];
      return target[key];
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
