import { FONT_MONO, FONT_SANS } from "../../shared/fonts";

export { FONT_MONO, FONT_SANS };

// Composition dimensions (16:9 1080p)
export const RD_WIDTH = 1920;
export const RD_HEIGHT = 1080;

// Manim-compatible coordinate helpers (frame: x in [-7.111, 7.111], y in [-4, 4])
export const RD_UNIT = 135;
export const mx = (x: number): number => RD_WIDTH / 2 + x * RD_UNIT;
export const my = (y: number): number => RD_HEIGHT / 2 - y * RD_UNIT;
export const ms = (size: number): number => size * RD_UNIT;
export const mfs = (manimFontSize: number): number => Math.round(manimFontSize * 1.42);

// Color palette — deep slate blueprint with semantic relational accents
export const BG = "#0B101B";
export const SURFACE = "#131B2B";
export const SURFACE_HI = "#1B263B";
export const BORDER = "#2B3A55";
export const TEXT = "#E6EDF7";
export const MUTED = "#7B8CA8";
export const CYAN = "#22D3EE"; // Relations / Queries
export const AMBER = "#FBBF24"; // Primary Keys / B-Tree Path
export const VIOLET = "#A78BFA"; // Foreign Keys / JOINs
export const GREEN = "#34D399"; // Commit / Valid / 3NF
export const RED = "#F87171"; // Anomaly / Rollback / Violation
export const SKY = "#60A5FA"; // Secondary neutral highlight

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function mixHex(a: string, b: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const ca = a.replace("#", "");
  const cb = b.replace("#", "");
  const r = Math.round(parseInt(ca.slice(0, 2), 16) * (1 - c) + parseInt(cb.slice(0, 2), 16) * c);
  const g = Math.round(parseInt(ca.slice(2, 4), 16) * (1 - c) + parseInt(cb.slice(2, 4), 16) * c);
  const bl = Math.round(parseInt(ca.slice(4, 6), 16) * (1 - c) + parseInt(cb.slice(4, 6), 16) * c);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}
