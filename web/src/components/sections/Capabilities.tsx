"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import Lines from "@/components/ui/Lines";
import SectionLabel from "@/components/ui/SectionLabel";
import LazyVideo from "@/components/ui/LazyVideo";
import NeuralField from "@/components/visuals/NeuralField";
import { gsap, useGsap } from "@/lib/gsap";

type Cap = { n: string; key: string; title: [string, string]; text: string; tags: string; visual: ReactNode };

const caps: Cap[] = [
  {
    n: "01",
    key: "product",
    title: ["Product", "engineering"],
    text: "Responsive products from information architecture to tested implementation, with accessibility and real user paths as core requirements.",
    tags: "React · TypeScript · APIs",
    visual: (
      <Image
        src="/media/capability-software.webp"
        alt=""
        fill
        sizes="(min-width: 1024px) 35vw, 100vw"
        className="object-cover object-center"
      />
    ),
  },
  {
    n: "02",
    key: "ai",
    title: ["Applied AI", "& data"],
    text: "Model capability turned into dependable behaviour: evaluation, conservative fallbacks, semantic retrieval, OCR, explicit uncertainty.",
    tags: "Python · ML · Search",
    visual: (
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_50%,rgba(6,61,43,0.55),transparent_75%)]">
        <NeuralField />
      </div>
    ),
  },
  {
    n: "03",
    key: "systems",
    title: ["Systems", "& delivery"],
    text: "Services, queues, databases, observability, CI and deployment structured so the system stays understandable after launch.",
    tags: "FastAPI · Docker · Cloud",
    visual: (
      <LazyVideo
        src="/media/capability-experiences.mp4"
        poster="/media/capability-experiences.webp"
        className="absolute inset-0 h-full w-full object-cover"
      />
    ),
  },
  {
    n: "04",
    key: "mobile",
    title: ["Mobile", "development"],
    text: "Device-conscious interfaces with focused flows and resilient state — built for mobile, not compressed from desktop.",
    tags: "Flutter · Dart · Kotlin",
    visual: (
      <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_45%,rgba(0,217,139,0.18),transparent_70%)]">
        <span className="signal-ring" />
        <span className="signal-ring [animation-delay:1.6s]" />
        <span className="signal-ring [animation-delay:3.2s]" />
        <span className="absolute left-1/2 top-[46%] h-[13rem] w-[7.5rem] -translate-x-1/2 -translate-y-1/2 rounded-[1.6rem] border border-bone/40 bg-obsidian/60 shadow-[0_0_60px_rgba(0,217,139,0.25)]">
          <span className="absolute left-1/2 top-2.5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-bone/25" />
          <span className="absolute inset-x-3 top-8 h-12 rounded-md bg-emerald/25" />
          <span className="absolute inset-x-3 top-[5.6rem] h-1.5 rounded-full bg-bone/25" />
          <span className="absolute left-3 right-8 top-[6.6rem] h-1.5 rounded-full bg-bone/15" />
          <span className="absolute inset-x-3 bottom-4 h-7 rounded-full bg-emerald/70" />
        </span>
      </div>
    ),
  },
];

export default function Capabilities() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    gsap.from(".cap-panel", {
      opacity: 0,
      y: 60,
      duration: 1.4,
      stagger: 0.12,
      ease: "expo.out",
      scrollTrigger: { trigger: ".cap-grid", start: "top 82%", once: true },
    });

    if (!fine) return;
    const panels = gsap.utils.toArray<HTMLElement>(".cap-panel");
    const offs = panels.map((panel) => {
      const inner = panel.querySelector(".cap-visual-inner");
      const xTo = gsap.quickTo(inner, "x", { duration: 1.4, ease: "power3" });
      const yTo = gsap.quickTo(inner, "y", { duration: 1.4, ease: "power3" });
      const move = (e: PointerEvent) => {
        const r = panel.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width - 0.5) * -28);
        yTo(((e.clientY - r.top) / r.height - 0.5) * -20);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      panel.addEventListener("pointermove", move);
      panel.addEventListener("pointerleave", leave);
      return () => {
        panel.removeEventListener("pointermove", move);
        panel.removeEventListener("pointerleave", leave);
      };
    });
    return () => offs.forEach((f) => f());
  });

  return (
    <section
      ref={root}
      id="capabilities"
      aria-labelledby="cap-title"
      className="relative bg-obsidian px-gutter py-[clamp(6rem,12vw,11rem)]"
    >
      <div className="mb-16 grid gap-10 md:mb-24 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <SectionLabel index="03" title="Capabilities" className="mb-12" />
          <Lines
            as="h2"
            id="cap-title"
            className="display-lg"
            data-reveal="lines"
            label="Capabilities, built around outcomes."
            lines={[
              "Built",
              <span key="a" className="pl-[0.6em] text-muted">
                around
              </span>,
              <span key="o" className="serif text-emerald">
                outcomes.
              </span>,
            ]}
          />
        </div>
        <p className="max-w-sm text-bone/70 lg:col-span-4 lg:justify-self-end" data-reveal-fade>
          Four disciplines I move between — from interface and APIs to data flows, evaluation, testing, and delivery.
        </p>
      </div>

      <ul className="cap-grid flex flex-col gap-4 lg:h-[min(82vh,52rem)] lg:flex-row lg:gap-3">
        {caps.map((c) => (
          <li
            key={c.n}
            data-cap={c.key}
            className="cap-panel group relative isolate flex min-h-[34rem] flex-1 flex-col justify-between overflow-hidden border border-line bg-deep p-6 md:p-8 lg:min-h-0"
          >
            {/* background visual */}
            <div className="cap-visual absolute inset-0 -z-10 opacity-45 [filter:saturate(0.9)]" aria-hidden>
              <div className="cap-visual-inner absolute inset-[-4%] will-change-transform">{c.visual}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/10" />
            </div>
            {/* travelling emerald trace */}
            <span className="cap-trace absolute left-0 right-0 top-0 h-px bg-emerald shadow-[0_0_14px_rgba(0,217,139,0.8)]" aria-hidden />

            <div className="flex items-start justify-between">
              <span
                className="font-display text-[clamp(5rem,7.5vw,8.5rem)] font-extrabold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(241,242,237,0.35)] transition-[-webkit-text-stroke-color] duration-700 group-hover:[-webkit-text-stroke:1px_rgba(0,217,139,0.9)]"
                aria-hidden
              >
                {c.n}
              </span>
              <span className="label text-muted">
                {c.n} · {c.key}
              </span>
            </div>

            <div className="max-w-[30rem]">
              <Lines
                as="h3"
                className="font-display text-[clamp(1.9rem,2.3vw,2.6rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em]"
                data-reveal="lines"
                label={c.title.join(" ")}
                lines={c.title}
              />
              <p className="mt-5 text-[0.98rem] leading-relaxed text-bone/75">{c.text}</p>
              <p className="label mt-6 border-t border-line pt-4 text-emerald">{c.tags}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
