import { Star } from "lucide-react";
import { GitHubMark } from "../icons";

export function StarPill({ href, stars }: { href: string; stars: number }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 items-center gap-2.5 rounded-control border border-border-strong bg-surface pr-1.5 pl-4 text-[15px] font-medium text-text-primary specular transition-colors hover:border-accent-amber/60 hover:bg-elevated"
    >
      <GitHubMark className="size-[18px]" />
      Star on GitHub
      <span className="inline-flex h-8 items-center gap-1.5 rounded-control bg-elevated px-3 font-mono text-[13px] text-text-primary">
        <Star aria-hidden className="size-3.5 fill-accent-amber text-accent-amber" />
        <span className="sr-only">Current stars:</span>
        {stars.toLocaleString("en-US")}
      </span>
    </a>
  );
}
