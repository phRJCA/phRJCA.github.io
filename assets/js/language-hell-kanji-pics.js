/* Kanji picture hints: for the school's kanji that a picture can carry honestly, an original little
   drawing built on the character's own strokes, which turns into the character, and one memory line.
   These are memory pictures, not the characters' history. Not loaded by anything yet.

     const K = window.LANGUAGE_HELL_KANJI_PICS;
     if (K && K.has("山")) {
       const pic = K.make("山");                 // { el, set(t) }, el an <svg> (aria-hidden)
       box.appendChild(pic.el);                  // t 0 = the picture, 1 = the character in ink
       pic.set(0.5);                             // animate t from 0 to 1, then show the tile's text
       line.textContent = K.line("山", "en");    // "en", "jp" or "kr"
     }
     K.chars("電車");                            // ["電", "車"]: the characters of a word that have one

   Lines up like the kana one (language-hell-kana-pics.js): the glyph's em box is 0-100 both ways
   (Noto Sans JP 600, line-height 1), the svg's viewBox is -25 -25 150 150, so it is drawn 1.5em
   square, centred on the glyph. make(ch, { ink: "#f1e8d2" }) ends in light ink for a dark ground.
   Each stroke: k = points on the glyph's centre line, p = the same number of points in the drawing
   (left out: same place), c colour, w width in the drawing, z width on the character, s: 1 = a
   smooth line (else straight pieces). b / f: details behind / in front, which fade. */
(function () {
  "use strict";

  const INK = "#1a1208";
  const SKIN = "#f0b184";
  const RED = "#cf4436";
  const GOLD = "#d99616";
  const YELLOW = "#f7cf4f";
  const BLUE = "#2f6fb3";
  const SKY = "#a9d5f0";
  const TEAL = "#1f8a80";
  const GREEN = "#4f9443";
  const LEAF = "#8cc06a";
  const BROWN = "#8b5a33";
  const WOOD = "#b98050";
  const GREY = "#7d8590";
  const PURPLE = "#7a55a8";
  const PINK = "#f0a3b6";
  const WHITE = "#fffdf6";
  const DARK = "#3a4050";
  const WIDTH = 11;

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
  function eyes(x, y, gap, r) { return c(x - gap, y, r || 2.2, INK) + c(x + gap, y, r || 2.2, INK); }
  function smile(x, y, w) { return l("M" + (x - w) + " " + y + "q" + w + " " + w + " " + 2 * w + " 0", INK, 2.2); }
  function head(x, y, r, hair) {
    return c(x, y, r, SKIN) + p("M" + (x - r) + " " + y + "a" + r + " " + r + " 0 0 1 " + 2 * r + " 0q" + (-r) + " " + (-r * 0.7) + " " + (-2 * r) + " 0Z", hair || BROWN) +
      eyes(x, y + r * 0.08, r * 0.4, r * 0.14) + smile(x, y + r * 0.45, r * 0.25);
  }
  function rays(x, y, r1, r2, n, col) {
    let d = "";
    for (let i = 0; i < n; i += 1) {
      const a = i * 2 * Math.PI / n;
      d += "M" + round(x + r1 * Math.cos(a)) + " " + round(y + r1 * Math.sin(a)) + "L" + round(x + r2 * Math.cos(a)) + " " + round(y + r2 * Math.sin(a));
    }
    return l(d, col, 5);
  }
  function round(v) { return Math.round(v * 10) / 10; }
  // One stroke: centre line, colour, drawing width, drawing points, extras.
  function S(k, col, w, pts, more) { return Object.assign({ k: k, c: col, w: w, p: pts }, more || {}); }
  const SM = { s: 1 };

  const PICS = {
    "一": {
      s: [S([4,54.5, 50,54.5, 96,54.5], WOOD, 19, [4,56, 50,54, 96,53])],
      b: l("M-8 72H108", GREEN, 5) + l("M14 72l-4 -8M18 72l2 -9M82 72l-3 -8M86 72l5 -7", GREEN, 2.6),
      f: e(96, 53, 6, 9.5, "#e8c08a", BROWN, 2) + e(96, 53, 2.5, 4, "", BROWN, 1.6) + l("M20 52h18M48 58h24", BROWN, 2)
    },
    "二": {
      s: [S([14,28.5, 86,28.5], RED, 11, [14,30, 86,26], { z: 11.5 }), S([6,87, 95,87], RED, 12, [6,86, 95,88], { z: 12 })],
      b: p("M22 40Q50 34 78 40Q74 76 50 76Q26 76 22 40Z", BLUE) + e(50, 40, 28, 6, WHITE, BLUE, 2) + l("M30 56q20 8 40 0", WHITE, 3),
      f: l("M17 29v-.1M11 87v-.1M76 27v.1M84 88v.1", GOLD, 9)
    },
    "三": {
      s: [S([12,23.5, 88,23.5], "#e8823a", 15, [14,23.5, 80,23.5]), S([19,56, 80,56], RED, 13, [30,56, 80,56]), S([6,90, 94,90], TEAL, 17, [8,90, 82,90])],
      b: p("M-14 -2H114V112H-14Z", SKY),
      f: p("M80 23L96 12V35Z", "#e8823a") + p("M80 56L94 46V66Z", RED) + p("M82 90L100 77V103Z", TEAL) + c(22, 22, 2.6, INK) + c(36, 55, 2.4, INK) + c(18, 88, 3, INK) + c(8, 8, 3, "", WHITE, 2) + c(14, -1, 2, "", WHITE, 2) + c(10, 44, 2.6, "", WHITE, 2)
    },
    "四": {
      s: [
        S([14,18, 14,99], BROWN, 11), S([14,23, 86,23], BROWN, 11), S([86,18, 86,98], BROWN, 11), S([14,87, 86,87], BROWN, 11),
        S([39,28, 37,48, 33,60, 24,69], RED, 13, [39,28, 40,48, 32,62, 22,70], SM),
        S([59,28, 59,54, 60,63, 68,65, 80,62], RED, 13, [57,28, 56,48, 61,62, 72,68, 81,66], SM)
      ],
      b: p("M14 23H86V87H14Z", SKY) + c(50, 66, 9, YELLOW) + p("M20 82Q36 66 52 78Q66 68 80 82Z", LEAF),
      f: l("M6 98H94", WOOD, 7) + l("M14 24H86", GOLD, 3)
    },
    "八": {
      s: [
        S([34,38, 30,62, 22,84, 10,98], "#d9536a", 12, [34,36, 28,62, 14,76, 4,90], SM),
        S([25,22, 63,22, 63,22, 67,50, 76,80, 92,98], "#d9536a", 11.5, [28,22, 62,22, 62,22, 70,50, 80,74, 98,86], SM)
      ],
      b: l("M40 36Q34 70 36 92Q36 104 26 104M50 38Q52 76 44 96M56 38Q60 74 58 92Q58 104 70 104M38 36Q14 50 6 62Q0 70 -6 66M58 36Q86 44 96 58Q102 68 110 62", "#e57a8b", 8),
      f: p("M20 24Q14 -18 45 -18Q76 -18 70 24Q58 40 45 40Q30 40 20 24Z", "#e05a70") + l("M24 8H67", WHITE, 7) + c(36, 25, 6, WHITE) + c(55, 25, 6, WHITE) + c(36, 26, 2.8, INK) + c(55, 26, 2.8, INK) + e(45.5, 35, 5, 3.5, "#8c2a3c") +
        c(12, 86, 2, WHITE) + c(18, 76, 2, WHITE) + c(84, 86, 2, WHITE) + c(77, 74, 2, WHITE)
    },
    "十": {
      s: [S([50,9, 50,102], WOOD, 14), S([5,50.5, 96,50.5], BROWN, 14)],
      b: e(50, 103, 34, 9, "#a9805a"),
      f: l("M40 40L60 61M60 40L40 61M44 40L60 56M40 45L56 61", "#e6c65a", 3.4) + l("M59 60q8 6 6 16M42 61q-8 6 -4 14", "#e6c65a", 3)
    },
    "日": {
      s: [
        S([21.5,16, 21.5,101], "#d9641c", 11), S([21.5,21, 78.5,21], "#d9641c", 11), S([78.5,16, 78.5,101], "#d9641c", 11),
        S([27,54, 73,54], "#d9641c", 10.5), S([27,89, 73,89], "#d9641c", 11)
      ],
      b: rays(50, 57, 56, 68, 12, GOLD) + c(50, 57, 52, YELLOW),
      f: eyes(50, 37, 11, 3.4) + smile(50, 70, 9) + c(34, 70, 4, PINK) + c(66, 70, 4, PINK)
    },
    "月": {
      s: [
        S([35,14, 35,48, 30,74, 21,90, 9,100], GOLD, 12, [35,14, 24,44, 22,68, 28,88, 44,100], SM),
        S([30,19, 77,19], GOLD, 11), S([78,14, 78,60, 78,90, 76,96, 70,97, 59,96], GOLD, 11, null, SM),
        S([35,43, 73,43], "#aebbd8", 10.5, [20,44, 90,42]), S([33,66.5, 73,66.5], "#aebbd8", 11, [8,68, 82,66])
      ],
      b: p("M-14 -14H114V114H-14Z", "#26335c") + p("M62 -6A58 58 0 1 0 98 92A50 50 0 0 1 62 -6Z", "#ffe27a"),
      f: c(100, 8, 2.6, WHITE) + c(94, 44, 1.8, WHITE) + c(-2, 4, 2, WHITE) + c(104, 70, 2.2, WHITE) + c(2, 58, 1.6, WHITE)
    },
    "火": {
      s: [
        S([50,10, 50,48, 55,66, 70,84, 92,97], RED, 12, [54,4, 48,40, 56,62, 72,82, 92,96], SM),
        S([50,48, 44,66, 31,84, 9,97], RED, 12, [48,40, 40,66, 28,84, 8,96], SM),
        S([24,29, 21,46, 11,61], "#e8823a", 10.5, [20,26, 14,42, 14,58], SM),
        S([86,31, 79,48, 70,63], "#e8823a", 10.5, [84,24, 90,42, 76,60], SM)
      ],
      b: p("M50 -16Q66 8 68 28Q76 22 78 14Q100 46 92 70Q84 100 50 100Q16 100 8 70Q0 46 22 14Q24 28 32 32Q28 4 50 -16Z", "#f59b3a") + p("M50 30Q70 52 70 72Q70 96 50 96Q30 96 30 72Q30 52 50 30Z", YELLOW),
      f: l("M14 108L86 96M14 96L86 108", BROWN, 10)
    },
    "水": {
      s: [
        S([50,9, 50,60, 50,90, 47,96, 39,97, 30,96], BLUE, 12, [50,4, 54,40, 46,80, 46,96, 36,98, 28,92], SM),
        S([6,39, 36,39, 36,39, 30,60, 21,76, 9,90], BLUE, 11, [8,42, 34,36, 34,36, 30,60, 22,76, 6,86], SM),
        S([90,27, 75,44, 60,58], BLUE, 11, [92,26, 76,40, 58,58], SM),
        S([53,30, 58,52, 66,66, 78,80, 93,91], BLUE, 12, [52,32, 58,56, 68,66, 80,76, 96,90], SM)
      ],
      b: p("M50 -16Q86 30 98 60Q106 104 50 108Q-6 104 2 60Q14 30 50 -16Z", SKY),
      f: c(78, 4, 4, BLUE) + c(92, 12, 2.6, BLUE) + c(14, 12, 3, BLUE) + l("M14 66q6 -5 12 0M70 98q6 -5 12 0", WHITE, 3)
    },
    "木": {
      s: [
        S([50,9, 50,102], BROWN, 14), S([6,38, 94,38], BROWN, 9, [10,42, 90,42]),
        S([47,40, 38,58, 25,74, 8,89], BROWN, 9, [48,38, 36,52, 22,62, 6,70], SM),
        S([53,40, 62,58, 75,74, 92,89], BROWN, 9, [52,38, 64,52, 78,62, 94,70], SM)
      ],
      b: c(50, 24, 32, GREEN) + c(20, 46, 24, GREEN) + c(80, 46, 24, GREEN) + c(34, 62, 18, LEAF) + c(68, 62, 18, LEAF) + c(66, 18, 16, LEAF),
      f: l("M20 104H80", GREEN, 6) + c(30, 28, 3.6, RED) + c(76, 36, 3.6, RED) + c(62, 10, 3.6, RED)
    },
    "金": {
      s: [
        S([50,11, 40,24, 26,37, 7,47], BROWN, 10, null, SM), S([50,11, 60,24, 74,37, 94,47], BROWN, 10, null, SM),
        S([25,43.5, 75,43.5], WOOD, 10), S([12,63.5, 88,63.5], WOOD, 10), S([50,44, 50,94], WOOD, 11),
        S([22,73, 31,89], GOLD, 13), S([78,73, 68,89], GOLD, 13), S([8,94.5, 93,94.5], GREY, 10)
      ],
      b: p("M50 -6L110 104H-10Z", "#c9b59a") + p("M24 46H76L88 90H12Z", DARK),
      f: c(21, 72, 8, YELLOW, GOLD, 2.5) + c(79, 72, 8, YELLOW, GOLD, 2.5) + l("M15 58v8M11 62h8M86 56v8M82 60h8", WHITE, 2.6)
    },
    "土": {
      s: [
        S([50,9, 50,92], GREEN, 9, [50,12, 50,90]), S([11,45.5, 89,45.5], GREEN, 11, [20,42, 80,42]),
        S([5,92.5, 95,92.5], BROWN, 14)
      ],
      b: p("M-8 98Q8 66 50 70Q92 66 108 98V106H-8Z", "#a9764a"),
      f: e(24, 39, 13, 7, LEAF, GREEN, 2, 14) + e(76, 39, 13, 7, LEAF, GREEN, 2, -14) + e(50, 10, 6, 10, LEAF, GREEN, 2) + c(20, 88, 2, "#5b3420") + c(36, 100, 2, "#5b3420") + c(68, 86, 2, "#5b3420") + c(82, 98, 2, "#5b3420")
    },
    "山": {
      s: [
        S([49.5,89, 49.5,11, 49.5,11, 49.5,89], "#3f6b3a", 8, [28,89, 49.5,2, 49.5,2, 71,89]),
        S([15,101, 15,33, 15,33, 15,101], "#3f6b3a", 8, [-10,89, 12,34, 12,34, 34,89]),
        S([85.5,101, 85.5,33, 85.5,33, 85.5,101], "#3f6b3a", 8, [66,89, 88,34, 88,34, 110,89]),
        S([15,89, 85.5,89], "#3f6b3a", 11.5, [-10,89, 110,89])
      ],
      b: p("M-10 89L12 34L34 89ZM66 89L88 34L110 89Z", "#8fb377") + p("M28 89L49.5 2L71 89Z", "#6f9a5c") + p("M49.5 2L58 34L52 30L49 39L45 31L41 35Z", WHITE) + p("M12 34L19 51L13 48L9 53L5 51Z", WHITE) + p("M88 34L95 51L89 48L85 53L81 51Z", WHITE),
      f: c(90, -2, 9, "#e8823a")
    },
    "川": {
      s: [
        S([21.5,14, 21.5,48, 19,72, 14,88, 7,99], BLUE, 13, [30,2, 22,28, 24,52, 10,80, -4,102], SM),
        S([51.5,18, 51.5,38, 51.5,58, 51.5,76, 51.5,93], BLUE, 11, [54,6, 49,32, 55,56, 49,80, 52,104], SM),
        S([83.5,14, 83.5,38, 83.5,58, 83.5,80, 83.5,102], BLUE, 12, [80,2, 78,30, 86,56, 84,80, 94,104], SM)
      ],
      b: p("M14 -8H94Q90 40 104 108H-16Q18 60 14 -8Z", SKY) + p("M-16 -8H14Q18 60 -16 108ZM94 -8H116V108H104Q90 40 94 -8Z", LEAF),
      f: c(-4, 16, 8, GREEN) + c(2, 40, 6, GREEN) + c(108, 60, 8, GREEN) + p("M62 66l12 4l-12 6Z", "#e8823a") + e(68, 70, 7, 5, "#e8823a") + l("M34 40q4 -4 8 0M64 30q4 -4 8 0M32 84q4 -4 8 0", WHITE, 3)
    },
    "田": {
      s: [
        S([14,16, 14,101], BROWN, 10.5), S([14,21, 86,21], BROWN, 10.5), S([86,16, 86,101], BROWN, 10.5),
        S([50,21, 50,89], BROWN, 10.5), S([14,54.5, 86,54.5], BROWN, 10.5), S([14,89.5, 86,89.5], BROWN, 10.5)
      ],
      b: p("M14 21H86V89H14Z", "#cfe58c"),
      f: [[32, 40], [68, 40], [32, 74], [68, 74]].map(function (q) {
        return l("M" + (q[0] - 8) + " " + (q[1] - 4) + "l3 8l3 -8M" + (q[0] + 2) + " " + (q[1] - 4) + "l3 8l3 -8", GREEN, 2.4);
      }).join("")
    },
    "中": {
      s: [
        S([49.5,9, 49.5,102], WOOD, 9), S([15,27, 15,76], RED, 11), S([15,31.5, 85,31.5], RED, 11), S([85,27, 85,76], RED, 11),
        S([15,65, 85,65], RED, 11)
      ],
      b: p("M14 31Q50 22 86 31V66Q50 76 14 66Z", "#f4dfb4"),
      f: p("M49.5 -12L60 8H39Z", GREY) + l("M49.5 98l-9 10M49.5 98l9 10M49.5 90l-9 10M49.5 90l9 10", RED, 4) + c(32, 48, 4, RED) + c(68, 48, 4, RED)
    },
    "本": {
      s: [
        S([49.5,9, 49.5,102], BROWN, 12), S([6,34, 94,34], BROWN, 10),
        S([46,38, 36,56, 22,72, 7,83], BROWN, 10, [46,38, 34,54, 20,66, 6,70], SM),
        S([54,38, 64,56, 78,72, 93,83], BROWN, 10, [54,38, 66,54, 80,66, 94,70], SM),
        S([27,79, 73,79], RED, 12)
      ],
      b: c(50, 22, 30, GREEN) + c(22, 44, 22, LEAF) + c(78, 44, 22, LEAF),
      f: l("M10 104H90", WOOD, 6) + p("M80 88Q90 82 100 88V106Q90 100 80 106ZM80 88Q70 82 62 88V106Q70 100 80 106Z", WHITE, GREY, 2)
    },
    "人": {
      s: [
        S([49.5,12, 48,36, 42,62, 28,83, 8,97], BLUE, 13, [50,26, 48,44, 40,62, 34,80, 20,98], SM),
        S([49.5,44, 58,66, 72,84, 93,96], DARK, 13, [50,52, 60,68, 68,82, 82,97], SM)
      ],
      b: l("M-6 104H106", "#c9b59a", 5),
      f: head(50, 10, 17, "#3a2a20") + l("M46 36L30 56M54 36L72 52", BLUE, 8) + c(29, 58, 5, SKIN) + c(73, 53, 5, SKIN)
    },
    "車": {
      s: [
        S([50,9, 50,102], GREY, 9), S([8,22, 92,22], DARK, 14), S([20,33, 20,72], RED, 11), S([80,33, 80,72], RED, 11),
        S([15,37, 85,37], RED, 10), S([20,52.5, 80,52.5], RED, 9), S([20,68, 80,68], RED, 10), S([5,83.5, 95,83.5], DARK, 14)
      ],
      b: p("M15 33H85V73H15Z", "#f29a8c"),
      f: l("M18 22h.1M30 22h.1M42 22h.1M58 22h.1M70 22h.1M82 22h.1M16 84h.1M28 84h.1M40 84h.1M60 84h.1M72 84h.1M84 84h.1", "#c9ced6", 4) + c(50, 9, 5, GOLD)
    },
    "学": {
      s: [
        S([18,13, 27,26], GOLD, 10), S([43,10, 50,25], GOLD, 10), S([82,12, 71,27], GOLD, 10),
        S([12,29, 12,48], RED, 11), S([7,30, 93,30], RED, 11), S([88,29, 88,48], RED, 11),
        S([23,47.5, 72,47.5, 72,47.5, 60,57, 50,62], BLUE, 10),
        S([50,60, 50,80, 50,91, 47,96, 40,97, 30,96], BLUE, 11),
        S([6,70, 94,70], BLUE, 10.5, [10,74, 90,74])
      ],
      b: p("M-6 34L50 14L106 34Z", "#e0776b"),
      f: c(50, 50, 16, SKIN) + p("M34 48a16 16 0 0 1 32 0q-16 -10 -32 0Z", "#3a2a20") + eyes(50, 52, 6, 2.2) + smile(50, 58, 4) + c(8, 74, 5, SKIN) + c(92, 74, 5, SKIN) + l("M12 0l3 -8M50 -2v-9M88 -1l-3 -8", GOLD, 3)
    },
    "生": {
      s: [
        S([50,9, 50,93], GREEN, 11), S([29,32.5, 90,32.5], GREEN, 11, [34,34, 84,28]), S([17,62, 86,62], GREEN, 11, [18,58, 82,64]),
        S([6,93.5, 95,93.5], BROWN, 12), S([27,12, 21,32, 8,49], GREEN, 11, [34,10, 24,30, 6,44], SM)
      ],
      b: c(84, 2, 11, YELLOW) + p("M-8 96Q50 82 108 96V108H-8Z", "#a9764a"),
      f: e(88, 27, 11, 7, LEAF, GREEN, 2, -28) + e(13, 57, 11, 7, LEAF, GREEN, 2, 26) + e(84, 64, 11, 7, LEAF, GREEN, 2, 20) + e(50, 8, 7, 9, LEAF, GREEN, 2)
    },
    "会": {
      s: [
        S([49.5,11, 40,23, 26,36, 8,47], RED, 11, null, SM), S([49.5,11, 59,23, 74,36, 93,46], RED, 11, null, SM),
        S([27,44, 73,44], PURPLE, 10), S([9,63.5, 92,63.5], WOOD, 11),
        S([38,68, 32,80, 26,91], BROWN, 10), S([11,94, 82,91], BROWN, 10), S([67,73, 80,85, 90,99], BROWN, 10)
      ],
      b: p("M50 6L100 48H0Z", "#f4cdb0"),
      f: head(22, 49, 11) + head(78, 49, 11, "#3a2a20") + p("M45 54h10v8h-10Z", WHITE, GREY, 1.6) + l("M48 50q-3 -4 0 -7", GREY, 2)
    },
    "社": {
      s: [
        S([25,9, 25,29], RED, 11), S([6,32, 39,32], RED, 11), S([38,33, 30,50, 19,62, 6,72], RED, 10, null, SM), S([25,56, 25,101], RED, 11), S([30,56, 43,71], RED, 10),
        S([70,10, 70,92], BROWN, 12), S([46,45, 95,45], BROWN, 11), S([41,94, 97,94], BROWN, 12)
      ],
      b: l("M-6 6H52M-2 18H48", RED, 7) + p("M44 100Q70 24 100 100Z", "#c99a6a"),
      f: c(56, 84, 2, "#5b3420") + c(86, 86, 2, "#5b3420") + l("M25 4l-5 -8M25 4l5 -8", GOLD, 3)
    },
    "員": {
      s: [
        S([23,13, 23,37], "#a3341f", 10), S([23,17.5, 78,17.5], "#a3341f", 10), S([78,13, 78,37], "#a3341f", 10), S([23,32.5, 78,32.5], "#a3341f", 10),
        S([19,41, 19,84], PURPLE, 9), S([84,41, 84,84], PURPLE, 9), S([19,45, 84,45], PURPLE, 8), S([24,57, 79,57], PURPLE, 7), S([24,68, 79,68], PURPLE, 7), S([19,80, 84,80], PURPLE, 8),
        S([39,86, 25,93, 7,99], PURPLE, 10, [40,84, 26,96, 14,102], SM), S([62,86, 77,93, 94,99], PURPLE, 10, [62,84, 76,96, 88,102], SM)
      ],
      b: p("M24 18H78V33H24Z", "#7c2430") + p("M50 108L6 64Q2 50 14 48Q18 36 32 40Q40 30 50 36Q60 30 68 40Q82 36 86 48Q98 50 94 64Z", "#f6b9a8", "#c96a5a", 2.5) + l("M50 106L8 58M50 106L22 42M50 106L41 36M50 106L59 36M50 106L78 42M50 106L92 58", "#c96a5a", 2.5) + p("M36 100H64L60 112H40Z", "#c96a5a"),
      f: l("M34 22h8M46 22h8M58 22h8", WHITE, 5) + e(50, 29, 14, 3, "#e5677f")
    },
    "医": {
      s: [
        S([9,19, 94,19], TEAL, 11), S([14,19, 14,101], TEAL, 11), S([14,94, 96,94], TEAL, 12),
        S([45,26, 39,37, 31,46], WOOD, 9, null, SM), S([39,37.5, 86,37.5], WOOD, 9), S([26,55, 91,55], WOOD, 9),
        S([60,39, 58,60, 48,74, 28,83], WOOD, 9, null, SM), S([62,60, 73,73, 89,82], WOOD, 9, null, SM)
      ],
      b: p("M9 14H96V100H9Z", "#dff0ec"),
      f: p("M96 55L80 46V64Z", GREY) + l("M26 55l-7 -6M26 55l-7 6M33 55l-7 -6M33 55l-7 6", RED, 3.4) + l("M82 3v16M74 11h16", RED, 6)
    },
    "国": {
      s: [
        S([13.5,13, 13.5,102], GREY, 11), S([13.5,18, 86,18], GREY, 11), S([86,13, 86,102], GREY, 11), S([13.5,93, 86,93], GREY, 11),
        S([25,33.5, 75,33.5], TEAL, 10), S([28,54, 72,54], TEAL, 9.5), S([23,76, 77,76], TEAL, 10), S([49.5,33, 49.5,76], TEAL, 10),
        S([61,60, 68,70], PURPLE, 11)
      ],
      b: p("M14 18H86V93H14Z", "#f4e3a6"),
      f: l("M8 8h11v5M30 8h11M59 8h11M81 13V8h11", GREY, 6) + c(66, 66, 8, "#b48be0", PURPLE, 2.5) + l("M62 63l4 -2", WHITE, 2.4)
    },
    "行": {
      s: [
        S([31,13, 20,26, 6,36], GREY, 12), S([37,35, 22,52, 5,64], GREY, 12), S([24,52, 24,102], GREY, 12),
        S([44,20, 93,20], GREY, 11.5), S([40,47, 96,47], GREY, 11.5),
        S([76,47, 76,75, 76,91, 73,96, 66,97, 56,96], GREY, 12)
      ],
      b: p("M-14 -10H114V110H-14Z", LEAF),
      f: l("M26 19L13 30M29 45L14 58M24 60v36M52 20h34M48 47h40M76 58v32", WHITE, 2.4) + c(52, 72, 7, GREEN) + l("M52 78v8", BROWN, 3) + p("M96 4l12 6l-12 6Z", RED) + l("M96 4v24", BROWN, 2.6)
    },
    "来": {
      s: [
        S([50,9, 50,102], "#b07d17", 11), S([10,25, 90,25], "#b07d17", 9, [16,28, 84,28]),
        S([23,33, 33,50], GOLD, 11), S([80,33, 69,50], GOLD, 11), S([5,57, 95,57], "#b07d17", 9, [12,60, 88,60]),
        S([45,62, 28,80, 4,94], "#9c9a2c", 10, null, SM), S([55,62, 72,80, 96,94], "#9c9a2c", 10, null, SM)
      ],
      b: c(14, 2, 10, "#e8823a"),
      f: [[50, 8], [50, 0], [50, -8]].map(function (q) { return e(q[0] - 7, q[1] + 4, 4.5, 8, GOLD, "", 0, -35) + e(q[0] + 7, q[1] + 4, 4.5, 8, GOLD, "", 0, 35); }).join("") +
        e(22, 33, 5, 9, YELLOW, GOLD, 1.6, -30) + e(80, 33, 5, 9, YELLOW, GOLD, 1.6, 30) + l("M-4 106H104", BROWN, 5)
    },
    "時": {
      s: [
        S([11,15, 11,92], "#d9641c", 9), S([11,19.5, 37,19.5], "#d9641c", 9), S([34,15, 34,82], "#d9641c", 9), S([11,48.5, 34,48.5], "#d9641c", 8.5), S([11,77.5, 34,77.5], "#d9641c", 9),
        S([73,9, 73,45], RED, 11), S([47,25, 94,25], DARK, 11, [42,28, 98,28]), S([40,43.5, 97,43.5], DARK, 10), S([40,65.5, 96,65.5], RED, 10),
        S([74,48, 74,80, 74,93, 70,97, 58,97], RED, 11), S([47,73, 57,88], BROWN, 10)
      ],
      b: c(22, 48, 26, YELLOW) + rays(22, 48, 30, 37, 8, GOLD) + p("M36 30Q70 -6 108 30Z", "#8a93a0"),
      f: p("M46 78Q46 66 54 66Q62 66 62 78L66 82H42Z", GOLD) + l("M54 83v3", BROWN, 4)
    },
    "朝": {
      s: [
        S([22,9, 22,34], GREEN, 10), S([5,24, 43,24], GREEN, 9),
        S([12,36, 12,69], "#d9641c", 9), S([12,39, 43,39], "#d9641c", 9), S([41,36, 41,69], "#d9641c", 9), S([12,53, 41,53], "#d9641c", 8), S([12,66, 41,66], "#d9641c", 9),
        S([22,69, 22,102], GREEN, 10), S([4,87, 47,87], GREEN, 9),
        S([61,16, 61,55, 56,85, 45,101], BLUE, 11, null, SM), S([61,19, 87,19], BLUE, 10), S([87,15, 87,70, 87,92, 84,97, 71,97], BLUE, 10),
        S([61,43, 87,43], BLUE, 9), S([61,65, 87,65], BLUE, 9)
      ],
      b: c(26, 52, 28, YELLOW) + rays(26, 52, 32, 39, 10, "#e8823a") + p("M90 -4A20 20 0 1 0 108 26A17 17 0 0 1 90 -4Z", "#e6e2c8") + p("M-12 92Q50 76 112 92V110H-12Z", LEAF),
      f: l("M4 92l-4 -10M10 92l2 -11M40 93l5 -10", GREEN, 2.6)
    },
    "校": {
      s: [
        S([22.5,9, 22.5,102], BROWN, 11), S([6,40, 39,40], BROWN, 9), S([21,44, 14,62, 4,76], BROWN, 9, null, SM), S([27,55, 39,69], BROWN, 9),
        S([68,9, 68,30], RED, 11), S([40,33, 95,33], RED, 10),
        S([57,39, 51,50, 42,59], BLUE, 10), S([78,39, 86,49, 94,59], BLUE, 10),
        S([79,58, 70,79, 57,90, 39,99], TEAL, 11, null, SM), S([55,60, 66,78, 80,90, 96,99], TEAL, 11, null, SM)
      ],
      b: c(22, 22, 22, GREEN) + c(8, 40, 14, LEAF) + p("M38 33L68 8L100 33Z", "#e0776b") + p("M42 36H96V100H42Z", "#f4e3c2"),
      f: c(68, 22, 7, WHITE, DARK, 2) + l("M68 18v4h3", DARK, 1.8) + l("M2 104H100", GREEN, 5)
    },
    "駅": {
      s: [
        S([11,13, 11,66], BROWN, 9), S([11,17, 43,17], BROWN, 8), S([11,30, 41,30], BROWN, 7), S([11,43, 41,43], BROWN, 7), S([27,17, 27,61], BROWN, 8),
        S([11,61, 43,61, 43,61, 42,85, 38,95, 30,96], BROWN, 9),
        S([9,72, 6,93], BROWN, 6), S([16,73, 18,91], BROWN, 6), S([23,72, 26,89], BROWN, 6), S([30,70, 34,83], BROWN, 6),
        S([59,14, 59,60], BLUE, 10), S([59,18, 90,18], BLUE, 9), S([89,14, 89,60], BLUE, 10), S([59,54, 89,54], BLUE, 10),
        S([66,58, 63,80, 52,99], BLUE, 11, null, SM), S([73,58, 81,82, 95,96], BLUE, 11, null, SM)
      ],
      b: p("M7 16Q-10 24 -8 40L6 44L10 34Z", WOOD) + l("M46 62q10 4 8 18", "#3a2a20", 5) + p("M59 18H89V54H59Z", WHITE),
      f: c(2, 33, 2.4, INK) + p("M9 12L6 -4L19 12Z", BROWN) + l("M20 13Q40 6 46 18", "#3a2a20", 5) + c(74, 31, 8, "", RED, 3) + l("M74 26v5h5", RED, 2.4) + l("M-6 104H106", GREY, 4)
    },
    "電": {
      s: [
        S([14,18, 86,18], GREY, 10), S([10,30, 10,45], GREY, 11), S([7,30, 93,30], GREY, 10), S([90,30, 90,45], GREY, 11), S([49.5,18, 49.5,53], GREY, 11),
        S([26,40, 40,40], BLUE, 6), S([26,49, 40,49], BLUE, 6), S([60,40, 75,40], BLUE, 6), S([60,49, 75,49], BLUE, 6),
        S([22,57, 22,92], GOLD, 10), S([22,61, 81,61], GOLD, 9), S([81,57, 81,88], GOLD, 10), S([22,72.5, 81,72.5], GOLD, 7), S([22,84, 81,84], GOLD, 9),
        S([50,61, 50,85, 50,92, 54,95, 72,96, 88,95, 91,90], GOLD, 10)
      ],
      b: c(24, 20, 20, "#c3cad4") + c(50, 10, 26, "#c3cad4") + c(78, 20, 20, "#c3cad4") + p("M2 20H100V36H2Z", "#c3cad4") + p("M62 54L16 82H42L28 110L84 72H56L78 54Z", "#ffe27a"),
      f: l("M14 54l-4 10M90 54l-4 10", BLUE, 4)
    },
    "自": {
      s: [
        S([50,10, 45,23], "#c0704a", 10), S([20.5,23, 20.5,102], "#c0704a", 11), S([20.5,27, 81,27], "#c0704a", 10), S([81,23, 81,102], "#c0704a", 11),
        S([26,48.5, 76,48.5], "#c0704a", 9), S([26,69.5, 76,69.5], "#c0704a", 9), S([26,90, 76,90], "#c0704a", 10)
      ],
      b: c(50, 55, 56, "#f7cda6") + p("M28 92Q16 82 26 70Q38 66 40 30Q42 14 50 12Q58 14 60 30Q62 66 74 70Q84 82 72 92Q62 98 56 92Q50 98 44 92Q38 98 28 92Z", "#eaa878"),
      f: e(36, 85, 5, 3, "#8c4a34") + e(64, 85, 5, 3, "#8c4a34") + eyes(50, 8, 30, 4) + l("M14 0q6 -5 12 0M74 0q6 -5 12 0", BROWN, 3.4)
    },
    "何": {
      s: [
        S([31,13, 20,34, 5,50], BLUE, 11, [34,18, 26,30, 16,38], SM), S([22,42, 22,101], BLUE, 11, [22,36, 22,101]),
        S([37,23, 96,23], WOOD, 11), S([78,23, 78,70, 78,90, 75,96, 64,96], RED, 11),
        S([44,42, 44,82], PURPLE, 9), S([44,45, 64,45], PURPLE, 9), S([63,42, 63,72], PURPLE, 9), S([44,69, 64,69], PURPLE, 9)
      ],
      b: p("M40 42H68V74H40Z", "#e5d3f4") + e(80, 66, 20, 24, "#f0a58f") + l("M-6 104H102", "#c9b59a", 5),
      f: head(26, 14, 14, "#3a2a20") + l("M47 57q3 -7 8 -4q4 3 -2 7v3M53 68v.1", PURPLE, 3) + l("M78 40L70 50M78 40L90 50", BROWN, 3)
    }
  };

  // One memory line each, written for each language on its own. Memory pictures, not histories; no
  // readings.
  const LINES = {
    "一": { en: "One log on the grass.", jp: "丸太が、ぽつんと一本。", kr: "풀밭에 통나무 하나." },
    "二": { en: "Two chopsticks, a bowl between them.", jp: "はしが二本。間におわん。", kr: "젓가락 두 개, 그 사이에 그릇." },
    "三": { en: "Three fish in a row.", jp: "魚が三びき、ならんでおよぐ。", kr: "물고기 세 마리가 나란히." },
    "四": { en: "A square window with two curtains.", jp: "四角いまどに、カーテン。", kr: "네모난 창문에 커튼 두 장." },
    "八": { en: "An octopus: eight arms, two stretched out.", jp: "たこの足は八本。長い二本がひろがる。", kr: "문어 다리는 여덟 개. 두 개를 쭉." },
    "十": { en: "Two sticks tied crosswise, like a plus: ten.", jp: "二本のぼうを、十字にむすぶ。", kr: "막대 두 개를 십자로 묶어요." },
    "日": { en: "The sun, squared off, with a line across.", jp: "お日さまを四角くして、線を一本。", kr: "네모난 해님, 가운데 줄 하나." },
    "月": { en: "A thin moon with two clouds across it.", jp: "細いお月さまに、雲が二すじ。", kr: "가느다란 달에 구름 두 줄." },
    "火": { en: "A campfire: one tall flame and two sparks.", jp: "大きなほのおと、二つの火花。", kr: "모닥불. 큰 불길과 불똥 두 개." },
    "水": { en: "A stream down the middle, splashes on both sides.", jp: "まん中の流れと、左右のしぶき。", kr: "가운데 물줄기와 양옆의 물방울." },
    "木": { en: "A tree: trunk, branches and roots.", jp: "みきと、えだと、ねっこ。", kr: "줄기, 가지, 뿌리." },
    "金": { en: "A mine under a peak, a nugget on each side.", jp: "山の下のこうざん。左右に金のつぶ。", kr: "봉우리 아래 광산, 양쪽에 금덩이." },
    "土": { en: "A seedling standing in the soil.", jp: "地面から、なえが一本。", kr: "흙에 선 어린 싹." },
    "山": { en: "Three peaks, the middle one tallest.", jp: "みねが三つ。まん中がいちばん高い。", kr: "봉우리 셋, 가운데가 가장 높아요." },
    "川": { en: "Water flowing between banks, in three lines.", jp: "水が三すじ、流れていく。", kr: "물줄기 세 갈래가 흘러요." },
    "田": { en: "Rice fields seen from above.", jp: "上から見た、四まいのたんぼ。", kr: "위에서 본 논 네 칸." },
    "中": { en: "An arrow straight through the middle.", jp: "まとを、まっすぐずばり。", kr: "한가운데를 꿰뚫은 화살." },
    "本": { en: "A tree with a mark on its base. Books come from trees.", jp: "木の根もとに、しるし。紙のもとは木。", kr: "나무 밑동에 표시. 책은 나무에서." },
    "人": { en: "Someone walking: two legs.", jp: "二本の足で、歩く。", kr: "두 다리로 걷는 모습." },
    "車": { en: "A cart from above: a wheel at each end of the axle.", jp: "上から見た台車。じくの先に車りん。", kr: "위에서 본 수레. 축 양 끝에 바퀴." },
    "学": { en: "A child under a roof, ideas popping above.", jp: "屋根の下の子ども。ひらめきが三つ。", kr: "지붕 아래 아이, 위로 반짝 생각 셋." },
    "生": { en: "A plant pushing up, leaf after leaf.", jp: "土から、ぐんぐんのびる草。", kr: "흙에서 쑥쑥 자라는 풀." },
    "会": { en: "Two people meet under one roof.", jp: "一つ屋根の下で、ばったり。", kr: "한 지붕 아래에서 만나요." },
    "社": { en: "An altar beside a mound of earth: a shrine.", jp: "さいだんと、土の山。おやしろ。", kr: "제단 옆에 흙더미. 사당." },
    "員": { en: "A mouth above a shell: one member to feed and pay.", jp: "口の下に貝。むかしのお金は貝。", kr: "입 아래 조개. 조개는 옛날 돈." },
    "医": { en: "A doctor's case with an arrow taken out.", jp: "はこの中に、ぬいた矢。手当てをする。", kr: "상자 속에 뽑은 화살. 치료해요." },
    "国": { en: "A jewel kept safe inside the border wall.", jp: "かべの中に、大切な玉。", kr: "성벽 안에 소중한 구슬." },
    "行": { en: "A crossroads: which way will you go?", jp: "十字路。どっちへ？", kr: "네거리. 어느 쪽으로?" },
    "来": { en: "Wheat standing tall: harvest is coming.", jp: "麦が実る。しゅうかくは、もうすぐ。", kr: "밀이 익어요. 곧 수확철." },
    "時": { en: "The sun by a temple: the bell tells the hour.", jp: "日と寺。かねが時をしらせる。", kr: "해와 절. 종이 시간을 알려요." },
    "朝": { en: "The sun rising through grass, the moon still up.", jp: "草の間に日がのぼり、月はまだ空に。", kr: "풀 사이로 해가 뜨고 달은 아직." },
    "校": { en: "A tree beside a building where paths cross.", jp: "木と、道がまじわるたてもの。", kr: "나무 옆, 길이 만나는 건물." },
    "駅": { en: "A horse resting at a post on the road.", jp: "道の休み場に、馬が一頭。", kr: "길가 쉼터에 말 한 마리." },
    "電": { en: "Rain cloud on top, lightning below: electricity.", jp: "雨雲の下に、いなずま。", kr: "비구름 아래 번개. 전기!" },
    "自": { en: "A nose. In Japan you point at it to say “me”.", jp: "はな。じぶんを指すとき、ここ。", kr: "코. 일본에선 ‘나’를 가리킬 때 여기." },
    "何": { en: "Someone with a pole and a bundle. What is in it?", jp: "にもつをかつぐ人。中身はなあに？", kr: "짐을 멘 사람. 안에 뭐가 있을까?" }
  };

  // --- drawing -------------------------------------------------------------------------------
  function mix(a, b, t) { return a + (b - a) * t; }
  function hex(s) { return [1, 3, 5].map(function (i) { return parseInt(s.slice(i, i + 2), 16); }); }
  function mixColor(a, b, t) {
    const x = hex(a), y = hex(b);
    return "rgb(" + x.map(function (v, i) { return Math.round(mix(v, y[i], t)); }).join(",") + ")";
  }
  // Straight pieces, or (smooth) Catmull-Rom as cubics; a repeated point stays a corner.
  function line(q, smooth) {
    const n = q.length / 2;
    let d = "M" + round(q[0]) + " " + round(q[1]);
    for (let i = 0; i < n - 1; i += 1) {
      const a = Math.max(0, i - 1) * 2, b = i * 2, e2 = (i + 1) * 2, g = Math.min(n - 1, i + 2) * 2;
      if (q[b] === q[e2] && q[b + 1] === q[e2 + 1]) continue;
      if (!smooth) { d += "L" + round(q[e2]) + " " + round(q[e2 + 1]); continue; }
      d += "C" + round(q[b] + (q[e2] - q[a]) / 6) + " " + round(q[b + 1] + (q[e2 + 1] - q[a + 1]) / 6) + " " +
        round(q[e2] - (q[g] - q[b]) / 6) + " " + round(q[e2 + 1] - (q[g + 1] - q[b + 1]) / 6) + " " + round(q[e2]) + " " + round(q[e2 + 1]);
    }
    return d;
  }

  const NS = "http://www.w3.org/2000/svg";
  function has(ch) { return Object.prototype.hasOwnProperty.call(PICS, ch); }
  // One drawing: { el, set(t) }. t 0 = the picture, 1 = the character's strokes in ink.
  function make(ch, opts) {
    if (!has(ch)) return null;
    const pic = PICS[ch];
    const ink = (opts && opts.ink) || INK;
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "-25 -25 150 150");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    el.innerHTML = '<g class="b">' + (pic.b || "") + '</g><g class="s"></g><g class="f">' + (pic.f || "") + "</g>";
    const layer = el.childNodes[1];
    const paths = pic.s.map(function (s) {
      const a = layer.appendChild(document.createElementNS(NS, "path"));
      a.setAttribute("fill", "none");
      return a;
    });
    const fades = [el.childNodes[0], el.childNodes[2]];
    function set(t) {
      pic.s.forEach(function (s, n) {
        const k = s.k, from = s.p || k;
        const a = paths[n];
        a.setAttribute("d", line(k.map(function (v, i) { return mix(from[i], v, t); }), s.s));
        a.setAttribute("stroke", mixColor(s.c, ink, Math.min(1, t * 1.2)));
        a.setAttribute("stroke-width", round(mix(s.w || WIDTH, s.z || WIDTH, t)));
        a.setAttribute("stroke-linecap", t < 0.6 ? "round" : "butt");
        a.setAttribute("stroke-linejoin", t < 0.6 ? "round" : "miter");
      });
      fades.forEach(function (g) { g.setAttribute("opacity", Math.max(0, 1 - t * 1.8).toFixed(2)); });
    }
    set(0);
    return { el: el, set: set };
  }

  window.LANGUAGE_HELL_KANJI_PICS = {
    all: Object.keys(PICS),
    has: has,
    chars: function (word) { return Array.from(String(word || "")).filter(has); },
    line: function (ch, lang) { const x = LINES[ch]; return x ? x[lang] || x.en : ""; },
    make: make
  };
}());
