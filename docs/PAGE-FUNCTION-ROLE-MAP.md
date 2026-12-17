# Đặc tả Page – Chức năng – Phân quyền RBAC/ABAC · Biosphere Wiki ĐBSCL (168 Trang)

> Nguồn chân lý cấu hình runtime: `js/roles.js` + `js/manifest.js` + `js/rbac-shell.js`.
> Chuẩn giao diện: Palette 9 màu (`#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`) và 5 UI Skills (`taste-skill`, `emil-design-eng`, `impeccable`, `web-design-guidelines`, `ui-skills`).

## 1. Năm vai trò chuẩn & Phạm vi ABAC

| Vai trò (`id`) | Cấp (`level`) | Phạm vi truy cập mặc định (`RolePages`) | Quy định ABAC & Bảo vệ tọa độ |
|---|---:|---|---|
| `guest` | 0 | 132/168 trang công khai & `publicAuth` | Chỉ xem dữ liệu `ĐãDuyệt` (BR-02); làm mờ tọa độ 5×5 km với loài IUCN VU/EN/CR |
| `member` | 1 | 145/168 trang (mở Đóng góp, Chứng nhận, Sổ tay, RAG, Cài đặt/Phiên) | Gửi quan sát nháp, xuất DwC-A cơ bản, chưa duyệt bài người khác |
| `expert` | 2 | 155/168 trang (mở Kiểm duyệt 4 mắt BR-06, COI, Backbone C17) | Xem WGS84 chính xác trong vùng/nhóm loài ABAC được giao; chống tự duyệt |
| `admin` | 3 | 167/168 trang (mở Portal, AI Quota, Audit Log, API Keys, Điều tiết) | Quản trị vận hành toàn ĐBSCL; chỉ `P36` (Ma trận RBAC) khóa mặc định |
| `director` | 4 | **168/168 trang** (Toàn quyền) | Bật/tắt trực tiếp `RolePages` & `PageFunctions` theo thời gian thực |

---

## 2. Danh mục 168 trang

Danh sách dưới đây lấy từ cấu hình mặc định. Khi thử đổi quyền trong trình duyệt, hãy xem sơ đồ trang để biết quyền hiện tại.

### Tra cứu · 50 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P01` | `index.html` | Trang chủ | `guest` |
| `P02` | `pages/explore.html` | Danh mục loài | `guest` |
| `P03` | `pages/species.html` | Hồ sơ loài | `guest` |
| `P04` | `pages/species-360.html` | Hồ sơ 360 sinh học | `guest` |
| `P05` | `pages/compare.html` | So sánh loài song song | `guest` |
| `P06` | `pages/taxonomy.html` | Cây phân loại học | `guest` |
| `P07` | `pages/map.html` | Bản đồ Atlas 13 tỉnh | `guest` |
| `P08` | `pages/season.html` | Mùa vụ & Lịch sinh học | `guest` |
| `P09` | `pages/habitat.html` | Sinh cảnh đặc trưng ĐBSCL | `guest` |
| `P10` | `pages/redlist.html` | Sách Đỏ & Bảo tồn IUCN | `guest` |
| `P11` | `pages/herbarium.html` | Thư viện Tiêu bản Herbarium | `guest` |
| `P12` | `pages/references.html` | Tài liệu & Khóa nhận dạng | `guest` |
| `P13` | `pages/atlas.html` | Sơ đồ Atlas hệ thống | `guest` |
| `P49` | `pages/genealogy.html` | Cây phát sinh loài (Genealogy) | `guest` |
| `P50` | `pages/knowledge-graph.html` | Đồ thị tri thức sinh học | `guest` |
| `P51` | `pages/species-ecology.html` | Sinh thái & Tương tác loài | `guest` |
| `P52` | `pages/species-lifestage.html` | Vòng đời & Giai đoạn sống | `guest` |
| `P54` | `pages/observations.html` | Nhật ký quan sát thực địa (SD-2) | `guest` |
| `P55` | `pages/observation-detail.html` | Chi tiết quan sát & Lưới 5×5 km | `guest` |
| `P56` | `pages/media-gallery.html` | Thư viện Media sinh học (SD-4) | `guest` |
| `P58` | `pages/herbarium-detail.html` | Chi tiết Tiêu bản Herbarium | `guest` |
| `P80` | `pages/about-sitemap.html` | Giới thiệu & sơ đồ trang | `guest` |
| `P81` | `pages/diseases.html` | Bệnh lý & biện pháp phòng trừ | `guest` |
| `P82` | `pages/plants.html` | Cây trồng & thực vật | `guest` |
| `P83` | `pages/ecology-web.html` | Mạng liên kết sinh thái | `guest` |
| `P84` | `pages/media-library.html` | Thư viện ảnh mẫu vật | `guest` |
| `P85` | `pages/stats-lab.html` | Phòng thống kê sinh học | `guest` |
| `P91` | `pages/version-history.html` | Lịch sử phiên bản | `member` |
| `P96` | `pages/discover.html` | Khám phá theo nhu cầu | `guest` |
| `P97` | `pages/advanced-search.html` | Tìm kiếm nâng cao | `guest` |
| `P98` | `pages/plant-detail.html` | Hồ sơ cây trồng | `guest` |
| `P100` | `pages/disease-detail.html` | Hồ sơ bệnh trên cây | `guest` |
| `P102` | `pages/disease-compare.html` | So sánh bệnh trên cây | `guest` |
| `P111` | `pages/saved-searches.html` | Tìm kiếm đã lưu | `guest` |
| `P120` | `pages/invasive.html` | Loài xâm lấn cần theo dõi | `guest` |
| `P121` | `pages/pollinators.html` | Côn trùng thụ phấn & vườn thân thiện | `guest` |
| `P122` | `pages/protected-areas.html` | Khu bảo tồn & vườn quốc gia | `guest` |
| `P123` | `pages/dna-barcode.html` | Mã vạch DNA nhận diện loài | `guest` |
| `P124` | `pages/sound-library.html` | Thư viện âm thanh đồng ruộng | `guest` |
| `P125` | `pages/synonyms.html` | Chỉ mục tên đồng nghĩa | `guest` |
| `P127` | `pages/specimen-qr.html` | Xác minh mẫu vật bằng mã | `guest` |
| `P136` | `pages/ipm-advisor.html` | Cố vấn Phòng trừ Tổng hợp IPM | `guest` |
| `P137` | `pages/rice-calendar.html` | Lịch mùa vụ 3 vụ lúa ĐBSCL | `guest` |
| `P138` | `pages/natural-enemies.html` | Danh lục Thiên địch ruộng lúa | `guest` |
| `P139` | `pages/salinity-climate.html` | Xâm nhập mặn, pH & Biến đổi khí hậu | `guest` |
| `P140` | `pages/dichotomous-key.html` | Khóa lưỡng phân Tương tác | `guest` |
| `P141` | `pages/province-atlas.html` | Bản đồ Vector 13 tỉnh ĐBSCL | `guest` |
| `P142` | `pages/pest-outbreak-radar.html` | Radar Cảnh báo Dịch hại & Gió mùa | `guest` |
| `P143` | `pages/specimen-scanner.html` | Kính hiển vi & Thước đo Tiêu bản | `guest` |
| `P144` | `pages/biodiversity-metrics.html` | Chỉ số Đa dạng Sinh học (Shannon/Simpson) | `guest` |

### AI & Dữ liệu · 20 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P14` | `pages/ask.html` | Hỏi đáp AI có nguồn | `guest` |
| `P15` | `pages/identify.html` | Nhận diện ảnh AI | `guest` |
| `P16` | `pages/data.html` | Bộ dữ liệu Darwin Core | `guest` |
| `P17` | `pages/mining.html` | Khai phá dữ liệu sinh học | `guest` |
| `P18` | `pages/api-portal.html` | Cổng API & Tài liệu SDK | `guest` |
| `P57` | `pages/dataset-builder.html` | Trình tạo Dataset Darwin Core | `guest` |
| `P70` | `pages/chatbot-rag.html` | Chatbot hỏi đáp RAG có nguồn | `member` |
| `P71` | `pages/jetson-edge.html` | Bảng điều khiển Jetson Edge E1–E10 | `guest` |
| `P73` | `pages/documents.html` | Thư viện văn bản & Quy chuẩn DOI | `guest` |
| `P114` | `pages/import-data.html` | Nhập dữ liệu | `expert` |
| `P115` | `pages/import-history.html` | Lịch sử nhập liệu | `expert` |
| `P116` | `pages/dataset-detail.html` | Chi tiết bộ dữ liệu | `guest` |
| `P126` | `pages/model-versions.html` | Phiên bản mô hình & ánh xạ nhãn | `expert` |
| `P155` | `pages/schema-explorer.html` | Khám phá 48 Bảng PostgreSQL 16 | `guest` |
| `P156` | `pages/br-compliance-lab.html` | Phòng Thử nghiệm Luật BR-01..BR-30 | `guest` |
| `P157` | `pages/ai-benchmark.html` | Benchmark YOLOv12-Insect20 (EXP-002/003) | `guest` |
| `P158` | `pages/rag-eval-security.html` | Kiểm thử An toàn & Đánh giá RAG | `guest` |
| `P159` | `pages/etl-pipeline.html` | Đường ống ETL Dữ liệu Mở | `guest` |
| `P160` | `pages/api-sandbox.html` | Sandbox Thử nghiệm API E1–E10 | `guest` |
| `P164` | `pages/thesis-showcase.html` | Trình diễn Khóa luận & Bảo vệ IN4211 | `guest` |

### Đóng góp · 11 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P34` | `pages/contribute.html` | Gửi quan sát thực địa | `member` |
| `P35` | `pages/species-edit.html` | Đề xuất chỉnh sửa hồ sơ loài | `member` |
| `P37` | `pages/profile.html` | Hồ sơ thành viên & Đóng góp | `member` |
| `P38` | `pages/notifications.html` | Trung tâm cảnh báo & Thông báo | `member` |
| `P60` | `pages/certificates.html` | Cấp chứng nhận đóng góp | `member` |
| `P65` | `pages/field-notebook.html` | Sổ tay thực địa Offline | `member` |
| `P75` | `pages/sessions-security.html` | Quản lý phiên & Bảo mật 2FA | `member` |
| `P77` | `pages/account-settings.html` | Cài đặt tài khoản & Riêng tư | `member` |
| `P93` | `pages/taxon-edit.html` | Thêm & sửa nút phân loại | `member` |
| `P99` | `pages/plant-edit.html` | Biên tập cây trồng | `member` |
| `P101` | `pages/disease-edit.html` | Biên tập hồ sơ bệnh | `member` |

### Kiểm duyệt · 6 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P39` | `pages/review.html` | Kiểm duyệt 4 mắt (BR-06) | `expert` |
| `P40` | `pages/conflict.html` | Xung đột lợi ích & Khiếu nại 24h | `expert` |
| `P53` | `pages/taxonomic-backbone.html` | Đối chiếu Taxonomic Backbone | `guest` |
| `P88` | `pages/feedback-queue.html` | Hàng đợi góp ý & báo lỗi | `expert` |
| `P89` | `pages/image-review.html` | Kiểm tra ảnh dataset | `expert` |
| `P131` | `pages/multi-approve.html` | Duyệt nhiều cấp & hạn xử lý | `expert` |

### Cộng đồng · 43 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P28` | `pages/community.html` | Cộng đồng & Mạng trạm vùng | `guest` |
| `P29` | `pages/events.html` | Sự kiện BioBlitz thực địa | `guest` |
| `P30` | `pages/learn.html` | Học tập, Quiz & Thuật ngữ | `guest` |
| `P31` | `pages/stations.html` | Mạng lưới trạm & Cảm biến | `guest` |
| `P32` | `pages/news.html` | Tin tức mùa vụ & Dịch hại | `guest` |
| `P59` | `pages/achievements.html` | Thành tựu & Bảng xếp hạng | `guest` |
| `P61` | `pages/certificate-verify.html` | Xác minh mã chứng nhận | `guest` |
| `P62` | `pages/gratitude.html` | Trang tri ân cộng đồng | `guest` |
| `P63` | `pages/collections.html` | Bộ sưu tập & Tìm kiếm đã lưu | `guest` |
| `P64` | `pages/watchlist.html` | Danh sách theo dõi (Watchlist) | `guest` |
| `P66` | `pages/game.html` | Mini-game nhận diện loài | `guest` |
| `P67` | `pages/quiz-1000.html` | Ngân hàng 1000 câu hỏi Quiz | `guest` |
| `P68` | `pages/editorial.html` | Tòa soạn Tạp chí Mekong | `guest` |
| `P69` | `pages/directory.html` | Danh bạ chuyên gia & 13 tỉnh | `guest` |
| `P86` | `pages/glossary.html` | Thuật ngữ sinh học | `guest` |
| `P87` | `pages/guide.html` | Hướng dẫn sử dụng | `guest` |
| `P94` | `pages/changelog.html` | Nhật ký cập nhật | `guest` |
| `P95` | `pages/accessibility.html` | Tuyên bố trợ năng | `guest` |
| `P103` | `pages/article-detail.html` | Đọc Tạp chí Mekong | `guest` |
| `P104` | `pages/field-trips.html` | Chuyến khảo sát | `guest` |
| `P105` | `pages/trip-planner.html` | Kế hoạch khảo sát | `guest` |
| `P106` | `pages/field-checklist.html` | Danh sách chuẩn bị | `guest` |
| `P107` | `pages/learning-paths.html` | Lộ trình học | `guest` |
| `P108` | `pages/flashcards.html` | Thẻ ghi nhớ | `guest` |
| `P109` | `pages/practice-review.html` | Ôn tập | `guest` |
| `P110` | `pages/collection-detail.html` | Chi tiết bộ sưu tập | `guest` |
| `P112` | `pages/event-detail.html` | Chi tiết sự kiện | `guest` |
| `P113` | `pages/expert-profile.html` | Hồ sơ chuyên gia | `guest` |
| `P128` | `pages/folk-knowledge.html` | Tri thức bản địa & tên gọi cộng đồng | `guest` |
| `P129` | `pages/onboarding.html` | Chào thành viên mới — 3 bước đầu | `guest` |
| `P130` | `pages/alerts.html` | Cảnh báo dịch hại theo mùa vụ | `guest` |
| `P134` | `pages/privacy.html` | Chính sách quyền riêng tư | `guest` |
| `P135` | `pages/terms.html` | Điều khoản sử dụng | `guest` |
| `P145` | `pages/citizen-missions.html` | Nhiệm vụ Khoa học Công dân | `guest` |
| `P146` | `pages/field-expeditions.html` | Đoàn Khảo sát Thực địa ĐBSCL | `guest` |
| `P147` | `pages/peer-discussion.html` | Diễn đàn Định danh Đồng thuận | `guest` |
| `P148` | `pages/research-grants.html` | Quỹ Tài trợ & Học bổng Sinh quyển | `guest` |
| `P149` | `pages/farmer-portal.html` | Góc Nhà nông ĐBSCL | `guest` |
| `P150` | `pages/school-curriculum.html` | Giáo án Sinh học STEM ĐBSCL | `guest` |
| `P151` | `pages/leaderboard-seasons.html` | Bảng xếp hạng Mùa giải Đóng góp | `guest` |
| `P152` | `pages/specimen-exchange.html` | Sàn Trao đổi Tiêu bản Viện/Trường | `guest` |
| `P153` | `pages/mentor-network.html` | Mạng lưới Cố vấn Chuyên gia | `guest` |
| `P154` | `pages/impact-report.html` | Báo cáo Tác động Thường niên | `guest` |

### Viện & Quản trị · 19 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P33` | `pages/institute.html` | Cổng Viện Nghiên cứu | `guest` |
| `P41` | `pages/portal.html` | Bảng điều khiển Quản trị | `admin` |
| `P42` | `pages/quota-ai.html` | Giám sát AI Quota & Chi phí | `admin` |
| `P43` | `pages/audit-log.html` | Nhật ký kiểm toán Audit Log | `admin` |
| `P36` | `pages/rbac-matrix.html` | Ma trận phân quyền RBAC + ABAC | `director` |
| `P72` | `pages/jetson-api-keys.html` | Quản lý khóa Jetson API Key | `admin` |
| `P76` | `pages/admin-moderation.html` | Trung tâm điều tiết & Khiếu nại | `admin` |
| `P78` | `pages/themes-studio.html` | Themes & Accessibility Studio | `guest` |
| `P79` | `pages/system-status.html` | Trạng thái hạ tầng & SLA (.100) | `guest` |
| `P90` | `pages/admin-users.html` | Quản trị người dùng | `admin` |
| `P92` | `pages/backbone.html` | Đồng bộ GBIF · COL · WFO | `expert` |
| `P117` | `pages/api-logs.html` | Nhật ký API | `admin` |
| `P118` | `pages/scheduled-reports.html` | Lịch báo cáo | `admin` |
| `P119` | `pages/report-detail.html` | Chi tiết báo cáo | `admin` |
| `P132` | `pages/data-quality.html` | Chất lượng dữ liệu trong kho | `expert` |
| `P133` | `pages/backup.html` | Sao lưu & khôi phục | `admin` |
| `P161` | `pages/data-quality-audit.html` | Kiểm kê Chất lượng & Darwin Core | `guest` |
| `P162` | `pages/storage-cdn.html` | Kho Media SeaweedFS & Sao lưu 10 năm | `admin` |
| `P163` | `pages/webhooks-integrations.html` | Webhook & Tích hợp GBIF / Zalo / Telegram | `admin` |

### Xác thực và trạng thái hệ thống · 19 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P19` | `pages/login.html` | Đăng nhập tài khoản | `guest` |
| `P20` | `pages/login-email-otp.html` | Đăng nhập Email OTP | `guest` |
| `P21` | `pages/login-phone-otp.html` | Đăng nhập Số điện thoại OTP | `guest` |
| `P22` | `pages/register.html` | Đăng ký thành viên | `guest` |
| `P23` | `pages/register-email-otp.html` | Đăng ký qua Email OTP | `guest` |
| `P24` | `pages/register-phone-otp.html` | Đăng ký qua SĐT OTP | `guest` |
| `P25` | `pages/forgot-password.html` | Quên mật khẩu | `guest` |
| `P26` | `pages/forgot-email-otp.html` | Khôi phục mật khẩu Email OTP | `guest` |
| `P27` | `pages/forgot-phone-otp.html` | Khôi phục mật khẩu SĐT OTP | `guest` |
| `P44` | `pages/forgot-sent.html` | Đã gửi liên kết khôi phục | `guest` |
| `P45` | `pages/verify-identity.html` | Xác minh danh tính · Bước 1 | `guest` |
| `P46` | `pages/verify-identity-step2.html` | Xác minh danh tính · Bước 2 | `guest` |
| `P47` | `pages/verify-identity-step3.html` | Xác minh danh tính · Bước 3 | `guest` |
| `P48` | `pages/verify-otp.html` | Xác minh mã OTP | `guest` |
| `S01` | `pages/403.html` | 403 · Không có quyền tải trang | `guest` |
| `S02` | `pages/404.html` | 404 · Không tìm thấy trang | `guest` |
| `S03` | `pages/offline.html` | Ngoại tuyến thực địa (PWA) | `guest` |
| `P74` | `pages/sso-authorize.html` | Ủy quyền One-Login SSO (OIDC) | `guest` |
| `S04` | `pages/500.html` | 500 · Lỗi hệ thống | `guest` |

## 3. Quyền chức năng chi tiết (`PageFunctions` — 17 mã)
- **Nhóm tra cứu & dữ liệu**: `F_VIEW_EXACT_GPS` (`expert+`), `F_EXPORT_DWC` (`member+`).
- **Nhóm đóng góp & cộng đồng**: `F_SUBMIT_OBSERVATION` (`member+`), `F_EDIT_SPECIES` (`member+`), `F_UPLOAD_MEDIA` (`member+`), `F_ISSUE_CERTIFICATE` (`member+`), `F_SYNC_NOTEBOOK` (`member+`).
- **Nhóm kiểm duyệt khoa học**: `F_APPROVE_4EYES` (`expert+`), `F_RESOLVE_CONFLICT` (`expert+`), `F_RECORD_BACKBONE` (`expert+`).
- **Nhóm quản trị & hạ tầng**: `F_MANAGE_QUOTA` (`admin+`), `F_EXPORT_AUDIT` (`admin+`), `F_ROTATE_JETSON_KEY` (`admin+`), `F_MODERATE_BAN` (`admin+`), `F_MANAGE_INFRA` (`admin+`), `F_TOGGLE_RBAC` (`director`), `F_GRANT_ROLE` (`director`).

---

## 4. Lõi State liên trang (`js/wiki-store.js`) & Luồng E2E (Đợt 3)

| Luồng liên trang | Trang nguồn → Trang đích | Quy tắc thực thi |
|---|---|---|
| **Nộp & Duyệt 4 mắt** | `P34 contribute.html` → `P39 review.html` → `P54 observations.html`, `P59 achievements.html`, `P43 audit-log.html` | **BR-02** (ẩn nháp với `guest`), **BR-06** (khóa tự duyệt cùng `userId` / trùng vòng 1–2), cộng `+10đ` idempotent vào `pointLedger`, tự ghi `AuditLog` & `Notification` |
| **Che tọa độ IUCN** | `P54 observations.html`, `P55 observation-detail.html`, `P159 etl-pipeline.html` | Tự động làm mờ tọa độ thành lưới **5×5 km** đối với loài `VU`/`EN`/`CR` khi vai trò là `guest` hoặc `member` (`F_VIEW_EXACT_GPS` yêu cầu `expert+`) |
| **Watchlist & Sổ tay** | `P02 explore.html` → `P64 watchlist.html`; `P03 species.html` → `P65 field-notebook.html` | Đồng bộ tức thì qua `localStorage['wiki_dbscl_store_v3']` và phát `wiki:storechange` |
| **Bảo mật & API** | `P72 jetson-api-keys.html`, `P75 sessions-security.html`, `P76 admin-moderation.html`, `P77 account-settings.html` → `P43 audit-log.html` | Tạo/xoay/thu hồi API key E1–E10, thu hồi phiên, ban/gỡ ban, bật/tắt `AchievementsPublic`; mọi thao tác đều ghi vào `AuditLog` |
| **Đợt 3 mở rộng (`P136..P164`)** | `P136..P144` (Khoa học: IPM, Mặn 13×12, Khóa lưỡng phân, Atlas 13 tỉnh, Radar, Máy quét, Shannon/Simpson) · `P145..P154` (Cộng đồng & Nhà nông) · `P155..P164` (48 bảng PG16, 30 BR Lab, YOLOv12 Benchmark, RAG Eval, ETL, API Sandbox, Bảo vệ IN4211) | Toàn bộ 168/168 trang dùng `window.WIKI_ICONS` SVG (zero emoji thô), khớp 100% `js/manifest.js` (0 trang mồ côi) |
