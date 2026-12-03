"""Hold a short kana clip's vowel and let it fade, so a lone kana does not sound cut off.

A system voice (macOS Kyoko) says a lone kana as a clipped syllable: about 0.1 s of vowel that dies
in ~30 ms. Teaching recordings hold each kana for about half a second and let it fall away. This
stretches the steady middle of the last voiced run (the vowel) with the WORLD vocoder (pitch kept),
then lets the voice fade over ~0.15 s with a slight fall in pitch. The consonant onset is kept from
the original clip (WORLD smears bursts such as k / t / ts).
"""
import numpy as np
import pyworld as pw


def hold(x, sr, held=0.36, fade=0.16, fp=5.0, lift=0.0, rise=0.0, fall=0.06, wobble=0.0):
    """x: float mono -> float64 mono at sr, vowel held about `held` s, then a `fade` s release.

    Tone (all in semitones; 0 keeps the voice's own flat delivery): `lift` raises the whole kana,
    `rise` lifts the vowel in its first third (a bright, "listen!" start), `fall` is how far the
    end drops (as a fraction of pitch, 0.06 = about 1 semitone), `wobble` a slow natural sway
    while it is held (a flat held pitch sounds robotic).
    """
    x = np.ascontiguousarray(x, dtype=np.float64)
    f0, t = pw.harvest(x, sr, frame_period=fp, f0_floor=120, f0_ceil=500)
    sp = pw.cheaptrick(x, f0, t, sr)
    ap = pw.d4c(x, f0, t, sr)
    n = len(f0)
    en = 10 * np.log10(np.mean(sp, axis=1) + 1e-12)
    v = (f0 > 0) & (en > en.max() - 25)
    idx = np.flatnonzero(v)
    if not len(idx):
        return x
    end = idx[-1]
    start = end
    while start - 1 >= 0 and v[start - 1]:
        start -= 1
    vstart = start  # where voicing begins, quiet voiced onsets (g, b, n) included
    while vstart - 1 >= 0 and f0[vstart - 1] > 0:
        vstart -= 1
    a = start + (end - start) // 3
    b = max(a + 1, end - (end - start) // 4)
    cur = (b - a) * fp / 1000
    want = max(cur, held - (end - start) * fp / 1000 + cur)
    src = np.linspace(a, b, int(round(want * 1000 / fp)))
    lo = np.floor(src).astype(int)
    hi = np.minimum(lo + 1, n - 1)
    w = src - lo

    def stretch(m):
        ww = w[:, None] if m.ndim == 2 else w
        return m[lo] * (1 - ww) + m[hi] * ww

    nf = int(fade * 1000 / fp)
    f0n = np.concatenate([f0[:a], stretch(f0), f0[b:end + 1], np.repeat(f0[end:end + 1], nf)])
    spn = np.vstack([sp[:a], stretch(sp), sp[b:end + 1], np.repeat(sp[end:end + 1], nf, 0)])
    apn = np.vstack([ap[:a], stretch(ap), ap[b:end + 1], np.repeat(ap[end:end + 1], nf, 0)])
    m = min(len(f0n), int(1.6 * nf))
    r = np.linspace(0, 1, m)
    f0n[-m:] *= 1 - fall * r
    if lift or rise or wobble:
        # Shape the voiced part from where voicing starts: up `lift`, a rise over the first third
        # of the vowel that eases back down by the end, and a slow sway (~4 Hz) while held.
        vs = vstart
        k = len(f0n) - vs
        u = np.linspace(0, 1, k)
        arc = rise * np.sin(np.pi * np.clip(u / 0.66, 0, 1) * 0.5) * (1 - 0.5 * np.clip((u - 0.66) / 0.34, 0, 1))
        sway = wobble * np.sin(2 * np.pi * 4.2 * np.arange(k) * fp / 1000) * np.sin(np.pi * u)
        f0n[vs:] *= 2 ** ((lift + arc + sway) / 12)
    spn[-m:] *= (((1 - r) ** 1.4) ** 2 + 1e-8)[:, None]  # sp is power: amplitude falls as (1 - r)^1.4
    y = pw.synthesize(np.ascontiguousarray(f0n), np.ascontiguousarray(spn), np.ascontiguousarray(apn), sr, fp)
    # Re-pitched (lift / rise): keep only what comes before voicing, so a voiced onset (n, m, g)
    # does not jump in pitch where the copy ends.
    cut = int(vstart * fp / 1000 * sr) if (lift or rise) else int(start * fp / 1000 * sr) + int(0.015 * sr)
    xf = int((0.008 if (lift or rise) else 0.012) * sr)
    if cut + xf < min(len(x), len(y)):
        ramp = np.linspace(0, 1, xf)
        y[:cut] = x[:cut]
        y[cut:cut + xf] = x[cut:cut + xf] * (1 - ramp) + y[cut:cut + xf] * ramp
    return y
