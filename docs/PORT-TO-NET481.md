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
