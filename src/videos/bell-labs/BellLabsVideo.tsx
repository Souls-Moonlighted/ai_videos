import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp01, easeInOutCubic, easeOutCubic, seg } from "../../shared/easing";
import { Background, Chrome } from "./components/Chrome";
import { TOTAL_DURATION } from "./config";
import { C_BG_DARK } from "./palette";
import { S01Hook } from "./scenes/S01Hook";
import { S02IntroFounded } from "./scenes/S02IntroFounded";
import { S03IntroCulture } from "./scenes/S03IntroCulture";
import { S04IntroLegacy } from "./scenes/S04IntroLegacy";
import { S05Utf8 } from "./scenes/S05Utf8";
import { S06CCpp } from "./scenes/S06CCpp";
import { S07Unix } from "./scenes/S07Unix";
import { S08Shannon } from "./scenes/S08Shannon";
import { S09Hamming } from "./scenes/S09Hamming";
import { S10Cnn } from "./scenes/S10Cnn";
import { S11Transistor } from "./scenes/S11Transistor";
import { S12Closing } from "./scenes/S12Closing";
import { findScene, SCENES } from "./timeline";

const SCENE_COMPONENTS: Record<number, React.FC<{ duration: number }>> = {
  1: S01Hook,
  2: S02IntroFounded,
  3: S03IntroCulture,
  4: S04IntroLegacy,
  5: S05Utf8,
  6: S06CCpp,
  7: S07Unix,
  8: S08Shannon,
  9: S09Hamming,
  10: S10Cnn,
  11: S11Transistor,
  12: S12Closing,
};

const SceneWrapper: React.FC<{
  sceneId: number;
  duration: number;
  children: React.ReactNode;
}> = ({ sceneId, duration, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const fadeIn = easeOutCubic(seg(lt, 0, 0.42));
  const fadeOut = 1.0 - easeInOutCubic(seg(lt, duration - 0.38, duration));
  const opacity = sceneId === 12 ? fadeIn : fadeIn * fadeOut;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const BellLabsVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalT = frame / fps;
  const activeScene = findScene(globalT);
  const localT = globalT - activeScene.start;

  let fade = 0;
  if (globalT < 0.6) {
    fade = 1.0 - globalT / 0.6;
  } else if (globalT > TOTAL_DURATION - 1.2) {
    fade = (globalT - (TOTAL_DURATION - 1.2)) / 1.2;
  }
  const fadeOpacity = clamp01(fade);

  return (
    <AbsoluteFill style={{ backgroundColor: C_BG_DARK, overflow: "hidden" }}>
      <Audio src={staticFile("audio/bell-labs/soundtrack.wav")} />
      <Background />

      {SCENES.map((sc) => {
        const Comp = SCENE_COMPONENTS[sc.id];
        return (
          <Sequence
            key={sc.id}
            from={Math.round(sc.start * fps)}
            durationInFrames={Math.round(sc.duration * fps)}
          >
            <SceneWrapper sceneId={sc.id} duration={sc.duration}>
              <Comp duration={sc.duration} />
            </SceneWrapper>
          </Sequence>
        );
      })}

      <Chrome
        scene={activeScene}
        globalT={globalT}
        localT={localT}
        duration={activeScene.duration}
      />

      {fadeOpacity > 0.001 && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgb(8, 10, 18)",
            opacity: fadeOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
