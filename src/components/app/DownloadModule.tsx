import { ArrowDown } from "lucide-react";
import type { AppSpec } from "@/data/apps";
import type { RepoMeta } from "@/lib/github";
import { CopyHomebrew } from "./CopyHomebrew";
import { StarPill } from "./StarPill";

export function DownloadModule({ app, meta }: { app: AppSpec; meta: RepoMeta }) {
  const telemetry = [app.arch, app.minMacOS, meta.version, meta.sizeMB ? `${meta.sizeMB} MB` : null].filter(Boolean);
  return (
    <section aria-label={`Download ${app.name}`} className="flex flex-col items-center text-center">
      <a
        href={meta.downloadUrl}
        className="inline-flex h-13 items-center gap-2.5 rounded-control bg-text-primary px-7 text-[16px] font-medium text-void transition-[background-color,box-shadow] duration-200 hover:bg-accent-amber hover:shadow-emission"
        {...(meta.assetName ? { download: meta.assetName } : { target: "_blank", rel: "noopener noreferrer" })}
      >
        <ArrowDown aria-hidden className="size-5" strokeWidth={2} />
        Download for Mac
      </a>

      <p className="mt-4 font-mono text-[13px] text-text-muted">
        {telemetry.map((t, i) => (
          <span key={i}>
            {i > 0 ? <span aria-hidden> · </span> : null}
            {t}
          </span>
        ))}
      </p>

      <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-[14px] text-text-secondary">
        <CopyHomebrew command={app.homebrew} />
        <span aria-hidden className="text-text-muted">
          ·
        </span>
        <a
          href={meta.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm underline decoration-border-strong decoration-dotted underline-offset-4 transition-colors hover:text-accent-amber hover:decoration-accent-amber"
        >
          View source &amp; releases on GitHub
        </a>
      </p>

      <p className="mt-8 max-w-[440px] text-[15px] text-text-muted">
        I build useful macOS tools and give them away open-source.
        <br />
        A star on GitHub goes a long way.
      </p>
      <div className="mt-5">
        <StarPill href={meta.repoUrl} stars={meta.stars} />
      </div>
    </section>
  );
}
