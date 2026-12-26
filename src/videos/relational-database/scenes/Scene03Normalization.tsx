import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutCubic, lerp, seg } from "../../../shared/easing";
import {
  AMBER,
  CYAN,
  FONT_MONO,
  GREEN,
  MUTED,
  RED,
  TEXT,
  VIOLET,
  withAlpha,
} from "../config";
import { BEATS } from "../manifest";
import { wordEnd, wordTime } from "../wordTimings";
import {
  BOOK_BY_ID,
  BOOK_ROWS,
  CUSTOMER_BY_ID,
  ORDERS,
  ORDER_ITEMS,
} from "../bookstoreData";
import {
  DataTable,
  getTableEdgeAnchor,
  type TableColumn,
  type TableRowSpec,
} from "../components/DataTable";
import {
  PillBadge,
  PositionedText,
  SceneBackdrop,
  SectionHeader,
  pulseFactor,
} from "../components/UiPrimitives";

const FLAT_COLS: readonly TableColumn[] = [
  { key: "oid", label: "order_id", widthPx: 115, align: "center" },
  { key: "cust", label: "customer", widthPx: 120 },
  { key: "email", label: "customer_email", widthPx: 235 },
  { key: "city", label: "city", widthPx: 110 },
  { key: "book", label: "book_title", widthPx: 165 },
  { key: "price", label: "price", widthPx: 95, align: "right" },
];

/* -------------------------------------------------------------------------- */
/* Beat 1: Three Flat-Table Anomalies                                         */
/* -------------------------------------------------------------------------- */

const Beat01Anomalies: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S03_B01.totalDuration;

  const tOpenCue = wordTime("S03_B01", "multiple tables") - 0.14;
  const tTbl = wordTime("S03_B01", "one flat spreadsheet") - 0.14;
  const tFlatName = wordTime("S03_B01", "FlatOrders") - 0.12;
  const tUpdate = wordTime("S03_B01", "Update Alice's email") - 0.14;
  const tInsert = wordTime("S03_B01", "new book") - 0.14;
  const tDelete = wordTime("S03_B01", "Delete the only order") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const openCueFadeOut = 1 - seg(lt, tTbl - 0.45, tTbl - 0.05);
  const openCueIn = easeOutCubic(seg(lt, tOpenCue, tOpenCue + 0.5)) * openCueFadeOut;
  const tblIn = easeOutCubic(seg(lt, tTbl, tTbl + 0.55));
  const tblPulse = pulseFactor(seg(lt, tFlatName, tFlatName + 1.0));

  const updatePhase = lt >= tUpdate && lt < tInsert;
  const insertPhase = lt >= tInsert && lt < tDelete;
  const deletePhase = lt >= tDelete;
  const afterEmailUpdate = lt >= tUpdate;

  const updateIn = easeOutCubic(seg(lt, tUpdate, tUpdate + 0.55));
  const insertIn = easeOutCubic(seg(lt, tInsert, tInsert + 0.5));
  const insertRowIn = easeOutCubic(seg(lt, tInsert, tInsert + 0.45));
  const deleteIn = easeOutCubic(seg(lt, tDelete, tDelete + 0.55));

  const alice = CUSTOMER_BY_ID["101"];
  const dune = BOOK_BY_ID["B1"];
  const n1984 = BOOK_BY_ID["B2"];
  const foundation = BOOK_BY_ID["B3"];

  const rows: TableRowSpec[] = [
    {
      id: "r1",
      cells: {
        oid: "5001",
        cust: alice.name,
        email: afterEmailUpdate ? "alice@new.com" : alice.email,
        city: alice.city,
        book: dune.title,
        price: dune.priceLabel,
      },
      cellOverrides: afterEmailUpdate
        ? {
            email: {
              text: "alice@new.com",
              color: GREEN,
              bg: updatePhase ? withAlpha(GREEN, 0.2) : withAlpha(GREEN, 0.1),
              bold: true,
            },
          }
        : undefined,
    },
    {
      id: "r2",
      cells: {
        oid: "5001",
        cust: alice.name,
        email: alice.email,
        city: alice.city,
        book: n1984.title,
        price: n1984.priceLabel,
      },
      cellOverrides: updatePhase
        ? { email: { color: RED, bg: withAlpha(RED, 0.24), bold: true } }
        : undefined,
    },
    {
      id: "r3",
      cells: {
        oid: "5003",
        cust: alice.name,
        email: alice.email,
        city: alice.city,
        book: foundation.title,
        price: foundation.priceLabel,
      },
      highlightColor: deletePhase ? RED : undefined,
      strikethrough: deletePhase,
      cellOverrides: updatePhase
        ? { email: { color: RED, bg: withAlpha(RED, 0.24), bold: true } }
        : deletePhase
          ? { book: { color: RED, bg: withAlpha(RED, 0.24), bold: true } }
          : undefined,
    },
  ];

  if (insertPhase) {
    rows.push({
      id: "r4",
      cells: { oid: "NULL", cust: "NULL", email: "NULL", city: "NULL", book: "Neuromancer", price: "$24" },
      opacity: 0.92 * insertRowIn,
      highlightColor: AMBER,
      cellOverrides: {
        oid: { color: RED, bg: withAlpha(RED, 0.2), bold: true },
      },
    });
  }

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="The Flat Spreadsheet Disaster"
        subtitle="Duplication breeds three classic data anomalies"
        accent={RED}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {openCueIn > 0.01 ? (
        <PillBadge
          label="4 Tables   vs   1 Flat Spreadsheet"
          color={AMBER}
          fontSize={19}
          mono
          x={0}
          y={0.35}
          opacity={openCueIn}
          offsetY={lerp(14, 0, openCueIn)}
        />
      ) : null}

      <DataTable
        title="FlatOrders"
        subtitle={afterEmailUpdate && !updatePhase ? "Unnormalized · After update" : "Unnormalized"}
        accent={RED}
        columns={FLAT_COLS}
        rows={rows}
        x={0}
        y={0.55}
        scale={1.16}
        rowHeightPx={50}
        opacity={tblIn}
        offsetY={insertPhase ? 29 : 0}
        glow={tblPulse * 0.6}
        footerNote={insertPhase ? "✕ Insert blocked: NULL order_id" : undefined}
      />

      {/* Anomaly explanation pills */}
      <PillBadge
        label="1. UPDATE ANOMALY — contradicting emails"
        color={RED}
        fontSize={14}
        x={-3.95}
        y={-2.25}
        opacity={updateIn}
        scale={1 + (updatePhase ? 0.05 : 0)}
        glow={updatePhase ? 0.7 : 0}
      />
      <PillBadge
        label="2. INSERT ANOMALY — no book without order"
        color={AMBER}
        fontSize={14}
        x={0}
        y={-2.25}
        opacity={insertIn}
        scale={1 + (insertPhase ? 0.05 : 0)}
        glow={insertPhase ? 0.7 : 0}
      />
      <PillBadge
        label="3. DELETE ANOMALY — book info vanishes"
        color={VIOLET}
        fontSize={14}
        x={3.95}
        y={-2.25}
        opacity={deleteIn}
        scale={1 + (deletePhase ? 0.05 : 0)}
        glow={deletePhase ? 0.7 : 0}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: 1NF — Atomic Values Only                                           */
/* -------------------------------------------------------------------------- */

const Beat02FirstNF: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S03_B02.totalDuration;

  const tNorm = wordTime("S03_B02", "Normalization");
  const tCure = wordTime("S03_B02", "step-by-step cure") - 0.12;
  const tCureEnd = wordEnd("S03_B02", "step-by-step cure") + 0.5;
  const tBad = wordTime("S03_B02", "First Normal Form") - 0.14;
  const tList = wordTime("S03_B02", "comma-separated lists") - 0.12;
  const tDuneEnd = wordEnd("S03_B02", "Dune, 1984") + 0.55;
  const tGood = wordTime("S03_B02", "separate rows") - 0.16;
  const tPill = wordTime("S03_B02", "clean, searchable") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const roadFadeOut = 1 - seg(lt, tBad - 0.5, tBad - 0.05);
  const roadIn = easeOutCubic(seg(lt, tNorm, tNorm + 0.5)) * roadFadeOut;
  const roadPulse = pulseFactor(seg(lt, tCure, tCureEnd));
  const badIn = easeOutCubic(seg(lt, tBad, tBad + 0.6));
  const listHi = lt >= tList;
  const listPulse = pulseFactor(seg(lt, wordTime("S03_B02", "Dune, 1984") - 0.1, tDuneEnd));
  const goodIn = easeOutCubic(seg(lt, tGood, tGood + 0.65));
  const pillIn = easeOutCubic(seg(lt, tPill, tPill + 0.6));

  const badCols: readonly TableColumn[] = [
    { key: "oid", label: "order_id", widthPx: 120, align: "center" },
    { key: "cust", label: "customer", widthPx: 130 },
    { key: "books", label: "books (list!)", widthPx: 255 },
  ];

  const goodCols: readonly TableColumn[] = [
    { key: "oid", label: "order_id", widthPx: 148, badge: "PK", align: "center" },
    { key: "bid", label: "book_id", widthPx: 140, badge: "PK", align: "center" },
    { key: "book", label: "book_title", widthPx: 155 },
    { key: "price", label: "price", widthPx: 95, align: "right" },
  ];

  const badSpec = { x: -3.55, y: 0.15, columns: badCols, rowCount: 2, rowHeightPx: 56, scale: 1.0 };
  const goodSpec = { x: 3.45, y: 0.15, columns: goodCols, rowCount: 3, rowHeightPx: 54, scale: 1.0 };
  const badR = getTableEdgeAnchor(badSpec, "right");
  const goodL = getTableEdgeAnchor(goodSpec, "left");
  const arrowMidY = (badR.y + goodL.y) / 2;
  const arrowStartX = badR.x + 56;
  const arrowEndX = goodL.x - 56;
  const arrowHeadBase = arrowEndX - 28;

  const dune = BOOK_BY_ID["B1"];
  const n1984 = BOOK_BY_ID["B2"];
  const foundation = BOOK_BY_ID["B3"];
  const alice = CUSTOMER_BY_ID["101"];
  const bob = CUSTOMER_BY_ID["102"];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="1NF · First Normal Form"
        subtitle="One atomic value per cell — eliminate repeating lists"
        accent={AMBER}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {roadIn > 0.01 ? (
        <PillBadge
          label="1NF   →   2NF   →   3NF"
          color={AMBER}
          fontSize={20}
          mono
          x={0}
          y={0.25}
          opacity={roadIn}
          scale={1 + roadPulse * 0.04}
          glow={roadPulse * 0.65}
        />
      ) : null}

      {/* Arrow centered mathematically between OrdersRaw right edge and Orders_1NF left edge */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={goodIn}>
          <line x1={arrowStartX} y1={arrowMidY} x2={arrowHeadBase} y2={arrowMidY} stroke={GREEN} strokeWidth={5} />
          <polygon
            points={`${arrowEndX},${arrowMidY} ${arrowHeadBase},${arrowMidY - 16} ${arrowHeadBase},${arrowMidY + 16}`}
            fill={GREEN}
          />
          <text
            x={(arrowStartX + arrowEndX) / 2}
            y={arrowMidY - 24}
            textAnchor="middle"
            fill={GREEN}
            fontFamily={FONT_MONO}
            fontSize={14}
            fontWeight={700}
          >
            split rows
          </text>
        </g>
      </svg>

      <DataTable
        title="OrdersRaw"
        subtitle="✕ Violates 1NF"
        accent={RED}
        columns={badCols}
        rows={[
          {
            id: "b1",
            cells: { oid: "5001", cust: alice.name, books: `${dune.title}, ${n1984.title}` },
            highlightColor: listHi ? RED : undefined,
            cellOverrides: listHi
              ? { books: { color: RED, bg: withAlpha(RED, 0.2 + listPulse * 0.12), bold: true } }
              : undefined,
          },
          { id: "b2", cells: { oid: "5002", cust: bob.name, books: foundation.title } },
        ]}
        x={badSpec.x}
        y={badSpec.y}
        scale={badSpec.scale}
        rowHeightPx={badSpec.rowHeightPx}
        opacity={badIn}
        offsetY={lerp(20, 0, badIn)}
        glow={listPulse * 0.5}
      />

      <DataTable
        title="Orders_1NF"
        subtitle="✓ Atomic Cells"
        accent={GREEN}
        columns={goodCols}
        rows={[
          { id: "g1", cells: { oid: "5001", bid: dune.id, book: dune.title, price: dune.priceLabel }, highlightColor: GREEN },
          { id: "g2", cells: { oid: "5001", bid: n1984.id, book: n1984.title, price: n1984.priceLabel }, highlightColor: GREEN },
          { id: "g3", cells: { oid: "5002", bid: foundation.id, book: foundation.title, price: foundation.priceLabel } },
        ]}
        x={goodSpec.x}
        y={goodSpec.y}
        scale={goodSpec.scale}
        rowHeightPx={goodSpec.rowHeightPx}
        opacity={goodIn}
        offsetY={lerp(20, 0, goodIn)}
        footerNote="customer → moved to Orders table"
      />

      <PillBadge
        label="Every cell is now searchable, indexable, and unambiguous"
        color={GREEN}
        fontSize={16}
        x={0}
        y={-2.35}
        opacity={pillIn}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 3: 2NF — Remove Partial Key Dependencies                              */
/* -------------------------------------------------------------------------- */

const Beat03SecondNF: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S03_B03.totalDuration;

  const tRaw = wordTime("S03_B03", "composite keys") - 0.16;
  const tPkHi = wordTime("S03_B03", "order_id") - 0.12;
  const tDep = wordTime("S03_B03", "depend only on book_id") - 0.14;
  const tDepEnd = wordEnd("S03_B03", "depend only on book_id") + 0.6;
  const tSplit = wordTime("S03_B03", "Pulling Books") - 0.16;
  const tBottom = wordTime("S03_B03", "eliminates repeating titles") - 0.14;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));
  const rawIn = easeOutCubic(seg(lt, tRaw, tRaw + 0.6));
  const pkHi = lt >= tPkHi && lt < tDep;
  const depIn = easeOutCubic(seg(lt, tDep, tDep + 0.55));
  const depPulse = pulseFactor(seg(lt, tDep, tDepEnd));
  const partialHi = lt >= tDep && lt < tSplit + 0.18;
  const rawFadeOut = 1 - seg(lt, tSplit - 0.18, tSplit + 0.18);
  const splitIn = easeOutCubic(seg(lt, tSplit, tSplit + 0.65));
  const bottomIn = easeOutCubic(seg(lt, tBottom, tBottom + 0.6));

  const combinedCols: readonly TableColumn[] = [
    { key: "oid", label: "order_id", widthPx: 148, badge: "PK", align: "center" },
    { key: "bid", label: "book_id", widthPx: 142, badge: "PK", align: "center" },
    { key: "qty", label: "qty", widthPx: 86, align: "center" },
    { key: "title", label: "title", widthPx: 175 },
    { key: "price", label: "price", widthPx: 105, align: "right" },
  ];

  const itemCols: readonly TableColumn[] = [
    { key: "oid", label: "order_id", widthPx: 148, badge: "PK", align: "center" },
    { key: "bid", label: "book_id", widthPx: 142, badge: "PK", align: "center" },
    { key: "qty", label: "qty", widthPx: 86, align: "center" },
  ];

  const bookCols: readonly TableColumn[] = [
    { key: "bid", label: "book_id", widthPx: 142, badge: "PK", align: "center" },
    { key: "title", label: "title", widthPx: 180 },
    { key: "price", label: "price", widthPx: 100, align: "right" },
  ];

  // Canonical first 4 order items (shows B1 Dune repeating on 5001 and 5003!)
  const demoItems = ORDER_ITEMS.slice(0, 4);

  const itemSpec = { x: -3.05, y: -0.35, columns: itemCols, rowCount: demoItems.length, rowHeightPx: 46, scale: 1.06 };
  const bookSpec = { x: 3.22, y: -0.35, columns: bookCols, rowCount: BOOK_ROWS.length, rowHeightPx: 46, scale: 1.06 };
  const iR = getTableEdgeAnchor(itemSpec, "right");
  const bL = getTableEdgeAnchor(bookSpec, "left");
  const linkMidX = (iR.x + bL.x) / 2;
  const linkY = (iR.y + bL.y) / 2;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="2NF · Second Normal Form"
        subtitle="Remove partial dependencies on a composite key (order_id, book_id)"
        accent={CYAN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Dependency callout pill */}
      <PillBadge
        label="(order_id, book_id)  →  title, price  depends ONLY on book_id !"
        color={AMBER}
        fontSize={16}
        mono
        x={0}
        y={1.75}
        opacity={depIn}
        scale={1 + depPulse * 0.04}
        glow={depPulse * 0.7}
      />

      {/* Connecting book_id FK line between split tables */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={splitIn}>
          <line x1={iR.x + 8} y1={linkY} x2={bL.x - 16} y2={linkY} stroke={GREEN} strokeWidth={4} strokeDasharray="8 6" />
          <circle cx={iR.x + 8} cy={linkY} r={5.5} fill={CYAN} />
          <polygon points={`${bL.x - 4},${linkY} ${bL.x - 20},${linkY - 9} ${bL.x - 20},${linkY + 9}`} fill={GREEN} />
          <rect
            x={linkMidX - 88}
            y={linkY - 40}
            width={176}
            height={28}
            rx={14}
            fill={withAlpha(GREEN, 0.14)}
            stroke={withAlpha(GREEN, 0.7)}
            strokeWidth={1.6}
          />
          <text
            x={linkMidX}
            y={linkY - 21}
            textAnchor="middle"
            fill={GREEN}
            fontFamily={FONT_MONO}
            fontSize={13}
            fontWeight={700}
          >
            book_id FK (N : 1)
          </text>
        </g>
      </svg>

      {/* Unsplit 1NF composite table shown during opening narration before splitting */}
      {rawFadeOut > 0.01 ? (
        <DataTable
          title="OrderItems_1NF"
          subtitle="Partial dependency"
          accent={AMBER}
          columns={combinedCols}
          highlightedCols={pkHi ? { oid: CYAN, bid: CYAN } : undefined}
          rows={demoItems.map((item) => {
            const book = BOOK_BY_ID[item.book_id];
            const isRepeat = item.book_id === "B1";
            return {
              id: `${item.order_id}-${item.book_id}`,
              cells: {
                oid: item.order_id,
                bid: item.book_id,
                qty: String(item.qty),
                title: book.title,
                price: book.priceLabel,
              },
              highlightColor: partialHi && isRepeat ? RED : undefined,
              cellOverrides: partialHi
                ? {
                    bid: { color: AMBER, bg: withAlpha(AMBER, 0.2), bold: true },
                    title: { color: isRepeat ? RED : AMBER, bg: withAlpha(isRepeat ? RED : AMBER, 0.16), bold: isRepeat },
                    price: { color: isRepeat ? RED : AMBER, bg: withAlpha(isRepeat ? RED : AMBER, 0.16), bold: isRepeat },
                  }
                : undefined,
            };
          })}
          x={0}
          y={-0.35}
          scale={1.06}
          rowHeightPx={46}
          opacity={rawIn * rawFadeOut}
          offsetY={lerp(20, 0, rawIn)}
        />
      ) : null}

      {/* Two clean split tables centered symmetrically around x = 0 */}
      <DataTable
        title="OrderItems"
        subtitle="Composite PK"
        accent={CYAN}
        columns={itemCols}
        rows={demoItems.map((item) => ({
          id: `${item.order_id}-${item.book_id}`,
          cells: { oid: item.order_id, bid: item.book_id, qty: String(item.qty) },
        }))}
        x={itemSpec.x}
        y={itemSpec.y}
        scale={itemSpec.scale}
        rowHeightPx={itemSpec.rowHeightPx}
        opacity={splitIn}
        offsetX={lerp(120, 0, splitIn)}
      />

      <DataTable
        title="Books"
        subtitle="Stored ONCE per book"
        accent={GREEN}
        columns={bookCols}
        rows={BOOK_ROWS.map((b) => ({
          id: b.id,
          cells: { bid: b.cells.book_id, title: b.cells.title, price: b.cells.price },
        }))}
        x={bookSpec.x}
        y={bookSpec.y}
        scale={bookSpec.scale}
        rowHeightPx={bookSpec.rowHeightPx}
        opacity={splitIn}
        offsetX={lerp(-120, 0, splitIn)}
        glow={0.35}
      />

      <PositionedText x={0} y={-2.6} fontSize={17} color={TEXT} opacity={bottomIn}>
        Update Dune&apos;s price in <span style={{ color: GREEN, fontWeight: 700 }}>one single row</span> — never across thousands of orders
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: 3NF — Clean 4-Table Bookstore ER Schema                            */
/* -------------------------------------------------------------------------- */

const Beat04ThirdNF: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;
  const totalDur = BEATS.S03_B04.totalDuration;

  const tTrans = wordTime("S03_B04", "transitive dependencies") - 0.14;
  const tCity = wordTime("S03_B04", "customer_city") - 0.1;
  const tCityEnd = wordEnd("S03_B04", "customer_city") + 0.7;
  const tSplitHint = wordTime("S03_B04", "Split Customers") - 0.14;
  const tCust = wordTime("S03_B04", "Customers", 2) - 0.14;
  const tOrd = wordTime("S03_B04", "Orders", 2) - 0.14;
  const tItems = wordTime("S03_B04", "OrderItems") - 0.14;
  const tBooks = wordTime("S03_B04", "Books") - 0.14;
  const tOath = wordTime("S03_B04", "every non-key attribute") - 0.14;
  const tTheKey = wordTime("S03_B04", "the key") - 0.08;
  const tOathEnd = wordEnd("S03_B04", "so help me Codd") + 0.45;

  const fadeOut = 1 - seg(lt, totalDur - 0.42, totalDur);
  const hdrIn = easeOutCubic(seg(lt, 0, 0.6));

  const transIn = easeOutCubic(seg(lt, tTrans, tTrans + 0.55));
  const transFadeOut = 1 - seg(lt, tCust - 0.45, tCust - 0.05);
  const transOpacity = transIn * transFadeOut;
  const transPulse = pulseFactor(seg(lt, tCity, tCityEnd));
  const splitHintIn = easeOutCubic(seg(lt, tSplitHint, tSplitHint + 0.5)) * transFadeOut;

  const custIn = easeOutCubic(seg(lt, tCust, tCust + 0.5));
  const ordIn = easeOutCubic(seg(lt, tOrd, tOrd + 0.5));
  const itemsIn = easeOutCubic(seg(lt, tItems, tItems + 0.5));
  const booksIn = easeOutCubic(seg(lt, tBooks, tBooks + 0.5));

  const custPulse = pulseFactor(seg(lt, tCust, tCust + 1.0));
  const ordPulse = pulseFactor(seg(lt, tOrd, tOrd + 1.0));
  const itemsPulse = pulseFactor(seg(lt, tItems, tItems + 1.0));
  const booksPulse = pulseFactor(seg(lt, tBooks, tBooks + 1.0));

  const oathIn = easeOutCubic(seg(lt, tOath, tOath + 0.6));
  const oathSubIn = easeOutCubic(seg(lt, tTheKey, tTheKey + 0.55));
  const oathGlow = pulseFactor(seg(lt, tTheKey, tOathEnd));

  const custSpec = {
    x: -4.2,
    y: 0.95,
    columns: [
      { key: "id", label: "id", widthPx: 100, badge: "PK" as const, align: "center" as const },
      { key: "name", label: "name", widthPx: 115 },
      { key: "city", label: "city", widthPx: 115 },
    ],
    rowCount: 2,
    rowHeightPx: 42,
    scale: 0.94,
  };
  const ordSpec = {
    x: -0.1,
    y: 0.95,
    columns: [
      { key: "order_id", label: "order_id", widthPx: 148, badge: "PK" as const, align: "center" as const },
      { key: "customer_id", label: "customer_id", widthPx: 168, badge: "FK" as const, align: "center" as const },
      { key: "total", label: "total", widthPx: 96, align: "right" as const },
    ],
    rowCount: 2,
    rowHeightPx: 42,
    scale: 0.94,
  };
  const itemsSpec = {
    x: -0.1,
    y: -1.05,
    columns: [
      { key: "order_id", label: "order_id", widthPx: 164, badge: "PK/FK" as const, align: "center" as const },
      { key: "book_id", label: "book_id", widthPx: 154, badge: "PK/FK" as const, align: "center" as const },
      { key: "qty", label: "qty", widthPx: 82, align: "center" as const },
    ],
    rowCount: 2,
    rowHeightPx: 42,
    scale: 0.94,
  };
  const bookSpec = {
    x: 4.2,
    y: -1.05,
    columns: [
      { key: "book_id", label: "book_id", widthPx: 142, badge: "PK" as const, align: "center" as const },
      { key: "title", label: "title", widthPx: 135 },
      { key: "price", label: "price", widthPx: 90, align: "right" as const },
    ],
    rowCount: 2,
    rowHeightPx: 42,
    scale: 0.94,
  };

  const cR = getTableEdgeAnchor(custSpec, "right");
  const oL = getTableEdgeAnchor(ordSpec, "left");
  const oB = getTableEdgeAnchor(ordSpec, "bottom");
  const iT = getTableEdgeAnchor(itemsSpec, "top");
  const iR = getTableEdgeAnchor(itemsSpec, "right");
  const bL = getTableEdgeAnchor(bookSpec, "left");

  const alice = CUSTOMER_BY_ID["101"];
  const bob = CUSTOMER_BY_ID["102"];
  const ordRows = ORDERS.slice(0, 2);
  const itemRows = ORDER_ITEMS.slice(0, 2);
  const bookRows = BOOK_ROWS.slice(0, 2);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
      <SectionHeader
        title="3NF · Our Clean Bookstore Schema"
        subtitle="Eliminate transitive dependencies: order_id → customer_id → city"
        accent={GREEN}
        opacity={hdrIn}
        offsetY={lerp(-20, 0, hdrIn)}
      />

      {/* Transitive dependency callout shown before 4-table ER reveals */}
      {transOpacity > 0.01 ? (
        <>
          <PillBadge
            label="order_id  →  customer_id  →  customer_city   (transitive dependency!)"
            color={AMBER}
            fontSize={17}
            mono
            x={0}
            y={0.25}
            opacity={transOpacity}
            scale={1 + transPulse * 0.04}
            glow={transPulse * 0.75}
          />
          <PositionedText
            x={0}
            y={-0.65}
            fontSize={16}
            color={GREEN}
            opacity={splitHintIn}
            offsetY={lerp(12, 0, splitHintIn)}
          >
            Split <span style={{ fontWeight: 700 }}>Customers</span> out → four crisp 3NF tables
          </PositionedText>
        </>
      ) : null}

      {/* ER Relationship lines FIRST — draw as each target table arrives */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={ordIn}>
          <line x1={cR.x} y1={cR.y} x2={oL.x} y2={oL.y} stroke={VIOLET} strokeWidth={4} />
          <text x={(cR.x + oL.x) / 2} y={cR.y - 12} textAnchor="middle" fill={VIOLET} fontFamily={FONT_MONO} fontSize={15} fontWeight={700}>
            1 : N
          </text>
        </g>
        <g opacity={itemsIn}>
          <line x1={oB.x} y1={oB.y} x2={iT.x} y2={iT.y} stroke={CYAN} strokeWidth={4} />
          <text x={oB.x + 28} y={(oB.y + iT.y) / 2 + 5} fill={CYAN} fontFamily={FONT_MONO} fontSize={15} fontWeight={700}>
            1 : N
          </text>
        </g>
        <g opacity={booksIn}>
          <line x1={iR.x} y1={iR.y} x2={bL.x} y2={bL.y} stroke={GREEN} strokeWidth={4} />
          <text x={(iR.x + bL.x) / 2} y={iR.y - 12} textAnchor="middle" fill={GREEN} fontFamily={FONT_MONO} fontSize={15} fontWeight={700}>
            N : 1
          </text>
        </g>
      </svg>

      <DataTable
        title="Customers"
        accent={AMBER}
        columns={custSpec.columns}
        rows={[
          { id: alice.id, cells: { id: alice.id, name: alice.name, city: alice.city } },
          { id: bob.id, cells: { id: bob.id, name: bob.name, city: bob.city } },
        ]}
        x={custSpec.x}
        y={custSpec.y}
        scale={custSpec.scale}
        rowHeightPx={custSpec.rowHeightPx}
        opacity={custIn}
        glow={custPulse * 0.65}
      />
      <DataTable
        title="Orders"
        accent={VIOLET}
        columns={ordSpec.columns}
        rows={ordRows.map((o) => ({
          id: o.order_id,
          cells: { order_id: o.order_id, customer_id: o.customer_id, total: o.totalLabel },
        }))}
        x={ordSpec.x}
        y={ordSpec.y}
        scale={ordSpec.scale}
        rowHeightPx={ordSpec.rowHeightPx}
        opacity={ordIn}
        glow={ordPulse * 0.65}
      />
      <DataTable
        title="OrderItems"
        accent={CYAN}
        columns={itemsSpec.columns}
        rows={itemRows.map((item) => ({
          id: `${item.order_id}-${item.book_id}`,
          cells: { order_id: item.order_id, book_id: item.book_id, qty: String(item.qty) },
        }))}
        x={itemsSpec.x}
        y={itemsSpec.y}
        scale={itemsSpec.scale}
        rowHeightPx={itemsSpec.rowHeightPx}
        opacity={itemsIn}
        glow={itemsPulse * 0.65}
      />
      <DataTable
        title="Books"
        accent={GREEN}
        columns={bookSpec.columns}
        rows={bookRows}
        x={bookSpec.x}
        y={bookSpec.y}
        scale={bookSpec.scale}
        rowHeightPx={bookSpec.rowHeightPx}
        opacity={booksIn}
        glow={booksPulse * 0.65}
      />

      <PillBadge
        label="“The key, the whole key, and nothing but the key — so help me Codd.”"
        color={GREEN}
        fontSize={16}
        x={0}
        y={-2.85}
        opacity={oathIn}
        offsetY={lerp(16, 0, oathIn)}
        glow={0.25 + oathGlow * 0.65}
      />
      <PositionedText x={0} y={-2.18} fontSize={13} color={MUTED} opacity={oathSubIn} mono>
        3NF · ZERO REDUNDANCY · ZERO ANOMALIES
      </PositionedText>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 03 Export                                                            */
/* -------------------------------------------------------------------------- */

export const Scene03Normalization: React.FC = () => (
  <SceneBackdrop>
    <Sequence from={BEATS.S03_B01.localStartFrame} durationInFrames={BEATS.S03_B01.totalFrames}>
      <Audio src={staticFile(BEATS.S03_B01.audioSrc)} />
      <Beat01Anomalies />
    </Sequence>
    <Sequence from={BEATS.S03_B02.localStartFrame} durationInFrames={BEATS.S03_B02.totalFrames}>
      <Audio src={staticFile(BEATS.S03_B02.audioSrc)} />
      <Beat02FirstNF />
    </Sequence>
    <Sequence from={BEATS.S03_B03.localStartFrame} durationInFrames={BEATS.S03_B03.totalFrames}>
      <Audio src={staticFile(BEATS.S03_B03.audioSrc)} />
      <Beat03SecondNF />
    </Sequence>
    <Sequence from={BEATS.S03_B04.localStartFrame} durationInFrames={BEATS.S03_B04.totalFrames}>
      <Audio src={staticFile(BEATS.S03_B04.audioSrc)} />
      <Beat04ThirdNF />
    </Sequence>
  </SceneBackdrop>
);
