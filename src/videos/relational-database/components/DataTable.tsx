import React from "react";
import {
  AMBER,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  MUTED,
  RED,
  SURFACE,
  SURFACE_HI,
  TEXT,
  VIOLET,
  mx,
  my,
  withAlpha,
} from "../config";

export interface TableColumn {
  readonly key: string;
  readonly label: string;
  readonly widthPx: number;
  readonly badge?: "PK" | "FK" | "PK/FK";
  readonly align?: "left" | "center" | "right";
}

export interface CellOverride {
  readonly text?: string;
  readonly color?: string;
  readonly bg?: string;
  readonly bold?: boolean;
}

export interface TableRowSpec {
  readonly id: string;
  readonly cells: Record<string, string>;
  readonly opacity?: number;
  readonly highlightColor?: string;
  readonly dimmed?: boolean;
  readonly strikethrough?: boolean;
  readonly shakePx?: number;
  readonly offsetY?: number;
  readonly cellOverrides?: Record<string, CellOverride>;
}

export interface DataTableLayoutSpec {
  readonly x: number; // Manim x center
  readonly y: number; // Manim y center
  readonly columns: readonly TableColumn[];
  readonly rowCount: number;
  readonly titleBarHeightPx?: number;
  readonly colHeaderHeightPx?: number;
  readonly rowHeightPx?: number;
  readonly scale?: number;
}

const DEFAULT_TITLE_BAR_H = 44;
const DEFAULT_COL_HEADER_H = 40;
const DEFAULT_ROW_H = 44;

export function getTableTotalSize(spec: DataTableLayoutSpec): { width: number; height: number } {
  const width = spec.columns.reduce((sum, c) => sum + c.widthPx, 0);
  const titleH = spec.titleBarHeightPx ?? DEFAULT_TITLE_BAR_H;
  const colH = spec.colHeaderHeightPx ?? DEFAULT_COL_HEADER_H;
  const rowH = spec.rowHeightPx ?? DEFAULT_ROW_H;
  const height = titleH + colH + spec.rowCount * rowH;
  return { width, height };
}

/**
 * Compute exact 1920x1080 SVG pixel coordinates of a table row edge,
 * so Foreign Key and JOIN Bezier curves attach cleanly to the exact row.
 */
export function getTableRowAnchor(
  spec: DataTableLayoutSpec,
  rowIndex: number,
  side: "left" | "right",
  extraOffsetY = 0,
): { x: number; y: number } {
  const { width, height } = getTableTotalSize(spec);
  const scale = spec.scale ?? 1;
  const titleH = spec.titleBarHeightPx ?? DEFAULT_TITLE_BAR_H;
  const colH = spec.colHeaderHeightPx ?? DEFAULT_COL_HEADER_H;
  const rowH = spec.rowHeightPx ?? DEFAULT_ROW_H;

  const cx = mx(spec.x);
  const cy = my(spec.y) + extraOffsetY;

  const dx = side === "left" ? (-width / 2) * scale : (width / 2) * scale;
  const localRowCenterY = -height / 2 + titleH + colH + (rowIndex + 0.5) * rowH;
  return {
    x: cx + dx,
    y: cy + localRowCenterY * scale,
  };
}

export function getTableEdgeAnchor(
  spec: DataTableLayoutSpec,
  side: "left" | "right" | "top" | "bottom",
): { x: number; y: number } {
  const { width, height } = getTableTotalSize(spec);
  const scale = spec.scale ?? 1;
  const cx = mx(spec.x);
  const cy = my(spec.y);
  if (side === "left") return { x: cx - (width / 2) * scale, y: cy };
  if (side === "right") return { x: cx + (width / 2) * scale, y: cy };
  if (side === "top") return { x: cx, y: cy - (height / 2) * scale };
  return { x: cx, y: cy + (height / 2) * scale };
}

export interface DataTableProps {
  title: string;
  subtitle?: string;
  accent?: string;
  columns: readonly TableColumn[];
  rows: readonly TableRowSpec[];
  x: number;
  y: number;
  titleBarHeightPx?: number;
  colHeaderHeightPx?: number;
  rowHeightPx?: number;
  highlightedCols?: Record<string, string>;
  dimmedCols?: readonly string[];
  fontSize?: number;
  opacity?: number;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  glow?: number;
  footerNote?: string;
}

export const DataTable: React.FC<DataTableProps> = ({
  title,
  subtitle,
  accent = CYAN,
  columns,
  rows,
  x,
  y,
  titleBarHeightPx = DEFAULT_TITLE_BAR_H,
  colHeaderHeightPx = DEFAULT_COL_HEADER_H,
  rowHeightPx = DEFAULT_ROW_H,
  highlightedCols,
  dimmedCols,
  fontSize = 18,
  opacity = 1,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  glow = 0,
  footerNote,
}) => {
  const totalWidth = columns.reduce((sum, c) => sum + c.widthPx, 0);
  const bodyHeight = rows.length * rowHeightPx;
  const totalHeight = titleBarHeightPx + colHeaderHeightPx + bodyHeight;
  const dimmedSet = new Set(dimmedCols ?? []);

  const shadow =
    glow > 0.01
      ? `0 0 ${Math.round(30 * glow)}px ${withAlpha(accent, 0.42 * glow)}, 0 14px 36px rgba(0,0,0,0.4)`
      : "0 12px 30px rgba(0,0,0,0.34)";

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x) + offsetX,
        top: my(y) + offsetY,
        width: totalWidth,
        height: totalHeight,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 16,
          overflow: "hidden",
          backgroundColor: withAlpha(SURFACE, 0.98),
          border: `2.4px solid ${glow > 0.15 ? accent : withAlpha(accent, 0.72)}`,
          boxShadow: shadow,
          boxSizing: "border-box",
        }}
      >
      {/* Title Bar */}
      <div
        style={{
          height: titleBarHeightPx,
          backgroundColor: withAlpha(accent, 0.16),
          borderBottom: `1.5px solid ${withAlpha(accent, 0.45)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          padding: "0 16px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: accent,
              boxShadow: `0 0 8px ${accent}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: Math.max(15, fontSize + 1),
              fontWeight: 700,
              color: TEXT,
              letterSpacing: "0.02em",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
        </div>
        {subtitle ? (
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 14,
              fontWeight: 600,
              color: accent,
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </span>
        ) : null}
      </div>

      {/* Column Headers */}
      <div
        style={{
          height: colHeaderHeightPx,
          display: "flex",
          backgroundColor: withAlpha(SURFACE_HI, 0.95),
          borderBottom: `1.5px solid ${BORDER}`,
          boxSizing: "border-box",
        }}
      >
        {columns.map((col, ci) => {
          const colHi = highlightedCols?.[col.key];
          const isDim = dimmedSet.has(col.key);
          const badgeColor = col.badge === "PK" ? AMBER : VIOLET;
          const isCompositeBadge = col.badge === "PK/FK";
          return (
            <div
              key={col.key}
              style={{
                width: col.widthPx,
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent:
                  col.align === "right"
                    ? "flex-end"
                    : col.align === "center"
                      ? "center"
                      : "flex-start",
                gap: col.badge ? 5 : 6,
                padding: col.badge ? "0 8px" : "0 12px",
                boxSizing: "border-box",
                borderRight: ci < columns.length - 1 ? `1px solid ${withAlpha(BORDER, 0.55)}` : undefined,
                backgroundColor: colHi ? withAlpha(colHi, 0.22) : undefined,
                opacity: isDim ? 0.25 : 1,
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: Math.max(14, fontSize - 2),
                  fontWeight: 700,
                  color: colHi ?? MUTED,
                  whiteSpace: "nowrap",
                }}
              >
                {col.label}
              </span>
              {col.badge ? (
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: isCompositeBadge ? 10 : 11,
                    fontWeight: 800,
                    color: badgeColor,
                    background: isCompositeBadge
                      ? `linear-gradient(135deg, ${withAlpha(AMBER, 0.22)}, ${withAlpha(VIOLET, 0.22)})`
                      : withAlpha(badgeColor, 0.16),
                    border: `1px solid ${withAlpha(isCompositeBadge ? AMBER : badgeColor, 0.72)}`,
                    borderRadius: 4,
                    padding: isCompositeBadge ? "1px 4px" : "1px 5px",
                    lineHeight: 1.2,
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                  }}
                >
                  {isCompositeBadge ? (
                    <>
                      <span style={{ color: AMBER }}>PK</span>
                      <span style={{ color: MUTED }}>/</span>
                      <span style={{ color: VIOLET }}>FK</span>
                    </>
                  ) : (
                    col.badge
                  )}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Data Rows */}
      <div style={{ position: "relative", height: bodyHeight }}>
        {rows.map((row, ri) => {
          const rowOp = (row.opacity ?? 1) * (row.dimmed ? 0.22 : 1);
          const rowBg = row.highlightColor
            ? withAlpha(row.highlightColor, 0.19)
            : ri % 2 === 1
              ? withAlpha(SURFACE_HI, 0.35)
              : "transparent";

          return (
            <div
              key={row.id}
              style={{
                position: "relative",
                height: rowHeightPx,
                display: "flex",
                backgroundColor: rowBg,
                borderBottom: ri < rows.length - 1 ? `1px solid ${withAlpha(BORDER, 0.48)}` : undefined,
                boxShadow: row.highlightColor
                  ? `inset 4px 0 0 ${row.highlightColor}`
                  : undefined,
                transform: `translate(${row.shakePx ?? 0}px, ${row.offsetY ?? 0}px)`,
                opacity: rowOp,
                boxSizing: "border-box",
              }}
            >
              {columns.map((col, ci) => {
                const override = row.cellOverrides?.[col.key];
                const colHi = highlightedCols?.[col.key];
                const isDim = dimmedSet.has(col.key);
                const cellText = override?.text ?? row.cells[col.key] ?? "";
                const cellColor = override?.color ?? (cellText === "NULL" ? MUTED : TEXT);
                const cellBg = override?.bg ?? (colHi ? withAlpha(colHi, 0.11) : undefined);

                return (
                  <div
                    key={col.key}
                    style={{
                      width: col.widthPx,
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent:
                        col.align === "right"
                          ? "flex-end"
                          : col.align === "center"
                            ? "center"
                            : "flex-start",
                      padding: "0 12px",
                      boxSizing: "border-box",
                      borderRight:
                        ci < columns.length - 1 ? `1px solid ${withAlpha(BORDER, 0.32)}` : undefined,
                      backgroundColor: cellBg,
                      opacity: isDim ? 0.2 : 1,
                      overflow: "hidden",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: col.badge ? FONT_MONO : FONT_SANS,
                        fontSize,
                        fontWeight:
                          override?.bold || col.badge === "PK" || col.badge === "PK/FK" ? 700 : 500,
                        fontStyle: cellText === "NULL" ? "italic" : "normal",
                        color:
                          (col.badge === "PK" || col.badge === "PK/FK") && !override?.color
                            ? AMBER
                            : cellColor,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {cellText}
                    </span>
                  </div>
                );
              })}
              {row.strikethrough ? (
                <div
                  style={{
                    position: "absolute",
                    left: 10,
                    right: 10,
                    top: "50%",
                    height: 2.5,
                    transform: "translateY(-50%)",
                    backgroundColor: RED,
                    borderRadius: 2,
                    boxShadow: `0 0 8px ${withAlpha(RED, 0.55)}`,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      </div>

      {footerNote ? (
        <div
          style={{
            position: "absolute",
            right: 12,
            top: totalHeight + 10,
            fontFamily: FONT_MONO,
            fontSize: 13,
            color: MUTED,
            whiteSpace: "nowrap",
          }}
        >
          {footerNote}
        </div>
      ) : null}
    </div>
  );
};
