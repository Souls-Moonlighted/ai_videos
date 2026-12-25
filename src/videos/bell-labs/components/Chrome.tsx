import React from "react";
import { easeInOutCubic, easeOutCubic, clamp01, seg } from "../../../shared/easing";
import { FONT_SANS } from "../../../shared/fonts";
import { H, TOTAL_DURATION, W } from "../config";
import {
  C_BG_DARK,
  C_BG_MID,
  C_CARD,
  C_GOLD,
  C_INK,
  C_STROKE,
  C_TEAL,
  hexRgba,
  pt,
} from "../palette";
import { SceneSpec } from "../timeline";

export const Background: React.FC = () => {
  const crosshairs = [
    { cx: 44, cy: 140, sx: 1, sy: 1 },
    { cx: W - 44, cy: 140, sx: -1, sy: 1 },
    { cx: 44, cy: 830, sx: 1, sy: -1 },
    { cx: W - 44, cy: 830, sx: -1, sy: -1 },
  ];

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0, display: "block" }}
    >
      <defs>
        <radialGradient
          id="bl-bg-radial"
          cx={W * 0.5}
          cy={H * 0.42}
          r={W * 0.72}
          fx={W * 0.5}
          fy={H * 0.42}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={C_BG_MID} />
          <stop offset="100%" stopColor={C_BG_DARK} />
        </radialGradient>
        <pattern
          id="bl-dot-grid"
          x={0}
          y={0}
          width={48}
          height={48}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={24} cy={24} r={1.4} fill="rgba(255,255,255,0.048)" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#bl-bg-radial)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#bl-dot-grid)" />
      {crosshairs.map(({ cx, cy, sx, sy }, idx) => (
        <polyline
          key={idx}
          points={`${cx},${cy + sy * 16} ${cx},${cy} ${cx + sx * 16},${cy}`}
          fill="none"
          stroke={hexRgba(C_GOLD, 0.14)}
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
};

export interface PillProps {
  children: React.ReactNode;
  x?: number;
  y?: number;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number;
  color?: string;
  bgColor?: string;
  borderColor?: string | null;
  padX?: number;
  padY?: number;
  opacity?: number;
  align?: "left" | "center" | "right";
  borderWidth?: number;
  style?: React.CSSProperties;
}

export const Pill: React.FC<PillProps> = ({
  children,
  x,
  y,
  fontSize = pt(16),
  fontFamily = FONT_SANS,
  fontWeight = 700,
  color = C_INK,
  bgColor = C_CARD,
  borderColor = C_STROKE,
  padX = 22,
  padY = 10,
  opacity = 1,
  align = "center",
  borderWidth = 2,
  style,
}) => {
  if (opacity <= 0.001) return null;
  const tx = align === "left" ? "0%" : align === "right" ? "-100%" : "-50%";
  const posStyle: React.CSSProperties =
    x !== undefined && y !== undefined
      ? {
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(${tx}, -50%)`,
        }
      : {};

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: `${padY}px ${padX}px`,
        borderRadius: 999,
        backgroundColor: bgColor,
        border: borderColor ? `${borderWidth}px solid ${borderColor}` : "none",
        color,
        fontFamily,
        fontWeight,
        fontSize,
        lineHeight: 1.15,
        whiteSpace: "nowrap",
        opacity,
        boxSizing: "border-box",
        ...posStyle,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface GlowCircleSvgProps {
  cx: number;
  cy: number;
  r: number;
  color: string;
  alpha?: number;
  id: string;
}

/** SVG radial glow circle — place inside an <svg> element. */
export const GlowCircleSvg: React.FC<GlowCircleSvgProps> = ({
  cx,
  cy,
  r,
  color,
  alpha = 0.28,
  id,
}) => {
  if (alpha <= 0.001 || r <= 0.5) return null;
  return (
    <>
      <defs>
        <radialGradient id={id} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="8%" stopColor={color} stopOpacity={alpha} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  );
};

export interface ArrowHeadSvgProps {
  x: number;
  y: number;
  angleDeg?: number;
  size?: number;
  color?: string;
  alpha?: number;
}

export const ArrowHeadSvg: React.FC<ArrowHeadSvgProps> = ({
  x,
  y,
  angleDeg = 0,
  size = 12,
  color = C_GOLD,
  alpha = 1,
}) => {
  if (alpha <= 0.001) return null;
  const pts = `0,0 ${-size},${-size * 0.55} ${-size * 0.72},0 ${-size},${size * 0.55}`;
  return (
    <polygon
      points={pts}
      fill={color}
      opacity={alpha}
      transform={`translate(${x} ${y}) rotate(${angleDeg})`}
    />
  );
};

export interface ChromeProps {
  scene: SceneSpec;
  globalT: number;
  localT: number;
  duration: number;
}

export const Chrome: React.FC<ChromeProps> = ({ scene, globalT, localT, duration }) => {
  const prog = clamp01(globalT / TOTAL_DURATION);

  const ha =
    easeOutCubic(seg(localT, 0.05, 0.5)) *
    (1.0 - easeInOutCubic(seg(localT, duration - 0.35, duration)));
  const slide = (1.0 - easeOutCubic(seg(localT, 0.05, 0.5))) * 16.0;

  const capIn = easeOutCubic(seg(localT, 0.25, 0.65));
  const capOut = 1.0 - easeOutCubic(seg(localT, duration - 0.45, duration));
  const ca = capIn * capOut;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {/* 1. Top timeline progress bar (y = 0..6) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: W,
          height: 6,
          backgroundColor: "rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            width: W * prog,
            height: 6,
            background: `linear-gradient(90deg, ${C_TEAL} 0%, ${C_GOLD} 100%)`,
          }}
        />
      </div>

      {/* 2. Header pills (y = 72) */}
      {scene.headerLeft && ha > 0.001 && (
        <>
          <Pill
            x={84 - slide}
            y={72}
            fontSize={pt(16)}
            color={scene.accent}
            bgColor={C_CARD}
            borderColor={scene.accent}
            padX={24}
            padY={12}
            opacity={ha * 0.96}
            align="left"
            borderWidth={2}
          >
            {scene.headerLeft}
          </Pill>
          {scene.headerRight && (
            <Pill
              x={W - 84 + slide}
              y={72}
              fontSize={pt(14)}
              color={C_INK}
              bgColor={C_CARD}
              borderColor={C_STROKE}
              padX={22}
              padY={12}
              opacity={ha * 0.92}
              align="right"
              borderWidth={1.8}
            >
              {scene.headerRight}
            </Pill>
          )}
        </>
      )}

      {/* 3. Bottom caption bar (centered at y = 948) */}
      {ca > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 948,
            transform: "translate(-50%, -50%)",
            width: "max-content",
            maxWidth: 1580,
            minHeight: 72,
            padding: "17px 38px",
            borderRadius: 20,
            backgroundColor: "rgba(10, 15, 26, 0.88)",
            border: `1.6px solid ${hexRgba(C_STROKE, 0.88)}`,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: ca,
          }}
        >
          <span
            style={{
              maxWidth: 1480,
              fontFamily: FONT_SANS,
              fontSize: pt(21),
              fontWeight: 400,
              color: C_INK,
              textAlign: "center",
              lineHeight: 1.32,
            }}
          >
            {scene.caption}
          </span>
        </div>
      )}
    </div>
  );
};
