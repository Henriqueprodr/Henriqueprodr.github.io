import type { Capability } from "@/data/apps";

export function Capabilities({ items }: { items: Capability[] }) {
  return (
    <section aria-labelledby="caps-title">
      <h2 id="caps-title" className="text-[22px] text-text-primary">
        What it does
      </h2>
      <ul className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border-subtle bg-border-subtle sm:grid-cols-2">
        {items.map((c) => (
          <li key={c.title} className="bg-surface p-6">
            <h3 className="text-[18px] text-text-primary">{c.title}</h3>
            <p className="mt-1.5 text-[15px] text-text-secondary">{c.body}</p>
          </li>
        ))}
        {items.length % 2 === 1 ? <li aria-hidden className="hidden bg-surface sm:block" /> : null}
      </ul>
    </section>
  );
}
