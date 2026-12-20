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
    { name: ["Hotaru", "ほたる", "호타루"], body: "#9fd8c8", glow: "#d9ff8a" },
    { name: ["Kodama", "こだま", "코다마"], body: "#d8e4c8", glow: "#f2f7e6" },
    { name: ["Tanuki", "たぬき", "타누키"], body: "#a08060", glow: "#ffd9a0" },
    { name: ["Kappa", "かっぱ", "갓파"], body: "#7fae7a", glow: "#bfe8ff" }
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
  let roomOpen = false;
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
  function onEv(e, a, local) {
    if (e === "bot") {
      if (local) return;
      for (let i = 0; i + 3 < a.length; i += 4) {
        const ref = a[i];
        if (ref < BOT_REF || ref >= BOT_REF + 4) continue;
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
      game = { id: id, seed: a[2], refs: a.slice(3), scores: {}, t: 0, eng: ENGINES[id], st: {}, names: {} };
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
        else list.push({ ref: a[i], n: a[i + 1] });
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
    if (game.eng.stop) game.eng.stop(game);
    game = null;
    list.sort(function (a, b) { return b.n - a.n; });
    const mine = list.filter(function (r) { return r.ref === myRef; })[0];
    const s = store();
    let best = 0;
    if (s && mine) {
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
    if (ref === myRef) return;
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

  // --- Drawing ------------------------------------------------------------------------------
  const KIND_COLOR = {
    g: "#1f2d24", p: "#4a4136", h: "#13201a", s: "#6e4a2c", c: "#4c4743", r: "#3a2c24", w: "#173a5c",
    b: "#a8323a", k: "#5d5a55", t: "#1f2d24", l: "#1f2d24", m: "#4a4136", e: "#4a4136"
  };
  function drawTile(ctx, x, y, k) {
    const X = x * T;
    const Y = y * T;
    ctx.fillStyle = KIND_COLOR[k] || "#1f2d24";
    ctx.fillRect(X, Y, T + 0.5, T + 0.5);
    if (k === "g" || k === "t" || k === "l") {
      // A few blades of grass.
      if ((x * 7 + y * 13) % 5 === 0) {
        ctx.fillStyle = "#2a3d30";
        ctx.fillRect(X + 8, Y + 18, 2, 5);
        ctx.fillRect(X + 12, Y + 16, 2, 7);
      }
    } else if (k === "p" || k === "m" || k === "e") {
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(X + 2, Y + 2, T - 4, T - 4);
    } else if (k === "s") {
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X, Y + T / 2);
      ctx.lineTo(X + T, Y + T / 2);
      ctx.stroke();
      ctx.strokeRect(X + 1, Y + 1, T - 2, T - 2);
    } else if (k === "c") {
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.strokeRect(X + 1, Y + 1, T - 2, T - 2);
    } else if (k === "w") {
      const wv = Math.sin(now / 600 + x * 0.9 + y * 0.5);
      ctx.fillStyle = "rgba(160,200,255," + (0.08 + 0.06 * wv) + ")";
      ctx.fillRect(X + 4, Y + 10 + wv * 3, T - 10, 2);
    } else if (k === "b") {
      ctx.fillStyle = "#7a1f26";
      ctx.fillRect(X, Y, T, 3);
      ctx.fillRect(X, Y + T - 3, T, 3);
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.strokeRect(X + 1, Y + 1, T - 2, T - 2);
    } else if (k === "h") {
      ctx.fillStyle = "#1a2a20";
      ctx.beginPath();
      ctx.arc(X + T / 2, Y + T / 2, T / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (k === "k") {
      ctx.fillStyle = "#1f2d24";
      ctx.fillRect(X, Y, T, T);
      ctx.fillStyle = "#6e6a63";
      ctx.beginPath();
      ctx.ellipse(X + T / 2, Y + T / 2 + 3, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8a857c";
      ctx.beginPath();
      ctx.ellipse(X + T / 2 - 3, Y + T / 2, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (k === "m") {
      ctx.fillStyle = "#a8323a";
      ctx.fillRect(X + 4, Y + 4, T - 8, T - 8);
      ctx.strokeStyle = "#f1d48a";
      ctx.lineWidth = 2;
      ctx.strokeRect(X + 6, Y + 6, T - 12, T - 12);
    }
    if (k === "e") {
      ctx.fillStyle = "rgba(255,210,120,0.25)";
      ctx.fillRect(X, Y, T, T);
    }
  }
  function drawTree(ctx, x, y) {
    const X = x * T + T / 2;
    const Y = y * T + T / 2;
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(X, Y + 10, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4a3020";
    ctx.fillRect(X - 3, Y - 2, 6, 13);
    ctx.fillStyle = "#1e3b2a";
    ctx.beginPath();
    ctx.arc(X, Y - 10, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#28503a";
    ctx.beginPath();
    ctx.arc(X - 4, Y - 14, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawStall(ctx, x, y) {
    const X = x * T;
    const Y = y * T;
    ctx.fillStyle = "#5c3a22";
    ctx.fillRect(X + 3, Y + 12, T - 6, T - 14);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i % 2 ? "#f1ece0" : "#a8323a";
      ctx.fillRect(X + i * (T / 4), Y + 2, T / 4 + 0.5, 11);
    }
    ctx.fillStyle = "rgba(255,200,120,0.5)";
    ctx.fillRect(X + 6, Y + 16, T - 12, 4);
  }
  function drawLantern(ctx, X, Y, r, c) {
    const fl = 0.85 + 0.15 * Math.sin(now / 300 + X * 0.07);
    const g = ctx.createRadialGradient(X, Y, 1, X, Y, r * 3.2);
    g.addColorStop(0, "rgba(255,170,80," + (0.35 * fl) + ")");
    g.addColorStop(1, "rgba(255,170,80,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(X, Y, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c || "#d9442e";
    ctx.beginPath();
    ctx.ellipse(X, Y, r * 0.8, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,230,160," + (0.55 * fl) + ")";
    ctx.beginPath();
    ctx.ellipse(X, Y, r * 0.45, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1a10";
    ctx.fillRect(X - r * 0.5, Y - r - 1.5, r, 2);
    ctx.fillRect(X - r * 0.5, Y + r - 0.5, r, 2);
  }
  // Strings of lanterns over the paths, and the shrine.
  function drawDecor(ctx) {
    const strings = [[9, 8.6, 29, 8.6], [10, 5.6, 18, 5.6], [9, 11.1, 15, 11.1]];
    strings.forEach(function (s) {
      ctx.strokeStyle = "rgba(30,20,10,0.8)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(s[0] * T, s[1] * T);
      const n = Math.round(s[2] - s[0]);
      for (let i = 1; i <= n; i += 1) ctx.quadraticCurveTo((s[0] + i - 0.5) * T, s[1] * T + 6, (s[0] + i) * T, s[1] * T);
      ctx.stroke();
      for (let i = 0; i < n; i += 1) drawLantern(ctx, (s[0] + i + 0.5) * T, s[1] * T + 9, 5, i % 3 === 2 ? "#e8d8b0" : "#d9442e");
    });
    // The shrine (Siege's heart).
    const X = 23 * T;
    const Y = 4 * T;
    ctx.fillStyle = "#5c2a1e";
    ctx.fillRect(X + 4, Y + 10, 2 * T - 8, 2 * T - 12);
    ctx.fillStyle = "#2a1c18";
    ctx.beginPath();
    ctx.moveTo(X - 6, Y + 14);
    ctx.lineTo(X + T, Y - 6);
    ctx.lineTo(X + 2 * T + 6, Y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f1d48a";
    ctx.fillRect(X + T - 6, Y + 28, 12, 14);
    drawLantern(ctx, X + 8, Y + 22, 5);
    drawLantern(ctx, X + 2 * T - 8, Y + 22, 5);
    // The gate home (east): a small torii.
    drawTorii(ctx, (FW - 1) * T + T / 2, 9 * T, 11 * T);
    // The keeper's stand.
    const kx = KEEPER.x * T;
    const ky = KEEPER.y * T;
    ctx.fillStyle = "#7a1f26";
    ctx.fillRect(kx + 2, ky + 14, T - 4, T - 14);
    drawKeeper(ctx, kx + T / 2, ky + 4);
  }
  // A torii seen from above: two posts across the road and the beam between them.
  function drawTorii(ctx, X, Y0, Y1) {
    ctx.fillStyle = "#7a1f1a";
    ctx.fillRect(X - 3, Y0 - 6, 6, Y1 - Y0 + 12);
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(X - 5, Y0 - 9, 10, Y1 - Y0 + 18);
    ctx.fillStyle = "#2a1a14";
    ctx.beginPath();
    ctx.arc(X, Y0, 5, 0, Math.PI * 2);
    ctx.arc(X, Y1, 5, 0, Math.PI * 2);
    ctx.fill();
  }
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
    const bob = Math.sin(now / 350 + sx * 0.1) * 1.5;
    const g = ctx.createRadialGradient(sx, sy + 6 + bob, 1, sx, sy + 6 + bob, 18);
    g.addColorStop(0, look.glow + "88");
    g.addColorStop(1, look.glow + "00");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy + 6 + bob, 18, 0, Math.PI * 2);
    ctx.fill();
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
  function draw() {
    const cv = els.canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = cv.clientWidth;
    const ch = cv.clientHeight;
    if (!cw || !ch) return;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
    }
    const ctx = cv.getContext("2d");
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
    if (goal.w <= FW) goal.x = Math.max(0, Math.min(FW - goal.w, goal.x));
    if (goal.h <= FH && !free) goal.y = Math.max(0, Math.min(FH - goal.h, goal.y));
    // Glide to a new view (a game starting or ending); jump on the first frame.
    const k = camSnap ? 1 : Math.min(1, 0.12);
    camSnap = false;
    cam.x += (goal.x - cam.x) * k;
    cam.y += (goal.y - cam.y) * k;
    cam.w += (goal.w - cam.w) * k;
    cam.h += (goal.h - cam.h) * k;
    scale = Math.min(cw / (cam.w * T), ch / (cam.h * T));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b0d14";
    ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -cam.x * T * scale * dpr, -cam.y * T * scale * dpr);
    for (let y = 0; y < FH; y += 1) for (let x = 0; x < FW; x += 1) drawTile(ctx, x, y, FIELD[y][x]);
    if (game && game.eng.drawGround) game.eng.drawGround(ctx, game);
    // Things that stand up, back to front.
    const items = [];
    for (let y = 0; y < FH; y += 1) {
      for (let x = 0; x < FW; x += 1) {
        const kd = FIELD[y][x];
        if (kd === "t") items.push({ y: y, d: drawTree.bind(null, ctx, x, y) });
        else if (kd === "l") items.push({ y: y, d: drawStall.bind(null, ctx, x, y) });
      }
    }
    heroList().forEach(function (h) { items.push({ y: h.py + 0.01, d: drawHero.bind(null, ctx, h) }); });
    if (game && game.eng.items) game.eng.items(ctx, game, items);
    drawDecor(ctx);
    items.sort(function (a, b) { return a.y - b.y; });
    items.forEach(function (it) { it.d(); });
    if (!game) drawMatSigns(ctx);
    if (game && game.eng.drawTop) game.eng.drawTop(ctx, game);
    // Night: a soft vignette.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const v = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
    v.addColorStop(0, "rgba(5,5,15,0)");
    v.addColorStop(1, "rgba(5,5,15,0.55)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, cw, ch);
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
    step(ts);
    draw();
    raf = window.requestAnimationFrame(frame);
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
  }
  function renderInput() {
    if (!els) return;
    const typing = !!(game && game.eng.typing && game.eng.typing(game));
    els.inputRow.hidden = !typing;
    // What to type, in the page's language (it can change while the grounds are open).
    els.input.placeholder = tx("romaji");
    els.input.setAttribute("aria-label", tx("romaji"));
    if (!typing) els.input.value = "";
    else if (open) {
      try { els.input.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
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
    b.addEventListener("click", function () {
      results = null;
      renderResults();
      focusField();
    });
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
      root: root, card: card, play: play, canvas: canvas, input: input, inputRow: inputRow, results: results, room: roomBox,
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
    els.input.addEventListener("input", function () {
      if (game && game.eng.type) game.eng.type(game, els.input.value);
    });
    els.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && game && game.eng.enter) {
        e.preventDefault();
        game.eng.enter(game, els.input.value);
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
          results = null;
          renderResults();
          focusField();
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
        if (ref >= 0) onAct(ref, e, a);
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
    heroScreen: heroScreen, heroName: heroName, labelSize: labelSize, drawLantern: drawLantern,
    manualAt: function () { return held ? now : manualAt; },
    input: function () { return els && els.input; }, renderInput: renderInput, mode: function () { return mode; },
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
    // For the node check.
    FIELD: FIELD,
    FW: FW,
    FH: FH,
    canStand: canStand,
    pathTo: pathTo,
    matAt: matAt,
    cleanCode: NET.cleanCode,
    validCode: NET.validCode,
    // Play-tests point the grounds at a local relay (wrangler dev).
    configureRooms: NET.configure,
    net: NET
  };
})();
