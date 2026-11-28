import { site } from "@/content/site";

/** Contact form: inline validation, a honeypot, and EmailJS loaded only on Send. */

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function initContact() {
  const form = document.querySelector<HTMLFormElement>("[data-contact]");
  if (!form) return;
  const status = form.querySelector<HTMLElement>("[data-contact-status]")!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-error]")];

  const clear = (f: HTMLInputElement | HTMLTextAreaElement) => {
    f.removeAttribute("aria-invalid");
    f.removeAttribute("aria-describedby");
    f.parentElement?.classList.remove("is-bad");
    f.parentElement?.querySelector(".field-error")?.remove();
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    const data = new FormData(form);

    // bots fill every field; people never see this one
    if (String(data.get("website") || "")) {
      form.reset();
      status.textContent = "Sent. I'll reply by email.";
      return;
    }

    const bad = fields.filter((f) => {
      clear(f);
      const v = f.value.trim();
      return !v || (f.name === "email" && !validEmail(v));
    });
    for (const f of bad) {
      const msg = document.createElement("span");
      msg.className = "field-error";
      msg.id = `e-${f.name}`;
      msg.textContent = f.dataset.error ?? "Check this field.";
      f.parentElement?.classList.add("is-bad");
      f.setAttribute("aria-invalid", "true");
      f.setAttribute("aria-describedby", msg.id);
      f.after(msg);
    }
    if (bad.length) {
      bad[0].focus();
      return;
    }

    button.disabled = true;
    button.textContent = "Sending…";
    try {
      const emailjs = (await import("@emailjs/browser")).default;
      const v = (k: string) => String(data.get(k) || "").trim();
      await emailjs.send(
        site.emailjs.serviceId,
        site.emailjs.templateId,
        { from_name: v("name"), from_email: v("email"), subject: v("subject"), message: v("message") },
        { publicKey: site.emailjs.publicKey, limitRate: { id: "portfolio-contact", throttle: 10000 } },
      );
      form.reset();
      status.textContent = "Sent. I'll reply by email.";
    } catch (err) {
      console.warn("EmailJS send failed:", err);
      status.innerHTML = "";
      status.append("That didn't send. Email me directly at ");
      const a = document.createElement("a");
      a.href = `mailto:${site.email}`;
      a.textContent = site.email;
      status.append(a, ".");
    } finally {
      button.disabled = false;
      button.textContent = "Send message";
    }
  });

  fields.forEach((f) => f.addEventListener("input", () => clear(f)));
}

export function initCopy() {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((b) => {
    b.addEventListener("click", async () => {
      const text = b.dataset.copy!;
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = "Copied";
        window.setTimeout(() => (b.textContent = "Copy"), 1800);
      } catch {
        window.location.href = `mailto:${text}`;
      }
    });
  });
}
