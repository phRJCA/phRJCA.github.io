#!/usr/bin/env node
// Brush Lantern's kanji strokes: node tools/language-hell-build-strokes.mjs <kanjivg-....xml.gz>
// Reads the KanjiVG release archive (https://github.com/KanjiVG/kanjivg/releases) as text, takes the
// kanji of the words in assets/js/language-hell-kanji-brush.js (levels 1 to 5) and -kanji-joyo.js (the
// joyo kanji, 6 to 15) and writes one data file a level: assets/js/language-hell-kanji-strokes-1.js to -15.js. Those files are KanjiVG's data in a shorter
// form and stay under its licence (CC BY-SA 3.0); nothing else goes into them.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const JS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "js");
const BOX = 109; // KanjiVG draws in a square of 109
export const SCALE = 200; // the files count in steps of half a hundredth of the paper

// An SVG path of KanjiVG (M, C, S, either case) as curves: [x, y, then x1 y1 x2 y2 x y a curve].
export function curves(d) {
  const T = d.match(/[a-zA-Z]|-?(?:\d+\.\d*|\.\d+|\d+)(?:e-?\d+)?/g) || [];
  const out = [];
  let i = 0, cmd = "", p = [0, 0], c2 = null;
  const num = () => { const n = Number(T[i++]); if (!Number.isFinite(n)) throw new Error("odd path: " + d); return n; };
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) cmd = T[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const pt = () => { const x = num(), y = num(); return rel ? [x + p[0], y + p[1]] : [x, y]; };
    if (C === "M" && !out.length) {
      p = pt();
      out.push(...p);
    } else if (C === "C" || C === "S") {
      const a = C === "C" ? pt() : c2 ? [2 * p[0] - c2[0], 2 * p[1] - c2[1]] : p;
      const b = pt(), e = pt();
      out.push(...a, ...b, ...e);
      p = e;
      c2 = b;
    } else throw new Error(`path command ${cmd} in ${d}`);
  }
  return out;
}
// Every kanji of the archive that is wanted: kanji -> its strokes, a stroke's whole numbers one after
// the other: the start, then each curve's three points as steps from the point before.
export function strokesOf(xml, wanted) {
  const out = {};
  for (const m of xml.matchAll(/<kanji id="kvg:kanji_([0-9a-f]+)">([\s\S]*?)<\/kanji>/g)) {
    const ch = String.fromCodePoint(parseInt(m[1], 16));
    if (!wanted.has(ch) || out[ch]) continue;
    out[ch] = [...m[2].matchAll(/<path[^>]*? d="([^"]+)"/g)].map((x) => {
      const v = curves(x[1]).map((n) => Math.round(n * SCALE / BOX));
      return v.map((n, i) => (i < 2 ? n : n - v[i - 2])).join(" ").replace(/ -/g, "-");
    }).join("/");
  }
  return out;
}
export function levels() {
  const window = {}, sandbox = vm.createContext({ window });
  for (const f of ["brush", "joyo"]) vm.runInContext(fs.readFileSync(path.join(JS, `language-hell-kanji-${f}.js`), "utf8"), sandbox);
  return [...window.LANGUAGE_HELL_KANJI_BRUSH.LEVELS, ...window.LANGUAGE_HELL_KANJI_JOYO.LEVELS].map((l) => [...new Set(l.flatMap((x) => [...x.w].filter((c) => /\p{Script=Han}/u.test(c))))]);
}
// The files: [{ file, text }].
export function build(archive) {
  const raw = fs.readFileSync(archive);
  const xml = gunzipSync(raw).toString("utf8");
  const release = (/kanjivg-(\d{8})/.exec(path.basename(archive)) || [])[1] || "?";
  const need = levels();
  const all = strokesOf(xml, new Set(need.flat()));
  return need.map((list, i) => {
    const lost = list.filter((c) => !all[c]);
    if (lost.length) throw new Error("no strokes for " + lost.join(""));
    const n = i + 1;
    const body = list.map((c) => `  ${c}: "${all[c]}"`).join(",\n");
    return { file: `language-hell-kanji-strokes-${n}.js`, text: `// The strokes of the kanji in Brush Lantern's level ${n}: data from KanjiVG, release r${release}.
// KanjiVG is copyright (C) 2009-2013 Ulrich Apel, https://kanjivg.tagaini.net, and released under the
// Creative Commons Attribution-Share Alike 3.0 licence: https://creativecommons.org/licenses/by-sa/3.0/
// This file is an adaptation of it and stays under that same licence (the rest of the game does not).
// Changes: only the kanji the level needs; each stroke's curves in whole numbers on a square of ${SCALE}.
// Made by tools/language-hell-build-strokes.mjs, not by hand. (Archive sha256 ${createHash("sha256").update(raw).digest("hex").slice(0, 16)}...)
window.LANGUAGE_HELL_KANJI_STROKES_${n} = {
${body}
};
` };
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.error("usage: node tools/language-hell-build-strokes.mjs <kanjivg archive (.xml.gz)>");
    process.exit(1);
  }
  for (const f of build(process.argv[2])) {
    fs.writeFileSync(path.join(JS, f.file), f.text);
    console.log(f.file, f.text.length);
  }
}
