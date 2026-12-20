# Đặc tả Page – Chức năng – Phân quyền RBAC/ABAC · Biosphere Wiki ĐBSCL (134 Trang)

> Nguồn chân lý cấu hình runtime: `js/roles.js` + `js/manifest.js` + `js/scale-engine.js` + `js/rbac-shell.js`.
> Chuẩn hệ thống: **114 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 169 tệp HTML** · **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)** · **41 vai trò (`29 USER / 12 SYSTEM`)** · **17 `PageFunctions`**.
> Chuẩn giao diện: Palette 9 màu (`#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`) và 5 UI Skills (`taste-skill`, `emil-design-eng`, `impeccable`, `web-design-guidelines`, `ui-skills`).

## 1. Năm vai trò chuẩn & Phạm vi ABAC

| Vai trò (`id`) | Cấp (`level`) | Phạm vi truy cập mặc định (`RolePages`) | Quy định ABAC & Bảo vệ tọa độ |
|---|---:|---|---|
| `guest` | 0 | **88/134** trang công khai (26 trang bị khóa mặc định) | Chỉ xem dữ liệu `"Đã duyệt"` (mã nội bộ `DaDuyet`, **BR-02**); làm mờ tọa độ lưới `5×5 km` (`0.045°`) với loài IUCN `VU/EN/CR` |
| `member` | 1 | **97/134** trang (mở Đóng góp, Chứng nhận, Sổ tay, Cài đặt/Phiên; 17 bị khóa) | Gửi quan sát nháp, xuất DwC-A cơ bản, chưa duyệt bài người khác |
| `expert` | 2 | **103/134** trang (mở Kiểm duyệt 4 mắt BR-06, COI, Backbone C17; 11 bị khóa) | Xem WGS84 chính xác trong vùng/nhóm loài ABAC được giao; chống tự duyệt & trùng vòng 1–2 |
| `admin` | 3 | **132/134** trang (mở Portal, AI Quota, Audit Log, API Keys, Điều tiết) | Quản trị vận hành toàn ĐBSCL; chỉ `P36` (Ma trận RBAC) khóa mặc định |
| `director` | 4 | **134/134** trang (Toàn quyền) | Bật/tắt trực tiếp `RolePages` & `PageFunctions` theo thời gian thực; vẫn tuân thủ chặn tự duyệt **BR-06** |

---

## 1b. Hệ 41 Vai trò chuẩn hóa 2 nhánh (`USER`: 29 · `SYSTEM`: 12)

- **Nhóm role `USER` (29 vai trò con người · 6 phân nhóm):** Tuân thủ kiểm duyệt 4 mắt độc lập (BR-06) & khai báo xung đột lợi ích (COI).
- **Nhóm role `SYSTEM` (12 vai trò máy/hệ thống · 3 phân nhóm):** Service Principal tự động hóa & AI; **cấm tự duyệt khoa học (BR-06)**.

### Nhóm role USER — Mọi role là con người (29 vai trò)

| Phân nhóm | Mã Persona (`id`) | Vai trò | Bậc nền (`baseTier`) | Phạm vi / Mô tả |
|---|---|---|---|---|
| Người dùng công cộng | `guest` | **Khách** | `guest` | Tra cứu công khai, bản đồ tự làm mờ 5×5 km với loài nhạy cảm. |
| Người dùng công cộng | `member` | **Thành viên** | `member` | Đóng góp quan sát, lưu bộ sưu tập, theo dõi loài. |
| Cộng đồng & giáo dục | `field_contributor` | **Cộng tác viên đóng góp** | `member` | Ghi nhận mẫu thực địa theo trạm/vùng ABAC. |
| Cộng đồng & giáo dục | `student` | **Học sinh/sinh viên** | `member` | Học tập, thực hành STEM, gửi quan sát có hướng dẫn. |
| Cộng đồng & giáo dục | `teacher_coord` | **Giáo viên/điều phối trường** | `member` | Điều phối lớp học, xác nhận hoạt động ngoại khóa. |
| Cộng đồng & giáo dục | `community_verifier` | **Người xác minh cộng đồng** | `member` | Đề xuất định danh sơ bộ, gắn cờ sai lệch, không duyệt xuất bản. |
| Chuyên gia & biên tập | `entomologist` | **Chuyên gia côn trùng** | `expert` | Thẩm định 4 mắt nhóm Côn trùng & Chân khớp (ABAC nhóm loài). |
| Chuyên gia & biên tập | `botanist` | **Chuyên gia thực vật** | `expert` | Thẩm định 4 mắt Thực vật & Tiêu bản Herbarium. |
| Chuyên gia & biên tập | `pest_ipm_expert` | **Chuyên gia bệnh/hại/thiên địch** | `expert` | Thẩm định chuỗi cây trồng – bệnh hại – thiên địch & phác đồ IPM. |
| Chuyên gia & biên tập | `science_editor` | **Biên tập khoa học** | `expert` | Chuẩn hóa hồ sơ loài, thuật ngữ, trích dẫn DOI & Tạp chí Mekong. |
| Chuyên gia & biên tập | `taxonomy_curator` | **Quản trị phân loại** | `expert` | Quản trị cây phân loại 7 bậc, đồng danh & đối chiếu Backbone GBIF/COL/WFO. |
| Điều hành viện nghiên cứu | `director` | **Viện trưởng** | `director` | Chủ thể vận hành tối cao, toàn quyền 114 Siêu Trang & cấu hình Ma trận RBAC/ABAC. |
| Điều hành viện nghiên cứu | `science_council` | **Hội đồng khoa học** | `expert` | Phê chuẩn tiêu chuẩn dữ liệu, định hướng khoa học & khai báo COI. |
| Điều hành viện nghiên cứu | `ethics_council` | **Hội đồng đạo đức dữ liệu** | `admin` | Quyết định chính sách ẩn tọa độ Sách Đỏ, xử lý xung đột lợi ích & khiếu nại 24h. |
| Điều hành viện nghiên cứu | `research_head` | **Trưởng phòng nghiên cứu** | `expert` | Điều phối chuyên môn theo phòng nhóm loài & kiểm soát chất lượng hồ sơ. |
| Điều hành viện nghiên cứu | `station_head` | **Trưởng trạm vùng** | `expert` | Điều phối mạng trạm quan trắc địa phương ĐBSCL & BioBlitz. |
| Điều hành viện nghiên cứu | `independent_auditor` | **Kiểm toán độc lập** | `admin` | Kiểm tra độc lập Audit Log bất biến, tuân thủ quy trình 4 mắt (chỉ đọc kiểm toán). |
| Dữ liệu, siêu dữ liệu & an toàn | `data_admin` | **Quản trị dữ liệu** | `admin` | Quản lý kho dữ liệu sinh học, chất lượng bản ghi & phiên bản phát hành. |
| Dữ liệu, siêu dữ liệu & an toàn | `data_steward` | **Data Steward** | `admin` | Quản trị vòng đời dữ liệu, provenance, giấy phép CC & xuất bản Darwin Core/GBIF. |
| Dữ liệu, siêu dữ liệu & an toàn | `metadata_analyst` | **Phân tích siêu dữ liệu** | `admin` | Thống kê sinh học, phân tích xu hướng mùa vụ & báo cáo vận hành. |
| Dữ liệu, siêu dữ liệu & an toàn | `privacy_officer` | **Privacy Officer** | `admin` | Bảo vệ dữ liệu cá nhân, ẩn danh hóa, xử lý yêu cầu quyền riêng tư. |
| Dữ liệu, siêu dữ liệu & an toàn | `security_officer` | **Security Officer** | `admin` | Giám sát an toàn phiên, khóa API, sự cố bảo mật & bảo vệ tọa độ nhạy cảm. |
| Dữ liệu, siêu dữ liệu & an toàn | `admin` | **Quản trị hệ thống** | `admin` | Quản lý tài khoản, cấu hình hạ tầng, sao lưu & khôi phục. |
| Dữ liệu, siêu dữ liệu & an toàn | `ai_operator` | **AI Operator** | `admin` | Vận hành mô hình YOLOv12/Jetson, định tuyến AI Quota & đánh giá an toàn RAG. |
| Dữ liệu, siêu dữ liệu & an toàn | `moderator` | **Moderator** | `admin` | Điều tiết cộng đồng, xử lý báo lỗi/vi phạm & gỡ chặn rate-limit. |
| Đối tác | `partner_school_inst` | **Trường/viện** | `expert` | Hợp tác nghiên cứu, trao đổi tiêu bản Herbarium & đào tạo sinh viên. |
| Đối tác | `partner_agency_reserve` | **Cơ quan/khu bảo tồn** | `expert` | Sở ngành, Vườn quốc gia, Khu bảo tồn thiên nhiên ĐBSCL. |
| Đối tác | `partner_international` | **Tổ chức quốc tế** | `member` | Liên thông dữ liệu mở chuẩn quốc tế (GBIF, IUCN, FAO, WWF). |
| Đối tác | `partner_sponsor` | **Nhà tài trợ** | `member` | Theo dõi báo cáo tác động sinh thái & học bổng, không can thiệp kiểm duyệt. |

### Nhóm role SYSTEM — Mọi role là máy/hệ thống (12 vai trò)

| Phân nhóm | Mã Persona (`id`) | Vai trò | Bậc nền (`baseTier`) | Phạm vi / Mô tả |
|---|---|---|---|---|
| AI xử lý | `sys_ai_vision` | **AI nhận diện** | `admin` | `ai:vision.infer` · Suy luận YOLOv12/Jetson đề xuất top-N loài & độ tin cậy, không tự duyệt. |
| AI xử lý | `sys_ai_precheck` | **AI kiểm duyệt sơ bộ** | `admin` | `ai:review.precheck` · Phát hiện ảnh mờ/trùng, thiếu nguồn hoặc tọa độ bất thường trước khi vào hàng đợi 4 mắt. |
| AI xử lý | `sys_ai_rag` | **RAG hỏi đáp** | `admin` | `ai:rag.answer` · Truy xuất tri thức đã duyệt và trả lời tiếng Việt bắt buộc kèm trích dẫn nguồn (BR-28). |
| AI xử lý | `sys_ai_mining` | **Khai phá dữ liệu** | `admin` | `ai:mining.cluster` · Phân cụm sinh thái, tìm luật kết hợp cây – sâu – thiên địch theo mùa nước. |
| AI xử lý | `sys_ai_router` | **Router AI** | `admin` | `ai:quota.route` · Định tuyến thông minh Edge/Cloud, kiểm soát trần ngân sách & bộ nhớ đệm. |
| Tự động hóa vận hành | `sys_queue_worker` | **Worker hàng đợi** | `admin` | `ops:queue.worker` · Xử lý tác vụ nền bất đồng bộ (nén ảnh, đóng gói ZIP dataset, tạo thumbnail). |
| Tự động hóa vận hành | `sys_gbif_sync` | **Đồng bộ dataset/GBIF** | `admin` | `ops:backbone.sync` · Đối chiếu định kỳ danh pháp GBIF/COL/WFO, chỉ cảnh báo lệch chuẩn, không tự ghi đè. |
| Tự động hóa vận hành | `sys_auto_notify` | **Thông báo tự động** | `admin` | `ops:notify.dispatch` · Phát cảnh báo dịch hại mùa vụ, kết quả duyệt 4 mắt & webhook Zalo/Telegram. |
| Tự động hóa vận hành | `sys_auto_backup` | **Sao lưu tự động** | `admin` | `ops:backup.snapshot` · Chụp bản sao lưu PostgreSQL/SeaweedFS định kỳ và kiểm chứng khôi phục thử. |
| Giám sát & bảo vệ | `sys_health_monitor` | **Giám sát hệ thống** | `admin` | `sec:infra.monitor` · Thu thập chỉ số SLA, độ trễ DB/Sidecar, FPS và nhiệt độ trạm Jetson Edge. |
| Giám sát & bảo vệ | `sys_anomaly_detector` | **Phát hiện bất thường** | `admin` | `sec:anomaly.detect` · Phát hiện quét tọa độ Sách Đỏ, vượt rate-limit, prompt injection và tự kích hoạt bảo vệ. |
| Giám sát & bảo vệ | `sys_integrity_guard` | **Kiểm tra toàn vẹn dữ liệu** | `admin` | `sec:data.integrity` · Đối soát mã băm SHA-256 ảnh mẫu, chữ ký chuỗi Audit Log và ràng buộc khóa ngoại. |

---
## 2. Danh mục 134 trang theo 5 Plane (Multi-Plane & Autonomous) & 10 Nhóm

Danh sách dưới đây lấy trực tiếp từ `WIKI_MANIFEST.MENU_DOMAINS` và `WIKI_MANIFEST.Pages`. Khi thử đổi quyền trong trình duyệt, hãy mở trang Sơ đồ Atlas (`P13`) hoặc Ma trận RBAC (`P36`) để xem quyền hiện tại.

### Plane 1. Người dùng (External) · 28 trang (2 nhóm)

#### Cổng Khám phá & Cộng đồng · 20 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P28` | `pages/community.html` | Cộng đồng & Mạng trạm vùng | `guest` |
| `P29` | `pages/events.html` | Sự kiện BioBlitz thực địa | `guest` |
| `P30` | `pages/learn.html` | Học tập, Quiz & Thuật ngữ | `guest` |
| `P32` | `pages/news.html` | Tin tức mùa vụ & Dịch hại | `guest` |
| `P59` | `pages/achievements.html` | Thành tựu & Bảng xếp hạng | `guest` |
| `P62` | `pages/gratitude.html` | Trang tri ân cộng đồng | `guest` |
| `P65` | `pages/field-notebook.html` | Sổ tay thực địa Offline | `member` |
| `P68` | `pages/editorial.html` | Tòa soạn Tạp chí Mekong | `guest` |
| `P69` | `pages/directory.html` | Danh bạ chuyên gia & 13 tỉnh | `guest` |
| `P87` | `pages/guide.html` | Hướng dẫn sử dụng | `guest` |
| `P95` | `pages/accessibility.html` | Tuyên bố trợ năng | `guest` |
| `P103` | `pages/article-detail.html` | Đọc Tạp chí Mekong | `guest` |
| `P104` | `pages/field-trips.html` | Chuyến khảo sát | `guest` |
| `P112` | `pages/event-detail.html` | Chi tiết sự kiện | `guest` |
| `P113` | `pages/expert-profile.html` | Hồ sơ chuyên gia | `guest` |
| `P128` | `pages/folk-knowledge.html` | Tri thức bản địa & tên gọi cộng đồng | `guest` |
| `P145` | `pages/citizen-missions.html` | Nhiệm vụ Khoa học Công dân | `guest` |
| `P148` | `pages/research-grants.html` | Quỹ Tài trợ & Học bổng Sinh quyển | `guest` |
| `P150` | `pages/school-curriculum.html` | Giáo án Sinh học STEM ĐBSCL | `guest` |
| `P152` | `pages/specimen-exchange.html` | Sàn Trao đổi Tiêu bản Viện/Trường | `guest` |

#### Tài khoản, Hồ sơ & Cá nhân · 8 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P34` | `pages/contribute.html` | Gửi quan sát thực địa | `member` |
| `P35` | `pages/species-edit.html` | Đề xuất chỉnh sửa hồ sơ loài | `member` |
| `P37` | `pages/profile.html` | Hồ sơ thành viên & Đóng góp | `member` |
| `P38` | `pages/notifications.html` | Trung tâm cảnh báo & Thông báo | `member` |
| `P60` | `pages/certificates.html` | Cấp chứng nhận đóng góp | `member` |
| `P63` | `pages/collections.html` | Bộ sưu tập & Tìm kiếm đã lưu | `guest` |
| `P77` | `pages/account-settings.html` | Cài đặt tài khoản & Riêng tư | `member` |
| `P129` | `pages/onboarding.html` | Chào thành viên mới — 3 bước đầu | `guest` |

### Plane 2. Bảo mật & Quản trị (Security) · 22 trang (2 nhóm)

#### Zero-Trust Auth & Cổng API · 12 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P18` | `pages/api-portal.html` | Cổng API & Tài liệu SDK | `guest` |
| `P19` | `pages/login.html` | Đăng nhập tài khoản | `guest` |
| `P22` | `pages/register.html` | Đăng ký thành viên | `guest` |
| `P25` | `pages/forgot-password.html` | Quên mật khẩu | `guest` |
| `P45` | `pages/verify-identity.html` | Xác minh danh tính · Bước 1 | `guest` |
| `P72` | `pages/jetson-api-keys.html` | Quản lý khóa Jetson API Key | `admin` |
| `P74` | `pages/sso-authorize.html` | Ủy quyền One-Login SSO (OIDC) | `guest` |
| `P75` | `pages/sessions-security.html` | Quản lý phiên & Bảo mật 2FA | `member` |
| `P134` | `pages/privacy.html` | Chính sách quyền riêng tư | `guest` |
| `P135` | `pages/terms.html` | Điều khoản sử dụng | `guest` |
| `P158` | `pages/rag-eval-security.html` | Kiểm thử An toàn & Đánh giá RAG | `guest` |
| `P169` | `pages/ops-access-sessions.html` | Giám sát Phiên Truy cập | `admin` |

#### Policy Engine & Audit Log · 10 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P40` | `pages/conflict.html` | Xung đột lợi ích & Khiếu nại 24h | `expert` |
| `P43` | `pages/audit-log.html` | Nhật ký kiểm toán Audit Log | `admin` |
| `P36` | `pages/rbac-matrix.html` | Ma trận phân quyền RBAC + ABAC | `director` |
| `P61` | `pages/certificate-verify.html` | Xác minh mã chứng nhận | `guest` |
| `P76` | `pages/admin-moderation.html` | Trung tâm điều tiết & Khiếu nại | `admin` |
| `P156` | `pages/br-compliance-lab.html` | Phòng Thử nghiệm Luật BR-01..BR-30 | `guest` |
| `P171` | `pages/ops-ip-threat-soc.html` | Điều tra IP & SOC/WAF | `admin` |
| `P176` | `pages/ops-security-compliance.html` | Tuân thủ Bảo mật & Audit Integrity | `admin` |
| `P184` | `pages/ops-siem-mitre-ueba.html` | SIEM, MITRE ATT&CK/ATLAS & UEBA | `admin` |
| `P185` | `pages/ops-sbom-cve-dr.html` | SBOM, CVE, mTLS & DR (RPO/RTO) | `admin` |

### Plane 3. Lõi Dữ liệu (Data Plane) · 45 trang (2 nhóm)

#### Lõi Tri thức Sinh học & Bản đồ · 35 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P01` | `index.html` | Trang chủ | `guest` |
| `P02` | `pages/explore.html` | Danh mục loài | `guest` |
| `P03` | `pages/species.html` | Hồ sơ | `guest` |
| `P05` | `pages/compare.html` | So sánh loài song song | `guest` |
| `P06` | `pages/taxonomy.html` | Cây phân loại học | `guest` |
| `P07` | `pages/map.html` | Bản đồ ĐBSCL 2026 | `guest` |
| `P08` | `pages/season.html` | Mùa vụ & Lịch sinh học | `guest` |
| `P09` | `pages/habitat.html` | Sinh cảnh đặc trưng ĐBSCL | `guest` |
| `P10` | `pages/redlist.html` | Sách Đỏ & Bảo tồn IUCN | `guest` |
| `P11` | `pages/herbarium.html` | Thư viện Tiêu bản Herbarium | `guest` |
| `P12` | `pages/references.html` | Tài liệu & Khóa nhận dạng | `guest` |
| `P50` | `pages/knowledge-graph.html` | Đồ thị tri thức sinh học | `guest` |
| `P54` | `pages/observations.html` | Nhật ký quan sát thực địa (SD-2) | `guest` |
| `P55` | `pages/observation-detail.html` | Chi tiết quan sát & Lưới 5×5 km | `guest` |
| `P58` | `pages/herbarium-detail.html` | Chi tiết Tiêu bản Herbarium | `guest` |
| `P81` | `pages/diseases.html` | Bệnh lý & biện pháp phòng trừ | `guest` |
| `P82` | `pages/plants.html` | Cây trồng & thực vật | `guest` |
| `P83` | `pages/ecology-web.html` | Mạng liên kết sinh thái | `guest` |
| `P84` | `pages/media-library.html` | Thư viện ảnh mẫu vật | `guest` |
| `P91` | `pages/version-history.html` | Lịch sử phiên bản | `member` |
| `P96` | `pages/discover.html` | Khám phá theo nhu cầu | `guest` |
| `P97` | `pages/advanced-search.html` | Tìm kiếm nâng cao | `guest` |
| `P98` | `pages/plant-detail.html` | Hồ sơ cây trồng | `guest` |
| `P100` | `pages/disease-detail.html` | Hồ sơ bệnh trên cây | `guest` |
| `P102` | `pages/disease-compare.html` | So sánh bệnh trên cây | `guest` |
| `P120` | `pages/invasive.html` | Loài xâm lấn cần theo dõi | `guest` |
| `P121` | `pages/pollinators.html` | Côn trùng thụ phấn & vườn thân thiện | `guest` |
| `P122` | `pages/protected-areas.html` | Khu bảo tồn & vườn quốc gia | `guest` |
| `P123` | `pages/dna-barcode.html` | Mã vạch DNA nhận diện loài | `guest` |
| `P124` | `pages/sound-library.html` | Thư viện âm thanh đồng ruộng | `guest` |
| `P127` | `pages/specimen-qr.html` | Xác minh mẫu vật bằng mã | `guest` |
| `P138` | `pages/natural-enemies.html` | Danh lục Thiên địch ruộng lúa | `guest` |
| `P139` | `pages/salinity-climate.html` | Xâm nhập mặn, pH & Biến đổi khí hậu | `guest` |
| `P143` | `pages/specimen-scanner.html` | Kính hiển vi & Thước đo Tiêu bản | `guest` |
| `P144` | `pages/biodiversity-metrics.html` | Chỉ số Đa dạng Sinh học (Shannon/Simpson) | `guest` |

#### ChatBot AI, Dataset & Event Bus · 10 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P14` | `pages/ask.html` | ChatBot AI & Diễn đàn | `guest` |
| `P16` | `pages/data.html` | Bộ dữ liệu Darwin Core | `guest` |
| `P17` | `pages/mining.html` | Khai phá dữ liệu sinh học | `guest` |
| `P85` | `pages/stats-lab.html` | Phòng thống kê sinh học | `guest` |
| `P92` | `pages/backbone.html` | Đồng bộ GBIF · COL · WFO | `expert` |
| `P114` | `pages/import-data.html` | Nhập dữ liệu | `expert` |
| `P136` | `pages/ipm-advisor.html` | Cố vấn Phòng trừ Tổng hợp IPM | `guest` |
| `P155` | `pages/schema-explorer.html` | Khám phá 48 Bảng PostgreSQL 16 | `guest` |
| `P159` | `pages/etl-pipeline.html` | Đường ống ETL Dữ liệu Mở | `guest` |
| `P163` | `pages/webhooks-integrations.html` | Webhook & Tích hợp GBIF / Zalo / Telegram | `admin` |

### Plane 4. Giám sát & Tự chữa lành (AIOps) · 24 trang (2 nhóm)

#### Telemetry, Hạ tầng & Cảm biến · 15 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P31` | `pages/stations.html` | Mạng lưới trạm & Cảm biến | `guest` |
| `P42` | `pages/quota-ai.html` | Giám sát AI Quota & Chi phí | `admin` |
| `P71` | `pages/jetson-edge.html` | Bảng điều khiển Jetson Edge E1–E10 | `guest` |
| `P79` | `pages/system-status.html` | Trạng thái hạ tầng & SLA (.100) | `guest` |
| `P117` | `pages/api-logs.html` | Nhật ký API | `admin` |
| `P157` | `pages/ai-benchmark.html` | Benchmark YOLOv12-Insect20 (EXP-002/003) | `guest` |
| `P167` | `pages/ops-user-behavior.html` | Giám sát Hành vi Người dùng | `admin` |
| `P168` | `pages/ops-traffic-bandwidth.html` | Giám sát Lưu lượng & Endpoint | `admin` |
| `P170` | `pages/ops-geo-location.html` | Giám sát Vị trí & Geofencing | `admin` |
| `P172` | `pages/ops-device-telemetry.html` | Giám sát Thiết bị & Fingerprint | `admin` |
| `P174` | `pages/ops-db-storage-scale.html` | Giám sát CSDL Triệu Thực thể | `admin` |
| `P178` | `pages/ops-distributed-tracing.html` | Distributed Tracing & Profiling | `admin` |
| `P179` | `pages/ops-rum-synthetic.html` | RUM Core Web Vitals & Synthetic | `admin` |
| `P181` | `pages/ops-ebpf-servicemap.html` | eBPF Kernel & Service Map | `admin` |
| `P183` | `pages/ops-data-lineage-obs.html` | Data Observability & OpenLineage | `admin` |

#### Cảnh báo Bất thường & Tự chữa lành · 9 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `S01` | `pages/403.html` | 403 · Không có quyền tải trang | `guest` |
| `S02` | `pages/404.html` | 404 · Không tìm thấy trang | `guest` |
| `S03` | `pages/offline.html` | Ngoại tuyến thực địa (PWA) | `guest` |
| `S04` | `pages/500.html` | 500 · Lỗi hệ thống | `guest` |
| `P130` | `pages/alerts.html` | Cảnh báo dịch hại theo mùa vụ | `guest` |
| `P132` | `pages/data-quality.html` | Chất lượng dữ liệu trong kho | `expert` |
| `P133` | `pages/backup.html` | Sao lưu & khôi phục | `admin` |
| `P180` | `pages/ops-slo-incidents.html` | SRE SLO, Burn Rate & Sự cố | `admin` |
| `P182` | `pages/ops-ai-llm-drift.html` | AI/LLM Groundedness & Model Drift | `admin` |

### Plane 5. Điều khiển & Nền tảng (Control) · 15 trang (2 nhóm)

#### Backoffice, Kiểm duyệt & Quản trị · 10 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P13` | `pages/atlas.html` | Sơ đồ Atlas hệ thống | `guest` |
| `P39` | `pages/review.html` | Kiểm duyệt 4 mắt (BR-06) | `expert` |
| `P33` | `pages/institute.html` | Cổng Viện Nghiên cứu | `guest` |
| `P41` | `pages/portal.html` | Bảng điều khiển Quản trị | `admin` |
| `P90` | `pages/admin-users.html` | Quản trị người dùng | `admin` |
| `P118` | `pages/scheduled-reports.html` | Lịch báo cáo | `admin` |
| `P154` | `pages/impact-report.html` | Báo cáo Tác động Thường niên | `guest` |
| `P166` | `pages/ops-command-analytics.html` | Phân tích Điều hành (BI) | `admin` |
| `P173` | `pages/ops-search-content-intel.html` | Tình báo Tìm kiếm & Nội dung | `admin` |
| `P177` | `pages/ops-executive-warroom.html` | Phòng Chỉ huy War Room (Viện trưởng) | `director` |

#### Platform, GitOps & Phát hành · 5 trang

| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P78` | `pages/themes-studio.html` | Themes & Accessibility Studio | `guest` |
| `P94` | `pages/changelog.html` | Nhật ký cập nhật | `guest` |
| `P126` | `pages/model-versions.html` | Phiên bản mô hình & ánh xạ nhãn | `expert` |
| `P164` | `pages/thesis-showcase.html` | Trình diễn Khóa luận & Bảo vệ IN4211 | `guest` |
| `P175` | `pages/ops-ai-cost-finops.html` | Quản trị Chi phí AI (FinOps) | `admin` |

## 3. Quyền chức năng chi tiết (`PageFunctions` — 17 mã)
- **Nhóm tra cứu & dữ liệu**: `F_VIEW_EXACT_GPS` (`expert+`), `F_EXPORT_DWC` (`member+`).
- **Nhóm đóng góp & cộng đồng**: `F_SUBMIT_OBSERVATION` (`member+`), `F_EDIT_SPECIES` (`member+`), `F_UPLOAD_MEDIA` (`member+`), `F_ISSUE_CERTIFICATE` (`member+`), `F_SYNC_NOTEBOOK` (`member+`).
- **Nhóm kiểm duyệt khoa học**: `F_APPROVE_4EYES` (`expert+`), `F_RESOLVE_CONFLICT` (`expert+`), `F_RECORD_BACKBONE` (`expert+`).
- **Nhóm quản trị & hạ tầng**: `F_MANAGE_QUOTA` (`admin+`), `F_EXPORT_AUDIT` (`admin+`), `F_ROTATE_JETSON_KEY` (`admin+`), `F_MODERATE_BAN` (`admin+`), `F_MANAGE_INFRA` (`admin+`), `F_TOGGLE_RBAC` (`director`), `F_GRANT_ROLE` (`director`).

---

## 4. Lõi State liên trang (`js/wiki-store.js`) & Luồng E2E (Đợt 3)

| Luồng liên trang | Trang nguồn → Trang đích | Quy tắc thực thi |
|---|---|---|
| **Nộp & Duyệt 4 mắt** | `P34 contribute.html` → `P39 review.html` → `P54 observations.html`, `P59 achievements.html`, `P43 audit-log.html` | **BR-02** (ẩn nháp với `guest`), **BR-06** (chặn cứng 12 role `SYSTEM`, khóa tự duyệt cùng `persona.id`/`userId` và trùng vòng 1–2 cho mọi vai trò kể cả `director`), cộng `+10đ` idempotent vào `pointLedger` theo `idempotencyKey`, tự ghi `AuditLog` hash chain (`prevHash` + `hash`) & `Notification` |
| **Che tọa độ IUCN** | `P54 observations.html`, `P55 observation-detail.html`, `P16 data.html#tab-download`, `P159 etl-pipeline.html` | Tự động làm mờ tọa độ về tâm ô lưới **5×5 km** (bước `0.045°` qua `WIKI_SCALE.SpatialGrid.snap5km`) đối với loài `VU`/`EN`/`CR` khi vai trò là `guest` hoặc `member` (`F_VIEW_EXACT_GPS` yêu cầu `expert+`) |
| **Watchlist & Sổ tay** | `P02 explore.html` → `P63 collections.html#tab-watchlist`; `P03 species.html` → `P65 field-notebook.html` | Đồng bộ tức thì qua `localStorage['wiki_dbscl_store_v3']` (`toggleWatchlist` trả `{ ok, added, watchlist }`) và phát `wiki:storechange` |
| **Bảo mật & API** | `P72 jetson-api-keys.html`, `P75 sessions-security.html`, `P76 admin-moderation.html`, `P77 account-settings.html` → `P43 audit-log.html` | Tạo/xoay/thu hồi API key E1–E10 (`kb_live_...` hiện 1 lần), thu hồi phiên, ban/gỡ ban, bật/tắt `AchievementsPublic`; mọi thao tác đều ghi vào `AuditLog` hash chain |
| **Super-Hub & Mở rộng** | 12 Super-Hub Mode Switcher (`ask`, `taxonomy`, `map`, `learn`, `field-trips`, `collections`, `species-edit`, `login`, `register`, `forgot-password`, `verify-identity`, `data#tab-download`, `import-data`, `review`, `scheduled-reports`) | Toàn bộ **114 Siêu Trang hoạt động + 55 redirect = 169 tệp HTML** dùng `window.WIKI_ICONS` SVG (0 emoji thô), nạp `js/scale-engine.js`, khớp 100% `js/manifest.js` (0 trang mồ côi) |

---

## 5. Trụ cột 4 — Chuẩn Bảo mật OWASP ASVS L2, ABAC & Tách biệt 5 Plane

1. **Tách biệt `USER` (29) vs `SYSTEM` (12) theo `actorType`:** `WIKI_STORE.getCurrentUser()` đọc trực tiếp `WIKI_ROLES.getPersona()` để cấp `userId` duy nhất theo `persona.id` và gắn `actorType: 'USER' | 'SYSTEM'`. Quy tắc `BR-06` chặn cứng mọi vai trò `actorType === 'SYSTEM'` tham gia duyệt khoa học.
2. **Phân bổ 3 Nấc lộ trình (70 / 29 / 15):**
   - **Nấc 1 — Nền móng sạch (70 trang):** Plane 1 (`28`), Plane 3 Nhóm Tri thức Sinh học (`35`), Plane 5 Backoffice cơ bản (`7`).
   - **Nấc 2 — Tách Plane & Tự động hóa (29 trang):** Plane 2 (`16` trang Policy/Auth, trừ `P158`), Plane 3 Nhóm AI/Dataset/Event Bus (`10`), Plane 5 Platform (`3`, trừ `P126`).
   - **Nấc 3 — Tự trị hoàn toàn AIOps (15 trang):** Plane 4 (`13`), `P126` (`model-versions.html`) và `P158` (`rag-eval-security.html`).
3. **ABAC theo địa giới `BR-18` & nhóm loài:** Quyền `F_VIEW_EXACT_GPS` và `F_APPROVE_4EYES` trên `expert` chỉ mở trong phạm vi `regionScope` (13 tỉnh cũ / 5 đơn vị vùng lõi NQ 202/2025 + Tây Ninh) và `taxonScope` được ủy quyền có thời hạn (`delegationExpiry`).
4. **Tính toàn vẹn & Chống giả mạo (OWASP ASVS L2):** AuditLog nối chuỗi băm (`prevHash` + `hash`), `idempotencyKey` chống lặp thao tác (ring-buffer 100 khóa), `sanitizeHref` chặn `javascript:`/`data:`, và render DOM động bằng `createElement` + `textContent`.
