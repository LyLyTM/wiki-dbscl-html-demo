#!/usr/bin/env python3
"""Checker tĩnh: link nội bộ, palette 9 màu, fluid auto-fit, role demo."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOWED = {'#0d6847','#188058','#52a882','#161b19','#5a635e','#faf6ed','#ffffff','#e5dfd2','#c94040'}
errors = []
# Palette
for dp,_,fs in os.walk(os.path.join(ROOT,'css')):
    for f in fs:
        text = open(os.path.join(dp,f),encoding='utf-8').read()
        for hexv in re.findall(r'#[0-9a-fA-F]{3,8}\b', text):
            if hexv.lower() not in ALLOWED:
                errors.append(f'{f}: hex ngoài palette {hexv}')
# Fluid
fluid = open(os.path.join(ROOT,'css/fluid.css'),encoding='utf-8').read()
for token in ['auto-fit','minmax','clamp(']:
    if token not in fluid: errors.append(f'fluid.css thiếu {token}')
# Links + role switcher + viewport
pages = []
for dp,_,fs in os.walk(ROOT):
    if '.git' in dp: continue
    for f in fs:
        if f.endswith('.html'): pages.append(os.path.join(dp,f))
for p in pages:
    text = open(p,encoding='utf-8').read()
    rel = os.path.relpath(p,ROOT)
    if 'viewport-fit=cover' not in text: errors.append(f'{rel}: thiếu viewport-fit')
    if 'roles.js' not in text: errors.append(f'{rel}: thiếu role switcher')
    if 'base64' in text: errors.append(f'{rel}: có base64')
    for href in re.findall(r'(?:href|src)="([^"#]+)"', text):
        if href.startswith(('http','mailto:','data:')): continue
        target = os.path.normpath(os.path.join(os.path.dirname(p), href.split('?')[0]))
        if not os.path.exists(target): errors.append(f'{rel}: link gãy {href}')
# Mô phỏng số cột card auto-fit
def cols(w):
    card = min(max(13.5*16, .22*w), 19*16)
    shell = min(.96*w, 170*16)
    gap = min(max(12, .02*w), 24)
    n = 1
    while (n+1)*card + n*gap <= shell: n += 1
    return n
widths = [280,320,360,390,768,1024,1280,1440,1920,2560,3440,3840,7680]
print('Cột card mô phỏng:', {w: cols(w) for w in widths})
print(f'{len(pages)} page HTML')
if errors:
    print('FAIL'); [print(' -',e) for e in errors]; sys.exit(1)
print('PASS: link nội bộ, palette 9 màu, fluid, role demo')
