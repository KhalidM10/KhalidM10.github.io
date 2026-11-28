"use client";

import { Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useGsap } from "@/lib/gsap";

const words = ["Product engineering", "Applied AI", "Distributed systems", "Mobile", "Built beyond the demo"];

/**
 * Velocity marquee: drifts on its own, accelerates with scroll speed and
 * follows the scroll direction. Two rows run against each other.
 */
export default function Marquee() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    const rows = gsap.utils.toArray<HTMLElement>(".marquee-track");
    // each track holds two identical halves; wrap at -50%
    const loops = rows.map((row, i) => {
      const dir = i % 2 === 0 ? -1 : 1;
      const tween = gsap.fromTo(
        row,
        { xPercent: dir < 0 ? 0 : -50 },
        { xPercent: dir < 0 ? -50 : 0, duration: 38 + i * 6, ease: "none", repeat: -1 },
      );
      // start deep into the repeat cycle so a negative timeScale can run "backwards" forever
      tween.totalTime(tween.duration() * 500);
      return tween;
    });

    let dirSign = 1;
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.abs(v) > 20) dirSign = v > 0 ? 1 : -1;
        const boost = 1 + Math.min(Math.abs(v) / 260, 7);
        loops.forEach((t) => {
          gsap.to(t, { timeScale: boost * dirSign, duration: 0.25, overwrite: true });
          gsap.to(t, { timeScale: dirSign, duration: 1.2, delay: 0.25, ease: "power2.out" });
        });
      },
    });
    return () => st.kill();
  });

  const row = (outline: boolean) => (
    <>
      {[0, 1].map((half) => (
        <div key={half} className="flex shrink-0 items-center" aria-hidden={half === 1 ? true : undefined}>
          {words.map((w, i) => (
            <Fragment key={w}>
              <span
                className={`whitespace-nowrap px-[0.35em] ${
                  (i + (outline ? 1 : 0)) % 2 === 0 ? "" : "marquee-outline"
                }`}
              >
                {w}
              </span>
              <span className="serif px-[0.3em] text-emerald" aria-hidden>
                ✳
              </span>
            </Fragment>
          ))}
        </div>
      ))}
    </>
  );

  return (
    <section
      ref={root}
      aria-label="What I work on"
      className="relative overflow-hidden border-y border-line bg-obsidian py-[clamp(2.5rem,6vw,5rem)]"
    >
      <div className="marquee-skew -rotate-2 scale-[1.04]">
        <div className="marquee-track display-lg !text-[clamp(3rem,9vw,9.5rem)]">{row(false)}</div>
        <div className="marquee-track display-lg mt-2 !text-[clamp(3rem,9vw,9.5rem)] text-bone/90">{row(true)}</div>
      </div>
    </section>
  );
}
