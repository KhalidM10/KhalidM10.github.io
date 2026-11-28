import { site } from "@/content/site";

export const FIELDS = [
  { id: "name", label: "Your name", auto: "name", max: 100, error: "Enter your name." },
  { id: "email", label: "Your email", type: "email", auto: "email", max: 254, error: "Enter an email address I can reply to." },
  { id: "subject", label: "About", max: 150, error: "Say what it's about, in a few words." },
  { id: "message", label: "Message", max: 3000, area: true, error: "Write a message." },
] as const;

/**
 * Without JavaScript this is a plain mailto form. With it, src/client/contact.ts
 * validates inline and sends through EmailJS, loaded only when you press Send.
 */
export default function ContactForm() {
  return (
    <form
      className="form"
      aria-label="Send a message"
      action={`mailto:${site.email}`}
      method="post"
      encType="text/plain"
      noValidate
      data-contact=""
    >
      {FIELDS.map((f) => (
        <p key={f.id} className="field">
          <label htmlFor={`f-${f.id}`}>{f.label}</label>
          {"area" in f ? (
            <textarea id={`f-${f.id}`} name={f.id} maxLength={f.max} rows={5} data-error={f.error} />
          ) : (
            <input
              id={`f-${f.id}`}
              name={f.id}
              type={"type" in f ? f.type : "text"}
              autoComplete={"auto" in f ? f.auto : undefined}
              maxLength={f.max}
              data-error={f.error}
            />
          )}
        </p>
      ))}
      <p className="field-trap" aria-hidden>
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </p>
      <p className="form-actions">
        <button type="submit" className="button">
          Send message
        </button>
        <span className="form-status" role="status" data-contact-status="" />
      </p>
    </form>
  );
}
