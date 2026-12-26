/**
 * Shared 16-bit PCM stereo WAV writer for procedural audio scripts.
 */

import fs from "node:fs";
import path from "node:path";

export function writeStereoWav16(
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
