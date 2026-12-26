import React from "react";
import {
  AMBER,
  BORDER,
  CYAN,
  FONT_MONO,
  GREEN,
  MUTED,
  SURFACE,
  SURFACE_HI,
  TEXT,
  VIOLET,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";

const KEYWORDS = new Set([
  "SELECT",
  "FROM",
  "WHERE",
  "JOIN",
  "INNER",
  "LEFT",
  "RIGHT",
  "ON",
  "AND",
  "OR",
  "AS",
  "BEGIN",
  "UPDATE",
  "SET",
  "COMMIT",
  "ROLLBACK",
  "INSERT",
  "INTO",
  "VALUES",
  "DELETE",
  "CREATE",
  "TABLE",
  "PRIMARY",
  "FOREIGN",
  "KEY",
  "REFERENCES",
  "NOT",
  "NULL",
  "UNIQUE",
  "CHECK",
  "BETWEEN",
  "ORDER",
  "BY",
  "LIMIT",
  "INT",
  "TEXT",
  "DECIMAL",
  "INDEX",
]);

function splitInlineComment(line: string): { code: string; comment: string } {
  let inSingleQuote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'") {
      if (inSingleQuote && line[i + 1] === "'") {
        i++; // skip escaped SQL single quote ''
      } else {
        inSingleQuote = !inSingleQuote;
      }
      continue;
    }
    if (!inSingleQuote && ch === "-" && line[i + 1] === "-") {
      return { code: line.slice(0, i), comment: line.slice(i) };
    }
  }
  return { code: line, comment: "" };
}

function renderHighlightedLine(line: string): React.ReactNode[] {
  const { code, comment } = splitInlineComment(line);
  const out: React.ReactNode[] = [];

  if (code) {
    // Split preserving whitespace, single-quoted strings (with '' escapes), algebra symbols, operators, identifiers
    const tokens = code.match(
      /'(?:''|[^'])*'|σ|π|⋈|[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|\s+|[^\sA-Za-z0-9_']+/g,
    ) ?? [code];
    tokens.forEach((tok, idx) => {
      if (tok.startsWith("'")) {
        out.push(
          <span key={idx} style={{ color: GREEN }}>
            {tok}
          </span>,
        );
      } else if (tok === "σ" || tok === "π" || tok === "⋈") {
        out.push(
          <span key={idx} style={{ color: AMBER, fontWeight: 700 }}>
            {tok}
          </span>,
        );
      } else if (/^\d/.test(tok)) {
        out.push(
          <span key={idx} style={{ color: AMBER }}>
            {tok}
          </span>,
        );
      } else if (KEYWORDS.has(tok.toUpperCase())) {
        out.push(
          <span key={idx} style={{ color: CYAN, fontWeight: 700 }}>
            {tok}
          </span>,
        );
      } else if (/^[=<>!(),.;+\-*]+$/.test(tok)) {
        out.push(
          <span key={idx} style={{ color: VIOLET }}>
            {tok}
          </span>,
        );
      } else {
        out.push(<span key={idx}>{tok}</span>);
      }
    });
  }

  if (comment) {
    out.push(
      <span key="comment" style={{ color: MUTED, fontStyle: "italic" }}>
        {comment}
      </span>,
    );
  }

  return out;
}

export interface SqlCodeBlockProps {
  title?: string;
  lines: readonly string[];
  x: number;
  y: number;
  width: number; // Manim units
  height?: number; // Manim units (optional auto)
  accent?: string;
  fontSize?: number; // CSS px
  activeLines?: readonly number[]; // 0-based indices
  revealLines?: number; // e.g. 0..lines.length
  opacity?: number;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  glow?: number;
}

export const SqlCodeBlock: React.FC<SqlCodeBlockProps> = ({
  title = "SQL",
  lines,
  x,
  y,
  width,
  height,
  accent = CYAN,
  fontSize = 22,
  activeLines,
  revealLines,
  opacity = 1,
  offsetX = 0,
  offsetY = 0,
  scale = 1,
  glow = 0,
}) => {
  const activeSet = new Set(activeLines ?? []);
  const hasActive = activeSet.size > 0;
  const maxLines = revealLines !== undefined ? revealLines : lines.length;

  return (
    <div
      style={{
        position: "absolute",
        left: mx(x) + offsetX,
        top: my(y) + offsetY,
        width: ms(width),
        height: height !== undefined ? ms(height) : undefined,
        transform: `translate(-50%, -50%) scale(${scale})`,
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: withAlpha(SURFACE, 0.97),
        border: `2.2px solid ${glow > 0.1 ? accent : withAlpha(BORDER, 0.95)}`,
        boxShadow:
          glow > 0.01
            ? `0 0 ${Math.round(28 * glow)}px ${withAlpha(accent, 0.4 * glow)}, 0 14px 36px rgba(0,0,0,0.42)`
            : "0 12px 30px rgba(0,0,0,0.36)",
        opacity,
        boxSizing: "border-box",
      }}
    >
      {/* Header chrome */}
      <div
        style={{
          height: 38,
          backgroundColor: withAlpha(SURFACE_HI, 0.96),
          borderBottom: `1.5px solid ${BORDER}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#F87171", opacity: 0.7 }} />
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#FBBF24", opacity: 0.7 }} />
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#34D399", opacity: 0.7 }} />
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 14,
            fontWeight: 700,
            color: accent,
            letterSpacing: "0.06em",
          }}
        >
          {title}
        </span>
      </div>

      {/* Code lines */}
      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
        {lines.map((line, i) => {
          const isComment = line.trimStart().startsWith("--");
          const isActive = activeSet.has(i);
          const visible = i < maxLines;
          const lineOpacity = visible ? (hasActive && !isActive ? 0.36 : 1) : 0;

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                fontFamily: FONT_MONO,
                fontSize,
                lineHeight: 1.42,
                color: isComment ? MUTED : TEXT,
                padding: "2px 10px",
                marginLeft: -10,
                marginRight: -10,
                borderRadius: 7,
                backgroundColor: isActive ? withAlpha(accent, 0.14) : "transparent",
                borderLeft: isActive ? `3px solid ${accent}` : "3px solid transparent",
                opacity: lineOpacity,
                whiteSpace: "pre",
              }}
            >
              <span
                style={{
                  width: 28,
                  color: withAlpha(MUTED, 0.72),
                  fontSize: Math.max(13, fontSize - 5),
                  userSelect: "none",
                }}
              >
                {i + 1}
              </span>
              {isComment ? (
                <span style={{ fontStyle: "italic" }}>{line}</span>
              ) : (
                <span>{renderHighlightedLine(line)}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
