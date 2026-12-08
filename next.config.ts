import type { NextConfig } from "next";

// GITHUB_PAGES=true produces a fully static export in out/ for GitHub Pages.
// Cache Components and Partial Prefetching aren't supported with
// `output: 'export'`, so that build turns them off and swaps the cached
// GitHub helpers for build-time ones.
const isPages = process.env.GITHUB_PAGES === "true";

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
        rules: cssRule,
        resolveAlias: {
          "@/lib/github": "./src/lib/github.static.ts",
        },
      },
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      turbopack: { rules: cssRule },
    };

export default nextConfig;
