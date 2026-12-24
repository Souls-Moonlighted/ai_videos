"""Synthesizer voices: ambient pad chord, felt Rhodes/piano pulse, and harmonic chime."""

from __future__ import annotations

import numpy as np
from config import SAMPLE_RATE

from audio.dsp import note_freq, soft_triangle


def synth_pad_chord(
    midis: list[int],
    dur: float,
    xfade: float = 0.35,
    sr: int = SAMPLE_RATE,
) -> tuple[np.ndarray, np.ndarray]:
    """Warm, open ambient pad with clean equal-power crossfade edges."""
    n = int(round(dur * sr))
    t = np.arange(n, dtype=np.float64) / sr

    env = np.ones(n, dtype=np.float64)
    nf = min(int(round(xfade * sr)), n // 2)
    if nf > 0:
        ramp = np.linspace(0.0, 1.0, nf)
        # Equal-power sine/cosine fade so overlapping adjacent chords keep flat energy
        env[:nf] = np.sin(0.5 * np.pi * ramp)
        env[-nf:] = np.cos(0.5 * np.pi * ramp)

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)
    for k, m in enumerate(midis):
        f = note_freq(m)
        # Very subtle stereo detune for warmth without chorus wobble
        det = 0.0011 * (1 if k % 2 == 0 else -1)
        ph_l = 2.0 * np.pi * (f * (1.0 + det)) * t + k * 0.65
        ph_r = 2.0 * np.pi * (f * (1.0 - det)) * t + k * 1.15
        w_l = (
            0.84 * np.sin(ph_l) + 0.12 * np.sin(2.0 * ph_l) + 0.04 * soft_triangle(ph_l)
        )
        w_r = (
            0.84 * np.sin(ph_r) + 0.12 * np.sin(2.0 * ph_r) + 0.04 * soft_triangle(ph_r)
        )

        pan = -0.35 + (k / max(1, len(midis) - 1)) * 0.70
        ang = (pan + 1.0) * (np.pi / 4.0)
        weight = 1.15 if k == 0 else 0.78
        left += w_l * np.cos(ang) * weight
        right += w_r * np.sin(ang) * weight

    # Gentle slow breathing LFO
    lfo = 0.94 + 0.06 * np.sin(2.0 * np.pi * 0.12 * t)
    norm = len(midis) * 0.85
    return (left * env * lfo) / norm, (right * env * lfo) / norm


def synth_felt_rhodes(midi: int, dur: float = 2.4, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Soft felt-piano / warm Rhodes tone with rounded attack and gentle decay."""
    n = int(round(dur * sr))
    t = np.arange(n, dtype=np.float64) / sr
    f = note_freq(midi)

    # Rounded felt-hammer attack (~18ms) + natural warm decay
    env = (1.0 - np.exp(-t / 0.018)) * np.exp(-t / 0.95)
    tail = min(int(0.15 * sr), n)
    env[-tail:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, tail)))

    sig = (
        0.78 * np.sin(2.0 * np.pi * f * t)
        + 0.17 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-t / 0.42)
        + 0.05 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-t / 0.18)
    )
    return sig * env


def synth_harmonic_accent(
    midi: int, dur: float = 1.8, sr: int = SAMPLE_RATE
) -> np.ndarray:
    """Delicate glassy harmonic chime for sparse story-beat accents."""
    n = int(round(dur * sr))
    t = np.arange(n, dtype=np.float64) / sr
    f = note_freq(midi)

    env = (1.0 - np.exp(-t / 0.016)) * np.exp(-t / 0.65)
    tail = min(int(0.18 * sr), n)
    env[-tail:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, tail)))

    sig = (
        0.82 * np.sin(2.0 * np.pi * f * t)
        + 0.15 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-t / 0.35)
        + 0.03 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-t / 0.15)
    )
    return sig * env
