import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutCubic, lerp, seg } from "../../../shared/easing";
import {
  AMBER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
  RED,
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
  CUSTOMER_ROWS,
  ORDERS,
  REJECTED_ORPHAN_ORDER,
  getOrdersForCustomer,
} from "../bookstoreData";
import {
  DataTable,
  getTableRowAnchor,
  type TableColumn,
} from "../components/DataTable";
import { SqlCodeBlock } from "../components/SqlCodeBlock";
import {
  CardBox,
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

const CUSTOMER_COLS: readonly TableColumn[] = [
  { key: "id", label: "id", widthPx: 110, badge: "PK", align: "center" },
  { key: "name", label: "name", widthPx: 150 },
  { key: "email", label: "email", widthPx: 250 },
  { key: "city", label: "city", widthPx: 155 },
];

const ORDER_COLS: readonly TableColumn[] = [
  { key: "order_id", label: "order_id", widthPx: 148, badge: "PK", align: "center" },
  { key: "customer_id", label: "customer_id", widthPx: 170, badge: "FK", align: "center" },
  { key: "total", label: "total", widthPx: 120, align: "right" },
];

const FK_DEMO_ORDERS = ORDERS.slice(0, 3);
const ALICE_ORDER_COUNT = getOrdersForCustomer("101").length;

/* -------------------------------------------------------------------------- */
/* Beat 1: Mathematical Relation Anatomy                                      */
/* -------------------------------------------------------------------------- */

const Beat01RelationAnatomy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S02_B01.totalDuration;

  const tMyth = wordTime("S02_B01", "classic myth") - 0.14;
  const tLinesMyth = wordTime("S02_B01", "lines between tables") - 0.14;
  const tLinesMythEnd = wordEnd("S02_B01", "lines between tables") + 0.55;
  const tTable = wordTime("S02_B01", "relation is") - 0.14;
  const tTuples = wordTime("S02_B01", "tuples") - 0.12;
  const tRowsEnd = wordEnd("S02_B01", "rows") + 0.55;
  const tDomains = wordTime("S02_B01", "typed domains") - 0.12;
  const tColumns = wordTime("S02_B01", "columns") - 0.12;
  const tColsEnd = wordEnd("S02_B01", "columns") + 0.85;
  const tFooter = wordTime("S02_B01", "Customers relation") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const mythFadeOut = 1 - seg(lt, tTable - 0.55, tTable - 0.05);
  const mythIn = easeOutCubic(seg(lt, tMyth, tMyth + 0.5)) * mythFadeOut;
  const mythStrike = easeOutCubic(seg(lt, tLinesMyth, tLinesMyth + 0.45));
  const mythPulse = pulseFactor(seg(lt, tLinesMyth, tLinesMythEnd));
  const tableIn = easeOutCubic(seg(lt, tTable, tTable + 0.65));
  const tupleHi = pulseFactor(seg(lt, tTuples, tRowsEnd));
  const colHi = pulseFactor(seg(lt, tDomains, tColsEnd));
  const tuplePillIn = easeOutCubic(seg(lt, tTuples, tTuples + 0.5));
  const attrPillIn = easeOutCubic(seg(lt, tColumns, tColumns + 0.5));
  const domainPillIn = easeOutCubic(seg(lt, tDomains, tDomains + 0.5));
  const footerIn = easeOutCubic(seg(lt, tFooter, tFooter + 0.6));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="What “Relational” Really Means"
        subtitle="A mathematical relation — unordered set of tuples over typed domains"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Opening myth-buster visual shown before Customers relation enters */}
      {mythIn > 0.01 ? (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: mythIn }}>
          <PillBadge
            label={mythStrike > 0.2 ? "✕  MYTH: “lines between tables”" : "MYTH: “lines between tables”"}
            color={mythStrike > 0.2 ? RED : MUTED}
            fontSize={18}
            mono
            x={0}
            y={1.15}
            scale={1 + mythPulse * 0.04}
            glow={mythPulse * 0.65}
          />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <rect
              x={mx(-2.6) - 105}
              y={my(-0.2) - 44}
              width={210}
              height={88}
              rx={14}
              fill="rgba(18, 25, 42, 0.9)"
              stroke={MUTED}
              strokeWidth={2.5}
              strokeOpacity={0.75}
            />
            <text x={mx(-2.6)} y={my(-0.2) + 7} textAnchor="middle" fill={TEXT} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
              Table A
            </text>
            <rect
              x={mx(2.6) - 105}
              y={my(-0.2) - 44}
              width={210}
              height={88}
              rx={14}
              fill="rgba(18, 25, 42, 0.9)"
              stroke={MUTED}
              strokeWidth={2.5}
              strokeOpacity={0.75}
            />
            <text x={mx(2.6)} y={my(-0.2) + 7} textAnchor="middle" fill={TEXT} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
              Table B
            </text>
            <line
              x1={mx(-2.6) + 108}
              y1={my(-0.2)}
              x2={mx(2.6) - 108}
              y2={my(-0.2)}
              stroke={mythStrike > 0.2 ? RED : CYAN}
              strokeWidth={4}
              strokeDasharray="10 8"
              strokeOpacity={0.85}
            />
            {mythStrike > 0.05 ? (
              <g opacity={mythStrike}>
                <circle cx={mx(0)} cy={my(-0.2)} r={30} fill={withAlpha(RED, 0.2)} stroke={RED} strokeWidth={3.5} />
                <line x1={mx(0) - 14} y1={my(-0.2) - 14} x2={mx(0) + 14} y2={my(-0.2) + 14} stroke={RED} strokeWidth={4.5} strokeLinecap="round" />
                <line x1={mx(0) + 14} y1={my(-0.2) - 14} x2={mx(0) - 14} y2={my(-0.2) + 14} stroke={RED} strokeWidth={4.5} strokeLinecap="round" />
              </g>
            ) : null}
          </svg>
        </div>
      ) : null}

      <DataTable
        title="Customers"
        subtitle="Relation (Set)"
        accent={CYAN}
        columns={CUSTOMER_COLS}
        rows={CUSTOMER_ROWS.map((row) => ({
          ...row,
          highlightColor: row.id === "101" && tupleHi > 0.1 ? AMBER : undefined,
        }))}
        x={0}
        y={0.35}
        scale={1.18}
        rowHeightPx={52}
        highlightedCols={colHi > 0.1 ? { city: VIOLET } : undefined}
        opacity={tableIn}
        offsetY={lerp(24, 0, tableIn)}
        footerNote="R ⊆ INT × TEXT × TEXT × TEXT"
      />

      {/* Callout pills explaining terminology */}
      <PillBadge
        label="Tuple  =  Row  (Unordered)"
        color={AMBER}
        fontSize={16}
        x={-3.6}
        y={-1.95}
        opacity={tuplePillIn}
        scale={1 + tupleHi * 0.05}
        glow={tupleHi * 0.7}
      />
      <PillBadge
        label="Attribute  =  Column"
        color={CYAN}
        fontSize={16}
        x={0}
        y={-1.95}
        opacity={attrPillIn}
        scale={1 + colHi * 0.03}
      />
      <PillBadge
        label="Domain  =  Typed Values"
        color={VIOLET}
        fontSize={16}
        x={3.6}
        y={-1.95}
        opacity={domainPillIn}
        scale={1 + colHi * 0.05}
        glow={colHi * 0.7}
      />

      <PositionedText x={0} y={-2.8} fontSize={16} color={MUTED} opacity={footerIn}>
        Named after <span style={{ color: TEXT, fontWeight: 700 }}>mathematical relations</span>, not merely lines between boxes
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Primary Key Uniqueness                                             */
/* -------------------------------------------------------------------------- */

const Beat02PrimaryKey: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S02_B02.totalDuration;

  const tSetRule = wordTime("S02_B02", "duplicate elements") - 0.14;
  const tTbl = wordTime("S02_B02", "every row") - 0.14;
  const tPk = wordTime("S02_B02", "Primary Key") - 0.14;
  const tIdCol = wordTime("S02_B02", "id column") - 0.12;
  const tDup = wordTime("S02_B02", "second customer") - 0.14;
  const tReject = wordTime("S02_B02", "rejects it") - 0.12;
  const tRejectEnd = wordEnd("S02_B02", "rejects it") + 0.85;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const setRuleFadeOut = 1 - seg(lt, tTbl - 0.35, tTbl + 0.05);
  const setRuleIn = easeOutCubic(seg(lt, tSetRule, tSetRule + 0.45)) * setRuleFadeOut;
  const tblIn = easeOutCubic(seg(lt, tTbl, tTbl + 0.6));
  const pkPulse = pulseFactor(seg(lt, tPk, tPk + 1.3));
  const idHi = lt >= tIdCol;
  const dupAttempt = easeOutCubic(seg(lt, tDup, tDup + 0.65));
  const rejectP = seg(lt, tReject, tReject + 0.65);
  const rejectGlow = pulseFactor(seg(lt, tReject, tRejectEnd));
  const shake = rejectP > 0 && rejectP < 0.8 ? Math.sin(rejectP * Math.PI * 10) * 10 : 0;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Primary Keys Guarantee Identity"
        subtitle="UNIQUE + NOT NULL — no two rows can ever share a key"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {setRuleIn > 0.01 ? (
        <PillBadge
          label="Set Rule:  No duplicate rows allowed"
          color={AMBER}
          fontSize={18}
          mono
          x={0}
          y={0.35}
          opacity={setRuleIn}
          offsetY={lerp(14, 0, setRuleIn)}
        />
      ) : null}

      <DataTable
        title="Customers"
        subtitle="PK: id"
        accent={AMBER}
        columns={CUSTOMER_COLS}
        rows={[
          ...CUSTOMER_ROWS.map((row) => ({
            ...row,
            highlightColor: row.id === "101" && rejectP > 0.1 ? AMBER : undefined,
          })),
          {
            id: "dup",
            cells: { id: "101", name: "Mallory", email: "m@evil.com", city: "Hue" },
            opacity: dupAttempt,
            highlightColor: rejectP > 0.05 ? RED : CYAN,
            strikethrough: rejectP > 0.45,
            shakePx: shake,
            cellOverrides: {
              id: { color: RED, bg: withAlpha(RED, 0.25), bold: true },
            },
          },
        ]}
        x={0}
        y={0.45}
        scale={1.14}
        rowHeightPx={52}
        highlightedCols={idHi ? { id: AMBER } : undefined}
        opacity={tblIn}
        offsetY={lerp(24, 0, tblIn)}
        glow={pkPulse * 0.75}
      />

      <PillBadge
        label="INSERT id = 101  →  ✕ REJECTED: duplicate key value violates PRIMARY KEY"
        color={RED}
        fontSize={15}
        mono
        x={0}
        y={-2.25}
        opacity={easeOutCubic(rejectP)}
        offsetY={lerp(18, 0, easeOutCubic(rejectP))}
        glow={rejectGlow}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: Foreign Keys & Referential Integrity                               */
/* -------------------------------------------------------------------------- */

const Beat03ForeignKeys: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S02_B03.totalDuration;

  const tTbls = wordTime("S02_B03", "Foreign Keys") - 0.16;
  const tArcs = wordTime("S02_B03", "customer_id") - 0.14;
  const tOrphan = wordTime("S02_B03", "customer 999") - 0.14;
  const tReject = wordEnd("S02_B03", "999") - 0.08;
  const tDeleteGuard = wordTime("S02_B03", "deleting Alice") - 0.14;
  const tBottomPill = wordTime("S02_B03", "stops the bug") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const tblsIn = easeOutCubic(seg(lt, tTbls, tTbls + 0.65));
  const arcsIn = easeOutCubic(seg(lt, tArcs, tArcs + 0.85));
  const orphanIn = easeOutCubic(seg(lt, tOrphan, tOrphan + 0.6));
  const rejectP = seg(lt, tReject, tReject + 0.55);
  const deleteGuardIn = easeOutCubic(seg(lt, tDeleteGuard, tDeleteGuard + 0.55));
  const deletePulse = pulseFactor(seg(lt, tDeleteGuard, tDeleteGuard + 1.5));
  const bottomPillIn = easeOutCubic(seg(lt, tBottomPill, tBottomPill + 0.55));
  const shake = rejectP > 0 && rejectP < 0.8 ? Math.sin(rejectP * Math.PI * 10) * 9 : 0;

  const custSpec = { x: -3.55, y: 0.4, columns: CUSTOMER_COLS, rowCount: 3, rowHeightPx: 50, scale: 0.9 };
  const ordSpec = { x: 3.7, y: 0.25, columns: ORDER_COLS, rowCount: 4, rowHeightPx: 50, scale: 0.94 };

  const custIndexById: Readonly<Record<string, number>> = { "101": 0, "102": 1, "103": 2 };
  const links = FK_DEMO_ORDERS.map((order) => ({
    ordIdx: FK_DEMO_ORDERS.indexOf(order),
    custIdx: custIndexById[order.customer_id] ?? 0,
    color: order.customer_id === "101" ? VIOLET : CYAN,
  }));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Foreign Keys & Referential Integrity"
        subtitle="Every reference must point to a real row — zero ghost records"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Bezier FK arcs drawn FIRST behind tables */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {links.map((lk, i) => {
          const p1 = getTableRowAnchor(ordSpec, lk.ordIdx, "left");
          const p2 = getTableRowAnchor(custSpec, lk.custIdx, "right");
          const cx1 = p1.x - 130;
          const cx2 = p2.x + 130;
          return (
            <g key={i} opacity={arcsIn}>
              <path
                d={`M ${p1.x} ${p1.y} C ${cx1} ${p1.y}, ${cx2} ${p2.y}, ${p2.x} ${p2.y}`}
                fill="none"
                stroke={lk.color}
                strokeWidth={3.8}
                style={{ filter: `drop-shadow(0 0 6px ${withAlpha(lk.color, 0.55)})` }}
              />
              <circle cx={p1.x} cy={p1.y} r={6} fill={lk.color} />
              <circle cx={p2.x} cy={p2.y} r={7} fill={AMBER} />
            </g>
          );
        })}

        {/* Lock/shield badge on Alice row 101 (DELETE blocked while orders exist) */}
        {deleteGuardIn > 0.02 ? (() => {
          const pLeft = getTableRowAnchor(custSpec, 0, "left");
          const lx = pLeft.x - 42;
          const ly = pLeft.y;
          const r = 19 + deletePulse * 2;
          return (
            <g opacity={deleteGuardIn}>
              <line x1={lx + r - 1} y1={ly} x2={pLeft.x} y2={ly} stroke={AMBER} strokeWidth={2.5} strokeDasharray="4 4" />
              <circle
                cx={lx}
                cy={ly}
                r={r}
                fill={withAlpha(AMBER, 0.18)}
                stroke={AMBER}
                strokeWidth={2.6}
                style={{ filter: `drop-shadow(0 0 ${Math.round(8 + deletePulse * 8)}px ${withAlpha(AMBER, 0.65)})` }}
              />
              {/* Crisp lock icon */}
              <path
                d={`M ${lx - 6} ${ly - 2} V ${ly - 6} A 6 6 0 0 1 ${lx + 6} ${ly - 6} V ${ly - 2}`}
                fill="none"
                stroke={AMBER}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <rect x={lx - 8} y={ly - 2} width={16} height={11} rx={2.5} fill={AMBER} />
              <circle cx={lx} cy={ly + 3.5} r={1.8} fill="#0B101B" />
            </g>
          );
        })() : null}

        {/* Broken orphan arrow for customer_id = 999 */}
        {orphanIn > 0.05 ? (() => {
          const p1 = getTableRowAnchor(ordSpec, 3, "left");
          return (
            <g opacity={orphanIn}>
              <path
                d={`M ${p1.x} ${p1.y} L ${p1.x - 190} ${p1.y}`}
                fill="none"
                stroke={RED}
                strokeWidth={4}
                strokeDasharray="10 8"
              />
              <circle cx={p1.x - 208} cy={p1.y} r={20} fill={withAlpha(RED, 0.18)} stroke={RED} strokeWidth={3} />
              <text x={p1.x - 208} y={p1.y + 7} textAnchor="middle" fill={RED} fontFamily={FONT_SANS} fontSize={20} fontWeight={900}>
                ✕
              </text>
              <text x={p1.x - 110} y={p1.y - 16} textAnchor="middle" fill={RED} fontFamily={FONT_MONO} fontSize={14} fontWeight={700}>
                {REJECTED_ORPHAN_ORDER.customer_id} not found
              </text>
            </g>
          );
        })() : null}
      </svg>

      <DataTable
        title="Customers"
        subtitle="Parent"
        accent={AMBER}
        columns={CUSTOMER_COLS}
        rows={CUSTOMER_ROWS.map((row) => ({
          ...row,
          highlightColor: row.id === "101" && deleteGuardIn > 0.1 ? AMBER : undefined,
        }))}
        x={custSpec.x}
        y={custSpec.y}
        scale={custSpec.scale}
        rowHeightPx={custSpec.rowHeightPx}
        opacity={tblsIn}
      />

      <PillBadge
        label={`DELETE 101 blocked (${ALICE_ORDER_COUNT} active orders)`}
        color={AMBER}
        fontSize={13}
        mono
        x={custSpec.x}
        y={-1.08}
        opacity={deleteGuardIn}
        scale={1 + deletePulse * 0.04}
        glow={deletePulse * 0.65}
      />

      <DataTable
        title="Orders"
        subtitle="Child (FK)"
        accent={VIOLET}
        columns={ORDER_COLS}
        rows={[
          ...FK_DEMO_ORDERS.map((o) => ({
            id: o.order_id,
            cells: {
              order_id: o.order_id,
              customer_id: o.customer_id,
              total: o.totalLabel,
            },
          })),
          {
            id: "bad",
            cells: {
              order_id: REJECTED_ORPHAN_ORDER.order_id,
              customer_id: REJECTED_ORPHAN_ORDER.customer_id,
              total: REJECTED_ORPHAN_ORDER.totalLabel,
            },
            opacity: orphanIn,
            highlightColor: rejectP > 0.05 ? RED : undefined,
            strikethrough: rejectP > 0.45,
            shakePx: shake,
            cellOverrides: {
              customer_id: { color: RED, bg: withAlpha(RED, 0.25), bold: true },
            },
          },
        ]}
        x={ordSpec.x}
        y={ordSpec.y}
        scale={ordSpec.scale}
        rowHeightPx={ordSpec.rowHeightPx}
        opacity={tblsIn}
      />

      <PillBadge
        label="FK Constraint blocks orphan orders  &  protects referenced parents"
        color={RED}
        fontSize={15}
        x={0}
        y={-2.45}
        opacity={bottomPillIn}
        offsetY={lerp(16, 0, bottomPillIn)}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Schema as an Enforceable Data Contract                             */
/* -------------------------------------------------------------------------- */

const Beat04DataContract: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S02_B04.totalDuration;

  const tSql = wordTime("S02_B04", "enforceable data contract") - 0.16;
  const tNotNull = wordTime("S02_B04", "NOT NULL") - 0.12;
  const tUnique = wordTime("S02_B04", "UNIQUE") - 0.12;
  const tCheck = wordTime("S02_B04", "CHECK") - 0.12;
  const tFk = wordTime("S02_B04", "FOREIGN KEY") - 0.12;
  const tFooter = wordTime("S02_B04", "every service reading") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const sqlIn = easeOutCubic(seg(lt, tSql, tSql + 0.65));

  const guards = [
    { label: "NOT NULL", desc: "Required fields", color: CYAN, t: tNotNull },
    { label: "UNIQUE", desc: "PK / unique email", color: AMBER, t: tUnique },
    { label: "CHECK", desc: "Valid domains", color: GREEN, t: tCheck },
    { label: "FOREIGN KEY", desc: "Valid links", color: VIOLET, t: tFk },
  ];

  const schemaLines = [
    "CREATE TABLE Orders (",
    "  order_id    INT PRIMARY KEY,",
    "  customer_id INT NOT NULL,",
    "  total       DECIMAL CHECK (total >= 0),",
    "  FOREIGN KEY (customer_id)",
    "    REFERENCES Customers(id)",
    "); -- Customers(email) UNIQUE",
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Your Schema Is a Data Contract"
        subtitle="Correctness enforced once inside the engine — trusted by every app"
        accent={GREEN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      <SqlCodeBlock
        title="SCHEMA.SQL"
        lines={schemaLines}
        x={-1.85}
        y={-0.1}
        width={6.6}
        accent={GREEN}
        fontSize={22}
        opacity={sqlIn}
        offsetY={lerp(20, 0, sqlIn)}
        activeLines={[1, 2, 3, 4, 5, 6]}
      />

      {guards.map((g, i) => {
        const inP = easeOutCubic(seg(lt, g.t, g.t + 0.55));
        const gy = 1.15 - i * 0.88;
        return (
          <CardBox
            key={g.label}
            x={4.05}
            y={gy}
            width={3.5}
            height={0.68}
            borderColor={g.color}
            borderWidth={2.6}
            borderRadius={14}
            opacity={inP}
            offsetX={lerp(30, 0, inP)}
            glow={pulseFactor(seg(lt, g.t + 0.1, g.t + 0.9)) * 0.7}
          >
            <div style={{ height: "100%", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: mfs(15), fontWeight: 800, color: g.color }}>
                {g.label}
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: mfs(14), color: MUTED }}>
                {g.desc}
              </span>
            </div>
          </CardBox>
        );
      })}

      <PositionedText x={0} y={-2.7} fontSize={17} color={TEXT} opacity={easeOutCubic(seg(lt, tFooter, tFooter + 0.6))}>
        Every service reading the database inherits <span style={{ color: GREEN, fontWeight: 700 }}>guaranteed integrity</span>
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 02 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene02RelationsKeys: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S02_B01.localStartFrame} durationInFrames={BEATS.S02_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B01.audioSrc)} />
      <Beat01RelationAnatomy />
    </Sequence>
    <Sequence from={BEATS.S02_B02.localStartFrame} durationInFrames={BEATS.S02_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B02.audioSrc)} />
      <Beat02PrimaryKey />
    </Sequence>
    <Sequence from={BEATS.S02_B03.localStartFrame} durationInFrames={BEATS.S02_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B03.audioSrc)} />
      <Beat03ForeignKeys />
    </Sequence>
    <Sequence from={BEATS.S02_B04.localStartFrame} durationInFrames={BEATS.S02_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S02_B04.audioSrc)} />
      <Beat04DataContract />
    </Sequence>
  </SceneBackdrop>
);
