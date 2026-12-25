import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seg,
} from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { GlowCircleSvg } from "../components/Chrome";
import { H, STACK_LAYERS, W } from "../config";
import {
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

const CX = W / 2;
const HORIZON_Y = 665;

const LEGEND = [
  { name: "Transistor", color: C_GOLD },
  { name: "Bits", color: C_SKY },
  { name: "ECC", color: C_CORAL },
  { name: "UNIX", color: C_TEAL },
  { name: "C / C++", color: C_GOLD },
  { name: "CNN", color: C_INDIGO },
  { name: "UTF-8", color: C_TEAL },
] as const;

export const S12Closing: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const morph = easeInOutCubic(seg(lt, 4.0, 5.2));
  const towerA = 1.0 - easeOutCubic(seg(lt, 4.1, 4.9));
  const titleA = easeOutCubic(seg(lt, 4.9, 5.8));
  const legA = easeOutCubic(seg(lt, 5.5, 6.4));

  const barW = 780;
  const barH = 66;
  const gap = 12;
  const topY = 195;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Phase 1: 7 layers drop into a unified vertical tower (0..5s) */}
      {towerA > 0.01 &&
        STACK_LAYERS.map((layer, i) => {
          const delay = (6 - i) * 0.14;
          const u = easeOutBack(seg(lt, 0.25 + delay, 0.95 + delay));
          const yTarget = topY + i * (barH + gap);
          const yCur = lerp(yTarget - 110, yTarget, u);
          const ba = easeOutCubic(seg(lt, 0.2 + delay, 0.6 + delay)) * towerA;
          if (ba <= 0.005) return null;
          return (
            <div
              key={layer.label}
              style={{
                position: "absolute",
                left: CX - barW / 2,
                top: yCur,
                width: barW,
                height: barH,
                borderRadius: 14,
                backgroundColor: C_CARD,
                border: `2.4px solid ${layer.color}`,
                boxSizing: "border-box",
                opacity: ba,
              }}
            >
              {/* Colored accent bar */}
              <div
                style={{
                  position: "absolute",
                  left: 12,
                  top: 12,
                  width: 12,
                  height: barH - 24,
                  borderRadius: 6,
                  backgroundColor: layer.color,
                }}
              />
              {/* Layer number */}
              <div
                style={{
                  position: "absolute",
                  left: 42,
                  top: barH / 2,
                  transform: "translateY(-50%)",
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(14),
                  color: layer.color,
                  whiteSpace: "nowrap",
                }}
              >
                LAYER {i + 1}
              </div>
              {/* Layer label */}
              <div
                style={{
                  position: "absolute",
                  left: 150,
                  top: barH / 2,
                  transform: "translateY(-50%)",
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(21),
                  color: C_INK,
                  whiteSpace: "nowrap",
                }}
              >
                {layer.label}
              </div>
              {/* Year */}
              <div
                style={{
                  position: "absolute",
                  right: 28,
                  top: barH / 2,
                  transform: "translateY(-50%)",
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(16),
                  color: C_MUTED,
                  whiteSpace: "nowrap",
                }}
              >
                {layer.year}
              </div>
            </div>
          );
        })}

      {/* Phase 2: Iconic Mid-Century Bell Labs Murray Hill Silhouette + End Title */}
      {morph > 0.01 && (
        <>
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: "absolute", inset: 0, display: "block" }}
          >
            {/* Warm hero glow */}
            <GlowCircleSvg
              id="s12-hero-glow"
              cx={CX}
              cy={470}
              r={560}
              color={C_GOLD}
              alpha={0.16 * morph}
            />

            {/* Glowing horizon line */}
            <line
              x1={CX - 560 * morph}
              y1={HORIZON_Y}
              x2={CX + 560 * morph}
              y2={HORIZON_Y}
              stroke={C_GOLD}
              strokeWidth={3}
              opacity={morph * 0.85}
            />

            <g opacity={morph}>
              {/* Left & right wings */}
              <rect
                x={CX - 440}
                y={HORIZON_Y - 115}
                width={210}
                height={115}
                rx={4}
                fill={C_CARD_HI}
                stroke={C_STROKE}
                strokeWidth={2}
              />
              <rect
                x={CX + 230}
                y={HORIZON_Y - 115}
                width={210}
                height={115}
                rx={4}
                fill={C_CARD_HI}
                stroke={C_STROKE}
                strokeWidth={2}
              />

              {/* Central modernist tower block */}
              <rect
                x={CX - 230}
                y={HORIZON_Y - 195}
                width={460}
                height={195}
                rx={4}
                fill={C_CARD}
                stroke={C_GOLD}
                strokeWidth={2.4}
              />

              {/* Upper glass penthouse */}
              <rect
                x={CX - 140}
                y={HORIZON_Y - 238}
                width={280}
                height={43}
                rx={4}
                fill={C_CARD_HI}
                stroke={C_GOLD}
                strokeWidth={2}
              />

              {/* Central warm golden window grids */}
              {Array.from({ length: 3 }, (_, row) =>
                Array.from({ length: 10 }, (__, col) => {
                  const lit = (row + col) % 3 !== 0;
                  return (
                    <rect
                      key={`cw-${row}-${col}`}
                      x={CX - 205 + col * 42}
                      y={HORIZON_Y - 170 + row * 50}
                      width={28}
                      height={30}
                      rx={3}
                      fill={lit ? C_GOLD : C_TEAL}
                      opacity={lit ? 0.65 : 0.25}
                    />
                  );
                }),
              )}

              {/* Wing windows */}
              {[CX - 415, CX + 255].map((sideX, si) =>
                Array.from({ length: 2 }, (_, row) =>
                  Array.from({ length: 4 }, (__, col) => (
                    <rect
                      key={`ww-${si}-${row}-${col}`}
                      x={sideX + col * 42}
                      y={HORIZON_Y - 92 + row * 44}
                      width={28}
                      height={26}
                      rx={3}
                      fill={C_GOLD}
                      opacity={0.35}
                    />
                  )),
                ),
              )}

              {/* Stylized flank trees */}
              {[
                { tx: CX - 500, tr: 36 },
                { tx: CX - 472, tr: 26 },
                { tx: CX + 474, tr: 28 },
                { tx: CX + 505, tr: 38 },
              ].map((t, ti) => (
                <circle
                  key={`tree-${ti}`}
                  cx={t.tx}
                  cy={HORIZON_Y - t.tr}
                  r={t.tr}
                  fill={hexRgba(C_TEAL, 0.28)}
                />
              ))}
            </g>
          </svg>

          {/* Hero end titles */}
          <div
            style={{
              position: "absolute",
              left: CX,
              top: 260,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: pt(68),
              color: C_INK,
              opacity: titleA,
              letterSpacing: "0.02em",
              whiteSpace: "nowrap",
            }}
          >
            BELL LABS
          </div>
          <div
            style={{
              position: "absolute",
              left: CX,
              top: 336,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_MONO,
              fontWeight: 600,
              fontSize: pt(19),
              color: C_GOLD,
              opacity: titleA,
              whiteSpace: "nowrap",
            }}
          >
            1947 — 1992 &nbsp;•&nbsp; THE ARCHITECTURE OF COMPUTER SCIENCE
          </div>

          {/* 7 evenly spaced legend chips below horizon */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 720,
              transform: "translateY(-50%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 46,
              opacity: legA,
            }}
          >
            {LEGEND.map((item) => (
              <div
                key={item.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    backgroundColor: item.color,
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontWeight: 600,
                    fontSize: pt(14),
                    color: C_MUTED,
                  }}
                >
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
