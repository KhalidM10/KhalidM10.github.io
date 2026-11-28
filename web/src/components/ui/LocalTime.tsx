"use client";

import { useEffect, useState } from "react";
import { site } from "@/config/site";

const fmt = () =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: site.timeZone,
  });

/** Live local time in Istanbul. Renders a placeholder until mounted. */
export default function LocalTime({ className = "" }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const f = fmt();
    const tick = () => setTime(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time className={`tabular-nums ${className}`} suppressHydrationWarning>
      {time ?? "--:--"}
    </time>
  );
}
