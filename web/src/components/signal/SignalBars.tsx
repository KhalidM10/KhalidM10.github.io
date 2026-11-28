import { SIGNALS, SIGNAL_INFO } from "@/lib/signal";

/**
 * The signal control: four bars, one per level. A radio group, so it works
 * with a mouse, a finger, Tab + arrow keys and screen readers
 * (behaviour in src/client/signal.ts).
 *
 * Which bars look filled is decided by CSS from <html data-signal>, so the
 * control is right on the very first paint, before any script runs.
 */
export default function SignalBars({ size = "sm", label = true }: { size?: "sm" | "lg"; label?: boolean }) {
  return (
    <div className={`bars bars-${size}`}>
      <div role="radiogroup" aria-label="Signal strength" className="bars-group" data-signal-control="">
        {SIGNALS.map((s) => {
          const info = SIGNAL_INFO[s];
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={s === "4g"}
              aria-label={`${info.name}. ${info.summary}`}
              title={info.name}
              tabIndex={s === "4g" ? 0 : -1}
              className="bar"
              data-level={s}
            >
              <span className="bar-fill" aria-hidden />
            </button>
          );
        })}
      </div>
      {label && (
        <span className="bars-label" aria-hidden>
          {SIGNALS.map((s) => (
            <span key={s} className={`on-${s}`}>
              {SIGNAL_INFO[s].name}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}
