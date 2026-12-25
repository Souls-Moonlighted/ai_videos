/**
 * Generate SRT subtitles for both unified Remotion videos:
 *  - output/bell_labs.srt       (from src/videos/bell-labs/timeline.ts)
 *  - output/turing_machine.srt  (from public/audio/turing-machine/manifest.json)
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const OUTPUT_DIR = path.join(ROOT_DIR, "output");
const BELL_TIMELINE_PATH = path.join(ROOT_DIR, "src", "videos", "bell-labs", "timeline.ts");
const BELL_SRT_PATH = path.join(OUTPUT_DIR, "bell_labs.srt");
const TM_MANIFEST_PATH = path.join(ROOT_DIR, "public", "audio", "turing-machine", "manifest.json");
const TM_SRT_PATH = path.join(OUTPUT_DIR, "turing_machine.srt");

interface BellSceneSpec {
  id: number;
  start: number;
  end: number;
  caption: string;
}

interface ManifestBeat {
  scene: string;
  wav: string;
  duration: number;
  pause_after: number;
  text: string;
}

interface Manifest {
  beats: Record<string, ManifestBeat>;
}

function formatSrtTime(seconds: number): string {
  const msTotal = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(msTotal / 3_600_000);
  const rem1 = msTotal % 3_600_000;
  const minutes = Math.floor(rem1 / 60_000);
  const rem2 = rem1 % 60_000;
  const secs = Math.floor(rem2 / 1000);
  const ms = rem2 % 1000;
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const pad3 = (n: number) => String(n).padStart(3, "0");
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(secs)},${pad3(ms)}`;
}

/**
 * Word-wrap text to <=maxChars per line breaking on spaces and hyphens
 * (matching Python's textwrap.wrap(width=48, break_long_words=False, break_on_hyphens=True)),
 * then group into cues of <=maxLines lines.
 */
function splitIntoCues(text: string, maxChars = 48, maxLines = 2): string[] {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (!normalized) return [];

  // Tokenize keeping trailing hyphen attached so chunks can break after hyphens.
  const words = normalized.split(" ");
  const atoms: Array<{ text: string; attachPrev: boolean }> = [];
  for (const w of words) {
    // Match non-hyphen runs optionally followed by hyphen, like textwrap's hyphen splitter.
    const parts = w.match(/[^-]+-+|[^-]+/g) ?? [w];
    parts.forEach((p, idx) => {
      atoms.push({ text: p, attachPrev: idx > 0 });
    });
  }

  const lines: string[] = [];
  let current = "";
  for (const atom of atoms) {
    if (!current) {
      current = atom.text;
      continue;
    }
    const candidate = atom.attachPrev ? `${current}${atom.text}` : `${current} ${atom.text}`;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      lines.push(current);
      current = atom.text;
    }
  }
  if (current) {
    lines.push(current);
  }

  const cues: string[] = [];
  for (let i = 0; i < lines.length; i += maxLines) {
    cues.push(lines.slice(i, i + maxLines).join("\n"));
  }
  return cues;
}

async function generateBellLabsSrt(): Promise<void> {
  if (!fs.existsSync(BELL_TIMELINE_PATH)) {
    console.warn(`[SRT] Skipping Bell Labs: missing ${BELL_TIMELINE_PATH}`);
    return;
  }
  const mod = (await import(pathToFileURL(BELL_TIMELINE_PATH).href)) as {
    SCENES?: ReadonlyArray<BellSceneSpec>;
  };
  if (!Array.isArray(mod.SCENES)) {
    throw new Error(`Expected SCENES array export in ${BELL_TIMELINE_PATH}`);
  }

  const entries: string[] = [];
  for (const sc of mod.SCENES) {
    const t0 = sc.start + 0.35;
    const t1 = sc.end - 0.35;
    entries.push(`${sc.id}\n${formatSrtTime(t0)} --> ${formatSrtTime(t1)}\n${sc.caption}\n`);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(BELL_SRT_PATH, entries.join("\n"), "utf-8");
  console.log(`[SRT] Wrote ${mod.SCENES.length} cues -> ${BELL_SRT_PATH}`);
}

function generateTuringMachineSrt(): void {
  if (!fs.existsSync(TM_MANIFEST_PATH)) {
    throw new Error(`Missing manifest: ${TM_MANIFEST_PATH}`);
  }
  const manifest = JSON.parse(fs.readFileSync(TM_MANIFEST_PATH, "utf-8")) as Manifest;
  const beats = Object.entries(manifest.beats);

  const entries: string[] = [];
  let idx = 1;
  let cursor = 0.0;
  const fps = 60;

  for (const [, beat] of beats) {
    const start = cursor;
    const duration = Number(beat.duration);
    const pauseAfter = Number(beat.pause_after);
    const end = start + duration;
    const text = String(beat.text ?? "").trim();

    if (text && end > start) {
      const cues = splitIntoCues(text, 48, 2);
      const weights = cues.map((c) => Math.max(1, c.replace(/\n/g, " ").length));
      const totalWeight = weights.reduce((acc, w) => acc + w, 0);
      const span = end - start;
      let cueCursor = start;

      for (let i = 0; i < cues.length; i++) {
        const cueEnd = i === cues.length - 1 ? end : cueCursor + span * (weights[i] / totalWeight);
        entries.push(
          `${idx}\n${formatSrtTime(cueCursor)} --> ${formatSrtTime(cueEnd)}\n${cues[i]}\n`,
        );
        cueCursor = cueEnd;
        idx++;
      }
    }

    // Advance by frame-aligned beat total matching Remotion Sequence layout (60 fps)
    const beatFrames = Math.round((duration + pauseAfter) * fps);
    cursor += beatFrames / fps;
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(TM_SRT_PATH, entries.join("\n"), "utf-8");
  console.log(`[SRT] Wrote ${idx - 1} cues (${beats.length} beats, ${cursor.toFixed(2)}s) -> ${TM_SRT_PATH}`);
}

async function main(): Promise<void> {
  await generateBellLabsSrt();
  generateTuringMachineSrt();
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
