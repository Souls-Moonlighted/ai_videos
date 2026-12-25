import React from "react";
import {
  AMBER,
  BG,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
  SURFACE,
  TEXT,
  mfs,
  mixHex,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";

export type TransitionRule = readonly [string, string, string, string, string];

export interface TransitionTableProps {
  rules: readonly TransitionRule[];
  x?: number;
  y?: number;
  width?: number; // Manim units
  fontSize?: number; // Manim font_size
  activeRow?: number | null;
  activeColor?: string;
  /** Optional outline-only pulse on activeRow (0..1) */
  pulse?: number;
  opacity?: number;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  style?: React.CSSProperties;
}

const HEADERS = ["State", "Read", "Write", "Move", "Next"] as const;
const COL_WEIGHTS = [0.27, 0.145, 0.145, 0.145, 0.295] as const;

/** Styled Turing machine transition table matching state_machine.py TransitionTable. */
export const TransitionTable: React.FC<TransitionTableProps> = ({
  rules,
  x = 0,
  y = 0,
  width = 5.8,
  fontSize = 17,
  activeRow = null,
  activeColor = AMBER,
  pulse = 0,
  opacity = 1,
  offsetX = 0,
  offsetY = 0,
  scale = 1,
  style,
}) => {
  const widthPx = ms(width);
  const scaleFactor = Math.max(0.75, fontSize / 17.0);
  const headerH = ms(0.44 * scaleFactor);
  const rowH = ms(0.41 * scaleFactor);
  const headerBg = mixHex(SURFACE, CYAN, 0.16);
  const altBg = mixHex(SURFACE, TEXT, 0.045);

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x) + offsetX,
        top: my(y) + offsetY,
        transform: `translate(-50%, -50%) scale(${scale})`,
        width: widthPx,
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: SURFACE,
        border: `2.4px solid ${BORDER}`,
        boxSizing: "border-box",
        opacity,
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.3)",
        ...style,
      }}
    >
      {/* Header row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: COL_WEIGHTS.map((w) => `${w * 100}%`).join(" "),
          height: headerH,
          backgroundColor: headerBg,
          borderBottom: `1.8px solid ${BORDER}`,
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        {HEADERS.map((h) => (
          <div
            key={h}
            style={{
              textAlign: "center",
              fontFamily: FONT_SANS,
              fontSize: Math.max(15, mfs(fontSize - 1.5)),
              fontWeight: 700,
              color: CYAN,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            {h}
          </div>
        ))}
      </div>

      {/* Data rows */}
      {rules.map((rule, rIdx) => {
        const isActive = activeRow === rIdx;
        const baseBg = rIdx % 2 === 0 ? SURFACE : altBg;
        return (
          <div
            key={rIdx}
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: COL_WEIGHTS.map((w) => `${w * 100}%`).join(" "),
              height: rowH,
              backgroundColor: isActive ? withAlpha(activeColor, 0.19) : baseBg,
              borderBottom: rIdx < rules.length - 1 ? `1.2px solid ${withAlpha(BORDER, 0.65)}` : "none",
              alignItems: "center",
              boxSizing: "border-box",
              boxShadow: isActive
                ? `inset 0 0 0 ${2.8 + pulse * 1.4}px ${activeColor}`
                : undefined,
            }}
          >
            {rule.map((val, cIdx) => {
              const sVal = String(val);
              let cellColor = TEXT;
              if (cIdx === 4 && sVal.toUpperCase() === "HALT") cellColor = GREEN;
              else if (cIdx === 0 || cIdx === 4) cellColor = CYAN;
              else if (cIdx === 3) cellColor = AMBER;
              else cellColor = sVal === "_" ? MUTED : TEXT;

              return (
                <div
                  key={cIdx}
                  style={{
                    textAlign: "center",
                    fontFamily: FONT_MONO,
                    fontSize: mfs(fontSize),
                    fontWeight: isActive ? 700 : 500,
                    color: cellColor,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    transform: isActive && pulse > 0 ? `scale(${1 + 0.04 * pulse})` : undefined,
                  }}
                >
                  {sVal}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export interface StateTransition {
  from: string;
  to: string;
  label: string;
}

export interface StateGraphProps {
  states: readonly string[];
  /** Node centers in local Manim units (relative to graph center) */
  positions: Record<string, readonly [number, number]>;
  transitions: readonly StateTransition[];
  haltStates?: readonly string[];
  radius?: number; // Manim units
  /** Placement in frame Manim coordinates */
  x?: number;
  y?: number;
  activeState?: string | null;
  activeColor?: string;
  pulse?: number; // 0..1 glow/scale pulse on active node
  scale?: number;
  opacity?: number;
  offsetX?: number;
  offsetY?: number;
  style?: React.CSSProperties;
}

/** Finite-state transition diagram matching state_machine.py StateGraph (crisp SVG). */
export const StateGraph: React.FC<StateGraphProps> = ({
  states,
  positions,
  transitions,
  haltStates = [],
  radius = 0.44,
  x = 0,
  y = 0,
  activeState = null,
  activeColor = AMBER,
  pulse = 0,
  scale = 1,
  opacity = 1,
  offsetX = 0,
  offsetY = 0,
  style,
}) => {
  const haltSet = new Set(haltStates);
  const rPx = ms(radius);

  // Determine tight SVG bounding box around nodes + self-loop headroom
  const coords = states
    .map((s) => positions[s])
    .filter((p): p is readonly [number, number] => Boolean(p));

  const minX = Math.min(...coords.map((p) => p[0])) - radius - 0.9;
  const maxX = Math.max(...coords.map((p) => p[0])) + radius + 0.9;
  const minY = Math.min(...coords.map((p) => p[1])) - radius - 0.55;
  const maxY = Math.max(...coords.map((p) => p[1])) + radius + 1.25;

  const boxW = ms(maxX - minX);
  const boxH = ms(maxY - minY);
  const cxGraph = (minX + maxX) / 2;
  const cyGraph = (minY + maxY) / 2;

  const toLocalX = (lx: number) => (lx - minX) * 135;
  const toLocalY = (ly: number) => (maxY - ly) * 135;

  const pairSet = new Set(
    transitions.filter((t) => t.from !== t.to).map((t) => `${t.from}->${t.to}`),
  );
  const edgeCounts: Record<string, number> = {};
  for (const t of transitions) {
    const key = `${t.from}->${t.to}`;
    edgeCounts[key] = (edgeCounts[key] ?? 0) + 1;
  }
  const edgeSeen: Record<string, number> = {};

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x) + offsetX + cxGraph * 135 * scale,
        top: my(y) + offsetY - cyGraph * 135 * scale,
        transform: `translate(-50%, -50%) scale(${scale})`,
        width: boxW,
        height: boxH,
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    >
      <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} style={{ overflow: "visible" }}>
        {/* Edges first so nodes sit cleanly on top */}
        {transitions.map((t, idx) => {
          const p1 = positions[t.from];
          const p2 = positions[t.to];
          if (!p1 || !p2) return null;

          const key = `${t.from}->${t.to}`;
          const kIdx = edgeSeen[key] ?? 0;
          edgeSeen[key] = kIdx + 1;
          const totalK = edgeCounts[key] ?? 1;
          const edgeColor = haltSet.has(t.to) ? GREEN : MUTED;

          if (t.from === t.to) {
            // Self-loop cubic bezier above node
            const x1 = toLocalX(p1[0]);
            const y1 = toLocalY(p1[1]);
            const loopH = rPx * (1.35 + 0.55 * kIdx);
            const a1 = (122 * Math.PI) / 180;
            const a2 = (58 * Math.PI) / 180;
            const sx = x1 + rPx * Math.cos(a1);
            const sy = y1 - rPx * Math.sin(a1);
            const ex = x1 + (rPx + 4) * Math.cos(a2);
            const ey = y1 - (rPx + 4) * Math.sin(a2);
            const c1x = x1 - rPx * 1.0;
            const c1y = y1 - rPx - loopH;
            const c2x = x1 + rPx * 1.0;
            const c2y = y1 - rPx - loopH;

            // Arrowhead tangent at end
            const tx = ex - c2x;
            const ty = ey - c2y;
            const tLen = Math.hypot(tx, ty) || 1;
            const ux = tx / tLen;
            const uy = ty / tLen;
            const px = -uy;
            const py = ux;
            const tipL = 17;
            const tipW = 8;

            const apexX = x1;
            const apexY = y1 - rPx - loopH * 0.86;
            const pillW = Math.max(54, t.label.length * 10.6 + 18);

            return (
              <g key={idx}>
                <path
                  d={`M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`}
                  fill="none"
                  stroke={edgeColor}
                  strokeWidth={2.9}
                />
                <polygon
                  points={`${ex},${ey} ${ex - ux * tipL + px * tipW},${ey - uy * tipL + py * tipW} ${ex - ux * tipL - px * tipW},${ey - uy * tipL - py * tipW}`}
                  fill={edgeColor}
                />
                <rect
                  x={apexX - pillW / 2}
                  y={apexY - 28}
                  width={pillW}
                  height={28}
                  rx={8}
                  fill={BG}
                  fillOpacity={0.94}
                  stroke={BORDER}
                  strokeWidth={1.1}
                />
                <text
                  x={apexX}
                  y={apexY - 14}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={TEXT}
                  fontFamily={FONT_MONO}
                  fontSize={18}
                  fontWeight={500}
                >
                  {t.label}
                </text>
              </g>
            );
          }

          // Straight or gently curved edge between two distinct nodes
          const x1 = toLocalX(p1[0]);
          const y1 = toLocalY(p1[1]);
          const x2 = toLocalX(p2[0]);
          const y2 = toLocalY(p2[1]);
          const dx = x2 - x1;
          const dy = y2 - y1;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const nx = -uy;
          const ny = ux;

          const isBidir = pairSet.has(`${t.to}->${t.from}`);
          const curveAmt = isBidir
            ? 34 + (kIdx - (totalK - 1) / 2) * 20
            : totalK > 1
              ? (kIdx - (totalK - 1) / 2) * 32
              : 0;

          const sx = x1 + ux * (rPx + 2);
          const sy = y1 + uy * (rPx + 2);
          const ex = x2 - ux * (rPx + 5);
          const ey = y2 - uy * (rPx + 5);
          const midX = (sx + ex) / 2 + nx * curveAmt;
          const midY = (sy + ey) / 2 + ny * curveAmt;

          const tx = ex - midX;
          const ty = ey - midY;
          const tLen = Math.hypot(tx, ty) || 1;
          const aux = tx / tLen;
          const auy = ty / tLen;
          const apx = -auy;
          const apy = aux;
          const tipL = 17;
          const tipW = 8;

          const lblX = curveAmt === 0 ? (sx + ex) / 2 + nx * 24 : midX * 0.65 + (sx + ex) * 0.175;
          const lblY = curveAmt === 0 ? (sy + ey) / 2 + ny * 24 : midY * 0.65 + (sy + ey) * 0.175;
          const pillW = Math.max(46, t.label.length * 10.6 + 18);

          return (
            <g key={idx}>
              <path
                d={curveAmt === 0 ? `M ${sx} ${sy} L ${ex} ${ey}` : `M ${sx} ${sy} Q ${midX} ${midY} ${ex} ${ey}`}
                fill="none"
                stroke={edgeColor}
                strokeWidth={2.9}
              />
              <polygon
                points={`${ex},${ey} ${ex - aux * tipL + apx * tipW},${ey - auy * tipL + apy * tipW} ${ex - aux * tipL - apx * tipW},${ey - auy * tipL - apy * tipW}`}
                fill={edgeColor}
              />
              <rect
                x={lblX - pillW / 2}
                y={lblY - 14}
                width={pillW}
                height={28}
                rx={8}
                fill={BG}
                fillOpacity={0.94}
                stroke={BORDER}
                strokeWidth={1.1}
              />
              <text
                x={lblX}
                y={lblY}
                textAnchor="middle"
                dominantBaseline="central"
                fill={TEXT}
                fontFamily={FONT_MONO}
                fontSize={18}
                fontWeight={500}
              >
                {t.label}
              </text>
            </g>
          );
        })}

        {/* Nodes on top of edges */}
        {states.map((s) => {
          const p = positions[s];
          if (!p) return null;
          const nx = toLocalX(p[0]);
          const ny = toLocalY(p[1]);
          const isHalt = haltSet.has(s);
          const isActive = activeState === s;
          const baseColor = isHalt ? GREEN : CYAN;
          const strokeCol = isActive ? activeColor : baseColor;
          const nodeFill = isActive ? mixHex(SURFACE, activeColor, 0.24) : SURFACE;
          const labelCol = isActive ? activeColor : isHalt ? GREEN : TEXT;
          const nodeScale = isActive && pulse > 0 ? 1 + 0.08 * pulse : 1;
          const baseFs = Math.max(17, Math.round(radius * 32 * 1.38));
          const maxChars = isHalt ? 6 : 7;
          const fs = s.length > maxChars ? Math.round(baseFs * (maxChars / s.length) * 0.92) : baseFs;

          return (
            <g
              key={s}
              transform={`translate(${nx}, ${ny}) scale(${nodeScale})`}
            >
              {isActive ? (
                <circle
                  cx={0}
                  cy={0}
                  r={rPx + 8 + pulse * 6}
                  fill="none"
                  stroke={activeColor}
                  strokeOpacity={0.28 + pulse * 0.35}
                  strokeWidth={6}
                />
              ) : null}
              <circle
                cx={0}
                cy={0}
                r={rPx}
                fill={nodeFill}
                stroke={strokeCol}
                strokeWidth={isActive ? 5.2 : 3.6}
              />
              {isHalt ? (
                <circle
                  cx={0}
                  cy={0}
                  r={rPx * 0.8}
                  fill="none"
                  stroke={strokeCol}
                  strokeWidth={isActive ? 3 : 2.4}
                />
              ) : null}
              <text
                x={0}
                y={0}
                textAnchor="middle"
                dominantBaseline="central"
                fill={labelCol}
                fontFamily={FONT_MONO}
                fontSize={fs}
                fontWeight={isActive ? 700 : 600}
              >
                {s}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
