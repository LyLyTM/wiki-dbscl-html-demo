# Đặc tả page – chức năng – card – role · Wiki ĐBSCL

Nguồn đối chiếu (đọc trực tiếp 17/12/2026):
- `KE-HOACH-TICKET.md`: A và B cùng quy mô **47 bảng, 135 FR, 41 page, 51 BR**; **A 9 role, B 17 role**.
- `backlogs/BACKLOG-A.md`: page **P-01–P-25** (GĐ1), P-26 bản đồ, P-27 góp ý, P-28 hồ sơ, **S-01–S-04** thống kê; FR-01–FR-135 theo module M1–M13.
- `backlogs/BACKLOG-B.md`: page Web Forms thật `Taxonomy/Tree.aspx`, `Species/`, `Plants/`, `Diseases/`, `Search/Advanced.aspx`, `Review/Queue.aspx`, `Media/Upload.aspx`, `Review/ImageAudit.aspx`, `Analytics/`, `Documents/Catalog.aspx`, `Documents/Details.aspx`, `Media/GalleryPublic.aspx`, `Help/Glossary.aspx`, `Help/UserGuide.aspx`.

> **Giới hạn nguồn:** 3 tài liệu trên **không liệt kê tên đủ 9 role của A**. Tên role xuất hiện rõ: **Viewer** (mặc định khi tự đăng ký, FR-110), **Admin** (Admin đầu tiên bằng seed), **Guest** (ẩn bản Nháp khỏi Guest, BR-02). 8 role còn lại của B là **đề xuất KB-099**: Super Admin, Moderator, Cộng tác viên, Nhà nghiên cứu, Trợ giảng, Kiểm toán, Đối tác API, AI Agent (10–17). Vì vậy bộ chuyển role demo dùng 5 mức hiển thị suy ra từ quy trình: Khách → Viewer → Người đóng góp → Kiểm duyệt → Admin, ghi rõ là demo, không phải danh sách role chính thức.

## Cụm page và chức năng

| Cụm | Page tài liệu | Page HTML trong repo này | Chức năng chính | Card/khối thành phần | Hiển thị |
|---|---|---|---|---|---|
| Trang chủ/thống kê | P-01, S-01–S-04 | `index.html`, `pages/portal.html` | Dashboard đếm loài theo bậc/nhóm/tỉnh, tỉ lệ duyệt, top tra cứu API (FR-36–38, FR-116–118) | Hero tìm kiếm, stat card, card loài nổi bật, biểu đồ mùa | Khách xem số công khai; thống kê vận hành chỉ Admin |
| Tài khoản | P-02, P-17, P-28 | `pages/login.html`, `pages/profile.html` | Đăng nhập/đăng xuất, quên/đổi mật khẩu, tự đăng ký mặc định Viewer, khóa sau nhiều lần sai (FR-110); Google/Facebook/SĐT/OTP theo issue auth | Form đăng nhập, hồ sơ, stat đóng góp | Khách đăng nhập/đăng ký; Viewer xem hồ sơ của mình |
| Phân loại | P-03, P-04 | `pages/taxonomy.html` | CRUD cây, chống chu trình/trùng tên cùng cha, tên đồng nghĩa/thường gọi (FR-01–08, FR-63) | Cây mở/đóng, breadcrumb, khối biên tập | Khách xem cây đã duyệt; đóng góp trở lên biên tập |
| Loài côn trùng | P-05, P-06, P-07 | `pages/explore.html`, `pages/species.html` | Danh sách, hồ sơ, CRUD + EAV hình thái, sinh thái, thiên địch 2 chiều, so sánh (FR-09–15, FR-67–69) | Card loài lọc chữ, hồ sơ tab Tổng quan/Hình thái/Sinh thái/Tài liệu | Khách chỉ bản đã duyệt BR-02; đóng góp đề xuất sửa |
| Thực vật | P-08, P-09 | `pages/explore.html` (lọc Thực vật), `pages/species.html` | CRUD cây trồng, gắn sâu/bệnh, tra cây → sâu → thiên địch (FR-16–19) | Card cây, chuỗi quan hệ | Như loài |
| Bệnh lý | P-10, P-11 | `pages/explore.html` (lọc Bệnh lý) | CRUD bệnh/triệu chứng/biện pháp, vector truyền bệnh, tra bệnh → cây → sâu → biện pháp (FR-20–23) | Card bệnh, khối biện pháp | Khách xem đã duyệt; đóng góp biên tập |
| Tài liệu | P-12 | `pages/data.html`, tab Tài liệu hồ sơ | CRUD tài liệu DOI, trích dẫn APA BR-14, chống trùng DOI (FR-25–27, FR-103–108) | Bảng tài liệu/dataset | Khách xem đã duyệt; tải dataset theo role |
| Media | P-13, P-24 | `pages/identify.html`, `pages/portal.html` | Upload ảnh/video/mẫu vật, thư viện ảnh loài, kiểm tra ảnh UC-28 checklist (FR-29–31, FR-61, FR-112) | Dropzone, kết quả gợi ý, khối UC-28 | Khách nhận diện; kiểm duyệt duyệt ảnh |
| Tìm kiếm/so sánh | P-14, P-15 | `pages/explore.html`, hero tìm kiếm | Tìm tên/đồng nghĩa, lọc đa tiêu chí, tìm mờ gợi ý chính tả, so sánh 2 loài (FR-32–35, FR-64, FR-73) | Ô tìm kiếm một dòng, chip lọc chữ, card kết quả | Mọi role |
| Duyệt nội dung | P-16, P-19 | `pages/contribute.html`, `pages/portal.html` | Duyệt 4 mắt Nháp → Chờ duyệt → Đã duyệt/Từ chối kèm lý do + AuditLog, chống tự duyệt BR-06 (FR-40–41) | Form góp ghi nhận, hàng đợi duyệt | Đóng góp gửi; kiểm duyệt duyệt bài người khác |
| API/Jetson | P-18, P-20 | `pages/data.html`, `pages/portal.html` | API key, ánh xạ label → loài theo ModelVersion, log gọi API (FR-43–48) | Bảng dataset, khối quản trị | Admin/Đối tác API (đề xuất) |
| Dữ liệu/dataset | P-21, P-22, P-23, P-25 | `pages/data.html` | Import Excel/CSV/ZIP manifest, export, sao lưu, tải dataset chỉ ảnh đã duyệt BR-17, ARFF (FR-50–62) | Bảng gói dữ liệu, notice quyền tải | Đóng góp import nháp; Admin sao lưu/xuất |
| Bản đồ | P-26 | `pages/map.html` | Bản đồ tỉnh/điểm ghi nhận/mùa/heatmap, so sánh Jaccard (FR-76, FR-78–79, FR-82) | Bản đồ pin pulse, card theo tỉnh/mùa | Mọi role xem đã duyệt |
| Góp ý | P-27 | `pages/contribute.html` | Kênh góp ý/báo lỗi/đề xuất, quản lý góp ý (FR-109, có điều kiện C26) | Form góp ý | Viewer gửi; kiểm duyệt xử lý |
| AI | FR-124, RAG | `pages/ask.html`, `pages/identify.html` | Nhận diện ảnh top-N + độ tin cậy, hỏi đáp RAG có nguồn; gợi ý không tự ghi kho | Bong bóng chat, thanh độ tin cậy, skeleton | Mọi role; ghi kho cần đóng góp + duyệt |
| Học tập/cộng đồng | Help/Glossary, Help/UserGuide (B); Community/News route thật A/B | `pages/learn.html`, `pages/community.html`, `pages/news.html` | Thuật ngữ, hướng dẫn, bài học/quiz, câu chuyện/tin đã duyệt | Card bài học/tin/câu chuyện | Mọi role xem đã duyệt |

## Ma trận role demo (hiển thị)

| Mức demo | Xem được | Làm được (khi port thật) |
|---|---|---|
| Khách (Guest) | Nội dung đã duyệt BR-02, tìm kiếm, bản đồ, hỏi đáp, nhận diện | Đăng ký/đăng nhập |
| Viewer | Như khách + hồ sơ của mình | Góp ý/báo lỗi, theo dõi loài |
| Người đóng góp | Như Viewer + nháp của mình, khối biên tập | Tạo/sửa nháp, upload media, gửi chờ duyệt |
| Kiểm duyệt | Như đóng góp + hàng đợi duyệt, UC-28 | Duyệt/từ chối bài người khác kèm lý do, ghi AuditLog; không tự duyệt BR-06 |
| Admin | Toàn bộ portal | Quản trị người dùng/role, API key, sao lưu, thống kê vận hành |

8 role đề xuất của B (KB-099, chưa chốt): Super Admin, Moderator, Cộng tác viên, Nhà nghiên cứu, Trợ giảng, Kiểm toán, Đối tác API, AI Agent — khi chốt sẽ ánh xạ vào 5 mức hiển thị trên hoặc tách mức riêng.

## Bộ chuyển role demo

Góc dưới phải mọi page: chọn role để ẩn/hiện khối `data-role-min`. Chỉ xem trước hiển thị, **không phải auth thật**, không bảo vệ dữ liệu. Khi port: A kiểm tra role ở controller/policy, B kiểm tra ở `Page_Load` (KBB-006).
