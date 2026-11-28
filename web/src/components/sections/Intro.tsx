"use client";

import Image from "next/image";
import { useRef } from "react";
import Lines from "@/components/ui/Lines";
import SectionLabel from "@/components/ui/SectionLabel";
import { gsap, useGsap } from "@/lib/gsap";

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    // slow sculptural drift — rotation and depth, tied to time and scroll
    gsap.to(".sculpt-spin", { rotate: 8, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to(".sculpt-float", { y: -18, duration: 6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.fromTo(
      ".sculpt-depth",
      { yPercent: 18, scale: 0.9 },
      {
        yPercent: -14,
        scale: 1.05,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      },
    );

    // subtle pointer tilt on desktop
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    const el = root.current!;
    const rx = gsap.quickTo(".sculpt-tilt", "rotationX", { duration: 1.2, ease: "power3" });
    const ry = gsap.quickTo(".sculpt-tilt", "rotationY", { duration: 1.2, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 18);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  });

  return (
    <section
      ref={root}
      id="introduction"
      aria-labelledby="intro-title"
      className="relative overflow-hidden bg-obsidian px-gutter pb-[clamp(6rem,16vw,14rem)] pt-[clamp(7rem,14vw,12rem)]"
    >
      <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <SectionLabel index="01" title="Introduction" className="mb-12 md:mb-16" />
          <Lines
            as="h2"
            id="intro-title"
            className="statement text-bone"
            data-reveal="lines"
            label="Useful software has to survive contact with real people, devices, networks, budgets, and uncertainty."
            lines={[
              "Useful software has to",
              <>
                <span className="serif text-emerald">survive</span> contact with
              </>,
              "real people, devices,",
              "networks, budgets, and",
              <span key="u" className="serif text-muted">
                uncertainty.
              </span>,
            ]}
          />
          <div className="mt-14 grid gap-8 md:mt-20 md:grid-cols-[auto_minmax(0,30rem)] md:gap-16">
            <span className="label text-muted" data-reveal-fade>
              (The mind behind the code)
            </span>
            <p className="text-[1.05rem] leading-[1.75] text-bone/80" data-reveal-fade>
              I&apos;m Khalid, a software and AI engineer. I turn complex requirements into clear, resilient products
              for the web, mobile, and intelligent systems — and design for the conditions they will actually meet.
            </p>
          </div>
        </div>

        <div className="relative mx-auto w-[min(78vw,30rem)] lg:col-span-4 lg:w-full" aria-hidden>
          <div className="sculpt-depth will-change-transform [perspective:900px]">
            <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(0,217,139,0.28),rgba(6,61,43,0.2)_45%,transparent_70%)] blur-2xl" />
            <div className="sculpt-float will-change-transform">
              <div className="sculpt-tilt [transform-style:preserve-3d]">
                <div className="sculpt-spin">
                  <Image
                    src="/media/digital-sculpture.webp"
                    alt=""
                    width={1000}
                    height={1000}
                    sizes="(min-width: 1024px) 30vw, 78vw"
                    className="relative h-auto w-full brightness-[1.75] contrast-[1.08] saturate-[1.15] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
                  />
                </div>
              </div>
            </div>
          </div>
          <p className="label mt-6 flex justify-between text-muted">
            <span>Object — 001</span>
            <span>Form study</span>
          </p>
        </div>
      </div>
    </section>
  );
}
