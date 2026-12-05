// Party rooms relay check: run `npm run dev` in workers/language-hell-rooms first, then
// node tools/language-hell-rooms-test.mjs (it talks to ws://127.0.0.1:8787; ROOMS_PORT=8799 for another port).
const PORT = process.env.ROOMS_PORT || "8787";
const U = "ws://127.0.0.1:" + PORT + "/room/";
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
const bad = await fetch("http://127.0.0.1:" + PORT + "/room/IIII"); console.log("bad code:", bad.status);

// Lantern Festival rooms (&fest=1): steps, host events, guest actions, kinds kept apart.
{
  const fc = "F" + "XYZ"[Math.floor(Math.random() * 3)] + "7Q";
  const h = await open(fc, "?fest=1&name=Hana&host=1"); await wait(200);
  const g = await open(fc, "?fest=1&name=Gus"); await wait(300);
  const school = await open(fc, "?name=Sam"); await wait(300);
  console.log("school page into a festival room:", school.msgs[0], school.closed);
  const r = g.msgs.filter((m) => m.t === "roster").at(-1);
  console.log("fest roster:", r.fest, r.players.map((p) => p.name + "@" + p.slot).join(" "));
  g.ws.send(JSON.stringify({ t: "p", x: 99, y: -3, f: 7, extra: "x" })); await wait(200);
  console.log("step at host:", JSON.stringify(h.msgs.filter((m) => m.t === "p").at(-1)));
  console.log("step not echoed:", !g.msgs.some((m) => m.t === "p"));
  h.ws.send(JSON.stringify({ t: "ev", e: "round", a: [1, "2", 3.7, 5e9, { x: 1 }] })); await wait(200);
  console.log("host event at guest:", JSON.stringify(g.msgs.filter((m) => m.t === "ev").at(-1)));
  h.ws.send(JSON.stringify({ t: "ev", e: "evil", a: [1] }));
  g.ws.send(JSON.stringify({ t: "ev", e: "end", a: [1] })); await wait(200);
  console.log("unknown or guest events dropped:", g.msgs.filter((m) => m.t === "ev").length === 1 && !h.msgs.some((m) => m.t === "ev"));
  g.ws.send(JSON.stringify({ t: "act", e: "tag", a: [4] })); await wait(200);
  console.log("guest action at host:", JSON.stringify(h.msgs.filter((m) => m.t === "act").at(-1)));
  // Budgets: 30 steps in a burst pass at most 15; 20 events at most 10; a step can't ride the event budget.
  const before = h.msgs.filter((m) => m.t === "p").length;
  for (let i = 0; i < 30; i += 1) g.ws.send(JSON.stringify({ t: "p", x: i, y: 1, f: 1 }));
  await wait(400);
  console.log("steps through in a burst (<= 15):", h.msgs.filter((m) => m.t === "p").length - before);
  const evBefore = g.msgs.filter((m) => m.t === "ev").length;
  for (let i = 0; i < 20; i += 1) h.ws.send(JSON.stringify({ t: "ev", e: "score", a: [i] }));
  await wait(400);
  console.log("events through in a burst (<= 10):", g.msgs.filter((m) => m.t === "ev").length - evBefore);
  await wait(1100);
  const pb = h.msgs.filter((m) => m.t === "p").length;
  g.ws.send(JSON.stringify({ x: 1, t: "p", y: 1 })); await wait(200);
  console.log("step out of order (not on the step budget) dropped:", h.msgs.filter((m) => m.t === "p").length === pb);
  const sch = await open("S" + fc.slice(1), "?name=Ann&host=1"); await wait(200);
  const fj = await open("S" + fc.slice(1), "?fest=1&name=Fay"); await wait(300);
  console.log("festival page into a school room:", fj.msgs[0], fj.closed);
  sch.ws.send(JSON.stringify({ t: "p", x: 1, y: 1, f: 1 })); await wait(100);
  h.ws.close(); await wait(400);
  const r2 = g.msgs.filter((m) => m.t === "roster").at(-1);
  console.log("after host left, guest is host:", r2.host === r2.you, "slot", r2.players[0].slot);
  g.ws.close(); sch.ws.close();
}
