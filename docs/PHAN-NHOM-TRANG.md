# Phân nhóm trang Biosphere Wiki ĐBSCL

Toàn bộ 169 file trang HTML được chia vào đúng một nhóm con thuộc 2 siêu nhóm **Người dùng** (16 nhóm con) và **Hệ thống** (11 nhóm con). Nhóm chỉ tổ chức điều hướng; quyền xem vẫn lọc theo RolePages/Zero-Load như cũ, trang không có quyền không xuất hiện trong danh mục của vai trò đó.

Trang `pages/species-360.html` là alias cũ của hồ sơ loài P03, được tính là file trang thứ 169 và xếp vào Hồ sơ loài & phân loại.

## Tóm tắt

### Người dùng — 130 trang

| Nhóm con | Số trang |
|---|---:|
| Xác thực đăng nhập | 9 |
| Đăng ký & xác minh danh tính | 6 |
| Hồ sơ & cài đặt cá nhân | 3 |
| Khám phá & tìm kiếm | 5 |
| Hồ sơ loài & phân loại | 16 |
| Bản đồ & địa lý | 4 |
| Sinh cảnh, mùa vụ & sách đỏ | 7 |
| Thư viện & tài liệu tra cứu | 14 |
| Chat & hỏi đáp AI | 3 |
| Nhận diện & AI thị giác | 3 |
| Dataset & tải dữ liệu | 7 |
| Đóng góp quan sát & thực địa | 11 |
| Cộng đồng & học tập | 19 |
| Sự kiện & thành tựu | 8 |
| Thông báo & bộ sưu tập | 5 |
| Hỗ trợ, pháp lý & liên hệ | 10 |

### Hệ thống — 39 trang

| Nhóm con | Số trang |
|---|---:|
| Dashboard & Portal điều hành | 3 |
| Viện nghiên cứu & đối tác | 3 |
| Thống kê & giám sát user và hệ thống | 3 |
| Siêu dữ liệu, KPI & báo cáo | 3 |
| Audit & nhật ký | 3 |
| Kiểm duyệt nội dung | 6 |
| Chất lượng dữ liệu | 3 |
| API & tích hợp | 4 |
| Model & AI vận hành | 4 |
| Khai phá & kỹ thuật dữ liệu | 3 |
| Phân quyền RBAC/ABAC & cấu hình | 4 |

**Tổng: 169 trang.**

## Người dùng

### Xác thực đăng nhập (9 trang)

| Mã | Trang | Route |
|---|---|---|
| P19 | Đăng nhập tài khoản | `pages/login.html` |
| P20 | Đăng nhập Email OTP | `pages/login-email-otp.html` |
| P21 | Đăng nhập Số điện thoại OTP | `pages/login-phone-otp.html` |
| P25 | Quên mật khẩu | `pages/forgot-password.html` |
| P26 | Khôi phục mật khẩu Email OTP | `pages/forgot-email-otp.html` |
| P27 | Khôi phục mật khẩu SĐT OTP | `pages/forgot-phone-otp.html` |
| P44 | Đã gửi liên kết khôi phục | `pages/forgot-sent.html` |
| P48 | Xác minh mã OTP | `pages/verify-otp.html` |
| P74 | Ủy quyền One-Login SSO (OIDC) | `pages/sso-authorize.html` |

### Đăng ký & xác minh danh tính (6 trang)

| Mã | Trang | Route |
|---|---|---|
| P22 | Đăng ký thành viên | `pages/register.html` |
| P23 | Đăng ký qua Email OTP | `pages/register-email-otp.html` |
| P24 | Đăng ký qua SĐT OTP | `pages/register-phone-otp.html` |
| P45 | Xác minh danh tính · Bước 1 | `pages/verify-identity.html` |
| P46 | Xác minh danh tính · Bước 2 | `pages/verify-identity-step2.html` |
| P47 | Xác minh danh tính · Bước 3 | `pages/verify-identity-step3.html` |

### Hồ sơ & cài đặt cá nhân (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P37 | Hồ sơ thành viên & Đóng góp | `pages/profile.html` |
| P75 | Quản lý phiên & Bảo mật 2FA | `pages/sessions-security.html` |
| P77 | Cài đặt tài khoản & Riêng tư | `pages/account-settings.html` |

### Khám phá & tìm kiếm (5 trang)

| Mã | Trang | Route |
|---|---|---|
| P01 | Trang chủ | `index.html` |
| P02 | Danh mục loài | `pages/explore.html` |
| P13 | Sơ đồ Atlas hệ thống | `pages/atlas.html` |
| P96 | Khám phá theo nhu cầu | `pages/discover.html` |
| P97 | Tìm kiếm nâng cao | `pages/advanced-search.html` |

### Hồ sơ loài & phân loại (16 trang)

| Mã | Trang | Route |
|---|---|---|
| P03 | Hồ sơ | `pages/species.html` |
| P05 | So sánh loài song song | `pages/compare.html` |
| P06 | Cây phân loại học | `pages/taxonomy.html` |
| P98 | Hồ sơ cây trồng | `pages/plant-detail.html` |
| P100 | Hồ sơ bệnh trên cây | `pages/disease-detail.html` |
| P102 | So sánh bệnh trên cây | `pages/disease-compare.html` |
| P125 | Chỉ mục tên đồng nghĩa | `pages/synonyms.html` |
| P81 | Bệnh lý & biện pháp phòng trừ | `pages/diseases.html` |
| P82 | Cây trồng & thực vật | `pages/plants.html` |
| P83 | Mạng liên kết sinh thái | `pages/ecology-web.html` |
| P49 | Cây phát sinh loài (Genealogy) | `pages/genealogy.html` |
| P51 | Sinh thái & Tương tác loài | `pages/species-ecology.html` |
| P52 | Vòng đời & Giai đoạn sống | `pages/species-lifestage.html` |
| P138 | Danh lục Thiên địch ruộng lúa | `pages/natural-enemies.html` |
| P140 | Khóa lưỡng phân Tương tác | `pages/dichotomous-key.html` |
| P04 (alias P03) | Hồ sơ loài 360° | `pages/species-360.html` |

### Bản đồ & địa lý (4 trang)

| Mã | Trang | Route |
|---|---|---|
| P07 | Bản đồ ĐBSCL 2026 | `pages/map.html` |
| P122 | Khu bảo tồn & vườn quốc gia | `pages/protected-areas.html` |
| P139 | Xâm nhập mặn, pH & Biến đổi khí hậu | `pages/salinity-climate.html` |
| P141 | Atlas loài ĐBSCL 2026 | `pages/province-atlas.html` |

### Sinh cảnh, mùa vụ & sách đỏ (7 trang)

| Mã | Trang | Route |
|---|---|---|
| P08 | Mùa vụ & Lịch sinh học | `pages/season.html` |
| P09 | Sinh cảnh đặc trưng ĐBSCL | `pages/habitat.html` |
| P10 | Sách Đỏ & Bảo tồn IUCN | `pages/redlist.html` |
| P120 | Loài xâm lấn cần theo dõi | `pages/invasive.html` |
| P121 | Côn trùng thụ phấn & vườn thân thiện | `pages/pollinators.html` |
| P137 | Lịch mùa vụ 3 vụ lúa ĐBSCL | `pages/rice-calendar.html` |
| P142 | Radar Cảnh báo Dịch hại & Gió mùa | `pages/pest-outbreak-radar.html` |

### Thư viện & tài liệu tra cứu (14 trang)

| Mã | Trang | Route |
|---|---|---|
| P11 | Thư viện Tiêu bản Herbarium | `pages/herbarium.html` |
| P12 | Tài liệu & Khóa nhận dạng | `pages/references.html` |
| P123 | Mã vạch DNA nhận diện loài | `pages/dna-barcode.html` |
| P124 | Thư viện âm thanh đồng ruộng | `pages/sound-library.html` |
| P127 | Xác minh mẫu vật bằng mã | `pages/specimen-qr.html` |
| P84 | Thư viện ảnh mẫu vật | `pages/media-library.html` |
| P85 | Phòng thống kê sinh học | `pages/stats-lab.html` |
| P50 | Đồ thị tri thức sinh học | `pages/knowledge-graph.html` |
| P54 | Nhật ký quan sát thực địa (SD-2) | `pages/observations.html` |
| P55 | Chi tiết quan sát & Lưới 5×5 km | `pages/observation-detail.html` |
| P56 | Thư viện Media sinh học (SD-4) | `pages/media-gallery.html` |
| P58 | Chi tiết Tiêu bản Herbarium | `pages/herbarium-detail.html` |
| P73 | Thư viện văn bản & Quy chuẩn DOI | `pages/documents.html` |
| P144 | Chỉ số Đa dạng Sinh học (Shannon/Simpson) | `pages/biodiversity-metrics.html` |

### Chat & hỏi đáp AI (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P14 | Hỏi đáp AI có nguồn | `pages/ask.html` |
| P70 | Chatbot hỏi đáp RAG có nguồn | `pages/chatbot-rag.html` |
| P136 | Cố vấn Phòng trừ Tổng hợp IPM | `pages/ipm-advisor.html` |

### Nhận diện & AI thị giác (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P15 | Nhận diện ảnh AI | `pages/identify.html` |
| P66 | Mini-game nhận diện loài | `pages/game.html` |
| P143 | Kính hiển vi & Thước đo Tiêu bản | `pages/specimen-scanner.html` |

### Dataset & tải dữ liệu (7 trang)

| Mã | Trang | Route |
|---|---|---|
| P16 | Bộ dữ liệu Darwin Core | `pages/data.html` |
| P18 | Cổng API & Tài liệu SDK | `pages/api-portal.html` |
| P114 | Nhập dữ liệu | `pages/import-data.html` |
| P115 | Lịch sử nhập liệu | `pages/import-history.html` |
| P116 | Chi tiết bộ dữ liệu | `pages/dataset-detail.html` |
| P57 | Trình tạo Dataset Darwin Core | `pages/dataset-builder.html` |
| P165 | Tải dataset theo loài | `pages/dataset-download.html` |

### Đóng góp quan sát & thực địa (11 trang)

| Mã | Trang | Route |
|---|---|---|
| P34 | Gửi quan sát thực địa | `pages/contribute.html` |
| P35 | Đề xuất chỉnh sửa hồ sơ loài | `pages/species-edit.html` |
| P31 | Mạng lưới trạm & Cảm biến | `pages/stations.html` |
| P99 | Biên tập cây trồng | `pages/plant-edit.html` |
| P101 | Biên tập hồ sơ bệnh | `pages/disease-edit.html` |
| P104 | Chuyến khảo sát | `pages/field-trips.html` |
| P105 | Kế hoạch khảo sát | `pages/trip-planner.html` |
| P106 | Danh sách chuẩn bị | `pages/field-checklist.html` |
| P93 | Thêm & sửa nút phân loại | `pages/taxon-edit.html` |
| P65 | Sổ tay thực địa Offline | `pages/field-notebook.html` |
| P146 | Đoàn Khảo sát Thực địa ĐBSCL | `pages/field-expeditions.html` |

### Cộng đồng & học tập (19 trang)

| Mã | Trang | Route |
|---|---|---|
| P28 | Cộng đồng & Mạng trạm vùng | `pages/community.html` |
| P30 | Học tập, Quiz & Thuật ngữ | `pages/learn.html` |
| P32 | Tin tức mùa vụ & Dịch hại | `pages/news.html` |
| P103 | Đọc Tạp chí Mekong | `pages/article-detail.html` |
| P107 | Lộ trình học | `pages/learning-paths.html` |
| P108 | Thẻ ghi nhớ | `pages/flashcards.html` |
| P109 | Ôn tập | `pages/practice-review.html` |
| P113 | Hồ sơ chuyên gia | `pages/expert-profile.html` |
| P128 | Tri thức bản địa & tên gọi cộng đồng | `pages/folk-knowledge.html` |
| P129 | Chào thành viên mới — 3 bước đầu | `pages/onboarding.html` |
| P130 | Cảnh báo dịch hại theo mùa vụ | `pages/alerts.html` |
| P86 | Thuật ngữ sinh học | `pages/glossary.html` |
| P67 | Ngân hàng 1000 câu hỏi Quiz | `pages/quiz-1000.html` |
| P147 | Diễn đàn Định danh Đồng thuận | `pages/peer-discussion.html` |
| P148 | Quỹ Tài trợ & Học bổng Sinh quyển | `pages/research-grants.html` |
| P149 | Góc Nhà nông ĐBSCL | `pages/farmer-portal.html` |
| P150 | Giáo án Sinh học STEM ĐBSCL | `pages/school-curriculum.html` |
| P152 | Sàn Trao đổi Tiêu bản Viện/Trường | `pages/specimen-exchange.html` |
| P153 | Mạng lưới Cố vấn Chuyên gia | `pages/mentor-network.html` |

### Sự kiện & thành tựu (8 trang)

| Mã | Trang | Route |
|---|---|---|
| P29 | Sự kiện BioBlitz thực địa | `pages/events.html` |
| P112 | Chi tiết sự kiện | `pages/event-detail.html` |
| P59 | Thành tựu & Bảng xếp hạng | `pages/achievements.html` |
| P60 | Cấp chứng nhận đóng góp | `pages/certificates.html` |
| P61 | Xác minh mã chứng nhận | `pages/certificate-verify.html` |
| P62 | Trang tri ân cộng đồng | `pages/gratitude.html` |
| P145 | Nhiệm vụ Khoa học Công dân | `pages/citizen-missions.html` |
| P151 | Bảng xếp hạng Mùa giải Đóng góp | `pages/leaderboard-seasons.html` |

### Thông báo & bộ sưu tập (5 trang)

| Mã | Trang | Route |
|---|---|---|
| P38 | Trung tâm cảnh báo & Thông báo | `pages/notifications.html` |
| P110 | Chi tiết bộ sưu tập | `pages/collection-detail.html` |
| P111 | Tìm kiếm đã lưu | `pages/saved-searches.html` |
| P63 | Bộ sưu tập & Tìm kiếm đã lưu | `pages/collections.html` |
| P64 | Danh sách theo dõi (Watchlist) | `pages/watchlist.html` |

### Hỗ trợ, pháp lý & liên hệ (10 trang)

| Mã | Trang | Route |
|---|---|---|
| P134 | Chính sách quyền riêng tư | `pages/privacy.html` |
| P135 | Điều khoản sử dụng | `pages/terms.html` |
| P87 | Hướng dẫn sử dụng | `pages/guide.html` |
| P94 | Nhật ký cập nhật | `pages/changelog.html` |
| P95 | Tuyên bố trợ năng | `pages/accessibility.html` |
| S01 | 403 · Không có quyền tải trang | `pages/403.html` |
| S02 | 404 · Không tìm thấy trang | `pages/404.html` |
| S03 | Ngoại tuyến thực địa (PWA) | `pages/offline.html` |
| S04 | 500 · Lỗi hệ thống | `pages/500.html` |
| P80 | Giới thiệu & sơ đồ trang | `pages/about-sitemap.html` |

## Hệ thống

### Dashboard & Portal điều hành (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P41 | Bảng điều khiển Quản trị | `pages/portal.html` |
| P68 | Tòa soạn Tạp chí Mekong | `pages/editorial.html` |
| P164 | Trình diễn Khóa luận & Bảo vệ IN4211 | `pages/thesis-showcase.html` |

### Viện nghiên cứu & đối tác (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P33 | Cổng Viện Nghiên cứu | `pages/institute.html` |
| P69 | Danh bạ chuyên gia & 13 tỉnh | `pages/directory.html` |
| P154 | Báo cáo Tác động Thường niên | `pages/impact-report.html` |

### Thống kê & giám sát user và hệ thống (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P42 | Giám sát AI Quota & Chi phí | `pages/quota-ai.html` |
| P79 | Trạng thái hạ tầng & SLA (.100) | `pages/system-status.html` |
| P162 | Kho Media SeaweedFS & Sao lưu 10 năm | `pages/storage-cdn.html` |

### Siêu dữ liệu, KPI & báo cáo (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P118 | Lịch báo cáo | `pages/scheduled-reports.html` |
| P119 | Chi tiết báo cáo | `pages/report-detail.html` |
| P132 | Chất lượng dữ liệu trong kho | `pages/data-quality.html` |

### Audit & nhật ký (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P43 | Nhật ký kiểm toán Audit Log | `pages/audit-log.html` |
| P117 | Nhật ký API | `pages/api-logs.html` |
| P91 | Lịch sử phiên bản | `pages/version-history.html` |

### Kiểm duyệt nội dung (6 trang)

| Mã | Trang | Route |
|---|---|---|
| P39 | Kiểm duyệt 4 mắt (BR-06) | `pages/review.html` |
| P40 | Xung đột lợi ích & Khiếu nại 24h | `pages/conflict.html` |
| P131 | Duyệt nhiều cấp & hạn xử lý | `pages/multi-approve.html` |
| P88 | Hàng đợi góp ý & báo lỗi | `pages/feedback-queue.html` |
| P89 | Kiểm tra ảnh dataset | `pages/image-review.html` |
| P76 | Trung tâm điều tiết & Khiếu nại | `pages/admin-moderation.html` |

### Chất lượng dữ liệu (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P92 | Đồng bộ GBIF · COL · WFO | `pages/backbone.html` |
| P53 | Đối chiếu Taxonomic Backbone | `pages/taxonomic-backbone.html` |
| P161 | Kiểm kê Chất lượng & Darwin Core | `pages/data-quality-audit.html` |

### API & tích hợp (4 trang)

| Mã | Trang | Route |
|---|---|---|
| P72 | Quản lý khóa Jetson API Key | `pages/jetson-api-keys.html` |
| P159 | Đường ống ETL Dữ liệu Mở | `pages/etl-pipeline.html` |
| P160 | Sandbox Thử nghiệm API E1–E10 | `pages/api-sandbox.html` |
| P163 | Webhook & Tích hợp GBIF / Zalo / Telegram | `pages/webhooks-integrations.html` |

### Model & AI vận hành (4 trang)

| Mã | Trang | Route |
|---|---|---|
| P126 | Phiên bản mô hình & ánh xạ nhãn | `pages/model-versions.html` |
| P71 | Bảng điều khiển Jetson Edge E1–E10 | `pages/jetson-edge.html` |
| P157 | Benchmark YOLOv12-Insect20 (EXP-002/003) | `pages/ai-benchmark.html` |
| P158 | Kiểm thử An toàn & Đánh giá RAG | `pages/rag-eval-security.html` |

### Khai phá & kỹ thuật dữ liệu (3 trang)

| Mã | Trang | Route |
|---|---|---|
| P17 | Khai phá dữ liệu sinh học | `pages/mining.html` |
| P155 | Khám phá 48 Bảng PostgreSQL 16 | `pages/schema-explorer.html` |
| P156 | Phòng Thử nghiệm Luật BR-01..BR-30 | `pages/br-compliance-lab.html` |

### Phân quyền RBAC/ABAC & cấu hình (4 trang)

| Mã | Trang | Route |
|---|---|---|
| P36 | Ma trận phân quyền RBAC + ABAC | `pages/rbac-matrix.html` |
| P133 | Sao lưu & khôi phục | `pages/backup.html` |
| P90 | Quản trị người dùng | `pages/admin-users.html` |
| P78 | Themes & Accessibility Studio | `pages/themes-studio.html` |

## Quyết định với trang lưỡng tính

- Cổng API & Tài liệu SDK (P18) xếp Dataset & tải dữ liệu vì hướng nhà phát triển/người dùng dữ liệu; sandbox, webhook, nhật ký API và khóa Jetson thuộc Hệ thống.
- Hỏi đáp/chatbot/cố vấn IPM thuộc Chat & hỏi đáp AI; nhận diện ảnh, kính hiển vi đo tiêu bản và mini-game nhận diện thuộc Nhận diện & AI thị giác; benchmark/model/ETL thuộc Hệ thống.
- Góc nhà nông (P149) là portal công khai cho cộng đồng nên thuộc Cộng đồng & học tập; portal quản trị, tòa soạn và trình diễn khóa luận thuộc Dashboard & Portal điều hành.
- Danh bạ chuyên gia (P69) và báo cáo tác động (P154) xếp Viện nghiên cứu & đối tác vì là mặt điều hành/đối ngoại của viện.
- Trang lỗi 403/404/500 và ngoại tuyến là trải nghiệm người dùng cuối nên thuộc Hỗ trợ, pháp lý & liên hệ.
- Lịch sử phiên bản (P91) thuộc Audit & nhật ký phía hệ thống; nhật ký cập nhật công khai (P94) thuộc Hỗ trợ, pháp lý & liên hệ.
