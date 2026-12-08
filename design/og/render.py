"""Render og.html to the link-preview banner.

  python3 -I design/og/render.py            # candidates at several moments -> design/og/frames/
  python3 -I design/og/render.py --at 1.0   # one frame -> src/app/opengraph-image.png + twitter-image.png

Moments are in piece time; og.html plays the piece at SPEED, so the wait is moment / SPEED.
"""
import shutil
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
APP = HERE.parent.parent / "src" / "app"
SPEED = 0.1
MOMENTS = [0.8, 0.9, 1.0, 1.1]


def render(moments, out_paths):
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
        page.goto(HERE.joinpath("og.html").as_uri(), wait_until="load")
        page.evaluate("document.fonts.ready")
        page.wait_for_function("window.__artStart !== undefined", timeout=20000)
        start = time.time()
        for t, path in zip(moments, out_paths):
            while time.time() - start < t / SPEED:
                time.sleep(0.01)
            page.screenshot(path=str(path))
        browser.close()


if __name__ == "__main__":
    if "--at" in sys.argv:
        t = float(sys.argv[sys.argv.index("--at") + 1])
        og = APP / "opengraph-image.png"
        render([t], [og])
        shutil.copyfile(og, APP / "twitter-image.png")
        print(f"wrote {og} and twitter-image.png at t={t}s")
    else:
        frames = HERE / "frames"
        frames.mkdir(exist_ok=True)
        paths = [frames / f"og-{t:04.1f}s.png" for t in MOMENTS]
        render(MOMENTS, paths)
        print("\n".join(str(p) for p in paths))
