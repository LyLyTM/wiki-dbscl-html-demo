# Biosphere Wiki ĐBSCL — bản demo giao diện HTML

Giao diện HTML/CSS/JS thuần, hoàn chỉnh trước, làm **nguồn UI chung** port sang:
- **A:** ASP.NET Core MVC .NET 10 (`wiki_insect_plant_SongCuuLong-A`)
- **B:** ASP.NET Web Forms .NET Framework 4.8.1 (`wiki_insect_plant_SongCuuLong-B`)

Một bộ CSS dùng cho cả ba nơi: sửa ở đây, copy nguyên vẹn sang A/B.

## Xem local

Mở `index.html` trực tiếp, hoặc chạy server tĩnh:

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```

Góc dưới phải có **bộ chuyển role demo** (Khách → Viewer → Người đóng góp → Kiểm duyệt → Admin) để xem từng role thấy/làm được gì. Chỉ xem trước hiển thị, không phải đăng nhập thật.

## Cấu trúc

```
index.html            Trang chủ Portfolio (Bento 3 phân hệ P49..P80 + Tiêu bản ĐBSCL)
pages/                Hệ sinh thái 83+ trang HTML:
                      - Tra cứu & Khoa học (P01..P13, P49..P58, P80)
                      - AI, Edge Jetson & Dữ liệu (P14..P18, P57, P70..P73)
                      - Đóng góp, Kiểm duyệt & Cộng đồng (P28..P40, P59..P69)
                      - Quản trị, Bảo mật, SSO & Studio (P19..P27, P41..P48, P74..P79, S01..S03)
css/tokens.css        Palette 9 màu xanh lục kem + Dark Mode + A11y Studio presets
css/base.css          Nền, typography fluid, reduced-motion/forced-colors/print
css/components.css    Header/footer, bento, card, badge/chip, modal/drawer, toast
css/fluid.css         Auto-fit & Bento 12 cột: clamp/container queries/minmax
css/pages.css         Tinh chỉnh riêng cho từng cụm trang (graph, cert, quiz, chat)
css/showcase.css      Khối showcase trang chủ & pillar links
css/stitch-bridge.css Cầu nối 9 màu + .ds-* primitives + Mega Menu + Ctrl+K
js/data.js            Dữ liệu miền đồng bộ repo A (window.WIKI_*)
js/roles.js           Bộ chuyển 5 vai trò RBAC (guest/member/expert/admin/director)
js/manifest.js        Lõi 5 bảng RBAC+ABAC đăng ký đủ 83 trang & 17 PageFunctions
js/rbac-shell.js      Zero-Load guard, Mega Menu lọc nhanh, Ctrl+K, Role Dock, A11y
js/illustrations.js   Bộ SVG vector khoa học (window.WIKI_ART)
js/app.js             Partial header/footer, tabs, spotlight, window.WIKI_UI
js/science-pages.js   Tương tác nhóm Khoa học & Dữ liệu (P49..P58)
js/community-pages.js Tương tác nhóm Cộng đồng & Học tập (P59..P69)
js/platform-pages.js  Tương tác nhóm AI, Jetson & Quản trị (P70..P80)
docs/PAGE-FUNCTION-ROLE-MAP.md  Đặc tả đủ 83 trang, 5 vai trò & 17 PageFunctions
docs/DESIGN-SYSTEM-CONTRACT.md  Hợp đồng CSS classes & window.WIKI_* API
docs/KIEN-TRUC-THONG-TIN.md     Kiến trúc thông tin 7 cụm & 5 UI Skills
docs/PORT-TO-NET10.md           Ánh xạ sang Razor .NET 10
docs/PORT-TO-NET481.md          Ánh xạ sang Web Forms 4.8.1
tools/check.py        Checker link nội bộ + palette 9 màu + fluid + zero base64
```

## Nguyên tắc thiết kế

- Palette 9 màu: `#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`; sắc độ khác chỉ `color-mix`/độ mờ.
- Fluid auto-fit: card tự đổi hàng/cột theo container ở mọi kích thước/tỉ lệ màn hình, chữ/khoảng cách `clamp()` liên tục, `dvh` + safe-area.
- Giảm tối đa button: chỉ nút chính filled; hành động phụ là liên kết chữ, chip lọc là chữ gạch chân, vùng chạm ≥44px.
- Animation: hero chuyển động nhẹ, scroll reveal, hover card, biểu đồ chạy, skeleton; tắt khi `prefers-reduced-motion`.
- Không base64 nặng, không CDN: ảnh minh họa bằng gradient CSS.

## Dữ liệu

Nội dung loài/tin trong bản HTML là **fixture dựng hình**, ghi rõ trên từng page. Khi port nối dữ liệu thật PostgreSQL, khách chỉ xem nội dung đã duyệt (**BR-02**), duyệt 4 mắt chống tự duyệt (**BR-06**).


## Cập nhật hỗ trợ GUI (branch `lyly/ho-tro-gui-html`)

- Dark mode: nút **Sáng/Tối** trên header, mặc định theo hệ thống, lưu lựa chọn ở `localStorage` (`wiki-theme`); chỉ đảo token trong palette 9 màu.
- Dữ liệu loài fixture tách riêng ở `js/data.js` (`window.WIKI_SPECIES`), trang Khám phá render từ dữ liệu này; khi port thay bằng API/PostgreSQL giữ nguyên shape.
- Tìm kiếm trang chủ nối thật: `pages/explore.html?q=...` lọc card theo từ khóa.
- Vá mobile: nav cuộn ngang một hàng, hero/search không bị cắt mép phải; reveal có fallback không giấu nội dung khi JS chậm/in ấn; meta description điền đủ 15 page.

## Tinh giản hiện đại (tiếp nối branch `lyly/ho-tro-gui-html`)

- Container gọn tối đa 84rem, hero cân đối lại (tiêu đề không gãy vụn, tìm kiếm kèm gợi ý nhanh), trang chủ thêm mục **Theo sinh cảnh** và **quy trình kiểm duyệt 3 bước**.
- Header: nav dạng pill, nút Đăng nhập viền, nút Sáng/Tối có biểu tượng + trạng thái; mobile header 2 hàng (brand + hành động / menu cuộn ngang có mờ mép) thay vì cắt cụt một hàng.
- Card loài bo góc 24px, họa tiết chấm trên ảnh gradient, chân card “Xem hồ sơ loài →”, focus-within rõ; hồ sơ loài thêm ghi nhận đã duyệt + vai trò sinh thái.
- Khám phá: toolbar select dạng pill, view Lưới/Danh sách/Bản đồ thành segmented control, thêm sắp xếp **Nhiều ghi nhận nhất**.
- Footer 4 cột điều hướng đầy đủ; Học tập thêm bảng thuật ngữ, Tin tức thêm bài + ghi chú kiểm duyệt, Nhận diện ảnh thêm mẹo chụp.
- Dark mode tinh chỉnh bề mặt/viền/chip/ô tìm kiếm; kiểm chứng Playwright desktop 1440 + mobile 390: không tràn ngang, không lỗi console.

## Mở rộng hệ sinh thái 83 trang (P01..P80 + S01..S03)

- **Design System**: `css/tokens.css`, `css/base.css`, `css/fluid.css`, `css/components.css`, `css/pages.css`, `css/showcase.css`, `css/stitch-bridge.css` giữ nguyên palette 9 màu (`#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`), bổ sung Bento 12 cột, vi tương tác spring `< 300ms`, spotlight hover, modal/drawer/table/badge/chip và A11y Studio (`kb-text-size`, `kb-lang`).
- **Kho dữ liệu & Shell**: `js/data.js` (`window.WIKI_*`), `js/manifest.js` (83 trang P01..P80 + S01..S03, 17 `PageFunctions`), `js/rbac-shell.js` (Mega Menu lọc nhanh + Command Palette `Ctrl+K` + Role Switcher + A11y persistence), `js/app.js` (`window.WIKI_UI`), `js/illustrations.js` (`window.WIKI_ART`).
- **Hợp đồng dùng chung**: Xem chi tiết tại `docs/DESIGN-SYSTEM-CONTRACT.md`.

## Hoàn thiện 99 trang + bộ skill UI (v2.4)

- **Bộ skill giao diện** đã có trên đĩa tại `~/.agents/skills` và được dùng làm chuẩn kiểm định: `taste-skill` (chống AI slop), `emil-design-eng` (vi tương tác < 300ms, nhấn `scale(0.97)`), `impeccable` (spacing/typography/tương phản), `web-design-guidelines` (a11y/responsive), `ui-skills`, `frontend-design`.
- **16 page riêng** (manifest P81–P95 + S04) sinh bằng `tools/build_pages.py` từ khung `pages/404.html`: bệnh lý & IPM, cây trồng, mạng liên kết sinh thái, thư viện ảnh mẫu vật, phòng thống kê S-01–S-04, thuật ngữ (tìm tại chỗ), hướng dẫn, hàng đợi góp ý, kiểm tra ảnh 5 mục, quản trị người dùng, lịch sử phiên bản, đồng bộ GBIF/COL/WFO, thêm/sửa nút phân loại, lỗi 500, nhật ký cập nhật, tuyên bố trợ năng. Năm page chung (thành tựu, chứng nhận, tri ân, bộ sưu tập, sổ hiện trường) thuộc đợt P49–P80 — builder không sinh lại.
- **Manifest hợp nhất 99 trang** (P01–P95 + S01–S04) trong `js/manifest.js`: không trùng mã/route, mọi file HTML đều có entry; Atlas và Mega Menu tự hiện theo vai trò. Tên tỉnh trên page mới theo 5 đơn vị BR-18 (NQ 202/2025) kèm tên cũ trong ngoặc.
- **Polish**: vòng focus đổi từ `--accent` (2,88:1) sang `--primary-strong` (6,8:1); class `.ui-press` + `.filter-on` trong `css/stitch-bridge.css`; header mobile ẩn nút Đăng ký và chữ thương hiệu ở màn ≤ 540px để không cắt mép.
- **Kiểm chứng**: `python tools/check.py` PASS (99 page); Playwright desktop 1440 + mobile 390 trên 14 page mẫu: không lỗi console, không tràn ngang; lọc bệnh theo nhóm, tìm thuật ngữ, lưu bộ sưu tập và đổi role (Khách → 403 ở trang quản trị, Viện trưởng mở được) đều chạy.
