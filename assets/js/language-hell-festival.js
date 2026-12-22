// Language Hell: the Lantern Festival grounds (Learn Japanese). West of the town plaza a road
// lined with paper lanterns leads to the festival keeper, a masked fox spirit: because of the
// curse the spirits hold the same festival every night. Talking to the keeper opens the grounds,
// one shared field where every player's hero walks (tile by tile: arrow keys, or tap a tile), with
// a game in each corner. Alone, festival spirits (bots) walk and play along; in a room (the same
// relay as the kana school's rooms, language-hell-kana-mp.js, joined with &fest=1) everyone's hero
// is on the field. The host decides rounds and outcomes; the others send their steps and actions.
//
// Events are integers only (the relay passes no free-form text): a hero is a "ref", its slot
// (0..7) for a player and BOT_REF + i for a spirit; kana, kanji and sentences go by their index in
// fixed lists every page has (KANA.ALL, kanji twin rows, kanjiList(), KANA.WORDS, SENTENCES).
//
// Best scores live in hero.fest.b, the typed room name in hero.fest.n.
(function () {
  const NPC = "keeper";
  // The field, in tiles.
  const FW = 30;
  const FH = 20;
  // Drawing unit: one tile is T units; the camera scales units to the canvas.
  const T = 32;
  const STEP_MS = 150;
  const BOT_REF = 8;
  // Alone, three spirits play along; in a room the host fills up to MIN_HEROES with spirits.
  const MIN_HEROES = 4;
  const BOT_SEND_MS = 200;
  const GAME_IDS = ["floor", "siege", "oni", "bridge"];
  // Each game's corner: the arena it plays in and the mat that starts it.
  const ZONES = {
    floor: { x: 1, y: 1, w: 6, h: 4, mat: { x: 8, y: 3 } },
    siege: { x: 18, y: 1, w: 11, h: 8, mat: { x: 16, y: 4 } },
    oni: { x: 1, y: 11, w: 10, h: 8, mat: { x: 12, y: 13 } },
    bridge: { x: 15, y: 11, w: 14, h: 8, mat: { x: 13, y: 16 } }
  };
  // Where the field opens (the lantern road comes in from the east: the town is east).
  const ENTRY = { x: 27, y: 9 };
  const KEEPER = { x: 14, y: 7 };
  const PLAYER_COLORS = ["#c0392b", "#2e86c1", "#d4ac0d", "#27ae60", "#8e44ad", "#e67e22", "#16a085", "#c2185b"];
  const BOT_LOOK = [
    { name: ["Hotaru", "ほたる", "호타루"], body: "#9fd8c8", glow: "217,255,138" },
    { name: ["Kodama", "こだま", "코다마"], body: "#d8e4c8", glow: "242,247,230" },
    { name: ["Tanuki", "たぬき", "타누키"], body: "#a08060", glow: "255,217,160" },
    { name: ["Kappa", "かっぱ", "갓파"], body: "#7fae7a", glow: "191,232,255" }
  ];

  // --- Texts (en, jp, kr) ------------------------------------------------------------
  const TX = {
    en: {
      title: "Lantern Festival",
      lead: "Every night the spirits hold the same festival. Walk with the arrow keys or tap the ground; stand on a corner's mat to play.",
      leadShort: "Tap the ground or use the arrow keys; stand on a corner's mat to play.",
      close: "Back to town",
      stop: "Stop",
      romaji: "romaji",
      stoppedBy: "Stopped by {name}.",
      team: "Team score: {n}",
      room: "Room",
      solo: "Alone with the festival spirits",
      inRoom: "Room {code}: {n} heroes",
      inRoom1: "Room {code}: 1 hero",
      host: "Host a room",
      join: "Join",
      leave: "Leave room",
      code: "Room code",
      name: "Your name",
      roomLead: "Host a room and share the code, or type a friend's code. Everyone's hero walks the same grounds.",
      connecting: "Connecting…",
      rejoining: "Link lost: joining again…",
      errfull: "That room is full.",
      errmissing: "No room with that code.",
      errtaken: "Could not open a room: try again.",
      errbad: "Codes are four letters and numbers.",
      errnet: "Could not reach the rooms.",
      errclosed: "The room closed.",
      errkind: "That code is a kana school room, not a festival room.",
      hostIs: "{name} is now the host.",
      youHost: "You are now the host.",
      kana: "Kana",
      kanji: "Kanji",
      modeTip: "Play with kana or with kanji",
      start: "Start",
      onMat: "{game}: press Enter or Start.",
      onMatGuest: "{game}: the host starts the games.",
      keeperTip: "The fox keeper: “The lanterns never go out here. Pick a corner and play!”",
      floor: "Kana Floor",
      siege: "Siege",
      oni: "Oni Tag",
      bridge: "Sentence Bridge",
      you: "you",
      results: "Results",
      best: "Best: {n}",
      again: "Back to the grounds",
      noKanji: "Learn some kanji at the kana school first: kanji mode uses them.",
      spirits: "{n} spirits",
      spirits1: "1 spirit"
    },
    jp: {
      title: "ちょうちん祭り",
      lead: "のろいのせいで、精霊たちは毎晩同じ祭りをひらきます。矢印キーか地面をタップして歩き、すみのマットに立つと遊べます。",
      leadShort: "地面をタップして歩き、すみのマットに立つと遊べます。",
      close: "町にもどる",
      stop: "やめる",
      romaji: "ローマ字",
      stoppedBy: "{name}がゲームを止めました。",
      team: "チームの点：{n}",
      room: "部屋",
      solo: "祭りの精霊たちと",
      inRoom: "部屋 {code}：{n}人",
      inRoom1: "部屋 {code}：1人",
      host: "部屋を作る",
      join: "入る",
      leave: "部屋を出る",
      code: "部屋のコード",
      name: "名前",
      roomLead: "部屋を作ってコードを教えるか、友だちのコードを入力します。みんなの勇者が同じ会場を歩きます。",
      connecting: "接続中…",
      rejoining: "接続が切れました。もう一度入ります…",
      errfull: "その部屋は満員です。",
      errmissing: "そのコードの部屋はありません。",
      errtaken: "部屋を作れませんでした。もう一度どうぞ。",
      errbad: "コードは英数字4文字です。",
      errnet: "部屋のサーバーにつながりません。",
      errclosed: "部屋が閉じました。",
      errkind: "そのコードはかな教室の部屋です。祭りの部屋ではありません。",
      hostIs: "{name}さんがホストになりました。",
      youHost: "あなたがホストになりました。",
      kana: "かな",
      kanji: "漢字",
      modeTip: "かなか漢字で遊ぶ",
      start: "スタート",
      onMat: "{game}：Enterかスタートを押してください。",
      onMatGuest: "{game}：ゲームはホストが始めます。",
      keeperTip: "きつねの番人「ここのちょうちんは消えないよ。すみを選んで遊んでおいで！」",
      floor: "かなフロア",
      siege: "おやしろ守り",
      oni: "鬼ごっこ",
      bridge: "文の橋",
      you: "あなた",
      results: "結果",
      best: "ベスト：{n}",
      again: "会場にもどる",
      noKanji: "まずかな教室で漢字を覚えてください。漢字モードはそれを使います。",
      spirits: "精霊{n}人",
      spirits1: "精霊1人"
    },
    kr: {
      title: "등불 축제",
      lead: "저주 때문에 정령들은 매일 밤 같은 축제를 엽니다. 방향키나 땅을 눌러 걷고, 구석의 매트에 서면 게임을 할 수 있어요.",
      leadShort: "땅을 눌러 걷고, 구석의 매트에 서면 게임을 할 수 있어요.",
      close: "마을로 돌아가기",
      stop: "중지",
      romaji: "로마자",
      stoppedBy: "{name} 님이 게임을 중지했어요.",
      team: "팀 점수: {n}",
      room: "방",
      solo: "축제 정령들과 함께",
      inRoom: "방 {code}: {n}명",
      inRoom1: "방 {code}: 1명",
      host: "방 만들기",
      join: "참가",
      leave: "방 나가기",
      code: "방 코드",
      name: "이름",
      roomLead: "방을 만들어 코드를 알려 주거나 친구의 코드를 입력하세요. 모두의 영웅이 같은 축제장을 걷습니다.",
      connecting: "연결 중…",
      rejoining: "연결이 끊겼어요. 다시 들어가는 중…",
      errfull: "방이 꽉 찼어요.",
      errmissing: "그 코드의 방이 없어요.",
      errtaken: "방을 만들지 못했어요. 다시 해 보세요.",
      errbad: "코드는 영문과 숫자 4자예요.",
      errnet: "방 서버에 연결할 수 없어요.",
      errclosed: "방이 닫혔어요.",
      errkind: "그 코드는 가나 교실 방이에요. 축제 방이 아니에요.",
      hostIs: "이제 {name} 님이 방장이에요.",
      youHost: "이제 당신이 방장이에요.",
      kana: "가나",
      kanji: "한자",
      modeTip: "가나 또는 한자로 하기",
      start: "시작",
      onMat: "{game}: Enter나 시작을 누르세요.",
      onMatGuest: "{game}: 게임은 방장이 시작해요.",
      keeperTip: "여우 지킴이: “여기 등불은 꺼지지 않아. 구석을 골라 놀아 보렴!”",
      floor: "가나 플로어",
      siege: "신사 지키기",
      oni: "오니 술래잡기",
      bridge: "문장 다리",
      you: "나",
      results: "결과",
      best: "최고: {n}",
      again: "축제장으로",
      noKanji: "먼저 가나 교실에서 한자를 배우세요. 한자 모드는 그 한자를 써요.",
      spirits: "정령 {n}명",
      spirits1: "정령 1명"
    }
  };

  let host = null;
  function lang() {
    const l = host && host.lang ? host.lang() : "en";
    return TX[l] ? l : "en";
  }
  function tx(key, vars) {
    // "1 hero", not "1 heroes": a key1 form, where the language has one, for n = 1.
    if (vars && Number(vars.n) === 1 && TX[lang()] && TX[lang()][key + "1"]) key += "1";
    let s = (TX[lang()] && TX[lang()][key]) || TX.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function langIdx() { return lang() === "jp" ? 1 : lang() === "kr" ? 2 : 0; }

  function KANA() { return window.LANGUAGE_HELL_KANA || null; }
  function KGAMES() { return window.LANGUAGE_HELL_KANA_GAMES || null; }

  // Seeded random numbers (the host's deals; bots).
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rnd) {
    rnd = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rnd() * (i + 1));
      const x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }

  // --- The field ------------------------------------------------------------------------
  // Kinds: g grass, p path, h hedge, s stage, c courtyard stone, r shrine, w water, b bridge
  // plank, k rock, t tree, l stall, m mat, e gate (the way back to town).
  const BLOCK = { h: 1, r: 1, w: 1, k: 1, t: 1, l: 1 };
  // The bridge: planks across the river (word planks from the west).
  const RIVER = { x: 20, w: 5 };
  const PLANK_Y = 15;
  function buildField() {
    const f = [];
    for (let y = 0; y < FH; y += 1) {
      const row = [];
      for (let x = 0; x < FW; x += 1) row.push(x === 0 || y === 0 || x === FW - 1 || y === FH - 1 ? "h" : "g");
      f.push(row);
    }
    function set(x, y, k) { if (x >= 0 && y >= 0 && x < FW && y < FH) f[y][x] = k; }
    function fill(x, y, w, h, k) { for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) set(x + i, y + j, k); }
    // Paths: the lantern road from the gate, the centre square, spurs to each corner's mat.
    fill(9, 9, 20, 2, "p");
    fill(10, 6, 8, 5, "p");
    fill(7, 3, 4, 1, "p");
    fill(14, 3, 4, 2, "p");
    fill(11, 13, 2, 1, "p");
    fill(12, 14, 2, 3, "p");
    set(FW - 1, 9, "e");
    set(FW - 1, 10, "e");
    // Kana Floor: the dance stage.
    const z = ZONES;
    fill(z.floor.x, z.floor.y, z.floor.w, z.floor.h, "s");
    // Siege: a stone courtyard round the shrine.
    fill(z.siege.x, z.siege.y, z.siege.w, z.siege.h, "c");
    fill(23, 4, 2, 2, "r");
    // Oni Tag: a grass yard with a few rocks.
    [[4, 13], [8, 16], [3, 17], [7, 12]].forEach(function (p) { set(p[0], p[1], "k"); });
    // Sentence Bridge: the river and its red planks.
    fill(RIVER.x, z.bridge.y, RIVER.w, z.bridge.h, "w");
    fill(RIVER.x, PLANK_Y, RIVER.w, 1, "b");
    // Stalls and trees round the centre.
    [[10, 5], [11, 5], [16, 5], [17, 5], [11, 11], [14, 12]].forEach(function (p) { set(p[0], p[1], "l"); });
    [[8, 7], [2, 7], [5, 8], [12, 2], [14, 18], [12, 18]].forEach(function (p) { set(p[0], p[1], "t"); });
    Object.keys(z).forEach(function (id) { set(z[id].mat.x, z[id].mat.y, "m"); });
    set(KEEPER.x, KEEPER.y, "r");
    return f;
  }
  const FIELD = buildField();
  function kindAt(x, y) { return x < 0 || y < 0 || x >= FW || y >= FH ? "h" : FIELD[y][x]; }
  function inZone(z, x, y) { return x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h; }
  // Where a hero may stand: not a blocked tile, and inside the arena while its game runs.
  function canStand(x, y, zone) {
    if (BLOCK[kindAt(x, y)]) return false;
    if (zone && !inZone(zone, x, y)) return false;
    return true;
  }
  function matAt(x, y) {
    for (let i = 0; i < GAME_IDS.length; i += 1) {
      const m = ZONES[GAME_IDS[i]].mat;
      if (m.x === x && m.y === y) return GAME_IDS[i];
    }
    return "";
  }
  // Shortest walk (4 directions) from a to b; [] if none. Steps exclude a.
  function pathTo(ax, ay, bx, by, zone) {
    if (!canStand(bx, by, zone)) return [];
    const prev = {};
    const key = function (x, y) { return y * FW + x; };
    const q = [[ax, ay]];
    prev[key(ax, ay)] = -1;
    while (q.length) {
      const c = q.shift();
      if (c[0] === bx && c[1] === by) break;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        const nx = c[0] + d[0];
        const ny = c[1] + d[1];
        if (prev[key(nx, ny)] !== undefined || !canStand(nx, ny, zone)) return;
        prev[key(nx, ny)] = key(c[0], c[1]);
        q.push([nx, ny]);
      });
    }
    if (prev[key(bx, by)] === undefined) return [];
    const out = [];
    let k = key(bx, by);
    while (k !== key(ax, ay) && k !== -1) {
      out.unshift([k % FW, Math.floor(k / FW)]);
      k = prev[k];
    }
    return out;
  }

  // --- The typing box ------------------------------------------------------------------------
  // A phone keyboard with word suggestions composes a word in the box, and emptying the box meanwhile
  // breaks into that word: many keyboards then put the old letters back with the next one. So, as in
  // the kana school (readField in language-hell-kana.js), the text the games judge is kept apart from
  // the box: while the keyboard composes, the box is left alone and only what came after the used part
  // (base) counts; once it stops, the box is made equal to the text again.
  // env: { touch(): a phone or tablet, now(): ms }.
  function makeTyper(input, env) {
    const RAW_MAX = 24; // a word this long is cut off when the text is cleared (the box has a limit)
    const OTHER = /[^\x00-\x7f]/; // kana, kanji...
    let text = "";
    let held = "";  // the text's letters that stand in the used part of the box
    let base = 0;   // how much of the box is used
    let last = "";  // the box as last read
    let composing = false;
    let gone = "";  // what was just taken out of the box: a keyboard may still hold it
    let goneAt = 0;
    let guess = null; // the text before several letters came at once behind it, else null
    // Full-width letters and typographic marks as a plain key types them, one for one.
    function plain(v) {
      const f = String(v || "").replace(/[\uff21-\uff3a\uff41-\uff5a]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
        .replace(/[\uff0d\u2010-\u2015]/g, "-").replace(/[\u3000\u00a0]/g, " ").replace(/[\u2018\u2019\u02bc\uff07]/g, "'");
      return env.touch() ? f.replace(/[A-Z]/g, function (c) { return c.toLowerCase(); }) : f;
    }
    function write(v) {
      const raw = input.value;
      composing = false;
      if (raw !== v) {
        if (env.touch()) {
          gone = plain(raw);
          goneAt = env.now();
        }
        input.value = v;
      }
      held = "";
      base = 0;
      last = plain(v);
    }
    // The text is now v ("" after a word).
    function set(v) {
      const raw = input.value;
      text = v;
      if (composing && (v || raw.length < RAW_MAX)) {
        held = v;
        base = raw.length;
        last = plain(raw);
        return;
      }
      write(v);
    }
    // Reads the box after a change (e: its input event, null when the keyboard is done with its word).
    // True when the text changed.
    function read(e) {
      const type = (e && e.inputType) || "";
      composing = !!(e && e.isComposing);
      const f = plain(input.value);
      const old = text;
      guess = null;
      if (f === last) return false;
      if (gone) {
        if (f.length > gone.length && f.indexOf(gone) === 0) {
          // The word before is back, with the new letter behind it: only that letter counts.
          base = gone.length;
          held = old;
          last = gone;
        } else if (f === gone && (f.length > 1 || env.now() - goneAt < 60)) {
          base = f.length;
          held = old;
          last = f;
          return false;
        }
      }
      gone = "";
      let p = 0;
      while (p < f.length && p < last.length && f.charAt(p) === last.charAt(p)) p += 1;
      let q = 0;
      while (q < f.length - p && q < last.length - p && f.charAt(f.length - 1 - q) === last.charAt(last.length - 1 - q)) q += 1;
      const cut = last.slice(p, last.length - q);
      const add = f.slice(p, f.length - q);
      const byKeyboard = env.touch() || composing || !e || /^(insertReplacementText|insertCompositionText|insertFromComposition)$/.test(type);
      if (cut && add && byKeyboard && !OTHER.test(cut + add)) {
        // Letters already typed were changed into others: a correction or a suggestion, not a key.
        held = old;
        base = f.length;
      } else if (cut && !add) {
        // Backspace, also past the letters this text has in the box.
        const n = Math.min(base, p + cut.length) - Math.min(base, p);
        base -= n;
        held = held.slice(0, Math.max(0, held.length - n));
      } else if (add && !cut && p < base) {
        base += add.length;
      }
      last = f;
      text = held + f.slice(base);
      // No word here has a space (a suggestion or a double tap brings one along; two write ". ").
      if (!OTHER.test(text)) text = (env.touch() ? text.replace(/[.,!?]\s+/g, "") : text).replace(/\s+/g, "");
      if (env.touch() && old && add.length > 1) guess = old;
      return text !== old;
    }
    return {
      read: read,
      // A whole word put behind the typed letters is the keyboard's guess (a tapped suggestion):
      // when it fits nothing, the letters typed before it stay. fits(text): could it still be a word?
      unguess: function (fits) {
        if (guess == null || fits(text)) return false;
        set(guess);
        return true;
      },
      set: set,
      text: function () { return text; },
      // The keyboard is done with its word: the box holds the text again, and nothing else.
      settle: function () { if (!composing && input.value !== text) write(text); },
      // Nothing to type any more: empty, whatever the keyboard is doing.
      reset: function () {
        text = "";
        write("");
      }
    };
  }

  // --- Room link (the relay in workers/language-hell-rooms, festival rooms) --------------
  const NET = (function () {
    const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const PING_MS = 25000;
    const DEAD_MS = 60000;
    const REJOIN_MAX = 3;
    // Our own budget, under the relay's (10 a second, and 15 position messages a second).
    const MAX_EV = 8;
    const MAX_POS = 14;
    let url = "";
    let ws = null;
    let state = "off";
    let room = { code: "", you: "", host: "", players: [] };
    let error = "";
    let h = {};
    let pingTimer = 0;
    let lastPong = 0;
    let rejoins = 0;
    let rejoinTimer = 0;
    let myName = "";
    let wantHost = false;
    let tries = 0;
    let lastHost = "";
    let budget = { at: 0, n: 0, p: 0 };
    const queue = [];
    let queueTimer = 0;

    function newCode() {
      let s = "";
      const r = new Uint32Array(4);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(r);
      else for (let i = 0; i < 4; i += 1) r[i] = Math.floor(Math.random() * 1e9);
      for (let i = 0; i < 4; i += 1) s += ALPHABET.charAt(r[i] % ALPHABET.length);
      return s;
    }
    function cleanCode(c) { return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
    function validCode(c) { return /^[A-HJ-NP-Z2-9]{4}$/.test(c); }
    function notify(kind, a, b, c) { if (h[kind]) h[kind](a, b, c); }

    function connect(code, name, asHost, again) {
      const before = room.host || lastHost;
      const left = rejoins;
      drop(true);
      rejoins = again ? left : 0;
      lastHost = again ? before : "";
      error = "";
      wantHost = asHost;
      myName = name || "";
      room = { code: code, you: "", host: "", players: [] };
      state = "connecting";
      notify("change");
      let sock;
      try {
        sock = new WebSocket(url + "/room/" + code + "?fest=1&name=" + encodeURIComponent(name || "") + "&char=" + encodeURIComponent(myChar()) + (asHost ? "&host=1" : ""));
      } catch (err) {
        state = "off";
        error = "net";
        notify("change");
        return;
      }
      ws = sock;
      sock.onopen = function () {
        if (sock !== ws) return;
        lastPong = Date.now();
        clearInterval(pingTimer);
        pingTimer = setInterval(function () {
          if (sock !== ws) return clearInterval(pingTimer);
          if (Date.now() - lastPong > DEAD_MS) {
            try { sock.close(4002, "dead"); } catch (err) { /* gone */ }
            sock.onclose();
            return;
          }
          try { sock.send("ping"); } catch (err) { /* closing */ }
        }, PING_MS);
      };
      sock.onmessage = function (e) {
        if (sock !== ws) return;
        lastPong = Date.now();
        if (e.data === "pong") return;
        let m;
        try { m = JSON.parse(e.data); } catch (err) { return; }
        if (!m || typeof m.t !== "string") return;
        if (m.t === "error") {
          if (m.code === "taken" && wantHost && tries < 4) {
            tries += 1;
            ws = null;
            connect(newCode(), name, true);
            return;
          }
          error = m.code;
          if (rejoins && m.code === "missing") error = "closed";
          rejoins = REJOIN_MAX;
          return;
        }
        if (m.t === "roster") {
          tries = 0;
          if (rejoins > 0) rejoins = 0;
          state = "in";
          room.you = m.you;
          room.host = m.host;
          room.players = Array.isArray(m.players) ? m.players : [];
          const changed = !!lastHost && lastHost !== m.host;
          lastHost = m.host;
          notify("roster", changed);
          notify("change");
        } else if (m.t === "p") {
          notify("pos", m);
        } else if (m.t === "ev" && typeof m.e === "string" && Array.isArray(m.a)) {
          notify("ev", m.e, m.a);
        } else if (m.t === "act" && typeof m.e === "string" && Array.isArray(m.a)) {
          notify("act", m.id, m.e, m.a);
        }
      };
      sock.onerror = function () {
        if (sock !== ws) return;
        if (!error && !rejoins) error = state === "in" ? "closed" : "net";
      };
      sock.onclose = function () {
        if (sock !== ws) return;
        ws = null;
        clearInterval(pingTimer);
        const wasIn = state === "in" || rejoins > 0;
        if (wasIn && rejoins < REJOIN_MAX && (!error || error === "closed")) {
          error = "";
          state = "connecting";
          rejoins += 1;
          const c = room.code;
          clearTimeout(rejoinTimer);
          rejoinTimer = setTimeout(function () {
            if (state === "connecting" && !ws) connect(c, myName, false, true);
          }, 1000 * Math.pow(2, rejoins - 1));
          notify("change");
          return;
        }
        if (!error) error = state === "in" || rejoins ? "closed" : "net";
        state = "off";
        rejoins = 0;
        notify("change");
      };
    }
    function drop(quiet) {
      clearTimeout(rejoinTimer);
      clearInterval(pingTimer);
      clearTimeout(queueTimer);
      queueTimer = 0;
      queue.length = 0;
      if (ws) {
        const s = ws;
        ws = null;
        try { s.close(1000, "leave"); } catch (err) { /* closed */ }
      }
      if (state !== "off") {
        state = "off";
        room = { code: "", you: "", host: "", players: [] };
        rejoins = 0;
        if (!quiet) notify("change");
      }
    }
    function raw(m) {
      if (ws && state === "in") {
        try { ws.send(JSON.stringify(m)); } catch (err) { /* closing */ }
      }
    }
    function roll() {
      const now = Date.now();
      if (now - budget.at >= 1000) budget = { at: now, n: 0, p: 0 };
    }
    // Events and actions wait their turn (never dropped); steps over budget are dropped (the
    // next step says where the hero is anyway).
    function flush() {
      queueTimer = 0;
      roll();
      while (queue.length && budget.n < MAX_EV) {
        budget.n += 1;
        raw(queue.shift());
      }
      if (queue.length) queueTimer = setTimeout(flush, Math.max(20, 1000 - (Date.now() - budget.at)));
    }
    function send(m, pos) {
      if (state !== "in") return;
      roll();
      if (pos) {
        if (budget.p >= MAX_POS) return;
        budget.p += 1;
        raw(m);
        return;
      }
      queue.push(m);
      if (!queueTimer) flush();
    }
    window.addEventListener("pagehide", function () { drop(true); });
    return {
      configure: function (u) { url = String(u || "").replace(/\/+$/, ""); },
      available: function () { return !!url && typeof WebSocket !== "undefined"; },
      on: function (x) { h = x || {}; },
      host: function (name) { tries = 0; connect(newCode(), name, true); },
      join: function (code, name) {
        const c = cleanCode(code);
        if (!validCode(c)) {
          error = "bad";
          notify("change");
          return;
        }
        connect(c, name, false);
      },
      leave: function () { error = ""; rejoins = 0; drop(false); },
      send: send,
      state: function () { return state; },
      rejoining: function () { return state === "connecting" && rejoins > 0; },
      inRoom: function () { return state === "in"; },
      isHost: function () { return state === "in" && !!room.you && room.you === room.host; },
      room: function () { return room; },
      error: function () { return error; },
      clearError: function () { error = ""; },
      cleanCode: cleanCode,
      validCode: validCode
    };
  })();

  // --- State ------------------------------------------------------------------------------
  let els = null;
  let open = false;
  let raf = 0;
  let lastTs = 0;
  // Heroes by ref: { ref, name, x, y, px, py, f, bot, me, color, stun (ms), path, look }.
  let heroes = {};
  let myRef = 0;
  // The game running, or null; results card after a game.
  let game = null;
  let results = null;
  let mode = "kana";
  let note = "";
  let noteUntil = 0;
  let botSendAt = 0;
  let botDirty = false;
  let held = null;
  // When I last moved my hero by hand (arrow key or tap): games that walk for me hold off.
  let manualAt = -1e9;
  let heldAt = 0;
  let cam = { x: 0, y: 0, w: FW, h: FH };
  let camSnap = true;
  let camMoving = true;
  let roomOpen = false;
  let typer = null;
  let now = 0;

  // Am I the one who decides (alone, or the room's host)?
  function authority() { return !NET.inRoom() || NET.isHost(); }
  function me() { return heroes[myRef] || null; }
  function heroList() { return Object.keys(heroes).map(function (k) { return heroes[k]; }); }
  function sortedRefs() { return heroList().map(function (h) { return h.ref; }).sort(function (a, b) { return a - b; }); }
  function heroName(h) {
    if (!h) return "";
    if (h.bot) return BOT_LOOK[(h.ref - BOT_REF) % BOT_LOOK.length].name[langIdx()];
    return h.name;
  }
  function store() {
    const h = host && host.hero ? host.hero() : null;
    if (!h) return null;
    if (!h.fest || typeof h.fest !== "object") h.fest = {};
    if (!h.fest.b || typeof h.fest.b !== "object") h.fest.b = {};
    return h.fest;
  }
  // Play-as character (language-hell-chars.js): my own pick, or "hero" without the module.
  function chars() {
    return window.LANGUAGE_HELL_CHARS || null;
  }
  function myChar() {
    const C = chars();
    return C ? C.clean(C.current()) : "hero";
  }
  function charOf(h) {
    if (h.bot) return "";
    const C = chars();
    if (!C) return "hero";
    return h.me ? myChar() : C.clean(h.char || "hero");
  }
  function myName() {
    const s = store();
    const h = host && host.hero ? host.hero() : null;
    return (s && s.n) || (h && h.name) || "Hero";
  }
  function say(s, ms) {
    note = s || "";
    noteUntil = now + (ms || 3500);
    renderStatus();
  }

  // Where a hero comes in through the gate: each slot its own tile, so names don't pile up.
  const ENTRY_OFF = [[-1, 0], [-2, -1], [-2, 1], [-3, 0], [-4, -1], [-4, 1], [-5, 0], [-6, 0]];
  function entrySpot(ref) {
    const o = ENTRY_OFF[(ref | 0) % ENTRY_OFF.length];
    const taken = {};
    heroList().forEach(function (h) { if (h.ref !== ref) taken[h.y * FW + h.x] = 1; });
    return spotNear(ENTRY.x + o[0], ENTRY.y + o[1], null, taken);
  }
  function makeHero(ref, name, x, y) {
    return {
      ref: ref, name: name || "", x: x, y: y, px: x, py: y, f: 1, bot: ref >= BOT_REF, me: false,
      stun: 0, path: [], moveT: 0, fromX: x, fromY: y, botWait: 0
    };
  }
  // A free spot near (x, y) inside the zone (or the field).
  function spotNear(x, y, zone, taken) {
    for (let r = 0; r < 8; r += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (canStand(nx, ny, zone) && !(taken && taken[ny * FW + nx])) return { x: nx, y: ny };
        }
      }
    }
    return { x: x, y: y };
  }
  function place(h, x, y) {
    h.x = x;
    h.y = y;
    h.px = x;
    h.py = y;
    h.fromX = x;
    h.fromY = y;
    h.moveT = 0;
    h.path = [];
    if (h.me) sendPos();
    if (h.bot) botDirty = true;
  }

  // Keep one spirit per missing hero (alone: three; in a room: up to MIN_HEROES heroes).
  function botCount() {
    if (!NET.inRoom()) return MIN_HEROES - 1;
    return Math.max(0, MIN_HEROES - NET.room().players.length);
  }
  function syncBots(n) {
    for (let i = 0; i < 4; i += 1) {
      const ref = BOT_REF + i;
      if (i < n && !heroes[ref]) {
        const s = spotNear(KEEPER.x - 2 + i * 2, KEEPER.y + 2, null);
        heroes[ref] = makeHero(ref, "", s.x, s.y);
        botDirty = true;
      } else if (i >= n && heroes[ref]) delete heroes[ref];
    }
  }

  // --- Steps --------------------------------------------------------------------------------
  function zoneFor(h) {
    if (game && game.refs.indexOf(h.ref) >= 0) return ZONES[game.id];
    return null;
  }
  function stepTo(h, x, y) {
    if (h.moveT > 0 || h.stun > 0) return false;
    if (x === h.x && y === h.y) return false;
    if (Math.abs(x - h.x) + Math.abs(y - h.y) !== 1 || !canStand(x, y, zoneFor(h))) return false;
    if (x !== h.x) h.f = x > h.x ? 1 : -1;
    h.fromX = h.x;
    h.fromY = h.y;
    h.x = x;
    h.y = y;
    h.moveT = STEP_MS;
    if (h.me) {
      sendPos();
      onMyStep();
    }
    if (h.bot) botDirty = true;
    return true;
  }
  function sendPos() {
    const h = me();
    if (h) NET.send({ t: "p", x: h.x, y: h.y, f: h.f }, true);
  }
  function sendBots(force) {
    if (!NET.inRoom() || !NET.isHost()) { botDirty = false; return; }
    if (!force && (!botDirty || now - botSendAt < BOT_SEND_MS)) return;
    const a = [];
    heroList().forEach(function (h) { if (h.bot) a.push(h.ref, h.x, h.y, h.f); });
    botSendAt = now;
    botDirty = false;
    NET.send({ t: "ev", e: "bot", a: a }, true);
  }
  function moveHeroes(dt) {
    heroList().forEach(function (h) {
      if (h.stun > 0) h.stun = Math.max(0, h.stun - dt);
      if (h.moveT > 0) {
        h.moveT = Math.max(0, h.moveT - dt);
        const k = 1 - h.moveT / STEP_MS;
        h.px = h.fromX + (h.x - h.fromX) * k;
        h.py = h.fromY + (h.y - h.fromY) * k;
      } else {
        // Remote heroes glide toward their last known tile.
        h.px += (h.x - h.px) * Math.min(1, dt / 90);
        h.py += (h.y - h.py) * Math.min(1, dt / 90);
        if (Math.abs(h.px - h.x) < 0.02) h.px = h.x;
        if (Math.abs(h.py - h.y) < 0.02) h.py = h.y;
        if ((h.me || h.bot) && h.path.length && h.stun <= 0) {
          const n = h.path[0];
          if (stepTo(h, n[0], n[1])) h.path.shift();
          else h.path = [];
        }
      }
    });
    // Held arrow keys: one step per STEP_MS.
    const m = me();
    if (m && held && m.moveT <= 0 && !m.path.length && now - heldAt >= 0) {
      stepTo(m, m.x + held[0], m.y + held[1]);
    }
  }
  function walkTo(h, x, y) {
    if (!h) return;
    h.path = pathTo(h.x, h.y, x, y, zoneFor(h));
  }

  // After my step: a mat says what it starts; the keeper talks.
  function onMyStep() {
    const m = me();
    if (!m || game) return;
    const g = matAt(m.x, m.y);
    if (g) say(authority() ? tx("onMat", { game: tx(g) }) : tx("onMatGuest", { game: tx(g) }), 5000);
    else if (Math.abs(m.x - KEEPER.x) <= 1 && Math.abs(m.y - KEEPER.y) <= 1) say(tx("keeperTip"), 5000);
    renderButtons();
  }

  // --- Spirits (bots) in the grounds ------------------------------------------------------
  // Between games they wander the paths; each game moves them with its own bot().
  function botsIdle(dt) {
    heroList().forEach(function (h) {
      if (!h.bot || h.path.length || h.moveT > 0) return;
      h.botWait -= dt;
      if (h.botWait > 0) return;
      h.botWait = 1500 + Math.random() * 4000;
      for (let i = 0; i < 6; i += 1) {
        // The centre square and the lantern road (never into an arena).
        const x = 10 + Math.floor(Math.random() * 14);
        const y = 6 + Math.floor(Math.random() * 5);
        if (canStand(x, y, null) && !matAt(x, y)) {
          walkTo(h, x, y);
          break;
        }
      }
    });
  }

  // --- Games (each corner adds one to ENGINES) --------------------------------------------
  // An engine: { start(seed, refs), ev(e, a), act(ref, e, a), tick(dt), bot(h, dt), draw(ctx),
  // typing: true if it takes typed romaji, type(text) }. start/tick/bot run on the authority.
  const ENGINES = {};

  // Send an event to the room and apply it here.
  function emit(e, a) {
    if (NET.inRoom()) NET.send({ t: "ev", e: e, a: a });
    onEv(e, a, true);
  }
  // My action: the authority judges it (here if that is me).
  function act(e, a) {
    if (authority()) onAct(myRef, e, a);
    else NET.send({ t: "act", e: e, a: a });
  }
  // What the room's host sends is a list of numbers and nothing more is known about it: another
  // version of the page may have other lists, and a changed page can send anything. Whole numbers
  // only here; each event then checks what its own numbers may be (whole, and in range).
  const LIST_MAX = 48;
  function numbers(a) {
    return a.slice(0, LIST_MAX).map(function (v) { return typeof v === "number" && isFinite(v) ? Math.max(-1e6, Math.min(1e6, Math.trunc(v))) : 0; });
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v | 0)); }
  function onField(x, y) { return x >= 0 && y >= 0 && x < FW && y < FH; }
  // Heroes by number: players 0..7, spirits from BOT_REF; each once.
  function cleanRefs(list) {
    return list.filter(function (r, i) { return r >= 0 && r < BOT_REF + BOT_LOOK.length && list.indexOf(r) === i; });
  }
  function onEv(e, a, local) {
    if (!local) a = numbers(a);
    if (e === "bot") {
      if (local) return;
      for (let i = 0; i + 3 < a.length; i += 4) {
        const ref = a[i];
        if (ref < BOT_REF || ref >= BOT_REF + 4 || !onField(a[i + 1], a[i + 2])) continue;
        if (!heroes[ref]) heroes[ref] = makeHero(ref, "", a[i + 1], a[i + 2]);
        const h = heroes[ref];
        if (h.x !== a[i + 1] || h.y !== a[i + 2]) {
          h.x = a[i + 1];
          h.y = a[i + 2];
        }
        h.f = a[i + 3] === -1 ? -1 : 1;
      }
      return;
    }
    if (e === "sync") {
      // [game index or -1, mode 0/1, spirits]
      if (!local) {
        syncBots(Math.max(0, Math.min(4, a[2] | 0)));
        mode = a[1] === 1 ? "kanji" : "kana";
        renderButtons();
        renderStatus();
      }
      return;
    }
    if (e === "game") {
      // [game index, mode, seed, ...refs]
      const id = GAME_IDS[a[0]];
      if (!id || !ENGINES[id]) return;
      mode = a[1] === 1 ? "kanji" : "kana";
      results = null;
      renderResults();
      SCENE.quiet();
      game = { id: id, seed: a[2], refs: cleanRefs(a.slice(3)), scores: {}, t: 0, eng: ENGINES[id], st: {}, names: {} };
      game.refs.forEach(function (r) {
        game.scores[r] = 0;
        // Names as they were at the start (a hero who leaves mid-game still has one in the results).
        if (heroes[r]) game.names[r] = heroName(heroes[r]);
      });
      // The room panel would squeeze the arena: it closes for the game.
      if (roomOpen) {
        roomOpen = false;
        renderRoom();
      }
      // Everyone into the arena: each page moves its own hero, the authority the spirits.
      const zone = ZONES[id];
      const taken = {};
      game.refs.forEach(function (r, i) {
        const h = heroes[r];
        const s = game.eng.spawn ? game.eng.spawn(i, game.refs.length) : spotNear(zone.x + 1 + (i % zone.w), zone.y + zone.h - 1, zone, taken);
        taken[s.y * FW + s.x] = 1;
        if (h && (h.me || (h.bot && authority()))) place(h, s.x, s.y);
      });
      say("", 1);
      showTip("");
      if (game.eng.begin) game.eng.begin(game);
      renderButtons();
      renderInput();
      return;
    }
    if (e === "end") {
      if (!game) return;
      const list = [];
      let by = -1;
      for (let i = 0; i + 1 < a.length; i += 2) {
        // A (-1, ref) pair says who stopped the game early.
        if (a[i] < 0) by = a[i + 1];
        else if (game.refs.indexOf(a[i]) >= 0 && !list.some(function (r) { return r.ref === a[i]; })) list.push({ ref: a[i], n: Math.max(0, a[i + 1]) });
      }
      finish(list, by);
      return;
    }
    if (game && game.eng.ev) game.eng.ev(game, e, a, local);
  }
  function onAct(ref, e, a) {
    if (game && game.eng.act) game.eng.act(game, ref, e, a);
  }
  function refOfId(id) {
    const p = NET.room().players.filter(function (x) { return x.id === id; })[0];
    return p ? p.slot | 0 : -1;
  }

  function startGame(id) {
    if (!authority() || game || !ENGINES[id]) return;
    if (mode === "kanji" && ENGINES[id].kanjiReady && !ENGINES[id].kanjiReady()) {
      say(tx("noKanji"), 5000);
      return;
    }
    const refs = sortedRefs();
    const seed = Math.floor(Math.random() * 1e6);
    emit("game", [GAME_IDS.indexOf(id), mode === "kanji" ? 1 : 0, seed].concat(refs));
    if (game && game.eng.start) game.eng.start(game);
  }
  // The authority ends a game: everyone gets the scores.
  function endGame(stopper) {
    if (!game || !authority()) return;
    const a = stopper != null && stopper >= 0 ? [-1, stopper] : [];
    game.refs.forEach(function (r) { a.push(r, Math.max(0, Math.round(game.scores[r] || 0))); });
    emit("end", a);
  }
  function finish(list, by) {
    const id = game.id;
    const names = game.names || {};
    const coop = !!game.eng.coop;
    // A co-op corner says itself whether it was won.
    const won = game.eng.won ? !!game.eng.won(game) : null;
    // The most a round can give: more than that is no score, and never a best.
    const most = game.eng.most || 0;
    list.forEach(function (r) {
      r.odd = r.n > most;
      r.n = Math.min(r.n, most);
    });
    if (game.eng.stop) game.eng.stop(game);
    game = null;
    list.sort(function (a, b) { return b.n - a.n; });
    const mine = list.filter(function (r) { return r.ref === myRef; })[0];
    const s = store();
    let best = 0;
    if (s && mine) best = s.b[id] | 0;
    if (s && mine && !mine.odd) {
      best = Math.max(s.b[id] | 0, mine.n);
      if (best !== (s.b[id] | 0)) {
        s.b[id] = best;
        if (host && host.save) host.save();
      }
    }
    const stopName = by >= 0 ? (heroes[by] ? heroName(heroes[by]) : names[by] || "") : "";
    results = { id: id, list: list, best: best, names: names, coop: coop, stoppedBy: by >= 0 ? stopName || "?" : "" };
    // My play-as character's line (silent for the hero and when muted).
    const C = chars();
    if (C && mine && list.length > 1 && by < 0) C.say(myChar(), list[0].n === mine.n ? "win" : "lose", "ja");
    // A hero won, not a spirit (or everyone, together): fireworks over the grounds.
    results.won = by < 0 && (won != null ? won : !coop && list.length > 1 && list[0].n > 0 && list[0].ref < BOT_REF);
    if (results.won) SCENE.celebrate(now, 11);
    // Back out of the arena, next to its mat.
    const m = me();
    if (m) {
      const mat = ZONES[id].mat;
      const sp = spotNear(mat.x, mat.y + 1, null);
      place(m, sp.x, sp.y);
    }
    if (authority()) {
      heroList().forEach(function (h) {
        if (!h.bot) return;
        const sp = spotNear(KEEPER.x + ((h.ref % 3) - 1) * 2, KEEPER.y + 2, null);
        place(h, sp.x, sp.y);
      });
    }
    renderButtons();
    renderInput();
    renderResults();
  }

  // --- Room events -----------------------------------------------------------------------
  let placedRoom = "";
  function onRoster(hostChanged) {
    const r = NET.room();
    const ids = {};
    let mine = 0;
    r.players.forEach(function (p) {
      const ref = p.slot | 0;
      ids[ref] = 1;
      if (p.id === r.you) mine = ref;
    });
    // My hero keeps its place under its slot.
    const old = me();
    if (old && old.ref !== mine) {
      delete heroes[old.ref];
      old.ref = mine;
      heroes[mine] = old;
    }
    myRef = mine;
    let fresh = false;
    // Just into this room: my hero steps to my slot's own spot by the gate.
    if (r.code !== placedRoom && heroes[mine]) {
      placedRoom = r.code;
      heroes[mine].me = true;
      const sp = entrySpot(mine);
      if (!game) place(heroes[mine], sp.x, sp.y);
      fresh = true;
    }
    r.players.forEach(function (p) {
      const ref = p.slot | 0;
      if (!heroes[ref]) {
        const s = entrySpot(ref);
        heroes[ref] = makeHero(ref, p.name, s.x, s.y);
        fresh = true;
      }
      heroes[ref].name = p.name;
      heroes[ref].char = p.char || "hero";
      heroes[ref].color = PLAYER_COLORS[ref % PLAYER_COLORS.length];
      heroes[ref].me = ref === myRef;
    });
    Object.keys(heroes).forEach(function (k) {
      const h = heroes[k];
      if (!h.bot && !ids[h.ref]) delete heroes[k];
    });
    if (fresh) sendPos();
    if (hostChanged) {
      say(NET.isHost() ? tx("youHost") : tx("hostIs", { name: (r.players.filter(function (p) { return p.id === r.host; })[0] || {}).name || "" }));
      // A game the old host ran stops here: the new host closes it with the scores it has.
      if (game && NET.isHost()) endGame();
    }
    if (NET.isHost()) {
      syncBots(botCount());
      if (fresh || hostChanged) {
        emit("sync", [game ? GAME_IDS.indexOf(game.id) : -1, mode === "kanji" ? 1 : 0, botCount()]);
        sendBots(true);
      }
    }
    renderStatus();
    renderRoom();
    renderButtons();
  }
  function onPos(m) {
    const p = NET.room().players.filter(function (x) { return x.id === m.id; })[0];
    if (!p) return;
    const ref = p.slot | 0;
    if (ref === myRef || !onField(m.x, m.y)) return;
    if (!heroes[ref]) heroes[ref] = makeHero(ref, p.name, m.x, m.y);
    const h = heroes[ref];
    h.x = m.x;
    h.y = m.y;
    h.f = m.f === -1 ? -1 : 1;
  }
  function onNetChange() {
    if (NET.state() === "off") {
      // Out of the room: back to the spirits, my hero as slot 0.
      placedRoom = "";
      const m = me();
      heroes = {};
      if (m) {
        m.ref = 0;
        heroes[0] = m;
      } else {
        heroes[0] = makeHero(0, myName(), ENTRY.x - 1, ENTRY.y);
      }
      myRef = 0;
      heroes[0].me = true;
      heroes[0].name = myName();
      heroes[0].color = PLAYER_COLORS[0];
      if (game) {
        if (game.eng.stop) game.eng.stop(game);
        game = null;
        renderInput();
      }
      syncBots(botCount());
    }
    renderStatus();
    renderRoom();
    renderButtons();
  }

  // --- The night scene ----------------------------------------------------------------------
  // Everything that stands still (ground, forest edge, shrine, shadows and the light the lanterns
  // throw) is painted once into a canvas (SCENE.ground) and only copied each frame. What moves is
  // drawn from small sprites made once: lanterns that sway over pools of light, stall keepers,
  // spirits peeking from the hedges, floating lanterns, carp, fireflies, sparks and fireworks.
  // Heroes, kana and names are always drawn after all of it.
  const CALM_KEY = "rjca-language-hell-calm"; // the calm setting of language-hell.js
  // Forest baked round the field, in tiles (wide windows show it instead of bare dark).
  const MX = 7;
  const MY = 5;
  const BAKE = 2; // px per drawing unit of the whole-field bake
  const TAU = Math.PI * 2;
  const NIGHT = "#070a14";
  function hash(x, y, k) {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul((k || 0) + 7, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function newCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  // A soft round glow of one colour ("r,g,b"), made once.
  const glows = {};
  function glowSprite(c) {
    if (glows[c]) return glows[c];
    const cv = newCanvas(64, 64);
    const x = cv.getContext("2d");
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    [[0, 1], [0.15, 0.8], [0.35, 0.42], [0.6, 0.15], [0.8, 0.045], [1, 0]].forEach(function (s) {
      g.addColorStop(s[0], "rgba(" + c + "," + s[1] + ")");
    });
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    glows[c] = cv;
    return cv;
  }
  function drawGlow(ctx, c, x, y, r, a) {
    if (a <= 0.004) return;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(glowSprite(c), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }
  function ell(ctx, x, y, rx, ry, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fill();
  }
  function poly(ctx, pts, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
    ctx.fill();
  }

  const SCENE = (function () {
    const WARM = "255,158,72";
    const CREAM = "255,214,150";
    // Strings of lanterns [x0, x1, y] in tiles: the road, the stalls, and the hedges behind each arena.
    const STRINGS = [[9, 29, 8.6], [10, 18, 5.6], [9, 15, 11.1], [1, 7, 0.42], [18, 29, 0.42], [1, 11, 19.3], [15, 29, 19.3]];
    const SHRINE_LIGHTS = [[23.28, 4.72], [24.72, 4.72]];
    const lanterns = [];
    STRINGS.forEach(function (s, si) {
      for (let i = 0; i < s[1] - s[0]; i += 1) {
        lanterns.push({ x: s[0] + i + 0.5, y: s[2] + 0.13 + (si > 2 ? 0 : 0.05), cream: i % 3 === 2, ph: s[0] * 0.7 + i * 0.83 + si * 2.1, s: si > 2 ? 0.9 : 1 });
      }
    });
    SHRINE_LIGHTS.forEach(function (p, i) { lanterns.push({ x: p[0], y: p[1], cream: false, ph: 40 + i, s: 0.9 }); });
    const STALLS = [];
    const TREES = [];
    for (let y = 0; y < FH; y += 1) {
      for (let x = 0; x < FW; x += 1) {
        if (FIELD[y][x] === "l") STALLS.push({ x: x, y: y, kind: STALLS.length % 6 });
        if (FIELD[y][x] === "t") TREES.push({ x: x, y: y, kind: TREES.length % 2 });
      }
    }
    // Lights the ground bake is lit by: [x, y, radius in tiles, strength, colour].
    const LIGHTS = lanterns.map(function (l) { return [l.x, l.y + 0.35, 3, 0.4, l.cream ? CREAM : WARM]; })
      .concat(STALLS.map(function (s) { return [s.x + 0.5, s.y + 0.9, 3.4, 0.6, CREAM]; }))
      .concat([
        [24, 6, 5.5, 0.7, WARM], [KEEPER.x + 0.5, KEEPER.y + 0.7, 3.6, 0.5, CREAM],
        // Wide, soft light over each arena, so its ground is even and what stands on it reads well.
        [4, 3, 6.5, 0.6, CREAM], [23.5, 4.5, 9, 0.5, CREAM], [6, 15, 8.5, 0.62, CREAM], [18, 15, 5.5, 0.4, CREAM], [27, 15, 5, 0.4, CREAM], [22.5, 15.5, 4, 0.6, CREAM]
      ]);
    GAME_IDS.forEach(function (id) { LIGHTS.push([ZONES[id].mat.x + 0.5, ZONES[id].mat.y + 0.5, 2.4, 1, CREAM]); });
    // The way light falls at a tile: away from the nearest lantern (a unit vector and how near, 0..1).
    function shade(x, y) {
      let best = 1e9;
      let bx = 0;
      let by = 0;
      lanterns.forEach(function (l) {
        const dx = x - l.x;
        const dy = y - (l.y + 0.35);
        const d = dx * dx + dy * dy;
        if (d < best) { best = d; bx = dx; by = dy; }
      });
      const d = Math.sqrt(best) || 1;
      return { x: bx / d, y: by / d, near: Math.max(0, 1 - d / 6) };
    }
    let shadowCv = null;
    // A soft cast shadow from feet at (X, Y) units, away from the nearest lantern.
    function castShadow(ctx, X, Y, w, len, a) {
      if (!shadowCv) {
        shadowCv = newCanvas(64, 32);
        const s = shadowCv.getContext("2d");
        s.setTransform(1, 0, 0, 0.5, 0, 0);
        const g = s.createRadialGradient(32, 32, 2, 32, 32, 32);
        g.addColorStop(0, "rgba(2,4,14,0.9)");
        g.addColorStop(0.5, "rgba(2,4,14,0.5)");
        g.addColorStop(1, "rgba(2,4,14,0)");
        s.fillStyle = g;
        s.fillRect(0, 0, 64, 64);
      }
      const v = shade(X / T, Y / T);
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(Math.atan2(v.y * 0.7, v.x));
      ctx.globalAlpha = a * (0.45 + 0.55 * v.near);
      ctx.drawImage(shadowCv, -w * 0.55, -w / 2, len + w * 0.55, w);
      ctx.restore();
    }

    // --- The ground, painted once ---
    function grass(ctx, x, y) {
      const X = x * T;
      const Y = y * T;
      for (let i = 0; i < 3; i += 1) {
        ell(ctx, X + hash(x, y, i + 10) * T, Y + hash(x, y, i + 20) * T, 6 + hash(x, y, i) * 7, 3 + hash(x, y, i + 4) * 4, i % 2 ? "rgba(98,140,92,0.16)" : "rgba(20,44,40,0.2)");
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < 7; i += 1) {
        const bx = X + 2 + hash(x, y, i + 30) * (T - 4);
        const by = Y + 6 + hash(x, y, i + 40) * (T - 7);
        ctx.strokeStyle = i % 3 ? "rgba(122,168,104,0.45)" : "rgba(30,58,44,0.6)";
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx, by - 3, bx + (hash(x, y, i + 50) - 0.5) * 4, by - 4 - hash(x, y, i + 60) * 2.5);
        ctx.stroke();
      }
      if (hash(x, y, 70) < 0.14) {
        // A little night flower.
        const fx = X + 6 + hash(x, y, 71) * 20;
        const fy = Y + 8 + hash(x, y, 72) * 18;
        const c = hash(x, y, 73) < 0.5 ? "#d9c4ea" : "#f0dcae";
        for (let k = 0; k < 5; k += 1) ell(ctx, fx + Math.cos(k * TAU / 5) * 1.5, fy + Math.sin(k * TAU / 5) * 1.3, 0.95, 0.85, c);
      }
    }
    function stones(ctx, x, y, base, tones, gap) {
      // One tile of fitted stones: a big one or two halves, each its own tone, lit on its top edge.
      const X = x * T;
      const Y = y * T;
      ctx.fillStyle = base;
      ctx.fillRect(X, Y, T + 0.5, T + 0.5);
      const cut = hash(x, y, 1);
      const m = 11 + hash(x, y, 2) * 10;
      const rs = cut < 0.4 ? [[0, 0, m, T], [m, 0, T - m, T]] : cut < 0.8 ? [[0, 0, T, m], [0, m, T, T - m]] : [[0, 0, T, T]];
      rs.forEach(function (r, i) {
        const x0 = X + r[0] + gap;
        const y0 = Y + r[1] + gap;
        const w = r[2] - gap * 2;
        const h = r[3] - gap * 2;
        ctx.fillStyle = tones[Math.floor(hash(x, y, i + 3) * tones.length)];
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x0, y0, w, h, 2.6);
        else ctx.rect(x0, y0, w, h);
        ctx.fill();
        ctx.fillStyle = "rgba(255,240,215,0.13)";
        ctx.fillRect(x0 + 2, y0, w - 4, 1.1);
        ctx.fillStyle = "rgba(10,8,14,0.2)";
        ctx.fillRect(x0 + 2, y0 + h - 1.2, w - 4, 1.2);
        if (hash(x, y, i + 6) < 0.3) ell(ctx, x0 + w * 0.6, y0 + h * 0.55, 2.4, 1.2, "rgba(10,8,14,0.12)");
      });
    }
    function bush(ctx, X, Y, r, seed, far) {
      // A leafy clump: dark under, lighter leaves on top.
      ell(ctx, X, Y + r * 0.3, r, r * 0.85, far ? "#1b3330" : "#24453a");
      for (let i = 0; i < 9; i += 1) {
        const a = hash(seed, i, 1) * TAU;
        const d = Math.sqrt(hash(seed, i, 2)) * r * 0.75;
        const px = X + Math.cos(a) * d;
        const py = Y + Math.sin(a) * d * 0.8 - r * 0.1;
        ell(ctx, px, py, r * 0.34, r * 0.28, py < Y - r * 0.15 ? (far ? "#294a40" : "#3f6f52") : (far ? "#213e38" : "#305a46"));
      }
    }
    // Which stone a blocked tile stands on: the shrine in its courtyard, the keeper on the square.
    function under(x, y) {
      const k = FIELD[y][x];
      return k !== "r" ? k : x === KEEPER.x && y === KEEPER.y ? "p" : "c";
    }
    function paintGround(ctx) {
      // Forest floor and trees outside the hedge, then the field.
      ctx.fillStyle = "#1a2f2e";
      ctx.fillRect(-MX * T, -MY * T, (FW + 2 * MX) * T, (FH + 2 * MY) * T);
      for (let y = -MY; y < FH + MY; y += 1) {
        for (let x = -MX; x < FW + MX; x += 1) {
          if (x >= 0 && y >= 0 && x < FW && y < FH) continue;
          if (hash(x, y, 9) < 0.86) bush(ctx, (x + 0.2 + hash(x, y, 11) * 0.6) * T, (y + 0.2 + hash(x, y, 12) * 0.6) * T, 17 + hash(x, y, 13) * 13, x * 71 + y * 13, true);
        }
      }
      const z = ZONES;
      // One lawn under it all, in broad soft patches (no tile edges).
      ctx.fillStyle = "#406549";
      ctx.fillRect(T * 0.5, T * 0.5, (FW - 1) * T, (FH - 1) * T);
      for (let i = 0; i < 90; i += 1) {
        drawGlow(ctx, i % 2 ? "92,138,88" : "34,66,58", hash(i, 1, 33) * FW * T, hash(i, 2, 33) * FH * T, 60 + hash(i, 3, 33) * 70, 0.3);
      }
      for (let y = 0; y < FH; y += 1) {
        for (let x = 0; x < FW; x += 1) {
          const k = under(x, y);
          const X = x * T;
          const Y = y * T;
          if (k === "p" || k === "m" || k === "e") stones(ctx, x, y, "#55452f", ["#94795a", "#9d8262", "#8b7053", "#a58a68"], 0.9);
          else if (k === "c") stones(ctx, x, y, "#4a4a55", ["#85838a", "#8d8b90", "#7c7b84", "#938f92"], 0.8);
          else if (k === "s") {
            for (let i = 0; i < 4; i += 1) {
              ctx.fillStyle = ["#a26f42", "#96653b", "#ab7748", "#9c6b3f"][Math.floor(hash(x, y * 4 + i) * 4)];
              ctx.fillRect(X, Y + i * 8, T + 0.5, 8);
              ctx.fillStyle = "rgba(40,18,8,0.45)";
              ctx.fillRect(X, Y + i * 8 + 7.2, T + 0.5, 0.9);
              if (hash(x, y * 4 + i, 5) < 0.4) ctx.fillRect(X + hash(x, y * 4 + i, 6) * T, Y + i * 8, 0.8, 7.4);
            }
          } else if (k === "w" || k === "b") {
            const g = ctx.createLinearGradient(RIVER.x * T, 0, (RIVER.x + RIVER.w) * T, 0);
            g.addColorStop(0, "#3f93b0");
            g.addColorStop(0.3, "#23668f");
            g.addColorStop(0.7, "#23668f");
            g.addColorStop(1, "#3f93b0");
            ctx.fillStyle = g;
            ctx.fillRect(X, Y, T + 0.5, T + 0.5);
            for (let i = 0; i < 3; i += 1) ell(ctx, X + hash(x, y, i) * T, Y + hash(x, y, i + 5) * T, 9, 3, i % 2 ? "rgba(130,200,220,0.12)" : "rgba(10,40,80,0.2)");
          } else if (k !== "h") grass(ctx, x, y);
        }
      }
      // Oni Tag's yard: bare, trodden earth fading into the grass, roasted beans scattered on it.
      const o = z.oni;
      ctx.save();
      ctx.beginPath();
      ctx.rect(o.x * T, o.y * T, o.w * T, o.h * T);
      ctx.clip();
      for (let i = 0; i < 70; i += 1) ell(ctx, (o.x + 0.6 + hash(i, 3) * (o.w - 1.2)) * T, (o.y + 0.6 + hash(i, 4) * (o.h - 1.2)) * T, 30, 19, "rgba(148,122,84,0.1)");
      for (let i = 0; i < 60; i += 1) ell(ctx, (o.x + hash(i, 5) * o.w) * T, (o.y + hash(i, 6) * o.h) * T, 1.3, 1, "#d8b981");
      ctx.restore();
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = "rgba(240,226,196,0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(o.x * T + 3, o.y * T + 3, o.w * T - 6, o.h * T - 6);
      ctx.setLineDash([]);
      // Kerbs: the stage's red lacquer edge, the courtyard's rim, the river's banks, the bridge.
      const s = z.floor;
      ctx.strokeStyle = "#a8323a";
      ctx.lineWidth = 4;
      ctx.strokeRect(s.x * T + 1, s.y * T + 1, s.w * T - 2, s.h * T - 2);
      ctx.strokeStyle = "#e3b65a";
      ctx.lineWidth = 1;
      ctx.strokeRect(s.x * T + 3.5, s.y * T + 3.5, s.w * T - 7, s.h * T - 7);
      ctx.fillStyle = "rgba(4,6,16,0.5)";
      ctx.fillRect(s.x * T, (s.y + s.h) * T, s.w * T, 7);
      const c = z.siege;
      ctx.strokeStyle = "#b3aca6";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(c.x * T + 1.2, c.y * T + 1.2, c.w * T - 2.4, c.h * T - 2.4);
      const ry = z.bridge.y * T;
      [RIVER.x, RIVER.x + RIVER.w].forEach(function (bx, side) {
        for (let y = z.bridge.y * 2; y < (z.bridge.y + z.bridge.h) * 2; y += 1) {
          const q = hash(y, side, 8);
          ell(ctx, bx * T + (q - 0.5) * 4, y * 16 + 8, 6 + q * 2.5, 6.5, "rgba(6,18,30,0.5)");
          ell(ctx, bx * T + (q - 0.5) * 4, y * 16 + 6, 5.5 + q * 2.5, 5.5, q < 0.5 ? "#77787c" : "#8b8a88");
          ell(ctx, bx * T + (q - 0.5) * 4 - 1, y * 16 + 4, 3, 2, "rgba(255,245,225,0.25)");
        }
      });
      ctx.fillStyle = "rgba(4,14,30,0.5)";
      ctx.fillRect(RIVER.x * T, ry, RIVER.w * T, 9);
      const by = PLANK_Y * T;
      ctx.fillStyle = "rgba(4,14,30,0.55)";
      ctx.fillRect(RIVER.x * T, by + T, RIVER.w * T, 11);
      for (let i = 0; i < RIVER.w; i += 1) {
        const X = (RIVER.x + i) * T;
        for (let j = 0; j < 4; j += 1) {
          ctx.fillStyle = j % 2 ? "#c04a44" : "#b5413f";
          ctx.fillRect(X + j * 8, by, 8, T);
          ctx.fillStyle = "rgba(50,8,12,0.55)";
          ctx.fillRect(X + j * 8 + 7.2, by, 0.8, T);
        }
      }
      [by - 2, by + T - 2].forEach(function (y) {
        ctx.fillStyle = "#8c2430";
        ctx.fillRect(RIVER.x * T - 4, y, RIVER.w * T + 8, 4.5);
        ctx.fillStyle = "#e4736a";
        ctx.fillRect(RIVER.x * T - 4, y, RIVER.w * T + 8, 1.2);
        for (let i = 0; i <= RIVER.w; i += 1) {
          ctx.fillStyle = "#6e1822";
          ctx.fillRect((RIVER.x + i) * T - 2, y - 3, 4, 8);
          ell(ctx, (RIVER.x + i) * T, y - 3.5, 2.6, 2.2, "#e3b65a");
        }
      });
      // Hedges round it all.
      for (let y = 0; y < FH; y += 1) {
        for (let x = 0; x < FW; x += 1) {
          const k = FIELD[y][x];
          const X = x * T;
          const Y = y * T;
          if (k === "h") {
            ell(ctx, X + 16, Y + 20, 22, 17, "rgba(6,14,20,0.4)");
            const j = (hash(x, y, 21) - 0.5) * 9;
            bush(ctx, X + 6 + j, Y + 8 + j * 0.5, 15, x * 31 + y * 7, false);
            bush(ctx, X + 22 - j, Y + 11 + j * 0.6, 14 + hash(x, y, 22) * 4, x * 17 + y * 23 + 3, false);
            bush(ctx, X + 10 + j, Y + 21 - j * 0.7, 12 + hash(x, y, 23) * 4, x * 13 + y * 41 + 5, false);
          } else if (k === "k") {
            castShadow(ctx, X + 16, Y + 22, 18, 26, 0.8);
            ell(ctx, X + 16, Y + 19, 12.5, 9, "#6c6d74");
            ell(ctx, X + 15, Y + 16.5, 10, 6.5, "#8d8c8c");
            ell(ctx, X + 12, Y + 14.5, 5, 2.8, "#b1aca4");
            ell(ctx, X + 21, Y + 22, 5, 2.4, "#4f6e4a");
          } else if (k === "m") mat(ctx, X, Y);
        }
      }
      // Shadows of what stands on the ground.
      TREES.forEach(function (t) { castShadow(ctx, t.x * T + 16, t.y * T + 27, 26, 44, 0.9); });
      STALLS.forEach(function (t) {
        ctx.fillStyle = "rgba(4,6,16,0.45)";
        ctx.fillRect(t.x * T + 1, t.y * T + 28, T - 2, 7);
      });
      shrine(ctx);
      stand(ctx);
      gate(ctx);
    }
    function mat(ctx, X, Y) {
      ctx.fillStyle = "rgba(4,6,16,0.4)";
      ctx.fillRect(X + 3, Y + 5, T - 5, T - 6);
      ctx.fillStyle = "#c23a42";
      ctx.fillRect(X + 3, Y + 3, T - 6, T - 6);
      ctx.strokeStyle = "#ffe09a";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(X + 5.5, Y + 5.5, T - 11, T - 11);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(X + 16, Y + 16, 6, 0, TAU);
      ctx.moveTo(X + 16, Y + 10);
      ctx.lineTo(X + 22, Y + 16);
      ctx.lineTo(X + 16, Y + 22);
      ctx.lineTo(X + 10, Y + 16);
      ctx.closePath();
      ctx.stroke();
    }
    function shrine(ctx) {
      const X = 23 * T;
      const Y = 4 * T;
      const W = 2 * T;
      ctx.fillStyle = "rgba(4,6,16,0.45)";
      ctx.fillRect(X + 1, Y + W - 3, W - 2, 8);
      ctx.fillStyle = "#6d6a6c";
      ctx.fillRect(X + 1, Y + W - 8, W - 2, 8);
      ctx.fillStyle = "#a19b96";
      ctx.fillRect(X + 1, Y + W - 8, W - 2, 2);
      ctx.fillStyle = "#7d2f25";
      ctx.fillRect(X + 7, Y + 20, W - 14, W - 28);
      for (let i = 0; i < 6; i += 1) {
        ctx.fillStyle = i % 2 ? "#8f3a2c" : "#84342a";
        ctx.fillRect(X + 8 + i * 8, Y + 22, 7, W - 31);
      }
      // The lit doorway and its rope.
      ctx.fillStyle = "#ffdf95";
      ctx.fillRect(X + W / 2 - 9, Y + 30, 18, W - 38);
      ctx.strokeStyle = "#8a4b22";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(X + W / 2 - 9, Y + 30, 18, W - 38);
      ctx.beginPath();
      for (let i = -1; i <= 1; i += 1) {
        ctx.moveTo(X + W / 2 + i * 4.5, Y + 30);
        ctx.lineTo(X + W / 2 + i * 4.5, Y + W - 8);
      }
      ctx.moveTo(X + W / 2 - 9, Y + 40);
      ctx.lineTo(X + W / 2 + 9, Y + 40);
      ctx.stroke();
      ctx.strokeStyle = "#ead9ae";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(X + 13, Y + 26);
      ctx.quadraticCurveTo(X + W / 2, Y + 33, X + W - 13, Y + 26);
      ctx.stroke();
      [20, 32, 44].forEach(function (dx) {
        poly(ctx, [[X + dx - 2, Y + 29], [X + dx + 2, Y + 30], [X + dx, Y + 33], [X + dx + 3, Y + 34], [X + dx, Y + 38], [X + dx - 1, Y + 34], [X + dx - 3, Y + 33]], "#fbf6ea");
      });
      // The roof: swept eaves, a ridge with gold ends.
      const roof = function (dy, c) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(X - 11, Y + 19 + dy);
        ctx.quadraticCurveTo(X + 10, Y + 13 + dy, X + 17, Y - 10 + dy);
        ctx.lineTo(X + W - 17, Y - 10 + dy);
        ctx.quadraticCurveTo(X + W - 10, Y + 13 + dy, X + W + 11, Y + 19 + dy);
        ctx.quadraticCurveTo(X + W / 2, Y + 27 + dy, X - 11, Y + 19 + dy);
        ctx.fill();
      };
      roof(3, "#d1a24a");
      roof(0, "#3e4c66");
      ctx.strokeStyle = "rgba(180,205,235,0.28)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(X + 17 + i * (W - 34) / 8, Y - 9);
        ctx.quadraticCurveTo(X + 12 + i * (W - 24) / 8, Y + 8, X - 8 + i * (W + 16) / 8, Y + 22);
        ctx.stroke();
      }
      ctx.fillStyle = "#26304a";
      ctx.fillRect(X + 13, Y - 13, W - 26, 6);
      ell(ctx, X + 13, Y - 10, 3.6, 3.6, "#e3b65a");
      ell(ctx, X + W - 13, Y - 10, 3.6, 3.6, "#e3b65a");
    }
    function stand(ctx) {
      // The keeper's stand: a low red stage with a gold rim.
      const X = KEEPER.x * T;
      const Y = KEEPER.y * T;
      ctx.fillStyle = "rgba(4,6,16,0.4)";
      ctx.fillRect(X, Y + 12, T, T - 9);
      ctx.fillStyle = "#7d1f2a";
      ctx.fillRect(X + 1, Y + 9, T - 2, T - 9);
      ctx.fillStyle = "#c23a42";
      ctx.fillRect(X + 1, Y + 9, T - 2, T - 17);
      ctx.fillStyle = "#e3b65a";
      ctx.fillRect(X + 1, Y + T - 9, T - 2, 1.6);
    }
    // The gate home (east), seen from above: posts either side of the road, the beam between.
    function gate(ctx) {
      const X = (FW - 1) * T + T / 2;
      const y0 = 9 * T;
      const y1 = 11 * T;
      ctx.fillStyle = "rgba(4,6,16,0.45)";
      ctx.fillRect(X - 13, y0 - 6, 8, y1 - y0 + 16);
      ctx.fillStyle = "#8a231f";
      ctx.fillRect(X - 5, y0 - 13, 11, y1 - y0 + 26);
      ctx.fillStyle = "#d8483a";
      ctx.fillRect(X - 5, y0 - 13, 7, y1 - y0 + 26);
      ctx.fillStyle = "#2c2433";
      ctx.fillRect(X - 6, y0 - 16, 13, 4);
      ctx.fillRect(X - 6, y1 + 12, 13, 4);
      [y0 - 2, y1 + 2].forEach(function (y) {
        ell(ctx, X + 0.5, y, 7.5, 7, "#8a231f");
        ell(ctx, X - 0.5, y - 1, 5.5, 5, "#ee6a55");
      });
      ctx.fillStyle = "#e3b65a";
      ctx.fillRect(X - 4, (y0 + y1) / 2 - 8, 9, 16);
      ctx.fillStyle = "#5c1a18";
      ctx.fillRect(X - 2, (y0 + y1) / 2 - 6, 5, 12);
    }
    // The light the lanterns throw: a small map, blue night with warm pools, multiplied over.
    let lightCv = null;
    function lightMap() {
      if (lightCv) return lightCv;
      const P = 8;
      lightCv = newCanvas((FW + 2 * MX) * P, (FH + 2 * MY) * P);
      const x = lightCv.getContext("2d");
      x.fillStyle = "#4a5a92";
      x.fillRect(0, 0, lightCv.width, lightCv.height);
      x.globalCompositeOperation = "lighter";
      LIGHTS.forEach(function (l) { drawGlow(x, l[4], (l[0] + MX) * P, (l[1] + MY) * P, l[2] * P, l[3] * 0.62); });
      // The forest falls away into the dark.
      x.globalCompositeOperation = "source-over";
      const w = lightCv.width;
      const h = lightCv.height;
      [[0, 0, MX * P, 0, w, h], [w, 0, w - MX * P, 0, w, h], [0, 0, 0, MY * P, w, h], [0, h, 0, h - MY * P, w, h]].forEach(function (e) {
        const g = x.createLinearGradient(e[0], e[1], e[2], e[3]);
        g.addColorStop(0, "rgba(10,14,28,1)");
        g.addColorStop(0.35, "rgba(10,14,28,0.72)");
        g.addColorStop(1, "rgba(10,14,28,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      });
      return lightCv;
    }
    // Paint the ground (field units) into a new canvas: origin (x0, y0) tiles, s px per unit.
    function bake(x0, y0, w, h, s) {
      const cv = newCanvas(w * T * s, h * T * s);
      const c = cv.getContext("2d", { alpha: false });
      c.fillStyle = NIGHT;
      c.fillRect(0, 0, cv.width, cv.height);
      c.setTransform(s, 0, 0, s, -x0 * T * s, -y0 * T * s);
      c.save();
      c.beginPath();
      c.rect(-MX * T, -MY * T, (FW + 2 * MX) * T, (FH + 2 * MY) * T);
      c.clip();
      paintGround(c);
      c.globalCompositeOperation = "multiply";
      c.imageSmoothingQuality = "high";
      c.drawImage(lightMap(), -MX * T, -MY * T, (FW + 2 * MX) * T, (FH + 2 * MY) * T);
      c.globalCompositeOperation = "lighter";
      LIGHTS.forEach(function (l) { drawGlow(c, l[4], l[0] * T, l[1] * T, l[2] * T * 0.7, l[3] * 0.09); });
      c.restore();
      return cv;
    }
    let whole = null;
    let view = null; // the settled view at the screen's own sharpness
    // Copy the ground under the camera. v: camera (tiles), px: device px per unit, still: settled.
    function ground(ctx, v, cw, ch, px, settled) {
      if (!whole) whole = bake(-MX, -MY, FW + 2 * MX, FH + 2 * MY, BAKE);
      const sharp = settled && px > BAKE * 1.12;
      if (sharp) {
        const key = [v.x.toFixed(3), v.y.toFixed(3), px.toFixed(3), cw, ch].join();
        if (!view || view.key !== key) view = { key: key, cv: bake(v.x, v.y, cw / (px * T), ch / (px * T), px) };
        ctx.drawImage(view.cv, v.x * T, v.y * T, cw / px, ch / px);
        return;
      }
      if (!settled) view = null;
      // Only the part in view (a whole-canvas copy scaled down costs more).
      const a = Math.max(-MX, v.x);
      const b = Math.max(-MY, v.y);
      const w = Math.min(FW + MX, v.x + cw / (px * T)) - a;
      const h = Math.min(FH + MY, v.y + ch / (px * T)) - b;
      if (w <= 0 || h <= 0) return;
      const q = T * BAKE;
      ctx.drawImage(whole, (a + MX) * q, (b + MY) * q, w * q, h * q, a * T, b * T, w * T, h * T);
    }

    // --- Sprites ---
    const SP = 4; // px per unit in sprites
    const sprites = {};
    // A sprite w x h units with its origin at (ox, oy), painted once by fn.
    function sprite(id, w, h, ox, oy, fn) {
      if (!sprites[id]) {
        const cv = newCanvas(w * SP, h * SP);
        const c = cv.getContext("2d");
        c.setTransform(SP, 0, 0, SP, ox * SP, oy * SP);
        fn(c);
        sprites[id] = { cv: cv, w: w, h: h, ox: ox, oy: oy };
      }
      return sprites[id];
    }
    function put(ctx, s, x, y) { ctx.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h); }
    // A paper lantern hanging from (0, 0): ribs, black caps, a tassel; lit from inside.
    function lanternSprite(cream) {
      return sprite("lantern" + (cream ? 1 : 0), 18, 28, 9, 2, function (c) {
        const g = c.createRadialGradient(0, 11, 1, 0, 10, 9);
        g.addColorStop(0, cream ? "#fffbe6" : "#ffe7a6");
        g.addColorStop(0.45, cream ? "#ffe9b0" : "#ff9a4a");
        g.addColorStop(1, cream ? "#d9ab64" : "#c92f24");
        c.strokeStyle = "#2a1a18";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, -1);
        c.lineTo(0, 3);
        c.stroke();
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 10, 6.4, 7, 0, 0, TAU);
        c.fill();
        c.strokeStyle = cream ? "rgba(140,90,40,0.35)" : "rgba(110,16,16,0.4)";
        c.lineWidth = 0.7;
        [-4, -1.4, 1.4, 4].forEach(function (d) {
          const w = 6.4 * Math.sqrt(1 - d * d / 49);
          c.beginPath();
          c.ellipse(0, 10 + d, w, 1.2, 0, 0, Math.PI);
          c.stroke();
        });
        c.fillStyle = "#2a1a18";
        c.fillRect(-3.6, 2.4, 7.2, 2);
        c.fillRect(-3.2, 15.8, 6.4, 1.8);
        c.fillStyle = "#e3b65a";
        c.fillRect(-0.7, 17.6, 1.4, 4.6);
      });
    }
    // Lanterns swing in a slow wind that runs along the string.
    function sway(l, t) { return Math.sin(t / 1150 + l.ph) * 0.09 + Math.sin(t / 3900 + l.x * 0.22) * 0.07; }
    function pools(ctx, t, q) {
      ctx.globalCompositeOperation = "lighter";
      lanterns.forEach(function (l, i) {
        if (!q && i % 2) return;
        const a = sway(l, t);
        const f = 0.13 + 0.03 * Math.sin(t / 520 + l.ph * 3) + 0.02 * Math.sin(t / 1300 + l.ph);
        drawGlow(ctx, l.cream ? CREAM : WARM, (l.x - a * 1.6) * T, (l.y + 0.75) * T, 52, f);
      });
      ctx.globalCompositeOperation = "source-over";
    }
    // near: heroes' places; a lantern right behind one dims, so the hero stays the clearer.
    function strings(ctx, t, near) {
      STRINGS.forEach(function (s) {
        const n = s[1] - s[0];
        const Y = s[2] * T;
        ctx.strokeStyle = "rgba(24,16,20,0.9)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s[0] * T, Y);
        for (let i = 1; i <= n; i += 1) ctx.quadraticCurveTo((s[0] + i - 0.5) * T, Y + 6, (s[0] + i) * T, Y);
        ctx.stroke();
      });
      lanterns.forEach(function (l) {
        const X = l.x * T;
        const Y = l.y * T;
        const a = sway(l, t);
        let behind = 0;
        near.forEach(function (h) {
          const d = Math.max(Math.abs(h.px + 0.5 - l.x), Math.abs(h.py - l.y));
          behind = Math.max(behind, Math.min(1, (1.15 - d) * 2.5));
        });
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(a);
        ctx.scale(l.s, l.s);
        ctx.globalCompositeOperation = "lighter";
        drawGlow(ctx, l.cream ? CREAM : WARM, 0, 10, 19, (0.4 + 0.07 * Math.sin(t / 520 + l.ph * 3)) * (1 - behind));
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1 - behind * 0.7;
        put(ctx, lanternSprite(l.cream), 0, 0);
        ctx.restore();
      });
    }

    // The four mats breathe slowly: this is where the games are.
    function mats(ctx, t) {
      ctx.globalCompositeOperation = "lighter";
      GAME_IDS.forEach(function (id, i) {
        const m = ZONES[id].mat;
        drawGlow(ctx, "255,120,90", (m.x + 0.5) * T, (m.y + 0.5) * T, 34, 0.26 + 0.1 * Math.sin(t / 1100 + i * 1.6));
      });
      ctx.globalCompositeOperation = "source-over";
    }

    // --- Trees and stalls (sorted with the heroes) ---
    function treeSprite(kind) {
      return sprite("tree" + kind, 52, 60, 26, 48, function (c) {
        c.fillStyle = "#4b3630";
        c.beginPath();
        c.moveTo(-4, 1);
        c.quadraticCurveTo(-2, -10, -4, -20);
        c.lineTo(4, -20);
        c.quadraticCurveTo(2, -10, 5, 1);
        c.fill();
        // Maple red by the stage and yard, night green elsewhere; the lamplit side is lighter.
        const cs = kind ? ["#3a2338", "#6b2f42", "#96434a", "#c46a52"] : ["#142c33", "#1f4541", "#2f6350", "#528a62"];
        for (let pass = 0; pass < 4; pass += 1) {
          const n = [12, 14, 13, 10][pass];
          for (let i = 0; i < n; i += 1) {
            const a = hash(i, pass, kind + 3) * TAU;
            const d = Math.sqrt(hash(i, pass, kind + 5)) * (15 - pass * 2.6);
            ell(c, Math.cos(a) * d * 1.08 + pass * 1.2, -26 + Math.sin(a) * d * 0.85 - pass * 2.2, 7 - pass * 1.2, 5.6 - pass, cs[pass]);
          }
        }
      });
    }
    function tree(ctx, t) { put(ctx, treeSprite(t.kind), t.x * T + 16, t.y * T + 27); }
    const AWN = [["#c23a42", "#fbf3e2"], ["#d9762f", "#fff1d2"], ["#2f7ea4", "#eef7f8"], ["#8f3b8c", "#fbeaf4"], ["#2f8a68", "#f2f8e6"], ["#b8892c", "#4a2430"]];
    function stallBack(k) {
      return sprite("stallb" + k, 36, 44, 2, 10, function (c) {
        c.fillStyle = "#3a2220";
        c.fillRect(2, 4, 28, 18);
        const g = c.createRadialGradient(16, 9, 1, 16, 12, 17);
        g.addColorStop(0, "#ffd98c");
        g.addColorStop(0.6, "#c47a3e");
        g.addColorStop(1, "#63352a");
        c.fillStyle = g;
        c.fillRect(3.5, 5, 25, 16);
      });
    }
    function stallFront(k) {
      return sprite("stallf" + k, 36, 44, 2, 10, function (c) {
        // Posts, counter and its cloth.
        c.fillStyle = "#4a2c22";
        c.fillRect(1.5, 2, 2.4, 28);
        c.fillRect(28.1, 2, 2.4, 28);
        c.fillStyle = "#7d4a2c";
        c.fillRect(0.5, 19, 31, 12);
        c.fillStyle = "#c98a50";
        c.fillRect(0.5, 18, 31, 2.6);
        c.fillStyle = AWN[k][0];
        c.fillRect(3, 22.5, 26, 7);
        c.fillStyle = "rgba(255,245,220,0.85)";
        for (let i = 0; i < 3; i += 1) ell(c, 8 + i * 8, 26, 2, 2, "rgba(255,245,220,0.85)");
        // What it sells, on the counter.
        if (k === 0) {
          // Masks.
          [6, 26].forEach(function (x, i) {
            ell(c, x, 15.4, 3, 3.4, i ? "#fbf6ea" : "#d8483a");
            c.fillStyle = i ? "#c23a42" : "#2a1210";
            c.fillRect(x - 1.8, 14.4, 1.2, 0.9);
            c.fillRect(x + 0.6, 14.4, 1.2, 0.9);
          });
        } else if (k === 1) {
          // Candied apples.
          [5, 9, 24, 28].forEach(function (x) {
            c.fillStyle = "#e9d6ae";
            c.fillRect(x - 0.4, 11, 0.8, 5);
            ell(c, x, 16, 2.4, 2.4, "#d32536");
            ell(c, x - 0.8, 15.2, 0.7, 0.6, "#ffc4b8");
          });
        } else if (k === 2) {
          // A goldfish tub.
          c.fillStyle = "#cfe6ee";
          c.fillRect(20, 13.6, 10, 5);
          c.fillStyle = "#3f9cc4";
          c.fillRect(20.8, 14.6, 8.4, 3.4);
          ell(c, 23.4, 16, 1.4, 0.8, "#ff7a3c");
          ell(c, 27, 16.9, 1.2, 0.7, "#ff5a4a");
        } else if (k === 3) {
          // A hot plate of octopus balls.
          c.fillStyle = "#2f2b33";
          c.fillRect(19, 16, 11, 2.6);
          [20.8, 23.4, 26, 28.4].forEach(function (x) { ell(c, x, 15.8, 1.5, 1.4, "#c98338"); });
        } else if (k === 5) {
          // Round fans.
          [6, 26].forEach(function (x, i) {
            c.fillStyle = "#c9a56a";
            c.fillRect(x - 0.5, 15, 1, 4);
            ell(c, x, 13.6, 3.2, 3, i ? "#f7e3a0" : "#8ecbd8");
            ell(c, x, 13.6, 1.2, 1.2, "#d8483a");
          });
        }
        // The awning: stripes with a scalloped edge.
        for (let i = 0; i < 6; i += 1) {
          c.fillStyle = AWN[k][i % 2];
          const x = -1 + i * 5.67;
          c.fillRect(x, -6, 5.75, 9.5);
          ell(c, x + 2.85, 3.5, 2.87, 2.6, AWN[k][i % 2]);
        }
        c.fillStyle = "rgba(20,8,20,0.22)";
        c.fillRect(-1, -6, 34, 2.2);
        c.fillStyle = "rgba(255,235,190,0.25)";
        c.fillRect(-1, 0.6, 34, 1.6);
      });
    }
    // A small round festival spirit, r units big, its middle at (0, 0). look: up to six kinds.
    const MINI = [["#f3f1e4", "#d5dccb"], ["#f3cfa8", "#c98f62"], ["#a8d8a0", "#6da072"], ["#c9bdf0", "#8d7fc4"], ["#f6b9c0", "#c47a88"], ["#9fd8e2", "#5e9fb4"]];
    function miniSprite(k, blink) {
      return sprite("mini" + k + (blink ? "b" : ""), 20, 22, 10, 13, function (c) {
        const m = MINI[k];
        if (k === 1 || k === 4) {
          poly(c, [[-5.5, -3], [-5.2, -8.5], [-1, -5.6]], m[1]);
          poly(c, [[5.5, -3], [5.2, -8.5], [1, -5.6]], m[1]);
        } else if (k === 3) {
          c.strokeStyle = m[1];
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(0, -5);
          c.quadraticCurveTo(0, -10, 4, -10);
          c.stroke();
          ell(c, 4.4, -10, 1.6, 1.4, "#ffe08a");
        } else if (k === 5) {
          c.fillStyle = m[1];
          c.beginPath();
          c.moveTo(0, -5);
          c.quadraticCurveTo(-1, -11, 3, -12);
          c.quadraticCurveTo(2, -8, 2.5, -5);
          c.fill();
        }
        c.fillStyle = m[1];
        c.beginPath();
        c.ellipse(0, 1, 6.4, 6.4, 0, 0, TAU);
        c.fill();
        c.fillStyle = m[0];
        c.beginPath();
        c.ellipse(-0.4, 0.2, 5.8, 5.7, 0, 0, TAU);
        c.fill();
        if (k === 2) ell(c, 0, -5, 3.4, 1.3, "#dff3f8");
        c.fillStyle = "#2a2030";
        if (blink) {
          c.fillRect(-3.4, 0.4, 2.2, 0.7);
          c.fillRect(1.2, 0.4, 2.2, 0.7);
        } else {
          ell(c, -2.2, 0.4, 0.95, 1.25, "#2a2030");
          ell(c, 2.2, 0.4, 0.95, 1.25, "#2a2030");
        }
        ell(c, -3.8, 2.6, 1.1, 0.7, "rgba(230,90,90,0.4)");
        ell(c, 3.8, 2.6, 1.1, 0.7, "rgba(230,90,90,0.4)");
        c.strokeStyle = "#2a2030";
        c.lineWidth = 0.6;
        c.beginPath();
        c.arc(0, 2.2, 1.1, 0.2, Math.PI - 0.2);
        c.stroke();
      });
    }
    function mini(ctx, k, x, y, s, t, ph) {
      const blink = (t + ph * 977) % 4300 < 150;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      put(ctx, miniSprite(k, blink), 0, 0);
      ctx.restore();
    }
    // The stall keeper sways behind the counter; it hops and waves when a hero comes near (or
    // when fireworks go up).
    function stall(ctx, s, t, near, still) {
      const X = s.x * T;
      const Y = s.y * T;
      const k = s.kind;
      put(ctx, stallBack(k), X, Y);
      const hop = near && !still ? Math.abs(Math.sin(t / 210 + k)) * 2.2 : 0;
      const vx = X + 16 + (still ? 0 : Math.sin(t / 1700 + k * 2) * 2.4);
      const vy = Y + 14 - hop + (still ? 0 : Math.sin(t / 700 + k) * 0.5);
      if (near) {
        ctx.strokeStyle = MINI[k][1];
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(vx + 4, vy + 2);
        ctx.lineTo(vx + 8.4, vy - 2.4 + (still ? 0 : Math.sin(t / 160) * 1.8));
        ctx.stroke();
      }
      mini(ctx, k, vx, vy, 0.88, still ? 1000 : t, k);
      put(ctx, stallFront(k), X, Y);
      if (k === 4) {
        // Pinwheels turn in the wind.
        [6, 26].forEach(function (dx, i) {
          ctx.save();
          ctx.translate(X + dx, Y + 13);
          ctx.fillStyle = "#c9a56a";
          ctx.fillRect(-0.4, 0, 0.8, 6);
          ctx.rotate(still ? 0.4 : t / (700 + i * 160) + Math.sin(t / 1900) * 0.8);
          ["#ff8a5c", "#ffe08a", "#8ecbd8", "#f6b9c0"].forEach(function (c) {
            ctx.rotate(Math.PI / 2);
            poly(ctx, [[0, 0], [4.2, -0.4], [2.6, 2.6]], c);
          });
          ctx.restore();
        });
      }
      ctx.globalCompositeOperation = "lighter";
      drawGlow(ctx, CREAM, X + 16, Y + 12, 25, 0.24 + (still ? 0 : 0.03 * Math.sin(t / 600 + k * 2)));
      ctx.globalCompositeOperation = "source-over";
      if (k === 3 && !still) {
        // Steam off the hot plate.
        for (let i = 0; i < 3; i += 1) {
          const p = (t / 2600 + i / 3) % 1;
          drawGlow(ctx, "235,235,245", X + 24 + Math.sin(t / 600 + i * 2) * 2 + p * 3, Y + 13 - p * 20, 4 + p * 7, 0.22 * Math.sin(p * Math.PI));
        }
      }
    }

    // --- Little lives ---
    // Watchers behind the hedges: each comes up, looks about and ducks again on its own clock.
    const PEEK = [[9.4, 0.6, 0], [13.2, 0.55, 4], [0.5, 7.4, 3], [0.45, 9.6, 1], [12.6, 19.45, 5], [29.5, 13.4, 2], [16.4, 0.6, 1], [29.5, 6.6, 4]];
    function bushSprite(k) {
      return sprite("bush" + k, 34, 26, 17, 13, function (c) {
        bush(c, -5, 2, 9, 900 + k, false);
        bush(c, 6, 3, 9, 950 + k, false);
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = "rgba(10,18,38,0.56)";
        c.fillRect(-17, -13, 34, 26);
      });
    }
    function peekers(ctx, t, party, still) {
      PEEK.forEach(function (p, i) {
        const cyc = still ? 0.4 : ((t / 1000 + i * 5.3) % (13 + i)) / (13 + i);
        let up = Math.max(0, Math.min(1, Math.min(cyc, 0.72 - cyc) * 14));
        let hop = 0;
        if (party) {
          up = 1;
          hop = still ? 0 : Math.abs(Math.sin(t / 260 + i * 1.3)) * 4;
        }
        const X = p[0] * T;
        const Y = p[1] * T;
        if (up > 0) mini(ctx, p[2], X + (still ? 0 : Math.sin(t / 1500 + i) * 1.5), Y + 9 - up * 12 - hop, 0.95, still ? 1000 : t, i * 1.7);
        put(ctx, bushSprite(i % 3), X, Y + 8);
      });
    }
    // An old paper umbrella hops along by the back hedge on its one foot.
    function umbrella(ctx, t, still) {
      const span = 7;
      const p = still ? 0.3 : (t / 26000) % 2;
      const x = 8.6 + (p < 1 ? p : 2 - p) * span;
      const h = still ? 0 : Math.abs(Math.sin(t / 330)) * 7;
      const s = sprite("kasa", 26, 34, 13, 32, function (c) {
        c.strokeStyle = "#e8c9a0";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, -8);
        c.lineTo(0, -1);
        c.lineTo(3, -0.6);
        c.stroke();
        poly(c, [[0, -30], [11, -9], [5.5, -7.4], [0, -9], [-5.5, -7.4], [-11, -9]], "#b5413f");
        poly(c, [[0, -30], [3.6, -8.4], [0, -9], [-3.6, -8.4]], "#e4916a");
        c.fillStyle = "#e3b65a";
        c.fillRect(-0.8, -32, 1.6, 3);
        ell(c, 0, -17, 3.3, 3, "#fffaf0");
        ell(c, 0.6, -16.8, 1.4, 1.6, "#2a2030");
        c.strokeStyle = "#5c1a18";
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(0, -13.4, 2.2, 0.3, Math.PI - 0.3);
        c.stroke();
        poly(c, [[-0.4, -11.4], [1.8, -11.6], [1.2, -7.6]], "#ee7a86");
      });
      castShadow(ctx, x * T, 1.4 * T + 1, 12, 12, 0.6);
      put(ctx, s, x * T, 1.4 * T - h);
    }
    // Two shy blue flames over the west garden.
    function flames(ctx, t) {
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 2; i += 1) {
        const a = t / (5200 + i * 1300) + i * 2.6;
        const x = (4.6 + Math.sin(a) * 2.3) * T;
        const y = (7.9 + Math.sin(a * 2 + i) * 1 - i * 0.4) * T;
        drawGlow(ctx, "110,170,255", x, y, 20, 0.34);
        for (let j = 0; j < 4; j += 1) {
          const b = a - j * 0.05;
          drawGlow(ctx, j ? "120,180,255" : "225,240,255", (4.6 + Math.sin(b) * 2.3) * T, (7.9 + Math.sin(b * 2 + i) * 1 - i * 0.4) * T - j * 1.5, 7 - j * 1.3, 0.9 - j * 0.2);
        }
      }
      ctx.globalCompositeOperation = "source-over";
    }
    // The river: ripples, carp under the surface, and floating lanterns drifting down.
    function river(ctx, t, dim) {
      const X0 = RIVER.x * T;
      const W = RIVER.w * T;
      const Y0 = ZONES.bridge.y * T;
      const H = ZONES.bridge.h * T;
      ctx.save();
      ctx.beginPath();
      ctx.rect(X0 + 6, Y0, W - 12, PLANK_Y * T - 4 - Y0);
      ctx.rect(X0 + 6, (PLANK_Y + 1) * T + 4, W - 12, Y0 + H - (PLANK_Y + 1) * T - 4);
      ctx.clip();
      ctx.lineWidth = 1.3;
      for (let i = 0; i < 16; i += 1) {
        const y = Y0 + ((hash(i, 1, 90) * H + t / 90) % H);
        const x = X0 + 14 + hash(i, 2, 90) * (W - 50) + Math.sin(t / 1400 + i) * 4;
        const w = 12 + hash(i, 3, 90) * 16;
        ctx.strokeStyle = "rgba(170,215,240," + (0.13 + 0.09 * Math.sin(t / 900 + i * 1.7)) + ")";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + w / 2, y + 2.6, x + w, y);
        ctx.stroke();
      }
      ctx.globalAlpha = dim ? 0.35 : 0.75;
      for (let i = 0; i < 3; i += 1) {
        const a = t / (6400 + i * 900) + i * 2.1;
        const cx = X0 + W / 2 + Math.cos(a) * W * 0.33;
        const cy = Y0 + H * (i === 1 ? 0.24 : 0.78) + Math.sin(a * 2 + i) * H * 0.12;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.atan2(Math.cos(a * 2 + i) * H * 0.24, -Math.sin(a) * W * 0.33));
        const wag = Math.sin(t / 220 + i) * 1.8;
        const col = ["#f28a4a", "#f4ece0", "#e8b04a"][i];
        ell(ctx, 0, 0, 7, 2.8, col);
        poly(ctx, [[-6, 0], [-11, -2.8 + wag], [-11, 2.8 + wag]], col);
        ell(ctx, 1.5, -0.4, 2.3, 1.3, i === 1 ? "#d8483a" : "rgba(255,240,210,0.7)");
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 5; i += 1) {
        const y = Y0 - 14 + ((i / 5 * (H + 28) + t / 260) % (H + 28));
        const x = X0 + 24 + ((i * 47) % (W - 48)) + Math.sin(t / 2300 + i * 1.9) * 6;
        ctx.globalCompositeOperation = "lighter";
        drawGlow(ctx, WARM, x, y + 3, 24, dim ? 0.14 : 0.36);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = dim ? 0.45 : 1;
        put(ctx, sprite("float", 14, 16, 7, 8, function (c) {
          c.fillStyle = "#5a3424";
          c.fillRect(-6, 4, 12, 2.4);
          const g = c.createLinearGradient(0, -6, 0, 4);
          g.addColorStop(0, "#ffb55c");
          g.addColorStop(1, "#fff0b8");
          c.fillStyle = g;
          c.fillRect(-4.4, -6, 8.8, 10);
          c.strokeStyle = "rgba(110,50,20,0.6)";
          c.lineWidth = 0.8;
          c.strokeRect(-4.4, -6, 8.8, 10);
        }), x, y);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    // Fireflies over the gardens, sparks over the stalls and the shrine. Never inside a running arena.
    const FLIES = [];
    for (let i = 0; i < 34; i += 1) {
      const r = [[1.5, 5.6, 7, 5], [18, 11.5, 2, 7], [25.4, 11.5, 3.2, 7], [-3, 2, 3, 15], [30, 2, 3, 15], [9, 14.5, 3, 4.4], [8, 1, 9, 2]][i % 7];
      FLIES.push({ x: r[0] + hash(i, 1, 80) * r[2], y: r[1] + hash(i, 2, 80) * r[3], ph: hash(i, 3, 80) * 20 });
    }
    function specks(ctx, t, q, zone) {
      ctx.globalCompositeOperation = "lighter";
      const n = q > 1 ? FLIES.length : 16;
      for (let i = 0; i < n; i += 1) {
        const f = FLIES[i];
        const x = f.x + Math.sin(t / 2700 + f.ph) * 0.9 + Math.sin(t / 1100 + f.ph * 2) * 0.2;
        const y = f.y + Math.cos(t / 3100 + f.ph * 1.4) * 0.6;
        if (zone && inZone({ x: zone.x - 0.4, y: zone.y - 0.4, w: zone.w + 0.8, h: zone.h + 0.8 }, x, y)) continue;
        // A slow breath of light (over 3 s), never a blink.
        const a = Math.max(0, Math.sin(t / 1050 + f.ph * 3));
        drawGlow(ctx, "190,255,120", x * T, y * T, 9, a * 0.6);
        drawGlow(ctx, "245,255,205", x * T, y * T, 2.6, a);
      }
      for (let i = 0; i < (q > 1 ? 16 : 8); i += 1) {
        const s = i % 4 === 3 ? { x: 23.5, y: 4 } : STALLS[i % STALLS.length];
        const p = (t / (4200 + (i % 5) * 500) + hash(i, 4, 80)) % 1;
        const x = s.x + 0.5 + (hash(i, 5, 80) - 0.5) * 0.9 + Math.sin(t / 700 + i) * 0.12 * (1 + p);
        const y = s.y + 0.2 - p * 1.9;
        if (zone && inZone(zone, x, y)) continue;
        drawGlow(ctx, "255,176,90", x * T, y * T, 2.8, 0.95 * Math.sin(p * Math.PI));
      }
      ctx.globalCompositeOperation = "source-over";
    }

    // --- Fireworks (a corner game won) ---
    // Bursts bloom over the field in screen space, one at a time and slowly (at most three in two
    // seconds, each swelling over a third of a second): no flashes.
    const FW_COL = ["255,150,90", "255,215,120", "130,215,255", "250,140,190", "165,240,160", "200,165,255"];
    const FW_RISE = 750;
    const FW_LIFE = 2300;
    let bursts = [];
    let showAt = 0;
    let showEnd = 0;
    function burst(at, x, y, i) {
      return { at: at, x: x, y: y, c: i % FW_COL.length, kind: i % 3, r: 0.17 + hash(i, 1, 60) * 0.08, a: hash(i, 2, 60) * TAU };
    }
    function celebrate(t, n) {
      const seed = Math.floor(t) % 97;
      const xs = [0.14, 0.86, 0.3, 0.7, 0.08, 0.92, 0.22, 0.78];
      bursts = [];
      for (let i = 0; i < n; i += 1) {
        bursts.push(burst(t + i * 680, xs[i % 8] + (hash(i, seed, 61) - 0.5) * 0.08, (i % 3 === 2 ? 0.12 : 0.26) + hash(i, seed, 62) * 0.16, i + seed));
      }
      showAt = t;
      showEnd = t + n * 680 + FW_RISE + FW_LIFE;
    }
    function quiet() {
      bursts = [];
      showEnd = 0;
    }
    function party(t) { return t < showEnd; }
    function drawBurst(ctx, b, k, cw, ch, q) {
      const R = Math.min(cw * 0.55, ch * 0.75) * b.r * 1.8;
      const X = b.x * cw;
      const Y = b.y * ch;
      const out = 1 - Math.pow(1 - Math.min(1, k * 1.15), 3);
      const a = Math.min(1, k / 0.15) * Math.pow(1 - k, 1.3);
      drawGlow(ctx, FW_COL[b.c], X, Y, R * 2.8, a * 0.22);
      const rings = b.kind === 1 ? [[1, 26]] : b.kind === 2 ? [[1, 22], [0.55, 12]] : [[1, 24], [0.68, 16], [0.36, 9]];
      const tails = q > 1 ? 4 : 2;
      rings.forEach(function (r, ri) {
        const c = FW_COL[(b.c + ri * (b.kind === 2 ? 1 : 0)) % FW_COL.length];
        for (let i = 0; i < r[1]; i += 1) {
          const an = b.a + i / r[1] * TAU + ri * 0.2;
          for (let j = 0; j < tails; j += 1) {
            const o = out * (1 - j * 0.07);
            const d = R * r[0] * o;
            const fall = R * 0.5 * k * k * (b.kind === 1 ? 1.5 : 1);
            drawGlow(ctx, j ? c : "255,246,222", X + Math.cos(an) * d, Y + Math.sin(an) * d + fall, (j ? 6.5 - j * 0.8 : 5) * Math.max(0.75, R / 80), a * (j ? 0.75 - j * 0.14 : 1));
          }
        }
      });
    }
    function fireworks(ctx, t, cw, ch, q, still) {
      if (!party(t)) return;
      // The grounds dim slowly for the show, so the colours carry, and light up again after it.
      const dim = still ? 1 : Math.max(0, Math.min(1, (t - showAt) / 900, (showEnd - t) / 1500));
      ctx.fillStyle = "rgba(4,6,20," + (0.5 * dim).toFixed(3) + ")";
      ctx.fillRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = "lighter";
      if (still) {
        // Three painted blossoms, not moving.
        bursts.slice(0, 3).forEach(function (b) { drawBurst(ctx, b, 0.36, cw, ch, 2); });
      } else {
        bursts.forEach(function (b) {
          const e = t - b.at;
          if (e < 0 || e > FW_RISE + FW_LIFE) return;
          if (e < FW_RISE) {
            // The shell climbs.
            const p = e / FW_RISE;
            const o = 1 - (1 - p) * (1 - p);
            for (let j = 0; j < 5; j += 1) {
              drawGlow(ctx, "255,205,130", b.x * cw + Math.sin(p * 5 + b.a) * 2, ch * (1.02 - (1.02 - b.y) * Math.max(0, o - j * 0.03)), 4.5 - j * 0.6, (1 - p * 0.5) * (0.9 - j * 0.17));
            }
            return;
          }
          drawBurst(ctx, b, (e - FW_RISE) / FW_LIFE, cw, ch, q);
        });
      }
      ctx.globalCompositeOperation = "source-over";
    }

    return {
      ground: ground, pools: pools, strings: strings, mats: mats, river: river, peekers: peekers, umbrella: umbrella, flames: flames,
      specks: specks, tree: tree, stall: stall, TREES: TREES, STALLS: STALLS, castShadow: castShadow,
      lantern: function (ctx, X, Y, s, cream) {
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(s, s);
        put(ctx, lanternSprite(cream), 0, 0);
        ctx.restore();
      },
      celebrate: celebrate, quiet: quiet, party: party, fireworks: fireworks,
      // Leaving the grounds frees the big canvases (they are painted again on the way back in).
      free: function () { whole = null; view = null; quiet(); }
    };
  })();

  // --- Drawing ------------------------------------------------------------------------------
  // The festival keeper: a fox spirit in a white robe and a red-lined mask.
  function drawKeeper(ctx, X, Y) {
    drawPerson(ctx, X, Y, { body: "#f1ece0", pants: "#a8323a", belt: "#a8323a", skin: "#f7f3ea", face: -1 });
    ctx.fillStyle = "#f7f3ea";
    ctx.beginPath();
    ctx.moveTo(X - 5, Y - 2);
    ctx.lineTo(X - 3, Y - 9);
    ctx.lineTo(X - 0.5, Y - 3);
    ctx.moveTo(X + 5, Y - 2);
    ctx.lineTo(X + 3, Y - 9);
    ctx.lineTo(X + 0.5, Y - 3);
    ctx.fill();
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(X - 4, Y + 1);
    ctx.lineTo(X - 1.5, Y + 2);
    ctx.moveTo(X + 4, Y + 1);
    ctx.lineTo(X + 1.5, Y + 2);
    ctx.stroke();
  }
  // A small person in drawing units (feet at y + 18), facing opt.face.
  function drawPerson(ctx, sx, sy, opt) {
    const face = opt.face || 1;
    const y = sy + (opt.bob || 0);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 8, 3.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();
    ctx.save();
    ctx.translate(sx, y);
    ctx.scale(face, 1);
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    ctx.fillStyle = opt.pants || "#3a4a30";
    ctx.fillRect(-4.6, 13, 3.2, 6);
    ctx.fillRect(1.4, 13, 3.2, 6);
    ctx.fillStyle = opt.body || "#6a8a4a";
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(8.5, 15);
    ctx.lineTo(-8.5, 15);
    ctx.closePath();
    ctx.fill();
    if (opt.belt) {
      ctx.fillStyle = opt.belt;
      ctx.fillRect(-6.5, 11, 13, 2);
    }
    ctx.beginPath();
    ctx.arc(0, 1.4, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = opt.skin || "#f2d2b6";
    ctx.fill();
    if (opt.band) {
      ctx.fillStyle = opt.band;
      ctx.fillRect(-5.4, -1.6, 10.8, 2.2);
    }
    ctx.restore();
  }
  // A spirit: a soft glowing body with a little flame.
  function drawSpirit(ctx, sx, sy, look, face) {
    const bob = still ? 0 : Math.sin(now / 350 + sx * 0.1) * 1.5;
    ctx.globalCompositeOperation = "lighter";
    drawGlow(ctx, look.glow, sx, sy + 6 + bob, 24, 0.32);
    ctx.globalCompositeOperation = "source-over";
    drawPerson(ctx, sx, sy + bob, { body: look.body, pants: look.body, skin: "#f4f1e6", face: face, alpha: 0.92 });
  }
  function heroScreen(h) { return { x: h.px * T + T / 2, y: h.py * T + T / 2 - 10 }; }
  function drawHero(ctx, h) {
    const s = heroScreen(h);
    const moving = h.moveT > 0;
    const bob = moving ? Math.sin(now / 50) * 1.2 : 0;
    if (h.me) {
      ctx.strokeStyle = "rgba(255,230,140,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 18, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // (Not on Kana Floor: the shadow would lie across the next tile's kana.)
    if (!game || game.id !== "floor") SCENE.castShadow(ctx, s.x, s.y + 18, 13, 22, 0.75);
    ctx.save();
    if (h.stun > 0) ctx.globalAlpha = 0.45 + 0.3 * Math.sin(now / 60);
    if (h.bot) drawSpirit(ctx, s.x, s.y, BOT_LOOK[(h.ref - BOT_REF) % BOT_LOOK.length], h.f);
    else if (charOf(h) !== "hero") {
      chars().draw(ctx, charOf(h), s.x, s.y, {
        dir: h.f === -1 ? "left" : "right",
        pose: h.stun > 0 ? "hit" : moving ? "walk" : "idle",
        t: now / 1000,
        ring: h.me ? null : h.color
      });
    } else drawPerson(ctx, s.x, s.y, { body: h.color || PLAYER_COLORS[0], pants: "#2a2f3a", belt: "#f1ece0", band: "#f1ece0", face: h.f, bob: bob });
    ctx.restore();
    if (game && game.eng.drawOn) game.eng.drawOn(ctx, game, h, s);
  }
  // Names come after everything that stands on the field, so nothing covers them.
  function drawName(ctx, h) {
    const s = heroScreen(h);
    // Name under the feet (a game may hide it where names would pile up).
    if (game && game.eng.hideName && game.eng.hideName(game, h)) return;
    const fs = labelSize();
    ctx.font = "600 " + fs + "px \"DM Sans\", \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const label = heroName(h) + (h.me ? " (" + tx("you") + ")" : "");
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0,0,0,0.75)";
    ctx.strokeText(label, s.x, s.y + 21);
    ctx.fillStyle = h.me ? "#fde68a" : h.bot ? "#cfe8dc" : "#f1ece0";
    ctx.fillText(label, s.x, s.y + 21);
  }
  let scale = 1;
  // About 12 px on screen whatever the zoom (a little smaller when far out, so names don't pile up).
  function labelSize() { return Math.min(16, Math.max(3.5, 12 / scale)); }
  function drawMatSigns(ctx) {
    const fs = labelSize();
    ctx.font = "700 " + fs + "px \"DM Sans\", \"Noto Sans JP\", \"Noto Sans KR\", sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    GAME_IDS.forEach(function (id) {
      const m = ZONES[id].mat;
      const X = m.x * T + T / 2;
      const Y = m.y * T - 2;
      const s = tx(id);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.strokeText(s, X, Y);
      ctx.fillStyle = "#f1d48a";
      ctx.fillText(s, X, Y);
    });
  }
  // On the open field, tiles at least this big (css px) on screen.
  const FIELD_MIN_PX = 34;
  // --- Drawing quality ---
  // 2: everything; 1: fewer px and specks; 0: 1 px per css px, no moving light. It drops by itself
  // when frames stay slow, and goes back a step when dropping didn't help (a 30 Hz screen, or a
  // busy computer: then the drawing isn't what is slow).
  let quality = 2;
  const PERF = { n: 0, sum: 0, draw: 0, was: 0, from: 2, done: false, last: 0 };
  // Reduced motion, or the game's calm setting: the grounds hold still (heroes still walk).
  let still = false;
  function readStill() {
    let calm = false;
    try { calm = window.localStorage.getItem(CALM_KEY) === "1"; } catch (err) { /* ignore */ }
    still = calm || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function resetPerf() {
    PERF.n = 0;
    PERF.sum = 0;
    PERF.draw = 0;
  }
  // One animation frame took ms (screen to screen) and cost ms of drawing here.
  function measure(ms, cost) {
    if (PERF.done || ms > 400) return;
    PERF.n += 1;
    PERF.sum += ms;
    PERF.draw += cost;
    if (PERF.sum < 2500 || PERF.n < 20) return;
    const avg = PERF.sum / PERF.n;
    const busy = PERF.draw / PERF.n;
    resetPerf();
    if (PERF.was && avg > PERF.was * 0.88 && busy < 8) {
      // Dropping changed nothing: take the quality back and leave it.
      quality = PERF.from;
      PERF.done = true;
      return;
    }
    PERF.was = 0;
    if ((avg > 25 || busy > 11) && quality > 0) {
      PERF.was = avg;
      PERF.from = quality;
      quality -= 1;
    }
  }
  let vignette = null;
  function drawVignette(ctx, cw, ch) {
    if (!vignette) {
      vignette = newCanvas(128, 128);
      const c = vignette.getContext("2d");
      const v = c.createRadialGradient(64, 64, 40, 64, 64, 92);
      v.addColorStop(0, "rgba(5,5,18,0)");
      v.addColorStop(1, "rgba(5,5,18,0.6)");
      c.fillStyle = v;
      c.fillRect(0, 0, 128, 128);
    }
    ctx.drawImage(vignette, 0, 0, cw, ch);
  }
  function draw() {
    const cv = els.canvas;
    const dpr = Math.min([1, 1.5, 2][quality], window.devicePixelRatio || 1);
    const cw = cv.clientWidth;
    const ch = cv.clientHeight;
    if (!cw || !ch) return;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
    }
    const ctx = cv.getContext("2d", { alpha: false });
    // Camera: the whole field, or the arena of the game I play in (and a margin). Where the
    // whole field would make tiles too small to read (a small window, a phone), the camera keeps
    // tiles at FIELD_MIN_PX and follows my hero instead.
    let goal = { x: 0, y: 0, w: FW, h: FH };
    let free = false;
    if (!game && Math.min(cw / FW, ch / FH) < FIELD_MIN_PX) {
      const m = me();
      const vw = Math.min(FW, cw / FIELD_MIN_PX);
      const vh = Math.min(FH, ch / FIELD_MIN_PX);
      const fx = m ? m.px + 0.5 : FW / 2;
      const fy = m ? m.py + 0.5 : FH / 2;
      // Follow only along an axis the field doesn't fit; along the other, the whole field.
      goal = { x: vw >= FW ? 0 : fx - vw / 2, y: vh >= FH ? 0 : fy - vh / 2, w: vw, h: vh };
    }
    if (game) {
      const z = ZONES[game.id];
      goal = { x: z.x - 1, y: z.y - 1, w: z.w + 2, h: z.h + 2.6 };
      // A short stage (a phone, the keyboard up): little margin, so the arena itself is bigger.
      if (ch < 300) goal = { x: z.x - 0.5, y: z.y - 0.6, w: z.w + 1, h: z.h + 1.3 };
      // A game with a panel at the bottom asks for room under its arena.
      // (It may then run past the field's bottom edge: that strip is under the panel.)
      if (game.eng.view) free = !!game.eng.view(goal, cw, ch);
    }
    // Keep the view's shape close to the canvas (no stretched arenas on tall phones).
    const want = cw / ch;
    if (goal.w / goal.h < want) {
      const nw = goal.h * want;
      goal.x -= (nw - goal.w) / 2;
      goal.w = nw;
    } else {
      const nh = goal.w / want;
      goal.y -= (nh - goal.h) / 2;
      goal.h = nh;
    }
    // Stay over the field where it is big enough (an arena in a corner shows more field, not the dark).
    // Wider than the field: stay over the forest round it, or centre the whole.
    if (goal.w > FW) goal.x = goal.w < FW + 2 * MX ? Math.max(-MX, Math.min(FW + MX - goal.w, goal.x)) : (FW - goal.w) / 2;
    if (goal.w <= FW) goal.x = Math.max(0, Math.min(FW - goal.w, goal.x));
    if (goal.h <= FH && !free) goal.y = Math.max(0, Math.min(FH - goal.h, goal.y));
    // Glide to a new view (a game starting or ending); jump on the first frame.
    const k = camSnap ? 1 : Math.min(1, 0.12);
    camSnap = false;
    cam.x += (goal.x - cam.x) * k;
    cam.y += (goal.y - cam.y) * k;
    cam.w += (goal.w - cam.w) * k;
    cam.h += (goal.h - cam.h) * k;
    const settled = Math.abs(goal.x - cam.x) + Math.abs(goal.y - cam.y) + Math.abs(goal.w - cam.w) + Math.abs(goal.h - cam.h) < 0.02;
    if (settled) cam = { x: goal.x, y: goal.y, w: goal.w, h: goal.h };
    camMoving = !settled;
    scale = Math.min(cw / (cam.w * T), ch / (cam.h * T));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = "round";
    ctx.fillStyle = NIGHT;
    ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -cam.x * T * scale * dpr, -cam.y * T * scale * dpr);
    // The scene's own clock stands still with reduced motion or calm.
    const st = still ? 5000 : now;
    const zone = game ? ZONES[game.id] : null;
    const cheer = SCENE.party(now);
    SCENE.ground(ctx, cam, cv.width, cv.height, dpr * scale, settled);
    if (quality) SCENE.pools(ctx, st, quality > 1);
    SCENE.river(ctx, st, !!game && game.id === "bridge");
    SCENE.peekers(ctx, st, cheer, still);
    SCENE.umbrella(ctx, st, still);
    SCENE.flames(ctx, st);
    SCENE.strings(ctx, st, heroList());
    if (!game) SCENE.mats(ctx, st);
    drawKeeper(ctx, KEEPER.x * T + T / 2, KEEPER.y * T + 1);
    const mine = me();
    const stallNow = function (s) {
      const near = cheer || (!!mine && !game && Math.abs(mine.px - s.x) + Math.abs(mine.py - s.y) < 2.6);
      SCENE.stall(ctx, s, st, near, still);
    };
    if (zone) {
      // A game: the rest of the grounds (trees and stalls too) dims, so the arena stands out.
      SCENE.TREES.forEach(function (t) { SCENE.tree(ctx, t); });
      SCENE.STALLS.forEach(stallNow);
      ctx.fillStyle = "rgba(5,7,20,0.38)";
      ctx.beginPath();
      ctx.rect(cam.x * T - 9, cam.y * T - 9, cw / scale + 18, ch / scale + 18);
      ctx.rect(zone.x * T, zone.y * T, zone.w * T, zone.h * T);
      ctx.fill("evenodd");
    }
    if (game && game.eng.drawGround) game.eng.drawGround(ctx, game);
    // Things that stand up, back to front.
    const items = [];
    if (!zone) {
      SCENE.TREES.forEach(function (t) { items.push({ y: t.y, d: function () { SCENE.tree(ctx, t); } }); });
      SCENE.STALLS.forEach(function (s) { items.push({ y: s.y, d: stallNow.bind(null, s) }); });
    }
    heroList().forEach(function (h) { items.push({ y: h.py + 0.01, d: drawHero.bind(null, ctx, h) }); });
    if (game && game.eng.items) game.eng.items(ctx, game, items);
    items.sort(function (a, b) { return a.y - b.y; });
    items.forEach(function (it) { it.d(); });
    if (quality && !still) SCENE.specks(ctx, st, quality, zone);
    // Night: a soft vignette, under the words.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!game) drawVignette(ctx, cw, ch);
    SCENE.fireworks(ctx, now, cw, ch, quality, still);
    // A soft dark corner for the round and score lines (names, words and cards go over it).
    if (game) drawGlow(ctx, "5,7,20", 40, 30, 210, 0.95);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -cam.x * T * scale * dpr, -cam.y * T * scale * dpr);
    heroList().forEach(function (h) { drawName(ctx, h); });
    if (!game) drawMatSigns(ctx);
    if (game && game.eng.drawTop) game.eng.drawTop(ctx, game);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (game && game.eng.drawHud) game.eng.drawHud(ctx, game, cw, ch);
  }
  // Canvas pixel -> field tile.
  function tileAt(px, py) {
    const x = cam.x + px / (scale * T);
    const y = cam.y + py / (scale * T);
    return { x: Math.floor(x), y: Math.floor(y), fx: x, fy: y };
  }

  // --- Loop -----------------------------------------------------------------------------------
  function frame(ts) {
    raf = 0;
    if (!open) return;
    const gap = PERF.last ? ts - PERF.last : 0;
    PERF.last = ts;
    // Asked for first: an error in one picture must not be the last picture.
    raf = window.requestAnimationFrame(frame);
    step(ts);
    if (!open) return;
    // Nothing to see (scrolled away, or a hidden tab): the game runs on, nothing is drawn.
    // Nobody walking and no game: the lanterns and spirits are fine at half the frames.
    skipped = !skipped && gap < 24 && !busyScene();
    if (onScreen && !document.hidden && !skipped) {
      const t0 = performance.now();
      draw();
      measure(gap, performance.now() - t0);
    }
  }
  let skipped = false;
  let onScreen = true;
  function busyScene() {
    return !!game || camMoving || SCENE.party(now) || heroList().some(function (h) {
      return h.moveT > 0 || h.path.length > 0 || h.px !== h.x || h.py !== h.y;
    });
  }
  function step(ts) {
    const dt = lastTs ? Math.min(ts - lastTs < 400 ? 100 : 1100, ts - lastTs) : 16;
    lastTs = ts;
    now = ts;
    tick(dt);
  }
  // A tab in the background gets no animation frames: the game still ticks (about once a second,
  // as the browser allows), so a host who switches tabs doesn't freeze the round for everyone.
  let idleTimer = 0;
  function startIdleTimer() {
    clearInterval(idleTimer);
    idleTimer = setInterval(function () {
      if (!open) { clearInterval(idleTimer); return; }
      const t = performance.now();
      if (t - lastTs > 300) step(t);
    }, 250);
  }
  function tick(dt) {
    moveHeroes(dt);
    if (game) {
      game.t += dt;
      if (game.eng.tickAll) game.eng.tickAll(game, dt);
      // Any of these can end the game (game is null after).
      if (game && authority()) {
        if (game.eng.tick) game.eng.tick(game, dt);
        heroList().forEach(function (h) {
          if (h.bot && game && game.refs.indexOf(h.ref) >= 0 && game.eng.bot) game.eng.bot(game, h, dt);
        });
      }
    } else if (authority()) botsIdle(dt);
    sendBots(false);
    if (note && now > noteUntil) {
      note = "";
      renderStatus();
    }
  }

  // --- Page -------------------------------------------------------------------------------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function renderStatus() {
    if (!els) return;
    els.title.textContent = tx("title");
    let s;
    if (NET.rejoining()) s = tx("rejoining");
    else if (NET.state() === "connecting") s = tx("connecting");
    else if (NET.inRoom()) s = tx("inRoom", { code: NET.room().code, n: NET.room().players.length });
    else s = tx("solo");
    const bots = heroList().filter(function (h) { return h.bot; }).length;
    if (NET.inRoom() && bots) s += " · " + tx("spirits", { n: bots });
    els.status.textContent = s;
    // On a narrow screen the short how-to, so the field keeps its room.
    const narrow = els.card && els.card.clientWidth > 0 && els.card.clientWidth < 400;
    els.note.textContent = note || (game ? "" : tx(narrow ? "leadShort" : "lead"));
  }
  function renderButtons() {
    if (!els) return;
    els.close.textContent = tx("close");
    els.roomBtn.textContent = tx("room");
    els.roomBtn.hidden = !NET.available();
    els.roomBtn.setAttribute("aria-expanded", roomOpen ? "true" : "false");
    els.modeBtn.textContent = mode === "kanji" ? tx("kanji") : tx("kana");
    els.modeBtn.title = tx("modeTip");
    els.modeBtn.disabled = !!game || !authority();
    const m = me();
    const g = m && !game ? matAt(m.x, m.y) : "";
    els.start.hidden = !g || !authority();
    els.start.textContent = g ? tx("start") + ": " + tx(g) : tx("start");
    // Stop: alone, or the room's host (it ends the game for everyone, like the kana school rooms).
    els.stop.textContent = tx("stop");
    els.stop.hidden = !game || !authority();
    // (Small screens leave the status line out during a game.)
    els.card.classList.toggle("is-playing", !!game);
  }
  // The red tip by the typing box (one at a time; "" clears it).
  function showTip(text) {
    if (els && els.tip.textContent !== (text || "")) els.tip.textContent = text || "";
  }
  function renderInput() {
    if (!els) return;
    const typing = !!(game && game.eng.typing && game.eng.typing(game));
    els.inputRow.hidden = !typing;
    // What to type, in the page's language (it can change while the grounds are open).
    els.input.placeholder = tx("romaji");
    els.input.setAttribute("aria-label", tx("romaji"));
    if (!typing) {
      typer.reset();
      els.input.classList.remove("is-miss", "is-ready");
      showTip("");
    }
    else if (open) {
      try { els.input.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }
  function closeResults() {
    const r = results;
    results = null;
    renderResults();
    focusField();
    // On a phone the card covers most of the fireworks: a few more once it is closed.
    if (r && r.won && els.canvas.clientWidth < 560) SCENE.celebrate(now, 5);
  }
  function renderResults() {
    if (!els) return;
    els.results.hidden = !results;
    els.results.innerHTML = "";
    if (!results) return;
    els.results.appendChild(el("h3", "", tx(results.id) + " · " + tx("results")));
    if (results.stoppedBy) els.results.appendChild(el("p", "hell-fest-stopped", tx("stoppedBy", { name: results.stoppedBy })));
    const nameOf = function (ref) {
      const h = heroes[ref];
      const n = h ? heroName(h) : (results.names && results.names[ref]) || "?";
      return n + (ref === myRef ? " (" + tx("you") + ")" : "");
    };
    if (results.coop) {
      // Everyone shares one score: say it once, and who played.
      const top = results.list.length ? results.list[0].n : 0;
      els.results.appendChild(el("p", "hell-fest-team", tx("team", { n: top })));
      els.results.appendChild(el("p", "hell-fest-team-names", results.list.map(function (r) { return nameOf(r.ref); }).join(" · ")));
    } else {
      const ol = el("ol", "hell-fest-results-list");
      results.list.forEach(function (r) {
        const li = el("li", r.ref === myRef ? "is-me" : "");
        li.appendChild(el("span", "", nameOf(r.ref)));
        li.appendChild(el("b", "", String(r.n)));
        ol.appendChild(li);
      });
      els.results.appendChild(ol);
    }
    if (results.best) els.results.appendChild(el("p", "hell-fest-best", tx("best", { n: results.best })));
    const b = el("button", "quiz-btn primary", tx("again"));
    b.type = "button";
    b.addEventListener("click", closeResults);
    els.results.appendChild(b);
    setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }, 50);
  }
  function renderRoom() {
    if (!els) return;
    const box = els.room;
    box.hidden = !roomOpen;
    if (!roomOpen) return;
    box.innerHTML = "";
    box.appendChild(el("p", "hell-fest-room-lead", tx("roomLead")));
    const err = NET.error();
    if (err) box.appendChild(el("p", "hell-fest-room-err", tx("err" + err)));
    if (NET.state() === "off") {
      const nameIn = el("input", "hell-fest-field");
      nameIn.type = "text";
      nameIn.maxLength = 16;
      nameIn.value = myName();
      nameIn.setAttribute("aria-label", tx("name"));
      nameIn.placeholder = tx("name");
      const hostBtn = el("button", "quiz-btn primary", tx("host"));
      hostBtn.type = "button";
      const codeIn = el("input", "hell-fest-field is-code");
      codeIn.type = "text";
      codeIn.maxLength = 4;
      codeIn.setAttribute("aria-label", tx("code"));
      codeIn.placeholder = tx("code");
      codeIn.autocapitalize = "characters";
      codeIn.spellcheck = false;
      const joinBtn = el("button", "quiz-btn", tx("join"));
      joinBtn.type = "button";
      const keepName = function () {
        const s = store();
        const v = nameIn.value.trim().slice(0, 16);
        if (s && v && v !== s.n) {
          s.n = v;
          if (host && host.save) host.save();
        }
        if (heroes[myRef]) heroes[myRef].name = myName();
        return myName();
      };
      hostBtn.addEventListener("click", function () { if (game) return; NET.host(keepName()); });
      joinBtn.addEventListener("click", function () { if (game) return; NET.join(codeIn.value, keepName()); });
      codeIn.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          joinBtn.click();
        }
      });
      const row1 = el("div", "hell-fest-room-row");
      row1.appendChild(nameIn);
      row1.appendChild(hostBtn);
      const row2 = el("div", "hell-fest-room-row");
      row2.appendChild(codeIn);
      row2.appendChild(joinBtn);
      box.appendChild(row1);
      box.appendChild(row2);
    } else {
      const ul = el("ul", "hell-fest-room-list");
      NET.room().players.forEach(function (p) {
        const li = el("li", "", p.name + (p.id === NET.room().host ? " ★" : "") + (p.id === NET.room().you ? " (" + tx("you") + ")" : ""));
        li.style.color = PLAYER_COLORS[(p.slot | 0) % PLAYER_COLORS.length];
        ul.appendChild(li);
      });
      box.appendChild(ul);
      const lv = el("button", "quiz-btn", tx("leave"));
      lv.type = "button";
      lv.addEventListener("click", function () { NET.leave(); });
      box.appendChild(lv);
    }
  }
  function focusField() {
    if (!els) return;
    if (!els.inputRow.hidden) {
      try { els.input.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      return;
    }
    try { els.canvas.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }

  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function onKeyDown(e) {
    if (!open) return;
    const d = ARROWS[e.key];
    const inField = e.target === els.canvas || e.target === els.input || e.target === els.root || e.target === els.card;
    if (d && inField) {
      e.preventDefault();
      if (results) return;
      const m = me();
      if (!m) return;
      manualAt = now;
      if (!held || held[0] !== d[0] || held[1] !== d[1]) {
        held = d;
        heldAt = now;
        m.path = [];
        stepTo(m, m.x + d[0], m.y + d[1]);
      }
      return;
    }
    if (e.key === "Enter" && (e.target === els.canvas || e.target === els.root || e.target === els.card) && !results) {
      const m = me();
      const g = m && !game ? matAt(m.x, m.y) : "";
      if (g && authority()) {
        e.preventDefault();
        startGame(g);
      }
    }
  }
  function onKeyUp(e) {
    const d = ARROWS[e.key];
    if (d && held && held[0] === d[0] && held[1] === d[1]) held = null;
  }
  function onTap(e) {
    if (results) return;
    // Draw first, so the camera and scale match the canvas as it is shown now (it changes size
    // when the typing box or room panel opens, and a frame may not have run since).
    draw();
    const r = els.canvas.getBoundingClientRect();
    const t = tileAt((e.clientX - r.left) * (els.canvas.clientWidth / (r.width || 1)), (e.clientY - r.top) * (els.canvas.clientHeight / (r.height || 1)));
    const m = me();
    if (!m) return;
    if (game && game.eng.tap && game.eng.tap(game, t)) return;
    manualAt = now;
    walkTo(m, t.x, t.y);
    focusField();
  }

  function build() {
    const root = document.getElementById("overlay-fest");
    if (!root) return null;
    const card = root.querySelector(".hell-fest");
    const play = root.querySelector("#fest-play");
    const canvas = el("canvas", "hell-fest-canvas");
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "img");
    const inputRow = el("div", "hell-fest-type");
    const input = el("input", "hell-kana-input hell-fest-input");
    input.type = "text";
    input.autocomplete = "off";
    input.autocapitalize = "off";
    input.spellcheck = false;
    input.setAttribute("autocorrect", "off");
    input.lang = "en";
    input.maxLength = 40;
    input.setAttribute("aria-label", tx("romaji"));
    input.placeholder = tx("romaji");
    inputRow.appendChild(input);
    const tip = el("p", "hell-kg-trap hell-fest-trap");
    tip.setAttribute("aria-live", "polite");
    inputRow.appendChild(tip);
    inputRow.hidden = true;
    const results = el("div", "hell-fest-results");
    results.hidden = true;
    const wrap = el("div", "hell-fest-stage");
    wrap.appendChild(canvas);
    wrap.appendChild(results);
    play.appendChild(wrap);
    play.appendChild(inputRow);
    const roomBox = el("div", "hell-fest-room");
    roomBox.hidden = true;
    play.appendChild(roomBox);
    NET.configure(play.getAttribute("data-mp-url"));
    return {
      root: root, card: card, play: play, canvas: canvas, input: input, inputRow: inputRow, tip: tip, results: results, room: roomBox,
      title: root.querySelector("#fest-title"),
      status: root.querySelector("#fest-status"),
      note: root.querySelector("#fest-note"),
      roomBtn: root.querySelector("#btn-fest-room"),
      modeBtn: root.querySelector("#btn-fest-mode"),
      start: root.querySelector("#btn-fest-start"),
      close: root.querySelector("#btn-fest-close"),
      stop: stopBtn(root)
    };
  }

  // The Stop button (made here if the page has none), just before Back to town.
  function stopBtn(root) {
    let b = root.querySelector("#btn-fest-stop");
    if (b) return b;
    b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-btn";
    b.id = "btn-fest-stop";
    b.hidden = true;
    const close = root.querySelector("#btn-fest-close");
    if (close && close.parentNode) close.parentNode.insertBefore(b, close);
    return b;
  }
  function stopGame() {
    if (!game || !authority()) return;
    endGame(myRef);
  }
  function init(h) {
    host = h;
    els = build();
    if (!els) return;
    els.close.addEventListener("click", close);
    els.stop.addEventListener("click", function () {
      stopGame();
      focusField();
    });
    els.roomBtn.addEventListener("click", function () {
      roomOpen = !roomOpen;
      NET.clearError();
      renderRoom();
      renderButtons();
    });
    els.modeBtn.addEventListener("click", function () {
      if (game || !authority()) return;
      mode = mode === "kanji" ? "kana" : "kanji";
      if (NET.isHost()) emit("sync", [-1, mode === "kanji" ? 1 : 0, botCount()]);
      renderButtons();
      focusField();
    });
    els.start.addEventListener("click", function () {
      const m = me();
      const g = m ? matAt(m.x, m.y) : "";
      if (g) startGame(g);
      focusField();
    });
    els.canvas.addEventListener("pointerdown", onTap);
    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver(function (list) { onScreen = list[list.length - 1].isIntersecting; }).observe(els.canvas);
    }
    typer = makeTyper(els.input, {
      touch: function () { return !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches; },
      now: function () { return performance.now(); }
    });
    const onInput = function (e) {
      if (typer.read(e) && game && game.eng.type) {
        const g = game;
        if (!typer.unguess(function (v) { return !g.eng.fits || g.eng.fits(g, v); })) g.eng.type(g, typer.text());
      }
      // An input method may still have a word to say right after it ends one: the box waits for that.
      if (e) typer.settle();
      else setTimeout(typer.settle, 0);
    };
    els.input.addEventListener("input", onInput);
    els.input.addEventListener("compositionend", function () { onInput(null); });
    els.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && game && game.eng.enter) {
        e.preventDefault();
        game.eng.enter(game);
      }
    });
    els.root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (roomOpen) {
          roomOpen = false;
          renderRoom();
          renderButtons();
          focusField();
          return;
        }
        if (results) {
          closeResults();
          return;
        }
        // Alone, Escape stops the game; in a room the host's Escape ends it for everyone.
        if (game && authority()) {
          stopGame();
          return;
        }
        if (game) return;
        close();
        return;
      }
      onKeyDown(e);
    });
    els.root.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", function () { held = null; });
    NET.on({
      change: onNetChange,
      roster: onRoster,
      pos: onPos,
      ev: function (e, a) { onEv(e, a, false); },
      act: function (id, e, a) {
        if (!NET.isHost()) return;
        const ref = refOfId(id);
        if (ref >= 0) onAct(ref, e, numbers(a));
      }
    });
    window.addEventListener("rjca:langchange", function () {
      if (!open) return;
      renderStatus();
      renderButtons();
      renderRoom();
      renderResults();
    });
  }

  function show() {
    if (!els) return;
    open = true;
    if (!heroes[myRef]) {
      heroes = {};
      myRef = 0;
      heroes[0] = makeHero(0, myName(), ENTRY.x - 1, ENTRY.y);
      heroes[0].me = true;
      heroes[0].color = PLAYER_COLORS[0];
    }
    const m = me();
    m.name = NET.inRoom() ? m.name : myName();
    place(m, ENTRY.x - 1, ENTRY.y);
    if (authority()) syncBots(botCount());
    cam = { x: 0, y: 0, w: FW, h: FH };
    camSnap = true;
    readStill();
    quality = 2;
    resetPerf();
    PERF.was = 0;
    PERF.done = false;
    PERF.last = 0;
    SCENE.quiet();
    results = null;
    renderStatus();
    renderButtons();
    renderRoom();
    renderInput();
    renderResults();
    lastTs = 0;
    if (!raf) raf = window.requestAnimationFrame(frame);
    startIdleTimer();
    setTimeout(focusField, 30);
  }

  function close() {
    if (!open) return;
    open = false;
    held = null;
    if (game) {
      if (authority()) endGame();
      if (game && game.eng.stop) game.eng.stop(game);
      game = null;
    }
    results = null;
    roomOpen = false;
    NET.leave();
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    SCENE.free();
    if (host && host.onClose) host.onClose();
  }

  // Shared pieces the corner games use.
  const API = {
    T: T, FW: FW, ZONES: ZONES, RIVER: RIVER, PLANK_Y: PLANK_Y, BOT_REF: BOT_REF,
    tx: tx, lang: lang, langIdx: langIdx, KANA: KANA, KGAMES: KGAMES, rng: rng, shuffle: shuffle,
    heroes: function () { return heroes; },
    game: function () { return game; }, heroList: heroList, me: me, myRef: function () { return myRef; },
    authority: authority, emit: emit, act: act, say: say, endGame: endGame, place: place, walkTo: walkTo,
    spotNear: spotNear, canStand: canStand, inZone: inZone, now: function () { return now; },
    heroScreen: heroScreen, heroName: heroName, labelSize: labelSize,
    // Units for n css px on screen, and what the camera shows (in units).
    px: function (n) { return n / scale; },
    view: function () { return { x: cam.x * T, y: cam.y * T, w: cam.w * T, h: cam.h * T }; }, drawGlow: drawGlow,
    manualAt: function () { return held ? now : manualAt; },
    // The typing box (its looks), and the text typed in it: games read and change only the latter.
    input: function () { return els && els.input; }, tip: showTip,
    typed: function () { return typer ? typer.text() : ""; }, setTyped: function (v) { if (typer) typer.set(v || ""); },
    clamp: clamp,
    t: function (key, vars) { return host && host.t ? host.t(key, vars) : key; }, renderInput: renderInput, mode: function () { return mode; },
    sfx: function (k) { if (host && host.sfx && !(host.muted && host.muted())) host.sfx(k); },
    TX: TX
  };

  window.LANGUAGE_HELL_FESTIVAL = {
    NPC: NPC,
    init: init,
    open: show,
    close: close,
    isOpen: function () { return open; },
    // A corner game round or a room: the new-version banner waits (language-hell.js).
    playing: function () { return !!game; },
    inRoom: function () { return NET.state() !== "off"; },
    // Corner games register here (language-hell-festival.js only, for now).
    ENGINES: ENGINES,
    API: API,
    // The drawing quality now (2, 1, 0): play-tests.
    quality: function () { return quality; },
    // For the node check.
    FIELD: FIELD,
    FW: FW,
    FH: FH,
    canStand: canStand,
    pathTo: pathTo,
    matAt: matAt,
    cleanCode: NET.cleanCode,
    validCode: NET.validCode,
    makeTyper: makeTyper,
    // Play-tests point the grounds at a local relay (wrangler dev).
    configureRooms: NET.configure,
    net: NET
  };
})();
