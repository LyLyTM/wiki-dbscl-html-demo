# Kiến Trúc Siêu Responsive & Ma Trận Kiểm Định 50 Thể Loại Màn Hình

> Tài liệu kỹ thuật chuẩn hóa hệ thống hiển thị đa tỷ lệ (từ `240×240` Smartwatch đến `7680×4320` 8K UHD, `5120×1440` Super Ultrawide 32:9, điện thoại màn hình dài, máy gập Foldable, màn dọc Kiosk 9:16 / 9:21 và chuẩn điện ảnh Cinema 1.43:1 – 2.39:1) của **Biosphere Wiki ĐBSCL** (`wiki-dbscl-html-demo`).

---

## 1. Tổng Quan Kiến Trúc Siêu Responsive 3 Tầng

Hệ thống responsive của dự án kết hợp đồng thời **CSS hiện đại không phụ thuộc JS** và **cảm biến viewport nhẹ trên Shell** để đảm bảo trải nghiệm mượt mà, zero overflow từ lần vẽ đầu tiên (First Paint) cho toàn bộ **114 Siêu Trang hoạt động** (+ 55 trang chuyển hướng tương thích = 169 tệp HTML):

### Tầng 1 — Lõi CSS Fluid & Bridge (`css/fluid.css`, `css/stitch-bridge.css`, `css/tokens.css`, `css/base.css`, `css/omni-studio.css`)
- **Chống tràn ngang tuyệt đối (`240px` → `7680px`)**: áp dụng `min-width: 0; max-width: 100%; overflow-wrap: anywhere` cho các khối con lưới/flex trong `<main>`, bảo vệ khung cuộn chủ đích (`.atlas-viewport`, `#kg-svg-stage`, `.wiki-auto-table-wrap`).
- **Typography & Container Full-Width Fluid**: đặt `--shell: 100%`, gỡ bỏ khóa cứng `1360px`/`1440px`/`1280px` để vùng nội dung chính giãn kín bề rộng màn hình (`>= 85% innerWidth` từ `1920px` đến `7680px` 8K) với `padding-inline: clamp(12px, 2.2vw, 56px)`, trong khi vẫn giữ độ dài dòng văn bản (`68ch–76ch`) dễ đọc.
- **Lưới Card Auto-Fill & Virtualization (`WIKI_SCALE.VirtualGrid`)**: thay lưới cột cố định bằng `repeat(auto-fit, minmax(min(100%, 260px), 1fr))` để tự động co về `1 cột` ở `240px`/`280px` và bung thành `>= 4 cột` (FHD 1920), `>= 6 cột` (UWQHD 3440), `>= 10 cột` (Super Ultrawide 5120 / 8K 7680). Khi kết hợp `WIKI_SCALE.VirtualGrid`, batch đầu tiên luôn render `>= computeResponsivePageSize()` (12 ở màn nhỏ, 24 ở FHD, 36 ở Ultrawide/5K/8K) để bảo đảm mật độ cột đầy đủ ngay lần vẽ đầu.
- **Chế độ màn hình ngắn dẹt (Short Landscape)**: kích hoạt qua `@media (max-height: 500px) and (orientation: landscape)` và `html[data-vp-short="1"]`, thu gọn chiều cao header, giảm `min-height` của hero/viewfinder/canvas, tắt sticky gây che khuất nội dung.
- **Safe-Area & Vùng chạm WCAG 2.2 AA**: hỗ trợ `env(safe-area-inset-top/right/bottom/left)` cho header, footer, modal và Role Dock khi xoay ngang; các nút/chip tương tác trên thiết bị cảm ứng (`@media (pointer: coarse)` / `max-width: 720px`) bảo đảm vùng chạm tối thiểu `44×44px`.
- **Bảo toàn tuyệt đối Palette 9 màu**: mọi sắc thái dẫn xuất đều dùng `color-mix(in srgb, ...)` và CSS custom properties, tuân thủ 100% kiểm tra tĩnh của `tools/check.py`.

### Tầng 2 — Stylesheet Tính Năng Chuyên Biệt (`css/*.css`)
- `showcase.css`, `atlas-map.css`, `atlas-multiplane.css`, `ask-studio.css`, `network.css`, `camera.css`, `dossier.css`, `dataset-download.css`, `food-web.css`, `auth.css`, `discovery.css`, `field-guide.css`, `journeys.css`, `reports.css`, `taxonomy-studio.css`.
- Loại bỏ toàn bộ `min-width` / `flex-basis` cứng gây tràn ở dải `240px–360px` (thay bằng `min(Xpx, 100%)` và lưới `auto-fit`), chuyển tablist/toolbar sang `flex-wrap: wrap` trên màn hẹp, và giới hạn `max-height` theo `dvh` trên màn xoay ngang ngắn dẹt hoặc Cinema/Ultrawide.
- Tích hợp `#dataset-download` trong `pages/data.html#tab-download` (nạp `dataset-download.css`) bảo đảm bung Full-Width `>= 85% innerWidth` ở các màn hình rộng `>= 1920px`.

### Tầng 3 — Cảm Biến Viewport & Bảo Vệ Bảng Tự Động (`js/rbac-shell.js`)
- **`syncResponsiveViewport()`** (lắng nghe `resize` qua `requestAnimationFrame` + `orientationchange`, xuất API `window.WIKI_RESPONSIVE`): gắn bộ thuộc tính lên `document.documentElement`:
  - `data-vp-bucket`: phân loại theo nhóm tỷ lệ (`square-classic`, `widescreen`, `mobile-tall`, `ultrawide`, `super-ultrawide`, `vertical`, `cinema`).
  - `data-vp-orientation`: `portrait` | `landscape` | `square`.
  - Cờ nhanh: `data-vp-micro="1"` (`w <= 340`), `data-vp-short="1"` (`h <= 500`), `data-vp-ultra="1"` (`w >= 2200`), `data-vp-fold="1"` (Foldable mở), `data-vp-cinema="1"` (tỷ lệ điện ảnh).
  - Biến CSS thực thời: `--vp-w`, `--vp-h`, `--vp-ratio` và `data-vp-ratio`.
- **`wrapLooseTables()`**: tự động bọc mọi `<table>` chưa có khung cuộn trong `<main>` bằng `.wiki-auto-table-wrap` (`overflow-x: auto; overscroll-behavior-x: contain`).
- **Định vị thông minh cho Mega Menu, Role Dock, Control Drawer & Command Palette**: bám sát `header.getBoundingClientRect().bottom + 4` trên màn nhỏ/ngắn để không bị khuất nút đóng và giữ focus trap bàn phím chuẩn WCAG 2.2 AA.

---

## 2. Bảng Đầy Đủ 50 Thể Loại Màn Hình (5 Nhóm Tỷ Lệ)

### Nhóm 1 — Vuông & Cổ điển (9 màn: `S01`–`S09`)

| Mã | Nhóm | Tỷ lệ | Độ phân giải | Thiết bị tiêu biểu | Chiến lược CSS / JS tương ứng |
|---|---|---|---|---|---|
| `S01` | Vuông & Cổ điển | `1:1` | `240×240` | Smartwatch / Micro Square | `data-vp-bucket="square-classic"`, `data-vp-micro="1"`, `data-vp-short="1"`; header siêu gọn, ẩn nhãn phụ, `h1` co về `1.35rem–1.5rem`, tất cả lưới về 1 cột `1fr`, modal `min(calc(100vw - 12px), ...)`. |
| `S02` | Vuông & Cổ điển | `1:1` | `360×360` | Z Flip Cover | `data-vp-bucket="square-classic"`, `data-vp-short="1"`; ưu tiên khối tương tác chính gọn trong 1 màn vuông, tự bọc bảng cuộn ngang `.wiki-auto-table-wrap`. |
| `S03` | Vuông & Cổ điển | `1:1` | `720×720` | BlackBerry Passport | `data-vp-bucket="square-classic"`, `data-vp-orientation="square"`; bố cục 2 cột cân đối cho `.bento-12`, giới hạn tỷ lệ ảnh/bản đồ không kéo dài theo trục dọc. |
| `S04` | Vuông & Cổ điển | `5:4` | `1280×1024` | LCD Công nghiệp / Y tế | `data-vp-bucket="square-classic"`; giữ sidebar + nội dung chính hài hòa (`.ds-split-sidebar`), lưới 2–3 cột tối ưu mật độ đọc dữ liệu khoa học. |
| `S05` | Vuông & Cổ điển | `4:3` | `640×480` | CRT / VGA cổ điển | `data-vp-bucket="square-classic"`, `data-vp-short="1"`; thu mảnh header & padding dọc, xếp 1–2 cột gọn, tắt sticky bar nặng chiếm khung nhìn. |
| `S06` | Vuông & Cổ điển | `4:3` | `1024×768` | iPad / Máy chiếu ngang | `data-vp-bucket="square-classic"`; mốc chuyển đổi tablet ngang, bản đồ ĐBSCL và bộ lọc đặt song song gọn gàng trong 1 khung hình. |
| `S07` | Vuông & Cổ điển | `3:4` | `768×1024` | iPad tiêu chuẩn dọc | `data-vp-bucket="square-classic"`, `data-vp-orientation="portrait"`; ưu tiên 2 cột card `auto-fit`, bảng và sơ đồ đồ thị tri thức vừa khít chiều rộng `768px`. |
| `S08` | Vuông & Cổ điển | `3:2` | `1440×960` | Surface / Laptop sáng tạo | `data-vp-bucket="square-classic"`; container đạt chuẩn `1440px`, không gian dọc rộng thuận lợi cho lưới Bento 3–4 cột và đọc hồ sơ loài. |
| `S09` | Vuông & Cổ điển | `3:2` | `2160×1440` | Surface Pro HiDPI | `data-vp-bucket="square-classic"`; mở rộng shell hợp lý (`~1600px–1760px`), giữ `max-width: 72ch` cho đoạn văn và SVG vector sắc nét. |

### Nhóm 2 — Rộng tiêu chuẩn Widescreen (12 màn: `S10`–`S21`)

| Mã | Nhóm | Tỷ lệ | Độ phân giải | Thiết bị tiêu biểu | Chiến lược CSS / JS tương ứng |
|---|---|---|---|---|---|
| `S10` | Widescreen | `16:10` | `1280×800` | Laptop nhỏ | `data-vp-bucket="widescreen"`; bố cục desktop chuẩn 2–3 cột, header 1 dòng đủ thanh tìm kiếm nhanh & Mega Menu. |
| `S11` | Widescreen | `16:10` | `1440×900` | MacBook Air / Dell XPS | `data-vp-bucket="widescreen"`; tỷ lệ vàng làm việc, lưới Bento 12 cột cân đối giữa nội dung chính và bảng điều khiển phụ. |
| `S12` | Widescreen | `16:10` | `1920×1200` | WUXGA | `data-vp-bucket="widescreen"`; hiển thị rộng rãi bản đồ + chi tiết tỉnh đồng thời, bảng dữ liệu hiển thị trọn không cần cuộn ngang. |
| `S13` | Widescreen | `16:10` | `2560×1600` | WQXGA 2.5K | `data-vp-bucket="widescreen"`, `data-vp-ultra="1"`; nới `--shell` lên `1760px`, lưới `auto-fit` tăng lên 4 cột card mượt mà. |
| `S14` | Widescreen | `5:3` | `800×480` | WVGA cổ điển | `data-vp-bucket="widescreen"`, `data-vp-short="1"`; kích hoạt chế độ landscape chiều cao thấp (`<= 500px`), thu gọn hero/viewfinder theo `dvh`. |
| `S15` | Widescreen | `5:3` | `1280×768` | WXGA | `data-vp-bucket="widescreen"`; giữ bố cục desktop gọn, giới hạn chiều cao khung bản đồ `.atlas-viewport` vừa màn hình. |
| `S16` | Widescreen | `16:9` | `1280×720` | HD | `data-vp-bucket="widescreen"`; đảm bảo phần đầu trang (above-the-fold) chứa trọn tiêu đề, tìm kiếm và lối vào chính không bị đẩy khuất. |
| `S17` | Widescreen | `16:9` | `1366×768` | Laptop phổ thông | `data-vp-bucket="widescreen"`; tối ưu khoảng đệm ngang tránh tràn ở thanh điều hướng và form lọc nhiều trường. |
| `S18` | Widescreen | `16:9` | `1920×1080` | Full HD | `data-vp-bucket="widescreen"`; mốc chuẩn thiết kế chủ đạo, đầy đủ không gian cho bản đồ tương tác, đồ thị tri thức và bảng 4 mắt. |
| `S19` | Widescreen | `16:9` | `2560×1440` | 2K QHD | `data-vp-bucket="widescreen"`, `data-vp-ultra="1"`; nới container lên `1760px`, tránh khoảng trống hai bên quá rộng. |
| `S20` | Widescreen | `16:9` | `3840×2160` | 4K UHD | `data-vp-bucket="widescreen"`, `data-vp-ultra="1"`; mở rộng shell theo `min(92vw, 2240px)`, tăng cột lưới `auto-fit` lên 4–5 cột, giữ độ dài dòng đọc `<= 76ch`. |
| `S21` | Widescreen | `16:9` | `7680×4320` | 8K UHD | `data-vp-bucket="widescreen"`, `data-vp-ultra="1"`; mở rộng `--shell` tối đa `2240px`, nâng nhẹ tỷ lệ chữ bằng `clamp()` ở `min-width: 5000px`, kiểm soát tràn 0px. |

### Nhóm 3 — Smartphone màn hình dài (12 màn: `S22`–`S33`)

| Mã | Nhóm | Tỷ lệ | Độ phân giải | Thiết bị tiêu biểu | Chiến lược CSS / JS tương ứng |
|---|---|---|---|---|---|
| `S22` | Smartphone dài | `18:9 / 2:1` | `360×720` | Portrait | `data-vp-bucket="mobile-tall"`; 1 cột mạch lạc, wrap toàn bộ chip/tab/form, bảng tự bọc `.wiki-auto-table-wrap`. |
| `S23` | Smartphone dài | `18:9 / 2:1` | `720×360` | Landscape | `data-vp-short="1"`, `orientation: landscape`; thu mỏng header, hạ `min-height` hero & canvas xuống `<= 68dvh`, tôn trọng `safe-area-inset`. |
| `S24` | Smartphone dài | `18.5:9` | `360×740` | Samsung S8/S9 Portrait | `data-vp-bucket="mobile-tall"`; căn gọn padding card `12px–14px`, bộ lọc và form tìm kiếm xếp dọc không tràn biên phải. |
| `S25` | Smartphone dài | `19:9` | `360×760` | Android Notch Portrait | `data-vp-bucket="mobile-tall"`; kết hợp `viewport-fit=cover` + `safe-area-inset-top`, thanh nhảy chương `#sp-jump-nav` tự xuống dòng. |
| `S26` | Smartphone dài | `19.5:9` | `390×844` | iPhone chuẩn Portrait | `data-vp-bucket="mobile-tall"`; mốc mobile chủ đạo, Mega Menu bám sát đáy header, nút bấm đạt vùng chạm `>= 44×44px`. |
| `S27` | Smartphone dài | `19.5:9` | `430×932` | iPhone Pro Max Portrait | `data-vp-bucket="mobile-tall"`; lưới nhỏ `.sc-mini-trio` tự co giãn 2–3 cột theo `auto-fit`, hình ảnh loài sắc nét không méo tỷ lệ. |
| `S28` | Smartphone dài | `19.5:9` | `844×390` | iPhone Landscape | `data-vp-short="1"`, `safe-area-inset-left/right`; tắt sticky phụ (`.fg-preview`, `.pack-summary`, `#sp-jump-nav`), Mega Menu giới hạn `calc(100dvh - 64px)`. |
| `S29` | Smartphone dài | `20:9` | `360×800` | Android phổ biến Portrait | `data-vp-bucket="mobile-tall"`; bố cục dọc tối ưu cuộn một tay, toàn bộ form OTP / bộ lọc tra cứu nằm gọn trong `360px`. |
| `S30` | Smartphone dài | `20:9` | `412×915` | Android FHD+ Portrait | `data-vp-bucket="mobile-tall"`; giữ nhịp khoảng cách chuẩn 4px/8px, card thông tin và nút CTA chính luôn nằm trọn trong khung nhìn. |
| `S31` | Smartphone dài | `20:9` | `915×412` | Android Landscape | `data-vp-short="1"`; nén khoảng đệm dọc của `.auth-shell`, `.sc-hero`, `.viewfinder` để thao tác dễ trên chiều cao `412px`. |
| `S32` | Smartphone dài | `21:9` | `360×840` | Sony Xperia Portrait | `data-vp-bucket="mobile-tall"`; màn hình siêu dài dọc, tránh khoảng trống cố định theo `vh` gây lệch tỷ lệ giữa các khối nội dung. |
| `S33` | Smartphone dài | `21:9` | `840×360` | Sony Xperia Landscape | `data-vp-short="1"`; kiểm soát chặt chiều cao header (`<= 162px`), đồ thị `#kg-svg-stage` và bản đồ co gọn theo `62dvh`. |

### Nhóm 4 — Siêu rộng Ultrawide & Super Ultrawide (6 màn: `S34`–`S39`)

| Mã | Nhóm | Tỷ lệ | Độ phân giải | Thiết bị tiêu biểu | Chiến lược CSS / JS tương ứng |
|---|---|---|---|---|---|
| `S34` | Siêu rộng | `21:9` | `2560×1080` | Ultrawide WFHD | `data-vp-bucket="ultrawide"`, `data-vp-ultra="1"`; nới `--shell` lên `1760px`, bản đồ + bảng chọn tối ưu ngang và khống chế chiều cao `<= 72dvh`. |
| `S35` | Siêu rộng | `21:9` | `3440×1440` | Ultrawide UWQHD | `data-vp-bucket="ultrawide"`, `data-vp-ultra="1"`; lưới thẻ mở rộng 6+ cột cân xứng, `#kg-app` mở rộng tới `1840px` cho đồ thị rộng thoáng. |
| `S36` | Siêu rộng | `24:10` | `3840×1600` | Ultrawide QHD+ | `data-vp-bucket="ultrawide"`, `data-vp-ultra="1"`; tăng cột lưới dữ liệu/gói tải Darwin Core, giữ cột văn bản đọc ở `<= 76ch`. |
| `S37` | Siêu rộng | `32:10` | `3840×1200` | Dual 16:10 | `data-vp-bucket="super-ultrawide"`, `data-vp-ultra="1"`; nới container tới `2240px`, hạn chế kéo giãn ngang vô hạn gây mỏi cổ khi đọc. |
| `S38` | Siêu rộng | `32:9` | `3840×1080` | Super Ultrawide 49" | `data-vp-bucket="super-ultrawide"`, `data-vp-ultra="1"`; kết hợp mở rộng ngang `2240px` và khống chế chiều cao media/bản đồ theo `dvh`. |
| `S39` | Siêu rộng | `32:9` | `5120×1440` | Super Ultrawide DQHD 49"/57" | `data-vp-bucket="super-ultrawide"`, `data-vp-ultra="1"`; lưới `>= 10 cột` `auto-fit` cho kho loài/thẻ học tập, typography tỷ lệ cao cân đối. |

### Nhóm 5 — Đặc thù: Màn hình gập, Dọc & Điện ảnh (11 màn: `S40`–`S50`)

| Mã | Nhóm | Tỷ lệ | Độ phân giải | Thiết bị tiêu biểu | Chiến lược CSS / JS tương ứng |
|---|---|---|---|---|---|
| `S40` | Đặc thù | `Fold Cover` | `280×653` | Foldable Cover siêu hẹp | `data-vp-bucket="mobile-tall"`, `data-vp-micro="1"`; ngưỡng phòng thủ `<= 280px`: thu gọn nút header, OTP `.otp-box` siêu gọn, `search-controls` & `delta-routes` về 1 cột `1fr`. |
| `S41` | Đặc thù | `10:9` | `800×720` | Foldable mở 10:9 | `data-vp-bucket="square-classic"`, `data-vp-fold="1"`; cân đối bố cục 2 cột đối xứng qua bản lề màn gập, tránh cắt đôi thẻ quan trọng. |
| `S42` | Đặc thù | `6:5` | `884×736` | Foldable mở 6:5 | `data-vp-bucket="square-classic"`, `data-vp-fold="1"`; bố cục dạng sách mở 2 ngăn cho hồ sơ loài, bản đồ và bảng điều khiển lọc. |
| `S43` | Đặc thù | `7.6:6` | `912×720` | Foldable mở 7.6:6 Galaxy Z Fold | `data-vp-bucket="square-classic"`, `data-vp-fold="1"`; tận dụng chiều ngang gần tablet 2 cột, giữ chiều cao vừa khung `720px`. |
| `S44` | Đặc thù | `9:16` | `1080×1920` | Vertical Kiosk / Shorts | `data-vp-bucket="vertical"`; bố cục dọc mật độ rõ ràng cho ki-ốt triển lãm bảo tàng/sinh thái, tránh sticky chồng lấp, lưới 2–3 cột thoáng. |
| `S45` | Đặc thù | `9:21` | `480×1120` | Vertical Màn đứng siêu dài | `data-vp-bucket="vertical"`; giữ container gọn trong `480px`, ưu tiên thẻ dọc mạch lạc, bảng cuộn ngang mượt. |
| `S46` | Đặc thù | `1.43:1` | `1430×1000` | Cinema IMAX Film | `data-vp-bucket="square-classic"`, `data-vp-cinema="1"`; tỷ lệ chiếu lớn giàu không gian dọc, hiển thị đầy đủ bản đồ + đồ thị sinh thái không bị nén. |
| `S47` | Đặc thù | `1.85:1` | `1850×1000` | Cinema Flat | `data-vp-bucket="widescreen"`, `data-vp-cinema="1"`; cân đối lề chiếu rộng, container mở rộng mượt với typography sắc nét. |
| `S48` | Đặc thù | `1.90:1` | `1900×1000` | Cinema IMAX Digital | `data-vp-bucket="widescreen"`, `data-vp-cinema="1"`; tối ưu khung nhìn trình chiếu hội thảo/bảo vệ khóa luận 1.90:1. |
| `S49` | Đặc thù | `2.35:1` | `2350×1000` | Cinema Scope | `data-vp-bucket="ultrawide"`, `data-vp-cinema="1"`, `data-vp-ultra="1"`; mở rộng shell `1760px`, khống chế chiều cao khung ảnh/bản đồ theo `dvh`. |
| `S50` | Đặc thù | `2.39:1` | `2390×1000` | Cinema Anamorphic | `data-vp-bucket="ultrawide"`, `data-vp-cinema="1"`, `data-vp-ultra="1"`; bố cục siêu rộng điện ảnh 2.39:1, cân bằng khoảng trắng hai bên và mật độ cột card. |

---

## 3. Bộ 20 Trang Đại Diện Bao Phủ 100% Stylesheet & Họ Layout

Chế độ chạy mặc định kiểm định **20 trang đại diện × 50 thể loại màn hình = 1.000 tổ hợp**, bao phủ toàn bộ hệ stylesheet đang được nạp trên **114 Siêu Trang hoạt động** (và giữ tương thích ngược cho 55 trang redirect):

1. `index.html` — Trang chủ Hybrid Atlas × Discovery (`tokens.css`, `showcase.css`, `food-web.css`, `atlas-map.css`, `omni-studio.css`)
2. `pages/explore.html` — Khám phá 3.0 & lưới card `#explore-grid` / `#omni-explore-grid` (`atlas-interactive.js`, `omni-studio.js`)
3. `pages/species.html` — Hồ sơ loài chi tiết (`dossier.css`, `food-web.css`, `atlas-map.css`)
4. `pages/map.html` — Bản đồ phân bố ĐBSCL 2026 & Atlas tỉnh (`atlas-map.css`, `mekong-map.js`)
5. `pages/ask.html` — Ask Studio (`ask-studio.css`, `ask-studio.js`, `#ask-workspace`, `#vision`, `#forum`)
6. `pages/ecology-web.html` — Mạng lưới sinh thái (`network.css`)
7. `pages/knowledge-graph.html` — Đồ thị tri thức (`network.css`)
8. `pages/taxonomy.html` — Taxonomy Studio 3.0 (`taxonomy-studio.css`, `taxonomy-studio.js`)
9. `pages/data.html#tab-download` (alias cũ `pages/dataset-download.html`) — Kho dữ liệu Darwin Core & trình đóng gói ZIP `#dataset-download` / `#pack-list` (`dataset-download.css`, `dataset-download.js`)
10. `pages/login.html` — Xác thực đăng nhập Super-Hub (`auth.js`, `#tab-email-otp`, `#tab-phone-otp`)
11. `pages/discover.html` — Khám phá nâng cao (`discovery.css`)
12. `pages/plants.html` — Tra cứu thực vật ký chủ (`field-guide.css`)
13. `pages/diseases.html` — Tra cứu bệnh hại (`field-guide.css`)
14. `pages/learn.html` — Học viện Sinh học & Quiz Super-Hub (`ai-community.js`, `app.js`)
15. `pages/redlist.html` — Sách Đỏ IUCN & lưới `#redlist-grid` (`atlas-interactive.js`)
16. `pages/herbarium.html` — Tiêu bản Herbarium & lưới `#herbarium-grid` (`atlas-interactive.js`)
17. `pages/field-trips.html` — Hành trình thực địa Super-Hub (`journeys.css`)
18. `pages/scheduled-reports.html` — Lịch & Chi tiết báo cáo (`reports.css`, `#tab-report-detail`)
19. `pages/admin-moderation.html` — Quản trị điều tiết (`platform-pages.js`)
20. `pages/achievements.html` — Thành tích & cộng đồng (`community-pages.js`)

---

## 4. 6 Tiêu Chí Kiểm Định Tự Động Trên Mỗi Tổ Hợp `(Trang, Màn Hình)`

1. **Zero Runtime & Local Asset Errors**: không phát sinh `pageerror`, không lỗi tải tệp nội bộ `file:` (loại trừ `net::ERR_ABORTED`), đảm bảo nạp đủ `window.WIKI_MANIFEST`, `window.WIKI_SCALE` và `<main>`.
2. **Zero Horizontal Overflow**: `document.documentElement`, `document.body`, `body > header`, và `main` đều có `scrollWidth <= innerWidth + 2`. Khi phát hiện tràn, công cụ tự động truy tìm top 5 phần tử thủ phạm (`tag#id.class`, `scrollWidth`, `right`, `innerWidth`).
3. **Header Integrity**: `body > header` hiển thị rõ, không tràn ngang, chiều cao nằm trong ngưỡng `<= Math.max(120, innerHeight * 0.45)`.
4. **Shell Viewport Classification**: kiểm tra `document.documentElement.dataset.vpBucket` đã được `js/rbac-shell.js` gắn và thuộc tập phân loại hợp lệ.
5. **Zero Uncontained Overflows**: không có nút bấm chính (`button`, `[role="button"]`, `a.ds-btn`, nút trong `<header>`) hoặc `<form>` chính nào bị đẩy vượt ngoài `innerWidth` khi không nằm trong khung cuộn ngang hợp lệ.
6. **Full-Width Fluid & Auto-Fill Card Grid**:
   - Trên 4 cụm danh mục card (`pages/explore.html`, `pages/redlist.html`, `pages/herbarium.html`, và `pages/data.html#tab-download` / redirect `pages/dataset-download.html` chứa `#dataset-download`), xác minh ở mọi màn hình rộng `innerWidth >= 1920` (`S18`, `S35`, `S39`, `S21`, v.v.) bề rộng nội dung khung vỏ chính đạt `>= innerWidth * 0.85` (chứng minh không còn bị bó cứng `1360px`/`1440px`).
   - Trên `#explore-grid` (`pages/explore.html`), xác minh số lượng cột card trên hàng đầu tiên tự động tăng theo bề rộng màn hình:
     - `S01` (`240×240`) & `S40` (`280×653`): đúng **`1 cột`**
     - `S18` (`1920×1080`): **`>= 4 cột`**
     - `S35` (`3440×1440`): **`>= 6 cột`**
     - `S39` (`5120×1440`) & `S21` (`7680×4320`): **`>= 10 cột`**

---

## 5. Hướng Dẫn Chạy Kiểm Định (`tools/check_50_screens.py`)

Chạy từ thư mục dự án `H:\wiki\wiki-dbscl-html-demo` (yêu cầu Python 3.10+ cùng Playwright Chromium đã cài):

```powershell
# 1. Kiểm định tiêu chuẩn: 20 trang đại diện × 50 thể loại màn hình (1.000 tổ hợp)
python -B tools/check_50_screens.py

# 2. Quét toàn bộ 114 Siêu Trang nội dung trên 10 màn hình cực trị đại diện đủ 5 nhóm (1.140 tổ hợp)
python -B tools/check_50_screens.py --all-pages

# 3. Quét toàn diện 114 Siêu Trang nội dung × đủ 50 màn hình (5.700 tổ hợp)
python -B tools/check_50_screens.py --all-pages --full50

# 4. Chụp ảnh đại diện 5 nhóm tỷ lệ (S02, S26, S39, S44, S50) cho index.html và pages/map.html
python -B tools/check_50_screens.py --screenshots docs/preview/50-screens

# 5. Xuất báo cáo máy đọc JSON + tùy chỉnh số worker song song
python -B tools/check_50_screens.py --workers 8 --json responsive-50-report.json

# 6. Chẩn đoán nhanh 1–2 trang cụ thể hoặc vài màn hình cụ thể khi sửa CSS
python -B tools/check_50_screens.py --pages index.html,pages/map.html,pages/data.html --screens S01,S26,S33,S39,S40,S44,S50
```

- **Mã thoát (Exit Code)**: `0` khi PASS 100% toàn bộ tổ hợp; `1` khi có bất kỳ lỗi nào.
- **Chế độ offline & vai trò**: chạy hoàn toàn ngoại tuyến qua `file://` với `localStorage.setItem('wiki_role_v1', 'director')`, đồng nhất quy ước với `tools/smoke_ui.py`.
