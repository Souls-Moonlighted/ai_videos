/** Shared easing, clamping, and interpolation helpers for all Remotion videos. */

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(t: number, t0: number, t1: number): number {
  if (t1 <= t0) {
    return t >= t1 ? 1 : 0;
  }
  return clamp01((t - t0) / (t1 - t0));
}

export function easeOutCubic(x: number): number {
  const u = clamp01(x);
  return 1 - (1 - u) ** 3;
}

export function easeInOutCubic(x: number): number {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2;
}

export function easeOutBack(x: number): number {
  const u = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2;
}

export function easeInOutSine(x: number): number {
  const u = clamp01(x);
  return -(Math.cos(Math.PI * u) - 1) / 2;
}

export function smoothstep(x: number): number {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
}
