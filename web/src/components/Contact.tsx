import { site } from "@/content/site";
import ContactForm from "./ContactForm";

export default function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="section-head">
        <h2 id="contact-title">Contact</h2>
        <p>{site.availability}</p>
      </div>
      <div className="contact-grid">
        <div className="contact-direct">
          <p className="contact-email">
            <a href={`mailto:${site.email}`}>{site.email}</a> <button type="button" className="copy" data-copy={site.email} aria-live="polite">
              Copy
            </button>
          </p>
          <ul className="contact-links">
            <li>
              <span>WhatsApp</span>
              <a href={site.whatsapp.href} target="_blank" rel="noopener">
                {site.whatsapp.display}
              </a>
            </li>
            <li>
              <span>GitHub</span>
              <a href={site.github.href} target="_blank" rel="noopener">
                {site.github.handle}
              </a>
            </li>
            <li>
              <span>LinkedIn</span>
              <a href={site.linkedin.href} target="_blank" rel="noopener">
                {site.linkedin.handle}
              </a>
            </li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
