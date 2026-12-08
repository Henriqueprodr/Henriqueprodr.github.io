import type { Capability } from "@/data/apps";

export function Capabilities({ items }: { items: Capability[] }) {
  return (
    <section aria-labelledby="caps-title">
      <h2 id="caps-title" className="font-mono text-[13px] font-medium tracking-[0.12em] text-text-muted uppercase">
        Key capabilities
      </h2>
      <ul className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border-subtle bg-border-subtle sm:grid-cols-2">
        {items.map((c, i) => (
          <li key={c.title} className="bg-surface p-6">
            <span className="font-mono text-[13px] text-accent-amber">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 text-[18px] text-text-primary">{c.title}</h3>
            <p className="mt-1.5 text-[15px] text-text-secondary">{c.body}</p>
          </li>
        ))}
        {items.length % 2 === 1 ? <li aria-hidden className="hidden bg-surface sm:block" /> : null}
      </ul>
    </section>
  );
}
