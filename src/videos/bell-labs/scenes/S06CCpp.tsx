import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, seg } from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { ArrowHeadSvg, Pill } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
  C_CARD_HI,
  C_CORAL,
  C_EMERALD,
  C_GOLD,
  C_INDIGO,
  C_INK,
  C_MUTED,
  C_SKY,
  C_STROKE,
  C_TEAL,
  hexRgba,
  pt,
} from "../palette";

const GearSvg: React.FC<{
  cx: number;
  cy: number;
  rOuter: number;
  rInner: number;
  teeth: number;
  angleRad: number;
  color: string;
}> = ({ cx, cy, rOuter, rInner, teeth, angleRad, color }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * 2 * Math.PI;
    const a1 = ((i + 0.22) / teeth) * 2 * Math.PI;
    const a2 = ((i + 0.42) / teeth) * 2 * Math.PI;
    const a3 = ((i + 0.72) / teeth) * 2 * Math.PI;
    pts.push(`${Math.cos(a0) * rInner},${Math.sin(a0) * rInner}`);
    pts.push(`${Math.cos(a1) * rOuter},${Math.sin(a1) * rOuter}`);
    pts.push(`${Math.cos(a2) * rOuter},${Math.sin(a2) * rOuter}`);
    pts.push(`${Math.cos(a3) * rInner},${Math.sin(a3) * rInner}`);
  }
  const deg = (angleRad * 180) / Math.PI;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${deg})`}>
      <polygon
        points={pts.join(" ")}
        fill={hexRgba(color, 0.22)}
        stroke={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={0} r={rInner * 0.42} fill={C_CARD} stroke={color} strokeWidth={2.2} />
    </g>
  );
};

interface CodeSpan {
  start: number;
  end: number;
  color: string;
}

const CODE_LINES: Array<{ text: string; spans: CodeSpan[] }> = [
  {
    text: "int main(void) {",
    spans: [
      { start: 0, end: 3, color: C_INDIGO },
      { start: 4, end: 8, color: C_GOLD },
      { start: 9, end: 13, color: C_INDIGO },
    ],
  },
  {
    text: '    char *msg = "Hello";',
    spans: [
      { start: 4, end: 8, color: C_INDIGO },
      { start: 10, end: 13, color: C_INK },
      { start: 16, end: 23, color: C_EMERALD },
    ],
  },
  {
    text: "    send(msg, strlen(msg));",
    spans: [
      { start: 4, end: 8, color: C_TEAL },
      { start: 14, end: 20, color: C_TEAL },
    ],
  },
  {
    text: "    return 0;",
    spans: [
      { start: 4, end: 10, color: C_INDIGO },
      { start: 11, end: 12, color: C_CORAL },
    ],
  },
  { text: "}", spans: [] },
];

function renderHighlightedLine(line: string, spans: CodeSpan[], take: number): React.ReactNode {
  const colors = Array.from({ length: line.length }, () => C_INK);
  for (const sp of spans) {
    for (let p = sp.start; p < Math.min(sp.end, line.length); p++) {
      colors[p] = sp.color;
    }
  }
  const segments: Array<{ text: string; color: string }> = [];
  for (let p = 0; p < take; p++) {
    const c = colors[p];
    if (segments.length > 0 && segments[segments.length - 1].color === c) {
      segments[segments.length - 1].text += line[p];
    } else {
      segments.push({ text: line[p], color: c });
    }
  }
  return segments.map((s, idx) => (
    <span key={idx} style={{ color: s.color }}>
      {s.text}
    </span>
  ));
}

export const S06CCpp: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  // Left card: C (1972)
  const uLeft = easeOutBack(seg(lt, 0.2, 0.9));
  const aLeft = easeOutCubic(seg(lt, 0.15, 0.6));
  const lx = 160;
  const ly = 178;
  const lw = 690;
  const lh = 595;

  const fullChars = CODE_LINES.reduce((acc, l) => acc + l.text.length, 0);
  const shownTotal = Math.floor(seg(lt, 0.7, 3.6) * fullChars);

  const memItems = [
    { addr: "0x10", val: "'H'", col: C_TEAL },
    { addr: "0x14", val: "'e'", col: C_GOLD },
    { addr: "0x18", val: "'l'", col: C_SKY },
    { addr: "0x1C", val: "'l'", col: C_EMERALD },
  ];

  // Bridge arrow
  const brU = easeInOutCubic(seg(lt, 4.1, 4.9));
  const ax0 = 868;
  const ax1 = 1050;
  const ay = 475;
  const axCur = lerp(ax0, ax1, brU);

  // Right card: C++ (1979)
  const uRight = easeOutBack(seg(lt, 4.45, 5.2));
  const aRight = easeOutCubic(seg(lt, 4.45, 4.95));
  const rx = 1070;
  const ry = 178;
  const rw = 690;
  const rh = 595;

  const tags = [
    { label: "WEB BROWSERS", col: C_SKY },
    { label: "GAME ENGINES", col: C_CORAL },
    { label: "DATABASES", col: C_EMERALD },
  ];

  let acc = 0;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Left Card: C (1972) */}
      <div
        style={{
          position: "absolute",
          left: lx,
          top: ly,
          width: lw,
          height: lh,
          borderRadius: 24,
          backgroundColor: C_CARD,
          border: `2.4px solid ${C_GOLD}`,
          boxSizing: "border-box",
          transform: `scale(${lerp(0.92, 1.0, uLeft)})`,
          opacity: aLeft,
        }}
      >
        <Pill
          x={lw / 2}
          y={46}
          fontSize={pt(15)}
          color={C_BG_DARK}
          bgColor={C_GOLD}
          borderColor={null}
          padX={22}
          padY={8}
        >
          C  •  1972  •  DENNIS RITCHIE
        </Pill>

        {/* Code editor box */}
        <div
          style={{
            position: "absolute",
            left: 38,
            top: 96,
            width: lw - 76,
            height: 250,
            borderRadius: 16,
            backgroundColor: C_BG_DARK,
            border: `2px solid ${C_STROKE}`,
            boxSizing: "border-box",
            paddingLeft: 28,
            paddingTop: 28,
          }}
        >
          {CODE_LINES.map((line, idx) => {
            if (shownTotal <= acc) {
              acc += line.text.length;
              return null;
            }
            const take = Math.min(line.text.length, shownTotal - acc);
            acc += line.text.length;
            return (
              <div
                key={idx}
                style={{
                  height: 42,
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(19),
                  lineHeight: "32px",
                  whiteSpace: "pre",
                }}
              >
                {renderHighlightedLine(line.text, line.spans, take)}
              </div>
            );
          })}
        </div>

        {/* Direct Memory Access label */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 392,
            transform: "translateY(-50%)",
            textAlign: "center",
            fontFamily: FONT_MONO,
            fontWeight: 600,
            fontSize: pt(14),
            color: C_MUTED,
          }}
        >
          DIRECT MEMORY ACCESS
        </div>

        {/* Memory boxes */}
        {memItems.map((m, i) => {
          const mu = easeOutBack(seg(lt, 2.2 + i * 0.25, 2.8 + i * 0.25));
          const ma = easeOutCubic(seg(lt, 2.2 + i * 0.25, 2.6 + i * 0.25));
          if (ma <= 0.001) return null;
          return (
            <div
              key={m.addr}
              style={{
                position: "absolute",
                left: 52 + i * 150,
                top: 430,
                width: 130,
                height: 96,
                borderRadius: 14,
                backgroundColor: C_CARD_HI,
                border: `2px solid ${m.col}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transform: `scale(${lerp(0.6, 1.0, mu)})`,
                opacity: ma,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(13),
                  color: m.col,
                  lineHeight: 1,
                }}
              >
                {m.addr}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontWeight: 600,
                  fontSize: pt(24),
                  color: C_INK,
                  lineHeight: 1,
                }}
              >
                {m.val}
              </span>
            </div>
          );
        })}

        {/* Footer */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 42,
            transform: "translateY(50%)",
            textAlign: "center",
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: pt(15),
            color: C_GOLD,
            whiteSpace: "nowrap",
          }}
        >
          Fast • Minimal • Portable across hardware
        </div>
      </div>

      {/* Bridge arrow C -> C++ */}
      {brU > 0.02 && (
        <>
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <line
              x1={ax0}
              y1={ay}
              x2={axCur}
              y2={ay}
              stroke={C_INDIGO}
              strokeOpacity={brU}
              strokeWidth={4.5}
            />
            <ArrowHeadSvg x={axCur + 6} y={ay} size={14} color={C_INDIGO} alpha={brU} />
          </svg>
          <Pill
            x={(ax0 + ax1) / 2}
            y={ay - 36}
            fontFamily={FONT_MONO}
            fontWeight={600}
            fontSize={pt(12)}
            color={C_INDIGO}
            bgColor={C_BG_DARK}
            borderColor={C_INDIGO}
            padX={12}
            padY={5}
            opacity={brU}
          >
            EXTENDS
          </Pill>
        </>
      )}

      {/* Right Card: C++ (1979) */}
      {aRight > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: rx,
            top: ry,
            width: rw,
            height: rh,
            borderRadius: 24,
            backgroundColor: C_CARD,
            border: `2.4px solid ${C_INDIGO}`,
            boxSizing: "border-box",
            transform: `scale(${lerp(0.9, 1.0, uRight)})`,
            opacity: aRight,
          }}
        >
          <Pill
            x={rw / 2}
            y={46}
            fontSize={pt(15)}
            color={C_BG_DARK}
            bgColor={C_INDIGO}
            borderColor={null}
            padX={22}
            padY={8}
          >
            C++  •  1979  •  BJARNE STROUSTRUP
          </Pill>

          {/* Interlocking gears */}
          <svg
            width={rw}
            height={rh}
            viewBox={`${-rw / 2} ${-rh / 2} ${rw} ${rh}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <GearSvg cx={-110} cy={-70} rOuter={92} rInner={68} teeth={12} angleRad={lt * 0.65} color={C_INDIGO} />
            <GearSvg cx={56} cy={-24} rOuter={62} rInner={44} teeth={8} angleRad={-lt * 0.98 + 0.3} color={C_TEAL} />
            <GearSvg cx={165} cy={-116} rOuter={46} rInner={32} teeth={7} angleRad={lt * 1.12} color={C_GOLD} />
          </svg>

          {/* Class cards */}
          <div
            style={{
              position: "absolute",
              left: rw / 2 - 268,
              top: rh / 2 + 52,
              width: 240,
              height: 108,
              borderRadius: 16,
              backgroundColor: C_BG_DARK,
              border: `2px solid ${C_TEAL}`,
              boxSizing: "border-box",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              fontFamily: FONT_MONO,
              fontWeight: 600,
            }}
          >
            <div style={{ fontSize: pt(16), color: C_TEAL, lineHeight: 1.1 }}>{"class Message {"}</div>
            <div style={{ fontSize: pt(15), color: C_INK, lineHeight: 1.1, whiteSpace: "pre" }}>{"  void send();"}</div>
            <div style={{ fontSize: pt(16), color: C_TEAL, lineHeight: 1.1 }}>{"};"}</div>
          </div>

          <div
            style={{
              position: "absolute",
              left: rw / 2 + 28,
              top: rh / 2 + 52,
              width: 240,
              height: 108,
              borderRadius: 16,
              backgroundColor: C_BG_DARK,
              border: `2px solid ${C_GOLD}`,
              boxSizing: "border-box",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              fontFamily: FONT_MONO,
              fontWeight: 600,
            }}
          >
            <div style={{ fontSize: pt(16), color: C_GOLD, lineHeight: 1.1 }}>{"class Engine {"}</div>
            <div style={{ fontSize: pt(15), color: C_INK, lineHeight: 1.1, whiteSpace: "pre" }}>{"  void render();"}</div>
            <div style={{ fontSize: pt(16), color: C_GOLD, lineHeight: 1.1 }}>{"};"}</div>
          </div>

          {/* Outcome pills */}
          {tags.map((t, i) => {
            const tu = easeOutBack(seg(lt, 5.5 + i * 0.25, 6.1 + i * 0.25));
            return (
              <Pill
                key={t.label}
                x={rw / 2 - 202 + i * 202}
                y={rh / 2 + 206}
                fontSize={pt(13)}
                color={t.col}
                bgColor={C_CARD_HI}
                borderColor={t.col}
                padX={16}
                padY={8}
                opacity={tu}
              >
                {t.label}
              </Pill>
            );
          })}

          {/* Footer */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 42,
              transform: "translateY(50%)",
              textAlign: "center",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: pt(15),
              color: C_INDIGO,
              whiteSpace: "nowrap",
            }}
          >
            Objects • High-performance systems at massive scale
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
