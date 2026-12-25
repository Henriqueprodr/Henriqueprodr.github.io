import type { Metadata } from "next";
import { APPS } from "@/data/apps";
import { AppCard } from "@/components/AppCard";
import { BANNER_ALT } from "@/data/profile";
import { getAllRepoMeta } from "@/lib/github";

const TITLE = "Open-source macOS apps";
const DESCRIPTION = `Free, open-source macOS apps by Henrique Rodrigues: ${APPS.map((app) => app.name).join(", ")}.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // A page-level openGraph replaces the root one, so the shared banner is listed again here.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: BANNER_ALT }],
  },
};

export default async function AppsPage() {
  const meta = await getAllRepoMeta(APPS.map((a) => a.slug));
  return (
    <main id="main" className="pt-16">
      <div className="mx-auto max-w-landing px-5 py-16 sm:px-8 sm:py-24">
        <header className="max-w-[720px]">
          <h1 className="text-[clamp(36px,6vw,56px)] text-text-primary">{TITLE}</h1>
          <p className="mt-4 text-[17px] text-text-secondary">
            Things I&apos;m building for my own Mac. Each one is free and open source, and anything not released yet is
            marked as in development.
          </p>
        </header>
        <ul className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2">
          {APPS.map((app) => (
            <li key={app.slug}>
              <AppCard app={app} meta={meta[app.slug]} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
