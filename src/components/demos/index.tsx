import type { ComponentType } from "react";
import { BetterDockDemo } from "./BetterDock";
import { IrisDemo } from "./Iris";
import { OpenDeriveDemo } from "./OpenDerive";

// Animated app demos (built by the portfolio-media skill). One entry per slug;
// an entry here replaces the app's static schematic in the media stage.
const DEMOS: Record<string, ComponentType> = {
  betterdock: BetterDockDemo,
  iris: IrisDemo,
  openderive: OpenDeriveDemo,
};

export function hasDemo(slug: string) {
  return slug in DEMOS;
}

export function Demo({ slug }: { slug: string }) {
  const D = DEMOS[slug];
  return D ? <D /> : null;
}
