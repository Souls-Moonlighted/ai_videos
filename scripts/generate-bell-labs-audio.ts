import path from "node:path";
import { renderBellLabsSoundtrack } from "./audio/soundtrack";

const rootDir = path.resolve(import.meta.dirname, "..");
const outPath = path.join(rootDir, "public", "audio", "bell-labs", "soundtrack.wav");

const t0 = performance.now();
renderBellLabsSoundtrack(outPath);
const elapsedSec = (performance.now() - t0) / 1000;
console.log(`Elapsed: ${elapsedSec.toFixed(2)}s`);
