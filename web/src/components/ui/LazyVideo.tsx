"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  /** Lighter source used on small screens. */
  mobileSrc?: string;
  poster: string;
  className?: string;
};

/**
 * Background video that doesn't touch the network until it's near the
 * viewport, plays only while visible, and stays a still poster when the
 * user prefers reduced motion or has data-saver on.
 */
export default function LazyVideo({ src, mobileSrc, poster, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useRef(false);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const v = ref.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;

    const pick = () => (mobileSrc && window.matchMedia("(max-width: 767px)").matches ? mobileSrc : src);

    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSource(pick());
          near.disconnect();
        }
      },
      { rootMargin: "60% 0px" },
    );
    near.observe(v);

    const vis = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      if (!v.currentSrc) return;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    vis.observe(v);

    return () => {
      near.disconnect();
      vis.disconnect();
    };
  }, [src, mobileSrc]);

  // once a source is attached, start it if we're already on screen
  useEffect(() => {
    const v = ref.current;
    if (!v || !source) return;
    v.load();
    if (inView.current) v.play().catch(() => {});
  }, [source]);

  return (
    <video
      ref={ref}
      className={className}
      src={source ?? undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
    />
  );
}
