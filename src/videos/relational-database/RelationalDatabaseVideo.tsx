import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { AMBER, BG, CYAN, GREEN, SKY, VIOLET } from "./config";
import { BEATS, RD_FPS, RD_SCENE_ORDER, RD_TOTAL_FRAMES, SCENE_TIMINGS, type SceneKey } from "./manifest";
import { SceneProgressBar } from "./components/UiPrimitives";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02RelationsKeys } from "./scenes/Scene02RelationsKeys";
import { Scene03Normalization } from "./scenes/Scene03Normalization";
import { Scene04AlgebraSql } from "./scenes/Scene04AlgebraSql";
import { Scene05BTreeAcid } from "./scenes/Scene05BTreeAcid";
import { Scene06Outro } from "./scenes/Scene06Outro";

const CHAPTER_META: Record<SceneKey, { index: number; label: string; accent: string }> = {
  scene_01_hook: { index: 1, label: "CODD 1970", accent: AMBER },
  scene_02_relations_keys: { index: 2, label: "KEYS & INTEGRITY", accent: CYAN },
  scene_03_normalization: { index: 3, label: "NORMALIZATION", accent: GREEN },
  scene_04_algebra_sql: { index: 4, label: "ALGEBRA & SQL", accent: VIOLET },
  scene_05_btree_acid: { index: 5, label: "B-TREE & ACID", accent: AMBER },
  scene_06_outro: { index: 6, label: "LEGACY", accent: SKY },
};

const ALL_BEATS = Object.values(BEATS);
const DUCK_RAMP_FRAMES = Math.round(0.22 * RD_FPS); // 13 frames smooth ducking ramp

/**
 * Pure frame-accurate BGM volume curve:
 *  - 0.13 while narration is speaking
 *  - 0.24 during inter-beat pauses & closing swell
 *  - Multiplied by global fade-in (0.4s) & fade-out (1.2s)
 */
function bgmVolumeAtFrame(f: number): number {
  const globalFadeIn = Math.min(1, Math.max(0, f / 24));
  const globalFadeOut = Math.min(1, Math.max(0, (RD_TOTAL_FRAMES - 1 - f) / 72));
  const globalEnv = Math.min(globalFadeIn, globalFadeOut);

  let speakingWeight = 0;
  for (let i = 0; i < ALL_BEATS.length; i++) {
    const b = ALL_BEATS[i];
    const start = b.globalStartFrame;
    const end = start + Math.round(b.audioDuration * RD_FPS);
    if (f >= start - DUCK_RAMP_FRAMES && f <= end + DUCK_RAMP_FRAMES) {
      let w = 1;
      if (f < start) {
        w = (f - (start - DUCK_RAMP_FRAMES)) / DUCK_RAMP_FRAMES;
      } else if (f > end) {
        w = 1 - (f - end) / DUCK_RAMP_FRAMES;
      }
      if (w > speakingWeight) speakingWeight = w;
    }
  }

  const baseLevel = 0.24 + (0.13 - 0.24) * speakingWeight;
  return baseLevel * globalEnv;
}

export const RelationalDatabaseVideo: React.FC = () => {
  const frame = useCurrentFrame();

  const globalFadeIn = interpolate(frame, [0, 21], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const globalFadeOut = interpolate(frame, [RD_TOTAL_FRAMES - 60, RD_TOTAL_FRAMES - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Determine current chapter for subtle top-right indicator & bottom track
  let activeKey: SceneKey = "scene_01_hook";
  for (const key of RD_SCENE_ORDER) {
    const st = SCENE_TIMINGS[key];
    if (frame >= st.startFrame && frame < st.startFrame + st.durationInFrames) {
      activeKey = key;
      break;
    }
  }
  const meta = CHAPTER_META[activeKey];
  const progress = frame / Math.max(1, RD_TOTAL_FRAMES - 1);
  const progressBarOpacity = interpolate(
    frame,
    [BEATS.S06_B03.globalStartFrame, BEATS.S06_B03.globalStartFrame + 36],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {/* Subtle procedural ambient BGM ducked automatically under voiceover */}
      <Audio src={staticFile("audio/relational-database/bgm.wav")} volume={bgmVolumeAtFrame} />

      <AbsoluteFill style={{ opacity: Math.min(globalFadeIn, globalFadeOut) }}>
        <Sequence
          from={SCENE_TIMINGS.scene_01_hook.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_01_hook.durationInFrames}
        >
          <Scene01Hook />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_02_relations_keys.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_02_relations_keys.durationInFrames}
        >
          <Scene02RelationsKeys />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_03_normalization.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_03_normalization.durationInFrames}
        >
          <Scene03Normalization />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_04_algebra_sql.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_04_algebra_sql.durationInFrames}
        >
          <Scene04AlgebraSql />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_05_btree_acid.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_05_btree_acid.durationInFrames}
        >
          <Scene05BTreeAcid />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_06_outro.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_06_outro.durationInFrames}
        >
          <Scene06Outro />
        </Sequence>

        <SceneProgressBar
          chapterIndex={meta.index}
          totalChapters={6}
          chapterTitle={meta.label}
          accent={meta.accent}
          progress={progress}
          opacity={progressBarOpacity}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
