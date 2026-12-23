/* Language Hell stories, the places: eleven backdrops beside the gate and the picnic of
   language-hell-story-art.js. Each is 1200 x 900 with the ground line at y 640; the two stand on it
   left and right of the middle (about x 330 and 870 on a wide screen, 470 and 730 on a phone), the
   bubble covers the top. What matters for a scene is therefore drawn near the middle. */
(function () {
  "use strict";

  const A = window.LANGUAGE_HELL_STORY_ART;
  const K = A.kit;
  const c = K.c, e = K.e, p = K.p, l = K.l, r = K.r, g = K.g, u = K.u, dim = K.dim, down = K.down, ball = K.ball, n1 = K.n1;
  const PLACES = A.PLACES;

  const X = "M-400 640H1600V1300H-400Z";
  function sky(list) { return down("sky", list); }
  function skyBox(top) { return r(-400, -300, 2000, 320, top) + r(-400, 0, 2000, 660, u("sky")); }
  function cloud(x, y, s, a, b, o) {
    return g("translate(" + x + " " + y + ") scale(" + s + ")", p("M-96 20Q-124 16 -112 -10Q-100 -32 -72 -24Q-58 -62 -14 -56Q24 -66 40 -34Q72 -46 88 -20Q122 -18 114 8Q108 22 84 20Z", a || "#ffffff") + p("M-96 20Q-124 16 -112 -10Q-90 8 -40 4Q30 12 114 4Q110 22 84 20Z", b || "#d5e8f3"), ' opacity="' + (o || 1) + '"');
  }
  function hills(y, h, col) {
    let d = "M-400 " + y;
    for (let x = -400; x < 1600; x += 400) d += "Q" + (x + 200) + " " + (y - h) + " " + (x + 400) + " " + (y - (x / 400 % 2 ? 6 : 0));
    return p(d + "V700H-400Z", col);
  }
  // A crooked town house: walls, roof, lit or plain windows.
  function house(x, w, h, wall, roof, glass, more) {
    const b = 640;
    const dark = "#00000026";
    let s = p("M" + x + " " + b + "V" + (b - h) + "H" + (x + w) + "V" + b + "Z", wall) + p("M" + x + " " + b + "V" + (b - h) + "H" + (x + w * 0.22) + "V" + b + "Z", dark) +
      p("M" + (x - 16) + " " + (b - h + 6) + "L" + (x + w * 0.46) + " " + (b - h - w * 0.52) + "L" + (x + w + 16) + " " + (b - h + 6) + "Z", roof) + p("M" + (x - 16) + " " + (b - h + 6) + "L" + (x + w * 0.46) + " " + (b - h - w * 0.52) + "L" + (x + w * 0.36) + " " + (b - h + 6) + "Z", dark);
    const row = Math.floor((h - 70) / 84);
    for (let i = 0; i < row; i += 1) for (let k = 0; k < 2; k += 1) {
      const wx = x + w * (0.2 + k * 0.4);
      const wy = b - h + 30 + i * 84;
      s += r(n1(wx), wy, n1(w * 0.22), 44, glass, 4, "#4a3a46", 5) + l("M" + n1(wx + w * 0.11) + " " + wy + "v44M" + n1(wx) + " " + (wy + 22) + "h" + n1(w * 0.22), "#4a3a46", 3);
    }
    return s + (more || "");
  }
  function paving(col, line) {
    let s = "";
    for (let j = 0; j < 7; j += 1) for (let i = -8; i < 22; i += 1) {
      const y = 652 + j * j * 5 + j * 18;
      const k = 1 + j * 0.34;
      const x = 600 + (i - 7 + (j % 2) * 0.5) * 74 * k;
      if (x > -200 && x < 1400) s += r(n1(x), y, n1(62 * k), n1(13 + j * 5), col, 7);
    }
    return dim(1, g("", s, line ? ' opacity="' + line + '"' : ""));
  }
  function text(x, y, size, s, f) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="700" font-family="\'Noto Sans JP\', \'DM Sans\', sans-serif" fill="' + (f || "#2a2030") + '">' + s + "</text>"; }
  // A clock that shows h o'clock (9.5: half past nine).
  function clock(x, y, rad, h, rimCol) {
    const m = (h % 1) * 60;
    const a = (h % 12) * 30 * Math.PI / 180;
    const b = m * 6 * Math.PI / 180;
    let s = c(x, y, rad, "#fffaf0", rimCol || "#6b4528", rad * 0.16);
    for (let i = 0; i < 12; i += 1) {
      const t = i * 30 * Math.PI / 180;
      if (rad > 40 && i % 3 === 0) s += text(n1(x + Math.sin(t) * rad * 0.68), n1(y - Math.cos(t) * rad * 0.68 + rad * 0.11), n1(rad * 0.32), String(i || 12), "#4a3a46");
      else s += l("M" + n1(x + Math.sin(t) * rad * 0.7) + " " + n1(y - Math.cos(t) * rad * 0.7) + "L" + n1(x + Math.sin(t) * rad * 0.8) + " " + n1(y - Math.cos(t) * rad * 0.8), "#8a7a80", rad * 0.05);
    }
    return s + l("M" + x + " " + y + "L" + n1(x + Math.sin(a) * rad * 0.44) + " " + n1(y - Math.cos(a) * rad * 0.44), "#2a2030", n1(rad * 0.12)) + l("M" + x + " " + y + "L" + n1(x + Math.sin(b) * rad * 0.68) + " " + n1(y - Math.cos(b) * rad * 0.68), "#c8412f", n1(rad * 0.08)) + c(x, y, rad * 0.08, "#2a2030");
  }
  A.clock = clock;
  A.text = text;
  function awning(x, y, w, a, b) {
    const n = Math.round(w / 34);
    const k = w / n;
    let s = "";
    for (let i = 0; i < n; i += 1) s += p("M" + n1(x + i * k) + " " + y + "h" + n1(k) + "v34a" + n1(k / 2) + " " + n1(k / 2) + " 0 0 1 " + n1(-k) + " 0Z", i % 2 ? b : a);
    return s + r(x, y, w, 8, "#00000022");
  }
  function lamp(x, y, rad) { return c(x, y, rad, u("lamp")); }
  const LAMP = [["#ffd48a", 0, 0.75], ["#ffb35a", 0.35, 0.28], ["#ff9a3a", 1, 0]];

  // The town by day: houses, a fountain of doubtful water.
  PLACES.street = function () {
    return "<defs>" + sky(["#58b0de", ["#a5d9ee", 0.55], "#fdf0d2"]) + down("ground", ["#d9c39c", "#a88a68"]) + "</defs>" + skyBox("#58b0de") + cloud(210, 150, 0.9) + cloud(700, 90, 0.7, "", "", 0.9) + cloud(1040, 210, 0.9, "", "", 0.85) + hills(600, 90, "#a8cdbf") +
      house(-190, 200, 300, "#d99a78", "#8a4a48", "#bfe6f2") + house(20, 170, 250, "#e8c98c", "#5f6f8c", "#bfe6f2") + house(200, 160, 330, "#a9c0a4", "#7a4a5c", "#bfe6f2") +
      house(850, 170, 300, "#e2b0a0", "#54708a", "#bfe6f2") + house(1030, 180, 240, "#d8c79a", "#8a4a48", "#bfe6f2") + house(1220, 200, 320, "#b3b8d0", "#6a5a7c", "#bfe6f2") +
      // the school at the end of the road
      g("translate(600 640)", p("M-150 0V-120H150V0Z", "#f3e2c0") + p("M-166 -120L0 -176L166 -120Z", "#b4574a") + p("M-34 -120V-196H34V-120Z", "#f3e2c0") + p("M-44 -196L0 -236L44 -196Z", "#b4574a") + clock(0, -166, 21, 8, "#8a4a48") +
        [-122, -76, 50, 96].map(function (x) { return r(x, -92, 28, 34, "#9fd3e6", 3, "#8a6a5a", 4); }).join("") + p("M-20 0V-56Q0 -78 20 -56V0Z", "#8a5a42") + l("M0 -236v-34", "#8a6a5a", 4) + p("M0 -270l34 10l-34 12Z", "#e2574a")) +
      p(X, u("ground")) + paving("#ecd9b4", 0.7) +
      g("translate(150 700)", e(0, 4, 60, 10, "#00000022") + r(-40, -46, 80, 46, "#b8865a", 6) + r(-46, -52, 92, 14, "#d3a873", 5) + c(-22, -62, 16, "#e2574a") + c(4, -66, 17, "#f2b84a") + c(26, -60, 14, "#e98aa8") + c(-10, -76, 13, "#ffffff")) +
      g("translate(1060 706)", e(0, 4, 60, 10, "#00000022") + r(-40, -46, 80, 46, "#b8865a", 6) + r(-46, -52, 92, 14, "#d3a873", 5) + c(-22, -62, 16, "#f2b84a") + c(4, -66, 17, "#e98aa8") + c(26, -60, 14, "#ffffff"));
  };

  // A corridor under the cathedral; the door itself is a thing.
  PLACES.cellar = function () {
    let bricks = "";
    const rnd = K.dice(31);
    for (let j = 0; j < 12; j += 1) for (let i = -3; i < 14; i += 1) if (rnd() < 0.42) bricks += r(i * 104 + (j % 2) * 52, j * 54 + 4, 96, 46, rnd() < 0.5 ? "#4c4a6a" : "#3b3a58", 8);
    const torch = function (x) { return c(x, 300, 190, u("lamp")) + p("M" + (x - 10) + " 330H" + (x + 10) + "L" + (x + 5) + " 400H" + (x - 5) + "Z", "#6b4528") + r(x - 15, 322, 30, 12, "#3a2c26", 3) + '<g class="lhs-flame">' + p("M" + (x - 16) + " 322Q" + (x - 24) + " 284 " + x + " 252Q" + (x + 26) + " 288 " + (x + 16) + " 322Z", "#f2743a") + p("M" + (x - 8) + " 322Q" + (x - 12) + " 300 " + x + " 280Q" + (x + 13) + " 302 " + (x + 8) + " 322Z", "#ffd45a") + "</g>"; };
    return "<defs>" + down("sky", ["#232240", "#46446a"]) + down("ground", ["#5a5674", "#1c1a30"]) + ball("lamp", LAMP, 0.5, 0.5, 0.5) + "</defs>" + r(-400, -300, 2000, 940, "#232240") + r(-400, 0, 2000, 640, u("sky")) + bricks +
      p("M330 640V260Q330 90 600 90Q870 90 870 260V640Z", "#2a2848") + p("M330 640V260Q330 90 600 90Q870 90 870 260V640H836V264Q836 124 600 124Q364 124 364 264V640Z", "#6d6a90") + l("M340 300h26M340 400h26M340 500h26M834 300h26M834 400h26M834 500h26M480 108l10 28M720 108l-10 28", "#403e60", 6) +
      torch(230) + torch(970) + r(-400, 626, 2000, 16, "#2a2844") + p(X, u("ground")) + paving("#6d6988", 0.55) +
      g("translate(1010 690)", e(0, 4, 70, 11, "#00000040") + p("M-44 0Q-58 -40 -44 -84H44Q58 -40 44 0Z", "#8a5a36") + p("M-44 0Q-58 -40 -44 -84H-16Q-26 -40 -16 0Z", "#6b4226") + l("M-51 -22H51M-51 -62H51", "#8d97a3", 7) + e(0, -84, 44, 9, "#a87446")) +
      l("M330 90Q420 60 420 -20M330 90Q360 30 330 -20M330 90Q390 130 440 90", "#ffffff", 1.500).replace("<path", '<path opacity=".25"');
  };

  // Before the hero's own front door, at dusk.
  PLACES.home = function () {
    const rnd = K.dice(5);
    let stars = "";
    for (let i = 0; i < 40; i += 1) stars += dim(n1(0.3 + rnd() * 0.6), c(n1(rnd() * 1200), n1(rnd() * 260), n1(0.8 + rnd() * 1.600), "#fff6dc"));
    return "<defs>" + sky(["#3a3f86", ["#a86a9c", 0.5], "#ffb98a"]) + down("ground", ["#6d9a62", "#2c5040"]) + down("way", ["#e2bb8c", "#a07a62"]) + ball("lamp", LAMP, 0.5, 0.5, 0.5) + "</defs>" + skyBox("#3a3f86") + stars + cloud(700, 170, 1, "#e8a0b4", "#b9709c", 0.7) + cloud(1050, 300, 0.8, "#f4b8a8", "#c9809c", 0.7) + hills(590, 110, "#7a5a8c") + hills(622, 50, "#54507c") +
      house(900, 150, 210, "#8c7a9c", "#4a3f6c", "#ffd88a") + house(1080, 180, 270, "#7c86a8", "#54406c", "#ffd88a") +
      // the house: a big round door, a lamp, a doormat, a letter box
      g("", p("M-120 640V230L240 40L600 230V640Z", "#f0d8b0") + p("M-120 640V230L240 40L300 72V640Z", "#e2c296") + p("M-170 262L240 -6L650 262L624 300L240 58L-144 300Z", "#a8504a") + p("M-170 262L240 -6L240 58L-144 300Z", "#8a3c40") + l("M-60 640V330M560 640V330M-120 420H600", "#a07048", 14) + c(240, 220, 46, "#ffe2a0", "#a07048", 10) + l("M240 176V264M196 220H284", "#a07048", 7) +
        r(50, 460, 100, 96, "#ffe2a0", 8, "#a07048", 11) + l("M100 460V556M50 508H150", "#a07048", 6) + r(38, 556, 124, 20, "#8a5a36", 5) + [58, 82, 106, 130].map(function (x, i) { return c(x, 546, 13, ["#e2574a", "#f2b84a", "#e98aa8", "#ffffff"][i]); }).join("") +
        p("M352 640V500Q352 430 420 430Q488 430 488 500V640Z", "#7a4a2e") + p("M364 640V502Q364 442 420 442Q476 442 476 502V640Z", "#4f8f7a") + p("M364 640V502Q364 442 420 442V640Z", "#3f7564") + c(462, 552, 7, "#f2c25a") + c(420, 492, 16, "#ffe2a0", "#7a4a2e", 6)) +
      lamp(530, 470, 110) + p("M514 452H546L540 494H520Z", "#ffe2a0", "#4a3a46", 5) + l("M530 452v-16", "#4a3a46", 5) +
      p(X, u("ground")) + p("M352 640H488L620 780L760 1000H180Z", u("way")) + K.grass(rnd, 656, 80, "#8ab873", 20, 520, 1300) + K.grass(rnd, 664, 60, "#8ab873", 22, -100, 330) +
      l("M700 640V560M760 640V560M820 640V560M880 640V560M680 582H900M680 616H900", "#d8c0a4", 9) + g("translate(660 664)", l("M0 0V-70", "#7a5238", 9) + r(-26, -108, 58, 40, "#c8412f", 8) + r(-26, -108, 20, 40, "#9c2f24", 8) + l("M4 -90h18", "#fff0d8", 5)) + K.grass(rnd, 872, 130, "#234a3a", 50, -200, 1400);
  };

  // The evening market: stalls, crates, flags, paper lanterns.
  PLACES.market = function () {
    const stall = function (x, a, b, goods) { return l("M" + (x + 14) + " 650V420M" + (x + 236) + " 650V420", "#8a5a36", 13) + awning(x, 392, 250, a, b) + p("M" + (x - 8) + " 392L" + (x + 30) + " 340H" + (x + 220) + "L" + (x + 258) + " 392Z", a) + r(x + 8, 556, 234, 96, "#b98a55", 6) + r(x + 8, 556, 234, 16, "#d3a873", 4) + l("M" + (x + 66) + " 576V650M" + (x + 124) + " 576V650M" + (x + 184) + " 576V650", "#94693b", 5) + goods; };
    const fruit = function (x, col) { let s = ""; for (let i = 0; i < 5; i += 1) s += c(x + i * 19, 548 - (i % 2) * 9, 12, col); return s; };
    let flags = "";
    for (let i = 0; i < 16; i += 1) { const x = 60 + i * 72; flags += p("M" + (x - 17) + " " + n1(300 + Math.sin(i / 15 * Math.PI) * 46) + "h34l-17 34Z", ["#e2574a", "#f2b84a", "#4f9fc4", "#6fb25a", "#e98aa8"][i % 5]); }
    // Evening: stars, and paper lanterns between the flags.
    const rnd = K.dice(12);
    let stars = "";
    for (let i = 0; i < 36; i += 1) stars += dim(n1(0.3 + rnd() * 0.6), c(n1(rnd() * 1200), n1(rnd() * 250), n1(0.8 + rnd() * 1.5), "#fff6dc"));
    let lamps = "";
    [150, 330, 510, 690, 870, 1050].forEach(function (x, i) {
      const y = n1(322 + Math.sin((x - 60) / 1080 * Math.PI) * 46);
      lamps += c(x, y + 22, 96, u("lamp")) + l("M" + x + " " + (y - 26) + "V" + y, "#fff3dc", 3) + e(x, y + 22, 23, 26, ["#ffb35a", "#ff8a6a", "#ffd98a"][i % 3]) + e(x, y + 22, 10, 26, "", "#ffffff66", 2.5) + r(x - 11, y - 7, 22, 7, "#5a3040", 2) + r(x - 11, y + 44, 22, 7, "#5a3040", 2);
    });
    const bottle = function (x, col) { return p("M" + (x - 10) + " 554V512Q" + (x - 10) + " 502 " + (x - 4) + " 498V482H" + (x + 4) + "V498Q" + (x + 10) + " 502 " + (x + 10) + " 512V554Z", col) + r(x - 10, 520, 20, 18, "#fff3d6"); };
    return "<defs>" + sky(["#25265c", ["#6a4d8c", 0.55], "#d98a7c"]) + down("ground", ["#b48a74", "#5c4358"]) + ball("lamp", LAMP, 0.5, 0.5, 0.5) + "</defs>" + skyBox("#25265c") + stars + c(1010, 130, 40, "#fff3cf") + c(994, 120, 36, "#2f2d66") + cloud(240, 170, 0.9, "#6f5a94", "#54457c", 0.8) + cloud(720, 120, 0.7, "#6f5a94", "#54457c", 0.7) + hills(600, 80, "#4a4474") +
      house(330, 150, 270, "#8a7a94", "#3f3c68", "#ffd88a") + house(690, 170, 300, "#94748c", "#4c3358", "#ffd88a") + house(500, 170, 220, "#767c98", "#54385a", "#ffd88a") + l("M-60 290Q600 376 1260 290", "#fff3dc", 3) + flags + lamps +
      p(X, u("ground")) + stall(-30, "#e2574a", "#fff6ea", fruit(4, "#e2574a") + fruit(116, "#f2b84a")) + stall(230, "#4f9fc4", "#fff6ea", fruit(262, "#7cb34c") + fruit(372, "#b98a55")) + stall(730, "#7a4a8c", "#fff6ea", [762, 792, 822, 852, 882, 912, 942].map(function (x, i) { return bottle(x, i % 2 ? "#7a2440" : "#3f6a44"); }).join("")) + stall(990, "#e8a030", "#fff6ea", fruit(1020, "#e98aa8") + fruit(1130, "#f2b84a")) +
      paving("#d8ae90", 0.5) + g("translate(140 726)", e(0, 4, 72, 11, "#00000022") + r(-56, -58, 112, 58, "#b98a55", 5) + l("M-56 -38H56M-56 -18H56", "#94693b", 5) + c(-30, -64, 15, "#e2574a") + c(0, -68, 16, "#e2574a") + c(30, -63, 15, "#e2574a"));
  };

  // A department store, ground floor: the lift in the middle, the floor guide beside it.
  PLACES.lift = function () {
    let tiles = "";
    for (let j = 0; j < 7; j += 1) for (let i = -9; i < 10; i += 1) if ((i + j) % 2 === 0) { const y0 = 640 + j * j * 8 + j * 14; const y1 = 640 + (j + 1) * (j + 1) * 8 + (j + 1) * 14; const k0 = 1 + (y0 - 640) / 260; const k1 = 1 + (y1 - 640) / 260; tiles += p("M" + n1(600 + i * 80 * k0) + " " + y0 + "H" + n1(600 + (i + 1) * 80 * k0) + "L" + n1(600 + (i + 1) * 80 * k1) + " " + y1 + "H" + n1(600 + i * 80 * k1) + "Z", "#f5e4cc"); }
    const row = function (y, n, pic, on) { return r(262, y, 170, 58, on ? "#fff3cf" : "#fffaf0", 8) + text(294, y + 42, 36, n, "#8a4a48") + g("translate(372 " + (y + 29) + ")", pic); };
    const seat = function (x) { return c(x, -9, 7, "#6b4528"); };
    return "<defs>" + down("sky", ["#f2d9b8", "#e6bf98"]) + down("ground", ["#d9a986", "#9c6a58"]) + down("in", ["#6a4a3c", "#a87a58"]) + "</defs>" + r(-400, -300, 2000, 960, "#f2d9b8") + r(-400, 0, 2000, 640, u("sky")) +
      [-120, 60, 1060, 1240].map(function (x) { return r(x, 0, 70, 640, "#f9ead0") + r(x, 0, 18, 640, "#d8b48c") + r(x - 12, 590, 94, 50, "#c99a72", 4); }).join("") +
      // the lift: frame, dial, dark inside (its doors are a thing)
      p("M452 640V270Q452 180 600 180Q748 180 748 270V640Z", "#b98444") + p("M468 640V276Q468 198 600 198Q732 198 732 276V640Z", "#e6b85c") + r(488, 316, 224, 324, u("in")) + r(488, 316, 224, 20, "#00000040") + l("M512 420H688M512 520H688", "#5a3c30", 5) +
      p("M536 296A64 56 0 0 1 664 296Z", "#fffaf0", "#8a5a2c", 6) + text(552, 292, 17, "B1") + text(578, 266, 17, "1") + text(622, 266, 17, "2") + text(648, 292, 17, "3") + l("M600 296L582 268", "#c8412f", 5) + c(600, 296, 6, "#c8412f") + c(770, 480, 12, "#fffaf0", "#8a5a2c", 5) +
      // the guide: which floor has what
      r(246, 236, 202, 290, "#8a5a42", 12) + r(256, 246, 182, 270, "#c99a72", 8) + row(252, "3", l("M-30 10H30M-22 10v14M22 10v14", "#6b4528", 6) + seat(-20) + seat(0) + seat(20) + l("M-20 2v6M0 2v6M20 2v6", "#6b4528", 8)) + row(318, "2", p("M-14 -22L-28 -8L-19 0L-15 -5V22H15V-5L19 0L28 -8L14 -22Q0 -12 -14 -22Z", "#4f9fc4")) + row(384, "1", p("M-20 -20H20L14 6H-14ZM-3 6H3V18H-3ZM-13 18H13V23H-13Z", "#e8a030")) + row(450, "B1", p("M-28 14V-10Q-20 -4 -14 -10L4 4Q28 6 28 14Z", "#c8412f") + r(-28, 14, 56, 6, "#4a2c24", 2)) +
      r(760, 236, 220, 150, "#fffaf0", 10, "#c99a72", 9) + g("translate(870 372) scale(1.05)", A.THINGS.shop.svg) + g("translate(900 640)", r(-34, -60, 68, 60, "#c99a72", 6) + p("M0 -60Q-60 -110 -50 -160Q-20 -140 0 -90Q10 -160 44 -176Q50 -110 0 -60Z", "#5f9c54") + p("M0 -60Q-6 -130 4 -190Q28 -140 0 -60Z", "#7ab868")) +
      p(X, u("ground")) + tiles + r(-400, 632, 2000, 10, "#b98a68");
  };

  // The shop that says how long it is open; the town clock over it: half past nine.
  PLACES.shopfront = function () {
    return "<defs>" + sky(["#6cbbe0", ["#bfe6f0", 0.55], "#fff3d8"]) + down("ground", ["#d6bd98", "#9c7c5e"]) + "</defs>" + skyBox("#6cbbe0") + cloud(180, 150, 0.8) + cloud(1040, 130, 0.9, "", "", 0.9) + hills(600, 80, "#b2d3c2") +
      house(-150, 190, 270, "#d99a78", "#5f6f8c", "#bfe6f2") + house(60, 170, 330, "#b3b8d0", "#7a4a5c", "#bfe6f2") + house(970, 180, 300, "#e8c98c", "#8a4a48", "#bfe6f2") + house(1170, 200, 250, "#a9c0a4", "#54708a", "#bfe6f2") +
      // the clock tower grows out of the shop's roof
      p("M520 330V170H680V330Z", "#e9c79c") + p("M520 330V170H552V330Z", "#cfa679") + p("M500 176L600 92L700 176Z", "#a8504a") + p("M500 176L600 92L588 176Z", "#8a3c40") + clock(600, 250, 62, 9.5) +
      p("M330 640V330H870V640Z", "#f3e2c0") + p("M330 640V330H400V640Z", "#dcc296") + r(316, 318, 568, 26, "#a8504a", 5) + awning(322, 344, 556, "#4f8f7a", "#fff6ea") +
      r(356, 430, 130, 136, "#9fd3e6", 6, "#8a5a42", 11) + l("M372 540L440 446M400 548L466 458", "#d9f2f8", 7) + r(714, 430, 130, 136, "#9fd3e6", 6, "#8a5a42", 11) + l("M730 540L798 446", "#d9f2f8", 7) + c(392, 540, 15, "#e2574a") + c(424, 542, 14, "#f2b84a") + c(454, 541, 14, "#7cb34c") + p("M744 556V524H772V556ZM784 556V512H806V556Z", "#c08a50") +
      // the doorway: dark, for whoever stands in it
      p("M512 640V440Q512 410 600 410Q688 410 688 440V640Z", "#8a5a42") + p("M526 640V446Q526 424 600 424Q674 424 674 446V640Z", "#4a3038") +
      p(X, u("ground")) + paving("#ebd6b0", 0.65);
  };

  // The office, by day or late at night.
  function office(night) {
    const wall = night ? ["#2c3152", "#444a72"] : ["#dfe6e4", "#c3d0ce"];
    let city = "";
    const rnd = K.dice(9);
    for (let i = 0; i < 9; i += 1) {
      const h = 60 + rnd() * 110;
      city += r(392 + i * 47, n1(400 - h), 40, n1(h), night ? "#1b1f42" : "#8fb4cc");
      for (let k = 0; k < 4; k += 1) if (night && rnd() < 0.6) city += r(n1(400 + i * 47 + rnd() * 18), n1(404 - h + rnd() * (h - 14)), 7, 8, "#ffd88a");
    }
    const cabinet = night ? ["#565c86", "#3d4268", "#8d93b8"] : ["#9fb0b4", "#7f9296", "#d3dede"];
    return "<defs>" + down("sky", wall) + down("glass", night ? ["#0f1236", "#3a2f66"] : ["#7cc4e8", "#e9f6f4"]) + down("ground", night ? ["#3b3a5c", "#1b1a30"] : ["#a9b3a8", "#6f7c78"]) + ball("lamp", LAMP, 0.5, 0.5, 0.5) + "</defs>" + r(-400, -300, 2000, 960, wall[0]) + r(-400, 0, 2000, 640, u("sky")) +
      r(376, 130, 448, 286, night ? "#20244a" : "#f7faf8", 8) + r(390, 144, 420, 258, u("glass"), 4) + (night ? c(720, 214, 34, "#fff3cf") + c(706, 206, 30, "#1d1f4a") : c(700, 206, 34, "#fff0a8") + cloud(500, 220, 0.5)) + city + l("M600 144V402M390 272H810", night ? "#20244a" : "#f7faf8", 9) + r(364, 404, 472, 18, night ? "#565c86" : "#ffffff", 4) +
      // shelves of folders, a tired plant, a clock
      g("", [90, 960].map(function (x) { let s = r(x, 300, 180, 340, cabinet[0], 6) + r(x, 300, 30, 340, cabinet[1], 6); for (let j = 0; j < 3; j += 1) { s += r(x + 12, 318 + j * 106, 156, 84, "#00000030", 4); for (let i = 0; i < 8; i += 1) s += r(x + 18 + i * 18, 330 + j * 106 + (i * 7 % 3) * 5, 15, 72 - (i * 7 % 3) * 5, ["#c8584a", "#d8a040", "#4f8fa4", "#7f9c5c", "#8a6a9c"][(i + j) % 5], 2); } return s; }).join("")) +
      clock(300, 220, 40, night ? 10 : 9, night ? "#565c86" : "#7f9296") + (night ? lamp(930, 170, 260) + l("M930 -40V120", "#1b1f42", 6) + p("M884 158Q890 116 930 116Q970 116 976 158Z", "#e8a030") + e(930, 158, 46, 8, "#ffe9b8") : "") +
      p(X, u("ground")) + r(-400, 628, 2000, 14, night ? "#262a4c" : "#8fa09c") + [0, 1, 2, 3].map(function (i) { return l("M-400 " + (668 + i * i * 22 + i * 18) + "H1600", night ? "#464570" : "#bcc6ba", 3); }).join("");
  }
  PLACES.office = function () { return office(false); };
  PLACES.officenight = function () { return office(true); };

  // A road between hills, a signpost, the river far off.
  PLACES.road = function () {
    const rnd = K.dice(88);
    let flowers = "";
    for (let i = 0; i < 40; i += 1) { const x = n1(rnd() * 1300 - 50); const y = n1(700 + rnd() * 180); if (Math.abs(x - 600) > 190) flowers += c(x, y, 5, ["#fff6d8", "#f7cf4f", "#e98aa8"][i % 3]) + c(x, y, 2, "#c8742a"); }
    const tree = function (x, y, s) { return g("translate(" + x + " " + y + ") scale(" + s + ")", e(0, 2, 44, 7, "#00000022") + r(-7, -50, 14, 50, "#7a5238", 3) + c(-22, -70, 30, "#4f8f4a") + c(20, -74, 32, "#4f8f4a") + c(0, -102, 34, "#66a85a") + c(-10, -110, 16, "#86c274")); };
    return "<defs>" + sky(["#4aa8dc", ["#a4dcee", 0.55], "#fff6d8"]) + down("ground", ["#97cc68", "#467f3c"]) + down("way", ["#f0d8a8", "#c49a6c"]) + "</defs>" + skyBox("#4aa8dc") + c(960, 170, 54, "#fff3b0") + cloud(260, 160, 1) + cloud(760, 100, 0.7, "", "", 0.9) + cloud(1120, 270, 0.7, "", "", 0.85) +
      // a mountain with snow, a river out of it
      p("M60 610L330 260L460 420L560 330L800 610Z", "#8aa6c4") + p("M330 260L460 420L520 610H60Z", "#7896b8") + p("M330 260L272 336L306 352L330 330L356 360L388 334ZM560 330L520 366L556 380L580 362L604 384L608 386Z", "#ffffff") + hills(606, 90, "#86c078") +
      p("M690 606Q640 616 720 626Q860 640 960 634Q1080 626 1300 640L1600 652V612Q1200 600 960 604Q800 606 690 606Z", "#6cc0e4") + l("M800 616h60M930 622h80M1080 618h70", "#d2f0fa", 4) + tree(150, 640, 0.9) + tree(60, 652, 1.200) + tree(1010, 650, 0.9) + tree(1130, 664, 1.250) +
      p(X, u("ground")) + p("M560 640H640Q700 720 800 1000H380Q500 720 560 640Z", u("way")) + K.grass(rnd, 656, 90, "#6cae4a", 20, -100, 520) + K.grass(rnd, 656, 90, "#6cae4a", 20, 690, 1300) + flowers +
      g("translate(600 646)", e(0, 2, 26, 6, "#00000030") + l("M0 0V-214", "#8a5a36", 13) + p("M-6 -206H88L112 -184L88 -162H-6Z", "#d3a873", "#8a5a36", 4) + p("M6 -150H-88L-112 -128L-88 -106H6Z", "#d3a873", "#8a5a36", 4) + p("M16 -174Q30 -192 44 -180T80 -184", "", "#3f8fc4", 7) + p("M-86 -114L-62 -142L-46 -122L-34 -136L-14 -114Z", "#6b8aac") + p("M-62 -142l-9 11h18Z", "#ffffff")) + K.grass(rnd, 872, 130, "#356e34", 50, -200, 1400);
  };

  // A small station: the rails run behind the two.
  PLACES.station = function () {
    let ties = "";
    for (let x = -390; x < 1600; x += 46) ties += r(x, 610, 24, 13, "#6b5040", 2);
    // Rain beyond the roof; it moves by one repeat and begins again (.lhs-rain).
    const rnd = K.dice(77);
    let rain = "";
    for (let i = 0; i < 26; i += 1) {
      const x = rnd() * 1700 - 120;
      const y = rnd() * 180 - 560;
      for (let k = 0; k < 7; k += 1) rain += "M" + n1(x - k * 36) + " " + n1(y + k * 180) + "l-9 45";
    }
    return "<defs>" + sky(["#5d7890", ["#8fa9b8", 0.55], "#c9d6d6"]) + down("ground", ["#b3aeb0", "#6f6c78"]) + "</defs>" + skyBox("#5d7890") + cloud(200, 150, 1.3, "#7f95a6", "#667d90") + cloud(620, 110, 1.2, "#8a9fae", "#6d8496") + cloud(980, 160, 1.4, "#7f95a6", "#667d90") + hills(560, 100, "#7fa094") + hills(592, 50, "#66897c") +
      house(20, 150, 180, "#b0949a", "#465a74", "#ffe2a0") + house(960, 160, 200, "#b8a88c", "#744850", "#ffe2a0") + r(-400, 588, 2000, 54, "#9c8a78") + ties + l("M-400 608H1600M-400 626H1600", "#c9d2da", 6) + '<g class="lhs-rain" opacity=".6">' + l(rain, "#e4f1fa", 3) + "</g>" +
      // the roof over the platform, the name board, a clock
      p("M-400 250H1600V292H-400Z", "#a8504a") + p("M-400 292H1600V306H-400Z", "#7f3438") + (function () { let s = ""; for (let x = -390; x < 1600; x += 44) s += p("M" + x + " 306h44l-22 24Z", "#c8705c"); return s; }()) + [170, 1030].map(function (x) { return l("M" + x + " 660V330", "#6b4a4a", 17) + l("M" + (x - 60) + " 332Q" + x + " 340 " + x + " 400Q" + x + " 340 " + (x + 60) + " 332", "#6b4a4a", 9); }).join("") +
      l("M520 330V372M680 330V372", "#6b4a4a", 6) + r(486, 370, 228, 74, "#fffaf0", 8, "#3f6f94", 8) + text(600, 420, 38, "えき", "#2a3a54") +
      p("M-400 644H1600V1300H-400Z", u("ground")) + r(-400, 640, 2000, 13, "#efe6d6") + r(-400, 660, 2000, 11, "#f2c25a") + paving("#c4c0c4", 0.5) + dim(0.55, e(250, 742, 120, 13, "#a9c0d0") + e(900, 800, 150, 16, "#a9c0d0") + e(560, 850, 110, 12, "#a9c0d0")) +
      g("translate(1070 716)", e(0, 4, 84, 11, "#00000022") + l("M-66 0V-42M66 0V-42", "#5f6a74", 9) + r(-80, -56, 160, 16, "#b87a44", 5) + r(-80, -96, 160, 14, "#b87a44", 5) + r(-80, -76, 160, 14, "#a06a3a", 5));
  };

  // A room dressed for something; one day in June has a ring round it.
  PLACES.party = function () {
    let paper = "";
    for (let i = -6; i < 20; i += 1) paper += r(i * 90, 0, 44, 640, "#ffffff", 0).replace("<rect", '<rect opacity=".1"');
    const balloon = function (x, y, col) { return l("M" + x + " " + (y + 40) + "q14 60 -6 120", "#fff3dc", 2.500) + e(x, y, 33, 40, col) + p("M" + (x - 7) + " " + (y + 46) + "L" + x + " " + (y + 38) + "L" + (x + 7) + " " + (y + 46) + "Z", col) + dim(0.45, e(x - 11, y - 14, 8, 12, "#ffffff", "", 0, 24)); };
    let flags = "";
    for (let i = 0; i < 15; i += 1) flags += p("M" + (100 + i * 70 - 18) + " " + n1(190 + Math.sin(i / 14 * Math.PI) * 60) + "h36l-18 38Z", ["#f2b84a", "#6fc3df", "#e98aa8", "#8fd08a", "#fff3dc"][i % 5]);
    return "<defs>" + down("sky", ["#5c4a8c", "#8c6aa8"]) + down("ground", ["#b8784c", "#6b3f34"]) + "</defs>" + r(-400, -300, 2000, 960, "#5c4a8c") + r(-400, 0, 2000, 640, u("sky")) + paper + l("M60 180Q600 320 1140 180", "#fff3dc", 3) + flags +
      r(80, 300, 160, 190, "#2a2a5c", 8, "#f0d8b0", 14) + c(180, 356, 20, "#fff3cf") + l("M160 300V490M80 395H240", "#f0d8b0", 8) + p("M56 286Q90 400 60 510H40V286ZM264 286Q230 400 260 510H280V286Z", "#c8505c") + l("M36 284H284", "#e0b13a", 9) +
      g("translate(1030 300)", r(-60, 0, 130, 156, "#f0d8b0", 6) + r(-48, 12, 106, 132, "#7ab8a4", 3) + A.mini("captain", "calm")().replace(/x="4" y="4" width="92" height="92"/, 'x="-44" y="18" width="98" height="98"')) +
      balloon(60, 560, "#e2574a") + balloon(300, 470, "#f2b84a") + balloon(910, 480, "#6fc3df") + balloon(1130, 550, "#e98aa8") +
      r(-400, 588, 2000, 54, "#f0d8b0") + r(-400, 588, 2000, 9, "#d8b88c") + p(X, u("ground")) + [0, 1, 2, 3, 4].map(function (i) { return l("M-400 " + (660 + i * i * 14 + i * 14) + "H1600", "#8f5a3c", 4); }).join("") + dim(0.9, e(600, 720, 360, 52, "#d8697c")) + e(600, 720, 320, 42, "", "#f7c3c0", 5);
  };

  // A football pitch at sunset, one goal.
  PLACES.pitch = function () {
    const rnd = K.dice(12);
    let stripes = "";
    for (let i = -6; i < 8; i += 1) if (i % 2 === 0) stripes += p("M" + (600 + i * 110) + " 640H" + (710 + i * 110) + "L" + (600 + (i + 1) * 260) + " 1000H" + (600 + i * 260) + "Z", "#7fb858");
    let net = "";
    for (let i = 1; i < 11; i += 1) net += "M" + (470 + i * 24) + " 470V612";
    for (let i = 1; i < 6; i += 1) net += "M470 " + (470 + i * 24) + "H730";
    return "<defs>" + sky(["#4a4f9c", ["#e07a7c", 0.55], "#ffd28a"]) + down("ground", ["#93c866", "#3d7440"]) + ball("sun", [["#fff6cc", 0], ["#ffe08a", 0.4], ["#ffc06a", 0.42, 0.45], ["#ffc06a", 1, 0]], 0.5, 0.5, 0.5) + "</defs>" + skyBox("#4a4f9c") + c(380, 470, 190, u("sun")) + cloud(760, 200, 1.100, "#f0a0a0", "#c4708c", 0.85) + cloud(200, 260, 0.8, "#f6b49a", "#d0788c", 0.8) + hills(600, 110, "#8a5a8c") + hills(626, 50, "#5f6a7c") +
      g("translate(1010 640) scale(.8)", p("M-60 0V-190L0 -290L60 -190V0Z", "#4a3f6c") + p("M-60 0V-190L0 -290V0Z", "#3b325c") + c(0, -170, 16, "#ffd88a")) +
      p(X, u("ground")) + stripes + l(net, "#ffffff", 2).replace("<path", '<path opacity=".55"') + l("M470 640V466H730V640", "#ffffff", 12) + l("M470 466L494 484V620M730 466L706 484V620", "#e2ddea", 5) + l("M-400 652H1600", "#f4ffe8", 6) + e(600, 760, 210, 46, "", "#f4ffe8", 6) + K.grass(rnd, 872, 130, "#2c5c38", 46, -200, 1400);
  };

  // A noodle stall in a side street, late.
  PLACES.noodles = function () {
    const lan = function (x, y, ch) { return lamp(x, y, 90) + l("M" + x + " " + (y - 60) + "v24", "#2a1c26", 4) + e(x, y, 32, 38, "#e2473a") + l("M" + (x - 30) + " " + (y - 14) + "Q" + x + " " + (y - 4) + " " + (x + 30) + " " + (y - 14) + "M" + (x - 30) + " " + (y + 14) + "Q" + x + " " + (y + 24) + " " + (x + 30) + " " + (y + 14), "#a82a22", 3) + r(x - 16, y - 42, 32, 8, "#2a1c26", 3) + r(x - 16, y + 34, 32, 8, "#2a1c26", 3) + text(x, y + 13, 36, ch, "#fff3cf"); };
    return "<defs>" + sky(["#12143a", "#4a3a6c"]) + down("ground", ["#5a4a60", "#1f1a30"]) + ball("lamp", LAMP, 0.5, 0.5, 0.5) + "</defs>" + skyBox("#12143a") + [[90, 90], [240, 50], [420, 120], [820, 60], [1000, 110], [1130, 50]].map(function (q) { return c(q[0], q[1], 2.500, "#fff6dc"); }).join("") + c(960, 150, 40, "#fff3cf") +
      house(-160, 190, 330, "#3b3f6c", "#262a52", "#ffd88a") + house(50, 170, 260, "#4a4474", "#2f2a56", "#f2c25a") + house(960, 180, 310, "#3f4470", "#282b54", "#ffd88a") + house(1160, 200, 260, "#4a4474", "#2f2a56", "#f2c25a") +
      // the stall
      r(270, 250, 660, 390, "#7a4a34") + r(270, 250, 660, 390, "#00000022") + r(300, 330, 600, 230, "#ffdf9c") + r(300, 330, 600, 46, "#f2b86a") + l("M330 440H620M660 440H870", "#a86a40", 9) + [346, 384, 422, 460].map(function (x) { return p("M" + (x - 16) + " 412H" + (x + 16) + "Q" + (x + 14) + " 434 " + x + " 435Q" + (x - 14) + " 434 " + (x - 16) + " 412Z", "#4f8fa4"); }).join("") + [690, 722, 754, 786, 818].map(function (x, i) { return r(x, 398 + i % 2 * 6, 20, 38 - i % 2 * 6, ["#c8412f", "#5f8f54", "#e8a030"][i % 3], 4); }).join("") +
      p("M230 262L300 190H900L970 262Z", "#a8403a") + p("M230 262L300 190H420L380 262Z", "#8a3034") + r(230, 258, 740, 16, "#6b2428", 4) +
      // the short curtains
      [0, 1, 2, 3, 4].map(function (i) { const x = 352 + i * 100; return p("M" + x + " 274h94v76q-47 12 -94 0Z", i % 2 ? "#2f4f8a" : "#34589a") + text(x + 47, 332, 44, ["", "め", "", "ん", ""][i], "#fff6ea"); }).join("") +
      lan(258, 330, "め") + lan(942, 330, "ん") + r(250, 552, 700, 96, "#94593a", 6) + r(238, 540, 724, 24, "#c4855a", 6) + l("M340 572V646M460 572V646M740 572V646M860 572V646", "#7a452c", 6) +
      p(X, u("ground")) + paving("#6d5a70", 0.5) + e(600, 700, 430, 40, "#ffb35a").replace("<ellipse", '<ellipse opacity=".16"');
  };

  // The graveyard on an ordinary, golden morning. Somebody's mother lies in the middle.
  PLACES.grave = function () {
    // The picnic's meadow without its string of flags.
    return PLACES.picnic().replace(/<path d="M250 640V322[\s\S]*?(?=<path d="M-400 636Q300 616)/, "</g>").replace("#4fa9dc", "#5aa6d4");
  };

  // Ghoul's home: old, crooked, much loved.
  PLACES.ghoulhome = function () {
    const frame = function (x, y, w, h, s) { return r(x, y, w, h, "#c99a5a", 5) + r(x + 10, y + 10, w - 20, h - 20, "#5f7f8c", 3) + s; };
    const face = function (kind, x, y, w) { return A.face(kind, "calm").replace('class="lhs-pic"', 'x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '"'); };
    const web = function (x, y, k) { return g("translate(" + x + " " + y + ") scale(" + k + " 1)", l("M0 0L150 26M0 0L118 92M0 0L40 140M0 60Q28 58 44 34T62 10M0 104Q56 96 78 60T108 18", "#e9e4f4", 2.500), ' opacity=".5"'); };
    let paper = "";
    for (let i = -5; i < 16; i += 1) paper += g("translate(" + (i * 90) + " 0)", [120, 240, 360, 480].map(function (y, j) { return p("M40 " + (y + j % 2 * 30) + "q-14 -20 0 -34q14 14 0 34Z", "#ffffff"); }).join(""), ' opacity=".09"');
    return "<defs>" + down("sky", ["#3d5a5c", "#5f7f74"]) + down("ground", ["#7a5238", "#3f2822"]) + ball("lamp", LAMP, 0.5, 0.5, 0.5) + ball("fire", [["#ffd45a", 0, 1], ["#f2743a", 0.6, 0.9], ["#c8412f", 1, 0.6]], 0.5, 0.7, 0.6) + "</defs>" + r(-400, -300, 2000, 960, "#3d5a5c") + r(-400, 0, 2000, 640, u("sky")) + paper + web(-60, 0, 1.600) + web(1260, 0, -1.600) +
      // the fireplace
      lamp(600, 560, 300) + r(462, 380, 276, 260, "#8a7f86", 4) + r(444, 356, 312, 34, "#6b4a3a", 5) + p("M506 640V500Q506 440 600 440Q694 440 694 500V640Z", "#2a1c22") + '<g class="lhs-flame">' + p("M540 636Q520 570 566 530Q572 556 588 552Q584 500 618 474Q616 520 640 534Q650 520 652 506Q690 570 660 636Z", "#f2743a") + p("M566 636Q556 596 584 576Q596 590 608 586Q610 562 622 548Q654 590 634 636Z", "#ffd45a") + "</g>" + l("M530 634L670 616M530 616L670 634", "#6b4226", 15) + l("M480 420h52M556 410h70M660 424h56M474 480h26M702 500h30M478 560h22M704 580h28", "#6f646c", 5) +
      clock(600, 302, 40, 6, "#c99a5a") + frame(180, 210, 150, 170, face("ghoul", 196, 232, 118)) + frame(860, 190, 160, 180, face("ghoul", 880, 214, 120) + g("translate(940 252)", p("M-34 -14Q0 -46 34 -14L40 -2H-40Z", "#8a4a6c"))) + g("rotate(9 760 200)", frame(780, 236, 60, 74, c(810, 274, 15, "#e9e4d4"))) +
      r(80, 430, 210, 210, "#6b4a3a", 6) + r(80, 430, 210, 18, "#8a6248", 4) + [0, 1].map(function (j) { return r(92, 456 + j * 92, 186, 80, "#4a3028", 4) + [0, 1, 2, 3, 4, 5].map(function (i) { return r(100 + i * 28, 470 + j * 92 + i % 3 * 6, 22, 66 - i % 3 * 6, ["#8a4a48", "#5f7f8c", "#b8904a", "#6f8a5c"][(i + j) % 4], 2); }).join(""); }).join("") +
      p(X, u("ground")) + r(-400, 630, 2000, 12, "#5a3a2c") + [0, 1, 2, 3, 4].map(function (i) { return l("M-400 " + (662 + i * i * 14 + i * 14) + "H1600", "#5f3e2e", 4); }).join("") + e(600, 716, 330, 46, "#8a4a58") + e(600, 716, 292, 36, "", "#e2b0a0", 5);
  };

  // The light of each place on the side of the puppets that faces its middle; what floats about.
  A.LIGHT = {
    gate: "rgba(255, 178, 96, 0.55)", picnic: "rgba(255, 246, 200, 0.45)", grave: "rgba(255, 246, 200, 0.45)", street: "rgba(255, 246, 210, 0.4)", market: "rgba(255, 184, 110, 0.55)", shopfront: "rgba(255, 246, 210, 0.4)", road: "rgba(255, 246, 210, 0.45)", station: "rgba(214, 232, 246, 0.4)",
    cellar: "rgba(255, 176, 90, 0.5)", home: "rgba(255, 190, 120, 0.5)", lift: "rgba(255, 226, 160, 0.4)", office: "rgba(235, 250, 255, 0.4)", officenight: "rgba(255, 206, 130, 0.42)", party: "rgba(255, 214, 170, 0.38)", pitch: "rgba(255, 190, 110, 0.6)", noodles: "rgba(255, 190, 100, 0.55)", ghoulhome: "rgba(255, 170, 90, 0.5)"
  };
  A.AIR = { picnic: "petal", grave: "petal", gate: "firefly", home: "firefly", road: "petal" };
}());
