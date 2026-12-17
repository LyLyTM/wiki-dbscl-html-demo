# Kiểm tra giao diện ngày 18/12/2026

Bản HTML gồm 168 trang, trong đó 24 trang P96–P119 thuộc đợt triển khai này. Số còn lại gồm 99 trang ban đầu và 45 trang được phát triển song song. Danh sách đường dẫn và quyền mặc định nằm trong [bảng phân quyền](PAGE-FUNCTION-ROLE-MAP.md).

## Xem nhanh

[Trang chủ trên máy tính](preview/index-1440.jpg) · [Trang chủ trên điện thoại](preview/index-390.jpg) · [Khám phá](preview/discover-1280.jpg) · [Tìm kiếm](preview/advanced-search-1280.jpg) · [Thực địa](preview/field-trips-390.jpg) · [Học tập nền tối](preview/learning-paths-1280.jpg) · [So sánh](preview/disease-compare-1280.jpg) · [Lịch báo cáo](preview/scheduled-reports-1280.jpg)

## Kết quả trên Chromium

| Phép kiểm tra | Kết quả |
|---|---|
| Trang, mã, đường dẫn, script nội bộ | Đạt với 168 trang, không trùng mã hay đường dẫn |
| Liên kết HTML tĩnh, bảng màu, nhúng ảnh | Đạt theo công cụ kiểm tra của dự án |
| Mở trực tiếp khi trình duyệt ngoại tuyến | Đạt với vai trò Viện trưởng trên 168 trang |
| Chiều rộng 320, 390, 768, 1024, 1440 và 1920 px | 1.008 lượt kiểm tra chiều rộng tài liệu, thân trang, thanh đầu trang và vùng nội dung chính |
| Bàn phím, đổi vai trò và giới hạn truy cập | Đạt với Ctrl+K, Escape, lọc menu, 5 vai trò và một tình huống chuyển đến 403 |
| Tra cứu | Đạt khi tìm không dấu, kết hợp bộ lọc tỉnh, lưu, mở lại và đặt lại |
| Thực địa, học tập và tra cứu bệnh | Đạt khi lưu checklist qua tải lại trang, đánh dấu thẻ cần ôn và đổi chỗ hai hồ sơ |
| Nhập liệu và báo cáo | Đạt khi nhập bộ mẫu, xem lịch sử và lưu lịch qua tải lại |
| Hiển thị | Đã xem trang sáng, trang tối và cỡ chữ gốc 16, 18, 20 px tương ứng 100%, 112%, 125% |
| Chặn lưu trữ khi lưu tìm kiếm | Có thông báo và vẫn dùng được bộ lọc hiện tại |

Các lượt kiểm tra chiều rộng không thay thế đánh giá thủ công từng màn hình, từng trạng thái, trình đọc màn hình hay kiểm định WCAG đầy đủ. Chưa thử thiết bị vật lý, Safari và Firefox. Ảnh, số liệu và kết quả nhận diện trong demo chỉ có tính minh họa. Một số hình đại diện là sinh cảnh của nhóm loài.

## Chạy lại

Cần Node.js, Python và gói Playwright với Chromium cho bộ kiểm tra trình duyệt. Chạy tại thư mục chứa trang chủ.

```powershell
python tools/check.py
node tools/manifest_check.cjs
python -B tools/check_journeys.py
python -B tools/smoke_ui.py
```

## Giới hạn dữ liệu

- Kho tra cứu nâng cao dùng 18 hồ sơ mẫu. Các số liệu tổng quan trên trang chủ mô tả quy mô kho tham chiếu.
- Bộ nhập đọc CSV và TSV UTF-8 đến 1 MB. Tệp Excel cần xuất sang CSV trước khi nhập.
- Lịch báo cáo, đăng ký sự kiện, kiểm duyệt và đăng nhập là mô phỏng. Các thao tác trong demo không phát thư, ghi cơ sở dữ liệu hay đẩy dữ liệu lên dịch vụ thật.
- Lưu trữ cục bộ tùy thuộc trình duyệt và nguồn trang. Để kiểm thử nhiều phiên trên cùng nguồn, dùng máy chủ tĩnh như hướng dẫn trong README. Dữ liệu khi mở bằng đường dẫn tệp có thể tách biệt với dữ liệu ở localhost.
- Vai trò chỉ mô phỏng giao diện. Khi chuyển sang .NET cần kiểm tra quyền, trạng thái đã duyệt, dữ liệu nhập và phạm vi hiển thị vị trí ở máy chủ.
