#!/usr/bin/env python3
"""Offline check of the English scenes' clips against each character's older clips. Nothing is played.

  <voice-lines venv>/bin/python tools/language-hell-scenes-qa.py [--json=out.json] [--no-hear] [who | who/line-slug ...]

Per clip: loudness of the clip, silence at both ends, longest silence inside, seconds per syllable, breath after the
hero's last sound, and what openai/whisper-small hears (word errors). A clip is listed when it falls outside its own
character's older clips (widened a little), or is heard worse than they are.
"""
import hashlib, importlib.util, json, os, sys
os.environ["HF_HUB_OFFLINE"] = "1"
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(name):
    sp = importlib.util.spec_from_file_location(name, f"{SITE}/tools/{name}.py")
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    return m


bake = load("language-hell-bake-scenes")
aq = load("language-hell-audio-qa")
import numpy as np  # noqa: E402
import qa_voice_lines as qv  # noqa: E402  (voice-lines/, on the path through bake)
import voice_measure as vm  # noqa: E402


def measure(who, name, text):
    path = f"{bake.ROOT}/{who}/{name}.mp3"
    m = aq.measure(path, f"voice-lines/{who}/{name}.mp3")
    x = aq.decode(path)
    n = int(0.01 * aq.SR)
    db = 10 * np.log10((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12)
    loud = np.where(db > -45)[0]
    m["gap"] = round(float((np.diff(loud).max() - 1) * 0.01), 2) if len(loud) > 1 else 0
    m["syl"] = vm.syllables(text)
    m["bytes"], m["text"] = os.path.getsize(path), text
    return m


def hear(rows):
    """Whisper on every clip not heard before; --json=x keeps what was heard in x.heard, by the clip's content."""
    path = bake.ARGS["json"] + ".heard" if "json" in bake.ARGS else os.devnull
    known = dict(json.loads(line) for line in open(path)) if os.path.exists(path) else {}
    asr = None
    for r in rows:
        file = f"{bake.ROOT}/{r['name']}.mp3"
        sha = hashlib.sha1(open(file, "rb").read()).hexdigest()
        if sha not in known:
            if asr is None:
                import torch
                from transformers import pipeline
                torch.set_num_threads(4)
                gpu = torch.backends.mps.is_available()  # one clip at a time: a batch ran out of memory
                asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="mps" if gpu else "cpu")
            known[sha] = asr({"raw": aq.decode(file).astype(np.float32), "sampling_rate": 16000},
                             generate_kwargs={"language": "english", "task": "transcribe"})["text"].strip()
            with open(path, "a") as f:
                f.write(json.dumps([sha, known[sha]]) + "\n")
        r["heard"] = known[sha]
        r["wer"] = round(qv.word_err(r["text"], r["heard"]), 2)


def main():
    names = {a for a in sys.argv[1:] if not a.startswith("--")}
    new = {(w, bake.slug(t)): t for w, t in bake.lines()}
    rows = []
    for who in sorted({w for w, _ in new}):
        old = {qv.slug(t): t for t in qv.game_lines()[who]}
        for f in sorted(os.listdir(f"{bake.ROOT}/{who}")):
            name = f[:-4]
            fresh = (who, name) in new
            text = new.get((who, name)) or old.get(name)
            if f.endswith(".mp3") and text and (not fresh or not names or who in names or f"{who}/{name}" in names):
                rows.append({"name": f"{who}/{name}", "fresh": fresh, **measure(who, name, text)})
    chosen = {r["who"] for r in rows if r["fresh"]}
    rows = [r for r in rows if r["who"] in chosen]
    # the hero has 90 older clips: every fourth is enough to compare with
    heroes = [r["name"] for r in rows if r["who"] == "warrior" and not r["fresh"]]
    rows = [r for r in rows if r["name"] not in heroes or heroes.index(r["name"]) % 4 == 0]
    if "--no-hear" not in sys.argv:
        hear(rows)
    bad = 0
    for who in sorted(chosen):
        old = [r for r in rows if r["who"] == who and not r["fresh"]]
        # seconds = a + b * syllables, from the older clips: the creature sounds are the fixed part
        b, a = np.polyfit([r["syl"] for r in old], [r["sec"] for r in old], 1)
        off = max(0.35, 1.3 * max(abs(r["sec"] - a - b * r["syl"]) for r in old))
        lim = {k: (min(r[k] for r in old), max(r[k] for r in old)) for k in ("level", "start_db", "end_db", "lead", "tail", "gap")}
        w = [r.get("wer", 0) for r in old]
        print(f"\n{who}: {len(old)} older clips; level {lim['level']}, start {lim['start_db']}, end {lim['end_db']}, "
              f"longest gap {lim['gap'][1]}, {a:.2f} s + {b:.2f} s a syllable (within {off:.2f}), word errors {np.mean(w):.2f} (worst {max(w)})")
        for r in [r for r in rows if r["who"] == who and r["fresh"]]:
            why = []
            two = len(bake.cv.sentence_pieces(r["text"])) - 1
            if r.get("empty") or r["level"] < -40: why.append("silent")
            elif not lim["level"][0] - 1.5 <= r["level"] <= lim["level"][1] + 1.5: why.append("loudness")
            if r["peak"] > -0.3: why.append("clipping")
            if r["start_db"] > max(-40, lim["start_db"][1] + 3): why.append("starts mid-sound")
            if r["end_db"] > -40: why.append("cut off")
            if r["lead"] > lim["lead"][1] + 0.1 or r["tail"] > lim["tail"][1] + 0.1: why.append("silence at an end")
            if r["gap"] > max(lim["gap"][1] + 0.1, 0.5 if two else 0.3): why.append(f"silence inside {r['gap']}")
            d = r["sec"] - a - b * r["syl"] - 2 * bake.PAUSE * two  # the pause, and a second sentence end said slowly
            if abs(d) > off: why.append(f"{d:+.2f} s against its older clips")
            if r.get("breath_post", 0) > 0.15: why.append(f"breath at the end {r['breath_post']}")
            if r.get("wer", 0) > 0: why.append("heard differently")
            bad += bool(why)
            print(f"  {'?' if why else ' '} {r['name'].split('/')[1]:36} {r['sec']:.2f}s lvl {r['level']} start {r['start_db']} end {r['end_db']} gap {r['gap']}"
                  + (f" heard {r['heard']!r}" if r.get("wer") else "") + (f"  <- {', '.join(why)}" if why else ""))
    fresh = [r for r in rows if r["fresh"]]
    print(f"\n{len(fresh)} new clips, {sum(r['bytes'] for r in fresh) / 1e6:.2f} MB, {bad} to look at")
    if "json" in bake.ARGS:
        json.dump(rows, open(bake.ARGS["json"], "w"), indent=1, default=float)


if __name__ == "__main__":
    main()
