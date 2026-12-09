import type { NextConfig } from "next";

// GITHUB_PAGES=true produces a fully static export in out/ for the Cloudflare Worker's static assets.
// Cache Components and Partial Prefetching aren't supported with
// `output: 'export'`, so that build turns them off and swaps the cached
// GitHub helpers for build-time ones.
const isPages = process.env.GITHUB_PAGES === "true";

// Pin the workspace root (a stray lockfile lives in the home directory).
const root = process.cwd();

const cssRule = {
  "*.css": {
    loaders: ["@tailwindcss/turbopack"],
    as: "*.css",
  },
};

const nextConfig: NextConfig = isPages
  ? {
      output: "export",
      trailingSlash: true,
      images: { unoptimized: true },
      turbopack: {
        root,
        rules: cssRule,
        resolveAlias: {
          "@/lib/github": "./src/lib/github.static.ts",
        },
      },
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      turbopack: { root, rules: cssRule },
    };

export default nextConfig;
