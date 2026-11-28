"use client";

import { useRef } from "react";
import Lines from "@/components/ui/Lines";
import LazyVideo from "@/components/ui/LazyVideo";
import { scrollToTarget } from "@/components/providers/SmoothScroll";
import { gsap, useGsap } from "@/lib/gsap";

export default function Closer() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    // emerges from darkness, then a slow push-in for depth
    gsap.fromTo(
      ".closer-veil",
      { autoAlpha: 1 },
      {
        autoAlpha: 0,
        ease: "power1.out",
        scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 15%", scrub: true },
      },
    );
    gsap.fromTo(
      ".closer-media",
      { scale: 1.18 },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
    gsap.from(".closer-title .line-inner", {
      yPercent: 115,
      stagger: 0.12,
      duration: 1.6,
      ease: "expo.out",
      scrollTrigger: { trigger: ".closer-title", start: "top 85%", once: true },
    });
    gsap.from(".closer-cta > *", {
      opacity: 0,
      y: 24,
      stagger: 0.1,
      duration: 1.2,
      scrollTrigger: { trigger: ".closer-cta", start: "top 92%", once: true },
    });
  });

  return (
    <section
      ref={root}
      id="closing"
      aria-labelledby="closer-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-obsidian px-gutter pb-[max(2.5rem,6vh)] pt-32"
    >
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="closer-media absolute inset-0 will-change-transform">
          <LazyVideo
            src="/media/the-closer.mp4"
            mobileSrc="/media/the-closer-720.mp4"
            poster="/media/closer-reference.webp"
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          />
        </div>
        {/* light sweep across the screens */}
        <div className="absolute inset-0 overflow-hidden mix-blend-screen">
          <div className="light-sweep absolute inset-y-0 left-0 w-[22%] bg-gradient-to-r from-transparent via-emerald/12 to-transparent" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_40%,transparent_30%,rgba(5,7,6,0.75)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-obsidian via-obsidian/75 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-obsidian to-transparent" />
        <div className="closer-veil absolute inset-0 bg-obsidian opacity-0" />
      </div>

      <p className="label absolute left-[var(--gutter)] top-28 hidden text-muted md:block">
        <span className="text-emerald">08</span> — The final walk
      </p>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <Lines
          as="h2"
          id="closer-title"
          className="closer-title display-lg lg:col-span-8"
          label="Have a problem worth solving?"
          lines={[
            "Have a problem",
            <span key="w" className="text-muted">
              worth
            </span>,
            <span key="s" className="serif text-emerald">
              solving?
            </span>,
          ]}
        />
        <div className="closer-cta flex flex-col gap-8 lg:col-span-4 lg:pb-3">
          <p className="max-w-sm text-[1.02rem] leading-relaxed text-bone/80">
            A product to ship, a system to untangle, or a role to fill — tell me where it needs to go.
          </p>
          <div>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#contact");
              }}
              className="btn-line"
              data-magnetic
              data-cursor
            >
              Start a conversation <span className="arrow" aria-hidden>→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
