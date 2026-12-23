/* Language Hell stories (Learn Japanese): before a new scene's lines are fought, they are watched as
   a short, voiced picture scene, and the hero answers in it.

   Loaded late (language-hell-late.js, part "story") together with its pictures
   (language-hell-story-art.js) and what happens in each scene (language-hell-story-scenes.js).
   The game gives itself as window.LANGUAGE_HELL_STORY_HOST (language-hell.js).

     const S = window.LANGUAGE_HELL_STORY;
     S.has(n)                    is there a story for scene n
     S.play(n, { onEnd, speed }) plays it over the stage; onEnd(finished) after the curtain
                                            (guest: the caller has stopped the game; speed: play-tests)
     S.stop()                    ends it at once

   One line at a time: a bubble with the words, each with its picture over it, lighting up as the
   clip says them. Tap, Space or Enter goes on, 1 to 3 choose, Escape leaves. */
(function () {
  "use strict";

  const TEXT = {
    en: { skip: "Skip", mean: "Meaning", reply: "Your answer", story: "Story {n}" },
    jp: { skip: "スキップ", mean: "意味", reply: "あなたの答え", story: "お話 {n}" },
    kr: { skip: "건너뛰기", mean: "뜻", reply: "내 대답", story: "이야기 {n}" }
  };
  const A = window.LANGUAGE_HELL_STORY_ART;
  const SCENES = window.LANGUAGE_HELL_STORY_SCENES;
  const ROMAJI = window.LANGUAGE_HELL_ROMAJI;
  const SELF = document.currentScript ? document.currentScript.src : "";

  function host() { return window.LANGUAGE_HELL_STORY_HOST; }
  function t(key, vars) {
    const l = host() ? host().lang() : "en";
    let s = (TEXT[l] || TEXT.en)[key] || TEXT.en[key];
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(String(vars[k])); });
    return s;
  }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // --- how they look and what they do ---------------------------------------------------------
  // Moods: the face. (Numbers as in LANGUAGE_HELL_STORY_ART.REST.)
  const MOODS = {
    calm: {},
    happy: { smile: 1, blush: 0.7, browY: 0.4, open: 0.12 },
    joy: { joy: 1, smile: 1, open: 0.55, blush: 1, browY: 0.7, curl: 0.4 },
    love: { joy: 1, smile: 1, open: 0.4, blush: 1.6, browY: 1, headRot: 7 },
    proud: { smile: 1, lid: 0.3, browY: 0.5, browRot: 0.4, headRot: -7, blush: 0.4 },
    smug: { smile: 0.8, lid: 0.42, browY: 0.3, headRot: -4 },
    worry: { smile: -0.4, browRot: -0.8, sweat: 1, browY: 0.5, mw: 0.8 },
    shock: { wide: 1.24, pupil: 0.55, lid: -0.1, open: 0.75, smile: -0.4, mw: 0.7, browY: 1.4, curl: 1.5, sweat: 0.9 },
    fear: { wide: 1.18, pupil: 0.5, lid: -0.1, open: 0.3, smile: -1, mw: 1.15, browY: 1.2, browRot: -0.8, sweat: 1, curl: 1.2 },
    confused: { smile: -0.3, browRot: 0.4, browY: 0.8, headRot: 11, lid: 0.22, mw: 0.7 },
    sad: { smile: -1, browRot: -1, lid: 0.32, lookY: 0.5, headRot: 5, curl: -0.8 },
    cry: { smile: -1, browRot: -1.1, lid: 0.3, open: 0.4, tears: 1, headRot: 4, curl: -1 },
    angry: { smile: -0.7, browRot: 1.1, lidRot: 1, lid: 0.3, open: 0.15, curl: 0.8 },
    sleepy: { lid: 0.55, smile: -0.2, open: 0.25, headRot: 6 },
    hungry: { smile: 0.7, open: 0.4, wide: 1.1, browY: 0.8, lookX: 0.7, lookY: 0.4 },
    effort: { joy: 1, smile: -0.8, browRot: 0.9, blush: 1.2, sweat: 1 },
    out: { out: 1, open: 0.45, smile: -0.5, browY: 0.6 }
  };
  const CLOSE = 300; // the two stand closer than this on a phone held upright (330 on a wide screen)
  function wave(x) { return Math.sin(x); }
  function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
  // Acts: the body. (q: the numbers to change, s: seconds since it began, gap: how far apart the
  // two stand.) In still mode an act is shown as it stands at STILL seconds.
  const STILL = { enter: 9, rise: 9, bow: 0.5, headoff: 9, headofftag: 9, faint: 9, jump: 9, squeeze: 1 };
  const ACTS = {
    enter: function (q, s) {
      const k = Math.min(1, s / 1.15);
      q.x = -430 * (1 - k * (2 - k));
      if (k < 1) {
        q.legF = wave(s * 13) * 26; q.legB = -q.legF;
        q.y = -Math.abs(wave(s * 13)) * 9;
        q.fx = 60 + wave(s * 13) * -22; q.bx = -60 + wave(s * 13) * -22;
        q.lean = 4;
      }
    },
    rise: function (q, s) {
      const k = ease(s / 0.95);
      q.y = 400 * (1 - k);
      q.fx = 74 + 40 * (1 - k); q.fy = -210 - 120 * (1 - k); q.bx = -84; q.by = -190 - 130 * (1 - k);
      q.handF = "palm"; q.handB = "palm";
      q.headRot += wave(s * 7) * 5;
    },
    wave: function (q, s) { q.fx = 96; q.fy = -262; q.fr = 10 + wave(s * 11) * 24; q.handF = "palm"; q.headRot += -5; },
    self: function (q, s) { q.fx = 14; q.fy = -158; q.fr = -70; q.handF = "palm"; q.headRot += wave(s * 5) * 2 - 3; },
    // Bob holds his name tag up.
    tag: function (q, s) { q.fx = 50; q.fy = -128; q.fr = -30; q.handF = "point"; q.lookY = 0.7; q.lookX = 0.4; q.headRot += 8 + wave(s * 6) * 2; },
    offer: function (q, s) { q.fx = 122; q.fy = -168 + wave(s * 4) * 4; q.fr = 66; q.handF = "palm"; q.lean = 4; },
    show: function (q, s) { q.fx = 104; q.fy = -206 + wave(s * 6) * 5; q.fr = 0; q.headRot += wave(s * 5) * 3; },
    point: function (q, s) { q.fx = 126; q.fy = -196; q.handF = "point"; q.lean = 5 + wave(s * 8); },
    mask: function (q, s) { q.fx = 40; q.fy = -168 + wave(s * 5) * 3; q.fr = wave(s * 5) * 4; },
    think: function (q, s) { q.fx = 30; q.fy = -206; q.fr = -20; q.lookY = -0.8; q.lookX = 0.5; q.headRot += 7 + wave(s * 2.4) * 2; },
    sword: function (q, s) { q.fx = 86; q.fy = -270; q.fr = 16 + wave(s * 3) * 2; q.bx = -84; q.by = -112; q.lean = -5; q.sheath = 1; },
    clap: function (q, s) {
      const k = Math.abs(wave(s * 9)) * 26;
      q.fx = 74 + k * 0.4; q.fy = -170 - k * 0.3; q.bx = 60 - k; q.by = -166; q.over = 1; q.handF = "palm"; q.handB = "palm"; q.fr = -24; q.br = 24;
      q.y = -Math.abs(wave(s * 9)) * 5;
    },
    cheer: function (q, s) {
      const k = Math.abs(wave(s * 7));
      q.y = -k * 26; q.sy = 0.97 + k * 0.06; q.sx = 1.03 - k * 0.05;
      q.fx = 96; q.fy = -262 - k * 8; q.bx = -98; q.by = -262 - k * 8; q.handF = "palm"; q.handB = "palm"; q.fr = 14; q.br = -14;
    },
    shock: function (q, s) {
      const k = Math.max(0, 1 - s * 2.6);
      q.y = -30 * wave(Math.min(1, s * 2.6) * Math.PI);
      q.fx = 100 + wave(s * 30) * 2; q.fy = -226; q.bx = -102 + wave(s * 30) * 2; q.by = -228; q.handF = "palm"; q.handB = "palm"; q.fr = 14; q.br = -14;
      q.lean = -7; q.sy = 1.03 + k * 0.05; q.sx = 0.97 - k * 0.04;
    },
    jump: function (q, s) { q.y = -34 * Math.max(0, wave(Math.min(1, s * 2.4) * Math.PI)); q.lean = -6; q.fx = 84; q.fy = -196; q.bx = -84; q.by = -196; q.handF = "palm"; q.handB = "palm"; },
    arms: function (q, s) { q.fx = 128; q.fy = -196 + wave(s * 4) * 7; q.bx = 112; q.by = -212 - wave(s * 4) * 7; q.fr = 82; q.br = 82; q.handF = "palm"; q.handB = "palm"; q.lean = wave(s * 4) * 5; q.legF = Math.max(0, wave(s * 4)) * -12; q.legB = Math.max(0, -wave(s * 4)) * -12; },
    shake: function (q, s) { q.turn = wave(s * 9) * 1.4; q.headRot += wave(s * 9) * 5; q.fx = 84 + wave(s * 9) * 16; q.fy = -186; q.handF = "palm"; q.fr = wave(s * 9) * 16; },
    nod: function (q, s) { q.headRot += 5 + wave(s * 9) * 8; },
    bow: function (q, s) { const k = ease(s / 0.35) * (1 - ease((s - 1.1) / 0.4)); q.lean = 30 * k; q.headRot += 9 * k; q.lookY = k * 0.7; q.fx = 40; q.fy = -100; },
    // His head has gone over to the hero's hands. The body straightens up and pats where it was.
    headoff: function (q, s, gap) {
      const k = Math.min(1, s / 0.55);
      q.headX = (gap - 100) * k; q.headY = 74 * k - 90 * wave(k * Math.PI); q.headRot = 34 * wave(k * Math.PI) + (k >= 1 ? wave(s * 3) * 4 : 0);
      q.lean = 12 * (1 - k); q.free = 1;
      if (k >= 1) { q.fx = 44 + wave(s * 8) * 12; q.fy = -232; q.fr = -40; q.handF = "palm"; }
    },
    headofftag: function (q, s, gap) { ACTS.headoff(q, 9 + s, gap); q.fx = 50; q.fy = -126 + wave(s * 10) * 5; q.fr = -30; q.handF = "point"; q.headRot = wave(s * 5) * 6; },
    catch: function (q, s) { q.fx = 126; q.fy = -134 + wave(s * 3) * 2; q.bx = 56; q.by = -130; q.over = 1; q.fr = 50; q.br = 40; q.handF = "palm"; q.handB = "palm"; q.lookX = 0.8; q.lookY = 0.7; q.lean = -5; },
    shakehand: function (q, s, gap) {
      q.x = Math.max(0, gap / 2 - 128); q.fx = 130; q.fy = -166 + wave(s * 14) * 15; q.fr = 72; q.y = wave(s * 14) * 2; q.free = 1;
    },
    lookhand: function (q, s) { q.fx = 92; q.fy = -190 + wave(s * 24) * 2; q.fr = 0; q.lookX = 0.8; q.lookY = 0.1; q.lean = -8; q.bx = -92; q.by = -200; q.handB = "palm"; },
    waveb: function (q, s) { q.fx = 84; q.fy = -210; q.fr = wave(s * 9) * 24; q.lean = wave(s * 9) * 3 - 3; q.bodyY = Math.abs(wave(s * 9)) * -4; },
    laugh: function (q, s) { const k = Math.abs(wave(s * 10)); q.lean = -7 - k * 3; q.bodyY = -k * 6; q.fx = 30; q.fy = -138; q.fr = -50; q.handF = "palm"; q.headRot += -5; q.bx = -76; q.by = -124; },
    slump: function (q, s) { q.lean = 13; q.headRot += 14; q.sy = 0.95; q.fx = 60; q.fy = -92; q.bx = -30; q.by = -92; q.bodyY = wave(s * 7) * 2; },
    hug: function (q, s) { q.fx = -20; q.fy = -160; q.bx = 34; q.by = -146; q.over = 1; q.fr = -80; q.br = 80; q.handF = "palm"; q.handB = "palm"; q.x = -18 + wave(s * 40) * 1.6; q.lean = -7; },
    ring: function (q, s) { q.fx = 92; q.fy = -262; q.fr = wave(s * 13) * 30; q.headRot += wave(s * 6.5) * 4; q.bodyY = -Math.abs(wave(s * 6.5)) * 4; },
    munch: function (q, s) { q.fx = 60; q.fy = -226 + wave(s * 12) * 3; q.fr = -26; q.open = 0.12 + Math.abs(wave(s * 12)) * 0.4; q.smile = 0.6; q.mw = 0.85; q.headRot += wave(s * 12) * 1.6; q.free = 1; },
    bite: function (q, s) { const k = (1 - Math.cos(s * 7)) / 2; q.lean = 14 + k * 10; q.headRot += 8; q.headY = k * 26; q.open = 1 - k * 0.75; q.mw = 1.2; q.lookY = 0.8; q.free = 1; q.fx = 96; q.fy = -126; q.bx = 30; q.by = -122; q.over = 1; },
    plate: function (q, s) { q.fx = 104; q.fy = -140; q.bx = 40; q.by = -136; q.over = 1; q.fr = 60; q.br = 50; q.handF = "palm"; q.handB = "palm"; q.lookY = 0.7; q.lookX = wave(s * 2) * 0.5 + 0.3; q.lean = 5; },
    squeeze: function (q, s) { q.fx = 78 + wave(s * 38) * 2; q.fy = -196; q.bx = 60; q.by = -190; q.over = 1; q.lean = wave(s * 38) * 0.8; q.sy = 0.96; q.sx = 1.03; },
    drink: function (q, s) { const k = ease(s / 0.3); q.fx = 72; q.fy = -204 - k * 14; q.fr = -34 * k; q.headRot = -13 * k; q.lean = -6 * k; q.open = 0.2; q.mw = 0.5; q.smile = 0.2; q.bodyY = wave(s * 12) * 2; q.free = 1; q.lid = 0.6; },
    lookdown: function (q, s) { q.lean = 6; q.headRot += 15; q.lookY = 1; q.lookX = -0.4; q.fx = 104; q.fy = -196; q.fr = 0; q.bx = -88; q.by = -196; q.handB = "palm"; q.y = wave(s * 26) * 1.2; },
    // Straight over backwards.
    faint: function (q, s, gap) {
      const k = Math.max(0, Math.min(1, (s - 0.45) / 0.5));
      q.rot = s < 0.45 ? wave(s * 18) * 5 : -86 * k * k; q.x = -46 * k; q.y = -8 * k; q.fx = 70; q.fy = -240; q.bx = -70; q.by = -240; q.handF = "palm"; q.handB = "palm"; q.free = 1;
      if (k >= 1) { q.legF = -10 + wave(s * 9) * 5; q.legB = 6; }
      if (gap < CLOSE) { q.x = 170 * k; q.sx = q.sy = 1 - 0.27 * k; } // a phone: still in the picture
    }
  };
  // More of them, for scenes 2 to 17.
  function walk(q, s, k) { const w = wave(s * k); q.legF = w * 28; q.legB = -w * 28; q.y = -Math.abs(w) * 9; q.fx = 60 - w * 24; q.bx = -60 - w * 24; q.free = 1; }
  Object.assign(STILL, { flee: 9, run: 9, lie: 9, sink: 9, holdhead: 9, headfly: 9, kick: 0.3, dance: 0.2, back: 9, cling: 9, takeoff: 9 });
  Object.assign(ACTS, {
    // Off the stage behind one's back, or across it to the other side.
    flee: function (q, s) { walk(q, s, 17); q.x = -760 * Math.pow(Math.min(1, s / 1.25), 1.4); q.lean = 7; q.sx = -1; },
    run: function (q, s) { walk(q, s, 17); q.x = 1100 * Math.pow(Math.min(1, s / 1.5), 1.3); q.lean = 9; },
    back: function (q, s) { const k = Math.min(1, s / 1.4); if (k < 1) walk(q, -s, 9); q.x = -70 * k; q.lean = -4; },
    // Needs to go. Now.
    hop: function (q, s) { const w = wave(s * 15); q.y = -Math.abs(w) * 12; q.legF = -11 + w * 7; q.legB = 13 - w * 7; q.fx = 30; q.fy = -92; q.bx = -6; q.by = -90; q.over = 1; q.lean = 9 + w * 2; q.headRot += w * 4; },
    play: function (q, s) { q.fx = 78; q.fy = -166 + wave(s * 22) * 3; q.bx = 48; q.by = -160 - wave(s * 19) * 3; q.over = 1; q.lookY = 0.7; q.lookX = 0.6; q.lean = 6 + wave(s * 5) * 4; q.headRot += 6; },
    write: function (q, s) { q.fx = 92 + wave(s * 13) * 12; q.fy = -140 + wave(s * 21) * 6; q.fr = 160; q.lookY = 0.8; q.lookX = 0.7; q.lean = 7; q.headRot += 5; },
    overhead: function (q, s) { q.fx = 26; q.fy = -372 + wave(s * 6) * 3; q.fr = 0; q.bx = -40; q.by = -340; q.handB = "palm"; q.lookY = -0.9; q.lean = 0; q.lookX = 0; },
    lookup: function (q, s) { q.lookY = -1; q.headRot += -13; q.lean = -5; q.fx = 58; q.fy = -110; },
    lookround: function (q, s) { q.turn = wave(s * 3.4) * 1.7; q.lookX = wave(s * 3.4) * 1.1; q.headRot += wave(s * 3.4) * 5; q.fx = 84; q.fy = -170; q.bx = -84; q.by = -170; q.handF = "palm"; q.handB = "palm"; q.fr = 60; q.br = -60; q.free = 1; },
    stare: function (q, s) { q.lean = 18 + wave(s * 3) * 2; q.x = 26; q.wide = 1.42; q.pupil = 1.25; q.lid = -0.1; q.browY = 1.3; q.fx = 60; q.fy = -104; q.bx = -40; q.by = -150; q.open = 0; q.smile = 0.1; q.lookX = 0.9; },
    lie: function (q, s, gap) { const k = ease(s / 0.5); q.rot = -82 * k; q.x = 96 * k; if (gap < CLOSE) { q.x = 190 * k; q.sx = q.sy = 1 - 0.27 * k; } q.y = -34 * k; q.fx = 40; q.fy = -320; q.bx = -46; q.by = -320; q.handF = "palm"; q.handB = "palm"; q.legF = -16 * k; q.legB = 5; q.bodyY += wave(s * 2.2) * 2; q.free = 1; },
    nap: function (q, s) { q.lean = 24; q.headRot += 14 + wave(s * 2) * 1.5; q.sy = 0.97 + wave(s * 2) * 0.012; q.fx = 92; q.fy = -122; q.bx = 34; q.by = -118; q.over = 1; q.lid = 1; q.open = 0.12 + (wave(s * 2) + 1) * 0.09; q.free = 1; },
    // Gone through the floor.
    sink: function (q, s) { const k = Math.max(0, Math.min(1, (s - 0.25) / 0.5)); q.y = 430 * k * k; q.fx = 84; q.fy = -330; q.bx = -84; q.by = -330; q.handF = "palm"; q.handB = "palm"; q.free = 1; },
    // On the desk, or nobody would find him.
    tiny: function (q, s) { const k = ease(s / 0.6); q.sx = q.sy = 1 - 0.66 * k; q.x = 34 * k; q.y = -138 * k; q.lookY = -0.9; q.fx = 78; q.fy = -200; q.handF = "palm"; },
    freeze: function (q, s) { q.fx = 30 + wave(s * 60) * 2; q.fy = -150; q.bx = -20 + wave(s * 60) * 2; q.by = -150; q.over = 1; q.x = wave(s * 55) * 2; q.sx = 0.97; q.lean = 3; },
    cling: function (q, s, gap) { q.x = (gap - 104) * ease(s / 0.4); q.y = -44 * ease(s / 0.4) + wave(s * 6) * 2; q.fx = 104; q.fy = -176; q.bx = 92; q.by = -210; q.over = 1; q.lean = 12; q.legF = -34; q.legB = -46; q.free = 1; },
    dance: function (q, s) { const w = wave(s * 8); q.x = w * 12; q.y = -Math.abs(wave(s * 16)) * 9; q.lean = w * 8; q.fx = 90; q.fy = -200 - w * 60; q.bx = -90; q.by = -200 + w * 60; q.handF = "palm"; q.handB = "palm"; q.headRot += -w * 8; },
    salute: function (q, s) { q.fx = 66; q.fy = -300; q.fr = -58; q.handF = "palm"; q.lean = -4; q.headRot += -3; },
    huglove: function (q, s) { q.fx = 6; q.fy = -168; q.bx = 30; q.by = -150; q.over = 1; q.fr = -80; q.br = 80; q.handF = "palm"; q.handB = "palm"; q.headRot += 8; q.lean = wave(s * 3) * 4; },
    // His own head in his own hands, offered as a ball; then off it goes, over the goal.
    holdhead: function (q, s) { const k = ease(s / 0.6); q.headX = 104 * k; q.headY = 96 * k - 60 * wave(k * Math.PI); q.fx = 124; q.fy = -86; q.bx = 72; q.by = -78; q.over = 1; q.fr = 50; q.br = 40; q.handF = "palm"; q.handB = "palm"; q.headRot = wave(s * 4) * 6 * k; q.free = 1; },
    headfly: function (q, s, gap) { const k = Math.min(1, s / 1.1); q.headX = 104 + (gap / 2 - 104) * k; q.headY = 96 - 330 * wave(k * Math.PI) + 74 * k; q.headRot = 700 * k; q.headK = 1 - 0.62 * k; q.free = 1; q.fx = 96; q.fy = -196; q.bx = -84; q.by = -196; q.handF = "palm"; q.handB = "palm"; if (k >= 1) { q.fx = 96; q.fy = -250; q.fr = wave(s * 9) * 26; q.headRot = 720 + wave(s * 4) * 8; } },
    kick: function (q, s) { const k = s < 0.22 ? -ease(s / 0.22) * 0.6 : ease((s - 0.22) / 0.12) * (1 - ease((s - 0.6) / 0.5)); q.legF = -78 * k; q.lean = -12 * Math.max(0, k); q.x = 20 * Math.max(0, k); q.fx = 96; q.fy = -190; q.bx = -96; q.by = -200; q.handB = "palm"; }
  });
  const GREEN = ["#a3c47c", "#7da35c", "#4e6e3a"];

  // --- the lines ------------------------------------------------------------------------------
  let index = null;
  function entry(ja) {
    if (!index) {
      index = {};
      const talks = window.LANGUAGE_HELL_DATA_JA.talks;
      Object.keys(talks).forEach(function (k) {
        Object.keys(talks[k]).forEach(function (f) { talks[k][f].forEach(function (e) { if (!index[e.ja]) index[e.ja] = e; }); });
      });
    }
    return index[ja];
  }
  const TINY = /[ゃゅょぁぃぅぇぉャュョァィゥェォ]/;
  function moras(s) {
    const list = [];
    s.replace(/[^ぁ-ゖァ-ヺー]/g, "").split("").forEach(function (ch) {
      if (TINY.test(ch) && list.length) list[list.length - 1] += ch;
      else list.push(ch);
    });
    return list;
  }
  // A line's words: what is shown (kana), its moras, its reading in romaji when the help asks for it.
  function wordsOf(raw) {
    const kana = ROMAJI.readingText(raw);
    const list = kana.split(" ").filter(Boolean);
    const help = host().help(raw);
    // The romaji splits particles off (watashi wa): hand its pieces out word by word. Letters are
    // compared as the clip's name has them (は: ha, へ: he), with - standing for the long vowel.
    const bits = help ? help.split(" ").filter(Boolean) : [];
    // "こんにちは。わたしは" is one piece between spaces: cut after a full stop too.
    const out = [];
    list.forEach(function (w) { w.replace(/[^。！？、]+[。！？、]*/g, function (x) { out.push(x); return x; }); });
    return out.map(function (w) {
      let left = ROMAJI.clipSlug(w).replace(/-/g, "");
      const mine = [];
      while (bits.length && left) {
        const b = bits[0].toLowerCase().replace(/[^a-z-]/g, "");
        let n = 0;
        if (b === "e" && left.indexOf("he") === 0) n = 2;
        else {
          while (n < b.length && n < left.length && (b.charAt(n) === left.charAt(n) || b.charAt(n) === "-" || (b.charAt(n) === "w" && left.charAt(n) === "h"))) n += 1;
          if (n < b.length) break;
        }
        left = left.slice(n);
        mine.push(bits.shift());
      }
      return { text: w, moras: moras(w), romaji: mine.join(" "), stop: /[。！？、]$/.test(w) };
    });
  }

  // --- when each word is heard ----------------------------------------------------------------
  const STEP = 1 / 60;
  function loudness(buf) {
    const d = buf.getChannelData(0);
    const n = Math.max(1, Math.round(buf.sampleRate * STEP));
    const out = [];
    let top = 0;
    for (let i = 0; i < d.length; i += n) {
      let sum = 0;
      const end = Math.min(d.length, i + n);
      for (let j = i; j < end; j += 4) sum += d[j] * d[j];
      const v = Math.sqrt(sum / ((end - i) / 4));
      out.push(v);
      if (v > top) top = v;
    }
    return out.map(function (v) { return top ? v / top : 0; });
  }
  // { words: [start seconds], moras: [{ at, vowel }], end }. With a clip its own pauses set the
  // stops between the parts of a line; without one every mora takes the same time.
  // How many of the first sounds are not words: a growl, a beat of wings, of whatever length. A sound
  // is let go when what follows it is long enough for the whole line, and it is no first part itself.
  function leadIn(gaps, a, z, parts, tight) {
    const all = parts.reduce(function (n, x) { return n + x.n; }, 0);
    const first = parts[0].n;
    let from = a;
    let k = 0;
    while (k < 3 && k < gaps.length) {
      const g = gaps[k];
      const quiet = (g[1] - g[0]) * STEP;
      const burst = (g[0] - from) * STEP;
      const rest = gaps.slice(k + 1).reduce(function (n, x) { return n - (x[1] - x[0]); }, z - g[1]) * STEP;
      if (rest / all < 0.07) break;
      const brief = burst < Math.min(first, 6) * 0.075 && quiet > (tight ? 0.24 : 0.11);
      // As fast as the rest of the line: it is its first part.
      const pace = parts.length > 1 ? (burst / first) / (rest / (all - first)) : 0;
      const odd = parts.length > 1 ? pace < 0.5 || pace > 2 : quiet >= 0.2 && rest / all >= 0.1;
      if (!brief && !odd) break;
      from = g[1];
      k += 1;
    }
    return k;
  }
  function timing(words, buf) {
    const parts = [];
    let part = null;
    words.forEach(function (w, i) {
      if (!part) parts.push(part = { words: [], n: 0 });
      part.words.push(i);
      part.n += w.moras.length;
      if (w.stop) part = null;
    });
    let spans;
    let loud = null;
    if (buf) {
      loud = loudness(buf);
      let a = 0;
      let z = loud.length - 1;
      while (a < z && loud[a] < 0.06) a += 1;
      while (z > a && loud[z] < 0.06) z -= 1;
      const gaps = [];
      let from = -1;
      for (let i = a; i <= z; i += 1) {
        if (loud[i] < 0.06) { if (from < 0) from = i; }
        else if (from >= 0) { if (i - from > 5) gaps.push([from, i]); from = -1; }
      }
      const tight = words[0].moras.slice(0, 4).some(function (m) { return m === "っ" || m === "ッ"; });
      for (let k = leadIn(gaps, a, z, parts, tight); k > 0; k -= 1) a = gaps.shift()[1];
      // Each stop of the line is a pause near where it should come by the count of moras. No such
      // pause: said in one breath, the two parts share their time.
      const cuts = [];
      let left = a;
      let more = parts.reduce(function (n, x) { return n + x.n; }, 0);
      for (let i = 0; i < parts.length - 1; i += 1) {
        const want = left + (z - left) * parts[i].n / more;
        let best = null;
        let top = -1;
        gaps.forEach(function (g) {
          const off = Math.abs((g[0] + g[1]) / 2 - want);
          const score = g[1] - g[0] - off * 0.12;
          if (g[0] > left && off < (z - left) * 0.28 && score > top) { top = score; best = g; }
        });
        if (best) {
          more -= parts[i].n;
          cuts.push(best);
          left = best[1];
        } else {
          parts[i].words = parts[i].words.concat(parts[i + 1].words);
          parts[i].n += parts[i + 1].n;
          parts.splice(i + 1, 1);
          i -= 1;
        }
      }
      spans = parts.map(function (x, i) { return [(i ? cuts[i - 1][1] : a) * STEP, (i < cuts.length ? cuts[i][0] : z) * STEP]; });
    } else {
      let at = 0.12;
      spans = parts.map(function (x) { const s = [at, at + Math.max(0.3, x.n * 0.155)]; at = s[1] + 0.34; return s; });
    }
    const starts = [];
    const beats = [];
    parts.forEach(function (x, i) {
      const one = (spans[i][1] - spans[i][0]) / Math.max(1, x.n);
      let at = spans[i][0];
      x.words.forEach(function (wi) {
        starts[wi] = at;
        words[wi].moras.forEach(function (m) {
          const r = ROMAJI.toRomaji(m).replace(/[^a-z]/g, "");
          beats.push({ at: at, end: at + one, vowel: /[aiueo]$/.test(r) ? r.slice(-1) : m === "ー" ? "-" : "n" });
          at += one;
        });
      });
    });
    beats.forEach(function (b, i) { if (b.vowel === "-") b.vowel = i ? beats[i - 1].vowel : "a"; });
    return { words: starts, beats: beats, end: buf ? Math.max(buf.duration, spans[spans.length - 1][1]) : spans[spans.length - 1][1] + 0.1, loud: loud };
  }
  const MOUTHS = { a: [0.8, 1], i: [0.24, 1.2], u: [0.24, 0.62], e: [0.46, 1.08], o: [0.55, 0.72], n: [0.04, 0.9] };

  // --- the stage ------------------------------------------------------------------------------
  let els = null;
  let run = null; // the story being played
  let raf = 0;
  let css = null;
  function styles() {
    if (css) return css;
    css = new Promise(function (ok) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = SELF.replace("/js/language-hell-story.js", "/css/language-hell-story.css");
      link.onload = ok;
      link.onerror = function () { css = null; ok(); };
      document.head.appendChild(link);
    });
    return css;
  }
  const TRANSLATE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h10M8 3v2M11 5c-1 4-4 7-8 9M5 8c1 3 3 5 6 6M13 21l4-10 4 10M14.500 18h5"/></svg>';
  function build() {
    const root = el("div", "lhs");
    root.id = "overlay-story";
    root.hidden = true;
    root.tabIndex = -1;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.innerHTML =
      '<div class="lhs-view"><div class="lhs-cam"><div class="lhs-back"></div><div class="lhs-air"></div><div class="lhs-ground"></div></div>' +
        '<div class="lhs-bubble" hidden><div class="lhs-row"></div><div class="lhs-words" lang="ja" aria-live="polite"></div><p class="lhs-mean" hidden></p><button type="button" class="lhs-tr">' + TRANSLATE + '</button><i class="lhs-next"></i></div>' +
        '<div class="lhs-replies" role="group" hidden></div></div>' +
      '<div class="lhs-title"><span></span><strong></strong></div>' +
      '<div class="lhs-way" aria-hidden="true"><i></i></div><button type="button" class="lhs-skip"></button>';
    host().stage.appendChild(root);
    const q = function (s) { return root.querySelector(s); };
    els = {
      root: root, cam: q(".lhs-cam"), back: q(".lhs-back"), air: q(".lhs-air"), ground: q(".lhs-ground"), bubble: q(".lhs-bubble"), row: q(".lhs-row"), words: q(".lhs-bubble .lhs-words"),
      mean: q(".lhs-mean"), tr: q(".lhs-tr"), replies: q(".lhs-replies"), title: q(".lhs-title"), way: q(".lhs-way"), skip: q(".lhs-skip")
    };
    els.skip.addEventListener("click", function (e) { e.stopPropagation(); if (run) finish(false); });
    els.tr.addEventListener("click", function (e) { e.stopPropagation(); meaning(els.mean.hidden); });
    els.bubble.addEventListener("click", function (e) {
      // While a question stands, a tap on its bubble says it once more; else it goes on like the rest.
      if (!run || !run.asking) return;
      e.stopPropagation();
      if (run.asking.again) run.asking.again();
    });
    root.addEventListener("click", function () { go(); });
    // Before the game's own keys: nothing typed here may reach the dungeon.
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(root);
  }
  function onKey(e) {
    if (!run || els.root.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^F\d+$/.test(e.key)) return;
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      if (!e.repeat) finish(false);
      return;
    }
    if (e.key === "Tab") {
      const all = Array.prototype.filter.call(els.root.querySelectorAll("button:not(:disabled)"), function (b) { return b.offsetParent; });
      const i = all.indexOf(document.activeElement);
      e.preventDefault();
      if (all.length) all[(i + (e.shiftKey ? (i < 0 ? 0 : all.length - 1) : 1)) % all.length].focus();
      return;
    }
    const onButton = document.activeElement && els.root.contains(document.activeElement) && document.activeElement.tagName === "BUTTON";
    if ((e.key === "Enter" || e.key === " ") && onButton) return; // the button's own click
    e.preventDefault();
    if (e.repeat) return;
    if (/^[1-3１-３]$/.test(e.key) && run.asking) {
      const n = "123".indexOf(e.key) >= 0 ? Number(e.key) : e.key.charCodeAt(0) - 0xff10;
      const b = els.replies.children[n - 1];
      if (b) b.click();
    } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") go();
  }
  // How far from the middle someone stands: the two at the sides, a third where the scene says.
  function spot(a) { return a.side ? a.side * run.gap / 2 : (run.def.third || {}).at || 0; }
  // Where everything stands. One unit of the puppets is --s pixels.
  function layout() {
    if (!run || els.root.hidden) return;
    const W = els.root.clientWidth;
    const H = els.root.clientHeight;
    if (!W || !H) return;
    const tall = W < 620 && H > W;
    const low = H < 460;
    // Room under the feet for the replies, over the heads for the bubble.
    const under = tall ? Math.max(112, Math.min(150, H * 0.2)) : low ? 62 : Math.max(96, Math.min(130, H * 0.17));
    const over = tall ? Math.max(200, H * 0.31) : low ? 120 : Math.max(170, H * 0.25);
    const foot = H - under;
    const s = Math.max(0.3, Math.min(W / (tall ? 462 : 640), (foot - over) / 396));
    const gap = Math.max(226, Math.min(330, W / s - 226));
    run.s = s;
    run.foot = foot;
    run.gap = gap;
    run.W = W;
    run.H = H;
    els.root.classList.toggle("is-tall", tall);
    els.root.classList.toggle("is-low", low);
    els.root.style.setProperty("--s", s.toFixed(4));
    els.root.style.setProperty("--top", tall ? "3.6rem" : low ? "0.5rem" : "1.1rem");
    els.root.style.setProperty("--pic", tall ? Math.round(Math.max(48, Math.min(78, H * 0.11))) + "px" : low ? "44px" : Math.round(Math.min(96, H * 0.13)) + "px");
    els.ground.style.top = foot + "px";
    els.root.style.setProperty("--fall", Math.ceil(foot + 20) + "px");
    const b = Math.max(W * 1.06 / 1200, foot / 640, (H - foot) / 250);
    run.b = b;
    const place = els.back.firstElementChild;
    if (place) {
      place.style.width = Math.ceil(1200 * b) + "px";
      place.style.height = Math.ceil(900 * b) + "px";
      place.style.left = Math.round(W / 2 - 600 * b) + "px";
      place.style.top = Math.round(foot - 664 * b) + "px";
    }
    Object.keys(run.actors).forEach(function (k) {
      const a = run.actors[k];
      a.slot.style.left = n1(spot(a) * s) + "px";
      if (!a.side) {
        const far = run.def.third || {};
        a.slot.style.bottom = n1((far.up || 0) * b) + "px";
        // Where the two stand close (a phone), the third needs height to be seen between their heads.
        a.slot.style.transform = "scale(" + (gap < CLOSE && far.tall || far.k || 1) + ")";
      }
    });
    if (run.mound) run.mound.style.marginLeft = n1(gap / 2 * s) + "px";
    Object.keys(run.props).forEach(function (id) { placeProp(run.props[id]); });
    if (run.said) placeBubble(run.said);
  }
  function n1(x) { return Math.round(x * 10) / 10; }
  function placeProp(o) {
    const c = o.o;
    // by: beside or on one of the players, wherever the screen puts them.
    // at: "place" is measured in the backdrop's own units, for a door that belongs in its arch.
    const one = c.at === "place" ? run.b : run.s;
    o.el.style.left = n1((c.x || 0) * one + (c.by ? spot(run.actors[who(c.by)]) * run.s : 0)) + "px";
    o.el.style.bottom = n1((c.y || 0) * one) + "px";
    o.el.style.setProperty("--k", (c.k || 1) * one / run.s);
  }
  function placeBubble(who) {
    const a = run.actors[who];
    const mid = spot(a) * run.s;
    // Never over a face: a long line gets smaller pictures.
    const floor = run.foot - 352 * run.s;
    for (let fit = 1; fit > 0.45; fit -= 0.12) {
      els.bubble.style.setProperty("--fit", fit.toFixed(2));
      if (els.bubble.offsetTop + els.bubble.offsetHeight <= floor) break;
    }
    const w = els.bubble.offsetWidth;
    const room = Math.max(0, (run.W - w) / 2 - 8);
    const dx = Math.max(-room, Math.min(room, mid * 0.55));
    const tail = Math.max(-w / 2 + 34, Math.min(w / 2 - 34, mid - dx));
    els.bubble.style.setProperty("--dx", n1(dx) + "px");
    els.bubble.style.setProperty("--tail", n1(tail) + "px");
    els.bubble.style.setProperty("--tip", a.side < 0 ? "20%" : a.side ? "80%" : "50%");
  }

  // --- the players on it ----------------------------------------------------------------------
  function newActor(kind, side) {
    const slot = el("div", "lhs-slot" + (side >= 0 ? " is-flipped" : "") + (side ? "" : " is-third"));
    const a = { kind: kind, side: side, slot: slot, st: { mood: "calm", act: "", hold: "", holdB: "", look: 0, wear: "", marks: [], lost: 0, gone: 0 }, at: 0, cur: Object.assign({}, A.REST), vel: {}, blink: 1 + Math.random() * 2, talk: null };
    dress(a);
    return a;
  }
  // Clothes are part of the drawing: a change of them is a new puppet in the old one's place.
  function dress(a) {
    const look = Object.assign({}, a.kind === "hero" ? host().look() : {}, (run.def.look || {})[a.kind]);
    if (a.st.wear === "green") look.skin = GREEN;
    const p = A.actor(a.kind, look, a.side >= 0);
    if (a.p) a.p.el.remove();
    a.p = p;
    a.slot.appendChild(p.el);
    hands(a);
  }
  function hands(a) {
    a.p.hold("F", a.st.hold);
    a.p.hold("B", a.st.holdB);
    a.p.mark(a.st.marks);
    a.p.show("armF", !a.st.lost);
    a.p.show("hilt", a.st.hold !== "sword");
    a.p.show("scabbard", true);
    a.slot.hidden = !!a.st.gone;
  }
  function change(a, x) {
    if (!x) return;
    const wear = a.st.wear;
    const act = a.st.act;
    Object.keys(a.st).forEach(function (k) { if (x[k] != null) a.st[k] = x[k]; });
    if (x.act != null && (x.act !== act || x.restart)) {
      a.at = run.now;
      // Entrances begin where they begin, without a slide there.
      if (x.act === "enter") a.cur.x = -430;
      if (x.act === "rise") a.cur.y = 400;
    }
    if (a.st.wear !== wear) dress(a);
    else hands(a);
    a.p.el.classList.toggle("is-rising", a.st.act === "rise" || a.st.act === "sink");
  }
  const ALIAS = { hero: 0, mon: 1, third: 2 };
  function who(k) { return k in ALIAS ? run.def.cast[ALIAS[k]] : k; }
  // Everything a step changes beside its words.
  function apply(x) {
    if (x.hero) change(run.actors.hero, x.hero);
    if (x.mon) change(run.actors[who("mon")], x.mon);
    if (x.third) change(run.actors[who("third")], x.third);
    if (x.dark != null) els.root.classList.toggle("is-dark", !!x.dark);
    (x.take || []).forEach(function (id) { if (run.props[id]) { run.props[id].el.remove(); delete run.props[id]; } });
    (x.put || []).forEach(put);
    (x.fx || []).forEach(function (f) { fx(f[0], who(f[1])); });
    if (x.sfx) host().sfx(x.sfx);
    if (x.mound && run.mound) {
      run.mound.hidden = false;
      run.mound.classList.add("is-quaking");
      later(1500, function () { if (run && run.mound) run.mound.classList.remove("is-quaking"); });
    }
    if (x.shake && !run.still) {
      els.cam.classList.remove("is-shaking");
      void els.cam.offsetWidth;
      els.cam.classList.add("is-shaking");
    }
  }
  function put(o) {
    if (run.props[o.id]) run.props[o.id].el.remove();
    const box = el("div", "lhs-prop in-" + (o.how || "pop") + (o.z ? " is-" + o.z : ""));
    box.innerHTML = A.thing(o.thing);
    els.ground.appendChild(box);
    run.props[o.id] = { el: box, o: o };
    placeProp(run.props[o.id]);
  }
  const FX = {
    heart: '<svg viewBox="0 0 40 40"><path d="M20 36C4 24 2 16 5 9C9 1 18 4 20 11C22 4 31 1 35 9C38 16 36 24 20 36Z" fill="#ef5a72"/></svg>',
    star: '<svg viewBox="0 0 40 40"><path d="M20 2L25 15L38 20L25 25L20 38L15 25L2 20L15 15Z" fill="#fde68a"/></svg>',
    dirt: '<svg viewBox="0 0 40 40"><circle cx="12" cy="20" r="8" fill="#6b4c35"/><circle cx="28" cy="26" r="6" fill="#4a3426"/></svg>',
    splash: '<svg viewBox="0 0 40 40"><path d="M20 4Q32 22 28 30Q20 40 12 30Q8 22 20 4Z" fill="#d23a30"/></svg>',
    splash2: '<svg viewBox="0 0 40 40"><path d="M20 4Q32 22 28 30Q20 40 12 30Q8 22 20 4Z" fill="#4fa8dc"/></svg>',
    rain: '<svg viewBox="0 0 40 40"><path d="M22 4L16 26" stroke="#8fc4e8" stroke-width="5" stroke-linecap="round"/></svg>',
    note: '<svg viewBox="0 0 40 40"><path d="M14 30V8L32 4V26" fill="none" stroke="#fde68a" stroke-width="4"/><circle cx="10" cy="30" r="6" fill="#fde68a"/><circle cx="28" cy="26" r="6" fill="#fde68a"/></svg>',
    smoke: '<svg viewBox="0 0 40 40"><circle cx="16" cy="22" r="11" fill="#b9b0c0"/><circle cx="27" cy="16" r="9" fill="#cfc8d6"/></svg>',
    confetti: '<svg viewBox="0 0 40 40"><rect x="4" y="6" width="10" height="7" fill="#e2574a" transform="rotate(24 9 9)"/><rect x="24" y="4" width="10" height="7" fill="#6fc3df" transform="rotate(-20 29 8)"/><rect x="10" y="24" width="10" height="7" fill="#f2b84a" transform="rotate(-34 15 27)"/><rect x="27" y="24" width="9" height="7" fill="#8fd08a" transform="rotate(12 31 27)"/></svg>',
    puff: '<svg viewBox="0 0 40 40"><circle cx="14" cy="22" r="11" fill="#fffdf6"/><circle cx="26" cy="18" r="12" fill="#f0ecf6"/><circle cx="24" cy="28" r="9" fill="#fffdf6"/></svg>'
  };
  function fx(kind, name) {
    if (run.still && !{ heart: 1, star: 1, note: 1, confetti: 1 }[kind]) return;
    const a = run.actors[name];
    const n = kind === "puff" ? 7 : 6;
    const box = el("div", "lhs-fx is-" + kind);
    box.style.left = n1(spot(a) * run.s) + "px";
    box.style.bottom = n1({ dirt: 30, splash: 210, puff: 230, heart: 330, star: 300, splash2: 240, rain: 420, note: 330, smoke: 370, confetti: 380 }[kind] * run.s) + "px";
    let html = "";
    for (let i = 0; i < n; i += 1) html += FX[kind].replace("<svg", '<svg style="--x:' + Math.round((i - (n - 1) / 2) * 46 * run.s) + "px;--y:" + Math.round((i % 3 - 1) * 60 * run.s) + "px;--d:" + (kind === "puff" ? 0 : (i * 0.37 % 0.5).toFixed(2)) + 's;margin-left:' + Math.round((i - (n - 1) / 2) * 26 * run.s) + 'px"');
    box.innerHTML = html;
    els.ground.appendChild(box);
    later(run.still ? 1500 : 2100, function () { box.remove(); });
  }

  // Each frame: what a puppet should look like now, and a springy step towards it.
  const SOFT = { open: 1, mw: 1, lid: 1, joy: 1, out: 1, smile: 1, lookX: 1, lookY: 1, blush: 1, sweat: 1, tears: 1 };
  function pose(a, dt) {
    const q = Object.assign({}, A.REST, MOODS[a.st.mood]);
    const s = run.still ? STILL[a.st.act] || 0.12 : run.now - a.at;
    const now = run.now + a.side;
    q.sheath = 0;
    // They look at each other; a listener's eyes rest on the one who speaks.
    if (!MOODS[a.st.mood].lookX) q.lookX = 0.45;
    if (!run.still) {
      q.bodyY += wave(now * 2.1) * 1.8;
      q.headRot += wave(now * 1.3) * 1.3;
      q.fy += wave(now * 2.1) * 2;
    }
    if (ACTS[a.st.act]) ACTS[a.st.act](q, s, run.gap);
    if (a.st.look) q.lookX = a.st.look;
    // Speaking: the vowel's shape, as loud as the clip is there.
    const k = a.talk;
    if (k && !q.keepMouth) {
      const at = run.now - k.from;
      let b = null;
      for (let i = 0; i < k.time.beats.length; i += 1) if (at >= k.time.beats[i].at && at < k.time.beats[i].end) b = k.time.beats[i];
      const m = b ? MOUTHS[b.vowel] : [0, 1];
      const loud = k.time.loud ? Math.min(1, (k.time.loud[Math.floor(at / STEP)] || 0) * 2.2) : 1;
      if (run.still) { q.open = 0.4; } else {
        q.open = m[0] * loud;
        q.mw *= b ? m[1] : 1;
        q.smile *= 0.7;
        q.headRot += wave(at * 9) * 1.6 * loud;
        q.bodyY -= loud * 1.5;
      }
      if (q.joy) q.joy = at > 0.5 && b ? 0.2 : 1;
    }
    // Blinks.
    a.blink -= dt;
    if (a.blink < 0) a.blink = 2 + Math.random() * 3;
    if (a.blink < 0.13 && !run.still) q.lid = 1;
    const c = a.cur;
    const jump = run.still;
    Object.keys(q).forEach(function (key) {
      const to = q[key];
      if (typeof to !== "number" || key === "over" || key === "free") { c[key] = to; return; }
      if (c[key] == null) c[key] = 0;
      if (jump) { c[key] = to; return; }
      if (SOFT[key]) { c[key] += (to - c[key]) * (1 - Math.exp(-dt * (key === "open" || key === "lid" || key === "mw" ? 34 : 13))); return; }
      const v = a.vel[key] || 0;
      const nv = v + ((to - c[key]) * 260 - v * 23) * dt;
      a.vel[key] = nv;
      c[key] += nv * dt;
    });
    c.over = q.over || 0;
    c.joy = c.joy && !q.joy && c.joy < 0.02 ? 0 : c.joy;
    if (!("joy" in q)) c.joy = 0;
    if (!("out" in q)) c.out = 0;
    c.handF = q.handF || "fist";
    c.handB = q.handB || "fist";
    if (a.st.hold) c.handF = "fist";
    a.p.set(c);
  }
  function frame(ts) {
    raf = 0;
    if (!run) return;
    const dt = Math.min(0.05, run.last ? (ts - run.last) / 1000 : 0.016) * run.speed;
    run.last = ts;
    run.now += dt;
    run.still = host().still();
    els.root.classList.toggle("is-still", run.still);
    Object.keys(run.actors).forEach(function (k) {
      const a = run.actors[k];
      if (a.st.gone) return;
      // Small steps keep the springs steady on a slow phone.
      const n = Math.max(2, Math.ceil(dt / 0.02));
      for (let i = 0; i < n; i += 1) pose(a, dt / n);
    });
    if (run.voice) run.voice();
    raf = window.requestAnimationFrame(frame);
  }

  // --- time: everything waits here, and a tap or a key ends the wait ------------------------------
  function later(ms, fn) {
    const mine = run;
    const id = window.setTimeout(function () { if (run === mine) fn(); }, ms / (mine ? mine.speed : 1));
    if (mine) mine.timers.push(id);
    return id;
  }
  const GONE = {}; // thrown through a story that was left
  // open: with the meaning on show it waits for the tap.
  function pause(ms, open) {
    const mine = run;
    return new Promise(function (ok, no) {
      const done = function (late) {
        if (open && late === "time" && mine.held) return;
        window.clearTimeout(id);
        mine.go = null;
        if (run === mine) ok(); else no(GONE);
      };
      const id = window.setTimeout(done, ms / mine.speed, "time");
      mine.timers.push(id);
      mine.go = done;
      mine.leave = function () { no(GONE); };
    });
  }
  function go() { if (run && run.go && run.now > 0.25) run.go("tap"); }

  // --- words in the bubble ------------------------------------------------------------------------
  function picBox(spec, speaker) {
    const o = typeof spec === "string" ? { pic: spec } : spec;
    const box = el("span", "lhs-pics" + (o.no ? " is-no" : "") + (o.q ? " is-q" : ""));
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = A.pic(o.pic, speaker);
    return box;
  }
  // row: where the pictures go when not over their words (a phone: one large row on top).
  function fillWords(box, words, pics, speaker, row) {
    box.textContent = "";
    return words.map(function (w, i) {
      const n = el("span", "lhs-word");
      if (pics && pics[i]) n.pic = (row || n).appendChild(picBox(pics[i], speaker));
      n.appendChild(el("b", "", w.text));
      if (w.romaji) n.appendChild(el("small", "", w.romaji));
      box.appendChild(n);
      return n;
    });
  }
  function meaning(on) {
    els.mean.hidden = !on;
    els.tr.setAttribute("aria-pressed", on ? "true" : "false");
    els.root.classList.toggle("is-mean", on);
    if (run && run.held && !on && !run.asking) later(900, go);
    if (run) run.held = on;
    if (run && run.said) placeBubble(run.said);
  }
  function bubble(step, speaker, words) {
    els.row.textContent = "";
    const nodes = fillWords(els.words, words, step.pics, speaker, els.root.classList.contains("is-tall") ? els.row : null);
    els.mean.textContent = host().gloss(step.say);
    els.mean.hidden = true;
    els.root.classList.remove("is-mean");
    els.tr.setAttribute("aria-pressed", "false");
    run.held = false;
    els.title.classList.remove("is-on");
    els.bubble.hidden = false;
    els.bubble.classList.remove("is-done", "is-in");
    run.said = speaker;
    placeBubble(speaker);
    void els.bubble.offsetWidth;
    els.bubble.classList.add("is-in");
    return nodes;
  }
  function camera(k) {
    els.cam.classList.toggle("to-left", !!k && run.actors[k].side < 0);
    els.cam.classList.toggle("to-right", !!k && run.actors[k].side > 0);
  }
  function light(n) {
    n.classList.add("is-lit");
    if (n.pic) n.pic.classList.add("is-lit");
  }
  // The clip starts, the words light up. Returns the timing.
  function voice(step, speaker, words, nodes, buf) {
    const time = timing(words, buf);
    const a = run.actors[speaker];
    const cues = Object.assign({}, step.cues);
    host().stop();
    if (buf) host().playBuf(buf);
    else if (!host().muted()) host().say(step.say, clipOf(speaker));
    a.talk = { from: run.now, time: time };
    let lit = -1;
    run.voice = function () {
      const at = run.now - a.talk.from;
      let now = -1;
      time.words.forEach(function (w, i) { if (at >= w - 0.03) now = i; });
      while (lit < now) {
        lit += 1;
        light(nodes[lit]);
        nodes[lit].classList.add("is-now");
        if (lit) nodes[lit - 1].classList.remove("is-now");
        if (cues[lit]) { apply(cues[lit]); delete cues[lit]; }
      }
      if (at >= time.end) hush();
    };
    return time;
  }
  // The line is over (or cut short): all words lit, all its cues done.
  function hush() {
    if (!run || !run.voice) return;
    run.voice = null;
    Object.keys(run.actors).forEach(function (k) { run.actors[k].talk = null; });
    els.words.querySelectorAll(".lhs-word").forEach(function (n) {
      light(n);
      n.classList.remove("is-now");
    });
  }
  function clipOf(speaker) { return speaker === "hero" ? "warrior" : speaker; }
  function clip(speaker, raw) {
    if (host().muted()) return Promise.resolve(null);
    const mine = run;
    const key = speaker + raw;
    if (!mine.clips[key]) mine.clips[key] = host().load(clipOf(speaker), raw).catch(function () { return null; });
    // A slow line does not hold the story up for long.
    return Promise.race([mine.clips[key], new Promise(function (ok) { window.setTimeout(ok, 2500, null); })]);
  }
  function mustBe(mine) { if (run !== mine) throw GONE; }

  async function speak(step) {
    const mine = run;
    const speaker = who(step.who);
    const buf = await clip(speaker, step.say);
    mustBe(mine);
    apply(step);
    const own = {};
    ["mood", "act", "hold", "wear"].forEach(function (k) { if (step[k] != null) own[k] = step[k]; });
    change(run.actors[speaker], own);
    camera(speaker);
    const words = wordsOf(step.say);
    const nodes = bubble(step, speaker, words);
    const time = voice(step, speaker, words, nodes, buf);
    const reading = 620 + words.reduce(function (n, w) { return n + w.moras.length; }, 0) * 38;
    const all = Object.keys(step.cues || {});
    await pause(time.end * 1000 + 40);
    // Cut short: what the rest of the line would have changed still happens.
    const lit = els.words.querySelectorAll(".is-lit").length;
    all.forEach(function (i) { if (Number(i) >= lit) apply(step.cues[i]); });
    const cut = !!run.voice;
    hush();
    if (cut) host().stop();
    els.bubble.classList.add("is-done");
    if (!cut || run.held) await pause(reading, true);
  }

  // --- the hero answers ------------------------------------------------------------------------------
  function snapshot() {
    const s = { props: Object.keys(run.props).map(function (id) { return Object.assign({}, run.props[id].o, { how: "none" }); }), actors: {} };
    Object.keys(run.actors).forEach(function (k) { s.actors[k] = Object.assign({}, run.actors[k].st, { marks: run.actors[k].st.marks.slice() }); });
    return s;
  }
  function restore(s) {
    apply({ take: Object.keys(run.props), put: s.props });
    Object.keys(s.actors).forEach(function (k) { change(run.actors[k], s.actors[k]); });
  }
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function showReplies(list, tried, pics, pick) {
    els.replies.textContent = "";
    els.replies.setAttribute("aria-label", t("reply"));
    list.forEach(function (r, i) {
      const b = el("button", "lhs-reply" + (tried.indexOf(r) >= 0 ? " is-tried" : ""));
      b.type = "button";
      b.disabled = tried.indexOf(r) >= 0; // said once, that joke is told
      b.style.setProperty("--i", i);
      if (pics || tried.indexOf(r) >= 0) b.appendChild(picBox(r.pic, "hero"));
      const side = el("span", "");
      const w = el("span", "lhs-words");
      w.lang = "ja";
      fillWords(w, wordsOf(r.say));
      side.appendChild(w);
      side.appendChild(el("em", "", host().gloss(r.say)));
      b.appendChild(side);
      b.appendChild(el("kbd", "", String(i + 1)));
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        pick(r);
      });
      els.replies.appendChild(b);
    });
    els.replies.hidden = false;
  }
  async function ask(step) {
    const mine = run;
    const question = step.of || run.question; // of: another line than the last one is the question
    apply(step);
    if (!step.hero) change(run.actors.hero, { act: "think", mood: "calm", hold: "" });
    const before = snapshot();
    const list = shuffled(step.ask);
    const tried = [];
    for (;;) {
      camera(null);
      // The question stays up while you think (after a wrong answer it is asked again).
      const askAgain = function () {
        const words = wordsOf(question.say);
        const nodes = bubble(question, who(question.who), words);
        const q = Object.assign({}, question, { cues: null });
        clip(who(question.who), question.say).then(function (buf) { if (run === mine && run.asking) voice(q, who(question.who), words, nodes, buf); });
      };
      if (question && tried.length) askAgain();
      else if (question && els.bubble.hidden) bubble(question, who(question.who), wordsOf(question.say)).forEach(light);
      let choice = null;
      await new Promise(function (ok, no) {
        run.asking = { again: function () { if (question) askAgain(); } };
        run.go = null;
        run.leave = function () { no(GONE); };
        showReplies(list, tried, step.pics, function (r) {
          if (!run || !run.asking) return;
          choice = r;
          ok();
        });
      });
      mustBe(mine);
      run.asking = null;
      els.replies.hidden = true;
      if (els.root.contains(document.activeElement)) els.root.focus({ preventScroll: true });
      hush();
      host().stop();
      run.asked.push([choice.say, !!choice.ok]);
      await speak({ who: "hero", say: choice.say, pics: onePic(choice), mood: choice.mood, act: choice.act, hold: choice.hold, wear: choice.wear, fx: choice.fx });
      if (choice.ok) {
        if (choice.then) { els.bubble.hidden = true; await steps(choice.then); }
        return;
      }
      els.bubble.hidden = true;
      await steps(choice.oops);
      if (tried.indexOf(choice) < 0) tried.push(choice);
      restore(before);
    }
  }
  // What the hero says: the picture stands over the word that carries the reply.
  function onePic(r) {
    const n = wordsOf(r.say).length;
    const o = {};
    o[n > 1 ? 1 : 0] = r.pic;
    return o;
  }

  async function steps(list, top) {
    for (let i = 0; i < list.length; i += 1) {
      const x = list[i];
      run.count += 1;
      if (top) els.way.style.setProperty("--f", (i / list.length).toFixed(3));
      if (x.ask) await ask(x);
      else if (x.say) {
        if (who(x.who) !== "hero" && top) run.question = Object.assign({ cues: null }, x, { cues: null });
        await speak(x);
      } else {
        els.bubble.hidden = true;
        run.said = "";
        camera(null);
        apply(x);
        await pause(x.beat);
      }
    }
  }

  // --- a whole story ----------------------------------------------------------------------------------
  function has(n) { return !!SCENES[n]; }
  function air(place) {
    const kind = A.AIR[place];
    let s = "";
    if (!kind) return s;
    for (let i = 0; i < 12; i += 1) {
      s += kind === "petal" ? '<i class="is-petal" style="left:' + (18 + i * 8) + "%;top:0;animation-delay:" + (-i * 1.7).toFixed(1) + "s;animation-duration:" + (8 + i % 4 * 1.6) + 's"></i>'
        : '<i class="is-firefly" style="left:' + (5 + i * 37 % 90) + "%;top:" + (58 + i * 23 % 34) + "%;animation-delay:" + (-i * 1.3).toFixed(1) + 's"></i>';
    }
    return s;
  }
  // Every spoken line of a story: fn(speaker as the scene names them, line).
  function eachLine(list, fn) {
    list.forEach(function (x) {
      if (x.say) fn(x.who || "hero", x.say);
      [x.ask, x.then, x.oops].forEach(function (y) { if (y) eachLine(y, fn); });
    });
  }
  // Ahead of time, while the hero is still in town: the styles, the backdrop and the clips.
  let kept = null; // { n, box }: a backdrop drawn and waiting
  function warm(n) {
    if (run || !has(n) || (kept && kept.n === n)) return;
    kept = { n: n, box: el("div", "") };
    kept.box.innerHTML = A.place(SCENES[n].place);
    styles();
    if (host().muted()) return;
    eachLine(SCENES[n].steps, function (k, raw) {
      host().load(clipOf(k in ALIAS ? SCENES[n].cast[ALIAS[k]] : k), raw).catch(function () { /* asked again when it is said */ });
    });
  }
  async function play(n, opt) {
    if (run || !has(n)) return false;
    const def = SCENES[n];
    const mine = run = {
      n: n, def: def, opt: opt || {}, actors: {}, props: {}, clips: {}, timers: [], now: 0, last: 0, s: 1, gap: 260, still: host().still(),
      go: null, leave: null, asking: null, said: "", question: null, voice: null, held: false, asked: [], count: 0, from: "", speed: (opt && opt.speed) || 1
    };
    if (!mine.opt.guest) mine.from = host().enter();
    if (!els) build();
    els.root.classList.remove("is-up", "is-moving", "is-mean", "is-dark");
    els.root.classList.toggle("is-still", mine.still);
    els.root.setAttribute("aria-label", t("story", { n: n }));
    els.skip.textContent = t("skip");
    els.tr.setAttribute("aria-label", t("mean"));
    els.tr.title = t("mean");
    els.title.querySelector("span").textContent = String(n);
    els.title.querySelector("strong").textContent = host().sceneName(n);
    els.way.style.setProperty("--f", 0);
    els.bubble.hidden = true;
    els.replies.hidden = true;
    await styles();
    if (run !== mine) return false;
    els.root.hidden = false;
    els.title.classList.add("is-on");
    if (kept && kept.n === n) els.back.replaceChildren(kept.box.firstElementChild);
    else els.back.innerHTML = A.place(def.place);
    kept = null;
    els.air.innerHTML = air(def.place);
    els.ground.style.setProperty("--rim", A.LIGHT[def.place] || "transparent");
    els.ground.textContent = "";
    def.cast.forEach(function (k, i) {
      const a = mine.actors[k] = newActor(k, [-1, 1, 0][i]);
      els.ground.appendChild(a.slot);
    });
    if (/table|desk|tea/.test(def.set)) els.ground.insertAdjacentHTML("beforeend", A.table(def.set));
    if (def.set === "mound") {
      els.ground.insertAdjacentHTML("beforeend", A.mound());
      mine.mound = els.ground.lastElementChild;
      mine.mound.hidden = true;
    }
    // The first look: as the first step begins, not a pose nobody chose.
    Object.keys(mine.actors).forEach(function (k) { mine.actors[k].st.gone = 1; hands(mine.actors[k]); });
    layout();
    els.root.focus({ preventScroll: true });
    if (!raf) raf = window.requestAnimationFrame(frame);
    // The clips of the whole story, so that no line has to wait.
    eachLine(def.steps, function (k, raw) { clip(who(k), raw); });
    try {
      // No title card: the curtain opens at once and the place wears the scene's name for a moment.
      later(1000, function () { els.title.classList.remove("is-on"); });
      def.cast.slice(0, 2).forEach(function (k) { change(mine.actors[k], { gone: 0 }); });
      els.root.classList.add("is-moving", "is-up");
      await steps(def.steps, true);
      els.way.style.setProperty("--f", 1);
      finish(true);
    } catch (err) {
      if (err !== GONE) {
        // A broken story must not lock the game.
        if (run === mine) finish(false);
        throw err;
      }
    }
    return true;
  }
  // The curtain, then back to the game.
  function finish(all) {
    const mine = run;
    if (!mine) return;
    host().stop();
    mine.timers.forEach(function (id) { window.clearTimeout(id); });
    run = null;
    if (mine.leave) mine.leave();
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    els.bubble.hidden = true;
    els.replies.hidden = true;
    els.title.classList.remove("is-on");
    els.root.classList.add("is-moving");
    els.root.classList.remove("is-up");
    window.setTimeout(function () {
      els.root.hidden = true;
      els.back.textContent = "";
      els.air.textContent = "";
      els.ground.textContent = "";
      if (!mine.opt.guest) host().leave(mine.from);
      if (mine.opt.onEnd) mine.opt.onEnd(!!all);
    }, mine.still ? 0 : all ? 700 : 380);
  }

  styles(); // on its way before the first curtain

  window.LANGUAGE_HELL_STORY = {
    has: has, warm: warm, play: play, stop: function () { finish(false); }, TEXT: TEXT,
    playing: function () { return run ? run.n : 0; },
    // Play-tests: what has been answered, what is waited for.
    state: function () { return run && { n: run.n, asking: !!run.asking, asked: run.asked, said: run.said, count: run.count, now: run.now, s: run.s, gap: run.gap }; },
    MOODS: MOODS, ACTS: ACTS, wordsOf: wordsOf, timing: timing
  };
}());
