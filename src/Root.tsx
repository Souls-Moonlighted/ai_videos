import React from "react";
import { Composition } from "remotion";
import { BellLabsVideo } from "./videos/bell-labs/BellLabsVideo";
import { TuringMachineVideo } from "./videos/turing-machine/TuringMachineVideo";
import { TM_FPS, TM_TOTAL_FRAMES } from "./videos/turing-machine/manifest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BellLabs"
        component={BellLabsVideo}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={3510}
      />
      <Composition
        id="TuringMachine"
        component={TuringMachineVideo}
        width={1920}
        height={1080}
        fps={TM_FPS}
        durationInFrames={TM_TOTAL_FRAMES}
      />
    </>
  );
};
