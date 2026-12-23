"""How a Language Hell line is said in standard (Tokyo) Japanese: its sounds, silent vowels and accent.

read(line) -> [(reading, asks), ...], one per sentence. The reading is VOICEVOX's kana notation:
    ア_シタ'ワ/ナ'ンニチデ_スカ    ' = the voice falls after this mora (at the end of a phrase: it does not fall)
                                   _ = the vowel is silent (です = des)    / = a new accent phrase    、 = a comma
`asks` is True when the sentence ends with a rising question.

Three steps:
  1. VOICEVOX's text reader (Open JTalk) reads the line as it is normally written (language-hell-ja-written.json),
     which tells it the words. Where it reads another word than the game shows (家 as いえ, 日本 as にっぽん),
     it gets the game's own kana instead. Either way the sounds must equal the line's kana, or the bake stops.
  2. The silent vowels are the reader's. The accent phrases are the line's own words: the game puts spaces between them.
  3. The accents are the reader's, except for the words in ACCENT, where it is wrong or changes its mind.

  python3 tools/ja_voice/ja_read.py [text ...]   print the readings (all lines when no text is given)
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WRITTEN_JSON = os.path.join(HERE, "..", "language-hell-ja-written.json")

# Standard accents (NHK / Daijirin) for words the reader gets wrong or accents differently from line to line.
# Same notation; no ' = flat, and a flat word's です falls after で. Found at the start of a word only, longest
# first; an entry may run over several words, which then become one phrase unless it has a / inside.
ACCENT = """
ダ'レ ナ'ンジ ナ'ンサイ ナンガイ ナ'ンニチ ナ'ンノ ナニモ ドコモ イ'ツ ソ'オ
ジュ'ウジ ジュウイチ'ジ サ'ンジ ク'ジ _シチ'ジ ロク'ジ ハチ'ジ クジハ'ン ゴ'ゴ ゴ'ゼン ア'サ ヨ'ル
サ'ンガツ サ'ンガ_ツ/トオカ シガツ' ロクガツ' イチガツ' ク'ガツ ヨオカ トオカ ツイタチ'
ラ'イゲツ ライネン ライシュウ キョ'ネン キノ'オ マ'イニチ
ヒャ'_クサイ キュ'ウサイ ナナ'サイ ヨンカイ サンガイ イッカイ セ'ンエン ニマ'ンエン ヒャク'エン ゴヒャク'エン
タ'イジン アメリカ'ジン カンコク'ジン チュウゴク'ジン チュ'ウゴク チュウゴクゴ ニホ'ン ニホンゴ
イシャ カイシャ カイシャ'イン ガ_クセエ タナカセンセ'エ ヤマダサン オナマエ ナマエ ウチ クニ オクニ
アノ_ヒト' カイシャノ_ヒト' シ'ンセツナ/_ヒト'
ハナ' ハ'シ マチ' ミセ' ヘヤ' ヤマ' カワ' カギ' ニク' エ'キ オチャ
タンジョ'オビ オカ'シ エ'エガ ジテ'ンシャ カイギ'_シツ ヒルゴ'ハン ヒルヤ'スミ ベンキョオ
シ'ズカ シ'ンセツ チョ'オチョオ オダイジニ ヨロ_シク オヤスミナサ'イ モオイ'ッパイ
ミ'モ ブ'ブ ボ'ブ
""".split()
# What may follow an entry inside its word; anything else is another word that only begins alike (やま / やまだ).
AFTER = re.compile("(オ|ワ|ガ|ニ|デ|エ|ト|モ|ノ|ナ|ヤ|カ|カラ|マデ|サン|ジャ|シマ.*)?(デス.*|デシタ|マデ.*|ワ|モ|ノ|ノデス.*|ジャ)?$")

# Flat words that run on into the next one without a new phrase (この はな = コノハナ').
JOINS = {"コノ", "ソノ", "アノ", "ワタシノ", "カイシャノ", "イッショニ", "ヨロシク", "ナニモ", "ドコモ"}

# か at the end that does not ask: the voice falls ("I see.").
FALLS = {"そうですか。"}

SMALL = set("ャュョァィゥェォ")
SILENT = "_"


def moras(kana):
    out = []
    for c in kana:
        if c in SMALL and out:
            out[-1] += c
        else:
            out.append(c)
    return out


def _long(ms, begin):
    """エ段 + イ and オ段 + ウ inside a word are one long vowel (センセエ, キョオ), however the reader spells them."""
    from bake_ja import VOWEL_OF
    for i in sorted(set(range(1, len(ms))) - set(begin)):
        v = VOWEL_OF.get(ms[i - 1][-1], "")
        if ms[i] == "イ" and v == "e":
            ms[i] = "エ"
        elif ms[i] == "ウ" and v == "o":
            ms[i] = "オ"
    return ms


def _parse(notation):
    """One comma piece of VOICEVOX notation -> (moras, silent mora indexes, falls after these, phrase starts)."""
    ms, silent, falls, starts, hush = [], set(), set(), set(), False
    for c in notation:
        if c == "'":
            falls.add(len(ms) - 1)
        elif c == "/":
            starts.add(len(ms))
        elif c == SILENT:
            hush = True
        elif c in SMALL:
            ms[-1] += c
        else:
            if hush:
                silent.add(len(ms))
                hush = False
            ms.append(c)
    # A fall written on the last mora of a phrase means "no fall inside it".
    ends = {s - 1 for s in starts} | {len(ms) - 1}
    return ms, silent, falls - ends, starts, falls & ends


ACCENTS = sorted(ACCENT, key=lambda t: -len(moras(re.sub("['/]", "", t))))


def _accent(notation, words):
    """The reader's notation for one comma piece + the lengths of the line's words -> corrected notation."""
    ms, silent, falls, _, _ = _parse(notation)
    begin, i = [], 0
    for n in words:
        begin.append(i)
        i += n
    if i != len(ms):
        raise SystemExit(f"words do not add up: {notation} {words}")
    ms = _long(ms, begin)
    starts, done = set(begin), set()
    for t in ACCENTS:
        tm, th, tf, ts, te = _parse(t)
        if t.endswith("'"):
            tf = tf | te  # 尾高: it falls after the word, before its particle
        for b in begin:
            span = range(b, b + len(tm))
            rest = "".join(ms[span.stop:min([x for x in begin if x >= span.stop] or [len(ms)])])
            if ms[b:b + len(tm)] != tm or done & set(span) or not AFTER.match(rest):
                continue
            silent |= {b + h for h in th}
            starts -= set(span[1:])
            starts |= {b + s for s in ts}
            falls -= set(span)
            falls |= {b + f for f in tf}
            last = b + max(ts | {0})  # the entry's last phrase, up to the next one in the line
            stop = min([s for s in starts if s > last] or [len(ms)])
            if any(b + f >= last for f in tf):
                falls -= set(range(b + len(tm), stop))
            done |= set(span)
    for s in sorted(starts):  # この はな: one phrase
        stop = min([x for x in starts if x > s] or [len(ms)])
        word = "".join(ms[s:stop])
        if stop < len(ms) and (word in JOINS or word.endswith("ジャ") and not falls & set(range(s, stop))):
            starts.discard(stop)
            falls -= set(range(s, stop))
    out = ""
    order = sorted(starts)
    for k, s in enumerate(order):
        e = order[k + 1] if k + 1 < len(order) else len(ms)
        f = sorted(x for x in falls if s <= x < e)
        body = "".join(ms[s:e])
        if not f:  # a flat word: です falls after で, まで after ま
            tail = re.search("(デスカ|デスガ|デスネ|デスヨ|デス|デシタ)$", body)
            if tail:
                f = [e - len(moras(tail.group(1)))]
            elif re.search("マデ$", body):
                f = [e - 2]
        # one fall a phrase: the first, but in ます / ません / ましょう it is always theirs
        fall = (f[-1] if re.search("マ(ス|シタ|セン|ショオ)", body) else f[0]) if f else e - 1
        out += ("/" if k else "") + "".join(
            (SILENT if i in silent else "") + ms[i] + ("'" if i == fall else "") for i in range(s, e))
    return out


_written = None


def spellings(line):
    """The line as it is normally written, in every way the table has."""
    global _written
    if _written is None:
        _written = json.load(open(WRITTEN_JSON, encoding="utf8"))["lines"]
    w = _written.get(line) or []
    return w if isinstance(w, list) else [w]


def _kana_of(text):
    return re.sub(r"[一-鿿々〆ヶ]+\[([^\]]+)\]", r"\1", text)


def _split(text, marks):
    return [p.strip() for p in re.findall(rf"[^{marks}]+[{marks}]*", text) if p.strip(marks + " ")]


def read(line):
    import bake_ja as b
    said = _split(_kana_of(line), "。！？")
    w = spellings(line)
    parts = _split(w[-1], "。！？") if w else []
    out = []
    for i, s in enumerate(said):
        words = [[len(moras(b.sounds(x, True))) for x in c.split()] for c in _split(s, "、")]
        notation = None
        for text in ([parts[i]] if len(parts) == len(said) else []) + [re.sub(r"\s+", "", s), s]:
            text = re.sub("[。！？]+$", "", text)
            q = b._voicevox().create_audio_query(text, 8).kana
            if b.sounds(q) == b.sounds(s, True) and q.count("、") == len(words) - 1:
                notation = q
                break
        if notation is None:
            raise SystemExit(f"misread: {s!r} (in {line!r}) as {q}, want {b.sounds(s, True)}")
        fixed = [_accent(piece, n) for piece, n in zip(notation.replace("？", "").split("、"), words)]
        asks = bool(re.search("か[。？]?$|？$", s)) and s not in FALLS
        out.append(("、".join(fixed), asks))
    return out


def odd(reading):
    """Things to look at twice: a fall on a mora that cannot carry one, a vowel that could be silent but is not."""
    from bake_ja import VOWEL_OF
    notes = []
    for piece in reading.split("、"):
        ms, silent, falls, starts, ends = _parse(piece)
        for f in falls:
            if ms[f] in "ンッ" or (f and ms[f] in "アイウエオ" and VOWEL_OF.get(ms[f - 1][-1]) == VOWEL_OF[ms[f]]):
                notes.append("fall on " + ms[f - 1] + ms[f])
        for k, m in enumerate(ms[:-1]):
            if m in "キクシスチツヒフピプシュチュ" and k not in silent and ms[k + 1][0] in "カキクケコサシスセソタチツテトハヒフヘホパピプペポ":
                notes.append("voiced " + m + ms[k + 1])
    return notes


if __name__ == "__main__":
    sys.path.insert(0, HERE)
    import bake_ja
    todo = sys.argv[1:] or sorted({x for v in bake_ja.ja_lines().values() for x in v})
    for t in todo:
        r = read(t)
        print(t, " ".join(a + ("↗" if q else "") for a, q in r), *(n for a, _ in r for n in odd(a)), sep="  ")
