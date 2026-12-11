#!/usr/bin/env python3
"""Bake the play-as mini-game character clips (Wick, Brook, Bram, Vesper), English and Japanese.

Lines: assets/js/language-hell-chars.js, LINES[id][en|ja][key] (Japanese lines are kana).
Out:   assets/audio/language-hell/play-as/<id>/<en|ja>/<key>.mp3 + play-as/manifest.json
Level: like the town clips: speech at -22 dB active level, alimiter 0.84 with level=0, mono 22.05 kHz.
Voices: installed Kokoro voices only (English through voice-lines/creature_voices.py like the town NPCs,
Japanese through tools/ja_voice/ja_synth.py). 琴詠ニア (VOICEVOX) stays the kana school's voice only.

usage (outside a sandbox: Kokoro needs Metal):
  /Users/rjca/RJCA/RJCA-projects/voice-lines/.venv-ai/bin/python tools/language-hell-bake-play-as.py [id ...]
      [--chars=path/to/language-hell-chars.js] [--try='{"wick": {"en": {...recipe...}}}'] [--out=DIR]
  --try   render candidate recipes instead of the chosen ones (into --out, default $TMPDIR/play-as-try)
Then run tools/language-hell-audio-qa.py play-as for breathy / cut-off clips.
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(HERE, "ja_voice"))
import ja_synth as js  # noqa: E402  (puts voice-lines on sys.path)
import creature_voices as cv  # noqa: E402

ARGS = {a.split("=", 1)[0][2:]: a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--") and "=" in a}
CHARS_JS = ARGS.get("chars") or os.path.join(SITE, "assets", "js", "language-hell-chars.js")
OUT = os.path.join(SITE, "assets", "audio", "language-hell", "play-as")
LEVEL = -22.0  # the town clips' level

# One voice per character and language, none shared with the hero or a town NPC, none breathy
# (audio QA: WORLD aperiodicity in voiced parts stays near the clean takes).
VOICES = {
    # bright, bouncy kid candle spirit: a young woman's voice raised to a child's pitch (~230 Hz), lively melody.
    # (am_puck raised read as a teen and blurred "Oops" / "Ooh"; the WORLD body is clean on this voice.)
    "wick": {
        "en": dict(voice=("kokoro", "af_sky", 1.08), world=True, pitch=1.3, formant=1.06, inton=1.3,
                   fx="highpass=f=120"),
        "ja": dict(voice=("kokoro-ja", "jf_tebukuro", 1.08), fx="highpass=f=120"),  # high and bright (~370 Hz)
    },
    # calm, kind young woman, quietly competitive: warm and clear (af_heart left breath after two lines)
    "brook": {
        "en": dict(voice=("kokoro", "af_sarah", 0.95), fx="highpass=f=90",
                   lines={"Brook. Nice to meet you.": dict(voice=("kokoro", "af_sarah", 0.92))}),  # 0.95: "Brooks"
        "ja": dict(voice=("kokoro-ja", "jf_alpha", 0.95), fx="highpass=f=90"),
    },
    # loud, proud festival drummer: deep, energetic man. Plain voices: pitched down (WORLD or asetrate) both
    # left breath after the words. jm_kumo is Kokoro's only Japanese man (the hero's too): Bram is faster.
    "bram": {
        "en": dict(voice=("kokoro", "am_fenrir", 1.02), fx="highpass=f=70,equalizer=f=160:width_type=h:width=120:g=2"),
        "ja": dict(voice=("kokoro-ja", "jm_kumo", 1.06), fx="highpass=f=70,equalizer=f=160:width_type=h:width=120:g=2",
                   lines={"まだ いける。ふんばれ。": dict(voice=("kokoro-ja", "jm_kumo", 1.1)),  # 1.06: whispered れ
                          "きに するな。つぎだ。": dict(voice=("kokoro-ja", "jm_kumo", 1.14))}),  # 1.06: breath after だ
    },
    # quick courier, playful and bright with a light smug charm: a bit higher and younger than the plain voices
    # (user: "a bit cuter, but not too much"), WORLD pitch x1.15 (en ~240 Hz, ja ~260 Hz) with the formants
    # nearly kept (x1.03), livelier melody. The raised takes measure cleaner than the plain ones (aperiodicity
    # 0.31 / 0.22 vs 0.35 / 0.27). Unused higher voices (af_aoede, af_jessica) were lower; jf_gongitsune is the herbalist.
    "vesper": {
        "en": dict(voice=("kokoro", "bf_isabella", 1.0), world=True, pitch=1.15, formant=1.03, inton=1.2,
                   fx="highpass=f=110"),
        "ja": dict(voice=("kokoro-ja", "jf_nezumi", 1.1), world=True, pitch=1.15, formant=1.03, inton=1.2,
                   fx="highpass=f=110"),
    },
}


# A real stop between sentences (each sentence is synthesised on its own: Kokoro runs "ブルックです。よろしく。"
# together), paced per character; Japanese 、 gets a short break too. English commas stay inside the sentence
# (Kokoro phrases them itself). pause_exact trims the TTS silence around each piece so the gap is the pause.
PAUSE = {"wick": 0.25, "brook": 0.35, "bram": 0.28, "vesper": 0.3}
JA_COMMA_PAUSE = 0.15


# A one-word first sentence spoken alone can grow a vowel or change in Kokoro ("Lost." -> "Lostie",
# "Steady." -> "Study"). These are spoken with a comma instead (the right words) and the
# comma's short dip is then opened to the character's pause (open_gap), so the stop is still there.
SAY = {"Steady. You can do this.": "Steady, you can do this.",
       # Vesper's "I'm watching." ended in an extra vowel heard as "I'm watching you" at every speed
       "You can do it. I'm watching.": "You can do it. I am watching."}


def open_gap(z, words, sec):
    """Widen the quietest stretch in the first half of the speech (the comma) to `sec` of silence."""
    import numpy as np
    a, b = words
    h = int(0.01 * cv.SR)
    seg = z[a:b]
    db = 10 * np.log10((seg[:len(seg) // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12)
    lo = db < db.max() - 25
    best, run, end = 0, 0, 0
    for i in range(int(0.15 / 0.01), len(db) // 2 + 10):  # after the first word starts, before the half
        run = run + 1 if i < len(lo) and lo[i] else 0
        if run > best:
            best, end = run, i
    if not best:
        raise SystemExit("no comma dip found")
    mid = a + (end - best // 2) * h
    pad = np.zeros(max(0, int(sec * cv.SR) - best * h), z.dtype)
    return np.concatenate([z[:mid], pad, z[mid:]]), (a, b + len(pad))


def lines():
    code = ("const vm=require('vm'),fs=require('fs');const c={window:{}};c.globalThis=c;vm.createContext(c);"
            "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);"
            "const o=Object.values(c.window).find(v=>v&&v.LINES);console.log(JSON.stringify((o||c).LINES))")
    return json.loads(subprocess.check_output(["node", "-e", code, CHARS_JS]))


def install():
    orig = cv.tts_cache.synth

    def synth(engine, voice, speed, text, steps=16):
        if engine == "kokoro-ja":
            return js.synth(voice, speed, text)
        return orig(engine, voice, speed, text, steps)

    cv.tts_cache.synth = synth


def bake_one(recipe, text, path):
    name = "_play_as"
    cv.RECIPES[name] = [recipe]
    cv.HUMANS.add(name)  # no creature body; a WORLD voice body only when the recipe says world=True
    if text in SAY and SAY[text].count(",") > text.count(","):  # comma form: one take, then the gap opened
        cv.RECIPES[name] = [dict(recipe, pause=0)]
        z, words = cv.render(name, SAY[text], 0)
        z, words = open_gap(z, words, recipe["pause"])
    else:
        z, words = cv.render(name, SAY.get(text, text), 0)
    cv.write_mp3(z, words, path, LEVEL)
    if os.path.getsize(path) < 1500:
        raise SystemExit("silent clip: " + path)


def main():
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    trying = json.loads(ARGS["try"]) if "try" in ARGS else None
    out = ARGS.get("out") or (os.path.join(os.environ.get("TMPDIR", "/tmp"), "play-as-try") if trying else OUT)
    install()
    L = lines()
    man = {"format": "mp3", "path": "/assets/audio/language-hell/play-as/<id>/<en|ja>/<key>.mp3",
           "source": "language-hell-chars.js LINES", "level_db": LEVEL, "voices": {}, "clips": {}}
    for cid in sorted(L):
        if only and cid not in only:
            continue
        for lang in sorted(L[cid]):
            recipe = (trying or {}).get(cid, {}).get(lang) or VOICES[cid][lang]
            recipe = dict(recipe, voice=tuple(recipe["voice"]))
            recipe.setdefault("pause", PAUSE[cid])
            recipe.setdefault("pause_exact", True)
            if lang == "ja":
                recipe.setdefault("comma_pause", JA_COMMA_PAUSE)
            else:
                recipe.setdefault("trim_hiss", True)  # Kokoro's hiss after a final vowel / nasal ("I won." -> "I want")
            for key, text in L[cid][lang].items():
                path = os.path.join(out, cid, lang, key + ".mp3")
                os.makedirs(os.path.dirname(path), exist_ok=True)
                bake_one(recipe, text, path)
                man["clips"].setdefault(cid, {}).setdefault(lang, []).append(key)
            v = recipe["voice"]
            man["voices"].setdefault(cid, {})[lang] = f"kokoro {v[1]} x{v[2]}" + (
                f", pitch x{recipe.get('pitch', 1.0)}" if recipe.get("world") else "")
            print("ok", cid, lang, len(L[cid][lang]), man["voices"][cid][lang], flush=True)
    if not trying and not only:
        with open(os.path.join(out, "manifest.json"), "w") as f:
            json.dump(man, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print("manifest", os.path.join(out, "manifest.json"))


if __name__ == "__main__":
    main()
