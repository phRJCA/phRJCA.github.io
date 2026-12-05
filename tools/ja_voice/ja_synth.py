"""Japanese Kokoro synthesis from kana, with a disk cache, plus a whisper check.

synth(voice, speed, kana) -> float32 mono at SR (24 kHz), trimmed.
Voices (already in the local Kokoro-82M-bf16 snapshot): jf_alpha, jf_gongitsune, jf_nezumi,
jf_tebukuro, jm_kumo. Cache: $LH_JA_CACHE or <voice-lines>/_tts_cache/kokoro-ja/.
"""
import hashlib
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

from ja_front import phonemes

VOICE_LINES = os.environ.get("LH_VOICE_LINES", "/Users/rjca/RJCA/RJCA-projects/voice-lines")
if VOICE_LINES not in sys.path:
    sys.path.insert(0, VOICE_LINES)
CACHE = os.environ.get("LH_JA_CACHE") or os.path.join(VOICE_LINES, "_tts_cache", "kokoro-ja")
SR = 24000
_eng = {}


def _resample(x, sr, to=SR):
    if sr == to:
        return x.astype(np.float32)
    out = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                          "-f", "f32le", "-ar", str(to), "-"], input=x.astype(np.float32).tobytes(),
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def _pipeline():
    if "p" not in _eng:
        import mlx.core as mx
        # MLX keeps freed Metal buffers in its own cache and never returns them; with every line a
        # different length that cache grew past 11 GB on a 16 GB Mac. Cap it ($LH_MLX_CACHE_GB, default 8).
        mx.set_cache_limit(int(float(os.environ.get("LH_MLX_CACHE_GB", "8")) * 1024 ** 3))
        from mlx_audio.tts.utils import load_model
        from mlx_audio.tts.models.kokoro.pipeline import KokoroPipeline
        m = load_model("mlx-community/Kokoro-82M-bf16")
        # lang 'a' only to get a pipeline object; we feed phonemes, so its G2P is never used
        _eng["p"] = KokoroPipeline(lang_code="a", model=m, repo_id="mlx-community/Kokoro-82M-bf16")
        _eng["sr"] = m.sample_rate
    return _eng["p"]


def trim(x, thr=0.01, pre=0.03, post=0.08):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x
    return x[max(0, idx[0] - int(pre * SR)):min(len(x), idx[-1] + int(post * SR))]


def synth(voice, speed, kana, ps=None):
    ps = ps or phonemes(kana)
    key = hashlib.sha1(ps.encode()).hexdigest()[:16]
    path = os.path.join(CACHE, voice, f"{speed:.2f}", key + ".wav")
    if os.path.exists(path):
        return sf.read(path, dtype="float32")[0]
    p = _pipeline()
    res = list(p.generate_from_tokens(ps, voice=voice, speed=speed))
    x = np.concatenate([np.array(r.output.audio, dtype=np.float32).reshape(-1) for r in res])
    x = trim(_resample(x, _eng["sr"]))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sf.write(path, x, SR)
    return x


# ------------------------------------------------------------ whisper check (local whisper-small)

def _asr():
    if "asr" not in _eng:
        from transformers import pipeline
        _eng["asr"] = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="cpu")
    return _eng["asr"]


def hear(mp3_or_audio, sr=None):
    """Transcribe Japanese (whisper-small, already cached). -> text."""
    if isinstance(mp3_or_audio, str):
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", mp3_or_audio, "-f", "f32le", "-ar", "16000",
                              "-ac", "1", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, dtype=np.float32).copy()
    else:
        x = _resample(mp3_or_audio, sr or SR, 16000)
    out = _asr()({"raw": x, "sampling_rate": 16000}, generate_kwargs={"language": "ja", "task": "transcribe"})
    return out["text"].strip()
