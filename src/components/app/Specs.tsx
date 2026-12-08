import { BadgeCheck } from "lucide-react";
import type { AppSpec } from "@/data/apps";
import type { RepoMeta } from "@/lib/github";

export function Specs({ app, meta }: { app: AppSpec; meta: RepoMeta }) {
  const sourceLabel = meta.live ? `${app.repo.owner}/${app.repo.name}` : "Coming to GitHub";
  const rows: { k: string; v: React.ReactNode }[] = [
    { k: "Architecture", v: app.arch },
    { k: "Minimum macOS", v: app.minMacOS },
    { k: "License", v: app.license },
    { k: "Distribution", v: app.distribution },
    {
      k: "Source Code",
      v: (
        <a
          href={meta.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-ice underline decoration-dotted underline-offset-4 hover:text-accent-amber"
        >
          {sourceLabel}
        </a>
      ),
    },
  ];

  return (
    <section aria-labelledby="specs-title">
      <h2 id="specs-title" className="font-mono text-[13px] font-medium tracking-[0.12em] text-text-muted uppercase">
        Technical specs
      </h2>
      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border-subtle bg-border-subtle sm:grid-cols-5">
        {rows.map((r) => (
          <div key={r.k} className="bg-surface px-4 py-4 last:col-span-2 sm:last:col-span-1">
            <dt className="font-mono text-[13px] text-text-muted">{r.k}</dt>
            <dd className="mt-1 text-[14px] break-words text-text-primary">{r.v}</dd>
          </div>
        ))}
      </dl>
      {app.notarized ? (
        <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-[13px] text-accent-bio">
          <BadgeCheck aria-hidden className="size-4" /> Notarized by Apple
        </p>
      ) : null}

      <div className="mt-6 rounded-card border border-border-subtle bg-inset p-6 specular">
        <p className="font-mono text-[13px] tracking-[0.12em] text-accent-doppler uppercase">Under the hood</p>
        <p className="mt-3 text-[15px] text-text-primary">{app.underTheHood.summary}</p>
        <ul className="mt-4 flex flex-col gap-2">
          {app.underTheHood.points.map((p) => (
            <li key={p} className="flex gap-3 font-mono text-[13px] leading-relaxed text-text-secondary">
              <span aria-hidden className="text-text-muted">
                →
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
