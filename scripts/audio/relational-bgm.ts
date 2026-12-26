/**
 * Calm, studious ambient stereo BGM for the Relational Database deep-dive video.
 * Low-passed below 1.4 kHz to keep vocal headroom crystal clear under narration.
 */

import {
  addStereo,
  applyWarmRoomReverb,
  createStereoBuffer,
  lowpassZeroPhase,
  SAMPLE_RATE,
} from "./dsp";
import { synthFeltRhodes, synthHarmonicAccent, synthPadChord } from "./instruments";
import { writeStereoWav16 } from "./wav";

interface ChordVoicing {
  readonly midis: readonly number[];
  readonly rhodes: readonly number[];
}

// D minor / F major / C major / Bbmaj7 ambient cycle
const CHORD_PROGRESSION: readonly ChordVoicing[] = [
  { midis: [50, 57, 60, 64, 69], rhodes: [62, 69, 64] }, // Dm9
  { midis: [46, 53, 57, 62, 65], rhodes: [58, 65, 62] }, // Bbmaj7
  { midis: [48, 53, 57, 60, 64], rhodes: [60, 64, 69] }, // Fmaj9/C
  { midis: [48, 55, 60, 62, 67], rhodes: [60, 67, 62] }, // Cadd9
  { midis: [45, 52, 55, 60, 64], rhodes: [57, 64, 60] }, // Am7
  { midis: [43, 50, 53, 57, 62], rhodes: [55, 62, 57] }, // Gm9
];

// Subtle alternate upper voicing on odd cycles for organic long-form motion
const CHORD_PROGRESSION_ALT: readonly ChordVoicing[] = [
  { midis: [50, 57, 64, 69, 72], rhodes: [69, 64, 62] }, // Dm9 open
  { midis: [46, 53, 58, 62, 69], rhodes: [65, 62, 57] }, // Bbmaj7 open
  { midis: [41, 53, 57, 60, 64], rhodes: [64, 60, 65] }, // Fmaj7
  { midis: [48, 55, 62, 64, 67], rhodes: [67, 62, 60] }, // Cadd9 open
  { midis: [45, 52, 57, 60, 67], rhodes: [64, 60, 55] }, // Am7 add11
  { midis: [43, 50, 55, 57, 62], rhodes: [62, 57, 53] }, // Gm9 open
];

// Soft scene transition chime pitches (D minor pentatonic)
const BOUNDARY_CHIMES = [69, 72, 74, 77, 72, 74];

export function renderRelationalDatabaseBgm(
  outputWav: string,
  totalDurationSec: number,
  sceneBoundariesSec: readonly number[],
  sr: number = SAMPLE_RATE,
): string {
  const safeDur = Math.max(4.0, totalDurationSec);
  const nSamples = Math.round(safeDur * sr);
  const buf = createStereoBuffer(nSamples);

  const chordStep = 8.0;
  const chordOverlap = 1.6;
  const chordDur = chordStep + chordOverlap;
  const numChords = Math.ceil(safeDur / chordStep) + 1;

  for (let idx = 0; idx < numChords; idx++) {
    const startS = idx * chordStep;
    if (startS >= safeDur) break;

    const cycle = Math.floor(idx / CHORD_PROGRESSION.length);
    const voicingIdx = idx % CHORD_PROGRESSION.length;
    const bank = cycle % 2 === 0 ? CHORD_PROGRESSION : CHORD_PROGRESSION_ALT;
    const voicing = bank[voicingIdx];

    // Hold final chords steady past EOF so RelationalDatabaseVideo.tsx globalFadeOut owns the ending tail
    const dur = chordDur;
    const pad = synthPadChord(voicing.midis, dur, Math.min(1.4, dur * 0.35), sr);
    const padGain = 0.24;
    const i0 = Math.round(startS * sr);
    const len = Math.min(pad.left.length, nSamples - i0);
    for (let i = 0; i < len; i++) {
      buf.left[i0 + i] += pad.left[i] * padGain;
      buf.right[i0 + i] += pad.right[i] * padGain;
    }

    // Sparse felt Rhodes pulse: gentle melodic breathing room
    const pulseOffset = idx % 2 === 0 ? 1.8 : 4.2;
    const noteTime = startS + pulseOffset;
    if (noteTime < safeDur - 1.5) {
      const noteMidi = voicing.rhodes[cycle % voicing.rhodes.length];
      const rhodes = synthFeltRhodes(noteMidi, 3.2, sr);
      const pan = idx % 2 === 0 ? -0.3 : 0.3;
      addStereo(buf, noteTime, rhodes, pan, 0.16, sr);
    }

    // Occasional second soft upper note every 3rd chord
    if (idx % 3 === 1) {
      const secondTime = startS + 5.6;
      if (secondTime < safeDur - 1.5) {
        const noteMidi = voicing.rhodes[(cycle + 1) % voicing.rhodes.length] + 12;
        const rhodes = synthFeltRhodes(noteMidi, 2.8, sr);
        addStereo(buf, secondTime, rhodes, 0.22, 0.085, sr);
      }
    }
  }

  // Subtle harmonic accent at each scene transition boundary
  sceneBoundariesSec.forEach((boundaryS, idx) => {
    if (boundaryS > 0.5 && boundaryS < safeDur - 2.0) {
      const midi = BOUNDARY_CHIMES[idx % BOUNDARY_CHIMES.length];
      const chime = synthHarmonicAccent(midi, 2.6, sr);
      const pan = idx % 2 === 0 ? -0.18 : 0.18;
      addStereo(buf, boundaryS, chime, pan, 0.12, sr);
    }
  });

  // Warm room glue
  const reverbed = applyWarmRoomReverb(buf, 0.18, 1600.0, sr);

  // Low-pass below 1400 Hz to leave clean space for spoken narration
  const leftLp = lowpassZeroPhase(reverbed.left, 1400.0, sr);
  const rightLp = lowpassZeroPhase(reverbed.right, 1400.0, sr);

  // Smooth 1.5s cosine fade-in only; hold steady to EOF so RelationalDatabaseVideo.tsx controls globalFadeOut
  const fadeIn = Math.min(Math.round(1.5 * sr), Math.floor(nSamples / 4));
  const fadeInDenom = fadeIn > 1 ? fadeIn - 1 : 1;

  for (let i = 0; i < fadeIn; i++) {
    const g = 0.5 * (1.0 - Math.cos((Math.PI * i) / fadeInDenom));
    leftLp[i] *= g;
    rightLp[i] *= g;
  }

  let peak = 0.0;
  for (let i = 0; i < nSamples; i++) {
    const l = leftLp[i];
    const r = rightLp[i];
    if (!Number.isFinite(l) || !Number.isFinite(r)) {
      throw new Error("Relational BGM buffer contains NaN or Inf values.");
    }
    const al = Math.abs(l);
    const ar = Math.abs(r);
    if (al > peak) peak = al;
    if (ar > peak) peak = ar;
  }

  if (peak > 0.0) {
    const gain = 0.55 / peak;
    for (let i = 0; i < nSamples; i++) {
      let l = leftLp[i] * gain;
      let r = rightLp[i] * gain;
      if (l > 1.0) l = 1.0;
      else if (l < -1.0) l = -1.0;
      if (r > 1.0) r = 1.0;
      else if (r < -1.0) r = -1.0;
      leftLp[i] = l;
      rightLp[i] = r;
    }
  }

  writeStereoWav16(outputWav, leftLp, rightLp, sr);

  let sumSq = 0.0;
  for (let i = 0; i < nSamples; i++) {
    sumSq += leftLp[i] * leftLp[i] + rightLp[i] * rightLp[i];
  }
  const rms = Math.sqrt(sumSq / (2 * nSamples));
  const crestDb = 20.0 * Math.log10((0.55 + 1e-12) / (rms + 1e-12));
  console.log(
    `[BGM] Wrote ${outputWav} (${(nSamples / sr).toFixed(2)}s, peak_before_norm=${peak.toFixed(4)}, rms=${rms.toFixed(4)}, crest=${crestDb.toFixed(2)} dB)`,
  );
  return outputWav;
}
