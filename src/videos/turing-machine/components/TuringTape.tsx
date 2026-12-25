import React from "react";
import {
  AMBER,
  BORDER,
  FONT_MONO,
  MUTED,
  SURFACE,
  TEXT,
  mfs,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";

export interface TuringTapeProps {
  symbols: readonly string[];
  /** Center position in Manim coordinates */
  x?: number;
  y?: number;
  /** Supports fractional values for smooth animated sliding of the head pointer! */
  headIndex?: number;
  cellSize?: number; // Manim units (default 0.78)
  stateLabel?: string;
  stateColor?: string;
  showHead?: boolean;
  headOpacity?: number;
  /** Per-cell highlight colors (border + soft tint) */
  cellHighlights?: Record<number, { color: string; intensity?: number; fillOpacity?: number }>;
  /** Per-symbol text color overrides */
  symbolColors?: Record<number, string>;
  /** Optional scale multiplier (e.g. subtle pop-in) */
  scale?: number;
  opacity?: number;
  offsetY?: number;
  /** Override active cell border color even when head is hidden */
  activeCellColor?: string;
  /** Show left/right infinite ellipsis markers */
  showEllipsis?: boolean;
  /** Optional custom width/height shift for labels/braces referencing exact cell centers */
  style?: React.CSSProperties;
}

/** Helper to compute exact Manim x center of cell `index` for a tape centered at `centerX`. */
export function getTapeCellX(
  index: number,
  count: number,
  cellSize: number,
  centerX = 0,
): number {
  const gap = cellSize * 0.08;
  const step = cellSize + gap;
  const totalW = count * cellSize + (count - 1) * gap;
  return centerX - totalW / 2 + cellSize / 2 + index * step;
}

/** Reusable horizontal Turing machine tape with smooth sliding head and state pill. */
export const TuringTape: React.FC<TuringTapeProps> = ({
  symbols,
  x = 0,
  y = 0,
  headIndex = 0,
  cellSize = 0.78,
  stateLabel = "q0",
  stateColor = AMBER,
  showHead = true,
  headOpacity = 1,
  cellHighlights,
  symbolColors,
  scale = 1,
  opacity = 1,
  offsetY = 0,
  activeCellColor,
  showEllipsis = true,
  style,
}) => {
  const cellPx = ms(cellSize);
  const gapPx = ms(cellSize * 0.08);
  const radiusPx = ms(cellSize * 0.12);
  const symFontSize = Math.max(20, Math.round(cellSize * 34 * 1.42));
  const ellipsisFontSize = Math.max(22, Math.round(cellSize * 28 * 1.42));
  const badgeFontSize = Math.max(16, Math.round(cellSize * 19 * 1.38));
  const badgeHeight = Math.max(38, ms(cellSize * 0.44));
  const triW = ms(cellSize * 0.28);
  const triH = ms(cellSize * 0.22);
  const stepPx = cellPx + gapPx;

  const clampedHead = Math.max(0, Math.min(Math.max(0, symbols.length - 1), headIndex));
  const nearestHead = Math.round(clampedHead);
  const totalWidthPx = symbols.length * cellPx + Math.max(0, symbols.length - 1) * gapPx;

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x),
        top: my(y) + offsetY,
        transform: `translate(-50%, -50%) scale(${scale})`,
        width: totalWidthPx,
        height: cellPx,
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    >
      {/* Infinite-tape ellipsis markers */}
      {showEllipsis ? (
        <>
          <div
            style={{
              position: "absolute",
              right: totalWidthPx + ms(cellSize * 0.24),
              top: cellPx / 2,
              transform: "translateY(-50%)",
              fontFamily: FONT_MONO,
              fontSize: ellipsisFontSize,
              color: MUTED,
              opacity: 0.55,
              whiteSpace: "nowrap",
            }}
          >
            ...
          </div>
          <div
            style={{
              position: "absolute",
              left: totalWidthPx + ms(cellSize * 0.24),
              top: cellPx / 2,
              transform: "translateY(-50%)",
              fontFamily: FONT_MONO,
              fontSize: ellipsisFontSize,
              color: MUTED,
              opacity: 0.55,
              whiteSpace: "nowrap",
            }}
          >
            ...
          </div>
        </>
      ) : null}

      {/* Cells row */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: gapPx,
          alignItems: "center",
        }}
      >
        {symbols.map((sym, idx) => {
          const isHead = showHead && headOpacity > 0.05 && idx === nearestHead;
          const hl = cellHighlights?.[idx];
          const hlIntensity = hl?.intensity ?? 1;
          const hlFill = hl?.fillOpacity ?? 0.2;

          let strokeColor = BORDER;
          let strokeWidth = 2.4;
          let bgColor = SURFACE;
          let zIndex = 1;
          let cellScale = 1;
          let glowShadow: string | undefined;

          if (isHead) {
            strokeColor = activeCellColor ?? stateColor;
            strokeWidth = 4.2;
            zIndex = 3;
          }

          if (hl && hlIntensity > 0.01) {
            strokeColor = hl.color;
            strokeWidth = 2.4 + 2.2 * hlIntensity;
            bgColor = `color-mix(in srgb, ${hl.color} ${Math.round(hlFill * hlIntensity * 100)}%, ${SURFACE})`;
            zIndex = 4;
            cellScale = 1 + 0.06 * hlIntensity * 0.4;
            glowShadow = `0 0 ${Math.round(22 * hlIntensity)}px ${withAlpha(hl.color, 0.45 * hlIntensity)}`;
          } else if (isHead) {
            glowShadow = `0 0 18px ${withAlpha(strokeColor, 0.28)}`;
          }

          const symColor = symbolColors?.[idx] ?? (sym === "_" ? MUTED : TEXT);
          const displaySym = String(sym);
          const fontScale = displaySym.length > 2 ? 0.62 : displaySym.length === 2 ? 0.8 : 1;

          return (
            <div
              key={idx}
              style={{
                width: cellPx,
                height: cellPx,
                borderRadius: radiusPx,
                backgroundColor: bgColor,
                border: `${strokeWidth}px solid ${strokeColor}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_MONO,
                fontSize: Math.round(symFontSize * fontScale),
                fontWeight: 600,
                color: symColor,
                position: "relative",
                zIndex,
                transform: cellScale !== 1 ? `scale(${cellScale})` : undefined,
                boxShadow: glowShadow,
                flexShrink: 0,
              }}
            >
              {displaySym}
            </div>
          );
        })}
      </div>

      {/* Sliding Read/Write Head Triangle + State Pill */}
      {showHead ? (
        <div
          style={{
            position: "absolute",
            left: cellPx / 2 + clampedHead * stepPx,
            top: cellPx + ms(cellSize * 0.13),
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: ms(cellSize * 0.07),
            opacity: headOpacity,
            zIndex: 5,
          }}
        >
          {/* Upward triangle pointer */}
          <svg width={triW} height={triH} viewBox="0 0 28 22" style={{ display: "block" }}>
            <polygon points="14,0 28,22 0,22" fill={stateColor} />
          </svg>
          {/* State pill */}
          <div
            style={{
              height: badgeHeight,
              minWidth: ms(cellSize * 0.95),
              padding: `0 ${ms(cellSize * 0.2)}px`,
              borderRadius: badgeHeight / 2,
              backgroundColor: SURFACE,
              border: `2.6px solid ${stateColor}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_MONO,
              fontSize: badgeFontSize,
              fontWeight: 700,
              color: stateColor,
              whiteSpace: "nowrap",
              boxShadow: `0 0 14px ${withAlpha(stateColor, 0.26)}`,
            }}
          >
            {stateLabel}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// Convenience export for scenes importing FONT_MONO color helper
export { mfs };
