"use client";

/**
 * Loader for the hero orbit frame sequence (extracted from hero-orbit.mp4).
 *
 * Frames are fetched in priority order — first frame, then a coarse pass
 * (every Nth frame) so scrubbing works almost immediately, then the gaps are
 * filled in. The preloader only waits for the coarse pass.
 */

export const HERO_SETS = {
  desktop: { dir: "/media/hero-frames/desktop", count: 96 },
  mobile: { dir: "/media/hero-frames/mobile", count: 48 },
} as const;

type Listener = (ratio: number) => void;

type Store = {
  images: HTMLImageElement[];
  loaded: boolean[];
  count: number;
  failed: boolean;
  criticalTotal: number;
  criticalDone: number;
  listeners: Set<Listener>;
  frameListeners: Set<(index: number) => void>;
};

let store: Store | null = null;

const pad = (n: number) => String(n).padStart(3, "0");

function priorityOrder(count: number, step: number) {
  const coarse: number[] = [];
  for (let i = 0; i < count; i += step) coarse.push(i);
  if (coarse[coarse.length - 1] !== count - 1) coarse.push(count - 1);
  const rest: number[] = [];
  for (let i = 0; i < count; i++) if (!coarse.includes(i)) rest.push(i);
  return { coarse, rest };
}

export function getHeroFrames(): Store {
  if (store) return store;
  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const set = isMobile ? HERO_SETS.mobile : HERO_SETS.desktop;
  const { coarse, rest } = priorityOrder(set.count, isMobile ? 6 : 8);

  const s: Store = {
    images: new Array(set.count),
    loaded: new Array(set.count).fill(false),
    count: set.count,
    failed: false,
    criticalTotal: coarse.length,
    criticalDone: 0,
    listeners: new Set(),
    frameListeners: new Set(),
  };
  store = s;

  let errors = 0;
  const load = (i: number, critical: boolean) =>
    new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.src = `${set.dir}/f_${pad(i + 1)}.webp`;
      s.images[i] = img;
      const done = () => {
        if (critical) {
          s.criticalDone++;
          s.listeners.forEach((l) => l(s.criticalDone / s.criticalTotal));
        }
        resolve();
      };
      img.onload = () => {
        s.loaded[i] = true;
        s.frameListeners.forEach((l) => l(i));
        done();
      };
      img.onerror = () => {
        errors++;
        if (i === 0 || errors > 4) s.failed = true;
        done();
      };
    });

  // Small concurrency pool keeps the network from choking.
  const runPool = async (indices: number[], critical: boolean, size: number) => {
    const queue = [...indices];
    await Promise.all(
      Array.from({ length: size }, async () => {
        while (queue.length) await load(queue.shift()!, critical);
      }),
    );
  };

  (async () => {
    await runPool(coarse, true, 4);
    await runPool(rest, false, 3);
  })();

  return s;
}

/** Subscribe to critical-set progress (0 → 1). Fires immediately if ready. */
export function heroFramesReady(cb: Listener) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cb(1);
    return () => {};
  }
  const s = getHeroFrames();
  if (s.criticalDone >= s.criticalTotal) {
    cb(1);
    return () => {};
  }
  s.listeners.add(cb);
  return () => s.listeners.delete(cb);
}

/** Closest already-loaded frame at or before `i` (falls back forward). */
export function nearestLoaded(s: Store, i: number) {
  for (let k = i; k >= 0; k--) if (s.loaded[k]) return k;
  for (let k = i + 1; k < s.count; k++) if (s.loaded[k]) return k;
  return -1;
}
