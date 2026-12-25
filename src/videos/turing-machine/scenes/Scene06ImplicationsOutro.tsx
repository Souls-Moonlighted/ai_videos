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
import { WireLayer, WirePath } from "../components/LogicBox";
import { TuringTape } from "../components/TuringTape";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";
import {
  AMBER,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  MUTED,
  RED,
  SURFACE,
  TEXT,
  VIOLET,
  mfs,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";

/** Crisp vector padlock SVG icon (no emoji glyph dependency). */
const VectorPadlock: React.FC<{ color?: string; scale?: number; glow?: number }> = ({
  color = RED,
  scale = 1,
  glow = 0,
}) => (
  <svg
    width={68}
    height={74}
    viewBox="0 0 68 74"
    style={{
      display: "block",
      transform: `scale(${scale})`,
      filter:
        glow > 0.01 ? `drop-shadow(0 0 ${Math.round(18 * glow)}px ${withAlpha(color, 0.8 * glow)})` : undefined,
    }}
  >
    <path
      d="M 19 32 V 20 A 15 15 0 0 1 49 20 V 32"
      fill="none"
      stroke={color}
      strokeWidth={5.2}
      strokeLinecap="round"
    />
    <rect
      x={10}
      y={32}
      width={48}
      height={36}
      rx={8}
      fill={withAlpha(color, 0.22)}
      stroke={color}
      strokeWidth={4.2}
    />
    <circle cx={34} cy={46} r={3.6} fill={color} />
    <line x1={34} y1={48} x2={34} y2={58} stroke={color} strokeWidth={4.2} strokeLinecap="round" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* Beat 1: Rice's Theorem (S06_B01)                                           */
/* -------------------------------------------------------------------------- */
const RICE_CARDS = [
  {
    x: -3.95,
    title: "Perfect Compiler",
    desc: "Optimal code for\nevery program",
    color: CYAN,
    appearAt: 9.0,
    lockPulseAt: 10.2,
    outlineAt: 10.2,
  },
  {
    x: 0.0,
    title: "Perfect Antivirus",
    desc: "Catch all malware,\nzero false alarms",
    color: RED,
    appearAt: 12.8,
    lockPulseAt: 14.0,
    outlineAt: 14.0,
  },
  {
    x: 3.95,
    title: "Universal Bug Verifier",
    desc: "Prove arbitrary code\ncompletely bug-free",
    color: VIOLET,
    appearAt: 17.8,
    lockPulseAt: 19.0,
    outlineAt: 19.0,
  },
] as const;

const Beat01RicesTheorem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const total = BEATS.S06_B01.totalDuration;

  const fadeOut = 1 - easeInOutCubic(seg(lt, total - 0.55, total));
  const hdrOp = easeOutCubic(seg(lt, 0.0, 0.8));

  const rootOp = easeOutCubic(seg(lt, 1.0, 2.0));
  const rootScale = lerp(0.88, 1.0, easeOutBack(seg(lt, 1.0, 2.0)));

  const arrowRootDraw = easeInOutCubic(seg(lt, 2.4, 3.4));
  const riceOp = easeOutCubic(seg(lt, 2.8, 3.8));
  const riceScale = lerp(0.88, 1.0, easeOutBack(seg(lt, 2.8, 3.8)));
  const ricePulse = pulseFactor(seg(lt, 3.6, 5.0));

  const captionOp = easeOutCubic(seg(lt, 20.5, 21.6));

  const cardTopY = -1.42 + 2.05 / 2; // -0.395

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Real-World Implications"
        subtitle="Rice's Theorem (1953) — undecidability spreads everywhere"
        accent={RED}
        opacity={hdrOp}
        offsetY={lerp(-18, 0, hdrOp)}
      />

      {/* Uniform arrowheads cleanly behind cards & pills (zIndex: 1) */}
      <WireLayer zIndex={1}>
        {arrowRootDraw > 0.01 ? (
          <WirePath
            points={[
              [0, 1.38],
              [0, 0.82],
            ]}
            color={AMBER}
            strokeWidth={3.8}
            drawProgress={arrowRootDraw}
          />
        ) : null}
        {RICE_CARDS.map((card) => {
          const draw = easeInOutCubic(seg(lt, card.appearAt - 0.2, card.appearAt + 1.2));
          if (draw <= 0.01) return null;
          return (
            <WirePath
              key={card.title}
              points={[
                [0, 0.14],
                [card.x, cardTopY + 0.07],
              ]}
              color={MUTED}
              strokeWidth={3.4}
              drawProgress={draw}
            />
          );
        })}
      </WireLayer>

      {/* Top hierarchy badges (zIndex: 3, opaque so lines never bleed inside) */}
      <PillBadge
        label="Halting Problem"
        color={RED}
        fontSize={21}
        x={0}
        y={1.72}
        opaque
        opacity={rootOp}
        scale={rootScale}
        style={{ zIndex: 3 }}
      />
      <PillBadge
        label="Rice's Theorem (1953)"
        color={AMBER}
        fontSize={21}
        x={0}
        y={0.45}
        opaque
        opacity={riceOp}
        scale={riceScale + 0.07 * ricePulse}
        glow={ricePulse}
        style={{ zIndex: 3 }}
      />

      {/* Three implication cards (zIndex: 2, solid SURFACE fill masks arrow tips) */}
      {RICE_CARDS.map((card) => {
        const op = easeOutCubic(seg(lt, card.appearAt, card.appearAt + 1.2));
        const offY = lerp(24, 0, op);
        const lockPulse = pulseFactor(seg(lt, card.lockPulseAt, card.lockPulseAt + 1.5));
        const outlinePulse = pulseFactor(seg(lt, card.outlineAt, card.outlineAt + 1.6));

        return (
          <CardBox
            key={card.title}
            x={card.x}
            y={-1.42}
            width={3.55}
            height={2.05}
            borderColor={card.color}
            borderWidth={outlinePulse > 0.01 ? 3.2 + 2.4 * outlinePulse : 3.0}
            borderRadius={26}
            fillColor={SURFACE}
            fillOpacity={1.0}
            opacity={op}
            offsetY={offY}
            glow={outlinePulse * 0.85}
            style={{
              zIndex: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              // Outline-only highlight — never a solid fill wash over text
              boxShadow:
                outlinePulse > 0.01
                  ? `0 0 ${Math.round(36 * outlinePulse)}px ${withAlpha(card.color, 0.72 * outlinePulse)}, inset 0 0 ${Math.round(16 * outlinePulse)}px ${withAlpha(card.color, 0.14 * outlinePulse)}`
                  : "0 12px 28px rgba(0,0,0,0.36)",
            }}
          >
            <VectorPadlock color={RED} scale={0.9 + 0.2 * lockPulse} glow={lockPulse} />
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(18),
                fontWeight: 700,
                color: TEXT,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {card.title}
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(14.5),
                color: MUTED,
                textAlign: "center",
                lineHeight: 1.28,
                whiteSpace: "pre-line",
              }}
            >
              {card.desc}
            </div>
          </CardBox>
        );
      })}

      <PositionedText
        x={0}
        y={-3.02}
        fontSize={17.5}
        color={MUTED}
        opacity={captionOp}
        offsetY={lerp(12, 0, captionOp)}
      >
        No general algorithm can decide non-trivial semantic properties of arbitrary code
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Busy Beaver Function (S06_B02)                                     */
/* -------------------------------------------------------------------------- */
const BB_BASE_Y = -1.94;
const BB_BARS = [
  { x: -4.45, h: 0.2, color: CYAN, name: "BB(1)", val: "1", note: "", startAt: 5.6 },
  { x: -2.68, h: 0.44, color: CYAN, name: "BB(2)", val: "6", note: "", startAt: 7.0 },
  { x: -0.91, h: 0.72, color: CYAN, name: "BB(3)", val: "21", note: "", startAt: 8.4 },
  { x: 0.86, h: 1.08, color: VIOLET, name: "BB(4)", val: "107", note: "", startAt: 9.8 },
  {
    x: 2.63,
    h: 2.08,
    color: AMBER,
    name: "BB(5)",
    val: "47,176,870",
    note: "Proved 2024",
    startAt: 12.0,
  },
] as const;

const Beat02BusyBeaver: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const total = BEATS.S06_B02.totalDuration;

  const fadeIn = easeOutCubic(seg(lt, 0.0, 0.5));
  const fadeOut = 1 - easeInOutCubic(seg(lt, total - 0.6, total));
  const groupOp = fadeIn * fadeOut;

  const hdrOp = easeOutCubic(seg(lt, 0.0, 0.8));
  const baselineDraw = easeInOutCubic(seg(lt, 4.6, 5.6));

  const bb5Pulse = pulseFactor(seg(lt, 13.6, 15.6));
  const bb5BadgeOp = easeOutCubic(seg(lt, 18.2, 19.2));
  const bb5BadgePulse = pulseFactor(seg(lt, 19.0, 20.4));

  const bb6X = 4.48;
  const bb6BoxOp = easeOutCubic(seg(lt, 20.7, 21.6));
  const bb6BoxH = 2.85 * easeOutCubic(seg(lt, 20.7, 21.8));
  const bb6ArrowDraw = easeInOutCubic(seg(lt, 21.6, 23.0));
  const bb6ValOp = easeOutCubic(seg(lt, 22.2, 23.2));
  const bb6Pulse = pulseFactor(seg(lt, 23.2, 25.0));

  const captionOp = easeOutCubic(seg(lt, 22.8, 23.8));

  const barWPx = ms(0.98);
  const baseYPx = my(BB_BASE_Y);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: groupOp }}>
      <SectionHeader
        title="The Busy Beaver Function"
        subtitle="Longest runtime of any halting n-state Turing machine"
        accent={AMBER}
        opacity={hdrOp}
        offsetY={lerp(-18, 0, hdrOp)}
      />

      {/* Baseline */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <line
          x1={mx(-5.55)}
          y1={baseYPx}
          x2={lerp(mx(-5.55), mx(5.55), baselineDraw)}
          y2={baseYPx}
          stroke={BORDER}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </svg>

      {/* Bars BB(1) – BB(5) */}
      {BB_BARS.map((bar) => {
        const grow = easeOutCubic(seg(lt, bar.startAt, bar.startAt + 1.1));
        const curH = bar.h * grow;
        const valOp = easeOutCubic(seg(lt, bar.startAt + 0.35, bar.startAt + 1.1));
        const isBB5 = bar.name === "BB(5)";
        const glow = isBB5 ? bb5Pulse : 0;

        return (
          <React.Fragment key={bar.name}>
            {/* Bar anchored cleanly to baseline */}
            {grow > 0.01 ? (
              <div
                style={{
                  position: "absolute",
                  left: mx(bar.x) - barWPx / 2,
                  top: baseYPx - ms(curH),
                  width: barWPx,
                  height: ms(curH),
                  backgroundColor: withAlpha(bar.color, 0.82),
                  border: `2.8px solid ${bar.color}`,
                  boxSizing: "border-box",
                  borderRadius: "6px 6px 0 0",
                  boxShadow:
                    glow > 0.01
                      ? `0 0 ${Math.round(32 * glow)}px ${withAlpha(bar.color, 0.65 * glow)}`
                      : undefined,
                }}
              />
            ) : null}

            <PositionedText
              x={bar.x}
              y={BB_BASE_Y - 0.34}
              fontSize={18}
              mono
              weight={700}
              color={TEXT}
              opacity={valOp}
            >
              {bar.name}
            </PositionedText>

            <PositionedText
              x={bar.x}
              y={BB_BASE_Y + bar.h + 0.25}
              fontSize={16}
              mono
              weight={700}
              color={bar.color}
              opacity={valOp}
              offsetY={lerp(10, 0, valOp)}
            >
              {bar.val}
            </PositionedText>

            {bar.note ? (
              <PillBadge
                label={bar.note}
                color={AMBER}
                fontSize={13.5}
                x={bar.x}
                y={BB_BASE_Y + bar.h + 0.72}
                opacity={bb5BadgeOp}
                offsetY={lerp(12, 0, bb5BadgeOp)}
                scale={1 + 0.1 * bb5BadgePulse}
                glow={0.35 * bb5BadgeOp + 0.6 * bb5BadgePulse}
              />
            ) : null}
          </React.Fragment>
        );
      })}

      {/* BB(6) bursting upward with generous headroom below section header (rule is at y ≈ +2.94) */}
      {bb6BoxOp > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: mx(bb6X) - barWPx / 2,
            top: baseYPx - ms(bb6BoxH),
            width: barWPx,
            height: ms(bb6BoxH),
            borderRadius: "8px 8px 0 0",
            backgroundColor: withAlpha(RED, 0.2),
            border: `3.2px solid ${RED}`,
            boxSizing: "border-box",
            opacity: bb6BoxOp,
          }}
        />
      ) : null}

      <WireLayer zIndex={3}>
        {bb6ArrowDraw > 0.01 ? (
          <WirePath
            points={[
              [bb6X, BB_BASE_Y + 0.16],
              [bb6X, BB_BASE_Y + 3.55],
            ]}
            color={RED}
            strokeWidth={7.5}
            drawProgress={bb6ArrowDraw}
            opacity={1}
          />
        ) : null}
      </WireLayer>

      <PositionedText
        x={bb6X}
        y={BB_BASE_Y - 0.34}
        fontSize={18}
        mono
        weight={700}
        color={RED}
        opacity={bb6BoxOp}
      >
        BB(6)
      </PositionedText>

      <PositionedText
        x={bb6X}
        y={BB_BASE_Y + 3.92}
        fontSize={19}
        weight={700}
        color={bb6Pulse > 0.35 ? AMBER : RED}
        opacity={bb6ValOp}
        offsetY={lerp(14, 0, bb6ValOp)}
        scale={1 + 0.1 * bb6Pulse}
        style={{
          textShadow:
            bb6Pulse > 0.01 ? `0 0 ${Math.round(24 * bb6Pulse)}px ${withAlpha(RED, 0.65 * bb6Pulse)}` : undefined,
        }}
      >
        {"> 10↑↑15 ?"}
      </PositionedText>

      <PositionedText
        x={0}
        y={-2.96}
        fontSize={17.5}
        color={MUTED}
        opacity={captionOp}
        offsetY={lerp(12, 0, captionOp)}
      >
        Illustrative log-like scale &nbsp;•&nbsp; Outgrows every computable function
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Outro — Calm Turing Tape + End Card (S06_B03)                      */
/* -------------------------------------------------------------------------- */
const OUTRO_BASE_TAPE = ["_", "0", "1", "0", "1", "1", "0", "1", "_"];

const Beat03Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  // Phase 1: Theorem + Gödel quote + meditative tape (0s .. 24.5s)
  const mainFadeOut = 1 - easeInOutCubic(seg(lt, 23.6, 24.5));
  const theoremOp = easeOutCubic(seg(lt, 14.0, 15.2));
  const ruleDraw = easeInOutCubic(seg(lt, 14.8, 16.0));
  const echoOp = easeOutCubic(seg(lt, 5.8, 6.8));
  const echoPulse = Math.min(
    1,
    pulseFactor(seg(lt, 6.8, 8.8)) + pulseFactor(seg(lt, 21.6, 23.4)) * 0.9,
  );
  const tapeOp = easeOutCubic(seg(lt, 2.0, 3.2));
  const tapeOffY = lerp(24, 0, tapeOp);
  const theoremPulse = Math.min(
    1,
    pulseFactor(seg(lt, 15.2, 17.0)) + pulseFactor(seg(lt, 18.2, 20.2)) * 0.85,
  );

  // Meditative head trajectory & symbol writes (8.0s .. 21.5s)
  const symbols = [...OUTRO_BASE_TAPE];
  const symbolColors: Record<number, string> = {};
  let headIndex = 2;

  if (lt >= 8.0) {
    if (lt < 9.2) headIndex = lerp(2, 3, easeInOutCubic(seg(lt, 8.0, 9.2)));
    else if (lt < 10.6) headIndex = lerp(3, 4, easeInOutCubic(seg(lt, 9.2, 10.6)));
    else if (lt < 14.8) headIndex = 4;
    else if (lt < 16.0) headIndex = lerp(4, 5, easeInOutCubic(seg(lt, 14.8, 16.0)));
    else if (lt < 17.6) headIndex = 5;
    else if (lt < 18.8) headIndex = lerp(5, 6, easeInOutCubic(seg(lt, 17.6, 18.8)));
    else if (lt < 20.0) headIndex = lerp(6, 5, easeInOutCubic(seg(lt, 18.8, 20.0)));
    else if (lt < 21.2) headIndex = lerp(5, 4, easeInOutCubic(seg(lt, 20.0, 21.2)));
    else headIndex = 4;
  }

  if (lt >= 14.8) {
    symbols[4] = "1";
    symbolColors[4] = CYAN;
  }
  if (lt >= 17.6) {
    symbols[5] = "0";
    symbolColors[5] = VIOLET;
  }
  if (lt >= 20.4) {
    symbols[5] = "1";
    symbolColors[5] = AMBER;
  }

  const writePulse =
    seg(lt, 14.8, 15.4) > 0 && seg(lt, 14.8, 15.4) < 1
      ? { idx: 4, color: CYAN, k: pulseFactor(seg(lt, 14.8, 15.4)) }
      : seg(lt, 17.6, 18.2) > 0 && seg(lt, 17.6, 18.2) < 1
        ? { idx: 5, color: VIOLET, k: pulseFactor(seg(lt, 17.6, 18.2)) }
        : seg(lt, 20.4, 21.0) > 0 && seg(lt, 20.4, 21.0) < 1
          ? { idx: 5, color: AMBER, k: pulseFactor(seg(lt, 20.4, 21.0)) }
          : null;

  const cellHighlights: Record<number, { color: string; intensity?: number; fillOpacity?: number }> = {};
  if (writePulse) {
    cellHighlights[writePulse.idx] = {
      color: writePulse.color,
      intensity: writePulse.k,
      fillOpacity: 0.25,
    };
  }

  // Phase 2: Clean closing end card (24.4s .. end, holding calmly through 2.0s pause)
  const cardOp = easeOutCubic(seg(lt, 24.4, 25.3));
  const cardOffY = lerp(16, 0, cardOp);
  const outroLineDraw = easeInOutCubic(seg(lt, 24.7, 25.5));
  const outroSubOp = easeOutCubic(seg(lt, 24.9, 25.7));
  const outroGlow = pulseFactor(seg(lt, 25.5, 26.5));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {mainFadeOut > 0.01 ? (
        <div style={{ position: "absolute", inset: 0, opacity: mainFadeOut }}>
          {/* Centered closing theorem */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: my(0.85),
              transform: "translateY(-50%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 40,
              opacity: theoremOp,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: mfs(34),
                fontWeight: 700,
                color: VIOLET,
                transform: `scale(${1 + 0.06 * theoremPulse})`,
                display: "inline-block",
              }}
            >
              Code = Data
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(44),
                fontWeight: 700,
                color: AMBER,
                lineHeight: 1,
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              →
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(32),
                fontWeight: 700,
                color: CYAN,
                transform: `scale(${1 + 0.04 * theoremPulse})`,
                display: "inline-block",
              }}
            >
              Universality &amp; Undecidability
            </span>
          </div>

          {/* Amber rule */}
          <div
            style={{
              position: "absolute",
              left: mx(0),
              top: my(0.32),
              transform: "translate(-50%, -50%)",
              width: ms(8.8) * ruleDraw,
              height: 3.4,
              borderRadius: 2,
              backgroundColor: AMBER,
              opacity: ruleDraw > 0.01 ? 0.9 : 0,
            }}
          />

          <PositionedText
            x={0}
            y={-0.25}
            fontSize={20}
            color={echoPulse > 0.2 ? TEXT : MUTED}
            opacity={echoOp}
            offsetY={lerp(12, 0, echoOp)}
            scale={1 + 0.025 * echoPulse}
          >
            Echoing Kurt Gödel (1931): computation can never fully know itself.
          </PositionedText>

          {/* Calm minimalist TuringTape */}
          <TuringTape
            symbols={symbols}
            x={0}
            y={-1.78}
            headIndex={headIndex}
            cellSize={0.66}
            stateLabel="U"
            stateColor={AMBER}
            showHead
            cellHighlights={cellHighlights}
            symbolColors={symbolColors}
            opacity={tapeOp}
            offsetY={tapeOffY}
          />
        </div>
      ) : null}

      {/* Final End Card */}
      {cardOp > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            opacity: cardOp,
            transform: `translateY(${cardOffY}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: mfs(44),
              fontWeight: 700,
              color: TEXT,
              letterSpacing: "0.08em",
            }}
          >
            THE TURING MACHINE
          </div>
          <div
            style={{
              width: ms(5.2) * clamp01(outroLineDraw),
              height: 4,
              borderRadius: 2,
              backgroundColor: AMBER,
              boxShadow:
                outroGlow > 0.01
                  ? `0 0 ${Math.round(28 * outroGlow)}px ${withAlpha(AMBER, 0.75 * outroGlow)}`
                  : `0 0 12px ${withAlpha(AMBER, 0.35)}`,
            }}
          />
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: mfs(20),
              color: CYAN,
              opacity: outroSubOp,
              letterSpacing: "0.03em",
            }}
          >
            1936 · Foundations of Computation
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const Scene06ImplicationsOutro: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S06_B01.localStartFrame} durationInFrames={BEATS.S06_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S06_B01.audioSrc)} />
      <Beat01RicesTheorem />
    </Sequence>
    <Sequence from={BEATS.S06_B02.localStartFrame} durationInFrames={BEATS.S06_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S06_B02.audioSrc)} />
      <Beat02BusyBeaver />
    </Sequence>
    <Sequence from={BEATS.S06_B03.localStartFrame} durationInFrames={BEATS.S06_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S06_B03.audioSrc)} />
      <Beat03Outro />
    </Sequence>
  </SceneBackdrop>
);
