import type { ComponentType } from "react";
import { BetterDockySchematic } from "./BetterDocky";
import { CommonplaceSchematic } from "./Commonplace";
import { IrisSchematic } from "./Iris";
import { LivePaneSchematic } from "./LivePane";
import { NudgeSchematic } from "./Nudge";
import { OpenDeriveSchematic } from "./OpenDerive";

const SCHEMATICS: Record<string, ComponentType> = {
  betterdocky: BetterDockySchematic,
  openderive: OpenDeriveSchematic,
  iris: IrisSchematic,
  commonplace: CommonplaceSchematic,
  nudge: NudgeSchematic,
  livepane: LivePaneSchematic,
};

export function Schematic({ slug }: { slug: string }) {
  const S = SCHEMATICS[slug];
  return S ? <S /> : null;
}
