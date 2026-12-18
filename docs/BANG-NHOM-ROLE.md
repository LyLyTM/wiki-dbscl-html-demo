# Bảng nhóm role Biosphere Wiki ĐBSCL

Tầng **nhóm role** nằm trên role: mọi role con người thuộc **USER**, mọi role máy/hệ thống thuộc **SYSTEM**. Role máy chỉ đề xuất/gắn cờ, không tự duyệt; mọi hành động máy ghi audit log kèm người chịu trách nhiệm. Quyền xem trang vẫn theo RolePages + ABAC (Zero-Load), nhóm role không tự cấp quyền.

## Tóm tắt

### Nhóm role USER — 30 role

| Nhóm role con | Số role |
|---|---:|
| Người dùng công cộng | 2 |
| Cộng đồng & giáo dục | 4 |
| Chuyên gia & biên tập | 8 |
| Điều hành viện nghiên cứu | 5 |
| Dữ liệu, siêu dữ liệu & an toàn | 7 |
| Đối tác | 4 |

### Nhóm role SYSTEM — 12 role

| Nhóm role con | Số role |
|---|---:|
| AI xử lý | 4 |
| Tự động hóa vận hành | 5 |
| Giám sát & bảo vệ | 3 |

**Tổng: 42 role (USER 30 + SYSTEM 12).** Demo hiện kích hoạt 5 role người: guest, member, expert, admin, director.

## Nhóm role USER

### Người dùng công cộng (2 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| USER | Người dùng công cộng | Khách | guest | người | Xem nội dung đã duyệt, tra cứu, hỏi đáp công khai | Người dùng: Khám phá, Tra cứu, Chat, Dataset, Hỗ trợ (phần công khai) | Tọa độ nhạy cảm làm mờ 5×5 km | demo đang chạy |
| USER | Người dùng công cộng | Thành viên | member | người | Đóng góp quan sát, bộ sưu tập, thông báo, xuất dữ liệu cơ bản | Người dùng: gần toàn bộ 16 nhóm | Nội dung mới chờ duyệt four-eyes | demo đang chạy |

### Cộng đồng & giáo dục (4 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| USER | Cộng đồng & giáo dục | Cộng tác viên thực địa | field_contributor | người | Ghi nhận theo vùng/trạm, sổ tay thực địa | Đóng góp & thực địa, Tra cứu, Dataset | ABAC vùng/trạm; hạn ủy quyền | chuẩn thiết kế, chưa kích hoạt demo (gộp trong member) |
| USER | Cộng đồng & giáo dục | Học sinh / Sinh viên | student | người | Học tập, quiz, đóng góp có giáo viên xác nhận | Cộng đồng & học tập, Tra cứu, Sự kiện | Bảo vệ trẻ em trực tuyến; giáo viên xác nhận | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Cộng đồng & giáo dục | Giáo viên / Điều phối trường | teacher | người | Quản lý nhóm lớp, xác nhận đóng góp học sinh | Cộng đồng & học tập, Sự kiện, Đóng góp | ABAC trường/lớp | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Cộng đồng & giáo dục | Người xác minh cộng đồng | community_verifier | người | Đề xuất định danh, gắn cờ sai lệch | Tra cứu, Cộng đồng, Đóng góp | Không tự duyệt; four-eyes khi nâng cấp | chuẩn thiết kế, chưa kích hoạt demo |

### Chuyên gia & biên tập (8 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| USER | Chuyên gia & biên tập | Chuyên gia côn trùng | expert_insect | người | Duyệt loài côn trùng theo nhóm chuyên môn | Tra cứu, Kiểm duyệt nội dung, Dataset | ABAC nhóm loài + vùng; four-eyes; khai báo COI | chuẩn thiết kế, chưa kích hoạt demo (gộp trong expert) |
| USER | Chuyên gia & biên tập | Chuyên gia thực vật | expert_plant | người | Duyệt loài thực vật theo nhóm chuyên môn | Tra cứu, Kiểm duyệt nội dung, Dataset | ABAC nhóm loài + vùng; four-eyes; COI | chuẩn thiết kế, chưa kích hoạt demo (gộp trong expert) |
| USER | Chuyên gia & biên tập | Chuyên gia bệnh / hại / thiên địch | expert_pest | người | Duyệt chuỗi cây trồng, sâu bệnh, thiên địch | Tra cứu, Kiểm duyệt nội dung, Chat AI | ABAC chuỗi sinh thái + vùng; four-eyes | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Chuyên gia & biên tập | Biên tập khoa học | science_editor | người | Chuẩn hóa bài loài, nguồn, thuật ngữ, xuất bản | Tra cứu, Kiểm duyệt, Dashboard điều hành | Four-eyes trước xuất bản | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Chuyên gia & biên tập | Quản trị phân loại | taxonomy_admin | người | Cây phân loại, đồng danh, chuẩn Darwin Core | Hồ sơ loài & phân loại, Chất lượng dữ liệu | Thay đổi taxon cần four-eyes | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Chuyên gia & biên tập | Quản trị dữ liệu | data_admin | người | Provenance, giấy phép, chất lượng, dataset DOI | Dataset, Chất lượng dữ liệu, Siêu dữ liệu | Cổng giấy phép/provenance trước xuất bản | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Chuyên gia & biên tập | Trưởng phòng nghiên cứu | research_head | người | Điều phối phòng theo nhóm loài/vùng | Dashboard, Kiểm duyệt, Thống kê | ABAC phòng; ủy quyền có hạn | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Chuyên gia & biên tập | Trưởng trạm vùng | station_head | người | Điều phối tỉnh, trường, viện địa phương | Đóng góp thực địa, Dashboard, Đối tác | ABAC vùng/trạm | chuẩn thiết kế, chưa kích hoạt demo |

### Điều hành viện nghiên cứu (5 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| USER | Điều hành viện nghiên cứu | Chủ thể vận hành giai đoạn 1 | operator | người | Trách nhiệm pháp lý, quyết định cuối | Toàn bộ Người dùng + Hệ thống | Four-eyes cho quyết định nhạy cảm | chuẩn thiết kế, chưa kích hoạt demo (quyền tối cao gộp trong director) |
| USER | Điều hành viện nghiên cứu | Viện trưởng / Giám đốc chương trình | director | người | Điều hành, ngân sách, đối tác, kế nhiệm, bật/tắt ma trận quyền | Toàn bộ Người dùng + Hệ thống | Nhiệm kỳ/kế nhiệm; audit mọi thay đổi quyền | demo đang chạy |
| USER | Điều hành viện nghiên cứu | Hội đồng khoa học | science_council | người | Chuẩn dữ liệu, tiêu chí duyệt, định hướng nghiên cứu | Dashboard, Chất lượng dữ liệu, Kiểm duyệt | Khai báo COI; biểu quyết ghi biên bản | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Điều hành viện nghiên cứu | Hội đồng đạo đức dữ liệu | data_ethics_council | người | Riêng tư, tọa độ nhạy cảm, khiếu nại, COI | Thống kê & giám sát, Audit, Kiểm duyệt | Quyết định tọa độ nhạy cảm; khiếu nại 24h | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Điều hành viện nghiên cứu | Kiểm toán độc lập | independent_auditor | người | Kiểm tra audit log, quy trình duyệt, an toàn dữ liệu | Audit & nhật ký, Thống kê (chỉ đọc) | Read-only; độc lập với vận hành | chuẩn thiết kế, chưa kích hoạt demo |

### Dữ liệu, siêu dữ liệu & an toàn (7 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| USER | Dữ liệu, siêu dữ liệu & an toàn | Data Steward | data_steward | người | Vòng đời dữ liệu, xuất bản GBIF, DOI | Dataset, Chất lượng, API & tích hợp | Cổng license/provenance | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Dữ liệu, siêu dữ liệu & an toàn | Phân tích siêu dữ liệu | superdata_analyst | người | Giám sát/phân tích người dùng, xu hướng, báo cáo | Siêu dữ liệu KPI, Thống kê & giám sát | Chỉ dữ liệu ẩn danh/tổng hợp theo đồng ý | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Dữ liệu, siêu dữ liệu & an toàn | Privacy Officer | privacy_officer | người | Đồng ý, ẩn danh, xóa dữ liệu, pháp luật | Thống kê, Audit, Hỗ trợ pháp lý | Xử lý yêu cầu dữ liệu cá nhân theo luật VN | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Dữ liệu, siêu dữ liệu & an toàn | Security Officer | security_officer | người | Phân quyền, audit, sự cố, tọa độ nhạy cảm | Phân quyền RBAC/ABAC, Audit, Giám sát | Sự cố ghi audit bất biến | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Dữ liệu, siêu dữ liệu & an toàn | Quản trị hệ thống | admin | người | Tài khoản, role, cấu hình, sao lưu, quota AI | Hệ thống: gần toàn bộ 11 nhóm (trừ ma trận RBAC mặc định) | Không tự cấp quyền tối cao | demo đang chạy |
| USER | Dữ liệu, siêu dữ liệu & an toàn | AI Operator | ai_operator | người | YOLO Jetson, router API, model version, quota | Model & AI vận hành, API, Thống kê quota | Trần ngân sách API; log model/version | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Dữ liệu, siêu dữ liệu & an toàn | Moderator | moderator | người | Điều tiết cộng đồng, gỡ vi phạm, kháng nghị | Kiểm duyệt nội dung, Cộng đồng | Kháng nghị xét bởi người khác (four-eyes) | chuẩn thiết kế, chưa kích hoạt demo |

### Đối tác (4 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| USER | Đối tác | Đối tác trường / viện | partner_university | người | Nghiên cứu, dữ liệu, chuyên gia, sinh viên | Tra cứu, Dataset, Viện & đối tác | MOU; ABAC theo thỏa thuận | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Đối tác | Đối tác cơ quan / khu bảo tồn | partner_agency | người | Quản lý vùng, cảnh báo, dữ liệu bảo tồn | Bản đồ, Sinh cảnh & sách đỏ, Viện & đối tác | ABAC khu vực quản lý | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Đối tác | Đối tác quốc tế | partner_international | người | GBIF, iNaturalist, IUCN, WWF, FAO: chuẩn và chia sẻ | Dataset, API & tích hợp, Viện & đối tác | Giấy phép dữ liệu mở; chuyển dữ liệu xuyên biên giới | chuẩn thiết kế, chưa kích hoạt demo |
| USER | Đối tác | Nhà tài trợ | sponsor | người | Xem báo cáo tác động | Sự kiện & thành tựu, báo cáo tác động | Không can thiệp duyệt khoa học | chuẩn thiết kế, chưa kích hoạt demo |

## Nhóm role SYSTEM

### AI xử lý (4 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| SYSTEM | AI xử lý | AI nhận diện | ai_identify | máy | Đề xuất loài + độ tin cậy từ ảnh | Nhận diện & AI thị giác | Chỉ đề xuất, không tự duyệt; log model/version | chuẩn thiết kế, chưa kích hoạt demo dạng role đăng nhập |
| SYSTEM | AI xử lý | AI kiểm duyệt sơ bộ | ai_premoderation | máy | Phát hiện ảnh trùng, thiếu nguồn, tọa độ lạ | Kiểm duyệt nội dung (hàng đợi) | Chỉ gắn cờ cho người duyệt | chuẩn thiết kế, chưa kích hoạt demo dạng role đăng nhập |
| SYSTEM | AI xử lý | RAG hỏi đáp | ai_rag | máy | Trả lời kèm trích dẫn nguồn đã duyệt | Chat & hỏi đáp AI | Không bịa nguồn; không lộ tọa độ nhạy cảm | chuẩn thiết kế, chưa kích hoạt demo dạng role đăng nhập |
| SYSTEM | AI xử lý | Khai phá dữ liệu | ai_mining | máy | Cụm, luật kết hợp, bất thường, mùa vụ | Khai phá & kỹ thuật dữ liệu | Kết quả là gợi ý, người xác nhận | chuẩn thiết kế, chưa kích hoạt demo dạng role đăng nhập |

### Tự động hóa vận hành (5 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| SYSTEM | Tự động hóa vận hành | Router AI | ai_router | máy | Điều phối Jetson/API ngoài/LLM theo độ tin cậy, chi phí, riêng tư | Model & AI vận hành, API | Trần quota; không gửi EXIF/tọa độ gốc ra ngoài | chuẩn thiết kế, chưa kích hoạt demo |
| SYSTEM | Tự động hóa vận hành | Worker hàng đợi | queue_worker | máy | Xử lý job nền: ảnh, embedding, xuất dữ liệu | API & tích hợp, Dataset | Lease/retry/DLQ; idempotent | chuẩn thiết kế, chưa kích hoạt demo |
| SYSTEM | Tự động hóa vận hành | Đồng bộ dataset / GBIF | dataset_sync | máy | Đồng bộ Darwin Core, GBIF/COL/WFO | Dataset, API & tích hợp, Chất lượng | Chỉ bản đã duyệt + giấy phép rõ | chuẩn thiết kế, chưa kích hoạt demo |
| SYSTEM | Tự động hóa vận hành | Thông báo tự động | notifier | máy | Gửi thông báo duyệt, cảnh báo mùa vụ, nhắc hạn | Thông báo & bộ sưu tập | Theo đồng ý nhận tin; chống spam | chuẩn thiết kế, chưa kích hoạt demo |
| SYSTEM | Tự động hóa vận hành | Sao lưu tự động | backup_agent | máy | Sao lưu DB/media, kiểm tra khôi phục | Phân quyền & cấu hình, Thống kê giám sát | Mã hóa; diễn tập khôi phục định kỳ | chuẩn thiết kế, chưa kích hoạt demo |

### Giám sát & bảo vệ (3 role)

| Nhóm role | Nhóm role con | Role | Mã role | Loại | Mô tả quyền chính | Nhóm trang được thấy | Ghi chú ABAC/four-eyes | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| SYSTEM | Giám sát & bảo vệ | Giám sát hệ thống | system_monitor | máy | Cảnh báo lỗi, quota, dữ liệu bất thường, SLA | Thống kê & giám sát, Audit | Cảnh báo cho AI Operator/Security Officer | chuẩn thiết kế, chưa kích hoạt demo |
| SYSTEM | Giám sát & bảo vệ | Kiểm tra toàn vẹn audit | audit_integrity | máy | Phát hiện sửa/xóa audit log, chuỗi hash | Audit & nhật ký | Append-only; báo kiểm toán độc lập | chuẩn thiết kế, chưa kích hoạt demo |
| SYSTEM | Giám sát & bảo vệ | Bảo vệ truy cập & tọa độ | access_guard | máy | Rate-limit, chống lạm dụng, làm mờ tọa độ nhạy cảm | Phân quyền RBAC/ABAC, Bản đồ | Zero-Load: không tải trang cấm xuống client | chuẩn thiết kế, chưa kích hoạt demo |
