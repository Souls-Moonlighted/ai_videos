import React from "react";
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
  withAlpha,
} from "../config";

export interface TransactionFlowProps {
  aliceBalance: string;
  bobBalance: string;
  status: "idle" | "debit" | "crash" | "rollback" | "commit" | "wal";
  opacity?: number;
  walEntries?: readonly string[];
  activeStepLabel?: string;
  aliceSubLabel?: string;
  bobSubLabel?: string;
  mvccBadge?: string;
}

export const TransactionFlow: React.FC<TransactionFlowProps> = ({
  aliceBalance,
  bobBalance,
  status,
  opacity = 1,
  walEntries = [],
  activeStepLabel,
  aliceSubLabel,
  bobSubLabel,
  mvccBadge,
}) => {
  const statusColor =
    status === "crash"
      ? RED
      : status === "rollback"
        ? AMBER
        : status === "commit" || status === "wal"
          ? GREEN
          : CYAN;

  const aliceColor =
    status === "debit" || status === "crash"
      ? RED
      : status === "rollback"
        ? AMBER
        : status === "commit" || status === "wal"
          ? GREEN
          : TEXT;

  const bobColor =
    status === "commit" || status === "wal"
      ? GREEN
      : status === "crash"
        ? MUTED
        : TEXT;

  return (
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 525,
        width: 1460,
        height: 440,
        transform: "translate(-50%, -50%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity,
      }}
    >
      {/* Alice Account */}
      <div
        style={{
          width: 340,
          height: 220,
          borderRadius: 20,
          backgroundColor: SURFACE,
          border: `3px solid ${status === "crash" ? RED : status === "commit" || status === "wal" ? GREEN : CYAN}`,
          boxShadow: `0 0 26px ${withAlpha(status === "crash" ? RED : CYAN, 0.24)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: MUTED, fontWeight: 700 }}>
          ACCOUNT · ALICE
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 54, fontWeight: 800, color: aliceColor }}>
          {aliceBalance}
        </div>
        {aliceSubLabel !== undefined ? (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 17,
              fontWeight: 700,
              color:
                status === "debit" || status === "crash"
                  ? RED
                  : status === "rollback"
                    ? AMBER
                    : status === "commit" || status === "wal"
                      ? GREEN
                      : MUTED,
            }}
          >
            {aliceSubLabel}
          </div>
        ) : status === "debit" || status === "crash" ? (
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: RED }}>
            −$50.00 pending
          </div>
        ) : status === "rollback" ? (
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: AMBER }}>
            ↺ restored
          </div>
        ) : status === "commit" || status === "wal" ? (
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: GREEN }}>
            ✓ −$50.00 committed
          </div>
        ) : (
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: MUTED }}>CHECK (balance ≥ 0)</div>
        )}
      </div>

      {/* Transfer Bridge & Status */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          padding: "0 24px",
        }}
      >
        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: withAlpha(statusColor, 0.16),
            border: `2.4px solid ${statusColor}`,
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            color: statusColor,
            whiteSpace: "nowrap",
          }}
        >
          {activeStepLabel ?? "TRANSFER $50.00"}
        </div>

        <svg width={320} height={56} viewBox="0 0 320 56">
          <line
            x1={status === "rollback" ? 28 : 12}
            y1={28}
            x2={status === "rollback" ? 308 : 292}
            y2={28}
            stroke={statusColor}
            strokeWidth={5}
            strokeDasharray={status === "crash" || status === "rollback" ? "10 8" : undefined}
          />
          {status === "rollback" ? (
            <>
              <polygon points="12,28 34,16 34,40" fill={statusColor} />
              <g transform="translate(160, 28)">
                <circle r={24} fill={SURFACE} stroke={AMBER} strokeWidth={3} />
                <text
                  y={9}
                  textAnchor="middle"
                  fill={AMBER}
                  fontFamily={FONT_SANS}
                  fontSize={25}
                  fontWeight={900}
                >
                  ↺
                </text>
              </g>
            </>
          ) : (
            <polygon points="308,28 286,16 286,40" fill={statusColor} />
          )}
          {status === "crash" ? (
            <g transform="translate(160, 28)">
              <circle r={24} fill={SURFACE} stroke={RED} strokeWidth={3} />
              <text
                y={8}
                textAnchor="middle"
                fill={RED}
                fontFamily={FONT_SANS}
                fontSize={24}
                fontWeight={900}
              >
                ✕
              </text>
            </g>
          ) : null}
        </svg>

        {mvccBadge ? (
          <div
            style={{
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: withAlpha(VIOLET, 0.16),
              border: `1.8px solid ${VIOLET}`,
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              color: VIOLET,
              whiteSpace: "nowrap",
            }}
          >
            {mvccBadge}
          </div>
        ) : null}

        {/* WAL Disk Strip */}
        {walEntries.length > 0 ? (
          <div
            style={{
              width: 380,
              borderRadius: 14,
              backgroundColor: SURFACE_HI,
              border: `2px solid ${GREEN}`,
              padding: "12px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, color: GREEN }}>
              WRITE-AHEAD LOG (DISK · FSYNC)
            </div>
            {walEntries.map((entry, idx) => (
              <div
                key={idx}
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  color:
                    entry.includes("COMMIT") || entry.includes("✓") || idx === walEntries.length - 1
                      ? GREEN
                      : TEXT,
                  whiteSpace: "nowrap",
                }}
              >
                {entry}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: MUTED }}>
            BEGIN  →  DEBIT  →  CREDIT  →  COMMIT
          </div>
        )}
      </div>

      {/* Bob Account */}
      <div
        style={{
          width: 340,
          height: 220,
          borderRadius: 20,
          backgroundColor: SURFACE,
          border: `3px solid ${status === "commit" || status === "wal" ? GREEN : VIOLET}`,
          boxShadow: `0 0 26px ${withAlpha(status === "commit" || status === "wal" ? GREEN : VIOLET, 0.24)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: MUTED, fontWeight: 700 }}>
          ACCOUNT · BOB
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 54, fontWeight: 800, color: bobColor }}>
          {bobBalance}
        </div>
        {bobSubLabel !== undefined ? (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 17,
              fontWeight: 700,
              color:
                status === "crash"
                  ? RED
                  : status === "rollback"
                    ? AMBER
                    : status === "commit" || status === "wal"
                      ? GREEN
                      : MUTED,
            }}
          >
            {bobSubLabel}
          </div>
        ) : status === "commit" || status === "wal" ? (
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: GREEN }}>
            ✓ +$50.00 committed
          </div>
        ) : status === "crash" ? (
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: RED }}>
            power lost before credit
          </div>
        ) : status === "rollback" ? (
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: AMBER }}>
            unchanged
          </div>
        ) : (
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: MUTED }}>waiting for credit</div>
        )}
      </div>
    </div>
  );
};
