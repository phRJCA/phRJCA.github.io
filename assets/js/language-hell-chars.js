// Language Hell: playable characters for the mini games ("Play as").
// The main hero, or one of four friends from both towns (the cursed town's spirit festival and the
// English town's games hall). They are drawn like the dungeon's people (drawPerson in
// language-hell.js: a 16 x 24 px figure, feet at y+18), in four directions and four poses, and each
// friend has short voice lines for game moments in English and Japanese. Not in the dungeon game yet.
//
// Shared by the kana school's Games tab and the English games hall (language-hell-kana-games.js),
// room rosters (language-hell-kana-mp.js sends the pick as &char=), and the Lantern Festival field.
//
//   const C = window.LANGUAGE_HELL_CHARS;
//   C.LIST / C.IDS               ["hero", "wick", "brook", "bram", "vesper"]; C.get(id) -> { id, name, about, color, ... }
//   C.current() / C.set(id)      the player's pick, kept in localStorage (rjca-language-hell-playas)
//   C.clean(id)                  a known id, or "hero"
//   C.nameOf(id, lang, heroName) / C.aboutOf(id, lang)   lang: "en" | "jp" | "kr"
//   C.draw(ctx, id, x, y, o)     draw at the figure's origin, as drawPerson: feet near y+19.
//       o = { dir: "down" | "up" | "left" | "right", pose: "idle" | "walk" | "cheer" | "hit", t: seconds,
//             scale: 1, alpha: 1, ring: "#hex" (a ground ring, e.g. a player's slot colour) }
//   C.frame(pose, t)             the animation frame a pose shows at time t (FRAMES says how many)
//   C.icon(id, o)                a <canvas> with the figure (o.size: css height in px, default 40; o.pose, o.dir)
//   C.animate(canvas, id, o)     keep a C.icon canvas moving (stops by itself once it leaves the page)
//   C.say(id, moment, lang, o)   play a voice line; moment: one of MOMENTS; lang: "en" or "ja".
//                                Resolves to the clip's length in seconds (0: silent, missing, muted,
//                                the hero, or another line started less than o.gap seconds ago, default 1.2)
//   C.line(id, moment, lang, n)  a line's text; C.clipUrl(id, key, lang) its clip's URL
//   C.setPlayer(fn)              fn(url) -> Promise<seconds>: plays over the game's other clips, honours mute
//                                (language-hell.js registers it; without one nothing plays)
(function (root) {
  const STORE_KEY = "rjca-language-hell-playas";
  const CLIP_BASE = "/assets/audio/language-hell/play-as/";
  const IDS = ["hero", "wick", "brook", "bram", "vesper"];
  // Moments the games use; correct and miss have two takes each (correct, correct2).
  const MOMENTS = ["pick", "start", "correct", "miss", "win", "lose", "cheer", "tag", "turn"];
  const TAKES = { correct: ["correct", "correct2"], miss: ["miss", "miss2"] };
  const KEYS = ["pick", "start", "correct", "correct2", "miss", "miss2", "win", "lose", "cheer", "tag", "turn"];
  const FRAMES = { idle: 2, walk: 4, cheer: 2, hit: 1 };
  const FPS = { idle: 2, walk: 8, cheer: 5, hit: 1 };

  const CHARS = {
    hero: {
      id: "hero",
      name: { en: "Your hero", jp: "あなたの勇者", kr: "나의 용사" },
      about: { en: "The hero you made, as in the dungeon.", jp: "ダンジョンと 同じ、あなたが 作った 勇者。", kr: "던전에서처럼, 당신이 만든 용사." },
      color: "#6a8a4a",
      voice: null
    },
    wick: {
      id: "wick",
      name: { en: "Wick", jp: "ウィック", kr: "윅" },
      about: {
        en: "A little candle spirit who never stops bouncing, and hates the rain.",
        jp: "はねまわるのが 大好きな ろうそくの せいれい。雨が にがて。",
        kr: "쉬지 않고 통통 튀는 작은 촛불 정령. 비를 싫어한다."
      },
      color: "#ff8a1f"
    },
    brook: {
      id: "brook",
      name: { en: "Brook", jp: "ブルック", kr: "브룩" },
      about: {
        en: "A river ferry girl: calm and kind, but she hates to lose.",
        jp: "川の わたしもり。おだやかで やさしいけど、まけずぎらい。",
        kr: "강의 뱃사공 소녀. 차분하고 상냥하지만 지는 건 싫어한다."
      },
      color: "#2a9d8f"
    },
    bram: {
      id: "bram",
      name: { en: "Bram", jp: "ブラム", kr: "브람" },
      about: {
        en: "A festival drummer: loud, proud, and cheers for everyone.",
        jp: "まつりの たいこたたき。声が 大きくて、みんなを おうえんする。",
        kr: "축제의 북잡이. 목소리 크고, 모두를 응원한다."
      },
      color: "#c62828"
    },
    vesper: {
      id: "vesper",
      name: { en: "Vesper", jp: "ベスパー", kr: "베스퍼" },
      about: {
        en: "A moth-winged night courier: shy, sharp, and very fast.",
        jp: "ガの はねを もつ 夜の はいたついん。はずかしがりやで、とても はやい。",
        kr: "나방 날개를 단 밤의 배달부. 수줍지만 예리하고 아주 빠르다."
      },
      color: "#5b54c4"
    }
  };

  // Voice lines (clips: play-as/<id>/<en|ja>/<key>.mp3, baked by tools/language-hell-bake-play-as.py).
  // Plain, short lines in each character's own voice, no cute filler: Wick quick and cocky (casual ぼく),
  // Brook polite and dry (です/ます), Bram loud and generous (おれ, だ/ぞ), Vesper
  // quick with a light, playful smugness (soft わたし, ～よ/～ね; still no baby talk).
  // Separate sentences with 。 so the bake pauses between them. Japanese in kana (spaces between words).
  const LINES = {
    wick: {
      en: {
        pick: "I'm Wick. Let's get going.",
        start: "All right. Here we go.",
        correct: "Got it.",
        correct2: "Keep them coming.",
        miss: "No! That one was mine.",
        miss2: "Fine. Next one.",
        win: "Told you I'd win.",
        lose: "Ugh. One more try.",
        cheer: "Come on. You've got this.",
        tag: "Got you. You're it.",
        turn: "You're up."
      },
      ja: {
        pick: "ウィックだ。はやく はじめよう。",
        start: "よし。いくよ。",
        correct: "とった。",
        correct2: "どんどん こい。",
        miss: "いまの、とれたのに。",
        miss2: "まあ いい。つぎ。",
        win: "ほらね。ぼくの かち。",
        lose: "くやしい。もう いっかい。",
        cheer: "だいじょうぶ。いけるよ。",
        tag: "つかまえた。つぎは きみが おに。",
        turn: "きみの ばんだよ。"
      }
    },
    brook: {
      en: {
        pick: "Brook. Nice to meet you.",
        start: "Let's begin.",
        correct: "Good.",
        correct2: "That's how it's done.",
        miss: "Hm. Careless of me.",
        miss2: "Breathe. Next one.",
        win: "I won. As expected.",
        lose: "I lost. Not next time.",
        cheer: "Steady. You can do this.",
        tag: "Caught you.",
        turn: "Your turn. Take your time."
      },
      ja: {
        pick: "ブルックです。よろしく おねがいします。",
        start: "では、はじめましょう。",
        correct: "いいですね。",
        correct2: "その ちょうしです。",
        miss: "あら。ゆだん しました。",
        miss2: "おちついて。つぎです。",
        win: "わたしの かちですね。",
        lose: "まけました。つぎは まけません。",
        cheer: "だいじょうぶ。あなたなら できます。",
        tag: "つかまえました。",
        turn: "あなたの ばんです。どうぞ。"
      }
    },
    bram: {
      en: {
        pick: "Bram's here. Let's make some noise.",
        start: "Everybody ready? Let's go!",
        correct: "Yes! That's it!",
        correct2: "Right on the beat.",
        miss: "Off the beat. Again.",
        miss2: "Shake it off!",
        win: "Ha! That's how a drummer wins.",
        lose: "You got me. Next round's mine.",
        cheer: "Louder! You've got this!",
        tag: "Got you! You're it!",
        turn: "Your turn. Show them."
      },
      ja: {
        pick: "ブラムだ。もりあげて いくぞ。",
        start: "じゅんびは いいか。いくぞ。",
        correct: "よし、それだ。",
        correct2: "いい リズムだ。",
        miss: "おっと、ずれた。",
        miss2: "きに するな。つぎだ。",
        win: "どうだ。おれの かちだ。",
        lose: "まけた。つぎは おれが かつ。",
        cheer: "まだ いける。ふんばれ。",
        tag: "つかまえたぞ。つぎは おまえが おにだ。",
        turn: "おまえの ばんだ。みせて やれ。"
      }
    },
    vesper: {
      en: {
        pick: "Vesper. Try to keep up, okay?",
        start: "Here we go. Don't blink.",
        correct: "Too easy.",
        correct2: "Saw that one coming.",
        miss: "Oh. That one got away.",
        miss2: "Hmm. Not again.",
        win: "First place. Did you see?",
        lose: "Oh, I lost. Next time, okay?",
        cheer: "You can do it. I'm watching.",
        tag: "Found you. You're it.",
        turn: "Your turn. Go on."
      },
      ja: {
        pick: "ベスパーよ。ついてきてね。",
        start: "いくよ。よそみ しないでね。",
        correct: "かんたんね。",
        correct2: "それ、よめてたよ。",
        miss: "あれ、にげられちゃった。",
        miss2: "もう。つぎは はずさないよ。",
        win: "わたしが いちばん。みてた？",
        lose: "まけちゃった。つぎは かつからね。",
        cheer: "がんばって。ちゃんと みてるから。",
        tag: "みつけた。つぎは きみが おにね。",
        turn: "はい、きみの ばん。"
      }
    }
  };

  function clean(id) { return IDS.indexOf(id) >= 0 ? id : "hero"; }
  function get(id) { return CHARS[clean(id)]; }

  function current() {
    let v = "";
    try { v = root.localStorage ? root.localStorage.getItem(STORE_KEY) || "" : ""; } catch (err) { v = ""; }
    return clean(v);
  }
  function set(id) {
    id = clean(id);
    try {
      if (root.localStorage) {
        if (id === "hero") root.localStorage.removeItem(STORE_KEY);
        else root.localStorage.setItem(STORE_KEY, id);
      }
    } catch (err) { /* private window: the pick lasts for this visit */ }
    memo = id;
    return id;
  }
  // The pick when storage is blocked.
  let memo = "";
  function pick() {
    const v = current();
    return v === "hero" && memo ? memo : v;
  }

  function langKey(l) { return l === "jp" || l === "kr" ? l : "en"; }
  function nameOf(id, lang, heroName) {
    const c = get(id);
    if (c.id === "hero" && heroName) return String(heroName);
    return c.name[langKey(lang)];
  }
  function aboutOf(id, lang) { return get(id).about[langKey(lang)]; }

  function frame(pose, t) {
    const n = FRAMES[pose] || 1;
    return Math.floor((t || 0) * (FPS[pose] || 1)) % n;
  }

  // --- Drawing -------------------------------------------------------------------
  // Local space as drawPerson: head at (0, 1.4) r 5.2, body y 3..15, legs to 19, shadow at 18.
  // face +1 looks right; "down" looks at the camera, "up" away.

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = function (v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); };
    const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function legs(ctx, c, side, fr, walking, hurt) {
    let a = 0, b = 0;
    if (walking) {
      a = [0, 1.6, 0, -1.6][fr];
      b = -a;
    }
    ctx.fillStyle = hurt ? "#fecaca" : c.pants;
    if (side) {
      ctx.fillRect(-2.6 + a, 13, 3, 6 - Math.abs(a) * 0.3);
      ctx.fillRect(-0.4 + b, 13, 3, 6 - Math.abs(b) * 0.3);
    } else {
      ctx.fillRect(-4.6, 13 - Math.max(0, a), 3.2, 6);
      ctx.fillRect(1.4, 13 - Math.max(0, b), 3.2, 6);
    }
    if (c.shoes) {
      ctx.fillStyle = hurt ? "#fecaca" : c.shoes;
      if (side) {
        ctx.fillRect(-2.8 + a, 18, 4, 1.6);
        ctx.fillRect(-0.6 + b, 18, 4, 1.6);
      } else {
        ctx.fillRect(-5, 18 - Math.max(0, a), 4, 1.6);
        ctx.fillRect(1, 18 - Math.max(0, b), 4, 1.6);
      }
    }
  }

  function arms(ctx, col, side, pose, fr) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (pose === "cheer") {
      const up = fr ? -4 : -2;
      if (side) {
        ctx.moveTo(1, 6);
        ctx.lineTo(5, up);
      } else {
        ctx.moveTo(-4, 6);
        ctx.lineTo(-8, up);
        ctx.moveTo(4, 6);
        ctx.lineTo(8, up);
      }
    } else if (pose === "hit") {
      ctx.moveTo(-4, 6);
      ctx.lineTo(-8.5, 4);
      ctx.moveTo(4, 6);
      ctx.lineTo(8.5, 4);
    } else if (side) {
      ctx.moveTo(0.5, 6);
      ctx.lineTo(2.2, 12);
    } else {
      ctx.moveTo(-4.4, 6);
      ctx.lineTo(-6.6, 12);
      ctx.moveTo(4.4, 6);
      ctx.lineTo(6.6, 12);
    }
    ctx.stroke();
  }

  function eyes(ctx, dir, hurt, col) {
    if (dir === "up") return;
    ctx.fillStyle = col || "#1b1b24";
    ctx.strokeStyle = col || "#1b1b24";
    if (hurt) {
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      const xs = dir === "down" ? [-1.9, 1.9] : [2.6];
      xs.forEach(function (x) {
        ctx.moveTo(x - 0.9, 0.6);
        ctx.lineTo(x + 0.9, 2.2);
        ctx.moveTo(x + 0.9, 0.6);
        ctx.lineTo(x - 0.9, 2.2);
      });
      ctx.stroke();
      return;
    }
    if (dir === "down") {
      ctx.fillRect(-2.6, 0.8, 1.4, 1.8);
      ctx.fillRect(1.2, 0.8, 1.4, 1.8);
    } else ctx.fillRect(2, 0.8, 1.4, 1.8);
  }

  function head(ctx, skin) {
    ctx.beginPath();
    ctx.arc(0, 1.4, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
  }

  function triBody(ctx, col, w, top) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-(top || 0), 3);
    ctx.lineTo(top || 0, 3);
    ctx.lineTo(w, 15);
    ctx.lineTo(-w, 15);
    ctx.closePath();
    ctx.fill();
  }

  // Each painter: (ctx, s) with s = { dir, side, pose, fr, t, hurt }.
  const LOOK = {
    hero: { pants: "#3a4a30", skin: "#f2d2b6", arm: "#5a7a3a" },
    wick: { pants: "#e0701a", shoes: "#b8560f", skin: "#fff1d6", arm: "#eadbb8" },
    brook: { pants: "#1d5c55", shoes: "#3a2a1a", skin: "#e9c29b", arm: "#23877b" },
    bram: { pants: "#2b2b2b", shoes: "#5a3a1a", skin: "#d9a77c", arm: "#a51f1f" },
    vesper: { pants: "#262a5e", shoes: "#14163a", skin: "#f0dcd0", arm: "#33377d" }
  };

  function white(s, col) { return s.hurt ? "#fff5f5" : col; }

  const BEHIND = {
    // Brook's ferry pole and Vesper's wings sit behind her unless she faces away.
    brook: function (ctx, s) {
      if (s.dir !== "up") return;
      pole(ctx, s);
    },
    vesper: function (ctx, s) {
      if (s.dir === "up") return;
      wings(ctx, s);
    },
    bram: function (ctx, s) {
      if (s.dir === "up") drum(ctx, s, 0, 11);
    }
  };

  function pole(ctx, s) {
    ctx.strokeStyle = s.hurt ? "#fecaca" : "#8a5a28";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    const x = s.dir === "up" ? -7 : 8;
    if (s.pose === "cheer") {
      ctx.moveTo(x - 1, 16);
      ctx.lineTo(x + 2, -12 - s.fr * 2);
    } else {
      ctx.moveTo(x, 19);
      ctx.lineTo(x + 2.5, -9);
    }
    ctx.stroke();
    ctx.fillStyle = s.hurt ? "#fecaca" : "#2a9d8f";
    ctx.fillRect(x + (s.pose === "cheer" ? 1 : 1.6), s.pose === "cheer" ? -11 - s.fr * 2 : -8, 2, 3);
  }

  function wings(ctx, s) {
    const flap = s.pose === "walk" || s.pose === "cheer" ? 0.78 + 0.22 * Math.abs(Math.sin(s.t * 14)) : 0.92 + 0.08 * Math.sin(s.t * 3);
    const one = function (side) {
      ctx.save();
      ctx.translate(side * 2.5, 7);
      ctx.scale(side * flap, 1);
      ctx.fillStyle = white(s, "#c9b8f0");
      ctx.strokeStyle = s.hurt ? "#fca5a5" : "#8e7cc3";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(5.5, -3.5, 6, 4.4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(4.2, 3.4, 3.8, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = s.hurt ? "#fca5a5" : "#f2e7a0";
      ctx.beginPath();
      ctx.arc(6.4, -3.8, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    if (s.side) one(-1);
    else {
      one(-1);
      one(1);
    }
  }

  function drum(ctx, s, x, y) {
    ctx.fillStyle = s.hurt ? "#fff5f5" : "#e8c78a";
    ctx.beginPath();
    ctx.ellipse(x, y, 5.2, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.hurt ? "#fca5a5" : "#8a1c1c";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x + 5, y);
    ctx.stroke();
    // A painted swirl on the head.
    ctx.strokeStyle = s.hurt ? "#fca5a5" : "#c62828";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(x, y - 0.8, 1.6, 0, Math.PI * 1.5);
    ctx.stroke();
  }

  const PAINT = {
    hero: function (ctx, s) {
      triBody(ctx, white(s, "#6a8a4a"), 8.5);
      ctx.fillStyle = white(s, "#c9a227");
      ctx.fillRect(-6.5, 11, 13, 2);
      arms(ctx, white(s, LOOK.hero.arm), s.side, s.pose, s.fr);
      head(ctx, s.hurt ? "#ffffff" : LOOK.hero.skin);
      // Brown hair, as a cap.
      ctx.fillStyle = white(s, "#6a4a24");
      ctx.beginPath();
      if (s.dir === "up") ctx.arc(0, 1.4, 5.4, 0, Math.PI * 2);
      else if (s.side) ctx.arc(-1, 0.6, 5.3, Math.PI * 0.8, Math.PI * 1.9);
      else ctx.arc(0, 0.6, 5.4, Math.PI * 1.02, -0.02);
      ctx.fill();
      eyes(ctx, s.dir, s.hurt);
    },
    wick: function (ctx, s) {
      // A wax robe: a rounded column, drips at the collar.
      ctx.fillStyle = white(s, "#f3e6c8");
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.lineTo(5, 4);
      ctx.quadraticCurveTo(7.5, 10, 6.5, 15);
      ctx.lineTo(-6.5, 15);
      ctx.quadraticCurveTo(-7.5, 10, -5, 4);
      ctx.fill();
      ctx.fillStyle = white(s, "#ff8a1f");
      ctx.fillRect(-5.4, 4, 10.8, 2.2);
      ctx.beginPath();
      [-3.5, 0.5, 3.6].forEach(function (x, i) {
        ctx.moveTo(x - 1, 6);
        ctx.lineTo(x + 1, 6);
        ctx.lineTo(x, 8 + (i % 2) * 1.6);
      });
      ctx.fill();
      arms(ctx, white(s, LOOK.wick.arm), s.side, s.pose, s.fr);
      head(ctx, s.hurt ? "#ffffff" : LOOK.wick.skin);
      eyes(ctx, s.dir, s.hurt, "#7a3a10");
      // Cheeks.
      if (s.dir !== "up" && !s.hurt) {
        ctx.fillStyle = "rgba(255,138,31,0.45)";
        if (s.dir === "down") {
          ctx.fillRect(-4.2, 3, 1.6, 1);
          ctx.fillRect(2.6, 3, 1.6, 1);
        } else ctx.fillRect(2.8, 3, 1.6, 1);
      }
      // The flame: it leans back on the move and jumps on a cheer.
      const lean = s.pose === "walk" ? -1.6 : 0;
      const h = (s.hurt ? 4 : 8) + Math.sin(s.t * 11) * 0.9 + (s.pose === "cheer" ? 2.5 : 0);
      const fx = s.side ? lean : 0;
      if (!s.hurt) {
        const glow = ctx.createRadialGradient(fx, -6, 1, fx, -6, 12);
        glow.addColorStop(0, "rgba(255,200,80,0.35)");
        glow.addColorStop(1, "rgba(255,200,80,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(fx, -6, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = s.hurt ? "#9ca3af" : "#ff8a1f";
      ctx.beginPath();
      ctx.moveTo(-3.4, -2.6);
      ctx.quadraticCurveTo(-3.6, -2 - h * 0.6, fx, -2.6 - h);
      ctx.quadraticCurveTo(3.6, -2 - h * 0.6, 3.4, -2.6);
      ctx.closePath();
      ctx.fill();
      if (!s.hurt) {
        ctx.fillStyle = "#ffd23f";
        ctx.beginPath();
        ctx.moveTo(-1.7, -2.8);
        ctx.quadraticCurveTo(-1.8, -2.6 - h * 0.4, fx * 0.6, -3 - h * 0.62);
        ctx.quadraticCurveTo(1.8, -2.6 - h * 0.4, 1.7, -2.8);
        ctx.closePath();
        ctx.fill();
      }
    },
    brook: function (ctx, s) {
      if (s.dir !== "up") pole(ctx, s);
      triBody(ctx, white(s, "#2a9d8f"), 9.2, 1);
      ctx.fillStyle = white(s, "#f4e3b1");
      ctx.fillRect(-6.6, 10, 13.2, 2.2);
      arms(ctx, white(s, LOOK.brook.arm), s.side, s.pose, s.fr);
      head(ctx, s.hurt ? "#ffffff" : LOOK.brook.skin);
      // Dark hair down to the shoulders, under the hat.
      ctx.fillStyle = white(s, "#2b2b2b");
      if (s.dir === "up") {
        ctx.beginPath();
        ctx.arc(0, 1.4, 5.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-5, 1.4, 10, 5);
      } else if (s.side) ctx.fillRect(-5.4, 0, 3.2, 6.4);
      else {
        ctx.fillRect(-5.6, 0, 2.2, 6.2);
        ctx.fillRect(3.4, 0, 2.2, 6.2);
      }
      eyes(ctx, s.dir, s.hurt);
      // The wide straw hat: her silhouette.
      ctx.fillStyle = white(s, "#d9b45a");
      ctx.beginPath();
      ctx.ellipse(0, -2.4, 10.8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = s.hurt ? "#fca5a5" : "#a8873a";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = white(s, "#e3c06a");
      ctx.beginPath();
      ctx.ellipse(0, -4.4, 4.6, 3, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = white(s, "#2a9d8f");
      ctx.fillRect(-4.6, -4.2, 9.2, 1.4);
    },
    bram: function (ctx, s) {
      // Broad shoulders: a wide jacket with white cross straps.
      ctx.fillStyle = white(s, "#c62828");
      ctx.beginPath();
      ctx.moveTo(-6.6, 3.6);
      ctx.lineTo(6.6, 3.6);
      ctx.lineTo(8.8, 15);
      ctx.lineTo(-8.8, 15);
      ctx.closePath();
      ctx.fill();
      if (s.dir !== "up") {
        ctx.strokeStyle = s.hurt ? "#fca5a5" : "#f5f5f5";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-5.6, 4);
        ctx.lineTo(5, 14);
        if (!s.side) {
          ctx.moveTo(5.6, 4);
          ctx.lineTo(-5, 14);
        }
        ctx.stroke();
        drum(ctx, s, s.side ? 4 : 0, 12);
      }
      // Drumsticks up on a cheer, else at the sides.
      arms(ctx, white(s, LOOK.bram.arm), s.side, s.pose, s.fr);
      if (s.pose === "cheer") {
        ctx.strokeStyle = s.hurt ? "#fca5a5" : "#f0d9a8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const up = s.fr ? -4 : -2;
        if (s.side) {
          ctx.moveTo(5, up);
          ctx.lineTo(7, up - 5);
        } else {
          ctx.moveTo(-8, up);
          ctx.lineTo(-10, up - 5);
          ctx.moveTo(8, up);
          ctx.lineTo(10, up - 5);
        }
        ctx.stroke();
      }
      head(ctx, s.hurt ? "#ffffff" : LOOK.bram.skin);
      // Spiky black hair and a white headband.
      ctx.fillStyle = white(s, "#1b1b1b");
      ctx.beginPath();
      ctx.moveTo(-5.4, -0.2);
      [[-4.6, -6], [-2.2, -2.6], [0, -7.2], [2.2, -2.6], [4.6, -6], [5.4, -0.2]].forEach(function (p) { ctx.lineTo(p[0], p[1]); });
      ctx.closePath();
      ctx.fill();
      if (s.dir === "up") {
        ctx.beginPath();
        ctx.arc(0, 1.4, 5.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = white(s, "#f5f5f5");
      ctx.fillRect(-5.4, -1, 10.8, 1.6);
      // The headband's tails, at the back of his head.
      if (s.side) ctx.fillRect(-7.6, -0.4, 2.4, 3.6);
      else if (s.dir === "up") {
        ctx.beginPath();
        ctx.moveTo(0, 0.4);
        ctx.lineTo(-2.6, 4.2);
        ctx.lineTo(-1.2, 4.6);
        ctx.lineTo(0, 1.6);
        ctx.lineTo(1.2, 4.6);
        ctx.lineTo(2.6, 4.2);
        ctx.closePath();
        ctx.fill();
      }
      eyes(ctx, s.dir, s.hurt);
      // Thick brows: he is always shouting.
      if (s.dir !== "up" && !s.hurt) {
        ctx.fillStyle = "#1b1b1b";
        if (s.dir === "down") {
          ctx.fillRect(-3, -0.2, 2, 0.8);
          ctx.fillRect(1, -0.2, 2, 0.8);
        } else ctx.fillRect(1.6, -0.2, 2.2, 0.8);
      }
    },
    vesper: function (ctx, s) {
      // A slim indigo coat with a pale gold scarf.
      triBody(ctx, white(s, "#3b3f8f"), 7.6);
      ctx.fillStyle = white(s, "#e6d36b");
      ctx.fillRect(-3.6, 4.2, 7.2, 2);
      if (s.dir !== "up") ctx.fillRect(s.side ? -2.6 : 1, 5, 1.8, 4.6);
      arms(ctx, white(s, LOOK.vesper.arm), s.side, s.pose, s.fr);
      head(ctx, s.hurt ? "#ffffff" : LOOK.vesper.skin);
      // A pale lilac bob, with a fringe over one eye.
      ctx.fillStyle = white(s, "#d8cdf5");
      ctx.beginPath();
      if (s.dir === "up") ctx.arc(0, 1.6, 5.6, 0, Math.PI * 2);
      else ctx.arc(0, 1, 5.7, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
      if (s.dir === "up") ctx.fillRect(-5.6, 1.6, 11.2, 4.4);
      else if (s.side) ctx.fillRect(-5.6, 1, 3.6, 5);
      else {
        ctx.fillRect(-5.6, 1, 2, 5);
        ctx.fillRect(3.6, 1, 2, 5);
        ctx.fillRect(-3.8, 0.2, 3.6, 1.6);
      }
      eyes(ctx, s.dir, s.hurt, "#2a1f5c");
      // Feathery antennae.
      ctx.strokeStyle = s.hurt ? "#fca5a5" : "#8e7cc3";
      ctx.lineWidth = 0.9;
      const bob = Math.sin(s.t * 6) * 0.6;
      ctx.beginPath();
      ctx.moveTo(-1.4, -3.6);
      ctx.quadraticCurveTo(-3, -7, -4.8, -8.4 + bob);
      ctx.moveTo(1.4, -3.6);
      ctx.quadraticCurveTo(3, -7, 4.8, -8.4 - bob);
      ctx.stroke();
      ctx.fillStyle = s.hurt ? "#fca5a5" : "#c9b8f0";
      ctx.beginPath();
      ctx.ellipse(-4.8, -8.6 + bob, 1.3, 0.8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(4.8, -8.6 - bob, 1.3, 0.8, 0.5, 0, Math.PI * 2);
      ctx.fill();
      if (s.dir === "up") wings(ctx, s);
    }
  };

  function draw(ctx, id, x, y, o) {
    o = o || {};
    id = clean(id);
    const dir = ["down", "up", "left", "right"].indexOf(o.dir) >= 0 ? o.dir : "down";
    const pose = FRAMES[o.pose] ? o.pose : "idle";
    const t = o.t || 0;
    const fr = frame(pose, t);
    const side = dir === "left" || dir === "right";
    const face = dir === "left" ? -1 : 1;
    const hurt = pose === "hit";
    const k = o.scale || 1;
    // Bob: a slow breath, a step bounce, a hop; a hit pushes back with a shake.
    let bob = 0;
    let dx = 0;
    if (pose === "idle") bob = fr ? 0.6 : 0;
    else if (pose === "walk") bob = fr % 2 ? -1.3 : 0;
    else if (pose === "cheer") bob = fr ? -4 : -1;
    else if (pose === "hit") dx = -face * 1.5 + Math.sin(t * 50) * 0.8;
    const c = LOOK[id];
    const s = { dir: dir, side: side, pose: pose, fr: fr, t: t, hurt: hurt };
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.translate(x, y);
    ctx.scale(k, k);
    // Ground ring (a player's colour on a shared field), then the shadow.
    if (o.ring) {
      ctx.beginPath();
      ctx.ellipse(0, 18, 10, 4, 0, 0, Math.PI * 2);
      ctx.strokeStyle = o.ring;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, 18, pose === "cheer" && fr ? 6.5 : 8, 3.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();
    ctx.translate(dx, bob);
    ctx.scale(face, 1);
    if (BEHIND[id]) BEHIND[id](ctx, s);
    legs(ctx, c, side, fr, pose === "walk", hurt);
    PAINT[id](ctx, s);
    ctx.restore();
  }

  // --- Icons ---------------------------------------------------------------------
  // The figure spans about x -12..12 and y -14..21 around its origin.
  const BOX_W = 28, BOX_H = 38, OX = 14, OY = 15;
  const live = new Set();
  let raf = 0;
  const t0 = Date.now();
  function paintIcon(cv) {
    const o = cv._lhChar;
    if (!o) return;
    const g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    const k = cv.width / BOX_W;
    g.scale(k, k);
    draw(g, o.id, OX, OY, { dir: o.dir, pose: o.pose, t: o.anim ? (Date.now() - t0) / 1000 : 0 });
  }
  function icon(id, o) {
    o = o || {};
    const size = o.size || 40;
    const cv = root.document.createElement("canvas");
    const dpr = Math.min(3, root.devicePixelRatio || 1);
    const h = Math.round(size * dpr);
    cv.height = h;
    cv.width = Math.round(h * BOX_W / BOX_H);
    cv.style.width = Math.round(size * BOX_W / BOX_H) + "px";
    cv.style.height = size + "px";
    cv.className = "hell-char-icon";
    cv.setAttribute("aria-hidden", "true");
    cv._lhChar = { id: clean(id), dir: o.dir || "down", pose: o.pose || "idle", anim: false };
    paintIcon(cv);
    return cv;
  }
  function loop() {
    raf = 0;
    live.forEach(function (cv) {
      if (!cv.isConnected) {
        // Not on the page (yet, or any more): drop it after a grace period.
        cv._lhOff = (cv._lhOff || 0) + 1;
        if (cv._lhOff > 120) live.delete(cv);
        return;
      }
      cv._lhOff = 0;
      paintIcon(cv);
    });
    if (live.size && root.requestAnimationFrame) raf = root.requestAnimationFrame(loop);
  }
  function animate(cv, id, o) {
    if (!cv || !cv._lhChar) return cv;
    o = o || {};
    if (id) cv._lhChar.id = clean(id);
    if (o.pose) cv._lhChar.pose = o.pose;
    if (o.dir) cv._lhChar.dir = o.dir;
    cv._lhChar.anim = true;
    live.add(cv);
    if (!raf && root.requestAnimationFrame) raf = root.requestAnimationFrame(loop);
    return cv;
  }

  // --- Voices --------------------------------------------------------------------
  let player = null;
  let lastAt = 0;
  const lastTake = {};
  function vlang(l) { return l === "ja" || l === "jp" ? "ja" : "en"; }
  function line(id, moment, lang, n) {
    const set = LINES[clean(id)];
    if (!set) return "";
    const takes = TAKES[moment] || [moment];
    const key = takes[(n | 0) % takes.length];
    return set[vlang(lang)][key] || "";
  }
  function clipUrl(id, key, lang) {
    id = clean(id);
    if (!LINES[id] || KEYS.indexOf(key) < 0) return "";
    return CLIP_BASE + id + "/" + vlang(lang) + "/" + key + ".mp3";
  }
  function say(id, moment, lang, o) {
    o = o || {};
    id = clean(id);
    if (!player || !LINES[id] || MOMENTS.indexOf(moment) < 0) return Promise.resolve(0);
    const now = Date.now();
    const gap = o.gap == null ? 1.2 : o.gap;
    if (now - lastAt < gap * 1000) return Promise.resolve(0);
    lastAt = now;
    const takes = TAKES[moment] || [moment];
    // Takes in turn, so the same words don't come twice in a row.
    const n = ((lastTake[id + moment] | 0) + 1) % takes.length;
    lastTake[id + moment] = n;
    let p;
    try { p = player(clipUrl(id, takes[n], lang)); } catch (err) { p = 0; }
    return Promise.resolve(p).then(function (v) { return +v || 0; }, function () { return 0; });
  }

  const API = {
    IDS: IDS.slice(),
    LIST: IDS.map(function (id) { return CHARS[id]; }),
    MOMENTS: MOMENTS.slice(),
    KEYS: KEYS.slice(),
    FRAMES: FRAMES,
    LINES: LINES,
    STORE_KEY: STORE_KEY,
    CLIP_BASE: CLIP_BASE,
    get: get,
    clean: clean,
    current: pick,
    set: set,
    nameOf: nameOf,
    aboutOf: aboutOf,
    frame: frame,
    draw: draw,
    icon: icon,
    animate: animate,
    line: line,
    clipUrl: clipUrl,
    say: say,
    setPlayer: function (fn) { player = typeof fn === "function" ? fn : null; }
  };
  root.LANGUAGE_HELL_CHARS = API;
})(typeof window !== "undefined" ? window : globalThis);
