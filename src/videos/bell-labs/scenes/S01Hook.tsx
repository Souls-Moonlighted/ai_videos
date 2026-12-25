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
import { H, STACK_LAYERS, W } from "../config";
import {
  C_BG_DARK,
  C_CARD,
  C_CARD_HI,
  C_CORAL,
  C_EMERALD,
  C_GOLD,
  C_INK,
  C_MUTED,
  C_STROKE,
  C_TEAL,
  hexRgba,
  lerpHex,
  pt,
} from "../palette";

export const S01Hook: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const cx = W / 2;
  const cy = 480;
  const enter = easeOutBack(seg(lt, 0.15, 0.95));
  const split = easeInOutCubic(seg(lt, 4.45, 5.45));
  const chatAlpha = 1.0 - easeOutCubic(seg(lt, 4.45, 5.15));

  const mw = 960;
  const mh = 310;
  const ix = -mw / 2 + 46;
  const iy = -mh / 2 + 196;
  const iw = 680;
  const ih = 84;
  const bx = ix + iw + 22;
  const by = iy;
  const bw = 166;
  const bh = 84;

  const fullMsg = "Hello, Thế giới! こんにちは";
  const typeProg = seg(lt, 1.0, 3.2);
  const nChars = Math.round(typeProg * fullMsg.length);
  const shown = fullMsg.slice(0, nChars);
  const showCaret = lt < 4.1 && Math.floor(lt * 2.5) % 2 === 0;

  const clickT = seg(lt, 3.8, 4.05);
  const pressScale = 1.0 - 0.08 * Math.sin(clickT * Math.PI);
  const btnCol = lerpHex(C_TEAL, C_GOLD, clamp01(seg(lt, 3.85, 4.05)));

  const rp = seg(lt, 3.8, 4.65);
  const rpRad = lerp(30, 190, easeOutCubic(rp));
  const rpAlpha = (1.0 - rp) * 0.85 * chatAlpha;

  const curU = easeInOutCubic(seg(lt, 2.7, 3.72));
  const curX = lerp(220, bx + bw / 2 - 4, curU);
  const curY = lerp(240, by + bh / 2 - 4, curU);
  const curA = easeOutCubic(seg(lt, 2.6, 2.95)) * chatAlpha;

  const titleA = easeOutCubic(seg(lt, 0.25, 0.9)) * chatAlpha;
  const chatScale = lerp(0.84, 1.0, enter) * lerp(1.0, 0.9, split);
  const chatTop = cy - 10 + (1.0 - enter) * 60;

  const barW = 880;
  const barH = 62;
  const gap = 12;
  const topY = 240;
  const blA = easeOutCubic(seg(lt, 5.65, 6.45));

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Ambient glows */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {chatAlpha > 0.01 && (
          <GlowCircleSvg
            id="s01-chat-glow"
            cx={cx}
            cy={chatTop}
            r={480 * chatScale}
            color={C_TEAL}
            alpha={0.14 * chatAlpha}
          />
        )}
        {lt >= 4.4 && (
          <GlowCircleSvg
            id="s01-stack-glow"
            cx={cx}
            cy={725}
            r={420}
            color={C_GOLD}
            alpha={0.18 * split}
          />
        )}
      </svg>

      {/* Phase 1: Chat window */}
      {chatAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: cx,
            top: chatTop,
            width: 0,
            height: 0,
            transform: `scale(${chatScale})`,
            transformOrigin: "0 0",
          }}
        >
          {/* Title above chat card */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: -255,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: pt(34),
              color: C_INK,
              whiteSpace: "nowrap",
              opacity: titleA,
            }}
          >
            ONE EVERYDAY MESSAGE
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: -210,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_SANS,
              fontWeight: 400,
              fontSize: pt(18),
              color: C_MUTED,
              whiteSpace: "nowrap",
              opacity: titleA,
            }}
          >
            How many breakthroughs does it take to press Send?
          </div>

          {/* Main chat card */}
          <div
            style={{
              position: "absolute",
              left: -mw / 2,
              top: -mh / 2 + 20,
              width: mw,
              height: mh,
              borderRadius: 28,
              backgroundColor: C_CARD,
              border: `2.5px solid ${C_STROKE}`,
              boxSizing: "border-box",
              opacity: chatAlpha,
            }}
          >
            {/* Window chrome dots */}
            {[C_CORAL, C_GOLD, C_EMERALD].map((col, k) => (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: 42 + k * 28 - 7,
                  top: 34 - 7,
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: col,
                  opacity: 0.9,
                }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 34,
                transform: "translate(-50%, -50%)",
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(13),
                color: C_MUTED,
                whiteSpace: "nowrap",
                letterSpacing: "0.04em",
              }}
            >
              MESSAGES  •  GLOBAL CHAT
            </div>

            {/* Subtle divider */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 66,
                height: 1.5,
                backgroundColor: C_STROKE,
              }}
            />

            {/* Incoming sample bubble */}
            <div
              style={{
                position: "absolute",
                left: 46,
                top: 94,
                width: 390,
                height: 56,
                borderRadius: 18,
                backgroundColor: hexRgba(C_CARD_HI, 0.9),
                display: "flex",
                alignItems: "center",
                paddingLeft: 22,
                boxSizing: "border-box",
                fontFamily: FONT_SANS,
                fontSize: pt(16),
                color: C_MUTED,
              }}
            >
              Ready to send around the world?
            </div>

            {/* Input box */}
            <div
              style={{
                position: "absolute",
                left: 46,
                top: 176,
                width: iw,
                height: ih,
                borderRadius: 22,
                backgroundColor: C_BG_DARK,
                border: `2.2px solid ${C_TEAL}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                paddingLeft: 28,
                paddingRight: 20,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(22),
                  color: C_INK,
                  whiteSpace: "pre",
                  lineHeight: 1.1,
                }}
              >
                {shown}
              </span>
              {showCaret && (
                <span
                  style={{
                    display: "inline-block",
                    width: 3.5,
                    height: 40,
                    backgroundColor: C_GOLD,
                    marginLeft: shown.length > 0 ? 6 : 0,
                    flexShrink: 0,
                  }}
                />
              )}
            </div>

            {/* SEND button */}
            <div
              style={{
                position: "absolute",
                left: 46 + iw + 22,
                top: 176,
                width: bw,
                height: bh,
                borderRadius: 22,
                backgroundColor: btnCol,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                transform: `scale(${pressScale})`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(18),
                  color: C_BG_DARK,
                  lineHeight: 1,
                }}
              >
                SEND
              </span>
              <svg width={18} height={18} viewBox="0 0 20 20">
                <polygon points="2,2 19,10 2,18 6,10" fill={C_BG_DARK} />
              </svg>
            </div>
          </div>

          {/* Click ripple + vector cursor */}
          <svg
            width={1600}
            height={1000}
            viewBox="-800 -500 1600 1000"
            style={{
              position: "absolute",
              left: -800,
              top: -500,
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            {lt >= 3.8 && rp < 1.0 && (
              <circle
                cx={bx + bw / 2}
                cy={by + bh / 2}
                r={rpRad}
                fill="none"
                stroke={C_GOLD}
                strokeWidth={4.0 * (1.0 - rp) + 1.0}
                strokeOpacity={rpAlpha}
              />
            )}
            {curA > 0.01 && (
              <g transform={`translate(${curX} ${curY}) scale(1.15)`} opacity={curA}>
                <polygon
                  points="0,0 0,28 8,21 14,32 19,29 13,18 22,18"
                  fill={C_INK}
                  stroke={C_BG_DARK}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </g>
            )}
          </svg>
        </div>
      )}

      {/* Phase 2: 7 Hidden Layers Stack */}
      {lt >= 4.4 && (
        <>
          <div
            style={{
              position: "absolute",
              left: cx,
              top: 188,
              transform: "translate(-50%, -50%)",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: pt(26),
              color: C_INK,
              whiteSpace: "nowrap",
              opacity: split,
            }}
          >
            7 HIDDEN LAYERS BENEATH ONE MESSAGE
          </div>

          {STACK_LAYERS.map((layer, i) => {
            const delay = i * 0.08;
            const u = easeOutBack(seg(lt, 4.55 + delay, 5.25 + delay));
            const barA = easeOutCubic(seg(lt, 4.5 + delay, 4.9 + delay));
            if (barA <= 0.001) return null;
            const targetY = topY + i * (barH + gap);
            const yCur = lerp(470, targetY, u);
            const barX = cx - barW / 2;

            return (
              <div
                key={layer.label}
                style={{
                  position: "absolute",
                  left: barX,
                  top: yCur,
                  width: barW,
                  height: barH,
                  borderRadius: 14,
                  backgroundColor: C_CARD,
                  border: `2.2px solid ${layer.color}`,
                  boxSizing: "border-box",
                  opacity: barA,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 10,
                    top: 10,
                    width: 12,
                    height: barH - 20,
                    borderRadius: 6,
                    backgroundColor: layer.color,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    left: 42,
                    fontFamily: FONT_MONO,
                    fontWeight: 600,
                    fontSize: pt(18),
                    color: layer.color,
                  }}
                >
                  {`0${i + 1}`}
                </span>
                <span
                  style={{
                    position: "absolute",
                    left: 98,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: pt(20),
                    color: C_INK,
                  }}
                >
                  {layer.label}
                </span>
                <span
                  style={{
                    position: "absolute",
                    right: 28,
                    fontFamily: FONT_MONO,
                    fontWeight: 600,
                    fontSize: pt(16),
                    color: C_MUTED,
                  }}
                >
                  {layer.year}
                </span>
              </div>
            );
          })}

          <Pill
            x={cx}
            y={795}
            fontSize={pt(16)}
            color={C_BG_DARK}
            bgColor={C_GOLD}
            borderColor={null}
            padX={32}
            padY={12}
            opacity={blA}
          >
            ALL INVENTED AT BELL LABS  •  MURRAY HILL, NJ
          </Pill>
        </>
      )}
    </AbsoluteFill>
  );
};
