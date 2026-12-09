import fs from "node:fs";
import path from "node:path";
import type { AppSpec } from "@/data/apps";
import { Demo, hasDemo } from "../demos";
import { Schematic } from "../schematics";
import { WindowChrome } from "./WindowChrome";

/**
 * The stage shows, in order: the app's animated demo (src/components/demos), a file at
 * public/media/{slug}-preview.mp4 / .png, or the bespoke static schematic.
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
    <WindowChrome title={app.name}>
      {hasDemo(app.slug) ? (
        <Demo slug={app.slug} />
      ) : media?.kind === "video" ? (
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

/** The app's icon from public/media/{slug}-icon.png, or a monogram tile until one exists. */
export function AppIcon({ app, size = 48 }: { app: AppSpec; size?: number }) {
  const png = path.join(process.cwd(), "public", "media", `${app.slug}-icon.png`);
  if (fs.existsSync(png)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/media/${app.slug}-icon.png`} alt="" width={size} height={size} className="shrink-0" />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-card border border-border-strong bg-elevated font-display text-[18px] text-text-primary specular"
    >
      {app.monogram}
    </span>
  );
}
