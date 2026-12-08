# Henrique Rodrigues — portfolio

Next.js 16 (App Router) + Tailwind v4 + ASCII Magic mandelbrot-zoom hero. Design tokens and rules live in `DESIGN.md`; follow them exactly.

Repo: `Henriqueprodr/Henriqueprodr.github.io` (public). Live at https://henriquepr.com on the Cloudflare Worker `henriquepr` (static assets, see `wrangler.jsonc`); `.github/workflows/deploy.yml` also mirrors it to GitHub Pages. `GITHUB_PAGES=true` switches the build to static export.

## Working rules

1. Always commit what you do.
2. The GitHub repo is created first, before any other work.
3. Never co-author commits (no `Co-Authored-By` trailers).
4. Commit separately — one logical change per commit, never one big commit.
5. After every change to the site: rebuild and restart the running instance on port 3000, close the `localhost:3000` tab in Google Chrome, then reopen `http://localhost:3000`.

## Commands

- `npm run build && npm run start -- -p 3000` — production build + local server
- `npx tsc --noEmit` / `npm run lint` — checks
- `GITHUB_PAGES=true npm run build` — static export to `out/`
- `GITHUB_PAGES=true npm run build && npx wrangler deploy` — publish to henriquepr.com

## ASCII Magic (`<ascii-art>`)

- Load `https://www.ascii-magic.com/ascii/ascii.js` once, client-only (it lives in `MandelbrotBackdrop.tsx`).
- Mount `<ascii-art>` only after `customElements.whenDefined("ascii-art")`, or it starts several render loops.
- Always close the tag: `<ascii-art …></ascii-art>`, never self-closing in raw HTML.
- Take piece slugs from `https://www.ascii-magic.com/ascii/index.json`; don't guess them.
