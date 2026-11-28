"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lines from "@/components/ui/Lines";
import RollText from "@/components/ui/RollText";
import SectionLabel from "@/components/ui/SectionLabel";
import WorkPreview from "@/components/sections/WorkPreview";
import CaseDialog from "@/components/sections/CaseDialog";
import type { OpenVia } from "@/components/dialog/useDialogShell";
import { work } from "@/content/work";
import { gsap, ScrollTrigger, prefersReducedMotion, useGsap } from "@/lib/gsap";

type Filter = "all" | "product" | "ai" | "systems";
const filters: Filter[] = ["all", "product", "ai", "systems"];
type Active = { index: number; via: OpenVia } | null;

/**
 * Real, shipped work as an editorial index. On desktop a preview card
 * follows the pointer and leans with its velocity; on touch the previews
 * sit inline. Each row opens a full case study.
 */
export default function Work() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<Active>(null);
  const [hovered, setHovered] = useState(-1);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const firstFilter = useRef(true);

  const open = useCallback((i: number, el: HTMLElement) => {
    lastTrigger.current = el;
    setActive({ index: i, via: "wipe" });
  }, []);
  const close = useCallback(() => {
    setActive(null);
    lastTrigger.current?.focus({ preventScroll: true });
  }, []);

  /* --------------------------------------------------------- motion */
  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    gsap.utils.toArray<HTMLElement>(".work-row").forEach((row) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 90%", once: true } });
      tl.from(row.querySelector(".work-row-line"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" })
        .from(row.querySelectorAll(".work-row-title .roll-inner"), { yPercent: 115, duration: 1.2, stagger: 0.018, ease: "expo.out" }, 0.15)
        .from(row.querySelectorAll(".work-row-fade"), { opacity: 0, y: 16, duration: 1, stagger: 0.06, ease: "expo.out" }, 0.3);
    });

    // floating preview — desktop, fine pointer only
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches;
    if (!fine || !float.current) return;
    const el = float.current;
    const list = root.current!.querySelector<HTMLElement>(".work-list")!;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
    const rTo = gsap.quickTo(el, "rotation", { duration: 0.9, ease: "power3" });
    let lastX = 0;
    let first = true;
    const move = (e: PointerEvent) => {
      if (first) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        first = false;
      }
      xTo(e.clientX);
      yTo(e.clientY);
      rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
    };
    const enter = () => gsap.to(el, { scale: 1, autoAlpha: 1, duration: 0.6, ease: "expo.out" });
    const leave = () => {
      first = true;
      setHovered(-1);
      gsap.to(el, { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: "expo.out" });
    };
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerenter", enter);
    list.addEventListener("pointerleave", leave);
    return () => {
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerenter", enter);
      list.removeEventListener("pointerleave", leave);
    };
  });

  /* ------------------------------------------------------- filtering */
  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    const rows = gsap.utils.toArray<HTMLElement>(".work-row", root.current);
    const reduced = prefersReducedMotion();
    rows.forEach((row) => {
      const cats = (row.dataset.categories || "").split(" ");
      const show = filter === "all" || cats.includes(filter);
      if (reduced) {
        row.hidden = !show;
        return;
      }
      if (show && row.hidden) {
        row.hidden = false;
        gsap.fromTo(
          row,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.25, ease: "expo.out", clearProps: "opacity,visibility,transform" },
        );
      } else if (!show && !row.hidden) {
        gsap.to(row, {
          autoAlpha: 0,
          y: -12,
          duration: 0.25,
          ease: "power2.in",
          onComplete: () => {
            row.hidden = true;
            ScrollTrigger.refresh();
          },
        });
      }
    });
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => window.clearTimeout(t);
  }, [filter]);

  const count = (f: Filter) => (f === "all" ? work.length : work.filter((w) => w.categories.includes(f)).length);

  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="relative bg-obsidian px-gutter py-[clamp(6rem,12vw,11rem)]">
      <div className="hairline absolute inset-x-0 top-0" />
      <div className="mb-14 grid gap-10 md:mb-20 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <SectionLabel index="04" title="Selected work" className="mb-12" />
          <Lines
            as="h2"
            id="work-title"
            className="display-lg"
            data-reveal="lines"
            label="Selected work."
            lines={[
              "Selected",
              <span key="w" className="serif text-emerald">
                work.
              </span>,
            ]}
          />
        </div>
        <div className="flex flex-col gap-8 lg:col-span-5 lg:items-end">
          <p className="max-w-sm text-bone/70 lg:text-right" data-reveal-fade>
            Five case studies — a live business, a distributed AI platform, health tech, an ML study, and a product in
            progress.
          </p>
          <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2" data-reveal-fade>
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`label rounded-full border px-4 py-2 transition-colors duration-500 ${
                  filter === f ? "border-emerald bg-emerald text-obsidian" : "border-line text-muted hover:border-bone/40 hover:text-bone"
                }`}
                data-cursor
              >
                {f} <sup className="ml-0.5 opacity-70">{count(f)}</sup>
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="work-list">
        {work.map((w, i) => (
          <li
            key={w.slug}
            data-categories={w.categories.join(" ")}
            className="work-row roll-host relative grid gap-5 py-8 md:py-10 lg:grid-cols-[4rem_minmax(0,1fr)_14rem_12rem_3.5rem] lg:items-center lg:gap-6"
            onPointerEnter={() => setHovered(i)}
          >
            <span className="work-row-line absolute inset-x-0 top-0 h-px origin-left bg-line" aria-hidden />
            <span className="work-row-fade label text-emerald">{w.index}</span>

            <h3 className="work-row-title font-display text-[clamp(2.3rem,4.8vw,5.4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.03em]">
              <button
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                data-cursor="Read case"
                aria-label={`${w.title} — read the case study`}
              >
                <RollText text={w.title} />
              </button>
            </h3>

            <p className="work-row-fade label flex items-center gap-2.5 text-bone">
              <span
                className={`relative h-1.5 w-1.5 rounded-full ${
                  w.status === "live" ? "pulse bg-emerald" : w.status === "wip" ? "bg-bone/40" : "bg-emerald/70"
                }`}
                aria-hidden
              />
              {w.badge}
            </p>
            <p className="work-row-fade label hidden text-muted lg:block">{w.stack.join(" · ")}</p>
            <span
              aria-hidden
              className="work-row-fade work-row-arrow hidden h-12 w-12 items-center justify-center rounded-full border border-line text-lg text-bone lg:flex"
            >
              →
            </span>

            {/* inline preview + summary for touch / narrow screens */}
            <div className="work-row-fade grid gap-4 lg:hidden">
              <div className="relative aspect-[16/10] overflow-hidden border border-line">
                <WorkPreview kind={w.preview} />
              </div>
              <p className="text-[0.95rem] leading-relaxed text-bone/70">{w.summary}</p>
              <p className="label text-muted">{w.stack.join(" · ")}</p>
            </div>
          </li>
        ))}
        <li aria-hidden className="h-px bg-line" />
      </ul>

      {/* pointer-following preview (desktop) */}
      <div
        ref={float}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[60] hidden aspect-[4/3] w-[26rem] overflow-hidden border border-emerald/30 bg-obsidian opacity-0 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] lg:block"
      >
        {work.map((w, i) => (
          <div
            key={w.slug}
            className="absolute inset-0 transition-[clip-path] duration-700 ease-[var(--ease-expo)]"
            style={{ clipPath: hovered === i ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
          >
            <WorkPreview kind={w.preview} />
          </div>
        ))}
        <span className="label absolute bottom-3 right-3 bg-obsidian/70 px-2 py-1 text-emerald backdrop-blur-sm">
          Read case ↗
        </span>
      </div>

      <CaseDialog
        index={active?.index ?? null}
        via={active?.via ?? "wipe"}
        onClose={close}
        onNavigate={(i) => setActive({ index: i, via: "swap" })}
      />
    </section>
  );
}
