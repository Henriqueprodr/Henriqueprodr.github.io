import type { Tone } from "@/data/apps";

const tones: Record<Tone, string> = {
  doppler: "border-accent-doppler/35 text-accent-doppler",
  ice: "border-accent-ice/35 text-accent-ice",
};

export function CategoryPill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-control border bg-surface px-2 text-[13px] leading-none font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
