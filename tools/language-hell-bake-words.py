#!/usr/bin/env python3
"""The English word school's clips: every word of language-hell-words.js and language-hell-sounds.js, once, in one voice (Kokoro af_heart).

  <voice-lines venv>/bin/python tools/language-hell-bake-words.py [out dir]

Writes <word>.mp3 (ice-cream.mp3) for the words that have no clip yet and prints a measurement of each.
Default out dir: assets/audio/language-hell/en-words. Nothing is played or downloaded.
"""
import importlib.util, json, os, subprocess, sys
os.environ.setdefault("HF_HUB_OFFLINE", "1")
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else SITE + "/assets/audio/language-hell/en-words"


def load(name):
    sp = importlib.util.spec_from_file_location(name, f"{SITE}/tools/{name}.py")
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    return m


bake = load("language-hell-bake-play-as")
qa = load("language-hell-audio-qa")
import numpy as np  # noqa: E402

# After the lead-in these would be said as "red" and as in "close by"; the school teaches the doing words.
SAID = {"read": "[read](/ɹˈid/)", "close": "[close](/klˈOz/)"}

js = "globalThis.window={};require(process.argv[1]);require(process.argv[2]);console.log(JSON.stringify([...new Set(window.LANGUAGE_HELL_WORDS.LESSONS.flatMap(l=>l.words).concat(Object.keys(window.LANGUAGE_HELL_SOUNDS.WORD)))]))"
words = json.loads(subprocess.check_output(["node", "-e", js, SITE + "/assets/js/language-hell-words.js", SITE + "/assets/js/language-hell-sounds.js"]))
os.makedirs(OUT, exist_ok=True)
cv = bake.cv


def say(w, path):
    """Said alone, Kokoro puts a short "uh" before many words (uh-tea, uh-ship). After a lead-in it does not:
    the word is cut out at the pause before it, the longest one in the line."""
    y = cv.tts_cache.synth("kokoro", "af_heart", 0.9, f"The next word is: {SAID.get(w, w)}.")
    h = int(0.01 * cv.SR)
    e = 20 * np.log10(np.sqrt((y[:len(y) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9)
    loud = np.where(e > e.max() - 45)[0]
    gaps = np.diff(loud)
    k = int(np.argmax(gaps))
    y = y[max(0, loud[k + 1] * h - int(0.03 * cv.SR)):].copy()
    n = int(0.01 * cv.SR)
    y[:n] *= np.linspace(0, 1, n)
    y = cv.trim_end_hiss(y, w)
    z = cv.ff(np.concatenate([y, np.zeros(int(0.12 * cv.SR), np.float32)]), "highpass=f=90")
    cv.write_mp3(z.astype(np.float32), (0, len(y)), path, bake.LEVEL)
    print(f"{w:12} pause {gaps[k] * 10} ms", end="  ")


for w in words:
    p = f"{OUT}/{w.replace(' ', '-')}.mp3"
    if not os.path.exists(p):
        say(w, p)
    x = qa.decode(p)
    n = int(qa.SR * 0.03)
    db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
    print(f"{w:12} {len(x) / qa.SR:5.2f}s start {db(x[:n]):6.1f} end {db(x[-n:]):6.1f} peak {abs(x).max():.2f} loud {db(x):6.1f}", flush=True)
