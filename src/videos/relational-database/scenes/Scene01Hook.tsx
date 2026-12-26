import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  clamp01,
  easeInOutCubic,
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
  GREEN,
  MUTED,
  RED,
  SURFACE,
  SURFACE_HI,
  TEXT,
  VIOLET,
  mfs,
  mx,
  my,
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";
import { wordEnd, wordTime } from "../wordTimings";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

/* -------------------------------------------------------------------------- */
/* Beat 1: Everyday Apps Sitting on Relational Databases                      */
/* -------------------------------------------------------------------------- */

const AppIconBook: React.FC<{ color: string }> = ({ color }) => (
  <svg width={124} height={106} viewBox="0 0 108 92">
    <rect x={16} y={14} width={76} height={64} rx={8} fill={withAlpha(color, 0.14)} stroke={color} strokeWidth={3} />
    <line x1={54} y1={14} x2={54} y2={78} stroke={color} strokeWidth={2.5} />
    <line x1={26} y1={32} x2={46} y2={32} stroke={TEXT} strokeWidth={2.5} strokeOpacity={0.65} />
    <line x1={26} y1={44} x2={46} y2={44} stroke={TEXT} strokeWidth={2.5} strokeOpacity={0.45} />
    <line x1={62} y1={32} x2={82} y2={32} stroke={TEXT} strokeWidth={2.5} strokeOpacity={0.65} />
    <line x1={62} y1={44} x2={82} y2={44} stroke={TEXT} strokeWidth={2.5} strokeOpacity={0.45} />
    <circle cx={72} cy={62} r={7} fill={color} />
  </svg>
);

const AppIconBank: React.FC<{ color: string }> = ({ color }) => (
  <svg width={124} height={106} viewBox="0 0 108 92">
    <polygon points="54,10 92,30 16,30" fill={withAlpha(color, 0.18)} stroke={color} strokeWidth={3} strokeLinejoin="round" />
    {[26, 44, 62, 80].map((lx) => (
      <line key={lx} x1={lx} y1={34} x2={lx} y2={68} stroke={color} strokeWidth={5} strokeLinecap="round" />
    ))}
    <rect x={14} y={68} width={80} height={10} rx={4} fill={color} />
  </svg>
);

const AppIconPlane: React.FC<{ color: string }> = ({ color }) => (
  <svg width={124} height={106} viewBox="0 0 108 92">
    <path
      d="M16 58 L92 26 L68 72 L52 54 Z"
      fill={withAlpha(color, 0.18)}
      stroke={color}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <line x1={52} y1={54} x2={92} y2={26} stroke={color} strokeWidth={2.5} />
    <circle cx={26} cy={70} r={4} fill={MUTED} />
    <circle cx={38} cy={66} r={3} fill={MUTED} />
  </svg>
);

const Beat01EverydayRdbms: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S01_B01.totalDuration;

  const tBook = wordTime("S01_B01", "buy a book online") - 0.14;
  const tBank = wordTime("S01_B01", "transfer money") - 0.14;
  const tFlight = wordTime("S01_B01", "book a flight") - 0.14;
  const tLines = wordTime("S01_B01", "resilient inventions") - 0.18;
  const tDb = wordTime("S01_B01", "fifty-five years") - 0.18;
  const tDbPulse = wordTime("S01_B01", "relational database") - 0.1;
  const tDbPulseEnd = wordEnd("S01_B01", "relational database") + 0.55;
  const tBadge = wordTime("S01_B01", "fifty-five years") + 0.05;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.65));

  const c1In = easeOutCubic(seg(lt, tBook, tBook + 0.55));
  const c2In = easeOutCubic(seg(lt, tBank, tBank + 0.55));
  const c3In = easeOutCubic(seg(lt, tFlight, tFlight + 0.55));

  const linesIn = easeOutCubic(seg(lt, tLines, tLines + 1.0));
  const dbIn = easeOutCubic(seg(lt, tDb, tDb + 0.65));
  const dbPulse = pulseFactor(seg(lt, tDbPulse, tDbPulseEnd));
  const badgeIn = easeOutCubic(seg(lt, tBadge, tBadge + 0.6));

  const cards = [
    { x: -3.9, title: "Online Bookstore", sub: "Orders · Inventory", color: CYAN, inP: c1In, icon: <AppIconBook color={CYAN} /> },
    { x: 0, title: "Banking Transfers", sub: "Balances · Ledgers", color: AMBER, inP: c2In, icon: <AppIconBank color={AMBER} /> },
    { x: 3.9, title: "Flight Bookings", sub: "Seats · Schedules", color: VIOLET, inP: c3In, icon: <AppIconPlane color={VIOLET} /> },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="The Engine Beneath Everything"
        subtitle="55+ years powering modern software"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Connecting lines from apps down to database cylinder FIRST */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {[-3.9, 0, 3.9].map((cx, i) => {
          const x1 = mx(cx);
          const y1 = my(-0.35);
          const x2 = mx(0);
          const y2 = my(-1.45);
          const col = i === 0 ? CYAN : i === 1 ? AMBER : VIOLET;
          return (
            <path
              key={cx}
              d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
              fill="none"
              stroke={col}
              strokeWidth={3.5}
              strokeDasharray="10 8"
              strokeOpacity={0.78 * linesIn}
            />
          );
        })}
      </svg>

      {cards.map((c) => (
        <CardBox
          key={c.title}
          x={c.x}
          y={0.85}
          width={3.25}
          height={2.35}
          borderColor={c.color}
          opacity={c.inP}
          offsetY={lerp(28, 0, c.inP)}
        >
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              padding: "20px 20px",
              boxSizing: "border-box",
            }}
          >
            {c.icon}
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: FONT_SANS, fontSize: mfs(18), fontWeight: 700, color: TEXT }}>
                {c.title}
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_MONO, fontSize: mfs(13), color: MUTED }}>
                {c.sub}
              </div>
            </div>
          </div>
        </CardBox>
      ))}

      {/* Central Relational DB cylinder foundation */}
      <CardBox
        x={0}
        y={-2.05}
        width={6.8}
        height={1.2}
        borderColor={CYAN}
        borderWidth={3.2}
        fillColor={SURFACE_HI}
        opacity={dbIn}
        offsetY={lerp(24, 0, dbIn)}
        scale={1 + dbPulse * 0.03}
        glow={0.35 + dbPulse * 0.65}
      >
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <svg width={54} height={58} viewBox="0 0 54 58">
            <ellipse cx={27} cy={12} rx={22} ry={8} fill={withAlpha(CYAN, 0.25)} stroke={CYAN} strokeWidth={2.5} />
            <path d="M5 12 V46 C5 50.4 14.8 54 27 54 C39.2 54 49 50.4 49 46 V12" fill={withAlpha(CYAN, 0.1)} stroke={CYAN} strokeWidth={2.5} />
            <path d="M5 24 C5 28.4 14.8 32 27 32 C39.2 32 49 28.4 49 24" fill="none" stroke={CYAN} strokeWidth={2} strokeOpacity={0.7} />
            <path d="M5 35 C5 39.4 14.8 43 27 43 C39.2 43 49 39.4 49 35" fill="none" stroke={CYAN} strokeWidth={2} strokeOpacity={0.7} />
          </svg>
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: mfs(23), fontWeight: 700, color: TEXT }}>
              Relational Database
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), color: CYAN, marginTop: 3 }}>
              RDBMS  ·  Invented 1970
            </div>
          </div>
        </div>
      </CardBox>

      <PillBadge
        label="55+ Years of Proven Reliability"
        color={AMBER}
        fontSize={14}
        x={0}
        y={-3.05}
        opacity={badgeIn}
        offsetY={lerp(14, 0, badgeIn)}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Pre-1970 Hierarchical (IMS) & Network (CODASYL) Pointer Mazes      */
/* -------------------------------------------------------------------------- */

const Beat02Pre1970Pointers: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S01_B02.totalDuration;

  const tIntro = wordTime("S01_B02", "Before 1970");
  const tPhys = wordTime("S01_B02", "physical pointers") - 0.12;
  const tPhysEnd = wordEnd("S01_B02", "physical pointers") + 0.35;
  const tLeft = wordTime("S01_B02", "Hierarchical") - 0.14;
  const tRight = wordTime("S01_B02", "network models") - 0.14;
  const tBreak = wordTime("S01_B02", "brand-new business question") - 0.14;
  const tRewrite = wordTime("S01_B02", "rewrite low-level code") - 0.16;
  const tWarn = wordTime("S01_B02", "walk the disk differently") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const introFadeOut = 1 - seg(lt, tLeft - 0.55, tLeft - 0.05);
  const introIn = easeOutCubic(seg(lt, tIntro, tIntro + 0.55)) * introFadeOut;
  const introPulse = pulseFactor(seg(lt, tPhys, tPhysEnd));
  const leftIn = easeOutCubic(seg(lt, tLeft, tLeft + 0.65));
  const rightIn = easeOutCubic(seg(lt, tRight, tRight + 0.65));
  const breakP = easeOutCubic(seg(lt, tBreak, tBreak + 0.7));
  const rewriteIn = easeOutCubic(seg(lt, tRewrite, tRewrite + 0.55));
  const warnIn = easeOutCubic(seg(lt, tWarn, tWarn + 0.6));

  const treeEdges: ReadonlyArray<[[number, number], [number, number]]> = [
    [[265, 118], [160, 215]],
    [[265, 118], [370, 215]],
    [[160, 215], [105, 305]],
    [[160, 215], [215, 305]],
    [[370, 215], [370, 305]],
  ];

  const netNodes: ReadonlyArray<[number, number, string]> = [
    [125, 120, "C1"],
    [275, 100, "O1"],
    [405, 145, "B1"],
    [115, 255, "O2"],
    [265, 235, "B2"],
    [410, 275, "C2"],
    [210, 325, "O3"],
  ];

  const netEdges: ReadonlyArray<[number, number]> = [
    [0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [2, 5], [4, 5], [3, 6], [6, 4], [0, 4], [1, 5],
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Before 1970: Fragile Pointer Mazes"
        subtitle="Changing a query meant rewriting physical disk traversal"
        accent={RED}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Lightweight opening cue before IMS / CODASYL cards enter */}
      {introIn > 0.01 ? (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: introIn }}>
          <PillBadge
            label="Before 1970: Rigid Physical Pointers"
            color={AMBER}
            fontSize={18}
            mono
            x={0}
            y={0.45}
            scale={1 + introPulse * 0.04}
            glow={introPulse * 0.7}
          />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            {[
              [mx(-2.6), "0x004A"],
              [mx(0), "0x01F8"],
              [mx(2.6), "0x09C2"],
            ].map(([bx, label], idx) => (
              <g key={idx}>
                <rect
                  x={(bx as number) - 82}
                  y={my(-0.65) - 26}
                  width={164}
                  height={52}
                  rx={12}
                  fill={SURFACE}
                  stroke={idx === 1 ? RED : AMBER}
                  strokeOpacity={0.75}
                  strokeWidth={2.4}
                />
                <text
                  x={bx as number}
                  y={my(-0.65) + 6}
                  textAnchor="middle"
                  fill={TEXT}
                  fontFamily={FONT_MONO}
                  fontSize={17}
                  fontWeight={700}
                >
                  {label as string}
                </text>
              </g>
            ))}
            {[mx(-1.72), mx(0.88)].map((sx, idx) => (
              <g key={idx}>
                <line
                  x1={sx}
                  y1={my(-0.65)}
                  x2={sx + 132}
                  y2={my(-0.65)}
                  stroke={introPulse > 0.15 ? RED : MUTED}
                  strokeWidth={3}
                  strokeDasharray="8 6"
                />
                <polygon
                  points={`${sx + 144},${my(-0.65)} ${sx + 128},${my(-0.65) - 8} ${sx + 128},${my(-0.65) + 8}`}
                  fill={introPulse > 0.15 ? RED : MUTED}
                />
              </g>
            ))}
          </svg>
        </div>
      ) : null}

      {/* Left: Hierarchical IMS Tree */}
      <CardBox
        x={-3.2}
        y={0.25}
        width={5.4}
        height={4.0}
        borderColor={AMBER}
        opacity={leftIn}
        offsetY={lerp(28, 0, leftIn)}
      >
        <div style={{ padding: "22px 24px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(18), fontWeight: 700, color: AMBER }}>
            HIERARCHICAL  ·  IMS (1968)
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(14), color: MUTED, marginTop: 4 }}>
            Rigid parent → child disk trees
          </div>
          <svg width={530} height={310} viewBox="0 74 530 296" style={{ marginTop: 22 }}>
            {treeEdges.map(([a, b], i) => (
              <line
                key={i}
                x1={a[0]}
                y1={a[1]}
                x2={b[0]}
                y2={b[1]}
                stroke={breakP > 0.2 && i === 4 ? RED : AMBER}
                strokeWidth={3}
                strokeDasharray={breakP > 0.2 && i === 4 ? "8 6" : undefined}
              />
            ))}
            {[
              [265, 118, "Customer"],
              [160, 215, "Order #1"],
              [370, 215, "Order #2"],
              [105, 305, "Dune"],
              [215, 305, "1984"],
              [370, 305, "Dune*"],
            ].map(([nx, ny, lbl], i) => (
              <g key={i}>
                <rect
                  x={(nx as number) - 52}
                  y={(ny as number) - 22}
                  width={104}
                  height={44}
                  rx={10}
                  fill={SURFACE_HI}
                  stroke={i === 5 && breakP > 0.2 ? RED : AMBER}
                  strokeWidth={2.4}
                />
                <text
                  x={nx as number}
                  y={(ny as number) + 6}
                  textAnchor="middle"
                  fill={TEXT}
                  fontFamily={FONT_MONO}
                  fontSize={15}
                  fontWeight={700}
                >
                  {lbl as string}
                </text>
              </g>
            ))}
            <text x={265} y={348} textAnchor="middle" fill={MUTED} fontFamily={FONT_MONO} fontSize={13}>
              *duplicated physical record under every path
            </text>
          </svg>
        </div>
      </CardBox>

      {/* Right: Network CODASYL Graph */}
      <CardBox
        x={3.2}
        y={0.25}
        width={5.4}
        height={4.0}
        borderColor={breakP > 0.2 ? RED : VIOLET}
        opacity={rightIn}
        offsetY={lerp(28, 0, rightIn)}
        glow={breakP * 0.55}
      >
        <div style={{ padding: "22px 24px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(18), fontWeight: 700, color: breakP > 0.2 ? RED : VIOLET }}>
            NETWORK  ·  CODASYL (1969)
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(14), color: MUTED, marginTop: 4 }}>
            Tangled manual pointer chains
          </div>
          <svg width={530} height={310} viewBox="0 56 530 310" style={{ marginTop: 18 }}>
            {netEdges.map(([i1, i2], idx) => {
              const a = netNodes[i1];
              const b = netNodes[i2];
              const broken = breakP > 0.2 && (idx === 4 || idx === 9);
              return (
                <line
                  key={idx}
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                  stroke={broken ? RED : withAlpha(VIOLET, 0.72)}
                  strokeWidth={broken ? 4 : 2.5}
                  strokeDasharray={broken ? "7 6" : undefined}
                />
              );
            })}
            {netNodes.map(([nx, ny, lbl], i) => (
              <g key={i}>
                <circle cx={nx} cy={ny} r={26} fill={SURFACE_HI} stroke={VIOLET} strokeWidth={2.6} />
                <text
                  x={nx}
                  y={ny + 6}
                  textAnchor="middle"
                  fill={TEXT}
                  fontFamily={FONT_MONO}
                  fontSize={16}
                  fontWeight={700}
                >
                  {lbl}
                </text>
              </g>
            ))}
          </svg>
          <div
            style={{
              marginTop: 12,
              padding: "7px 18px",
              borderRadius: 10,
              backgroundColor: withAlpha(RED, 0.14),
              border: `2px solid ${RED}`,
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              color: RED,
              opacity: rewriteIn,
              whiteSpace: "nowrap",
            }}
          >
            NEW QUERY  →  REWRITE CODE
          </div>
        </div>
      </CardBox>

      <PillBadge
        label="Tight coupling: Applications broke whenever storage changed"
        color={RED}
        fontSize={16}
        x={0}
        y={-2.55}
        opacity={warnIn}
        offsetY={lerp(18, 0, warnIn)}
        glow={warnIn * 0.5}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: E.F. Codd (June 1970) Logical vs Physical Separation               */
/* -------------------------------------------------------------------------- */

const Beat03Codd1970: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S01_B03.totalDuration;

  const tPaper = wordTime("S01_B03", "June 1970") - 0.14;
  const tCoddStart = wordTime("S01_B03", "Edgar F. Codd") - 0.1;
  const tCoddEnd = wordEnd("S01_B03", "Edgar F. Codd") + 0.55;
  const tTitleStart = wordTime("S01_B03", "A Relational Model") - 0.1;
  const tTitleEnd = wordEnd("S01_B03", "A Relational Model") + 0.6;
  const tSeparate = wordTime("S01_B03", "separate") - 0.14;
  const tLogical = wordTime("S01_B03", "logically means") - 0.16;
  const tPhysical = wordTime("S01_B03", "physically stored") - 0.16;
  const tQuote = wordTime("S01_B03", "clean mathematical tables") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const paperIn = easeOutCubic(seg(lt, tPaper, tPaper + 0.65));
  const paperPulse = Math.max(
    pulseFactor(seg(lt, tCoddStart, tCoddEnd)),
    pulseFactor(seg(lt, tTitleStart, tTitleEnd)),
  );
  const dividerIn = easeOutCubic(seg(lt, tSeparate, tSeparate + 0.55));
  const logicalIn = easeOutCubic(seg(lt, tLogical, tLogical + 0.6));
  const physicalIn = easeOutCubic(seg(lt, tPhysical, tPhysical + 0.6));
  const barrierPulse = pulseFactor(seg(lt, tLogical, tPhysical + 1.1));
  const quoteIn = easeOutCubic(seg(lt, tQuote, tQuote + 0.65));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="June 1970 · E.F. Codd's Breakthrough"
        subtitle="IBM Research · Communications of the ACM"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Landmark Paper Card */}
      <CardBox
        x={0}
        y={1.45}
        width={10.2}
        height={1.45}
        borderColor={AMBER}
        borderWidth={3}
        opacity={paperIn}
        offsetY={lerp(24, 0, paperIn)}
        scale={1 + paperPulse * 0.025}
        glow={0.35 + paperPulse * 0.55}
      >
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "0 32px",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(15), color: AMBER, fontWeight: 700 }}>
            EDGAR F. CODD  ·  1970
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(21), color: TEXT, fontWeight: 700, textAlign: "center" }}>
            “A Relational Model of Data for Large Shared Data Banks”
          </div>
        </div>
      </CardBox>

      {/* Logical Layer (left) vs Physical Layer (right) */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <line
          x1={mx(0)}
          y1={my(0.35)}
          x2={mx(0)}
          y2={my(-1.85)}
          stroke={GREEN}
          strokeWidth={3}
          strokeDasharray="10 8"
          strokeOpacity={0.72 * dividerIn}
        />
      </svg>

      <CardBox
        x={-3.65}
        y={-0.75}
        width={4.5}
        height={2.05}
        borderColor={CYAN}
        borderWidth={3}
        opacity={logicalIn}
        offsetX={lerp(-40, 0, logicalIn)}
        glow={barrierPulse * 0.6}
      >
        <div style={{ height: "100%", padding: "24px 28px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), fontWeight: 700, color: CYAN }}>
            LOGICAL MODEL  ·  “WHAT”
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(22), fontWeight: 700, color: TEXT }}>
            Clean Mathematical Tables
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), color: MUTED }}>
            Customers · Orders · Books
          </div>
        </div>
      </CardBox>

      <CardBox
        x={3.65}
        y={-0.75}
        width={4.5}
        height={2.05}
        borderColor={VIOLET}
        borderWidth={3}
        opacity={physicalIn}
        offsetX={lerp(40, 0, physicalIn)}
        glow={barrierPulse * 0.6}
      >
        <div style={{ height: "100%", padding: "24px 28px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), fontWeight: 700, color: VIOLET }}>
            PHYSICAL STORAGE  ·  “HOW”
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(22), fontWeight: 700, color: TEXT }}>
            Pages, Indexes &amp; Disks
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), color: MUTED }}>
            B+Trees · Heap Files · WAL
          </div>
        </div>
      </CardBox>

      {/* Independence divider pill */}
      <PillBadge
        label="DATA INDEPENDENCE"
        color={GREEN}
        fontSize={14}
        mono
        x={0}
        y={-0.75}
        opaque
        opacity={dividerIn}
        scale={1 + barrierPulse * 0.08}
        glow={barrierPulse}
      />

      <PositionedText
        x={0}
        y={-2.55}
        fontSize={18}
        color={TEXT}
        opacity={quoteIn}
        offsetY={lerp(12, 0, quoteIn)}
      >
        Change how bytes live on disk — <span style={{ color: GREEN, fontWeight: 700 }}>your queries never break.</span>
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Four-Pillar Roadmap                                                */
/* -------------------------------------------------------------------------- */

const Beat04Roadmap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S01_B04.totalDuration;

  const tSub = wordTime("S01_B04", "single online bookstore") - 0.14;
  const tP1 = wordTime("S01_B04", "relations and keys") - 0.14;
  const tP2 = wordTime("S01_B04", "normalization") - 0.14;
  const tP3 = wordTime("S01_B04", "relational algebra") - 0.14;
  const tP4 = wordTime("S01_B04", "B-tree indexes") - 0.14;
  const tFooter = wordTime("S01_B04", "ACID transactions") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.45, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.55));
  const subIn = easeOutCubic(seg(lt, tSub, tSub + 0.6));

  const pillars = [
    { x: -4.45, num: "01", title: "Relations & Keys", line1: "Sets · Tuples", line2: "PK, FK & Integrity", color: AMBER, t: tP1 },
    { x: -1.48, num: "02", title: "Normalization", line1: "Fix Anomalies", line2: "1NF → 2NF → 3NF", color: GREEN, t: tP2 },
    { x: 1.48, num: "03", title: "Algebra & SQL", line1: "σ · π · ⋈", line2: "Declarative Queries", color: CYAN, t: tP3 },
    { x: 4.45, num: "04", title: "B-Trees & ACID", line1: "O(log N) Speed", line2: "Crash-Safe WAL", color: VIOLET, t: tP4 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Four Pillars of the Relational Model"
        subtitle="Following one online bookstore from schema to disk"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      <PillBadge
        label="Running Example:  Customers  ·  Orders  ·  OrderItems  ·  Books"
        color={CYAN}
        fontSize={15}
        mono
        x={0}
        y={1.78}
        opacity={subIn}
        offsetY={lerp(14, 0, subIn)}
      />

      {/* Connecting flow arrows FIRST */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[-2.96, 0, 2.96].map((ax, i) => {
          const p = easeOutCubic(seg(lt, pillars[i + 1].t - 0.15, pillars[i + 1].t + 0.35));
          const sx = mx(ax - 0.2);
          const ex = mx(ax + 0.2);
          const yy = my(-0.45);
          return (
            <g key={ax} opacity={clamp01(p)}>
              <line x1={sx} y1={yy} x2={lerp(sx, ex, p)} y2={yy} stroke={MUTED} strokeWidth={3.5} />
              {p > 0.7 ? <polygon points={`${ex},${yy} ${ex - 14},${yy - 8} ${ex - 14},${yy + 8}`} fill={MUTED} /> : null}
            </g>
          );
        })}
      </svg>

      {/* Dimmed empty pillar outlines shown before each pillar arrives */}
      {pillars.map((p) => {
        const inP = easeOutCubic(seg(lt, p.t, p.t + 0.65));
        const ghostOp = hdrIn * 0.22 * (1 - inP);
        if (ghostOp <= 0.005) return null;
        return (
          <CardBox
            key={`ghost-${p.num}`}
            x={p.x}
            y={-0.45}
            width={2.6}
            height={2.8}
            borderColor={p.color}
            borderWidth={2}
            fillColor="transparent"
            opacity={ghostOp}
          >
            <div
              style={{
                height: "100%",
                padding: "26px 18px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-start",
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: mfs(15), fontWeight: 700, color: p.color, letterSpacing: "0.08em" }}>
                PILLAR {p.num}
              </div>
            </div>
          </CardBox>
        );
      })}

      {pillars.map((p) => {
        const inP = easeOutCubic(seg(lt, p.t, p.t + 0.65));
        const pulse = pulseFactor(seg(lt, p.t + 0.3, p.t + 1.4));
        return (
          <CardBox
            key={p.num}
            x={p.x}
            y={-0.45}
            width={2.6}
            height={2.8}
            borderColor={p.color}
            borderWidth={3}
            opacity={inP}
            offsetY={lerp(28, 0, inP)}
            scale={1 + pulse * 0.035}
            glow={pulse * 0.8}
          >
            <div
              style={{
                height: "100%",
                padding: "26px 18px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: mfs(16), fontWeight: 800, color: p.color, letterSpacing: "0.08em" }}>
                PILLAR {p.num}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: mfs(20), fontWeight: 700, color: TEXT, textAlign: "center" }}>
                {p.title}
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), color: p.color, fontWeight: 600 }}>
                  {p.line1}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: mfs(14), color: MUTED, marginTop: 8 }}>
                  {p.line2}
                </div>
              </div>
            </div>
          </CardBox>
        );
      })}

      <PositionedText x={0} y={-2.65} fontSize={16} color={MUTED} opacity={easeOutCubic(seg(lt, tFooter, tFooter + 0.55))}>
        Let&apos;s begin at the mathematical foundation →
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
      <Beat01EverydayRdbms />
    </Sequence>
    <Sequence from={BEATS.S01_B02.localStartFrame} durationInFrames={BEATS.S01_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B02.audioSrc)} />
      <Beat02Pre1970Pointers />
    </Sequence>
    <Sequence from={BEATS.S01_B03.localStartFrame} durationInFrames={BEATS.S01_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B03.audioSrc)} />
      <Beat03Codd1970 />
    </Sequence>
    <Sequence from={BEATS.S01_B04.localStartFrame} durationInFrames={BEATS.S01_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S01_B04.audioSrc)} />
      <Beat04Roadmap />
    </Sequence>
  </SceneBackdrop>
);
