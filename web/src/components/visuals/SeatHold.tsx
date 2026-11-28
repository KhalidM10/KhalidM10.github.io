/**
 * A tiny, working model of SafariGo's seat states: tap a free seat to hold it,
 * then pay before the hold runs out, or watch it go back to the pool
 * (behaviour in src/client/seats.ts). Drawn in code; not a screenshot of the
 * private app.
 */

const ROWS = [1, 2, 3, 4, 5];
const COLS = ["A", "B", "C", "D"];
export const BOOKED = ["1A", "1B", "2D", "3A", "4C", "4D", "5B"];

export default function SeatHold() {
  return (
    <div className="seats" data-seats="">
      <div className="seats-bus" role="group" aria-label="Bus seat map">
        {ROWS.map((r) => (
          <div className="seats-row" key={r}>
            {COLS.map((c, i) => {
              const id = `${r}${c}`;
              const booked = BOOKED.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={`seat seat-${booked ? "booked" : "free"}${i === 1 ? " seat-aisle" : ""}`}
                  aria-label={`Seat ${id}, ${booked ? "booked" : "free"}`}
                  aria-disabled={booked || undefined}
                  data-seat={id}
                >
                  {id}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="seats-side">
        <ul className="seats-key" aria-label="Seat states">
          <li>
            <i className="seat seat-free" aria-hidden /> Free
          </li>
          <li>
            <i className="seat seat-held" aria-hidden /> Held while you pay
          </li>
          <li>
            <i className="seat seat-booked" aria-hidden /> Booked
          </li>
        </ul>
        <p className="seats-note" aria-live="polite" data-seats-note="">
          Tap a free seat to hold it.
        </p>
        <button type="button" className="seats-pay" data-seats-pay="" hidden>
          Pay with M-Pesa (demo)
        </button>
      </div>
    </div>
  );
}
