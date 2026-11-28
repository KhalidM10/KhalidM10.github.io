"use client";

import { useRef } from "react";
import Lines from "@/components/ui/Lines";
import SectionLabel from "@/components/ui/SectionLabel";
import { gsap, ScrollTrigger, useGsap } from "@/lib/gsap";

const stages = [
  { n: "01", t: "Question", d: "Start from real people, devices, networks and budgets — not the ideal version of the product." },
  { n: "02", t: "Design", d: "Shape the information architecture, APIs and data flows so the system stays understandable after launch." },
  { n: "03", t: "Build", d: "Typed, tested implementation, with conservative fallbacks wherever a model or a network can fail." },
  { n: "04", t: "Deliver", d: "Production QA, CI, deployment and observability — then improve from what real use shows." },
];

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    const items = gsap.utils.toArray<HTMLElement>(".stage");
    if (reduced) {
      // still communicate progress, without motion
      items.forEach((el) =>
        ScrollTrigger.create({ trigger: el, start: "top 65%", end: "bottom 35%", toggleClass: "is-active" }),
      );
      gsap.set(".process-line", { scaleY: 1 });
      return;
    }

    gsap.fromTo(
      ".process-line",
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: ".process-list", start: "top 60%", end: "bottom 60%", scrub: 0.6 },
      },
    );

    items.forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", toggleClass: "is-active" });
      gsap.from(el.querySelectorAll(".line-inner"), {
        yPercent: 110,
        duration: 1.3,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
      gsap.from(el.querySelector(".stage-desc"), {
        opacity: 0,
        y: 20,
        duration: 1.2,
        delay: 0.2,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
    });
  });

  return (
    <section
      ref={root}
      id="process"
      aria-labelledby="process-title"
      className="relative overflow-hidden bg-obsidian px-gutter py-[clamp(6rem,12vw,11rem)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[20vw] top-1/3 h-[60vw] w-[60vw] rounded-full bg-[radial-gradient(circle,rgba(6,61,43,0.35),transparent_65%)]"
      />
      <div className="grid gap-16 lg:grid-cols-12">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)] lg:col-span-5 lg:self-start">
          <SectionLabel index="06" title="Process" className="mb-12" />
          <Lines
            as="h2"
            id="process-title"
            className="display-md"
            data-reveal="lines"
            label="From question to delivery."
            lines={[
              "From",
              <span key="c" className="text-muted">
                question
              </span>,
              <>
                to <span className="serif text-emerald">delivery.</span>
              </>,
            ]}
          />
          <p className="mt-10 max-w-sm text-bone/70" data-reveal-fade>
            Four stages I return to on every build — not a rigid checklist, but a loop that keeps the product honest
            about the conditions it will actually meet.
          </p>
        </div>

        <ol className="process-list relative lg:col-span-6 lg:col-start-7">
          {/* rail + drawn line */}
          <span aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-line" />
          <span
            aria-hidden
            className="process-line absolute bottom-0 left-[7px] top-0 w-px origin-top bg-emerald shadow-[0_0_10px_rgba(0,217,139,0.6)]"
          />
          {stages.map((s) => (
            <li key={s.n} className="stage relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 pb-20 last:pb-0 md:pb-28">
              <span
                aria-hidden
                className="stage-dot relative z-10 mt-3 h-[15px] w-[15px] rounded-full border border-muted/60 bg-obsidian"
              />
              <div>
                <p className="stage-num label mb-4 text-muted">Stage — {s.n}</p>
                <h3 className="stage-title font-display text-[clamp(3rem,7.5vw,7rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.055em] text-bone/35">
                  <span className="line-mask">
                    <span className="line-inner">{s.t}</span>
                  </span>
                </h3>
                <p className="stage-desc mt-6 max-w-md text-[1.02rem] leading-relaxed text-bone/75">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
