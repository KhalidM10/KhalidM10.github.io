"use client";

import Image from "next/image";
import { useRef } from "react";
import Lines from "@/components/ui/Lines";
import SectionLabel from "@/components/ui/SectionLabel";
import { gsap, useGsap } from "@/lib/gsap";
import { site } from "@/config/site";

const meta = [
  { k: "Based in", v: `${site.location} // ${site.roots}` },
  { k: "Focus", v: "Product systems + applied AI" },
  { k: "Stack", v: "React · TypeScript · Python · FastAPI" },
  { k: "Shipped", v: "5 case studies, 1 live business" },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    // vertical mask reveal of the portrait frame
    gsap.fromTo(
      ".about-frame",
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.8,
        ease: "expo.inOut",
        scrollTrigger: { trigger: ".about-frame", start: "top 80%", once: true },
      },
    );
    gsap.fromTo(
      ".about-img",
      { scale: 1.3 },
      { scale: 1.08, duration: 2.2, ease: "expo.out", scrollTrigger: { trigger: ".about-frame", start: "top 80%", once: true } },
    );
    // restrained parallax
    gsap.fromTo(
      ".about-parallax",
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: ".about-frame", start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative bg-deep px-gutter py-[clamp(6rem,12vw,11rem)]"
    >
      <div className="hairline absolute inset-x-0 top-0" />
      <SectionLabel index="02" title="About" className="mb-14 md:mb-20" />

      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        {/* portrait — asymmetric, offset column */}
        <div className="lg:col-span-5 lg:pt-24">
          <figure className="relative">
            <div className="about-frame relative aspect-[1088/1456] w-full overflow-hidden bg-obsidian">
              <div className="about-parallax absolute inset-[-6%_0]">
                <Image
                  src="/media/about-portrait.webp"
                  alt="AI-rendered portrait: a figure in a black jacket lit by soft emerald light against a dark background."
                  fill
                  sizes="(min-width: 1024px) 40vw, 92vw"
                  className="about-img object-cover object-[50%_20%]"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/70 via-transparent to-transparent" />
            </div>
            <figcaption className="label mt-4 flex justify-between text-muted">
              <span>{site.name}</span>
              <span>Portrait — AI render</span>
            </figcaption>
          </figure>
        </div>

        <div className="flex flex-col justify-between gap-16 lg:col-span-6 lg:col-start-7">
          <div>
            <Lines
              as="h2"
              id="about-title"
              className="display-md text-bone"
              data-reveal="lines"
              label="Engineering with real-world context."
              lines={[
                "Engineering",
                <span key="w" className="text-muted">
                  with real-world
                </span>,
                <span key="c" className="serif text-emerald">
                  context.
                </span>,
              ]}
            />
            <div className="mt-12 space-y-6 text-[1.05rem] leading-[1.75] text-bone/80 md:mt-16 md:max-w-[34rem]" data-reveal-stagger>
              <p>
                I grew up in Nairobi and moved to Istanbul to study software development. Building across both taught
                me to question the ideal version of a product and design for the conditions it will actually meet.
              </p>
              <p>
                I move between product engineering and applied AI — from interface and APIs to data flows, evaluation,
                testing, and delivery.
              </p>
            </div>
            <a
              href={site.resume.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-line mt-10"
              data-magnetic
              data-cursor="Open"
            >
              Read the full résumé <span className="arrow" aria-hidden>↗</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>

          <dl className="grid border-t border-line" data-reveal-stagger>
            {meta.map((m) => (
              <div
                key={m.k}
                className="grid gap-2 border-b border-line py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline"
              >
                <dt className="label text-emerald">{m.k}</dt>
                <dd className="text-[0.98rem] text-bone">{m.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
