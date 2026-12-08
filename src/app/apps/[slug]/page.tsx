import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { APPS, APP_COUNT, appIndex, getApp } from "@/data/apps";
import { getRepoMeta } from "@/lib/github";
import { CategoryPill } from "@/components/CategoryPill";
import { Capabilities } from "@/components/app/Capabilities";
import { DownloadModule } from "@/components/app/DownloadModule";
import { GatekeeperNote } from "@/components/app/GatekeeperNote";
import { AppIcon, MediaStage } from "@/components/app/MediaStage";
import { ReleaseNotes } from "@/components/app/ReleaseNotes";
import { Specs } from "@/components/app/Specs";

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
    openGraph: { title: `${app.name} — ${app.tagline}`, description: app.description },
  };
}

export default async function AppPage({ params }: PageProps<"/apps/[slug]">) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();
  const meta = await getRepoMeta(slug);

  return (
    <main id="main" className="pt-16">
      <div className="mx-auto max-w-editorial px-5 pt-10 sm:px-8 sm:pt-14">
        <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4">
          <Link
            href="/#apps"
            className="group inline-flex items-center gap-1.5 rounded-sm text-[14px] text-text-secondary transition-colors hover:text-accent-amber"
          >
            <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
            All Apps
          </Link>
          <span className="font-mono text-[13px] tracking-[0.12em] text-text-muted">
            TOOL {appIndex(slug)} / {String(APP_COUNT).padStart(2, "0")}
          </span>
        </nav>

        <header className="mt-12 flex flex-col items-center text-center">
          <AppIcon app={app} />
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
          <DownloadModule app={app} meta={meta} />
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-stage px-5 sm:px-8">
        <MediaStage app={app} />
      </div>

      <div className="mx-auto flex max-w-editorial flex-col gap-16 px-5 py-20 sm:px-8">
        <Capabilities items={app.capabilities} />
        <Specs app={app} meta={meta} />
        {!app.notarized ? <GatekeeperNote name={app.name} homebrew={app.homebrew} /> : null}
        <ReleaseNotes meta={meta} />
        <p className="border-t border-border-subtle pt-6 text-[14px] text-text-muted">
          {app.name} is an independent, open-source project released under the {app.license} license. It is not
          affiliated with, sponsored or endorsed by Apple Inc. Mac and macOS are trademarks of Apple Inc.
        </p>
      </div>
    </main>
  );
}
