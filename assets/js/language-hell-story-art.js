/* Language Hell stories, the pictures: large puppets of the hero and the monsters, the places they
   meet in and the things they hold. Drawn by hand as SVG, nothing taken from anywhere.
   Used by language-hell-story.js; nothing here runs by itself.

     const A = window.LANGUAGE_HELL_STORY_ART;
     const bob = A.actor("zombie", {});   // { el, set(p), hold(hand, thing), sheathe(on) }
     bob.set(Object.assign({}, A.REST, { open: 0.6 }));
     A.face("zombie", "happy")            // a head alone, as an <svg> string
     A.place("gate")                      // a backdrop: 1200 x 900, the ground line at y 640
     A.thing("bread"), A.pic("student")   // a prop (origin: bottom centre), a small picture (0 0 100 100)

   A puppet stands at 0,0 with its feet, y up is negative, about 370 high, and looks to the right
   (the stage flips the one on the right side). It is moved by numbers only (REST names them all):
   where the hands are, how far the mouth is open, how the brows stand. The stage blends the numbers,
   so every look grows out of the one before. */
(function () {
  "use strict";

  const INK = "#1d1626";
  let uids = 0;
  // "@" in an id becomes the copy's own number: many copies can share a page.
  function own(s) { uids += 1; return s.split("@").join("lhs" + uids + "-"); }

  // --- small SVG helpers ---------------------------------------------------------------------
  function at(f, s, w) {
    return ' fill="' + (f || "none") + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' : "");
  }
  function c(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + at(f, s, w) + "/>"; }
  function e(x, y, rx, ry, f, s, w, rot) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + at(f, s, w) + (rot ? ' transform="rotate(' + rot + " " + x + " " + y + ')"' : "") + "/>";
  }
  function p(d, f, s, w) { return '<path d="' + d + '"' + at(f, s, w) + "/>"; }
  function l(d, s, w) { return p(d, "", s || INK, w || 3); }
  function r(x, y, w, h, f, rx, s, sw) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : "") + at(f, s, sw) + "/>";
  }
  function g(tf, s, more) { return "<g" + (tf ? ' transform="' + tf + '"' : "") + (more || "") + ">" + s + "</g>"; }
  function part(name, s, tf) { return '<g data-p="' + name + '"' + (tf ? ' transform="' + tf + '"' : "") + ">" + s + "</g>"; }
  function fade(o, s) { return '<g opacity="' + o + '">' + s + "</g>"; }
  function stops(list) {
    return list.map(function (x, i) {
      const a = Array.isArray(x) ? x : [x, i / (list.length - 1)];
      return '<stop offset="' + a[1] + '" stop-color="' + a[0] + '"' + (a[2] != null ? ' stop-opacity="' + a[2] + '"' : "") + "/>";
    }).join("");
  }
  function down(id, list) { return '<linearGradient id="@' + id + '" x1="0" y1="0" x2="0" y2="1">' + stops(list) + "</linearGradient>"; }
  function slant(id, list) { return '<linearGradient id="@' + id + '" x1="0" y1="0" x2="1" y2=".6">' + stops(list) + "</linearGradient>"; }
  function ball(id, list, cx, cy, rad) { return '<radialGradient id="@' + id + '" cx="' + (cx || 0.4) + '" cy="' + (cy || 0.32) + '" r="' + (rad || 0.8) + '">' + stops(list) + "</radialGradient>"; }
  function u(id) { return "url(#@" + id + ")"; }
  // The scene's own light along the side that faces the middle of the stage (--rim, set per place).
  function rim(d) { return '<path d="' + d + '" style="fill:var(--rim,transparent)"/>'; }
  function n1(x) { return Math.round(x * 10) / 10; }
  // The same dice every time: a meadow looks the same on every visit.
  function dice(seed) {
    let s = seed;
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }

  // --- the puppets ----------------------------------------------------------------------------
  // Every number a puppet has, at rest.
  const REST = {
    x: 0, y: 0, rot: 0, sx: 1, sy: 1, // the whole figure, about its feet
    lean: 0, bodyY: 0, legF: 0, legB: 0,
    headX: 0, headY: 0, headRot: 0, headK: 1, turn: 0, // turn: -1 looks back over the shoulder, 1 further on
    fx: 62, fy: -112, fr: 0, bx: -62, by: -114, br: 0, // hands: front, back
    lookX: 0, lookY: 0, lid: 0.12, lidRot: 0, wide: 1, pupil: 1,
    browY: 0, browRot: 0,
    open: 0, smile: 0.45, mw: 1, // mouth: how open, up or down at the corners, how wide
    blush: 0, sweat: 0, tears: 0, curl: 0
  };
  const NEAR = 0.5; // on/off looks (closed happy eyes, crosses) switch in the middle of a blend

  function handSvg(col, dark) {
    const finger = function (a, len) {
      const q = a * Math.PI / 180;
      return l("M" + n1(Math.sin(q) * 8) + " " + n1(-Math.cos(q) * 8) + "L" + n1(Math.sin(q) * len) + " " + n1(-Math.cos(q) * len), col, 11);
    };
    return part("fist", c(0, 0, 17, col) + e(9, -9, 8, 6, col, "", 0, -30) + l("M4 4q6 2 11 -2", dark, 2.6)) +
      part("palm", finger(-26, 26) + finger(0, 30) + finger(26, 26) + l("M8 4L21 -6", col, 10) + c(0, 0, 15, col) + l("M-6 5q6 5 12 0", dark, 2.4)) +
      part("point", c(0, 0, 16, col) + l("M8 -5H32", col, 11) + l("M-3 5q6 4 12 0", dark, 2.4));
  }
  // An eye: the white with a pupil that looks about, a lid in the skin's colour, the closed happy
  // arc and the knocked-out cross.
  function eyeSvg(k, o) {
    return part("eye" + k,
      part("live" + k,
        '<clipPath id="@ec' + k + '"><ellipse rx="' + o.rx + '" ry="' + o.ry + '"/></clipPath>' +
        (o.rim ? e(0, 0, o.rx + 4, o.ry + 4, o.rim) : "") + e(0, 0, o.rx, o.ry, o.white || "#fffdf6") +
        '<g clip-path="url(#@ec' + k + ')">' + part("pup" + k, o.iris) + part("lid" + k, r(-60, -80, 120, 80, o.lid) + l("M-60 0H60", o.line, 5)) + "</g>") +
      part("joy" + k, l("M" + -o.rx + " " + n1(o.ry * 0.3) + "Q0 " + n1(-o.ry * 1.1) + " " + o.rx + " " + n1(o.ry * 0.3), o.line, 7)) +
      part("out" + k, l("M-13 -13L13 13M13 -13L-13 13", o.line, 7)),
      "translate(" + o.x + " " + o.y + ")");
  }
  function mouthSvg(o) {
    return '<clipPath id="@mc"><path data-p="mclip"/></clipPath>' +
      '<path data-p="mouth" fill="' + (o.dark || "#4a1620") + '" stroke="' + (o.line || INK) + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g clip-path="url(#@mc)">' + part("tongue", e(0, 0, 20, 13, "#e0697a")) + part("teeth", o.teeth || "") + "</g>";
  }

  const CAST = {
    // The hero as in the dungeon: a bald round head, a green tunic, a gold belt, the round shield.
    // Large, one small lock of hair stands on it and says how it feels.
    hero: {
      shF: [38, -186], shB: [-40, -188], arm: [50, 50], w: 24, sw: 35, cut: 0.62, neck: [2, -208], hip: -84,
      eyes: { a: { x: 6, y: -292, rx: 17, ry: 23 }, b: { x: 56, y: -292, rx: 14, ry: 22 } }, mouth: { x: 34, y: -246, w: 20 },
      svg: function (o) {
        const skin = o.skin || ["#fbdcc0", "#f2c9a6", "#d99f7c"];
        const tunic = o.armor ? ["#7d8c66", "#5c6a48", "#3d4830"] : ["#8fb865", "#6a9a4a", "#44702f"];
        const line = "#4a2c24";
        const iris = c(3, 2, 12.500, "#5a3420") + c(3, 2, 7.500, "#1d1210") + c(7, -5, 4.600, "#ffffff") + c(-1, 7, 2.200, "#ffffff");
        const defs = ball("skin", [skin[0], [skin[1], 0.6], skin[2]]) + slant("tunic", tunic) + slant("gold", ["#f6d878", "#d9a531", "#a06d1c"]) +
          slant("steel", ["#f4f6f8", "#aeb8c4", "#77828f"]) + ball("wood", ["#dcb777", "#b98a49", "#7e5628"], 0.35, 0.3, 0.9);
        const leg = p("M-17 -86H19L15 -24H-13Z", "#3f5236") + p("M-17 -86H-4L-3 -24H-13Z", "#2f3f2a") +
          p("M-17 -32H17Q18 -14 34 -11Q43 -8 42 0H-18Z", "#6b4528") + p("M-17 -32H17V-22H-17Z", "#8a5c36") + l("M-16 -2H40", "#3e2614", 5);
        return {
          defs: defs, skin: skin[1], dark: skin[2], sleeve: u("tunic"), sleeveDark: tunic[2], lid: skin[1], line: line, hand: skin[1],
          legF: g("translate(24 0)", leg), legB: g("translate(-26 0)", leg),
          back: part("shield", g("rotate(-14 -62 -150)", e(-62, -150, 51, 58, "#6a4a24") + e(-64, -152, 45, 52, u("wood")) + e(-64, -152, 45, 52, "", "#f0d59a", 3) + l("M-64 -203V-101M-108 -152H-20", "#8a6230", 4) + c(-64, -152, 14, u("steel")))) +
            part("scabbard", g("rotate(24 20 -120)", r(-74, -128, 92, 15, "#5a3a22", 6) + r(-76, -129, 14, 17, u("gold"), 4))),
          body: p("M-38 -212Q0 -226 38 -212Q62 -140 92 -62Q46 -44 0 -44Q-46 -44 -92 -62Q-62 -140 -38 -212Z", u("tunic")) +
            p("M-38 -212Q-26 -218 -16 -219Q-36 -140 -44 -49Q-72 -53 -92 -62Q-62 -140 -38 -212Z", tunic[2], "", 0).replace("<path", '<path opacity=".45"') +
            p("M-92 -62Q-46 -44 0 -44Q46 -44 92 -62L88 -73Q44 -56 0 -56Q-44 -56 -88 -73Z", "#e7cf86") +
            l("M26 -88Q30 -72 32 -58M-22 -86Q-26 -70 -27 -56", tunic[2], 4) +
            p("M-67 -132Q0 -112 67 -132L74 -110Q0 -90 -74 -110Z", u("gold")) + p("M-67 -132Q-52 -127 -40 -125L-44 -100Q-60 -104 -74 -110Z", "#8f5f17").replace("<path", '<path opacity=".5"') +
            rim("M38 -212Q62 -140 92 -62L80 -58Q56 -140 27 -215Z") + r(2, -130, 34, 31, "#f8e3a0", 6, "#8f5f17", 4) + r(12, -121, 14, 13, "#8f5f17", 2) +
            p("M-22 -218L6 -184L32 -218Q4 -226 -22 -218Z", skin[2]) + l("M-24 -217L6 -182L34 -216", tunic[2], 6),
          front: part("hilt", g("rotate(24 20 -120)", l("M22 -132V-108", "#d9a531", 8) + l("M26 -120H46", "#5a3422", 10) + c(50, -120, 7, "#d9a531"))),
          neck: "",
          head: e(-70, -280, 15, 20, skin[2]) + e(-68, -280, 9, 13, skin[1]) +
            e(0, -288, 81, 78, u("skin")) + p("M-81 -288A81 78 0 0 0 0 -210Q40 -210 62 -238Q20 -222 -20 -234Q-66 -250 -72 -322Q-81 -306 -81 -288Z", skin[2]).replace("<path", '<path opacity=".35"') +
            rim("M50 -349A81 78 0 0 1 62 -238Q82 -294 50 -349Z") + e(-20, -338, 26, 11, "#ffffff", "", 0, -24).replace("<ellipse", '<ellipse opacity=".4"') +
            (o.helm ? p("M-85 -300A85 84 0 0 1 85 -300Q0 -326 -85 -300Z", u("steel")) + p("M-88 -302Q0 -330 88 -302L88 -288Q0 -316 -88 -288Z", "#8b96a3") + c(-70, -298, 4, "#e9edf1") + c(70, -298, 4, "#e9edf1") + c(0, -310, 4, "#e9edf1")
              : part("lock", l("M0 -362Q-14 -392 8 -398Q30 -400 24 -384Q18 -374 8 -382", "#7a4a26", 8), "")),
          iris: iris, white: "#fffdf6",
          nose: l("M36 -272q8 5 0 9", skin[2], 5),
          brow: function () { return l("M-15 3Q0 -7 15 2", "#7a4a26", 7); },
          teeth: p("M-30 -30H30V-4Q0 2 -30 -4Z", "#ffffff"), mouth: {}
        };
      }
    },

    // Bob: a green round head, a torn grey shirt, arms that like to go forward. Large, he has
    // stitches, one eye bigger than the other, two teeth, a sock with a hole and a name tag.
    zombie: {
      marks: ["leak", "stain"],
      shF: [36, -184], shB: [-40, -186], arm: [54, 54], w: 25, sw: 33, cut: 0.5, neck: [2, -206], hip: -84,
      eyes: { a: { x: 2, y: -290, rx: 24, ry: 25 }, b: { x: 55, y: -294, rx: 17, ry: 18 } }, mouth: { x: 36, y: -240, w: 22 },
      svg: function (o) {
        const skin = ["#a3c47c", "#7da35c", "#4e6e3a"];
        const line = "#26331e";
        const defs = ball("skin", [skin[0], [skin[1], 0.62], skin[2]]) + slant("shirt", ["#aca291", "#857b6c", "#574f45"]);
        const trouser = function (hem) { return p("M-18 -86H20L17 -30" + hem + "L-14 -30Z", "#4a463d") + p("M-18 -86H-5L-4 -32L-14 -30Z", "#35322b"); };
        const toes = c(38, -7, 7.500, skin[1]) + c(27, -5, 6.500, skin[1]) + c(17, -4, 6, skin[1]) + l("M39 -10q4 0 4 3", skin[2], 2.400);
        const stitch = function (x, y, rot, n) {
          let s = "";
          for (let i = 0; i < n; i += 1) s += "M" + (x + i * 11 - n * 5) + " " + (y - 6) + "l1 12";
          return g("rotate(" + rot + " " + x + " " + y + ")", l("M" + (x - n * 5 - 5) + " " + y + "h" + (n * 11), line, 3) + l(s, line, 3));
        };
        return {
          defs: defs, skin: skin[1], dark: skin[2], sleeve: u("shirt"), sleeveDark: "#574f45", ragged: true, lid: "#6a8f4c", line: line, hand: skin[1],
          legF: g("translate(24 0)", p("M-10 -38H12V-12Q30 -14 36 -4V0H-12Z", skin[1]) + p("M-10 -38H-2V0H-12Z", skin[2]) + toes + trouser("L9 -22L4 -31L-4 -20L-9 -30")),
          legB: g("translate(-26 0)", p("M-12 -42H12V-14Q34 -13 37 0H-14Z", "#d6d0c2") + l("M-11 -34H11M-11 -22H11", "#b4473e", 7) + c(31, -5, 6, skin[1]) + trouser("L8 -24L2 -33L-5 -22L-10 -31")),
          back: "",
          body: p("M-42 -210Q0 -224 42 -210Q56 -150 66 -86L58 -62L46 -78L33 -54L18 -76L4 -52L-12 -74L-26 -54L-40 -76L-54 -58L-66 -84Q-58 -150 -42 -210Z", u("shirt")) +
            p("M-42 -210Q-30 -216 -18 -217Q-36 -150 -34 -66L-40 -76L-54 -58L-66 -84Q-58 -150 -42 -210Z", "#3f3931").replace("<path", '<path opacity=".4"') +
            rim("M42 -210Q56 -150 66 -86L58 -62Q52 -150 31 -213Z") +
            // The tear, with a rib or two.
            p("M-34 -164L-10 -172L-14 -154L2 -148L-14 -134L-8 -118L-30 -128L-40 -118L-40 -142L-50 -152Z", skin[2]) + l("M-36 -150Q-24 -156 -14 -150M-34 -138Q-26 -143 -18 -139", "#efe6d0", 5) +
            p("M-24 -217L4 -196L30 -217L38 -206L12 -186L4 -190L-6 -184L-32 -206Z", "#c2b8a6") + l("M4 -186V-160M30 -98l12 10M42 -98l-12 10", "#4c453c", 3.500) +
            part("leak", l("M-22 -140q-34 6 -44 76", "#d23a30", 9) + l("M-28 -148q-50 -2 -66 88", "#d23a30", 7) + c(-68, -44, 6, "#d23a30") + c(-96, -46, 5, "#d23a30")),
          front: part("tag", g("rotate(5 32 -150)", r(8, -168, 54, 38, "#fffaf0", 5, "#3a332c", 3) + p("M8 -163q0 -5 5 -5h44q5 0 5 5v7H8Z", "#c8412f") + part("name", '<text x="35" y="-138" text-anchor="middle" font-size="16" font-weight="700" font-family="\'Noto Sans JP\', sans-serif" fill="#2a2030">ボブ</text>'))) +
            (o.bib ? p("M-34 -212Q2 -190 40 -212L50 -140Q4 -112 -42 -140Z", "#fffdf6", "#d9d2c2", 3) + l("M-30 -196L-34 -146M-8 -192V-130M16 -192L18 -130M36 -196L42 -146", "#e58a80", 4) + l("M-38 -170Q4 -146 46 -170", "#e58a80", 4) : ""),
          neck: p("M-17 -222H19L15 -200H-13Z", skin[2]) + e(1, -222, 18, 6, "#efe6d0") + e(1, -222, 8, 3, "#b4473e"),
          head: p("M-76 -296q-22 -8 -20 14l8 -2l-3 10q8 12 20 2Z", skin[2]) +
            p("M-78 -292C-80 -350 -40 -370 2 -368C52 -366 84 -336 82 -288C81 -262 70 -246 60 -236Q50 -212 14 -211C-34 -210 -76 -240 -78 -292Z", u("skin")) +
            p("M-78 -292C-76 -240 -34 -210 14 -211Q44 -212 56 -230Q20 -220 -18 -236C-56 -252 -66 -290 -60 -340Q-78 -322 -78 -292Z", skin[2]).replace("<path", '<path opacity=".45"') +
            rim("M48 -352C70 -340 84 -314 82 -288C81 -262 70 -246 60 -236Q80 -292 48 -352Z") + e(-16, -346, 24, 9, "#e4f3c8", "", 0, -20).replace("<ellipse", '<ellipse opacity=".45"') +
            l("M-8 -366q-8 -16 -20 -18M4 -368q-1 -18 6 -26M14 -367q8 -10 20 -10", "#3a3428", 5) +
            stitch(-36, -326, -34, 4) + p("M52 -340q12 -4 16 8q-10 6 -16 -8Z", skin[2]) + e(-30, -256, 11, 7, skin[2]).replace("<ellipse", '<ellipse opacity=".6"') +
            e(2, -268, 25, 11, "#55733f").replace("<ellipse", '<ellipse opacity=".75"') + e(56, -276, 17, 8, "#55733f").replace("<ellipse", '<ellipse opacity=".75"'),
          iris: c(2, 1, 8.500, "#2a2418") + c(5, -3, 2.800, "#ffffff"), white: "#f6f2d4", rim: "#5d7f45",
          nose: p("M34 -272q9 -2 9 8q-5 3 -10 1Z", skin[2]) + l("M36 -264h1", line, 4) +
            part("stain", p("M6 -250Q34 -262 64 -250Q72 -236 62 -222Q56 -214 52 -224Q46 -206 40 -222Q30 -210 24 -222Q14 -220 8 -230Q2 -240 6 -250Z", "#d23a30")),
          brow: function (k) { return l(k === "a" ? "M-19 3Q0 -5 18 1" : "M-13 1Q0 -5 13 3", "#3a3428", 8); },
          teeth: r(-13, -20, 11, 17, "#f3ecd2", 2) + r(4, -20, 10, 14, "#f3ecd2", 2), mouth: { dark: "#3a1a1c", line: line }
        };
      }
    }
  };

  function cross(d, x1, y1, L1, L2, side) {
    // Two bones from the shoulder to the hand: where the elbow is, and the hand if it cannot reach.
    let dx = d[0] - x1;
    let dy = d[1] - y1;
    let len = Math.hypot(dx, dy) || 1;
    const max = L1 + L2 - 0.5;
    if (len > max) { dx *= max / len; dy *= max / len; len = max; }
    const a = (L1 * L1 - L2 * L2 + len * len) / (2 * len);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a)) * side;
    return { ex: x1 + dx * a / len - dy * h / len, ey: y1 + dy * a / len + dx * h / len, hx: x1 + dx, hy: y1 + dy };
  }

  function faceSvg(spec, s) {
    return s.head + part("face", s.nose +
      eyeSvg("a", Object.assign({ iris: s.iris, white: s.white, rim: s.rim, lid: s.lid, line: s.line }, spec.eyes.a)) +
      eyeSvg("b", Object.assign({ iris: g("scale(.86)", s.iris), white: s.white, rim: s.rim, lid: s.lid, line: s.line }, spec.eyes.b)) +
      part("browa", s.brow("a")) + part("browb", s.brow("b")) +
      part("blush", e(spec.eyes.a.x - 18, spec.eyes.a.y + 34, 15, 9, "#ef6f6c") + e(spec.eyes.b.x + 11, spec.eyes.b.y + 34, 12, 9, "#ef6f6c")) +
      part("mouthg", mouthSvg(Object.assign({ teeth: s.teeth }, s.mouth)), "translate(" + spec.mouth.x + " " + spec.mouth.y + ")") +
      part("tears", p("M" + (spec.eyes.a.x - 14) + " " + (spec.eyes.a.y + 14) + "q-14 26 -10 46q10 8 16 -2q-4 -22 4 -42Z", "#8fd3f4") + p("M" + (spec.eyes.b.x + 10) + " " + (spec.eyes.b.y + 14) + "q14 24 10 42q-9 8 -14 -2q4 -20 -3 -38Z", "#8fd3f4")) +
      part("sweat", p("M-52 -344q-16 24 -4 32q14 4 14 -10q0 -10 -10 -22Z", "#8fd3f4", "#d9f2ff", 2.500)));
  }

  const XMLNS = "http://www.w3.org/2000/svg";
  function dom(html) {
    const box = document.createElement("div");
    box.innerHTML = html;
    return box.firstElementChild;
  }

  function actor(kind, look, flipped) {
    const spec = CAST[kind];
    const s = spec.svg(look || {});
    const big = spec.size || 1;
    const lift = spec.brows || [13, 11]; // under a cap the brows stay low
    const off = spec.off || [0, 0]; // broad shoulders: the hands are that much further out
    const arm = function (k) {
      return part("arm" + k,
        '<path data-p="limb' + k + '" fill="none" stroke="' + s.skin + '" stroke-width="' + spec.w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path data-p="sleeve' + k + '" fill="none" stroke="' + (k === "B" ? s.sleeveDark : s.sleeveFlat || s.sleeveMid || "") + '" stroke-width="' + spec.sw + '" stroke-linecap="' + (s.ragged ? "butt" : "round") + '" stroke-linejoin="round"/>' +
        part("hand" + k, part("under" + k, "") + handSvg(s.hand, s.dark) + part("held" + k, "")));
    };
    // A gradient on a stroke follows the path's own box, which jumps as the arm bends: a flat colour.
    s.sleeveFlat = s.sleeveFlat || { hero: look && look.armor ? "#66754f" : "#79a856", zombie: "#978d7d" }[kind];
    const el = dom(own('<svg class="lhs-actor" xmlns="' + XMLNS + '" viewBox="-240 -440 480 460" aria-hidden="true"><defs>' + s.defs + "</defs>" +
      part("shade", fade(0.3, e(0, 0, 86, 12, "#0a0814"))) + part("all",
        part("legB", s.legB) + part("legF", s.legF) +
        part("torso", s.back + arm("B") + s.neck + part("bodyg", s.body + s.front) + part("head", faceSvg(spec, s)) + arm("F"))) + "</svg>"));
    const at1 = {};
    el.querySelectorAll("[data-p]").forEach(function (n) { at1[n.getAttribute("data-p")] = n; });
    if (flipped && at1.name) at1.name.setAttribute("transform", "translate(70 0) scale(-1 1)");
    const was = {};
    function tf(name, v) {
      if (!at1[name] || was[name] === v) return;
      was[name] = v;
      at1[name].setAttribute("transform", v);
    }
    function show(name, on) {
      const key = name + "?";
      if (!at1[name] || was[key] === on) return;
      was[key] = on;
      at1[name].style.display = on ? "" : "none";
    }
    function faint(name, o) {
      const v = o < 0.03 ? 0 : Math.round(o * 20) / 20;
      const key = name + "~";
      if (!at1[name] || was[key] === v) return;
      was[key] = v;
      at1[name].style.display = v ? "" : "none";
      at1[name].style.opacity = v;
    }
    function draw(name, d) {
      if (was[name] === d) return;
      was[name] = d;
      at1[name].setAttribute("d", d);
    }
    let hands = { F: "", B: "" };
    function setHand(k, shape) {
      if (hands[k] === shape) return;
      hands[k] = shape;
      ["fist", "palm", "point"].forEach(function (n) { at1["hand" + k].querySelector('[data-p="' + n + '"]').style.display = n === shape ? "" : "none"; });
    }
    let front = false;
    function set(q) {
      tf("all", "translate(" + n1(q.x) + " " + n1(q.y) + ") rotate(" + n1(q.rot) + ") scale(" + (q.sx * big).toFixed(3) + " " + (q.sy * big).toFixed(3) + ")");
      tf("shade", "translate(" + n1(q.x) + " 0) scale(" + Math.max(0.3, 1 + Math.min(0, q.y) / 200).toFixed(2) + " 1)");
      tf("torso", "translate(0 " + n1(q.bodyY) + ") rotate(" + n1(q.lean) + " 0 " + spec.hip + ")");
      tf("legF", "rotate(" + n1(q.legF) + " 24 " + spec.hip + ")");
      tf("legB", "rotate(" + n1(q.legB) + " -26 " + spec.hip + ")");
      tf("head", "translate(" + n1(q.headX) + " " + n1(q.headY) + ") rotate(" + n1(q.headRot) + " " + (q.headK < 0.999 ? "0 -290) translate(0 " + n1(-290 * (1 - q.headK)) + ") scale(" + q.headK.toFixed(3) + ")" : spec.neck[0] + " " + spec.neck[1] + ")"));
      tf("face", "translate(" + n1(q.turn * 16 + q.lookX * 4) + " " + n1(q.lookY * 4) + ")");
      tf("lock", "translate(0 -362) rotate(" + n1(q.curl * 22) + ") scale(1 " + (1 + q.curl * 0.3).toFixed(2) + ") translate(0 362)");
      [["a", 1], ["b", -1]].forEach(function (x) {
        const k = x[0];
        const o = spec.eyes[k];
        const joy = (q.joy || 0) > NEAR;
        const out = (q.out || 0) > NEAR;
        show("live" + k, !joy && !out);
        show("joy" + k, joy && !out);
        show("out" + k, out);
        tf("eye" + k, "translate(" + o.x + " " + o.y + ") scale(" + q.wide.toFixed(3) + ")");
        tf("pup" + k, "translate(" + n1(q.lookX * o.rx * 0.42) + " " + n1(q.lookY * o.ry * 0.4) + ") scale(" + q.pupil.toFixed(2) + ")");
        tf("lid" + k, "translate(0 " + n1(-o.ry + q.lid * o.ry * 2.05) + ") rotate(" + n1(q.lidRot * 16 * x[1]) + ")");
        tf("brow" + k, "translate(" + (o.x + 1) + " " + n1(o.y - o.ry * q.wide - lift[0] - q.browY * lift[1]) + ") rotate(" + n1(q.browRot * 20 * x[1]) + ")");
      });
      // The mouth: one shape between a line and a hole.
      const w = spec.mouth.w * q.mw * (1 + q.open * 0.12);
      const cy = -q.smile * 6;
      const top = q.smile * 7 - q.open * 5;
      const bot = top + Math.max(0, q.open) * 46;
      const m = "M" + n1(-w) + " " + n1(cy) + "Q0 " + n1(top) + " " + n1(w) + " " + n1(cy) + "Q" + n1(w * 0.7) + " " + n1(bot) + " 0 " + n1(bot * 0.98 + (q.open > 0.05 ? 0 : 0)) + "Q" + n1(-w * 0.7) + " " + n1(bot) + " " + n1(-w) + " " + n1(cy) + "Z";
      const line = "M" + n1(-w) + " " + n1(cy) + "Q0 " + n1(top + 3) + " " + n1(w) + " " + n1(cy);
      const shut = q.open < 0.06;
      draw("mouth", shut ? line : m);
      if (at1.mouth.style.fillOpacity !== (shut ? "0" : "1")) at1.mouth.style.fillOpacity = shut ? "0" : "1";
      draw("mclip", shut ? "M0 0" : m);
      tf("tongue", "translate(0 " + n1(bot + 2) + ")");
      tf("teeth", "translate(0 " + n1(Math.min(top, cy) + 5) + ")");
      faint("blush", q.blush * 0.55);
      faint("sweat", q.sweat);
      faint("tears", q.tears);
      if (front !== !!q.over) { // the back arm in front of the body (both hands on one thing)
        front = !!q.over;
        at1.torso.insertBefore(at1.armB, front ? at1.head.nextSibling : at1.torso.querySelector('[data-p="bodyg"]').previousSibling);
      }
      [["F", q.fx + off[0], q.fy, q.fr, spec.shF, 1], ["B", q.bx + off[1], q.by, q.br, spec.shB, -1]].forEach(function (x) {
        const sh = x[4];
        // Elbows hang: the bend that puts the elbow lower or further out.
        let bend = x[5];
        const hi = x[2] < sh[1] - 20;
        if (x[0] === "F" && hi) bend = x[1] > sh[0] ? 1 : -1;
        if (x[0] === "B" && hi) bend = x[1] < sh[0] ? -1 : 1;
        if (x[0] === "B" && x[1] > sh[0] + 30) bend = 1;
        const j = cross([x[1], x[2]], sh[0], sh[1], spec.arm[0], spec.arm[1], bend);
        draw("limb" + x[0], "M" + sh[0] + " " + sh[1] + "L" + n1(j.ex) + " " + n1(j.ey) + "L" + n1(j.hx) + " " + n1(j.hy));
        const cut = spec.cut * 2;
        const d = cut <= 1 ? [sh[0] + (j.ex - sh[0]) * cut, sh[1] + (j.ey - sh[1]) * cut] : [j.ex + (j.hx - j.ex) * (cut - 1), j.ey + (j.hy - j.ey) * (cut - 1)];
        draw("sleeve" + x[0], "M" + sh[0] + " " + sh[1] + (cut > 1 ? "L" + n1(j.ex) + " " + n1(j.ey) : "") + "L" + n1(d[0]) + " " + n1(d[1]));
        tf("hand" + x[0], "translate(" + n1(j.hx) + " " + n1(j.hy) + ") rotate(" + n1(x[3]) + ")");
      });
      setHand("F", q.handF || "fist");
      setHand("B", q.handB || "fist");
    }
    (spec.marks || []).forEach(function (m) { show(m, false); });
    return {
      el: el, kind: kind, set: set,
      // Put a thing in a hand ("" empties it). under: the fingers close over it.
      hold: function (k, name) {
        const t = name ? THINGS[name] : null;
        const s1 = t ? own(typeof t.svg === "function" ? t.svg() : t.held || t.svg) : "";
        at1["held" + k].innerHTML = t && !t.under ? s1 : "";
        at1["under" + k].innerHTML = t && t.under ? s1 : "";
      },
      show: show,
      mark: function (list) { (spec.marks || []).forEach(function (m) { show(m, (list || []).indexOf(m) >= 0); }); }
    };
  }

  // A head alone, for the small pictures.
  const LOOKS = {
    calm: {}, bite: { open: 1.05, smile: 0.2, mw: 1.1, lookX: 0.6 }, happy: { joy: 1, open: 0.5, smile: 1, blush: 1 }, shock: { wide: 1.2, pupil: 0.6, open: 0.8, smile: -0.3, mw: 0.7, browY: 1 }, sad: { smile: -1, browRot: -1, lid: 0.3 }
  };
  function face(kind, look, turn) {
    const a = actor(kind, {});
    a.set(Object.assign({}, REST, LOOKS[look || "calm"]));
    const h = a.el.querySelector('[data-p="head"]');
    const box = '<svg class="lhs-pic" xmlns="' + XMLNS + '" viewBox="' + (turn ? "-104" : "-104") + ' -408 208 208" aria-hidden="true">' + a.el.querySelector("defs").outerHTML + (turn ? '<g transform="scale(-1 1)">' + h.outerHTML + "</g>" : h.outerHTML) + "</svg>";
    return box;
  }

  // --- things: props on the stage and in hands (origin: bottom centre; about 100 wide) --------
  const WOOD = "#b07a45";
  function tomato(x, y, s) {
    return g("translate(" + x + " " + y + ") scale(" + s + ")", p("M0 -2C-34 -2 -42 -22 -38 -40C-34 -60 -12 -62 0 -58C12 -62 34 -60 38 -40C42 -22 34 -2 0 -2Z", "#d8402f") + p("M-38 -40C-42 -22 -34 -2 0 -2Q-26 -14 -28 -52Q-36 -48 -38 -40Z", "#a82a22") +
      e(14, -44, 11, 6, "#ff9a80", "", 0, 24) + p("M0 -56L-20 -62L-9 -52L-16 -42L0 -50L16 -42L9 -52L20 -62Z", "#4f8f3c") + l("M0 -56q2 -8 8 -11", "#3c6f2e", 5));
  }
  function carrot(rot) {
    return g("rotate(" + rot + ")", p("M-10 -22q-14 -22 -26 -22q8 10 8 20q-14 -4 -20 4q12 0 24 10Z", "#57a045") + p("M-14 -14Q-4 -26 8 -18Q44 -4 74 8Q44 14 4 6Q-16 0 -14 -14Z", "#ea7f2b") + l("M10 -14l5 9M26 -8l3 8M42 -1l2 6", "#b9571a", 3));
  }
  const JUICE = p("M-24 -84H24L18 -4Q0 2 -18 -4Z", "#dff0f4").replace("<path", '<path opacity=".55"') + p("M-22 -64H22L17 -6Q0 0 -17 -6Z", "#c9302a") + e(0, -64, 22, 5, "#e8564a") + l("M-24 -84H24L18 -4Q0 2 -18 -4Z", "#f2fbff", 3.500) + l("M-14 -72L-10 -20", "#ffffff", 4) + l("M8 -62L22 -108L36 -112", "#f2f2f2", 6) + l("M10 -70L20 -102", "#e25b50", 2.500);
  const SWORD = l("M0 26V8", "#5a3422", 11) + c(0, 30, 7, "#d9a531") + p("M-9 2L-9 -118L0 -138L9 -118L9 2Z", "#e6ebf0") + p("M0 2V-138L9 -118L9 2Z", "#a9b4c0") + l("M-24 4H24", "#d9a531", 10);
  const STEAK = p("M-52 -34C-56 -62 -20 -66 6 -60C40 -58 62 -46 54 -22C46 -2 18 -8 -6 -4C-34 0 -50 -12 -52 -34Z", "#8e3a2a") + p("M-52 -38C-56 -66 -20 -70 6 -64C40 -62 62 -50 54 -26C46 -6 18 -12 -6 -8C-34 -4 -50 -16 -52 -38Z", "#c4573f") + p("M-44 -38C-46 -58 -16 -60 6 -56C34 -54 52 -46 46 -28C38 -14 16 -18 -6 -15C-30 -12 -42 -20 -44 -38Z", "#d9745a") + l("M-26 -48L-14 -22M-4 -50L8 -24M20 -48L30 -28", "#8e3a2a", 5) + c(-30, -34, 9, "#fff3dc", "#e2c79c", 4);
  const THINGS = {
    sword: { svg: SWORD, under: true },
    carrot: { svg: carrot(-30), under: true },
    carrotbit: { svg: g("rotate(-30)", p("M-10 -22q-14 -22 -26 -22q8 10 8 20q-14 -4 -20 4q12 0 24 10Z", "#57a045") + p("M-14 -14Q-4 -26 8 -18L26 -11q-3 6 1 9q-5 2 -2 9L4 6Q-16 0 -14 -14Z", "#ea7f2b")), under: true },
    juice: { svg: JUICE, held: g("translate(0 40)", JUICE), under: true },
    tomato: { svg: tomato(0, 0, 1), held: tomato(4, 0, 0.9) },
    bread: { svg: p("M-58 -6C-70 -34 -48 -58 0 -58C48 -58 70 -34 58 -6Q0 4 -58 -6Z", "#c47a35") + p("M-58 -14C-64 -40 -44 -60 0 -60C44 -60 64 -40 58 -14Q0 -4 -58 -14Z", "#e7a552") + p("M-46 -34Q-38 -54 0 -55Q20 -55 34 -48Q0 -50 -20 -44Q-38 -40 -46 -34Z", "#f7cd8b") + l("M-28 -50l10 20M-4 -54l10 22M20 -52l10 20", "#c47a35", 5) },
    steak: { svg: STEAK + e(0, -2, 74, 8, "#ffffff").replace("<ellipse", '<ellipse opacity="0"') },
    plate: { svg: e(0, -8, 66, 11, "#c9c2b6") + e(0, -12, 66, 11, "#fffdf6") + e(0, -12, 46, 6.500, "#e7e0d2") },
    cloche: { svg: e(0, -7, 72, 10, "#8d97a3") + p("M-62 -12A62 60 0 0 1 62 -12Q0 -2 -62 -12Z", "#c5ced8") + p("M-62 -12A62 60 0 0 1 -20 -68Q-44 -40 -38 -8Q-52 -9 -62 -12Z", "#8d97a3") + l("M14 -62Q38 -52 44 -28", "#ffffff", 6) + c(0, -76, 8, "#d9a531") },
    // Bob on a plate, served with parsley: what "ボブです" gets you at lunch.
    bell: { svg: g("rotate(14)", p("M-30 14Q-24 6 -22 -14Q-20 -42 0 -42Q20 -42 22 -14Q24 6 30 14Z", "#e0ab35") + p("M-30 14Q-24 6 -22 -14Q-20 -36 -8 -41Q-14 -10 -14 14Z", "#a5751c") + l("M-30 14H30", "#f6d878", 6) + c(4, 22, 7, "#8f5f17") + l("M0 -42V-62", "#6b4528", 11)), under: true },
    bobarm: { svg: g("rotate(66)", l("M0 -6V-70", "#7da35c", 25) + l("M0 -62V-100", "#978d7d", 33).replace("round", "butt") + e(0, -100, 16, 7, "#efe6d0") + e(0, -100, 7, 3, "#b4473e") + c(0, 8, 16, "#7da35c") + l("M-8 14L-12 30M1 16L1 34M10 14L14 30M12 4L24 6", "#7da35c", 10)) },
    box: { svg: p("M-52 -56H52L46 0H-46Z", "#b98a55") + p("M-52 -56H-20L-22 0H-46Z", "#94693b") + p("M-52 -56L-66 -40L-40 -38L-34 -56ZM52 -56L66 -40L40 -38L34 -56Z", "#d3a873") + g("translate(-14 -52)", l("M0 0V-28", "#4f8f3c", 5) + e(-9, -26, 11, 6, "#66a84f", "", 0, 28) + e(10, -32, 11, 6, "#66a84f", "", 0, -28)) + g("translate(22 -54) rotate(12)", r(-15, -30, 30, 34, "#fffdf6", 2, "#8a6a42", 4) + c(0, -16, 7, "#7da35c")) },
    // Bob's face on a stick, for heroes who say they are Bob.
    mask: { under: true, svg: function () { return l("M0 24V-60", "#c9a066", 9) + '<g transform="translate(-92 -196) scale(.92)">' + p("M100 4C158 2 196 42 194 96C194 150 156 196 100 196C44 198 6 152 6 98C6 44 44 4 100 4Z", "#fffdf6") + face("zombie", "calm").replace('class="lhs-pic"', 'x="8" y="8" width="184" height="184"') + "</g>"; } },
    // A shop, small enough to bite.
    shop: { svg: r(-44, -54, 88, 54, "#fbe3b0") + r(-44, -54, 14, 54, "#dcb878") + r(-10, -36, 22, 36, "#7a4e2e", 2) + r(20, -36, 18, 18, "#8cc3e6", 2, "#7a4e2e", 3) + p("M-54 -54H54L46 -82H-46Z", "#d8483a") + p("M-32 -54L-28 -82H-10L-11 -54ZM11 -54L10 -82H28L32 -54Z", "#fffaf0") + l("M-54 -54q9 12 18 0q9 12 18 0q9 12 18 0q9 12 18 0q9 12 18 0q9 12 18 0", "#a82a22", 4) + r(-24, -104, 48, 22, "#fffaf0", 4, "#7a4e2e", 4) + tomato(0, -86, 0.24) },
    // Bob served with parsley: what "ボブです" gets you at lunch.
    dish: { svg: function () { return face("zombie", "shock").replace('class="lhs-pic"', 'x="-56" y="-116" width="112" height="112"') + p("M-62 -14q-6 -18 8 -18q2 -14 14 -8q12 -4 10 10q10 6 0 16ZM62 -14q6 -18 -8 -18q-2 -14 -14 -8q-12 -4 -10 10q-10 6 0 16Z", "#4f9f3c") + l("M-46 -16v-12M46 -16v-12", "#cfeab4", 3); } }
  };

  // --- small pictures over the words (0 0 100 100) ---------------------------------------------
  function mini(kind, look, more, turn) {
    return function () { return face(kind, look, turn).replace('class="lhs-pic"', 'x="4" y="4" width="92" height="92"') + (more || ""); };
  }
  const PICS = {
    hello: g("rotate(-12 50 60)", l("M34 58V26M47 54V16M60 54V18M72 60V30", "#f2c9a6", 12) + p("M28 54H78V72Q74 94 54 94Q38 94 30 80L14 62Q12 54 22 54L32 64Z", "#f2c9a6") + l("M42 76q10 6 20 0", "#d99f7c", 4)) + l("M8 40q-4 -14 6 -24M92 34q2 -12 -8 -20", "#e0a030", 5),
    hero: mini("hero", "happy", ""),
    zombie: mini("zombie", "happy", "", true),
    bob: function () { return mini("zombie", "calm", "", true)() + g("translate(50 86)", r(-32, -13, 64, 25, "#fffaf0", 5, "#3a332c", 3) + p("M-32 -8q0 -5 5 -5h54q5 0 5 5v3H-32Z", "#c8412f") + '<text y="9" text-anchor="middle" font-size="15" font-weight="700" font-family="\'Noto Sans JP\', sans-serif" fill="#2a2030">ボブ</text>'); },
    // Whoever is speaking, with an arrow: "me".
    me: function (who) { return mini(who, "calm", "", who !== "hero")().replace('x="4" y="4" width="92" height="92"', 'x="14" y="24" width="76" height="76"') + p("M42 2H60V14H72L51 34L30 14H42Z", "#e8a923", "#fffdf6", 3); },
    friends: e(50, 88, 40, 6, "#00000022") + l("M8 66L34 54", "#6a9a4a", 24) + l("M92 66L66 54", "#978d7d", 24) + p("M30 42Q46 34 58 44L72 58Q66 72 52 70L34 66Z", "#f2c9a6") + p("M70 42Q56 34 44 46Q36 54 46 60Q56 58 60 52L74 64Z", "#7da35c") + l("M50 24V10M32 28L24 16M68 28L76 16", "#e0a030", 5),
    who: '<circle cx="50" cy="36" r="24" fill="#8a8398"/><path d="M12 96Q14 62 50 62Q86 62 88 96Z" fill="#8a8398"/><text x="50" y="50" text-anchor="middle" font-size="38" font-weight="700" fill="#fffdf6" font-family="DM Sans, sans-serif">?</text>',
    fired: '<g transform="translate(50 92) scale(.72)">' + "BOX" + "</g>",
    noon: c(50, 34, 20, "#f7b541") + l("M50 4V8M22 12L26 16M78 12L74 16M12 36H18M82 36H88", "#f7b541", 6) + p("M16 62H84Q82 94 50 94Q18 94 16 62Z", "#c8412f") + p("M22 62Q28 46 40 50Q50 40 62 49Q76 46 78 62Z", "#fffdf6") + e(50, 62, 34, 5, "#e8564a"),
    together: g("translate(2 0) scale(.62)", "HEROFACE") + g("translate(38 0) scale(.62)", "BOBFACE") + e(50, 82, 44, 10, "#fffdf6", "#c9c2b6", 3) + e(50, 81, 28, 5, "#e7e0d2"),
    eatwhat: e(50, 62, 40, 24, "#fffdf6", "#c9c2b6", 3) + e(50, 61, 26, 14, "#ece5d6") + '<text x="50" y="76" text-anchor="middle" font-size="44" font-weight="700" fill="#c8412f" font-family="DM Sans, sans-serif">?</text>' + l("M6 30V84M2 28V44M10 28V44M6 44V30", "#8d97a3", 4) + l("M94 30V84", "#8d97a3", 4) + p("M94 28Q86 38 92 56H96Z", "#8d97a3"),
    eat: function () { return mini("hero", "bite")() + g("translate(74 74) rotate(-14) scale(.44)", THINGS.bread.svg); },
    shop: g("translate(50 96) scale(.86)", "SHOP"),
    yes: c(50, 50, 40, "#5aa448") + l("M30 52L45 66L71 36", "#fffdf6", 11),
    no: c(50, 50, 40, "#d4483a") + l("M35 35L65 65M65 35L35 65", "#fffdf6", 11),
    veg: g("translate(38 60) scale(.8)", carrot(-58)) + p("M46 92Q34 60 58 52Q50 40 66 38Q76 26 84 40Q98 44 90 58Q98 72 78 74Q74 92 60 94Z", "#5aa448") + p("M62 94Q58 74 70 62M66 80q8 -2 12 -8", "", "#d9efb8", 4),
    meat: g("translate(48 80) scale(.86)", STEAK),
    tomatojuice: g("translate(34 92) scale(.98)", JUICE) + tomato(74, 94, 0.62),
    drink: g("translate(46 94) scale(1)", JUICE),
    tomato: tomato(50, 90, 1.2),
    bread: g("translate(50 80) scale(.8)", "BREAD")
  };
  const FILL = {
    BOX: function () { return THINGS.box.svg; }, BREAD: function () { return THINGS.bread.svg; }, SHOP: function () { return THINGS.shop.svg; },
    HEROFACE: function () { return face("hero", "happy").replace('class="lhs-pic"', 'width="100" height="100"'); },
    BOBFACE: function () { return face("zombie", "happy", true).replace('class="lhs-pic"', 'width="100" height="100"'); }
  };
  const cache = {};
  // name: one of PICS, or "word:がくせい" for a drawing of the school's words. who: the speaker.
  function pic(name, who) {
    const key = name === "me" ? name + who : name;
    if (cache[key] == null) {
      const W = window.LANGUAGE_HELL_WORD_PICS;
      if (name.indexOf("word:") === 0) {
        const w = W && W.get(name.slice(5), "en", { quiet: true });
        if (!w) return "";
        cache[key] = w.svg;
      } else {
        let s = PICS[name];
        if (typeof s === "function") s = s(who || "hero");
        s = s.replace(/BOX|BREAD|SHOP|HEROFACE|BOBFACE/g, function (k) { return FILL[k](); });
        cache[key] = '<svg class="lhs-pic" xmlns="' + XMLNS + '" viewBox="0 0 100 100" aria-hidden="true">' + s + "</svg>";
      }
    }
    return own(cache[key]);
  }
  function thing(name) {
    return own('<svg class="lhs-thing" xmlns="' + XMLNS + '" viewBox="-60 -120 120 120" aria-hidden="true">' + (typeof THINGS[name].svg === "function" ? THINGS[name].svg() : THINGS[name].svg) + "</svg>");
  }

  // --- the table: stands in front of the two, over their knees --------------------------------
  const TABLE = function (kind) {
    if (kind === "desk" || kind === "tea") return wooden(kind === "tea");
    let checks = "";
    for (let i = 0; i < 9; i += 1) for (let j = 0; j < 3; j += 1) if ((i + j) % 2 === 0) checks += r(-153 + i * 34, -112 + j * 26, 34, 26, "#d8483a");
    return own('<svg class="lhs-table" xmlns="' + XMLNS + '" viewBox="-200 -160 400 170" aria-hidden="true"><defs>' + down("st", ["#a9a7b4", "#6f6d80"]) +
      '<clipPath id="@cl"><path d="M-153 -112H153L160 -46Q140 -34 122 -46Q104 -34 86 -46Q68 -34 50 -46Q32 -34 14 -46Q-4 -34 -22 -46Q-40 -34 -58 -46Q-76 -34 -94 -46Q-112 -34 -130 -46Q-146 -34 -160 -46Z"/></clipPath></defs>' +
      e(0, 0, 168, 12, "#1c3a1c").replace("<ellipse", '<ellipse opacity=".35"') +
      p("M-120 -90H-78L-84 2H-114ZM120 -90H78L84 2H114Z", u("st")) + p("M-78 -90H78V-70H-78Z", "#4d4b5e") +
      '<g clip-path="url(#@cl)">' + r(-170, -112, 340, 80, "#fffaf0") + checks + p("M-170 -112H170V-104H-170Z", "#00000022") + "</g>" +
      p("M-160 -112L-146 -140H146L160 -112Z", "#fffaf0") + p("M-120 -112L-111 -140H-76L-83 -112ZM-46 -112L-42 -140H-8L-9 -112ZM28 -112L26 -140H60L65 -112ZM102 -112L94 -140H128L139 -112Z", "#d8483a") + "</svg>");
  };
  // The same size in wood: the office desk, and Ghoul's old tea table with a cloth of lace.
  function wooden(tea) {
    const w = tea ? ["#8a5a3c", "#6b4028", "#a8734c"] : ["#a8784c", "#7f5534", "#c99a68"];
    let lace = "";
    for (let i = 0; i < 9; i += 1) lace += p("M" + (-112 + i * 25) + " -138h25v14a12.500 12.500 0 0 1 -25 0Z", i % 2 ? "#f6ecd8" : "#fffaf0") + c(-99.500 + i * 25, -124, 3, "#d8b8a8");
    return own('<svg class="lhs-table" xmlns="' + XMLNS + '" viewBox="-200 -160 400 170" aria-hidden="true">' + dim(0.3, e(0, 0, 168, 12, "#0a0814")) +
      (tea ? p("M-130 -120H-98L-92 0Q-112 4 -120 0ZM130 -120H98L92 0Q112 4 120 0Z", w[1]) + p("M-150 -124H150V-104Q0 -86 -150 -104Z", w[0])
        : r(-150, -122, 300, 122, w[0], 4) + r(-150, -122, 300, 14, "#00000030") + r(-138, -98, 92, 38, w[1], 4) + r(-138, -52, 92, 42, w[1], 4) + r(46, -98, 92, 38, w[1], 4) + r(46, -52, 92, 42, w[1], 4) + l("M-104 -79h24M-104 -31h24M80 -79h24M80 -31h24", "#e8c98c", 6) + r(-34, -108, 68, 108, w[1])) +
      p("M-164 -122L-150 -140H150L164 -122Z", w[2]) + r(-164, -123, 328, 10, w[1], 4) + (tea ? lace + p("M-112 -138L-104 -141H104L112 -138Z", "#fffaf0") : "") + "</svg>");
  }
  function dim(o, shape) { return shape.replace(/^<(\w+)/, '<$1 opacity="' + o + '"'); }
  const MOUND = own('<svg class="lhs-mound" xmlns="' + XMLNS + '" viewBox="-150 -60 300 80" aria-hidden="true">' + p("M-120 12Q-108 -22 -64 -26Q-40 -46 0 -38Q44 -50 70 -26Q110 -20 122 12Q0 24 -120 12Z", "#4a3426") + p("M-96 8Q-82 -14 -50 -18Q-20 -34 14 -28Q-20 -14 -34 12Z", "#6b4c35") + c(-70, -8, 7, "#7d5c42") + c(48, -14, 9, "#6b4c35") + c(84, 2, 6, "#7d5c42") + c(10, 4, 7, "#6b4c35") + "</svg>");

  // --- the places -----------------------------------------------------------------------------
  function tomb(x, y, s, kind, rot) {
    const stone = kind === "day" ? ["#c9c6cf", "#9a97a8", "#7a778b"] : ["#6d6c93", "#4a4a72", "#33345a"];
    return g("translate(" + x + " " + y + ") rotate(" + (rot || 0) + ") scale(" + s + ")",
      e(0, 2, 46, 8, "#00000040") + p("M-36 0V-62Q-36 -98 0 -98Q36 -98 36 -62V0Z", stone[1]) + p("M-36 0V-62Q-36 -98 0 -98Q-20 -88 -22 -60V0Z", stone[2]) + p("M-28 -62Q-28 -90 0 -90Q28 -90 28 -62", "", stone[0], 3) +
      l("M0 -76V-46M-12 -65H12", stone[2], 6) + l("M-16 -30H16M-12 -18H12", stone[2], 4) + (kind === "day" ? p("M-42 2q4 -14 12 -2q4 -18 12 0q6 -10 10 2Z", "#5f9c44") : p("M-44 2q4 -16 12 -3q4 -18 11 1Z", "#1d4a45")));
  }
  function lantern(x, y, s) {
    return g("translate(" + x + " " + y + ") scale(" + s + ")", c(0, -128, 90, u("lamp")) + l("M0 0V-104", "#2a1c26", 7) + e(0, 4, 40, 8, "#ff9a4a").replace("<ellipse", '<ellipse opacity=".25"') +
      r(-12, -158, 24, 8, "#2a1c26", 3) + p("M-20 -150H20Q28 -128 20 -106H-20Q-28 -128 -20 -150Z", "#f2743a") + p("M-10 -150H10Q15 -128 10 -106H-10Q-15 -128 -10 -150Z", "#ffc46a") + l("M-24 -136H24M-25 -128H25M-24 -119H24", "#c24a22", 2) + r(-13, -106, 26, 7, "#2a1c26", 3));
  }
  function spire(x, base, w, h, tall) {
    const a = x - w / 2;
    return p("M" + a + " " + base + "V" + (base - h) + "H" + (a + w) + "V" + base + "Z", u("wall")) + p("M" + a + " " + base + "V" + (base - h) + "H" + (a + w * 0.28) + "V" + base + "Z", "#171a42") +
      p("M" + (a - 6) + " " + (base - h) + "L" + x + " " + (base - h - tall) + "L" + (a + w + 6) + " " + (base - h) + "Z", u("roof")) + p("M" + (a - 6) + " " + (base - h) + "L" + x + " " + (base - h - tall) + "L" + (x - w * 0.12) + " " + (base - h) + "Z", "#1c1f4b") +
      l("M" + x + " " + (base - h - tall + 4) + "v-26M" + (x - 8) + " " + (base - h - tall - 14) + "h16", "#d8b04e", 4) + r(a - 5, base - h - 3, w + 10, 8, "#4a4f8a");
  }
  function gothic(x, y, w, h, f) { return p("M" + (x - w) + " " + y + "V" + (y - h * 0.55) + "Q" + (x - w) + " " + (y - h * 0.86) + " " + x + " " + (y - h) + "Q" + (x + w) + " " + (y - h * 0.86) + " " + (x + w) + " " + (y - h * 0.55) + "V" + y + "Z", f); }
  function grass(rnd, y, n, col, hi, from, to) {
    let d = "";
    for (let i = 0; i < n; i += 1) {
      const x = from + (to - from) * rnd();
      const h = hi * (0.5 + rnd() * 0.7);
      const b = (rnd() - 0.5) * h * 0.7;
      const y1 = y + rnd() * 26;
      d += "M" + n1(x - 3) + " " + n1(y1) + "Q" + n1(x) + " " + n1(y1 - h * 0.6) + " " + n1(x + b) + " " + n1(y1 - h) + "Q" + n1(x + 4) + " " + n1(y1 - h * 0.5) + " " + n1(x + 4) + " " + n1(y1) + "Z";
    }
    return p(d, col);
  }
  const PLACES = {
    // Before the cathedral at nightfall: the way down, as on the title.
    gate: function () {
      const rnd = dice(77);
      let stars = "";
      for (let i = 0; i < 90; i += 1) stars += c(n1(rnd() * 1200), n1(rnd() * 400), n1(0.8 + rnd() * 1.700), "#fff6dc").replace("<circle", '<circle opacity="' + n1(0.3 + rnd() * 0.7) + '"');
      let rose = "";
      const glass = ["#e25a7a", "#f2b84a", "#6fc3df", "#9a6fd8", "#f2743a", "#7ed0a0"];
      for (let i = 0; i < 12; i += 1) {
        const a = i * Math.PI / 6;
        const b = a + Math.PI / 6;
        rose += p("M600 372L" + n1(600 + Math.cos(a) * 34) + " " + n1(372 + Math.sin(a) * 34) + "A34 34 0 0 1 " + n1(600 + Math.cos(b) * 34) + " " + n1(372 + Math.sin(b) * 34) + "Z", glass[i % 6]);
      }
      const windowsRow = function (x, y) { return gothic(x, y, 11, 46, "#ffcf7a") + l("M" + x + " " + y + "v-42M" + (x - 10) + " " + (y - 20) + "h20", "#33265a", 3); };
      return "<defs>" + down("sky", ["#0c0e2e", ["#1f1f55", 0.38], ["#54356f", 0.62], ["#b75f6f", 0.86], "#eb9a6e"]) + down("wall", ["#343a7c", "#232654"]) + down("roof", ["#2b2f6c", "#3d4390"]) + down("ground", ["#2f5a4f", ["#1f4240", 0.3], "#0d1d24"]) +
          down("way", ["#d99a6a", ["#8a6a72", 0.25], "#3b3448"]) + ball("moon", ["#fffbe8", ["#f3e6bd", 0.7], "#d8c592"], 0.4, 0.38, 0.7) + ball("halo", [["#ffe9b8", 0, 0.5], ["#ffd9a0", 0.35, 0.16], ["#ffd9a0", 1, 0]], 0.5, 0.5, 0.5) +
          ball("lamp", [["#ffb35a", 0, 0.62], ["#ff8a3a", 0.4, 0.2], ["#ff8a3a", 1, 0]], 0.5, 0.5, 0.5) + ball("glow", [["#ffb765", 0, 0.9], ["#ff9148", 0.45, 0.34], ["#ff9148", 1, 0]], 0.5, 0.5, 0.5) + down("dark", [["#0a0d22", 0, 0], ["#0a0d22", 1, 0.85]]) + "</defs>" +
        r(-400, -300, 2000, 960, "#0c0e2e") + r(-400, 0, 2000, 660, u("sky")) + stars + c(452, 250, 210, u("halo")) + c(452, 250, 74, u("moon")) + e(430, 232, 14, 11, "#dccb98") + e(474, 268, 19, 15, "#dccb98") + e(438, 286, 9, 7, "#dccb98") + e(480, 224, 7, 6, "#dccb98") +
        p("M-400 560Q-160 470 60 540Q220 470 380 545Q520 500 660 548Q840 480 1000 540Q1200 470 1600 560V680H-400Z", "#3b2a5e") + p("M-400 610Q-100 540 140 600Q380 550 600 600Q860 550 1080 600Q1300 550 1600 610V690H-400Z", "#2b2250") +
        // the cathedral
        g("", spire(500, 640, 62, 250, 124) + spire(700, 640, 62, 250, 124) + p("M526 640V398L600 330L674 398V640Z", u("wall")) + p("M526 398L600 330L674 398L682 392L600 312L518 392Z", "#4a4f8a") + spire(600, 344, 42, 34, 96) +
          p("M440 640V520L472 480V640ZM760 640V520L728 480V640Z", "#232654") + p("M432 524L472 470V486L440 530ZM768 524L728 470V486L760 530Z", "#4a4f8a") + c(600, 372, 42, "#1a1c46") + rose + c(600, 372, 9, "#fff1c4") + c(600, 372, 36, "", "#4a4f8a", 5) +
          windowsRow(500, 470) + windowsRow(700, 470) + windowsRow(500, 560) + windowsRow(700, 560) +
          c(600, 590, 210, u("glow")) + gothic(600, 642, 48, 176, "#4a4f8a") + gothic(600, 642, 39, 160, "#f2743a") + gothic(600, 642, 30, 140, "#ffb14e") + gothic(600, 642, 19, 112, "#ffe9ae")) +
        // ground and the way in
        p("M-400 636Q300 620 600 632Q900 620 1600 636V1300H-400Z", u("ground")) + p("M560 636H640L700 760Q760 860 900 1000H300Q440 860 500 760Z", u("way")) +
        [[575, 668, 14, 4], [622, 684, 18, 5], [566, 712, 20, 6], [640, 730, 24, 7], [586, 764, 26, 8], [664, 792, 30, 9], [548, 812, 30, 9]].map(function (s) { return e(s[0], s[1], s[2], s[3], "#6d5866").replace("<ellipse", '<ellipse opacity=".6"'); }).join("") +
        grass(rnd, 650, 90, "#3b6c5c", 20, -100, 500) + grass(rnd, 650, 90, "#3b6c5c", 20, 700, 1300) +
        l("M60 640V566M110 640V560M160 640V566M210 640V560M260 640V566M40 588H280M40 618H280M940 640V566M990 640V560M1040 640V566M1090 640V560M1140 640V566M920 588H1160M920 618H1160", "#17183a", 7) +
        tomb(330, 662, 0.82, "", -7) + tomb(398, 652, 0.62, "", 5) + tomb(884, 664, 0.86, "", 6) + tomb(816, 652, 0.6, "", -4) + tomb(230, 690, 1, "", 4) + tomb(1004, 692, 1.050, "", -5) +
        // a crow
        g("translate(884 578)", p("M-26 4Q-14 -18 6 -16Q10 -28 22 -24L34 -18L22 -14Q20 4 0 8L-34 14Z", "#0d0f26") + c(19, -19, 2, "#ffcf7a") + l("M0 8v8M7 7v9", "#0d0f26", 3)) +
        lantern(158, 706, 1) + lantern(1052, 706, 1) + lantern(462, 652, 0.5) + lantern(738, 652, 0.5) +
        '<g class="lhs-mist">' + e(260, 640, 330, 22, "#c9c4ee").replace("<ellipse", '<ellipse opacity=".13"') + e(960, 654, 360, 24, "#c9c4ee").replace("<ellipse", '<ellipse opacity=".13"') + "</g>" +
        r(-400, 700, 2000, 600, u("dark")) + grass(rnd, 868, 120, "#0b1c20", 54, -200, 1400);
    },

    // Lunch in the graveyard at noon. Dead quiet, best cherry tree in town.
    picnic: function () {
      const rnd = dice(4242);
      const cloud = function (x, y, s, o) { return g("translate(" + x + " " + y + ") scale(" + s + ")", p("M-96 20Q-124 16 -112 -10Q-100 -32 -72 -24Q-58 -62 -14 -56Q24 -66 40 -34Q72 -46 88 -20Q122 -18 114 8Q108 22 84 20Z", "#ffffff") + p("M-96 20Q-124 16 -112 -10Q-90 8 -40 4Q30 12 114 4Q110 22 84 20Z", "#d5e8f3"), ' opacity="' + (o || 1) + '"'); };
      const puff = function (x, y, s, a, b) { return g("translate(" + x + " " + y + ") scale(" + s + ")", c(-40, 10, 40, a) + c(0, -16, 50, a) + c(44, 6, 42, a) + c(6, 26, 44, a) + c(-10, -28, 28, b) + c(34, -12, 24, b) + c(-46, 0, 18, b)); };
      let blossoms = "";
      for (let i = 0; i < 60; i += 1) blossoms += c(n1(730 + rnd() * 460), n1(70 + rnd() * 230), n1(3 + rnd() * 5), rnd() < 0.5 ? "#fff0f4" : "#f08fae");
      let flowers = "";
      for (let i = 0; i < 46; i += 1) {
        const x = n1(rnd() * 1300 - 50);
        const y = n1(690 + rnd() * 190);
        flowers += c(x, y, 5, ["#fff6d8", "#f7cf4f", "#f0a3b6", "#ffffff"][i % 4]) + c(x, y, 2, "#e0902a");
      }
      let flags = "";
      const col = ["#e2574a", "#f2b84a", "#4f9fc4", "#6fb25a", "#e98aa8"];
      for (let i = 0; i < 13; i += 1) {
        const q = i / 12;
        const x = 250 + q * 560;
        const y = 330 + Math.sin(q * Math.PI) * 58 - q * 44;
        flags += p("M" + n1(x - 15) + " " + n1(y - 2) + "H" + n1(x + 15) + "L" + n1(x) + " " + n1(y + 30) + "Z", col[i % 5]);
      }
      return "<defs>" + down("sky", ["#4fa9dc", ["#93d0ec", 0.5], "#e6f5ee"]) + down("ground", ["#9fd06a", ["#7bb955", 0.35], "#4a8a3f"]) + down("trunk", ["#7a5140", "#4f3229"]) + ball("sun", [["#fffbe0", 0], ["#fff3b0", 0.32], ["#ffe88a", 0.36, 0.45], ["#ffe88a", 1, 0]], 0.5, 0.5, 0.5) + "</defs>" +
        r(-400, -300, 2000, 400, "#4fa9dc") + r(-400, 0, 2000, 660, u("sky")) + c(420, 130, 150, u("sun")) + cloud(240, 190, 0.9) + cloud(620, 110, 0.7, 0.9) + cloud(560, 300, 0.55, 0.8) + cloud(-40, 320, 0.8, 0.9) + cloud(930, 330, 0.8, 0.8) +
        p("M-400 570Q-120 440 120 540Q320 450 520 545Q760 460 960 540Q1220 440 1600 570V680H-400Z", "#a9cfd6") +
        // the cathedral, far off and harmless
        g("translate(600 560) scale(.62)", p("M-150 40V-110L-118 -210L-86 -110V-70L-34 -120V-160L0 -270L34 -160V-120L86 -70V-110L118 -210L150 -110V40Z", "#8fb2cc") + p("M-150 40V-110L-118 -210L-112 -110V40ZM86 40V-110L118 -210L124 -110V40ZM-34 -160L0 -270L6 -160V-120L-34 -120Z", "#7da0bf") + c(0, -60, 24, "#cfe3ee") + gothic(0, 40, 20, 70, "#6b8fae")) +
        p("M-400 606Q-140 530 90 596Q340 540 600 596Q860 540 1110 596Q1330 540 1600 606V690H-400Z", "#8cc07a") +
        g("", l("M250 640V322M810 640V280", "#8a6240", 9) + l("M250 330Q530 420 810 286", "#f7ecd2", 3) + flags) +
        p("M-400 636Q300 616 600 628Q900 616 1600 636V1300H-400Z", u("ground")) +
        // picket fence
        (function () { let s = ""; for (let x = -100; x < 1320; x += 34) if (x < 400 || x > 790) s += p("M" + x + " 652V596L" + (x + 9) + " 584L" + (x + 18) + " 596V652Z", "#fbf6e8") + l("M" + (x + 3) + " 650V598", "#d8d0bb", 3); return l("M-100 612H410M-100 636H410M790 612H1330M790 636H1330", "#e8dfc8", 7) + s; }()) +
        tomb(352, 664, 0.72, "day", -6) + tomb(450, 648, 0.5, "day", 3) + tomb(822, 660, 0.7, "day", 5) + tomb(742, 646, 0.46, "day", -4) + tomb(170, 700, 1, "day", 5) +
        g("translate(352 590)", c(-14, 4, 6, "#e98aa8") + c(0, -2, 7, "#f7cf4f") + c(13, 4, 6, "#ffffff")) +
        // the cherry tree
        p("M980 700Q1010 560 968 450Q940 380 880 340L896 326Q960 350 990 400Q1000 330 1060 270L1078 282Q1030 350 1030 430Q1050 560 1076 704Q1030 690 980 700Z", u("trunk")) + l("M1010 660Q1022 580 1004 500M1040 640Q1046 560 1022 470M1000 420Q985 390 950 362", "#3f2820", 5) +
        puff(860, 250, 1.500, "#ee9db8", "#f8c6d5") + puff(1060, 200, 1.700, "#ea8fb0", "#f6bccf") + puff(970, 140, 1.500, "#f4b0c6", "#fcd8e3") + puff(770, 290, 0.9, "#f4b0c6", "#fcd8e3") + puff(1180, 290, 1.300, "#ee9db8", "#f8c6d5") + blossoms +
        grass(rnd, 664, 110, "#6aa748", 22, -100, 1300) + flowers + grass(rnd, 872, 130, "#3f7a38", 50, -200, 1400);
    }
  };
  function place(name) {
    return own('<svg class="lhs-place" xmlns="' + XMLNS + '" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">' + PLACES[name]() + "</svg>");
  }

  window.LANGUAGE_HELL_STORY_ART = {
    REST: REST, CAST: CAST, THINGS: THINGS, PLACES: PLACES, PICS: PICS,
    actor: actor, face: face, place: place, thing: thing, pic: pic, mini: mini, tomato: tomato, carrot: carrot,
    table: TABLE, mound: function () { return MOUND; }, own: own,
    // The pens this is drawn with, for the other picture files (story-cast, story-places).
    kit: {
      INK: INK, at: at, c: c, e: e, p: p, l: l, r: r, g: g, part: part, fade: fade, down: down, slant: slant, ball: ball, u: u, rim: rim, n1: n1, dice: dice,
      gothic: gothic, grass: grass, lantern: lantern, tomb: tomb, spire: spire, dim: dim
    }
  };
}());
