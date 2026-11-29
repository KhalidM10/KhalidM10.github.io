import { SIGNALS, SIGNAL_INFO, STORAGE_KEY, isSignal, tierOf, type Signal } from "@/lib/signal";

/**
 * Signal state in the browser. The level lives on <html data-signal>; CSS does
 * the rest. Changing it repaints the page through a view transition that
 * reveals the new version in interlaced passes (see site.css, "motion").
 */

type Listener = (s: Signal) => void;
const listeners = new Set<Listener>();
const root = document.documentElement;

export const getSignal = (): Signal => (isSignal(root.dataset.signal) ? root.dataset.signal : "4g");
export const getDetected = (): Signal | "unknown" => (isSignal(root.dataset.detected) ? root.dataset.detected : "unknown");
export const onSignal = (fn: Listener) => listeners.add(fn);

/** Where "Restore signal" goes: the visitor's real connection, or 4G when the browser doesn't say. */
export const restoreLevel = (): Signal => {
  const d = getDetected();
  return d === "unknown" || d === "ussd" ? "4g" : d;
};

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function syncControls(level: Signal) {
  document.querySelectorAll<HTMLButtonElement>("[data-signal-control] .bar").forEach((b) => {
    const on = b.dataset.level === level;
    b.setAttribute("aria-checked", String(on));
    b.tabIndex = on ? 0 : -1;
  });
}

export function setSignal(next: Signal, { announce = true } = {}) {
  if (next === getSignal()) return;
  try {
    // USSD is a place you visit, not one you come back to on reload.
    if (next === "ussd") sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage can be unavailable; the level still changes */
  }
  const swap = () => {
    root.dataset.signal = next;
    root.dataset.tier = tierOf(next);
    root.removeAttribute("data-boot");
    syncControls(next);
    listeners.forEach((fn) => fn(next));
    const live = document.getElementById("signal-announce");
    if (live && announce) live.textContent = `Signal set to ${SIGNAL_INFO[next].name}. ${SIGNAL_INFO[next].summary}`;
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reducedMotion()) doc.startViewTransition(swap);
  else swap();
}

export function initSignal() {
  syncControls(getSignal());

  document.addEventListener("click", (e) => {
    const bar = (e.target as Element).closest<HTMLButtonElement>("[data-signal-control] .bar");
    if (bar && isSignal(bar.dataset.level)) setSignal(bar.dataset.level);
  });

  document.addEventListener("keydown", (e) => {
    const bar = (e.target as Element).closest<HTMLButtonElement>("[data-signal-control] .bar");
    if (!bar || !isSignal(bar.dataset.level)) return;
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = Math.min(SIGNALS.length - 1, Math.max(0, SIGNALS.indexOf(bar.dataset.level) + step));
    setSignal(SIGNALS[i]);
    bar.parentElement?.querySelector<HTMLButtonElement>(`[data-level="${SIGNALS[i]}"]`)?.focus();
  });
}
