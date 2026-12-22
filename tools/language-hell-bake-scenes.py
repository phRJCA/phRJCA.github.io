#!/usr/bin/env python3
"""The English scenes' voice clips (language-hell-en-scenes.js): each line once by its monster, once by the hero.

  <voice-lines venv>/bin/python tools/language-hell-bake-scenes.py [--cache=DIR] [--force] [who | who/line-slug ...]

The game's own recipes and loudness (voice-lines/creature_voices.py, level as in bake-voices.py), so the clips sound
like the characters' older ones. Writes only clips that are missing (all named ones with --force) to this checkout's
assets/audio/language-hell/voice-lines/<who>/ and rebuilds manifest.json. New takes of the plain voices are kept in
--cache (default $TMPDIR/lh-scene-takes), never in voice-lines/. Needs Metal (run outside a sandbox).
Nothing is played or downloaded. Check with tools/language-hell-scenes-qa.py.
"""
import json, os, subprocess, sys
os.environ["HF_HUB_OFFLINE"] = "1"
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.environ.get("LH_VOICE_LINES", "/Users/rjca/RJCA/RJCA-projects/voice-lines"))
import numpy as np  # noqa: E402
import creature_voices as cv  # noqa: E402

ROOT = SITE + "/assets/audio/language-hell/voice-lines"
LEVEL = -20.0  # MONSTER_DB of bake-voices.py: monsters and the hero
ARGS = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
PAUSE = 0.35  # a real stop between two sentences: Kokoro alone runs them together

# Lines whose plain take has a fault, by "who/slug":
#   lead  speak a lead-in and cut the line out at the pause after it (Kokoro's "uh" before a very short line)
#   hiss  cut Kokoro's hiss after a final vowel or nasal
#   say   what the voice program is given instead of the line (same words)
#   speed the character's voice at this speed
#   any recipe key (voice, formant, seed ...) replaces the character's own for this line
LEAD = {"lead": True}
FIX = {
    # an "uh" in front, measured against the same words after a lead-in
    "fallen/a-key": LEAD, "ghoul/what-are-these": LEAD, "warrior/which-station": LEAD,
    "corpse/hot-soup": LEAD, "corpse/is-it-fish": LEAD, "corpse/it-is-good": LEAD, "corpse/too-much-salt": LEAD,
    "corpse/yes-a-lot": LEAD, "corpse/in-my-soup": LEAD, "corpse/it-can-swim": LEAD,
    # a word heard as another one; heard right like this
    "warrior/tea-or-coffee": LEAD, "warrior/tea-please": LEAD, "warrior/here-take-it": LEAD,
    "fiend/i-like-fridays": LEAD,
    "bub/this-desk-is-mine": {"hiss": True},
    "fallen/more-cake": {"speed": 1.14}, "scavenger/no-the-cat-was-hungry": {"speed": 1.06},
    "ghoul/they-are-your-teeth": {"speed": 0.82}, "ghoul/are-they-good-teeth": {"speed": 0.78},
    "ghoul/thank-you-you-are-kind": {"speed": 0.91}, "zombie/is-my-hat-there-too": {"speed": 0.7},
    "skel-bow/an-arrow": {"speed": 1.05},
}


def slug(s):
    return "-".join("".join(c if c in "abcdefghijklmnopqrstuvwxyz'" else " " for c in s.lower()).split())


def lines():
    """[(who, text)] of every scene line, monsters first, then the hero's."""
    js = ("globalThis.window={};for(const f of ['data','i18n','en-scenes'])require(process.argv[1]+f+'.js');const o=[];"
          "window.LANGUAGE_HELL_EN_SCENES.each((l,who)=>o.push([who,l[0]]));console.log(JSON.stringify(o))")
    own = json.loads(subprocess.check_output(["node", "-e", js, SITE + "/assets/js/language-hell-"]))
    seen, out = set(), []
    for who, text in own + [["warrior", t] for _, t in own]:
        if (who, slug(text)) not in seen:
            seen.add((who, slug(text)))
            out.append((who, text))
    return out


plain = cv.tts_cache.synth


# A voice does not pause after every one of these: the first with a clear pause is used.
LEADS = ("The next line is: ", "Now listen to this... ", "I will say it now. ", "Here is the next one. ")


def cut_lead(y, alone):
    """The line without its lead-in: from the pause that leaves about as much speech as the line said alone."""
    h = int(0.01 * cv.SR)

    def loud(x):
        e = 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9)
        return np.where(e > e.max() - 40)[0]
    a, b = loud(alone), loud(y)
    want = a[-1] - a[0] + 1
    starts = [b[i + 1] for i in np.where(np.diff(b) >= 5)[0]]
    best = min(starts, key=lambda i: abs(b[-1] - i + 1 - want), default=None)
    if best is None or not 0.6 * want <= b[-1] - best + 1 <= 1.15 * want:
        return None
    y = y[max(0, best * h - int(0.03 * cv.SR)):].copy()
    n = int(0.01 * cv.SR)
    y[:n] *= np.linspace(0, 1, n)
    return y


def after_lead(engine, voice, speed, text, steps=16):
    alone = plain(engine, voice, speed, text, steps)
    for lead in LEADS:
        y = cut_lead(plain(engine, voice, speed, lead + text, steps), alone)
        if y is not None:
            return y
    raise ValueError("no pause after any lead-in: " + text)


def synth_with(fix):
    def synth(engine, voice, speed, text, steps=16):
        y = plain(engine, voice, speed, text, steps)
        if fix.get("lead"):
            y = after_lead(engine, voice, speed, text, steps)
        return cv.trim_end_hiss(y, text) if fix.get("hiss") else y
    return synth


def bake(who, text):
    fix = FIX.get(f"{who}/{slug(text)}", {})
    own = {k: v for k, v in fix.items() if k not in ("lead", "hiss", "say", "speed")}
    if len(cv.sentence_pieces(text)) > 1:
        own = {"pause": PAUSE, "pause_exact": True, **own}
    base = cv.RECIPES[who]
    if "speed" in fix:
        own["voice"] = (*base[0]["voice"][:2], fix["speed"])
    cv.RECIPES[who] = [{**base[0], **own}]
    cv.tts_cache.synth = synth_with(fix)
    try:
        z, words = cv.render(who, fix.get("say", text))
    finally:
        cv.RECIPES[who], cv.tts_cache.synth = base, plain
    cv.write_mp3(z, words, f"{ROOT}/{who}/{slug(text)}.mp3", LEVEL)


def manifest():
    path = ROOT + "/manifest.json"
    data = json.load(open(path))
    data["voices"] = {w: sorted(f[:-4] for f in os.listdir(f"{ROOT}/{w}") if f.endswith(".mp3"))
                      for w in sorted(os.listdir(ROOT)) if os.path.isdir(f"{ROOT}/{w}") and not w.startswith(".")}
    with open(path, "w") as f:
        f.write(json.dumps(data, indent=2) + "\n")


def main():
    import mlx.core as mx
    mx.set_cache_limit(1024 ** 3)  # else MLX keeps every buffer it ever used
    cv.tts_cache.CACHE = ARGS.get("cache") or os.path.join(os.environ.get("TMPDIR", "/tmp"), "lh-scene-takes")
    names = {a for a in sys.argv[1:] if not a.startswith("--")}
    n = 0
    for who, text in lines():
        name = f"{who}/{slug(text)}"
        if names and name not in names and who not in names:
            continue
        if os.path.exists(f"{ROOT}/{name}.mp3") and "--force" not in sys.argv:
            continue
        bake(who, text)
        n += 1
        print("ok", name, flush=True)
    manifest()
    print(f"{n} clips baked")


if __name__ == "__main__":
    main()
