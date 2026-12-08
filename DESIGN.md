# Design System

### Aesthetic Direction
**Astrophysical Telemetry Brutalism (Luminous Scientific FUI)** — Dark-mode-first canonical theme. 90% disciplined darkroom architectural structure (obsidian surfaces, crisp `1px` hairlines, sharp `2px` corners) + 10% physically motivated blackbody accretion amber and Doppler polar-jet blue radiance derived directly from `blackhole_clean.py`.

### Verified Color Tokens (Tailwind v4 `@theme`)
Never invent extra hex values, purple gradients, or arbitrary accent colors.
- `--color-void: #06070B` — Main page canvas (NEVER `#000000`)
- `--color-inset: #090B10` — Code blocks, Homebrew bars, terminal wells
- `--color-surface: #0C0E15` — Cards, spec tables, secondary pills
- `--color-elevated: #131622` — Hover surfaces, inset counter chips, popovers
- `--color-border-subtle: #1E2233` — `1px` structural grid lines and card frames
- `--color-border-strong: #323852` — Hover/active frames and outlined pills
- `--color-text-primary: #F4EFE6` — Starlight Warm White (headings, primary copy, light CTA pill fill; NEVER pure `#FFFFFF` for body text)
- `--color-text-secondary: #C1C7D8` — Nebula Silver (body descriptions; calibrated for APCA readability on dark canvas)
- `--color-text-muted: #8C94AC` — Telemetry Slate (dot-separated macOS metadata, timestamps; passes WCAG 2.2 AA)
- `--color-accent-disk: #FF6E14` — Accretion Orange (borders, active glow halos, focus glow ONLY; never small body links)
- `--color-accent-amber: #FFBE5A` — Incandescent Gold (warm links, star icons, primary CTA hover fill, `2px solid #FFBE5A` `:focus-visible` keyboard ring)
- `--color-accent-cream: #FFF0C8` — Solar Core (micro-highlights)
- `--color-accent-doppler: #6EA5FF` — Polar Jet Blue (cool technical tags, scientific badges)
- `--color-accent-ice: #AAC8FF` — Doppler Ice (small cool inline links/metadata)
- `--color-accent-bio: #3FE0B0` — Bioluminescent Mint (strictly ≤1% area: `6px` live status dot or notarized verification badge)

### Spatial, Elevation & Component Rules
- **Spacing & Containers:** `4px` base scale (`8 / 16 / 24 / 32 / 48 / 64 / 96 / 128px`). Max width `1160px` on landing page; `780px` editorial column on app detail pages (`1040px` for media stage).
- **Radii:** `2px` everywhere: cards, panels, code blocks, buttons, tags and chips (`--radius-card`, `--radius-control`). Only status dots and window-chrome dots are circular.
- **Typography roles:** Space Grotesk for headings, Geist for everything else, sentence case. Geist Mono only for genuinely technical values: versions, file sizes, dates, shell commands, key hints.
- **Elevation:** Stepped surface luminance + `1px` top specular edge (`rgba(244, 239, 230, 0.06)`). No heavy black drop shadows.
- **Primary Download Pill:** `#F4EFE6` fill, `#06070B` text/icon; hovers to `#FFBE5A` fill with warm emission halo (`0 0 28px rgba(255, 110, 20, 0.28)`).
- **Secondary GitHub Star Pill:** `#0C0E15` fill, `1px solid #323852`, GitHub SVG, `"Star on GitHub"`, inset `#131622` counter chip with `#FFBE5A` star + tabular count.
- **Secondary Metadata Links:** `underline decoration-dotted underline-offset-4`.

### Explicit Prohibitions (Anti-Slop Guardrails)
- NO `Inter`, `Roboto`, `Arial`, or default system sans fonts.
- NO purple, magenta, or indigo-to-pink gradients anywhere.
- NO glassmorphic neon blur blobs, floating 3D spheres, or generic 3-column emoji feature cards.
- NO fake download counters, fake testimonials, or marketing fluff.
- NO faux-terminal decoration: no `//` or `00` brand marks, numbered section eyebrows, dash rules before labels, bracketed `[ buttons ]`, uppercase letter-spaced mono labels, or status badges.
