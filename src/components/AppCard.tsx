import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { AppSpec } from "@/data/apps";
import type { RepoMeta } from "@/lib/github";
import { CategoryPill } from "./CategoryPill";
import { CornerTicks } from "./CornerTicks";

export function AppCard({ app, index, meta }: { app: AppSpec; index: string; meta: RepoMeta }) {
  return (
    <Link
      href={`/apps/${app.slug}`}
      className="group relative flex h-full flex-col rounded-card border border-border-subtle bg-surface p-6 specular transition-colors duration-200 hover:border-border-strong hover:bg-elevated sm:p-7"
    >
      <CornerTicks />
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[13px] text-text-muted">{index}</span>
        <CategoryPill tone={app.tone}>{app.category}</CategoryPill>
      </div>

      <h3 className="mt-7 text-[26px] text-text-primary">{app.name}</h3>
      <p className="mt-2.5 max-w-[46ch] text-[15px] leading-relaxed text-text-secondary">{app.valueProp}</p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-8">
        <div className="flex items-center gap-2 font-mono text-[13px] text-text-muted">
          <span className="inline-flex h-6 items-center gap-1.5 rounded-control bg-inset px-2 text-text-secondary">
            <Star aria-hidden className="size-3.5 fill-accent-amber text-accent-amber" />
            <span className="sr-only">GitHub stars:</span>
            {meta.stars.toLocaleString("en-US")}
          </span>
          <span aria-hidden>·</span>
          <span>{meta.version}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-text-primary transition-colors group-hover:text-accent-amber">
          Inspect &amp; Download
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
