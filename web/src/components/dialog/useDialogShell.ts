"use client";

import { useEffect, useRef, type RefObject } from "react";
import { lockScroll } from "@/components/providers/SmoothScroll";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

/** flip — arrived via an expanding image; wipe — plain reveal; swap — prev/next */
export type OpenVia = "flip" | "wipe" | "swap";

/**
 * Open / close transitions for full-screen dialogs: wipes up from the bottom,
 * lifts away on close. A "flip" arrival is already covered by the clone.
 */
export function useDialogTransition(
  panel: RefObject<HTMLDivElement | null>,
  scroller: RefObject<HTMLDivElement | null>,
  index: number | null,
  via: OpenVia,
) {
  const wasOpen = useRef(false);
  useIsoLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const reduced = prefersReducedMotion();

    if (index === null) {
      if (!wasOpen.current) return;
      wasOpen.current = false;
      if (reduced) {
        gsap.set(el, { autoAlpha: 0 });
        return;
      }
      gsap.to(el, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 1,
        ease: "expo.inOut",
        onComplete: () => gsap.set(el, { autoAlpha: 0 }),
      });
      return;
    }

    const first = !wasOpen.current;
    wasOpen.current = true;
    if (first) scroller.current?.scrollTo({ top: 0 });

    if (reduced || (first && via === "flip")) {
      gsap.set(el, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" });
    } else if (first) {
      gsap.fromTo(
        el,
        { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" },
      );
    }
  }, [index, via]);
}

/** Scroll lock, Escape to close, focus trap, initial focus on the close button. */
export function useDialogA11y(
  open: boolean,
  panel: RefObject<HTMLDivElement | null>,
  closeBtn: RefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const t = window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button, a[href]");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open, onClose, panel, closeBtn]);
}

/** Prev / next: content dissolves, scroller resets, the next case rises in. */
export function useDialogSwap(
  content: RefObject<HTMLDivElement | null>,
  scroller: RefObject<HTMLDivElement | null>,
  onNavigate: (i: number) => void,
) {
  const busy = useRef(false);
  return (i: number) => {
    if (busy.current) return;
    if (prefersReducedMotion()) {
      scroller.current?.scrollTo({ top: 0 });
      onNavigate(i);
      return;
    }
    busy.current = true;
    gsap.to(content.current, {
      autoAlpha: 0,
      y: -30,
      duration: 0.45,
      ease: "power2.in",
      onComplete: () => {
        scroller.current?.scrollTo({ top: 0 });
        onNavigate(i);
        gsap.fromTo(
          content.current,
          { autoAlpha: 0, y: 0 },
          { autoAlpha: 1, duration: 0.35, onComplete: () => void (busy.current = false) },
        );
      },
    });
  };
}
