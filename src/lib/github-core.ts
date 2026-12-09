import { getApp, type AppSpec } from "@/data/apps";
import { GITHUB_URL, isPlaceholder } from "@/data/profile";

export interface RepoMeta {
  /** True when the public GitHub API answered for this repo. */
  live: boolean;
  repoUrl: string;
  releasesUrl: string;
  stars: number;
  version: string;
  /** Latest .dmg/.zip asset, or the releases page when there isn't one. */
  downloadUrl: string;
  assetName: string | null;
  sizeMB: string | null;
  releaseNotes: string;
  publishedAt: string | null;
}

interface GhRepo {
  html_url: string;
  stargazers_count: number;
  private: boolean;
}

interface GhAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GhRelease {
  tag_name: string;
  html_url: string;
  body: string | null;
  published_at: string | null;
  assets: GhAsset[];
}

const API = "https://api.github.com";

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function fallbackMeta(app: AppSpec): RepoMeta {
  const { asset } = app.fallback;
  if (app.status === "released" && asset) {
    // Released but the API didn't answer (rate limit, outage): link the known release asset directly.
    const repoUrl = `https://github.com/${app.repo.owner}/${app.repo.name}`;
    return {
      live: true,
      repoUrl,
      releasesUrl: `${repoUrl}/releases`,
      stars: app.fallback.stars,
      version: `v${app.fallback.version}`,
      downloadUrl: `${repoUrl}/releases/download/v${app.fallback.version}/${asset}`,
      assetName: asset,
      sizeMB: null,
      releaseNotes: app.fallback.releaseNotes,
      publishedAt: null,
    };
  }
  // Repo isn't public yet: point every GitHub link at the profile instead of a 404.
  return {
    live: false,
    repoUrl: GITHUB_URL,
    releasesUrl: GITHUB_URL,
    stars: app.fallback.stars,
    version: app.fallback.version,
    downloadUrl: GITHUB_URL,
    assetName: null,
    sizeMB: null,
    releaseNotes: app.fallback.releaseNotes,
    publishedAt: null,
  };
}

function pickAsset(assets: GhAsset[]): GhAsset | null {
  return (
    assets.find((a) => a.name.toLowerCase().endsWith(".dmg")) ??
    assets.find((a) => a.name.toLowerCase().endsWith(".zip")) ??
    null
  );
}

/** Never throws: placeholder owners, private repos and rate limits all fall back. */
export async function fetchRepoMeta(slug: string): Promise<RepoMeta> {
  const app = getApp(slug);
  if (!app) throw new Error(`Unknown app: ${slug}`);
  const { owner, name } = app.repo;
  if (isPlaceholder(owner)) return fallbackMeta(app);

  const repo = await getJson<GhRepo>(`${API}/repos/${owner}/${name}`);
  if (!repo || repo.private) return fallbackMeta(app);

  const releasesUrl = `${repo.html_url}/releases`;
  const release = await getJson<GhRelease>(`${API}/repos/${owner}/${name}/releases/latest`);
  if (!release) {
    const fallback = fallbackMeta(app);
    if (fallback.assetName) return { ...fallback, stars: repo.stargazers_count };
  }
  const asset = release ? pickAsset(release.assets) : null;
  // A generated body that's only the "Full Changelog" link says less than the written notes.
  const body = release?.body?.trim() ?? "";
  const notes = /^\*\*Full Changelog\*\*: \S+$/.test(body) ? "" : body;

  return {
    live: true,
    repoUrl: repo.html_url,
    releasesUrl,
    stars: repo.stargazers_count,
    version: release?.tag_name ?? app.fallback.version,
    downloadUrl: asset?.browser_download_url ?? (release?.html_url || releasesUrl),
    assetName: asset?.name ?? null,
    sizeMB: asset ? (asset.size / (1024 * 1024)).toFixed(1) : null,
    releaseNotes: notes || app.fallback.releaseNotes,
    publishedAt: release?.published_at ?? null,
  };
}
