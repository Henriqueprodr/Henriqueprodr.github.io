import { APPS } from "@/data/apps";
import { getAllRepoMeta } from "@/lib/github";
import { AppCard } from "./AppCard";
import { SectionHeader } from "./SectionHeader";

export default async function AppsGrid() {
  const meta = await getAllRepoMeta(APPS.map((a) => a.slug));
  return (
    <section id="apps" aria-labelledby="apps-title" className="scroll-mt-20 border-t border-border-subtle">
      <div className="mx-auto max-w-landing px-5 py-24 sm:px-8 sm:py-32">
        <SectionHeader
          id="apps-title"
          title="Open-source macOS apps"
          lede="Things I'm building for my own Mac. They're all still in development, and each will be free, native and open source when it ships."
        />
        <ul className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2">
          {APPS.map((app) => (
            <li key={app.slug}>
              <AppCard app={app} meta={meta[app.slug]} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
