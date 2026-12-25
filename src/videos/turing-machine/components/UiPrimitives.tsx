import React from "react";
import { AbsoluteFill } from "remotion";
import {
  BG,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  MUTED,
  SURFACE,
  TEXT,
  mfs,
  mx,
  my,
  withAlpha,
} from "../config";

/** Full-frame dark backdrop matching Manim BG with subtle vignette depth. */
export const SceneBackdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: BG,
      backgroundImage:
        "radial-gradient(ellipse 130% 100% at 50% 42%, #111827 0%, #0D1117 62%, #090C11 100%)",
      fontFamily: FONT_SANS,
      color: TEXT,
      overflow: "hidden",
    }}
  >
    {children}
  </AbsoluteFill>
);

export interface SectionHeaderProps {
  title: string;
  subtitle?: string | null;
  accent?: string;
  /** Manim y center (default 3.35) */
  y?: number;
  opacity?: number;
  offsetY?: number;
  style?: React.CSSProperties;
}

/** Centered top section header matching config.py section_header(). */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle = null,
  accent = CYAN,
  y = 3.35,
  opacity = 1,
  offsetY = 0,
  style,
}) => {
  const ruleWidthPx = Math.max(567, Math.min(1485, title.length * 29 + 170));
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
          fontSize: mfs(34),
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
            marginTop: 8,
            fontFamily: FONT_SANS,
            fontSize: mfs(18),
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
          marginTop: 14,
          width: ruleWidthPx,
          height: 3.2,
          borderRadius: 2,
          backgroundColor: accent,
          opacity: 0.85,
        }}
      />
    </div>
  );
};

export interface PillBadgeProps {
  label: string;
  color?: string;
  fontSize?: number; // Manim font_size
  mono?: boolean;
  /** Optional Manim coordinates; if omitted, renders in normal flow. */
  x?: number;
  y?: number;
  /** Opaque dark fill behind badge (for overlapping borders/lines). */
  opaque?: boolean;
  opacity?: number;
  scale?: number;
  offsetY?: number;
  glow?: number; // 0..1
  style?: React.CSSProperties;
}

/** Rounded pill badge matching config.py pill_badge(). */
export const PillBadge: React.FC<PillBadgeProps> = ({
  label,
  color = CYAN,
  fontSize = 18,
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
        padding: `${Math.round(fs * 0.34)}px ${Math.round(fs * 0.92)}px`,
        borderRadius: 999,
        border: `2.4px solid ${color}`,
        backgroundColor: opaque ? BG : withAlpha(color, 0.14),
        backgroundImage: opaque
          ? `linear-gradient(${withAlpha(color, 0.16)}, ${withAlpha(color, 0.16)})`
          : undefined,
        color,
        fontFamily: mono ? FONT_MONO : FONT_SANS,
        fontSize: fs,
        fontWeight: 700,
        lineHeight: 1.15,
        whiteSpace: "nowrap",
        opacity,
        boxShadow:
          glow > 0.01 ? `0 0 ${Math.round(28 * glow)}px ${withAlpha(color, 0.45 * glow)}` : undefined,
        ...style,
      }}
    >
      {label}
    </div>
  );
};

export interface CardBoxProps {
  /** Center position in Manim coordinates */
  x?: number;
  y?: number;
  /** Width / height in Manim units */
  width: number;
  height: number;
  borderColor?: string;
  borderWidth?: number;
  fillColor?: string;
  fillOpacity?: number;
  borderRadius?: number;
  opacity?: number;
  scale?: number;
  offsetY?: number;
  glow?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/** Positioned dark-surface rounded card using Manim coordinates and dimensions. */
export const CardBox: React.FC<CardBoxProps> = ({
  x,
  y,
  width,
  height,
  borderColor = BORDER,
  borderWidth = 2.6,
  fillColor = SURFACE,
  fillOpacity = 0.96,
  borderRadius = 22,
  opacity = 1,
  scale = 1,
  offsetY = 0,
  glow = 0,
  children,
  style,
}) => {
  const positioned = x !== undefined && y !== undefined;
  return (
    <div
      style={{
        position: positioned ? "absolute" : "relative",
        left: positioned ? mx(x!) : undefined,
        top: positioned ? my(y!) + offsetY : undefined,
        width: width * 135,
        height: height * 135,
        transform: positioned
          ? `translate(-50%, -50%) scale(${scale})`
          : `translateY(${offsetY}px) scale(${scale})`,
        borderRadius,
        border: `${borderWidth}px solid ${borderColor}`,
        backgroundColor: withAlpha(fillColor, fillOpacity),
        boxSizing: "border-box",
        opacity,
        boxShadow:
          glow > 0.01
            ? `0 0 ${Math.round(32 * glow)}px ${withAlpha(borderColor, 0.42 * glow)}`
            : "0 12px 32px rgba(0, 0, 0, 0.32)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface PositionedTextProps {
  children: React.ReactNode;
  x: number;
  y: number;
  fontSize?: number; // Manim font_size
  color?: string;
  weight?: number;
  mono?: boolean;
  align?: "left" | "center" | "right";
  maxWidth?: number; // Manim units
  opacity?: number;
  offsetY?: number;
  scale?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
}

/** Text positioned at Manim center coordinate (x, y). */
export const PositionedText: React.FC<PositionedTextProps> = ({
  children,
  x,
  y,
  fontSize = 20,
  color = TEXT,
  weight = 400,
  mono = false,
  align = "center",
  maxWidth,
  opacity = 1,
  offsetY = 0,
  scale = 1,
  lineHeight = 1.25,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: mx(x),
      top: my(y) + offsetY,
      transform:
        align === "left"
          ? `translate(0%, -50%) scale(${scale})`
          : align === "right"
            ? `translate(-100%, -50%) scale(${scale})`
            : `translate(-50%, -50%) scale(${scale})`,
      maxWidth: maxWidth ? maxWidth * 135 : undefined,
      fontFamily: mono ? FONT_MONO : FONT_SANS,
      fontSize: mfs(fontSize),
      fontWeight: weight,
      color,
      textAlign: align,
      lineHeight,
      whiteSpace: maxWidth ? "normal" : "nowrap",
      opacity,
      pointerEvents: "none",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Pulse glow helper: returns 0 -> 1 -> 0 for t in [0, 1]. */
export function pulseFactor(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  return Math.sin(Math.PI * t);
}
