"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, type DependencyList, type RefObject } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out", duration: 1.2 });
}

export { gsap, ScrollTrigger };

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs GSAP setup inside a gsap.context scoped to `scope`, and reverts every
 * tween / ScrollTrigger it created on unmount or when deps change.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (ctx: { reduced: boolean; q: (sel: string) => Element[] }) => void | (() => void),
  deps: DependencyList = [],
) {
  useIsoLayoutEffect(() => {
    if (!scope.current) return;
    const reduced = prefersReducedMotion();
    let cleanup: void | (() => void);
    const ctx = gsap.context((self) => {
      cleanup = setup({ reduced, q: (sel) => self.selector!(sel) as Element[] });
    }, scope);
    return () => {
      if (typeof cleanup === "function") cleanup();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ---------------------------------------------------------- intro signal */
// The preloader fires this once; sections wait on it before their intro.
let introStarted = false;
const INTRO_EVENT = "kr:intro";

export function startIntro() {
  if (introStarted) return;
  introStarted = true;
  window.dispatchEvent(new Event(INTRO_EVENT));
}

export function onIntro(cb: () => void) {
  if (introStarted) {
    cb();
    return () => {};
  }
  window.addEventListener(INTRO_EVENT, cb, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, cb);
}
