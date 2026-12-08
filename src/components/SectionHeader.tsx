export function SectionHeader({ id, title, lede }: { id: string; title: string; lede?: string }) {
  return (
    <header className="max-w-[720px]">
      <h2 id={id} className="text-[clamp(32px,4.6vw,48px)] text-text-primary">
        {title}
      </h2>
      {lede ? <p className="mt-4 text-[17px] text-text-secondary">{lede}</p> : null}
    </header>
  );
}
