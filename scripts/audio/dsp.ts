/**
 * Low-level DSP helpers ported faithfully from bell_labs/audio/dsp.py:
 * - Pitch conversion, soft triangle, equal-power stereo panning
 * - Zero-phase 4th-order Butterworth low-pass (forward-backward biquad filtfilt)
 * - Overlap-add radix-2 FFT stereo room reverb convolution (fftSize = 262144)
 */

export const SAMPLE_RATE = 48000;
export const TOTAL_DURATION = 117.0;

export interface StereoBuffer {
  left: Float64Array;
  right: Float64Array;
  length: number;
}

export function createStereoBuffer(length: number): StereoBuffer {
  return {
    left: new Float64Array(length),
    right: new Float64Array(length),
    length,
  };
}

export function noteFreq(midi: number): number {
  return 440.0 * Math.pow(2.0, (midi - 69.0) / 12.0);
}

export function softTriangle(phase: number): number {
  return (2.0 / Math.PI) * Math.asin(Math.sin(phase) * 0.99);
}

/** Deterministic seeded PRNG (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller standard normal generator backed by mulberry32. */
function makeGaussianRng(seed: number): () => number {
  const rand = mulberry32(seed);
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const v = spare;
      spare = null;
      return v;
    }
    let u1 = rand();
    if (u1 < 1e-12) u1 = 1e-12;
    const u2 = rand();
    const r = Math.sqrt(-2.0 * Math.log(u1));
    const theta = 2.0 * Math.PI * u2;
    spare = r * Math.sin(theta);
    return r * Math.cos(theta);
  };
}

/**
 * Exact zero-phase 4th-order Butterworth low-pass via forward-backward
 * 2nd-order Butterworth IIR biquad (Direct Form II Transposed) in O(N).
 * Magnitude response: 1 / (1 + (tan(pi*f/sr) / tan(pi*fc/sr))^4).
 */
export function lowpassZeroPhase(
  x: Float64Array,
  cutoffHz: number,
  sr: number = SAMPLE_RATE,
): Float64Array {
  const n = x.length;
  if (n === 0) return new Float64Array(0);

  const k = Math.tan((Math.PI * cutoffHz) / sr);
  const k2 = k * k;
  const norm = 1.0 / (1.0 + Math.SQRT2 * k + k2);
  const b0 = k2 * norm;
  const b1 = 2.0 * b0;
  const b2 = b0;
  const a1 = 2.0 * (k2 - 1.0) * norm;
  const a2 = (1.0 - Math.SQRT2 * k + k2) * norm;

  const fwd = new Float64Array(n);
  let z1 = 0.0;
  let z2 = 0.0;
  for (let i = 0; i < n; i++) {
    const xi = x[i];
    const yi = b0 * xi + z1;
    z1 = b1 * xi - a1 * yi + z2;
    z2 = b2 * xi - a2 * yi;
    fwd[i] = yi;
  }

  const out = new Float64Array(n);
  z1 = 0.0;
  z2 = 0.0;
  for (let i = n - 1; i >= 0; i--) {
    const xi = fwd[i];
    const yi = b0 * xi + z1;
    z1 = b1 * xi - a1 * yi + z2;
    z2 = b2 * xi - a2 * yi;
    out[i] = yi;
  }

  return out;
}

/** Mix mono signal into stereo buffer with equal-power panning (-1=L, +1=R). */
export function addStereo(
  buf: StereoBuffer,
  startS: number,
  sig: Float64Array,
  pan: number = 0.0,
  gain: number = 1.0,
  sr: number = SAMPLE_RATE,
): void {
  const i0 = Math.round(startS * sr);
  if (i0 >= buf.length || i0 + sig.length <= 0) {
    return;
  }
  const s0 = Math.max(0, -i0);
  const d0 = Math.max(0, i0);
  const length = Math.min(sig.length - s0, buf.length - d0);
  if (length <= 0) {
    return;
  }
  const angle = (pan + 1.0) * (Math.PI / 4.0);
  const gl = Math.cos(angle) * gain;
  const gr = Math.sin(angle) * gain;
  const left = buf.left;
  const right = buf.right;
  for (let i = 0; i < length; i++) {
    const v = sig[s0 + i];
    left[d0 + i] += v * gl;
    right[d0 + i] += v * gr;
  }
}

/** Precomputed iterative radix-2 Cooley-Tukey FFT plan on Float64Array. */
class Radix2FFT {
  readonly size: number;
  private readonly bitRev: Uint32Array;
  private readonly cosTable: Float64Array;
  private readonly sinTable: Float64Array;

  constructor(size: number) {
    if ((size & (size - 1)) !== 0) {
      throw new Error(`FFT size must be a power of 2, got ${size}`);
    }
    this.size = size;
    const bits = Math.round(Math.log2(size));
    this.bitRev = new Uint32Array(size);
    for (let i = 0; i < size; i++) {
      let x = i;
      let r = 0;
      for (let b = 0; b < bits; b++) {
        r = (r << 1) | (x & 1);
        x >>>= 1;
      }
      this.bitRev[i] = r;
    }

    const half = size >>> 1;
    this.cosTable = new Float64Array(half);
    this.sinTable = new Float64Array(half);
    for (let k = 0; k < half; k++) {
      const ang = (-2.0 * Math.PI * k) / size;
      this.cosTable[k] = Math.cos(ang);
      this.sinTable[k] = Math.sin(ang);
    }
  }

  transform(re: Float64Array, im: Float64Array, inverse: boolean): void {
    const n = this.size;
    const bitRev = this.bitRev;
    const cosTable = this.cosTable;
    const sinTable = this.sinTable;

    for (let i = 0; i < n; i++) {
      const j = bitRev[i];
      if (j > i) {
        const tr = re[i];
        re[i] = re[j];
        re[j] = tr;
        const ti = im[i];
        im[i] = im[j];
        im[j] = ti;
      }
    }

    const sign = inverse ? -1.0 : 1.0;

    for (let len = 2; len <= n; len <<= 1) {
      const half = len >>> 1;
      const step = n / len;
      for (let i = 0; i < n; i += len) {
        let twIdx = 0;
        for (let j = 0; j < half; j++) {
          const wr = cosTable[twIdx];
          const wi = sign * sinTable[twIdx];
          twIdx += step;

          const uIdx = i + j;
          const vIdx = uIdx + half;
          const vr = re[vIdx];
          const vi = im[vIdx];
          const tr = wr * vr - wi * vi;
          const ti = wr * vi + wi * vr;

          const ur = re[uIdx];
          const ui = im[uIdx];
          re[uIdx] = ur + tr;
          im[uIdx] = ui + ti;
          re[vIdx] = ur - tr;
          im[vIdx] = ui - ti;
        }
      }
    }

    if (inverse) {
      const invN = 1.0 / n;
      for (let i = 0; i < n; i++) {
        re[i] *= invN;
        im[i] *= invN;
      }
    }
  }
}

/**
 * Cohesive multi-tap + diffuse stereo room reverb low-passed for warm acoustic glue.
 * Uses overlap-add radix-2 FFT convolution (fftSize = 262144) with two-for-one
 * stereo complex packing for exact Float64Array output.
 */
export function applyWarmRoomReverb(
  stereo: StereoBuffer,
  wet: number = 0.15,
  cutoffHz: number = 1800.0,
  sr: number = SAMPLE_RATE,
): StereoBuffer {
  const gauss = makeGaussianRng(1947);
  const irDur = 1.6;
  const irLen = Math.round(irDur * sr);

  const irL = new Float64Array(irLen);
  const irR = new Float64Array(irLen);

  const preN = Math.floor(0.018 * sr);
  const rampN = Math.floor(0.025 * sr);

  for (let i = 0; i < irLen; i++) {
    const tIr = i / sr;
    let env = Math.exp(-tIr / 0.28);
    if (i < preN) {
      env = 0.0;
    } else if (i < preN + rampN) {
      env *= rampN > 1 ? (i - preN) / (rampN - 1) : 1.0;
    }
    irL[i] = gauss() * env * 0.25;
    irR[i] = gauss() * env * 0.25;
  }

  const tapsL: ReadonlyArray<[number, number]> = [
    [0.023, 0.52],
    [0.041, -0.40],
    [0.067, 0.32],
    [0.097, -0.24],
    [0.137, 0.18],
    [0.181, -0.13],
  ];
  const tapsR: ReadonlyArray<[number, number]> = [
    [0.029, 0.50],
    [0.047, -0.38],
    [0.073, 0.30],
    [0.103, -0.23],
    [0.149, 0.17],
    [0.193, -0.12],
  ];
  for (const [dt, amp] of tapsL) {
    irL[Math.floor(dt * sr)] += amp;
  }
  for (const [dt, amp] of tapsR) {
    irR[Math.floor(dt * sr)] += amp;
  }

  let energyL = 1e-12;
  let energyR = 1e-12;
  for (let i = 0; i < irLen; i++) {
    energyL += irL[i] * irL[i];
    energyR += irR[i] * irR[i];
  }
  const normL = 1.0 / Math.sqrt(energyL);
  const normR = 1.0 / Math.sqrt(energyR);
  for (let i = 0; i < irLen; i++) {
    irL[i] *= normL;
    irR[i] *= normR;
  }

  const fftSize = 262144;
  const blockSize = fftSize - irLen + 1;
  const fft = new Radix2FFT(fftSize);

  // Compute spectra of irL and irR via one packed complex FFT
  const hlRe = new Float64Array(fftSize);
  const hlIm = new Float64Array(fftSize);
  const hrRe = new Float64Array(fftSize);
  const hrIm = new Float64Array(fftSize);
  {
    const zRe = new Float64Array(fftSize);
    const zIm = new Float64Array(fftSize);
    zRe.set(irL);
    zIm.set(irR);
    fft.transform(zRe, zIm, false);
    for (let k = 0; k < fftSize; k++) {
      const nk = (fftSize - k) & (fftSize - 1);
      const zr = zRe[k];
      const zi = zIm[k];
      const znr = zRe[nk];
      const zni = zIm[nk];
      hlRe[k] = 0.5 * (zr + znr);
      hlIm[k] = 0.5 * (zi - zni);
      hrRe[k] = 0.5 * (zi + zni);
      hrIm[k] = 0.5 * (znr - zr);
    }
  }

  const n = stereo.length;
  let wetL = new Float64Array(n);
  let wetR = new Float64Array(n);
  const xRe = new Float64Array(fftSize);
  const xIm = new Float64Array(fftSize);
  const wRe = new Float64Array(fftSize);
  const wIm = new Float64Array(fftSize);

  for (let offset = 0; offset < n; offset += blockSize) {
    const count = Math.min(blockSize, n - offset);
    xRe.fill(0.0);
    xIm.fill(0.0);
    xRe.set(stereo.left.subarray(offset, offset + count));
    xIm.set(stereo.right.subarray(offset, offset + count));

    fft.transform(xRe, xIm, false);

    for (let k = 0; k < fftSize; k++) {
      const nk = (fftSize - k) & (fftSize - 1);
      const zr = xRe[k];
      const zi = xIm[k];
      const znr = xRe[nk];
      const zni = xIm[nk];

      const xlRe = 0.5 * (zr + znr);
      const xlIm = 0.5 * (zi - zni);
      const xrRe = 0.5 * (zi + zni);
      const xrIm = 0.5 * (znr - zr);

      const hlr = hlRe[k];
      const hli = hlIm[k];
      const hrr = hrRe[k];
      const hri = hrIm[k];

      const ylRe = xlRe * hlr - xlIm * hli;
      const ylIm = xlRe * hli + xlIm * hlr;
      const yrRe = xrRe * hrr - xrIm * hri;
      const yrIm = xrRe * hri + xrIm * hrr;

      wRe[k] = ylRe - yrIm;
      wIm[k] = ylIm + yrRe;
    }

    fft.transform(wRe, wIm, true);

    const outEnd = Math.min(n, offset + fftSize);
    const outLen = outEnd - offset;
    for (let i = 0; i < outLen; i++) {
      wetL[offset + i] += wRe[i];
      wetR[offset + i] += wIm[i];
    }
  }

  const wetLFiltered = lowpassZeroPhase(wetL, cutoffHz, sr);
  const wetRFiltered = lowpassZeroPhase(wetR, cutoffHz, sr);

  const out = createStereoBuffer(n);
  const dry = 1.0 - wet;
  for (let i = 0; i < n; i++) {
    out.left[i] = stereo.left[i] * dry + wetLFiltered[i] * wet;
    out.right[i] = stereo.right[i] * dry + wetRFiltered[i] * wet;
  }
  return out;
}
