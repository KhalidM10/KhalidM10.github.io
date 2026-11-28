/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION — personal details used across the portfolio.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const site = {
  name: "Khalid Rabe",
  fullName: "Khalid Mohamed Rabe",
  firstName: "Khalid",
  role: "Software & AI Engineer",
  statement: "Software built to work beyond the demo.",
  positioning:
    "I turn complex requirements into clear, resilient products for the web, mobile, and intelligent systems.",
  location: "Istanbul, TR",
  roots: "Nairobi roots",
  /** IANA zone for the live clock in the hero and footer. */
  timeZone: "Europe/Istanbul",
  availability: "Open to work",

  url: "https://khalidm10.github.io",

  email: "lidumoha9@gmail.com",
  emailSubject: "Hello Khalid — let's talk",

  resume: {
    href: "/output/pdf/khalid-mohamed-rabe-resume.pdf",
    filename: "Khalid-Mohamed-Rabe-Resume.pdf",
  },

  socials: [
    { label: "GitHub", handle: "KhalidM10", href: "https://github.com/KhalidM10" },
    { label: "LinkedIn", handle: "khalid-rabe", href: "https://www.linkedin.com/in/khalid-rabe-668216280/" },
    { label: "WhatsApp", handle: "Message me", href: "https://wa.me/905057612920" },
  ],

  /** EmailJS (client-side keys are public by design). */
  emailjs: {
    publicKey: "hQ7MetsDwq9-q6rHt",
    serviceId: "service_i6mjqpg",
    templateId: "template_8vas6bm",
  },

  nav: [
    { label: "About", href: "#about" },
    { label: "Capabilities", href: "#capabilities" },
    { label: "Work", href: "#work" },
    { label: "Lab", href: "#concepts" },
    { label: "Experience", href: "#experience" },
    { label: "Contact", href: "#contact" },
  ],
} as const;

export const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}`;
