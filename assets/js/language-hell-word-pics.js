/* Word pictures: a small original drawing for the practice words a picture can show (ねこ: a cat).
   Nothing here draws by itself. To use it:

     const P = window.LANGUAGE_HELL_WORD_PICS;
     const pic = P && P.get("ねこ", "en");   // null when the word has no picture
     if (pic) box.innerHTML = pic.svg;        // <svg role="img" aria-label="cat">, fills its box

   get(word, lang, { quiet: true }) hides the drawing from screen readers (use it where the meaning
   is already written beside it). pic.name is the accessible name: the meaning in en / kr; in jp a
   neutral "ことばの絵", because the meaning in Japanese would be the reading. has(word) and all list
   the words; more: the English word school's doing and describing words ("en:eat"). Drawn for 64 to 160 px on the dark card and the cream tile. No ids, no text, no images:
   any number of copies can share a page. */
(function () {
  "use strict";

  const INK = "#1a1208";
  const SKIN = "#f0b184";
  const RED = "#d4483a";
  const GOLD = "#e8a923";
  const YELLOW = "#f7cf4f";
  const BLUE = "#3d80c4";
  const SKY = "#8cc3e6";
  const TEAL = "#23978b";
  const GREEN = "#5aa448";
  const LEAF = "#3f8a3a";
  const BROWN = "#8b5a33";
  const WOOD = "#c08a52";
  const GREY = "#8a93a0";
  const SLATE = "#5d6780";
  const PINK = "#ea8fa9";
  const ORANGE = "#e98236";
  const CREAM = "#fbe3b0";
  const WHITE = "#fffdf6";
  const EDGE = "#8c826c";

  // --- small SVG helpers ---------------------------------------------------------------------
  function at(f, s, w) {
    return ' fill="' + (f || "none") + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"' : "");
  }
  function c(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + at(f, s, w) + "/>"; }
  function e(x, y, rx, ry, f, s, w, rot) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + at(f, s, w) + (rot ? ' transform="rotate(' + rot + " " + x + " " + y + ')"' : "") + "/>";
  }
  function p(d, f, s, w) { return '<path d="' + d + '"' + at(f, s, w) + "/>"; }
  function l(d, s, w) { return p(d, "", s || INK, w || 2.5); }
  function r(x, y, w, h, f, rx, s, sw) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : "") + at(f, s, sw) + "/>";
  }
  // A white thing: outlined so it holds on the cream tile.
  function white(x, y, w, h, rx) { return r(x, y, w, h, WHITE, rx, EDGE, 2.2); }
  function g(tf, s) { return '<g transform="' + tf + '">' + s + "</g>"; }
  function eyes(x, y, gap, rad) { return c(x - gap, y, rad || 2.6, INK) + c(x + gap, y, rad || 2.6, INK); }
  function smile(x, y, w) { return l("M" + (x - w) + " " + y + "q" + w + " " + w + " " + 2 * w + " 0", INK, 2.4); }
  function head(x, y, rad, hair) {
    return c(x, y, rad, SKIN) + p("M" + (x - rad) + " " + y + "a" + rad + " " + rad + " 0 0 1 " + 2 * rad + " 0q" + (-rad) + " " + (-rad * 0.7) + " " + (-2 * rad) + " 0Z", hair || BROWN) +
      eyes(x, y + rad * 0.05, rad * 0.4, rad * 0.13) + smile(x, y + rad * 0.45, rad * 0.25);
  }
  // Shoulders and body below a head.
  function torso(x, y, w, col) { return p("M" + (x - w) + " 98V" + (y + w) + "q0 " + (-w) + " " + w + " " + (-w) + "t" + w + " " + w + "V98Z", col); }
  function steam(x, y) { return l("M" + x + " " + y + "q-6 -6 0 -11t0 -11", GREY, 3.4); }
  function windows(xs, ys, w, h, col) {
    return ys.map(function (y) { return xs.map(function (x) { return r(x, y, w, h, col || SKY, 1); }).join(""); }).join("");
  }
  function star(x, y, a, f, s) {
    let d = "";
    for (let i = 0; i < 10; i += 1) {
      const q = (i * 36 - 90) * Math.PI / 180, m = i % 2 ? a * 0.45 : a;
      d += (i ? "L" : "M") + Math.round((x + m * Math.cos(q)) * 10) / 10 + " " + Math.round((y + m * Math.sin(q)) * 10) / 10;
    }
    return p(d + "Z", f, s, 3);
  }
  function wheel(x, y, rad) { return c(x, y, rad, SLATE, INK, 2) + c(x, y, rad * 0.4, "#c9ced6"); }
  function cup(col, liquid) { return l("M70 50q18 0 16 14t-20 14", col, 7) + p("M18 44H72Q72 88 45 88Q18 88 18 44Z", col) + e(45, 44, 27, 8, liquid, col, 3); }
  function glass(d, liquid, ld) { return p(d, "#dcecf4", EDGE, 2.4) + p(ld, liquid); }
  function door(x, col) { return r(x, 14, 46, 80, col, 2, BROWN, 4) + r(x + 8, 22, 30, 26, "", 2, BROWN, 3) + r(x + 8, 56, 30, 30, "", 2, BROWN, 3) + c(x + 36, 53, 4, GOLD, INK, 1.5); }
  function cloud(x, y, f) { return p("M" + x + " " + y + "a13 13 0 0 1 2 -26a18 18 0 0 1 34 -3a14 14 0 0 1 8 29Z", f); }
  function platedRound(f) { return e(50, 66, 46, 22, WHITE, EDGE, 2.5) + (f || ""); }

  // [word(s), English, Korean, drawing]. Words that mean the same share one drawing. viewBox 0 0 100 100.
  const LIST = [
    ["あい", "love", "사랑", p("M50 90C18 68 6 50 8 34C10 12 40 6 50 28C60 6 90 12 92 34C94 50 82 68 50 90Z", RED) + l("M20 34q2 -13 15 -13", WHITE, 5)],
    ["いえ", "house", "집", r(20, 46, 60, 46, CREAM, 0, EDGE, 2) + p("M8 52L50 14L92 52Z", RED) + r(68, 20, 10, 18, BROWN) + r(43, 64, 16, 28, BROWN, 2) + windows([26, 65], [58], 10, 12, BLUE) + l("M10 93H90", GREEN, 5)],
    ["あき", "autumn", "가을", p("M46 8L53 24L64 18L61 36L76 32L71 42L84 48L66 56L69 66L50 62L48 76L44 62L26 66L30 56L12 48L25 42L20 32L35 36L32 18L43 24Z", ORANGE, BROWN, 2) + l("M48 62V30M48 50L32 42M48 50L66 42", BROWN, 2.6) +
      p("M74 66q18 -4 20 12q-16 10 -20 -12Z", RED) + p("M12 74q12 -10 24 0q-10 16 -24 0Z", GOLD) + l("M50 86q10 6 22 4", WOOD, 3)],
    ["えき", "station", "역", r(6, 8, 88, 12, RED, 3) + l("M14 20V82M86 20V82", SLATE, 5) + r(26, 30, 48, 44, TEAL, 10) + r(32, 37, 36, 17, SKY, 3) + c(36, 64, 4, YELLOW) + c(64, 64, 4, YELLOW) + wheel(36, 77, 6) + wheel(64, 77, 6) + r(2, 84, 96, 10, GREY, 2) + l("M8 84H92", YELLOW, 3)],
    ["いけ", "pond", "연못", e(50, 62, 46, 28, "#7a9a55") + e(50, 62, 38, 21, BLUE) + p("M32 64a13 7 0 1 0 14 -6l-4 6Z", GREEN) + p("M60 72a10 5 0 1 0 10 -5l-3 5Z", GREEN) + c(65, 54, 5, PINK) + c(65, 54, 2, YELLOW) +
      l("M12 56V24M20 60V34M84 56V30", LEAF, 3) + e(12, 26, 3, 8, BROWN) + e(20, 35, 3, 7, BROWN) + e(84, 32, 3, 8, BROWN) + l("M40 76h14", SKY, 2.5)],
    ["かお", "face", "얼굴", c(12, 54, 8, SKIN) + c(88, 54, 8, SKIN) + c(50, 52, 39, SKIN) + p("M11 50Q10 12 50 12Q90 12 89 50Q76 28 56 30Q30 36 11 50Z", BROWN) + eyes(50, 52, 15, 5) + c(52, 50, 1.6, WHITE) + c(66, 50, 1.6, WHITE) + l("M28 43q7 -5 14 0M58 43q7 -5 14 0", BROWN, 3) + l("M50 56v10h-4", "#c9774f", 3) + p("M36 72H64Q60 84 50 84Q40 84 36 72Z", "#8c2a34") + c(27, 66, 5, PINK) + c(73, 66, 5, PINK)],
    ["かぎ", "key", "열쇠", g("rotate(-40 50 50)", c(24, 50, 18, "", GOLD, 11) + r(40, 44, 54, 12, GOLD, 4) + r(72, 52, 9, 18, GOLD, 2) + r(85, 52, 9, 13, GOLD, 2) + l("M44 48H88", YELLOW, 3))],
    [["すし", "スシ"], "sushi", "초밥", r(6, 74, 88, 10, WOOD, 3) + r(16, 84, 10, 8, BROWN) + r(74, 84, 10, 8, BROWN) + white(10, 52, 36, 22, 10) + p("M8 56Q10 36 30 40Q46 44 48 58Q30 50 8 56Z", ORANGE) + l("M18 47l6 7M28 45l7 8M38 48l5 7", WHITE, 2.4) +
      r(56, 42, 34, 32, "#24402f", 8, GREEN, 2) + e(73, 44, 17, 8, WHITE, EDGE, 2) + e(73, 43, 8, 5, RED)],
    ["かさ", "umbrella", "우산", l("M50 46V80q0 10 -9 10t-9 -9", BROWN, 6) + p("M6 50Q10 12 50 12Q90 12 94 50Q83 40 72 50Q61 40 50 50Q39 40 28 50Q17 40 6 50Z", BLUE) + l("M50 14Q34 22 28 48M50 14Q66 22 72 48", SKY, 2.4) + l("M50 12V5", BROWN, 4)],
    [["かぞく", "カゾク"], "family", "가족", g("translate(-22 4) scale(.94)", torso(50, 46, 18, BLUE)) + head(26, 30, 15, "#3a2a20") + torso(73, 48, 17, RED) + p("M57 34q0 -20 16 -20t16 20v10H57Z", BROWN) + head(73, 33, 13, BROWN) + torso(50, 72, 13, GOLD) + head(50, 61, 11, "#5a3a26")],
    ["かじ", "fire", "불", r(14, 52, 56, 40, CREAM, 0, EDGE, 2) + p("M6 56L42 26L78 56Z", SLATE) + r(34, 68, 15, 24, BROWN) + p("M56 56Q42 40 56 28Q56 40 66 34Q58 18 76 4Q74 20 88 30Q100 46 90 62Q82 74 68 68Q58 66 56 56Z", ORANGE) + p("M70 62Q62 50 72 40Q74 50 80 42Q92 56 82 66Q74 70 70 62Z", YELLOW) +
      p("M20 70q-8 -10 4 -20q0 8 7 6q4 12 -4 16Z", ORANGE) + l("M6 93H94", GREY, 4)],
    ["ちかてつ", "subway", "지하철", r(8, 8, 18, 24, SLATE, 1) + r(32, 16, 16, 16, "#d98c6a", 1) + r(70, 4, 20, 28, BLUE, 1) + windows([11, 19], [12, 21], 5, 5, YELLOW) + windows([74, 83], [9, 18], 5, 5, YELLOW) + c(59, 22, 8, GREEN) + l("M59 26v6", BROWN, 4) + r(2, 32, 96, 66, "#7a5638", 8) + r(2, 32, 96, 7, GREEN, 3) + p("M12 98V66Q12 44 50 44Q88 44 88 66V98Z", "#1d202b") + r(27, 53, 46, 36, BLUE, 11, SKY, 2) + r(34, 59, 32, 14, SKY, 3) + c(37, 80, 4, YELLOW) + c(63, 80, 4, YELLOW) + l("M36 91L30 98M64 91L70 98", "#c9ced6", 3)],
    [["つくえ", "デスク"], "desk", "책상", r(6, 44, 88, 10, WOOD, 3) + r(12, 54, 7, 40, BROWN) + r(58, 54, 30, 30, WOOD, 2, BROWN, 3) + l("M68 64h10M68 76h10", BROWN, 3) + r(81, 84, 7, 10, BROWN) + l("M20 44V22L34 12", SLATE, 4) + p("M28 6L46 12L36 24Z", RED) + p("M46 44L52 36L76 38L72 44Z", WHITE, EDGE, 1.8)],
    ["だいがく", "university", "대학교", r(10, 46, 80, 42, CREAM, 0, EDGE, 2) + p("M6 48L50 24L94 48Z", BROWN) + l("M22 54V84M36 54V84M64 54V84M78 54V84", WHITE, 7) + r(43, 62, 14, 26, BROWN, 6) + r(4, 88, 92, 7, GREY, 2) + p("M50 2L80 12L50 22L20 12Z", SLATE) + l("M76 14V30", GOLD, 3) + r(72, 28, 8, 7, GOLD)],
    ["でぐち", "exit", "출구", r(40, 10, 48, 84, YELLOW, 2, BROWN, 5) + p("M40 10L62 20V98L40 94Z", WOOD, BROWN, 3) + c(56, 58, 3.5, GOLD, INK, 1.4) + l("M46 52H8", INK, 14) + l("M46 52H10", GREEN, 9) + p("M20 34L2 52L20 70Z", GREEN, INK, 3)],
    ["ねこ", "cat", "고양이", l("M76 80q20 2 16 -20", ORANGE, 9) + e(52, 76, 27, 19, ORANGE) + p("M20 34L18 6L40 20ZM80 34L82 6L60 20Z", ORANGE) + p("M24 24L23 13L33 20ZM76 24L77 13L67 20Z", PINK) + e(50, 40, 32, 27, ORANGE) + l("M50 15v9M40 17l3 7M60 17l-3 7", BROWN, 3) + e(50, 52, 14, 10, WHITE) +
      e(36, 36, 4, 6, INK) + e(64, 36, 4, 6, INK) + p("M46 46H54L50 51Z", "#c23a62") + l("M50 51q-4 6 -8 2M50 51q4 6 8 2", INK, 2) + l("M30 48L8 45M30 54L10 58M70 48L92 45M70 54L90 58", GREY, 2) + e(40, 92, 7, 5, WHITE, EDGE, 1.5) + e(62, 92, 7, 5, WHITE, EDGE, 1.5)],
    ["いぬ", "dog", "개", e(50, 82, 24, 15, WOOD) + l("M72 80q14 -2 16 -14", WOOD, 7) + e(50, 46, 28, 31, WOOD) + e(20, 40, 11, 25, BROWN, "", 0, 22) + e(80, 40, 11, 25, BROWN, "", 0, -22) + e(50, 62, 18, 15, CREAM) + eyes(50, 40, 11, 4) + e(50, 55, 8, 6, INK) + l("M50 60v8", INK, 2.4) + p("M42 68q8 4 16 0q0 17 -8 17t-8 -17Z", "#e5677f") + l("M50 70v9", "#b83f58", 2) + r(30, 77, 40, 6, RED, 3) + c(50, 86, 4.5, GOLD)],
    ["さかな", "fish", "물고기", p("M70 50L96 26Q88 50 96 74Z", ORANGE) + p("M34 30Q48 8 62 30ZM40 72Q50 90 60 70Z", ORANGE) + e(42, 50, 36, 25, BLUE) + l("M48 30q10 20 0 40M62 36q7 14 0 28", SKY, 3) + c(22, 43, 7, WHITE) + c(21, 43, 3.6, INK) + l("M7 56q7 1 10 5", INK, 2.6) + c(10, 18, 4, "", SKY, 2.5) + c(20, 8, 3, "", SKY, 2.5)],
    ["ひと", "person", "사람", c(50, 18, 14, SKIN) + p("M36 16q2 -14 14 -14t14 14q-14 -8 -28 0Z", BROWN) + l("M50 36V66M50 40L24 58M50 40L76 58", BLUE, 12) + l("M46 66L34 94M54 66L66 94", SLATE, 12) + c(23, 60, 5.5, SKIN) + c(77, 60, 5.5, SKIN) + eyes(50, 19, 5, 1.8) + smile(50, 25, 3.5)],
    [["はは", "おかあさん"], "mother", "어머니", c(38, 9, 8, "#5a3a26") + c(38, 27, 19, "#5a3a26") + p("M20 96L26 52Q28 42 38 42Q48 42 50 52L56 96Z", RED) + white(28, 60, 20, 30, 7) + l("M28 60L34 46M48 60L42 46", WHITE, 3) + head(38, 28, 15, "#5a3a26") + l("M49 52Q62 62 70 66", SKIN, 7) + p("M62 96V72q0 -8 11 -8t11 8V96Z", YELLOW) + head(73, 52, 13, "#3a2a20") + l("M82 70l10 8", SKIN, 6) + c(70, 67, 5, SKIN) + l("M4 97H96", GREY, 4)],
    ["ふね", "ship", "배", r(36, 30, 30, 26, WHITE, 2, EDGE, 2) + r(45, 8, 12, 22, RED) + r(45, 8, 12, 6, SLATE) + windows([41, 56], [36], 7, 7, BLUE) + p("M4 54H96L80 82H18Z", SLATE) + l("M8 60H92", RED, 5) + c(30, 70, 3, SKY) + c(50, 70, 3, SKY) + c(70, 70, 3, SKY) + l("M2 88q8 -8 16 0t16 0t16 0t16 0t16 0t16 0", BLUE, 5)],
    ["ほし", "star", "별", star(50, 54, 46, YELLOW, GOLD) + l("M40 42q4 -7 8 -13", WHITE, 4)],
    ["そば", "soba noodles", "메밀국수", p("M4 46H72L68 92H8Z", WOOD, BROWN, 3) + l("M8 56H68M9 66H67M9 76H67M10 86H66", BROWN, 1.6) + p("M12 76Q8 44 38 44Q68 44 64 76Q52 90 38 84Q22 90 12 76Z", "#9c8f86", "#5f544e", 2) + l("M16 72q10 -18 22 -6t22 -6M18 80q12 -12 20 -3t20 -5M22 60q10 -10 16 -2t16 -1M26 52q8 -5 12 0t12 0", "#4f4540", 2.4) + l("M24 58l8 -6M36 56l8 -8M46 60l8 -6", "#1f3a2a", 4.5) + p("M74 62H98L93 90H79Z", "#2f4f6f", "#c9ced6", 2) + e(86, 62, 12, 4, "#5b3420", "#c9ced6", 2) + c(84, 44, 6, "#9ccf6a", LEAF, 2) + l("M50 6L20 48M62 8L28 50", "#a3602e", 4)],
    ["かぶき", "kabuki", "가부키", p("M14 98Q2 60 12 34Q20 4 50 4Q80 4 88 34Q98 60 86 98Q76 80 78 60H22Q24 80 14 98Z", INK, GREY, 2) + e(50, 52, 29, 35, WHITE, EDGE, 2) + l("M25 30q10 8 20 16M75 30q-10 8 -20 16M23 56q10 0 16 14M77 56q-10 0 -16 14M50 20v10", RED, 6) + l("M30 44l14 6M70 44l-14 6", INK, 3.4) + eyes(50, 54, 12, 3) + p("M40 72Q50 66 60 72Q50 80 40 72Z", RED)],
    ["なべ", "pot", "냄비", steam(36, 30) + steam(62, 30) + l("M20 52H8M80 52H92", SLATE, 9) + p("M18 46H82V76Q82 90 68 90H32Q18 90 18 76Z", "#c9503c") + e(50, 44, 34, 8, GREY, SLATE, 3) + r(42, 30, 16, 9, SLATE, 4) + l("M28 56V76", PINK, 5)],
    ["えび", "shrimp", "새우", p("M74 74L98 66L92 82L98 96L76 88Z", RED) + p("M22 42Q28 12 60 16Q92 24 90 58Q88 86 70 90L68 74Q76 66 70 54Q62 42 48 50L30 62Q18 56 22 42Z", ORANGE) + l("M52 18q-6 14 -2 30M70 24q-14 12 -18 26M84 40q-18 6 -26 14M88 60q-12 -4 -18 0", "#c4502a", 3) + c(33, 36, 4.5, INK) + l("M26 36Q4 24 8 6M28 30Q22 8 40 4M36 60l-8 14M46 56l-4 16M56 50l2 14", "#c4502a", 2.6)],
    ["たばこ", "cigarette", "담배", g("rotate(-18 50 70)", r(8, 62, 84, 14, WHITE, 2, EDGE, 2) + r(64, 62, 28, 14, ORANGE, 2) + r(8, 62, 8, 14, RED) + r(2, 63, 7, 12, GREY, 2)) + l("M10 66q-10 -12 2 -20t4 -20q-4 -10 6 -18M24 56q8 -10 0 -18", GREY, 3.4)],
    ["うみ", "sea", "바다", c(72, 30, 17, ORANGE) + p("M2 42H98V92H2Z", BLUE) + l("M10 58q10 -10 20 0t20 0M46 74q10 -10 20 0t20 0M12 84q8 -8 16 0t16 0", WHITE, 4) + l("M62 46h22M68 53h12", YELLOW, 3) + l("M16 22q7 -7 12 0q5 -7 12 0", GREY, 3)],
    ["あめ", "rain", "비", cloud(20, 48, GREY) + l("M28 60l-6 14M48 60l-6 14M68 60l-6 14M38 80l-6 14M58 80l-6 14M78 78l-6 14", BLUE, 5)],
    ["やま", "mountain", "산", p("M2 90L36 24L54 56L66 40L98 90Z", "#6f8f5a") + p("M36 24L52 53L42 48L36 58L28 46L21 53Z", WHITE, EDGE, 1.6) + p("M66 40L78 59L70 56L64 62L57 54Z", WHITE, EDGE, 1.6) + l("M4 90H96", LEAF, 5)],
    ["ゆき", "snow", "눈", cloud(20, 42, "#b9c8d8") + [[24, 58], [50, 64], [76, 56], [38, 78], [66, 76]].map(function (q) { return l("M" + q[0] + " " + (q[1] - 7) + "v14M" + (q[0] - 6) + " " + (q[1] - 3.5) + "l12 7M" + (q[0] - 6) + " " + (q[1] + 3.5) + "l12 -7", "#4f9bd6", 2.8); }).join("") + p("M4 98Q20 84 40 94Q60 82 96 98Z", WHITE, EDGE, 2)],
    ["へや", "room", "방", p("M4 6L26 20V70L4 94Z", "#d9b784") + r(26, 20, 70, 50, CREAM, 0, EDGE, 2) + p("M4 94L26 70H96V94Z", WOOD) + r(34, 28, 24, 22, SKY, 1, WHITE, 3) + l("M46 29V49M35 39H57", WHITE, 2) + r(62, 56, 28, 20, TEAL, 5) + r(60, 66, 32, 14, TEAL, 4) + l("M78 20V34", SLATE, 2.5) + p("M70 42L74 32H82L86 42Z", GOLD) + e(40, 82, 17, 6, RED)],
    ["くるま", "car", "자동차", p("M4 72V58Q4 50 16 48L28 28Q32 22 40 22H64Q72 22 76 30L84 48Q96 50 96 60V72Z", RED) + p("M33 48L40 30H50V48ZM57 48V30H66L75 48Z", SKY) + c(92, 58, 4, YELLOW) + l("M5 60h8", YELLOW, 5) + wheel(26, 74, 13) + wheel(74, 74, 13)],
    ["さくら", "cherry blossom", "벚꽃", [0, 72, 144, 216, 288].map(function (a) { return g("rotate(" + a + " 50 50)", p("M50 50C26 40 26 12 42 6L50 15L58 6C74 12 74 40 50 50Z", "#f6b7c8", "#d9728f", 2)); }).join("") + [36, 108, 180, 252, 324].map(function (a) { return g("rotate(" + a + " 50 50)", l("M50 48V32", "#c23a62", 2) + c(50, 31, 2.8, GOLD)); }).join("") + c(50, 50, 6, "#c23a62")],
    ["よる", "night", "밤", r(2, 2, 96, 96, "#2b3a67", 18, "#6f7fb3", 2) + p("M58 16A26 26 0 1 0 84 54A21 21 0 0 1 58 16Z", YELLOW) + star(20, 22, 6, WHITE) + star(82, 20, 5, WHITE) + star(20, 54, 4, WHITE) + p("M2 82L18 68L32 80V98H12Q2 96 2 86ZM32 76H52V98H32ZM60 80L76 68L98 84Q98 98 86 98H60Z", INK) + windows([14, 38, 70], [82], 7, 7, YELLOW)],
    ["にほん", "Japan", "일본", l("M14 6V96", BROWN, 6) + c(14, 7, 5, GOLD) + white(18, 14, 78, 52, 2) + c(57, 40, 16, "#bc002d")],
    ["でんわ", "telephone", "전화", p("M22 90L28 48H72L78 90Z", GREEN) + c(50, 68, 15, WHITE, EDGE, 2) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { const a = i * Math.PI / 4; return c(Math.round(50 + 10 * Math.cos(a)), Math.round(68 + 10 * Math.sin(a)), 2.4, SLATE); }).join("") + l("M36 48V36M64 48V36", GREEN, 7) + p("M8 40Q6 16 50 16Q94 16 92 40L72 40Q74 30 50 30Q26 30 28 40Z", LEAF, INK, 2)],
    ["えんぴつ", "pencil", "연필", g("rotate(-45 50 50)", r(20, 39, 60, 22, YELLOW) + l("M22 46H78M22 54H78", GOLD, 2.5) + p("M20 39L-2 50L20 61Z", CREAM, BROWN, 2) + p("M6 46L-2 50L6 54Z", INK, GREY, 1.5) + r(78, 39, 9, 22, GREY) + r(87, 39, 14, 22, PINK, 5))],
    ["しんぶん", "newspaper", "신문", p("M80 24H94V80Q94 88 86 88H80Z", "#d8d2c2", EDGE, 2) + white(8, 14, 74, 74, 4) + l("M17 27H73", INK, 8) + r(17, 40, 27, 22, GREY) + p("M17 62L27 50L33 56L38 52L44 62Z", SLATE) + l("M52 42h21M52 51h21M52 60h21M17 71h56M17 79h44", GREY, 3.4)],
    ["かばん", "bag", "가방", l("M34 36Q34 12 50 12Q66 12 66 36", BROWN, 7) + p("M16 34H84L92 90H8Z", WOOD, BROWN, 3) + p("M16 34H84L86 52Q50 68 14 52Z", BROWN) + r(44, 54, 12, 14, GOLD, 2, INK, 1.6)],
    ["まんが", "comics", "만화", p("M4 18Q28 8 50 20Q72 8 96 18V86Q72 76 50 88Q28 76 4 86Z", WHITE, EDGE, 2.5) + l("M50 20V88", EDGE, 2.5) + l("M10 24q16 -5 34 2v20q-18 -6 -34 -2ZM10 52q16 -4 34 2v24q-18 -6 -34 -2ZM56 26q16 -7 34 -2v54q-18 -4 -34 2Z", INK, 2.4) + head(24, 65, 9, INK) + p("M62 34L76 40L72 30L82 38L86 30L84 46L90 50L80 52L82 62L73 54L66 62L68 50L60 48Z", YELLOW, ORANGE, 2) + white(18, 28, 20, 13, 6)],
    ["おちゃ", "green tea", "녹차", steam(38, 26) + steam(62, 26) + p("M24 36H76L70 86Q69 90 64 90H36Q31 90 30 86Z", TEAL) + l("M28 52H72", WHITE, 3) + e(50, 36, 26, 8, "#b7cf4a", TEAL, 4) + e(50, 91, 26, 5, BROWN)],
    ["いしゃ", "doctor", "의사", torso(50, 48, 28, WHITE) + l("M22 98V76q0 -28 28 -28t28 28V98", EDGE, 2) + p("M40 50L50 70L60 50Z", SKY) + head(50, 30, 20, "#3a2a20") + r(36, 8, 28, 9, WHITE, 3, EDGE, 2) + l("M50 9v7M46.5 12.5h7", RED, 2.6) + l("M38 52q-4 28 10 28t10 -16M62 52q4 6 -4 12", SLATE, 3.4) + c(58, 67, 6, GREY, SLATE, 2.5)],
    ["かいしゃ", "company", "회사", r(16, 8, 68, 78, BLUE, 3) + r(12, 4, 76, 9, SLATE, 2) + windows([24, 39, 53, 68], [20, 33, 46], 9, 8, "#cfe8f5") + r(38, 60, 24, 26, INK) + l("M50 60v26", SLATE, 2) + r(34, 56, 32, 6, SLATE, 2) + torso(17, 76, 11, "#3a4254") + l("M17 66v13", RED, 4) + head(17, 60, 9, "#3a2a20") + r(22, 84, 14, 11, BROWN, 2, CREAM, 1.4) + torso(76, 76, 11, "#59627a") + l("M76 66v13", GOLD, 4) + head(76, 60, 9, "#3a2a20") + r(81, 84, 14, 11, BROWN, 2, CREAM, 1.4) + l("M2 98H98", GREY, 4)],
    ["きって", "stamp", "우표", r(14, 8, 72, 84, WHITE, 0, EDGE, 2) + [16, 30, 44, 58, 72, 84].map(function (x) { return c(x, 8, 4.5, SLATE) + c(x, 92, 4.5, SLATE); }).join("") + [22, 36, 50, 64, 78].map(function (y) { return c(14, y, 4.5, SLATE) + c(86, y, 4.5, SLATE); }).join("") + r(23, 18, 54, 64, SKY) + p("M23 82V66L42 40L54 58L62 48L77 68V82Z", GREEN) + p("M42 40L49 51L42 49L36 50Z", WHITE) + c(65, 30, 7, RED)],
    ["きっぷ", "ticket", "표", g("rotate(-15 50 50)", p("M6 28H94V42A8 8 0 0 0 94 58V72H6V58A8 8 0 0 0 6 42Z", "#f2a7a0", "#a8433a", 3) + l("M68 30V70", "#a8433a", 2.4) + r(20, 38, 32, 24, WHITE, 4) + r(26, 42, 20, 13, TEAL, 3) + c(30, 58, 2.5, INK) + c(42, 58, 2.5, INK) + l("M76 40h10M76 50h10M76 60h10", "#a8433a", 3))],
    ["せんせい", "teacher", "선생님", r(30, 6, 66, 56, "#2f6b4f", 3, WOOD, 6) + l("M46 20h34M46 32h24M46 44h30", WHITE, 3) + torso(24, 48, 19, TEAL) + head(24, 34, 16, "#3a2a20") + c(18, 35, 5, "", INK, 1.6) + c(30, 35, 5, "", INK, 1.6) + l("M36 66L58 42", SKIN, 7) + l("M56 44L72 28", BROWN, 3)],
    ["がくせい", "student", "학생", r(16, 46, 24, 38, RED, 8) + torso(52, 48, 22, SLATE) + head(52, 32, 18, "#3a2a20") + l("M38 54V84M66 54V84", RED, 6) + p("M50 70L70 64L90 70V90L70 84L50 90Z", WHITE, EDGE, 2) + l("M70 64V84", EDGE, 2) + c(50, 80, 5, SKIN) + c(90, 80, 5, SKIN)],
    ["とけい", "watch", "시계", r(34, 2, 32, 30, BROWN, 6) + r(34, 68, 32, 30, BROWN, 6) + l("M50 80v12", "#5b3420", 3) + r(76, 45, 9, 10, GOLD, 2) + c(50, 50, 29, GOLD) + c(50, 50, 22, WHITE) + l("M50 32v3M50 65v3M32 50h3M65 50h3", INK, 3) + l("M50 50V36M50 50L62 56", INK, 4) + c(50, 50, 3, RED)],
    ["めいし", "business card", "명함", g("rotate(-10 50 46)", white(8, 20, 84, 52, 4) + r(16, 28, 22, 26, SKY, 3) + c(27, 37, 6, SKIN) + p("M17 54q10 -16 20 0Z", SLATE) + l("M46 33h36", INK, 5) + l("M46 45h26M16 63h66", GREY, 3.4)) + p("M2 96L14 66Q22 58 30 66L36 74L30 98Z", SKIN) + l("M24 68L44 64", SKIN, 10)],
    ["ぼうし", "hat", "모자", e(50, 70, 46, 15, "#d9a54a") + p("M24 68Q22 24 50 24Q78 24 76 68Q50 78 24 68Z", "#efc46a") + p("M24 56Q50 66 76 56L76 68Q50 78 24 68Z", RED) + l("M34 40q4 -8 12 -9M10 70q10 8 26 9", CREAM, 2.6)],
    [["ぎゅうにゅう", "ミルク"], "milk", "우유", p("M22 34L36 12H68L80 34Z", SKY, EDGE, 2) + r(36, 6, 32, 8, BLUE, 2) + white(22, 34, 58, 60, 3) + p("M22 60q14 -10 29 0t29 0V82H22Z", BLUE) + e(51, 71, 13, 10, WHITE) + c(46, 68, 4, INK) + e(58, 75, 5, 4, INK)],
    ["びょういん", "hospital", "병원", r(10, 30, 80, 64, WHITE, 2, EDGE, 2.4) + r(32, 8, 36, 30, WHITE, 3, EDGE, 2.4) + l("M50 14v18M41 23h18", RED, 8) + windows([17, 32, 59, 74], [44, 58], 9, 9, BLUE) + r(39, 74, 22, 20, SKY, 1, SLATE, 2) + l("M50 74v20", SLATE, 2) + l("M4 94H96", GREY, 4)],
    ["りょこう", "trip", "여행", l("M30 46V34Q30 28 36 28H48Q54 28 54 34V46", BROWN, 6) + r(8, 44, 66, 48, TEAL, 8) + l("M24 46V90M58 46V90", BROWN, 6) + c(41, 66, 8, YELLOW) + p("M96 8Q92 2 84 8L74 17L48 12L43 17L64 27L54 37L44 36L41 40L52 46L58 57L62 54L61 44L71 34L81 55L86 50L81 24L92 16Q98 12 96 8Z", WHITE, SLATE, 2.5)],
    ["ココア", "cocoa", "코코아", steam(30, 24) + steam(58, 24) + cup(RED, "#8a5535") + r(30, 36, 13, 11, WHITE, 3, EDGE, 1.6) + r(46, 40, 13, 10, WHITE, 3, EDGE, 1.6) + l("M28 62q17 9 34 0", PINK, 4)],
    ["カカオ", "cacao", "카카오", g("rotate(30 42 48)", e(42, 48, 24, 40, ORANGE, BROWN, 3) + l("M42 10V86M30 16Q18 48 30 80M54 16Q66 48 54 80", BROWN, 2.6) + l("M42 8V-2", LEAF, 5)) + e(74, 82, 11, 8, BROWN, CREAM, 2, -20) + e(88, 66, 8, 11, BROWN, CREAM, 2, 20) + l("M68 82h12M88 60v12", CREAM, 1.6)],
    ["アイス", "ice cream", "아이스크림", p("M30 54L50 98L70 54Z", WOOD, BROWN, 2) + l("M37 62l22 22M63 62L41 84M50 56L65 70M50 56L35 70", BROWN, 1.8) + c(50, 24, 19, PINK) + c(34, 46, 18, CREAM, EDGE, 1.6) + c(66, 46, 18, "#8a5535") + c(56, 8, 6, RED) + l("M58 4q4 -4 10 -3", LEAF, 2)],
    ["テスト", "test", "시험", white(10, 6, 66, 88, 3) + l("M20 18h44", INK, 5) + [34, 52, 70].map(function (y) { return r(19, y - 6, 11, 11, "", 2, SLATE, 2.4) + l("M36 " + y + "h30", GREY, 3.4); }).join("") + l("M20 33l5 5l10 -13M20 51l5 5l10 -13", RED, 4) + g("rotate(30 82 60)", r(77, 28, 11, 48, YELLOW) + p("M77 76H88L82.5 90Z", CREAM, BROWN, 1.6) + r(77, 20, 11, 10, PINK, 3))],
    ["ドア", "door", "문", door(27, WOOD) + l("M14 95H86", GREY, 4)],
    ["テニス", "tennis", "테니스", g("rotate(35 40 46)", e(40, 34, 25, 30, "#e9f3f8", RED, 7) + l("M30 12V56M40 6V62M50 12V56M18 24H62M17 36H63M20 48H60", GREY, 1.4) + l("M40 66V96", SLATE, 11)) + c(80, 70, 15, "#cfe04a", "#8a9a22", 2) + l("M68 62q14 3 10 22M84 57q-4 14 10 18", WHITE, 2.6)],
    ["ネクタイ", "necktie", "넥타이", p("M2 4L40 4L50 18L30 34ZM98 4L60 4L50 18L70 34Z", WHITE, EDGE, 2.4) + p("M40 14H60L55 30H45Z", BLUE, INK, 1.6) + p("M45 30H55L68 76L50 98L32 76Z", BLUE, INK, 1.6) + l("M42 46l18 -9M38 62l24 -12M36 78l28 -14", GOLD, 5)],
    ["ナイフ", "knife", "나이프", g("rotate(-45 50 50)", p("M40 38H86Q102 40 108 52Q80 60 40 58Z", "#c9ced6", SLATE, 2.4) + l("M46 44H90", WHITE, 3) + r(-4, 38, 46, 20, BROWN, 8) + c(10, 48, 3, GOLD) + c(28, 48, 3, GOLD))],
    ["バス", "bus", "버스", r(4, 18, 92, 58, GOLD, 10) + windows([11, 32, 53], [28], 17, 20) + r(74, 28, 16, 40, SKY, 2) + l("M82 28V68", SLATE, 2) + l("M5 58H72", WHITE, 5) + c(8, 66, 3.5, RED) + wheel(25, 77, 11) + wheel(69, 77, 11)],
    ["バイク", "motorbike", "오토바이", c(19, 70, 17, "", GREY, 8) + c(81, 70, 17, "", GREY, 8) + c(19, 70, 4, "#c9ced6") + c(81, 70, 4, "#c9ced6") + l("M19 70L40 62", SLATE, 7) + l("M81 70L66 30", SLATE, 6) + l("M66 30L58 20H48", GREY, 5) + p("M10 46L38 46Q48 32 68 40L72 52L62 72H36L30 56L14 54Z", RED) + p("M36 56H62L58 72H40Z", SLATE) + l("M12 45H42", INK, 9) + c(75, 39, 8, YELLOW, BROWN, 2) + l("M46 74H10", "#c9ced6", 7)],
    ["ピアノ", "piano", "피아노", r(6, 20, 88, 66, "#5a2f2f", 6, "#c08a52", 2.5) + r(12, 46, 76, 34, WHITE, 2) + l("M23 46V80M34 46V80M45 46V80M56 46V80M67 46V80M78 46V80", EDGE, 1.6) + [19, 30, 52, 63, 74].map(function (x) { return r(x, 46, 8, 21, INK, 1); }).join("") + l("M20 32h60", GOLD, 3) + l("M14 88v8M86 88v8", "#c08a52", 6)],
    ["ポスト", "mailbox", "우체통", r(42, 70, 16, 24, SLATE) + l("M26 95H74", SLATE, 5) + p("M18 74V38Q18 10 50 10Q82 10 82 38V74Z", RED) + r(30, 34, 40, 8, INK, 3) + white(36, 20, 28, 18, 2) + l("M36 21l14 10l14 -10", EDGE, 2) + r(32, 36, 36, 4, INK) + r(36, 52, 28, 12, WHITE, 2)],
    ["トマト", "tomato", "토마토", c(50, 58, 37, RED) + p("M50 26L40 10L48 18L52 6L56 18L68 12L60 26L76 28L58 32L50 40L44 31L24 30L42 26Z", LEAF) + l("M24 50q4 -12 14 -15", "#f59a8c", 6)],
    ["マスク", "mask", "마스크", l("M24 34Q2 28 6 50Q8 68 26 66M76 34Q98 28 94 50Q92 68 74 66", GREY, 4) + p("M22 30Q50 20 78 30L76 68Q50 86 24 68Z", "#eef6fa", SLATE, 2.6) + l("M30 44q20 -7 40 0M29 55q21 -7 42 0M32 66q18 -6 36 0", SKY, 3)],
    ["ヨガ", "yoga", "요가", e(50, 92, 36, 7, "#a583d0") + l("M50 62V90", SLATE, 12) + l("M48 66L26 72L44 82", SLATE, 10) + p("M38 36Q50 30 62 36L58 66H42Z", TEAL) + l("M42 40L28 24L47 4M58 40L72 24L53 4", SKIN, 7) + head(50, 24, 12, "#3a2a20") + l("M46 91h-6M50 92h8", SKIN, 5)],
    ["タイヤ", "tire", "타이어", c(50, 50, 44, "#3a3f4c", GREY, 3) + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) { return g("rotate(" + a + " 50 50)", l("M46 9l8 7", GREY, 3.4)); }).join("") + c(50, 50, 25, "#c9ced6", SLATE, 3) + [0, 72, 144, 216, 288].map(function (a) { return g("rotate(" + a + " 50 50)", e(50, 36, 5, 8, SLATE)); }).join("") + c(50, 50, 7, SLATE)],
    ["テレビ", "TV", "텔레비전", l("M36 8L50 24L66 6", GREY, 4) + r(6, 22, 88, 64, BROWN, 9) + r(13, 29, 58, 50, SKY, 7) + p("M15 72Q30 50 42 64Q54 46 69 68V74Q69 78 64 78H20Z", GREEN) + c(56, 41, 7, YELLOW) + c(82, 38, 5, GOLD) + c(82, 54, 5, GOLD) + l("M77 68h10M77 74h10", CREAM, 2.4) + l("M22 86l-5 10M78 86l5 10", BROWN, 6)],
    ["ラジオ", "radio", "라디오", l("M28 36L76 6", GREY, 4) + c(77, 6, 3.5, GREY) + r(6, 34, 88, 56, TEAL, 10) + c(32, 62, 20, CREAM) + [52, 62, 72].map(function (y) { return l("M18 " + y + "h28", BROWN, 3); }).join("") + white(58, 44, 28, 16, 3) + l("M68 46v12", RED, 3) + c(63, 76, 6, GOLD) + c(81, 76, 6, GOLD)],
    ["トイレ", "toilet", "화장실", r(12, 8, 32, 44, WHITE, 5, EDGE, 2.5) + r(10, 6, 36, 8, WHITE, 3, EDGE, 2.5) + l("M18 22h9", SLATE, 4) + p("M32 58Q34 80 46 82L42 94H70L66 80Q86 74 88 58Z", WHITE, EDGE, 2.5) + e(62, 56, 28, 9, SKY, EDGE, 4)],
    ["カメラ", "camera", "카메라", r(32, 16, 32, 18, SLATE, 4) + r(6, 28, 88, 60, SLATE, 9) + r(6, 40, 88, 36, "#c9ced6") + c(52, 58, 25, INK) + c(52, 58, 17, BLUE) + c(45, 51, 5, WHITE) + r(13, 20, 14, 9, RED, 2) + r(76, 44, 12, 9, YELLOW, 2)],
    ["ホテル", "hotel", "호텔", r(18, 20, 64, 74, "#d98c6a", 2) + r(14, 16, 72, 8, BROWN, 2) + star(34, 9, 7, GOLD) + star(50, 7, 7, GOLD) + star(66, 9, 7, GOLD) + windows([25, 44, 63], [30, 46], 12, 10, YELLOW) + r(26, 60, 48, 9, RED, 3) + r(40, 72, 20, 22, SKY, 1, BROWN, 2.5) + l("M50 72v22", BROWN, 2) + l("M6 94H94", GREY, 4)],
    ["カラオケ", "karaoke", "노래방", g("rotate(35 46 54)", r(38, 40, 17, 56, SLATE, 7) + r(38, 54, 17, 7, GOLD) + c(46.5, 26, 20, "#c9ced6", SLATE, 3) + l("M30 20h33M28 29h37M38 9v35M55 9v35", SLATE, 1.6)) + l("M78 36V12l16 -4v24", PINK, 4) + e(73, 37, 6, 5, PINK) + e(89, 33, 6, 5, PINK) + l("M12 92V74", TEAL, 4) + e(8, 92, 6, 5, TEAL)],
    ["ワイン", "wine", "와인", p("M14 36Q14 24 24 18V4H36V18Q46 24 46 36V94H14Z", "#2f5a3c", GREEN, 2) + r(24, 2, 12, 10, "#8a2436", 2) + white(17, 52, 26, 24, 2) + c(30, 64, 7, "#8a2436") + glass("M56 36H94Q96 66 75 68Q54 66 56 36Z", "#9c2b42", "M58 48H92Q90 66 75 65Q60 66 58 48Z") + l("M75 68V90M62 92H88", SLATE, 4)],
    ["パン", "bread", "빵", p("M12 46Q4 16 34 16Q50 8 66 16Q96 16 88 46L88 84Q88 90 82 90H18Q12 90 12 84Z", "#c9863f", "#8a5a24", 3) + p("M20 46Q16 26 36 26Q50 20 64 26Q84 26 80 46V82H20Z", CREAM) + l("M32 44h.1M54 56h.1M40 68h.1M66 40h.1M66 72h.1", "#dfb671", 5)],
    ["ペン", "pen", "펜", g("rotate(-45 50 50)", r(22, 40, 70, 20, BLUE, 4) + r(68, 40, 24, 20, SLATE, 4) + l("M64 36H86", "#c9ced6", 5) + p("M22 40L8 47V53L22 60Z", "#c9ced6", SLATE, 2) + l("M8 50H0", INK, 4) + l("M28 45h32", SKY, 3)) + l("M8 92q12 -10 20 0t20 -4", BLUE, 3)],
    ["メロン", "melon", "멜론", c(46, 46, 37, "#9ccf6a", LEAF, 2.5) + l("M24 20q20 20 14 62M66 16q-20 28 -2 66M12 40q34 -8 70 6M14 62q28 10 62 -6", "#e8f4c8", 2.4) + l("M46 10V2M34 4h24", BROWN, 5) + p("M50 70H98Q96 96 74 96Q52 96 50 70Z", "#c8e58a", LEAF, 4) + p("M58 70H90Q86 86 74 86Q62 86 58 70Z", ORANGE) + l("M68 75h.1M76 79h.1M82 74h.1", CREAM, 3)],
    ["パソコン", "computer", "컴퓨터", r(18, 12, 64, 50, SLATE, 5) + r(24, 18, 52, 38, SKY, 2) + p("M42 26L42 50L49 44L53 52L58 49L54 42L62 41Z", WHITE, INK, 2) + p("M4 82L18 64H82L96 82Z", "#c9ced6", SLATE, 2) + l("M22 70H78M19 75H81", SLATE, 2) + l("M42 79H58", SLATE, 2.5) + r(4, 82, 92, 7, GREY, 3)],
    ["コンビニ", "convenience store", "편의점", r(6, 26, 88, 68, WHITE, 2, EDGE, 2) + r(4, 14, 92, 14, TEAL, 3) + r(6, 28, 88, 7, ORANGE) + r(6, 35, 88, 6, GREEN) + r(12, 48, 46, 38, SKY, 1, SLATE, 2) + l("M14 62H56M14 76H56", SLATE, 2) + [18, 30, 44].map(function (x) { return r(x, 52, 8, 10, RED, 2) + r(x, 67, 8, 9, GOLD, 2); }).join("") + r(64, 48, 24, 46, SKY, 1, SLATE, 2) + l("M76 48v46", SLATE, 2) + l("M2 94H98", GREY, 4)],
    ["パンダ", "panda", "판다", e(50, 82, 30, 16, "#2c2f3a", GREY, 2) + c(19, 22, 14, "#2c2f3a", GREY, 2) + c(81, 22, 14, "#2c2f3a", GREY, 2) + e(50, 48, 38, 33, WHITE, EDGE, 2.4) + e(34, 45, 9, 13, "#2c2f3a", "", 0, 35) + e(66, 45, 9, 13, "#2c2f3a", "", 0, -35) + c(36, 43, 3.4, WHITE) + c(64, 43, 3.4, WHITE) + e(50, 61, 7, 5, INK) + l("M50 65q-5 7 -10 3M50 65q5 7 10 3", INK, 2.4)],
    ["シャツ", "shirt", "셔츠", p("M32 10L6 26L16 48L28 42V92H72V42L84 48L94 26L68 10Q50 22 32 10Z", SKY, BLUE, 3) + p("M32 10L40 28L50 18L60 28L68 10Q50 22 32 10Z", WHITE, BLUE, 2.4) + l("M50 20V90", BLUE, 2.4) + c(50, 38, 3, WHITE, BLUE, 1.6) + c(50, 56, 3, WHITE, BLUE, 1.6) + c(50, 74, 3, WHITE, BLUE, 1.6)],
    ["キャンプ", "camping", "캠프", p("M6 80L40 18L74 80Z", ORANGE, BROWN, 3) + p("M40 36L24 80H56Z", "#6d3b22") + l("M40 18V8", BROWN, 4) + l("M62 92l30 -10M62 82l30 10", BROWN, 6) + p("M77 84Q64 74 76 60Q76 70 82 66Q82 58 80 52Q96 68 86 82Z", RED) + p("M78 83Q72 76 79 69Q86 78 82 83Z", YELLOW) + l("M2 92H56", GREEN, 5) + p("M82 8a14 14 0 1 0 14 20a11 11 0 0 1 -14 -20Z", YELLOW)],
    ["ベッド", "bed", "침대", r(4, 24, 12, 68, BROWN, 4) + r(86, 50, 10, 42, BROWN, 3) + r(10, 62, 80, 18, WOOD) + white(14, 50, 74, 14, 5) + white(17, 36, 26, 18, 8) + p("M40 46Q64 40 90 48V68H40Z", BLUE) + l("M40 52H90", WHITE, 4)],
    ["ビール", "beer", "맥주", l("M68 42h14q8 0 8 10v14q0 10 -8 10H68", "#a9c4d4", 8) + p("M18 30H70V84Q70 94 60 94H28Q18 94 18 84Z", "#dcecf4", EDGE, 2.4) + r(23, 34, 42, 54, GOLD, 4) + l("M32 46V80M44 46V80M56 46V80", YELLOW, 4) + p("M16 34Q4 20 20 18Q22 4 40 10Q52 0 62 12Q80 10 74 28Q76 40 62 36Q52 42 40 36Q28 44 16 34Z", WHITE, EDGE, 2.4)],
    ["ケーキ", "cake", "케이크", platedRound() + p("M18 42V66Q50 84 82 66V42Z", CREAM, EDGE, 2) + l("M19 55Q50 73 81 55", PINK, 6) + e(50, 42, 32, 13, WHITE, EDGE, 2) + l("M18 44q5 10 10 2q6 12 12 4q6 12 14 2q6 10 12 0q6 8 14 -4", WHITE, 5) + p("M40 34Q32 20 42 18Q50 14 56 20Q62 28 50 38Z", RED) + l("M42 19l6 4l7 -4", LEAF, 3) + l("M68 36V18", BLUE, 4) + p("M68 4q7 8 0 12q-7 -4 0 -12Z", ORANGE)],
    ["ラーメン", "ramen", "라멘", steam(20, 30) + p("M6 48Q10 94 50 94Q90 94 94 48Z", RED) + l("M24 72q6 -8 12 0t12 0t12 0t12 0", WHITE, 3.4) + e(50, 48, 44, 14, "#e8a94f", RED, 4) + l("M24 46q7 -7 14 0t14 0t10 2M28 53q7 -6 14 0t14 0", YELLOW, 3) + e(68, 44, 11, 8, WHITE, EDGE, 1.5) + c(68, 44, 4.5, ORANGE) + c(34, 42, 9, "#d9786a") + c(34, 42, 3, PINK) + r(48, 34, 9, 14, "#24402f", 1) + l("M52 34L86 4M62 38L96 12", WOOD, 4)],
    ["コーヒー", "coffee", "커피", steam(36, 26) + steam(56, 26) + e(45, 86, 42, 10, WHITE, EDGE, 2.5) + l("M70 50q18 0 16 14t-20 12", WHITE, 7) + p("M18 42H72Q72 86 45 86Q18 86 18 42Z", WHITE, EDGE, 2.5) + e(45, 42, 27, 8, "#4a2a16", EDGE, 2.5) + e(80, 90, 7, 5, BROWN, CREAM, 1.5, -25) + e(92, 80, 6, 8, BROWN, CREAM, 1.5, 25) + l("M76 92l8 -4", CREAM, 1.4)],
    ["バター", "butter", "버터", e(50, 76, 46, 18, WHITE, EDGE, 2.5) + p("M16 44L34 32H86L68 44Z", "#ffe58a", "#c9961c", 2.4) + p("M16 44H68V74H16Z", YELLOW, "#c9961c", 2.4) + p("M68 44L86 32V60L68 74Z", GOLD, "#c9961c", 2.4) + l("M24 52h16", WHITE, 4) + l("M62 24L94 8", "#c9ced6", 6) + l("M80 15L96 7", BROWN, 9)],
    ["ステーキ", "steak", "스테이크", e(50, 62, 48, 32, "#4a4f5e", GREY, 3) + p("M16 58Q16 38 40 40Q56 30 74 40Q90 50 82 68Q72 82 54 74Q40 68 30 76Q16 74 16 58Z", "#8a4628", "#d9a070", 3) + l("M30 66l18 -18M46 68l20 -20M62 70l14 -14", "#3e1c0e", 4) + e(52, 54, 8, 6, YELLOW) + steam(30, 28) + steam(62, 28)],
    ["エレベーター", "elevator", "엘리베이터", r(12, 16, 76, 80, SLATE, 4) + r(20, 26, 60, 70, "#c9ced6") + l("M50 26V96", SLATE, 3) + p("M36 2L44 13H28ZM64 13L56 2H72Z", GREEN) + head(36, 52, 9, "#3a2a20") + torso(36, 66, 10, RED) + head(64, 48, 9, BROWN) + torso(64, 62, 10, BLUE) + l("M20 26V96M80 26V96", SLATE, 5)],
    ["チョコレート", "chocolate", "초콜릿", g("rotate(-18 50 50)", r(22, 6, 56, 62, "#7a4526", 4, "#c08a52", 2) + [10, 30, 50].map(function (y) { return r(27, y, 21, 17, "#8f5531", 3, "#b9794a", 1.6) + r(52, y, 21, 17, "#8f5531", 3, "#b9794a", 1.6); }).join("") + p("M18 56L30 50L40 58L52 50L62 58L72 50L82 56V96H18Z", RED) + l("M18 66H82", GOLD, 5) + c(50, 82, 8, GOLD))],
    ["ジャム", "jam", "잼", r(22, 30, 56, 64, "#c23a62", 12, "#f2a0b4", 2.5) + p("M18 14H82L86 34Q74 28 66 34Q58 28 50 34Q42 28 34 34Q26 28 14 34Z", WHITE, RED, 2.5) + l("M26 14l-3 16M42 14l-2 15M58 14l2 15M74 14l3 16M20 23H80", RED, 2.6) + white(32, 48, 36, 32, 6) + p("M50 76Q34 66 40 58Q50 52 60 58Q66 66 50 76Z", RED) + l("M42 58l8 -5l8 5", LEAF, 3.4)],
    ["ジュース", "juice", "주스", l("M54 40L68 4H84", RED, 6) + glass("M22 24H72L66 94H28Z", ORANGE, "M26 40H68L63 90H31Z") + l("M54 40L58 30", RED, 5) + c(76, 30, 18, ORANGE, "#c4611c", 2) + c(76, 30, 13, "#ffd089") + l("M76 17v26M63 30h26M67 21l18 18M85 21L67 39", ORANGE, 2)],
    ["ソファー", "sofa", "소파", r(16, 22, 68, 48, TEAL, 12) + l("M50 28V56", "#1a776e", 3) + r(4, 44, 18, 40, "#1a776e", 8) + r(78, 44, 18, 40, "#1a776e", 8) + r(18, 58, 64, 24, TEAL, 6) + l("M50 60V80", "#1a776e", 3) + r(24, 38, 20, 20, YELLOW, 6) + l("M14 84v9M86 84v9", BROWN, 7)],
    ["ジェット", "jet", "제트기", l("M4 80L30 62M4 62L18 52M20 94L42 74", SKY, 4) + p("M94 6Q86 2 76 10L62 22L22 14L14 22L48 40L32 58L18 56L12 62L30 70L38 88L44 82L42 68L60 52L78 86L86 78L78 38L90 24Q98 14 94 6Z", "#e4ebf2", SLATE, 3) + l("M82 16L74 23", BLUE, 5) + l("M66 36L50 50", RED, 3)],
    ["フォーク", "fork", "포크", g("rotate(35 50 50)", l("M34 8V34M45 8V34M56 8V34M67 8V34", "#aab3c0", 7) + p("M30 32H71Q70 50 56 52V90Q56 97 50 97Q44 97 44 90V52Q31 50 30 32Z", "#c9ced6", SLATE, 2.4) + l("M50 56V88", WHITE, 3))],
    ["ハロウィン", "Halloween", "핼러윈", l("M50 28Q48 10 62 6", LEAF, 8) + e(50, 60, 45, 34, ORANGE, "#b5561a", 2.5) + l("M30 30Q14 60 30 90M70 30Q86 60 70 90", "#c4611c", 3) + p("M26 52L36 38L44 54ZM56 54L64 38L74 52Z", YELLOW, INK, 2) + p("M22 66L34 70L40 66L46 72L54 72L60 66L66 70L78 66Q68 88 50 88Q32 88 22 66Z", YELLOW, INK, 2)]
  ];

  // --- The word school's doing and describing words (Learn English only) ---------------------------
  // No Japanese practice word: they stay out of `all`, so the Japanese course never meets them.
  // One rabbit acts them all: no school word is a rabbit. A describing word stands large under a gold
  // arrow, its opposite small and pale beside it. Groups of class wp-... may move a little where one
  // picture is shown large (language-hell-words.css).
  const FUR = "#b7a5e4", FUR2 = "#9a86d0", FURLINE = "#5f4f96", FROG = "#7cc05c", FROG2 = "#5f9f43", FROGLINE = "#3c6f2c";
  const SAND = "#e3c48d", GLOW = "#ffb91f";
  function mv(name, s) { return '<g class="wp-' + name + '">' + s + "</g>"; }
  function face(kind) {
    const nose = e(0, 4, 2.6, 1.9, "#d9688a");
    const open = p("M-6 7.5q6 2 12 0q0 9 -6 9t-6 -9Z", "#8f2f45") + e(0, 14, 3, 2, PINK);
    const E = {
      calm: eyes(0, -2, 7, 2.6) + smile(0, 8, 3.5),
      wow: c(-7, -3, 4.6, WHITE, FURLINE, 1.5) + c(7, -3, 4.6, WHITE, FURLINE, 1.5) + eyes(0, -3, 7, 2) + e(0, 11, 3.2, 4.2, "#8f2f45"),
      shut: l("M-11 -2q4 4 8 0M3 -2q4 4 8 0", INK, 2.2) + smile(0, 8, 3),
      joy: l("M-11 0q4 -6 8 0M3 0q4 -6 8 0", INK, 2.4) + open,
      open: eyes(0, -2, 7, 2.6) + open,
      sad: eyes(0, 0, 7, 2.6) + l("M-12 -5l7 -3M12 -5l-7 -3", INK, 2) + l("M-4 12q4 -4 8 0", INK, 2.2) + mv("drip", p("M-8 4q-4 7 0 8q4 -1 0 -8ZM8 4q-4 7 0 8q4 -1 0 -8Z", BLUE)),
      angry: eyes(0, 0, 7, 2.6) + l("M-12 -8l8 4M12 -8l-8 4", INK, 3) + l("M-5 12q5 -5 10 0", INK, 2.6),
      eff: l("M-11 -5l6 3l-6 3M11 -5l-6 3l6 3", INK, 2.2) + l("M-4 10h8", INK, 2.4),
      tired: l("M-11 -2h8M3 -2h8", INK, 2.6) + p("M-10 -1h6q-1 3 -3 3t-3 -3ZM4 -1h6q-1 3 -3 3t-3 -3Z", INK) + e(0, 12, 4.5, 5.5, "#8f2f45"),
      pucker: l("M-11 -5l6 3l-6 3M11 -5l-6 3l6 3", INK, 2.2) + c(0, 11, 2.6, "#d9688a", "#8f2f45", 1.5),
      tongue: l("M-11 -2h8M3 -2h8", INK, 2.6) + l("M-6 9h12", INK, 2) + p("M-3.5 9h7v9q-3.5 4 -7 0Z", PINK, "#b84c6d", 1.2),
      yum: star(-7, -2, 5, YELLOW, GOLD) + star(7, -2, 5, YELLOW, GOLD) + l("M-7 8q7 8 14 0", INK, 2.4) + p("M2 11q6 7 7 -2Z", PINK, "#b84c6d", 1.2)
    };
    return E[kind || "calm"] + nose;
  }
  function ears(way, f, ln) {
    const one = function (x, rot) { return e(x, -26, 5.6, 15, f, ln, 2, rot) + e(x, -25, 2.2, 9.5, PINK, "", 0, rot); };
    if (way === "down") return g("rotate(-105 -11 -8)", one(-11, 0)) + g("rotate(105 11 -8)", one(11, 0));
    if (way === "back") return g("rotate(-55 -8 -10)", one(-8, 0)) + g("rotate(-38 6 -12)", one(6, 0));
    return one(-8, -9) + one(8, 9);
  }
  // The rabbit: head at 0,0 (radius 17), feet at 46, ear tips at -41. o: { f face, ear, a arms, l legs, on: over the body, over: over all, col, tilt }
  function bun(x, y, k, o) {
    o = o || {};
    const col = o.col || FUR;
    const limb = function (d) { return l(d, FURLINE, 8) + l(d, col === FUR ? FUR2 : col, 5); };
    return g("translate(" + x + " " + y + ") scale(" + k + ")" + (o.tilt ? " rotate(" + o.tilt + ")" : ""),
      limb(o.l || "M-6 40v5h-5M6 40v5h5") + e(0, 28, 13, 15, col, FURLINE, 2) + e(0, 30, 8, 10, "#ddd2f6") + (o.on || "") +
      ears(o.ear, col, FURLINE) + e(0, 0, 18, 16.5, col, FURLINE, 2) + e(-12, 6, 3.2, 2, PINK) + e(12, 6, 3.2, 2, PINK) + face(o.f) + limb(o.a || "M-10 22l-7 9M10 22l7 9") + (o.over || ""));
  }
  function bunHead(x, y, k, f, o) {
    o = o || {};
    const col = o.col || FUR;
    return g("translate(" + x + " " + y + ") scale(" + k + ")", ears(o.ear, col, FURLINE) + e(0, 0, 18, 16.5, col, FURLINE, 1.4) + e(-12, 6, 3.2, 2, PINK) + e(12, 6, 3.2, 2, PINK) + face(f) + (o.over || ""));
  }
  function frog(x, y, k, o) {
    o = o || {};
    const limb = function (d) { return l(d, FROGLINE, 8) + l(d, FROG2, 5); };
    return g("translate(" + x + " " + y + ") scale(" + k + ")", limb("M-7 40v5h-6M7 40v5h6") + e(0, 28, 14, 15, FROG, FROGLINE, 2) + e(0, 30, 9, 10, "#dcefc4") + c(-10, -12, 7, FROG, FROGLINE, 2) + c(10, -12, 7, FROG, FROGLINE, 2) +
      e(0, 0, 20, 14, FROG, FROGLINE, 2) + c(-10, -12, 4, WHITE) + c(10, -12, 4, WHITE) + c(-10, -12, 2, INK) + c(10, -12, 2, INK) + l("M-9 4q9 7 18 0", INK, 2.2) + limb(o.a || "M-11 22l-7 9M11 22l7 9"));
  }
  function ground(col) { return l("M6 95H94", col || LEAF, 4); }
  function shadow(x, y, w) { return e(x, y, w, 3.5, "#00000033"); }
  function zed(x, y, k) { return g("translate(" + x + " " + y + ") scale(" + k + ")", l("M0 0h10l-10 12h10", BLUE, 3.6)); }
  function note(x, y, k, col) { return g("translate(" + x + " " + y + ") scale(" + k + ")", e(0, 14, 4.5, 3.5, col || RED, "", 0, -20) + l("M4 13V-2q7 1 7 8", col || RED, 2.8)); }
  function waves(x, y, k, col) { return g("translate(" + x + " " + y + ") scale(" + k + ")", l("M0 -6q5 6 0 12M7 -11q9 11 0 22M14 -16q13 16 0 32", col || ORANGE, 3.2)); }
  function spark(x, y, a) { return p("M" + x + " " + (y - a) + "Q" + x + " " + y + " " + (x + a) + " " + y + "Q" + x + " " + y + " " + x + " " + (y + a) + "Q" + x + " " + y + " " + (x - a) + " " + y + "Q" + x + " " + y + " " + x + " " + (y - a) + "Z", YELLOW, GOLD, 1); }
  function bang(x, y) { return l("M" + x + " " + y + "v9", RED, 4) + c(x, y + 15, 2.4, RED); }
  function ask(x, y, k) { return g("translate(" + x + " " + y + ") scale(" + k + ")", l("M-6 -6q0 -8 7 -8t7 7q0 5 -7 8v5", RED, 4.2) + c(1, 13, 2.6, RED)); }
  function book(x, y, k) { return g("translate(" + x + " " + y + ") scale(" + k + ")", p("M0 2Q-10 -4 -20 0V18Q-10 14 0 20Q10 14 20 18V0Q10 -4 0 2Z", RED, "#8f2f22", 2) + p("M0 3Q-9 -2 -17 1V14Q-9 11 0 16Q9 11 17 14V1Q9 -2 0 3Z", WHITE, EDGE, 1.5) + l("M0 3V16M-13 5q5 -1 9 1M-13 9q5 -1 9 1M4 6q5 -2 9 -1M4 10q5 -2 9 -1", EDGE, 1.3)); }
  function carrot(x, y, k, rot) { return g("translate(" + x + " " + y + ") scale(" + k + ") rotate(" + (rot || 0) + ")", l("M0 -12q-7 -4 -8 -12M0 -12v-14M0 -12q7 -4 8 -12", LEAF, 4) + p("M-9 -10q9 -6 18 0q2 14 -9 34q-11 -20 -9 -34Z", ORANGE, "#b5561a", 2) + l("M-7 -2h6M1 5h6M-4 11h4", "#b5561a", 1.8)); }
  function gift(x, y, k) { return g("translate(" + x + " " + y + ") scale(" + k + ")", r(-10, -8, 20, 18, RED, 1, "#8f2f22", 1.5) + r(-2.5, -8, 5, 18, YELLOW) + p("M0 -8q-10 -2 -8 -8q6 -3 8 8q2 -11 8 -8q2 6 -8 8Z", YELLOW, GOLD, 1.5)); }
  function arr(d, tip, col, dash) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round"' + (dash ? ' stroke-dasharray="1 8"' : "") + "/>" + p(tip, col); }
  // The asked one large under the arrow, its opposite small and pale.
  function point(x) { return p("M" + (x - 8) + " 1h16l-8 13Z", GLOW, "#8a5a00", 2); }
  function pale(s, tf) { return '<g opacity=".4"' + (tf ? ' transform="' + tf + '"' : "") + ">" + s + "</g>"; }
  function against(a, b) { return g("translate(-2 22) scale(.76)", a) + pale(b, "translate(66 63) scale(.36)") + point(37); }

  const RABBIT_HOT = c(82, 18, 13, YELLOW, ORANGE, 4) + ground(SAND) + p("M14 94V66q0 -5 5 -5t5 5v28ZM14 80h-5V70M24 84h6V72", LEAF, "#2d6529", 2) + bun(54, 50, 0.95, { f: "tongue", col: "#e79aa6", ear: "down" }) + mv("drip", p("M34 38q-5 8 0 10q5 -2 0 -10ZM76 44q-5 8 0 10q5 -2 0 -10Z", BLUE));
  const RABBIT_COLD = mv("shake", bun(50, 48, 0.9, { f: "eff", col: "#a9c8ee", a: "M-10 22q8 9 14 4M10 22q-8 9 -14 4" })) + p("M12 6H88V94H12Z", "#bfe6f655", "#6fb4d8", 4) + p("M12 6h76v8l-6 12l-6 -12l-6 9l-7 -9l-8 15l-7 -15l-7 8l-7 -8l-6 13l-6 -13l-10 7Z", WHITE, "#8fc4de", 2) + l("M20 34v26M26 40v10", WHITE, 4);
  const WET = cloud(28, 28, GREY) + l("M34 34l-4 10M50 34l-4 10M66 34l-4 10", BLUE, 3.6) + e(50, 92, 40, 6, BLUE) + bun(50, 54, 0.85, { f: "sad", ear: "down", col: "#8f86c9" }) + p("M28 62q-5 8 0 10q5 -2 0 -10ZM74 66q-5 8 0 10q5 -2 0 -10Z", BLUE);
  const DRY = c(84, 16, 11, YELLOW, ORANGE, 3) + ground(SAND) + p("M50 20l7 7l10 -3l1 10l10 3l-3 9l7 7l-7 7l3 9l-10 3l-1 10l-10 -2l-7 8l-7 -8l-10 2l-1 -10l-10 -3l3 -9l-7 -7l7 -7l-3 -9l10 -3l1 -10l10 3Z", FUR, FURLINE, 2) + l("M42 86v8h-6M58 86v8h6", FURLINE, 5) + g("translate(50 50) scale(1.2)", face("joy")) + g("translate(46 26) scale(.8)", ears("", FUR, FURLINE));
  function jar(f) { return p("M24 22H76V30Q86 34 86 44V84Q86 94 76 94H24Q14 94 14 84V44Q14 34 24 30Z", "#dcecf4", EDGE, 3) + f + l("M24 42V78", WHITE, 5); }
  const FULL = c(50, 12, 8, RED) + c(34, 14, 8, GOLD) + c(66, 14, 8, TEAL) + jar([[26, 84, RED], [42, 85, GOLD], [58, 85, TEAL], [74, 84, PINK], [24, 68, BLUE], [40, 70, GREEN], [57, 69, RED], [75, 68, GOLD], [27, 52, PINK], [43, 54, TEAL], [59, 53, ORANGE], [75, 52, BLUE], [34, 38, GOLD], [50, 38, RED], [66, 38, GREEN], [40, 25, BLUE], [58, 25, PINK]].map(function (x) { return c(x[0], x[1], 8.5, x[2], "#00000030", 1); }).join(""));
  const EMPTY = jar(e(50, 86, 28, 4, "#c4dbe6") + e(56, 60, 4, 3, INK) + e(53, 55, 5, 2.5, SKY, EDGE, 1, 40) + e(60, 55, 5, 2.5, SKY, EDGE, 1, -40)) + l("M40 72q-8 -2 -6 -10", GREY, 1.8);
  const HEAVY = ground(BROWN) + bun(50, 60, 0.78, { f: "eff", ear: "down", a: "M-10 20L-20 -14M10 20L20 -14", l: "M-6 38l-8 4v4M6 38l8 4v4" }) + p("M8 44Q6 14 30 8Q54 0 78 8Q96 18 92 44Q50 52 8 44Z", GREY, SLATE, 3) + l("M24 22l10 8M62 18l8 12l10 -2", SLATE, 2.6) + mv("drip", p("M18 56q-4 7 0 9q4 -2 0 -9ZM84 56q-4 7 0 9q4 -2 0 -9Z", BLUE));
  const FEATHER = p("M20 84Q16 34 78 12Q86 62 30 74Z", WHITE, EDGE, 3) + l("M14 92L70 24M34 66l-2 -20M44 54l0 -20M36 64l22 -2M48 50l20 -4", EDGE, 2.4);
  const STRONG = ground(BROWN) + bun(50, 56, 0.85, { f: "joy", a: "M-10 22L-24 4L-22 -30M10 22l14 6l-10 8" }) + l("M6 24H58", SLATE, 5) + r(0, 6, 13, 36, INK, 4) + r(13, 11, 6, 26, SLATE, 2) + r(52, 6, 13, 36, INK, 4) + r(46, 11, 6, 26, SLATE, 2) + spark(84, 26, 9) + spark(90, 48, 6);
  const WEAK = ground(BROWN) + bun(56, 52, 0.9, { f: "eff", ear: "down", a: "M-10 22l-14 18M10 22l-26 20" }) + l("M8 88H48", SLATE, 4) + c(10, 88, 6, INK) + c(46, 88, 6, INK);
  const FAST = ground(GREY) + mv("dash", l("M2 34H26M0 52H20M4 70H24", BLUE, 4)) + g("translate(8 0)", bun(54, 44, 0.85, { f: "joy", ear: "back", tilt: 12, a: "M-10 22l-12 4M10 22l14 -6" })) + r(28, 82, 58, 7, RED, 4, "#8f2f22", 2) + wheel(40, 91, 6) + wheel(74, 91, 6) + p("M28 80l-16 -7l5 9l-12 1l12 4Z", ORANGE, RED, 2);
  const SLOW = ground(LEAF) + p("M8 88Q10 78 24 78H78L82 56q8 -4 10 6q2 26 -14 30H14Q6 92 8 88Z", "#e6bd7a", BROWN, 2.5) + l("M84 56l-4 -14M90 57l4 -14", BROWN, 3) + c(80, 41, 3.5, INK) + c(94, 42, 3.5, INK) + l("M84 74q4 4 7 0", INK, 2) + c(42, 58, 27, "#c9774f", BROWN, 3) + l("M42 58q8 -3 4 -10t-14 0t-2 20t24 0t4 -24", BROWN, 3) + l("M4 93h4M0 88h3", GREY, 3);
  const SOFT = e(50, 80, 46, 16, "#f3b8c8", "#b84c6d", 2.5) + p("M6 74Q2 50 26 54Q50 82 74 54Q98 50 94 74Q90 92 50 92Q10 92 6 74Z", "#f9d3dd", "#b84c6d", 2.5) + bunHead(50, 48, 1.05, "shut") + p("M10 74Q30 60 50 70Q70 60 90 74Q88 92 50 92Q12 92 10 74Z", "#f9d3dd") + l("M12 74Q30 61 50 70Q70 61 88 74", "#b84c6d", 2.4) + l("M24 80q3 4 7 0M68 80q3 4 7 0", "#b84c6d", 2);
  const HARD = p("M10 92Q4 66 26 56Q48 44 72 56Q96 66 90 92Z", GREY, SLATE, 3) + l("M28 72l12 6M62 66l8 12", SLATE, 2.6) + g("rotate(28 62 26)", r(58, 20, 7, 40, WOOD, 2, BROWN, 2) + r(46, 6, 32, 18, SLATE, 3, INK, 2)) + mv("beat", p("M40 52l-10 -10l-2 -14l10 8l6 -12l5 13l12 -4l-8 11Z", YELLOW, ORANGE, 2.5));
  const NEWSHOE = p("M10 78V34Q26 40 40 30Q52 56 78 58Q92 60 92 78Z", RED, "#8f2f22", 3) + r(6, 76, 88, 12, WHITE, 5, EDGE, 2.5) + l("M40 44l9 -7M47 53l9 -8M56 60l7 -8", WHITE, 3.6) + spark(78, 26, 11) + spark(94, 44, 6) + spark(58, 14, 7);
  const OLDSHOE = p("M10 78V36l6 5l5 -7l8 5l11 -8Q52 56 74 58L70 78Z", "#a98d72", BROWN, 3) + p("M72 58q18 0 22 14l-24 4Z", "#a98d72", BROWN, 3) + e(82, 79, 9, 5, SKIN, BROWN, 2) + p("M6 78H72l24 10l-6 5L66 88H8Z", "#d8cdb6", EDGE, 2.5) + r(24, 48, 15, 13, BLUE, 1, INK, 1.5) + l("M22 46l5 5M36 60l5 4M52 48q8 2 4 10M46 56q8 -2 16 4", CREAM, 2.2) + l("M14 20q4 5 0 9M24 16q4 5 0 9", GREEN, 2.4);
  const LOUD = bun(30, 50, 0.9, { f: "open", ear: "back", a: "M-10 22l-6 8M10 22l12 -14" }) + p("M44 46L70 26V72L44 58Z", RED, "#8f2f22", 2.5) + r(39, 46, 8, 13, WHITE, 2, EDGE, 2) + mv("beat", l("M76 40q6 9 0 18M83 30q12 19 0 38M90 20q18 29 0 58", ORANGE, 4));
  const QUIET = bun(36, 50, 0.9, { f: "shut", a: "M-10 22l-7 9M10 22q12 -2 -7 -12" }) + e(76, 84, 18, 11, YELLOW, GOLD, 2) + c(66, 76, 8, YELLOW, GOLD, 2) + l("M61 76q3 3 6 0", INK, 1.8) + p("M58 78l-6 2l6 2Z", ORANGE) + zed(76, 52, 0.9) + zed(88, 36, 0.7) + ground(LEAF);
  const DIRTY = e(50, 92, 42, 6, "#7a5638") + bun(50, 48, 0.95, { f: "calm", over: p("M-16 -8q6 -8 12 -2q2 8 -6 8q-8 2 -6 -6ZM4 -14q10 -3 11 5q-6 6 -11 -5ZM-8 24q8 -5 14 1q3 10 -7 9q-12 1 -7 -10ZM6 36q7 -3 6 5l-7 1Z", "#7a5638") }) + l("M18 22q4 4 0 8M84 16q4 4 0 8", GREY, 1.6) + e(18, 20, 3, 2, INK) + e(84, 14, 3, 2, INK) + e(80, 46, 3, 2, INK) + e(16, 50, 3, 2, INK) + l("M22 62q-6 -5 0 -10t0 -10M78 74q6 -5 0 -10", "#8a9a3a", 3);
  const SHINY = bun(50, 48, 0.95, { f: "joy" }) + spark(18, 24, 9) + spark(84, 34, 9) + spark(80, 70, 7);
  function mug(x) { return l("M70 44q20 -2 18 14t-20 14", TEAL, 8) + p("M16 32H74V80Q74 90 64 90H26Q16 90 16 80Z", TEAL, "#125a53", 2.5) + e(45, 32, 29, 6, "#125a53") + (x || ""); }
  const BROKEN = g("rotate(-14 26 60)", p("M12 32H44L36 46L46 58L34 70L42 90H22Q12 90 12 80Z", TEAL, "#125a53", 2.5)) + g("translate(8 2) rotate(12 70 60)", l("M74 46q18 -2 16 12t-18 12", TEAL, 8) + p("M52 34H78V80Q78 90 68 90H50L42 72L54 60L44 48Z", TEAL, "#125a53", 2.5)) + p("M44 92l6 -8l5 8ZM58 14l7 6l-9 3ZM36 12l3 9l-8 -3Z", TEAL, "#125a53", 1.5) + mv("beat", l("M48 26V12M36 28l-6 -8M60 28l8 -8", RED, 3.6));
  const ELEPHANT = e(50, 52, 34, 27, GREY, SLATE, 2.5) + l("M28 70V91M44 74V91M60 74V91M76 66V91", SLATE, 14) + l("M28 70V90M44 74V90M60 74V90M76 66V90", GREY, 10) + l("M18 44q-9 6 -6 18", SLATE, 3) + c(78, 42, 18, GREY, SLATE, 2.5) + e(66, 42, 10, 15, "#a4acb8", SLATE, 2.5) + l("M92 48q8 16 -2 30", SLATE, 11) + l("M92 48q8 16 -2 30", GREY, 7) + c(84, 38, 2.8, INK);
  const MOUSE = e(0, 0, 9, 6, "#d6a37c", BROWN, 1.8) + c(6, -6, 4, PINK, BROWN, 1.5) + c(9, -1, 1.3, INK) + l("M-9 1q-9 0 -8 -8", BROWN, 1.8);
  const LONGSNAKE = l("M8 84Q22 52 36 74T64 68T86 34", FROGLINE, 17) + l("M8 84Q22 52 36 74T64 68T86 34", FROG, 12) + l("M20 68l4 7M44 80l3 -8M66 66l5 6M78 50l8 3", GOLD, 4) + e(86, 30, 12, 10, FROG, FROGLINE, 2.4) + eyes(87, 27, 4.5, 2) + l("M97 33l8 2", RED, 2.2);
  const SHORTSNAKE = l("M34 78H56", FROGLINE, 27) + l("M34 78H56", FROG, 22) + l("M36 70v15", GOLD, 5) + c(60, 70, 15, FROG, FROGLINE, 2.5) + c(55, 66, 3.6, WHITE) + c(66, 66, 3.6, WHITE) + eyes(60.5, 66, 5.5, 2) + l("M56 76q4 3 8 0", INK, 2.2) + l("M18 78h6", FROGLINE, 6);
  const GIRAFFE = l("M30 66V92M40 68V92M56 68V92M66 64V92", "#b9812b", 7) + e(48, 60, 22, 14, YELLOW, "#b9812b", 2.5) + p("M58 58L64 16H78L70 62Z", YELLOW, "#b9812b", 2.5) + e(76, 16, 15, 9, YELLOW, "#b9812b", 2.5) + l("M68 8V0M76 7V0", "#b9812b", 3) + c(74, 13, 2.2, INK) + l("M80 20q4 1 7 -2", INK, 1.8) + p("M38 54h8v7h-8ZM52 60h7v7h-7ZM66 28h6v6h-6ZM64 42h6v6h-6Z", "#b9812b");
  const BALL = c(50, 50, 42, RED, "#8f2f22", 3) + p("M10 38Q50 58 90 38Q94 50 90 62Q50 82 10 62Q6 50 10 38Z", WHITE) + c(50, 50, 42, "", "#8f2f22", 3) + eyes(50, 52, 11, 4) + smile(50, 60, 7) + l("M22 26q6 -10 16 -13", "#f3a79d", 5);
  const CUBE = r(8, 8, 84, 84, BLUE, 4, "#23507e", 4) + eyes(50, 48, 14, 5) + l("M38 66h24", INK, 4);

  // [word, drawing]
  const MORE = [
    // At home
    ["eat", ground() + bun(44, 48, 0.98, { f: "open", a: "M-10 22l-7 9M10 22l10 -6" }) + mv("chew", carrot(73, 66, 1, 97)) + l("M54 74l4 6M46 74l1 7M62 80l5 4", ORANGE, 3)],
    ["drink", bun(30, 50, 0.95, { f: "shut", a: "M-10 22l-7 9M10 22l14 6" }) + p("M48 38H94L86 94H56Z", "#e9f6fb", EDGE, 3) + p("M51 56H91L86 91H57Z", BLUE) + l("M39 59L56 32L70 84", RED, 4.5) + c(76, 68, 3, SKY) + c(66, 78, 2.5, SKY) + c(80, 82, 2.5, SKY)],
    ["cook", bun(34, 54, 0.9, { f: "joy", a: "M-10 22l-7 9M10 22l14 4", over: p("M-13 -13V-24q-10 -3 -5 -12q5 -7 11 -3q7 -8 14 0q8 -3 11 3q4 9 -5 12v11Z", WHITE, EDGE, 2) }) + l("M54 78H64", INK, 6) + p("M60 74H98Q98 88 86 88H72Q60 88 60 74Z", SLATE, INK, 2.5) + mv("toss", e(79, 38, 16, 5.5, GOLD, BROWN, 2.5, -14)) + l("M68 62q-4 -5 0 -9M90 62q4 -5 0 -9", GREY, 2.6) + p("M66 98q-6 -4 0 -9q3 4 5 -1q8 5 2 10ZM84 98q-6 -4 0 -9q3 4 5 -1q8 5 2 10Z", ORANGE)],
    ["write", p("M34 74H96L88 98H22Z", WHITE, EDGE, 2.5) + bun(32, 40, 0.85, { a: "M-10 22l-6 10M10 22l16 6" }) + g("rotate(24 66 60)", r(61, 8, 11, 62, YELLOW, 1, GOLD, 2) + r(61, 2, 11, 9, PINK, 2, "#b84c6d", 1.5) + p("M61 70h11l-5.5 14Z", CREAM, BROWN, 1.5) + p("M64.5 79h4l-2 5Z", INK)) + l("M40 86q4 -7 7 0t7 0", BLUE, 3)],
    ["clean", ground(GREY) + bun(38, 46, 0.93, { f: "calm", a: "M-10 22l24 4M10 22l12 4", over: p("M-17 -8Q0 -24 17 -8L20 -3Q0 -12 -20 -3Z", RED, "#8f2f22", 1.5) }) + mv("sweep", l("M56 38L74 80", WOOD, 5) + p("M66 78l16 -6l14 20l-26 4Z", GOLD, BROWN, 2.5) + l("M72 84l5 10M80 80l8 12", BROWN, 2)) + spark(82, 28, 9) + spark(66, 14, 6) + spark(16, 84, 6) + c(92, 66, 3, GREY) + c(97, 74, 2, GREY)],
    ["sleep", e(48, 88, 46, 9, "#cfe0b8", LEAF, 2) + mv("breathe", p("M30 84Q32 52 62 54Q92 56 92 84Z", BLUE, "#23507e", 2.5) + l("M44 62l6 20M60 56l4 28M76 58l2 26", SKY, 3)) + g("translate(28 68) rotate(-14)", ears("down", FUR, FURLINE) + e(0, 0, 18, 16, FUR, FURLINE, 2) + face("shut")) + zed(50, 34, 0.9) + zed(66, 18, 1.2) + zed(86, 2, 1.5)],
    // Moving
    ["walk", ground() + l("M8 90h5M20 90h5", BROWN, 4) + mv("step", bun(50, 46, 0.98, { a: "M-10 22l-10 8M10 22l14 6", l: "M-4 38l-12 8M4 38l9 8h5" })) + l("M74 70V92", WOOD, 4) + c(74, 68, 4, GOLD)],
    ["run", ground() + mv("dash", l("M2 40H18M0 56H16M4 72H18", GREY, 3.6)) + bun(58, 44, 0.93, { f: "wow", ear: "back", tilt: 14, a: "M-9 22l-14 -2l-4 9M9 22l12 6l8 -8", l: "M-5 38l-17 2l-4 -8M5 38l15 4l-2 9" }) + e(14, 22, 8, 5.5, YELLOW, INK, 2) + l("M12 17v10M17 17v10", INK, 2.4) + e(12, 14, 5, 3, SKY, EDGE, 1.2, 30) + p("M22 22l5 1l-5 2Z", INK) + e(22, 91, 8, 4, "#cbb893") + e(12, 88, 5, 3.5, "#cbb893")],
    ["jump", shadow(50, 94, 20) + ground() + mv("hop", bun(50, 42, 0.88, { f: "joy", a: "M-10 20l-13 -11M10 20l13 -11", l: "M-6 38l-9 -2l-2 8M6 38l9 -2l2 8" })) + l("M34 90q-4 -5 0 -9M66 90q4 -5 0 -9M50 90v-7", GOLD, 3.2)],
    ["swim", p("M0 58q8 -7 16 0t16 0t16 0t16 0t16 0t20 0V98H0Z", SKY) + mv("float", bunHead(56, 42, 1, "joy", { over: l("M-17 -3H17", INK, 3) + c(-7, -3, 5.5, "#bfe6f6", INK, 2) + c(7, -3, 5.5, "#bfe6f6", INK, 2) }) + l("M70 60l18 -12", FURLINE, 9) + l("M70 60l18 -12", FUR2, 6)) + p("M0 68q8 -7 16 0t16 0t16 0t16 0t16 0t20 0V98H0Z", BLUE) + l("M8 82q6 -5 12 0M40 88q6 -5 12 0M72 82q6 -5 12 0", SKY, 3) + p("M18 54q-7 -9 -1 -13M26 52q-2 -8 4 -11", "", BLUE, 3)],
    ["sit", ground(BROWN) + l("M34 70L28 93M66 70L72 93M36 82H64", BROWN, 5) + r(26, 65, 48, 8, WOOD, 3, BROWN, 2) + bun(50, 34, 0.9, { l: "M-6 36l-7 1v11M6 36l7 1v11", a: "M-10 20l3 12M10 20l-3 12" })],
    ["stand", ground(BROWN) + pale(l("M10 72L6 93M30 72L34 93", BROWN, 5) + r(4, 67, 32, 7, WOOD, 3, BROWN, 2)) + bun(62, 48, 1.02, { a: "M-10 20l-4 15M10 20l4 15" }) + arr("M30 58V26", "M22 28h16l-8 -13Z", GREEN)],
    // Eyes and ears
    ["see", mv("float", e(74, 22, 21, 7, GREY, SLATE, 2.5) + p("M62 18q0 -14 12 -14t12 14Z", SKY, SLATE, 2) + c(62, 23, 2.2, YELLOW) + c(74, 25, 2.2, YELLOW) + c(86, 23, 2.2, YELLOW)) + p("M66 30L56 66H94L82 30Z", "#f7cf4f66") + ground() + bun(28, 54, 0.85, { f: "wow", a: "M-10 20l-10 -10M10 20l11 -9" }) + bang(50, 12)],
    ["look", ground() + l("M80 94V72", LEAF, 4) + p("M80 84q12 -10 14 -2q-4 8 -14 2Z", LEAF) + e(80, 68, 7, 5, RED, INK, 1.8) + c(87, 67, 2.5, INK) + c(78, 67, 1.3, INK) + c(82, 70, 1.3, INK) + bun(30, 48, 0.98, { a: "M-10 22l-7 9M10 22l14 -6" }) + l("M56 62L48 74", BROWN, 5) + c(60, 48, 17, "#dcf1fa", GOLD, 4.5) + e(58, 48, 9.5, 11, WHITE, FURLINE, 2) + c(62, 50, 5.5, INK) + c(64, 47, 1.8, WHITE) + '<path d="M72 58L78 63" stroke="' + RED + '" stroke-width="2.5" stroke-dasharray="3 3"/>'],
    ["watch TV", l("M64 12L56 2M70 12L80 2", SLATE, 3) + r(38, 12, 58, 44, INK, 5) + r(43, 17, 48, 34, SKY, 3) + p("M43 51V42q12 -12 22 0q10 -8 26 0v9Z", GREEN) + e(66, 34, 7, 6, ORANGE) + p("M58 34l-8 -6v12Z", ORANGE) + c(70, 32, 1.3, INK) + r(50, 56, 34, 6, SLATE, 2) + ground(BROWN) + g("translate(32 66) scale(.8)", ears("", FUR, FURLINE) + e(0, 28, 17, 18, FUR, FURLINE, 2) + e(0, 0, 18, 16.5, FUR, FURLINE, 2) + c(0, 38, 6, WHITE, FURLINE, 1.5)) + p("M56 78h18l-3 16H59Z", WHITE, RED, 2.5) + c(60, 76, 4, CREAM, GOLD, 1.2) + c(66, 74, 4, CREAM, GOLD, 1.2) + c(71, 76, 4, CREAM, GOLD, 1.2)],
    ["hear", bun(34, 56, 0.9, { f: "wow", a: "M-10 20l-10 -8M10 20l12 -12" }) + mv("beat", l("M58 40q-7 -8 0 -16M66 46q-13 -14 0 -28M74 52q-20 -20 0 -40", ORANGE, 3.6)) + g("translate(84 32) rotate(14)", p("M-12 8Q-10 -14 0 -14T12 8L15 13H-15Z", GOLD, BROWN, 2.5) + c(0, 16, 3.5, BROWN) + l("M0 -14v-5", BROWN, 4)) + ground()],
    ["listen", bun(48, 52, 1, { f: "shut", over: l("M-18 -2Q-18 -21 0 -21T18 -2", INK, 4) + r(-24, -8, 9, 16, RED, 4, INK, 1.5) + r(15, -8, 9, 16, RED, 4, INK, 1.5) }) + mv("float", note(82, 24, 1.1, TEAL) + note(12, 34, 0.9, ORANGE) + note(90, 56, 0.8, BLUE))],
    ["read", ground(BROWN) + bun(50, 44, 0.98, { f: "calm", a: "M-10 22l-4 8M10 22l4 8", over: c(-7, -2, 5.5, "", INK, 1.8) + c(7, -2, 5.5, "", INK, 1.8) + l("M-1.5 -2h3", INK, 1.8) }) + book(50, 66, 1.5)],
    // Giving and taking
    ["buy", r(52, 62, 46, 32, WOOD, 2, BROWN, 2.5) + frog(78, 42, 0.62) + r(50, 60, 50, 8, BROWN, 2) + p("M48 6H100V20q-6 7 -13 0q-6 7 -13 0q-6 7 -13 0q-6 7 -13 0Z", RED, "#8f2f22", 2) + p("M61 6h13v14q-6 7 -13 0ZM87 6h13v14q-6 7 -13 0Z", WHITE) + carrot(88, 52, 0.45, 90) + bun(24, 52, 0.88, { a: "M-10 22l-7 9M10 22l16 -8" }) + c(48, 52, 8, YELLOW, GOLD, 3) + l("M48 48v8", GOLD, 2.6)],
    ["give", ground() + bun(24, 52, 0.82, { f: "joy", a: "M-10 22l-7 9M10 22l16 -2" }) + frog(80, 52, 0.8, { a: "M-11 22l-9 -4M11 22l7 9" }) + mv("nudge", gift(52, 64, 1.05)) + arr("M40 88H60", "M58 81v14l11 -7Z", GREEN) + p("M80 22q-8 -6 -5 -11q4 -3 5 2q1 -5 5 -2q3 5 -5 11Z", RED)],
    ["lend", bun(22, 40, 0.74, { f: "calm", a: "M-10 22l-7 9M10 22l15 0" }) + frog(80, 42, 0.72, { a: "M-11 22l-9 -2M11 22l7 9" }) + book(51, 48, 0.72) + arr("M30 13H64", "M62 6v14l12 -7Z", GREEN) + arr("M72 90H36", "M38 83v14l-12 -7Z", GREY, 1) + p("M14 98l8 -12l8 12Z", GLOW, "#8a5a00", 1.5)],
    ["borrow", bun(22, 40, 0.74, { f: "joy", a: "M-10 22l-7 9M10 22l15 0" }) + frog(80, 42, 0.72, { a: "M-11 22l-9 -2M11 22l7 9" }) + book(51, 48, 0.72) + arr("M72 13H42", "M44 6v14l-12 -7Z", GREEN) + arr("M36 90H70", "M68 83v14l12 -7Z", GREY, 1) + p("M14 98l8 -12l8 12Z", GLOW, "#8a5a00", 1.5)],
    ["send", ground() + r(4, 56, 22, 26, RED, 4, "#8f2f22", 2) + r(12, 82, 6, 12, SLATE) + l("M9 64h12", INK, 3) + bun(42, 54, 0.8, { f: "joy", a: "M-10 22l-7 9M10 20l13 -14" }) + mv("float", g("rotate(-14 76 26)", p("M58 22q-14 -14 -20 0q4 8 20 6ZM94 22q14 -14 14 0q-4 8 -14 6Z", WHITE, EDGE, 2) + r(56, 14, 40, 26, WHITE, 2, EDGE, 2.5) + l("M57 16L76 30L95 16", EDGE, 2.5) + c(76, 29, 4, RED))) + '<path d="M54 50Q58 46 62 44" fill="none" stroke="' + BLUE + '" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>'],
    ["find", p("M0 74H40L48 96H92L98 74V100H0Z", "#9a7048") + l("M0 74H40M94 74H100", LEAF, 4) + bun(24, 34, 0.82, { f: "yum", a: "M-10 20l-6 -10M10 20l16 8" }) + r(52, 72, 38, 22, BROWN, 2, INK, 2.2) + p("M52 72Q50 52 62 50H86Q94 54 90 72Z", WOOD, INK, 2.2) + c(62, 72, 5.5, YELLOW, GOLD, 2) + c(72, 69, 5.5, YELLOW, GOLD, 2) + c(82, 72, 5.5, YELLOW, GOLD, 2) + r(68, 78, 7, 7, GOLD, 1) + mv("beat", spark(62, 34, 9) + spark(82, 30, 11) + spark(96, 48, 6))],
    // With your hands
    ["open", bun(24, 52, 0.88, { f: "wow", a: "M-10 20l-8 -8M10 22l16 -4" }) + p("M48 62H94V94H48Z", BLUE, "#23507e", 2.5) + r(67, 62, 8, 32, YELLOW) + g("rotate(-34 48 60)", r(46, 50, 50, 10, BLUE, 2, "#23507e", 2.5)) + l("M70 62q-9 -3 0 -7t0 -8t0 -7", SLATE, 3) + mv("hop", c(71, 26, 10, YELLOW, GOLD, 2) + eyes(71, 24, 4, 1.6) + l("M66 29q5 4 10 0", INK, 1.8)) + arr("M95 48V26", "M88 28h14l-7 -11Z", GREEN)],
    ["close", ground(BROWN) + r(12, 74, 76, 20, "#c9774f", 4, BROWN, 2.5) + p("M12 62q0 -6 6 -6H82q6 0 6 6v4H12Z", "#c9774f", BROWN, 2.5) + p("M14 66l-8 10l10 2l4 -9l8 11l8 -12h38l6 12l5 -11l7 7l4 -10Z", PINK, "#b84c6d", 2) + mv("press", bun(50, 28, 0.75, { f: "eff", l: "M-6 36l-14 2M6 36l14 2", a: "M-10 20l-7 15M10 20l7 15" })) + arr("M92 14V38", "M84 36h16l-8 13Z", GREEN)],
    ["push", ground() + mv("nudge", c(72, 60, 31, GREY, SLATE, 3) + l("M58 44l10 6M78 40l6 12M64 74l12 4", SLATE, 2.6)) + bun(26, 54, 0.85, { f: "eff", ear: "back", tilt: 16, a: "M8 18l16 -3M8 25l16 0", l: "M-5 38l-14 6M4 38l-6 12" }) + arr("M40 13H64", "M62 5v16l13 -8Z", GREEN)],
    ["pull", p("M56 78H100V100H56Z", "#9a7048") + mv("tug", carrot(78, 62, 1.5, 0)) + p("M54 80h46v20H54Z", "#9a7048") + l("M54 80H100", LEAF, 4) + l("M2 95H54", LEAF, 4) + bun(28, 56, 0.85, { f: "eff", ear: "back", tilt: -18, a: "M4 18L26 6M6 26L28 10", l: "M-3 38l10 8M4 38l14 4" }) + l("M48 50L74 26", WOOD, 4) + arr("M52 12H30", "M32 4v16l-13 -8Z", GREEN)],
    ["throw", ground() + bun(30, 50, 0.9, { f: "open", tilt: 8, a: "M-10 22l-12 6M10 18l14 -14", l: "M-6 38l-10 6M6 38l10 5h5" }) + '<path d="M54 34Q66 14 82 20" fill="none" stroke="' + GREY + '" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/>' + mv("nudge", c(88, 26, 9, RED, "#8f2f22", 2.5) + l("M81 23q7 4 14 0", WHITE, 2)) + arr("M66 52H82", "M80 44v16l13 -8Z", GREEN)],
    ["catch", ground() + bun(36, 50, 0.9, { f: "wow", a: "M-10 22l-12 -8M10 20l16 -8" }) + p("M54 52Q50 32 62 30Q80 28 82 44Q84 60 68 64Q56 64 54 52Z", WOOD, BROWN, 3) + c(68, 45, 9, RED, "#8f2f22", 2.5) + l("M61 43q7 4 14 0", WHITE, 2) + mv("beat", l("M84 28l8 -6M88 42h9M84 56l8 5", GOLD, 3.6)) + l("M80 16Q92 8 98 8", GREY, 3)],
    // How big, what shape
    ["big", ELEPHANT + pale(g("translate(14 86)", MOUSE)) + point(50)],
    ["small", pale(g("translate(30 24) scale(.72)", ELEPHANT)) + g("translate(20 80) scale(1.5)", MOUSE) + p("M12 42h16l-8 13Z", GLOW, "#8a5a00", 2)],
    ["long", LONGSNAKE + pale(SHORTSNAKE, "translate(60 66) scale(.36)") + point(42)],
    ["short", g("translate(-4 6)", SHORTSNAKE) + pale(LONGSNAKE, "translate(40 -2) scale(.6)") + p("M32 28h16l-8 13Z", GLOW, "#8a5a00", 2)],
    ["tall", ground() + GIRAFFE + pale(bun(14, 78, 0.36)) + p("M30 6h16l-8 13Z", GLOW, "#8a5a00", 2)],
    ["round", against(BALL, CUBE)],
    // Hot, cold, full, empty
    ["hot", against(RABBIT_HOT, RABBIT_COLD)], ["cold", against(RABBIT_COLD, RABBIT_HOT)], ["wet", against(WET, DRY)], ["dry", against(DRY, WET)], ["full", against(FULL, EMPTY)], ["empty", against(EMPTY, FULL)],
    // Feelings
    ["happy", bunHead(50, 64, 1.6, "joy") + spark(12, 26, 8) + spark(90, 30, 8) + p("M88 62q-8 -6 -5 -11q4 -3 5 2q1 -5 5 -2q3 5 -5 11ZM12 66q-8 -6 -5 -11q4 -3 5 2q1 -5 5 -2q3 5 -5 11Z", RED)],
    ["sad", cloud(30, 26, GREY) + bunHead(50, 62, 1.28, "sad", { ear: "down" }) + e(50, 93, 26, 4, SKY)],
    ["angry", bunHead(54, 64, 1.45, "angry", { col: "#e58a86", ear: "back" }) + mv("beat", p("M10 40q-8 -4 -3 -10q-3 -8 6 -8q5 -7 11 0q6 2 2 9q0 9 -8 7Z", WHITE, EDGE, 2) + p("M88 42q-8 -4 -3 -10q-3 -8 6 -8", "", EDGE, 2.5) + l("M80 10l-4 8l8 -1l-4 8", RED, 3.6))],
    ["sleepy", mv("nod", bunHead(48, 62, 1.28, "tired", { ear: "down" })) + c(63, 74, 9, "#bfe6f6cc", SKY, 2) + zed(76, 22, 0.9) + zed(88, 8, 1.1)],
    ["hungry", bun(34, 54, 0.9, { f: "tongue", ear: "down", a: "M-10 20q2 12 6 12M10 20q-2 12 -6 12", over: l("M-7 27l3 4l4 -4l4 4l3 -4", RED, 2.4) }) + c(56, 40, 2.5, WHITE, EDGE, 1.5) + c(61, 34, 3.5, WHITE, EDGE, 1.5) + p("M60 30q-6 -14 8 -16q8 -14 20 -4q14 2 10 14q0 10 -14 10q-14 6 -24 -4Z", WHITE, EDGE, 2.2) + carrot(80, 19, 0.48, 60) + e(74, 88, 20, 6, WHITE, EDGE, 2.5) + e(74, 87, 11, 3, "#e8e2d2")],
    ["thirsty", ground(SAND) + c(12, 14, 10, YELLOW, ORANGE, 3) + bun(34, 52, 0.92, { f: "tongue", ear: "down", col: "#d9a79c", a: "M-10 20l12 -6M10 20l-10 -5" }) + c(56, 42, 2.5, WHITE, EDGE, 1.5) + c(61, 36, 3.5, WHITE, EDGE, 1.5) + p("M60 32q-6 -14 8 -16q8 -14 20 -4q14 2 10 14q0 10 -14 10q-14 6 -24 -4Z", WHITE, EDGE, 2.2) + p("M80 13q-9 11 0 15q9 -4 0 -15Z", BLUE) + p("M64 78H86L83 94H67Z", "#e9f6fb", EDGE, 2.5)],
    // Taste
    ["sweet", bunHead(36, 60, 1.45, "joy") + l("M78 50V96", WHITE, 6) + l("M78 50V96", EDGE, 1.5) + c(78, 32, 20, PINK, "#b84c6d", 2.5) + l("M78 32q6 -3 3 -8t-12 0t-1 15t18 1t3 -19", WHITE, 4) + p("M14 24q-8 -6 -5 -11q4 -3 5 2q1 -5 5 -2q3 5 -5 11Z", RED)],
    ["sour", mv("shake", bunHead(36, 60, 1.45, "pucker")) + g("rotate(-20 78 34)", p("M56 34q4 -16 22 -16t22 16q-4 16 -22 16t-22 -16Z", YELLOW, GOLD, 3) + l("M66 30q5 -7 12 -7", WHITE, 3)) + p("M84 12q10 -8 14 0q-6 7 -14 0Z", LEAF) + p("M66 66a17 17 0 0 0 32 0Z", YELLOW, GOLD, 2.5) + l("M82 68v10M76 68l-3 8M88 68l3 8", WHITE, 2.4)],
    ["spicy", bunHead(36, 58, 1.2, "open", { col: "#ea8178", ear: "back" }) + mv("beat", p("M42 76Q56 62 70 66Q66 72 84 68Q76 76 92 80Q78 82 84 90Q70 84 62 90Q60 82 42 76Z", ORANGE, RED, 2.5) + p("M48 77q12 -6 22 -3q-4 3 6 5q-14 5 -28 -2Z", YELLOW)) + p("M64 22Q82 16 88 30Q92 44 76 54Q82 40 74 34Q66 32 64 22Z", RED, "#8f2f22", 2.5) + l("M66 22q-6 -4 -4 -12", LEAF, 5)],
    ["salty", bunHead(34, 62, 1.4, "tongue") + g("rotate(140 78 28)", p("M66 20H90L94 48H62Z", "#e9f6fb", EDGE, 2.5) + r(64, 34, 28, 13, WHITE) + p("M64 20q2 -14 14 -14t14 14Z", SLATE, INK, 2) + c(72, 14, 1.6, WHITE) + c(78, 11, 1.6, WHITE) + c(84, 14, 1.6, WHITE)) + mv("drip", c(56, 50, 2, WHITE, EDGE, 1.3) + c(62, 58, 2, WHITE, EDGE, 1.3) + c(54, 62, 2, WHITE, EDGE, 1.3) + c(66, 68, 2, WHITE, EDGE, 1.3) + c(60, 74, 2, WHITE, EDGE, 1.3)) + p("M54 96q14 -18 40 0Z", WHITE, EDGE, 2.2)],
    ["bitter", bunHead(34, 58, 1.4, "tongue", { col: "#a9c48a" }) + r(66, 34, 26, 44, "#7a4a2c", 5, INK, 2.2) + r(72, 22, 14, 13, "#d8cdb6", 2, EDGE, 2) + r(66, 46, 26, 20, WHITE) + p("M79 49q-9 6 -4 14q9 -2 4 -14Z", LEAF) + l("M58 92q8 5 16 1", SLATE, 3) + e(84, 91, 10, 5, SLATE) + e(84, 90, 7, 3, "#3c5a1e") + l("M70 14q-5 -5 0 -9M80 14q-5 -5 0 -9", "#7d9a3e", 3)],
    ["delicious", bunHead(36, 46, 1.3, "yum") + mv("float", g("rotate(-16 78 26)", p("M58 36Q58 12 78 12T98 36Z", GREY, SLATE, 2.5) + c(78, 9, 4, GOLD, BROWN, 1.5) + l("M66 30q2 -10 9 -12", WHITE, 3))) + e(62, 86, 34, 8, WHITE, EDGE, 2.5) + p("M40 82q0 -18 22 -18t22 18Z", CREAM, GOLD, 2.5) + p("M44 74q18 -20 36 0q-4 9 -8 1q-5 8 -10 0q-5 7 -9 0q-4 6 -9 -1Z", RED, "#8f2f22", 2) + steam(70, 62) + steam(80, 64)],
    // How it moves, how it feels
    ["heavy", against(HEAVY, FEATHER)], ["strong", against(STRONG, WEAK)], ["fast", against(FAST, SLOW)], ["slow", against(SLOW, FAST)], ["soft", against(SOFT, HARD)], ["hard", against(HARD, SOFT)],
    // In the morning
    ["wake up", c(82, 18, 12, YELLOW, ORANGE, 3) + mv("beat", l("M82 0v2M97 6l-2 2M67 6l2 2", ORANGE, 3)) + bun(42, 42, 0.88, { f: "tired", a: "M-10 20L-22 -4M10 20L22 -4" }) + p("M8 94V74Q30 60 50 68Q76 60 78 94Z", BLUE, "#23507e", 2.5) + l("M22 72l2 20M42 68l2 24M62 68l2 24", SKY, 3) + mv("shake", c(88, 78, 10, WHITE, RED, 4) + l("M88 72v6l4 2", INK, 2) + c(81, 66, 4, RED) + c(95, 66, 4, RED) + l("M82 87l-3 6M94 87l3 6", RED, 3))],
    ["wash", bun(50, 42, 0.9, { f: "shut", a: "M-10 20L-14 2M10 20L14 2", over: c(-7, -16, 6, WHITE, SKY, 1.5) + c(4, -19, 7, WHITE, SKY, 1.5) + c(13, -13, 5, WHITE, SKY, 1.5) }) + p("M8 62H92Q92 90 74 90H26Q8 90 8 62Z", WHITE, EDGE, 3) + l("M26 90l-4 7M74 90l4 7", GOLD, 5) + [14, 26, 38, 62, 74, 86].map(function (x, i) { return c(x, 60 - i % 2 * 4, 8, "#eef9fd", SKY, 1.5); }).join("") + mv("float", c(18, 30, 5, "#bfe6f699", SKY, 2) + c(84, 24, 7, "#bfe6f699", SKY, 2) + c(90, 42, 4, "#bfe6f699", SKY, 2))],
    ["put on", ground(BROWN) + bun(50, 52, 0.98, { f: "calm", a: "M-10 12L-20 -6M10 12L20 -6" }) + mv("press", p("M26 22L8 44l12 9l8 -9V70H72V44l8 9l12 -9L74 22Q50 14 26 22Z", RED, "#8f2f22", 2.5) + l("M29 52H71M29 60H71", WHITE, 4)) + g("translate(50 24) scale(.900)", ears("", FUR, FURLINE)) + e(50, 20, 13, 4, "#8f2f22") + arr("M92 58V76", "M84 74h16l-8 13Z", GREEN)],
    ["wear", ground(BROWN) + bun(50, 50, 1, { f: "calm", a: "M-10 22q-14 2 -4 12M10 22q14 -8 14 -16", on: p("M-14 18Q0 12 14 18L15 38Q0 44 -15 38Z", RED, "#8f2f22", 2) + l("M-14 25H14M-14 32H14", WHITE, 3), over: r(-14, -8, 12, 9, INK, 3) + r(2, -8, 12, 9, INK, 3) + l("M-3 -5h6M-14 -5h-4M14 -5h4", INK, 2.2) + l("M-11 -5l4 -2M5 -5l4 -2", GREY, 1.6) + p("M-13 14Q0 21 13 14L14 19Q0 26 -14 19Z", GOLD, BROWN, 1.5) + r(5, 18, 6, 14, GOLD, 1, BROWN, 1.5) }) + spark(16, 28, 8) + spark(86, 60, 7) + spark(84, 14, 6)],
    ["forget", ground() + bun(66, 52, 0.9, { f: "wow", a: "M-10 22l-8 9M10 20q10 -8 2 -16" }) + mv("float", ask(40, 22, 1.1) + ask(92, 22, 0.8)) + g("translate(20 78)", l("M-7 -10q0 -9 7 -9t7 9", BROWN, 3.5) + r(-15, -10, 30, 24, GREEN, 4, "#2d6529", 2.5) + r(-15, -2, 30, 4, YELLOW)) + '<path d="M40 88h10" stroke="' + GREY + '" stroke-width="3.5" stroke-dasharray="1 7" stroke-linecap="round"/>'],
    ["wait", ground(GREY) + bun(42, 48, 0.95, { f: "tired", a: "M-10 22l20 6M10 22l-20 6" }) + c(82, 26, 15, WHITE, SLATE, 4) + mv("tick", l("M82 26V16", INK, 3)) + l("M82 26h7", INK, 3) + l("M82 41V94", SLATE, 5) + g("translate(4 82) scale(.200)", SLOW) + l("M28 12L42 26M28 20L36 28M30 10q8 6 12 6", "#ffffffaa", 1.5)],
    // What it is like
    ["new", against(NEWSHOE, OLDSHOE)], ["old", against(OLDSHOE, NEWSHOE)], ["loud", against(LOUD, QUIET)], ["quiet", against(QUIET, LOUD)], ["dirty", against(DIRTY, SHINY)], ["broken", against(BROKEN, mug())]
  ];

  const PICS = {};
  LIST.forEach(function (x) {
    if (!x[3]) return;
    [].concat(x[0]).forEach(function (w) { PICS[w] = { en: x[1], kr: x[2], body: x[3] }; });
  });
  const all = Object.keys(PICS);
  // Kept as "en:eat": get() draws them, `more` lists them.
  const more = MORE.map(function (x) {
    PICS["en:" + x[0]] = { en: x[0], kr: x[0], body: x[1] };
    return "en:" + x[0];
  });

  function has(word) { return Object.prototype.hasOwnProperty.call(PICS, word); }
  function get(word, lang, opts) {
    if (!has(word)) return null;
    const x = PICS[word];
    const name = lang === "jp" ? "ことばの絵" : lang === "kr" ? x.kr : x.en;
    const a11y = opts && opts.quiet ? ' aria-hidden="true"' : ' role="img" aria-label="' + name + '"';
    return {
      name: name,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="100%" height="100%" focusable="false"' + a11y + ">" + x.body + "</svg>"
    };
  }

  window.LANGUAGE_HELL_WORD_PICS = { all: all, more: more, has: has, get: get };
}());
