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
  C_INDIGO,
  C_INK,
  C_MUTED,
  C_SKY,
  C_STROKE,
  C_TEAL,
  hexRgba,
  pt,
} from "../palette";

type MotifKind = "wave" | "grid" | "rack" | "lattice";

const LabMotif: React.FC<{
  kind: MotifKind;
  rx: number;
  ry: number;
  rw: number;
  rh: number;
  col: string;
  alpha: number;
}> = ({ kind, rx, ry, rw, rh, col, alpha }) => {
  if (alpha <= 0.01) return null;
  const cx = rx + rw - 52;
  const cy = ry + rh / 2;
  const stroke = hexRgba(col, alpha * 0.35);

  if (kind === "wave") {
    const pts: string[] = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      pts.push(`${cx - 32 + u * 64},${cy + Math.sin(u * Math.PI * 2.5) * 14}`);
    }
    return <polyline points={pts.join(" ")} fill="none" stroke={stroke} strokeWidth={1.6} />;
  }
  if (kind === "grid") {
    return (
      <g stroke={stroke} strokeWidth={1.6}>
        {[-22, -7, 8, 23].map((gx) => (
          <line key={gx} x1={cx + gx} y1={cy - 16} x2={cx + gx} y2={cy + 16} />
        ))}
        {[-16, 0, 16].map((gy) => (
          <line key={gy} x1={cx - 22} y1={cy + gy} x2={cx + 23} y2={cy + gy} />
        ))}
      </g>
    );
  }
  if (kind === "rack") {
    return (
      <g fill="none" stroke={stroke} strokeWidth={1.6}>
        {[0, 1, 2].map((k) => (
          <rect key={k} x={cx - 26 + k * 20} y={cy - 16} width={14} height={32} rx={3} />
        ))}
      </g>
    );
  }
  // lattice
  const pts: [number, number][] = [
    [cx - 20, cy],
    [cx, cy - 16],
    [cx + 20, cy],
    [cx, cy + 16],
  ];
  return (
    <g>
      <polygon
        points={pts.map(([px, py]) => `${px},${py}`).join(" ")}
        fill="none"
        stroke={stroke}
        strokeWidth={1.6}
      />
      {pts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r={3.2} fill={stroke} />
      ))}
    </g>
  );
};

export const S03IntroCulture: React.FC<{ duration: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps;

  const cx = W / 2;
  const hdrA = easeOutCubic(seg(lt, 0.15, 0.65));

  const disciplines = [
    { name: "Physics", col: C_GOLD },
    { name: "Math", col: C_SKY },
    { name: "Systems", col: C_TEAL },
    { name: "Materials", col: C_INDIGO },
  ];

  const fx = 160;
  const fy = 212;
  const fw = 1600;
  const fh = 480;
  const fpA = easeOutCubic(seg(lt, 0.2, 0.85));

  const corX0 = 196;
  const corX1 = 1724;
  const corY0 = 360;
  const corY1 = 540;
  const corMid = (corY0 + corY1) / 2;

  const roomW = 350;
  const roomH = 114;
  const roomGap = 40;
  const rowX0 = 200;

  const topLabs: Array<{ title: string; sub: string; col: string; motif: MotifKind }> = [
    { title: "PHYSICS LAB", sub: "Quantum & Solid State", col: C_GOLD, motif: "wave" },
    { title: "MATHEMATICS", sub: "Info Theory & Coding", col: C_SKY, motif: "grid" },
    { title: "SYSTEMS LAB", sub: "UNIX & Compilers", col: C_TEAL, motif: "rack" },
    { title: "MATERIALS LAB", sub: "Semiconductors", col: C_INDIGO, motif: "lattice" },
  ];
  const botLabs: Array<{ title: string; sub: string; col: string; motif: MotifKind }> = [
    { title: "SIGNAL & ACOUSTICS", sub: "Speech & Waves", col: C_SKY, motif: "wave" },
    { title: "TRANSISTOR LAB", sub: "Device Physics", col: C_GOLD, motif: "lattice" },
    { title: "OPTICS & LASERS", sub: "Photonics", col: C_INDIGO, motif: "grid" },
    { title: "COMPUTING LAB", sub: "AI & Architecture", col: C_TEAL, motif: "rack" },
  ];

  const doorOpenU = easeOutCubic(seg(lt, 0.8, 1.55));
  const dimA = easeOutCubic(seg(lt, 1.0, 1.7));

  const hubs = [
    { hx: 465, hy: 444, label: "Information Theory", col: C_SKY, tHit: 2.35, lblDy: -42 },
    { hx: 805, hy: 460, label: "The Transistor", col: C_GOLD, tHit: 3.3, lblDy: 42 },
    { hx: 1145, hy: 440, label: "UNIX & Systems", col: C_TEAL, tHit: 4.05, lblDy: -42 },
    { hx: 1475, hy: 456, label: "Lasers & Silicon", col: C_INDIGO, tHit: 4.85, lblDy: 42 },
  ];

  const researchers = [
    { sx: 433, sy: 324, dx: 433, dy: 368, tx: 444, ty: 436, col: C_GOLD, t0: 1.35, t1: 2.35 },
    { sx: 433, sy: 576, dx: 433, dy: 532, tx: 486, ty: 454, col: C_SKY, t0: 1.45, t1: 2.35 },
    { sx: 823, sy: 324, dx: 823, dy: 368, tx: 784, ty: 448, col: C_SKY, t0: 2.15, t1: 3.3 },
    { sx: 823, sy: 576, dx: 823, dy: 532, tx: 826, ty: 470, col: C_GOLD, t0: 2.25, t1: 3.3 },
    { sx: 1213, sy: 324, dx: 1213, dy: 368, tx: 1124, ty: 430, col: C_TEAL, t0: 2.95, t1: 4.05 },
    { sx: 1213, sy: 576, dx: 1213, dy: 532, tx: 1166, ty: 452, col: C_INDIGO, t0: 3.05, t1: 4.05 },
    { sx: 1603, sy: 324, dx: 1603, dy: 368, tx: 1496, ty: 444, col: C_INDIGO, t0: 3.7, t1: 4.85 },
    { sx: 1603, sy: 576, dx: 1603, dy: 532, tx: 1454, ty: 466, col: C_TEAL, t0: 3.8, t1: 4.85 },
  ];

  const edges = [
    { i0: 0, i1: 1, tEdge: 3.45 },
    { i0: 1, i1: 2, tEdge: 4.2 },
    { i0: 2, i1: 3, tEdge: 4.95 },
  ];

  const pillars = [
    { title: "OPEN DOORS", sub: "Chance collisions sparked ideas", col: C_TEAL, t0: 3.7 },
    { title: "LONG-TERM FREEDOM", sub: "Years to chase basic science", col: C_GOLD, t0: 4.15 },
    { title: "THEORY MEETS HARDWARE", sub: "Equations built into silicon", col: C_INDIGO, t0: 4.6 },
  ];
  const pw = 492;
  const ph = 86;
  const pgap = 42;
  const px0 = cx - (3 * pw + 2 * pgap) / 2;
  const py0 = 720;

  const renderLabRow = (
    labs: Array<{ title: string; sub: string; col: string; motif: MotifKind }>,
    isTop: boolean,
  ) => {
    const ry = isTop ? 240 : 546;
    return labs.map((lab, i) => {
      const la = easeOutCubic(seg(lt, 0.35 + i * 0.12, 0.85 + i * 0.12));
      if (la <= 0.01) return null;
      const rx = rowX0 + i * (roomW + roomGap);
      const doorW = 34;
      const doorX = rx + 216;
      const hingeX = doorX;
      const hingeY = isTop ? ry + roomH : ry;
      const swingAng = lerp(0, 1.25, doorOpenU);
      const leafX = hingeX + Math.cos(isTop ? -swingAng : swingAng) * doorW;
      const leafY = hingeY + Math.sin(isTop ? -swingAng : swingAng) * doorW;

      const arcStartX = hingeX + doorW;
      const arcStartY = hingeY;
      const arcD = isTop
        ? `M ${leafX} ${leafY} A ${doorW} ${doorW} 0 0 1 ${arcStartX} ${arcStartY}`
        : `M ${arcStartX} ${arcStartY} A ${doorW} ${doorW} 0 0 1 ${leafX} ${leafY}`;

      const wallPoints = isTop
        ? `${doorX},${ry + roomH} ${rx},${ry + roomH} ${rx},${ry} ${rx + roomW},${ry} ${rx + roomW},${ry + roomH} ${doorX + doorW},${ry + roomH}`
        : `${doorX},${ry} ${rx},${ry} ${rx},${ry + roomH} ${rx + roomW},${ry + roomH} ${rx + roomW},${ry} ${doorX + doorW},${ry}`;

      return (
        <g key={lab.title}>
          <rect
            x={rx}
            y={ry}
            width={roomW}
            height={roomH}
            rx={12}
            fill={hexRgba(C_CARD, la * 0.92)}
          />
          <polyline
            points={wallPoints}
            fill="none"
            stroke={hexRgba(lab.col, la * 0.72)}
            strokeWidth={2.2}
          />
          {doorOpenU > 0.02 && (
            <path
              d={arcD}
              fill="none"
              stroke={hexRgba(lab.col, la * 0.45 * doorOpenU)}
              strokeWidth={1.4}
              strokeDasharray="4 4"
            />
          )}
          <line
            x1={hingeX}
            y1={hingeY}
            x2={leafX}
            y2={leafY}
            stroke={hexRgba(lab.col, la * 0.95)}
            strokeWidth={3}
          />
          <LabMotif
            kind={lab.motif}
            rx={rx}
            ry={ry}
            rw={roomW}
            rh={roomH}
            col={lab.col}
            alpha={la}
          />
          <text
            x={rx + 20}
            y={ry + (isTop ? 34 : 46)}
            fill={lab.col}
            fillOpacity={la}
            fontFamily={FONT_MONO}
            fontWeight={600}
            fontSize={pt(13)}
            dominantBaseline="central"
          >
            {lab.title}
          </text>
          <text
            x={rx + 20}
            y={ry + (isTop ? 62 : 74)}
            fill={C_MUTED}
            fillOpacity={la * 0.9}
            fontFamily={FONT_SANS}
            fontWeight={400}
            fontSize={pt(13)}
            dominantBaseline="central"
          >
            {lab.sub}
          </text>
        </g>
      );
    });
  };

  return (
    <AbsoluteFill style={{ width: W, height: H }}>
      {/* Upper header strip & legend */}
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 178,
          transform: "translateY(-50%)",
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: pt(14),
          color: C_TEAL,
          opacity: hdrA * 0.95,
          whiteSpace: "nowrap",
        }}
      >
        ARCHITECTURAL FLOORPLAN  •  THE 700-FOOT HALLWAY
      </div>
      <div
        style={{
          position: "absolute",
          right: W - 1752,
          top: 178,
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 28,
          opacity: hdrA,
        }}
      >
        {disciplines.map((d) => (
          <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 13,
                height: 13,
                borderRadius: "50%",
                backgroundColor: d.col,
              }}
            />
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: pt(15),
                color: hexRgba(C_INK, 0.92),
                whiteSpace: "nowrap",
              }}
            >
              {d.name}
            </span>
          </div>
        ))}
      </div>

      {/* Floorplan & Corridor SVG */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <defs>
          {edges.map(({ i0, i1 }, idx) => {
            const h0 = hubs[i0];
            const h1 = hubs[i1];
            return (
              <linearGradient
                key={idx}
                id={`s03-edge-${idx}`}
                x1={h0.hx}
                y1={h0.hy}
                x2={h1.hx}
                y2={h1.hy}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={h0.col} stopOpacity={0.85} />
                <stop offset="100%" stopColor={h1.col} stopOpacity={0.85} />
              </linearGradient>
            );
          })}
        </defs>

        {/* Floorplan card */}
        <rect
          x={fx}
          y={fy}
          width={fw}
          height={fh}
          rx={24}
          fill={hexRgba(C_BLUEPRINT, fpA)}
          stroke={hexRgba(C_STROKE, fpA)}
          strokeWidth={2.2}
        />

        {/* Corridor wash & center axis */}
        <rect
          x={corX0}
          y={corY0}
          width={corX1 - corX0}
          height={corY1 - corY0}
          rx={10}
          fill={hexRgba(C_TEAL, fpA * 0.055)}
        />
        <line
          x1={corX0 + 18}
          y1={corMid}
          x2={corX1 - 18}
          y2={corMid}
          stroke={hexRgba(C_TEAL, fpA * 0.22)}
          strokeWidth={1.4}
          strokeDasharray="10 12"
        />

        {/* Lab rows */}
        {renderLabRow(topLabs, true)}
        {renderLabRow(botLabs, false)}

        {/* Dimension ruler */}
        {dimA > 0.01 && (
          <g opacity={dimA}>
            <line x1={200} y1={674} x2={785} y2={674} stroke={hexRgba(C_TEAL, 0.65)} strokeWidth={1.5} />
            <line x1={1135} y1={674} x2={1720} y2={674} stroke={hexRgba(C_TEAL, 0.65)} strokeWidth={1.5} />
            <ArrowHeadSvg x={200} y={674} angleDeg={180} size={8} color={C_TEAL} alpha={0.8} />
            <ArrowHeadSvg x={1720} y={674} angleDeg={0} size={8} color={C_TEAL} alpha={0.8} />
            <text
              x={cx}
              y={674}
              fill={C_TEAL}
              fillOpacity={0.92}
              fontFamily={FONT_MONO}
              fontWeight={600}
              fontSize={pt(13)}
              textAnchor="middle"
              dominantBaseline="central"
            >
              700-FOOT OPEN RESEARCH CORRIDOR
            </text>
          </g>
        )}

        {/* Constellation edges */}
        {edges.map(({ i0, i1, tEdge }, idx) => {
          const eu = easeInOutCubic(seg(lt, tEdge, tEdge + 0.55));
          if (eu <= 0.01) return null;
          const h0 = hubs[i0];
          const h1 = hubs[i1];
          const xe = lerp(h0.hx, h1.hx, eu);
          const ye = lerp(h0.hy, h1.hy, eu);
          const pktU = ((lt - tEdge) * 0.65) % 1.0;
          const px = lerp(h0.hx, h1.hx, pktU);
          const py = lerp(h0.hy, h1.hy, pktU);
          return (
            <g key={idx}>
              <line x1={h0.hx} y1={h0.hy} x2={xe} y2={ye} stroke={`url(#s03-edge-${idx})`} strokeWidth={3} />
              {eu > 0.95 && (
                <>
                  <GlowCircleSvg id={`s03-pkt-${idx}`} cx={px} cy={py} r={14} color={C_INK} alpha={0.45} />
                  <circle cx={px} cy={py} r={3.5} fill={C_INK} fillOpacity={0.95} />
                </>
              )}
            </g>
          );
        })}

        {/* Researchers */}
        {researchers.map((r, idx) => {
          const ra = easeOutCubic(seg(lt, r.t0 - 0.15, r.t0 + 0.25));
          if (ra <= 0.01) return null;
          const u = easeInOutCubic(seg(lt, r.t0, r.t1));
          let px: number;
          let py: number;
          if (u < 0.35) {
            const su = u / 0.35;
            px = lerp(r.sx, r.dx, su);
            py = lerp(r.sy, r.dy, su);
          } else {
            const su = (u - 0.35) / 0.65;
            px = lerp(r.dx, r.tx, su);
            py = lerp(r.dy, r.ty, su);
          }
          if (lt > r.t1) {
            const drift = lt - r.t1;
            const phase = idx * 1.15;
            px += Math.cos(drift * 2.1 + phase) * 4.0;
            py += Math.sin(drift * 2.1 + phase) * 3.0;
          }
          return (
            <g key={idx}>
              {u > 0.35 && (
                <line
                  x1={r.dx}
                  y1={r.dy}
                  x2={px}
                  y2={py}
                  stroke={hexRgba(r.col, ra * 0.38)}
                  strokeWidth={1.6}
                  strokeDasharray="5 6"
                />
              )}
              <GlowCircleSvg id={`s03-res-${idx}`} cx={px} cy={py} r={18} color={r.col} alpha={0.32 * ra} />
              <circle cx={px} cy={py} r={8} fill={r.col} opacity={ra} />
              <circle cx={px} cy={py} r={3.2} fill={C_INK} opacity={ra * 0.92} />
            </g>
          );
        })}

        {/* Collision hubs */}
        {hubs.map((h, idx) => {
          if (lt < h.tHit - 0.05) return null;
          const hu = easeOutBack(seg(lt, h.tHit, h.tHit + 0.48));
          const ha = easeOutCubic(seg(lt, h.tHit, h.tHit + 0.3));
          const rp = seg(lt, h.tHit, h.tHit + 0.85);
          const pulse = 0.5 + 0.5 * Math.sin((lt - h.tHit) * 3.4);
          const rNode = 11.5 * lerp(0.5, 1.0, hu);
          return (
            <g key={h.label}>
              {rp < 1.0 && (
                <circle
                  cx={h.hx}
                  cy={h.hy}
                  r={lerp(10, 56, easeOutCubic(rp))}
                  fill="none"
                  stroke={h.col}
                  strokeWidth={2.5}
                  strokeOpacity={(1.0 - rp) * 0.85}
                />
              )}
              <GlowCircleSvg
                id={`s03-hub-${idx}`}
                cx={h.hx}
                cy={h.hy}
                r={34 + pulse * 8}
                color={h.col}
                alpha={0.35 * ha}
              />
              <g transform={`translate(${h.hx} ${h.hy}) rotate(45)`} opacity={ha}>
                <rect
                  x={-rNode * 0.72}
                  y={-rNode * 0.72}
                  width={rNode * 1.44}
                  height={rNode * 1.44}
                  rx={3}
                  fill={C_BG_DARK}
                  stroke={h.col}
                  strokeWidth={2.6}
                />
              </g>
              <circle cx={h.hx} cy={h.hy} r={4.2 * hu} fill={C_INK} opacity={ha} />
            </g>
          );
        })}
      </svg>

      {/* Hub label pills */}
      {hubs.map((h) => {
        if (lt < h.tHit - 0.05) return null;
        const ha = easeOutCubic(seg(lt, h.tHit, h.tHit + 0.3));
        return (
          <Pill
            key={h.label}
            x={h.hx}
            y={h.hy + h.lblDy}
            fontSize={pt(13)}
            color={C_INK}
            bgColor={C_CARD_HI}
            borderColor={h.col}
            padX={14}
            padY={5}
            opacity={ha * 0.96}
            borderWidth={1.8}
          >
            {h.label}
          </Pill>
        );
      })}

      {/* 4. Bottom pillar pills */}
      {pillars.map((p, i) => {
        const u = easeOutBack(seg(lt, p.t0, p.t0 + 0.52));
        const pa = easeOutCubic(seg(lt, p.t0, p.t0 + 0.34));
        if (pa <= 0.01) return null;
        const x0 = px0 + i * (pw + pgap);
        const yOff = (1.0 - u) * 22;
        return (
          <div
            key={p.title}
            style={{
              position: "absolute",
              left: x0,
              top: py0 + yOff,
              width: pw,
              height: ph,
              borderRadius: 43,
              backgroundColor: C_CARD,
              border: `2.2px solid ${p.col}`,
              boxSizing: "border-box",
              opacity: pa,
              display: "flex",
              alignItems: "center",
              paddingLeft: 36,
              gap: 19,
            }}
          >
            <div
              style={{
                width: 17,
                height: 17,
                borderRadius: "50%",
                backgroundColor: p.col,
                boxShadow: `0 0 18px ${hexRgba(p.col, 0.55)}`,
                flexShrink: 0,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: pt(18),
                  color: p.col,
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                }}
              >
                {p.title}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 400,
                  fontSize: pt(14),
                  color: C_MUTED,
                  opacity: 0.95,
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                }}
              >
                {p.sub}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
