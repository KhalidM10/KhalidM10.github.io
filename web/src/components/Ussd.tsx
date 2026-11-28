import { USSD_CODE } from "@/lib/ussd-core";

const KEYS: [string, string][] = [
  ["1", ""],
  ["2", "abc"],
  ["3", "def"],
  ["4", "ghi"],
  ["5", "jkl"],
  ["6", "mno"],
  ["7", "pqrs"],
  ["8", "tuv"],
  ["9", "wxyz"],
  ["*", ""],
  ["0", "+"],
  ["#", ""],
];

/**
 * The no-data level: the portfolio as a USSD session on a feature phone.
 * Hidden by CSS until <html data-tier="ussd">; driven by src/client/ussd.ts.
 */
export default function Ussd() {
  return (
    <section className="ussd" aria-labelledby="ussd-title" data-ussd="">
      <div className="ussd-copy">
        <p className="ussd-kicker">Signal: no data</p>
        <h2 id="ussd-title">No data? USSD still works.</h2>
        <p>
          USSD menus run over the basic GSM signal with no mobile data, which is why codes like *144# work on any phone in
          Kenya. So this portfolio works here too. Use the keypad, your keyboard, or tap a line.
        </p>
        <button type="button" className="ussd-restore" data-ussd-restore="">
          Restore signal
        </button>
      </div>

      <div className="phone">
        <div className="phone-ear" aria-hidden />
        <div className="lcd">
          <div className="lcd-status" aria-hidden>
            <span className="lcd-bars">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span>{USSD_CODE}</span>
            <span data-ussd-count="" />
          </div>
          <div className="lcd-body" aria-live="polite" aria-atomic="true" data-ussd-body="" />
          <form className="lcd-reply" data-ussd-form="">
            <label htmlFor="ussd-reply">Reply</label>
            <input id="ussd-reply" inputMode="numeric" autoComplete="off" maxLength={2} data-ussd-input="" />
          </form>
          <p className="lcd-error" role="alert" data-ussd-error="" />
          <div className="lcd-soft" aria-hidden>
            <span>Cancel</span>
            <span>Send</span>
          </div>
        </div>

        <div className="phone-keys">
          <div className="phone-soft">
            <button type="button" className="key key-end" data-ussd-cancel="" aria-label="Cancel session">
              Cancel
            </button>
            <button type="button" className="key key-send" data-ussd-send="" aria-label="Send reply">
              Send
            </button>
          </div>
          <div className="phone-pad">
            {KEYS.map(([k, letters]) => (
              <button key={k} type="button" className="key" data-ussd-key={k} aria-label={`Key ${k}`}>
                <b>{k}</b>
                <small aria-hidden>{letters}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
