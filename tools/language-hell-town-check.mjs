// The town's map: node tools/language-hell-town-check.mjs
// The brook blocks the way, what is drawn as water and what blocks are the same, and everything is
// still reached on foot. People, houses, roads and trees are read from the map itself, so a place
// that moves or is new is checked too.
import fs from "node:fs";
import vm from "node:vm";

const ctx = { window: {}, console, Math };
ctx.window.window = ctx.window;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../assets/js/language-hell-gen.js", import.meta.url), "utf8"), ctx);
const GEN = ctx.window.LANGUAGE_HELL_GEN;
const K = GEN.KIND;

let checks = 0;
const bad = [];
const check = (ok, what) => { checks += 1; if (!ok) bad.push(what); };

const TOWNS = {
  "Japanese town": { school: true, fest: true },
  "English town": { school: true, hall: true },
  "English town without the hall": { school: true },
  "plain town": {},
  "town with hall, no school": { hall: true }
};
for (const [name, opts] of Object.entries(TOWNS)) {
  const t = GEN.createTown(opts);
  const say = (what) => `${name}: ${what}`;
  const kind = (x, y) => (t.kind[y] ? t.kind[y][x] : undefined);
  const posts = new Set([...t.trees, ...(t.lanterns || []), ...(t.sign ? [[t.sign.x, t.sign.y]] : [])].map((p) => p[0] + "," + p[1]));
  const people = new Set(t.npcs.map((n) => n.x + "," + n.y));
  const inWay = (x, y) => posts.has(x + "," + y) || people.has(x + "," + y);
  const walk = (x, y) => GEN.walkable(kind(x, y)) && !inWay(x, y);
  const dist = GEN.bfs(t.kind, t.start.x, t.start.y, (x, y) => inWay(x, y) || kind(x, y) === K.door);
  const reached = (x, y) => !!dist[y] && dist[y][x] >= 0;
  const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => reached(x + a, y + b));

  // Nobody and nothing stands in the water.
  check(walk(t.start.x, t.start.y), say("the hero starts where nobody can stand"));
  t.npcs.forEach((n) => check(kind(n.x, n.y) !== K.water, say(`${n.id} stands in the water`)));
  posts.forEach((p) => { const [x, y] = p.split(",").map(Number); check(kind(x, y) !== K.water, say(`a tree or post stands in the water at ${p}`)); });

  // Everything is reached on foot.
  t.npcs.forEach((n) => check(beside(n.x, n.y), say(`${n.id} at ${n.x},${n.y} can't be reached`)));
  check(reached(t.down.x, t.down.y), say("the cathedral can't be reached"));
  // (The chapel is two blocks under one name, with one door.)
  new Set(t.buildings.filter((b) => !b.nosign && b.label !== "well").map((b) => b.label)).forEach((label) => {
    let door = false;
    for (const b of t.buildings) if (b.label === label) for (let y = b.y; y < b.y + b.h; y += 1) for (let x = b.x; x < b.x + b.w; x += 1) if ((kind(x, y) === K.door || kind(x, y) === K.stairsDown) && (reached(x, y) || beside(x, y) || t.npcs.some((n) => Math.abs(n.x - x) + Math.abs(n.y - y) === 1 && beside(n.x, n.y)))) door = true;
    check(door, say(`the way to ${label}'s door is cut off`));
  });
  if (t.torii) for (let i = 0; i < t.torii.h; i += 1) check(reached(t.torii.x, t.torii.y + i), say("the festival road is cut off"));
  // Any dry tile, so also whatever lies there and any place a save was made. (A tile shut in by
  // houses, posts and people was so before the brook as well.)
  for (let y = 0; y < t.h; y += 1) {
    for (let x = 0; x < t.w; x += 1) {
      if (!walk(x, y) || kind(x, y) === K.door) continue;
      const shut = ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => walk(x + a, y + b) && kind(x + a, y + b) !== K.door);
      check(reached(x, y) || shut, say(`${x},${y} can't be reached`));
    }
  }

  // The brook closes: without its bridges the way over it is shut, corner to corner too.
  const wet = new Set(t.brook.map((q) => q.x + "," + q.y));
  t.brook.forEach((q, i) => {
    const before = t.brook[i - 1];
    if (before) check(Math.abs(q.x - before.x) + Math.abs(q.y - before.y) === 1, say(`the brook has a gap at ${q.x},${q.y}`));
    const k = kind(q.x, q.y);
    check(k === undefined || k === K.water || k === K.floor || k === K.dirt, say(`the brook runs into something at ${q.x},${q.y}`));
  });
  const cut = GEN.bfs(t.kind, t.start.x, t.start.y, (x, y) => wet.has(x + "," + y));
  check(cut[t.down.y][t.down.x] < 0, say("there is a way to the cathedral that uses no bridge"));
  // A road crosses straight over: dry road on both sides.
  const bridges = t.brook.filter((q) => kind(q.x, q.y) === K.floor);
  check(bridges.length > 0, say("no bridge"));
  const open = (q) => kind(q.x - 1, q.y) === K.floor && kind(q.x + 1, q.y) === K.floor;
  bridges.forEach((q) => check(open(q) || bridges.some((o) => o.x === q.x && Math.abs(o.y - q.y) === 1 && open(o)), say(`the bridge at ${q.x},${q.y} leads nowhere`)));

  // The picture: the middle of a water tile is well inside the drawn water, and the middle of
  // every other tile (where people stand) well outside it.
  const line = GEN.brookLine(t.brook);
  const off = (x, y) => {
    let best = 99;
    for (let i = 0; i < line.length - 1; i += 1) {
      const a = line[i];
      const u = { x: line[i + 1].x - a.x, y: line[i + 1].y - a.y };
      const s = Math.max(0, Math.min(1, ((x - a.x) * u.x + (y - a.y) * u.y) / (u.x * u.x + u.y * u.y || 1)));
      best = Math.min(best, Math.hypot(x - a.x - u.x * s, y - a.y - u.y * s));
    }
    return best;
  };
  let wettest = 0;
  let driest = 99;
  for (let y = 0; y < t.h; y += 1) {
    for (let x = 0; x < t.w; x += 1) {
      const d = off(x + 0.5, y + 0.5);
      if (wet.has(x + "," + y)) {
        wettest = Math.max(wettest, d);
        check(d <= GEN.BROOK_W - 0.1, say(`water at ${x},${y} looks dry (${d.toFixed(2)})`));
      } else if (GEN.walkable(kind(x, y))) {
        driest = Math.min(driest, d);
        check(d >= GEN.BROOK_W + 0.2, say(`dry ground at ${x},${y} looks wet (${d.toFixed(2)})`));
      }
    }
  }
  console.log(`${name}: ${bridges.length} bridge tiles, water middles at most ${wettest.toFixed(2)} from the line, dry ones at least ${driest.toFixed(2)} (drawn half as wide: ${GEN.BROOK_W})`);
}
if (bad.length) {
  console.log(bad.slice(0, 40).join("\n"));
  console.log(`${bad.length} of ${checks} town checks failed`);
  process.exit(1);
}
console.log(`ok: ${checks} town checks`);
