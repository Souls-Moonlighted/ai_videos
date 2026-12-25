import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  seg,
} from "../../../shared/easing";
import {
  AMBER,
  BG,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
  RED,
  SURFACE,
  TEXT,
  VIOLET,
  mfs,
  ms,
  mx,
  my,
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";
import {
  DEFAULT_GLIDER,
  GameOfLifeGrid,
  Rule110Grid,
  Rule110Legend,
} from "../components/Cellular";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

// ---------------------------------------------------------------------------
// S04_B01: Equivalence Halo — Turing Complete (16.416s + 0.5s)
// ---------------------------------------------------------------------------
const Beat01EquivalenceHalo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const hdrIn = easeOutCubic(seg(lt, 0.0, 0.8));
  const centerIn = easeOutBack(seg(lt, 1.5, 2.35));

  const specs = [
    { label: "Python", color: CYAN, x: -3.75, y: 0.85, endOff: 0.94, pillT: 5.6, arrT: 9.8 },
    { label: "C", color: CYAN, x: 3.75, y: 0.85, endOff: 0.62, pillT: 6.4, arrT: 10.2 },
    { label: "Assembly", color: GREEN, x: -3.75, y: -1.55, endOff: 1.04, pillT: 7.2, arrT: 10.6 },
    {
      label: "Lambda Calculus",
      color: VIOLET,
      x: 3.75,
      y: -1.55,
      endOff: 1.38,
      pillT: 8.0,
      arrT: 11.0,
    },
  ] as const;

  const haloIn = easeOutCubic(seg(lt, 13.4, 14.4));
  const badgeIn = easeOutCubic(seg(lt, 14.0, 14.7));
  const badgePulse = pulseFactor(seg(lt, 14.8, 16.0));
  const capIn = easeOutCubic(seg(lt, 11.5, 12.3));
  const outFade = 1 - easeInOutCubic(seg(lt, 16.4, 16.88));

  const cx = 0;
  const cy = -0.35;
  const haloW = ms(11.0);
  const haloH = ms(3.95);
  const haloR = ms(1.15);
  const haloLeft = mx(cx) - haloW / 2;
  const haloTop = my(cy) - haloH / 2;

  return (
    <div style={{ opacity: outFade }}>
      <SectionHeader
        title="Turing Completeness"
        subtitle="One universal model, many faces"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -18}
      />

      {/* Dashed equivalence halo (behind masked badge) */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, zIndex: 1, pointerEvents: "none" }}
      >
        <defs>
          <marker
            id="tm-dbl-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={MUTED} />
          </marker>
        </defs>

        {/* Double-headed arrows between Turing Machine and outer models */}
        {specs.map((s) => {
          const dx = s.x - cx;
          const dy = s.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const sx = mx(cx + ux * 1.48);
          const sy = my(cy + uy * 1.05);
          const ex = mx(s.x - ux * s.endOff);
          const ey = my(s.y - uy * 0.56);
          const aProg = easeOutCubic(seg(lt, s.arrT, s.arrT + 0.6));
          if (aProg <= 0.01) return null;

          return (
            <line
              key={s.label}
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              stroke={MUTED}
              strokeWidth={3.4}
              strokeOpacity={aProg}
              markerStart="url(#tm-dbl-arrow)"
              markerEnd="url(#tm-dbl-arrow)"
            />
          );
        })}

        {/* Dashed halo rounded rect */}
        <rect
          x={haloLeft}
          y={haloTop}
          width={haloW}
          height={haloH}
          rx={haloR}
          ry={haloR}
          fill="none"
          stroke={VIOLET}
          strokeWidth={3.8}
          strokeDasharray="24 17"
          strokeLinecap="round"
          opacity={haloIn}
        />
      </svg>

      {/* Arrow midpoint swap pills */}
      {specs.map((s) => {
        const dx = s.x - cx;
        const dy = s.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const sx = cx + ux * 1.48;
        const sy = cy + uy * 1.05;
        const ex = s.x - ux * s.endOff;
        const ey = s.y - uy * 0.56;
        const aProg = easeOutBack(seg(lt, s.arrT + 0.12, s.arrT + 0.62));
        if (aProg <= 0.01) return null;

        return (
          <div
            key={`swap-${s.label}`}
            style={{
              position: "absolute",
              left: mx((sx + ex) / 2),
              top: my((sy + ey) / 2),
              transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * aProg})`,
              width: 56,
              height: 44,
              borderRadius: 12,
              backgroundColor: SURFACE,
              border: `1.8px solid ${BORDER}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_SANS,
              fontSize: 25,
              color: VIOLET,
              zIndex: 2,
              opacity: clamp01(seg(lt, s.arrT + 0.1, s.arrT + 0.35)),
            }}
          >
            ⇄
          </div>
        );
      })}

      {/* Center pill */}
      <PillBadge
        label="Turing Machine"
        color={AMBER}
        fontSize={22}
        x={cx}
        y={cy}
        opaque
        opacity={clamp01(seg(lt, 1.5, 1.9))}
        scale={0.86 + 0.14 * centerIn}
        style={{ zIndex: 3 }}
      />

      {/* Outer model pills */}
      {specs.map((s) => {
        const pIn = easeOutBack(seg(lt, s.pillT, s.pillT + 0.6));
        return (
          <PillBadge
            key={s.label}
            label={s.label}
            color={s.color}
            fontSize={19}
            x={s.x}
            y={s.y}
            opaque
            opacity={clamp01(seg(lt, s.pillT, s.pillT + 0.3))}
            scale={0.88 + 0.12 * pIn}
            style={{ zIndex: 3 }}
          />
        );
      })}

      {/* Opaque masked Turing Complete badge right on the top edge of the dashed halo */}
      <div
        style={{
          position: "absolute",
          left: mx(0),
          top: my(cy + 3.95 / 2),
          transform: "translate(-50%, -50%)",
          padding: "8px 18px",
          backgroundColor: BG,
          borderRadius: 999,
          zIndex: 2,
          opacity: badgeIn,
        }}
      >
        <PillBadge
          label="Turing Complete"
          color={VIOLET}
          fontSize={18}
          opaque
          scale={1 + badgePulse * 0.05}
          glow={0.25 + badgePulse * 0.75}
        />
      </div>

      {/* Bottom caption */}
      <PositionedText
        x={0}
        y={-2.95}
        fontSize={18}
        color={MUTED}
        maxWidth={11.4}
        opacity={capIn}
        offsetY={(1 - capIn) * 12}
      >
        Can simulate any Turing machine given enough time and memory
      </PositionedText>
    </div>
  );
};

// ---------------------------------------------------------------------------
// S04_B02: Speed vs. Computability (19.248s + 0.5s)
// ---------------------------------------------------------------------------
const Beat02SpeedVsComputability: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const inFade = easeOutCubic(seg(lt, 0.0, 0.45));
  const outFade = 1 - easeInOutCubic(seg(lt, 19.2, 19.7));
  const hdrIn = easeOutCubic(seg(lt, 0.25, 0.95));

  const eqCardIn = easeOutCubic(seg(lt, 2.8, 3.6));
  const leftTermIn = easeOutCubic(seg(lt, 4.8, 5.8));
  const rightTermIn = easeOutCubic(seg(lt, 7.6, 8.8));
  const midEqIn = easeOutBack(seg(lt, 9.8, 10.4));
  const midPulse = pulseFactor(seg(lt, 10.3, 11.4));

  const leftBoxIn = easeOutCubic(seg(lt, 11.9, 12.7));
  const rightBoxIn = easeOutCubic(seg(lt, 13.3, 14.1));

  const badgeIn = easeOutBack(seg(lt, 15.0, 15.8));
  const badgePulse = pulseFactor(seg(lt, 16.8, 18.4));

  return (
    <div style={{ opacity: inFade * outFade }}>
      <SectionHeader
        title="Equivalent Computational Reach"
        subtitle="Hardware speed does not expand what is computable"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -18}
      />

      {/* Equation card */}
      <CardBox
        x={0}
        y={0.65}
        width={11.4}
        height={1.55}
        borderColor={BORDER}
        borderWidth={2.8}
        fillColor={SURFACE}
        opacity={eqCardIn}
        scale={0.97 + 0.03 * eqCardIn}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 48,
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: mfs(26),
            fontWeight: 700,
            color: CYAN,
            opacity: leftTermIn,
            clipPath: `inset(0 ${(1 - leftTermIn) * 100}% 0 0)`,
            whiteSpace: "nowrap",
          }}
        >
          Computable(Python)
        </span>
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(36),
            fontWeight: 700,
            color: AMBER,
            opacity: clamp01(seg(lt, 9.8, 10.05)),
            transform: `scale(${(0.8 + 0.2 * midEqIn) * (1 + midPulse * 0.22)})`,
            textShadow: midPulse > 0.05 ? `0 0 22px ${withAlpha(AMBER, 0.7 * midPulse)}` : undefined,
          }}
        >
          =
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: mfs(26),
            fontWeight: 700,
            color: VIOLET,
            opacity: rightTermIn,
            clipPath: `inset(0 ${(1 - rightTermIn) * 100}% 0 0)`,
            whiteSpace: "nowrap",
          }}
        >
          Computable(Turing Machine)
        </span>
      </CardBox>

      {/* Two comparison boxes */}
      <CardBox
        x={-2.9}
        y={-1.0}
        width={4.7}
        height={1.45}
        borderColor={CYAN}
        borderWidth={2.5}
        opacity={leftBoxIn}
        offsetY={(1 - leftBoxIn) * 20}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(19),
            fontWeight: 700,
            color: CYAN,
          }}
        >
          Python / C++ / Modern GPU
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(16),
            color: MUTED,
          }}
        >
          Billions of ops/sec · Expressive syntax
        </div>
      </CardBox>

      <CardBox
        x={2.9}
        y={-1.0}
        width={4.7}
        height={1.45}
        borderColor={VIOLET}
        borderWidth={2.5}
        opacity={rightBoxIn}
        offsetY={(1 - rightBoxIn) * 20}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(19),
            fontWeight: 700,
            color: VIOLET,
          }}
        >
          1936 Tape Machine
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: mfs(16),
            color: MUTED,
          }}
        >
          One cell at a time · Same exact reach
        </div>
      </CardBox>

      <PillBadge
        label="Speed  ≠  Computability"
        color={AMBER}
        fontSize={24}
        x={0}
        y={-2.55}
        opacity={clamp01(seg(lt, 15.0, 15.4))}
        scale={(0.86 + 0.14 * badgeIn) * (1 + badgePulse * 0.05)}
        glow={0.2 + badgePulse * 0.8}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// S04_B03: The 3 Minimal Ingredients (17.064s + 0.5s)
// ---------------------------------------------------------------------------
const Beat03ThreeIngredients: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const inFade = easeOutCubic(seg(lt, 0.0, 0.45));
  const outFade = 1 - easeInOutCubic(seg(lt, 17.0, 17.5));
  const hdrIn = easeOutCubic(seg(lt, 0.25, 0.95));
  const noteIn = easeOutCubic(seg(lt, 5.6, 6.4));
  const notePulse = pulseFactor(seg(lt, 6.8, 8.6));

  const cards = [
    {
      x: -3.95,
      color: CYAN,
      heading: "1. Conditional Branch",
      sub: "(if / jump)",
      code: "if x == 0:\n    goto L2",
      desc: "Choose the next path\nbased on current state",
      appearAt: 10.2,
      pulseAt: 11.2,
    },
    {
      x: 0,
      color: AMBER,
      heading: "2. Read / Write Memory",
      sub: "(mutable store)",
      code: "mem[i] = val\nread mem[i]",
      desc: "Inspect and update\nstored symbols",
      appearAt: 12.7,
      pulseAt: 13.5,
    },
    {
      x: 3.95,
      color: VIOLET,
      heading: "3. Unbounded Loops",
      sub: "(no fixed limit)",
      code: "while active:\n    step()",
      desc: "Keep running until\na halt condition hits",
      appearAt: 14.8,
      pulseAt: 15.6,
    },
  ] as const;

  return (
    <div style={{ opacity: inFade * outFade }}>
      <SectionHeader
        title="The 3 Minimal Ingredients"
        subtitle="Surprisingly tiny threshold for universality"
        accent={GREEN}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -18}
      />

      {cards.map((c) => {
        const enter = easeOutCubic(seg(lt, c.appearAt, c.appearAt + 0.7));
        const p = pulseFactor(seg(lt, c.pulseAt, c.pulseAt + 0.8));

        return (
          <CardBox
            key={c.heading}
            x={c.x}
            y={-0.3}
            width={3.55}
            height={3.65}
            borderColor={c.color}
            borderWidth={3.0}
            fillColor={SURFACE}
            borderRadius={26}
            opacity={enter}
            offsetY={(1 - enter) * 30}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "26px 22px 24px",
              justifyContent: "space-between",
            }}
          >
            {/* Top accent bar */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 44,
                right: 44,
                height: 4,
                borderRadius: 2,
                backgroundColor: c.color,
              }}
            />

            <div style={{ textAlign: "center", marginTop: 14 }}>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: mfs(18),
                  fontWeight: 700,
                  color: TEXT,
                  whiteSpace: "nowrap",
                }}
              >
                {c.heading}
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontFamily: FONT_MONO,
                  fontSize: mfs(15),
                  color: c.color,
                }}
              >
                {c.sub}
              </div>
            </div>

            {/* Code box */}
            <div
              style={{
                width: "92%",
                height: ms(1.18),
                borderRadius: 18,
                backgroundColor: "#0D1117",
                border: `2px solid ${p > 0.15 ? c.color : BORDER}`,
                boxShadow: p > 0.05 ? `0 0 24px ${withAlpha(c.color, 0.45 * p)}` : undefined,
                transform: `scale(${1 + p * 0.04})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 18px",
                boxSizing: "border-box",
              }}
            >
              <pre
                style={{
                  margin: 0,
                  fontFamily: FONT_MONO,
                  fontSize: mfs(16),
                  color: TEXT,
                  lineHeight: 1.45,
                }}
              >
                {c.code}
              </pre>
            </div>

            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(15),
                color: MUTED,
                textAlign: "center",
                lineHeight: 1.35,
                whiteSpace: "pre-line",
                marginBottom: 8,
              }}
            >
              {c.desc}
            </div>
          </CardBox>
        );
      })}

      <PositionedText
        x={0}
        y={-2.85}
        fontSize={18}
        color={MUTED}
        opacity={noteIn}
        offsetY={(1 - noteIn) * 14}
        scale={1 + notePulse * 0.03}
      >
        No objects  •  No floating-point math  •  No standard library needed
      </PositionedText>
    </div>
  );
};

// ---------------------------------------------------------------------------
// S04_B04: Rule 110 (19.944s + 0.5s)
// ---------------------------------------------------------------------------
const Beat04Rule110: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const inFade = easeOutCubic(seg(lt, 0.0, 0.45));
  const outFade = 1 - easeInOutCubic(seg(lt, 19.85, 20.38));
  const hdrIn = easeOutCubic(seg(lt, 0.25, 0.95));

  const gridFrameIn = easeOutCubic(seg(lt, 6.6, 7.5));
  const capIn = easeOutCubic(seg(lt, 10.8, 11.6));
  const legendIn = easeOutCubic(seg(lt, 14.4, 15.2));

  // Cycle clean cyan outline-only highlight across all 8 rules (0..7)
  let activeRule: number | null = null;
  if (lt >= 14.9 && lt < 17.7) {
    activeRule = Math.floor((lt - 14.9) / 0.35) % 8;
  }

  // Smooth row-by-row evolution from 1 row up to 22 rows
  const evolveT = easeInOutCubic(seg(lt, 8.2, 17.2));
  const visibleRows = lt < 6.6 ? 0 : 1 + evolveT * 21;

  const tcBadgeIn = easeOutBack(seg(lt, 17.3, 18.0));
  const gridGlow = pulseFactor(seg(lt, 18.0, 19.3));

  const gridW = 33 * 0.145;
  const gridH = 22 * 0.145;

  return (
    <div style={{ opacity: inFade * outFade }}>
      <SectionHeader
        title="Rule 110"
        subtitle="1D cellular automaton · 8 tiny rules · Turing complete"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -18}
      />

      {/* 8-pattern rule legend with outline-only cyan highlight (never solid fill hiding text) */}
      <Rule110Legend
        x={0}
        y={2.06}
        scale={0.76}
        activeIndex={activeRule}
        opacity={legendIn}
      />

      {/* Subtle cyan outer outline around legend while narrator mentions 8 rules */}
      {lt >= 14.8 && lt < 16.8 ? (
        <div
          style={{
            position: "absolute",
            left: mx(0),
            top: my(2.06),
            transform: "translate(-50%, -50%)",
            width: ms(6.82),
            height: ms(0.95),
            borderRadius: 20,
            border: `2.8px solid ${CYAN}`,
            backgroundColor: "transparent",
            boxShadow: `0 0 22px ${withAlpha(CYAN, 0.35 * pulseFactor(seg(lt, 14.8, 16.8)))}`,
            opacity: pulseFactor(seg(lt, 14.8, 16.8)),
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Grid backdrop card cleanly below legend */}
      <CardBox
        x={0}
        y={-0.46}
        width={gridW + 0.38}
        height={gridH + 0.34}
        borderColor={gridGlow > 0.15 ? CYAN : BORDER}
        borderWidth={2.6}
        fillColor={SURFACE}
        fillOpacity={0.68}
        borderRadius={20}
        opacity={gridFrameIn}
        glow={gridGlow * 0.85}
      />

      {/* Rule 110 space-time automaton */}
      <Rule110Grid
        cols={33}
        rows={22}
        cellSize={0.145}
        visibleRows={visibleRows}
        x={0}
        y={-0.46}
        opacity={gridFrameIn}
      />

      <PositionedText
        x={0}
        y={-2.82}
        fontSize={18}
        color={MUTED}
        opacity={capIn}
        offsetY={(1 - capIn) * 12}
      >
        Each cell's next state depends only on itself and its two neighbors
      </PositionedText>

      <PillBadge
        label="Proven Turing Complete  ✓"
        color={GREEN}
        fontSize={16}
        x={0}
        y={-3.42}
        opacity={clamp01(seg(lt, 17.3, 17.65))}
        scale={0.88 + 0.12 * tcBadgeIn}
        glow={0.28}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// S04_B05: Conway's Game of Life & Unexpected Systems (17.424s + 0.5s)
// ---------------------------------------------------------------------------
const Beat05GameOfLife: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const inFade = easeOutCubic(seg(lt, 0.0, 0.45));
  const outFade = 1 - easeInOutCubic(seg(lt, 17.35, 17.88));
  const hdrIn = easeOutCubic(seg(lt, 0.25, 0.9));
  const lifeIn = easeOutCubic(seg(lt, 0.5, 1.3));

  // Smooth glider evolution advancing continuously from gen 0 -> 12
  const generation = clamp01(seg(lt, 1.6, 16.4)) * 12;
  const displayGen = Math.floor(generation + 0.01);

  const rightHeadIn = easeOutCubic(seg(lt, 6.2, 6.8));
  const showcases = [
    { label: "Minecraft Redstone", color: RED, appearAt: 7.5 },
    { label: "Magic: The Gathering", color: AMBER, appearAt: 9.2 },
    { label: "SQL", color: CYAN, appearAt: 10.9 },
    { label: "PowerPoint", color: VIOLET, appearAt: 12.6 },
  ] as const;

  const capIn = easeOutCubic(seg(lt, 7.2, 8.0));

  return (
    <div style={{ opacity: inFade * outFade }}>
      <SectionHeader
        title="Turing Completeness in the Wild"
        subtitle="Conway's Game of Life & unexpected systems"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -18}
      />

      <PositionedText
        x={-2.95}
        y={1.82}
        fontSize={19}
        color={CYAN}
        weight={700}
        opacity={lifeIn}
      >
        Conway's Game of Life
      </PositionedText>

      <GameOfLifeGrid
        rows={12}
        cols={12}
        cellSize={0.27}
        initialAlive={DEFAULT_GLIDER}
        generation={generation}
        x={-2.95}
        y={-0.35}
        opacity={lifeIn}
        style={{
          borderColor: CYAN,
          borderWidth: 2.8,
          boxShadow: `0 0 28px ${withAlpha(CYAN, 0.16)}`,
        }}
      />

      <PositionedText
        x={-2.95}
        y={-2.5}
        fontSize={16}
        color={AMBER}
        mono
        weight={600}
        opacity={lifeIn}
      >
        {`Glider · Gen ${displayGen}`}
      </PositionedText>

      <PositionedText
        x={2.85}
        y={1.5}
        fontSize={20}
        color={TEXT}
        weight={700}
        opacity={rightHeadIn}
        offsetY={0}
        style={{ transform: `translate(calc(-50% + ${(1 - rightHeadIn) * 26}px), -50%)` }}
      >
        Also Proven Turing Complete:
      </PositionedText>

      {showcases.map((s, idx) => {
        const enter = easeOutCubic(seg(lt, s.appearAt, s.appearAt + 0.65));
        const y = 0.65 - idx * 0.88;
        return (
          <CardBox
            key={s.label}
            x={2.85}
            y={y}
            width={4.35}
            height={0.68}
            borderColor={s.color}
            borderWidth={2.7}
            fillColor={SURFACE}
            fillOpacity={1}
            borderRadius={22}
            opacity={enter}
            style={{
              transform: `translate(calc(-50% + ${(1 - enter) * 32}px), -50%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: s.color,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(20),
                fontWeight: 700,
                color: TEXT,
                whiteSpace: "nowrap",
              }}
            >
              {s.label}
            </span>
          </CardBox>
        );
      })}

      <PositionedText
        x={0}
        y={-3.08}
        fontSize={17}
        color={MUTED}
        maxWidth={11.6}
        opacity={capIn}
        offsetY={(1 - capIn) * 12}
      >
        Gliders act as wires, logic gates, and memory — even a Turing machine inside Life
      </PositionedText>
    </div>
  );
};

// ---------------------------------------------------------------------------
// S04_B06: Power vs. Predictability (24.768s + 0.8s)
// ---------------------------------------------------------------------------
const Beat06PowerVsPredictability: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const inFade = easeOutCubic(seg(lt, 0.0, 0.45));
  const outFade = 1 - easeInOutCubic(seg(lt, 24.95, 25.55));
  const hdrIn = easeOutCubic(seg(lt, 0.25, 0.9));

  const nuanceIn = easeOutCubic(seg(lt, 1.8, 2.7));
  const nuancePulse = pulseFactor(seg(lt, 4.7, 5.7));

  const leftIn = easeOutCubic(seg(lt, 6.8, 7.7));
  const lb0 = easeOutCubic(seg(lt, 7.9, 8.6));
  const lb1 = easeOutCubic(seg(lt, 9.4, 10.05));
  const lb2 = easeOutCubic(seg(lt, 10.2, 10.85));

  const vsIn = easeOutBack(seg(lt, 11.9, 12.6));
  const rightIn = easeOutCubic(seg(lt, 12.0, 12.95));
  const rExIn = easeOutCubic(seg(lt, 13.8, 14.5));
  const rb0 = easeOutCubic(seg(lt, 15.2, 15.85));
  const rb1 = easeOutCubic(seg(lt, 16.2, 16.85));
  const rb2 = easeOutCubic(seg(lt, 17.2, 17.85));
  const rFootIn = easeOutCubic(seg(lt, 18.2, 18.95));

  const lFootIn = easeOutBack(seg(lt, 21.0, 21.8));
  const cursePulse = pulseFactor(seg(lt, 21.8, 23.2));
  const panelPulse = pulseFactor(seg(lt, 22.8, 24.0));

  return (
    <div style={{ opacity: inFade * outFade }}>
      <SectionHeader
        title="Power vs. Predictability"
        subtitle="Why engineers sometimes avoid Turing completeness"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={(1 - hdrIn) * -18}
      />

      {/* Left Panel: Turing Complete */}
      <CardBox
        x={-3.2}
        y={-0.2}
        width={5.32}
        height={3.65}
        borderColor={RED}
        borderWidth={3.2}
        fillColor={SURFACE}
        fillOpacity={1}
        borderRadius={26}
        opacity={leftIn}
        scale={1 + panelPulse * 0.015}
        glow={panelPulse * 0.7}
        style={{
          zIndex: 1,
          transform: `translate(calc(-50% - ${(1 - leftIn) * 28}px), -50%) scale(${1 + panelPulse * 0.015})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "30px 36px 26px",
        }}
      >
        <PillBadge label="Turing Complete" color={RED} fontSize={20} />

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: mfs(15),
            color: AMBER,
            fontWeight: 600,
          }}
        >
          Python  ·  C  ·  Game of Life
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            width: "92%",
            fontFamily: FONT_SANS,
            fontSize: mfs(17),
            lineHeight: 1.25,
          }}
        >
          <div style={{ color: TEXT, opacity: lb0, transform: `translateX(${(1 - lb0) * -14}px)` }}>
            • Assumes unbounded memory
          </div>
          <div style={{ color: TEXT, opacity: lb1, transform: `translateX(${(1 - lb1) * -14}px)` }}>
            • Universal expressive power
          </div>
          <div style={{ color: RED, opacity: lb2, transform: `translateX(${(1 - lb2) * -14}px)` }}>
            • Programs may run forever
          </div>
        </div>

        <PillBadge
          label="⚠  Inherits the Halting curse"
          color={RED}
          fontSize={15}
          opacity={clamp01(seg(lt, 21.0, 21.4))}
          scale={(0.9 + 0.1 * lFootIn) * (1 + cursePulse * 0.06)}
          glow={cursePulse}
        />
      </CardBox>

      {/* Right Panel: Intentionally Restricted */}
      <CardBox
        x={3.2}
        y={-0.2}
        width={5.32}
        height={3.65}
        borderColor={GREEN}
        borderWidth={3.2}
        fillColor={SURFACE}
        fillOpacity={1}
        borderRadius={26}
        opacity={rightIn}
        style={{
          zIndex: 1,
          transform: `translate(calc(-50% + ${(1 - rightIn) * 28}px), -50%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "30px 36px 26px",
        }}
      >
        <PillBadge label="Intentionally Restricted" color={GREEN} fontSize={20} />

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: mfs(15),
            color: CYAN,
            fontWeight: 600,
            opacity: rExIn,
            transform: `translateY(${(1 - rExIn) * 10}px)`,
          }}
        >
          Regex  ·  Bitcoin Script
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            width: "92%",
            fontFamily: FONT_SANS,
            fontSize: mfs(17),
            lineHeight: 1.25,
          }}
        >
          <div style={{ color: TEXT, opacity: rb0, transform: `translateX(${(1 - rb0) * 14}px)` }}>
            • Loops bounded or forbidden
          </div>
          <div style={{ color: TEXT, opacity: rb1, transform: `translateX(${(1 - rb1) * 14}px)` }}>
            • Predictable execution cost
          </div>
          <div style={{ color: GREEN, opacity: rb2, transform: `translateX(${(1 - rb2) * 14}px)` }}>
            • Always terminates cleanly
          </div>
        </div>

        <PillBadge
          label="✓  Always Terminates"
          color={GREEN}
          fontSize={15}
          opacity={rFootIn}
          offsetY={(1 - rFootIn) * 10}
        />
      </CardBox>

      {/* Opaque 'vs' pill cleanly above both panels */}
      <PillBadge
        label="vs"
        color={MUTED}
        fontSize={16}
        opaque
        x={0}
        y={-0.2}
        opacity={clamp01(seg(lt, 11.9, 12.25))}
        scale={0.8 + 0.2 * vsIn}
        style={{
          zIndex: 10,
          backgroundColor: BG,
          backgroundImage: "none",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.55)",
        }}
      />

      {/* Nuance note */}
      <PositionedText
        x={0}
        y={-2.88}
        fontSize={17}
        color={nuancePulse > 0.2 ? AMBER : MUTED}
        opacity={nuanceIn}
        offsetY={(1 - nuanceIn) * 12}
        scale={1 + nuancePulse * 0.025}
      >
        Note: real hardware has finite RAM — strictly huge finite-state machines.
      </PositionedText>
    </div>
  );
};

export const Scene04TuringCompleteness: React.FC = () => {
  const b1 = BEATS.S04_B01;
  const b2 = BEATS.S04_B02;
  const b3 = BEATS.S04_B03;
  const b4 = BEATS.S04_B04;
  const b5 = BEATS.S04_B05;
  const b6 = BEATS.S04_B06;

  return (
    <SceneBackdrop>
      <Sequence from={b1.localStartFrame} durationInFrames={b1.totalFrames} name="S04_B01">
        <Audio src={staticFile(b1.audioSrc)} />
        <Beat01EquivalenceHalo />
      </Sequence>
      <Sequence from={b2.localStartFrame} durationInFrames={b2.totalFrames} name="S04_B02">
        <Audio src={staticFile(b2.audioSrc)} />
        <Beat02SpeedVsComputability />
      </Sequence>
      <Sequence from={b3.localStartFrame} durationInFrames={b3.totalFrames} name="S04_B03">
        <Audio src={staticFile(b3.audioSrc)} />
        <Beat03ThreeIngredients />
      </Sequence>
      <Sequence from={b4.localStartFrame} durationInFrames={b4.totalFrames} name="S04_B04">
        <Audio src={staticFile(b4.audioSrc)} />
        <Beat04Rule110 />
      </Sequence>
      <Sequence from={b5.localStartFrame} durationInFrames={b5.totalFrames} name="S04_B05">
        <Audio src={staticFile(b5.audioSrc)} />
        <Beat05GameOfLife />
      </Sequence>
      <Sequence from={b6.localStartFrame} durationInFrames={b6.totalFrames} name="S04_B06">
        <Audio src={staticFile(b6.audioSrc)} />
        <Beat06PowerVsPredictability />
      </Sequence>
    </SceneBackdrop>
  );
};
