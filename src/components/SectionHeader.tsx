export function SectionHeader({
  index,
  label,
  id,
  title,
  lede,
}: {
  index: string;
  label: string;
  id: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="max-w-[720px]">
      <p className="flex items-center gap-3 font-mono text-[13px] tracking-[0.12em] text-text-muted uppercase">
        <span className="text-accent-amber">{index}</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        {label}
      </p>
      <h2 id={id} className="mt-5 text-[clamp(32px,4.6vw,48px)] text-text-primary">
        {title}
      </h2>
      {lede ? <p className="mt-4 text-[17px] text-text-secondary">{lede}</p> : null}
    </header>
  );
}
