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
    ["は", "wa"], ["へ", "e"], ["こんばんは", "konbanwa"]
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
    ["こんにちは", "konich"], ["こんにちは", "kx"], ["しんぶん", "shimbun"], ["げんいん", "genin"],
    ["ほんや", "honya"], ["きんようび", "kinyoubi"], ["ほんを", "hono"], ["がっこう", "gakou"], ["きって", "kite"],
    ["コーヒー", "kohi"], ["コーヒー", "kooh"], ["はい", "wai"], ["へや", "eya"], ["ハ", "wa"], ["はな", "wana"], ["つ", "tsa"],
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
    ["ファイル", "fairu"], ["ヴァイオリン", "vaiorin"], ["チェック", "chekku"], ["げんいん", "gen'in"]
  ];
  for (const [line, want] of canon) {
    check(R.toRomaji(line) === want, `romaji: toRomaji("${line}") is "${R.toRomaji(line)}", want "${want}"`);
    check(R.isComplete(line, R.hintRomaji(line)), `romaji: the hint for "${line}" must complete it`);
  }
  const slugs = [["わたしは ボブです。", "watashiha-bobudesu"], ["コーヒー", "koohii"], ["きんようび", "kinyoubi"], ["はい、そうです！", "hai-soudesu"]];
  for (const [line, want] of slugs) check(R.clipSlug(line) === want, `romaji: clipSlug("${line}") is "${R.clipSlug(line)}", want "${want}"`);
  check(R.untypeable("日本です").join("") === "日本", "romaji: kanji are reported as untypeable");
  check(R.untypeable("にほんです。").length === 0, "romaji: kana lines are typeable");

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
