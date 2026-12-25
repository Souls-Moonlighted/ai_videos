import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { BG } from "./config";
import { SCENE_TIMINGS, TM_TOTAL_FRAMES } from "./manifest";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02TuringMachine } from "./scenes/Scene02TuringMachine";
import { Scene03UniversalMachine } from "./scenes/Scene03UniversalMachine";
import { Scene04TuringCompleteness } from "./scenes/Scene04TuringCompleteness";
import { Scene05HaltingProblem } from "./scenes/Scene05HaltingProblem";
import { Scene06ImplicationsOutro } from "./scenes/Scene06ImplicationsOutro";

export const TuringMachineVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Gentle global fade-in (0.35s) and closing fade-out (0.8s)
  const globalFadeIn = interpolate(frame, [0, 21], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const globalFadeOut = interpolate(frame, [TM_TOTAL_FRAMES - 48, TM_TOTAL_FRAMES - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <AbsoluteFill style={{ opacity: Math.min(globalFadeIn, globalFadeOut) }}>
        <Sequence
          from={SCENE_TIMINGS.scene_01_hook.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_01_hook.durationInFrames}
        >
          <Scene01Hook />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_02_turing_machine.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_02_turing_machine.durationInFrames}
        >
          <Scene02TuringMachine />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_03_universal_machine.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_03_universal_machine.durationInFrames}
        >
          <Scene03UniversalMachine />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_04_turing_completeness.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_04_turing_completeness.durationInFrames}
        >
          <Scene04TuringCompleteness />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_05_halting_problem.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_05_halting_problem.durationInFrames}
        >
          <Scene05HaltingProblem />
        </Sequence>
        <Sequence
          from={SCENE_TIMINGS.scene_06_implications_outro.startFrame}
          durationInFrames={SCENE_TIMINGS.scene_06_implications_outro.durationInFrames}
        >
          <Scene06ImplicationsOutro />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
