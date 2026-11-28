import { site } from "./site";
import { visibleProjects } from "./work";

import type { Option, Screen } from "@/lib/ussd-core";

/** The portfolio as a USSD session: every menu, built from the same content as the site. */

export { USSD_CODE } from "@/lib/ussd-core";

const back = (to: string): Option => ({ key: "0", label: "Back", action: { go: to } });

const flatten = (s: string) => s.replace(/\*\*|`/g, "");

export const screens: Record<string, Screen> = {
  home: {
    body: `Karibu! ${site.name}\n${site.role}, ${site.basedIn}. From ${site.from}.`,
    options: [
      { key: "1", label: "Work", action: { go: "work" } },
      { key: "2", label: "About", action: { go: "about" } },
      { key: "3", label: "Contact", action: { go: "contact" } },
      { key: "4", label: "CV", action: { go: "cv" } },
      { key: "0", label: "Exit", action: { end: true } },
    ],
  },
  work: {
    body: "Work:",
    options: [
      ...visibleProjects.map((p, i) => ({ key: String(i + 1), label: p.short, action: { go: `p:${p.slug}` } })),
      back("home"),
    ],
  },
  about: {
    body: `From ${site.from}, in ${site.basedIn}. BSc Software Development, Istanbul Aydın Univ. Speaks ${site.languages.join(", ")}.`,
    options: [back("home")],
  },
  contact: {
    body: `Email: ${site.email}\nWhatsApp: ${site.whatsapp.display}`,
    options: [
      { key: "1", label: "Email me", action: { open: `mailto:${site.email}` } },
      { key: "2", label: "WhatsApp me", action: { open: site.whatsapp.href } },
      back("home"),
    ],
  },
  cv: {
    body: "My CV is a PDF. That needs data.",
    options: [{ key: "1", label: "Restore signal + open it", action: { open: site.resume.href, restore: true } }, back("home")],
  },
};

for (const p of visibleProjects) {
  screens[`p:${p.slug}`] = {
    body: `${p.title} (${p.status})\n${p.line}`,
    options: [
      { key: "1", label: "Has to survive", action: { go: `s:${p.slug}` } },
      { key: "2", label: "Built with", action: { go: `t:${p.slug}` } },
      { key: "3", label: "Full case study", action: { open: `/work/${p.slug}/`, restore: true } },
      back("work"),
    ],
  };
  screens[`s:${p.slug}`] = {
    body: `${flatten(p.survives.condition)}.\n${flatten(p.survives.how)}`,
    options: [back(`p:${p.slug}`)],
  };
  screens[`t:${p.slug}`] = { body: p.stack.join(", "), options: [back(`p:${p.slug}`)] };
}

/** Everything the browser needs for the USSD level, embedded in each page. */
export function ussdData() {
  return screens;
}
