import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  lerp,
  seg,
} from "../../../shared/easing";
import {
  MachineBox,
  WireLayer,
  WirePath,
  getMachinePortIn,
  getMachinePortOut,
} from "../components/LogicBox";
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
  GREEN,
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

// Shared geometry for Paradox wrapper used across Beats 4–8 (zero jump cuts)
const H_BOX_SPEC = {
  x: -0.35,
  y: -0.25,
  width: 3.0,
  height: 1.95,
  inputs: ["P", "I"] as const,
  outputs: [
    { name: "HALTS", color: GREEN },
    { name: "LOOPS", color: RED },
  ] as const,
};

const PARADOX_FRAME = { x: 0.85, y: -0.25, width: 9.1, height: 3.95 };
const FRAME_PORT_POS: readonly [number, number] = [-3.7, -0.25];
const SPLIT_PT: readonly [number, number] = [-2.75, -0.25];
const P_PORT = getMachinePortIn(H_BOX_SPEC, "P");
const I_PORT = getMachinePortIn(H_BOX_SPEC, "I");
const H_HALTS_PORT = getMachinePortOut(H_BOX_SPEC, "HALTS");
const H_LOOPS_PORT = getMachinePortOut(H_BOX_SPEC, "LOOPS");

const LOOP_BOX = { x: 3.72, y: 0.72, width: 2.35, height: 1.12 };
const HALT_BOX = { x: 3.72, y: -1.22, width: 2.35, height: 1.12 };
const ELBOW_X = 1.86;

const WIRE_ENTRY: readonly (readonly [number, number])[] = [[-4.72, -0.25], SPLIT_PT];
const WIRE_ENTRY_SELF: readonly (readonly [number, number])[] = [[-4.92, -0.25], SPLIT_PT];
const WIRE_TO_P: readonly (readonly [number, number])[] = [
  SPLIT_PT,
  [SPLIT_PT[0], P_PORT[1]],
  P_PORT,
];
const WIRE_TO_I: readonly (readonly [number, number])[] = [
  SPLIT_PT,
  [SPLIT_PT[0], I_PORT[1]],
  I_PORT,
];
const WIRE_HALTS: readonly (readonly [number, number])[] = [
  H_HALTS_PORT,
  [ELBOW_X, H_HALTS_PORT[1]],
  [ELBOW_X, LOOP_BOX.y],
  [LOOP_BOX.x - LOOP_BOX.width / 2, LOOP_BOX.y],
];
const WIRE_LOOPS: readonly (readonly [number, number])[] = [
  H_LOOPS_PORT,
  [ELBOW_X, H_LOOPS_PORT[1]],
  [ELBOW_X, HALT_BOX.y],
  [HALT_BOX.x - HALT_BOX.width / 2, HALT_BOX.y],
];

/** Active port dot glow overlay placed cleanly on MachineBox port positions. */
const PortGlowDot: React.FC<{
  pos: readonly [number, number];
  color: string;
  intensity: number;
  sizePx?: number;
}> = ({ pos, color, intensity, sizePx = 22 }) => {
  if (intensity <= 0.01) return null;
  const s = 1 + 0.45 * intensity;
  return (
    <div
      style={{
        position: "absolute",
        left: mx(pos[0]),
        top: my(pos[1]),
        width: sizePx,
        height: sizePx,
        borderRadius: "50%",
        backgroundColor: color,
        transform: `translate(-50%, -50%) scale(${s})`,
        opacity: Math.min(1, 0.35 + 0.65 * intensity),
        boxShadow: `0 0 ${Math.round(28 * intensity)}px ${withAlpha(color, 0.85 * intensity)}`,
        zIndex: 8,
        pointerEvents: "none",
      }}
    />
  );
};

interface ParadoxDiagramProps {
  opacity?: number;
  hOpacity?: number;
  frameOpacity?: number;
  frameDraw?: number;
  frameGlow?: number;
  labelText?: string;
  labelX?: number;
  labelBorderWidth?: number;
  labelGlow?: number;
  labelOpacity?: number;
  inBadgeLabel?: string;
  inBadgeColor?: string;
  inBadgeX?: number;
  inBadgeOpacity?: number;
  wireEntryDraw?: number;
  wireEntryPoints?: readonly (readonly [number, number])[];
  wireEntryPulse?: number | null;
  wireEntryPulseColor?: string;
  frameDotOpacity?: number;
  splitterDotOpacity?: number;
  wireToPDraw?: number;
  wireToIDraw?: number;
  wireSplitPulse?: number | null;
  wireSplitPulseColor?: string;
  hGlow?: number;
  hGlowColor?: string;
  inPortPulse?: number;
  outHaltsGlow?: number;
  outLoopsGlow?: number;
  showOutputs?: boolean;
  wireHaltsDraw?: number;
  wireHaltsPulse?: number | null;
  wireHaltsPulseColor?: string;
  loopBoxOpacity?: number;
  loopBoxOffsetX?: number;
  loopBoxScale?: number;
  loopBoxGlow?: number;
  loopBoxTint?: number;
  wireLoopsDraw?: number;
  wireLoopsPulse?: number | null;
  wireLoopsPulseColor?: string;
  haltBoxOpacity?: number;
  haltBoxOffsetX?: number;
  haltBoxScale?: number;
  haltBoxGlow?: number;
  haltBoxTint?: number;
  children?: React.ReactNode;
}

/** Shared Paradox(P) / Paradox(Paradox) diagram ensuring pixel-identical continuity across B04–B08. */
const ParadoxDiagram: React.FC<ParadoxDiagramProps> = ({
  opacity = 1,
  hOpacity = 1,
  frameOpacity = 1,
  frameDraw = 1,
  frameGlow = 0,
  labelText = "Paradox(P)",
  labelX = -1.95,
  labelBorderWidth = 2.6,
  labelGlow = 0,
  labelOpacity = 1,
  inBadgeLabel = "P",
  inBadgeColor = CYAN,
  inBadgeX = -5.05,
  inBadgeOpacity = 1,
  wireEntryDraw = 1,
  wireEntryPoints = WIRE_ENTRY,
  wireEntryPulse = null,
  wireEntryPulseColor = AMBER,
  frameDotOpacity = 1,
  splitterDotOpacity = 1,
  wireToPDraw = 1,
  wireToIDraw = 1,
  wireSplitPulse = null,
  wireSplitPulseColor = AMBER,
  hGlow = 0,
  hGlowColor = CYAN,
  inPortPulse = 0,
  outHaltsGlow = 0,
  outLoopsGlow = 0,
  showOutputs = false,
  wireHaltsDraw = 1,
  wireHaltsPulse = null,
  wireHaltsPulseColor = GREEN,
  loopBoxOpacity = 1,
  loopBoxOffsetX = 0,
  loopBoxScale = 1,
  loopBoxGlow = 0,
  loopBoxTint = 0,
  wireLoopsDraw = 1,
  wireLoopsPulse = null,
  wireLoopsPulseColor = RED,
  haltBoxOpacity = 1,
  haltBoxOffsetX = 0,
  haltBoxScale = 1,
  haltBoxGlow = 0,
  haltBoxTint = 0,
  children,
}) => {
  const frameLeftPx = mx(PARADOX_FRAME.x - PARADOX_FRAME.width / 2);
  const frameTopPx = my(PARADOX_FRAME.y + PARADOX_FRAME.height / 2);
  const frameWPx = ms(PARADOX_FRAME.width);
  const frameHPx = ms(PARADOX_FRAME.height);
  const framePerimeter = 2 * (frameWPx + frameHPx);

  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      {/* Outer Paradox frame rendered in SVG for smooth border draw-in */}
      {frameOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            pointerEvents: "none",
            zIndex: 1,
          }}
        >
          <rect
            x={frameLeftPx}
            y={frameTopPx}
            width={frameWPx}
            height={frameHPx}
            rx={38}
            ry={38}
            fill={withAlpha("#1A152B", 0.42 * frameOpacity * Math.min(1, frameDraw * 1.4))}
            stroke={VIOLET}
            strokeWidth={4.2}
            strokeDasharray={
              frameDraw < 0.999
                ? `${(framePerimeter * frameDraw).toFixed(1)} ${framePerimeter.toFixed(1)}`
                : undefined
            }
            opacity={frameOpacity}
            style={{
              filter:
                frameGlow > 0.01
                  ? `drop-shadow(0 0 ${Math.round(24 * frameGlow)}px ${withAlpha(VIOLET, 0.75 * frameGlow)})`
                  : undefined,
            }}
          />
        </svg>
      ) : null}

      {/* Wires behind cards & badges */}
      <WireLayer zIndex={2}>
        {wireEntryDraw > 0.01 ? (
          <WirePath
            points={wireEntryPoints}
            color={CYAN}
            strokeWidth={4.2}
            addTip={false}
            drawProgress={wireEntryDraw}
            pulseProgress={wireEntryPulse}
            pulseColor={wireEntryPulseColor}
            pulseWidth={9}
            pulseLength={0.34}
          />
        ) : null}
        {wireToPDraw > 0.01 ? (
          <WirePath
            points={WIRE_TO_P}
            color={CYAN}
            strokeWidth={4.0}
            drawProgress={wireToPDraw}
            pulseProgress={wireSplitPulse}
            pulseColor={wireSplitPulseColor}
            pulseWidth={8.5}
            pulseLength={0.36}
          />
        ) : null}
        {wireToIDraw > 0.01 ? (
          <WirePath
            points={WIRE_TO_I}
            color={CYAN}
            strokeWidth={4.0}
            drawProgress={wireToIDraw}
            pulseProgress={wireSplitPulse}
            pulseColor={wireSplitPulseColor}
            pulseWidth={8.5}
            pulseLength={0.36}
          />
        ) : null}
        {showOutputs && wireHaltsDraw > 0.01 ? (
          <WirePath
            points={WIRE_HALTS}
            color={GREEN}
            strokeWidth={4.2}
            drawProgress={wireHaltsDraw}
            pulseProgress={wireHaltsPulse}
            pulseColor={wireHaltsPulseColor}
            pulseWidth={9}
            pulseLength={0.32}
          />
        ) : null}
        {showOutputs && wireLoopsDraw > 0.01 ? (
          <WirePath
            points={WIRE_LOOPS}
            color={RED}
            strokeWidth={4.2}
            drawProgress={wireLoopsDraw}
            pulseProgress={wireLoopsPulse}
            pulseColor={wireLoopsPulseColor}
            pulseWidth={9}
            pulseLength={0.32}
          />
        ) : null}
      </WireLayer>

      {/* Frame port dot & Y-splitter dot */}
      {frameDotOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: mx(FRAME_PORT_POS[0]),
            top: my(FRAME_PORT_POS[1]),
            width: 22,
            height: 22,
            borderRadius: "50%",
            backgroundColor: VIOLET,
            border: `2px solid ${BG_DARK_RING}`,
            transform: "translate(-50%, -50%)",
            opacity: frameDotOpacity,
            zIndex: 5,
            boxShadow: `0 0 14px ${withAlpha(VIOLET, 0.55)}`,
          }}
        />
      ) : null}
      {splitterDotOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: mx(SPLIT_PT[0]),
            top: my(SPLIT_PT[1]),
            width: 24,
            height: 24,
            borderRadius: "50%",
            backgroundColor: AMBER,
            transform: "translate(-50%, -50%)",
            opacity: splitterDotOpacity,
            zIndex: 5,
            boxShadow: `0 0 18px ${withAlpha(AMBER, 0.6)}`,
          }}
        />
      ) : null}

      {/* Inner H(P, I) machine card */}
      <MachineBox
        title="H(P, I)"
        subtitle="Halting Decider"
        x={H_BOX_SPEC.x}
        y={H_BOX_SPEC.y}
        width={H_BOX_SPEC.width}
        height={H_BOX_SPEC.height}
        accent={CYAN}
        inputs={H_BOX_SPEC.inputs}
        outputs={H_BOX_SPEC.outputs}
        opacity={hOpacity}
        glow={hGlow}
        style={{
          zIndex: 3,
          boxShadow:
            hGlow > 0.01
              ? `0 0 ${Math.round(36 * hGlow)}px ${withAlpha(hGlowColor, 0.55 * hGlow)}`
              : "0 12px 28px rgba(0, 0, 0, 0.35)",
        }}
      />

      {/* Port glows on H */}
      <PortGlowDot pos={P_PORT} color={AMBER} intensity={inPortPulse} />
      <PortGlowDot pos={I_PORT} color={AMBER} intensity={inPortPulse} />
      <PortGlowDot pos={H_HALTS_PORT} color={GREEN} intensity={outHaltsGlow} />
      <PortGlowDot pos={H_LOOPS_PORT} color={RED} intensity={outLoopsGlow} />

      {/* Top-left opaque Paradox label straddling frame top edge */}
      {labelOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: mx(labelX),
            top: my(1.725),
            transform: "translate(-50%, -50%)",
            padding: "10px 28px",
            borderRadius: 24,
            backgroundColor: SURFACE,
            border: `${labelBorderWidth * 1.3}px solid ${VIOLET}`,
            fontFamily: FONT_MONO,
            fontSize: mfs(17.5),
            fontWeight: 700,
            color: VIOLET,
            whiteSpace: "nowrap",
            opacity: labelOpacity,
            zIndex: 6,
            boxShadow:
              labelGlow > 0.01
                ? `0 0 ${Math.round(28 * labelGlow)}px ${withAlpha(VIOLET, 0.72 * labelGlow)}`
                : "0 6px 18px rgba(0,0,0,0.45)",
          }}
        >
          {labelText}
        </div>
      ) : null}

      {/* External input pill (P or Paradox) */}
      {inBadgeOpacity > 0.01 ? (
        <PillBadge
          label={inBadgeLabel}
          color={inBadgeColor}
          fontSize={inBadgeLabel.length > 2 ? 16 : 20}
          x={inBadgeX}
          y={-0.25}
          opaque
          opacity={inBadgeOpacity}
          style={{ zIndex: 6 }}
        />
      ) : null}

      {/* Inverted output boxes inside Paradox */}
      {showOutputs ? (
        <>
          <div
            style={{
              position: "absolute",
              left: mx(LOOP_BOX.x) + loopBoxOffsetX,
              top: my(LOOP_BOX.y),
              transform: `translate(-50%, -50%) scale(${loopBoxScale})`,
              width: ms(LOOP_BOX.width),
              height: ms(LOOP_BOX.height),
              borderRadius: 24,
              backgroundColor:
                loopBoxTint > 0.01
                  ? `color-mix(in srgb, ${RED} ${Math.round(loopBoxTint * 28)}%, ${SURFACE})`
                  : SURFACE,
              border: `3.4px solid ${RED}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: loopBoxOpacity,
              zIndex: 4,
              boxShadow:
                loopBoxGlow > 0.01
                  ? `0 0 ${Math.round(38 * loopBoxGlow)}px ${withAlpha(RED, 0.65 * loopBoxGlow)}`
                  : "0 10px 24px rgba(0,0,0,0.35)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: mfs(16),
                fontWeight: 600,
                color: RED,
                lineHeight: 1.32,
                whiteSpace: "pre",
              }}
            >
              {"while True:\n    pass"}
            </div>
          </div>
          <PositionedText
            x={LOOP_BOX.x}
            y={LOOP_BOX.y - LOOP_BOX.height / 2 - 0.22}
            fontSize={13.5}
            color={RED}
            weight={600}
            opacity={loopBoxOpacity}
            style={{ zIndex: 4 }}
          >
            runs forever
          </PositionedText>

          <div
            style={{
              position: "absolute",
              left: mx(HALT_BOX.x) + haltBoxOffsetX,
              top: my(HALT_BOX.y),
              transform: `translate(-50%, -50%) scale(${haltBoxScale})`,
              width: ms(HALT_BOX.width),
              height: ms(HALT_BOX.height),
              borderRadius: 24,
              backgroundColor:
                haltBoxTint > 0.01
                  ? `color-mix(in srgb, ${GREEN} ${Math.round(haltBoxTint * 28)}%, ${SURFACE})`
                  : SURFACE,
              border: `3.4px solid ${GREEN}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: haltBoxOpacity,
              zIndex: 4,
              boxShadow:
                haltBoxGlow > 0.01
                  ? `0 0 ${Math.round(38 * haltBoxGlow)}px ${withAlpha(GREEN, 0.65 * haltBoxGlow)}`
                  : "0 10px 24px rgba(0,0,0,0.35)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: mfs(18),
                fontWeight: 700,
                color: GREEN,
                whiteSpace: "nowrap",
              }}
            >
              STOP / HALT
            </div>
          </div>
          <PositionedText
            x={HALT_BOX.x}
            y={HALT_BOX.y + HALT_BOX.height / 2 + 0.22}
            fontSize={13.5}
            color={GREEN}
            weight={600}
            opacity={haltBoxOpacity}
            style={{ zIndex: 4 }}
          >
            halts immediately
          </PositionedText>
        </>
      ) : null}

      {children}
    </div>
  );
};

const BG_DARK_RING = "#0D1117";

/* -------------------------------------------------------------------------- */
/* Beat 1: Intro Halting Decider (S05_B01)                                    */
/* -------------------------------------------------------------------------- */
const Beat01IntroHaltingDecider: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const total = BEATS.S05_B01.totalDuration;

  const fadeOut = 1 - easeInOutCubic(seg(lt, total - 0.5, total));
  const hdrOp = easeOutCubic(seg(lt, 0.0, 0.8)) * fadeOut;
  const hdrOffY = lerp(-20, 0, easeOutCubic(seg(lt, 0.0, 0.8)));

  const codeOp = easeOutCubic(seg(lt, 1.4, 2.2));
  const codeText = "while n > 0:\n    n += 1";
  const charCount = Math.round(lerp(0, codeText.length, seg(lt, 2.0, 4.2)));
  const typedCode = codeText.slice(0, charCount);

  const codePulse = pulseFactor(seg(lt, 5.0, 6.2));
  const spinnerOp = easeOutCubic(seg(lt, 5.2, 6.0));
  const spinnerAngleDeg = Math.max(0, lt - 5.2) * 260;

  const deciderOp = easeOutCubic(seg(lt, 10.8, 11.8));
  const deciderOffX = lerp(34, 0, easeOutCubic(seg(lt, 10.8, 11.8)));

  const wireDraw = easeInOutCubic(seg(lt, 15.3, 16.4));
  const wirePulse1 = seg(lt, 16.2, 17.4);
  const wirePulse2 = seg(lt, 20.6, 21.8);
  const activeWirePulse =
    wirePulse1 > 0 && wirePulse1 < 1
      ? wirePulse1
      : wirePulse2 > 0 && wirePulse2 < 1
        ? wirePulse2
        : null;

  const inPortsGlow = pulseFactor(seg(lt, 13.0, 15.2));
  const haltsGlow = pulseFactor(seg(lt, 18.9, 20.5));
  const loopsGlow = pulseFactor(seg(lt, 20.7, 22.3));

  const noteOp = easeOutCubic(seg(lt, 17.2, 18.0));
  const noteOffY = lerp(14, 0, easeOutCubic(seg(lt, 17.2, 18.0)));

  const deciderSpec = {
    x: 2.85,
    y: -0.25,
    width: 3.2,
    height: 2.15,
    inputs: ["P", "I"] as const,
    outputs: [
      { name: "HALTS", color: GREEN },
      { name: "LOOPS", color: RED },
    ] as const,
  };

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="The Halting Problem"
        subtitle="Can an algorithm always predict whether a program stops?"
        accent={RED}
        opacity={hdrOp}
        offsetY={hdrOffY}
      />

      {/* Code editor card: loop.py */}
      <CardBox
        x={-3.3}
        y={-0.25}
        width={4.35}
        height={2.35}
        borderColor={RED}
        borderWidth={3.2}
        borderRadius={26}
        opacity={codeOp}
        scale={1 + 0.03 * codePulse}
        glow={codePulse}
        style={{ zIndex: 3 }}
      >
        {/* Window top bar */}
        <div
          style={{
            position: "absolute",
            left: 26,
            top: 24,
            display: "flex",
            gap: 11,
            alignItems: "center",
          }}
        >
          <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: RED }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: AMBER }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: GREEN }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 20,
            textAlign: "center",
            fontFamily: FONT_MONO,
            fontSize: mfs(14),
            color: MUTED,
          }}
        >
          loop.py
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "54%",
            transform: "translateY(-50%)",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <pre
            style={{
              margin: 0,
              fontFamily: FONT_MONO,
              fontSize: mfs(22),
              fontWeight: 600,
              color: TEXT,
              lineHeight: 1.42,
              minWidth: 270,
            }}
          >
            {typedCode}
            {charCount < codeText.length ? (
              <span style={{ color: AMBER }}>▋</span>
            ) : null}
          </pre>
        </div>
      </CardBox>

      {/* Spinning loop indicator below loop.py */}
      <div
        style={{
          position: "absolute",
          left: mx(-3.3),
          top: my(-2.02),
          transform: "translate(-50%, -50%)",
          display: "flex",
          alignItems: "center",
          gap: 24,
          opacity: spinnerOp,
        }}
      >
        <svg width={96} height={96} viewBox="0 0 96 96" style={{ display: "block" }}>
          <circle cx={48} cy={48} r={39} fill="none" stroke={BORDER} strokeWidth={6} />
          <g transform={`rotate(${spinnerAngleDeg} 48 48)`}>
            <circle
              cx={48}
              cy={48}
              r={39}
              fill="none"
              stroke={RED}
              strokeWidth={6.5}
              strokeLinecap="round"
              strokeDasharray="166 245"
            />
          </g>
        </svg>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(17),
            fontWeight: 600,
            color: RED,
            whiteSpace: "nowrap",
          }}
        >
          Loops forever...
        </div>
      </div>

      {/* Inspect arrow from code box to decider */}
      <WireLayer zIndex={2}>
        {wireDraw > 0.01 ? (
          <WirePath
            points={[
              [-1.0, -0.25],
              [1.11, -0.25],
            ]}
            color={AMBER}
            strokeWidth={4.4}
            drawProgress={wireDraw}
            pulseProgress={activeWirePulse}
            pulseColor={AMBER}
            pulseWidth={9.5}
            pulseLength={0.34}
          />
        ) : null}
      </WireLayer>
      <PositionedText
        x={0.05}
        y={0.1}
        fontSize={15}
        color={AMBER}
        mono
        weight={700}
        opacity={easeOutCubic(seg(lt, 15.6, 16.3))}
      >
        inspect
      </PositionedText>

      {/* Halting Decider H(P, I) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${deciderOffX}px)`,
        }}
      >
        <MachineBox
          title="H(P, I)"
          subtitle="Halting Decider"
          x={deciderSpec.x}
          y={deciderSpec.y}
          width={deciderSpec.width}
          height={deciderSpec.height}
          accent={CYAN}
          inputs={deciderSpec.inputs}
          outputs={deciderSpec.outputs}
          opacity={deciderOp}
          glow={Math.max(inPortsGlow, haltsGlow, loopsGlow) * 0.55}
          style={{ zIndex: 3 }}
        />
        <PortGlowDot
          pos={getMachinePortIn(deciderSpec, "P")}
          color={CYAN}
          intensity={inPortsGlow}
        />
        <PortGlowDot
          pos={getMachinePortIn(deciderSpec, "I")}
          color={CYAN}
          intensity={inPortsGlow}
        />
        <PortGlowDot
          pos={getMachinePortOut(deciderSpec, "HALTS")}
          color={GREEN}
          intensity={haltsGlow}
        />
        <PortGlowDot
          pos={getMachinePortOut(deciderSpec, "LOOPS")}
          color={RED}
          intensity={loopsGlow}
        />
      </div>

      {/* Bottom guarantee line */}
      <PositionedText
        x={0}
        y={-2.95}
        fontSize={19}
        color={MUTED}
        opacity={noteOp}
        offsetY={noteOffY}
      >
        Always guarantees: &nbsp;
        <span style={{ color: GREEN, fontWeight: 700, fontFamily: FONT_MONO }}>HALTS</span>
        &nbsp; or &nbsp;
        <span style={{ color: RED, fontWeight: 700, fontFamily: FONT_MONO }}>LOOPS</span>
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Why Not Just Run It? (S05_B02)                                     */
/* -------------------------------------------------------------------------- */
const Beat02RunningForeverTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const total = BEATS.S05_B02.totalDuration;

  const fadeIn = easeOutCubic(seg(lt, 0.0, 0.45));
  const fadeOut = 1 - easeInOutCubic(seg(lt, total - 0.5, total));
  const groupOp = fadeIn * fadeOut;

  // Stage opacities (0s -> 3s -> 10h -> 10B yrs)
  const s0Op = easeOutCubic(seg(lt, 0.8, 1.5)) * (1 - seg(lt, 3.0, 3.35));
  const s1Op = easeOutCubic(seg(lt, 3.35, 3.85)) * (1 - seg(lt, 7.2, 7.6));
  const s2Op = easeOutCubic(seg(lt, 7.6, 8.15)) * (1 - seg(lt, 9.8, 10.2));
  const s3Op = easeOutCubic(seg(lt, 10.2, 10.9));

  const s1Pulse = pulseFactor(seg(lt, 4.4, 5.8));
  const qOp = easeOutCubic(seg(lt, 11.4, 12.1));
  const qScale = lerp(0.7, 1.0, easeOutBack(seg(lt, 11.4, 12.1))) + 0.16 * (pulseFactor(seg(lt, 12.6, 14.0)) + pulseFactor(seg(lt, 14.6, 16.0)));
  const infPulse = pulseFactor(seg(lt, 13.5, 15.0));

  // Progress bar marker x in Manim units (-4.5 -> -3.8 -> -0.3 -> 3.85)
  let markerX = -4.5;
  let barColor = GREEN;
  if (lt < 3.35) {
    markerX = -4.5;
    barColor = GREEN;
  } else if (lt < 7.6) {
    markerX = lerp(-4.5, -3.8, easeInOutCubic(seg(lt, 3.35, 4.8)));
    barColor = GREEN;
  } else if (lt < 10.2) {
    markerX = lerp(-3.8, -0.3, easeInOutCubic(seg(lt, 7.6, 9.2)));
    barColor = AMBER;
  } else {
    markerX = lerp(-0.3, 3.85, easeInOutCubic(seg(lt, 10.2, 12.6)));
    barColor = RED;
  }

  const barLeftPx = mx(-4.6);
  const barRightPx = mx(4.6);
  const barYPx = my(-2.2);
  const markerPx = mx(markerX);
  const barOp = easeOutCubic(seg(lt, 0.8, 1.8));
  const markerPulse = pulseFactor(seg(lt, 8.6, 9.6));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: groupOp }}>
      <SectionHeader
        title="Why Not Just Run It?"
        subtitle="Simulation cannot distinguish slow from infinite"
        accent={AMBER}
        offsetY={lerp(-18, 0, easeOutCubic(seg(lt, 0.0, 0.7)))}
      />

      {/* Timer display panel */}
      <CardBox
        x={0}
        y={0.35}
        width={9.2}
        height={2.45}
        borderColor={s3Op > 0.4 ? withAlpha(RED, 0.55) : s2Op > 0.4 ? withAlpha(AMBER, 0.5) : BORDER}
        borderWidth={3.0}
        borderRadius={32}
        opacity={easeOutCubic(seg(lt, 0.7, 1.6))}
      >
        {/* 00:00:00 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingRight: 110,
            opacity: s0Op,
            fontFamily: FONT_MONO,
            fontSize: mfs(50),
            fontWeight: 700,
            color: MUTED,
            letterSpacing: "0.04em",
          }}
        >
          00:00:00
        </div>

        {/* 00:00:03 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingRight: 110,
            opacity: s1Op,
            transform: `scale(${1 + 0.06 * s1Pulse})`,
            fontFamily: FONT_MONO,
            fontSize: mfs(50),
            fontWeight: 700,
            color: GREEN,
            letterSpacing: "0.04em",
            textShadow: s1Pulse > 0.01 ? `0 0 28px ${withAlpha(GREEN, 0.55 * s1Pulse)}` : undefined,
          }}
        >
          00:00:03
        </div>

        {/* 10:00:00 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingRight: 110,
            opacity: s2Op,
            fontFamily: FONT_MONO,
            fontSize: mfs(50),
            fontWeight: 700,
            color: AMBER,
            letterSpacing: "0.04em",
          }}
        >
          10:00:00
        </div>

        {/* 10,000,000,000 yrs... */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingRight: 170,
            opacity: s3Op,
            fontFamily: FONT_MONO,
            fontSize: mfs(37),
            fontWeight: 700,
            color: RED,
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
          }}
        >
          10,000,000,000 yrs...
        </div>

        {/* Large ? on right side */}
        <div
          style={{
            position: "absolute",
            right: 88,
            top: "50%",
            transform: `translateY(-50%) scale(${qScale})`,
            opacity: qOp,
            fontFamily: FONT_SANS,
            fontSize: mfs(60),
            fontWeight: 800,
            color: infPulse > 0.25 ? RED : AMBER,
            textShadow: `0 0 24px ${withAlpha(AMBER, 0.45)}`,
          }}
        >
          ?
        </div>
      </CardBox>

      {/* Stage captions */}
      <PositionedText x={0} y={-1.45} fontSize={19.5} color={GREEN} weight={600} opacity={s1Op}>
        If it stops at 3 seconds — great, it halts.
      </PositionedText>
      <PositionedText x={0} y={-1.45} fontSize={19.5} color={AMBER} weight={600} opacity={s2Op}>
        Ten hours later... still running.
      </PositionedText>
      <PositionedText x={0} y={-1.45} fontSize={19.5} color={TEXT} opacity={s3Op}>
        Infinite loop — or about to finish on the very next step?
      </PositionedText>

      {/* Timeline bar */}
      <div style={{ opacity: barOp }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <line
            x1={barLeftPx}
            y1={barYPx}
            x2={barRightPx}
            y2={barYPx}
            stroke={BORDER}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <line
            x1={barLeftPx}
            y1={barYPx}
            x2={markerPx}
            y2={barYPx}
            stroke={barColor}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <circle
            cx={markerPx}
            cy={barYPx}
            r={15 + 7 * markerPulse}
            fill={barColor}
            style={{ filter: `drop-shadow(0 0 14px ${withAlpha(barColor, 0.7)})` }}
          />
        </svg>
        <PositionedText x={-4.95} y={-2.2} fontSize={15} mono color={MUTED} align="right">
          0s
        </PositionedText>
        <PositionedText
          x={4.95}
          y={-2.2}
          fontSize={27}
          color={RED}
          weight={700}
          align="left"
          scale={1 + 0.24 * infPulse}
        >
          ∞
        </PositionedText>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Assume H Exists (S05_B03)                                          */
/* -------------------------------------------------------------------------- */
const Beat03AssumeHExists: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const total = BEATS.S05_B03.totalDuration;

  const fadeIn = easeOutCubic(seg(lt, 0.0, 0.5));
  const fadeOut = 1 - easeInOutCubic(seg(lt, total - 0.55, total));
  const groupOp = fadeIn * fadeOut;

  const deciderOp = easeOutCubic(seg(lt, 0.7, 1.8));
  const deciderScale = lerp(0.92, 1.0, easeOutCubic(seg(lt, 0.7, 1.8)));
  const deciderPulse = pulseFactor(seg(lt, 4.2, 6.4)) + pulseFactor(seg(lt, 10.0, 11.6));

  const ideasIn = easeOutCubic(seg(lt, 1.8, 3.2));
  const ideasOut = 1 - easeInOutCubic(seg(lt, 9.2, 9.9));
  const ideasOp = ideasIn * ideasOut;
  const ideaPulse = pulseFactor(seg(lt, 4.2, 6.4));

  const noStampOp = easeOutCubic(seg(lt, 9.8, 10.6));
  const noStampScale = lerp(0.84, 1.0, easeOutBack(seg(lt, 9.8, 10.6)));

  const c1Op = easeOutCubic(seg(lt, 12.7, 13.3));
  const c2Op = easeOutCubic(seg(lt, 13.9, 14.5));
  const c3Op = easeOutCubic(seg(lt, 15.4, 16.2));
  const c3Pulse = pulseFactor(seg(lt, 16.0, 17.6));

  const stepBadgeOp = easeOutCubic(seg(lt, 17.8, 18.6));
  const stepBadgeOffY = lerp(14, 0, easeOutCubic(seg(lt, 17.8, 18.6)));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: groupOp }}>
      <SectionHeader
        title="Turing's 1936 Proof"
        subtitle="Proof by Contradiction"
        accent={CYAN}
        offsetY={lerp(-18, 0, easeOutCubic(seg(lt, 0.0, 0.7)))}
      />

      {/* Downward arrows from ideas to H */}
      {ideasOp > 0.01 ? (
        <WireLayer zIndex={2}>
          <WirePath
            points={[
              [-2.35, 1.56],
              [-0.85, 1.03],
            ]}
            color={VIOLET}
            strokeWidth={3.2}
            opacity={ideasOp}
            drawProgress={easeInOutCubic(seg(lt, 2.0, 3.4))}
          />
          <WirePath
            points={[
              [2.35, 1.56],
              [0.85, 1.03],
            ]}
            color={VIOLET}
            strokeWidth={3.2}
            opacity={ideasOp}
            drawProgress={easeInOutCubic(seg(lt, 2.0, 3.4))}
          />
        </WireLayer>
      ) : null}

      <PillBadge
        label="Static analyzer?"
        color={VIOLET}
        fontSize={16}
        x={-2.35}
        y={1.88}
        opaque
        opacity={ideasOp}
        scale={1 + 0.07 * ideaPulse}
        glow={ideaPulse}
        style={{ zIndex: 4 }}
      />
      <PillBadge
        label="Superintelligent AI?"
        color={VIOLET}
        fontSize={16}
        x={2.35}
        y={1.88}
        opaque
        opacity={ideasOp}
        scale={1 + 0.07 * ideaPulse}
        glow={ideaPulse}
        style={{ zIndex: 4 }}
      />

      <PillBadge
        label="1936 · Turing: NO"
        color={RED}
        fontSize={19}
        x={0}
        y={1.85}
        opaque
        opacity={noStampOp}
        scale={noStampScale}
        glow={0.35 * noStampOp}
        style={{ zIndex: 5 }}
      />

      <MachineBox
        title="H(P, I)"
        subtitle="Proof by Contradiction"
        x={0}
        y={-0.15}
        width={3.6}
        height={2.25}
        accent={CYAN}
        inputs={["P", "I"]}
        outputs={[
          { name: "HALTS", color: GREEN },
          { name: "LOOPS", color: RED },
        ]}
        opacity={deciderOp}
        scale={deciderScale}
        glow={Math.min(1, deciderPulse * 0.65)}
        style={{ zIndex: 3 }}
      />

      {/* Verdict chips — exact updated S05_B03 wording */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: my(-2.2),
          transform: "translateY(-50%)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 44,
        }}
      >
        <PillBadge
          label="Not 'not yet'"
          color={MUTED}
          fontSize={17}
          opacity={c1Op}
          offsetY={lerp(16, 0, easeOutCubic(seg(lt, 12.7, 13.3)))}
        />
        <PillBadge
          label="Not 'too slow'"
          color={MUTED}
          fontSize={17}
          opacity={c2Op}
          offsetY={lerp(16, 0, easeOutCubic(seg(lt, 13.9, 14.5)))}
        />
        <PillBadge
          label="It is mathematically impossible"
          color={RED}
          fontSize={18}
          opacity={c3Op}
          scale={1 + 0.08 * c3Pulse}
          offsetY={lerp(18, 0, easeOutCubic(seg(lt, 15.4, 16.2)))}
          glow={0.35 * c3Op + 0.65 * c3Pulse}
        />
      </div>

      {/* Assumption note cleanly below verdict chips */}
      <PositionedText
        x={0}
        y={-3.12}
        fontSize={18}
        color={AMBER}
        weight={600}
        opacity={stepBadgeOp}
        offsetY={stepBadgeOffY}
      >
        The proof fits on a napkin &nbsp;·&nbsp; Proof by contradiction
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Wrap H inside Paradox(P) (S05_B04)                                 */
/* -------------------------------------------------------------------------- */
const Beat04WrapParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrOp = easeOutCubic(seg(lt, 0.0, 0.9));
  const hOp = easeOutCubic(seg(lt, 0.5, 1.4));
  const hGlow = pulseFactor(seg(lt, 3.0, 5.6)) * 0.65;

  const frameDraw = easeInOutCubic(seg(lt, 8.6, 11.2));
  const frameOp = frameDraw > 0.01 ? 1 : 0;
  const labelOp = easeOutCubic(seg(lt, 11.8, 12.6));
  const labelGlow = pulseFactor(seg(lt, 12.4, 13.6));

  const inBadgeOp = easeOutCubic(seg(lt, 13.8, 14.6));
  const wireEntryDraw = easeInOutCubic(seg(lt, 14.2, 15.6));
  const frameDotOp = easeOutBack(seg(lt, 14.8, 15.5));
  const splitterDotOp = easeOutBack(seg(lt, 16.6, 17.3));

  const wireToPDraw = easeInOutCubic(seg(lt, 17.8, 19.0));
  const wireToIDraw = easeInOutCubic(seg(lt, 18.6, 19.8));

  const entryPulse1 = seg(lt, 16.0, 17.1);
  const entryPulse2 = seg(lt, 22.6, 23.8);
  const activeEntryPulse =
    entryPulse1 > 0 && entryPulse1 < 1
      ? entryPulse1
      : entryPulse2 > 0 && entryPulse2 < 1
        ? entryPulse2
        : null;

  const splitPulse1 = seg(lt, 19.4, 20.6);
  const splitPulse2 = seg(lt, 23.8, 25.0);
  const activeSplitPulse =
    splitPulse1 > 0 && splitPulse1 < 1
      ? splitPulse1
      : splitPulse2 > 0 && splitPulse2 < 1
        ? splitPulse2
        : null;

  const inPortPulse = pulseFactor(seg(lt, 20.0, 21.4));
  const captionOp = easeOutCubic(seg(lt, 21.5, 22.5));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <SectionHeader
        title="Wrapping H inside Paradox(P)"
        subtitle="Programs are data — so feed P into both inputs of H"
        accent={VIOLET}
        opacity={hdrOp}
        offsetY={lerp(-14, 0, hdrOp)}
      />

      <ParadoxDiagram
        hOpacity={hOp}
        hGlow={hGlow}
        frameOpacity={frameOp}
        frameDraw={frameDraw}
        labelText="Paradox(P)"
        labelX={-1.95}
        labelOpacity={labelOp}
        labelGlow={labelGlow}
        inBadgeLabel="P"
        inBadgeColor={CYAN}
        inBadgeX={-5.05}
        inBadgeOpacity={inBadgeOp}
        wireEntryDraw={wireEntryDraw}
        wireEntryPulse={activeEntryPulse}
        wireEntryPulseColor={AMBER}
        frameDotOpacity={Math.min(1, frameDotOp)}
        splitterDotOpacity={Math.min(1, splitterDotOp)}
        wireToPDraw={wireToPDraw}
        wireToIDraw={wireToIDraw}
        wireSplitPulse={activeSplitPulse}
        wireSplitPulseColor={AMBER}
        inPortPulse={inPortPulse}
      />

      <PositionedText
        x={0}
        y={-2.95}
        fontSize={18.5}
        color={MUTED}
        opacity={captionOp}
        offsetY={lerp(12, 0, captionOp)}
      >
        Duplicate P into both inputs &nbsp;→&nbsp; asks: &ldquo;Does P halt on itself?&rdquo;
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 5: Invert Outputs (S05_B05)                                           */
/* -------------------------------------------------------------------------- */
const Beat05InvertOutputs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const outPortsPulse = pulseFactor(seg(lt, 0.8, 3.6));

  const wireHaltsDraw = easeInOutCubic(seg(lt, 5.0, 6.6));
  const loopBoxOp = easeOutCubic(seg(lt, 6.8, 7.8));
  const loopBoxOffX = lerp(24, 0, easeOutCubic(seg(lt, 6.8, 7.8)));
  const loopBoxPulse = pulseFactor(seg(lt, 8.0, 10.2));

  const whPulse1 = seg(lt, 7.0, 8.3);
  const whPulse2 = seg(lt, 8.8, 10.1);
  const whPulse3 = seg(lt, 18.4, 19.6);
  const activeWhPulse =
    whPulse1 > 0 && whPulse1 < 1
      ? { p: whPulse1, c: GREEN }
      : whPulse2 > 0 && whPulse2 < 1
        ? { p: whPulse2, c: AMBER }
        : whPulse3 > 0 && whPulse3 < 1
          ? { p: whPulse3, c: GREEN }
          : null;

  const wireLoopsDraw = easeInOutCubic(seg(lt, 11.2, 12.8));
  const haltBoxOp = easeOutCubic(seg(lt, 13.0, 14.0));
  const haltBoxOffX = lerp(24, 0, easeOutCubic(seg(lt, 13.0, 14.0)));
  const haltBoxPulse = pulseFactor(seg(lt, 14.0, 15.8));

  const wlPulse1 = seg(lt, 13.1, 14.4);
  const wlPulse2 = seg(lt, 14.6, 15.8);
  const wlPulse3 = seg(lt, 18.4, 19.6);
  const activeWlPulse =
    wlPulse1 > 0 && wlPulse1 < 1
      ? { p: wlPulse1, c: RED }
      : wlPulse2 > 0 && wlPulse2 < 1
        ? { p: wlPulse2, c: AMBER }
        : wlPulse3 > 0 && wlPulse3 < 1
          ? { p: wlPulse3, c: RED }
          : null;

  const footerOp = easeOutCubic(seg(lt, 16.4, 17.4));
  const footerPulse = pulseFactor(seg(lt, 20.2, 22.4));
  const frameGlow = pulseFactor(seg(lt, 18.4, 20.6));
  const labelGlow = pulseFactor(seg(lt, 20.2, 22.4));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <SectionHeader
        title="Wrapping H inside Paradox(P)"
        subtitle="Programs are data — so feed P into both inputs of H"
        accent={VIOLET}
      />

      <ParadoxDiagram
        frameGlow={frameGlow}
        labelText="Paradox(P)"
        labelX={-1.95}
        labelGlow={labelGlow}
        outHaltsGlow={outPortsPulse}
        outLoopsGlow={outPortsPulse}
        showOutputs
        wireHaltsDraw={wireHaltsDraw}
        wireHaltsPulse={activeWhPulse?.p ?? null}
        wireHaltsPulseColor={activeWhPulse?.c ?? GREEN}
        loopBoxOpacity={loopBoxOp}
        loopBoxOffsetX={loopBoxOffX}
        loopBoxScale={1 + 0.08 * loopBoxPulse}
        loopBoxGlow={loopBoxPulse}
        wireLoopsDraw={wireLoopsDraw}
        wireLoopsPulse={activeWlPulse?.p ?? null}
        wireLoopsPulseColor={activeWlPulse?.c ?? RED}
        haltBoxOpacity={haltBoxOp}
        haltBoxOffsetX={haltBoxOffX}
        haltBoxScale={1 + 0.08 * haltBoxPulse}
        haltBoxGlow={haltBoxPulse}
      />

      <PillBadge
        label="Paradox does the opposite of H(P, P)"
        color={AMBER}
        fontSize={20}
        x={0}
        y={-2.92}
        opacity={footerOp}
        offsetY={lerp(12, 0, footerOp)}
        scale={1 + 0.05 * footerPulse}
        glow={0.3 * footerOp + 0.65 * footerPulse}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 6: Self Application — Paradox(Paradox) (S05_B06)                      */
/* -------------------------------------------------------------------------- */
const Beat06SelfApplication: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  // Glide clone badge smoothly along quadratic Bezier from (-1.95, 1.725) to (-5.62, -0.25)
  const cloneIn = easeOutCubic(seg(lt, 4.4, 5.2));
  const glideT = easeInOutCubic(seg(lt, 5.2, 7.6));
  const p0x = -1.95;
  const p0y = 1.725;
  const pcx = -5.75;
  const pcy = 1.9;
  const p1x = -5.62;
  const p1y = -0.25;
  const inv = 1 - glideT;
  const cloneX = inv * inv * p0x + 2 * inv * glideT * pcx + glideT * glideT * p1x;
  const cloneY = inv * inv * p0y + 2 * inv * glideT * pcy + glideT * glideT * p1y;

  const oldPOp = 1 - easeInOutCubic(seg(lt, 5.4, 6.6));
  const swapToSelf = seg(lt, 7.6, 8.4);
  const labelText = swapToSelf > 0.5 ? "Paradox(Paradox)" : "Paradox(P)";
  const labelX = swapToSelf > 0.5 ? -1.52 : -1.95;
  const labelGlow = pulseFactor(seg(lt, 2.0, 3.8)) + pulseFactor(seg(lt, 9.6, 11.4));

  const frameGlow = pulseFactor(seg(lt, 2.4, 4.2)) * 0.7;
  const entryPulse = seg(lt, 9.0, 10.3);
  const splitPulse = seg(lt, 10.4, 11.8);
  const captionOp = easeOutCubic(seg(lt, 9.2, 10.1));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <SectionHeader
        title="Wrapping H inside Paradox(P)"
        subtitle="Programs are data — so feed P into both inputs of H"
        accent={VIOLET}
      />

      <ParadoxDiagram
        frameGlow={frameGlow}
        labelText={labelText}
        labelX={labelX}
        labelBorderWidth={swapToSelf > 0.5 ? 2.8 : 2.6}
        labelGlow={labelGlow}
        inBadgeLabel="P"
        inBadgeColor={CYAN}
        inBadgeX={-5.05}
        inBadgeOpacity={oldPOp}
        wireEntryPoints={swapToSelf > 0.5 ? WIRE_ENTRY_SELF : WIRE_ENTRY}
        wireEntryPulse={entryPulse > 0 && entryPulse < 1 ? entryPulse : null}
        wireEntryPulseColor={VIOLET}
        wireSplitPulse={splitPulse > 0 && splitPulse < 1 ? splitPulse : null}
        wireSplitPulseColor={VIOLET}
        showOutputs
      >
        {/* Gliding Paradox badge that becomes the self-applied input */}
        {cloneIn > 0.01 ? (
          <PillBadge
            label="Paradox"
            color={VIOLET}
            fontSize={16}
            x={cloneX}
            y={cloneY}
            opaque
            opacity={cloneIn}
            scale={lerp(1.12, 1.0, seg(lt, 4.4, 5.4))}
            glow={0.45 * (1 - glideT) + 0.25}
            style={{ zIndex: 9 }}
          />
        ) : null}
      </ParadoxDiagram>

      <PositionedText
        x={0}
        y={-2.92}
        fontSize={21}
        color={VIOLET}
        weight={700}
        opacity={captionOp}
      >
        What happens when we run Paradox(Paradox)?
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 7: Contradiction Pulses — Case 1 & Case 2 (S05_B07)                   */
/* -------------------------------------------------------------------------- */
const Beat07ContradictionPulses: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const entryPulse = seg(lt, 0.4, 1.4);
  const splitPulse = seg(lt, 1.5, 2.5);

  // Case 1: H says HALTS -> Paradox LOOPS
  const c1BannerOp = easeOutCubic(seg(lt, 2.8, 3.5)) * (1 - easeInOutCubic(seg(lt, 10.8, 11.3)));
  const c1BannerPulse = pulseFactor(seg(lt, 9.5, 10.8));
  const c1PortGlow = pulseFactor(seg(lt, 3.2, 5.6));
  const whPulse1 = seg(lt, 5.8, 7.3);
  const whPulse2 = seg(lt, 7.4, 8.9);
  const activeWhPulse =
    whPulse1 > 0 && whPulse1 < 1
      ? { p: whPulse1, c: AMBER }
      : whPulse2 > 0 && whPulse2 < 1
        ? { p: whPulse2, c: RED }
        : null;
  const loopImpact = pulseFactor(seg(lt, 7.6, 9.6));

  // Case 2: H says LOOPS -> Paradox HALTS
  const c2BannerOp = easeOutCubic(seg(lt, 11.4, 12.1)) * (1 - easeInOutCubic(seg(lt, 19.6, 20.1)));
  const c2BannerPulse = pulseFactor(seg(lt, 18.6, 19.6));
  const c2PortGlow = pulseFactor(seg(lt, 11.8, 14.4));
  const wlPulse1 = seg(lt, 14.8, 16.3);
  const wlPulse2 = seg(lt, 16.4, 17.9);
  const activeWlPulse =
    wlPulse1 > 0 && wlPulse1 < 1
      ? { p: wlPulse1, c: AMBER }
      : wlPulse2 > 0 && wlPulse2 < 1
        ? { p: wlPulse2, c: GREEN }
        : null;
  const haltImpact = pulseFactor(seg(lt, 16.6, 18.6));

  const bothChipsOp = easeOutCubic(seg(lt, 19.8, 20.7));

  const loopTint =
    lt >= 19.8
      ? lerp(0.0, 0.55, easeOutCubic(seg(lt, 19.8, 20.7)))
      : clamp01(seg(lt, 7.6, 8.4) * (1 - seg(lt, 10.8, 11.3)));
  const haltTint =
    lt >= 19.8
      ? lerp(0.0, 0.55, easeOutCubic(seg(lt, 19.8, 20.7)))
      : clamp01(seg(lt, 16.6, 17.4) * (1 - seg(lt, 19.6, 20.1)));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <SectionHeader
        title="Wrapping H inside Paradox(P)"
        subtitle="Programs are data — so feed P into both inputs of H"
        accent={VIOLET}
      />

      <ParadoxDiagram
        labelText="Paradox(Paradox)"
        labelX={-1.52}
        labelBorderWidth={2.8}
        inBadgeLabel="Paradox"
        inBadgeColor={VIOLET}
        inBadgeX={-5.62}
        wireEntryPoints={WIRE_ENTRY_SELF}
        wireEntryPulse={entryPulse > 0 && entryPulse < 1 ? entryPulse : null}
        wireEntryPulseColor={AMBER}
        wireSplitPulse={splitPulse > 0 && splitPulse < 1 ? splitPulse : null}
        wireSplitPulseColor={AMBER}
        outHaltsGlow={c1PortGlow}
        outLoopsGlow={c2PortGlow}
        showOutputs
        wireHaltsPulse={activeWhPulse?.p ?? null}
        wireHaltsPulseColor={activeWhPulse?.c ?? AMBER}
        loopBoxScale={1 + 0.09 * loopImpact}
        loopBoxGlow={loopImpact}
        loopBoxTint={loopTint}
        wireLoopsPulse={activeWlPulse?.p ?? null}
        wireLoopsPulseColor={activeWlPulse?.c ?? AMBER}
        haltBoxScale={1 + 0.09 * haltImpact}
        haltBoxGlow={haltImpact}
        haltBoxTint={haltTint}
      />

      {/* Case 1 Banner */}
      <div
        style={{
          position: "absolute",
          left: mx(0),
          top: my(-2.95),
          transform: `translate(-50%, -50%) scale(${1 + 0.04 * c1BannerPulse})`,
          width: ms(9.6),
          height: ms(0.64),
          borderRadius: 24,
          backgroundColor: SURFACE,
          border: `3.2px solid ${RED}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_SANS,
          fontSize: mfs(20),
          fontWeight: 700,
          color: RED,
          opacity: c1BannerOp,
          boxShadow:
            c1BannerPulse > 0.01
              ? `0 0 ${Math.round(30 * c1BannerPulse)}px ${withAlpha(RED, 0.55 * c1BannerPulse)}`
              : "0 8px 24px rgba(0,0,0,0.4)",
        }}
      >
        Case 1:&nbsp;&nbsp;H says HALTS&nbsp;&nbsp;
        <span style={{ fontSize: mfs(26), lineHeight: 1 }}>→</span>
        &nbsp;&nbsp;Paradox LOOPS&nbsp;&nbsp;✗
      </div>

      {/* Case 2 Banner */}
      <div
        style={{
          position: "absolute",
          left: mx(0),
          top: my(-2.95),
          transform: `translate(-50%, -50%) scale(${1 + 0.04 * c2BannerPulse})`,
          width: ms(9.6),
          height: ms(0.64),
          borderRadius: 24,
          backgroundColor: SURFACE,
          border: `3.2px solid ${RED}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_SANS,
          fontSize: mfs(20),
          fontWeight: 700,
          color: RED,
          opacity: c2BannerOp,
          boxShadow:
            c2BannerPulse > 0.01
              ? `0 0 ${Math.round(30 * c2BannerPulse)}px ${withAlpha(RED, 0.55 * c2BannerPulse)}`
              : "0 8px 24px rgba(0,0,0,0.4)",
        }}
      >
        Case 2:&nbsp;&nbsp;H says LOOPS&nbsp;&nbsp;
        <span style={{ fontSize: mfs(26), lineHeight: 1 }}>→</span>
        &nbsp;&nbsp;Paradox HALTS&nbsp;&nbsp;✗
      </div>

      {/* Both contradiction chips side-by-side */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: my(-2.95),
          transform: "translateY(-50%)",
          display: "flex",
          justifyContent: "center",
          gap: 68,
          opacity: bothChipsOp,
        }}
      >
        <PillBadge label="H: HALTS → LOOPS ✗" color={RED} fontSize={17} opaque />
        <PillBadge label="H: LOOPS → HALTS ✗" color={RED} fontSize={17} opaque />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 8: Conclusion — Cross Out H & Final ∄ H Card (S05_B08)                */
/* -------------------------------------------------------------------------- */
const Beat08Conclusion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const total = BEATS.S05_B08.totalDuration;

  const diagramOp = 1 - easeInOutCubic(seg(lt, 6.6, 7.3));
  const frameGlow = pulseFactor(seg(lt, 0.2, 3.2));

  const cross1 = easeOutCubic(seg(lt, 4.1, 4.9));
  const cross2 = easeOutCubic(seg(lt, 4.6, 5.4));
  const crossPulse = pulseFactor(seg(lt, 5.4, 6.5));
  const hDim = lerp(1.0, 0.25, easeInOutCubic(seg(lt, 4.1, 5.5)));

  const cardOp = easeOutCubic(seg(lt, 7.2, 8.1));
  const cardScale = lerp(0.92, 1.0, easeOutCubic(seg(lt, 7.2, 8.1)));
  const headlineOp = easeOutCubic(seg(lt, 8.0, 9.0));
  const symbolPulse = pulseFactor(seg(lt, 9.2, 11.0));
  const idleGlow = 0.14 + 0.08 * easeInOutSine((lt % 3.2) / 3.2);
  const fadeEnd = 1 - easeInOutCubic(seg(lt, total - 0.55, total));

  // Cross endpoints around H center (-0.35, -0.25)
  const cx1a = mx(H_BOX_SPEC.x - 1.25);
  const cy1a = my(H_BOX_SPEC.y - 0.85);
  const cx1b = mx(H_BOX_SPEC.x + 1.25);
  const cy1b = my(H_BOX_SPEC.y + 0.85);
  const cx2a = mx(H_BOX_SPEC.x - 1.25);
  const cy2a = my(H_BOX_SPEC.y + 0.85);
  const cx2b = mx(H_BOX_SPEC.x + 1.25);
  const cy2b = my(H_BOX_SPEC.y - 0.85);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeEnd }}>
      {diagramOp > 0.01 ? (
        <div style={{ position: "absolute", inset: 0, opacity: diagramOp }}>
          <SectionHeader
            title="Wrapping H inside Paradox(P)"
            subtitle="Programs are data — so feed P into both inputs of H"
            accent={VIOLET}
          />
          <ParadoxDiagram
            hOpacity={hDim}
            frameGlow={frameGlow}
            labelText="Paradox(Paradox)"
            labelX={-1.52}
            labelBorderWidth={2.8}
            inBadgeLabel="Paradox"
            inBadgeColor={VIOLET}
            inBadgeX={-5.62}
            wireEntryPoints={WIRE_ENTRY_SELF}
            showOutputs
            loopBoxTint={0.55}
            haltBoxTint={0.55}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: my(-2.95),
              transform: "translateY(-50%)",
              display: "flex",
              justifyContent: "center",
              gap: 68,
            }}
          >
            <PillBadge label="H: HALTS → LOOPS ✗" color={RED} fontSize={17} opaque />
            <PillBadge label="H: LOOPS → HALTS ✗" color={RED} fontSize={17} opaque />
          </div>

          {/* Bold red cross over H */}
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              zIndex: 12,
              transform: `scale(${1 + 0.09 * crossPulse})`,
              transformOrigin: `${mx(H_BOX_SPEC.x)}px ${my(H_BOX_SPEC.y)}px`,
            }}
          >
            {cross1 > 0.01 ? (
              <line
                x1={cx1a}
                y1={cy1a}
                x2={interpolate(cross1, [0, 1], [cx1a, cx1b])}
                y2={interpolate(cross1, [0, 1], [cy1a, cy1b])}
                stroke={RED}
                strokeWidth={16}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 18px ${withAlpha(RED, 0.75)})` }}
              />
            ) : null}
            {cross2 > 0.01 ? (
              <line
                x1={cx2a}
                y1={cy2a}
                x2={interpolate(cross2, [0, 1], [cx2a, cx2b])}
                y2={interpolate(cross2, [0, 1], [cy2a, cy2b])}
                stroke={RED}
                strokeWidth={16}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 18px ${withAlpha(RED, 0.75)})` }}
              />
            ) : null}
          </svg>
        </div>
      ) : null}

      {/* Final centered ∄ H Theorem Card */}
      <CardBox
        x={0}
        y={0}
        width={10.8}
        height={3.45}
        borderColor={RED}
        borderWidth={3.8}
        borderRadius={36}
        opacity={cardOp}
        scale={cardScale}
        glow={idleGlow + symbolPulse * 0.55}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(66),
            fontWeight: 800,
            color: RED,
            lineHeight: 1.05,
            transform: `scale(${1 + 0.08 * symbolPulse})`,
            textShadow: `0 0 ${Math.round(30 * (0.4 + symbolPulse))}px ${withAlpha(RED, 0.55)}`,
          }}
        >
          ∄ H
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(31),
            fontWeight: 700,
            color: TEXT,
            opacity: headlineOp,
            transform: `translateY(${lerp(14, 0, headlineOp)}px)`,
          }}
        >
          The Halting Problem is Undecidable
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(20),
            color: MUTED,
            opacity: headlineOp,
          }}
        >
          No universal halting decider can ever be built.
        </div>
        <div style={{ opacity: headlineOp, marginTop: 4 }}>
          <PillBadge label="Alan Turing · 1936" color={AMBER} fontSize={16} />
        </div>
      </CardBox>
    </div>
  );
};

export const Scene05HaltingProblem: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S05_B01.localStartFrame} durationInFrames={BEATS.S05_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B01.audioSrc)} />
      <Beat01IntroHaltingDecider />
    </Sequence>
    <Sequence from={BEATS.S05_B02.localStartFrame} durationInFrames={BEATS.S05_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B02.audioSrc)} />
      <Beat02RunningForeverTrap />
    </Sequence>
    <Sequence from={BEATS.S05_B03.localStartFrame} durationInFrames={BEATS.S05_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B03.audioSrc)} />
      <Beat03AssumeHExists />
    </Sequence>
    <Sequence from={BEATS.S05_B04.localStartFrame} durationInFrames={BEATS.S05_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B04.audioSrc)} />
      <Beat04WrapParadox />
    </Sequence>
    <Sequence from={BEATS.S05_B05.localStartFrame} durationInFrames={BEATS.S05_B05.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B05.audioSrc)} />
      <Beat05InvertOutputs />
    </Sequence>
    <Sequence from={BEATS.S05_B06.localStartFrame} durationInFrames={BEATS.S05_B06.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B06.audioSrc)} />
      <Beat06SelfApplication />
    </Sequence>
    <Sequence from={BEATS.S05_B07.localStartFrame} durationInFrames={BEATS.S05_B07.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B07.audioSrc)} />
      <Beat07ContradictionPulses />
    </Sequence>
    <Sequence from={BEATS.S05_B08.localStartFrame} durationInFrames={BEATS.S05_B08.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B08.audioSrc)} />
      <Beat08Conclusion />
    </Sequence>
  </SceneBackdrop>
);
