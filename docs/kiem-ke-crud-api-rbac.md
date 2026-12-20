# Kiểm kê CRUD, API, phân quyền và khoảng trống nghiệp vụ

Tài liệu kỹ thuật cho bản demo tĩnh. Giao diện cuối không hiển thị mã nội bộ; mã chỉ nằm trong code, URL, dữ liệu và tài liệu này.

## Đã có và đã nối thành luồng dùng được

| Nhóm | Hiện trạng |
|---|---|
| Thực thể lõi | Một trung tâm dữ liệu dùng chung cho loài/côn trùng, thực vật, phân loại/tên đồng nghĩa, quan sát, ảnh/tư liệu, bộ dữ liệu, tài khoản và khóa API. Có danh sách, tìm kiếm không dấu, lọc trạng thái, sắp xếp, phân trang, xem chi tiết, tạo, sửa, lưu trữ/xóa mềm, khôi phục, lịch sử thay đổi và trạng thái trống/lỗi/thành công. |
| Quy trình kiểm duyệt | Bản nháp → chờ duyệt vòng một → chờ duyệt vòng hai → đã xuất bản; có cần bổ sung, trả lại, lưu trữ và khôi phục về kiểm duyệt lại. Hệ thống tự động chỉ đề xuất, không tự duyệt; chống tự duyệt và chống cùng một người duyệt hai vòng ở luồng loài. |
| Phân quyền | Vai trò kết hợp phạm vi vùng, nhóm loài, sở hữu, trạng thái kiểm duyệt và tọa độ nhạy cảm. Mặc định từ chối; trang ngoài quyền không vào menu và không tải nội dung; store/API kiểm tra lại thay vì chỉ ẩn nút. |
| API mô phỏng | Đặc tả OpenAPI tại `docs/openapi.json`; hộp thử chạy cùng store/policy. Có khóa theo phạm vi, giới hạn tần suất, phân trang con trỏ, chống gửi trùng, kiểm soát phiên bản khi sửa, mô hình lỗi và nhật ký yêu cầu. Đây chưa phải backend thật. |
| Điều hướng | Hai không gian Sử dụng và Vận hành dùng chung lõi danh tính/dữ liệu/sự kiện/thông báo/API. Vận hành chia Kiểm duyệt, Quản trị, Giám sát, Chất lượng dữ liệu và Bảo mật. |
| Kiểm thử | `tools/check_entity_crud.cjs` kiểm tra tạo-sửa-lưu trữ-khôi phục, chặn khách, ABAC ngoài phạm vi, hai vòng duyệt, API xác thực/phạm vi/phân trang/chống trùng/xung đột phiên bản và hệ thống tự động không duyệt. |

## Còn thiếu hoặc mới ở mức trình bày/mô phỏng

| Nhóm | Khoảng trống cần làm khi có backend thật |
|---|---|
| Mô hình sinh học | Gộp/tách bậc phân loại có kiểm soát, sự kiện định danh lại đầy đủ, mẫu vật-liên kết quan sát-ảnh-tài liệu, sinh cảnh/phân bố theo thời gian, quan hệ vật chủ-thiên địch-thụ phấn, bệnh/dịch hại và giấy phép theo từng bản ghi. |
| Quy trình | Phân công hàng đợi theo chuyên môn, hạn xử lý/escalation, ủy quyền tạm thời, truy cập khẩn cấp có phê duyệt, đính chính/thu hồi bản đã xuất bản và quay lui phiên bản. |
| Chất lượng dữ liệu | Chống trùng loài/quan sát/ảnh, kiểm tra phân loại với nguồn ngoài, EXIF và giấy phép ảnh, provenance đầy đủ, ánh xạ Darwin Core/GBIF hai chiều và kiểm tra trước xuất bản. |
| API thật | Máy chủ, cơ sở dữ liệu, xác thực thật, xoay/thu hồi khóa phía máy chủ, webhook có ký, nhập/xuất hàng loạt bất đồng bộ, giới hạn tần suất phân tán và quan trắc vận hành. |
| Tìm kiếm/GIS | Tìm tiếng Việt có/không dấu và tên đồng nghĩa ở máy chủ, tìm theo bán kính/đa giác/thời gian, cảnh báo tìm kiếm đã lưu, lớp bản đồ ngoại tuyến và đồng bộ xung đột. |
| Ảnh/AI | Tải lên tiếp nối, quét tệp độc hại, ảnh thu nhỏ nhiều kích thước, bỏ EXIF nhạy cảm, phiên bản mô hình/độ tin cậy/phản hồi và học chủ động. |
| Cộng đồng/pháp lý | Báo cáo/chặn, chống gian lận điểm, tùy chọn thông báo, đồng thuận, xuất/xóa dữ liệu cá nhân, ghi công giấy phép và gỡ nội dung theo quy trình. |
| Vận hành | Sao lưu và diễn tập khôi phục thật, di trú dữ liệu, cấu hình/bí mật, hạn mức chi phí, nhật ký/chỉ số/dấu vết tập trung và cảnh báo sự cố. |
| Kiểm thử | E2E trình duyệt đầy đủ, kiểm thử hợp đồng với backend, hiệu năng, bảo mật, tiếp cận tự động và dữ liệu mẫu quy mô lớn. Playwright Python chưa có trên máy kiểm chứng hiện tại. |

## Nguyên tắc không đổi

- Không thêm trang chỉ để tăng số lượng; ưu tiên chiều sâu và liên kết nghiệp vụ.
- Không tuyên bố API/backend thật khi đang mô phỏng trong trình duyệt.
- Không hiển thị mã trang, mã quy tắc hoặc thuật ngữ kiến trúc nội bộ trên giao diện cuối.
