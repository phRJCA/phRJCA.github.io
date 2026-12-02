#!/usr/bin/env python3
"""Bake Language Hell's Japanese voice clips (study=ja).

  kana   one clip per kana sound -> assets/audio/language-hell/kana/<slug>.mp3 + manifest.json
  lines  every Japanese line per voice -> assets/audio/language-hell/voice-lines-ja/<who>/<slug>.mp3
         + manifest.json. Lines come from assets/js/language-hell-ja-data.js
         (DATA_JA.talks[talk][floor] = [{ja, romaji, en, kr}], plus the warrior echo of every line);
         until that file exists, a few SAMPLE lines are used ($LH_DATA_JA points at another copy).
         Town greetings (DATA_JA.town.<npc>Talk) are baked for the town voices too.

Slugs come from the game's own romaji module (LANGUAGE_HELL_ROMAJI.clipSlug in
assets/js/language-hell-romaji.js, or $LH_ROMAJI_JS), so the bake and the game always agree.

Voices: Kokoro-82M Japanese voices (jf_alpha, jf_gongitsune, jf_nezumi, jf_tebukuro, jm_kumo; already
in the local model snapshot) through a small kana front end (ja_front.py), then the same creature body,
signature sounds and level matching as the English clips (voice-lines/creature_voices.py), with the
voice swapped. Clips no line uses any more are removed.

usage (from the site checkout; needs Metal, so run outside a sandbox):
  /Users/rjca/RJCA/RJCA-projects/voice-lines/.venv-ai/bin/python tools/ja_voice/bake_ja.py [kana] [lines] [who ...] [--check]
  --check  transcribe each new clip with the local whisper-small (slow, ~10 s a clip on CPU)
  check [who ...] [--per=2]   whisper the first few baked clips per voice and print line -> heard
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
SITE = os.path.abspath(os.environ.get("LH_SITE") or os.path.join(HERE, "..", ".."))

import numpy as np  # noqa: E402

import ja_synth as js  # noqa: E402  (adds voice-lines to sys.path)
import creature_voices as cv  # noqa: E402

AUDIO = os.path.join(SITE, "assets", "audio", "language-hell")
KANA_DIR = os.path.join(AUDIO, "kana")
LINES_DIR = os.path.join(AUDIO, "voice-lines-ja")
DATA_JA = os.environ.get("LH_DATA_JA") or os.path.join(SITE, "assets", "js", "language-hell-ja-data.js")
ROMAJI_JS = os.environ.get("LH_ROMAJI_JS") or os.path.join(SITE, "assets", "js", "language-hell-romaji.js")

MONSTER_DB, TOWN_DB, KANA_DB = -20.0, -22.0, -20.0
TOWN = ("smith", "healer", "herbalist", "inn", "chronicler")

# ------------------------------------------------------------------ kana set
GOJUON = ("あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも やゆよ らりるれろ わを ん")
DAKUTEN = "がぎぐげご ざじずぜぞ だぢづでど ばびぶべぼ ぱぴぷぺぽ"
YOON = ("きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ "
        "ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ")
# Loanword sounds written in katakana only.
KATA_EXTRA = "ファ フィ フェ フォ ティ ディ デュ ウィ ウェ シェ ジェ チェ ツァ ヴ"
# How each kana is said alone. ん alone is a hum; を is said "o"; ぢ/づ sound like じ/ず.
KANA_SAY = {"を": "お"}
KANA_VOICE = ("jf_alpha", 0.9)


def kana_groups():
    out = []
    for group, text in (("gojuon", GOJUON), ("dakuten", DAKUTEN), ("yoon", YOON)):
        for tok in text.split():
            if len(tok) > 1 and group != "yoon":
                out += [(group, c) for c in tok]
            else:
                out.append((group, tok))
    out += [("katakana-extra", k) for k in KATA_EXTRA.split()]
    return out


def to_kata(s):
    return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in s)


# ------------------------------------------------------------------ voices per family
# (voice, speed, pitch scale on top of the English recipe's pitch). The English recipes mostly start
# from male voices; Kokoro has one Japanese male voice (jm_kumo), so the female voices are pitched down
# where the family is male and the WORLD body (formant, breath, growl ...) does the rest.
JA_VOICE = {
    "fallen":    ("jf_nezumi", 1.05, 0.95),     # imp: tiny, high, bratty
    "carver":    ("jm_kumo", 0.95, 1.0),        # goblin: snarl through teeth
    "zombie":    ("jm_kumo", 0.78, 0.95),       # slow, low, wet
    "ghoul":     ("jf_tebukuro", 0.86, 0.72),   # cold, breathy, patient
    "skeleton":  ("jm_kumo", 0.95, 1.0),        # dry, rattling, polite
    "skel-bow":  ("jf_gongitsune", 0.95, 0.8),  # thin, airy archer
    "captain":   ("jm_kumo", 0.85, 0.95),       # deep, formal, helmet
    "corpse":    ("jm_kumo", 0.8, 0.95),        # heavy bones
    "scavenger": ("jf_nezumi", 1.0, 0.75),      # twitchy beast
    "fiend":     ("jm_kumo", 1.0, 1.0),         # hissing demon
    "bub":       ("jm_kumo", 0.9, 0.95),        # booming demon boss
    "warrior":   ("jm_kumo", 0.92, 1.0),        # the hero's echo: plain, clear
    "smith":     ("jm_kumo", 0.95, 1.0),
    "healer":    ("jf_alpha", 0.92, 1.0),
    "herbalist": ("jf_gongitsune", 0.98, 1.0),
    "inn":       ("jm_kumo", 0.95, 1.0),
    "chronicler": ("jf_tebukuro", 0.92, 1.0),
}

# Per-line fixes found by the whisper QA (qa_ja.py / `check`): (speed factor, seed). The creature effects
# blurred these words; a little slower and/or another random seed for the signature sounds made them clear.
TWEAK = {
    ("carver", "よい いちにちを。"): (0.88, 7),
    ("carver", "いらっしゃいませ。"): (0.88, None),
    ("scavenger", "よい いちにちを。"): (0.88, None),
    ("fiend", "バイバイ。"): (0.88, None),
    ("captain", "ええ、げんきです。ありがとう。"): (0.88, None),
    ("bub", "ながい ひるやすみは だめです。"): (0.88, 7),
    ("zombie", "はい、すきです。"): (0.88, 7),
    ("captain", "こんばんは。"): (0.88, None),
    ("bub", "ここの ボスは わたしです。"): (0.88, None),
    ("corpse", "コックです。"): (0.88, None),
}
# Still misheard by whisper but left as is: ひゃくえんです (the plain warrior voice too: Kokoro's ç is weak),
# skeleton おげんきで (heard as お元気だ at every speed), carver/scavenger よい いちにちを (heard よいちにちよ, same as plain).

SAMPLE = {  # used only until language-hell-ja-data.js exists
    "zombie": ["こんにちは。", "おはよう ございます。"],
    "fallen": ["やあ！", "はじめまして。"],
    "skeleton": ["すみません。", "わたしは がいこつ です。"],
    "scavenger": ["げんき です か？"],
    "captain": ["こんばんは。", "どうぞ よろしく おねがいします。"],
    "bub": ["しごと に もどって ください！"],
}


def _recipe(who):
    voice, speed, pk = JA_VOICE[who]
    base = cv.RECIPES[who][0] if who in cv.RECIPES else dict(fx="highpass=f=80")
    p = dict(base)
    p["voice"] = ("kokoro-ja", voice, speed)
    if who not in cv.HUMANS:
        p["pitch"] = base.get("pitch", 1.0) * pk
    return p


def _install():
    """Point creature_voices at Japanese synthesis and our recipes (render() reads both)."""
    orig = cv.tts_cache.synth

    def synth(engine, voice, speed, text, steps=16):
        if engine == "kokoro-ja":
            return js.synth(voice, speed, text)
        return orig(engine, voice, speed, text, steps)

    cv.tts_cache.synth = synth
    cv.RECIPES = {w: [_recipe(w)] for w in JA_VOICE}
    cv.HUMANS = set(cv.HUMANS) | {"warrior"} | set(TOWN)


# ------------------------------------------------------------------ data + slugs

def node_json(code, *args):
    return json.loads(subprocess.check_output(["node", "-e", code, *args]))


def slugs(texts):
    if not os.path.exists(ROMAJI_JS):
        raise SystemExit("romaji module not found: " + ROMAJI_JS + " (set LH_ROMAJI_JS)")
    code = ("const R=require(process.argv[1]);const t=JSON.parse(require('fs').readFileSync(0,'utf8'));"
            "console.log(JSON.stringify(t.map(x=>R.clipSlug(x))))")
    out = subprocess.run(["node", "-e", code, ROMAJI_JS], input=json.dumps(texts), capture_output=True,
                         text=True, check=True).stdout
    return dict(zip(texts, json.loads(out)))


def ja_lines():
    """-> {who: [kana line, ...]}, with 'warrior' = every monster line."""
    if not os.path.exists(DATA_JA):
        print("no", DATA_JA, "- using SAMPLE lines")
        lines = {k: list(v) for k, v in SAMPLE.items()}
    else:
        code = ("const vm=require('vm'),fs=require('fs');const c={window:{}};vm.createContext(c);"
                "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);"
                "const D=Object.values(c.window).find(v=>v&&v.talks);const o={};"
                "const say=l=>typeof l==='string'?l:(l.kana||l.ja);"
                "for(const k in D.talks)o[k]=[...new Set([].concat(...Object.values(D.talks[k])).map(say))];"
                "if(D.town)for(const k in D.town){o[k.replace(/Talk$/,'')]=[].concat(D.town[k]).map(say);}"
                "console.log(JSON.stringify(o))")
        lines = node_json(code, DATA_JA)
    lines["warrior"] = sorted({x for w, v in lines.items() if w not in TOWN for x in v})
    return lines


# ------------------------------------------------------------------ bake

def mp3(z, words, path, level, kbps="48k"):  # speech-only mono at 22 kHz: 48 kbps keeps the set small
    a, b = words
    z = z * 10 ** ((level - cv.active_db(z[a:b])) / 20)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(cv.SR), "-ac", "1", "-i", "-",
                    "-af", "alimiter=limit=0.89:attack=2:release=40", "-ac", "1", "-ar", "22050", "-b:a", kbps,
                    "-map_metadata", "-1", path], input=z.astype(np.float32).tobytes(), check=True)
    if os.path.getsize(path) < 1500:
        raise SystemExit("silent clip: " + path)


def bake_kana(check):
    items = kana_groups()
    sl = slugs([k for _, k in items])
    voice, speed = KANA_VOICE
    sounds, kana_map, seen = {}, {}, {}
    for group, k in items:
        s = sl[k]
        hira = k if group != "katakana-extra" else None
        kata = to_kata(k)
        for ch in filter(None, (hira, kata)):
            kana_map[ch] = s
        if s in seen:  # ぢ = じ, づ = ず
            sounds[s]["kana"] += [c for c in (hira, kata) if c]
            continue
        say = KANA_SAY.get(k, k)
        x = js.synth(voice, speed, say)
        x = np.concatenate([np.zeros(int(0.04 * cv.SR), np.float32), x, np.zeros(int(0.06 * cv.SR), np.float32)])
        out = os.path.join(KANA_DIR, s + ".mp3")
        mp3(x, (0, len(x)), out, KANA_DB, "48k")
        seen[s] = True
        sounds[s] = {"group": group, "kana": [c for c in (hira, kata) if c], "sec": round(len(x) / cv.SR, 2)}
        heard = js.hear(out) if check else ""
        print(f"kana {k} -> {s}.mp3 {sounds[s]['sec']}s {os.path.getsize(out)}B {heard}", flush=True)
    for f in os.listdir(KANA_DIR):
        if f.endswith(".mp3") and f[:-4] not in sounds:
            os.remove(os.path.join(KANA_DIR, f))
            print("removed kana", f)
    man = {"format": "mp3", "voice": "kokoro " + voice, "path": "/assets/audio/language-hell/kana/<slug>.mp3",
           "sounds": dict(sorted(sounds.items())), "kana": kana_map}
    with open(os.path.join(KANA_DIR, "manifest.json"), "w", encoding="utf8") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("kana:", len(sounds), "clips")


def bake_lines(only, check):
    _install()
    lines = ja_lines()
    sl = slugs(sorted({x for v in lines.values() for x in v}))
    bad = []
    for who in sorted(lines):
        if only and who not in only:
            continue
        if who not in JA_VOICE:
            raise SystemExit("no Japanese voice for " + who)
        keep = set()
        for text in lines[who]:
            s = sl[text]
            if not s:
                print("skip (no slug)", who, text)
                continue
            k, seed = TWEAK.get((who, text), (1.0, None))
            base = cv.RECIPES[who][0]
            if k != 1.0:
                v = base["voice"]
                cv.RECIPES[who] = [dict(base, voice=(v[0], v[1], round(v[2] * k, 2)))]
            z, words = cv.render(who, text, 0, seed=seed)
            cv.RECIPES[who] = [base]
            out = os.path.join(LINES_DIR, who, s + ".mp3")
            mp3(z, words, out, TOWN_DB if who in TOWN else MONSTER_DB)
            keep.add(s)
            if check:
                heard = js.hear(out)
                print(f"  {who} {text} -> {heard}", flush=True)
                if not heard:
                    bad.append((who, text, heard))
        folder = os.path.join(LINES_DIR, who)
        for f in os.listdir(folder):
            if f.endswith(".mp3") and f[:-4] not in keep:
                os.remove(os.path.join(folder, f))
                print("removed", who, f)
        print("ok", who, len(keep), flush=True)
    voices = {w: sorted(f[:-4] for f in os.listdir(os.path.join(LINES_DIR, w)) if f.endswith(".mp3"))
              for w in sorted(os.listdir(LINES_DIR)) if os.path.isdir(os.path.join(LINES_DIR, w))}
    man = {"format": "mp3", "slug": "LANGUAGE_HELL_ROMAJI.clipSlug(line)",
           "source": "language-hell-ja-data.js" if os.path.exists(DATA_JA) else "sample lines",
           "voices": voices}
    with open(os.path.join(LINES_DIR, "manifest.json"), "w") as f:
        json.dump(man, f, indent=1)
        f.write("\n")
    if bad:
        print("silent per whisper:", bad)


def check_baked(only, per):
    """Whisper a few baked clips per voice; prints line -> heard for a human to compare."""
    lines = ja_lines()
    sl = slugs(sorted({x for v in lines.values() for x in v}))
    for who in sorted(lines):
        if only and who not in only:
            continue
        for text in lines[who][:per]:
            f = os.path.join(LINES_DIR, who, sl[text] + ".mp3")
            print(f"  {who:10s} {text}  ->  {js.hear(f) if os.path.exists(f) else 'MISSING'}", flush=True)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    check = "--check" in sys.argv
    if args and args[0] == "check":
        per = int(next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--per=")), 2))
        return check_baked(set(args[1:]), per)
    modes = {a for a in args if a in ("kana", "lines")} or {"kana", "lines"}
    only = {a for a in args if a not in ("kana", "lines")}
    if "kana" in modes:
        bake_kana(check)
    if "lines" in modes:
        bake_lines(only, check)


if __name__ == "__main__":
    main()
