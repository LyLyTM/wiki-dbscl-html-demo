#!/usr/bin/env python3
"""Đợt mở rộng v2.5: 16 page P120-P135, dùng chung khung/helper của build_pages.py.

Tránh trùng slug với đợt song song (field-trips, import-data, plant-detail...).
Mã P120+ để không chạm P49-P119 của các đợt khác. Ghi đè idempotent.
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_pages as B

ROOT = B.ROOT
SHELL = B.SHELL
icon = B.icon
chip = B.chip


def breadcrumb(crumbs):
    parts = ['<a href="../index.html" class="hover:text-primary-strong underline">Trang chủ</a>']
    for label, href in crumbs[:-1]:
        parts.append(f'<a href="{href}" class="hover:text-primary-strong underline">{label}</a>')
    parts.append(f'<span aria-current="page" class="text-on-surface font-medium">{crumbs[-1][0]}</span>')
    return (
        f'<nav aria-label="Đường dẫn" class="font-body text-label-sm text-on-surface-muted {SHELL} pt-lg">'
        + " &nbsp;/&nbsp; ".join(parts) + "</nav>"
    )


def related(items):
    cards = "".join(
        f'<a href="{href}" class="ui-press block rounded-xl border border-outline bg-surface-card p-lg hover:border-primary transition-colors">'
        f'<p class="font-body text-label-lg text-on-surface">{t}</p>'
        f'<p class="mt-xs font-body text-body-md text-on-surface-muted">{d}</p></a>'
        for t, d, href in items
    )
    return f"""
<section class="{SHELL} mt-3xl">
  <h2 class="font-headline text-headline-md text-on-surface mb-lg">Trang liên quan</h2>
  <div class="grid grid-auto-fit gap-lg">{cards}</div>
</section>"""


def hero2(crumbs, kicker, title, lead, actions_html=""):
    return breadcrumb(crumbs) + B.hero(kicker, title, lead, actions_html)


def meter(label, pct, note=""):
    return (
        f'<div><div class="flex items-baseline justify-between gap-md">'
        f'<p class="font-body text-label-lg text-on-surface">{label}</p>'
        f'<p class="font-body text-label-lg text-on-surface tabular-nums">{pct}%</p></div>'
        f'<div class="mt-xs h-3 rounded-full bg-surface border border-outline overflow-hidden" role="img" aria-label="{label}: {pct} phần trăm">'
        f'<div class="h-full bg-primary" style="width:{pct}%"></div></div>'
        + (f'<p class="mt-xs font-body text-label-sm text-on-surface-muted">{note}</p>' if note else "")
        + "</div>"
    )


def write_page(fname, title, desc, main_html):
    PREFIX, SUFFIX = B.PREFIX, B.SUFFIX
    body = main_html.replace("<th class=", '<th scope="col" class=')
    m = re.search(r'<main id="([^"]+)"', body)
    main_id = m.group(1) if m else "main-content"
    head = PREFIX.replace("</head>", B.SKIP_STYLE, 1)
    head = re.sub(r"<title>.*?</title>", f"<title>{title} — Biosphere Wiki ĐBSCL</title>", head, count=1)
    head = head.replace("</head>", f'<meta name="description" content="{desc}">\n</head>', 1)
    suffix = SUFFIX.replace(
        "<header",
        f'<a class="skip" href="#{main_id}">Bỏ qua điều hướng, tới nội dung chính</a>\n  <header',
        1,
    )
    html = head + body.strip() + "\n\n  " + suffix
    with open(os.path.join(ROOT, "pages", fname), "w", encoding="utf-8", newline="\n") as f:
        f.write(html)
    print("wrote", fname, len(html))
def page_privacy():
    rows = [
        ("Tài khoản", "Email hoặc số điện thoại, họ tên, vai trò", "Đăng nhập, phân quyền, thông báo duyệt bài", "Đến khi xóa tài khoản"),
        ("Quan sát thực địa", "Loài, ảnh, tọa độ GPS gốc, ghi chú", "Vào hàng đợi duyệt; tọa độ loài nhạy cảm được làm mờ khi công khai", "Bản đã duyệt lưu dài hạn; nháp xóa theo yêu cầu"),
        ("Thiết bị & API", "Khóa API (dạng băm), nhật ký gọi API", "Xác thực trạm Jetson, chống lạm dụng khóa", "Theo hạn khóa; log tuân thủ"),
        ("Trình duyệt (demo)", "Bộ sưu tập, sổ hiện trường, vai trò xem trước", "Lưu ngay trên máy của bạn; không gửi máy chủ ở bản demo HTML", "Xóa tay bằng nút trong trang"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{a}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{b}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td>'
        f'<td class="py-md font-body text-body-md text-on-surface-muted">{d}</td></tr>'
        for a, b, c, d in rows
    )
    return f"""
<main id="main-privacy" class="pb-3xl">
{hero2([("Cộng đồng", "community.html"), ("Chính sách riêng tư", "privacy.html")],
      "PRIVACY — QUYỀN RIÊNG TƯ", "Chính sách quyền riêng tư",
      "Trang này nói rõ dữ liệu nào được thu, để làm gì và quyền của bạn với nó. Áp dụng cho cả bản demo HTML: phần lưu trên trình duyệt không rời khỏi máy bạn.",
      B.actions(B.btn_primary("terms.html", "Điều khoản sử dụng"), B.btn_ghost("accessibility.html", "Tuyên bố trợ năng")))}
<section class="{SHELL}">
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[820px]"><caption class="sr-only">Dữ liệu thu thập, mục đích và thời hạn lưu</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Nhóm dữ liệu</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Thu thập</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Mục đích</th><th class="py-md font-body text-label-lg text-on-surface">Thời hạn</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <div class="mt-3xl grid grid-cols-1 md:grid-cols-2 gap-xl max-w-[980px]">
    <div class="rounded-xl border border-outline bg-surface-card p-xl"><h2 class="font-title text-title-lg text-on-surface">Quyền của bạn</h2>
      <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
        <li>Xem và tải toàn bộ dữ liệu cá nhân của mình;</li>
        <li>Yêu cầu sửa hoặc xóa tài khoản và quan sát nháp;</li>
        <li>Rút hồ sơ khỏi bảng xếp hạng công khai bất cứ lúc nào;</li>
        <li>Từ chối tọa độ chính xác được hiển thị công khai với loài nhạy cảm.</li></ul></div>
    <div class="rounded-xl border border-outline bg-surface-card p-xl"><h2 class="font-title text-title-lg text-on-surface">Điều chúng tôi không làm</h2>
      <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
        <li>Không bán dữ liệu cá nhân hay nhật ký thiết bị;</li>
        <li>Không dùng ảnh huấn luyện làm ảnh tra cứu công khai khi chưa qua kiểm tra;</li>
        <li>Không tự duyệt nội dung của chính người nhập (BR-06);</li>
        <li>Không ghi đè dữ liệu đã duyệt bằng hệ thống tự động.</li></ul></div>
  </div>
  <p class="mt-xl font-body text-body-md text-on-surface-muted">Hiệu lực: bản demo v2.5. Yêu cầu về dữ liệu cá nhân gửi qua hàng đợi góp ý, chọn loại “Quyền riêng tư”.</p>
</section>
{related([("Điều khoản sử dụng", "Quy tắc truy cập, đóng góp và giấy phép dữ liệu.", "terms.html"), ("Tuyên bố trợ năng", "Phím tắt, cỡ chữ và liên hệ báo lỗi trợ năng.", "accessibility.html"), ("Hàng đợi góp ý", "Gửi yêu cầu riêng tư được ưu tiên xử lý.", "feedback-queue.html")])}
</main>"""


def page_terms():
    clauses = [
        ("1. Nội dung đã duyệt mới công khai", "Khách chỉ xem nội dung Đã duyệt (BR-02). Nội dung Nháp và Chờ duyệt thuộc về người gửi cho đến khi được duyệt."),
        ("2. Đóng góp và kiểm duyệt 4 mắt", "Người gửi giữ quyền với ảnh và ghi chép của mình theo giấy phép ghi trên trang. Người duyệt phải khác người nhập (BR-06); quyết định từ chối phải kèm lý do có thể xem lại trong AuditLog."),
        ("3. Tọa độ nhạy cảm", "Tọa độ chính xác của loài Sách Đỏ (CR/EN/VU) được làm mờ lưới 5×5 km khi hiển thị công khai. Nghi ngờ lộ tọa độ: báo ngay qua hàng đợi góp ý."),
        ("4. Tải dữ liệu", "Chỉ nội dung đã duyệt mới được xuất Darwin Core (BR-17). Ảnh huấn luyện mô hình tách bạch với thư viện tra cứu và không suy ra ngược danh tính người chụp ngoài hồ sơ công khai."),
        ("5. Khóa API và thiết bị", "Khóa chỉ đọc metadata theo phạm vi được cấp (BR-05). Lộ khóa phải thu hồi ngay; nhật ký gọi API phục vụ kiểm toán, không dùng bán hàng."),
        ("6. Trách nhiệm nội dung", "Tên khoa học, biện pháp phòng trừ mang tính tham khảo chuyên môn; quyết định canh tác tại ruộng do người trồng và khuyến nông địa phương chịu trách nhiệm cuối."),
    ]
    items = "".join(
        f'<li class="rounded-xl border border-outline bg-surface-card p-lg"><h2 class="font-title text-title-md text-on-surface">{t}</h2>'
        f'<p class="mt-xs font-body text-body-md text-on-surface-muted max-w-[76ch]">{d}</p></li>'
        for t, d in clauses
    )
    return f"""
<main id="main-terms" class="pb-3xl">
{hero2([("Cộng đồng", "community.html"), ("Điều khoản sử dụng", "terms.html")],
      "TERMS — ĐIỀU KHOẢN", "Điều khoản sử dụng",
      "Sáu điều khoản chi phối mọi trang trong hệ thống — từ lúc bạn đăng nhập đến lúc tải một gói Darwin Core.",
      B.actions(B.btn_primary("privacy.html", "Chính sách riêng tư"), B.btn_ghost("guide.html", "Cách dùng đúng quy trình")))}
<section class="{SHELL}"><ol class="flex flex-col gap-md max-w-[880px]">{items}</ol>
<p class="mt-xl font-body text-body-md text-on-surface-muted">Thay đổi điều khoản sẽ có dòng mới trong <a class="text-primary-strong underline" href="changelog.html">Nhật ký cập nhật</a> trước khi áp dụng.</p></section>
{related([("Quy trình duyệt 4 mắt", "Luồng Nháp → Chờ duyệt → Đã duyệt kèm SLA.", "multi-approve.html"), ("Hướng dẫn sử dụng", "Sáu việc thường làm, mỗi việc một mục.", "guide.html"), ("Giấy phép dữ liệu", "Cách trích dẫn và tái sử dụng bộ dữ liệu mở.", "data.html")])}
</main>"""
def page_invasive():
    data = [
        ("Lục bình", "Eichhornia crassipes", "Thủy sinh trôi nổi · Kênh rạch, ao hồ toàn ĐBSCL", "g3", "warning", "species.html?id=luc-binh", 90),
        ("Ốc bươu vàng", "Pomacea canaliculata", "Ốc nước ngọt gốc Nam Mỹ · Ruộng lúa mùa nước nổi", "g2", "snail", "invasive.html", 75),
        ("Cây mai dương (trinh nữ thân gỗ)", "Mimosa pigra", "Cây bụi ngập nước · Bờ kênh, đất hoang ven sông", "g4", "forest", "invasive.html", 65),
        ("Ráy dại lan kênh", "Colocasia esculenta (dạng dại)", "Thủy sinh bờ kênh · Lấn mặt nước ruộng ít canh tác", "g1", "grass", "invasive.html", 45),
    ]
    cards = ""
    for n, la, m, a, i, h, pct in data:
        cards += (
            f'<article class="bg-surface-card border border-outline rounded-xl p-lg flex flex-col gap-md">'
            f'<div class="art {a} h-28 flex items-center justify-center" style="border-radius:10px">{icon(i)}</div>'
            f'<div><h3 class="font-title text-title-lg text-on-surface"><a href="{h}" class="hover:text-primary-strong">{n}</a></h3>'
            f'<p class="font-body text-body-md italic text-on-surface-muted">{la}</p>'
            f'<p class="font-body text-body-md text-on-surface-muted">{m}</p></div>'
            + meter("Mức độ lấn chiếm ghi nhận", pct)
            + f'<p class="mt-auto"><a href="{h}" class="text-primary-strong underline font-body text-label-lg">Hồ sơ loài →</a></p></article>'
        )
    return f"""
<main id="main-invasive" class="pb-3xl">
{hero2([("Tra cứu", "explore.html"), ("Loài xâm lấn", "invasive.html")],
      "LOÀI XÂM LẤN — ĐBSCL", "Loài xâm lấn cần theo dõi",
      "Không phải loài ngoại lai nào cũng xấu — chỉ những loài lấn chiếm sinh cảnh, hại mùa màng mới vào danh sách theo dõi. Thanh mức độ thể hiện số điểm ghi nhận lấn chiếm trong kho, không phải đánh giá toàn vùng.",
      B.actions(B.btn_primary("alerts.html", "Cảnh báo dịch hại"), B.btn_ghost("plants.html", "Cây bản địa thay thế")))}
<section class="{SHELL}"><div class="grid grid-auto-fit gap-lg">{cards}</div>
<div class="mt-3xl rounded-xl border border-outline bg-surface-card p-xl max-w-[880px]">
  <h2 class="font-title text-title-lg text-on-surface">Thấy loài lạ ngoài đồng?</h2>
  <p class="mt-sm font-body text-body-md text-on-surface-muted">Chụp ảnh kèm vị trí và gửi quan sát — đội kiểm duyệt phân loại mức độ trước khi đưa vào danh sách này. Tuyệt đối không tự ý thả loài lạ ra kênh rạch.</p>
  <p class="mt-md"><a class="text-primary-strong underline font-body text-label-lg" href="contribute.html">Gửi quan sát loài lạ →</a></p>
</div></section>
{related([("Cảnh báo dịch hại", "Vùng nóng và ngưỡng phòng trừ theo vụ.", "alerts.html"), ("Mạng liên kết sinh thái", "Loài xâm lấn chèn vào chuỗi ký chủ — thiên địch thế nào.", "ecology-web.html"), ("Sinh cảnh ĐBSCL", "Nơi các loài này dễ lấn chiếm nhất.", "habitat.html")])}
</main>"""


def page_pollinators():
    data = [
        ("Ong mật nội", "Apis cerana", "Thụ phấn chính cho xoài, quýt, hoa tràm mùa khô", "g1", "hive", "pollinators.html"),
        ("Bướm vàng", "Eurema hecabe", "Thụ phấn phụ cho cây họ đậu và cây dại bờ ruộng", "g2", "flutter_dash", "pollinators.html"),
        ("Ong vò vẽ săn mồi", "Vespa spp.", "Vừa thụ phấn vừa bắt sâu hại nhỏ trên vườn cây", "g3", "bug_report", "pollinators.html"),
        ("Bọ hoa ăn phấn", "Nhóm côn trùng cánh cứng nhỏ", "Thụ phấn hoa sen, hoa lục bình mặt nước lặng", "g4", "eco", "pollinators.html"),
    ]
    cards = "".join(B.taxon_card(n, la, m, h, art=a, ic=i) for n, la, m, a, i, h in data)
    return f"""
<main id="main-pollinators" class="pb-3xl">
{hero2([("Tra cứu", "explore.html"), ("Thụ phấn", "pollinators.html")],
      "THỤ PHẤN — BẠN CỦA HOA", "Côn trùng thụ phấn &amp; vườn thân thiện",
      "Một phần ba sản lượng trái cây ĐBSCL dựa vào thụ phấn nhờ côn trùng. Trang này nhận diện nhóm bạn của hoa và cách giữ chúng quanh vườn mà không cần mua thêm gì.",
      B.actions(B.btn_primary("plants.html", "Cây cần thụ phấn"), B.btn_ghost("ecology-web.html", "Mạng liên kết")))}
<section class="{SHELL}"><div class="grid grid-auto-fit gap-lg">{cards}</div>
<div class="mt-3xl grid grid-cols-1 md:grid-cols-2 gap-xl max-w-[980px]">
  <div class="rounded-xl border border-outline bg-surface-card p-xl"><h2 class="font-title text-title-lg text-on-surface">Giữ thụ phấn quanh vườn</h2>
    <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
      <li>Để một góc bờ rào hoa dại nở quanh năm, cắt tỉa sau khi hoa tàn;</li>
      <li>Phun thuốc buổi chiều tối khi ong đã về tổ, tránh ngày hoa nở rộ;</li>
      <li>Đặt chậu nước nông có viên sỏi cho ong uống trong mùa khô;</li>
      <li>Đừng đốt bờ cỏ vào giữa mùa hoa tràm và mùa xoài ra hoa.</li></ul></div>
  <div class="rounded-xl border border-outline bg-surface-card p-xl"><h2 class="font-title text-title-lg text-on-surface">Đếm nhanh trong 5 phút</h2>
    <p class="mt-md font-body text-body-md text-on-surface-muted">Đứng yên cạnh một cây đang hoa, ghi mọi côn trùng chạm hoa trong 5 phút, lặp lại 3 lần trong ngày. Gửi kết quả vào sổ hiện trường — bộ số nhỏ này quý hơn suy đoán.</p>
    <p class="mt-md"><a class="text-primary-strong underline font-body text-label-lg" href="field-notebook.html">Mở sổ hiện trường →</a></p></div>
</div></section>
{related([("Cây trồng ĐBSCL", "Xoài, quýt, sầu riêng — cây nào cần thụ phấn.", "plants.html"), ("Mạng liên kết sinh thái", "Thụ phấn nằm ở mắt xích nào trong chuỗi.", "ecology-web.html"), ("Thiên địch", "Ong ký sinh, nhện sói — bạn nữa của ruộng lúa.", "species.html?id=ong-ky-sinh")])}
</main>"""
def page_protected():
    areas = [
        ("Vườn quốc gia Tràm Chim", "Đồng Tháp", "Đồng cỏ ngập nước theo mùa lũ · Sếu đầu đỏ phương Đông", "g1", "water_lily"),
        ("VQG U Minh Thượng", "An Giang (Kiên Giang cũ)", "Rừng tràm trên đất than bùn · Dơi, chim nước, cá đồng", "g2", "forest"),
        ("VQG Đất Mũi", "Cà Mau", "Rừng ngập mặn cực Nam · Đước, mắm, vọp càng đỏ", "g3", "waves"),
        ("Khu bảo tồn Lung Ngọc Hoàng", "TP. Cần Thơ (Hậu Giang cũ)", "Đồng cỏ phèn ngập theo triều · Cò, sen súng", "g4", "grass"),
        ("VQG Phú Quốc", "An Giang (Kiên Giang cũ)", "Rừng nguyên sinh đảo · Sao biển, khỉ đuôi dài", "g2", "island"),
    ]
    cards = "".join(
        f'<article class="bg-surface-card border border-outline rounded-xl overflow-hidden">'
        f'<div class="art {a} h-36 flex items-center justify-center" style="border-radius:0">{icon(i)}</div>'
        f'<div class="p-lg"><h3 class="font-title text-title-lg text-on-surface">{n}</h3>'
        f'<p class="font-body text-label-sm text-primary-strong">{p}</p>'
        f'<p class="mt-xs font-body text-body-md text-on-surface-muted">{d}</p>'
        f'<p class="mt-md"><a href="map.html" class="text-primary-strong underline font-body text-label-lg">Xem trên bản đồ →</a></p></div></article>'
        for n, p, d, a, i in areas
    )
    return f"""
<main id="main-protected" class="pb-3xl">
{hero2([("Tra cứu", "habitat.html"), ("Khu bảo tồn", "protected-areas.html")],
      "KHU BẢO TỒN & VQG — ĐBSCL", "Khu bảo tồn &amp; vườn quốc gia",
      "Năm lá phổi xanh của đồng bằng: mỗi khu giữ một mảnh sinh cảnh gốc — đồng cỏ lũ, rừng tràm than bùn, rừng ngập mặn cực Nam. Tọa độ loài quý hiếm trong các khu này được làm mờ khi hiển thị công khai.",
      B.actions(B.btn_primary("map.html", "Bản đồ 5 đơn vị"), B.btn_ghost("habitat.html", "Sinh cảnh ĐBSCL")))}
<section class="{SHELL}"><div class="grid grid-auto-fit gap-lg">{cards}</div>
<p class="mt-xl font-body text-body-md text-on-surface-muted">Đi thực địa trong khu bảo tồn: xin phép ban quản lý, đi theo đường mòn, không thu mẫu khi chưa có giấy phép. Sự kiện BioBlitz công khai được tổ chức theo đợt — xem <a class="text-primary-strong underline" href="events.html">trang Sự kiện</a>.</p></section>
{related([("Bản đồ quan sát", "Điểm ghi nhận quanh các khu bảo tồn.", "map.html"), ("Sách Đỏ IUCN", "Loài quý hiếm được bảo vệ tọa độ.", "redlist.html"), ("Trạm thực địa", "Nút quan trắc và bẫy đèn tự động.", "stations.html")])}
</main>"""


def page_models():
    rows = [
        ("yolo-dbscl v3.2", "312 label", "12/2026", "Đang chạy tại 6 trạm", "amber"),
        ("yolo-dbscl v3.1", "298 label", "09/2026", "Dự phòng, chờ rút hẳn", "muted"),
        ("yolo-dbscl v3.0", "260 label", "05/2026", "Đã lưu trữ", "muted"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{v}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted tabular-nums">{l}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted tabular-nums">{d}</td>'
        f'<td class="py-md pr-md">{chip(s, t)}</td>'
        f'<td class="py-md"><a class="text-primary-strong underline" href="api-portal.html">Đặc tả nhãn → loài</a></td></tr>'
        for v, l, d, s, t in rows
    )
    maps = [
        ("label_0042", "Rầy nâu · Nilaparvata lugens", "0,94"),
        ("label_0117", "Sâu cuốn lá nhỏ · Cnaphalocrocis medinalis", "0,91"),
        ("label_0203", "Nhện sói · Pardosa pseudoannulata", "0,88"),
    ]
    mtrs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-mono text-mono-sm text-primary-strong">{a}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface">{b}</td>'
        f'<td class="py-md font-body text-body-md text-on-surface tabular-nums">{c}</td></tr>'
        for a, b, c in maps
    )
    return f"""
<main id="main-models" class="pb-3xl">
{hero2([("AI & Dữ liệu", "data.html"), ("Phiên bản mô hình", "model-versions.html")],
      "FR-44 · MODEL VERSION — JETSON", "Phiên bản mô hình &amp; ánh xạ nhãn",
      "Mỗi trạm Jetson chạy một phiên bản mô hình với bảng nhãn riêng: nhãn máy → loài trong kho. Đổi phiên bản là đổi cả bảng ánh xạ, nên đồng bộ luôn đi kèm kiểm tra chéo.",
      B.actions(B.btn_primary("api-portal.html", "Cổng API"), B.btn_ghost("stations.html", "Trạng thái trạm")))}
<section class="{SHELL}">
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[820px]"><caption class="sr-only">Các phiên bản mô hình nhận diện và trạng thái triển khai</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Phiên bản</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Số nhãn</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Phát hành</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Triển khai</th><th class="py-md font-body text-label-lg text-on-surface">Ánh xạ</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <h2 class="mt-3xl mb-lg font-headline text-headline-md text-on-surface">Ánh xạ mẫu · v3.2</h2>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg max-w-[880px]">
    <table class="w-full min-w-[620px]"><caption class="sr-only">Ví dụ ánh xạ nhãn máy sang loài cùng độ tin cậy tối thiểu</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Nhãn máy</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Loài trong kho</th><th class="py-md font-body text-label-lg text-on-surface">Ngưỡng tin cậy</th></tr></thead>
    <tbody>{mtrs}</tbody></table>
  </div>
  <div data-role-min="admin" class="mt-xl rounded-xl border border-outline bg-surface-card p-lg max-w-[880px]">
    <h3 class="font-title text-title-lg text-on-surface">Đẩy v3.2 xuống các trạm (Admin)</h3>
    <p class="mt-xs font-body text-body-md text-on-surface-muted">Gửi kèm snapshot nhãn offline để trạm chạy tiếp khi mất mạng; trạm xác nhận lại trước khi phiên bản cũ bị rút.</p>
    <button type="button" id="mv-push" class="ui-press mt-md inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Đẩy phiên bản &amp; snapshot</button>
    <p id="mv-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted"></p>
  </div>
</section>
<script>(function(){{document.getElementById('mv-push').addEventListener('click',function(){{document.getElementById('mv-status').textContent='Đã xếp hàng đẩy v3.2 + snapshot 312 nhãn xuống 6 trạm (demo). Trạm chậm nhất xác nhận trong 24 giờ.';}});}})();</script>
{related([("Cổng API & SDK", "Đặc tả đọc metadata theo nhãn.", "api-portal.html"), ("Trạm & cảm biến", "Jetson Orin Nano tại từng trạm.", "stations.html"), ("Giám sát quota AI", "Ngân sách và định tuyến mô hình.", "quota-ai.html")])}
</main>"""
def page_dna():
    return f"""
<main id="main-dna" class="pb-3xl">
{hero2([("Tra cứu", "explore.html"), ("Mã vạch DNA", "dna-barcode.html")],
      "DNA BARCODE — COI 658BP", "Mã vạch DNA nhận diện loài",
      "Khi hình thái gây nhầm (trứng, ấu trùng, mẫu nát), một đoạn gen COI ngắn đủ để đối chiếu với thư viện tham chiếu. Bản demo tra theo mã mẫu có sẵn — phòng thí nghiệm thật gửi mẫu vật lý để giải trình tự.",
      B.actions(B.btn_primary("identify.html", "Nhận diện bằng ảnh"), B.btn_ghost("taxonomy.html", "Cây phân loại")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start max-w-[1040px]">
    <form id="dna-form" class="rounded-xl border border-outline bg-surface-card p-xl" novalidate>
      <h2 class="font-title text-title-lg text-on-surface">Tra cứu mẫu</h2>
      <p class="mt-xs font-body text-body-md text-on-surface-muted">Nhập mã mẫu, ví dụ <span class="font-mono">DBSCL-DNA-001</span> (rầy nâu) hoặc <span class="font-mono">DBSCL-DNA-002</span> (bọ xít hôi).</p>
      <label class="block mt-lg"><span class="font-body text-label-lg text-on-surface">Mã mẫu</span>
        <input id="dna-code" required type="text" placeholder="DBSCL-DNA-…" autocomplete="off" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md font-mono uppercase"></label>
      <button type="submit" class="ui-press mt-lg inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Đối chiếu trình tự</button>
      <div id="dna-result" role="status" class="mt-lg"></div>
    </form>
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Đọc kết quả thế nào</h2>
      <ul class="mt-md flex flex-col gap-md">
        <li><strong class="text-on-surface font-body text-label-lg">≥ 99% khớp</strong><span class="block font-body text-body-md text-on-surface-muted">Khớp loài tham chiếu — đủ để gắn vào hồ sơ quan sát kèm ảnh.</span></li>
        <li><strong class="text-on-surface font-body text-label-lg">97–99%</strong><span class="block font-body text-body-md text-on-surface-muted">Cùng chi, có thể khác loài; cần thêm hình thái.</span></li>
        <li><strong class="text-on-surface font-body text-label-lg">&lt; 97%</strong><span class="block font-body text-body-md text-on-surface-muted">Chưa có trong thư viện tham chiếu — ứng viên loài mới cho khu vực, gửi chuyên gia.</span></li>
      </ul>
      <p class="mt-md font-body text-body-md text-on-surface-muted">Ngưỡng trên là quy ước triển khai của kho, không phải chân lý sinh học; kết quả cuối cùng luôn qua người duyệt.</p>
    </div>
  </div>
</section>
<script>(function(){{var DB={{"DBSCL-DNA-001":{{name:"Rầy nâu",latin:"Nilaparvata lugens",hit:"99,4%",n:643,art:"g1"}},"DBSCL-DNA-002":{{name:"Bọ xít hôi",latin:"Leptocorisa acuta",hit:"99,1%",n:658,art:"g2"}},"DBSCL-DNA-003":{{name:"Sâu cuốn lá nhỏ",latin:"Cnaphalocrocis medinalis",hit:"98,7%",n:652,art:"g3"}}}};document.getElementById('dna-form').addEventListener('submit',function(e){{e.preventDefault();var v=document.getElementById('dna-code').value.trim().toUpperCase(),r=document.getElementById('dna-result'),h=DB[v];r.innerHTML=h?'<div class="rounded border border-primary bg-surface px-md py-md"><p class="font-body text-body-md text-on-surface"><strong>Khớp cao: '+h.name+'</strong> · <em>'+h.latin+'</em></p><p class="mt-xs font-body text-body-md text-on-surface-muted">Độ khớp '+h.hit+' trên '+h.n+' bp COI. Xem hồ sơ <a class="text-primary-strong underline" href="explore.html">trong danh mục</a>.</p></div>':'<p class="rounded border border-error bg-surface px-md py-md font-body text-body-md text-on-surface"><strong>Chưa có mẫu này trong thư viện demo.</strong> Thử DBSCL-DNA-001 đến 003.</p>';}});}})();</script>
{related([("Nhận diện bằng ảnh", "Đường nhanh khi mẫu còn nguyên vẹn.", "identify.html"), ("Cây phân loại", "Vị trí loài sau khi khớp DNA.", "taxonomy.html"), ("Đồng bộ backbone", "Tên khớp trình tự được đối chiếu GBIF định kỳ.", "backbone.html")])}
</main>"""


def page_sound():
    items = [
        ("Nhái bầu kêu đầu mùa nước", "Âm: đêm mưa đầu vụ · Đồng Tháp", 14, "g1"),
        ("Dế mèn gáy trên bờ cỏ", "Âm: liên tục, tần cao · Bờ ruộng lúa", 9, "g2"),
        ("Ve sầu mùa khô trên tràm", "Âm: chói, theo đợt nóng · Rừng tràm An Giang", 18, "g3"),
        ("Chim nước kêu lúc sẩm tối", "Âm: từng đàn bay qua đồng lũ · Tràm Chim", 11, "g4"),
    ]
    cards = ""
    for i, (t, d, bars, a) in enumerate(items):
        wave = "".join(f'<span class="inline-block w-1.5 rounded bg-primary" style="height:{6 + ((j * 7 + i * 3) % 5) * 5}px"></span>' for j in range(bars))
        cards += (
            f'<article class="rounded-xl border border-outline bg-surface-card p-lg">'
            f'<div class="art {a} h-24 flex items-center justify-center" style="border-radius:10px">{icon("graphic_eq")}</div>'
            f'<h3 class="mt-md font-title text-title-md text-on-surface">{t}</h3>'
            f'<p class="font-body text-label-sm text-on-surface-muted">{d}</p>'
            f'<p class="mt-md flex items-end gap-1 h-10" aria-hidden="true">{wave}</p>'
            f'<button type="button" class="ui-press snd-btn mt-md inline-flex items-center justify-center px-md py-xs min-h-11 rounded bg-primary text-on-primary font-body text-label-lg" data-state="Nghe mô phỏng (30 giây)" aria-pressed="false">Nghe mô phỏng</button>'
            f'<span class="snd-state ml-sm font-body text-label-sm text-on-surface-muted" role="status"></span></article>'
        )
    return f"""
<main id="main-sound" class="pb-3xl">
{hero2([("Tra cứu", "media-library.html"), ("Thư viện âm thanh", "sound-library.html")],
      "THƯ VIỆN ÂM THANH — FIELD RECORDING", "Thư viện âm thanh đồng ruộng",
      "Nhiều loài được nhận diện bằng tiếng trước khi thấy mặt: nhái bầu báo mùa nước, dế mèn báo bờ cỏ khỏe. Nút nghe trong demo là mô phỏng trạng thái phát — bản thật gắn tệp ghi âm đã duyệt kèm thông số thu.",
      B.actions(B.btn_primary("field-notebook.html", "Ghi quan sát kèm âm"), B.btn_ghost("media-library.html", "Thư viện ảnh")))}
<section class="{SHELL}"><div class="grid grid-auto-fit gap-lg">{cards}</div>
<div class="mt-3xl rounded-xl border border-outline bg-surface-card p-xl max-w-[880px]">
  <h2 class="font-title text-title-lg text-on-surface">Thu âm bằng điện thoại cho chuẩn</h2>
  <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
    <li>Tắt gió: quay lưng về hướng gió, che micro bằng tay hờ;</li>
    <li>Đứng cách nguồn 1–2 m, bấm ghi trước 5 giây im lặng để làm mốc;</li>
    <li>Ghi kèm lời nói: ngày, địa điểm, loài nghi ngờ — chính lời này đi vào sổ hiện trường;</li>
    <li>Gửi kèm ảnh sinh cảnh, đừng gửi âm đã cắt ghép.</li></ul>
</div></section>
<script>(function(){{document.querySelectorAll('.snd-btn').forEach(function(b){{b.addEventListener('click',function(){{var on=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!on));b.textContent=on?'Nghe mô phỏng':'Tạm dừng';var s=b.parentElement.querySelector('.snd-state');s.textContent=on?'':'Đang phát mô phỏng — bản demo HTML chưa gắn tệp âm thật.';}});}});}})();</script>
{related([("Thư viện ảnh mẫu vật", "Hình và tiếng của cùng một loài.", "media-library.html"), ("Sổ hiện trường", "Ghi quan sát kèm đoạn âm tại chỗ.", "field-notebook.html"), ("Mùa vụ sinh học", "Loài nào kêu vào mùa nào.", "season.html")])}
</main>"""
def page_specimen_qr():
    return f"""
<main id="main-specimen-qr" class="pb-3xl">
{hero2([("Tra cứu", "herbarium.html"), ("Xác minh mẫu vật", "specimen-qr.html")],
      "SPECIMEN QR — NHÃN TIÊU BẢN", "Xác minh mẫu vật bằng mã",
      "Mỗi tiêu bản ép khô hay mẫu côn trùng ghim đều mang một mã: quét QR trên nhãn hoặc nhập mã để mở đúng hồ sơ — người thu, ngày thu, nơi lưu. Nhãn mờ mã thì nhập tay ở đây.",
      B.actions(B.btn_primary("herbarium.html", "Thư viện tiêu bản"), B.btn_ghost("certificates.html", "Xác minh chứng nhận")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start max-w-[1040px]">
    <form id="qr-form" class="rounded-xl border border-outline bg-surface-card p-xl" novalidate>
      <h2 class="font-title text-title-lg text-on-surface">Nhập mã tiêu bản</h2>
      <p class="mt-xs font-body text-body-md text-on-surface-muted">Ví dụ <span class="font-mono">DBSCL-HB-0148</span> (sen hồng) hoặc <span class="font-mono">DBSCL-IN-0042</span> (rầy nâu).</p>
      <label class="block mt-lg"><span class="font-body text-label-lg text-on-surface">Mã trên nhãn</span>
        <input id="qr-code" required type="text" placeholder="DBSCL-…" autocomplete="off" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md font-mono uppercase"></label>
      <button type="submit" class="ui-press mt-lg inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Mở hồ sơ mẫu</button>
      <div id="qr-result" role="status" class="mt-lg"></div>
    </form>
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Nhãn mẫu chuẩn gồm</h2>
      <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
        <li>Mã QR + mã chữ đọc được khi QR mờ;</li>
        <li>Tên khoa học và tên Việt của mẫu;</li>
        <li>Người thu, ngày thu, địa điểm theo Darwin Core;</li>
        <li>Nơi lưu giữ và số tủ/khay;</li>
        <li>Giấy phép thu mẫu nếu thu trong khu bảo tồn.</li></ul>
      <button type="button" onclick="window.print()" class="ui-press mt-lg inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-surface border border-outline font-body text-label-lg hover:border-primary">In nhãn mẫu</button>
    </div>
  </div>
</section>
<script>(function(){{var DB={{"DBSCL-HB-0148":{{n:"Sen hồng",l:"Nelumbo nucifera",w:"Trần Thị Bé Ba",d:"08/2026",s:"Đồng Tháp — đầm sen, lưu tại Herbarium CTU, tủ H-14"}},"DBSCL-IN-0042":{{n:"Rầy nâu",l:"Nilaparvata lugens",w:"Nguyễn Minh Khoa",d:"02/2026",s:"An Giang — ruộng lúa, lưu tại Phòng Côn trùng, khay 07"}}}};document.getElementById('qr-form').addEventListener('submit',function(e){{e.preventDefault();var v=document.getElementById('qr-code').value.trim().toUpperCase(),r=document.getElementById('qr-result'),h=DB[v];r.innerHTML=h?'<div class="rounded border border-primary bg-surface px-md py-md"><p class="font-body text-body-md text-on-surface"><strong>'+h.n+'</strong> · <em>'+h.l+'</em></p><p class="mt-xs font-body text-body-md text-on-surface-muted">Người thu: '+h.w+' · Ngày thu: '+h.d+'<br>'+h.s+'</p></div>':'<p class="rounded border border-error bg-surface px-md py-md font-body text-body-md text-on-surface"><strong>Không thấy mẫu này.</strong> Kiểm tra lại tiền tố HB (tiêu bản cây) hay IN (côn trùng).</p>';}});}})();</script>
{related([("Thư viện tiêu bản Herbarium", "Toàn bộ mẫu ép khô trong kho.", "herbarium.html"), ("Mã vạch DNA", "Mẫu nát hình thái thì đối chiếu gen.", "dna-barcode.html"), ("Chứng nhận đóng góp", "Xác minh mã chứng nhận của người thu mẫu.", "certificates.html")])}
</main>"""


def page_synonyms():
    rows = [
        ("Sogatella furcifera", "Rầy lưng trắng", "Tên chính thức; ghi chép cũ đôi khi viết tắt gây nhầm", "S"),
        ("Nilaparvata lugens", "Rầy nâu", "Tên chính thức trong kho", "N"),
        ("Leptocorisa acuta", "Bọ xít hôi", "Thường gọi thêm: bọ xít dài, sâu hôi", "L"),
        ("Cnaphalocrocis medinalis", "Sâu cuốn lá nhỏ", "Thường gọi: sâu cuốn lá lúa", "C"),
        ("Pardosa pseudoannulata", "Nhện sói", "Không nhầm với nhện nhà — săn mồi trên ruộng", "P"),
        ("Melaleuca cajuputi", "Tràm", "Thường gọi: tràm lá hẹp (vùng U Minh)", "M"),
        ("Nelumbo nucifera", "Sen hồng", "Thường gọi: sen ta, liên hoa (tên vị thuốc)", "N"),
        ("Eichhornia crassipes", "Lục bình", "Tên khác: bèo Nhật Bản, lục bình đại", "E"),
    ]
    trs = "".join(
        f'<tr class="syn-row border-b border-outline" data-letter="{letter}"><td class="py-md pr-md font-body text-label-lg text-on-surface">{s}</td>'
        f'<td class="py-md pr-md font-body text-label-lg text-primary-strong">{n}</td>'
        f'<td class="py-md font-body text-body-md text-on-surface-muted">{note}</td></tr>'
        for s, n, note, letter in rows
    )
    letters = ["all", "C", "E", "L", "M", "N", "P", "S"]
    btns = "".join(
        f'<button type="button" data-letter="{v}" aria-pressed="{"true" if v == "all" else "false"}" class="ui-press syn-btn {"filter-on" if v == "all" else ""} min-h-11 min-w-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg hover:border-primary">{v.upper() if v != "all" else "Tất cả"}</button>'
        for v in letters
    )
    return f"""
<main id="main-synonyms" class="pb-3xl">
{hero2([("Tra cứu", "taxonomy.html"), ("Tên đồng nghĩa", "synonyms.html")],
      "SYNONYMS — CHỈ MỤC TÊN", "Chỉ mục tên đồng nghĩa",
      "Một loài nhiều tên: tên khoa học cũ, tên thường gọi theo vùng, tên vị thuốc. Tra theo bất kỳ tên nào cũng về đúng một hồ sơ — bảng này là cầu nối, hồ sơ chính vẫn ở trang Loài.",
      B.actions(B.btn_primary("taxonomy.html", "Cây phân loại"), B.btn_ghost("glossary.html", "Thuật ngữ")))}
<section class="{SHELL}">
  <div class="flex flex-wrap gap-sm mb-lg" role="group" aria-label="Lọc theo chữ cái đầu">{btns}</div>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[760px]"><caption class="sr-only">Tên đồng nghĩa và tên thường gọi ánh xạ về tên chính</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Tên tra</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Tên chính trong kho</th><th class="py-md font-body text-label-lg text-on-surface">Ghi chú</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <p id="syn-count" role="status" class="mt-md font-body text-body-md text-on-surface-muted"></p>
  <p class="mt-md font-body text-body-md text-on-surface-muted">Thấy tên gọi địa phương chưa có trong bảng? Gửi vào sổ hiện trường — tên được ghi nhận kèm người cung cấp và vùng dùng, không tự ý đổi tên chính thức.</p>
</section>
<script>(function(){{var bs=document.querySelectorAll('.syn-btn'),cnt=document.getElementById('syn-count');function run(f){{var n=0;document.querySelectorAll('.syn-row').forEach(function(r){{var ok=f==='all'||r.getAttribute('data-letter')===f;r.style.display=ok?'':'none';if(ok)n++;}});cnt.textContent='Hiển thị '+n+' tên.';}}bs.forEach(function(b){{b.addEventListener('click',function(){{bs.forEach(function(x){{x.setAttribute('aria-pressed','false');x.classList.remove('filter-on');}});b.setAttribute('aria-pressed','true');b.classList.add('filter-on');run(b.getAttribute('data-letter'));}});}});run('all');}})();</script>
{related([("Cây phân loại", "Vị trí chính thức của từng tên.", "taxonomy.html"), ("Tri thức bản địa", "Tên gọi theo cộng đồng và vùng.", "folk-knowledge.html"), ("Thuật ngữ", "Synonym nghĩa là gì, dùng ra sao.", "glossary.html")])}
</main>"""
def page_folk():
    rows = [
        ("Sen hồng", "Sen, liên hoa", "phka chhouk (hoa sen)", "Đồng sen Đồng Tháp; ăn hạt, củ, lá làm trà thảo mộc theo kinh nghiệm gia đình"),
        ("Lúa mùa nổi", "Lúa mùa, nếp mùa nổi", "srau — lúa (tiếng Khmer)", "Giống lúa thân dài chờ nước lên; thu hoạch xuồng máy mùa nước nổi"),
        ("Tràm", "Tràm lá hẹp, cây gió", "Tên Khmer địa phương theo vùng — đang ghi nhận bổ sung", "Rừng tràm than bùn giữ nước; mật ong hoa tràm mùa khô"),
        ("Cá đồng mùa nước", "Cá linh, cá rô đồng", "Tên gọi theo chợ và vùng thu — ghi nhận kèm mẫu ảnh", "Mùa nước nổi là mùa cá lên đồng; lịch cá theo con nước, không theo tháng dương lịch"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{a}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{b}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td>'
        f'<td class="py-md font-body text-body-md text-on-surface-muted">{d}</td></tr>'
        for a, b, c, d in rows
    )
    return f"""
<main id="main-folk" class="pb-3xl">
{hero2([("Cộng đồng", "community.html"), ("Tri thức bản địa", "folk-knowledge.html")],
      "TRI THỨC BẢN ĐỊA — GHI LẠI TRUNG THỰC", "Tri thức bản địa &amp; tên gọi cộng đồng",
      "Đồng bằng sống bằng kinh nghiệm đọc trời nước truyền đời: tên gọi theo tiếng Kinh, Khmer, Hoa và lịch nước theo con nước. Trang này ghi nhận có nguồn — người cung cấp, vùng dùng — không biến kinh nghiệm dân gian thành kết luận khoa học.",
      B.actions(B.btn_primary("field-notebook.html", "Ghi tên địa phương mới"), B.btn_ghost("synonyms.html", "Chỉ mục đồng nghĩa")))}
<section class="{SHELL}">
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[900px]"><caption class="sr-only">Tên gọi cộng đồng và kinh nghiệm sử dụng theo loài</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Đối tượng</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Tên Kinh / địa phương</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Tên Khmer ghi nhận</th><th class="py-md font-body text-label-lg text-on-surface">Kinh nghiệm đi kèm</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <div class="mt-3xl grid grid-cols-1 md:grid-cols-2 gap-xl max-w-[980px]">
    <div class="rounded-xl border border-outline bg-surface-card p-xl"><h2 class="font-title text-title-lg text-on-surface">Cách ghi một tên mới cho tử tế</h2>
      <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
        <li>Ghi đúng người nói và xã/thôn của họ, không ghi chung chung “người dân gọi”;</li>
        <li>Thu âm cách phát âm nếu được phép, kèm ảnh đối tượng;</li>
        <li>Phân biệt tên cho cây, cho hoa, cho vị thuốc — có khi ba tên ba khác;</li>
        <li>Tên chưa kiểm chứng đi vào nháp, chuyên gia ngôn ngữ soát trước khi công khai.</li></ul></div>
    <div class="rounded-xl border border-outline bg-surface-card p-xl"><h2 class="font-title text-title-lg text-on-surface">Mùa nước nổi đọc theo con nước</h2>
      <p class="mt-md font-body text-body-md text-on-surface-muted">Lúa mùa nổi chờ nước lên khoảng tháng 7–8 âm lịch, cá đồng theo con nước đầu; lịch dương chỉ tương đối. Trang Mùa vụ dịch kinh nghiệm này thành biểu đồ theo năm nước lớn nhỏ — xem đối chiếu ở đó, đừng lấy một năm làm chuẩn mọi năm.</p>
      <p class="mt-md"><a class="text-primary-strong underline font-body text-label-lg" href="season.html">Đối chiếu trang Mùa vụ →</a></p></div>
  </div>
</section>
{related([("Chỉ mục tên đồng nghĩa", "Cầu nối tên gọi → hồ sơ chính thức.", "synonyms.html"), ("Sổ hiện trường", "Nơi gửi tên mới kèm người cung cấp.", "field-notebook.html"), ("Cộng đồng", "Nhóm ghi nhận tri thức bản địa theo vùng.", "community.html")])}
</main>"""


def page_onboarding():
    steps = [
        ("Tạo tài khoản thành viên", "Mặc định quyền Thành viên & CTV — gửi quan sát nháp và theo dõi thông báo được ngay.", "register.html", "Đăng ký tài khoản"),
        ("Xác minh danh tính (3 bước)", "Chọn vai trò học thuật/trạm vùng, tải minh chứng, ký cam kết đạo đức dữ liệu và bảo vệ tọa độ nhạy cảm.", "verify-identity.html", "Xác minh danh tính"),
        ("Gửi quan sát đầu tiên", "Một ảnh nét kèm vị trí là đủ vào Nháp. Bài đầu được kiểm duyệt viên hướng dẫn kỹ hơn qua góp ý.", "contribute.html", "Đi đóng góp"),
    ]
    cards = ""
    for i, (t, d, h, lab) in enumerate(steps):
        cards += (
            f'<li class="rounded-xl border border-outline bg-surface-card p-xl flex flex-col gap-md">'
            f'<p class="font-mono text-mono-sm text-primary-strong">BƯỚC {i + 1} / 3</p>'
            f'<h2 class="font-title text-title-lg text-on-surface">{t}</h2>'
            f'<p class="font-body text-body-md text-on-surface-muted flex-1">{d}</p>'
            f'<div class="flex flex-wrap items-center gap-md"><a href="{h}" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">{lab}</a>'
            f'<label class="inline-flex items-center gap-sm font-body text-label-lg text-on-surface cursor-pointer min-h-11"><input type="checkbox" class="ob-check w-5 h-5 accent-primary" data-step="{i}"> Đã xong bước này</label></div></li>'
        )
    return f"""
<main id="main-onboarding" class="pb-3xl">
{hero2([("Cộng đồng", "register.html"), ("Thành viên mới", "onboarding.html")],
      "ONBOARDING — 3 BƯỚC ĐẦU TIÊN", "Chào bạn, đi ba bước là vào việc",
      "Không cần đọc hết kho trước khi bắt đầu. Ba bước dưới đây mở khóa lần lượt: tài khoản, xác minh, quan sát đầu tiên. Tiến độ lưu ngay trên trình duyệt này.",
      B.actions(B.btn_primary("register.html", "Bắt đầu bước 1"), B.btn_ghost("guide.html", "Đọc hướng dẫn trước")))}
<section class="{SHELL}">
  <div class="rounded-xl border border-outline bg-surface-card p-lg mb-xl max-w-[760px]">
    <div class="flex flex-wrap items-end justify-between gap-md">
      <p class="font-body text-label-lg text-on-surface">Tiến độ onboarding</p>
      <p class="font-body text-label-lg text-on-surface tabular-nums"><span id="ob-count">0</span>/3 bước</p>
    </div>
    <div class="mt-md h-3 rounded-full bg-surface border border-outline overflow-hidden" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ onboarding" id="ob-bar-wrap">
      <div id="ob-bar" class="h-full bg-primary" style="width:0%"></div></div>
    <p id="ob-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted">Tích “Đã xong” sau mỗi bước. Xong cả ba, nút Gửi quan sát đầu sẽ sáng lên đường đi của bạn.</p>
  </div>
  <ol class="grid grid-cols-1 lg:grid-cols-3 gap-lg">{cards}</ol>
</section>
<script>(function(){{var KEY='wiki_onboarding_v1',boxes=document.querySelectorAll('.ob-check');function load(){{try{{return JSON.parse(localStorage.getItem(KEY)||'[]');}}catch(e){{return [];}}}}function run(){{var done=load();boxes.forEach(function(b){{b.checked=done.indexOf(b.getAttribute('data-step'))>-1;}});var n=done.length;document.getElementById('ob-count').textContent=n;var pct=Math.round(n/3*100);document.getElementById('ob-bar').style.width=pct+'%';document.getElementById('ob-bar-wrap').setAttribute('aria-valuenow',String(pct));document.getElementById('ob-status').textContent=n===3?'Đủ ba bước. Quan sát đầu tiên của bạn sẽ được duyệt kèm hướng dẫn — gửi ở trang Đóng góp.':'Tiến độ '+n+'/3. Ở lại trang này, tích tiếp sau mỗi bước ngoài đời thật.';}}boxes.forEach(function(b){{b.addEventListener('change',function(){{var done=load(),k=b.getAttribute('data-step');if(b.checked&&done.indexOf(k)===-1)done.push(k);if(!b.checked)done=done.filter(function(x){{return x!==k;}});localStorage.setItem(KEY,JSON.stringify(done));run();}});}});run();}})();</script>
{related([("Hướng dẫn sử dụng", "Tra cứu và đóng góp đúng quy trình.", "guide.html"), ("Sổ hiện trường", "Ghi nháp quan sát đầu ngay trên trình duyệt.", "field-notebook.html"), ("Thành tựu", "Huy hiệu đầu tiên sau bài duyệt đầu.", "achievements.html")])}
</main>"""
def page_alerts():
    zones = [
        ("An Giang — rầy nâu", "Đang vượt ngưỡng trên đồng lúa Đông Xuân sát trổ", "red", "Ngưỡng phòng trừ"),
        ("Đồng Tháp — đạo ôn lá", "Ẩm độ cao 3 ngày liên tiếp, giống nhiễm đang trổ", "red", "Ngưỡng phòng trừ"),
        ("Vĩnh Long — bọ phấn trắng trên quýt", "Mật độ tăng gấp đôi tuần trước tại cù lao", "amber", "Theo dõi sát"),
        ("Cà Mau — thối rễ dừa nước ven đê", "Triều cường + nước lợ lấn, cần đắp bờ giữ ngọt", "amber", "Theo dõi sát"),
    ]
    cards = "".join(
        f'<article class="rounded-xl border border-outline bg-surface-card p-lg flex flex-col gap-md">'
        f'<div class="flex items-center justify-between gap-md"><h3 class="font-title text-title-md text-on-surface">{t}</h3>{chip(lab, tone)}</div>'
        f'<p class="font-body text-body-md text-on-surface-muted flex-1">{d}</p>'
        f'<p><a href="diseases.html" class="text-primary-strong underline font-body text-label-lg">Xem biện pháp IPM →</a></p></article>'
        for t, d, tone, lab in zones
    )
    return f"""
<main id="main-alerts" class="pb-3xl">
{hero2([("Trang chủ", "../index.html"), ("Cảnh báo dịch hại", "alerts.html")],
      "CẢNH BÁO DỊCH HẠI — THEO VỤ", "Cảnh báo dịch hại theo mùa vụ",
      "Trang này trả lời một câu trước mỗi vụ: vùng nào đang nóng, loài nào vượt ngưỡng. Mức đỏ là vượt ngưỡng phòng trừ — xử lý trong tuần; vàng là theo dõi sát, chưa vội phun.",
      B.actions(B.btn_primary("season.html", "Lịch mùa vụ"), B.btn_ghost("notifications.html", "Hộp thông báo của tôi")))}
<section class="{SHELL}">
  <div class="grid grid-auto-fit gap-lg">{cards}</div>
  <form id="al-form" class="mt-3xl rounded-xl border border-outline bg-surface-card p-xl max-w-[760px]" novalidate>
    <h2 class="font-title text-title-lg text-on-surface">Đăng ký cảnh báo theo đơn vị</h2>
    <p class="mt-xs font-body text-body-md text-on-surface-muted">Chọn đơn vị ĐBSCL bạn quan tâm — bản demo lưu lựa chọn ngay trên trình duyệt này.</p>
    <div class="mt-lg flex flex-wrap gap-sm" role="group" aria-label="Chọn đơn vị nhận cảnh báo">
      <button type="button" class="ui-press al-chip min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg" data-unit="TP. Cần Thơ" aria-pressed="false">TP. Cần Thơ</button>
      <button type="button" class="ui-press al-chip min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg" data-unit="Đồng Tháp" aria-pressed="false">Đồng Tháp</button>
      <button type="button" class="ui-press al-chip min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg" data-unit="An Giang" aria-pressed="false">An Giang</button>
      <button type="button" class="ui-press al-chip min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg" data-unit="Vĩnh Long" aria-pressed="false">Vĩnh Long</button>
      <button type="button" class="ui-press al-chip min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg" data-unit="Cà Mau" aria-pressed="false">Cà Mau</button>
    </div>
    <p id="al-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted">Chưa chọn đơn vị nào.</p>
  </form>
</section>
<script>(function(){{var KEY='wiki_alert_units_v1';function load(){{try{{return JSON.parse(localStorage.getItem(KEY)||'[]');}}catch(e){{return [];}}}}function run(){{var a=load();document.querySelectorAll('.al-chip').forEach(function(b){{var on=a.indexOf(b.getAttribute('data-unit'))>-1;b.setAttribute('aria-pressed',String(on));b.classList.toggle('filter-on',on);}});document.getElementById('al-status').textContent=a.length?('Đang theo dõi: '+a.join(', ')+'. Cảnh báo đỏ sẽ hiện đầu trang Thông báo.'):'Chưa chọn đơn vị nào — bấm để bật theo dõi.';}}document.querySelectorAll('.al-chip').forEach(function(b){{b.addEventListener('click',function(){{var a=load(),u=b.getAttribute('data-unit'),i=a.indexOf(u);if(i>-1)a.splice(i,1);else a.push(u);localStorage.setItem(KEY,JSON.stringify(a));run();}});}});run();}})();</script>
{related([("Bệnh lý & phòng trừ IPM", "Biện pháp theo thứ tự ưu tiên khi vượt ngưỡng.", "diseases.html"), ("Mùa vụ sinh học", "Vụ nào loài nào dâng quần thể.", "season.html"), ("Thông báo của tôi", "Kết quả duyệt và hạn mức AI ở một nơi.", "notifications.html")])}
</main>"""


def page_multi_approve():
    steps = [
        ("1 · Nháp", "Người nhập soạn, tự kiểm tra ảnh và DOI", "Không hẹn"),
        ("2 · Chuyên gia", "Soát khoa học: tên, hình thái, nguồn", "≤ 3 ngày"),
        ("3 · Giảng viên / Hội đồng", "Chốt xuất bản với loài nhạy cảm & dataset", "≤ 4 ngày"),
        ("4 · Xuất bản", "Hiện công khai, ghi AuditLog, thông báo người gửi", "Cùng ngày duyệt"),
    ]
    cards = "".join(
        f'<li class="rounded-xl border border-outline bg-surface-card p-lg"><p class="font-mono text-mono-sm text-primary-strong">{t}</p>'
        f'<p class="mt-sm font-body text-body-md text-on-surface-muted">{d}</p>'
        f'<p class="mt-md">{chip("SLA: " + s, "amber")}</p></li>'
        for t, d, s in steps
    )
    rows = [
        ("HS-2214 · Rầy lưng trắng (mới)", "Chuyên gia", "Đang soát hình thái râu", "amber"),
        ("HS-2209 · Loét cam quýt", "Giảng viên", "Chờ chốt xuất bản dataset dịch hại", "amber"),
        ("HS-2201 · Sen hồng — bổ sung ảnh", "Xuất bản xong", "Đã hiện công khai, AuditLog #8812", "green"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{a}</td>'
        f'<td class="py-md pr-md">{chip(b, "muted")}</td><td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td><td class="py-md">{chip("Đang chạy" if t == "amber" else "Hoàn tất", t)}</td></tr>'
        for a, b, c, t in rows
    )
    return f"""
<main id="main-multi-approve" class="pb-3xl">
{hero2([("Kiểm duyệt", "review.html"), ("Duyệt nhiều cấp", "multi-approve.html")],
      "P-37 · DUYỆT NHIỀU CẤP", "Duyệt nhiều cấp &amp; hạn xử lý",
      "Bài thường đi hai cấp; hồ sơ loài nhạy cảm và gói dataset đi đủ bốn cấp. Nguyên tắc không đổi ở mọi cấp: người duyệt không bao giờ là người nhập (BR-06).",
      B.actions(B.btn_primary("review.html", "Hàng đợi duyệt"), B.btn_ghost("conflict.html", "Khai báo xung đột lợi ích")))}
<section class="{SHELL}">
  <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg">{cards}</ol>
  <h2 class="mt-3xl mb-lg font-headline text-headline-md text-on-surface">Hồ sơ đang chạy quy trình</h2>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[820px]"><caption class="sr-only">Hồ sơ mẫu và cấp duyệt hiện tại</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Hồ sơ</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Cấp hiện tại</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Việc đang chờ</th><th class="py-md font-body text-label-lg text-on-surface">Trạng thái</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <p class="mt-xl font-body text-body-md text-on-surface-muted">Quá SLA ở bất kỳ cấp nào, hồ sơ tự nổi lên bảng điều khiển quản trị và người nhập nhận nhắc ở trang Thông báo — không ai phải đi hỏi vòng.</p>
</section>
{related([("Hàng đợi duyệt 4 mắt", "Việc cụ thể của cấp chuyên gia.", "review.html"), ("Xung đột lợi ích 24h", "Khai báo COI và khiếu nại tọa độ.", "conflict.html"), ("Nhật ký kiểm toán", "Mọi quyết định đều truy ngược được.", "audit-log.html")])}
</main>"""
def page_data_quality():
    rows = [
        ("Thiếu ảnh đại diện đã duyệt", "42 hồ sơ", "Bổ sung qua đóng góp ảnh", "media-library.html", "Xử lý ảnh"),
        ("Trùng DOI trong tài liệu", "7 cặp", "Gộp về một bản ghi chuẩn APA", "references.html", "Soát tài liệu"),
        ("Tên chưa khớp backbone", "37 tên", "Đối chiếu GBIF/COL/WFO kỳ tới", "backbone.html", "Xem lệch chuẩn"),
        ("Tọa độ ngoài đất liền", "3 điểm", "Báo lỗi tọa độ, chờ người gửi sửa", "feedback-queue.html", "Mở hàng đợi"),
        ("Hồ sơ chờ duyệt quá 7 ngày", "5 hồ sơ", "Nhắc cấp chuyên gia theo SLA", "multi-approve.html", "Xem quy trình"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-body text-label-lg text-on-surface">{a}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface tabular-nums">{b}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td>'
        f'<td class="py-md"><a class="text-primary-strong underline" href="{h}">{lab}</a></td></tr>'
        for a, b, c, h, lab in rows
    )
    return f"""
<main id="main-data-quality" class="pb-3xl">
{hero2([("Viện & Quản trị", "portal.html"), ("Chất lượng dữ liệu", "data-quality.html")],
      "DATA QUALITY — KIỂM KÊ ĐỊNH KỲ", "Chất lượng dữ liệu trong kho",
      "Kho đẹp không phải kho nhiều — là kho sạch: ít hồ sơ thiếu ảnh, ít tên lệch chuẩn, ít điểm tọa độ sai. Trang này là bản kiểm kê kỳ này với lối đi thẳng tới trang xử lý từng vấn đề.",
      B.actions(B.btn_primary("portal.html", "Bảng điều khiển"), B.btn_ghost("backbone.html", "Đồng bộ backbone")))}
<section class="{SHELL}">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-xl max-w-[980px]">
    <div class="rounded-xl border border-outline bg-surface-card p-xl flex flex-col gap-lg">
      <h2 class="font-title text-title-lg text-on-surface">Điểm bao phủ</h2>
      {meter("Hồ sơ có ảnh đại diện đã duyệt", 83, "Mục tiêu kỳ tới: trên 90%")}
      {meter("Tài liệu có DOI chuẩn", 91, "7 cặp trùng DOI đang gộp")}
      {meter("Tên khớp backbone quốc tế", 97, "37 tên lệch chuẩn — xem trang Đồng bộ")}
      {meter("Tọa độ hợp lệ trên đất liền ĐBSCL", 99, "3 điểm sai đang chờ sửa")}
    </div>
    <div class="rounded-xl border border-outline bg-surface-card p-xl">
      <h2 class="font-title text-title-lg text-on-surface">Đọc điểm số thế nào</h2>
      <ul class="mt-md flex flex-col gap-sm font-body text-body-md text-on-surface-muted list-disc pl-lg">
        <li>Điểm dưới 90% tự động vào danh sách việc kỳ tới của quản trị dữ liệu;</li>
        <li>Số liệu chỉ tính nội dung Đã duyệt — nháp không làm đẹp báo cáo;</li>
        <li>Mỗi vấn đề có một trang xử lý đích danh, không đi vòng qua trang chủ;</li>
        <li>Kiểm kê chạy lại sau mỗi đợt đồng bộ backbone.</li></ul>
    </div>
  </div>
  <h2 class="mt-3xl mb-lg font-headline text-headline-md text-on-surface">Việc cần xử lý kỳ này</h2>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[860px]"><caption class="sr-only">Danh sách vấn đề chất lượng dữ liệu và trang xử lý tương ứng</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Vấn đề</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Quy mô</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Cách xử lý</th><th class="py-md font-body text-label-lg text-on-surface">Trang xử lý</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
</section>
{related([("Đồng bộ GBIF/COL/WFO", "37 tên lệch chuẩn nằm ở đây.", "backbone.html"), ("Kiểm tra ảnh dataset", "Ảnh thiếu/chưa đạt đi qua cổng này.", "image-review.html"), ("Khai phá dữ liệu", "Bất thường thống kê sau khi kho sạch.", "mining.html")])}
</main>"""


def page_backup():
    rows = [
        ("backup-20261217-0200", "17/12/2026 02:00", "pg_dump toàn kho + media", "Tự động hằng ngày", "green"),
        ("backup-20261210-0200", "10/12/2026 02:00", "pg_dump toàn kho", "Tự động hằng ngày", "green"),
        ("pre-release-v2.4", "05/12/2026 16:30", "Trước phát hành v2.4", "Thủ công bởi Admin", "amber"),
    ]
    trs = "".join(
        f'<tr class="border-b border-outline"><td class="py-md pr-md font-mono text-mono-sm text-primary-strong">{a}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted tabular-nums">{b}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{c}</td>'
        f'<td class="py-md pr-md font-body text-body-md text-on-surface-muted">{d}</td><td class="py-md">{chip("Đã kiểm chứng mở được", t)}</td></tr>'
        for a, b, c, d, t in rows
    )
    steps = [
        ("1 · Dừng ghi", "Đóng cửa ghi trong cửa sổ khôi phục đã báo trước; đọc (tra cứu) vẫn mở."),
        ("2 · Nạp bản sao", "Nạp bản sao đã chọn vào kho trống; không ghi đè thẳng lên kho đang sống."),
        ("3 · Đối chiếu", "Đếm lại hồ sơ, tài liệu, ảnh — khớp số liệu trang Chất lượng dữ liệu mới mở ghi."),
        ("4 · Ghi vết", "Toàn bộ khôi phục ghi AuditLog kèm mã bản sao và người thực hiện."),
    ]
    lis = "".join(
        f'<li class="rounded-xl border border-outline bg-surface-card p-lg"><p class="font-body text-label-lg text-on-surface">{t}</p><p class="mt-xs font-body text-body-md text-on-surface-muted">{d}</p></li>'
        for t, d in steps
    )
    return f"""
<main id="main-backup" class="pb-3xl">
{hero2([("Viện & Quản trị", "rbac-matrix.html"), ("Sao lưu & khôi phục", "backup.html")],
      "FR-52 · BACKUP & RESTORE", "Sao lưu &amp; khôi phục",
      "Một bản sao chưa từng mở thử thì chưa tính là sao lưu. Lịch tự động hằng ngày, thêm bản thủ công trước mỗi đợt phát hành — và khôi phục luôn đi qua kho trống để đối chiếu.",
      B.actions(B.btn_primary("audit-log.html", "Nhật ký kiểm toán"), B.btn_ghost("data-quality.html", "Chất lượng dữ liệu")))}
<section class="{SHELL}">
  <div data-role-min="admin" class="rounded-xl border border-outline bg-surface-card p-lg mb-xl max-w-[880px]">
    <h2 class="font-title text-title-lg text-on-surface">Tạo bản sao ngay (Admin)</h2>
    <p class="mt-xs font-body text-body-md text-on-surface-muted">Sao lưu gồm cơ sở dữ liệu và thư mục media đã duyệt; quá trình chạy nền, không khóa tra cứu.</p>
    <button type="button" id="bk-run" class="ui-press mt-md inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg transition-colors">Tạo bản sao ngay</button>
    <p id="bk-status" role="status" class="mt-md font-body text-body-md text-on-surface-muted"></p>
  </div>
  <div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">
    <table class="w-full min-w-[900px]"><caption class="sr-only">Các bản sao lưu gần nhất và trạng thái kiểm chứng</caption>
    <thead><tr class="border-b border-outline text-left"><th class="py-md pr-md font-body text-label-lg text-on-surface">Mã bản sao</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Thời điểm</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Phạm vi</th><th class="py-md pr-md font-body text-label-lg text-on-surface">Cách tạo</th><th class="py-md font-body text-label-lg text-on-surface">Kiểm chứng</th></tr></thead>
    <tbody>{trs}</tbody></table>
  </div>
  <h2 class="mt-3xl mb-lg font-headline text-headline-md text-on-surface">Quy trình khôi phục</h2>
  <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg">{lis}</ol>
</section>
<script>(function(){{document.getElementById('bk-run').addEventListener('click',function(){{document.getElementById('bk-status').textContent='Đã xếp hàng tạo bản sao backup-' + new Date().toISOString().slice(0,10) + ' (demo). Xong sẽ hiện đầu bảng trên với trạng thái chờ kiểm chứng mở.';}});}})();</script>
{related([("Nhật ký kiểm toán", "Mọi lần sao lưu/khôi phục đều có vết.", "audit-log.html"), ("Cổng API", "Sao lưu tách bạch với khóa API của trạm.", "api-portal.html"), ("Bảng điều khiển viện", "Tổng quan vận hành gồm sao lưu.", "portal.html")])}
</main>"""


PAGES2 = [
    ("invasive.html", "Loài xâm lấn cần theo dõi", "Lục bình, ốc bươu vàng và cây lấn kênh rạch ĐBSCL với mức độ ghi nhận.", page_invasive),
    ("pollinators.html", "Côn trùng thụ phấn & vườn thân thiện", "Ong mật, bướm vàng và cách giữ thụ phấn quanh vườn cây ăn trái.", page_pollinators),
    ("protected-areas.html", "Khu bảo tồn & vườn quốc gia", "Tràm Chim, U Minh Thượng, Đất Mũi, Lung Ngọc Hoàng, Phú Quốc.", page_protected),
    ("dna-barcode.html", "Mã vạch DNA nhận diện loài", "Tra mẫu COI demo theo mã mẫu và cách đọc độ khớp trình tự.", page_dna),
    ("sound-library.html", "Thư viện âm thanh đồng ruộng", "Nhận diện loài bằng tiếng: nhái bầu, dế mèn, ve sầu, chim nước.", page_sound),
    ("synonyms.html", "Chỉ mục tên đồng nghĩa", "Tra tên khoa học cũ và tên thường gọi về một hồ sơ chính.", page_synonyms),
    ("specimen-qr.html", "Xác minh mẫu vật bằng mã", "Nhập mã nhãn tiêu bản để mở hồ sơ người thu, ngày thu, nơi lưu.", page_specimen_qr),
    ("model-versions.html", "Phiên bản mô hình & ánh xạ nhãn", "YOLO theo phiên bản, bảng nhãn máy sang loài cho trạm Jetson.", page_models),
    ("folk-knowledge.html", "Tri thức bản địa & tên gọi cộng đồng", "Tên Kinh/Khmer và kinh nghiệm mùa nước có nguồn rõ ràng.", page_folk),
    ("onboarding.html", "Chào thành viên mới — 3 bước đầu", "Lộ trình tài khoản, xác minh, quan sát đầu có tiến độ lưu trình duyệt.", page_onboarding),
    ("alerts.html", "Cảnh báo dịch hại theo mùa vụ", "Vùng nóng vượt ngưỡng phòng trừ và đăng ký theo dõi theo đơn vị.", page_alerts),
    ("multi-approve.html", "Duyệt nhiều cấp & hạn xử lý", "Luồng bốn cấp kèm SLA cho hồ sơ nhạy cảm và gói dataset.", page_multi_approve),
    ("data-quality.html", "Chất lượng dữ liệu trong kho", "Kiểm kê thiếu ảnh, trùng DOI, lệch backbone với lối xử lý trực tiếp.", page_data_quality),
    ("backup.html", "Sao lưu & khôi phục", "Lịch sao lưu hằng ngày, kiểm chứng mở thử và quy trình khôi phục.", page_backup),
    ("privacy.html", "Chính sách quyền riêng tư", "Dữ liệu thu thập, mục đích, thời hạn lưu và quyền của người dùng.", page_privacy),
    ("terms.html", "Điều khoản sử dụng", "Quy tắc truy cập, đóng góp, tọa độ nhạy cảm và tải dữ liệu.", page_terms),
]


def main():
    for fname, title, desc, fn in PAGES2:
        write_page(fname, title, desc, fn())
    print("TOTAL", len(PAGES2), "pages (v2.5)")


if __name__ == "__main__":
    main()

