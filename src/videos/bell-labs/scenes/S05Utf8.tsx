import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutBack, easeOutCubic, lerp, seg } from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { ArrowHeadSvg, Pill } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_CARD_HI,
  C_EMERALD,
  C_GOLD,
  C_INDIGO,
  C_INK,
  C_MUTED,
  C_SKY,
  C_TEAL,
  hexRgba,
  pt,
} from "../palette";

export const S05Utf8: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const matA = easeOutCubic(seg(lt, 0.1, 0.8));
  const mx = 180;
  const my = 178;
  const mw = 1560;
  const mh = 616;

  const items = [
    { ch: "H", lang: "Latin (ASCII)", bytes: ["01001000"], tag: "1 BYTE", col: C_EMERALD },
    { ch: "Ω", lang: "Greek", bytes: ["11001110", "10101001"], tag: "2 BYTES", col: C_SKY },
    { ch: "م", lang: "Arabic", bytes: ["11011001", "10000101"], tag: "2 BYTES", col: C_GOLD },
    {
      ch: "ế",
      lang: "Vietnamese",
      bytes: ["11100001", "10111010", "10111111"],
      tag: "3 BYTES",
      col: C_TEAL,
    },
    {
      ch: "こ",
      lang: "Japanese",
      bytes: ["11100011", "10000001", "10010011"],
      tag: "3 BYTES",
      col: C_INDIGO,
    },
  ];

  const startY = 266;
  const rowH = 84;
  const gap = 14;
  const noteA = easeOutCubic(seg(lt, 5.8, 6.6));

  // Partial arc for coffee ring inner mark (0.4 to 5.1 rad)
  const rInner = 46;
  const cCx = 1614;
  const cCy = 272;
  const a0 = 0.4;
  const a1 = 5.1;
  const x0 = cCx + Math.cos(a0) * rInner;
  const y0 = cCy + Math.sin(a0) * rInner;
  const x1 = cCx + Math.cos(a1) * rInner;
  const y1 = cCy + Math.sin(a1) * rInner;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Diner placemat & connectors SVG */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        {/* Cream placemat background */}
        <rect
          x={mx}
          y={my}
          width={mw}
          height={mh}
          rx={28}
          fill={`rgba(240, 230, 207, ${matA * 0.08})`}
          stroke={hexRgba(C_GOLD, matA * 0.08)}
          strokeWidth={2}
        />
        {/* Dashed inner border */}
        <rect
          x={mx + 22}
          y={my + 22}
          width={mw - 44}
          height={mh - 44}
          rx={18}
          fill="none"
          stroke={hexRgba(C_GOLD, matA * 0.16)}
          strokeWidth={1.6}
          strokeDasharray="12 10"
        />
        {/* Coffee cup ring stain */}
        <circle
          cx={1610}
          cy={275}
          r={58}
          fill="none"
          stroke={`rgba(194, 143, 82, ${matA * 0.16})`}
          strokeWidth={8}
        />
        <path
          d={`M ${x0} ${y0} A ${rInner} ${rInner} 0 1 1 ${x1} ${y1}`}
          fill="none"
          stroke={`rgba(194, 143, 82, ${matA * 0.16})`}
          strokeWidth={2.5}
        />

        {/* Bezier connectors */}
        {items.map((item, i) => {
          const t0 = 0.65 + i * 0.85;
          const uExp = easeOutCubic(seg(lt, t0 + 0.25, t0 + 0.85));
          const a = easeOutCubic(seg(lt, t0, t0 + 0.35));
          if (uExp <= 0.02 || a <= 0.001) return null;
          const cyMid = startY + i * (rowH + gap) + rowH / 2;
          const xStart = 595;
          const xe = lerp(xStart, 685, uExp);
          return (
            <g key={item.lang}>
              <line
                x1={xStart}
                y1={cyMid}
                x2={xe}
                y2={cyMid}
                stroke={hexRgba(item.col, a * 0.75)}
                strokeWidth={2.5}
              />
              {uExp > 0.85 && <ArrowHeadSvg x={xe + 4} y={cyMid} size={10} color={item.col} alpha={a} />}
            </g>
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          left: 230,
          top: 224,
          transform: "translateY(-50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(13),
          color: C_GOLD,
          opacity: matA * 0.72,
          whiteSpace: "nowrap",
        }}
      >
        DINER PLACEMAT SKETCH  •  1992
      </div>

      {/* 5 script rows */}
      {items.map((item, i) => {
        const t0 = 0.65 + i * 0.85;
        const uIn = easeOutBack(seg(lt, t0, t0 + 0.55));
        const uExp = easeOutCubic(seg(lt, t0 + 0.25, t0 + 0.85));
        const a = easeOutCubic(seg(lt, t0, t0 + 0.35));
        if (a <= 0.001) return null;

        const ry = startY + i * (rowH + gap);
        const cyMid = ry + rowH / 2;
        const tx = lerp(180, 260, uIn);
        const bx0 = 708;
        const bw = 212;
        const bgap = 18;
        const baTag = easeOutCubic(seg(lt, t0 + 0.65, t0 + 1.05));

        return (
          <React.Fragment key={item.lang}>
            {/* Character tile */}
            <div
              style={{
                position: "absolute",
                left: tx,
                top: ry,
                width: 86,
                height: rowH,
                borderRadius: 16,
                backgroundColor: C_CARD_HI,
                border: `2.4px solid ${item.col}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(34),
                color: C_INK,
                opacity: a,
              }}
            >
              {item.ch}
            </div>

            {/* Language label */}
            <div
              style={{
                position: "absolute",
                left: tx + 112,
                top: cyMid,
                transform: "translateY(-50%)",
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(18),
                color: C_MUTED,
                opacity: a,
                whiteSpace: "nowrap",
              }}
            >
              {item.lang}
            </div>

            {/* Byte blocks */}
            {item.bytes.map((bits, j) => {
              const bu = easeOutBack(seg(lt, t0 + 0.35 + j * 0.14, t0 + 0.82 + j * 0.14));
              const ba = easeOutCubic(seg(lt, t0 + 0.35 + j * 0.14, t0 + 0.65 + j * 0.14));
              if (ba <= 0.001) return null;
              const bx = bx0 + j * (bw + bgap);
              const prefixLen =
                item.bytes.length === 1
                  ? 1
                  : j === 0 && item.bytes.length === 2
                    ? 3
                    : j === 0
                      ? 4
                      : 2;

              return (
                <div
                  key={j}
                  style={{
                    position: "absolute",
                    left: bx,
                    top: cyMid - 30,
                    width: bw,
                    height: 60,
                    borderRadius: 12,
                    backgroundColor: C_BG_DARK,
                    border: `2px solid ${item.col}`,
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_MONO,
                    fontWeight: 600,
                    fontSize: pt(20),
                    transform: `scale(${lerp(0.7, 1.0, bu)})`,
                    opacity: ba,
                    letterSpacing: "0.02em",
                  }}
                >
                  <span style={{ color: item.col }}>{bits.slice(0, prefixLen)}</span>
                  <span style={{ color: C_INK }}>{bits.slice(prefixLen)}</span>
                </div>
              );
            })}

            {/* Byte count pill */}
            {uExp > 0.5 && (
              <Pill
                x={1525}
                y={cyMid}
                fontFamily={FONT_MONO}
                fontWeight={600}
                fontSize={pt(14)}
                color={C_BG_DARK}
                bgColor={item.col}
                borderColor={null}
                padX={18}
                padY={8}
                opacity={baTag}
              >
                {item.tag}
              </Pill>
            )}
          </React.Fragment>
        );
      })}

      {/* Bottom takeaway */}
      <div
        style={{
          position: "absolute",
          left: W / 2,
          top: 828,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: pt(17),
          color: C_GOLD,
          opacity: noteA,
          whiteSpace: "nowrap",
        }}
      >
        100% backward-compatible with ASCII  •  Over 1,100,000 possible characters
      </div>
    </AbsoluteFill>
  );
};
