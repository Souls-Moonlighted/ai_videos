import { C_CORAL, C_GOLD, C_INDIGO, C_SKY, C_TEAL } from "./palette";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const TOTAL_DURATION = 117.0;
export const TOTAL_FRAMES = Math.round(TOTAL_DURATION * FPS); // 3510

export interface StackLayer {
  readonly label: string;
  readonly year: string;
  readonly color: string;
}

export const STACK_LAYERS: readonly StackLayer[] = [
  { label: "UTF-8 ENCODING", year: "1992", color: C_TEAL },
  { label: "C & C++", year: "1972 / 1979", color: C_GOLD },
  { label: "UNIX OS", year: "1969", color: C_TEAL },
  { label: "INFORMATION & BITS", year: "1948", color: C_SKY },
  { label: "ERROR CORRECTION", year: "1950", color: C_CORAL },
  { label: "NEURAL NETWORKS", year: "1989", color: C_INDIGO },
  { label: "THE TRANSISTOR", year: "1947", color: C_GOLD },
];
