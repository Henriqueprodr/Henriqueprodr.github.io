import { cacheLife, cacheTag } from "next/cache";
import { fetchRepoMeta, type RepoMeta } from "./github-core";

export type { RepoMeta };

// Cached server boundaries. The static-export build (GitHub Pages) swaps this
// module for ./github.static.ts, because Cache Components can't be used with
// `output: 'export'`.

export async function getRepoMeta(slug: string): Promise<RepoMeta> {
  "use cache";
  cacheLife("hours");
  cacheTag("github-apps");
  return fetchRepoMeta(slug);
}

export async function getAllRepoMeta(slugs: string[]): Promise<Record<string, RepoMeta>> {
  "use cache";
  cacheLife("hours");
  cacheTag("github-apps");
  const entries = await Promise.all(slugs.map(async (s) => [s, await fetchRepoMeta(s)] as const));
  return Object.fromEntries(entries);
}

export async function getBuildYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
