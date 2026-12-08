import fs from "node:fs";
import path from "node:path";
import type { AppSpec } from "@/data/apps";
import { Schematic } from "../schematics";
import { WindowChrome } from "./WindowChrome";

/**
 * Drop a real recording or screenshot at public/media/{slug}-preview.mp4 / .png
 * and it replaces the bespoke schematic automatically on the next build.
 */
function findMedia(slug: string): { kind: "video" | "image"; src: string } | null {
  const dir = path.join(process.cwd(), "public", "media");
  for (const [ext, kind] of [
    ["mp4", "video"],
    ["png", "image"],
  ] as const) {
    if (fs.existsSync(path.join(dir, `${slug}-preview.${ext}`))) return { kind, src: `/media/${slug}-preview.${ext}` };
  }
  return null;
}

export function MediaStage({ app }: { app: AppSpec }) {
  const media = findMedia(app.slug);
  return (
    <WindowChrome title={`${app.name} — preview`}>
      {media?.kind === "video" ? (
        <video
          src={media.src}
          className="absolute inset-0 size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          aria-label={`${app.name} screen recording`}
        />
      ) : media?.kind === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.src} alt={`${app.name} screenshot`} className="absolute inset-0 size-full object-cover" />
      ) : (
        <Schematic slug={app.slug} />
      )}
    </WindowChrome>
  );
}

export function AppIcon({ app }: { app: AppSpec }) {
  const png = path.join(process.cwd(), "public", "media", `${app.slug}-icon.png`);
  if (fs.existsSync(png)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/media/${app.slug}-icon.png`} alt="" width={48} height={48} className="size-12 rounded-[11px]" />
    );
  }
  return (
    <span
      aria-hidden
      className="relative flex size-12 shrink-0 items-center justify-center rounded-[11px] border border-border-strong bg-elevated font-display text-[18px] text-text-primary specular"
    >
      {app.monogram}
      <span className="absolute top-1.5 right-1.5 size-1 rounded-pill bg-accent-amber" />
    </span>
  );
}
