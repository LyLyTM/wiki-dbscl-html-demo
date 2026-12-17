# Hợp Đồng Design System & `window.WIKI_*` API (P01–P80)

> Tài liệu chuẩn hóa lớp CSS, thành phần UI và namespace dữ liệu/tiện ích JS dùng chung cho toàn bộ **83 trang** của `wiki-dbscl-html-demo`.

## 1. Palette 9 màu bất biến (`tools/check.py`)
Chỉ được phép sử dụng đúng 9 mã HEX sau trong `css/*.css` và `#tailwind-config`:
`#0D6847` · `#188058` · `#52A882` · `#161B19` · `#5A635E` · `#FAF6ED` · `#FFFFFF` · `#E5DFD2` · `#C94040`.
Mọi sắc độ trung gian và Dark Mode dẫn xuất qua `color-mix(in srgb, ...)` và CSS custom properties.

## 2. CSS Classes Chuẩn (`css/tokens.css`, `fluid.css`, `components.css`, `pages.css`, `stitch-bridge.css`)
- **Bento & Layout**:
  - `.bento-12` (lưới 12 cột tự gập 1 cột ở `<= 640px`), `.bento-lead` (`span 7 / row 2`), `.bento-tile` (`span 5`), `.bento-span-3`, `.bento-span-4`, `.bento-span-5`, `.bento-span-6`, `.bento-span-7`, `.bento-span-8`, `.bento-span-12`, `.bento-grid`, `.bento-grid-4`, `.ds-split-sidebar` (filter rail 290px + main).
  - `.wiki-container`, `.wiki-grid-auto`, `.wiki-grid-dense`, `.ds-page-hero`, `.ds-breadcrumb`.
- **Cards & KPI**:
  - `.ds-card`, `.ds-card.is-interactive`, `.bento-card`, `.bento-card--accent`, `.ds-kpi` + `.ds-kpi-val` + `.ds-kpi-label`.
- **Buttons (`>= 44px`, `:active scale(0.97)`)**:
  - `.ds-btn`, `.ds-btn-secondary`, `.ds-btn-ghost`, `.ds-btn-danger`, `.ds-btn-sm`.
- **Badges & Chips**:
  - `.ds-badge`, `.ds-badge--accent`, `.ds-badge--danger`, `.ds-badge--solid`, `.ds-badge--neutral`, `.ds-badge--mono`.
  - `.ds-chip` (`[aria-pressed="true"]` hoặc `.is-active`).
- **Tables, Tabs, Forms**:
  - `.ds-table-wrap` + `.ds-table`.
  - `.ds-tabs` + `.ds-tab` (`[aria-selected="true"]`), `.ds-segmented` + `.ds-seg-btn`.
  - `.ds-field`, `.ds-input`, `.ds-select`, `.ds-textarea`.
- **Overlays & Domain Components**:
  - `.ds-modal-backdrop` + `.ds-modal`, `.ds-drawer-backdrop` + `.ds-drawer` (hỗ trợ `[data-modal-open]`, `[data-modal-close]`, `[data-drawer-open]`, `[data-drawer-close]`, phím `Escape`).
  - `.ds-progress` + `.ds-progress-bar`, `.ds-empty`, `.ds-kbd`, `.ds-timeline` + `.ds-timeline-item`.
  - `.ds-graph-stage` (P49/P50), `.ds-certificate-frame` (P60/P61), `.ds-quiz-option` (`.is-correct` / `.is-wrong`, P66/P67), `.ds-chat-shell` + `.ds-chat-feed` + `.ds-chat-msg` (`.is-user` / `.is-refused`, P70).

## 3. JavaScript Namespace (`window.WIKI_*`)
- `window.WIKI_SPECIES`: 18 loài mẫu đầy đủ `id`, `code`, `name`, `latin`, `group`, `order`, `family`, `genus`, `habitat`, `seasons`, `provinces`, `iucn`, `role`, `desc`, `morphology`, `ecology`, `image`.
- `window.WIKI_STATS`: Số liệu tổng quan (`species: 2000`, `rankNodes: 2133`, `occurrences: 8994`, `edgesTotal: 46157`, `documents: 3873`, `media: 1890`).
- `window.WIKI_PROVINCES`: 13 tỉnh thành ĐBSCL kèm tọa độ WGS84 và sinh cảnh.
- `window.WIKI_KNOWLEDGE_GRAPH`: `{ relationCounts, nodes, edges, genealogyTree, lifeStages, backboneMatches, speciesEcology }`.
- `window.WIKI_OBSERVATIONS`: Quan sát SD-2 (kèm cờ `sensitiveBlurred` 5×5 km cho IUCN VU/EN/CR).
- `window.WIKI_MEDIA`: Thư viện Media SD-4 (`image`, `audio`, `model3d`, `viewAngle`, `embeddingDims`).
- `window.WIKI_HERBARIUM`: Tiêu bản Herbarium (bao gồm mẫu thiếu trường để hiển thị `"Chưa có dữ liệu trong hệ thống"`).
- `window.WIKI_ACHIEVEMENTS`: `{ scoringRules, tiers, badges, leaderboard, ledgerSample }`.
- `window.WIKI_CERTIFICATES`: `{ alphabetNote, issued, gratitudeMilestones }`.
- `window.WIKI_COLLECTIONS_DEFAULTS`: `{ maxWatchlist: 50, maxSavedSearches: 20, defaultWatchlistIds, defaultSavedSearches }`.
- `window.WIKI_NOTEBOOK_SAMPLES`: `{ quotaPerDay: 50, items }`.
- `window.WIKI_QUIZ_BANK`: Câu hỏi trắc nghiệm 10 nhóm chuyên đề từ `NGAN-HANG-1000-CAU-HOI.md`.
- `window.WIKI_EDITORIAL`: Bài nghiên cứu Tòa soạn Tạp chí Mekong.
- `window.WIKI_EXPERTS`: Danh bạ chuyên gia & trạm thực địa ĐBSCL.
- `window.WIKI_RAG_KB`: Tri thức RAG có trích dẫn nguồn nội bộ + DOI.
- `window.WIKI_JETSON`: `{ modelVersion, rateLimitPerMin, lowConfidenceThreshold, endpoints (E1..E10), errorCodes (15 mã), devices, apiKeys }`.
- `window.WIKI_DOCUMENTS`: Thư viện tài liệu DOI tuân thủ BR-28.
- `window.WIKI_SECURITY_ADMIN`: `{ ssoClients, sessions, moderationBans, infraStatus }`.
- `window.WIKI_MANIFEST`: Đã đăng ký đủ 83 trang (`P01..P80`, `S01..S03`) và 17 `PageFunctions`.
- `window.WIKI_SHELL`: `href`, `getCurrentRole`, `toggleTheme`, `setTheme`, `getA11y`, `setA11y`, `openCommandPalette`, `closeCommandPalette`, `showToast`, `enforceAccess`, `refresh`.
- `window.WIKI_UI`: `{ el, foldText, toast, copy, openModal, closeModal }`.
- `window.WIKI_ART`: `mekongMapSVG`, `speciesSVG`, `habitatSVG`, `ecoWebSVG`, `aiVisionSVG`, `darwinCoreSVG`, `knowledgeGraphSVG`, `phylogenyTreeSVG`, `jetsonEdgeSVG`, `certificateSealSVG`.
