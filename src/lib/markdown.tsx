import type { ReactNode } from "react";

// Minimal, safe Markdown → React for GitHub release notes: headings, lists,
// fenced code, paragraphs, and inline code / bold / links. No raw HTML.

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("`")) {
      out.push(
        <code key={key} className="rounded-control bg-inset px-1.5 py-0.5 font-mono text-[13px] text-text-primary">
          {tok.slice(1, -1)}
        </code>,
      );
    } else if (tok.startsWith("**")) {
      out.push(
        <strong key={key} className="font-medium text-text-primary">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else {
      const label = tok.slice(1, tok.indexOf("]"));
      const href = tok.slice(tok.indexOf("(") + 1, -1);
      const safe = /^https?:\/\//.test(href) ? href : "#";
      out.push(
        <a
          key={key}
          href={safe}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-ice underline decoration-dotted underline-offset-4 hover:text-accent-amber"
        >
          {label}
        </a>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) body.push(lines[i++]);
      i++;
      blocks.push(
        <pre
          key={k++}
          className="overflow-x-auto rounded-card border border-border-subtle bg-inset px-4 py-3 font-mono text-[13px] leading-relaxed text-text-secondary"
        >
          <code>{body.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const cls =
        level <= 1 ? "text-[22px] text-text-primary" : "text-[18px] text-text-primary";
      blocks.push(
        level <= 1 ? (
          <h3 key={k++} className={cls}>
            {inline(h[2], `h${k}`)}
          </h3>
        ) : (
          <h4 key={k++} className={cls}>
            {inline(h[2], `h${k}`)}
          </h4>
        ),
      );
      i++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      blocks.push(
        <ul key={k++} className="flex flex-col gap-1.5 pl-1">
          {items.map((it, j) => (
            <li key={j} className="flex gap-3 text-[15px] text-text-secondary">
              <span aria-hidden className="mt-[0.7em] size-1 shrink-0 rounded-full bg-text-muted" />
              <span>{inline(it, `li${k}-${j}`)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("```") &&
      !/^#{1,4}\s/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i])
    ) {
      para.push(lines[i++].trim());
    }
    blocks.push(
      <p key={k++} className="text-[15px] text-text-secondary">
        {inline(para.join(" "), `p${k}`)}
      </p>,
    );
  }
  return <div className="flex flex-col gap-4">{blocks}</div>;
}
