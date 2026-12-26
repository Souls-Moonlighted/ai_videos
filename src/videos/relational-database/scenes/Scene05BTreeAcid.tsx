import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeInOutCubic, easeOutCubic, lerp, seg } from "../../../shared/easing";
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
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";
import { wordEnd, wordTime } from "../wordTimings";
import { BTreeViz } from "../components/BTreeViz";
import { TransactionFlow } from "../components/TransactionFlow";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

/* -------------------------------------------------------------------------- */
/* Beat 1: Full Table Scan O(N) Bottleneck                                    */
/* -------------------------------------------------------------------------- */

const Beat01TableScan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S05_B01.totalDuration;

  const tOrders = wordTime("S05_B01", "ten million orders") - 0.15;
  const tScanStart = wordTime("S05_B01", "reading every single row") - 0.15;
  const tScanEnd = wordEnd("S05_B01", "scales linearly");
  const tLinear = wordTime("S05_B01", "scales linearly") - 0.12;
  const tWaiting = wordTime("S05_B01", "Waiting seconds") - 0.12;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const gridIn = easeOutCubic(seg(lt, tOrders, tOrders + 0.55));
  const scanP = easeInOutCubic(seg(lt, tScanStart, tScanEnd));
  const rowsChecked = Math.round(scanP * 10_000_000).toLocaleString("en-US");
  const secondsElapsed = (scanP * 4.8).toFixed(1);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="The Speed Problem: 10,000,000 Rows"
        subtitle="Full table scan checks every row one by one — O(N)"
        accent={RED}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Heap block grid */}
      <CardBox x={0} y={0.35} width={11.0} height={2.55} borderColor={RED} opacity={gridIn} offsetY={lerp(20, 0, gridIn)}>
        <div style={{ height: "100%", padding: "28px 36px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: mfs(16), color: RED, fontWeight: 700 }}>
              SEQ SCAN · Orders (10M rows)
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: mfs(16), color: AMBER, fontWeight: 700 }}>
              {rowsChecked} rows checked  ·  {secondsElapsed}s
            </span>
          </div>

          {/* 36 horizontal disk blocks filling red as scan progresses */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(18, 1fr)", gap: 10 }}>
            {Array.from({ length: 36 }).map((_, i) => {
              const frac = i / 36;
              const hit = scanP > frac;
              const current = Math.abs(scanP - frac) < 0.025;
              return (
                <div
                  key={i}
                  style={{
                    height: 52,
                    borderRadius: 8,
                    backgroundColor: current
                      ? AMBER
                      : hit
                        ? withAlpha(RED, 0.34)
                        : SURFACE_HI,
                    border: `1.5px solid ${current ? AMBER : hit ? RED : BORDER}`,
                    boxShadow: current ? `0 0 14px ${AMBER}` : undefined,
                  }}
                />
              );
            })}
          </div>

          {/* Progress bar */}
          <div style={{ height: 12, borderRadius: 999, backgroundColor: SURFACE_HI, overflow: "hidden" }}>
            <div style={{ width: `${(scanP * 100).toFixed(1)}%`, height: "100%", backgroundColor: RED }} />
          </div>
        </div>
      </CardBox>

      <PillBadge
        label="O(N) linear scan — double the data, double the wait"
        color={RED}
        fontSize={16}
        x={0}
        y={-2.0}
        opacity={easeOutCubic(seg(lt, tLinear, tLinear + 0.5))}
      />
      <PositionedText x={0} y={-2.7} fontSize={16} color={MUTED} opacity={easeOutCubic(seg(lt, tWaiting, tWaiting + 0.55))}>
        Can we find Alice&apos;s order in <span style={{ color: GREEN, fontWeight: 700 }}>just 3 disk reads</span> instead?
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: B+Tree Balanced Index O(log N) & Linked Leaf Range Scan            */
/* -------------------------------------------------------------------------- */

const Beat02BTreeIndex: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S05_B02.totalDuration;

  const tTree = wordTime("S05_B02", "B-plus-tree indexes") - 0.15;
  const tRoot = wordTime("S05_B02", "root page") - 0.15;
  const tInternal = wordTime("S05_B02", "internal page") - 0.15;
  const tLeaf = wordTime("S05_B02", "target leaf") - 0.15;
  const tLink = wordTime("S05_B02", "link sideways") - 0.15;
  const tRange = wordTime("S05_B02", "date-range queries") - 0.12;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.55));
  const treeIn = easeOutCubic(seg(lt, tTree, tTree + 0.6));

  // Piecewise mapping so Root, Internal, and Leaf light up on exact spoken words
  const searchP = clamp01(
    lt < tRoot
      ? 0
      : lt < tRoot + 0.45
        ? lerp(0, 0.25, easeOutCubic(seg(lt, tRoot, tRoot + 0.45)))
        : lt < tInternal
          ? lerp(0.25, 0.35, seg(lt, tRoot + 0.45, tInternal))
          : lt < tInternal + 0.45
            ? lerp(0.35, 0.6, easeOutCubic(seg(lt, tInternal, tInternal + 0.45)))
            : lt < tLeaf
              ? lerp(0.6, 0.72, seg(lt, tInternal + 0.45, tLeaf))
              : lerp(0.72, 1.0, easeOutCubic(seg(lt, tLeaf, tLeaf + 0.55))),
  );

  // Sideways link illuminates on "link sideways", glides to l5 (4 page reads) on "date-range queries"
  const rangeP = clamp01(
    lt < tLink
      ? 0
      : lt < tRange
        ? lerp(0, 0.48, easeOutCubic(seg(lt, tLink, tLink + 0.9)))
        : lerp(0.48, 1.0, easeOutCubic(seg(lt, tRange, tRange + 1.0))),
  );

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="B+Tree Indexes: Logarithmic Speed"
        subtitle="Root → Internal → Leaf (~3 page reads) + linked leaves for range scans"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      <BTreeViz
        searchProgress={searchP}
        rangeScanProgress={rangeP}
        opacity={treeIn}
        targetKey="74"
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Concurrency & Crash Hazards                                        */
/* -------------------------------------------------------------------------- */

const Beat03Hazards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S05_B03.totalDuration;

  const tLeft = wordTime("S05_B03", "two shoppers") - 0.15;
  const tRight = wordTime("S05_B03", "power cord") - 0.15;
  const tQuestion = wordTime("S05_B03", "Alice's account") - 0.15;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const leftIn = easeOutCubic(seg(lt, tLeft, tLeft + 0.55));
  const rightIn = easeOutCubic(seg(lt, tRight, tRight + 0.55));
  const qIn = easeOutCubic(seg(lt, tQuestion, tQuestion + 0.5));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="When Speed Isn't Enough"
        subtitle="Real databases face simultaneous users and sudden power loss"
        accent={RED}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Left Hazard: Race Condition */}
      <CardBox x={-3.2} y={0.05} width={5.2} height={3.5} borderColor={AMBER} opacity={leftIn} offsetX={lerp(-30, 0, leftIn)}>
        <div style={{ height: "100%", padding: "30px 32px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(16), fontWeight: 700, color: AMBER }}>
            HAZARD 1  ·  RACE CONDITION
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(22), fontWeight: 700, color: TEXT, textAlign: "center" }}>
            Last Signed Copy of Dune
          </div>
          <div style={{ display: "flex", gap: 18, width: "100%", justifyContent: "center" }}>
            <div style={{ padding: "12px 18px", borderRadius: 12, backgroundColor: SURFACE_HI, border: `2px solid ${CYAN}`, fontFamily: FONT_MONO, fontSize: 16, color: CYAN }}>
              Alice: BUY (stock=1)
            </div>
            <div style={{ padding: "12px 18px", borderRadius: 12, backgroundColor: SURFACE_HI, border: `2px solid ${VIOLET}`, fontFamily: FONT_MONO, fontSize: 16, color: VIOLET }}>
              Bob: BUY (stock=1)
            </div>
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(15), fontWeight: 700, color: RED }}>
            ✕ Both succeed → oversold stock = −1 !
          </div>
        </div>
      </CardBox>

      {/* Right Hazard: Partial Crash */}
      <CardBox x={3.2} y={0.05} width={5.2} height={3.5} borderColor={RED} opacity={rightIn} offsetX={lerp(30, 0, rightIn)}>
        <div style={{ height: "100%", padding: "30px 32px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(16), fontWeight: 700, color: RED }}>
            HAZARD 2  ·  MID-WRITE CRASH
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(22), fontWeight: 700, color: TEXT, textAlign: "center" }}>
            $50 Transfer Interrupted
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", alignItems: "center" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: GREEN }}>✓ Alice: $200 → $150</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: RED }}>⚡ POWER FAILURE</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: MUTED }}>✕ Bob: still $100</div>
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(15), fontWeight: 700, color: RED }}>
            ✕ $50 vanished into thin air!
          </div>
        </div>
      </CardBox>

      <PillBadge
        label="How do databases prevent both?"
        color={AMBER}
        fontSize={17}
        x={0}
        y={-2.5}
        opacity={qIn}
        glow={qIn * 0.5}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: ACID Guarantees & WAL Durability                                   */
/* -------------------------------------------------------------------------- */

const Beat04Acid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S05_B04.totalDuration;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.55));

  // Exact spoken word anchors for A / C / I / D (fixes premature COMMIT)
  const tAtomicity = wordTime("S05_B04", "Atomicity") - 0.12;
  const tCrash = wordTime("S05_B04", "crash mid-transfer") - 0.12;
  const tRollback = wordTime("S05_B04", "rolls back") - 0.12;
  const tConsistency = wordTime("S05_B04", "Consistency") - 0.12;
  const tNonNeg = wordTime("S05_B04", "non-negative balances") - 0.1;
  const tIsolation = wordTime("S05_B04", "Isolation") - 0.12;
  const tMvcc = wordTime("S05_B04", "MVCC snapshots") - 0.1;
  const tDurability = wordTime("S05_B04", "Durability") - 0.12;
  const tWal = wordTime("S05_B04", "Write-Ahead Log") - 0.1;
  const tCommit = wordTime("S05_B04", "COMMIT") - 0.15;

  const phase:
    | "begin"
    | "crash"
    | "rollback"
    | "consistency"
    | "isolation"
    | "walFlush"
    | "walCommit" =
    lt < tCrash
      ? "begin"
      : lt < tRollback
        ? "crash"
        : lt < tConsistency
          ? "rollback"
          : lt < tIsolation
            ? "consistency"
            : lt < tDurability
              ? "isolation"
              : lt < tCommit
                ? "walFlush"
                : "walCommit";

  const status: "idle" | "crash" | "rollback" | "commit" | "wal" =
    phase === "crash"
      ? "crash"
      : phase === "rollback"
        ? "rollback"
        : phase === "walFlush"
          ? "wal"
          : phase === "walCommit"
            ? "commit"
            : "idle";

  const aliceBal =
    phase === "crash" || phase === "walFlush" || phase === "walCommit"
      ? "$150.00"
      : "$200.00";
  const bobBal =
    phase === "walFlush" || phase === "walCommit" ? "$150.00" : "$100.00";

  const label =
    phase === "crash"
      ? "⚡ CRASH MID-TX"
      : phase === "rollback"
        ? "ROLLBACK (ATOMIC)"
        : phase === "consistency"
          ? "CHECK CONSTRAINTS ✓"
          : phase === "isolation"
            ? "ISOLATION · TX IN FLIGHT"
            : phase === "walFlush"
              ? "WAL FSYNC → BEFORE COMMIT"
              : phase === "walCommit"
                ? "WAL DURABLE · COMMIT ✓"
                : "BEGIN TX #842";

  const aliceSubLabel =
    phase === "consistency"
      ? "CHECK (balance ≥ 0) ✓"
      : phase === "isolation"
        ? "snapshot v1 · staged −$50"
        : phase === "walFlush"
          ? "−$50.00 flushed to WAL"
          : undefined;

  const bobSubLabel =
    phase === "consistency"
      ? "CHECK (balance ≥ 0) ✓"
      : phase === "isolation"
        ? "snapshot v1 · staged +$50"
        : phase === "walFlush"
          ? "+$50.00 flushed to WAL"
          : undefined;

  const mvccBadge =
    phase === "isolation"
      ? "MVCC Snapshot Active · Concurrent reads isolated"
      : undefined;

  const walEntries =
    phase === "walFlush"
      ? [
          "LSN 101 · Alice −50 (flushed ✓)",
          "LSN 102 · Bob +50 (flushed ✓)",
        ]
      : phase === "walCommit"
        ? [
            "LSN 101 · Alice −50 (flushed ✓)",
            "LSN 102 · Bob +50 (flushed ✓)",
            "LSN 103 · COMMIT TX #842 ✓",
          ]
        : [];

  const pillars = [
    { letter: "A", name: "Atomicity", sub: "All or nothing", color: RED, t: tAtomicity, pulseT: tCrash },
    { letter: "C", name: "Consistency", sub: "Rules hold", color: AMBER, t: tConsistency, pulseT: tNonNeg },
    { letter: "I", name: "Isolation", sub: "MVCC snapshots", color: VIOLET, t: tIsolation, pulseT: tMvcc },
    { letter: "D", name: "Durability", sub: "WAL on disk", color: GREEN, t: tDurability, pulseT: tWal },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="ACID Transactions"
        subtitle="Four unbreakable promises for reliable state changes"
        accent={GREEN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Top 4 ACID pills */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 235,
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 24,
        }}
      >
        {pillars.map((p) => {
          const inP = easeOutCubic(seg(lt, p.t, p.t + 0.45));
          const active = lt >= p.t;
          const pulseAmt = Math.max(
            pulseFactor(seg(lt, p.pulseT, p.pulseT + 1.0)),
            p.letter === "D" ? pulseFactor(seg(lt, tCommit, tCommit + 0.9)) : 0,
          );
          return (
            <div
              key={p.letter}
              style={{
                width: 280,
                height: 82,
                borderRadius: 16,
                backgroundColor: active ? withAlpha(p.color, 0.14 + 0.12 * pulseAmt) : SURFACE,
                border: `2.5px solid ${active ? p.color : BORDER}`,
                boxShadow: active ? `0 0 ${20 + 18 * pulseAmt}px ${withAlpha(p.color, 0.32 + 0.36 * pulseAmt)}` : undefined,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "0 20px",
                boxSizing: "border-box",
                opacity: 0.35 + 0.65 * inP,
              }}
            >
              <span style={{ fontFamily: FONT_MONO, fontSize: 36, fontWeight: 900, color: p.color }}>
                {p.letter}
              </span>
              <div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 19, fontWeight: 700, color: TEXT }}>
                  {p.name}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: MUTED }}>
                  {p.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <TransactionFlow
        aliceBalance={aliceBal}
        bobBalance={bobBal}
        status={status}
        walEntries={walEntries}
        activeStepLabel={label}
        aliceSubLabel={aliceSubLabel}
        bobSubLabel={bobSubLabel}
        mvccBadge={mvccBadge}
        opacity={easeOutCubic(seg(lt, 0.09, 0.69))}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 5: Engineering Tradeoffs                                              */
/* -------------------------------------------------------------------------- */

const Beat05Tradeoffs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S05_B05.totalDuration;

  const tIdx = wordTime("S05_B05", "extra index") - 0.15;
  const tFastReads = wordTime("S05_B05", "speeds up reads") - 0.1;
  const tSlowWrites = wordTime("S05_B05", "slows down inserts") - 0.1;
  const tIso = wordTime("S05_B05", "stricter isolation") - 0.15;
  const tLowConc = wordTime("S05_B05", "lower concurrency") - 0.1;
  const tDesign = wordTime("S05_B05", "Good database design") - 0.15;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const c1In = easeOutCubic(seg(lt, tIdx, tIdx + 0.55));
  const c2In = easeOutCubic(seg(lt, tIso, tIso + 0.55));
  const readsPulse = pulseFactor(seg(lt, tFastReads, tFastReads + 1.0));
  const writesPulse = pulseFactor(seg(lt, tSlowWrites, tSlowWrites + 1.0));
  const lowConcPulse = pulseFactor(seg(lt, tLowConc, tLowConc + 1.0));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Real-World Engineering Tradeoffs"
        subtitle="There is no free lunch — design consciously for your workload"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Tradeoff 1: Indexes */}
      <CardBox x={-3.2} y={-0.1} width={5.2} height={3.2} borderColor={AMBER} opacity={c1In} offsetY={lerp(24, 0, c1In)}>
        <div style={{ height: "100%", padding: "32px 30px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(15), color: AMBER, fontWeight: 700 }}>
            TRADEOFF 1  ·  INDEXES
          </div>
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700 }}>
            <span style={{ color: GREEN, textShadow: readsPulse > 0.05 ? `0 0 ${16 * readsPulse}px ${GREEN}` : undefined }}>↑ Fast Reads</span>
            <span style={{ color: RED, textShadow: writesPulse > 0.05 ? `0 0 ${16 * writesPulse}px ${RED}` : undefined }}>↓ Slower Writes</span>
          </div>
          <div style={{ width: "100%", height: 12, borderRadius: 999, background: `linear-gradient(90deg, ${GREEN} 0%, ${AMBER} 50%, ${RED} 100%)` }} />
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(15), color: MUTED, textAlign: "center", minHeight: 64, lineHeight: 1.35, display: "flex", alignItems: "center", justifyContent: "center" }}>
            Every INSERT / UPDATE must keep each B+Tree balanced
          </div>
        </div>
      </CardBox>

      {/* Tradeoff 2: Isolation */}
      <CardBox x={3.2} y={-0.1} width={5.2} height={3.2} borderColor={VIOLET} opacity={c2In} offsetY={lerp(24, 0, c2In)}>
        <div style={{ height: "100%", padding: "32px 30px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(15), color: VIOLET, fontWeight: 700 }}>
            TRADEOFF 2  ·  ISOLATION
          </div>
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700 }}>
            <span style={{ color: GREEN }}>↑ Strict Safety</span>
            <span style={{ color: RED, textShadow: lowConcPulse > 0.05 ? `0 0 ${16 * lowConcPulse}px ${RED}` : undefined }}>↓ Throughput</span>
          </div>
          <div style={{ width: "100%", height: 12, borderRadius: 999, background: `linear-gradient(90deg, ${GREEN} 0%, ${VIOLET} 50%, ${RED} 100%)` }} />
          <div style={{ fontFamily: FONT_SANS, fontSize: mfs(15), color: MUTED, textAlign: "center", minHeight: 64, lineHeight: 1.35, display: "flex", alignItems: "center", justifyContent: "center" }}>
            Serializable prevents edge anomalies; Read Committed maximizes concurrency
          </div>
        </div>
      </CardBox>

      <PositionedText x={0} y={-2.55} fontSize={17} color={TEXT} opacity={easeOutCubic(seg(lt, tDesign, tDesign + 0.55))}>
        Great engineers <span style={{ color: CYAN, fontWeight: 700 }}>measure workloads first</span>, then tune indexes &amp; isolation levels
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 05 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene05BTreeAcid: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S05_B01.localStartFrame} durationInFrames={BEATS.S05_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B01.audioSrc)} />
      <Beat01TableScan />
    </Sequence>
    <Sequence from={BEATS.S05_B02.localStartFrame} durationInFrames={BEATS.S05_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B02.audioSrc)} />
      <Beat02BTreeIndex />
    </Sequence>
    <Sequence from={BEATS.S05_B03.localStartFrame} durationInFrames={BEATS.S05_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B03.audioSrc)} />
      <Beat03Hazards />
    </Sequence>
    <Sequence from={BEATS.S05_B04.localStartFrame} durationInFrames={BEATS.S05_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B04.audioSrc)} />
      <Beat04Acid />
    </Sequence>
    <Sequence from={BEATS.S05_B05.localStartFrame} durationInFrames={BEATS.S05_B05.totalFrames}>
      <Audio src={staticFile(BEATS.S05_B05.audioSrc)} />
      <Beat05Tradeoffs />
    </Sequence>
  </SceneBackdrop>
);
