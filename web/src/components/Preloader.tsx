"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion, startIntro } from "@/lib/gsap";
import { heroFramesReady } from "@/lib/heroFrames";
import { lockScroll, scrollToTarget } from "@/components/providers/SmoothScroll";
import { site } from "@/config/site";

const MIN_TIME = 1.5; // seconds — long enough to read, short enough not to annoy
const MAX_TIME = 4.5; // never hold the user hostage on slow connections

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollToTarget(0, { immediate: true });
    html.classList.add("is-loading");
    lockScroll(true);

    const finish = () => {
      html.classList.remove("is-loading");
      lockScroll(false);
      el.setAttribute("aria-hidden", "true");
      el.style.display = "none";
    };

    if (prefersReducedMotion()) {
      // Short, calm hand-off: no counting theatre.
      const t = gsap.to(el, {
        autoAlpha: 0,
        duration: 0.4,
        delay: 0.2,
        onStart: startIntro,
        onComplete: finish,
      });
      return () => {
        t.kill();
        finish();
      };
    }

    const state = { p: 0 };
    let target = 0;
    const start = performance.now();
    let done = false;

    // Real progress: fonts + the first chunk of hero frames.
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => (target = Math.max(target, 0.3)));
    const unsubscribe = heroFramesReady((ratio) => (target = Math.max(target, 0.3 + ratio * 0.7)));

    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      // Time-gated ceiling makes progress feel smooth, never jumpy.
      const ceiling = Math.min(1, elapsed / MIN_TIME);
      const goal = elapsed > MAX_TIME ? 1 : Math.min(target, ceiling);
      state.p += (goal - state.p) * 0.12;
      if (goal === 1 && state.p > 0.995) state.p = 1;

      gsap.set(bar.current, { scaleX: state.p });
      if (count.current) count.current.textContent = String(Math.round(state.p * 100)).padStart(3, "0");
      if (state.p === 1 && !done) {
        done = true;
        gsap.ticker.remove(tick);
        exit();
      }
    };
    gsap.ticker.add(tick);

    const exit = () => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(name.current, { letterSpacing: "0.02em", scale: 1.04, duration: 0.9, ease: "expo.inOut" })
        .to(".pl-fade", { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, "<0.3")
        .to(name.current, { yPercent: -120, duration: 0.8, ease: "expo.in" }, "-=0.2")
        .add(startIntro, "-=0.15")
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "expo.inOut" }, "<");
    };

    return () => {
      unsubscribe();
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-obsidian px-gutter py-8"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div className="pl-fade label flex justify-between text-muted">
        <span>Portfolio</span>
        <span>{site.role}</span>
      </div>

      <div className="overflow-hidden">
        <div
          ref={name}
          className="font-display text-[clamp(2.6rem,9vw,9rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em] will-change-transform"
        >
          {site.name}
        </div>
      </div>

      <div className="pl-fade">
        <div className="mb-4 flex items-end justify-between">
          <span className="label text-muted">Built beyond the demo</span>
          <span className="font-mono text-sm tabular-nums text-bone">
            <span ref={count}>000</span>
            <span className="text-muted">%</span>
          </span>
        </div>
        <div className="relative h-px w-full bg-line">
          <div
            ref={bar}
            className="absolute inset-0 origin-left scale-x-0 bg-emerald shadow-[0_0_12px_rgba(0,217,139,0.6)]"
          />
        </div>
      </div>
      <noscript>
        <style>{`[role="status"][aria-label^="Loading"]{display:none!important}`}</style>
      </noscript>
    </div>
  );
}
