import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, seg } from "../../../shared/easing";
import { FONT_MONO, FONT_SANS } from "../../../shared/fonts";
import { ArrowHeadSvg, GlowCircleSvg, Pill } from "../components/Chrome";
import { H, W } from "../config";
import {
  C_BG_DARK,
  C_BLUEPRINT,
  C_CARD,
  C_CARD_HI,
  C_GOLD,
  C_INK,
  C_MUTED,
  C_SKY,
  C_STROKE,
  C_TEAL,
  hexRgba,
  pt,
} from "../palette";

const CalloutIcon: React.FC<{ kind: "union" | "campus" | "factory"; col: string }> = ({
  kind,
  col,
}) => (
  <svg width={64} height={64} viewBox="-32 -32 64 64" style={{ flexShrink: 0 }}>
    <circle
      cx={0}
      cy={0}
      r={28}
      fill={hexRgba(col, 0.14)}
      stroke={hexRgba(col, 0.72)}
      strokeWidth={1.8}
    />
    {kind === "union" && (
      <>
        <circle cx={-7} cy={0} r={10} fill="none" stroke={col} strokeWidth={2.6} />
        <circle cx={7} cy={0} r={10} fill="none" stroke={col} strokeWidth={2.6} />
      </>
    )}
    {kind === "campus" && (
      <>
        <rect x={-15} y={-4} width={30} height={14} rx={2} fill={col} />
        <rect x={-8} y={-13} width={16} height={10} rx={2} fill={col} />
        {[-10, -2, 6].map((wx) => (
          <rect key={wx} x={wx} y={0} width={4} height={5} fill={C_BG_DARK} />
        ))}
      </>
    )}
    {kind === "factory" && (
      <>
        <circle cx={0} cy={-2} r={9} fill={col} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const ang = (k * Math.PI) / 3 - Math.PI / 6;
          return (
            <line
              key={k}
              x1={Math.cos(ang) * 13}
              y1={-2 + Math.sin(ang) * 13}
              x2={Math.cos(ang) * 18}
              y2={-2 + Math.sin(ang) * 18}
              stroke={col}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          );
        })}
        <rect x={-5} y={9} width={10} height={5} rx={2} fill={col} />
      </>
    )}
  </svg>
);

export const S02IntroFounded: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const cx = W / 2;
  const ty = 214;

  const nodes = [
    {
      nx: 360,
      year: "1876",
      title: "Bell's Telephone",
      sub: "Patent No. 174,465",
      col: C_SKY,
      t0: 0.25,
      featured: false,
    },
    {
      nx: 960,
      year: "1925",
      title: "Bell Labs Founded",
      sub: "AT&T Research Arm",
      col: C_GOLD,
      t0: 1.15,
      featured: true,
    },
    {
      nx: 1560,
      year: "1941",
      title: "Murray Hill Campus",
      sub: "New Jersey Flagship",
      col: C_TEAL,
      t0: 2.05,
      featured: false,
    },
  ];

  const trackA = easeOutCubic(seg(lt, 0.15, 0.6));
  const uSeg1 = easeInOutCubic(seg(lt, 0.5, 1.25));
  const uSeg2 = easeInOutCubic(seg(lt, 1.4, 2.18));

  // Blueprint band
  const bx = 220;
  const byTop = 306;
  const bw = 1480;
  const bh = 366;
  const bpIn = easeOutCubic(seg(lt, 1.85, 2.55));
  const curW = lerp(bw * 0.32, bw, easeOutCubic(seg(lt, 1.85, 2.7)));
  const curX = cx - curW / 2;
  const metaA = easeOutCubic(seg(lt, 2.45, 3.05));
  const campusA = easeOutCubic(seg(lt, 2.35, 3.15));
  const horizonY = 612;
  const hU = easeOutCubic(seg(lt, 2.25, 3.1));
  const treeU = easeOutCubic(seg(lt, 3.45, 4.15));
  const wingU = easeOutCubic(seg(lt, 2.75, 3.65));
  const wingW = 274 * wingU;
  const wingH = 122;
  const winU = easeOutCubic(seg(lt, 3.3, 4.1));
  const coreU = easeOutCubic(seg(lt, 2.45, 3.35));
  const coreH = 192 * coreU;
  const pentU = easeOutCubic(seg(lt, 3.05, 3.8));
  const pentH = 38 * pentU;
  const spireTop = horizonY - 230 - 36 * pentU;
  const wavePhase = (lt * 0.85) % 1.0;
  const cwinU = easeOutCubic(seg(lt, 3.15, 4.05));
  const shimmerT = seg(lt, 5.55, 6.45);
  const dimA = easeOutCubic(seg(lt, 3.75, 4.45));

  // Bottom callout cards
  const cards: Array<{
    icon: "union" | "campus" | "factory";
    title: string;
    sub: string;
    col: string;
    t0: number;
  }> = [
    {
      icon: "union",
      title: "AT&T + Western Electric",
      sub: "Joint industrial research arm",
      col: C_SKY,
      t0: 3.45,
    },
    {
      icon: "campus",
      title: "Murray Hill, New Jersey",
      sub: "Flagship campus opened 1941",
      col: C_TEAL,
      t0: 3.95,
    },
    {
      icon: "factory",
      title: "The Idea Factory",
      sub: "Birthplace of modern computing",
      col: C_GOLD,
      t0: 4.4,
    },
  ];
  const cw = 474;
  const ch = 112;
  const cgap = 29;
  const startX = cx - (3 * cw + 2 * cgap) / 2;
  const cyCard = 696;

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <defs>
          <linearGradient id="s02-seg1" x1="382" y1={ty} x2="932" y2={ty} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={C_SKY} stopOpacity={0.92} />
            <stop offset="100%" stopColor={C_GOLD} stopOpacity={0.96} />
          </linearGradient>
          <linearGradient id="s02-seg2" x1="988" y1={ty} x2="1538" y2={ty} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={C_GOLD} stopOpacity={0.96} />
            <stop offset="100%" stopColor={C_TEAL} stopOpacity={0.96} />
          </linearGradient>
          <pattern id="s02-bp-grid" x={bx} y={byTop} width={36} height={36} patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke={hexRgba(C_SKY, 0.1)} strokeWidth={1} />
          </pattern>
          <clipPath id="s02-bp-clip">
            <rect x={curX + 2} y={byTop + 2} width={Math.max(4, curW - 4)} height={bh - 4} rx={20} />
          </clipPath>
        </defs>

        {/* 1. Timeline track */}
        <line
          x1={360}
          y1={ty}
          x2={1560}
          y2={ty}
          stroke={hexRgba(C_STROKE, trackA * 0.75)}
          strokeWidth={3}
        />

        {uSeg1 > 0.01 && (
          <>
            <line
              x1={382}
              y1={ty}
              x2={lerp(382, 932, uSeg1)}
              y2={ty}
              stroke="url(#s02-seg1)"
              strokeWidth={4}
            />
            {uSeg1 > 0.18 && (
              <ArrowHeadSvg x={lerp(382, 932, uSeg1) + 4} y={ty} size={11} color={C_GOLD} alpha={uSeg1} />
            )}
          </>
        )}

        {uSeg2 > 0.01 && (
          <>
            <line
              x1={988}
              y1={ty}
              x2={lerp(988, 1538, uSeg2)}
              y2={ty}
              stroke="url(#s02-seg2)"
              strokeWidth={4}
            />
            {uSeg2 > 0.18 && (
              <ArrowHeadSvg x={lerp(988, 1538, uSeg2) + 4} y={ty} size={11} color={C_TEAL} alpha={uSeg2} />
            )}
          </>
        )}

        {/* Milestone node circles & glows */}
        {nodes.map((n, idx) => {
          const uIn = easeOutBack(seg(lt, n.t0, n.t0 + 0.55));
          const na = easeOutCubic(seg(lt, n.t0, n.t0 + 0.35));
          if (na <= 0.01) return null;
          const pulse = 0.5 + 0.5 * Math.sin((lt - n.t0) * 3.0);
          const rGlow = (n.featured ? 44 : 32) + pulse * 6;
          const rOuter = (n.featured ? 17 : 12.5) * lerp(0.4, 1.0, uIn);
          return (
            <g key={n.year}>
              <GlowCircleSvg
                id={`s02-node-${idx}`}
                cx={n.nx}
                cy={ty}
                r={rGlow}
                color={n.col}
                alpha={(n.featured ? 0.3 : 0.2) * na}
              />
              <circle
                cx={n.nx}
                cy={ty}
                r={rOuter}
                fill={C_BG_DARK}
                stroke={n.col}
                strokeWidth={n.featured ? 3.2 : 2.5}
                opacity={na}
              />
              <circle cx={n.nx} cy={ty} r={rOuter * 0.48} fill={n.col} opacity={na} />
            </g>
          );
        })}

        {/* 2. Blueprint sheet */}
        {bpIn > 0.01 && (
          <g>
            <rect
              x={curX}
              y={byTop}
              width={curW}
              height={bh}
              rx={22}
              fill={hexRgba(C_BLUEPRINT, bpIn * 0.96)}
              stroke={hexRgba(C_STROKE, bpIn * 0.96)}
              strokeWidth={2.2}
            />
            <g clipPath="url(#s02-bp-clip)">
              <rect
                x={bx}
                y={byTop}
                width={bw}
                height={bh}
                fill="url(#s02-bp-grid)"
                opacity={bpIn}
              />
              <rect
                x={bx + 16}
                y={byTop + 16}
                width={bw - 32}
                height={bh - 32}
                rx={14}
                fill="none"
                stroke={hexRgba(C_SKY, bpIn * 0.24)}
                strokeWidth={1.3}
                strokeDasharray="8 8"
              />

              {/* Corner metadata */}
              {metaA > 0.01 && (
                <>
                  <text
                    x={bx + 34}
                    y={byTop + 38}
                    fill={C_SKY}
                    fillOpacity={metaA * 0.9}
                    fontFamily={FONT_MONO}
                    fontWeight={600}
                    fontSize={pt(13)}
                    dominantBaseline="central"
                  >
                    ARCHITECTURAL ELEVATION  •  MURRAY HILL, NJ
                  </text>
                  <text
                    x={bx + bw - 34}
                    y={byTop + 38}
                    fill={C_MUTED}
                    fillOpacity={metaA * 0.85}
                    fontFamily={FONT_MONO}
                    fontWeight={600}
                    fontSize={pt(13)}
                    textAnchor="end"
                    dominantBaseline="central"
                  >
                    40.683° N, 74.401° W  •  EST. 1941
                  </text>
                </>
              )}

              <GlowCircleSvg
                id="s02-campus-glow"
                cx={cx}
                cy={560}
                r={340}
                color={C_GOLD}
                alpha={0.14 * campusA}
              />

              {/* Horizon line */}
              <line
                x1={cx - 590 * hU}
                y1={horizonY}
                x2={cx + 590 * hU}
                y2={horizonY}
                stroke={C_GOLD}
                strokeOpacity={hU * 0.9}
                strokeWidth={2.6}
              />

              {/* Stylized flank trees */}
              {treeU > 0.01 &&
                [
                  { tx: cx - 555, tr: 28 },
                  { tx: cx - 522, tr: 21 },
                  { tx: cx + 522, tr: 22 },
                  { tx: cx + 556, tr: 30 },
                ].map(({ tx, tr }) => {
                  const rCur = tr * treeU;
                  return (
                    <circle
                      key={tx}
                      cx={tx}
                      cy={horizonY - rCur}
                      r={rCur}
                      fill={hexRgba(C_TEAL, 0.24 * treeU)}
                      stroke={hexRgba(C_TEAL, 0.55 * treeU)}
                      strokeWidth={1.4}
                    />
                  );
                })}

              {/* Left & Right research wings */}
              {wingU > 0.01 && (
                <g opacity={wingU * 0.95}>
                  <rect
                    x={cx - 220 - wingW}
                    y={horizonY - wingH}
                    width={wingW}
                    height={wingH}
                    rx={4}
                    fill={C_CARD_HI}
                    stroke={C_SKY}
                    strokeWidth={2}
                  />
                  <rect
                    x={cx + 220}
                    y={horizonY - wingH}
                    width={wingW}
                    height={wingH}
                    rx={4}
                    fill={C_CARD_HI}
                    stroke={C_SKY}
                    strokeWidth={2}
                  />
                  {winU > 0.01 &&
                    [cx - 220 - 252, cx + 242].map((sideX) =>
                      [0, 1].map((row) =>
                        [0, 1, 2, 3, 4, 5].map((colI) => {
                          const isGold = (row + colI) % 2 === 0;
                          return (
                            <rect
                              key={`${sideX}-${row}-${colI}`}
                              x={sideX + colI * 39}
                              y={horizonY - 98 + row * 44}
                              width={26}
                              height={24}
                              rx={3}
                              fill={isGold ? C_GOLD : C_TEAL}
                              fillOpacity={(isGold ? 0.55 : 0.32) * winU}
                            />
                          );
                        }),
                      ),
                    )}
                </g>
              )}

              {/* Central tower block */}
              {coreU > 0.01 && (
                <g>
                  <rect
                    x={cx - 220}
                    y={horizonY - coreH}
                    width={440}
                    height={coreH}
                    rx={5}
                    fill={C_CARD}
                    stroke={C_GOLD}
                    strokeWidth={2.5}
                    opacity={coreU}
                  />

                  {/* Upper glass penthouse + spire */}
                  {pentU > 0.01 && (
                    <g opacity={pentU}>
                      <rect
                        x={cx - 132}
                        y={horizonY - 192 - pentH}
                        width={264}
                        height={pentH}
                        rx={4}
                        fill={C_CARD_HI}
                        stroke={C_GOLD}
                        strokeWidth={2}
                      />
                      {pentU > 0.65 &&
                        [0, 1, 2, 3, 4, 5].map((k) => (
                          <rect
                            key={k}
                            x={cx - 114 + k * 40}
                            y={horizonY - 192 - pentH + 10}
                            width={28}
                            height={Math.max(4, pentH - 20)}
                            rx={2}
                            fill={C_SKY}
                            fillOpacity={seg(pentU, 0.65, 1.0) * 0.42}
                          />
                        ))}
                      <line
                        x1={cx}
                        y1={horizonY - 230}
                        x2={cx}
                        y2={spireTop}
                        stroke={C_GOLD}
                        strokeWidth={2.2}
                        strokeOpacity={0.9}
                      />
                      <circle cx={cx} cy={spireTop} r={4.5} fill={C_GOLD} />
                      {[0, 1].map((k) => {
                        const wp = (wavePhase + k * 0.5) % 1.0;
                        const wr = 12 + wp * 34;
                        const wa = (1.0 - wp) * 0.55;
                        const a0 = -Math.PI * 0.82;
                        const a1 = -Math.PI * 0.18;
                        const x0 = cx + Math.cos(a0) * wr;
                        const y0 = spireTop + Math.sin(a0) * wr;
                        const x1 = cx + Math.cos(a1) * wr;
                        const y1 = spireTop + Math.sin(a1) * wr;
                        return (
                          <path
                            key={k}
                            d={`M ${x0} ${y0} A ${wr} ${wr} 0 0 1 ${x1} ${y1}`}
                            fill="none"
                            stroke={C_TEAL}
                            strokeWidth={1.6}
                            strokeOpacity={wa}
                          />
                        );
                      })}
                    </g>
                  )}

                  {/* Central windows + entrance portico */}
                  {cwinU > 0.01 && (
                    <g opacity={cwinU}>
                      {[0, 1, 2].map((row) =>
                        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((colI) => {
                          if (row === 2 && (colI === 3 || colI === 4 || colI === 5)) return null;
                          const lit = (row + colI) % 3 !== 0;
                          const boost =
                            shimmerT > 0.01 && shimmerT < 0.99 && lit
                              ? 0.25 * Math.sin(shimmerT * Math.PI)
                              : 0;
                          return (
                            <rect
                              key={`${row}-${colI}`}
                              x={cx - 189 + colI * 43}
                              y={horizonY - 166 + row * 48}
                              width={28}
                              height={28}
                              rx={3}
                              fill={lit ? C_GOLD : C_SKY}
                              fillOpacity={Math.min(1, (lit ? 0.68 : 0.3) + boost)}
                            />
                          );
                        }),
                      )}
                      <rect
                        x={cx - 64}
                        y={horizonY - 54}
                        width={128}
                        height={54}
                        rx={4}
                        fill={C_BG_DARK}
                        stroke={C_GOLD}
                        strokeWidth={2}
                      />
                      <text
                        x={cx}
                        y={horizonY - 27}
                        fill={C_GOLD}
                        fontFamily={FONT_MONO}
                        fontWeight={600}
                        fontSize={pt(14)}
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        BELL LABS
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* Dimension callout under horizon */}
              {dimA > 0.01 && (
                <g opacity={dimA}>
                  <line
                    x1={cx - 494}
                    y1={644}
                    x2={cx - 195}
                    y2={644}
                    stroke={hexRgba(C_SKY, 0.65)}
                    strokeWidth={1.4}
                  />
                  <line
                    x1={cx + 195}
                    y1={644}
                    x2={cx + 494}
                    y2={644}
                    stroke={hexRgba(C_SKY, 0.65)}
                    strokeWidth={1.4}
                  />
                  <line
                    x1={cx - 494}
                    y1={637}
                    x2={cx - 494}
                    y2={651}
                    stroke={hexRgba(C_SKY, 0.65)}
                    strokeWidth={1.4}
                  />
                  <line
                    x1={cx + 494}
                    y1={637}
                    x2={cx + 494}
                    y2={651}
                    stroke={hexRgba(C_SKY, 0.65)}
                    strokeWidth={1.4}
                  />
                  <ArrowHeadSvg x={cx - 494} y={644} angleDeg={180} size={8} color={C_SKY} alpha={0.75} />
                  <ArrowHeadSvg x={cx + 494} y={644} angleDeg={0} size={8} color={C_SKY} alpha={0.75} />
                  <text
                    x={cx}
                    y={644}
                    fill={C_SKY}
                    fillOpacity={0.92}
                    fontFamily={FONT_MONO}
                    fontWeight={600}
                    fontSize={pt(13)}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    MURRAY HILL RESEARCH COMPLEX
                  </text>
                </g>
              )}
            </g>
          </g>
        )}
      </svg>

      {/* Milestone pills & labels */}
      {nodes.map((n) => {
        const na = easeOutCubic(seg(lt, n.t0, n.t0 + 0.35));
        if (na <= 0.01) return null;
        return (
          <React.Fragment key={n.year}>
            <Pill
              x={n.nx}
              y={ty - 42}
              fontFamily={FONT_MONO}
              fontWeight={600}
              fontSize={pt(n.featured ? 16 : 15)}
              color={n.featured ? C_BG_DARK : n.col}
              bgColor={n.featured ? n.col : C_CARD}
              borderColor={n.col}
              padX={n.featured ? 18 : 14}
              padY={5}
              opacity={na}
              borderWidth={2}
            >
              {n.year}
            </Pill>
            <div
              style={{
                position: "absolute",
                left: n.nx,
                top: ty + 36,
                transform: "translate(-50%, -50%)",
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(n.featured ? 20 : 18),
                color: n.featured ? C_GOLD : C_INK,
                whiteSpace: "nowrap",
                opacity: na,
              }}
            >
              {n.title}
            </div>
            <div
              style={{
                position: "absolute",
                left: n.nx,
                top: ty + 62,
                transform: "translate(-50%, -50%)",
                fontFamily: FONT_SANS,
                fontWeight: 400,
                fontSize: pt(14),
                color: C_MUTED,
                whiteSpace: "nowrap",
                opacity: na * 0.92,
              }}
            >
              {n.sub}
            </div>
          </React.Fragment>
        );
      })}

      {/* 3. Bottom Callout Cards */}
      {cards.map((c, i) => {
        const u = easeOutBack(seg(lt, c.t0, c.t0 + 0.55));
        const ca = easeOutCubic(seg(lt, c.t0, c.t0 + 0.35));
        if (ca <= 0.01) return null;
        const x0 = startX + i * (cw + cgap);
        const yOff = (1.0 - u) * 26;
        return (
          <div
            key={c.title}
            style={{
              position: "absolute",
              left: x0,
              top: cyCard + yOff,
              width: cw,
              height: ch,
              borderRadius: 18,
              backgroundColor: C_CARD,
              border: `2.1px solid ${c.col}`,
              boxSizing: "border-box",
              opacity: ca,
              display: "flex",
              alignItems: "center",
              paddingLeft: 26,
              paddingRight: 20,
              gap: 14,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 10,
                top: 18,
                width: 6,
                height: ch - 36,
                borderRadius: 3,
                backgroundColor: c.col,
                opacity: 0.9,
              }}
            />
            <CalloutIcon kind={c.icon} col={c.col} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(20),
                  color: i === 2 ? C_GOLD : C_INK,
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                }}
              >
                {c.title}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 400,
                  fontSize: pt(15),
                  color: C_MUTED,
                  opacity: 0.95,
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                }}
              >
                {c.sub}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
