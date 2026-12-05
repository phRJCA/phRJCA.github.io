// Language Hell party rooms: a tiny relay for the kana school's party games.
// One Durable Object per room code. Players connect with a WebSocket to /room/CODE?name=...&char=...&host=1
// (host=1 opens a new room; without it the room must already exist). The server only keeps the
// roster and relays a few small messages; every player runs the game in their own browser.
//
// Client -> server: { t: "pick", game, set }   host: the game picked in the menu and its kind ("kana" or "kanji"), shown to the others
//                   { t: "start", game, opts, order } host: everyone starts this game now
//                   { t: "lobby" }              host: everyone back to the room's menu
//                   { t: "score", n }           my live score
//                   { t: "done", n }            my final score
//                   { t: "char", c }            my play-as character changed (one of CHARS)
// Server -> client: { t: "roster", you, host, game, set, players: [{ id, name, n, done, char }] }
//                   { t: "start", game, opts, order, at } / { t: "lobby" }
//                   { t: "score", id, n } / { t: "done", id, n }
//                   { t: "error", code }        then the socket closes: "full", "taken", "missing", "bad"
//
// Lantern Festival rooms (connect with &fest=1; a festival page can't join a school room or back:
// error "kind"). Everyone's hero walks one shared field. Nothing free-form is relayed: tile
// positions, and event names from a fixed list with up to MAX_INTS small integers.
// Client -> server: { t: "p", x, y, f }          my hero's tile (0..FIELD_MAX) and facing (-1 or 1)
//                   { t: "ev", e, a }            host: a festival event (rounds, outcomes, the bots' tiles)
//                   { t: "act", e, a }           a guest's action for the host to judge (a tag, a hit)
// Server -> client: { t: "p", id, x, y, f } to the others; { t: "ev", e, a } to the others;
//                   { t: "act", id, e, a } to the host only. Rosters also carry each player's slot
//                   (0..7, kept while they stay) and fest: true.
// Positions and the bots' tiles have their own budget (MAX_POS_PER_SEC), apart from MAX_PER_SEC.
//
// Keep-alive: the page sends "ping" every 25 s and gets "pong" without waking the room. A player
// whose pings stop for STALE_MS (a dropped network the socket never reported) is closed by a sweep
// every SWEEP_MS, so the room moves on: when the host leaves, the player in the room longest is host.
// Pages that never ping (an older page) are never swept.

const MAX_PLAYERS = 8;
const MAX_MSG = 2048;
// Messages one socket may send per second (the page sends at most ~2 score updates a second);
// the rest are dropped, so one client can't flood the room or the account's request quota.
const MAX_PER_SEC = 10;
// Festival rooms: hero steps ("p") and the host's bot steps (ev "bot"). A hero moves tile by tile,
// at most ~7 steps a second, and the page sends a step only when the tile changes.
const MAX_POS_PER_SEC = 15;
const FIELD_MAX = 63;
const MAX_INTS = 48;
const FEST_EV = ["game", "round", "beat", "fall", "score", "end", "bot", "oni", "tag", "cards", "cross", "wave", "mob", "kill", "hp", "boss", "sync", "word", "miss"];
const FEST_ACT = ["tag", "hit", "word", "ready", "miss"];
const CODE_RE = /^[A-HJ-NP-Z2-9]{4}$/;
const STALE_MS = 70000;
const SWEEP_MS = 30000;
// Play-as characters (assets/js/language-hell-chars.js IDS); anything else is the hero.
const CHARS = ["hero", "wick", "brook", "bram", "vesper"];
function cleanChar(c) { return CHARS.indexOf(c) >= 0 ? c : "hero"; }
const GAMES = ["rain", "twins", "pairs", "tiles", "chain", "sort", "truth", "bingo", "pop", "gap", "search", "flash", "math", "odd", "sentence", "party"];

// Letters of any script (勇者, 민수, Zoë), digits, spaces, ' and -; 16 characters at most.
function cleanName(s) {
  const n = String(s || "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}' -]/gu, "").replace(/\s+/g, " ").trim();
  return Array.from(n).slice(0, 16).join("").trim() || "Player";
}

// Only the options the games read, with known values (nothing free-form is relayed).
function cleanOpts(o) {
  o = o && typeof o === "object" ? o : {};
  const pick = (v, list, d) => (list.indexOf(v) >= 0 ? v : d);
  return {
    script: pick(o.script, ["hira", "kata", "both"], "hira"),
    all: !!o.all,
    ear: false,
    mode: pick(o.mode, ["romaji", "kata", "kanji"], "romaji"),
    words: pick(o.words, ["kana", "kanji"], "kana"),
    twins: pick(o.twins, ["kana", "kanji"], "kana"),
    party: pick(o.party, ["kana", "kanji"], "kana")
  };
}

// Up to MAX_INTS integers, each within ±1e6.
function cleanInts(a) {
  return Array.isArray(a) ? a.slice(0, MAX_INTS).map((v) => Math.max(-1e6, Math.min(1e6, Math.floor(+v || 0)))) : [];
}
function cleanTile(v) {
  return Math.max(0, Math.min(FIELD_MAX, Math.floor(+v || 0)));
}

function cleanOrder(a) {
  return Array.isArray(a) ? a.filter((g) => GAMES.indexOf(g) >= 0 && g !== "party").slice(0, 8) : [];
}

export class Room {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    // Per-socket { at, n, p } for the rate limits (p: position messages). In memory only: it resets if the room hibernates.
    this.rate = new WeakMap();
    try { state.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong")); } catch (err) { /* older runtime */ }
  }

  // A player whose last ping is older than STALE_MS (players that never pinged count as alive).
  stale(ws) {
    let at = null;
    try { at = this.state.getWebSocketAutoResponseTimestamp(ws); } catch (err) { /* older runtime */ }
    return !!at && Date.now() - +at > STALE_MS;
  }

  async alarm() {
    const dead = this.players().filter((x) => this.stale(x.ws));
    dead.forEach((x) => {
      try { x.ws.serializeAttachment({}); } catch (err) { /* gone */ }
      try { x.ws.close(4001, "stale"); } catch (err) { /* gone */ }
    });
    if (this.players().length) {
      if (dead.length) await this.roster();
      await this.state.storage.setAlarm(Date.now() + SWEEP_MS);
    } else {
      await this.state.storage.deleteAlarm();
      await this.state.storage.deleteAll();
    }
  }

  // pos: a position message (its own budget).
  tooFast(ws, pos) {
    const now = Date.now();
    let r = this.rate.get(ws);
    if (!r || now - r.at >= 1000) {
      r = { at: now, n: 0, p: 0 };
      this.rate.set(ws, r);
    }
    if (pos) {
      r.p += 1;
      return r.p > MAX_POS_PER_SEC;
    }
    r.n += 1;
    return r.n > MAX_PER_SEC;
  }

  players() {
    return this.state.getWebSockets().map((ws) => ({ ws, p: ws.deserializeAttachment() || {} })).filter((x) => x.p.id);
  }

  hostId(list) {
    list = list || this.players();
    let best = null;
    list.forEach((x) => { if (!best || x.p.joined < best.p.joined) best = x; });
    return best ? best.p.id : "";
  }

  send(ws, msg) {
    try { ws.send(JSON.stringify(msg)); } catch (err) { /* closed */ }
  }

  broadcast(msg) {
    this.players().forEach((x) => this.send(x.ws, msg));
  }

  async roster() {
    const list = this.players();
    const host = this.hostId(list);
    const game = (await this.state.storage.get("game")) || "rain";
    const set = (await this.state.storage.get("set")) || "kana";
    const fest = (await this.state.storage.get("kind")) === "fest";
    const players = list.sort((a, b) => a.p.joined - b.p.joined).map((x) => ({ id: x.p.id, name: x.p.name, n: x.p.n | 0, done: !!x.p.done, slot: x.p.slot | 0, char: cleanChar(x.p.char) }));
    list.forEach((x) => this.send(x.ws, { t: "roster", you: x.p.id, host, game, set, players, fest }));
  }

  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    const url = new URL(req.url);
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    const list = this.players();
    const wantsHost = url.searchParams.get("host") === "1";
    const kind = url.searchParams.get("fest") === "1" ? "fest" : "school";
    let err = "";
    if (wantsHost && list.length) err = "taken";
    else if (!wantsHost && !list.length) err = "missing";
    else if (list.length >= MAX_PLAYERS) err = "full";
    else if (!wantsHost && ((await this.state.storage.get("kind")) || "school") !== kind) err = "kind";
    if (err) {
      server.accept();
      this.send(server, { t: "error", code: err });
      server.close(4000, err);
      return new Response(null, { status: 101, webSocket: client });
    }
    if (wantsHost) {
      await this.state.storage.put("game", "rain");
      await this.state.storage.put("set", "kana");
      await this.state.storage.put("kind", kind);
    }
    if (!(await this.state.storage.getAlarm())) await this.state.storage.setAlarm(Date.now() + SWEEP_MS);
    this.state.acceptWebSocket(server);
    // The lowest slot no one holds (a festival hero's colour and the number events use for them).
    const used = list.map((x) => x.p.slot | 0);
    let slot = 0;
    while (used.indexOf(slot) >= 0) slot += 1;
    server.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), name: cleanName(url.searchParams.get("name")), char: cleanChar(url.searchParams.get("char")), joined: Date.now(), n: 0, done: false, slot });
    await this.roster();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > MAX_MSG) return;
    // Position messages are cheap to spot before parsing: {"t":"p",... or {"t":"ev","e":"bot",...
    const pos = raw.startsWith('{"t":"p"') || raw.startsWith('{"t":"ev","e":"bot"');
    if (this.tooFast(ws, pos)) return;
    let m;
    try { m = JSON.parse(raw); } catch (err) { return; }
    if (!m || typeof m.t !== "string") return;
    // A position message must have come in on the position budget, and nothing else may.
    if ((m.t === "p" || (m.t === "ev" && m.e === "bot")) !== pos) return;
    const p = ws.deserializeAttachment() || {};
    if (!p.id) return;
    const isHost = this.hostId() === p.id;
    if (m.t === "p" || m.t === "ev" || m.t === "act") {
      if ((await this.state.storage.get("kind")) !== "fest") return;
      if (m.t === "p") {
        const out = { t: "p", id: p.id, x: cleanTile(m.x), y: cleanTile(m.y), f: m.f === -1 ? -1 : 1 };
        this.players().forEach((x) => { if (x.p.id !== p.id) this.send(x.ws, out); });
      } else if (m.t === "ev") {
        if (!isHost || FEST_EV.indexOf(m.e) < 0) return;
        const out = { t: "ev", e: m.e, a: cleanInts(m.a) };
        this.players().forEach((x) => { if (x.p.id !== p.id) this.send(x.ws, out); });
      } else {
        if (isHost || FEST_ACT.indexOf(m.e) < 0) return;
        const h = this.players().filter((x) => x.p.id === this.hostId())[0];
        if (h) this.send(h.ws, { t: "act", id: p.id, e: m.e, a: cleanInts(m.a) });
      }
      return;
    }
    if (m.t === "score" || m.t === "done") {
      const n = Math.max(0, Math.min(1e6, Math.floor(+m.n || 0)));
      p.n = n;
      if (m.t === "done") p.done = true;
      ws.serializeAttachment(p);
      this.broadcast({ t: m.t, id: p.id, n });
      return;
    }
    if (m.t === "char") {
      p.char = cleanChar(m.c);
      ws.serializeAttachment(p);
      await this.roster();
      return;
    }
    if (!isHost) return;
    if (m.t === "pick" && GAMES.indexOf(m.game) >= 0) {
      await this.state.storage.put("game", m.game);
      if (m.set === "kana" || m.set === "kanji") await this.state.storage.put("set", m.set);
      await this.roster();
    } else if (m.t === "start" && GAMES.indexOf(m.game) >= 0) {
      await this.state.storage.put("game", m.game);
      await this.state.storage.put("set", cleanOpts(m.opts).party);
      this.players().forEach((x) => { x.p.n = 0; x.p.done = false; x.ws.serializeAttachment(x.p); });
      await this.roster();
      this.broadcast({ t: "start", game: m.game, opts: cleanOpts(m.opts), order: cleanOrder(m.order), at: Date.now() });
    } else if (m.t === "lobby") {
      this.players().forEach((x) => { x.p.n = 0; x.p.done = false; x.ws.serializeAttachment(x.p); });
      this.broadcast({ t: "lobby" });
      await this.roster();
    }
  }

  async webSocketClose(ws) {
    try { ws.close(1000, "bye"); } catch (err) { /* already closed */ }
    try { ws.serializeAttachment({}); } catch (err) { /* gone */ }
    if (this.players().length) await this.roster();
    else {
      await this.state.storage.deleteAlarm();
      await this.state.storage.deleteAll();
    }
  }

  async webSocketError(ws) {
    await this.webSocketClose(ws);
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([A-Za-z0-9]+)$/);
    if (!m) return new Response("Language Hell rooms", { status: url.pathname === "/" ? 200 : 404 });
    const code = m[1].toUpperCase();
    if (!CODE_RE.test(code)) return new Response("Bad room code", { status: 400 });
    // Browsers only: a page on an allowed origin (the site, or a local preview).
    const origin = req.headers.get("Origin") || "";
    const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (allowed.length && allowed.indexOf(origin) < 0) return new Response("Origin not allowed", { status: 403 });
    const id = env.ROOMS.idFromName(code);
    return env.ROOMS.get(id).fetch(req);
  }
};
