import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeOutCubic, lerp, seg } from "../../../shared/easing";
import { FONT_MONO } from "../../../shared/fonts";
import { GlowCircleSvg } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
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

const DIGIT_7: readonly (readonly number[])[] = [
  [0, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 1, 1, 0],
  [0, 0, 0, 1, 1, 0, 0],
  [0, 0, 1, 1, 0, 0, 0],
  [0, 0, 1, 0, 0, 0, 0],
  [0, 1, 1, 0, 0, 0, 0],
  [0, 1, 0, 0, 0, 0, 0],
];

const GX = 175;
const GY = 255;
const CELL = 54;
const GRID_W = 7 * CELL;

const BASE_Y = 485;
const LAYERS = [
  { x: 725, offsets: [-120, -40, 40, 120], color: C_TEAL, name: "CONV" },
  { x: 960, offsets: [-145, -72, 0, 72, 145], color: C_INDIGO, name: "POOL" },
  { x: 1195, offsets: [-110, -37, 37, 110], color: C_SKY, name: "DENSE" },
] as const;

const OX = 1365;
const OY = 200;
const OW = 390;
const OH = 585;
const PROBS = [0.001, 0.002, 0.001, 0.001, 0.0, 0.0, 0.0, 0.994, 0.001, 0.0];

export const S10Cnn: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const a = easeOutCubic(seg(lt, 0.1, 0.6));
  const scanU = clamp01(seg(lt, 0.6, 5.2));
  const posIdx = Math.floor(scanU * 24.999);
  const kr = Math.floor(posIdx / 5);
  const kc = posIdx % 5;
  const kx = GX + kc * CELL;
  const ky = GY + kr * CELL;

  const pulsePhase = (lt * 1.1) % 1.0;
  const confU = easeOutCubic(seg(lt, 4.6, 6.2));

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        {/* Left input image card */}
        <rect
          x={GX - 24}
          y={GY - 58}
          width={GRID_W + 48}
          height={GRID_W + 92}
          rx={22}
          fill={C_CARD}
          stroke={C_STROKE}
          strokeWidth={2.2}
          opacity={a}
        />

        {/* 7x7 pixel cells */}
        {DIGIT_7.map((row, r) =>
          row.map((val, c) => (
            <rect
              key={`px-${r}-${c}`}
              x={GX + c * CELL + 2}
              y={GY + r * CELL + 2}
              width={CELL - 4}
              height={CELL - 4}
              rx={7}
              fill={val ? C_INK : C_BG_DARK}
              stroke={C_STROKE}
              strokeWidth={1}
              opacity={a * (val ? 0.95 : 0.7)}
            />
          )),
        )}

        {/* Sliding 3x3 Convolution Kernel Box */}
        {lt < 5.6 && (
          <rect
            x={kx - 2}
            y={ky - 2}
            width={3 * CELL + 4}
            height={3 * CELL + 4}
            rx={10}
            fill={hexRgba(C_GOLD, 0.18)}
            stroke={C_GOLD}
            strokeWidth={4}
          />
        )}

        {/* Connector beam from input grid to CONV layer */}
        {LAYERS[0].offsets.map((offY, idx) => (
          <line
            key={`beam-${idx}`}
            x1={GX + GRID_W + 8}
            y1={BASE_Y + offY * 0.45}
            x2={LAYERS[0].x - 24}
            y2={BASE_Y + offY}
            stroke={C_GOLD}
            strokeWidth={2.2}
            opacity={0.55 * a}
          />
        ))}

        {/* Weighted edges + traveling signal pulses */}
        {LAYERS.slice(0, -1).map((layer0, li) => {
          const layer1 = LAYERS[li + 1];
          return layer0.offsets.map((y0, i0) =>
            layer1.offsets.map((y1, i1) => {
              const showPulse = (i0 + i1) % 3 === 0 && lt >= 1.2;
              const tp = showPulse ? (pulsePhase + i0 * 0.17 + li * 0.31) % 1.0 : 0;
              return (
                <g key={`e-${li}-${i0}-${i1}`}>
                  <line
                    x1={layer0.x + 20}
                    y1={BASE_Y + y0}
                    x2={layer1.x - 20}
                    y2={BASE_Y + y1}
                    stroke={C_STROKE}
                    strokeWidth={1.6}
                    opacity={0.65 * a}
                  />
                  {showPulse && (
                    <circle
                      cx={lerp(layer0.x + 20, layer1.x - 20, tp)}
                      cy={lerp(BASE_Y + y0, BASE_Y + y1, tp)}
                      r={4.2}
                      fill={layer0.color}
                      opacity={0.9}
                    />
                  )}
                </g>
              );
            }),
          );
        })}

        {/* Layer nodes */}
        {LAYERS.map((layer, li) =>
          layer.offsets.map((oy, idx) => {
            const ny = BASE_Y + oy;
            const act = 0.55 + 0.45 * Math.sin(lt * 4.5 + idx * 1.3 + layer.x * 0.01);
            return (
              <g key={`n-${li}-${idx}`}>
                <GlowCircleSvg
                  id={`s10-node-glow-${li}-${idx}`}
                  cx={layer.x}
                  cy={ny}
                  r={34}
                  color={layer.color}
                  alpha={0.22 * act * a}
                />
                <circle
                  cx={layer.x}
                  cy={ny}
                  r={21}
                  fill={C_BG_DARK}
                  stroke={layer.color}
                  strokeWidth={3.2}
                  opacity={a}
                />
                <circle
                  cx={layer.x}
                  cy={ny}
                  r={8 * act + 3}
                  fill={layer.color}
                  opacity={0.85 * a}
                />
              </g>
            );
          }),
        )}

        {/* Right output classification card */}
        <rect
          x={OX}
          y={OY}
          width={OW}
          height={OH}
          rx={22}
          fill={C_CARD}
          stroke={C_STROKE}
          strokeWidth={2.2}
          opacity={a}
        />

        {/* Probability tracks & bars */}
        {PROBS.map((targetP, d) => {
          const ry = OY + 76 + d * 48;
          const isWin = d === 7;
          const curP = isWin
            ? targetP * confU
            : lerp(0.08 + (0.06 * ((d * 3) % 5)) / 5.0, targetP, confU) *
              seg(lt, 0.8, 1.5);
          const barX = OX + 66;
          const barMaxW = 224;
          const fw = Math.max(6, barMaxW * curP);
          const col = isWin && confU > 0.3 ? C_GOLD : C_INDIGO;
          return (
            <g key={`bar-${d}`}>
              <rect
                x={barX}
                y={ry + 4}
                width={barMaxW}
                height={22}
                rx={8}
                fill={C_BG_DARK}
                opacity={a}
              />
              <rect
                x={barX}
                y={ry + 4}
                width={fw}
                height={22}
                rx={8}
                fill={col}
                opacity={a}
              />
            </g>
          );
        })}
      </svg>

      {/* Left grid titles */}
      <div
        style={{
          position: "absolute",
          left: GX + GRID_W / 2,
          top: GY - 26,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: pt(15),
          color: C_INDIGO,
          opacity: a,
          whiteSpace: "nowrap",
        }}
      >
        INPUT IMAGE (7×7)
      </div>
      <div
        style={{
          position: "absolute",
          left: GX + GRID_W / 2,
          top: GY + GRID_W + 18,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(13),
          color: C_GOLD,
          opacity: a,
          whiteSpace: "nowrap",
        }}
      >
        3×3 KERNEL SCAN
      </div>

      {/* Layer column titles */}
      {LAYERS.map((layer) => (
        <div
          key={`lbl-${layer.name}`}
          style={{
            position: "absolute",
            left: layer.x,
            top: 260,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: pt(14),
            color: layer.color,
            opacity: a,
          }}
        >
          {layer.name}
        </div>
      ))}

      {/* Prediction card header */}
      <div
        style={{
          position: "absolute",
          left: OX + OW / 2,
          top: OY + 38,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: pt(15),
          color: C_GOLD,
          opacity: a,
        }}
      >
        PREDICTION
      </div>

      {/* Digit labels & percentages */}
      {PROBS.map((targetP, d) => {
        const ry = OY + 76 + d * 48;
        const isWin = d === 7;
        const curP = isWin
          ? targetP * confU
          : lerp(0.08 + (0.06 * ((d * 3) % 5)) / 5.0, targetP, confU) *
            seg(lt, 0.8, 1.5);
        const hi = isWin && confU > 0.3;
        const showDec = isWin && confU > 0.35;
        return (
          <React.Fragment key={`plbl-${d}`}>
            <div
              style={{
                position: "absolute",
                left: OX + 38,
                top: ry + 14,
                transform: "translate(-50%, -50%)",
                fontFamily: FONT_MONO,
                fontWeight: 700,
                fontSize: pt(19),
                color: hi ? C_GOLD : C_MUTED,
                opacity: a,
              }}
            >
              {d}
            </div>
            <div
              style={{
                position: "absolute",
                left: OX + 334,
                top: ry + 14,
                transform: "translate(-50%, -50%)",
                fontFamily: FONT_MONO,
                fontWeight: showDec ? 700 : 600,
                fontSize: showDec ? pt(16) : pt(13),
                color: showDec ? C_GOLD : C_MUTED,
                opacity: showDec ? a : a * 0.7,
                whiteSpace: "nowrap",
              }}
            >
              {showDec ? `${(curP * 100).toFixed(1)}%` : `${Math.round(curP * 100)}%`}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
