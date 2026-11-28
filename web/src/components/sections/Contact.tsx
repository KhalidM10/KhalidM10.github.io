"use client";

import { useEffect, useRef, useState } from "react";
import Lines from "@/components/ui/Lines";
import SectionLabel from "@/components/ui/SectionLabel";
import LocalTime from "@/components/ui/LocalTime";
import ContactForm from "@/components/sections/ContactForm";
import { mailtoHref, site } from "@/config/site";
import { scrollToTarget } from "@/components/providers/SmoothScroll";
import { gsap, useGsap } from "@/lib/gsap";

export default function Contact() {
  const foot = useRef<HTMLElement>(null);
  // computed on the client so the footer year is always current
  const [year, setYear] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => setYear(new Date().getFullYear()), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = mailtoHref;
    }
  };

  useGsap(foot, ({ reduced }) => {
    if (reduced) return;
    gsap.from(".wordmark-inner", {
      yPercent: 105,
      duration: 1.4,
      stagger: 0.045,
      ease: "expo.out",
      scrollTrigger: { trigger: ".wordmark", start: "top 95%", once: true },
    });
  });

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="relative overflow-hidden bg-obsidian px-gutter pb-24 pt-[clamp(6rem,12vw,10rem)]"
      >
        <div className="hairline absolute inset-x-0 top-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-[30vw] left-1/2 h-[60vw] w-[90vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,217,139,0.14),rgba(6,61,43,0.1)_50%,transparent)]"
        />

        <SectionLabel index="09" title="Contact" className="mb-12 md:mb-16" />
        <Lines
          as="h2"
          id="contact-title"
          className="display-xl"
          data-reveal="lines"
          label="Tell me what you're building."
          lines={[
            "Tell me what",
            <span key="y" className="text-muted">
              you&apos;re
            </span>,
            <span key="b" className="serif text-emerald">
              building.
            </span>,
          ]}
        />

        <div className="mt-16 grid gap-16 md:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal-fade>
            <p className="max-w-md text-[1.08rem] leading-relaxed text-bone/80">
              I&apos;m open to software engineering and applied AI roles, and to independent product work. Tell me what
              you&apos;re building and where it needs to go.
            </p>

            <div className="mt-10 border-t border-line">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-6">
                <a
                  href={mailtoHref}
                  className="font-display text-[clamp(1.5rem,2.6vw,2.3rem)] font-extrabold tracking-[-0.02em] transition-colors duration-500 hover:text-emerald"
                  data-cursor="Write"
                >
                  {site.email}
                </a>
                <button type="button" onClick={copy} className="label rounded-full border border-line px-3 py-1.5 text-muted transition-colors hover:border-emerald hover:text-emerald" data-cursor>
                  <span aria-live="polite">{copied ? "Copied ✓" : "Copy"}</span>
                </button>
              </div>
              <ul data-reveal-stagger>
                {site.socials.map((s) => (
                  <li key={s.label} className="border-b border-line">
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between py-5"
                      data-cursor
                    >
                      <span className="label text-muted transition-colors group-hover:text-emerald">{s.label}</span>
                      <span className="flex items-center gap-3 text-bone">
                        <span className="link-u">{s.handle}</span>
                        <span aria-hidden className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">
                          ↗
                        </span>
                      </span>
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
                <li className="border-b border-line">
                  <a href={site.resume.href} download={site.resume.filename} className="group flex items-center justify-between py-5" data-cursor>
                    <span className="label text-muted transition-colors group-hover:text-emerald">Résumé</span>
                    <span className="flex items-center gap-3 text-bone">
                      <span className="link-u">cv.pdf</span>
                      <span aria-hidden className="transition-transform duration-500 group-hover:translate-y-1">
                        ↓
                      </span>
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7" data-reveal-fade>
            <ContactForm />
          </div>
        </div>
      </section>

      <footer ref={foot} className="relative overflow-hidden bg-obsidian px-gutter pb-8 pt-10">
        <div className="hairline mb-8" />
        <div className="label grid gap-6 text-muted md:grid-cols-3 md:items-center">
          <p>
            {site.location} <span className="text-bone/40">// {site.roots}</span>
          </p>
          <p className="flex items-center gap-2 md:justify-center">
            <span className="pulse relative inline-block h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden />
            Istanbul <LocalTime className="text-bone" /> GMT+3
          </p>
          <div className="md:justify-self-end">
            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              className="label group inline-flex items-center gap-3 text-bone"
              data-cursor
            >
              <span className="link-u" data-scramble>
                Back to top
              </span>
              <span
                aria-hidden
                data-magnetic="0.5"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-[border-color,background-color,color] duration-500 group-hover:border-emerald group-hover:bg-emerald group-hover:text-obsidian"
              >
                ↑
              </span>
            </button>
          </div>
        </div>

        <p
          className="wordmark mt-10 select-none overflow-hidden whitespace-nowrap text-center font-display text-[17.6vw] font-extrabold uppercase leading-[0.8] tracking-[-0.02em] md:mt-14"
          aria-label={site.name}
        >
          {Array.from(site.name.toUpperCase()).map((c, i) => (
            <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.04em] align-bottom">
              <span className="wordmark-inner inline-block">
                {c === " " ? (
                  <span className="inline-block w-[0.18em]" />
                ) : (
                  <span className="wordmark-char">{c}</span>
                )}
              </span>
            </span>
          ))}
          <span aria-hidden className="inline-block overflow-hidden pb-[0.04em] align-bottom">
            <span className="wordmark-inner inline-block text-emerald">.</span>
          </span>
        </p>

        <div className="label mt-8 flex flex-col gap-3 text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {year ?? ""} {site.fullName}
          </p>
          <p>Nairobi → Istanbul</p>
          <ul className="flex gap-6">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-u text-bone/80 hover:text-bone">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </>
  );
}
