export const C_BG_DARK = "#0E1420";
export const C_BG_MID = "#162136";
export const C_INK = "#F6F1E7";
export const C_MUTED = "#9AA8C0";
export const C_GOLD = "#F4B942";
export const C_TEAL = "#2EC4B6";
export const C_CORAL = "#E76F51";
export const C_INDIGO = "#8B80F9";
export const C_EMERALD = "#4ADE80";
export const C_SKY = "#56B4E9";
export const C_CARD = "#182235";
export const C_CARD_HI = "#1F2C44";
export const C_STROKE = "#2A3955";
export const C_BLUEPRINT = "#101B2E";

export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function hexRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexRgb(hex);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function lerpHex(hex1: string, hex2: string, u: number): string {
  const t = Math.max(0, Math.min(1, u));
  const [r1, g1, b1] = hexRgb(hex1);
  const [r2, g2, b2] = hexRgb(hex2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/** PangoCairo point-size to CSS pixel conversion (96 / 72). */
export const pt = (size: number): number => Math.round((size * 4) / 3 * 10) / 10;
