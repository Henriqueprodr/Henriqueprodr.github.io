import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { AppSpec } from "@/data/apps";
import type { RepoMeta } from "@/lib/github";
import { CategoryPill } from "./CategoryPill";

export function AppCard({ app, meta }: { app: AppSpec; meta: RepoMeta }) {
  return (
    <Link
      href={`/apps/${app.slug}`}
      className="group relative flex h-full flex-col rounded-card border border-border-subtle bg-surface p-6 specular transition-[transform,border-color,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-border-strong hover:bg-elevated motion-reduce:hover:translate-y-0 sm:p-7"
    >
      <div>
        <CategoryPill tone={app.tone}>{app.category}</CategoryPill>
      </div>

      <h3 className="mt-6 text-[26px] text-text-primary">{app.name}</h3>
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
        <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-text-primary">
          Details &amp; download
          <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
