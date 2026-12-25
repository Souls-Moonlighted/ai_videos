/**
 * Synthesizer voices ported faithfully from bell_labs/audio/instruments.py:
 * ambient pad chord, felt Rhodes/piano pulse, and harmonic chime accent.
 */

import { noteFreq, SAMPLE_RATE, softTriangle } from "./dsp";

export function synthPadChord(
  midis: ReadonlyArray<number>,
  dur: number,
  xfade: number = 0.35,
  sr: number = SAMPLE_RATE,
): { left: Float64Array; right: Float64Array } {
  const n = Math.round(dur * sr);
  const env = new Float64Array(n);
  env.fill(1.0);

  const nf = Math.min(Math.round(xfade * sr), Math.floor(n / 2));
  if (nf > 0) {
    const denom = nf > 1 ? nf - 1 : 1;
    for (let i = 0; i < nf; i++) {
      const ramp = i / denom;
      env[i] = Math.sin(0.5 * Math.PI * ramp);
      env[n - nf + i] = Math.cos(0.5 * Math.PI * ramp);
    }
  }

  const left = new Float64Array(n);
  const right = new Float64Array(n);
  const span = Math.max(1, midis.length - 1);

  for (let k = 0; k < midis.length; k++) {
    const f = noteFreq(midis[k]);
    const det = 0.0011 * (k % 2 === 0 ? 1 : -1);
    const omegaL = 2.0 * Math.PI * (f * (1.0 + det));
    const omegaR = 2.0 * Math.PI * (f * (1.0 - det));
    const phase0L = k * 0.65;
    const phase0R = k * 1.15;

    const pan = -0.35 + (k / span) * 0.70;
    const ang = (pan + 1.0) * (Math.PI / 4.0);
    const weight = k === 0 ? 1.15 : 0.78;
    const gainL = Math.cos(ang) * weight;
    const gainR = Math.sin(ang) * weight;

    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const phL = omegaL * t + phase0L;
      const phR = omegaR * t + phase0R;
      const wL = 0.84 * Math.sin(phL) + 0.12 * Math.sin(2.0 * phL) + 0.04 * softTriangle(phL);
      const wR = 0.84 * Math.sin(phR) + 0.12 * Math.sin(2.0 * phR) + 0.04 * softTriangle(phR);
      left[i] += wL * gainL;
      right[i] += wR * gainR;
    }
  }

  const norm = midis.length * 0.85;
  const lfoOmega = 2.0 * Math.PI * 0.12;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const scale = (env[i] * (0.94 + 0.06 * Math.sin(lfoOmega * t))) / norm;
    left[i] *= scale;
    right[i] *= scale;
  }

  return { left, right };
}

export function synthFeltRhodes(
  midi: number,
  dur: number = 2.4,
  sr: number = SAMPLE_RATE,
): Float64Array {
  const n = Math.round(dur * sr);
  const f = noteFreq(midi);
  const omega = 2.0 * Math.PI * f;
  const out = new Float64Array(n);
  const tail = Math.min(Math.floor(0.15 * sr), n);
  const tailStart = n - tail;
  const tailDenom = tail > 1 ? tail - 1 : 1;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let env = (1.0 - Math.exp(-t / 0.018)) * Math.exp(-t / 0.95);
    if (i >= tailStart) {
      env *= 0.5 * (1.0 + Math.cos((Math.PI * (i - tailStart)) / tailDenom));
    }
    const sig =
      0.78 * Math.sin(omega * t) +
      0.17 * Math.sin(2.0 * omega * t) * Math.exp(-t / 0.42) +
      0.05 * Math.sin(3.0 * omega * t) * Math.exp(-t / 0.18);
    out[i] = sig * env;
  }
  return out;
}

export function synthHarmonicAccent(
  midi: number,
  dur: number = 1.8,
  sr: number = SAMPLE_RATE,
): Float64Array {
  const n = Math.round(dur * sr);
  const f = noteFreq(midi);
  const omega = 2.0 * Math.PI * f;
  const out = new Float64Array(n);
  const tail = Math.min(Math.floor(0.18 * sr), n);
  const tailStart = n - tail;
  const tailDenom = tail > 1 ? tail - 1 : 1;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let env = (1.0 - Math.exp(-t / 0.016)) * Math.exp(-t / 0.65);
    if (i >= tailStart) {
      env *= 0.5 * (1.0 + Math.cos((Math.PI * (i - tailStart)) / tailDenom));
    }
    const sig =
      0.82 * Math.sin(omega * t) +
      0.15 * Math.sin(2.0 * omega * t) * Math.exp(-t / 0.35) +
      0.03 * Math.sin(3.0 * omega * t) * Math.exp(-t / 0.15);
    out[i] = sig * env;
  }
  return out;
}
