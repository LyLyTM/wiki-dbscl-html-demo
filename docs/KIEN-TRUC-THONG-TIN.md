# Kiến trúc thông tin gọn lại · Wiki ĐBSCL

Đối chiếu site live https://wiki-dbscl.davucinst.me (17/12/2026) với bản HTML này.

## Site live rối ở đâu
- Hai trang chủ: `/` và `/Home/Explore` cùng hero, cùng stat 1.310 loài / 153 bộ, card tính năng chồng nhau (8 card ở `/`, 9 card + 5 cổng vai trò ở Explore).
- 28 theme được đẩy lên trang chủ như tính năng chính, lấn át tra cứu loài.
- `/Species`: facet mùa vụ hiện mã thô `dong_xuan,he_thu`, facet sinh cảnh là câu mô tả dài; giới hạn quét 500 loài; card lẫn lộn có ảnh thật / "chưa có ảnh thật đã duyệt"; chưa thấy chuyển view lưới/danh sách.
- Chi tiết loài mỏng ở phần đọc được: nhãn trạng thái dính chữ "ĐãDuyệt", "ĐãĐịnhDanh".
- Nhiều trang chỉ dẫn tới đăng nhập (Chat, Observations, FieldNotebook, Contribute, Review, Profile) nhưng vẫn bày như tính năng công khai.
- Trang phụ nhiều và rời: Portal, Directory, Genealogy, Herbarium, Editorial, Game, Collections, giao-dien, du-lieu, Groups/Seasons/RedList — thiếu một sơ đồ gom cụm.

## Sitemap đề xuất (một trang chủ duy nhất)
Điều hướng chính 6 mục: Trang chủ · Khám phá · Phân loại · Bản đồ · Hỏi đáp AI · Sơ đồ Atlas.
| Cụm | Page | Card/View |
|---|---|---|
| Tra cứu | Trang chủ, Khám phá, Hồ sơ loài, Phân loại, Bản đồ | Stat card, card loài giàu meta, view lưới/danh sách, lọc nhóm/sinh cảnh/mùa nhãn Việt, tab hồ sơ, loài liên quan |
| AI & dữ liệu | Nhận diện, Hỏi đáp, Dữ liệu mở | Dropzone + top-N, chat RAG kèm nguồn, bảng dataset |
| Cộng đồng | Đóng góp, Cộng đồng, Học tập, Tin tức | Form quan sát, hàng đợi duyệt, card bài học/tin |
| Tài khoản | Đăng nhập, Hồ sơ, Portal | Form, stat đóng góp, thống kê theo role |
| Gom cụm | Sơ đồ Atlas | Card theo 4 cụm, thay Directory + card trùng ở hai trang chủ |

## Ưu tiên nâng cấp
1. Gộp hai trang chủ thành một; 28 theme thu về cài đặt giao diện.
2. Facet nhãn tiếng Việt, bỏ giới hạn 500 bằng phân trang server, view lưới/danh sách.
3. Chi tiết loài đủ tab + loài liên quan + breadcrumb; sửa nhãn dính chữ.
4. Trang cần đăng nhập ghi rõ khóa trên card, không bày như công khai.
5. Dataset/API, bản đồ tỉnh/mùa, đóng góp/kiểm duyệt theo role.
