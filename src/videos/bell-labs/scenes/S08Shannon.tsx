import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seg,
} from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { ArrowHeadSvg, GlowCircleSvg, Pill } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
  C_CORAL,
  C_EMERALD,
  C_GOLD,
  C_INK,
  C_MUTED,
  C_SKY,
  C_STROKE,
  C_TEAL,
  pt,
} from "../palette";

const BLOCKS = [
  { label: "SOURCE", x: 290, color: C_TEAL },
  { label: "ENCODER", x: 625, color: C_GOLD },
  { label: "CHANNEL", x: 960, color: C_SKY },
  { label: "DECODER", x: 1295, color: C_GOLD },
  { label: "DEST", x: 1630, color: C_EMERALD },
] as const;

const BY = 285;
const GX = 260;
const GY = 415;
const GW = 1400;
const GH = 385;
const OX = GX + 150;
const OY = GY + 320;
const AW = 1100;
const AH = 210;

function entropyH(p: number): number {
  const pc = Math.max(1e-4, Math.min(1 - 1e-4, p));
  return -pc * Math.log2(pc) - (1 - pc) * Math.log2(1 - pc);
}

export const S08Shannon: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const a = easeOutCubic(seg(lt, 0.1, 0.6));
  const noiseA = easeOutCubic(seg(lt, 1.8, 2.5)) * (0.7 + 0.3 * Math.sin(lt * 5.0));
  const drawU = easeInOutCubic(seg(lt, 2.2, 6.2));
  const peakA = clamp01(easeOutBack(seg(lt, 4.1, 4.8)));

  let curvePath = "";
  let fillPath = "";
  if (drawU > 0.01) {
    const steps = 180;
    const maxI = Math.max(2, Math.floor(steps * drawU));
    const pts: string[] = [];
    for (let i = 0; i <= maxI; i++) {
      const p = i / steps;
      const px = OX + p * AW;
      const py = OY - entropyH(p) * AH;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    curvePath = `M ${pts.join(" L ")}`;
    const lastX = OX + (maxI / steps) * AW;
    fillPath = `M ${OX},${OY} L ${pts.join(" L ")} L ${lastX.toFixed(1)},${OY} Z`;
  }

  const peakX = OX + 0.5 * AW;
  const peakY = OY - AH;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <defs>
          <linearGradient
            id="s08-entropy-fill"
            x1={0}
            y1={OY - AH}
            x2={0}
            y2={OY}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={C_SKY} stopOpacity={0.34} />
            <stop offset="100%" stopColor={C_SKY} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        {/* Connecting line underneath blocks */}
        <line
          x1={290}
          y1={BY}
          x2={1630}
          y2={BY}
          stroke={C_STROKE}
          strokeWidth={6}
          opacity={a}
        />

        {/* Noise arrow pointing into CHANNEL */}
        <line
          x1={960}
          y1={178}
          x2={960}
          y2={224}
          stroke={C_CORAL}
          strokeWidth={3}
          opacity={noiseA}
        />
        <ArrowHeadSvg
          x={960}
          y={229}
          angleDeg={90}
          size={11}
          color={C_CORAL}
          alpha={noiseA}
        />

        {/* Bottom entropy card */}
        <rect
          x={GX}
          y={GY}
          width={GW}
          height={GH}
          rx={24}
          fill={C_CARD}
          stroke={C_STROKE}
          strokeWidth={2.2}
          opacity={a}
        />

        {/* Axes */}
        <polyline
          points={`${OX},${OY - AH - 12} ${OX},${OY} ${OX + AW + 18},${OY}`}
          fill="none"
          stroke={C_MUTED}
          strokeWidth={2.2}
          opacity={a * 0.65}
        />

        {/* Entropy filled area and curve */}
        {drawU > 0.01 && (
          <>
            <path d={fillPath} fill="url(#s08-entropy-fill)" />
            <path
              d={curvePath}
              fill="none"
              stroke={C_SKY}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Peak dashed line and gold glow marker */}
        {drawU >= 0.48 && (
          <>
            <line
              x1={peakX}
              y1={peakY}
              x2={peakX}
              y2={OY}
              stroke={C_GOLD}
              strokeWidth={2}
              strokeDasharray="6 6"
              opacity={0.55 * peakA}
            />
            <GlowCircleSvg
              id="s08-peak-glow"
              cx={peakX}
              cy={peakY}
              r={34}
              color={C_GOLD}
              alpha={0.45 * peakA}
            />
            <circle cx={peakX} cy={peakY} r={10} fill={C_GOLD} opacity={peakA} />
          </>
        )}
      </svg>

      {/* Animated glowing 0/1 bit pills streaming left -> right (under block cards) */}
      {lt >= 0.6 &&
        Array.from({ length: 10 }, (_, k) => {
          const u = (lt * 0.24 + k * 0.1) % 1.0;
          const px = lerp(290, 1630, u);
          const bitTxt = k % 2 === 0 ? "1" : "0";
          const col = bitTxt === "1" ? C_GOLD : C_TEAL;
          return (
            <Pill
              key={`bit-${k}`}
              x={px}
              y={BY}
              fontFamily={FONT_MONO}
              fontWeight={700}
              fontSize={pt(14)}
              color={C_BG_DARK}
              bgColor={col}
              borderColor={null}
              padX={10}
              padY={4}
              opacity={0.95}
            >
              {bitTxt}
            </Pill>
          );
        })}

      {/* Shannon Communication Diagram blocks */}
      {BLOCKS.map((b, i) => {
        const bu = easeOutBack(seg(lt, 0.2 + i * 0.14, 0.8 + i * 0.14));
        const sc = lerp(0.8, 1.0, bu);
        return (
          <div
            key={b.label}
            style={{
              position: "absolute",
              left: b.x,
              top: BY,
              width: 216,
              height: 104,
              borderRadius: 18,
              backgroundColor: C_CARD,
              border: `2.6px solid ${b.color}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translate(-50%, -50%) scale(${sc})`,
              opacity: a,
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: pt(19),
              color: b.color,
            }}
          >
            {b.label}
          </div>
        );
      })}

      {/* NOISE label */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 162,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: pt(14),
          color: C_CORAL,
          opacity: noiseA,
        }}
      >
        NOISE
      </div>

      {/* Entropy equation title */}
      <div
        style={{
          position: "absolute",
          left: W / 2,
          top: GY + 44,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(19),
          color: C_INK,
          opacity: a,
          whiteSpace: "nowrap",
        }}
      >
        BINARY ENTROPY &nbsp;•&nbsp; H(p) = −p log₂(p) − (1−p) log₂(1−p)
      </div>

      {/* Axis tick labels */}
      {[
        { val: 0.0, lbl: "0.0" },
        { val: 0.5, lbl: "0.5" },
        { val: 1.0, lbl: "1.0" },
      ].map(({ val, lbl }) => (
        <div
          key={lbl}
          style={{
            position: "absolute",
            left: OX + val * AW,
            top: OY + 24,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 600,
            fontSize: pt(14),
            color: C_MUTED,
            opacity: a,
          }}
        >
          {lbl}
        </div>
      ))}

      <div
        style={{
          position: "absolute",
          left: OX + AW / 2,
          top: OY + 48,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_SANS,
          fontWeight: 400,
          fontSize: pt(14),
          color: C_MUTED,
          opacity: a,
          whiteSpace: "nowrap",
        }}
      >
        p (probability of bit = 1)
      </div>

      <div
        style={{
          position: "absolute",
          left: OX - 44,
          top: OY - AH,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(14),
          color: C_GOLD,
          opacity: a,
          whiteSpace: "nowrap",
        }}
      >
        1 bit
      </div>

      <div
        style={{
          position: "absolute",
          left: OX - 28,
          top: OY,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(14),
          color: C_MUTED,
          opacity: a,
        }}
      >
        0
      </div>

      {/* MAX: 1.0 BIT pill */}
      {drawU >= 0.48 && (
        <Pill
          x={peakX + 148}
          y={peakY + 8}
          fontFamily={FONT_MONO}
          fontWeight={700}
          fontSize={pt(14)}
          color={C_BG_DARK}
          bgColor={C_GOLD}
          borderColor={null}
          padX={16}
          padY={6}
          opacity={peakA}
        >
          MAX: 1.0 BIT
        </Pill>
      )}
    </AbsoluteFill>
  );
};
