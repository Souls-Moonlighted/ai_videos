"""Minimalist, calm 48kHz stereo documentary soundtrack arrangement and export."""

from __future__ import annotations

import wave
from pathlib import Path

import numpy as np
from config import SAMPLE_RATE, SOUNDTRACK_PATH, TOTAL_DURATION

from audio.dsp import add_stereo, apply_warm_room_reverb, lowpass_fft
from audio.instruments import synth_felt_rhodes, synth_harmonic_accent, synth_pad_chord


def render_soundtrack(output_wav: Path = SOUNDTRACK_PATH) -> Path:
    sr = SAMPLE_RATE
    duration = TOTAL_DURATION
    n_samples = int(sr * duration)

    pad_buf = np.zeros((n_samples, 2), dtype=np.float64)
    pulse_buf = np.zeros((n_samples, 2), dtype=np.float64)
    accent_buf = np.zeros((n_samples, 2), dtype=np.float64)

    # 1. Calm 80 BPM (0.75s beat), open 4-chord cycle every 6.0s: Am7 -> Fmaj7 -> C -> Gsus4
    #    Strictly C Major diatonic/pentatonic voicings, 4 open voices, zero minor-2nd clashes.
    chords = [
        [45, 52, 55, 60],  # Am7   (A2, E3, G3, C4)
        [41, 48, 57, 64],  # Fmaj7 (F2, C3, A3, E4)
        [48, 55, 60, 64],  # C     (C3, G3, C4, E4)
        [43, 50, 55, 60],  # Gsus4 (G2, D3, G3, C4)
    ]
    # Sparse felt-piano / soft Rhodes pulse: 1 chord-tone note every 1.5s (4 notes per 6.0s bar).
    # All notes strictly in C major pentatonic {C, D, E, G, A} and members of the active chord.
    pulse_patterns = [
        [69, 72, 67, 64],  # Am7:   A4, C5, G4, E4
        [64, 69, 72, 69],  # Fmaj7: E4, A4, C5, A4
        [67, 72, 76, 72],  # C:     G4, C5, E5, C5
        [62, 67, 72, 67],  # Gsus4: D4, G4, C5, G4
    ]
    pulse_vel = [0.95, 0.80, 0.88, 0.74]
    pulse_pans = [-0.20, 0.16, -0.10, 0.22]

    chord_dur = 6.0
    xfade = 0.35
    # 18 six-second chords cover 0..108s; final C holds cleanly through 108..117s
    # so the closing Bell Labs reveal (110.2s) and 2.5s fade-out resolve serenely on tonic C.
    chord_schedule: list[tuple[float, float, int]] = []
    for i in range(18):
        chord_schedule.append((i * chord_dur, chord_dur, i % len(chords)))
    chord_schedule.append(
        (108.0, duration - 108.0, 2)
    )  # Final C tonic hold (108..117s)

    for idx_c, (t0, seg_dur, c_idx) in enumerate(chord_schedule):
        is_last = idx_c == len(chord_schedule) - 1
        actual_dur = seg_dur if is_last else seg_dur + xfade
        cl, cr = synth_pad_chord(chords[c_idx], actual_dur, xfade=xfade, sr=sr)
        i0 = int(round(t0 * sr))
        length = min(len(cl), n_samples - i0)
        if length > 0:
            # Subtle warm swell during closing scene (102s..117s)
            pad_gain = 0.42 if t0 >= 102.0 else 0.38
            pad_buf[i0 : i0 + length, 0] += cl[:length] * pad_gain
            pad_buf[i0 : i0 + length, 1] += cr[:length] * pad_gain

        # Sparse felt-piano / soft Rhodes pulse: 1 gentle note every 1.5s
        pat = pulse_patterns[c_idx]
        n_steps = int(round(seg_dur / 1.5))
        for step in range(n_steps):
            tp = t0 + step * 1.5
            # Skip t=0.0 so pad opens softly first; taper off cleanly before 110.2s closing triad
            if tp < 1.5 or tp >= 109.5:
                continue
            m = pat[step % len(pat)]
            note = synth_felt_rhodes(m, dur=2.4, sr=sr)
            base_gain = 0.145 * pulse_vel[step % len(pulse_vel)]
            if tp >= 105.0:
                base_gain *= 0.82
            add_stereo(
                pulse_buf,
                tp,
                note,
                pan=pulse_pans[step % len(pulse_pans)],
                gain=base_gain,
                sr=sr,
            )

    # Warm low-pass filters per bus
    pad_buf[:, 0] = lowpass_fft(pad_buf[:, 0], 650.0, sr=sr)
    pad_buf[:, 1] = lowpass_fft(pad_buf[:, 1], 650.0, sr=sr)

    pulse_buf[:, 0] = lowpass_fft(pulse_buf[:, 0], 1400.0, sr=sr)
    pulse_buf[:, 1] = lowpass_fft(pulse_buf[:, 1], 1400.0, sr=sr)

    # 2. Ultra-minimal accents ONLY (4 delicate, in-key harmonic accents at major story beats)
    #    (a) Send click (3.85s): soft C5 chime (consonant minor 3rd over Am7)
    add_stereo(
        accent_buf,
        3.85,
        synth_harmonic_accent(72, dur=1.5, sr=sr),
        pan=0.14,
        gain=0.115,
        sr=sr,
    )

    #    (b) Layer 1 start (36.0s): soft G4 / C5 harmonic (lands cleanly on C major chord)
    add_stereo(
        accent_buf,
        36.00,
        synth_harmonic_accent(67, dur=1.9, sr=sr),
        pan=-0.12,
        gain=0.095,
        sr=sr,
    )
    add_stereo(
        accent_buf,
        36.06,
        synth_harmonic_accent(72, dur=1.9, sr=sr),
        pan=0.12,
        gain=0.095,
        sr=sr,
    )

    #    (c) Hamming repair (81.5s): warm E5 + G5 resolve (maj7 + 9 over Fmaj7)
    add_stereo(
        accent_buf,
        81.50,
        synth_harmonic_accent(76, dur=1.9, sr=sr),
        pan=-0.12,
        gain=0.095,
        sr=sr,
    )
    add_stereo(
        accent_buf,
        81.58,
        synth_harmonic_accent(79, dur=1.9, sr=sr),
        pan=0.12,
        gain=0.090,
        sr=sr,
    )

    #    (d) Bell Labs closing reveal (110.2s): gentle rising C-major triad C4-E4-G4-C5
    for idx, (m, pan) in enumerate([(60, -0.22), (64, -0.07), (67, 0.08), (72, 0.22)]):
        add_stereo(
            accent_buf,
            110.20 + idx * 0.14,
            synth_harmonic_accent(m, dur=3.4, sr=sr),
            pan=pan,
            gain=0.090,
            sr=sr,
        )

    # Smooth top-end polish on accents so they never sound sharp
    accent_buf[:, 0] = lowpass_fft(accent_buf[:, 0], 2400.0, sr=sr)
    accent_buf[:, 1] = lowpass_fft(accent_buf[:, 1], 2400.0, sr=sr)

    # 3. Sum stems and glue in one warm acoustic room (wet ~0.15, low-passed at 1800 Hz)
    buf = pad_buf + pulse_buf + accent_buf
    buf = apply_warm_room_reverb(buf, wet=0.15, cutoff_hz=1800.0, sr=sr)

    # Remove any tiny DC offset before fades
    buf -= np.mean(buf, axis=0, keepdims=True)

    # 4. Clean headroom: 1.5s smooth fade-in, 2.5s smooth fade-out, peak normalized to 0.70
    fade_in = int(round(1.5 * sr))
    fade_out = int(round(2.5 * sr))
    buf[:fade_in] *= (0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fade_in))))[
        :, None
    ]
    buf[-fade_out:] *= (0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fade_out))))[
        :, None
    ]

    peak = float(np.max(np.abs(buf)))
    if peak > 0.0:
        buf = buf * (0.70 / peak)

    pcm16 = np.clip(np.round(buf * 32767.0), -32768, 32767).astype(np.int16)
    output_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(output_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())

    rms = float(np.sqrt(np.mean(buf**2)))
    crest_db = 20.0 * np.log10((0.70 + 1e-12) / (rms + 1e-12))
    print(
        f"Wrote {output_wav} ({n_samples / sr:.2f}s, peak_before_norm={peak:.4f}, rms={rms:.4f}, crest={crest_db:.2f} dB)"
    )
    return output_wav
