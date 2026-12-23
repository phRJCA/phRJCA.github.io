/* Language Hell stories, the monsters: large puppets of Ghoul, Scavenger, Skeleton, Captain, Imp,
   Fiend, Bub and Mimo, the same ones as in the dungeon (paintGhoul, paintBeast ... in language-hell.js).
   They join the hero and Bob in LANGUAGE_HELL_STORY_ART.CAST and move by the same numbers. */
(function () {
  "use strict";

  const A = window.LANGUAGE_HELL_STORY_ART;
  const K = A.kit;
  const c = K.c, e = K.e, p = K.p, l = K.l, r = K.r, g = K.g, u = K.u, part = K.part, dim = K.dim, rim = K.rim;
  const CAST = A.CAST;

  // A leg with a foot: the shin's colour, its shadow side, toes that grip.
  function claws(col, dark, nail) {
    return p("M-15 -88H17L13 -20H-10Z", col) + p("M-15 -88H-3L-2 -20H-10Z", dark) + p("M-12 -26H13Q34 -20 40 -4V0H-16Q-18 -16 -12 -26Z", col) + p("M-12 -26Q-18 -16 -16 0H-2Q-8 -14 -4 -26Z", dark) +
      p("M20 -4l8 -8l6 12ZM32 -4l8 -6l5 10ZM8 -4l8 -8l6 12Z", nail);
  }
  function bone(d, w, col) { return l(d, col, w); }

  // Ghoul: blue, bent, stripes on his back, huge pale eyes. Large, he has long ears, two teeth that
  // stand up and a bow tie, for he is a polite one.
  CAST.ghoul = {
    shF: [34, -182], shB: [-44, -178], arm: [56, 58], w: 22, sw: 22, cut: 0.01, neck: [8, -204], hip: -84,
    eyes: { a: { x: 10, y: -290, rx: 26, ry: 28 }, b: { x: 65, y: -292, rx: 18, ry: 22 } }, mouth: { x: 42, y: -234, w: 25 },
    svg: function (o) {
      const skin = ["#8fc0d8", "#5a93b4", "#2f5b79"];
      const line = "#163140";
      const body = "M-34 -208C-84 -198 -98 -140 -84 -96Q-74 -58 -14 -54Q44 -52 54 -92Q62 -150 42 -206Q4 -224 -34 -208Z";
      return {
        defs: K.ball("skin", [skin[0], [skin[1], 0.6], skin[2]]) + K.slant("coat", ["#ffffff", "#ece7dd", "#bdb5a8"]),
        skin: skin[1], dark: skin[2], sleeve: skin[1], sleeveFlat: o.coat ? "#efeae0" : skin[1], sleeveDark: o.coat ? "#c9c2b4" : skin[2], lid: skin[1], line: line, hand: "#6ba4c4",
        legF: g("translate(24 0)", claws(skin[1], skin[2], "#e4f1f7")), legB: g("translate(-26 0)", claws("#4a7f9e", skin[2], "#c4dbe6")),
        back: "",
        body: p(body, u("skin")) + p("M10 -190C46 -170 50 -100 30 -70Q6 -58 -8 -66Q-22 -130 10 -190Z", dim(1, "#a9d3e4")) +
          l("M-88 -160Q-62 -168 -44 -152M-92 -134Q-64 -142 -46 -126M-88 -108Q-64 -114 -46 -100", line, 8) + rim("M42 -206Q62 -150 54 -92Q50 -78 38 -70Q52 -150 30 -210Z") +
          (o.coat ? p("M-38 -210C-88 -196 -100 -140 -92 -60Q-50 -44 -8 -48L4 -196Z", u("coat")) + p("M42 -208Q64 -150 62 -58L30 -50L20 -196Z", "#e2dccf") + l("M-10 -204Q-8 -160 14 -146Q36 -158 34 -204M14 -146V-116", "#2a2a35", 5) + c(14, -110, 8, "#c4ccd6", "#2a2a35", 3) : "") +
          (o.apron ? p("M-30 -176Q8 -160 44 -176L58 -78Q10 -52 -48 -72Z", "#fff6ea") + p("M-48 -72q4 14 14 8q6 14 17 7q8 12 18 5q8 10 18 2q10 8 17 -3q10 4 14 -11L58 -78Q10 -52 -48 -72Z", "#f2b8c4") + l("M-30 -176L-20 -206M44 -176L34 -206", "#f2b8c4", 7) + p("M-6 -118H28V-98Q10 -88 -6 -98Z", "#f2b8c4") : ""),
        front: o.coat ? "" : p("M8 -196L-20 -212V-180ZM8 -196L36 -212V-180Z", "#c8412f") + c(8, -196, 8, "#8f2a1e"),
        neck: "",
        head: p("M-54 -304L-124 -346Q-122 -292 -62 -262Z", skin[2]) + p("M-60 -300L-108 -330Q-104 -296 -64 -272Z", "#7f9fc0") +
          p("M-76 -290C-78 -346 -38 -366 6 -364C56 -362 88 -334 86 -286C86 -240 52 -208 10 -208C-40 -208 -74 -240 -76 -290Z", u("skin")) +
          dim(0.4, p("M-76 -290C-74 -240 -40 -208 10 -208Q44 -208 62 -226Q10 -214 -30 -240C-60 -262 -64 -300 -52 -340Q-76 -320 -76 -290Z", skin[2])) + rim("M52 -350C74 -338 88 -316 86 -286C86 -258 72 -236 54 -222Q84 -290 52 -350Z") +
          dim(0.5, e(-18, -342, 24, 9, "#e3f6ff", "", 0, -20)) + l("M-6 -362q-4 -18 -16 -22M6 -364q2 -18 12 -24M18 -362q8 -12 20 -12", line, 5) + l("M-52 -322q14 -6 24 2M-60 -302q12 -4 22 2", line, 6) +
          dim(0.55, e(10, -262, 26, 10, "#33607e")) + dim(0.55, e(66, -266, 17, 8, "#33607e")),
        iris: c(2, 1, 9, "#1b2c38") + c(6, -4, 3.200, "#ffffff"), white: "#eefaff", rim: "#33607e",
        nose: l("M40 -262q3 -4 6 0M50 -262q3 -4 6 0", line, 4) + p("M20 -234l5 -16l7 16ZM56 -234l5 -14l6 14Z", "#fff6dc"),
        brow: function (k) { return l(k === "a" ? "M-18 2Q0 -7 18 2" : "M-12 1Q0 -6 13 3", line, 7); },
        teeth: p("M-30 -30H30V-6L20 2L10 -6L0 2L-10 -6L-20 2L-30 -6Z", "#fff6dc"), mouth: { dark: "#1f2438", line: line }
      };
    }
  };

  // Scavenger: the green spiky beast. Large, it stands on two legs like the shop's own mascot.
  CAST.scavenger = {
    marks: ["sticks"], brows: [6, 3],
    shF: [36, -178], shB: [-38, -180], arm: [46, 48], w: 24, sw: 24, cut: 0.01, neck: [0, -204], hip: -80,
    eyes: { a: { x: 0, y: -306, rx: 21, ry: 24 }, b: { x: 47, y: -308, rx: 15, ry: 20 } }, mouth: { x: 64, y: -240, w: 34 },
    svg: function (o) {
      const skin = ["#c6d67a", "#96a84a", "#5f6f2b"];
      const line = "#2c3416";
      const spike = "#4f6426";
      const leg = claws(skin[1], skin[2], "#fff3d6");
      return {
        defs: K.ball("skin", [skin[0], [skin[1], 0.62], skin[2]]) + K.slant("cap", ["#e8574a", "#c0302a", "#7f1a18"]),
        skin: skin[1], dark: skin[2], sleeve: skin[1], sleeveFlat: skin[1], sleeveDark: "#7c8d3c", lid: "#a5b655", line: line, hand: "#9fb150",
        legF: g("translate(26 0) scale(1.1 1)", leg), legB: g("translate(-30 0) scale(1.1 1)", leg),
        back: p("M-40 -100Q-110 -70 -150 -96Q-182 -120 -164 -156Q-156 -170 -146 -160Q-156 -128 -132 -118Q-96 -112 -50 -140Z", skin[2]) + p("M-150 -96l-24 0l6 -16ZM-122 -86l-10 20l-10 -22ZM-90 -88l0 22l-16 -18Z", spike) +
          p("M-44 -206l-36 -8l20 -20ZM-66 -174l-38 2l22 -26ZM-78 -138l-38 12l18 -32ZM-78 -104l-34 22l12 -34Z", spike),
        body: p("M-36 -210C-76 -190 -92 -140 -82 -94Q-70 -54 -4 -52Q62 -52 70 -94Q76 -150 38 -210Q0 -224 -36 -210Z", u("skin")) + p("M10 -196C46 -178 58 -124 46 -84Q34 -62 6 -62Q-22 -64 -28 -90Q-32 -150 10 -196Z", "#e6ebb4") +
          l("M-20 -146Q12 -134 46 -146M-27 -120Q10 -106 52 -120M-26 -94Q10 -82 48 -94", "#c3cb82", 4) + rim("M38 -210Q76 -150 70 -94Q66 -80 56 -70Q64 -150 24 -214Z"),
        front: r(-46, -176, 44, 24, "#fffaf0", 4, "#3a332c", 3) + p("M-46 -170q0 -6 6 -6h32q6 0 6 6v3h-44Z", "#c0302a") + g("translate(-24 -154) scale(.13)", A.THINGS.shop.svg),
        neck: "",
        head: p("M-58 -330l-34 -12l26 -18ZM-70 -296l-36 4l24 -28ZM-68 -262l-32 18l14 -32Z", spike) +
          p("M-72 -286C-76 -342 -34 -364 12 -360C48 -358 64 -336 72 -312Q104 -304 116 -284Q126 -262 110 -240Q92 -212 34 -208C-34 -204 -70 -236 -72 -286Z", u("skin")) +
          dim(0.42, p("M-72 -286C-70 -236 -34 -204 34 -208Q82 -212 104 -232Q50 -216 0 -230C-46 -244 -62 -290 -50 -334Q-72 -316 -72 -286Z", skin[2])) + rim("M72 -312Q104 -304 116 -284Q126 -262 110 -240Q112 -282 66 -298Z") +
          e(100, -286, 5, 4, line) + e(84, -292, 4, 3, line) + dim(0.5, e(74, -300, 16, 5, "#f3f8cc", "", 0, 20)) +
          g("rotate(-8 -6 -340)", p("M-58 -336Q-54 -392 0 -392Q50 -390 52 -338Q-4 -352 -58 -336Z", u("cap")) + p("M30 -344Q82 -350 104 -326Q70 -334 34 -330Z", "#8f1f1c") + p("M-58 -336Q-4 -352 52 -338L50 -326Q-4 -340 -58 -324Z", "#8f1f1c") + dim(0.4, e(-20, -376, 18, 7, "#ffffff", "", 0, -20)) + g("translate(8 -350) scale(.2)", A.THINGS.shop.svg)),
        iris: c(1, 0, 13, "#e98a1f") + e(2, 0, 4.500, 10, "#2a1a0c") + c(6, -5, 3.500, "#ffffff"), white: "#fff6d2", rim: "#6f8033",
        nose: part("sticks", l("M98 -284L132 -214M86 -290L104 -216", "#b5552e", 7) + l("M98 -284L104 -272M86 -290L89 -277", "#f2c25a", 7)),
        brow: function (k) { return l(k === "a" ? "M-18 2Q0 -8 16 2" : "M-13 1Q0 -7 13 3", spike, 8); },
        teeth: p("M-44 -30H44V-10L36 2L28 -10L20 2L12 -10L4 2L-4 -10L-12 2L-20 -10L-28 2L-36 -10L-44 -10Z", "#fffbe8"), mouth: { dark: "#4a1a20", line: line }
      };
    }
  };

  // Skeleton and Captain: the same bones.
  const BONE = ["#fbf6e8", "#e2d8c4", "#a89a84"];
  function skull(line, more) {
    return p("M-78 -296C-80 -348 -40 -370 4 -368C54 -366 84 -336 80 -290Q78 -262 62 -250L58 -218Q54 -206 40 -206H-14Q-28 -208 -32 -222L-36 -242C-62 -248 -76 -268 -78 -296Z", u("skin")) +
      dim(0.5, p("M-78 -296C-76 -268 -62 -248 -36 -242L-32 -222Q-28 -208 -14 -206H4Q-8 -222 -10 -240Q-60 -262 -58 -336Q-78 -320 -78 -296Z", BONE[2])) + rim("M52 -352C74 -338 84 -318 80 -290Q78 -262 62 -250L58 -218Q56 -210 48 -207L52 -254Q76 -300 52 -352Z") +
      dim(0.8, e(-18, -346, 24, 9, "#ffffff", "", 0, -20)) + l("M-52 -340l12 12l-6 10l12 10", BONE[2], 4) + (more || "");
  }
  function bones(leg) {
    if (leg) return bone("M2 -88V-48", 13, BONE[1]) + bone("M2 -48V-12", 12, BONE[1]) + c(2, -48, 10, BONE[0]) + p("M-10 -14H12Q32 -14 36 0H-12Z", BONE[1]) + l("M20 -2v-7M28 -2v-6", BONE[2], 3) + l("M-3 -84V-54M-3 -42V-16", BONE[2], 4);
    let s = dim(0.45, p("M-40 -198Q4 -214 46 -198Q58 -150 34 -116H-26Q-50 -150 -40 -198Z", "#241a2a")) + bone("M4 -212V-86", 14, BONE[1]) + l("M-2 -206V-90", BONE[2], 4);
    [[-198, 48], [-176, 50], [-154, 46], [-132, 36]].forEach(function (q) {
      s += l("M4 " + q[0] + "Q" + -q[1] + " " + (q[0] - 8) + " " + (4 - q[1]) + " " + (q[0] + 10) + "Q" + -q[1] * 0.8 + " " + (q[0] + 20) + " -4 " + (q[0] + 15), BONE[2], 9) + l("M4 " + q[0] + "Q" + q[1] + " " + (q[0] - 8) + " " + (4 + q[1]) + " " + (q[0] + 10) + "Q" + q[1] * 0.9 + " " + (q[0] + 20) + " 12 " + (q[0] + 15), BONE[1], 10);
    });
    return s + p("M-40 -100Q-20 -110 4 -98Q28 -110 46 -100Q46 -76 24 -72L4 -80L-18 -72Q-40 -76 -40 -100Z", BONE[1]) + p("M-40 -100Q-20 -110 -12 -103Q-24 -90 -18 -72Q-40 -76 -40 -100Z", BONE[2]) + e(-12, -90, 6, 5, "#4a3d44") + e(20, -90, 6, 5, "#4a3d44");
  }
  const GLOW = c(0, 0, 11, "#ff7a3d") + c(0, 0, 6, "#ffe9a0") + c(4, -5, 3, "#ffffff");
  function skeletal(o, more) {
    return Object.assign({
      defs: K.ball("skin", [BONE[0], [BONE[1], 0.66], BONE[2]]) + K.slant("iron", ["#c9d2dc", "#8792a0", "#525d6b"]) + K.slant("cape", ["#b8343a", "#8a2028", "#571219"]),
      skin: BONE[1], dark: BONE[2], sleeve: BONE[1], sleeveFlat: BONE[1], sleeveDark: BONE[2], lid: "#cfc4ae", line: "#3a2f36", hand: BONE[1],
      legF: g("translate(22 0)", bones(true)), legB: g("translate(-24 0)", bones(true)), back: "", neck: bone("M3 -226V-196", 14, BONE[2]) + e(3, -224, 11, 5, BONE[0]),
      body: bones(), front: "", head: skull(), iris: GLOW, white: "#2a1a26", rim: "#b3a68f",
      nose: p("M36 -268l-7 14q6 3 8 -2q3 5 9 2Z", "#3a2f36") + l("M8 -239v13M22 -240v15M36 -240v15M50 -239v13", BONE[2], 3.500),
      brow: function (k) { return l(k === "a" ? "M-18 2Q0 -6 17 2" : "M-13 1Q0 -5 13 3", "#6f6252", 8); },
      teeth: r(-34, -30, 68, 24, "#fffdf4") + l("M-20 -30V-6M-7 -30V-6M7 -30V-6M20 -30V-6", BONE[2], 2.500) , mouth: { dark: "#2a1a26", line: "#3a2f36" }
    }, more);
  }
  const FRAME = { shF: [40, -194], shB: [-38, -194], arm: [52, 52], w: 14, sw: 14, cut: 0.01, neck: [2, -208], hip: -86, eyes: { a: { x: 4, y: -292, rx: 23, ry: 25 }, b: { x: 55, y: -294, rx: 17, ry: 21 } } };
  CAST.skeleton = Object.assign({}, FRAME, {
    mouth: { x: 28, y: -232, w: 25 },
    svg: function (o) {
      return skeletal(o, {
        front: p("M-6 -204H18L12 -190L20 -132L6 -114L-8 -132L0 -190Z", "#3d66b0") + p("M-6 -204H18L12 -190H0Z", "#2b4c8a") + r(18, -170, 24, 28, "#fffaf0", 3, "#3a332c", 3) + c(30, -160, 5, BONE[2]) + l("M24 -149h12", BONE[2], 3),
        // The lift attendant's round cap.
        head: skull("", o.cap ? g("rotate(-10 0 -350)", p("M-44 -352V-392Q0 -404 44 -392V-352Q0 -366 -44 -352Z", "#c0302a") + p("M-44 -364Q0 -378 44 -364V-352Q0 -366 -44 -352Z", "#f2c25a") + e(0, -396, 44, 9, "#e8574a") + c(0, -402, 6, "#f2c25a") + l("M-42 -354Q-40 -300 -28 -236", "#8f1f1c", 4)) : "")
      });
    }
  });
  // Captain: helm with a red brush, torn cape. Large, he has a moustache and a great sense of duty.
  CAST.captain = Object.assign({}, FRAME, {
    marks: ["leak", "fire"], brows: [5, 4], mouth: { x: 28, y: -224, w: 20 },
    svg: function (o) {
      const curl = "M34 -250Q14 -256 -4 -246Q-22 -236 -30 -248Q-28 -224 -6 -226Q20 -228 34 -242Q46 -230 62 -230Q82 -230 82 -252Q74 -240 62 -248Q48 -256 34 -250Z";
      return skeletal(o, {
        back: p("M-30 -206Q-104 -140 -110 -34L-88 -50L-74 -22L-54 -46L-34 -20L-14 -44L10 -24L34 -46L60 -30Q56 -140 40 -206Z", u("cape")) + dim(0.4, p("M-30 -206Q-104 -140 -110 -34L-88 -50L-74 -22L-62 -36Q-66 -130 -30 -206Z", "#30080e")),
        body: bones() + part("leak", l("M8 -196V-120", "#a02048", 16) + l("M-10 -150Q-22 -100 -18 -30M8 -120V-10M24 -146Q34 -90 28 -26", "#a02048", 9) + e(6, 0, 58, 9, "#a02048")) + l("M-34 -198L42 -104", "#6b4528", 11) + c(4, -152, 9, "#e0b13a"),
        front: p("M-20 -208Q-58 -214 -62 -180Q-38 -172 -20 -184Z", "#68737f") + c(0, -208, 9, "#e0b13a"),
        head: skull("") + p("M-86 -304C-86 -358 -44 -384 2 -384C54 -384 88 -354 86 -304Q0 -328 -86 -304Z", u("iron")) + p("M-88 -306Q0 -332 88 -306L88 -290Q0 -316 -88 -290Z", "#5b6673") + [-68, -34, 0, 34, 68].map(function (x) { return c(x, -311 + Math.abs(x) * 0.16, 4, "#e4eaf0"); }).join("") +
          dim(0.55, e(-28, -360, 24, 9, "#ffffff", "", 0, -24)) + p("M-10 -382L-4 -398H12L16 -382Z", "#525d6b") + p("M-58 -372Q-66 -432 4 -430Q66 -428 70 -374Q50 -398 4 -398Q-38 -398 -58 -372Z", "#c23236") + l("M-44 -396l-4 -14M-22 -404l-3 -16M4 -406v-18M30 -403l4 -16M52 -394l8 -14", "#8a2028", 5) +
          part("fire", p("M-40 -400Q-62 -440 -34 -462Q-30 -444 -18 -440Q-22 -474 8 -492Q6 -462 26 -452Q30 -466 44 -468Q66 -430 40 -400Q0 -416 -40 -400Z", "#f2743a") + p("M-16 -404Q-28 -430 -8 -446Q4 -430 18 -430Q30 -414 18 -404Q0 -410 -16 -404Z", "#ffd45a")),
        nose: p("M36 -274l-7 13q6 3 8 -2q3 5 9 2Z", "#3a2f36") + p(curl, "#8b8078", "#5c5049", 3)
      });
    }
  });

  // Imp: small, orange, far too pleased.
  CAST.fallen = {
    size: 0.78, shF: [32, -176], shB: [-34, -176], arm: [46, 46], w: 20, sw: 20, cut: 0.01, neck: [2, -196], hip: -76,
    eyes: { a: { x: 4, y: -284, rx: 25, ry: 28 }, b: { x: 58, y: -286, rx: 18, ry: 24 } }, mouth: { x: 34, y: -232, w: 28 },
    svg: function (o) {
      const skin = ["#ffb878", "#e57f38", "#a34a18"];
      const line = "#3f1a0c";
      const leg = claws(skin[1], skin[2], "#5a2410");
      return {
        defs: K.ball("skin", [skin[0], [skin[1], 0.62], skin[2]]) + K.slant("horn", ["#a8562c", "#6e2f14", "#3f1a0c"]),
        skin: skin[1], dark: skin[2], sleeve: skin[1], sleeveFlat: skin[1], sleeveDark: skin[2], lid: skin[1], line: line, hand: "#ef8c44",
        legF: g("translate(22 0) scale(.9 .92)", leg), legB: g("translate(-24 0) scale(.9 .92)", leg),
        back: l("M-30 -88Q-108 -66 -116 -138", skin[2], 11) + p("M-116 -170L-140 -132L-116 -140L-94 -130Z", "#7a3312") + (o.bag ? p("M-86 -186Q-88 -206 -66 -206H-30V-100H-72Q-88 -102 -86 -120Z", "#3b6aa0") + p("M-86 -140H-54V-110H-78Q-86 -112 -86 -120Z", "#2a4a72") : ""),
        body: p("M-30 -202C-66 -186 -76 -140 -68 -100Q-58 -62 0 -60Q56 -62 62 -100Q68 -150 32 -202Q0 -214 -30 -202Z", u("skin")) + p("M8 -188C40 -170 48 -122 38 -88Q28 -70 4 -70Q-20 -72 -24 -94Q-28 -150 8 -188Z", "#ffd9ae") + rim("M32 -202Q68 -150 62 -100Q58 -84 48 -74Q56 -150 22 -207Z") + (o.bag ? l("M-28 -200Q-34 -160 -26 -124", "#2a4a72", 9) : "") + c(8, -100, 3, skin[2]),
        front: "", neck: "",
        head: p("M-58 -296L-122 -318Q-114 -266 -62 -256Z", skin[1]) + p("M-64 -292L-106 -306Q-98 -272 -66 -264Z", skin[2]) + p("M-50 -336Q-66 -392 -34 -420Q-34 -376 -8 -354ZM30 -354Q44 -386 38 -424Q74 -398 62 -334Z", u("horn")) +
          p("M-76 -286C-78 -338 -38 -360 6 -360C54 -358 84 -332 82 -284C82 -236 48 -202 8 -202C-40 -202 -74 -236 -76 -286Z", u("skin")) + dim(0.36, p("M-76 -286C-74 -236 -40 -202 8 -202Q44 -202 62 -222Q10 -210 -30 -236C-58 -258 -64 -296 -52 -334Q-76 -314 -76 -286Z", skin[2])) +
          rim("M50 -346C72 -334 84 -312 82 -284C82 -256 70 -232 52 -218Q82 -288 50 -346Z") + dim(0.5, e(-18, -338, 24, 9, "#fff2dc", "", 0, -20)),
        iris: c(2, 1, 12, "#4a2410") + c(6, -5, 4.500, "#ffffff") + c(-2, 6, 2.200, "#ffffff"), white: "#fff0a8", rim: "#b85a20",
        nose: l("M38 -258q5 -4 10 0", skin[2], 5) + p("M12 -230l5 14l7 -12Z", "#fffbe8"),
        brow: function (k) { return l(k === "a" ? "M-18 2Q0 -7 17 1" : "M-13 1Q0 -6 13 3", "#6e2f14", 8); },
        teeth: p("M-34 -30H34V-8L26 -8L20 4L14 -8H-14L-20 4L-26 -8H-34Z", "#fffbe8"), mouth: { dark: "#5a1a14", line: line }
      };
    }
  };

  // Fiend: dark red, horns, wings; at home in every party.
  CAST.fiend = {
    shF: [40, -190], shB: [-40, -190], arm: [52, 52], w: 22, sw: 22, cut: 0.01, neck: [2, -206], hip: -84,
    eyes: { a: { x: 4, y: -290, rx: 22, ry: 23 }, b: { x: 56, y: -292, rx: 16, ry: 19 } }, mouth: { x: 34, y: -238, w: 28 },
    svg: function (o) {
      const skin = ["#e8786a", "#bd4440", "#7a222a"];
      const line = "#35101a";
      const leg = claws(skin[1], skin[2], "#ffe9d0");
      const wing = function (f) { return p("M-24 -180Q-96 -270 -176 -262Q-150 -236 -164 -204Q-138 -206 -140 -170Q-112 -176 -104 -142Q-76 -152 -30 -124Z", f); };
      return {
        defs: K.ball("skin", [skin[0], [skin[1], 0.62], skin[2]]) + K.slant("horn", ["#fff6e2", "#e2d2b0", "#a08c68"]),
        skin: skin[1], dark: skin[2], sleeve: skin[1], sleeveFlat: skin[1], sleeveDark: skin[2], lid: skin[1], line: line, hand: "#c94e48",
        legF: g("translate(24 0)", leg), legB: g("translate(-26 0)", leg),
        back: wing("#6b2432") + l("M-30 -176Q-100 -240 -172 -260M-34 -160Q-100 -196 -162 -205M-38 -146Q-90 -164 -138 -171", "#461420", 6) + g("translate(8 2) scale(-.8 .92)", wing("#54182a")) + l("M-30 -90Q-100 -50 -124 -110", skin[2], 10) + p("M-126 -146L-148 -104L-124 -112L-102 -106Z", "#7a222a"),
        body: p("M-44 -210Q0 -226 46 -210Q58 -150 38 -78Q4 -52 -34 -78Q-56 -150 -44 -210Z", u("skin")) + p("M4 -200Q38 -186 34 -130Q28 -84 4 -76Q-18 -84 -22 -130Q-24 -186 4 -200Z", "#e08a72") + rim("M46 -210Q58 -150 38 -78Q48 -150 32 -214Z"),
        front: p("M-6 -210H16L10 -196L18 -136L5 -118L-8 -136L0 -196Z", "#2a2436") + p("M-6 -210H16L10 -196H0Z", "#443c58"),
        neck: "",
        head: p("M-56 -336Q-84 -388 -48 -430Q-46 -384 -10 -356ZM28 -356Q50 -386 44 -432Q88 -396 62 -334Z", u("horn")) + p("M-66 -300L-104 -326Q-100 -280 -68 -268Z", skin[2]) +
          p("M-74 -290C-76 -342 -38 -364 6 -364C54 -362 84 -336 82 -288C82 -260 66 -240 52 -228Q36 -204 10 -204Q-18 -204 -38 -226Q-72 -246 -74 -290Z", u("skin")) + dim(0.4, p("M-74 -290Q-72 -246 -38 -226Q-18 -204 10 -204Q34 -204 48 -222Q0 -212 -26 -238C-56 -262 -62 -300 -50 -338Q-74 -318 -74 -290Z", skin[2])) +
          rim("M50 -350C72 -338 84 -316 82 -288C82 -260 66 -240 52 -228Q80 -290 50 -350Z") + dim(0.5, e(-18, -342, 24, 9, "#ffe2d6", "", 0, -20)),
        iris: c(2, 1, 11, "#f08a24") + c(2, 1, 5, "#35101a") + c(6, -4, 3.500, "#ffffff"), white: "#fff4d8", rim: "#8f2c30",
        nose: l("M38 -262q5 -4 10 0", line, 4),
        brow: function (k) { return l(k === "a" ? "M-18 0Q0 -8 18 3" : "M-13 3Q0 -7 13 0", line, 9); },
        teeth: p("M-34 -30H34V-10H24L18 6L12 -10H-12L-18 6L-24 -10H-34Z", "#fffbe8"), mouth: { dark: "#45101c", line: line }
      };
    }
  };

  // Mimo, the moth: wings like two sleepy eyes, a fur collar, a long robe with a golden hem. She floats
  // more than she walks, so the robe goes down to the ground.
  CAST.mimo = {
    size: 0.98, brows: [9, 7], shF: [36, -184], shB: [-36, -184], arm: [48, 48], w: 18, sw: 30, cut: 0.7, neck: [2, -206], hip: -80,
    eyes: { a: { x: 2, y: -282, rx: 21, ry: 28 }, b: { x: 56, y: -283, rx: 16, ry: 24 } }, mouth: { x: 34, y: -234, w: 15 },
    svg: function () {
      const fur = ["#fffaf0", "#f3ead9", "#cdbca4"];
      const line = "#3a2440";
      const feeler = "#8a6a4a";
      const wing = g("", e(-88, -122, 74, 44, "#8a6a9c", "", 0, 24) + e(-90, -124, 60, 32, "#e3b9c9", "", 0, 24) +
        p("M-10 -166C-44 -300 -146 -334 -200 -286C-212 -222 -128 -154 -10 -150Z", u("wing"), "#6d4a82", 7) + c(-136, -254, 29, "#f3dba2") + c(-136, -254, 16, "#4a2d5e") + c(-142, -261, 5, "#fff8e6") +
        l("M-34 -178Q-60 -236 -102 -272M-40 -164Q-70 -184 -112 -196", "#8a6a9c", 4));
      const antenna = function (d) {
        let s = l("M" + d * 16 + " -352Q" + d * 30 + " -396 " + d * 66 + " -420", feeler, 6);
        for (let i = 0; i < 5; i += 1) s += l("M" + d * (22 + i * 9) + " " + (-370 - i * 11) + "l" + d * 21 + " 5", feeler, 4);
        return s;
      };
      return {
        defs: K.ball("skin", [fur[0], [fur[1], 0.62], fur[2]]) + K.slant("robe", ["#8a609e", "#5b3a6e", "#382246"]) + K.slant("wing", ["#e6dcf4", "#cdbfe6", "#9a86bc"]),
        skin: fur[1], dark: fur[2], sleeve: "#6d4a82", sleeveFlat: "#6d4a82", sleeveDark: "#46305a", lid: "#e3d5be", line: line, hand: "#f3ead9",
        legF: "", legB: "", back: wing + g("scale(-1 1)", wing),
        body: p("M-36 -212Q0 -226 40 -212Q62 -120 96 -10Q48 6 0 6Q-52 6 -92 -10Q-58 -120 -36 -212Z", u("robe")) + p("M-10 -210H16Q26 -110 38 3Q4 8 -30 4Q-18 -110 -10 -210Z", "#7d5590") +
          dim(0.4, p("M-36 -212Q-58 -120 -92 -10Q-76 0 -54 3Q-30 -110 -16 -216Z", "#1f1230")) + p("M-88 -24Q0 -2 92 -24L96 -10Q48 6 0 6Q-52 6 -92 -10Z", "#e9c67f") + rim("M40 -212Q62 -120 96 -10L84 -5Q50 -120 26 -215Z"),
        front: [[-34, -198, 20], [40, -198, 20], [-16, -188, 22], [24, -188, 22], [4, -183, 23]].map(function (q) { return c(q[0], q[1], q[2], fur[1]); }).join("") + l("M-44 -186q10 10 22 6M-8 -170q12 8 24 0M36 -180q12 2 20 -8", fur[2], 4),
        neck: "",
        head: antenna(-1) + g("translate(8 0)", antenna(1)) +
          p("M-74 -284C-76 -338 -38 -360 6 -360C54 -360 84 -334 82 -284Q90 -262 72 -252Q70 -230 50 -228Q38 -206 10 -206Q-14 -204 -30 -222Q-54 -224 -56 -246Q-82 -258 -74 -284Z", u("skin")) +
          dim(0.36, p("M-74 -284Q-82 -258 -56 -246Q-54 -224 -30 -222Q-14 -204 10 -206Q32 -206 44 -220Q4 -212 -24 -238C-54 -260 -62 -296 -50 -334Q-74 -314 -74 -284Z", fur[2])) +
          rim("M50 -346C72 -334 84 -314 82 -284Q90 -262 72 -252Q70 -236 58 -230Q82 -288 50 -346Z") + dim(0.7, e(-18, -338, 24, 9, "#ffffff", "", 0, -20)) + l("M-12 -356q6 14 0 22M6 -358q4 12 0 18M22 -356q0 10 -6 16", fur[2], 4),
        // Dark all through, with two lights in them.
        iris: c(6, -8, 6.500, "#ffffff") + c(-4, 8, 3, "#c9a6dc"), white: "#2a1838", rim: "#6d4a82", nose: l("M42 -254q3 3 6 0", "#a8866e", 4),
        brow: function (k) { return l(k === "a" ? "M-15 2Q0 -6 15 1" : "M-11 1Q0 -5 11 2", feeler, 5); },
        teeth: "", mouth: { dark: "#4a2434", line: "#7a4654" }
      };
    }
  };

  // Bub, the boss: a suit, a red tie, horns, and the hair he has left.
  CAST.bub = {
    size: 1.05, off: [26, -22], shF: [62, -186], shB: [-62, -188], arm: [50, 50], w: 30, sw: 46, cut: 0.72, neck: [0, -206], hip: -80,
    eyes: { a: { x: 0, y: -292, rx: 21, ry: 21 }, b: { x: 56, y: -292, rx: 17, ry: 18 } }, mouth: { x: 30, y: -238, w: 36 },
    svg: function (o) {
      const skin = ["#86b85a", "#558a38", "#2f5a1e"];
      const line = "#152410";
      const leg = p("M-24 -86H26L22 -18H-20Z", "#2b3448") + p("M-24 -86H-8L-6 -18H-20Z", "#1d2434") + p("M-22 -24H24Q46 -16 48 0H-24Z", "#17131a") + l("M-6 -14q18 -4 34 6", "#4a4250", 4);
      return {
        defs: K.ball("skin", [skin[0], [skin[1], 0.62], skin[2]]) + K.slant("suit", ["#5a6a8c", "#3b4864", "#232b3e"]) + K.slant("horn", ["#fff6e2", "#e2d2b0", "#a08c68"]) + K.slant("tie", ["#e8453a", "#c0241f", "#7f1414"]),
        skin: skin[1], dark: skin[2], sleeve: "#465474", sleeveFlat: "#465474", sleeveDark: "#28314a", lid: skin[1], line: line, hand: skin[1],
        legF: g("translate(34 0)", leg), legB: g("translate(-36 0)", leg), back: "",
        body: p("M-64 -210Q0 -230 64 -210Q104 -150 100 -70Q50 -48 0 -48Q-50 -48 -100 -70Q-104 -150 -64 -210Z", u("suit")) + dim(0.45, p("M-64 -210Q-104 -150 -100 -70Q-76 -58 -52 -53Q-64 -140 -36 -218Z", "#10141f")) +
          p("M-24 -220H28L12 -104Z", "#fffaf0") + p("M-12 -216H18L10 -200L20 -128L4 -106L-10 -128L-2 -200Z", u("tie")) + p("M-12 -216H18L10 -200H-2Z", "#8f1a16") + p("M-28 -222L10 -100L-22 -112L-54 -186Z", "#5a6a8c") + p("M32 -222L10 -100L40 -112L58 -186Z", "#4c5b7c") + l("M10 -100Q14 -74 12 -50", "#232b3e", 4) + c(2, -84, 5, "#f2c25a") + c(2, -64, 5, "#f2c25a") +
          rim("M64 -210Q104 -150 100 -70L88 -64Q92 -150 50 -214Z") + p("M52 -156l20 -8l4 16l-20 4Z", "#fffaf0"),
        front: "", neck: "",
        head: p("M-62 -330Q-104 -356 -96 -408Q-66 -384 -28 -356ZM38 -356Q72 -374 92 -412Q106 -360 66 -326Z", u("horn")) + e(-82, -284, 15, 20, skin[2]) +
          p("M-86 -286C-88 -342 -44 -364 4 -364C58 -364 92 -336 90 -284C90 -232 54 -200 8 -200C-42 -200 -84 -232 -86 -286Z", u("skin")) + dim(0.42, p("M-86 -286C-84 -232 -42 -200 8 -200Q46 -200 68 -222Q14 -206 -34 -234C-66 -256 -74 -300 -60 -338Q-86 -318 -86 -286Z", skin[2])) +
          rim("M56 -350C80 -336 92 -314 90 -284C90 -252 76 -230 58 -216Q92 -290 56 -350Z") + dim(0.45, e(-24, -340, 24, 9, "#f0ffd8", "", 0, -20)) + l("M-40 -358Q0 -384 44 -352M-34 -350Q2 -372 36 -350M-24 -346Q2 -360 28 -350", "#22180f", 4) + e(28, -218, 34, 10, skin[2]).replace("<ellipse", '<ellipse opacity=".5"'),
        iris: c(2, 1, 9.500, "#d8321f") + c(2, 1, 4.500, "#1a0a08") + c(5, -3, 2.800, "#ffffff"), white: "#fff6e0", rim: "#3a6a24",
        nose: e(30, -266, 13, 9, skin[2]) + e(28, -269, 11, 7, "#649a42") + p("M4 -238l6 -15l8 14ZM46 -239l6 -14l7 15Z", "#fffbe8"),
        brow: function (k) { return l(k === "a" ? "M-22 -3Q0 -5 20 7" : "M-15 6Q0 -4 17 -3", "#140c08", 12); },
        teeth: p("M-46 -30H46V-12L38 0L30 -12L22 0L14 -12L6 0L-2 -12L-10 0L-18 -12L-26 0L-34 -12L-46 -12Z", "#fffbe8"), mouth: { dark: "#2c1010", line: line }
      };
    }
  };
}());
