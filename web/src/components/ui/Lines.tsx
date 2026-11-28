import type { ElementType, HTMLAttributes, ReactNode } from "react";

type LinesProps = {
  lines: ReactNode[];
  as?: ElementType;
  lineClassName?: string;
  /** Plain-text version read by assistive tech instead of the split lines. */
  label?: string;
  "data-reveal"?: string;
} & Omit<HTMLAttributes<HTMLElement>, "children">;

/**
 * Renders text as individually masked lines so each can be revealed with a
 * vertical mask. Line breaks are authored, never measured — no layout jank.
 */
export default function Lines({ lines, as: Tag = "p", lineClassName, label, ...rest }: LinesProps) {
  return (
    <Tag {...rest}>
      {label && <span className="sr-only">{label}</span>}
      {lines.map((line, i) => (
        <span key={i} className={`line-mask ${lineClassName ?? ""}`} aria-hidden={label ? true : undefined}>
          <span className="line-inner">{line}</span>
        </span>
      ))}
    </Tag>
  );
}
