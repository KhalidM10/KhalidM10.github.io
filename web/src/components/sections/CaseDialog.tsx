"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import RollText from "@/components/ui/RollText";
import WorkPreview from "@/components/sections/WorkPreview";
import { work, type Block } from "@/content/work";
import { rich } from "@/lib/rich";
import {
  useDialogA11y,
  useDialogSwap,
  useDialogTransition,
  type OpenVia,
} from "@/components/dialog/useDialogShell";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

type Props = {
  index: number | null;
  via: OpenVia;
  onClose: () => void;
  onNavigate: (i: number) => void;
};

/** Full-screen case study for a real project. */
export default function CaseDialog({ index, via, onClose, onNavigate }: Props) {
  const open = index !== null;
  const [shown, setShown] = useState(0);
  if (index !== null && index !== shown) setShown(index);
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useDialogTransition(panel, scroller, index, via);
  useDialogA11y(open, panel, closeBtn, onClose);
  const go = useDialogSwap(content, scroller, onNavigate);

  /* ------------------------------------ entrance + in-dialog scroll */
  useIsoLayoutEffect(() => {
    if (!open || !content.current || prefersReducedMotion()) return;
    const sc = scroller.current!;
    const delay = via === "swap" ? 0.1 : 0.55;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay, defaults: { ease: "expo.out" } })
        .from(".case-title .roll-inner", { yPercent: 115, rotate: 8, duration: 1.4, stagger: 0.03 })
        .from(".case-fade", { opacity: 0, y: 24, duration: 1.1, stagger: 0.07 }, 0.2)
        .from(".case-rule", { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, 0.15)
        .fromTo(
          ".case-preview",
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" },
          0.2,
        )
        .from(".case-preview-inner", { scale: 1.2, duration: 2, ease: "expo.out" }, 0.3);

      gsap.to(".case-preview-inner", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: { scroller: sc, trigger: ".case-head", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.utils.toArray<HTMLElement>(".dlg-reveal").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { scroller: sc, trigger: el, start: "top 90%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>(".dlg-list").forEach((list) => {
        gsap.from(list.children, {
          opacity: 0,
          x: -24,
          duration: 1,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { scroller: sc, trigger: list, start: "top 88%", once: true },
        });
        gsap.from(list.querySelectorAll(".dlg-line"), {
          scaleX: 0,
          duration: 1.2,
          stagger: 0.07,
          ease: "expo.inOut",
          scrollTrigger: { scroller: sc, trigger: list, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>(".case-h").forEach((h) => {
        gsap.from(h.querySelectorAll(".line-inner"), {
          yPercent: 110,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { scroller: sc, trigger: h, start: "top 90%", once: true },
        });
      });
    }, content);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [open, shown, via]);

  if (!mounted) return null;
  const w = work[shown];
  const next = (shown + 1) % work.length;
  const prev = (shown - 1 + work.length) % work.length;

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-dialog-title"
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      data-testid="case-dialog"
      className="project-dialog invisible fixed inset-0 z-[95] bg-obsidian"
    >
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-obsidian via-obsidian/80 to-transparent px-gutter pb-10 pt-5">
        <span className="label text-bone/80">
          <span className="text-emerald">{w.index}</span> — Case study
        </span>
        <button ref={closeBtn} type="button" onClick={onClose} className="label link-u text-bone" data-cursor>
          Close ✕
        </button>
      </div>

      <div ref={scroller} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain" data-lenis-prevent>
        <div ref={content}>
          {/* ------------------------------------------------- head */}
          <header className="case-head relative grid min-h-[100svh] content-end gap-12 px-gutter pb-16 pt-28 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div aria-hidden className="pointer-events-none absolute -left-[20vw] top-0 h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(6,61,43,0.45),transparent_65%)]" />
            <div className="relative lg:col-span-7">
              <p className="case-fade label mb-8 inline-flex items-center gap-3 text-muted">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${w.status === "live" ? "pulse relative bg-emerald" : w.status === "wip" ? "bg-bone/50" : "bg-emerald"}`}
                  aria-hidden
                />
                {w.badge}
                <span className="h-px w-8 bg-current opacity-40" aria-hidden />
                {w.categories.join(" · ")}
              </p>
              <h2
                id="case-dialog-title"
                className="case-title font-display text-[clamp(3.4rem,9vw,10rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.035em] [--wdth:70]"
              >
                <RollText text={`${w.title}.`} accentLast />
              </h2>
              <div className="case-rule mt-8 h-px origin-left bg-line" />
              <p className="case-fade mt-8 max-w-2xl text-[clamp(1.1rem,1.6vw,1.4rem)] leading-[1.5] text-bone/85">
                {w.lede}
              </p>
            </div>

            <div className="relative lg:col-span-5">
              <div className="case-preview relative aspect-[4/3] overflow-hidden border border-line">
                <div className="case-preview-inner absolute inset-0 will-change-transform">
                  <WorkPreview kind={w.preview} large />
                </div>
              </div>
              <dl className="case-fade label mt-6 grid gap-3 text-muted">
                {w.meta.map((m) => (
                  <div key={m.k} className="flex justify-between gap-6 border-b border-line pb-3">
                    <dt>{m.k}</dt>
                    <dd className="text-right normal-case tracking-normal text-bone">
                      {m.href ? (
                        <a href={m.href} target="_blank" rel="noopener noreferrer" className="link-u text-emerald" data-cursor>
                          {m.v} ↗<span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        m.v
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </header>

          {/* ---------------------------------------------- sections */}
          <article className="px-gutter pb-24">
            {w.sections.map((s, si) => (
              <section
                key={s.heading}
                className="grid gap-8 border-t border-line py-14 md:py-20 lg:grid-cols-12 lg:gap-10"
                aria-labelledby={`case-${w.slug}-${si}`}
              >
                <div className="lg:col-span-4">
                  <p className="label mb-4 text-emerald">{String(si + 1).padStart(2, "0")}</p>
                  <h3
                    id={`case-${w.slug}-${si}`}
                    className="case-h font-display text-[clamp(2rem,3.4vw,3.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em]"
                  >
                    <span className="line-mask">
                      <span className="line-inner">{s.heading}</span>
                    </span>
                  </h3>
                </div>
                <div className="space-y-7 lg:col-span-7 lg:col-start-6">
                  {s.blocks.map((b, bi) => (
                    <CaseBlock key={bi} block={b} />
                  ))}
                </div>
              </section>
            ))}

            <nav aria-label="Other case studies" className="dlg-reveal mt-10 grid gap-px border border-line bg-line sm:grid-cols-2">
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
                  <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_50%_100%,rgba(0,217,139,0.16),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                  <span className="label relative text-muted">{dir} case</span>
                  <span className="relative font-display text-[clamp(1.8rem,3.6vw,3.4rem)] font-extrabold uppercase leading-none tracking-[-0.03em]">
                    <RollText text={work[i].title} />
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

function CaseBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return <p className="dlg-reveal text-[1.06rem] leading-[1.75] text-bone/75">{rich(block.text)}</p>;
    case "list":
      return (
        <ul className="dlg-list">
          {block.items.map((item) => (
            <li key={item} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] py-5 leading-[1.7] text-bone/75">
              <span className="dlg-line absolute inset-x-0 top-0 h-px origin-left bg-line" aria-hidden />
              <span className="label pt-1.5 text-emerald" aria-hidden>
                ↳
              </span>
              <span>{rich(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "diagram":
      return (
        <pre
          aria-label={block.label}
          className="dlg-reveal overflow-x-auto border border-line bg-deep p-5 font-mono text-[0.78rem] leading-[1.7] text-emerald/90 md:p-7"
        >
          {block.text}
        </pre>
      );
    case "table":
      return (
        <div className="dlg-reveal border border-line" role="table" aria-label={block.label}>
          <div role="row" className="label grid grid-cols-2 border-b border-line px-5 py-3 text-muted">
            {block.head.map((h) => (
              <span key={h} role="columnheader">
                {h}
              </span>
            ))}
          </div>
          {block.rows.map((r) => (
            <div
              key={r.cells[0]}
              role="row"
              className={`grid grid-cols-2 border-b border-line px-5 py-4 last:border-b-0 ${r.best ? "bg-emerald/10 text-emerald" : "text-bone/80"}`}
            >
              {r.cells.map((c) => (
                <span key={c} role="cell" className="tabular-nums">
                  {c}
                </span>
              ))}
            </div>
          ))}
        </div>
      );
    case "figure":
      return (
        <figure className="dlg-reveal">
          <div className="relative aspect-[1425/891] overflow-hidden border border-line">
            <Image src={block.src} alt={block.alt} fill sizes="(min-width: 1024px) 55vw, 92vw" className="object-cover object-top" />
          </div>
          <figcaption className="label mt-3 text-muted">{block.caption}</figcaption>
        </figure>
      );
  }
}
