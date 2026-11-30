"""Render the app icons (PNG) from appIconSVG() in the built game.

Needs: Python 3 + Playwright (pip install playwright; playwright install chromium)
Run:   node build.mjs  ->  python tools/make_icons.py  ->  node build.mjs
Output: source/icons/icon-64.png, icon-192.png, icon-512.png, maskable-512.png, apple-touch-icon.png,
        icon.svg, maskable.svg (for editing in Inkscape/Illustrator)
"""
import asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'icons'

JOBS = [  # file, size, variant
    ('icon-64.png', 64, 'any'),     # ฝังเป็นไอคอนแท็บในทุกหน้า
    ('icon-192.png', 192, 'any'),
    ('icon-512.png', 512, 'any'),
    ('maskable-512.png', 512, 'maskable'),
    ('apple-touch-icon.png', 180, 'apple'),
]

async def main():
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={'width': 600, 'height': 600})
        await page.goto(DIST)
        await page.evaluate("document.fonts.ready")
        await page.wait_for_timeout(400)
        await page.evaluate("""() => {
            document.body.innerHTML = '';
            document.body.removeAttribute('class');
            for (const el of [document.documentElement, document.body]) el.style.cssText = 'background:transparent!important;margin:0;padding:0';
        }""")
        for name, size, variant in JOBS:
            svg = await page.evaluate("""([size, variant]) => {
                let s = window.__fdp.iconSVG(size, variant !== "any");
                if (variant === 'apple') s = s.replace('scale(0.76)', 'scale(0.9)');   /* iOS rounds the corners itself */
                document.body.innerHTML = '<div id="ic" style="position:fixed;left:0;top:0;width:' + size + 'px;height:' + size + 'px">' + s + '</div>';
                return s;
            }""", [size, variant])
            await page.wait_for_timeout(150)
            await page.locator('#ic').screenshot(path=str(OUT / name), omit_background=(variant == 'any'))
            if size == 512:
                (OUT / ('icon.svg' if variant == 'any' else 'maskable.svg')).write_text(svg, encoding='utf-8')
            print('wrote', name)
        await b.close()

asyncio.run(main())
