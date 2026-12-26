import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutCubic, lerp, seg } from "../../../shared/easing";
import {
  AMBER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
  SKY,
  TEXT,
  VIOLET,
  mfs,
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";
import { wordTime } from "../wordTimings";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

/* -------------------------------------------------------------------------- */
/* Beat 1: Modern Relational Ecosystem (55+ Years Strong)                     */
/* -------------------------------------------------------------------------- */

const Beat01Ecosystem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S06_B01.totalDuration;

  const tHalfCentury = wordTime("S06_B01", "half a century") - 0.14;
  const tStronger = wordTime("S06_B01", "stronger than ever") - 0.12;
  const tPg = wordTime("S06_B01", "PostgreSQL") - 0.15;
  const tMy = wordTime("S06_B01", "MySQL") - 0.15;
  const tSq = wordTime("S06_B01", "SQLite") - 0.15;
  const tJson = wordTime("S06_B01", "JSON") - 0.15;
  const tDs = wordTime("S06_B01", "distributed consensus") - 0.15;
  const tAi = wordTime("S06_B01", "AI vector search") - 0.1;

  const introIn = easeOutCubic(seg(lt, tHalfCentury, tHalfCentury + 0.55));
  const introOut = 1 - easeOutCubic(seg(lt, tPg - 0.55, tPg - 0.05));
  const introOp = introIn * introOut;
  const introPulse = pulseFactor(seg(lt, tStronger, tStronger + 1.0));

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));

  const engines = [
    { x: -4.2, mark: "PG", title: "PostgreSQL", sub: "Extensible · JSONB · pgvector", color: CYAN, t: tPg },
    { x: -1.4, mark: "MY", title: "MySQL", sub: "Web-scale OLTP backbone", color: AMBER, t: tMy },
    { x: 1.4, mark: "SQ", title: "SQLite", sub: "Trillions inside phones & apps", color: GREEN, t: tSq },
    { x: 4.2, mark: "DS", title: "Distributed SQL", sub: "Consensus · Geo-scale", color: VIOLET, t: tDs },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="55+ Years Later: Stronger Than Ever"
        subtitle="SQL adapted to JSON, cloud scale, and AI vectors"
        accent={SKY}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {introOp > 0.01 ? (
        <PillBadge
          label="1970  ────  55+ Years Stronger Than Ever  ────  Today"
          color={SKY}
          fontSize={20}
          mono
          x={0}
          y={0.25}
          opacity={introOp}
          offsetY={lerp(14, 0, introIn)}
          glow={introPulse * 0.75}
        />
      ) : null}

      {engines.map((e) => {
        const inP = easeOutCubic(seg(lt, e.t, e.t + 0.58));
        return (
          <CardBox
            key={e.title}
            x={e.x}
            y={0.25}
            width={2.5}
            height={2.35}
            borderColor={e.color}
            borderWidth={3}
            opacity={inP}
            offsetY={lerp(24, 0, inP)}
            glow={pulseFactor(seg(lt, e.t + 0.15, e.t + 1.1)) * 0.65}
          >
            <div style={{ height: "100%", padding: "26px 16px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", textAlign: "center" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: withAlpha(e.color, 0.16), border: `2px solid ${e.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: 20, fontWeight: 800, color: e.color }}>
                {e.mark}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: mfs(20), fontWeight: 700, color: TEXT }}>
                {e.title}
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: mfs(12.5), color: MUTED, lineHeight: 1.35, minHeight: 54, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {e.sub}
              </div>
            </div>
          </CardBox>
        );
      })}

      <PillBadge
        label="JSONB  ·  Full-Text Search  ·  Time-Series  ·  Vector Embeddings — all inside SQL"
        color={CYAN}
        fontSize={15}
        mono
        x={0}
        y={-2.05}
        opacity={easeOutCubic(seg(lt, tJson, tJson + 0.5))}
        glow={pulseFactor(seg(lt, tAi, tAi + 1.0)) * 0.75}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Unified 4-Pillar Architecture Recap                                */
/* -------------------------------------------------------------------------- */

const Beat02Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S06_B02.totalDuration;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.55));

  const pillars = [
    { x: -3.2, y: 0.72, num: "01", title: "Sets & Keys", desc: "Enforce truth inside the schema", color: AMBER, t: wordTime("S06_B02", "sets and keys") - 0.15 },
    { x: 3.2, y: 0.72, num: "02", title: "Normalization (3NF)", desc: "Eliminate contradictions & anomalies", color: GREEN, t: wordTime("S06_B02", "normalization") - 0.15 },
    { x: -3.2, y: -1.18, num: "03", title: "Algebra & SQL", desc: "Declarative queries → optimal plans", color: CYAN, t: wordTime("S06_B02", "relational algebra") - 0.15 },
    { x: 3.2, y: -1.18, num: "04", title: "B-Trees & ACID", desc: "Logarithmic speed + crash-safe WAL", color: VIOLET, t: wordTime("S06_B02", "B-trees") - 0.15 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="How It All Fits Together"
        subtitle="E.F. Codd's 1970 blueprint — four interlocking guarantees"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {pillars.map((p) => {
        const inP = easeOutCubic(seg(lt, p.t, p.t + 0.5));
        const active = lt >= p.t;
        return (
          <CardBox
            key={p.num}
            x={p.x}
            y={p.y}
            width={5.4}
            height={1.45}
            borderColor={p.color}
            borderWidth={active ? 3 : 2}
            opacity={0.3 + 0.7 * inP}
            glow={pulseFactor(seg(lt, p.t, p.t + 1.2)) * 0.85}
          >
            <div style={{ height: "100%", padding: "0 30px", display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 900, color: p.color }}>
                {p.num}
              </div>
              <div>
                <div style={{ fontFamily: FONT_SANS, fontSize: mfs(21), fontWeight: 700, color: TEXT }}>
                  {p.title}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: mfs(15), color: MUTED, marginTop: 4 }}>
                  {p.desc}
                </div>
              </div>
            </div>
          </CardBox>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Minimalist Closing Statement                                       */
/* -------------------------------------------------------------------------- */

const Beat03Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const tFrameworks = wordTime("S06_B03", "Frameworks and trends");
  const tTitle = wordTime("S06_B03", "mathematical model") - 0.15;
  const tSimple = wordTime("S06_B03", "simple enough") - 0.15;
  const tStrong = wordTime("S06_B03", "strong enough") - 0.15;
  const tQuiet = wordTime("S06_B03", "quiet genius") - 0.15;

  const introIn = easeOutCubic(seg(lt, tFrameworks, tFrameworks + 0.55));
  const introOut = 1 - easeOutCubic(seg(lt, tTitle - 0.55, tTitle - 0.05));
  const introOp = introIn * introOut;

  const titleIn = easeOutCubic(seg(lt, tTitle, tTitle + 0.65));
  const simpleIn = easeOutCubic(seg(lt, tSimple, tSimple + 0.6));
  const strongIn = easeOutCubic(seg(lt, tStrong, tStrong + 0.6));
  const signIn = easeOutCubic(seg(lt, tQuiet, tQuiet + 0.65));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {introOp > 0.01 ? (
        <PositionedText
          x={0}
          y={0}
          fontSize={24}
          color={MUTED}
          opacity={introOp}
          offsetY={lerp(14, 0, introIn)}
        >
          Frameworks and trends come and go.
        </PositionedText>
      ) : null}
      <PositionedText
        x={0}
        y={0.85}
        fontSize={38}
        weight={800}
        color={TEXT}
        opacity={titleIn}
        offsetY={lerp(20, 0, titleIn)}
      >
        The Relational Database
      </PositionedText>

      <div
        style={{
          position: "absolute",
          left: 960,
          top: 500,
          width: 480,
          height: 3.5,
          borderRadius: 999,
          backgroundColor: CYAN,
          transform: `translate(-50%, -50%) scaleX(${titleIn})`,
          boxShadow: `0 0 18px ${withAlpha(CYAN, 0.7)}`,
        }}
      />

      <PositionedText
        x={0}
        y={-0.3}
        fontSize={21}
        color={CYAN}
        opacity={simpleIn}
        offsetY={lerp(14, 0, simpleIn)}
      >
        Simple enough to teach in one video.
      </PositionedText>
      <PositionedText
        x={0}
        y={-0.95}
        fontSize={21}
        color={AMBER}
        opacity={strongIn}
        offsetY={lerp(14, 0, strongIn)}
      >
        Strong enough to run the global economy.
      </PositionedText>

      <PillBadge
        label="EDGAR F. CODD  ·  1970  →  TODAY"
        color={GREEN}
        fontSize={15}
        mono
        x={0}
        y={-2.2}
        opacity={signIn}
        offsetY={lerp(12, 0, signIn)}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 06 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene06Outro: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S06_B01.localStartFrame} durationInFrames={BEATS.S06_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S06_B01.audioSrc)} />
      <Beat01Ecosystem />
    </Sequence>
    <Sequence from={BEATS.S06_B02.localStartFrame} durationInFrames={BEATS.S06_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S06_B02.audioSrc)} />
      <Beat02Recap />
    </Sequence>
    <Sequence from={BEATS.S06_B03.localStartFrame} durationInFrames={BEATS.S06_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S06_B03.audioSrc)} />
      <Beat03Closing />
    </Sequence>
  </SceneBackdrop>
);
