import React from "react";
import { clamp01, seg } from "../../../shared/easing";
import {
  AMBER,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
  SURFACE,
  SURFACE_HI,
  TEXT,
  withAlpha,
} from "../config";

export interface BTreeVizProps {
  /** 0..1 animates glowing lookup Root -> Internal [65|80] -> Leaf [70, 74, 78] */
  searchProgress: number;
  /** 0..1 animates gliding range scan across linked leaf pointers */
  rangeScanProgress?: number;
  opacity?: number;
  scale?: number;
  targetKey?: string;
}

interface TreeNode {
  id: string;
  label: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  level: number;
}

const NODES: readonly TreeNode[] = [
  // Root
  { id: "root", label: "50", cx: 960, cy: 295, w: 190, h: 66, level: 0 },
  // Internal
  { id: "intL", label: "20  |  35", cx: 530, cy: 485, w: 250, h: 64, level: 1 },
  { id: "intR", label: "65  |  80", cx: 1390, cy: 485, w: 250, h: 64, level: 1 },
  // Leaves (linked list along bottom — left margin kept clear for level label)
  { id: "l0", label: "10 · 14 · 18", cx: 285, cy: 695, w: 215, h: 66, level: 2 },
  { id: "l1", label: "22 · 28 · 31", cx: 560, cy: 695, w: 215, h: 66, level: 2 },
  { id: "l2", label: "37 · 42 · 48", cx: 835, cy: 695, w: 215, h: 66, level: 2 },
  { id: "l3", label: "52 · 58 · 61", cx: 1110, cy: 695, w: 215, h: 66, level: 2 },
  { id: "l4", label: "68 · 74 · 78", cx: 1385, cy: 695, w: 215, h: 66, level: 2 },
  { id: "l5", label: "82 · 90 · 97", cx: 1660, cy: 695, w: 215, h: 66, level: 2 },
];

const EDGES: ReadonlyArray<[string, string]> = [
  ["root", "intL"],
  ["root", "intR"],
  ["intL", "l0"],
  ["intL", "l1"],
  ["intL", "l2"],
  ["intR", "l3"],
  ["intR", "l4"],
  ["intR", "l5"],
];

const LEAF_IDS = ["l0", "l1", "l2", "l3", "l4", "l5"];

function getNode(id: string): TreeNode {
  return NODES.find((n) => n.id === id)!;
}

export const BTreeViz: React.FC<BTreeVizProps> = ({
  searchProgress,
  rangeScanProgress = 0,
  opacity = 1,
  scale = 1,
  targetKey = "74",
}) => {
  const sp = clamp01(searchProgress);
  const rp = clamp01(rangeScanProgress);

  // Search stages along Root -> intR -> l4
  const rootGlow = seg(sp, 0.0, 0.25);
  const edge1Glow = seg(sp, 0.2, 0.45);
  const intRGlow = seg(sp, 0.35, 0.6);
  const edge2Glow = seg(sp, 0.55, 0.8);
  const leafGlow = seg(sp, 0.72, 0.96);

  // Range scan glides from l4 -> l5 (linked leaf pointer)
  const rangeLinkGlow = seg(rp, 0.15, 0.65);
  const leaf5RangeGlow = seg(rp, 0.45, 0.9);

  const pageReads =
    leaf5RangeGlow > 0.45 ? 4 : leafGlow > 0.2 ? 3 : intRGlow > 0.2 ? 2 : rootGlow > 0.1 ? 1 : 0;
  const badgeColor = pageReads === 4 ? CYAN : pageReads === 3 ? GREEN : AMBER;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "960px 520px",
        pointerEvents: "none",
      }}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* Level labels on far left */}
        {[
          { y: 295, label: "ROOT", sub: "Page 1" },
          { y: 485, label: "INTERNAL", sub: "Level 2 (pages)" },
          { y: 695, label: "LEAVES", sub: "Linked list" },
        ].map((lvl) => (
          <g key={lvl.label}>
            <text
              x={44}
              y={lvl.y - 6}
              fill={MUTED}
              fontFamily={FONT_MONO}
              fontSize={16}
              fontWeight={700}
            >
              {lvl.label}
            </text>
            <text
              x={44}
              y={lvl.y + 16}
              fill={withAlpha(MUTED, 0.68)}
              fontFamily={FONT_SANS}
              fontSize={14}
            >
              {lvl.sub}
            </text>
          </g>
        ))}

        {/* Parent -> Child edges FIRST so nodes paint cleanly above */}
        {EDGES.map(([fromId, toId]) => {
          const a = getNode(fromId);
          const b = getNode(toId);
          const isPath1 = fromId === "root" && toId === "intR";
          const isPath2 = fromId === "intR" && toId === "l4";
          const active = isPath1 ? edge1Glow : isPath2 ? edge2Glow : 0;

          return (
            <g key={`${fromId}-${toId}`}>
              <line
                x1={a.cx}
                y1={a.cy + a.h / 2}
                x2={b.cx}
                y2={b.cy - b.h / 2}
                stroke={BORDER}
                strokeWidth={3}
              />
              {active > 0.01 ? (
                <line
                  x1={a.cx}
                  y1={a.cy + a.h / 2}
                  x2={a.cx + (b.cx - a.cx) * active}
                  y2={a.cy + a.h / 2 + (b.cy - b.h / 2 - (a.cy + a.h / 2)) * active}
                  stroke={AMBER}
                  strokeWidth={6}
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 10px ${AMBER})` }}
                />
              ) : null}
            </g>
          );
        })}

        {/* Linked leaf sibling arrows (B+Tree signature!) */}
        {LEAF_IDS.slice(0, -1).map((id, i) => {
          const a = getNode(id);
          const b = getNode(LEAF_IDS[i + 1]);
          const x1 = a.cx + a.w / 2 + 4;
          const x2 = b.cx - b.w / 2 - 4;
          const y = a.cy;
          const isRangeEdge = id === "l4" && rangeLinkGlow > 0.01;
          const col = isRangeEdge ? CYAN : withAlpha(CYAN, 0.55);

          return (
            <g key={`link-${id}`}>
              <line
                x1={x1}
                y1={y}
                x2={x2 - 8}
                y2={y}
                stroke={col}
                strokeWidth={isRangeEdge ? 5 : 2.6}
                strokeDasharray={isRangeEdge ? undefined : "6 5"}
                style={isRangeEdge ? { filter: `drop-shadow(0 0 10px ${CYAN})` } : undefined}
              />
              <polygon
                points={`${x2},${y} ${x2 - 12},${y - 7} ${x2 - 12},${y + 7}`}
                fill={col}
              />
            </g>
          );
        })}

        {/* Tree Nodes */}
        {NODES.map((n) => {
          let glowCol: string | null = null;
          let glowAmt = 0;
          if (n.id === "root" && rootGlow > 0.01) {
            glowCol = AMBER;
            glowAmt = rootGlow;
          } else if (n.id === "intR" && intRGlow > 0.01) {
            glowCol = AMBER;
            glowAmt = intRGlow;
          } else if (n.id === "l4" && leafGlow > 0.01) {
            glowCol = rp > 0.1 ? CYAN : GREEN;
            glowAmt = leafGlow;
          } else if (n.id === "l5" && leaf5RangeGlow > 0.01) {
            glowCol = CYAN;
            glowAmt = leaf5RangeGlow;
          }

          const stroke = glowCol ?? (n.level === 2 ? withAlpha(CYAN, 0.65) : BORDER);
          const fill = glowCol ? withAlpha(glowCol, 0.14 * glowAmt) : SURFACE;

          return (
            <g key={n.id}>
              <rect
                x={n.cx - n.w / 2}
                y={n.cy - n.h / 2}
                width={n.w}
                height={n.h}
                rx={14}
                fill={SURFACE_HI}
                stroke={stroke}
                strokeWidth={glowCol ? 4 : 2.4}
                style={glowCol ? { filter: `drop-shadow(0 0 ${14 * glowAmt}px ${glowCol})` } : undefined}
              />
              <rect
                x={n.cx - n.w / 2}
                y={n.cy - n.h / 2}
                width={n.w}
                height={n.h}
                rx={14}
                fill={fill}
              />
              <text
                x={n.cx}
                y={n.cy + 7}
                textAnchor="middle"
                fill={glowCol ?? TEXT}
                fontFamily={FONT_MONO}
                fontSize={n.level === 0 ? 26 : 21}
                fontWeight={700}
              >
                {n.label}
              </text>
            </g>
          );
        })}

        {/* Comparison annotation pill for target key */}
        {rootGlow > 0.2 ? (
          <text
            x={960}
            y={238}
            textAnchor="middle"
            fill={AMBER}
            fontFamily={FONT_MONO}
            fontSize={19}
            fontWeight={700}
          >
            {targetKey} &gt; 50  →  go right
          </text>
        ) : null}
        {intRGlow > 0.2 ? (
          <text
            x={1542}
            y={491}
            textAnchor="start"
            fill={AMBER}
            fontFamily={FONT_MONO}
            fontSize={18}
            fontWeight={700}
          >
            65 ≤ {targetKey} &lt; 80
          </text>
        ) : null}
        {leafGlow > 0.65 && rp < 0.05 ? (
          <text
            x={1390}
            y={762}
            textAnchor="middle"
            fill={GREEN}
            fontFamily={FONT_MONO}
            fontSize={19}
            fontWeight={700}
          >
            ✓ FOUND key = {targetKey}
          </text>
        ) : null}
        {rp > 0.35 ? (
          <text
            x={1532}
            y={762}
            textAnchor="middle"
            fill={CYAN}
            fontFamily={FONT_MONO}
            fontSize={18}
            fontWeight={700}
          >
            Range scan: next leaf pointer →
          </text>
        ) : null}
      </svg>

      {/* Page reads badge */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 840,
          transform: "translate(-50%, -50%)",
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 26px",
          borderRadius: 999,
          backgroundColor: SURFACE,
          border: `2.4px solid ${badgeColor}`,
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 700,
          color: badgeColor,
          boxShadow: `0 0 22px ${withAlpha(badgeColor, 0.32)}`,
        }}
      >
        <span>O(log N)</span>
        <span style={{ color: MUTED }}>|</span>
        <span style={{ color: TEXT }}>
          Disk page reads: <strong style={{ color: badgeColor }}>{pageReads}</strong> (for 10,000,000 rows)
        </span>
      </div>
    </div>
  );
};
