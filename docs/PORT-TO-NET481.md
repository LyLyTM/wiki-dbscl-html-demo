# Port sang B — ASP.NET Web Forms .NET Framework 4.8.1

## CSS/JS: copy nguyên vẹn

| File repo này | Đích repo B |
|---|---|
| `css/*.css` | `KbWeb/Content/` (khai báo trong `.csproj`), nạp trong `Site.Master` theo thứ tự tokens → base → components → fluid → pages |
| `js/app.js` | `KbWeb/Scripts/app.js` (bỏ inject header/footer; giữ reveal/tabs/lọc/biểu đồ; khởi tạo lại trong `pageLoad()` sau postback, biểu đồ/bản đồ đặt ngoài `UpdatePanel`) |
| `js/roles.js` | Không port — role thật kiểm tra ở `Page_Load` (KBB-006) |

## Page → Web Forms

| HTML | Web Forms gợi ý |
|---|---|
| `index.html` | `Default.aspx` |
| `pages/explore.html` | `Species/Default.aspx` (GridView phân trang CSDL) |
| `pages/species.html` | `Species/Details.aspx` |
| `pages/taxonomy.html` | `Taxonomy/Tree.aspx` (TreeView) |
| `pages/map.html` | `Analytics/Map.aspx` (Leaflet ngoài UpdatePanel) |
| `pages/data.html` | `Documents/Catalog.aspx` + `Media/GalleryPublic.aspx` |
| `pages/ask.html` / `identify.html` | `Ask/Default.aspx` / `Identify/Default.aspx` |
| `pages/learn.html` | `Help/Glossary.aspx` + `Help/UserGuide.aspx` |
| `pages/contribute.html` | `Contribute/Default.aspx` |
| `pages/login.html` | `Account/Login.aspx` (Forms Authentication) |
| `pages/portal.html` | `Review/Queue.aspx` + `Review/ImageAudit.aspx` + quản trị |
| `pages/community.html` / `news.html` / `profile.html` | `Community/`, `News/`, `Account/Profile.aspx` |

Header/footer thành `Site.Master`; menu render theo vai trò phía server. Form HTML đổi thành server control + Validation Controls, giữ nguyên class CSS. Chưa build Windows/IIS thì ghi rõ chưa kiểm chứng (issue B #116).

## Chuyển các trang P96–P119

- Giữ cấu trúc tương đối của assets/fonts, assets/styles, assets/stitch cùng các tệp CSS và JS. Mỗi trang nạp đúng một bộ tiện ích Tailwind đã biên dịch. Điều chỉnh tiền tố đường dẫn theo thư mục gốc ứng dụng.
- Bảo toàn các tham số id, left, right và bộ lọc q, group, order, habitat, province, season, iucn khi ánh xạ URL. Sử dụng bảng PAGE-FUNCTION-ROLE-MAP.md để đối chiếu mã trang.
- Thay dữ liệu mẫu và localStorage bằng dịch vụ ứng dụng khi cần đồng bộ. Kiểm tra quyền trên máy chủ cho chỉnh sửa, nhập liệu và báo cáo. Chỉ xuất bản ghi được duyệt sau khi loại bỏ tọa độ nhạy cảm.
- Xem NGHIEM-THU-GUI.md để đối chiếu các thao tác đã thử trong trình duyệt.
