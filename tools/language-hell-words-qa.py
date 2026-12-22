#!/usr/bin/env python3
"""Offline check of the word school's clips. Nothing is played or downloaded.

  <voice-lines venv>/bin/python tools/language-hell-words-qa.py out.json [--no-hear] [first word's number, default 0]

Per clip: length, seconds per letter, loudness, a sound before the word (the false "uh": something quiet, then a
pause, in the first 0.4 s), silence at the front, and what openai/whisper-small hears. A clip is listed when it falls
outside the first 72 words' own range, has a sound before it, or is heard as another word.
"""
import importlib.util, json, os, re, subprocess, sys
os.environ["HF_HUB_OFFLINE"] = "1"
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sp = importlib.util.spec_from_file_location("aq", f"{SITE}/tools/language-hell-audio-qa.py")
aq = importlib.util.module_from_spec(sp)
sp.loader.exec_module(aq)
import numpy as np  # noqa: E402

js = "globalThis.window={};require(process.argv[1]);console.log(JSON.stringify(window.LANGUAGE_HELL_WORDS.LESSONS.flatMap(l=>l.words)))"
WORDS = json.loads(subprocess.check_output(["node", "-e", js, SITE + "/assets/js/language-hell-words.js"]))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
first = int(args[1]) if len(args) > 1 else 0

# Written another way, the same sound.
SAME = {"write": "right", "hear": "here", "buy": "bye", "wear": "where", "sea": "see", "tea": "t", "melon": "mellon"}


def measure(w):
    x = aq.decode(f"{SITE}/assets/audio/language-hell/en-words/{w.replace(' ', '-')}.mp3").astype(np.float32)
    n = int(0.01 * aq.SR)
    db = 10 * np.log10((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12)
    loud = np.where(db > db.max() - 40)[0]
    # A pause of 40 ms or more within the first 0.4 s, with less than 0.15 s of sound in front of it.
    gaps = [(int(a), int(b)) for a, b in zip(loud, loud[1:]) if b - a > 4 and a < 40]
    pre = [b - a for a, b in gaps if a - loud[0] < 15]
    return {"w": w, "s": round(len(x) / aq.SR, 2), "per": round((loud[-1] - loud[0]) * 0.01 / len(w.replace(" ", "")), 3),
            "loud": round(float(10 * np.log10(np.mean(x[loud[0] * n:loud[-1] * n] ** 2) + 1e-12)), 1), "front": round(loud[0] * 0.01, 2), "uh": bool(pre), "raw": x}


rows = [measure(w) for w in WORDS]
if "--no-hear" not in sys.argv:
    import torch
    from transformers import pipeline
    torch.set_num_threads(4)
    asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="mps" if torch.backends.mps.is_available() else "cpu")
    for r in rows[first:]:
        r["heard"] = asr({"raw": np.concatenate([np.zeros(4800, np.float32), r["raw"], np.zeros(8000, np.float32)]), "sampling_rate": aq.SR},
                         generate_kwargs={"language": "english", "task": "transcribe"})["text"].strip()
ref = rows[:72]
lo = {k: min(r[k] for r in ref) for k in ("s", "loud", "front")}
hi = {k: max(r[k] for r in ref) for k in ("s", "loud", "front")}
for r in rows[first:]:
    del r["raw"]
    why = [f"{k} {r[k]} outside {lo[k]} to {hi[k]}" for k in lo if not lo[k] - 0.01 <= r[k] <= hi[k] + 0.01]
    if r["uh"]:
        why.append("a sound before the word")
    if "heard" in r and re.sub("[^a-z]", "", r["heard"].lower()) not in (re.sub("[^a-z]", "", r["w"].lower()), SAME.get(r["w"])):
        why.append(f"heard as \"{r['heard']}\"")
    r["why"] = why
    print(f"{r['w']:12} {r['s']:5.2f}s {r['loud']:6.1f} dB  {'; '.join(why)}", flush=True)
json.dump(rows[first:], open(args[0], "w"), indent=1)
print(sum(bool(r["why"]) for r in rows[first:]), "of", len(rows[first:]), "to listen to")
