"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Global, declarative scroll reveals.
 *
 *  data-reveal="lines"   → children .line-inner rise from their masks (staggered)
 *  data-reveal-fade      → element fades + lifts slightly
 *  data-reveal-stagger   → direct children fade in one after another
 *  data-reveal-mask      → element unmasks vertically via clip-path
 *
 * Content is visible by default; animation states are only applied when
 * motion is allowed, so nothing essential depends on JavaScript.
 */
export default function Reveals() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
        const inners = el.querySelectorAll(".line-inner");
        gsap.from(inners, {
          yPercent: 112,
          rotate: 2,
          duration: 1.4,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-fade]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 24,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((el) => {
        gsap.from(el.children, {
          opacity: 0,
          y: 18,
          duration: 1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-mask]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.6,
            ease: "expo.inOut",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          },
        );
      });
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return null;
}
