# henriqueprodr.github.io

Personal site and open-source macOS tools showcase for **Henrique Rodrigues**, built around a native WebGL2 port of an ASCII Schwarzschild black-hole renderer (`"event horizon "` glyphs, Doppler-beamed accretion disk, polar jets, dual-pass bloom).

- **Stack:** Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`), `motion/react`, `lucide-react`.
- **Graphics:** pure WebGL2 + GLSL ES 3.00. See `src/lib/blackhole-shaders.ts`, `blackhole-engine.ts`, `blackhole-scene.ts` and `timeline.ts`.
- **Design system:** `DESIGN.md`.

## Develop

```sh
npm install
npm run build && npm run start -- -p 3000   # production build at http://localhost:3000
npx tsc --noEmit && npm run lint            # checks
```

Append `?webgl` to the URL to bypass the software-renderer guard when testing in headless browsers.

## Edit content

| What | Where |
| --- | --- |
| GitHub, LinkedIn, email, resume links | `src/data/profile.ts` |
| Resume PDF | replace `public/resume.pdf` |
| Apps, copy, specs, Under the Hood, repo names | `src/data/apps.ts` |
| App recordings / screenshots | `public/media/{slug}-preview.mp4` or `.png` |
| App icons | `public/media/{slug}-icon.png` (48×48 @2x) |

GitHub stars, latest tag, download asset and release notes come from the GitHub API at build time and fall back to the defaults in `apps.ts` when a repo is private, missing or rate-limited.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds a static export (`GITHUB_PAGES=true npm run build` → `out/`) on every push to `main`, on demand, and daily (to refresh stars), then publishes it with GitHub Pages. Pages must be set to **Settings → Pages → Source: GitHub Actions**.

Cache Components (`'use cache'`, `cacheLife`, `cacheTag`) are used for the regular Next.js server build; static export doesn't support them, so the Pages build swaps `src/lib/github.ts` for `src/lib/github.static.ts`.
