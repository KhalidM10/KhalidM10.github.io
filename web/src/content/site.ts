/**
 * Personal details used across the site. Everything here is real; nothing is
 * invented. Edit this file to change what the site says about you.
 */

export const site = {
  name: "Khalid Rabe",
  fullName: "Khalid Mohamed Rabe",
  role: "Software engineer",
  url: "https://khalidm10.github.io",

  /** One sentence, used in the hero and in search results. */
  line: "I build web apps and AI tools that keep working when the network, the phone or the model doesn't.",

  basedIn: "Istanbul",
  from: "Nairobi",
  languages: ["English", "Swahili", "Somali", "Arabic"],
  availability: "Open to software engineering and applied-AI roles, and to freelance work.",

  email: "lidumoha9@gmail.com",
  whatsapp: { href: "https://wa.me/905057612920", display: "+90 505 761 29 20" },
  github: { href: "https://github.com/KhalidM10", handle: "KhalidM10" },
  linkedin: { href: "https://www.linkedin.com/in/khalid-rabe-668216280/", handle: "khalid-rabe" },
  resume: { href: "/output/pdf/khalid-mohamed-rabe-resume.pdf", filename: "Khalid-Mohamed-Rabe-Resume.pdf" },

  /**
   * Your real photo. Put the file in web/public/media/ and set the path, e.g.
   *   photo: { src: "/media/khalid.jpg", alt: "Khalid Rabe in Istanbul", width: 1200, height: 1500 },
   * While it is null the About section shows a typographic card instead.
   */
  photo: null as null | { src: string; alt: string; width: number; height: number },

  /** EmailJS (client-side keys are public by design). */
  emailjs: {
    publicKey: "hQ7MetsDwq9-q6rHt",
    serviceId: "service_i6mjqpg",
    templateId: "template_8vas6bm",
  },
} as const;

export const nav = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
] as const;

export const experience = [
  {
    time: "2024 – now",
    title: "Independent software developer",
    text: "Websites, web apps and AI tools for clients, from the first conversation to deployment.",
  },
  {
    time: "2023 – 2024",
    title: "Software development intern",
    text: "Maintenance, code review and shared workflows on a product in active development.",
  },
  {
    time: "2022 – 2026",
    title: "BSc Software Development, Istanbul Aydın University",
    text: "AI, cloud computing, mobile development, testing, algorithms and system design.",
  },
] as const;

export const stack = [
  "TypeScript",
  "React",
  "Next.js",
  "React Native",
  "Python",
  "FastAPI",
  "NestJS",
  "PostgreSQL",
  "Redis",
  "Docker",
] as const;
