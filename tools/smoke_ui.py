"""Chromium smoke suite. Run with Python Playwright and Chromium installed."""
import asyncio
import re
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
WIDTHS = (320, 390, 768, 1024, 1440, 1920)
REDIRECT_RE = re.compile(r"location\.replace\('([^']+)'")


async def smoke():
    errors = []
    files = [ROOT/'index.html', *sorted((ROOT/'pages').glob('*.html'))]
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()

        async def worker():
            page = await browser.new_page()
            await page.context.set_offline(True)
            await page.add_init_script("localStorage.setItem('wiki_role_v1','director')")
            page.on('pageerror', lambda e: errors.append((current.name, str(e)[:180])))
            page.on('requestfailed', lambda req: errors.append((current.name, req.url[-100:]))
                    if req.url.startswith('file:') and req.failure != 'net::ERR_ABORTED' else None)
            while todo:
                current = todo.pop()
                try:
                    await asyncio.wait_for(check(page, current, errors), timeout=12)
                except Exception as e:
                    errors.append((current.name, repr(e)[:180]))
            await page.close()

        todo = files.copy()
        await asyncio.gather(*(worker() for _ in range(4)))
        await browser.close()
    print(len(files), 'pages ×', len(WIDTHS), 'widths')
    for err in errors:
        print(*err)
    return int(bool(errors))


async def check(page, file, errors):
    text = file.read_text(encoding='utf-8')
    redirect_match = REDIRECT_RE.search(text)
    await page.goto(file.as_uri(), wait_until='domcontentloaded', timeout=6000)
    if redirect_match:
        target = redirect_match.group(1)
        await page.wait_for_url(f'**/{target}*', wait_until='domcontentloaded', timeout=5000)
    await page.evaluate('document.fonts.ready')
    if not await page.evaluate('!!window.WIKI_MANIFEST && !!document.querySelector("main")'):
        errors.append((file.name, 'missing shell or main'))
    for width in WIDTHS:
        await page.set_viewport_size({'width': width, 'height': 900})
        info = await page.evaluate("""async () => {
          await new Promise(requestAnimationFrame);
          const width = Math.max(...[document.documentElement,document.body,
            document.querySelector('body > header'),document.querySelector('main')].filter(Boolean)
            .map(el=>el.scrollWidth + el.getBoundingClientRect().left));
          return width > innerWidth+2 ? Math.round(width) : 0;
        }""")
        if info:
            errors.append((file.name, width, 'overflow', info))


if __name__ == '__main__':
    raise SystemExit(asyncio.run(smoke()))
