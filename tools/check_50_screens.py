#!/usr/bin/env python3
"""Bộ kiểm định siêu tốc 50 thể loại màn hình × 5 nhóm tỷ lệ cho Biosphere Wiki ĐBSCL.

Chạy mặc định:
    python -B tools/check_50_screens.py
    -> Kiểm định 20 trang đại diện (bao phủ 100% họ layout & stylesheet) × 50 màn hình = 1.000 tổ hợp.

Quét mở rộng toàn bộ 149 trang nội dung:
    python -B tools/check_50_screens.py --all-pages
    -> 149 trang nội dung × 10 màn hình cực trị đại diện đủ 5 nhóm = 1.490 tổ hợp.

    python -B tools/check_50_screens.py --all-pages --full50
    -> 149 trang nội dung × đủ 50 màn hình = 7.450 tổ hợp.

Chụp ảnh kiểm chứng thị giác & xuất JSON:
    python -B tools/check_50_screens.py --screenshots docs/preview/50-screens --json report_50.json
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import sys
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from playwright.async_api import async_playwright

# Thư mục gốc của dự án wiki-dbscl-html-demo
ROOT = Path(__file__).resolve().parents[1]

# Regex phát hiện trang chuyển hướng tự động (đồng bộ với tools/smoke_ui.py)
REDIRECT_RE = re.compile(r"location\.replace\('([^']+)'")


@dataclass(frozen=True)
class ScreenSpec:
    """Đặc tả một thể loại màn hình trong ma trận 50 màn hình."""

    id: str
    group_id: int
    group_name: str
    ratio_label: str
    width: int
    height: int
    device: str


# 5 nhóm tỷ lệ màn hình theo đặc tả người dùng
GROUPS: tuple[tuple[int, str], ...] = (
    (1, "Nhóm 1 — Vuông & Cổ điển (9 màn)"),
    (2, "Nhóm 2 — Rộng tiêu chuẩn Widescreen (12 màn)"),
    (3, "Nhóm 3 — Smartphone màn hình dài (12 màn)"),
    (4, "Nhóm 4 — Siêu rộng Ultrawide & Super Ultrawide (6 màn)"),
    (5, "Nhóm 5 — Đặc thù: Màn hình gập, Dọc & Điện ảnh (11 màn)"),
)

# Danh sách CHÍNH XÁC 50 thể loại màn hình (S01..S50)
SCREENS_50: tuple[ScreenSpec, ...] = (
    # Nhóm 1 — Vuông & Cổ điển (9 màn)
    ScreenSpec("S01", 1, GROUPS[0][1], "1:1", 240, 240, "Smartwatch / Micro Square"),
    ScreenSpec("S02", 1, GROUPS[0][1], "1:1", 360, 360, "Z Flip Cover"),
    ScreenSpec("S03", 1, GROUPS[0][1], "1:1", 720, 720, "BlackBerry Passport"),
    ScreenSpec("S04", 1, GROUPS[0][1], "5:4", 1280, 1024, "LCD Công nghiệp / Y tế"),
    ScreenSpec("S05", 1, GROUPS[0][1], "4:3", 640, 480, "CRT / VGA cổ điển"),
    ScreenSpec("S06", 1, GROUPS[0][1], "4:3", 1024, 768, "iPad / Máy chiếu ngang"),
    ScreenSpec("S07", 1, GROUPS[0][1], "3:4", 768, 1024, "iPad tiêu chuẩn dọc"),
    ScreenSpec("S08", 1, GROUPS[0][1], "3:2", 1440, 960, "Surface / Laptop sáng tạo"),
    ScreenSpec("S09", 1, GROUPS[0][1], "3:2", 2160, 1440, "Surface Pro HiDPI"),
    # Nhóm 2 — Rộng tiêu chuẩn Widescreen (12 màn)
    ScreenSpec("S10", 2, GROUPS[1][1], "16:10", 1280, 800, "Laptop nhỏ"),
    ScreenSpec("S11", 2, GROUPS[1][1], "16:10", 1440, 900, "MacBook Air / Dell XPS"),
    ScreenSpec("S12", 2, GROUPS[1][1], "16:10", 1920, 1200, "WUXGA"),
    ScreenSpec("S13", 2, GROUPS[1][1], "16:10", 2560, 1600, "WQXGA 2.5K"),
    ScreenSpec("S14", 2, GROUPS[1][1], "5:3", 800, 480, "WVGA cổ điển"),
    ScreenSpec("S15", 2, GROUPS[1][1], "5:3", 1280, 768, "WXGA"),
    ScreenSpec("S16", 2, GROUPS[1][1], "16:9", 1280, 720, "HD"),
    ScreenSpec("S17", 2, GROUPS[1][1], "16:9", 1366, 768, "Laptop phổ thông"),
    ScreenSpec("S18", 2, GROUPS[1][1], "16:9", 1920, 1080, "Full HD"),
    ScreenSpec("S19", 2, GROUPS[1][1], "16:9", 2560, 1440, "2K QHD"),
    ScreenSpec("S20", 2, GROUPS[1][1], "16:9", 3840, 2160, "4K UHD"),
    ScreenSpec("S21", 2, GROUPS[1][1], "16:9", 7680, 4320, "8K UHD"),
    # Nhóm 3 — Smartphone màn hình dài (12 màn — đủ 6 tỷ lệ + dọc & ngang)
    ScreenSpec("S22", 3, GROUPS[2][1], "18:9 / 2:1", 360, 720, "Portrait"),
    ScreenSpec("S23", 3, GROUPS[2][1], "18:9 / 2:1", 720, 360, "Landscape"),
    ScreenSpec("S24", 3, GROUPS[2][1], "18.5:9", 360, 740, "Samsung S8/S9 Portrait"),
    ScreenSpec("S25", 3, GROUPS[2][1], "19:9", 360, 760, "Android Notch Portrait"),
    ScreenSpec("S26", 3, GROUPS[2][1], "19.5:9", 390, 844, "iPhone chuẩn Portrait"),
    ScreenSpec("S27", 3, GROUPS[2][1], "19.5:9", 430, 932, "iPhone Pro Max Portrait"),
    ScreenSpec("S28", 3, GROUPS[2][1], "19.5:9", 844, 390, "iPhone Landscape"),
    ScreenSpec("S29", 3, GROUPS[2][1], "20:9", 360, 800, "Android phổ biến Portrait"),
    ScreenSpec("S30", 3, GROUPS[2][1], "20:9", 412, 915, "Android FHD+ Portrait"),
    ScreenSpec("S31", 3, GROUPS[2][1], "20:9", 915, 412, "Android Landscape"),
    ScreenSpec("S32", 3, GROUPS[2][1], "21:9", 360, 840, "Sony Xperia Portrait"),
    ScreenSpec("S33", 3, GROUPS[2][1], "21:9", 840, 360, "Sony Xperia Landscape"),
    # Nhóm 4 — Siêu rộng Ultrawide & Super Ultrawide (6 màn)
    ScreenSpec("S34", 4, GROUPS[3][1], "21:9", 2560, 1080, "Ultrawide WFHD"),
    ScreenSpec("S35", 4, GROUPS[3][1], "21:9", 3440, 1440, "Ultrawide UWQHD"),
    ScreenSpec("S36", 4, GROUPS[3][1], "24:10", 3840, 1600, "Ultrawide QHD+"),
    ScreenSpec("S37", 4, GROUPS[3][1], "32:10", 3840, 1200, "Dual 16:10"),
    ScreenSpec("S38", 4, GROUPS[3][1], "32:9", 3840, 1080, 'Super Ultrawide 49"'),
    ScreenSpec("S39", 4, GROUPS[3][1], "32:9", 5120, 1440, 'Super Ultrawide DQHD 49"/57"'),
    # Nhóm 5 — Đặc thù: Màn hình gập, Dọc & Điện ảnh (11 màn)
    ScreenSpec("S40", 5, GROUPS[4][1], "Fold Cover", 280, 653, "Foldable Cover siêu hẹp"),
    ScreenSpec("S41", 5, GROUPS[4][1], "10:9", 800, 720, "Foldable mở 10:9"),
    ScreenSpec("S42", 5, GROUPS[4][1], "6:5", 884, 736, "Foldable mở 6:5"),
    ScreenSpec("S43", 5, GROUPS[4][1], "7.6:6", 912, 720, "Foldable mở 7.6:6 Galaxy Z Fold"),
    ScreenSpec("S44", 5, GROUPS[4][1], "9:16", 1080, 1920, "Vertical Kiosk / Shorts"),
    ScreenSpec("S45", 5, GROUPS[4][1], "9:21", 480, 1120, "Vertical Màn đứng siêu dài"),
    ScreenSpec("S46", 5, GROUPS[4][1], "1.43:1", 1430, 1000, "Cinema IMAX Film"),
    ScreenSpec("S47", 5, GROUPS[4][1], "1.85:1", 1850, 1000, "Cinema Flat"),
    ScreenSpec("S48", 5, GROUPS[4][1], "1.90:1", 1900, 1000, "Cinema IMAX Digital"),
    ScreenSpec("S49", 5, GROUPS[4][1], "2.35:1", 2350, 1000, "Cinema Scope"),
    ScreenSpec("S50", 5, GROUPS[4][1], "2.39:1", 2390, 1000, "Cinema Anamorphic"),
)

SCREEN_BY_ID: dict[str, ScreenSpec] = {s.id: s for s in SCREENS_50}

# 20 trang đại diện bao phủ 100% (21/21) stylesheet và đầy đủ 4 trang danh mục card Full-Width
REPRESENTATIVE_20: tuple[str, ...] = (
    "index.html",                 # tokens.css, showcase.css, food-web.css, atlas-map.css, 62c6260c.css
    "pages/explore.html",         # Danh mục loài & lưới card #explore-grid (4f4e3e60.css, atlas-interactive.js)
    "pages/species.html",         # Hồ sơ loài chi tiết (dossier.css, food-web.css, atlas-map.css)
    "pages/map.html",             # Bản đồ phân bố ĐBSCL (atlas-map.css, mekong-map.js)
    "pages/province-atlas.html",  # Atlas 13 tỉnh ĐBSCL (atlas-map.css, 1480b1d9.css)
    "pages/ecology-web.html",     # Mạng lưới sinh thái (network.css, 0dfa9d9c.css)
    "pages/knowledge-graph.html", # Đồ thị tri thức (network.css, 1480b1d9.css)
    "pages/identify.html",        # Nhận diện AI Camera (camera.css, 4f4e3e60.css)
    "pages/dataset-download.html",# Tải bộ dữ liệu Darwin Core & lưới #pack-list (dataset-download.css, 1480b1d9.css)
    "pages/login.html",           # Xác thực đăng nhập (auth.js, 4f4e3e60.css)
    "pages/discover.html",        # Khám phá nâng cao (discovery.css, 0dfa9d9c.css)
    "pages/plants.html",          # Tra cứu thực vật ký chủ (field-guide.css, 0dfa9d9c.css)
    "pages/diseases.html",        # Tra cứu bệnh hại (field-guide.css, 0dfa9d9c.css)
    "pages/learn.html",           # Học tập & trắc nghiệm (ai-community.js, app.js)
    "pages/redlist.html",         # Sách Đỏ IUCN & lưới #redlist-grid (4f4e3e60.css, atlas-interactive.js)
    "pages/herbarium.html",       # Tiêu bản Herbarium & lưới #herbarium-grid (4f4e3e60.css, atlas-interactive.js)
    "pages/field-trips.html",     # Hành trình thực địa (journeys.css, 0dfa9d9c.css)
    "pages/report-detail.html",   # Báo cáo phân tích & bảng biểu (reports.css, 0dfa9d9c.css)
    "pages/admin-moderation.html",# Quản trị kiểm duyệt 4 mắt (5dcc1a66.css, platform-pages.js)
    "pages/achievements.html",    # Thành tích & cộng đồng (c601146d.css, community-pages.js)
)

# Cấu hình kiểm chứng Full-Width Fluid (>= 85% innerWidth ở màn >= 1920px) & Auto-Fill Card Grid
FULL_WIDTH_MIN_VIEWPORT = 1920
FULL_WIDTH_MIN_RATIO = 0.85

FULL_WIDTH_CARD_PAGES: dict[str, dict[str, str]] = {
    "pages/explore.html": {
        "shellSelector": "#explore-grid",
        "shellMode": "closest-section",
        "gridSelector": "#explore-grid",
    },
    "pages/redlist.html": {
        "shellSelector": "#redlist-grid",
        "shellMode": "parent-block",
        "gridSelector": "#redlist-grid",
    },
    "pages/herbarium.html": {
        "shellSelector": "#herbarium-grid",
        "shellMode": "self",
        "gridSelector": "#herbarium-grid",
    },
    "pages/dataset-download.html": {
        "shellSelector": "#dataset-download",
        "shellMode": "self",
        "gridSelector": "#pack-list",
    },
}

# Quy chuẩn số cột card trên mỗi hàng của #explore-grid (min_cols, max_cols)
EXPLORE_GRID_COLUMN_RULES: dict[str, tuple[int, int | None]] = {
    "S01": (1, 1),      # 240×240: đúng 1 cột
    "S40": (1, 1),      # 280×653: đúng 1 cột
    "S18": (4, None),   # 1920×1080: >= 4 cột
    "S35": (6, None),   # 3440×1440: >= 6 cột
    "S39": (10, None),  # 5120×1440: >= 10 cột
    "S21": (10, None),  # 7680×4320: >= 10 cột
}

# 10 màn hình cực trị đại diện đủ 5 nhóm tỷ lệ dùng cho chế độ --all-pages (149 × 10 = 1.490 lượt)
EXTREME_SCREEN_IDS: tuple[str, ...] = (
    "S01",  # 240×240 — 1:1 Micro Square
    "S40",  # 280×653 — Foldable Cover siêu hẹp
    "S29",  # 360×800 — 20:9 Smartphone phổ biến dọc
    "S33",  # 840×360 — 21:9 Smartphone xoay ngang ngắn dẹt
    "S06",  # 1024×768 — 4:3 iPad / máy chiếu ngang
    "S18",  # 1920×1080 — 16:9 Full HD chuẩn
    "S35",  # 3440×1440 — 21:9 Ultrawide UWQHD
    "S39",  # 5120×1440 — 32:9 Super Ultrawide DQHD
    "S44",  # 1080×1920 — 9:16 Vertical Kiosk
    "S50",  # 2390×1000 — 2.39:1 Cinema Anamorphic
)

# 5 màn hình đại diện 5 nhóm tỷ lệ dùng khi bật --screenshots
SCREENSHOT_SCREEN_IDS: tuple[str, ...] = ("S02", "S26", "S39", "S44", "S50")
SCREENSHOT_PAGES: tuple[str, ...] = ("index.html", "pages/map.html")

# Các giá trị data-vp-bucket hợp lệ do js/rbac-shell.js gắn lên <html>
VALID_VP_BUCKETS: frozenset[str] = frozenset(
    {
        "square-classic",
        "widescreen",
        "mobile-tall",
        "ultrawide",
        "super-ultrawide",
        "vertical",
        "cinema",
        "foldable",
    }
)

# Đoạn JS thực thi bên trong trình duyệt trên từng (trang, màn hình)
AUDIT_JS = r"""
async (fluidCfg) => {
  // Gọi đồng bộ bộ phân loại viewport của shell-js và phát resize nhẹ để lưới động (vd explore pageSize) cập nhật
  try {
    if (window.WIKI_RESPONSIVE && typeof window.WIKI_RESPONSIVE.sync === 'function') {
      window.WIKI_RESPONSIVE.sync();
    }
    if (fluidCfg && fluidCfg.gridSelector) {
      window.dispatchEvent(new Event('resize'));
    }
  } catch (_) {}

  // Chờ 2 khung vẽ để layout CSS, media query, ResizeObserver và render động ổn định hoàn toàn
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (fluidCfg && fluidCfg.waitResizeMs) {
    await new Promise(r => setTimeout(() => requestAnimationFrame(r), fluidCfg.waitResizeMs));
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const tol = 2;

  const describeEl = (el) => {
    if (!el || !el.tagName) return 'unknown';
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    if (typeof el.className === 'string' && el.className.trim()) {
      const cls = el.className.trim().split(/\s+/).slice(0, 3).join('.');
      if (cls) s += '.' + cls;
    }
    return s;
  };

  const isVisible = (el) => {
    if (!el || el.nodeType !== 1) return false;
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('hidden')) return false;
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) {
        return false;
      }
      cur = cur.parentElement;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0.5 && rect.height > 0.5;
  };

  // Kiểm tra phần tử có nằm bên trong khung chứa có chủ đích cuộn/cắt gọn trong viewport không
  const isContainedByClipOrScrollAncestor = (el) => {
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const cs = getComputedStyle(p);
      const ox = cs.overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') {
        const pr = p.getBoundingClientRect();
        if (pr.right <= vw + tol && pr.left >= -tol) {
          return true;
        }
      }
      p = p.parentElement;
    }
    return false;
  };

  // 1. Kiểm tra tràn ngang tại 4 mốc gốc: html, body, body > header, main
  const docEl = document.documentElement;
  const bodyEl = document.body;
  const headerEl = document.querySelector('body > header');
  const mainEl = document.querySelector('main');

  const landmarkChecks = [];
  const candidates = [
    ['html', docEl],
    ['body', bodyEl],
    ['header', headerEl],
    ['main', mainEl],
  ];

  let hasOverflow = false;
  let maxOverflowWidth = vw;

  for (const [label, el] of candidates) {
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const sw = Math.round(el.scrollWidth);
    const right = Math.round(rect.right);
    const leftPlusScroll = Math.round(rect.left + el.scrollWidth);
    // html và body lấy scrollWidth trực tiếp; header và main kiểm tra cả left + scrollWidth
    const effective = (label === 'html' || label === 'body')
      ? sw
      : Math.max(sw, leftPlusScroll, right);
    const overflow = effective > vw + tol;
    if (overflow) {
      hasOverflow = true;
      if (effective > maxOverflowWidth) maxOverflowWidth = effective;
    }
    landmarkChecks.push({
      label,
      scrollWidth: sw,
      right,
      effective,
      overflow,
    });
  }

  // 2. Truy tìm chính xác phần tử thủ phạm nếu có tràn ngang
  const culprits = [];
  if (hasOverflow) {
    const allEls = document.querySelectorAll('body *');
    for (const el of allEls) {
      const tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEMPLATE') continue;
      // Bỏ qua phần tử con bên trong SVG (chỉ xét chính thẻ <svg> hoặc HTML)
      if (el instanceof SVGElement && tag.toLowerCase() !== 'svg') continue;
      if (!isVisible(el)) continue;

      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const sw = Math.round(el.scrollWidth);
      const right = Math.round(rect.right);

      const isSelfScrollable = (cs.overflowX === 'auto' || cs.overflowX === 'scroll') && right <= vw + tol;
      if (isSelfScrollable) continue;
      if (isContainedByClipOrScrollAncestor(el)) continue;

      const exceeds = right > vw + tol || (sw > vw + tol && cs.overflowX !== 'hidden' && cs.overflowX !== 'clip');
      if (!exceeds) continue;

      // Tính độ sâu để ưu tiên phần tử thủ phạm cụ thể nhất (gần lá nhất)
      let depth = 0;
      let p = el.parentElement;
      while (p) { depth++; p = p.parentElement; }

      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 32);
      culprits.push({
        selector: describeEl(el),
        scrollWidth: sw,
        right,
        left: Math.round(rect.left),
        width: Math.round(rect.width),
        innerWidth: vw,
        depth,
        text: txt,
      });
    }

    // Sắp xếp: ưu tiên độ tràn cao nhất, nếu tương đương thì ưu tiên phần tử sâu hơn (cụ thể hơn)
    culprits.sort((a, b) => {
      const oa = Math.max(a.right, a.scrollWidth) - vw;
      const ob = Math.max(b.right, b.scrollWidth) - vw;
      if (Math.abs(ob - oa) > 4) return ob - oa;
      return b.depth - a.depth;
    });
  }

  // 3. Kiểm tra toàn vẹn Header (Header Integrity)
  const maxAllowedHeaderH = Math.max(120, vh * 0.45);
  let headerInfo = { exists: false, visible: false, width: 0, height: 0, scrollWidth: 0, maxAllowedHeight: Math.round(maxAllowedHeaderH), ok: false, reason: 'Thiếu body > header' };
  if (headerEl) {
    const hcs = getComputedStyle(headerEl);
    const hrect = headerEl.getBoundingClientRect();
    const hVisible = hcs.display !== 'none' && hcs.visibility !== 'hidden' && hrect.width > 0 && hrect.height > 0;
    const hOverflow = headerEl.scrollWidth > vw + tol || hrect.right > vw + tol;
    const hTooTall = hrect.height > maxAllowedHeaderH + 1;
    const reasons = [];
    if (!hVisible) reasons.push('header bị ẩn hoặc kích thước bằng 0');
    if (hOverflow) reasons.push(`header tràn ngang (${Math.round(Math.max(headerEl.scrollWidth, hrect.right))}px > ${vw}px)`);
    if (hTooTall) reasons.push(`header quá cao (${Math.round(hrect.height)}px > ${Math.round(maxAllowedHeaderH)}px)`);
    headerInfo = {
      exists: true,
      visible: hVisible,
      width: Math.round(hrect.width),
      height: Math.round(hrect.height),
      scrollWidth: Math.round(headerEl.scrollWidth),
      maxAllowedHeight: Math.round(maxAllowedHeaderH),
      ok: reasons.length === 0,
      reason: reasons.join('; '),
    };
  }

  // 4. Kiểm tra phân loại viewport của Shell (data-vp-bucket)
  const vpBucket = docEl.dataset.vpBucket || '';
  const vpMeta = {
    bucket: vpBucket,
    orientation: docEl.dataset.vpOrientation || '',
    micro: docEl.dataset.vpMicro || '',
    short: docEl.dataset.vpShort || '',
    ultra: docEl.dataset.vpUltra || '',
    fold: docEl.dataset.vpFold || '',
    cinema: docEl.dataset.vpCinema || '',
    ratio: docEl.dataset.vpRatio || '',
  };

  // 5. Kiểm tra Zero Uncontained Overflows cho nút bấm chính & form chính
  const uncontained = [];
  const interactiveSel = [
    'body > header button',
    'body > header a',
    'main form',
    'main button',
    'main [role="button"]',
    'main input[type="submit"]',
    'main a.ds-btn',
    'main a.btn',
  ].join(', ');

  for (const el of document.querySelectorAll(interactiveSel)) {
    if (!isVisible(el)) continue;
    // Bỏ qua liên kết ẩn dành cho trình đọc màn hình (sr-only / skip-link)
    const cls = typeof el.className === 'string' ? el.className : '';
    if (/\b(sr-only|visually-hidden|skip-link)\b/.test(cls)) continue;
    if (isContainedByClipOrScrollAncestor(el)) continue;

    const rect = el.getBoundingClientRect();
    // Bỏ qua phần tử siêu nhỏ 1×1 dùng cho kỹ thuật a11y
    if (rect.width <= 1.5 && rect.height <= 1.5) continue;

    const rightOver = rect.right > vw + tol;
    const leftOver = rect.left < -tol;
    const formScrollOver = el.tagName === 'FORM' && el.scrollWidth > vw + tol && getComputedStyle(el).overflowX !== 'auto';

    if (rightOver || leftOver || formScrollOver) {
      uncontained.push({
        selector: describeEl(el),
        tag: el.tagName.toLowerCase(),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        scrollWidth: Math.round(el.scrollWidth),
        innerWidth: vw,
        text: (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 28),
      });
      if (uncontained.length >= 6) break;
    }
  }

  // 6. Kiểm chứng Full-Width Fluid & Auto-Fill Card Grid (trên các trang danh mục card)
  let layoutFluid = null;
  if (fluidCfg) {
    const anchorEl = document.querySelector(fluidCfg.shellSelector);
    let shellEl = null;
    if (anchorEl) {
      if (fluidCfg.shellMode === 'closest-section') {
        shellEl = anchorEl.closest('section') || anchorEl.parentElement;
      } else if (fluidCfg.shellMode === 'parent-block') {
        shellEl = anchorEl.parentElement;
      } else {
        shellEl = anchorEl;
      }
    }

    let shellOuterWidth = 0;
    let shellContentWidth = 0;
    let shellRatioPct = 0;
    let shellOuterRatioPct = 0;
    if (shellEl) {
      const sr = shellEl.getBoundingClientRect();
      const scs = getComputedStyle(shellEl);
      const padX = (parseFloat(scs.paddingLeft) || 0) + (parseFloat(scs.paddingRight) || 0);
      shellOuterWidth = Math.round(sr.width);
      shellContentWidth = Math.round(Math.max(0, sr.width - padX));
      shellRatioPct = vw > 0 ? Math.round((shellContentWidth / vw) * 1000) / 10 : 0;
      shellOuterRatioPct = vw > 0 ? Math.round((shellOuterWidth / vw) * 1000) / 10 : 0;
    }

    const gridEl = fluidCfg.gridSelector ? document.querySelector(fluidCfg.gridSelector) : null;
    let cardCount = 0;
    let firstRowColumns = 0;
    let computedTracks = 0;
    let gridWidth = 0;

    if (gridEl) {
      const gRect = gridEl.getBoundingClientRect();
      gridWidth = Math.round(gRect.width);
      const gcs = getComputedStyle(gridEl);
      const gtc = (gcs.gridTemplateColumns || '').trim();
      if (gtc && gtc !== 'none') {
        computedTracks = gtc.split(/\s+/).filter(tok => parseFloat(tok) > 0).length;
      }
      const visibleCards = Array.from(gridEl.children).filter(child => {
        if (child.hasAttribute('hidden')) return false;
        const ccs = getComputedStyle(child);
        if (ccs.display === 'none' || ccs.visibility === 'hidden') return false;
        const cr = child.getBoundingClientRect();
        return cr.width > 10 && cr.height > 10;
      });
      cardCount = visibleCards.length;
      if (cardCount > 0) {
        const tops = visibleCards.map(c => c.getBoundingClientRect().top);
        const minTop = Math.min(...tops);
        firstRowColumns = tops.filter(t => Math.abs(t - minTop) <= 12).length;
      }
    }

    layoutFluid = {
      shellFound: !!shellEl,
      shellSelector: shellEl ? describeEl(shellEl) : fluidCfg.shellSelector,
      shellOuterWidth,
      shellContentWidth,
      shellRatioPct,
      shellOuterRatioPct,
      gridFound: !!gridEl,
      gridSelector: fluidCfg.gridSelector || '',
      gridWidth,
      cardCount,
      firstRowColumns,
      computedTracks,
    };
  }

  return {
    vw,
    vh,
    hasOverflow,
    maxOverflowWidth,
    landmarks: landmarkChecks,
    culprits: culprits.slice(0, 5),
    header: headerInfo,
    vpMeta,
    uncontained,
    layoutFluid,
  };
}
"""


def discover_content_pages() -> tuple[list[Path], int]:
    """Quét toàn bộ trang nội dung (bỏ qua các trang redirect location.replace)."""
    all_html = [ROOT / "index.html", *sorted((ROOT / "pages").glob("*.html"))]
    content_pages: list[Path] = []
    skipped_redirects = 0
    for path in all_html:
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        if REDIRECT_RE.search(text):
            skipped_redirects += 1
            continue
        content_pages.append(path)
    return content_pages, skipped_redirects


def resolve_target_pages(args: argparse.Namespace) -> tuple[list[Path], str]:
    """Xác định danh sách trang cần kiểm thử theo tham số CLI."""
    if args.pages:
        requested = [p.strip().replace("\\", "/") for p in args.pages.split(",") if p.strip()]
        resolved: list[Path] = []
        for rel in requested:
            candidate = ROOT / rel
            if not candidate.exists() and not rel.startswith("pages/"):
                alt = ROOT / "pages" / rel
                if alt.exists():
                    candidate = alt
            if not candidate.exists():
                raise FileNotFoundError(f"Không tìm thấy tệp trang: {rel}")
            resolved.append(candidate)
        return resolved, f"tùy chỉnh ({len(resolved)} trang)"

    if args.all_pages:
        pages, skipped = discover_content_pages()
        return pages, f"toàn bộ {len(pages)} trang nội dung (bỏ qua {skipped} trang chuyển hướng)"

    resolved = []
    missing = []
    for rel in REPRESENTATIVE_20:
        path = ROOT / rel
        if path.exists():
            resolved.append(path)
        else:
            missing.append(rel)
    if missing:
        raise FileNotFoundError(f"Thiếu trang đại diện bắt buộc: {', '.join(missing)}")
    return resolved, f"{len(resolved)} trang đại diện (phủ 100% họ layout & stylesheet)"


def resolve_target_screens(args: argparse.Namespace) -> list[ScreenSpec]:
    """Xác định danh sách màn hình cần kiểm thử theo tham số CLI."""
    if args.screens:
        ids = [s.strip().upper() for s in args.screens.split(",") if s.strip()]
        result = []
        for sid in ids:
            if sid not in SCREEN_BY_ID:
                raise ValueError(f"Mã màn hình không hợp lệ: {sid} (hợp lệ: S01..S50)")
            result.append(SCREEN_BY_ID[sid])
        return result

    if args.all_pages and not args.full50:
        return [SCREEN_BY_ID[sid] for sid in EXTREME_SCREEN_IDS]

    return list(SCREENS_50)


def rel_page_path(path: Path) -> str:
    """Chuẩn hóa đường dẫn tương đối bằng dấu '/' để hiển thị thống nhất."""
    return path.relative_to(ROOT).as_posix()


def atomic_write_json(path: Path, payload: dict[str, Any]) -> None:
    """Ghi tệp JSON an toàn theo nguyên tắc atomic write (.tmp -> os.replace)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_suffix(path.suffix + ".tmp")
    tmp_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp_path, path)


async def audit_single_page(
    page,
    file_path: Path,
    screens: list[ScreenSpec],
    screenshot_dir: Path | None,
    screenshot_pairs: set[tuple[str, str]],
    skip_bucket_check: bool,
) -> dict[str, Any]:
    """Kiểm định 1 trang HTML trên toàn bộ tập màn hình được giao."""
    rel = rel_page_path(file_path)
    runtime_errors: list[str] = []
    failed_requests: list[str] = []
    screen_results: dict[str, dict[str, Any]] = {}
    captured_shots: list[dict[str, str]] = []

    def on_pageerror(err: Exception) -> None:
        runtime_errors.append(str(err)[:220])

    def on_requestfailed(req) -> None:
        url = req.url or ""
        failure = req.failure
        if url.startswith("file:") and failure != "net::ERR_ABORTED":
            failed_requests.append(f"{url[-100:]} ({failure})")

    page.on("pageerror", on_pageerror)
    page.on("requestfailed", on_requestfailed)

    try:
        # Khởi tạo ở kích thước chuẩn trước khi tải trang
        await page.set_viewport_size({"width": 1280, "height": 800})
        await page.goto(file_path.as_uri(), wait_until="domcontentloaded", timeout=10000)

        # Kiểm tra nếu trang là redirect (phòng trường hợp người dùng chỉ định trực tiếp qua --pages)
        text = file_path.read_text(encoding="utf-8", errors="ignore")
        redirect_match = REDIRECT_RE.search(text)
        if redirect_match:
            target = redirect_match.group(1)
            await page.wait_for_url(f"**/{target}*", wait_until="domcontentloaded", timeout=6000)

        await page.evaluate("document.fonts.ready")
        # Cho JS render động (bản đồ, đồ thị, tự bọc bảng) hoàn tất nhịp khởi tạo
        await page.evaluate(
            "() => new Promise(r => requestAnimationFrame(() => setTimeout(() => requestAnimationFrame(r), 40)))"
        )

        shell_ok = await page.evaluate('() => !!window.WIKI_MANIFEST && !!document.querySelector("main")')

        # Sắp xếp duyệt các màn hình siêu rộng/siêu cao (>= 3840px) về cuối để tiết kiệm cấp phát lại VRAM/RAM
        ordered_screens = sorted(screens, key=lambda s: (1 if s.width >= 3840 or s.height >= 2160 else 0, s.id))
        fluid_cfg = FULL_WIDTH_CARD_PAGES.get(rel)

        for spec in ordered_screens:
            await page.set_viewport_size({"width": spec.width, "height": spec.height})
            eval_cfg = None
            if fluid_cfg:
                # Chờ debounce resize nhẹ (~160ms) trên 6 mốc kiểm tra cột #explore-grid để pageSize kịp re-render
                wait_ms = 160 if (rel == "pages/explore.html" and spec.id in EXPLORE_GRID_COLUMN_RULES) else 0
                eval_cfg = {**fluid_cfg, "waitResizeMs": wait_ms}
            metrics = await page.evaluate(AUDIT_JS, eval_cfg)

            issues: list[dict[str, Any]] = []

            if not shell_ok:
                issues.append({"type": "shell", "detail": "Thiếu window.WIKI_MANIFEST hoặc thẻ <main>"})

            if metrics["hasOverflow"]:
                overflow_landmarks = [
                    f"{lm['label']}={lm['effective']}px"
                    for lm in metrics["landmarks"]
                    if lm["overflow"]
                ]
                culprit_summary = [
                    {
                        "selector": c["selector"],
                        "scrollWidth": c["scrollWidth"],
                        "right": c["right"],
                        "innerWidth": c["innerWidth"],
                        "text": c["text"],
                    }
                    for c in metrics["culprits"]
                ]
                issues.append(
                    {
                        "type": "overflow",
                        "detail": f"Tràn ngang {', '.join(overflow_landmarks)} > {spec.width}px",
                        "maxWidth": metrics["maxOverflowWidth"],
                        "culprits": culprit_summary,
                    }
                )

            if not metrics["header"]["ok"]:
                issues.append(
                    {
                        "type": "header",
                        "detail": metrics["header"]["reason"],
                        "headerHeight": metrics["header"]["height"],
                        "maxAllowedHeight": metrics["header"]["maxAllowedHeight"],
                    }
                )

            bucket = metrics["vpMeta"]["bucket"]
            if not skip_bucket_check:
                if not bucket:
                    issues.append(
                        {
                            "type": "vp_bucket",
                            "detail": "Thiếu thuộc tính html[data-vp-bucket] (js/rbac-shell.js chưa gắn)",
                        }
                    )
                elif bucket not in VALID_VP_BUCKETS:
                    issues.append(
                        {
                            "type": "vp_bucket",
                            "detail": f"Giá trị data-vp-bucket không hợp lệ: '{bucket}'",
                        }
                    )

            if metrics["uncontained"]:
                sample = metrics["uncontained"][0]
                issues.append(
                    {
                        "type": "uncontained",
                        "detail": (
                            f"Nút/form vượt khung nhìn: {sample['selector']} "
                            f"(left={sample['left']}, right={sample['right']}, "
                            f"scrollWidth={sample['scrollWidth']} vs {spec.width}px)"
                        ),
                        "items": metrics["uncontained"],
                    }
                )

            # 6. Kiểm chứng Full-Width Fluid (>= 85% innerWidth ở màn >= 1920px) & Auto-Fill Card Grid
            lf = metrics.get("layoutFluid")
            if fluid_cfg and lf:
                if spec.width >= FULL_WIDTH_MIN_VIEWPORT:
                    min_req_px = int(spec.width * FULL_WIDTH_MIN_RATIO)
                    if not lf["shellFound"]:
                        issues.append(
                            {
                                "type": "full_width",
                                "detail": f"Không tìm thấy khung vỏ chính ({fluid_cfg['shellSelector']}) để đo Full-Width",
                            }
                        )
                    elif lf["shellContentWidth"] < min_req_px:
                        issues.append(
                            {
                                "type": "full_width",
                                "detail": (
                                    f"Khung nội dung chính chưa giãn Full-Width: {lf['shellSelector']} "
                                    f"contentWidth={lf['shellContentWidth']}px ({lf['shellRatioPct']}%) "
                                    f"< {min_req_px}px (85% của {spec.width}px; outer={lf['shellOuterWidth']}px)"
                                ),
                                "layoutFluid": lf,
                            }
                        )

                if rel == "pages/explore.html" and spec.id in EXPLORE_GRID_COLUMN_RULES:
                    min_cols, max_cols = EXPLORE_GRID_COLUMN_RULES[spec.id]
                    actual_cols = lf["firstRowColumns"]
                    if not lf["gridFound"] or lf["cardCount"] == 0:
                        issues.append(
                            {
                                "type": "card_grid_cols",
                                "detail": "Không tìm thấy lưới #explore-grid hoặc chưa có card hiển thị",
                                "layoutFluid": lf,
                            }
                        )
                    elif actual_cols < min_cols or (max_cols is not None and actual_cols > max_cols):
                        expected_desc = (
                            f"đúng {min_cols} cột"
                            if max_cols is not None and min_cols == max_cols
                            else f">= {min_cols} cột"
                        )
                        issues.append(
                            {
                                "type": "card_grid_cols",
                                "detail": (
                                    f"Lưới #explore-grid sai số cột ở {spec.id} ({spec.width}×{spec.height}): "
                                    f"thực tế {actual_cols} cột/hàng (CSS tracks={lf['computedTracks']}, "
                                    f"card hiển thị={lf['cardCount']}), yêu cầu {expected_desc}"
                                ),
                                "layoutFluid": lf,
                            }
                        )

            # Chụp ảnh kiểm chứng nếu nằm trong danh sách mục tiêu
            if screenshot_dir is not None and (rel, spec.id) in screenshot_pairs:
                screenshot_dir.mkdir(parents=True, exist_ok=True)
                stem = Path(rel).stem
                shot_name = f"{stem}__{spec.id}_{spec.width}x{spec.height}.png"
                shot_path = screenshot_dir / shot_name
                await page.screenshot(path=str(shot_path), full_page=False)
                captured_shots.append(
                    {
                        "page": rel,
                        "screenId": spec.id,
                        "resolution": f"{spec.width}x{spec.height}",
                        "ratio": spec.ratio_label,
                        "device": spec.device,
                        "path": str(shot_path.resolve()),
                    }
                )

            screen_results[spec.id] = {
                "pass": len(issues) == 0,
                "issues": issues,
                "vpMeta": metrics["vpMeta"],
                "headerHeight": metrics["header"]["height"],
                "layoutFluid": lf,
            }

        # Gắn thêm lỗi runtime/tải tệp local nếu phát sinh trong quá trình duyệt trang
        if runtime_errors or failed_requests:
            page_level_issues = []
            for err in runtime_errors:
                page_level_issues.append({"type": "pageerror", "detail": err})
            for req_err in failed_requests:
                page_level_issues.append({"type": "requestfailed", "detail": req_err})
            for sid in screen_results:
                screen_results[sid]["issues"].extend(page_level_issues)
                screen_results[sid]["pass"] = False

        # Đưa viewport về kích thước nhỏ để giải phóng bộ nhớ khung hình lớn (8K/5K)
        await page.set_viewport_size({"width": 1280, "height": 720})
    finally:
        page.remove_listener("pageerror", on_pageerror)
        page.remove_listener("requestfailed", on_requestfailed)

    return {
        "page": rel,
        "runtimeErrors": runtime_errors,
        "failedRequests": failed_requests,
        "screens": screen_results,
        "screenshots": captured_shots,
    }


async def run_suite(args: argparse.Namespace) -> int:
    """Điều phối pool worker Playwright bất đồng bộ và xuất báo cáo tổng hợp."""
    t0 = time.perf_counter()
    pages, page_mode_label = resolve_target_pages(args)
    screens = resolve_target_screens(args)

    screenshot_dir: Path | None = Path(args.screenshots).resolve() if args.screenshots else None
    screenshot_pairs: set[tuple[str, str]] = set()
    if screenshot_dir is not None:
        active_screen_ids = {s.id for s in screens}
        active_page_rels = {rel_page_path(p) for p in pages}
        for p_rel in SCREENSHOT_PAGES:
            for sid in SCREENSHOT_SCREEN_IDS:
                if p_rel in active_page_rels and sid in active_screen_ids:
                    screenshot_pairs.add((p_rel, sid))
        # Nếu người dùng chạy --pages đơn lẻ kèm --screenshots, chụp luôn 5 màn đại diện cho trang đó
        if not screenshot_pairs:
            for p_rel in sorted(active_page_rels)[:2]:
                for sid in SCREENSHOT_SCREEN_IDS:
                    if sid in active_screen_ids:
                        screenshot_pairs.add((p_rel, sid))

    worker_count = max(1, min(args.workers, len(pages)))
    queue: asyncio.Queue[Path] = asyncio.Queue()
    for p in pages:
        queue.put_nowait(p)

    page_reports: dict[str, dict[str, Any]] = {}
    fatal_errors: list[tuple[str, str]] = []

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)

        async def worker(worker_idx: int) -> None:
            context = await browser.new_context(viewport={"width": 1280, "height": 800})
            await context.set_offline(True)
            await context.add_init_script("localStorage.setItem('wiki_role_v1','director')")
            page = await context.new_page()
            try:
                while True:
                    try:
                        file_path = queue.get_nowait()
                    except asyncio.QueueEmpty:
                        break
                    rel = rel_page_path(file_path)
                    try:
                        # Timeout hào phóng cho 50 màn hình (kể cả 4K/8K)
                        per_page_timeout = max(35, len(screens) * 2.5)
                        report = await asyncio.wait_for(
                            audit_single_page(
                                page=page,
                                file_path=file_path,
                                screens=screens,
                                screenshot_dir=screenshot_dir,
                                screenshot_pairs=screenshot_pairs,
                                skip_bucket_check=args.no_bucket_check,
                            ),
                            timeout=per_page_timeout,
                        )
                        page_reports[rel] = report
                    except Exception as ex:
                        fatal_errors.append((rel, repr(ex)[:220]))
                    finally:
                        queue.task_done()
            finally:
                await page.close()
                await context.close()

        await asyncio.gather(*(worker(i) for i in range(worker_count)))
        await browser.close()

    elapsed = time.perf_counter() - t0
    total_pairs = len(pages) * len(screens)

    # Tổng hợp kết quả theo từng màn hình S01..S50
    screen_summary: dict[str, dict[str, Any]] = {}
    detailed_failures: list[dict[str, Any]] = []
    all_screenshots: list[dict[str, str]] = []

    for rel in [rel_page_path(p) for p in pages]:
        rep = page_reports.get(rel)
        if rep:
            all_screenshots.extend(rep["screenshots"])

    total_passed_pairs = 0
    for spec in screens:
        passed_pages = 0
        failed_pages_list: list[str] = []
        sample_reason = ""
        for p in pages:
            rel = rel_page_path(p)
            rep = page_reports.get(rel)
            if not rep or spec.id not in rep["screens"]:
                failed_pages_list.append(rel)
                if not sample_reason:
                    sample_reason = "Lỗi ngoại lệ khi tải/kiểm định trang"
                continue
            sr = rep["screens"][spec.id]
            if sr["pass"]:
                passed_pages += 1
                total_passed_pairs += 1
            else:
                failed_pages_list.append(rel)
                if not sample_reason and sr["issues"]:
                    sample_reason = sr["issues"][0]["detail"]
                for iss in sr["issues"]:
                    detailed_failures.append(
                        {
                            "page": rel,
                            "screenId": spec.id,
                            "resolution": f"{spec.width}×{spec.height}",
                            "ratio": spec.ratio_label,
                            "group": spec.group_name,
                            **iss,
                        }
                    )
        screen_summary[spec.id] = {
            "id": spec.id,
            "groupId": spec.group_id,
            "groupName": spec.group_name,
            "ratio": spec.ratio_label,
            "width": spec.width,
            "height": spec.height,
            "device": spec.device,
            "passedPages": passed_pages,
            "totalPages": len(pages),
            "pass": passed_pages == len(pages) and not fatal_errors,
            "failedPages": failed_pages_list,
            "sampleReason": sample_reason,
        }

    # In báo cáo tiếng Việt theo 5 nhóm tỷ lệ
    print("=" * 102)
    print("KIỂM ĐỊNH SIÊU RESPONSIVE 50 THỂ LOẠI MÀN HÌNH — BIOSPHERE WIKI ĐBSCL")
    print("=" * 102)
    print(f"- Phạm vi trang   : {page_mode_label}")
    print(f"- Số màn hình     : {len(screens)} thể loại | Worker song song: {worker_count}")
    print(
        f"- Tổng tổ hợp     : {total_pairs:,} lượt ({total_passed_pairs:,} PASS / "
        f"{total_pairs - total_passed_pairs:,} FAIL)"
    )
    speed = total_pairs / elapsed if elapsed > 0 else 0.0
    print(f"- Thời gian chạy  : {elapsed:.2f}s ({speed:.1f} lượt/giây)")
    print("-" * 102)

    screens_passed_count = 0
    for gid, gname in GROUPS:
        group_specs = [s for s in screens if s.group_id == gid]
        if not group_specs:
            continue
        g_pass = sum(1 for s in group_specs if screen_summary[s.id]["pass"])
        print(f"\n[{gname}] — Đạt {g_pass}/{len(group_specs)} màn")
        print(f"  {'Mã':<4} {'Tỷ lệ':<11} {'Kích thước':<11} {'Thiết bị tiêu biểu':<35} {'Đạt':<8} {'Trạng thái'}")
        print("  " + "-" * 98)
        for spec in group_specs:
            sm = screen_summary[spec.id]
            if sm["pass"]:
                screens_passed_count += 1
            status = "PASS" if sm["pass"] else f"FAIL ({sm['sampleReason'][:34]})"
            res_str = f"{spec.width}×{spec.height}"
            ratio_count = f"{sm['passedPages']}/{sm['totalPages']}"
            print(
                f"  {spec.id:<4} {spec.ratio_label:<11} {res_str:<11} "
                f"{spec.device[:34]:<35} {ratio_count:<8} {status}"
            )

    # Tổng hợp số liệu Full-Width Fluid & Auto-Fill Card Grid cho 4 trang danh mục card
    fluid_summary: dict[str, dict[str, Any]] = {}
    key_fluid_ids = ("S01", "S40", "S18", "S35", "S39", "S21")
    for rel in FULL_WIDTH_CARD_PAGES:
        rep = page_reports.get(rel)
        if not rep:
            continue
        samples: dict[str, Any] = {}
        for sid in key_fluid_ids:
            sr = rep["screens"].get(sid)
            if sr and sr.get("layoutFluid"):
                lf = sr["layoutFluid"]
                samples[sid] = {
                    "contentWidth": lf["shellContentWidth"],
                    "outerWidth": lf["shellOuterWidth"],
                    "ratioPct": lf["shellRatioPct"],
                    "firstRowColumns": lf["firstRowColumns"],
                    "computedTracks": lf["computedTracks"],
                    "cardCount": lf["cardCount"],
                }
        if samples:
            fluid_summary[rel] = samples

    if fluid_summary:
        print("\n[KIỂM CHỨNG FULL-WIDTH FLUID (>=85% ở >=1920px) & AUTO-FILL CARD GRID]")
        for rel, samples in fluid_summary.items():
            wide_parts = []
            for sid in ("S18", "S35", "S39", "S21"):
                if sid in samples:
                    sp = SCREEN_BY_ID[sid]
                    s = samples[sid]
                    wide_parts.append(f"{sid}({sp.width}px)={s['contentWidth']}px[{s['ratioPct']}%]")
            wide_str = ", ".join(wide_parts) if wide_parts else "(chưa chọn màn >=1920px)"
            print(f"  - {rel:<28s} | Full-Width: {wide_str}")
            if rel == "pages/explore.html":
                col_parts = []
                for sid in ("S01", "S40", "S18", "S35", "S39", "S21"):
                    if sid in samples:
                        s = samples[sid]
                        col_parts.append(f"{sid}={s['firstRowColumns']} cột ({s['cardCount']} card)")
                if col_parts:
                    print(f"      -> #explore-grid cột/hàng : {' | '.join(col_parts)}")

    if fatal_errors:
        print("\n[LỖI NGHIÊM TRỌNG KHI TẢI TRANG]")
        for rel, err in fatal_errors:
            print(f"  - {rel}: {err}")

    if detailed_failures:
        limit = args.max_errors
        print(f"\n[CHI TIẾT LỖI & TRUY TÌM THỦ PHẠM DOM] (hiển thị {min(limit, len(detailed_failures))}/{len(detailed_failures)} mục)")
        for item in detailed_failures[:limit]:
            print(
                f"  - [{item['page']}] [{item['screenId']} {item['resolution']} ({item['ratio']})] "
                f"[{item['type']}] {item['detail']}"
            )
            culprits = item.get("culprits") or []
            for c in culprits[:3]:
                txt = f" '{c['text']}'" if c.get("text") else ""
                print(
                    f"      -> Thủ phạm: {c['selector']} "
                    f"(scrollWidth={c['scrollWidth']}px, right={c['right']}px, innerWidth={c['innerWidth']}px){txt}"
                )
        if len(detailed_failures) > limit:
            print(f"  ... còn {len(detailed_failures) - limit} lỗi khác. Dùng --json <file.json> hoặc --max-errors để xem đủ.")

    if all_screenshots:
        print(f"\n[ẢNH CHỤP KIỂM CHỨNG THỊ GIÁC — {len(all_screenshots)} tệp]")
        for shot in sorted(all_screenshots, key=lambda x: (x["page"], x["screenId"])):
            print(
                f"  - {shot['path']} | {shot['page']} @ {shot['screenId']} "
                f"{shot['ratio']} ({shot['resolution']} — {shot['device']})"
            )

    all_pass = (total_passed_pairs == total_pairs) and (not fatal_errors)
    print("\n" + "=" * 102)
    if all_pass:
        print(
            f"KẾT LUẬN: PASS 100% — {screens_passed_count}/{len(screens)} thể loại màn hình | "
            f"{total_passed_pairs:,}/{total_pairs:,} tổ hợp trang × màn hình không lỗi!"
        )
    else:
        print(
            f"KẾT LUẬN: FAIL — {screens_passed_count}/{len(screens)} màn hình PASS | "
            f"{len(detailed_failures)} vấn đề cần khắc phục ({len(fatal_errors)} lỗi tải trang)."
        )
    print("=" * 102)

    if args.json:
        json_path = Path(args.json)
        if not json_path.is_absolute():
            json_path = (ROOT / json_path).resolve()
        payload = {
            "project": "Biosphere Wiki ĐBSCL",
            "mode": page_mode_label,
            "elapsedSeconds": round(elapsed, 3),
            "totalPages": len(pages),
            "totalScreens": len(screens),
            "totalCombinations": total_pairs,
            "passedCombinations": total_passed_pairs,
            "allPass": all_pass,
            "screensPassed": screens_passed_count,
            "fatalErrors": [{"page": r, "error": e} for r, e in fatal_errors],
            "screenSummary": [screen_summary[s.id] for s in screens],
            "fullWidthSummary": fluid_summary,
            "failures": detailed_failures,
            "screenshots": all_screenshots,
        }
        atomic_write_json(json_path, payload)
        print(f"Đã xuất báo cáo JSON: {json_path}")

    return 0 if all_pass else 1


def build_parser() -> argparse.ArgumentParser:
    """Khởi tạo bộ phân tích tham số dòng lệnh."""
    parser = argparse.ArgumentParser(
        description="Kiểm định siêu responsive 50 thể loại màn hình (5 nhóm tỷ lệ) cho Biosphere Wiki ĐBSCL."
    )
    parser.add_argument(
        "--all-pages",
        action="store_true",
        help="Quét toàn bộ 149 trang nội dung trên 10 màn hình cực trị đại diện đủ 5 nhóm.",
    )
    parser.add_argument(
        "--full50",
        action="store_true",
        help="Dùng kèm --all-pages để quét toàn bộ 149 trang × đủ 50 màn hình (7.450 tổ hợp).",
    )
    parser.add_argument(
        "--pages",
        type=str,
        default="",
        help="Danh sách trang tùy chọn cách nhau bằng dấu phẩy (vd: index.html,pages/map.html).",
    )
    parser.add_argument(
        "--screens",
        type=str,
        default="",
        help="Lọc mã màn hình cụ thể cách nhau bằng dấu phẩy (vd: S01,S26,S39,S44,S50).",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=6,
        help="Số worker Chromium chạy song song (mặc định: 6).",
    )
    parser.add_argument(
        "--screenshots",
        type=str,
        default="",
        help="Thư mục lưu ảnh chụp đại diện 5 nhóm tỷ lệ (S02, S26, S39, S44, S50) của index.html và pages/map.html.",
    )
    parser.add_argument(
        "--json",
        type=str,
        default="",
        help="Đường dẫn tệp JSON xuất báo cáo chi tiết máy đọc.",
    )
    parser.add_argument(
        "--max-errors",
        type=int,
        default=50,
        help="Số dòng lỗi tối đa in trực tiếp ra terminal (mặc định: 50).",
    )
    parser.add_argument(
        "--no-bucket-check",
        action="store_true",
        help="Tạm bỏ qua kiểm tra data-vp-bucket (chỉ dùng khi chẩn đoán CSS thuần).",
    )
    return parser


def main() -> int:
    """Điểm vào chính của chương trình."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    args = build_parser().parse_args()
    return asyncio.run(run_suite(args))


if __name__ == "__main__":
    raise SystemExit(main())
