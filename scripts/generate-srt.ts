/**
 * Generate SRT subtitles for all unified Remotion videos:
 *  - output/bell_labs.srt            (from src/videos/bell-labs/timeline.ts)
 *  - output/turing_machine.srt       (from public/audio/turing-machine/manifest.json)
 *  - output/relational_database.srt  (from public/audio/relational-database/manifest.json + word-timings.json)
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
const RD_MANIFEST_PATH = path.join(
  ROOT_DIR,
  "public",
  "audio",
  "relational-database",
  "manifest.json",
);
const RD_WORD_TIMINGS_PATH = path.join(
  ROOT_DIR,
  "public",
  "audio",
  "relational-database",
  "word-timings.json",
);
const RD_SRT_PATH = path.join(OUTPUT_DIR, "relational_database.srt");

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

interface WordTimingEntry {
  text: string;
  start: number;
  end: number;
}

interface WordTimingsJson {
  voice: string;
  rate: string;
  beats: Record<string, WordTimingEntry[]>;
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

interface SrtOptions {
  maxChars?: number;
  keepHyphens?: boolean;
  minCueSec?: number;
  wordTimingsPath?: string;
}

function tokenizeForMatch(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014\-_/.]+/g, " ")
    .split(/\s+/)
    .map((part) => part.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ""))
    .filter((part) => part.length > 0);
}

interface TokenTiming {
  token: string;
  start: number;
  end: number;
}

function alignCuesToWordTimings(
  cues: readonly string[],
  words: readonly WordTimingEntry[],
  beatStart: number,
  beatEnd: number,
  beatId: string,
): Array<{ start: number; end: number; text: string }> {
  const tokenTimes: TokenTiming[] = [];
  for (const w of words) {
    for (const token of tokenizeForMatch(w.text)) {
      tokenTimes.push({ token, start: w.start, end: w.end });
    }
  }

  const cueTokensList = cues.map((c) => tokenizeForMatch(c.replace(/\n/g, " ")));
  const totalCueTokens = cueTokensList.reduce((sum, list) => sum + list.length, 0);
  if (totalCueTokens !== tokenTimes.length) {
    throw new Error(
      `Token mismatch for ${beatId}: SRT cues have ${totalCueTokens} tokens, word-timings has ${tokenTimes.length}`,
    );
  }

  const aligned: Array<{ start: number; end: number; text: string }> = [];
  let tokCursor = 0;
  let prevEnd = beatStart;

  for (let i = 0; i < cues.length; i++) {
    const tokens = cueTokensList[i];
    if (tokens.length === 0) continue;

    for (let j = 0; j < tokens.length; j++) {
      if (tokenTimes[tokCursor + j].token !== tokens[j]) {
        throw new Error(
          `Token alignment mismatch for ${beatId} at index ${tokCursor + j}: cue="${tokens[j]}" vs timing="${tokenTimes[tokCursor + j].token}"`,
        );
      }
    }

    const first = tokenTimes[tokCursor];
    const last = tokenTimes[tokCursor + tokens.length - 1];
    const rawStart = Math.max(prevEnd, beatStart + first.start);
    const rawEnd = Math.min(beatEnd, Math.max(rawStart, beatStart + last.end));

    aligned.push({ start: rawStart, end: rawEnd, text: cues[i] });
    prevEnd = rawEnd;
    tokCursor += tokens.length;
  }

  return aligned;
}

function wrapIntoLines(text: string, maxChars: number, keepHyphens: boolean): string[] {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (!normalized) return [];

  const words = normalized.split(" ");
  const atoms: Array<{ text: string; attachPrev: boolean }> = [];
  for (const w of words) {
    if (keepHyphens) {
      atoms.push({ text: w, attachPrev: false });
    } else {
      // Match non-hyphen runs optionally followed by hyphen, like textwrap's hyphen splitter.
      const parts = w.match(/[^-]+-+|[^-]+/g) ?? [w];
      parts.forEach((p, idx) => {
        atoms.push({ text: p, attachPrev: idx > 0 });
      });
    }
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
  return lines;
}

function groupLinesIntoCues(lines: readonly string[], maxLines: number): string[] {
  const cues: string[] = [];
  for (let i = 0; i < lines.length; i += maxLines) {
    cues.push(lines.slice(i, i + maxLines).join("\n"));
  }
  return cues;
}

function rebalanceLastTwoCues(
  prevCue: string,
  lastCue: string,
  maxChars: number,
  maxLines: number,
  keepHyphens: boolean,
): string[] {
  const combined = `${prevCue.replace(/\n/g, " ")} ${lastCue.replace(/\n/g, " ")}`.trim();
  const mergedLines = wrapIntoLines(combined, maxChars, keepHyphens);
  if (mergedLines.length <= maxLines) {
    return [mergedLines.join("\n")];
  }

  // Try splitting combined words cleanly into two cues each fitting <=maxLines lines of <=maxChars
  const words = combined.split(/\s+/);
  let bestSplit = -1;
  let bestDiff = Infinity;
  for (let k = 1; k < words.length; k++) {
    const leftText = words.slice(0, k).join(" ");
    const rightText = words.slice(k).join(" ");
    const leftLines = wrapIntoLines(leftText, maxChars, keepHyphens);
    const rightLines = wrapIntoLines(rightText, maxChars, keepHyphens);
    if (leftLines.length <= maxLines && rightLines.length <= maxLines) {
      const diff = Math.abs(leftText.length - rightText.length);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplit = k;
      }
    }
  }

  if (bestSplit > 0) {
    const leftLines = wrapIntoLines(words.slice(0, bestSplit).join(" "), maxChars, keepHyphens);
    const rightLines = wrapIntoLines(words.slice(bestSplit).join(" "), maxChars, keepHyphens);
    return [leftLines.join("\n"), rightLines.join("\n")];
  }

  return [prevCue, lastCue];
}

/**
 * Word-wrap text to <=maxChars per line (optionally breaking after hyphens to match
 * Python's textwrap.wrap(width=48, break_long_words=False, break_on_hyphens=True)),
 * then group into cues of <=maxLines lines.
 */
function splitIntoCues(
  text: string,
  maxChars = 48,
  maxLines = 2,
  options?: SrtOptions,
): string[] {
  const effectiveMaxChars = options?.maxChars ?? maxChars;
  const keepHyphens = options?.keepHyphens ?? false;
  const lines = wrapIntoLines(text, effectiveMaxChars, keepHyphens);
  return groupLinesIntoCues(lines, maxLines);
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

function generateManifestSrt(
  manifestPath: string,
  srtPath: string,
  label: string,
  fps = 60,
  options?: SrtOptions,
): void {
  if (!fs.existsSync(manifestPath)) {
    console.warn(`[SRT] Skipping ${label}: missing ${manifestPath}`);
    return;
  }
  const maxChars = options?.maxChars ?? 48;
  const keepHyphens = options?.keepHyphens ?? false;
  const minCueSec = options?.minCueSec ?? 0;

  let wordTimings: WordTimingsJson | null = null;
  if (options?.wordTimingsPath && fs.existsSync(options.wordTimingsPath)) {
    wordTimings = JSON.parse(
      fs.readFileSync(options.wordTimingsPath, "utf-8"),
    ) as WordTimingsJson;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as Manifest;
  const beats = Object.entries(manifest.beats);

  const entries: string[] = [];
  let idx = 1;
  let cursor = 0.0;
  let usedWordTimingsCount = 0;

  for (const [beatId, beat] of beats) {
    const start = cursor;
    const duration = Number(beat.duration);
    const pauseAfter = Number(beat.pause_after);
    const end = start + duration;
    const text = String(beat.text ?? "").trim();

    if (text && end > start) {
      const cues = splitIntoCues(text, maxChars, 2, { maxChars, keepHyphens, minCueSec });
      const beatWords = wordTimings?.beats?.[beatId];

      if (beatWords && beatWords.length > 0) {
        usedWordTimingsCount++;
        if (minCueSec > 0 && cues.length >= 2) {
          const initialAligned = alignCuesToWordTimings(cues, beatWords, start, end, beatId);
          const last = initialAligned[initialAligned.length - 1];
          if (last && last.end - last.start < minCueSec) {
            const replacement = rebalanceLastTwoCues(
              cues[cues.length - 2],
              cues[cues.length - 1],
              maxChars,
              2,
              keepHyphens,
            );
            cues.splice(cues.length - 2, 2, ...replacement);
          }
        }

        const aligned = alignCuesToWordTimings(cues, beatWords, start, end, beatId);
        for (const cue of aligned) {
          entries.push(
            `${idx}\n${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}\n${cue.text}\n`,
          );
          idx++;
        }
      } else {
        const span = end - start;

        // Rebalance/merge any short trailing orphan cue below minCueSec
        if (minCueSec > 0 && cues.length >= 2) {
          const computeLastDur = (list: readonly string[]): number => {
            const weights = list.map((c) => Math.max(1, c.replace(/\n/g, " ").length));
            const total = weights.reduce((acc, w) => acc + w, 0);
            return span * (weights[weights.length - 1] / total);
          };
          if (computeLastDur(cues) < minCueSec) {
            const replacement = rebalanceLastTwoCues(
              cues[cues.length - 2],
              cues[cues.length - 1],
              maxChars,
              2,
              keepHyphens,
            );
            cues.splice(cues.length - 2, 2, ...replacement);
          }
        }

        const weights = cues.map((c) => Math.max(1, c.replace(/\n/g, " ").length));
        const totalWeight = weights.reduce((acc, w) => acc + w, 0);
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
    }

    // Advance by frame-aligned beat total matching Remotion Sequence layout
    const beatFrames = Math.round((duration + pauseAfter) * fps);
    cursor += beatFrames / fps;
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(srtPath, entries.join("\n"), "utf-8");
  const mode =
    usedWordTimingsCount === beats.length
      ? "exact word-timings"
      : usedWordTimingsCount > 0
        ? `mixed (${usedWordTimingsCount}/${beats.length} word-timings)`
        : "proportional";
  console.log(
    `[SRT] Wrote ${idx - 1} cues (${beats.length} beats, ${cursor.toFixed(2)}s, ${mode}) -> ${srtPath}`,
  );
}

async function main(): Promise<void> {
  await generateBellLabsSrt();
  generateManifestSrt(TM_MANIFEST_PATH, TM_SRT_PATH, "Turing Machine", 60);
  generateManifestSrt(RD_MANIFEST_PATH, RD_SRT_PATH, "Relational Database", 60, {
    maxChars: 42,
    keepHyphens: true,
    minCueSec: 1.0,
    wordTimingsPath: RD_WORD_TIMINGS_PATH,
  });
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
