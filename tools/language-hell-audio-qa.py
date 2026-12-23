#!/usr/bin/env python3
"""Offline QA of every Language Hell recording: cut-off, breathy, empty or clipping clips. Nothing is played.

usage: <venv>/bin/python tools/language-hell-audio-qa.py [--json=out.json] [--md=out.md] [folder ...]
       (needs ffmpeg, numpy, pyworld; the voice-lines .venv-ai has them)

Every .mp3 under assets/audio/language-hell/ (kana, kana-words, kanji-words, kanji-ex, voice-lines, voice-lines-ja, ...;
ambience beds get the level checks only). Per clip, from 20 ms frames of the decoded audio:
  cut        start_db / end_db: level of the first / last 30 ms (above -40 dB = starts or ends mid-sound;
             monsters start with a creature sound on purpose, so for them only above -12 dB);
             tail: near-silence after the last loud frame (< 25 ms with a loud end = cut);
             short: shorter than ~65 ms per mora of its romaji slug (Japanese folders)
  breathy    (speech voices only: kana, kana-words, kanji-ex, town NPCs and the hero. Monster voices are
             breathy / hissing by design, and their pre/post creature sounds are noise on purpose.)
             ap: WORLD aperiodicity 1-4 kHz in voiced frames (0 = clean tone, 1 = noise);
             hf: share of 4-8 kHz energy in voiced frames;
             breath_pre / breath_post: seconds of unvoiced, audible (> -50 dB) noise before the first /
             after the last voiced frame (an inhale, or a whispered final vowel; not flagged after a Japanese
             ending that devoices normally: す, し, つ, ち, く, き, ...);
             voiced: share of the loud frames that carry pitch (whispered speech has little)
  level      active level (-45 dB gate), peak, clipped samples (|x| >= 0.995), near-silent / empty
Flags use fixed limits plus outliers within each folder (z > 2.5), so a whole folder that drifts shows up too.
"""
import json
import multiprocessing
import os
import re
import subprocess
import sys

import numpy as np
import pyworld

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, ".."))
AUDIO = os.path.join(SITE, "assets", "audio", "language-hell")
SR = 16000
FR = 0.02
HUMAN = {"warrior", "smith", "healer", "herbalist", "inn", "chronicler"}
JA_FOLDERS = {"kana", "kana-words", "kanji-words", "kanji-ex", "voice-lines-ja"}


def decode(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


_said = {}


def said(rel):
    """What a clip of kanji-words says, in kana (its file name is the word's code points, not its sound)."""
    if not _said:
        with open(os.path.join(AUDIO, "kanji-words", "manifest.json"), encoding="utf8") as f:
            _said.update({"-".join(format(ord(c), "x") for c in w): re.sub("[_'/]", "", k)
                          for w, k in json.load(f)["words"].items()})
    return _said[os.path.splitext(os.path.basename(rel))[0]]


def morae(slug):
    """Rough mora count of a romaji slug (vowel groups + syllabic n + doubled consonants)."""
    s = slug.lower().replace("-", " ")
    v = len(re.findall(r"[aiueo]", s))
    n = len(re.findall(r"n(?![aiueoy])", s))
    q = len(re.findall(r"([kstpgdbcz])\1", s))
    return max(1, v + n + q)


def kind(rel):
    parts = rel.split(os.sep)
    folder = parts[0]
    who = parts[1] if folder in ("voice-lines", "voice-lines-ja") and len(parts) > 2 else None
    if folder == "ambience":
        return folder, who, "bed"
    if who and who not in HUMAN:
        return folder, who, "monster"
    return folder, who, "speech"


def measure(path, rel):
    folder, who, k = kind(rel)
    x = decode(path)
    n = int(FR * SR)
    m = {"clip": rel, "folder": folder, "who": who, "kind": k, "sec": round(len(x) / SR, 3)}
    if len(x) < n * 3:
        m["empty"] = True
        return m
    fr = x[:len(x) // n * n].reshape(-1, n)
    db = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    loud = np.where(db > -45)[0]
    m["peak"] = round(float(20 * np.log10(np.abs(x).max() + 1e-12)), 1)
    m["clipped"] = int((np.abs(x) >= 0.995).sum())
    m["level"] = round(float(10 * np.log10((fr[db > -45] ** 2).mean() + 1e-12)), 1) if len(loud) else -99.0
    c = int(0.03 * SR)
    m["start_db"] = round(float(10 * np.log10((x[:c] ** 2).mean() + 1e-12)), 1)
    m["end_db"] = round(float(10 * np.log10((x[-c:] ** 2).mean() + 1e-12)), 1)
    m["lead"] = round(float(loud[0] * FR), 3) if len(loud) else 0.0
    m["tail"] = round(float((len(db) - 1 - loud[-1]) * FR), 3) if len(loud) else 0.0
    m["span"] = round(float((loud[-1] - loud[0] + 1) * FR), 3) if len(loud) else 0.0
    if folder in JA_FOLDERS:
        slug = os.path.splitext(os.path.basename(rel))[0]
        m["morae"] = len(re.sub("[ァィゥェォャュョヮ]", "", said(rel))) if folder == "kanji-words" else morae(slug)
        m["sec_per_mora"] = round(m["span"] / m["morae"], 3)
    if k != "speech" or not len(loud):
        return m
    # voiced frames (WORLD dio + stonemask at 5 ms) and their aperiodicity / high band share
    f0, t = pyworld.harvest(x, SR, f0_floor=70, f0_ceil=700, frame_period=5)  # dio misses voicing in clean takes
    ap = pyworld.d4c(x, f0, t, SR)
    bins = ap.shape[1]
    hz = np.arange(bins) * SR / 2 / (bins - 1)
    v = f0 > 0
    lv = np.interp(t, np.arange(len(db)) * FR + FR / 2, db)  # frame level on the 5 ms grid
    audible = lv > -45
    vv = v & audible
    m["voiced"] = round(float(vv.sum() / max(1, audible.sum())), 2)
    if vv.any():
        m["ap"] = round(float(ap[vv][:, (hz >= 1000) & (hz <= 4000)].mean()), 3)
        spec = np.abs(np.fft.rfft(fr * np.hanning(n), axis=1)) ** 2
        fz = np.fft.rfftfreq(n, 1 / SR)
        vf = np.interp(np.arange(len(db)) * FR + FR / 2, t, vv.astype(float)) > 0.5
        if vf.any():
            hi = spec[vf][:, fz >= 4000].sum()
            m["hf"] = round(float(hi / (spec[vf][:, fz >= 100].sum() + 1e-12)), 3)
        iv = np.where(vv)[0]
        quiet = lv > -50
        pre = quiet[:iv[0]] & ~v[:iv[0]]
        post = quiet[iv[-1] + 1:] & ~v[iv[-1] + 1:]
        m["breath_pre"] = round(float(pre.sum() * 0.005), 3)
        m["breath_post"] = round(float(post.sum() * 0.005), 3)
    return m


def flags(rows):
    out = {}

    def add(r, why):
        out.setdefault(r["clip"], []).append(why)

    by = {}
    for r in rows:
        by.setdefault((r["folder"], r["kind"]), []).append(r)
    for (folder, k), rs in by.items():
        stats = {}
        for key in ("ap", "hf", "sec_per_mora", "voiced"):
            vals = np.array([r[key] for r in rs if key in r], float)
            if len(vals) >= 8:
                stats[key] = (np.median(vals), 1.4826 * np.median(np.abs(vals - np.median(vals))) + 1e-6)
        for r in rs:
            if r.get("empty"):
                add(r, "empty or a few ms long")
                continue
            if r["level"] < -40:
                add(r, f"near silent (active level {r['level']} dB)")
            if r["clipped"] > 2 or r["peak"] > -0.3:
                add(r, f"clipping ({r['clipped']} samples at full scale, peak {r['peak']} dB)")
            if k == "bed":
                continue
            # a monster's creature sound (clacks, rumble, sniff) starts the clip on purpose: only a hard start counts
            if r["start_db"] > (-12 if k == "monster" else -40):
                add(r, f"starts mid-sound (first 30 ms at {r['start_db']} dB)")
            if r["end_db"] > -40 or (r["tail"] < 0.025 and r["end_db"] > -50):
                add(r, f"ends mid-sound (last 30 ms at {r['end_db']} dB, tail {r['tail']} s)")
            if "sec_per_mora" in r and r["sec_per_mora"] < 0.065:
                add(r, f"too short for its text ({r['span']} s for ~{r['morae']} morae)")
            if k != "speech":
                continue
            # limits for harvest voicing: clean takes sit near 0.2-0.3; words full of s / sh / ts reach ~0.55
            for key, lim, why in (("ap", 0.6, "breathy voice (aperiodicity {v} in voiced parts)"),
                                  ("hf", 0.15, "hissy / breathy highs ({v} of voiced energy above 4 kHz)")):
                if key in r and r[key] > lim:
                    add(r, why.format(v=r[key]))
            if r.get("voiced", 1) < 0.45:
                add(r, f"mostly unvoiced / whispered ({int(r['voiced'] * 100)}% of loud frames voiced)")
            if r.get("breath_pre", 0) > 0.12:
                add(r, f"audible breath before the voice ({r['breath_pre']} s)")
            # Japanese devoices i/u after a voiceless consonant at the end (です, ます, いち): noise there is speech
            slug = os.path.splitext(os.path.basename(r["clip"]))[0]
            devoiced_end = r["folder"] in JA_FOLDERS and re.search(r"(s|sh|ts|ch|k|h|f|p)[iu]$", slug)
            if r["folder"] == "kanji-words":
                devoiced_end = re.search("[キクシスチツヒフピプ]ュ?$", said(r["clip"]))
            if r.get("breath_post", 0) > 0.15 and not devoiced_end:
                add(r, f"breathy or whispered ending ({r['breath_post']} s of noise after the last voiced sound)")
            for key, sign, why in (("ap", 1, "breathier than the rest of {f} (aperiodicity {v}, median {m:.3f})"),
                                   ("hf", 1, "hissier than the rest of {f} ({v} above 4 kHz, median {m:.3f})"),
                                   ("voiced", -1, "less voiced than the rest of {f} ({v}, median {m:.2f})")):
                if key in r and key in stats:
                    med, mad = stats[key]
                    floor = {"ap": 0.6, "hf": 0.15, "voiced": 1.0}[key]  # an outlier must also be breathy in absolute terms
                    if sign * (r[key] - med) / mad > 3.5 and (r[key] > floor if sign > 0 else r[key] < 0.6):
                        add(r, why.format(f=folder, v=r[key], m=med))
    return out


def main():
    args = {a.split("=", 1)[0][2:]: a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--") and "=" in a}
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    rels = []
    for root, _, files in sorted(os.walk(AUDIO)):
        for f in sorted(files):
            if not f.endswith(".mp3"):
                continue
            rel = os.path.relpath(os.path.join(root, f), AUDIO)
            if only and rel.split(os.sep)[0] not in only:
                continue
            rels.append(rel)
    with multiprocessing.Pool(int(os.environ.get("LH_JOBS", "2"))) as pool:
        rows = pool.starmap(measure, [(os.path.join(AUDIO, r), r) for r in rels], chunksize=8)
    fl = flags(rows)
    print(f"{len(rows)} clips, {len(fl)} flagged")
    for clip in sorted(fl):
        print(f"{clip}: " + "; ".join(fl[clip]))
    if "json" in args:
        json.dump({"clips": rows, "flags": fl}, open(args["json"], "w"), ensure_ascii=False, indent=1)
    if "md" in args:
        with open(args["md"], "w") as f:
            f.write(f"# Language Hell audio QA\n\n{len(rows)} clips, {len(fl)} flagged.\n\n")
            for clip in sorted(fl):
                f.write(f"- `{clip}`: " + "; ".join(fl[clip]) + "\n")
    return 1 if fl else 0


if __name__ == "__main__":
    sys.exit(main())
