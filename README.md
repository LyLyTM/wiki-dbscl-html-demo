# Biosphere Wiki ĐBSCL — bản demo giao diện HTML

Giao diện HTML/CSS/JS thuần, hoàn chỉnh trước, làm **nguồn UI chung** port sang:
- **A:** ASP.NET Core MVC .NET 10 (`wiki_insect_plant_SongCuuLong-A`)
- **B:** ASP.NET Web Forms .NET Framework 4.8.1 (`wiki_insect_plant_SongCuuLong-B`)

Một bộ CSS/Token 9 màu bất biến dùng cho cả ba nơi: sửa ở đây, đồng bộ nguyên vẹn sang A/B.

## Xem local

Mở `index.html` trực tiếp, hoặc chạy server tĩnh:

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```

Trên máy tính, đổi vai trò ở góc dưới phải (Role/Persona Dock). Trên điện thoại, dùng biểu tượng tài khoản ở thanh đầu trang. Hệ thống chuẩn hóa **41 vai trò Viện Nghiên cứu** (`29 USER` / `12 SYSTEM`) ánh xạ lên **5 bậc quyền nền** gồm Khách (`guest`), Thành viên (`member`), Chuyên gia (`expert`), Quản trị (`admin`) và Viện trưởng (`director`). Đây là mô phỏng phân quyền trên thiết bị khi chạy tĩnh.

## Quy mô hệ thống chuẩn hóa (Omni-Upgrade 3.0)

- **Kiến trúc Multi-Plane & Autonomous:** **5 Plane / 10 Nhóm / 3 Nấc lộ trình** (Nấc 1: `70`, Nấc 2: `29`, Nấc 3: `15`).
- **Tổng số tệp giao diện:** **115 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 189 tệp HTML** (`index.html` + 168 `pages/*.html` trong `js/manifest.js`).
- **Phân quyền RBAC + ABAC:** **41 vai trò** (`29 USER` / `12 SYSTEM`), **5 bậc quyền nền** (`guest` 88/114, `member` 97/114, `expert` 103/114, `admin` 113/114, `director` 114/114) và **17 `PageFunctions`**.
- **Global Omni-Shell 3.0:** Multi-Plane Context Bar, Feature Flags & Self-Healing Control Drawer, `Ctrl+K` lọc theo 5 Plane, 12 Super-Hub Mode Switcher và 7 Flagship 3.0 (`index.html`, `pages/explore.html`, `pages/taxonomy.html`, `pages/ask.html`, `pages/atlas.html`, `pages/portal.html`, `pages/system-status.html`).
- **4 Trụ cột chuẩn quốc tế:** (1) Darwin Core / GBIF / IUCN Red List / FAIR (`BR-02`, `BR-18`, `BR-28`); (2) ISO/IEC 42010 (5 Architectural Viewpoints) & SRE; (3) WCAG 2.2 AA; (4) OWASP ASVS L2 & Kiểm duyệt 4 mắt (`BR-06`).
- **Kiến trúc mở rộng hàng triệu thực thể:** `js/scale-engine.js` (`window.WIKI_SCALE`) cung cấp chuẩn hóa Darwin Core, lưới tọa độ `5×5 km` (`0.045°`) & tile aggregation, chỉ mục tìm kiếm Inverted/Prefix/Cursor Pagination, `VirtualGrid` DOM windowing, cây phân loại Euler Tour + Binary Lifting LCA và bộ đếm telemetry SRE.

## Hồ sơ, bản đồ và dữ liệu thực địa

- [Hồ sơ loài](pages/species.html?id=ray-nau) (`P03`) gộp chi tiết EAV 360°, sinh thái và vòng đời. Liên kết cũ `species-360.html` chuyển tiếp cả mã loài và mục đang xem.
- [Mạng sinh thái](pages/ecology-web.html) có bốn sinh cảnh. [Đồ thị tri thức](pages/knowledge-graph.html) lọc quan hệ trực tiếp hoặc mở rộng, cho phép xem nguồn và chọn các loài đang hiển thị để tải. Nội dung và DOI trong bộ mẫu cần được kiểm chứng độc lập trước khi trích dẫn (`BR-28`).
- [Bản đồ ĐBSCL 2026](pages/map.html) (`P07`) tích hợp cả Atlas tỉnh (`#atlas-main`) đối chiếu Nghị quyết 202/2025/QH15 (`BR-18`): 13 tỉnh cũ WGS84 ánh xạ về 5 đơn vị vùng lõi (Cần Thơ, An Giang, Đồng Tháp, Vĩnh Long, Cà Mau) cùng Tây Ninh liên kết (Long An cũ). Thêm `?view=legacy&province=Long%20An` để mở địa giới cũ. Ranh giới minh họa được gộp từ Natural Earth 1:10 triệu, không dùng cho mục đích pháp lý.
- [Tải dataset](pages/data.html#tab-download) (`P16`, tích hợp `#dataset-download` trong tab Tải gói của trang Dữ liệu; đường dẫn cũ `pages/dataset-download.html` chuyển hướng về đây) tạo ZIP cục bộ từ 36 hồ sơ mẫu. Bộ mẫu gồm các quan sát đã duyệt (phủ đủ 13 tỉnh cũ / 5 đơn vị vùng lõi 2026 + Tây Ninh) và ảnh minh họa đã duyệt có giấy phép. Gói công khai tự động làm mờ tọa độ loài nhạy cảm `VU/EN/CR` theo lưới `5×5 km` (`0.045°`), tách biệt với xuất Darwin Core có phân quyền.
- [Hỏi đáp & Nhận diện AI (Ask Studio)](pages/ask.html) (`P14`) hợp nhất trợ lý RAG (`biosphere-rag`), nhận diện ảnh (`yolo-vision`, khung `#vision`), cố vấn IPM (`ipm-advisor`) và diễn đàn định danh cộng đồng (`#forum`), sử dụng bộ selector `#ask-*` và khóa lưu cục bộ `wiki_ask_threads_v1`. Khi gọi API nhận diện `/api/recognize` trong môi trường ASP.NET, cần phục vụ cùng nguồn HTTPS/localhost, đăng nhập đủ quyền và kèm `__RequestVerificationToken`.
- Chạy `python -B tools/check_field_ui.py` và `python -B tools/check_network_download.py` để thử luồng bằng Chromium.

## Luồng khám phá, học tập & vận hành

- [Khám phá theo nhu cầu](pages/discover.html) hiển thị các công cụ phù hợp với vai trò đang xem. Dùng `Ctrl+K` để mở nhanh theo tên, mã trang hoặc lọc 5 Plane.
- [Tìm kiếm nâng cao](pages/advanced-search.html) lọc bộ mẫu 36 hồ sơ (Côn trùng, Thực vật, Bệnh lý và Động vật Sách Đỏ). Có thể lưu tối đa 20 bộ lọc tại [Bộ sưu tập & Tìm kiếm đã lưu](pages/collections.html#tab-searches).
- [Chuyến thực địa](pages/field-trips.html) (`#tab-planner`, `#tab-checklist`) lưu kế hoạch và checklist. [Học tập, Quiz & Thuật ngữ](pages/learn.html) (`#tab-paths`, `#tab-flashcards`, `#tab-review`, `#tab-quiz-1000`, `#tab-game`) lưu tiến độ ôn tập.
- Từ vai trò Chuyên gia, thử [nhập CSV hoặc TSV](pages/import-data.html) bằng dữ liệu mẫu (`#tab-history` lưu lịch sử nhập). Quản trị có thể [lập lịch báo cáo](pages/scheduled-reports.html). Lịch được lưu cục bộ, không tự gửi email.
- Xem [ảnh nghiệm thu](docs/preview), [báo cáo kiểm tra](docs/NGHIEM-THU-GUI.md) và [Đặc tả tổng thể HTML](biosphere-wiki-gui-spec.html).

### Kiểm định khi phát triển

Chạy bộ kiểm định tĩnh và Playwright từ thư mục `H:\wiki\wiki-dbscl-html-demo` bằng PowerShell:

```powershell
python tools/check.py
node tools/manifest_check.cjs
python -B tools/check_50_screens.py
python -B tools/check_journeys.py
python -B tools/smoke_ui.py
```

## Cấu trúc dự án

```text
index.html                      Trang chủ Hybrid Atlas × Discovery (P01)
pages/                          Hệ sinh thái 115 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 189 tệp HTML:
                                - Plane 1 · External / User Layer (28 trang: 20 Khám phá & Cộng đồng, 8 Tài khoản & Cá nhân)
                                - Plane 2 · Security & Governance Plane (17 trang: 11 Zero-Trust Auth & API, 6 Policy & Audit)
                                - Plane 3 · Data Plane Core Business (45 trang: 35 Tri thức Sinh học & Bản đồ, 10 AI, Dataset & Event Bus)
                                - Plane 4 · Observability & AIOps (13 trang: 6 Telemetry & Cảm biến, 7 Cảnh báo & Tự chữa lành)
                                - Plane 5 · Control & Platform Plane (11 trang: 7 Backoffice & Kiểm duyệt, 4 Platform & GitOps)
                                - Lộ trình 3 Nấc: Nấc 1 (70) · Nấc 2 (29) · Nấc 3 (15)
css/tokens.css                  Palette 9 màu bất biến + Dark Mode 3 tầng + A11y Studio presets
css/base.css                    Nền, typography fluid, reduced-motion/forced-colors/print, .skip/.skip-link
css/components.css              Header/footer, bento, card, badge/chip, modal/drawer, toast
css/fluid.css                   Auto-fit & Bento 12 cột: clamp/container queries/minmax (240px → 7680px)
css/omni-studio.css             Global Omni-Shell 3.0, Multi-Plane Context Bar, Control Drawer & Super-Hub tabs
css/ask-studio.css              Giao diện Ask Studio (#ask-* / .ask-*) đa phương thức & diễn đàn
css/dataset-download.css        Bộ lọc và trình đóng gói ZIP Darwin Core (#dataset-download) trong pages/data.html
css/pages.css                   Tinh chỉnh riêng cho từng cụm trang (graph, cert, quiz, chat)
css/showcase.css                Khối showcase trang chủ & pillar links
css/stitch-bridge.css           Cầu nối 9 màu + .ds-* primitives + Mega Menu + Ctrl+K
js/data.js                      Dữ liệu miền đồng bộ repo A (36 loài DwC/IUCN/DOI, 13 tỉnh BR-18, 48 bảng PG16, 30 BR)
js/scale-engine.js              Lõi mở rộng quy mô hàng triệu thực thể window.WIKI_SCALE (DwC, SpatialGrid 0.045°, SearchIndex, VirtualGrid, TaxonGraph LCA, Telemetry SRE)
js/wiki-store.js                Lõi State liên trang WIKI_STORE (BR-02, BR-06 chặn SYSTEM & tự duyệt, Idempotency Key, AuditLog hash chain)
js/roles.js                     Bộ chuyển 41 vai trò Viện Nghiên cứu (29 USER / 12 SYSTEM) ánh xạ 5 bậc nền
js/manifest.js                  Lõi 5 bảng RBAC+ABAC đăng ký 115 Siêu Trang hoạt động, 55 redirect tương thích & 17 PageFunctions
js/rbac-shell.js                Zero-Load guard, Mega Menu lọc nhanh, Ctrl+K, Role Dock, A11y, XSS-safe helpers
js/omni-studio.js               Omni-Shell 3.0, 12 Super-Hub Mode Switcher, kết nối WIKI_SCALE & Self-Healing Drawer
js/ask-studio.js                Engine Ask Studio (#ask-workspace, biosphere-rag / yolo-vision / ipm-advisor, trích xuất keyframes không nhúng Data URI nội tuyến)
js/dataset-download.js          Đóng gói ZIP Darwin Core / CSV / GeoJSON (#dataset-download) dùng WIKI_STORE & SpatialGrid
js/illustrations.js             Bộ icon WIKI_ICONS SVG (không dùng emoji thô) & SVG vector khoa học (WIKI_ART)
js/app.js                       Partial header/footer, tabs, spotlight, window.WIKI_UI
js/science-pages.js             Tương tác nhóm Khoa học & Dữ liệu
js/science-extra.js             Tương tác khoa học chuyên sâu
js/community-pages.js           Tương tác nhóm Cộng đồng & Học tập
js/community-extra.js           Tương tác cộng đồng & nông dân ĐBSCL
js/platform-pages.js            Tương tác nhóm AI, Jetson & Quản trị
js/platform-extra.js            Tương tác 48 bảng PG16, 30 BR, Benchmark & Bảo vệ khóa luận IN4211
docs/PAGE-FUNCTION-ROLE-MAP.md  Đặc tả 115 Siêu Trang, 5 Plane / 10 Nhóm, 41 vai trò & 17 PageFunctions
docs/DESIGN-SYSTEM-CONTRACT.md  Hợp đồng CSS classes, window.WIKI_* & window.WIKI_SCALE API
docs/KIEN-TRUC-THONG-TIN.md     Kiến trúc thông tin 5 Plane, 4 Trụ cột quốc tế & 6 lớp mở rộng quy mô
docs/RESPONSIVE-50-SCREENS.md   Kiến trúc Siêu Responsive 3 tầng & 50 thể loại màn hình
docs/NGHIEM-THU-GUI.md           Báo cáo và quy trình nghiệm thu GUI
docs/PORT-TO-NET10.md           Ánh xạ sang ASP.NET Core MVC .NET 10
docs/PORT-TO-NET481.md          Ánh xạ sang ASP.NET Web Forms 4.8.1
tools/check.py                  Checker tĩnh: link nội bộ, palette 9 màu, fluid, WCAG, không nhúng Data URI nội tuyến
```

## Nguyên tắc thiết kế & An toàn

- **Palette 9 màu bất biến:** `#0D6847`, `#188058`, `#52A882`, `#161B19`, `#5A635E`, `#FAF6ED`, `#FFFFFF`, `#E5DFD2`, `#C94040`; mọi sắc độ khác chỉ dẫn xuất bằng `color-mix(in srgb, ...)` hoặc độ mờ.
- **Fluid auto-fit:** Card tự đổi hàng/cột theo container ở mọi kích thước từ `240×240` Smartwatch đến `7680×4320` 8K UHD, chữ/khoảng cách `clamp()` liên tục, `dvh` + `safe-area-inset`.
- **Giảm tối đa button:** Chỉ nút chính filled; hành động phụ là liên kết chữ, chip lọc là chữ gạch chân, vùng chạm tối thiểu `44×44px` trên thiết bị cảm ứng.
- **Animation:** Hero chuyển động nhẹ, scroll reveal, hover card, biểu đồ chạy; chỉ animate `transform`/`opacity` và tắt khi `prefers-reduced-motion: reduce`.
- **Bảo mật & Dữ liệu:** Nội dung loài/tin trong bản demo HTML là fixture dựng hình đồng bộ chuẩn Darwin Core (`BR-02`, `BR-06`, `BR-18`, `BR-28`). Khi port sang hệ thống PostgreSQL 16 + PostGIS + `pgvector`, mọi kiểm quyền RBAC/ABAC, làm mờ tọa độ `5×5 km` (`0.045°`) và chặn tự duyệt `BR-06` được thực thi bắt buộc ở Server-Boundary.

## Trung tâm Thống kê, Giám sát & SOC Nội bộ (`P166–P185` · Ẩn 100% với User thường)

Hệ thống bổ sung **20 trang giám sát quản trị nội bộ** chỉ mở cho đội ngũ quản lý (`admin` mở 19 trang `P166–P176 & P178–P185`, `director` mở đủ 12 trang gồm phòng chỉ huy tối cao `P177`). Với `guest`, `member`, `expert`, các trang này bị ẩn hoàn toàn khỏi Mega Menu, `Ctrl+K`, `discover.html`, `atlas.html`, `portal.html` và trang `403.html` cũng ẩn luôn tiêu đề/route (`adminOnly: true`).

| Mã | Route | Nội dung giám sát | Quyền tối thiểu |
|---|---|---|---|
| `P166` | `pages/ops-command-analytics.html` | Executive BI: DAU/MAU, Cohort Retention, phễu chuyển đổi & tăng trưởng triệu thực thể | `admin` |
| `P167` | `pages/ops-user-behavior.html` | Clickstream ẩn danh, nhiệt đồ 7×24 giờ, cảnh báo rage click & tải hàng loạt | `admin` |
| `P168` | `pages/ops-traffic-bandwidth.html` | RPS, băng thông, HTTP status split, top 10 endpoint & Rate Limit nóng | `admin` |
| `P169` | `pages/ops-access-sessions.html` | Phiên đăng nhập Zero-Trust, MFA/SSO, điểm rủi ro & thu hồi phiên nóng | `admin` |
| `P170` | `pages/ops-geo-location.html` | Lưu lượng 13 tỉnh ĐBSCL & quốc tế, Impossible Travel & Geofencing | `admin` |
| `P171` | `pages/ops-ip-threat-soc.html` | Điều tra IP/ASN, Bot Scraping, SQLi/XSS probe & chặn nóng WAF/CIDR | `admin` |
| `P172` | `pages/ops-device-telemetry.html` | Phân bổ thiết bị, OS, mạng & phát hiện vân tay Headless/Bot | `admin` |
| `P173` | `pages/ops-search-content-intel.html` | Top truy vấn, CTR & từ khóa 0 kết quả giao việc biên tập | `admin` |
| `P174` | `pages/ops-db-storage-scale.html` | Phân vùng PG16 + PostGIS quy mô triệu thực thể, bloat, slow query & S3 | `admin` |
| `P175` | `pages/ops-ai-cost-finops.html` | Chi phí ChatBot AI, GPU Cloud vs Jetson Edge & AI Budget Guard | `admin` |
| `P176` | `pages/ops-security-compliance.html` | Điểm OWASP ASVS L2, BR-02/BR-06, NĐ 13/2023 & kiểm toán Hash-Chain AuditLog | `admin` |
| `P177` | `pages/ops-executive-warroom.html` | War Room hợp nhất 5 Plane & công tắc khẩn cấp cấp Viện trưởng | `director` |

> **Cập nhật hợp nhất 1 trang duy nhất:** Toàn bộ 20 phân hệ giám sát (`P166–P185`) đã được gom về **1 Siêu Trang duy nhất** `pages/ops-command-analytics.html` (`P166`) với 3 chế độ trình bày không tải lại trang (`#wallboard` Toàn cảnh 360°, `#<view>` Tập trung Split Studio, `#full` 1 Trang Cuộn). 19 đường dẫn cũ `P167–P185` chuyển thành redirect tương thích (`115 Siêu Trang + 74 redirect = 189 tệp HTML`).
