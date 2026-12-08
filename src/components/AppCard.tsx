import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { AppSpec } from "@/data/apps";
import type { RepoMeta } from "@/lib/github";
import { CategoryPill } from "./CategoryPill";
import { pillClass } from "./PillLink";

export function AppCard({ app, meta }: { app: AppSpec; meta: RepoMeta }) {
  return (
    <article className="relative flex h-full flex-col rounded-card border border-border-subtle bg-surface p-6 specular sm:p-7">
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
        <Link
          href={`/apps/${app.slug}`}
          aria-label={`${app.name} details and download`}
          className={pillClass(
            "secondary",
            "sm",
            "group/btn ease-out hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
          )}
        >
          Details &amp; download
          <ArrowRight aria-hidden className="transition-transform duration-200 group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
