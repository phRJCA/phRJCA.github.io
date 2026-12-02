#!/usr/bin/env python3
"""Forced-choice check for the kana clips (file only, nothing is played).

Free transcription of a lone syllable is unreliable (whisper guesses words like "Yeah" or "バイ"), so instead each
clip is scored against every kana sound as a candidate transcript: whisper-small (local) gives the log-probability
of "<kana>" followed by end-of-text, given the audio. A clip is clear when its own kana ranks first (or near it).

usage: .venv-ai/bin/python tools/ja_voice/kana_rank.py [--dir=<folder of <slug>.mp3>] [slug ...]
       (default folder: assets/audio/language-hell/kana; prints rank of the right kana and the top 3)
"""
import json
import os
import subprocess
import sys

import numpy as np
import torch

HERE = os.path.dirname(os.path.abspath(__file__))
KANA = os.path.join(HERE, "..", "..", "assets", "audio", "language-hell", "kana")
_m = {}


def model():
    if not _m:
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        _m["p"] = WhisperProcessor.from_pretrained("openai/whisper-small")
        _m["m"] = WhisperForConditionalGeneration.from_pretrained("openai/whisper-small").eval()
    return _m["p"], _m["m"]


def load(path, pad=0.4):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ar", "16000", "-ac", "1", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    z = np.zeros(int(pad * 16000), np.float32)
    return np.concatenate([z, x, z])


def candidates(man):
    """slug -> text whisper would write (katakana-only sounds in katakana, others in hiragana)."""
    return {s: info["kana"][0] for s, info in man["sounds"].items()}


def scores(audio, cands):
    proc, m = model()
    feats = proc(audio, sampling_rate=16000, return_tensors="pt").input_features
    tok = proc.tokenizer
    prefix = tok.convert_tokens_to_ids(["<|startoftranscript|>", "<|ja|>", "<|transcribe|>", "<|notimestamps|>"])
    eot = tok.convert_tokens_to_ids("<|endoftext|>")
    names = list(cands)
    seqs = [tok.encode(cands[n], add_special_tokens=False) + [eot] for n in names]
    L = max(len(s) for s in seqs)
    ids = torch.full((len(seqs), len(prefix) + L), eot, dtype=torch.long)
    mask = torch.zeros_like(ids, dtype=torch.bool)
    for i, s in enumerate(seqs):
        ids[i, :len(prefix)] = torch.tensor(prefix)
        ids[i, len(prefix):len(prefix) + len(s)] = torch.tensor(s)
        mask[i, len(prefix):len(prefix) + len(s)] = True
    with torch.no_grad():
        enc = m.model.encoder(feats).last_hidden_state
        out = m(encoder_outputs=(enc.expand(len(seqs), -1, -1),), decoder_input_ids=ids[:, :-1])
        logp = torch.log_softmax(out.logits, -1)
        tgt = ids[:, 1:]
        lp = logp.gather(-1, tgt.unsqueeze(-1)).squeeze(-1) * mask[:, 1:]
    return dict(zip(names, lp.sum(1).tolist()))


def main():
    folder = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--dir=")), KANA)
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    man = json.load(open(os.path.join(KANA, "manifest.json"), encoding="utf8"))
    cands = candidates(man)
    ranks = {}
    for s in only or cands:
        f = os.path.join(folder, s + ".mp3")
        if not os.path.exists(f):
            continue
        sc = scores(load(f), cands)
        order = sorted(sc, key=lambda k: -sc[k])
        ranks[s] = order.index(s) + 1
        print(f"  {ranks[s]:3d} {s:5s} {cands[s]}  top: {' '.join(cands[o] for o in order[:3])}", flush=True)
    r = np.array(list(ranks.values()))
    print(f"kana rank: {len(r)} clips, first {int((r == 1).sum())}, top3 {int((r <= 3).sum())}, "
          f"median {float(np.median(r))}, worst: {' '.join(s for s, k in sorted(ranks.items(), key=lambda x: -x[1])[:12])}")


if __name__ == "__main__":
    main()
