"use client";

import { useEffect } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#01";

/**
 * Global, delegated micro-interactions (they also work for elements that
 * mount later, e.g. inside dialogs):
 *
 *  data-magnetic[="0.35"] → element leans toward the pointer, springs back
 *  data-scramble          → single-text-node element decodes on hover
 */
export default function Interactions() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || prefersReducedMotion()) return;

    /* ------------------------------------------------------- magnetic */
    let active: HTMLElement | null = null;
    const release = (el: HTMLElement) =>
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: "auto" });

    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-magnetic]") ?? null;
      if (el !== active) {
        if (active) release(active);
        active = el;
      }
      if (!active) return;
      const strength = parseFloat(active.dataset.magnetic || "") || 0.3;
      const r = active.getBoundingClientRect();
      // measure from the untransformed centre so the pull doesn't feed back
      const tx = Number(gsap.getProperty(active, "x")) || 0;
      const ty = Number(gsap.getProperty(active, "y")) || 0;
      const cx = r.left - tx + r.width / 2;
      const cy = r.top - ty + r.height / 2;
      gsap.to(active, {
        x: (e.clientX - cx) * strength,
        y: (e.clientY - cy) * strength,
        duration: 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const onLeaveDoc = () => {
      if (active) release(active);
      active = null;
    };

    /* ------------------------------------------------------- scramble */
    const running = new WeakSet<Element>();
    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-scramble]");
      if (!el || running.has(el)) return;
      const node = el.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE || el.childNodes.length !== 1) return;
      const final = el.dataset.scrambleText || node.nodeValue || "";
      el.dataset.scrambleText = final;
      running.add(el);
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        duration: 0.55,
        ease: "none",
        onUpdate: () => {
          const reveal = Math.floor(state.p * final.length);
          let out = final.slice(0, reveal);
          for (let i = reveal; i < final.length; i++) {
            out += final[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
          node.nodeValue = out;
        },
        onComplete: () => {
          node.nodeValue = final;
          running.delete(el);
        },
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeaveDoc);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeaveDoc);
    };
  }, []);

  return null;
}
