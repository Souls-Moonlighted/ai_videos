import React, { useMemo } from "react";
import {
  BG,
  BORDER,
  CYAN,
  FONT_MONO,
  GREEN,
  MUTED,
  SURFACE,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";

export const RULE_110 = 110; // 0b01101110

export function computeRule110(cols: number, rows: number): number[][] {
  const safeCols = Math.max(3, cols);
  const safeRows = Math.max(1, rows);
  let current = new Array<number>(safeCols).fill(0);
  current[Math.max(0, safeCols - 2)] = 1;
  const grid: number[][] = [current];

  for (let r = 1; r < safeRows; r++) {
    const nxt = new Array<number>(safeCols).fill(0);
    for (let c = 0; c < safeCols; c++) {
      const left = c > 0 ? current[c - 1] : 0;
      const center = current[c];
      const right = c < safeCols - 1 ? current[c + 1] : 0;
      const pattern = (left << 2) | (center << 1) | right;
      nxt[c] = (RULE_110 >> pattern) & 1;
    }
    grid.push(nxt);
    current = nxt;
  }
  return grid;
}

export interface Rule110GridProps {
  cols?: number;
  rows?: number;
  cellSize?: number; // Manim units
  /** Number of rows currently visible (supports fractional for smooth reveal) */
  visibleRows?: number;
  x?: number;
  y?: number;
  opacity?: number;
  style?: React.CSSProperties;
}

/** Elementary Cellular Automaton Rule 110 space-time diagram matching cellular.py. */
export const Rule110Grid: React.FC<Rule110GridProps> = ({
  cols = 33,
  rows = 22,
  cellSize = 0.16,
  visibleRows,
  x = 0,
  y = 0,
  opacity = 1,
  style,
}) => {
  const states = useMemo(() => computeRule110(cols, rows), [cols, rows]);
  const tilePx = ms(cellSize * 0.9);
  const gapPx = ms(cellSize * 0.1);
  const totalW = cols * tilePx + (cols - 1) * gapPx;
  const totalH = rows * tilePx + (rows - 1) * gapPx;
  const shown = visibleRows ?? rows;

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x),
        top: my(y),
        transform: "translate(-50%, -50%)",
        width: totalW,
        height: totalH,
        display: "flex",
        flexDirection: "column",
        gap: gapPx,
        opacity,
        ...style,
      }}
    >
      {states.map((row, rIdx) => {
        const rowAlpha = Math.max(0, Math.min(1, shown - rIdx));
        return (
          <div
            key={rIdx}
            style={{
              display: "flex",
              flexDirection: "row",
              gap: gapPx,
              opacity: rowAlpha,
            }}
          >
            {row.map((val, cIdx) => (
              <div
                key={cIdx}
                style={{
                  width: tilePx,
                  height: tilePx,
                  backgroundColor: val === 1 ? CYAN : withAlpha(SURFACE, 0.72),
                  border: `0.8px solid ${val === 1 ? BG : BORDER}`,
                  boxSizing: "border-box",
                  flexShrink: 0,
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export interface Rule110LegendProps {
  x?: number;
  y?: number;
  scale?: number;
  /** Index 0..7 in displayed order (0=111 .. 7=000) to outline-highlight with crisp cyan border */
  activeIndex?: number | null;
  opacity?: number;
}

/** 8-pattern Rule 110 lookup bar with outline-only highlight (never solid fill hiding text). */
export const Rule110Legend: React.FC<Rule110LegendProps> = ({
  x = 0,
  y = 0,
  scale = 0.72,
  activeIndex = null,
  opacity = 1,
}) => {
  const mini = ms(0.22);
  const gap = ms(0.03);
  const patterns = [7, 6, 5, 4, 3, 2, 1, 0];

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x),
        top: my(y),
        transform: `translate(-50%, -50%) scale(${scale})`,
        display: "flex",
        flexDirection: "row",
        gap: ms(0.22),
        padding: `${ms(0.12)}px ${ms(0.18)}px`,
        borderRadius: 18,
        backgroundColor: withAlpha(SURFACE, 0.9),
        border: `2px solid ${BORDER}`,
        opacity,
      }}
    >
      {patterns.map((pattern, idx) => {
        const l = (pattern >> 2) & 1;
        const c = (pattern >> 1) & 1;
        const r = pattern & 1;
        const out = (RULE_110 >> pattern) & 1;
        const isActive = activeIndex === idx;

        return (
          <div
            key={pattern}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: gap + 3,
              padding: "6px 6px 4px",
              borderRadius: 10,
              border: isActive ? `2.8px solid ${CYAN}` : "2.8px solid transparent",
              boxShadow: isActive ? `0 0 14px ${withAlpha(CYAN, 0.45)}` : undefined,
              backgroundColor: "transparent",
            }}
          >
            <div style={{ display: "flex", flexDirection: "row", gap }}>
              {[l, c, r].map((bit, bi) => (
                <div
                  key={bi}
                  style={{
                    width: mini,
                    height: mini,
                    backgroundColor: bit ? CYAN : SURFACE,
                    border: `1.5px solid ${BORDER}`,
                    boxSizing: "border-box",
                  }}
                />
              ))}
            </div>
            <div
              style={{
                width: mini,
                height: mini,
                backgroundColor: out ? CYAN : SURFACE,
                border: `1.8px solid ${out ? CYAN : BORDER}`,
                boxSizing: "border-box",
              }}
            />
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 700,
                color: out ? CYAN : MUTED,
                lineHeight: 1,
                marginTop: 2,
              }}
            >
              {out}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const DEFAULT_GLIDER: readonly (readonly [number, number])[] = [
  [1, 2],
  [2, 3],
  [3, 1],
  [3, 2],
  [3, 3],
];

/** Pure deterministic Game of Life stepper with toroidal wrap-around. */
export function computeLifeGeneration(
  rows: number,
  cols: number,
  initialAlive: readonly (readonly [number, number])[],
  generation: number,
): boolean[][] {
  let state: boolean[][] = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  for (const [r, c] of initialAlive) {
    if (r >= 0 && r < rows && c >= 0 && c < cols) state[r][c] = true;
  }

  const steps = Math.max(0, Math.floor(generation));
  for (let g = 0; g < steps; g++) {
    const nxt: boolean[][] = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let neighbors = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const rr = (r + dr + rows) % rows;
            const cc = (c + dc + cols) % cols;
            if (state[rr][cc]) neighbors++;
          }
        }
        nxt[r][c] = state[r][c] ? neighbors === 2 || neighbors === 3 : neighbors === 3;
      }
    }
    state = nxt;
  }
  return state;
}

export interface GameOfLifeGridProps {
  rows?: number;
  cols?: number;
  cellSize?: number; // Manim units
  initialAlive?: readonly (readonly [number, number])[];
  /** Current generation (integer or smooth float interpolated between g and g+1) */
  generation?: number;
  x?: number;
  y?: number;
  opacity?: number;
  scale?: number;
  style?: React.CSSProperties;
}

/** Conway's Game of Life grid matching cellular.py with smooth cell crossfade between steps. */
export const GameOfLifeGrid: React.FC<GameOfLifeGridProps> = ({
  rows = 12,
  cols = 12,
  cellSize = 0.25,
  initialAlive = DEFAULT_GLIDER,
  generation = 0,
  x = 0,
  y = 0,
  opacity = 1,
  scale = 1,
  style,
}) => {
  const genFloor = Math.max(0, Math.floor(generation));
  const frac = Math.max(0, Math.min(1, generation - genFloor));

  const gridA = useMemo(
    () => computeLifeGeneration(rows, cols, initialAlive, genFloor),
    [rows, cols, initialAlive, genFloor],
  );
  const gridB = useMemo(
    () => (frac > 0.01 ? computeLifeGeneration(rows, cols, initialAlive, genFloor + 1) : gridA),
    [rows, cols, initialAlive, genFloor, frac, gridA],
  );

  const tilePx = ms(cellSize * 0.9);
  const gapPx = ms(cellSize * 0.1);
  const padPx = ms(0.09);

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x),
        top: my(y),
        transform: `translate(-50%, -50%) scale(${scale})`,
        padding: padPx,
        borderRadius: 14,
        backgroundColor: withAlpha(BG, 0.65),
        border: `2.2px solid ${BORDER}`,
        display: "flex",
        flexDirection: "column",
        gap: gapPx,
        opacity,
        ...style,
      }}
    >
      {gridA.map((row, rIdx) => (
        <div key={rIdx} style={{ display: "flex", flexDirection: "row", gap: gapPx }}>
          {row.map((aliveA, cIdx) => {
            const aliveB = gridB[rIdx][cIdx];
            const mix = aliveA === aliveB ? (aliveA ? 1 : 0) : aliveA ? 1 - frac : frac;
            return (
              <div
                key={cIdx}
                style={{
                  width: tilePx,
                  height: tilePx,
                  backgroundColor:
                    mix > 0.01 ? `color-mix(in srgb, ${GREEN} ${Math.round(mix * 95)}%, ${SURFACE})` : withAlpha(SURFACE, 0.9),
                  border: `1.2px solid ${mix > 0.4 ? GREEN : BORDER}`,
                  boxSizing: "border-box",
                  borderRadius: 3,
                  flexShrink: 0,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};
