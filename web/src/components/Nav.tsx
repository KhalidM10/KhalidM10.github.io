"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { site } from "@/config/site";
import { lockScroll, scrollToTarget } from "@/components/providers/SmoothScroll";
import { gsap, onIntro, prefersReducedMotion } from "@/lib/gsap";

export default function Nav() {
  const bar = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // compact state on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // enter with the hero intro
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = bar.current;
    gsap.set(el, { yPercent: -100, autoAlpha: 0 });
    const off = onIntro(() =>
      gsap.to(el, { yPercent: 0, autoAlpha: 1, duration: 1.4, delay: 1.2, ease: "expo.out" }),
    );
    return () => {
      off();
      gsap.set(el, { clearProps: "all" });
    };
  }, []);

  // mobile menu: lock scroll, Esc to close, focus management
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const t = window.setTimeout(() => firstLink.current?.focus(), 350);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      menuBtn.current?.focus();
    };
  }, [open]);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const wasOpen = open;
    setOpen(false);
    // let the overlay release the scroll lock before travelling
    window.setTimeout(() => scrollToTarget(href), wasOpen ? 80 : 0);
    history.replaceState(null, "", href);
  };

  return (
    <>
      <a
        href="#main"
        className="label fixed left-4 top-4 z-[120] -translate-y-24 bg-emerald px-4 py-3 text-obsidian focus:translate-y-0"
      >
        Skip to content
      </a>

      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-[80] transition-[padding,background-color,border-color,backdrop-filter] duration-700 ease-[var(--ease-expo)] ${
          scrolled
            ? "border-b border-line bg-obsidian/70 py-3 backdrop-blur-md"
            : "border-b border-transparent bg-transparent py-6"
        }`}
      >
        <nav aria-label="Primary" className="flex items-center justify-between px-gutter">
          <a
            href="#top"
            onClick={(e) => go(e, "#top")}
            className="group flex items-center gap-2.5 font-display text-sm font-extrabold uppercase tracking-[0.02em]"
            data-cursor
            aria-label={`${site.name} — back to top`}
          >
            <span
              aria-hidden
              className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-[0.7rem] transition-colors duration-500 group-hover:border-emerald group-hover:bg-emerald group-hover:text-obsidian"
            >
              K
            </span>
            <span>
              {site.name}
              <span className="text-emerald">.</span>
            </span>
          </a>

          <div className="hidden items-center gap-10 lg:flex">
            <ul className="flex items-center gap-7 xl:gap-9">
              {site.nav.map((item, i) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => go(e, item.href)}
                    className="label group inline-flex gap-2 text-muted transition-colors duration-500 hover:text-bone"
                    data-cursor
                  >
                    <span className="text-emerald/0 transition-colors duration-500 group-hover:text-emerald">
                      0{i + 1}
                    </span>
                    <span className="link-u" data-scramble>
                      {item.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="label hidden items-center gap-3 text-bone xl:flex">
              <span className="pulse relative inline-block h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden />
              {site.availability}
            </p>
            <a
              href={site.resume.href}
              download={site.resume.filename}
              className="label inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-bone transition-colors duration-500 hover:border-emerald hover:bg-emerald hover:text-obsidian"
              data-magnetic="0.3"
              data-cursor
            >
              cv.pdf <span aria-hidden>↓</span>
            </a>
          </div>

          <button
            ref={menuBtn}
            type="button"
            className="label relative z-[95] flex items-center gap-3 py-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span className="relative block h-2.5 w-6" aria-hidden>
              <span
                className={`absolute left-0 right-0 h-px bg-bone transition-transform duration-500 ${
                  open ? "top-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 right-0 h-px bg-bone transition-transform duration-500 ${
                  open ? "top-1/2 -rotate-45" : "bottom-0"
                }`}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* --------------------------------------------------- mobile overlay */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-0 z-[79] flex flex-col justify-between bg-deep px-gutter pb-10 pt-28 transition-[clip-path] duration-[900ms] ease-[var(--ease-quart)] lg:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <ul className="flex flex-col gap-1">
          {site.nav.map((item, i) => (
            <li key={item.href} className="overflow-hidden border-b border-line">
              <a
                ref={i === 0 ? firstLink : undefined}
                href={item.href}
                onClick={(e) => go(e, item.href)}
                className={`flex items-baseline justify-between py-4 font-display text-[clamp(2.2rem,10.5vw,5rem)] font-extrabold uppercase leading-none tracking-[-0.045em] transition-transform duration-[1000ms] ease-[var(--ease-expo)] ${
                  open ? "translate-y-0" : "translate-y-full"
                }`}
                style={{ transitionDelay: open ? `${180 + i * 70}ms` : "0ms" }}
              >
                {item.label}
                <span className="label text-emerald">0{i + 1}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-6">
          <p className="label flex items-center gap-3 text-bone">
            <span className="pulse relative inline-block h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden />
            {site.availability}
          </p>
          <ul className="label flex flex-wrap gap-x-6 gap-y-3 text-muted">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-u">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={site.resume.href} download={site.resume.filename} className="link-u text-bone">
                cv.pdf ↓
              </a>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
