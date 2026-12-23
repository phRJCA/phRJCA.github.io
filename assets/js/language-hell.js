(function () {
  const canvas = document.getElementById("hell-canvas");
  const stage = document.getElementById("hell-stage");
  if (!canvas || !stage || !window.LANGUAGE_HELL_DATA || !window.LANGUAGE_HELL_GEN || !window.LANGUAGE_HELL_I18N) return;

  const DATA = window.LANGUAGE_HELL_DATA;
  const GEN = window.LANGUAGE_HELL_GEN;
  const KIND = GEN.KIND;
  const T = DATA.tuning;
  const SAVE = "rjca-language-hell";
  const TW = 64;
  const TH = 32;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const I18N = window.LANGUAGE_HELL_I18N;
  const UI = I18N.ui;

  function lang() {
    return window.RJCA_I18N ? window.RJCA_I18N.getLang() : "en";
  }
  function t(key, vars) {
    const pack = UI[lang()] || UI.en;
    // Studying Japanese, a "<key>Ja" text (if any) replaces the English-study wording.
    let ja = false;
    try { ja = isJa(); } catch (err) { /* before the study setting loads */ }
    let s = (ja && (pack[key + "Ja"] || UI.en[key + "Ja"])) || pack[key] || UI.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return lang() === "kr" ? I18N.krParticles(s) : s;
  }

  // Floor theme in the interface language; DATA.themes holds the English name.
  function themeName(n) {
    const key = "theme" + n;
    const s = t(key);
    if (s !== key) return s;
    return DATA.themes[n] ? DATA.themes[n].name : "";
  }

  const els = {
    hud: document.getElementById("hell-hud"),
    place: document.getElementById("hell-place"),
    xp: document.getElementById("hell-xp"),
    xpBar: document.getElementById("hell-xp-bar"),
    xpText: document.getElementById("hell-xp-text"),
    life: document.getElementById("hell-life-text"),
    mana: document.getElementById("hell-mana-text"),
    lifeOrb: document.getElementById("hell-life"),
    manaOrb: document.getElementById("hell-mana"),
    lifeFill: document.getElementById("hell-life-fill"),
    manaFill: document.getElementById("hell-mana-fill"),
    hurtFlash: document.getElementById("hell-hurt"),
    belt: document.getElementById("hell-belt"),
    spell: document.getElementById("hell-spell-btn"),
    speakBtn: document.getElementById("hell-speak-btn"),
    charBtn: document.getElementById("hell-char-btn"),
    invBtn: document.getElementById("hell-inv-btn"),
    bookBtn: document.getElementById("hell-book-btn"),
    bestiaryBtn: document.getElementById("hell-bestiary-btn"),
    gold: document.getElementById("hell-gold"),
    mute: document.getElementById("hell-mute"),
    vol: document.getElementById("hell-vol"),
    volLabel: document.getElementById("hell-vol-label"),
    zoomOut: document.getElementById("hell-zoom-out"),
    zoomIn: document.getElementById("hell-zoom-in"),
    mapBtn: document.getElementById("hell-map-btn"),
    typeBtn: document.getElementById("hell-type-btn"),
    typeIn: document.getElementById("hell-type-in"),
    restart: document.getElementById("hell-restart"),
    toast: document.getElementById("hell-toast"),
    srStatus: document.getElementById("hell-sr-status"),
    srCombat: document.getElementById("hell-sr-combat"),
    srFoes: document.getElementById("hell-sr-foes"),
    title: document.getElementById("overlay-title"),
    saves: document.getElementById("overlay-saves"),
    char: document.getElementById("overlay-char"),
    inv: document.getElementById("overlay-inv"),
    book: document.getElementById("overlay-book"),
    bestiary: document.getElementById("overlay-bestiary"),
    talk: document.getElementById("overlay-talk"),
    pause: document.getElementById("overlay-pause"),
    dead: document.getElementById("overlay-dead"),
    won: document.getElementById("overlay-won"),
    tutor: document.getElementById("overlay-tutor"),
    kana: document.getElementById("overlay-kana"),
    party: document.getElementById("overlay-party"),
    fest: document.getElementById("overlay-fest"),
    words: document.getElementById("overlay-words"),
    summary: document.getElementById("overlay-summary"),
    talkName: document.getElementById("talk-name"),
    talkBody: document.getElementById("talk-body"),
    talkGold: document.getElementById("talk-gold"),
    talkShop: document.getElementById("talk-shop"),
    charTitle: document.getElementById("char-title"),
    charClass: document.getElementById("char-class"),
    charLeft: document.getElementById("char-left"),
    charRight: document.getElementById("char-right"),
    charPoints: document.getElementById("char-points"),
    invTitle: document.getElementById("inv-title"),
    invGold: document.getElementById("inv-gold"),
    invEq: document.getElementById("inv-eq"),
    invGrid: document.getElementById("inv-grid"),
    invItems: document.getElementById("inv-items"),
    bookTitle: document.getElementById("book-title"),
    bookGrid: document.getElementById("book-grid"),
    bookInfo: document.getElementById("book-info"),
    bestiaryTitle: document.getElementById("bestiary-title"),
    bestiaryList: document.getElementById("bestiary-list"),
    bestiaryBody: document.getElementById("bestiary-body"),
    drag: document.getElementById("hell-drag"),
    tip: document.getElementById("hell-tip"),
  };

  let hero = null;
  let level = null;
  let monsters = [];
  let mode = "title";
  // Mini games opened from the title card (no town, no dungeon, no saving): see openMiniGames.
  let gamesOnly = false;
  let deathLoss = 0;
  // This trip into the cathedral: reset when leaving town.
  let run = newRun();
  let tutorStep = 0;
  let tutorTyped = "";
  let tutorTip = "";
  let keyBusyShown = false;
  let lowLifeHinted = false;
  let leftPanel = null;
  let rightPanel = null;
  let bestiarySel = null;
  let path = [];
  let pendingTalk = null;
  let pendingLoot = null;
  let shopNpc = null;
  let shopView = "menu";
  let drag = null;
  let hold = false;
  let mouse = { x: -1, y: -1, tileX: 0, tileY: 0 };
  let cam = { x: 0, y: 0 };
  let typed = "";
  let target = null;
  // The enemy chosen with ] / [ instead of a first letter: its label lights up and the letters
  // typed next go to it while they fit its line.
  let picked = null;
  let casting = false;
  let chant = "";
  let spellGoal = "";
  // A kana line ending in ん completes on a single "n"; swallow the second n of "nn".
  let swallowN = false;
  // That second n also started a line beginning with n (な, に...): if a later key of that line
  // misses (ありがとう typed as "nari..." after "na" matched a な line), it was the IME-style
  // "nn" after all: it is dropped and the letters after it are read as a fresh start.
  let extraN = false;
  let toastTimer = 0;
  // A panel key (I, C, B, L, M, Z) this soon after another letter is typing, not a shortcut.
  const LETTER_BURST_MS = 1200;
  let lastLetterAt = -1e9;
  let lastKeyAt = 0;
  let chantKeyAt = 0; // the last key typed into the Simplify chant (for its stall tip)
  // A learner who stops mid-line at a tricky kana (ん before a vowel, っ, ー, small ゃ) gets its
  // tip after TIP_STALL seconds without a key, once per stall (tipStallAt = the key it followed).
  const TIP_STALL = 4;
  let tipStallAt = 0;
  let tutorKeyAt = 0;
  let last = 0;
  let fx = [];
  let explored = [];
  let lit = [];
  let distMap = [];
  let drops = [];
  let objects = [];
  let objTarget = null;
  let dungeonMem = {};
  let nextUid = 1;
  const MUTE_KEY = "rjca-language-hell-mute";
  const HINT_KEY = "rjca-language-hell-hints";
  const VOICE_KEY = "rjca-language-hell-voice";
  const CALM_KEY = "rjca-language-hell-calm";
  const SPEAK_KEY = "rjca-language-hell-speak";
  // What the player is learning: "en" (type English, the original game) or "ja" (type
  // Japanese kana lines in romaji). See language-hell-romaji.js and language-hell-ja-data.js.
  const STUDY_KEY = "rjca-language-hell-study";
  const STUDIES = ["en", "ja"];
  const ROMAJI = window.LANGUAGE_HELL_ROMAJI || null;
  const DATA_JA = window.LANGUAGE_HELL_DATA_JA || null;
  let study = "en";
  try {
    if (STUDIES.indexOf(localStorage.getItem(STUDY_KEY)) >= 0) study = localStorage.getItem(STUDY_KEY);
  } catch (err) { /* ignore */ }
  if (!ROMAJI || !DATA_JA) study = "en";
  // The Japanese study's default name, 勇者 (yuusha): in a Japanese line it carries its reading, so it
  // shows with furigana and is typed (and spoken) as ゆうしゃ; an English line says "Hero" instead.
  const JA_HERO = "勇者";
  function isJa() {
    return study === "ja";
  }
  // Romaji under kana lines (study=ja): "auto" shows it while a line has kana not yet learned
  // at the kana school, "always" / "off" override. Stored "auto" | "1" | "0"; the old on/off
  // toggle's "1" (or nothing) means auto.
  const ROMAJI_HINT_KEY = "rjca-language-hell-romaji";
  const ROMAJI_MODES = ["auto", "always", "off"];
  let romajiMode = "auto";
  try {
    const rm = localStorage.getItem(ROMAJI_HINT_KEY);
    romajiMode = rm === "0" ? "off" : rm === "always" ? "always" : "auto";
  } catch (err) { /* ignore */ }
  // Furigana over kanji words (study=ja), independent of the romaji hints: "auto" fades each
  // word's reading as the player types it cleanly (see kanjiStage), "always" / "off" override.
  const FURIGANA_KEY = "rjca-language-hell-furigana";
  const FURIGANA_MODES = ["auto", "always", "off"];
  let furiganaMode = "auto";
  try {
    const fm = localStorage.getItem(FURIGANA_KEY);
    if (FURIGANA_MODES.indexOf(fm) >= 0) furiganaMode = fm;
  } catch (err) { /* ignore */ }
  // Japanese Speak mode (language-hell-speak-ja.js) routes by this.
  window.LANGUAGE_HELL_STUDY = function () { return study; };
  // Speak mode in Japanese needs language-hell-speak-ja.js.
  function speakUnavailable() {
    return isJa() && !window.LANGUAGE_HELL_SPEAK_JA;
  }
  // Japanese talk packs as kana strings (the same shape as DATA.talks) plus an index from
  // each kana line to its { ja, romaji, en, kr } entry, for meanings and romaji hints.
  const JA_TALKS = {};
  const JA_INDEX = {};
  // Scenes (DATA_JA talks entries' scene: n, in course order): JA_SCENE[talk][floor] runs beside
  // JA_TALKS with each line's scene (SCENES below lists every line of a scene once).
  const JA_SCENE = {};
  // The scenes of each study: map (talk, floor: each line's scene), lines (scene: its lines), max,
  // and lesson (what each step of the Course setting opens).
  const SCENES = { ja: { map: JA_SCENE, lines: {}, max: 1 }, en: { map: {}, lines: {}, max: 1 } };
  function noteLine(set, n, raw) {
    set.max = Math.max(set.max, n);
    const list = set.lines[n] = set.lines[n] || [];
    if (list.indexOf(raw) < 0) list.push(raw);
    return n;
  }
  (function indexJa() {
    if (!DATA_JA) return;
    function add(e) { if (e && e.ja && !JA_INDEX[e.ja]) JA_INDEX[e.ja] = e; }
    Object.keys(DATA_JA.talks || {}).forEach(function (talk) {
      const pack = DATA_JA.talks[talk] || {};
      JA_TALKS[talk] = {};
      JA_SCENE[talk] = {};
      Object.keys(pack).forEach(function (floor) {
        JA_TALKS[talk][floor] = (pack[floor] || []).map(function (e) { add(e); return e.ja; });
        JA_SCENE[talk][floor] = (pack[floor] || []).map(function (e) {
          return noteLine(SCENES.ja, e.scene | 0 || 1, e.ja);
        });
      });
    });
    add(DATA_JA.tutor);
    Object.keys(DATA_JA.town || {}).forEach(function (key) { add(DATA_JA.town[key]); });
    Object.keys(DATA_JA.words || {}).forEach(function (w) { add(DATA_JA.words[w]); });
  })();
  // English: DATA.talks is scene 1, then the scenes of language-hell-en-scenes.js.
  const EN_SCENES = window.LANGUAGE_HELL_EN_SCENES || null;
  const EN_TALKS = {};
  (function indexEn() {
    const map = SCENES.en.map;
    Object.keys(DATA.talks || {}).forEach(function (talk) {
      EN_TALKS[talk] = {};
      map[talk] = {};
      Object.keys(DATA.talks[talk]).forEach(function (floor) {
        EN_TALKS[talk][floor] = DATA.talks[talk][floor].slice();
        map[talk][floor] = EN_TALKS[talk][floor].map(function (raw) { return noteLine(SCENES.en, 1, raw); });
      });
    });
    if (EN_SCENES) EN_SCENES.each(function (l, talk, floor, n) {
      if (!EN_TALKS[talk] || !EN_TALKS[talk][floor]) return;
      EN_TALKS[talk][floor].push(l[0]);
      map[talk][floor].push(noteLine(SCENES.en, n, l[0]));
    });
  })();
  function sceneSet() { return isJa() ? SCENES.ja : SCENES.en; }
  function sceneName(n) {
    if (isJa()) return t("scene" + n);
    const x = EN_SCENES && EN_SCENES.names[n];
    return x ? x[lang()] || x.en : "";
  }
  const SPEAK = window.LANGUAGE_HELL_SPEAK || null;
  // Kana school (Learn Japanese only): see language-hell-kana.js.
  const KANA = window.LANGUAGE_HELL_KANA || null;
  // The English town's games hall (language-hell-party.js).
  const PARTY = window.LANGUAGE_HELL_PARTY || null;
  const WORDS = window.LANGUAGE_HELL_WORDS || null; // the word school (Learn English)
  // Learn Japanese: the Lantern Festival grounds west of the plaza (language-hell-festival.js).
  const FEST = window.LANGUAGE_HELL_FESTIVAL || null;
  const GLOSS = I18N.gloss;
  const HINT_MODES = ["always", "after", "off"];
  let hintMode = "always";
  let voiceOnTarget = true;
  let calm = false;
  let speakOn = false;
  let kanaSpeakLoading = false;
  let speakHands = false; // hands-free: no key, the game listens whenever you talk
  try {
    if (HINT_MODES.indexOf(localStorage.getItem(HINT_KEY)) >= 0) hintMode = localStorage.getItem(HINT_KEY);
    voiceOnTarget = localStorage.getItem(VOICE_KEY) !== "0";
    calm = localStorage.getItem(CALM_KEY) === "1";
    speakOn = !!SPEAK && (localStorage.getItem(SPEAK_KEY) === "1" || localStorage.getItem(SPEAK_KEY) === "2");
    speakHands = speakOn && localStorage.getItem(SPEAK_KEY) === "2";
  } catch (err) { /* ignore */ }
  const VOL_KEY = "rjca-language-hell-vol";
  // Peak headroom for the vol slider; default mid (~0.5) lands near the old fixed loudness.
  const MASTER_GAIN = 0.48;
  const ZOOM_KEY = "rjca-language-hell-zoom";
  function zoomForTiles(n) {
    const h = canvas && canvas.height ? canvas.height : 540 * Math.min(2, window.devicePixelRatio || 1);
    return (h / (8 * TH)) * (6 / n);
  }
  function defaultZoom() {
    return zoomForTiles(6);
  }
  function zoomSteps() {
    return [zoomForTiles(4), zoomForTiles(6), zoomForTiles(8)];
  }
  function nearestZoomIndex() {
    const steps = zoomSteps();
    let best = 1;
    let bestD = 99;
    for (let i = 0; i < steps.length; i += 1) {
      const d = Math.abs(steps[i] - zoom);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }
  function setZoom(next) {
    zoom = next;
    try { localStorage.setItem(ZOOM_KEY, String(Math.round(zoom * 100) / 100)); } catch (err) { /* ignore */ }
  }
  function cycleZoom(dir) {
    const steps = zoomSteps();
    const i = (nearestZoomIndex() + (dir || 1) + steps.length) % steps.length;
    setZoom(steps[i]);
  }
  let zoom = defaultZoom();
  let showMap = false;
  let miniMap = null;
  try {
    const savedZoom = Number(localStorage.getItem(ZOOM_KEY));
    if (savedZoom > 0) {
      zoom = savedZoom;
      zoom = zoomSteps()[nearestZoomIndex()];
    }
  } catch (err) { /* ignore */ }

  let audioCtx = null;
  let master = null;
  let voiceGain = null;
  let ambGain = null;
  let muted = false;
  let soundVol = 0.5;
  let walkCool = 0;
  const AMBIENT_BASE = "/assets/audio/language-hell/ambience/";
  const AMBIENT_VOL = 0.34;
  // Town music is a full mix at -22.9 LUFS: at 0.34 it sat ~1 dB under the voice clips (-22 LUFS
  // through the 0.36 voice gain) and buried them. 0.13 puts it about 10 dB under them (-40.6 vs -30.9 LUFS); the
  // cathedral bed (-35 LUFS, sparse) keeps 0.34.
  const AMBIENT_ZONE_VOL = { town: 0.13, "town-ja": 0.13 };
  // Mini-game music: original loops from tools/language-hell-minigame-synth.mjs, full mixes at the
  // town bed's -22.9 LUFS, so they share its 0.13. Island Errand plays in the games by default and
  // Lantern Hop at the festival games; the Music choice (MUSIC_KEY) can pick one track for both, a
  // different one each game ("mix"), or none ("off").
  const MUSIC_TRACKS = ["island", "lantern", "pixel", "marimba", "swing", "hopscotch", "polka"];
  const MUSIC_DEFAULT = { games: "island", festival: "lantern" };
  const MUSIC_KEY = "rjca-language-hell-music";
  for (const k of MUSIC_TRACKS) AMBIENT_ZONE_VOL["minigame-" + k] = 0.13;
  // Each track is an intro played once, then a body that loops: [start, end) in samples at 44.1 kHz,
  // as the synth prints them. The loop wraps mid-phrase where both sides hold the same music.
  // The town and cathedral beds work the same way (tools/language-hell-town-synth.mjs a, d and
  // tools/language-hell-cathedral-synth.mjs e print these).
  const BED_LOOP = {
    town: [905210, 5361631],
    "town-ja": [1202727, 5692909],
    cathedral: [1014300, 4983300],
  };
  const MUSIC_LOOP = {
    island: [614250, 4016250],
    lantern: [573300, 3748500],
    pixel: [491400, 3213000],
    marimba: [593069, 3877759],
    swing: [521182, 3407727],
    hopscotch: [522237, 3586026],
    polka: [590625, 3803625],
  };
  function ambientVol(zone) {
    return AMBIENT_ZONE_VOL[zone] != null ? AMBIENT_ZONE_VOL[zone] : AMBIENT_VOL;
  }
  const ambCache = {};
  let ambSrc = null;
  let ambSrcGain = null;
  let ambZone = null;
  let ambWant = null;
  let musicChoice = "default";
  let musicKind = null; // "games" or "festival" while a mini game is open
  let musicPick = null; // the track for this visit ("mix" picks a new one each time)
  let musicLastMix = null;
  let UPDATE = null; // the new-version banner (set up near the end)
  let musicMixNext = null; // Mix it up's next track, picked (and loaded) before the click that wants it
  let musicPrefetch = null; // the track the next ♪ click brings, loading in the background
  const ambLoading = {}; // zone -> { p, ctl }: one fetch per file, shared by a prefetch and a switch
  try {
    const m = localStorage.getItem(MUSIC_KEY);
    if (m === "mix" || m === "off" || MUSIC_TRACKS.indexOf(m) >= 0) musicChoice = m;
  } catch (err) { /* ignore */ }
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (err) { /* ignore */ }
  try {
    const stored = parseFloat(localStorage.getItem(VOL_KEY));
    if (!isNaN(stored)) soundVol = Math.max(0, Math.min(1, stored));
  } catch (err) { /* ignore */ }

  function applyMasterGain() {
    if (!master) return;
    master.gain.value = muted ? 0 : MASTER_GAIN * soundVol;
  }

  function setSoundVol(v) {
    soundVol = Math.max(0, Math.min(1, v));
    try { localStorage.setItem(VOL_KEY, String(soundVol)); } catch (err) { /* ignore */ }
    applyMasterGain();
    if (els.vol) {
      const pct = Math.round(soundVol * 100);
      els.vol.value = String(pct);
      els.vol.setAttribute("aria-valuenow", String(pct));
    }
    if (!muted && soundVol > 0.001) syncAmbient();
    else if (soundVol <= 0.001) stopAmbient(0.2);
  }

  // Making the sound system takes a quarter of a second at a phone's speed: done while the title is idle, still
  // off, so that the first press does not wait for it. The press turns it on (ensureGraph).
  function makeGraph() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
      master = audioCtx.createGain();
      master.gain.value = muted ? 0 : MASTER_GAIN * soundVol;
      master.connect(audioCtx.destination);
      voiceGain = audioCtx.createGain();
      voiceGain.gain.value = 0.36;
      voiceGain.connect(master);
      ambGain = audioCtx.createGain(); // each bed or music track has its own fade gain into this
      ambGain.gain.value = 1;
      ambGain.connect(master);
    }
    return audioCtx;
  }
  function ensureGraph() {
    if (!makeGraph()) return null;
    if (audioCtx.state === "suspended") audioCtx.resume();
    applyMasterGain();
    return audioCtx;
  }

  function unlockAudio() {
    const ctx = ensureGraph();
    if (ctx && !muted && ambWant && !ambSrc) {
      window.setTimeout(function () {
        if (muted || !ambWant || ambSrc) return;
        const z = ambWant;
        loadAmbient(z).then(function (buf) {
          if (!muted && ambWant === z && !ambSrc) startAmbientBuf(z, buf);
        });
      }, 0);
    }
    return ctx;
  }

  // Fade the playing bed or track out and stop it; a new one can fade in over it (crossfade).
  function fadeOutAmbSrc(fadeSec) {
    const dying = ambSrc, g = ambSrcGain;
    ambSrc = null;
    ambSrcGain = null;
    ambZone = null;
    if (!dying) return;
    const fade = fadeSec == null ? 1.2 : Math.max(0.05, fadeSec);
    if (audioCtx && g) {
      const t0 = audioCtx.currentTime;
      try {
        g.gain.cancelScheduledValues(t0);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || 0.0001), t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + fade);
      } catch (err) { /* ignore */ }
    } else fadeSec = 0;
    window.setTimeout(function () {
      try { dying.stop(); } catch (err) { /* ignore */ }
      if (g) { try { g.disconnect(); } catch (err) { /* ignore */ } }
    }, fadeSec === 0 ? 0 : fade * 1000 + 40);
  }

  function stopAmbient(fadeSec) {
    ambWant = null;
    fadeOutAmbSrc(fadeSec);
  }

  function startAmbientBuf(zone, buf) {
    if (!buf || muted || ambWant !== zone || !audioCtx || !ambGain) return;
    if (ambSrc && ambZone === zone) return;
    fadeOutAmbSrc(isMusicZone(zone) || isMusicZone(ambZone) ? 0.9 : 0.4);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = isMusicZone(zone) ? MUSIC_LOOP[zone.slice(9)] : BED_LOOP[zone];
    if (lp && lp[1] / 44100 <= buf.duration + 0.01) { // seconds, so a 48 kHz context's resampled buffer fits too
      src.loopStart = lp[0] / 44100;
      src.loopEnd = Math.min(buf.duration, lp[1] / 44100);
    }
    const g = audioCtx.createGain();
    src.connect(g);
    g.connect(ambGain);
    const t0 = audioCtx.currentTime;
    try {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(ambientVol(zone), t0 + 1.1);
    } catch (err) { /* ignore */ }
    src.start(0);
    ambDucked = false;
    ambSrc = src;
    ambSrcGain = g;
    ambZone = zone;
  }

  function loadAmbient(zone) {
    if (ambCache[zone]) return Promise.resolve(ambCache[zone]);
    if (ambLoading[zone]) return ambLoading[zone].p;
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const job = { ctl: ctl, p: null };
    job.p = fetch(AMBIENT_BASE + zone + ".mp3", ctl ? { signal: ctl.signal } : undefined)
      .then(function (res) { return res.ok ? res.arrayBuffer() : null; })
      .then(function (raw) {
        if (!raw || !ensureGraph()) return null;
        return audioCtx.decodeAudioData(raw.slice(0));
      })
      .then(function (buf) {
        if (buf) ambCache[zone] = buf;
        return buf || null;
      })
      .catch(function () { return null; })
      .then(function (buf) {
        if (ambLoading[zone] === job) delete ambLoading[zone];
        return buf;
      });
    ambLoading[zone] = job;
    return job.p;
  }

  // Clicking through the ♪ choices: a track clicked past stops downloading, so the one wanted
  // gets the whole connection (a 1.3 MB track takes ~3 s at 4 Mbps).
  function dropStaleMusicLoads() {
    Object.keys(ambLoading).forEach(function (z) {
      if (isMusicZone(z) && z !== ambWant && z !== musicPrefetch && ambLoading[z].ctl) {
        try { ambLoading[z].ctl.abort(); } catch (err) { /* ignore */ }
      }
    });
  }

  // While a chosen track downloads: the old one dips to a third, and a soft two-note shimmer
  // ticks every 0.7 s (quiet sines under the click sounds); both end when the new track fades in.
  let ambDucked = false;
  let musicCueTimer = 0;
  let musicCueWanted = false; // only a ♪ choice ticks, not the music loading on entering the games
  function duckAmb(on) {
    if (on === ambDucked || !audioCtx || !ambSrcGain || !isMusicZone(ambZone)) {
      if (!on) ambDucked = false;
      return;
    }
    ambDucked = on;
    const g = ambSrcGain, t0 = audioCtx.currentTime;
    const v = on ? ambientVol(ambZone) * 0.33 : ambientVol(ambZone);
    try {
      g.gain.cancelScheduledValues(t0);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || 0.0001), t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t0 + (on ? 0.5 : 0.4));
    } catch (err) { /* ignore */ }
  }
  function musicCueTick() {
    if (!musicLoading() || muted) {
      clearInterval(musicCueTimer);
      musicCueTimer = 0;
      return;
    }
    osc(1318, 0.14, "sine", 0.018);
    window.setTimeout(function () { if (musicLoading()) osc(1760, 0.18, "sine", 0.014); }, 90);
  }
  function startMusicCue() {
    if (musicCueTimer || muted) return;
    musicCueTimer = window.setInterval(musicCueTick, 700);
    musicCueTick();
  }

  // Load (not play) the track the next ♪ click brings, once the wanted one plays, so a click
  // crossfades at once instead of waiting on the download.
  function prefetchNextMusic() {
    musicPrefetch = null;
    if (!musicKind || muted || !audioCtx || ambZone !== ambWant) return;
    const z = nextMusicZone();
    if (!z || ambCache[z]) return;
    musicPrefetch = z;
    loadAmbient(z);
  }

  function setAmbient(zone) {
    if (!zone || muted) {
      stopAmbient(0.4);
      return;
    }
    ambWant = zone;
    if (ambZone === zone && ambSrc) {
      if (isMusicZone(zone)) {
        duckAmb(false); // clicked back to the track that is playing: up to full again
        prefetchNextMusic(); // a new choice that is this same track
      }
      return;
    }
    if (isMusicZone(zone)) {
      if (musicPrefetch !== zone) musicPrefetch = null;
      dropStaleMusicLoads();
    }
    loadAmbient(zone).then(function (buf) {
      if (ambWant !== zone || muted) return;
      // no file for this zone: dungeon beds keep the last bed, but mini-game music never lingers
      if (!buf && isMusicZone(ambZone)) fadeOutAmbSrc(1.0);
      startAmbientBuf(zone, buf);
      if (isMusicZone(zone)) {
        refreshMusicButtons();
        prefetchNextMusic();
      }
    });
    if (isMusicZone(zone)) {
      refreshMusicButtons();
      if (musicLoading()) {
        duckAmb(true);
        if (musicCueWanted) startMusicCue();
      }
    }
  }

  function isMusicZone(zone) {
    return !!zone && zone.indexOf("minigame-") === 0;
  }

  // The track for a mini-game visit: the player's Music choice, else the default for the kind.
  function musicZone() {
    if (!musicKind || musicChoice === "off") return null;
    if (!musicPick) {
      if (musicChoice === "mix") {
        const now = musicNowTrack();
        musicPick = musicMixNext && musicMixNext !== now ? musicMixNext : pickMixTrack();
        musicMixNext = null;
        musicLastMix = musicPick;
      } else musicPick = MUSIC_TRACKS.indexOf(musicChoice) >= 0 ? musicChoice : MUSIC_DEFAULT[musicKind];
    }
    return "minigame-" + musicPick;
  }

  // The track playing (or loading to play) now, if it is mini-game music.
  function musicNowTrack() {
    const z = isMusicZone(ambWant) ? ambWant : isMusicZone(ambZone) ? ambZone : null;
    return z ? z.slice(9) : null;
  }
  // Mix it up never picks the track playing now, nor the last visit's.
  function pickMixTrack() {
    const now = musicNowTrack();
    const pool = MUSIC_TRACKS.filter(function (k) { return k !== musicLastMix && k !== now; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  // The music zone the next ♪ click (Settings or the games' button) would play.
  function nextMusicZone() {
    if (!musicKind) return null;
    const v = MUSIC_CHOICES[(MUSIC_CHOICES.indexOf(musicChoice) + 1) % MUSIC_CHOICES.length];
    if (v === "off") return null;
    if (v === "default") return "minigame-" + MUSIC_DEFAULT[musicKind];
    if (v === "mix") {
      if (!musicMixNext || musicMixNext === musicNowTrack()) musicMixNext = pickMixTrack();
      return "minigame-" + musicMixNext;
    }
    return "minigame-" + v;
  }

  // Mini games call this on entering ("games" or "festival") and leaving (null); the music fades
  // in over the town or dungeon bed and back out again.
  function setGameMusic(kind) {
    const k = kind === "games" || kind === "festival" ? kind : null;
    if (k === musicKind) return;
    musicKind = k;
    musicPick = null;
    musicMixNext = null;
    syncAmbient();
    refreshMusicButtons();
  }

  const MUSIC_CHOICES = ["default", "mix"].concat(MUSIC_TRACKS, ["off"]);
  function musicChoiceLabel(v) {
    if (v === "off") return t("off");
    if (v === "default" || v === "mix") return t(v === "mix" ? "musicMix" : "musicDefault");
    return t("music" + v.charAt(0).toUpperCase() + v.slice(1));
  }

  // The ♪ button in the mini games themselves (games menu, festival): the same choices as the
  // Settings row, one click to the next. Default and Mix it up also name the track playing.
  const musicButtons = [];
  // The chosen track is still downloading (the one before it plays on until it is ready).
  function musicLoading() {
    return !!musicKind && isMusicZone(ambWant) && ambZone !== ambWant && !!ambLoading[ambWant];
  }
  function musicButtonText() {
    const v = musicChoice;
    let s = musicChoiceLabel(v);
    if ((v === "default" || v === "mix") && musicPick) s += " · " + musicChoiceLabel(musicPick);
    return "♪ " + s + (musicLoading() ? " …" : "");
  }
  function refreshMusicButtons() {
    for (let i = musicButtons.length - 1; i >= 0; i -= 1) {
      const b = musicButtons[i];
      // a menu's button is dropped once its menu has been redrawn (it was on the page, and is gone)
      if (b.isConnected) b.dataset.seen = "1";
      else if (b.dataset.seen && b.dataset.keep !== "1") { musicButtons.splice(i, 1); continue; }
      b.textContent = musicButtonText();
      if (musicLoading()) b.setAttribute("aria-busy", "true");
      else b.removeAttribute("aria-busy");
      b.title = t("musicLabel") + ": " + musicChoiceLabel(musicChoice);
      b.setAttribute("aria-label", b.title);
    }
  }
  function musicButton(keep) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-btn hell-music-btn";
    if (keep) b.dataset.keep = "1";
    b.addEventListener("click", function () {
      setMusicChoice(MUSIC_CHOICES[(MUSIC_CHOICES.indexOf(musicChoice) + 1) % MUSIC_CHOICES.length]);
    });
    musicButtons.push(b);
    refreshMusicButtons();
    return b;
  }

  function setMusicChoice(v) {
    if (!(v === "default" || v === "mix" || v === "off" || MUSIC_TRACKS.indexOf(v) >= 0)) return;
    musicChoice = v;
    musicPick = null;
    try { localStorage.setItem(MUSIC_KEY, v); } catch (err) { /* ignore */ }
    musicCueWanted = true;
    if (musicKind) syncAmbient();
    musicCueWanted = false;
    refreshMusicButtons();
  }

  function ambientZoneFor(dlvl) {
    // Town bed follows the study: Village Morning for English, Paper Garden for Japanese
    // (both made by tools/language-hell-town-synth.mjs).
    if (dlvl === 0) return isJa() ? "town-ja" : "town";
    // Cathedral bed: Hollow Nave, drips, scrapes and far doors on near-silence (tools/language-hell-cathedral-synth.mjs e).
    if (dlvl >= 1 && dlvl <= 4) return "cathedral";
    if (dlvl >= 5 && dlvl <= 8) return "catacombs";
    if (dlvl >= 9 && dlvl <= 12) return "caves";
    if (dlvl >= 13) return "hell";
    return null;
  }

  function syncAmbient() {
    if (muted || soundVol <= 0.001) {
      stopAmbient(0.35);
      return;
    }
    const music = musicZone();
    if (music) {
      setAmbient(music);
      return;
    }
    // No town or dungeon bed on the title card, nor in the title card's mini games (their hero is a copy).
    if (!hero || gamesOnly) {
      stopAmbient(isMusicZone(ambZone) ? 1.0 : 0.35);
      return;
    }
    const zone = ambientZoneFor(hero.dlvl);
    if (!zone) {
      stopAmbient(1.2);
      return;
    }
    const inTown = (z) => z === "town" || z === "town-ja";
    if (inTown(ambZone) && !inTown(zone)) sfx.enterDungeon();
    setAmbient(zone);
  }

  function envGain(dur, vol, t0) {
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(master);
    return g;
  }

  function osc(freq, dur, type, vol, slide) {
    if (muted || !unlockAudio()) return;
    const t0 = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    o.connect(envGain(dur, vol, t0));
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }

  function noiseBurst(dur, vol, cutoff, type) {
    if (muted || !unlockAudio()) return;
    const t0 = audioCtx.currentTime;
    const n = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const f = audioCtx.createBiquadFilter();
    f.type = type || "lowpass";
    f.frequency.value = cutoff || 800;
    src.connect(f);
    f.connect(envGain(dur, vol, t0));
    src.start(t0);
  }

  function later(fn, ms) {
    window.setTimeout(fn, ms);
  }

  const sfx = {
    walk: function () {
      if (walkCool > 0) return;
      walkCool = 0.24;
      noiseBurst(0.05, 0.32, 420);
      osc(88, 0.045, "triangle", 0.07);
    },
    type: function () { osc(840 + Math.random() * 90, 0.035, "square", 0.045); },
    miss: function () { osc(130, 0.08, "sawtooth", 0.05, 70); },
    evade: function () {
      noiseBurst(0.08, 0.22, 2600);
      osc(640, 0.1, "triangle", 0.07, 220);
      osc(1100, 0.07, "sine", 0.045);
    },
    hit: function () { noiseBurst(0.08, 0.42, 280); osc(170, 0.09, "square", 0.11, 85); },
    crit: function () { this.hit(); osc(740, 0.12, "triangle", 0.09); osc(1110, 0.16, "triangle", 0.05); },
    kill: function () { noiseBurst(0.18, 0.38, 180); osc(210, 0.26, "sawtooth", 0.1, 55); },
    hurt: function () { osc(150, 0.13, "sawtooth", 0.13, 65); noiseBurst(0.1, 0.28, 160); },
    dead: function () { osc(190, 0.7, "sawtooth", 0.15, 48); osc(110, 0.8, "triangle", 0.09, 40); },
    gold: function () {
      osc(180, 0.08, "triangle", 0.05);
      const n = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i += 1) {
        later(function () {
          const f = 920 + Math.random() * 980;
          osc(f, 0.08, "triangle", 0.1);
          osc(f * 1.5, 0.05, "sine", 0.04);
        }, i * 42);
      }
    },
    item: function () {
      noiseBurst(0.07, 0.3, 1600);
      osc(360, 0.09, "triangle", 0.1);
      osc(620, 0.08, "triangle", 0.05);
    },
    potionGet: function () {
      osc(980, 0.06, "sine", 0.07);
      osc(1480, 0.08, "triangle", 0.04);
    },
    potion: function () {
      noiseBurst(0.04, 0.2, 2200);
      osc(980, 0.04, "sine", 0.06);
      function glug(delay, freq) {
        later(function () {
          osc(freq, 0.18, "sine", 0.2, freq * 0.42);
          osc(freq * 1.7, 0.1, "triangle", 0.07, freq * 0.8);
          noiseBurst(0.14, 0.28, 640);
        }, delay);
      }
      glug(40, 250);
      glug(180, 200);
      glug(320, 155);
      later(function () {
        noiseBurst(0.1, 0.16, 360);
        osc(88, 0.2, "sine", 0.09, 46);
      }, 460);
    },
    pickup: function (it) {
      if (!it) return this.item();
      if (it.kind === "gold") return this.gold();
      if (it.kind === "heal" || it.kind === "mana") return this.potionGet();
      if (it.kind === "ring" || it.kind === "amulet") {
        osc(1180, 0.08, "sine", 0.08);
        osc(1760, 0.1, "triangle", 0.04);
        return;
      }
      if (it.kind === "weapon" || it.kind === "shield") {
        noiseBurst(0.08, 0.34, 1500);
        osc(340, 0.1, "triangle", 0.11);
        osc(580, 0.07, "square", 0.04);
        return;
      }
      noiseBurst(0.09, 0.26, 520);
      osc(190, 0.11, "triangle", 0.08);
    },
    barrel: function () {
      noiseBurst(0.08, 0.5, 1800);
      osc(140, 0.08, "square", 0.14, 70);
      later(function () {
        noiseBurst(0.22, 0.62, 900, "bandpass");
        noiseBurst(0.28, 0.4, 280);
        osc(78, 0.2, "sawtooth", 0.14, 36);
      }, 30);
      later(function () { noiseBurst(0.1, 0.32, 1400); osc(220, 0.08, "triangle", 0.08, 90); }, 90);
      later(function () { noiseBurst(0.12, 0.22, 520); osc(52, 0.16, "triangle", 0.1); }, 160);
    },
    chest: function () {
      osc(90, 0.08, "square", 0.08);
      noiseBurst(0.06, 0.2, 900);
      later(function () {
        osc(160, 0.38, "sawtooth", 0.12, 95);
        osc(70, 0.32, "triangle", 0.1, 42);
        noiseBurst(0.22, 0.28, 380);
      }, 40);
      later(function () { osc(420, 0.08, "square", 0.07); }, 220);
      later(function () { osc(280, 0.12, "triangle", 0.09); noiseBurst(0.08, 0.18, 240); }, 300);
    },
    doorOpen: function () {
      noiseBurst(0.14, 0.2, 420);
      osc(170, 0.32, "sawtooth", 0.055, 95);
      osc(78, 0.24, "triangle", 0.07, 48);
      later(function () { osc(410, 0.05, "square", 0.045); }, 200);
    },
    doorClose: function () {
      noiseBurst(0.11, 0.36, 300);
      osc(64, 0.14, "triangle", 0.1);
      later(function () { osc(360, 0.045, "square", 0.05); }, 70);
    },
    equip: function () {
      noiseBurst(0.05, 0.22, 900);
      osc(280, 0.07, "triangle", 0.08);
      osc(440, 0.05, "triangle", 0.04);
    },
    spell: function () { osc(470, 0.2, "sine", 0.08, 940); osc(700, 0.24, "triangle", 0.05, 1380); },
    level: function () {
      osc(523, 0.12, "triangle", 0.1);
      later(function () { osc(659, 0.12, "triangle", 0.1); }, 90);
      later(function () { osc(784, 0.22, "triangle", 0.12); }, 180);
    },
    stairs: function () { noiseBurst(0.2, 0.32, 240); osc(108, 0.18, "triangle", 0.07, 68); },
    blocked: function () { osc(92, 0.16, "square", 0.07); },
    noMana: function () { osc(170, 0.1, "square", 0.05, 110); },
    talkOpen: function () {
      osc(392, 0.07, "triangle", 0.06);
      later(function () { osc(523, 0.09, "sine", 0.05); }, 55);
      noiseBurst(0.05, 0.12, 1800);
    },
    buy: function () {
      osc(880, 0.06, "triangle", 0.08);
      later(function () { osc(1175, 0.08, "sine", 0.06); }, 50);
      later(function () { osc(1568, 0.1, "triangle", 0.045); }, 110);
      noiseBurst(0.04, 0.14, 2400);
    },
    sell: function () {
      osc(660, 0.07, "triangle", 0.07);
      later(function () { osc(440, 0.1, "sine", 0.055, 330); }, 60);
      noiseBurst(0.05, 0.12, 1200);
    },
    identify: function () {
      osc(740, 0.12, "sine", 0.07);
      later(function () { osc(1110, 0.14, "triangle", 0.055); }, 80);
      later(function () { osc(1480, 0.18, "sine", 0.04); noiseBurst(0.08, 0.1, 3200); }, 160);
    },
    shrine: function () {
      osc(523, 0.14, "sine", 0.07);
      later(function () { osc(659, 0.16, "triangle", 0.06); }, 90);
      later(function () { osc(784, 0.22, "sine", 0.05); noiseBurst(0.12, 0.12, 2800); }, 180);
    },
    enterDungeon: function () {
      noiseBurst(0.28, 0.22, 180);
      osc(96, 0.35, "triangle", 0.08, 52);
      later(function () { osc(64, 0.4, "sine", 0.06, 40); noiseBurst(0.2, 0.14, 320); }, 120);
    },
    heal: function () {
      if (muted || !unlockAudio()) return;
      const t0 = audioCtx.currentTime;
      const dur = 0.9;
      const n = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
      const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.8;
      bp.frequency.setValueAtTime(220, t0);
      bp.frequency.exponentialRampToValueAtTime(2600, t0 + dur);
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.28, t0 + 0.06);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(master);
      src.start(t0);
      const spark = audioCtx.createBufferSource();
      spark.buffer = buf;
      const hp = audioCtx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 3200;
      const hg = audioCtx.createGain();
      hg.gain.setValueAtTime(0.0001, t0);
      hg.gain.exponentialRampToValueAtTime(0.1, t0 + 0.1);
      hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
      spark.connect(hp);
      hp.connect(hg);
      hg.connect(master);
      spark.start(t0);
      const body = audioCtx.createOscillator();
      body.type = "sine";
      body.frequency.setValueAtTime(140, t0);
      body.frequency.exponentialRampToValueAtTime(480, t0 + 0.75);
      const bg = audioCtx.createGain();
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.exponentialRampToValueAtTime(0.11, t0 + 0.08);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.8);
      body.connect(bg);
      bg.connect(master);
      body.start(t0);
      body.stop(t0 + 0.82);
      const air = audioCtx.createOscillator();
      air.type = "triangle";
      air.frequency.setValueAtTime(210, t0);
      air.frequency.exponentialRampToValueAtTime(620, t0 + 0.7);
      const ag = audioCtx.createGain();
      ag.gain.setValueAtTime(0.0001, t0);
      ag.gain.exponentialRampToValueAtTime(0.06, t0 + 0.1);
      ag.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.76);
      air.connect(ag);
      ag.connect(master);
      air.start(t0);
      air.stop(t0 + 0.78);
    }
  };

  function setMute(on) {
    muted = !!on;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (err) { /* ignore */ }
    applyMasterGain();
    if (muted) {
      window.clearTimeout(speakTimer);
      stopGrowl();
      stopPhononPlay();
      stopClipPlay();
      stopAmbient(0.25);
      if (window.speechSynthesis) speechSynthesis.cancel();
    } else if (soundVol > 0.001) {
      syncAmbient();
    }
    if (!els.mute) return;
    els.mute.textContent = muted ? t("soundOff") : t("soundOn");
    els.mute.setAttribute("aria-pressed", muted ? "false" : "true");
  }

  const VOICE = {
    warrior: { rate: 0.92, pitch: 0.9, want: "male" },
    zombie: { rate: 0.52, pitch: 0.08, monster: true, growl: 48, phonon: "thing", names: ["whisper", "bad news", "albert", "grandpa", "gordon"] },
    bub: { rate: 0.34, pitch: 0.01, monster: true, growl: 28, phonon: "azgorath", names: ["whisper", "bad news", "grandpa", "gordon"], vol: 0.72 },
    // Mimo's English lines are Bub's for now: his clips say them.
    mimo: { rate: 0.86, pitch: 1.3, monster: true, growl: 90, phonon: "azgorath", names: ["samantha", "karen", "kathy"], vol: 0.72, enClips: "bub" },
    ghoul: { rate: 0.58, pitch: 0.18, monster: true, growl: 58, phonon: "thing", names: ["whisper", "albert", "bad news", "grandpa"] },
    fallen: { rate: 1.18, pitch: 1.55, monster: true, growl: 110, phonon: "thing", names: ["junior", "kathy", "princess", "samantha"] },
    carver: { rate: 0.72, pitch: 0.28, monster: true, growl: 62, phonon: "grub", names: ["albert", "rocko", "ralph", "grandpa"] },
    skeleton: { rate: 0.7, pitch: 0.35, monster: true, rattle: true, phonon: "mortlake", names: ["whisper", "albert", "reed", "oliver"] },
    corpse: { rate: 0.5, pitch: 0.1, monster: true, growl: 44, phonon: "mortlake", names: ["whisper", "bad news", "albert"] },
    "skel-bow": { rate: 0.74, pitch: 0.4, monster: true, rattle: true, phonon: "mortlake", names: ["whisper", "albert", "reed"] },
    scavenger: { rate: 1.12, pitch: 1.35, monster: true, growl: 95, phonon: "grub", names: ["junior", "kathy", "samantha"] },
    captain: { rate: 0.6, pitch: 0.15, monster: true, growl: 42, phonon: "silas", names: ["bad news", "grandpa", "gordon", "albert"] },
    fiend: { rate: 1.15, pitch: 1.45, monster: true, growl: 88, phonon: "azgorath", names: ["whisper", "junior", "samantha"] },
    smith: { rate: 0.82, pitch: 0.62, want: "deep", vol: 0.52 },
    healer: { rate: 0.9, pitch: 0.96, want: "male", vol: 0.52 },
    inn: { rate: 0.93, pitch: 0.9, want: "male", vol: 0.52 },
    chronicler: { rate: 0.88, pitch: 0.92, want: "male", vol: 0.5, names: ["reed", "oliver", "daniel", "arthur"] },
    herbalist: { rate: 0.96, pitch: 1.08, want: "high", vol: 0.52 }
  };
  const VOICE_SKIP = /zarvox|trinoids|boing|bells|cellos|organ|superstar|fred|jester|compact|dummy|novelty/;
  const VOICE_CREEPY = /whisper|bad news|albert|grandpa|grandad|rocko|gordon/;
  const VOICE_MALE = /daniel|alex|david|mark|george|james|thomas|\btom\b|aaron|reed|eddy|rishi|gordon|lee|arthur|oliver|nathan|evan|rocko|grandpa|grandad|\bmale\b|\bguy\b/;
  const VOICE_FEMALE = /samantha|karen|moira|victoria|zira|susan|fiona|veena|tessa|siri|\bfemale\b|\bwoman\b/;
  const VOICE_DEEP = /gordon|grandpa|grandad|rocko|daniel|david|mark|george|arthur/;
  let voiceList = [];
  let speakTimer = 0;
  let growlNodes = [];
  function loadVoices() {
    if (!window.speechSynthesis) return;
    voiceList = speechSynthesis.getVoices() || [];
  }
  if (window.speechSynthesis) {
    loadVoices();
    speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }
  function voiceScore(v, conf) {
    const n = (v.name || "").toLowerCase();
    const lang = (v.lang || "").toLowerCase();
    const want = conf.want || "";
    const names = conf.names || [];
    let named = false;
    let s = 0;
    for (let i = 0; i < names.length; i += 1) {
      if (n.indexOf(names[i]) >= 0) {
        named = true;
        s += 50 - i * 4;
      }
    }
    if (lang.indexOf("en") === 0) s += 6;
    else s -= 12;
    if (VOICE_SKIP.test(n) && !named) s -= 50;
    if (conf.monster) {
      if (VOICE_CREEPY.test(n)) s += named ? 8 : 32;
      if (VOICE_MALE.test(n)) s += 8;
      if (VOICE_FEMALE.test(n) && !named) s -= 6;
      if (v.localService) s += 5;
    }
    if (!conf.monster) {
      if (/google/.test(n)) s += 12;
      if (/microsoft/.test(n)) s += 9;
      if (/premium|enhanced|neural|natural/.test(n)) s += 7;
    }
    if (want === "male" || want === "deep" || want === "thin") {
      if (VOICE_MALE.test(n)) s += 10;
      if (VOICE_FEMALE.test(n)) s -= 8;
    }
    if (want === "high") {
      if (VOICE_FEMALE.test(n)) s += 10;
      if (VOICE_MALE.test(n)) s -= 4;
    }
    if (want === "deep" && VOICE_DEEP.test(n)) s += 6;
    if (want === "thin" && /reed|oliver|james|thomas|arthur|daniel/.test(n)) s += 4;
    if (want === "high" && /moira|fiona|veena|karen/.test(n)) s += 4;
    return s;
  }
  function pickVoice(conf) {
    let best = null;
    let bestS = -1e9;
    for (let i = 0; i < voiceList.length; i += 1) {
      const v = voiceList[i];
      const s = voiceScore(v, conf);
      if (s > bestS) {
        bestS = s;
        best = v;
      }
    }
    return best;
  }
  function stopGrowl() {
    growlNodes.forEach(function (n) {
      try { n.stop(); } catch (err) { /* ignore */ }
    });
    growlNodes = [];
  }
  function startGrowl(conf) {
    stopGrowl();
    if (muted || !conf || !conf.monster || !unlockAudio()) return;
    const t0 = audioCtx.currentTime;
    function throat(freq, vol, type) {
      const o = audioCtx.createOscillator();
      o.type = type || "sawtooth";
      o.frequency.value = freq;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.05);
      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 4.2;
      const depth = audioCtx.createGain();
      depth.gain.value = vol * 0.35;
      lfo.connect(depth);
      depth.connect(g.gain);
      o.connect(g);
      g.connect(master);
      o.start(t0);
      lfo.start(t0);
      growlNodes.push(o, lfo);
    }
    if (conf.growl) {
      throat(conf.growl, 0.1, "sawtooth");
      throat(conf.growl * 1.08, 0.05, "triangle");
    }
    const n = Math.max(1, Math.floor(audioCtx.sampleRate * 2.6));
    const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const f = audioCtx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = conf.rattle ? 1600 : 380;
    f.Q.value = conf.rattle ? 2 : 0.8;
    const g = audioCtx.createGain();
    g.gain.value = conf.rattle ? 0.07 : 0.08;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t0);
    growlNodes.push(src);
  }
  function monsterSay(text, who) {
    const raw = String(text || "");
    if (!VOICE[who] || !VOICE[who].monster) return raw;
    if (isKanaLine(raw)) return raw.replace(/[。！？!?]+$/, "") + "…";
    return raw.replace(/[.!?]+$/, "") + "...";
  }

  const PHONON_CDN = "https://cdn.jsdelivr.net/npm/phonon-tts@0.4.1";
  const PHONON_VOICE_URL = "https://huggingface.co/gradium/phonon-voices/resolve/main/voices/";
  const PHONON_FILES = {
    thing: "GXaSqMEmOg12OIYb.safetensors",
    mortlake: "lX3LavMNdlIbgEHH.safetensors",
    grub: "cYtsRSxV5q9IMehn.safetensors",
    silas: "xPDpsV3F592srkjA.safetensors",
    azgorath: "dGyGDKo2osj7h3s7.safetensors"
  };
  let phonon = null;
  let phononFail = false;
  let phononLoad = null;
  let phononCtrl = null;
  let phononSources = [];
  const CLIP_BASE = "/assets/audio/language-hell/voice-lines/";
  // Japanese clips: voice-lines-ja/<who>/<ROMAJI.clipSlug(kana)>.mp3 (made by the ja-voices work).
  const CLIP_BASE_JA = "/assets/audio/language-hell/voice-lines-ja/";
  let clipTok = 0;
  let clipSources = [];
  // Decoded clips cost ~260 KB a line (~130 KB a kana) at 48 kHz: kept for every clip ever
  // heard, a long session held 100 MB+ of audio. The 80 most recently played stay (≤ ~20 MB).
  const CLIP_CACHE_MAX = 80;
  const clipCacheMap = new Map();
  function clipCached(url) {
    if (!url || !clipCacheMap.has(url)) return null;
    const buf = clipCacheMap.get(url);
    clipCacheMap.delete(url);
    clipCacheMap.set(url, buf);
    return buf;
  }
  function clipStore(url, buf) {
    if (!url || !buf) return;
    clipCacheMap.delete(url);
    clipCacheMap.set(url, buf);
    while (clipCacheMap.size > CLIP_CACHE_MAX) clipCacheMap.delete(clipCacheMap.keys().next().value);
  }
  const clipMiss = {};

  function clipSlug(text) {
    return String(text || "")
      .replace(/\{name\}/g, (hero && hero.name) || "Hero")
      .toLowerCase()
      .replace(/[^a-z'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\s+/g, "-");
  }

  function clipUrl(who, text) {
    if (isKanaLine(text)) {
      const ja = ROMAJI.clipSlug(String(text).replace(/\{name\}/g, (hero && hero.name) || "Hero"));
      return who && ja ? CLIP_BASE_JA + who + "/" + ja + ".mp3" : "";
    }
    const slug = clipSlug(text);
    if (!who || !slug) return "";
    return CLIP_BASE + ((VOICE[who] && VOICE[who].enClips) || who) + "/" + slug + ".mp3";
  }

  // The clip that is being said (or fetched to be said), "" for none.
  let saying = "";
  function stopClipPlay() {
    clipTok += 1;
    saying = "";
    clipSources.forEach(function (src) {
      try { src.stop(); } catch (err) { /* ignore */ }
    });
    clipSources = [];
  }

  function playClipBuf(buf, vol) {
    if (!buf || muted || !unlockAudio()) return false;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const g = audioCtx.createGain();
    g.gain.value = vol == null ? 1 : Math.max(0.05, vol);
    src.connect(g);
    g.connect(voiceGain || master);
    src.start();
    clipSources.push(src);
    // Played-out sources leave the list (it only emptied on the next stop).
    src.onended = function () {
      const i = clipSources.indexOf(src);
      if (i >= 0) clipSources.splice(i, 1);
    };
    return true;
  }

  // Any baked sound by its address (the kana school's), as a voice.
  function playUrl(url) {
    if (muted || !url) return;
    stopClipPlay();
    const tok = clipTok;
    loadUrl(url).then(function (buf) {
      if (buf && tok === clipTok) playClipBuf(buf, 1);
    });
  }
  function loadClip(who, text) {
    return loadUrl(clipUrl(who, text));
  }
  function loadUrl(url) {
    if (!url || clipMiss[url]) return Promise.resolve(null);
    const hit = clipCached(url);
    if (hit) return Promise.resolve(hit);
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("miss");
      return res.arrayBuffer();
    }).then(function (raw) {
      if (!unlockAudio()) return null;
      return audioCtx.decodeAudioData(raw.slice(0));
    }).then(function (buf) {
      if (!buf) return null;
      clipStore(url, buf);
      return buf;
    }).catch(function () {
      clipMiss[url] = true;
      return null;
    });
  }

  // One sound by URL (kana school); silent when muted or the file is missing. Resolves to the
  // clip's length in seconds once it starts (0 when nothing played), so the school can chain clips.
  function playUrl(url, vol) {
    if (!url || muted || clipMiss[url]) return Promise.resolve(0);
    stopClipPlay();
    const tok = clipTok;
    const go = function (buf) {
      return buf && tok === clipTok && !muted && playClipBuf(buf, vol) ? buf.duration : 0;
    };
    const hit = clipCached(url);
    if (hit) return Promise.resolve(go(hit));
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("miss");
      return res.arrayBuffer();
    }).then(function (raw) {
      if (!unlockAudio()) return null;
      return audioCtx.decodeAudioData(raw.slice(0));
    }).then(function (buf) {
      if (buf) clipStore(url, buf);
      return go(buf);
    }).catch(function () {
      clipMiss[url] = true;
      return 0;
    });
  }

  // A play-as character's voice line (language-hell-chars.js): over the other clips, which keep
  // playing (a kana's sound is not cut off by a cheer, nor the cheer by the next kana).
  let overSources = [];
  function playOver(url, vol) {
    if (!url || muted || clipMiss[url]) return Promise.resolve(0);
    const go = function (buf) {
      if (!buf || muted || !unlockAudio()) return 0;
      overSources.forEach(function (src) {
        try { src.stop(); } catch (err) { /* ignore */ }
      });
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = vol == null ? 0.9 : Math.max(0.05, vol);
      src.connect(g);
      g.connect(voiceGain || master);
      src.start();
      overSources = [src];
      src.onended = function () { overSources = overSources.filter(function (x) { return x !== src; }); };
      return buf.duration;
    };
    const hit = clipCached(url);
    if (hit) return Promise.resolve(go(hit));
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("miss");
      return res.arrayBuffer();
    }).then(function (raw) {
      if (!unlockAudio()) return null;
      return audioCtx.decodeAudioData(raw.slice(0));
    }).then(function (buf) {
      if (buf) clipStore(url, buf);
      return go(buf);
    }).catch(function () {
      clipMiss[url] = true;
      return 0;
    });
  }
  if (window.LANGUAGE_HELL_CHARS) window.LANGUAGE_HELL_CHARS.setPlayer(function (url) { return playOver(url); });

  function stopPhononPlay() {
    if (phononCtrl) {
      try { phononCtrl.abort(); } catch (err) { /* ignore */ }
    }
    phononCtrl = null;
    phononSources.forEach(function (src) {
      try { src.stop(); } catch (err) { /* ignore */ }
    });
    phononSources = [];
  }

  function ensurePhonon() {
    if (phonon || phononFail) return phononLoad;
    if (phononLoad) return phononLoad;
    phononLoad = import(PHONON_CDN + "/index.js").then(function (mod) {
      return mod.PhononTTS.load({
        lang: "en",
        quant: "q8",
        device: "auto",
        workerUrl: PHONON_CDN + "/worker.js",
        wasmUrl: PHONON_CDN + "/wasm/phonon_tts_bg.wasm",
        threadsWasmUrl: PHONON_CDN + "/wasm-threads/phonon_tts_bg.wasm",
        simdWasmUrl: PHONON_CDN + "/wasm/phonon_tts_simd_bg.wasm",
        threadsSimdWasmUrl: PHONON_CDN + "/wasm-threads/phonon_tts_simd_bg.wasm"
      });
    }).then(function (tts) {
      const names = Object.keys(PHONON_FILES);
      return Promise.all(names.map(function (name) {
        return tts.addVoice(name, PHONON_VOICE_URL + PHONON_FILES[name]).catch(function () { return null; });
      })).then(function () {
        phonon = tts;
        return tts;
      });
    }).catch(function () {
      phononFail = true;
      phononLoad = null;
      return null;
    });
    return phononLoad;
  }

  function speakPhonon(text, who) {
    if (!phonon || muted || !unlockAudio()) return false;
    const voice = (VOICE[who] && VOICE[who].phonon) || "thing";
    const ctrl = new AbortController();
    phononCtrl = ctrl;
    const rate = phonon.sampleRate || 24000;
    let t0 = audioCtx.currentTime + 0.02;
    const stream = phonon.stream(String(text), { voice: voice, temperature: 0.32, signal: ctrl.signal });
    (async function () {
      try {
        for await (const pcm of stream) {
          if (muted || ctrl.signal.aborted) break;
          const buf = audioCtx.createBuffer(1, pcm.length, rate);
          buf.getChannelData(0).set(pcm);
          const src = audioCtx.createBufferSource();
          src.buffer = buf;
          src.connect(voiceGain || master);
          src.start(t0);
          t0 += buf.duration;
          phononSources.push(src);
          src.onended = function () {
            const i = phononSources.indexOf(src);
            if (i >= 0) phononSources.splice(i, 1);
          };
        }
      } catch (err) { /* cancelled or unsupported */ }
    })();
    return true;
  }

  // A hero name typed in letters, as katakana for a Japanese voice (Rin -> リン): read as letters
  // inside a Japanese line it was spelled out or broke the sentence (は then read "ha", not "wa").
  // Names it cannot spell (l, v, x...) stay as typed.
  const NAME_KANA = {
    hero: "ヒーロー",
    kya: "キャ", kyu: "キュ", kyo: "キョ", sha: "シャ", shu: "シュ", sho: "ショ", she: "シェ", chi: "チ",
    cha: "チャ", chu: "チュ", cho: "チョ", che: "チェ", tsu: "ツ", nya: "ニャ", nyu: "ニュ", nyo: "ニョ",
    hya: "ヒャ", hyu: "ヒュ", hyo: "ヒョ", mya: "ミャ", myu: "ミュ", myo: "ミョ", rya: "リャ", ryu: "リュ",
    ryo: "リョ", gya: "ギャ", gyu: "ギュ", gyo: "ギョ", bya: "ビャ", byu: "ビュ", byo: "ビョ", pya: "ピャ",
    pyu: "ピュ", pyo: "ピョ", shi: "シ", ja: "ジャ", ju: "ジュ", jo: "ジョ", je: "ジェ", ji: "ジ",
    a: "ア", i: "イ", u: "ウ", e: "エ", o: "オ", ka: "カ", ki: "キ", ku: "ク", ke: "ケ", ko: "コ",
    sa: "サ", si: "シ", su: "ス", se: "セ", so: "ソ", ta: "タ", ti: "チ", tu: "ツ", te: "テ", to: "ト",
    na: "ナ", ni: "ニ", nu: "ヌ", ne: "ネ", no: "ノ", ha: "ハ", hi: "ヒ", hu: "フ", fu: "フ", he: "ヘ", ho: "ホ",
    fa: "ファ", fi: "フィ", fe: "フェ", fo: "フォ", ma: "マ", mi: "ミ", mu: "ム", me: "メ", mo: "モ",
    ya: "ヤ", yu: "ユ", yo: "ヨ", ra: "ラ", ri: "リ", ru: "ル", re: "レ", ro: "ロ", wa: "ワ", wo: "ヲ",
    ga: "ガ", gi: "ギ", gu: "グ", ge: "ゲ", go: "ゴ", za: "ザ", zi: "ジ", zu: "ズ", ze: "ゼ", zo: "ゾ",
    da: "ダ", di: "ディ", du: "ドゥ", de: "デ", do: "ド", ba: "バ", bi: "ビ", bu: "ブ", be: "ベ", bo: "ボ",
    pa: "パ", pi: "ピ", pu: "プ", pe: "ペ", po: "ポ"
  };
  function nameKana(name) {
    const raw = String(name || "Hero").trim();
    const s = raw.toLowerCase();
    if (NAME_KANA[s] && s.length > 3) return NAME_KANA[s];
    if (!/^[a-z]+$/.test(s)) return raw;
    let out = "";
    let i = 0;
    while (i < s.length) {
      const c = s.charAt(i);
      if (c === "n" && (i + 1 === s.length || !/[aiueoy]/.test(s.charAt(i + 1)))) {
        out += "ン";
        i += 1;
        continue;
      }
      if (/[bcdfghjkmprstwz]/.test(c) && s.charAt(i + 1) === c) {
        out += "ッ";
        i += 1;
        continue;
      }
      let hit = "";
      for (let n = 3; n >= 1; n -= 1) {
        if (NAME_KANA[s.substr(i, n)] && s.substr(i, n).length === n) { hit = s.substr(i, n); break; }
      }
      if (!hit) return raw;
      out += NAME_KANA[hit];
      i += hit.length;
    }
    return out;
  }
  // The clearest Japanese voice the browser has (higher-quality voices first), else the first one.
  const JA_VOICE_PREF = [/kyoko.*(premium|enhanced)/i, /o-?ren.*(premium|enhanced)/i, /google\s*日本語/i, /nanami/i,
    /o-?ren/i, /kyoko/i, /otoya/i];
  function pickJaVoice() {
    const list = speechSynthesis.getVoices().filter(function (v) { return /^ja/i.test(v.lang); });
    for (let i = 0; i < JA_VOICE_PREF.length; i += 1) {
      const v = list.filter(function (x) { return JA_VOICE_PREF[i].test(x.name); })[0];
      if (v) return v;
    }
    return list[0] || null;
  }

  function speakBrowser(text, who) {
    if (!window.speechSynthesis) return;
    const conf = VOICE[who] || VOICE.warrior;
    const ja = isKanaLine(text);
    const u = new SpeechSynthesisUtterance(monsterSay(ja ? ROMAJI.readingText(lineOf(text, nameKana(hero && hero.name))) : text, who));
    if (ja) {
      u.lang = "ja-JP";
      const jv = pickJaVoice();
      if (jv) u.voice = jv;
    } else {
      const voice = pickVoice(conf);
      if (voice) u.voice = voice;
      u.lang = (voice && voice.lang) || "en-US";
    }
    // People speak Japanese at the voice's own pace and pitch (the warrior's slower, lower English
    // setting made the Japanese voice drag); monsters keep their own.
    u.rate = ja && !conf.monster ? 1 : conf.rate;
    u.pitch = ja && !conf.monster ? 1 : conf.pitch;
    u.volume = (conf.monster ? 0.34 : 0.38) * (conf.vol == null ? 1 : conf.vol) * soundVol;
    u.onstart = function () { if (conf.monster) startGrowl(conf); };
    u.onend = stopGrowl;
    u.onerror = stopGrowl;
    speakTimer = window.setTimeout(function () {
      if (muted) return;
      speechSynthesis.speak(u);
    }, 40);
  }

  function speakLine(text, who) {
    if (muted || !text) return;
    // Hands-free must not hear the monsters say their own lines.
    if (SPEAK && speakHands) SPEAK.hush(700 + text.length * 75);
    const conf = VOICE[who] || VOICE.warrior;
    window.clearTimeout(speakTimer);
    stopGrowl();
    stopPhononPlay();
    stopClipPlay();
    if (window.speechSynthesis) speechSynthesis.cancel();
    const tok = clipTok;
    const clipVol = conf.vol == null ? 1 : conf.vol;
    const url = clipUrl(who, text);
    const say = function (buf) {
      if (!buf || !playClipBuf(buf, clipVol)) return false;
      clipSources[clipSources.length - 1].addEventListener("ended", function () { if (tok === clipTok) saying = ""; });
      return true;
    };
    saying = url;
    if (say(clipCached(url))) return;
    loadUrl(url).then(function (buf) {
      if (tok !== clipTok) return;
      if (muted) { saying = ""; return; }
      if (say(buf)) return;
      saying = "";
      // The in-browser model only speaks English; Japanese lines fall back to the browser voice.
      if (conf.monster && !isKanaLine(text)) {
        if (phonon && speakPhonon(text, who)) return;
        ensurePhonon();
      }
      speakBrowser(text, who);
    });
  }
  function monTalk(mon) { return (mon.type && mon.type.talk) || "zombie"; }
  function speakMon(mon) {
    if (!mon) return;
    speakLine(mon.raw, monTalk(mon));
  }
  // A boss scene waits for a voice only while there is sound: a page nobody has touched yet has none.
  function voiceOn() { return !!saying && !!audioCtx && audioCtx.state === "running"; }
  function saysNow(mon) { return voiceOn() && saying === clipUrl(monTalk(mon), mon.raw); }

  const ID_COST = 100;
  const PREM_COUNT = 6;
  const PREM_ADD = [-1, -1, 0, 0, 1, 2];

  function gearSum(h, key) {
    if (!h) return 0;
    let n = 0;
    const slots = [h.weapon, h.shield, h.helm, h.armor, h.ring1, h.ring2, h.amulet];
    for (let i = 0; i < slots.length; i += 1) {
      const it = slots[i];
      if (it && it[key]) n += it[key];
    }
    return n;
  }
  function maxLife(h) {
    const w = DATA.warrior;
    return w.chrLife * vitOf(h) + w.lvlLife * h.level + w.adjLife + gearSum(h, "affLife");
  }
  function maxMana(h) {
    const w = DATA.warrior;
    return Math.max(0, w.chrMana * magOf(h) + w.lvlMana * h.level + w.adjMana + gearSum(h, "affMana"));
  }
  function xpNeed(level) {
    return DATA.xp[Math.min(level, DATA.xp.length - 1)] || DATA.xp[DATA.xp.length - 1];
  }
  function uid() {
    nextUid += 1;
    return nextUid;
  }
  function bumpUid(it) {
    if (it && typeof it.uid === "number" && it.uid >= nextUid) nextUid = it.uid + 1;
  }
  function fromBase(b, kind) {
    const it = {
      uid: uid(),
      kind: kind,
      id: b.id,
      name: b.name,
      baseName: b.name,
      gw: b.gw || 1,
      gh: b.gh || 1,
      reqStr: b.reqStr || 0,
      reqDex: b.reqDex || 0,
      minLvl: b.minLvl || 1,
      magical: false,
      identified: true,
      damp: 0,
      acp: 0,
      toHit: 0,
      damMod: 0,
      getHit: 0,
      affStr: 0,
      affDex: 0,
      affMag: 0,
      affVit: 0,
      affLife: 0,
      affMana: 0,
      vAdd: 0,
      vMult: 0
    };
    if (kind === "weapon") {
      it.wkind = b.kind;
      it.hands = b.hands;
      it.min = b.min;
      it.max = b.max;
    } else it.ac = b.ac || 0;
    if (b.dur) {
      it.durMax = b.dur;
      it.dur = b.dur;
    }
    return it;
  }
  function starterWeapon() {
    return fromBase(DATA.weapon, "weapon");
  }
  function starterShield() {
    return fromBase(DATA.shield, "shield");
  }
  function hasDurKind(it) {
    return !!(it && (it.kind === "weapon" || it.kind === "shield" || it.kind === "helm" || it.kind === "armor"));
  }
  function baseDurOf(it) {
    if (!it || !it.id) return 20;
    const bags = [DATA.weapons, DATA.shields, DATA.helms, DATA.armors];
    if (DATA.weapon && DATA.weapon.id === it.id) return DATA.weapon.dur || 20;
    if (DATA.shield && DATA.shield.id === it.id) return DATA.shield.dur || 16;
    for (let b = 0; b < bags.length; b += 1) {
      const list = bags[b] || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].id === it.id) return list[i].dur || 20;
      }
    }
    return 20;
  }
  function ensureDur(it) {
    if (!hasDurKind(it)) return it;
    if (!it.durMax || it.durMax < 1) it.durMax = baseDurOf(it);
    if (typeof it.dur !== "number") it.dur = it.durMax;
    it.dur = Math.max(0, Math.min(it.durMax, it.dur));
    return it;
  }
  function isBroken(it) {
    return !!(hasDurKind(it) && ensureDur(it) && it.dur <= 0);
  }
  function needsRepair(it) {
    return !!(hasDurKind(it) && ensureDur(it) && it.dur < it.durMax);
  }
  function wearItem(it) {
    if (!hasDurKind(it) || it.indestruct) return false;
    ensureDur(it);
    if (it.dur <= 0) return false;
    it.dur -= 1;
    if (it.dur <= 0) {
      it.dur = 0;
      toast(t("broken", { name: labelOf(it) }));
      sfx.blocked();
      refreshDurIcons();
      return true;
    }
    refreshDurIcons();
    return false;
  }

  // DevilutionX FlipCoin(frequency): true 1 in `frequency` times.
  function flipCoin(freq) {
    const n = Math.max(1, freq | 0);
    return Math.floor(Math.random() * n) === 0;
  }

  // Jarulf 3.7.1 / DamageWeapon(player, 30|40): melee 1/30, bow 1/40.
  function wearWeapon() {
    if (!hero || !hero.weapon || isBroken(hero.weapon) || hero.weapon.indestruct) return;
    const freq = usingBow(hero) ? 40 : 30;
    if (!flipCoin(freq)) return;
    wearItem(hero.weapon);
  }

  // DevilutionX DamageArmor: pick helm 1/3 or chest 2/3 (only one piece per hit).
  function damageArmorPiece() {
    if (!hero) return;
    const hasArmor = !!(hero.armor && !isBroken(hero.armor) && !hero.armor.indestruct);
    const hasHelm = !!(hero.helm && !isBroken(hero.helm) && !hero.helm.indestruct);
    if (!hasArmor && !hasHelm) return;
    let targetHead = flipCoin(3);
    if (hasArmor && !hasHelm) targetHead = false;
    if (!hasArmor && hasHelm) targetHead = true;
    wearItem(targetHead ? hero.helm : hero.armor);
  }

  // DevilutionX DoGotHit: after stun anim, !FlipCoin(4) → DamageArmor (3/4 chance).
  // Shield durability only drops on block in Diablo; this trial has no block, so skip shields.
  function wearArmorOnStun() {
    if (!flipCoin(4)) damageArmorPiece();
  }

  // Diablo DrawDurIcon4Item: warn at dur ≤ 5 (gold), fully red at ≤ 2.
  const DUR_WARN_GOLD = 5;
  const DUR_WARN_RED = 2;

  function durGoldPartition(it) {
    ensureDur(it);
    if (it.dur > DUR_WARN_GOLD || it.dur <= 0) return -1;
    if (it.dur <= DUR_WARN_RED) return 0;
    return (it.dur - DUR_WARN_RED) / (DUR_WARN_GOLD - DUR_WARN_RED);
  }

  function durIconSvg(kind) {
    if (kind === "helm") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 14c0-5.2 3.4-9 8-9s8 3.8 8 9v2H4zm3 3h10v2.5c0 .8-.7 1.5-1.5 1.5h-7C7.7 21 7 20.3 7 19.5z"/></svg>';
    }
    if (kind === "armor") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3 8 5 5 7v4l2 1v7h10v-7l2-1V7l-3-2z"/></svg>';
    }
    if (kind === "shield") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 5 5v7c0 5 3.2 8.4 7 10 3.8-1.6 7-5 7-10V5z"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 3h3v7l8 2v2l-8 1v6H8v-6L4 13v-2l4-1z"/></svg>';
  }

  function refreshDurIcons() {
    const box = els.durIcons || document.getElementById("hell-dur-icons");
    if (!box) return;
    els.durIcons = box;
    box.innerHTML = "";
    if (!hero) return;
    const slots = [
      { it: hero.helm, kind: "helm" },
      { it: hero.armor, kind: "armor" },
      { it: hero.weapon, kind: "weapon" },
      { it: (!isTwoHand(hero.weapon) && hero.shield) ? hero.shield : null, kind: "shield" }
    ];
    slots.forEach(function (s) {
      if (!s.it || !hasDurKind(s.it) || s.it.indestruct) return;
      const part = durGoldPartition(s.it);
      if (part < 0) return;
      const el = document.createElement("div");
      el.className = "hell-dur-ico" + (part <= 0 ? " is-red" : part >= 1 ? " is-gold" : " is-blend");
      el.title = labelOf(s.it) + " — " + t("durability") + " " + s.it.dur + "/" + s.it.durMax;
      const svg = durIconSvg(s.kind);
      const red = document.createElement("span");
      red.className = "hell-dur-layer hell-dur-red";
      red.innerHTML = svg;
      el.appendChild(red);
      if (part > 0) {
        const gold = document.createElement("span");
        gold.className = "hell-dur-layer hell-dur-gold";
        gold.style.clipPath = "inset(0 0 " + Math.round((1 - part) * 100) + "% 0)";
        gold.innerHTML = svg;
        el.appendChild(gold);
      }
      box.appendChild(el);
    });
  }

  // Jarulf: dungeon finds start at (1 + max/4) .. 3·max/4 durability.
  function rollFoundDur(it) {
    if (!hasDurKind(it) || it.indestruct) return it;
    ensureDur(it);
    const max = it.durMax;
    const lo = 1 + Math.floor(max / 4);
    const hi = Math.max(lo, Math.floor((3 * max) / 4));
    it.dur = randRange(lo, hi);
    return it;
  }
  function weaponOf(h) {
    if (h && h.weapon && !isBroken(h.weapon)) return h.weapon;
    return { id: "fists", name: t("fists"), kind: "weapon", wkind: "hand", hands: 1, min: 1, max: 1, damp: 0 };
  }
  function isTwoHand(it) {
    return !!(it && it.hands === 2);
  }
  function itemAc(it) {
    if (!it || isBroken(it)) return 0;
    let ac = it.ac || 0;
    if (it.acp) {
      let bonus = Math.trunc(ac * it.acp / 100);
      if (bonus === 0) bonus = it.acp > 0 ? 1 : -1;
      ac += bonus;
    }
    return ac;
  }
  function armorOf(h) {
    if (!h) return 0;
    let ac = itemAc(h.helm) + itemAc(h.armor);
    if (h.shield && !isTwoHand(h.weapon)) ac += itemAc(h.shield);
    return ac;
  }
  function wpnDmg(it, which) {
    const mul = 1 + (it.damp || 0) / 100;
    const base = which === "max" ? it.max : it.min;
    return Math.max(1, Math.round(base * mul) + (it.damMod || 0));
  }
  function dmgRange(h) {
    const wpn = weaponOf(h);
    const bonus = (h.level * strOf(h)) / 100;
    const lo = Math.max(1, Math.round((wpnDmg(wpn, "min") + bonus) * T.damageScale));
    const hi = Math.max(lo, Math.round((wpnDmg(wpn, "max") + bonus) * T.damageScale));
    return lo + "-" + hi;
  }
  function signed(n) {
    return (n > 0 ? "+" : "") + n;
  }
  function itemStats(it) {
    if (!it) return "";
    if (it.magical && !it.identified) return t("notId");
    const bits = [];
    if (it.kind === "weapon") bits.push(t("damage") + " " + wpnDmg(it, "min") + "-" + wpnDmg(it, "max"));
    if (it.kind === "shield" || it.kind === "helm" || it.kind === "armor") bits.push(t("armor") + " " + itemAc(it));
    if (hasDurKind(it)) {
      ensureDur(it);
      bits.push(t("durability") + " " + it.dur + "/" + it.durMax);
    }
    if (it.magical && it.identified) {
      if (it.toHit) bits.push(t("toHit") + " " + signed(it.toHit));
      if (it.affStr) bits.push(t("str") + " " + signed(it.affStr));
      if (it.affMag) bits.push(t("mag") + " " + signed(it.affMag));
      if (it.affDex) bits.push(t("dex") + " " + signed(it.affDex));
      if (it.affVit) bits.push(t("vit") + " " + signed(it.affVit));
      if (it.affLife) bits.push(t("life") + " " + signed(it.affLife));
      if (it.affMana) bits.push(t("mana") + " " + signed(it.affMana));
      if (it.getHit) bits.push(t("getHit") + " " + signed(it.getHit));
    }
    return bits.join(" · ");
  }
  function strOf(h) {
    return h.str + gearSum(h, "affStr");
  }
  function magOf(h) {
    return h.mag + gearSum(h, "affMag");
  }
  function dexOf(h) {
    return h.dex + gearSum(h, "affDex");
  }
  function vitOf(h) {
    return h.vit + gearSum(h, "affVit");
  }
  function canWear(it) {
    if (!it || !hero) return true;
    return strOf(hero) >= (it.reqStr || 0) && dexOf(hero) >= (it.reqDex || 0);
  }
  function playerToHit(h) {
    return Math.max(5, Math.min(95, 50 + Math.floor(dexOf(h) / 2) + gearSum(h, "toHit")));
  }
  function reqEl(it, key) {
    const need = key === "dex" ? it.reqDex : it.reqStr;
    if (!need) return null;
    const s = document.createElement("span");
    const have = hero ? (key === "dex" ? dexOf(hero) : strOf(hero)) : need;
    s.className = "hell-req" + (have < need ? " is-need" : "");
    // The number stays with the word before it ("Strength 30"): a shop row left "30" alone on
    // a line. Only that space is kept; the whole of "Needs Strength 30" unbroken pushed the
    // shop's Buy buttons out of the card.
    s.textContent = t(key === "dex" ? "reqDex" : "reqStr", { n: need }).replace(/ (\S+)$/, "\u00a0$1") +
      (have < need ? " (" + t("reqHave", { n: have }) + ")" : "");
    return s;
  }
  function usingBow(h) {
    const wpn = weaponOf(h);
    return wpn.wkind === "bow" || wpn.kind === "bow";
  }
  function reachOf(h) {
    if (usingBow(h)) return T.lightRadius;
    // Warrior melee: type-target only adjacent tiles (vision can still see farther).
    return 1;
  }
  function dropLastWord(s) {
    const raw = String(s || "");
    if (!raw) return "";
    const trimmed = raw.replace(/\s+$/, "");
    const i = trimmed.lastIndexOf(" ");
    if (i < 0) return "";
    return trimmed.slice(0, i + 1);
  }
  // Kana lines are typed without spaces: drop back to the start of the line's current word instead.
  function dropTypedWord(raw, s) {
    return raw && isKanaLine(raw) ? ROMAJI.dropWord(lineOf(raw, hero.name), s) : dropLastWord(s);
  }
  function interruptTyped() {
    const on = target || objTarget;
    typed = dropTypedWord(on && on.raw, typed);
    chant = dropTypedWord(spellGoal, chant);
    if (target) target.typed = typed;
    if (objTarget) objTarget.typed = typed;
  }

  function stunned() {
    return !!(hero && hero.hurt > 0);
  }
  // Keys typed while stunned (onKey), played back when the stun ends (loop).
  let stunQueue = [];
  let stunToastAt = -1e9;
  function flushStunQueue() {
    if (!stunQueue.length || stunned()) return;
    const keys = stunQueue;
    stunQueue = [];
    if (mode !== "play") return;
    keys.forEach(function (key) {
      onKey({ key: key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, repeat: false, preventDefault: function () {} });
    });
  }

  // DevilutionX StartPlrHit: Warrior stuns when floor(dam) >= character level.
  // Barbarian would use clvl + clvl/4; this trial is Warrior-only.
  function startPlrHit(dam, force) {
    if (!hero) return false;
    const whole = Math.max(0, Math.floor(dam));
    const clvl = hero.level || 1;
    if (!force && whole < clvl) return false;
    hero.hurt = T.hitRecovery != null ? T.hitRecovery : 0.3;
    // Stop walking, but keep typed progress (bows still lose a word — Diablo-style interrupt).
    path = [];
    hero.moving = false;
    if (usingBow(hero)) interruptTyped();
    wearArmorOnStun();
    return true;
  }
  function avgHit(h) {
    const wpn = weaponOf(h);
    const bonus = (h.level * strOf(h)) / 100;
    const mid = (wpnDmg(wpn, "min") + wpnDmg(wpn, "max")) / 2;
    return (mid + bonus) * T.damageScale;
  }
  function rollHit(h) {
    const wpn = weaponOf(h);
    const lo = wpnDmg(wpn, "min");
    const hi = wpnDmg(wpn, "max");
    const roll = lo + Math.floor(Math.random() * (hi - lo + 1));
    const bonus = (h.level * strOf(h)) / 100;
    let dmg = (roll + bonus) * T.damageScale;
    const crit = Math.random() * 100 < h.level;
    if (crit) dmg *= 2;
    return { dmg: Math.max(1, Math.round(dmg)), crit: crit };
  }
  function randRange(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }
  // Item and monster names in the UI language (I18N.names by data id); English is the data's own name.
  function localName(id, en) {
    const l = lang();
    const n = l !== "en" && I18N && I18N.names && I18N.names[id];
    return (n && n[l]) || en;
  }
  // A magic item's name is composed at display time: it.name keeps the English one (save data).
  function localItemName(it) {
    const l = lang();
    const base = localName(it.id, it.baseName || it.name);
    if (it.magical && !it.identified) return base;
    if (!it.magical) return it.baseName && it.name && it.name !== it.baseName ? it.name : base; // a renamed (unique) item keeps its name
    if (l === "en") return it.name;
    const aff = I18N && I18N.affixes;
    const pre = it.prefix ? aff && aff.prefix && aff.prefix[it.prefix] && aff.prefix[it.prefix][l] : "";
    const suf = it.suffix ? aff && aff.suffix && aff.suffix[it.suffix] && aff.suffix[it.suffix][l] : "";
    if ((it.prefix && !pre) || (it.suffix && !suf)) return it.name;
    if (l === "jp") return (suf ? suf + "の" : "") + (pre || "") + base;
    return (suf ? suf + "의 " : "") + (pre ? pre + " " : "") + base;
  }
  function labelOf(it) {
    if (it.kind === "gold") return it.amount + " " + t("gold");
    if (it.kind === "heal" || it.id === "heal") return t("healPot");
    if (it.kind === "mana" || it.id === "mana") return t("manaPot");
    return localItemName(it) || t("emptyName");
  }
  function isMagic(it) {
    return !!(it && it.magical);
  }

  function invW() { return T.invW || 10; }
  function invH() { return T.invH || 4; }
  function spriteId(it) {
    if (!it) return "loot";
    if (it.kind === "heal" || it.kind === "mana" || it.kind === "gold") return it.kind;
    if (it.id === "heal" || it.id === "mana") return it.id;
    return it.id || it.kind;
  }
  function sizeOf(it) {
    if (!it) return { w: 1, h: 1 };
    if (it.kind === "heal" || it.kind === "mana" || it.kind === "gold") return { w: 1, h: 1 };
    if (it.gw && it.gh) return { w: it.gw, h: it.gh };
    const bags = [DATA.weapons, DATA.shields, DATA.helms, DATA.armors, DATA.rings, DATA.amulets];
    for (let b = 0; b < bags.length; b += 1) {
      const list = bags[b] || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].id === it.id) return { w: list[i].gw || 1, h: list[i].gh || 1 };
      }
    }
    return { w: 1, h: 1 };
  }
  function slotOf(it) {
    if (!it) return null;
    if (it.kind === "weapon") return "weapon";
    if (it.kind === "shield") return "shield";
    if (it.kind === "helm") return "helm";
    if (it.kind === "armor") return "armor";
    if (it.kind === "ring") return "ring";
    if (it.kind === "amulet") return "amulet";
    return null;
  }
  function slotKind(slot) {
    if (slot === "ring1" || slot === "ring2") return "ring";
    return slot;
  }
  function slotMatches(it, slot) {
    return slotOf(it) === slotKind(slot);
  }
  function slotLabel(slot) {
    if (slot === "helm") return t("helm");
    if (slot === "armor") return t("body");
    if (slot === "ring1" || slot === "ring2") return t("ring");
    if (slot === "amulet") return t("amulet");
    return t(slot);
  }
  const ICONS = {
    heal: '<rect x="13" y="1" width="6" height="5" rx="1.4" fill="#8a5a28"/><rect x="11.5" y="5" width="9" height="2.5" rx="0.6" fill="#5c3a18"/><path fill="#6b1d2a" d="M13.2 7.2h5.6v4.2c4.2 1.7 10.2 6.2 10.2 12.2 0 5.6-5.8 8.6-13 8.6S3 29.2 3 23.6c0-6 6-10.5 10.2-12.2V7.2z"/><ellipse cx="16" cy="23.4" rx="10.4" ry="7.6" fill="#e11d48"/><path fill="#9f1239" d="M6.6 22.4c.7-3.5 4.8-6.4 9.4-6.4s8.7 2.9 9.4 6.4c-1.3.8-5.1 1.5-9.4 1.5s-8.1-.7-9.4-1.5z"/><ellipse cx="11.4" cy="19.6" rx="3.5" ry="4.3" fill="#fda4af" opacity="0.55"/>',
    mana: '<rect x="13" y="1" width="6" height="5" rx="1.4" fill="#8a5a28"/><rect x="11.5" y="5" width="9" height="2.5" rx="0.6" fill="#5c3a18"/><path fill="#1e3a5f" d="M13.2 7.2h5.6v4.2c4.2 1.7 10.2 6.2 10.2 12.2 0 5.6-5.8 8.6-13 8.6S3 29.2 3 23.6c0-6 6-10.5 10.2-12.2V7.2z"/><ellipse cx="16" cy="23.4" rx="10.4" ry="7.6" fill="#38bdf8"/><path fill="#0284c7" d="M6.6 22.4c.7-3.5 4.8-6.4 9.4-6.4s8.7 2.9 9.4 6.4c-1.3.8-5.1 1.5-9.4 1.5s-8.1-.7-9.4-1.5z"/><ellipse cx="11.4" cy="19.6" rx="3.5" ry="4.3" fill="#e0f2fe" opacity="0.5"/>',
    gold: '<ellipse cx="12" cy="20" rx="7" ry="5" fill="#a16207"/><ellipse cx="20" cy="20" rx="7" ry="5" fill="#d4a017"/><ellipse cx="16" cy="16" rx="7" ry="5" fill="#fbbf24"/>',
    dagger: '<path fill="#c4b49a" d="M15 3l2 1 1 18-3 1-3-1 1-18z"/><rect x="12" y="21" width="8" height="2" fill="#6a4a24"/><rect x="14" y="23" width="4" height="6" fill="#8a5a28"/>',
    club: '<path fill="#6a4a24" d="M15 8h2v20h-2z"/><ellipse cx="16" cy="8" rx="5" ry="6" fill="#8a5a28"/>',
    "short-sword": '<path fill="#d9d0c4" d="M15 2h2l1 20h-4z"/><rect x="11" y="21" width="10" height="2" fill="#d4a017"/><rect x="14" y="23" width="4" height="7" fill="#6a4a24"/>',
    sabre: '<path fill="#d9d0c4" d="M18 3c4 8 4 14-1 20h-3c4-6 4-12 0-19z"/><rect x="11" y="21" width="9" height="2" fill="#d4a017"/><rect x="14" y="23" width="4" height="7" fill="#6a4a24"/>',
    falchion: '<path fill="#c4b49a" d="M14 3h5c2 8 3 14-2 20h-5c4-6 3-13 2-20z"/><rect x="10" y="21" width="11" height="2" fill="#d4a017"/><rect x="14" y="23" width="4" height="7" fill="#5c3a18"/>',
    "short-bow": '<path fill="none" stroke="#8a5a28" stroke-width="2.4" d="M10 4c8 6 8 18 0 24"/><path fill="none" stroke="#d9d0c4" stroke-width="1.2" d="M10 4c-1 8-1 16 0 24"/><path fill="#6a4a24" d="M22 14h6v2h-6z"/>',
    "small-axe": '<path fill="#6a4a24" d="M15 6h2v24h-2z"/><path fill="#c4b49a" d="M17 6l10 4-1 6-9-2z"/>',
    mace: '<path fill="#6a4a24" d="M15 12h2v18h-2z"/><circle cx="16" cy="9" r="6" fill="#8a7358"/><circle cx="16" cy="9" r="2" fill="#c4b49a"/>',
    buckler: '<circle cx="16" cy="16" r="12" fill="#8a5a28"/><circle cx="16" cy="16" r="8" fill="#c4a05a"/><circle cx="16" cy="16" r="3" fill="#d4a017"/>',
    "small-shield": '<path fill="#8a5a28" d="M16 3l12 5v10c0 7-6 12-12 14C10 30 4 25 4 18V8z"/><path fill="#c4a05a" d="M16 6l8 4v8c0 5-4 9-8 10-4-1-8-5-8-10V10z"/>',
    "large-shield": '<path fill="#5c3a18" d="M16 2l13 6v12c0 8-7 11-13 12C10 31 3 28 3 20V8z"/><path fill="#8a5a28" d="M16 5l9 4v10c0 6-5 9-9 10-4-1-9-4-9-10V9z"/><path fill="#d4a017" d="M15 8h2v18h-2z"/>',
    cap: '<path fill="#6a5340" d="M6 18c1-10 19-10 20 0v4H6z"/><path fill="#8a7358" d="M6 18h20v3H6z"/>',
    "skull-cap": '<path fill="#8a7358" d="M8 20c1-9 15-9 16 0v3H8z"/><path fill="#c4b49a" d="M8 20h16v2H8z"/>',
    rags: '<path fill="#6a5340" d="M10 6h12l2 4v16l-4-2-3 3-3-3-4 2V10z"/><path fill="#8a7358" d="M12 10h8v8h-8z"/>',
    cape: '<path fill="#5c3d2e" d="M11 5h10v3l7 20H4l7-20z"/><path fill="#8a5a28" d="M13 5h6v3h-6z"/>',
    cloak: '<path fill="#3d2a22" d="M10 5h12v4l8 19H2l8-19z"/><path fill="#6a4a24" d="M12 5h8v4h-8z"/>',
    ring: '<circle cx="16" cy="16" r="9" fill="none" stroke="#d4a017" stroke-width="3"/><circle cx="16" cy="7" r="3" fill="#6ee7c5"/>',
    amulet: '<path fill="#d4a017" d="M16 2l2 8h-4z"/><circle cx="16" cy="20" r="8" fill="#5c3a18"/><circle cx="16" cy="20" r="5" fill="#38bdf8"/>',
    loot: '<rect x="8" y="10" width="16" height="14" rx="2" fill="#c4b49a"/>'
  };
  function iconSvg(id) {
    return '<svg class="hell-icon" viewBox="0 0 32 32" aria-hidden="true">' + (ICONS[id] || ICONS.loot) + "</svg>";
  }
  function iconEl(it) {
    const wrap = document.createElement("span");
    wrap.className = "hell-ico";
    wrap.innerHTML = iconSvg(spriteId(it));
    return wrap;
  }
  function ignoredItem(it, ignore) {
    if (!it || ignore == null) return !it;
    if (Array.isArray(ignore)) return ignore.indexOf(it) >= 0;
    return it === ignore;
  }
  function cellsOf(list, ignore) {
    const cells = new Array(invW() * invH());
    (list || []).forEach(function (it) {
      if (ignoredItem(it, ignore)) return;
      const s = sizeOf(it);
      const gx = it.gx || 0;
      const gy = it.gy || 0;
      for (let y = 0; y < s.h; y += 1) {
        for (let x = 0; x < s.w; x += 1) {
          cells[(gy + y) * invW() + (gx + x)] = it;
        }
      }
    });
    return cells;
  }
  function canPlaceIn(list, it, gx, gy, ignore) {
    const s = sizeOf(it);
    if (gx < 0 || gy < 0 || gx + s.w > invW() || gy + s.h > invH()) return false;
    const skip = ignore == null ? it : ignore;
    const cells = cellsOf(list, skip);
    for (let y = 0; y < s.h; y += 1) {
      for (let x = 0; x < s.w; x += 1) {
        if (cells[(gy + y) * invW() + (gx + x)]) return false;
      }
    }
    return true;
  }
  function overlappingAt(it, gx, gy, ignore) {
    const s = sizeOf(it);
    const cells = cellsOf(hero.inv, ignore == null ? it : ignore);
    const found = [];
    for (let y = 0; y < s.h; y += 1) {
      for (let x = 0; x < s.w; x += 1) {
        const o = cells[(gy + y) * invW() + (gx + x)];
        if (o && found.indexOf(o) < 0) found.push(o);
      }
    }
    return found;
  }
  function nearestPlace(it, gx, gy, ignore) {
    const s = sizeOf(it);
    let best = null;
    let bestD = 99;
    for (let y = 0; y <= invH() - s.h; y += 1) {
      for (let x = 0; x <= invW() - s.w; x += 1) {
        const d = Math.abs(x - gx) + Math.abs(y - gy);
        if (d > 2 || d >= bestD) continue;
        if (!canPlace(it, x, y, ignore)) continue;
        bestD = d;
        best = { gx: x, gy: y };
      }
    }
    return best;
  }
  function findSpaceIn(list, it, ignore) {
    const s = sizeOf(it);
    for (let y = 0; y <= invH() - s.h; y += 1) {
      for (let x = 0; x <= invW() - s.w; x += 1) {
        if (canPlaceIn(list, it, x, y, ignore)) return { gx: x, gy: y };
      }
    }
    return null;
  }
  function findSpace(it, ignore) {
    return findSpaceIn(hero.inv, it, ignore);
  }
  function canPlace(it, gx, gy, ignore) {
    return canPlaceIn(hero.inv, it, gx, gy, ignore);
  }
  function putInInv(it) {
    const spot = findSpace(it);
    if (!spot) return false;
    it.gx = spot.gx;
    it.gy = spot.gy;
    hero.inv.push(it);
    return true;
  }
  function takeFromInv(it) {
    hero.inv = hero.inv.filter(function (x) { return x !== it; });
  }
  function packInv(list) {
    const kept = [];
    (list || []).forEach(function (it) {
      if (!it || it.kind === "gold") return;
      let spot = findSpaceIn(kept, it);
      if (!spot) {
        it.gw = 1;
        it.gh = 1;
        spot = findSpaceIn(kept, it);
      }
      if (!spot) return;
      it.gx = spot.gx;
      it.gy = spot.gy;
      kept.push(it);
    });
    return kept;
  }

  function fillHero(h) {
    h.maxLife = maxLife(h);
    h.maxMana = maxMana(h);
    if (h.life == null || h.life > h.maxLife) h.life = h.maxLife;
    if (h.mana == null || h.mana > h.maxMana) h.mana = h.maxMana;
  }

  // The hero's name is typed in lines ("My name is {name}." / "なまえは {name}です。"), so it keeps
  // only what both matchers can type: accents fold to plain letters (José -> Jose), and anything
  // else that is not a letter, space, ' or - goes (digits, kana, kanji). Saves load through here too.
  function heroName(name) {
    // 勇者 (JA_HERO, the Japanese study's default) is kept: Japanese lines give it its reading.
    if (String(name || "").trim() === "勇者") return "勇者";
    let s = String(name || "");
    try { s = s.normalize("NFD"); } catch (err) { /* old engines: keep as is */ }
    // A phone's smart punctuation makes O'Neil "O’Neil": curly apostrophes and dashes fold to ' and -.
    s = s.replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'").replace(/[\u2010-\u2015]/g, "-");
    s = s.replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^A-Za-z' -]/g, "");
    return s.replace(/\s+/g, " ").trim().slice(0, 16).trim() || "Hero";
  }
  function newHero(name) {
    const w = DATA.warrior;
    const h = {
      name: heroName(name),
      cls: "warrior",
      str: w.str,
      mag: w.mag,
      dex: w.dex,
      vit: w.vit,
      level: 1,
      xp: 0,
      points: 0,
      life: 0,
      mana: 0,
      belt: [{ id: "heal" }, { id: "heal" }, null, null, null, null, null, null],
      gold: 0,
      inv: [],
      weapon: starterWeapon(),
      shield: starterShield(),
      helm: null,
      armor: null,
      ring1: null,
      ring2: null,
      amulet: null,
      premium: [null, null, null, null, null, null],
      premiumLevel: 0,
      spells: { simplify: 1 },
      bestiary: {},
      sawHint: false,
      tutorialDone: false,
      bossDefeated: false, // Bub
      beaten: {}, // the bosses after him, by id
      stats: { lines: 0, kills: 0, spoken: 0 },
      phrasebook: {},
      dlvl: 0,
      seed: (Math.random() * 0xffffffff) >>> 0,
      x: 20,
      y: 20,
      px: 20,
      py: 20,
      face: 1,
      townX: 20,
      townY: 20
    };
    fillHero(h);
    h.life = h.maxLife;
    h.mana = h.maxMana;
    return h;
  }

  // Save slots. Slot "1" is the original single save's own key (SAVE), so an existing save is
  // slot 1 as it stands: nothing to copy, and an older page still open reads and writes the same
  // hero. Other slots are SAVE + ":" + n. Each save carries when it was last played (at) and the
  // language being learned (study), which only the Saves card changes (moveSlot). SLOT_KEY remembers the slot played last,
  // SLOT_KEY + "-ja" / "-en" the one played last in each course.
  // The slots are found by their keys, so no list can fall out of step with them.
  const SLOT_KEY = "rjca-language-hell-slot";
  const SLOT_PREFIX = SAVE + ":";
  let activeSlot = null; // the slot the hero in play saves to (null: none yet)
  function slotKey(id) {
    return id === "1" ? SAVE : SLOT_PREFIX + id;
  }
  function slotRaw(id) {
    try {
      const raw = JSON.parse(localStorage.getItem(slotKey(id)) || "null");
      return raw && typeof raw === "object" ? raw : null;
    } catch (err) {
      return null;
    }
  }
  // The course a save was played in, by what is in it: lines met and beaten, kana, kanji and words
  // learned, in Japanese and in English. One must have at least twice the other's; "" when not.
  function learnedIn(raw) {
    let ja = 0;
    let en = 0;
    const each = function (o, fn) { if (o && typeof o === "object") Object.keys(o).forEach(function (k) { fn(k, o[k]); }); };
    const line = function (text, n) {
      if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) ja += n;
      else if (/[a-z]/i.test(text)) en += n;
    };
    // A kana, kanji or word of the schools. (An entry without an answer says nothing.)
    const card = function (s) { return !s ? 0 : s.k ? 2 : s.s > 0 || s.r > 0 || s.w > 0 || s.b > 0 ? 1 : 0; };
    each(raw.phrasebook, function (k, e) { line(k, e && e.n > 0 ? 2 : 1); });
    each(raw.bestiary, function (k, e) { if (e && Array.isArray(e.seen)) e.seen.forEach(function (x) { line(String(x), 1); }); });
    const kana = raw.kana && typeof raw.kana === "object" ? raw.kana : {};
    each(kana.p, function (k, s) { ja += card(s); });
    each(kana.w, function (k, n) { if (n > 0) ja += 1; });
    each(raw.kanji, function (k, r) { if (r) ja += r.ok > 0 ? 2 : r.met ? 1 : 0; });
    each(kana.en && kana.en.sch && kana.en.sch.p, function (k, s) { en += card(s); });
    if (raw.name === JA_HERO) ja += 1; // only the Japanese course names a hero so
    return ja && ja >= en * 2 ? "ja" : en && en >= ja * 2 ? "en" : "";
  }
  // Saves from before slots don't say their course, and the page they were made with went by the
  // course setting. That is noted once, before playing changes it, for the ones that don't tell.
  const STUDY_WAS_KEY = "rjca-language-hell-study-was";
  let studyWas = "";
  function noteOldStudy() {
    try {
      const was = localStorage.getItem(STUDY_WAS_KEY);
      studyWas = was !== null ? was : localStorage.getItem(STUDY_KEY) || "";
      if (was === null && listSlots().some(function (s) { return STUDIES.indexOf(s.raw.study) < 0; })) localStorage.setItem(STUDY_WAS_KEY, studyWas);
    } catch (err) { /* ignore */ }
  }
  // The course a save belongs to: as written in it, else as it was played, else by the old setting;
  // "" when nothing tells (it is then shown under both).
  function studyOf(raw) {
    if (STUDIES.indexOf(raw.study) >= 0) return raw.study;
    return learnedIn(raw) || (STUDIES.indexOf(studyWas) >= 0 ? studyWas : "");
  }
  // What a save writes as its course. One that never said (unsure) goes on saying nothing until
  // what was learned tells: opening it under a course moves it nowhere.
  function studyToSave(h) {
    if (h.unsure && learnedIn(h) === h.study) h.unsure = false;
    return h.unsure ? undefined : h.study || study;
  }
  // Puts a save in the other course. Only that changes: all it holds stays, for both languages.
  // The course it goes to still goes on with the hero played last there.
  function moveSlot(id, course) {
    const raw = slotRaw(id);
    if (!raw || STUDIES.indexOf(course) < 0) return false;
    raw.study = course;
    try {
      localStorage.setItem(slotKey(id), JSON.stringify(raw));
      STUDIES.forEach(function (c) {
        if (c !== course && localStorage.getItem(SLOT_KEY + "-" + c) === id) localStorage.removeItem(SLOT_KEY + "-" + c);
      });
    } catch (err) {
      return false;
    }
    return true;
  }
  function inCourse(raw, course) {
    const of = studyOf(raw);
    return !of || of === course;
  }
  // Every save, or those of one course, last played first: [{ id, raw }].
  function listSlots(course) {
    const ids = [];
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k === SAVE) ids.push("1");
        else if (k && k.indexOf(SLOT_PREFIX) === 0 && /^[1-9]\d{0,5}$/.test(k.slice(SLOT_PREFIX.length))) {
          const id = k.slice(SLOT_PREFIX.length);
          if (id !== "1") ids.push(id);
        }
      }
    } catch (err) { /* no storage */ }
    const out = [];
    ids.forEach(function (id) {
      const raw = slotRaw(id);
      if (raw && (!course || inCourse(raw, course))) out.push({ id: id, raw: raw });
    });
    out.sort(function (a, b) {
      return (Number(b.raw.at) || 0) - (Number(a.raw.at) || 0) || Number(a.id) - Number(b.id);
    });
    return out;
  }
  // The save a course goes on with: the one played last in it, if it is still there, else its newest.
  function currentSlot(course) {
    const c = course || study;
    const good = function (id) {
      const raw = id ? slotRaw(id) : null;
      return raw && inCourse(raw, c) ? id : null;
    };
    let id = good(activeSlot);
    if (id) return id;
    try { id = good(localStorage.getItem(SLOT_KEY + "-" + c)) || good(localStorage.getItem(SLOT_KEY)); } catch (err) { /* ignore */ }
    if (id) return id;
    const all = listSlots(c);
    return all.length ? all[0].id : null;
  }
  // The first free slot. A save that can't be read is not shown, but its text is kept.
  function newSlotId() {
    let n = 1;
    while (storedText(String(n)) !== null) n += 1;
    return String(n);
  }
  // The active slot's text as this tab last read or wrote it. Anything else in storage was put
  // there by another tab playing the same save (or deleting it): see save().
  let slotText = null;
  function storedText(id) {
    try { return localStorage.getItem(slotKey(id)); } catch (err) { return null; }
  }
  function useSlot(id) {
    activeSlot = id;
    slotText = storedText(id);
    storeSetting(SLOT_KEY, id);
    storeSetting(SLOT_KEY + "-" + study, id);
  }
  function deleteSlot(id) {
    try { localStorage.removeItem(slotKey(id)); } catch (err) { /* ignore */ }
    if (activeSlot === id) activeSlot = null;
    try {
      [SLOT_KEY].concat(STUDIES.map(function (c) { return SLOT_KEY + "-" + c; })).forEach(function (k) {
        if (localStorage.getItem(k) === id) localStorage.removeItem(k);
      });
    } catch (err) { /* ignore */ }
  }

  // A save that did not go through (storage full or off): said once, in play, when no other
  // message is up. The last one that did is still there.
  let saveWarn = ""; // "", "due", "said"
  function save() {
    // Mini games from the title card play with a copy of the saved hero (or a new visitor's
    // stand-in): nothing they do reaches the save.
    if (!hero || gamesOnly) return;
    if (elsewhere) return;
    if (!activeSlot) useSlot(newSlotId());
    // A save writes the whole hero, so a tab left behind would undo what another tab did since
    // (gold, kana learned). The tab that finds the save changed stops instead.
    if (storedText(activeSlot) !== slotText) {
      stopElsewhere();
      return;
    }
    try {
      const text = JSON.stringify({
        at: Date.now(), study: studyToSave(hero),
        name: hero.name,
        str: hero.str, mag: hero.mag, dex: hero.dex, vit: hero.vit,
        level: hero.level, xp: hero.xp, points: hero.points,
        life: hero.life, mana: hero.mana, belt: hero.belt,
        gold: hero.gold, inv: hero.inv, weapon: hero.weapon, shield: hero.shield,
        helm: hero.helm, armor: hero.armor,
        ring1: hero.ring1, ring2: hero.ring2, amulet: hero.amulet,
        premium: hero.premium, premiumLevel: hero.premiumLevel,
        spells: hero.spells, bestiary: hero.bestiary, sawHint: !!hero.sawHint,
        tutorialDone: !!hero.tutorialDone, fresh: hero.fresh, bossDefeated: !!hero.bossDefeated, beaten: hero.beaten, stats: hero.stats, phrasebook: hero.phrasebook,
        dlvl: hero.dlvl, seed: hero.seed, kana: hero.kana, kanji: hero.kanji, fest: hero.fest, story: hero.story,
        x: hero.x, y: hero.y, townX: hero.townX, townY: hero.townY
      });
      localStorage.setItem(slotKey(activeSlot), text);
      slotText = text;
      if (saveWarn === "due") saveWarn = "";
    } catch (err) {
      if (!saveWarn) saveWarn = "due";
    }
  }

  // This save went on in another tab: nothing more is saved here, and a card over everything
  // offers a reload, which reads the newest save. The tab played last is the one that goes on.
  let elsewhere = false;
  function stopElsewhere() {
    if (elsewhere) return;
    elsewhere = true;
    mode = "elsewhere";
    hold = false;
    path = [];
    stopAmbient(0.2);
    setGameMusic(null);
    const box = document.createElement("div");
    box.className = "hell-overlay hell-elsewhere";
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "elsewhere-title");
    box.setAttribute("aria-describedby", "elsewhere-text");
    const card = document.createElement("div");
    card.className = "hell-card";
    const h = document.createElement("h2");
    h.id = "elsewhere-title";
    h.textContent = t("elsewhereTitle");
    const p = document.createElement("p");
    p.id = "elsewhere-text";
    p.className = "hell-card-lead";
    p.textContent = t("elsewhereText");
    const acts = document.createElement("div");
    acts.className = "quiz-actions";
    const go = document.createElement("button");
    go.type = "button";
    go.id = "btn-elsewhere";
    go.className = "quiz-btn primary";
    go.textContent = t("updateRefresh");
    go.addEventListener("click", function () { window.location.reload(); });
    acts.appendChild(go);
    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(acts);
    box.appendChild(card);
    // Whatever was open (the school, a shop, a game) takes no more keys or clicks.
    Array.from(stage.children).forEach(function (el) { el.inert = true; });
    stage.appendChild(box);
    go.focus({ preventScroll: true });
  }
  // Told by the browser as soon as another tab writes: stop then, not at the next save.
  window.addEventListener("storage", function (e) {
    if (!hero || gamesOnly || !activeSlot) return;
    if (e.key !== null && e.key !== slotKey(activeSlot)) return;
    if (storedText(activeSlot) !== slotText) stopElsewhere();
  });

  noteOldStudy();

  // The hero in a slot (by default the one Continue loads), or null.
  function loadSave(id) {
    try {
      const sid = id || currentSlot();
      const raw = sid ? slotRaw(sid) : null;
      if (!raw) return null;
      const h = newHero(raw.name);
      ["str", "mag", "dex", "vit", "level", "xp", "points", "life", "mana", "dlvl", "seed", "x", "y", "townX", "townY"].forEach(function (k) {
        if (typeof raw[k] === "number") h[k] = raw[k];
      });
      // Always 8 slots: a short or long belt array (a hand-edited or damaged save) drew that many.
      if (Array.isArray(raw.belt)) h.belt = raw.belt.slice(0, 8).concat([null, null, null, null, null, null, null, null]).slice(0, 8);
      if (typeof raw.gold === "number") h.gold = raw.gold;
      if (Array.isArray(raw.inv)) h.inv = packInv(raw.inv);
      if (raw.weapon && typeof raw.weapon === "object") h.weapon = raw.weapon;
      if (raw.shield && typeof raw.shield === "object") h.shield = raw.shield;
      else if (raw.shield === null) h.shield = null;
      if (raw.helm && typeof raw.helm === "object") h.helm = raw.helm;
      else h.helm = null;
      if (raw.armor && typeof raw.armor === "object") h.armor = raw.armor;
      else h.armor = null;
      if (raw.ring1 && typeof raw.ring1 === "object") h.ring1 = raw.ring1;
      else h.ring1 = null;
      if (raw.ring2 && typeof raw.ring2 === "object") h.ring2 = raw.ring2;
      else h.ring2 = null;
      if (raw.amulet && typeof raw.amulet === "object") h.amulet = raw.amulet;
      else h.amulet = null;
      bumpUid(h.weapon);
      bumpUid(h.shield);
      bumpUid(h.helm);
      bumpUid(h.armor);
      bumpUid(h.ring1);
      bumpUid(h.ring2);
      bumpUid(h.amulet);
      h.inv.forEach(bumpUid);
      if (Array.isArray(raw.premium)) {
        h.premium = raw.premium.slice(0, PREM_COUNT);
        while (h.premium.length < PREM_COUNT) h.premium.push(null);
        h.premium.forEach(bumpUid);
      }
      [h.weapon, h.shield, h.helm, h.armor].forEach(ensureDur);
      h.inv.forEach(ensureDur);
      h.premium.forEach(ensureDur);
      if (typeof raw.premiumLevel === "number") h.premiumLevel = raw.premiumLevel;
      if (raw.spells) h.spells = raw.spells;
      if (raw.sawHint) h.sawHint = true;
      if (Array.isArray(raw.story)) h.story = raw.story.filter(function (n) { return n > 0; });
      // Saves from before the tutorial existed skip it.
      h.tutorialDone = raw.tutorialDone !== undefined ? !!raw.tutorialDone : true;
      if (raw.fresh) h.fresh = 1; // not been in the cathedral yet: a shorter HUD
      h.bossDefeated = !!raw.bossDefeated;
      if (raw.beaten && raw.beaten.mimo === true) h.beaten.mimo = true;
      if (raw.phrasebook && typeof raw.phrasebook === "object") h.phrasebook = raw.phrasebook;
      if (raw.kana && typeof raw.kana === "object") h.kana = raw.kana;
      if (raw.kanji && typeof raw.kanji === "object") h.kanji = raw.kanji;
      // Lantern Festival: best score per corner game (b) and the last room name (n).
      if (raw.fest && typeof raw.fest === "object") {
        const b = {};
        if (raw.fest.b && typeof raw.fest.b === "object") {
          ["floor", "oni", "bridge", "siege"].forEach(function (k) {
            const v = raw.fest.b[k];
            if (typeof v === "number" && v > 0 && v < 1e6) b[k] = Math.floor(v);
          });
        }
        h.fest = { b: b };
        if (typeof raw.fest.n === "string") h.fest.n = raw.fest.n.slice(0, 24);
      }
      if (raw.stats && typeof raw.stats === "object") {
        h.stats = { lines: raw.stats.lines | 0, kills: raw.stats.kills | 0, spoken: raw.stats.spoken | 0 };
      }
      if (raw.bestiary && typeof raw.bestiary === "object") {
        const out = {};
        Object.keys(raw.bestiary).forEach(function (talk) {
          const entry = raw.bestiary[talk];
          const seen = entry && Array.isArray(entry.seen)
            ? entry.seen.filter(function (s) { return typeof s === "string" && s; })
            : [];
          out[talk] = { seen: seen };
        });
        h.bestiary = out;
      }
      fillHero(h);
      // Saved on the death screen: continue as "Return to town" would.
      if (!(h.life > 0)) {
        h.life = h.maxLife;
        h.mana = h.maxMana;
        h.dlvl = 0;
        h.x = h.townX;
        h.y = h.townY;
      }
      return h;
    } catch (err) {
      return null;
    }
  }

  function invIsOpen() {
    return rightPanel === "inv";
  }

  function sheetsOpen() {
    return !!(leftPanel || rightPanel);
  }

  function syncSheets() {
    if (els.char) els.char.hidden = leftPanel !== "char";
    if (els.bestiary) els.bestiary.hidden = leftPanel !== "bestiary";
    if (els.inv) els.inv.hidden = rightPanel !== "inv";
    if (els.book) els.book.hidden = rightPanel !== "book";
    clearBarForSheets();
  }

  // On a phone the action buttons wrap into a band over the stage bottom, two rows when the
  // names are long (English): side sheets end above its top edge instead of under it.
  function clearBarForSheets() {
    const stageEl = document.querySelector(".hell-stage");
    const wrap = document.querySelector(".hell-spell-wrap");
    if (!stageEl || !wrap) return;
    const sr = stageEl.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    const band = wr.height && wr.width >= sr.width * 0.6;
    // A short stage (a phone held sideways) has rows to spare at neither end: sheets end just
    // above the orbs, not at the taller default, and a sheet clear of the sound / menu row
    // at the top right starts at the stage top. At 812x375 the character sheet was 140 px
    // tall, with the stat + buttons scrolled out of sight.
    const short = window.matchMedia && window.matchMedia("(max-height: 600px) and (min-width: 561px)").matches;
    let clear = "";
    if (band) clear = Math.round(sr.bottom - wr.top + 6) + "px";
    else if (short) {
      const orb = document.querySelector(".hell-orb");
      const or = orb && orb.getBoundingClientRect();
      if (or && or.height) clear = Math.round(sr.bottom - or.top + 6) + "px";
    }
    stageEl.style.setProperty("--bar-clear", clear);
    const view = document.querySelector(".hell-view");
    const vr = view && !view.hidden ? view.getBoundingClientRect() : null;
    document.querySelectorAll(".hell-overlay.is-sheet").forEach(function (ov) {
      const card = ov.firstElementChild;
      ov.style.paddingTop = "";
      if (card) card.style.maxWidth = "";
      if (!short || ov.hidden || !card) return;
      const r = card.getBoundingClientRect();
      if (!r.width) return;
      if (!vr || !vr.width || r.right < vr.left - 4 || r.left > vr.right + 4) {
        ov.style.paddingTop = "0.5rem";
        return;
      }
      // A left sheet a little wider than the room left of that row: narrow it to fit.
      const room = Math.floor(vr.left - r.left - 8);
      if (r.left < vr.left && room >= 320) {
        card.style.maxWidth = room + "px";
        ov.style.paddingTop = "0.5rem";
      }
    });
    // The info panel (floor, XP, gold) sits over the sheets: where an open sheet runs under it
    // (a tablet's spellbook), it steps aside rather than covering the spells.
    const top = document.querySelector(".hell-top");
    let under = false;
    if (top) {
      stageEl.classList.remove("is-sheet-top");
      const tr = top.getBoundingClientRect();
      document.querySelectorAll(".hell-overlay.is-sheet:not([hidden]) > *").forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.width && r.left < tr.right && r.right > tr.left && r.top < tr.bottom && r.bottom > tr.top) under = true;
      });
      stageEl.classList.toggle("is-sheet-top", under);
    }
  }

  function clearSheets() {
    if (rightPanel === "inv" && !parkHeld()) return false;
    leftPanel = null;
    rightPanel = null;
    syncSheets();
    return true;
  }

  function showOverlay(id) {
    // A confirm card's yes button lives in the talk card's button row: gone with the card.
    document.querySelectorAll(".hell-confirm-yes").forEach(function (el) { el.remove(); });
    const modals = ["title", "saves", "talk", "pause", "dead", "won", "tutor", "summary", "kana", "party", "fest", "words"];
    if (id && modals.indexOf(id) >= 0) {
      if (rightPanel === "inv") parkHeld();
      leftPanel = null;
      rightPanel = null;
      drag = null;
      hideDragGhost();
      ["title", "saves", "char", "inv", "book", "bestiary", "talk", "pause", "dead", "won", "tutor", "summary", "kana", "party", "fest", "words"].forEach(function (k) {
        if (els[k]) els[k].hidden = k !== id;
      });
      // Death, trial-complete, floor-summary and talk cards: put focus on the main button so Enter
      // works without reaching for the mouse (the game ignores keys there).
      // Half a second later, so an Enter already on its way during a fight doesn't
      // skip the card (the death card carries the Calm-mode hint).
      if ((id === "dead" || id === "won" || id === "summary" || id === "talk" || id === "pause") && els[id]) {
        const card = els[id];
        setTimeout(function () {
          const main = card.querySelector(".quiz-btn.primary");
          if (main && !card.hidden) {
            try { main.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
          }
        }, id === "talk" || id === "pause" ? 0 : 500);
      }
      // The tutorial takes typing, not buttons: focus goes on the card itself (Enter or Space
      // on Skip would end it), so a screen reader enters the dialog and Tab still reaches Skip.
      if (id === "tutor" && els.tutor) {
        const tcard = els.tutor.querySelector(".hell-card");
        if (tcard) {
          try { tcard.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
        }
      }
    } else {
      modals.forEach(function (k) {
        if (els[k]) els[k].hidden = true;
      });
      syncSheets();
    }
    // Mini games from the title card: no town under them, so no HUD either.
    if (gamesOnly || mode === "title" || mode === "dead" || mode === "won" || mode === "summary" || mode === "tutor") els.hud.hidden = true;
    else els.hud.hidden = false;
    hideTip();
  }

  function toast(msg) {
    els.toast.hidden = false;
    els.toast.textContent = msg;
    toastTimer = 3.2;
    placeToast();
    announce(msg);
  }
  // The toast comes and goes (hidden in between), which screen readers do not reliably read:
  // the same words go to a live region that is always there, off screen. Emptied first, so
  // the same message twice in a row is read twice.
  let announceTimer = 0;
  function announce(msg) {
    if (!els.srStatus) return;
    els.srStatus.textContent = "";
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () { els.srStatus.textContent = msg; }, 60);
  }
  // Combat for a screen reader. The canvas says nothing, so locking a target, a hit and a kill
  // are put in words here. Throttled: at most one message every 1.2 s, the latest wins, and a
  // kill is never dropped for a hit that came after it.
  let srCombatMsg = "";
  let srCombatKill = false;
  let srCombatAt = 0;
  let srCombatTimer = 0;
  function srCombat(msg, isKill) {
    if (!els.srCombat) return;
    if (srCombatKill && !isKill && srCombatTimer) return;
    srCombatMsg = msg;
    srCombatKill = !!isKill;
    if (srCombatTimer) return;
    const wait = Math.max(0, 1200 - (performance.now() - srCombatAt));
    srCombatTimer = setTimeout(function () {
      srCombatTimer = 0;
      srCombatAt = performance.now();
      els.srCombat.textContent = srCombatMsg;
      srCombatKill = false;
    }, Math.max(60, wait));
  }
  function srMonName(mon) {
    return localName(mon.type.id, mon.type.name);
  }
  // The line as read aloud, with the romaji to type after a Japanese one.
  function srMonLine(mon) {
    const shown = displayOf(mon.raw, hero && hero.name);
    const ro = romajiOf(mon.raw);
    return ro && ro !== shown ? shown + " (" + ro + ")" : shown;
  }
  // An off-screen list of the enemies in view (on a lit tile) and their lines, rewritten only when it changes,
  // at most every half second. Hidden from screen readers outside play.
  let srFoesKey = null;
  let srFoesAt = 0;
  function srFoesTick(ts) {
    if (!els.srFoes) return;
    const playing = mode === "play" && !!level;
    els.srFoes.setAttribute("aria-hidden", playing ? "false" : "true");
    if (!playing || ts - srFoesAt < 500) return;
    srFoesAt = ts;
    const items = monsters.filter(function (m) { return lit[m.y] && lit[m.y][m.x]; }).map(function (m) {
      return srMonName(m) + ariaColon() + srMonLine(m);
    });
    const key = items.join("\n");
    if (key === srFoesKey) return;
    srFoesKey = key;
    els.srFoes.textContent = "";
    (items.length ? items : [t("srNoFoes")]).forEach(function (txt) {
      const li = document.createElement("li");
      li.textContent = txt;
      els.srFoes.appendChild(li);
    });
  }
  // On a phone the action buttons wrap into a band across the stage bottom and the labels
  // need every free spot in between: the toast moves to the top, over the info panel and the
  // minimap (which labels already keep clear of), just under the zoom/map buttons.
  function placeToast() {
    if (els.toast.hidden) return;
    const wrap = document.querySelector(".hell-spell-wrap");
    const view = document.querySelector(".hell-view");
    const stageEl = els.toast.offsetParent;
    let top = "";
    // A modal card (a shop, the pause card...) covers the stage: "Bought Dagger." sat behind
    // it, unseen. Put the toast above the card, or over its top edge when there is no room.
    const modal = stageEl && document.querySelector(".hell-overlay:not(.is-sheet):not([hidden]) > .hell-card");
    if (modal) {
      const sr = stageEl.getBoundingClientRect();
      const cr = modal.getBoundingClientRect();
      const th = els.toast.offsetHeight || 36;
      top = Math.round(Math.max(6, cr.top - sr.top - th - 6)) + "px";
    } else if (wrap && stageEl && !els.hud.hidden) {
      const sr = stageEl.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      if (wr.height && wr.width >= sr.width * 0.6) {
        const vr = view ? view.getBoundingClientRect() : null;
        top = Math.round((vr && vr.height ? vr.bottom - sr.top : 8) + 6) + "px";
      }
    }
    if (els.toast.style.top !== top) {
      els.toast.style.top = top;
      els.toast.style.bottom = top ? "auto" : "";
    }
  }

  // The line with the hero's name in it. Kana lines may carry kanji readings (日本[にほん]);
  // lineOf keeps them for the romaji matcher, displayOf drops them for the screen.
  // Separators for labels read out by screen readers: Japanese takes its own 、 and ：.
  function ariaComma() {
    return lang() === "jp" ? "、" : ", ";
  }
  function ariaColon() {
    return lang() === "jp" ? "：" : ": ";
  }
  // A kanji word in a line (本[ほん]) shows as its reading until the player has learned it at
  // the kana school; the hero's own name (勇者[ゆうしゃ]) is put in afterwards and always kept.
  const RUBY_WORD = /([\u4e00-\u9fff々〆ヶ]+)\[([ぁ-ゖ]+)\]/g;
  let knownKanjiAt = 0;
  let knownKanjiList = [];
  function kanjiShown(base) {
    if (!KANA || !KANA.knownKanji) return true;
    const now = Date.now();
    if (now - knownKanjiAt > 500) {
      knownKanjiList = KANA.knownKanji();
      knownKanjiAt = now;
    }
    return knownKanjiList.indexOf(base) >= 0;
  }
  function lineOf(text, name) {
    let s = String(text || "");
    if (study === "ja" && s.indexOf("[") >= 0) {
      s = s.replace(RUBY_WORD, function (all, base, reading) { return kanjiShown(base) ? all : reading; });
    }
    let n = name || "Hero";
    if (n === JA_HERO) n = isKanaLine(s) ? JA_HERO + "[ゆうしゃ]" : "Hero";
    return s.replace(/\{name\}/g, n);
  }
  function displayOf(text, name) {
    const s = lineOf(text, name);
    return s.indexOf("[") >= 0 && isKanaLine(s) ? ROMAJI.displayText(s) : s;
  }

  function norm(text, name) {
    return displayOf(text, name)
      .toLowerCase()
      .replace(/[^a-z'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // A kana line (study=ja) is matched with the romaji converter; English lines with norm().
  function isKanaLine(raw) {
    return !!ROMAJI && /[\u3041-\u30ff]/.test(String(raw || ""));
  }
  function jaEntry(raw) {
    return JA_INDEX[raw] || null;
  }
  // The canonical letters to type for a line: norm() for English, Hepburn without spaces for kana.
  function lineGoal(raw, name) {
    if (isKanaLine(raw)) return ROMAJI.hintRomaji(lineOf(raw, name));
    return norm(raw, name);
  }
  // Key for "have I seen this line" lists (bestiary): kana lines are their own key.
  function lineKey(raw, name) {
    return isKanaLine(raw) ? String(raw) : norm(raw, name);
  }
  // Can a monster/object's line still be typed after `next`? Is it finished?
  function goalOk(o, next) {
    if (!o || !o.goal) return false;
    if (isKanaLine(o.raw)) return ROMAJI.accepts(lineOf(o.raw, hero && hero.name), next);
    return o.goal.indexOf(next) === 0;
  }
  function goalDone(o, typedText) {
    if (!o || !typedText) return false;
    if (isKanaLine(o.raw)) return ROMAJI.isComplete(lineOf(o.raw, hero && hero.name), typedText);
    return typedText === o.goal;
  }
  // Talk packs for the current study (kana strings for ja, English for en).
  function talksSrc() {
    return isJa() ? JA_TALKS : EN_TALKS;
  }
  // An object word ("Open", "Smash", a shrine's "Pray") in the current study.
  function objWord(en) {
    if (isJa() && DATA_JA && DATA_JA.words && DATA_JA.words[en]) return DATA_JA.words[en].ja;
    return en;
  }
  // Romaji the player can read under a kana line (hint setting on).
  // Learner romaji: the data line's own word-spaced romaji ("saa shigoto ni modotte kudasai",
  // particles as said: wa / e) when it spells the same letters as the line; otherwise the
  // matcher's romaji with particles as said. Typing is unaffected (both spellings are accepted).
  function romajiLetters(r) {
    return String(r || "").toLowerCase().replace(/[^a-z-]/g, "");
  }
  function romajiOf(raw) {
    if (!isKanaLine(raw)) return "";
    const line = lineOf(raw, hero && hero.name);
    const said = ROMAJI.toRomaji(line, { particles: true });
    const e = jaEntry(raw);
    if (e && e.romaji) {
      const data = lineOf(e.romaji, hero && hero.name);
      // Compare with the name's own ' and - left out (Ann-Marie): the matcher skips them, so they
      // never show in its romaji, while "-" elsewhere is the long mark ー in both.
      const bare = lineOf(e.romaji, hero && hero.name.replace(/[-']/g, ""));
      if (romajiLetters(bare) === romajiLetters(said)) return data;
    }
    return said;
  }
  // The part of hint (romajiOf) already typed: as many letters as the typed kana spell.
  // A "-" in the hint that the done romaji has not got there is a name's hyphen (skipped by the
  // matcher), not ー: step over it.
  function romajiDoneIn(hint, raw, typedText) {
    if (!hint || !typedText) return "";
    const done = romajiLetters(ROMAJI.romajiDone(lineOf(raw, hero && hero.name), typedText, { particles: true }));
    if (!done) return "";
    let n = 0;
    let i = 0;
    for (; i < hint.length && n < done.length; i += 1) {
      const c = hint.charAt(i).toLowerCase();
      if (c === "-" && done.charAt(n) !== "-") continue;
      if (/[a-z-]/.test(c)) n += 1;
    }
    return hint.slice(0, i);
  }
  // Romaji on fight, object and tutor labels, by the Romaji hints setting (romajiMode).
  // Auto: only while the line has kana the player has not learned at the kana school.
  function helpRomaji(raw) {
    if (!isKanaLine(raw) || romajiMode === "off") return "";
    if (romajiMode === "auto" && KANA && KANA.knowsLine(lineOf(raw, hero && hero.name))) return "";
    return romajiOf(raw);
  }

  // Kana label parts for typed romaji: done kana, letters not yet turned into kana,
  // the next kana to type and the rest. Used by the monster, object, chant and tutor labels.
  // line: lineOf(raw) (readings kept); the parts returned are screen text (readings dropped).
  function kanaSplit(line, typedText) {
    const m = ROMAJI.matchPrefix(line, typedText || "");
    if (!m.ok) {
      const shown = ROMAJI.displayText(line);
      return { done: "", pending: "", next: shown.charAt(0), rest: shown.slice(1) };
    }
    return { done: m.doneKana, pending: m.pendingRomaji, next: m.nextKana, rest: m.restKana };
  }
  // Draw a kana line left-aligned at (x, y): done in doneColor, pending romaji in yellow,
  // the next kana underlined, the rest in restColor. Returns the drawn width.
  function drawKanaLine(shown, typedText, x, y, colors) {
    const sp = kanaSplit(shown, typedText);
    let cx = x;
    ctx.fillStyle = colors.done;
    ctx.fillText(sp.done, cx, y);
    cx += ctx.measureText(sp.done).width;
    if (sp.pending) {
      ctx.fillStyle = "#fde68a";
      ctx.fillText(sp.pending, cx, y);
      cx += ctx.measureText(sp.pending).width;
    }
    if (colors.blot) INK.labelBlot(colors.blot, cx + ctx.measureText(sp.next).width / 2, y - 4);
    ctx.fillStyle = colors.rest;
    ctx.fillText(sp.next + sp.rest, cx, y);
    if (colors.underline && sp.next) {
      ctx.fillStyle = colors.underline;
      ctx.fillRect(cx, y + 2, ctx.measureText(sp.next).width, 2);
    }
    return cx + ctx.measureText(sp.next + sp.rest).width - x;
  }

  // Furigana: small kana over kanji words (学生[がくせい]). Shown by the Romaji hints setting:
  // on with Auto and Always (the kana school teaches no kanji), none with Off.
  function furiganaOn(raw) {
    return furiganaMode !== "off" && isKanaLine(raw) && ROMAJI.hasRuby(lineOf(raw, hero && hero.name));
  }
  // Per-word kanji progress in the hero save: hero.kanji["仕事[しごと]"] = { ok, miss, last, met }.
  // ok counts clean typings (the whole reading with no wrong key and no stall inside it).
  // Stages: 0-2 clean -> full reading, 3-5 -> faded, 6+ -> hidden. A wrong key or a stall on a word
  // drops it back one stage. The word being typed next always shows its reading.
  const KANJI_FADE = 3;
  const KANJI_HIDE = 6;
  const KANJI_STALL = 4;
  function kanjiKey(seg) {
    return seg.text + "[" + seg.reading + "]";
  }
  function kanjiRec(key) {
    if (!hero.kanji) hero.kanji = {};
    if (!hero.kanji[key]) hero.kanji[key] = { ok: 0, miss: 0, last: 0, met: false };
    return hero.kanji[key];
  }
  function kanjiStage(key) {
    const r = hero && hero.kanji && hero.kanji[key];
    const ok = r ? r.ok || 0 : 0;
    return ok >= KANJI_HIDE ? 2 : ok >= KANJI_FADE ? 1 : 0;
  }
  function kanjiDrop(key) {
    const r = kanjiRec(key);
    r.miss = (r.miss || 0) + 1;
    r.ok = kanjiStage(key) === 2 ? KANJI_FADE : 0;
    r.last = Date.now();
  }
  // This line's kanji words a monster has already been dropped back on (one drop per word per line).
  function kanjiFlags(mon) {
    if (mon.kanjiLine !== mon.raw) {
      mon.kanjiLine = mon.raw;
      mon.kanjiFlag = {};
    }
    return mon.kanjiFlag;
  }
  // The kanji word (segment) a monster's line has next, given what is typed, or null.
  function kanjiNext(mon, typedText) {
    if (!isKanaLine(mon.raw)) return null;
    const line = lineOf(mon.raw, hero.name);
    if (!ROMAJI.hasRuby(line)) return null;
    const at = kanaSplit(line, typedText || "").done.length;
    return ROMAJI.segments(line).find(function (g) { return g.reading && g.start === at; }) || null;
  }
  // A wrong key or a stall while a kanji word is next: drop it back one stage (once per line).
  function kanjiSlip(mon, typedText) {
    const g = kanjiNext(mon, typedText);
    if (!g) return;
    const flags = kanjiFlags(mon);
    if (flags[g.start]) return;
    flags[g.start] = true;
    kanjiDrop(kanjiKey(g));
  }
  // Kanji words a key just finished (done grew past their end): count the clean ones.
  function kanjiTyped(mon, before, after) {
    if (!isKanaLine(mon.raw)) return;
    if (!before) mon.kanjiLine = null; // a fresh start on this line: forget last time's slips
    const line = lineOf(mon.raw, hero.name);
    if (!ROMAJI.hasRuby(line)) return;
    const a = kanaSplit(line, before).done.length;
    const b = kanaSplit(line, after).done.length;
    if (b <= a) return;
    const flags = kanjiFlags(mon);
    ROMAJI.segments(line).forEach(function (g) {
      if (!g.reading || g.end <= a || g.end > b) return;
      const r = kanjiRec(kanjiKey(g));
      if (!flags[g.start]) r.ok = (r.ok || 0) + 1;
      r.last = Date.now();
    });
  }
  // How strongly to draw a word's reading on a label (0 = not at all).
  function kanjiAlpha(mon, seg, isNext) {
    if (furiganaMode === "off") return 0;
    if (furiganaMode === "always" || isNext) return 1;
    if (mon && mon.kanjiLine === mon.raw && mon.kanjiFlag && mon.kanjiFlag[seg.start]) return 1;
    const st = kanjiStage(kanjiKey(seg));
    return st === 0 ? 1 : st === 1 ? 0.4 : 0;
  }
  // First meeting with a kanji word: a one-time toast with its reading and meaning.
  function kanjiMeaning(seg) {
    const list = (DATA_JA && DATA_JA.kanji) || [];
    const e = list.find(function (k) { return k.word === seg.text && k.reading === seg.reading; });
    if (!e) return "";
    return lang() === "kr" ? e.kr || e.en : lang() === "jp" ? "" : e.en;
  }
  function kanjiEntry(seg) {
    const list = (DATA_JA && DATA_JA.kanji) || [];
    return list.find(function (k) { return k.word === seg.text && k.reading === seg.reading; }) || null;
  }
  // A small card with a kanji word's reading, meaning and example sentence, near (cx, cy) in
  // client coordinates. Closes on the next tap, a key, or after a while.
  let peekEl = null;
  let peekTimer = 0;
  function kanjiCardHtml(seg) {
    const e = kanjiEntry(seg);
    const esc = function (x) { return String(x || "").replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
    const gl = function (o) { return o ? (lang() === "kr" ? o.kr || o.en : lang() === "jp" ? "" : o.en) : ""; };
    let html = "<p class=\"hell-peek-word\"><span lang=\"ja\">" + esc(seg.text) + "</span>" +
      "<span class=\"hell-peek-read\">" + esc(seg.reading) + "</span></p>";
    const mean = gl(e);
    if (mean) html += "<p class=\"hell-peek-mean\">" + esc(mean) + "</p>";
    if (e && e.ex && e.ex.ja) {
      html += "<p class=\"hell-peek-ex\">" + rubyHtml(e.ex.ja, null, true) + "</p>";
      const exg = [romajiMode !== "off" ? (e.ex.romaji || ROMAJI.toRomaji(e.ex.ja, { particles: true })) : "", gl(e.ex)].filter(Boolean).join(" · ");
      if (exg) html += "<p class=\"hell-peek-gloss\">" + esc(exg) + "</p>";
    }
    return html;
  }
  let peekMode = "";
  function showKanjiPeek(seg, cx, cy) {
    peekMode = mode;
    if (!peekEl) {
      peekEl = document.createElement("div");
      peekEl.className = "hell-kanji-peek";
      peekEl.setAttribute("role", "status");
      peekEl.addEventListener("mousedown", function (ev) { ev.stopPropagation(); hideKanjiPeek(); });
      stage.appendChild(peekEl);
    }
    peekEl.innerHTML = kanjiCardHtml(seg);
    peekEl.hidden = false;
    // The card the player asked for wins over a passing toast (often the last kanji met),
    // which would otherwise sit half under it.
    els.toast.hidden = true;
    toastTimer = 0;
    const sr = stage.getBoundingClientRect();
    const w = Math.min(280, sr.width - 16);
    peekEl.style.width = w + "px";
    const left = Math.max(8, Math.min(sr.width - w - 8, cx - sr.left - w / 2));
    peekEl.style.left = left + "px";
    const h = peekEl.offsetHeight;
    let top = cy - sr.top + 18;
    if (top + h > sr.height - 8) top = Math.max(8, cy - sr.top - h - 18);
    peekEl.style.top = top + "px";
    peekTimer = 7;
  }
  function hideKanjiPeek() {
    if (peekEl) peekEl.hidden = true;
    peekTimer = 0;
  }
  // A tap on a label's kanji word (client coordinates): show the card. Peeking at a word
  // while fighting its line counts as a slip, like a stall. Returns true when it hit one.
  function tapKanji(clientX, clientY) {
    if (!kanjiHits.length || !isJa()) return false;
    const r = canvas.getBoundingClientRect();
    const px = (clientX - r.left) * canvas.width / Math.max(1, r.width);
    const py = (clientY - r.top) * canvas.height / Math.max(1, r.height);
    for (let i = kanjiHits.length - 1; i >= 0; i -= 1) {
      const h = kanjiHits[i];
      if (px >= h.x - 4 && px <= h.x + h.w + 4 && py >= h.y && py <= h.y + h.h) {
        if (h.mon) {
          const flags = kanjiFlags(h.mon);
          if (!flags[h.seg.start]) {
            flags[h.seg.start] = true;
            kanjiDrop(kanjiKey(h.seg));
          }
        }
        kanjiRec(kanjiKey(h.seg)).met = true;
        showKanjiPeek(h.seg, clientX, clientY);
        return true;
      }
    }
    return false;
  }
  function kanjiMeet(raw) {
    if (furiganaMode === "off" || toastTimer > 0 || !isKanaLine(raw)) return;
    const line = lineOf(raw, hero.name);
    if (!ROMAJI.hasRuby(line)) return;
    const g = ROMAJI.segments(line).find(function (sg) {
      return sg.reading && !(hero.kanji && hero.kanji[kanjiKey(sg)] && hero.kanji[kanjiKey(sg)].met);
    });
    if (!g) return;
    kanjiRec(kanjiKey(g)).met = true;
    const mean = kanjiMeaning(g);
    const e = kanjiEntry(g);
    const esc = function (x) { return String(x || "").replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
    // The word, then its example sentence (with readings) and the example's meaning.
    let html = "<span class=\"hell-toast-kanji\">" + esc(g.text) + "（" + esc(g.reading) + "）" + (mean ? " — " + esc(mean) : "") + "</span>";
    if (e && e.ex && e.ex.ja) {
      const exMean = lang() === "kr" ? e.ex.kr || e.ex.en : lang() === "jp" ? "" : e.ex.en;
      html += "<span class=\"hell-toast-ex\">" + rubyHtml(e.ex.ja, null, true) + (exMean ? "<small>" + esc(exMean) + "</small>" : "") + "</span>";
    }
    els.toast.hidden = false;
    els.toast.innerHTML = html;
    toastTimer = e && e.ex ? 6 : 3.2;
    placeToast();
  }
  // Where each reading sits over a label drawn by drawKanaLine (x relative to the text's left
  // edge): centered on its kanji, pushed right so neighbours never touch, never left of 0.
  // Uses the current ctx font for the kana and rubyFont for the readings; returns the spots.
  // mon (optional): the monster, for per-word fading (kanjiAlpha); spots with alpha 0 are left out.
  // showNext: the label is the target being typed, so its next word always shows its reading.
  // Where each kanji word of a label drawn by drawKanaLine sits (x relative to the text's left
  // edge, current ctx font): [{ seg, a, b, done, next }].
  function kanjiSpans(line, typedText) {
    const sp = kanaSplit(line, typedText);
    const disp = ROMAJI.displayText(line);
    const doneLen = sp.done.length;
    const pendW = sp.pending ? ctx.measureText(sp.pending).width : 0;
    // Pending romaji is drawn right after the done kana, so it pushes everything from there on.
    const xAt = function (off, isStart) {
      const w = ctx.measureText(disp.slice(0, off)).width;
      return w + (pendW && (off > doneLen || (isStart && off === doneLen)) ? pendW : 0);
    };
    return ROMAJI.segments(line).filter(function (g) { return g.reading; }).map(function (g) {
      return { seg: g, a: xAt(g.start, true), b: xAt(g.end, false), done: g.end <= doneLen, next: g.start === doneLen };
    });
  }
  function furiganaSpots(line, typedText, rubyFont, mon, showNext) {
    const mainFont = ctx.font;
    const spots = kanjiSpans(line, typedText).map(function (o) {
      return { seg: o.seg, mid: (o.a + o.b) / 2, done: o.done, next: o.next, alpha: kanjiAlpha(mon, o.seg, o.next && showNext) };
    }).filter(function (o) { return o.alpha > 0; });
    ctx.font = rubyFont;
    let right = -Infinity;
    spots.forEach(function (o) {
      o.w = ctx.measureText(o.seg.reading).width;
      o.left = Math.max(0, o.mid - o.w / 2, right + 3);
      right = o.left + o.w;
    });
    ctx.font = mainFont;
    return spots;
  }
  // Draw the readings over a kana label: done words green, the next word yellow (target), the rest pale.
  function drawFurigana(spots, x, y, maxW, colors) {
    const a0 = ctx.globalAlpha;
    spots.forEach(function (o) {
      const left = Math.min(o.left, Math.max(0, maxW - o.w));
      ctx.globalAlpha = a0 * o.alpha;
      ctx.fillStyle = o.done ? colors.done : o.next && colors.next ? colors.next : colors.rest;
      ctx.fillText(o.seg.reading, x + left, y);
    });
    ctx.globalAlpha = a0;
  }

  function displayPrefix(shown, typed) {
    if (!typed) return "";
    if (typed === norm(shown)) return shown;
    let i = 0;
    let ti = 0;
    while (i < shown.length && ti < typed.length) {
      const low = shown.charAt(i).toLowerCase();
      if (/[^a-z'\s]/.test(low)) {
        // A run of punctuation between two letters is a space in norm() (Ann-Marie -> "ann marie"):
        // it takes the typed space, or the green part stalls at "Ann-".
        let j = i;
        while (j < shown.length && /[^a-z'\s]/i.test(shown.charAt(j))) j += 1;
        if (i > 0 && /[a-z']/i.test(shown.charAt(i - 1)) && j < shown.length && /[a-z']/i.test(shown.charAt(j))) {
          if (typed.charAt(ti) !== " ") break;
          ti += 1;
        }
        i = j;
        continue;
      }
      if (/\s/.test(low)) {
        if (typed.charAt(ti) === " ") ti += 1;
        i += 1;
        continue;
      }
      if (low === typed.charAt(ti)) {
        ti += 1;
        i += 1;
      } else break;
    }
    return shown.slice(0, i);
  }

  // Which floor's lines a kind says on a floor: that floor's own, else those of the nearest one above
  // that has some. 0: none.
  function packFloor(pack, dlvl) {
    for (let f = dlvl; f > 0; f -= 1) if (pack[f] && pack[f].length) return f;
    return 0;
  }

  function talkScript(type, want) {
    const talks = talksSrc();
    const talk = (type && type.talk) || (type && type.id);
    const pack = talks[talk] || {};
    const dlvl = (level && level.dlvl) || 1;
    const floor = packFloor(pack, dlvl);
    if (!floor) return [isJa() ? "こんにちは。" : "Hello."];
    const map = sceneSet().map[talk];
    if (map && map[floor]) return sceneScript(pack[floor], map[floor], type, want);
    return pack[floor];
  }

  // Talk by scene: a monster says one unlocked scene's lines (in order: they pair up
  // into a small exchange), the newest scene half the time; the other unlocked lines follow for
  // the monsters that need more lines. A boss says every unlocked line, in order.
  // want: how many lines this monster will say. The next one of its kind goes on in the scene where
  // this one stopped, the first starts at a line not yet beaten: a monster says one to three lines,
  // so with everyone starting at the top the rest of a scene was never heard, and never cleared.
  let sceneNext = {};
  function sceneScript(lines, scenes, type, want) {
    const top = sceneTop();
    const open = lines.filter(function (raw, i) { return scenes[i] <= top; });
    if (!open.length) return lines.slice();
    if (type && type.boss) return open;
    const have = [];
    scenes.forEach(function (n) { if (n <= top && have.indexOf(n) < 0) have.push(n); });
    const newest = Math.max.apply(null, have);
    const pick = have.length === 1 || Math.random() < 0.5 ? newest : have[Math.floor(Math.random() * have.length)];
    let first = lines.filter(function (raw, i) { return scenes[i] === pick; });
    if (want > 0) {
      const key = ((type && (type.talk || type.id)) || "") + ":" + pick;
      const pb = (hero && hero.phrasebook) || {};
      if (sceneNext[key] == null) {
        const fresh = first.findIndex(function (raw) { return !(pb[raw] && pb[raw].n > 0); });
        sceneNext[key] = fresh >= 0 ? fresh : Math.floor(Math.random() * first.length);
      }
      const at = sceneNext[key];
      first = first.slice(at).concat(first.slice(0, at));
      sceneNext[key] = (at + Math.min(want, first.length)) % first.length;
    }
    return first.concat(shuffled(open.filter(function (raw) { return first.indexOf(raw) < 0; })));
  }
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }
  // Scenes open in course order: the next one once the newest is cleared (each of its lines
  // beaten once, or SCENE_CLEAR of them), or at once up to a lesson with the Course setting.
  const SCENE_CLEAR = 8;
  const COURSE_KEY = "rjca-language-hell-course";
  // The last scene each lesson of the course opens (lesson 1 -> scenes 1-2, ... lesson 8 -> 16-17).
  const LESSON_SCENE = [0, 2, 4, 6, 8, 11, 13, 15, 17];
  SCENES.ja.lesson = LESSON_SCENE;
  SCENES.en.lesson = [0]; // English: one step a scene
  for (let n = 2; n <= SCENES.en.max; n += 1) SCENES.en.lesson.push(n);
  function courseKey() { return isJa() ? COURSE_KEY : COURSE_KEY + "-en"; }
  function courseLesson() {
    let cl = 0;
    try { cl = parseInt(localStorage.getItem(courseKey()), 10); } catch (err) { /* ignore */ }
    return cl > 0 && cl < sceneSet().lesson.length ? cl : 0;
  }
  function sceneCleared(n) {
    const list = sceneSet().lines[n] || [];
    const pb = (hero && hero.phrasebook) || {};
    const beaten = list.filter(function (raw) { return pb[raw] && pb[raw].n > 0; }).length;
    return beaten >= Math.min(SCENE_CLEAR, list.length);
  }
  function sceneTop() {
    if (!hero) return 1;
    const set = sceneSet();
    // From the Course setting's scene on: a player who started there never cleared the ones before.
    let top = Math.max(1, set.lesson[courseLesson()] || 0);
    while (top < set.max && sceneCleared(top)) top += 1;
    return Math.min(set.max, top);
  }
  // After a beaten line: a toast when it opened a new scene.
  function noteScene() {
    if (!hero) return;
    const top = sceneTop();
    if (top <= (hero.sceneTop || 1)) return;
    hero.sceneTop = top;
    freshTalk();
    toast(t("sceneNew", { name: sceneName(top) }));
    warmStory();
  }
  // Lines are dealt when a floor is entered, so a scene opened there was announced and then not
  // heard until the next trip. Monsters the hero has not met yet (never lit, nothing typed) are
  // dealt again from what is open now, as many lines each as before; the boss says every open one.
  function freshTalk() {
    if (!level || !(level.dlvl > 0)) return;
    monsters.forEach(function (m) {
      if (m.awake || m.typed || m.lineIndex > 0 || m === target || m === picked) return;
      const script = talkScript(m.type, m.lines.length);
      m.lines = m.type.boss ? script : withWeakLine(script, m.lines.length);
      setLine(m, 0);
      m.swapLeft = m.swap ? swapTime(m) : 0;
    });
  }

  function talkKey(mon) {
    return (mon && mon.type && (mon.type.talk || mon.type.id)) || "";
  }

  function unlockBestiary(mon) {
    if (!hero || !mon || !mon.type) return;
    const talk = talkKey(mon);
    if (!talk) return;
    if (!hero.bestiary) hero.bestiary = {};
    if (hero.bestiary[talk]) return;
    hero.bestiary[talk] = { seen: [] };
    save();
  }

  function noteBestiary(mon) {
    if (!hero || !mon || !mon.type) return;
    const talk = talkKey(mon);
    if (!talk) return;
    unlockBestiary(mon);
    if (!hero.bestiary[talk] || !Array.isArray(hero.bestiary[talk].seen)) {
      hero.bestiary[talk] = { seen: [] };
    }
    const key = lineKey(mon.raw, hero.name);
    if (!key) return;
    if (hero.bestiary[talk].seen.indexOf(key) >= 0) return;
    hero.bestiary[talk].seen.push(key);
    save();
  }

  function setLine(mon, index) {
    const lines = mon.lines || [];
    const i = Math.max(0, Math.min(index, Math.max(0, lines.length - 1)));
    mon.lineIndex = i;
    mon.raw = lines[i] || "Hello.";
    mon.goal = lineGoal(mon.raw, hero.name);
    mon.typed = "";
    mon.lineT = 0;
  }

  function byId(id) {
    for (let i = 0; i < DATA.monsters.length; i += 1) {
      if (DATA.monsters[i].id === id) return DATA.monsters[i];
    }
    return DATA.monsters[0];
  }

  // Learn Japanese: the newest open scene's talk belongs to one or two kinds of monster, and a map may
  // have none of them (the Ghoul: half of the floor 2 maps). Then three of the commonest monsters are
  // that kind instead (two if it is as tough as the Ghoul: three made the floor 8% harder), in the
  // same places, none near the stairs the hero comes down. The kind they come from keeps at least
  // three. Nothing here is random, so a map gets the same ones on every visit.
  const SCENE_KIND_N = 3;
  const SCENE_KIND_FAR = 12; // tiles from the stairs
  function withSceneKind(list) {
    if (!isJa() || !level || !(level.dlvl > 0)) return list;
    const top = sceneTop();
    const own = DATA.monsters.filter(function (d) {
      const packs = JA_SCENE[d.talk] || {};
      const at = packs[packFloor(packs, level.dlvl)] || [];
      return !d.boss && d.text === "sentence" && d.minDun <= level.dlvl && d.maxDun >= level.dlvl && at.indexOf(top) >= 0;
    });
    const talks = own.map(function (d) { return d.talk; });
    if (!own.length || list.some(function (m) { return talks.indexOf(byId(m.type).talk) >= 0; })) return list;
    const kinds = {};
    list.forEach(function (m) {
      const d = byId(m.type);
      if (!d.boss) (kinds[d.talk] = kinds[d.talk] || []).push(m);
    });
    const most = Object.keys(kinds).sort(function (a, b) { return kinds[b].length - kinds[a].length; })[0];
    if (!most) return list;
    const free = kinds[most].filter(function (m) { return chebyshev(m.x, m.y, level.up.x, level.up.y) >= SCENE_KIND_FAR; });
    const n = Math.min(own[0].hpMin > 5 ? SCENE_KIND_N - 1 : SCENE_KIND_N, free.length, kinds[most].length - SCENE_KIND_N);
    const turn = [];
    for (let i = 0; i < n; i += 1) turn.push(free[Math.floor((i + 0.5) * free.length / n)]);
    return list.map(function (m) { return turn.indexOf(m) >= 0 ? { type: own[0].id, x: m.x, y: m.y } : m; });
  }

  function bossBeaten(id) {
    return !!hero && (id === "bub" ? !!hero.bossDefeated : !!(hero.beaten && hero.beaten[id]));
  }

  function spawnMonsters(list) {
    sceneNext = {};
    list = list.filter(function (m) { return !(byId(m.type).boss && bossBeaten(m.type)); });
    const theme = DATA.themes[level.dlvl] || {};
    list = withSceneKind(list);
    monsters = list.map(function (m, i) {
      const type = byId(m.type);
      const roll = type.hpMin + Math.random() * (type.hpMax - type.hpMin + 1);
      const hp = Math.max(1, Math.floor(type.unique || type.boss ? roll : roll / 2)) * T.hpMul * (type.boss ? 1 : theme.hp || 1);
      const want = Math.max(1, Math.ceil(hp / Math.max(1, avgHit(hero))));
      const script = talkScript(type, want);
      const n = type.boss ? script.length : Math.min(script.length, want);
      const lines = type.boss ? script.slice(0, n) : withWeakLine(script, n);
      return {
        id: i,
        type: type,
        x: m.x,
        y: m.y,
        px: m.x,
        py: m.y,
        hp: hp,
        maxHp: hp,
        lines: lines,
        lineIndex: 0,
        raw: lines[0] || "Hello.",
        goal: lineGoal(lines[0] || "Hello.", hero.name),
        typed: "",
        awake: false,
        cooldown: 0.4 + Math.random(),
        swap: type.text === "word" ? 0
          : (type.swap != null ? type.swap : (theme.swap || 0)),
        swapLeft: 0,
        hurt: 0,
        flee: 0,
        fleeDx: 0,
        fleeDy: 0
      };
    });
    monsters.forEach(function (m) {
      m.swapLeft = m.swap ? swapTime(m) : 0;
    });
  }

  function makeExplored() {
    explored = [];
    lit = [];
    for (let y = 0; y < level.h; y += 1) {
      explored[y] = new Array(level.w);
      lit[y] = new Array(level.w);
      for (let x = 0; x < level.w; x += 1) {
        explored[y][x] = level.dlvl === 0;
        lit[y][x] = level.dlvl === 0 ? 1 : 0;
      }
    }
  }

  function makeLit() {
    lit = [];
    for (let y = 0; y < level.h; y += 1) {
      lit[y] = new Array(level.w);
      for (let x = 0; x < level.w; x += 1) lit[y][x] = 0;
    }
  }

  function snapshotFloor() {
    if (!level || level.dlvl === 0) return;
    dungeonMem[level.dlvl] = {
      level: level,
      monsters: monsters,
      objects: objects,
      drops: drops,
      explored: explored
    };
  }

  function los(x0, y0, x1, y1) {
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1;
    let sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    while (x !== x1 || y !== y1) {
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
      if (x === x1 && y === y1) return true;
      if (y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
      const k = level.kind[y][x];
      if (k === KIND.wall || k === KIND.pillar || k === KIND.building || k === KIND.dirt) return false;
      if (k === KIND.door) {
        const d = doorAt(x, y);
        if (!d || !d.open) return false;
      }
    }
    return true;
  }

  function updateLight() {
    const r = T.lightRadius;
    const hx = hero.x;
    const hy = hero.y;
    if (level.dlvl === 0) {
      for (let y = 0; y < level.h; y += 1) for (let x = 0; x < level.w; x += 1) lit[y][x] = 1;
      return;
    }
    for (let y = 0; y < level.h; y += 1) for (let x = 0; x < level.w; x += 1) lit[y][x] = 0;
    for (let y = hy - r; y <= hy + r; y += 1) {
      for (let x = hx - r; x <= hx + r; x += 1) {
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        const ddx = x - hx;
        const ddy = y - hy;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 > r * r) continue;
        if (!los(hx, hy, x, y)) continue;
        const t = 1 - Math.sqrt(d2) / r;
        lit[y][x] = 0.2 + t * 0.8;
        explored[y][x] = true;
      }
    }
  }

  function rebuildDist() {
    distMap = GEN.bfs(level.kind, hero.x, hero.y, function (x, y) {
      if (level.kind[y][x] === KIND.door) {
        const d = doorAt(x, y);
        return !d || !d.open;
      }
      return false;
    });
  }

  function setTile(x, y) {
    hero.x = x;
    hero.y = y;
    if (!hero.moving) {
      hero.px = x;
      hero.py = y;
    }
    updateLight();
    rebuildDist();
    save();
  }

  // Where a hero comes back to in town: the saved tile, or the nearest free one that can be walked
  // to if something stands there now (the town changes between versions).
  function freeTownTile(x, y) {
    if (tileWalkable(x, y, true) && !npcAt(x, y)) return { x: x, y: y };
    const dist = GEN.bfs(level.kind, level.start.x, level.start.y, function (a, b) { return !tileWalkable(a, b, false) || !!npcAt(a, b); });
    let best = level.start;
    let bd = Infinity;
    dist.forEach(function (row, j) {
      row.forEach(function (d, i) {
        const far = Math.hypot(i - x, j - y);
        if (d >= 0 && level.kind[j][i] !== KIND.door && far < bd) { bd = far; best = { x: i, y: j }; }
      });
    });
    return best;
  }

  function enterLevel(dlvl, at, seed) {
    if (level && level.dlvl > 0 && dlvl > 0 && dlvl !== level.dlvl) snapshotFloor();
    INK.clear(dlvl === 0 || inkHero !== hero);
    inkHero = hero;
    met = {};
    if (dlvl === 0) {
      dungeonMem = {};
      drops = [];
      dust = [];
      // Learn English: the games hall (the kana school's party games) at the end of its own road.
      level = GEN.createTown(Object.assign({}, KANA ? KANA.townOpts() : null, WORDS && !isJa() ? { school: true } : null, { hall: !!PARTY && !isJa(), fest: !!FEST && isJa() }));
      hero.dlvl = 0;
      const spot = freeTownTile(at && at.x != null ? at.x : (hero.townX || level.start.x), at && at.y != null ? at.y : (hero.townY || level.start.y));
      const sx = spot.x;
      const sy = spot.y;
      hero.moving = false;
      path = [];
      pendingTalk = null;
      pendingLoot = null;
      casting = false;
      chant = "";
      spellGoal = "";
      if (els.spell) els.spell.classList.remove("is-ready");
      makeExplored();
      spawnMonsters([]);
      spawnObjects([]);
      setTile(sx, sy);
      hero.px = sx;
      hero.py = sy;
      mode = "play";
      showOverlay(null);
      refreshHud();
      syncAmbient();
      warmStory();
      // Kana school: one gentle reminder per town visit when reviews are due (town only, never in a fight).
      const nudge = WORDS && !isJa() ? WORDS.nudge() : KANA && KANA.townNudge ? KANA.townNudge() : "";
      if (nudge) {
        setTimeout(function () {
          if (level && level.dlvl === 0 && mode === "play") toast(nudge);
        }, 1500);
      }
      return;
    }
    const used = seed != null ? seed : hero.seed + dlvl * 104729;
    const snap = dungeonMem[dlvl];
    if (snap) {
      level = snap.level;
      monsters = snap.monsters;
      objects = snap.objects;
      drops = snap.drops;
      explored = snap.explored;
      makeLit();
    } else {
      let built = GEN.createLevel(dlvl, used, DATA);
      if (!built) built = GEN.createLevel(dlvl, (used + 17) >>> 0, DATA);
      if (!built) {
        toast(t("buildFail"));
        return;
      }
      level = built;
      drops = [];
      makeExplored();
      spawnMonsters(level.monsters);
      spawnObjects(level.objects);
    }
    dust = [];
    delete hero.fresh;
    if (guide) endGuide();
    hero.dlvl = dlvl;
    hero.seed = seed != null ? (hero.seed || used) : hero.seed;
    const stair = at === "up" ? level.up : (at === "down" ? level.down : level.up);
    // Arrive beside the stairs, on the floor tile in front of them where there is one: on
    // the stair tile itself the hero stood half inside the stair block.
    let tile = stair;
    const beside = [[1, 1], [1, 0], [0, 1], [-1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1]];
    for (let i = 0; i < beside.length; i += 1) {
      const bx = stair.x + beside[i][0];
      const by = stair.y + beside[i][1];
      if (by < 0 || bx < 0 || by >= level.h || bx >= level.w) continue;
      if (level.kind[by][bx] !== KIND.floor || monsterAt(bx, by) || objectAt(bx, by)) continue;
      tile = { x: bx, y: by };
      break;
    }
    hero.moving = false;
    path = [];
    pendingTalk = null;
    pendingLoot = null;
    typed = "";
    target = null;
    objTarget = null;
    setTile(tile.x, tile.y);
    hero.px = tile.x;
    hero.py = tile.y;
    mode = "play";
    showOverlay(null);
    refreshHud();
    syncAmbient();
    ensurePhonon();
    // The strike hint only makes sense where there are enemies.
    if (!hero.sawHint && level && level.dlvl > 0) {
      hero.sawHint = true;
      toast(t("dungeonHint"));
      toastTimer = 6; // the first floor's one tip: long enough to read
      save();
    }
  }

  function restartMap() {
    if (!hero) return;
    if (invIsOpen() && !parkHeld()) return;
    dungeonMem = {};
    hero.seed = (Math.random() * 0xffffffff) >>> 0;
    hero.premium = [];
    for (let i = 0; i < PREM_COUNT; i += 1) hero.premium.push(null);
    hero.premiumLevel = 0;
    restockPremium();
    save();
    const dlvl = hero.dlvl;
    mode = "play";
    clearSheets();
    showOverlay(null);
    if (dlvl === 0) {
      enterLevel(0, { x: hero.townX || hero.x, y: hero.townY || hero.y });
      return;
    }
    enterLevel(dlvl, "up", hero.seed);
  }

  function chebyshev(ax, ay, bx, by) {
    return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  }

  function inReach(mon) {
    if (!lit[mon.y] || !lit[mon.y][mon.x]) return false;
    return chebyshev(hero.x, hero.y, mon.x, mon.y) <= reachOf(hero);
  }

  // The monster (or thing) a wrong first letter was most likely meant for.
  function nearestInReach() {
    let best = null;
    let near = Infinity;
    monsters.forEach(function (m) {
      const d = Math.hypot(m.px - hero.px, m.py - hero.py);
      if (d < near && inReach(m)) { near = d; best = m; }
    });
    return best || objects.find(inReachObj) || null;
  }

  function inReachObj(o) {
    if (!o) return false;
    if (o.kind !== "door" && o.opened) return false;
    // An open town door said "Close" beside the hero on the very first screen: it read as a
    // button, and shutting a shop door does nothing. Town doors only offer "Open".
    if (o.kind === "door" && level && level.dlvl === 0) {
      const d = doorAt(o.x, o.y);
      if (d && d.open) return false;
    }
    if (!lit[o.y] || !lit[o.y][o.x]) return false;
    return chebyshev(hero.x, hero.y, o.x, o.y) <= 1;
  }

  function shrineOf(id) {
    const list = DATA.shrines || [];
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return { id: "drink", word: "Drink" };
  }

  function shrineName(o) {
    if (!o || o.kind !== "shrine") return t("shrine");
    if (o.shrine === "pray") return t("shrinePray");
    if (o.shrine === "drink") return t("shrineDrink");
    return t("shrine");
  }

  function spawnObjects(list) {
    const lines = DATA.containers || { chest: "Open", barrel: "Smash" };
    objects = (list || []).map(function (o) {
      let raw = objWord(lines.barrel);
      if (o.kind === "chest") raw = objWord(lines.chest);
      else if (o.kind === "shrine") raw = objWord(shrineOf(o.shrine).word);
      return {
        kind: o.kind,
        shrine: o.shrine,
        x: o.x,
        y: o.y,
        opened: false,
        raw: raw,
        goal: lineGoal(raw, hero.name),
        typed: ""
      };
    });
    if (level.doors) {
      level.doors.forEach(function (d) {
        const raw = objWord(d.open ? (lines.doorClose || "Close") : (lines.door || "Open"));
        objects.push({
          kind: "door",
          x: d.x,
          y: d.y,
          opened: false,
          raw: raw,
          goal: lineGoal(raw, hero.name),
          typed: ""
        });
      });
    }
    objTarget = null;
  }

  function doorAt(x, y) {
    if (!level || !level.doors) return null;
    for (let i = 0; i < level.doors.length; i += 1) {
      if (level.doors[i].x === x && level.doors[i].y === y) return level.doors[i];
    }
    return null;
  }

  function doorObjAt(x, y) {
    for (let i = 0; i < objects.length; i += 1) {
      if (objects[i].kind === "door" && objects[i].x === x && objects[i].y === y) return objects[i];
    }
    return null;
  }

  function setDoorGoal(o, open) {
    if (!o) return;
    const lines = DATA.containers || {};
    o.raw = objWord(open ? (lines.doorClose || "Close") : (lines.door || "Open"));
    o.goal = lineGoal(o.raw, hero.name);
    o.typed = "";
  }

  function clearDoorType(x, y) {
    if (objTarget && objTarget.kind === "door" && objTarget.x === x && objTarget.y === y) {
      objTarget = null;
      typed = "";
    }
  }

  function openDoorAt(x, y) {
    const d = doorAt(x, y);
    if (!d || d.open) return false;
    d.open = true;
    setDoorGoal(doorObjAt(x, y), true);
    clearDoorType(x, y);
    sfx.doorOpen();
    updateLight();
    rebuildDist();
    return true;
  }

  function closeDoorAt(x, y) {
    const d = doorAt(x, y);
    if (!d || !d.open) return false;
    if ((hero.x === x && hero.y === y) || monsterAt(x, y) || npcAt(x, y)) {
      toast(t("doorBusy"));
      sfx.blocked();
      return false;
    }
    d.open = false;
    setDoorGoal(doorObjAt(x, y), false);
    clearDoorType(x, y);
    sfx.doorClose();
    updateLight();
    rebuildDist();
    return true;
  }

  function treeAt(x, y) {
    if (!level || !level.trees) return false;
    for (let i = 0; i < level.trees.length; i += 1) {
      if (level.trees[i][0] === x && level.trees[i][1] === y) return true;
    }
    // The signpost and the posts along the festival's or the games hall's road stand in the way too.
    if (level.sign && level.sign.x === x && level.sign.y === y) return true;
    if (level.lanterns) {
      for (let i = 0; i < level.lanterns.length; i += 1) {
        if (level.lanterns[i][0] === x && level.lanterns[i][1] === y) return true;
      }
    }
    if (level.flagPosts && level.flagPosts.some(function (p) { return p[0] === x && p[1] === y; })) return true;
    return false;
  }

  function tileWalkable(x, y, allowClosedDoor) {
    if (!level || y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
    if (treeAt(x, y)) return false;
    const k = level.kind[y][x];
    if (k === KIND.grate) return false;
    if (k === KIND.door) {
      if (allowClosedDoor) return true;
      const d = doorAt(x, y);
      return d && d.open;
    }
    return GEN.walkable(k);
  }

  function chestLoot(x, y) {
    const r = Math.random();
    let it;
    if (r < 0.5) it = { uid: uid(), kind: "gold", amount: 8 * Math.max(1, level.dlvl) + randRange(3, 16 * Math.max(1, level.dlvl)) };
    else if (r < 0.78) it = { uid: uid(), kind: Math.random() < 0.65 ? "heal" : "mana" };
    else if (r < 0.86) it = rollShield(level.dlvl) || rollWeapon(level.dlvl);
    else if (r < 0.93) it = rollGear(DATA.rings, "ring", level.dlvl) || rollWeapon(level.dlvl);
    else it = rollWeapon(level.dlvl);
    if (!it) return;
    it.x = x;
    it.y = y;
    drops.push(it);
  }

  function openObject(o) {
    if (!o) return;
    if (o.kind === "door") {
      const d = doorAt(o.x, o.y);
      if (!d) return;
      if (d.open) {
        if (!closeDoorAt(o.x, o.y)) return;
        toast(t("doorShut"));
      } else {
        if (!openDoorAt(o.x, o.y)) return;
        toast(t("doorOpen"));
      }
      addFx("spark", o.x, o.y, "!");
      save();
      refreshHud();
      return;
    }
    if (o.kind === "shrine") {
      if (o.opened) return;
      o.opened = true;
      o.typed = "";
      objTarget = null;
      typed = "";
      addFx("spark", o.x, o.y, "!");
      if (o.shrine === "pray") {
        hero.mana = hero.maxMana;
        toast(t("shrineMana"));
        sfx.shrine();
      } else {
        const extra = hero.maxLife * (0.35 + Math.random() * 0.2);
        hero.life = Math.min(hero.maxLife, hero.life + extra);
        toast(t("shrineLife"));
        sfx.shrine();
      }
      save();
      refreshHud();
      return;
    }
    if (o.opened) return;
    o.opened = true;
    o.typed = "";
    objTarget = null;
    typed = "";
    addFx("spark", o.x, o.y, "!");
    if (o.kind === "barrel") sfx.barrel();
    else if (o.kind === "chest") sfx.chest();
    if (o.kind === "barrel" && Math.random() < 0.12) {
      const dmg = 2 + Math.floor(Math.random() * 4);
      toast(t("burst"));
      hurtHero(dmg);
    } else if (o.kind === "chest" || Math.random() < 0.55) {
      chestLoot(o.x, o.y);
      toast(t(o.kind === "chest" ? "opened" : "smashed"));
    } else {
      toast(t("emptyInside"));
    }
    save();
    refreshHud();
    tryPickup();
  }

  function nearestObject(ch) {
    const next = typed + ch;
    let best = null;
    let bestD = 1e9;
    objects.forEach(function (o) {
      if (!inReachObj(o)) return;
      if (!goalOk(o, next)) return;
      const d = (o.x - hero.px) * (o.x - hero.px) + (o.y - hero.py) * (o.y - hero.py);
      if (d < bestD) { bestD = d; best = o; }
    });
    return best;
  }

  function affixType(it) {
    if (it.kind === "weapon") return it.wkind === "bow" ? "B" : "W";
    if (it.kind === "shield") return "S";
    if (it.kind === "ring" || it.kind === "amulet") return "M";
    return "A";
  }
  function affixFits(aff, type, minlvl, maxlvl, onlygood, goe) {
    if (!aff.t || aff.t.indexOf(type) < 0) return false;
    if (aff.min < minlvl || aff.min > maxlvl) return false;
    if (onlygood && !aff.ok) return false;
    if (goe === "g" && aff.goe === "e") return false;
    if (goe === "e" && aff.goe === "g") return false;
    return true;
  }
  function pickAffix(list, type, minlvl, maxlvl, onlygood, goe, doubled) {
    const pool = [];
    (list || []).forEach(function (aff) {
      if (!affixFits(aff, type, minlvl, maxlvl, onlygood, goe)) return;
      pool.push(aff);
      if (doubled && aff.dbl) pool.push(aff);
    });
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function magicName(it) {
    let n = it.baseName || it.name;
    if (it.prefix) n = it.prefix + " " + n;
    if (it.suffix) n = n + " of " + it.suffix;
    return n;
  }
  function applyAffix(it, aff, which) {
    it.magical = true;
    it.identified = false;
    function roll(pair) {
      return pair ? randRange(pair[0], pair[1]) : 0;
    }
    if (aff.damp) it.damp += roll(aff.damp);
    if (aff.tohit) it.toHit += roll(aff.tohit);
    if (aff.both) {
      const r = roll(aff.both);
      it.toHit += r;
      it.damp += r;
    }
    if (aff.acp) it.acp += roll(aff.acp);
    if (aff.str) it.affStr += roll(aff.str);
    if (aff.dex) it.affDex += roll(aff.dex);
    if (aff.mag) it.affMag += roll(aff.mag);
    if (aff.vit) it.affVit += roll(aff.vit);
    if (aff.all) {
      const r = roll(aff.all);
      it.affStr += r;
      it.affDex += r;
      it.affMag += r;
      it.affVit += r;
    }
    if (aff.life) it.affLife += roll(aff.life);
    if (aff.mana) it.affMana += roll(aff.mana);
    if (aff.gethit) it.getHit += roll(aff.gethit);
    if (aff.dam) it.damMod += roll(aff.dam);
    it.vAdd += roll(aff.add || [0, 0]);
    it.vMult += aff.mul || 0;
    if (which === "pre") it.prefix = aff.name;
    else it.suffix = aff.name;
  }
  function getItemPower(it, minlvl, maxlvl, onlygood) {
    const type = affixType(it);
    let wantPre = flipCoin(4);
    let wantSuf = !flipCoin(3);
    if (!wantPre && !wantSuf) {
      if (flipCoin(2)) wantPre = true;
      else wantSuf = true;
    }
    let goe = "";
    if (!onlygood && !flipCoin(3)) onlygood = true;
    if (wantPre) {
      const p = pickAffix(DATA.prefixes, type, minlvl, maxlvl, onlygood, goe, true);
      if (p) {
        applyAffix(it, p, "pre");
        goe = p.goe || "";
      }
    }
    if (wantSuf) {
      const s = pickAffix(DATA.suffixes, type, minlvl, maxlvl, onlygood, goe, false);
      if (s) applyAffix(it, s, "suf");
    }
    if (it.magical) it.name = magicName(it);
  }
  function maybeMagic(it, monLevel) {
    if (!it) return it;
    const lvl = Math.max(1, monLevel) * 2;
    const always = it.kind === "ring" || it.kind === "amulet";
    if (always || Math.floor(Math.random() * 100) <= 10 || Math.floor(Math.random() * 100) <= lvl) {
      getItemPower(it, Math.floor(lvl / 2) || 1, lvl, false);
    }
    return it;
  }
  function rollWeapon(monLevel) {
    const pool = [];
    DATA.weapons.forEach(function (b) {
      if (b.minLvl > Math.max(1, monLevel)) return;
      const n = b.weight || 1;
      for (let i = 0; i < n; i += 1) pool.push(b);
    });
    if (!pool.length) return null;
    const b = pool[Math.floor(Math.random() * pool.length)];
    return rollFoundDur(maybeMagic(fromBase(b, "weapon"), monLevel));
  }
  function rollShield(monLevel) {
    const pool = (DATA.shields || []).filter(function (b) {
      return b.minLvl <= Math.max(1, monLevel);
    });
    if (!pool.length) return null;
    const b = pool[Math.floor(Math.random() * pool.length)];
    return rollFoundDur(maybeMagic(fromBase(b, "shield"), monLevel));
  }
  function rollGear(list, kind, monLevel) {
    const pool = (list || []).filter(function (b) {
      return b.minLvl <= Math.max(1, monLevel);
    });
    if (!pool.length) return null;
    return rollFoundDur(maybeMagic(fromBase(pool[Math.floor(Math.random() * pool.length)], kind), monLevel));
  }

  function dropAt(x, y, mon) {
    if (Math.random() > T.dropChance) return;
    let it;
    if (Math.random() < T.goldShare) {
      it = { uid: uid(), kind: "gold", amount: 5 * level.dlvl + randRange(1, 10 * level.dlvl) };
    } else if (Math.random() < 0.5) {
      it = { uid: uid(), kind: Math.random() < 0.7 ? "heal" : "mana" };
    } else {
      const r = Math.random();
      const lvl = mon.type.level;
      if (r < 0.32) it = rollWeapon(lvl);
      else if (r < 0.48) it = rollShield(lvl) || rollWeapon(lvl);
      else if (r < 0.64) it = rollGear(DATA.helms, "helm", lvl) || rollWeapon(lvl);
      else if (r < 0.8) it = rollGear(DATA.armors, "armor", lvl) || rollWeapon(lvl);
      else if (r < 0.92) it = rollGear(DATA.rings, "ring", lvl) || rollWeapon(lvl);
      else it = rollGear(DATA.amulets, "amulet", lvl) || rollWeapon(lvl);
    }
    if (!it) return;
    it.x = x;
    it.y = y;
    drops.push(it);
  }

  function isPot(it) {
    return !!(it && (it.kind === "heal" || it.kind === "mana" || it.id === "heal" || it.id === "mana"));
  }

  function potId(it) {
    return it && (it.kind === "mana" || it.id === "mana") ? "mana" : "heal";
  }

  function firstEmptyBelt() {
    for (let i = 0; i < hero.belt.length; i += 1) {
      if (!hero.belt[i]) return i;
    }
    return -1;
  }

  function invCount() {
    return hero.inv.filter(Boolean).length;
  }

  function takeDrop(it) {
    if (it.kind === "gold") {
      hero.gold += it.amount;
      return true;
    }
    if (it.kind === "heal" || it.kind === "mana") {
      const slot = firstEmptyBelt();
      if (slot >= 0) {
        hero.belt[slot] = { id: it.kind };
        return true;
      }
      return putInInv({ uid: it.uid || uid(), kind: it.kind });
    }
    return putInInv(it);
  }

  function tryPickup() {
    const here = drops.filter(function (d) { return d.x === hero.x && d.y === hero.y; });
    if (!here.length) return;
    let got = null;
    let blocked = false;
    here.forEach(function (it) {
      if (takeDrop(it)) {
        got = it;
        drops = drops.filter(function (d) { return d !== it; });
      } else blocked = true;
    });
    if (got) {
      toast(t("got", { name: labelOf(got) }));
      sfx.pickup(got);
    } else if (blocked) {
      toast(t("full"));
      sfx.blocked();
    }
    save();
    refreshHud();
  }

  const FX_LIFE = { level: 1.8, hurt: 0.95, miss: 0.95, arrow: 0.12, ring: 0.4, fall: window.LANGUAGE_HELL_INK.FOLD_LIFE, dead: 1.45 };
  function addFx(kind, x, y, text, extra) {
    const f = { kind: kind, x: x, y: y, text: text || "", life: FX_LIFE[kind] || 0.7 };
    if (extra) Object.assign(f, extra);
    fx.push(f);
  }

  function grantXp(gained) {
    const before = hero.level;
    hero.xp += Math.max(1, gained);
    while (hero.level < DATA.xp.length && hero.xp >= xpNeed(hero.level)) {
      hero.xp -= xpNeed(hero.level);
      hero.level += 1;
      hero.points += 5;
      fillHero(hero);
      hero.life = hero.maxLife;
      hero.mana = hero.maxMana;
    }
    if (hero.level > before) {
      addFx("level", hero.px, hero.py, t("level") + " " + hero.level);
      toast(t("levelUp", { n: hero.level }));
      sfx.level();
      return true;
    }
    return false;
  }

  function kill(mon) {
    hero.stats.kills += 1;
    const theme = (level && DATA.themes[level.dlvl]) || {};
    const gained = Math.round(mon.type.exp * (mon.type.boss ? 1 : theme.exp || 1) * (1 + (mon.type.level - hero.level) / 10));
    grantXp(gained);
    sfx.kill();
    const won = mon.type.boss && !bossBeaten(mon.type.id);
    // A boss: the picture of the fight first (INK.win), its paper figure comes out of that.
    const late = won ? INK.POP - 0.73 : 0;
    addFx("fall", mon.px, mon.py, "", { mon: mon, level: level, way: INK.way(), life: FX_LIFE.fall + late, late: late });
    addFx("dead", mon.px, mon.py, "+" + gained, { life: FX_LIFE.dead + late });
    const lying = drops.length;
    dropAt(mon.x, mon.y, mon);
    if (drops.length > lying) INK.loot(drops[drops.length - 1], 0.62 + late);
    fallenFear(mon.x, mon.y);
    monsters = monsters.filter(function (m) { return m !== mon; });
    if (target === mon) target = null;
    if (picked === mon) picked = null;
    srCombat(t("srKill", { name: srMonName(mon), xp: gained }), true);
    typed = "";
    if (won) {
      dust = [];
      if (mon.type.id === "bub") hero.bossDefeated = true;
      else hero.beaten[mon.type.id] = true;
    }
    save();
    refreshHud();
    if (won) showWon(mon);
  }

  let wonOver = ""; // the boss the victory card is about
  function fillWon() {
    const last = wonOver !== "bub";
    els.won.querySelector("h2").textContent = t(last ? "wonTitle" : "wonBubTitle");
    els.won.querySelector(".hell-card-lead").textContent = t(last ? "wonLead" : "wonBubLead");
    els.won.querySelector(".hell-won-next").textContent = t(last ? "wonNext" : "wonBubNext");
  }
  // The fight as one picture, then the card. Only the card waits: the boss is beaten and saved.
  function showWon(mon) {
    wonOver = mon.type.id;
    mode = "won";
    hold = false;
    path = [];
    hero.moving = false;
    els.hud.hidden = true;
    const fam = MON_FAMILY[mon.type.id];
    INK.win({
      x: mon.px, y: mon.py, dir: mon.px - mon.py >= hero.px - hero.py ? 1 : -1, scale: MON_SCALE[fam] || 1,
      word: INK_WORDS.keyWord(lineOf(mon.raw, hero.name)), name: bossSign(mon),
      eyes: fam === "moth" ? [[2.5, 0], [-1.8, 0]] : [[2.8, -1.3], [-2.8, -1.3]],
      paint: function () { paintMonster(mon.type, monsterPalette({ type: mon.type, hurt: 0 }, 1), { t: 0, moving: false, sw: 0, a: 1 }, true); },
      hero: function () { drawPerson(0, 0, Object.assign(heroLook(), { hurt: false, face: 1, bob: 0 })); },
      saying: voiceOn,
      done: showWonCard
    });
  }
  function showWonCard() {
    fillWon();
    els.won.querySelector(".hell-won-stats").textContent = t("wonStats", {
      lvl: hero.level, lines: hero.stats.lines, kills: hero.stats.kills
    });
    showOverlay("won");
    // Under "Lines typed in all: 8", a bare "Lines typed: 2" read as a mistake: say it counts
    // this trip only (run starts over each time the hero leaves town).
    fillSummary(els.won.querySelector(".hell-summary"), t("sumThisTrip"));
  }

  // --- Speak mode: say the monster's line instead of typing it ------------------
  // language-hell-speak.js turns speech into text; here that text is matched
  // against the lines of monsters in reach, word by word.
  // The English matcher itself is language-hell-speak-en.js (node checks use it too).
  const EN = window.LANGUAGE_HELL_SPEAK_EN;
  let speakBusy = false;
  // study=ja: lines are matched as kana morae instead of words (language-hell-speak-ja.js).
  const SPEAK_JA = window.LANGUAGE_HELL_SPEAK_JA || null;
  function jaSpeech() { return !!SPEAK_JA && isJa(); }
  // A goal is the romaji to type; Japanese speech is matched against the kana line shown.
  function jaShown(goal) {
    let shown = "";
    monsters.concat(objects).some(function (o) {
      if (o.goal === goal && o.raw) shown = lineOf(o.raw, hero.name); // readings kept: 日本[にほん]
      return !!shown;
    });
    return shown || goal;
  }
  // What the learner sees after speaking Japanese: the words heard, their kana reading when it
  // differs (kanji), and romaji by the Romaji hints setting.
  function heardLabel(text) {
    if (!jaSpeech()) return text;
    if (SPEAK_JA.tidy) text = SPEAK_JA.tidy(text);
    const shown = SPEAK_JA.plain(text);
    const kana = SPEAK_JA.plain(SPEAK_JA.kanaText(text));
    const romaji = romajiMode === "off" || (romajiMode === "auto" && KANA && KANA.knowsLine(kana)) ? "" : ROMAJI.toRomaji(kana, { particles: true });
    return shown + (kana !== shown ? " (" + kana + ")" : "") + (romaji ? " · " + romaji : "");
  }
  // A miss in Japanese: the target line with the part not heard in ［ ］.
  function missLabel(text, o) {
    const hint = jaSpeech() && o && o.raw ? SPEAK_JA.missHint(text, lineOf(o.raw, hero.name)) : "";
    return hint ? t("speakMissPart", { line: hint }) : t("speakMiss");
  }
  if (SPEAK_JA) {
    SPEAK_JA.resolve = jaShown;
    // The Japanese model files are missing on this site: the browser recognizer alone listens.
    SPEAK_JA.onMissing = function () { if (speakOn && isJa()) toast(t("speakJaWebOnly")); };
  }

  // Words a learner said, in the same form as a monster's goal.
  function spokenWords(text) {
    if (jaSpeech()) return SPEAK_JA.heardUnits(text);
    return EN.spokenWords(text, function (s) { return norm(s, hero.name); });
  }
  function goalWords(goal) {
    if (jaSpeech()) return SPEAK_JA.units(jaShown(goal));
    return EN.goalWords(goal);
  }
  const sameWord = EN.sameWord;
  const hasWord = EN.hasWord;
  const wordScore = EN.wordScore;
  const FUNCTION_WORDS = EN.FUNCTION_WORDS;
  function speakPass(score, want, heard) {
    if (jaSpeech()) return SPEAK_JA.pass(score, want);
    return EN.speakPass(score, want, heard);
  }
  function saysLine(said, line) {
    const want = goalWords(jaSpeech() ? line : norm(line, hero.name));
    const heard = spokenWords(said);
    return speakPass(wordScore(heard, want), want, heard);
  }
  function heardOtherLine(said, line) {
    if (saysLine(said, line)) return false;
    const mine = norm(line, hero.name);
    return Object.keys(GLOSS).some(function (raw) {
      return norm(raw, hero.name) !== mine && saysLine(said, raw);
    });
  }
  // What the player could be saying right now: monsters in reach, and barrels, chests,
  // doors and shrines (they answer to their line too, like typing them).
  function speakTargets() {
    const out = [];
    monsters.forEach(function (m) { if (inReach(m)) out.push({ mon: m, goal: m.goal }); });
    objects.forEach(function (o) { if (inReachObj(o)) out.push({ obj: o, goal: o.goal }); });
    return out;
  }
  // loose: Vosk's raw words, read leniently (EN.looseWords); a passing line beats a closer one.
  function speakMatch(text, cands, loose) {
    const said = spokenWords(text);
    let best = null;
    (cands || speakTargets()).forEach(function (c) {
      const want = goalWords(c.goal);
      const heard = loose ? EN.looseWords(said, want) : said;
      const score = wordScore(heard, want);
      const pass = loose ? speakPass(score, want, heard) : false;
      if (!best || (pass && !best.pass) || (pass === best.pass && score > best.score)) {
        best = { mon: c.mon, obj: c.obj, goal: c.goal, score: score, want: want, heard: heard, pass: pass };
      }
    });
    if (best) best.pass = speakPass(best.score, best.want, best.heard);
    return best;
  }
  // What happens after Whisper answers: strike, or show what was heard.
  function onHeard(text) {
    if (!text) {
      toast(t("speakNone"));
      sfx.miss();
      return { hit: false };
    }
    const best = speakMatch(text);
    if (!best) {
      toast(t("speakHeard", { text: heardLabel(text) }) + " " + t("speakNoTarget"));
      return { hit: false };
    }
    if (best.obj) {
      if (best.pass) {
        toast(t("speakHeard", { text: heardLabel(text) }) + " ✓");
        typed = "";
        best.obj.typed = "";
        target = null;
        objTarget = null;
        openObject(best.obj);
        return { hit: true, score: best.score, obj: best.obj.kind };
      }
      sfx.miss();
      toast(t("speakHeard", { text: heardLabel(text) }) + " " + missLabel(text, best.obj));
      return { hit: false, score: best.score, obj: best.obj.kind };
    }
    if (best.pass && monsters.indexOf(best.mon) >= 0) {
      toast(t("speakHeard", { text: heardLabel(text) }) + " ✓");
      hero.stats.spoken = (hero.stats.spoken | 0) + 1;
      typed = "";
      best.mon.typed = "";
      target = best.mon;
      hitMonster(best.mon);
      return { hit: true, score: best.score };
    }
    best.mon.slip = 0.12;
    sfx.miss();
    toast(t("speakHeard", { text: heardLabel(text) }) + " " + missLabel(text, best.mon));
    return { hit: false, score: best.score };
  }
  // Vosk's word-for-word output when it isn't exactly a line ("have a nice to day"), used only
  // if it passes like a typed answer would and Chrome heard at least one of its content words
  // (Chrome alone mishears accents, Vosk alone can swap one lesson word for another).
  function voskBacked(raw, web, alts, cands) {
    if (!raw) return "";
    const b = speakMatch(raw, cands);
    if (!b || !b.pass) return "";
    const heard = [].concat(spokenWords(web || ""), ...(alts || []).map(function (a) { return spokenWords(a); }));
    const backed = b.want.some(function (w) { return FUNCTION_WORDS.indexOf(w) < 0 && hasWord(heard, w); });
    return backed ? raw : "";
  }
  // Which of the recognizers' answers to believe.
  function pickHeard(r, cands) {
    let text = r.text;
    let alts = r.alts || [];
    // Vosk always picks one of the lines it was given. If Chrome's best guess is clearly a
    // different game line ("bye" when Vosk chose "goodbye"), believe Chrome.
    if (r.engine === "vosk" && r.web && r.web.text && heardOtherLine(r.web.text, r.text)) {
      text = r.web.text;
      alts = r.web.alts || [];
    }
    // The browser recognizer gives several guesses; take the first that strikes.
    const struck = alts.some(function (alt) {
      const b = speakMatch(alt, cands);
      if (b && b.pass) text = alt;
      return b && b.pass;
    });
    if (!struck && r.engine === "web" && r.voskRaw) {
      const b = speakMatch(text, cands);
      if (!b || !b.pass) text = voskBacked(r.voskRaw, r.text, r.alts, cands) || text;
      // Chrome heard something else ("I love that" for "i work at bank"): Vosk's own words,
      // read leniently, when the all-lines recognizer did not hear a line out of reach.
      const b2 = speakMatch(text, cands);
      if ((!b2 || !b2.pass) && r.checkRaw != null && !outOfReach(r.checkRaw, cands)) {
        const v = speakMatch(r.voskRaw, cands, true);
        if (v && v.pass) text = v.goal;
      }
    }
    return text;
  }
  function speakIndicator() {
    if (!els.speakBtn) return;
    els.speakBtn.hidden = !speakOn || speakUnavailable();
    const listening = !!(SPEAK && SPEAK.isListening());
    els.speakBtn.classList.toggle("is-listening", listening);
    els.speakBtn.classList.toggle("is-busy", speakBusy);
    els.speakBtn.classList.toggle("is-hands", speakHands);
    if (speakBusy) els.speakBtn.textContent = t("speakThinking");
    else if (listening && speakLive) els.speakBtn.textContent = "🎙 " + speakLive + "…";
    else els.speakBtn.textContent = speakHands ? t("speakHandsBtn") : t("speakBtn");
  }
  function setSpeak(on, handsFree) {
    if (on && (!SPEAK || !SPEAK.supported())) {
      toast(t("speakUnsupported"));
      return;
    }
    const wasOn = speakOn;
    speakOn = on;
    speakHands = on && !!handsFree;
    storeSetting(SPEAK_KEY, !on ? "0" : speakHands ? "2" : "1");
    if (!on && SPEAK) {
      SPEAK.handsFree(false);
      SPEAK.cool();
    }
    speakIndicator();
    if (on && !wasOn) loadSpeech();
    else if (speakHands) toast(t("speakHandsReady"));
  }
  function loadSpeech() {
    if (SPEAK.isReady()) {
      // Chrome's recognizer works at once, but Vosk (offline, better with accents and short
      // lines) still has to download: start it in the background.
      SPEAK.load();
      toast(speakHands ? t("speakHandsReady") : t("speakReady"));
      return;
    }
    toast(t("speakLoading", { p: 0 }));
    SPEAK.load(function (frac) {
      toast(t("speakLoading", { p: Math.round(frac * 100) }));
    }).then(function () {
      toast(speakHands ? t("speakHandsReady") : t("speakReady"));
    }, function (err) {
      toast(t(err && err.code === "ja-missing" ? "speakJaMissing" : "speakError"));
    });
  }
  function canSpeak() {
    return speakOn && SPEAK && !speakUnavailable() && mode === "play" && !speakBusy && !stunned();
  }
  // The lines the player could be saying: monsters a step beyond reach (they close in while
  // you talk) and nearby barrels, chests, doors and shrines. Vosk only listens for these.
  function speakLines() {
    const out = [];
    monsters.forEach(function (m) {
      if (m.goal && chebyshev(hero.x, hero.y, m.x, m.y) <= reachOf(hero) + 2) out.push(m.goal);
    });
    objects.forEach(function (o) {
      if (o.goal && (o.kind === "door" || !o.opened) && chebyshev(hero.x, hero.y, o.x, o.y) <= 2) out.push(o.goal);
    });
    return out;
  }

  // Strike before the key is up. Vosk has to have heard exactly one of the lines in reach, the
  // player has to have stopped talking (EARLY_QUIET_MS of quiet), and no line in reach may go on
  // from it ("see you" while "see you later" is in reach waits). If Chrome is clearly hearing a
  // different game line, wait for the key; if Chrome's finished answer strikes, use it.
  const EARLY_QUIET_MS = +new URLSearchParams(location.search).get("speakquiet") || 180; // test knob
  const PREFIX_QUIET_MS = 450; // "thank you" / "see you" with a longer line in reach: 828 -> ~500 ms (live)
  const EARLY_STABLE_MS = 450; // noisy rooms: the level never drops, but Vosk stops changing
  function lineContinues(text, cands) {
    const f = spokenWords(text).join(" ");
    return cands.some(function (c) {
      const g = goalWords(c.goal).join(" ");
      return g !== f && g.indexOf(f + " ") === 0;
    });
  }
  // Hands-free: the engine's second recognizer knows every game line. When it heard a line that
  // is not in reach, the plain recognizer (which only knows the lines in reach) forced it onto
  // one that is: strike nothing.
  let allLineCands = null;
  function checkStrike(checkRaw, cands) {
    if (!checkRaw) return null;
    if (!allLineCands) allLineCands = englishLines().map(function (g) { return { goal: g, other: true }; });
    const mine = cands.map(function (c) { return norm(c.goal); });
    const pool = cands.concat(allLineCands.filter(function (c) { return mine.indexOf(c.goal) < 0; }));
    const b = speakMatch(checkRaw, pool);
    return b && b.pass ? b : null;
  }
  function outOfReach(checkRaw, cands) {
    const b = checkStrike(checkRaw, cands);
    return !!(b && !b.mon && !b.obj);
  }
  // A one-word line ("hi") when the all-lines recognizer heard none of it ("hey", "night"):
  // accented "bye" comes back as "hi" (240 accented clips, hands-free: wrong 5 -> 1,
  // out-of-reach 10 -> 2, struck 174 -> 168).
  function checkDisagrees(checkRaw, goal) {
    const want = goalWords(goal);
    if (want.length > 1) return false;
    const heard = spokenWords(checkRaw || "").filter(function (w) { return w !== "unk"; });
    if (!heard.length) return false;
    return !heard.some(function (h) { return want.some(function (w) { return sameWord(h, w) || w.indexOf(h) === 0; }); });
  }
  // May hands-free strike `text` now? Not when the all-lines recognizer heard another line or
  // disagrees; early (before the end of the utterance), only once it names the same line.
  function handsOk(text, checkRaw, cands, early) {
    const b = speakMatch(text, cands);
    if (!b || !b.pass || outOfReach(checkRaw, cands) || checkDisagrees(checkRaw, b.goal)) return false;
    if (!early) return true;
    const c = checkStrike(checkRaw, cands);
    return !!(c && c.goal === b.goal);
  }

  // Hands-free, at the end of an utterance: Vosk's line, else its words read leniently, else the
  // last full line it said on the way; what the check recognizer allows.
  // Did the all-lines recognizer hear a lesson word that only `goal`, of the lines in reach, has?
  function checkHasWord(checkRaw, goal, cands) {
    const heard = spokenWords(checkRaw || "");
    const others = [];
    cands.forEach(function (c) { if (c.goal !== goal) goalWords(c.goal).forEach(function (w) { others.push(w); }); });
    return goalWords(goal).some(function (w) {
      return EN.FUNCTION_WORDS.indexOf(w) < 0 && others.indexOf(w) < 0 && hasWord(heard, w);
    });
  }
  function handsFinal(r, cands) {
    let b = r.text ? speakMatch(r.text, cands) : (r.voskRaw ? speakMatch(r.voskRaw, cands, true) : null);
    // The partial line only when the all-lines recognizer heard a lesson word of it that no other
    // line in reach has: without that it was often a line out of reach, half heard ("i work at
    // [unk]" -> "i work at a company"). Live, 240 accented clips: struck 170 -> 173.
    if ((!b || !b.pass) && r.partialLine) {
      const p = speakMatch(r.partialLine, cands);
      if (p && p.pass && checkHasWord(r.checkRaw, p.goal, cands)) b = p;
    }
    return b && b.pass && handsOk(b.goal, r.checkRaw, cands, false) ? b : null;
  }

  function earlyPick(st, cands) {
    if (!st.voiced || !cands.length) return "";
    const quiet = st.silentMs >= EARLY_QUIET_MS || (!!st.vosk && st.voskStableMs >= EARLY_STABLE_MS && st.silentMs > 0);
    if (!quiet) return "";
    let text = "";
    if (st.vosk) {
      if (st.web && heardOtherLine(st.web, st.vosk)) {
        if (!st.webFinal) return "";
        text = pickHeard({ text: st.web, alts: st.webAlts }, cands);
      } else text = st.vosk;
    } else if (st.webFinal && st.web) {
      text = pickHeard({ text: st.web, alts: st.webAlts }, cands);
    }
    if (st.voskRaw && st.web && !st.vosk) {
      const t0 = text ? speakMatch(text, cands) : null;
      if (!t0 || !t0.pass) text = voskBacked(st.voskRaw, st.web, st.webAlts, cands) || text;
    }
    if (!text) return "";
    const b = speakMatch(text, cands);
    // A line that a longer one in reach starts with ("thank you" / "thank you doctor") waits
    // to hear whether more comes; hands-free, PREFIX_QUIET_MS of quiet is answer enough.
    if (!b || !b.pass || (lineContinues(text, cands) && !(st.handsFree && st.silentMs >= PREFIX_QUIET_MS))) return "";
    if (st.handsFree && !handsOk(text, st.checkRaw, cands, true)) return "";
    return text;
  }

  let speakHeld = false;
  let speakLive = "";
  let speakAgain = false; // this listen follows a strike while the key stayed down
  // Called on every partial result while listening (hold or hands-free).
  function onSpeakUpdate(st) {
    const live = st.vosk || st.web || "";
    if (live !== speakLive) {
      speakLive = live;
      speakIndicator();
    }
    if (mode !== "play") return;
    const text = earlyPick(st, speakTargets());
    if (!text) return;
    SPEAK.finish();
    speakLive = "";
    speakIndicator();
    onHeard(text);
    // Still holding: listen for the next line straight away (without the sound just said).
    if (speakHeld && !st.handsFree) window.setTimeout(function () { if (speakHeld) beginListen(true); }, 0);
  }
  function beginListen(again) {
    if (!canSpeak() || SPEAK.isListening()) return;
    if (!SPEAK.isReady()) {
      loadSpeech();
      return;
    }
    speakLive = "";
    speakAgain = !!again;
    SPEAK.start(endListen, null, speakLines(), onSpeakUpdate, { preroll: !again }).then(function () {
      if (!again) toast(t("speakListening"));
      speakIndicator();
    }, function () {
      toast(t("speakMic"));
      speakIndicator();
    });
    speakIndicator();
  }
  function endListen() {
    speakHeld = false;
    if (!SPEAK || !SPEAK.isListening()) {
      speakLive = "";
      speakIndicator();
      return;
    }
    speakBusy = true;
    speakIndicator();
    SPEAK.stop().then(function (r) {
      speakBusy = false;
      speakLive = "";
      speakIndicator();
      const text = pickHeard(r);
      // Letting go after a strike, without saying more, is not a miss.
      if (speakAgain && !text) return;
      if (mode === "play") onHeard(text);
    }, function () {
      speakBusy = false;
      speakLive = "";
      speakIndicator();
      toast(t("speakError"));
    });
  }
  // Hands-free answers: strike if it is a line in reach, otherwise stay quiet (it may have
  // been the room, not the player).
  function onHandsDone(r) {
    speakLive = "";
    speakIndicator();
    if (mode !== "play" || !r) return;
    const b = handsFinal(r, speakTargets());
    if (b) onHeard(r.text || b.goal);
  }
  // Several times a second: keep the microphone open while Speak mode can be used, tell the
  // engine which lines are in reach (it builds the recognizer before the press), and move the
  // level meter.
  let speakWarmFail = false;
  let speakTickAt = 0;
  let speakTest = false; // ?debug=1 speakLive drives the engine itself
  function speakTick(ts) {
    if (!SPEAK || !SPEAK.warm || speakTest) return;
    const want = speakOn && !document.hidden && (mode === "play" || mode === "talk" || mode === "pause") && SPEAK.isReady();
    if (!want) {
      if (SPEAK.isWarm() && !SPEAK.isListening()) {
        SPEAK.handsFree(false);
        SPEAK.cool();
      }
      return;
    }
    if (ts - speakTickAt < 200) {
      if (els.speakBtn) els.speakBtn.style.setProperty("--speak-level", SPEAK.level().toFixed(2));
      return;
    }
    speakTickAt = ts;
    if (!SPEAK.isWarm()) {
      if (speakWarmFail) return;
      SPEAK.warm().catch(function () {
        speakWarmFail = true; // blocked: the press will ask again
      });
      return;
    }
    SPEAK.prepare(mode === "play" ? speakLines() : []);
    SPEAK.handsFree(speakHands && mode === "play", { update: onSpeakUpdate, done: onHandsDone });
  }

  // What a finished line looks like: the hero leans in, the weapon's stroke (or an arrow) crosses
  // the monster. Only a picture: the hit itself is already done, and no key ever waits for it.
  const lunge = { left: 0, x: 0, y: 0 };
  // kind: "hit", "strong" (a critical hit) or "kill". The stroke itself: language-hell-ink.js.
  function showStrike(mon, kind, crit) {
    const a = iso(hero.px, hero.py);
    const b = iso(mon.px, mon.py);
    INK.strike(mon.px, mon.py, { kind: kind, gold: crit, dir: b.x >= a.x ? 1 : -1, word: INK_WORDS.keyWord(lineOf(mon.raw, hero.name)) });
    if (stillScene()) return;
    const bow = usingBow(hero);
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    lunge.left = LUNGE;
    lunge.x = (b.x - a.x) / d * (bow ? -2 : 7);
    lunge.y = (b.y - a.y) / d * (bow ? -2 : 7);
    if (bow) addFx("arrow", mon.px, mon.py, "", { fromX: hero.px, fromY: hero.py });
  }
  // A key brought the line of mon (a monster, or a door's or chest's word) from before to after: every
  // kana it finished is pressed into the label. In English: every word.
  function inkTyped(mon, before, after) {
    if (isKanaLine(mon.raw)) {
      const line = lineOf(mon.raw, hero.name);
      const a = kanaSplit(line, before).done.length;
      const now = kanaSplit(line, after);
      const b = now.done.length;
      if (!before) INK.ready(INK_WORDS.keyWord(line));
      if (b > a) INK.pressed(mon, now.done.slice(a, b), a, b / Math.max(1, b + (now.next + now.rest).length));
      return;
    }
    const shown = displayOf(mon.raw, hero.name);
    const b = displayPrefix(shown, after).length;
    if (!before) INK.ready(INK_WORDS.keyWord(shown));
    if (b < shown.length && !/[A-Za-z'’]/.test(shown.charAt(b)) && b > displayPrefix(shown, before).length) {
      const word = /[A-Za-z'’]+$/.exec(shown.slice(0, b));
      if (word) INK.pressed(mon, word[0], word.index, b / shown.length);
    }
  }
  const LUNGE = 0.18;
  const HIT_TIME = 0.34;
  const HIT_HOLD = 0.2; // struck and held while the stroke lies over it, then it reacts

  // --- The circle and the great stroke (language-hell-ink.js, RING) ---
  let inkHero = null; // whose circle it is
  let strayedAt = -1e9; // when a half-typed line went out of reach
  const STRAY_MS = 2500;
  let met = {}; // bosses that have made their entrance on this visit
  const inkTold = {};
  function inkSay(key) {
    if (inkTold[key]) return;
    inkTold[key] = true;
    toast(INK_WORDS.say(key, lang()));
  }
  // A finished line at mon closes, fills or spends the circle.
  function inkLine(mon) {
    const read = isKanaLine(mon.raw) && !helpRomaji(mon.raw);
    const r = INK.finished(read);
    if (r.closed) inkSay("closed");
    else if (read && r.gain) inkSay("read");
    if (!r.great) return false;
    INK.great(hero.px, hero.py, mon.px, mon.py);
    // Everyone awake and near is struck too. They keep their lines: what is on the screen stays there.
    monsters.filter(function (m) {
      return m !== mon && m.awake && lit[m.y] && lit[m.y][m.x] && chebyshev(m.x, m.y, hero.x, hero.y) <= INK_WORDS.RING.near;
    }).forEach(function (m) {
      const was = m.hp;
      m.hp = INK_WORDS.ringHurt(m.hp, rollHit(hero).dmg, !!m.type.boss);
      m.hurt = HIT_TIME + HIT_HOLD;
      if (m.hp <= 0) kill(m);
      else addFx("dmg", m.px, m.py, String(was - m.hp));
    });
    return true;
  }

  // A boss comes in, once a visit: when it is seen and nobody is in the middle of a word.
  function bossSign(m) { return isJa() ? (I18N && I18N.names && I18N.names[m.type.id] && I18N.names[m.type.id].jp) || m.type.name : m.type.name; }
  function greetBoss() {
    if (typed || casting || stunned() || speakBusy) return;
    if (performance.now() - Math.max(lastKeyAt, lastLetterAt) < 700) return;
    monsters.forEach(function (m) {
      if (!m.type.boss || met[m.type.id] || !m.awake) return;
      if (m.lineIndex > 0) { met[m.type.id] = true; return; }
      if (chebyshev(m.x, m.y, hero.x, hero.y) > 7 || !lit[m.y] || !lit[m.y][m.x] || !los(hero.x, hero.y, m.x, m.y)) return;
      met[m.type.id] = true;
      const fam = MON_FAMILY[m.type.id];
      const P = monsterPalette({ type: m.type, hurt: 0 }, 1);
      const heard = voiceOnTarget && !muted;
      if (heard) loadClip(monTalk(m), m.raw); // ready when it is due
      INK.arrive({
        say: heard ? function () { speakMon(m); } : null,
        saying: heard ? function () { return saysNow(m); } : null,
        mon: m, x: m.px, y: m.py, name: bossSign(m), scale: MON_SCALE[fam] || 1, moth: fam === "moth",
        face: iso(hero.px, hero.py).x >= iso(m.px, m.py).x ? 1 : -1,
        paint: function (o) { paintMonster(m.type, P, o, true); }
      });
      if (fam === "moth") sfx.spell();
      else setTimeout(function () { if (INK.stage() === "enter") sfx.stairs(); }, stillScene() ? 0 : 410);
    });
  }

  function hitMonster(mon) {
    hero.stats.lines += 1;
    INK.skip();
    recordLine(mon);
    noteScene();
    const hint = hintMode === "after" ? glossOf(mon.raw) : "";
    if (hint) toast(displayOf(mon.raw, hero.name) + " — " + hint);
    speakLine(mon.raw, "warrior");
    const hit = rollHit(hero);
    const great = inkLine(mon);
    if (great) {
      hit.dmg = Math.round(hit.dmg * INK_WORDS.RING.target);
      hit.crit = true;
    }
    const last = !mon.lines || mon.lineIndex >= mon.lines.length - 1;
    mon.hurt = HIT_TIME + HIT_HOLD;
    mon.slip = 0;
    const done = last || mon.hp <= hit.dmg;
    showStrike(mon, done ? "kill" : hit.crit ? "strong" : "hit", hit.crit);
    if (!done) addFx("dmg", mon.px, mon.py, String(hit.dmg), { crit: hit.crit });
    wearWeapon();
    if (last) {
      mon.hp = 0;
      kill(mon);
      return;
    }
    mon.hp -= hit.dmg;
    if (hit.crit) sfx.crit();
    else sfx.hit();
    if (mon.hp <= 0) {
      kill(mon);
      return;
    }
    if (mon.flee) mon.flee = 0;
    setLine(mon, mon.lineIndex + 1);
    if (mon.swap) mon.swapLeft = swapTime(mon);
    srCombat(t("srHit", { name: srMonName(mon), dmg: hit.dmg, line: srMonLine(mon) }));
  }

  function applyPotion(id) {
    const w = DATA.warrior;
    if (id === "heal") {
      const extra = hero.maxLife / 8 + Math.random() * (hero.maxLife / 4);
      hero.life = Math.min(hero.maxLife, hero.life + extra * w.potLife);
    } else if (id === "mana") {
      const extra = hero.maxMana / 8 + Math.random() * (hero.maxMana / 4);
      hero.mana = Math.min(hero.maxMana, hero.mana + extra * w.potMana);
    }
    sfx.potion();
  }

  function drink(i) {
    if (stunned()) return;
    const item = hero.belt[i];
    if (!item || (item.id !== "heal" && item.id !== "mana")) return;
    applyPotion(item.id);
    hero.belt[i] = null;
    save();
    refreshHud();
  }

  function healFull(quiet) {
    fillHero(hero);
    hero.life = hero.maxLife;
    hero.mana = hero.maxMana;
    if (!quiet) toast(t("healed"));
    sfx.heal();
    save();
    refreshHud();
  }

  function fillMana() {
    fillHero(hero);
    hero.mana = hero.maxMana;
    sfx.heal();
    save();
    refreshHud();
  }

  function basePrice(it) {
    if (!it) return 1;
    if (it.kind === "heal" || it.id === "heal") return 50;
    if (it.kind === "mana" || it.id === "mana") return 50;
    if (it.kind === "ring") return 1000;
    if (it.kind === "amulet") return 1200;
    if (it.kind === "shield" || it.kind === "helm" || it.kind === "armor") {
      return 20 + (it.ac || 0) * 20 + Math.max(0, (it.minLvl || 1) - 1) * 25;
    }
    return 25 + ((it.min || 0) + (it.max || 0)) * 8 + Math.max(0, (it.minLvl || 1) - 1) * 30;
  }
  function shopPrice(it) {
    const base = basePrice(it);
    if (!it || !it.magical) return base;
    let v = (it.vMult || 0) * base;
    if (v < 0) v = v === 0 ? 0 : -Math.trunc(base / v);
    v += it.vAdd || 0;
    return Math.max(1, v);
  }

  function smithItemLevel() {
    let l = hero.level > 1 ? (hero.level >> 1) : 0;
    l += 2;
    return Math.max(1, l);
  }
  function smithKind(lvl, list, kind) {
    const out = [];
    (list || []).forEach(function (b) {
      if ((b.minLvl || 1) <= lvl) out.push({ b: b, kind: kind });
    });
    return out;
  }
  function smithBases(lvl, jewelry) {
    const out = smithKind(lvl, DATA.weapons, "weapon")
      .concat(smithKind(lvl, DATA.shields, "shield"))
      .concat(smithKind(lvl, DATA.helms, "helm"))
      .concat(smithKind(lvl, DATA.armors, "armor"));
    if (jewelry) {
      return out.concat(smithKind(lvl, DATA.rings, "ring")).concat(smithKind(lvl, DATA.amulets, "amulet"));
    }
    return out;
  }
  function pickSmithBasic(lvl) {
    const weapons = smithKind(lvl, DATA.weapons, "weapon");
    const groups = [
      weapons[0],
      weapons.length > 1 ? weapons[weapons.length - 1] : null,
      weapons.length > 2 ? weapons[Math.floor(weapons.length / 2)] : null,
      smithKind(lvl, DATA.shields, "shield").pop(),
      smithKind(lvl, DATA.helms, "helm").pop(),
      smithKind(lvl, DATA.armors, "armor").pop()
    ];
    const out = [];
    const seen = {};
    groups.forEach(function (p) {
      if (!p || seen[p.kind + ":" + p.b.id]) return;
      seen[p.kind + ":" + p.b.id] = true;
      out.push(fromBase(p.b, p.kind));
    });
    return out;
  }
  function rollSmithBase(lvl) {
    const pool = smithBases(lvl, true);
    if (!pool.length) return null;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return fromBase(pick.b, pick.kind);
  }
  function spawnOnePremium(plvl) {
    const lvl = Math.max(1, plvl);
    for (let n = 0; n < 40; n += 1) {
      const it = rollSmithBase(lvl);
      if (!it) break;
      getItemPower(it, Math.floor(lvl / 2) || 1, lvl, true);
      if (!it.magical) continue;
      it.identified = true;
      it.name = magicName(it);
      return it;
    }
    return null;
  }
  function restockPremium() {
    if (!hero.premium || hero.premium.length !== PREM_COUNT) {
      hero.premium = [];
      for (let i = 0; i < PREM_COUNT; i += 1) hero.premium.push(null);
      hero.premiumLevel = 0;
    }
    while ((hero.premiumLevel || 0) < hero.level) {
      hero.premiumLevel = (hero.premiumLevel || 0) + 1;
      if (hero.premiumLevel > 1) {
        hero.premium.shift();
        hero.premium.push(null);
      }
    }
    for (let i = 0; i < PREM_COUNT; i += 1) {
      if (!hero.premium[i]) {
        hero.premium[i] = spawnOnePremium(hero.premiumLevel + PREM_ADD[i]);
      }
    }
  }
  function shopStock(npc) {
    if (!npc) return [];
    if (npc.id === "healer") return [{ kind: "heal", name: t("healPot") }];
    if (npc.id === "herbalist") return [{ kind: "mana", name: t("manaPot") }];
    if (npc.id !== "smith") return [];
    return pickSmithBasic(smithItemLevel());
  }

  function giveBought(it) {
    if (it.kind === "heal" || it.kind === "mana") {
      const slot = firstEmptyBelt();
      if (slot >= 0) {
        hero.belt[slot] = { id: it.kind };
        return true;
      }
      return putInInv({ uid: uid(), kind: it.kind });
    }
    it.uid = it.uid || uid();
    return putInInv(it);
  }

  function sellPrice(it) {
    let p = Math.max(1, shopPrice(it) >> 2);
    if (hasDurKind(it)) {
      ensureDur(it);
      if (it.durMax > 0) p = Math.max(1, Math.floor(p * it.dur / it.durMax));
    }
    return p;
  }

  function repairCost(it) {
    if (!needsRepair(it)) return 0;
    ensureDur(it);
    return Math.max(1, Math.floor(shopPrice(it) * (it.durMax - it.dur) / it.durMax));
  }

  function repairList() {
    const out = [];
    function add(it, from, slot) {
      if (needsRepair(it)) out.push({ it: it, from: from, slot: slot });
    }
    add(hero.weapon, "slot", "weapon");
    add(hero.shield, "slot", "shield");
    add(hero.helm, "slot", "helm");
    add(hero.armor, "slot", "armor");
    (hero.inv || []).forEach(function (it) { add(it, "inv"); });
    return out;
  }

  function repairItem(entry) {
    const it = entry && entry.it;
    if (!needsRepair(it)) return;
    const price = repairCost(it);
    if ((hero.gold || 0) < price) {
      toast(t("noGold"));
      return;
    }
    hero.gold -= price;
    it.dur = it.durMax;
    sfx.equip();
    toast(t("repaired", { name: labelOf(it) }));
    save();
    fillTalk();
    refreshHud();
  }

  function npcBuys(npc, it) {
    if (!npc || !it) return false;
    if (npc.id === "smith") return it.kind === "weapon" || it.kind === "shield" || it.kind === "helm" || it.kind === "armor" || it.kind === "ring" || it.kind === "amulet";
    if (npc.id === "healer") return it.kind === "heal" || it.id === "heal";
    if (npc.id === "herbalist") return it.kind === "mana" || it.id === "mana";
    return false;
  }

  function sellList(npc) {
    const out = [];
    (hero.inv || []).forEach(function (it) {
      if (npcBuys(npc, it)) out.push({ it: it, from: "inv" });
    });
    if (npc.id === "healer" || npc.id === "herbalist") {
      const want = npc.id === "healer" ? "heal" : "mana";
      (hero.belt || []).forEach(function (item, i) {
        if (item && item.id === want) out.push({ it: { kind: want, id: want }, from: "belt", index: i });
      });
    }
    return out;
  }

  function shopRow(it, price, action, onClick) {
    const row = document.createElement("div");
    row.className = "hell-shop-row";
    const ico = document.createElement("span");
    ico.className = "hell-shop-ico";
    ico.innerHTML = iconSvg(spriteId(it));
    const info = document.createElement("div");
    const name = document.createElement("span");
    name.className = "hell-shop-n" + (isMagic(it) ? " is-magic" : "");
    name.textContent = labelOf(it);
    info.appendChild(name);
    const stats = itemStats(it);
    if (stats) {
      const s = document.createElement("span");
      s.className = "hell-shop-s";
      // Each stat keeps its label and number together: a narrow Korean row broke "내구도" from
      // "16/16". Lines break only at the " · " between stats.
      stats.split(" · ").forEach(function (part, i) {
        if (i) s.appendChild(document.createTextNode(" · "));
        const seg = document.createElement("span");
        seg.className = "hell-sum-stat";
        seg.textContent = part;
        s.appendChild(seg);
      });
      info.appendChild(s);
    }
    const rs = reqEl(it, "str");
    const rd = reqEl(it, "dex");
    if (rs) {
      rs.classList.add("hell-shop-req");
      info.appendChild(rs);
    }
    if (rd) {
      rd.classList.add("hell-shop-req");
      info.appendChild(rd);
    }
    const cost = document.createElement("span");
    cost.className = "hell-shop-p";
    cost.textContent = price + " " + t("gold");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-btn";
    btn.textContent = action;
    // Six rows of a bare "Buy" read the same to a screen reader: name the item and price.
    // Verb first in English ("Buy Dagger"); the item first in Japanese and Korean ("청동 반지 구입").
    btn.setAttribute("aria-label", (lang() === "en" ? action + " " + labelOf(it) : labelOf(it) + " " + action) + ariaComma() + cost.textContent);
    btn.addEventListener("click", onClick);
    // Show up front when the hero can't afford it, instead of only after a click.
    if (action === t("buy") && (hero.gold || 0) < price) {
      cost.classList.add("is-short");
      btn.classList.add("is-short");
      btn.title = t("noGold");
    }
    row.appendChild(ico);
    row.appendChild(info);
    row.appendChild(cost);
    row.appendChild(btn);
    bindTip(row, it);
    return row;
  }

  function buyShop(it, premIndex) {
    const price = shopPrice(it);
    if ((hero.gold || 0) < price) {
      toast(t("noGold"));
      sfx.noMana();
      return;
    }
    const copy = JSON.parse(JSON.stringify(it));
    if (!giveBought(copy)) {
      toast(t("full"));
      sfx.blocked();
      return;
    }
    hero.gold -= price;
    if (premIndex != null && hero.premium) {
      hero.premium[premIndex] = spawnOnePremium(hero.level + PREM_ADD[premIndex]);
    }
    toast(t("bought", { name: labelOf(copy) }));
    sfx.buy();
    save();
    refreshHud();
    fillTalk();
  }

  function sellShop(entry) {
    const it = entry.it;
    const price = sellPrice(it);
    if (entry.from === "belt") hero.belt[entry.index] = null;
    else takeFromInv(it);
    hero.gold = (hero.gold || 0) + price;
    toast(t("sold", { name: labelOf(it) }));
    sfx.sell();
    save();
    refreshHud();
    fillTalk();
  }

  function unidList() {
    const out = [];
    ["weapon", "shield", "helm", "armor", "ring1", "ring2", "amulet"].forEach(function (slot) {
      const it = hero[slot];
      if (it && it.magical && !it.identified) out.push(it);
    });
    (hero.inv || []).forEach(function (it) {
      if (it && it.magical && !it.identified) out.push(it);
    });
    return out;
  }
  function identifyItem(it) {
    if (!it || it.identified || !it.magical) return;
    if ((hero.gold || 0) < ID_COST) {
      toast(t("noGold"));
      sfx.noMana();
      return;
    }
    hero.gold -= ID_COST;
    it.identified = true;
    it.name = magicName(it);
    toast(t("identified", { name: labelOf(it) }));
    sfx.identify();
    save();
    refreshHud();
    fillTalk();
  }
  function shopNav(label, view) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-btn hell-shop-nav";
    b.textContent = label;
    b.addEventListener("click", function () {
      shopView = view;
      fillTalk();
    });
    return b;
  }
  // Buying, selling, repairing or opening a sub-menu rebuilds the list, which dropped keyboard
  // focus onto Leave: a second Enter meant to buy again closed the shop. Keep focus on the
  // button at the same place in the list.
  function fillTalk() {
    const box = els.talkShop;
    const ae = document.activeElement;
    const btnsOf = function () {
      return box ? Array.prototype.filter.call(box.querySelectorAll("button"), function (b) { return !b.disabled && b.getClientRects().length; }) : [];
    };
    const at = box && ae && box.contains(ae) ? btnsOf().indexOf(ae) : -1;
    fillTalkList();
    if (at < 0 || mode !== "talk") return;
    const now = btnsOf();
    if (now.length) now[Math.min(at, now.length - 1)].focus({ preventScroll: true });
  }
  function fillTalkList() {
    const npc = shopNpc;
    if (!els.talkShop || !els.talkGold || !npc) return;
    const leave = document.getElementById("btn-talk-close");
    if (leave) leave.textContent = t("leave");
    els.talkShop.innerHTML = "";
    if (npc.id === "inn") {
      els.talkGold.hidden = true;
      els.talkShop.hidden = false;
      fillPhrasebook(els.talkShop);
      return;
    }
    const hasShop = npc.id === "smith" || npc.id === "healer" || npc.id === "herbalist" || npc.id === "chronicler";
    if (!hasShop) {
      els.talkShop.hidden = true;
      els.talkGold.hidden = true;
      if (els.talkBody) els.talkBody.hidden = false;
      return;
    }
    els.talkShop.hidden = false;
    if (shopView === "menu") {
      els.talkGold.hidden = true;
      if (els.talkBody) els.talkBody.hidden = false;
      if (npc.id === "smith") {
        restockPremium();
        els.talkShop.appendChild(shopNav(t("buyBasic"), "basic"));
        els.talkShop.appendChild(shopNav(t("buyPremium"), "premium"));
        els.talkShop.appendChild(shopNav(t("repairItems"), "repair"));
        els.talkShop.appendChild(shopNav(t("sellItems"), "sell"));
      } else if (npc.id === "chronicler") {
        els.talkShop.appendChild(shopNav(t("identify"), "identify"));
        const hello = shopNav(t("tutorAgain"), "menu");
        hello.addEventListener("click", startTutorial);
        els.talkShop.appendChild(hello);
      } else {
        els.talkShop.appendChild(shopNav(t("buy"), "buy"));
        els.talkShop.appendChild(shopNav(t("sellItems"), "sell"));
      }
      return;
    }
    if (els.talkBody) els.talkBody.hidden = true;
    els.talkGold.hidden = false;
    els.talkGold.textContent = (hero.gold || 0) + " " + t("gold");
    els.talkShop.appendChild(shopNav(t("back"), "menu"));
    if (npc.id === "smith") restockPremium();
    if (shopView === "basic" || shopView === "buy" || shopView === "premium") {
      const list = shopView === "premium" ? hero.premium : shopStock(npc);
      const prem = shopView === "premium";
      let any = false;
      (list || []).forEach(function (it, i) {
        if (!it) return;
        any = true;
        const price = shopPrice(it);
        const row = shopRow(it, price, t("buy"), function () { buyShop(it, prem ? i : null); });
        row.querySelector("button").disabled = (hero.gold || 0) < price;
        els.talkShop.appendChild(row);
      });
      if (!any) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("emptyShop");
        els.talkShop.appendChild(empty);
      }
      return;
    }
    if (shopView === "sell") {
      const selling = sellList(npc);
      if (!selling.length) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("nothingToSell");
        els.talkShop.appendChild(empty);
        return;
      }
      selling.forEach(function (entry) {
        els.talkShop.appendChild(shopRow(entry.it, sellPrice(entry.it), t("sell"), function () { sellShop(entry); }));
      });
      return;
    }
    if (shopView === "repair") {
      const list = repairList();
      if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("nothingToRepair");
        els.talkShop.appendChild(empty);
        return;
      }
      list.forEach(function (entry) {
        const price = repairCost(entry.it);
        const row = shopRow(entry.it, price, t("repair"), function () { repairItem(entry); });
        row.querySelector("button").disabled = (hero.gold || 0) < price;
        els.talkShop.appendChild(row);
      });
      return;
    }
    if (shopView === "identify") {
      const list = unidList();
      if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("noUnid");
        els.talkShop.appendChild(empty);
        return;
      }
      list.forEach(function (it) {
        const row = shopRow(it, ID_COST, t("identify"), function () { identifyItem(it); });
        row.querySelector("button").disabled = (hero.gold || 0) < ID_COST;
        els.talkShop.appendChild(row);
      });
    }
  }

  // A town NPC's greeting in the study language: DATA_JA.town[npc + "Talk"] (kana) for
  // study=ja, else the UI text. Returns { raw, speak } (speak: what the voice says).
  function townGreeting(key) {
    const ja = isJa() && DATA_JA && DATA_JA.town && DATA_JA.town[key];
    if (ja && ja.ja) return { raw: ja.ja, speak: ja.ja };
    return { raw: t(key), speak: (UI.en && UI.en[key]) || t(key) };
  }
  // Fill the talk card's greeting: the line, then (study=ja) romaji help and the meaning.
  function showGreeting(key) {
    const g = townGreeting(key);
    els.talkBody.innerHTML = rubyHtml(lineOf(g.raw, hero && hero.name));
    // Only a study line gets help: in the jp UI with English study the greeting is UI
    // text, and its romaji (kanji skipped) read as nonsense ("shiihairukai").
    if (isJa() && isKanaLine(g.raw)) {
      const bits = [helpRomaji(g.raw), hintMode !== "off" ? glossOf(g.raw) : ""].filter(Boolean);
      if (bits.length) {
        const hint = document.createElement("span");
        hint.className = "hell-talk-hint";
        hint.textContent = bits.join(" · ");
        els.talkBody.appendChild(hint);
      }
    }
    return g;
  }

  // Errands in town (language-hell-errands.js), loaded when the hero is there. In which course there
  // are any is decided in that file.
  let errandsAt = -1e9; // last asked for (ms)
  function errands() {
    if (!hero || !level || level.dlvl !== 0 || gamesOnly) return null;
    const E = window.LANGUAGE_HELL_ERRANDS;
    const late = window.LANGUAGE_HELL_LATE;
    if (!late.ready("errands")) {
      if (performance.now() - errandsAt < 30000) return null;
      errandsAt = performance.now();
      late.load("errands").catch(function () { /* asked for again */ });
      return null;
    }
    if (!E.on) E.init({
      ctx: ctx, hud: els.hud, t: t, lang: lang, save: save, at: screenOf, hidden: behindHouse,
      hero: function () { return hero; },
      level: function () { return level; },
      course: function () { return study; },
      town: function () { return mode === "play" && !showMap; },
      busy: function () { return !!guide || gamesOnly || !level || level.dlvl !== 0; },
      still: stillScene,
      say: function (text, who) { unlockAudio(); speakLine(text, who); },
      sfx: function (id) { sfx[id](); },
      shake: function () { hero.shake = 0.3; },
      stop: function () { path = []; pendingTalk = null; },
      pay: function (n) { hero.gold = (hero.gold || 0) + n; refreshHud(); },
      business: function (npc) { talkTo(npc, true); }
    });
    return E;
  }
  // usual: their own business, whatever the errand.
  function talkTo(npc, usual) {
    if (!npc) return;
    const er = usual ? null : errands();
    if (er && er.talk(npc)) {
      pendingTalk = null;
      return;
    }
    if (WORDS && !isJa() && npc.id === WORDS.NPC) {
      openWordSchool();
      return;
    }
    if (KANA && npc.id === KANA.NPC) {
      openKanaSchool();
      return;
    }
    if (PARTY && npc.id === PARTY.NPC) {
      openGamesHall();
      return;
    }
    if (FEST && npc.id === FEST.NPC) {
      openFestival();
      return;
    }
    pendingTalk = null;
    if (npc.id === "healer") healFull(true);
    if (npc.id === "herbalist") fillMana();
    showMap = false;
    mode = "talk";
    shopNpc = npc;
    shopView = "menu";
    showOverlay("talk");
    els.talkName.textContent = t(npc.id + "Name");
    els.talkBody.hidden = false;
    const greet = showGreeting(npc.id + "Talk");
    sfx.talkOpen();
    speakLine(greet.speak, npc.id);
    fillTalk();
  }

  function openKanaSchool(o) {
    if (guide) endGuide();
    pendingTalk = null;
    showMap = false;
    mode = "kana";
    // A town toast still showing (often "Reviews waiting at the kana school") would sit over
    // the sheet's title and progress line: the school is open now, so it goes.
    els.toast.hidden = true;
    toastTimer = 0;
    showOverlay("kana");
    sfx.talkOpen();
    KANA.open(o);
  }

  // The word school (Learn English), in the same mode.
  function openWordSchool(known) {
    endGuide();
    pendingTalk = null;
    showMap = false;
    mode = "kana";
    els.toast.hidden = true;
    toastTimer = 0;
    showOverlay("words");
    sfx.talkOpen();
    WORDS.open(known);
  }

  // The games hall shares the school's "kana" mode: the game waits and its keys stay off.
  function openGamesHall() {
    pendingTalk = null;
    showMap = false;
    mode = "kana";
    els.toast.hidden = true;
    toastTimer = 0;
    showOverlay("party");
    sfx.talkOpen();
    PARTY.open();
  }

  // Mini games from the title card (or a ?games= link): the kana school's games when learning
  // Japanese, the Jester's games hall when learning English, with no town or dungeon loaded. A saved
  // hero lends a copy of its progress (which kana count as learned, its best scores); a new visitor
  // plays as a stand-in hero. Either way nothing is saved, and Back returns to the title card.
  // game: a game to have picked (the link's &game=).
  function openMiniGames(game) {
    if (gamesOnly || mode !== "title") return;
    unlockAudio();
    gamesOnly = true;
    const KG = window.LANGUAGE_HELL_KANA_GAMES;
    if (KG && KG.setPlain) KG.setPlain(true);
    hero = loadSave() || newHero(isJa() ? JA_HERO : "Hero");
    pendingTalk = null;
    showMap = false;
    mode = "kana";
    if (isJa() && KANA) {
      showOverlay("kana");
      KANA.open({ games: true, game: game });
    } else if (PARTY) {
      showOverlay("party");
      PARTY.open();
      // Back to the title card, not "Close" (the hall's own word when the town is under it).
      const pc = document.getElementById("btn-party-close");
      if (pc) pc.textContent = t("back");
    } else closeMiniGames();
  }
  function closeMiniGames() {
    setGameMusic(null);
    // A room joined from the mini games is left with them: the title card shows no room.
    const MPm = window.LANGUAGE_HELL_KANA_MP;
    if (MPm && MPm.state && MPm.state() !== "off" && MPm.leave) MPm.leave();
    const KG = window.LANGUAGE_HELL_KANA_GAMES;
    if (KG && KG.setPlain) KG.setPlain(false);
    gamesOnly = false;
    hero = null;
    mode = "title";
    showOverlay("title");
    applyLabels();
    const b = document.getElementById("btn-games");
    if (b) {
      try { b.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  // The festival grounds also use "kana" mode: the town waits and its keys stay off.
  function openFestival() {
    pendingTalk = null;
    showMap = false;
    mode = "kana";
    els.toast.hidden = true;
    toastTimer = 0;
    showOverlay("fest");
    sfx.talkOpen();
    FEST.open();
    setGameMusic("festival");
  }

  function npcAt(tx, ty) {
    if (!level || !level.npcs) return null;
    for (let i = 0; i < level.npcs.length; i += 1) {
      const n = level.npcs[i];
      if (n.x === tx && n.y === ty) return n;
    }
    return null;
  }

  // The person whose figure covers canvas point (px, py), the nearest if several.
  function npcAtFigure(px, py) {
    if (!level || !level.npcs || level.dlvl !== 0) return null;
    let best = null;
    let bd = 1e9;
    level.npcs.forEach(function (n) {
      const ip = iso(n.x, n.y);
      const fx = (ip.x - cam.x) * zoom + canvas.width / 2;
      const fy = (ip.y - cam.y) * zoom + canvas.height / 2;
      if (Math.abs(px - fx) > 13 * zoom || py < fy - 34 * zoom || py > fy + 20 * zoom) return;
      const d = Math.abs(px - fx) + Math.abs(py - (fy - 6 * zoom));
      if (d < bd) { bd = d; best = n; }
    });
    return best;
  }

  // The games hall's picture sign: a click on its board or post goes to the one it points to.
  function signNpcAt(px, py, tx, ty) {
    const sg = level && level.sign;
    if (!sg || !sg.to) return null;
    const p = screenOf(sg.x, sg.y);
    const x = (px - canvas.width / 2) / zoom + canvas.width / 2 - p.x;
    const y = (py - canvas.height / 2) / zoom + canvas.height / 2 - p.y;
    const on = (sg.x === tx && sg.y === ty) || (x > -28 && x < 22 && y > -44 && y < 20);
    return on ? level.npcs.filter(function (n) { return n.id === sg.to; })[0] || null : null;
  }

  function goToNpc(npc) {
    if (!npc) return false;
    if (chebyshev(hero.x, hero.y, npc.x, npc.y) <= 2) {
      talkTo(npc);
      return true;
    }
    pendingTalk = npc;
    path = pathTo(npc.x, npc.y);
    hero.moving = path.length > 0;
    return path.length > 0;
  }

  function maybeTalk() {
    if (!pendingTalk) return;
    if (chebyshev(hero.x, hero.y, pendingTalk.x, pendingTalk.y) <= 2) talkTo(pendingTalk);
  }

  // Learn Japanese: a floor stays shut until the kana school says the player can read it
  // (a toast and a step back); kana not learned yet past that only warn, once per floor and visit.
  const floorWarned = {};
  // The stairs down from Bub's floor stay shut until he is beaten.
  function stairsShut() {
    return !!level && level.dlvl === 2 && !bossBeaten("bub");
  }
  function stairsBlocked(dlvl, go) {
    const lock = stairsShut() ? t("stairsShut") : KANA && KANA.floorLock ? KANA.floorLock(dlvl) : "";
    if (lock) {
      toast(lock);
      sfx.blocked();
      const step = neighborsWalk(hero.x, hero.y);
      if (step) {
        path = [step];
        hero.moving = true;
      }
      return true;
    }
    const warn = KANA && KANA.floorWarn && !floorWarned[dlvl] ? KANA.floorWarn(dlvl) : "";
    if (!warn) return false;
    confirmCard(t("kanaWarnTitle"), warn, t("kanaWarnGo"), t("kanaWarnStay"), function () {
      floorWarned[dlvl] = true;
      go();
    });
    return true;
  }
  // A yes/no card on the talk overlay. The "no" button gets focus, so Enter and Escape both mean no;
  // only a deliberate click or Tab to "yes" goes ahead. The two answers sit side by side in the
  // button row ("yes" was a wide list row in the body above a lone "no", read as a list, not a choice).
  function confirmCard(title, body, yes, no, onYes) {
    showMap = false;
    path = [];
    hero.moving = false;
    mode = "talk";
    shopNpc = null;
    shopView = "menu";
    showOverlay("talk");
    els.talkName.textContent = title;
    els.talkBody.hidden = false;
    els.talkBody.textContent = body;
    els.talkGold.hidden = true;
    els.talkShop.hidden = true;
    els.talkShop.innerHTML = "";
    const leave = document.getElementById("btn-talk-close");
    if (leave) leave.textContent = no;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-btn hell-confirm-yes";
    b.textContent = yes;
    b.addEventListener("click", function () {
      mode = "play";
      showOverlay(null);
      refreshHud();
      onYes();
    });
    if (leave && leave.parentNode) leave.parentNode.insertBefore(b, leave);
    else {
      els.talkShop.hidden = false;
      els.talkShop.appendChild(b);
    }
  }

  // The Japanese course's picture stories (language-hell-story.js): the newest open scene's plays once,
  // on the way down. hero.story keeps the scenes seen.
  function storyDue() {
    const n = hero && isJa() && window.LANGUAGE_HELL_LATE ? sceneTop() : 0;
    return n && (hero.story || []).indexOf(n) < 0 ? n : 0;
  }
  // Its drawings and clips are fetched ahead: in town, and as soon as a fight opens a new scene.
  function warmStory() {
    if (!storyDue()) return;
    window.LANGUAGE_HELL_LATE.load("story").then(function () { window.LANGUAGE_HELL_STORY.warm(storyDue()); }).catch(function () { /* asked again at the stairs */ });
  }
  function storyTime() {
    const n = storyDue();
    if (!n) return;
    const h = hero;
    const by = performance.now() + 2500; // not here by then: next time
    window.LANGUAGE_HELL_LATE.load("story", true).then(function () {
      const S = window.LANGUAGE_HELL_STORY;
      if (hero !== h || mode !== "play" || !hero.dlvl || typed || performance.now() > by || !S.has(n)) return;
      const tip = toastTimer > 0 ? els.toast.textContent : "";
      S.play(n, {
        onEnd: function () {
          sawStory(n);
          if (tip) toast(tip);
        }
      });
    }).catch(function () { /* no story this time */ });
  }
  function sawStory(n) {
    if ((hero.story || []).indexOf(n) >= 0) return;
    hero.story = (hero.story || []).concat(n);
    save();
  }
  window.LANGUAGE_HELL_STORY_HOST = {
    // For the shelf (language-hell-story-shelf.js): what is open and what has been watched.
    scenes: function () { return hero && isJa() ? { top: sceneTop(), seen: hero.story || [] } : null; }, saw: sawStory,
    stage: stage, lang: lang, sceneName: sceneName, help: helpRomaji, gloss: glossOf,
    load: loadClip, playBuf: function (buf) { return playClipBuf(buf, 1); }, say: speakLine,
    stop: function () { stopClipPlay(); if (window.speechSynthesis) speechSynthesis.cancel(); },
    muted: function () { return muted; }, still: stillScene, sfx: function (k) { if (sfx[k]) sfx[k](); },
    look: function () { return { helm: !!(hero && hero.helm), armor: !!(hero && hero.armor) }; },
    // The game waits while a story is up, as for the schools.
    enter: function () {
      const was = mode;
      hold = false;
      mode = "kana";
      els.toast.hidden = true;
      toastTimer = 0;
      if (els.typeIn) els.typeIn.blur();
      showOverlay(null);
      return was;
    },
    leave: function (was) {
      mode = was === "pause" ? "pause" : "play";
      showOverlay(was === "pause" ? "pause" : null);
      refreshHud();
    }
  };

  function useStairs(kind, checked) {
    if (level.dlvl === 0 && kind === KIND.stairsDown) {
      if (!checked && stairsBlocked(1, function () { useStairs(kind, true); })) return;
      // Return to the plaza tile south of the cathedral door, not on the entrance.
      hero.townX = hero.x;
      hero.townY = hero.y + 1;
      sfx.stairs();
      run = newRun();
      enterLevel(1, "up", hero.seed);
      storyTime();
      return;
    }
    if (kind === KIND.stairsUp) {
      sfx.stairs();
      if (level.dlvl === 1) {
        enterLevel(0, { x: hero.townX, y: hero.townY });
        if (run.lines > 0) showSummary();
      } else enterLevel(level.dlvl - 1, "down", hero.seed);
      return;
    }
    if (kind === KIND.stairsDown) {
      if (level.dlvl < T.maxDlvl) {
        const next = level.dlvl + 1;
        if (!checked && stairsBlocked(next, function () { useStairs(kind, true); })) return;
        sfx.stairs();
        enterLevel(next, "up", hero.seed);
        storyTime();
      } else {
        toast(t("trial"));
        sfx.blocked();
        const step = neighborsWalk(hero.x, hero.y);
        if (step) {
          path = [step];
          hero.moving = true;
        }
      }
    }
  }

  function monsterAt(x, y) {
    for (let i = 0; i < monsters.length; i += 1) {
      if (monsters[i].x === x && monsters[i].y === y) return monsters[i];
    }
    return null;
  }

  function objectAt(x, y) {
    for (let i = 0; i < objects.length; i += 1) {
      const o = objects[i];
      if (o.x !== x || o.y !== y) continue;
      if (o.kind === "door" || !o.opened) return o;
    }
    return null;
  }

  function groundAt(x, y) {
    for (let i = 0; i < drops.length; i += 1) {
      if (drops[i].x === x && drops[i].y === y) return drops[i];
    }
    return null;
  }

  function unitBlocked(x, y) {
    return !!monsterAt(x, y) || !!npcAt(x, y);
  }

  function neighborsWalk(x, y) {
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < dirs.length; i += 1) {
      const nx = x + dirs[i][0];
      const ny = y + dirs[i][1];
      if (ny < 0 || nx < 0 || ny >= level.h || nx >= level.w) continue;
      if (!tileWalkable(nx, ny, false)) continue;
      if (unitBlocked(nx, ny)) continue;
      const d = chebyshev(hero.x, hero.y, nx, ny);
      if (d < bestD) {
        bestD = d;
        best = { x: nx, y: ny };
      }
    }
    return best;
  }

  // Mid-step (between two tiles), a new path starts from the tile the hero is walking into and
  // keeps that step first, so the step always finishes: the user found it clunky when a new click
  // turned the hero back to the tile it had just left. With no way on from there, it just lands.
  function pathTo(tx, ty) {
    const mid = path.length && (hero.px !== hero.x || hero.py !== hero.y) ? path[0] : null;
    const out = pathFrom(mid ? mid.x : hero.x, mid ? mid.y : hero.y, tx, ty);
    if (mid) out.unshift({ x: mid.x, y: mid.y });
    return out;
  }

  // The dry tile beside this water. near: the closest one; else, of the banks round it, the one
  // with the shortest way from (fx, fy), so a click on the brook does not lead over a far bridge.
  function bankNear(tx, ty, fx, fy, near) {
    const dist = GEN.bfs(level.kind, fx, fy, function (x, y) { return treeAt(x, y) || !!npcAt(x, y); });
    for (let r = 1; r < level.w; r += 1) {
      let best = null;
      for (let y = ty - r; y <= ty + r; y += 1) {
        for (let x = tx - r; x <= tx + r; x += 1) {
          if (!dist[y] || !(dist[y][x] >= 0)) continue;
          const far = Math.hypot(x - tx, y - ty);
          const cost = near ? far : dist[y][x] + far / 10;
          if (!best || cost < best.cost) best = { x: x, y: y, cost: cost };
        }
      }
      if (best) return best;
    }
    return null;
  }

  // The brook's tile where its painted water covers this point of the ground (not on a bridge).
  function brookUnder(x, y) {
    const k = level.kind[Math.floor(y)] ? level.kind[Math.floor(y)][Math.floor(x)] : undefined;
    if (k !== KIND.water && k !== KIND.grass) return null;
    if (!level.brookLine) level.brookLine = GEN.brookLine(level.brook);
    if (k === KIND.grass && !level.brookLine.some(function (q) { return Math.hypot(q.x - x, q.y - y) < GEN.BROOK_W; })) return null;
    let best = null;
    let near = 99;
    level.brook.forEach(function (q) {
      const d = Math.hypot(q.x + 0.5 - x, q.y + 0.5 - y);
      if (d < near && level.kind[q.y] && level.kind[q.y][q.x] === KIND.water) {
        near = d;
        best = q;
      }
    });
    return best;
  }

  function pathFrom(fx, fy, tx, ty) {
    if (level.dlvl === 0 && level.kind[ty] && level.kind[ty][tx] === KIND.water) {
      const bank = bankNear(tx, ty, fx, fy);
      if (!bank) return [];
      tx = bank.x;
      ty = bank.y;
    }
    if (ty < 0 || tx < 0 || ty >= level.h || tx >= level.w) return [];
    const blocked = !tileWalkable(tx, ty, false);
    if (blocked && level.kind[ty][tx] !== KIND.building && level.kind[ty][tx] !== KIND.grate && level.kind[ty][tx] !== KIND.door && !unitBlocked(tx, ty)) return [];
    if (blocked || unitBlocked(tx, ty)) {
      const around = neighborsWalk(tx, ty);
      if (!around) return [];
      tx = around.x;
      ty = around.y;
    }
    const dist = GEN.bfs(level.kind, fx, fy, function (x, y) {
      if (unitBlocked(x, y) || treeAt(x, y)) return true;
      if (level.kind[y][x] === KIND.door) {
        const d = doorAt(x, y);
        return !d || !d.open;
      }
      return false;
    });
    if (dist[ty][tx] < 0) return [];
    const out = [];
    let x = tx;
    let y = ty;
    while (x !== fx || y !== fy) {
      out.push({ x: x, y: y });
      let best = dist[y][x];
      let nx = x;
      let ny = y;
      const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (let i = 0; i < nbs.length; i += 1) {
        const ax = x + nbs[i][0];
        const ay = y + nbs[i][1];
        if (ay < 0 || ax < 0 || ay >= level.h || ax >= level.w) continue;
        if (nbs[i][0] && nbs[i][1] && (!tileWalkable(ax, y, false) || !tileWalkable(x, ay, false))) continue;
        if (dist[ay][ax] >= 0 && dist[ay][ax] < best) {
          best = dist[ay][ax];
          nx = ax;
          ny = ay;
        }
      }
      if (nx === x && ny === y) break;
      x = nx;
      y = ny;
    }
    out.reverse();
    return out;
  }

  function canvasPoint(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (sx - rect.left) * (canvas.width / rect.width),
      y: (sy - rect.top) * (canvas.height / rect.height)
    };
  }

  // The tile a click or a held button means. At the brook what is seen under the pointer decides:
  // the painted water, or the bank beside it.
  function tileUnder(sx, sy) {
    const at = screenToIso(sx, sy);
    const er = errands();
    const c = canvasPoint(sx, sy);
    const thing = er && er.under((c.x - canvas.width / 2) / zoom + canvas.width / 2, (c.y - canvas.height / 2) / zoom + canvas.height / 2);
    if (thing) return thing;
    const out = { x: Math.round(at.x), y: Math.round(at.y) };
    if (!level.brook || npcAt(out.x, out.y)) return out;
    const wet = brookUnder(at.x, at.y);
    if (wet) return { x: wet.x, y: wet.y };
    if (level.kind[out.y] && level.kind[out.y][out.x] === KIND.water) return { x: Math.floor(at.x), y: Math.floor(at.y) };
    return out;
  }

  function clickWorld(sx, sy) {
    if (mode !== "play" || stunned()) return;
    const p = canvasPoint(sx, sy);
    // "Follow the gold arrow": new players click the arrow itself, which landed on whatever
    // roof was under it (often nothing walkable). The arrow and its label walk there.
    const guide = townGuidePlace();
    if (guide && guide.target) {
      const gb = guide.box;
      if (p.x >= gb.x - 6 && p.x <= gb.x + gb.w + 6 && p.y >= gb.y - 6 && p.y <= gb.y + gb.h + 6) {
        hold = false; // else holding the button re-aims at the tile under the arrow
        const gn = npcAt(guide.target.x, guide.target.y);
        if (gn && goToNpc(gn)) return;
        pendingTalk = null;
        pendingLoot = null;
        path = pathTo(guide.target.x, guide.target.y);
        hero.moving = path.length > 0;
        return;
      }
    }
    if (showMap) {
      const m = layoutMap();
      if (m) {
        const tx = Math.floor((p.x - m.ox) / m.cell);
        const ty = Math.floor((p.y - m.oy) / m.cell);
        if (tx >= 0 && ty >= 0 && tx < level.w && ty < level.h) {
          const n = npcAt(tx, ty) || signNpcAt(-1e4, -1e4, tx, ty);
          if (n && goToNpc(n)) return;
          pendingTalk = null;
          path = pathTo(tx, ty);
          hero.moving = path.length > 0;
        }
      }
      return;
    }
    if (miniMap) {
      const m = miniMap;
      if (p.x >= m.x0 && p.x <= m.x0 + m.size && p.y >= m.y0 && p.y <= m.y0 + m.size) {
        const i = Math.floor((p.x - m.x0) / m.cell);
        const j = Math.floor((p.y - m.y0) / m.cell);
        const tx = hero.x + i - m.range;
        const ty = hero.y + j - m.range;
        const n = npcAt(tx, ty) || signNpcAt(-1e4, -1e4, tx, ty);
        if (n && goToNpc(n)) return;
        pendingTalk = null;
        path = pathTo(tx, ty);
        hero.moving = path.length > 0;
        return;
      }
    }
    // A click on a person's drawn figure talks to them (the figure stands up over the tile
    // behind it, so the tile under the pointer is often not theirs).
    const fig = npcAtFigure(p.x, p.y);
    if (fig && goToNpc(fig)) return;
    const spot = tileUnder(sx, sy);
    const tx = spot.x;
    const ty = spot.y;
    const far = signNpcAt(p.x, p.y, tx, ty);
    if (far) hold = false; // else holding the button re-aims at the tile under the sign
    const n = npcAt(tx, ty) || far;
    if (n && goToNpc(n)) return;
    pendingTalk = null;
    const drop = groundAt(tx, ty);
    if (drop && (level.dlvl === 0 || (lit[ty] && lit[ty][tx]))) {
      pendingLoot = drop;
      if (drop.x === hero.x && drop.y === hero.y) {
        tryPickup();
        pendingLoot = null;
        return;
      }
      path = pathTo(drop.x, drop.y);
      hero.moving = path.length > 0;
      return;
    }
    pendingLoot = null;
    path = pathTo(tx, ty);
    hero.moving = path.length > 0;
  }

  function iso(x, y) {
    return { x: (x - y) * (TW / 2), y: (x + y) * (TH / 2) };
  }
  function screenToIso(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    const mx = (sx - rect.left) * (canvas.width / rect.width);
    const my = (sy - rect.top) * (canvas.height / rect.height);
    const px = (mx - canvas.width / 2) / zoom + cam.x;
    const py = (my - canvas.height / 2) / zoom + cam.y;
    return { x: (px / (TW / 2) + py / (TH / 2)) / 2, y: (py / (TH / 2) - px / (TW / 2)) / 2 };
  }

  function readySpell() {
    if (stunned()) return;
    if (mode !== "play") return;
    if (els.spell) els.spell.blur();
    if (casting) {
      casting = false;
      chant = "";
      spellGoal = "";
      els.spell.classList.remove("is-ready");
      return;
    }
    if ((hero && hero.dlvl === 0) || (level && level.dlvl === 0)) {
      toast(t("townCast"));
      sfx.blocked();
      return;
    }
    if (hero.mana < T.manaCostSimplify) { toast(t("noMana")); sfx.noMana(); return; }
    spellGoal = objWord("Simplify");
    casting = true;
    chant = "";
    typed = "";
    els.spell.classList.add("is-ready");
  }

  function spellTarget() {
    if (target && lit[target.y] && lit[target.y][target.x]) return target;
    let best = null;
    let bestD = 1e9;
    monsters.forEach(function (m) {
      if (!lit[m.y] || !lit[m.y][m.x]) return;
      const d = chebyshev(hero.x, hero.y, m.x, m.y);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    });
    return best;
  }

  function shortestTalk(mon) {
    const lines = (mon && mon.lines) || [];
    let best = [];
    let bestLen = Infinity;
    lines.forEach(function (raw) {
      const g = lineGoal(raw, hero.name);
      if (!g) return;
      if (g.length < bestLen) {
        bestLen = g.length;
        best = [raw];
      } else if (g.length === bestLen) best.push(raw);
    });
    if (!best.length) return null;
    return { raw: best[0], len: bestLen };
  }

  function castSimplify(mon) {
    if (!mon || hero.mana < T.manaCostSimplify) return;
    speakLine(spellGoal, "warrior");
    hero.mana -= T.manaCostSimplify;
    const short = shortestTalk(mon);
    if (short && (!mon.goal || short.len < mon.goal.length)) {
      mon.raw = short.raw;
      mon.goal = lineGoal(mon.raw, hero.name);
    }
    mon.typed = "";
    if (target === mon) typed = "";
    mon.swapLeft = mon.swap ? swapTime(mon) : 0;
    casting = false;
    chant = "";
    spellGoal = "";
    els.spell.classList.remove("is-ready");
    addFx("ring", mon.px, mon.py, "", { rgb: "147,197,253" });
    addFx("spell", mon.px, mon.py, "!");
    sfx.spell();
    save();
    refreshHud();
  }

  function nearestPrefix(ch) {
    const next = (typed + ch);
    if (picked && monsters.indexOf(picked) >= 0 && inReach(picked) && goalOk(picked, next)) return picked;
    let best = null;
    let bestKey = null;
    const adx = hero.aimDx || 0;
    const ady = hero.aimDy || 0;
    monsters.forEach(function (m) {
      if (!inReach(m)) return;
      if (!goalOk(m, next)) return;
      const cheb = chebyshev(hero.x, hero.y, m.x, m.y);
      const fdx = m.x - hero.x;
      const fdy = m.y - hero.y;
      // Prefer the tile ahead of the hero's last step (door-lineups: don't pick the one behind).
      const ahead = fdx * adx + fdy * ady;
      const d2 = (m.px - hero.px) * (m.px - hero.px) + (m.py - hero.py) * (m.py - hero.py);
      const key = [cheb, -ahead, d2];
      if (!bestKey || key[0] < bestKey[0] || (key[0] === bestKey[0] && (key[1] < bestKey[1] || (key[1] === bestKey[1] && key[2] < bestKey[2])))) {
        bestKey = key;
        best = m;
      }
    });
    return best;
  }

  // ] / [ choose an enemy in reach without typing its first letter, nearest first, and say its
  // line through the combat live region (for keyboard and screen-reader players).
  function cycleTarget(step) {
    const foes = monsters.filter(inReach).sort(function (a, b) {
      return chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y) || a.y - b.y || a.x - b.x;
    });
    // Town has no enemies: the keys do nothing there, quietly (a toast there read as an error).
    if (level && level.dlvl === 0) return;
    if (!foes.length) {
      srCombat(t("srNoReach"));
      toast(t("srNoReach"));
      return;
    }
    const cur = foes.indexOf(picked || target);
    const mon = foes[cur < 0 ? (step > 0 ? 0 : foes.length - 1) : (cur + step + foes.length) % foes.length];
    if (target) target.typed = "";
    if (objTarget) objTarget.typed = "";
    objTarget = null;
    typed = "";
    target = mon;
    picked = mon;
    lockOn(mon);
  }

  function toggleMap() {
    showMap = !showMap;
    if (hero) refreshHud();
  }

  function talkBack() {
    if (mode !== "talk") return false;
    if (shopView !== "menu") {
      shopView = "menu";
      fillTalk();
      return true;
    }
    mode = "play";
    shopView = "menu";
    if (els.talkBody) els.talkBody.hidden = false;
    showOverlay(null);
    refreshHud();
    return true;
  }

  function hideDragGhost() {
    if (els.drag) {
      els.drag.hidden = true;
      els.drag.innerHTML = "";
    }
  }

  function parkHeld() {
    if (!drag || !drag.hold) return true;
    if (!putInInv(drag.it)) {
      toast(t("full"));
      return false;
    }
    drag = null;
    hideDragGhost();
    save();
    refreshHud();
    return true;
  }

  function closeLeftPanel() {
    leftPanel = null;
    syncSheets();
    refreshHud();
  }

  function closeRightPanel() {
    if (rightPanel === "inv" && !parkHeld()) return false;
    rightPanel = null;
    syncSheets();
    refreshHud();
    return true;
  }

  function closePanels() {
    if (showMap) {
      showMap = false;
      return true;
    }
    if (mode === "talk") return talkBack();
    if (sheetsOpen()) {
      if (!clearSheets()) return true;
      showOverlay(null);
      refreshHud();
      return true;
    }
    return false;
  }

  // ---- Learning layer: phrasebook, hints, run summary, settings ----
  function newRun() {
    return { lines: 0, keys: 0, miss: 0, fresh: [], seen: {} };
  }
  function glossOf(raw) {
    const l = lang();
    if (isKanaLine(raw)) {
      // Studying Japanese: the meaning in the UI language (none when the UI is Japanese).
      const e = jaEntry(raw);
      if (!e || l === "jp") return "";
      return displayOf(l === "kr" ? e.kr : e.en, hero && hero.name);
    }
    if (l === "en") return "";
    return (GLOSS[raw] && GLOSS[raw][l]) || "";
  }
  // First wrong key at a tricky kana (ん before a vowel or y, ん before な-row, small っ, ー): explain it
  // once per visit. Fights and the tutorial.
  const kanaTipsShown = {};
  function kanaTip(o, typedText, ch) {
    if (!o || !isKanaLine(o.raw)) return;
    const key = ROMAJI.slipTip(lineOf(o.raw, hero.name), typedText, ch);
    if (!key || kanaTipsShown[key]) return;
    kanaTipsShown[key] = true;
    // The tutorial card covers the toast: it shows the tip in its own note instead.
    if (mode === "tutor") tutorTip = key;
    else toast(t(key));
  }
  // Where a wrong key landed: the letter index for English, the kana index for Japanese.
  function missPos(mon, typedText) {
    if (!isKanaLine(mon.raw)) return typedText.length;
    return ROMAJI.matchPrefix(lineOf(mon.raw, hero.name), typedText).doneKana.length;
  }
  function pbEntry(raw, talk) {
    if (!hero.phrasebook) hero.phrasebook = {};
    let e = hero.phrasebook[raw];
    if (!e) {
      e = { talk: talk, n: 0, keys: 0, miss: 0, pos: {}, ms: 0 };
      hero.phrasebook[raw] = e;
    }
    return e;
  }
  function accOf(e) {
    const total = (e.keys || 0) + (e.miss || 0);
    return total ? e.keys / total : 1;
  }
  function recordKey(mon, ok, pos) {
    const e = pbEntry(mon.raw, talkKey(mon));
    run.seen[mon.raw] = true;
    if (ok) {
      e.keys += 1;
      run.keys += 1;
      return;
    }
    e.miss += 1;
    run.miss += 1;
    e.pos[pos] = (e.pos[pos] || 0) + 1;
  }
  function recordLine(mon) {
    const e = pbEntry(mon.raw, talkKey(mon));
    if (!e.n) {
      run.fresh.push(mon.raw);
      if (KANA && KANA.goalTick) KANA.goalTick(); // a new line counts toward the daily goal
    }
    e.n += 1;
    if (mon.lineT) e.ms += Math.round(performance.now() - mon.lineT);
    run.lines += 1;
  }
  let srLastLock = null;
  function lockOn(mon) {
    if (!mon.lineT) mon.lineT = performance.now();
    // Said once per target: typing the first letter of one just chosen with ] does not repeat it.
    if (mon !== srLastLock) srCombat(t("srTarget", { name: srMonName(mon), line: srMonLine(mon) }));
    srLastLock = mon;
    if (voiceOnTarget && !(mon.type.boss && saysNow(mon))) speakMon(mon); // a boss may still be saying it
  }
  // Swap one later line of the family's act for a phrase the player keeps missing.
  function withWeakLine(script, n) {
    const lines = script.slice(0, n);
    const pb = (hero && hero.phrasebook) || {};
    let weak = null;
    let weakAcc = 0.9;
    script.slice(n).forEach(function (raw) {
      const e = pb[raw];
      if (e && e.miss && accOf(e) < weakAcc) {
        weak = raw;
        weakAcc = accOf(e);
      }
    });
    if (weak && Math.random() < 0.5) lines[lines.length - 1] = weak;
    return lines;
  }
  function weakest(list, count) {
    const pb = hero.phrasebook || {};
    return list
      .filter(function (raw) { return pb[raw] && pb[raw].miss; })
      .sort(function (a, b) { return accOf(pb[a]) - accOf(pb[b]); })
      .slice(0, count);
  }
  // Wrap the letters the player has missed in <mark>, mapping norm() indexes back onto the shown text.
  // shown: lineOf(raw) (kana lines keep their readings, which become furigana).
  function trickyHtml(shown, pos) {
    if (isKanaLine(shown)) return rubyHtml(shown, pos);

    const out = [];
    let ni = 0;
    let lastLetter = false;
    const rest = shown.toLowerCase();
    for (let i = 0; i < shown.length; i += 1) {
      const c = shown.charAt(i);
      const low = rest.charAt(i);
      if (/[a-z']/.test(low)) {
        const esc = c.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        out.push(pos && pos[ni] ? "<mark>" + esc + "</mark>" : esc);
        ni += 1;
        lastLetter = true;
      } else {
        if (lastLetter && /[a-z']/.test(rest.slice(i + 1))) ni += 1;
        lastLetter = false;
        out.push(c.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
      }
    }
    return out.join("");
  }
  // A kana line as HTML: kanji words get <ruby> furigana (when furiganaOn), and kana missed
  // (pos: display index -> count, as missPos records) are wrapped in <mark>.
  function rubyHtml(line, pos, noTap) {
    const esc = function (c) { return c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
    const marked = function (text, at) {
      return Array.from(text).map(function (c, i) {
        return pos && pos[at + i] ? "<mark>" + esc(c) + "</mark>" : esc(c);
      }).join("");
    };
    if (!ROMAJI || !isKanaLine(line)) return esc(String(line || ""));
    // noTap (the kanji card's own example): plain ruby, always with readings.
    const ruby = noTap ? isKanaLine(line) : furiganaOn(line);
    return ROMAJI.segments(line).map(function (g) {
      if (!g.reading) return marked(g.text, g.start);
      // A miss inside a kanji word is recorded at its start: mark the whole word.
      let miss = false;
      for (let i = g.start; i < g.end; i += 1) if (pos && pos[i]) miss = true;
      const base = miss ? "<mark>" + esc(g.text) + "</mark>" : esc(g.text);
      if (!ruby) return base;
      if (noTap) return "<ruby>" + base + "<rp>(</rp><rt>" + esc(g.reading) + "</rt><rp>)</rp></ruby>";
      return "<ruby class=\"hell-kanji-tap\" data-kanji=\"" + esc(g.text) + "[" + esc(g.reading) + "]\" tabindex=\"0\">" + base +
        "<rp>(</rp><rt>" + esc(g.reading) + "</rt><rp>)</rp></ruby>";
    }).join("");
  }
  function fillPhrasebook(box) {
    box.innerHTML = "";
    const pb = hero.phrasebook || {};
    const list = Object.keys(pb).filter(function (raw) {
      return (pb[raw].n || pb[raw].miss) && isKanaLine(raw) === isJa();
    });
    const lead = document.createElement("p");
    lead.className = "hell-shop-s";
    lead.textContent = list.length ? t("pbIntro") : t("pbEmpty");
    box.appendChild(lead);
    list.sort(function (a, b) { return accOf(pb[a]) - accOf(pb[b]) || pb[b].n - pb[a].n; });
    list.forEach(function (raw) {
      const e = pb[raw];
      const row = document.createElement("div");
      row.className = "hell-shop-row hell-pb-row";
      const info = document.createElement("div");
      const en = document.createElement("span");
      en.className = "hell-pb-en";
      en.innerHTML = trickyHtml(lineOf(raw, hero.name), e.pos);
      info.appendChild(en);
      const g = [romajiOf(raw), glossOf(raw)].filter(Boolean).join(" · ");
      if (g) {
        const gl = document.createElement("span");
        gl.className = "hell-pb-gloss";
        gl.textContent = g;
        info.appendChild(gl);
      }
      const meta = document.createElement("span");
      meta.className = "hell-pb-meta" + (accOf(e) < 0.9 ? " is-weak" : "");
      meta.textContent = t("pbAcc", { n: Math.round(accOf(e) * 100) }) + " · " + t("pbTimes", { n: e.n });
      info.appendChild(meta);
      const play = document.createElement("button");
      play.type = "button";
      play.className = "quiz-btn hell-pb-play";
      play.textContent = "▶";
      play.setAttribute("aria-label", t("pbListen") + ariaColon() + displayOf(raw, hero.name));
      play.addEventListener("click", function () {
        unlockAudio();
        speakLine(raw, e.talk || "zombie");
      });
      // Practise: type the line here with the game's matcher (green as you go, slip tips on a miss).
      const prac = document.createElement("button");
      prac.type = "button";
      prac.className = "quiz-btn hell-pb-prac";
      prac.textContent = t("pbPractise");
      prac.setAttribute("aria-pressed", "false");
      prac.setAttribute("aria-label", t("pbPractise") + ariaColon() + displayOf(raw, hero.name));
      // Focus stays on the button (keyboard users keep their place; letters go to the line, and
      // Enter on it stops), rather than dropping to the page.
      prac.addEventListener("click", function () {
        startPbPractice(raw, info, prac);
      });
      const btns = document.createElement("div");
      btns.className = "hell-pb-btns";
      btns.appendChild(play);
      btns.appendChild(prac);
      row.appendChild(info);
      row.appendChild(btns);
      box.appendChild(row);
    });    if (isJa()) fillKanjiList(box);
  }
  // Phrasebook practice: one line at a time, typed while the inn's phrasebook is open. Keys go to
  // the practice line only (a capture listener ahead of the game's own key handler).
  // Practice is a safe retry: it does not touch the line's accuracy, times typed, tricky spots or
  // kanji stages. Those measure typing in a fight, and a weak line should stay marked weak
  // (red, sorted first) until it goes well there.
  let pbPractice = null;
  function escPb(x) {
    return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function stopPbPractice() {
    if (!pbPractice) return;
    if (pbPractice.el.parentNode) pbPractice.el.parentNode.removeChild(pbPractice.el);
    pbPractice.btn.textContent = t("pbPractise");
    pbPractice.btn.classList.remove("is-on");
    pbPractice.btn.setAttribute("aria-pressed", "false");
    pbPractice = null;
  }
  function startPbPractice(raw, info, btn) {
    const same = pbPractice && pbPractice.raw === raw;
    stopPbPractice();
    if (same) return;
    const el = document.createElement("div");
    el.className = "hell-pb-practice";
    // The line redraws on every key; the note under it (help, a slip tip, "done") is a separate,
    // lasting status node so a screen reader reads that change and not the whole line each key.
    const body = document.createElement("span");
    body.className = "hell-pb-pbody";
    const note = document.createElement("span");
    note.className = "hell-pb-pnote";
    note.setAttribute("role", "status");
    el.appendChild(body);
    el.appendChild(note);
    info.appendChild(el);
    btn.textContent = t("pbStop");
    btn.classList.add("is-on");
    btn.setAttribute("aria-pressed", "true");
    pbPractice = { raw: raw, typed: "", el: el, body: body, note: note, btn: btn, tip: "", miss: false, done: false };
    drawPbPractice();
  }
  function drawPbPractice() {
    const P = pbPractice;
    if (!P) return;
    const kana = isKanaLine(P.raw);
    let line;
    if (kana) {
      const sp = kanaSplit(lineOf(P.raw, hero.name), P.typed);
      line = "<span class=\"is-done\">" + escPb(sp.done) + "</span><span class=\"is-pending\">" + escPb(sp.pending) + "</span>" +
        "<span class=\"is-next" + (P.miss ? " is-miss" : "") + "\">" + escPb(sp.next) + "</span>" + escPb(sp.rest);
    } else {
      const shown = displayOf(P.raw, hero.name);
      const pre = displayPrefix(shown, P.typed);
      line = "<span class=\"is-done\">" + escPb(pre) + "</span>" + escPb(shown.slice(pre.length));
    }
    let html = "<span class=\"hell-pb-pline\">" + line + "</span>";
    const romaji = kana ? romajiOf(P.raw) : "";
    if (romaji) {
      const done = P.typed ? romajiDoneIn(romaji, P.raw, P.typed) : "";
      const ok = done && romaji.indexOf(done) === 0;
      html += "<span class=\"hell-pb-proma\"><span class=\"is-done\">" + escPb(ok ? done : "") + "</span>" + escPb(ok ? romaji.slice(done.length) : romaji) + "</span>";
    }
    P.body.innerHTML = html;
    const note = P.done ? t("pbPracDone") : P.tip || t("pbPracHelp");
    if (P.note.textContent !== note) P.note.textContent = note;
  }
  window.addEventListener("keydown", function (e) {
    const P = pbPractice;
    if (!P) return;
    // The phrasebook closed (or was rebuilt): the keys belong to the game again.
    if (!P.el.isConnected || !P.el.offsetParent) { stopPbPractice(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      const btn = P.btn;
      stopPbPractice();
      if (btn.isConnected) btn.focus();
      return;
    }
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const kana = isKanaLine(P.raw);
    const o = { raw: P.raw, goal: lineGoal(P.raw, hero.name) };
    // A Japanese IME left on: full-width letters fold to plain ones (as in the game and the kana
    // school); kana or a composing key ("Process") types nothing and shows the IME tip in the row.
    let k = e.key;
    if (k && k.length === 1) {
      const c = k.charCodeAt(0);
      if ((c >= 0xff21 && c <= 0xff3a) || (c >= 0xff41 && c <= 0xff5a)) k = String.fromCharCode(c - 0xfee0);
      else if (k === "－" || k === "ー") k = "-";
      else if (k === "　") k = " ";
    }
    if (k === "Process" || (k && k.length === 1 && /[ぁ-ヺ]/.test(k))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      P.tip = t("tipIme");
      drawPbPractice();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      e.stopImmediatePropagation();
      P.typed = P.typed.slice(0, -1);
      P.done = false;
      P.miss = false;
      drawPbPractice();
      return;
    }
    if (k.length !== 1 || !/[a-zA-Z' -]/.test(k)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (P.done) {
      // Done: the next letter starts the line again.
      P.typed = "";
      P.done = false;
      P.tip = "";
    }
    let ch = k.toLowerCase();
    if (kana && ch === " ") return;
    if (!kana && ch === "-") ch = " ";
    const next = P.typed + ch;
    if (!goalOk(o, next)) {
      sfx.miss();
      P.miss = true;
      const key = kana ? ROMAJI.slipTip(lineOf(P.raw, hero.name), P.typed, ch) : "";
      if (key) P.tip = t(key);
      drawPbPractice();
      return;
    }
    P.typed = next;
    P.miss = false;
    if (goalDone(o, next)) P.done = true;
    drawPbPractice();
  }, true);

  // The kanji words met so far (study=ja): reading, meaning and how far the furigana has faded.
  function fillKanjiList(box) {
    const met = (DATA_JA && DATA_JA.kanji || []).filter(function (k) {
      const r = hero.kanji && hero.kanji[k.word + "[" + k.reading + "]"];
      return r && (r.met || r.ok || r.miss);
    });
    if (!met.length) return;
    const head = document.createElement("p");
    head.className = "hell-sum-head";
    head.textContent = t("kanjiMetHead");
    box.appendChild(head);
    const stageName = [t("kanjiFull"), t("kanjiFaded"), t("kanjiHidden")];
    const ul = document.createElement("ul");
    ul.className = "hell-kanji-list";
    met.forEach(function (k) {
      const key = k.word + "[" + k.reading + "]";
      const r = hero.kanji[key];
      const li = document.createElement("li");
      const w = document.createElement("span");
      w.className = "hell-kanji-word";
      w.innerHTML = "<ruby>" + k.word.replace(/</g, "&lt;") + "<rt>" + k.reading.replace(/</g, "&lt;") + "</rt></ruby>";
      li.appendChild(w);
      const mean = lang() === "kr" ? k.kr || k.en : lang() === "jp" ? "" : k.en;
      const info = document.createElement("span");
      info.className = "hell-pb-meta";
      info.textContent = [mean, stageName[kanjiStage(key)] + " (" + (r.ok || 0) + ")"].filter(Boolean).join(" · ");
      li.appendChild(info);
      ul.appendChild(li);
    });
    box.appendChild(ul);
  }
  function fillSummary(box, head) {
    if (!box) return;
    box.innerHTML = "";
    box.hidden = !run.lines;
    if (!run.lines) return;
    if (head) {
      const h = document.createElement("p");
      h.className = "hell-sum-head";
      h.textContent = head;
      box.appendChild(h);
    }
    const total = run.keys + run.miss;
    const acc = total ? Math.round((run.keys / total) * 100) : 100;
    const stats = document.createElement("p");
    stats.className = "hell-sum-stats";
    // Each stat keeps its label and number together: "New phrases:" ended a line with its
    // number alone on the next (death card, summary).
    [t("sumLines", { n: run.lines }), t("sumAcc", { n: acc }), t("sumNew", { n: run.fresh.length })].forEach(function (part, i) {
      if (i) stats.appendChild(document.createTextNode(" · "));
      const seg = document.createElement("span");
      seg.className = "hell-sum-stat";
      seg.textContent = part;
      stats.appendChild(seg);
    });
    box.appendChild(stats);
    const review = weakest(Object.keys(run.seen), 3);
    if (review.length) {
      const head = document.createElement("p");
      head.className = "hell-sum-head";
      head.textContent = t("sumReview");
      box.appendChild(head);
      const ul = document.createElement("ul");
      ul.className = "hell-sum-list";
      review.forEach(function (raw) {
        const li = document.createElement("li");
        const text = document.createElement("div");
        text.innerHTML = trickyHtml(lineOf(raw, hero.name), hero.phrasebook[raw].pos);
        const g = [romajiOf(raw), glossOf(raw)].filter(Boolean).join(" · ");
        if (g) {
          const gl = document.createElement("span");
          gl.className = "hell-pb-gloss";
          gl.textContent = g;
          text.appendChild(gl);
        }
        li.appendChild(text);
        // Hear the phrase again right here, as in the inn's phrasebook.
        const play = document.createElement("button");
        play.type = "button";
        play.className = "quiz-btn hell-pb-play";
        play.textContent = "▶";
        play.setAttribute("aria-label", t("pbListen") + ariaColon() + displayOf(raw, hero.name));
        play.addEventListener("click", function () {
          unlockAudio();
          speakLine(raw, hero.phrasebook[raw].talk || "zombie");
        });
        li.appendChild(play);
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    const more = document.createElement("p");
    more.className = "hell-how";
    more.textContent = t("sumMore");
    box.appendChild(more);
  }
  function showSummary() {
    mode = "summary";
    hold = false;
    showOverlay("summary");
    fillSummary(els.summary.querySelector(".hell-summary"));
  }
  function closeSummary() {
    mode = "play";
    showOverlay(null);
    refreshHud();
  }
  function pauseGame() {
    if (mode !== "play") return;
    settingHelpOpen = "";
    fillSettings(); // the volume may have changed outside the card
    mode = "pause";
    hold = false;
    askLeave(false);
    showOverlay("pause");
  }
  function resumeGame() {
    if (mode !== "pause") return;
    askLeave(false);
    mode = "play";
    showOverlay(null);
    refreshHud();
  }
  // Pause > Back to main menu: write the save, leave a room cleanly, then load the page afresh on
  // the title card (no level, run, panel, module or music state can follow into the next save:
  // a reload resets all of it). The town goes straight back; the dungeon or a room asks once.
  function leaveAsked() {
    const box = document.getElementById("pause-leave");
    return !!box && !box.hidden;
  }
  function askLeave(on) {
    const box = document.getElementById("pause-leave");
    const acts = document.getElementById("pause-actions");
    if (!box) return;
    box.hidden = !on;
    if (acts) acts.hidden = !!on;
    if (on) {
      document.getElementById("pause-leave-text").textContent = t("menuLeaveAsk");
      const stay = document.getElementById("btn-leave-stay");
      try { stay.focus({ preventScroll: false }); } catch (err) { /* ignore */ }
    }
  }
  function backToMenu(confirmed) {
    if (mode !== "pause") return;
    const MPm = window.LANGUAGE_HELL_KANA_MP;
    const kanaRoom = !!(MPm && MPm.state && MPm.state() !== "off");
    const festRoom = !!(FEST && FEST.inRoom && FEST.inRoom());
    if (!confirmed && (kanaRoom || festRoom || (hero && hero.dlvl > 0))) {
      askLeave(true);
      return;
    }
    save();
    try {
      if (kanaRoom && MPm.leave) MPm.leave();
      if (festRoom && FEST.net && FEST.net.leave) FEST.net.leave();
    } catch (err) { /* the reload drops the link anyway */ }
    stopAmbient(0.2);
    mode = "title";
    try { sessionStorage.setItem("rjca-language-hell-menu", "1"); } catch (err) { /* ignore */ }
    // Only the menu language stays in the address (a ?kana=1 or ?games=1 would open them again).
    const q = new URLSearchParams(window.location.search);
    const keep = q.get("lang") ? "?lang=" + encodeURIComponent(q.get("lang")) : "";
    window.location.replace(window.location.pathname + keep);
  }
  // --- Settings: one row each (icon, name, "?", choices), in groups --------------------
  const SET_ICON = {
    hints: '<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8 9h8M8 12.5h5"/>',
    romaji: '<path d="M4 18L8.5 6 13 18M5.6 14h5.8"/><circle cx="17.3" cy="15" r="3"/><path d="M20.3 12v6"/>',
    furigana: '<path d="M5 11h14M12 9v12M8 21c3-2 4-5 4-8 1 4 3 6 5 8"/><path d="M9 4h.01M12 4h.01M15 4h.01"/>',
    volume: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"/>',
    voice: '<path d="M8.5 21c0-3-2.5-4-2.5-8a6 6 0 0 1 12 0c0 3-3 3.5-3 6a2.5 2.5 0 0 1-3 2"/><path d="M9.5 13a2.5 2.5 0 0 1 5 0c0 1.5-2 1.5-2 3"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    course: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
    calm: '<path d="M4 15c0-5 3-8 7-8s6 3 6 8zM17 12c2 0 3.5-1 3.5-2.5M6 15v3M14.5 15v3"/>',
    speak: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'
  };
  let settingHelpOpen = ""; // the row whose one-line explanation is shown
  let settingSeq = 0;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // The lists are built anew after every change: focus goes back to the same setting's choice.
  function settingChanged(box, id, sel) {
    fillSettings();
    const again = box.querySelector('[data-set="' + id + '"] ' + sel);
    if (again) again.focus({ preventScroll: true });
  }
  // o: { id, name, help, note } and one of on/flip (a switch), opts/value/pick (side by side, or a
  // list when long), range. note: shown for as long as it applies.
  function settingRow(box, o) {
    const row = el("div", "hell-set");
    row.setAttribute("data-set", o.id);
    const base = "hell-set-" + (settingSeq += 1);
    const ico = el("span", "hell-set-ico");
    ico.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SET_ICON[o.id] + "</svg>";
    const name = el("span", "hell-set-name", o.name);
    name.id = base + "-n";
    const open = settingHelpOpen === o.id;
    const q = el("button", "hell-set-q", "?");
    q.type = "button";
    q.setAttribute("aria-label", t("setWhat", { name: o.name }));
    q.setAttribute("aria-expanded", open ? "true" : "false");
    q.addEventListener("click", function () {
      settingHelpOpen = open ? "" : o.id;
      settingChanged(box, o.id, ".hell-set-q");
    });
    let ctl;
    if (o.flip) {
      ctl = el("button", "hell-switch");
      ctl.type = "button";
      ctl.setAttribute("role", "switch");
      ctl.setAttribute("aria-checked", o.on ? "true" : "false");
      ctl.addEventListener("click", function () {
        o.flip();
        settingChanged(box, o.id, ".hell-switch");
      });
    } else if (o.range) {
      ctl = el("input", "hell-set-range");
      ctl.type = "range";
      ctl.min = "0";
      ctl.max = "100";
      ctl.value = String(muted ? 0 : Math.round(soundVol * 100));
      ctl.addEventListener("input", function () {
        unlockAudio();
        const v = parseInt(ctl.value, 10) / 100;
        setSoundVol(v);
        if (muted && v > 0.001) setMute(false);
      });
    } else if (o.list || o.opts.length > 4) {
      ctl = el("select", "hell-set-list");
      o.opts.forEach(function (v) {
        const op = el("option", "", v[1]);
        op.value = v[0];
        op.selected = v[0] === o.value;
        ctl.appendChild(op);
      });
      ctl.addEventListener("change", function () {
        o.pick(ctl.value);
        settingChanged(box, o.id, "select");
      });
    } else ctl = settingSeg(o.opts, o.value, function (v) {
      o.pick(v);
      settingChanged(box, o.id, '[aria-checked="true"]');
    });
    ctl.setAttribute("aria-labelledby", name.id);
    row.appendChild(ico);
    row.appendChild(name);
    row.appendChild(q);
    row.appendChild(ctl);
    const said = [open ? o.help : "", o.note || ""].filter(Boolean).join(" ");
    if (said) {
      const p = el("p", "hell-set-help", said);
      p.id = base + "-h";
      ctl.setAttribute("aria-describedby", p.id);
      row.appendChild(p);
    }
    return row;
  }
  // Choices side by side: one stop for Tab, the arrow keys choose.
  function settingSeg(opts, value, pick) {
    const seg = el("div", "hell-seg");
    seg.setAttribute("role", "radiogroup");
    opts.forEach(function (v, i) {
      const b = el("button", "", v[1]);
      b.type = "button";
      const on = v[0] === value;
      if (v[2]) b.lang = v[2];
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      b.addEventListener("click", function () { pick(v[0]); });
      b.addEventListener("keydown", function (e) {
        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        pick(opts[(i + d + opts.length) % opts.length][0]);
      });
      seg.appendChild(b);
    });
    return seg;
  }
  // Death screen: offer Calm mode to players who are not using it yet.
  function fillCalmHint() {
    const box = els.dead.querySelector(".hell-calm-hint");
    if (!box) return;
    box.hidden = calm;
    box.querySelector("p").textContent = t("calmHint");
    document.getElementById("btn-calm").textContent = t("calmOn");
  }
  function storeSetting(key, value) {
    try { localStorage.setItem(key, value); } catch (err) { /* ignore */ }
  }
  function fillSettings() {
    const auto = [["auto", t("romajiAuto")], ["always", t("hintAlways")], ["off", t("hintOff")]];
    document.querySelectorAll(".hell-settings").forEach(function (box) {
      const fold = box.parentElement && box.parentElement.tagName === "DETAILS" ? box.parentElement : null;
      if (fold) fold.querySelector("summary").textContent = t("settings");
      const read = [];
      const sound = [];
      const play = [];
      // Meaning hints exist only in a language other than the one studied: none for the en UI
      // studying English, none for the jp UI studying Japanese (glossOf returns "" there).
      if (isJa() ? lang() !== "jp" : lang() !== "en") {
        read.push({ id: "hints", name: t("setMeaning"), help: t("hintsHelp"), value: hintMode,
          opts: [["always", t("hintAlways")], ["after", t("setAfter")], ["off", t("hintOff")]],
          pick: function (v) { hintMode = v; storeSetting(HINT_KEY, v); } });
      }
      if (isJa()) {
        read.push({ id: "romaji", name: t("setRomaji"), help: t("romajiHelp"), value: romajiMode, opts: auto,
          pick: function (v) { romajiMode = v; storeSetting(ROMAJI_HINT_KEY, v === "off" ? "0" : v); } });
        read.push({ id: "furigana", name: t("furiganaLabel"), help: t("furiganaHelp"), value: furiganaMode, opts: auto,
          pick: function (v) { furiganaMode = v; storeSetting(FURIGANA_KEY, v); } });
      }
      // Learn Japanese: by lesson of the course; Learn English: by scene, with its name.
      play.push({ id: "course", name: t("courseLabel"), help: t(isJa() ? "courseHelpJa" : "courseHelp"), value: String(courseLesson()), list: true,
        opts: sceneSet().lesson.map(function (n, i) { return [String(i), !i ? t("courseOff") : isJa() ? t("courseLesson", { n: i }) : sceneName(n)]; }),
        pick: function (v) { storeSetting(courseKey(), v); noteScene(); } });
      sound.push({ id: "volume", name: t("setVolume"), help: t("setVolumeHelp"), range: true });
      sound.push({ id: "voice", name: t("voiceLabel"), help: t("voiceHelp"), on: voiceOnTarget,
        flip: function () { voiceOnTarget = !voiceOnTarget; storeSetting(VOICE_KEY, voiceOnTarget ? "1" : "0"); } });
      // Mini-game music: Default (Island Errand, Lantern Hop at the festival), Mix it up (a new
      // track each visit), one track everywhere, or Off.
      sound.push({ id: "music", name: t("setMusic"), help: t("musicHelp"), value: musicChoice,
        opts: MUSIC_CHOICES.map(function (v) { return [v, musicChoiceLabel(v)]; }), pick: setMusicChoice });
      play.push({ id: "calm", name: t("calmLabel"), help: t("calmHelp"), on: calm,
        flip: function () { calm = !calm; storeSetting(CALM_KEY, calm ? "1" : "0"); } });
      // Speak mode in Japanese needs language-hell-speak-ja.js.
      if (SPEAK && !speakUnavailable()) {
        const opts = [["off", t("off")], ["hold", t("setHold")]];
        if (speakHands || (SPEAK.canHandsFree && SPEAK.canHandsFree())) opts.push(["hands", t("speakHands")]);
        // Where the voice goes is said for as long as the mode is on, not only behind the "?".
        play.push({ id: "speak", name: t("speakLabel"), help: t("speakHelp"), note: speakOn ? t(speakHands ? "speakPrivacyHands" : "speakPrivacy") : "",
          value: !speakOn ? "off" : speakHands ? "hands" : "hold", opts: opts,
          pick: function (v) { setSpeak(v !== "off", v === "hands"); } });
      }
      box.innerHTML = "";
      [["setRead", read], ["setSound", sound], ["setPlay", play]].forEach(function (g) {
        if (!g[1].length) return;
        const sec = el("div", "hell-set-group");
        const head = el("p", "hell-settings-head", t(g[0]));
        head.id = "hell-set-" + (settingSeq += 1);
        sec.setAttribute("role", "group");
        sec.setAttribute("aria-labelledby", head.id);
        sec.appendChild(head);
        g[1].forEach(function (o) { sec.appendChild(settingRow(box, o)); });
        box.appendChild(sec);
      });
    });
  }

  // --- First steps in the town ---------------------------------------------------
  // Shown, not told: a new hero walks to a dark lantern (footprints, a tapping hand, the arrow
  // keys), lights it by typing one short word, and the light then shows the way to the first place
  // to go. Nothing here stops the player from walking anywhere, and the skip button ends it.
  // lamp: its tile. way: tiles from the hero to the lamp or the goal. lit: when it was lit (ms).
  let guide = null;
  const GUIDE_WORD = { ja: { raw: "ひ", keys: "hi" }, en: { raw: "Light", keys: "light" } };
  function guideWord() {
    return GUIDE_WORD[isJa() ? "ja" : "en"];
  }
  // The study's school while a new hero should go there first, or null.
  function schoolGuide() {
    if (WORDS && !isJa()) return WORDS.guide(level);
    return KANA ? KANA.guide(level) : null;
  }
  // The first place to go: the kana school until its hiragana are known (English: the word school
  // until one lesson is learned), else the cathedral.
  function guideGoal() {
    const school = schoolGuide();
    return school || (level.down ? { x: level.down.x, y: level.down.y, label: t("cathedral") } : null);
  }
  function startGuide() {
    const goal = guideGoal();
    if (!goal || !level || level.dlvl !== 0) return;
    // On the square, a few steps off and in sight on a phone too, with room before it to stand.
    const free = function (x, y) {
      return tileWalkable(x, y, false) && !unitBlocked(x, y) && !treeAt(x, y) &&
        !level.npcs.some(function (n) { return chebyshev(n.x, n.y, x, y) <= 1; });
    };
    let lamp = null;
    [[2, 2], [2, 1], [1, 2], [3, 1], [1, 3], [2, 0], [0, 2], [-2, 0], [0, -2]].forEach(function (d) {
      const x = hero.x + d[0];
      const y = hero.y + d[1];
      if (!lamp && free(x, y) && free(x + 1, y)) lamp = { x: x, y: y };
    });
    const none = { x: -9, y: -9 };
    guide = { step: lamp ? "walk" : "go", lamp: lamp || none, stand: lamp ? { x: lamp.x + 1, y: lamp.y } : none, goal: goal, typed: "", lit: 0, way: [], at: "" };
    refreshHud();
    announce(t(coarsePointer() ? "guideWalkTouch" : "guideWalk"));
    speakLine(townGreeting("chroniclerTalk").speak, "chronicler");
  }
  // Straight there over the open square, a step every tile or so.
  function straightTo(to) {
    const dx = to.x - hero.x;
    const dy = to.y - hero.y;
    const n = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / 0.8));
    const out = [];
    for (let i = 1; i <= n; i += 1) out.push({ x: hero.x + (dx * i) / n, y: hero.y + (dy * i) / n });
    return out;
  }
  // The way there by the roads and bridges where it can (grass counts three times), as tiles.
  function roadTo(tx, ty) {
    const w = level.w;
    const end = ty * w + tx;
    const cost = {};
    const from = {};
    const queue = [[hero.y * w + hero.x]];
    cost[queue[0][0]] = 0;
    for (let c = 0; c < queue.length && cost[end] === undefined; c += 1) {
      (queue[c] || []).forEach(function (k) {
        if (cost[k] !== c) return;
        [1, -1, w, -w].forEach(function (d) {
          const n = k + d;
          const x = n % w;
          const y = Math.floor(n / w);
          if (y < 0 || y >= level.h || (n !== end && (!tileWalkable(x, y, false) || unitBlocked(x, y) || treeAt(x, y)))) return;
          const to = c + (level.kind[y][x] === KIND.grass ? 3 : 1);
          // Two ways as short: take turns, so the way runs slantwise and not round a corner.
          if (cost[n] === to && (x + y) % 2) from[n] = k;
          if (cost[n] !== undefined && cost[n] <= to) return;
          cost[n] = to;
          from[n] = k;
          (queue[to] = queue[to] || []).push(n);
        });
      });
    }
    const out = [];
    for (let k = end; from[k] !== undefined; k = from[k]) out.unshift({ x: k % w, y: Math.floor(k / w) });
    return out;
  }
  // A house in front hides this tile.
  function behindHouse(x, y) {
    return level.buildings.some(function (b) {
      for (let k = 1; k <= 2; k += 1) {
        if (x + k >= b.x && x + k < b.x + b.w && y + k >= b.y && y + k < b.y + b.h) return true;
      }
      return false;
    });
  }
  // "I know ..." pressed by mistake: the school is closed again with nothing learned, and the way
  // there is shown as before.
  let guideKept = null;
  function guideKnown() {
    const k = hero.kana || {};
    return Object.keys(k.p || {}).length + Object.keys((k.en && k.en.sch && k.en.sch.p) || {}).length;
  }
  function resumeGuide() {
    const kept = guideKept;
    guideKept = null;
    if (!kept || guide || !level || level.dlvl !== 0 || guideKnown() !== kept.known || !guideGoal()) return;
    guide = kept.guide;
    guide.goal = guideGoal();
    guide.barStep = "";
  }
  function endGuide() {
    if (!guide) return;
    guide = null;
    hero.tutorialDone = true;
    save();
    refreshHud();
  }
  function guideTick() {
    if (mode !== "play" || !level || level.dlvl !== 0) return;
    const far = chebyshev(hero.x, hero.y, guide.stand.x, guide.stand.y);
    if (guide.step === "walk" && far <= 1) {
      guide.step = "word";
      sfx.talkOpen();
      fillGuide();
      announce(t("guideType", { w: guideWord().raw, k: guideWord().keys.toUpperCase().split("").join(" ") }));
    } else if (guide.step === "word" && !guide.lit && far > 4) {
      guide.step = "walk";
      guide.typed = "";
      fillGuide();
    } else if (guide.step === "walk" && far > 12) {
      // Off on their own: point at the place itself.
      guide.step = "go";
      fillGuide();
    } else if (guide.step === "word" && guide.lit && performance.now() - guide.lit > 1100) {
      guide.step = "go";
      fillGuide();
      announce(t("guideNext", { place: guide.goal.label }));
    }
    const to = guide.step === "go" ? guide.goal : guide.stand;
    const at = hero.x + "," + hero.y + guide.step;
    if (guide.at !== at) {
      guide.at = at;
      guide.way = guide.step === "word" ? [] : guide.step === "go" ? roadTo(to.x, to.y) : straightTo(to);
    }
    placeGuide();
  }
  // A letter for the lantern's word. Only while it asks: true when the key was used here.
  function guideKey(e) {
    if (!guide || guide.step !== "word" || guide.lit || e.key.length !== 1 || !/[a-zA-Z]/.test(e.key)) return false;
    e.preventDefault();
    guideType(e.key.toLowerCase());
    return true;
  }
  function guideType(ch) {
    if (!guide || guide.step !== "word" || guide.lit) return;
    const keys = guideWord().keys;
    const box = document.getElementById("hell-guide");
    if (ch !== keys.charAt(guide.typed.length)) {
      sfx.miss();
      box.classList.remove("is-miss");
      void box.offsetWidth;
      box.classList.add("is-miss");
      return;
    }
    guide.typed += ch;
    lastLetterAt = performance.now();
    sfx.type();
    if (guide.typed === keys) {
      guide.lit = performance.now();
      hero.tutorialDone = true;
      save();
      sfx.kill();
      if (isJa() && KANA) playUrl(KANA.soundUrl(guideWord().raw));
      else speakLine(guideWord().raw, "warrior");
      // The phone keyboard goes away: the way on is walked.
      if (els.typeIn && document.activeElement === els.typeIn) setTimeout(function () { els.typeIn.blur(); }, 0);
      announce(t("guideLit"));
    }
    fillGuide();
  }
  // Walk the shown way for the player (keyboard and screen reader).
  function guideWalk() {
    if (!guide || mode !== "play") return;
    if (guide.step === "go") {
      const npc = npcAt(guide.goal.x, guide.goal.y);
      if (npc) {
        goToNpc(npc);
        return;
      }
    }
    const to = guide.step === "go" ? guide.goal : guide.stand;
    path = pathTo(to.x, to.y);
    hero.moving = path.length > 0;
  }
  function fillGuide() {
    const box = document.getElementById("hell-guide");
    const bar = document.getElementById("hell-guide-bar");
    bar.hidden = !guide;
    const ask = !!guide && guide.step === "word";
    if (box.hidden === ask) box.hidden = !ask;
    els.typeBtn.classList.toggle("is-asked", ask && !guide.lit);
    if (!guide) return;
    const walk = document.getElementById("hell-guide-walk");
    walk.textContent = t("guideWalkBtn", { place: guide.step === "go" ? guide.goal.label : t("guideLamp") });
    walk.hidden = ask;
    const know = document.getElementById("hell-guide-know");
    know.hidden = !(guide.step === "go" && (isJa() ? KANA && KANA.guide(level) : WORDS && WORDS.guide(level)));
    know.textContent = t(isJa() ? "guideKnow" : "guideKnowEn");
    const skip = document.getElementById("hell-guide-skip");
    skip.setAttribute("aria-label", t("guideSkip"));
    skip.title = t("guideSkip");
    if (!ask) return;
    const w = guideWord();
    box.classList.toggle("is-lit", !!guide.lit);
    box.setAttribute("aria-label", t("guideType", { w: w.raw, k: w.keys.toUpperCase() }));
    const raw = document.getElementById("hell-guide-raw");
    raw.lang = isJa() ? "ja" : "en";
    raw.textContent = "";
    // English fills letter by letter; one kana fills when it is whole.
    const n = isJa() ? (guide.lit ? 1 : 0) : guide.typed.length;
    const d = document.createElement("span");
    d.className = "is-done";
    d.textContent = w.raw.slice(0, n);
    raw.appendChild(d);
    raw.appendChild(document.createTextNode(w.raw.slice(n)));
    const keys = document.getElementById("hell-guide-keys");
    while (keys.children.length > w.keys.length) keys.lastChild.remove();
    w.keys.split("").forEach(function (k, i) {
      let b = keys.children[i];
      if (!b) {
        b = document.createElement("button");
        b.type = "button";
        b.addEventListener("click", function () {
          unlockAudio();
          guideType(b.getAttribute("data-key"));
        });
        keys.appendChild(b);
      }
      b.setAttribute("data-key", k);
      b.textContent = k.toUpperCase();
      b.className = "hell-cap" + (i < guide.typed.length ? " is-done" : i === guide.typed.length ? " is-next" : "");
    });
    placeGuide();
  }
  // Where something in the town is on the stage, in page pixels from its corner: from "left" to
  // "right" of the tile's middle and from "up" over it to "down" under it (the town's own units).
  function stageBox(rect, x, y, left, up, right, down) {
    const k = zoom * (rect.width / canvas.width);
    const p = iso(x, y);
    const at = { x: rect.width / 2 + (p.x - cam.x) * k, y: rect.height / 2 + (p.y - cam.y) * k };
    return { l: at.x - left * k, t: at.y - up * k, r: at.x + right * k, b: at.y + down * k };
  }
  function boxesMeet(a, b, room) {
    return a.l < b.r + room && a.r > b.l - room && a.t < b.b + room && a.b > b.t - room;
  }
  // The hero, the lantern and the place shown now: what the guide's own buttons must never cover.
  function guideKeepsFree(rect) {
    const out = [stageBox(rect, hero.px, hero.py, 24, 58, 24, 26)];
    if (guide.step === "go") out.push(stageBox(rect, guide.goal.x, guide.goal.y, 36, 62, 36, 36));
    else {
      out.push(stageBox(rect, guide.lamp.x, guide.lamp.y, 14, 62, 30, 24));
      if (guide.step === "walk") out.push(stageBox(rect, guide.stand.x, guide.stand.y, 36, 10, 36, 48));
    }
    return out;
  }
  // The word stands over the lantern, inside what is seen of the stage (a phone's keyboard covers
  // the lower half). Where there is no height for that (a phone held sideways), beside it.
  function placeGuide() {
    const box = document.getElementById("hell-guide");
    if (!guide) return;
    const rect = canvas.getBoundingClientRect();
    const free = guideKeepsFree(rect);
    let word = null;
    if (!box.hidden) {
      const lamp = stageBox(rect, guide.lamp.x, guide.lamp.y, 0, 62, 0, 0);
      const vv = window.visualViewport;
      const low = Math.min(rect.height, (vv ? vv.offsetTop + vv.height : window.innerHeight) - rect.top);
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const at = function (x, y) {
        const l = Math.max(8, Math.min(rect.width - w - 8, x));
        const t0 = Math.max(48, Math.min(low - h - 8, y));
        return { l: l, t: t0, r: l + w, b: t0 + h };
      };
      const l = Math.min.apply(null, free.map(function (f) { return f.l; }));
      const r = Math.max.apply(null, free.map(function (f) { return f.r; }));
      const places = [at(lamp.l - w / 2, lamp.t - h), at(l - w - 10, lamp.t - h / 2), at(r + 10, lamp.t - h / 2)];
      word = places.filter(function (q) { return !free.some(function (f) { return boxesMeet(q, f, -4); }); })[0] || places[0];
      box.style.transform = "translate(" + Math.round(word.l) + "px," + Math.round(word.t) + "px)";
      free.push(word);
    }
    placeGuideBar(rect, free);
  }
  // The guide's buttons wait in the lower right corner. When what they must not cover comes near,
  // they go to another corner, and stay there until that one is needed.
  let guideCorner = "";
  let guideBarMoved = 0;
  function placeGuideBar(rect, free) {
    const bar = document.getElementById("hell-guide-bar");
    const w = bar.offsetWidth;
    const h = bar.offsetHeight;
    const pad = 13;
    let top = 0;
    [".hell-top", ".hell-view"].forEach(function (sel) {
      const el = document.querySelector(sel);
      const q = el && el.getBoundingClientRect();
      if (q && q.height) top = Math.max(top, q.bottom - rect.top);
    });
    const at = function (corner) {
      const l = corner.charAt(1) === "r" ? rect.width - pad - w : pad;
      const t0 = corner.charAt(0) === "b" ? rect.height - pad - h : top + 10;
      return { l: l, t: t0, r: l + w, b: t0 + h };
    };
    const clear = function (corner, room) { return !free.some(function (f) { return boxesMeet(at(corner), f, room); }); };
    // Footprints under it are no harm, but another corner is better.
    const steps = guide.step === "go" ? guide.way.slice(0, 12).map(function (q) { return stageBox(rect, q.x, q.y, 12, 0, 12, 26); }) : [];
    const on = function (corner) { return steps.filter(function (f) { return boxesMeet(at(corner), f, 0); }).length; };
    const fresh = guide.barStep !== guide.step;
    if (fresh || !guideCorner || !clear(guideCorner, 4)) {
      const corners = ["br", "bl", "tr", "tl"];
      const good = corners.filter(function (c) { return clear(c, 20); });
      const best = (good.length ? good : corners.filter(function (c) { return clear(c, 4); })).sort(function (a, b) { return on(a) - on(b); })[0];
      if (best && best !== guideCorner) {
        guideCorner = best;
        guideBarMoved = performance.now();
      }
      if (fresh) guideBarMoved = performance.now();
      guide.barStep = guide.step;
    }
    const q = at(guideCorner || "br");
    bar.style.transform = "translate(" + Math.round(q.l) + "px," + Math.round(q.t) + "px)";
  }
  document.getElementById("hell-guide-walk").addEventListener("click", guideWalk);
  document.getElementById("hell-guide-skip").addEventListener("click", endGuide);
  // Someone who reads hiragana already: the school, on its test, which opens the cathedral.
  document.getElementById("hell-guide-know").addEventListener("click", function (e) {
    // Just come under the finger (e.detail: a real press, not a key): that tap was for the town.
    if (e.detail && performance.now() - guideBarMoved < 400) return;
    unlockAudio();
    const kept = guide;
    const known = guideKnown();
    if (!isJa()) openWordSchool(true);
    else openKanaSchool();
    guideKept = kept && { guide: kept, known: known };
    if (!isJa()) return;
    const test = document.querySelector("#overlay-kana .hell-kana-test");
    if (test && !test.hidden && !test.disabled) test.click();
  });

  // Footprints along the way: lit, so drawn over the evening, but never on a house that hides them.
  function drawFootprints() {
    if (guide.way.length < 2) return;
    const still = stillScene();
    const beat = performance.now() / 260;
    let px = hero.x;
    let py = hero.y;
    for (let i = 0; i < Math.min(guide.way.length, 12); i += 1) {
      const q = guide.way[i];
      const a = screenOf(px, py);
      const b = screenOf(q.x, q.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      px = q.x;
      py = q.y;
      if (!i || behindHouse(q.x, q.y)) continue;
      const wave = still ? 0.6 : Math.max(0, 1 - (((beat - i) % 6) + 6) % 6 / 3.4);
      ctx.save();
      ctx.translate(b.x, b.y + TH / 2);
      ctx.scale(1, 0.62);
      ctx.rotate(Math.atan2(Math.sin(ang) / 0.62, Math.cos(ang)));
      ctx.globalAlpha = (0.5 + 0.5 * wave) * (1 - i / 15);
      ctx.fillStyle = "#ffe58a";
      ctx.strokeStyle = "rgba(40,20,10,0.45)";
      ctx.lineWidth = 1.6;
      [[-7, -5.5], [7, 5.5]].forEach(function (f) {
        [[3.2, 5.6, 3.6], [-6.6, 2.7, 2.8]].forEach(function (o) {
          ctx.beginPath();
          ctx.ellipse(f[0] + o[0], f[1], o[1], o[2], 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fill();
        });
      });
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // Over the evening light: the lantern's shine, a ring at the place to go, the hand and the keys.
  function drawGuideAir() {
    if (!guide || mode !== "play") return;
    const now = performance.now();
    const still = stillScene();
    const L = screenOf(guide.lamp.x, guide.lamp.y);
    if (guide.lit) {
      const k = still ? 1 : Math.min(1, (now - guide.lit) / 300);
      const r = 95 * k;
      const g = ctx.createRadialGradient(L.x + 12, L.y - 36, 2, L.x + 12, L.y - 36, r);
      g.addColorStop(0, "rgba(255,196,96,0.7)");
      g.addColorStop(0.35, "rgba(255,150,60,0.24)");
      g.addColorStop(1, "rgba(255,130,40,0)");
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = g;
      ctx.fillRect(L.x + 12 - r, L.y - 36 - r, r * 2, r * 2);
      ctx.restore();
    }
    if (guide.step === "word") return;
    drawFootprints();
    const to = guide.step === "go" ? screenOf(guide.goal.x, guide.goal.y) : screenOf(guide.stand.x, guide.stand.y);
    const beat = still ? 0.45 : (now % 1300) / 1300;
    [beat, (beat + 0.5) % 1].slice(0, still ? 1 : 2).forEach(function (b) {
      ctx.globalAlpha = still ? 0.9 : 1 - b;
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(to.x, to.y + TH / 2, 10 + 24 * b, 5 + 12 * b, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (guide.step !== "walk") return;
    // Before the first step: a hand that taps the spot, and (with a keyboard) the arrow to press.
    drawHand(to.x + 1, to.y + TH / 2 + (still ? 0 : 5 * Math.abs(Math.sin(now / 330))));
    if (!coarsePointer() && !hero.moving) drawArrowCaps();
  }
  function drawHand(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.3);
    const shape = function () {
      ctx.beginPath();
      ctx.roundRect(-3.2, 0, 6.8, 19, 3.4);
      ctx.roundRect(-4.4, 13, 18.5, 15, 5.5);
      ctx.roundRect(-9.5, 14, 10, 6.5, 3.2);
    };
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1a1208";
    ctx.lineWidth = 3.6;
    shape();
    ctx.stroke();
    ctx.fillStyle = "#fffaf0";
    shape();
    ctx.fill();
    ctx.strokeStyle = "rgba(60,40,20,0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    [4.6, 8.6].forEach(function (fx0) {
      ctx.moveTo(fx0, 14.5);
      ctx.lineTo(fx0, 20);
    });
    ctx.stroke();
    ctx.restore();
  }
  function drawArrowCaps() {
    const to = guide.way[Math.min(3, guide.way.length - 1)];
    if (!to) return;
    let best = "";
    let top = -1e9;
    Object.keys(ARROW_DIR).forEach(function (k) {
      const d = ARROW_DIR[k][0] * (to.x - hero.x) + ARROW_DIR[k][1] * (to.y - hero.y);
      if (d > top) {
        top = d;
        best = k;
      }
    });
    const c = iso(hero.px, hero.py);
    const cx = c.x - cam.x + canvas.width / 2;
    const cy = c.y - cam.y + canvas.height / 2 + 46;
    const press = !stillScene() && performance.now() % 900 < 260 ? 1.5 : 0;
    [["ArrowUp", 0, 0, -Math.PI / 2], ["ArrowLeft", -19, 19, Math.PI], ["ArrowDown", 0, 19, Math.PI / 2], ["ArrowRight", 19, 19, 0]].forEach(function (k) {
      const on = k[0] === best;
      ctx.save();
      ctx.translate(cx + k[1], cy + k[2] + (on ? press : 0));
      ctx.globalAlpha = on ? 1 : 0.72;
      ctx.fillStyle = on ? "#8a6414" : "#0c0c14";
      ctx.beginPath();
      ctx.roundRect(-8.5, -7, 17, 17.5 - (on ? press : 0), 4);
      ctx.fill();
      ctx.fillStyle = on ? "#fde68a" : "#2b2b3a";
      ctx.beginPath();
      ctx.roundRect(-8.5, -8.5, 17, 16, 4);
      ctx.fill();
      ctx.translate(0, -0.5);
      ctx.rotate(k[3]);
      ctx.fillStyle = on ? "#1a1208" : "#cfcbe0";
      ctx.beginPath();
      ctx.moveTo(4.4, 0);
      ctx.lineTo(-3, -4);
      ctx.lineTo(-3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }


  // The Chronicler's practice line, asked for from their talk card.
  const TUTOR_LINE = "Hello. My name is {name}.";
  // Studying Japanese, the Chronicler's practice line comes from DATA_JA.tutor.
  function tutorLine() {
    return isJa() && DATA_JA && DATA_JA.tutor ? DATA_JA.tutor.ja : TUTOR_LINE;
  }
  function startTutorial() {
    mode = "tutor";
    tutorStep = 1;
    tutorTyped = "";
    hold = false;
    path = [];
    hero.moving = false;
    showOverlay("tutor");
    refreshTutor();
    speakLine(townGreeting("chroniclerTalk").speak, "chronicler");
  }
  function refreshTutor() {
    const shown = displayOf(tutorLine(), hero.name);
    // The card's Type button is for the line: with it typed there is nothing left to type.
    const tutorType = document.getElementById("btn-tutor-type");
    if (tutorType) tutorType.hidden = tutorStep !== 1 || !(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    const line = els.tutor.querySelector(".hell-tutor-line");
    line.hidden = tutorStep !== 1;
    if (isKanaLine(shown)) {
      const sp = kanaSplit(lineOf(tutorLine(), hero.name), tutorTyped);
      line.querySelector(".is-done").textContent = sp.done;
      // Letters typed that are not a kana yet: yellow, as on the fight labels.
      const pend = line.querySelector(".is-pending");
      if (pend) pend.textContent = sp.pending;
      else line.querySelector(".is-done").textContent = sp.done + sp.pending;
      line.querySelector(".is-next").textContent = sp.next;
      line.querySelector(".is-left").textContent = sp.rest;
      // The romaji to type (letters typed so far in green, as on fight labels) and, on its own
      // line in a quieter colour, the meaning: run together, the meaning read like more to type.
      const jm = els.tutor.querySelector(".hell-tutor-meaning");
      const roma = tutorStep === 1 ? helpRomaji(tutorLine()) : "";
      const gloss = tutorStep === 1 ? glossOf(tutorLine()) : "";
      jm.hidden = !roma && !gloss;
      jm.textContent = "";
      if (roma) {
        const rd = romajiDoneIn(roma, tutorLine(), tutorTyped);
        const r = document.createElement("span");
        r.className = "hell-tutor-romaji";
        const d = document.createElement("span");
        d.className = "is-done";
        d.textContent = rd;
        r.appendChild(d);
        r.appendChild(document.createTextNode(roma.slice(rd.length)));
        jm.appendChild(r);
      }
      if (gloss) {
        const g = document.createElement("span");
        g.className = "hell-tutor-gloss";
        g.textContent = gloss;
        jm.appendChild(g);
      }
      const jn = els.tutor.querySelector(".hell-tutor-note");
      jn.hidden = tutorStep !== 1;
      jn.textContent = tutorTip ? t(tutorTip) : t("tutorNote");
      applyLabels();
      return;
    }
    const done = displayPrefix(shown, tutorTyped);
    // Split off the next letter to type (skipping punctuation) so it can be marked.
    let ni = done.length;
    while (ni < shown.length && /[^A-Za-z'\s]/.test(shown.charAt(ni))) ni += 1;
    const nextEnd = ni < shown.length ? ni + 1 : ni;
    line.querySelector(".is-done").textContent = shown.slice(0, ni);
    if (line.querySelector(".is-pending")) line.querySelector(".is-pending").textContent = "";
    line.querySelector(".is-next").textContent = shown.slice(ni, nextEnd);
    line.querySelector(".is-left").textContent = shown.slice(nextEnd);
    const meaning = els.tutor.querySelector(".hell-tutor-meaning");
    const showMeaning = tutorStep === 1 && lang() !== "en";
    meaning.hidden = !showMeaning;
    meaning.textContent = "";
    if (showMeaning) {
      // The quieter meaning style, as on Japanese lines: in yellow it read like the line to type.
      const g = document.createElement("span");
      g.className = "hell-tutor-gloss";
      g.textContent = t("tutorMeaning", { name: hero.name });
      meaning.appendChild(g);
    }
    const note = els.tutor.querySelector(".hell-tutor-note");
    note.hidden = tutorStep !== 1;
    note.textContent = t("tutorNote");
    applyLabels();
  }
  function tutorMissFlash() {
    const line = els.tutor.querySelector(".hell-tutor-line");
    line.classList.remove("is-miss");
    void line.offsetWidth;
    line.classList.add("is-miss");
  }
  function endTutorial() {
    hero.tutorialDone = true;
    save();
    mode = "play";
    showOverlay(null);
    refreshHud();
  }
  function tutorKey(e) {
    if (e.key === "Escape" || (tutorStep === 2 && e.key === "Enter")) {
      e.preventDefault();
      endTutorial();
      return;
    }
    if (tutorStep !== 1) return;
    if (e.key === " " || e.key === "'") e.preventDefault();
    if (e.key === "Backspace") {
      tutorTyped = tutorTyped.slice(0, -1);
      refreshTutor();
      return;
    }
    if (e.key.length !== 1 || !/[a-zA-Z' -]/.test(e.key)) return;
    if (isJa() && e.key === " ") return;
    if (e.key === "-") e.preventDefault();
    // English: "-" stands for the space norm() makes of a hyphen (Ann-Marie), as in a fight.
    const key = !isJa() && e.key === "-" ? " " : e.key.toLowerCase();
    const tl = { raw: tutorLine(), goal: lineGoal(tutorLine(), hero.name) };
    const next = tutorTyped + key;
    if (!goalOk(tl, next)) {
      sfx.miss();
      tutorMissFlash();
      if (tutorTyped) {
        kanaTip(tl, tutorTyped, key);
        if (tutorTip) refreshTutor();
      }
      return;
    }
    tutorTyped = next;
    tutorKeyAt = performance.now();
    sfx.type();
    if (goalDone(tl, tutorTyped)) {
      tutorStep = 2;
      // Line done: put the phone keyboard away (it stayed up into town, over the ground the
      // player taps to follow the arrow) and leave the card's Let's go in focus.
      if (els.typeIn && document.activeElement === els.typeIn) {
        setTimeout(function () {
          els.typeIn.blur();
          const go = document.getElementById("btn-tutor");
          if (go && mode === "tutor") go.focus({ preventScroll: true });
        }, 0);
      }
      sfx.kill();
      speakLine(displayOf(tutorLine(), hero.name), "warrior");
    }
    refreshTutor();
  }

  // Arrow keys walk the hero across the screen: one arrow goes straight up, down, left or right (a
  // diagonal of the grid), two together go along the grid, so every tile can be reached. A tap is
  // one step; held, the hero walks on from the game's own loop (stepWalk asks arrowNext for the
  // next tile), not from the keyboard's repeat, which waits after the first step.
  // Walking into a townsperson talks to them, onto stairs uses them, over loot picks it up.
  const ARROW_DIR = { ArrowUp: [-1, -1], ArrowDown: [1, 1], ArrowLeft: [-1, 1], ArrowRight: [1, -1] };
  const arrowsHeld = {};
  // Presses still to be walked: made while a step was under way (at most two).
  let arrowTaps = [];
  // The step the arrows are walking (a click's path is another), and how long ago it began.
  let arrowPath = null;
  let arrowAge = 1;
  let arrowFace = 0;
  let arrowSlide = null;
  // Whom an arrow last talked to from the tile beside them: the next press there walks on.
  let arrowMet = null;
  // A second arrow this soon after the first (in seconds) was meant together with it.
  const ARROW_PAIR = 0.09;
  // Nobody lets go of two arrows at the same moment: for this long (ms) the one still down is not
  // taken for a new way to go.
  const ARROW_LOOSE = 70;
  let arrowLoose = -1e9;
  function dropArrows() {
    Object.keys(arrowsHeld).forEach(function (k) { arrowsHeld[k] = false; });
    arrowTaps = [];
  }
  function arrowDir() {
    let dx = 0;
    let dy = 0;
    Object.keys(arrowsHeld).forEach(function (k) {
      if (!arrowsHeld[k]) return;
      dx += ARROW_DIR[k][0];
      dy += ARROW_DIR[k][1];
    });
    return dx || dy ? [Math.sign(dx), Math.sign(dy)] : null;
  }
  // The step from (x, y) for an arrow direction, or null to stand still. walk: ground; busy: someone
  // on it; door: a closed one; last: the side taken before. When the way is shut the hero slides
  // along the one side that is free. Every step goes some way in the direction pressed, so there
  // is no walking back and forth.
  function arrowStep(x, y, dx, dy, walk, busy, door, last) {
    const free = function (ax, ay) { return walk(ax, ay) && !busy(ax, ay); };
    if (!dx || !dy) return free(x + dx, y + dy) ? [dx, dy] : null;
    if (free(x + dx, y + dy) && walk(x + dx, y) && walk(x, y + dy)) return [dx, dy];
    // A closed door beside the wall walked along: stop at it. (The next press goes on past.)
    if (door(x + dx, y) || door(x, y + dy)) return null;
    const a = free(x + dx, y);
    const b = free(x, y + dy);
    if (a !== b) return a ? [dx, 0] : [0, dy];
    if (!a) return null;
    // Both sides are free: the one that gets past what is in the way (round the end of a wall, through
    // an open door), then into a gap in the wall rather than along it, then on as before.
    const pastA = walk(x + 2 * dx, y + dy);
    const pastB = walk(x + dx, y + 2 * dy);
    if (pastA !== pastB) return pastA ? [dx, 0] : [0, dy];
    const gapA = !walk(x + dx, y - dy);
    const gapB = !walk(x - dx, y + dy);
    if (gapA !== gapB) return gapA ? [dx, 0] : [0, dy];
    return last && !last[0] ? [0, dy] : [dx, 0];
  }
  // The next tile for the arrows: into path, or a talk with who stands there. again: a step begun
  // a moment ago is being aimed anew.
  function arrowNext(again) {
    const tap = arrowTaps.shift();
    const d = arrowDir() || tap;
    if (arrowDir()) arrowTaps = [];
    if (d && !tap && performance.now() - arrowLoose < ARROW_LOOSE) return false;
    if (!d) {
      arrowSlide = null;
      return false;
    }
    const x = hero.x;
    const y = hero.y;
    const dx = d[0];
    const dy = d[1];
    // During the first steps a stray arrow key opens no shop: only the place shown.
    const who = function (ax, ay) {
      const n = npcAt(ax, ay);
      return n && (!guide || (guide.step === "go" && guide.goal.x === n.x && guide.goal.y === n.y)) ? n : null;
    };
    const beside = function () { return dx && dy ? who(x + dx, y) || who(x, y + dy) : null; };
    const step = arrowStep(x, y, dx, dy, function (ax, ay) { return tileWalkable(ax, ay, false); }, unitBlocked,
      function (ax, ay) {
        return !tap && ax >= 0 && ay >= 0 && ay < level.h && ax < level.w && level.kind[ay][ax] === KIND.door && !tileWalkable(ax, ay, false);
      }, arrowSlide);
    let npc = who(x + dx, y + dy) || (step ? null : beside());
    // Pressed left or right towards someone at the hero's side (up and down pass them by).
    if (!npc && tap && dx === -dy) {
      const n = beside();
      if (n && !(arrowMet && arrowMet.npc === n && arrowMet.x === x && arrowMet.y === y)) npc = n;
    }
    if (npc) {
      if (again) return false;
      arrowMet = { npc: npc, x: x, y: y };
      goToNpc(npc);
      return false;
    }
    if (!step) return false;
    pendingTalk = null;
    path = [{ x: x + step[0], y: y + step[1] }];
    arrowPath = path;
    arrowAge = tap ? 0 : 1;
    arrowFace = Math.sign(dx - dy);
    arrowSlide = dx && dy && !(step[0] && step[1]) ? step : null;
    hero.moving = true;
    return true;
  }
  function arrowWalk(e) {
    if (!ARROW_DIR[e.key]) return false;
    if (e.target && e.target.closest && e.target.closest("input, select, textarea") && e.target !== els.typeIn) return false;
    e.preventDefault();
    if (e.repeat || mode !== "play" || !level) return true;
    arrowsHeld[e.key] = true;
    const d = arrowDir();
    if (!d) return true;
    hold = false;
    pendingLoot = null;
    if (arrowTaps.length > 1) arrowTaps.shift();
    arrowTaps.push(d);
    if (path.length && path !== arrowPath) {
      // A click's way ends here: only the step under way is finished.
      path = hero.px !== hero.x || hero.py !== hero.y ? path.slice(0, 1) : [];
      pendingTalk = null;
    } else if (path.length && arrowAge < ARROW_PAIR && Object.keys(arrowsHeld).filter(function (k) { return arrowsHeld[k]; }).length > 1) {
      arrowNext(true);
    }
    return true;
  }
  window.addEventListener("keyup", function (e) {
    if (!ARROW_DIR[e.key]) return;
    const was = arrowDir();
    arrowsHeld[e.key] = false;
    if (was && !(was[0] && was[1])) arrowLoose = performance.now();
  });
  // A Mac sends no keyup for an arrow let go while Command is down.
  window.addEventListener("keydown", function (e) { if (e.key === "Meta") dropArrows(); });
  window.addEventListener("blur", dropArrows);

  function onKey(e) {
    if (elsewhere) return;
    // A boss's entrance is over at the first key, which does its own work all the same.
    if (!e.repeat) INK.skip();
    if (mode === "dead" || mode === "won" || els.title.hidden === false) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (mode === "tutor") {
      tutorKey(e);
      return;
    }
    if (mode === "kana") return;
    if (mode === "summary") {
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        closeSummary();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      if (closePanels()) return;
      if (mode === "pause") {
        if (leaveAsked()) {
          askLeave(false);
          const mm = document.getElementById("btn-main-menu");
          if (mm) mm.focus({ preventScroll: true });
          return;
        }
        resumeGame();
        return;
      }
      pauseGame();
      return;
    }
    if (mode === "pause" || mode === "talk") return;
    if (e.key === "Tab") {
      e.preventDefault();
      toggleMap();
      return;
    }
    if (arrowWalk(e)) return;
    if (stunned()) {
      if (e.key === " " || e.key === "'" || e.key === "/" || e.key === "Enter" || e.key === "Backspace") e.preventDefault();
      const typing =
        e.key === "Backspace" ||
        e.key === "Enter" ||
        (e.key.length === 1 && /[a-zA-Z' -]/.test(e.key));
      if (typing) {
        // Letters typed while stunned are held and typed the moment the hero recovers. Dropped,
        // they left the line short of what the player typed (every key after was a miss), and
        // two or three monsters hitting a level-1 hero kept them stunned most of the time.
        if (e.key !== "Enter" && stunQueue.length < 24) stunQueue.push(e.key);
        const at = performance.now();
        if (at - stunToastAt > 2000) {
          stunToastAt = at;
          toast(t("stunned"));
          toastTimer = 1;
        }
      }
      return;
    }
    if (guideKey(e)) return;
    if (e.key === "Tab" || e.key === " " || e.key === "'" || e.key === "/" || e.key === "Enter") e.preventDefault();
    // Japanese lines skip spaces (words run together in romaji); "-" types the long mark ー.
    if (isJa() && e.key === " ") return;
    if (e.key === "0") { e.preventDefault(); setZoom(defaultZoom()); return; }
    if ((e.key === "]" || e.key === "[") && !casting) { e.preventDefault(); cycleTarget(e.key === "]" ? 1 : -1); return; }
    if (e.key === "Enter") { readySpell(); return; }
    if (e.key >= "1" && e.key <= "8") { drink(Number(e.key) - 1); return; }
    if (e.key === "Backspace") {
      if (casting) chant = chant.slice(0, -1);
      else {
        typed = typed.slice(0, -1);
        if (target && target.typed) target.typed = target.typed.slice(0, -1);
        if (objTarget && objTarget.typed) objTarget.typed = objTarget.typed.slice(0, -1);
      }
      return;
    }
    let ch = e.key;
    if (ch === " ") ch = " ";
    else if (ch.length !== 1) return;
    if (!(isJa() ? /[a-zA-Z'-]/ : /[a-zA-Z' -]/).test(ch)) return;
    if (ch === "-") e.preventDefault();
    // English lines turn "-" into a space (norm), so a typed "-" stands for that space: Ann-Marie, well-known.
    if (!isJa() && ch === "-") ch = " ";
    ch = ch.toLowerCase();
    // Letters arriving in a burst are the rest of a word, even when the line just reset (its
    // timer ran out, the target went out of reach, or a hit cost a bow user a word; melee hits keep it): they never open panels, the map or the zoom.
    const keyAt = performance.now();
    const inBurst = keyAt - lastLetterAt < LETTER_BURST_MS;
    lastLetterAt = keyAt;
    if (swallowN) {
      swallowN = false;
      if (ch === "'" && !typed && !casting) return;
      if (ch === "n" && !typed && !casting) {
        if (!nearestPrefix("n") && !nearestObject("n")) return;
        extraN = true;
      }
    } else if (extraN && !typed) extraN = false;
    if (!casting && typed === "" && !inBurst) {
      if (ch === "z" && !nearestPrefix("z") && !nearestObject("z")) {
        cycleZoom(e.shiftKey ? 1 : -1);
        return;
      }
      if (ch === "i" && !nearestPrefix("i") && !nearestObject("i")) { openInv(); return; }
      if (ch === "c" && !nearestPrefix("c") && !nearestObject("c")) { openChar(); return; }
      if (ch === "b" && !nearestPrefix("b") && !nearestObject("b")) { openBook(); return; }
      if (ch === "l" && !nearestPrefix("l") && !nearestObject("l")) { openBestiary(); return; }
      if (ch === "m" && !nearestPrefix("m") && !nearestObject("m")) { toggleMap(); return; }
      // A panel key that starts a nearby word types instead; say so once.
      if (!keyBusyShown && "cibml".indexOf(ch) >= 0 && !monsters.some(inReach) && nearestObject(ch)) {
        keyBusyShown = true;
        toast(t("keyBusy", { k: ch.toUpperCase() }));
      }
    }
    if (casting) {
      const spell = { raw: spellGoal, goal: lineGoal(spellGoal, hero.name) };
      const next = chant + ch;
      chantKeyAt = performance.now();
      if (!goalOk(spell, next)) {
        sfx.miss();
        // かんたんに trips the same romaji slips as a monster line (kantani): the same one-time tip.
        kanaTip({ raw: spellGoal }, chant, ch);
        return;
      }
      chant = next;
      if (goalDone(spell, chant)) {
        const mon = spellTarget();
        if (mon) castSimplify(mon);
        else {
          toast(t("noTarget"));
          sfx.noMana();
          casting = false;
          chant = "";
          spellGoal = "";
          els.spell.classList.remove("is-ready");
        }
      }
      return;
    }
    // The line being typed went out of reach (the hero walked off, the monster fled): forget the
    // half-typed letters so this key can start a new line instead of missing forever.
    if (typed && ((target && (monsters.indexOf(target) < 0 || !inReach(target))) || (!target && objTarget && !inReachObj(objTarget)))) {
      if (target) target.typed = "";
      if (objTarget) objTarget.typed = "";
      target = null;
      objTarget = null;
      typed = "";
      strayedAt = keyAt;
    }
    let mon = nearestPrefix(ch);
    let obj = mon ? null : nearestObject(ch);
    if (!mon && !obj && extraN && typed.charAt(0) === "n") {
      // "nn" ended the last line: forget the second n and read the rest as a fresh start.
      extraN = false;
      const was = typed;
      typed = typed.slice(1);
      mon = nearestPrefix(ch);
      obj = mon ? null : nearestObject(ch);
      if (mon || obj) {
        if (target) target.typed = "";
        if (objTarget) objTarget.typed = "";
        if (mon && mon !== target && typed) lockOn(mon);
      } else typed = was;
    }
    if (!mon && !obj) {
      if (target && typed && monsters.indexOf(target) >= 0) recordKey(target, false, missPos(target, typed));
      if (target && typed) kanaTip(target, typed, ch);
      if (target && typed && monsters.indexOf(target) >= 0) kanjiSlip(target, typed);
      if (target) target.slip = 0.12;
      if (target || objTarget || monsters.some(inReach) || objects.some(inReachObj)) {
        sfx.miss();
        const meant = typed ? (target || objTarget) : nearestInReach();
        INK.slipped(meant);
        // The rest of a line whose monster walked off is no slip.
        if (monsters.indexOf(meant) >= 0 && keyAt - strayedAt > STRAY_MS) INK.lapse();
      }
      return;
    }
    // Switching targets mid-line: clear the old target's highlight so only one label shows progress.
    if (target && target !== mon) target.typed = "";
    if (picked && picked !== mon) picked = null;
    if (objTarget && objTarget !== obj) objTarget.typed = "";
    if (mon) {
      objTarget = null;
      if (!typed) lockOn(mon);
      target = mon;
      recordKey(mon, true);
      const before = typed;
      typed += ch;
      mon.typed = typed;
      lastKeyAt = performance.now();
      kanjiTyped(mon, before, typed);
      inkTyped(mon, before, typed);
      sfx.type();
      if (goalDone(mon, typed)) {
        swallowN = endsOnSingleN(mon.raw, typed);
        typed = "";
        mon.typed = "";
        hitMonster(mon);
      }
      return;
    }
    target = null;
    objTarget = obj;
    typed += ch;
    obj.typed = typed;
    inkTyped(obj, typed.slice(0, -1), typed);
    sfx.type();
    if (goalDone(obj, typed)) {
      swallowN = endsOnSingleN(obj.raw, typed);
      openObject(obj);
    }
  }
  // Studying Japanese with a Japanese input method (IME) still on: full-width letters (ａ) are read
  // as plain ones, and keys the IME takes (e.key "Process") or turns into kana are dropped with a
  // one-time tip to type romaji, instead of doing nothing silently.
  let imeTipShown = false;
  function jaKey(e) {
    const k = e.key;
    if (!k || !isJa() || (mode !== "play" && mode !== "tutor")) return k;
    if (k.length === 1) {
      const c = k.charCodeAt(0);
      if ((c >= 0xff21 && c <= 0xff3a) || (c >= 0xff41 && c <= 0xff5a)) return String.fromCharCode(c - 0xfee0);
      if (k === "－" || k === "ー") return "-";
      if (k === "　") return " ";
      if (!/[ぁ-ヺ]/.test(k)) return k;
    } else if (k !== "Process") return k;
    if (!imeTipShown) {
      imeTipShown = true;
      toast(t("tipIme"));
    }
    return "";
  }
  // A line ending in ん finishes on a single "n"; the "n" or "'" a learner adds out of habit
  // (nn / n') right after is swallowed instead of missing or starting a new line.
  function endsOnSingleN(raw, typedText) {
    return isKanaLine(raw) && /n$/.test(typedText) && !/nn$/.test(typedText) && /[んン][^ぁ-んァ-ヶー]*$/.test(displayOf(raw, hero.name));
  }

  // Tiles a second towards (dx, dy): the same speed on the screen whichever way the hero goes. (By
  // tiles alone, straight up the screen took twice as long as straight across it.)
  function walkRate(dx, dy) {
    const p = iso(dx, dy);
    const side = iso(1, 0);
    return T.walkSpeed * Math.hypot(side.x, side.y) * Math.hypot(dx, dy) / Math.hypot(p.x, p.y);
  }
  // How far the hero has walked, for the bob of the figure.
  let stride = 0;
  function stepWalk(dt) {
    if (stunned()) {
      path = [];
      arrowTaps = [];
      hero.moving = false;
      return;
    }
    arrowAge += dt;
    // What is left of the frame when a tile is reached goes into the next one: no hitch at each tile.
    let left = dt;
    for (let n = 0; n < 6; n += 1) {
      if (!path.length) arrowNext();
      if (!path.length || mode !== "play") {
        hero.moving = false;
        return;
      }
      const next = path[0];
      if (!tileWalkable(next.x, next.y, false) || unitBlocked(next.x, next.y)) {
        path = [];
        hero.moving = false;
        hero.px = hero.x;
        hero.py = hero.y;
        return;
      }
      const dx = next.x - hero.px;
      const dy = next.y - hero.py;
      // Straight up and down the hero keeps looking the way they did.
      const face = path === arrowPath ? arrowFace : Math.abs(dx - dy) > 0.01 ? Math.sign(dx - dy) : 0;
      if (face) hero.face = face;
      const dist = Math.hypot(dx, dy);
      const step = dist < 0.02 ? 1 : walkRate(dx, dy) * left;
      hero.moving = true;
      if (dist > step) {
        hero.px += (dx / dist) * step;
        hero.py += (dy / dist) * step;
        stride += T.walkSpeed * left;
        return;
      }
      const used = dist < 0.02 ? 0 : left * (dist / step);
      left -= used;
      stride += T.walkSpeed * used;
      if (reachTile(next)) return;
    }
  }
  // The hero stands on the next tile of the path. True when it took them somewhere else.
  function reachTile(next) {
    const stepDx = next.x - hero.x;
    const stepDy = next.y - hero.y;
    if (stepDx || stepDy) {
      hero.aimDx = stepDx;
      hero.aimDy = stepDy;
    }
    hero.px = next.x;
    hero.py = next.y;
    path.shift();
    hero.x = next.x;
    hero.y = next.y;
    if (stepDx || stepDy) {
      sfx.walk();
      updateLight();
      rebuildDist();
      const k = level.kind[hero.y][hero.x];
      if (k === KIND.stairsUp || k === KIND.stairsDown) {
        // A key still held must not walk straight back.
        dropArrows();
        if (!path.length) hero.moving = false;
        useStairs(k);
        return true;
      }
      tryPickup();
      if (pendingLoot && pendingLoot.x === hero.x && pendingLoot.y === hero.y) pendingLoot = null;
    }
    maybeTalk();
    return false;
  }

  const DIR8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function isFallen(m) {
    const id = (m && m.type && m.type.id) || "";
    return id.indexOf("fallen") === 0 || id.indexOf("carver") === 0;
  }

  function dir8(fx, fy, tx, ty) {
    let dx = tx - fx;
    let dy = ty - fy;
    if (!dx && !dy) return { x: 0, y: 0 };
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    dx = dx > 0 ? 1 : dx < 0 ? -1 : 0;
    dy = dy > 0 ? 1 : dy < 0 ? -1 : 0;
    if (ax * 2 < ay) dx = 0;
    if (ay * 2 < ax) dy = 0;
    return { x: dx, y: dy };
  }

  function fallenFear(x, y) {
    monsters.forEach(function (m) {
      if (!isFallen(m)) return;
      if (Math.abs(m.x - x) >= 5 || Math.abs(m.y - y) >= 5) return;
      let d = dir8(x, y, m.x, m.y);
      if (!d.x && !d.y) d = dir8(hero.x, hero.y, m.x, m.y);
      if (!d.x && !d.y) return;
      m.flee = Math.max(8 - (m.type.level || 1), 2);
      m.fleeDx = d.x;
      m.fleeDy = d.y;
      m.awake = true;
    });
  }

  function fleeTile(m) {
    let start = 0;
    for (let i = 0; i < DIR8.length; i += 1) {
      if (DIR8[i][0] === m.fleeDx && DIR8[i][1] === m.fleeDy) start = i;
    }
    const order = [0, 1, -1, 2, -2];
    for (let o = 0; o < order.length; o += 1) {
      const d = DIR8[(start + order[o] + 8) % 8];
      const ax = m.x + d[0];
      const ay = m.y + d[1];
      if (walkStep(m.x, m.y, ax, ay, m)) return { x: ax, y: ay };
    }
    return null;
  }

  // Calm mode: monsters walk at 60% speed and sentence timers last 1/0.6 as long.
  const CALM_FACTOR = 0.6;
  // Seconds to finish a timed line (floor 2, Bub). Romaji spell a line with more letters than
  // its English (about 22% more; Bub's longest 41 vs 27), and a learner reads kana slower, so in
  // Japanese study a line longer than JA_SWAP_LETTERS gets proportionally more time.
  const JA_SWAP_LETTERS = 18;
  function swapTime(m) {
    const long = isJa() && isKanaLine(m.raw) && m.goal ? Math.max(1, m.goal.length / JA_SWAP_LETTERS) : 1;
    return m.swap * long * (dexOf(hero) / T.dexRef) / (calm ? CALM_FACTOR : 1);
  }

  // Seconds between a monster's attacks. A learner strikes once per typed line
  // (~8s at 20 WPM), so monsters swing far slower than Diablo's real time; Bub
  // has his own slow, heavy swing. Calm stretches it like it slows movement.
  function attackCooldown(m) {
    return (m.type.attackCd || T.meleeCooldown) / (calm ? CALM_FACTOR : 1);
  }

  function speedOf(mon) {
    let frac = mon.type.speed;
    if (frac == null) {
      if (mon.type.ai === "zombie") frac = 0.38;
      else if (mon.type.ai === "ranged") frac = 0.5;
      else frac = 0.55;
    }
    return Math.min(frac, 1) * T.walkSpeed * (calm ? CALM_FACTOR : 1);
  }

  function occupy(x, y, self) {
    if (x === hero.x && y === hero.y) return true;
    if (path.length && path[0].x === x && path[0].y === y) return true;
    if (npcAt(x, y)) return true;
    for (let i = 0; i < monsters.length; i += 1) {
      const m = monsters[i];
      if (m !== self && m.x === x && m.y === y) return true;
    }
    for (let i = 0; i < objects.length; i += 1) {
      const o = objects[i];
      if (o.kind === "door") continue;
      if (!o.opened && o.x === x && o.y === y) return true;
    }
    return false;
  }

  let hurtTimer = 0;
  function flashHurt() {
    if (els.hurtFlash) {
      els.hurtFlash.hidden = false;
      els.hurtFlash.classList.add("is-on");
      window.clearTimeout(hurtTimer);
      hurtTimer = window.setTimeout(function () {
        if (els.hurtFlash) els.hurtFlash.classList.remove("is-on");
      }, 180);
    }
    if (els.lifeOrb) {
      els.lifeOrb.classList.remove("is-hit");
      void els.lifeOrb.offsetWidth;
      els.lifeOrb.classList.add("is-hit");
      window.setTimeout(function () {
        if (els.lifeOrb) els.lifeOrb.classList.remove("is-hit");
      }, 220);
    }
  }
  function hurtHero(dmg) {
    const whole = Math.max(1, Math.floor(dmg));
    hero.life -= dmg;
    hero.shake = 0.16;
    addFx("hurt", hero.px, hero.py, String(Math.max(1, Math.round(dmg))));
    flashHurt();
    const stun = startPlrHit(whole, false);
    if (hero.life <= 0) {
      hero.life = 0;
      deathLoss = Math.floor((hero.gold || 0) / 10);
      hero.gold = (hero.gold || 0) - deathLoss;
      mode = "dead";
      path = [];
      hero.hurt = 0;
      sfx.dead();
      showOverlay("dead");
      fillSummary(els.dead.querySelector(".hell-summary"));
      fillCalmHint();
      save();
    } else {
      sfx.hurt();
      // Once per visit: when life gets low, say which key drinks a healing potion.
      if (!lowLifeHinted && hero.life < hero.maxLife * 0.35 && Array.isArray(hero.belt)) {
        const slot = hero.belt.findIndex(function (it) { return it && it.id === "heal"; });
        if (slot >= 0) {
          lowLifeHinted = true;
          toast(t("lowLifeHint", { n: slot + 1 }));
        }
      }
    }
    refreshHud();
    return stun;
  }

  function missHero(mon) {
    hero.miss = 0.32;
    addFx("miss", hero.px, hero.py, t("miss"), mon ? { fromX: mon.px, fromY: mon.py } : null);
    sfx.evade();
  }

  function monsterHitHero(mon) {
    mon.atk = ATK_TIME;
    const chance = Math.max(15, 30 + mon.type.toHit + 2 * (mon.type.level - hero.level) - armorOf(hero));
    if (Math.random() * 100 > chance) {
      missHero(mon);
      return;
    }
    speakMon(mon);
    const theme = DATA.themes[level.dlvl] || {};
    let dmg = (mon.type.dmgMin + Math.floor(Math.random() * (mon.type.dmgMax - mon.type.dmgMin + 1))) * (theme.dmg || 1);
    dmg = Math.round(dmg);
    dmg += gearSum(hero, "getHit");
    // Armor durability only ticks on stun (DevilutionX DoGotHit → DamageArmor).
    // A stun already cost a bow user a word; otherwise the hit itself does.
    if (!hurtHero(Math.max(1, dmg)) && usingBow(hero)) interruptTyped();
  }

  function walkStep(fromX, fromY, ax, ay, self) {
    if (ay < 0 || ax < 0 || ay >= level.h || ax >= level.w) return false;
    if (!tileWalkable(ax, ay, false)) return false;
    if (occupy(ax, ay, self)) return false;
    const dx = ax - fromX;
    const dy = ay - fromY;
    if (dx && dy) {
      if (!tileWalkable(ax, fromY, false) || !tileWalkable(fromX, ay, false)) return false;
    }
    return true;
  }

  function ringTiles(r) {
    const out = [];
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = hero.x + dx;
        const y = hero.y + dy;
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        if (!tileWalkable(x, y, false)) continue;
        out.push({ x: x, y: y });
      }
    }
    return out;
  }

  function claimSlots() {
    const claimed = {};
    monsters.forEach(function (m) {
      m.slotX = null;
      m.slotY = null;
    });
    const melee = monsters.filter(function (m) {
      if (!m.awake || m.flee > 0) return false;
      if (m.type.ai === "ranged" && chebyshev(m.x, m.y, hero.x, hero.y) > 1) return false;
      return true;
    });
    function fill(slots) {
      const left = melee.filter(function (m) { return m.slotX == null; });
      while (left.length) {
        let bi = -1;
        let bs = null;
        let bd = 1e9;
        for (let i = 0; i < left.length; i += 1) {
          const m = left[i];
          for (let j = 0; j < slots.length; j += 1) {
            const s = slots[j];
            if (claimed[s.x + "," + s.y]) continue;
            if (occupy(s.x, s.y, m) && (m.x !== s.x || m.y !== s.y)) continue;
            let d = chebyshev(m.x, m.y, s.x, s.y);
            if (m.x === s.x && m.y === s.y) d = -1;
            if (d < bd) {
              bd = d;
              bi = i;
              bs = s;
            }
          }
        }
        if (!bs) break;
        claimed[bs.x + "," + bs.y] = true;
        left[bi].slotX = bs.x;
        left[bi].slotY = bs.y;
        left.splice(bi, 1);
      }
    }
    fill(ringTiles(1));
    fill(ringTiles(2));
  }

  // Mimo's attack: dust gathers over a few tiles, the hero's own among them, and bursts after a while.
  // Whoever has stepped off is not touched. One tile that is next to both her and the hero always
  // stays clear, so a step is enough and the line can be typed on from there.
  const DUST_TIME = 3.4; // seconds to step away (Calm mode: longer)
  let dust = []; // { x, y, left, all, mon }
  let dustSaid = null; // the level its one hint was shown on
  function dustSpots(m) {
    const near = ringTiles(1).filter(function (p) { return !unitBlocked(p.x, p.y) && !objectAt(p.x, p.y); });
    const safe = near.filter(function (p) { return chebyshev(p.x, p.y, m.x, m.y) <= 1 && walkStep(hero.x, hero.y, p.x, p.y, m); });
    const keep = safe.length ? safe[Math.floor(Math.random() * safe.length)] : null;
    const more = shuffled(near.filter(function (p) { return p !== keep; })).slice(0, keep ? 3 : 0);
    return [{ x: hero.x, y: hero.y }].concat(more);
  }
  function dropDust(m) {
    m.atk = ATK_TIME;
    const all = DUST_TIME / (calm ? CALM_FACTOR : 1);
    dustSpots(m).forEach(function (p) { dust.push({ x: p.x, y: p.y, left: all, all: all, mon: m }); });
    if (dustSaid !== level) {
      dustSaid = level;
      toast(t("dustHint"));
    }
  }
  function stepDust(dt) {
    if (!dust.length) return;
    let hit = null;
    dust = dust.filter(function (d) {
      if (monsters.indexOf(d.mon) < 0) return false;
      d.left -= dt;
      if (d.left > 0) return true;
      addFx("ring", d.x, d.y, "", { rgb: "255,214,150" });
      if (d.x === hero.x && d.y === hero.y) hit = d.mon;
      return false;
    });
    if (!hit) return;
    speakMon(hit);
    const ty = hit.type;
    const dmg = ty.dmgMin + Math.floor(Math.random() * (ty.dmgMax - ty.dmgMin + 1)) + gearSum(hero, "getHit");
    if (!hurtHero(Math.max(1, dmg)) && usingBow(hero)) interruptTyped();
  }

  function stepMonsters(dt) {
    stepDust(dt);
    if (mode !== "play") return; // the dust was the last of the hero
    claimSlots();
    const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    monsters.forEach(function (m) {
      if (m.hurt > 0) m.hurt -= dt;
      if (m.slip > 0) m.slip -= dt;
      if (m.atk > 0) m.atk -= dt;
      if (m.swap && lit[m.y] && lit[m.y][m.x]) {
        m.swapLeft -= dt;
        if (m.swapLeft <= 0) {
          // Time's up: the line starts over. A blot, so the reset doesn't look like a bug.
          if (m.typed) {
            INK.slipped(m);
          }
          m.typed = "";
          if (target === m) typed = "";
          m.swapLeft = swapTime(m);
        }
      }
      if (lit[m.y] && lit[m.y][m.x]) {
        m.awake = true;
        unlockBestiary(m);
      }
      if (!m.awake) return;
      m.cooldown -= dt;
      if (m.flee > 0) {
        const dest = fleeTile(m);
        if (!dest) {
          m.flee = 0;
          return;
        }
        const spd = speedOf(m) * dt;
        const tdx = dest.x - m.px;
        const tdy = dest.y - m.py;
        const td = Math.sqrt(tdx * tdx + tdy * tdy);
        if (td <= spd || td < 0.02) {
          m.px = dest.x;
          m.py = dest.y;
          m.x = dest.x;
          m.y = dest.y;
          m.flee -= 1;
        } else {
          m.px += (tdx / td) * spd;
          m.py += (tdy / td) * spd;
        }
        return;
      }
      const range = chebyshev(m.x, m.y, hero.x, hero.y);
      if (m.type.attack === "dust") {
        if (m.cooldown <= 0 && range <= 7 && los(m.x, m.y, hero.x, hero.y)) {
          dropDust(m);
          m.cooldown = attackCooldown(m);
        }
        // She stays where she is while it falls: the clear tile stays next to her.
        if (dust.length) return;
      }
      if (m.type.ai === "ranged" && range <= 8 && range > 1 && los(m.x, m.y, hero.x, hero.y)) {
        if (m.cooldown <= 0) {
          monsterHitHero(m);
          m.cooldown = attackCooldown(m);
        }
        return;
      }
      if (range <= 1 && m.cooldown <= 0 && m.type.attack !== "dust") {
        monsterHitHero(m);
        m.cooldown = attackCooldown(m);
      }
      const onSlot = m.slotX != null && m.x === m.slotX && m.y === m.slotY;
      if (onSlot) return;
      if (range <= 1 && m.slotX == null) return;
      const gx = m.slotX != null ? m.slotX : hero.x;
      const gy = m.slotY != null ? m.slotY : hero.y;
      const stayD = distMap[m.y] ? distMap[m.y][m.x] : 99;
      let nx = m.x;
      let ny = m.y;
      let best = stayD * 2 + chebyshev(m.x, m.y, gx, gy) * 3;
      for (let i = 0; i < nbs.length; i += 1) {
        const ax = m.x + nbs[i][0];
        const ay = m.y + nbs[i][1];
        if (!walkStep(m.x, m.y, ax, ay, m)) continue;
        const d = distMap[ay] ? distMap[ay][ax] : -1;
        if (d < 0) continue;
        const score = d * 2 + chebyshev(ax, ay, gx, gy) * 3;
        if (score < best) {
          best = score;
          nx = ax;
          ny = ay;
        }
      }
      if (nx === m.x && ny === m.y) return;
      const spd = speedOf(m) * dt;
      const tdx = nx - m.px;
      const tdy = ny - m.py;
      const td = Math.sqrt(tdx * tdx + tdy * tdy);
      if (td <= spd || td < 0.02) {
        m.px = nx;
        m.py = ny;
        m.x = nx;
        m.y = ny;
      } else {
        m.px += (tdx / td) * spd;
        m.py += (tdy / td) * spd;
      }
    });
  }

  function drawDiamond(x, y, color, h) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + TW / 2, sy + TH / 2);
    ctx.lineTo(sx, sy + TH);
    ctx.lineTo(sx - TW / 2, sy + TH / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (h) {
      ctx.beginPath();
      ctx.moveTo(sx - TW / 2, sy + TH / 2);
      ctx.lineTo(sx - TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx, sy - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2);
      ctx.lineTo(sx, sy + TH);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx, sy - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx, sy + TH - h);
      ctx.lineTo(sx - TW / 2, sy + TH / 2 - h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    return { sx: sx, sy: sy };
  }

  // Tiles drawn after the hero that rise over its figure: the south, east and south-east
  // neighbours (and the two beyond the south-east one, whose wall tops reach up into it).
  const HIDE_HERO = [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]];
  function heroBehindWall() {
    if (!hero) return false;
    const hx = Math.round(hero.px);
    const hy = Math.round(hero.py);
    return HIDE_HERO.some(function (d) {
      const k = level.kind[hy + d[1]] && level.kind[hy + d[1]][hx + d[0]];
      return k === KIND.wall || k === KIND.building || k === KIND.pillar;
    });
  }

  function townWallH(label) {
    if (label === "cathedral") return 78;
    if (label === "healerSign") return 38;
    if (label === "innSign") return 54;
    if (label === "smithSign") return 26;
    if (label === "herbalistSign") return 18;
    if (label === "schoolSign" || label === "hallSign") return 24;
    return 30;
  }

  // How far above a town building's middle its sign is written: the cathedral over its tower; the kana
  // school and the games hall above the board on their ridge (written on the roof it covered the board,
  // the hall's stripes and its pennants); the rest just over the eaves.
  // How high over the middle of its house a sign stands: just clear of the ridge.
  function townSignLift(label) {
    const ridge = { cathedral: 63, healerSign: 118, innSign: isJa() ? 122 : 134, smithSign: 82, herbalistSign: 76, schoolSign: 116, hallSign: 120 };
    return ridge[label] || townWallH(label) + 18;
  }

  function drawTownBuildingLabel(b, view, pills, hud) {
    if (!b || b.nosign || b.label === "well") return;
    const wallH = townWallH(b.label);
    // The cathedral's stands over its door, where it is seen from the road.
    const church = b.label === "cathedral";
    const p = church ? screenOf(b.x + b.w / 2, b.y + b.h) : screenOf(b.x + b.w / 2, b.y + b.h / 2);
    ctx.font = "600 11px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f5e6c8";
    let ty = p.y - townSignLift(b.label);
    const tw = ctx.measureText(t(b.label)).width;
    // Raised above the ridge but under the HUD (a phone's minimap): back down over the eaves.
    if (hud && townSignLift(b.label) > wallH + 18 && hud.some(function (r) {
      return p.x + tw / 2 > r.x && p.x - tw / 2 < r.x + r.w && ty + 3 > r.y && ty - 12 < r.y + r.h;
    })) ty = p.y - (wallH + 18);
    // A sign half off the stage edge read as "Kana Scho": slide it back inside (as NPC names
    // do) while any of it would show; a building well off screen keeps its sign off screen too.
    let x = p.x;
    if (view && x + tw / 2 > view.x && x - tw / 2 < view.x + view.w) {
      x = Math.max(view.x + tw / 2 + 4, Math.min(view.x + view.w - tw / 2 - 4, x));
    }
    ctx.strokeStyle = "rgba(8,6,16,0.82)";
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.strokeText(t(b.label), x, ty);
    ctx.fillText(t(b.label), x, ty);
    worldTags.push({ x: x - tw / 2 - 2, y: ty - 11, w: tw + 4, h: 14, sign: true });
    // NPC name pills step around signs too: on a phone "Herbalist" sat on "Kana School".
    if (pills) pills.push({ x: x - tw / 2 - 3, y: ty - 12, w: tw + 6, h: 16 });
  }

  // NPC name on a dark pill so it reads over grass, roofs and other labels; when the
  // hero is close, a second pill says how to talk (click, not type). The pills stay on
  // the canvas and step up above the HUD (orbs and belt, side buttons, top info, minimap)
  // so an NPC near the stage edge keeps a readable name.
  function npcHudBoxes() {
    const out = [];
    // World labels draw under render()'s zoom about the canvas centre: map canvas pixels
    // into that space.
    const crect = canvas.getBoundingClientRect();
    const f = canvas.width / Math.max(1, crect.width);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const box = function (x, y, w, h) {
      return { x: cx + (x - cx) / zoom, y: cy + (y - cy) / zoom, w: w / zoom, h: h / zoom };
    };
    out.view = box(0, 0, canvas.width, canvas.height);
    if (els.hud.hidden) return out;
    [".hell-panel", ".hell-spell-wrap", ".hell-top", ".hell-view", "#hell-guide-know", "#hell-guide-skip"].forEach(function (sel) {
      const el = document.querySelector(sel);
      if (!el || el.hidden) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      out.push(box((r.left - crect.left) * f, (r.top - crect.top) * f, r.width * f, r.height * f));
    });
    if (miniMap) out.push(box(miniMap.x0 - 6, miniMap.y0 - 6, miniMap.size + 12, miniMap.size + 12));
    return out;
  }

  const NPC_NAME_LIFT = 16;
  // Name and talk-hint pills: their height and, per font, the ink above and below the baseline.
  const PILL_H = 15;
  const pillInkCache = {};
  function pillInk(font) {
    if (pillInkCache[font]) return pillInkCache[font];
    ctx.font = font;
    const m = ctx.measureText("Hgyjpあ漢한");
    const ink = { a: m.actualBoundingBoxAscent || 8, d: m.actualBoundingBoxDescent || 2 };
    // Fonts still loading measure from a fallback: keep that guess only for this frame.
    if (!document.fonts || document.fonts.status === "loaded") pillInkCache[font] = ink;
    return ink;
  }
  // The first use of a label's fonts takes the browser a long moment: have it over with on the
  // title, not on the first steps in town.
  function warmLabels() {
    ctx.save();
    ["600 11px", "700 10px"].forEach(function (size) { pillInk(size + " DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif"); });
    ctx.restore();
  }
  function warmSoon() {
    if (window.requestIdleCallback) window.requestIdleCallback(warmLabels, { timeout: 1500 });
    else setTimeout(warmLabels, 600);
  }
  warmSoon();
  if (window.requestIdleCallback) window.requestIdleCallback(function () { makeGraph(); }, { timeout: 3000 });
  // The page does not wait for its fonts: once they are in, measure again.
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", function () {
      Object.keys(pillInkCache).forEach(function (f) { delete pillInkCache[f]; });
      warmSoon();
    });
  }
  const coarseMq = window.matchMedia ? window.matchMedia("(pointer: coarse)") : null;
  function coarsePointer() {
    return !!(coarseMq && coarseMq.matches);
  }
  function drawNpcLabel(n, hud) {
    const s = screenOf(n.x, n.y);
    const nameFont = "600 11px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    const hintFont = "700 10px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    const badge = WORDS && !isJa() && n.id === WORDS.NPC ? WORDS.badge() : KANA && n.id === KANA.NPC ? KANA.badge() : "";
    const name = t(n.id + "Name") + badge;
    const er = errands();
    let near = chebyshev(hero.x, hero.y, n.x, n.y) <= 2 && !(er && er.talking());
    // A phone has nothing to click: "Tap to talk" there.
    const talk = t(coarsePointer() ? "talkHintTouch" : "talkHint");
    ctx.font = nameFont;
    const nameW = ctx.measureText(name).width + 10;
    let w = nameW;
    if (near) {
      ctx.font = hintFont;
      w = Math.max(w, ctx.measureText(talk).width + 10);
    }
    // The group's box: name pill from y-11 to y+4, the talk pill 17 px above it. y starts
    // NPC_NAME_LIFT over the NPC's tile point: clear of hoods (top at -5) and the fox keeper's ears (-9).
    const view = hud && hud.view ? hud.view : { x: 0, w: canvas.width };
    // A townsperson wholly off the stage gets no name: clamped to the edge, those names stacked up
    // on whatever was there (a column of five on a phone, "Smith" on the games hall's roof).
    if (view.h && (s.y < view.y || s.y - 40 > view.y + view.h || s.x + 14 < view.x || s.x - 14 > view.x + view.w)) return;
    let x = Math.max(view.x + w / 2 + 3, Math.min(view.x + view.w - w / 2 - 3, s.x));
    let y = s.y - NPC_NAME_LIFT;
    const top = function () { return y - (near ? 33 : 18); };
    // An NPC at the stage's top edge (the Chronicler by the well): keep the name inside, not half cut off.
    if (view.h && top() < view.y + 2) y += view.y + 2 - top();
    // Two passes: stepping above the belt can land on the side buttons.
    for (let pass = 0; pass < 2; pass += 1) {
      (hud || []).forEach(function (r) {
        if (x + w / 2 <= r.x || x - w / 2 >= r.x + r.w) return;
        if (y + 5 <= r.y || top() >= r.y + r.h) return;
        // Above the box when there is room, else below it (the top info, the minimap).
        if (r.y - (y + 5 - top()) - 3 >= hud.view.y) y = r.y - 8;
        // The name alone fits under the box: drop the talk hint rather than step the name down onto
        // its NPC's head (zoomed in, the Jester's "Click or tap to talk" met the minimap).
        else if (near && pass === 0 && y - 18 >= r.y + r.h) { near = false; w = nameW; }
        else y = r.y + r.h + (near ? 33 : 18) + 3;
      });
    }
    // Two townspeople standing near each other ("Herbalist" over "Chronicler"): the later
    // pill steps up above the earlier one.
    if (hud && hud.pills) {
      // Every spot just above or below a pill in the way is a candidate; the nearest one clear of
      // all pills, signs and the HUD wins. (Stepping one pill at a time, four tries, could end on
      // a third: "Chronicler" under the Scribe's "Tap to talk" beside the Kana School sign.)
      // A spot lower than where the name starts would sit on its NPC's head (the Jester's name over
      // the Jester, pushed down by "Healer"), and one far above reads as nobody's: first the name
      // where it starts, with its talk hint or without, then spots above, and only then any clear spot.
      const y0 = y;
      // mode 0: only where it starts; 1: there or above; 2: anywhere clear.
      const fits = function (talkToo, mode) {
        const gh = talkToo ? 38 : 23; // group height, name pill bottom (y+5) to top
        const ww = talkToo ? w : nameW;
        const clear = function (yy) {
          const tt = yy - (gh - 5);
          if (tt < hud.view.y || yy + 5 > hud.view.y + hud.view.h) return false;
          const over = function (o) { return x + ww / 2 > o.x && x - ww / 2 < o.x + o.w && yy + 5 > o.y && tt < o.y + o.h; };
          return !hud.pills.some(over) && !hud.some(over);
        };
        if (clear(y0)) return y0;
        if (!mode) return null;
        const cands = [];
        hud.pills.forEach(function (o) {
          if (x + ww / 2 <= o.x || x - ww / 2 >= o.x + o.w) return;
          cands.push(o.y - 6);
          cands.push(o.y + o.h + gh - 5 + 2);
        });
        cands.sort(function (a, b2) { return Math.abs(a - y0) - Math.abs(b2 - y0); });
        for (let i = 0; i < cands.length; i += 1) {
          if ((mode === 2 || cands[i] <= y0 + 2) && clear(cands[i])) return cands[i];
        }
        return null;
      };
      let at = null;
      for (let mode = 0; mode < 3 && at === null; mode += 1) {
        at = fits(near, mode);
        if (at === null && near && mode < 2) {
          at = fits(false, mode);
          if (at !== null) { near = false; w = nameW; }
        }
      }
      if (at !== null) y = at;
      hud.pills.push({ x: x - w / 2, y: top(), w: w, h: y + 5 - top() });
    }
    // A name the HUD or another pill pushed well away from its NPC ("Healer" under the minimap,
    // over the games hall's barrel) is drawn faint, so it reads as that NPC's and not the spot's.
    const far = Math.abs(y - (s.y - NPC_NAME_LIFT)) > 30;
    if (far) ctx.globalAlpha = 0.55;
    // A pill is PILL_H tall from py-11 to py+4. Its text is centred on the box from the font's
    // ink (Latin capitals and descenders, kana, hangul measured together), so every name sits at
    // the same height in the middle: a fixed baseline at the box's foot left the glyphs touching it.
    function pill(text, py, color, font) {
      ctx.font = font;
      const pw = ctx.measureText(text).width + 10;
      const m = pillInk(font);
      const mid = py - 11 + PILL_H / 2;
      ctx.fillStyle = "rgba(8,8,12,0.66)";
      ctx.fillRect(x - pw / 2, py - 11, pw, PILL_H);
      ctx.fillStyle = color;
      ctx.fillText(text, x, mid + (m.a - m.d) / 2);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    pill(name, y, "#f5e6c8", nameFont);
    if (near) pill(talk, y - 17, "#6ee7c5", hintFont);
    ctx.globalAlpha = 1;
    worldTags.push({ x: x - w / 2, y: y - (near ? 28 : 11), w: w, h: near ? 32 : PILL_H });
  }

  function drawWorldLabels() {
    if (!level || (guide && guide.step !== "go")) return;
    // Signs and name pills are placed for the alphabetic baseline, whatever was drawn before them.
    ctx.textBaseline = "alphabetic";
    const hud = npcHudBoxes();
    hud.pills = [];
    if (level.dlvl === 0 && level.buildings) {
      level.buildings.forEach(function (b) { drawTownBuildingLabel(b, hud.view, hud.pills, hud); });
    }
    if (level.npcs && !(errands() && errands().party())) {
      level.npcs.forEach(function (n) { drawNpcLabel(n, hud); });
    }
  }

  function shadeHex(hex, k) {
    const n = parseInt(String(hex).slice(1), 16);
    if (isNaN(n)) return hex;
    const t = Math.max(0.08, Math.min(1, k));
    const r = Math.round(((n >> 16) & 255) * t);
    const g = Math.round(((n >> 8) & 255) * t);
    const b = Math.round((n & 255) * t);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function screenOf(x, y) {
    const p = iso(x, y);
    return { x: p.x - cam.x + canvas.width / 2, y: p.y - cam.y + canvas.height / 2 };
  }

  function drawStairMark(px, py, cell, down) {
    const s = Math.max(5, cell * 1.55);
    const cx = px + cell * 0.5;
    const cy = py + cell * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = down ? "#4a1414" : "#3a3010";
    ctx.strokeStyle = down ? "#fca5a5" : "#fde68a";
    ctx.lineWidth = Math.max(1, cell * 0.18);
    ctx.beginPath();
    ctx.rect(-s / 2, -s / 2, s, s);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = down ? "#fecaca" : "#fff1b8";
    ctx.lineWidth = Math.max(1.1, cell * 0.28);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const dir = down ? 1 : -1;
    for (let i = 0; i < 3; i += 1) {
      const y = dir * (-s * 0.28 + i * s * 0.26);
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, y);
      ctx.lineTo(0, y + dir * s * 0.2);
      ctx.lineTo(s * 0.3, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function eachStair(fn) {
    if (!level) return;
    for (let y = 0; y < level.h; y += 1) {
      for (let x = 0; x < level.w; x += 1) {
        const k = level.kind[y][x];
        if (k === KIND.stairsUp || k === KIND.stairsDown) fn(x, y, k === KIND.stairsDown);
      }
    }
  }

  function drawHeldWeapon(sx, sy, kind, face) {
    if (!kind || kind === "hand" || kind === "none") return;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(face || 1, 1);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.8;
    if (kind === "bow") {
      ctx.strokeStyle = "#8a5a28";
      ctx.beginPath();
      ctx.arc(9, 8, 7, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = "#e8dcc0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(9, 1.2);
      ctx.lineTo(9, 14.8);
      ctx.stroke();
    } else if (kind === "axe") {
      ctx.strokeStyle = "#8a5a28";
      ctx.beginPath();
      ctx.moveTo(5, 14);
      ctx.lineTo(12, 3);
      ctx.stroke();
      ctx.fillStyle = "#c4b49a";
      ctx.beginPath();
      ctx.moveTo(10, 1);
      ctx.lineTo(18, 5);
      ctx.lineTo(10, 8);
      ctx.closePath();
      ctx.fill();
    } else if (kind === "mace" || kind === "club") {
      ctx.strokeStyle = "#8a5a28";
      ctx.beginPath();
      ctx.moveTo(5, 14);
      ctx.lineTo(11, 4);
      ctx.stroke();
      ctx.fillStyle = "#6a4a24";
      ctx.beginPath();
      ctx.arc(12, 3, 3.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#d9d0c4";
      ctx.beginPath();
      ctx.moveTo(5, 13);
      ctx.lineTo(13, 2);
      ctx.stroke();
      ctx.fillStyle = "#c4b49a";
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(16, -1);
      ctx.lineTo(13, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPerson(sx, sy, opt) {
    const hurt = opt.hurt;
    const face = opt.face || 1;
    const y = sy + (opt.bob || 0);
    const skin = hurt ? "#f5a894" : (opt.skin || "#f2d2b6");
    const body = hurt ? "#b4665a" : (opt.body || "#6a8a4a");
    const pants = hurt ? "#6e3a36" : (opt.pants || "#3a4a30");
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 8, 3.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();
    ctx.save();
    ctx.translate(sx, y);
    ctx.scale(face, 1);
    ctx.fillStyle = pants;
    ctx.fillRect(-4.6, 13, 3.2, 6);
    ctx.fillRect(1.4, 13, 3.2, 6);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(8.5, 15);
    ctx.lineTo(-8.5, 15);
    ctx.closePath();
    ctx.fill();
    if (opt.apron) {
      ctx.fillStyle = opt.apron;
      ctx.fillRect(-6, 10, 12, 6);
    }
    if (opt.belt) {
      ctx.fillStyle = opt.belt;
      ctx.fillRect(-6.5, 11, 13, 2);
    }
    ctx.beginPath();
    ctx.arc(0, 1.4, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    if (opt.helm) {
      ctx.fillStyle = opt.helm;
      ctx.beginPath();
      ctx.arc(0, 0.4, 5.5, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-5.5, 0.2, 11, 2);
    }
    if (opt.hood) {
      ctx.fillStyle = opt.hood;
      ctx.beginPath();
      ctx.arc(0, 1, 6.1, Math.PI * 1.05, -0.05);
      ctx.fill();
    }
    if (opt.beard) {
      ctx.fillStyle = opt.beard;
      ctx.beginPath();
      ctx.ellipse(0, 5.2, 2.4, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (opt.shield) {
      ctx.save();
      ctx.translate(sx, y);
      ctx.scale(face, 1);
      ctx.beginPath();
      ctx.ellipse(-9, 12, 5.2, 6.6, -0.28, 0, Math.PI * 2);
      ctx.fillStyle = hurt ? "#fca5a5" : opt.shield;
      ctx.fill();
      ctx.strokeStyle = "#6a4a24";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    drawHeldWeapon(sx, y, opt.weapon, face);
    if (opt.book) {
      ctx.fillStyle = "#6a3030";
      ctx.fillRect(sx + face * 6, y + 8, 7, 5);
      ctx.strokeStyle = "#c9a227";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + face * 6, y + 8, 7, 5);
    }
    if (opt.staff) {
      ctx.strokeStyle = "#8a5a28";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx + face * 7, y + 16);
      ctx.lineTo(sx + face * 10, y - 4);
      ctx.stroke();
      ctx.fillStyle = opt.staff;
      ctx.beginPath();
      ctx.arc(sx + face * 10, y - 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function heroLook() {
    const kind = usingBow(hero) ? "bow" : (weaponOf(hero).wkind || "sword");
    return {
      hurt: hero.hurt > 0,
      face: hero.face || 1,
      // One soft step a tile. (Quicker, it looked as if the ground were bumpy.)
      bob: hero.moving ? -Math.abs(Math.sin(stride * Math.PI)) * 0.9 : 0,
      body: hero.armor ? "#5c6a48" : "#6a8a4a",
      pants: "#3a4a30",
      belt: "#c9a227",
      helm: hero.helm ? "#c4b49a" : null,
      shield: hero.shield && !isTwoHand(hero.weapon) ? "#c4a05a" : null,
      weapon: kind === "hand" ? null : kind
    };
  }
  function drawHeroFigure() {
    const s = screenOf(hero.px, hero.py);
    if (lunge.left > 0) {
      // Quickly in, slower back.
      const t = 1 - lunge.left / LUNGE;
      const k = t < 0.3 ? t / 0.3 : 1 - (t - 0.3) / 0.7;
      s.x += lunge.x * k;
      s.y += lunge.y * k;
    }
    drawPerson(s.x, s.y, heroLook());
    if (hero.hurt > 0) {
      // Hurt, and for this long unable to type: a red ring on the floor that closes as it ends.
      const k = Math.min(1, hero.hurt / (T.hitRecovery || 0.3));
      ctx.globalAlpha = 0.35 + 0.45 * k;
      ctx.strokeStyle = "#f0566a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 18, 9 + 6 * k, 4 + 3 * k, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (hero.miss > 0) {
      const face = hero.face || 1;
      ctx.globalAlpha = Math.min(1, hero.miss * 3);
      ctx.strokeStyle = "#fff7d6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(s.x + face * 14, s.y + 7, 13, face > 0 ? -1.1 : Math.PI - 1.1, face > 0 ? 1.1 : Math.PI + 1.1);
      ctx.stroke();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x + face * 4, s.y - 2);
      ctx.lineTo(s.x + face * 18, s.y + 16);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function drawNpcFigure(n) {
    const s = screenOf(n.x, n.y);
    const looks = {
      smith: { body: "#8a5a28", pants: "#3a2c22", apron: "#5c3a18", beard: "#c4b49a", weapon: "mace", face: 1 },
      healer: { body: "#3d6a4a", pants: "#244030", hood: "#2d5a3c", staff: "#e8dcc0", face: -1 },
      inn: { body: "#8a3a28", pants: "#3a2018", belt: "#c9a227", face: 1 },
      chronicler: { body: "#6a6458", pants: "#3a3830", hood: "#4a463c", book: true, beard: "#d9d0c4", face: -1 },
      herbalist: { body: "#5c3d6a", pants: "#3a243a", hood: "#4a2d58", staff: "#7dcea0", face: -1 },
      scribe: { body: "#2e4468", pants: "#1a2436", apron: "#e8e0cc", belt: "#a8323a", book: true, face: 1 },
      jester: { body: "#a8323a", pants: "#2e4468", hood: "#c9a227", belt: "#2e4468", face: 1 },
      keeper: { body: "#f1ece0", pants: "#a8323a", belt: "#a8323a", skin: "#f7f3ea", face: 1 }
    }[n.id] || { body: n.color || "#c4b49a", face: -1 };
    drawPerson(s.x, s.y, looks);
    if (n.id === "keeper") drawFoxMask(s.x, s.y);
  }

  // The festival keeper's fox mask: pointed ears and red marks over the face.
  function drawFoxMask(x, y) {
    ctx.fillStyle = "#f7f3ea";
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 2);
    ctx.lineTo(x - 3, y - 9);
    ctx.lineTo(x - 0.5, y - 3);
    ctx.moveTo(x + 5, y - 2);
    ctx.lineTo(x + 3, y - 9);
    ctx.lineTo(x + 0.5, y - 3);
    ctx.fill();
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 1);
    ctx.lineTo(x - 1.5, y + 2);
    ctx.moveTo(x + 4, y + 1);
    ctx.lineTo(x + 1.5, y + 2);
    ctx.stroke();
  }

  // The festival signpost: a wooden board with a red lantern mark and an arrow up the road
  // (west, which is up and to the left on screen).
  function drawFestSign(sg) {
    const s = screenOf(sg.x, sg.y);
    ctx.fillStyle = "#3a2618";
    ctx.fillRect(s.x - 1.5, s.y - 22, 3, 40);
    const label = t("festSign");
    ctx.font = "700 10px \"DM Sans\", \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    const w = Math.max(54, ctx.measureText(label).width + 30);
    const bx = s.x - w / 2;
    const by = s.y - 40;
    ctx.fillStyle = "#6b4a2c";
    ctx.fillRect(bx, by, w, 18);
    ctx.strokeStyle = "#2a1a10";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, w, 18);
    // The lantern mark.
    ctx.fillStyle = "#d9442e";
    ctx.beginPath();
    ctx.ellipse(bx + 9, by + 9, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f6ead2";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + 16, by + 9.5);
    // Back to the canvas default: left on "middle", every later label (NPC names, building signs)
    // was drawn ~3.5 px low, its text poking out of the bottom of its pill.
    ctx.textBaseline = "alphabetic";
    // The arrow, out past the board's left end, up the road.
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.moveTo(bx - 12, by - 2);
    ctx.lineTo(bx - 2, by + 1);
    ctx.lineTo(bx - 5, by + 4);
    ctx.lineTo(bx + 3, by + 12);
    ctx.lineTo(bx, by + 15);
    ctx.lineTo(bx - 8, by + 7);
    ctx.lineTo(bx - 11, by + 10);
    ctx.closePath();
    ctx.fill();
  }

  // Monster figures. Each family has its own painter, drawn in local space with
  // the feet at y=18 and the face toward +x; drawMonster flips it to face the
  // hero, scales it, and feeds it the walk, attack and hurt pose. From floor 2 on the
  // monsters wear the job their lines talk about (tie, white coat, chef hat...).
  const MON_FAMILY = {
    bub: "bub", mimo: "moth", zombie: "zombie", ghoul: "ghoul", scavenger: "beast", fiend: "fiend",
    skeleton: "skeleton", "skeleton-bow": "archer", captain: "knight", "corpse-axe": "axe",
    "fallen-spear": "imp", "fallen-sword": "imp", "carver-spear": "goblin", "carver-sword": "goblin"
  };
  const MON_SCALE = { imp: 0.8, goblin: 0.95, bub: 1.85, moth: 1.7 };
  const ATK_TIME = 0.28;

  function tint(hex, k) {
    const n = parseInt(String(hex).slice(1), 16);
    if (isNaN(n)) return hex;
    const f = function (c) { return Math.round(k < 1 ? c * k : c + (255 - c) * Math.min(1, k - 1)); };
    return "rgb(" + f((n >> 16) & 255) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")";
  }

  function monsterPalette(m, light) {
    if (!light) {
      const s = "#2a2420";
      return { body: s, dark: s, light: s, eye: null, k: function () { return s; } };
    }
    if (m.hurt > 0) {
      // Struck: warm and lighter for a moment, its own colours still there (it used to go all white).
      const up = 1 + 0.55 * Math.min(1, m.hurt / HIT_TIME);
      const own = m.type.color || "#888888";
      return { body: tint(own, up), dark: tint(own, up * 0.7), light: tint(own, 1.35 + up - 1), eye: "#fff1c9", k: function (c) { return tint(c, up); } };
    }
    const base = m.type.color || "#888888";
    return { body: base, dark: tint(base, 0.6), light: tint(base, 1.35), eye: "#ffd36a", k: function (c) { return c; } };
  }

  function mPoly(pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function mEll(x, y, rx, ry, rot, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function mLimb(x1, y1, x2, y2, w, col) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function mEyes(P, pts, r, col) {
    if (!P.eye) return;
    for (let i = 0; i < pts.length; i += 2) mEll(pts[i], pts[i + 1], r, r, 0, P.k(col || P.eye));
  }

  // Held weapons pivot at the hand: blades rest angled forward and are raised
  // back on the swing, spears thrust.
  function mWeapon(kind, hx, hy, a, P) {
    const wood = P.k("#7a5230");
    const metal = P.k("#aab2ba");
    ctx.save();
    ctx.translate(hx + (kind === "spear" || kind === "fork" ? a * 4 : 0), hy);
    ctx.rotate(kind === "spear" || kind === "fork" ? 1.15 : (kind === "cleaver" ? 1.1 : 0.7) - a * 1.4);
    if (kind === "spear" || kind === "fork") {
      mLimb(0, 7, 0, -11, 1.2, wood);
      if (kind === "fork") {
        mLimb(-2, -11, 2, -11, 1, metal);
        mLimb(-2, -11, -2, -15, 0.9, metal);
        mLimb(0, -11, 0, -16, 0.9, metal);
        mLimb(2, -11, 2, -15, 0.9, metal);
      } else mPoly([-1.7, -11, 0, -16, 1.7, -11], metal);
    } else if (kind === "cleaver") {
      mLimb(0, 2, 0, -2, 1.4, wood);
      mPoly([-1, -2, 4.5, -2, 4.5, -10, -1, -8.5], metal);
    } else if (kind === "axe") {
      mLimb(0, 7, 0, -12, 1.6, wood);
      mPoly([0, -12, 6.5, -14.5, 7.5, -7.5, 0, -8], metal);
    } else {
      mLimb(0, 1, 0, -11, 1.6, metal);
      mLimb(-2.2, 1, 2.2, 1, 1.2, wood);
    }
    ctx.restore();
  }

  function mTie(x, y, len, col) {
    mPoly([x - 0.8, y, x + 0.8, y, x + 1.1, y + len - 1.5, x, y + len, x - 1.1, y + len - 1.5], col);
  }

  function paintImp(P, o, job, kind) {
    const s = o.sw * 2;
    ctx.beginPath();
    ctx.moveTo(-3, 12);
    ctx.quadraticCurveTo(-11, 14, -10, 6);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = P.dark;
    ctx.stroke();
    mPoly([-10, 3.5, -12.5, 7, -8, 6.6], P.dark);
    if (job) { // student: school backpack
      mPoly([-6.5, 5.5, -2.5, 5, -2.5, 12.5, -6.5, 13], P.k("#3b6aa0"));
      mLimb(-2.5, 5.5, 1, 8.5, 0.8, P.k("#2a4a72"));
    }
    mLimb(-1.5, 13, -2 - s, 18, 1.8, P.dark);
    mLimb(1.5, 13, 2 + s, 18, 1.8, P.dark);
    mEll(0, 10, 4.6, 4.8, 0, P.body);
    mEll(1, 11, 2.6, 3, 0, P.light);
    mPoly([-3, 3, -7, 1.2, -3.4, 5.2], P.body);
    mEll(1, 3.5, 4.6, 4.3, 0, P.body);
    mPoly([-2.5, 0.6, -5, -5, -0.4, -0.4], P.dark);
    mPoly([2.4, 0, 4.6, -5.6, 4.9, 0.8], P.dark);
    mEyes(P, [2.6, 2.8, 4.7, 2.8], 0.9);
    if (P.eye) {
      ctx.beginPath();
      ctx.arc(3.6, 4.6, 1.7, 0.25, Math.PI - 0.25);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = P.k("#3a1208");
      ctx.stroke();
    }
    mWeapon(kind === "spear" ? "fork" : "sword", 5, 9, o.a, P);
    mLimb(1.5, 7.5, 5, 9 + o.a, 1.6, P.body);
  }

  function paintGoblin(P, o, job, kind) {
    const s = o.sw * 2.2;
    mLimb(-2, 12, -1 - s, 15, 2.2, P.dark);
    mLimb(-1 - s, 15, -3 - s, 18, 2, P.dark);
    mLimb(2, 12, 4 + s, 15, 2.2, P.dark);
    mLimb(4 + s, 15, 3 + s, 18, 2, P.dark);
    mEll(-0.5, 9, 6.2, 5.2, -0.35, P.body);
    mPoly([-5, 11, 4, 11, 5, 14.5, -5.5, 14.5], P.k(job ? "#2d3a4a" : "#4a3a2a"));
    if (job) { // bank clerk: white collar
      mPoly([1, 3.6, 6.5, 4.5, 5, 6.5, 1.5, 5.8], P.k("#f1ede6"));
    }
    mPoly([1.5, 3.5, -5, 0.5, 2.5, 6.5], P.body);
    mEll(4.5, 4.5, 4.4, 3.8, 0.1, P.body);
    mPoly([7.5, 4, 11.5, 6.4, 7.6, 7], P.light);
    mEyes(P, [5.5, 3.6, 7.6, 3.8], 0.85, "#c8f04a");
    if (job) { // green visor
      mPoly([1.2, 1.4, 9.5, 2, 10.5, 3.2, 1.6, 2.8], P.k("#2f8a50"));
    }
    mWeapon(kind === "spear" ? "spear" : "cleaver", 9.5, 11.5, o.a, P);
    mLimb(3, 7, 9.5, 11.5 + o.a, 2, P.body);
  }

  function paintZombie(P, o, job) {
    const s = o.sw * 1.6;
    const lean = o.moving ? 0.8 : 0;
    mLimb(-2.5, 13, -3 - s, 18, 2.6, P.k("#3d3a32"));
    mLimb(2.5, 13, 2.5 + s * 0.4, 18, 2.6, P.k("#3d3a32"));
    mLimb(-1, 7, 9, 9.5 - o.a * 2, 2.2, P.body);
    mPoly([-5.5 + lean, 4, 5 + lean, 4, 6, 15, -6, 15], P.k(job ? "#e8e2d2" : "#7d7466"));
    // torn hem
    mPoly([-6, 14.5, -4, 16.5, -2.5, 14.8, 0, 17, 2, 14.8, 4, 16.6, 6, 14.5], P.k(job ? "#e8e2d2" : "#7d7466"));
    mPoly([-3 + lean, 8, -0.5 + lean, 7.5, -1.5 + lean, 11], P.dark);
    if (job) mTie(1.5 + lean, 4.5, 8, P.k("#a32626")); // teacher
    mEll(1.5 + lean, 1, 4.9, 4.7, 0.3, P.body);
    mEll(3.4 + lean, 3.6, 1.4, 1, 0, P.k("#2a1a14"));
    mEyes(P, [3.8 + lean, 0, 1.6 + lean, -0.2], 0.85, "#e8e6c8");
    mLimb(0, 7, 10 + o.a * 3, 7.5 - o.a * 2, 2.2, P.body);
  }

  function paintGhoul(P, o, job) {
    const s = o.sw * 2;
    mLimb(-1.5, 12, 1 - s, 15, 1.8, P.dark);
    mLimb(1 - s, 15, -1 - s, 18, 1.6, P.dark);
    mLimb(1.5, 12, 4 + s, 15, 1.8, P.dark);
    mLimb(4 + s, 15, 3 + s, 18, 1.6, P.dark);
    mLimb(0, 6, 7, 13, 1.5, P.dark);
    mEll(0.5, 8.5, 3.8, 6, 0.55, P.body);
    if (job) { // doctor: white coat and stethoscope
      mEll(0.3, 9.2, 4.4, 6.6, 0.55, P.k("#f1ede6"));
      mPoly([-3.5, 11, 1.5, 13, -1, 15.5, -5, 14], P.k("#f1ede6"));
      mLimb(2.6, 4.6, -0.6, 13.5, 0.6, P.k("#c9c2b4"));
      ctx.beginPath();
      ctx.arc(2.8, 6.5, 2.2, 0.2, Math.PI - 0.2);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = P.k("#2a2a2a");
      ctx.stroke();
    } else if (P.eye) {
      for (let i = 0; i < 3; i += 1) mLimb(-1 + i, 6 + i * 2, 2.5 + i, 6.5 + i * 2, 0.5, P.dark);
    }
    mEll(5, 4.5, 3.6, 3.2, 0.2, P.body);
    mLimb(5, 6.6, 8, 6.4, 0.6, P.k("#efe6d0"));
    mEyes(P, [6, 3.6, 7.6, 3.9], 0.75, "#d8f3ff");
    const hx = 9 + o.a * 3;
    const hy = 12 - o.a * 3;
    mLimb(2.5, 6, hx, hy, 1.5, P.body);
    for (let i = -1; i <= 1; i += 1) mLimb(hx, hy, hx + 2.4, hy + i * 1.2 + 0.6, 0.6, P.light);
  }

  function paintSkeleton(P, o, job, kind) {
    const bone = P.body;
    const s = o.sw * 2;
    const h = kind === "archer" ? 0.85 : kind === "axe" ? 1.25 : 1;
    if (kind === "knight") { // ragged cape
      mPoly([-2, 4, -7.5, 15, -5, 14, -3.5, 16, -1.5, 14.5, 1, 15.5, 1.5, 5], P.k(job ? "#1c1c24" : "#6a1f24"));
    }
    if (kind === "archer") { // quiver on the back
      mPoly([-4.5, 4, -2, 3.2, -1, 11, -3.5, 11.6], P.k("#6a4a2a"));
      mLimb(-3.4, 3.4, -4.6, 1, 0.6, P.k("#d9d0c4"));
      mLimb(-2.4, 3.1, -2.9, 0.6, 0.6, P.k("#d9d0c4"));
    }
    mLimb(-1.5, 12, -1.8 - s * 0.6, 15, 1.4 * h, bone);
    mLimb(-1.8 - s * 0.6, 15, -2 - s, 18, 1.3 * h, bone);
    mLimb(1.5, 12, 1.8 + s * 0.6, 15, 1.4 * h, bone);
    mLimb(1.8 + s * 0.6, 15, 2 + s, 18, 1.3 * h, bone);
    mEll(0, 12, 2.6 * h, 1.4, 0, bone);
    mLimb(0, 12, 0, 5, 1.1, bone);
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = bone;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 6.4 + i * 1.6, (3.6 - i * 0.5) * h, 1, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (kind === "axe" && P.eye) { // rotted flesh still on the bones
      mEll(-1.5, 8, 1.6, 1.2, 0.4, P.k("#6b4a3a"));
      mEll(1.8, 13.5, 1.2, 0.9, 0, P.k("#6b4a3a"));
    }
    if (job && kind === "axe") { // cook: apron
      mPoly([-3, 8, 3, 8, 3.8, 15, -3.8, 15], P.k("#f1ede6"));
    }
    if (job && kind === "skeleton") { // office worker: tie and badge
      mTie(0.6, 4.6, 7, P.k("#2b4c8a"));
      mPoly([2.2, 7, 4, 7, 4, 9.2, 2.2, 9.2], P.k("#f1ede6"));
    }
    // skull and jaw
    mEll(0.8, 1.2, 4.2, 4.2, 0, bone);
    mPoly([-1, 3.8, 4.2, 3.8, 3.4, 6.2, 0, 6.2], bone);
    if (P.eye) {
      mEll(2.4, 0.9, 1.1, 1.3, 0, P.k("#1a1210"));
      mEll(-0.4, 0.9, 1, 1.2, 0, P.k("#1a1210"));
      mEyes(P, [2.5, 1, -0.3, 1], 0.45, "#ff6a3d");
      mLimb(0.4, 5, 3.4, 5, 0.5, P.k("#1a1210"));
    }
    if (kind === "knight") {
      if (job) { // professor: mortarboard
        mPoly([-4, -2.4, 1, -4.6, 6, -2.4, 1, -0.6], P.k("#1c1c24"));
        mEll(1, -1.8, 3.2, 1.2, 0, P.k("#1c1c24"));
        mLimb(5.5, -2.4, 6.5, 2, 0.6, P.k("#e0b13a"));
      } else { // open-faced iron helm
        ctx.beginPath();
        ctx.arc(0.8, 0.8, 4.6, Math.PI * 1.02, Math.PI * 1.98);
        ctx.lineTo(5.4, -0.4);
        ctx.lineTo(-3.8, -0.4);
        ctx.closePath();
        ctx.fillStyle = P.k("#7b848e");
        ctx.fill();
        mLimb(0.8, -3.8, 0.8, -6, 1.2, P.k("#a32626"));
      }
    }
    if (job && kind === "archer") { // driver: peaked cap
      mEll(0.8, -1.8, 4.3, 2.2, 0, P.k("#22406a"));
      mPoly([3, -1, 7.6, -0.4, 4, 0.6], P.k("#152a48"));
    }
    if (job && kind === "axe") { // chef hat
      mEll(0.8, -3, 3.6, 2.8, 0, P.k("#f7f4ee"));
      mPoly([-2.4, -2, 4, -2, 4, 0, -2.4, 0], P.k("#f7f4ee"));
    }
    // arms and gear
    if (kind === "archer") {
      const pull = o.a * 3;
      ctx.beginPath();
      ctx.arc(7, 7, 6.5, -1.2, 1.2);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = P.k("#8a5a28");
      ctx.stroke();
      mLimb(9.4, 0.9 , 7 - pull, 7, 0.5, P.k("#e8dcc0"));
      mLimb(7 - pull, 7, 9.4, 13.1, 0.5, P.k("#e8dcc0"));
      mLimb(0.5, 5.5, 9.5, 7, 1, bone);
      mLimb(-0.5, 5.5, 5 - pull, 7, 1, bone);
    } else if (kind === "knight") {
      mLimb(0, 5.5, 6, 9 - o.a, 1.2, bone);
      mWeapon("sword", 6, 9 - o.a, o.a, P);
      if (job) mPoly([-6, 7, -1, 7, -1, 11.5, -6, 11.5], P.k("#6a3030"));
      else mPoly([-6.5, 5, -1.5, 5, -1.5, 10, -4, 13.5, -6.5, 10], P.k("#8a6a3a"));
    } else {
      mLimb(0, 5.5, 6, 10 + o.a, 1.1 * h, bone);
      mWeapon(kind === "axe" ? "axe" : "sword", 6, 10 + o.a, o.a, P);
    }
  }

  function paintBeast(P, o, job) {
    const s = o.sw * 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, 9);
    ctx.quadraticCurveTo(-14, 7, -13, 3);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = P.dark;
    ctx.stroke();
    mLimb(-5, 12, -6 - s, 18, 1.8, P.dark);
    mLimb(4, 12, 5 + s, 18, 1.8, P.dark);
    mEll(-0.5, 10.5, 8.2, 4.4, -0.08, P.body);
    mEll(0, 12.5, 6, 2, 0, P.light);
    for (let i = 0; i < 4; i += 1) mPoly([-6 + i * 3, 7 - i * 0.2, -4.5 + i * 3, 3.6 - i * 0.3, -3 + i * 3, 7 - i * 0.3], P.dark);
    mLimb(-4, 12, -3 + s, 18, 1.8, P.body);
    mLimb(5, 12, 6 - s, 18, 1.8, P.body);
    const hx = 9 + o.a * 3;
    mEll(hx, 7.5, 4.2, 3.2, -0.2, P.body);
    mPoly([hx + 2, 6.4, hx + 7, 8.6, hx + 2.4, 10], P.body);
    mPoly([hx - 2.2, 5.2, hx - 1.5, 1.4, hx + 0.6, 4.8], P.dark);
    mEyes(P, [hx + 1.6, 6.4], 0.8, "#ffb347");
    if (P.eye) mLimb(hx + 3, 9.2, hx + 6, 9, 0.5, P.k("#2a1a14"));
    if (job) { // store worker: shop cap
      mEll(hx - 0.4, 4.6, 3, 1.6, -0.2, P.k("#b91c1c"));
      mPoly([hx + 1.6, 4.6, hx + 5, 5.4, hx + 1.8, 5.9], P.k("#7f1414"));
    }
  }

  function paintFiend(P, o, job) {
    const flap = Math.sin(o.t * 7) * 1.5;
    const wing = P.k(P.eye ? tint(P.body, 0.45) : P.body);
    mPoly([-1, 5, -9, -2 + flap, -11, 4 + flap, -8.5, 3.5 + flap, -8, 8, -5, 6.5, -2, 10], wing);
    const s = o.sw * 2;
    ctx.beginPath();
    ctx.moveTo(-2, 13);
    ctx.quadraticCurveTo(-8, 17, -9, 12);
    ctx.lineWidth = 1;
    ctx.strokeStyle = P.dark;
    ctx.stroke();
    mPoly([-9, 10, -11, 12, -8, 13], P.dark);
    mLimb(-1.5, 12, 0 - s, 15, 1.9, P.dark);
    mLimb(0 - s, 15, -2 - s, 18, 1.6, P.dark);
    mLimb(1.5, 12, 3 + s, 15, 1.9, P.dark);
    mLimb(3 + s, 15, 1.5 + s, 18, 1.6, P.dark);
    mPoly([-4, 4.5, 4, 4.5, 2.5, 13, -2.5, 13], P.body);
    if (job) { // late for work: tie and briefcase
      mTie(0.2, 5, 6.5, P.k("#1c1c24"));
    }
    mEll(0.8, 1.6, 3.9, 3.9, 0, P.body);
    mPoly([-2, -0.8, -3.2, -6, 0, -1.6], P.k("#e8dcc0"));
    mPoly([2.4, -1.2, 5.2, -6, 4, -0.2], P.k("#e8dcc0"));
    mEyes(P, [2.2, 1.2, 4.1, 1.3], 0.8, "#ff9a2e");
    const hx = 7 + o.a * 3;
    const hy = 9 - o.a * 2;
    mLimb(2.5, 6, hx, hy, 1.5, P.body);
    for (let i = -1; i <= 1; i += 1) mLimb(hx, hy, hx + 2, hy + i * 1.1 - 0.4, 0.6, P.k("#e8dcc0"));
    if (job) mPoly([-6.5, 9, -1.5, 9, -1.5, 13, -6.5, 13], P.k("#6a4423"));
  }

  function paintBub(P, o) {
    const s = o.sw * 1.4;
    const suit = P.k("#2a3140");
    mLimb(-2.5, 13, -3 - s, 18, 3, P.k("#1f2430"));
    mLimb(2.5, 13, 3 + s, 18, 3, P.k("#1f2430"));
    mLimb(-6, 6, -8.5, 12, 3, suit);
    mEll(-8.6, 12.6, 2.1, 2.1, 0, P.body);
    mPoly([-7.5, 4, 7.5, 4, 8.8, 14.5, -8.8, 14.5], suit);
    mEll(0.5, 11.5, 6.5, 3.8, 0, suit);
    mPoly([-2.4, 4, 2.4, 4, 0, 10], P.k("#f1ede6"));
    mTie(0, 4.6, 6.4, P.k("#b91c1c"));
    mPoly([-7.5, 4, -2.4, 4, -3.5, 9], P.k("#3a4356"));
    mPoly([7.5, 4, 2.4, 4, 3.5, 9], P.k("#3a4356"));
    mPoly([-8, -3, -10.5, -9, -5.5, -3.4], P.k("#e8dcc0"));
    mPoly([8, -3, 10.5, -9, 5.5, -3.4], P.k("#e8dcc0"));
    mEll(0, -0.5, 6.4, 5.4, 0, P.body);
    if (P.eye) {
      mLimb(0.6, -2.4, 4.8, -3.6, 1, P.k("#140c08"));
      mLimb(-0.6, -2.4, -4.8, -3.6, 1, P.k("#140c08"));
      mEyes(P, [2.8, -1.3, -2.8, -1.3], 0.95, "#ff3b2e");
      mPoly([-3.2, 1.8, 3.2, 1.8, 2.4, 3.6, -2.4, 3.6], P.k("#140c08"));
      for (let i = -2; i <= 2; i += 1) mPoly([i * 1.2 - 0.4, 1.8, i * 1.2 + 0.4, 1.8, i * 1.2, 2.8], P.k("#efe6d0"));
    }
    const hx = 10 + o.a * 3;
    const hy = 11 - o.a * 3;
    mLimb(6.5, 6, hx, hy, 3, suit);
    mEll(hx + 0.6, hy + 0.4, 2.3, 2.3, 0, P.body);
  }

  // Mimo: a moth in a long robe, her wings open behind her, a cup of tea in her hand. When she
  // lets her dust fall the wings go up.
  function paintMoth(P, o) {
    const beat = Math.sin(o.t * 2.6) * 0.07 + o.a * 0.34;
    const robe = P.k("#5b3a6e");
    const fur = P.k("#f3ead9");
    [-1, 1].forEach(function (d) {
      ctx.save();
      ctx.translate(d * 2.5, 5);
      ctx.scale(d, 1);
      // The lower wing, then the upper one over it.
      ctx.save();
      ctx.rotate(0.42 - beat * 0.6);
      mEll(7, 3.6, 7.2, 4.3, 0.25, P.dark);
      mEll(7.2, 3.4, 5.9, 3.2, 0.25, P.k("#e3b9c9"));
      ctx.restore();
      ctx.rotate(-0.42 - beat);
      ctx.beginPath();
      ctx.moveTo(0, 1.6);
      ctx.bezierCurveTo(3, -7.5, 13, -8.5, 16.4, -3.6);
      ctx.bezierCurveTo(16.6, 1.4, 10, 4.8, 0, 2.6);
      ctx.closePath();
      ctx.fillStyle = P.body;
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = P.dark;
      ctx.stroke();
      mEll(10.6, -2, 2.7, 2.5, 0, P.k("#f3dba2"));
      mEll(10.6, -2, 1.5, 1.4, 0, P.k("#4a2d5e"));
      mEll(10.2, -2.5, 0.45, 0.45, 0, P.k("#fff8e6"));
      ctx.restore();
    });
    const s = o.sw * 0.9;
    mPoly([-3.8, 5, 3.8, 5, 7 + s, 17.6, -7 + s, 17.6], robe);
    mPoly([-1.1, 5, 1.1, 5, 2.4 + s, 17.6, -2.4 + s, 17.6], P.k("#7d5590"));
    mEll(s, 17.4, 7, 1.5, 0, P.k("#e9c67f"));
    // The free arm, then the one with the cup.
    mLimb(-3.6, 7, -5.6, 11.4 - o.a * 7, 2, fur);
    const hx = 7.4;
    const hy = 9.6 - o.a * 2;
    mLimb(3.4, 7, hx, hy, 2, fur);
    mPoly([hx - 0.4, hy - 2.7, hx + 4, hy - 2.7, hx + 3.3, hy + 0.6, hx + 0.3, hy + 0.6], P.k("#f8f3e8"));
    mEll(hx + 1.8, hy - 2.7, 2.2, 0.65, 0, P.k("#b7793a"));
    // A thick collar of fur, the head, two feathers of antennae.
    [[-3.6, 4.6], [3.6, 4.6], [-1.8, 5.7], [1.8, 5.7], [0, 6]].forEach(function (c) { mEll(c[0], c[1], 2.4, 1.9, 0, fur); });
    [-1, 1].forEach(function (d) {
      const w = o.moving ? 0 : Math.sin(o.t * 1.7) * 0.3;
      mLimb(d * 1.6, -3.4, d * 5 + w, -8.6, 0.7, P.k("#8a6a4a"));
      for (let i = 1; i <= 4; i += 1) {
        const x = d * (1.6 + i * 0.85) + w * i / 4;
        const y = -3.4 - i * 1.3;
        mLimb(x, y, x + d * 1.7, y + 0.5, 0.5, P.k("#8a6a4a"));
      }
    });
    mEll(0, 0, 4.7, 4.3, 0, fur);
    if (P.eye) {
      mEll(2.5, 0, 1.35, 1.8, 0, P.k("#2a1838"));
      mEll(-1.8, 0, 1.35, 1.8, 0, P.k("#2a1838"));
      mEll(2.9, -0.7, 0.45, 0.5, 0, "#ffffff");
      mEll(-1.4, -0.7, 0.45, 0.5, 0, "#ffffff");
      mEll(3.7, 1.9, 0.8, 0.45, 0, P.k("#eab0b4"));
      mEll(-3, 1.9, 0.8, 0.45, 0, P.k("#eab0b4"));
      mLimb(0, 2.3, 0.9, 2.3, 0.45, P.k("#7a4654"));
    }
  }

  function paintMonster(type, P, o, job) {
    const fam = MON_FAMILY[type.id] || "skeleton";
    const kind = (type.id || "").indexOf("spear") >= 0 ? "spear" : "sword";
    if (fam === "imp") paintImp(P, o, job, kind);
    else if (fam === "goblin") paintGoblin(P, o, job, kind);
    else if (fam === "zombie") paintZombie(P, o, job);
    else if (fam === "ghoul") paintGhoul(P, o, job);
    else if (fam === "beast") paintBeast(P, o, job);
    else if (fam === "fiend") paintFiend(P, o, job);
    else if (fam === "bub") paintBub(P, o);
    else if (fam === "moth") paintMoth(P, o);
    else paintSkeleton(P, o, job, fam);
  }

  // Debug: every monster type drawn large on the game canvas (until the next frame).
  function monsterLineup(opt) {
    opt = opt || {};
    const seen = {};
    const types = DATA.monsters.filter(function (tp) {
      if (seen[tp.id] || (opt.ids && opt.ids.indexOf(tp.id) < 0)) return false;
      seen[tp.id] = true;
      return true;
    });
    const cols = opt.cols || 6;
    const cw = canvas.width / cols;
    const rh = canvas.height / Math.ceil(types.length / cols);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#3a332c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    types.forEach(function (tp, i) {
      const k = (opt.scale || 3) * (MON_SCALE[MON_FAMILY[tp.id]] || 1);
      const P = monsterPalette({ type: tp, hurt: opt.hurt ? 0.1 : 0 }, !opt.dark);
      ctx.save();
      ctx.translate(cw * (i % cols) + cw / 2, rh * Math.floor(i / cols) + rh * 0.8);
      ctx.scale(k, k);
      ctx.translate(0, -18);
      paintMonster(tp, P, { t: 0, moving: !!opt.walk, sw: opt.walk ? 1 : 0, a: opt.atk ? 1 : 0 }, !!opt.job);
      ctx.restore();
      ctx.fillStyle = "#f5e6c8";
      ctx.font = "600 12px DM Sans, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(tp.name + " (" + tp.id + ")", cw * (i % cols) + cw / 2, rh * Math.floor(i / cols) + rh * 0.95);
    });
    ctx.restore();
    return canvas.toDataURL("image/png");
  }

  function drawMonster(m) {
    if (INK.hides(m)) return;
    const s = screenOf(m.px, m.py);
    const light = lit[m.y] && lit[m.y][m.x];
    const fam = MON_FAMILY[m.type.id] || "skeleton";
    const sc = MON_SCALE[fam] || 1;
    const now = performance.now() / 1000;
    if (m.anim == null) {
      m.anim = Math.random() * 6;
      m.walk = 0;
      m.lastPx = m.px;
      m.lastPy = m.py;
      m.face = 1;
    }
    const moved = Math.hypot(m.px - m.lastPx, m.py - m.lastPy);
    m.lastPx = m.px;
    m.lastPy = m.py;
    m.walk += moved * 9;
    m.moving = moved > 0.0005 ? 0.25 : Math.max(0, (m.moving || 0) - 1 / 60);
    const hs = screenOf(hero.px, hero.py);
    if (Math.abs(hs.x - s.x) > 2) m.face = hs.x >= s.x ? 1 : -1;
    const a = m.atk > 0 ? Math.sin((1 - m.atk / ATK_TIME) * Math.PI) : 0;
    const o = {
      t: now + m.anim,
      moving: m.moving > 0,
      sw: m.moving > 0 ? Math.sin(m.walk) : 0,
      a: a
    };
    const bob = m.moving > 0 ? -Math.abs(Math.sin(m.walk)) * 1.2 : Math.sin(o.t * 2.2) * 0.6;
    // A hit throws it back and tips it over a little; a wrong key only makes it shrug.
    const hit = m.hurt > 0 && !stillScene() ? Math.min(1, m.hurt / HIT_TIME) : 0;
    const pose = hit ? INK.flinch(fam, hit) : null;
    const knock = (pose ? pose.x : 0) + (m.slip > 0 && !stillScene() ? Math.sin(m.slip * 90) * 1.2 : 0);
    const job = !!(level && level.dlvl >= 2);
    const P = monsterPalette(m, light);
    SCENE.shadow(m.px, m.py, Math.min(1.7, sc) * 1.05, 0.7);
    ctx.save();
    ctx.translate(s.x + (knock + a * 2) * m.face, s.y + 18 + bob + (pose ? pose.y : 0));
    ctx.scale(m.face * sc, sc);
    if (pose) {
      ctx.rotate(pose.r);
      ctx.scale(pose.sx, pose.sy);
    }
    ctx.translate(0, -18);
    paintMonster(m.type, P, o, job);
    ctx.restore();
    if (m.type.boss && light) {
      ctx.fillStyle = "#f5e6c8";
      ctx.font = "700 11px DM Sans, sans-serif";
      ctx.textAlign = "center";
      const bossName = localName(m.type.id, m.type.name || "Bub");
      // Mimo is less tall: her name sits lower, which leaves room for her line above it on a phone.
      const nameY = s.y - (m.type.id === "mimo" ? 30 : 36);
      ctx.fillText(bossName, s.x, nameY);
      const bw = ctx.measureText(bossName).width;
      worldTags.push({ x: s.x - bw / 2 - 2, y: nameY - 11, w: bw + 4, h: 14 });
    }
    if (target === m && light) {
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 18, 12 * Math.min(1.6, sc), 5 * Math.min(1.6, sc), 0, 0, Math.PI * 2);
      ctx.strokeStyle = "#6ee7c5";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // A beaten monster folds into a paper figure of itself and flutters off (language-hell-ink.js).
  function drawFallen(f) {
    if (f.level !== level) return;
    const m = f.mon;
    const s = screenOf(f.x, f.y);
    const fam = MON_FAMILY[m.type.id] || "skeleton";
    let age = FX_LIFE.fall - f.life;
    if (f.late && age < 0.73) {
      if (age + f.late > 0.6) return; // inside the picture
      age = Math.min(0.3, age + f.late);
    }
    INK.fold(age, s.x, s.y + 18, {
      big: f.late ? 1.7 : 1, fam: fam, colour: m.type.color || "#888888", face: m.face || 1, scale: MON_SCALE[fam] || 1, way: f.way || 0,
      paint: function () { paintMonster(m.type, monsterPalette({ type: m.type, hurt: 0 }, 1), { t: 0, moving: false, sw: 0, a: 0 }, level.dlvl >= 2); }
    });
  }

  // The strokes, rings and motes of a fight. True when f was one of those.
  function drawFightFx(f) {
    if (f.kind !== "arrow" && f.kind !== "ring" && f.kind !== "fall") return false;
    const s = screenOf(f.x, f.y);
    const t = Math.min(1, 1 - f.life / FX_LIFE[f.kind]);
    const still = stillScene();
    ctx.save();
    if (f.kind === "arrow") {
      const a = screenOf(f.fromX, f.fromY);
      const tail = Math.max(0, t - 0.45);
      ctx.strokeStyle = "#ffe9b8";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(a.x + (s.x - a.x) * tail, a.y + 6 + (s.y - a.y) * tail);
      ctx.lineTo(a.x + (s.x - a.x) * t, a.y + 6 + (s.y - a.y) * t);
      ctx.stroke();
    } else if (f.kind === "ring") {
      const grown = still ? 0.8 : 1 - (1 - t) * (1 - t);
      ctx.strokeStyle = "rgba(" + f.rgb + "," + (0.75 * (1 - t)).toFixed(3) + ")";
      ctx.lineWidth = 2.4 * (1 - t) + 0.4;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 18, 8 + 20 * grown, 4 + 10 * grown, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (!still && f.level === level) {
      // What is left of it drifts over to the hero.
      const h = screenOf(hero.px, hero.py);
      ctx.globalCompositeOperation = "lighter";
      for (let n = 0; n < 7; n += 1) {
        const k = Math.max(0, Math.min(1, (FX_LIFE.fall - f.life) * 2 - 1.3 - n * 0.07));
        if (!k || k >= 1) continue;
        const go = k * k;
        const ang = n * 2.4;
        const x = s.x + Math.cos(ang) * 11 * Math.sqrt(k) * (1 - go) + (h.x - s.x) * go;
        const y = s.y + 8 + Math.sin(ang) * 7 * (1 - go) - Math.sin(k * Math.PI) * 14 + (h.y - s.y) * go;
        SCENE.glow("255,214,120", x, y, 2.6, 0.95 * (1 - go * 0.6));
      }
    }
    ctx.restore();
    return true;
  }

  function drawChest(sx, sy, opened, k) {
    const wood = shadeHex("#8a5a28", k);
    const woodDark = shadeHex("#5c3a18", k);
    const lid = shadeHex("#c48a3a", k);
    const band = shadeHex("#d4a017", k);
    const inside = shadeHex("#1a1008", k);
    const yb = sy + 16;
    ctx.fillStyle = woodDark;
    ctx.fillRect(sx - 11, yb - 8, 22, 8);
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(sx + 11, yb);
    ctx.lineTo(sx + 16, yb - 4);
    ctx.lineTo(sx + 16, yb - 12);
    ctx.lineTo(sx + 11, yb - 8);
    ctx.closePath();
    ctx.fill();
    if (opened) {
      ctx.fillStyle = inside;
      ctx.beginPath();
      ctx.moveTo(sx - 11, yb - 8);
      ctx.lineTo(sx + 11, yb - 8);
      ctx.lineTo(sx + 16, yb - 12);
      ctx.lineTo(sx - 6, yb - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = lid;
      ctx.beginPath();
      ctx.moveTo(sx - 7, yb - 12);
      ctx.lineTo(sx + 16, yb - 12);
      ctx.lineTo(sx + 14, yb - 21);
      ctx.lineTo(sx - 9, yb - 21);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = band;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sx + 4, yb - 12);
      ctx.lineTo(sx + 3, yb - 21);
      ctx.stroke();
    } else {
      ctx.fillStyle = lid;
      ctx.beginPath();
      ctx.moveTo(sx - 11, yb - 8);
      ctx.lineTo(sx + 11, yb - 8);
      ctx.lineTo(sx + 16, yb - 12);
      ctx.lineTo(sx - 6, yb - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = band;
      ctx.fillRect(sx - 2, yb - 10, 4, 5);
      ctx.fillRect(sx - 10, yb - 7, 20, 1.4);
    }
  }

  function drawBarrel(sx, sy, smashed, k) {
    const wood = shadeHex("#6a3a18", k);
    const woodLite = shadeHex("#8a5a28", k);
    const hoop = shadeHex("#c4a070", k);
    const dark = shadeHex("#2a1810", k);
    if (smashed) {
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 16, 10, 3.6, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = woodLite;
      const staves = [-9, -4, 1, 6, 10];
      staves.forEach(function (dx, i) {
        ctx.save();
        ctx.translate(sx + dx, sy + 14);
        ctx.rotate((i - 2) * 0.32);
        ctx.fillRect(-1.4, -7, 2.8, 11);
        ctx.restore();
      });
      ctx.strokeStyle = hoop;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sx + 2, sy + 17, 7, 2.4, 0.45, 0.15, 2.7);
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(sx - 1, sy + 15, 3.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy + 6);
    ctx.quadraticCurveTo(sx - 11, sy + 12, sx - 7, sy + 16);
    ctx.lineTo(sx + 7, sy + 16);
    ctx.quadraticCurveTo(sx + 11, sy + 12, sx + 7, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = woodLite;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 6, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 6, 4, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hoop;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 9, 8.2, 3.1, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, sy + 14, 8.2, 3.1, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawGroundItem(sx, sy, it) {
    const id = spriteId(it);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 16, 8, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fill();
    if (id === "gold") {
      ctx.fillStyle = "#d4a017";
      ctx.beginPath();
      ctx.ellipse(sx - 4, sy + 10, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.ellipse(sx + 3, sy + 8, 5.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (id === "heal" || id === "mana") {
      ctx.fillStyle = "#c4b49a";
      ctx.fillRect(sx - 3, sy - 2, 6, 5);
      ctx.fillStyle = id === "heal" ? "#e11d48" : "#38bdf8";
      ctx.fillRect(sx - 4, sy + 3, 8, 10);
      ctx.fillStyle = "#d9d0c4";
      ctx.fillRect(sx - 2, sy - 4, 4, 3);
      return;
    }
    if (id === "short-bow") {
      ctx.strokeStyle = "#8a5a28";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + 2, sy + 6, 10, -0.8, 0.8);
      ctx.stroke();
      ctx.strokeStyle = "#d9d0c4";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy - 2);
      ctx.lineTo(sx - 2, sy + 14);
      ctx.stroke();
      return;
    }
    if (id === "buckler" || id === "small-shield" || id === "large-shield") {
      ctx.fillStyle = "#8a5a28";
      ctx.beginPath();
      ctx.arc(sx, sy + 6, id === "buckler" ? 8 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d4a017";
      ctx.beginPath();
      ctx.arc(sx, sy + 6, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (id === "cap" || id === "skull-cap") {
      ctx.fillStyle = "#8a7358";
      ctx.beginPath();
      ctx.ellipse(sx, sy + 6, 9, 6, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(sx - 9, sy + 6, 18, 4);
      return;
    }
    if (id === "rags" || id === "cape" || id === "cloak") {
      ctx.fillStyle = id === "cloak" ? "#3d2a22" : "#6a5340";
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx + 6, sy);
      ctx.lineTo(sx + 9, sy + 16);
      ctx.lineTo(sx - 9, sy + 16);
      ctx.closePath();
      ctx.fill();
      return;
    }
    ctx.fillStyle = "#6a4a24";
    ctx.fillRect(sx - 1.5, sy + 2, 3, 14);
    ctx.fillStyle = id === "club" || id === "mace" ? "#8a5a28" : "#d9d0c4";
    if (id === "club" || id === "mace") {
      ctx.beginPath();
      ctx.arc(sx, sy + 2, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === "small-axe") {
      ctx.fillStyle = "#c4b49a";
      ctx.beginPath();
      ctx.moveTo(sx + 1, sy);
      ctx.lineTo(sx + 10, sy + 4);
      ctx.lineTo(sx + 1, sy + 8);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy + 16);
      ctx.lineTo(sx + 2, sy + 16);
      ctx.lineTo(sx + 1, sy - 4);
      ctx.lineTo(sx - 1, sy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d4a017";
      ctx.fillRect(sx - 5, sy + 14, 10, 2);
    }
  }

  function drawShrine(sx, sy, opened, k, shrine) {
    const stone = shadeHex(opened ? "#5a5248" : "#8a8490", k);
    const rim = shadeHex(opened ? "#3a3630" : "#c4b49a", k);
    const glow = shrine === "pray" ? "#93c5fd" : "#6ee7c5";
    ctx.fillStyle = shadeHex("#3a3638", k);
    ctx.fillRect(sx - 7, sy + 11, 14, 7);
    ctx.fillStyle = stone;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 11, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx, sy + 8, 8, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = opened ? shadeHex("#1a1814", k) : glow;
    ctx.globalAlpha = opened ? 1 : 0.72;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 8, 8, 3.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawProp(o) {
    if (o.kind === "door") return;
    const s = screenOf(o.x, o.y);
    const sx = s.x;
    const sy = s.y;
    // Lit like the floor it stands on (chests and barrels are only ever in the dungeon).
    const k = Math.max(0.28, Math.min(1, SCENE.brightAt(o.x, o.y) * 1.25));
    SCENE.shadow(o.x, o.y, 1.25);
    if (o.kind === "chest") drawChest(sx, sy, !!o.opened, k);
    else if (o.kind === "shrine") drawShrine(sx, sy, !!o.opened, k, o.shrine);
    else drawBarrel(sx, sy, !!o.opened, k);
  }

  function strokeDiamond(x, y, color, width) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + TW / 2, sy + TH / 2);
    ctx.lineTo(sx, sy + TH);
    ctx.lineTo(sx - TW / 2, sy + TH / 2);
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1.5;
    ctx.stroke();
  }

  function mouseOnMini() {
    if (!miniMap) return false;
    const p = canvasPoint(mouse.x, mouse.y);
    return p.x >= miniMap.x0 && p.x <= miniMap.x0 + miniMap.size && p.y >= miniMap.y0 && p.y <= miniMap.y0 + miniMap.size;
  }

  function hoverTile() {
    if (mode !== "play" || !level || showMap || mouse.x < 0) return null;
    if (mouseOnMini()) return null;
    const isoT = screenToIso(mouse.x, mouse.y);
    const tx = Math.round(isoT.x);
    const ty = Math.round(isoT.y);
    if (ty < 0 || tx < 0 || ty >= level.h || tx >= level.w) return null;
    if (level.dlvl !== 0 && (!explored[ty] || !explored[ty][tx])) return null;
    return { x: tx, y: ty };
  }

  function hoverInfo(tx, ty) {
    const npc = npcAt(tx, ty);
    if (npc) return { name: t(npc.id + "Name"), kind: "npc", pointer: true };
    const mon = monsterAt(tx, ty);
    if (mon && lit[ty] && lit[ty][tx]) return { name: localName(mon.type.id, mon.type.name), kind: "mon", pointer: true };
    const drop = groundAt(tx, ty);
    if (drop && lit[ty] && lit[ty][tx]) return { name: labelOf(drop), kind: "drop", pointer: true, magical: isMagic(drop) };
    const obj = objectAt(tx, ty);
    if (obj && lit[ty] && lit[ty][tx]) {
      return { name: obj.kind === "shrine" ? shrineName(obj) : t(obj.kind), kind: "obj", pointer: true };
    }
    const k = level.kind[ty][tx];
    if (k === KIND.stairsDown) return { name: level.dlvl === 0 ? t("cathedral") : t("stairsDown"), kind: "stair", pointer: true };
    if (k === KIND.stairsUp) return { name: level.dlvl === 1 ? t("town") : t("stairsUp"), kind: "stair", pointer: true };
    if (k === KIND.door) return { name: t("door"), kind: "obj", pointer: true };
    if (k === KIND.grate) return { name: t("window"), kind: "block", pointer: false };
    if (GEN.walkable(k)) return { name: "", kind: "walk", pointer: false };
    return { name: "", kind: "block", pointer: false };
  }

  function drawHoverWorld() {
    if (path.length) {
      const last = path[path.length - 1];
      for (let i = 0; i < path.length && i < 14; i += 1) {
        ctx.globalAlpha = 0.18 + (i === path.length - 1 ? 0.16 : 0);
        drawDiamond(path[i].x, path[i].y, "#6ee7c5", 0);
      }
      ctx.globalAlpha = 1;
      if (last) strokeDiamond(last.x, last.y, "rgba(110,231,197,0.85)", 1.6);
    }
    const ht = hoverTile();
    if (!ht) return;
    const info = hoverInfo(ht.x, ht.y);
    ctx.globalAlpha = info.pointer ? 0.32 : 0.18;
    drawDiamond(ht.x, ht.y, info.kind === "block" ? "#7f1d1d" : info.pointer ? "#d4a017" : "#f5e6c8", 0);
    ctx.globalAlpha = 1;
    strokeDiamond(ht.x, ht.y, info.kind === "block" ? "#f87171" : info.pointer ? "#fbbf24" : "#e8dcc0", 1.6);
  }

  function drawHoverHud() {
    if (mode !== "play" || !level || showMap) {
      canvas.style.cursor = "crosshair";
      return;
    }
    const ht = hoverTile();
    if (!ht) {
      canvas.style.cursor = mouseOnMini() ? "pointer" : "crosshair";
      return;
    }
    const info = hoverInfo(ht.x, ht.y);
    canvas.style.cursor = info.pointer ? "pointer" : info.kind === "block" ? "not-allowed" : "crosshair";
    if (!info.name) return;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / Math.max(1, rect.width);
    ctx.font = "700 " + Math.round(13 * scale) + "px DM Sans, sans-serif";
    ctx.textAlign = "center";
    const pad = Math.round(10 * scale);
    const w = ctx.measureText(info.name).width + pad * 2;
    const h = Math.round(22 * scale);
    const x0 = canvas.width / 2 - w / 2;
    const y0 = Math.round(8 * scale);
    ctx.fillStyle = "rgba(8,6,4,0.84)";
    ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = "rgba(212,160,23,0.45)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.strokeRect(x0, y0, w, h);
    ctx.fillStyle = info.magical ? "#8888ff" : info.kind === "mon" ? "#fca5a5" : info.kind === "npc" ? "#6ee7c5" : "#f5e6c8";
    ctx.fillText(info.name, canvas.width / 2, y0 + Math.round(16 * scale));
  }

  // Monster line labels. Clustered monsters used to stack their labels on top of each
  // other; this lays them out so none overlap, keeps them on screen, and draws the
  // current target last with an outline, a next-letter underline and an ink blot on a
  // wrong key. Runs inside render()'s zoomed world transform.
  let labelBoxes = [];
  let kanjiHits = [];
  // The hero's figure around its feet point, in iso pixels (see drawPerson, drawHeldWeapon).
  const HERO_BOX = { side: 19, top: -8, bottom: 22 };
  function drawMonsterLabels() {
    const pad = 8;
    const gap = 10;
    const boxH = 22;
    const hintH = 18;
    const mainFont = "600 13px DM Sans, sans-serif";
    const hintFont = "500 12px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    // Furigana row over kanji words (furiganaOn): its own band on top of the text box.
    const rubyFont = "500 10px \"Noto Sans JP\", DM Sans, sans-serif";
    const rubyH = 11;
    // A hint row wider than the screen (a phone): drop the meaning after " · ", keeping the romaji
    // the player types by. (Still too wide: the row is clipped to the screen when drawn.)
    function fitHint(h) {
      if (!h) return h;
      ctx.font = hintFont;
      if (ctx.measureText(h).width + pad * 2 <= vw - 8) return h;
      const cut = h.lastIndexOf(" · ");
      return cut > 0 ? h.slice(0, cut) : h;
    }
    // A hint row still wider than the screen (a long romaji line on a narrow phone, Bub's
    // "minasan watashi yori saki ni ..."): a smaller font, down to 60%, instead of cut-off ends.
    function hintFontFor(h) {
      if (!h) return hintFont;
      ctx.font = hintFont;
      const room = vw - 8 - pad * 2;
      const tw = ctx.measureText(h).width;
      return tw <= room ? hintFont : "500 " + (12 * Math.max(0.6, room / tw)).toFixed(1) + "px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    }
    // Kanji label extras: the furigana row height and the text width the readings need.
    function rubyFit(raw, typedText, textW, mon, showNext, font) {
      if (!furiganaOn(raw)) return { rH: 0, textW: textW };
      ctx.font = font || mainFont;
      const spots = furiganaSpots(lineOf(raw, hero.name), typedText, rubyFont, mon, showNext);
      if (!spots.length) return { rH: 0, textW: textW };
      const need = spots.reduce(function (r, o) { return Math.max(r, o.left + o.w); }, 0);
      return { rH: rubyH, textW: Math.max(textW, need) };
    }
    // Labels draw in screen space at a fixed readable size (15-19 CSS px), whatever
    // the zoom or stage size; k maps label units to canvas pixels.
    const crect = canvas.getBoundingClientRect();
    const cssScale = canvas.width / Math.max(1, crect.width);
    const natural = 13 * zoom / cssScale;
    const k = (Math.max(labelMinPx(crect), Math.min(19, natural)) / 13) * cssScale;
    const vw = canvas.width / k;
    const vh = canvas.height / k;
    // Keep clear of the HUD: minimap, top info, side buttons, and the orbs/belt band.
    const obstacles = [];
    function domBox(el) {
      if (!el || el.hidden || els.hud.hidden) return null;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      const f = cssScale / k;
      return { x: (r.left - crect.left) * f, y: (r.top - crect.top) * f, w: r.width * f, h: r.height * f };
    }
    let bandTop = vh;
    const panelBox = domBox(document.querySelector(".hell-panel"));
    if (panelBox) bandTop = panelBox.y;
    const wrapBox = domBox(document.querySelector(".hell-spell-wrap"));
    if (wrapBox) {
      if (wrapBox.w > vw * 0.6) bandTop = Math.min(bandTop, wrapBox.y);
      else {
        wrapBox.dom = true;
        obstacles.push(wrapBox);
      }
    }
    [document.querySelector(".hell-top"), document.querySelector(".hell-view"), els.toast].forEach(function (el) {
      const b = domBox(el);
      if (b) {
        b.dom = true;
        obstacles.push(b);
      }
    });
    if (miniMap) obstacles.push({ x: (miniMap.x0 - 6) / k, y: (miniMap.y0 - 6) / k, w: (miniMap.size + 12) / k, h: (miniMap.size + 12) / k, dom: true });
    // The hero (sprite, weapon and shadow): lines should not hide your own character.
    // Weighted so a label would rather sit on another label than on the hero.
    let heroBox = null;
    if (hero) {
      const hp = iso(hero.px, hero.py);
      // drawPerson draws the figure from 6 px over the feet point (head, helm) to its shadow
      // at +21, with the held weapon reaching 18 px to either side.
      const h0x = (canvas.width / 2 + zoom * (hp.x - cam.x - HERO_BOX.side)) / k;
      const h0y = (canvas.height / 2 + zoom * (hp.y - cam.y + HERO_BOX.top)) / k;
      const h1x = (canvas.width / 2 + zoom * (hp.x - cam.x + HERO_BOX.side)) / k;
      const h1y = (canvas.height / 2 + zoom * (hp.y - cam.y + HERO_BOX.bottom)) / k;
      heroBox = { x: h0x, y: h0y, w: h1x - h0x, h: h1y - h0y, weight: 40 };
      obstacles.push(heroBox);
    }
    // The Simplify chant box over the hero (drawCastLabel uses the same anchor).
    if (casting && hero) {
      const hp = iso(hero.px, hero.py);
      const hx = (canvas.width / 2 + zoom * (hp.x - cam.x - 0)) / k;
      const hy = (canvas.height / 2 + zoom * (hp.y - cam.y - 46)) / k;
      // (plus the romaji row over a kana chant)
      const chantHint = isKanaLine(spellGoal) && helpRomaji(spellGoal) ? 19 : 0;
      obstacles.push({ x: hx - 90, y: hy - 24 - chantHint, w: 180, h: 26 + chantHint });
    }
    // Names of items lying on the floor.
    drops.forEach(function (d) {
      if (!lit[d.y] || !lit[d.y][d.x]) return;
      const sp = screenOf(d.x, d.y);
      const nm = labelOf(d);
      let wide = 0;
      for (let i = 0; i < nm.length; i += 1) wide += nm.charCodeAt(i) > 255 ? 10 : 5.6;
      const nw = (wide + 8) / 2;
      const c0x = (canvas.width / 2 + zoom * (sp.x - nw - canvas.width / 2)) / k;
      const c0y = (canvas.height / 2 + zoom * (sp.y - 16 - canvas.height / 2)) / k;
      const c1x = (canvas.width / 2 + zoom * (sp.x + nw - canvas.width / 2)) / k;
      const c1y = (canvas.height / 2 + zoom * (sp.y - 3 - canvas.height / 2)) / k;
      obstacles.push({ x: c0x, y: c0y, w: c1x - c0x, h: c1y - c0y });
    });
    // The cathedral arrow at the screen edge.
    const guide = townGuidePlace();
    if (guide) obstacles.push({ x: guide.box.x / k, y: guide.box.y / k, w: guide.box.w / k, h: guide.box.h / k });
    // Town building signs (Blacksmith, Chapel...) are drawn in the world too.
    if (level && level.dlvl === 0 && level.buildings) {
      level.buildings.forEach(function (bd) {
        if (bd.nosign || bd.label === "well") return;
        const sp = screenOf(bd.x + bd.w / 2, bd.y + bd.h / 2);
        const sy = sp.y - townSignLift(bd.label);
        const c0x = (canvas.width / 2 + zoom * (sp.x - 50 - canvas.width / 2)) / k;
        const c0y = (canvas.height / 2 + zoom * (sy - 12 - canvas.height / 2)) / k;
        const c1x = (canvas.width / 2 + zoom * (sp.x + 50 - canvas.width / 2)) / k;
        const c1y = (canvas.height / 2 + zoom * (sy + 4 - canvas.height / 2)) / k;
        obstacles.push({ x: c0x, y: c0y, w: c1x - c0x, h: c1y - c0y });
      });
    }
    // Text drawn in the world (NPC name/talk pills, building signs, the boss's name tag):
    // keep word labels off it.
    worldTags.forEach(function (r) {
      const toScreen = function (x, y) {
        return { x: (canvas.width / 2 + zoom * (x - canvas.width / 2)) / k, y: (canvas.height / 2 + zoom * (y - canvas.height / 2)) / k };
      };
      const a0 = toScreen(r.x - 3, r.y - 2);
      const a1 = toScreen(r.x + r.w + 3, r.y + r.h + 2);
      obstacles.push({ x: a0.x, y: a0.y, w: a1.x - a0.x, h: a1.y - a0.y });
    });
    const viewL = 4;
    const viewR = vw - 4;
    const viewT = 4;
    const viewB = Math.max(vh * 0.4, bandTop - 4);
    ctx.save();
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const labels = [];
    monsters.forEach(function (m) {
      if (!inReach(m)) return;
      noteBestiary(m);
      const p = iso(m.px, m.py);
      const wx = p.x - cam.x + canvas.width / 2;
      const wy = p.y - cam.y + canvas.height / 2 - 28 - (m.type.boss ? 24 : 0); // above the boss's name tag
      const ax = (canvas.width / 2 + zoom * (wx - canvas.width / 2)) / k;
      let ay = (canvas.height / 2 + zoom * (wy - canvas.height / 2)) / k;
      const shown = displayOf(m.raw, hero.name);
      const left = Math.max(1, (m.lines ? m.lines.length : 1) - (m.lineIndex || 0));
      const kana = isKanaLine(m.raw);
      let dots = left > 1 ? Math.min(left, 5) : 0;
      let badgeW = dots ? dots * 7 - 2 : 0;
      // Kana labels grow by the romaji letters still waiting to become kana.
      const measure = function (font) {
        ctx.font = font;
        return rubyFit(m.raw, m.typed, ctx.measureText(shown).width + (kana && m.typed ? ctx.measureText(kanaSplit(lineOf(m.raw, hero.name), m.typed).pending).width : 0), m, m === target && !!m.typed, font);
      };
      let font = mainFont;
      let fit = measure(font);
      // A line wider than the screen (a long line on a phone): a smaller font, down to 50%
      // (Bub's longest line on a 320 px phone needs about 55%).
      // Still too wide at 50%: the lines-left dots give up their room to the text.
      let avail = vw - 8 - pad * 2 - (dots ? gap + badgeW : 0);
      if (fit.textW > avail) {
        if (dots && fit.textW * 0.5 > avail) {
          dots = 0;
          badgeW = 0;
          avail = vw - 8 - pad * 2;
        }
        const sc = Math.max(0.5, avail / fit.textW);
        font = "600 " + (13 * sc).toFixed(1) + "px DM Sans, sans-serif";
        fit = measure(font);
      }
      if (fit.rH) kanjiMeet(m.raw);
      const textW = fit.textW;
      const tb = boxH + fit.rH;
      const w = Math.min(vw - 8, pad * 2 + textW + (dots ? gap + badgeW : 0));
      const romaji = kana ? helpRomaji(m.raw) : "";
      const hint0 = kana ? [romaji, hintMode === "always" ? glossOf(m.raw) : ""].filter(Boolean).join(" · ")
        : hintMode === "always" ? glossOf(m.raw) : "";
      // The romaji already typed (canonical spelling), drawn green over the hint.
      const hintDone = romaji && m.typed ? romajiDoneIn(romaji, m.raw, m.typed) : "";
      const hint = fitHint(hint0);
      const hFont = hintFontFor(hint);
      // A phone too narrow for "romaji · meaning" on one row: the meaning goes on a second row
      // rather than away (floor 2's longer lines lost it, the part a learner reads them by).
      const hint2 = kana && hint && hint !== hint0 && hintMode === "always" ? glossOf(m.raw) : "";
      const h2Font = hintFontFor(hint2);
      let hw = 0;
      if (hint) {
        ctx.font = hFont;
        hw = Math.min(vw - 8, ctx.measureText(hint).width + pad * 2);
      }
      if (hint2) {
        ctx.font = h2Font;
        hw = Math.max(hw, Math.min(vw - 8, ctx.measureText(hint2).width + pad * 2));
      }
      const bw = Math.max(w, hw);
      const bh = tb + (hint ? hintH + 1 : 0) + (hint2 ? hintH : 0);
      const isTarget = m === target && (!!m.typed || m === picked);
      const d2 = (m.px - hero.px) * (m.px - hero.px) + (m.py - hero.py) * (m.py - hero.py);
      // The boss's name tag (drawn 47 to 33 px above its feet) is an obstacle: anchor the
      // label so its natural spot ends just above the tag, not under or below it.
      if (m.type.boss) {
        const tagTop = (canvas.height / 2 + zoom * (p.y - cam.y + canvas.height / 2 - 47 - 2 - canvas.height / 2)) / k;
        ay = Math.min(ay, tagTop - bh + 13 + fit.rH - 6); // 6: the placer keeps 2 px apart
      }
      labels.push({ m: m, ax: ax, ay: ay, shown: shown, textW: textW, dots: dots, badgeW: badgeW, w: w, hint: hint, hintFont: hFont, hint2: hint2, hint2Font: h2Font, hintDone: hintDone, hw: hw, bw: bw, bh: bh, rH: fit.rH, tb: tb, font: font, isTarget: isTarget, d2: d2 });
    });
    // Doors, chests, barrels and shrines share the same layout, so their words never
    // sit on top of a monster's line.
    objects.forEach(function (o) {
      if (!inReachObj(o)) return;
      const p = iso(o.x, o.y);
      const wx = p.x - cam.x + canvas.width / 2;
      const wy = p.y - cam.y + canvas.height / 2 - 28;
      const ax = (canvas.width / 2 + zoom * (wx - canvas.width / 2)) / k;
      const ay = (canvas.height / 2 + zoom * (wy - canvas.height / 2)) / k;
      const shown = displayOf(o.raw, hero.name);
      ctx.font = mainFont;
      const oKana = isKanaLine(o.raw);
      const fit = rubyFit(o.raw, o.typed, ctx.measureText(shown).width + (oKana && o.typed ? ctx.measureText(kanaSplit(lineOf(o.raw, hero.name), o.typed).pending).width : 0));
      const textW = fit.textW;
      const tb = boxH + fit.rH;
      const w = Math.min(vw - 8, pad * 2 + textW);
      const wordKey = "word_" + o.raw;
      const hint = fitHint(isKanaLine(o.raw) ? [helpRomaji(o.raw), hintMode === "always" ? glossOf(o.raw) : ""].filter(Boolean).join(" · ")
        : hintMode !== "always" ? ""
        : lang() !== "en" && UI.en[wordKey] ? t(wordKey) : "");
      const hFont = hintFontFor(hint);
      let hw = 0;
      if (hint) {
        ctx.font = hFont;
        hw = Math.min(vw - 8, ctx.measureText(hint).width + pad * 2);
      }
      const d2 = (o.x - hero.px) * (o.x - hero.px) + (o.y - hero.py) * (o.y - hero.py);
      const hintDone = isKanaLine(o.raw) && o.typed && helpRomaji(o.raw) ? romajiDoneIn(helpRomaji(o.raw), o.raw, o.typed) : "";
      labels.push({ m: o, obj: true, ax: ax, ay: ay, shown: shown, textW: textW, dots: 0, badgeW: 0, w: w, hint: hint, hintFont: hFont, hintDone: hintDone, hw: hw, bw: Math.max(w, hw), bh: tb + (hint ? hintH + 1 : 0), rH: fit.rH, tb: tb, isTarget: o === objTarget && !!o.typed, d2: d2 + 0.5 });
    });
    if (!labels.length) {
      labelBoxes = [];
      kanjiHits = [];
      ctx.restore();
      return;
    }
    // Place the target first, then the nearest monsters; each label tries its natural
    // spot, then steps up or down until it no longer overlaps one already placed.
    labels.sort(function (a, b) { return (b.isTarget - a.isTarget) || a.d2 - b.d2; });
    let placed = obstacles.slice();
    // How much of a box would sit on labels already placed (0 = free). The HUD (info panel,
    // buttons, minimap) hides a line completely, so on a crowded phone screen a label would
    // rather sit on another label than under it: weighted, a little below the hero.
    const DOM_WEIGHT = 30;
    function overlapArea(x, y, w, h) {
      let sum = 0;
      for (let i = 0; i < placed.length; i += 1) {
        const r = placed[i];
        const ox = Math.min(x + w + 3, r.x + r.w) - Math.max(x, r.x - 3);
        const oy = Math.min(y + h + 2, r.y + r.h) - Math.max(y, r.y - 2);
        if (ox > 0 && oy > 0) sum += ox * oy * (r.weight || (r.dom ? DOM_WEIGHT : 1));
      }
      return sum;
    }
    // Candidate spots: the natural one, then just above or below each placed box, at the
    // monster's x or slid sideways past a neighbour. The free spot closest to the
    // monster wins; when none is free (a crowded phone screen), the least covered one.
    function bestSpot(L, bw, bh) {
      const clampX = function (x) { return Math.max(viewL + bw / 2, Math.min(viewR - bw / 2, x)); };
      const clampY = function (y) { return Math.max(viewT, Math.min(viewB - bh, y)); };
      const cx0 = clampX(L.ax);
      const baseY = clampY(L.ay - 13 - (L.rH || 0));
      const ys = [baseY];
      const xs = [cx0];
      placed.forEach(function (r) {
        // Above: 5 px clear, as overlapArea keeps boxes 2 px apart (at 3 px every spot just
        // above a box counted as covering it, so labels never sat directly above anything).
        ys.push(clampY(r.y - bh - 5), clampY(r.y + r.h + 3));
        xs.push(clampX(r.x - bw / 2 - 4), clampX(r.x + r.w + bw / 2 + 4));
      });
      for (let n = 1; n <= 6; n += 1) ys.push(clampY(baseY - n * (bh + 3)), clampY(baseY + n * (bh + 3)));
      let best = null;
      xs.forEach(function (x) {
        const dx = Math.abs(x - cx0);
        if (dx > Math.max(60, bw)) return;
        ys.forEach(function (y) {
          const cost = Math.abs(y - baseY) + dx * 1.5;
          const area = overlapArea(x - bw / 2, y, bw, bh);
          if (!best || (area < best.area - 0.5) || (Math.abs(area - best.area) <= 0.5 && cost < best.cost)) {
            best = { x: x, y: y, cost: cost, area: area };
          }
        });
      });
      return best;
    }
    // Each label's full size, so a second pass can start over (the first may drop hint rows).
    labels.forEach(function (L) { L.full = { hint: L.hint, hint2: L.hint2, bw: L.bw, bh: L.bh }; });
    function placeAll(list) {
      placed = obstacles.slice();
      let crowded = false;
      list.forEach(function (L, li) {
        L.hint = L.full.hint;
        L.hint2 = L.full.hint2;
        L.bw = L.full.bw;
        L.bh = L.full.bh;
        crowded = placeOne(L, li) || crowded;
      });
      return crowded;
    }
    function placeOne(L, li) {
      let best = bestSpot(L, L.bw, L.bh);
      // No room: a label other than the target drops its hint row (romaji/meaning) to fit.
      // The first label (the target, or the nearest line before any typing) always keeps its
      // romaji: a player who can't read kana yet needs one line they can start on.
      if (best.area > 0.5 && L.hint && !L.isTarget && li > 0) {
        const small = bestSpot(L, L.w, L.tb);
        if (small.area < best.area) {
          L.hint = "";
          L.hint2 = "";
          L.bw = L.w;
          L.bh = L.tb;
          best = small;
        }
      }
      L.cx = best.x;
      L.y = best.y;
      placed.push({ x: L.cx - L.bw / 2, y: L.y, w: L.bw, h: L.bh });
      L.crowded = best.area > 0.5;
      return L.crowded;
    }
    // A crowd on a phone (six monsters round the hero, three saying はじめまして。) left labels
    // on top of each other, none readable. While labels overlap: first, a line already shown
    // is not shown again for a farther monster (typing it hits the nearest one saying it);
    // then a label still on another goes if its monster is out of reach (it can't be typed
    // yet). The target always keeps its label. The rest are placed again after each step.
    const keepOnly = function (keep) {
      const fewer = labels.filter(function (L) { return L.obj || L.isTarget || keep(L); });
      if (fewer.length === labels.length) return false;
      labels.length = 0;
      fewer.forEach(function (L) { labels.push(L); });
      return true;
    };
    if (placeAll(labels)) {
      const seen = {};
      const deduped = keepOnly(function (L) {
        if (seen[L.m.raw]) return false;
        seen[L.m.raw] = true;
        return true;
      });
      const still = deduped ? placeAll(labels) : true;
      if (still && keepOnly(function (L) { return !L.crowded || inReach(L.m); })) placeAll(labels);
    }
    labelBoxes = labels.map(function (L) { return { raw: L.m.raw, x: L.cx - L.bw / 2, y: L.y, w: L.bw, h: L.bh, hint: L.hint }; });
    labelBoxes.hero = heroBox;
    labelBoxes.obstacles = obstacles;
    kanjiHits = [];
    // Far labels first so the nearest and the target end up on top.
    labels.sort(function (a, b) { return (a.isTarget - b.isTarget) || b.d2 - a.d2; });
    labels.forEach(function (L) {
      const m = L.m;
      const x0 = L.cx - L.w / 2;
      const y0 = L.y;
      // Leader line when the label had to move away from its monster.
      const tb = L.tb;
      const ty = y0 + L.rH + 17;
      if (Math.abs(y0 + tb - 9 - L.ay) > 6 || Math.abs(L.cx - L.ax) > 6) {
        ctx.strokeStyle = "rgba(245,230,200,0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(L.ax, L.ay + 14);
        ctx.lineTo(Math.max(x0 + 4, Math.min(x0 + L.w - 4, L.ax)), y0 + (y0 + tb - 11 < L.ay ? tb : 0));
        ctx.stroke();
      }
      ctx.fillStyle = L.isTarget ? "rgba(6,22,18,0.94)" : "rgba(8,8,12,0.84)";
      ctx.fillRect(x0, y0, L.w, tb);
      if (L.isTarget) {
        ctx.strokeStyle = "#6ee7c5";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x0 + 0.75, y0 + 0.75, L.w - 1.5, tb - 1.5);
      }
      const textRight = L.w - pad - (L.dots ? gap + L.badgeW : 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 + pad, y0, Math.max(0, textRight - pad), tb);
      ctx.clip();
      ctx.font = L.font || mainFont;
      ctx.textAlign = "left";
      if (isKanaLine(m.raw)) {
        // Tap targets for the kanji words (canvas pixels): tapping one shows its reading and meaning.
        if (ROMAJI.hasRuby(lineOf(m.raw, hero.name))) {
          kanjiSpans(lineOf(m.raw, hero.name), m.typed).forEach(function (o) {
            const left = x0 + pad + o.a;
            const right = Math.min(x0 + textRight, x0 + pad + o.b);
            if (right > left) kanjiHits.push({ x: left * k, y: y0 * k, w: (right - left) * k, h: tb * k, seg: o.seg, mon: L.obj ? null : m });
          });
        }
        drawKanaLine(lineOf(m.raw, hero.name), m.typed, x0 + pad, ty, {
          done: "#6ee7c5",
          rest: L.isTarget ? "#e8eaef" : "#b4bccb",
          underline: L.isTarget ? "#fde68a" : "",
          blot: m
        });
        if (L.rH) {
          const spots = furiganaSpots(lineOf(m.raw, hero.name), m.typed, rubyFont, L.obj ? null : m, L.isTarget);
          ctx.font = rubyFont;
          drawFurigana(spots, x0 + pad, y0 + L.rH + 1, textRight - pad, {
            done: "#6ee7c5",
            next: L.isTarget ? "#fde68a" : "",
            rest: L.isTarget ? "#d6dbe4" : "#9aa3b4"
          });
          ctx.font = L.font || mainFont;
        }
      } else {
        const prefix = displayPrefix(L.shown, m.typed);
        INK.labelBlot(m, x0 + pad + ctx.measureText(L.shown.slice(0, prefix.length + 1)).width - 4, ty - 4);
        ctx.fillStyle = L.isTarget ? "#e8eaef" : "#b4bccb";
        ctx.fillText(L.shown, x0 + pad, ty);
        ctx.fillStyle = "#6ee7c5";
        ctx.fillText(prefix, x0 + pad, ty);
        if (L.isTarget && prefix.length < L.shown.length) {
          // Underline the next letter to type.
          let ni = prefix.length;
          while (ni < L.shown.length && /[^A-Za-z'\s]/.test(L.shown.charAt(ni))) ni += 1;
          if (ni < L.shown.length) {
            const nx = x0 + pad + ctx.measureText(L.shown.slice(0, ni)).width;
            const nw = ctx.measureText(L.shown.charAt(ni)).width;
            ctx.fillStyle = "#fde68a";
            ctx.fillRect(nx, ty + 2, nw, 2);
          }
        }
      }
      ctx.restore();
      ctx.font = L.font || mainFont;
      INK.labelStamps(m, L.shown, x0 + pad, ty, 13, k);
      if (L.dots) {
        // One dot per line still to type before the monster falls.
        ctx.fillStyle = "#fbbf24";
        let dx = x0 + L.w - pad - L.badgeW + 2.5;
        for (let i = 0; i < L.dots; i += 1) {
          ctx.beginPath();
          ctx.arc(dx, y0 + L.rH + boxH / 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
          dx += 7;
        }
      }
      if (L.hint) {
        ctx.save();
        ctx.font = L.hintFont || hintFont;
        ctx.textAlign = "center";
        const rows = L.hint2 ? 2 : 1;
        ctx.fillStyle = "rgba(8,8,12,0.78)";
        ctx.fillRect(L.cx - L.hw / 2, y0 + tb + 1, L.hw, hintH * rows);
        ctx.beginPath();
        ctx.rect(L.cx - L.hw / 2, y0 + tb + 1, L.hw, hintH * rows);
        ctx.clip();
        if (L.hint2) {
          ctx.font = L.hint2Font || hintFont;
          ctx.fillStyle = "#e8eaef";
          ctx.fillText(L.hint2, L.cx, y0 + tb + 14 + hintH);
          ctx.font = L.hintFont || hintFont;
        }
        ctx.fillStyle = "#fde68a";
        ctx.fillText(L.hint, L.cx, y0 + tb + 14);
        if (L.hintDone && L.hint.indexOf(L.hintDone) === 0) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#6ee7c5";
          ctx.fillText(L.hintDone, L.cx - ctx.measureText(L.hint).width / 2, y0 + tb + 14);
        }
        ctx.restore();
      }
      if (m.swap && m.swapLeft > 0) {
        const tot = swapTime(m);
        ctx.fillStyle = "#7f1d1d";
        ctx.fillRect(x0, y0 + tb - 3, L.w, 3);
        ctx.fillStyle = "#f87171";
        ctx.fillRect(x0, y0 + tb - 3, L.w * Math.max(0, m.swapLeft / tot), 3);
      }
    });
    ctx.restore();
  }

  // World-space text drawn this frame that word labels and the guide arrow keep off: NPC
  // pills, building signs, the boss's name tag ({ x, y, w, h } before render()'s zoom).
  let worldTags = [];
  // The dungeon's look (language-hell-scene.js): stone, torches, light and shadow. Its pictures
  // follow this quality: 2 all, 1 nothing drifting in the air, 0 softer pictures too. It goes down
  // when frames come late or take long to draw, and back up when that didn't help.
  const SCENE = window.LANGUAGE_HELL_SCENE.create({
    ctx: ctx, canvas: canvas, KIND: KIND, los: los, doorAt: doorAt
  });
  // The ink of a fight (language-hell-ink.js): strokes, pressed kana, paper figures.
  const INK_WORDS = window.LANGUAGE_HELL_INK;
  const INK = INK_WORDS.create({
    ctx: ctx, canvas: canvas, screenOf: screenOf, still: stillScene, tint: tint, glow: SCENE.glow,
    cam: function () { return cam; },
    hero: function () { return { x: hero.px, y: hero.py, face: hero.face }; },
    zoom: function () { return zoom; },
    // The tip of the hero's blade (drawHeldWeapon), where the ink gathers.
    blade: function () {
      const p = screenOf(hero.px, hero.py);
      const wide = usingBow(hero) ? 13 : 15;
      p.x += (hero.face || 1) * wide;
      return p;
    }
  });
  const look = { quality: 2, late: 0, cost: 0, n: 0, before: 0, tried: false, last: 0 };
  function stillScene() { return calm || reduceMotion; }
  // dt: seconds since the frame before; ms: what drawing this one took.
  function measureLook(dt, ms) {
    look.n += 1;
    look.late += dt * 1000;
    look.cost += ms;
    if (look.n < 90) return;
    const late = look.late / look.n;
    const cost = look.cost / look.n;
    look.n = look.late = look.cost = 0;
    if (look.tried) {
      // The last step down changed nothing: the machine is busy with something else.
      look.tried = false;
      if (cost < 11 && late > look.before * 0.9) {
        look.quality += 1;
        look.rest = 20;
      }
      return;
    }
    if (look.rest > 0) { look.rest -= 1; return; }
    if (look.quality > 0 && (late > 25 || cost > 11)) {
      look.quality -= 1;
      look.before = late;
      look.tried = true;
    }
  }
  function render() {
    worldTags = [];
    ctx.fillStyle = "#070605";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Before a game (and behind the mini games opened from the title): the view of the cathedral.
    if (!level || mode === "title") {
      SCENE.title(performance.now() / 1000, stillScene());
      return;
    }
    INK.prepare();
    if (INK.covers()) {
      INK.picture();
      return;
    }
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    const hp = iso(hero.px, hero.py);
    cam.x = hp.x;
    cam.y = hp.y - 20;
    // A small jolt: the words over the monsters move with it and have to stay readable.
    if (hero.shake > 0 && !stillScene()) {
      const mag = 1.3 * (hero.shake / 0.16);
      cam.x += (Math.random() * 2 - 1) * mag;
      cam.y += (Math.random() * 2 - 1) * mag * 0.6;
    }
    INK.nudge(cam);
    const under = level.dlvl !== 0;
    SCENE.begin({
      level: level, objects: objects, dust: dust, shut: stairsShut(), lit: lit, explored: explored, hx: hero.px, hy: hero.py, camX: cam.x, camY: cam.y,
      zoom: zoom, t: performance.now() / 1000, dt: frameDt, still: stillScene(), quality: look.quality, radius: T.lightRadius, english: !isJa()
    });
    // Only the tiles in view, back to front.
    const order = [];
    SCENE.each(function (x, y) { order.push({ x: x, y: y, s: x + y }); });
    const actors = [];
    const itemNames = [];
    // tx/ty: the tile the actor stands on, so it draws right after that tile
    // (not after the first tile of its diagonal, where its own stairs or door
    // would then cover it).
    function addActor(s, z, draw, tx, ty) {
      actors.push({ s: s, z: z, draw: draw, tx: tx, ty: ty, done: false });
    }
    objects.forEach(function (o) {
      if (!explored[o.y] || !explored[o.y][o.x]) return;
      addActor(o.x + o.y, 1, function () { drawProp(o); }, o.x, o.y);
    });
    drops.forEach(function (d) {
      if (!explored[d.y] || !explored[d.y][d.x]) return;
      addActor(d.x + d.y, 0, function () {
        const p = screenOf(d.x, d.y);
        const hop = INK.hop(d);
        if (!hop) return;
        if (under) SCENE.shadow(d.x, d.y, 0.8, 0.5);
        drawGroundItem(p.x + hop.x, p.y + hop.y, d);
        if (!lit[d.y][d.x] || !hop.down) return;
        // Its name goes over everything that stands around it.
        itemNames.push(function () {
          ctx.font = "600 10px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
          ctx.textAlign = "center";
          const name = labelOf(d);
          const nw = ctx.measureText(name).width + 8;
          // A dark backing keeps the name readable on bright floors.
          ctx.fillStyle = "rgba(8, 8, 12, 0.7)";
          ctx.fillRect(p.x - nw / 2, p.y - 16, nw, 13);
          ctx.fillStyle = isMagic(d) ? "#a5a5ff" : "#f5e6c8";
          ctx.fillText(name, p.x, p.y - 6);
        });
      }, d.x, d.y);
    });
    monsters.forEach(function (m) {
      if (!explored[m.y] || !explored[m.y][m.x]) return;
      addActor(m.px + m.py, 2, function () { drawMonster(m); }, m.px, m.py);
    });
    fx.forEach(function (f) {
      if (f.kind === "fall") addActor(f.x + f.y, 2, function () { drawFallen(f); }, f.x, f.y);
    });
    addActor(hero.px + hero.py, 3, drawHeroFigure, hero.px, hero.py);
    if (level.npcs) {
      level.npcs.forEach(function (n) {
        // Chronicler sits on the well's south tile but renders above the well.
        addActor(n.x + n.y, n.id === "chronicler" ? 6 : 3, function () { drawNpcFigure(n); }, n.x, n.y);
      });
    }
    if (level.trees) {
      level.trees.forEach(function (pos) {
        addActor(pos[0] + pos[1], 4, function () { SCENE.town.tree(level.trees.indexOf(pos)); }, pos[0], pos[1]);
      });
    }
    if (level.lanterns) {
      level.lanterns.forEach(function (pos) {
        addActor(pos[0] + pos[1], 4, function () { SCENE.town.lantern(pos[0], pos[1]); }, pos[0], pos[1]);
      });
    }
    if (guide) {
      const gl = guide.lamp;
      addActor(gl.x + gl.y, 4, function () { SCENE.town.lamp(gl.x, gl.y, guide.lit > 0); }, gl.x, gl.y);
    }
    if (level.sign) {
      const sg = level.sign;
      addActor(sg.x + sg.y, 4, function () { if (sg.to) SCENE.town.capSign(sg); else drawFestSign(sg); }, sg.x, sg.y);
    }
    const er = errands();
    if (er) er.actors(addActor);
    if (level.flagPosts) {
      level.flagPosts.forEach(function (pos, i) {
        addActor(pos[0] + pos[1], 4, function () { SCENE.town.flagPost(i); }, pos[0], pos[1]);
      });
    }
    if (level.torii) {
      const tr = level.torii;
      addActor(tr.x + tr.y + tr.h - 1, 4, function () { SCENE.town.torii(tr); }, tr.x, tr.y + tr.h - 1);
    }
    if (level.dlvl === 0 && level.buildings) {
      level.buildings.forEach(function (b) {
        // Its whole picture at once: after whoever stands behind it, before whoever stands in front.
        const at = b.x + b.y + Math.min(b.w, b.h) - 0.5;
        actors.forEach(function (a) {
          if (a.tx == null || a.tx > b.x + 8 || a.ty > b.y + 12) return;
          if (a.tx >= b.x + b.w - 0.5 || a.ty >= b.y + b.h - 0.5) a.s = Math.max(a.s, at + 0.01);
          else if (a.tx < b.x || a.ty < b.y) a.s = Math.min(a.s, at - 0.01);
        });
        addActor(at, 5, function () { SCENE.town.house(b); });
      });
    }
    actors.sort(function (a, b) { return a.s - b.s || a.z - b.z; });
    let ai = 0;
    function flushActors(upto) {
      while (ai < actors.length && actors[ai].s <= upto) {
        if (!actors[ai].done) actors[ai].draw();
        ai += 1;
      }
    }
    function flushTile(x, y, upto) {
      for (let j = ai; j < actors.length && actors[j].s <= upto; j += 1) {
        const a = actors[j];
        if (!a.done && a.tx === x && a.ty === y) {
          a.done = true;
          a.draw();
        }
      }
    }
    if (under) {
      SCENE.ground();
      INK.floor();
      order.forEach(function (t) {
        flushActors(t.s - 1e-6);
        const k = level.kind[t.y][t.x];
        SCENE.tile(t.x, t.y, k, k === KIND.building ? 30 : 28);
        flushTile(t.x, t.y, t.s);
      });
    } else {
      // The fence and bushes behind the village, everything in it, then those in front.
      const near = function (t) { return t.x < 2 || t.y < 2; };
      const edge = order.filter(function (t) { return level.kind[t.y][t.x] === KIND.dirt; });
      SCENE.townGround();
      edge.filter(near).forEach(function (t) { SCENE.town.border(t.x, t.y); });
      flushActors(1e9);
      SCENE.town.cords();
      edge.forEach(function (t) { if (!near(t)) SCENE.town.border(t.x, t.y); });
    }
    flushActors(1e9);
    // A wall just south or east of the hero hides the figure (walking along a room's south
    // wall, standing in a doorway): draw a faint ghost of the hero over it.
    if (heroBehindWall()) {
      ctx.globalAlpha = 0.5;
      drawHeroFigure();
      ctx.globalAlpha = 1;
    }
    if (under) SCENE.air();
    else SCENE.townAir();
    drawGuideAir();
    itemNames.forEach(function (fn) { fn(); });
    drawWorldLabels();
    if (er) er.frame(true);
    else if (window.LANGUAGE_HELL_ERRANDS) window.LANGUAGE_HELL_ERRANDS.frame(false);
    drawHoverWorld();
    ctx.textAlign = "center";
    ctx.font = "600 13px DM Sans, sans-serif";
    // Effects first, so floating damage and "miss" text never hide the line to type.
    INK.under();
    // The hero stands in front of their own stroke.
    if (INK.striking()) {
      drawHeroFigure();
      ctx.textAlign = "center";
      ctx.font = "600 13px DM Sans, sans-serif";
    }
    fx.forEach(function (f) {
      if (drawFightFx(f)) return;
      const p = iso(f.x, f.y);
      const sx = p.x - cam.x + canvas.width / 2;
      const sy = p.y - cam.y + canvas.height / 2 - (1 - f.life) * 24;
      ctx.globalAlpha = Math.max(0, f.life / 0.7);
      ctx.textAlign = "center";
      if (f.kind === "hurt") {
        ctx.font = "800 22px DM Sans, sans-serif";
        ctx.strokeStyle = "#3b0000";
        ctx.lineWidth = 4;
        ctx.strokeText("-" + f.text, sx, sy - 8);
        ctx.fillStyle = "#fecaca";
        ctx.fillText("-" + f.text, sx, sy - 8);
        ctx.font = "600 13px DM Sans, sans-serif";
      } else if (f.kind === "miss") {
        if (f.fromX != null && f.fromY != null) {
          const a = iso(f.fromX, f.fromY);
          const ax = a.x - cam.x + canvas.width / 2;
          const ay = a.y - cam.y + canvas.height / 2 + 6;
          ctx.strokeStyle = "#fde68a";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo((ax + sx) / 2, Math.min(ay, sy) - 22, sx + 18, sy + 10);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(sx, sy - 12);
        ctx.rotate(-0.16);
        ctx.font = "800 20px Cinzel, DM Sans, sans-serif";
        ctx.strokeStyle = "#3a2a08";
        ctx.lineWidth = 4;
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = "#fff7d6";
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
        ctx.font = "600 13px DM Sans, sans-serif";
      } else if (f.kind === "level") {
        // A level-up rises slowly over the hero in big gold letters.
        ctx.globalAlpha = Math.min(1, f.life / 0.6);
        ctx.font = "800 24px Cinzel, DM Sans, sans-serif";
        ctx.strokeStyle = "#3a2a08";
        ctx.lineWidth = 5;
        ctx.strokeText(f.text, sx, sy - 52);
        ctx.fillStyle = "#facc15";
        ctx.fillText(f.text, sx, sy - 52);
        ctx.font = "600 13px DM Sans, sans-serif";
      } else if (f.text) {
        // An edge of dark, so the numbers read on bright stone too.
        ctx.strokeStyle = "rgba(20,12,4,0.8)";
        ctx.lineWidth = 3;
        // The XP of a kill starts higher: what the monster dropped has its name just there.
        // It waits for the paper figure to come out of the stroke.
        if (f.kind === "dead" && f.life > 0.7) { ctx.globalAlpha = 1; return; }
        const ty = f.kind === "dead" ? sy - 18 : sy;
        if (f.crit) ctx.font = "800 18px DM Sans, sans-serif";
        ctx.strokeText(f.text, sx, ty);
        ctx.fillStyle = "#fde68a";
        ctx.fillText(f.text, sx, ty);
        if (f.crit) ctx.font = "600 13px DM Sans, sans-serif";
      }
      if (f.kind === "spark") {
        // A right key: a small glint.
        ctx.fillStyle = "#6ee7c5";
        ctx.beginPath();
        ctx.arc(sx, sy + 20, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
    if (!INK.stage()) drawMonsterLabels();
    INK.over();
    ctx.restore();
    if (INK.stage() === "win") {
      INK.picture();
      return;
    }
    drawCastLabel();
    drawTownGuide();
    drawMap();
    drawMiniMap();
    drawHoverHud();
  }

  // The Simplify chant over the hero, in screen space at the same steady size as the
  // monster labels, with the next letter underlined.
  // Smallest on-screen size (CSS px) for word labels: a bit smaller on very narrow
  // phones, where 15px boxes have nowhere to go.
  function labelMinPx(crect) {
    return crect && crect.width < 400 ? 13 : 15;
  }

  function drawCastLabel() {
    if (!casting || !level || !hero) return;
    const crect = canvas.getBoundingClientRect();
    const cssScale = canvas.width / Math.max(1, crect.width);
    const k = (Math.max(labelMinPx(crect), Math.min(19, 13 * zoom / cssScale)) / 13) * cssScale;
    const hp = iso(hero.px, hero.py);
    const wx = hp.x - cam.x + canvas.width / 2;
    const wy = hp.y - cam.y + canvas.height / 2 - 46;
    const ax = (canvas.width / 2 + zoom * (wx - canvas.width / 2)) / k;
    const ay = (canvas.height / 2 + zoom * (wy - canvas.height / 2)) / k;
    const shown = displayOf(spellGoal || t("simplify"), hero.name);
    const kanaChant = isKanaLine(shown);
    const prefix = kanaChant ? "" : displayPrefix(shown, chant);
    const pad = 8;
    ctx.save();
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.font = "600 13px DM Sans, sans-serif";
    // A kana chant also draws the romaji still waiting to become kana (kantan + "n"): room for it.
    const textW = ctx.measureText(shown).width + (kanaChant && chant ? ctx.measureText(kanaSplit(lineOf(spellGoal, hero.name), chant).pending).width : 0);
    const w = Math.max(120, pad * 2 + textW);
    const x0 = Math.max(4, Math.min(canvas.width / k - w - 4, ax - w / 2));
    const y0 = Math.max(4, ay - 22);
    ctx.fillStyle = "rgba(30,58,138,0.94)";
    ctx.fillRect(x0, y0, w, 22);
    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0 + 0.75, y0 + 0.75, w - 1.5, 20.5);
    ctx.textAlign = "left";
    if (kanaChant) {
      drawKanaLine(lineOf(spellGoal, hero.name), chant, x0 + pad, y0 + 16, { done: "#fff", rest: "#93c5fd", underline: "#fde68a" });
      // Romaji (and meaning) over the chant, like a word label's hint row: a learner who can't
      // read かんたんに yet still needs to know what to type. Above the box, off the hero's head.
      const romaji = helpRomaji(spellGoal);
      const hint = [romaji, hintMode === "always" ? glossOf(spellGoal) : ""].filter(Boolean).join(" · ");
      if (hint) {
        ctx.font = "500 12px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
        const hw = ctx.measureText(hint).width + pad * 2;
        const cx = Math.max(4 + hw / 2, Math.min(canvas.width / k - hw / 2 - 4, x0 + w / 2));
        let hy = y0 - 19;
        // On a phone the row can land under the top info panel (it was dimmed there): below the box instead.
        const top = document.querySelector(".hell-top");
        if (top && !top.hidden && !els.hud.hidden) {
          const r = top.getBoundingClientRect();
          const f = cssScale / k;
          const tx0 = (r.left - crect.left) * f;
          const tx1 = (r.right - crect.left) * f;
          const ty1 = (r.bottom - crect.top) * f;
          if (r.width && hy < ty1 && cx + hw / 2 > tx0 && cx - hw / 2 < tx1) hy = y0 + 23;
        }
        ctx.fillStyle = "rgba(8,8,12,0.78)";
        ctx.fillRect(cx - hw / 2, hy, hw, 18);
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde68a";
        ctx.fillText(hint, cx, hy + 13);
        const done = romaji && chant ? romajiDoneIn(romaji, spellGoal, chant) : "";
        if (done && hint.indexOf(done) === 0) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#6ee7c5";
          ctx.fillText(done, cx - ctx.measureText(hint).width / 2, hy + 13);
        }
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(shown, x0 + pad, y0 + 16);
    ctx.fillStyle = "#fff";
    ctx.fillText(prefix, x0 + pad, y0 + 16);
    let ni = prefix.length;
    while (ni < shown.length && /[^A-Za-z'\s]/.test(shown.charAt(ni))) ni += 1;
    if (ni < shown.length) {
      const nx = x0 + pad + ctx.measureText(shown.slice(0, ni)).width;
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(nx, y0 + 18, ctx.measureText(shown.charAt(ni)).width, 2);
    }
    ctx.restore();
  }

  // In town, an arrow at the screen edge points to the cathedral entrance whenever it
  // is off screen: new players could not find where the adventure starts.
  // Where the edge arrow (town: cathedral; floors: seen stairs down) and its label go
  // this frame (canvas px), or null.
  function townGuidePlace() {
    if (!level || mode !== "play" || showMap || !hero) return null;
    if (guide && guide.step !== "go") return null;
    let e = null;
    let label = "";
    if (level.dlvl === 0) {
      if (level.guideEntry === undefined) {
        level.guideEntry = null;
        eachStair(function (x, y, down) {
          if (down) level.guideEntry = { x: x, y: y };
        });
      }
      e = level.guideEntry;
      label = t("cathedral");
      // Learn Japanese: new players are pointed to the kana school first.
      const school = schoolGuide();
      if (school) {
        e = school;
        label = school.label;
      }
    } else {
      // In the cathedral, point to the stairs down once the hero has seen them
      // (not on the last trial floor, where they are blocked).
      // (nor on Bub's while he keeps them shut). Bub beaten, they are shown wherever they are.
      const d = level.dlvl < T.maxDlvl && !stairsShut() ? level.down : null;
      if (d && ((explored[d.y] && explored[d.y][d.x]) || level.dlvl === 2)) e = d;
      label = t("stairsNext");
    }
    if (!e) return null;
    const cw = canvas.width;
    const ch = canvas.height;
    // The destination's building sign is on screen (a phone often shows the sign but not the
    // NPC inside): the sign already says where to go, and an edge arrow would sit right on it.
    if (level.dlvl === 0 && level.buildings) {
      const signId = e === level.guideEntry ? "cathedral" : "schoolSign";
      const bd = level.buildings.filter(function (b) { return b.label === signId && !b.nosign; })[0];
      if (bd) {
        const sp = screenOf(bd.x + bd.w / 2, bd.y + bd.h / 2);
        const sy = sp.y - townSignLift(bd.label);
        const sx = cw / 2 + zoom * (sp.x - cw / 2);
        const syz = ch / 2 + zoom * (sy - ch / 2);
        if (sx > 0 && sx < cw && syz > 0 && syz < ch * 0.8) return null;
      }
    }
    const p = iso(e.x, e.y);
    const wx = p.x - cam.x + cw / 2;
    const wy = p.y - cam.y + ch / 2;
    const X = cw / 2 + zoom * (wx - cw / 2);
    const Y = ch / 2 + zoom * (wy - ch / 2);
    const rect = canvas.getBoundingClientRect();
    const s = cw / Math.max(1, rect.width);
    const m = 56 * s;
    // On screen (even near an edge): its own sign/name pill shows where it is, and an arrow at
    // the inset edge would land right on top of it (a phone's narrow stage).
    const e0 = 10 * s;
    // (The lower 120 px are a phone's buttons, which are away during the first steps.)
    if (X > e0 && X < cw - e0 && Y > e0 && Y < ch - (guide ? 10 : 120) * s) return null;
    const dx = X - cw / 2;
    const dy = Y - ch / 2;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    // Walk the ray from the centre to an inset rectangle edge.
    const insetX = cw / 2 - m;
    const insetY = ch / 2 - 96 * s;
    const tEdge = Math.min(ux ? insetX / Math.abs(ux) : 1e9, uy ? insetY / Math.abs(uy) : 1e9);
    let ax = cw / 2 + ux * tEdge;
    let ay = ch / 2 + uy * tEdge;
    // A phone's button band across the stage bottom: keep the arrow and its label above it.
    const wrapEl = document.querySelector(".hell-spell-wrap");
    if (wrapEl && !els.hud.hidden) {
      const wr = wrapEl.getBoundingClientRect();
      if (wr.height && wr.width >= rect.width * 0.6) {
        const bandY = (wr.top - rect.top) * s;
        const lim = bandY - (uy > 0.5 ? 22 : 54) * s;
        if (ay > lim) ay = lim;
      }
    }
    ctx.save();
    ctx.font = "700 " + Math.round(13 * s) + "px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    const tw = ctx.measureText(label).width + 14 * s;
    ctx.restore();
    // The info panel sits in the top-left corner: slide the arrow and its label right of it
    // (on a phone the label ran into the panel).
    const topEl = document.querySelector(".hell-top");
    if (topEl && !els.hud.hidden) {
      const tr = topEl.getBoundingClientRect();
      if (tr.width && tr.height) {
        const px1 = (tr.right - rect.left) * s + 6 * s;
        const py1 = (tr.bottom - rect.top) * s + 4 * s;
        const left = Math.min(ax - 18 * s, ax - tw / 2);
        if (Math.min(ay - 18 * s, ay + (uy > 0.5 ? -43 : 19) * s) < py1 && left < px1) {
          // Only as far as the gap before the minimap allows (a phone has little room).
          let shift = px1 - left;
          if (miniMap) {
            const right = Math.max(ax + 18 * s, ax + tw / 2);
            shift = Math.min(shift, Math.max(0, miniMap.x0 - 4 * s - right));
          }
          ax += shift;
        }
      }
    }
    // The minimap sits in the top-right corner: slide the arrow down below it.
    if (miniMap) {
      const pad = 22 * s;
      const mx0 = miniMap.x0 - pad;
      const mx1 = miniMap.x0 + miniMap.size + pad;
      const my1 = miniMap.y0 + miniMap.size + pad;
      if (ax > mx0 && ax < mx1 && ay < my1) ay = my1;
    }
    // The info panel's box (canvas px): the label below never moves onto it.
    let topBox = null;
    if (topEl && !els.hud.hidden) {
      const tr = topEl.getBoundingClientRect();
      if (tr.width && tr.height) topBox = { x: (tr.left - rect.left) * s, y: (tr.top - rect.top) * s, w: tr.width * s, h: tr.height * s };
    }
    const lx = Math.max(tw / 2 + 4 * s, Math.min(cw - tw / 2 - 4 * s, ax));
    // World text (building signs, NPC pills) under a box: overlap area in canvas px.
    const tagArea = function (bx0, by0, bx1, by1) {
      let area = 0;
      worldTags.forEach(function (r) {
        const rx = cw / 2 + zoom * (r.x - cw / 2);
        const ry = ch / 2 + zoom * (r.y - ch / 2);
        const ox = Math.min(bx1, rx + r.w * zoom) - Math.max(bx0, rx);
        const oy = Math.min(by1, ry + r.h * zoom) - Math.max(by0, ry);
        if (ox > 0 && oy > 0) area += ox * oy;
      });
      return area;
    };
    // How much the arrow (at y aY) and its label (at y lY) cover: world text, and never
    // the top-left info box or the minimap (on a phone the label flipped above the arrow to
    // clear an NPC pill and went under the minimap: "Cathedral" read "Cath").
    const covered = function (aY, lY) {
      let area = tagArea(lx - tw / 2, lY - 13 * s, lx + tw / 2, lY + 6 * s) + tagArea(ax - 18 * s, aY - 18 * s, ax + 18 * s, aY + 18 * s);
      if (topBox && lx - tw / 2 < topBox.x + topBox.w && lY - 13 * s < topBox.y + topBox.h) area += 1e9;
      if (miniMap && lx + tw / 2 > miniMap.x0 - 4 * s && lx - tw / 2 < miniMap.x0 + miniMap.size + 4 * s &&
        lY - 13 * s < miniMap.y0 + miniMap.size + 4 * s) area += 1e9;
      return area;
    };
    // The label goes below the arrow (above it when the arrow points down); if that covers
    // a building sign or an NPC pill, the other side.
    let ly = ay + (uy > 0.5 ? -30 * s : 32 * s);
    const lyAlt = ay + (uy > 0.5 ? 32 * s : -30 * s);
    if (covered(ay, ly) > 0 && covered(ay, lyAlt) < covered(ay, ly) && lyAlt - 13 * s > 0) ly = lyAlt;
    // Still covered (a sign right at the arrow, the info box above it): step the arrow and
    // its label down the screen edge until both are clear.
    if (covered(ay, ly) > 0 && uy <= 0.5) {
      for (let n = 1; n <= 6; n += 1) {
        const d = n * 18 * s;
        if (ly + d + 6 * s > ch * 0.7) break;
        if (covered(ay + d, ly + d) === 0) {
          ay += d;
          ly += d;
          break;
        }
      }
    }
    const x0 = Math.min(ax - 18 * s, lx - tw / 2);
    const x1 = Math.max(ax + 18 * s, lx + tw / 2);
    const y0 = Math.min(ay - 18 * s, ly - 13 * s);
    const y1 = Math.max(ay + 18 * s, ly + 6 * s);
    return { ax: ax, ay: ay, ux: ux, uy: uy, s: s, label: label, tw: tw, lx: lx, ly: ly, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, target: e };
  }

  function drawTownGuide() {
    const g = townGuidePlace();
    if (!g) return;
    const ax = g.ax;
    const ay = g.ay;
    const ux = g.ux;
    const uy = g.uy;
    const s = g.s;
    const pulse = reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(performance.now() / 260);
    ctx.save();
    ctx.translate(ax, ay);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "rgba(8,8,12,0.82)";
    ctx.beginPath();
    ctx.arc(0, 0, 17 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d4a017";
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    ctx.rotate(Math.atan2(uy, ux));
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.moveTo(10 * s, 0);
    ctx.lineTo(-6 * s, -7 * s);
    ctx.lineTo(-2 * s, 0);
    ctx.lineTo(-6 * s, 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.font = "700 " + Math.round(13 * s) + "px DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(8,8,12,0.82)";
    ctx.fillRect(g.lx - g.tw / 2, g.ly - 13 * s, g.tw, 19 * s);
    ctx.fillStyle = "#fde68a";
    ctx.fillText(g.label, g.lx, g.ly + 1 * s);
    ctx.restore();
  }

  // The map's title and legend rows (canvas px): under the zoom/map/menu buttons when those
  // span the stage top (a phone), else at the top. bottom: where the map itself may start.
  function mapHeader() {
    const mr = canvas.getBoundingClientRect();
    const ms = canvas.width / Math.max(1, mr.width);
    let top = 0;
    const view = document.querySelector(".hell-view");
    if (view) {
      const vr = view.getBoundingClientRect();
      if (vr.height && vr.width >= mr.width * 0.5) top = vr.bottom - mr.top;
    }
    const ty = Math.round((Math.max(26, top + 22)) * ms);
    const ly = ty + Math.round(20 * ms);
    return { ms: ms, ty: ty, ly: ly, bottom: ly + Math.round(10 * ms) };
  }

  function layoutMap() {
    if (!level) return null;
    const pad = Math.max(48, canvas.height * 0.08);
    const top = Math.max(pad, mapHeader().bottom);
    // Keep the map above the orbs and belt (and a phone's button band), and clear of the
    // panel buttons where they stand in a column at the right: on a tablet the map ran under both.
    let bottom = canvas.height - pad;
    let side = pad;
    const r = canvas.getBoundingClientRect();
    if (r.width && !els.hud.hidden) {
      const s = canvas.width / r.width;
      const panelEl = document.querySelector(".hell-panel");
      const wrapEl = document.querySelector(".hell-spell-wrap");
      const pr = panelEl ? panelEl.getBoundingClientRect() : null;
      if (pr && pr.height) bottom = Math.min(bottom, (pr.top - r.top) * s - 8 * s);
      const wr = wrapEl ? wrapEl.getBoundingClientRect() : null;
      if (wr && wr.height) {
        if (wr.width >= r.width * 0.6) bottom = Math.min(bottom, (wr.top - r.top) * s - 8 * s);
        else side = Math.max(side, (r.right - wr.left) * s + 8 * s);
      }
    }
    // In the cathedral only what was explored is drawn: fit that (at least 24 tiles across), not
    // the whole 80 x 80 floor, which left a phone a 40 px patch in an empty screen. Town: all of it.
    let x0 = 0, y0 = 0, x1 = level.w - 1, y1 = level.h - 1;
    if (level.dlvl !== 0) {
      let found = false;
      for (let y = 0; y < level.h; y += 1) {
        const row = explored[y];
        if (!row) continue;
        for (let x = 0; x < level.w; x += 1) {
          if (!row[x]) continue;
          if (!found) { x0 = x1 = x; y0 = y1 = y; found = true; }
          else { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
      }
      if (found) {
        const MIN = 24;
        const grow = function (a, b, n) {
          a -= 2; b += 2;
          if (b - a + 1 < MIN) { const more = MIN - (b - a + 1); a -= Math.floor(more / 2); b += Math.ceil(more / 2); }
          if (a < 0) { b -= a; a = 0; }
          if (b > n - 1) { a -= b - (n - 1); b = n - 1; }
          return [Math.max(0, a), b];
        };
        const gx = grow(x0, x1, level.w);
        const gy = grow(y0, y1, level.h);
        x0 = gx[0]; x1 = gx[1]; y0 = gy[0]; y1 = gy[1];
      } else { x0 = 0; y0 = 0; x1 = level.w - 1; y1 = level.h - 1; }
    }
    const spanW = x1 - x0 + 1;
    const spanH = y1 - y0 + 1;
    const cell = Math.max(3, Math.min((canvas.width - side * 2) / spanW, (bottom - top) / spanH));
    return {
      cell: cell,
      ox: (canvas.width - spanW * cell) / 2 - x0 * cell,
      oy: Math.max(top, (top + bottom - spanH * cell) / 2) - y0 * cell
    };
  }

  function mapCellColor(x, y) {
    const k = level.kind[y][x];
    const litNow = lit[y] && lit[y][x];
    if (k === KIND.grass) return litNow ? "#3d7a44" : "#1a3a20";
    if (k === KIND.water) return "#2f6690";
    if (k === KIND.floor) return litNow ? (level.dlvl === 0 ? "#b89a72" : "#6a6460") : "#3a3028";
    if (k === KIND.wall || k === KIND.building || k === KIND.pillar) return level.dlvl === 0 ? "#c4b49a" : "#8a8490";
    if (k === KIND.dirt) return level.dlvl === 0 ? "#163820" : "#140f0c";
    if (k === KIND.stairsUp || k === KIND.stairsDown) return litNow ? "#8a7358" : "#3a3028";
    if (k === KIND.door) {
      const d = doorAt(x, y);
      return d && d.open ? "#8a7358" : "#c48a3a";
    }
    if (k === KIND.grate) return "#9aa3b2";
    return "#1a120c";
  }

  function drawMap() {
    // The info panel (floor, XP, gold) would cover the map's top rows: hidden while it is open.
    const mapOpen = !!(showMap && level);
    if (stage.classList.contains("is-map") !== mapOpen) stage.classList.toggle("is-map", mapOpen);
    if (!mapOpen) return;
    const m = layoutMap();
    if (!m) return;
    ctx.fillStyle = "rgba(4, 4, 8, 0.84)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < level.h; y += 1) {
      for (let x = 0; x < level.w; x += 1) {
        if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) continue;
        ctx.fillStyle = mapCellColor(x, y);
        ctx.fillRect(m.ox + x * m.cell, m.oy + y * m.cell, m.cell, m.cell);
      }
    }
    objects.forEach(function (o) {
      if (o.kind === "door") return;
      if (level.dlvl !== 0 && (!explored[o.y] || !explored[o.y][o.x])) return;
      ctx.fillStyle = o.opened ? "#3a2a18" : o.kind === "chest" ? "#c48a3a" : o.kind === "shrine" ? "#6ee7c5" : "#6a3a18";
      ctx.fillRect(m.ox + o.x * m.cell, m.oy + o.y * m.cell, m.cell, m.cell);
    });
    drops.forEach(function (d) {
      if (level.dlvl !== 0 && (!explored[d.y] || !explored[d.y][d.x])) return;
      ctx.fillStyle = d.kind === "gold" ? "#d4a017" : d.kind === "heal" ? "#f87171" : d.kind === "mana" ? "#7dd3fc" : "#c4b49a";
      ctx.fillRect(m.ox + d.x * m.cell + m.cell * 0.2, m.oy + d.y * m.cell + m.cell * 0.2, m.cell * 0.6, m.cell * 0.6);
    });
    monsters.forEach(function (mon) {
      if (!explored[mon.y] || !explored[mon.y][mon.x]) return;
      ctx.fillStyle = mon.type.color;
      ctx.fillRect(m.ox + mon.x * m.cell, m.oy + mon.y * m.cell, m.cell, m.cell);
    });
    if (level.npcs) {
      level.npcs.forEach(function (n) {
        ctx.fillStyle = n.color || "#c4b49a";
        ctx.fillRect(m.ox + n.x * m.cell, m.oy + n.y * m.cell, m.cell, m.cell);
      });
    }
    eachStair(function (x, y, down) {
      if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) return;
      drawStairMark(m.ox + x * m.cell, m.oy + y * m.cell, m.cell, down);
    });
    ctx.fillStyle = "#6ee7c5";
    ctx.fillRect(m.ox + hero.x * m.cell, m.oy + hero.y * m.cell, m.cell, m.cell);
    // Title and a small legend, sized in CSS pixels so they stay readable on hi-dpi.
    const head = mapHeader();
    const ms = head.ms;
    const font = "DM Sans, \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    const ty = head.ty;
    ctx.fillStyle = "#f5e6c8";
    ctx.font = "700 " + Math.round(15 * ms) + "px " + font;
    ctx.textAlign = "center";
    ctx.fillText(t("map"), canvas.width / 2, ty);
    const keys = [["#6ee7c5", t("mapYou")], ["#fca5a5", t("stairsNext")], ["#c48a3a", t("mapChest")]];
    ctx.font = "600 " + Math.round(12 * ms) + "px " + font;
    const sw = Math.round(9 * ms);
    const gap = Math.round(14 * ms);
    const widths = keys.map(function (kv) { return sw + Math.round(5 * ms) + ctx.measureText(kv[1]).width; });
    let lx = canvas.width / 2 - (widths.reduce(function (a, b) { return a + b; }, 0) + gap * (keys.length - 1)) / 2;
    const ly = head.ly;
    ctx.textAlign = "left";
    keys.forEach(function (kv, i) {
      ctx.fillStyle = kv[0];
      ctx.fillRect(lx, ly - sw, sw, sw);
      ctx.fillStyle = "#d9d0c4";
      ctx.fillText(kv[1], lx + sw + Math.round(5 * ms), ly);
      lx += widths[i] + gap;
    });
  }

  function drawMiniMap() {
    miniMap = null;
    if (guide) return;
    if (showMap || !level || !hero) return;
    if (mode === "title" || mode === "dead" || mode === "won") return;
    const range = 16;
    const span = range * 2 + 1;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / Math.max(1, rect.width);
    // Very narrow phones: a smaller minimap so it clears the place box.
    let size = Math.round(Math.min(148, Math.max(rect.width < 400 ? 90 : 112, rect.width * 0.16)) * scale);
    const y0 = Math.round(46 * scale);
    // A short stage (a phone held sideways): the panel-button column at the right reaches up
    // under the minimap. Shrink the minimap to fit above it, or leave it out (Tab still opens
    // the full map) rather than draw it under the buttons.
    const wrapEl = document.querySelector(".hell-spell-wrap");
    if (wrapEl && !els.hud.hidden) {
      const wr = wrapEl.getBoundingClientRect();
      if (wr.height && wr.width < rect.width * 0.6 && wr.left < rect.right) {
        const room = Math.round((wr.top - rect.top - 10) * scale) - y0;
        if (room < size) {
          if (room < 56 * scale) return;
          size = room;
        }
      }
    }
    const cell = size / span;
    const x0 = canvas.width - size - Math.round(12 * scale);
    miniMap = { x0: x0, y0: y0, size: size, cell: cell, range: range };
    const ox = hero.x - range;
    const oy = hero.y - range;
    ctx.fillStyle = "rgba(8, 6, 4, 0.86)";
    ctx.fillRect(x0 - 5, y0 - 5, size + 10, size + 10);
    ctx.strokeStyle = "rgba(212, 160, 23, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x0 - 5, y0 - 5, size + 10, size + 10);
    for (let j = 0; j < span; j += 1) {
      for (let i = 0; i < span; i += 1) {
        const x = ox + i;
        const y = oy + j;
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) continue;
        ctx.fillStyle = mapCellColor(x, y);
        ctx.fillRect(x0 + i * cell, y0 + j * cell, cell + 0.4, cell + 0.4);
      }
    }
    function inMini(x, y) {
      return x >= ox && y >= oy && x < ox + span && y < oy + span;
    }
    objects.forEach(function (o) {
      if (o.kind === "door") return;
      if (!inMini(o.x, o.y)) return;
      if (level.dlvl !== 0 && (!explored[o.y] || !explored[o.y][o.x])) return;
      ctx.fillStyle = o.opened ? "#3a2a18" : o.kind === "chest" ? "#c48a3a" : o.kind === "shrine" ? "#6ee7c5" : "#6a3a18";
      ctx.fillRect(x0 + (o.x - ox) * cell, y0 + (o.y - oy) * cell, cell, cell);
    });
    drops.forEach(function (d) {
      if (!inMini(d.x, d.y)) return;
      if (level.dlvl !== 0 && (!explored[d.y] || !explored[d.y][d.x])) return;
      ctx.fillStyle = d.kind === "gold" ? "#d4a017" : d.kind === "heal" ? "#f87171" : d.kind === "mana" ? "#7dd3fc" : "#c4b49a";
      ctx.fillRect(x0 + (d.x - ox) * cell + cell * 0.2, y0 + (d.y - oy) * cell + cell * 0.2, cell * 0.6, cell * 0.6);
    });
    monsters.forEach(function (mon) {
      if (!inMini(mon.x, mon.y)) return;
      if (!explored[mon.y] || !explored[mon.y][mon.x]) return;
      ctx.fillStyle = mon.type.color;
      ctx.fillRect(x0 + (mon.x - ox) * cell, y0 + (mon.y - oy) * cell, cell, cell);
    });
    if (level.npcs) {
      level.npcs.forEach(function (n) {
        if (!inMini(n.x, n.y)) return;
        ctx.fillStyle = n.color || "#c4b49a";
        ctx.fillRect(x0 + (n.x - ox) * cell, y0 + (n.y - oy) * cell, cell, cell);
      });
    }
    eachStair(function (x, y, down) {
      if (!inMini(x, y)) return;
      if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) return;
      drawStairMark(x0 + (x - ox) * cell, y0 + (y - oy) * cell, cell, down);
    });
    ctx.fillStyle = "#6ee7c5";
    ctx.fillRect(x0 + range * cell, y0 + range * cell, Math.max(2, cell + 1), Math.max(2, cell + 1));
  }

  function refreshHud() {
    if (!hero) return;
    // First steps: only what is of use yet. All of it from the first time in the cathedral on.
    stage.classList.toggle("is-guided", !!guide);
    stage.classList.toggle("is-fresh", !!hero.fresh);
    stage.classList.toggle("is-poor", !!hero.fresh && !hero.gold && !hero.xp);
    stage.classList.toggle("is-empty", !!hero.fresh && !hero.gold && !(hero.inv && hero.inv.length));
    fillGuide();
    els.hud.hidden = gamesOnly || (mode !== "play" && mode !== "pause" && mode !== "talk" && !sheetsOpen());
    if (leftPanel === "char") fillCharSheet();
    els.place.textContent = hero.dlvl === 0 ? t("town") : t("floor", { n: hero.dlvl, theme: themeName(hero.dlvl) });
    const need = xpNeed(hero.level);
    const pct = need ? Math.min(100, (hero.xp / need) * 100) : 0;
    els.xpBar.style.width = pct + "%";
    els.xp.setAttribute("aria-valuenow", String(hero.xp));
    els.xp.setAttribute("aria-valuemax", String(need));
    els.xpText.textContent = t("level") + " " + hero.level + " · " + t("xpShort") + " " + hero.xp + " / " + need;
    els.gold.textContent = (hero.gold || 0) + " " + t("gold");
    setMute(muted);
    if (els.volLabel) els.volLabel.textContent = t("vol");
    if (els.vol) {
      const pct = Math.round(soundVol * 100);
      els.vol.value = String(pct);
      els.vol.setAttribute("aria-valuenow", String(pct));
    }
    els.life.textContent = Math.max(0, Math.ceil(hero.life)) + "/" + hero.maxLife;
    els.mana.textContent = Math.max(0, Math.ceil(hero.mana)) + "/" + hero.maxMana;
    const lifePct = hero.maxLife ? Math.max(0, Math.min(100, (hero.life / hero.maxLife) * 100)) : 0;
    const manaPct = hero.maxMana ? Math.max(0, Math.min(100, (hero.mana / hero.maxMana) * 100)) : 0;
    if (els.lifeFill) els.lifeFill.style.height = lifePct + "%";
    if (els.manaFill) els.manaFill.style.height = manaPct + "%";
    if (els.lifeOrb) els.lifeOrb.classList.toggle("is-low", lifePct > 0 && lifePct <= 25);
    els.spell.textContent = t("simplify") + "  " + T.manaCostSimplify;
    els.spell.disabled = !!(hero && hero.dlvl === 0);
    els.spell.classList.toggle("is-off", !!(hero && hero.dlvl === 0));
    // A phone's button band fits one row only with short labels (en "Character" wraps it).
    const short = window.matchMedia && window.matchMedia("(max-width: 560px)").matches ? "Short" : "";
    els.charBtn.textContent = t("character" + short) + (hero.points > 0 ? " +" + hero.points : "");
    els.charBtn.title = t("character") + " (C)";
    els.charBtn.classList.toggle("has-points", hero.points > 0);
    els.invBtn.textContent = t("inventory" + short);
    els.invBtn.title = t("inventory") + " (I)";
    if (els.bookBtn) {
      els.bookBtn.textContent = t("spellbook" + short);
      els.bookBtn.title = t("spellbook") + " (B)";
    }
    if (els.bestiaryBtn) {
      els.bestiaryBtn.textContent = t("bestiary");
      els.bestiaryBtn.title = t("bestiary") + " (L)";
    }
    els.mapBtn.textContent = t("map");
    els.mapBtn.title = t("map") + " (Tab)";
    renderFullBtns();
    if (els.typeBtn) {
      els.typeBtn.textContent = t("typeBtn");
      els.typeBtn.title = t("typeBtnTip");
    }
    const tutorType = document.getElementById("btn-tutor-type");
    if (tutorType) {
      tutorType.textContent = t("typeBtn");
      tutorType.title = t("typeBtnTip");
    }
    if (els.typeIn) els.typeIn.setAttribute("aria-label", t("typeInLabel"));
    if (els.srFoes) els.srFoes.setAttribute("aria-label", t("srFoesLabel"));
    srFoesKey = null;
    const pauseBtnEl = document.getElementById("hell-pause-btn");
    if (pauseBtnEl) {
      pauseBtnEl.textContent = t("pauseBtn");
      pauseBtnEl.title = t("pauseBtnTip");
    }
    const resumeEl = document.getElementById("btn-resume");
    if (resumeEl) resumeEl.textContent = t("resume");
    const menuEl = document.getElementById("btn-main-menu");
    if (menuEl) menuEl.textContent = t("menuBack");
    const stayEl = document.getElementById("btn-leave-stay");
    if (stayEl) stayEl.textContent = t("menuLeaveNo");
    const goEl = document.getElementById("btn-leave-go");
    if (goEl) goEl.textContent = t("menuLeaveYes");
    if (leaveAsked()) document.getElementById("pause-leave-text").textContent = t("menuLeaveAsk");
    els.mapBtn.setAttribute("aria-pressed", showMap ? "true" : "false");
    els.zoomIn.title = t("zoomIn") + " (Z)";
    els.zoomOut.title = t("zoomOut") + " (Shift+Z)";
    refreshDurIcons();
    els.belt.innerHTML = "";
    hero.belt.forEach(function (item, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-slot";
      btn.dataset.belt = String(i);
      const kbd = document.createElement("kbd");
      kbd.textContent = String(i + 1);
      btn.appendChild(kbd);
      // Screen readers and hover: slot number plus what is in it.
      let slotName = String(i + 1) + ": " + t("beltEmpty");
      try { if (item) slotName = String(i + 1) + ": " + labelOf(item); } catch (err) { /* keep number only */ }
      btn.setAttribute("aria-label", slotName);
      btn.title = slotName;
      if (item) {
        const ico = document.createElement("span");
        ico.innerHTML = iconSvg(item.id);
        btn.appendChild(ico);
        bindDrag(btn, { from: "belt", index: i, it: { uid: uid(), kind: item.id } });
      }
      btn.addEventListener("click", function () {
        if (drag) return;
        drink(i);
      });
      els.belt.appendChild(btn);
    });
    applyLabels();
  }

  // Title card: two flags, one per language to learn. Each goes on with its own course's hero
  // (name, level and place under it), or starts the first one; other saves are behind Saves.
  // The flags are drawn here (Windows shows no flag emoji): Japan, and the United States for the
  // game's en-US voice. small: for the mini games' switch, where 50 stars would only be noise.
  function flagSvg(id, small) {
    const svg = function (box, body) {
      return '<svg class="hell-flag" viewBox="0 0 ' + box + '" aria-hidden="true" focusable="false">' + body + "</svg>";
    };
    // 3:2, the disc 3/5 of the height, centred.
    if (id === "ja") return svg("150 100", '<path fill="#fff" d="M0 0h150v100H0z"/><circle cx="75" cy="50" r="30" fill="#bc002d"/>');
    // 19:10, 13 stripes; the canton is 7 stripes tall and 0.76 of the height wide.
    let body = '<path fill="#fff" d="M0 0h247v130H0z"/><path fill="#b22234" d="';
    for (let i = 0; i < 13; i += 2) body += "M0 " + i * 10 + "h247v10H0z";
    body += '"/><path fill="#3c3b6e" d="M0 0h98.8v70H0z"/>';
    let stars = "";
    if (small) {
      for (let y = 1; y <= 3; y += 1) {
        for (let x = 1; x <= 4; x += 1) stars += '<circle cx="' + (x * 19.76).toFixed(2) + '" cy="' + y * 17.5 + '" r="4.5"/>';
      }
    } else {
      // Nine rows, six and five stars in turn: 50.
      for (let r = 1; r <= 9; r += 1) {
        for (let k = r % 2 ? 1 : 2; k <= 11; k += 2) {
          stars += '<path d="M' + (k * 8.233).toFixed(2) + " " + (r * 7 - 4) + 'l.9 2.76h2.9l-2.35 1.7.9 2.77-2.35-1.7-2.35 1.7.9-2.77-2.35-1.7h2.9z"/>';
        }
      }
    }
    return svg("247 130", body + '<g fill="#fff">' + stars + "</g>");
  }
  function canStudy(id) {
    return id !== "ja" || !!(ROMAJI && DATA_JA);
  }
  function fillStarts(box) {
    if (!box) return;
    const ae = document.activeElement;
    const at = ae && box.contains(ae) ? ae.id : "";
    box.innerHTML = "";
    box.setAttribute("aria-label", t("studyLabel"));
    const ids = ["ja", "en"].filter(canStudy);
    const saves = {};
    ids.forEach(function (id) { saves[id] = listSlots(id); });
    const some = ids.some(function (id) { return saves[id].length; });
    const last = lastCourse();
    ids.forEach(function (id) {
      const name = t(id === "ja" ? "studyJaShort" : "studyEnShort");
      const cur = currentSlot(id);
      const raw = cur ? slotRaw(cur) : null;
      const col = el("div", "hell-course");
      const b = el("button", "hell-start is-" + id + (raw && id === last ? " is-last" : ""));
      b.type = "button";
      b.id = "btn-start-" + id;
      b.setAttribute("data-study", id);
      const pic = el("span", "hell-start-pic");
      pic.innerHTML = flagSvg(id);
      b.appendChild(pic);
      b.appendChild(el("span", "hell-start-name", name));
      if (raw) {
        const line = saveName(raw, cur) + " · " + saveSubLine(raw, true);
        const who = el("span", "hell-start-who");
        who.appendChild(el("span", "hell-start-hero", "▶ " + saveName(raw, cur)));
        who.appendChild(el("span", "", saveSubLine(raw, true)));
        b.appendChild(who);
        b.setAttribute("aria-label", t("goOnAs", { lang: name, line: line }));
      } else {
        b.setAttribute("aria-label", t("startAs", { lang: name }));
        if (some) b.appendChild(el("span", "hell-start-who", "+ " + t("newHero")));
      }
      b.addEventListener("click", function () {
        // Looked up when pressed: another tab may have made or deleted a save since.
        const now = currentSlot(id);
        if (now) continueSlot(now, id);
        else startHero(id);
      });
      col.appendChild(b);
      if (raw) {
        const sb = el("button", "hell-title-saves", t("savesBtn", { n: saves[id].length }));
        sb.type = "button";
        sb.id = "btn-saves-" + id;
        sb.setAttribute("aria-label", name + ariaColon() + t("savesBtn", { n: saves[id].length }));
        sb.addEventListener("click", function () { openSaves(id); });
        col.appendChild(sb);
      }
      box.appendChild(col);
    });
    const again = at && document.getElementById(at);
    if (again) again.focus({ preventScroll: true });
  }
  // The course of the save played last.
  function lastCourse() {
    const all = listSlots();
    return all.length ? studyOf(all[0].raw) || study : study;
  }
  function fillStudy() {
    fillStarts(document.getElementById("title-starts"));
    // Which language the mini games are in.
    const box = document.getElementById("title-games-study");
    if (!box) return;
    const ae = document.activeElement;
    const at = ae && box.contains(ae) ? ae.getAttribute("data-study") : "";
    box.hidden = !canStudy("ja");
    box.innerHTML = "";
    box.setAttribute("aria-label", t("miniGames") + ariaColon() + t("studyLabel"));
    ["ja", "en"].forEach(function (id) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-study", id);
      b.innerHTML = flagSvg(id, true);
      b.setAttribute("aria-label", t(id === "ja" ? "studyJaShort" : "studyEnShort"));
      b.setAttribute("aria-pressed", study === id ? "true" : "false");
      b.addEventListener("click", function () { setStudy(id); });
      box.appendChild(b);
      if (at === id) b.focus({ preventScroll: true });
    });
  }
  // The menu language on the pause card: the page's own language links sit outside the game,
  // where Tab never reaches during play (Tab opens the map), so keyboard players get them here.
  function fillUiLang() {
    const box = document.getElementById("pause-ui-lang");
    if (!box) return;
    const links = Array.prototype.slice.call(document.querySelectorAll(".lang-switch a[data-lang]"));
    box.hidden = !links.length;
    const had = box.contains(document.activeElement);
    box.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z"/></svg>';
    const focusNow = function () {
      const on = box.querySelector('[aria-checked="true"]');
      if (on) on.focus({ preventScroll: true });
    };
    const seg = settingSeg(links.map(function (a) {
      const id = a.getAttribute("data-lang");
      return [id, a.textContent.trim(), id === "jp" ? "ja" : id === "kr" ? "ko" : "en"];
    }), lang(), function (id) {
      // The page is written anew in that language: focus stays on the choice just made.
      links.filter(function (a) { return a.getAttribute("data-lang") === id; })[0].click();
      setTimeout(function () { if (mode === "pause") focusNow(); }, 0);
    });
    seg.setAttribute("aria-label", t("uiLangLabel"));
    box.appendChild(seg);
    if (had) focusNow();
  }
  // The keys, drawn as key caps (folded away; a touch screen has none).
  function fillKeys() {
    const fold = document.getElementById("pause-keys");
    if (!fold) return;
    fold.hidden = coarsePointer();
    fold.querySelector("summary").textContent = t("setKeys");
    const box = document.getElementById("pause-keys-list");
    box.innerHTML = "";
    [["← ↑ ↓ →", "keyWalk"], ["[ ]", "keyEnemy"], ["C", "character"], ["I", "inventory"], ["B", "spellbook"], ["L", "bestiary"],
      ["Tab", "map"], ["Z", "keyZoom"], ["Esc", "pauseBtn"]].forEach(function (k) {
      const row = el("div", "hell-key");
      const caps = el("span", "hell-key-caps");
      k[0].split(" ").forEach(function (c) { caps.appendChild(el("kbd", "", c)); });
      row.appendChild(caps);
      row.appendChild(el("span", "", t(k[1])));
      box.appendChild(row);
    });
  }
  // The kana school and Speak mode read the course from the setting, which another tab with the
  // other course may have changed since: this tab's comes back when it is used again.
  window.addEventListener("focus", function () {
    if (hero && !gamesOnly && hero.study) storeSetting(STUDY_KEY, hero.study);
  });
  function setStudy(id) {
    if (STUDIES.indexOf(id) < 0 || id === study) return;
    // A hero in play stays in its course: the other one is reached from the title card.
    if (hero && hero.study && !gamesOnly) return;
    if (id === "ja" && (!ROMAJI || !DATA_JA)) return;
    study = id;
    storeSetting(STUDY_KEY, id);
    // Monsters and objects already on the floor take lines in the new language.
    if (hero && level) {
      monsters.forEach(function (m) {
        const script = talkScript(m.type);
        m.lines = m.type.boss ? script.slice() : script.slice(0, Math.max(1, Math.min(script.length, m.lines.length)));
        setLine(m, 0);
      });
      const lines = DATA.containers || {};
      objects.forEach(function (o) {
        if (o.kind === "door") {
          const d = doorAt(o.x, o.y);
          setDoorGoal(o, !!(d && d.open));
          return;
        }
        const en = o.kind === "chest" ? lines.chest : o.kind === "shrine" ? shrineOf(o.shrine).word : lines.barrel;
        o.raw = objWord(en || "Open");
        o.goal = lineGoal(o.raw, hero.name);
        o.typed = "";
      });
      typed = "";
      target = null;
      objTarget = null;
    }
    applyLabels();
    syncAmbient(); // the town bed differs by study
  }

  // Static labels; runs before a hero exists (title and create screens).
  function applyLabels() {
    if (UPDATE) UPDATE.label();
    if (els.restart) {
      els.restart.textContent = t("restart");
      els.restart.title = t("restartTip");
    }
    speakIndicator();
    document.getElementById("btn-char-close").setAttribute("aria-label", t("close"));
    document.getElementById("btn-inv-close").setAttribute("aria-label", t("close"));
    ["btn-book-close", "btn-bestiary-close"].forEach(function (id) {
      const b = document.getElementById(id);
      if (b) b.setAttribute("aria-label", t("close"));
    });
    // Screen readers in jp/kr should hear the same words the page shows.
    [["hell-vol", "aria-label", "volumeLabel"], ["hell-zoom-out", "aria-label", "zoomOut"], ["hell-zoom-in", "aria-label", "zoomIn"],
      ["hell-life", "title", "life"], ["hell-mana", "title", "mana"]].forEach(function (a) {
      const el = document.getElementById(a[0]);
      if (el) el.setAttribute(a[1], t(a[2]));
    });
    const volLabel = document.querySelector(".hell-vol");
    if (volLabel) volLabel.title = t("volumeLabel");
    document.getElementById("btn-talk-close").textContent = t("leave");
    document.getElementById("btn-town").textContent = t("returnTown");
    const pauseTitle = document.getElementById("pause-title");
    if (pauseTitle) pauseTitle.textContent = t("paused");
    fillKeys();
    fillStudy();
    fillUiLang();
    els.dead.querySelector("h2").textContent = t("died");
    els.dead.querySelector(".hell-card-lead").textContent =
      t("diedLead") + (deathLoss > 0 ? " " + t("diedGold", { n: deathLoss }) : "");
    fillCalmHint();
    fillWon();
    document.getElementById("btn-keep").textContent = t("keepPlaying");
    els.summary.querySelector("h2").textContent = t("sumTitle");
    document.getElementById("btn-summary").textContent = t("okBtn");
    const nameHint = document.getElementById("char-name-hint");
    if (nameHint) nameHint.textContent = t("nameHint");
    const nameIn = document.getElementById("char-name-in");
    if (nameIn) nameIn.setAttribute("aria-label", t("heroName"));
    [["btn-char-rename", "rename"], ["btn-char-name-ok", "renameOk"]].forEach(function (a) {
      const b = document.getElementById(a[0]);
      if (!b) return;
      b.setAttribute("aria-label", t(a[1]));
      b.title = t(a[1]);
    });
    // Continue says, on its second line, which saved hero it loads; Saves counts them.
    refreshTitleSaves();
    if (els.saves && !els.saves.hidden) renderSaves();
    // Mini games: what they are depends on what is learned (kana school games, or the English hall's).
    const gName = document.getElementById("title-games-name");
    if (gName) gName.textContent = t("miniGames");
    const tools = document.getElementById("title-tools");
    if (tools) tools.setAttribute("aria-label", t("screenTools"));
    fillSettings();
    els.tutor.querySelector("h2").textContent = t("chroniclerName");
    els.tutor.querySelector(".hell-card-lead").textContent = t(tutorStep === 2 ? "tutorStep2" : "tutorStep1");
    document.getElementById("btn-tutor").textContent = t(tutorStep === 2 ? "tutorGo" : "tutorSkip");
  }

  function charRow(dl, label, value, opts) {
    opts = opts || {};
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = String(value);
    if (opts.gap) {
      dt.classList.add("is-gap");
      dd.classList.add("is-gap");
    }
    if (opts.gold) dd.classList.add("is-gold");
    if (opts.key && hero.points > 0 && hero[opts.key] < opts.max) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-plus";
      btn.textContent = "+";
      btn.title = label + " +1: " + t("help_" + opts.key);
      btn.setAttribute("aria-label", btn.title);
      btn.addEventListener("click", function () {
        if (hero.points <= 0 || hero[opts.key] >= opts.max) return;
        hero[opts.key] += 1;
        hero.points -= 1;
        const oldMaxL = hero.maxLife;
        const oldMaxM = hero.maxMana;
        fillHero(hero);
        hero.life += hero.maxLife - oldMaxL;
        hero.mana += hero.maxMana - oldMaxM;
        save();
        refreshHud();
        if (leftPanel === "char") fillCharSheet();
      });
      dd.appendChild(btn);
    }
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  // The hero's name is changed here. Only the letters a line can be typed with are kept (heroName).
  let charNaming = false;
  function showCharName(on) {
    charNaming = on;
    document.getElementById("char-name-form").hidden = !on;
    els.charTitle.hidden = on;
    document.getElementById("btn-char-rename").hidden = on;
  }
  function askCharName() {
    const inp = document.getElementById("char-name-in");
    inp.value = hero.name === JA_HERO ? "" : hero.name;
    inp.placeholder = hero.name;
    showCharName(true);
    inp.focus({ preventScroll: true });
    inp.select();
  }
  function endCharName(keep) {
    if (!charNaming) return;
    const v = document.getElementById("char-name-in").value;
    if (keep && /[A-Za-z\u00c0-\u024f]/.test(v)) {
      hero.name = heroName(v);
      save();
    }
    showCharName(false);
    fillCharSheet();
    document.getElementById("btn-char-rename").focus({ preventScroll: true });
  }
  document.getElementById("btn-char-rename").addEventListener("click", askCharName);
  document.getElementById("char-name-form").addEventListener("submit", function (e) {
    e.preventDefault();
    endCharName(true);
  });
  // What is typed in the name field is no line, spell or shortcut.
  document.getElementById("char-name-in").addEventListener("keydown", function (e) {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      endCharName(false);
    }
  });

  function fillCharSheet() {
    els.charTitle.textContent = hero.name;
    if (!charNaming) showCharName(false);
    if (els.charClass) els.charClass.textContent = t("warriorTitle");
    els.charLeft.innerHTML = "";
    els.charRight.innerHTML = "";
    const w = DATA.warrior;
    charRow(els.charLeft, t("level"), hero.level);
    charRow(els.charLeft, t("xp"), hero.xp);
    charRow(els.charLeft, t("nextLevel"), xpNeed(hero.level));
    charRow(els.charLeft, t("gold"), hero.gold || 0, { gold: true });
    charRow(els.charLeft, t("str"), strOf(hero), { key: "str", max: w.maxStr, gap: true });
    charRow(els.charLeft, t("mag"), magOf(hero), { key: "mag", max: w.maxMag });
    charRow(els.charLeft, t("dex"), dexOf(hero), { key: "dex", max: w.maxDex });
    charRow(els.charLeft, t("vit"), vitOf(hero), { key: "vit", max: w.maxVit });
    charRow(els.charLeft, t("life"), Math.floor(hero.life) + "/" + hero.maxLife, { gap: true });
    charRow(els.charLeft, t("mana"), Math.floor(hero.mana) + "/" + hero.maxMana);
    charRow(els.charRight, t("armorClass"), armorOf(hero));
    charRow(els.charRight, t("toHit"), playerToHit(hero) + "%");
    charRow(els.charRight, t("damage"), dmgRange(hero));
    // Resistances are always 0% in this trial; show the player's English progress instead.
    const st = hero.stats || {};
    let keys = 0;
    let miss = 0;
    Object.keys(hero.phrasebook || {}).forEach(function (raw) {
      keys += hero.phrasebook[raw].keys || 0;
      miss += hero.phrasebook[raw].miss || 0;
    });
    charRow(els.charRight, t("statLines"), st.lines || 0, { gap: true });
    charRow(els.charRight, t("statKills"), st.kills || 0);
    charRow(els.charRight, t("statAcc"), keys + miss ? Math.round((keys / (keys + miss)) * 100) + "%" : "-");
    if (hero.points > 0) {
      els.charPoints.hidden = false;
      els.charPoints.textContent = t("points", { n: hero.points });
    } else els.charPoints.hidden = true;
  }

  function openChar() {
    if (!hero || mode !== "play") return;
    if (leftPanel === "char") {
      closeLeftPanel();
      return;
    }
    leftPanel = "char";
    syncSheets();
    fillCharSheet();
    refreshHud();
    // Points to spend in a sheet too short to show it all (a phone held sideways): scroll the
    // stat rows into view so the + buttons are where the "press +" line says.
    if (hero.points > 0 && els.char) {
      const plus = els.char.querySelectorAll(".hell-plus");
      const box = els.char.querySelector(".hell-d1");
      if (plus.length && box && box.scrollHeight > box.clientHeight + 2) {
        const last = plus[plus.length - 1].getBoundingClientRect();
        const br = box.getBoundingClientRect();
        if (last.bottom > br.bottom - 8) box.scrollTop += Math.ceil(last.bottom - br.bottom + 12);
      }
    }
  }

  function fillBook() {
    if (els.bookTitle) els.bookTitle.textContent = t("spellbook");
    if (els.bookGrid) {
      els.bookGrid.innerHTML = "";
      const known = document.createElement("button");
      known.type = "button";
      known.className = "hell-book-slot is-on";
      known.innerHTML = '<svg class="hell-book-rune" viewBox="0 0 32 32" aria-hidden="true"><path fill="#93c5fd" d="M8 5h16v22H8z"/><path fill="#1e3a5f" d="M10 7h12v18H10z"/><path fill="#38bdf8" d="M13 11h6v2h-6zm0 4h6v2h-6zm0 4h4v2h-4z"/></svg>';
      known.title = t("simplify");
      els.bookGrid.appendChild(known);
      for (let i = 0; i < 5; i += 1) {
        const empty = document.createElement("div");
        empty.className = "hell-book-slot";
        empty.title = t("emptyPage");
        els.bookGrid.appendChild(empty);
      }
    }
    if (!els.bookInfo) return;
    const lvl = (hero.spells && hero.spells.simplify) || 1;
    const mana = (DATA.spells.simplify && DATA.spells.simplify.mana) || T.manaCostSimplify;
    els.bookInfo.innerHTML = "";
    const name = document.createElement("h3");
    name.textContent = t("simplify");
    els.bookInfo.appendChild(name);
    function row(label, value) {
      const p = document.createElement("p");
      p.className = "hell-book-stat";
      const k = document.createElement("span");
      k.textContent = label;
      const v = document.createElement("strong");
      v.textContent = String(value);
      p.appendChild(k);
      p.appendChild(v);
      els.bookInfo.appendChild(p);
    }
    row(t("spellLevel"), lvl);
    row(t("mana"), mana);
    const help = document.createElement("p");
    help.className = "hell-book-help";
    help.textContent = t("simplifyHelp");
    els.bookInfo.appendChild(help);
    // Say how to cast in plain steps rather than a stat row.
    const how = document.createElement("p");
    how.className = "hell-book-help hell-book-how";
    const howK = document.createElement("strong");
    howK.textContent = t("spellCast") + ": ";
    how.appendChild(howK);
    // The chant to type: "Simplify", or in Japanese study its kana word with romaji.
    const chant = objWord("Simplify");
    const chantWord = isJa() && DATA_JA && DATA_JA.words && DATA_JA.words.Simplify;
    const chantRomaji = !isKanaLine(chant) ? "" : (chantWord && chantWord.romaji) || ROMAJI.toRomaji(chant, { particles: true });
    // A phone has no Enter key: say to tap the Simplify button.
    how.appendChild(document.createTextNode(t(coarsePointer() ? "spellCastHowTouch" : "spellCastHow", {
      s: t("simplify"),
      w: chantRomaji ? chant + " (" + chantRomaji + ")" : chant
    })));
    els.bookInfo.appendChild(how);
    const where = document.createElement("p");
    where.className = "hell-book-help";
    where.textContent = t("spellWhere");
    els.bookInfo.appendChild(where);
  }

  function openBook() {
    if (!hero || mode !== "play") return;
    if (rightPanel === "book") {
      closeRightPanel();
      return;
    }
    if (rightPanel === "inv" && !parkHeld()) return;
    rightPanel = "book";
    syncSheets();
    fillBook();
    refreshHud();
  }

  function talkTypes() {
    const list = [];
    const seen = {};
    DATA.monsters.forEach(function (m) {
      const talk = m.talk || m.id;
      if (seen[talk]) return;
      seen[talk] = true;
      list.push(m);
    });
    return list;
  }

  function bestiaryName(type) {
    if ((type.talk || type.id) === "skel-bow") return localName("skeleton-archer", "Skeleton Archer");
    return localName(type.id, type.name);
  }

  function lineCount(talk) {
    const pack = talksSrc()[talk] || {};
    let n = 0;
    Object.keys(pack).forEach(function (k) {
      if (Array.isArray(pack[k])) n += pack[k].length;
    });
    return n;
  }

  function revealedCount(talk, seen) {
    const pack = talksSrc()[talk] || {};
    let n = 0;
    Object.keys(pack).forEach(function (k) {
      (pack[k] || []).forEach(function (line) {
        const key = lineKey(line, hero && hero.name);
        if (key && seen.indexOf(key) >= 0) n += 1;
      });
    });
    return n;
  }

  function fillBestiary() {
    if (els.bestiaryTitle) els.bestiaryTitle.textContent = t("bestiary");
    if (!els.bestiaryList || !els.bestiaryBody || !hero) return;
    els.bestiaryList.innerHTML = "";
    els.bestiaryBody.innerHTML = "";
    const log = hero.bestiary || {};
    const unlocked = talkTypes().filter(function (m) {
      return !!log[m.talk || m.id];
    });
    if (!unlocked.length) {
      const empty = document.createElement("p");
      empty.className = "hell-bestiary-empty";
      empty.textContent = t("bestiaryEmpty");
      els.bestiaryBody.appendChild(empty);
      return;
    }
    if (!bestiarySel || !log[bestiarySel]) bestiarySel = unlocked[0].talk || unlocked[0].id;
    unlocked.forEach(function (type) {
      const talk = type.talk || type.id;
      const entry = log[talk] || { seen: [] };
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-bestiary-entry" + (talk === bestiarySel ? " is-on" : "");
      const swatch = document.createElement("span");
      swatch.className = "hell-bestiary-swatch";
      swatch.style.background = type.color || "#888";
      const label = document.createElement("span");
      label.className = "hell-bestiary-label";
      label.textContent = bestiaryName(type);
      const count = document.createElement("span");
      count.className = "hell-bestiary-count";
      count.textContent = revealedCount(talk, entry.seen || []) + "/" + lineCount(talk);
      btn.appendChild(swatch);
      btn.appendChild(label);
      btn.appendChild(count);
      btn.addEventListener("click", function () {
        bestiarySel = talk;
        fillBestiary();
      });
      els.bestiaryList.appendChild(btn);
    });
    const type = unlocked.filter(function (m) { return (m.talk || m.id) === bestiarySel; })[0] || unlocked[0];
    const talk = type.talk || type.id;
    const pack = talksSrc()[talk] || {};
    const seen = (log[talk] && log[talk].seen) || [];
    const title = document.createElement("h3");
    title.textContent = bestiaryName(type);
    els.bestiaryBody.appendChild(title);
    const meta = document.createElement("p");
    meta.className = "hell-bestiary-meta";
    const bits = [t("level") + " " + type.level];
    const lo = type.minDun || 1;
    const hi = Math.min(type.maxDun || T.maxDlvl, T.maxDlvl);
    bits.push(t("floorsOf", { a: lo, b: hi }));
    if (type.resist && type.resist.magic === "immune") bits.push(t("resMagic"));
    meta.textContent = bits.join(" · ");
    els.bestiaryBody.appendChild(meta);
    const floors = Object.keys(pack).map(Number).filter(function (n) { return n > 0; }).sort(function (a, b) { return a - b; });
    floors.forEach(function (floor) {
      const lines = pack[floor] || [];
      if (!lines.length) return;
      const head = document.createElement("h4");
      head.textContent = themeName(floor) || t("floor", { n: floor, theme: "" });
      els.bestiaryBody.appendChild(head);
      const ol = document.createElement("ol");
      ol.className = "hell-bestiary-lines";
      lines.forEach(function (line) {
        const li = document.createElement("li");
        const key = lineKey(line, hero.name);
        if (key && seen.indexOf(key) >= 0) {
          li.className = "is-seen";
          const text = document.createElement("span");
          text.className = "hell-bestiary-text";
          text.innerHTML = rubyHtml(lineOf(line, hero.name));
          if (isKanaLine(line)) text.title = romajiOf(line);
          li.appendChild(text);
          // Hear a recorded line again in that monster's voice.
          const play = document.createElement("button");
          play.type = "button";
          play.className = "hell-bestiary-play";
          play.textContent = "▶";
          play.setAttribute("aria-label", t("pbListen") + ariaColon() + displayOf(line, hero.name));
          play.title = t("pbListen");
          play.addEventListener("click", function () {
            unlockAudio();
            speakLine(line, talk);
          });
          li.appendChild(play);
          const g = [romajiOf(line), glossOf(line)].filter(Boolean).join(" · ");
          if (g) {
            const gl = document.createElement("span");
            gl.className = "hell-pb-gloss";
            gl.textContent = g;
            li.appendChild(gl);
          }
        } else {
          li.className = "is-unknown";
          li.textContent = "?";
        }
        ol.appendChild(li);
      });
      els.bestiaryBody.appendChild(ol);
    });
  }

  function openBestiary() {
    if (!hero || mode !== "play") return;
    if (leftPanel === "bestiary") {
      closeLeftPanel();
      return;
    }
    leftPanel = "bestiary";
    syncSheets();
    fillBestiary();
    refreshHud();
  }

  function hideTip() {
    if (els.tip) els.tip.hidden = true;
  }

  function moveTip(e) {
    if (!els.tip || els.tip.hidden) return;
    const pad = 12;
    let x = e.clientX + 14;
    let y = e.clientY + 16;
    const w = els.tip.offsetWidth || 120;
    const h = els.tip.offsetHeight || 40;
    if (x + w + pad > window.innerWidth) x = e.clientX - w - 10;
    if (y + h + pad > window.innerHeight) y = e.clientY - h - 10;
    // Flipped left on a phone, a long name (활력의 청동 팔시온) ran off the left edge: keep it in view.
    x = Math.max(pad / 2, Math.min(x, window.innerWidth - w - pad / 2));
    y = Math.max(pad / 2, Math.min(y, window.innerHeight - h - pad / 2));
    els.tip.style.left = x + "px";
    els.tip.style.top = y + "px";
  }

  function showTip(it, e) {
    if (!els.tip || !it || drag) return;
    els.tip.innerHTML = "";
    const name = document.createElement("strong");
    name.textContent = labelOf(it);
    if (isMagic(it) && it.identified) name.className = "is-magic";
    els.tip.appendChild(name);
    const stats = itemStats(it);
    if (stats) {
      const s = document.createElement("span");
      s.className = "hell-tip-s";
      s.textContent = stats;
      els.tip.appendChild(s);
    }
    if (isBroken(it)) {
      const d = document.createElement("span");
      d.className = "hell-tip-s is-need";
      d.textContent = t("broken", { name: labelOf(it) });
      els.tip.appendChild(d);
    } else if (hasDurKind(it)) {
      ensureDur(it);
      if (it.dur <= DUR_WARN_GOLD) {
        const d = document.createElement("span");
        d.className = "hell-tip-s is-need";
        d.textContent = t("durability") + " " + it.dur + "/" + it.durMax;
        els.tip.appendChild(d);
      }
    }
    const rs = reqEl(it, "str");
    const rd = reqEl(it, "dex");
    if (rs) els.tip.appendChild(rs);
    if (rd) els.tip.appendChild(rd);
    els.tip.hidden = false;
    moveTip(e);
  }

  function bindTip(el, it) {
    el.addEventListener("pointerenter", function (e) { showTip(it, e); });
    el.addEventListener("pointermove", function (e) { moveTip(e); });
    el.addEventListener("pointerleave", hideTip);
  }

  function fillGearSlot(parent, slot, item, interactive) {
    const ghost = !item && slot === "shield" && hero && isTwoHand(hero.weapon);
    const shown = item || (ghost ? hero.weapon : null);
    const box = document.createElement("div");
    box.className = "hell-equip-slot" + (item ? "" : ghost ? " is-ghost" : " is-empty") + (isMagic(item) ? " is-magic" : "") + (isBroken(item) ? " is-broken" : "");
    box.dataset.slot = slot;
    const k = document.createElement("span");
    k.className = "hell-equip-k";
    k.textContent = slotLabel(slot);
    box.appendChild(k);
    if (shown) {
      const ico = iconEl(shown);
      if (ghost) ico.classList.add("is-ghost");
      box.appendChild(ico);
      bindTip(box, shown);
      if (interactive) bindDrag(box, { from: "slot", slot: ghost ? "weapon" : slot, it: shown });
      if (interactive && item) bindGearKeys(box, slot, item);
    }
    parent.appendChild(box);
  }

  // Keyboard play: a worn item takes Tab focus (tooltip beside it); Enter or Space
  // takes it off into the bag, when there is room.
  function bindGearKeys(box, slot, item) {
    const stats = itemStats(item);
    box.tabIndex = 0;
    box.setAttribute("role", "button");
    box.setAttribute("aria-label", slotLabel(slot) + ariaColon() + labelOf(item) + (stats ? ariaComma() + stats : ""));
    box.addEventListener("focus", function () {
      const r = box.getBoundingClientRect();
      showTip(item, { clientX: r.right - 8, clientY: r.bottom - 10 });
    });
    box.addEventListener("blur", hideTip);
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      hideTip();
      if (hero[slot] !== item) return;
      if (!putInInv(item)) {
        toast(t("full"));
        return;
      }
      hero[slot] = null;
      syncHeroVitals();
      sfx.equip();
      save();
      refreshHud();
      if (invIsOpen()) fillInvSheet();
      // The slot is empty now: follow the item into the bag (it was added last).
      const box2 = els.invItems || els.invGrid;
      const tiles = box2 ? box2.querySelectorAll(".hell-inv-item") : [];
      if (tiles.length) tiles[tiles.length - 1].focus();
    });
  }

  function fillGear(parent, interactive) {
    if (!parent) return;
    parent.innerHTML = "";
    parent.className = "hell-doll";
    parent.insertAdjacentHTML("afterbegin",
      '<svg class="hell-doll-figure" viewBox="0 0 80 120" aria-hidden="true">' +
      '<ellipse cx="40" cy="16" rx="11" ry="13" fill="#3a2814" stroke="#8a6a28" stroke-width="1.2"/>' +
      '<path d="M29 18h22" stroke="#c9a227" stroke-width="1.1"/>' +
      '<path fill="#2a1c10" stroke="#8a6a28" stroke-width="1.1" d="M27 32l13-3 13 3 3 32-16 8-16-8z"/>' +
      '<path fill="#24180e" stroke="#6a4a20" stroke-width="1" d="M29 66l-3 42h9l4-40z"/>' +
      '<path fill="#24180e" stroke="#6a4a20" stroke-width="1" d="M43 68l3 40h9l-3-42z"/>' +
      '<path fill="#2a1c10" d="M28 34L14 58l7 3 12-22z"/>' +
      '<path fill="#2a1c10" d="M52 34l14 24-7 3-12-22z"/>' +
      "</svg>");
    fillGearSlot(parent, "helm", hero && hero.helm, interactive);
    fillGearSlot(parent, "amulet", hero && hero.amulet, interactive);
    fillGearSlot(parent, "weapon", hero && hero.weapon, interactive);
    fillGearSlot(parent, "armor", hero && hero.armor, interactive);
    fillGearSlot(parent, "shield", hero && hero.shield, interactive);
    fillGearSlot(parent, "ring1", hero && hero.ring1, interactive);
    fillGearSlot(parent, "ring2", hero && hero.ring2, interactive);
  }
  function syncHeroVitals() {
    const oldL = hero.maxLife;
    const oldM = hero.maxMana;
    fillHero(hero);
    if (hero.maxLife > oldL) hero.life += hero.maxLife - oldL;
    if (hero.maxMana > oldM) hero.mana += hero.maxMana - oldM;
  }

  function snapshotGear() {
    return {
      inv: hero.inv.slice(),
      weapon: hero.weapon,
      shield: hero.shield,
      helm: hero.helm,
      armor: hero.armor,
      ring1: hero.ring1,
      ring2: hero.ring2,
      amulet: hero.amulet,
      pos: hero.inv.map(function (it) { return { it: it, gx: it.gx, gy: it.gy }; })
    };
  }

  function restoreGear(s) {
    hero.inv = s.inv;
    hero.weapon = s.weapon;
    hero.shield = s.shield;
    hero.helm = s.helm;
    hero.armor = s.armor;
    hero.ring1 = s.ring1;
    hero.ring2 = s.ring2;
    hero.amulet = s.amulet;
    s.pos.forEach(function (p) {
      p.it.gx = p.gx;
      p.it.gy = p.gy;
    });
  }

  function tryEquip(it, slot, src) {
    if (!slotMatches(it, slot)) return false;
    if (!canWear(it)) {
      toast(t("needStr"));
      return false;
    }
    const snap = snapshotGear();
    if (src.from === "inv") takeFromInv(it);
    else if (src.slot && src.slot !== slot) hero[src.slot] = null;
    const displaced = [];
    if (hero[slot] && hero[slot] !== it) displaced.push(hero[slot]);
    if (slot === "weapon" && isTwoHand(it) && hero.shield) {
      displaced.push(hero.shield);
      hero.shield = null;
    }
    if (slot === "shield" && isTwoHand(hero.weapon)) {
      displaced.push(hero.weapon);
      hero.weapon = null;
    }
    hero[slot] = it;
    for (let i = 0; i < displaced.length; i += 1) {
      if (!putInInv(displaced[i])) {
        restoreGear(snap);
        toast(t("full"));
        return false;
      }
    }
    syncHeroVitals();
    sfx.equip();
    return true;
  }

  function placeIgnore(it, src, extra) {
    const skip = [];
    if (src.from === "inv") skip.push(it);
    if (extra) extra.forEach(function (x) { skip.push(x); });
    if (!skip.length) return null;
    return skip.length === 1 ? skip[0] : skip;
  }

  function seatInBag(it, gx, gy, src) {
    if (src.from === "slot") {
      hero[src.slot] = null;
      syncHeroVitals();
    }
    if (src.from === "belt") {
      hero.belt[src.index] = null;
      it.uid = it.uid || uid();
      it.kind = it.kind || it.id;
    }
    if (hero.inv.indexOf(it) < 0) hero.inv.push(it);
    it.gx = gx;
    it.gy = gy;
  }

  function tryPlace(it, gx, gy, src) {
    const snap = snapshotGear();
    const ignore = placeIgnore(it, src);
    const others = overlappingAt(it, gx, gy, ignore);
    if (others.length === 1 && canPlaceIn(hero.inv, it, gx, gy, placeIgnore(it, src, others))) {
      seatInBag(it, gx, gy, src);
      takeFromInv(others[0]);
      return { grabbed: others[0] };
    }
    let nx = gx;
    let ny = gy;
    if (!canPlace(it, nx, ny, ignore)) {
      const near = nearestPlace(it, nx, ny, ignore);
      if (near) {
        nx = near.gx;
        ny = near.gy;
      } else if (src.from === "inv" || src.from === "held") {
        return false;
      } else {
        const spot = findSpace(it);
        if (!spot) {
          restoreGear(snap);
          toast(t("full"));
          return false;
        }
        nx = spot.gx;
        ny = spot.gy;
      }
    }
    seatInBag(it, nx, ny, src);
    return true;
  }

  function tryBelt(it, index, src) {
    if (!isPot(it) || index == null || index < 0 || index >= hero.belt.length) return false;
    if (src.from === "slot") return false;
    if (src.from === "belt" && src.index === index) return true;
    const old = hero.belt[index];
    if (src.from === "inv") takeFromInv(it);
    else if (src.from === "belt") hero.belt[src.index] = null;
    hero.belt[index] = { id: potId(it) };
    sfx.item();
    if (old && old.id) return { grabbed: { uid: uid(), kind: old.id } };
    return true;
  }

  function overInvPanel(cx, cy) {
    const n = document.elementFromPoint(cx, cy);
    return !!(n && n.closest && n.closest(".hell-inv"));
  }

  function tryDropFloor(it, src) {
    if (!hero || !it || !level) return false;
    let ground = it;
    if (src.from === "inv") takeFromInv(it);
    else if (src.from === "slot") {
      hero[src.slot] = null;
      syncHeroVitals();
    } else if (src.from === "belt") {
      hero.belt[src.index] = null;
      ground = { uid: uid(), kind: potId(it) };
    } else if (src.from === "held" && isPot(it)) {
      ground = { uid: it.uid || uid(), kind: potId(it) };
    }
    if (hero.inv.indexOf(ground) >= 0) takeFromInv(ground);
    delete ground.gx;
    delete ground.gy;
    ground.x = hero.x;
    ground.y = hero.y;
    drops.push(ground);
    sfx.item();
    toast(t("dropped", { name: labelOf(ground) }));
    return true;
  }

  function drinkInv(it) {
    applyPotion(it.kind);
    takeFromInv(it);
    save();
    if (invIsOpen()) fillInvSheet();
    refreshHud();
  }

  function boardMetrics() {
    const board = els.invGrid;
    const r = board.getBoundingClientRect();
    const gap = 2;
    const pad = 5;
    const cell = (r.width - pad * 2 - gap * 9) / 10;
    return { cell: cell, gap: gap, pad: pad, left: r.left + pad, top: r.top + pad, right: r.right - pad, bottom: r.bottom - pad };
  }

  function overBag(cx, cy) {
    if (!els.invGrid || !drag) return false;
    const m = boardMetrics();
    const left = cx - drag.offX;
    const top = cy - drag.offY;
    const slack = m.cell * 0.45;
    return left < m.right + slack && left + drag.w > m.left - slack && top < m.bottom + slack && top + drag.h > m.top - slack;
  }
  function cellAtPoint(cx, cy) {
    if (!els.invGrid || !drag || !overBag(cx, cy)) return null;
    const m = boardMetrics();
    const s = sizeOf(drag.it);
    const stride = m.cell + m.gap;
    let gx = Math.round((cx - drag.offX - m.left) / stride);
    let gy = Math.round((cy - drag.offY - m.top) / stride);
    gx = Math.max(0, Math.min(invW() - s.w, gx));
    gy = Math.max(0, Math.min(invH() - s.h, gy));
    return { gx: gx, gy: gy };
  }
  function bagPreview(gx, gy) {
    const ignore = placeIgnore(drag.it, drag);
    const others = overlappingAt(drag.it, gx, gy, ignore);
    if (others.length === 1 && canPlaceIn(hero.inv, drag.it, gx, gy, placeIgnore(drag.it, drag, others))) {
      return { gx: gx, gy: gy, ok: true };
    }
    if (canPlace(drag.it, gx, gy, ignore)) return { gx: gx, gy: gy, ok: true };
    const near = nearestPlace(drag.it, gx, gy, ignore);
    if (near) return { gx: near.gx, gy: near.gy, ok: true };
    return { gx: gx, gy: gy, ok: false };
  }

  function slotAtPoint(cx, cy) {
    const n = document.elementFromPoint(cx, cy);
    if (!n || !n.closest) return null;
    const box = n.closest("[data-slot]");
    return box && els.invEq.contains(box) ? box.dataset.slot : null;
  }

  function beltAtPoint(cx, cy) {
    if (!els.belt) return null;
    const n = document.elementFromPoint(cx, cy);
    if (!n || !n.closest) return null;
    const box = n.closest("[data-belt]");
    if (!box || !els.belt.contains(box)) return null;
    const i = Number(box.dataset.belt);
    return i >= 0 ? i : null;
  }

  function bindDrag(el, src) {
    el.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      if (drag && drag.hold) {
        e.preventDefault();
        return;
      }
      hideTip();
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const s = sizeOf(src.it);
      const m = els.invGrid ? boardMetrics() : null;
      const w = m && m.cell > 0 ? s.w * m.cell + (s.w - 1) * m.gap : r.width;
      const h = m && m.cell > 0 ? s.h * m.cell + (s.h - 1) * m.gap : r.height;
      drag = {
        it: src.it,
        from: src.from,
        slot: src.slot,
        el: el,
        offX: r.width ? (e.clientX - r.left) * (w / r.width) : w / 2,
        offY: r.height ? (e.clientY - r.top) * (h / r.height) : h / 2,
        w: w,
        h: h,
        moved: false,
        x: e.clientX,
        y: e.clientY
      };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
  }

  function clearDropPaint() {
    document.querySelectorAll(".is-drop, .is-bad").forEach(function (n) {
      n.classList.remove("is-drop");
      n.classList.remove("is-bad");
    });
  }

  function paintDrop(cx, cy) {
    clearDropPaint();
    const cell = cellAtPoint(cx, cy);
    if (cell) {
      const preview = bagPreview(cell.gx, cell.gy);
      const s = sizeOf(drag.it);
      for (let y = 0; y < s.h; y += 1) {
        for (let x = 0; x < s.w; x += 1) {
          const n = els.invGrid.querySelector('[data-gx="' + (preview.gx + x) + '"][data-gy="' + (preview.gy + y) + '"]');
          if (n) n.classList.add(preview.ok ? "is-drop" : "is-bad");
        }
      }
      return;
    }
    const slot = slotAtPoint(cx, cy);
    if (slot) {
      const box = els.invEq.querySelector('[data-slot="' + slot + '"]');
      const ok = slotMatches(drag.it, slot);
      if (box) box.classList.add(ok ? "is-drop" : "is-bad");
      if (ok && slot === "weapon" && isTwoHand(drag.it)) {
        const sh = els.invEq.querySelector('[data-slot="shield"]');
        if (sh) sh.classList.add("is-drop");
      }
      return;
    }
    const belt = beltAtPoint(cx, cy);
    if (belt != null) {
      const box = els.belt.querySelector('[data-belt="' + belt + '"]');
      if (box) box.classList.add(isPot(drag.it) ? "is-drop" : "is-bad");
    }
  }

  function moveDrag(e) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && dx * dx + dy * dy < 25) return;
    drag.moved = true;
    const g = els.drag;
    if (g && g.parentNode !== document.body) document.body.appendChild(g);
    if (g) {
      g.hidden = false;
      g.style.width = drag.w + "px";
      g.style.height = drag.h + "px";
      g.style.left = (e.clientX - drag.offX) + "px";
      g.style.top = (e.clientY - drag.offY) + "px";
      g.innerHTML = iconSvg(spriteId(drag.it));
    }
    drag.el.classList.add("is-dragging");
    paintDrop(e.clientX, e.clientY);
  }

  function beginHold(it, e) {
    const s = sizeOf(it);
    const m = els.invGrid ? boardMetrics() : null;
    const w = m && m.cell > 0 ? s.w * m.cell + (s.w - 1) * m.gap : 36;
    const h = m && m.cell > 0 ? s.h * m.cell + (s.h - 1) * m.gap : 36;
    drag = {
      it: it,
      from: "held",
      slot: null,
      el: els.drag,
      offX: w / 2,
      offY: h / 2,
      w: w,
      h: h,
      moved: true,
      hold: true,
      x: e.clientX,
      y: e.clientY
    };
    const g = els.drag;
    if (g && g.parentNode !== document.body) document.body.appendChild(g);
    if (g) {
      g.hidden = false;
      g.style.width = w + "px";
      g.style.height = h + "px";
      g.style.left = (e.clientX - w / 2) + "px";
      g.style.top = (e.clientY - h / 2) + "px";
      g.innerHTML = iconSvg(spriteId(it));
    }
  }

  function endDrag(e) {
    if (!drag) return;
    const src = drag;
    const moved = src.moved;
    const holding = src.hold || src.from === "held";
    if (src.el && src.el.classList) src.el.classList.remove("is-dragging");
    clearDropPaint();
    if (!moved && !holding) {
      hideDragGhost();
      drag = null;
      if (src.from === "inv" && isPot(src.it)) drinkInv(src.it);
      else if (src.from === "belt") drink(src.index);
      return;
    }
    const cell = cellAtPoint(e.clientX, e.clientY);
    const slot = cell ? null : slotAtPoint(e.clientX, e.clientY);
    const belt = cell || slot != null ? null : beltAtPoint(e.clientX, e.clientY);
    const onPanel = !cell && slot == null && belt == null && overInvPanel(e.clientX, e.clientY);
    drag = null;
    hideDragGhost();
    let ok = false;
    if (cell) ok = tryPlace(src.it, cell.gx, cell.gy, src);
    else if (slot) ok = tryEquip(src.it, slot, src);
    else if (belt != null) ok = tryBelt(src.it, belt, src);
    else if (!onPanel) ok = tryDropFloor(src.it, src);
    const grabbed = ok && ok.grabbed;
    if (!ok && holding) {
      if (invIsOpen()) fillInvSheet();
      beginHold(src.it, e);
      return;
    }
    if (ok) {
      save();
      refreshHud();
    }
    if (invIsOpen()) fillInvSheet();
    if (grabbed) beginHold(grabbed, e);
  }

  function fillInvSheet() {
    if (!hero || !els.invTitle) return;
    els.invTitle.textContent = t("inventory");
    els.invGold.textContent = t("gold") + "  " + (hero.gold || 0);
    fillGear(els.invEq, true);
    els.invGrid.innerHTML = "";
    if (els.invItems) els.invItems.innerHTML = "";
    for (let y = 0; y < invH(); y += 1) {
      for (let x = 0; x < invW(); x += 1) {
        const cell = document.createElement("div");
        cell.className = "hell-inv-cell";
        cell.dataset.gx = String(x);
        cell.dataset.gy = String(y);
        els.invGrid.appendChild(cell);
      }
    }
    hero.inv.forEach(function (it) {
      if (!it) return;
      const s = sizeOf(it);
      const tile = document.createElement("div");
      tile.className = "hell-inv-item" + (isMagic(it) ? " is-magic" : "");
      tile.style.gridColumn = ((it.gx || 0) + 1) + " / span " + s.w;
      tile.style.gridRow = ((it.gy || 0) + 1) + " / span " + s.h;
      tile.appendChild(iconEl(it));
      bindTip(tile, it);
      bindDrag(tile, { from: "inv", it: it });
      bindInvKeys(tile, it);
      (els.invItems || els.invGrid).appendChild(tile);
    });
  }

  // Keyboard play: Tab reaches each bag item, focus shows its tooltip beside it,
  // and Enter or Space drinks a potion or wears the item (drag stays the mouse way).
  function bindInvKeys(tile, it) {
    const stats = itemStats(it);
    tile.tabIndex = 0;
    tile.setAttribute("role", "button");
    tile.setAttribute("aria-label", labelOf(it) + (stats ? ariaComma() + stats : ""));
    tile.addEventListener("focus", function () {
      const r = tile.getBoundingClientRect();
      showTip(it, { clientX: r.right - 8, clientY: r.bottom - 10 });
    });
    tile.addEventListener("blur", hideTip);
    tile.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      const index = Array.prototype.indexOf.call(tile.parentNode.children, tile);
      hideTip();
      if (isPot(it)) drinkInv(it);
      else {
        let slot = slotOf(it);
        if (slot === "ring") slot = !hero.ring1 ? "ring1" : !hero.ring2 ? "ring2" : "ring1";
        if (!slot || !tryEquip(it, slot, { from: "inv", it: it })) return;
        save();
        refreshHud();
        if (invIsOpen()) fillInvSheet();
      }
      const box = els.invItems || els.invGrid;
      const next = box && (box.children[index] || box.children[index - 1]);
      if (next && next.focus) next.focus();
    });
  }

  function openInv() {
    if (!hero || mode !== "play") return;
    if (rightPanel === "inv") {
      closeRightPanel();
      return;
    }
    rightPanel = "inv";
    syncSheets();
    fillInvSheet();
    refreshHud();
  }

  function applyStaticUi() {
    applyLabels();
    refreshHud();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // One scale for both sides: a minimum bitmap size applied to only one side
    // stretched the picture on narrow phones (circles drawn as ovals).
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const sc = Math.max(dpr, 640 / w, 360 / h);
    canvas.width = Math.floor(w * sc);
    canvas.height = Math.floor(h * sc);
    zoom = zoomSteps()[nearestZoomIndex()];
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    speakTick(ts);
    srFoesTick(ts);
    if (walkCool > 0) walkCool -= dt;
    if (peekTimer > 0) {
      peekTimer -= dt;
      if (peekTimer <= 0 || mode !== peekMode) hideKanjiPeek();
    }
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) els.toast.hidden = true;
      else placeToast();
    } else if (saveWarn === "due" && mode === "play") {
      saveWarn = "said";
      toast(t("saveFailed"));
      toastTimer = 6;
    }
    if (mode !== "play" || elsewhere) dropArrows();
    if (guide) guideTick();
    if (mode === "tutor" && tutorStep === 1 && tutorTyped && tipStallAt !== tutorKeyAt && ts - tutorKeyAt > TIP_STALL * 1000) {
      tipStallAt = tutorKeyAt;
      kanaTip({ raw: tutorLine() }, tutorTyped);
      if (tutorTip) refreshTutor();
    }
    if (mode === "play" && level && !elsewhere) {
      // Stalling on a kanji word (no key for a while while it is next) drops it back a stage.
      if (target && target.typed && ts - lastKeyAt > KANJI_STALL * 1000 && monsters.indexOf(target) >= 0) kanjiSlip(target, target.typed);
      if (target && target.typed && tipStallAt !== lastKeyAt && ts - lastKeyAt > TIP_STALL * 1000 && monsters.indexOf(target) >= 0) {
        tipStallAt = lastKeyAt;
        kanaTip(target, target.typed);
      }
      if (casting && chant && tipStallAt !== chantKeyAt && ts - chantKeyAt > TIP_STALL * 1000) {
        tipStallAt = chantKeyAt;
        kanaTip({ raw: spellGoal }, chant);
      }
      if (hold) {
        if (showMap) clickWorld(mouse.x, mouse.y);
        else {
          const spot = tileUnder(mouse.x, mouse.y);
          path = pathTo(spot.x, spot.y);
          hero.moving = path.length > 0;
        }
      }
      greetBoss();
      if (!INK.stage()) stepWalk(dt);
      if (!INK.held()) stepMonsters(dt);
      if (hero.hurt > 0) hero.hurt -= dt;
      flushStunQueue();
      if (hero.miss > 0) hero.miss -= dt;
      if (hero.shake > 0) hero.shake -= dt;
      if (lunge.left > 0) lunge.left -= dt;
    }
    // The boss goes on falling behind the victory card.
    if ((mode === "play" && !elsewhere) || mode === "won") {
      INK.step(dt);
      fx = fx.filter(function (f) {
        f.life -= dt;
        return f.life > 0;
      });
    }
    // Behind the pause, kana school, talk and summary cards the world stands still (and is
    // blurred): one frame is drawn, then none until the mode, canvas size or language changes.
    // Redrawing it 60 times a second there only spent phone battery.
    const still = elsewhere || mode === "pause" || mode === "kana" || mode === "talk" || mode === "summary";
    const stillKey = still ? mode + ":" + canvas.width + "x" + canvas.height + ":" + lang() : "";
    if ((!still && onScreen) || stillKey !== stillDrawn) {
      const t0 = performance.now();
      frameDt = dt;
      render();
      // Painting new ground passes: it says nothing about how heavy the picture is.
      if (!still && level) measureLook(dt, performance.now() - t0 - (level.dlvl === 0 ? SCENE.town.painted() : 0));
    }
    stillDrawn = stillKey;
    window.requestAnimationFrame(loop);
  }
  let stillDrawn = "";
  let frameDt = 0.016;
  // Scrolled out of sight (the page around the game is taller): play goes on, nothing is drawn.
  let onScreen = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) { onScreen = es[es.length - 1].isIntersecting; }).observe(canvas);
  }

  // Kanji words in the talk card, phrasebook, summary and bestiary: tap (or Enter) for the card.
  function kanjiTapDom(e) {
    if (e.target === canvas) return; // the canvas handles its own taps (tapKanji)
    const el = e.target && e.target.closest ? e.target.closest(".hell-kanji-tap") : null;
    if (!el) {
      if (e.type === "click" && peekEl && !peekEl.hidden && !(peekEl.contains(e.target))) hideKanjiPeek();
      return;
    }
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    const m = /^(.+)\[(.+)\]$/.exec(el.getAttribute("data-kanji") || "");
    if (!m) return;
    e.preventDefault();
    e.stopPropagation();
    const r = el.getBoundingClientRect();
    if (hero) kanjiRec(m[1] + "[" + m[2] + "]").met = true;
    showKanjiPeek({ text: m[1], reading: m[2] }, r.left + r.width / 2, r.bottom - 6);
  }
  stage.addEventListener("click", kanjiTapDom);
  stage.addEventListener("keydown", kanjiTapDom);
  canvas.addEventListener("mousedown", function (e) {
    unlockAudio();
    // A tap on the ground while typing on a phone: walk, and keep the keyboard open.
    if (els.typeIn && document.activeElement === els.typeIn) e.preventDefault();
    if (e.button === 0 && peekEl && !peekEl.hidden) hideKanjiPeek();
    if (e.button === 0 && mode === "play" && tapKanji(e.clientX, e.clientY)) return;
    INK.skip();
    if (e.button === 0) {
      hold = true;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      clickWorld(e.clientX, e.clientY);
    }
  });
  window.addEventListener("mouseup", function () { hold = false; });
  canvas.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  canvas.addEventListener("mouseleave", function () {
    mouse.x = -1;
    mouse.y = -1;
  });
  canvas.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    unlockAudio();
    readySpell();
  });
  // Tab stays inside the open card (pause, talk, kana school, death, win, summary, tutorial): past its last button, focus
  // went on to the HUD buttons hidden behind the card, or off to the page.
  function trapFocus(e) {
    if (e.key !== "Tab" || e.ctrlKey || e.metaKey || e.altKey) return false;
    const card = [els.summary, els.won, els.dead, els.pause, els.talk, els.kana, els.tutor].filter(function (o) { return o && !o.hidden; })[0];
    if (!card) return false;
    const list = Array.prototype.filter.call(
      card.querySelectorAll("button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex='-1'])"),
      function (el) { return !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0; }
    );
    if (!list.length) return false;
    const i = list.indexOf(document.activeElement);
    let next = null;
    if (i < 0) next = e.shiftKey ? list[list.length - 1] : list[0];
    else if (!e.shiftKey && i === list.length - 1) next = list[0];
    else if (e.shiftKey && i === 0) next = list[list.length - 1];
    if (next) {
      e.preventDefault();
      next.focus();
    }
    return true;
  }
  window.addEventListener("keydown", function (e) {
    unlockAudio();
    // Letters typed into the phone's typing field come through its input events (touchType):
    // the keydowns some soft keyboards also send would count each letter twice.
    if (e.isTrusted && els.typeIn && e.target === els.typeIn && e.key !== "Enter" && e.key !== "Escape" && e.key.indexOf("Arrow") !== 0) return;
    if (peekEl && !peekEl.hidden) hideKanjiPeek();
    if (trapFocus(e)) return;
    const k = jaKey(e);
    if (k === e.key) onKey(e);
    else if (k) {
      onKey({
        key: k, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, repeat: e.repeat,
        preventDefault: function () { e.preventDefault(); }
      });
    }
  });
  window.addEventListener("blur", function () {
    if (mode === "play") hold = false;
  });
  window.addEventListener("pointermove", function (e) {
    if (drag) moveDrag(e);
  });
  window.addEventListener("pointerup", function (e) {
    if (drag) endDrag(e);
  });
  window.addEventListener("pointercancel", function (e) {
    if (drag && drag.hold) return;
    if (drag) endDrag(e);
  });
  window.addEventListener("resize", resize);
  window.addEventListener("rjca:langchange", applyStaticUi);

  // Two ways to make the game bigger, as a video site has: Fill tab (the stage fills the
  // browser tab; tabs and address bar stay; the choice is remembered) and Full screen (the
  // browser's real full screen, on the whole page so the kana school and every panel come
  // along; only where the browser has it: iPhone Safari has none, so the button hides there).
  // Esc leaves real full screen (the browser's); in Fill tab Esc stays the game's menus, and
  // \ (¥ on a Japanese keyboard) or the button leaves it.
  const FILL_KEY = "rjca-language-hell-fill";
  const fsOk = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
  let fillOn = false;
  try { fillOn = window.localStorage.getItem(FILL_KEY) === "1"; } catch (err) { /* ignore */ }
  const ICON_FILL = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="1.5" y="3.5" width="13" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect class="hell-ico-in" x="4" y="6" width="8" height="4" rx="0.5" fill="currentColor"/></svg>';
  const ICON_FS = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const ICON_FS_EXIT = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M5.5 1.5v4h-4M14.5 5.5h-4v-4M10.5 14.5v-4h4M1.5 10.5h4v4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function screenFull() {
    return !!document.fullscreenElement;
  }
  // The stage fills the tab in either mode (in real full screen the tab is the screen).
  function applyFill() {
    const on = fillOn || screenFull();
    stage.classList.toggle("is-full", on);
    document.documentElement.classList.toggle("hell-full-page", on);
    renderFullBtns();
    window.requestAnimationFrame(resize);
  }
  function setFill(on) {
    fillOn = !!on;
    try { window.localStorage.setItem(FILL_KEY, fillOn ? "1" : "0"); } catch (err) { /* ignore */ }
    applyFill();
  }
  function toggleScreenFull() {
    if (screenFull()) {
      if (document.exitFullscreen) document.exitFullscreen().catch(function () { /* ignore */ });
    } else if (fsOk) {
      document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(function () { /* refused */ });
    }
  }
  function renderFullBtns() {
    const fs = screenFull();
    Array.prototype.forEach.call(document.querySelectorAll("[data-hell-fill]"), function (b) {
      const label = t(fillOn ? "fillTabExit" : "fillTab") + " (\\)";
      b.setAttribute("aria-pressed", fillOn ? "true" : "false");
      b.title = label;
      b.setAttribute("aria-label", label);
      b.innerHTML = ICON_FILL + (b.hasAttribute("data-hell-label") ? "<span>" + t("fillTab") + "</span>" : "");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-hell-fs]"), function (b) {
      const label = t(fs ? "fullScreenExit" : "fullScreen");
      b.hidden = !fsOk;
      b.setAttribute("aria-pressed", fs ? "true" : "false");
      b.title = label;
      b.setAttribute("aria-label", label);
      b.innerHTML = (fs ? ICON_FS_EXIT : ICON_FS) + (b.hasAttribute("data-hell-label") ? "<span>" + t("fullScreen") + "</span>" : "");
    });
    if (KANA && KANA.renderFull) KANA.renderFull();
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-hell-fill]"), function (b) {
    b.addEventListener("click", function () { setFill(!fillOn); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-hell-fs]"), function (b) {
    b.addEventListener("click", toggleScreenFull);
  });
  // \ toggles Fill tab (no letter is free: every letter types romaji). ¥ is the same key on a
  // Japanese keyboard. Not while a box takes typing (the kana school's answer, a name).
  window.addEventListener("keydown", function (e) {
    if (e.key !== "\\" && e.key !== "¥") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault();
    setFill(!fillOn);
  });
  document.addEventListener("fullscreenchange", applyFill);
  if (fillOn) applyFill();
  else renderFullBtns();

  // Bring the whole stage on screen when play starts: on short laptop screens the
  // orbs and belt used to sit below the fold.
  function fitStage() {
    const r = stage.getBoundingClientRect();
    const vh = window.innerHeight;
    // The site's floating menu and language buttons stay on top of the page; keep the
    // stage's own top row (sound, zoom, map) below them.
    let inset = 8;
    document.querySelectorAll(".apps-nav, .lang-switch").forEach(function (n) {
      if (getComputedStyle(n).position === "fixed") inset = Math.max(inset, n.getBoundingClientRect().bottom + 8);
    });
    let dy = 0;
    if (r.height + inset + 8 <= vh) {
      if (r.bottom > vh - 8) dy = r.bottom - vh + 8;
      else if (r.top < inset) dy = r.top - inset;
    } else dy = r.top - inset;
    if (Math.abs(dy) > 2) window.scrollBy({ top: dy, behavior: "smooth" });
  }
  // The save picker: five saves a page, last played first. A row loads its save; the flag moves it to
  // the other course and the red bin deletes it, both after a question (deleting can't be undone); New save makes a hero in a new slot. ◀ ▶ (and the Left
  // and Right keys) turn the pages when there are more than five.
  const SAVES_PER_PAGE = 5;
  let savesPage = 0;
  let savesDel = null; // the slot whose delete is being asked about
  let savesMove = null; // the slot whose move to the other course is
  const MOVE_SVG = '<svg class="hell-save-to" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const TRASH_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 7h16M9.5 7V4.8c0-.4.3-.8.8-.8h3.4c.5 0 .8.4.8.8V7M6.5 7l.9 12.2c.1.9.8 1.8 1.8 1.8h5.6c1 0 1.7-.9 1.8-1.8L17.5 7M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function playedAgo(at) {
    if (!(at > 0) || typeof Intl === "undefined" || !Intl.RelativeTimeFormat) return "";
    const loc = { jp: "ja", kr: "ko" }[lang()] || "en";
    const sec = Math.max(0, (Date.now() - at) / 1000);
    const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
    if (sec < 60) return rtf.format(0, "second");
    if (sec < 3600) return rtf.format(-Math.floor(sec / 60), "minute");
    if (sec < 86400) return rtf.format(-Math.floor(sec / 3600), "hour");
    if (sec < 86400 * 30) return rtf.format(-Math.floor(sec / 86400), "day");
    try {
      return new Date(at).toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" });
    } catch (err) {
      return "";
    }
  }
  // Heroes start with the same name: two saves that share one also show their number.
  function saveName(raw, id) {
    const own = function (r) { return typeof r.name === "string" && r.name ? r.name.slice(0, 16) : "Hero"; };
    const name = own(raw);
    const twin = id && listSlots().some(function (s) { return s.id !== id && own(s.raw) === name; });
    return twin ? name + " " + id : name;
  }
  function saveSubLine(raw, short) {
    const n = Math.max(0, raw.dlvl | 0);
    const place = n > 0 ? t("floor", { n: n, theme: themeName(n) }) : t("town");
    const parts = [t("saveSub", { n: Math.max(1, raw.level | 0), place: place })];
    if (short) return parts[0];
    const ago = playedAgo(Number(raw.at));
    if (ago) parts.push(ago);
    return parts.join(lang() === "jp" ? "・" : " · ");
  }
  function refreshTitleSaves() {
    fillStarts(document.getElementById("title-starts"));
  }
  let savesStudy = "ja"; // whose saves the picker shows
  function renderSaves() {
    const card = els.saves;
    if (!card) return;
    const all = listSlots(savesStudy);
    const pages = Math.max(1, Math.ceil(all.length / SAVES_PER_PAGE));
    savesPage = Math.max(0, Math.min(savesPage, pages - 1));
    document.getElementById("saves-title").textContent = t("savesTitle") + " · " + t(savesStudy === "ja" ? "studyJaShort" : "studyEnShort");
    document.getElementById("btn-saves-back").textContent = t("back");
    document.getElementById("btn-saves-new").textContent = "+ " + t("newHero");
    document.getElementById("btn-saves-keep").textContent = t("saveDelNo");
    const to = savesStudy === "ja" ? "en" : "ja";
    const toName = t(to === "ja" ? "studyJaShort" : "studyEnShort");
    document.getElementById("btn-saves-del").textContent = t(savesMove ? "saveMoveYes" : "saveDelYes");
    const cur = currentSlot(savesStudy);
    const list = document.getElementById("saves-list");
    list.innerHTML = "";
    all.slice(savesPage * SAVES_PER_PAGE, (savesPage + 1) * SAVES_PER_PAGE).forEach(function (sl) {
      const li = document.createElement("li");
      li.className = "hell-save-row" + (sl.id === cur ? " is-current" : "");
      const go = document.createElement("button");
      go.type = "button";
      go.className = "hell-save-load";
      go.dataset.slot = sl.id;
      const nm = document.createElement("span");
      nm.className = "hell-save-name";
      nm.textContent = saveName(sl.raw, sl.id);
      const sub = document.createElement("span");
      sub.className = "hell-save-sub";
      sub.textContent = saveSubLine(sl.raw);
      go.appendChild(nm);
      go.appendChild(sub);
      go.addEventListener("click", function () { continueSlot(sl.id, savesStudy); });
      const del = document.createElement("button");
      del.type = "button";
      del.className = "hell-save-del";
      del.dataset.slot = sl.id;
      del.innerHTML = TRASH_SVG;
      del.setAttribute("aria-label", t("saveDelete", { name: saveName(sl.raw, sl.id) }));
      del.title = t("saveDelete", { name: saveName(sl.raw, sl.id) });
      del.addEventListener("click", function () { askSave(sl.id, false); });
      li.appendChild(go);
      if (canStudy(to)) {
        const mv = el("button", "hell-save-move");
        mv.type = "button";
        mv.dataset.slot = sl.id;
        mv.innerHTML = MOVE_SVG + flagSvg(to, true);
        mv.appendChild(el("span", "", t("saveMove", { lang: toName })));
        mv.title = t("saveMove", { lang: toName });
        mv.setAttribute("aria-label", saveName(sl.raw, sl.id) + ariaColon() + t("saveMove", { lang: toName }));
        mv.addEventListener("click", function () { askSave(sl.id, true); });
        li.appendChild(mv);
      }
      li.appendChild(del);
      list.appendChild(li);
    });
    const pager = document.getElementById("saves-pager");
    pager.hidden = all.length <= SAVES_PER_PAGE;
    const pg = document.getElementById("saves-page");
    pg.textContent = (savesPage + 1) + "/" + pages;
    pg.setAttribute("aria-label", t("savePage", { n: savesPage + 1, m: pages }));
    const prev = document.getElementById("btn-saves-prev");
    const next = document.getElementById("btn-saves-next");
    prev.disabled = savesPage === 0;
    next.disabled = savesPage >= pages - 1;
    prev.setAttribute("aria-label", t("pagePrev"));
    next.setAttribute("aria-label", t("pageNext"));
    prev.title = t("pagePrev");
    next.title = t("pageNext");
    const confirm = document.getElementById("saves-confirm");
    const asked = savesDel || savesMove;
    confirm.hidden = !asked;
    confirm.classList.toggle("is-move", !!savesMove);
    list.classList.toggle("is-asking", !!asked);
    if (asked) {
      const raw = slotRaw(asked);
      document.getElementById("saves-confirm-text").textContent = t(savesMove ? "saveMoveAsk" : "saveDelAsk", { name: raw ? saveName(raw, asked) : "", lang: toName });
    }
  }
  function focusSaves(sel, scroll) {
    const el = els.saves && els.saves.querySelector(sel);
    if (el) {
      try { el.focus({ preventScroll: !scroll }); } catch (err) { /* ignore */ }
    }
  }
  // at: the save to open on; else the one the title card goes on with.
  function openSaves(course, at) {
    savesDel = savesMove = null;
    savesStudy = course;
    const cur = at || currentSlot(course);
    const i = listSlots(course).findIndex(function (x) { return x.id === cur; });
    savesPage = i > 0 ? Math.floor(i / SAVES_PER_PAGE) : 0;
    showOverlay("saves");
    renderSaves();
    focusSaves(at ? '.hell-save-load[data-slot="' + at + '"]' : ".hell-save-row.is-current .hell-save-load, .hell-save-load");
  }
  function turnSavesPage(d) {
    const pages = Math.max(1, Math.ceil(listSlots(savesStudy).length / SAVES_PER_PAGE));
    const p = Math.max(0, Math.min(pages - 1, savesPage + d));
    if (p === savesPage) return;
    savesPage = p;
    renderSaves();
  }
  function askSave(id, move) {
    if (!slotRaw(id)) return;
    savesDel = move ? null : id;
    savesMove = move ? id : null;
    renderSaves();
    // The question sits under the list: on a short phone screen, bring it into view.
    focusSaves("#btn-saves-keep", true);
  }
  function cancelAskSave() {
    const back = savesMove ? '.hell-save-move[data-slot="' + savesMove + '"]' : '.hell-save-del[data-slot="' + savesDel + '"]';
    savesDel = savesMove = null;
    renderSaves();
    focusSaves(back);
  }
  // Delete for good. The picker stays (deleting the save Continue would load included), unless
  // no save is left: then the title card.
  function confirmAskSave() {
    if (savesMove) {
      // The picker goes along: the save is seen where it is now.
      const moved = savesMove;
      const to = savesStudy === "ja" ? "en" : "ja";
      const ok = moveSlot(moved, to);
      refreshTitleSaves();
      if (ok) openSaves(to, moved);
      else {
        // Nothing changed: said in the question's place, which stays open.
        document.getElementById("saves-confirm-text").textContent = t("saveFailed");
      }
      return;
    }
    const id = savesDel;
    savesDel = null;
    if (id) deleteSlot(id);
    refreshTitleSaves();
    if (!listSlots(savesStudy).length) {
      showOverlay("title");
      focusTitle("btn-start-" + savesStudy);
      return;
    }
    renderSaves();
    focusSaves(".hell-save-load");
  }
  function focusTitle(id) {
    const b = document.getElementById(id);
    if (!b) return;
    try { b.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }
  document.getElementById("btn-saves-new").addEventListener("click", function () { startHero(savesStudy); });
  document.getElementById("btn-saves-back").addEventListener("click", function () {
    savesDel = savesMove = null;
    showOverlay("title");
    refreshTitleSaves();
    focusTitle("btn-saves-" + savesStudy);
  });
  document.getElementById("btn-saves-prev").addEventListener("click", function () { turnSavesPage(-1); });
  document.getElementById("btn-saves-next").addEventListener("click", function () { turnSavesPage(1); });
  document.getElementById("btn-saves-keep").addEventListener("click", cancelAskSave);
  document.getElementById("btn-saves-del").addEventListener("click", confirmAskSave);
  document.addEventListener("keydown", function (e) {
    if (!els.saves || els.saves.hidden || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (savesDel || savesMove) cancelAskSave();
      else document.getElementById("btn-saves-back").click();
    } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !savesDel && !savesMove) {
      e.preventDefault();
      turnSavesPage(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  // A new hero in a save slot of its own (the other saves stay), straight into the town.
  function startHero(id) {
    unlockAudio();
    setStudy(id);
    useSlot(newSlotId());
    hero = newHero(isJa() ? JA_HERO : "Hero");
    hero.study = study;
    hero.fresh = 1;
    run = newRun();
    enterLevel(0);
    startGuide();
    fitStage();
  }
  // Play a save: it becomes the slot everything saves to, in its own course (course: the one it was
  // chosen under, for an old save that doesn't tell).
  function continueSlot(id, course) {
    unlockAudio();
    const sv = id ? loadSave(id) : null;
    if (!sv) return;
    setStudy(studyOf(slotRaw(id)) || course || study);
    useSlot(id);
    hero = sv;
    hero.study = study;
    hero.unsure = STUDIES.indexOf(slotRaw(id).study) < 0;
    // Scenes already open are not news: without this the first line beaten after every Continue
    // said "New talk opened" for a scene opened long ago.
    hero.sceneTop = sceneTop();
    if (hero.dlvl > 0) {
      const px = hero.x;
      const py = hero.y;
      enterLevel(hero.dlvl, "up", hero.seed);
      // The floor comes back fresh (as after a town trip), monsters included: a save made
      // mid-fight would put the hero back among them, awake. Then start at the stairs instead.
      const crowded = monsters.some(function (m) {
        return m.hp > 0 && Math.max(Math.abs(m.x - px), Math.abs(m.y - py)) <= 4;
      });
      if (!crowded && py >= 0 && px >= 0 && py < level.h && px < level.w && tileWalkable(px, py, true)) {
        hero.moving = false;
        path = [];
        setTile(px, py);
        hero.px = px;
        hero.py = py;
      }
    } else {
      enterLevel(0, { x: hero.x, y: hero.y });
      // The page was reloaded during the first steps: give them again.
      if (!hero.tutorialDone && !hero.stats.lines) startGuide();
    }
    fitStage();
  }
  els.mute.addEventListener("click", function () {
    unlockAudio();
    setMute(!muted);
  });
  if (els.vol) {
    els.vol.addEventListener("input", function () {
      unlockAudio();
      setSoundVol(parseInt(els.vol.value, 10) / 100);
      if (muted && soundVol > 0.001) setMute(false);
    });
  }
  els.zoomOut.addEventListener("click", function () { cycleZoom(1); });
  els.zoomIn.addEventListener("click", function () { cycleZoom(-1); });
  els.mapBtn.addEventListener("click", toggleMap);
  // Phones and tablets: no physical keyboard to type the lines with. The Type button opens the
  // on-screen keyboard on a hidden field at the top of the stage; what is typed there goes to
  // the game letter by letter, as keys would. The field keeps a few dots so a Backspace on an
  // "empty" field still registers, and is reset after each change (not mid-composition).
  // The phone field's change as keys for the game: the Backspaces to send and the letters to add.
  // took[i] says whether the game took the field's i-th character (the dots of the baseline count
  // as taken: a Backspace past them deletes the last letter typed, as a key would). A letter the
  // game refused (a miss) is still in the field while a keyboard composes a word; when the keyboard
  // then corrects that word, removing the refused letter must not delete a good one. took[i] is 0
  // for a letter of a line already done (see spendField): the keyboard may still correct that word
  // (evening -> Evenings), and none of it may reach the next line. Smart punctuation folds to what
  // a key would type: ’ ‘ ʼ to ', – — to -. A capital alone is no change.
  // keep, then gone (corrected letters of a done line), then add, then tail is the field's new text.
  function fieldDiff(last, v, took) {
    const fold = function (s) {
      return s.replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u2010-\u2015]/g, "-").replace(/[A-Z]/g, function (c) { return c.toLowerCase(); });
    };
    const a = fold(last);
    const b = fold(v);
    let p = 0;
    while (p < b.length && p < a.length && b.charAt(p) === a.charAt(p)) p += 1;
    const spent = took.lastIndexOf(0) + 1;
    let tail = 0;
    if (p < spent) {
      const most = Math.min(a.length - spent, b.length - p);
      while (tail < most && a.charAt(a.length - 1 - tail) === b.charAt(b.length - 1 - tail)) tail += 1;
    }
    let back = 0;
    for (let i = p; i < a.length - tail; i += 1) if (took[i] !== false && took[i] !== 0) back += 1;
    return {
      keep: p,
      back: back,
      gone: p < spent ? b.length - tail - p : 0,
      add: p < spent ? [] : b.slice(p).split(""),
      tail: tail
    };
  }
  // Nothing of a line is typed any more: the letters the game took belong to a line that is over.
  function spendField(took) {
    const end = took.lastIndexOf(true);
    return took.map(function (x, i) { return i <= end ? 0 : x; });
  }
  // The line being typed now (whichever it is): a key that leaves it unchanged was refused. Letters
  // held while the hero is stunned count: a Backspace takes them back too.
  function typedNow() {
    if (pbPractice) return "p" + pbPractice.typed;
    if (mode === "tutor") return "t" + tutorTyped;
    if (guide && guide.step === "word") return "w" + guide.typed;
    if (casting) return "c" + chant;
    return "g" + typed + "|" + (target && target.typed || "") + "|" + (objTarget && objTarget.typed || "") + "|" + stunQueue.join("");
  }
  function nothingTyped() { return /^[a-z]\|*$/.test(typedNow()); }
  (function touchType() {
    const btn = els.typeBtn;
    const inp = els.typeIn;
    if (!btn || !inp) return;
    const BASE = "...";
    let last = BASE;
    let took = [true, true, true];
    const coarse = window.matchMedia ? window.matchMedia("(pointer: coarse)") : null;
    // The tutorial asks for a typed line before the HUD (and its Type button) shows: its card
    // gets its own Type button, or a phone without a keyboard could only Skip.
    const tutorBtn = document.getElementById("btn-tutor-type");
    const showBtn = function () {
      btn.hidden = !(coarse && coarse.matches);
      if (tutorBtn) tutorBtn.hidden = btn.hidden;
    };
    showBtn();
    if (coarse && coarse.addEventListener) coarse.addEventListener("change", showBtn);
    const reset = function () {
      inp.value = BASE;
      last = BASE;
      took = [true, true, true];
      try { inp.setSelectionRange(BASE.length, BASE.length); } catch (err) { /* ignore */ }
    };
    const send = function (key) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true }));
    };
    // Keep the stage in sight above the keyboard: its middle (the hero) in the middle of what
    // is left of the screen, its top never pushed below the top of the screen.
    const fit = function () {
      if (document.activeElement !== inp) return;
      const vv = window.visualViewport;
      const r = stage.getBoundingClientRect();
      // The site's fixed menu and language buttons cover the top of the screen.
      let pad = 0;
      document.querySelectorAll(".apps-nav, .lang-switch").forEach(function (el) {
        const b = el.getBoundingClientRect();
        if (getComputedStyle(el).position === "fixed" && b.top < 80) pad = Math.max(pad, b.bottom + 4);
      });
      const vTop = (vv ? vv.offsetTop : 0) + pad;
      const vH = (vv ? vv.height : window.innerHeight) - pad;
      let delta = (r.top + r.height / 2) - (vTop + vH / 2);
      if (r.top - delta > vTop) delta = r.top - vTop;
      if (Math.abs(delta) > 4) window.scrollBy(0, delta);
    };
    btn.addEventListener("click", function () {
      unlockAudio();
      if (document.activeElement === inp) {
        inp.blur();
        return;
      }
      closePanels();
      reset();
      inp.focus({ preventScroll: true });
      setTimeout(fit, 350);
    });
    if (tutorBtn) {
      tutorBtn.addEventListener("click", function () {
        unlockAudio();
        reset();
        inp.focus({ preventScroll: true });
      });
    }
    inp.addEventListener("focus", function () {
      btn.setAttribute("aria-pressed", "true");
      reset();
    });
    inp.addEventListener("blur", function () { btn.setAttribute("aria-pressed", "false"); });
    if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
    inp.addEventListener("input", function (e) {
      const v = inp.value;
      if (nothingTyped()) took = spendField(took);
      const d = fieldDiff(last, v, took);
      for (let i = 0; i < d.back; i += 1) send("Backspace");
      const end = took.slice(took.length - d.tail, took.length);
      let now = took.slice(0, d.keep);
      for (let i = 0; i < d.gone; i += 1) now.push(0);
      d.add.forEach(function (ch) {
        // The space a keyboard adds after a word: no line starts with one.
        if (ch === " " && nothingTyped()) {
          now.push(false);
          return;
        }
        const before = typedNow();
        send(ch);
        now.push(typedNow() !== before);
        if (nothingTyped()) now = spendField(now);
      });
      took = now.concat(end);
      last = v;
      if (!e.isComposing) reset();
    });
    inp.addEventListener("compositionend", function () { setTimeout(reset, 0); });
  })();
  const pauseBtn = document.getElementById("hell-pause-btn");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      pauseBtn.blur();
      closePanels();
      pauseGame();
    });
  }
  const resumeBtn = document.getElementById("btn-resume");
  if (resumeBtn) resumeBtn.addEventListener("click", resumeGame);
  document.getElementById("btn-main-menu").addEventListener("click", function () { backToMenu(false); });
  document.getElementById("btn-leave-go").addEventListener("click", function () { backToMenu(true); });
  document.getElementById("btn-leave-stay").addEventListener("click", function () {
    askLeave(false);
    const mm = document.getElementById("btn-main-menu");
    if (mm) mm.focus({ preventScroll: true });
  });
  if (els.restart) els.restart.addEventListener("click", restartMap);
  // Speak mode: hold Ctrl (or the mic button), say the line, let go.
  window.addEventListener("keydown", function (e) {
    if (e.key === "Control" && !e.repeat) {
      speakHeld = true;
      speakWarmFail = false;
      beginListen();
    }
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "Control") endListen();
  });
  if (els.speakBtn) {
    els.speakBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      speakHeld = true;
      speakWarmFail = false;
      beginListen();
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      els.speakBtn.addEventListener(ev, endListen);
    });
  }
  // Every English line in the game, as decoys for Vosk (see language-hell-speak.js).
  function englishLines() {
    const out = [];
    const add = function (raw) {
      if (typeof raw !== "string" || raw.indexOf("{") >= 0) return;
      const g = norm(raw);
      if (g && out.indexOf(g) < 0) out.push(g);
    };
    const talks = EN_TALKS;
    Object.keys(talks).forEach(function (k) {
      Object.keys(talks[k]).forEach(function (f) { (talks[k][f] || []).forEach(add); });
    });
    Object.keys(DATA.spells || {}).forEach(function (k) { (DATA.spells[k].lines || []).forEach(add); });
    Object.keys(DATA.containers || {}).forEach(function (k) { add(DATA.containers[k]); });
    (DATA.shrines || []).forEach(function (sh) { add(sh.word); });
    return out;
  }
  if (SPEAK && SPEAK.setDecoys) SPEAK.setDecoys(englishLines());
  if (speakOn && !speakUnavailable()) loadSpeech();
  document.getElementById("btn-calm").addEventListener("click", function () {
    calm = true;
    storeSetting(CALM_KEY, "1");
    fillCalmHint();
    fillSettings();
    toast(t("calmDone"));
  });
  els.charBtn.addEventListener("click", openChar);
  els.invBtn.addEventListener("click", openInv);
  if (els.bookBtn) els.bookBtn.addEventListener("click", openBook);
  if (els.bestiaryBtn) els.bestiaryBtn.addEventListener("click", openBestiary);
  const btnBookClose = document.getElementById("btn-book-close");
  if (btnBookClose) btnBookClose.addEventListener("click", function () {
    closeRightPanel();
  });
  const btnBestiaryClose = document.getElementById("btn-bestiary-close");
  if (btnBestiaryClose) btnBestiaryClose.addEventListener("click", function () {
    closeLeftPanel();
  });
  els.spell.addEventListener("click", readySpell);
  document.getElementById("btn-char-close").addEventListener("click", function () {
    closeLeftPanel();
  });
  document.getElementById("btn-inv-close").addEventListener("click", function () {
    closeRightPanel();
  });
  document.getElementById("btn-talk-close").addEventListener("click", function () {
    mode = "play";
    shopView = "menu";
    if (els.talkBody) els.talkBody.hidden = false;
    showOverlay(null);
    refreshHud();
  });
  document.getElementById("btn-keep").addEventListener("click", function () {
    mode = "play";
    showOverlay(null);
    refreshHud();
  });
  document.getElementById("btn-tutor").addEventListener("click", endTutorial);
  document.getElementById("btn-summary").addEventListener("click", closeSummary);
  document.getElementById("btn-games").addEventListener("click", function () { openMiniGames(""); });
  document.getElementById("btn-town").addEventListener("click", function () {
    deathLoss = 0;
    fillHero(hero);
    hero.life = hero.maxLife;
    hero.mana = hero.maxMana;
    enterLevel(0, { x: hero.townX, y: hero.townY });
  });

  // New version banner. A deploy doesn't reload an open page, and an old page can go on to
  // lazy-load newer audio that doesn't match its code: version.json (built with the same stamp
  // as the script tags' ?v=) is checked every 5 minutes and when the tab comes back. A different
  // stamp shows "A new version is ready · Refresh ×", never in a round or a room (it waits for a
  // menu, the town or the school), and never reloads by itself. Offline or no file: nothing.
  UPDATE = (function () {
    const meta = document.querySelector('meta[name="lh-build"]');
    const loaded = meta ? String(meta.getAttribute("content") || "") : "";
    const on = /^\d+$/.test(loaded) && typeof fetch === "function";
    let live = null; // the newer stamp seen, if any
    let dismissed = null; // the stamp whose banner was closed
    let lastCheck = 0;
    let holdTimer = 0;
    let bar = null;
    function holding() {
      const KG = window.LANGUAGE_HELL_KANA_GAMES;
      const MPm = window.LANGUAGE_HELL_KANA_MP;
      if (MPm && MPm.state && MPm.state() !== "off") return true;
      if (KG && ((KG.playing && KG.playing()) || (KG.partyOn && KG.partyOn()))) return true;
      if (FEST && ((FEST.playing && FEST.playing()) || (FEST.inRoom && FEST.inRoom()))) return true;
      if (mode === "play" || mode === "talk" || mode === "tutor") return !hero || gamesOnly || hero.dlvl !== 0;
      return false; // title, pause, death, school, games hall and festival menus
    }
    function build() {
      bar = document.createElement("div");
      bar.className = "hell-update";
      bar.setAttribute("role", "status");
      const msg = document.createElement("span");
      msg.className = "hell-update-msg";
      const go = document.createElement("button");
      go.type = "button";
      go.className = "hell-update-go";
      go.addEventListener("click", function () {
        go.disabled = true;
        try { save(); } catch (err) { /* reload anyway */ }
        window.location.reload();
      });
      const x = document.createElement("button");
      x.type = "button";
      x.className = "hell-update-x";
      x.textContent = "×";
      x.addEventListener("click", function () {
        dismissed = live;
        show();
      });
      bar.appendChild(msg);
      bar.appendChild(go);
      bar.appendChild(x);
      document.body.appendChild(bar);
      label();
    }
    function label() {
      if (!bar) return;
      bar.querySelector(".hell-update-msg").textContent = t("updateReady");
      bar.querySelector(".hell-update-go").textContent = t("updateRefresh");
      const x = bar.querySelector(".hell-update-x");
      x.title = t("updateDismiss");
      x.setAttribute("aria-label", t("updateDismiss"));
    }
    function hide() {
      if (bar) bar.hidden = true;
    }
    // Once a newer stamp is seen: up whenever nothing holds it, and down again for a round or a
    // room started under it (looked at each second until dismissed).
    function show() {
      if (!live || live === dismissed) {
        clearInterval(holdTimer);
        holdTimer = 0;
        hide();
        return;
      }
      if (!holdTimer) holdTimer = window.setInterval(show, 1000);
      if (holding()) return hide();
      if (!bar) build();
      bar.hidden = false;
    }
    function check() {
      if (!on || document.hidden || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
      const now = Date.now();
      if (now - lastCheck < 20000) return;
      lastCheck = now;
      fetch("/apps/language-hell/version.json", { cache: "no-store" })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (j) {
          const v = j && j.v != null ? String(j.v) : "";
          if (!/^\d+$/.test(v) || v === loaded) return;
          if (v !== live) live = v;
          show();
        })
        .catch(function () { /* offline, no file, bad JSON: say nothing */ });
    }
    if (on) {
      window.setTimeout(check, 60 * 1000); // a page from a stale cache finds out within a minute
      window.setInterval(check, 5 * 60 * 1000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
    }
    return { check: check, label: label, loaded: loaded };
  })();

  if (KANA) {
    KANA.init({
      t: t,
      lang: lang,
      music: setGameMusic, // the Games tab: "games" on show, null on leaving it
      musicButton: musicButton, // the ♪ button under the games menu
      study: function () { return study; },
      hero: function () { return hero; },
      save: save,
      playUrl: playUrl,
      stopUrl: stopClipPlay,
      muted: function () { return muted; },
      // The school's Listen asks twice, then turns the game's sound on (Muted is behind the school).
      unmute: function () {
        unlockAudio();
        setMute(false);
      },
      sfx: function (kind) { if (kind === "miss") sfx.miss(); else sfx.type(); },
      // Speak in the school's Words/Kanji drills (Japanese study, Speak mode on).
      speak: {
        ready: function () {
          if (!speakOn || !SPEAK || speakUnavailable() || !jaSpeech()) return false;
          if (SPEAK.isReady()) return true;
          if (!kanaSpeakLoading) {
            kanaSpeakLoading = true;
            Promise.resolve(SPEAK.load()).then(function () {
              if (KANA.speakRefresh) KANA.speakRefresh();
            }, function () { /* the game's own Speak messages cover a missing model */ });
          }
          return false;
        },
        start: function (goals, onEnd) { return SPEAK.start(onEnd, null, goals); },
        stop: function () { return SPEAK.stop(); },
        pass: function (text, goal) { return SPEAK_JA.score(text, goal).pass; },
        hint: function (text, goal) { return SPEAK_JA.missHint(text, goal); },
        label: function (text) { return heardLabel(text); }
      },
      onClose: function () {
        if (gamesOnly) {
          closeMiniGames();
          return;
        }
        mode = "play";
        resumeGuide();
        showOverlay(null);
        refreshHud();
        const recap = KANA.recap ? KANA.recap() : "";
        if (recap) toast(recap);
      }
    });
  }
  if (FEST) {
    FEST.init({
      t: t,
      lang: lang,
      hero: function () { return hero; },
      save: save,
      muted: function () { return muted; },
      sfx: function (kind) { if (kind === "miss") sfx.miss(); else sfx.type(); },
      onClose: function () {
        mode = "play";
        showOverlay(null);
        refreshHud();
        setGameMusic(null);
      }
    });
    // The festival's ♪ music button sits in its button row, just before Back to town.
    const fc = document.getElementById("btn-fest-close");
    if (fc && fc.parentNode) fc.parentNode.insertBefore(musicButton(true), fc);
  }
  if (PARTY) {
    PARTY.init({
      t: t,
      lang: lang,
      music: setGameMusic, // the games hall plays the school's games module
      musicButton: musicButton,
      hero: function () { return hero; },
      save: save,
      gloss: GLOSS,
      muted: function () { return muted; },
      sfx: function (kind) { if (kind === "miss") sfx.miss(); else sfx.type(); },
      onClose: function () {
        if (gamesOnly) {
          closeMiniGames();
          return;
        }
        mode = "play";
        showOverlay(null);
        refreshHud();
      }
    });
  }

  // The progress page (language-hell-progress.js): the town's goal ring and a pause-card button.
  if (window.LANGUAGE_HELL_PROGRESS) {
    window.LANGUAGE_HELL_PROGRESS.init({
      stage: stage,
      lang: lang,
      study: function () { return study; },
      hero: function () { return hero; },
      playUrl: playUrl,
      say: function (raw, talk) { speakLine(raw, talk || "warrior"); },
      unlock: unlockAudio,
      save: save,
      muted: function () { return muted; },
      sfx: function (kind) { if (kind === "miss") sfx.miss(); else sfx.type(); },
      // The town's HUD only, and not over the first steps.
      ring: function () { return mode === "play" && !!hero && hero.dlvl === 0 && !guide && !gamesOnly; },
      // The game waits while the page is up, as for the schools.
      enter: function () {
        const was = mode;
        if (was !== "play" && was !== "pause") return "";
        pendingTalk = null;
        showMap = false;
        mode = "kana";
        els.toast.hidden = true;
        toastTimer = 0;
        showOverlay(null);
        return was;
      },
      leave: function (was) {
        mode = was === "pause" ? "pause" : "play";
        showOverlay(was === "pause" ? "pause" : null);
        refreshHud();
      },
      go: function (where) {
        if (where === "words") openWordSchool();
        else openKanaSchool({ review: where === "kana-review" });
      },
      line: function (raw) {
        const e = ((hero && hero.phrasebook) || {})[raw];
        return { text: displayOf(raw, hero && hero.name), reading: romajiOf(raw), meaning: glossOf(raw), talk: e && e.talk, beaten: !!(e && e.n) };
      },
      beaten: function () {
        const pb = (hero && hero.phrasebook) || {};
        return Object.keys(pb).filter(function (raw) { return pb[raw].n > 0 && isKanaLine(raw) === (study === "ja"); });
      },
      scenes: function () {
        const pb = (hero && hero.phrasebook) || {};
        const top = sceneTop();
        const lines = sceneSet().lines;
        return Object.keys(lines).map(Number).sort(function (a, b) { return a - b; }).map(function (n) {
          return {
            n: n,
            lines: lines[n],
            done: lines[n].filter(function (raw) { return pb[raw] && pb[raw].n > 0; }).length,
            open: n <= top,
            cleared: sceneCleared(n)
          };
        });
      }
    });
  }

  if (WORDS) {
    WORDS.init({
      t: t,
      lang: lang,
      hero: function () { return hero; },
      save: save,
      playUrl: playUrl,
      stopUrl: stopClipPlay,
      muted: function () { return muted; },
      unmute: function () {
        unlockAudio();
        setMute(false);
      },
      sfx: function (kind) { if (kind === "miss") sfx.miss(); else sfx.type(); },
      onClose: function (recap) {
        mode = "play";
        resumeGuide();
        showOverlay(null);
        refreshHud();
        if (recap) toast(recap);
      }
    });
  }

  const saved = loadSave();
  refreshTitleSaves();
  // Back from Pause > Back to main menu: the keyboard starts on the course just played.
  try {
    if (sessionStorage.getItem("rjca-language-hell-menu") === "1") {
      sessionStorage.removeItem("rjca-language-hell-menu");
      window.setTimeout(function () { focusTitle("btn-start-" + lastCourse()); }, 0);
    }
  } catch (err) { /* ignore */ }
  const params = new URLSearchParams(window.location.search);
  const qLvl = Number(params.get("dlvl") || 0);
  const qSeed = params.get("seed");
  resize();
  applyStaticUi();
  setMute(muted);
  setSoundVol(soundVol);
  window.requestAnimationFrame(function (ts) {
    last = ts;
    window.requestAnimationFrame(loop);
  });
  // ?kana=1 (a bookmark or its own browser tab): the Japanese course's hero, if there is one, goes
  // straight into the kana school, whichever course was played last.
  if (params.get("kana") === "1" && KANA && canStudy("ja") && currentSlot("ja")) {
    continueSlot(currentSlot("ja"), "ja");
    if (hero && mode === "play") openKanaSchool();
  }
  // ?games=1 (or ?games=ja / ?games=en, which also pick what is learned): straight into the mini
  // games, no hero needed; &game=flash (or kanji-flash, math...) has that game picked.
  const qGames = params.get("games");
  if (qGames) {
    if (qGames === "ja" || qGames === "en") setStudy(qGames);
    openMiniGames(params.get("game") || "");
  }
  // ?debug=1 exposes state for console play-testing (single-player, nothing to protect).
  if (params.get("debug") === "1") {
    window.LH_DEBUG = {
      get hero() { return hero; },
      get monsters() { return monsters; },
      get labelBoxes() { return labelBoxes; },
      ink: INK,
      get kanjiHits() { return kanjiHits; },
      get mode() { return mode; },
      get run() { return run; },
      get level() { return level; },
      get dust() { return dust; },
      talkTo: talkTo,
      openKana: openKanaSchool,
      showSummary: showSummary,
      showWon: showWon,
      toast: toast,
      save: save,
      kill: kill,
      hurtHero: hurtHero,
      lineup: monsterLineup,
      talkScript: talkScript,
      sceneTop: sceneTop,
      sceneCleared: sceneCleared,
      lineOf: lineOf,
      // One game frame at time ts (ms): lets a play-test drive the game at a
      // simulated clock when the page is hidden or to fast-forward.
      frame: function (ts) { loop(ts); },
      // Speak mode test: an audio file goes through Whisper and the same matching
      // as the microphone. Optional noise in dB SNR.
      sayFile: function (url, noise) {
        return SPEAK.transcribeUrl(url, noise).then(function (r) {
          return Object.assign({ text: r.text, ms: r.ms }, onHeard(r.text));
        });
      },
      transcribe: function (url, noise) { return SPEAK.transcribeUrl(url, noise); },
      // What the game does with recognised text (the browser recognizer can't take files).
      heard: function (text) { return onHeard(text); },
      get objects() { return objects; },
      get study() { return study; },
      setStudy: setStudy,
      get target() { return target; },
      get look() { return look; },
      get guide() { return guide; },
      get zoom() { return zoom; },
      speakScore: function (text, goal) {
        const want = goalWords(norm(goal, hero.name));
        const heard = spokenWords(text);
        const score = wordScore(heard, want);
        return { score: score, pass: speakPass(score, want, heard) };
      },
      // Speak-mode test through the live path: the engine listens to `track` (a test clip
      // instead of the mic) for `lines`; resolves with what the game decided and when.
      speakLive: function (track, lines, opts) {
        opts = opts || {};
        speakTest = true;
        const cands = lines.map(function (l) { return { goal: norm(l, hero.name), obj: true }; });
        let resolve;
        const out = new Promise(function (r) { resolve = r; });
        const res = { early: false };
        const decide = function (text, early) {
          const b = text ? speakMatch(text, cands) : null;
          res.text = text;
          res.goal = b ? b.goal : "";
          res.pass = !!(b && b.pass);
          res.early = early;
          res.at = performance.now();
          resolve(res);
        };
        const onUpdate = function (st) {
          res.trace = res.trace || [];
          const text = earlyPick(st, cands);
          if (!text) return;
          SPEAK.finish();
          res.st = st;
          decide(text, true);
        };
        return SPEAK.warm(track).then(function () {
          SPEAK.prepare(lines);
          return opts.prepWait ? new Promise(function (r) { setTimeout(r, opts.prepWait); }) : null;
        }).then(function () {
          res.t0 = performance.now();
          if (opts.onPress) opts.onPress();
          return SPEAK.start(null, track, lines, opts.noEarly ? null : onUpdate);
        }).then(function () {
          res.started = performance.now();
          return {
            done: out,
            release: function () {
              if (!SPEAK.isListening()) return out;
              res.released = performance.now();
              return SPEAK.stop().then(function (r) {
                res.engine = r.engine;
                res.web = r.web || (r.engine === "web" ? { text: r.text, alts: r.alts } : null);
                res.voskRaw = r.voskRaw;
                res.checkRaw = r.checkRaw;
                decide(pickHeard(r, cands), false);
                return out;
              });
            }
          };
        });
      },
      // Speak-mode test: what the game would do with a recognizer answer, given the lines in reach.
      speakDecide: function (r, lines) {
        const cands = lines.map(function (l) { return { goal: norm(l, hero.name), obj: true }; });
        const text = pickHeard(r, cands);
        const b = text ? speakMatch(text, cands) : null;
        return { text: text, goal: b ? b.goal : "", pass: !!(b && b.pass) };
      },
      // Offline Speak test: an audio file through Vosk (no Chrome) and the game's matcher, with
      // `lines` in reach. decoys: true/false overrides the engine's default.
      // decoys "check": the hands-free pair (plain picks, all-lines recognizer vetoes).
      speakFile: function (url, lines, decoys) {
        const cands = lines.map(function (l) { return { goal: norm(l, hero.name), obj: true }; });
        const goals = lines.map(function (l) { return norm(l, hero.name); });
        const check = decoys === "check" ? SPEAK.voskFile(url, goals, true) : Promise.resolve(null);
        return Promise.all([SPEAK.voskFile(url, goals, decoys === "check" ? false : decoys), check]).then(function (vs) {
          const v = vs[0];
          const veto = !!(vs[1] && outOfReach(vs[1].raw, cands));
          const b = v.line && !veto ? speakMatch(v.line, cands) : null;
          const f = v.raw && !veto ? speakMatch(v.raw, cands, decoys === "check") : null;
          return { raw: v.raw, checkRaw: vs[1] ? vs[1].raw : "", goal: b && b.pass ? b.goal : "", fuzzy: f && f.pass ? f.goal : "" };
        });
      },
      // Hands-free test: listen on `track` for `lines` and decide as the game does; resolves with
      // the first decision ({ text, goal, pass, early, at }) or null after `ms`.
      speakHands: function (track, lines, ms) {
        // Japanese lines are matched on their kana (jaShown falls back to the goal itself).
        const cands = lines.map(function (l) { return { goal: jaSpeech() ? lineOf(l, hero.name) : norm(l, hero.name), obj: true }; });
        speakTest = true;
        return SPEAK.warm(track).then(function () {
          SPEAK.prepare(lines);
          return new Promise(function (resolve) {
            let over = false;
            let last = null; // the last utterance's result, for a miss
            const decide = function (text, early, st) {
              if (over) return;
              over = true;
              const b = text ? speakMatch(text, cands) : null;
              SPEAK.handsFree(false);
              resolve({ text: text, goal: b ? b.goal : "", pass: !!(b && b.pass), early: early, at: performance.now(), raw: st ? st.voskRaw : (last ? last.voskRaw : ""), checkRaw: st ? st.checkRaw : (last ? last.checkRaw : ""), partialLine: last ? last.partialLine : "", lastText: last ? last.text : "" });
            };
            SPEAK.handsFree(true, {
              update: function (st) {
                const text = earlyPick(st, cands);
                if (text) { SPEAK.finish(); decide(text, true, st); }
              },
              done: function (r) {
                if (r) last = r;
                const b = r ? handsFinal(r, cands) : null;
                if (b) decide(r.text || b.goal, false, { voskRaw: r.voskRaw, checkRaw: r.checkRaw });
              }
            });
            setTimeout(function () { decide("", false, null); }, ms || 4000);
          });
        });
      },
      englishLines: englishLines,
      speakMatch: function (text) {
        const b = speakMatch(text);
        if (!b) return null;
        return { id: b.obj ? b.obj.kind : b.mon.type.id, goal: (b.obj || b.mon).goal, score: b.score, pass: b.pass };
      },
      // Take the stairs to a floor (0 = town), as walking onto them would.
      goto: function (dlvl) {
        if (dlvl === 0) enterLevel(0, { x: hero.townX || hero.x, y: hero.townY || hero.y });
        else {
          if (level.dlvl === 0) {
            hero.townX = hero.x;
            hero.townY = hero.y + 1;
            run = newRun();
          }
          enterLevel(dlvl, "up", hero.seed);
        }
      },
      // Take the stairs down as if walked onto (floor lock and floor warning included).
      descend: function () { useStairs(KIND.stairsDown); },
      teleport: function (x, y) {
        hero.x = x;
        hero.y = y;
        hero.px = x;
        hero.py = y;
        path = [];
        updateLight();
        rebuildDist(); // monsters path to the hero's new tile
      }
    };
  }
  if (qLvl >= 1 && qLvl <= T.maxDlvl) {
    // The saved hero keeps its own slot (a new one only for a stand-in).
    if (saved) useSlot(currentSlot());
    hero = saved || newHero("Hero");
    hero.study = study;
    hero.unsure = !!saved && STUDIES.indexOf(slotRaw(activeSlot).study) < 0;
    hero.seed = qSeed ? (Number(qSeed) >>> 0) : hero.seed;
    enterLevel(qLvl, "up", hero.seed);
  }
})();
