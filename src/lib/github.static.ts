import { fetchRepoMeta, type RepoMeta } from "./github-core";

export type { RepoMeta };

// Static-export twin of ./github.ts (aliased in next.config.ts when
// GITHUB_PAGES=true). Everything runs once at build time; the Pages workflow
// rebuilds daily so stars and releases stay fresh.

export async function getRepoMeta(slug: string): Promise<RepoMeta> {
  return fetchRepoMeta(slug);
}

export async function getAllRepoMeta(slugs: string[]): Promise<Record<string, RepoMeta>> {
  const entries = await Promise.all(slugs.map(async (s) => [s, await fetchRepoMeta(s)] as const));
  return Object.fromEntries(entries);
}

export async function getBuildYear(): Promise<number> {
  return new Date().getFullYear();
}
