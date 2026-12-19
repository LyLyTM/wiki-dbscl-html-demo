# Kiểm tra & Nghiệm thu Giao diện — Biosphere Wiki ĐBSCL

> **Cập nhật chuẩn hóa:** Đồng bộ hệ sinh thái **114 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 169 tệp HTML** (`index.html` + 168 `pages/*.html`), **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)**, **41 vai trò (`29 USER / 12 SYSTEM`)**, **5 bậc quyền nền (`guest` 88/114, `member` 97/114, `expert` 103/114, `admin` 113/114, `director` 114/114)** và **17 `PageFunctions`**. Danh sách đường dẫn và quyền mặc định nằm trong [bảng phân quyền](PAGE-FUNCTION-ROLE-MAP.md).

## Xem nhanh ảnh nghiệm thu

[Trang chủ trên máy tính](preview/index-1440.jpg) · [Trang chủ trên điện thoại](preview/index-390.jpg) · [Khám phá](preview/discover-1280.jpg) · [Tìm kiếm](preview/advanced-search-1280.jpg) · [Thực địa](preview/field-trips-390.jpg) · [Học tập nền tối](preview/learning-paths-1280.jpg) · [So sánh](preview/disease-compare-1280.jpg) · [Lịch báo cáo](preview/scheduled-reports-1280.jpg)

## Kết quả kiểm định & Phạm vi bao phủ

| Phép kiểm tra | Phạm vi & Kết quả mục tiêu |
|---|---|
| Toàn vẹn Manifest & Đường dẫn | Đạt trên **114 Siêu Trang hoạt động + 55 trang redirect = 169 tệp HTML**, không trùng mã/đường dẫn, 0 trang mồ côi |
| Kiểm tra tĩnh (`tools/check.py`) | Đạt bảng **9 màu bất biến**, 0 liên kết nội bộ trỏ vòng qua redirect, 0 liên kết neo rỗng, 0 nhúng nhị phân nội tuyến, 0 tên nhà cung cấp AI ngoài, 0 emoji thô |
| Siêu Responsive 50 màn hình (`tools/check_50_screens.py`) | Quét **20 trang đại diện × 50 màn hình = 1.000 tổ hợp** (và toàn diện **114 × 50 = 5.700 tổ hợp**); Full-Width `>= 85%` trên `pages/data.html#tab-download` (`#dataset-download`), `#explore-grid` đạt `>= 10 cột` trên 5K/8K |
| Trợ năng WCAG 2.2 AA | Skip-link (`.skip`/`.skip-link`) khớp `main.id` hiện hữu trên 114/114 trang, focus trap Command Palette (`Ctrl+K`) & drawer, `aria-live="polite"`, vùng chạm `>= 44×44px` |
| Nghiệp vụ & Quy mô (`WIKI_SCALE` + `WIKI_STORE`) | Đạt **BR-02** (ẩn nháp với `guest`, che lưới `5×5 km` bước `0.045°` cho `VU/EN/CR`), **BR-06** (chặn 12 role `SYSTEM`, chặn tự duyệt & trùng vòng 1–2 kể cả `director`), **BR-28** (DOI), `Idempotency Key` & `AuditLog` hash chain |
| Ask Studio & Tải Dataset | `pages/ask.html` sạch tên nhà cung cấp ngoài, sử dụng `#ask-*` / `biosphere-rag` / `yolo-vision` / `ipm-advisor`; `pages/data.html#tab-download` vận hành đầy đủ `#dataset-download` ZIP nhiều loài |
| Super-Hub Mode Switcher & Hành trình E2E | 12 Super-Hub chuyển tab sống (`learn`, `collections`, `field-trips`, `species-edit`, `login`, `register`, `forgot-password`, `verify-identity`, `data`, `import-data`, `review`, `scheduled-reports`) và `toggleWatchlist` 2 chiều |
| Hiển thị & Chế độ đọc | Kiểm chứng Sáng/Tối 3 tầng, độ tương phản màu WCAG AA và cỡ chữ gốc 16, 18, 20 px (100%, 112%, 125%) |

Các lượt kiểm tra tự động không thay thế hoàn toàn đánh giá thủ công với trình đọc màn hình trên thiết bị vật lý (iOS Safari, Android Chrome). Ảnh, số liệu và kết quả nhận diện trong bản demo HTML chỉ mang tính minh họa dựa trên 36 loài mẫu, 13 tỉnh WGS84 & 5 đơn vị vùng lõi 2026 (`BR-18`).

## Chạy lại bộ kiểm định

Cần Node.js, Python 3.10+ và gói Playwright với Chromium. Chạy tại thư mục `H:\wiki\wiki-dbscl-html-demo`:

```powershell
Get-ChildItem js\*.js | ForEach-Object { node --check $_.FullName }
python tools/check.py
node tools/manifest_check.cjs
python -B tools/check_50_screens.py
python -B tools/check_journeys.py
python -B tools/smoke_ui.py
```

Để quét toàn diện tất cả 114 Siêu Trang trên đủ 50 thể loại màn hình (`5.700` tổ hợp):

```powershell
python -B tools/check_50_screens.py --all-pages --full50
```

## Giới hạn mô phỏng cục bộ (khi port sang Production)

- Bộ dữ liệu mẫu tại client gồm **36 hồ sơ loài**, **24 quan sát**, **18 ảnh**, **10 tiêu bản Herbarium**, **48 bảng PG16** và **30 luật BR**. Ở quy mô Production hàng triệu thực thể, các thao tác tìm kiếm/phân trang/bản đồ chuyển từ xử lý bộ nhớ sang `PostgreSQL 16 + PostGIS + pgvector + Search Engine` với cùng hợp đồng `window.WIKI_SCALE`.
- Bộ nhập hỗ trợ CSV và TSV UTF-8 đến 1 MB tại trình duyệt; tệp Excel cần xuất CSV UTF-8 trước khi nhập.
- Lịch báo cáo, đăng ký sự kiện, kiểm duyệt và đăng nhập trong bản HTML là mô phỏng trên `localStorage['wiki_dbscl_store_v3']`, không tự phát email hay ghi cơ sở dữ liệu thật.
- Vai trò trên `Role Dock` chỉ dùng xem trước giao diện. Khi port sang ASP.NET Core .NET 10 hoặc Web Forms 4.8.1, toàn bộ kiểm tra quyền RBAC/ABAC, lọc `BR-02`, chặn tự duyệt `BR-06` và làm mờ `5×5 km` (`0.045°`) phải thực thi bắt buộc ở Server-Boundary trước khi trả dữ liệu về client.
