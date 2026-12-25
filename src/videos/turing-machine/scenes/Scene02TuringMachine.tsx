import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOutCubic, easeOutCubic, lerp, seg } from "../../../shared/easing";
import {
  AMBER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
  TEXT,
  VIOLET,
  mfs,
  ms,
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";
import { TuringTape } from "../components/TuringTape";
import { StateGraph, TransitionRule, TransitionTable } from "../components/StateMachine";

const BINARY_INC_RULES: readonly TransitionRule[] = [
  ["SCAN_R", "0", "0", "R", "SCAN_R"],
  ["SCAN_R", "1", "1", "R", "SCAN_R"],
  ["SCAN_R", "_", "_", "L", "CARRY"],
  ["CARRY", "1", "0", "L", "CARRY"],
  ["CARRY", "0", "1", "S", "HALT"],
];

const GRAPH_STATES = ["SCAN_R", "CARRY", "HALT"] as const;
const GRAPH_POSITIONS: Record<string, readonly [number, number]> = {
  SCAN_R: [-1.45, 0.45],
  CARRY: [0.85, 0.45],
  HALT: [-0.3, -1.0],
};
const GRAPH_TRANSITIONS = [
  { from: "SCAN_R", to: "SCAN_R", label: "0,1→R" },
  { from: "SCAN_R", to: "CARRY", label: "_→L" },
  { from: "CARRY", to: "CARRY", label: "1→0,L" },
  { from: "CARRY", to: "HALT", label: "0→1" },
] as const;

const BASE_SYMBOLS = ["_", "_", "1", "0", "1", "1", "_", "_"] as const;

/* -------------------------------------------------------------------------- */
/* Beat 1: Four Atomic Human-Computer Actions                                 */
/* -------------------------------------------------------------------------- */

const Beat01HumanComputer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S02_B01.totalDuration;

  const fadeOut = 1 - seg(lt, dur - 0.45, dur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.65));

  const tiles = [
    { symbol: "◎", title: "Read", sub: "See one symbol", color: CYAN, mono: false, tIn: 9.2 },
    { symbol: "✎", title: "Write", sub: "Replace symbol", color: AMBER, mono: false, tIn: 10.7 },
    { symbol: "⇄", title: "Move L / R", sub: "Step one square", color: VIOLET, mono: false, tIn: 12.0 },
    { symbol: "q", title: "State", sub: "Mental note", color: GREEN, mono: true, tIn: 14.6 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="The Human 'Computer'"
        subtitle="Four tiny actions on paper"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-22, 0, hdrIn)}
      />

      {tiles.map((t, idx) => {
        const x = -4.365 + idx * 2.91;
        const inP = easeOutCubic(seg(lt, t.tIn, t.tIn + 0.6));
        const p = pulseFactor(seg(lt, t.tIn + 0.4, t.tIn + 1.1));
        return (
          <CardBox
            key={t.title}
            x={x}
            y={-0.15}
            width={2.55}
            height={2.35}
            borderColor={t.color}
            borderWidth={3.2}
            opacity={inP}
            offsetY={lerp(32, 0, inP)}
            glow={p * 0.65}
          >
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "36px 16px 34px",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  width: ms(0.84),
                  height: ms(0.84),
                  borderRadius: "50%",
                  border: `2.8px solid ${t.color}`,
                  backgroundColor: withAlpha(t.color, 0.16),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: t.mono ? FONT_MONO : FONT_SANS,
                  fontSize: mfs(28),
                  fontWeight: 700,
                  color: t.color,
                  transform: `scale(${1 + p * 0.12})`,
                }}
              >
                {t.symbol}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: mfs(20),
                  fontWeight: 700,
                  color: TEXT,
                  whiteSpace: "nowrap",
                }}
              >
                {t.title}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: mfs(14),
                  color: MUTED,
                  whiteSpace: "nowrap",
                }}
              >
                {t.sub}
              </div>
            </div>
          </CardBox>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Shared Anatomy Layout used cleanly across S02_B02 .. S02_B05               */
/* -------------------------------------------------------------------------- */

interface AnatomyFrameProps {
  headerTitle: string;
  headerAccent: string;
  headerOpacity?: number;
  headerOffsetY?: number;
  symbols?: readonly string[];
  symbolColors?: Record<number, string>;
  headIndex: number;
  stateLabel: string;
  stateColor: string;
  tapeOpacity?: number;
  tapeOffsetY?: number;
  headOpacity?: number;
  cellHighlights?: Record<number, { color: string; intensity?: number; fillOpacity?: number }>;
  graphOpacity?: number;
  graphOffsetX?: number;
  activeState?: string | null;
  activeStateColor?: string;
  graphPulse?: number;
  tableOpacity?: number;
  tableOffsetX?: number;
  activeRow?: number | null;
  activeRowColor?: string;
  tablePulse?: number;
  valBadge?: { label: string; color: string; opacity: number; offsetY?: number; scale?: number; glow?: number };
  bottomPill?: { label: string; color: string; opacity: number; offsetY?: number; scale?: number; glow?: number };
}

const AnatomyLayout: React.FC<AnatomyFrameProps> = ({
  headerTitle,
  headerAccent,
  headerOpacity = 1,
  headerOffsetY = 0,
  symbols = BASE_SYMBOLS,
  symbolColors,
  headIndex,
  stateLabel,
  stateColor,
  tapeOpacity = 1,
  tapeOffsetY = 0,
  headOpacity = 1,
  cellHighlights,
  graphOpacity = 1,
  graphOffsetX = 0,
  activeState = null,
  activeStateColor = AMBER,
  graphPulse = 0,
  tableOpacity = 1,
  tableOffsetX = 0,
  activeRow = null,
  activeRowColor = AMBER,
  tablePulse = 0,
  valBadge,
  bottomPill,
}) => (
  <>
    <SectionHeader
      title={headerTitle}
      accent={headerAccent}
      opacity={headerOpacity}
      offsetY={headerOffsetY}
    />

    {valBadge && valBadge.opacity > 0.01 ? (
      <PillBadge
        label={valBadge.label}
        color={valBadge.color}
        fontSize={17.5}
        x={0}
        y={2.48}
        opacity={valBadge.opacity}
        offsetY={valBadge.offsetY ?? 0}
        scale={valBadge.scale ?? 1}
        glow={valBadge.glow ?? 0}
      />
    ) : null}

    <TuringTape
      symbols={symbols}
      symbolColors={symbolColors}
      x={0}
      y={1.36}
      cellSize={0.62}
      headIndex={headIndex}
      stateLabel={stateLabel}
      stateColor={stateColor}
      showHead={true}
      headOpacity={headOpacity}
      cellHighlights={cellHighlights}
      opacity={tapeOpacity}
      offsetY={tapeOffsetY}
    />

    <PositionedText
      x={-3.42}
      y={0.28}
      fontSize={15}
      weight={700}
      color={MUTED}
      opacity={graphOpacity}
    >
      State Diagram
    </PositionedText>

    <StateGraph
      states={GRAPH_STATES}
      positions={GRAPH_POSITIONS}
      transitions={GRAPH_TRANSITIONS}
      haltStates={["HALT"]}
      radius={0.42}
      x={-3.15}
      y={-1.26}
      scale={0.92}
      activeState={activeState}
      activeColor={activeStateColor}
      pulse={graphPulse}
      opacity={graphOpacity}
      offsetX={graphOffsetX}
    />

    <PositionedText
      x={2.95}
      y={0.28}
      fontSize={15}
      weight={700}
      color={MUTED}
      opacity={tableOpacity}
    >
      Rule Table
    </PositionedText>

    <TransitionTable
      rules={BINARY_INC_RULES}
      x={2.95}
      y={-1.26}
      width={5.45}
      fontSize={15}
      activeRow={activeRow}
      activeColor={activeRowColor}
      pulse={tablePulse}
      opacity={tableOpacity}
      offsetX={tableOffsetX}
    />

    {bottomPill && bottomPill.opacity > 0.01 ? (
      <PillBadge
        label={bottomPill.label}
        color={bottomPill.color}
        fontSize={16.5}
        x={0}
        y={-3.12}
        opacity={bottomPill.opacity}
        offsetY={bottomPill.offsetY ?? 0}
        scale={bottomPill.scale ?? 1}
        glow={bottomPill.glow ?? 0}
      />
    ) : null}
  </>
);

/* -------------------------------------------------------------------------- */
/* Beat 2: Three Parts — Tape, Head, Rules                                    */
/* -------------------------------------------------------------------------- */

const Beat02Anatomy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const tapeIn = easeOutCubic(seg(lt, 3.6, 4.6));

  // Spotlight 0, 1, and blank '_'
  const p0 = pulseFactor(seg(lt, 8.9, 9.8));
  const p1 = pulseFactor(seg(lt, 9.8, 10.6));
  const pBlank = pulseFactor(seg(lt, 10.6, 11.5));
  const cellHighlights: Record<number, { color: string; intensity?: number; fillOpacity?: number }> = {};
  if (p0 > 0.02) cellHighlights[3] = { color: CYAN, intensity: p0, fillOpacity: 0.25 };
  if (p1 > 0.02) cellHighlights[2] = { color: CYAN, intensity: p1, fillOpacity: 0.25 };
  if (pBlank > 0.02) cellHighlights[1] = { color: AMBER, intensity: pBlank, fillOpacity: 0.25 };

  // Part 2: Read-write head
  const headIn = easeOutCubic(seg(lt, 12.1, 13.0));
  const moveR = easeInOutCubic(seg(lt, 13.7, 14.3));
  const moveL = easeInOutCubic(seg(lt, 14.6, 15.2));
  const headIndex = 2 + moveR - moveL;

  // Part 3: State diagram + rule table
  const graphIn = easeOutCubic(seg(lt, 16.5, 17.6));
  const tableIn = easeOutCubic(seg(lt, 17.5, 18.6));

  const highlightActive = lt >= 20.5 && lt < 24.8;
  const emphPulse = pulseFactor(seg(lt, 21.5, 23.2));

  return (
    <AnatomyLayout
      headerTitle="Anatomy of a Turing Machine"
      headerAccent={CYAN}
      headerOpacity={hdrIn}
      headerOffsetY={lerp(-18, 0, hdrIn)}
      headIndex={headIndex}
      stateLabel="SCAN_R"
      stateColor={AMBER}
      tapeOpacity={tapeIn}
      tapeOffsetY={lerp(-22, 0, tapeIn)}
      headOpacity={headIn}
      cellHighlights={cellHighlights}
      graphOpacity={graphIn}
      graphOffsetX={lerp(-26, 0, graphIn)}
      activeState={highlightActive ? "SCAN_R" : null}
      activeStateColor={AMBER}
      graphPulse={emphPulse}
      tableOpacity={tableIn}
      tableOffsetX={lerp(26, 0, tableIn)}
      activeRow={highlightActive ? 1 : null}
      activeRowColor={AMBER}
      tablePulse={emphPulse}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Rule Shape & HALT                                                  */
/* -------------------------------------------------------------------------- */

const Beat03RuleFormat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  let activeRow: number | null = null;
  let activeRowColor = AMBER;
  let activeState: string | null = "SCAN_R";
  let activeStateColor = AMBER;

  if (lt >= 2.6 && lt < 5.2) {
    activeRow = 0;
    activeRowColor = AMBER;
    activeState = "SCAN_R";
    activeStateColor = AMBER;
  } else if (lt >= 5.2 && lt < 10.4) {
    activeRow = 2;
    activeRowColor = VIOLET;
    activeState = "CARRY";
    activeStateColor = VIOLET;
  } else if (lt >= 10.4 && lt < 15.8) {
    activeRow = 4;
    activeRowColor = GREEN;
    activeState = "HALT";
    activeStateColor = GREEN;
  }

  const showHaltPill = lt >= 10.5;
  const formulaIn = easeOutCubic(seg(lt, 0.25, 0.9));
  const haltIn = easeOutCubic(seg(lt, 10.5, 11.15));
  const haltPulse = pulseFactor(seg(lt, 11.4, 13.2));

  return (
    <AnatomyLayout
      headerTitle="Anatomy of a Turing Machine"
      headerAccent={CYAN}
      headIndex={2}
      stateLabel="SCAN_R"
      stateColor={AMBER}
      activeState={activeState}
      activeStateColor={activeStateColor}
      graphPulse={showHaltPill ? haltPulse : 0}
      activeRow={activeRow}
      activeRowColor={activeRowColor}
      bottomPill={
        showHaltPill
          ? {
              label: "HALT  ·  Computation Complete",
              color: GREEN,
              opacity: haltIn,
              scale: 1 + haltPulse * 0.055,
              glow: haltPulse,
            }
          : {
              label: "(State,  Read)  →  (Write,  Move,  Next)",
              color: AMBER,
              opacity: formulaIn,
              offsetY: lerp(18, 0, formulaIn),
            }
      }
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Binary Incrementer (+1) Intro                                      */
/* -------------------------------------------------------------------------- */

const Beat04BinaryIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const badgeIn = easeOutCubic(seg(lt, 1.8, 2.6));
  const numPulse = pulseFactor(seg(lt, 6.8, 9.2));

  const cellHighlights: Record<number, { color: string; intensity?: number; fillOpacity?: number }> = {};
  if (numPulse > 0.02) {
    for (const idx of [2, 3, 4, 5]) {
      cellHighlights[idx] = { color: CYAN, intensity: numPulse, fillOpacity: 0.22 };
    }
  }

  // Sweep highlight across all 5 rules
  let activeRow: number | null = null;
  let activeRowColor = AMBER;
  if (lt >= 3.2 && lt < 6.7) {
    const idx = Math.floor((lt - 3.2) / 0.7);
    if (idx >= 0 && idx < BINARY_INC_RULES.length) {
      activeRow = idx;
      activeRowColor = idx === 4 ? GREEN : AMBER;
    }
  }

  return (
    <AnatomyLayout
      headerTitle="Binary Incrementer (+1)"
      headerAccent={AMBER}
      headIndex={2}
      stateLabel="SCAN_R"
      stateColor={AMBER}
      cellHighlights={cellHighlights}
      activeState="SCAN_R"
      activeStateColor={AMBER}
      activeRow={activeRow}
      activeRowColor={activeRowColor}
      valBadge={{
        label: "1011₂ = 11",
        color: CYAN,
        opacity: badgeIn,
        offsetY: lerp(-16, 0, badgeIn),
        scale: 1 + numPulse * 0.06,
        glow: numPulse,
      }}
      bottomPill={{
        label: "Task: add 1  (1011₂  →  1100₂)",
        color: CYAN,
        opacity: badgeIn,
      }}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 5: Live Execution 1011₂ -> 1100₂ paced across ALL 25.7s               */
/* -------------------------------------------------------------------------- */

const Beat05LiveExecution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S02_B05.totalDuration;
  const fadeOut = 1 - seg(lt, dur - 0.45, dur);

  // Smooth head movement timeline across 25.7s narration
  let headIndex = 2;
  if (lt < 2.8) headIndex = 2;
  else if (lt < 3.5) headIndex = lerp(2, 3, easeInOutCubic(seg(lt, 2.8, 3.5)));
  else if (lt < 4.3) headIndex = 3;
  else if (lt < 5.0) headIndex = lerp(3, 4, easeInOutCubic(seg(lt, 4.3, 5.0)));
  else if (lt < 5.7) headIndex = 4;
  else if (lt < 6.4) headIndex = lerp(4, 5, easeInOutCubic(seg(lt, 5.7, 6.4)));
  else if (lt < 7.0) headIndex = 5;
  else if (lt < 7.6) headIndex = lerp(5, 6, easeInOutCubic(seg(lt, 7.0, 7.6)));
  else if (lt < 9.8) headIndex = 6;
  else if (lt < 10.7) headIndex = lerp(6, 5, easeInOutCubic(seg(lt, 9.8, 10.7)));
  else if (lt < 15.6) headIndex = 5;
  else if (lt < 16.5) headIndex = lerp(5, 4, easeInOutCubic(seg(lt, 15.6, 16.5)));
  else if (lt < 18.5) headIndex = 4;
  else if (lt < 19.5) headIndex = lerp(4, 3, easeInOutCubic(seg(lt, 18.5, 19.5)));
  else headIndex = 3;

  // Symbol writes
  const write5 = lt >= 14.2;
  const write4 = lt >= 17.2;
  const write3 = lt >= 22.7;

  const symbols = [
    "_",
    "_",
    "1",
    write3 ? "1" : "0",
    write4 ? "0" : "1",
    write5 ? "0" : "1",
    "_",
    "_",
  ];
  const symbolColors: Record<number, string> = {};
  if (write5) symbolColors[5] = write3 ? GREEN : AMBER;
  if (write4) symbolColors[4] = write3 ? GREEN : AMBER;
  if (write3) {
    symbolColors[2] = GREEN;
    symbolColors[3] = GREEN;
  }

  // State, active rule row, and status pill
  let stateLabel = "SCAN_R";
  let stateColor = AMBER;
  let activeRow: number | null = 1;
  let activeRowColor = AMBER;
  let statusMsg = "SCAN_R: read 1  →  move R";
  let statusColor = AMBER;

  if (lt >= 3.5 && lt < 5.0) {
    activeRow = 0;
    statusMsg = "SCAN_R: read 0  →  move R";
  } else if (lt >= 5.0 && lt < 7.6) {
    activeRow = 1;
    statusMsg = "SCAN_R: read 1  →  move R";
  } else if (lt >= 7.6 && lt < 11.3) {
    stateLabel = lt >= 11.0 ? "CARRY" : "SCAN_R";
    stateColor = lt >= 11.0 ? VIOLET : AMBER;
    activeRow = 2;
    activeRowColor = VIOLET;
    statusMsg = "Hit blank '_'  →  step L, enter CARRY";
    statusColor = VIOLET;
  } else if (lt >= 11.3 && lt < 22.6) {
    stateLabel = "CARRY";
    stateColor = VIOLET;
    activeRow = lt >= 21.0 ? 4 : 3;
    activeRowColor = lt >= 21.0 ? GREEN : AMBER;
    statusMsg = lt >= 21.0 ? "CARRY: encounter 0  →  flip to 1" : "CARRY: flip 1 → 0, move L";
    statusColor = lt >= 21.0 ? GREEN : AMBER;
  } else if (lt >= 22.6) {
    stateLabel = lt >= 23.8 ? "HALT" : "CARRY";
    stateColor = lt >= 23.8 ? GREEN : VIOLET;
    activeRow = 4;
    activeRowColor = GREEN;
    statusMsg = lt >= 23.8 ? "CARRY: flip 0 → 1, enter HALT ✓" : "CARRY: flip 0 → 1";
    statusColor = GREEN;
  }

  // Final result celebration
  const doneIn = easeOutCubic(seg(lt, 23.9, 24.6));
  const donePulse = pulseFactor(seg(lt, 24.4, 25.6));

  const cellHighlights: Record<number, { color: string; intensity?: number; fillOpacity?: number }> = {};
  if (doneIn > 0.02) {
    for (const idx of [2, 3, 4, 5]) {
      cellHighlights[idx] = { color: GREEN, intensity: doneIn, fillOpacity: 0.2 };
    }
  } else if (write5 && lt < 15.1) {
    cellHighlights[5] = { color: AMBER, intensity: 1 - seg(lt, 14.5, 15.1), fillOpacity: 0.22 };
  } else if (write4 && lt < 18.1) {
    cellHighlights[4] = { color: AMBER, intensity: 1 - seg(lt, 17.5, 18.1), fillOpacity: 0.22 };
  } else if (write3 && lt < 23.8) {
    cellHighlights[3] = { color: GREEN, intensity: 1 - seg(lt, 23.2, 23.8), fillOpacity: 0.26 };
  }

  const showDoneBadge = lt >= 23.9;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <AnatomyLayout
        headerTitle="Binary Incrementer (+1)"
        headerAccent={showDoneBadge ? GREEN : AMBER}
        symbols={symbols}
        symbolColors={symbolColors}
        headIndex={headIndex}
        stateLabel={stateLabel}
        stateColor={stateColor}
        cellHighlights={cellHighlights}
        activeState={stateLabel}
        activeStateColor={stateColor}
        graphPulse={showDoneBadge ? donePulse : 0}
        activeRow={activeRow}
        activeRowColor={activeRowColor}
        valBadge={{
          label: showDoneBadge ? "1100₂ = 12 ✓" : "1011₂ = 11",
          color: showDoneBadge ? GREEN : CYAN,
          opacity: 1,
          scale: showDoneBadge ? 1 + donePulse * 0.075 : 1,
          glow: showDoneBadge ? Math.max(0.35, donePulse) : 0,
        }}
        bottomPill={{
          label: statusMsg,
          color: statusColor,
          opacity: 1,
        }}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 6: Harder Problems Transition Teaser                                  */
/* -------------------------------------------------------------------------- */

const Beat06HarderProblems: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S02_B06.totalDuration;
  const fadeOut = 1 - seg(lt, dur - 0.5, dur);

  const hdrIn = easeOutCubic(seg(lt, 0, 0.65));

  const c1In = easeOutCubic(seg(lt, 7.4, 8.1));
  const c1P = pulseFactor(seg(lt, 8.0, 8.8));

  const c2In = easeOutCubic(seg(lt, 9.0, 9.7));
  const c2P = pulseFactor(seg(lt, 9.6, 10.4));

  const c3In = easeOutCubic(seg(lt, 11.0, 11.7));
  const c3P = pulseFactor(seg(lt, 11.6, 12.4));

  const nextIn = easeOutCubic(seg(lt, 16.0, 16.8));
  const nextPulse = pulseFactor(seg(lt, 17.0, 18.6));

  const cards = [
    {
      x: -3.77,
      title: "Sorting",
      color: CYAN,
      inP: c1In,
      pulse: c1P,
      icon: (
        <svg width={170} height={135} viewBox="0 0 170 135">
          {[42, 70, 94, 120].map((h, i) => (
            <rect
              key={i}
              x={22 + i * 35}
              y={128 - h}
              width={25}
              height={h}
              rx={5}
              fill={CYAN}
              fillOpacity={0.9}
            />
          ))}
        </svg>
      ),
    },
    {
      x: 0,
      title: "3D Graphics",
      color: VIOLET,
      inP: c2In,
      pulse: c2P,
      icon: (
        <svg width={170} height={135} viewBox="0 0 170 135">
          <polygon
            points="16,118 154,118 85,12"
            fill="none"
            stroke={VIOLET}
            strokeWidth={3.8}
          />
          <polygon
            points="85,118 119.5,65 50.5,65"
            fill="none"
            stroke={CYAN}
            strokeWidth={2.8}
          />
        </svg>
      ),
    },
    {
      x: 3.77,
      title: "Neural Nets",
      color: AMBER,
      inP: c3In,
      pulse: c3P,
      icon: (
        <svg width={170} height={135} viewBox="0 0 170 135">
          {[32, 102].map((y1) =>
            [24, 67, 110].map((y2) => (
              <line
                key={`${y1}-${y2}`}
                x1={32}
                y1={y1}
                x2={138}
                y2={y2}
                stroke={AMBER}
                strokeWidth={2.2}
                strokeOpacity={0.62}
              />
            )),
          )}
          {[32, 102].map((y) => (
            <circle key={`l${y}`} cx={32} cy={y} r={11} fill={AMBER} />
          ))}
          {[24, 67, 110].map((y) => (
            <circle key={`r${y}`} cx={138} cy={y} r={11} fill={AMBER} />
          ))}
        </svg>
      ),
    },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="What About Harder Problems?"
        subtitle="Do we need a radically different machine?"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={lerp(-22, 0, hdrIn)}
      />

      {cards.map((c) => (
        <CardBox
          key={c.title}
          x={c.x}
          y={0.25}
          width={3.35}
          height={2.15}
          borderColor={c.color}
          borderWidth={3.2}
          opacity={c.inP}
          offsetY={lerp(28, 0, c.inP)}
          scale={1 + c.pulse * 0.035}
          glow={c.pulse * 0.85}
        >
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "26px 20px 26px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              {c.icon}
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(20),
                fontWeight: 700,
                color: TEXT,
                whiteSpace: "nowrap",
              }}
            >
              {c.title}
            </div>
          </div>
        </CardBox>
      ))}

      <PillBadge
        label="Next:  Universal Software  →"
        color={VIOLET}
        fontSize={21}
        x={0}
        y={-1.85}
        opacity={nextIn}
        offsetY={lerp(24, 0, nextIn)}
        scale={1 + nextPulse * 0.065}
        glow={nextPulse}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 02 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene02TuringMachine: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S02_B01.localStartFrame} durationInFrames={BEATS.S02_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B01.audioSrc)} />
      <Beat01HumanComputer />
    </Sequence>
    <Sequence from={BEATS.S02_B02.localStartFrame} durationInFrames={BEATS.S02_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B02.audioSrc)} />
      <Beat02Anatomy />
    </Sequence>
    <Sequence from={BEATS.S02_B03.localStartFrame} durationInFrames={BEATS.S02_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B03.audioSrc)} />
      <Beat03RuleFormat />
    </Sequence>
    <Sequence from={BEATS.S02_B04.localStartFrame} durationInFrames={BEATS.S02_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B04.audioSrc)} />
      <Beat04BinaryIntro />
    </Sequence>
    <Sequence from={BEATS.S02_B05.localStartFrame} durationInFrames={BEATS.S02_B05.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B05.audioSrc)} />
      <Beat05LiveExecution />
    </Sequence>
    <Sequence from={BEATS.S02_B06.localStartFrame} durationInFrames={BEATS.S02_B06.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B06.audioSrc)} />
      <Beat06HarderProblems />
    </Sequence>
  </SceneBackdrop>
);
