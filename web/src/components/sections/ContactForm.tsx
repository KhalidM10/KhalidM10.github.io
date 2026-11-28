"use client";

import { useRef, useState, type FormEvent } from "react";
import { site } from "@/config/site";

type Field = "name" | "email" | "subject" | "message";
type Status = "idle" | "sending" | "sent" | "error";

const fields: { id: Field; label: string; placeholder: string; type?: string; auto?: string; max: number }[] = [
  { id: "name", label: "Name", placeholder: "Jane Doe", auto: "name", max: 100 },
  { id: "email", label: "Email", placeholder: "jane@company.com", type: "email", auto: "email", max: 254 },
  { id: "subject", label: "Subject", placeholder: "A role, project or idea", max: 150 },
  { id: "message", label: "Message", placeholder: "Tell me about the challenge…", max: 3000 },
];

const errors: Record<Field, string> = {
  name: "Enter your name.",
  email: "Enter a valid email.",
  subject: "Enter a subject.",
  message: "Enter your message.",
};

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Contact form — sends through EmailJS, with a honeypot and inline validation. */
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [invalid, setInvalid] = useState<Field[]>([]);
  const [status, setStatus] = useState<Status>("idle");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const el = form.current!;
    const data = new FormData(el);
    setStatus("idle");

    // bots fill every field; people never see this one
    if (String(data.get("website") || "")) {
      el.reset();
      setStatus("sent");
      return;
    }

    const values = Object.fromEntries(fields.map((f) => [f.id, String(data.get(f.id) || "").trim()])) as Record<Field, string>;
    const bad = fields.map((f) => f.id).filter((k) => !values[k] || (k === "email" && !validEmail(values.email)));
    setInvalid(bad);
    if (bad.length) {
      el.querySelector<HTMLElement>(`#${bad[0]}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const emailjs = (await import("@emailjs/browser")).default;
      await emailjs.send(
        site.emailjs.serviceId,
        site.emailjs.templateId,
        {
          from_name: values.name,
          from_email: values.email,
          subject: values.subject,
          message: values.message,
        },
        { publicKey: site.emailjs.publicKey, limitRate: { id: "portfolio-contact", throttle: 10000 } },
      );
      el.reset();
      setStatus("sent");
    } catch (err) {
      console.warn("EmailJS send failed:", err);
      setStatus("error");
    }
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="relative" aria-label="Contact form">
      <p className="label mb-2 flex items-center justify-between text-muted">
        <span>New message</span>
        <span className="text-emerald">● Secure · EmailJS</span>
      </p>

      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {fields.map((f) => {
        const isBad = invalid.includes(f.id);
        const Tag = f.id === "message" ? "textarea" : "input";
        return (
          <div key={f.id} className="field" data-invalid={isBad}>
            <label htmlFor={f.id} className="label text-muted">
              {f.label}
            </label>
            <Tag
              id={f.id}
              name={f.id}
              type={Tag === "input" ? (f.type ?? "text") : undefined}
              autoComplete={f.auto}
              maxLength={f.max}
              placeholder={f.placeholder}
              required
              rows={Tag === "textarea" ? 4 : undefined}
              aria-invalid={isBad}
              aria-describedby={isBad ? `${f.id}-error` : undefined}
              onInput={() => isBad && setInvalid((v) => v.filter((x) => x !== f.id))}
            />
            {isBad && (
              <span id={`${f.id}-error`} className="label text-[#ff8a8a]">
                {errors[f.id]}
              </span>
            )}
          </div>
        );
      })}

      <div className="mt-8 flex flex-wrap items-center gap-6">
        <button type="submit" className="btn-line" disabled={status === "sending"} data-magnetic data-cursor>
          {status === "sending" ? "Sending…" : "Send message"} <span className="arrow" aria-hidden>↗</span>
        </button>
        <div aria-live="polite" role="status" className="label">
          {status === "sent" && <span className="text-emerald">✓ Message sent. I’ll get back to you soon.</span>}
        </div>
      </div>
      {status === "error" && (
        <p role="alert" className="label mt-5 normal-case tracking-normal text-[#ff8a8a]">
          ✗ Could not send. Email me at{" "}
          <a href={`mailto:${site.email}`} className="link-u text-bone">
            {site.email}
          </a>
          .
        </p>
      )}
    </form>
  );
}
