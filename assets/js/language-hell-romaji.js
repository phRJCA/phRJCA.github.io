/* Language Hell: romaji -> kana matcher for the "Learn Japanese" study mode.
 * Pure functions, no DOM. Exposed as window.LANGUAGE_HELL_ROMAJI (also module.exports).
 *
 * A kana line is split into units (one kana, a kana + small kana, っ + the next unit,
 * a long-vowel mark, an ASCII letter, or punctuation/space that is skipped). Each unit has
 * a list of accepted spellings (Hepburn, Kunrei, x/l small kana). The matcher walks the
 * typed letters over the units, trying every spelling, so "shi"/"si", "nn"/"n" and
 * "kka"/"xtuka" all work.
 *
 *   matchPrefix(line, typed) -> { ok, complete, doneKana, nextKana, restKana, pendingRomaji, units }
 *   isComplete(line, typed)  -> boolean
 *   toRomaji(line)           -> canonical Hepburn ("konnichiha", spaces kept, ー as "-")
 *   clipSlug(line)           -> file-name slug of toRomaji (ー -> vowel, spaces -> "-")
 *   hintRomaji(line)         -> toRomaji with no spaces (what to type)
 */
(function (root) {
  "use strict";

  // Hiragana base spellings; the first one is canonical (Hepburn).
  const BASE = {
    "あ": ["a"], "い": ["i", "yi"], "う": ["u", "wu", "whu"], "え": ["e"], "お": ["o"],
    "か": ["ka", "ca"], "き": ["ki"], "く": ["ku", "cu", "qu"], "け": ["ke"], "こ": ["ko", "co"],
    "が": ["ga"], "ぎ": ["gi"], "ぐ": ["gu"], "げ": ["ge"], "ご": ["go"],
    "さ": ["sa"], "し": ["shi", "si", "ci"], "す": ["su"], "せ": ["se", "ce"], "そ": ["so"],
    "ざ": ["za"], "じ": ["ji", "zi"], "ず": ["zu"], "ぜ": ["ze"], "ぞ": ["zo"],
    "た": ["ta"], "ち": ["chi", "ti"], "つ": ["tsu", "tu"], "て": ["te"], "と": ["to"],
    "だ": ["da"], "ぢ": ["ji", "di", "zi"], "づ": ["zu", "du"], "で": ["de"], "ど": ["do"],
    "な": ["na"], "に": ["ni"], "ぬ": ["nu"], "ね": ["ne"], "の": ["no"],
    "は": ["ha"], "ひ": ["hi"], "ふ": ["fu", "hu"], "へ": ["he"], "ほ": ["ho"],
    "ば": ["ba"], "び": ["bi"], "ぶ": ["bu"], "べ": ["be"], "ぼ": ["bo"],
    "ぱ": ["pa"], "ぴ": ["pi"], "ぷ": ["pu"], "ぺ": ["pe"], "ぽ": ["po"],
    "ま": ["ma"], "み": ["mi"], "む": ["mu"], "め": ["me"], "も": ["mo"],
    "や": ["ya"], "ゆ": ["yu"], "よ": ["yo"],
    "ら": ["ra"], "り": ["ri"], "る": ["ru"], "れ": ["re"], "ろ": ["ro"],
    "わ": ["wa"], "ゐ": ["wi"], "ゑ": ["we"], "を": ["wo", "o"],
    "ゔ": ["vu"],
    // Small kana typed alone.
    "ぁ": ["xa", "la"], "ぃ": ["xi", "li", "xyi", "lyi"], "ぅ": ["xu", "lu"], "ぇ": ["xe", "le", "xye", "lye"], "ぉ": ["xo", "lo"],
    "ゃ": ["xya", "lya"], "ゅ": ["xyu", "lyu"], "ょ": ["xyo", "lyo"], "ゎ": ["xwa", "lwa"],
    "っ": ["xtsu", "xtu", "ltsu", "ltu"],
    "ゕ": ["xka", "lka"], "ゖ": ["xke", "lke"]
  };

  // Kana + small kana pairs with their own spellings (first = canonical).
  const COMBO = {
    "きゃ": ["kya"], "きゅ": ["kyu"], "きょ": ["kyo"], "きぇ": ["kye"], "きぃ": ["kyi"],
    "ぎゃ": ["gya"], "ぎゅ": ["gyu"], "ぎょ": ["gyo"], "ぎぇ": ["gye"], "ぎぃ": ["gyi"],
    "しゃ": ["sha", "sya"], "しゅ": ["shu", "syu"], "しょ": ["sho", "syo"], "しぇ": ["she", "sye"], "しぃ": ["syi"],
    "じゃ": ["ja", "zya", "jya"], "じゅ": ["ju", "zyu", "jyu"], "じょ": ["jo", "zyo", "jyo"], "じぇ": ["je", "zye", "jye"], "じぃ": ["zyi", "jyi"],
    "ちゃ": ["cha", "tya", "cya"], "ちゅ": ["chu", "tyu", "cyu"], "ちょ": ["cho", "tyo", "cyo"], "ちぇ": ["che", "tye", "cye"], "ちぃ": ["tyi", "cyi"],
    "ぢゃ": ["ja", "zya", "dya"], "ぢゅ": ["ju", "zyu", "dyu"], "ぢょ": ["jo", "zyo", "dyo"], "ぢぇ": ["dye"], "ぢぃ": ["dyi"],
    "にゃ": ["nya"], "にゅ": ["nyu"], "にょ": ["nyo"], "にぇ": ["nye"], "にぃ": ["nyi"],
    "ひゃ": ["hya"], "ひゅ": ["hyu"], "ひょ": ["hyo"], "ひぇ": ["hye"], "ひぃ": ["hyi"],
    "びゃ": ["bya"], "びゅ": ["byu"], "びょ": ["byo"], "びぇ": ["bye"], "びぃ": ["byi"],
    "ぴゃ": ["pya"], "ぴゅ": ["pyu"], "ぴょ": ["pyo"], "ぴぇ": ["pye"], "ぴぃ": ["pyi"],
    "みゃ": ["mya"], "みゅ": ["myu"], "みょ": ["myo"], "みぇ": ["mye"], "みぃ": ["myi"],
    "りゃ": ["rya"], "りゅ": ["ryu"], "りょ": ["ryo"], "りぇ": ["rye"], "りぃ": ["ryi"],
    // Loanword sounds (mostly katakana; the same pairs in hiragana work too).
    "ふぁ": ["fa"], "ふぃ": ["fi"], "ふぇ": ["fe"], "ふぉ": ["fo"], "ふゅ": ["fyu"],
    "てぃ": ["ti", "thi"], "てゅ": ["tyu", "thu"], "でぃ": ["di", "dhi"], "でゅ": ["dyu", "dhu"],
    "とぅ": ["tu", "twu"], "どぅ": ["du", "dwu"],
    "うぃ": ["wi"], "うぇ": ["we"], "うぉ": ["wo", "who"],
    "ゔぁ": ["va"], "ゔぃ": ["vi"], "ゔぇ": ["ve"], "ゔぉ": ["vo"], "ゔゅ": ["vyu"],
    "つぁ": ["tsa"], "つぃ": ["tsi"], "つぇ": ["tse"], "つぉ": ["tso"],
    "くぁ": ["kwa", "qa"], "ぐぁ": ["gwa"], "すぃ": ["si", "swi"], "ずぃ": ["zi", "zwi"],
    "いぇ": ["ye"]
  };

  const SMALL = "ぁぃぅぇぉゃゅょゎ";
  const LONG = "ー";
  const VOWELS = "aiueo";

  function toHira(ch) {
    const c = ch.charCodeAt(0);
    // Katakana ァ..ヶ -> hiragana ぁ..ゖ
    if (c >= 0x30a1 && c <= 0x30f6) return String.fromCharCode(c - 0x60);
    return ch;
  }
  function isKana(ch) {
    const c = ch.charCodeAt(0);
    return (c >= 0x3041 && c <= 0x3096) || (c >= 0x30a1 && c <= 0x30fa) || ch === LONG;
  }
  function isAsciiLetter(ch) { return /^[A-Za-z]$/.test(ch); }

  // Split a line into units: { text, start, end, kind, spell: [] }
  // kind: "kana" | "sokuon" (っ + next) | "n" (ん) | "long" | "ascii" | "skip" | "unknown"
  // Labels ask about the same few lines every frame, so units are cached per line
  // (treat the returned units as read-only).
  const tokenCache = new Map();
  function tokenize(line) {
    const key = String(line || "");
    let units = tokenCache.get(key);
    if (!units) {
      if (tokenCache.size > 400) tokenCache.clear();
      units = key.indexOf("[") >= 0 ? tokenizeRuby(key) : tokenizeRaw(key);
      if (!units.display) units.display = key;
      tokenCache.set(key, units);
    }
    return units;
  }

  // Kanji with a kana reading: 日本[にほん]. The reading is what gets typed; the label shows
  // the kanji, and a word only turns "done" once its whole reading is typed.
  const RUBY = /([\u3400-\u9fff\uf900-\ufaff々〆]+)\[([^\]]+)\]/g;
  function tokenizeRuby(line) {
    let display = "";
    let reading = "";
    const map = [];
    let last = 0;
    let g = 0;
    function plain(text) {
      for (let i = 0; i < text.length; i += 1) {
        map.push({ ds: display.length, de: display.length + 1, g: null });
        display += text.charAt(i);
        reading += text.charAt(i);
      }
    }
    line.replace(RUBY, function (all, base, kana, at) {
      plain(line.slice(last, at));
      const ds = display.length;
      display += base;
      for (let i = 0; i < kana.length; i += 1) map.push({ ds: ds, de: ds + base.length, g: g });
      reading += kana;
      g += 1;
      last = at + all.length;
      return all;
    });
    plain(line.slice(last));
    const units = tokenizeRaw(reading).map(function (u) {
      const a = map[u.start];
      const b = map[u.end - 1];
      const out = Object.assign({}, u, { start: a.ds, end: b.de, text: display.slice(a.ds, b.de) });
      out.group = b.g != null ? b.g : a.g;
      return out;
    });
    units.display = display;
    return units;
  }
  // The text a line shows: readings dropped (日本[にほん] -> 日本).
  function displayText(line) {
    return tokenize(line).display;
  }
  // The kana a line is typed as (日本[にほん] -> にほん).
  function readingText(line) {
    return String(line || "").replace(RUBY, "$2");
  }
  function tokenizeRaw(line) {
    const s = String(line || "");
    const raw = [];
    let i = 0;
    while (i < s.length) {
      const ch = s.charAt(i);
      const h = toHira(ch);
      if (h === "ん") { raw.push({ text: ch, start: i, end: i + 1, kind: "n" }); i += 1; continue; }
      if (ch === LONG) { raw.push({ text: ch, start: i, end: i + 1, kind: "long", spell: ["-"] }); i += 1; continue; }
      if (h === "っ") { raw.push({ text: ch, start: i, end: i + 1, kind: "tsu" }); i += 1; continue; }
      if (isKana(ch)) {
        const nx = s.charAt(i + 1);
        const pair = h + toHira(nx);
        if (nx && SMALL.indexOf(toHira(nx)) >= 0 && BASE[h] && SMALL.indexOf(h) < 0) {
          const spell = [];
          const add = function (x) { if (spell.indexOf(x) < 0) spell.push(x); };
          (COMBO[pair] || []).forEach(add);
          BASE[h].forEach(function (a) { BASE[toHira(nx)].forEach(function (b) { add(a + b); }); });
          raw.push({ text: s.slice(i, i + 2), start: i, end: i + 2, kind: "kana", spell: spell, canon: COMBO[pair] ? COMBO[pair][0] : spell[0] });
          i += 2;
          continue;
        }
        if (BASE[h]) {
          raw.push({ text: ch, start: i, end: i + 1, kind: "kana", spell: BASE[h].slice(), canon: BASE[h][0] });
        } else {
          raw.push({ text: ch, start: i, end: i + 1, kind: "unknown", spell: [] });
        }
        i += 1;
        continue;
      }
      if (isAsciiLetter(ch)) { raw.push({ text: ch, start: i, end: i + 1, kind: "ascii", spell: [ch.toLowerCase()], canon: ch.toLowerCase() }); i += 1; continue; }
      if (/[㐀-鿿豈-﫿]/.test(ch)) { raw.push({ text: ch, start: i, end: i + 1, kind: "unknown", spell: [] }); i += 1; continue; }
      // Spaces, digits, punctuation (、。！？「」 and ASCII) are skipped.
      raw.push({ text: ch, start: i, end: i + 1, kind: "skip", spell: [] });
      i += 1;
    }
    // Particles: hiragana は / へ at the end of a word (before a space, punctuation or the
    // end of the line) also take "wa" / "e", as learners hear them. "ha" / "he" stay canonical.
    for (let k = 0; k < raw.length; k += 1) {
      const u = raw[k];
      if (u.kind !== "kana" || (u.text !== "は" && u.text !== "へ")) continue;
      const nx = raw[k + 1];
      if (nx && nx.kind !== "skip") continue;
      u.particle = u.text === "は" ? "wa" : "e";
      u.spell = u.spell.concat([u.particle]);
    }
    // ー: "-" (canonical, as the data romaji spells it) or the vowel before it again, as learners
    // write long vowels: ラーメン "raamen", コーヒー "koohii", スーツ "suutsu".
    for (let k = 1; k < raw.length; k += 1) {
      const u = raw[k];
      if (u.kind !== "long") continue;
      const pv = raw[k - 1];
      const v = pv && (pv.kind === "kana" || pv.kind === "long") ? (pv.vowel || String(pv.canon || pv.spell[0] || "").slice(-1)) : "";
      if (VOWELS.indexOf(v) >= 0 && v) { u.vowel = v; u.spell = ["-", v]; u.canon = "-"; }
    }
    // っ joins the next typed unit: "kka", "tchi"/"cchi", or x/l small tsu + the unit.
    const units = [];
    for (let k = 0; k < raw.length; k += 1) {
      const u = raw[k];
      if (u.kind !== "tsu") { units.push(u); continue; }
      const nx = raw[k + 1];
      if (nx && (nx.kind === "kana" || nx.kind === "ascii")) {
        const spell = [];
        const add = function (x) { if (spell.indexOf(x) < 0) spell.push(x); };
        nx.spell.forEach(function (sp) {
          const c0 = sp.charAt(0);
          if (VOWELS.indexOf(c0) < 0 && c0 !== "n") {
            add(c0 + sp);
            if (sp.slice(0, 2) === "ch") add("t" + sp);
          }
        });
        BASE["っ"].forEach(function (x) { nx.spell.forEach(function (sp) { add(x + sp); }); });
        const c = nx.canon || nx.spell[0];
        const canon = c.slice(0, 2) === "ch" ? "t" + c : (VOWELS.indexOf(c.charAt(0)) < 0 && c.charAt(0) !== "n" ? c.charAt(0) + c : "xtsu" + c);
        units.push({ text: u.text + nx.text, start: u.start, end: nx.end, kind: "sokuon", spell: spell, canon: canon });
        k += 1;
      } else {
        units.push({ text: u.text, start: u.start, end: u.end, kind: "kana", spell: BASE["っ"].slice(), canon: "xtsu" });
      }
    }
    // ん: "nn", "n'" and "xn" always; a single "n" when the next kana is typed with a
    // consonant other than y (konnichiha, shinbun, honwo), or at the end of the line.
    for (let k = 0; k < units.length; k += 1) {
      const u = units[k];
      if (u.kind !== "n") continue;
      let m = k + 1;
      while (m < units.length && units[m].kind === "skip") m += 1;
      const nx = units[m];
      // A space or punctuation after ん ends the word, so a single n is enough there.
      const beforeVowel = !!nx && m === k + 1 && /^[aiueoy]/.test(nx.canon || nx.spell[0] || "");
      u.spell = ["n", "nn", "n'", "xn"];
      u.canon = beforeVowel ? "n'" : "n";
    }
    return units;
  }

  function clean(typed) {
    return String(typed || "").toLowerCase().replace(/\s+/g, "");
  }

  function skipForward(units, i) {
    while (i < units.length && units[i].kind === "skip") i += 1;
    return i;
  }

  // Best parse of typed over units: the most units completed, then the fewest pending letters.
  // needCons: the previous unit was ん typed as a single "n", so this one must start with
  // a consonant other than y (else "kinyoubi" would read as きんようび).
  function parse(units, typed) {
    const memo = {};
    function walk(i, j, needCons) {
      const key = i + ":" + j + ":" + (needCons ? 1 : 0);
      if (key in memo) return memo[key];
      let best = null;
      const ii = skipForward(units, i);
      if (j === typed.length) {
        best = { k: ii, pend: j, path: null };
      } else if (ii < units.length) {
        const rest = typed.slice(j);
        const u = units[ii];
        for (let s = 0; s < u.spell.length; s += 1) {
          const sp = u.spell[s];
          // ん + particle へ: "ne" (a single n, then the particle as said) is fine too.
          // ん + を: "no" (a single n, then を as "o") is fine too, as は/へ are.
          if (needCons && /^[aiueoy']/.test(sp) && !(u.particle === "e" && sp === "e") && !(u.text === "を" && sp === "o")) continue;
          let r = null;
          if (rest.length >= sp.length) {
            if (rest.slice(0, sp.length) === sp) {
              const wordEnd = ii + 1 < units.length && units[ii + 1].kind === "skip";
              const sub = walk(ii + 1, j + sp.length, u.kind === "n" && sp === "n" && !wordEnd);
              // path: where each typed unit started in the typed letters (for kanji words).
              if (sub) r = { k: sub.k, pend: sub.pend, path: { i: ii, j: j, next: sub.path } };
            }
          } else if (sp.slice(0, rest.length) === rest) {
            r = { k: ii, pend: j, path: null };
          }
          if (r && (!best || r.k > best.k || (r.k === best.k && r.pend > best.pend))) best = r;
        }
      }
      // A ' or - written in the line (a name: O'Neil, Ann-Marie) may be typed too.
      if (j < typed.length && (typed.charAt(j) === "'" || typed.charAt(j) === "-")) {
        for (let m = i; m < ii; m += 1) {
          if (units[m].text !== typed.charAt(j)) continue;
          const sub = walk(m + 1, j + 1, needCons);
          if (sub && (!best || sub.k > best.k || (sub.k === best.k && sub.pend > best.pend))) best = sub;
          break;
        }
      }
      memo[key] = best;
      return best;
    }
    return walk(0, 0, false);
  }

  function matchPrefix(line, typed) {
    const units = tokenize(String(line || ""));
    const s = units.display;
    const t = clean(typed);
    const r = parse(units, t);
    if (!r) {
      return { ok: false, complete: false, doneKana: "", nextKana: "", restKana: s, pendingRomaji: "", units: 0, typedUnits: 0 };
    }
    let k = r.k;
    let pend = r.pend;
    // Inside a kanji word: the word stays "next" until its whole reading is typed.
    const g = k < units.length ? units[k].group : null;
    if (g != null && k > 0 && units[k - 1].group === g) {
      while (k > 0 && units[k - 1].group === g) k -= 1;
      for (let p = r.path; p; p = p.next) {
        if (p.i === k) { pend = p.j; break; }
      }
    }
    // Skipped punctuation right after the last typed unit (or at the start) counts as done.
    const doneStr = k > 0 ? s.slice(0, units[k - 1].end) : "";
    const next = units[k];
    let nextEnd = next ? next.end : 0;
    if (next && next.group != null) {
      for (let m = k; m < units.length && units[m].group === next.group; m += 1) nextEnd = units[m].end;
    }
    return {
      ok: true,
      complete: r.k >= units.length && r.pend === t.length,
      doneKana: doneStr,
      nextKana: next ? s.slice(next.start, nextEnd) : "",
      restKana: next ? s.slice(nextEnd) : "",
      pendingRomaji: t.slice(pend),
      units: k,
      // Units typed in full, even inside a kanji word that still shows as next (romaji hints
      // count these: "gin" of 銀行[ぎんこう] is typed though 銀行 is not done).
      typedUnits: r.k
    };
  }

  function isComplete(line, typed) {
    return matchPrefix(line, typed).complete;
  }

  // opts.particles: spell word-final は / へ as said ("wa" / "e"), as the learner romaji in the data does.
  function toRomaji(line, opts) {
    return romajiOfUnits(tokenize(line), Infinity, opts && opts.particles);
  }
  // The canonical romaji of the part of a line already typed (whatever spelling was used),
  // as a prefix of toRomaji(line): lets a hint show how far the player is.
  function romajiDone(line, typed, opts) {
    const m = matchPrefix(line, typed);
    if (!m.ok || !m.typedUnits) return "";
    const full = toRomaji(line, opts);
    const part = romajiOfUnits(tokenize(line), m.typedUnits, opts && opts.particles);
    // Keep a trailing word break only if the full romaji has it there.
    return full.slice(0, part.length + (full.charAt(part.length) === " " ? 1 : 0));
  }
  function romajiOfUnits(units, count, particles) {
    let out = "";
    units.slice(0, count).forEach(function (u) {
      if (u.kind === "skip") {
        // Spaces and punctuation break words: "hai, soudesu" -> "hai soudesu".
        if (out && out.slice(-1) !== " ") out += " ";
        return;
      }
      if (u.kind === "unknown") return;
      out += (particles && u.particle) || u.canon || u.spell[0] || "";
    });
    return out.replace(/\s+/g, " ").trim();
  }

  // The letters a line is typed with, particles as said (konnichiwa, umi e), like the data romaji.
  function hintRomaji(line) {
    return toRomaji(line, { particles: true }).replace(/\s+/g, "");
  }

  function clipSlug(line) {
    let r = toRomaji(line).replace(/'/g, "");
    r = r.replace(/([aiueo])-/g, "$1$1").replace(/-/g, "");
    return r.replace(/[^a-z\s]/g, "").replace(/\s+/g, "-").replace(/^-+|-+$/g, "");
  }

  // Kana or kanji the matcher can't type (kanji, unknown marks); empty when the line is typeable.
  function untypeable(line) {
    return tokenize(line).filter(function (u) { return u.kind === "unknown"; }).map(function (u) { return u.text; });
  }

  // A line cut into display pieces for furigana: [{ text, reading, start, end }], where reading
  // is the kana of a kanji word (null for plain text) and start/end are display offsets.
  // 私[わたし]は 学生[がくせい]。 -> [私/わたし 0-1] [は  1-3] [学生/がくせい 3-5] [。 5-6]
  const segCache = new Map();
  function segments(line) {
    const key = String(line || "");
    let segs = segCache.get(key);
    if (segs) return segs;
    segs = [];
    let at = 0;
    let last = 0;
    const push = function (text, reading) {
      if (!text) return;
      segs.push({ text: text, reading: reading, start: at, end: at + text.length });
      at += text.length;
    };
    key.replace(RUBY, function (all, base, kana, pos) {
      push(key.slice(last, pos), null);
      push(base, kana);
      last = pos + all.length;
      return all;
    });
    push(key.slice(last), null);
    if (segCache.size > 2000) segCache.clear();
    segCache.set(key, segs);
    return segs;
  }
  function hasRuby(line) {
    return segments(line).some(function (sg) { return sg.reading; });
  }

  // A hit that knocks the player back drops the word being typed (English drops back to the last
  // space). Romaji has no spaces, so the words are the line's own: typed is cut back to where the
  // current word of the kana line started, or to the word before when the current one has nothing
  // typed yet. Returns the part of typed that is kept (a valid prefix of the line).
  function dropWord(line, typed) {
    const src = String(typed || "");
    const t = clean(src);
    const units = tokenize(String(line || ""));
    const r = parse(units, t);
    if (!r) return "";
    const wordStart = function (i) {
      return i === skipForward(units, 0) || (i > 0 && units[i - 1].kind === "skip");
    };
    let keep = 0;
    let lastI = -1;
    for (let p = r.path; p; p = p.next) {
      if (p.j < t.length && wordStart(p.i)) keep = Math.max(keep, p.j);
      lastI = p.i;
    }
    // Letters typed past the last whole unit: the next unit may start a word too.
    const nx = skipForward(units, lastI + 1);
    if (r.pend < t.length && nx < units.length && wordStart(nx)) keep = Math.max(keep, r.pend);
    // Map back to the typed text (clean() only drops spaces and lowers case).
    let n = 0;
    let i = 0;
    for (; i < src.length && n < keep; i += 1) if (!/\s/.test(src.charAt(i))) n += 1;
    return src.slice(0, i);
  }

  // Which one-time tip explains a wrong key, or "": typed is what was accepted so far, ch the key
  // that missed (optional). Keys are i18n names: tipNn (ん before a vowel or y), tipNnNa (ん before
  // な-row: "konichiwa"), tipTsu (small っ, until its doubled letter is typed), tipLong (ー), tipYa
  // (small ゃゅょ: "kiya"), tipOu / tipEi (long o / e written with う / い: "domo", "sensee"), tipNm
  // ("m" for ん: "shimbun"). Without ch (a stall), only the tips that need no key.
  function slipTip(line, typed, ch) {
    const t = clean(typed);
    // A kanji word stays "next" in matchPrefix until its whole reading is typed, so a slip inside
    // 学校[がっこう] (gakou) is read on the kana reading instead: same romaji, kana-level positions.
    const m = matchPrefix(hasRuby(line) ? readingText(line) : line, t);
    if (!m.ok) return "";
    const done = m.doneKana;
    const next = m.nextKana;
    const pend = m.pendingRomaji;
    const afterN = /[んン][^ぁ-んァ-ヶー]*$/.test(done) && /[^n]n$|^n$/.test(t);
    // The vowel of the last kana typed.
    const pv = pend ? "" : toRomaji(done).replace(/[^a-z]/g, "").slice(-1);
    const k = ch ? String(ch).toLowerCase() : "";
    if (afterN && /^[あいうえおやゆよアイウエオヤユヨ]/.test(next)) return "tipNn";
    if (afterN && /^[なにぬねのナニヌネノ]/.test(next)) return "tipNnNa";
    if (/^[っッ]/.test(next) && !/^([b-df-hj-np-tv-z])\1|^tc|^[xl]/.test(pend)) return "tipTsu";
    if (next === LONG) return "tipLong";
    if (/^[っッ]?[^っッ][ゃゅょャュョ]/.test(next)) return "tipYa";
    // ん is typed n even before b, m or p (しんぶん is shinbun): "m" is refused, so say why.
    if (k === "m" && !pend && /^[んン]/.test(next)) return "tipNm";
    // A long o or e left out: on the wrong key, or on a stall with no key (ありがとう typed arigato).
    if (next === "う" && pv === "o" && k !== "u") return "tipOu";
    // Not after て/で when the い starts いる / います / いた / いて / いない (あそんでいる, おしえて います):
    // that い is its own verb, not a long e.
    const teIru = /[てでテデ]\s*$/.test(done) && /^\s*[るまたてな]/.test(m.restKana);
    if (next === "い" && pv === "e" && k !== "i" && !teIru) return "tipEi";
    return "";
  }

  // Can typed (a prefix being built) still match line? Cheap wrapper for targeting.
  function accepts(line, typed) {
    return matchPrefix(line, typed).ok;
  }

  const API = {
    matchPrefix: matchPrefix,
    isComplete: isComplete,
    accepts: accepts,
    dropWord: dropWord,
    slipTip: slipTip,
    toRomaji: toRomaji,
    romajiDone: romajiDone,
    hintRomaji: hintRomaji,
    clipSlug: clipSlug,
    untypeable: untypeable,
    displayText: displayText,
    readingText: readingText,
    segments: segments,
    hasRuby: hasRuby,
    tokenize: tokenize
  };
  if (root) root.LANGUAGE_HELL_ROMAJI = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : this);
