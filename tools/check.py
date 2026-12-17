#!/usr/bin/env python3
"""Kiểm tra tĩnh bản demo 98 trang.

Bao phủ link nội bộ, palette, fluid, RBAC/pageCode/title, metadata,
accessibility cơ bản, ảnh WebP, PWA/service worker và tìm kiếm Ctrl+K.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOWED = {'#0d6847', '#188058', '#52a882', '#161b19', '#5a635e', '#faf6ed', '#ffffff', '#e5dfd2', '#c94040'}
DOC_PAGES = {'biosphere-wiki-gui-spec.html'}
FORBIDDEN = ('Minh' + 'TriTM', 'anh ' + 'Trí', 'Anh ' + 'Trí')
errors = []


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()


def require(condition, message):
    if not condition:
        errors.append(message)


# 1. Palette 9 màu trong CSS.
css_dir = os.path.join(ROOT, 'css')
for dp, _, fs in os.walk(css_dir):
    for name in sorted(fs):
        if not name.endswith('.css') or name == 'tailwind.css':  # CSS biên dịch từ Tailwind, palette gốc kiểm ở config nguồn
            continue
        text = open(os.path.join(dp, name), encoding='utf-8').read()
        for hexv in re.findall(r'#[0-9a-fA-F]{3,8}\b', text):
            if hexv.lower() not in ALLOWED:
                errors.append(f'css/{name}: hex ngoài palette 9 màu ({hexv})')

fluid = read('css/fluid.css')
for token in ('auto-fit', 'minmax', 'clamp('):
    require(token in fluid, f'css/fluid.css thiếu {token}')

bridge = read('css/stitch-bridge.css')
for token in (
    '.wiki-nav-dynamic',
    '@media (max-width: 1023.98px)',
    '.wiki-mobile-actions',
    '.wiki-mobile-panel',
    '.wiki-skip-link',
    'body:has(.mobile-nav) .wiki-role-dock',
    'calc(78px + env(safe-area-inset-bottom))',
):
    require(token in bridge, f'css/stitch-bridge.css thiếu quy tắc {token}')
require(
    re.search(r'@media \(max-width: 1023\.98px\)[\s\S]*?\.wiki-nav-dynamic\s*\{\s*display:\s*none\s*!important;', bridge) is not None,
    'css/stitch-bridge.css chưa ẩn wiki-nav-dynamic ở mobile/tablet',
)

# 2. Manifest trang là nguồn sự thật cho pageCode/title/route.
manifest_js = read('js/manifest.js')
page_pattern = re.compile(
    r"\{\s*code:\s*['\"]([^'\"]+)['\"],\s*title:\s*(['\"])(.*?)\2,\s*route:\s*['\"]([^'\"]+)['\"]",
    re.S,
)
manifest_pages = [
    {'code': m.group(1), 'title': m.group(3), 'route': m.group(4)}
    for m in page_pattern.finditer(manifest_js)
]
require(len(manifest_pages) == 98, f'js/manifest.js phải có 98 trang, hiện có {len(manifest_pages)}')
require(len({p['code'] for p in manifest_pages}) == 98, 'js/manifest.js trùng pageCode')
require(len({p['route'] for p in manifest_pages}) == 98, 'js/manifest.js trùng route')
require(len({p['title'] for p in manifest_pages}) == 98, 'js/manifest.js trùng tiêu đề trang')
by_route = {p['route']: p for p in manifest_pages}

# 3. Manifest ảnh: mọi đường dẫn phải tồn tại, WebP tối ưu đủ 14 file.
image_manifest = None
try:
    image_manifest = json.loads(read('assets/stitch/_manifest_images.json'))
except Exception as ex:
    errors.append(f'assets/stitch/_manifest_images.json lỗi JSON: {ex}')

image_dims = {}
if image_manifest:
    assets = image_manifest.get('assets', [])
    require(image_manifest.get('version') == 2, 'Manifest ảnh phải là version 2')
    require(sum(a.get('path', '').startswith('assets/optimized/') for a in assets) == 14,
            'Manifest ảnh phải liệt kê đủ 14 WebP tối ưu')
    for asset in assets:
        rel = asset.get('path', '')
        require(os.path.exists(os.path.join(ROOT, rel)), f'Manifest ảnh trỏ tới file không tồn tại: {rel}')
        require(not re.search(r'assets/stitch/.+\.png$', rel), f'Manifest ảnh còn PNG Stitch cũ: {rel}')
        if rel:
            image_dims[rel] = (asset.get('width'), asset.get('height'))

# 4. PWA manifest và service worker.
try:
    pwa = json.loads(read('manifest.webmanifest'))
    require(pwa.get('lang') == 'vi', 'manifest.webmanifest thiếu lang=vi')
    require(pwa.get('start_url') == './index.html', 'manifest.webmanifest start_url không đúng')
    require(pwa.get('scope') == './', 'manifest.webmanifest scope không đúng')
    icon_sizes = {icon.get('sizes') for icon in pwa.get('icons', [])}
    require({'192x192', '512x512'} <= icon_sizes, 'manifest.webmanifest thiếu icon 192/512')
    for icon in pwa.get('icons', []):
        require(os.path.exists(os.path.join(ROOT, icon.get('src', ''))),
                f"Icon PWA không tồn tại: {icon.get('src')}")
except Exception as ex:
    errors.append(f'manifest.webmanifest lỗi: {ex}')

sw = read('sw.js')
for token in (
    "request.method !== 'GET'",
    'url.origin !== self.location.origin',
    'response.status === 200',
    "response.type === 'basic'",
    'isNavigation(request)',
    "request.mode === 'navigate'",
    "request.destination === 'document'",
    'status: 503',
):
    require(token in sw, f'sw.js thiếu bất biến {token}')
require("catch(()=>caches.match" not in sw.replace(' ', ''),
        'sw.js không được fallback offline cho mọi request')

# 5. Dữ liệu/tìm kiếm và ảnh trong JS.
data_js = read('js/data.js')
require("id:'seu-dau-do'" in data_js, 'js/data.js thiếu Sếu đầu đỏ')
require("latin:'Grus antigone'" in data_js, 'js/data.js thiếu Grus antigone')
shell_js = read('js/rbac-shell.js')
for token in ('renderMobileHeader', 'wiki-mobile-search-btn', 'wiki-mobile-menu-btn',
              'function scoreSearch', 'searchTokens', 'allTokensMatched'):
    require(token in shell_js, f'js/rbac-shell.js thiếu {token}')
for rel in ('js/admin-interactive.js', 'js/ai-community.js'):
    text = read(rel)
    require('assets/stitch/' not in text and not re.search(r'(?:image|inline)_\d+\.png', text),
            f'{rel} còn tham chiếu PNG Stitch cũ')
    require('.webp' in text, f'{rel} chưa dùng WebP')

readme = read('README.md')
for token in ('98 trang', '66/98', '98/98', 'Grus antigone', 'same-origin', '14 file WebP'):
    require(token in readme, f'README.md thiếu thông tin {token}')

# 6. Thu thập đúng 98 trang demo, bỏ qua tài liệu spec.
pages = []
for dp, _, fs in os.walk(ROOT):
    rel_dp = os.path.relpath(dp, ROOT)
    if '.git' in dp or rel_dp.startswith('assets') or rel_dp.startswith('docs'):
        continue
    for name in sorted(fs):
        if name.endswith('.html') and name not in DOC_PAGES:
            pages.append(os.path.join(dp, name))
pages.sort(key=lambda p: os.path.relpath(p, ROOT))
require(len(pages) == 98, f'Phải có 98 trang HTML demo, hiện có {len(pages)}')

seen_titles = set()
for path in pages:
    text = open(path, encoding='utf-8').read()
    rel = os.path.relpath(path, ROOT).replace('\\', '/')
    page = by_route.get(rel)
    require(page is not None, f'{rel}: không có trong js/manifest.js')
    if page is None:
        continue

    require('viewport-fit=cover' in text, f'{rel}: thiếu viewport-fit=cover')
    for asset in ('css/stitch-bridge.css', 'js/data.js', 'js/roles.js', 'js/manifest.js', 'js/rbac-shell.js'):
        require(asset in text, f'{rel}: thiếu {asset}')
    require('manifest.webmanifest' in text, f'{rel}: thiếu manifest.webmanifest')
    require('serviceWorker' in text, f'{rel}: thiếu đăng ký service worker')
    require('base64' not in text.lower(), f'{rel}: vẫn còn dữ liệu nhúng base64')
    require('href="#"' not in text and "href='#'" not in text, f'{rel}: vẫn còn link chết href="#"')
    require('assets/stitch/' not in text or '_manifest_images.json' in text,
            f'{rel}: còn tham chiếu assets/stitch trong trang')
    for forbidden in FORBIDDEN:
        require(forbidden not in text, f'{rel}: còn nhắc tên/tài khoản cá nhân không được phép')

    title_match = re.search(r'<title>(.*?)</title>', text, re.S | re.I)
    title = html.unescape(title_match.group(1).strip()) if title_match else ''
    expected_title = f"{page['title']} — Biosphere Wiki ĐBSCL"
    require(title == expected_title, f'{rel}: title không khớp manifest ({title!r} != {expected_title!r})')
    require(title not in seen_titles, f'{rel}: trùng title {title!r}')
    seen_titles.add(title)

    body_match = re.search(r'<body\b[^>]*data-page-code=["\']([^"\']+)["\']', text, re.I)
    require(bool(body_match) and body_match.group(1) == page['code'],
            f"{rel}: data-page-code phải là {page['code']}")

    for token in ('name="description"', 'name="theme-color"', 'property="og:type"',
                  'property="og:title"', 'property="og:description"', 'property="og:image"',
                  'name="twitter:card"', 'rel="icon"', 'rel="apple-touch-icon"'):
        require(token in text, f'{rel}: thiếu metadata {token}')

    main_match = re.search(r'<main\b[^>]*\bid=["\']([^"\']+)["\'][^>]*>', text, re.I)
    require(main_match is not None, f'{rel}: main thiếu id cho skip-link')
    if main_match:
        require(f'class="wiki-skip-link" href="#{main_match.group(1)}"' in text,
                f'{rel}: skip-link không trỏ tới main')

    headings = [int(x) for x in re.findall(r'<h([1-6])\b', text, re.I)]
    require(headings.count(1) == 1, f'{rel}: phải có đúng một h1, hiện có {headings.count(1)}')
    for prev, cur in zip(headings, headings[1:]):
        require(cur <= prev + 1, f'{rel}: heading nhảy cấp h{prev} -> h{cur}')

    for tag in re.findall(r'<input\b[^>]*type=["\']search["\'][^>]*>', text, re.I):
        require('aria-label=' in tag or 'aria-labelledby=' in tag,
                f'{rel}: ô tìm kiếm thiếu aria-label: {tag[:120]}')

    for tag in re.findall(r'<img\b[^>]*>', text, re.I):
        src_match = re.search(r'src=["\']([^"\']+)["\']', tag, re.I)
        src = src_match.group(1) if src_match else ''
        require('width=' in tag and 'height=' in tag, f'{rel}: ảnh thiếu width/height: {src}')
        require('loading=' in tag and 'decoding="async"' in tag,
                f'{rel}: ảnh thiếu loading/decoding: {src}')
        if 'logo-' not in src:
            require('loading="lazy"' in tag, f'{rel}: ảnh nội dung chưa lazy: {src}')
        clean = src.split('?')[0].split('#')[0]
        if clean and not clean.startswith(('http://', 'https://', 'data:')):
            resolved = os.path.normpath(os.path.join(os.path.dirname(rel), clean)).replace('\\', '/')
            if resolved in image_dims:
                width = re.search(r'width=["\'](\d+)["\']', tag)
                height = re.search(r'height=["\'](\d+)["\']', tag)
                actual = (int(width.group(1)), int(height.group(1))) if width and height else None
                require(actual == image_dims[resolved],
                        f'{rel}: kích thước ảnh {src} là {actual}, manifest là {image_dims[resolved]}')

    tw_match = re.search(r'<script[^>]*id=["\']tailwind-config["\'][^>]*>(.*?)</script>', text, re.S | re.I)
    if tw_match:
        for hexv in re.findall(r'#[0-9a-fA-F]{3,8}\b', tw_match.group(1)):
            if hexv.lower() not in ALLOWED:
                errors.append(f'{rel}: tailwind-config chứa hex ngoài palette ({hexv})')

    html_only = re.sub(r'<script\b[^>]*>.*?</script>', '', text, flags=re.S | re.I)
    html_only = re.sub(r'<style\b[^>]*>.*?</style>', '', html_only, flags=re.S | re.I)
    for attr_val in re.findall(r'''(?:href|src|poster)=["']([^"']+)["']''', html_only):
        val = attr_val.strip()
        if not val or val.startswith('#'):
            continue
        if val.startswith(('http://', 'https://', 'mailto:', 'tel:', 'javascript:', 'data:', 'blob:')):
            continue
        clean = val.split('#')[0].split('?')[0]
        if not clean:
            continue
        target = os.path.normpath(os.path.join(os.path.dirname(path), clean))
        require(os.path.exists(target), f'{rel}: link/ảnh local gãy -> {val}')

# Tài liệu spec cũng không nhắc tên/tài khoản cá nhân.
for rel in ('biosphere-wiki-gui-spec.html', 'biosphere-wiki-gui-spec.md'):
    text = read(rel)
    for forbidden in FORBIDDEN:
        require(forbidden not in text, f'{rel}: còn nhắc tên/tài khoản cá nhân không được phép')


def cols(width):
    card = min(max(13.5 * 16, .22 * width), 19 * 16)
    shell = min(.96 * width, 170 * 16)
    gap = min(max(12, .02 * width), 24)
    count = 1
    while (count + 1) * card + count * gap <= shell:
        count += 1
    return count


widths = [280, 320, 360, 390, 768, 1024, 1280, 1440, 1920, 2560, 3440, 3840, 7680]
print('Cột card mô phỏng:', {w: cols(w) for w in widths})
print(f'{len(pages)} page HTML (bỏ qua file tài liệu spec)')
if errors:
    print(f'FAIL ({len(errors)} lỗi):')
    for error in errors:
        print(' -', error)
    sys.exit(1)
print('PASS: 98 trang, link nội bộ, palette, fluid, RBAC/pageCode/title, metadata, '
      'skip-link/heading/search label, ảnh WebP/lazy, PWA same-origin, Ctrl+K')
