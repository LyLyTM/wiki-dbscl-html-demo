# Port sang A — ASP.NET Core MVC .NET 10

> **Chuẩn đối chiếu hệ thống:** **114 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 169 tệp HTML**, **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)**, **41 vai trò (`29 USER / 12 SYSTEM`)**, **5 bậc nền (`guest` 88/114, `member` 97/114, `expert` 103/114, `admin` 113/114, `director` 114/114)** và **17 `PageFunctions`**.

## 1. CSS & JS: copy nguyên vẹn theo lớp

| File repo HTML Demo | Đích repo A (`src/Kb.Web/wwwroot/...`) | Ghi chú tích hợp |
|---|---|---|
| `css/tokens.css`, `base.css`, `components.css`, `fluid.css`, `pages.css`, `stitch-bridge.css`, `omni-studio.css` | `wwwroot/css/*.css` | Nạp theo thứ tự `tokens → base → components → fluid → stitch-bridge → omni-studio → pages` trong `_Layout.cshtml`, kèm `viewport-fit=cover` |
| `css/ask-studio.css`, `css/dataset-download.css`, `css/taxonomy-studio.css`, `css/atlas-multiplane.css` | `wwwroot/css/*.css` | Nạp theo từng View tương ứng (`Ask`, `Data`, `Taxonomy`, `Atlas`) |
| `js/scale-engine.js` (`window.WIKI_SCALE`) | `wwwroot/js/scale-engine.js` | Nạp **sau `data.js`** và **trước `wiki-store.js` / `rbac-shell.js` / `omni-studio.js`**. Trong Production, các hàm `SpatialGrid.snap5km`, `DarwinCore.toDwCOccurrence`, `SearchIndex.query` chạy tương đương ở tầng Backend Service (`C# / PostgreSQL 16 + PostGIS`); `VirtualGrid` & `Telemetry` tiếp tục dùng ở client |
| `js/ask-studio.js` | `wwwroot/js/ask-studio.js` | Dùng bộ selector **`#ask-*` / `.ask-*`** (`#ask-workspace`, `#ask-sidebar`, `#ask-messages`, `#ask-input`, `#ask-model-select` với `biosphere-rag` / `yolo-vision` / `ipm-advisor`) và khóa `wiki_ask_threads_v1`; nối `POST /api/ask` kèm `__RequestVerificationToken` |
| `js/dataset-download.js` | `wwwroot/js/dataset-download.js` | Nối trực tiếp khối **`#dataset-download`** trong `Views/Data/Index.cshtml` (`#tab-download`) |
| `js/app.js`, `js/illustrations.js`, `js/omni-studio.js` | `wwwroot/js/*.js` | Bỏ phần inject header/footer tĩnh (chuyển sang `_Layout.cshtml`), giữ reveal/tabs/biểu đồ SVG `WIKI_ICONS` & `WIKI_ART` |
| `js/roles.js`, `js/manifest.js`, `js/wiki-store.js` | Không port phần mô phỏng client | Kiểm quyền RBAC/ABAC **41 vai trò** & **17 `PageFunctions`**, kiểm duyệt 4 mắt **BR-06** (cấm `SYSTEM` duyệt, cấm tự duyệt & trùng vòng 1–2 kể cả `director`) và làm mờ `5×5 km` (`0.045°` **BR-02**) thực thi bắt buộc ở Server-Boundary |

## 2. Siêu Trang → Razor View (Ánh xạ 5 Plane trọng tâm)

| HTML Siêu Trang (+ Redirect cũ) | Razor View gợi ý | Dữ liệu thật & Hợp đồng Backend |
|---|---|---|
| `index.html` (`P01`) | `Views/Home/Index.cshtml` | Thống kê công khai, loài nổi bật đã duyệt (`BR-02`) |
| `pages/explore.html` (`P02`) | `Views/Species/Index.cshtml` | Keyset/Cursor Pagination trên PostgreSQL 16 + danh sách đã duyệt `BR-02` + lọc đa chiều |
| `pages/species.html` (`P03` ← `P04`, `P51`, `P52`) | `Views/Species/Details.cshtml` | Hồ sơ EAV + DwC Taxon Core + trích dẫn DOI (`BR-28`), mục chưa có dữ liệu thì ẩn |
| `pages/taxonomy.html` (`P06` ← `P49`, `P125`, `P140`) | `Views/Taxonomy/Index.cshtml` | Cây phân loại 7 bậc Closure Table / Euler Tour LCA + đồng danh + khóa lưỡng phân |
| `pages/map.html` (`P07` ← `P141`) | `Views/Map/Index.cshtml` | PostGIS `GIST` + Tile Aggregation + làm mờ Server-Boundary `0.045°` (`5×5 km`) cho loài `VU/EN/CR` & 5 đơn vị `BR-18` |
| `pages/data.html` (`P16` ← `P57`, `P116`, `P165 dataset-download.html`) | `Views/Data/Index.cshtml` | Gói phát hành DwC-A + chi tiết (`#tab-detail`) + trình đóng gói ZIP nhiều loài **`#dataset-download`** (`#tab-download`) với provenance |
| `pages/ask.html` (`P14` ← `P15`, `P70`, `P147`) | `Views/Ask/Index.cshtml` | Ask Studio (`#ask-workspace`, `#vision`, `#forum`): RAG trích dẫn `BR-28`, nhận diện YOLO/Vision, diễn đàn |
| `pages/learn.html` (`P30` ← `P66`, `P67`, `P86`, `P107`–`P109`) | `Views/Learn/Index.cshtml` | Super-Hub Học tập, Quiz 1000, Flashcards, Thuật ngữ |
| `pages/contribute.html` (`P34`) | `Views/Contribute/Create.cshtml` | Form ghi nhận + `Idempotency-Key` → chờ duyệt 4 mắt `BR-06` |
| `pages/review.html` (`P39` ← `P88`, `P89`, `P131`) | `Views/Review/Index.cshtml` | Hàng đợi 4 mắt `BR-06`, góp ý & kiểm tra ảnh 5 mục; chặn cứng `actorType == SYSTEM` và tự duyệt ở Policy/Service |
| `pages/login.html` / `register.html` / `forgot-password.html` / `verify-identity.html` | `Areas/Identity` / `AccountController` | One-Login SSO OIDC (`PKCE S256`) + OTP Email/SĐT + Cookie `HttpOnly` |
| `pages/portal.html` (`P41`) / `system-status.html` (`P79`) / `rbac-matrix.html` (`P36`) | `Views/Portal/Index.cshtml`, `Views/Ops/Status.cshtml`, `Views/Admin/RbacMatrix.cshtml` | Control Plane & AIOps tách cụm API riêng (`Authorize(Policy = ...)` theo 41 vai trò & 17 `PageFunctions`) |
| `pages/community.html` / `news.html` / `profile.html` | `Views/Community`, `Views/News`, `Views/Profile` | Chỉ xuất bản nội dung đã duyệt (`"Đã duyệt"` — mã `DaDuyet`) |

Header/footer trong `js/app.js` chuyển thành markup `_Layout.cshtml`; `aria-current` đặt theo route. Khối `[data-role-min]` hoặc `[data-rbac-func]` phải thay bằng kiểm tra `[Authorize]` / Policy phía server, tuyệt đối không chỉ ẩn bằng CSS/JS.

## 3. Lưu ý port Production & Mở rộng Hàng triệu Thực thể

- Giữ cấu trúc tương đối của `assets/fonts`, `assets/styles`, `assets/stitch` cùng các tệp CSS/JS.
- Bảo toàn các tham số `id`, `left`, `right`, `hash` (`#tab-download`, `#vision`, `#forum`, `#tab-watchlist`...) và bộ lọc `q`, `group`, `order`, `habitat`, `province`, `unit2026`, `season`, `iucn`, `cursor` khi ánh xạ URL; giữ HTTP `301/302` alias cho 55 route chuyển hướng tương thích.
- Thực thi **Server-Boundary Redaction** (`BR-02` bước `0.045°` ≈ `5×5 km`) ở tầng DTO/Serializer trước khi trả JSON/GeoJSON/DwC-A cho vai trò `guest`/`member`.
- Thực thi **Keyset/Cursor Pagination** trên PostgreSQL 16 (bỏ `OFFSET` ở trang sâu), **AuditLog hash chain** (`prevHash` + `hash`) và bảng **Outbox** đẩy sự kiện sang Event Bus (`Kafka`/`NATS`).
- Xem [NGHIEM-THU-GUI.md](NGHIEM-THU-GUI.md) và [DESIGN-SYSTEM-CONTRACT.md](DESIGN-SYSTEM-CONTRACT.md) để đối chiếu hợp đồng kiểm thử.
