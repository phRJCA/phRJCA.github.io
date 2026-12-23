#!/usr/bin/env python3
"""Judge Language Hell's Japanese voice lines without ears: measurements on the finished clips, and two listeners.

  measure [who ...] [--dir=DIR] [--json=out.json]   every clip (nothing is played):
      u_ms      voiced "u" after the last s of a line in です / ます (de-su); under 40 ms is des
      falls     accents that still fall after the effects / accents that should (needs the marks of the bake)
      speed     morae a second without the pauses;  f0, range, bright: the voice, side by side
  hear [who ...] [--dir=DIR] [--json=out.json] [--by=qwen|whisper]   what a speech recogniser writes, compared by
      sound with the line (needs Metal, so run it outside a sandbox). qwen = Qwen3-ASR-0.6B (small, for everything);
      whisper = whisper-large-v3-turbo, for a second opinion: --missed=qwen.json hears only what qwen got wrong and
      a tenth of the rest
DIR has <who>/<slug>.mp3 like voice-lines-ja. Run with voice-lines/.venv-ai/bin/python.
"""
import os
for _k in ("OMP_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OPENBLAS_NUM_THREADS"):  # helpers share the machine
    os.environ.setdefault(_k, "1")
import hashlib  # noqa: E402
import json  # noqa: E402
import re  # noqa: E402
import subprocess  # noqa: E402
import sys  # noqa: E402
import tempfile  # noqa: E402
import time  # noqa: E402

import numpy as np  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
SR = 16000
HEARD_DIR = os.environ.get("LH_JA_HEARD") or os.path.join(tempfile.gettempdir(), "lh-ja-heard")


def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ar", str(sr), "-ac", "1", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def voiced_u(x):
    """ms of voice after the last s (lh-ui's measure): the u of です / ます when it is said."""
    n, h = int(0.025 * SR), int(0.005 * SR)
    if len(x) < n * 2:
        return 0.0
    fr = np.lib.stride_tricks.sliding_window_view(x, n)[::h] * np.hanning(n)
    P = np.abs(np.fft.rfft(fr, 1024)) ** 2
    f = np.fft.rfftfreq(1024, 1 / SR)
    e = P.sum(1) + 1e-12
    db = 10 * np.log10(e)
    sib = (P[:, f > 3500].sum(1) / e > 0.5) & (db > db.max() - 45)
    runs, i = [], 0
    while i < len(sib):
        j = i
        while j < len(sib) and sib[j]:
            j += 1
        if j - i >= 6:
            runs.append((i, j))
        i = j + 1
    if not runs:
        return float("nan")
    lo, hi = SR // 400, SR // 61
    count = 0
    for k in range(runs[-1][1], len(fr)):
        w = fr[k] - fr[k].mean()
        ac = np.fft.irfft(np.abs(np.fft.rfft(w, 2048)) ** 2)[:hi + 1]
        if db[k] > db.max() - 30 and not sib[k] and ac[lo:hi].max() / (ac[0] + 1e-12) > 0.45:
            count += 1
    return count * 5.0


def pitch(y, sr, ms):
    """WORLD's quick tracker with its refinement: judging does not need the slow one the recipes use."""
    import pyworld
    f0, t = pyworld.dio(y, sr, f0_floor=45, f0_ceil=600, frame_period=ms)
    return pyworld.stonemask(y, f0, t, sr), t


def melody(x, marks, sr=24000):
    """The finished melody against the intended one: pitch of every spoken mora, which accents still fall, and how
    loud the voice is inside vowels that should be silent (dB under the spoken ones; a real silent vowel: < -15)."""
    y = x.astype(np.float64)
    f0, _ = pitch(y, sr, 5.0)
    med = np.median(f0[f0 > 0]) if (f0 > 0).any() else 100.0
    st = []
    for m in marks:
        v = f0[int(m["vowel"] / 0.005):int(m["end"] / 0.005)]
        v = v[v > 0]
        st.append(None if m["silent"] or len(v) < 3 else float(12 * np.log2(np.median(v) / med)))
    # a voice with an octave below it (Bub) makes the tracker jump by octaves; the aim says which one is meant
    aim = [12 * m["pitch"] / np.log(2) if m["pitch"] > 0 else None for m in marks]
    pair = [(k, a) for k, a in enumerate(aim) if a is not None and st[k] is not None]
    if pair:
        off = np.median([st[k] - a for k, a in pair])
        for k, a in pair:
            d = st[k] - a - off
            st[k] -= 12 * round(d / 12) if abs(d) > 9 else 0  # 8 or less is a real, deep fall
    good, lost = 0, []
    for i, m in enumerate(marks):
        if not m["falls"]:
            continue
        rest = [k for k in range(i + 1, len(marks)) if marks[k]["phrase"] == m["phrase"] and st[k] is not None and not marks[k].get("rises")]
        if not rest or st[i] is None or (len(rest) == 1 and rest[0] == i + 1 and marks[i + 1]["text"] in "ンイ"):
            continue  # it falls into a silent vowel (です, ます): nothing to hear after it
        # the peak often comes one mora late in real speech (なんで: high on な and ん, low on で)
        drop = max(st[i], st[i + 1] if len(rest) > 1 and st[i + 1] is not None else -99) - min(st[k] for k in rest)
        if drop >= 1.5:
            good += 1
        else:
            lost.append(f"{''.join(k['text'] for k in marks if k['phrase'] == m['phrase'])}: {m['text']} {drop:+.1f}")
    pair = [(a, 12 * m["pitch"] / np.log(2)) for a, m in zip(st, marks) if a is not None and m["pitch"] > 0 and not m.get("rises")]
    fit = float(np.corrcoef(np.array(pair).T)[0, 1]) if len(pair) > 3 else None
    X = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / sr)
    X[(f < 60) | (f > 500)] = 0
    low = np.fft.irfft(X, len(y)) ** 2
    part = lambda m: low[int((m["vowel"] if not m["silent"] else m["at"] + 0.02) * sr):int((m["end"] - 0.01) * sr)]  # noqa: E731
    spoken = [part(m).mean() for m in marks if not m["silent"] and len(part(m))]
    hush = [10 * np.log10(np.median(part(m)) / np.median(spoken) + 1e-9) for m in marks if m["silent"] and len(part(m)) > 200]
    return dict(st=st, falls=good, lost=lost, fit=fit, hush=[round(float(h), 1) for h in hush])


def voice(x, sr=SR):
    import pyworld
    y = x.astype(np.float64)
    f0, t = pitch(y, sr, 10.0)
    sp = pyworld.cheaptrick(y, f0, t, sr)
    v = f0 > 0
    if v.sum() < 5:
        return dict(f0=0, range=0, bright=0)
    st = 12 * np.log2(f0[v] / np.median(f0[v]))
    fr = np.linspace(0, sr / 2, sp.shape[1])
    s = sp[v] * (fr > 80)
    env = np.log(sp[v] + 1e-12).mean(0)  # the average spectrum in 24 steps: the colour of the voice
    env = np.array([c.mean() for c in np.split(env[4:4 + (len(env) - 4) // 24 * 24], 24)])
    return dict(env=[round(float(e), 3) for e in env - env.mean()], f0=float(np.median(f0[v])), range=float(np.percentile(st, 90) - np.percentile(st, 10)),
                bright=float(np.median((s * fr).sum(1) / s.sum(1))))


def one(job):
    path, who, slug, line, marks = job
    x = load(path)
    r = dict(who=who, slug=slug, line=line, sec=len(x) / SR, peak=float(np.abs(x).max()))
    if marks:
        y = load(path, 24000)[int(marks["start"] * 24000):int(marks["stop"] * 24000)]
        ms = marks["marks"]
        r.update(melody(y, ms))
        said = sum(m["end"] - m["at"] for m in ms)
        r["speed"] = len(ms) / said
        x = x[int(marks["start"] * SR):int(marks["stop"] * SR)]
    e = (x[:len(x) // 320 * 320].reshape(-1, 320) ** 2).mean(1)
    loud = e[e > 10 ** -4.5]
    r["level"] = float(10 * np.log10(loud.mean())) if len(loud) else -99.0
    if marks:  # only the last sound: a soft final s must not make it count from an earlier one
        x_u = x[max(0, int((marks["marks"][-1]["at"] - 0.06) * SR)):]
    else:
        x_u = x
    r["u_ms"] = voiced_u(x_u) if re.search("(です|ます)[。！]?$", line) else None
    r.update(voice(x))
    return r


def opt_all(folder):
    return os.path.basename(folder.rstrip("/")) != "voice-lines-ja"


def jobs(folder, only):
    import bake_ja as b
    lines = b.ja_lines()
    sl = b.slugs(sorted({x for v in lines.values() for x in v}))
    notes = os.path.join(folder, "marks") if opt_all(folder) else b.MARKS_DIR  # written by bake_ja.record
    for who in sorted(lines):
        if only and who not in only:
            continue
        for t in sorted(sl) if opt_all(folder) else lines[who]:  # a try-out folder: any voice may say any line
            f = os.path.join(folder, who, sl[t] + ".mp3")
            if os.path.exists(f):
                n = os.path.join(notes, who, sl[t] + ".json")
                yield f, who, sl[t], t, json.load(open(n)) if os.path.exists(n) else None


def fold(text):
    """Any Japanese spelling -> its sounds, through VOICEVOX's reader (kanji, kana and digits compare alike)."""
    import bake_ja as b
    t = re.sub(r"[\s、。？！?!,.・「」…]", "", text)
    t = re.sub("何(?=[でのとじ])", "なん", t)  # the reader says なに
    if not t:
        return ""
    try:
        return b.sounds(b._voicevox().create_audio_query(t, 8).kana)
    except Exception:  # noqa: BLE001  (a transcript the reader cannot take, such as English)
        return t


def errors(want, got):
    d = list(range(len(got) + 1))
    for i, a in enumerate(want, 1):
        prev, d[0] = d[0], i
        for j, c in enumerate(got, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (a != c))
    return d[-1]


def listener(name):
    if name == "whisper":
        import torch
        from transformers import pipeline
        p = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", dtype=torch.float16,
                     device="mps" if torch.backends.mps.is_available() else "cpu")
        return lambda xs: [r["text"] for r in p([{"raw": x, "sampling_rate": SR} for x in xs], batch_size=4,
                                                generate_kwargs={"language": "ja", "task": "transcribe"})]
    from mlx_audio.stt.utils import load_model
    m = load_model("Qwen/Qwen3-ASR-0.6B")
    return lambda xs: [m.generate(x, language="Japanese").text for x in xs]


def listen(name, todo):
    """What the listener writes for each clip. Kept in HEARD_DIR by the clip's content, so that a run that was stopped
    goes on where it was, and only clips that changed are heard again."""
    os.makedirs(HEARD_DIR, exist_ok=True)
    notes = [os.path.join(HEARD_DIR, name + "-" + hashlib.sha1(open(t[0], "rb").read()).hexdigest()[:20]) for t in todo]
    left = [i for i, n in enumerate(notes) if not os.path.exists(n)]
    hear = listener(name) if left else None
    for k in range(0, len(left), 4):
        xs = []
        for i in left[k:k + 4]:
            x, marks = load(todo[i][0]), todo[i][4]
            if marks:  # the words only: recognisers turn groans and clacks into words
                x = x[max(0, int((marks["start"] - 0.05) * SR)):int((marks["stop"] + 0.05) * SR)]
            xs.append(np.pad(x, SR // 4))
        for go in range(5):
            try:
                got = hear(xs)
                break
            except RuntimeError as e:  # a busy Mac: the graphics chip gives up on the work now and then
                if go == 4 or "GPU" not in str(e):
                    raise
                time.sleep(5)
        for i, t in zip(left[k:k + 4], got):
            with open(notes[i], "w", encoding="utf8") as f:
                f.write(t)
        if k % 100 == 0:
            print(f"  heard {k + len(xs)} of {len(left)}", file=sys.stderr, flush=True)
    return [open(n, encoding="utf8").read() for n in notes]


def closest(rows):
    """Each voice's nearest neighbour. 1 = as far as 4 semitones of pitch, or a 4 dB change of colour, or 1.5 morae/s."""
    mid = {}
    for who in sorted({r["who"] for r in rows}):
        R = [r for r in rows if r["who"] == who and r.get("env")]
        if R:
            mid[who] = np.concatenate([[12 * np.log2(np.median([r["f0"] for r in R])) / 4],
                                       np.mean([r["env"] for r in R], 0) * 4.34 / 4 / np.sqrt(24),
                                       [np.median([r.get("speed", 6.5) for r in R]) / 1.5]])
    for a in mid:
        d = sorted((float(np.linalg.norm(mid[a] - mid[c])), c) for c in mid if c != a)
        if d:
            print(f"  {a:11s} nearest {d[0][1]} {d[0][0]:.2f}, then {d[1][1] if len(d) > 1 else '-'} {d[1][0] if len(d) > 1 else 0:.2f}")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    import bake_ja as b
    import ja_read
    folder, only = opt.get("dir", b.LINES_DIR), set(args[1:])
    todo = list(jobs(folder, only))
    rows = []
    if args[0] == "measure":
        if "part" in opt:  # one of the helpers below
            json.dump([one(j) for j in todo[int(opt["part"])::3]], open(opt["json"], "w"))
            return
        with tempfile.TemporaryDirectory() as d:  # three processes at a time (no process pool: sandboxes refuse those)
            ps = [subprocess.Popen([sys.executable, "-W", "ignore", __file__, *args, "--dir=" + folder, f"--part={i}",
                                    f"--json={d}/{i}"]) for i in range(3)]
            if any([p.wait() for p in ps]):
                raise SystemExit("a measuring process failed")
            rows = [r for i in range(3) for r in json.load(open(f"{d}/{i}"))]
        print(f"{'':11s}clips  u ms: median, over 40   falls kept  fit   hush  mora/s   f0  range  bright  level  peak")
        for who in sorted({r["who"] for r in rows}):
            R = [r for r in rows if r["who"] == who]
            u = [r["u_ms"] for r in R if r["u_ms"] is not None and r["u_ms"] == r["u_ms"]] or [0]
            med = lambda k: np.median([r[k] for r in R if k in r] or [0])  # noqa: E731
            kept, lost = sum(r.get("falls", 0) for r in R), sum(len(r.get("lost", [])) for r in R)
            print(f"{who:11s}{len(R):4d}  {np.median(u):8.0f} {sum(v > 40 for v in u):4d}/{len(u):<4d} {kept:7d}/{kept + lost:<4d}{np.mean([r['fit'] for r in R if r.get('fit')] or [0]):5.2f}{np.median([h for r in R for h in r.get('hush', [])] or [0]):7.1f}"
                  f"{med('speed'):7.1f} {med('f0'):6.0f} {med('range'):5.1f} {med('bright'):6.0f} {med('level'):7.1f} {max(r['peak'] for r in R):5.2f}")
        closest(rows)
    else:
        if "missed" in opt:  # only what the other listener got wrong, and every tenth of the rest
            bad = {(r["who"], r["slug"]) for r in json.load(open(opt["missed"])) if r["errors"]}
            todo = [t for i, t in enumerate(todo) if (t[1], t[2]) in bad or i % 10 == 0]
        by = opt.get("by", "qwen")
        bare = lambda t: re.sub(r"[\s、。？！?!,.・「」…]", "", t or "")  # noqa: E731
        for (f, who, slug, line, marks), got in zip(todo, listen(by, todo)):
            want = b.sounds(line, True)
            spelt = {bare(line), *map(bare, ja_read.spellings(line))}
            n = 0 if bare(got) in spelt else errors(want, fold(got))
            rows.append(dict(who=who, slug=slug, line=line, heard=got.strip(), errors=n, of=len(want)))
            if n:
                print(f"{who:11s}{line}  ->  {got.strip()}  ({n}/{len(want)})", flush=True)
        for who in sorted({r["who"] for r in rows}):
            R = [r for r in rows if r["who"] == who]
            print(f"{who:11s} right {sum(not r['errors'] for r in R)}/{len(R)}, sounds wrong {sum(r['errors'] for r in R) / sum(r['of'] for r in R):.1%}")
    if "json" in opt:
        json.dump(rows, open(opt["json"], "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
