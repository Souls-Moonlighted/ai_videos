"""Low-level DSP helpers: pitch conversion, FFT low-pass, panning, and room reverb."""

from __future__ import annotations

import numpy as np
from config import SAMPLE_RATE


def note_freq(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def lowpass_fft(
    x: np.ndarray, cutoff_hz: float, order: int = 4, sr: int = SAMPLE_RATE
) -> np.ndarray:
    """Zero-phase smooth Butterworth-like FFT low-pass filter."""
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / sr)
    X = np.fft.rfft(x)
    H = 1.0 / (1.0 + (freqs / cutoff_hz) ** order)
    return np.fft.irfft(X * H, n=n)


def soft_triangle(phase: np.ndarray) -> np.ndarray:
    return (2.0 / np.pi) * np.arcsin(np.sin(phase) * 0.99)


def add_stereo(
    buf: np.ndarray,
    start_s: float,
    sig: np.ndarray,
    pan: float = 0.0,
    gain: float = 1.0,
    sr: int = SAMPLE_RATE,
) -> None:
    """Mix mono signal into stereo buf with equal-power panning (-1=L, +1=R)."""
    i0 = int(round(start_s * sr))
    if i0 >= buf.shape[0] or i0 + len(sig) <= 0:
        return
    s0 = max(0, -i0)
    d0 = max(0, i0)
    length = min(len(sig) - s0, buf.shape[0] - d0)
    if length <= 0:
        return
    angle = (pan + 1.0) * (np.pi / 4.0)
    gl = np.cos(angle) * gain
    gr = np.sin(angle) * gain
    seg = sig[s0 : s0 + length]
    buf[d0 : d0 + length, 0] += seg * gl
    buf[d0 : d0 + length, 1] += seg * gr


def apply_warm_room_reverb(
    stereo: np.ndarray,
    wet: float = 0.15,
    cutoff_hz: float = 1800.0,
    sr: int = SAMPLE_RATE,
) -> np.ndarray:
    """Cohesive multi-tap + diffuse stereo room reverb low-passed for warm acoustic glue."""
    rng = np.random.default_rng(1947)
    ir_dur = 1.6
    ir_len = int(round(ir_dur * sr))
    t_ir = np.arange(ir_len, dtype=np.float64) / sr

    # Smooth diffuse room tail (RT60 ~ 1.3s) with 18ms pre-delay fade-in
    decay = np.exp(-t_ir / 0.28)
    pre_n = int(0.018 * sr)
    ramp_n = int(0.025 * sr)
    tail_env = decay.copy()
    tail_env[:pre_n] = 0.0
    tail_env[pre_n : pre_n + ramp_n] *= np.linspace(0.0, 1.0, ramp_n)

    ir_l = rng.standard_normal(ir_len) * tail_env * 0.25
    ir_r = rng.standard_normal(ir_len) * tail_env * 0.25

    # Distinct early room reflection taps (prime-spaced ms, gently decorrelated L/R)
    taps_l = [
        (0.023, 0.52),
        (0.041, -0.40),
        (0.067, 0.32),
        (0.097, -0.24),
        (0.137, 0.18),
        (0.181, -0.13),
    ]
    taps_r = [
        (0.029, 0.50),
        (0.047, -0.38),
        (0.073, 0.30),
        (0.103, -0.23),
        (0.149, 0.17),
        (0.193, -0.12),
    ]
    for dt, amp in taps_l:
        ir_l[int(dt * sr)] += amp
    for dt, amp in taps_r:
        ir_r[int(dt * sr)] += amp

    # Normalize IR energy so wet gain directly controls reverb mix level
    ir_l /= np.sqrt(np.sum(ir_l**2) + 1e-12)
    ir_r /= np.sqrt(np.sum(ir_r**2) + 1e-12)

    n = stereo.shape[0]
    fft_n = 1 << int(np.ceil(np.log2(n + ir_len - 1)))
    wet_l = np.fft.irfft(
        np.fft.rfft(stereo[:, 0], fft_n) * np.fft.rfft(ir_l, fft_n), fft_n
    )[:n]
    wet_r = np.fft.irfft(
        np.fft.rfft(stereo[:, 1], fft_n) * np.fft.rfft(ir_r, fft_n), fft_n
    )[:n]

    # Warm low-pass on the wet reverb return
    wet_l = lowpass_fft(wet_l, cutoff_hz, sr=sr)
    wet_r = lowpass_fft(wet_r, cutoff_hz, sr=sr)

    out = np.empty_like(stereo)
    dry = 1.0 - wet
    out[:, 0] = stereo[:, 0] * dry + wet_l * wet
    out[:, 1] = stereo[:, 1] * dry + wet_r * wet
    return out
