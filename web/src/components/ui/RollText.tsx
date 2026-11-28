import type { ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** Colour the final character emerald (e.g. a closing full stop). */
  accentLast?: boolean;
};

/**
 * Splits text into masked characters, grouped by word so long titles wrap.
 *
 *  .roll-inner  — animated by GSAP for the entrance (rises from its mask)
 *  .roll-face   — two stacked copies; CSS rolls them up on `.roll-host` hover
 *
 * Screen readers get the plain string once.
 */
export default function RollText({ text, as: Tag = "span", className = "", id, accentLast = false }: Props) {
  const words = text.split(" ");
  const total = text.replace(/ /g, "").length;
  let n = 0;
  return (
    <Tag className={`roll-text ${className}`} id={id}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex flex-wrap gap-x-[0.24em]">
        {words.map((word, wi) => (
          <span key={wi} className="inline-flex whitespace-pre">
            {Array.from(word).map((c) => {
              const i = n++;
              return (
                <span key={i} className="roll-char" style={{ ["--i" as string]: i }}>
                  <span className="roll-inner">
                    <span className={`roll-face ${accentLast && i === total - 1 ? "text-emerald" : ""}`}>{c}</span>
                    <span className="roll-face roll-alt">{c}</span>
                  </span>
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </Tag>
  );
}
