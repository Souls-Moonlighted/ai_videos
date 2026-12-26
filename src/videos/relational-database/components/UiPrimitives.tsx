import React from "react";
import { AbsoluteFill } from "remotion";
import {
  BG,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  MUTED,
  RD_HEIGHT,
  RD_WIDTH,
  SURFACE,
  TEXT,
  mfs,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";

/** Smooth 0 -> 1 -> 0 emphasis pulse over normalized progress p in [0, 1]. */
export function pulseFactor(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  return Math.sin(Math.PI * p);
}

/** Full-frame dark slate backdrop with radial vignette and subtle blueprint dot grid. */
export const SceneBackdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: BG,
      fontFamily: FONT_SANS,
      color: TEXT,
      overflow: "hidden",
    }}
  >
    <svg
      width={RD_WIDTH}
      height={RD_HEIGHT}
      viewBox={`0 0 ${RD_WIDTH} ${RD_HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <radialGradient
          id="rd-bg-radial"
          cx={RD_WIDTH * 0.5}
          cy={RD_HEIGHT * 0.42}
          r={RD_WIDTH * 0.68}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#131C31" />
          <stop offset="60%" stopColor={BG} />
          <stop offset="100%" stopColor="#060910" />
        </radialGradient>
        <pattern
          id="rd-dot-grid"
          x={0}
          y={0}
          width={48}
          height={48}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={24} cy={24} r={1.25} fill="rgba(255,255,255,0.036)" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={RD_WIDTH} height={RD_HEIGHT} fill="url(#rd-bg-radial)" />
      <rect x={0} y={0} width={RD_WIDTH} height={RD_HEIGHT} fill="url(#rd-dot-grid)" />
    </svg>
    {children}
  </AbsoluteFill>
);

export interface SectionHeaderProps {
  title: string;
  subtitle?: string | null;
  accent?: string;
  y?: number;
  opacity?: number;
  offsetY?: number;
  style?: React.CSSProperties;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle = null,
  accent = CYAN,
  y = 3.3,
  opacity = 1,
  offsetY = 0,
  style,
}) => {
  const ruleWidthPx = Math.max(540, Math.min(1440, title.length * 28 + 160));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: my(y) + offsetY,
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: mfs(32),
          fontWeight: 700,
          color: TEXT,
          lineHeight: 1.15,
          letterSpacing: "-0.015em",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 7,
            fontFamily: FONT_SANS,
            fontSize: mfs(17),
            fontWeight: 400,
            color: MUTED,
            lineHeight: 1.2,
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          {subtitle}
        </div>
      ) : null}
      <div
        style={{
          marginTop: 12,
          width: ruleWidthPx,
          height: 3,
          borderRadius: 2,
          backgroundColor: accent,
          opacity: 0.85,
        }}
      />
    </div>
  );
};

export interface CardBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  borderColor?: string;
  borderWidth?: number;
  fillColor?: string;
  fillOpacity?: number;
  borderRadius?: number;
  opacity?: number;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  glow?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const CardBox: React.FC<CardBoxProps> = ({
  x,
  y,
  width,
  height,
  borderColor = BORDER,
  borderWidth = 2.6,
  fillColor = SURFACE,
  fillOpacity = 0.96,
  borderRadius = 20,
  opacity = 1,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  glow = 0,
  style,
  children,
}) => {
  const wPx = ms(width);
  const hPx = ms(height);
  const glowShadow =
    glow > 0.01
      ? `0 0 ${Math.round(28 * glow)}px ${withAlpha(borderColor, 0.42 * glow)}, 0 12px 32px rgba(0,0,0,0.34)`
      : "0 10px 28px rgba(0,0,0,0.28)";

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x) + offsetX,
        top: my(y) + offsetY,
        width: wPx,
        height: hPx,
        transform: `translate(-50%, -50%) scale(${scale})`,
        backgroundColor: withAlpha(fillColor, fillOpacity),
        border: `${borderWidth}px solid ${borderColor}`,
        borderRadius,
        boxShadow: glowShadow,
        boxSizing: "border-box",
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface PillBadgeProps {
  label: string;
  color?: string;
  fontSize?: number;
  mono?: boolean;
  x?: number;
  y?: number;
  opaque?: boolean;
  opacity?: number;
  scale?: number;
  offsetY?: number;
  glow?: number;
  style?: React.CSSProperties;
}

export const PillBadge: React.FC<PillBadgeProps> = ({
  label,
  color = CYAN,
  fontSize = 16,
  mono = false,
  x,
  y,
  opaque = false,
  opacity = 1,
  scale = 1,
  offsetY = 0,
  glow = 0,
  style,
}) => {
  const positioned = x !== undefined && y !== undefined;
  const fs = mfs(fontSize);
  return (
    <div
      style={{
        position: positioned ? "absolute" : "relative",
        left: positioned ? mx(x!) : undefined,
        top: positioned ? my(y!) + offsetY : undefined,
        transform: positioned
          ? `translate(-50%, -50%) scale(${scale})`
          : `translateY(${offsetY}px) scale(${scale})`,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: `${Math.round(fs * 0.32)}px ${Math.round(fs * 0.72)}px`,
        borderRadius: 999,
        backgroundColor: opaque ? SURFACE : withAlpha(color, 0.14),
        border: `2px solid ${withAlpha(color, 0.85)}`,
        boxShadow: glow > 0.01 ? `0 0 ${Math.round(22 * glow)}px ${withAlpha(color, 0.48 * glow)}` : undefined,
        fontFamily: mono ? FONT_MONO : FONT_SANS,
        fontSize: fs,
        fontWeight: 700,
        color,
        lineHeight: 1.1,
        whiteSpace: "nowrap",
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    >
      {label}
    </div>
  );
};

export interface PositionedTextProps {
  x: number;
  y: number;
  fontSize?: number;
  weight?: number;
  color?: string;
  mono?: boolean;
  opacity?: number;
  offsetY?: number;
  scale?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const PositionedText: React.FC<PositionedTextProps> = ({
  x,
  y,
  fontSize = 18,
  weight = 500,
  color = TEXT,
  mono = false,
  opacity = 1,
  offsetY = 0,
  scale = 1,
  align = "center",
  style,
  children,
}) => {
  const tx = align === "left" ? "0%" : align === "right" ? "-100%" : "-50%";
  return (
    <div
      style={{
        position: "absolute",
        left: mx(x),
        top: my(y) + offsetY,
        transform: `translate(${tx}, -50%) scale(${scale})`,
        fontFamily: mono ? FONT_MONO : FONT_SANS,
        fontSize: mfs(fontSize),
        fontWeight: weight,
        color,
        textAlign: align,
        whiteSpace: "nowrap",
        lineHeight: 1.2,
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface SceneProgressBarProps {
  chapterIndex: number; // 1..6
  totalChapters: number;
  chapterTitle: string;
  accent: string;
  progress: number; // 0..1 global video progress
  opacity?: number;
}

export const SceneProgressBar: React.FC<SceneProgressBarProps> = ({
  chapterIndex,
  totalChapters,
  chapterTitle,
  accent,
  progress,
  opacity = 1,
}) => {
  const pct = Math.max(0, Math.min(1, progress)) * 100;
  const idxStr = String(chapterIndex).padStart(2, "0");
  const totStr = String(totalChapters).padStart(2, "0");
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 26,
          right: 36,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "7px 14px",
          borderRadius: 999,
          backgroundColor: withAlpha(SURFACE, 0.8),
          border: `1.5px solid ${withAlpha(BORDER, 0.9)}`,
          fontFamily: FONT_MONO,
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: "0.06em",
          color: MUTED,
          opacity,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: accent,
            boxShadow: `0 0 8px ${accent}`,
          }}
        />
        <span style={{ color: TEXT }}>
          {idxStr} / {totStr}
        </span>
        <span style={{ opacity: 0.45 }}>·</span>
        <span>{chapterTitle}</span>
      </div>

      {/* Ultra-thin bottom timeline track */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 4,
          backgroundColor: withAlpha(BORDER, 0.35),
          opacity,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: `${pct.toFixed(3)}%`,
            height: "100%",
            backgroundColor: accent,
            boxShadow: `0 0 10px ${withAlpha(accent, 0.65)}`,
          }}
        />
      </div>
    </>
  );
};
