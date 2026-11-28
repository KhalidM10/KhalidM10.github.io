"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import RollText from "@/components/ui/RollText";
import { CONCEPT_NOTICE, projects } from "@/content/projects";
import {
  useDialogA11y,
  useDialogSwap,
  useDialogTransition,
  type OpenVia,
} from "@/components/dialog/useDialogShell";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

export type { OpenVia };

type Props = {
  index: number | null;
  via: OpenVia;
  onClose: () => void;
  onNavigate: (i: number) => void;
};

/**
 * Full-screen project detail. Explains each concept, its design goals and
 * imagined functionality — and is explicit that it is an AI-generated
 * concept demonstration.
 */
export default function ProjectDialog({ index, via, onClose, onNavigate }: Props) {
  const open = index !== null;
  // content stays put during the close transition (state adjusted during render)
  const [shown, setShown] = useState(0);
  if (index !== null && index !== shown) setShown(index);
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  /* ------------------------------------------- open / close / swap */
  useDialogTransition(panel, scroller, index, via);
  useDialogA11y(open, panel, closeBtn, onClose);
  const go = useDialogSwap(content, scroller, onNavigate);

  /* ------------------------------------ entrance + in-dialog scroll */
  useIsoLayoutEffect(() => {
    if (!open || !content.current || prefersReducedMotion()) return;
    const sc = scroller.current!;
    const delay = via === "flip" ? 0.05 : via === "swap" ? 0.1 : 0.55;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay, defaults: { ease: "expo.out" } });
      tl.from(".dlg-title .roll-inner", { yPercent: 115, rotate: 8, duration: 1.4, stagger: 0.05 })
        .from(".dlg-hero-fade", { opacity: 0, y: 24, duration: 1.1, stagger: 0.08 }, 0.25)
        .from(".dlg-rule", { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, 0.2);
      if (via !== "flip") tl.from(".dlg-hero-img", { scale: 1.15, duration: 2.2 }, 0);

      // hero image drifts and dims as you scroll into the case study
      gsap.to(".dlg-hero-img", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { scroller: sc, trigger: ".dlg-hero", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".dlg-hero-copy", {
        yPercent: -40,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { scroller: sc, trigger: ".dlg-hero", start: "top top", end: "60% top", scrub: true },
      });

      gsap.utils.toArray<HTMLElement>(".dlg-reveal").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { scroller: sc, trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>(".dlg-list").forEach((list) => {
        gsap.from(list.children, {
          opacity: 0,
          x: -24,
          duration: 1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { scroller: sc, trigger: list, start: "top 85%", once: true },
        });
        gsap.from(list.querySelectorAll(".dlg-line"), {
          scaleX: 0,
          duration: 1.2,
          stagger: 0.08,
          ease: "expo.inOut",
          scrollTrigger: { scroller: sc, trigger: list, start: "top 85%", once: true },
        });
      });
    }, content);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [open, shown, via]);

  if (!mounted) return null;
  const p = projects[shown];
  const next = (shown + 1) % projects.length;
  const prev = (shown - 1 + projects.length) % projects.length;

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-dialog-title"
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      className="project-dialog invisible fixed inset-0 z-[95] bg-obsidian"
    >
      {/* top bar floats over the full-bleed hero */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-obsidian/85 to-transparent px-gutter pb-10 pt-5">
        <span className="label text-bone/80">
          <span className="text-emerald">{p.index}</span> — {p.category}
        </span>
        <button ref={closeBtn} type="button" onClick={onClose} className="label link-u text-bone" data-cursor>
          Close ✕
        </button>
      </div>

      <div ref={scroller} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain" data-lenis-prevent>
        <div ref={content}>
          {/* ------------------------------------------------- hero */}
          <header className="dlg-hero relative h-[100svh] overflow-hidden">
            <div className="dlg-hero-img absolute inset-0 will-change-transform">
              <Image src={p.image} alt={p.alt} fill unoptimized sizes="100vw" className="object-cover" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
            <div className="dlg-hero-copy absolute inset-x-0 bottom-0 px-gutter pb-[max(2.5rem,6vh)]">
              <p className="dlg-hero-fade label mb-6 inline-flex items-center gap-3 border border-emerald/50 bg-obsidian/50 px-3 py-2 text-emerald backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden />
                AI-generated concept demonstration
              </p>
              <h2 id="project-dialog-title" className="dlg-title display-xl">
                <RollText text={`${p.title}.`} accentLast />
              </h2>
              <div className="dlg-rule mt-8 h-px origin-left bg-line" />
              <div className="mt-5 flex items-center justify-between">
                <span className="dlg-hero-fade label text-muted">{p.category}</span>
                <span className="dlg-hero-fade label flex items-center gap-3 text-muted">
                  Scroll the case
                  <span className="relative block h-8 w-px overflow-hidden bg-line">
                    <span className="scroll-cue absolute inset-0 bg-emerald" />
                  </span>
                </span>
              </div>
            </div>
          </header>

          {/* ---------------------------------------------- content */}
          <article className="px-gutter pb-24 pt-16 md:pt-24">
            <div className="grid gap-10 lg:grid-cols-12">
              <p className="dlg-reveal statement !text-[clamp(1.5rem,2.8vw,2.6rem)] !leading-[1.15] text-bone lg:col-span-7">
                {p.summary}
              </p>
              <dl className="dlg-reveal label grid content-start gap-4 text-muted lg:col-span-4 lg:col-start-9">
                {[
                  ["Type", "Concept demonstration"],
                  ["Discipline", p.category],
                  ["Imagery", "AI-generated"],
                  ["Status", "Exploration — not launched"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 border-b border-line pb-3">
                    <dt>{k}</dt>
                    <dd className="text-right text-bone">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-20 grid gap-14 md:mt-28 md:grid-cols-2 md:gap-10">
              <section aria-labelledby="goals-h">
                <h3 id="goals-h" className="dlg-reveal label mb-6 text-emerald">
                  Design goals
                </h3>
                <ol className="dlg-list">
                  {p.goals.map((g, i) => (
                    <li key={g} className="relative grid grid-cols-[3rem_minmax(0,1fr)] py-5 text-bone/85">
                      <span className="dlg-line absolute inset-x-0 top-0 h-px origin-left bg-line" aria-hidden />
                      <span className="label pt-1 text-muted">0{i + 1}</span>
                      {g}
                    </li>
                  ))}
                </ol>
              </section>
              <section aria-labelledby="features-h">
                <h3 id="features-h" className="dlg-reveal label mb-6 text-emerald">
                  Imagined functionality
                </h3>
                <ul className="dlg-list">
                  {p.features.map((f) => (
                    <li key={f} className="relative grid grid-cols-[3rem_minmax(0,1fr)] py-5 text-bone/85">
                      <span className="dlg-line absolute inset-x-0 top-0 h-px origin-left bg-line" aria-hidden />
                      <span className="label pt-1 text-muted" aria-hidden>
                        —
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <p className="dlg-reveal mt-20 max-w-2xl border-l border-emerald pl-5 text-sm leading-relaxed text-muted">
              {p.title} is a fictional concept created for this portfolio. {CONCEPT_NOTICE} No users, results or
              business outcomes are implied.
            </p>

            <nav aria-label="Other concepts" className="dlg-reveal mt-20 grid gap-px border border-line bg-line sm:grid-cols-2">
              {[
                { i: prev, dir: "Previous" },
                { i: next, dir: "Next" },
              ].map(({ i, dir }) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => go(i)}
                  className={`roll-host group relative flex flex-col gap-3 overflow-hidden bg-obsidian p-6 text-left md:p-10 ${
                    dir === "Next" ? "sm:items-end sm:text-right" : ""
                  }`}
                  data-cursor={`${dir} case`}
                >
                  {/* preview image wipes in on hover */}
                  <span className="pointer-events-none absolute inset-0 opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-expo)] [transform:scale(1.08)] group-hover:opacity-35 group-hover:[transform:scale(1)]">
                    <Image src={projects[i].image} alt="" fill sizes="50vw" className="object-cover" />
                  </span>
                  <span className="label relative text-muted">{dir} concept</span>
                  <span className="relative font-display text-[clamp(2rem,4vw,3.6rem)] font-extrabold uppercase leading-none tracking-[-0.05em]">
                    <RollText text={projects[i].title} />
                  </span>
                </button>
              ))}
            </nav>
          </article>
        </div>
      </div>
    </div>,
    document.body,
  );
}
