"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import Lines from "@/components/ui/Lines";
import RollText from "@/components/ui/RollText";
import SectionLabel from "@/components/ui/SectionLabel";
import ProjectDialog, { type OpenVia } from "@/components/sections/ProjectDialog";
import { CONCEPT_NOTICE, projects } from "@/content/projects";
import { gsap, ScrollTrigger, prefersReducedMotion, useGsap } from "@/lib/gsap";

type Active = { index: number; via: OpenVia } | null;

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<Active>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const opening = useRef(false);

  /* -------------------------------------------- shared-element opening */
  const open = useCallback((i: number, el: HTMLElement) => {
    if (opening.current) return;
    lastTrigger.current = el;
    const frame = el.closest(".work-panel")?.querySelector<HTMLElement>(".work-frame");
    if (prefersReducedMotion() || !frame) {
      setActive({ index: i, via: "wipe" });
      return;
    }

    // Clone the visible image and grow it to fill the viewport; the dialog
    // then appears underneath with the identical full-bleed image.
    opening.current = true;
    const r = frame.getBoundingClientRect();
    const img = frame.querySelector("img");
    const clone = document.createElement("div");
    clone.setAttribute("aria-hidden", "true");
    Object.assign(clone.style, {
      position: "fixed",
      zIndex: "96",
      top: `${r.top}px`,
      left: `${r.left}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      overflow: "hidden",
      pointerEvents: "none",
      background: "#050706",
    });
    const cimg = document.createElement("img");
    cimg.src = img?.currentSrc || projects[i].image;
    cimg.alt = "";
    Object.assign(cimg.style, { width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.1)" });
    const line = document.createElement("div");
    Object.assign(line.style, {
      position: "absolute",
      inset: "0",
      boxShadow: "inset 0 0 0 1px rgba(0,217,139,0.7)",
    });
    clone.append(cimg, line);
    document.body.appendChild(clone);

    gsap
      .timeline({
        onComplete: () => {
          clone.remove();
          opening.current = false;
        },
      })
      .to(clone, {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
        duration: 1.15,
        ease: "expo.inOut",
      })
      .to(cimg, { scale: 1, duration: 1.15, ease: "expo.inOut" }, 0)
      .to(line, { opacity: 0, duration: 0.5 }, 0.6)
      .add(() => setActive({ index: i, via: "flip" }))
      .to(clone, { autoAlpha: 0, duration: 0.55, ease: "power2.out" }, "+=0.05");
  }, []);

  const close = useCallback(() => {
    setActive(null);
    lastTrigger.current?.focus({ preventScroll: true });
  }, []);

  /* --------------------------------------------------------- motion */
  useGsap(root, ({ reduced }) => {
    if (reduced) return;
    const panels = gsap.utils.toArray<HTMLElement>(".work-panel");
    const mm = gsap.matchMedia();

    // Warm the cache for the full-resolution images the dialog uses.
    ScrollTrigger.create({
      trigger: root.current,
      start: "top 150%",
      once: true,
      onEnter: () => projects.forEach((p) => (new window.Image().src = p.image)),
    });

    /** Image wipe: emerald scan line leads a clip reveal, darkness lifts. */
    const frameReveal = (panel: HTMLElement) => {
      const frame = panel.querySelector<HTMLElement>(".work-frame")!;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.inOut" } });
      tl.fromTo(frame, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5 }, 0)
        .fromTo(
          panel.querySelector(".work-scan"),
          { x: 0, autoAlpha: 1 },
          { x: () => frame.offsetWidth, duration: 1.5 },
          0,
        )
        .to(panel.querySelector(".work-scan"), { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, 1.3)
        .fromTo(panel.querySelector(".work-shade"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.6, ease: "power2.out" }, 0.55)
        .fromTo(panel.querySelector(".work-tilt"), { scale: 1.4 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0.2)
        .from(panel.querySelectorAll(".work-corner"), { autoAlpha: 0, scale: 0.4, stagger: 0.06, duration: 0.8, ease: "expo.out" }, 1.1);
      return tl;
    };

    /** Characters rise into the title; meta and copy follow. */
    const copyReveal = (panel: HTMLElement) =>
      gsap
        .timeline({ paused: true })
        .from(panel.querySelectorAll(".work-title .roll-inner"), {
          yPercent: 115,
          rotate: 6,
          duration: 1.3,
          stagger: 0.04,
          ease: "expo.out",
        })
        .from(panel.querySelectorAll(".work-fade"), { opacity: 0, y: 22, stagger: 0.08, duration: 1.1, ease: "expo.out" }, 0.25);

    /* ----------------------------------------- desktop: pinned track */
    mm.add("(min-width: 1024px)", () => {
      const track = root.current!.querySelector<HTMLElement>(".work-track")!;
      const dist = () => track.scrollWidth - window.innerWidth;

      // velocity skew — eases back to rest when scrolling stops
      const skewTo = gsap.quickSetter(".work-skew", "skewX", "deg");
      const clamp = gsap.utils.clamp(-5, 5);
      const proxy = { skew: 0 };
      const names = root.current!.querySelector(".work-names");
      let current = 0;

      const scroll = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: ".work-pin",
          pin: true,
          start: "top top",
          end: () => `+=${dist()}`,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            gsap.set(".work-progress", { scaleX: self.progress });
            const n = Math.min(projects.length, Math.max(1, Math.ceil(self.progress * projects.length + 0.15)));
            if (n !== current) {
              current = n;
              if (counter.current) counter.current.textContent = String(n).padStart(2, "0");
              gsap.to(names, { yPercent: (-100 / projects.length) * (n - 1), duration: 0.9, ease: "expo.out" });
            }
            const skew = clamp(self.getVelocity() / -320);
            if (Math.abs(skew) > Math.abs(proxy.skew)) {
              proxy.skew = skew;
              gsap.to(proxy, {
                skew: 0,
                duration: 0.9,
                ease: "power3",
                overwrite: true,
                onUpdate: () => skewTo(proxy.skew),
              });
            }
          },
        },
      });

      panels.forEach((panel) => {
        const reveal = frameReveal(panel);
        const copy = copyReveal(panel);
        ScrollTrigger.create({
          trigger: panel,
          containerAnimation: scroll,
          start: "left 88%",
          once: true,
          onEnter: () => reveal.play(),
        });
        ScrollTrigger.create({
          trigger: panel,
          containerAnimation: scroll,
          start: "left 68%",
          once: true,
          onEnter: () => copy.play(),
        });
        // parallax layers: image drifts, ghost index travels faster
        gsap.fromTo(
          panel.querySelector(".work-img"),
          { xPercent: -7 },
          {
            xPercent: 7,
            ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: scroll, start: "left right", end: "right left", scrub: true },
          },
        );
        gsap.fromTo(
          panel.querySelector(".work-ghost"),
          { xPercent: 45 },
          {
            xPercent: -45,
            ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: scroll, start: "left right", end: "right left", scrub: true },
          },
        );
      });

      gsap.from(".work-intro .line-inner", {
        yPercent: 112,
        stagger: 0.1,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: ".work-pin", start: "top 70%", once: true },
      });

      return () => skewTo(0);
    });

    /* ------------------------------------- tablet / mobile: vertical */
    mm.add("(max-width: 1023px)", () => {
      panels.forEach((panel) => {
        const reveal = frameReveal(panel);
        const copy = copyReveal(panel);
        ScrollTrigger.create({ trigger: panel, start: "top 85%", once: true, onEnter: () => reveal.play() });
        ScrollTrigger.create({
          trigger: panel.querySelector(".work-copy"),
          start: "top 92%",
          once: true,
          onEnter: () => copy.play(),
        });
      });
      gsap.from(".work-intro .line-inner", {
        yPercent: 112,
        stagger: 0.1,
        duration: 1.4,
        scrollTrigger: { trigger: ".work-intro", start: "top 85%", once: true },
      });
    });

    /* ----------------------------- pointer: tilt + emerald spotlight */
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const offs = !fine
      ? []
      : panels.map((panel) => {
          const frame = panel.querySelector<HTMLElement>(".work-frame")!;
          const tilt = panel.querySelector(".work-tilt");
          const rx = gsap.quickTo(tilt, "rotationX", { duration: 1, ease: "power3" });
          const ry = gsap.quickTo(tilt, "rotationY", { duration: 1, ease: "power3" });
          const move = (e: PointerEvent) => {
            const b = frame.getBoundingClientRect();
            const px = (e.clientX - b.left) / b.width;
            const py = (e.clientY - b.top) / b.height;
            ry((px - 0.5) * 7);
            rx(-(py - 0.5) * 5);
            frame.style.setProperty("--mx", `${px * 100}%`);
            frame.style.setProperty("--my", `${py * 100}%`);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          frame.addEventListener("pointermove", move);
          frame.addEventListener("pointerleave", leave);
          return () => {
            frame.removeEventListener("pointermove", move);
            frame.removeEventListener("pointerleave", leave);
          };
        });

    return () => {
      offs.forEach((f) => f());
      mm.revert();
    };
  });

  return (
    <section ref={root} id="concepts" aria-labelledby="concepts-title" className="relative bg-deep">
      <div className="hairline absolute inset-x-0 top-0 z-10" />
      <div className="work-pin relative">
        <div className="work-track px-gutter py-[clamp(6rem,12vw,10rem)] lg:px-0 lg:py-0">
          {/* --------------------------------------------- intro panel */}
          <div className="work-intro flex shrink-0 flex-col justify-between gap-12 lg:h-full lg:w-[44vw] lg:px-[var(--gutter)] lg:pb-28 lg:pt-[calc(var(--nav-h)+4rem)]">
            <SectionLabel index="05" title="Concept lab" />
            <div>
              <Lines
                as="h2"
                id="concepts-title"
                className="display-lg"
                label="Ideas made visible."
                lines={[
                  "Ideas",
                  <span key="m" className="text-muted">
                    made
                  </span>,
                  <span key="v" className="serif text-emerald">
                    visible.
                  </span>,
                ]}
              />
              <p className="mt-10 max-w-sm text-bone/70">
                A side lab, kept apart from the case studies above: three visual explorations across AI, commerce and
                connected systems. Each one is an AI-generated concept — not a client project or a shipped product.
              </p>
            </div>
            <p className="label hidden items-center gap-3 text-muted lg:flex">
              <span className="block h-px w-10 bg-emerald" aria-hidden />
              Keep scrolling to explore
            </p>
          </div>

          {/* ------------------------------------------ project panels */}
          {projects.map((p, i) => (
            <article
              key={p.slug}
              className="work-panel roll-host relative isolate flex shrink-0 flex-col gap-6 lg:h-full lg:justify-center lg:pr-[5vw]"
              style={{ ["--w" as string]: `${p.panelWidth}vw` }}
              aria-labelledby={`work-${p.slug}`}
            >
              {/* depth layer: oversized ghost index */}
              <span
                aria-hidden
                className="work-ghost pointer-events-none absolute -top-[0.12em] right-0 -z-10 select-none font-display text-[clamp(10rem,34vw,24rem)] font-extrabold leading-none tracking-[-0.07em] will-change-transform lg:top-auto lg:bottom-[6vh] lg:right-[2vw] lg:text-[44vh]"
              >
                {p.index}
              </span>

              <div className="work-skew flex flex-col gap-6 will-change-transform">
                <div className="work-fade flex w-full items-baseline justify-between lg:w-[var(--w)]">
                  <span className="label text-emerald">
                    {p.index} / 0{projects.length}
                  </span>
                  <span className="label text-muted">{p.category}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => open(i, e.currentTarget)}
                  data-cursor="View project"
                  aria-label={`View ${p.title} concept details`}
                  className="work-frame group relative block aspect-[16/10] w-full overflow-hidden bg-obsidian text-left [perspective:1200px] lg:aspect-auto lg:h-[58vh] lg:w-[var(--w)]"
                >
                  <div className="work-tilt absolute inset-0 will-change-transform [transform-style:preserve-3d]">
                    <div className="work-img absolute inset-[-2%] will-change-transform">
                      <Image
                        src={p.image}
                        alt={p.alt}
                        fill
                        sizes="(min-width: 1024px) 62vw, 92vw"
                        className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                      />
                    </div>
                  </div>
                  <div className="work-spot pointer-events-none absolute inset-0 mix-blend-screen" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                  <div className="work-shade pointer-events-none absolute inset-0 bg-obsidian opacity-0" />
                  <span
                    aria-hidden
                    className="work-scan pointer-events-none absolute inset-y-0 left-0 w-px bg-emerald opacity-0 shadow-[0_0_18px_3px_rgba(0,217,139,0.7)]"
                  />

                  {/* viewfinder corners */}
                  {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map(
                    (pos) => (
                      <span
                        key={pos}
                        aria-hidden
                        className={`work-corner pointer-events-none absolute h-4 w-4 border-emerald/80 opacity-60 ${pos}`}
                      />
                    ),
                  )}

                  <span className="label absolute left-6 top-6 border border-bone/25 bg-obsidian/60 px-2.5 py-1.5 text-bone backdrop-blur-sm">
                    Concept · AI-generated
                  </span>
                  <span className="label absolute bottom-6 right-6 flex items-center gap-2 text-bone opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-1 group-hover:opacity-100">
                    Open case <span aria-hidden>↗</span>
                  </span>
                </button>
              </div>

              <div className="work-copy grid w-full gap-5 lg:w-[var(--w)] lg:grid-cols-[auto_minmax(0,24rem)] lg:items-end lg:justify-between">
                <h3
                  id={`work-${p.slug}`}
                  className="work-title font-display text-[clamp(3rem,7vw,7.5rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.055em]"
                >
                  <RollText text={p.title} />
                </h3>
                <div className="work-fade">
                  <p className="text-[0.95rem] leading-relaxed text-bone/75">{p.summary}</p>
                  <button
                    type="button"
                    onClick={(e) => open(i, e.currentTarget)}
                    className="label link-u mt-4 text-emerald"
                    data-cursor="View project"
                  >
                    Explore the concept →
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* --------------------------------------------- end spacer */}
          <div className="hidden shrink-0 flex-col justify-center gap-4 lg:flex lg:h-full lg:w-[24vw] lg:pr-[var(--gutter)]">
            <span className="label text-muted">End of the concept lab</span>
            <p className="max-w-[16rem] text-sm text-bone/60">{CONCEPT_NOTICE}</p>
          </div>
        </div>

        {/* progress + rolling project name */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 hidden items-center gap-6 px-gutter lg:flex motion-reduce:!hidden"
          aria-hidden
        >
          <span className="label tabular-nums text-bone">
            <span ref={counter}>01</span>
            <span className="text-muted"> / 0{projects.length}</span>
          </span>
          <span className="relative block h-px flex-1 bg-line">
            <span className="work-progress absolute inset-0 origin-left scale-x-0 bg-emerald" />
          </span>
          <span className="label flex items-center gap-2 text-muted">
            Now viewing —
            <span className="block h-[1.4em] overflow-hidden text-bone">
              <span className="work-names flex flex-col">
                {projects.map((p) => (
                  <span key={p.slug} className="block h-[1.4em]">
                    {p.title}
                  </span>
                ))}
              </span>
            </span>
          </span>
        </div>
      </div>

      <ProjectDialog
        index={active?.index ?? null}
        via={active?.via ?? "wipe"}
        onClose={close}
        onNavigate={(i) => setActive({ index: i, via: "swap" })}
      />
    </section>
  );
}
