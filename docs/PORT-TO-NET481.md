# Port sang B — ASP.NET Web Forms .NET Framework 4.8.1

> **Chuẩn đối chiếu hệ thống:** **114 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 169 tệp HTML**, **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)**, **41 vai trò (`29 USER / 12 SYSTEM`)**, **5 bậc nền (`guest` 88/114, `member` 97/114, `expert` 103/114, `admin` 113/114, `director` 114/114)** và **17 `PageFunctions`**.

## 1. CSS & JS: copy nguyên vẹn theo lớp

| File repo HTML Demo | Đích repo B (`KbWeb/...`) | Ghi chú tích hợp Web Forms |
|---|---|---|
| `css/*.css` (bao gồm `tokens.css`, `base.css`, `components.css`, `fluid.css`, `omni-studio.css`, `ask-studio.css`, `dataset-download.css`, `pages.css`) | `KbWeb/Content/` (khai báo trong `.csproj`) | Nạp trong `Site.Master` theo thứ tự `tokens → base → components → fluid → stitch-bridge → omni-studio → pages`, kèm `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">` |
| `js/scale-engine.js` (`window.WIKI_SCALE`) | `KbWeb/Scripts/scale-engine.js` | Nạp **sau `data.js`** và **trước `wiki-store.js` / `app.js`**. Trên Web Forms, `VirtualGrid` & `SearchIndex` tăng tốc lọc/cuộn phía client, còn `SpatialGrid.snap5km` (`0.045°`) và `DarwinCore` phải chạy thực ở BLL/DAL phía server |
| `js/ask-studio.js` | `KbWeb/Scripts/ask-studio.js` | Dùng bộ selector **`#ask-*` / `.ask-*`** (`#ask-workspace`, `#ask-sidebar`, `#ask-messages`, `#ask-input`, `#ask-model-select` với giá trị `biosphere-rag` / `yolo-vision` / `ipm-advisor`); gắn `ClientIDMode="Static"` nếu bọc control ASP.NET |
| `js/dataset-download.js` | `KbWeb/Scripts/dataset-download.js` | Nối vào UserControl/Panel **`#dataset-download`** đặt trong `Documents/Catalog.aspx` (`#tab-download`) với `ClientIDMode="Static"` và đặt **ngoài `UpdatePanel`** để không mất sự kiện Blob ZIP |
| `js/app.js`, `js/illustrations.js`, `js/omni-studio.js` | `KbWeb/Scripts/*.js` | Bỏ phần inject header/footer; giữ reveal/tabs/lọc/biểu đồ SVG `WIKI_ICONS` & `WIKI_ART`; khởi tạo lại trong `Sys.Application.add_load` / `pageLoad()` sau mỗi partial postback |
| `js/roles.js`, `js/manifest.js`, `js/wiki-store.js` | Không port phần mô phỏng | Phân quyền 41 vai trò & 17 `PageFunctions`, kiểm duyệt 4 mắt **BR-06** (cấm `SYSTEM` & tự duyệt), làm mờ `5×5 km` (`0.045°` **BR-02**) thực thi ở `Page_Load` & Service Layer (`KBB-006`) |

## 2. Siêu Trang → Web Forms (Ánh xạ chuẩn)

| HTML Siêu Trang (+ Redirect cũ) | Web Forms gợi ý |
|---|---|
| `index.html` (`P01`) | `Default.aspx` |
| `pages/explore.html` (`P02`) | `Species/Default.aspx` (Keyset Pagination trên CSDL thay `OFFSET` sâu) |
| `pages/species.html` (`P03` ← `P04`, `P51`, `P52`) | `Species/Details.aspx` |
| `pages/taxonomy.html` (`P06` ← `P49`, `P125`, `P140`) | `Taxonomy/Tree.aspx` (TreeView / Euler Tour LCA) |
| `pages/map.html` (`P07` ← `P141`) | `Analytics/Map.aspx` (Bản đồ SVG/Leaflet đặt **ngoài `UpdatePanel`**, tọa độ `VU/EN/CR` đã làm mờ `0.045°` từ Server-Boundary) |
| `pages/data.html` (`P16` ← `P57`, `P116`, `P165 dataset-download.html`) | `Documents/Catalog.aspx` tích hợp khối **`#dataset-download`** (`#tab-download`) + `Media/GalleryPublic.aspx` |
| `pages/ask.html` (`P14` ← `P15`, `P70`, `P147`) | `Ask/Default.aspx` (`#ask-workspace`, `#vision`, `#forum`, đặt ngoài `UpdatePanel` khi dùng Camera/Video Keyframes) |
| `pages/learn.html` (`P30` ← `P66`, `P67`, `P86`, `P107`–`P109`) | `Help/Learn.aspx` + `Help/Glossary.aspx` + `Help/UserGuide.aspx` |
| `pages/contribute.html` (`P34`) | `Contribute/Default.aspx` (kèm hidden `IdempotencyKey` chống nộp trùng postback) |
| `pages/login.html` / `register.html` / `forgot-password.html` / `verify-identity.html` | `Account/Login.aspx`, `Register.aspx`, `Forgot.aspx`, `VerifyIdentity.aspx` (Forms Authentication / OIDC) |
| `pages/review.html` (`P39` ← `P88`, `P89`, `P131`) & `pages/portal.html` (`P41`) | `Review/Queue.aspx`, `Review/ImageAudit.aspx`, `Admin/Portal.aspx` |
| `pages/community.html` / `news.html` / `profile.html` | `Community/`, `News/`, `Account/Profile.aspx` |

Header/footer chuyển thành markup `Site.Master`; menu render theo vai trò phía server (`RolePages` & `41 vai trò`). Form HTML đổi thành server control + Validation Controls, giữ nguyên class CSS (`.ds-btn`, `.ds-card`, `.bento-12`). Nếu môi trường chưa build Windows/IIS trên máy dev hiện tại thì ghi rõ trạng thái chưa kiểm chứng IIS (theo quy ước repo B).

## 3. Lưu ý port & Kiểm soát bảo mật Web Forms

- Giữ cấu trúc tương đối của `assets/fonts`, `assets/styles`, `assets/stitch` cùng các tệp CSS/JS. Dùng `ClientIDMode="Static"` cho các container JS (`#ask-workspace`, `#dataset-download`, `#map-stage`, `#explore-grid`) để giữ nguyên selector.
- Bảo toàn tham số `id`, `left`, `right`, `hash` (`#tab-download`, `#vision`, `#forum`) và bộ lọc `q`, `group`, `order`, `habitat`, `province`, `unit2026`, `season`, `iucn`. Thiết lập URL Rewrite / Redirect cho 55 đường dẫn tương thích cũ.
- Bắt buộc `ValidateRequest="true"` / `HttpUtility.HtmlEncode` ở server khi render dữ liệu người dùng, kiểm tra quyền ở `Page_Load`, chỉ xuất bản ghi `"Đã duyệt"` (`DaDuyet`) và loại bỏ tọa độ nhạy cảm `0.045°` (`5×5 km`) trước khi bind dữ liệu.
- Xem [NGHIEM-THU-GUI.md](NGHIEM-THU-GUI.md) và [DESIGN-SYSTEM-CONTRACT.md](DESIGN-SYSTEM-CONTRACT.md) để đối chiếu nghiệm thu.
