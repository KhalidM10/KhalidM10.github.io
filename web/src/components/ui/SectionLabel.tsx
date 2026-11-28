type Props = { index: string; title: string; className?: string };

export default function SectionLabel({ index, title, className = "" }: Props) {
  return (
    <p className={`label flex items-center gap-3 text-muted ${className}`} data-reveal-fade>
      <span className="text-emerald">{index}</span>
      <span aria-hidden className="h-px w-8 bg-current opacity-40" />
      <span>{title}</span>
    </p>
  );
}
