# henriquepr.com

Personal site and open-source macOS tools showcase for **Henrique Rodrigues**. The hero background is [ASCII Magic](https://www.ascii-magic.com)'s MIT-licensed "Mandelbrot Zoom" piece in the `dots` look, loaded client-side from ascii-magic.com.

- **Stack:** Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`), `motion/react`, `lucide-react`.
- **Hero:** `src/components/MandelbrotBackdrop.tsx` sizes the `<ascii-art>` element to cover the hero and runs the intro. If the script can't load, the hero stays plain black and the copy still appears.
- **Design system:** `DESIGN.md`.

## Develop

```sh
npm install
npm run build && npm run start -- -p 3000   # production build at http://localhost:3000
npx tsc --noEmit && npm run lint            # checks
```

## Edit content

| What | Where |
| --- | --- |
| GitHub, LinkedIn, email, resume links | `src/data/profile.ts` |
| Resume PDF | replace `public/resume.pdf` |
| Apps, copy, specs, Under the Hood, repo names | `src/data/apps.ts` |
| App recordings / screenshots | `public/media/{slug}-preview.mp4` or `.png` |
| App icons | `public/media/{slug}-icon.png` (48×48 @2x) |

GitHub stars, latest tag, download asset and release notes come from the GitHub API at build time and fall back to the defaults in `apps.ts` when a repo is private, missing or rate-limited.

## Deploy (Cloudflare)

The live site is **https://henriquepr.com**, served by the Cloudflare Worker `henriquepr` with static assets from the export in `out/`. `wrangler.jsonc` describes it: assets-only, `404.html` for misses, and custom domains for the apex and `www`. A zone redirect rule sends `www` to the apex with a 301, and Always Use HTTPS is on. `public/_headers` sets the CSP, HSTS and the other security headers.

```sh
GITHUB_PAGES=true npm run build && npx wrangler deploy
```

## Deploy (GitHub Pages mirror)

`.github/workflows/deploy.yml` builds a static export (`GITHUB_PAGES=true npm run build` → `out/`) on every push to `main`, on demand, and daily (to refresh stars), then publishes it with GitHub Pages. Pages must be set to **Settings → Pages → Source: GitHub Actions**.

Cache Components (`'use cache'`, `cacheLife`, `cacheTag`) are used for the regular Next.js server build; static export doesn't support them, so the Pages build swaps `src/lib/github.ts` for `src/lib/github.static.ts`.
