// v0.329: Sticks to Stars Classic, a separate game built from this same code: the same engine, art,
// interface and music, but only the content of the very first version (v0.01): 22 technologies from
// Fire to Life support, 17 resources, and the ending of a colony ship to Mars.
// The Classic app is built with `npm run build:classic` (VITE_CLASSIC=1); data files read this flag
// once at load. Tests can set globalThis.__STS_CLASSIC before importing.

declare global { var __STS_CLASSIC: boolean | undefined; }

function read(): boolean {
  if (typeof globalThis.__STS_CLASSIC === "boolean") return globalThis.__STS_CLASSIC;
  try { return import.meta.env?.VITE_CLASSIC === "1"; } catch { return false; }
}

/** true in the Sticks to Stars Classic app */
export const CLASSIC = read();
