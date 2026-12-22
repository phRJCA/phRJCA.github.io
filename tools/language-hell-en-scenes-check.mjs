#!/usr/bin/env node
// English scenes (assets/js/language-hell-en-scenes.js): shape, openings, meanings, clips.
// Run: node tools/language-hell-en-scenes-check.mjs [--to-record]   (--to-record lists the clips still missing)
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export function runSceneChecks() {
  const at = (p) => new URL("../assets/" + p, import.meta.url);
  const window = {};
  const box = vm.createContext({ window });
  for (const f of ["data", "i18n", "en-scenes"]) vm.runInContext(fs.readFileSync(at(`js/language-hell-${f}.js`), "utf8"), box);
  const S = window.LANGUAGE_HELL_EN_SCENES, DATA = window.LANGUAGE_HELL_DATA, gloss = window.LANGUAGE_HELL_I18N.gloss;
  const norm = (s) => s.toLowerCase().replace(/[^a-z'\s]/g, " ").replace(/\s+/g, " ").trim();
  const bad = [], missing = new Set();
  let checks = 0;
  const ok = (c, m) => { checks += 1; if (!c) bad.push("en scenes: " + m); };
  const starts = (a, b) => (a + " ").startsWith(b + " ") || (b + " ").startsWith(a + " ");
  const lines = [];
  S.each((l, who, fl, n) => lines.push({ l, who, fl, n }));
  const wordy = new Set(DATA.monsters.filter((m) => m.text === "word").map((m) => m.talk));
  const spelled = {};
  for (const { l, who, fl, n } of lines) {
    const [en, jp, kr] = l, where = `${who} floor ${fl} scene ${n} "${en}"`;
    ok(l.length === 3 && !/\d|n't|'(m|re|ll|ve|d)\b/.test(en) && /^[A-Z].*[.!?]$/.test(en) && norm(en), where + ": digits, a contraction, no capital or no full stop");
    ok(/[぀-ヿ一-鿿]/.test(jp) && /[가-힣]/.test(kr) && jp.length <= 30 && kr.length <= 30 && !/[／/]/.test(jp + kr), where + ": meaning missing or over 30 characters");
    ok(en.length <= (wordy.has(who) ? 24 : 34), where + ": too long");
    ok(gloss[en] && gloss[en].jp === jp && gloss[en].kr === kr, where + ": two meanings for one line");
    ok(!spelled[norm(en)] || spelled[norm(en)] === en, where + ": also written as " + spelled[norm(en)]);
    spelled[norm(en)] = en;
    ok(!((DATA.talks[who] || {})[fl] || []).includes(en), where + ": already a scene 1 line");
    for (const v of [who, "warrior"]) if (!fs.existsSync(at(`audio/language-hell/voice-lines/${v}/${norm(en).replace(/ /g, "-")}.mp3`))) missing.add(v + ": " + en);
  }
  for (let n = 2; n <= S.max; n += 1) {
    ok(["en", "jp", "kr"].every((k) => S.names[n] && S.names[n][k]), `scene ${n}: no name`);
    for (const fl of [1, 2]) ok(new Set(lines.filter((x) => x.n === n && x.fl === fl).map((x) => x.l[0])).size >= 8, `scene ${n} floor ${fl}: under 8 lines (it could not be cleared there)`);
  }
  // Openings on a floor, whatever scene each monster is in: none starts another monster's.
  for (const fl of [1, 2]) {
    const here = [...new Set(DATA.monsters.filter((m) => m.minDun <= fl && fl <= m.maxDun).map((m) => m.talk))];
    const open = here.flatMap((who) => [((DATA.talks[who] || {})[fl] || (DATA.talks[who] || {})[1] || [])[0], ...Object.values(((S.talks[who] || {})[fl]) || {}).map((x) => x[0][0])].filter(Boolean).map((en) => ({ who, en })));
    open.forEach((a, i) => open.slice(i + 1).forEach((b) => ok(a.who === b.who || !starts(norm(a.en), norm(b.en)), `floor ${fl}: "${a.en}" (${a.who}) and "${b.en}" (${b.who}) start alike`)));
  }
  return { bad, checks, missing: [...missing].sort(), lines: lines.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = runSceneChecks();
  if (process.argv.includes("--to-record")) console.log(r.missing.join("\n"));
  if (r.bad.length) { console.error(r.bad.join("\n") + `\n${r.bad.length} of ${r.checks} scene checks failed`); process.exit(1); }
  console.log(`en scenes: ${r.checks} checks passed (${r.lines} lines); ${r.missing.length} clips to record`);
}
