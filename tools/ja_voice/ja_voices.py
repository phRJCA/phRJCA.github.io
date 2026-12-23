"""The Japanese voices of Language Hell's hero, monsters and townspeople.

A line is read by ja_read (standard accent and silent vowels), spoken by a plain adult VOICEVOX voice with its melody
turned down, and then given the creature's body and signature sounds by voice-lines/creature_voices.py, as in English.

VOICES[who]:
  is      how they speak, in one line
  style   VOICEVOX style id (CREDIT has the characters)
  speed   VOICEVOX speed; 1.0 is about 8 morae a second, natural talk is 6 to 8, the slow ones about 5
  melody  intonation_scale: 1 = as VOICEVOX says it (rather lively), 0 = flat
  lift    pitch_scale (0.1 = about 7 % higher), for voices without a creature body
  stop    seconds of silence after a sentence, and at a comma
  body    creature_voices recipe: pitch, formant, breath, growl (sub, rough), rattle, sounds before and after, fx
"""
import hashlib
import json
import os
import tempfile

import numpy as np

import ja_synth  # noqa: F401  (puts voice-lines on sys.path)
import creature_voices as cv

# Each character's terms ask for "VOICEVOX:<name>" on the page (footer of apps/language-hell/index.html).
CREDIT = "VOICEVOX:青山龍星、VOICEVOX:中部つるぎ、VOICEVOX:九州そら、VOICEVOX:満別花丸、VOICEVOX:猫使アル"
# The clean speech, kept so that a new body or a stopped bake does not speak the lines again (not part of the site)
SPEECH_DIR = os.environ.get("LH_JA_SPEECH") or os.path.join(tempfile.gettempdir(), "lh-ja-speech")
HOP = 256 / 24000  # VOICEVOX rounds every sound to its frames

# Not good for this game: 青山龍星 84 (calm) whispers the last sounds of short words, 中部つるぎ 97 (timid) blurs them.
RYUSEI, HOT, GRUMPY, GLAD, SAD = 13, 81, 82, 83, 85               # 青山龍星, a deep grown man
TSURUGI, HUSHED = 94, 96                                          # 中部つるぎ, a low, straight voice
SORA, BOY, ARU, ARU_CALM = 16, 73, 55, 56                         # 九州そら, 満別花丸 (boy), 猫使アル

HELMET = "aecho=0.85:0.5:3.3|7.1:0.3|0.18,equalizer=f=850:width_type=h:width=350:g=2.5"
VOICES = {
    "warrior": dict(
        **{"is": "The hero: the learner's model. A grown man, clear, even and unhurried; no effects."},
        style=RYUSEI, speed=0.86, melody=0.9, lift=0.08, stop=(0.4, 0.18), body=dict(fx="highpass=f=70")),
    "zombie": dict(
        **{"is": "Bob the zombie: slow, sleepy and kind."},
        style=SAD, speed=0.72, melody=0.8, stop=(0.5, 0.28),
        body=dict(pitch=0.76, formant=0.88, breath=0.05, sub=0.08, rough=0.1,
                  pre=[("groan_pre", 0.4)], post=[("groan", 0.45)],
                  fx="highpass=f=55,equalizer=f=180:width_type=h:width=120:g=2,lowpass=f=7500,aecho=0.8:0.35:24:0.12")),
    "bub": dict(
        **{"is": "Bub, the boss: a big manager who enjoys his own voice."},
        style=GLAD, speed=0.76, melody=1.1, stop=(0.45, 0.25),
        body=dict(pitch=0.98, formant=0.82, octave=0.18, sub=0.08, rough=0.12,
                  pre=[("rumble_long", 0.6)], post=[("growl_big", 0.45)],
                  fx="equalizer=f=110:width_type=h:width=90:g=3,acompressor=threshold=-22dB:ratio=3:attack=5:release=90,"
                     "aecho=0.8:0.3:55|110:0.16|0.09")),
    "captain": dict(
        **{"is": "The Skeleton Knight: formal and measured, from inside a helmet."},
        style=RYUSEI, speed=0.78, melody=0.8, stop=(0.45, 0.25),
        body=dict(pitch=1.02, formant=0.95, breath=0.05, rattle=(13, 0.1),
                  pre=[("clank", 0.45)], post=[("clacks_heavy", 0.35)], fx="highpass=f=80," + HELMET)),
    "corpse": dict(
        **{"is": "The Axe Skeleton: heavy; every word is weight to lift."},
        style=GRUMPY, speed=0.74, melody=0.7, stop=(0.5, 0.28),
        body=dict(pitch=0.84, formant=0.98, breath=0.05, sub=0.15, rough=0.25, rattle=(12, 0.2),
                  pre=[("clacks_heavy", 0.5)], post=[("groan_short", 0.4)],
                  fx="highpass=f=100,equalizer=f=1800:width_type=h:width=600:g=4,aecho=0.7:0.25:20:0.1")),
    "skeleton": dict(
        **{"is": "The Skeleton: dry and polite, with a loose jaw."},
        style=TSURUGI, speed=0.88, melody=0.75, stop=(0.4, 0.2),
        body=dict(pitch=0.82, formant=1.02, breath=0.05, rattle=(17, 0.28),
                  pre=[("clacks", 0.55)], post=[("clacks", 0.5)],
                  fx="highpass=f=300,equalizer=f=2400:width_type=h:width=700:g=4")),
    "skel-bow": dict(
        **{"is": "The archer: thin and distant, as if from across the hall."},
        style=ARU_CALM, speed=0.8, melody=0.7, stop=(0.45, 0.22),
        body=dict(pitch=0.95, formant=1.12, breath=0.05, rattle=(21, 0.07),
                  pre=[("clacks_light", 0.4)], post=[("exhale_thin", 0.3)],
                  fx="highpass=f=380,equalizer=f=5200:width_type=h:width=2000:g=2,aecho=0.7:0.3:45|90:0.14|0.08")),
    "carver": dict(
        **{"is": "The Goblin: quick and streetwise, talks through his nose."},
        style=HOT, speed=0.98, melody=0.85, stop=(0.35, 0.15),
        body=dict(pitch=1.25, formant=1.12, sub=0.15, rough=0.2,
                  pre=[("growl_short", 0.45)], post=[("snicker", 0.4)],
                  fx="highpass=f=110,equalizer=f=1300:width_type=h:width=500:g=4")),
    "ghoul": dict(
        **{"is": "The Ghoul: quiet, courteous, in no hurry."},
        style=HUSHED, speed=0.72, melody=0.75, stop=(0.5, 0.28),
        body=dict(pitch=0.8, formant=0.93, breath=0.12,
                  pre=[("inhale", 0.3)], post=[("exhale", 0.4)],
                  fx="highpass=f=90,equalizer=f=3200:width_type=h:width=900:g=2,aecho=0.6:0.25:70:0.1")),
    "scavenger": dict(
        **{"is": "The Scavenger: twitchy, eager to please, always sniffing."},
        style=TSURUGI, speed=0.98, melody=1.0, stop=(0.35, 0.15),
        body=dict(pitch=1.06, formant=0.9, jitter=0.22, breath=0.03, rough=0.12,
                  pre=[("sniff", 0.45)], post=[("pant", 0.45)],
                  fx="highpass=f=140,equalizer=f=2800:width_type=h:width=900:g=2")),
    "fiend": dict(
        **{"is": "The Fiend: smooth; the sort who has a contract ready."},
        style=RYUSEI, speed=0.9, melody=0.85, stop=(0.45, 0.22),
        body=dict(pitch=1.32, formant=0.91, sub=0.08, rough=0.08,
                  pre=[("hiss_short", 0.4)], post=[("growl", 0.3), ("hiss", 0.3)],
                  fx="highpass=f=90,equalizer=f=4500:width_type=h:width=2000:g=4")),
    "fallen": dict(
        **{"is": "The Imp: a cheeky kid who knows the answer."},
        style=BOY, speed=0.95, melody=0.9, stop=(0.35, 0.15),
        body=dict(pitch=1.28, formant=1.1, pre=[("giggle2", 0.35)], post=[("giggle4", 0.4)],
                  fx="highpass=f=180,equalizer=f=3600:width_type=h:width=1500:g=2")),
    "mimo": dict(
        **{"is": "Mimo, the moth: soft, polite and a little otherworldly."},
        style=SORA, speed=1.05, melody=0.85, stop=(0.45, 0.25),
        body=dict(pitch=1.0, formant=1.03, pre=[("wings", 0.3)], post=[("wings", 0.35)],
                  fx="highpass=f=130,chorus=0.85:0.9:23|34:0.16|0.12:0.23|0.31:1.1|1.5,aecho=0.8:0.3:90|170:0.12|0.07")),
    "smith": dict(
        **{"is": "The Smith: a workman in his fifties, blunt but friendly."},
        style=GRUMPY, speed=0.92, melody=0.85, lift=0.0, stop=(0.4, 0.18),
        body=dict(fx="highpass=f=60,equalizer=f=180:width_type=h:width=120:g=2")),
    "healer": dict(
        **{"is": "The Healer: calm, gentle, has seen worse."},
        style=SAD, speed=0.8, melody=0.75, lift=0.06, stop=(0.45, 0.2),
        body=dict(fx="highpass=f=70,equalizer=f=2800:width_type=h:width=800:g=1")),
    "herbalist": dict(
        **{"is": "The Herbalist: a brisk woman already reaching for the bottle."},
        style=ARU, speed=0.9, melody=0.85, lift=0.0, stop=(0.4, 0.18), body=dict(fx="highpass=f=110")),
    "inn": dict(
        **{"is": "The Innkeeper: a warm host who means it."},
        style=GLAD, speed=0.92, melody=1.0, lift=0.14, stop=(0.4, 0.18), body=dict(fx="highpass=f=70")),
    "chronicler": dict(
        **{"is": "The Chronicler: an old clerk, kind and precise."},
        style=RYUSEI, speed=0.74, melody=0.85, lift=0.16, stop=(0.45, 0.25),
        body=dict(fx="vibrato=f=5.2:d=0.05,tremolo=f=5.2:d=0.1,highpass=f=150,lowpass=f=7000,"
                     "equalizer=f=2500:width_type=h:width=600:g=3")),
}
# Per-line fixes found by judge_ja.py: (who, line) -> (speed factor, seed for the signature sounds and textures).
TWEAK = {}
HUMANS = {"warrior", "smith", "healer", "herbalist", "inn", "chronicler"}
VOICELESS = set("k ky s sh t ts ty ch h hy f p py cl".split())
TIDY = 4     # change it when tidy() changes: all the speech is then made again
LOWEST = 4.0 # log Hz (55 Hz): under it a pitch is a whisper, not a voice
FALL = 0.15  # an accent falls at least this much (log Hz, before `melody`): about 2.5 semitones
RISE = 0.15  # VOICEVOX adds a short rising vowel this long (s) to a question

_last = {}


def tidy(phrases):
    """What VOICEVOX's more expressive styles do to the melody, put right in the query (log Hz): a spoken vowel with
    next to no pitch (the calm style whispers the で of です) gets the pitch it falls to; an accent that falls one
    sound late (ぼす sounding like ぼす') falls after its own sound, and the voice stays down until the next phrase."""
    real = [m.pitch for ap in phrases for m in ap.moras if m.vowel in "aiueoN" and m.pitch > LOWEST]
    if not real:
        return
    mid = float(np.median(real))
    for ap in phrases:
        ms = ap.moras
        for i, m in enumerate(ms):
            if m.vowel in "aiueoN" and m.pitch < mid - 0.6:
                before = ms[i - 1].pitch if i and ms[i - 1].pitch > mid - 0.6 else mid
                low = i >= ap.accent  # after the fall it goes on down, before it the voice stays where it was
                m.pitch = max(before - (0.08 if low else 0.0), mid - 0.3)
        k = ap.accent - 1
        if ap.accent == len(ms) or ms[k].vowel not in "aiueoN":
            continue
        # せ'ん, こ'う, か'い are one long syllable: the fall is heard after it
        n = ms[k + 1]
        long = n.vowel == "N" or n.consonant is None and n.vowel in (ms[k].vowel, "i")
        long = long and k + 2 < len(ms)  # nothing after it (も'う, ど'う): then it falls inside the syllable
        top = max([ms[k].pitch] + [m.pitch for m in ms[k + 1:k + 2] if m.vowel in "aiueoN"])
        if not long:
            ms[k].pitch = top
        low = top - FALL
        for m in ms[k + 1 + long:]:  # and it does not come up again before the next phrase
            if m.vowel in "aiueoN":
                m.pitch = low = min(m.pitch, low)


def say(who, line, reading, slower=1.0):
    """The plain voice, before any effect -> (audio, sounds). sounds: one dict a mora: text, at, vowel, end (s),
    silent, voiceless (its consonant), phrase number, falls (True on the mora after which the voice falls)."""
    import bake_ja as b
    v = VOICES[who]
    speed = v["speed"] * slower
    parts, marks, t0, phrase = [], [], 0.0, 0
    for k, (kana, asks) in enumerate(reading):
        syn = b._voicevox(v["style"])
        q = syn.create_audio_query_from_kana(kana + ("？" if asks else ""), v["style"])
        q.speed_scale, q.intonation_scale, q.pitch_scale = speed, v["melody"], v.get("lift", 0.0)
        phrases = q.accent_phrases
        tidy(phrases)
        q.accent_phrases = phrases
        q.pre_phoneme_length = 0.05 * speed
        q.post_phoneme_length = 0.08 * speed
        t = t0 + round(0.05 / HOP) * HOP
        for ap in q.accent_phrases:
            for i, m in enumerate(ap.moras):
                c = round((m.consonant_length or 0) / speed / HOP) * HOP
                w = round(m.vowel_length / speed / HOP) * HOP
                marks.append(dict(text=m.text, at=t, vowel=t + c, end=t + c + w, silent=m.vowel in "AIUEO" or m.vowel == "cl",
                                  voiceless=(m.consonant or "") in VOICELESS, phrase=phrase, sentence=k,
                                  falls=i == ap.accent - 1 and ap.accent < len(ap.moras), pitch=m.pitch))
                t += c + w
            if ap.is_interrogative:
                marks[-1]["end"] += RISE / speed
                marks[-1]["rises"] = True
                t += RISE / speed
            if ap.pause_mora:
                ap.pause_mora["vowel_length"] = v["stop"][1] * speed  # the core gives the pause as a dict
                t += v["stop"][1]
            phrase += 1
        x = b._vv_wave(q, v["style"])
        parts.append(x)
        t0 += len(x) / cv.SR
        if k < len(reading) - 1:
            gap = max(0.0, v["stop"][0] - 0.13)  # the edges of the two sentences are silent too
            parts.append(np.zeros(int(gap * cv.SR), np.float32))
            t0 += len(parts[-1]) / cv.SR
    return np.concatenate(parts), marks


def speech_file(who, line, slower=1.0):
    v = VOICES[who]
    what = [TIDY, FALL, v["style"], v["speed"] * slower, v["melody"], v.get("lift", 0.0), v["stop"], line]
    return os.path.join(SPEECH_DIR, hashlib.sha1(json.dumps(what).encode()).hexdigest()[:20] + ".npz")


def prepare(who, line, slower=1.0):
    """Speak the line into SPEECH_DIR, unless it is there with the same reading."""
    import ja_read
    path, reading = speech_file(who, line, slower), ja_read.read(line)
    if os.path.exists(path):
        with np.load(path) as old:
            if json.loads(str(old["reading"])) == [list(r) for r in reading]:
                return
    x, marks = say(who, line, reading, slower)
    os.makedirs(SPEECH_DIR, exist_ok=True)
    with open(path + ".part", "wb") as f:
        np.savez(f, x=x, marks=json.dumps(marks), reading=json.dumps(reading, ensure_ascii=False))
    os.replace(path + ".part", path)


def speak(who, line, slower=1.0):
    """The stored speech of a line (spoken now if it is not there yet)."""
    path = speech_file(who, line, slower)
    if not os.path.exists(path):
        prepare(who, line, slower)
    with np.load(path) as old:
        x, marks = old["x"], json.loads(str(old["marks"]))
    _last.update(x=x, marks=marks)
    return x, marks


def recipe(who, line, slower=1.0, seed=None):
    """Everything that shapes this clip, as one short code: the same code means the clip need not be made again."""
    with np.load(speech_file(who, line, slower)) as old:
        reading = str(old["reading"])
    what = [os.path.basename(speech_file(who, line, slower)), reading, VOICES[who]["body"], seed]
    return hashlib.sha1(json.dumps(what, ensure_ascii=False).encode()).hexdigest()[:20]




def _mask(n):
    """True for the 5 ms frames that must stay voiceless: silent vowels and voiceless consonants."""
    out = np.zeros(n, bool)
    f = cv.FP / 1000
    for m in _last["marks"]:
        a, z = (m["at"], m["end"]) if m["silent"] else (m["at"], m["vowel"]) if m["voiceless"] else (0, 0)
        if z - a > 0.02:
            out[int((a + 0.008) / f):int((z - 0.004) / f)] = True
    return out


def wings(rng, sec=0.34):
    """Mimo's wings: a few soft beats of air."""
    n = int(sec * cv.SR)
    t = np.arange(n) / cv.SR
    beat = np.clip(np.sin(2 * np.pi * 13 * t), 0, 1) ** 1.5
    return (cv.noise_burst(sec, 250, 1800, rng) * beat * cv.env_adsr(n, 0.2, 0.5)).astype(np.float32)


def install():
    """Point creature_voices at these voices: its synth, its recipes, and its pitch tracker, which hears a voice in
    silent vowels now and then (the resynthesis would then say de-su again)."""
    synth, analyze, signature = cv.tts_cache.synth, cv.analyze, cv.signature

    def synth_ja(engine, voice, speed, text, steps=16):
        return speak(voice, text, speed)[0] if engine == "voicevox" else synth(engine, voice, speed, text, steps)

    def analyze_ja(x):
        f0, sp, ap = analyze(x)
        if x is _last.get("x"):
            f0 = np.where(_mask(len(f0)), 0.0, f0)
        return f0, sp, ap

    cv.tts_cache.synth, cv.analyze = synth_ja, analyze_ja
    cv.signature = lambda name, v, rng: wings(rng) if name == "wings" else signature(name, v, rng)
    cv.RECIPES = {w: [dict(v["body"], voice=("voicevox", w, 1.0))] for w, v in VOICES.items()}
    cv.HUMANS = set(HUMANS)


def render(who, line, slower=1.0, seed=None):
    """-> (audio at cv.SR, (start, end) of the words, marks with times from the start of the words)."""
    r = cv.RECIPES[who][0]
    cv.RECIPES[who] = [dict(r, voice=("voicevox", who, slower))]
    try:
        z, words = cv.render(who, line, 0, seed=seed)
    finally:
        cv.RECIPES[who] = [r]
    return z, words, _last["marks"]
