import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutBack, easeOutCubic, lerp, seg } from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { GlowCircleSvg, Pill } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
  C_CORAL,
  C_EMERALD,
  C_GOLD,
  C_INDIGO,
  C_INK,
  C_MUTED,
  C_STROKE,
  C_TEAL,
  hexRgba,
  lerpHex,
  pt,
} from "../palette";

const CX = 780;
const CY = 495;
const RAD = 186;
const D = 112;
const C_P1 = { x: CX - D * 0.88, y: CY - D * 0.52 };
const C_P2 = { x: CX + D * 0.88, y: CY - D * 0.52 };
const C_P3 = { x: CX, y: CY + D * 0.94 };

const PX = 1235;
const PY = 240;
const PW = 520;
const PH = 490;

const DIAG_ROWS = [
  { ts: "0.0s", msg: "Transmitting 7-bit codeword", color: C_TEAL, tShow: 0.2 },
  { ts: "3.0s", msg: "Noise flips bit d1:  1 → 0", color: C_CORAL, tShow: 2.95 },
  { ts: "4.6s", msg: "P1 & P2 fail → intersect = d1", color: C_GOLD, tShow: 4.6 },
  { ts: "6.5s", msg: "Bit d1 healed:  0 → 1  ✓", color: C_EMERALD, tShow: 6.45 },
] as const;

export const S09Hamming: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const isCorrupted = lt >= 3.0 && lt < 6.5;
  const parityAlert = lt >= 4.6 && lt < 6.5;
  const isRepaired = lt >= 6.5;

  const enter = easeOutBack(seg(lt, 0.15, 0.9));
  const a = easeOutCubic(seg(lt, 0.1, 0.6));
  const vennScale = lerp(0.84, 1.0, enter);

  const circles = [
    {
      ox: C_P1.x,
      oy: C_P1.y,
      baseCol: C_TEAL,
      name: "P1",
      lx: C_P1.x - 135,
      ly: C_P1.y - 135,
      alert: parityAlert,
    },
    {
      ox: C_P2.x,
      oy: C_P2.y,
      baseCol: C_GOLD,
      name: "P2",
      lx: C_P2.x + 135,
      ly: C_P2.y - 135,
      alert: parityAlert,
    },
    {
      ox: C_P3.x,
      oy: C_P3.y,
      baseCol: C_INDIGO,
      name: "P3",
      lx: C_P3.x,
      ly: C_P3.y + 216,
      alert: false,
    },
  ];

  const targetVal = isCorrupted ? "0" : "1";
  const targetCol = isCorrupted ? C_CORAL : isRepaired ? C_EMERALD : C_INK;
  const nodes = [
    { lbl: "P1", x: C_P1.x - 96, y: C_P1.y - 32, val: "1", col: C_TEAL, isTarget: false },
    { lbl: "P2", x: C_P2.x + 96, y: C_P2.y - 32, val: "0", col: C_GOLD, isTarget: false },
    { lbl: "P3", x: C_P3.x, y: C_P3.y + 96, val: "1", col: C_INDIGO, isTarget: false },
    { lbl: "d1", x: CX, y: CY - 102, val: targetVal, col: targetCol, isTarget: true },
    { lbl: "d2", x: CX - 98, y: CY + 46, val: "0", col: C_INK, isTarget: false },
    { lbl: "d3", x: CX + 98, y: CY + 46, val: "1", col: C_INK, isTarget: false },
    { lbl: "d4", x: CX, y: CY + 14, val: "0", col: C_INK, isTarget: false },
  ];

  const statusTxt = isRepaired
    ? "STATUS: DATA REPAIRED ✓"
    : isCorrupted
      ? "STATUS: ERROR DETECTED !"
      : "STATUS: PARITY VALID";
  const statusCol = isRepaired ? C_EMERALD : isCorrupted ? C_CORAL : C_TEAL;

  const zapVisible = lt >= 2.9 && lt <= 3.65;
  const zapAlpha = zapVisible ? 1.0 - seg(lt, 3.3, 3.65) : 0;
  const zx = CX;
  const zy = CY - 82;

  const sweepVisible = lt >= 6.25 && lt <= 7.25;
  const sweepU = sweepVisible ? seg(lt, 6.25, 7.25) : 0;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Scaled Venn Diagram container (locks SVG + HTML pills together) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${CX}px ${CY}px`,
          transform: `scale(${vennScale})`,
        }}
      >
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: "absolute", inset: 0, display: "block" }}
        >
          {/* 3 Venn Circles */}
          {circles.map((c) => {
            const pulse = c.alert ? 0.5 + 0.5 * Math.sin(lt * 9.0) : 0.0;
            const col = c.alert ? lerpHex(c.baseCol, C_CORAL, 0.85 * pulse) : c.baseCol;
            const fillA = c.alert ? 0.14 + 0.14 * pulse : 0.1;
            return (
              <circle
                key={c.name}
                cx={c.ox}
                cy={c.oy}
                r={RAD}
                fill={hexRgba(col, fillA * a)}
                stroke={col}
                strokeWidth={c.alert ? 5.0 : 3.2}
                strokeOpacity={(c.alert ? 0.95 : 0.72) * a}
              />
            );
          })}

          {/* 7 Hamming(7,4) nodes */}
          {nodes.map((n) => {
            const rNode = n.isTarget ? 34 : 30;
            return (
              <g key={n.lbl}>
                {n.isTarget && (isCorrupted || isRepaired) && (
                  <GlowCircleSvg
                    id="s09-target-glow"
                    cx={n.x}
                    cy={n.y}
                    r={62}
                    color={n.col}
                    alpha={0.45}
                  />
                )}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={rNode}
                  fill={C_BG_DARK}
                  stroke={n.col}
                  strokeWidth={n.isTarget ? 4.0 : 2.5}
                  opacity={a}
                />
              </g>
            );
          })}

          {/* Lightning bolt zap at t = 2.90..3.65 */}
          {zapVisible && (
            <polygon
              points={`${zx + 46},${zy - 120} ${zx - 12},${zy - 56} ${zx + 14},${zy - 52} ${zx - 22},${zy + 4} ${zx + 28},${zy - 62} ${zx + 2},${zy - 66}`}
              fill={C_CORAL}
              opacity={zapAlpha}
            />
          )}

          {/* Repair scanner sweep ring at t = 6.25..7.25 */}
          {sweepVisible && (
            <circle
              cx={CX}
              cy={CY - 102}
              r={lerp(28, 130, easeOutCubic(sweepU))}
              fill="none"
              stroke={C_EMERALD}
              strokeWidth={4.5 * (1.0 - sweepU) + 1.0}
              opacity={1.0 - sweepU}
            />
          )}
        </svg>

        {/* Parity circle pills */}
        {circles.map((c) => (
          <Pill
            key={`pill-${c.name}`}
            x={c.lx}
            y={c.ly}
            fontFamily={FONT_MONO}
            fontWeight={700}
            fontSize={pt(14)}
            color={c.alert ? C_BG_DARK : c.baseCol}
            bgColor={c.alert ? C_CORAL : C_CARD}
            borderColor={c.alert ? C_CORAL : c.baseCol}
            padX={16}
            padY={6}
            opacity={a}
          >
            {c.alert ? `${c.name}: FAIL` : `${c.name}: EVEN`}
          </Pill>
        ))}

        {/* Node value digits & labels */}
        {nodes.map((n) => {
          const rNode = n.isTarget ? 34 : 30;
          const lblY = n.lbl === "d1" ? n.y - rNode - 14 : n.y + rNode + 15;
          return (
            <React.Fragment key={`txt-${n.lbl}`}>
              <div
                style={{
                  position: "absolute",
                  left: n.x,
                  top: n.y - 2,
                  transform: "translate(-50%, -50%)",
                  fontFamily: FONT_MONO,
                  fontWeight: 700,
                  fontSize: pt(28),
                  color: n.col,
                  opacity: a,
                  lineHeight: 1,
                }}
              >
                {n.val}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: n.x,
                  top: lblY,
                  transform: "translate(-50%, -50%)",
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(12),
                  color: C_MUTED,
                  opacity: a,
                  lineHeight: 1,
                }}
              >
                {n.lbl}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Right-side diagnostic status panel */}
      <div
        style={{
          position: "absolute",
          left: PX,
          top: PY,
          width: PW,
          height: PH,
          borderRadius: 24,
          backgroundColor: C_CARD,
          border: `2.2px solid ${C_STROKE}`,
          boxSizing: "border-box",
          opacity: a,
        }}
      >
        {/* Title */}
        <div
          style={{
            position: "absolute",
            left: PW / 2,
            top: 44,
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: pt(17),
            color: C_GOLD,
            whiteSpace: "nowrap",
          }}
        >
          HAMMING(7,4) DIAGNOSTIC
        </div>

        {/* Diagnostic rows */}
        {DIAG_ROWS.map((row, i) => {
          const ru = easeOutCubic(seg(lt, row.tShow, row.tShow + 0.4));
          const ry = 115 + i * 74;
          const rowOpacity = 0.25 + 0.75 * ru;
          return (
            <div
              key={row.ts}
              style={{
                position: "absolute",
                left: 34,
                top: ry - 26,
                width: PW - 68,
                height: 56,
                borderRadius: 14,
                backgroundColor: C_BG_DARK,
                border: `${ru > 0.2 ? 2 : 1}px solid ${row.color}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                paddingLeft: 20,
                paddingRight: 16,
                gap: 16,
                opacity: rowOpacity,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(14),
                  color: row.color,
                  minWidth: 48,
                  whiteSpace: "nowrap",
                }}
              >
                {row.ts}
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(16),
                  color: C_INK,
                  whiteSpace: "nowrap",
                }}
              >
                {row.msg}
              </span>
            </div>
          );
        })}

        {/* Status badge bottom */}
        <Pill
          x={PW / 2}
          y={PH - 52}
          fontFamily={FONT_MONO}
          fontWeight={700}
          fontSize={pt(16)}
          color={C_BG_DARK}
          bgColor={statusCol}
          borderColor={null}
          padX={28}
          padY={12}
        >
          {statusTxt}
        </Pill>
      </div>
    </AbsoluteFill>
  );
};
