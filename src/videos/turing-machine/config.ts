import { FONT_MONO, FONT_SANS } from "../../shared/fonts";

export { FONT_MONO, FONT_SANS };

// Composition dimensions (16:9 1080p)
export const TM_WIDTH = 1920;
export const TM_HEIGHT = 1080;

// Manim-compatible coordinate helpers (Manim default frame: x in [-7.111, 7.111], y in [-4, 4])
export const TM_UNIT = 135; // 1080 / 8 = 1920 / (128/9)
export const mx = (x: number): number => TM_WIDTH / 2 + x * TM_UNIT;
export const my = (y: number): number => TM_HEIGHT / 2 - y * TM_UNIT;
export const ms = (size: number): number => size * TM_UNIT;
export const mfs = (manimFontSize: number): number => Math.round(manimFontSize * 1.42);

// Color palette (exact match to turing_machine/src/config.py)
export const BG = "#0D1117";
export const SURFACE = "#161B22";
export const BORDER = "#30363D";
export const TEXT = "#E2E8F0";
export const MUTED = "#64748B";
export const CYAN = "#38BDF8";
export const AMBER = "#FBBF24";
export const VIOLET = "#A78BFA";
export const GREEN = "#34D399";
export const RED = "#F87171";

// Subtle alpha helper for hex colors (#RRGGBB)
export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

// Mix two #RRGGBB colors
export function mixHex(a: string, b: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const ca = a.replace("#", "");
  const cb = b.replace("#", "");
  const r = Math.round(parseInt(ca.slice(0, 2), 16) * (1 - c) + parseInt(cb.slice(0, 2), 16) * c);
  const g = Math.round(parseInt(ca.slice(2, 4), 16) * (1 - c) + parseInt(cb.slice(2, 4), 16) * c);
  const bl = Math.round(parseInt(ca.slice(4, 6), 16) * (1 - c) + parseInt(cb.slice(4, 6), 16) * c);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}
