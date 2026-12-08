#!/usr/bin/env python3
"""Favicon variants in the site's style: obsidian squircle, amber and ice light, halftone dots.

  python3 -I design/favicon/make.py            # variants/*.svg + gallery.html
  python3 -I design/favicon/make.py --export cardioid-a
      # src/app/favicon.ico (16/32/48), src/app/icon.png (512), src/app/apple-icon.png (180)

Each variant has a full master (64 px and up) and a small master (16 and 32 px), because halftone
dots turn to mush in a browser tab. Canvas 1024; the squircle fills it (favicons get no dock margin).
"""
import base64
import cmath
import io
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "variants")
APP = os.path.join(HERE, "..", "..", "src", "app")

# Site tokens (src/app/globals.css).
VOID = "#06070B"
SURFACE = "#0C0E15"
ELEVATED = "#131622"
BORDER = "#323852"
AMBER = "#FFBE5A"
DISK = "#FF6E14"
CREAM = "#FFF0C8"
ICE = "#AAC8FF"
DOPPLER = "#6EA5FF"


def mix(a, b, t):
    t = min(max(t, 0.0), 1.0)
    pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * t):02X}" for x, y in zip(pa, pb))


def ramp(stops, t):
    """Piecewise colour ramp over evenly spaced stops."""
    t = min(max(t, 0.0), 1.0) * (len(stops) - 1)
    i = min(int(t), len(stops) - 2)
    return mix(stops[i], stops[i + 1], t - i)


def smoothstep(e0, e1, x):
    t = min(max((x - e0) / (e1 - e0), 0.0), 1.0)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- tile


def squircle(cx=512, cy=512, a=508, n=5.0, steps=240):
    pts = []
    for i in range(steps):
        t = 2 * math.pi * i / steps
        c, s = math.cos(t), math.sin(t)
        x = cx + a * math.copysign(abs(c) ** (2 / n), c)
        y = cy + a * math.copysign(abs(s) ** (2 / n), s)
        pts.append(f"{x:.1f} {y:.1f}")
    return "M" + " L".join(pts) + "Z"


SQ = squircle()
FULL = 'filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024"'


def tile(body, defs="", glow=AMBER, glow_y=520, glow_opacity=0.16):
    """Obsidian squircle: lifted top, a soft glow behind the subject, the subject, a top specular edge."""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs>
<clipPath id="tile"><path d="{SQ}"/></clipPath>
<radialGradient id="field" gradientUnits="userSpaceOnUse" cx="512" cy="40" r="1100"><stop offset="0" stop-color="{ELEVATED}"/><stop offset=".55" stop-color="{SURFACE}"/><stop offset="1" stop-color="{VOID}"/></radialGradient>
<radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="512" cy="{glow_y}" r="430"><stop offset="0" stop-color="{glow}" stop-opacity="{glow_opacity}"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="420"><stop offset="0" stop-color="#F4EFE6" stop-opacity=".42"/><stop offset="1" stop-color="#F4EFE6" stop-opacity="0"/></linearGradient>
<linearGradient id="edgeDark" gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="1020"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
<radialGradient id="sheen" gradientUnits="userSpaceOnUse" cx="512" cy="-60" r="700"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="bloom" {FULL}><feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="softBloom" {FULL}><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feComponentTransfer in="b" result="b2"><feFuncA type="linear" slope=".8"/></feComponentTransfer><feMerge><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
{defs}
</defs>
<path d="{SQ}" fill="url(#field)"/>
<g clip-path="url(#tile)">
<rect width="1024" height="1024" fill="url(#halo)"/>
{body}
<rect width="1024" height="1024" fill="url(#sheen)"/>
<path d="{SQ}" fill="none" stroke="url(#edge)" stroke-width="10"/>
<path d="{SQ}" fill="none" stroke="url(#edgeDark)" stroke-width="10"/>
</g>
</svg>
'''


# ---------------------------------------------------------------- halftone


def halftone(field, step=34, max_r=0.5, floor=0.06, faint=True, x0=40, x1=984, y0=40, y1=984):
    """Dots on a square grid. field(x, y) -> (intensity 0..1, colour). Faint grid dots fill the rest."""
    out = []
    y = y0 + step / 2
    while y < y1:
        x = x0 + step / 2
        while x < x1:
            k, colour = field(x, y)
            if k > floor:
                r = step * max_r * (k ** 0.75)
                out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{colour}"/>')
            elif faint:
                out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{step * 0.07:.2f}" fill="{BORDER}" opacity=".8"/>')
            x += step
        y += step
    return "\n".join(out)


# ---------------------------------------------------------------- shapes


def sd_box(px, py, x0, y0, x1, y1):
    """Signed distance to an axis-aligned box (negative inside)."""
    cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    dx, dy = abs(px - cx) - hx, abs(py - cy) - hy
    outside = math.hypot(max(dx, 0), max(dy, 0))
    return outside + min(max(dx, dy), 0)


H_BOXES = [(292, 262, 418, 762), (606, 262, 732, 762), (418, 456, 606, 568)]


def sd_h(x, y):
    return min(sd_box(x, y, *b) for b in H_BOXES)


def mandel(x, y, scale=300, cx=-0.72, max_it=80):
    """Smooth escape count for the point under (x, y); None inside the set."""
    c = complex(cx + (x - 512) / scale, (y - 512) / scale)
    z = 0j
    for n in range(max_it):
        z = z * z + c
        if abs(z) > 4:
            return n + 1 - math.log(math.log(abs(z))) / math.log(2)
    return None


# Neuron: soma at the centre, dendrites as polylines that thin towards the tips.
SOMA = (500, 520, 112)
DENDRITES = [
    [(500, 520), (430, 380), (360, 250), (300, 170)],
    [(430, 380), (520, 230), (560, 150)],
    [(500, 520), (650, 410), (780, 330), (860, 280)],
    [(650, 410), (720, 260)],
    [(500, 520), (690, 640), (820, 760)],
    [(500, 520), (360, 650), (250, 790)],
    [(360, 650), (230, 600), (150, 610)],
    [(500, 520), (520, 720), (560, 880)],
]


def seg_dist(px, py, ax, ay, bx, by):
    vx, vy, wx, wy = bx - ax, by - ay, px - ax, py - ay
    t = max(0.0, min(1.0, (wx * vx + wy * vy) / (vx * vx + vy * vy)))
    return math.hypot(px - (ax + t * vx), py - (ay + t * vy)), t


def neuron_field(x, y):
    sx, sy, sr = SOMA
    d_soma = math.hypot(x - sx, y - sy)
    best = smoothstep(sr + 26, sr - 30, d_soma)
    colour_t = 0.0
    for path in DENDRITES:
        run = 0.0
        total = sum(math.dist(path[i], path[i + 1]) for i in range(len(path) - 1))
        base = math.dist(path[0], (sx, sy))
        for i in range(len(path) - 1):
            (ax, ay), (bx, by) = path[i], path[i + 1]
            d, t = seg_dist(x, y, ax, ay, bx, by)
            along = (run + t * math.dist(path[i], path[i + 1])) / total
            reach = min((base + run + t * math.dist(path[i], path[i + 1])) / 420, 1)
            width = 46 * (1 - 0.7 * along) * (0.75 if base > 0 else 1)
            k = smoothstep(width + 22, width - 18, d)
            if k > best:
                best, colour_t = k, reach
            run += math.dist(path[i], path[i + 1])
    return best, colour_t


# ---------------------------------------------------------------- variants

VARIANTS = []


def variant(slug, title, note):
    def wrap(fn):
        VARIANTS.append((slug, title, note, fn))
        return fn
    return wrap


def small_tile(body, defs=""):
    """Small master: the same tile, no faint grid, bolder subject."""
    return tile(body, defs, glow_opacity=0.22)


# 1. Halftone H -------------------------------------------------


def h_field(dim_outside):
    def f(x, y):
        d = sd_h(x, y)
        k = smoothstep(22, -26, d)
        if k <= 0.06 and dim_outside:
            return 0, ""
        return k, ramp([CREAM, AMBER, DISK, DOPPLER, ICE], (y - 262) / 500)
    return f


def h_small():
    defs = f'<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{CREAM}"/><stop offset=".45" stop-color="{AMBER}"/><stop offset="1" stop-color="{ICE}"/></linearGradient>'
    bars = "".join(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="18" fill="url(#hg)"/>' for x0, y0, x1, y1 in [(270, 230, 430, 794), (594, 230, 754, 794), (420, 444, 604, 580)])
    return small_tile(f'<g filter="url(#softBloom)">{bars}</g>', defs)


@variant("h-a", "Halftone H", "Your initial in the hero's dots, cream and amber cooling to ice; a faint dot grid fills the tile.")
def _():
    return tile(f'<g filter="url(#softBloom)">{halftone(h_field(False), step=36)}</g>'), h_small()


@variant("h-b", "Halftone H, dense", "Finer, brighter dots and no background grid: the letter glows on bare obsidian.")
def _():
    return tile(f'<g filter="url(#bloom)">{halftone(h_field(True), step=26, faint=False)}</g>', glow_opacity=0.2), h_small()


# 2. Dot cardioid ------------------------------------------------


def cardioid_path(scale=300, cx=-0.72, steps=160):
    """Main cardioid plus the period-2 bulb, in tile pixels."""
    to_px = lambda c: (512 + (c.real - cx) * scale, 512 + c.imag * scale)
    pts = [to_px(cmath.exp(1j * t) / 2 - cmath.exp(2j * t) / 4) for t in [2 * math.pi * i / steps for i in range(steps)]]
    card = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
    bx, by = to_px(complex(-1, 0))
    return card, (bx, by, 0.25 * scale), to_px(complex(-1.25, 0)), to_px(complex(-1.78, 0))


def cardioid_small(scale=370):
    card, (bx, by, br), (tx0, ty0), (tx1, ty1) = cardioid_path(scale=scale, cx=-0.78)
    defs = f'<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{CREAM}"/><stop offset=".5" stop-color="{AMBER}"/><stop offset="1" stop-color="{DISK}"/></linearGradient>'
    shape = f'<path d="{card}" fill="url(#cg)"/><circle cx="{bx:.1f}" cy="{by:.1f}" r="{br:.1f}" fill="url(#cg)"/><line x1="{tx0:.1f}" y1="{ty0:.1f}" x2="{tx1:.1f}" y2="{ty1:.1f}" stroke="{AMBER}" stroke-width="22" stroke-linecap="round"/>'
    rim = f'<path d="{card}" fill="none" stroke="{ICE}" stroke-width="20" opacity=".9"/><circle cx="{bx:.1f}" cy="{by:.1f}" r="{br:.1f}" fill="none" stroke="{ICE}" stroke-width="18" opacity=".9"/>'
    return small_tile(f'<g filter="url(#softBloom)">{shape}{rim}</g>', defs)


def boundary_field(x, y):
    n = mandel(x, y)
    if n is None:
        return 0, ""
    k = smoothstep(2.0, 18.0, n)
    return k, ramp([DOPPLER, ICE, CREAM, AMBER, DISK], (n % 24) / 24)


def filled_field(x, y):
    n = mandel(x, y)
    if n is None:
        return 1.0, mix(AMBER, CREAM, max(0, (420 - y) / 200))
    k = smoothstep(4.0, 22.0, n) * 0.7
    return k, ramp([DOPPLER, ICE], n / 30)


@variant("cardioid-a", "Dot cardioid, glowing edge", "The real Mandelbrot set, coloured like the hero: its edge lit in ice, cream and amber dots, the inside dark.")
def _():
    return tile(f'<g filter="url(#softBloom)">{halftone(boundary_field, step=26)}</g>', glow=DOPPLER, glow_opacity=0.14), cardioid_small()


@variant("cardioid-b", "Dot cardioid, solid", "The set itself filled with amber dots inside an ice halo; reads as one bold shape.")
def _():
    return tile(f'<g filter="url(#softBloom)">{halftone(filled_field, step=28)}</g>'), cardioid_small()


# 3. Glossy ring -------------------------------------------------


def ring_small():
    return small_tile(f'''<g filter="url(#softBloom)" transform="rotate(-18 512 512)">
<ellipse cx="512" cy="512" rx="330" ry="250" fill="none" stroke="{AMBER}" stroke-width="128"/>
<ellipse cx="512" cy="512" rx="266" ry="186" fill="none" stroke="{ICE}" stroke-width="22"/>
</g>''')


@variant("ring-a", "Glossy ring", "A chunky glossy amber torus with a cool inner rim, the reference's 3D ring in the site's colours.")
def _():
    defs = f'''<linearGradient id="torus" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{CREAM}"/><stop offset=".35" stop-color="{AMBER}"/><stop offset=".8" stop-color="{DISK}"/><stop offset="1" stop-color="#9A3A08"/></linearGradient>
<linearGradient id="innerShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<filter id="gloss" {FULL}><feGaussianBlur stdDeviation="16"/></filter>'''
    ring = "M182 512a330 240 0 1 0 660 0a330 240 0 1 0 -660 0ZM296 512a216 128 0 1 1 432 0a216 128 0 1 1 -432 0Z"
    body = f'''<g transform="rotate(-18 512 512)">
<path d="{ring}" fill="url(#torus)" fill-rule="evenodd" filter="url(#softBloom)"/>
<ellipse cx="512" cy="512" rx="216" ry="128" fill="none" stroke="url(#innerShade)" stroke-width="40"/>
<ellipse cx="512" cy="530" rx="214" ry="126" fill="none" stroke="{ICE}" stroke-width="12" opacity=".85"/>
<path d="M240 430 C300 330 480 290 640 300" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" opacity=".55" filter="url(#gloss)"/>
<path d="M262 440 C320 352 470 318 600 318" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/>
</g>'''
    return tile(body, defs, glow_opacity=0.2), ring_small()


def disk_field(x, y):
    # Tilted elliptical coordinates around the centre; the near side (bottom) is brighter, like Doppler beaming.
    a = math.radians(-14)
    dx, dy = x - 512, y - 512
    u = dx * math.cos(a) - dy * math.sin(a)
    v = (dx * math.sin(a) + dy * math.cos(a)) / 0.42
    r = math.hypot(u, v)
    if r < 150:
        return 0, ""
    k = math.exp(-((r - 270) / 95) ** 2)
    side = 0.5 + 0.5 * (u / max(r, 1))
    k *= 0.55 + 0.45 * side
    return k, ramp([DOPPLER, ICE, CREAM, AMBER, DISK], side)


@variant("ring-b", "Dot accretion ring", "A tilted ring of halftone dots around a dark centre, hotter on one side: a nod to the old black-hole hero.")
def _():
    body = f'<g filter="url(#softBloom)">{halftone(disk_field, step=26)}</g><circle cx="512" cy="512" r="128" fill="none" stroke="{ICE}" stroke-width="5" opacity=".55"/>'
    return tile(body), ring_small()


# 4. Dot neuron --------------------------------------------------


def neuron_strokes(scale_w=1.0, tips=True):
    parts = []
    for path in DENDRITES:
        base = math.dist(path[0], SOMA[:2])
        for i in range(len(path) - 1):
            w = (58 - 13 * i) * (0.72 if base > 0 else 1) * scale_w
            (ax, ay), (bx, by) = path[i], path[i + 1]
            parts.append(f'<line x1="{ax}" y1="{ay}" x2="{bx}" y2="{by}" stroke="url(#dend)" stroke-width="{w:.1f}" stroke-linecap="round"/>')
        if tips:
            tx, ty = path[-1]
            parts.append(f'<circle cx="{tx}" cy="{ty}" r="{18 * scale_w:.1f}" fill="{ICE}"/>')
    return "".join(parts)


NEURON_DEFS = f'''<linearGradient id="dend" gradientUnits="userSpaceOnUse" x1="500" y1="520" x2="860" y2="160"><stop offset="0" stop-color="{AMBER}"/><stop offset="1" stop-color="{ICE}"/></linearGradient>
<radialGradient id="soma" gradientUnits="userSpaceOnUse" cx="470" cy="480" r="150"><stop offset="0" stop-color="{CREAM}"/><stop offset=".55" stop-color="{AMBER}"/><stop offset="1" stop-color="{DISK}"/></radialGradient>'''


def neuron_small():
    body = f'<g filter="url(#softBloom)">{neuron_strokes(scale_w=1.5, tips=False)}<circle cx="{SOMA[0]}" cy="{SOMA[1]}" r="{SOMA[2] + 34}" fill="url(#soma)"/></g>'
    return small_tile(body, NEURON_DEFS)


def neuron_dots(x, y):
    k, reach = neuron_field(x, y)
    return k, ramp([CREAM, AMBER, DISK, DOPPLER, ICE], reach)


@variant("neuron-a", "Dot neuron", "A neuron (cell body plus branching dendrites) in halftone dots, warm at the soma and cooling to ice at the tips.")
def _():
    return tile(f'<g filter="url(#softBloom)">{halftone(neuron_dots, step=26)}</g>'), neuron_small()


@variant("neuron-b", "Glossy neuron", "The same neuron as a smooth glossy form with ice synapse tips, closest to the reference's 3D blobs.")
def _():
    sx, sy, sr = SOMA
    body = f'''<g filter="url(#softBloom)">{neuron_strokes()}<circle cx="{sx}" cy="{sy}" r="{sr + 10}" fill="url(#soma)"/></g>
<ellipse cx="{sx - 36}" cy="{sy - 52}" rx="52" ry="30" fill="#fff" opacity=".5" transform="rotate(-25 {sx - 36} {sy - 52})"/>'''
    return tile(body, NEURON_DEFS), neuron_small()


# ---------------------------------------------------------------- output


def gallery():
    cards = []
    for slug, title, note, _ in VARIANTS:
        tabs = "".join(
            f'<div class="tab {mode}"><img src="variants/{slug}-small.svg" width="16" height="16"><span>Henrique Rodrigues</span></div>'
            for mode in ("light", "dark"))
        cards.append(f'''<figure>
<img class="big" src="variants/{slug}.svg" width="256" height="256" alt="">
<div class="sizes"><img src="variants/{slug}.svg" width="180"><img src="variants/{slug}.svg" width="64"><img src="variants/{slug}-small.svg" width="32"><img src="variants/{slug}-small.svg" width="16"></div>
<div class="tabs">{tabs}</div>
<figcaption><b>{slug}</b> · {title}<br><span>{note}</span></figcaption>
</figure>''')
    return f'''<!doctype html><meta charset="utf-8"><title>Favicon variants</title>
<style>
body{{margin:0;padding:40px;background:#06070B;color:#F4EFE6;font:15px/1.5 -apple-system,system-ui,sans-serif}}
h1{{font-weight:600;font-size:26px;margin:0 0 6px}} p.lede{{color:#8C94AC;margin:0 0 32px}}
main{{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}}
figure{{margin:0;padding:22px;border:1px solid #1E2233;border-radius:2px;background:#0C0E15}}
.big{{display:block;margin:0 auto 16px}}
.sizes{{display:flex;align-items:flex-end;gap:14px;justify-content:center;margin-bottom:14px}}
.tabs{{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}}
.tab{{display:flex;align-items:center;gap:8px;height:30px;padding:0 12px;border-radius:8px 8px 0 0;font-size:12px;width:200px}}
.tab.light{{background:#F1F3F4;color:#202124}} .tab.dark{{background:#35363A;color:#E8EAED}}
figcaption span{{color:#8C94AC}}
</style>
<h1>Favicon variants</h1>
<p class="lede">Each shows the full icon (256, 180, 64 px), the small master at 32 and 16 px, and how it sits in light and dark browser tabs. Tell me the slug you like.</p>
<main>{"".join(cards)}</main>
'''


def write_variants():
    os.makedirs(OUT, exist_ok=True)
    for slug, _, _, fn in VARIANTS:
        full, small = fn()
        open(os.path.join(OUT, f"{slug}.svg"), "w").write(full)
        open(os.path.join(OUT, f"{slug}-small.svg"), "w").write(small)
    open(os.path.join(HERE, "gallery.html"), "w").write(gallery())
    print(f"wrote {len(VARIANTS)} variants and gallery.html")


def rasterise(svg_path, size):
    """Render an SVG at size×size with a transparent background, via headless Chrome."""
    from playwright.sync_api import sync_playwright
    from PIL import Image

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": size, "height": size})
        # Inline as a data URI: a set_content page can't load file:// images.
        data = base64.b64encode(open(svg_path, "rb").read()).decode()
        page.set_content(f'<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,{data}" width="{size}" height="{size}" style="display:block"></body></html>')
        page.wait_for_load_state("load")
        png = page.screenshot(omit_background=True, clip={"x": 0, "y": 0, "width": size, "height": size})
        browser.close()
    return Image.open(io.BytesIO(png)).convert("RGBA")


def export(slug):
    """Write the picked variant into src/app: favicon.ico, icon.png and an opaque apple-icon.png."""
    from PIL import Image

    full = os.path.abspath(os.path.join(OUT, f"{slug}.svg"))
    small = os.path.abspath(os.path.join(OUT, f"{slug}-small.svg"))
    ico = [rasterise(small, s) for s in (16, 32)] + [rasterise(full, 48)]
    ico[2].save(os.path.join(APP, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
    rasterise(full, 512).save(os.path.join(APP, "icon.png"), optimize=True)
    apple = rasterise(full, 180)
    opaque = Image.new("RGBA", apple.size, VOID)
    opaque.alpha_composite(apple)
    opaque.convert("RGB").save(os.path.join(APP, "apple-icon.png"), optimize=True)
    print(f"exported {slug}: favicon.ico, icon.png, apple-icon.png")


if __name__ == "__main__":
    write_variants()
    if "--export" in sys.argv:
        export(sys.argv[sys.argv.index("--export") + 1])
