// Lõi RBAC + ABAC 5 bảng cho Biosphere Wiki ĐBSCL (Kiến trúc Zero-Load Navigation)
// 5 bảng mô phỏng: Pages, Roles, RolePages, UserRoles, PageFunctions
// Hỗ trợ lưu cấu hình ghi đè tại localStorage ('wiki_rbac_overrides_v1') để kiểm thử trực tiếp trên pages/rbac-matrix.html
(function () {
  var OVERRIDES_KEY = 'wiki_rbac_overrides_v1';

  // Kiến trúc Khung Multi-Plane & Autonomous: 5 Plane / 10 nhóm con (114 Siêu Trang hoạt động + 55 trang chuyển hướng = 169 tệp)
  var MENU_DOMAINS = [
    {
      id: 'external',
      label: 'Người dùng',
      shortLabel: 'Người dùng',
      icon: 'public',
      groups: [
        'Cổng Khám phá & Cộng đồng',
        'Tài khoản, Hồ sơ & Cá nhân'
      ]
    },
    {
      id: 'security',
      label: 'Bảo mật',
      shortLabel: 'Bảo mật',
      icon: 'verified_user',
      groups: [
        'Zero-Trust Auth & Cổng API',
        'Policy Engine & Audit Log'
      ]
    },
    {
      id: 'data',
      label: 'Dữ liệu',
      shortLabel: 'Dữ liệu',
      icon: 'database',
      groups: [
        'Lõi Tri thức Sinh học & Bản đồ',
        'ChatBot AI, Dataset & Event Bus'
      ]
    },
    {
      id: 'observability',
      label: 'Giám sát',
      shortLabel: 'Giám sát',
      icon: 'monitoring',
      groups: [
        'Telemetry, Hạ tầng & Cảm biến',
        'Cảnh báo Bất thường & Tự chữa lành'
      ]
    },
    {
      id: 'control',
      label: 'Điều hành',
      shortLabel: 'Điều hành',
      icon: 'tune',
      groups: [
        'Backoffice, Kiểm duyệt & Quản trị',
        'Platform, GitOps & Phát hành'
      ]
    }
  ];

  // Siêu dữ liệu Kiến trúc Multi-Plane & Autonomous (Sơ đồ Mermaid, 4 Nguyên tắc, Lộ trình 3 Nấc)
  var MULTI_PLANE_META = {
    mermaid: [
      'flowchart TB',
      '    subgraph Users["1. External / User Layer"]',
      '        U["User / Merchant / Partner"]',
      '    end',
      '',
      '    subgraph Sec["2. Security & Governance Plane"]',
      '        GW["API Gateway & Zero-Trust Auth"]',
      '        POL["Policy Engine (ABAC / ReBAC)"]',
      '        AUD["Immutable Audit Log"]',
      '    end',
      '',
      '    subgraph Data["3. Data Plane (Core Business)"]',
      '        SVC["Core Services / Modular Monolith"]',
      '        EVT["Event Bus (Kafka / NATS)"]',
      '        DB["Primary DB + Cache + Read Replica"]',
      '    end',
      '',
      '    subgraph Obs["4. Observability & AIOps (Self-Healing)"]',
      '        TEL["Logs / Metrics / Traces"]',
      '        DET["Anomaly Detection & Rules"]',
      '        ACT["Auto-Remediation (Rollback / Failover / Scale)"]',
      '    end',
      '',
      '    subgraph Ctrl["5. Control & Platform Plane"]',
      '        ADM["Backoffice / Admin Console"]',
      '        IDP["GitOps / Feature Flags / Canary"]',
      '    end',
      '',
      '    U --> GW --> POL --> SVC',
      '    SVC --> DB',
      '    SVC --> EVT',
      '    EVT --> TEL',
      '    SVC --> TEL',
      '    TEL --> DET --> ACT',
      '    ACT -->|"Tự cô lập / Scale / Rollback"| SVC',
      '    Ctrl -->|"Cấu hình / Bật tắt tính năng"| POL',
      '    Ctrl -->|"Triển khai & Điều phối"| SVC',
      '    GW --> AUD',
      '    Ctrl --> AUD'
    ].join('\n'),
    planes: [
      { id: 'external', code: 'P1', title: '1. Người dùng (External)', nodes: ['Cộng đồng / Cộng tác viên / Đối tác'], summary: 'Cổng khám phá cộng đồng, giáo dục STEM, diễn đàn đồng thuận và không gian cá nhân.' },
      { id: 'security', code: 'P2', title: '2. Bảo mật & Quản trị (Security)', nodes: ['API Gateway & Zero-Trust Auth', 'Policy Engine (ABAC / ReBAC)', 'Immutable Audit Log'], summary: 'Xác thực OTP/OIDC, quản lý khóa API, phân quyền tập trung Policy-as-Code và Audit Log bất biến.' },
      { id: 'data', code: 'P3', title: '3. Lõi Dữ liệu (Data Plane)', nodes: ['Core Services / Modular Monolith', 'Event Bus (Kafka / NATS)', 'Primary DB + Cache + Read Replica'], summary: 'Lõi tri thức 36 loài, bản đồ ĐBSCL 2026, ChatBot AI, đường ống ETL & dữ liệu mở Darwin Core.' },
      { id: 'observability', code: 'P4', title: '4. Giám sát & Tự chữa lành (AIOps)', nodes: ['Logs / Metrics / Traces', 'Anomaly Detection & Rules', 'Auto-Remediation (Rollback / Failover / Scale)'], summary: 'Giám sát Jetson Edge, SLA hạ tầng, cảnh báo dịch hại bất thường, sao lưu & trang lỗi tự phục hồi.' },
      { id: 'control', code: 'P5', title: '5. Điều khiển & Nền tảng (Control)', nodes: ['Backoffice / Admin Console', 'GitOps / Feature Flags / Canary'], summary: 'Bảng điều khiển quản trị tách biệt, kiểm duyệt 4 mắt, phát hành phiên bản và cấu hình nền tảng.' }
    ],
    principles: [
      { id: 'split-plane', num: '01', title: 'Tách rạch ròi Control Plane và Data Plane', summary: 'Khi nghiệp vụ người dùng bị chậm hoặc sập, trang quản trị/giám sát vẫn sống độc lập để xử lý. Không đặt API admin chung cụm với API user.', links: [{ label: 'Control Console', route: 'pages/portal.html' }, { label: 'Trạng thái SLA', route: 'pages/system-status.html' }] },
      { id: 'event-driven', num: '02', title: 'Event-Driven làm xương sống', summary: 'Mọi hành động quan trọng đẩy qua Event Bus / Outbox để phân tích, cảnh báo và tự chữa lành chỉ nghe lén luồng sự kiện mà không làm chậm luồng chính.', links: [{ label: 'Webhook & Event Bus', route: 'pages/webhooks-integrations.html' }, { label: 'ETL Pipeline', route: 'pages/etl-pipeline.html' }] },
      { id: 'policy-as-code', num: '03', title: 'Policy-as-Code & Zero Trust', summary: 'Gom toàn bộ luật phân quyền ABAC/ReBAC (OPA / OpenFGA) về một chỗ thay vì hardcode rải rác; ghi Immutable Audit Log cho mọi thao tác nhạy cảm.', links: [{ label: 'Ma trận RBAC+ABAC', route: 'pages/rbac-matrix.html' }, { label: 'Audit Log bất biến', route: 'pages/audit-log.html' }] },
      { id: 'self-healing', num: '04', title: 'Contract cho Self-Healing', summary: 'Thiết kế sẵn tay cầm tự điều khiển: Health Check chuẩn, Feature Flag tắt nóng trong 1 giây, Circuit Breaker chống sập dây chuyền và Idempotency Key.', links: [{ label: 'BR Compliance Lab', route: 'pages/br-compliance-lab.html' }, { label: 'Sao lưu & Khôi phục', route: 'pages/backup.html' }] }
    ],
    mergedClusters: [{"id": "Cụm 1", "targetCode": "P14", "targetRoute": "pages/ask.html", "title": "ChatBot AI & Diễn đàn", "merged": ["P15", "P147"]}, {"id": "Cụm 2", "targetCode": "P06", "targetRoute": "pages/taxonomy.html", "title": "Taxonomy Studio 3.0", "merged": ["P49", "P140", "P125"]}, {"id": "Cụm 3", "targetCode": "P07", "targetRoute": "pages/map.html", "title": "Bản đồ ĐBSCL 2026", "merged": ["P141"]}, {"id": "Cụm 4", "targetCode": "P30", "targetRoute": "pages/learn.html", "title": "Học viện Sinh học & Quiz", "merged": ["P66", "P67", "P107", "P108", "P109"]}, {"id": "Cụm 5", "targetCode": "P104", "targetRoute": "pages/field-trips.html", "title": "Hành trình Khảo sát Thực địa", "merged": ["P105", "P106"]}, {"id": "Cụm 6", "targetCode": "P63", "targetRoute": "pages/collections.html", "title": "Không gian Lưu trữ Cá nhân", "merged": ["P64", "P110", "P111"]}, {"id": "Cụm 7", "targetCode": "P35", "targetRoute": "pages/species-edit.html", "title": "Trung tâm Biên tập Đóng góp", "merged": ["P99", "P101", "P93"]}, {"id": "Cụm 8", "targetCode": "P19/P22/P25/P45", "targetRoute": "pages/login.html", "title": "Zero-Trust Auth 4 cổng chuẩn", "merged": ["P20", "P21", "P23", "P24", "P26", "P27", "P44", "P46", "P47", "P48"]}, {"id": "Cụm 9", "targetCode": "P16/P114", "targetRoute": "pages/data.html", "title": "Kho Dữ liệu Mở & ETL", "merged": ["P116", "P165", "P115"]}, {"id": "Cụm 10", "targetCode": "P39/P118", "targetRoute": "pages/review.html", "title": "Kiểm duyệt & Báo cáo", "merged": ["P88", "P89", "P119"]}],
    roadmap: [
      { stage: 1, title: 'Nấc 1 — Nền móng sạch', subtitle: 'Modular Monolith + Observability', desc: 'Chia module rõ ràng, tách riêng Backoffice Admin, gắn sẵn OpenTelemetry (Logs/Metrics/Traces) và Feature Flag.' },
      { stage: 2, title: 'Nấc 2 — Tách Plane & Tự động hóa', subtitle: 'Event-Driven + GitOps', desc: 'Đưa Event Bus vào, tách hẳn Control Plane & Security Gateway, áp dụng Canary Release (1% → 10% → 100%) và Auto-scaling.' },
      { stage: 3, title: 'Nấc 3 — Tự trị hoàn toàn', subtitle: 'AIOps & Self-Healing', desc: 'Xây rule tự chữa lành (tự rollback, tự failover), thêm Shadow Traffic kiểm thử ngầm và Chaos Testing định kỳ.' }
    ]
  };


  // Lớp trình bày điều hướng cho giao diện cuối: hai không gian rõ ràng,
  // dùng chung lõi dữ liệu/quyền hiện có và không đổi logic nghiệp vụ.
  var NAV_SPACES = [
    {
      id: 'use',
      label: 'Sử dụng',
      description: 'Tra cứu loài, bản đồ, nhận diện ảnh, đóng góp, cộng đồng và tài khoản của bạn.',
      icon: 'eco',
      sections: [
        { id: 'lookup', label: 'Tra cứu loài & tri thức', icon: 'travel_explore' },
        { id: 'map', label: 'Bản đồ & thực địa', icon: 'map' },
        { id: 'identify', label: 'Nhận diện & hỏi đáp', icon: 'photo_camera' },
        { id: 'contribute', label: 'Đóng góp', icon: 'add_a_photo' },
        { id: 'community', label: 'Cộng đồng & học tập', icon: 'groups' },
        { id: 'account', label: 'Tài khoản của tôi', icon: 'manage_accounts' }
      ]
    },
    {
      id: 'operations',
      label: 'Vận hành',
      description: 'Kiểm duyệt, quản trị, giám sát, chất lượng dữ liệu và bảo mật.',
      icon: 'admin_panel_settings',
      sections: [
        { id: 'review', label: 'Kiểm duyệt', icon: 'fact_check' },
        { id: 'admin', label: 'Quản trị', icon: 'dashboard' },
        { id: 'monitoring', label: 'Giám sát', icon: 'monitoring' },
        { id: 'data-quality', label: 'Chất lượng dữ liệu', icon: 'database' },
        { id: 'security', label: 'Bảo mật', icon: 'shield' }
      ]
    }
  ];

  var PRESENTATION_ROUTE_SECTION = {
    'pages/map.html': 'map',
    'pages/season.html': 'map',
    'pages/habitat.html': 'map',
    'pages/protected-areas.html': 'map',
    'pages/observations.html': 'map',
    'pages/observation-detail.html': 'map',
    'pages/alerts.html': 'map',
    'pages/ask.html': 'identify',
    'pages/dna-barcode.html': 'identify',
    'pages/sound-library.html': 'identify',
    'pages/specimen-scanner.html': 'identify',
    'pages/contribute.html': 'contribute',
    'pages/species-edit.html': 'contribute',
    'pages/field-notebook.html': 'contribute',
    'pages/community.html': 'community',
    'pages/events.html': 'community',
    'pages/learn.html': 'community',
    'pages/news.html': 'community',
    'pages/field-trips.html': 'community',
    'pages/article-detail.html': 'community',
    'pages/event-detail.html': 'community',
    'pages/expert-profile.html': 'community',
    'pages/folk-knowledge.html': 'community',
    'pages/achievements.html': 'community',
    'pages/gratitude.html': 'community',
    'pages/editorial.html': 'community',
    'pages/directory.html': 'community',
    'pages/guide.html': 'community',
    'pages/accessibility.html': 'community',
    'pages/citizen-missions.html': 'community',
    'pages/research-grants.html': 'community',
    'pages/school-curriculum.html': 'community',
    'pages/specimen-exchange.html': 'community',
    'pages/institute.html': 'community',
    'pages/profile.html': 'account',
    'pages/notifications.html': 'account',
    'pages/login.html': 'account',
    'pages/register.html': 'account',
    'pages/forgot-password.html': 'account',
    'pages/verify-identity.html': 'account',
    'pages/onboarding.html': 'account',
    'pages/certificates.html': 'account',
    'pages/certificate-verify.html': 'account',
    'pages/collections.html': 'account',
    'pages/account-settings.html': 'account',
    'pages/themes-studio.html': 'account',
    'pages/privacy.html': 'account',
    'pages/terms.html': 'account',
    'pages/sso-authorize.html': 'account',
    'pages/sessions-security.html': 'account',
    'pages/offline.html': 'account',
    'pages/404.html': 'lookup',
    'pages/review.html': 'review',
    'pages/conflict.html': 'review',
    'pages/admin-moderation.html': 'review',
    'pages/atlas.html': 'admin',
    'pages/portal.html': 'admin',
    'pages/admin-users.html': 'admin',
    'pages/rbac-matrix.html': 'admin',
    'pages/scheduled-reports.html': 'admin',
    'pages/impact-report.html': 'admin',
    'pages/changelog.html': 'admin',
    'pages/thesis-showcase.html': 'admin',
    'pages/stations.html': 'monitoring',
    'pages/quota-ai.html': 'monitoring',
    'pages/api-logs.html': 'monitoring',
    'pages/jetson-edge.html': 'monitoring',
    'pages/system-status.html': 'monitoring',
    'pages/ops-command-analytics.html': 'monitoring',
    'pages/import-data.html': 'data-quality',
    'pages/data-quality.html': 'data-quality',
    'pages/backup.html': 'data-quality',
    'pages/model-versions.html': 'data-quality',
    'pages/backbone.html': 'data-quality',
    'pages/schema-explorer.html': 'data-quality',
    'pages/ai-benchmark.html': 'data-quality',
    'pages/etl-pipeline.html': 'data-quality',
    'pages/webhooks-integrations.html': 'data-quality',
    'pages/api-portal.html': 'security',
    'pages/audit-log.html': 'security',
    'pages/jetson-api-keys.html': 'security',
    'pages/br-compliance-lab.html': 'security',
    'pages/rag-eval-security.html': 'security',
    'pages/403.html': 'security',
    'pages/500.html': 'monitoring'
  };

  function getPresentationSection(sectionId) {
    for (var i = 0; i < NAV_SPACES.length; i++) {
      var sections = NAV_SPACES[i].sections || [];
      for (var j = 0; j < sections.length; j++) {
        if (sections[j].id === sectionId) {
          return { space: NAV_SPACES[i], section: sections[j] };
        }
      }
    }
    return { space: NAV_SPACES[0], section: NAV_SPACES[0].sections[0] };
  }

  function classifyPresentation(page) {
    var route = page && page.route ? String(page.route) : '';
    var sectionId = PRESENTATION_ROUTE_SECTION[route];
    if (!sectionId) {
      var group = page && page.menuGroup ? String(page.menuGroup) : '';
      if (group === 'Cổng Khám phá & Cộng đồng') sectionId = 'community';
      else if (group === 'Tài khoản, Hồ sơ & Cá nhân') sectionId = 'account';
      else if (group === 'Backoffice, Kiểm duyệt & Quản trị') sectionId = 'admin';
      else if (group === 'Policy Engine & Audit Log') sectionId = 'security';
      else if (group === 'Zero-Trust Auth & Cổng API') sectionId = 'security';
      else if (group === 'Telemetry, Hạ tầng & Cảm biến') sectionId = 'monitoring';
      else if (group === 'Cảnh báo Bất thường & Tự chữa lành') sectionId = 'monitoring';
      else if (group === 'Platform, GitOps & Phát hành') sectionId = 'admin';
      else sectionId = 'lookup';
    }
    var found = getPresentationSection(sectionId);
    return {
      space: found.space.id,
      spaceLabel: found.space.label,
      spaceDescription: found.space.description,
      section: found.section.id,
      sectionLabel: found.section.label,
      sectionIcon: found.section.icon
    };
  }

  var MENU_GROUPS = MENU_DOMAINS.reduce(function (acc, dom) {
    return acc.concat(dom.groups);
  }, []);

  function getDomainForGroup(group) {
    for (var i = 0; i < MENU_DOMAINS.length; i++) {
      if (MENU_DOMAINS[i].groups.indexOf(group) !== -1) return MENU_DOMAINS[i];
    }
    return MENU_DOMAINS[0];
  }

  // BẢNG 1: Pages (114 Siêu Trang hoạt động chia theo 5 Plane / 10 nhóm con; 55 trang hợp nhất nằm trong MERGED_REDIRECTS)
  var PAGES = [
    // --- Nhóm Tra cứu Sinh học & Dashboard ---
    { code: 'P01', title: 'Trang chủ', route: 'index.html', icon: 'home', order: 1, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Cổng giới thiệu kho tri thức sinh học ĐBSCL và tìm kiếm nhanh.' },
    { code: 'P02', title: 'Danh mục loài', route: 'pages/explore.html', icon: 'travel_explore', order: 2, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Khám phá, lọc và sắp xếp loài theo nhóm, sinh cảnh, mùa vụ và IUCN.' },
    { code: 'P03', title: 'Hồ sơ', route: 'pages/species.html', icon: 'eco', order: 3, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Định danh, hình thái, vòng đời, sinh thái, phân bố, tiêu bản, nghiên cứu và dữ liệu Darwin Core.' },
    { code: 'P05', title: 'So sánh loài song song', route: 'pages/compare.html', icon: 'compare_arrows', order: 5, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Đối chiếu trực tiếp đặc điểm hình thái, sinh cảnh và phân bố giữa hai loài.' },
    { code: 'P06', title: 'Cây phân loại học', route: 'pages/taxonomy.html', icon: 'account_tree', order: 6, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Cây phân loại 7 bậc Giới → Loài kèm tên đồng nghĩa và bản đồ tư duy.' },
    { code: 'P07', title: 'Bản đồ ĐBSCL 2026', route: 'pages/map.html', icon: 'map', order: 7, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Bản đồ điểm quan sát WGS84 (tự động làm mờ 5×5 km với loài nhạy cảm).' },
    { code: 'P08', title: 'Mùa vụ & Lịch sinh học', route: 'pages/season.html', icon: 'calendar_month', order: 8, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Biến động quần thể sinh vật theo 4 mùa nước vùng ĐBSCL.' },
    { code: 'P09', title: 'Sinh cảnh đặc trưng ĐBSCL', route: 'pages/habitat.html', icon: 'forest', order: 9, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Rừng tràm, rừng ngập mặn, đồng lũ sâu và vùng lúa chuyên canh.' },
    { code: 'P10', title: 'Sách Đỏ & Bảo tồn IUCN', route: 'pages/redlist.html', icon: 'shield', order: 10, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Danh mục loài quý hiếm nguy cấp (CR/EN/VU) cần bảo vệ tọa độ.' },
    { code: 'P11', title: 'Thư viện Tiêu bản Herbarium', route: 'pages/herbarium.html', icon: 'photo_library', order: 11, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Lưu trữ mẫu vật ép khô, tiêu bản số và hồ sơ nơi lưu giữ.' },
    { code: 'P12', title: 'Tài liệu & Khóa nhận dạng', route: 'pages/references.html', icon: 'menu_book', order: 12, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Kho 700+ tài liệu DOI chuẩn trích dẫn APA/BibTeX và khóa định loại.' },
    { code: 'P13', title: 'Sơ đồ Atlas hệ thống', route: 'pages/atlas.html', icon: 'hub', order: 13, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: true, isSystemBypass: false, description: 'Bản đồ toàn bộ chức năng khả dụng theo vai trò hiện tại (Dynamic Atlas).' },

    // --- Nhóm Chat & Trợ lý AI / Dataset / API ---
    { code: 'P14', title: 'ChatBot AI & Diễn đàn', route: 'pages/ask.html', icon: 'forum', order: 14, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: true, isSystemBypass: false, description: 'Trợ lý hỏi đáp RAG tiếng Việt luôn đính kèm trích dẫn tài liệu kiểm duyệt.' },
    { code: 'P16', title: 'Bộ dữ liệu Darwin Core', route: 'pages/data.html', icon: 'dataset', order: 16, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: true, isSystemBypass: false, description: 'Quản lý gói phát hành DwC-A, GeoJSON, CSV kèm nguồn gốc provenance.' },
    { code: 'P17', title: 'Khai phá dữ liệu sinh học', route: 'pages/mining.html', icon: 'analytics', order: 17, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: true, isSystemBypass: false, description: 'Phân cụm sinh thái, luật kết hợp sâu bệnh – thiên địch và cảnh báo bất thường.' },
    { code: 'P18', title: 'Cổng API & Tài liệu SDK', route: 'pages/api-portal.html', icon: 'api', order: 18, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: true, isSystemBypass: false, description: 'Đặc tả OpenAPI, ví dụ cURL/Python/C# .NET 10 và chuẩn kết nối Jetson.' },

    // --- Nhóm Đóng góp & Tài khoản cá nhân (Yêu cầu đăng nhập từ member trở lên) ---
    { code: 'P34', title: 'Gửi quan sát thực địa', route: 'pages/contribute.html', icon: 'add_a_photo', order: 19, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: true, isSystemBypass: false, description: 'Gửi bản ghi quan sát, ảnh thực địa và tọa độ GPS vào hàng đợi kiểm duyệt.' },
    { code: 'P35', title: 'Đề xuất chỉnh sửa hồ sơ loài', route: 'pages/species-edit.html', icon: 'edit_note', order: 20, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: true, isSystemBypass: false, description: 'Biên tập thuộc tính EAV, tên đồng nghĩa và bổ sung nguồn tham khảo DOI.' },
    { code: 'P37', title: 'Hồ sơ thành viên & Đóng góp', route: 'pages/profile.html', icon: 'badge', order: 21, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: true, isSystemBypass: false, description: 'Nhật ký đóng góp cá nhân, trạng thái xác minh danh tính và phạm vi ABAC.' },
    { code: 'P38', title: 'Trung tâm cảnh báo & Thông báo', route: 'pages/notifications.html', icon: 'notifications', order: 22, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: true, isSystemBypass: false, description: 'Thông báo kết quả duyệt 4 mắt, cảnh báo dịch hại mùa vụ và hạn mức AI.' },

    // --- Nhóm Kiểm duyệt 4 mắt (Dashboard & Portal, từ expert trở lên) ---
    { code: 'P39', title: 'Kiểm duyệt bốn mắt', route: 'pages/review.html', icon: 'fact_check', order: 23, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: true, isSystemBypass: false, description: 'Hàng đợi thẩm định chuyên môn độc lập hai bước, chống tự duyệt.' },
    { code: 'P40', title: 'Xung đột lợi ích & Khiếu nại 24h', route: 'pages/conflict.html', icon: 'gavel', order: 24, menuGroup: 'Policy Engine & Audit Log', showInNav: true, isSystemBypass: false, description: 'Xử lý khai báo COI, tranh chấp định danh và khiếu nại tọa độ nhạy cảm.' },

    // --- Nhóm Đóng góp & Cộng đồng / Trạm cảm biến ---
    { code: 'P28', title: 'Cộng đồng & Mạng trạm vùng', route: 'pages/community.html', icon: 'groups', order: 25, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Kết nối nhà nghiên cứu, cộng tác viên thực địa và trạm quan trắc ĐBSCL.' },
    { code: 'P29', title: 'Sự kiện BioBlitz thực địa', route: 'pages/events.html', icon: 'event', order: 26, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Lịch trình khảo sát đa dạng sinh học cộng đồng tại các vườn quốc gia.' },
    { code: 'P30', title: 'Học tập, Quiz & Thuật ngữ', route: 'pages/learn.html', icon: 'school', order: 27, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Bài học tương tác, trắc nghiệm phân biệt loài và bảng thuật ngữ chuẩn.' },
    { code: 'P31', title: 'Mạng lưới trạm & Cảm biến', route: 'pages/stations.html', icon: 'sensors', order: 28, menuGroup: 'Telemetry, Hạ tầng & Cảm biến', showInNav: false, isSystemBypass: false, description: 'Trạng thái các trạm thực địa, bẫy đèn tự động và nút Jetson Orin Nano.' },
    { code: 'P32', title: 'Tin tức mùa vụ & Dịch hại', route: 'pages/news.html', icon: 'newspaper', order: 29, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Bản tin sinh thái theo mùa nước nổi và khuyến cáo phòng trừ tổng hợp IPM.' },

    // --- Nhóm Hệ thống: Dashboard, Giám sát & Cấu hình ---
    { code: 'P33', title: 'Cổng Viện Nghiên cứu', route: 'pages/institute.html', icon: 'account_balance', order: 30, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: true, isSystemBypass: false, description: 'Cơ cấu tổ chức viện, hội đồng khoa học, đạo đức dữ liệu và lộ trình bàn giao.' },
    { code: 'P41', title: 'Bảng điều khiển Quản trị', route: 'pages/portal.html', icon: 'dashboard', order: 31, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: true, isSystemBypass: false, description: 'Tổng quan KPI vận hành, tiến độ kiểm duyệt SLA và giám sát hai nhánh USE/Monitor.' },
    { code: 'P42', title: 'Giám sát AI Quota & Chi phí', route: 'pages/quota-ai.html', icon: 'monitoring', order: 32, menuGroup: 'Telemetry, Hạ tầng & Cảm biến', showInNav: true, isSystemBypass: false, description: 'Kiểm soát ngân sách API 1 triệu/tháng, bộ định tuyến YOLO/Vision/LLM và cache.' },
    { code: 'P43', title: 'Nhật ký kiểm toán Audit Log', route: 'pages/audit-log.html', icon: 'history_edu', order: 33, menuGroup: 'Policy Engine & Audit Log', showInNav: true, isSystemBypass: false, description: 'Nhật ký bất biến toàn bộ thao tác phân quyền, phê duyệt và truy xuất nhạy cảm.' },
    { code: 'P36', title: 'Phân quyền theo vai trò', route: 'pages/rbac-matrix.html', icon: 'admin_panel_settings', order: 34, menuGroup: 'Policy Engine & Audit Log', showInNav: true, isSystemBypass: false, description: 'Cấu hình bảng RolePages, ABAC vùng/loài và quyền chức năng theo Viện trưởng.' },

    // --- Nhóm Tài khoản & Cá nhân (14 trang Auth, giữ nguyên isSystemBypass: true) ---
    { code: 'P19', title: 'Đăng nhập tài khoản', route: 'pages/login.html', icon: 'login', order: 35, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: true, isSystemBypass: true, description: 'Đăng nhập bằng email/mật khẩu hoặc chuyển nhanh vai trò kiểm thử.' },
    { code: 'P22', title: 'Đăng ký thành viên', route: 'pages/register.html', icon: 'person_add', order: 38, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: true, isSystemBypass: true, description: 'Tạo tài khoản thành viên mới (mặc định cấp quyền thành viên tra cứu & đóng góp).' },
    { code: 'P25', title: 'Quên mật khẩu', route: 'pages/forgot-password.html', icon: 'lock_reset', order: 41, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: true, isSystemBypass: true, description: 'Khôi phục quyền truy cập tài khoản.' },
    { code: 'P45', title: 'Xác minh danh tính · Bước 1', route: 'pages/verify-identity.html', icon: 'verified_user', order: 45, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: true, isSystemBypass: true, description: 'Chọn vai trò học thuật/trạm vùng để nâng hạng cộng tác viên hoặc chuyên gia.' },

    // --- Nhóm mở rộng v2.4: tra cứu chuyên sâu & vận hành (P96–P119) ---
    { code: 'P96', title: 'Khám phá theo nhu cầu', route: 'pages/discover.html', icon: 'explore', order: 100, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Tìm công cụ tra cứu, học tập và thực địa theo vai trò.' },
    { code: 'P97', title: 'Tìm kiếm nâng cao', route: 'pages/advanced-search.html', icon: 'manage_search', order: 101, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Lọc hồ sơ theo bộ, tỉnh, mùa và tình trạng bảo tồn.' },
    { code: 'P98', title: 'Hồ sơ cây trồng', route: 'pages/plant-detail.html', icon: 'potted_plant', order: 102, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Tìm hiểu mùa vụ, phân bố và quan hệ sinh thái.' },
    { code: 'P100', title: 'Hồ sơ bệnh trên cây', route: 'pages/disease-detail.html', icon: 'psychiatry', order: 104, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Tra cứu dấu hiệu nhận biết và tài liệu liên quan.' },
    { code: 'P102', title: 'So sánh bệnh trên cây', route: 'pages/disease-compare.html', icon: 'compare_arrows', order: 106, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Đối chiếu hai hồ sơ theo từng đặc điểm.' },
    { code: 'P103', title: 'Đọc Tạp chí Mekong', route: 'pages/article-detail.html', icon: 'article', order: 107, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Đọc bài viết và xem nguồn tham khảo.' },
    { code: 'P104', title: 'Chuyến khảo sát', route: 'pages/field-trips.html', icon: 'hiking', order: 108, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Chọn hành trình khám phá các sinh cảnh miền Tây.' },
    { code: 'P112', title: 'Chi tiết sự kiện', route: 'pages/event-detail.html', icon: 'calendar_month', order: 116, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Xem lịch trình và đăng ký tham dự thử.' },
    { code: 'P113', title: 'Hồ sơ chuyên gia', route: 'pages/expert-profile.html', icon: 'person', order: 117, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Tìm chuyên môn và công trình liên quan.' },
    { code: 'P114', title: 'Nhập dữ liệu', route: 'pages/import-data.html', icon: 'upload_file', order: 118, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: false, isSystemBypass: false, description: 'Ghép cột và kiểm tra dữ liệu mẫu trước khi nhập.' },
    { code: 'P117', title: 'Nhật ký API', route: 'pages/api-logs.html', icon: 'monitoring', order: 121, menuGroup: 'Telemetry, Hạ tầng & Cảm biến', showInNav: false, isSystemBypass: false, description: 'Lọc các lượt gọi API mô phỏng.' },
    { code: 'P118', title: 'Lịch báo cáo', route: 'pages/scheduled-reports.html', icon: 'event_repeat', order: 122, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: false, isSystemBypass: false, description: 'Quản lý lịch và xem trước báo cáo định kỳ.' },
    // --- Đợt mở rộng v2.5: 16 trang P120–P135 ---
    { code: 'P120', title: 'Loài xâm lấn cần theo dõi', route: 'pages/invasive.html', icon: 'warning', order: 124, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Lục bình, ốc bươu vàng, cây lấn kênh rạch với mức độ ghi nhận.' },
    { code: 'P121', title: 'Côn trùng thụ phấn & vườn thân thiện', route: 'pages/pollinators.html', icon: 'hive', order: 125, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Ong mật nội, bướm vàng và cách giữ thụ phấn quanh vườn.' },
    { code: 'P122', title: 'Khu bảo tồn & vườn quốc gia', route: 'pages/protected-areas.html', icon: 'park', order: 126, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Tràm Chim, U Minh Thượng, Đất Mũi, Lung Ngọc Hoàng, Phú Quốc.' },
    { code: 'P123', title: 'Mã vạch DNA nhận diện loài', route: 'pages/dna-barcode.html', icon: 'science', order: 127, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Đối chiếu COI theo mã mẫu và cách đọc độ khớp trình tự.' },
    { code: 'P124', title: 'Thư viện âm thanh đồng ruộng', route: 'pages/sound-library.html', icon: 'graphic_eq', order: 128, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Nhận diện loài bằng tiếng: nhái bầu, dế mèn, ve sầu, chim nước.' },
    { code: 'P126', title: 'Phiên bản mô hình & ánh xạ nhãn', route: 'pages/model-versions.html', icon: 'model_training', order: 130, menuGroup: 'Platform, GitOps & Phát hành', showInNav: false, isSystemBypass: false, description: 'YOLO theo phiên bản và bảng nhãn máy sang loài cho trạm Jetson (FR-44).' },
    { code: 'P127', title: 'Xác minh mẫu vật bằng mã', route: 'pages/specimen-qr.html', icon: 'qr_code_2', order: 131, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Mở hồ sơ tiêu bản theo mã nhãn: người thu, ngày thu, nơi lưu.' },
    { code: 'P128', title: 'Tri thức bản địa & tên gọi cộng đồng', route: 'pages/folk-knowledge.html', icon: 'auto_stories', order: 132, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Tên Kinh/Khmer và kinh nghiệm mùa nước ghi nhận có nguồn.' },
    { code: 'P129', title: 'Chào thành viên mới — 3 bước đầu', route: 'pages/onboarding.html', icon: 'waving_hand', order: 133, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: false, isSystemBypass: false, description: 'Tài khoản, xác minh, quan sát đầu với tiến độ lưu trên trình duyệt.' },
    { code: 'P130', title: 'Cảnh báo dịch hại theo mùa vụ', route: 'pages/alerts.html', icon: 'campaign', order: 134, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: true, isSystemBypass: false, description: 'Vùng nóng vượt ngưỡng phòng trừ và theo dõi theo đơn vị.' },
    { code: 'P132', title: 'Chất lượng dữ liệu trong kho', route: 'pages/data-quality.html', icon: 'fact_check', order: 136, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: false, isSystemBypass: false, description: 'Kiểm kê thiếu ảnh, trùng DOI, lệch backbone với lối xử lý trực tiếp.' },
    { code: 'P133', title: 'Sao lưu & khôi phục', route: 'pages/backup.html', icon: 'database', order: 137, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: true, isSystemBypass: false, description: 'Sao lưu hằng ngày, kiểm chứng mở thử và quy trình khôi phục (FR-52).' },
    { code: 'P134', title: 'Chính sách quyền riêng tư', route: 'pages/privacy.html', icon: 'privacy_tip', order: 138, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: false, isSystemBypass: false, description: 'Dữ liệu thu thập, mục đích, thời hạn lưu và quyền người dùng.' },
    { code: 'P135', title: 'Điều khoản sử dụng', route: 'pages/terms.html', icon: 'gavel', order: 139, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: false, isSystemBypass: false, description: 'Quy tắc truy cập, đóng góp, tọa độ nhạy cảm và tải dữ liệu.' },
    { code: 'P81', title: 'Bệnh lý & biện pháp phòng trừ', route: 'pages/diseases.html', icon: 'coronavirus', order: 84, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Bệnh lúa và cây ăn trái: tác nhân, bộ phận bị hại, vector truyền bệnh, phòng trừ IPM (FR-20–FR-23).' },
    { code: 'P82', title: 'Cây trồng & thực vật', route: 'pages/plants.html', icon: 'grass', order: 85, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Cây trồng và cây bản địa ĐBSCL; chuỗi cây → sâu hại → thiên địch (FR-16–FR-19).' },
    { code: 'P83', title: 'Mạng liên kết sinh thái', route: 'pages/ecology-web.html', icon: 'hub', order: 86, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Sơ đồ và bảng tương tác cây — sâu hại — thiên địch — thụ phấn, tra hai chiều (FR-13, FR-14).' },
    { code: 'P84', title: 'Thư viện ảnh mẫu vật', route: 'pages/media-library.html', icon: 'photo_library', order: 87, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Ảnh đã duyệt theo loài và nhóm sinh vật; tách bạch ảnh huấn luyện nhận diện (FR-29–FR-31).' },
    { code: 'P85', title: 'Phòng thống kê sinh học', route: 'pages/stats-lab.html', icon: 'analytics', order: 88, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: true, isSystemBypass: false, description: 'Thống kê mô tả, quan hệ, tương quan Pearson và đám mây điểm (S-01–S-04).' },
    { code: 'P87', title: 'Hướng dẫn sử dụng', route: 'pages/guide.html', icon: 'help_center', order: 90, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Tra cứu, chụp ảnh, gửi quan sát, duyệt 4 mắt và tải dữ liệu trong sáu mục ngắn.' },
    { code: 'P90', title: 'Quản trị người dùng', route: 'pages/admin-users.html', icon: 'manage_accounts', order: 93, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: true, isSystemBypass: false, description: 'Danh sách tài khoản, vai trò và trạng thái; thu hồi quyền có hiệu lực ngay (FR-39).' },
    { code: 'P91', title: 'Lịch sử phiên bản', route: 'pages/version-history.html', icon: 'history', order: 94, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Diff từng trường qua các phiên bản hồ sơ và khôi phục thành nháp mới (FR-133).' },
    { code: 'P92', title: 'Đồng bộ GBIF · COL · WFO', route: 'pages/backbone.html', icon: 'sync', order: 95, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: true, isSystemBypass: false, description: 'Lịch đối chiếu tên khoa học với backbone quốc tế; cảnh báo lệch chuẩn, không tự ghi đè (FR-129, FR-130).' },
    { code: 'P94', title: 'Nhật ký cập nhật', route: 'pages/changelog.html', icon: 'new_releases', order: 97, menuGroup: 'Platform, GitOps & Phát hành', showInNav: false, isSystemBypass: false, description: 'Lịch sử phiên bản giao diện và thay đổi theo từng đợt phát hành.' },
    { code: 'P95', title: 'Tuyên bố trợ năng', route: 'pages/accessibility.html', icon: 'accessibility_new', order: 98, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Phím tắt, cỡ chữ, giảm chuyển động và cách báo lỗi trợ năng.' },

    // --- Trang trạng thái hệ thống (Hệ thống & Cấu hình, giữ nguyên isSystemBypass: true) ---
    { code: 'S01', title: 'Không có quyền xem trang', route: 'pages/403.html', icon: 'gpp_bad', order: 49, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: false, isSystemBypass: true, description: 'Từ chối tải trang theo mô hình Zero-Load Navigation khi Allowed = false.' },
    { code: 'S02', title: 'Không tìm thấy trang', route: 'pages/404.html', icon: 'search_off', order: 50, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: false, isSystemBypass: true, description: 'Đường dẫn hoặc mã tiêu bản không tồn tại trong kho dữ liệu.' },
    { code: 'S03', title: 'Ngoại tuyến thực địa (PWA)', route: 'pages/offline.html', icon: 'cloud_off', order: 51, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: false, isSystemBypass: true, description: 'Chế độ ghi nhận thực địa khi mất kết nối mạng tại vùng sâu ĐBSCL.' },
    { code: 'S04', title: 'Hệ thống đang gặp sự cố', route: 'pages/500.html', icon: 'error', order: 99, menuGroup: 'Cảnh báo Bất thường & Tự chữa lành', showInNav: false, isSystemBypass: true, description: 'Máy chủ gặp sự cố tạm thời; hướng dẫn thử lại và quay về trang chủ an toàn.' },

    // --- ĐỢT MỞ RỘNG: P49..P80 ---
    { code: 'P50', title: 'Đồ thị tri thức sinh học', route: 'pages/knowledge-graph.html', icon: 'hub', order: 53, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: true, isSystemBypass: false, description: 'Mạng quan hệ đa chiều GloBI (PREYS_ON, PARASITIZES, POLLINATES, HOST_OF) kèm độ tin cậy.' },
    { code: 'P54', title: 'Nhật ký quan sát thực địa (SD-2)', route: 'pages/observations.html', icon: 'travel_explore', order: 57, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Tra cứu điểm xuất hiện chuẩn Occurrence SD-2 theo tỉnh, mùa nước và lập nháp thực địa.' },
    { code: 'P55', title: 'Chi tiết quan sát & Lưới 5×5 km', route: 'pages/observation-detail.html', icon: 'location_on', order: 58, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Thông tin chi tiết bản ghi quan sát WGS84, tự động làm mờ 5×5 km cho loài Sách Đỏ.' },
    { code: 'P58', title: 'Chi tiết Tiêu bản Herbarium', route: 'pages/herbarium-detail.html', icon: 'biotech', order: 61, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Hồ sơ tiêu bản ép khô chi tiết, nơi lưu giữ minh bạch và in nhãn mẫu vật.' },

    { code: 'P59', title: 'Thành tựu & Bảng xếp hạng', route: 'pages/achievements.html', icon: 'emoji_events', order: 62, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: '5 cấp bậc đóng góp tri thức, 3 huy hiệu lõi và bảng xếp hạng cộng tác viên công khai.' },
    { code: 'P60', title: 'Cấp chứng nhận đóng góp', route: 'pages/certificates.html', icon: 'workspace_premium', order: 63, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: false, isSystemBypass: false, description: 'Cấp mã chứng nhận KB-XXXXX (hiển thị 1 lần), khung in A4 và QR SVG xác thực.' },
    { code: 'P61', title: 'Xác minh mã chứng nhận', route: 'pages/certificate-verify.html', icon: 'qr_code_scanner', order: 64, menuGroup: 'Policy Engine & Audit Log', showInNav: false, isSystemBypass: false, description: 'Kiểm chứng mã chứng nhận hợp lệ theo quy chuẩn bảo mật POST không lộ qua URL.' },
    { code: 'P62', title: 'Trang tri ân cộng đồng', route: 'pages/gratitude.html', icon: 'volunteer_activism', order: 65, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Ghi nhận cột mốc đóng góp Đã duyệt và danh sách cộng tác viên công khai.' },
    { code: 'P63', title: 'Bộ sưu tập & Tìm kiếm đã lưu', route: 'pages/collections.html', icon: 'collections_bookmark', order: 66, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: false, isSystemBypass: false, description: 'Lưu trữ bộ lọc tìm kiếm cục bộ (tối đa 20 mục), xuất JSON và chia sẻ qua #fragment.' },
    { code: 'P65', title: 'Sổ tay thực địa Offline', route: 'pages/field-notebook.html', icon: 'menu_book', order: 68, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Ghi chép thực địa ngoại tuyến với bộ nhớ cục bộ, đánh dấu bookmark và hạn mức 50/ngày.' },
    { code: 'P68', title: 'Tòa soạn Tạp chí Mekong', route: 'pages/editorial.html', icon: 'article', order: 71, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Chuyên trang bài nghiên cứu khoa học Đã duyệt kèm trích dẫn ScholarlyArticle & DOI.' },
    { code: 'P69', title: 'Danh bạ chuyên gia & 13 tỉnh', route: 'pages/directory.html', icon: 'contacts', order: 72, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Mạng lưới chuyên gia thẩm định, trạm thực địa 13 tỉnh ĐBSCL và tra cứu theo quyền.' },

    { code: 'P71', title: 'Bảng điều khiển Jetson Edge E1–E10', route: 'pages/jetson-edge.html', icon: 'memory', order: 74, menuGroup: 'Telemetry, Hạ tầng & Cảm biến', showInNav: false, isSystemBypass: false, description: 'Giám sát thiết bị biên Jetson Orin Nano, đặc tả E1–E10, 15 mã lỗi và biểu đồ FPS/Latency.' },
    { code: 'P72', title: 'Quản lý khóa Jetson API Key', route: 'pages/jetson-api-keys.html', icon: 'vpn_key', order: 75, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: false, isSystemBypass: false, description: 'Cấp phát, xoay vòng và thu hồi khóa kb_live_... (SHA-256 + salt, 60 req/phút).' },
    { code: 'P74', title: 'Ủy quyền One-Login SSO (OIDC)', route: 'pages/sso-authorize.html', icon: 'passkey', order: 77, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: false, isSystemBypass: true, description: 'Màn hình cấp quyền OAuth 2.1 + OIDC + PKCE S256 liên thông giữa Bản A và Bản B.' },
    { code: 'P75', title: 'Quản lý phiên & Bảo mật 2FA', route: 'pages/sessions-security.html', icon: 'security', order: 78, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: false, isSystemBypass: false, description: 'Theo dõi UserSession theo thiết bị, thu hồi phiên từ xa và thiết lập Passkey/OTP.' },
    { code: 'P76', title: 'Trung tâm điều tiết & Khiếu nại', route: 'pages/admin-moderation.html', icon: 'policy', order: 79, menuGroup: 'Policy Engine & Audit Log', showInNav: true, isSystemBypass: false, description: 'Quản lý lệnh chặn IP/Device/Key vượt rate-limit, gỡ ban và ghi nhận AuditLog.' },
    { code: 'P77', title: 'Cài đặt tài khoản & Riêng tư', route: 'pages/account-settings.html', icon: 'manage_accounts', order: 80, menuGroup: 'Tài khoản, Hồ sơ & Cá nhân', showInNav: true, isSystemBypass: false, description: 'Cấu hình hồ sơ cá nhân, bật/tắt công khai thành tựu và chính sách mật khẩu Argon2id.' },
    { code: 'P78', title: 'Themes & Accessibility Studio', route: 'pages/themes-studio.html', icon: 'palette', order: 81, menuGroup: 'Platform, GitOps & Phát hành', showInNav: true, isSystemBypass: false, description: 'Tinh chỉnh trực tiếp Light/Dark Mode, tương phản cao, cỡ chữ 100–125% và ngôn ngữ.' },
    { code: 'P79', title: 'Trạng thái hệ thống', route: 'pages/system-status.html', icon: 'dns', order: 82, menuGroup: 'Telemetry, Hạ tầng & Cảm biến', showInNav: true, isSystemBypass: false, description: 'Sức khỏe PostgreSQL 16 (48 bảng), SeaweedFS S3, RAG Sidecar và mốc độ trễ Baseline.' },

    // --- ĐỢT 3: P136..P165 ---
    { code: 'P136', title: 'Cố vấn Phòng trừ Tổng hợp IPM', route: 'pages/ipm-advisor.html', icon: 'agriculture', order: 140, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: true, isSystemBypass: false, description: 'Khuyến cáo IPM theo 10 cây ký chủ, ngưỡng gây hại và ưu tiên thiên địch.' },
    { code: 'P138', title: 'Danh lục Thiên địch ruộng lúa', route: 'pages/natural-enemies.html', icon: 'pest_control', order: 142, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: '12 loài thiên địch chủ lực ĐBSCL, hiệu suất bắt mồi và cách bảo tồn bờ hoa.' },
    { code: 'P139', title: 'Xâm nhập mặn, pH & Biến đổi khí hậu', route: 'pages/salinity-climate.html', icon: 'water_drop', order: 143, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Bản đồ nhiệt SVG 13 tỉnh × 12 tháng độ mặn (‰) và chỉ thị pH đất phèn.' },
    { code: 'P143', title: 'Kính hiển vi & Thước đo Tiêu bản', route: 'pages/specimen-scanner.html', icon: 'biotech', order: 147, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Đo kích thước mm hình thái giải phẫu SVG kèm chú thích đặc trưng.' },
    { code: 'P144', title: 'Chỉ số Đa dạng Sinh học (Shannon/Simpson)', route: 'pages/biodiversity-metrics.html', icon: 'functions', order: 148, menuGroup: 'Lõi Tri thức Sinh học & Bản đồ', showInNav: false, isSystemBypass: false, description: 'Máy tính sống chỉ số Shannon H\', Simpson D, Pielou J\' và đường cong Rarefaction.' },

    { code: 'P145', title: 'Nhiệm vụ Khoa học Công dân', route: 'pages/citizen-missions.html', icon: 'flag', order: 149, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Chiến dịch thu thập mẫu theo tuần, tiến độ mục tiêu và thưởng điểm sổ cái.' },
    { code: 'P148', title: 'Quỹ Tài trợ & Học bổng Sinh quyển', route: 'pages/research-grants.html', icon: 'payments', order: 152, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Thông tin học bổng thực địa trẻ và tài trợ nút cảm biến Jetson.' },
    { code: 'P150', title: 'Giáo án Sinh học STEM ĐBSCL', route: 'pages/school-curriculum.html', icon: 'school', order: 154, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Bài giảng STEM THCS/THPT kết hợp đồ thị tri thức và máy tính Shannon.' },
    { code: 'P152', title: 'Sàn Trao đổi Tiêu bản Viện/Trường', route: 'pages/specimen-exchange.html', icon: 'swap_horiz', order: 156, menuGroup: 'Cổng Khám phá & Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Quản lý luân chuyển, cho mượn tiêu bản Herbarium giữa các đơn vị nghiên cứu.' },
    { code: 'P154', title: 'Báo cáo Tác động Thường niên', route: 'pages/impact-report.html', icon: 'summarize', order: 158, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: false, isSystemBypass: false, description: 'Báo cáo tổng kết tác động sinh thái & giảm thuốc BVTV sẵn sàng in A4.' },

    { code: 'P155', title: 'Khám phá 48 Bảng PostgreSQL 16', route: 'pages/schema-explorer.html', icon: 'schema', order: 159, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: false, isSystemBypass: false, description: 'Trình khám phá 48 bảng A–I + UserRole và sơ đồ ERD SVG tương tác.' },
    { code: 'P156', title: 'Phòng Thử nghiệm Luật BR-01..BR-30', route: 'pages/br-compliance-lab.html', icon: 'rule', order: 160, menuGroup: 'Policy Engine & Audit Log', showInNav: false, isSystemBypass: false, description: 'Kiểm thử mô phỏng trực tiếp 30 luật nghiệp vụ BR-01..BR-30.' },
    { code: 'P157', title: 'Benchmark YOLOv12-Insect20 (EXP-002/003)', route: 'pages/ai-benchmark.html', icon: 'speed', order: 161, menuGroup: 'Telemetry, Hạ tầng & Cảm biến', showInNav: false, isSystemBypass: false, description: 'Đối chiếu Server 97.83% vs Jetson Orin Nano 96.34% (192 FPS) & Confusion Matrix.' },
    { code: 'P158', title: 'Kiểm thử An toàn & Đánh giá RAG', route: 'pages/rag-eval-security.html', icon: 'verified_user', order: 162, menuGroup: 'Zero-Trust Auth & Cổng API', showInNav: false, isSystemBypass: false, description: 'Bộ test chống Prompt Injection, ảo giác và trích dẫn nguồn BR-28.' },
    { code: 'P159', title: 'Đường ống ETL Dữ liệu Mở', route: 'pages/etl-pipeline.html', icon: 'route', order: 163, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: false, isSystemBypass: false, description: 'Luồng GBIF → Backbone C17 → PostgreSQL → Parquet → HuggingFace.' },
    { code: 'P163', title: 'Webhook & Tích hợp GBIF / Zalo / Telegram', route: 'pages/webhooks-integrations.html', icon: 'webhook', order: 167, menuGroup: 'ChatBot AI, Dataset & Event Bus', showInNav: false, isSystemBypass: false, description: 'Cấu hình webhook cảnh báo dịch hại và đồng bộ dữ liệu mở.' },
    { code: 'P164', title: 'Trình diễn Khóa luận & Bảo vệ IN4211', route: 'pages/thesis-showcase.html', icon: 'co_present', order: 168, menuGroup: 'Platform, GitOps & Phát hành', showInNav: false, isSystemBypass: false, description: 'Tổng hợp kiến trúc 4 tầng, bộ câu hỏi bảo vệ và kịch bản demo 1-click.' },

    // --- TRUNG TÂM GIÁM SÁT & SOC HỢP NHẤT 360° (P166 gom trọn 20 phân hệ P166–P185 · Ẩn 100% với user thường) ---
    { code: 'P166', title: 'Trung tâm giám sát', route: 'pages/ops-command-analytics.html', icon: 'insights', order: 170, menuGroup: 'Backoffice, Kiểm duyệt & Quản trị', showInNav: true, adminOnly: true, isSystemBypass: false, description: '1 siêu trang duy nhất hợp nhất 20 phân hệ (BI, Hành vi, Lưu lượng, Phiên, Geo, IP/WAF, Thiết bị, CSDL, FinOps, Tracing, RUM, SRE SLO, eBPF, AI Drift, Lineage, SIEM/MITRE, SBOM/DR & War Room).' },
  ];

  // Tự động gắn định danh Plane (domain/plane) & Nấc lộ trình (stage: 1|2|3) cho toàn bộ 115 Siêu Trang hoạt động (+ 74 trang chuyển hướng = 189 tệp)
  var STAGE3_CODES = {
    P126: 1, P157: 1, P158: 1,
    P166: 1
  };
  var STAGE2_GROUPS = {
    'Zero-Trust Auth & Cổng API': 1,
    'Policy Engine & Audit Log': 1,
    'ChatBot AI, Dataset & Event Bus': 1,
    'Platform, GitOps & Phát hành': 1
  };
  PAGES.forEach(function (p) {
    var dom = getDomainForGroup(p.menuGroup);
    p.domain = dom.id;
    p.plane = dom.id;
    p.domainLabel = dom.label;
    var presentation = classifyPresentation(p);
    p.presentationSpace = presentation.space;
    p.presentationSpaceLabel = presentation.spaceLabel;
    p.presentationSection = presentation.section;
    p.presentationSectionLabel = presentation.sectionLabel;
    p.presentationSectionIcon = presentation.sectionIcon;
    if (dom.id === 'observability' || STAGE3_CODES[p.code]) {
      p.stage = 3;
    } else if (STAGE2_GROUPS[p.menuGroup]) {
      p.stage = 2;
    } else {
      p.stage = 1;
    }
  });

  // Danh mục 55 trang đã hợp nhất thành chuyển hướng tương thích (kế thừa quyền từ Siêu Trang chuẩn, 0 link gãy)
  var MERGED_REDIRECTS = [
    { code: 'P04', route: 'pages/species-360.html', targetCode: 'P03', targetHref: 'species.html' },
    { code: 'P51', route: 'pages/species-ecology.html', targetCode: 'P03', targetHref: 'species.html', hash: '#sec-ecology' },
    { code: 'P52', route: 'pages/species-lifestage.html', targetCode: 'P03', targetHref: 'species.html', hash: '#sec-lifecycle' },
    { code: 'P53', route: 'pages/taxonomic-backbone.html', targetCode: 'P92', targetHref: 'backbone.html' },
    { code: 'P56', route: 'pages/media-gallery.html', targetCode: 'P84', targetHref: 'media-library.html' },
    { code: 'P57', route: 'pages/dataset-builder.html', targetCode: 'P16', targetHref: 'data.html' },
    { code: 'P70', route: 'pages/chatbot-rag.html', targetCode: 'P14', targetHref: 'ask.html' },
    { code: 'P73', route: 'pages/documents.html', targetCode: 'P12', targetHref: 'references.html' },
    { code: 'P80', route: 'pages/about-sitemap.html', targetCode: 'P13', targetHref: 'atlas.html' },
    { code: 'P86', route: 'pages/glossary.html', targetCode: 'P30', targetHref: 'learn.html' },
    { code: 'P131', route: 'pages/multi-approve.html', targetCode: 'P39', targetHref: 'review.html' },
    { code: 'P137', route: 'pages/rice-calendar.html', targetCode: 'P08', targetHref: 'season.html' },
    { code: 'P142', route: 'pages/pest-outbreak-radar.html', targetCode: 'P130', targetHref: 'alerts.html' },
    { code: 'P146', route: 'pages/field-expeditions.html', targetCode: 'P104', targetHref: 'field-trips.html' },
    { code: 'P149', route: 'pages/farmer-portal.html', targetCode: 'P136', targetHref: 'ipm-advisor.html' },
    { code: 'P151', route: 'pages/leaderboard-seasons.html', targetCode: 'P59', targetHref: 'achievements.html' },
    { code: 'P153', route: 'pages/mentor-network.html', targetCode: 'P69', targetHref: 'directory.html' },
    { code: 'P160', route: 'pages/api-sandbox.html', targetCode: 'P18', targetHref: 'api-portal.html' },
    { code: 'P161', route: 'pages/data-quality-audit.html', targetCode: 'P132', targetHref: 'data-quality.html' },
    { code: 'P162', route: 'pages/storage-cdn.html', targetCode: 'P133', targetHref: 'backup.html' },
    { code: 'P15', route: 'pages/identify.html', targetCode: 'P14', targetHref: 'ask.html', hash: '#vision' },
    { code: 'P147', route: 'pages/peer-discussion.html', targetCode: 'P14', targetHref: 'ask.html', hash: '#forum' },
    { code: 'P49', route: 'pages/genealogy.html', targetCode: 'P06', targetHref: 'taxonomy.html', hash: '#cladogram' },
    { code: 'P140', route: 'pages/dichotomous-key.html', targetCode: 'P06', targetHref: 'taxonomy.html', hash: '#key' },
    { code: 'P125', route: 'pages/synonyms.html', targetCode: 'P06', targetHref: 'taxonomy.html', hash: '#explorer' },
    { code: 'P141', route: 'pages/province-atlas.html', targetCode: 'P07', targetHref: 'map.html', hash: '#atlas-main' },
    { code: 'P66', route: 'pages/game.html', targetCode: 'P30', targetHref: 'learn.html', hash: '#tab-game' },
    { code: 'P67', route: 'pages/quiz-1000.html', targetCode: 'P30', targetHref: 'learn.html', hash: '#tab-quiz-1000' },
    { code: 'P107', route: 'pages/learning-paths.html', targetCode: 'P30', targetHref: 'learn.html', hash: '#tab-paths' },
    { code: 'P108', route: 'pages/flashcards.html', targetCode: 'P30', targetHref: 'learn.html', hash: '#tab-flashcards' },
    { code: 'P109', route: 'pages/practice-review.html', targetCode: 'P30', targetHref: 'learn.html', hash: '#tab-review' },
    { code: 'P105', route: 'pages/trip-planner.html', targetCode: 'P104', targetHref: 'field-trips.html', hash: '#tab-planner' },
    { code: 'P106', route: 'pages/field-checklist.html', targetCode: 'P104', targetHref: 'field-trips.html', hash: '#tab-checklist' },
    { code: 'P64', route: 'pages/watchlist.html', targetCode: 'P63', targetHref: 'collections.html', hash: '#tab-watchlist' },
    { code: 'P110', route: 'pages/collection-detail.html', targetCode: 'P63', targetHref: 'collections.html', hash: '#tab-detail' },
    { code: 'P111', route: 'pages/saved-searches.html', targetCode: 'P63', targetHref: 'collections.html', hash: '#tab-searches' },
    { code: 'P99', route: 'pages/plant-edit.html', targetCode: 'P35', targetHref: 'species-edit.html', hash: '#tab-plant' },
    { code: 'P101', route: 'pages/disease-edit.html', targetCode: 'P35', targetHref: 'species-edit.html', hash: '#tab-disease' },
    { code: 'P93', route: 'pages/taxon-edit.html', targetCode: 'P35', targetHref: 'species-edit.html', hash: '#tab-taxon' },
    { code: 'P20', route: 'pages/login-email-otp.html', targetCode: 'P19', targetHref: 'login.html', hash: '#tab-email-otp' },
    { code: 'P21', route: 'pages/login-phone-otp.html', targetCode: 'P19', targetHref: 'login.html', hash: '#tab-phone-otp' },
    { code: 'P23', route: 'pages/register-email-otp.html', targetCode: 'P22', targetHref: 'register.html', hash: '#tab-email-otp' },
    { code: 'P24', route: 'pages/register-phone-otp.html', targetCode: 'P22', targetHref: 'register.html', hash: '#tab-phone-otp' },
    { code: 'P26', route: 'pages/forgot-email-otp.html', targetCode: 'P25', targetHref: 'forgot-password.html', hash: '#tab-email-otp' },
    { code: 'P27', route: 'pages/forgot-phone-otp.html', targetCode: 'P25', targetHref: 'forgot-password.html', hash: '#tab-phone-otp' },
    { code: 'P44', route: 'pages/forgot-sent.html', targetCode: 'P25', targetHref: 'forgot-password.html', hash: '#tab-sent' },
    { code: 'P46', route: 'pages/verify-identity-step2.html', targetCode: 'P45', targetHref: 'verify-identity.html', hash: '#tab-step2' },
    { code: 'P47', route: 'pages/verify-identity-step3.html', targetCode: 'P45', targetHref: 'verify-identity.html', hash: '#tab-step3' },
    { code: 'P48', route: 'pages/verify-otp.html', targetCode: 'P45', targetHref: 'verify-identity.html', hash: '#tab-otp' },
    { code: 'P116', route: 'pages/dataset-detail.html', targetCode: 'P16', targetHref: 'data.html', hash: '#tab-detail' },
    { code: 'P165', route: 'pages/dataset-download.html', targetCode: 'P16', targetHref: 'data.html', hash: '#tab-download' },
    { code: 'P115', route: 'pages/import-history.html', targetCode: 'P114', targetHref: 'import-data.html', hash: '#tab-history' },
    { code: 'P88', route: 'pages/feedback-queue.html', targetCode: 'P39', targetHref: 'review.html', hash: '#tab-feedback' },
    { code: 'P89', route: 'pages/image-review.html', targetCode: 'P39', targetHref: 'review.html', hash: '#tab-image-review' },
    { code: 'P119', route: 'pages/report-detail.html', targetCode: 'P118', targetHref: 'scheduled-reports.html', hash: '#tab-report-detail' },
    { code: 'P167', route: 'pages/ops-user-behavior.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#behavior' },
    { code: 'P168', route: 'pages/ops-traffic-bandwidth.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#traffic' },
    { code: 'P169', route: 'pages/ops-access-sessions.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#sessions' },
    { code: 'P170', route: 'pages/ops-geo-location.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#geo' },
    { code: 'P171', route: 'pages/ops-ip-threat-soc.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#ipSoc' },
    { code: 'P172', route: 'pages/ops-device-telemetry.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#devices' },
    { code: 'P173', route: 'pages/ops-search-content-intel.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#searchIntel' },
    { code: 'P174', route: 'pages/ops-db-storage-scale.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#dbScale' },
    { code: 'P175', route: 'pages/ops-ai-cost-finops.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#finops' },
    { code: 'P176', route: 'pages/ops-security-compliance.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#compliance' },
    { code: 'P177', route: 'pages/ops-executive-warroom.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#warroom' },
    { code: 'P178', route: 'pages/ops-distributed-tracing.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#tracing' },
    { code: 'P179', route: 'pages/ops-rum-synthetic.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#rumSynthetic' },
    { code: 'P180', route: 'pages/ops-slo-incidents.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#sloIncidents' },
    { code: 'P181', route: 'pages/ops-ebpf-servicemap.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#ebpfMap' },
    { code: 'P182', route: 'pages/ops-ai-llm-drift.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#aiDrift' },
    { code: 'P183', route: 'pages/ops-data-lineage-obs.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#dataLineage' },
    { code: 'P184', route: 'pages/ops-siem-mitre-ueba.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#siemMitre' },
    { code: 'P185', route: 'pages/ops-sbom-cve-dr.html', targetCode: 'P166', targetHref: 'ops-command-analytics.html', hash: '#sbomDr' }
  ];
  // BẢNG 2: Roles (5 vai trò chuẩn)
  var ROLES = [
    {
      id: 'guest',
      level: 0,
      name: 'Khách (Công chúng)',
      shortName: 'Khách',
      badge: 'Công khai · Đã duyệt',
      description: 'Chỉ xem nội dung đã duyệt công khai; tọa độ loài Sách Đỏ tự động làm mờ lưới 5×5 km.'
    },
    {
      id: 'member',
      level: 1,
      name: 'Thành viên & CTV thực địa',
      shortName: 'Thành viên',
      badge: 'Đóng góp',
      description: 'Được gửi quan sát thực địa, đề xuất chỉnh sửa hồ sơ loài dạng nháp, theo dõi thông báo và xuất dữ liệu cơ bản.'
    },
    {
      id: 'expert',
      level: 2,
      name: 'Chuyên gia kiểm duyệt',
      shortName: 'Chuyên gia',
      badge: 'Kiểm duyệt bốn mắt',
      description: 'Thẩm định khoa học bốn mắt, xử lý xung đột lợi ích và xem tọa độ chính xác trong phạm vi vùng, nhóm loài được giao.'
    },
    {
      id: 'admin',
      level: 3,
      name: 'Quản trị viên hệ thống',
      shortName: 'Quản trị',
      badge: 'Vận hành',
      description: 'Vận hành bảng điều khiển, kiểm soát chi phí trí tuệ nhân tạo và tra cứu nhật ký thay đổi.'
    },
    {
      id: 'director',
      level: 4,
      name: 'Viện trưởng (Toàn quyền)',
      shortName: 'Viện trưởng',
      badge: 'Toàn quyền',
      description: 'Điều hành toàn bộ hệ thống, gồm trung tâm giám sát và quyền truy cập của từng vai trò.'
    }
  ];

  // BẢNG 4: UserRoles (Hồ sơ mẫu + thuộc tính ABAC)
  var USER_ROLES = [
    {
      userId: 'U-GUEST-00',
      fullName: 'Khách tham quan ĐBSCL',
      email: 'khach@biosphere-wiki.vn',
      roleId: 'guest',
      title: 'Người tra cứu công khai',
      station: 'Cổng tra cứu mở',
      regionScope: '13 tỉnh ĐBSCL (Che tọa độ nhạy cảm)',
      taxonScope: 'Chỉ loài đã duyệt',
      coordPolicy: 'Làm mờ 5×5 km với loài VU/EN/CR',
      delegationExpiry: 'Không áp dụng',
      coiDeclared: false
    },
    {
      userId: 'U-MEM-104',
      fullName: 'Nguyễn Minh Khoa',
      email: 'khoa.nguyen@ctu.edu.vn',
      roleId: 'member',
      title: 'Cộng tác viên thực địa',
      station: 'Trạm Cần Thơ – Hậu Giang',
      regionScope: 'Cần Thơ · Hậu Giang · Vĩnh Long',
      taxonScope: 'Côn trùng ruộng lúa & Thực vật ngập nước',
      coordPolicy: 'Gửi GPS gốc (ẩn khi xuất bản nếu nhạy cảm)',
      delegationExpiry: '2027-06-30',
      coiDeclared: true
    },
    {
      userId: 'U-EXP-021',
      fullName: 'TS. Lê Thị Thảo Nguyên',
      email: 'thaonguyen.le@vien-sinhhoc.vn',
      roleId: 'expert',
      title: 'Chuyên gia Côn trùng & Thực vật',
      station: 'Phòng Nghiên cứu ĐBSCL · An Giang',
      regionScope: 'An Giang · Đồng Tháp · Kiên Giang (ABAC)',
      taxonScope: 'Côn trùng và thực vật bản địa',
      coordPolicy: 'Xem tọa độ chính xác trong phạm vi được giao',
      delegationExpiry: '2027-12-31 (Ủy quyền 365 ngày)',
      coiDeclared: true
    },
    {
      userId: 'U-ADM-008',
      fullName: 'ThS. Trần Quốc Bảo',
      email: 'quocbao.tran@biosphere-wiki.vn',
      roleId: 'admin',
      title: 'Data Steward & Quản trị vận hành',
      station: 'Trung tâm Dữ liệu Sinh quyển ĐBSCL',
      regionScope: 'Toàn ĐBSCL (13 tỉnh)',
      taxonScope: 'Toàn bộ nhóm sinh vật & Dataset DOI',
      coordPolicy: 'Xem WGS84 gốc + Kiểm soát xuất DwC-A',
      delegationExpiry: '2027-09-30',
      coiDeclared: true
    },
    {
      userId: 'U-DIR-001',
      fullName: 'PGS.TS. Võ Hoàng Trí',
      email: 'vientruong@biosphere-wiki.vn',
      roleId: 'director',
      title: 'Viện trưởng · Chủ thể vận hành GĐ1',
      station: 'Ban Lãnh đạo Viện Nghiên cứu ĐBSCL',
      regionScope: 'Toàn ĐBSCL & Đối tác Quốc tế (GBIF)',
      taxonScope: 'Toàn bộ hệ thống',
      coordPolicy: 'Toàn quyền truy xuất & cấu hình ẩn tọa độ',
      delegationExpiry: 'Nhiệm kỳ Giai đoạn 1 (2026–2030)',
      coiDeclared: true
    }
  ];

  // Danh sách trang bị chặn mặc định theo từng vai trò (chỉ giữ mã thuộc PAGES; P166 hợp nhất 20 phân hệ giám sát ẩn hoàn toàn với user thường)
  // Siết Zero-Load 22/12/2026 (anh Trí ủy quyền Ly Ly tự quyết): 17 trang Hệ thống từng mở cho guest
  // nay phân tầng — giữ guest showcase: P33, P69, P154, P164; member+: P17, P53, P68;
  // expert+: P78, P156, P157, P161; admin/director: P71, P79, P155, P158, P159, P160.
  var DENIED_BY_ROLE = {
    guest: ['P114', 'P117', 'P118', 'P34', 'P35', 'P37', 'P38', 'P39', 'P40', 'P41', 'P42', 'P43', 'P36', 'P60', 'P65', 'P72', 'P75', 'P76', 'P77', 'P90', 'P91', 'P92', 'P126', 'P132', 'P133', 'P163', 'P166', 'P17', 'P53', 'P68', 'P78', 'P156', 'P157', 'P161', 'P71', 'P79', 'P155', 'P158', 'P159', 'P160'],
    member: ['P114', 'P117', 'P118', 'P39', 'P40', 'P41', 'P42', 'P43', 'P36', 'P72', 'P76', 'P90', 'P92', 'P126', 'P132', 'P133', 'P163', 'P166', 'P78', 'P156', 'P157', 'P161', 'P71', 'P79', 'P155', 'P158', 'P159', 'P160'],
    expert: ['P117', 'P118', 'P41', 'P42', 'P43', 'P36', 'P72', 'P76', 'P90', 'P133', 'P163', 'P166', 'P71', 'P79', 'P155', 'P158', 'P159', 'P160'],
    admin: ['P36'],
    director: []
  };

  function buildDefaultRolePages() {
    var matrix = {};
    ROLES.forEach(function (role) {
      var rid = role.id;
      var denied = DENIED_BY_ROLE[rid] || [];
      matrix[rid] = {};
      PAGES.forEach(function (p) {
        var allowed = denied.indexOf(p.code) === -1;
        var isContribPage = (p.code === 'P99' || p.code === 'P101' || p.code === 'P114' || p.code === 'P34' || p.code === 'P35' || p.code === 'P54' || p.code === 'P65' || p.code === 'P93');
        var isReviewPage = (p.code === 'P39' || p.code === 'P40' || p.code === 'P92' || p.code === 'P88' || p.code === 'P89');
        var isAdminPage = (p.code === 'P117' || p.code === 'P118' || p.code === 'P119' || p.code === 'P41' || p.code === 'P42' || p.code === 'P43' || p.code === 'P36' || p.code === 'P72' || p.code === 'P76' || p.code === 'P79' || p.code === 'P90' || p.code === 'P92' || p.code === 'P166');
        var isDataPage = (p.code === 'P114' || p.code === 'P115' || p.code === 'P116' || p.code === 'P16' || p.code === 'P17' || p.code === 'P18' || p.code === 'P165' || p.code === 'P85');

        matrix[rid][p.code] = {
          allowed: allowed,
          view: allowed,
          create: allowed && (isContribPage && (rid === 'member' || rid === 'expert' || rid === 'admin' || rid === 'director')),
          edit: allowed && ((isContribPage && rid !== 'guest') || (isAdminPage && (rid === 'admin' || rid === 'director'))),
          delete: allowed && (rid === 'admin' || rid === 'director') && (isContribPage || isAdminPage),
          approve: allowed && isReviewPage && (rid === 'expert' || rid === 'admin' || rid === 'director'),
          exportData: allowed && (isDataPage || isAdminPage || p.code === 'P12') && rid !== 'guest'
        };
      });
    });
    return matrix;
  }

  // BẢNG 5: PageFunctions (Quyền nút chức năng gắn [data-rbac-func="..."])
  var DEFAULT_PAGE_FUNCTIONS = [
    {
      code: 'F_VIEW_EXACT_GPS',
      pageCode: 'P07',
      title: 'Xem tọa độ WGS84 chính xác (loài nhạy cảm)',
      description: 'Hiển thị tọa độ gốc không làm mờ 5×5 km đối với loài thuộc Sách Đỏ IUCN (VU/EN/CR).',
      abacRule: 'Giới hạn theo vùng ABAC & cam kết bảo mật tọa độ',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_SUBMIT_OBSERVATION',
      pageCode: 'P34',
      title: 'Gửi quan sát thực địa mới',
      description: 'Tạo bản ghi quan sát kèm ảnh và tọa độ gửi vào hàng đợi kiểm duyệt 4 mắt.',
      abacRule: 'Yêu cầu tài khoản đã xác thực tối thiểu Member',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_EDIT_SPECIES',
      pageCode: 'P35',
      title: 'Đề xuất cập nhật hồ sơ loài (EAV)',
      description: 'Chỉnh sửa mô tả hình thái, sinh thái và bổ sung trích dẫn DOI dạng nháp.',
      abacRule: 'Không tự duyệt thay đổi của chính mình (BR-06)',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_APPROVE_4EYES',
      pageCode: 'P39',
      title: 'Phê duyệt / Trả lại hồ sơ (4 mắt BR-06)',
      description: 'Xác nhận xuất bản công khai (BR-02) hoặc từ chối kèm lý do bắt buộc.',
      abacRule: 'Chuyên gia đúng nhóm loài & không trùng tác giả bài',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_RESOLVE_CONFLICT',
      pageCode: 'P40',
      title: 'Xử lý xung đột lợi ích & Khiếu nại 24h',
      description: 'Chốt phương án giải quyết tranh chấp định danh hoặc ẩn khẩn cấp tọa độ.',
      abacRule: 'Yêu cầu khai báo COI hợp lệ trong năm hiện tại',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_EXPORT_DWC',
      pageCode: 'P16',
      title: 'Xuất gói dữ liệu Darwin Core / GeoJSON',
      description: 'Tải bộ dữ liệu chuẩn GBIF kèm metadata nguồn gốc provenance và giấy phép CC.',
      abacRule: 'Tự động ẩn tọa độ loài nhạy cảm nếu xuất ở mức phổ thông',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_MANAGE_QUOTA',
      pageCode: 'P42',
      title: 'Điều chỉnh trần AI Quota & Bộ định tuyến',
      description: 'Cấu hình ngưỡng 50/80/95% ngân sách API và ưu tiên nhánh YOLO Jetson local.',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_EXPORT_AUDIT',
      pageCode: 'P43',
      title: 'Trích xuất Audit Log bất biến',
      description: 'Kết xuất lịch sử phân quyền và kiểm duyệt phục vụ kiểm toán độc lập.',
      abacRule: 'Chỉ đọc (Append-only), không cho phép sửa xóa nhật ký',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_TOGGLE_RBAC',
      pageCode: 'P36',
      title: 'Bật / tắt ma trận RolePages & ABAC',
      description: 'Thay đổi quyền truy cập từng trang và chức năng theo thời gian thực.',
      abacRule: 'Đặc quyền mặc định chỉ dành cho Viện trưởng (Director)',
      roles: { guest: false, member: false, expert: false, admin: false, director: true }
    },
    {
      code: 'F_GRANT_ROLE',
      pageCode: 'P36',
      title: 'Cấp / thu hồi vai trò nội bộ có thời hạn',
      description: 'Phê duyệt nâng hạng chuyên gia theo vùng ĐBSCL, nhóm loài và hạn ủy quyền.',
      abacRule: 'Ghi nhận bắt buộc vào Audit Log bất biến',
      roles: { guest: false, member: false, expert: false, admin: false, director: true }
    },
    {
      code: 'F_RECORD_BACKBONE',
      pageCode: 'P92',
      title: 'Ghi kết quả đối chiếu Backbone & Chuyển Chi (C17)',
      description: 'Lưu trạng thái đối chiếu GBIF/COL/WFO và thực hiện MoveToGenus kèm kiểm tra 4 mắt.',
      abacRule: 'Chuyên gia trở lên, chống tự duyệt (BR-06)',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_UPLOAD_MEDIA',
      pageCode: 'P84',
      title: 'Đăng ký Media sinh học SD-4 (Nháp)',
      description: 'Gửi metadata ảnh giải phẫu, âm thanh hoặc mô hình 3D vào hàng đợi duyệt.',
      abacRule: 'Thành viên trở lên (BR-02: chỉ công khai sau duyệt)',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_ISSUE_CERTIFICATE',
      pageCode: 'P60',
      title: 'Cấp / Cấp lại mã chứng nhận KB-CERT',
      description: 'Sinh mã chứng nhận đóng góp và thu hồi mã cũ trong một giao dịch.',
      abacRule: 'Thành viên có tối thiểu 1 đóng góp Đã duyệt',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_SYNC_NOTEBOOK',
      pageCode: 'P65',
      title: 'Đồng bộ Sổ tay thực địa lên máy chủ (C-08)',
      description: 'Đẩy ghi chú ngoại tuyến lên /api/v1/notebook theo hạn mức 50 bản/ngày.',
      abacRule: 'Mỗi người dùng chỉ thấy bản ghi của chính mình',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_ROTATE_JETSON_KEY',
      pageCode: 'P72',
      title: 'Tạo, xoay vòng & thu hồi Jetson API Key',
      description: 'Quản trị khóa kb_live_... (SHA-256 + salt, scope metadata:read, 60 req/phút).',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_MODERATE_BAN',
      pageCode: 'P76',
      title: 'Gỡ lệnh chặn IP / Device / API Key',
      description: 'Xử lý hàng đợi rate-limit ban và ghi nhận AuditLog bất biến.',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_MANAGE_INFRA',
      pageCode: 'P79',
      title: 'Kiểm tra chẩn đoán hạ tầng & Cache nội bộ',
      description: 'Xem chi tiết cấu hình server .100 PostgreSQL 16, SeaweedFS S3 và RAG Sidecar.',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_VIEW_TELEMETRY',
      pageCode: 'P166',
      title: 'Xem Trung tâm Thống kê & Giám sát Hợp nhất 360° (P166)',
      description: 'Truy cập 19–20 phân hệ hợp nhất: BI, Hành vi, Lưu lượng, Vị trí, IP/WAF, Thiết bị, FinOps, Tracing, RUM, SRE, eBPF, AI Drift, Lineage, SIEM & SBOM/DR.',
      abacRule: 'Ẩn hoàn toàn với người dùng thường; chỉ mở từ bậc Quản trị viên trở lên',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_REVOKE_SESSION',
      pageCode: 'P166',
      title: 'Thu hồi phiên đăng nhập nóng (Force Logout)',
      description: 'Vô hiệu hóa ngay token/phiên nghi vấn của người dùng và ghi AuditLog bất biến.',
      abacRule: 'Chỉ Quản trị viên và Viện trưởng (bảo vệ phiên của Viện trưởng)',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_BLOCK_IP',
      pageCode: 'P166',
      title: 'Chặn nóng địa chỉ IP / CIDR trên tường lửa WAF',
      description: 'Thêm/gỡ quy tắc chặn bot scraping, Tor Exit, SQLi/XSS probe và lưu AuditLog.',
      abacRule: 'Chỉ Quản trị viên và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_EMERGENCY_SWITCH',
      pageCode: 'P166',
      title: 'Kích hoạt công tắc khẩn cấp War Room (Global Lockdown)',
      description: 'Bật/tắt chế độ khóa toàn cục, chỉ đọc khẩn cấp và Geofencing toàn hệ thống.',
      abacRule: 'Độc quyền Viện trưởng (director)',
      roles: { guest: false, member: false, expert: false, admin: false, director: true }
    },
    {
      code: 'F_OPS_TRACE_PROFILE',
      pageCode: 'P166',
      title: 'Xem Distributed Tracing & Continuous Profiling (OTel/eBPF)',
      description: 'Truy cập trace waterfall W3C, cấu hình Tail-Based Sampling và hàm nóng CPU/RAM.',
      abacRule: 'Chỉ Quản trị viên và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_INCIDENT_CMD',
      pageCode: 'P166',
      title: 'Điều phối sự cố SEV-1/2/3 & Blameless Postmortem',
      description: 'Chuyển trạng thái Investigating/Mitigated/Resolved và quản lý SRE Error Budget.',
      abacRule: 'Chỉ Quản trị viên và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_AI_FREEZE',
      pageCode: 'P166',
      title: 'Đóng băng phiên bản mô hình AI & Xếp tái huấn luyện Drift',
      description: 'Dừng rollout ChatBot AI / YOLOv12 khi Groundedness giảm hoặc PSI >= 0.20.',
      abacRule: 'Chỉ Quản trị viên và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_OPS_SIEM_CONTAIN',
      pageCode: 'P166',
      title: 'Kích hoạt Containment Playbook SIEM / MITRE / UEBA',
      description: 'Cô lập tác nhân người dùng hoặc SYSTEM Agent bất thường và quản lý Honeytrap.',
      abacRule: 'Chỉ Quản trị viên và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    }
  ];

  // Khởi tạo dữ liệu sống (được đồng bộ với localStorage)
  var RolePages = buildDefaultRolePages();
  var PageFunctions = DEFAULT_PAGE_FUNCTIONS.map(function (fn) {
    return {
      code: fn.code,
      pageCode: fn.pageCode,
      title: fn.title,
      description: fn.description,
      abacRule: fn.abacRule,
      roles: Object.assign({}, fn.roles)
    };
  });

  function readOverrides() {
    try {
      var raw = localStorage.getItem(OVERRIDES_KEY);
      if (!raw) return { rolePages: {}, functions: {} };
      var parsed = JSON.parse(raw);
      return {
        rolePages: (parsed && typeof parsed.rolePages === 'object' && parsed.rolePages) ? parsed.rolePages : {},
        functions: (parsed && typeof parsed.functions === 'object' && parsed.functions) ? parsed.functions : {}
      };
    } catch (_) {
      return { rolePages: {}, functions: {} };
    }
  }

  function writeOverrides(ov) {
    try {
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(ov));
    } catch (_) {
      // Bỏ qua nếu môi trường chặn localStorage
    }
  }

  function syncFromStorage() {
    var baseRP = buildDefaultRolePages();
    var ov = readOverrides();

    // Cập nhật in-place để các tham chiếu giữ nguyên pointer
    ROLES.forEach(function (r) {
      var rid = r.id;
      if (!RolePages[rid]) RolePages[rid] = {};
      PAGES.forEach(function (p) {
        var defPerm = baseRP[rid][p.code];
        var custom = ov.rolePages[rid] && ov.rolePages[rid][p.code];
        if (typeof custom === 'boolean') {
          RolePages[rid][p.code] = Object.assign({}, defPerm, { allowed: custom, view: custom });
        } else if (custom && typeof custom === 'object') {
          RolePages[rid][p.code] = Object.assign({}, defPerm, custom);
        } else {
          RolePages[rid][p.code] = Object.assign({}, defPerm);
        }
      });
    });

    DEFAULT_PAGE_FUNCTIONS.forEach(function (defFn, idx) {
      var target = PageFunctions[idx];
      ROLES.forEach(function (r) {
        var rid = r.id;
        var customFn = ov.functions[rid] && ov.functions[rid][defFn.code];
        target.roles[rid] = (typeof customFn === 'boolean') ? customFn : !!defFn.roles[rid];
      });
    });
  }

  syncFromStorage();

  function emitManifestChange(detail) {
    try {
      window.dispatchEvent(new CustomEvent('wiki:manifest-change', { detail: detail || {} }));
      document.dispatchEvent(new CustomEvent('wiki:manifest-change', { detail: detail || {} }));
    } catch (_) {
      // Bỏ qua nếu môi trường không hỗ trợ CustomEvent
    }
  }

  function normalizeRoleId(roleId) {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.normalizeRole === 'function') {
      return window.WIKI_ROLES.normalizeRole(roleId);
    }
    var r = String(roleId || 'guest').trim().toLowerCase();
    return RolePages[r] ? r : 'guest';
  }

  function normalizeRouteInput(val) {
    var clean = String(val || '').trim().split('#')[0].split('?')[0].replace(/\\/g, '/');
    clean = clean.replace(/^\/+/, '');
    if (clean === '' || clean === '/') return 'index.html';
    if (clean.indexOf('/') === -1 && clean !== 'index.html' && clean.endsWith('.html')) {
      return 'pages/' + clean;
    }
    return clean;
  }

  function getPage(routeOrCode) {
    if (!routeOrCode) return null;
    var raw = String(routeOrCode).trim();
    // Tự động ánh xạ 55 mã/URL cũ đã gộp sang Siêu Trang chuẩn để kế thừa chính sách RBAC
    var upperInit = raw.toUpperCase();
    var normInit = normalizeRouteInput(raw);
    var baseInit = normInit.split('/').pop();
    for (var m = 0; m < MERGED_REDIRECTS.length; m++) {
      var rd = MERGED_REDIRECTS[m];
      if (upperInit === rd.code || normInit === rd.route || baseInit === rd.route.split('/').pop()) {
        raw = rd.targetCode;
        break;
      }
    }
    var upper = raw.toUpperCase();
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].code === upper) return PAGES[i];
    }
    var norm = normalizeRouteInput(raw);
    for (var j = 0; j < PAGES.length; j++) {
      if (PAGES[j].route === norm) return PAGES[j];
    }
    var baseName = norm.split('/').pop();
    for (var k = 0; k < PAGES.length; k++) {
      if (PAGES[k].route.split('/').pop() === baseName) return PAGES[k];
    }
    return null;
  }

  function getRoleObj(roleId) {
    var rid = normalizeRoleId(roleId);
    for (var i = 0; i < ROLES.length; i++) {
      if (ROLES[i].id === rid) return ROLES[i];
    }
    return ROLES[0];
  }

  function getUserProfile(roleId) {
    var rid = normalizeRoleId(roleId);
    for (var i = 0; i < USER_ROLES.length; i++) {
      if (USER_ROLES[i].roleId === rid) return USER_ROLES[i];
    }
    return USER_ROLES[0];
  }

  function getRolePagePermissions(roleId, routeOrCode) {
    var rid = normalizeRoleId(roleId);
    var page = getPage(routeOrCode);
    if (!page) {
      return { allowed: true, view: true, create: false, edit: false, delete: false, approve: false, exportData: false };
    }
    var perm = RolePages[rid] && RolePages[rid][page.code];
    return perm ? Object.assign({}, perm) : { allowed: false, view: false, create: false, edit: false, delete: false, approve: false, exportData: false };
  }

  function isPageAllowed(roleId, routeOrCode) {
    var page = getPage(routeOrCode);
    if (!page) return true;
    if (page.isSystemBypass) return true;
    var perm = getRolePagePermissions(roleId, page.code);
    return !!perm.allowed;
  }

  function hasFunctionPermission(roleId, funcCode) {
    var rid = normalizeRoleId(roleId);
    var code = String(funcCode || '').trim();
    for (var i = 0; i < PageFunctions.length; i++) {
      if (PageFunctions[i].code === code) {
        return !!PageFunctions[i].roles[rid];
      }
    }
    return false;
  }

  function getManifestForRole(roleId) {
    var rid = normalizeRoleId(roleId);
    var allowedPages = PAGES.filter(function (p) {
      return RolePages[rid] && RolePages[rid][p.code] && RolePages[rid][p.code].allowed;
    }).sort(function (a, b) {
      return a.order - b.order;
    }).map(function (p) {
      return Object.assign({}, p, { permissions: Object.assign({}, RolePages[rid][p.code]) });
    });

    var groupedNav = {};
    MENU_GROUPS.forEach(function (g) { groupedNav[g] = []; });

    allowedPages.forEach(function (p) {
      if (!groupedNav[p.menuGroup]) groupedNav[p.menuGroup] = [];
      groupedNav[p.menuGroup].push(p);
    });

    var spaceNav = NAV_SPACES.map(function (space) {
      var sections = space.sections.map(function (section) {
        return {
          id: section.id,
          label: section.label,
          icon: section.icon,
          pages: allowedPages.filter(function (p) { return p.presentationSection === section.id; })
        };
      });
      return {
        id: space.id,
        label: space.label,
        description: space.description,
        icon: space.icon,
        sections: sections,
        total: sections.reduce(function (sum, section) { return sum + section.pages.length; }, 0)
      };
    });

    var domainNav = MENU_DOMAINS.map(function (dom) {
      var groups = dom.groups.map(function (gName) {
        return { name: gName, pages: groupedNav[gName] || [] };
      });
      var total = groups.reduce(function (sum, g) { return sum + g.pages.length; }, 0);
      return {
        id: dom.id,
        label: dom.label,
        shortLabel: dom.shortLabel,
        icon: dom.icon,
        groups: groups,
        total: total
      };
    });

    var allowedFunctions = PageFunctions.filter(function (fn) {
      return !!fn.roles[rid];
    }).map(function (fn) {
      return fn.code;
    });

    return {
      role: getRoleObj(rid),
      userProfile: getUserProfile(rid),
      allowedPages: allowedPages,
      groupedNav: groupedNav,
      domainNav: domainNav,
      spaceNav: spaceNav,
      allowedFunctions: allowedFunctions,
      stats: {
        allowedCount: allowedPages.length,
        totalCount: PAGES.length,
        deniedCount: PAGES.length - allowedPages.length
      }
    };
  }

  function setRolePageAllowed(roleId, pageCode, allowed) {
    var rid = normalizeRoleId(roleId);
    var page = getPage(pageCode);
    if (!page) return false;
    var ov = readOverrides();
    if (!ov.rolePages[rid]) ov.rolePages[rid] = {};
    var prevObj = (typeof ov.rolePages[rid][page.code] === 'object') ? ov.rolePages[rid][page.code] : {};
    ov.rolePages[rid][page.code] = Object.assign({}, RolePages[rid][page.code], prevObj, {
      allowed: !!allowed,
      view: !!allowed
    });
    writeOverrides(ov);
    syncFromStorage();
    emitManifestChange({ type: 'role-page', roleId: rid, pageCode: page.code, allowed: !!allowed });
    return !!RolePages[rid][page.code].allowed;
  }

  function setRolePageAction(roleId, pageCode, actionKey, value) {
    var rid = normalizeRoleId(roleId);
    var page = getPage(pageCode);
    if (!page) return null;
    var ov = readOverrides();
    if (!ov.rolePages[rid]) ov.rolePages[rid] = {};
    var nextObj = Object.assign({}, RolePages[rid][page.code]);
    nextObj[actionKey] = !!value;
    if (actionKey === 'allowed') nextObj.view = !!value;
    ov.rolePages[rid][page.code] = nextObj;
    writeOverrides(ov);
    syncFromStorage();
    emitManifestChange({ type: 'role-page-action', roleId: rid, pageCode: page.code, action: actionKey, value: !!value });
    return Object.assign({}, RolePages[rid][page.code]);
  }

  function setFunctionPermission(roleId, funcCode, allowed) {
    var rid = normalizeRoleId(roleId);
    var code = String(funcCode || '').trim();
    var ov = readOverrides();
    if (!ov.functions[rid]) ov.functions[rid] = {};
    ov.functions[rid][code] = !!allowed;
    writeOverrides(ov);
    syncFromStorage();
    emitManifestChange({ type: 'page-function', roleId: rid, funcCode: code, allowed: !!allowed });
    return hasFunctionPermission(rid, code);
  }

  function resetOverrides() {
    try {
      localStorage.removeItem(OVERRIDES_KEY);
    } catch (_) {
      // Bỏ qua nếu chặn storage
    }
    syncFromStorage();
    emitManifestChange({ type: 'reset' });
    return getStatsByRole();
  }

  function getStatsByRole() {
    var res = {};
    ROLES.forEach(function (r) {
      var allowed = 0;
      PAGES.forEach(function (p) {
        if (RolePages[r.id] && RolePages[r.id][p.code] && RolePages[r.id][p.code].allowed) allowed++;
      });
      res[r.id] = { allowed: allowed, total: PAGES.length, denied: PAGES.length - allowed };
    });
    return res;
  }

  window.WIKI_MANIFEST = {
    STORAGE_KEY: OVERRIDES_KEY,
    MENU_DOMAINS: MENU_DOMAINS,
    NAV_SPACES: NAV_SPACES,
    classifyPresentation: classifyPresentation,
    MULTI_PLANE_META: MULTI_PLANE_META,
    MENU_GROUPS: MENU_GROUPS,
    getDomainForGroup: getDomainForGroup,
    Pages: PAGES,
    Redirects: MERGED_REDIRECTS,
    Roles: ROLES,
    RolePages: RolePages,
    UserRoles: USER_ROLES,
    PageFunctions: PageFunctions,
    getPage: getPage,
    getRole: getRoleObj,
    getUserProfile: getUserProfile,
    getManifestForRole: getManifestForRole,
    getRolePagePermissions: getRolePagePermissions,
    isPageAllowed: isPageAllowed,
    hasFunctionPermission: hasFunctionPermission,
    setRolePageAllowed: setRolePageAllowed,
    setRolePageAction: setRolePageAction,
    setFunctionPermission: setFunctionPermission,
    resetOverrides: resetOverrides,
    getStatsByRole: getStatsByRole,
    syncFromStorage: syncFromStorage
  };
})();
