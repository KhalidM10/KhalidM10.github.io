import { SIGNAL_INFO } from "@/lib/signal";
import { getDetected } from "./signal";

const kb = (n: number) => `${Math.max(1, Math.round(n / 1024))} KB`;

/** Fills the hero readout with what this browser actually reports and downloads. */
export function initReadout() {
  const panel = document.querySelector("[data-readout]");
  if (!panel) return;

  const arrived = panel.querySelector("[data-readout-arrived]");
  const d = getDetected();
  if (arrived && d !== "unknown") arrived.textContent = `you arrived on ${SIGNAL_INFO[d].name}`;

  const out = panel.querySelector("[data-readout-loaded]");
  if (!out || typeof PerformanceObserver === "undefined") return;
  let total = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.transferSize ?? 0;
  const add = (list: PerformanceEntryList) => {
    for (const e of list) total += (e as PerformanceResourceTiming).transferSize || 0;
    out.textContent = kb(total);
  };
  add(performance.getEntriesByType("resource"));
  try {
    new PerformanceObserver((l) => add(l.getEntries())).observe({ type: "resource" });
  } catch {
    /* older browsers: keep the first reading */
  }
}
