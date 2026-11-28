import Image from "next/image";
import type { Preview } from "@/content/work";

/**
 * Designed "artifact" previews for each case study. Only Continental has a
 * real screenshot; the others visualise facts from their case studies.
 */
export default function WorkPreview({ kind, large = false }: { kind: Preview; large?: boolean }) {
  const pad = large ? "p-8 md:p-12" : "p-6";
  switch (kind) {
    case "continental":
      return (
        <div className="absolute inset-0 flex flex-col bg-[#0c0f0d]">
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <span className="h-2 w-2 rounded-full bg-bone/20" />
            <span className="h-2 w-2 rounded-full bg-bone/20" />
            <span className="h-2 w-2 rounded-full bg-bone/20" />
            <span className="label ml-3 truncate !text-[0.6rem] text-muted">continental-dry-cleaners.vercel.app</span>
          </div>
          <div className="relative flex-1">
            <Image
              src="/media/work/continental.webp"
              alt=""
              fill
              sizes={large ? "(min-width: 1024px) 50vw, 92vw" : "28rem"}
              className="object-cover object-top"
            />
          </div>
        </div>
      );
    case "doc":
      return (
        <div className={`absolute inset-0 flex flex-col justify-between bg-[radial-gradient(90%_80%_at_20%_0%,rgba(0,217,139,0.16),transparent_60%),#090c0a] ${pad}`}>
          <p className="label text-muted">api-gateway :8080</p>
          <div className="grid grid-cols-2 gap-2.5">
            {["ocr-svc", "search-svc", "auth-svc", "queue"].map((s, i) => (
              <span
                key={s}
                className="label flex items-center gap-2 border border-emerald/30 bg-obsidian/70 px-3 py-2.5 text-bone"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald shadow-[0_0_8px_rgba(0,217,139,0.9)]"
                  style={{ opacity: 1 - i * 0.15 }}
                />
                {s}
              </span>
            ))}
          </div>
          <p className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-emerald">
            4 services · RabbitMQ · traced
          </p>
        </div>
      );
    case "med":
      return (
        <div className={`absolute inset-0 flex flex-col justify-center gap-2 bg-[#070908] font-mono text-sm ${pad}`}>
          <p className="text-bone">&gt; triage --conservative</p>
          <p className="text-emerald">✓ 13 clinics indexed</p>
          <p className="text-emerald">✓ appointments · pharmacy</p>
          <p className="text-muted">Kenya-first care</p>
          <span className="mt-2 inline-block h-4 w-2 animate-pulse bg-emerald" aria-hidden />
        </div>
      );
    case "water":
      return (
        <div className={`absolute inset-0 flex flex-col justify-between bg-[radial-gradient(80%_70%_at_80%_100%,rgba(0,217,139,0.14),transparent_65%),#090c0a] ${pad}`}>
          <div>
            <p className="font-display text-[clamp(3rem,6vw,5rem)] font-extrabold leading-none tracking-[-0.03em] text-bone">
              67.4<span className="text-emerald">%</span>
            </p>
            <p className="label mt-2 text-muted">Best test accuracy</p>
          </div>
          <div className="flex items-end gap-3">
            {[
              ["LR", 62.8],
              ["RF", 67.4],
              ["GB", 66.9],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-1 flex-col items-center gap-2">
                <span
                  className={`w-full ${k === "RF" ? "bg-emerald" : "bg-bone/25"}`}
                  style={{ height: `${(Number(v) - 55) * 6}px` }}
                />
                <span className="label text-muted">{k}</span>
              </div>
            ))}
          </div>
          <p className="label text-muted">3 models · 3,276 samples</p>
        </div>
      );
    case "safari":
      return (
        <div className={`absolute inset-0 flex flex-col justify-between bg-[#090c0a] ${pad}`}>
          <p className="flex items-center gap-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            NBO
            <span className="relative h-px flex-1 bg-line">
              <span className="absolute inset-y-0 left-0 w-2/3 bg-emerald" />
            </span>
            MBA
          </p>
          <div className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: 24 }, (_, i) => (
              <span
                key={i}
                className={`aspect-square rounded-[3px] border ${
                  i === 13
                    ? "border-emerald bg-emerald"
                    : [2, 5, 8, 9, 17, 20].includes(i)
                      ? "border-bone/10 bg-bone/15"
                      : "border-bone/20"
                }`}
              />
            ))}
          </div>
          <p className="label text-emerald">Seat 14A · selected</p>
        </div>
      );
  }
}
