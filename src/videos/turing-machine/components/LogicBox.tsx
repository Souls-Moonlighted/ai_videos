import React from "react";
import {
  AMBER,
  FONT_MONO,
  FONT_SANS,
  MUTED,
  SURFACE,
  TEXT,
  VIOLET,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";

export interface MachineBoxOutputPort {
  name: string;
  color: string;
}

export interface MachineBoxProps {
  title: string;
  subtitle?: string;
  /** Center in Manim units */
  x?: number;
  y?: number;
  /** Dimensions in Manim units */
  width?: number;
  height?: number;
  accent?: string;
  inputs?: readonly string[];
  outputs?: readonly MachineBoxOutputPort[];
  opacity?: number;
  scale?: number;
  offsetY?: number;
  glow?: number;
  titleFontSize?: number; // Manim font_size
  subtitleFontSize?: number;
  style?: React.CSSProperties;
}

/** Exact Manim world coordinates of an input port dot on MachineBox. */
export function getMachinePortIn(
  box: { x: number; y: number; width: number; height: number; inputs: readonly string[] },
  portName: string,
): [number, number] {
  const idx = box.inputs.indexOf(portName);
  const n = box.inputs.length;
  const frac = (idx + 1) / (n + 1);
  return [box.x - box.width / 2, box.y + box.height / 2 - frac * box.height];
}

/** Exact Manim world coordinates of an output port dot on MachineBox. */
export function getMachinePortOut(
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    outputs: readonly MachineBoxOutputPort[];
  },
  portName: string,
): [number, number] {
  const idx = box.outputs.findIndex((o) => o.name === portName);
  const n = box.outputs.length;
  const frac = (idx + 1) / (n + 1);
  return [box.x + box.width / 2, box.y + box.height / 2 - frac * box.height];
}

/** Rounded black-box machine card with labeled input/output port dots. */
export const MachineBox: React.FC<MachineBoxProps> = ({
  title,
  subtitle = "",
  x = 0,
  y = 0,
  width = 3.0,
  height = 1.8,
  accent = VIOLET,
  inputs = [],
  outputs = [],
  opacity = 1,
  scale = 1,
  offsetY = 0,
  glow = 0,
  titleFontSize = 24,
  subtitleFontSize = 14,
  style,
}) => {
  const wPx = ms(width);
  const hPx = ms(height);
  const hasIn = inputs.length > 0;
  const hasOut = outputs.length > 0;
  const centerShiftX = hasIn && !hasOut ? 18 : hasOut && !hasIn ? -24 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x),
        top: my(y) + offsetY,
        transform: `translate(-50%, -50%) scale(${scale})`,
        width: wPx,
        height: hPx,
        borderRadius: 24,
        backgroundColor: SURFACE,
        border: `3.6px solid ${accent}`,
        boxSizing: "border-box",
        opacity,
        boxShadow:
          glow > 0.01
            ? `0 0 ${Math.round(32 * glow)}px ${withAlpha(accent, 0.45 * glow)}`
            : "0 12px 28px rgba(0, 0, 0, 0.32)",
        ...style,
      }}
    >
      {/* Center title & subtitle */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: (hasIn ? 78 : 26) + centerShiftX,
          paddingRight: (hasOut ? 92 : 26) - centerShiftX,
          gap: 10,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: Math.round(titleFontSize * 1.42),
            fontWeight: 700,
            color: TEXT,
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: Math.round(subtitleFontSize * 1.38),
              fontWeight: 500,
              color: MUTED,
              lineHeight: 1.2,
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      {/* Input ports along left edge */}
      {inputs.map((name, i) => {
        const frac = (i + 1) / (inputs.length + 1);
        const py = frac * hPx;
        return (
          <React.Fragment key={name}>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: py,
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: accent,
                transform: "translate(-50%, -50%)",
                zIndex: 4,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 16,
                top: py,
                transform: "translateY(-50%)",
                fontFamily: FONT_MONO,
                fontSize: 19,
                fontWeight: 600,
                color: TEXT,
                whiteSpace: "nowrap",
              }}
            >
              {name}
            </div>
          </React.Fragment>
        );
      })}

      {/* Output ports along right edge */}
      {outputs.map((port, i) => {
        const frac = (i + 1) / (outputs.length + 1);
        const py = frac * hPx;
        return (
          <React.Fragment key={port.name}>
            <div
              style={{
                position: "absolute",
                left: wPx,
                top: py,
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: port.color,
                transform: "translate(-50%, -50%)",
                zIndex: 4,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 16,
                top: py,
                transform: "translateY(-50%)",
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                color: port.color,
                whiteSpace: "nowrap",
              }}
            >
              {port.name}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export interface WireProps {
  /** Polyline vertices in Manim coordinates */
  points: readonly (readonly [number, number])[];
  color?: string;
  strokeWidth?: number;
  addTip?: boolean;
  dashed?: boolean;
  opacity?: number;
  /** 0..1 reveal draw progress */
  drawProgress?: number;
  /** Optional glowing signal pulse position in [0, 1] (null/undefined = off) */
  pulseProgress?: number | null;
  pulseColor?: string;
  pulseWidth?: number;
  pulseLength?: number; // fraction of wire length, e.g. 0.25
}

/** Orthogonal/polyline wire with optional uniform arrowhead tip and glowing traveling pulse. */
export const WirePath: React.FC<WireProps> = ({
  points,
  color = MUTED,
  strokeWidth = 3.8,
  addTip = true,
  dashed = false,
  opacity = 1,
  drawProgress = 1,
  pulseProgress = null,
  pulseColor = AMBER,
  pulseWidth = 8,
  pulseLength = 0.28,
}) => {
  if (points.length < 2) return null;
  const pxPts = points.map(([x, y]) => [mx(x), my(y)] as const);

  // Compute polyline length for exact dasharray reveal & pulse
  let totalLen = 0;
  for (let i = 1; i < pxPts.length; i++) {
    totalLen += Math.hypot(pxPts[i][0] - pxPts[i - 1][0], pxPts[i][1] - pxPts[i - 1][1]);
  }
  const d = pxPts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");

  const p1 = pxPts[pxPts.length - 2];
  const p2 = pxPts[pxPts.length - 1];
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const segLen = Math.hypot(dx, dy) || 1;
  const ux = dx / segLen;
  const uy = dy / segLen;
  const nx = -uy;
  const ny = ux;
  const tipL = 21;
  const tipW = 10;

  const clampedDraw = Math.max(0, Math.min(1, drawProgress));
  const showTip = addTip && clampedDraw > 0.96;

  // Pulse dash offset along pathLength=100
  const hasPulse = pulseProgress !== null && pulseProgress !== undefined && pulseProgress > 0 && pulseProgress < 1;
  const pLen = pulseLength * 100;
  const pOffset = hasPulse ? -(pulseProgress! * (100 + pLen) - pLen) : 0;

  return (
    <g opacity={opacity}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={
          dashed
            ? "12 10"
            : clampedDraw < 0.999
              ? `${(totalLen * clampedDraw).toFixed(1)} ${totalLen.toFixed(1)}`
              : undefined
        }
      />
      {showTip ? (
        <polygon
          points={`${p2[0]},${p2[1]} ${p2[0] - ux * tipL + nx * tipW},${p2[1] - uy * tipL + ny * tipW} ${p2[0] - ux * tipL - nx * tipW},${p2[1] - uy * tipL - ny * tipW}`}
          fill={color}
        />
      ) : null}
      {hasPulse ? (
        <path
          d={d}
          pathLength={100}
          fill="none"
          stroke={pulseColor}
          strokeWidth={pulseWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${pLen} ${100 + pLen}`}
          strokeDashoffset={pOffset}
          style={{ filter: `drop-shadow(0 0 8px ${pulseColor})` }}
        />
      ) : null}
    </g>
  );
};

/** Full-frame SVG layer helper for drawing multiple WirePath elements in Manim coords. */
export const WireLayer: React.FC<{ zIndex?: number; children: React.ReactNode }> = ({
  zIndex = 1,
  children,
}) => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      pointerEvents: "none",
      zIndex,
      overflow: "visible",
    }}
  >
    {children}
  </svg>
);
