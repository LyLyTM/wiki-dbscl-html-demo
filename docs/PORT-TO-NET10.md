# Port sang A — ASP.NET Core MVC .NET 10

## CSS/JS: copy nguyên vẹn

| File repo này | Đích repo A |
|---|---|
| `css/tokens.css` | `src/Kb.Web/wwwroot/css/tokens.css` |
| `css/base.css` | `src/Kb.Web/wwwroot/css/base.css` |
| `css/components.css` | `src/Kb.Web/wwwroot/css/components.css` |
| `css/fluid.css` | `src/Kb.Web/wwwroot/css/fluid.css` (thay/bổ sung `atlas-fluid.css` hiện có) |
| `css/pages.css` | `src/Kb.Web/wwwroot/css/pages.css` |
| `js/app.js` | `src/Kb.Web/wwwroot/js/app.js` (bỏ phần inject header/footer, giữ reveal/tabs/lọc/biểu đồ) |
| `js/roles.js` | Không port — chỉ demo; role thật kiểm tra bằng policy/authorization |

Nạp CSS theo thứ tự tokens → base → components → fluid → pages trong `_Layout.cshtml`, kèm `viewport-fit=cover`.

## Page → Razor view

| HTML | Razor view gợi ý | Dữ liệu thật |
|---|---|---|
| `index.html` | `Views/Home/Index.cshtml` | Thống kê công khai, loài nổi bật đã duyệt |
| `pages/explore.html` | `Views/Species/Index.cshtml` | Danh sách đã duyệt BR-02 + lọc |
| `pages/species.html` | `Views/Species/Details.cshtml` | Hồ sơ 11 lớp, mục chưa có dữ liệu thì ẩn |
| `pages/taxonomy.html` | `Views/Taxonomy/Index.cshtml` | Cây phân loại thật |
| `pages/map.html` | `Views/Map/Index.cshtml` | Điểm phân bố thật, không mock |
| `pages/data.html` | `Views/Data/Index.cshtml` | Gói dataset + provenance |
| `pages/ask.html` | `Views/Ask/Index.cshtml` | RAG có trích dẫn |
| `pages/identify.html` | `Views/Identify/Index.cshtml` | YOLO gợi ý top-N |
| `pages/learn.html` | `Views/Learn/Index.cshtml` | Bài học/quiz/thuật ngữ |
| `pages/contribute.html` | `Views/Contribute/Index.cshtml` | Form ghi nhận → chờ duyệt BR-06 |
| `pages/login.html` | `Views/Account/Login.cshtml` | Auth thật + OTP |
| `pages/portal.html` | `Views/Portal/Index.cshtml` | Khối theo role bằng policy |
| `pages/community.html` / `news.html` / `profile.html` | `Views/Community`, `Views/News`, `Views/Profile` | Chỉ nội dung đã duyệt |

Header/footer trong `js/app.js` chuyển thành markup `_Layout.cshtml`; `aria-current` đặt theo route. Khối `data-role-min` thay bằng kiểm tra role phía server, không ẩn bằng JS.

## Chuyển các trang P96–P119

- Giữ cấu trúc tương đối của assets/fonts, assets/styles, assets/stitch cùng các tệp CSS và JS. Mỗi trang nạp đúng một bộ tiện ích Tailwind đã biên dịch. Điều chỉnh tiền tố đường dẫn theo thư mục gốc ứng dụng.
- Bảo toàn các tham số id, left, right và bộ lọc q, group, order, habitat, province, season, iucn khi ánh xạ URL. Sử dụng bảng PAGE-FUNCTION-ROLE-MAP.md để đối chiếu mã trang.
- Thay dữ liệu mẫu và localStorage bằng dịch vụ ứng dụng khi cần đồng bộ. Kiểm tra quyền trên máy chủ cho chỉnh sửa, nhập liệu và báo cáo. Chỉ xuất bản ghi được duyệt sau khi loại bỏ tọa độ nhạy cảm.
- Xem NGHIEM-THU-GUI.md để đối chiếu các thao tác đã thử trong trình duyệt.
