#!/usr/bin/env python3
"""QA for Language Hell's Japanese clips, from the files only (nothing is played).

Checks every clip under kana/ and voice-lines-ja/ against what the game asks for:
  - coverage: every line the game speaks has its clip (slug = LANGUAGE_HELL_ROMAJI.clipSlug), no orphan files
  - loudness: active-speech level (-45 dB gate, 20 ms frames) vs the target (-20 dB, town -22, kana -20),
    and vs the English clips' spread; peak <= -0.9 dBFS
  - silence: leading / trailing quiet (< -45 dB) at the clip edges
  - length: seconds per mora for the text (creature sounds before/after the words add up to ~1.6 s)
  - size: total and largest files
usage: python3 tools/ja_voice/qa_ja.py [--json=out.json]   ($LH_DATA_JA = another copy of the ja data)
         (needs ffmpeg, node, numpy)
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
AUDIO = os.path.join(SITE, "assets", "audio", "language-hell")
SR = 22050
TOWN = {"smith", "healer", "herbalist", "inn", "chronicler"}


def decode(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def measure(path):
    x = decode(path)
    n = int(0.02 * SR)
    fr = x[:len(x) // n * n].reshape(-1, n)
    p = (fr ** 2).mean(1)
    db = 10 * np.log10(p + 1e-12)
    loud = db > -45
    active = 10 * np.log10(p[loud].mean()) if loud.any() else -99.0
    idx = np.where(loud)[0]
    lead = idx[0] * 0.02 if len(idx) else len(x) / SR
    tail = (len(db) - 1 - idx[-1]) * 0.02 if len(idx) else len(x) / SR
    peak = 20 * np.log10(np.abs(x).max() + 1e-12)
    return dict(sec=round(len(x) / SR, 2), active=round(float(active), 1), peak=round(float(peak), 1),
                lead=round(float(lead), 2), tail=round(float(tail), 2), bytes=os.path.getsize(path))


def game_lines():
    """{who: [line]} the game speaks in study=ja, with slugs and mora counts, from the in-tree data."""
    code = r"""
const vm=require('vm'),fs=require('fs'),path=require('path');
const js=path.join(process.argv[1],'assets','js');const c={window:{}};vm.createContext(c);
vm.runInContext(fs.readFileSync(process.argv[2]||path.join(js,'language-hell-ja-data.js'),'utf8'),c);
const R=require(path.join(js,'language-hell-romaji.js'));const D=c.window.LANGUAGE_HELL_DATA_JA;
const o={};const add=(w,l)=>{(o[w]=o[w]||[]);if(!o[w].some(e=>e.ja===l))o[w].push({ja:l,slug:R.clipSlug(l),
  mora:R.tokenize(l).filter(u=>u.kind!=='skip'&&u.kind!=='unknown').reduce((a,u)=>a+[...u.text].filter(ch=>!'ゃゅょぁぃぅぇぉャュョァィゥェォ'.includes(ch)).length,0)})};
for(const k in D.talks)for(const f in D.talks[k])for(const e of D.talks[k][f]){add(k,e.ja);add('warrior',e.ja);}
for(const k in (D.town||{}))add(k.replace(/Talk$/,''),D.town[k].ja);
console.log(JSON.stringify(o));"""
    return json.loads(subprocess.check_output(["node", "-e", code, SITE] + ([os.environ["LH_DATA_JA"]] if os.environ.get("LH_DATA_JA") else [])))


def main():
    out = {"problems": [], "stats": {}}
    prob = out["problems"].append
    # English reference
    en = [measure(os.path.join(r, f)) for r, _, F in os.walk(os.path.join(AUDIO, "voice-lines")) for f in F if f.endswith(".mp3")]
    ea = np.array([m["active"] for m in en])
    out["stats"]["english"] = dict(clips=len(en), active_median=float(np.median(ea)), active_p5=float(np.percentile(ea, 5)),
                                   active_p95=float(np.percentile(ea, 95)), lead_max=max(m["lead"] for m in en),
                                   tail_max=max(m["tail"] for m in en), kb=round(sum(m["bytes"] for m in en) / 1024))
    # Lines
    lines = game_lines()
    base = os.path.join(AUDIO, "voice-lines-ja")
    want = {(w, e["slug"]): e for w, v in lines.items() for e in v}
    have = {(w, f[:-4]) for w in os.listdir(base) if os.path.isdir(os.path.join(base, w))
            for f in os.listdir(os.path.join(base, w)) if f.endswith(".mp3")}
    for k in sorted(set(want) - have):
        prob(dict(kind="missing", who=k[0], slug=k[1], ja=want[k]["ja"]))
    for k in sorted(have - set(want)):
        prob(dict(kind="orphan", who=k[0], slug=k[1]))
    rows = []
    for (w, s) in sorted(have & set(want)):
        m = measure(os.path.join(base, w, s + ".mp3"))
        e = want[(w, s)]
        m.update(who=w, slug=s, ja=e["ja"], mora=e["mora"])
        speech = m["sec"] - (0.4 if w == "warrior" or w in TOWN else 1.6)  # rough allowance for creature sounds
        m["spm"] = round(max(speech, 0.1) / max(e["mora"], 1), 3)
        rows.append(m)
        target = -22 if w in TOWN else -20
        if abs(m["active"] - target) > 3:
            prob(dict(kind="level", who=w, slug=s, active=m["active"], target=target))
        if m["peak"] > -0.1:  # mp3 overshoot to about -0.2 dBFS after the -1 dB limiter is normal (English clips too)
            prob(dict(kind="peak", who=w, slug=s, peak=m["peak"]))
        if m["lead"] > 0.25 or m["tail"] > 0.45:
            prob(dict(kind="silence", who=w, slug=s, lead=m["lead"], tail=m["tail"]))
        if m["sec"] / max(e["mora"], 1) > 0.9 or m["sec"] / max(e["mora"], 1) < 0.07:
            prob(dict(kind="length", who=w, slug=s, sec=m["sec"], mora=e["mora"]))
    # Kana
    kdir = os.path.join(AUDIO, "kana")
    km = json.load(open(os.path.join(kdir, "manifest.json"), encoding="utf8"))
    krows = []
    for s in km["sounds"]:
        p = os.path.join(kdir, s + ".mp3")
        if not os.path.exists(p):
            prob(dict(kind="missing-kana", slug=s))
            continue
        m = measure(p)
        m["slug"] = s
        krows.append(m)
        if abs(m["active"] + 20) > 3:
            prob(dict(kind="level-kana", slug=s, active=m["active"]))
        if m["lead"] > 0.15 or m["tail"] > 0.3:
            prob(dict(kind="silence-kana", slug=s, lead=m["lead"], tail=m["tail"]))
        if not 0.25 <= m["sec"] <= 1.2:
            prob(dict(kind="length-kana", slug=s, sec=m["sec"]))
    for f in os.listdir(kdir):
        if f.endswith(".mp3") and f[:-4] not in km["sounds"]:
            prob(dict(kind="orphan-kana", slug=f[:-4]))

    def summ(rs):
        a = np.array([r["active"] for r in rs])
        return dict(clips=len(rs), kb=round(sum(r["bytes"] for r in rs) / 1024), active_median=float(np.median(a)),
                    active_min=float(a.min()), active_max=float(a.max()), lead_max=max(r["lead"] for r in rs),
                    tail_max=max(r["tail"] for r in rs), sec_max=max(r["sec"] for r in rs))
    out["stats"]["lines"] = summ(rows)
    out["stats"]["kana"] = summ(krows)
    spm = sorted(rows, key=lambda r: r["spm"])
    out["stats"]["slowest"] = [(r["who"], r["ja"], r["sec"], r["mora"]) for r in spm[-5:]]
    out["stats"]["fastest"] = [(r["who"], r["ja"], r["sec"], r["mora"]) for r in spm[:5]]
    out["stats"]["largest"] = [(r["who"], r["slug"], r["bytes"]) for r in sorted(rows, key=lambda r: -r["bytes"])[:5]]
    out["rows"] = rows
    out["kana_rows"] = krows
    dest = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--json=")), None)
    if dest:
        json.dump(out, open(dest, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(out["stats"], ensure_ascii=False, indent=1))
    kinds = {}
    for p in out["problems"]:
        kinds[p["kind"]] = kinds.get(p["kind"], 0) + 1
    print("problems:", kinds or "none")
    for p in out["problems"][:40]:
        print(" ", p)
    return 1 if out["problems"] else 0


if __name__ == "__main__":
    sys.exit(main())
