import type { Metadata } from "next";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: `Not found — ${site.name}`,
};

/** Static 404 (exported as 404.html — GitHub Pages serves it for unknown paths). */
export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-obsidian px-gutter py-8">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmax] w-[80vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,217,139,0.14),rgba(6,61,43,0.12)_40%,transparent_68%)]"
      />
      <p className="label relative flex justify-between text-muted">
        <a href="/" className="link-u text-bone">
          {site.name}
        </a>
        <span>Error — 404</span>
      </p>

      <div className="relative">
        <h1 className="display-xl !text-[clamp(6rem,34vw,30rem)] !leading-[0.78]">
          4<span className="serif text-emerald">0</span>4
        </h1>
        <p className="statement mt-6 max-w-3xl !text-[clamp(1.6rem,3.4vw,3.2rem)]">
          This page didn&apos;t make it <span className="serif text-emerald">beyond the demo.</span>
        </p>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-6">
        <a href="/" className="btn-line">
          Back to the portfolio <span className="arrow" aria-hidden>→</span>
        </a>
        <p className="label text-muted">{site.location}</p>
      </div>
    </main>
  );
}
