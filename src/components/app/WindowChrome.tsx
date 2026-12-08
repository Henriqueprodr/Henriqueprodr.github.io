import type { ReactNode } from "react";

/** Dark 16:10 macOS window frame for previews. */
export function WindowChrome({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-card border border-border-strong bg-inset specular">
      <div className="flex h-9 items-center gap-2 border-b border-border-subtle bg-surface px-3.5">
        <span aria-hidden className="size-2.5 rounded-full border border-border-strong bg-elevated" />
        <span aria-hidden className="size-2.5 rounded-full border border-border-strong bg-elevated" />
        <span aria-hidden className="size-2.5 rounded-full border border-border-strong bg-elevated" />
        <figcaption className="ml-3 truncate font-mono text-[13px] text-text-muted">{title}</figcaption>
      </div>
      <div className="relative aspect-[16/10] w-full overflow-hidden">{children}</div>
    </figure>
  );
}
