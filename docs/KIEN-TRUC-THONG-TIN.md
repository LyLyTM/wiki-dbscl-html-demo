# Kiến trúc thông tin & Hệ thống thiết kế · Biosphere Wiki ĐBSCL

> Tài liệu đối chiếu kiến trúc thông tin hợp nhất cho hệ sinh thái **168 trang HTML** (`P01..P164` + `S01..S04`), đồng bộ làm nguồn UI chuẩn cho ASP.NET Core .NET 10 (`repo A`) và Web Forms 4.8.1 (`repo B`).

## Các luồng liên trang P96–P119

- P96–P97 đọc quyền hiện hành từ manifest và lọc dữ liệu mẫu. P111 khôi phục bộ lọc qua chuỗi truy vấn của P97.
- P98–P103 kết nối danh mục cây, bệnh và bài tạp chí với trang chi tiết qua tham số `id`. Bản nháp không tự xuất bản.
- P104–P106 lưu lịch và checklist. P107–P109 lưu tiến độ ôn tập. P110–P113 nối bộ sưu tập, tìm kiếm, sự kiện và chuyên gia.
- P114–P119 có nhập bảng dữ liệu, lịch sử, tải dữ liệu mẫu, nhật ký và báo cáo. Kiểm tra quyền theo [bảng trang và vai trò](PAGE-FUNCTION-ROLE-MAP.md).
- Xem [danh mục đang hoạt động](../pages/discover.html) để duyệt các nhóm bổ sung P81–P95 và P120–P164.

## 1. Cấu trúc điều hướng thống nhất (Zero-Load Navigation)
Thanh điều hướng chính giữ gọn **5 lối tắt cấp 1 + Mega Menu "Danh mục"** (`js/rbac-shell.js`) kèm bộ lọc nhanh và **Command Palette (`Ctrl+K`)**:
1. **Tra cứu & Khoa học** (`P01..P13`, `P49..P52`, `P54..P56`, `P58`, `P80`): Danh mục loài, hồ sơ EAV, cây phát sinh + Newick, đồ thị tri thức GloBI, sinh thái, vòng đời, quan sát SD-2 (làm mờ 5×5 km), thư viện Media SD-4 và Herbarium.
2. **AI, Edge & Dữ liệu** (`P14..P18`, `P57`, `P70`, `P71`, `P73`): Hỏi đáp RAG có trích dẫn nguồn, nhận diện ảnh YOLO, trình tạo Dataset Darwin Core / ARFF, bảng điều khiển Jetson Orin Nano `E1–E10` và thư viện văn bản DOI.
3. **Đóng góp & Cá nhân** (`P34..P35`, `P37..P38`, `P60`, `P65`, `P75`, `P77`): Gửi quan sát, sổ tay thực địa offline, cấp chứng nhận KB-CERT, quản lý phiên/2FA và cài đặt riêng tư.
4. **Kiểm duyệt 4 mắt** (`P39..P40`, `P53`): Hàng đợi BR-06 chống tự duyệt, xử lý xung đột lợi ích 24h và đối chiếu Taxonomic Backbone GBIF/COL/WFO (`C17`).
5. **Cộng đồng & Học tập** (`P28..P32`, `P59`, `P61..P64`, `P66..P69`): Thành tựu 5 cấp, xác minh chứng nhận, tri ân, bộ sưu tập & watchlist cục bộ, mini-game, ngân hàng 1000 câu hỏi, Tòa soạn Mekong và danh bạ 13 tỉnh.
6. **Viện & Quản trị** (`P33`, `P36`, `P41..P43`, `P72`, `P76`, `P78..P79`): Cổng viện, KPI, AI Quota, Audit Log, Ma trận RBAC/ABAC, API Keys Jetson, điều tiết ban, Themes/A11y Studio và trạng thái hạ tầng `.100`.
7. **Xác thực & Trạng thái** (`P19..P27`, `P44..P48`, `P74`, `S01..S04`): Đăng nhập/Đăng ký OTP, xác minh danh tính 3 bước, One-Login SSO OIDC (`PKCE S256`) và các trang 403/404/Offline.

## 2. Nguyên tắc thiết kế 5 UI Skills & 9 màu bất biến
- **Palette 9 màu**: `#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040` — mọi sắc độ phụ, trạng thái Dark Mode 3 tầng và độ tương phản cao đều dẫn xuất bằng `color-mix(in srgb, ...)`.
- **`taste-skill` & `impeccable`**: Layout editorial kết hợp Bento Grid 12 cột (`Lead + Supporting`), tránh lặp card đồng đều rập khuôn; khoảng cách bội số 4px/8px; số liệu `tabular-nums`, tên khoa học *italic*.
- **`emil-design-eng` & `ui-skills`**: Vi tương tác spring `< 300ms` (`cubic-bezier(0.16, 1, 0.3, 1)`), phản hồi nhấn `scale(0.97)`, subtle spotlight hover `--mx/--my`, chỉ animate `transform`/`opacity`, tôn trọng `prefers-reduced-motion`.
- **`web-design-guidelines`**: Skip-link, `#main-content`, focus ring rõ nét, nút chạm `>= 44px`, DOM động dựng bằng `createElement` + `textContent` chống XSS, không tràn ngang ở Mobile `390px`.

## 3. Lõi State liên trang (`WIKI_STORE`), Đồ họa SVG (`WIKI_ICONS`) & Cụm `P136–P164`
- **`js/wiki-store.js` (`window.WIKI_STORE`)**: State phản ứng dùng chung trên `localStorage['wiki_dbscl_store_v3']`, phát `wiki:storechange` cho luồng liên trang thật: gửi quan sát → duyệt 4 mắt **BR-06** (chống tự duyệt) → cổng công khai **BR-02** → làm mờ tọa độ **5×5 km** → cộng `+10đ` thành tựu → `AuditLog` realtime; đồng bộ Watchlist, Sổ tay thực địa, API Keys E1–E10, phiên bảo mật và điều tiết.
- **`js/illustrations.js` (`window.WIKI_ICONS` + `window.WIKI_ART`)**: Chuẩn hóa 25 icon SVG khoa học (thay thế hoàn toàn emoji thô) cùng bộ biểu đồ vector tương tác: Bản đồ 13 tỉnh ĐBSCL (`mountInteractiveMekongMap`), Heatmap xâm nhập mặn 13×12 (`heatmapSVG`), Radar dịch hại (`radarSVG`), Confusion Matrix YOLOv12 (`confusionMatrixSVG`) và Đồ thị tri thức Zoom/Pan (`knowledgeGraphSVG`).
- **29 trang mở rộng Đợt 3 (`P136..P164` + `P122`)**:
  - *Khoa học chuyên sâu (`P122`, `P136..P144`)*: Cố vấn IPM, Lịch 3 vụ lúa, Thiên địch, Xâm nhập mặn 13×12, Khóa lưỡng phân, Atlas 13 tỉnh, 7 VQG/KBT, Radar dịch hại, Máy quét tiêu bản, Shannon/Simpson.
  - *Cộng đồng & Học thuật (`P145..P154`)*: Nhiệm vụ công dân, Đoàn khảo sát, Diễn đàn định danh, Quỹ học bổng, Góc Nhà nông chữ lớn, Giáo án STEM, Bảng xếp hạng mùa giải, Sàn tiêu bản, Cố vấn, Báo cáo tác động.
  - *Nền tảng AI, 48 Bảng & Bảo vệ IN4211 (`P155..P164`)*: Khám phá 48 bảng PostgreSQL 16 + ERD, Phòng thử nghiệm 30 luật BR, Benchmark YOLOv12 EXP-002/003, An toàn RAG, ETL 5×5 km, Sandbox API E1–E10, Kiểm kê DwC, SeaweedFS, Webhook và Cổng trình diễn IN4211.
