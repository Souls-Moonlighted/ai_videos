import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seg,
} from "../../../shared/easing";
import {
  AMBER,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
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
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";
import { TuringTape } from "../components/TuringTape";

/* -------------------------------------------------------------------------- */
/* SVG Showcase Icons for S01_B01                                             */
/* -------------------------------------------------------------------------- */

const WaveformIcon: React.FC<{ flashT: number }> = ({ flashT }) => {
  const mainPts: string[] = [];
  const echoPts: string[] = [];
  for (let i = 0; i <= 50; i++) {
    const u = i / 50;
    const x = -1 + 2 * u;
    const sx = 140 + x * 126;
    const yMain = 90 - (0.42 * Math.sin(3.4 * x) + 0.16 * Math.sin(7.5 * x + 0.6)) * 115;
    const yEcho = 90 - 0.25 * Math.cos(4.2 * x - 0.5) * 115;
    mainPts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${yMain.toFixed(1)}`);
    echoPts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${yEcho.toFixed(1)}`);
  }
  const dMain = mainPts.join(" ");
  const dEcho = echoPts.join(" ");
  const hasFlash = flashT > 0 && flashT < 1;

  return (
    <svg width={280} height={180} viewBox="0 0 280 180">
      <line x1={12} y1={90} x2={268} y2={90} stroke={MUTED} strokeWidth={2} strokeOpacity={0.55} />
      <path d={dEcho} fill="none" stroke={VIOLET} strokeWidth={2.5} strokeOpacity={0.65} />
      <path d={dMain} fill="none" stroke={CYAN} strokeWidth={4.2} strokeLinecap="round" />
      {hasFlash ? (
        <path
          d={dMain}
          pathLength={100}
          fill="none"
          stroke={AMBER}
          strokeWidth={6.5}
          strokeLinecap="round"
          strokeDasharray="32 132"
          strokeDashoffset={-(flashT * 132 - 32)}
          style={{ filter: `drop-shadow(0 0 8px ${AMBER})` }}
        />
      ) : null}
    </svg>
  );
};

const WireframeCubeIcon: React.FC<{ pulse: number }> = ({ pulse }) => {
  const f = [
    [76, 146],
    [194, 146],
    [194, 34],
    [76, 34],
  ];
  const off = [46, -34];
  const b = f.map(([x, y]) => [x + off[0], y + off[1]]);
  const sc = 1 + pulse * 0.08;
  const colFront = pulse > 0.2 ? AMBER : CYAN;

  return (
    <svg
      width={280}
      height={180}
      viewBox="0 0 280 180"
      style={{
        transform: `translate(-8px, 14px) scale(${sc})`,
        transformOrigin: "140px 90px",
      }}
    >
      {/* Back face dashed */}
      {b.map(([x, y], i) => {
        const [x2, y2] = b[(i + 1) % 4];
        return (
          <line
            key={`b${i}`}
            x1={x}
            y1={y}
            x2={x2}
            y2={y2}
            stroke={VIOLET}
            strokeWidth={2.5}
            strokeOpacity={0.5}
            strokeDasharray="9 7"
          />
        );
      })}
      {/* Connecting edges */}
      {f.map(([x, y], i) => (
        <line
          key={`c${i}`}
          x1={x}
          y1={y}
          x2={b[i][0]}
          y2={b[i][1]}
          stroke={VIOLET}
          strokeWidth={2.8}
          strokeOpacity={0.78}
        />
      ))}
      {/* Front face */}
      {f.map(([x, y], i) => {
        const [x2, y2] = f[(i + 1) % 4];
        return (
          <line
            key={`f${i}`}
            x1={x}
            y1={y}
            x2={x2}
            y2={y2}
            stroke={colFront}
            strokeWidth={3.6}
          />
        );
      })}
      {/* Glowing vertices */}
      {[...f, ...b].map(([x, y], i) => (
        <circle key={`v${i}`} cx={x} cy={y} r={5.8} fill={VIOLET} />
      ))}
    </svg>
  );
};

const NeuralNetIcon: React.FC<{ flashT: number }> = ({ flashT }) => {
  const counts = [3, 4, 2];
  const xs = [44, 140, 236];
  const layers = counts.map((count, li) => {
    const arr: { x: number; y: number; color: string }[] = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      arr.push({
        x: xs[li],
        y: 30 + t * 120,
        color: li === 1 ? VIOLET : CYAN,
      });
    }
    return arr;
  });

  const hasFlash = flashT > 0 && flashT < 1;

  return (
    <svg width={280} height={180} viewBox="0 0 280 180">
      {layers.slice(0, -1).map((layer, li) =>
        layer.map((n1, i1) =>
          layers[li + 1].map((n2, i2) => (
            <React.Fragment key={`${li}-${i1}-${i2}`}>
              <line
                x1={n1.x}
                y1={n1.y}
                x2={n2.x}
                y2={n2.y}
                stroke={CYAN}
                strokeWidth={2}
                strokeOpacity={0.45}
              />
              {hasFlash ? (
                <line
                  x1={n1.x}
                  y1={n1.y}
                  x2={n2.x}
                  y2={n2.y}
                  pathLength={100}
                  stroke={VIOLET}
                  strokeWidth={4.2}
                  strokeDasharray="36 136"
                  strokeDashoffset={-(flashT * 136 - 36)}
                  strokeOpacity={0.85}
                />
              ) : null}
            </React.Fragment>
          )),
        ),
      )}
      {layers.flat().map((n, idx) => (
        <circle key={idx} cx={n.x} cy={n.y} r={12.5} fill={n.color} />
      ))}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 1: Modern Computing Trio                                              */
/* -------------------------------------------------------------------------- */

const Beat01ModernComputing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S01_B01.totalDuration;

  const fadeOut = 1 - seg(lt, dur - 0.45, dur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.7));

  const c1In = easeOutCubic(seg(lt, 6.2, 6.95));
  const waveFlash = seg(lt, 6.8, 8.0);

  const c2In = easeOutCubic(seg(lt, 7.8, 8.55));
  const cubePulse = pulseFactor(seg(lt, 8.35, 9.55));

  const c3In = easeOutCubic(seg(lt, 9.5, 10.25));
  const nnFlash = seg(lt, 10.1, 11.6);

  const trioPulse = pulseFactor(seg(lt, 13.0, 15.2));

  const cards = [
    {
      x: -3.77,
      title: "Video & Signals",
      caption: "Live stream decoding",
      accent: CYAN,
      inP: c1In,
      icon: <WaveformIcon flashT={waveFlash} />,
    },
    {
      x: 0,
      title: "3D Graphics",
      caption: "Millions of pixels",
      accent: VIOLET,
      inP: c2In,
      icon: <WireframeCubeIcon pulse={cubePulse} />,
    },
    {
      x: 3.77,
      title: "AI & Neural Nets",
      caption: "Inference in real time",
      accent: CYAN,
      inP: c3In,
      icon: <NeuralNetIcon flashT={nnFlash} />,
    },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Modern Computing"
        subtitle="Billions of operations every second"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-24, 0, hdrIn)}
      />

      {cards.map((c) => (
        <CardBox
          key={c.title}
          x={c.x}
          y={-0.25}
          width={3.35}
          height={3.45}
          borderColor={c.accent}
          borderWidth={3.2}
          fillOpacity={0.95}
          opacity={c.inP}
          offsetY={lerp(36, 0, c.inP)}
          scale={1 + trioPulse * 0.028}
          glow={trioPulse * 0.85}
        >
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "36px 20px 30px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: mfs(21),
                fontWeight: 700,
                color: TEXT,
                whiteSpace: "nowrap",
              }}
            >
              {c.title}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              {c.icon}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: mfs(14),
                color: MUTED,
                whiteSpace: "nowrap",
              }}
            >
              {c.caption}
            </div>
          </div>
        </CardBox>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Strip Away Abstraction Layers                                      */
/* -------------------------------------------------------------------------- */

const Beat02StripAway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S01_B02.totalDuration;

  const fadeOut = 1 - seg(lt, dur - 0.45, dur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.65));

  const layers = [
    { label: "Python  ·  High-Level Code", color: CYAN, y: 1.08, dir: -1, inT: 0.6, outT: 5.4 },
    { label: "Assembly  ·  Instructions", color: VIOLET, y: 0.26, dir: 1, inT: 1.0, outT: 6.6 },
    { label: "Logic Gates  ·  AND / OR / NOT", color: AMBER, y: -0.56, dir: -1, inT: 1.4, outT: 7.9 },
    { label: "Silicon Transistors", color: MUTED, y: -1.38, dir: 1, inT: 1.8, outT: 9.2 },
  ];

  // Tape reveals cleanly after silicon layer peels off
  const tapeIn = easeOutCubic(seg(lt, 11.5, 12.6));
  const headPulse = pulseFactor(seg(lt, 15.6, 16.8));

  // Core ingredients synced with narration: pencil -> rulebook -> infinite paper
  const pill0In = easeOutCubic(seg(lt, 17.5, 18.15));
  const wroteZero = lt >= 18.0;

  const pill1In = easeOutCubic(seg(lt, 18.7, 19.35));
  const switchedState = lt >= 19.1;

  const pill2In = easeOutCubic(seg(lt, 19.9, 20.55));
  const moveR = easeInOutCubic(seg(lt, 20.3, 20.9));
  const moveL = easeInOutCubic(seg(lt, 21.0, 21.6));
  const headIndex = 2 + moveR - moveL;

  const endPulse = [
    pulseFactor(seg(lt, 21.5, 22.2)),
    pulseFactor(seg(lt, 21.75, 22.45)),
    pulseFactor(seg(lt, 22.0, 22.7)),
  ];

  const symbols = ["_", "0", wroteZero ? "0" : "1", "1", "0", "1", "_"];
  const cellHighlights =
    headPulse > 0.02
      ? { 2: { color: AMBER, intensity: headPulse, fillOpacity: 0.25 } }
      : wroteZero && lt < 18.8
        ? { 2: { color: AMBER, intensity: 1 - seg(lt, 18.3, 18.8), fillOpacity: 0.22 } }
        : undefined;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Strip It All Away"
        subtitle="What sits at the mathematical core?"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-22, 0, hdrIn)}
      />

      {/* Minimalist Turing tape revealed underneath */}
      <TuringTape
        symbols={symbols}
        x={0}
        y={-0.25}
        cellSize={0.76}
        headIndex={headIndex}
        stateLabel={switchedState ? "q1" : "q0"}
        stateColor={switchedState ? VIOLET : AMBER}
        symbolColors={wroteZero ? { 2: AMBER } : undefined}
        cellHighlights={cellHighlights}
        opacity={tapeIn}
        offsetY={lerp(32, 0, tapeIn)}
      />

      {/* Core ingredient pills */}
      <PillBadge
        label="Pencil  ·  Read / Write"
        color={AMBER}
        fontSize={15}
        x={-3.65}
        y={-1.95}
        opacity={pill0In}
        offsetY={lerp(24, 0, pill0In)}
        scale={1 + endPulse[0] * 0.06}
        glow={endPulse[0]}
      />
      <PillBadge
        label="Rulebook  ·  States"
        color={VIOLET}
        fontSize={15}
        x={0}
        y={-1.95}
        opacity={pill1In}
        offsetY={lerp(24, 0, pill1In)}
        scale={1 + endPulse[1] * 0.06}
        glow={endPulse[1]}
      />
      <PillBadge
        label="Infinite Paper  ·  Tape"
        color={CYAN}
        fontSize={15}
        x={3.65}
        y={-1.95}
        opacity={pill2In}
        offsetY={lerp(24, 0, pill2In)}
        scale={1 + endPulse[2] * 0.06}
        glow={endPulse[2]}
      />

      {/* Stacked abstraction layers peeling sideways */}
      {layers.map((layer) => {
        const enter = easeOutCubic(seg(lt, layer.inT, layer.inT + 0.55));
        const exit = easeInOutCubic(seg(lt, layer.outT, layer.outT + 0.85));
        const opacity = enter * (1 - exit);
        if (opacity <= 0.01) return null;
        return (
          <CardBox
            key={layer.label}
            x={layer.dir * exit * 2.4}
            y={layer.y + exit * 0.25}
            width={6.8}
            height={0.66}
            borderColor={layer.color}
            borderWidth={3}
            fillColor={SURFACE}
            fillOpacity={0.98}
            borderRadius={18}
            opacity={opacity}
            offsetY={lerp(-24, 0, enter)}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_MONO,
                fontSize: mfs(19),
                fontWeight: 600,
                color: TEXT,
              }}
            >
              {layer.label}
            </div>
          </CardBox>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Timeline Sweep 2026 -> 1936                                        */
/* -------------------------------------------------------------------------- */

const Beat03Timeline1936: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S01_B03.totalDuration;

  const fadeOut = 1 - seg(lt, dur - 0.45, dur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.55));
  const axisIn = easeOutCubic(seg(lt, 0.4, 1.35));
  const sweepT = easeInOutCubic(seg(lt, 1.5, 3.65));
  const dot1936In = easeOutCubic(seg(lt, 3.55, 4.1));
  const dot1936Pulse = pulseFactor(seg(lt, 3.9, 4.8));

  const cardIn = easeOutCubic(seg(lt, 4.6, 5.4));
  const subIn = easeOutCubic(seg(lt, 5.1, 5.9));
  const noteIn = easeOutCubic(seg(lt, 9.8, 10.7));
  const cardPulse = pulseFactor(seg(lt, 12.2, 13.8));

  const lineY = 0.95;
  const xL = mx(-5.0);
  const xR = mx(5.0);
  const yLine = my(lineY);
  const sweepX = lerp(xR, xL, sweepT);

  const ticks = [
    { yr: 1945, name: "ENIAC" },
    { yr: 1971, name: "CPU" },
    { yr: 2007, name: "Mobile" },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="1936 · Years Before Electronics"
        subtitle="Where computation was born"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={lerp(-22, 0, hdrIn)}
      />

      {/* Timeline SVG: axis + ticks + sweep line FIRST, endpoint dots ABOVE sweep line! */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
      >
        {/* Base line */}
        <line
          x1={xL}
          y1={yLine}
          x2={lerp(xL, xR, axisIn)}
          y2={yLine}
          stroke={BORDER}
          strokeWidth={7}
          strokeLinecap="round"
        />

        {/* Intermediate ticks */}
        {ticks.map((tk) => {
          const frac = (tk.yr - 1936) / (2026 - 1936);
          const tx = mx(-5.0 + frac * 10.0);
          return (
            <g key={tk.yr} opacity={axisIn}>
              <line
                x1={tx}
                y1={yLine - 16}
                x2={tx}
                y2={yLine + 16}
                stroke={MUTED}
                strokeWidth={2.8}
              />
              <text
                x={tx}
                y={yLine + 44}
                textAnchor="middle"
                fill={MUTED}
                fontFamily={FONT_MONO}
                fontSize={19}
              >
                {tk.yr}
              </text>
              <text
                x={tx}
                y={yLine - 34}
                textAnchor="middle"
                fill={MUTED}
                fontFamily={FONT_SANS}
                fontSize={18}
              >
                {tk.name}
              </text>
            </g>
          );
        })}

        {/* Amber sweep line (strictly BELOW endpoint dots in SVG paint order) */}
        {sweepT > 0.001 ? (
          <line
            x1={xR}
            y1={yLine}
            x2={sweepX}
            y2={yLine}
            stroke={AMBER}
            strokeWidth={8.5}
            strokeLinecap="round"
          />
        ) : null}

        {/* Endpoint dot 2026 (ABOVE sweep line) */}
        <circle
          cx={xR}
          cy={yLine}
          r={19}
          fill={CYAN}
          stroke={SURFACE}
          strokeWidth={3}
          opacity={axisIn}
        />

        {/* Endpoint dot 1936 (ABOVE sweep line) */}
        <circle
          cx={xL}
          cy={yLine}
          r={20 + dot1936Pulse * 10}
          fill={AMBER}
          stroke={SURFACE}
          strokeWidth={3}
          opacity={dot1936In}
          style={{ filter: `drop-shadow(0 0 ${10 + dot1936Pulse * 16}px ${AMBER})` }}
        />

        {/* Traveler dot during sweep */}
        {sweepT > 0.01 && sweepT < 0.99 ? (
          <circle
            cx={sweepX}
            cy={yLine}
            r={23}
            fill={AMBER}
            style={{ filter: `drop-shadow(0 0 18px ${AMBER})` }}
          />
        ) : null}
      </svg>

      {/* Labels for 2026 & 1936 */}
      <PositionedText x={5.0} y={1.48} fontSize={22} weight={700} mono color={CYAN} opacity={axisIn}>
        2026
      </PositionedText>
      <PositionedText x={5.0} y={0.28} fontSize={14} color={MUTED} opacity={axisIn}>
        Modern AI
      </PositionedText>

      <PositionedText
        x={-5.0}
        y={1.48}
        fontSize={24}
        weight={700}
        mono
        color={AMBER}
        opacity={dot1936In}
        offsetY={lerp(14, 0, dot1936In)}
      >
        1936
      </PositionedText>
      <PositionedText
        x={-5.0}
        y={0.28}
        fontSize={14}
        weight={600}
        color={AMBER}
        opacity={dot1936In}
        offsetY={lerp(-14, 0, dot1936In)}
      >
        Turing Machine
      </PositionedText>

      {/* 1936 paper highlight card */}
      <CardBox
        x={0}
        y={-1.45}
        width={9.6}
        height={2.2}
        borderColor={AMBER}
        borderWidth={3.2}
        opacity={cardIn}
        offsetY={lerp(28, 0, cardIn)}
        scale={1 + cardPulse * 0.022}
        glow={cardPulse * 0.8}
      >
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "40px 36px 36px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: mfs(24),
              fontWeight: 700,
              color: AMBER,
              whiteSpace: "nowrap",
            }}
          >
            Alan Turing · On Computable Numbers (1936)
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: mfs(18),
              color: TEXT,
              opacity: subIn,
              transform: `translateY(${lerp(14, 0, subIn)}px)`,
              whiteSpace: "nowrap",
            }}
          >
            Age 23 · Defining what &apos;mechanical computation&apos; means
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: mfs(14),
              color: MUTED,
              opacity: noteIn,
              transform: `translateY(${lerp(12, 0, noteIn)}px)`,
              whiteSpace: "nowrap",
            }}
          >
            Not hardware — a pure mathematical answer to Hilbert&apos;s challenge
          </div>
        </div>
      </CardBox>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Hilbert's Challenge & Roadmap                                      */
/* -------------------------------------------------------------------------- */

const Beat04Roadmap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const dur = BEATS.S01_B04.totalDuration;

  const fadeOut = 1 - seg(lt, dur - 0.5, dur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const qIn = easeOutCubic(seg(lt, 0.7, 1.5));
  const qPulse = pulseFactor(seg(lt, 4.2, 5.8));

  const c1In = easeOutCubic(seg(lt, 8.2, 9.0));
  const c1Pulse = pulseFactor(seg(lt, 9.8, 11.2));

  const a12In = easeOutCubic(seg(lt, 13.6, 14.2));
  const c2In = easeOutCubic(seg(lt, 13.8, 14.6));
  const c2Pulse = pulseFactor(seg(lt, 14.8, 16.2));

  const a23In = easeOutCubic(seg(lt, 16.6, 17.2));
  const c3In = easeOutCubic(seg(lt, 16.8, 17.6));
  const c3Pulse = pulseFactor(seg(lt, 17.8, 19.6));

  const footerIn = easeOutCubic(seg(lt, 19.5, 20.4));

  const cards = [
    {
      x: -4.13,
      title: "1. Turing Machine",
      line1: "Tape, head & rules",
      line2: "How computation works",
      color: CYAN,
      inP: c1In,
      pulse: c1Pulse,
    },
    {
      x: 0,
      title: "2. Turing Completeness",
      line1: "Universal software",
      line2: "Code becomes data",
      color: VIOLET,
      inP: c2In,
      pulse: c2Pulse,
    },
    {
      x: 4.13,
      title: "3. The Halting Problem",
      line1: "An unbreakable wall",
      line2: "What no code can solve",
      color: RED,
      inP: c3In,
      pulse: c3Pulse,
    },
  ];

  const drawArrow = (x1: number, x2: number, p: number) => {
    const sx = mx(x1);
    const ex = mx(lerp(x1, x2, p));
    const yy = my(-0.48);
    return (
      <g opacity={clamp01(p * 3)}>
        <line x1={sx} y1={yy} x2={ex} y2={yy} stroke={MUTED} strokeWidth={4.4} />
        {p > 0.7 ? (
          <polygon
            points={`${ex},${yy} ${ex - 18},${yy - 10} ${ex - 18},${yy + 10}`}
            fill={MUTED}
          />
        ) : null}
      </g>
    );
  };

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Hilbert's Challenge & Our Roadmap"
        subtitle="From a toy paper machine to an unbreakable wall"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-22, 0, hdrIn)}
      />

      <PillBadge
        label="Can an algorithm decide the truth of ANY math statement?"
        color={AMBER}
        fontSize={17}
        x={0}
        y={1.82}
        opacity={qIn}
        offsetY={lerp(18, 0, qIn)}
        scale={1 + qPulse * 0.045}
        glow={qPulse}
      />

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
      >
        {drawArrow(-2.3, -1.83, a12In)}
        {drawArrow(1.83, 2.3, a23In)}
      </svg>

      {cards.map((c) => (
        <CardBox
          key={c.title}
          x={c.x}
          y={-0.48}
          width={3.55}
          height={2.55}
          borderColor={c.color}
          borderWidth={3.3}
          opacity={c.inP}
          offsetY={lerp(28, 0, c.inP)}
          scale={1 + c.pulse * 0.032}
          glow={c.pulse * 0.9}
        >
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "28px 20px 32px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                width: ms(2.95),
                height: ms(0.09),
                borderRadius: 999,
                backgroundColor: c.color,
              }}
            />
            <div
              style={{
                marginTop: 34,
                fontFamily: FONT_SANS,
                fontSize: mfs(18.5),
                fontWeight: 700,
                color: c.color,
                whiteSpace: "nowrap",
              }}
            >
              {c.title}
            </div>
            <div
              style={{
                marginTop: 42,
                fontFamily: FONT_SANS,
                fontSize: mfs(16),
                color: TEXT,
                whiteSpace: "nowrap",
              }}
            >
              {c.line1}
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SANS,
                fontSize: mfs(16),
                color: MUTED,
                whiteSpace: "nowrap",
              }}
            >
              {c.line2}
            </div>
          </div>
        </CardBox>
      ))}

      <PositionedText
        x={0}
        y={-2.62}
        fontSize={17}
        color={MUTED}
        opacity={footerIn}
        offsetY={lerp(12, 0, footerIn)}
      >
        One definition  →  Universal power  &amp;  Fundamental limits
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 01 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene01Hook: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S01_B01.localStartFrame} durationInFrames={BEATS.S01_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B01.audioSrc)} />
      <Beat01ModernComputing />
    </Sequence>
    <Sequence from={BEATS.S01_B02.localStartFrame} durationInFrames={BEATS.S01_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B02.audioSrc)} />
      <Beat02StripAway />
    </Sequence>
    <Sequence from={BEATS.S01_B03.localStartFrame} durationInFrames={BEATS.S01_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B03.audioSrc)} />
      <Beat03Timeline1936 />
    </Sequence>
    <Sequence from={BEATS.S01_B04.localStartFrame} durationInFrames={BEATS.S01_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B04.audioSrc)} />
      <Beat04Roadmap />
    </Sequence>
  </SceneBackdrop>
);

// Re-export unused helper cleanly avoided
void withAlpha;
void easeOutBack;
