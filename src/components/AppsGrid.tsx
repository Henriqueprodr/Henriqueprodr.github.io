import { APPS, APP_COUNT } from "@/data/apps";
import { getAllRepoMeta } from "@/lib/github";
import { AppCard } from "./AppCard";
import { SectionHeader } from "./SectionHeader";

export default async function AppsGrid() {
  const meta = await getAllRepoMeta(APPS.map((a) => a.slug));
  return (
    <section id="apps" aria-labelledby="apps-title" className="scroll-mt-20 border-t border-border-subtle">
      <div className="mx-auto max-w-landing px-5 py-24 sm:px-8 sm:py-32">
        <SectionHeader
          index="01"
          label={`Open source · ${String(APP_COUNT).padStart(2, "0")} tools`}
          id="apps-title"
          title="Open-source macOS tools"
          lede="Native utilities I design, build and give away. Every one is free, open-source and built on Apple's own frameworks."
        />
        <ul className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2">
          {APPS.map((app, i) => (
            <li key={app.slug}>
              <AppCard app={app} index={String(i + 1).padStart(2, "0")} meta={meta[app.slug]} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
