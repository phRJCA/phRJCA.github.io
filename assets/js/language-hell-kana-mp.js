// Language Hell kana school: party rooms for the Games tab (play the party games with friends).
// A player hosts a room and gets a four-letter code; friends on the same site type the code to
// join. The host picks a game and starts it for everyone; each player plays it on their own screen
// and the room shows everyone's live score, then the final scores. The relay is a small Cloudflare
// Worker (workers/language-hell-rooms); its address is the games panel's data-mp-url. With no
// address the Games tab shows no rooms at all.
(function () {

  // Codes skip look-alikes (I/1, O/0).
  const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const SCORE_MS = 500;

  let url = "";
  let ws = null;
  let state = "off"; // off | connecting | in
  let room = { code: "", you: "", host: "", game: "rain", players: [] };
  let error = "";
  let handlers = null;
  let lastSent = -1;
  let scoreTimer = 0;
  let pendingScore = -1;
  let wantHost = false;
  let tries = 0;

  function configure(u) {
    url = String(u || "").replace(/\/+$/, "");
  }
  function available() { return !!url && typeof WebSocket !== "undefined"; }

  function newCode() {
    let s = "";
    const r = new Uint32Array(4);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(r);
    else for (let i = 0; i < 4; i += 1) r[i] = Math.floor(Math.random() * 1e9);
    for (let i = 0; i < 4; i += 1) s += ALPHABET.charAt(r[i] % ALPHABET.length);
    return s;
  }
  function cleanCode(c) {
    return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function validCode(c) { return /^[A-HJ-NP-Z2-9]{4}$/.test(c); }

  function notify(kind, msg) {
    if (handlers && handlers[kind]) handlers[kind](msg);
  }

  function connect(code, name, asHost) {
    leave(true);
    error = "";
    wantHost = asHost;
    room = { code: code, you: "", host: "", game: "rain", players: [] };
    state = "connecting";
    notify("change");
    let sock;
    try {
      sock = new WebSocket(url + "/room/" + code + "?name=" + encodeURIComponent(name || "") + (asHost ? "&host=1" : ""));
    } catch (err) {
      state = "off";
      error = "net";
      notify("change");
      return;
    }
    ws = sock;
    sock.onmessage = function (e) {
      if (sock !== ws) return;
      let m;
      try { m = JSON.parse(e.data); } catch (err) { return; }
      if (!m || typeof m.t !== "string") return;
      if (m.t === "error") {
        // A new room's code was taken: try another one (a few times).
        if (m.code === "taken" && wantHost && tries < 4) {
          tries += 1;
          ws = null;
          connect(newCode(), name, true);
          return;
        }
        error = m.code;
        return;
      }
      if (m.t === "roster") {
        tries = 0;
        state = "in";
        room.you = m.you;
        room.host = m.host;
        room.game = m.game;
        room.players = Array.isArray(m.players) ? m.players : [];
        notify("change");
      } else if (m.t === "score" || m.t === "done") {
        room.players.forEach(function (p) {
          if (p.id !== m.id) return;
          p.n = m.n;
          if (m.t === "done") p.done = true;
        });
        notify("scores");
      } else if (m.t === "start") {
        lastSent = -1;
        room.game = m.game;
        room.players.forEach(function (p) { p.n = 0; p.done = false; });
        notify("start", m);
      } else if (m.t === "lobby") {
        notify("lobby");
      }
    };
    sock.onerror = function () {
      if (sock !== ws) return;
      if (!error) error = state === "in" ? "closed" : "net";
    };
    sock.onclose = function () {
      if (sock !== ws) return;
      ws = null;
      if (!error) error = state === "in" ? "closed" : "net";
      state = "off";
      clearTimeout(scoreTimer);
      // A round in play goes on (offline); the room view says the room was lost.
      notify("change");
    };
  }

  function host(name) {
    tries = 0;
    connect(newCode(), name, true);
  }
  function join(code, name) {
    const c = cleanCode(code);
    if (!validCode(c)) {
      error = "bad";
      notify("change");
      return;
    }
    connect(c, name, false);
  }
  // quiet: no change notice (connect() sends its own).
  function leave(quiet) {
    clearTimeout(scoreTimer);
    if (ws) {
      const s = ws;
      ws = null;
      try { s.close(1000, "leave"); } catch (err) { /* already closed */ }
    }
    if (state !== "off") {
      state = "off";
      room = { code: "", you: "", host: "", game: "rain", players: [] };
      if (!quiet) notify("change");
    }
  }

  function send(m) {
    if (ws && state === "in") {
      try { ws.send(JSON.stringify(m)); } catch (err) { /* closing */ }
    }
  }

  // Live score: at most one message per SCORE_MS, and only when it changed.
  function score(n) {
    n = n | 0;
    if (n === lastSent) return;
    pendingScore = n;
    if (scoreTimer) return;
    scoreTimer = setTimeout(function () {
      scoreTimer = 0;
      if (pendingScore !== lastSent) {
        lastSent = pendingScore;
        send({ t: "score", n: pendingScore });
      }
    }, SCORE_MS);
  }
  function done(n) {
    clearTimeout(scoreTimer);
    scoreTimer = 0;
    lastSent = n | 0;
    send({ t: "done", n: n | 0 });
  }

  function isHost() { return state === "in" && room.you && room.you === room.host; }
  function hostName() {
    const p = room.players.filter(function (x) { return x.id === room.host; })[0];
    return p ? p.name : "";
  }

  window.addEventListener("pagehide", function () { leave(true); });

  window.LANGUAGE_HELL_KANA_MP = {
    configure: configure,
    available: available,
    on: function (h) { handlers = h; },
    host: host,
    join: join,
    leave: function () { error = ""; leave(false); },
    state: function () { return state; },
    inRoom: function () { return state === "in"; },
    isHost: isHost,
    hostName: hostName,
    room: function () { return room; },
    error: function () { return error; },
    clearError: function () { error = ""; },
    pick: function (game) { if (isHost()) send({ t: "pick", game: game }); },
    start: function (game, opts, order) { if (isHost()) send({ t: "start", game: game, opts: opts, order: order || [] }); },
    lobby: function () { if (isHost()) send({ t: "lobby" }); },
    score: score,
    done: done,
    // For the node check.
    cleanCode: cleanCode,
    validCode: validCode,
    newCode: newCode
  };
})();
