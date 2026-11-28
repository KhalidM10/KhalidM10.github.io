"use client";

import { useRef } from "react";
import Lines from "@/components/ui/Lines";
import SectionLabel from "@/components/ui/SectionLabel";
import { experience } from "@/content/work";
import { site } from "@/config/site";
import { gsap, useGsap } from "@/lib/gsap";

/** Experience as a log: a drawn rail, rows that type themselves in. */
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    gsap.fromTo(
      ".exp-rail",
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: ".exp-list", start: "top 75%", end: "bottom 60%", scrub: 0.6 },
      },
    );
    gsap.utils.toArray<HTMLElement>(".exp-row").forEach((row) => {
      gsap
        .timeline({ scrollTrigger: { trigger: row, start: "top 85%", once: true } })
        .from(row.querySelector(".exp-dot"), { scale: 0, duration: 0.8, ease: "back.out(3)" })
        .from(row.querySelectorAll(".line-inner"), { yPercent: 110, duration: 1.2, ease: "expo.out" }, 0.05)
        .from(row.querySelectorAll(".exp-fade"), { opacity: 0, x: -16, duration: 1, stagger: 0.08, ease: "expo.out" }, 0.15);
    });
  });

  return (
    <section
      ref={root}
      id="experience"
      aria-labelledby="exp-title"
      className="relative overflow-hidden bg-deep px-gutter py-[clamp(6rem,12vw,11rem)]"
    >
      <div className="hairline absolute inset-x-0 top-0" />
      <div className="grid gap-16 lg:grid-cols-12">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)] lg:col-span-5 lg:self-start">
          <SectionLabel index="07" title="Experience" className="mb-12" />
          <Lines
            as="h2"
            id="exp-title"
            className="display-md"
            data-reveal="lines"
            label="Experience log."
            lines={[
              "Experience",
              <span key="l" className="serif text-emerald">
                log.
              </span>,
            ]}
          />
          <a
            href={site.resume.href}
            download={site.resume.filename}
            className="btn-line mt-12"
            data-magnetic
            data-cursor
          >
            Download the CV <span className="arrow" aria-hidden>↓</span>
          </a>
        </div>

        <ol className="exp-list relative lg:col-span-7">
          <span aria-hidden className="absolute bottom-0 left-[5px] top-2 w-px bg-line" />
          <span
            aria-hidden
            className="exp-rail absolute bottom-0 left-[5px] top-2 w-px origin-top bg-emerald shadow-[0_0_10px_rgba(0,217,139,0.6)]"
          />
          {experience.map((e) => (
            <li key={e.title} className="exp-row relative grid grid-cols-[2rem_minmax(0,1fr)] pb-14 last:pb-0 md:pb-16">
              <span aria-hidden className="exp-dot relative z-10 mt-2 h-[11px] w-[11px] rounded-full border border-emerald bg-obsidian" />
              <div>
                <p className="exp-fade label mb-3 flex flex-wrap items-center gap-3">
                  <time className="text-bone">{e.time}</time>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 ${
                      e.level === "Work"
                        ? "border-emerald/50 text-emerald"
                        : e.level === "Edu"
                          ? "border-bone/30 text-bone/80"
                          : "border-line text-muted"
                    }`}
                  >
                    {e.level}
                  </span>
                </p>
                <h3 className="font-display text-[clamp(1.7rem,3.2vw,3rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.025em]">
                  <span className="line-mask">
                    <span className="line-inner">{e.title}</span>
                  </span>
                </h3>
                <p className="exp-fade mt-4 max-w-xl text-[1rem] leading-relaxed text-bone/70">{e.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
