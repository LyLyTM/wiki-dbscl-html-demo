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

Trên máy tính, đổi vai trò ở góc dưới phải. Trên điện thoại, dùng biểu tượng tài khoản ở thanh đầu trang. Năm vai trò gồm Khách, Thành viên, Chuyên gia, Quản trị và Viện trưởng. Đây là mô phỏng phân quyền trên thiết bị.

## Hồ sơ, bản đồ và dữ liệu thực địa

- [Hồ sơ](pages/species.html?id=ray-nau) gộp P03 và P04. Liên kết cũ `species-360.html` chuyển tiếp cả mã loài và mục đang xem.
- [Mạng sinh thái](pages/ecology-web.html) có bốn sinh cảnh. [Đồ thị tri thức](pages/knowledge-graph.html) lọc quan hệ trực tiếp hoặc mở rộng, cho phép xem nguồn và chọn các loài đang hiển thị để tải. Nội dung và DOI trong bộ mẫu cần được kiểm chứng độc lập trước khi trích dẫn.
- [Bản đồ 2026](pages/map.html) và [Atlas loài](pages/province-atlas.html) đối chiếu Nghị quyết 202/2025/QH15. Mười hai địa bàn cũ thuộc năm đơn vị vùng lõi. Dữ liệu Long An cũ nằm trong Tây Ninh liên kết. Thêm `?view=legacy&province=Long%20An` để mở địa giới cũ. Ranh giới minh họa được gộp từ Natural Earth 1:10 triệu, không dùng cho mục đích pháp lý. Dựng lại bằng `python tools/build_mekong.py THU_MUC_SHP` với pyshp, shapely và các bộ [Admin 1](https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_1_states_provinces.zip), [Rivers](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_rivers_lake_centerlines.zip).
- [Tải dataset](pages/dataset-download.html) tạo ZIP cục bộ từ 36 hồ sơ mẫu. Bộ mẫu có 20 quan sát đã duyệt (phủ đủ 13 tỉnh cũ / 6 đơn vị 2026) và 12 ảnh minh họa đã duyệt có giấy phép. Gói công khai bỏ tọa độ, tách biệt với xuất Darwin Core có phân quyền. Khi thay đổi nguồn ảnh, chạy `python tools/build_preview_cache.py` với Node và Pillow để cập nhật bộ JPEG ngoại tuyến.
- [Nhận diện](pages/identify.html) cần quyền camera. Chỉ khi bấm gửi, trình duyệt mới POST một ảnh dạng multipart với trường `image` đến `/api/recognize`. Trang mở từ ổ đĩa dùng địa chỉ thử `http://localhost:5110/api/recognize`. Để dùng API của dự án A, phục vụ giao diện cùng nguồn qua HTTPS hoặc localhost, đăng nhập bằng tài khoản đủ quyền và để ASP.NET tạo trường ẩn `__RequestVerificationToken` trong trang. Máy chủ tĩnh và vai trò mô phỏng không cấp phiên đăng nhập.
- Chạy `python -B tools/check_field_ui.py` và `python -B tools/check_network_download.py` để thử luồng bằng Chromium. Kiểm thử camera dùng video giả lập và chặn yêu cầu API tại trình duyệt.

## Bản giao diện P96–P119

- [Khám phá theo nhu cầu](pages/discover.html) hiển thị các công cụ phù hợp với vai trò đang xem. Dùng Ctrl+K để mở nhanh bằng tên hoặc mã trang.
- [Tìm kiếm nâng cao](pages/advanced-search.html) lọc bộ mẫu 36 hồ sơ (Côn trùng, Thực vật, Bệnh lý và Động vật Sách Đỏ). Có thể lưu tối đa 20 bộ lọc và mở lại trên cùng thiết bị.
- [Chuyến thực địa](pages/field-trips.html) có kế hoạch và checklist. [Lộ trình học](pages/learning-paths.html) ghi nhớ thẻ cần ôn.
- Từ vai trò Chuyên gia, thử [nhập CSV hoặc TSV](pages/import-data.html) bằng dữ liệu mẫu. Quản trị có thể [lập lịch báo cáo](pages/scheduled-reports.html). Lịch được lưu cục bộ, không tự gửi email.
- Xem [ảnh nghiệm thu](docs/preview) và [báo cáo kiểm tra](docs/NGHIEM-THU-GUI.md).

### Dựng lại khi phát triển

Bản HTML đã có sẵn CSS. Chỉ cần các lệnh dưới đây khi thay đổi mẫu trang hoặc thêm lớp Tailwind. Dùng PowerShell ở thư mục dự án.

```powershell
python -B tools/build_next.py
npm install --prefix "$env:TEMP/wiki-css-build" --no-audit --no-fund --ignore-scripts tailwindcss@3.4.17 @tailwindcss/forms@0.5.10 @tailwindcss/container-queries@0.1.1
$env:NODE_PATH = "$env:TEMP/wiki-css-build/node_modules"
node tools/build_styles.cjs
node tools/manifest_check.cjs --docs
python tools/check.py
```

Các mẫu trong `tools/*_pages.py` của bộ dựng `build_next.py` chỉ ghi P96–P119. Chỉnh trực tiếp hai danh sách cây trồng và bệnh trong HTML. CSS tiện ích trong `assets/styles` được biên dịch theo cấu hình của từng nhóm trang. Phông chữ được lưu trong `assets/fonts` cùng giấy phép tương ứng.

## Cấu trúc

```
index.html            Trang chủ atlas, tìm kiếm và bản đồ
pages/                Hệ sinh thái 149 trang chính thức + 20 trang chuyển hướng tương thích (169 tệp gồm index.html):
                      - Menu chính tinh gọn chỉ hiển thị 34 mục trụ cột (Khách thấy 20 mục); trang chuyên sâu mở qua ô lọc, Ctrl+K hoặc Sơ đồ Atlas
                      - Tra cứu & Khoa học (P01..P13, P49..P58, P81..P85, P120..P144; đã gộp các trang trùng vào trang chuẩn)
                      - AI, Edge Jetson & Dữ liệu (P14..P18, P71, P114..P116, P126, P155..P159, P164..P165)
                      - Đóng góp, Kiểm duyệt & Cộng đồng (P28..P40, P59..P69, P87..P89, P103..P113, P128..P130, P145..P154)
                      - Quản trị, Bảo mật, SSO & Studio (P19..P27, P41..P48, P72..P79, P90..P95, P117..P119, P132..P135, P163, S01..S04)
                      - Mở rộng khoa học, cộng đồng và vận hành (P81..P95, P120..P135)
css/tokens.css        Palette 9 màu xanh lục kem + Dark Mode + A11y Studio presets
css/base.css          Nền, typography fluid, reduced-motion/forced-colors/print
css/components.css    Header/footer, bento, card, badge/chip, modal/drawer, toast
css/fluid.css         Auto-fit & Bento 12 cột: clamp/container queries/minmax
css/pages.css         Tinh chỉnh riêng cho từng cụm trang (graph, cert, quiz, chat)
css/showcase.css      Khối showcase trang chủ & pillar links
css/stitch-bridge.css Cầu nối 9 màu + .ds-* primitives + Mega Menu + Ctrl+K
js/data.js            Dữ liệu miền đồng bộ repo A (window.WIKI_*)
js/wiki-store.js      Lõi State liên trang WIKI_STORE (BR-02, BR-06, 5×5 km, +10đ, AuditLog)
js/roles.js           Bộ chuyển 5 vai trò RBAC (guest/member/expert/admin/director)
js/manifest.js        Lõi 5 bảng RBAC+ABAC đăng ký 149 trang chính thức, 20 redirect tương thích & 17 PageFunctions
js/rbac-shell.js      Zero-Load guard, Mega Menu lọc nhanh, Ctrl+K, Role Dock, A11y
js/illustrations.js   Bộ icon WIKI_ICONS (ZERO emoji) & SVG vector khoa học (WIKI_ART)
js/app.js             Partial header/footer, tabs, spotlight, window.WIKI_UI
js/science-pages.js   Tương tác nhóm Khoa học & Dữ liệu (P49..P58)
js/science-extra.js   Tương tác khoa học chuyên sâu (P122, P136..P144)
js/community-pages.js Tương tác nhóm Cộng đồng & Học tập (P59..P69)
js/community-extra.js Tương tác cộng đồng & nông dân ĐBSCL (P145..P154)
js/platform-pages.js  Tương tác nhóm AI, Jetson & Quản trị (P70..P80)
js/platform-extra.js  Tương tác 48 bảng PG16, 30 BR, Benchmark & IN4211 (P155..P164)
docs/PAGE-FUNCTION-ROLE-MAP.md  Đặc tả 149 trang chính thức, 5 vai trò & 17 PageFunctions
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
- Ảnh, SVG, phông chữ và CSS được tải từ thư mục assets và css.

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

## Mở rộng hệ sinh thái 168 trang (P04 gộp vào P03)

- **Design System**: `css/tokens.css`, `css/base.css`, `css/fluid.css`, `css/components.css`, `css/pages.css`, `css/showcase.css`, `css/stitch-bridge.css` giữ nguyên palette 9 màu (`#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`), bổ sung Bento 12 cột, Role Dock gọn nhẹ bán trong suốt, progress ring `.ds-ring`, workflow pill và A11y Studio (`kb-text-size`, `kb-lang`).
- **Lõi State & Icon SVG**: `js/wiki-store.js` (`window.WIKI_STORE`: luồng kiểm duyệt 4 mắt BR-06, cổng công khai BR-02, làm mờ 5×5 km, sổ cái điểm, Watchlist, AuditLog) và `js/illustrations.js` (`window.WIKI_ICONS` + bản đồ Vector 13 tỉnh tương tác + Heatmap/Radar/Confusion Matrix SVG).
- **Kho dữ liệu & Shell**: `js/data.js` (`window.WIKI_*` đầy đủ 48 bảng PG16, 30 BR, 7 VQG/KBT, 12 thiên địch, 10 cây IPM, YOLOv12 EXP-002/003), `js/manifest.js` (168 trang & 17 `PageFunctions`), `js/rbac-shell.js` (Mega Menu lọc nhanh + Ctrl+K tìm cả trang, loài, 48 bảng và 30 BR), `js/app.js` (`window.WIKI_UI`).
- **Hợp đồng dùng chung**: Xem chi tiết tại `docs/DESIGN-SYSTEM-CONTRACT.md`.

## Hoàn thiện 99 trang + bộ skill UI (v2.4)

- **Bộ skill giao diện** đã có trên đĩa tại `~/.agents/skills` và được dùng làm chuẩn kiểm định: `taste-skill` (chống AI slop), `emil-design-eng` (vi tương tác < 300ms, nhấn `scale(0.97)`), `impeccable` (spacing/typography/tương phản), `web-design-guidelines` (a11y/responsive), `ui-skills`, `frontend-design`.
- **16 page riêng** (manifest P81–P95 + S04) sinh bằng `tools/build_pages.py` từ khung `pages/404.html`: bệnh lý & IPM, cây trồng, mạng liên kết sinh thái, thư viện ảnh mẫu vật, phòng thống kê S-01–S-04, thuật ngữ (tìm tại chỗ), hướng dẫn, hàng đợi góp ý, kiểm tra ảnh 5 mục, quản trị người dùng, lịch sử phiên bản, đồng bộ GBIF/COL/WFO, thêm/sửa nút phân loại, lỗi 500, nhật ký cập nhật, tuyên bố trợ năng. Năm page chung (thành tựu, chứng nhận, tri ân, bộ sưu tập, sổ hiện trường) thuộc đợt P49–P80 — builder không sinh lại.
- **Manifest hợp nhất 99 trang** (P01–P95 + S01–S04) trong `js/manifest.js`: không trùng mã/route, mọi file HTML đều có entry; Atlas và Mega Menu tự hiện theo vai trò. Tên tỉnh trên page mới theo 5 đơn vị BR-18 (NQ 202/2025) kèm tên cũ trong ngoặc.
- **Polish**: vòng focus đổi từ `--accent` (2,88:1) sang `--primary-strong` (6,8:1); class `.ui-press` + `.filter-on` trong `css/stitch-bridge.css`; header mobile ẩn nút Đăng ký và chữ thương hiệu ở màn ≤ 540px để không cắt mép.
- **Kiểm chứng**: `python tools/check.py` PASS (99 page); Playwright desktop 1440 + mobile 390 trên 14 page mẫu: không lỗi console, không tràn ngang; lọc bệnh theo nhóm, tìm thuật ngữ, lưu bộ sưu tập và đổi role (Khách → 403 ở trang quản trị, Viện trưởng mở được) đều chạy.

## Mở rộng v2.5 — P120–P135

- **16 trang mở rộng** bằng `tools/build_more.py` (P120–P135): loài xâm lấn, thụ phấn, khu bảo tồn/VQG, mã vạch DNA, thư viện âm thanh, chỉ mục đồng nghĩa, xác minh mẫu vật bằng mã, phiên bản mô hình & ánh xạ nhãn, tri thức bản địa, onboarding 3 bước, cảnh báo dịch hại, duyệt nhiều cấp, chất lượng dữ liệu, sao lưu & khôi phục, quyền riêng tư, điều khoản sử dụng. Mỗi page có breadcrumb và khối “Trang liên quan” đi đúng logic nghiệp vụ.
- **Logic tương tác** lưu trên trình duyệt: onboarding tích bước, cảnh báo theo dõi theo đơn vị, khám phá theo vai trò, lọc nâng cao đa tiêu chí, tra DNA/mẫu vật theo mã.
- **Manifest hợp nhất 139 trang** (P01–P135 + S01–S04): không trùng mã/route, không route thiếu file, không file thiếu entry; số trang trên trang chủ và manifest đã đồng bộ 139. Phân quyền mới: mô hình/duyệt nhiều cấp/chất lượng dữ liệu từ Chuyên gia, sao lưu từ Admin.

## Mở rộng v2.6 — dựng bù 29 page P136–P164, tổng 168 trang

- Đợt song song đã đăng ký sẵn P136–P164 trong manifest nhưng chưa sinh file; `tools/build_more2.py` dựng bù đủ 29 page (cố vấn IPM, lịch vụ lúa, thiên địch, mặn/phèn, khóa lưỡng phân tương tác, atlas đơn vị BR-18, máy tính Shannon/Simpson, nhiệm vụ công dân, đoàn khảo sát, diễn đàn định danh, quỹ học bổng, góc nhà nông chữ lớn, giáo án STEM, sàn tiêu bản, cố vấn, báo cáo tác động, schema 48 bảng, phòng Lab BR, benchmark YOLO, RAG eval, ETL, API sandbox, kiểm kê DwC, SeaweedFS, webhook, trình diễn luận văn) — layout xoay vòng sections/bảng/tương tác máy tính riêng.
- **Tổng hợp nhất 168 trang** (P01–P164 + S01–S04): manifest không trùng mã/route, không route thiếu file, không file thiếu entry; số trang trên trang chủ đã đồng bộ 168.

## Luồng E2E liên trang & Đồ họa SVG chuẩn (Đợt 3)

- **Kiểm duyệt 4 mắt & Cộng điểm thật (`window.WIKI_STORE`)**: Gửi quan sát ở `pages/contribute.html` → kiểm tra khóa tự duyệt **BR-06** ở `pages/review.html` → duyệt đủ 2 vòng với vai trò `expert`/`admin`/`director` → ghi nhận tại `pages/observations.html`, tăng `+10đ` tại `pages/achievements.html` và lưu vết `pages/audit-log.html`.
- **Cổng công khai BR-02 & Che 5×5 km**: Quan sát `ChoDuyet1/2` ẩn với `guest`; loài IUCN `VU/EN/CR` tự động làm mờ tọa độ lưới 5×5 km cho `guest`/`member`.
- **Watchlist, Sổ tay & API Keys**: Lưu Watchlist từ `pages/explore.html` đồng bộ ngay sang `pages/watchlist.html`; ghi chú từ `pages/species.html` sang `pages/field-notebook.html`; xoay/thu hồi API key và phiên từ `pages/jetson-api-keys.html` / `pages/sessions-security.html`.
- **ZERO Emoji thô — 100% `window.WIKI_ICONS` & `window.WIKI_ART`**: Toàn bộ giao diện dùng icon SVG nội tuyến và đồ thị vector tương tác (Bản đồ 13 tỉnh ĐBSCL, Heatmap xâm nhập mặn 13×12, Radar dịch hại, Confusion Matrix YOLOv12, Knowledge Graph Zoom/Pan).
- **Nghiệm thu cuối**: `tools/check.py` (168/168 trang HTML, 0 lỗi), `node --check` 21/21 file JS, Playwright 504 lượt (`1440×900` Light/Dark + `390×844` Mobile) và hậu kiểm visual đạt 100% PASS.
