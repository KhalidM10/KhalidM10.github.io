"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Desktop-only cursor: a precise dot and a lagging outline. Elements with
 * `data-cursor` enlarge the outline; `data-cursor="LABEL"` shows a label.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: reduced ? 0.01 : 0.5, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: reduced ? 0.01 : 0.5, ease: "power3" });

    let visible = false;
    let current: Element | null = null;

    const setState = (target: Element | null) => {
      if (target === current) return;
      current = target;
      const text = target?.getAttribute("data-cursor") || "";
      const active = !!target;
      gsap.to(ring.current, {
        width: text ? 104 : active ? 56 : 32,
        height: text ? 104 : active ? 56 : 32,
        backgroundColor: text ? "rgba(0,217,139,0.92)" : "rgba(0,217,139,0)",
        borderColor: active ? "rgba(0,217,139,0.9)" : "rgba(241,242,237,0.45)",
        duration: 0.5,
        ease: "expo.out",
      });
      gsap.to(dot.current, { scale: text ? 0 : 1, duration: 0.3 });
      if (label.current) {
        label.current.textContent = text;
        gsap.to(label.current, { autoAlpha: text ? 1 : 0, duration: 0.3 });
      }
    };

    const INTERACTIVE = "[data-cursor], a, button, [role='button']";
    const last = { x: -1, y: -1 };
    let scrollRaf = 0;
    // content moves under a still pointer while scrolling — re-check target
    const onScroll = () => {
      if (!visible || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const el = document.elementFromPoint(last.x, last.y);
        setState(el?.closest(INTERACTIVE) ?? null);
      });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last.x = e.clientX;
      last.y = e.clientY;
      if (!visible) {
        visible = true;
        html.classList.add("has-cursor");
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = (e.target as Element | null)?.closest?.(INTERACTIVE) ?? null;
      setState(t);
    };
    const onLeave = () => {
      visible = false;
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.3 });
    };
    const onDown = () => gsap.to(ring.current, { scale: 0.85, duration: 0.2 });
    const onUp = () => gsap.to(ring.current, { scale: 1, duration: 0.4 });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onScroll);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onScroll);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div className="cursor-root pointer-events-none fixed left-0 top-0 z-[110]" aria-hidden>
      <div
        ref={ring}
        className="invisible absolute left-0 top-0 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bone/45 opacity-0"
      >
        <span ref={label} className="label invisible whitespace-nowrap text-[0.6rem] font-medium text-obsidian opacity-0" />
      </div>
      <div
        ref={dot}
        className="invisible absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald opacity-0"
      />
    </div>
  );
}
