# Đặc tả Page – Chức năng – Phân quyền RBAC/ABAC · Biosphere Wiki ĐBSCL (83 Trang)

> Nguồn chân lý cấu hình runtime: `js/roles.js` + `js/manifest.js` + `js/rbac-shell.js`.
> Chuẩn giao diện: Palette 9 màu (`#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`) và 5 UI Skills (`taste-skill`, `emil-design-eng`, `impeccable`, `web-design-guidelines`, `ui-skills`).

## 1. Năm vai trò chuẩn & Phạm vi ABAC

| Vai trò (`id`) | Cấp (`level`) | Phạm vi truy cập mặc định (`RolePages`) | Quy định ABAC & Bảo vệ tọa độ |
|---|---:|---|---|
| `guest` | 0 | 66/83 trang công khai & `publicAuth` | Chỉ xem dữ liệu `ĐãDuyệt` (BR-02); làm mờ tọa độ 5×5 km với loài IUCN VU/EN/CR |
| `member` | 1 | 75/83 trang (mở Đóng góp, Chứng nhận, Sổ tay, RAG, Cài đặt/Phiên) | Gửi quan sát nháp, xuất DwC-A cơ bản, chưa duyệt bài người khác |
| `expert` | 2 | 77/83 trang (mở Kiểm duyệt 4 mắt BR-06, COI, Backbone C17) | Xem WGS84 chính xác trong vùng/nhóm loài ABAC được giao; chống tự duyệt |
| `admin` | 3 | 82/83 trang (mở Portal, AI Quota, Audit Log, API Keys, Điều tiết) | Quản trị vận hành toàn ĐBSCL; chỉ `P36` (Ma trận RBAC) khóa mặc định |
| `director` | 4 | **83/83 trang** (Toàn quyền) | Bật/tắt trực tiếp `RolePages` & `PageFunctions` theo thời gian thực |

---

## 2. Danh mục đầy đủ 83 trang (`P01..P80`, `S01..S03`)

### Nhóm 1 · Tra cứu & Khoa học (`Tra cứu` — 21 trang)
| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P01` | `index.html` | Trang chủ Portfolio | `guest` |
| `P02` | `pages/explore.html` | Danh mục loài | `guest` |
| `P03` | `pages/species.html` | Hồ sơ loài (EAV + 11 lớp) | `guest` |
| `P04` | `pages/species-360.html` | Hồ sơ 360 sinh học | `guest` |
| `P05` | `pages/compare.html` | So sánh loài song song | `guest` |
| `P06` | `pages/taxonomy.html` | Cây phân loại học 7 bậc | `guest` |
| `P07` | `pages/map.html` | Bản đồ Atlas 13 tỉnh | `guest` |
| `P08` | `pages/season.html` | Mùa vụ & Lịch sinh học | `guest` |
| `P09` | `pages/habitat.html` | Sinh cảnh đặc trưng ĐBSCL | `guest` |
| `P10` | `pages/redlist.html` | Sách Đỏ & Bảo tồn IUCN | `guest` |
| `P11` | `pages/herbarium.html` | Thư viện Tiêu bản Herbarium | `guest` |
| `P12` | `pages/references.html` | Tài liệu & Khóa nhận dạng | `guest` |
| `P13` | `pages/atlas.html` | Sơ đồ Atlas hệ thống | `guest` |
| `P49` | `pages/genealogy.html` | Cây phát sinh loài (Genealogy + Newick) | `guest` |
| `P50` | `pages/knowledge-graph.html` | Đồ thị tri thức sinh học (GloBI) | `guest` |
| `P51` | `pages/species-ecology.html` | Sinh thái & Tương tác loài | `guest` |
| `P52` | `pages/species-lifestage.html` | Vòng đời & Giai đoạn sống | `guest` |
| `P54` | `pages/observations.html` | Nhật ký quan sát thực địa (SD-2) | `guest` |
| `P55` | `pages/observation-detail.html` | Chi tiết quan sát & Lưới 5×5 km | `guest` |
| `P56` | `pages/media-gallery.html` | Thư viện Media sinh học (SD-4) | `guest` |
| `P58` | `pages/herbarium-detail.html` | Chi tiết Tiêu bản Herbarium | `guest` |
| `P80` | `pages/about-sitemap.html` | Giới thiệu & Sitemap 80+ trang | `guest` |

### Nhóm 2 · AI, Edge & Dữ liệu (`AI & Dữ liệu` — 10 trang)
| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P14` | `pages/ask.html` | Hỏi đáp AI có nguồn | `guest` |
| `P15` | `pages/identify.html` | Nhận diện ảnh AI (YOLO) | `guest` |
| `P16` | `pages/data.html` | Bộ dữ liệu Darwin Core | `guest` |
| `P17` | `pages/mining.html` | Khai phá dữ liệu sinh học | `guest` |
| `P18` | `pages/api-portal.html` | Cổng API & Tài liệu SDK | `guest` |
| `P57` | `pages/dataset-builder.html` | Trình tạo Dataset Darwin Core / ARFF | `guest` |
| `P70` | `pages/chatbot-rag.html` | Chatbot hỏi đáp RAG có nguồn | `member` |
| `P71` | `pages/jetson-edge.html` | Bảng điều khiển Jetson Edge E1–E10 | `guest` |
| `P73` | `pages/documents.html` | Thư viện văn bản & Quy chuẩn DOI | `guest` |

### Nhóm 3 · Đóng góp & Tài khoản cá nhân (`Đóng góp` — 8 trang)
| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P34` | `pages/contribute.html` | Gửi quan sát thực địa | `member` |
| `P35` | `pages/species-edit.html` | Đề xuất chỉnh sửa hồ sơ loài | `member` |
| `P37` | `pages/profile.html` | Hồ sơ thành viên & Đóng góp | `member` |
| `P38` | `pages/notifications.html` | Trung tâm cảnh báo & Thông báo | `member` |
| `P60` | `pages/certificates.html` | Cấp chứng nhận đóng góp (KB-CERT) | `member` |
| `P65` | `pages/field-notebook.html` | Sổ tay thực địa Offline (C-08) | `member` |
| `P75` | `pages/sessions-security.html` | Quản lý phiên & Bảo mật 2FA | `member` |
| `P77` | `pages/account-settings.html` | Cài đặt tài khoản & Riêng tư | `member` |

### Nhóm 4 · Kiểm duyệt khoa học (`Kiểm duyệt` — 3 trang)
| Mã | Route | Tiêu đề | Vai trò tối thiểu |
|---|---|---|---|
| `P39` | `pages/review.html` | Kiểm duyệt 4 mắt (BR-06) | `expert` |
| `P40` | `pages/conflict.html` | Xung đột lợi ích & Khiếu nại 24h | `expert` |
| `P53` | `pages/taxonomic-backbone.html` | Đối chiếu Taxonomic Backbone (C17) | `expert` |

### Nhóm 5 · Cộng đồng, Thành tựu & Học tập (`Cộng đồng` — 14 trang)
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
| `P64` | `pages/watchlist.html` | Danh sách theo dõi (Watchlist 50 loài) | `guest` |
| `P66` | `pages/game.html` | Mini-game nhận diện loài | `guest` |
| `P67` | `pages/quiz-1000.html` | Ngân hàng 1000 câu hỏi Quiz | `guest` |
| `P68` | `pages/editorial.html` | Tòa soạn Tạp chí Mekong | `guest` |
| `P69` | `pages/directory.html` | Danh bạ chuyên gia & 13 tỉnh | `guest` |

### Nhóm 6 · Viện & Quản trị hệ thống (`Viện & Quản trị` — 9 trang)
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

### Nhóm 7 · Xác thực & Trạng thái hệ thống (`publicAuth`, `isSystemBypass: true` — 18 trang)
- **Xác thực & SSO (15 trang)**: `P19 login.html`, `P20 login-email-otp.html`, `P21 login-phone-otp.html`, `P22 register.html`, `P23 register-email-otp.html`, `P24 register-phone-otp.html`, `P25 forgot-password.html`, `P26 forgot-email-otp.html`, `P27 forgot-phone-otp.html`, `P44 forgot-sent.html`, `P45 verify-identity.html`, `P46 verify-identity-step2.html`, `P47 verify-identity-step3.html`, `P48 verify-otp.html`, `P74 sso-authorize.html` (One-Login OIDC + PKCE S256).
- **Trạng thái hệ thống (3 trang)**: `S01 403.html`, `S02 404.html`, `S03 offline.html`.

---

## 3. Quyền chức năng chi tiết (`PageFunctions` — 17 mã)
- **Nhóm tra cứu & dữ liệu**: `F_VIEW_EXACT_GPS` (`expert+`), `F_EXPORT_DWC` (`member+`).
- **Nhóm đóng góp & cộng đồng**: `F_SUBMIT_OBSERVATION` (`member+`), `F_EDIT_SPECIES` (`member+`), `F_UPLOAD_MEDIA` (`member+`), `F_ISSUE_CERTIFICATE` (`member+`), `F_SYNC_NOTEBOOK` (`member+`).
- **Nhóm kiểm duyệt khoa học**: `F_APPROVE_4EYES` (`expert+`), `F_RESOLVE_CONFLICT` (`expert+`), `F_RECORD_BACKBONE` (`expert+`).
- **Nhóm quản trị & hạ tầng**: `F_MANAGE_QUOTA` (`admin+`), `F_EXPORT_AUDIT` (`admin+`), `F_ROTATE_JETSON_KEY` (`admin+`), `F_MODERATE_BAN` (`admin+`), `F_MANAGE_INFRA` (`admin+`), `F_TOGGLE_RBAC` (`director`), `F_GRANT_ROLE` (`director`).
