import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { APPS, getApp, isInDevelopment } from "@/data/apps";
import { InDevelopmentBadge } from "@/components/AppCard";
import { getRepoMeta } from "@/lib/github";
import { CategoryPill } from "@/components/CategoryPill";
import { Capabilities } from "@/components/app/Capabilities";
import { DownloadModule } from "@/components/app/DownloadModule";
import { GatekeeperNote } from "@/components/app/GatekeeperNote";
import { AppIcon, MediaStage } from "@/components/app/MediaStage";
import { ReleaseNotes } from "@/components/app/ReleaseNotes";
import { Specs } from "@/components/app/Specs";

const BANNER_ALT = "Henrique Rodrigues, CS + Biology at Northeastern, beside the Mandelbrot set in glowing halftone dots";

export function generateStaticParams() {
  return APPS.map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({ params }: PageProps<"/apps/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  return {
    title: `${app.name} for macOS`,
    description: `${app.tagline} ${app.description}`,
    // A page-level openGraph replaces the root one, so the shared banner is listed again here.
    openGraph: {
      title: `${app.name} — ${app.tagline}`,
      description: app.description,
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: BANNER_ALT }],
    },
  };
}

export default async function AppPage({ params }: PageProps<"/apps/[slug]">) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();
  const meta = await getRepoMeta(slug);
  const dev = isInDevelopment(app);

  return (
    <main id="main" className="pt-16">
      <div className="mx-auto max-w-editorial px-5 pt-10 sm:px-8 sm:pt-14">
        <nav aria-label="Breadcrumb">
          <Link
            href="/#apps"
            className="group inline-flex items-center gap-1.5 rounded-sm text-[14px] text-text-secondary transition-colors hover:text-accent-amber"
          >
            <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
            All apps
          </Link>
        </nav>

        <header className="mt-12 flex flex-col items-center text-center">
          <AppIcon app={app} size={80} />
          <div className="mt-5">
            <CategoryPill tone={app.tone}>{app.category}</CategoryPill>
          </div>
          <h1 className="mt-5 text-[clamp(40px,7vw,60px)] text-text-primary">{app.name}</h1>
          <p className="mt-4 max-w-[560px] font-display text-[20px] leading-snug font-medium text-text-primary sm:text-[22px]">
            {app.tagline}
          </p>
          <p className="mt-4 max-w-[620px] text-[16px] text-text-secondary">{app.description}</p>
        </header>

        <div className="mt-12">
          {dev ? (
            <section aria-label={`${app.name} availability`} className="flex flex-col items-center gap-3 text-center">
              <InDevelopmentBadge />
              <p className="text-[15px] text-text-secondary">
                {app.name} isn&apos;t released yet. Downloads will appear here when it ships.
              </p>
            </section>
          ) : (
            <DownloadModule app={app} meta={meta} />
          )}
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-stage px-5 sm:px-8">
        <MediaStage app={app} />
      </div>

      <div className="mx-auto flex max-w-editorial flex-col gap-16 px-5 py-20 sm:px-8">
        <Capabilities items={app.capabilities} />
        <Specs app={app} meta={meta} />
        {!dev && !app.notarized ? <GatekeeperNote name={app.name} homebrew={app.homebrew} /> : null}
        {!dev ? <ReleaseNotes meta={meta} /> : null}
        <p className="border-t border-border-subtle pt-6 text-[14px] text-text-muted">
          {app.name} is an independent, open-source project released under the {app.license} license. It is not
          affiliated with, sponsored or endorsed by Apple Inc. Mac and macOS are trademarks of Apple Inc.
        </p>
      </div>
    </main>
  );
}
