/**
 * Selected work — all three projects are fictional, AI-generated concept
 * demonstrations created for this portfolio. They are not clients, launched
 * products or paid projects, and no results or metrics are claimed.
 */

export type Project = {
  slug: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  alt: string;
  /** How wide the panel is in the desktop horizontal gallery (vw). */
  panelWidth: number;
  goals: string[];
  features: string[];
};

export const CONCEPT_NOTICE =
  "AI-generated concept demonstration — not a client, launched product or commercial project.";

export const projects: Project[] = [
  {
    slug: "aether",
    index: "01",
    title: "Aether",
    category: "AI / Product Concept",
    summary:
      "A concept for an intelligent productivity platform designed to bring workflows, information, and AI-assisted tools into one focused environment.",
    image: "/media/project-aether.webp",
    alt: "A dark productivity dashboard on a desktop monitor, with an emerald AI core visualisation, workflow diagram and focus insights.",
    panelWidth: 62,
    goals: [
      "Bring scattered workflows, notes and information into one calm, focused workspace.",
      "Make AI assistance transparent — suggestions that are easy to accept, edit or ignore.",
      "Use a restrained, dark interface so attention stays on the work, not the tool.",
    ],
    features: [
      "A unified daily view that combines tasks, schedule and recent activity.",
      "An assistant panel that summarises context and drafts possible next steps.",
      "Visual workflow maps that show how tasks and people connect.",
      "Personal focus reflections designed for the user, not for reporting.",
    ],
  },
  {
    slug: "noir",
    index: "02",
    title: "Noir",
    category: "Digital Commerce / Brand Concept",
    summary:
      "A luxury digital commerce concept exploring immersive storytelling, premium product presentation, and cinematic online shopping.",
    image: "/media/project-noir.webp",
    alt: "A matte black fragrance bottle on a dark stone plinth, lit by a narrow beam of emerald light.",
    panelWidth: 50,
    goals: [
      "Explore how cinematic pacing can shape the way a product is presented online.",
      "Give a single object the space and atmosphere of a campaign film.",
      "Keep the path to purchase clear without breaking the mood.",
    ],
    features: [
      "Scroll-driven product reveals with controlled light and depth.",
      "Editorial chapters covering notes, materials and craft.",
      "A minimal, distraction-free checkout flow.",
      "Responsive art direction that recomposes scenes for mobile.",
    ],
  },
  {
    slug: "nexus",
    index: "03",
    title: "Nexus",
    category: "IoT / Connected Systems Concept",
    summary:
      "A connected-systems concept exploring the relationship between smart devices, data, and intelligent environments.",
    image: "/media/project-nexus.webp",
    alt: "A smooth black hub device with an emerald light ring, at the centre of a network of glowing connection lines.",
    panelWidth: 58,
    goals: [
      "Explore how devices, data and spaces could feel like one connected system.",
      "Make invisible device activity understandable at a glance.",
      "Design calm technology — present when needed, quiet otherwise.",
    ],
    features: [
      "A central hub that coordinates nearby sensors and devices.",
      "A live network map showing devices and the data moving between them.",
      "Automation rules written and read in plain language.",
      "Environment-level views instead of device-by-device controls.",
    ],
  },
];
