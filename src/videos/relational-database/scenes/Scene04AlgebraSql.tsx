import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutCubic, lerp, seg } from "../../../shared/easing";
import {
  CUSTOMERS,
  CUSTOMER_BY_ID,
  ORDER_BY_ID,
  ORDERS,
} from "../bookstoreData";
import {
  AMBER,
  BORDER,
  CYAN,
  FONT_MONO,
  FONT_SANS,
  GREEN,
  MUTED,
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

/* -------------------------------------------------------------------------- */
/* Beat 1: Composable Relational Algebra Pipeline                             */
/* -------------------------------------------------------------------------- */

const Beat01AlgebraPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S04_B01.totalDuration;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));

  // Exact spoken word anchors (slightly anticipated so entrances land on the syllable)
  const tSplit = wordTime("S04_B01", "Splitting data");
  const tFourTables = wordTime("S04_B01", "four separate tables") - 0.14;
  const tAlgebra = wordTime("S04_B01", "Relational Algebra") - 0.15;
  const tOperator = wordTime("S04_B01", "mathematical operators") - 0.15;
  const tInput = wordTime("S04_B01", "take relations as input") - 0.12;
  const tNewRel = wordTime("S04_B01", "brand-new relation") - 0.15;
  const tSnap = wordTime("S04_B01", "snap together") - 0.15;

  // Lightweight opening visual: 4 separated bookstore tables before Relational Algebra takes over
  const introIn = easeOutCubic(seg(lt, tSplit, tSplit + 0.55));
  const introOut = 1 - easeOutCubic(seg(lt, tAlgebra - 0.55, tAlgebra - 0.05));
  const introOp = introIn * introOut;
  const introPulse = pulseFactor(seg(lt, tFourTables, tFourTables + 1.1));
  const introTables = [
    { x: -4.2, name: "Customers", sub: "id · name · email · city", color: AMBER },
    { x: -1.4, name: "Orders", sub: "order_id · customer_id · total", color: VIOLET },
    { x: 1.4, name: "OrderItems", sub: "order_id · book_id · qty", color: CYAN },
    { x: 4.2, name: "Books", sub: "book_id · title · price", color: GREEN },
  ];

  const stages = [
    { x: -4.6, title: "Relation In", sub: "Customers, Orders", sym: "R", color: AMBER, t: tAlgebra, focusT: tInput },
    { x: -1.55, title: "Operator", sub: "Filter / Project / Join", sym: "σ · π · ⋈", color: CYAN, t: tOperator, focusT: tOperator },
    { x: 1.55, title: "New Relation", sub: "Always a table!", sym: "R′", color: VIOLET, t: tNewRel, focusT: tNewRel },
    { x: 4.6, title: "Compose Again", sub: "Chain any depth", sym: "σ(R′)", color: GREEN, t: tSnap, focusT: tSnap },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Relational Algebra: Composable Math"
        subtitle="Every operator takes relations in and returns a brand-new relation out"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Opening 4-table setup (fades out cleanly before Relation In enters) */}
      {introOp > 0.01 ? (
        <>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} opacity={introOp}>
            {[-2.8, 0, 2.8].map((gx) => (
              <line
                key={gx}
                x1={mx(gx - 0.16)}
                y1={my(0.05)}
                x2={mx(gx + 0.16)}
                y2={my(0.05)}
                stroke={withAlpha(MUTED, 0.55)}
                strokeWidth={2.5}
                strokeDasharray="6 6"
              />
            ))}
          </svg>
          {introTables.map((tb) => (
            <CardBox
              key={tb.name}
              x={tb.x}
              y={0.05}
              width={2.4}
              height={1.7}
              borderColor={tb.color}
              borderWidth={2.2}
              opacity={introOp}
              offsetY={lerp(18, 0, introIn)}
              glow={introPulse * 0.65}
            >
              <div style={{ height: "100%", padding: "18px 14px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", textAlign: "center" }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: mfs(12), fontWeight: 700, color: tb.color, letterSpacing: "0.06em" }}>
                  TABLE
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: mfs(19), fontWeight: 700, color: TEXT }}>
                  {tb.name}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: mfs(11.5), color: MUTED, lineHeight: 1.3, minHeight: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {tb.sub}
                </div>
              </div>
            </CardBox>
          ))}
          <PillBadge
            label="Normalized bookstore: 4 separate tables — how do we query across them?"
            color={AMBER}
            fontSize={15}
            x={0}
            y={-1.65}
            opacity={introOp}
            glow={introPulse * 0.55}
          />
        </>
      ) : null}

      {/* Arrows FIRST */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[-3.07, 0, 3.07].map((ax, i) => {
          const p = easeOutCubic(seg(lt, stages[i + 1].t - 0.1, stages[i + 1].t + 0.35));
          const sx = mx(ax - 0.21);
          const ex = mx(ax + 0.21);
          const yy = my(0.05);
          return (
            <g key={ax} opacity={p}>
              <line x1={sx} y1={yy} x2={lerp(sx, ex, p)} y2={yy} stroke={MUTED} strokeWidth={4} />
              {p > 0.7 ? <polygon points={`${ex},${yy} ${ex - 14},${yy - 9} ${ex - 14},${yy + 9}`} fill={MUTED} /> : null}
            </g>
          );
        })}
      </svg>

      {stages.map((s) => {
        const inP = easeOutCubic(seg(lt, s.t, s.t + 0.55));
        const stageGlow =
          s.title === "Relation In"
            ? pulseFactor(seg(lt, s.focusT, s.focusT + 1.4)) * 0.9
            : pulseFactor(seg(lt, s.focusT + 0.08, s.focusT + 1.05)) * 0.75;
        return (
          <CardBox
            key={s.title}
            x={s.x}
            y={0.05}
            width={2.5}
            height={2.6}
            borderColor={s.color}
            borderWidth={3}
            opacity={inP}
            offsetY={lerp(24, 0, inP)}
            glow={stageGlow}
          >
            <div style={{ height: "100%", padding: "24px 16px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: mfs(26), fontWeight: 800, color: s.color }}>
                {s.sym}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: mfs(19), fontWeight: 700, color: TEXT, textAlign: "center" }}>
                {s.title}
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: mfs(13), color: MUTED, textAlign: "center" }}>
                {s.sub}
              </div>
            </div>
          </CardBox>
        );
      })}

      <PillBadge
        label="Closure property: relations snap together like LEGO bricks"
        color={CYAN}
        fontSize={16}
        x={0}
        y={-2.3}
        opacity={easeOutCubic(seg(lt, tSnap, tSnap + 0.55))}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Selection (σ / WHERE) & Projection (π / SELECT)                    */
/* -------------------------------------------------------------------------- */

const Beat02SelectProject: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S04_B02.totalDuration;

  const tStart = wordTime("S04_B02", "Two workhorse");
  const tSelection = wordTime("S04_B02", "Selection") - 0.15;
  const tWhere = wordTime("S04_B02", "WHERE") - 0.1;
  const tFifty = wordTime("S04_B02", "fifty dollars") - 0.1;
  const tProjection = wordTime("S04_B02", "Projection") - 0.15;
  const tSelectKw = wordTime("S04_B02", "SELECT") - 0.1;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const tblIn = easeOutCubic(seg(lt, tStart, tStart + 0.65));

  const filterActive = lt >= tSelection;
  const projectActive = lt >= tProjection;

  const sigmaGlow = Math.max(
    filterActive && !projectActive ? 0.5 : 0,
    pulseFactor(seg(lt, tWhere, tWhere + 1.0)) * 0.95,
    pulseFactor(seg(lt, tFifty, tFifty + 1.0)) * 0.95,
  );
  const piGlow = Math.max(
    projectActive ? 0.5 : 0,
    pulseFactor(seg(lt, tSelectKw, tSelectKw + 1.0)) * 0.95,
  );

  const ordCols: readonly TableColumn[] = [
    { key: "oid", label: "order_id", widthPx: 140, badge: "PK", align: "center" },
    { key: "cust", label: "customer", widthPx: 150 },
    { key: "city", label: "city", widthPx: 140 },
    { key: "total", label: "total", widthPx: 130, align: "right" },
  ];

  const sqlLines = [
    "SELECT order_id, total",
    "FROM Orders",
    "WHERE total > 50;",
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Selection (σ) & Projection (π)"
        subtitle="Slice rows horizontally with WHERE — slice columns vertically with SELECT"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      <SqlCodeBlock
        title="ALGEBRA → SQL"
        lines={sqlLines}
        x={0}
        y={1.82}
        width={5.6}
        fontSize={22}
        accent={AMBER}
        opacity={tblIn}
        activeLines={projectActive ? [0, 2] : filterActive ? [2] : []}
      />

      <DataTable
        title="Orders"
        subtitle={projectActive ? "π order_id, total" : filterActive ? "σ total > 50" : "Full Table"}
        accent={projectActive ? CYAN : filterActive ? AMBER : BORDER}
        columns={ordCols}
        rows={ORDERS.map((order) => {
          const customer = CUSTOMER_BY_ID[order.customer_id];
          const passesFilter = order.total > 50;
          return {
            id: order.order_id,
            cells: {
              oid: order.order_id,
              cust: customer ? customer.name : order.customer_id,
              city: customer ? customer.city : "—",
              total: order.totalLabel,
            },
            highlightColor: filterActive && passesFilter ? GREEN : undefined,
            dimmed: filterActive && !passesFilter,
          };
        })}
        x={0}
        y={-0.65}
        scale={1.16}
        rowHeightPx={50}
        highlightedCols={projectActive ? { oid: CYAN, total: CYAN } : undefined}
        dimmedCols={projectActive ? ["cust", "city"] : undefined}
        opacity={tblIn}
      />

      <PillBadge
        label="σ  WHERE total > 50  (filters rows)"
        color={AMBER}
        fontSize={15}
        mono
        x={-2.85}
        y={-2.65}
        opacity={easeOutCubic(seg(lt, tSelection, tSelection + 0.5))}
        glow={sigmaGlow}
      />
      <PillBadge
        label="π  SELECT order_id, total  (picks columns)"
        color={CYAN}
        fontSize={15}
        mono
        x={2.85}
        y={-2.65}
        opacity={easeOutCubic(seg(lt, tProjection, tProjection + 0.5))}
        glow={piGlow}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: INNER JOIN vs LEFT JOIN (⋈)                                        */
/* -------------------------------------------------------------------------- */

const Beat03Joins: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S04_B03.totalDuration;

  const tJoin = wordTime("S04_B03", "use JOIN") - 0.15;
  const tArcStart = wordTime("S04_B03", "Customers.id") - 0.12;
  const tArcEnd = wordEnd("S04_B03", "Orders.customer_id");
  const tInner = wordTime("S04_B03", "INNER JOIN") - 0.15;
  const tLeft = wordTime("S04_B03", "LEFT JOIN") - 0.15;
  const tNull = wordTime("S04_B03", "NULL") - 0.15;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const tblsIn = easeOutCubic(seg(lt, tJoin, tJoin + 0.55));
  const arcDraw = easeOutCubic(seg(lt, tArcStart, tArcEnd));
  const innerIn = easeOutCubic(seg(lt, tInner, tInner + 0.55));
  const leftJoinMode = lt >= tLeft;
  const leftRowIn = easeOutCubic(seg(lt, tLeft, tLeft + 0.55));
  const nullPulse = pulseFactor(seg(lt, tNull, tNull + 1.1));

  const cCols: readonly TableColumn[] = [
    { key: "id", label: "id", widthPx: 96, badge: "PK", align: "center" },
    { key: "name", label: "name", widthPx: 128 },
  ];
  const oCols: readonly TableColumn[] = [
    { key: "oid", label: "order_id", widthPx: 144, badge: "PK", align: "center" },
    { key: "cid", label: "customer_id", widthPx: 176, badge: "FK", align: "center" },
    { key: "total", label: "total", widthPx: 96, align: "right" },
  ];
  const resCols: readonly TableColumn[] = [
    { key: "name", label: "name", widthPx: 140 },
    { key: "oid", label: "order_id", widthPx: 135, align: "center" },
    { key: "total", label: "total", widthPx: 115, align: "right" },
  ];

  const cSpec = { x: -4.45, y: 0.75, columns: cCols, rowCount: 3, rowHeightPx: 46, scale: 0.96 };
  const oSpec = { x: -0.6, y: 0.75, columns: oCols, rowCount: 2, rowHeightPx: 46, scale: 0.96 };
  const order5001 = ORDER_BY_ID["5001"];
  const order5002 = ORDER_BY_ID["5002"];
  const alice = CUSTOMER_BY_ID["101"];
  const bob = CUSTOMER_BY_ID["102"];
  const carol = CUSTOMER_BY_ID["103"];

  const c0 = getTableRowAnchor(cSpec, 0, "right");
  const c1 = getTableRowAnchor(cSpec, 1, "right");
  const o0 = getTableRowAnchor(oSpec, 0, "left");
  const o1 = getTableRowAnchor(oSpec, 1, "left");

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Stitching Tables Back Together: JOIN (⋈)"
        subtitle="Match Customers.id = Orders.customer_id — INNER vs LEFT JOIN"
        accent={VIOLET}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Row matching arcs FIRST */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={arcDraw > 0.01 ? 1 : 0}>
          <path
            d={`M ${c0.x} ${c0.y} C ${c0.x + 70} ${c0.y}, ${o0.x - 70} ${o0.y}, ${o0.x} ${o0.y}`}
            fill="none"
            stroke={CYAN}
            strokeWidth={4}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - arcDraw}
          />
          <circle cx={c0.x} cy={c0.y} r={6} fill={AMBER} opacity={arcDraw > 0.02 ? 1 : 0} />
          <circle cx={o0.x} cy={o0.y} r={6} fill={CYAN} opacity={arcDraw > 0.82 ? 1 : 0} />

          <path
            d={`M ${c1.x} ${c1.y} C ${c1.x + 70} ${c1.y}, ${o1.x - 70} ${o1.y}, ${o1.x} ${o1.y}`}
            fill="none"
            stroke={VIOLET}
            strokeWidth={4}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - arcDraw}
          />
          <circle cx={c1.x} cy={c1.y} r={6} fill={AMBER} opacity={arcDraw > 0.02 ? 1 : 0} />
          <circle cx={o1.x} cy={o1.y} r={6} fill={VIOLET} opacity={arcDraw > 0.82 ? 1 : 0} />
        </g>
      </svg>

      <DataTable
        title="Customers"
        accent={AMBER}
        columns={cCols}
        rows={CUSTOMERS.map((c) => ({
          id: c.id,
          cells: { id: c.id, name: c.name },
          ...(c.id === "103"
            ? {
                highlightColor: leftJoinMode ? GREEN : undefined,
                dimmed: !leftJoinMode && innerIn > 0.5,
              }
            : {}),
        }))}
        x={cSpec.x}
        y={cSpec.y}
        scale={cSpec.scale}
        rowHeightPx={cSpec.rowHeightPx}
        opacity={tblsIn}
      />

      <DataTable
        title="Orders"
        accent={VIOLET}
        columns={oCols}
        rows={[
          { id: order5001.order_id, cells: { oid: order5001.order_id, cid: order5001.customer_id, total: order5001.totalLabel } },
          { id: order5002.order_id, cells: { oid: order5002.order_id, cid: order5002.customer_id, total: order5002.totalLabel } },
        ]}
        x={oSpec.x}
        y={oSpec.y}
        scale={oSpec.scale}
        rowHeightPx={oSpec.rowHeightPx}
        opacity={tblsIn}
      />

      <DataTable
        title={leftJoinMode ? "LEFT JOIN" : "INNER JOIN"}
        subtitle={leftJoinMode ? "Keeps Carol!" : "Matched only"}
        accent={leftJoinMode ? GREEN : CYAN}
        columns={resCols}
        rows={[
          { id: "r1", cells: { name: alice.name, oid: order5001.order_id, total: order5001.totalLabel } },
          { id: "r2", cells: { name: bob.name, oid: order5002.order_id, total: order5002.totalLabel } },
          {
            id: "r3",
            cells: { name: carol.name, oid: "NULL", total: "NULL" },
            opacity: leftRowIn,
            highlightColor: GREEN,
            cellOverrides: {
              oid: {
                color: AMBER,
                bg: nullPulse > 0.05 ? withAlpha(AMBER, 0.14 + 0.24 * nullPulse) : undefined,
                bold: true,
              },
              total: {
                color: AMBER,
                bg: nullPulse > 0.05 ? withAlpha(AMBER, 0.14 + 0.24 * nullPulse) : undefined,
                bold: true,
              },
            },
          },
        ]}
        x={3.8}
        y={0.65}
        scale={1.0}
        rowHeightPx={46}
        opacity={innerIn}
      />

      <PillBadge
        label={leftJoinMode ? "LEFT JOIN preserves unmatched customers with NULL" : "INNER JOIN returns only rows with matching keys"}
        color={leftJoinMode ? GREEN : CYAN}
        fontSize={16}
        x={0}
        y={-2.1}
        opacity={innerIn}
        glow={leftJoinMode ? Math.max(0.45, nullPulse * 0.9) : 0}
      />
      <PositionedText x={0} y={-2.75} fontSize={14} color={MUTED} mono opacity={innerIn}>
        SELECT name, order_id, total FROM Customers {leftJoinMode ? "LEFT" : "INNER"} JOIN Orders ON Customers.id = Orders.customer_id
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Declarative SQL (IBM 1974) + Cost-Based Query Optimizer            */
/* -------------------------------------------------------------------------- */

const Beat04SqlOptimizer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S04_B04.totalDuration;

  const t1974 = wordTime("S04_B04", "1974");
  const tSql = wordTime("S04_B04", "SQL") - 0.1;
  const tSequelEnd = wordEnd("S04_B04", "SEQUEL") + 0.35;
  const tDeclarative = wordTime("S04_B04", "declarative") - 0.12;
  const tWantEnd = wordEnd("S04_B04", "what result you want") + 0.35;
  const tOptimizer = wordTime("S04_B04", "cost-based query optimizer") - 0.15;
  const tPlan = wordTime("S04_B04", "execution plan") - 0.15;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const sqlIn = easeOutCubic(seg(lt, t1974, t1974 + 0.65));
  const planIn = easeOutCubic(seg(lt, tOptimizer, tOptimizer + 0.65));
  const pulse = pulseFactor(seg(lt, tPlan, tPlan + 1.3));

  const sqlActiveLines =
    lt >= tDeclarative && lt < tWantEnd
      ? [1, 2, 3, 4, 5]
      : lt >= tSql && lt < tSequelEnd
        ? [0]
        : undefined;

  const queryLines = [
    "-- IBM SEQUEL (1974) → SQL",
    "SELECT c.name, o.total",
    "FROM Customers c",
    "JOIN Orders o",
    "  ON c.id = o.customer_id",
    "WHERE o.total > 50;",
  ];

  const planNodes = [
    { x: 400, y: 78, w: 296, label: "Project (name, total)", color: CYAN },
    { x: 400, y: 185, w: 530, label: "Hash Join (Customers.id = Orders.customer_id)", color: VIOLET },
    { x: 196, y: 300, w: 260, label: "Seq Scan Customers", color: AMBER },
    { x: 564, y: 300, w: 364, label: "Index Scan Orders (total > 50)", color: GREEN },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="Declarative SQL & the Query Optimizer"
        subtitle="Say WHAT you want — let the engine choose HOW to fetch it"
        accent={GREEN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      <SqlCodeBlock
        title="DECLARATIVE QUERY"
        lines={queryLines}
        x={-3.15}
        y={-0.1}
        width={5.6}
        accent={CYAN}
        fontSize={21}
        opacity={sqlIn}
        offsetX={lerp(-26, 0, sqlIn)}
        activeLines={sqlActiveLines}
      />

      {/* Arrow SQL -> Optimizer Plan */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={planIn}>
          <line x1={mx(-0.15)} y1={my(-0.1)} x2={mx(0.5)} y2={my(-0.1)} stroke={GREEN} strokeWidth={5} />
          <polygon points={`${mx(0.68)},${my(-0.1)} ${mx(0.45)},${my(0.05)} ${mx(0.45)},${my(-0.25)}`} fill={GREEN} />
        </g>
      </svg>

      {/* Optimizer Execution Plan Card */}
      <CardBox
        x={3.65}
        y={-0.1}
        width={5.75}
        height={3.65}
        borderColor={GREEN}
        borderWidth={2.8}
        opacity={planIn}
        offsetX={lerp(26, 0, planIn)}
        glow={pulse * 0.65}
      >
        <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 18, boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: mfs(14), fontWeight: 700, color: GREEN, letterSpacing: "0.06em" }}>
            COST-BASED QUERY PLAN
          </div>
          <svg width={760} height={370} viewBox="0 0 800 370" style={{ marginTop: 10 }}>
            {/* Plan edges FIRST */}
            <line x1={400} y1={104} x2={400} y2={159} stroke={BORDER} strokeWidth={3.5} />
            <line x1={400} y1={211} x2={196} y2={274} stroke={BORDER} strokeWidth={3.5} />
            <line x1={400} y1={211} x2={564} y2={274} stroke={BORDER} strokeWidth={3.5} />
            {planNodes.map((n) => (
              <g key={n.label}>
                <rect x={n.x - n.w / 2} y={n.y - 26} width={n.w} height={52} rx={12} fill={SURFACE_HI} stroke={n.color} strokeWidth={2.6} />
                <text x={n.x} y={n.y + 6} textAnchor="middle" fill={TEXT} fontFamily={FONT_MONO} fontSize={16} fontWeight={700}>
                  {n.label}
                </text>
              </g>
            ))}
            <text x={400} y={352} textAnchor="middle" fill={MUTED} fontFamily={FONT_SANS} fontSize={15}>
              Automatically picks indexes, join order &amp; memory strategy
            </text>
          </svg>
        </div>
      </CardBox>

      <PillBadge
        label="Chamberlin & Boyce (IBM, 1974)  ·  You write intent, the engine writes the loops"
        color={AMBER}
        fontSize={15}
        x={0}
        y={-2.6}
        opacity={easeOutCubic(seg(lt, tPlan, tPlan + 0.55))}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 04 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene04AlgebraSql: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S04_B01.localStartFrame} durationInFrames={BEATS.S04_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S04_B01.audioSrc)} />
      <Beat01AlgebraPipeline />
    </Sequence>
    <Sequence from={BEATS.S04_B02.localStartFrame} durationInFrames={BEATS.S04_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S04_B02.audioSrc)} />
      <Beat02SelectProject />
    </Sequence>
    <Sequence from={BEATS.S04_B03.localStartFrame} durationInFrames={BEATS.S04_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S04_B03.audioSrc)} />
      <Beat03Joins />
    </Sequence>
    <Sequence from={BEATS.S04_B04.localStartFrame} durationInFrames={BEATS.S04_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S04_B04.audioSrc)} />
      <Beat04SqlOptimizer />
    </Sequence>
  </SceneBackdrop>
);
