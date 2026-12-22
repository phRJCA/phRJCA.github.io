/* Language Hell word school, the Sounds tab: pairs of English words that differ in one sound Japanese and
   Korean speakers mix up, with a short tip and a small original drawing for each word that
   language-hell-word-pics.js does not have. Data and drawings only; language-hell-words.js loads this file
   with the pictures and runs the rounds. Clips: assets/audio/language-hell/en-words (the school's own).

   GROUPS: { id, name, tip: {en, jp, kr}, pairs: [[word, word]] }   WORD[word] = { en, jp, kr }
   svg(word): the drawing, or "" when word-pics has it. Checked by tools/language-hell-words-check.mjs. */
(function () {
  "use strict";
  const RAW = [
    ["lr", "L · R", ["L: the tongue tip touches behind the teeth. R: it touches nothing.", "Lは舌先を前歯の裏につける。Rはどこにもつけない。", "L은 혀끝을 앞니 뒤에 붙이고, R은 아무 데도 붙이지 않아요."], [
      [["light", "明かり", "불빛"], ["right", "右", "오른쪽"]],
      [["glass", "グラス", "유리잔"], ["grass", "草", "풀"]],
      [["lock", "錠", "자물쇠"], ["rock", "岩", "바위"]],
      [["clown", "ピエロ", "광대"], ["crown", "王冠", "왕관"]]]],
    ["th", "TH · S", ["TH: the tongue tip comes out between the teeth.", "THは舌先を歯の間に軽く出す。", "TH는 혀끝을 이 사이로 살짝 내밀어요."], [
      [["mouth", "口", "입"], ["mouse", "ねずみ", "쥐"]],
      [["think", "考える", "생각하다"], ["sink", "流し", "싱크대"]],
      [["thumb", "親指", "엄지손가락"], ["sum", "足し算", "덧셈"]],
      [["thick", "厚い", "두꺼운"], ["sick", "病気", "아픈"]]]],
    ["bv", "B · V", ["B: both lips close. V: the top teeth touch the lower lip.", "Bは両唇を閉じる。Vは上の歯を下唇に当てる。", "B는 두 입술을 닫고, V는 윗니를 아랫입술에 대요."], [
      [["boat", "ボート", "보트"], ["vote", "投票", "투표"]],
      [["best", "一番", "최고"], ["vest", "ベスト", "조끼"]],
      [["base", "塁", "야구 베이스"], ["vase", "花びん", "꽃병"]],
      [["ban", "禁止", "금지"], ["van", "ワゴン車", "승합차"]]]],
    ["fp", "F · P", ["F: the top teeth touch the lower lip, and the air flows. P: the lips close, then pop.", "Fは上の歯を下唇に当てて息を出す。Pは唇を閉じてはじく。", "F는 윗니를 아랫입술에 대고 숨을 내보내고, P는 입술을 닫았다 터뜨려요."], [
      [["fan", "扇風機", "선풍기"], ["pan", "フライパン", "프라이팬"]],
      [["coffee", "コーヒー", "커피"], ["copy", "コピー", "복사"]],
      [["fork", "フォーク", "포크"], ["pork", "豚肉", "돼지고기"]],
      [["four", "四つ", "넷"], ["pour", "注ぐ", "따르다"]]]],
    ["ie", "I · EE", ["I: short, the mouth relaxed. EE: long, the lips in a smile.", "Iは短く、口の力を抜く。EEは長く、口を横に引く。", "I는 입에 힘을 빼고 짧게, EE는 입을 옆으로 당겨 길게 발음해요."], [
      [["ship", "船", "배"], ["sheep", "羊", "양"]],
      [["chick", "ひよこ", "병아리"], ["cheek", "ほお", "볼"]],
      [["hill", "丘", "언덕"], ["heel", "かかと", "뒤꿈치"]],
      [["bin", "ごみ箱", "쓰레기통"], ["bean", "豆", "콩"]]]],
    ["au", "A · U", ["A: the mouth wide open. U: short, the mouth half open.", "Aは口を大きく横に開ける。Uは軽く開けて短く。", "A는 입을 크게 벌리고, U는 살짝 벌려 짧게 발음해요."], [
      [["cap", "野球帽", "야구 모자"], ["cup", "カップ", "컵"]],
      [["bag", "かばん", "가방"], ["bug", "虫", "벌레"]],
      [["hat", "ぼうし", "모자"], ["hut", "小屋", "오두막"]],
      [["cat", "ねこ", "고양이"], ["cut", "切る", "자르다"]]]]
  ];
  const WORD = {};
  const GROUPS = RAW.map(function (g) {
    return {
      id: g[0], name: g[1], tip: { en: g[2][0], jp: g[2][1], kr: g[2][2] },
      pairs: g[3].map(function (two) { return two.map(function (w) { WORD[w[0]] = { en: w[0], jp: w[1], kr: w[2] }; return w[0]; }); })
    };
  });

  // --- Drawings: 100 x 100, the colours of language-hell-word-pics.js -----------------------------
  const INK = "#1a1208", SKIN = "#f0b184", RED = "#d4483a", GOLD = "#e8a923", YELLOW = "#f7cf4f", BLUE = "#3d80c4", SKY = "#8cc3e6";
  const GREEN = "#5aa448", LEAF = "#3f8a3a", BROWN = "#8b5a33", WOOD = "#c08a52", GREY = "#8a93a0", SLATE = "#5d6780", PINK = "#ea8fa9";
  const WHITE = "#fffdf6", EDGE = "#8c826c", TEAL = "#23978b", ORANGE = "#e98236";
  function at(f, s, w) { return ' fill="' + (f || "none") + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"' : "") + "/>"; }
  function c(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + at(f, s, w); }
  function e(x, y, a, b, f, s, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '"' + at(f, s, w); }
  function p(d, f, s, w) { return '<path d="' + d + '"' + at(f, s, w); }
  function l(d, s, w) { return p(d, "", s || INK, w || 2.5); }
  function r(x, y, w, h, f, q, s, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '"' + at(f, s, k); }
  function g(tf, s) { return '<g transform="' + tf + '">' + s + "</g>"; }
  function face(x, y, k) { return c(x, y, k, SKIN) + p("M" + (x - k) + " " + y + "a" + k + " " + k + " 0 0 1 " + 2 * k + " 0q" + -k + " " + -k * 0.7 + " " + -2 * k + " 0Z", BROWN) + c(x - k * 0.4, y + 2, k * 0.12, INK) + c(x + k * 0.4, y + 2, k * 0.12, INK); }
  function ball(x, y) { return c(x, y, 14, RED) + e(x - 5, y - 6, 4, 2.6, "#ee9287"); }
  const cupBody = p("M22 36h48v28q0 20-20 20h-8q-20 0-20-20Z", BLUE) + l("M70 44q18-2 18 12t-19 14", BLUE, 6) + e(46, 36, 24, 6, "#2c639b");
  const D = {
    light: function () { return l("M50 8v18", SLATE, 4) + p("M34 40q0-14 16-14t16 14l10 14H24Z", TEAL) + c(50, 58, 9, YELLOW) + l("M50 74v14M28 68l-9 12M72 68l9 12", GOLD, 5); },
    right: function () { return p("M10 38h42V18l38 32-38 32V62H10Z", BLUE); },
    glass: function () { return p("M26 14h48l-7 74H33Z", "#dcecf3", SLATE, 3) + p("M29 44h42l-4 41H33Z", SKY) + l("M36 22l4 34", WHITE, 4); },
    grass: function () { return r(6, 80, 88, 12, BROWN, 4) + p("M8 82Q14 50 6 36q14 12 14 34 0-34 12-50 0 22-2 42 8-24 22-38-8 24-8 44 6-26 18-40-2 24-4 42 8-18 26-28-12 22-10 40Z", GREEN) + l("M30 78q0-22 2-34M58 78q2-18 6-28", LEAF, 3); },
    lock: function () { return l("M32 46V32a18 18 0 0136 0v14", SLATE, 8) + r(20, 44, 60, 46, GOLD, 8) + c(50, 62, 6, INK) + p("M47 64h6l3 14H44Z", INK); },
    rock: function () { return p("M8 84L18 48l22-24 28 6 22 28 4 26Z", GREY) + p("M40 24l28 6-14 20-22-4Z", "#b3bac4") + l("M54 50l8 34M32 46L22 84M54 50l36 8", SLATE, 2.5); },
    clown: function () { return c(20, 46, 14, ORANGE) + c(80, 46, 14, ORANGE) + c(50, 52, 30, WHITE, EDGE, 2) + p("M32 24L50 2l18 22Z", BLUE) + c(50, 5, 5, YELLOW) + c(50, 54, 8, RED) + c(38, 42, 3.4, INK) + c(62, 42, 3.4, INK) + p("M32 62q18 24 36 0-18 8-36 0Z", RED) + c(30, 58, 4, PINK) + c(70, 58, 4, PINK); },
    crown: function () { return p("M12 28l20 22 18-34 18 34 20-22-8 50H20Z", YELLOW, GOLD, 3) + r(18, 74, 64, 12, GOLD, 3) + c(12, 26, 5, RED) + c(50, 14, 5, RED) + c(88, 26, 5, RED) + c(34, 80, 3.6, BLUE) + c(50, 80, 3.6, RED) + c(66, 80, 3.6, BLUE); },
    mouth: function () { return p("M6 46q20-24 34-20 10 6 20 0 14-4 34 20-20 34-44 34T6 46Z", RED) + p("M16 47q34-10 68 0-14 22-34 22T16 47Z", "#5c1512") + p("M24 45q26-7 52 0l-4 8H28Z", WHITE) + e(50, 64, 15, 6, PINK); },
    mouse: function () { return l("M78 74q18 2 14-16t2-20", PINK, 4) + e(52, 66, 32, 22, GREY) + c(30, 42, 13, GREY) + c(30, 42, 7, PINK) + c(48, 40, 13, GREY) + c(48, 40, 7, PINK) + e(28, 64, 18, 15, GREY) + c(24, 60, 3, INK) + c(11, 67, 4, PINK) + l("M18 70l-12 6M20 73l-8 10", SLATE, 2) + e(40, 88, 7, 4, PINK) + e(66, 88, 7, 4, PINK); },
    think: function () { return p("M14 98q0-20 22-20t22 20Z", TEAL) + face(36, 60, 20) + l("M31 71h9", INK, 2.4) + c(58, 40, 3.6, WHITE, EDGE, 2) + c(64, 32, 5, WHITE, EDGE, 2) + p("M62 22q-4-14 11-15 10-6 16 4 10 4 2 13-6 8-15 3-10 4-14-5Z", WHITE, EDGE, 2) + l("M75 14q1-4 5-3 4 3-1 6v2", BLUE, 2.6) + c(79, 23, 1.6, BLUE); },
    sink: function () { return l("M50 40V22q0-10 12-10t12 10v6", GREY, 7) + r(40, 36, 20, 6, SLATE, 3) + p("M10 44h80l-8 34q-2 8-10 8H28q-8 0-10-8Z", WHITE, EDGE, 3) + p("M20 52h60l-5 22H25Z", SKY) + l("M74 32v16", BLUE, 4) + r(6, 40, 88, 7, GREY, 3); },
    thumb: function () { return p("M34 46q14-10 14-30 0-10 9-9 11 2 9 18l-3 15h18q9 0 9 8t-5 9q4 9-4 12 2 8-6 11 0 9-10 9H42l-8-5Z", SKIN, BROWN, 2.5) + r(10, 42, 24, 46, BLUE, 4) + l("M66 57h16M66 69h12M64 80h10", BROWN, 2.2); },
    sum: function () { return r(8, 20, 84, 60, LEAF, 6, WOOD, 5) + l("M20 42l7-6v28", WHITE, 4.5) + l("M36 50h12M42 44v12", YELLOW, 4) + l("M57 42l7-6v28", WHITE, 4.5) + l("M74 46h11M74 55h11", YELLOW, 4); },
    thick: function () { return p("M14 40l52-12 22 12-50 14Z", RED) + p("M14 40l24 14v34L14 72Z", "#a93327") + p("M38 54l50-14v32L38 88Z", WHITE, EDGE, 2) + l("M42 62l44-12M42 69l44-12M42 76l44-12", EDGE, 1.8) + p("M38 82l50-14v5L38 90Z", RED) + l("M6 40v32M1 45l5-6 5 6M1 67l5 6 5-6", BLUE, 3.5); },
    sick: function () { return p("M14 98q0-20 32-20t32 20Z", SKY) + face(46, 52, 30) + r(24, 24, 44, 12, "#cfe6f2", 5, BLUE, 2) + e(30, 62, 6, 4, "#e5577d") + e(62, 62, 6, 4, "#e5577d") + l("M38 70q8-6 16 0", INK, 2.6) + g("rotate(-24 54 68)", r(54, 65, 34, 6, WHITE, 3, EDGE, 2) + l("M56 68h16", RED, 2.6)); },
    boat: function () { return p("M8 58h84q-4 24-20 24H28Q12 82 8 58Z", RED) + r(8, 54, 84, 8, WHITE, 3, EDGE, 2) + l("M36 40l34 48", WOOD, 5) + e(74, 92, 5, 8, WOOD) + face(48, 34, 13) + p("M34 56q0-11 14-11t14 11Z", YELLOW) + l("M4 94q8-6 16 0t16 0 16 0 16 0 16 0 12-2", BLUE, 4); },
    vote: function () { return p("M32 8h36v44H32Z", WHITE, EDGE, 2.5) + l("M40 28l8 8 13-16", RED, 5) + p("M14 46h72v44H14Z", BLUE) + p("M8 40h84v12H8Z", "#2c639b") + r(26, 43, 48, 5, INK, 2) + p("M32 30h36v15H32Z", "", EDGE, 0.1); },
    best: function () { return p("M30 4h16l8 30H40ZM70 4H54l-8 30h14Z", RED) + c(50, 60, 30, YELLOW, GOLD, 5) + l("M43 52l9-7v31M43 76h17", "#8a5a08", 6); },
    vest: function () { return p("M28 10l22 26 22-26 12 10q-8 14 2 28v42H54l-4-6-4 6H14V48q10-14 2-28Z", TEAL) + l("M50 36v50M28 10l22 26 22-26", "#14635b", 3) + c(56, 50, 2.6, YELLOW) + c(56, 62, 2.6, YELLOW) + c(56, 74, 2.6, YELLOW) + l("M24 64h14M64 64h14", "#14635b", 3); },
    base: function () { return p("M0 62h100v36H0Z", WOOD) + p("M50 40l38 22-38 22-38-22Z", WHITE, EDGE, 3) + p("M12 62v7l38 22 38-22v-7L50 84Z", "#ddd4bd", EDGE, 2) + c(74, 22, 13, WHITE, EDGE, 2) + l("M66 13q6 9 0 18M82 13q-6 9 0 18", RED, 2.2); },
    vase: function () { return l("M50 46V24M46 46Q38 34 34 26M54 46q8-10 12-18", LEAF, 3.5) + c(50, 17, 9, RED) + c(32, 23, 8, PINK) + c(68, 24, 8, YELLOW) + c(50, 17, 3, YELLOW) + c(32, 23, 3, WHITE) + c(68, 24, 3, ORANGE) + p("M38 44h24q-2 10 6 18 8 12-4 30H36Q24 74 32 62q8-8 6-18Z", BLUE) + l("M31 68q19 8 38 0", WHITE, 3.5); },
    ban: function () { return c(50, 50, 36, WHITE, RED, 11) + l("M25 25l50 50", RED, 11); },
    van: function () { return p("M6 30q0-8 8-8h50q8 0 14 10l8 16 8 4v24H6Z", ORANGE) + p("M62 30h4q4 0 8 8l5 11H62Z", "#cfe6f2") + r(14, 30, 18, 18, "#cfe6f2", 3) + r(37, 30, 18, 18, "#cfe6f2", 3) + r(6, 58, 88, 5, WHITE) + c(26, 77, 10, INK) + c(26, 77, 4, GREY) + c(74, 77, 10, INK) + c(74, 77, 4, GREY); },
    fan: function () { return r(46, 62, 8, 24, SLATE) + r(28, 84, 44, 9, SLATE, 4) + c(50, 40, 33, "#e6eff4", GREY, 4) + g("translate(50 40)", [0, 120, 240].map(function (a) { return g("rotate(" + a + ")", p("M0 0Q-16-10-8-26 6-30 10-18 10-8 0 0Z", BLUE)); }).join("")) + c(50, 40, 5, INK); },
    pan: function () { return g("rotate(-35 50 50)", r(62, 45, 40, 10, BROWN, 5)) + c(40, 58, 33, SLATE) + c(40, 58, 26, "#39415a") + p("M26 60q-2-14 12-15 16-2 17 12 2 14-13 15-14 0-16-12Z", WHITE) + c(41, 58, 7, YELLOW); },
    copy: function () { const page = function (x, y) { return r(x, y, 42, 54, WHITE, 3, EDGE, 2.5) + c(x + 13, y + 14, 6, RED) + l("M" + (x + 24) + " " + (y + 12) + "h11M" + (x + 8) + " " + (y + 28) + "h26M" + (x + 8) + " " + (y + 36) + "h26M" + (x + 8) + " " + (y + 44) + "h18", BLUE, 3); }; return page(10, 8) + page(48, 38) + l("M62 14q18 0 18 14M74 23l6 7 6-7", LEAF, 4); },
    pork: function () { return p("M14 56Q10 30 38 24q30-8 44 14 12 22-6 38-20 14-44 6Q16 74 14 56Z", "#f4c9b8", "#c9695f", 4) + p("M24 56q-2-18 18-22 22-4 30 12 6 14-6 22-14 8-30 4-11-4-12-16Z", "#e2766d") + p("M34 52q8-10 20-6M38 64q12 6 24-4", "", "#f6d7ca", 4) + c(68, 40, 6, WHITE, EDGE, 2); },
    four: function () { return ball(30, 30) + ball(70, 30) + ball(30, 70) + ball(70, 70); },
    pour: function () { return g("rotate(38 36 28)", r(20, 8, 32, 40, TEAL, 6) + p("M20 14l-10-4v10l10 2Z", TEAL) + l("M52 16q12 0 12 11t-12 11", TEAL, 5)) + l("M27 40Q24 50 26 72", SKY, 7) + p("M10 60h44l-5 32H15Z", "#dcecf3", SLATE, 3) + p("M14 74h36l-3 15H17Z", SKY); },
    sheep: function () { return l("M34 74v16M46 76v14M60 76v14M70 74v16", INK, 5) + [[34, 48], [48, 40], [62, 44], [72, 56], [60, 66], [44, 68], [32, 62], [52, 54]].map(function (q) { return c(q[0], q[1], 14, WHITE, EDGE, 2); }).join("") + e(52, 55, 24, 15, WHITE) + e(20, 52, 12, 15, "#4a3a30") + e(32, 42, 7, 4, "#4a3a30") + c(16, 50, 2.4, WHITE) + c(24, 50, 2.4, WHITE) + e(20, 36, 9, 6, WHITE, EDGE, 2); },
    chick: function () { return l("M42 82v10h-6M58 82v10h6", ORANGE, 4) + c(50, 60, 27, YELLOW) + c(50, 32, 19, YELLOW) + c(43, 30, 3, INK) + c(57, 30, 3, INK) + p("M44 36h12l-6 9Z", ORANGE) + p("M24 54q-12 6-8 20 12 0 14-10ZM76 54q12 6 8 20-12 0-14-10Z", GOLD) + l("M46 14l4 5 4-5", GOLD, 3); },
    cheek: function () { return face(44, 50, 36) + l("M36 68q8 7 16 0", INK, 3) + c(24, 62, 8, PINK) + c(64, 62, 11, "#e5577d") + p("M72 66l19-1-5 6 11 10-7 8-11-11-6 6Z", BLUE); },
    hill: function () { return c(76, 22, 10, YELLOW) + p("M0 90Q14 34 46 34T100 90Z", GREEN) + p("M0 90q10-22 26-22t30 22Z", LEAF) + l("M46 34V14", BROWN, 4) + p("M46 12l18 7-18 7Z", RED); },
    heel: function () { return p("M34 4h26v40q0 10 14 18 18 8 18 18 0 6-8 6H40q-14 0-14-16 0-12 6-22Z", SKIN, BROWN, 2.5) + p("M32 54q-6 8-6 16 0 16 14 16h8q-2-22-16-32Z", RED) + p("M4 58l14 8-2-8 0 0M4 72h14", "", BLUE, 0.1) + p("M2 66h12v-7l11 11-11 11v-7H2Z", BLUE); },
    bin: function () { return p("M22 32h56l-6 60H28Z", GREY) + l("M38 42l3 40M50 42v40M62 42l-3 40", SLATE, 4) + r(16, 22, 68, 10, SLATE, 4) + l("M40 20q0-8 10-8t10 8", SLATE, 5); },
    bean: function () { return g("rotate(-20 50 50)", p("M18 40q4-24 28-20 10 2 14 10 6 8 18 8 16 4 12 22-6 20-32 20-44 0-40-40Z", "#9c4a2c") + p("M28 36q4-10 14-8", "", "#d08a68", 5) + e(60, 38, 6, 3, "#f0d9b5")); },
    cap: function () { return p("M16 62q0-38 36-38 30 0 32 38Z", BLUE) + p("M14 62h70q14 2 14 9 0 5-8 5-30-8-70-2-8 0-6-12Z", RED) + l("M52 24q-14 12-14 38M52 24q14 12 14 38", "#2c639b", 2.5) + c(52, 23, 4, RED); },
    cup: function () { return cupBody; },
    bug: function () { return l("M30 46L14 36M28 60H10M32 74L18 86M70 46l16-10M72 60h18M68 74l14 12M42 24l-8-14M58 24l8-14", INK, 4) + c(50, 28, 13, INK) + e(50, 60, 25, 29, RED) + l("M50 32v57", INK, 3.5) + c(39, 50, 5, INK) + c(61, 50, 5, INK) + c(38, 68, 5, INK) + c(62, 68, 5, INK) + c(45, 25, 2.4, WHITE) + c(55, 25, 2.4, WHITE); },
    hut: function () { return r(24, 48, 52, 42, WOOD) + l("M34 50v40M44 50v40M56 50v40M66 50v40", BROWN, 2.5) + p("M42 90V68q0-8 8-8t8 8v22Z", "#4a2c16") + p("M50 8L6 54q12 6 18 0 8 6 14 0 6 6 12 0 6 6 12 0 6 6 14 0 6 6 18 0Z", GOLD) + l("M50 14L28 48M50 14v34M50 14l22 34", BROWN, 2.2); },
    cut: function () { return p("M6 54h88v36H6Z", WHITE, EDGE, 2.5) + l("M12 72h34", EDGE, 3) + l("M46 72L78 30M46 72L58 22", GREY, 8) + c(52, 18, 10, "", RED, 6) + c(82, 24, 10, "", RED, 6) + c(63, 46, 3, INK); }
  };
  function svg(w) { return D[w] ? '<svg viewBox="0 0 100 100" aria-hidden="true">' + D[w]() + "</svg>" : ""; }

  window.LANGUAGE_HELL_SOUNDS = { GROUPS: GROUPS, WORD: WORD, svg: svg };
})();
