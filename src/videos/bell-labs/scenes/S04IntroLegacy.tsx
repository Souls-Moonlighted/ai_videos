import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeOutBack, easeOutCubic, lerp, seg } from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { ArrowHeadSvg, GlowCircleSvg } from "../components/Chrome";
import { H, STACK_LAYERS, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
  C_CARD_HI,
  C_CORAL,
  C_GOLD,
  C_INDIGO,
  C_INK,
  C_MUTED,
  C_SKY,
  C_STROKE,
  C_TEAL,
  hexRgba,
  pt,
} from "../palette";

const NobelMedallion: React.FC<{ id: string; pulse: number; alpha: number }> = ({
  id,
  pulse,
  alpha,
}) => (
  <svg width={180} height={180} viewBox="-90 -90 180 180" style={{ overflow: "visible" }}>
    <GlowCircleSvg id={id} cx={0} cy={0} r={78 + pulse * 8} color={C_GOLD} alpha={0.22 * alpha} />
    <polygon points="-24,28 -38,70 -18,60 -4,72 -4,32" fill={hexRgba(C_CORAL, 0.82)} />
    <polygon points="24,28 38,70 18,60 4,72 4,32" fill={hexRgba(C_CORAL, 0.82)} />
    <circle cx={0} cy={0} r={48} fill={hexRgba(C_GOLD, 0.2)} stroke={C_GOLD} strokeWidth={3.4} />
    <circle
      cx={0}
      cy={0}
      r={38}
      fill="none"
      stroke={hexRgba(C_GOLD, 0.72)}
      strokeWidth={1.8}
      strokeDasharray="5 5"
    />
    <polygon
      points={Array.from({ length: 10 }, (_, k) => {
        const ang = -Math.PI / 2 + (k * Math.PI) / 5;
        const rad = k % 2 === 0 ? 22 : 9.5;
        return `${Math.cos(ang) * rad},${Math.sin(ang) * rad}`;
      }).join(" ")}
      fill={C_GOLD}
    />
  </svg>
);

const TuringEmblem: React.FC<{ id: string; pulse: number; alpha: number }> = ({
  id,
  pulse,
  alpha,
}) => {
  const octPts = Array.from({ length: 8 }, (_, k) => {
    const ang = Math.PI / 8 + (k * Math.PI) / 4;
    return `${Math.cos(ang) * 50},${Math.sin(ang) * 50}`;
  }).join(" ");
  const pedR = 24;
  const px0 = Math.cos(0.75 * Math.PI) * pedR;
  const py0 = 10 + Math.sin(0.75 * Math.PI) * pedR;
  const px1 = Math.cos(0.25 * Math.PI) * pedR;
  const py1 = 10 + Math.sin(0.25 * Math.PI) * pedR;

  return (
    <svg width={180} height={180} viewBox="-90 -90 180 180" style={{ overflow: "visible" }}>
      <GlowCircleSvg id={id} cx={0} cy={0} r={78 + pulse * 8} color={C_INDIGO} alpha={0.24 * alpha} />
      <polygon points={octPts} fill={hexRgba(C_INDIGO, 0.18)} stroke={C_INDIGO} strokeWidth={3.2} />
      <rect x={-36} y={-12} width={72} height={24} rx={6} fill={C_BG_DARK} stroke={hexRgba(C_SKY, 0.95)} strokeWidth={2} />
      <line x1={-12} y1={-12} x2={-12} y2={12} stroke={hexRgba(C_SKY, 0.55)} strokeWidth={1.4} />
      <line x1={12} y1={-12} x2={12} y2={12} stroke={hexRgba(C_SKY, 0.55)} strokeWidth={1.4} />
      {[
        { bx: -24, bit: "0" },
        { bx: 0, bit: "1" },
        { bx: 24, bit: "0" },
      ].map(({ bx, bit }) => (
        <text
          key={bx}
          x={bx}
          y={0}
          fill={bit === "1" ? C_INK : C_MUTED}
          fontFamily={FONT_MONO}
          fontWeight={600}
          fontSize={pt(14)}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {bit}
        </text>
      ))}
      <polygon points="0,-16 -8,-28 8,-28" fill={C_INDIGO} />
      <path d={`M ${px1} ${py1} A ${pedR} ${pedR} 0 0 1 ${px0} ${py0}`} fill="none" stroke={C_INDIGO} strokeWidth={3} />
    </svg>
  );
};

const PatentCircuit: React.FC<{ id: string; pulse: number; alpha: number }> = ({
  id,
  pulse,
  alpha,
}) => (
  <svg width={180} height={180} viewBox="-90 -90 180 180" style={{ overflow: "visible" }}>
    <GlowCircleSvg id={id} cx={0} cy={0} r={78 + pulse * 8} color={C_TEAL} alpha={0.22 * alpha} />
    <g stroke={hexRgba(C_TEAL, 0.9)} strokeWidth={3} strokeLinecap="round">
      {[-20, -7, 7, 20].map((off) => (
        <React.Fragment key={off}>
          <line x1={off} y1={-34} x2={off} y2={-48} />
          <line x1={off} y1={34} x2={off} y2={48} />
          <line x1={-34} y1={off} x2={-48} y2={off} />
          <line x1={34} y1={off} x2={48} y2={off} />
        </React.Fragment>
      ))}
    </g>
    <rect x={-34} y={-34} width={68} height={68} rx={12} fill={hexRgba(C_TEAL, 0.16)} stroke={C_TEAL} strokeWidth={3} />
    <rect x={-18} y={-18} width={36} height={36} rx={6} fill={C_BG_DARK} stroke={hexRgba(C_GOLD, 0.9)} strokeWidth={2} />
    <circle cx={0} cy={0} r={6.5} fill={C_TEAL} />
  </svg>
);

export const S04IntroLegacy: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const cx = W / 2;
  const eyA = easeOutCubic(seg(lt, 0.15, 0.7));
  const lineU = easeOutCubic(seg(lt, 0.25, 0.85));

  const stats = [
    {
      kind: "nobel" as const,
      target: 10,
      suffix: "+",
      comma: false,
      numSize: pt(84),
      title: "NOBEL PRIZES",
      desc: "From the transistor to cosmic\nmicrowave background radiation",
      col: C_GOLD,
      tIn: 0.45,
      tCount0: 0.75,
      tCount1: 2.0,
    },
    {
      kind: "turing" as const,
      target: 5,
      suffix: "",
      comma: false,
      numSize: pt(84),
      title: "TURING AWARDS",
      desc: "Computing's highest honor—Hamming,\nThompson, Ritchie, LeCun & more",
      col: C_INDIGO,
      tIn: 1.65,
      tCount0: 1.95,
      tCount1: 3.3,
    },
    {
      kind: "patent" as const,
      target: 30000,
      suffix: "+",
      comma: true,
      numSize: pt(72),
      title: "PATENTS GRANTED",
      desc: "Averaging more than one patent\nevery single day for decades",
      col: C_TEAL,
      tIn: 2.85,
      tCount0: 3.15,
      tCount1: 4.6,
    },
  ];

  const cw = 496;
  const ch = 444;
  const cgap = 36;
  const xStart = cx - (3 * cw + 2 * cgap) / 2;
  const yTop = 224;

  const barU = easeOutCubic(seg(lt, 4.65, 5.3));
  const beaconP = 0.5 + 0.5 * Math.sin(lt * 5.0);
  const slideU = ((lt - 4.65) * 1.1) % 1.0;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* 1. Eyebrow */}
      <div
        style={{
          position: "absolute",
          left: cx,
          top: 174,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(16),
          color: C_MUTED,
          opacity: eyA,
          whiteSpace: "nowrap",
        }}
      >
        A CENTURY OF BREAKTHROUGHS INSIDE ONE LABORATORY
      </div>
      <div
        style={{
          position: "absolute",
          left: cx - 210 * lineU,
          top: 197,
          width: 420 * lineU,
          height: 2,
          backgroundColor: hexRgba(C_INDIGO, eyA * 0.65),
        }}
      />

      {/* 2. Three stat cards */}
      {stats.map((st, i) => {
        const uIn = easeOutBack(seg(lt, st.tIn, st.tIn + 0.62));
        const ca = easeOutCubic(seg(lt, st.tIn, st.tIn + 0.36));
        if (ca <= 0.01) return null;

        const x0 = xStart + i * (cw + cgap);
        const cardCx = x0 + cw / 2;
        const cardCy = yTop + ch / 2;
        const sc = lerp(0.9, 1.0, clamp01(uIn));
        const yOff = (1.0 - uIn) * 28;
        const pulse = 0.5 + 0.5 * Math.sin((lt - st.tIn) * 2.8 + i);
        const peakU = seg(lt, st.tCount1, st.tCount1 + 0.7);
        const cu = easeOutCubic(seg(lt, st.tCount0, st.tCount1));
        const val = Math.round(st.target * cu);
        const numStr = (st.comma ? val.toLocaleString("en-US") : String(val)) + (cu >= 0.99 ? st.suffix : "");

        return (
          <div
            key={st.title}
            style={{
              position: "absolute",
              left: cardCx - cw / 2,
              top: cardCy - ch / 2 + yOff,
              width: cw,
              height: ch,
              borderRadius: 24,
              backgroundColor: C_CARD,
              border: `2.4px solid ${st.col}`,
              boxSizing: "border-box",
              transform: `scale(${sc})`,
              opacity: ca,
            }}
          >
            {/* Top accent bar */}
            <div
              style={{
                position: "absolute",
                left: 24,
                top: 16,
                width: cw - 48,
                height: 6,
                borderRadius: 3,
                backgroundColor: st.col,
                opacity: 0.92,
              }}
            />

            {/* Celebration ring at peak */}
            {peakU > 0 && peakU < 1 && (
              <svg
                width={260}
                height={260}
                viewBox="-130 -130 260 260"
                style={{
                  position: "absolute",
                  left: cw / 2 - 130,
                  top: ch / 2 - 108 - 130,
                  pointerEvents: "none",
                }}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={lerp(36, 96, easeOutCubic(peakU))}
                  fill="none"
                  stroke={st.col}
                  strokeWidth={2.5}
                  strokeOpacity={(1.0 - peakU) * 0.55}
                />
              </svg>
            )}

            {/* Vector icon */}
            <div
              style={{
                position: "absolute",
                left: cw / 2 - 90,
                top: ch / 2 - 108 - 90,
              }}
            >
              {st.kind === "nobel" && <NobelMedallion id="s04-g-nobel" pulse={pulse} alpha={ca} />}
              {st.kind === "turing" && <TuringEmblem id="s04-g-turing" pulse={pulse} alpha={ca} />}
              {st.kind === "patent" && <PatentCircuit id="s04-g-patent" pulse={pulse} alpha={ca} />}
            </div>

            {/* Counting number */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: ch / 2 + 22,
                transform: "translateY(-50%)",
                textAlign: "center",
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: st.numSize,
                color: st.col,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {numStr}
            </div>

            {/* Divider */}
            <div
              style={{
                position: "absolute",
                left: cw / 2 - 140,
                top: ch / 2 + 82,
                width: 280,
                height: 1.6,
                backgroundColor: hexRgba(C_STROKE, 0.95),
              }}
            />

            {/* Title */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: ch / 2 + 114,
                transform: "translateY(-50%)",
                textAlign: "center",
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(24),
                color: C_INK,
                whiteSpace: "nowrap",
              }}
            >
              {st.title}
            </div>

            {/* Description */}
            <div
              style={{
                position: "absolute",
                left: (cw - 420) / 2,
                width: 420,
                top: ch / 2 + 166,
                transform: "translateY(-50%)",
                textAlign: "center",
                fontFamily: FONT_SANS,
                fontWeight: 400,
                fontSize: pt(15),
                color: C_MUTED,
                opacity: 0.95,
                whiteSpace: "pre-line",
                lineHeight: 1.38,
              }}
            >
              {st.desc}
            </div>
          </div>
        );
      })}

      {/* 3. Bottom transition bar */}
      {barU > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 180,
            top: 706 + (1.0 - barU) * 24,
            width: 1560,
            height: 96,
            borderRadius: 24,
            background: `linear-gradient(90deg, ${hexRgba(C_GOLD, 0.1)} 0%, ${hexRgba(C_INDIGO, 0.06)} 50%, ${hexRgba(C_TEAL, 0.1)} 100%), ${C_CARD_HI}`,
            border: `2.2px solid ${C_GOLD}`,
            boxSizing: "border-box",
            opacity: barU,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: 40,
            paddingRight: 34,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {/* Beacon dot */}
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: C_GOLD,
                boxShadow: `0 0 ${14 + beaconP * 8}px ${hexRgba(C_GOLD, 0.65)}`,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontWeight: 600,
                fontSize: pt(19),
                color: C_GOLD,
                whiteSpace: "nowrap",
              }}
            >
              NOW PEELING BACK
            </span>
            {/* Animated arrow track */}
            <svg width={94} height={24} viewBox="0 -12 94 24" style={{ flexShrink: 0 }}>
              <line x1={0} y1={0} x2={82} y2={0} stroke={hexRgba(C_GOLD, 0.85)} strokeWidth={3.2} />
              <ArrowHeadSvg x={88} y={0} size={12} color={C_GOLD} />
              <circle cx={lerp(0, 82, slideU)} cy={0} r={4.2} fill={C_INK} fillOpacity={0.95} />
            </svg>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(27),
                color: C_INK,
                whiteSpace: "nowrap",
              }}
            >
              7 LAYERS OF COMPUTER SCIENCE
            </span>
          </div>

          {/* 7 mini layer chips */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {STACK_LAYERS.map((layer, k) => {
              const lu = easeOutBack(seg(lt, 4.85 + k * 0.08, 5.25 + k * 0.08));
              const la = easeOutCubic(seg(lt, 4.85 + k * 0.08, 5.1 + k * 0.08));
              return (
                <div
                  key={layer.label}
                  style={{
                    width: 40,
                    height: 42,
                    borderRadius: 10,
                    backgroundColor: C_BG_DARK,
                    border: `2px solid ${layer.color}`,
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_MONO,
                    fontWeight: 600,
                    fontSize: pt(14),
                    color: layer.color,
                    opacity: la,
                    transform: `scale(${lerp(0.6, 1.0, clamp01(lu))})`,
                  }}
                >
                  {`0${k + 1}`}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
