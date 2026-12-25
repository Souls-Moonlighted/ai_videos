import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seg,
} from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { GlowCircleSvg, Pill } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
  C_CARD_HI,
  C_EMERALD,
  C_GOLD,
  C_INDIGO,
  C_INK,
  C_MUTED,
  C_SKY,
  C_STROKE,
  C_TEAL,
  pt,
} from "../palette";

const ROOT = { x: 460, y: 290 };

const DIRS = [
  { name: "/bin", x: 250, y: 420, color: C_GOLD },
  { name: "/usr", x: 390, y: 420, color: C_TEAL },
  { name: "/dev", x: 530, y: 420, color: C_SKY },
  { name: "/home", x: 670, y: 420, color: C_INDIGO },
] as const;

const LEAVES = [
  { name: "ls", x: 250, y: 540, px: 250, py: 420, color: C_GOLD },
  { name: "lib", x: 390, y: 540, px: 390, py: 420, color: C_TEAL },
  { name: "tty", x: 530, y: 540, px: 530, py: 420, color: C_SKY },
  { name: "msg", x: 670, y: 540, px: 670, py: 420, color: C_INDIGO },
] as const;

const STAGES = [
  { label: "read", x: 960, color: C_TEAL },
  { label: "filter", x: 1292, color: C_GOLD },
  { label: "send", x: 1624, color: C_EMERALD },
] as const;

const CHILDREN = [
  { title: "LINUX", sub: "Servers • Cloud • Supercomputers", x: 460, color: C_GOLD },
  { title: "macOS", sub: "BSD-derived Desktop OS", x: 960, color: C_TEAL },
  { title: "ANDROID", sub: "Billions of Smartphones", x: 1460, color: C_EMERALD },
] as const;

export const S07Unix: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const aL = easeOutCubic(seg(lt, 0.15, 0.7));
  const fanU = easeInOutCubic(seg(lt, 5.4, 6.2));
  const origin = { x: 960, y: 618 };

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* SVG Layer: panels, tree connectors, pipe conduits, glowing packets, fan-out curves */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        {/* Left panel card */}
        <rect
          x={150}
          y={178}
          width={620}
          height={440}
          rx={24}
          fill={C_CARD}
          stroke={C_STROKE}
          strokeWidth={2.2}
          opacity={aL}
        />

        {/* Tree lines: root -> dirs */}
        {DIRS.map((d, i) => {
          const u = easeOutCubic(seg(lt, 0.6 + i * 0.2, 1.3 + i * 0.2));
          if (u <= 0.001) return null;
          const ex = lerp(ROOT.x, d.x, u);
          const ey = lerp(ROOT.y, d.y, u);
          return (
            <line
              key={d.name}
              x1={ROOT.x}
              y1={ROOT.y + 22}
              x2={ex}
              y2={ey}
              stroke={d.color}
              strokeWidth={2.5}
              opacity={aL * 0.75}
            />
          );
        })}

        {/* Tree lines: dirs -> leaves */}
        {LEAVES.map((lf, i) => {
          const u = easeOutCubic(seg(lt, 1.6 + i * 0.2, 2.3 + i * 0.2));
          if (u <= 0.001) return null;
          const ex = lerp(lf.px, lf.x, u);
          const ey = lerp(lf.py, lf.y, u);
          return (
            <line
              key={lf.name}
              x1={lf.px}
              y1={lf.py + 22}
              x2={ex}
              y2={ey}
              stroke={lf.color}
              strokeWidth={2.0}
              opacity={aL * 0.55}
            />
          );
        })}

        {/* Right panel card */}
        <rect
          x={815}
          y={178}
          width={955}
          height={440}
          rx={24}
          fill={C_CARD}
          stroke={C_STROKE}
          strokeWidth={2.2}
          opacity={aL}
        />

        {/* Pipe conduits */}
        {[0, 1].map((i) => {
          const x0 = STAGES[i].x + 92;
          const x1 = STAGES[i + 1].x - 92;
          return (
            <g key={`pipe-${i}`} opacity={aL}>
              <line
                x1={x0}
                y1={390}
                x2={x1}
                y2={390}
                stroke={C_STROKE}
                strokeWidth={18}
                strokeLinecap="round"
              />
              <line
                x1={x0}
                y1={390}
                x2={x1}
                y2={390}
                stroke={C_BG_DARK}
                strokeWidth={12}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Flowing glowing data packets along pipes */}
        {lt >= 1.5 &&
          Array.from({ length: 6 }, (_, p) => {
            const frac = (lt * 0.42 + p * 0.166) % 1.0;
            const px = lerp(960, 1624, frac);
            const col = frac < 0.35 ? C_TEAL : frac < 0.68 ? C_GOLD : C_EMERALD;
            return (
              <g key={`pkt-${p}`}>
                <GlowCircleSvg
                  id={`s07-pkt-glow-${p}`}
                  cx={px}
                  cy={390}
                  r={22}
                  color={col}
                  alpha={0.45}
                />
                <circle cx={px} cy={390} r={7} fill={col} />
              </g>
            );
          })}

        {/* Bottom fan-out curves */}
        {fanU > 0.01 &&
          CHILDREN.map((ch) => {
            const ex = lerp(origin.x, ch.x, fanU);
            const ey = lerp(origin.y, 695, fanU);
            return (
              <path
                key={`curve-${ch.title}`}
                d={`M ${origin.x} ${origin.y} C ${origin.x} 665, ${ex} 650, ${ex} ${ey}`}
                fill="none"
                stroke={ch.color}
                strokeWidth={3.0}
                opacity={fanU * 0.85}
              />
            );
          })}
      </svg>

      {/* Left panel title */}
      <div
        style={{
          position: "absolute",
          left: 460,
          top: 218,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(15),
          color: C_TEAL,
          opacity: aL,
          whiteSpace: "nowrap",
        }}
      >
        HIERARCHICAL FILE TREE
      </div>

      {/* Tree root pill */}
      <Pill
        x={ROOT.x}
        y={ROOT.y}
        fontFamily={FONT_MONO}
        fontWeight={700}
        fontSize={pt(22)}
        color={C_BG_DARK}
        bgColor={C_TEAL}
        borderColor={null}
        padX={28}
        padY={10}
        opacity={aL}
      >
        /
      </Pill>

      {/* Tree dir pills */}
      {DIRS.map((d, i) => {
        const u = easeOutBack(seg(lt, 1.0 + i * 0.2, 1.6 + i * 0.2));
        return (
          <Pill
            key={d.name}
            x={d.x}
            y={d.y}
            fontFamily={FONT_MONO}
            fontWeight={600}
            fontSize={pt(16)}
            color={C_INK}
            bgColor={C_BG_DARK}
            borderColor={d.color}
            padX={18}
            padY={9}
            opacity={aL * clamp01(u)}
          >
            {d.name}
          </Pill>
        );
      })}

      {/* Tree leaf pills */}
      {LEAVES.map((lf, i) => {
        const u = easeOutBack(seg(lt, 2.0 + i * 0.2, 2.6 + i * 0.2));
        return (
          <Pill
            key={lf.name}
            x={lf.x}
            y={lf.y}
            fontFamily={FONT_MONO}
            fontWeight={600}
            fontSize={pt(14)}
            color={lf.color}
            bgColor={C_CARD_HI}
            borderColor={lf.color}
            padX={18}
            padY={7}
            opacity={aL * clamp01(u)}
          >
            {lf.name}
          </Pill>
        );
      })}

      {/* Right panel title */}
      <div
        style={{
          position: "absolute",
          left: 1292,
          top: 218,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(15),
          color: C_GOLD,
          opacity: aL,
          whiteSpace: "nowrap",
        }}
      >
        MODULAR PIPELINE &nbsp;•&nbsp; DO ONE THING WELL
      </div>

      {/* Pipe symbol badges above conduits */}
      {[0, 1].map((i) => {
        const xMid = (STAGES[i].x + 92 + STAGES[i + 1].x - 92) / 2;
        return (
          <Pill
            key={`sym-${i}`}
            x={xMid}
            y={332}
            fontFamily={FONT_MONO}
            fontWeight={700}
            fontSize={pt(20)}
            color={C_GOLD}
            bgColor={C_BG_DARK}
            borderColor={C_GOLD}
            padX={14}
            padY={4}
            opacity={aL}
          >
            |
          </Pill>
        );
      })}

      {/* Stage boxes (drawn over flowing packets) */}
      {STAGES.map((st, i) => {
        const u = easeOutBack(seg(lt, 1.0 + i * 0.35, 1.7 + i * 0.35));
        const sc = lerp(0.75, 1.0, u);
        return (
          <div
            key={st.label}
            style={{
              position: "absolute",
              left: st.x,
              top: 390,
              width: 176,
              height: 112,
              borderRadius: 20,
              backgroundColor: C_BG_DARK,
              border: `3px solid ${st.color}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translate(-50%, -50%) scale(${sc})`,
              opacity: aL,
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: pt(24),
              color: st.color,
            }}
          >
            {st.label}
          </div>
        );
      })}

      {/* Terminal command example */}
      <div
        style={{
          position: "absolute",
          left: 1292,
          top: 536,
          transform: "translate(-50%, -50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(18),
          color: C_INK,
          opacity: easeOutCubic(seg(lt, 2.2, 3.2)),
          whiteSpace: "nowrap",
        }}
      >
        $ cat message.txt &nbsp;|&nbsp; encode_utf8 &nbsp;|&nbsp; send_packet
      </div>

      {/* Bottom fan-out cards */}
      {fanU > 0.01 &&
        CHILDREN.map((ch, i) => {
          const cu = easeOutBack(seg(lt, 5.95 + i * 0.16, 6.6 + i * 0.16));
          const ca = easeOutCubic(seg(lt, 5.95 + i * 0.16, 6.35 + i * 0.16));
          if (ca <= 0.001) return null;
          const sc = lerp(0.75, 1.0, cu);
          return (
            <div
              key={ch.title}
              style={{
                position: "absolute",
                left: ch.x,
                top: 748,
                width: 370,
                height: 96,
                borderRadius: 20,
                backgroundColor: C_CARD_HI,
                border: `2.5px solid ${ch.color}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transform: `translate(-50%, -50%) scale(${sc})`,
                opacity: ca,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(22),
                  color: ch.color,
                  lineHeight: 1.1,
                }}
              >
                {ch.title}
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 400,
                  fontSize: pt(13),
                  color: C_MUTED,
                  lineHeight: 1.1,
                }}
              >
                {ch.sub}
              </span>
            </div>
          );
        })}

    </AbsoluteFill>
  );
};
