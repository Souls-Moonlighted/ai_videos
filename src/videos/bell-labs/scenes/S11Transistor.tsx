import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOutCubic, easeOutCubic, lerp, seg } from "../../../shared/easing";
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
  C_STROKE,
  C_TEAL,
  hexRgba,
  lerpHex,
  pt,
} from "../palette";

const VX = 350;
const VY = 480;
const CX_M = 1365;
const CY_M = 480;
const DIE_S = 310;
const DIE_X = CX_M - 155;
const DIE_Y = CY_M - 165;
const COLS = 10;
const G_PAD = 24;
const G_CELL = (DIE_S - G_PAD * 2) / COLS;

export const S11Transistor: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const a = easeOutCubic(seg(lt, 0.1, 0.6));
  const slideU = easeInOutCubic(seg(lt, 5.1, 6.0));
  const chipA = easeOutCubic(seg(lt, 5.95, 6.65));

  const vtA = a * (1.0 - easeOutCubic(seg(lt, 4.9, 5.5)));
  const xu = easeOutCubic(seg(lt, 1.5, 2.0));

  const tx = lerp(1100, 480, slideU);
  const ty = 480;
  const tScale = lerp(1.0, 0.72, slideU);
  const isOn = lt >= 1.2 ? Math.floor((lt - 1.2) / 0.9) % 2 === 0 : false;
  const wireCol = isOn ? C_EMERALD : C_MUTED;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Static / outer SVG layer: Vacuum Tube & Microchip Reveal */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        {/* Left: Bulky 1940s Vacuum Tube */}
        {vtA > 0.02 && (
          <g opacity={vtA}>
            <rect
              x={VX - 155}
              y={VY - 230}
              width={310}
              height={460}
              rx={24}
              fill={C_CARD}
              stroke={C_CORAL}
              strokeWidth={2}
              opacity={0.85}
            />
            {/* Glass bulb */}
            <rect
              x={VX - 56}
              y={VY - 130}
              width={112}
              height={220}
              rx={56}
              fill={hexRgba(C_CORAL, 0.12)}
              stroke={hexRgba(C_INK, 0.65)}
              strokeWidth={3}
            />
            {/* Glowing orange filament */}
            <polyline
              points={`${VX - 16},${VY + 70} ${VX - 16},${VY - 50} ${VX},${VY - 72} ${VX + 16},${VY - 50} ${VX + 16},${VY + 70}`}
              fill="none"
              stroke={hexRgba(C_CORAL, 0.9)}
              strokeWidth={4}
            />
            {/* Metal base */}
            <rect
              x={VX - 62}
              y={VY + 82}
              width={124}
              height={52}
              rx={8}
              fill={C_STROKE}
              stroke={C_MUTED}
              strokeWidth={2}
            />
            {/* Pins */}
            {[-36, -12, 12, 36].map((p) => (
              <line
                key={`pin-${p}`}
                x1={VX + p}
                y1={VY + 134}
                x2={VX + p}
                y2={VY + 166}
                stroke={C_MUTED}
                strokeWidth={5}
              />
            ))}
            {/* Cross-out slash */}
            {xu > 0.01 && (
              <line
                x1={VX - 95}
                y1={VY - 120}
                x2={lerp(VX - 95, VX + 95, xu)}
                y2={lerp(VY - 120, VY + 120, xu)}
                stroke={C_CORAL}
                strokeWidth={7}
                strokeLinecap="round"
                opacity={xu}
              />
            )}
          </g>
        )}

        {/* Right: Bridge arrow & Modern Silicon Microchip Grid */}
        {chipA > 0.02 && (
          <g opacity={chipA}>
            <line
              x1={770}
              y1={480}
              x2={905}
              y2={480}
              stroke={C_GOLD}
              strokeWidth={4.5}
            />
            <ArrowHeadSvg x={912} y={480} angleDeg={0} size={14} color={C_GOLD} />

            {/* Outer card */}
            <rect
              x={CX_M - 375}
              y={CY_M - 250}
              width={750}
              height={500}
              rx={28}
              fill={C_CARD}
              stroke={C_TEAL}
              strokeWidth={2.6}
            />

            {/* Pins around chip die */}
            {Array.from({ length: 9 }, (_, p) => {
              const off = 27 + p * 32;
              return (
                <g key={`die-pin-${p}`} stroke={hexRgba(C_GOLD, 0.85)} strokeWidth={5}>
                  <line x1={DIE_X - 22} y1={DIE_Y + off} x2={DIE_X} y2={DIE_Y + off} />
                  <line
                    x1={DIE_X + DIE_S}
                    y1={DIE_Y + off}
                    x2={DIE_X + DIE_S + 22}
                    y2={DIE_Y + off}
                  />
                  <line x1={DIE_X + off} y1={DIE_Y - 22} x2={DIE_X + off} y2={DIE_Y} />
                  <line
                    x1={DIE_X + off}
                    y1={DIE_Y + DIE_S}
                    x2={DIE_X + off}
                    y2={DIE_Y + DIE_S + 22}
                  />
                </g>
              );
            })}

            {/* Chip die body */}
            <rect
              x={DIE_X}
              y={DIE_Y}
              width={DIE_S}
              height={DIE_S}
              rx={22}
              fill={C_BG_DARK}
              stroke={C_GOLD}
              strokeWidth={3}
            />

            {/* 10x10 pulsing transistor gates */}
            {Array.from({ length: COLS }, (_, r) =>
              Array.from({ length: COLS }, (__, c) => {
                const pulse = 0.5 + 0.5 * Math.sin(lt * 5.0 + r * 0.7 + c * 0.9);
                const gc = lerpHex(C_TEAL, C_GOLD, pulse);
                return (
                  <rect
                    key={`g-${r}-${c}`}
                    x={DIE_X + G_PAD + c * G_CELL + 3}
                    y={DIE_Y + G_PAD + r * G_CELL + 3}
                    width={G_CELL - 6}
                    height={G_CELL - 6}
                    rx={4}
                    fill={gc}
                    opacity={0.35 + 0.65 * pulse}
                  />
                );
              }),
            )}
          </g>
        )}
      </svg>

      {/* Vacuum tube labels */}
      {vtA > 0.02 && (
        <>
          <div
            style={{
              position: "absolute",
              left: VX,
              top: VY - 190,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: pt(14),
              color: C_CORAL,
              opacity: vtA,
              whiteSpace: "nowrap",
            }}
          >
            VACUUM TUBE (1940s)
          </div>
          <div
            style={{
              position: "absolute",
              left: VX,
              top: VY + 196,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: pt(15),
              color: C_MUTED,
              opacity: vtA,
              whiteSpace: "nowrap",
            }}
          >
            Hot • Fragile • Bulky
          </div>
        </>
      )}

      {/* Center: 1947 Point-Contact Transistor (scales & slides left smoothly) */}
      <div
        style={{
          position: "absolute",
          left: tx,
          top: ty,
          width: 730,
          height: 490,
          transform: `translate(-50%, -50%) scale(${tScale})`,
          opacity: a,
        }}
      >
        <svg
          width={730}
          height={490}
          viewBox="-365 -245 730 490"
          style={{ position: "absolute", inset: 0, display: "block" }}
        >
          {/* Card border */}
          <rect
            x={-365}
            y={-245}
            width={730}
            height={490}
            rx={28}
            fill={C_CARD}
            stroke={C_GOLD}
            strokeWidth={2.8}
          />

          {/* Germanium crystal slab */}
          <rect
            x={-230}
            y={48}
            width={460}
            height={88}
            rx={14}
            fill="rgb(36, 43, 56)"
            stroke={C_TEAL}
            strokeWidth={2.6}
          />

          {/* Base contact bar under crystal */}
          <rect x={-180} y={136} width={360} height={22} rx={4} fill={C_GOLD} />

          {/* Plastic triangle wedge with gold foil edge */}
          <polygon
            points="-115,-150 115,-150 0,48"
            fill="rgba(242, 199, 77, 0.16)"
            stroke={C_GOLD}
            strokeWidth={6}
          />

          {/* Emitter & Collector wires */}
          <polyline
            points="-295,-55 -120,-55 -20,48"
            fill="none"
            stroke={wireCol}
            strokeWidth={4}
          />
          <polyline
            points="295,-55 120,-55 20,48"
            fill="none"
            stroke={wireCol}
            strokeWidth={4}
          />

          {/* Flowing electron dots when ON */}
          {isOn && (
            <>
              <GlowCircleSvg
                id="s11-on-glow"
                cx={0}
                cy={48}
                r={86}
                color={C_EMERALD}
                alpha={0.45}
              />
              {Array.from({ length: 7 }, (_, k) => {
                const eu = (lt * 1.4 + k * 0.14) % 1.0;
                const ex = lerp(-240, 240, eu);
                const ey =
                  Math.abs(ex) < 90
                    ? 72
                    : lerp(48, -55, (Math.abs(ex) - 90) / 150);
                return <circle key={`el-${k}`} cx={ex} cy={ey} r={6} fill={C_EMERALD} />;
              })}
            </>
          )}
        </svg>

        {/* Card title */}
        <div
          style={{
            position: "absolute",
            left: 365,
            top: 45,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: pt(17),
            color: C_GOLD,
            whiteSpace: "nowrap",
          }}
        >
          1947 &nbsp;•&nbsp; POINT-CONTACT TRANSISTOR
        </div>

        {/* Crystal label */}
        <div
          style={{
            position: "absolute",
            left: 365,
            top: 337,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 600,
            fontSize: pt(16),
            color: C_TEAL,
            whiteSpace: "nowrap",
          }}
        >
          GERMANIUM CRYSTAL
        </div>

        {/* EMITTER & COLLECTOR labels */}
        <div
          style={{
            position: "absolute",
            left: 100,
            top: 165,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: pt(13),
            color: wireCol,
          }}
        >
          EMITTER
        </div>
        <div
          style={{
            position: "absolute",
            left: 630,
            top: 165,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: pt(13),
            color: wireCol,
          }}
        >
          COLLECTOR
        </div>

        {/* ON/OFF switch pill */}
        <Pill
          x={365}
          y={443}
          fontFamily={FONT_MONO}
          fontWeight={700}
          fontSize={pt(16)}
          color={C_BG_DARK}
          bgColor={isOn ? C_EMERALD : C_MUTED}
          borderColor={null}
          padX={28}
          padY={10}
        >
          {isOn ? "SWITCH: ON  (1)" : "SWITCH: OFF (0)"}
        </Pill>
      </div>

      {/* Microchip labels */}
      {chipA > 0.02 && (
        <>
          <div
            style={{
              position: "absolute",
              left: CX_M,
              top: CY_M - 216,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: pt(17),
              color: C_TEAL,
              opacity: chipA,
              whiteSpace: "nowrap",
            }}
          >
            TODAY &nbsp;•&nbsp; BILLIONS OF TRANSISTORS
          </div>
          <div
            style={{
              position: "absolute",
              left: CX_M,
              top: CY_M + 206,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: pt(16),
              color: C_INK,
              opacity: chipA,
              whiteSpace: "nowrap",
            }}
          >
            1947 → 100,000,000,000+ gates on a single chip
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
