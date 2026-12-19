# Kiến trúc Thông tin, 4 Trụ cột Quốc tế & Mở rộng Quy mô Hàng triệu Thực thể

> Tài liệu đối chiếu kiến trúc thông tin hợp nhất cho hệ sinh thái **114 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 169 tệp HTML** (`index.html` + 168 `pages/*.html`), **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)**, **41 vai trò (`29 USER / 12 SYSTEM`)**, đồng bộ làm nguồn UI chuẩn cho ASP.NET Core .NET 10 (`repo A`) và Web Forms 4.8.1 (`repo B`).

---

## 1. Cấu trúc Điều hướng 5 Plane & Global Omni-Shell 3.0 (`js/rbac-shell.js`, `js/omni-studio.js`)

Thanh điều hướng chính giữ gọn **5 lối tắt cấp 1 + Mega Menu "Danh mục"** kèm bộ lọc nhanh, **Multi-Plane Context Bar**, **Command Palette (`Ctrl+K` lọc theo 5 Plane)**, **Feature Flags & Self-Healing Control Drawer** và **12 Super-Hub Mode Switcher**:

1. **Plane 1 — Người dùng (`1. External / User Layer` · 28 trang · 2 nhóm):**
   - *Cổng Khám phá & Cộng đồng (20):* `community`, `events`, `learn` (Super-Hub Quiz/Flashcards/Lộ trình/Thuật ngữ), `news`, `achievements`, `gratitude`, `field-notebook`, `editorial`, `directory`, `guide`, `accessibility`, `article-detail`, `field-trips` (Super-Hub Kế hoạch & Checklist), `event-detail`, `expert-profile`, `folk-knowledge`, `citizen-missions`, `research-grants`, `school-curriculum`, `specimen-exchange`.
   - *Tài khoản, Hồ sơ & Cá nhân (8):* `contribute`, `species-edit` (Super-Hub Biên tập loài/cây/bệnh/taxon), `profile`, `notifications`, `certificates`, `collections` (Super-Hub Bộ sưu tập/Watchlist/Tìm kiếm đã lưu), `account-settings`, `onboarding`.
2. **Plane 2 — Bảo mật & Quản trị (`2. Security & Governance Plane` · 17 trang · 2 nhóm):**
   - *Zero-Trust Auth & Cổng API (11):* `api-portal`, `login`, `register`, `forgot-password`, `verify-identity` (4 cổng Auth Super-Hub OTP/3 bước), `jetson-api-keys`, `sso-authorize`, `sessions-security`, `privacy`, `terms`, `rag-eval-security`.
   - *Policy Engine & Audit Log (6):* `conflict`, `audit-log`, `rbac-matrix` (`P36`), `certificate-verify`, `admin-moderation`, `br-compliance-lab`.
3. **Plane 3 — Lõi Dữ liệu (`3. Data Plane (Core Business)` · 45 trang · 2 nhóm):**
   - *Lõi Tri thức Sinh học & Bản đồ (35):* `index.html`, `explore` (Discovery 3.0), `species` (EAV + Sinh thái + Vòng đời), `compare`, `taxonomy` (Taxonomy Studio 3.0: Cladogram, Khóa lưỡng phân, Đồng danh, Heatmap 13 tỉnh), `map` (Bản đồ 2026 + Atlas 13 tỉnh ↔ 5 đơn vị `BR-18`), `season`, `habitat`, `redlist`, `herbarium`, `references`, `knowledge-graph`, `observations`, `observation-detail`, `herbarium-detail`, `diseases`, `plants`, `ecology-web`, `media-library`, `version-history`, `discover`, `advanced-search`, `plant-detail`, `disease-detail`, `disease-compare`, `invasive`, `pollinators`, `protected-areas`, `dna-barcode`, `sound-library`, `specimen-qr`, `natural-enemies`, `salinity-climate`, `specimen-scanner`, `biodiversity-metrics`.
   - *ChatBot AI, Dataset & Event Bus (10):* `ask` (Ask Studio `#ask-workspace`: RAG trích dẫn, YOLO/Vision `#vision`, Diễn đàn `#forum`), `data` (Super-Hub Darwin Core + Chi tiết + Đóng gói ZIP `#dataset-download` tại `#tab-download`), `mining`, `stats-lab`, `backbone`, `import-data` (kèm `#tab-history`), `ipm-advisor`, `schema-explorer`, `etl-pipeline`, `webhooks-integrations`.
4. **Plane 4 — Giám sát & Tự chữa lành (`4. Observability & AIOps (Self-Healing)` · 13 trang · 2 nhóm):**
   - *Telemetry, Hạ tầng & Cảm biến (6):* `stations`, `quota-ai`, `jetson-edge`, `system-status` (AIOps Chaos & Self-Healing Lab 3.0), `api-logs`, `ai-benchmark`.
   - *Cảnh báo Bất thường & Tự chữa lành (7):* `403`, `404`, `offline`, `500`, `alerts`, `data-quality`, `backup`.
5. **Plane 5 — Điều khiển & Nền tảng (`5. Control & Platform Plane` · 11 trang · 2 nhóm):**
   - *Backoffice, Kiểm duyệt & Quản trị (7):* `atlas`, `review` (Super-Hub 4 mắt `BR-06` + Góp ý `#tab-feedback` + Kiểm tra ảnh 5 mục `#tab-image-review`), `institute`, `portal` (Autonomous Control Console 3.0), `admin-users`, `scheduled-reports` (kèm `#tab-report-detail`), `impact-report`.
   - *Platform, GitOps & Phát hành (4):* `themes-studio`, `changelog`, `model-versions`, `thesis-showcase`.

- **7 Flagship 3.0:** `index.html`, `pages/explore.html`, `pages/taxonomy.html`, `pages/ask.html`, `pages/atlas.html`, `pages/portal.html`, `pages/system-status.html`.
- **55 trang chuyển hướng tương thích:** Bảo toàn bookmark cũ qua meta refresh + JS redirect trỏ thẳng về Siêu Trang đích (kèm `#hash`); toàn bộ liên kết nội bộ trên 114 Siêu Trang trỏ trực tiếp tới Siêu Trang chuẩn.

---

## 2. Chuẩn hóa Quốc tế theo 4 Trụ cột (R2)

| Trụ cột | Chuẩn áp dụng | Hợp đồng triển khai trong Biosphere Wiki ĐBSCL |
|---|---|---|
| **1. Dữ liệu sinh học & bảo tồn** | Darwin Core (`Taxon Core`, `Occurrence Core`, `PreservedSpecimen`), GBIF DwC-A, IUCN Red List v3.1/2024, **FAIR** | `WIKI_SPECIES` (36 loài) & `WIKI_OBSERVATIONS` ánh xạ chuẩn DwC qua `WIKI_SCALE.DarwinCore`; `validateFAIR()` kiểm tra 4 tiêu chí `Findable`/`Accessible`/`Interoperable`/`Reusable`; `BR-02` ẩn nháp với `guest` và làm mờ `5×5 km` (`0.045°`) cho `VU/EN/CR`; `BR-18` ánh xạ 13 tỉnh WGS84 ↔ 5 đơn vị NQ 202/2025 + Tây Ninh; `BR-28` bắt buộc trích dẫn DOI |
| **2. Kiến trúc hệ thống & AIOps** | **ISO/IEC 42010** (5 Architectural Viewpoints), **SRE** | 5 góc nhìn kiến trúc: Context (ĐBSCL 13 tỉnh + đối tác GBIF/VQG), Multi-Plane Functional (5 Plane tách Control/Data), Information & DwC (48 bảng PG16 + EAV + Graph), Deployment Edge-Cloud (Jetson Orin Nano `E1–E10` + Server `.100`), Operational SRE (`WIKI_SCALE.Telemetry` SLI/SLO/Error Budget, Circuit Breaker `CLOSED`/`OPEN`/`HALF_OPEN`, `Idempotency Key` ring-buffer 100 khóa, Event Bus Multi-Plane) |
| **3. Giao diện & Trợ năng** | **WCAG 2.2 AA** & 5 UI Skills | Skip-link (`.skip`/`.skip-link`) khớp `main.id` hiện hữu trên 114/114 trang; focus trap Command Palette (`Ctrl+K`) & drawer; `aria-live="polite"`; vùng chạm `>= 44×44px`; bảng tương phản trên Palette 9 màu (`#0D6847`, `#161B19`, `#5A635E` trên nền sáng; `#FAF6ED`/`#FFFFFF` trên nền đậm); tắt chuyển động khi `prefers-reduced-motion` |
| **4. Bảo mật & Kiểm soát truy cập** | **OWASP ASVS L2**, RBAC + ABAC, **BR-06** | Tách 41 vai trò (`29 USER` vs `12 SYSTEM` theo `actorType`); chặn cứng `SYSTEM` duyệt khoa học và chặn tự duyệt/trùng vòng 1–2 cho mọi vai trò kể cả `director`; `AuditLog` hash chain (`prevHash` + `hash`); thoát XSS bằng `createElement` + `textContent` & `sanitizeHref`; tách Control Plane & Data Plane |

---

## 3. Kiến trúc Mở rộng Quy mô Hàng triệu Thực thể (R3 — Đồng bộ `window.WIKI_SCALE`)

Để mở rộng mượt mà từ bộ mẫu hiện hành lên **hàng triệu hồ sơ loài/taxon và hàng chục triệu bản ghi quan sát**, tài liệu đặc tả và `js/scale-engine.js` thống nhất 6 lớp kiến trúc:

1. **Data Modeling & Partitioning:** Tách `Taxon Core` (1M+ nút phân loại), phân vùng bảng `Observation` (10M+ bản ghi) theo năm và `unit2026` (`BR-18`), mở rộng thuộc tính sinh thái qua `EAV/JSONB` đánh chỉ mục `GIN`, lưu media theo content-addressed `SHA-256` trên `SeaweedFS S3`, và dùng 1 cột `pgvector` đánh `HNSW` cho mỗi miền RAG/Image.
2. **Search Engine:** Kết hợp `Inverted Index` + `Prefix Trie` (tiền xử lý tiếng Việt có/không dấu `fold`) với `Vector Hybrid RRF` (Reciprocal Rank Fusion) và sharding theo miền/ngôn ngữ (`WIKI_SCALE.SearchIndex`).
3. **Pagination & Virtualization:** Áp dụng **Keyset/Cursor Pagination** `O(1)` seek (loại bỏ `OFFSET` chậm ở trang sâu) kết hợp **DOM Windowing** (`WIKI_SCALE.VirtualGrid` với `IntersectionObserver` sentinel, giữ batch đầu tiên `>= computeResponsivePageSize()`).
4. **Taxonomic Graph Indexing:** Lưu cây phân loại bằng `Materialized Path` / `Closure Table` + đánh số **Euler Tour (`tin`/`tout`) & Binary Lifting LCA** (`WIKI_SCALE.TaxonGraph`: kiểm tra hậu duệ `O(1)`, tìm tổ tiên chung gần nhất `O(log H)`), liên thông đồ thị sinh thái GloBI 10M+ cạnh.
5. **GIS Spatial Aggregation & Privacy:** Chỉ mục không gian `PostGIS GIST` kết hợp gom cụm tile `S2/H3/Geohash` theo mức thu phóng (`zoom <= 7`: 5 đơn vị BR-18; `8..10`: 13 tỉnh; `>= 11`: ô lưới `5×5 km` / điểm đã redact) và **Server-Boundary `0.045°` cell snapping** (`WIKI_SCALE.SpatialGrid.snap5km` & `redactForRole`).
6. **Tiered Storage & Multi-Plane Ops:** Phân tầng lưu trữ **Hot** (`PostgreSQL 16 Primary` + `Valkey/Redis`), **Warm** (`Read Replicas` + `Timescale` partitions), **Cold** (`Parquet/Iceberg` trên `SeaweedFS S3`); giao tiếp bất đồng bộ qua **Transactional Outbox + Event Bus (`Kafka`/`NATS`) + DLQ**, bảo đảm Control Plane & AIOps vận hành độc lập khi Data Plane chịu tải cực đại.
