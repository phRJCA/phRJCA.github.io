"""Kana -> Kokoro phonemes for Language Hell's Japanese clips, with no extra packages.

Kokoro's own Japanese front end (misaki.ja) needs fugashi + a UniDic dictionary or
pyopenjtalk, which are not installed. Language Hell lines are written in kana with spaces
between words, so we do not need a morphological analyser: we reuse misaki's kana -> phoneme
table and its per-kana rules (misaki.cutlet), and fill in the two things the dictionary
normally gives:
  - particles は / へ (a word on their own, or at the end of a word before a space) are read wa / e
  - long vowels: o-row + う and e-row + い inside a word are read as ː (ありがとう, せんせい)
Kanji must carry its reading in brackets, as the game writes it: 学生[がくせい] is read がくせい.
"""
import re
import sys
import types
import unicodedata


def _stub_imports():
    """misaki.cutlet imports fugashi/jaconv/mojimoji at the top; we only need its tables."""
    for name in ("fugashi", "jaconv", "mojimoji"):
        if name not in sys.modules:
            m = types.ModuleType(name)
            m.Tagger = object
            sys.modules[name] = m


_stub_imports()
from misaki import cutlet as _cut  # noqa: E402

_C = _cut.Cutlet.__new__(_cut.Cutlet)  # no tagger
_C.table = dict(_cut.HEPBURN)
_C.exceptions = {}

O_ROW = set("おこそとのほもよろごぞどぼぽょ")
E_ROW = set("えけせてねへめれげぜでべぺ")
EXCEPT = {"こんにちは": "こんにちわ", "こんばんは": "こんばんわ",
          "おげんきで": "おげんき で", "ひゃくえんです": "ひゃく えんです"}  # glued, Kokoro says ...kide like "da"; a tiny break keeps "de"
PUNCT = {"。": ".", "、": ",", "！": "!", "？": "?", "!": "!", "?": "?", ".": ".", ",": ",", "…": "…"}


def kata2hira(s):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def _lengthen(word):
    out = []
    for i, ch in enumerate(word):
        prev = word[i - 1] if i else ""
        if ch == "う" and prev in O_ROW:
            out.append("ー")
        elif ch == "い" and prev in E_ROW:
            out.append("ー")
        else:
            out.append(ch)
    return "".join(out)


def words_of(text):
    """Kana line -> list of (word, punct_after)."""
    text = unicodedata.normalize("NFKC", text).replace("　", " ")
    text = kata2hira(text)
    out = []
    for tok in re.findall(r"[^\s。、！？!?.,…]+|[。、！？!?.,…]", text):
        if tok in PUNCT:
            if out:
                out[-1] = (out[-1][0], out[-1][1] + PUNCT[tok])
            continue
        for part in EXCEPT.get(tok, tok).split(" "):  # an exception may split a word ("おげんき で")
            out.append((part, ""))
    return out


def phonemes(text):
    """Kana line -> Kokoro phoneme string (like misaki's cutlet output)."""
    ws = words_of(text)
    parts = []
    for i, (w, p) in enumerate(ws):
        w = EXCEPT.get(w, w)
        # particle は / へ: a word of its own, or glued to the end of the word before a space
        if w[-1:] in "はへ" and (len(w) > 1 or i > 0):
            w = _lengthen(w[:-1]) + ("わ" if w[-1] == "は" else "え")
        else:
            w = _lengthen(w)
        roma = _C._romaji_word(_cut.Word(w, w, 6))
        roma = roma.replace("っ", "")
        parts.append(roma + p)
    ps = " ".join(parts).strip()
    # ひゃ/ひゅ/ひょ: misaki writes ç + vowel, which Kokoro says weakly (ひゃく heard as やく); h + y is clear.
    ps = re.sub(r"ç(?=[aɯo])", "hj", ps)
    ps = re.sub(r"(?<![!\",.:;?»—…”]) (?=ʔ)|(?<=ʔ) (?![\"«“])", "", ps)
    if ps and ps[-1] not in ".!?…":
        ps += "."
    return ps


if __name__ == "__main__":
    for line in sys.argv[1:] or ["こんにちは。", "わたしは がくせい です。", "ありがとう ございます！", "きって", "コーヒー を ください。"]:
        print(line, "->", phonemes(line))
