"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, onIntro, prefersReducedMotion, useGsap } from "@/lib/gsap";
import { getHeroFrames, nearestLoaded } from "@/lib/heroFrames";
import { site } from "@/config/site";
import LocalTime from "@/components/ui/LocalTime";

type Mode = "sequence" | "video" | "still";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const mediaBox = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef({ target: 0, drawn: -1 });
  const [mode, setMode] = useState<Mode>("sequence");

  /* ---------------------------------------------------- canvas sequence */
  useEffect(() => {
    if (prefersReducedMotion()) {
      setMode("still");
      return;
    }
    const store = getHeroFrames();
    const cvs = canvas.current;
    const box = mediaBox.current;
    if (!cvs || !box) return;
    const ctx = cvs.getContext("2d", { alpha: false });
    if (!ctx) {
      setMode("video");
      return;
    }

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = box.clientWidth;
      h = box.clientHeight;
      cvs.width = Math.round(w * dpr);
      cvs.height = Math.round(h * dpr);
      frame.current.drawn = -1;
      draw();
    };

    const draw = () => {
      const target = Math.round(Math.min(store.count - 1, Math.max(0, frame.current.target)));
      const idx = nearestLoaded(store, target);
      if (idx < 0 || idx === frame.current.drawn) return;
      const img = store.images[idx];
      const cw = cvs.width;
      const ch = cvs.height;
      // object-fit: cover, centred on the subject
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      frame.current.drawn = idx;
      if (cvs.style.opacity !== "1") cvs.style.opacity = "1";
    };

    const onFrame = (i: number) => {
      const t = Math.round(frame.current.target);
      // redraw if the freshly loaded frame is closer to the target than what we show
      if (Math.abs(i - t) < Math.abs(frame.current.drawn - t) || frame.current.drawn < 0) {
        frame.current.drawn = -1;
        draw();
      }
    };
    store.frameListeners.add(onFrame);

    const failCheck = window.setInterval(() => {
      if (store.failed) {
        setMode("video");
        window.clearInterval(failCheck);
      }
    }, 500);

    const ro = new ResizeObserver(resize);
    ro.observe(box);
    gsap.ticker.add(draw);

    return () => {
      ro.disconnect();
      gsap.ticker.remove(draw);
      store.frameListeners.delete(onFrame);
      window.clearInterval(failCheck);
    };
  }, []);

  /* ------------------------------------------------- intro + scroll motion */
  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    const store = getHeroFrames();
    const last = store.count - 1;

    // Pre-intro state: darkness, hidden type.
    gsap.set(".hero-curtain", { autoAlpha: 1 });
    gsap.set(".hero-line .line-inner", { yPercent: 115 });
    gsap.set(".hero-meta > *", { opacity: 0, y: 20 });
    gsap.set(".hero-cue", { autoAlpha: 0 });
    gsap.set(".hero-beam", { scaleX: 0, autoAlpha: 1 });
    gsap.set(".hero-zoom", { scale: 1.12 });

    const off = onIntro(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(".hero-beam", { scaleX: 1, duration: 1.1, ease: "expo.inOut" })
        .to(".hero-beam", { autoAlpha: 0, scaleY: 40, duration: 1.4, ease: "power2.out" }, "+=0.05")
        .to(".hero-curtain", { autoAlpha: 0, duration: 2.4, ease: "power2.inOut" }, "<-0.2")
        .to(".hero-zoom", { scale: 1, duration: 3, ease: "expo.out" }, "<")
        .to(".hero-line .line-inner", { yPercent: 0, duration: 1.5, stagger: 0.12 }, "<0.7")
        .to(".hero-meta > *", { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, "<0.6")
        .to(".hero-cue", { autoAlpha: 1, duration: 1 }, "<0.4");
    });

    const mm = gsap.matchMedia();
    const proxy = { f: 0 };
    const sync = () => (frame.current.target = proxy.f);

    mm.add("(min-width: 1024px)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=150%",
          scrub: 0.9,
          pin: true,
          anticipatePin: 1,
        },
      });
      tl.to(proxy, { f: last, duration: 1, onUpdate: sync }, 0)
        .to(".hero-media", { scale: 1.14, xPercent: 5, duration: 1 }, 0)
        .fromTo(".hero-glow", { scale: 0.7, autoAlpha: 0.35 }, { scale: 1.7, autoAlpha: 1, duration: 0.7 }, 0)
        .to(".hero-glow", { autoAlpha: 0, duration: 0.3 }, 0.7)
        // layers separate at different speeds — never crossing each other —
        // while the variable width axis stretches the name as it leaves
        .to(".hero-line-1", { yPercent: -150, xPercent: -4, "--wdth": 125, duration: 1 }, 0)
        .to(".hero-line-2", { yPercent: -40, xPercent: -6, "--wdth": 110, duration: 1 }, 0)
        .to(".hero-line-3", { yPercent: 160, autoAlpha: 0, duration: 0.6 }, 0)
        .to(".hero-meta", { autoAlpha: 0, y: 60, duration: 0.3 }, 0)
        .to(".hero-cue-wrap", { autoAlpha: 0, duration: 0.1 }, 0)
        .to(".hero-title", { autoAlpha: 0, duration: 0.4 }, 0.3)
        .to(".hero-dark", { autoAlpha: 1, duration: 0.4 }, 0.6);
    });

    mm.add("(max-width: 1023px)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      tl.to(proxy, { f: last, duration: 1, onUpdate: sync }, 0)
        .to(".hero-media", { scale: 1.1, yPercent: 8, duration: 1 }, 0)
        .to(".hero-line-1", { yPercent: -80, duration: 1 }, 0)
        .to(".hero-line-2", { yPercent: -30, duration: 1 }, 0)
        .to(".hero-dark", { autoAlpha: 0.85, duration: 1 }, 0);
    });

    return () => {
      off();
      mm.revert();
    };
  });

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-obsidian"
    >
      {/* ------------------------------------------------------- stage */}
      <div className="absolute inset-0" aria-hidden>
        <div className="hero-glow pointer-events-none absolute left-[66%] top-[42%] h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,217,139,0.22)_0%,rgba(6,61,43,0.18)_35%,transparent_68%)] opacity-0 max-lg:left-1/2" />

        <div
          ref={mediaBox}
          className="hero-media absolute inset-0 will-change-transform lg:left-[33vw] lg:[mask-image:linear-gradient(to_right,transparent_0%,#000_24%,#000_100%)]"
        >
          <div className="hero-zoom absolute inset-0 will-change-transform">
            <Image
              src="/media/hero-portrait.webp"
              alt=""
              fill
              preload
              sizes="(min-width: 1024px) 76vw, 100vw"
              className="object-cover object-center"
            />
            {mode === "sequence" && (
              <canvas
                ref={canvas}
                className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
              />
            )}
            {mode === "video" && <HeroVideo />}
          </div>
          {/* cinematic grade: floor fade + vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_55%_40%,transparent_40%,rgba(5,7,6,0.85)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-obsidian via-obsidian/60 to-transparent" />
        </div>

        <div className="hero-dark absolute inset-0 bg-obsidian opacity-0" />
        <div className="hero-curtain absolute inset-0 bg-obsidian opacity-0" />
        <div className="hero-beam absolute left-0 right-0 top-1/2 h-px origin-center scale-x-0 bg-emerald opacity-0 shadow-[0_0_24px_4px_rgba(0,217,139,0.55)]" />
      </div>

      {/* -------------------------------------------------- corner meta */}
      <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--nav-h)+1.5rem)] z-10 hidden justify-between px-gutter md:flex">
        <p className="hero-meta label flex flex-col gap-1 text-muted">
          <span>{site.location}</span>
          <span className="text-bone/80">41.01° N · 28.98° E</span>
        </p>
        <p className="hero-meta label flex flex-col items-end gap-1 text-right text-muted">
          <span>Local time</span>
          <span className="text-bone/80">
            <LocalTime /> GMT+3
          </span>
        </p>
      </div>

      {/* ----------------------------------------------------- headline */}
      <div className="relative z-10 flex h-full flex-col justify-end px-gutter pb-[max(2.5rem,7vh)]">
        <h1
          id="hero-title"
          className="hero-title display-xl select-none max-sm:!text-[24vw] lg:!text-[min(17vw,30vh)]"
        >
          <span className="sr-only">
            {site.name} — {site.role}. {site.statement}
          </span>
          <span aria-hidden className="hero-line hero-line-1 block will-change-transform">
            <span className="line-mask">
              <span className="line-inner">Khalid</span>
            </span>
          </span>
          <span aria-hidden className="hero-line hero-line-2 block pl-[0.62em] will-change-transform max-sm:pl-[0.35em]">
            <span className="line-mask">
              <span className="line-inner">
                Rabe<span className="text-emerald">.</span>
              </span>
            </span>
          </span>
          <span
            aria-hidden
            className="hero-line hero-line-3 mt-[0.6em] block text-[0.2em] leading-[1.1] will-change-transform max-sm:text-[0.26em] lg:pl-[0.25em]"
          >
            <span className="line-mask">
              <span className="line-inner serif text-bone/90">
                Software built to work <span className="text-emerald">beyond the demo.</span>
              </span>
            </span>
          </span>
        </h1>

        <div className="hero-meta mt-8 grid gap-4 md:mt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end md:gap-10 lg:pr-14">
          <p className="label text-bone">
            <span className="mr-3 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-emerald align-middle" />
            {site.role} · {site.location}
          </p>
          <p className="max-w-sm text-[0.95rem] leading-relaxed text-muted md:justify-self-end">{site.positioning}</p>
        </div>
      </div>

      {/* ------------------------------------------------- scroll cue */}
      <div className="hero-cue-wrap pointer-events-none absolute bottom-8 z-10 hidden lg:block" style={{ right: "var(--gutter)" }}>
        <div className="hero-cue flex flex-col items-center gap-3">
          <span className="label text-muted [writing-mode:vertical-rl]">Scroll</span>
          <span className="relative block h-14 w-px overflow-hidden bg-line">
            <span className="scroll-cue absolute inset-0 bg-emerald" />
          </span>
        </div>
      </div>
    </section>
  );
}

function HeroVideo() {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    setSrc(window.matchMedia("(max-width: 767px)").matches ? "/media/hero-orbit-720.mp4" : "/media/hero-orbit.mp4");
  }, []);
  if (!src) return null;
  return (
    <video
      className="absolute inset-0 h-full w-full object-cover"
      src={src}
      poster="/media/hero-portrait.webp"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    />
  );
}
