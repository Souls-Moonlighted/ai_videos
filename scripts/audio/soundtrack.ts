/**
 * Minimalist, calm 48kHz stereo documentary soundtrack arrangement and WAV export.
 * Ported faithfully from bell_labs/audio/soundtrack.py.
 */

import fs from "node:fs";
import path from "node:path";
import {
  addStereo,
  applyWarmRoomReverb,
  createStereoBuffer,
  lowpassZeroPhase,
  SAMPLE_RATE,
  TOTAL_DURATION,
} from "./dsp";
import { synthFeltRhodes, synthHarmonicAccent, synthPadChord } from "./instruments";

function writeStereoWav16(
  filePath: string,
  left: Float64Array,
  right: Float64Array,
  sr: number,
): void {
  const n = left.length;
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = n * numChannels * bytesPerSample;
  const buf = Buffer.allocUnsafe(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * numChannels * bytesPerSample, 28); // byte rate
  buf.writeUInt16LE(numChannels * bytesPerSample, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < n; i++) {
    let l = Math.round(left[i] * 32767.0);
    if (l > 32767) l = 32767;
    else if (l < -32768) l = -32768;

    let r = Math.round(right[i] * 32767.0);
    if (r > 32767) r = 32767;
    else if (r < -32768) r = -32768;

    buf.writeInt16LE(l, offset);
    buf.writeInt16LE(r, offset + 2);
    offset += 4;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

export function renderBellLabsSoundtrack(outputWav: string): string {
  const sr = SAMPLE_RATE;
  const duration = TOTAL_DURATION;
  const nSamples = Math.round(sr * duration);

  const padBuf = createStereoBuffer(nSamples);
  const pulseBuf = createStereoBuffer(nSamples);
  const accentBuf = createStereoBuffer(nSamples);

  // 1. Calm 80 BPM (0.75s beat), open 4-chord cycle every 6.0s: Am7 -> Fmaj7 -> C -> Gsus4
  const chords: ReadonlyArray<ReadonlyArray<number>> = [
    [45, 52, 55, 60], // Am7   (A2, E3, G3, C4)
    [41, 48, 57, 64], // Fmaj7 (F2, C3, A3, E4)
    [48, 55, 60, 64], // C     (C3, G3, C4, E4)
    [43, 50, 55, 60], // Gsus4 (G2, D3, G3, C4)
  ];

  // Sparse felt-piano / soft Rhodes pulse: 1 chord-tone note every 1.5s (4 notes per 6.0s bar).
  const pulsePatterns: ReadonlyArray<ReadonlyArray<number>> = [
    [69, 72, 67, 64], // Am7:   A4, C5, G4, E4
    [64, 69, 72, 69], // Fmaj7: E4, A4, C5, A4
    [67, 72, 76, 72], // C:     G4, C5, E5, C5
    [62, 67, 72, 67], // Gsus4: D4, G4, C5, G4
  ];
  const pulseVel = [0.95, 0.80, 0.88, 0.74];
  const pulsePans = [-0.20, 0.16, -0.10, 0.22];

  const chordDur = 6.0;
  const xfade = 0.35;

  const chordSchedule: Array<[number, number, number]> = [];
  for (let i = 0; i < 18; i++) {
    chordSchedule.push([i * chordDur, chordDur, i % chords.length]);
  }
  // Final C tonic hold (108..117s)
  chordSchedule.push([108.0, duration - 108.0, 2]);

  for (let idxC = 0; idxC < chordSchedule.length; idxC++) {
    const [t0, segDur, cIdx] = chordSchedule[idxC];
    const isLast = idxC === chordSchedule.length - 1;
    const actualDur = isLast ? segDur : segDur + xfade;
    const { left: cl, right: cr } = synthPadChord(chords[cIdx], actualDur, xfade, sr);
    const i0 = Math.round(t0 * sr);
    const length = Math.min(cl.length, nSamples - i0);
    if (length > 0) {
      const padGain = t0 >= 102.0 ? 0.42 : 0.38;
      for (let i = 0; i < length; i++) {
        padBuf.left[i0 + i] += cl[i] * padGain;
        padBuf.right[i0 + i] += cr[i] * padGain;
      }
    }

    const pat = pulsePatterns[cIdx];
    const nSteps = Math.round(segDur / 1.5);
    for (let step = 0; step < nSteps; step++) {
      const tp = t0 + step * 1.5;
      if (tp < 1.5 || tp >= 109.5) continue;
      const m = pat[step % pat.length];
      const note = synthFeltRhodes(m, 2.4, sr);
      let baseGain = 0.145 * pulseVel[step % pulseVel.length];
      if (tp >= 105.0) {
        baseGain *= 0.82;
      }
      addStereo(pulseBuf, tp, note, pulsePans[step % pulsePans.length], baseGain, sr);
    }
  }

  // Warm zero-phase low-pass filters per bus
  padBuf.left = lowpassZeroPhase(padBuf.left, 650.0, sr);
  padBuf.right = lowpassZeroPhase(padBuf.right, 650.0, sr);

  pulseBuf.left = lowpassZeroPhase(pulseBuf.left, 1400.0, sr);
  pulseBuf.right = lowpassZeroPhase(pulseBuf.right, 1400.0, sr);

  // 2. Ultra-minimal harmonic story-beat accents
  // (a) Send click (3.85s): soft C5 chime
  addStereo(accentBuf, 3.85, synthHarmonicAccent(72, 1.5, sr), 0.14, 0.115, sr);

  // (b) Layer 1 start (36.0s): soft G4 / C5 harmonic
  addStereo(accentBuf, 36.00, synthHarmonicAccent(67, 1.9, sr), -0.12, 0.095, sr);
  addStereo(accentBuf, 36.06, synthHarmonicAccent(72, 1.9, sr), 0.12, 0.095, sr);

  // (c) Hamming repair (81.5s): warm E5 + G5 resolve
  addStereo(accentBuf, 81.50, synthHarmonicAccent(76, 1.9, sr), -0.12, 0.095, sr);
  addStereo(accentBuf, 81.58, synthHarmonicAccent(79, 1.9, sr), 0.12, 0.090, sr);

  // (d) Bell Labs closing reveal (110.2s): gentle rising C-major triad C4-E4-G4-C5
  const closingNotes: ReadonlyArray<[number, number]> = [
    [60, -0.22],
    [64, -0.07],
    [67, 0.08],
    [72, 0.22],
  ];
  for (let idx = 0; idx < closingNotes.length; idx++) {
    const [m, pan] = closingNotes[idx];
    addStereo(accentBuf, 110.20 + idx * 0.14, synthHarmonicAccent(m, 3.4, sr), pan, 0.090, sr);
  }

  accentBuf.left = lowpassZeroPhase(accentBuf.left, 2400.0, sr);
  accentBuf.right = lowpassZeroPhase(accentBuf.right, 2400.0, sr);

  // 3. Sum stems and glue in one warm acoustic room (wet=0.15, cutoff=1800 Hz)
  const mixed = createStereoBuffer(nSamples);
  for (let i = 0; i < nSamples; i++) {
    mixed.left[i] = padBuf.left[i] + pulseBuf.left[i] + accentBuf.left[i];
    mixed.right[i] = padBuf.right[i] + pulseBuf.right[i] + accentBuf.right[i];
  }
  const buf = applyWarmRoomReverb(mixed, 0.15, 1800.0, sr);

  // Remove any tiny DC offset before fades
  let sumL = 0.0;
  let sumR = 0.0;
  for (let i = 0; i < nSamples; i++) {
    sumL += buf.left[i];
    sumR += buf.right[i];
  }
  const meanL = sumL / nSamples;
  const meanR = sumR / nSamples;
  for (let i = 0; i < nSamples; i++) {
    buf.left[i] -= meanL;
    buf.right[i] -= meanR;
  }

  // 4. Clean headroom: 1.5s smooth fade-in, 2.5s smooth fade-out, peak normalized to 0.70
  const fadeIn = Math.round(1.5 * sr);
  const fadeOut = Math.round(2.5 * sr);
  const fadeInDenom = fadeIn > 1 ? fadeIn - 1 : 1;
  const fadeOutDenom = fadeOut > 1 ? fadeOut - 1 : 1;
  for (let i = 0; i < fadeIn; i++) {
    const g = 0.5 * (1.0 - Math.cos((Math.PI * i) / fadeInDenom));
    buf.left[i] *= g;
    buf.right[i] *= g;
  }
  for (let i = 0; i < fadeOut; i++) {
    const g = 0.5 * (1.0 + Math.cos((Math.PI * i) / fadeOutDenom));
    const idx = nSamples - fadeOut + i;
    buf.left[idx] *= g;
    buf.right[idx] *= g;
  }

  let peak = 0.0;
  let hasNaN = false;
  for (let i = 0; i < nSamples; i++) {
    const l = buf.left[i];
    const r = buf.right[i];
    if (!Number.isFinite(l) || !Number.isFinite(r)) {
      hasNaN = true;
      break;
    }
    const al = Math.abs(l);
    const ar = Math.abs(r);
    if (al > peak) peak = al;
    if (ar > peak) peak = ar;
  }
  if (hasNaN) {
    throw new Error("Audio buffer contains NaN or Inf values.");
  }

  if (peak > 0.0) {
    const gain = 0.70 / peak;
    for (let i = 0; i < nSamples; i++) {
      buf.left[i] *= gain;
      buf.right[i] *= gain;
    }
  }

  // Soft-safety clamp check
  for (let i = 0; i < nSamples; i++) {
    if (buf.left[i] > 1.0) buf.left[i] = 1.0;
    else if (buf.left[i] < -1.0) buf.left[i] = -1.0;
    if (buf.right[i] > 1.0) buf.right[i] = 1.0;
    else if (buf.right[i] < -1.0) buf.right[i] = -1.0;
  }

  writeStereoWav16(outputWav, buf.left, buf.right, sr);

  let sumSq = 0.0;
  for (let i = 0; i < nSamples; i++) {
    sumSq += buf.left[i] * buf.left[i] + buf.right[i] * buf.right[i];
  }
  const rms = Math.sqrt(sumSq / (2 * nSamples));
  const crestDb = 20.0 * Math.log10((0.70 + 1e-12) / (rms + 1e-12));
  console.log(
    `Wrote ${outputWav} (${(nSamples / sr).toFixed(2)}s, peak_before_norm=${peak.toFixed(4)}, rms=${rms.toFixed(4)}, crest=${crestDb.toFixed(2)} dB)`,
  );
  return outputWav;
}
