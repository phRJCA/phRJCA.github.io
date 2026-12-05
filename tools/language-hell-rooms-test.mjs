// Party rooms relay check: run `npm run dev` in workers/language-hell-rooms first, then
// node tools/language-hell-rooms-test.mjs (it talks to ws://127.0.0.1:8787).
const U = "ws://127.0.0.1:8787/room/";
const H = { headers: { Origin: "http://127.0.0.1:4011" } };
function open(code, q) {
  return new Promise((res) => {
    const ws = new WebSocket(U + code + q, H);
    const box = { ws, msgs: [] };
    ws.onmessage = (e) => box.msgs.push(JSON.parse(e.data));
    ws.onopen = () => res(box);
    ws.onclose = (e) => { box.closed = e.code; res(box); };
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const code = process.argv[2] || "K" + "XYZ"[Math.floor(Math.random() * 3)] + "4P";
const miss = await open("ABCD", "?name=Sam"); await wait(300); console.log("join missing:", miss.msgs, miss.closed);
const a = await open(code, "?name=Ana<b>&host=1"); await wait(200);
const taken = await open(code, "?name=X&host=1"); await wait(300); console.log("host taken:", taken.msgs[0]);
const b = await open(code, "?name=Bo"); await wait(300);
console.log("roster b:", JSON.stringify(b.msgs.at(-1)));
b.ws.send(JSON.stringify({ t: "start", game: "rain" })); await wait(200);
console.log("non-host start ignored:", !a.msgs.some((m) => m.t === "start"));
a.ws.send(JSON.stringify({ t: "start", game: "party", opts: { script: "kata", all: 1, evil: "x" }, order: ["rain", "x", "tiles"] })); await wait(300);
console.log("start at b:", JSON.stringify(b.msgs.find((m) => m.t === "start")));
b.ws.send(JSON.stringify({ t: "score", n: 42 })); await wait(200);
console.log("score at a:", JSON.stringify(a.msgs.filter((m) => m.t === "score").at(-1)));
a.ws.close(); await wait(400);
console.log("after host left, roster b:", JSON.stringify(b.msgs.at(-1)));
// Play-as characters: &char= on join, { t: "char" } to change; unknown ids read as the hero.
const ch = await open(code, "?name=Cy&char=wick"); await wait(300);
console.log("char on join:", JSON.stringify(ch.msgs.at(-1).players.map((p) => [p.name, p.char])));
ch.ws.send(JSON.stringify({ t: "char", c: "vesper" })); await wait(200);
ch.ws.send(JSON.stringify({ t: "char", c: "<b>" })); await wait(200);
console.log("char changes at b (vesper, then hero):", JSON.stringify(b.msgs.filter((m) => m.t === "roster").slice(-2).map((m) => m.players.map((p) => p.char))));
ch.ws.close(); await wait(200);
b.ws.close(); await wait(200);
const bad = await fetch("http://127.0.0.1:8787/room/IIII"); console.log("bad code:", bad.status);
