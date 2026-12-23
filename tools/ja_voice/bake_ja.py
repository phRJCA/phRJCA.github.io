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
  lines --only-new  bakes only lines with no clip yet: no clip that exists is made again, changed or removed
  words        kana school word clips -> kana-words/<slug>.mp3 (KANA.WORDS, and KANA.KANJI when it exists);
               --only-new bakes only words with no clip yet. The kana voice (VOICEVOX), each reading checked
  examples     kanji example sentences (DATA_JA.kanji[].ex) -> kanji-ex/<slug>.mp3
  kana-redo <slug ...>   re-bake only these kana clips (the rest and their manifest entries are kept)
  check-kana   whisper every kana clip and list the unclear ones
  check [who ...] [--per=2]   whisper the first few baked clips per voice and print line -> heard
"""
import json
import os
import re
import subprocess
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
SITE = os.path.abspath(os.environ.get("LH_SITE") or os.path.join(HERE, "..", ".."))

import numpy as np  # noqa: E402

import ja_synth as js  # noqa: E402  (adds voice-lines to sys.path)
import kana_hold as kh  # noqa: E402
import creature_voices as cv  # noqa: E402

AUDIO = os.path.join(SITE, "assets", "audio", "language-hell")
KANA_DIR = os.path.join(AUDIO, "kana")
LINES_DIR = os.path.join(AUDIO, "voice-lines-ja")
DATA_JA = os.environ.get("LH_DATA_JA") or os.path.join(SITE, "assets", "js", "language-hell-ja-data.js")
ROMAJI_JS = os.environ.get("LH_ROMAJI_JS") or os.path.join(SITE, "assets", "js", "language-hell-romaji.js")

MONSTER_DB, TOWN_DB, KANA_DB = -20.0, -22.0, -20.0
LEAD_GAP = 0.1  # extra silence (s) before the words when a creature sound comes first
TOWN = ("smith", "healer", "herbalist", "inn", "chronicler")

# ------------------------------------------------------------------ kana set
GOJUON = ("あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも やゆよ らりるれろ わを ん")
DAKUTEN = "がぎぐげご ざじずぜぞ だぢづでど ばびぶべぼ ぱぴぷぺぽ"
YOON = ("きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ "
        "ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ")
# Loanword sounds written in katakana only.
KATA_EXTRA = "ファ フィ フェ フォ ティ ディ デュ ウィ ウェ シェ ジェ チェ ツァ ヴ"
# How each kana is said alone. ん alone is a hum; を is said "o"; ぢ/づ sound like じ/ず.
KANA_SAY = {"を": "お", "ぢ": "じ", "づ": "ず"}
# A lone kana as one held mora (キ' with its vowel this long, s): the last take shape tried, for kana whose
# long-vowel takes all whisper, break or re-attack. (Until 2026-12-20 き and つ forced every mora of キー / ツー
# to 0.28 s instead, which VOICEVOX sang as two vowels: the user heard き as "ki-i-i"; つ was "tsu", a gap, "u".)
KANA_HELD_VOWEL = 0.32
# Kana whose vowel-as-its-own-mora take (ロオ') is tried before the long-vowel one (ロー): ろー's first passing
# take ranked 25th for ろ in kana_rank.py (heard as ん / ご), ロオ' ranked 2nd-3rd with one gesture (2026-12-20).
KANA_VOWEL_FIRST = {"ろ"}
# Kokoro reads a lone kana as English ("Bye." for あ, "Yeah." for い), so the kana clips use macOS's
# Japanese system voice Kyoko through `say`, slowed to 140 words a minute (the user's pick by ear,
# kana-school r8), each vowel held ~0.35 s and faded (kana_hold.py; the user heard them as cut).
# ("say:<voice>", rate) for a system voice, (kokoro voice, speed) for Kokoro.
KANA_VOICE = ("say:Kyoko", 140)
# Since kana-school r12: VOICEVOX 四国めたん (style 2, ノーマル), the user's pick by ear over Kyoko and the
# other VOICEVOX voices. ("voicevox:<style id>", vowel seconds). Kana clips only: the user found
# VOICEVOX too anime-like for monsters and NPCs. Its terms need the credit "VOICEVOX:四国めたん" on the
# page (apps/language-hell/index.html footer). Installed outside the repo: $LH_VOICEVOX or
# voice-lines/voicevox (voicevox_core 0.17.1 in .venv-ai, voicevox onnxruntime, Open JTalk dic, models/0.vvm and 14.vvm).
# Since the round-2 audition (2026-12-03): 春日部つむぎ (style 8), the user's pick for all school audio over
# 四国めたん (heard as breathy) and Kyoko; kana are said long (かー), unprocessed. Credit "VOICEVOX:春日部つむぎ".
# Since round 5 (2026-12-03): 琴詠ニア (style 74, models/14.vvm), the user's pick over つむぎ after 4 more rounds
# (VOICEVOX adults, then the least breathy of 22 women's voices). Keep つむぎ (style 8) in mind for other uses:
# the user liked it too; its clips are archived in voice-lines/archive/kana-school-tsumugi.
KANA_VOICE = ("voicevox:74", 0.38)
KANA_CREDIT = "VOICEVOX:琴詠ニア"
# Which VOICEVOX model file holds each style used here (voicevox_vvm 0.17.1 table).
VV_MODEL_OF = {8: "0.vvm", 74: "14.vvm"}
VOICEVOX = os.environ.get("LH_VOICEVOX") or "/Users/rjca/RJCA/RJCA-projects/voice-lines/voicevox"
_vvx = None


def _voicevox():
    global _vvx
    if _vvx is None:
        from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
        ort = Onnxruntime.load_once(filename=os.path.join(
            VOICEVOX, "ort", "voicevox_onnxruntime-osx-arm64-1.17.3", "lib", "libvoicevox_onnxruntime.1.17.3.dylib"))
        _vvx = Synthesizer(ort, OpenJtalk(os.path.join(VOICEVOX, "dict", "open_jtalk_dic_utf_8-1.11")))
        for f in sorted(set(VV_MODEL_OF.values())):
            with VoiceModelFile.open(os.path.join(VOICEVOX, "models", f)) as m:
                _vvx.load_voice_model(m)
    return _vvx


def _vv_wave(q, style):
    import io
    import wave
    with wave.open(io.BytesIO(_voicevox().synthesis(q, style))) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        sr = w.getframerate()
    if sr != cv.SR:
        raise SystemExit(f"voicevox rate {sr} != {cv.SR}")
    return x


def voicevox_synth(style, vowel, text):
    """One kana from VOICEVOX -> float32 at cv.SR, said long (かー) so the voice holds the vowel itself.

    Unprocessed, as the user picked it by ear (kana-school audition, round 2): an earlier bake forced
    each vowel to `vowel` s, which VOICEVOX rendered whispered or creaky on one mora, and a WORLD
    "breath cut" on top sounded shaky and electric. A held vowel can still trail off into breath on
    some takes, so a few takes are made (pauses around it; the long vowel as ー or as its own kana)
    and the most voiced one is kept. `vowel` is kept for the call shape only."""
    kata = to_kata(text)
    v = _voicevox().create_audio_query_from_kana(kata + "'", style).accent_phrases[0].moras[-1].vowel.lower()
    queries = []
    q = _voicevox().create_audio_query(text + "ー", style)
    moras = [m for ap in q.accent_phrases for m in ap.moras]
    # The text reader says a lone は as "wa" (the particle) and ヴ as "bu": then kana notation only.
    if len(moras) == 2 and moras[0].text == kata:
        queries.append(lambda: _voicevox().create_audio_query(text + "ー", style))
    if v in "aiueo":
        # The vowel written out as its own mora (ハ, ア), accent at the end like the text reading.
        queries.append(lambda: _voicevox().create_audio_query_from_kana(kata + "アイウエオ"["aiueo".index(v)] + "'", style))
    if not queries:
        raise SystemExit(f"voicevox misreads kana {text!r}: {q.kana}")
    if text in KANA_VOWEL_FIRST:
        queries.reverse()

    def held():
        q = _voicevox().create_audio_query_from_kana(kata + "'", style)
        q.accent_phrases[0].moras[-1].vowel_length = max(q.accent_phrases[0].moras[-1].vowel_length, KANA_HELD_VOWEL)
        return q
    queries.append(held)
    best = None
    for make in queries:
        for pre, post in ((0.1, 0.1), (0.15, 0.2), (0.2, 0.15), (0.1, 0.25)):
            q = make()
            if [m for ap in q.accent_phrases for m in ap.moras][0].text != kata:
                raise SystemExit(f"voicevox misreads kana {text!r}: {q.kana}")
            q.pre_phoneme_length = pre
            q.post_phoneme_length = post
            x = _vv_wave(q, style)
            score, ok = _voiced_score(x, 0.3)
            if not _one_gesture(x):  # "na", a gap, "a" or a vowel that swells again: never what we want
                score, ok = score - 1.0, False
            if ok:
                return x
            if best is None or score > best[0]:
                best = (score, x)
    # Some kana get vowels too short to voice (デュー: 0.10 + 0.05 s, rendered as a whisper with no pitch at
    # all; audio QA 2026-12-05). Last resort, only when no take has any voicing (score <= 0): the same takes
    # with each vowel at least 0.2 s. (Takes that are partly voiced stay as the user heard and picked them.)
    for make in (queries if best[0] <= 0 else ()):
        q = make()
        for m in (m for ap in q.accent_phrases for m in ap.moras):
            m.vowel_length = max(m.vowel_length, 0.2)
        q.pre_phoneme_length, q.post_phoneme_length = 0.1, 0.15
        x = _vv_wave(q, style)
        score, ok = _voiced_score(x, 0.3)
        if not _one_gesture(x):
            score, ok = score - 1.0, False
        if ok:
            print("  voiced only with longer vowels:", text, round(score, 2), flush=True)
            return x
        if score > best[0]:
            best = (score, x)
    print("  check by ear (no take fully voiced):", text, round(best[0], 2), flush=True)
    return best[1]


def _one_gesture(x):
    """True when a kana take is said once: one burst of sound (no stretch of 50 ms or more over 35 dB below
    its peak between the onset and the end) and, after its loudest moment, no swell back up by 3 dB or more.
    Audio QA 2026-12-20: 14 of the long-vowel takes were said twice: "na", a gap, "a" (な ま が だ と ど ファ
    みゃ にゃ りゃ つ デュ), ろ swelled back after a 6 dB dip, and き faded then swelled twice ("ki-i-i"). Consonants are left alone: a nasal hum or a stop before
    the vowel comes before the peak."""
    hop, win = int(0.01 * cv.SR), int(0.02 * cv.SR)
    db = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + win] ** 2)) + 1e-9) for i in range(0, len(x) - win, hop)])
    on = np.flatnonzero(db > db.max() - 35)
    if len(on) and np.diff(on).max(initial=1) > 5:
        return False
    seg = db[on[0]:on[-1] + 1] if len(on) else db
    low = seg[int(np.argmax(seg)):]
    floor = np.minimum.accumulate(low)
    # a faint breath after the vowel (ぱ: 27 dB down) is not a second vowel: only swells within 20 dB of the peak
    return not bool(np.any((low - floor >= 3) & (low > seg.max() - 20)))


def _voiced_score(x, vowel):
    """(score, ok) for a VOICEVOX kana take: ok when the vowel is voiced (pitch found) for most of its
    length, through its end, periodic rather than breathy (WORLD aperiodicity below 3 kHz), and not
    creaky (median pitch well above 100 Hz)."""
    import pyworld as pw
    y = x.astype(np.float64)
    f0, t = pw.harvest(y, cv.SR, frame_period=5.0)
    sp = pw.cheaptrick(y, f0, t, cv.SR)
    ap = pw.d4c(y, f0, t, cv.SR)
    en = 10 * np.log10(sp.mean(axis=1) + 1e-12)
    act = np.flatnonzero(en > en.max() - 30)
    if not len(act):
        return 0.0, False
    voiced = f0 > 0
    k = max(1, int(3000 / (cv.SR / 2) * ap.shape[1]))
    vframes = np.flatnonzero(voiced[act[0]:act[-1] + 1]) + act[0]
    vms = len(vframes) * 5.0
    breath = float(ap[vframes][:, :k].mean()) if len(vframes) else 1.0
    tail = act[-1] - max(1, (act[-1] - act[0]) // 5)  # the last fifth of the sound
    tail_voiced = float(voiced[tail:act[-1] + 1].mean())
    # Creaky voice (vocal fry, "from the throat") shows as pitch near 100 Hz; this voice speaks at ~300.
    f0med = float(np.median(f0[vframes])) if len(vframes) else 0.0
    creak = f0med < 180
    score = min(1.0, vms / (vowel * 1000)) + tail_voiced - breath - (1.0 if creak else 0.0)
    ok = vms >= 0.75 * vowel * 1000 and tail_voiced >= 0.6 and breath < 0.35 and not creak
    return score, ok


# School words and kanji example sentences: the kana voice (KANA_VOICE), read from text (its
# dictionary gives words their accent and particles their sound), a little slower for learners. Kokoro
# jf_alpha baked them before kana-school r16; since r16 every Japanese clip in the school is one voice.
WORD_VV_SPEED = 0.9
# Example sentences VOICEVOX misreads as written (かれは said "kare ha", 何ですか "nani", ははは "wawawa"):
# the same sentence, spelled so it reads right. Checked by the reading check like every other clip.
VV_TEXT = {
    "かれは 会社員[かいしゃいん]です。": "彼は会社員です。",
    "これは 何[なん]ですか。": "これは なんですか。",
    # Kanji examples (BJ1 order) VOICEVOX misread or split mid-word (ゴ/ヒャク, マイ/バン, イチ/ネン/セイ).
    "一日[ついたち]は やすみです。": "ついたちは休みです。",
    "おちゃは ごひゃく円[えん]です。": "お茶は五百円です。",
    "まい晩[ばん] べんきょうします。": "毎晩勉強します。",
    "一[いち]ねんせいです。": "一年生です。",
    "七[しち]じに おきます。": "しちじに起きます。",
    "今[いま] なんじですか。": "今、何時ですか。",
    "日本[にほん]から きました。": "にほんから来ました。",
    "去年[きょねん] にほんへ いきました。": "去年、にほんへ行きました。",  # run together: キョネンニ/ホン
    "ははは みせで 働[はたら]いて います。": "母は店で働いています。",
    "会社[かいしゃ]は とうきょうに あります。": "会社は東京にあります。",  # run together, とうきょう split: トオ/キョオ
    # Kana-school words (BJ1 course order) a lone は / へ would be read as a particle (ワ / エ).
    "はち": "八",
    "はは": "母",
    "へや": "部屋",
}


# School words VOICEVOX's text reader splits into two phrases with the wrong accent (なまえ read なま/え,
# stressed on な: the user heard it as unnatural): the standard accent in VOICEVOX kana notation
# (' after the accented mora; at the end = flat). Found by looking for a "/" in each word's reading.
VV_KANA = {
    "に": "ニイ'",                # a lone ニ is whispered (voiced 70 ms, aperiodicity 0.72); にい, as said when counting
    "ご": "ゴオ'",                # a lone ゴ: 70 ms of noise burst, 80 ms voiced; ごお, as said when counting
    "なまえ": "ナマエ'",          # flat (0)
    "まど": "マ'ド",              # 1
    "かいしゃいん": "カイシャ'イン",  # 3
    "たなか": "タナカ'",          # flat (0)
    "はつか": "ハツカ'",          # flat (0)
    "いちがつ": "イチガツ'",      # 4
    "しがつ": "シ'ガツ",          # 1
    "くがつ": "ク'ガツ",          # 1
}


# Reading check: VOICEVOX's kana notation (ソ'ファア, セ'ンセエ) against the reading we expect, as sounds:
# accent marks and pauses dropped, ー and the long vowels of おう / えい written as the vowel they hold.
VOWEL_OF = {}
for _v, _ks in (("a", "アカサタナハマヤラワガザダバパァャ"), ("i", "イキシチニヒミリギジヂビピィ"),
                ("u", "ウクスツヌフムユルグズヅブプゥュヴ"), ("e", "エケセテネヘメレゲゼデベペェ"),
                ("o", "オコソトノホモヨロヲゴゾドボポォョ")):
    for _k in _ks:
        VOWEL_OF[_k] = _v
VOWEL_KANA = {"a": "ア", "i": "イ", "u": "ウ", "e": "エ", "o": "オ"}


def sounds(text, particles=False):
    """Kana (or VOICEVOX notation) -> katakana as said. particles: a は / へ that ends a word before a
    space or punctuation is read ワ / エ (sentences only; a lone word keeps ハ / ヘ)."""
    t = unicodedata.normalize("NFKC", text)
    # 学生[がくせい] -> がくせい; only the kanji run is the base, so いち万[まん] -> いちまん
    t = re.sub(r"[\u4e00-\u9fff々〆ヶ]+\[([^\]]+)\]", r"\1", t)
    if particles:
        t = re.sub("[はへ](?=[\\s。、？！?!,.]|$)", lambda m: "わ" if m.group(0) == "は" else "え", t)
        t = re.sub("を", "お", t)
    t = to_kata(t)
    t = re.sub(r"[\s'/_、。？！?!,.・「」…]", "", t)
    out = []
    for c in t:
        prev = out[-1] if out else ""
        v = VOWEL_OF.get(prev, "")
        if c == "ー" and v:
            c = VOWEL_KANA[v]
        elif c == "ウ" and v == "o":
            c = "オ"
        elif c == "イ" and v == "e":
            c = "エ"
        elif c in "ヲヂヅ":
            c = {"ヲ": "オ", "ヂ": "ジ", "ヅ": "ズ"}[c]
        out.append(c)
    return "".join(out)


def voicevox_word(style, word, sentence=False):
    """One school word (or a kanji example sentence) from VOICEVOX -> (float32 at cv.SR, its reading in
    kana notation). Stops when what it would say is not the reading the school shows."""
    if word in VV_KANA:  # a lone word VOICEVOX splits in two (なま/え): its standard accent, in kana notation
        q = _voicevox().create_audio_query_from_kana(VV_KANA[word], style)
        q.speed_scale = WORD_VV_SPEED
        q.pre_phoneme_length = 0.05
        q.post_phoneme_length = 0.12
        return _vv_wave(q, style), q.kana
    text = VV_TEXT.get(word) or re.sub(r"\[[^\]]+\]", "", word)  # 学生[がくせい] -> 学生
    # The school writes sentences with spaces between words for learners; VOICEVOX pauses at each space
    # (ちょっと / まって / ください: the user heard it as unnatural), so it reads them run together.
    text = re.sub(r"\s+", "", text)
    q = _voicevox().create_audio_query(text, style)
    if sounds(q.kana) != sounds(word, sentence):
        raise SystemExit(f"voicevox misreads {word!r} (as text {text!r}): says {q.kana}, want {sounds(word, sentence)}; add it to VV_TEXT")
    q.speed_scale = WORD_VV_SPEED
    q.pre_phoneme_length = 0.05
    q.post_phoneme_length = 0.12
    return _vv_wave(q, style), q.kana
# Tone for the held kana (kana_hold.hold): the user found the flat clips boring and picked "Bright"
# by ear: 3 semitones up, a 2-semitone lift at the start that eases down, a soft fall, a slight sway.
KANA_TONE = dict(lift=3.0, rise=2.0, fall=0.10, wobble=0.25)


def say_synth(voice, rate, text):
    """One clip from a macOS system voice -> float32 at cv.SR (needs the speech service: outside a sandbox)."""
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "k.aiff")
        subprocess.run(["say", "-v", voice, "-r", str(rate), "-o", f, text], check=True)
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-f", "f32le", "-ar", str(cv.SR), "-ac", "1",
                              "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).copy()
    # Kept whole: `say` leaves almost no silence, and trimming ate the soft start of は / ふ / ひ.
    if np.abs(x).max() < 0.01:
        raise SystemExit("silent say clip: " + text)
    return x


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
    # An old man, like the English chronicler (the female jf_tebukuro read as a happy young woman):
    # the one male voice, slower, raised ~1.5 semitones (lowered, it was too deep: an old voice thins),
    # then the aged wobble.
    "chronicler": ("jm_kumo", 0.85, 1.1),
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
    # Scenes 12 to 17
    ("warrior", "ははに はなを あげます。"): (0.88, None),
    ("warrior", "てがみです。"): (0.88, None),
    ("warrior", "あいます。"): (0.94, 7),
    ("warrior", "うちです。"): (0.82, None),
    ("warrior", "じゃ、きょうは はしで たべましょう。"): (0.88, None),
    ("warrior", "じゃ、まちで あいましょう。"): (0.88, None),
    ("warrior", "いっしょに サッカーを しませんか。"): (0.94, None),
    ("warrior", "あ、ボスです。しつれいします。"): (0.94, None),
    ("fallen", "しずかです。"): (0.88, None),
    ("carver", "ジュースです。"): (0.88, None),
    ("carver", "日曜日[にちようび]です。"): (1.0, 23),
    ("carver", "みます。"): (1.0, 23),
    ("zombie", "さあ、昼[ひる]ごはんです。"): (0.88, None),
    ("zombie", "トマトジュースを のみます。"): (0.88, None),
    ("corpse", "はなです。"): (1.08, None),
    ("corpse", "たんじょうびです。"): (0.94, 7),
    ("skeleton", "きます。"): (1.08, None),
    ("skeleton", "きれいです。"): (1.08, 7),
    ("skeleton", "うちです。"): (0.88, None),
    ("skel-bow", "はしです。"): (1.06, 7),
}
# Lines the voice said wrong as written, at every speed: the spelling it is given instead. Only the sound
# changes; the line on screen and the clip's name stay.
SAY = {
    ("warrior", "にくです。"): "にくです…",
    ("warrior", "きれいです。"): "きれいです！",
    ("warrior", "えいがです。"): "えいがです！",
    ("warrior", "いっしょに サッカーを しませんか。"): "いっしょに サッカア を しませんか。",
    ("warrior", "にくですか。いいえ、たべません。"): "にくですか。いいい え、たべません。",
    ("carver", "えいがです。"): "ええがです。",
    ("skeleton", "きれいです。"): "きれい です！",
    ("skeleton", "うちです。"): "うちです！",
}
# Still misheard by whisper but left as is: ひゃくえんです (the plain warrior voice too: Kokoro's ç is weak),
# skeleton おげんきで (heard as お元気だ at every speed), carver/scavenger よい いちにちを (heard よいちにちよ, same as plain).

# Lines said sentence by sentence with real silence between (Kokoro runs 。 and 、 together, the hero's voice
# most of all): line -> (seconds after a sentence, seconds after a comma, or None to keep commas inside).
# Listed one by one, so that no earlier clip changes on a full bake.
PAUSE = {
    "いらっしゃい。どうぞ。": (0.3, None),
    "はしですか。ありがとう ございます。": (0.3, None),
    "にくですか。いいえ、たべません。": (0.3, None),
    "あ、ボスです。しつれいします。": (0.3, 0.15),
}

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
    elif pk != 1.0:
        # Humans skip the creature body, so their pitch moves in the ffmpeg chain (tempo kept).
        p["fx"] = f"asetrate={cv.SR}*{pk},aresample={cv.SR},atempo={1 / pk:.4f}," + p.get("fx", "")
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
                    # level=0: no auto-level after limiting; 0.84 leaves room for mp3 overshoot (Skeleton and hero
                    # clips peaked at -0.4..+0.2 dBFS with 0.89; audio QA 2026-12-05). Same as the English bake.
                    "-af", "alimiter=limit=0.84:attack=2:release=40:level=0", "-ac", "1", "-ar", "22050", "-b:a", kbps,
                    "-map_metadata", "-1", path], input=z.astype(np.float32).tobytes(), check=True)
    if os.path.getsize(path) < 1500:
        raise SystemExit("silent clip: " + path)


def bake_kana(check, redo=None):
    """redo: only re-bake these slugs; every other clip and its manifest entry stays as it is."""
    items = kana_groups()
    sl = slugs([k for _, k in items])
    voice, speed = KANA_VOICE
    sounds, kana_map, seen = {}, {}, {}
    old = json.load(open(os.path.join(KANA_DIR, "manifest.json"), encoding="utf8"))["sounds"] if redo else {}
    if redo and redo - set(sl.values()):
        raise SystemExit("no such kana: " + " ".join(sorted(redo - set(sl.values()))))
    for group, k in items:
        s = sl[k]
        hira = k if group != "katakana-extra" else None
        kata = to_kata(k)
        for ch in filter(None, (hira, kata)):
            kana_map[ch] = s
        if s in seen:  # ぢ = じ, づ = ず
            sounds[s]["kana"] += [c for c in (hira, kata) if c and c not in sounds[s]["kana"]]
            continue
        if redo and s not in redo:
            seen[s] = True
            sounds[s] = dict(old[s], kana=list(old[s]["kana"]))
            continue
        say = KANA_SAY.get(k, k)
        if voice.startswith("voicevox:"):
            x = voicevox_synth(int(voice.split(":")[1]), speed, say)
        elif voice.startswith("say:"):
            # A system voice clips a lone kana (~0.1 s of vowel): hold it and let it fade (kana_hold).
            x = kh.hold(say_synth(voice[4:], speed, say), cv.SR, **KANA_TONE).astype(np.float32)
        else:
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
    man = {"format": "mp3", "voice": (KANA_CREDIT if voice.startswith("voicevox:") else
                                     f"macOS {voice[4:]} at {speed} wpm, vowel held, bright tone" if voice.startswith("say:")
                                     else "kokoro " + voice), "path": "/assets/audio/language-hell/kana/<slug>.mp3",
           "sounds": dict(sorted(sounds.items())), "kana": kana_map}
    with open(os.path.join(KANA_DIR, "manifest.json"), "w", encoding="utf8") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("kana:", len(sounds), "clips")


def render_line(who, text, out, k=1.0, seed=None):
    """One line clip -> out. k: speed factor; seed: for the signature sounds (both from TWEAK)."""
    base = cv.RECIPES[who][0]
    p = base
    if k != 1.0:
        v = base["voice"]
        p = dict(p, voice=(v[0], v[1], round(v[2] * k, 2)))
    if text in PAUSE:
        p = dict(p, pause=PAUSE[text][0], comma_pause=PAUSE[text][1])
    cv.RECIPES[who] = [p]
    z, words = cv.render(who, SAY.get((who, text), text), 0, seed=seed)
    cv.RECIPES[who] = [base]
    if who not in cv.HUMANS and words[0] > 0:
        # A little more air between the lead-in sound and the first syllable: with only the recipe's
        # 70 ms gap, speech recognisers lost the first kana of the zombie's lines (ja-speak, round 3).
        gap = np.zeros(int(LEAD_GAP * cv.SR), np.float32)
        z = np.concatenate([z[:words[0]], gap, z[words[0]:]])
        words = (words[0] + len(gap), words[1] + len(gap))
    mp3(z, words, out, TOWN_DB if who in TOWN else MONSTER_DB)


def bake_lines(only, check, only_new=False):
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
            out = os.path.join(LINES_DIR, who, s + ".mp3")
            if only_new and os.path.exists(out):
                keep.add(s)
                continue
            render_line(who, text, out, *TWEAK.get((who, text), (1.0, None)))
            keep.add(s)
            if check:
                heard = js.hear(out)
                print(f"  {who} {text} -> {heard}", flush=True)
                if not heard:
                    bad.append((who, text, heard))
        folder = os.path.join(LINES_DIR, who)
        for f in [] if only_new else os.listdir(folder):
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


WORDS_DIR = os.path.join(AUDIO, "kana-words")
KANA_JS = os.path.join(SITE, "assets", "js", "language-hell-kana.js")


# Kanji cards play kana-words/<clipSlug(first reading)>.mp3: full-word readings only (stems such as
# はたら / い / なが would sound wrong alone, so those cards stay silent). Agreed with kana-school, round 3.
KANJI_READINGS = ("いち に さん よん ご ろく なな しち はち きゅう く じゅう ひゃく せん まん えん ひゃくえん せんえん "
                  "げつようび かようび すいようび もくようび きんようび どようび にちようび "
                  "やま かわ たなか やまだ いちがつ しがつ くがつ ついたち はつか "
                  "がくせい せんせい かいしゃ かいしゃいん いしゃ にほん ちゅうごく ひと ほん "
                  "いま あさ ひる ばん なん なんじ ごぜん ごご まいにち "
                  "がっこう らいしゅう きょねん えき でんしゃ じてんしゃ").split()


def school_words():
    """Words the kana school drills: KANA.WORDS [kana, en, kr] and, when it exists, KANA.KANJI
    ([word with reading like 学生[がくせい], ...] or {ja|word: ...})."""
    code = ("const vm=require('vm'),fs=require('fs');const c={window:{},localStorage:{getItem(){return null}}};"
            "c.window.localStorage=c.localStorage;vm.createContext(c);"
            "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);const K=c.window.LANGUAGE_HELL_KANA;"
            "const one=w=>Array.isArray(w)?w[0]:(typeof w==='string'?w:(w.ja||w.word||w.kana));"
            "console.log(JSON.stringify([...(K.WORDS||[]),...(K.KANJI||[])].map(one).filter(Boolean)))")
    return node_json(code, KANA_JS)


EX_DIR = os.path.join(AUDIO, "kanji-ex")


def kanji_examples():
    """DATA_JA.kanji[i].ex example sentences (strings or {ja}), with 学生[がくせい] readings."""
    code = ("const vm=require('vm'),fs=require('fs');const c={window:{}};vm.createContext(c);"
            "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);"
            "const D=Object.values(c.window).find(v=>v&&v.talks);const one=e=>typeof e==='string'?e:(e&&(e.ja||e.kana));"
            "console.log(JSON.stringify([].concat(...(D.kanji||[]).map(k=>[].concat(k.ex||[]))).map(one).filter(Boolean)))")
    return node_json(code, DATA_JA)


def bake_words(examples=False, only_new=False):
    """One plain clip per school word -> kana-words/<clipSlug>.mp3 (or, with examples, each kanji example
    sentence -> kanji-ex/<clipSlug>.mp3) + manifest, in the kana voice."""
    global WORDS_DIR
    if examples:
        WORDS_DIR = EX_DIR
    os.makedirs(WORDS_DIR, exist_ok=True)
    words = sorted(set(kanji_examples() if examples else school_words() + KANJI_READINGS))
    sl = slugs(words)
    vv_style = int(KANA_VOICE[0].split(":")[1])
    out = {}
    for w in words:
        s = sl[w]
        if not s:
            continue
        path = os.path.join(WORDS_DIR, s + ".mp3")
        if only_new and os.path.exists(path):
            out[s] = w
            continue
        x, reading = voicevox_word(vv_style, w, examples)
        print(f"{s}: {w} -> {reading}")
        x = np.concatenate([np.zeros(int(0.04 * cv.SR), np.float32), x, np.zeros(int(0.06 * cv.SR), np.float32)])
        mp3(x, (0, len(x)), os.path.join(WORDS_DIR, s + ".mp3"), KANA_DB, "48k")
        out[s] = w
    for f in os.listdir(WORDS_DIR):
        if f.endswith(".mp3") and f[:-4] not in out:
            os.remove(os.path.join(WORDS_DIR, f))
            print("removed word", f)
    man = {"format": "mp3", "voice": KANA_CREDIT, "slug": "LANGUAGE_HELL_ROMAJI.clipSlug(word)",
           "path": "/assets/audio/language-hell/" + os.path.basename(WORDS_DIR) + "/<slug>.mp3",
           "words": dict(sorted(out.items()))}
    with open(os.path.join(WORDS_DIR, "manifest.json"), "w", encoding="utf8") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("words:", len(out), "clips")


def check_kana(only=None):
    """Whisper every kana clip; a clip passes when the transcript, folded to hiragana, is that kana
    (whisper writes single sounds in hiragana, katakana or romaji, sometimes with a long mark or 。)."""
    man = json.load(open(os.path.join(KANA_DIR, "manifest.json"), encoding="utf8"))
    bad = []
    for s, info in man["sounds"].items():
        if only and s not in only:
            continue
        heard = js.hear(os.path.join(KANA_DIR, s + ".mp3"))
        fold = "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in heard)
        fold = re.sub(r"[。、！？!?.,\sー〜~-]", "", fold).lower()
        want = {k if "ぁ" <= k[0] <= "ゖ" else "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in k)
                for k in info["kana"]} | {s}
        ok = fold in want or (len(fold) == 2 and fold[0] == fold[1] and fold[0] in want)
        print(f"  {'ok ' if ok else 'BAD'} {s:5s} {info['kana'][0]} -> {heard}", flush=True)
        if not ok:
            bad.append(s)
    print("kana check:", len(man["sounds"]) - len(bad), "ok,", len(bad), "unclear:", " ".join(bad))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    check = "--check" in sys.argv
    if args and args[0] == "check-kana":
        return check_kana(set(args[1:]))
    if args and args[0] == "kana-redo":
        return bake_kana(check, set(args[1:]))
    if args and args[0] == "check":
        per = int(next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--per=")), 2))
        return check_baked(set(args[1:]), per)
    if args and args[0] == "words":
        return bake_words(only_new="--only-new" in sys.argv)
    if args and args[0] == "examples":
        return bake_words(examples=True, only_new="--only-new" in sys.argv)
    modes = {a for a in args if a in ("kana", "lines")} or {"kana", "lines"}
    only = {a for a in args if a not in ("kana", "lines")}
    if "kana" in modes:
        bake_kana(check)
    if "lines" in modes:
        bake_lines(only, check, only_new="--only-new" in sys.argv)


if __name__ == "__main__":
    main()
