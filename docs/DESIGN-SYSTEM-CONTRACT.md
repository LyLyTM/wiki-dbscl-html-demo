# Hợp Đồng Design System, `window.WIKI_STORE` & `window.WIKI_ICONS` (Đợt 3 · 168 Trang)

> Tài liệu chuẩn hóa lớp CSS, bộ icon SVG khoa học, lõi trạng thái liên trang `WIKI_STORE` và namespace dữ liệu `window.WIKI_*` dùng chung cho toàn bộ **168 trang** của `wiki-dbscl-html-demo`.

## 1. Palette 9 màu bất biến (`tools/check.py`)
Chỉ được phép sử dụng đúng 9 mã HEX sau trong `css/*.css` và `#tailwind-config`:
`#0D6847` · `#188058` · `#52A882` · `#161B19` · `#5A635E` · `#FAF6ED` · `#FFFFFF` · `#E5DFD2` · `#C94040`.
Mọi sắc độ trung gian và Dark Mode 3 tầng dẫn xuất qua `color-mix(in srgb, ...)` và CSS custom properties.

## 2. Lõi State & Workflow liên trang (`js/wiki-store.js` — `window.WIKI_STORE`)
- **Lưu trữ**: `localStorage['wiki_dbscl_store_v3']`.
- **Sự kiện**: Tự động phát `CustomEvent('wiki:storechange')` và tương thích `CustomEvent('wiki:rolechange')` trên `window` và `document`.
- **API chuẩn**:
  - `getState()` — trả về bản sao trạng thái hiện tại (`observations`, `watchlist`, `collections`, `fieldNotes`, `achievements`, `notifications`, `auditLog`, `apiKeys`, `sessions`, `banList`, `quizStats`, `expeditions`, `discussions`).
  - `getVisibleObservations(role)` — thực thi **BR-02** (`guest` chỉ nhận `DaDuyet`).
  - `maskCoordinates(obs, role)` — tự động làm mờ tọa độ lưới **5×5 km** đối với loài IUCN `VU/EN/CR` khi `role` là `guest` hoặc `member`.
  - `submitObservation(payload)` — tạo nháp `Nhap` hoặc gửi duyệt 4 mắt `ChoDuyet1`, ghi `auditLog` & `notifications`.
  - `reviewObservation(id, { approve, note })` — thực thi **BR-06** (chặn tự duyệt nếu `submittedBy === currentUser.userId` hoặc vòng 2 trùng vòng 1), chuyển `ChoDuyet1 → ChoDuyet2 → DaDuyet`, cộng `+10đ` idempotent vào `pointLedger` và tự tính cấp (`0/25/100/250/500`) + huy hiệu.
  - `toggleWatchlist(speciesId)` (tối đa 50 loài), `addToCollection(item)` (tối đa 20 tìm kiếm đã lưu), `addFieldNote(noteObj)` (C-08).
  - `recordQuizResult({ group, correct, speciesId })`, `toggleDiscussionVote(id)`, `addDiscussionReply(id, text, doiRef)`, `toggleExpeditionJoin(id)`, `setAchievementsPublic(val)`.
  - `rotateApiKey(idOrPayload, 'create'|'rotate'|'revoke')`, `revokeSession(id|'others')`, `toggleBan(banKey, payload)`, `addAudit(entry)`, `pushNotification(notif)`, `markNotificationRead(id)`, `resetDemoData()`, `subscribe(fn)`.

## 3. Bộ SVG Icon & Đồ họa Khoa học (`js/illustrations.js`)
- **`window.WIKI_ICONS`** (KHÔNG dùng emoji hệ điều hành):
  - `WIKI_ICONS.get(name, size)` / `WIKI_ICONS.render(name, size)` / `WIKI_ICONS.create(name, size)` / `WIKI_ICONS.speciesIconName(sp)`.
  - Các icon sẵn có: `insect`, `plant`, `fungus`, `enemy`, `flame`, `microscope`, `shield`, `jetson`, `award`, `compass`, `leaf`, `droplet`, `mapPin`, `book`, `database`, `lock`, `check`, `alert`, `sparkles`, `radar`, `dna`, `camera`, `chart`, `users`, `search`.
- **`window.WIKI_ART`**:
  - `mekongMapSVG({ selectedProvince, counts })` & `mountInteractiveMekongMap(container, { selectedProvince, counts, onSelect })` — bản đồ Vector 13 tỉnh ĐBSCL click/Enter chọn tỉnh.
  - `heatmapSVG(rows, cols, matrix, opts)` — biểu đồ nhiệt 9 màu (P84 Xâm nhập mặn 13×12).
  - `radarSVG(axes, series, opts)` — biểu đồ radar dịch hại / đa dạng sinh học (P88, P90).
  - `confusionMatrixSVG(labels, matrix, opts)` — ma trận nhầm lẫn YOLOv12-Insect20 (P103).
  - `speciesSVG`, `habitatSVG`, `ecoWebSVG`, `aiVisionSVG`, `darwinCoreSVG`, `knowledgeGraphSVG`, `phylogenyTreeSVG`, `jetsonEdgeSVG`, `certificateSealSVG`.

## 4. Dữ liệu Mở rộng Đợt 3 (`js/data.js`)
- `WIKI_SCHEMA_TABLES`: 48 bảng PostgreSQL 16 (nhóm A–I + `UserRole`).
- `WIKI_BR_RULES`: 30 luật nghiệp vụ `BR-01..BR-30` (bao gồm `BR-18` ánh xạ 13 tỉnh ↔ 5 đơn vị NQ 202/2025).
- `WIKI_PROTECTED_AREAS`: 7 VQG & KBT ĐBSCL.
- `WIKI_NATURAL_ENEMIES` (12 thiên địch), `WIKI_IPM_PROTOCOLS` (10 cây ký chủ), `WIKI_RICE_CALENDAR` (3 vụ lúa), `WIKI_SALINITY_MATRIX` (13×12), `WIKI_DICHOTOMOUS_KEY`.
- `WIKI_YOLO_BENCHMARK` (Server EXP-002 `97.83%` vs Jetson EXP-003 `96.34% · 192 FPS` + RYNAN 6/2025), `WIKI_RAG_EVAL`, `WIKI_ETL_PIPELINE`, `WIKI_THESIS_DEFENSE`, `WIKI_COMMUNITY_EXTRA`.

## 5. CSS Classes Chuẩn
- Bento & Layout: `.bento-12` (`.bento-lead`, `.bento-tile`, `.bento-span-3..12`), `.bento-grid`, `.bento-grid-4`, `.ds-split-sidebar`, `.ds-page-hero`, `.ds-breadcrumb`, `.wiki-container`.
- Cards, KPI, Ring & Workflow: `.ds-card`, `.bento-card`, `.ds-kpi`, `.ds-ring` (`--ring-pct`), `.ds-workflow-pill`, `.ds-icon`.
- Controls & Overlays: `.ds-btn` (`--secondary/--ghost/--danger/--sm`), `.ds-chip`, `.ds-badge`, `.ds-tabs`/`.ds-tab`, `.ds-segmented`/`.ds-seg-btn`, `.ds-table-wrap`/`.ds-table`, `.ds-modal-backdrop`/`.ds-modal`, `.ds-drawer-backdrop`/`.ds-drawer`.
