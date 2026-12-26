/**
 * Unified TypeScript audio pipeline for the Relational Database video:
 *  1. Synthesize each beat's narration MP3 + exact wordBoundaries via @andresaya/edge-tts (SHA-256 cached).
 *  2. Measure exact audio durations with ffprobe.
 *  3. Write public/audio/relational-database/manifest.json (compatible with generate-srt.ts).
 *  4. Write public/audio/relational-database/word-timings.json (exact spoken word timestamps in seconds).
 *  5. Auto-generate src/videos/relational-database/manifest.ts with 60fps frame timings.
 *  6. Auto-generate src/videos/relational-database/wordTimings.ts with typed cue lookup helpers.
 *  7. Render public/audio/relational-database/bgm.wav matching exact total duration & scene cuts.
 */

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { EdgeTTS } from "@andresaya/edge-tts";
import {
  RD_RATE,
  RD_SCENE_ORDER,
  RD_VOICE,
  SCRIPT_BEATS,
  type BeatId,
  type SceneKey,
} from "../src/videos/relational-database/script";
import { renderRelationalDatabaseBgm } from "./audio/relational-bgm";

const FPS = 60;
const TICKS_PER_SECOND = 10_000_000;
const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const AUDIO_DIR = path.join(ROOT_DIR, "public", "audio", "relational-database");
const MP3_DIR = path.join(AUDIO_DIR, "mp3");
const MANIFEST_JSON_PATH = path.join(AUDIO_DIR, "manifest.json");
const WORD_TIMINGS_JSON_PATH = path.join(AUDIO_DIR, "word-timings.json");
const BGM_WAV_PATH = path.join(AUDIO_DIR, "bgm.wav");
const MANIFEST_TS_PATH = path.join(
  ROOT_DIR,
  "src",
  "videos",
  "relational-database",
  "manifest.ts",
);
const WORD_TIMINGS_TS_PATH = path.join(
  ROOT_DIR,
  "src",
  "videos",
  "relational-database",
  "wordTimings.ts",
);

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

interface ManifestBeatJson {
  scene: SceneKey;
  wav: string;
  duration: number;
  pause_after: number;
  text: string;
  sha256: string;
  placeholder: boolean;
}

interface ManifestJson {
  voice: string;
  rate: string;
  beats: Record<string, ManifestBeatJson>;
}

function roundMs(sec: number): number {
  return Math.round(sec * 1000) / 1000;
}

function computeHash(voice: string, rate: string, text: string): string {
  return crypto.createHash("sha256").update(`${voice}|${rate}|${text}`, "utf-8").digest("hex");
}

function probeDurationSec(filePath: string): number {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", filePath],
    { encoding: "utf-8" },
  ).trim();
  const dur = Number(out);
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Invalid duration reported by ffprobe for ${filePath}: "${out}"`);
  }
  return roundMs(dur);
}

interface RawWordBoundary {
  type?: string;
  offset: number;
  duration: number;
  text?: string;
}

function normalizeWordBoundaries(boundaries: ReadonlyArray<RawWordBoundary>): WordTimingEntry[] {
  const entries: WordTimingEntry[] = [];
  let prevStart = 0;

  for (const wb of boundaries) {
    if (wb.type !== undefined && wb.type !== "WordBoundary") continue;
    const text = typeof wb.text === "string" ? wb.text.trim() : "";
    if (!text) continue;
    if (!Number.isFinite(wb.offset) || !Number.isFinite(wb.duration)) continue;

    const rawStart = Math.max(0, wb.offset / TICKS_PER_SECOND);
    const rawEnd = Math.max(rawStart, (wb.offset + Math.max(0, wb.duration)) / TICKS_PER_SECOND);

    const start = Math.max(prevStart, roundMs(rawStart));
    const end = Math.max(start, roundMs(rawEnd));

    entries.push({ text, start, end });
    prevStart = start;
  }

  return entries;
}

async function synthesizeBeatToMp3(text: string, outPath: string): Promise<WordTimingEntry[]> {
  const maxAttempts = 4;
  let lastErr: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const tts = new EdgeTTS();
      const result = await tts.generate(text, RD_VOICE, { rate: RD_RATE });
      const buf = result.audio;
      if (!buf || buf.length === 0) {
        throw new Error("Received zero audio bytes from Edge TTS");
      }
      const words = normalizeWordBoundaries(result.wordBoundaries ?? []);
      if (words.length === 0) {
        throw new Error("Received zero wordBoundaries from Edge TTS");
      }
      const tmpPath = `${outPath}.tmp`;
      fs.writeFileSync(tmpPath, buf);
      fs.renameSync(tmpPath, outPath);
      return words;
    } catch (err) {
      lastErr = err;
      console.warn(
        `[TTS] Attempt ${attempt}/${maxAttempts} failed for ${path.basename(outPath)}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      if (attempt < maxAttempts) {
        const delayMs = 800 * Math.pow(2, attempt - 1);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastErr;
}

function buildWordTimingsTs(wordTimingsByBeat: Record<BeatId, readonly WordTimingEntry[]>): string {
  const literal = JSON.stringify(wordTimingsByBeat, null, 2);

  return `// AUTO-GENERATED by scripts/generate-relational-db-audio.ts — do not edit manually.
import type { BeatId } from "./manifest";

export interface WordTiming {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

export const WORD_TIMINGS: Record<BeatId, readonly WordTiming[]> = ${literal};

interface NormalizedToken {
  readonly token: string;
  readonly wordIndex: number;
}

function tokenizeForMatch(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[\\u2018\\u2019]/g, "'")
    .replace(/[\\u2013\\u2014\\-_\\/.]+/g, " ")
    .split(/\\s+/)
    .map((part) => part.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ""))
    .filter((part) => part.length > 0);
}

const TOKENIZED_BEATS = new Map<BeatId, NormalizedToken[]>();

function getTokenizedBeat(beatId: BeatId): NormalizedToken[] {
  const cached = TOKENIZED_BEATS.get(beatId);
  if (cached) return cached;

  const words = WORD_TIMINGS[beatId];
  const tokens: NormalizedToken[] = [];
  for (let i = 0; i < words.length; i++) {
    for (const token of tokenizeForMatch(words[i].text)) {
      tokens.push({ token, wordIndex: i });
    }
  }
  TOKENIZED_BEATS.set(beatId, tokens);
  return tokens;
}

function findPhraseMatch(
  beatId: BeatId,
  phrase: string,
  occurrence = 1,
): { startWord: WordTiming; endWord: WordTiming } {
  if (!Number.isInteger(occurrence) || occurrence < 1) {
    throw new Error(\`Invalid occurrence \${occurrence} for phrase "\${phrase}" in \${beatId} (must be >= 1)\`);
  }

  const query = tokenizeForMatch(phrase);
  if (query.length === 0) {
    throw new Error(\`Empty normalized phrase "\${phrase}" when looking up \${beatId}\`);
  }

  const hay = getTokenizedBeat(beatId);
  const words = WORD_TIMINGS[beatId];
  let seen = 0;

  for (let i = 0; i <= hay.length - query.length; i++) {
    let matched = true;
    for (let j = 0; j < query.length; j++) {
      if (hay[i + j].token !== query[j]) {
        matched = false;
        break;
      }
    }
    if (!matched) continue;

    seen++;
    if (seen === occurrence) {
      return {
        startWord: words[hay[i].wordIndex],
        endWord: words[hay[i + query.length - 1].wordIndex],
      };
    }
  }

  throw new Error(
    \`Phrase "\${phrase}" (occurrence \${occurrence}) not found in word timings for \${beatId} (found \${seen} match(es))\`,
  );
}

/** Exact spoken start time (seconds from start of beat) of the first word of \`phrase\`. */
export function wordTime(beatId: BeatId, phrase: string, occurrence = 1): number {
  return findPhraseMatch(beatId, phrase, occurrence).startWord.start;
}

/** Exact spoken end time (seconds from start of beat) of the last word of \`phrase\`. */
export function wordEnd(beatId: BeatId, phrase: string, occurrence = 1): number {
  return findPhraseMatch(beatId, phrase, occurrence).endWord.end;
}
`;
}

function buildManifestTs(
  beatsData: ReadonlyArray<{
    id: BeatId;
    scene: SceneKey;
    duration: number;
    pauseAfter: number;
    text: string;
  }>,
): string {
  const sceneKeyUnion = RD_SCENE_ORDER.map((k) => `  | "${k}"`).join("\n");
  const beatIdUnion = beatsData.map((b) => `  | "${b.id}"`).join("\n");
  const rawBeatsLiteral = JSON.stringify(beatsData, null, 2);
  const sceneOrderLiteral = JSON.stringify(RD_SCENE_ORDER, null, 2);

  return `// AUTO-GENERATED by scripts/generate-relational-db-audio.ts — do not edit manually.
export const RD_FPS = ${FPS};

export type SceneKey =
${sceneKeyUnion};

export type BeatId =
${beatIdUnion};

export interface BeatTiming {
  id: BeatId;
  scene: SceneKey;
  localStartFrame: number;
  globalStartFrame: number;
  audioDuration: number;
  pauseAfter: number;
  totalDuration: number;
  totalFrames: number;
  audioSrc: string;
  text: string;
}

export interface SceneTiming {
  key: SceneKey;
  beatIds: BeatId[];
  startFrame: number;
  durationInFrames: number;
  durationSeconds: number;
}

interface RawBeat {
  id: BeatId;
  scene: SceneKey;
  duration: number;
  pauseAfter: number;
  text: string;
}

const RAW_BEATS: readonly RawBeat[] = ${rawBeatsLiteral};

const SCENE_ORDER: readonly SceneKey[] = ${sceneOrderLiteral};

function computeTimings() {
  const beats = {} as Record<BeatId, BeatTiming>;
  const scenes = {} as Record<SceneKey, SceneTiming>;

  let globalCursor = 0;

  for (const sceneKey of SCENE_ORDER) {
    const sceneRaw = RAW_BEATS.filter((b) => b.scene === sceneKey);
    const sceneStart = globalCursor;
    let localCursor = 0;
    const beatIds: BeatId[] = [];

    for (const raw of sceneRaw) {
      const totalDuration = raw.duration + raw.pauseAfter;
      const totalFrames = Math.round(totalDuration * RD_FPS);
      beats[raw.id] = {
        id: raw.id,
        scene: raw.scene,
        localStartFrame: localCursor,
        globalStartFrame: sceneStart + localCursor,
        audioDuration: raw.duration,
        pauseAfter: raw.pauseAfter,
        totalDuration,
        totalFrames,
        audioSrc: \`audio/relational-database/mp3/\${raw.id}.mp3\`,
        text: raw.text,
      };
      localCursor += totalFrames;
      beatIds.push(raw.id);
    }

    scenes[sceneKey] = {
      key: sceneKey,
      beatIds,
      startFrame: sceneStart,
      durationInFrames: localCursor,
      durationSeconds: localCursor / RD_FPS,
    };

    globalCursor += localCursor;
  }

  return { beats, scenes, totalFrames: globalCursor };
}

const COMPUTED = computeTimings();

export const BEATS: Record<BeatId, BeatTiming> = COMPUTED.beats;
export const SCENE_TIMINGS: Record<SceneKey, SceneTiming> = COMPUTED.scenes;
export const RD_TOTAL_FRAMES: number = COMPUTED.totalFrames;
export const RD_SCENE_ORDER: readonly SceneKey[] = SCENE_ORDER;
`;
}

async function main(): Promise<void> {
  fs.mkdirSync(MP3_DIR, { recursive: true });

  let existing: ManifestJson | null = null;
  if (fs.existsSync(MANIFEST_JSON_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(MANIFEST_JSON_PATH, "utf-8")) as ManifestJson;
    } catch {
      existing = null;
    }
  }

  let existingWordTimings: WordTimingsJson | null = null;
  if (fs.existsSync(WORD_TIMINGS_JSON_PATH)) {
    try {
      existingWordTimings = JSON.parse(
        fs.readFileSync(WORD_TIMINGS_JSON_PATH, "utf-8"),
      ) as WordTimingsJson;
    } catch {
      existingWordTimings = null;
    }
  }

  const beatsJson: Record<string, ManifestBeatJson> = {};
  const wordTimingsJsonBeats: Record<string, WordTimingEntry[]> = {};
  const wordTimingsByBeat = {} as Record<BeatId, readonly WordTimingEntry[]>;
  const beatsForTs: Array<{
    id: BeatId;
    scene: SceneKey;
    duration: number;
    pauseAfter: number;
    text: string;
  }> = [];

  for (let i = 0; i < SCRIPT_BEATS.length; i++) {
    const beat = SCRIPT_BEATS[i];
    const hash = computeHash(RD_VOICE, RD_RATE, beat.text);
    const mp3Path = path.join(MP3_DIR, `${beat.id}.mp3`);
    const prev = existing?.beats?.[beat.id];
    const prevWords = existingWordTimings?.beats?.[beat.id];
    const hasValidCache =
      prev &&
      existing?.voice === RD_VOICE &&
      existing?.rate === RD_RATE &&
      prev.sha256 === hash &&
      fs.existsSync(mp3Path) &&
      fs.statSync(mp3Path).size > 0 &&
      existingWordTimings?.voice === RD_VOICE &&
      existingWordTimings?.rate === RD_RATE &&
      Array.isArray(prevWords) &&
      prevWords.length > 0;

    let words: WordTimingEntry[];
    if (hasValidCache) {
      console.log(`[TTS] (${i + 1}/${SCRIPT_BEATS.length}) Cached ${beat.id}`);
      words = prevWords;
    } else {
      console.log(`[TTS] (${i + 1}/${SCRIPT_BEATS.length}) Synthesizing ${beat.id}...`);
      words = await synthesizeBeatToMp3(beat.text, mp3Path);
    }

    const duration = probeDurationSec(mp3Path);
    const lastWord = words[words.length - 1];
    if (lastWord.end > duration + 0.05) {
      throw new Error(
        `Word timing overflow for ${beat.id}: last word "${lastWord.text}" ends at ${lastWord.end}s > audio duration ${duration}s`,
      );
    }
    if (lastWord.end > duration) {
      words = words.map((w) => ({
        text: w.text,
        start: Math.min(w.start, duration),
        end: Math.min(w.end, duration),
      }));
    }

    beatsJson[beat.id] = {
      scene: beat.scene,
      wav: `mp3/${beat.id}.mp3`,
      duration,
      pause_after: beat.pauseAfter,
      text: beat.text,
      sha256: hash,
      placeholder: false,
    };
    wordTimingsJsonBeats[beat.id] = words;
    wordTimingsByBeat[beat.id] = words;
    beatsForTs.push({
      id: beat.id,
      scene: beat.scene,
      duration,
      pauseAfter: beat.pauseAfter,
      text: beat.text,
    });
  }

  const manifest: ManifestJson = {
    voice: RD_VOICE,
    rate: RD_RATE,
    beats: beatsJson,
  };
  fs.writeFileSync(MANIFEST_JSON_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf-8");
  console.log(`[TTS] Wrote ${MANIFEST_JSON_PATH}`);

  const wordTimingsPayload: WordTimingsJson = {
    voice: RD_VOICE,
    rate: RD_RATE,
    beats: wordTimingsJsonBeats,
  };
  fs.writeFileSync(
    WORD_TIMINGS_JSON_PATH,
    JSON.stringify(wordTimingsPayload, null, 2) + "\n",
    "utf-8",
  );
  console.log(`[TTS] Wrote ${WORD_TIMINGS_JSON_PATH}`);

  const manifestTs = buildManifestTs(beatsForTs);
  fs.writeFileSync(MANIFEST_TS_PATH, manifestTs, "utf-8");
  console.log(`[TTS] Wrote ${MANIFEST_TS_PATH}`);

  const wordTimingsTs = buildWordTimingsTs(wordTimingsByBeat);
  fs.writeFileSync(WORD_TIMINGS_TS_PATH, wordTimingsTs, "utf-8");
  console.log(`[TTS] Wrote ${WORD_TIMINGS_TS_PATH}`);

  // Compute exact frame-aligned scene boundaries and total duration for BGM
  let globalFrames = 0;
  const sceneBoundariesSec: number[] = [];
  for (const sceneKey of RD_SCENE_ORDER) {
    if (globalFrames > 0) {
      sceneBoundariesSec.push(globalFrames / FPS);
    }
    const sceneBeats = beatsForTs.filter((b) => b.scene === sceneKey);
    for (const b of sceneBeats) {
      globalFrames += Math.round((b.duration + b.pauseAfter) * FPS);
    }
  }
  const totalDurationSec = globalFrames / FPS;
  console.log(
    `[AUDIO] Total video duration: ${totalDurationSec.toFixed(2)}s (${(totalDurationSec / 60).toFixed(2)} min, ${globalFrames} frames @ ${FPS}fps)`,
  );

  // Render subtle ambient BGM matching exact total length and scene transitions
  renderRelationalDatabaseBgm(BGM_WAV_PATH, totalDurationSec, sceneBoundariesSec);
}

main().catch((err: unknown) => {
  console.error("[AUDIO] Fatal error:", err);
  process.exit(1);
});
