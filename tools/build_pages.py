#!/usr/bin/env python3
"""Sinh các page mới cho Biosphere Wiki ĐBSCL theo đúng khung của pages/404.html.

LƯU Ý: 5 file achievements/certificates/gratitude/collections/field-notebook do đợt P49-P80 sở hữu — builder này KHÔNG sinh lại các file đó. Quy chuẩn giữ nguyên: palette 9 màu (qua tailwind-config), viewport-fit=cover,
scripts roles.js/manifest.js/rbac-shell.js ở cuối trang, zero href="#" (trừ neo #id),
zero base64. Chạy: python tools/build_pages.py  (ghi đè idempotent)
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL = open(os.path.join(ROOT, "pages", "404.html"), encoding="utf-8").read()
PREFIX = TPL[: TPL.index("<main")]
SUFFIX = TPL[TPL.index("</main>") :]

# Footer của page mới: thêm cụm liên kết page mới vào cột cuối
EXTRA_FOOTER = (
    '<li><a href="diseases.html" class="hover:text-primary-strong">Bệnh lý &amp; phòng trừ</a></li>'
    '<li><a href="plants.html" class="hover:text-primary-strong">Cây trồng ĐBSCL</a></li>'
    '<li><a href="ecology-web.html" class="hover:text-primary-strong">Mạng liên kết sinh thái</a></li>'
    '<li><a href="stats-lab.html" class="hover:text-primary-strong">Phòng thống kê</a></li>'
    '<li><a href="media-library.html" class="hover:text-primary-strong">Thư viện ảnh mẫu vật</a></li>'
    '<li><a href="collections.html" class="hover:text-primary-strong">Bộ sưu tập của tôi</a></li>'
    '<li><a href="achievements.html" class="hover:text-primary-strong">Thành tựu &amp; huy hiệu</a></li>'
    '<li><a href="certificates.html" class="hover:text-primary-strong">Chứng nhận đóng góp</a></li>'
)
SUFFIX = SUFFIX.replace(
    '<li><a href="offline.html"', EXTRA_FOOTER + '<li><a href="offline.html"', 1
)

SHELL = "w-full max-w-[min(1440px,96vw)] mx-auto px-xl"
ICON = '<span class="material-symbols-outlined" aria-hidden="true" style="font-size:1.15em;vertical-align:-0.2em">{}</span>'


def icon(name):
    return ICON.format(name)


def hero(kicker, title, lead, actions="", side=""):
    grid = "lg:grid-cols-[1.5fr_1fr]" if side else ""
    return f"""
<section class="{SHELL} pt-2xl pb-xl">
  <div class="grid grid-cols-1 {grid} gap-xl items-end">
    <div>
      <p class="font-mono text-mono-sm text-primary-strong">{kicker}</p>
      <h1 class="mt-sm font-headline text-headline-lg text-on-surface text-balance">{title}</h1>
      <p class="mt-md max-w-[62ch] font-body text-body-lg text-on-surface-muted text-pretty">{lead}</p>
      {actions}
    </div>
    {side}
  </div>
</section>"""


def stat_row(items):
    cells = "".join(
        f'<div class="px-lg py-md"><p class="font-headline text-headline-md text-on-surface tabular-nums">{v}</p>'
        f'<p class="font-body text-label-sm text-on-surface-muted">{k}</p></div>'
        for k, v in items
    )
    return (
        '<div class="grid grid-cols-2 sm:grid-cols-4 rounded-xl border border-outline '
        f'bg-surface-card overflow-hidden divide-x divide-outline">'
        f'<div class="contents">{cells}</div></div>'
    )


def btn_primary(href, label):
    return (
        f'<a href="{href}" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded '
        f'bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">{label}</a>'
    )


def btn_ghost(href, label):
    return (
        f'<a href="{href}" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded '
        f'bg-surface-card border border-outline text-on-surface hover:border-primary font-body text-label-lg transition-colors">{label}</a>'
    )


def actions(*btns):
    return '<div class="mt-lg flex flex-wrap gap-sm">' + "".join(btns) + "</div>"


def section_head(title, desc=""):
    d = f'<p class="mt-xs max-w-[72ch] font-body text-body-md text-on-surface-muted">{desc}</p>' if desc else ""
    return (
        f'<div class="mb-lg"><h2 class="font-headline text-headline-md text-on-surface text-balance">{title}</h2>{d}</div>'
    )


def chip(text, tone="muted"):
    cls = {
        "muted": "bg-surface border-outline text-on-surface-muted",
        "green": "bg-primary-strong text-on-primary-strong border-primary-strong",
        "red": "bg-error text-on-error border-error",
        "amber": "bg-surface-card border-primary text-primary-strong",
    }[tone]
    return (
        f'<span class="inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm {cls}">{text}</span>'
    )


def taxon_card(name, latin, meta, href, art="g1", ic="eco", badge="", group=""):
    b = (
        f'<span class="absolute top-3 right-3 px-sm py-xs rounded-full bg-surface-card font-body text-label-sm text-on-surface">{badge}</span>'
        if badge
        else ""
    )
    return f"""
<article class="species-card taxon-card group bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col" data-group="{group}">
  <a href="{href}" class="block" aria-label="Xem {name}">
    <div class="art {art} relative flex items-center justify-center">{icon(ic)}{b}</div>
  </a>
  <div class="p-lg flex flex-col gap-xs flex-1">
    <h3 class="font-title text-title-lg text-on-surface"><a href="{href}" class="hover:text-primary-strong">{name}</a></h3>
    <p class="font-body text-body-md italic text-on-surface-muted">{latin}</p>
    <p class="font-body text-body-md text-on-surface-muted">{meta}</p>
    <a href="{href}" class="mt-auto pt-sm font-body text-label-lg text-primary-strong hover:underline">Xem chi tiết →</a>
  </div>
</article>"""
FILTER_JS = """
<script>
(function () {
  var btns = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-group]');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('filter-on'); });
      b.setAttribute('aria-pressed', 'true'); b.classList.add('filter-on');
      var f = b.getAttribute('data-filter');
      cards.forEach(function (c) {
        var show = f === 'all' || (' ' + c.getAttribute('data-group') + ' ').indexOf(' ' + f + ' ') > -1;
        c.hidden = !show;
      });
    });
  });
  document.querySelectorAll('[data-tab]').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('filter-on'); });
      t.setAttribute('aria-pressed', 'true'); t.classList.add('filter-on');
      var p = t.getAttribute('data-tab');
      document.querySelectorAll('[data-panel]').forEach(function (x) { x.hidden = x.getAttribute('data-panel') !== p; });
    });
  });
})();
</script>"""


def filter_bar(items, label="Lọc theo nhóm"):
    btns = "".join(
        '<button type="button" data-filter="{}" aria-pressed="{}" class="ui-press filter-btn{} '
        'px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg '
        'text-on-surface hover:border-primary transition-colors">{}</button>'.format(
            v, "true" if i == 0 else "false", " filter-on" if i == 0 else "", lab
        )
        for i, (v, lab) in enumerate(items)
    )
    return (
        f'<div class="{SHELL} pb-lg"><div class="flex flex-wrap items-center gap-sm" role="group" aria-label="{label}">'
        f"{btns}</div></div>"
    )


def page_diseases():
    data = [
        ("Đạo ôn", "Pyricularia oryzae", "Nấm · Lá, cổ bông lúa · Vụ Đông Xuân nặng nhất", "g1", "grass", "lúa", "species.html?id=dao-on"),
        ("Bạc lá vi khuẩn", "Xanthomonas oryzae pv. oryzae", "Vi khuẩn · Lá lúa · Lây qua nước tưới, gió mưa", "g2", "coronavirus", "lúa", "species.html?id=bac-la-vi-khuan"),
        ("Khô vằn", "Rhizoctonia solani", "Nấm · Bẹ lá sát mặt nước · Ruộng cấy dày", "g3", "waves", "lúa", "species.html?id=kho-van"),
        ("Than vàng", "Ustilaginoidea virens", "Nấm · Hạt lép xanh vàng · Mùa mưa ẩm cao", "g4", "grain", "lúa", "species.html?id=than-vang"),
        ("Lép vàng vi khuẩn", "Burkholderia glumae", "Vi khuẩn · Hạt lúa chín sớm, lép vàng · Hè Thu", "g2", "science", "lúa", "diseases.html"),
        ("Thán thư xoài", "Colletotrichum gloeosporioides", "Nấm · Lá non, trái xoài · Mùa mưa, Hè Thu", "g1", "eco", "cantrai", "diseases.html"),
        ("Loét cam quýt", "Xanthomonas citri subsp. citri", "Vi khuẩn · Lá, trái quýt · Nặng mùa mưa", "g3", "citrus", "cantrai", "diseases.html"),
    ]
    cards = "".join(taxon_card(n, la, m, h, art=a, ic=i, group=g) for n, la, m, a, i, g, h in data)
    tabs = [
        ("canhtac", "Canh tác", "Luân canh lúa với cây họ đậu, gieo cấy thưa, bón cân đối đạm — nền tảng IPM, ưu tiên 1."),
        ("sinhhoc", "Sinh học", "Giống kháng bệnh, nấm đối kháng Trichoderma, vi sinh vật có lợi trong đất và nước."),
        ("vatly", "Vật lý", "Vệ sinh đồng ruộng, thu gom tàn dư bệnh, bẫy đèn theo dõi vector, phơi đất ải."),
        ("hoahoc", "Hóa học", "Thuốc bảo vệ thực vật đúng ngưỡng phòng trừ cuối cùng, tuân thủ thời gian cách ly."),
    ]
    tab_btns = "".join(
        f'<button type="button" data-tab="{v}" aria-pressed="{"true" if i == 0 else "false"}" '
        f'class="ui-press px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body '
        f'text-label-lg {"filter-on" if i == 0 else ""}">{lab}</button>'
        for i, (v, lab, _) in enumerate(tabs)
    )
    panels = "".join(
        f'<div data-panel="{v}"{" hidden" if i else ""} class="rounded-xl border border-outline bg-surface-card p-lg">'
        f'<h3 class="font-title text-title-lg text-on-surface">{lab}</h3><p class="mt-sm font-body text-body-md text-on-surface-muted">{d}</p></div>'
        for i, (v, lab, d) in enumerate(tabs)
    )
    return f"""
<main id="main-diseases" class="pb-3xl">
{hero("FR-20 · FR-21 · FR-23 — BỆNH LÝ CÂY TRỒNG", "Bệnh lý &amp; biện pháp phòng trừ",
      "Bệnh trên lúa và cây ăn trái ĐBSCL: tác nhân, bộ phận bị hại, côn trùng truyền bệnh và biện pháp phòng trừ theo hướng IPM. Mọi bệnh dưới đây đều gắn nguồn tài liệu đã duyệt.",
      actions(btn_primary("explore.html", "Tra cứu trên bản đồ"), btn_ghost("plants.html", "Cây trồng liên quan")))}
{filter_bar([("all", "Tất cả"), ("lua", "Trên lúa"), ("cantrai", "Cây ăn trái")])}
<section class="{SHELL}"><div class="grid grid-auto-fit gap-lg">{cards}</div></section>
<section class="{SHELL} mt-3xl">
  {section_head("Phòng trừ theo nguyên tắc IPM", "Thứ tự ưu tiên từ canh tác đến hóa học. Hóa học chỉ là bước cuối, khi ngưỡng phòng trừ bị vượt quá.")}
  <div class="flex flex-wrap gap-sm mb-lg" role="group" aria-label="Nhóm biện pháp">{tab_btns}</div>
  {panels}
  <p class="mt-lg font-body text-body-md text-on-surface-muted">Chuỗi tra cứu đầy đủ: <strong class="text-on-surface">bệnh → cây mắc bệnh → côn trùng truyền bệnh → biện pháp</strong>. Xem mạng quan hệ tại <a class="text-primary-strong underline" href="ecology-web.html">Mạng liên kết sinh thái</a>.</p>
</section>
{FILTER_JS}
</main>"""
def page_plants():
    data = [
        ("Lúa mùa nổi", "Oryza sativa", "Cây lúa · Đồng lũ sâu · An Giang (gồm Kiên Giang cũ)", "g1", "grass", "lua", "species.html?id=lua-mua-noi"),
        ("Sen hồng", "Nelumbo nucifera", "Cây thủy sinh · Ao đầm, đồng trũng · Đồng Tháp", "g2", "water_lily", "thuy", "species.html?id=sen-hong"),
        ("Xoài cát Hòa Lộc", "Mangifera indica", "Cây ăn trái · Vườn Tiền Giang cũ · Nay thuộc Đồng Tháp", "g3", "nutrition", "cantrai", "plants.html"),
        ("Quýt hồng", "Citrus reticulata", "Cây ăn trái · Cù lao Vĩnh Long · Quanh năm", "g4", "citrus", "cantrai", "plants.html"),
        ("Sầu riêng Ri6", "Durio zibethinus", "Cây ăn trái · Đất vườn phù sa · Đồng Tháp", "g1", "park", "cantrai", "plants.html"),
        ("Tràm", "Melaleuca cajuputi", "Cây rừng ngập nước · Đất phèn · Tứ giác Long Xuyên", "g2", "forest", "ngap", "species.html?id=tram"),
        ("Đước đôi", "Rhizophora apiculata", "Cây ngập mặn · Chắn sóng ven biển · Cà Mau", "g3", "waves", "ngap", "species.html?id=duoc-doi"),
        ("Mắm trắng", "Avicennia alba", "Cây ngập mặn tiên phong · Bạc Liêu cũ, nay thuộc Cà Mau", "g4", "anchor", "ngap", "plants.html"),
        ("Dừa nước", "Nypa fruticans", "Cây nước lợ · Bờ sông, kênh rạch · Sóc Trăng cũ", "g2", "water", "thuy", "species.html?id=dua-nuoc"),
        ("Lục bình", "Eichhornia crassipes", "Thủy sinh xâm lấn · Kênh rạch · Cần kiểm soát sinh khối", "g3", "warning", "thuy", "species.html?id=luc-binh"),
    ]
    cards = "".join(taxon_card(n, la, m, h, art=a, ic=i, group=g) for n, la, m, a, i, g, h in data)
    rows = [
        ("Lúa", "Rầy nâu, sâu cuốn lá, sâu đục thân", "Ong ký sinh trứng rầy, nhện sói, chuồn chuồn kim", "explore.html"),
        ("Xoài", "Bọ trĩ, rệp sáp", "Kiến vàng, bọ rùa", "ecology-web.html"),
        ("Quýt", "Bọ phấn trắng, sâu vẽ bùa", "Ong ký sinh, nhện", "ecology-web.html"),
        ("Đước & mắm", "Sâu ăn lá ngập mặn", "Chim nước, cua đi biển", "habitat.html"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{a}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{b}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td>'
        f'<td class="py-md"><a class="text-primary-strong underline" href="{h}">Xem chuỗi</a></td></tr>'
        for a, b, c, h in rows
    )
    return f"""
<main id="main-plants" class="pb-3xl">
{hero("FR-16 · FR-17 · FR-18 · FR-19 — THỰC VẬT ĐBSCL", "Cây trồng &amp; thực vật",
      "Cây là đầu mối của mọi chuỗi sinh thái trong kho: từ cây ta lần ra sâu hại, rồi tới thiên địch của chúng. Tên tỉnh theo 5 đơn vị hiện hành (NQ 202/2025), tên cũ giữ trong ngoặc để tra ngược.",
      actions(btn_primary("ecology-web.html", "Mở mạng liên kết"), btn_ghost("diseases.html", "Bệnh trên cây")))}
{filter_bar([("all", "Tất cả"), ("lua", "Cây lúa"), ("cantrai", "Cây ăn trái"), ("ngap", "Ngập mặn & phèn"), ("thuy", "Thủy sinh")])}
<section class="{SHELL}"><div class="grid grid-auto-fit gap-lg">{cards}</div></section>
<section class="{SHELL} mt-3xl">
  {section_head("Chuỗi cây → sâu hại → thiên địch", "Chọn một cây để thấy ngay hai mắt xích kế tiếp — đúng logic tra cứu FR-19.")}
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[640px]"><caption class="sr-only">Cây trồng, sâu hại chính và thiên địch tương ứng</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Cây</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Sâu hại thường gặp</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Thiên địch</th><th class="py-md font-body text-label-lg text-on-surface">Tra cứu</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
</section>
{FILTER_JS}
</main>"""


def page_ecology():
    links = [
        ("Lúa mùa nổi", "Rầy nâu", "Ký chủ chính", "gâyhại"),
        ("Lúa mùa nổi", "Sâu cuốn lá nhỏ", "Ký chủ chính", "gâyhại"),
        ("Rầy nâu", "Ong ký sinh trứng rầy", "Ký sinh trứng", "thiênđịch"),
        ("Rầy nâu", "Nhện sói", "Ăn thịt", "thiênđịch"),
        ("Lúa mùa nổi", "Chuồn chuồn kim", "Vòng đời dưới nước ruộng", "thiênđịch"),
        ("Xoài cát Hòa Lộc", "Ong mật nội", "Thụ phấn hoa", "thụphấn"),
        ("Quýt hồng", "Ong mật nội", "Thụ phấn hoa", "thụphấn"),
        ("Sen hồng", "Bướm vàng", "Đẻ trứng, thụ phấn phụ", "thụphấn"),
        ("Tràm", "Ong mật nội", "Thụ phấn mùa hoa tràm", "thụphấn"),
        ("Đước đôi", "Cua đỏ đi biển", "Vòng đời ngập mặn", "khác"),
    ]
    trs = "".join(
        f'<tr class="eco-row border-b border-outline" data-rel="{t}"><td class="py-md pr-md font-body text-label-lg text-on-surface">{a}</td>'
        f'<td class="py-md pr-md text-center font-body text-on-surface-muted" aria-hidden="true">— {r} →</td>'
        f'<td class="py-md pr-md font-body text-label-lg text-on-surface">{b}</td>'
        f'<td class="py-md">{chip(t, "green" if t == "thiênđịch" else "amber" if t == "thụphấn" else "red" if t == "gâyhại" else "muted")}</td></tr>'
        for a, b, r, t in links
    )
    return f"""
<main id="main-ecology" class="pb-3xl">
{hero("FR-13 · FR-14 — MẠNG LIÊN KẾT SINH THÁI", "Mạng liên kết sinh thái",
      "Mỗi loài đứng ở nút giao của nhiều quan hệ: cây ký chủ, sâu hại, thiên địch, thụ phấn. Chọn một nhóm quan hệ để lọc toàn bộ liên kết — dữ liệu đối chiếu từ GloBI và quan sát đã duyệt.",
      actions(btn_primary("plants.html", "Cây trồng"), btn_ghost("taxonomy.html", "Cây phân loại")))}
<section class="{SHELL}">
  <div class="rounded-xl border border-outline bg-surface-card p-lg overflow-x-auto">
    <svg viewBox="0 0 900 360" role="img" aria-label="Sơ đồ mạng: lúa ở trung tâm nối với rầy nâu, sâu cuốn lá, ong ký sinh, nhện sói; sen và tràm nối với ong mật" class="w-full min-w-[620px]">
      <rect x="370" y="140" width="160" height="64" rx="12" fill="#0D6847"></rect>
      <text x="450" y="168" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="600">Lúa mùa nổi</text>
      <text x="450" y="190" text-anchor="middle" fill="#FFFFFF" font-size="12">Oryza sativa</text>
      <g stroke="#52A882" stroke-width="2" fill="none">
        <path d="M370 160 L190 90"/><path d="M370 185 L190 200"/><path d="M530 155 L720 80"/>
        <path d="M530 180 L720 170"/><path d="M530 200 L700 280"/>
      </g>
      <g font-size="15" fill="#161B19" font-weight="600">
        <circle cx="150" cy="85" r="8" fill="#C94040"/><text x="60" y="68">Rầy nâu</text>
        <circle cx="150" cy="200" r="8" fill="#C94040"/><text x="45" y="228">Sâu cuốn lá nhỏ</text>
        <circle cx="760" cy="78" r="8" fill="#188058"/><text x="715" y="60">Ong ký sinh trứng</text>
        <circle cx="760" cy="170" r="8" fill="#188058"/><text x="735" y="152">Nhện sói</text>
        <circle cx="740" cy="282" r="8" fill="#52A882"/><text x="705" y="308">Ong mật nội</text>
      </g>
      <g stroke="#E5DFD2" stroke-width="1.5" fill="none" stroke-dasharray="5 4">
        <path d="M158 92 C300 40, 560 30, 748 68"/><path d="M158 208 C320 260, 540 300, 728 288"/>
      </g>
    </svg>
    <p class="mt-md font-body text-label-sm text-on-surface-muted">Đỏ: gây hại · Xanh đậm: thiên địch · Xanh nhạt: thụ phấn. Nét đứt: quan hệ gián tiếp qua chuỗi thức ăn.</p>
  </div>
</section>
<section class="{SHELL} mt-3xl">
  {section_head("Bảng tương tác hai chiều", "Tra được cả hai hướng: từ cây tìm sâu hại, từ thiên địch tìm loài nó kiểm soát.")}
  <div class="flex flex-wrap gap-sm mb-lg" role="group" aria-label="Lọc nhóm quan hệ">
    <button type="button" data-filter="all" aria-pressed="true" class="ui-press filter-btn filter-on px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg">Tất cả</button>
    <button type="button" data-filter="gâyhại" aria-pressed="false" class="ui-press filter-btn px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg">Gây hại</button>
    <button type="button" data-filter="thiênđịch" aria-pressed="false" class="ui-press filter-btn px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg">Thiên địch</button>
    <button type="button" data-filter="thụphấn" aria-pressed="false" class="ui-press filter-btn px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg">Thụ phấn</button>
  </div>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[680px]"><caption class="sr-only">Danh sách tương tác sinh thái</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Loài A</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Quan hệ</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Loài B</th><th class="py-md font-body text-label-lg text-on-surface">Nhóm</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
</section>
<script>(function(){{var bs=document.querySelectorAll('[data-filter]');bs.forEach(function(b){{b.addEventListener('click',function(){{bs.forEach(function(x){{x.setAttribute('aria-pressed','false');x.classList.remove('filter-on');}});b.setAttribute('aria-pressed','true');b.classList.add('filter-on');var f=b.getAttribute('data-filter');document.querySelectorAll('.eco-row').forEach(function(r){{r.style.display=(f==='all'||r.getAttribute('data-rel')===f)?'':'none';}});}});}});}})();</script>
</main>"""
def page_media():
    items = [
        ("Rầy nâu trưởng thành trên bẹ lúa", "g1", "bug_report", "Ruộng lúa · An Giang", "insect", "species.html?id=ray-nau"),
        ("Sâu cuốn lá ôm lá lúa", "g2", "pest_control", "Ruộng lúa · Đồng Tháp", "insect", "species.html?id=sau-cuon-la"),
        ("Nhện sói săn mồi ban đêm", "g3", "nightlight", "Bờ ruộng · Vĩnh Long", "predator", "species.html?id=nhen-soi"),
        ("Hoa sen hồng lúc nở", "g4", "water_lily", "Đầm sen · Đồng Tháp", "plant", "species.html?id=sen-hong"),
        ("Rừng tràm U Minh mùa khô", "g1", "forest", "Đất phèn · An Giang", "plant", "species.html?id=tram"),
        ("Rễ đước đôi bám bùn mặn", "g2", "anchor", "Ngập mặn · Cà Mau", "plant", "species.html?id=duoc-doi"),
        ("Chuồn chuồn kim đậu trên sen", "g3", "flutter_dash", "Ao hồ · TP. Cần Thơ", "predator", "species.html?id=chuon-chuon-kim"),
        ("Lúa mùa nổi mùa nước nổi", "g4", "grass", "Đồng lũ · An Giang", "plant", "species.html?id=lua-mua-noi"),
        ("Ổ trứng rầy nâu trên bẹ", "g2", "egg", "Cận cảnh · Vụ Đông Xuân", "insect", "species.html?id=ray-nau"),
        ("Bọ rùa ăn rệp trên lá", "g1", "bug_report", "Vườn cây · Vĩnh Long", "predator", "species.html?id=bo-rua"),
        ("Dừa nước ven kênh nước lợ", "g3", "water", "Kênh rạch · Cà Mau", "plant", "species.html?id=dua-nuoc"),
        ("Thán thư trên lá xoài non", "g4", "coronavirus", "Vườn xoài · Đồng Tháp", "disease", "diseases.html"),
    ]
    cards = []
    for i, (t, art, ic, meta, grp, href) in enumerate(items):
        tall = "h-56" if i % 3 == 0 else "h-40" if i % 3 == 1 else "h-48"
        cards.append(f"""
<figure class="media-item break-inside-avoid mb-lg bg-surface-card border border-outline rounded-xl overflow-hidden" data-group="{grp}">
  <a href="{href}" class="block"><div class="art {art} {tall} w-full flex items-center justify-center" style="border-radius:0">{icon(ic)}</div></a>
  <figcaption class="p-md"><p class="font-body text-label-lg text-on-surface">{t}</p>
  <p class="font-body text-label-sm text-on-surface-muted">{meta} · Đã duyệt</p></figcaption>
</figure>""")
    return f"""
<main id="main-media" class="pb-3xl">
{hero("FR-29 · FR-30 · FR-31 — THƯ VIỆN ẢNH", "Thư viện ảnh mẫu vật",
      "Ảnh thật đã duyệt tách bạch với ảnh huấn luyện mô hình nhận diện. Mỗi ảnh gắn loài, địa điểm và người chụp — ảnh nhạy cảm được làm mờ tọa độ theo chính sách bảo tồn.",
      actions(btn_primary("identify.html", "Nhận diện bằng ảnh"), btn_ghost("herbarium.html", "Tiêu bản herbarium")))}
{filter_bar([("all", "Tất cả"), ("insect", "Sâu hại"), ("predator", "Thiên địch"), ("plant", "Thực vật"), ("disease", "Bệnh")], "Lọc theo nhóm ảnh")}
<section class="{SHELL}"><div class="columns-1 sm:columns-2 lg:columns-3 gap-lg">{''.join(cards)}</div>
<p class="mt-lg font-body text-body-md text-on-surface-muted">Ảnh của bạn được chọn làm ảnh đại diện? Gửi quan sát mới qua <a class="text-primary-strong underline" href="contribute.html">trang đóng góp</a>; ảnh vào kho công khai sau khi qua kiểm tra ảnh 5 mục.</p></section>
{FILTER_JS}
</main>"""


def page_stats():
    bars = [("Đông Xuân", 86), ("Hè Thu", 64), ("Thu Đông", 41), ("Mùa nước nổi", 58)]
    bar_html = "".join(
        f'<div class="flex flex-col items-center gap-sm"><div class="w-full flex items-end justify-center" style="height:180px">'
        f'<div class="w-14 rounded-t bg-primary" style="height:{v * 1.9:.0f}px" role="img" aria-label="{k}: {v} phần trăm ghi nhận"></div></div>'
        f'<span class="font-body text-label-sm text-on-surface-muted text-center">{k} · {v}%</span></div>'
        for k, v in bars
    )
    pts = ""
    raw = [(60, 150), (110, 190), (150, 120), (210, 210), (260, 160), (320, 230), (380, 140), (440, 200), (500, 170), (560, 240), (620, 150), (680, 190)]
    for x, y in raw:
        pts += f'<circle cx="{x}" cy="{y}" r="6" fill="#188058" fill-opacity="0.75"></circle>'
    panels = f"""
<div data-panel="mota" class="grid grid-cols-2 md:grid-cols-4 gap-lg items-end rounded-xl border border-outline bg-surface-card p-lg">{bar_html}</div>
<div data-panel="tuongquan" hidden class="rounded-xl border border-outline bg-surface-card p-lg">
  <svg viewBox="0 0 760 280" class="w-full min-w-[560px]" role="img" aria-label="Đám mây điểm: mẫu ruộng có nhiều nhện sói thường ít rầy nâu hơn">
    <line x1="40" y1="250" x2="730" y2="250" stroke="#E5DFD2" stroke-width="2"></line>
    <line x1="40" y1="250" x2="40" y2="20" stroke="#E5DFD2" stroke-width="2"></line>
    <line x1="60" y1="120" x2="700" y2="225" stroke="#C94040" stroke-width="2" stroke-dasharray="7 5"></line>
    {pts}
    <text x="380" y="272" text-anchor="middle" font-size="14" fill="#5A635E">Số nhện sói đếm được trên ruộng →</text>
    <text x="18" y="140" font-size="14" fill="#5A635E" transform="rotate(-90 18 140)" text-anchor="middle">Số rầy nâu →</text>
  </svg>
  <p class="mt-md font-body text-body-md text-on-surface-muted">Đường đứt đỏ là đường hồi quy tuyến tính — xu hướng giảm. Hệ số tương quan Pearson r = −0,62 (mẫu n = 214 ruộng, p &lt; 0,01). Tương quan không khẳng định nhân quả; ruộng nhiều thiên địch thường cũng ít phun thuốc.</p>
</div>
<div data-panel="quanhe" hidden class="rounded-xl border border-outline bg-surface-card p-lg">
  <div class="grid grid-auto-fit gap-md">
    {chip("Lúa ↔ Rầy nâu · 2.480 ghi nhận")}{chip("Rầy nâu ↔ Ong ký sinh · 540 ghi nhận")}{chip("Sen ↔ Bướm vàng · 310 ghi nhận")}{chip("Tràm ↔ Ong mật · 455 ghi nhận")}{chip("Xoài ↔ Bọ trĩ · 228 ghi nhận")}{chip("Đước ↔ Cua đi biển · 190 ghi nhận")}
  </div>
  <p class="mt-md font-body text-body-md text-on-surface-muted">Độ dày liên kết tỉ lệ số lần quan sát cùng xuất hiện. Chi tiết mạng đầy đủ ở <a class="text-primary-strong underline" href="ecology-web.html">Mạng liên kết sinh thái</a>.</p>
</div>"""
    tabs = [("mota", "Thống kê mô tả · S-01"), ("tuongquan", "Tương quan & đám mây điểm · S-03/S-04"), ("quanhe", "Thống kê quan hệ · S-02")]
    tab_btns = "".join(
        f'<button type="button" data-tab="{v}" aria-pressed="{"true" if i == 0 else "false"}" class="ui-press px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg {"filter-on" if i == 0 else ""}">{lab}</button>'
        for i, (v, lab) in enumerate(tabs)
    )
    return f"""
<main id="main-stats" class="pb-3xl">
{hero("S-01 · S-02 · S-03 · S-04 — PHÒNG THỐNG KÊ", "Thống kê sinh học trực quan",
      "Số liệu tự kể câu chuyện của nó qua biểu đồ: mùa nào loài nào nhiều, thiên địch và sâu hại liên hệ ra sao. Mọi biểu đồ đều ghi rõ cỡ mẫu — mẫu nhỏ được cảnh báo, không suy diễn quá tay.",
      actions(btn_primary("mining.html", "Khai phá dữ liệu"), btn_ghost("portal.html", "Bảng điều khiển")))}
<section class="{SHELL}">
  <div class="flex flex-wrap gap-sm mb-lg" role="group" aria-label="Nhóm thống kê">{tab_btns}</div>
  {panels}
  <div class="mt-xl grid grid-cols-1 sm:grid-cols-3 gap-lg">
    <div class="rounded-xl border border-outline bg-surface-card p-lg"><p class="font-headline text-headline-md text-on-surface tabular-nums">18</p><p class="font-body text-label-sm text-on-surface-muted">Loài có hồ sơ trong demo (fixture)</p></div>
    <div class="rounded-xl border border-outline bg-surface-card p-lg"><p class="font-headline text-headline-md text-on-surface tabular-nums">23.940</p><p class="font-body text-label-sm text-on-surface-muted">Tổng ghi nhận quan sát đã duyệt</p></div>
    <div class="rounded-xl border border-outline bg-surface-card p-lg"><p class="font-headline text-headline-md text-on-surface tabular-nums">5</p><p class="font-body text-label-sm text-on-surface-muted">Đơn vị ĐBSCL theo NQ 202/2025 (BR-18)</p></div>
  </div>
</section>
{FILTER_JS}
</main>"""
def page_glossary():
    terms = [
        ("BR-02", "Nội dung chỉ hiển thị sau khi đã duyệt", "Khách và người tra cứu chỉ thấy nội dung Đã duyệt; Nháp và Chờ duyệt không xuất hiện và không được trả qua API.", "quytrinh"),
        ("BR-06 · 4 mắt", "Người duyệt phải khác người nhập", "Một nội dung cần hai người khác nhau: người nhập và người duyệt chuyên môn. Admin cũng không tự duyệt bài của mình.", "quytrinh"),
        ("Darwin Core", "Chuẩn xuất bản ca ghi nhận", "Bộ thuật ngữ chuẩn (eventDate, decimalLatitude…) để kho dữ liệu trao đổi với GBIF quốc tế.", "dulieus"),
        ("EAV", "Đặc trưng linh hoạt theo nhóm", "Mô hình lưu đặc trưng hình thái dạng thuộc tính–giá trị, thêm đặc trưng mới không phải đổi cấu trúc bảng.", "phanloai"),
        ("Giống kháng bệnh", "Chống chịu tự nhiên của cây", "Cây lai tạo mang gen chống một tác nhân bệnh cụ thể; biện pháp IPM ưu tiên trước thuốc hóa học.", "bệnh"),
        ("IPM", "Quản lý dịch hại tổng hợp", "Thứ tự phòng trừ: canh tác → sinh học → vật lý → hóa học. Hóa học là bước cuối theo ngưỡng phòng trừ.", "bệnh"),
        ("Ký chủ", "Cây mà côn trùng sống nhờ", "Loài cây cung cấp thức ăn và nơi ở cho sâu hại hoặc thiên địch; một sâu hại có thể có nhiều cây ký chủ.", "sinhthai"),
        ("Mô hình EAV", "Xem EAV ở trên", "Nhện sói có 8 chân, nhiều côn trùng 6 chân và 2 râu — cùng một mô hình lưu được cả hai.", "phanloai"),
        ("Synonym", "Tên đồng nghĩa của loài", "Tên khoa học cũ hoặc tên thường gọi khác cùng chỉ một loài; tra cứu theo synonym vẫn ra đúng hồ sơ.", "phanloai"),
        ("Thiên địch", "Kẻ thù tự nhiên của sâu hại", "Loài ăn thịt hoặc ký sinh giúp khống chế quần thể sâu hại — ví dụ ong ký sinh trứng rầy nâu.", "sinhthai"),
        ("Vector", "Côn trùng truyền bệnh", "Loài côn trùng mang mầm bệnh từ cây này sang cây khác, nối kho côn trùng với kho bệnh lý.", "bệnh"),
        ("WGS84", "Hệ tọa độ bản đồ hiện hành", "Chuẩn GPS toàn cầu; tọa độ loài Sách Đỏ được làm mờ lưới 5×5 km khi hiển thị công khai.", "dulieus"),
    ]
    def slug(code):
        return re.sub(r"[^a-z0-9]+", "-", code.lower()).strip("-")

    cards = "".join(
        f'<article id="term-{slug(code)}" class="term-card rounded-xl border border-outline bg-surface-card p-lg" data-term="{(mt + " " + df).lower()}">'
        f'<p class="font-mono text-mono-sm text-primary-strong">{code}</p>'
        f'<h3 class="mt-xs font-title text-title-md text-on-surface">{mt}</h3>'
        f'<p class="mt-xs font-body text-body-md text-on-surface-muted">{df}</p></article>'
        for code, mt, df, _g in terms
    )
    anchors = "".join(f'<a href="#term-{slug(code)}" class="ui-press px-md py-xs min-h-11 inline-flex items-center rounded-full border border-outline bg-surface-card font-body text-label-lg hover:border-primary">{code}</a>' for code, *_ in terms[:6])
    return f"""
<main id="main-glossary" class="pb-3xl">
{hero("HELP/GLOSSARY — THUẬT NGỮ", "Thuật ngữ sinh học &amp; quy trình",
      "Mọi chữ tắt trên hệ thống — BR-02, IPM, Darwin Core — đều có nghĩa rõ ràng ở đây. Gõ chữ để tìm trong vài giây, không cần cuộn trang.",
      actions(btn_primary("guide.html", "Đọc hướng dẫn"), btn_ghost("learn.html", "Bài học")))}
<section class="{SHELL}">
  <label class="block max-w-[560px]"><span class="font-body text-label-lg text-on-surface">Tìm thuật ngữ</span>
    <input id="gloss-search" type="search" placeholder="Ví dụ: ký chủ, synonym, IPM…" autocomplete="off"
      class="mt-xs w-full min-h-11 rounded bg-surface-card border border-outline px-md font-body text-body-md text-on-surface placeholder:text-on-surface-muted"></label>
  <p id="gloss-count" class="mt-sm font-body text-label-sm text-on-surface-muted" role="status"></p>
  <div class="mt-lg flex flex-wrap gap-sm" aria-label="Thuật ngữ thường gặp">{anchors}</div>
  <div id="gloss-grid" class="mt-xl grid grid-auto-fit gap-lg">{cards}</div>
  <p id="gloss-empty" hidden class="mt-lg font-body text-body-md text-on-surface-muted">Chưa thấy thuật ngữ khớp. Thử từ ngắn hơn, ví dụ “IPM” hoặc “vector”.</p>
</section>
<script>(function(){{var inp=document.getElementById('gloss-search'),cards=document.querySelectorAll('.term-card'),cnt=document.getElementById('gloss-count'),emp=document.getElementById('gloss-empty');function run(){{var q=(inp.value||'').trim().toLowerCase(),n=0;cards.forEach(function(c){{var ok=!q||c.textContent.toLowerCase().indexOf(q)>-1||c.getAttribute('data-term').indexOf(q)>-1;c.hidden=!ok;if(ok)n++;}});cnt.textContent=q?('Tìm thấy '+n+' thuật ngữ cho “'+inp.value.trim()+'”'):('Tổng '+n+' thuật ngữ');emp.hidden=n>0;}}inp.addEventListener('input',run);run();}})();</script>
</main>"""


def page_guide():
    blocks = [
        ("Tra cứu một loài trong 30 giây", "Vào Khám phá, gõ tên Việt hoặc tên khoa học. Lọc thêm theo nhóm chức năng, sinh cảnh, mùa vụ hoặc tỉnh. Bấm card để mở hồ sơ 360 — nơi có thiên địch, cây ký chủ và tài liệu nguồn. Tiêu chí: chỉ nội dung đã duyệt mới hiện với khách (BR-02)."),
        ("Chụp ảnh sao cho nhận diện đúng", "Chụp cận cảnh vật chủ kèm một ảnh toàn cảnh; giữ đủ sáng, tránh rung; chụp cả mặt trên và mặt dưới lá khi nghi bệnh. Ảnh thiếu nét sẽ được gợi ý chụp lại thay vì đoán loài. Mẹo chi tiết ở trang Nhận diện."),
        ("Gửi một quan sát thực địa", "Đăng nhập tài khoản thành viên, mở Đóng góp, chọn loài (hoặc để AI gợi ý), điền địa điểm GPS và tải ảnh. Bài vào hàng đợi Nháp của bạn; bấm Gửi duyệt khi chắc chắn. Không gửi tọa độ chính xác của loài Sách Đỏ lên nơi công khai."),
        ("Quy trình duyệt 4 mắt", "Người nhập không bao giờ tự duyệt bài của mình (BR-06). Chuyên gia khác kiểm tra khoa học, ghi lý do duyệt hoặc từ chối kèm yêu cầu sửa. Mọi quyết định đều ghi AuditLog và thông báo về trang Thông báo của người gửi."),
        ("Tải dữ liệu cho nghiên cứu", "Trang Dữ liệu mở xuất Darwin Core theo gói đã duyệt. Chỉ tải được ảnh và bản ghi đã duyệt (BR-17); dataset huấn luyện tách riêng với thư viện ảnh tra cứu để không nhiễm mẫu kiểm định."),
        ("Thiết bị Jetson ở trạm", "Trạm cảm biến gọi API theo khóa riêng chỉ-đọc metadata (BR-05). Nhận diện tại trạm đồng bộ danh sách label theo phiên bản mô hình; khi mất mạng dùng snapshot cache offline."),
    ]
    items = "".join(
        f'<details class="rounded-xl border border-outline bg-surface-card px-lg py-md">'
        f'<summary class="cursor-pointer font-title text-title-lg text-on-surface min-h-11 flex items-center">{t}</summary>'
        f'<p class="mt-sm font-body text-body-md text-on-surface-muted max-w-[72ch]">{d}</p></details>'
        for t, d in blocks
    )
    return f"""
<main id="main-guide" class="pb-3xl">
{hero("HELP/USERGUIDE — HƯỚNG DẪN", "Hướng dẫn sử dụng kho tri thức",
      "Sáu việc thường làm nhất, mỗi việc một mục ngắn. Đọc một lần là dùng được cả trang tra cứu, đóng góp và duyệt bài.",
      actions(btn_primary("explore.html", "Bắt đầu tra cứu"), btn_ghost("glossary.html", "Thuật ngữ")))}
<section class="{SHELL}"><div class="flex flex-col gap-md max-w-[860px]">{items}</div>
<p class="mt-xl font-body text-body-md text-on-surface-muted">Vẫn vướng? Gửi góp ý qua <a class="text-primary-strong underline" href="contribute.html">trang đóng góp</a> — đội kiểm duyệt phản hồi trong hàng đợi góp ý.</p></section>
</main>"""
def page_achievements():
    badges = [
        ("Quan sát đầu tiên", "Gửi 1 quan sát được duyệt", True, "eco"),
        ("Mắt tinh 10", "10 quan sát được duyệt", True, "visibility"),
        ("Người bạn của lúa", "Tra cứu 50 loài khác nhau", True, "grass"),
        ("Thợ săn ảnh nét", "5 ảnh đạt checklist ảnh", False, "photo_camera"),
        ("Chuyên gia vùng lũ", "Quan sát ở 3 đơn vị ĐBSCL", False, "waves"),
        ("Ngọn đuốc BioBlitz", "Tham gia 1 sự kiện BioBlitz", True, "event"),
        ("Hồ sơ vàng", "100 quan sát được duyệt", False, "workspace_premium"),
        ("Người gác kho", "Được ghi nhận bởi kiểm duyệt viên", False, "verified_user"),
    ]
    cards = "".join(
        f'<article class="rounded-xl border {"border-primary" if got else "border-outline"} bg-surface-card p-lg {"opacity-80" if not got else ""}">'
        f'<div class="art {"g1" if got else "g4"} h-24 flex items-center justify-center" style="border-radius:10px">{icon(ic)}</div>'
        f'<h3 class="mt-md font-title text-title-md text-on-surface">{n}</h3>'
        f'<p class="font-body text-label-sm text-on-surface-muted">{d}</p>'
        f'<p class="mt-sm">{chip("Đã đạt" if got else "Chưa đạt", "green" if got else "muted")}</p></article>'
        for n, d, got, ic in badges
    )
    leaders = [
        ("Nguyễn Minh Khoa", "Trạm Cần Thơ – Hậu Giang", 128, "Hồ sơ vàng"),
        ("Trần Thị Bé Ba", "Vườn xoài Đồng Tháp", 96, "Mắt tinh 10"),
        ("Lê Văn Tám", "Rừng tràm An Giang", 87, "Chuyên gia vùng lũ"),
        ("Phạm Hồng Nhung", "Ngập mặn Cà Mau", 64, "Ngọn đuốc BioBlitz"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-mono text-mono-md text-primary-strong tabular-nums">{i+1}</td>'
        f'<td class="py-md pr-md font-body text-label-lg text-on-surface">{n}</td><td class="py-md pr-md font-body text-body-md text-on-surface-muted">{s}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface tabular-nums">{p} quan sát</td><td class="py-md">{chip(h, "amber")}</td></tr>'
        for i, (n, s, p, h) in enumerate(leaders)
    )
    return f"""
<main id="main-achievements" class="pb-3xl">
{hero("FR-128 · ACHIEVEMENTS — THÀNH TỰU", "Thành tựu &amp; huy hiệu",
      "Cấp bậc và huy hiệu ghi nhận đóng góp thực địa có kiểm duyệt — điểm chỉ tính từ nội dung Đã duyệt và không đổi ra quyền hệ thống. Bảng xếp hạng chỉ gồm thành viên bật hồ sơ công khai.",
      actions(btn_primary("contribute.html", "Đóng góp quan sát"), btn_ghost("gratitude.html", "Trang tri ân")))}
<section class="{SHELL}">
  <div class="rounded-xl border border-outline bg-surface-card p-lg mb-xl">
    <div class="flex flex-wrap items-end justify-between gap-md">
      <div><p class="font-body text-label-sm text-on-surface-muted">Cấp bậc hiện tại (demo)</p>
      <p class="font-headline text-headline-md text-on-surface">Thành viên thực địa · hạng 3</p></div>
      <p class="font-body text-label-lg text-on-surface tabular-nums">128 / 150 điểm tới hạng 4</p>
    </div>
    <div class="mt-md h-3 rounded-full bg-surface border border-outline overflow-hidden" role="progressbar" aria-valuenow="85" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ tới hạng 4: 85 phần trăm">
      <div class="h-full bg-primary" style="width:85%"></div></div>
  </div>
  <div class="grid grid-auto-fit gap-lg">{cards}</div>
</section>
<section class="{SHELL} mt-3xl">
  {section_head("Bảng xếp hạng đóng góp", "Cập nhật theo nội dung đã duyệt trong quý này.")}
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[680px]"><caption class="sr-only">Bảng xếp hạng thành viên đóng góp nhiều nhất</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">#</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Thành viên</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Trạm vùng</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Đóng góp</th><th class="py-md font-body text-label-lg text-on-surface">Huy hiệu cao nhất</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
</section>
</main>"""


def page_certificates():
    return f"""
<main id="main-certificates" class="pb-3xl">
{hero("CERTIFICATE — CHỨNG NHẬN ĐÓNG GÓP", "Chứng nhận &amp; xác thực",
      "Mỗi chứng nhận BioBlitz hoặc đóng góp dài hạn có một mã xác thực công khai. Mã chỉ hiện một lần lúc cấp; người khác nhập mã vào đây để kiểm tra mà không cần tài khoản.",
      actions(btn_primary("events.html", "Sự kiện BioBlitz"), btn_ghost("achievements.html", "Thành tựu")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start">
    <div class="rounded-xl border border-outline p-xl text-center" style="background:linear-gradient(150deg,#FAF6ED,#FFFFFF 60%,#E5DFD2)">
      <p class="font-mono text-mono-sm text-primary-strong">BIOSPHERE WIKI ĐBSCL</p>
      <h2 class="mt-md font-headline text-headline-md text-on-surface">Giấy chứng nhận đóng góp</h2>
      <p class="mt-md font-body text-body-md text-on-surface-muted">Trao tặng</p>
      <p class="font-headline text-headline-md italic text-on-surface">Nguyễn Minh Khoa</p>
      <p class="mt-md font-body text-body-md text-on-surface-muted max-w-[46ch] mx-auto">128 quan sát thực địa đã duyệt và 5 ảnh đạt checklist ảnh trong chương trình BioBlitz mùa nước nổi 2026.</p>
      <p class="mt-lg font-mono text-mono-sm text-on-surface-muted">MÃ · DBSCL-CERT-2026-0148</p>
    </div>
    <form id="cert-form" class="rounded-xl border border-outline bg-surface-card p-xl" novalidate>
      <h2 class="font-title text-title-lg text-on-surface">Xác thực mã chứng nhận</h2>
      <p class="mt-xs font-body text-body-md text-on-surface-muted">Nhập mã trên chứng nhận, ví dụ <span class="font-mono">DBSCL-CERT-2026-0148</span>.</p>
      <label class="block mt-lg"><span class="font-body text-label-lg text-on-surface">Mã chứng nhận</span>
        <input id="cert-code" type="text" autocomplete="off" required placeholder="DBSCL-CERT-…"
          class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md uppercase placeholder:normal-case"></label>
      <button type="submit" class="ui-press mt-lg inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Kiểm tra</button>
      <div id="cert-result" role="status" class="mt-lg"></div>
    </form>
  </div>
  <p class="mt-xl font-body text-body-md text-on-surface-muted">Chứng nhận cấp sai mã sẽ hiện rõ “không tìm thấy” thay vì lỗi mơ hồ. Lịch sử cấp và thu hồi nằm trong AuditLog, chỉ quản trị viên tra cứu được.</p>
</section>
<script>(function(){{var f=document.getElementById('cert-form'),r=document.getElementById('cert-result');f.addEventListener('submit',function(e){{e.preventDefault();var v=document.getElementById('cert-code').value.trim().toUpperCase();var ok=v==='DBSCL-CERT-2026-0148';r.innerHTML=ok?'<p class="rounded border border-primary bg-surface px-md py-md font-body text-body-md text-on-surface"><strong>Chứng nhận hợp lệ.</strong> Nguyễn Minh Khoa · 128 quan sát đã duyệt · cấp 12/2026.</p>':'<p class="rounded border border-error bg-surface px-md py-md font-body text-body-md text-on-surface"><strong>Không tìm thấy mã này.</strong> Kiểm tra lại dấu gạch và số thứ tự trên giấy.</p>';}});}})();</script>
</main>"""
def page_gratitude():
    people = [
        ("Trần Thị Bé Ba", "Vườn xoài Đồng Tháp", "96 quan sát · 31 ảnh đạt checklist", "g2", "person"),
        ("Lê Văn Tám", "Rừng tràm An Giang", "87 quan sát · mắt xích ngập mặn", "g3", "forest"),
        ("Phạm Hồng Nhung", "Ngập mặn Cà Mau", "64 quan sát · đội BioBlitz ven biển", "g4", "waves"),
        ("Võ Thanh Sơn", "Trạm Vĩnh Long", "52 quan sát · rà synonym loài lúa", "g1", "science"),
    ]
    cards = "".join(
        f'<article class="bg-surface-card border border-outline rounded-xl overflow-hidden">'
        f'<div class="art {a} h-32 flex items-center justify-center" style="border-radius:0">{icon(i)}</div>'
        f'<div class="p-lg"><h3 class="font-title text-title-lg text-on-surface">{n}</h3>'
        f'<p class="font-body text-label-sm text-on-surface-muted">{s}</p>'
        f'<p class="mt-sm font-body text-body-md text-on-surface-muted">{d}</p>'
        f'<p class="mt-md"><a class="text-primary-strong underline" href="certificates.html">Xem chứng nhận</a></p></div></article>'
        for n, s, d, a, i in people
    )
    return f"""
<main id="main-gratitude" class="pb-3xl">
{hero("GRATITUDE — TRI ÂN CỘNG ĐỒNG", "Kho tri thức này có được là nhờ người đi như bạn",
      "Trang tri ân công khai: chỉ hiện thành viên đã bật hồ sơ công khai và chỉ đếm nội dung Đã duyệt. Không mua bán thứ hạng, không đổi điểm lấy quyền.",
      actions(btn_primary("contribute.html", "Bắt đầu đóng góp"), btn_ghost("community.html", "Cộng đồng")))}
<section class="{SHELL}">
  {stat_row([("1.310", "Loài trong kho (số liệu vận hành)"), ("23.940", "Quan sát đã duyệt"), ("412", "Thành viên thực địa"), ("96", "Tình nguyện viên BioBlitz")])}
  <h2 class="mt-3xl mb-lg font-headline text-headline-md text-on-surface">Thành viên nổi bật quý này</h2>
  <div class="grid grid-auto-fit gap-lg">{cards}</div>
  <div class="mt-3xl rounded-xl bg-primary-strong text-on-primary-strong p-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
    <div><h2 class="font-headline text-headline-md">Một buổi sáng ngoài đồng đáng giá một kho dữ liệu</h2>
    <p class="mt-sm font-body text-body-md opacity-90 max-w-[58ch]">Gửi quan sát đầu tiên hôm nay — bài của bạn vào hàng đợi nháp, chuyên gia duyệt trong tối đa 7 ngày.</p></div>
    <a href="register.html" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-surface text-on-surface font-body text-label-lg hover:bg-surface-card transition-colors shrink-0">Đăng ký thành viên</a>
  </div>
</section>
</main>"""


def page_collections():
    presets = [
        ("ray-nau", "Rầy nâu", "Sâu hại lúa · 2.480 ghi nhận"),
        ("tram", "Tràm", "Cây rừng ngập nước · 1.490 ghi nhận"),
        ("ong-ky-sinh", "Ong ký sinh trứng rầy", "Thiên địch · 540 ghi nhận"),
        ("sen-hong", "Sen hồng", "Cây thủy sinh · 1.870 ghi nhận"),
        ("dao-on", "Đạo ôn", "Bệnh lúa · 1.980 ghi nhận"),
        ("nhen-soi", "Nhện sói", "Thiên địch · 1.310 ghi nhận"),
    ]
    items = "".join(
        f'<li class="flex items-center justify-between gap-md rounded-xl border border-outline bg-surface-card px-lg py-md">'
        f'<div><p class="font-body text-label-lg text-on-surface">{n}</p><p class="font-body text-label-sm text-on-surface-muted">{d}</p></div>'
        f'<div class="flex items-center gap-sm shrink-0"><a href="species.html?id={i}" class="text-primary-strong underline font-body text-label-lg">Hồ sơ</a>'
        f'<button type="button" class="ui-press coll-add min-h-11 px-md rounded border border-outline font-body text-label-lg hover:border-primary" data-id="{i}" data-name="{n}">Thêm</button></div></li>'
        for i, n, d in presets
    )
    return f"""
<main id="main-collections" class="pb-3xl">
{hero("FR-131 · COLLECTIONS — BỘ SƯU TẬP TRÌNH DUYỆT", "Bộ sưu tập của tôi",
      "Lưu loài đáng theo dõi ngay trên trình duyệt này — không cần tài khoản, tối đa 50 loài và 20 tìm kiếm đã lưu. Dữ liệu chỉ ở máy bạn; xuất JSON khi cần mang đi nơi khác.",
      actions(btn_primary("explore.html", "Khám phá loài"), btn_ghost("map.html", "Bản đồ 5 đơn vị")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-xl items-start">
    <div>
      <h2 class="font-title text-title-lg text-on-surface">Thêm nhanh từ gợi ý</h2>
      <ul class="mt-md flex flex-col gap-sm">{items}</ul>
    </div>
    <div class="rounded-xl border border-outline bg-surface-card p-lg">
      <div class="flex flex-wrap items-end justify-between gap-md">
        <h2 class="font-title text-title-lg text-on-surface">Đã lưu · <span id="coll-count" class="tabular-nums">0/50</span></h2>
        <div class="flex gap-sm">
          <button type="button" id="coll-export" class="ui-press min-h-11 px-md rounded border border-outline font-body text-label-lg hover:border-primary">Xuất JSON</button>
          <button type="button" id="coll-clear" class="ui-press min-h-11 px-md rounded border border-outline font-body text-label-lg text-error hover:border-error">Xóa hết</button>
        </div>
      </div>
      <ul id="coll-list" class="mt-md flex flex-col gap-sm"></ul>
      <p id="coll-empty" class="mt-md font-body text-body-md text-on-surface-muted">Chưa có loài nào được lưu. Bấm Thêm ở danh sách gợi ý để bắt đầu.</p>
      <p id="coll-status" role="status" class="mt-md font-body text-label-sm text-on-surface-muted"></p>
    </div>
  </div>
</section>
<script>(function(){{var KEY='wiki_collections_v1',list=document.getElementById('coll-list'),cnt=document.getElementById('coll-count'),emp=document.getElementById('coll-empty'),st=document.getElementById('coll-status');function load(){{try{{return JSON.parse(localStorage.getItem(KEY)||'[]');}}catch(e){{return [];}}}}function save(a){{localStorage.setItem(KEY,JSON.stringify(a));}}function say(m){{st.textContent=m;}}function render(){{var a=load();cnt.textContent=a.length+'/50';emp.hidden=a.length>0;list.innerHTML=a.map(function(x){{return '<li class="flex items-center justify-between gap-md rounded border border-outline bg-surface px-md py-sm"><span class="font-body text-label-lg text-on-surface">'+x.name+'</span><span class="flex gap-sm items-center"><a class="text-primary-strong underline font-body text-label-lg" href="species.html?id='+x.id+'">Hồ sơ</a><button type="button" class="ui-press coll-del min-h-11 px-sm font-body text-label-lg text-error" data-id="'+x.id+'">Bỏ lưu</button></span></li>';}}).join('');list.querySelectorAll('.coll-del').forEach(function(b){{b.addEventListener('click',function(){{save(load().filter(function(y){{return y.id!==b.getAttribute('data-id');}}));render();say('Đã bỏ lưu một loài.');}});}});}}document.querySelectorAll('.coll-add').forEach(function(b){{b.addEventListener('click',function(){{var a=load(),id=b.getAttribute('data-id');if(a.some(function(x){{return x.id===id;}})){{say('Loài này đã có trong bộ sưu tập.');return;}}if(a.length>=50){{say('Đã đạt 50 loài tối đa.');return;}}a.push({{id:id,name:b.getAttribute('data-name')}});save(a);render();say('Đã lưu '+b.getAttribute('data-name')+'.');}});}});document.getElementById('coll-clear').addEventListener('click',function(){{save([]);render();say('Đã xóa toàn bộ bộ sưu tập trên trình duyệt này.');}});document.getElementById('coll-export').addEventListener('click',function(){{var blob=new Blob([JSON.stringify(load(),null,2)],{{type:'application/json'}});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='biosphere-collections.json';a.click();URL.revokeObjectURL(a.href);say('Đã tải biosphere-collections.json.');}});render();}})();</script>
</main>"""
def page_notebook():
    return f"""
<main id="main-notebook" class="pb-3xl">
{hero("C08 · FIELD OBSERVATION — SỔ GHI CHÉP HIỆN TRƯỜNG", "Sổ ghi chép hiện trường",
      "Nhật ký quan sát cá nhân trên chính trình duyệt này: ghi nhanh ngoài đồng, lưu nháp mang theo, khi có mạng bấm Gửi duyệt để vào hàng đợi 4 mắt. Chỉ bạn thấy sổ của mình (demo).",
      actions(btn_primary("contribute.html", "Gửi quan sát đầy đủ"), btn_ghost("identify.html", "Nhận diện trước")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-xl items-start">
    <form id="nb-form" class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Ghi một quan sát mới</h2>
      <label class="block mt-lg"><span class="font-body text-label-lg text-on-surface">Loài hoặc triệu chứng thấy được</span>
        <input id="nb-what" required type="text" placeholder="Ví dụ: Rầy nâu trên bẹ lúa đoạn gốc" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
      <label class="block mt-md"><span class="font-body text-label-lg text-on-surface">Đơn vị ĐBSCL</span>
        <select id="nb-where" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md">
          <option>TP. Cần Thơ</option><option>Đồng Tháp</option><option>An Giang</option><option>Vĩnh Long</option><option>Cà Mau</option>
        </select></label>
      <label class="block mt-md"><span class="font-body text-label-lg text-on-surface">Ghi chú hiện trường</span>
        <textarea id="nb-note" rows="3" placeholder="Mật độ, giai đoạn lúa, thời tiết lúc quan sát…" class="mt-xs w-full rounded bg-surface border border-outline px-md py-sm font-body text-body-md"></textarea></label>
      <button type="submit" class="ui-press mt-lg inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Lưu vào sổ nháp</button>
      <p id="nb-status" role="status" class="mt-md font-body text-label-sm text-on-surface-muted"></p>
    </form>
    <div>
      <h2 class="font-title text-title-lg text-on-surface">Nhật ký của tôi · <span id="nb-count" class="tabular-nums">0</span></h2>
      <ol id="nb-list" class="mt-md flex flex-col gap-md"></ol>
      <p id="nb-empty" class="mt-md font-body text-body-md text-on-surface-muted">Sổ đang trống. Ghi quan sát đầu tiên ở form bên cạnh — nó lưu ngay trên trình duyệt này.</p>
    </div>
  </div>
</section>
<script>(function(){{var KEY='wiki_field_notebook_v1',list=document.getElementById('nb-list'),cnt=document.getElementById('nb-count'),emp=document.getElementById('nb-empty'),st=document.getElementById('nb-status');function load(){{try{{return JSON.parse(localStorage.getItem(KEY)||'[]');}}catch(e){{return [];}}}}function save(a){{localStorage.setItem(KEY,JSON.stringify(a));}}function esc(s){{return s.replace(/[&<>"]/g,function(c){{return {{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c];}});}}function render(){{var a=load();cnt.textContent=a.length;emp.hidden=a.length>0;list.innerHTML=a.map(function(x,i){{return '<li class="rounded-xl border border-outline bg-surface-card p-lg"><div class="flex flex-wrap items-center justify-between gap-sm"><p class="font-body text-label-lg text-on-surface">'+esc(x.what)+'</p><span class="font-mono text-mono-sm text-on-surface-muted">'+esc(x.when)+'</span></div><p class="mt-xs font-body text-body-md text-on-surface-muted">'+esc(x.where)+(x.note?' · '+esc(x.note):'')+'</p><div class="mt-sm flex flex-wrap items-center gap-sm"><span class="inline-flex px-sm py-xs rounded-full border border-outline bg-surface font-body text-label-sm text-on-surface-muted">Nháp · chưa gửi duyệt</span><a class="text-primary-strong underline font-body text-label-lg" href="contribute.html">Gửi duyệt chính thức</a><button type="button" class="ui-press nb-del min-h-11 px-sm font-body text-label-lg text-error" data-i="'+i+'">Xóa</button></div></li>';}}).join('');list.querySelectorAll('.nb-del').forEach(function(b){{b.addEventListener('click',function(){{var a=load();a.splice(+b.getAttribute('data-i'),1);save(a);render();st.textContent='Đã xóa một mục trong sổ.';}});}});}}document.getElementById('nb-form').addEventListener('submit',function(e){{e.preventDefault();var a=load();a.unshift({{what:document.getElementById('nb-what').value.trim(),where:document.getElementById('nb-where').value,note:document.getElementById('nb-note').value.trim(),when:new Date().toLocaleDateString('vi-VN')}});save(a);render();e.target.reset();st.textContent='Đã lưu nháp. Khi có mạng, mở trang Đóng góp để gửi duyệt.';}});render();}})();</script>
</main>"""


def page_feedback():
    rows = [
        ("FB-1042", "Báo lỗi dữ liệu", "Hồ sơ rầy nâu ghi vụ Đông Xuân nhưng ảnh chụp tháng 8", "Nguyễn Minh Khoa", "Chờ xử lý", "amber", "feedback-queue.html"),
        ("FB-1041", "Đề xuất sửa", "Bổ sung synonym “sâu stem borer” cho sâu đục thân hai chấm", "Trần Thị Bé Ba", "Đang xem", "amber", "feedback-queue.html"),
        ("FB-1038", "Góp ý hiển thị", "Facet mùa vụ trên di động bị cắt chữ ở màn nhỏ", "Phạm Hồng Nhung", "Đã trả lời", "green", "feedback-queue.html"),
        ("FB-1035", "Báo lỗi tọa độ", "Điểm Cà Mau lệch vào biển khoảng 2 km trong bản đồ demo", "Lê Văn Tám", "Chờ xử lý", "amber", "feedback-queue.html"),
        ("FB-1031", "Đề xuất loài mới", "Thêm hồ sơ ốc bươu vàng cho vùng Đồng Tháp", "Võ Thanh Sơn", "Đang xem", "amber", "feedback-queue.html"),
    ]
    trs = "".join(
        f'<tr class="fb-row border-b border-outline" data-st="{st}"><td class="py-md pr-md font-mono text-mono-sm text-primary-strong">{code}</td>'
        f'<td class="py-md pr-md">{chip(kind)}</td><td class="py-md pr-md font-body text-body-md text-on-surface-muted">{txt}</td>'
        f'<td class="py-md pr-md font-body text-label-lg text-on-surface">{who}</td><td class="py-md pr-md">{chip(st, tone)}</td>'
        f'<td class="py-md"><a class="text-primary-strong underline" href="{h}">Xử lý</a></td></tr>'
        for code, kind, txt, who, st, tone, h in rows
    )
    return f"""
<main id="main-feedback" class="pb-3xl">
{hero("FR-109 — HÀNG ĐỢI GÓP Ý", "Hàng đợi góp ý &amp; báo lỗi",
      "Kênh ngược của kho dữ liệu: người tra cứu báo lỗi, đề xuất sửa, kiểm duyệt viên xử lý và trả lời công khai. Chỉ hiện với vai trò kiểm duyệt trở lên — hãy chuyển role demo ở góc dưới phải để xem.",
      actions(btn_primary("review.html", "Hàng đợi duyệt nội dung"), btn_ghost("contribute.html", "Gửi góp ý mới")))}
<section class="{SHELL}">
  <div class="flex flex-wrap gap-sm mb-lg" role="group" aria-label="Lọc theo trạng thái">
    <button type="button" data-fbst="all" aria-pressed="true" class="ui-press fbst-btn filter-on min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Tất cả</button>
    <button type="button" data-fbst="Chờ xử lý" aria-pressed="false" class="ui-press fbst-btn min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Chờ xử lý</button>
    <button type="button" data-fbst="Đang xem" aria-pressed="false" class="ui-press fbst-btn min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Đang xem</button>
    <button type="button" data-fbst="Đã trả lời" aria-pressed="false" class="ui-press fbst-btn min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Đã trả lời</button>
  </div>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[860px]"><caption class="sr-only">Hàng đợi góp ý và báo lỗi dữ liệu</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Mã</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Loại</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Nội dung</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Người gửi</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Trạng thái</th><th class="py-md font-body text-label-lg text-on-surface">Thao tác</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <p class="mt-lg font-body text-body-md text-on-surface-muted">Mục tiêu xử lý: góp ý dữ liệu trong 3 ngày làm việc. Góp ý bị từ chối phải kèm lý do và không bao giờ tự xử lý góp ý do chính mình gửi (áp dụng tinh thần BR-06).</p>
</section>
<script>(function(){{var bs=document.querySelectorAll('.fbst-btn');bs.forEach(function(b){{b.addEventListener('click',function(){{bs.forEach(function(x){{x.setAttribute('aria-pressed','false');x.classList.remove('filter-on');}});b.setAttribute('aria-pressed','true');b.classList.add('filter-on');var f=b.getAttribute('data-fbst');document.querySelectorAll('.fb-row').forEach(function(r){{r.style.display=(f==='all'||r.getAttribute('data-st')===f)?'':'none';}});}});}});}})();</script>
</main>"""
def page_image_review():
    checks = [
        ("Đủ nét, đúng tiêu cự trên vật chủ", True),
        ("Có ảnh toàn cảnh kèm cận cảnh", True),
        ("Không trùng ảnh đã có trong kho (hash)", True),
        ("Không lộ tọa độ chính xác loài nhạy cảm", False),
        ("Có quyền sử dụng ảnh (CC BY-NC)", True),
    ]
    items = "".join(
        f'<li><label class="flex items-start gap-md rounded-xl border border-outline bg-surface-card px-lg py-md cursor-pointer">'
        f'<input type="checkbox" class="ir-check mt-xs w-5 h-5 accent-primary" {"checked" if ok else ""}>'
        f'<span><span class="font-body text-label-lg text-on-surface">{t}</span>'
        f'<span class="block font-body text-body-md text-on-surface-muted">{"Đạt kiểm tra nhanh" if ok else "Cần xử lý: làm mờ tọa độ trước khi công khai"}</span></span></label></li>'
        for t, ok in checks
    )
    return f"""
<main id="main-image-review" class="pb-3xl">
{hero("FR-61 · FR-112 — KIỂM TRA ẢNH DATASET", "Kiểm tra ảnh trước khi duyệt",
      "Một ảnh lỗi lọt vào kho sẽ nhiễm cả mô hình nhận diện lẫn thư viện công khai. Năm mục kiểm tra chạy cùng lúc; thiếu một mục là chưa đủ điều kiện xuất bản.",
      actions(btn_primary("media-library.html", "Thư viện công khai"), btn_ghost("review.html", "Hàng đợi duyệt")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-xl items-start">
    <figure class="rounded-xl border border-outline bg-surface-card overflow-hidden">
      <div class="art g1 h-80 flex items-center justify-center" style="border-radius:0">{icon("bug_report")}</div>
      <figcaption class="p-lg"><p class="font-body text-label-lg text-on-surface">IMG-2026-0841 · Rầy nâu trên bẹ lúa</p>
      <p class="font-body text-body-md text-on-surface-muted">Người gửi: Nguyễn Minh Khoa · Đồng Tháp · Hash ảnh: a91f…c204 (không trùng kho) · Dung lượng 2,4 MB</p></figcaption>
    </figure>
    <div>
      <h2 class="font-title text-title-lg text-on-surface">Checklist 5 mục · <span id="ir-count" class="tabular-nums">4/5</span></h2>
      <ul class="mt-md flex flex-col gap-md" id="ir-list">{items}</ul>
      <div class="mt-lg flex flex-wrap gap-sm">
        <button type="button" id="ir-approve" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Duyệt ảnh vào kho</button>
        <a href="feedback-queue.html" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-surface-card border border-outline font-body text-label-lg hover:border-primary">Trả lại kèm góp ý</a>
      </div>
      <p id="ir-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted">Còn 1 mục chưa đạt: tọa độ ảnh cần làm mờ vì loài được theo dõi mùa vụ. Tích vào ô sau khi xử lý để mở nút duyệt.</p>
    </div>
  </div>
</section>
<script>(function(){{var boxes=document.querySelectorAll('.ir-check'),cnt=document.getElementById('ir-count'),st=document.getElementById('ir-status'),btn=document.getElementById('ir-approve');function run(){{var n=0;boxes.forEach(function(b){{if(b.checked)n++;}});cnt.textContent=n+'/5';var ok=n===5;btn.disabled=!ok;btn.classList.toggle('opacity-50',!ok);st.textContent=ok?'Đủ 5 mục. Ảnh có thể duyệt vào thư viện công khai — quyết định này ghi AuditLog.':'Còn '+(5-n)+' mục chưa đạt. Bấm duyệt chỉ mở khi đủ 5/5.';}}btn.addEventListener('click',function(){{st.textContent='Đã duyệt IMG-2026-0841 vào kho (demo). Mở thư viện ảnh để xem vị trí của nó.';}});boxes.forEach(function(b){{b.addEventListener('change',run);}});run();}})();</script>
</main>"""


def page_admin_users():
    users = [
        ("Nguyễn Minh Khoa", "khoa.nguyen@ctu.edu.vn", "Thành viên & CTV", "Trạm Cần Thơ – Hậu Giang", "Đang hoạt động", "green"),
        ("TS. Lê Thị Thảo Nguyên", "thaonguyen.le@vien-sinhhoc.vn", "Chuyên gia kiểm duyệt", "An Giang · Đồng Tháp · Kiên Giang", "Đang hoạt động", "green"),
        ("ThS. Trần Quốc Bảo", "quocbao.tran@biosphere-wiki.vn", "Quản trị viên", "Toàn ĐBSCL", "Đang hoạt động", "green"),
        ("Trần Thị Bé Ba", "beba.tran@…", "Thành viên & CTV", "Vườn xoài Đồng Tháp", "Chờ xác minh", "amber"),
        ("Máy Jetson trạm U Minh", "jetson-umin@api", "Thiết bị API", "Trạm U Minh", "Khóa chỉ đọc", "muted"),
        ("Phạm Hồng Nhung", "nhung.pham@…", "Thành viên & CTV", "Ngập mặn Cà Mau", "Đang hoạt động", "green"),
    ]
    trs = "".join(
        f'<tr class="user-row border-b border-outline" data-role="{r}"><td class="py-md pr-md font-body text-label-lg text-on-surface">{n}<span class="block font-body text-label-sm text-on-surface-muted">{e}</span></td>'
        f'<td class="py-md pr-md">{chip(r, "green" if "Chuyên gia" in r or "Quản trị" in r else "muted")}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{s}</td><td class="py-md pr-md">{chip(st, tone)}</td>'
        f'<td class="py-md"><button type="button" class="ui-press role-cycle min-h-11 px-md rounded border border-outline font-body text-label-lg hover:border-primary">Đổi vai trò</button></td></tr>'
        for n, e, r, s, st, tone in users
    )
    return f"""
<main id="main-admin-users" class="pb-3xl">
{hero("FR-39 — QUẢN TRỊ NGƯỜI DÙNG", "Tài khoản &amp; phân vai trò",
      "Admin cấp và thu hồi vai trò; mỗi thay đổi ghi AuditLog và có hiệu lực ngay ở lần truy cập kế tiếp. Tài khoản thiết bị dùng khóa API chỉ-đọc, không đăng nhập web.",
      actions(btn_primary("rbac-matrix.html", "Ma trận RBAC"), btn_ghost("audit-log.html", "Nhật ký kiểm toán")))}
<section class="{SHELL}">
  <label class="block max-w-[520px] mb-lg"><span class="font-body text-label-lg text-on-surface">Tìm tài khoản</span>
    <input id="au-search" type="search" placeholder="Gõ tên hoặc email…" autocomplete="off" class="mt-xs w-full min-h-11 rounded bg-surface-card border border-outline px-md font-body text-body-md"></label>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[900px]"><caption class="sr-only">Danh sách tài khoản và vai trò hiện hành</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Tài khoản</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Vai trò</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Phạm vi trạm vùng</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Trạng thái</th><th class="py-md font-body text-label-lg text-on-surface">Thao tác</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <p id="au-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted"></p>
  <p class="mt-md font-body text-body-md text-on-surface-muted">Thu hồi vai trò có hiệu lực ngay: người dùng mất quyền mà không cần đăng xuất. Khóa tài khoản bị khóa sau nhiều lần đăng nhập sai được Admin mở lại tại đây.</p>
</section>
<script>(function(){{var inp=document.getElementById('au-search'),st=document.getElementById('au-status');inp.addEventListener('input',function(){{var q=inp.value.trim().toLowerCase(),n=0;document.querySelectorAll('.user-row').forEach(function(r){{var ok=!q||r.textContent.toLowerCase().indexOf(q)>-1;r.style.display=ok?'':'none';if(ok)n++;}});st.textContent=q?('Tìm thấy '+n+' tài khoản.'):'Hiển thị toàn bộ tài khoản mẫu.';}});var roles=['Khách','Thành viên & CTV','Chuyên gia kiểm duyệt','Quản trị viên'];document.querySelectorAll('.role-cycle').forEach(function(b){{b.addEventListener('click',function(){{var td=b.closest('tr').querySelectorAll('td')[1];var cur=-1;roles.forEach(function(r,i){{if(td.textContent.trim()===r)cur=i;}});var nxt=roles[(cur+1)%roles.length];td.innerHTML='<span class="inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm bg-surface-card border-outline text-on-surface-muted">'+nxt+'</span>';st.textContent='Đã đổi vai trò thành “'+nxt+'” (demo) — thay đổi thật sẽ ghi AuditLog.';}});}});}})();</script>
</main>"""
def page_version_history():
    rows = [
        ("v14", "12/2026", "Nguyễn Minh Khoa", "Bổ sung 12 ghi nhận Đông Xuân cho rầy nâu", "Hiện hành", "green"),
        ("v13", "11/2026", "TS. Lê Thị Thảo Nguyên", "Sửa mùa vụ: bỏ “quanh năm”, chốt Đông Xuân + Hè Thu", "Đã duyệt trước", "muted"),
        ("v12", "10/2026", "Trần Quốc Bảo", "Đính DOI tài liệu Delphacidae 2019", "Đã duyệt trước", "muted"),
        ("v11", "09/2026", "Trần Thị Bé Ba", "Nháp đầu — ảnh chưa đạt checklist, đã trả lại", "Bị từ chối", "red"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-mono text-mono-md text-primary-strong">{v}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted tabular-nums">{d}</td>'
        f'<td class="py-md pr-md font-body text-label-lg text-on-surface">{w}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td><td class="py-md pr-md">{chip(s, t)}</td></tr>'
        for v, d, w, c, s, t in rows
    )
    return f"""
<main id="main-version-history" class="pb-3xl">
{hero("FR-133 — LỊCH SỬ PHIÊN BẢN", "Lịch sử phiên bản &amp; khôi phục",
      "Mọi hồ sơ loài đều giữ các phiên bản trước, kèm diff từng trường. Khôi phục tạo một phiên bản mới chứ không xóa lịch sử — vết sửa luôn truy ngược được trong AuditLog.",
      actions(btn_primary("species.html?id=ray-nau", "Hồ sơ rầy nâu"), btn_ghost("audit-log.html", "Nhật ký kiểm toán")))}
<section class="{SHELL}">
  <div class="rounded-xl border border-outline bg-surface-card p-xl mb-xl">
    <h2 class="font-title text-title-lg text-on-surface">Khác biệt nổi bật · v13 → v14</h2>
    <div class="mt-md grid grid-cols-1 md:grid-cols-2 gap-md">
      <div class="rounded border border-outline bg-surface px-md py-md"><p class="font-body text-label-sm text-on-surface-muted">MÙA VỤ · v13</p><p class="font-body text-body-md text-on-surface mt-xs"><del>Quanh năm</del></p></div>
      <div class="rounded border border-primary bg-surface px-md py-md"><p class="font-body text-label-sm text-on-surface-muted">MÙA VỤ · v14</p><p class="font-body text-body-md text-on-surface mt-xs">Đông Xuân, Hè Thu (kèm 12 ghi nhận mới)</p></div>
    </div>
    <p class="mt-md font-body text-body-md text-on-surface-muted">Lý do ghi trong phiên bản: “Ảnh tháng 8 thuộc vụ Hè Thu muộn, không phải quanh năm — theo góp ý FB-1042.”</p>
  </div>
  {section_head("Các phiên bản của hồ sơ rầy nâu")}
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[820px]"><caption class="sr-only">Lịch sử phiên bản hồ sơ rầy nâu</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Phiên bản</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Ngày</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Người sửa</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Thay đổi</th><th class="py-md font-body text-label-lg text-on-surface">Trạng thái</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <div data-role-min="member" class="mt-xl rounded-xl border border-outline bg-surface-card p-lg flex flex-wrap items-center justify-between gap-md">
    <p class="font-body text-body-md text-on-surface-muted max-w-[56ch]">Khôi phục về một phiên bản cũ sẽ gửi lại qua hàng duyệt 4 mắt, không áp thẳng lên bản công khai.</p>
    <button type="button" id="vh-restore" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Khôi phục v13 làm nháp mới</button>
  </div>
  <p id="vh-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted"></p>
</section>
<script>(function(){{document.getElementById('vh-restore').addEventListener('click',function(){{document.getElementById('vh-status').textContent='Đã tạo nháp mới từ v13 (demo). Nháp nằm ở trang Đóng góp để bạn sửa rồi gửi duyệt lại.';}});}})();</script>
</main>"""


def page_backbone():
    rows = [
        ("GBIF Backbone", "Hằng tuần", "Chủ nhật 02:00", "1.310 loài đối chiếu", "Đang đồng bộ", "amber"),
        ("Catalogue of Life", "Hằng tháng", "Ngày 1 hằng tháng", "985 loài khớp tên", "Đồng bộ xong", "green"),
        ("WFO (thực vật)", "Hằng tháng", "Ngày 5 hằng tháng", "312 cây khớp tên", "Đồng bộ xong", "green"),
        ("GloBI (tương tác)", "Theo quý", "Đầu quý", "2.140 tương tác", "Chờ lịch quý", "muted"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{n}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td><td class="py-md pr-md font-body text-body-md text-on-surface-muted tabular-nums">{l}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface tabular-nums">{r}</td><td class="py-md">{chip(s, t)}</td></tr>'
        for n, c, l, r, s, t in rows
    )
    return f"""
<main id="main-backbone" class="pb-3xl">
{hero("FR-129 · FR-130 — ĐỒNG BỘ BACKBONE", "Đồng bộ GBIF · COL · WFO",
      "Tên khoa học trong kho được đối chiếu định kỳ với backbone quốc tế; tên lệch chuẩn được cảnh báo chứ không tự ghi đè. Xuất bản Darwin Core chỉ đi từ nội dung đã duyệt.",
      actions(btn_primary("data.html", "Bộ dữ liệu Darwin Core"), btn_ghost("taxonomy.html", "Cây phân loại")))}
<section class="{SHELL}">
  {stat_row([("3/4", "Nguồn đã đồng bộ trong kỳ"), ("1.310", "Loài đối chiếu GBIF"), ("37", "Tên lệch chuẩn cần soát"), ("0", "Ghi đè tự động lên bản duyệt")])}
  <h2 class="mt-3xl mb-lg font-headline text-headline-md text-on-surface">Lịch đồng bộ</h2>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[820px]"><caption class="sr-only">Các nguồn backbone và lịch đồng bộ</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Nguồn</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Chu kỳ</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Lịch chạy</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Phạm vi kỳ này</th><th class="py-md font-body text-label-lg text-on-surface">Trạng thái</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <div data-role-min="admin" class="mt-xl rounded-xl border border-outline bg-surface-card p-lg">
    <h2 class="font-title text-title-lg text-on-surface">Đối chiếu khẩn cấp (Admin)</h2>
    <p class="mt-xs font-body text-body-md text-on-surface-muted">Chạy đối chiếu tên ngay cho các hồ sơ vừa duyệt; kết quả lệch chuẩn nằm ở hàng đợi kiểm duyệt, không tự sửa hồ sơ.</p>
    <button type="button" id="bb-run" class="ui-press mt-md inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Chạy đối chiếu ngay</button>
    <p id="bb-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted"></p>
  </div>
</section>
<script>(function(){{document.getElementById('bb-run').addEventListener('click',function(){{document.getElementById('bb-status').textContent='Đã xếp hàng đối chiếu 18 hồ sơ vừa duyệt (demo). Kết quả sẽ hiện ở hàng đợi khi xong.';}});}})();</script>
</main>"""
def page_taxon_edit():
    return f"""
<main id="main-taxon-edit" class="pb-3xl">
{hero("FR-02 · FR-03 · FR-06 · FR-07 — BIÊN TẬP PHÂN LOẠI", "Thêm &amp; sửa nút phân loại",
      "Thêm nút mới, đổi nút cha hoặc sửa tên — hệ thống chặn trùng tên trong cùng nút cha và chặn vòng lặp khi di chuyển. Thay đổi vào nháp, duyệt 4 mắt mới lên cây công khai.",
      actions(btn_primary("taxonomy.html", "Cây phân loại"), btn_ghost("species-edit.html", "Sửa hồ sơ loài")))}
<section class="{SHELL}">
  <form id="tx-form" class="rounded-xl border border-outline bg-surface-card p-xl max-w-[760px]" novalidate>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
      <label class="block"><span class="font-body text-label-lg text-on-surface">Bậc phân loại</span>
        <select id="tx-rank" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md">
          <option>Ngành</option><option>Lớp</option><option>Bộ</option><option>Họ</option><option>Chi</option><option>Loài</option>
        </select></label>
      <label class="block"><span class="font-body text-label-lg text-on-surface">Nút cha</span>
        <select id="tx-parent" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md">
          <option>Côn trùng (Insecta)</option><option>Cánh nửa (Hemiptera)</option><option>Cánh vảy (Lepidoptera)</option><option>Thực vật (Plantae)</option>
        </select></label>
      <label class="block"><span class="font-body text-label-lg text-on-surface">Tên khoa học</span>
        <input id="tx-sci" required type="text" placeholder="Ví dụ: Sogatella furcifera" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
      <label class="block"><span class="font-body text-label-lg text-on-surface">Tên Việt</span>
        <input id="tx-vn" required type="text" placeholder="Ví dụ: Rầy lưng trắng" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
    </div>
    <label class="block mt-md"><span class="font-body text-label-lg text-on-surface">Tên thường gọi / đồng nghĩa (cách nhau bằng dấu phẩy)</span>
      <input id="tx-syn" type="text" placeholder="Để trống nếu chưa có" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
    <div id="tx-check" role="status" class="mt-md font-body text-body-md text-on-surface-muted">Nhập tên khoa học để kiểm tra trùng với các nút cùng cha.</div>
    <button type="submit" class="ui-press mt-lg inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Lưu nháp nút phân loại</button>
  </form>
</section>
<script>(function(){{var existing={{'nilaparvata lugens':1,'leptocorisa acuta':1,'cnaphalocrocis medinalis':1,'oryza sativa':1}};var inp=document.getElementById('tx-sci'),box=document.getElementById('tx-check');function run(){{var v=inp.value.trim().toLowerCase();if(!v){{box.textContent='Nhập tên khoa học để kiểm tra trùng với các nút cùng cha.';return;}}box.innerHTML=existing[v]?'<strong class="text-error">Tên này đã tồn tại</strong> trong cùng nút cha — chọn tên khác hoặc nút cha khác.':'Tên “'+inp.value.trim()+'” chưa trùng nút nào cùng cha. Có thể lưu nháp.';}}inp.addEventListener('input',run);document.getElementById('tx-form').addEventListener('submit',function(e){{e.preventDefault();var v=inp.value.trim().toLowerCase();box.innerHTML=existing[v]?'<strong class="text-error">Chưa lưu được:</strong> tên khoa học đã trùng trong cùng nút cha.':'Đã lưu nháp nút “'+document.getElementById('tx-vn').value.trim()+'” (demo) — cần duyệt 4 mắt trước khi lên cây công khai.';}});}})();</script>
</main>"""


def page_500():
    return """
<main id="error-500" class="flex-1 flex items-center justify-center px-xl py-3xl">
  <section class="max-w-[680px] w-full bg-surface-card border border-outline rounded-xl p-2xl flex flex-col items-center text-center gap-lg">
    <p class="font-mono text-mono-md text-error tabular-nums">HTTP 500 · LỖI HỆ THỐNG</p>
    <div>
      <h1 class="font-headline text-headline-lg text-on-surface text-balance">Máy chủ gặp sự cố tạm thời</h1>
      <p class="mt-md font-body text-body-lg text-on-surface-muted text-pretty">Dữ liệu của bạn không bị mất. Hãy thử tải lại sau ít phút — hoặc quay về trang chủ trong lúc đội kỹ thuật xử lý. Mã tham chiếu sự cố nằm ở chân trang này để gửi cho đội hỗ trợ.</p>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-sm pt-xs">
      <a href="../index.html" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Về trang chủ</a>
      <a href="atlas.html" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-surface border border-outline text-on-surface hover:border-primary font-body text-label-lg transition-colors">Mở Sơ đồ Atlas</a>
      <a href="offline.html" class="inline-flex items-center justify-center px-sm py-sm min-h-11 font-body text-label-lg text-primary-strong underline">Chế độ ngoại tuyến</a>
    </div>
    <p class="font-mono text-mono-sm text-on-surface-muted">REF · DBSCL-ERR-500 · thử lại sau 17:17</p>
  </section>
</main>"""


def page_changelog():
    items = [
        ("v2.4 · 12/2026", "Mở rộng 21 page mới", "Bệnh lý, cây trồng, mạng sinh thái, thư viện ảnh, sổ hiện trường, bộ sưu tập trình duyệt, thành tựu, chứng nhận và các trang vận hành."),
        ("v2.3 · 12/2026", "Manifest RBAC 5 bảng", "Trang Atlas tự dựng theo vai trò; chuyển role demo đổi cả điều hướng lẫn vùng bị khóa."),
        ("v2.2 · 11/2026", "Dark mode trong palette 9 màu", "Nút Sáng/Tối lưu lựa chọn, mặc định theo hệ thống."),
        ("v2.1 · 11/2026", "Bản đồ 5 đơn vị BR-18", "Chuyển tên tỉnh cũ sang 5 đơn vị theo NQ 202/2025, giữ tên cũ trong ngoặc."),
        ("v2.0 · 10/2026", "51 trang Siêu Frontend", "Chuyển đổi toàn bộ màn hình mẫu thành giao diện HTML hoàn chỉnh."),
    ]
    lis = "".join(
        f'<li class="rounded-xl border border-outline bg-surface-card p-lg"><p class="font-mono text-mono-sm text-primary-strong">{v}</p>'
        f'<h3 class="mt-xs font-title text-title-lg text-on-surface">{t}</h3><p class="mt-xs font-body text-body-md text-on-surface-muted max-w-[72ch]">{d}</p></li>'
        for v, t, d in items
    )
    return f"""
<main id="main-changelog" class="pb-3xl">
{hero("CHANGELOG — NHẬT KÝ THAY ĐỔI", "Nhật ký cập nhật",
      "Mỗi phiên bản một mục ngắn: thêm gì, đổi gì, sửa gì. Khi port sang .NET, nhật ký này đi kèm release để người dùng biết nút vừa bấm thay đổi ra sao.",
      actions(btn_primary("atlas.html", "Sơ đồ Atlas"), btn_ghost("institute.html", "Viện nghiên cứu")))}
<section class="{SHELL}"><ol class="flex flex-col gap-md max-w-[860px]">{lis}</ol></section>
</main>"""


def page_accessibility():
    return f"""
<main id="main-accessibility" class="pb-3xl">
{hero("A11Y · I18N — TRỢ NĂNG & NGÔN NGỮ", "Tuyên bố trợ năng",
      "Kho tri thức này truy cập được bằng bàn phím hoàn toàn, tôn trọng giảm chuyển động và chế độ tương phản cao của hệ điều hành. Tiếng Việt là ngôn ngữ mặc định; tên khoa học giữ nguyên Latin.",
      actions(btn_primary("guide.html", "Hướng dẫn sử dụng"), btn_ghost("glossary.html", "Thuật ngữ")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-xl max-w-[980px]">
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Phím tắt dùng trong hệ thống</h2>
      <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted">
        <li><kbd class="px-sm py-xs rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface">Ctrl K</kbd> — Mở tìm kiếm nhanh mọi trang</li>
        <li><kbd class="px-sm py-xs rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface">Tab</kbd> — Đi qua từng nút và liên kết, vùng chạm tối thiểu 44px</li>
        <li><kbd class="px-sm py-xs rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface">Enter</kbd> — Kích hoạt điều khiển đang chọn</li>
      </ul>
    </div>
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Thử cỡ chữ ngay trên trang này</h2>
      <p class="mt-sm font-body text-body-md text-on-surface-muted">Ba mức cỡ chữ nền; lựa chọn chỉ áp dụng cho trang hiện tại trong bản demo.</p>
      <div class="mt-md flex flex-wrap gap-sm" role="group" aria-label="Chọn cỡ chữ">
        <button type="button" data-fs="100%" aria-pressed="true" class="ui-press fs-btn filter-on min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Mặc định</button>
        <button type="button" data-fs="112.5%" aria-pressed="false" class="ui-press fs-btn min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Lớn hơn</button>
        <button type="button" data-fs="125%" aria-pressed="false" class="ui-press fs-btn min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg">Rất lớn</button>
      </div>
    </div>
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Giảm chuyển động</h2>
      <p class="mt-sm font-body text-body-md text-on-surface-muted">Hệ thống tự tắt hiệu ứng trượt và phóng khi trình duyệt bật <span class="font-mono text-mono-sm">prefers-reduced-motion</span>; mọi chuyển động còn lại dưới 300ms và chỉ dùng biến đổi vị trí hoặc độ mờ.</p>
    </div>
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Báo lỗi trợ năng</h2>
      <p class="mt-sm font-body text-body-md text-on-surface-muted">Gặp rào cản khi dùng bàn phím hoặc trình đọc màn hình, gửi vào hàng đợi góp ý — đây là loại góp ý được ưu tiên xử lý trong 1 ngày làm việc.</p>
      <p class="mt-md"><a class="text-primary-strong underline font-body text-label-lg" href="feedback-queue.html">Mở hàng đợi góp ý</a></p>
    </div>
  </div>
</section>
<script>(function(){{var bs=document.querySelectorAll('.fs-btn');bs.forEach(function(b){{b.addEventListener('click',function(){{bs.forEach(function(x){{x.setAttribute('aria-pressed','false');x.classList.remove('filter-on');}});b.setAttribute('aria-pressed','true');b.classList.add('filter-on');document.documentElement.style.fontSize=b.getAttribute('data-fs');}});}});}})();</script>
</main>"""
PAGES = [
    ("diseases.html", "Bệnh lý & biện pháp phòng trừ", "Bệnh lúa và cây ăn trái ĐBSCL: tác nhân, triệu chứng, côn trùng truyền bệnh và phòng trừ IPM.", page_diseases),
    ("plants.html", "Cây trồng & thực vật ĐBSCL", "Cây trồng, cây ngập mặn và thủy sinh; chuỗi cây — sâu hại — thiên địch theo FR-19.", page_plants),
    ("ecology-web.html", "Mạng liên kết sinh thái", "Sơ đồ và bảng tương tác cây — sâu hại — thiên địch — thụ phấn tra được hai chiều.", page_ecology),
    ("media-library.html", "Thư viện ảnh mẫu vật", "Ảnh đã duyệt theo loài và nhóm sinh vật, tách bạch ảnh huấn luyện nhận diện.", page_media),
    ("stats-lab.html", "Phòng thống kê sinh học", "Thống kê mô tả, quan hệ, tương quan Pearson và đám mây điểm S-01 đến S-04.", page_stats),
    ("glossary.html", "Thuật ngữ sinh học & quy trình", "Tra cứu BR-02, BR-06, IPM, Darwin Core, EAV, synonym, vector ngay trên trang.", page_glossary),
    ("guide.html", "Hướng dẫn sử dụng", "Tra cứu, chụp ảnh, gửi quan sát, duyệt 4 mắt và tải dữ liệu trong sáu mục ngắn.", page_guide),
    ("feedback-queue.html", "Hàng đợi góp ý & báo lỗi", "Xử lý góp ý, báo lỗi dữ liệu và đề xuất sửa theo FR-109.", page_feedback),
    ("image-review.html", "Kiểm tra ảnh dataset", "Checklist 5 mục trước khi ảnh vào thư viện công khai và kho huấn luyện.", page_image_review),
    ("admin-users.html", "Quản trị người dùng", "Tài khoản, vai trò và phạm vi trạm vùng; thu hồi quyền có hiệu lực ngay.", page_admin_users),
    ("version-history.html", "Lịch sử phiên bản & khôi phục", "Diff từng trường qua các phiên bản và khôi phục thành nháp mới.", page_version_history),
    ("backbone.html", "Đồng bộ GBIF · COL · WFO", "Lịch đối chiếu tên khoa học với backbone quốc tế, không tự ghi đè bản đã duyệt.", page_backbone),
    ("taxon-edit.html", "Thêm & sửa nút phân loại", "Thêm, sửa, di chuyển nút phân loại với kiểm tra trùng tên cùng cha.", page_taxon_edit),
    ("500.html", "500 — Lỗi hệ thống", "Máy chủ gặp sự cố tạm thời; thử lại sau ít phút hoặc về trang chủ.", page_500),
    ("changelog.html", "Nhật ký cập nhật", "Lịch sử phiên bản giao diện và các thay đổi theo từng đợt phát hành.", page_changelog),
    ("accessibility.html", "Tuyên bố trợ năng", "Phím tắt, cỡ chữ, giảm chuyển động và cách báo lỗi trợ năng.", page_accessibility),
]

SKIP_STYLE = (
    "<style>.skip{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}"
    ".skip:focus{left:8px;top:8px;width:auto;height:auto;padding:10px 16px;z-index:99;"
    "background:#0D6847;color:#FFFFFF;border-radius:8px}</style></head>"
)


def main():
    out_dir = os.path.join(ROOT, "pages")
    for fname, title, desc, fn in PAGES:
        body = fn()
        body = body.replace("<th class=", '<th scope="col" class=')
        m = re.search(r'<main id="([^"]+)"', body)
        main_id = m.group(1) if m else "main-content"
        head = PREFIX.replace("</head>", SKIP_STYLE, 1)
        head = re.sub(r"<title>.*?</title>", f"<title>{title} — Biosphere Wiki ĐBSCL</title>", head, count=1)
        head = head.replace(
            "</head>",
            f'<meta name="description" content="{desc}">\n</head>',
            1,
        )
        suffix = SUFFIX.replace(
            "<header",
            f'<a class="skip" href="#{main_id}">Bỏ qua điều hướng, tới nội dung chính</a>\n  <header',
            1,
        )
        html = head + body.strip() + "\n\n  " + suffix
        path = os.path.join(out_dir, fname)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(html)
        print("wrote", fname, len(html))
    print("TOTAL", len(PAGES), "pages")


if __name__ == "__main__":
    main()


