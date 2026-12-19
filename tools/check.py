#!/usr/bin/env python3
"""Checker tĩnh: link nội bộ, palette 9 màu, fluid auto-fit, RBAC shell, zero base64, zero href="#" trên toàn bộ trang."""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOWED = {'#0d6847', '#188058', '#52a882', '#161b19', '#5a635e', '#faf6ed', '#ffffff', '#e5dfd2', '#c94040'}
DOC_PAGES = {'biosphere-wiki-gui-spec.html', 'template-gallery.html'}
STITCH_LEGACY_PATHS = (
    'portfolio-landing',
    'auth-login/',
    'auth-register/',
    'auth-forgot-password/',
    'auth-verify-identity',
    'species-catalog/',
    'taxonomy-mindmap/',
    'atlas-map/',
    'ai-identify-qa/',
    'four-eyes-review/',
    'submit-observation/',
    'dataset-releases/',
    'system-roles-governance/',
)

errors = []

# 1. Kiểm tra Palette 9 màu trong css/*.css
css_dir = os.path.join(ROOT, 'css')
for dp, _, fs in os.walk(css_dir):
    for f in sorted(fs):
        if not f.endswith('.css'):
            continue
        text = open(os.path.join(dp, f), encoding='utf-8').read()
        for hexv in re.findall(r'#[0-9a-fA-F]{3,8}\b', text):
            if hexv.lower() not in ALLOWED:
                errors.append(f'css/{f}: hex ngoài palette 9 màu ({hexv})')

# 2. Kiểm tra fluid.css giữ nguyên 3 quy tắc bắt buộc + stitch-bridge.css tồn tại
fluid = open(os.path.join(ROOT, 'css', 'fluid.css'), encoding='utf-8').read()
for token in ['auto-fit', 'minmax', 'clamp(']:
    if token not in fluid:
        errors.append(f'css/fluid.css thiếu {token}')

for req_asset in [
    os.path.join('css', 'stitch-bridge.css'),
    os.path.join('js', 'roles.js'),
    os.path.join('js', 'manifest.js'),
    os.path.join('js', 'rbac-shell.js'),
    os.path.join('assets', 'logo-mark.png'),
    os.path.join('assets', 'stitch', '_manifest_images.json'),
]:
    if not os.path.exists(os.path.join(ROOT, req_asset)):
        errors.append(f'Thiếu tệp nền tảng bắt buộc: {req_asset}')

manifest_img_path = os.path.join(ROOT, 'assets', 'stitch', '_manifest_images.json')
if os.path.exists(manifest_img_path):
    try:
        json.load(open(manifest_img_path, encoding='utf-8'))
    except Exception as ex:
        errors.append(f'assets/stitch/_manifest_images.json lỗi JSON: {ex}')

# 3. Thu thập và kiểm tra toàn bộ trang HTML
pages = []
for dp, _, fs in os.walk(ROOT):
    rel_dp = os.path.relpath(dp, ROOT)
    if '.git' in dp or rel_dp.startswith('assets') or rel_dp.startswith('docs'):
        continue
    for f in sorted(fs):
        if f.endswith('.html') and f not in DOC_PAGES:
            pages.append(os.path.join(dp, f))

for p in pages:
    text = open(p, encoding='utf-8').read()
    rel = os.path.relpath(p, ROOT).replace('\\', '/')

    if 'viewport-fit=cover' not in text:
        errors.append(f'{rel}: thiếu viewport-fit=cover')
    if 'roles.js' not in text:
        errors.append(f'{rel}: thiếu roles.js')
    if 'base64' in text.lower():
        errors.append(f'{rel}: vẫn còn dữ liệu nhúng base64')
    if 'href="#"' in text or "href='#'" in text:
        errors.append(f'{rel}: vẫn còn link chết href="#"')
    for legacy in STITCH_LEGACY_PATHS:
        if legacy in text:
            errors.append(f'{rel}: vẫn còn đường dẫn Stitch gốc ({legacy})')

    # Kiểm tra màu hex trong tailwind-config inline nếu có
    tw_match = re.search(r'<script[^>]*id=["\']tailwind-config["\'][^>]*>(.*?)</script>', text, re.S | re.I)
    if tw_match:
        for hexv in re.findall(r'#[0-9a-fA-F]{3,8}\b', tw_match.group(1)):
            if hexv.lower() not in ALLOWED:
                errors.append(f'{rel}: tailwind-config chứa hex ngoài palette ({hexv})')

    # Tách script/style trước khi quét đường dẫn tĩnh để tránh bắt nhầm template string trong JS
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
        target = os.path.normpath(os.path.join(os.path.dirname(p), clean))
        if not os.path.exists(target):
            errors.append(f'{rel}: link/ảnh local gãy -> {val}')

# 4. Mô phỏng số cột card auto-fit
def cols(w):
    card = min(max(13.5 * 16, .22 * w), 19 * 16)
    shell = min(.96 * w, 170 * 16)
    gap = min(max(12, .02 * w), 24)
    n = 1
    while (n + 1) * card + n * gap <= shell:
        n += 1
    return n


widths = [280, 320, 360, 390, 768, 1024, 1280, 1440, 1920, 2560, 3440, 3840, 7680]
print('Cột card mô phỏng:', {w: cols(w) for w in widths})
print(f'{len(pages)} page HTML (bỏ qua file tài liệu spec)')
if errors:
    print(f'FAIL ({len(errors)} lỗi):')
    for e in errors:
        print(' -', e)
    sys.exit(1)
print('PASS: link nội bộ, palette 9 màu, fluid, RBAC shell, zero base64, sạch link #')
