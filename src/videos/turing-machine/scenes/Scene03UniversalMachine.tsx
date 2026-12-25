import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seg,
} from "../../../shared/easing";
import {
  AMBER,
  CYAN,
  FONT_MONO,
  GREEN,
  MUTED,
  RED,
  SURFACE,
  TEXT,
  VIOLET,
  mfs,
  mx,
  my,
} from "../config";
import { BEATS } from "../manifest";
import {
  MachineBox,
  WireLayer,
  WirePath,
  getMachinePortIn,
  getMachinePortOut,
} from "../components/LogicBox";
import { TransitionTable, type TransitionRule } from "../components/StateMachine";
import { TuringTape, getTapeCellX } from "../components/TuringTape";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

const TAPE_Y = -1.0;
const TAPE_CELL_SIZE = 0.66;
const TAPE_COUNT = 11;

const MINI_RULES: readonly TransitionRule[] = [
  ["q0", "0", "0", "R", "q0"],
  ["q0", "1", "1", "R", "q0"],
  ["q0", "_", "_", "L", "q1"],
  ["q1", "1", "0", "L", "q1"],
];

const U_BOX = {
  x: 0,
  y: 1.24,
  width: 4.8,
  height: 1.55,
  inputs: ["⟨M⟩"] as const,
  outputs: [{ name: "x", color: CYAN }] as const,
};

const M1_BOX_B02 = {
  x: -3.75,
  y: 1.05,
  width: 2.92,
  height: 1.9,
  inputs: ["in"] as const,
  outputs: [{ name: "out", color: CYAN }] as const,
};

function computeUniversalWires() {
  const progTopX =
    (getTapeCellX(1, TAPE_COUNT, TAPE_CELL_SIZE, 0) +
      getTapeCellX(4, TAPE_COUNT, TAPE_CELL_SIZE, 0)) /
    2;
  const dataTopX =
    (getTapeCellX(6, TAPE_COUNT, TAPE_CELL_SIZE, 0) +
      getTapeCellX(9, TAPE_COUNT, TAPE_CELL_SIZE, 0)) /
    2;
  const tapeTopY = TAPE_Y + TAPE_CELL_SIZE / 2 + 0.08;

  const uLeft = getMachinePortIn(U_BOX, "⟨M⟩");
  const uRight = getMachinePortOut(U_BOX, "x");
  const elbowY = 0.08;
  const sideXLeft = uLeft[0] - 0.52;
  const sideXRight = uRight[0] + 0.52;

  const readPoints: readonly (readonly [number, number])[] = [
    [progTopX, tapeTopY],
    [progTopX, elbowY],
    [sideXLeft, elbowY],
    [sideXLeft, uLeft[1]],
    uLeft,
  ];
  const writePoints: readonly (readonly [number, number])[] = [
    uRight,
    [sideXRight, uRight[1]],
    [sideXRight, elbowY],
    [dataTopX, elbowY],
    [dataTopX, tapeTopY],
  ];

  return { readPoints, writePoints, sideXLeft, sideXRight, uLeft, uRight, elbowY };
}

const U_WIRES = computeUniversalWires();

/** Crisp SVG curly brace pointing down beneath a range of tape cells. */
const TapeBrace: React.FC<{
  startIdx: number;
  endIdx: number;
  color: string;
  label: string;
  opacity?: number;
  offsetY?: number;
  labelScale?: number;
}> = ({ startIdx, endIdx, color, label, opacity = 1, offsetY = 0, labelScale = 1 }) => {
  const xStart = getTapeCellX(startIdx, TAPE_COUNT, TAPE_CELL_SIZE, 0) - TAPE_CELL_SIZE / 2 + 0.03;
  const xEnd = getTapeCellX(endIdx, TAPE_COUNT, TAPE_CELL_SIZE, 0) + TAPE_CELL_SIZE / 2 - 0.03;
  const xMid = (xStart + xEnd) / 2;
  const topY = TAPE_Y - TAPE_CELL_SIZE / 2 - 0.14;
  const midY = topY - 0.14;
  const tipY = topY - 0.28;

  const sx = mx(xStart);
  const ex = mx(xEnd);
  const cx = mx(xMid);
  const ty = my(topY) + offsetY;
  const myPx = my(midY) + offsetY;
  const tipPx = my(tipY) + offsetY;
  const r = 14;

  const pathD = [
    `M ${sx} ${ty}`,
    `Q ${sx} ${myPx} ${sx + r} ${myPx}`,
    `L ${cx - r} ${myPx}`,
    `Q ${cx} ${myPx} ${cx} ${tipPx}`,
    `Q ${cx} ${myPx} ${cx + r} ${myPx}`,
    `L ${ex - r} ${myPx}`,
    `Q ${ex} ${myPx} ${ex} ${ty}`,
  ].join(" ");

  return (
    <div style={{ opacity, pointerEvents: "none" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <PositionedText
        x={xMid}
        y={tipY - 0.24}
        fontSize={15}
        color={color}
        weight={700}
        mono
        maxWidth={2.8}
        offsetY={offsetY}
        scale={labelScale}
      >
        {label}
      </PositionedText>
    </div>
  );
};

// ---------------------------------------------------------------------------
// S03_B01: Four rigid single-purpose MachineBox cards (14.64s + 0.5s)
// ---------------------------------------------------------------------------
const Beat01FixedMachines: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrIn = easeOutCubic(seg(lt, 0.0, 0.7));
  const outFade = 1 - easeInOutCubic(seg(lt, 14.55, 15.1));

  const cards = [
    {
      title: "M₁: Add",
      color: CYAN,
      x: -4.8,
      appearAt: 1.4,
      pulseAt: 2.3,
    },
    {
      title: "M₂: Multiply",
      color: AMBER,
      x: -1.6,
      appearAt: 5.5,
      pulseAt: 6.4,
    },
    {
      title: "M₃: Sort",
      color: VIOLET,
      x: 1.6,
      appearAt: 9.6,
      pulseAt: 10.4,
    },
    {
      title: "M₄: Search",
      color: GREEN,
      x: 4.8,
      appearAt: 10.8,
      pulseAt: 11.5,
    },
  ] as const;

  const noteIn = easeOutCubic(seg(lt, 3.2, 4.0));
  const badgeIn = easeOutBack(seg(lt, 12.0, 12.7));
  const badgePulse = pulseFactor(seg(lt, 12.8, 14.0));

  return (
    <div style={{ opacity: 1 }}>
      <div style={{ opacity: outFade }}>
        <SectionHeader
          title="One Fixed Machine Per Task"
          subtitle="Hard-wired rules cannot be repurposed"
          accent={AMBER}
          opacity={hdrIn}
          offsetY={(1 - hdrIn) * -22}
        />
      </div>

      {cards.map((c, idx) => {
        const enter = easeOutCubic(seg(lt, c.appearAt, c.appearAt + 0.85));
        const p = pulseFactor(seg(lt, c.pulseAt, c.pulseAt + 0.85));
        // On exit, keep M₁ sliding smoothly toward its B02 position while M₂..M₄ fade out
        const exitT = easeInOutCubic(seg(lt, 14.55, 15.1));
        const isM1 = idx === 0;
        const posX = isM1 ? lerp(c.x, M1_BOX_B02.x, exitT) : c.x;
        const posY = isM1 ? lerp(0.22, M1_BOX_B02.y, exitT) : 0.22;
        const cardOpacity = isM1 ? enter : enter * (1 - exitT);

        return (
          <MachineBox
            key={c.title}
            title={c.title}
            subtitle="Fixed rules"
            x={posX}
            y={posY}
            width={2.74}
            height={1.9}
            accent={c.color}
            inputs={["in"]}
            outputs={[{ name: "out", color: c.color }]}
            opacity={cardOpacity}
            offsetY={(1 - enter) * 28}
            scale={1 + p * 0.045}
            glow={p}
            titleFontSize={18}
            subtitleFontSize={13}
          />
        );
      })}

      <PositionedText
        x={0}
        y={-1.18}
        fontSize={15}
        color={MUTED}
        mono
        opacity={noteIn * outFade}
        offsetY={(1 - noteIn) * 14}
      >
        Rules permanently baked into hardware
      </PositionedText>

      <PillBadge
        label="New task  →  Build a brand-new machine"
        color={RED}
        fontSize={19}
        x={0}
        y={-2.08}
        opacity={clamp01(seg(lt, 12.0, 12.4)) * outFade}
        scale={(0.88 + 0.12 * badgeIn) * (1 + badgePulse * 0.04)}
        glow={badgePulse}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// S03_B02: Flatten M₁'s rule table into glowing violet ⟨M⟩ on tape (16.152s + 0.5s)
// ---------------------------------------------------------------------------
const Beat02EncodeRules: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrIn = easeOutCubic(seg(lt, 0.0, 0.7));
  const tblIn = easeOutCubic(seg(lt, 2.5, 3.3));
  const wirePulse = seg(lt, 3.2, 4.0);

  // Sequential highlight across rows 0..3
  let activeRow: number | null = null;
  let rowPulse = 0;
  if (lt >= 3.8 && lt < 6.2) {
    const idx = Math.floor((lt - 3.8) / 0.6);
    if (idx >= 0 && idx < 4) {
      activeRow = idx;
      rowPulse = pulseFactor(((lt - 3.8) % 0.6) / 0.6);
    }
  }

  // Morph out M₁ + wire + mini_table -> encoded_pill
  const morphOut = easeInOutCubic(seg(lt, 6.6, 7.4));
  const m1Opacity = 1 - morphOut;
  const tblOpacity = tblIn * (1 - morphOut);

  const pillAppear = easeOutBack(seg(lt, 7.1, 7.8));
  const pillPulse = pulseFactor(seg(lt, 9.6, 11.0));
  const pillFly = easeInOutCubic(seg(lt, 12.0, 13.0));
  const pillCenterX = lerp(0, getTapeCellX(2.5, TAPE_COUNT, TAPE_CELL_SIZE, 0), pillFly);
  const pillCenterY = lerp(0.9, TAPE_Y, pillFly);
  const pillOpacity = clamp01(seg(lt, 7.1, 7.5)) * (1 - clamp01(seg(lt, 12.6, 13.05)));
  const pillScale = lerp(0.9 + 0.1 * pillAppear + pillPulse * 0.04, 0.5, pillFly);

  // Tape + tag reveal
  const tapeIn = easeOutCubic(seg(lt, 11.5, 12.3));
  const tagIn = easeOutCubic(seg(lt, 11.5, 12.2));

  // Region cell highlights
  const progFlash = pulseFactor(seg(lt, 12.6, 13.6));
  const dataFlash = pulseFactor(seg(lt, 14.5, 15.5));
  const cellHighlights: Record<number, { color: string; intensity: number; fillOpacity: number }> = {};
  for (let i = 1; i <= 4; i++) {
    cellHighlights[i] = {
      color: VIOLET,
      intensity: 0.45 + progFlash * 0.55,
      fillOpacity: 0.08 + progFlash * 0.22,
    };
  }
  cellHighlights[5] = {
    color: AMBER,
    intensity: 0.72,
    fillOpacity: 0.12,
  };
  for (let i = 6; i <= 9; i++) {
    cellHighlights[i] = {
      color: CYAN,
      intensity: 0.45 + dataFlash * 0.55,
      fillOpacity: 0.08 + dataFlash * 0.22,
    };
  }

  // Braces reveal sequentially
  const progBraceIn = easeOutCubic(seg(lt, 13.0, 13.6));
  const sepIn = easeOutCubic(seg(lt, 13.7, 14.1));
  const dataBraceIn = easeOutCubic(seg(lt, 14.1, 14.7));

  const m1Out = getMachinePortOut(M1_BOX_B02, "out");
  const tableLeftX = 1.85 - 4.75 / 2 - 0.12;
  const wirePoints: readonly (readonly [number, number])[] = [m1Out, [tableLeftX, M1_BOX_B02.y]];

  return (
    <div>
      <SectionHeader
        title="Encode the Rules as Data"
        subtitle="Write any machine's blueprint ⟨M⟩ right onto the tape"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -20}
      />

      {/* M₁ persists from B01 into B02 */}
      <MachineBox
        title="M₁: Add"
        subtitle="Fixed rules"
        x={M1_BOX_B02.x}
        y={M1_BOX_B02.y}
        width={M1_BOX_B02.width}
        height={M1_BOX_B02.height}
        accent={CYAN}
        inputs={M1_BOX_B02.inputs}
        outputs={M1_BOX_B02.outputs}
        opacity={m1Opacity}
        titleFontSize={19}
        subtitleFontSize={13}
      />

      {/* Wire M₁ -> TransitionTable */}
      <WireLayer zIndex={2}>
        <WirePath
          points={wirePoints}
          color={VIOLET}
          strokeWidth={3.8}
          opacity={tblOpacity}
          drawProgress={easeOutCubic(seg(lt, 2.5, 3.1))}
          pulseProgress={wirePulse > 0 && wirePulse < 1 ? wirePulse : null}
          pulseColor={VIOLET}
        />
      </WireLayer>

      {/* Mini rule table */}
      <TransitionTable
        rules={MINI_RULES}
        x={1.85}
        y={1.05}
        width={4.75}
        fontSize={14}
        activeRow={activeRow}
        activeColor={VIOLET}
        pulse={rowPulse}
        opacity={tblOpacity}
        offsetX={(1 - tblIn) * 26}
      />

      {/* Encoded blueprint pill flying down into cells 1..4 */}
      {pillOpacity > 0.01 ? (
        <PillBadge
          label="⟨M⟩  =  0110 1001 1101 0110 ..."
          color={VIOLET}
          fontSize={18}
          mono
          x={pillCenterX}
          y={pillCenterY}
          opacity={pillOpacity}
          scale={pillScale}
          glow={0.3 + pillPulse * 0.7}
          opaque
        />
      ) : null}

      {/* Tape format pill */}
      <PillBadge
        label="[  ⟨M⟩  |  #  |  x  ]"
        color={AMBER}
        fontSize={16}
        mono
        x={0}
        y={0.05}
        opacity={tagIn}
        offsetY={(1 - tagIn) * -14}
      />

      {/* 11-cell tape */}
      <TuringTape
        symbols={["_", "0", "1", "1", "0", "#", "1", "0", "1", "1", "_"]}
        x={0}
        y={TAPE_Y}
        cellSize={TAPE_CELL_SIZE}
        showHead={false}
        cellHighlights={cellHighlights}
        opacity={tapeIn}
        offsetY={(1 - tapeIn) * 24}
      />

      {/* Color-coded region braces */}
      <TapeBrace
        startIdx={1}
        endIdx={4}
        color={VIOLET}
        label="⟨M⟩  Program"
        opacity={progBraceIn}
        offsetY={(1 - progBraceIn) * 14}
      />
      <PositionedText
        x={getTapeCellX(5, TAPE_COUNT, TAPE_CELL_SIZE, 0)}
        y={TAPE_Y - TAPE_CELL_SIZE / 2 - 0.54}
        fontSize={18}
        color={AMBER}
        weight={700}
        mono
        opacity={sepIn}
        offsetY={(1 - sepIn) * 14}
      >
        #
      </PositionedText>
      <TapeBrace
        startIdx={6}
        endIdx={9}
        color={CYAN}
        label="x  Input"
        opacity={dataBraceIn}
        offsetY={(1 - dataBraceIn) * 14}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// S03_B03: Single Universal Machine U above tape with dual pulses (14.208s + 0.5s)
// ---------------------------------------------------------------------------
const Beat03UniversalMachine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrSwap = easeInOutCubic(seg(lt, 0.0, 0.65));
  const uIn = easeOutCubic(seg(lt, 1.0, 1.9));
  const uPulse = pulseFactor(seg(lt, 2.8, 4.1));

  // Wire reveals & sequential dual read/write pulses
  const readWireIn = easeOutCubic(seg(lt, 4.7, 5.4));
  const writeWireIn = easeOutCubic(seg(lt, 7.8, 8.5));

  let readPulse: number | null = null;
  let readPulseColor = VIOLET;
  if (lt >= 5.4 && lt < 6.4) {
    readPulse = (lt - 5.4) / 1.0;
    readPulseColor = VIOLET;
  } else if (lt >= 8.5 && lt < 9.3) {
    readPulse = (lt - 8.5) / 0.8;
    readPulseColor = AMBER;
  } else if (lt >= 10.0 && lt < 10.8) {
    readPulse = (lt - 10.0) / 0.8;
    readPulseColor = VIOLET;
  }

  let writePulse: number | null = null;
  let writePulseColor = CYAN;
  if (lt >= 8.6 && lt < 9.5) {
    writePulse = (lt - 8.6) / 0.9;
    writePulseColor = CYAN;
  } else if (lt >= 9.6 && lt < 10.4) {
    writePulse = (lt - 9.6) / 0.8;
    writePulseColor = GREEN;
  } else if (lt >= 10.6 && lt < 11.4) {
    writePulse = (lt - 10.6) / 0.8;
    writePulseColor = GREEN;
  }

  const progFlash = pulseFactor(seg(lt, 5.8, 6.8));
  const edited = lt >= 11.4;
  const editGlow = easeOutCubic(seg(lt, 11.4, 12.2));
  const resultIn = easeOutBack(seg(lt, 12.0, 12.7));
  const resultOut = 1 - easeOutCubic(seg(lt, 14.15, 14.65));

  const symbols = edited
    ? ["_", "0", "1", "1", "0", "#", "1", "1", "0", "0", "_"]
    : ["_", "0", "1", "1", "0", "#", "1", "0", "1", "1", "_"];

  const cellHighlights: Record<number, { color: string; intensity: number; fillOpacity: number }> = {};
  for (let i = 1; i <= 4; i++) {
    cellHighlights[i] = {
      color: VIOLET,
      intensity: 0.45 + progFlash * 0.55,
      fillOpacity: 0.08 + progFlash * 0.22,
    };
  }
  cellHighlights[5] = { color: AMBER, intensity: 0.72, fillOpacity: 0.12 };
  for (let i = 6; i <= 9; i++) {
    const isChanged = edited && i >= 7;
    cellHighlights[i] = isChanged
      ? {
          color: GREEN,
          intensity: 0.55 + editGlow * 0.45,
          fillOpacity: 0.1 + editGlow * 0.18,
        }
      : { color: CYAN, intensity: 0.45, fillOpacity: 0.08 };
  }

  const symbolColors: Record<number, string> = {};
  if (edited) {
    symbolColors[7] = GREEN;
    symbolColors[8] = GREEN;
    symbolColors[9] = GREEN;
  }

  const readLblY = (U_WIRES.uLeft[1] + U_WIRES.elbowY) / 2;
  const writeLblY = (U_WIRES.uRight[1] + U_WIRES.elbowY) / 2;

  return (
    <div>
      {/* Crossfade header cleanly */}
      {hdrSwap < 0.99 ? (
        <SectionHeader
          title="Encode the Rules as Data"
          subtitle="Write any machine's blueprint ⟨M⟩ right onto the tape"
          accent={VIOLET}
          opacity={1 - hdrSwap}
        />
      ) : null}
      <SectionHeader
        title="The Universal Turing Machine"
        subtitle="One fixed machine simulates ANY encoded ⟨M⟩"
        accent={VIOLET}
        opacity={hdrSwap}
      />

      {/* Persistent tape tag fades out */}
      {hdrSwap < 0.99 ? (
        <PillBadge
          label="[  ⟨M⟩  |  #  |  x  ]"
          color={AMBER}
          fontSize={16}
          mono
          x={0}
          y={0.05}
          opacity={1 - hdrSwap}
        />
      ) : null}

      {/* Dual feedback wires between tape and U */}
      <WireLayer zIndex={2}>
        <WirePath
          points={U_WIRES.readPoints}
          color={VIOLET}
          strokeWidth={4.2}
          opacity={readWireIn}
          drawProgress={readWireIn}
          pulseProgress={readPulse}
          pulseColor={readPulseColor}
          pulseWidth={8.5}
        />
        <WirePath
          points={U_WIRES.writePoints}
          color={CYAN}
          strokeWidth={4.2}
          opacity={writeWireIn}
          drawProgress={writeWireIn}
          pulseProgress={writePulse}
          pulseColor={writePulseColor}
          pulseWidth={8.5}
        />
      </WireLayer>

      {/* Side labels cleanly inside margins */}
      <PositionedText
        x={U_WIRES.sideXLeft - 0.24}
        y={readLblY}
        fontSize={15}
        color={VIOLET}
        mono
        align="right"
        weight={600}
        opacity={readWireIn}
        offsetY={(1 - readWireIn) * 6}
      >
        1. Read rule
      </PositionedText>
      <PositionedText
        x={U_WIRES.sideXRight + 0.24}
        y={writeLblY}
        fontSize={15}
        color={CYAN}
        mono
        align="left"
        weight={600}
        opacity={writeWireIn}
        offsetY={(1 - writeWireIn) * 6}
      >
        2. Edit input
      </PositionedText>

      {/* Universal Machine U */}
      <MachineBox
        title="Universal Machine U"
        subtitle="Fixed simulator"
        x={U_BOX.x}
        y={U_BOX.y}
        width={U_BOX.width}
        height={U_BOX.height}
        accent={VIOLET}
        inputs={U_BOX.inputs}
        outputs={U_BOX.outputs}
        opacity={uIn}
        offsetY={(1 - uIn) * -28}
        scale={1 + uPulse * 0.04}
        glow={uPulse}
        titleFontSize={21}
        subtitleFontSize={14}
      />

      {/* Persistent tape */}
      <TuringTape
        symbols={symbols}
        x={0}
        y={TAPE_Y}
        cellSize={TAPE_CELL_SIZE}
        showHead={false}
        cellHighlights={cellHighlights}
        symbolColors={symbolColors}
      />

      {/* Persistent region braces */}
      <TapeBrace startIdx={1} endIdx={4} color={VIOLET} label="⟨M⟩  Program" />
      <PositionedText
        x={getTapeCellX(5, TAPE_COUNT, TAPE_CELL_SIZE, 0)}
        y={TAPE_Y - TAPE_CELL_SIZE / 2 - 0.54}
        fontSize={18}
        color={AMBER}
        weight={700}
        mono
      >
        #
      </PositionedText>
      <TapeBrace startIdx={6} endIdx={9} color={CYAN} label="x  Input" />

      {/* Result badge safely below braces */}
      {lt >= 12.0 ? (
        <PillBadge
          label="1011  →  1100  ✓"
          color={GREEN}
          fontSize={17}
          mono
          x={0}
          y={-2.96}
          opacity={clamp01(seg(lt, 12.0, 12.35)) * resultOut}
          scale={0.9 + 0.1 * resultIn}
          glow={0.35}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// S03_B04: Swap ⟨M₁⟩ → ⟨M₂⟩ → ⟨M₃⟩ while U stays static + Code = Data (14.592s + 0.8s)
// ---------------------------------------------------------------------------
const Beat04StoredProgram: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrSwap = easeInOutCubic(seg(lt, 0.0, 0.65));

  // Direct cell swaps on ⟨M⟩ program region
  let progBits = ["0", "1", "1", "0"];
  let progColor = VIOLET;
  let progLabel = "⟨M⟩  Program";
  let swapFlash = 0;

  if (lt >= 4.8 && lt < 7.2) {
    progBits = ["0", "1", "1", "0"];
    progColor = CYAN;
    progLabel = "⟨M₁⟩  Add";
    swapFlash = pulseFactor(seg(lt, 4.8, 5.6));
  } else if (lt >= 7.2 && lt < 9.5) {
    progBits = ["1", "0", "1", "1"];
    progColor = AMBER;
    progLabel = "⟨M₂⟩  Multiply";
    swapFlash = pulseFactor(seg(lt, 7.2, 8.0));
  } else if (lt >= 9.5) {
    progBits = ["1", "1", "0", "0"];
    progColor = VIOLET;
    progLabel = "⟨M₃⟩  Sort";
    swapFlash = pulseFactor(seg(lt, 9.5, 10.3));
  }

  // Dual wire pulses synced with each loaded program + closing pulse
  let pulseP: number | null = null;
  let readPColor = progColor;
  let writePColor = progColor;
  if (lt >= 5.3 && lt < 6.2) {
    pulseP = (lt - 5.3) / 0.9;
    readPColor = CYAN;
    writePColor = CYAN;
  } else if (lt >= 7.7 && lt < 8.6) {
    pulseP = (lt - 7.7) / 0.9;
    readPColor = AMBER;
    writePColor = AMBER;
  } else if (lt >= 10.0 && lt < 10.9) {
    pulseP = (lt - 10.0) / 0.9;
    readPColor = VIOLET;
    writePColor = VIOLET;
  } else if (lt >= 12.4 && lt < 13.6) {
    pulseP = (lt - 12.4) / 1.2;
    readPColor = CYAN;
    writePColor = VIOLET;
  }

  const uPulse = pulseFactor(seg(lt, 4.2, 5.5));
  const bannerIn = easeOutCubic(seg(lt, 1.9, 2.7));
  const bannerPulse = Math.min(
    1,
    pulseFactor(seg(lt, 2.7, 3.8)) + pulseFactor(seg(lt, 11.2, 12.8)) * 0.85,
  );

  const symbols = ["_", progBits[0], progBits[1], progBits[2], progBits[3], "#", "1", "1", "0", "0", "_"];

  const cellHighlights: Record<number, { color: string; intensity: number; fillOpacity: number }> = {};
  const symbolColors: Record<number, string> = {};
  for (let i = 1; i <= 4; i++) {
    cellHighlights[i] = {
      color: progColor,
      intensity: 0.55 + swapFlash * 0.45,
      fillOpacity: 0.08 + swapFlash * 0.22,
    };
    symbolColors[i] = progColor;
  }
  cellHighlights[5] = { color: AMBER, intensity: 0.72, fillOpacity: 0.12 };
  for (let i = 6; i <= 9; i++) {
    cellHighlights[i] = i >= 7
      ? { color: GREEN, intensity: 0.65, fillOpacity: 0.12 }
      : { color: CYAN, intensity: 0.45, fillOpacity: 0.08 };
    if (i >= 7) symbolColors[i] = GREEN;
  }

  const readLblY = (U_WIRES.uLeft[1] + U_WIRES.elbowY) / 2;
  const writeLblY = (U_WIRES.uRight[1] + U_WIRES.elbowY) / 2;

  return (
    <div>
      {hdrSwap < 0.99 ? (
        <SectionHeader
          title="The Universal Turing Machine"
          subtitle="One fixed machine simulates ANY encoded ⟨M⟩"
          accent={VIOLET}
          opacity={1 - hdrSwap}
        />
      ) : null}
      <SectionHeader
        title="Stored-Program Revolution"
        subtitle="Don't rewire the hardware — just swap the file"
        accent={CYAN}
        opacity={hdrSwap}
      />

      {/* Persistent wires */}
      <WireLayer zIndex={2}>
        <WirePath
          points={U_WIRES.readPoints}
          color={VIOLET}
          strokeWidth={4.2}
          pulseProgress={pulseP}
          pulseColor={readPColor}
          pulseWidth={8.5}
        />
        <WirePath
          points={U_WIRES.writePoints}
          color={CYAN}
          strokeWidth={4.2}
          pulseProgress={pulseP}
          pulseColor={writePColor}
          pulseWidth={8.5}
        />
      </WireLayer>

      <PositionedText
        x={U_WIRES.sideXLeft - 0.24}
        y={readLblY}
        fontSize={15}
        color={VIOLET}
        mono
        align="right"
        weight={600}
      >
        1. Read rule
      </PositionedText>
      <PositionedText
        x={U_WIRES.sideXRight + 0.24}
        y={writeLblY}
        fontSize={15}
        color={CYAN}
        mono
        align="left"
        weight={600}
      >
        2. Edit input
      </PositionedText>

      {/* Static Universal Machine U */}
      <MachineBox
        title="Universal Machine U"
        subtitle="Fixed simulator"
        x={U_BOX.x}
        y={U_BOX.y}
        width={U_BOX.width}
        height={U_BOX.height}
        accent={VIOLET}
        inputs={U_BOX.inputs}
        outputs={U_BOX.outputs}
        scale={1 + uPulse * 0.035}
        glow={uPulse}
        titleFontSize={21}
        subtitleFontSize={14}
      />

      {/* Persistent tape with live ⟨M⟩ swaps */}
      <TuringTape
        symbols={symbols}
        x={0}
        y={TAPE_Y}
        cellSize={TAPE_CELL_SIZE}
        showHead={false}
        cellHighlights={cellHighlights}
        symbolColors={symbolColors}
      />

      <TapeBrace
        startIdx={1}
        endIdx={4}
        color={progColor}
        label={progLabel}
        labelScale={1 + swapFlash * 0.07}
      />
      <PositionedText
        x={getTapeCellX(5, TAPE_COUNT, TAPE_CELL_SIZE, 0)}
        y={TAPE_Y - TAPE_CELL_SIZE / 2 - 0.54}
        fontSize={18}
        color={AMBER}
        weight={700}
        mono
      >
        #
      </PositionedText>
      <TapeBrace startIdx={6} endIdx={9} color={CYAN} label="x  Input" />

      {/* Bold closing banner safely below tape braces (brace bottom ≈ -2.12, banner top = -2.63) */}
      <CardBox
        x={0}
        y={-3.02}
        width={5.6}
        height={0.78}
        borderColor={bannerPulse > 0.15 ? CYAN : VIOLET}
        borderWidth={4}
        fillColor={SURFACE}
        fillOpacity={0.98}
        borderRadius={20}
        opacity={bannerIn}
        offsetY={(1 - bannerIn) * 24}
        scale={1 + bannerPulse * 0.04}
        glow={0.2 + bannerPulse * 0.8}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: mfs(28),
            fontWeight: 700,
            color: TEXT,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          Code  =  Data
        </span>
      </CardBox>
    </div>
  );
};

export const Scene03UniversalMachine: React.FC = () => {
  const b1 = BEATS.S03_B01;
  const b2 = BEATS.S03_B02;
  const b3 = BEATS.S03_B03;
  const b4 = BEATS.S03_B04;

  return (
    <SceneBackdrop>
      <Sequence from={b1.localStartFrame} durationInFrames={b1.totalFrames} name="S03_B01">
        <Audio src={staticFile(b1.audioSrc)} />
        <Beat01FixedMachines />
      </Sequence>
      <Sequence from={b2.localStartFrame} durationInFrames={b2.totalFrames} name="S03_B02">
        <Audio src={staticFile(b2.audioSrc)} />
        <Beat02EncodeRules />
      </Sequence>
      <Sequence from={b3.localStartFrame} durationInFrames={b3.totalFrames} name="S03_B03">
        <Audio src={staticFile(b3.audioSrc)} />
        <Beat03UniversalMachine />
      </Sequence>
      <Sequence from={b4.localStartFrame} durationInFrames={b4.totalFrames} name="S03_B04">
        <Audio src={staticFile(b4.audioSrc)} />
        <Beat04StoredProgram />
      </Sequence>
    </SceneBackdrop>
  );
};
