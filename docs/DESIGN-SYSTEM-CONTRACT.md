# Hợp Đồng Design System, `window.WIKI_SCALE`, `window.WIKI_STORE` & `window.WIKI_ICONS`

> Tài liệu chuẩn hóa lớp CSS, bộ icon SVG khoa học, lõi mở rộng quy mô `WIKI_SCALE`, lõi trạng thái liên trang `WIKI_STORE` và namespace dữ liệu `window.WIKI_*` dùng chung cho toàn bộ **114 Siêu Trang hoạt động + 55 trang chuyển hướng tương thích = 169 tệp HTML** của `wiki-dbscl-html-demo`.

---

## 1. Palette 9 màu bất biến & Kiểm định Tương phản WCAG 2.2 AA

Chỉ được phép sử dụng đúng 9 mã HEX sau trong `css/*.css`, `#tailwind-config` và `biosphere-wiki-gui-spec.html`:
`#0D6847` · `#188058` · `#52A882` · `#161B19` · `#5A635E` · `#FAF6ED` · `#FFFFFF` · `#E5DFD2` · `#C94040`.
Mọi sắc độ trung gian và Dark Mode 3 tầng dẫn xuất qua `color-mix(in srgb, ...)` và CSS custom properties.

### Bảng cặp màu chữ/nền đạt chuẩn WCAG 2.2 AA (`>= 4.5:1` chữ thường, `>= 3:1` chữ lớn & UI)

| Ngữ cảnh sử dụng | Màu chữ (`foreground`) | Màu nền (`background`) | Mức đạt chuẩn |
|---|---|---|---|
| Nội dung chính Light Mode | `#161B19` (`--ink`) | `#FAF6ED` / `#FFFFFF` | WCAG AAA (`> 14:1`) |
| Chữ phụ / chú thích Light Mode | `#5A635E` (`--muted`) | `#FFFFFF` / `#FAF6ED` | WCAG AA (`>= 5.5:1`) |
| Liên kết nhấn / tiêu đề nhấn Light | `#0D6847` (`--primary-strong`) | `#FAF6ED` / `#FFFFFF` | WCAG AA/AAA (`>= 6.3:1`) |
| Nút chính / Badge đậm / Cảnh báo | `#FFFFFF` / `#FAF6ED` | `#0D6847` / `#188058` / `#C94040` | WCAG AA (`>= 4.6:1`) |
| Nội dung chính Dark Mode | `#FAF6ED` | `#161B19` | WCAG AAA (`> 14:1`) |
| Điểm nhấn / focus ring Dark Mode | `#52A882` (`--accent`) | `#161B19` | WCAG AA (`>= 6.1:1`, dùng làm đường viền/focus hoặc chữ trên nền tối, **không** dùng `#52A882` làm chữ nhỏ trên nền `#FAF6ED`) |

---

## 2. Hợp đồng Lõi Mở rộng Quy mô (`js/scale-engine.js` — `window.WIKI_SCALE`)

Module thuần Vanilla JS (`0` phụ thuộc ngoài), nạp **sau `js/data.js`** và **trước `js/wiki-store.js` / `js/rbac-shell.js` / `js/omni-studio.js`**. Mọi lời gọi từ module khác bắt buộc dùng guard `if (window.WIKI_SCALE && ...)`.

1. **`WIKI_SCALE.DarwinCore` (Trụ cột 1 — Darwin Core / GBIF / IUCN / FAIR):**
   - `toDwCOccurrence(obs, role)`: Chuẩn hóa bản ghi quan sát sang trường DwC (`occurrenceID`, `basisOfRecord`, `scientificName`, `taxonID`, `decimalLatitude`, `decimalLongitude`, `coordinateUncertaintyInMeters`, `eventDate`, `stateProvince`, `recordedBy`, `license`, `informationWithheld`, `dataGeneralizations`). Với loài có `iucn` ∈ `{VU, EN, CR}` và `role` là `guest`/`member`, bắt buộc redact tọa độ qua `SpatialGrid.snap5km()` và điền `informationWithheld = "Tọa độ gốc bị ẩn theo BR-02 / IUCN"`.
   - `toDwCTaxon(sp)`: Chuẩn hóa hồ sơ loài sang DwC Taxon Core (`taxonID`, `scientificName`, `scientificNameAuthorship`, `kingdom`, `phylum`, `class`, `order`, `family`, `genus`, `nomenclaturalCode`, `bibliographicCitation`, `references`).
   - `validateFAIR(record)`: Kiểm tra 4 tiêu chí `Findable` (`taxonID`/`doi`), `Accessible` (`license` + `status`), `Interoperable` (`nomenCode` + `gbifKey`), `Reusable` (`provenance` + `modified`), trả về `{ score, passed, missing }`.

2. **`WIKI_SCALE.SpatialGrid` (Trụ cột 1 & R3 — GIS Grid Aggregation & Server-Boundary 5×5 km):**
   - `snap5km(lat, lng)`: Làm tròn tọa độ về tâm ô lưới chuẩn duy nhất **`0.045° × 0.045°`** (~5×5 km tại vĩ độ 8°–11°N ĐBSCL), trả về `{ cellId: 'G5K:' + qLat + ':' + qLng, lat: centerLat, lng: centerLng, uncertaintyM: 5000 }`. Khi `lat`/`lng` là `null`, `undefined` hoặc `NaN`, fallback an toàn về tâm ĐBSCL làm mờ (`10.00, 105.50`, `uncertaintyM: 5000`), tuyệt đối không sinh `NaN`.
   - `redactForRole(record, role)`: Tầng lọc biên an toàn (mô phỏng Server-Boundary): không bao giờ trả `rawLat`/`rawLng` cho `guest`/`member` khi loài thuộc `VU/EN/CR`.
   - `aggregateTiles(records, zoomLevel, role)`: Gom cụm điểm theo mức zoom (`zoom <= 7`: theo 5 đơn vị BR-18; `8..10`: theo 13 tỉnh cũ; `>= 11`: theo ô lưới `5×5 km` / điểm cụ thể sau khi đã redact) phục vụ render hàng triệu điểm theo bounding box.

3. **`WIKI_SCALE.SearchIndex` (R3 — Inverted Index + Prefix Trie + Keyset/Cursor Pagination):**
   - `createIndex(items, fieldExtractor)`: Chuẩn hóa tiếng Việt có dấu/không dấu (`fold`), tách token và tiền tố (prefix `>= 2` ký tự), lưu inverted posting lists đã sắp xếp.
   - `query(index, { q, filters, sortBy, cursor, limit })`: Giao posting lists `O(k)`, áp bộ lọc facet (`group`, `province`, `unit2026`, `iucn`, `season`), trả về `{ items, nextCursor, totalMatched, elapsedMs }` theo **Keyset/Cursor Pagination** (mặc định `limit = 24`).

4. **`WIKI_SCALE.VirtualGrid` (R3 — DOM Windowing / Incremental Virtualization):**
   - `mount(container, { totalCount, getItemsRange, renderCard, batchSize })`: Kết hợp Cursor Pagination + `IntersectionObserver` sentinel / windowed batching để mount dần DOM khi cuộn trang.
   - **Tương thích `check_50_screens.py`:** Trên `pages/explore.html`, `VirtualGrid` gắn vào `#omni-explore-grid` với batch đầu tiên `>= computeResponsivePageSize()` (12–36 card theo viewport) và không làm giảm số card render ban đầu của `#explore-grid` (bảo đảm `>= 10 cột` trên 5K/8K).

5. **`WIKI_SCALE.TaxonGraph` (R3 — Cây phân loại & LCA `O(1)` / `O(log H)`):**
   - `build(speciesList)`: Dựng cây phân loại 7 bậc (`Biota → Kingdom → Phylum → Class → Order → Family → Genus → Species`), đánh số Euler Tour (`tin`, `tout`), độ sâu `depth` và bảng nâng nhị phân `up[][]` (`Binary Lifting`).
   - `lca(idA, idB)`: Trả về nút tổ tiên chung gần nhất (`rank`, `name`, `latin`, `depth`) trong `O(log H)`.
   - `isDescendant(ancestorId, nodeId)`: Kiểm tra quan hệ bao hàm nhánh trong `O(1)` (`tin[anc] <= tin[node] && tout[node] <= tout[anc]`).

6. **`WIKI_SCALE.Telemetry` (Trụ cột 2 — ISO/IEC 42010 & SRE):**
   - Bộ đếm SLI/SLO tại client (`recordLatency(op, ms)`, `getSLOStats()` tính `p50`, `p95`, `errorRate`, `budgetRemaining`), RingBuffer tối đa 100 sự kiện tránh tràn `localStorage`, và Circuit Breaker chuẩn 3 trạng thái (`CLOSED` / `OPEN` / `HALF_OPEN`) đồng bộ với `WIKI_OMNI`.

---

## 3. Lõi State & Workflow liên trang (`js/wiki-store.js` — `window.WIKI_STORE`)

- **Lưu trữ**: `localStorage['wiki_dbscl_store_v3']`.
- **Sự kiện**: Tự động phát `CustomEvent('wiki:storechange')` và tương thích `CustomEvent('wiki:rolechange')` trên `window` và `document`.
- **API & Quy tắc an toàn mới chuẩn hóa:**
  - `getCurrentUser()` — đọc `WIKI_ROLES.getPersona()` cấp `userId` duy nhất theo `persona.id` và gắn `actorType: 'USER' | 'SYSTEM'` (tách 12 service principal khỏi hồ sơ người thật).
  - `isApprovedStatus(status)` & `getStatusLabel(status)` — chấp nhận mã nội bộ `'DaDuyet'` hoặc nhãn cũ, luôn hiển thị tiếng Việt chuẩn có dấu cách (`"Đã duyệt"`, `"Chờ duyệt vòng 1"`, `"Chờ duyệt vòng 2"`, `"Bản nháp"`, `"Từ chối"`).
  - `getVisibleObservations(role)` — thực thi **BR-02** (`guest` chỉ nhận bản ghi đã duyệt).
  - `maskCoordinates(obs, role)` — gọi `WIKI_SCALE.SpatialGrid.snap5km` (bước lưới chuẩn `0.045°` = `5×5 km`, an toàn với `null`/`undefined`/`NaN`) cho loài IUCN `VU/EN/CR` khi `role` là `guest` hoặc `member`.
  - `submitObservation(payload)` & `reviewObservation(id, { approve, note, idempotencyKey })` — hỗ trợ **Idempotency Key** (ring-buffer tối đa 100 khóa gần nhất trả `{ ok: true, deduplicated: true }` nếu lặp); trong `reviewObservation()`, **chặn cứng `actorType === 'SYSTEM'`**, cấm tự duyệt (`submittedBy === user.userId`) và cấm trùng vòng 1–2 (`reviewer1Id === user.userId`) cho **mọi vai trò kể cả `director`** (**BR-06**); cộng `+10đ` idempotent vào `pointLedger` và tự tính cấp (`0/25/100/250/500`) + huy hiệu.
  - `addAudit(entry)` — ghi **AuditLog hash chain** (`prevHash` + `hash` deterministic fingerprint) chống sửa xóa nhật ký.
  - `toggleWatchlist(speciesId)` — trả về `{ ok, added, watchlist }` (tối đa 50 loài; caller kiểm tra `res && res.added`), `addToCollection(item)` (tối đa 20 tìm kiếm đã lưu), `addFieldNote(noteObj)` (C-08).
  - `recordQuizResult`, `toggleDiscussionVote`, `addDiscussionReply`, `toggleExpeditionJoin`, `setAchievementsPublic`, `rotateApiKey`, `revokeSession`, `toggleBan`, `pushNotification`, `markNotificationRead`, `resetDemoData`, `subscribe`.

---

## 4. Bộ SVG Icon, Đồ họa Khoa học & An toàn Trình duyệt (`js/illustrations.js`, `js/rbac-shell.js`)

- **`window.WIKI_ICONS`** (0 emoji thô làm icon UI): `WIKI_ICONS.get/render/create/speciesIconName` với 25+ icon SVG (`insect`, `plant`, `fungus`, `enemy`, `flame`, `microscope`, `shield`, `jetson`, `award`, `compass`, `leaf`, `droplet`, `mapPin`, `book`, `database`, `lock`, `check`, `alert`, `sparkles`, `radar`, `dna`, `camera`, `chart`, `users`, `search`).
- **`window.WIKI_ART`:** `mekongMapSVG`, `mountInteractiveMekongMap`, `heatmapSVG`, `radarSVG`, `confusionMatrixSVG`, `speciesSVG`, `habitatSVG`, `ecoWebSVG`, `aiVisionSVG`, `darwinCoreSVG`, `knowledgeGraphSVG`, `phylogenyTreeSVG`, `jetsonEdgeSVG`, `certificateSealSVG`.
- **An toàn OWASP ASVS L2 & WCAG 2.2 AA (`js/rbac-shell.js`):**
  - `escapeHTML` & `sanitizeHref` (chỉ cho phép đường dẫn tương đối, `#`, `http://`, `https://`; chặn tuyệt đối `javascript:`, `data:`).
  - Skip-link nhận diện cả `a.skip` và `a.skip-link`, giữ nguyên `main.id` hiện hữu trên 114 Siêu Trang (chỉ gán `id="main-content"` khi `<main>` chưa có `id`).
  - Focus trap đầy đủ cho Command Palette (`Ctrl+K` bao gồm `[data-cmd-plane]`), Species Drawer và Self-Healing Control Drawer; `aria-live="polite"` cho bộ lọc/tìm kiếm; vùng chạm tối thiểu `44×44px` trên mobile/touch.

---

## 5. Dữ liệu Chuẩn hóa Quốc tế (`js/data.js`)

- `WIKI_SPECIES` (36 loài ĐBSCL): đầy đủ trường DwC/IUCN/DOI (`kingdom`, `phylum`, `className`, `scientificNameAuthorship`, `taxonID`, `gbifKey`, `nomenCode`, `doi`, `license`, `modified`, `sensitiveTaxon`).
- `WIKI_PROVINCES` (13 tỉnh WGS84): có trường `unit2026` ánh xạ 5 đơn vị vùng lõi NQ 202/2025 + Tây Ninh liên kết (**BR-18**).
- `WIKI_OBSERVATIONS` (24), `WIKI_MEDIA` (18), `WIKI_HERBARIUM` (10 chuẩn `PreservedSpecimen` kèm `status`), `WIKI_EDITORIAL` (10 bài đầy đủ DOI chuẩn **BR-28**), `WIKI_SCHEMA_TABLES` (48 bảng PG16), `WIKI_BR_RULES` (30 luật `BR-01..BR-30`), `WIKI_PROTECTED_AREAS` (7 VQG/KBT), `WIKI_NATURAL_ENEMIES` (12), `WIKI_IPM_PROTOCOLS` (10), `WIKI_RICE_CALENDAR` (3), `WIKI_SALINITY_MATRIX` (13×12), `WIKI_DICHOTOMOUS_KEY`, `WIKI_YOLO_BENCHMARK`, `WIKI_RAG_EVAL`, `WIKI_ETL_PIPELINE`, `WIKI_THESIS_DEFENSE`, `WIKI_COMMUNITY_EXTRA`.

---

## 6. CSS Classes Chuẩn & Quy ước Selector Trọng điểm

- **Bento & Layout:** `.bento-12` (`.bento-lead`, `.bento-tile`, `.bento-span-3..12`), `.bento-grid`, `.bento-grid-4`, `.ds-split-sidebar`, `.ds-page-hero`, `.ds-breadcrumb`, `.wiki-container`, `.skip` / `.skip-link`.
- **Omni-Shell 3.0 & Super-Hub:** `.omni-context-bar`, `.omni-control-drawer`, `.omni-superhub-tabs`, `#omni-explore-grid`.
- **Ask Studio (`pages/ask.html`, `css/ask-studio.css`):** Toàn bộ prefix **`#ask-*` / `.ask-*`** (`#ask-workspace`, `#ask-sidebar`, `#ask-new-chat`, `#ask-new-btn`, `#ask-export-md`, `#ask-thread-list`, `#ask-welcome`, `#ask-messages`, `#ask-canvas`, `#ask-input`, `#ask-attach-tray`, `#ask-model-select` với giá trị `biosphere-rag` / `yolo-vision` / `ipm-advisor`).
- **Tải Dataset (`pages/data.html#tab-download`, `css/dataset-download.css`):** `#dataset-download` (`#pack-filters`, `#pack-list`, `.pack-summary`, `#pack-zip`, `#pack-selected`, `#pack-status`, `#pack-empty`).
- **Cards, KPI, Ring & Workflow:** `.ds-card`, `.bento-card`, `.ds-kpi`, `.ds-ring` (`--ring-pct`), `.ds-workflow-pill`, `.ds-icon`, `.ds-btn` (`--secondary/--ghost/--danger/--sm`), `.ds-chip`, `.ds-badge`, `.ds-tabs`/`.ds-tab`, `.ds-segmented`/`.ds-seg-btn`, `.ds-table-wrap`/`.ds-table`, `.ds-modal-backdrop`/`.ds-modal`, `.ds-drawer-backdrop`/`.ds-drawer`.
