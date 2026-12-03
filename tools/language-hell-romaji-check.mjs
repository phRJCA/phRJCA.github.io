#!/usr/bin/env node
// Unit checks for the romaji -> kana matcher (assets/js/language-hell-romaji.js).
// Run alone (node tools/language-hell-romaji-check.mjs) or through language-hell-check.mjs.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function loadRomaji() {
  const window = {};
  const f = path.join(ROOT, "assets", "js", "language-hell-romaji.js");
  vm.runInContext(fs.readFileSync(f, "utf8"), vm.createContext({ window }), { filename: f });
  return window.LANGUAGE_HELL_ROMAJI;
}

export function runRomajiChecks() {
  const R = loadRomaji();
  const failures = [];
  let checks = 0;
  const check = (ok, msg) => { checks += 1; if (!ok) failures.push(msg); };

  // [kana line, typed romaji that completes it]
  const complete = [
    ["こんにちは", "konnichiha"], ["こんにちは", "konnitiha"], ["こんにちは", "konnnitiha"],
    ["しんぶん", "shinbun"], ["しんぶん", "sinnbunn"], ["しんぶん", "shinbunn"],
    ["きんようび", "kin'youbi"], ["きんようび", "kinnyoubi"],
    ["ほんや", "honnya"], ["ほんや", "hon'ya"], ["げんいん", "gen'in"], ["げんいん", "genninn"],
    ["おんな", "onnna"], ["おんな", "onna"], ["みんな", "minna"], ["みんな", "minnna"], ["こんにちは", "konnnichiha"],
    ["がっこう", "gakkou"], ["がっこう", "gaxtukou"], ["がっこう", "galtsukou"],
    ["きって", "kitte"], ["まっちゃ", "matcha"], ["まっちゃ", "maccha"], ["まっちゃ", "mattya"],
    ["ざっし", "zasshi"], ["ざっし", "zassi"], ["いっぱい", "ippai"],
    ["しゃしん", "shashin"], ["しゃしん", "syasin"], ["しゃしん", "shixyashin"],
    ["ちゃ", "cha"], ["ちゃ", "tya"], ["ちゃ", "cya"], ["ちゃ", "chixya"],
    ["じゃあね", "jaane"], ["じゃあね", "zyaane"], ["じゃあね", "jyaane"],
    ["つくえ", "tsukue"], ["つくえ", "tukue"], ["ふじさん", "fujisan"], ["ふじさん", "huzisan"],
    ["ぢ", "di"], ["づ", "du"], ["づ", "zu"],
    ["わたしは ボブです。", "watashihabobudesu"], ["わたしは ボブです。", "watasihabobudesu"],
    ["がっこうへ いきます。", "gakkouheikimasu"], ["ほんを よみます。", "honwoyomimasu"],
    ["ほんを よみます。", "hon'oyomimasu"], ["ほんを よみます。", "honnoyomimasu"],
    ["おはよう ございます！", "ohayougozaimasu"], ["ええ、そうです。", "eesoudesu"],
    ["コーヒー", "ko-hi-"], ["ラーメン", "ra-men"], ["パーティー", "pa-ti-"], ["パーティー", "pa-thi-"],
    ["ファイル", "fairu"], ["フォーク", "fo-ku"], ["ヴァイオリン", "vaiorin"], ["ウェブ", "webu"],
    ["チェック", "chekku"], ["ジェット", "jetto"], ["シェフ", "shefu"], ["ディスク", "disuku"],
    ["ぁぃぅぇぉ", "xalixulexo"], ["ゃゅょ", "xyalyuxyo"], ["っ", "xtu"], ["っ", "ltsu"],
    ["ヵヶ", "xkalke"],
    ["ボブさん、こんにちは。", "bobusan,konnichiha"],
    ["「はい」", "hai"], ["はい？", "hai"], ["はい ", "hai"],
    ["ケン", "ken"], ["ケン", "kenn"], ["サンキュー", "sankyu-"],
    ["にゃ", "nya"], ["にゃ", "nixya"], ["んな", "nnna"],
    ["いってきます", "ittekimasu"], ["いってらっしゃい", "itterasshai"], ["いってらっしゃい", "itterassyai"],
    ["ちょっと", "chotto"], ["ちょっと", "tyotto"], ["きっぷ", "kippu"], ["ろっぴゃく", "roppyaku"],
    ["おねえさん", "oneesan"], ["おとうさん", "otousan"], ["せんせい", "sensei"], ["せんせい", "sennsei"],
    ["を", "o"], ["を", "wo"], ["へ", "he"], ["は", "ha"],
    // Word-final particles also take wa / e.
    ["こんにちは。", "konnichiwa"], ["わたしは ボブです。", "watashiwabobudesu"], ["がっこうへ いきます。", "gakkoueikimasu"],
    ["は", "wa"], ["へ", "e"], ["こんばんは", "konbanwa"],
    // ん at the end of a word (space or punctuation after it) takes a single n before a vowel.
    ["ごきげん いかがですか。", "gokigenikagadesuka"], ["みなさん、おはよう ございます。", "minasanohayougozaimasu"],
    ["ごきげん いかがですか。", "gokigennikagadesuka"]
  ];
  for (const [line, typed] of complete) {
    check(R.isComplete(line, typed.replace(/,/g, "")), `romaji: "${typed}" should complete "${line}"`);
    // Every prefix of a full spelling is a valid prefix.
    for (let i = 0; i <= typed.length; i += 1) {
      const p = typed.slice(0, i).replace(/,/g, "");
      check(R.matchPrefix(line, p).ok, `romaji: "${p}" should be a prefix of "${line}"`);
    }
  }

  // [kana line, typed romaji that must NOT be accepted as a prefix]
  const wrong = [
    ["こんにちは", "konich"], ["こんにちは", "kx"], ["しんぶん", "shimbun"], ["げんいん", "genin"], ["ほんや", "honya"],
    ["ほんや", "honya"], ["きんようび", "kinyoubi"], ["がっこう", "gakou"], ["きって", "kite"],
    ["コーヒー", "kohi"], ["コーヒー", "koho"], ["コーヒー", "kouh"], ["はい", "wai"], ["へや", "eya"], ["ハ", "wa"], ["はな", "wana"], ["つ", "tsa"],
    ["ちゃ", "chya"], ["しゃ", "shya"], ["ふ", "pu"], ["ん", "m"], ["あ", "b"], ["はい", "haii"]
  ];
  for (const [line, typed] of wrong) {
    check(!R.matchPrefix(line, typed).ok, `romaji: "${typed}" should be refused for "${line}"`);
  }

  // Not complete yet (a valid prefix only).
  const partial = [["こんにちは", "konnichih"], ["しんぶん", "shinbu"], ["きって", "kit"], ["ん", ""], ["がっこう", "gakko"]];
  for (const [line, typed] of partial) {
    check(R.matchPrefix(line, typed).ok && !R.isComplete(line, typed), `romaji: "${typed}" is only a prefix of "${line}"`);
  }
  // ん at the end takes a single n.
  check(R.isComplete("ほん", "hon"), `romaji: "hon" should complete ほん`);
  check(R.isComplete("ほん。", "hon"), `romaji: "hon" should complete ほん。`);

  // Done / next / rest split for the labels.
  const split = (line, typed) => { const m = R.matchPrefix(line, typed); return [m.doneKana, m.nextKana, m.restKana, m.pendingRomaji].join("|"); };
  const splits = [
    ["こんにちは", "", "|こ|んにちは|"],
    ["こんにちは", "k", "|こ|んにちは|k"],
    ["こんにちは", "ko", "こ|ん|にちは|"],
    ["こんにちは", "kon", "こん|に|ちは|"],
    ["こんにちは", "konn", "こん|に|ちは|"],
    ["こんにちは", "konni", "こんに|ち|は|"],
    ["がっこう", "gak", "が|っこ|う|k"],
    ["がっこう", "gakko", "がっこ|う||"],
    ["しゃしん", "sh", "|しゃ|しん|sh"],
    ["しゃしん", "sha", "しゃ|し|ん|"],
    ["はい、そうです。", "hai", "はい、|そ|うです。|"],
    ["「はい」", "", "「|は|い」|"],
    ["「はい」", "hai", "「はい」|||"],
    ["コーヒー", "ko", "コ|ー|ヒー|"],
    ["コーヒー", "ko-", "コー|ヒ|ー|"]
  ];
  for (const [line, typed, want] of splits) {
    const got = split(line, typed);
    check(got === want, `romaji: split of "${line}" after "${typed}" is ${got}, want ${want}`);
  }

  // Canonical Hepburn for hints and clip names.
  const canon = [
    ["こんにちは", "konnichiha"], ["しんぶん", "shinbun"], ["きんようび", "kin'youbi"],
    ["がっこう", "gakkou"], ["まっちゃ", "matcha"], ["しゃしん", "shashin"], ["じゃあね", "jaane"],
    ["ちず", "chizu"], ["つくえ", "tsukue"], ["ふじさん", "fujisan"], ["を", "wo"],
    ["わたしは ボブです。", "watashiha bobudesu"], ["コーヒー", "ko-hi-"], ["パーティー", "pa-ti-"],
    ["ファイル", "fairu"], ["ヴァイオリン", "vaiorin"], ["チェック", "chekku"], ["げんいん", "gen'in"],
    ["ごきげん いかがですか。", "gokigen ikagadesuka"]
  ];
  for (const [line, want] of canon) {
    check(R.toRomaji(line) === want, `romaji: toRomaji("${line}") is "${R.toRomaji(line)}", want "${want}"`);
    check(R.isComplete(line, R.hintRomaji(line)), `romaji: the hint for "${line}" must complete it`);
  }
  const slugs = [["わたしは ボブです。", "watashiha-bobudesu"], ["コーヒー", "koohii"], ["きんようび", "kinyoubi"], ["はい、そうです！", "hai-soudesu"]];
  for (const [line, want] of slugs) check(R.clipSlug(line) === want, `romaji: clipSlug("${line}") is "${R.clipSlug(line)}", want "${want}"`);
  check(R.untypeable("日本です").join("") === "日本", "romaji: kanji are reported as untypeable");
  // romajiDone: the canonical romaji of what is typed so far, a prefix of toRomaji.
  const dones = [
    ["こんにちは。", "konn", "kon"], ["こんにちは。", "konnitiwa", "konnichiha"], ["わたしは ボブです。", "watasiwa", "watashiha "],
    ["がっこう", "gak", "ga"], ["日本[にほん]から きました。", "niho", "niho"], ["銀行[ぎんこう]で 働[はたら]いて います。", "ginkoudeha", "ginkoude ha"], ["日本[にほん]から きました。", "nihonk", "nihon"], ["こんにちは。", "x", ""]
  ];
  for (const [line, typed, want] of dones) {
    const got = R.romajiDone(line, typed);
    check(got === want, `romaji: romajiDone("${line}", "${typed}") is "${got}", want "${want}"`);
    check(R.toRomaji(line).startsWith(got), `romaji: romajiDone of "${line}" is not a prefix of toRomaji`);
  }
  // Particles as said (opts.particles) and "ne" for ん + particle へ.
  check(R.toRomaji("わたしは がくせいです。", { particles: true }) === "watashiwa gakuseidesu", `romaji: particles gave "${R.toRomaji("わたしは がくせいです。", { particles: true })}"`);
  check(R.toRomaji("わたしは がくせいです。") === "watashiha gakuseidesu", "romaji: canonical toRomaji keeps ha");
  check(R.toRomaji("うみへ いきます。", { particles: true }) === "umie ikimasu", "romaji: particle he -> e");
  check(R.toRomaji("はな。", { particles: true }) === "hana", "romaji: は inside a word stays ha");
  for (const typed of ["byouineikimasu", "byouinheikimasu", "byouinnheikimasu", "byouinneikimasu"]) {
    check(R.isComplete("びょういんへ いきます。", typed), `romaji: "${typed}" should complete びょういんへ いきます。`);
  }
  for (const typed of ["honoyomimasu", "honwoyomimasu", "honnoyomimasu", "hon'oyomimasu"]) {
    check(R.isComplete("ほんを よみます。", typed), `romaji: "${typed}" should complete ほんを よみます。`);
  }
  check(R.isComplete("みずを ください。", "mizuokudasai"), "romaji: を as o");
  // ー: "-" or the vowel before it again; the hint keeps "-".
  for (const [kana, typed] of [["ラーメン", "ra-men"], ["ラーメン", "raamen"], ["コーヒー", "koohii"], ["コーヒー", "ko-hii"], ["スーツ", "suutsu"], ["レポート", "repooto"], ["タクシー", "takushii"], ["ジュース", "juusu"]]) {
    check(R.isComplete(kana, typed), `romaji: "${typed}" should complete "${kana}"`);
  }
  check(R.hintRomaji("コーヒー") === "ko-hi-", "romaji: the hint spells ー as -");
  // A ' or - in a name may be typed or skipped ("Your name is typed as it is").
  for (const typed of ["watashinonamaewaoneildesu", "watashinonamaewao'neildesu"]) check(R.isComplete("わたしの なまえは O'Neilです。", typed), `romaji: "${typed}" should complete the O'Neil line`);
  for (const typed of ["namaewaannmariedesu", "namaewaann-mariedesu"]) check(R.isComplete("なまえは Ann-Marieです。", typed), `romaji: "${typed}" should complete the Ann-Marie line`);
  check(!R.accepts("こんにちは", "'") && !R.accepts("わたしは", "wa-"), "romaji: ' and - are taken only where the line has them");
  check(!R.isComplete("ラーメン", "ramen") && !R.accepts("ラーメン", "rae"), "romaji: ー is not skipped and takes only its own vowel");
  check(R.accepts("びょういんで", "byouinde"), "romaji: single n before d still works");
  check(R.romajiDone("わたしは がくせいです。", "watashiha", { particles: true }) === "watashiwa ", `romaji: romajiDone particles gave "${R.romajiDone("わたしは がくせいです。", "watashiha", { particles: true })}"`);
  // Kanji with readings: 日本[にほん]. Typed by the reading, shown as kanji, done only as a whole word.
  const ruby = "日本[にほん]から きました。";
  check(R.untypeable(ruby).length === 0, "romaji: kanji with a reading are typeable");
  check(R.displayText(ruby) === "日本から きました。", `romaji: displayText(${ruby}) is "${R.displayText(ruby)}"`);
  {
    const segs = R.segments("私[わたし]は 学生[がくせい]です。");
    const got = segs.map((g) => `${g.text}/${g.reading || ""}/${g.start}-${g.end}`).join(" ");
    check(got === "私/わたし/0-1 は //1-3 学生/がくせい/3-5 です。//5-8",
      `romaji: segments gave "${got}"`);
    check(R.segments("こんにちは。").length === 1 && R.segments("こんにちは。")[0].reading === null, "romaji: segments of a kana line is one plain piece");
    check(R.hasRuby(ruby) && !R.hasRuby("にほん"), "romaji: hasRuby");
    const disp = segs.map((g) => g.text).join("");
    check(disp === R.displayText("私[わたし]は 学生[がくせい]です。"), "romaji: segments join to displayText");
  }
  check(R.readingText(ruby) === "にほんから きました。", `romaji: readingText(${ruby}) is "${R.readingText(ruby)}"`);
  check(R.toRomaji(ruby) === "nihonkara kimashita", `romaji: toRomaji(${ruby}) is "${R.toRomaji(ruby)}"`);
  for (const typed of ["nihonkarakimashita", "nihonnkarakimasita", "nihonkarakimashita"]) {
    check(R.isComplete(ruby, typed), `romaji: "${typed}" should complete ${ruby}`);
  }
  check(!R.matchPrefix(ruby, "nihom").ok, "romaji: wrong reading is refused");
  const rubySplits = [
    ["", "|日本|から きました。|"], ["niho", "|日本|から きました。|niho"], ["nihon", "日本|か|ら きました。|"],
    ["nihonkara", "日本から |き|ました。|"]
  ];
  for (const [typed, want] of rubySplits) {
    const m = R.matchPrefix(ruby, typed);
    const got = [m.doneKana, m.nextKana, m.restKana, m.pendingRomaji].join("|");
    check(got === want, `romaji: split of ${ruby} after "${typed}" is ${got}, want ${want}`);
  }
  const ruby2 = "わたしは 学生[がくせい]です。";
  check(R.isComplete(ruby2, "watashiwagakuseidesu"), `romaji: particle wa before a kanji word in ${ruby2}`);
  const m2 = R.matchPrefix(ruby2, "watashihagakuse");
  check(m2.doneKana === "わたしは " && m2.nextKana === "学生" && m2.pendingRomaji === "gakuse", `romaji: mid-word split of ${ruby2}: ${JSON.stringify(m2)}`);
  check(R.clipSlug("学校[がっこう]へ いきます。") === "gakkouhe-ikimasu", `romaji: clipSlug with kanji is "${R.clipSlug("学校[がっこう]へ いきます。")}"`);
  check(R.untypeable("にほんです。").length === 0, "romaji: kana lines are typeable");

  // slipTip: the tip for a wrong key [line, typed before the miss, key that missed, tip].
  const slips = [
    ["こんにちは。", "kon", "i", "tipNnNa"], ["きんようび", "kin", "y", "tipNn"], ["ほんや", "hon", "y", "tipNn"],
    ["きって", "kit", "e", "tipTsu"], ["いらっしゃいませ。", "irassh", "i", "tipYa"], ["いらっしゃいませ。", "irassha", "x", ""],
    ["きゃく", "ki", "y", "tipYa"], ["コーヒー", "ko", "h", "tipLong"], ["どうも。", "do", "m", "tipOu"],
    ["とうきょう", "to", "k", "tipOu"], ["せんせい。", "sense", "e", "tipEi"], ["せんせい。", "sense", "i", ""],
    ["ゆうき", "yu", "k", ""], ["こんにちは。", "konn", "a", ""], ["はい", "h", "o", ""],
    // Inside kanji words the tip reads the kana reading (gakou, sensee, nano).
    ["学校[がっこう]に 行[い]きます。", "gak", "o", "tipTsu"], ["学校[がっこう]に 行[い]きます。", "gakko", "n", "tipOu"],
    ["私[わたし]は 先生[せんせい]です。", "watashiwasense", "d", "tipEi"], ["何[なん]の お仕事[しごと]ですか。", "nan", "o", "tipNnNa"],
    ["病院[びょういん]で 働[はたら]いて います。", "byo", "i", "tipOu"],
    // "m" for ん stays refused, with its own tip.
    ["こんばんは。", "ko", "m", "tipNm"], ["しんぶん", "shi", "m", "tipNm"], ["こんばんは。", "kon", "m", ""],
    // A stall (no key) on a left-out long vowel.
    ["ありがとう。", "arigato", "", "tipOu"], ["せんせい", "sense", "", "tipEi"], ["ゆうき", "yu", "", ""],
    // て/で + いる (a verb, not a long e): no tipEi, on a key or a stall; a real long e still gets it.
    ["ねこが いぬと あそんでいる", "nekogainutoasonde", "r", ""], ["ねこが いぬと あそんでいる", "nekogainutoasonde", "", ""],
    ["英語[えいご]を おしえて います。", "eigowooshiete", "m", ""], ["せんせいです", "sense", "d", "tipEi"],
    ["ていねいに", "te", "n", "tipEi"],
    // Checkpoint test lines: dropped っ / long vowel / nn get their tips.
    ["きのう ともだちと しゃしんを とった", "kinoutomodachitoshashinwoto", "a", "tipTsu"],
    ["びょういんで くすりを もらった", "byo", "i", "tipOu"],
    ["コンピューター デ ゲーム ヲ スル", "konpyu", "t", "tipLong"]
  ];
  for (const [line, typed, ch, want] of slips) {
    const got = R.slipTip(line, typed, ch);
    check(got === want, `romaji: slipTip(${line}, ${typed}, ${ch}) is "${got}", want "${want}"`);
  }

  // dropWord: a knock-back cuts typed back to the start of the kana line's current word.
  const drops = [
    ["わたしの なまえは ケンです。", "watashi", ""], ["わたしの なまえは ケンです。", "watashino", ""],
    ["わたしの なまえは ケンです。", "watashinon", "watashino"], ["わたしの なまえは ケンです。", "watashinonamaeha", "watashino"],
    ["わたしの なまえは ケンです。", "watashinonamaewake", "watashinonamaewa"],
    ["学校[がっこう]で 働[はたら]いて います。", "gakkoudehata", "gakkoude"], ["学校[がっこう]で 働[はたら]いて います。", "gakkoudehataraitei", "gakkoudehataraite"],
    ["こんにちは。", "konni", ""], ["xyz", "q", ""]
  ];
  for (const [line, typed, want] of drops) {
    const got = R.dropWord(line, typed);
    check(got === want, `romaji: dropWord(${line}, ${typed}) is "${got}", want "${want}"`);
    check(R.accepts(line, got), `romaji: dropWord(${line}, ${typed}) keeps a valid prefix`);
  }

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runRomajiChecks();
  if (failures.length) {
    console.log(failures.map((f) => "FAIL " + f).join("\n"));
    console.log(`\n${failures.length} of ${checks} romaji checks failed.`);
    process.exit(1);
  }
  console.log(`ok: ${checks} romaji checks.`);
}
