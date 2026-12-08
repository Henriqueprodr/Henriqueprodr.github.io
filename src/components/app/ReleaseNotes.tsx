import { Markdown } from "@/lib/markdown";
import type { RepoMeta } from "@/lib/github";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

export function ReleaseNotes({ meta }: { meta: RepoMeta }) {
  return (
    <section aria-labelledby="notes-title">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="notes-title" className="font-mono text-[13px] font-medium tracking-[0.12em] text-text-muted uppercase">
          Latest release
        </h2>
        <p className="font-mono text-[13px] text-text-muted">
          {meta.version}
          {meta.publishedAt ? (
            <>
              <span aria-hidden> · </span>
              <time dateTime={meta.publishedAt}>{formatDate(meta.publishedAt)}</time>
            </>
          ) : null}
        </p>
      </div>
      <div className="mt-5 rounded-card border border-border-subtle bg-surface p-6 specular">
        <Markdown source={meta.releaseNotes} />
      </div>
    </section>
  );
}
