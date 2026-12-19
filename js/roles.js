// Bộ quản lý vai trò (Role & Persona State) cho Biosphere Wiki ĐBSCL — tương thích RBAC + ABAC 5 bảng.
// Giữ tương thích ngược 100% cho 5 bậc quyền cốt lõi: guest -> member -> expert -> admin -> director.
// Đồng thời chuẩn hóa hệ 41 vai trò chi tiết chia làm 2 nhánh: USER (29 vai trò con người) & SYSTEM (12 vai trò máy/hệ thống).
(function () {
  var STORAGE_KEY = 'wiki_role_v1';
  var LEGACY_KEY = 'wiki-demo-role';
  var PERSONA_KEY = 'wiki_persona_v1';

  // 5 bậc quyền cốt lõi (tương thích ngược tuyệt đối với WIKI_MANIFEST và bộ công cụ kiểm thử)
  var ROLES = [
    { id: 'guest', level: 0, label: 'Khách (Công chúng)', shortLabel: 'Khách' },
    { id: 'member', level: 1, label: 'Thành viên & CTV', shortLabel: 'Thành viên' },
    { id: 'expert', level: 2, label: 'Chuyên gia kiểm duyệt', shortLabel: 'Chuyên gia' },
    { id: 'admin', level: 3, label: 'Quản trị viên hệ thống', shortLabel: 'Quản trị' },
    { id: 'director', level: 4, label: 'Viện trưởng (Toàn quyền)', shortLabel: 'Viện trưởng' }
  ];

  var LEVELS = {
    guest: 0,
    member: 1,
    expert: 2,
    admin: 3,
    director: 4
  };

  var LABELS = {
    guest: 'Khách (Công chúng)',
    member: 'Thành viên & CTV',
    expert: 'Chuyên gia kiểm duyệt',
    admin: 'Quản trị viên hệ thống',
    director: 'Viện trưởng (Toàn quyền)'
  };

  // Hai nhánh chủ thể chuẩn hóa: Con người (USER) vs Máy/Hệ thống (SYSTEM)
  var ACTOR_TYPES = {
    USER: 'USER',
    SYSTEM: 'SYSTEM'
  };

  var ACTOR_BRANCHES = [
    {
      id: ACTOR_TYPES.USER,
      code: 'USER',
      badge: '[USER]',
      label: 'USER · Con người',
      title: 'Nhóm role USER — Mọi role là con người',
      roleCount: 29,
      groupCount: 6,
      selfApproveRule: 'Tuân thủ kiểm duyệt 4 mắt độc lập (BR-06) & khai báo xung đột lợi ích (COI).',
      description: 'Bao gồm 29 vai trò con người thuộc 6 phân nhóm: công chúng, cộng đồng giáo dục, chuyên gia biên tập, điều hành viện, dữ liệu/an toàn và đối tác.'
    },
    {
      id: ACTOR_TYPES.SYSTEM,
      code: 'SYSTEM',
      badge: '[SYSTEM]',
      label: 'SYSTEM · Máy / Hệ thống',
      title: 'Nhóm role SYSTEM — Mọi role là máy/hệ thống',
      roleCount: 12,
      groupCount: 3,
      selfApproveRule: 'Service Principal · Không tự duyệt khoa học (BR-06) · Mọi đề xuất AI phải qua hàng đợi 4 mắt.',
      description: 'Bao gồm 12 tác nhân máy và dịch vụ nền thuộc 3 phân nhóm: AI xử lý, tự động hóa vận hành và giám sát bảo vệ toàn vẹn.'
    }
  ];

  // 9 phân nhóm vai trò (6 nhóm USER + 3 nhóm SYSTEM)
  var ROLE_GROUPS = [
    {
      id: 'public_users',
      order: 1,
      actorType: ACTOR_TYPES.USER,
      label: 'Người dùng công cộng',
      title: '1. Người dùng công cộng',
      icon: 'public',
      badge: 'CÔNG KHAI & ĐĂNG KÝ',
      count: 2,
      description: 'Tra cứu tri thức mở ĐBSCL, bản đồ tự làm mờ tọa độ nhạy cảm và đóng góp quan sát cơ bản.'
    },
    {
      id: 'community_education',
      order: 2,
      actorType: ACTOR_TYPES.USER,
      label: 'Cộng đồng & giáo dục',
      title: '2. Cộng đồng & giáo dục',
      icon: 'school',
      badge: 'ABAC TRẠM / TRƯỜNG',
      count: 4,
      description: 'Mạng lưới cộng tác viên thực địa, học sinh/sinh viên STEM, giáo viên điều phối và người xác minh sơ bộ.'
    },
    {
      id: 'experts_editors',
      order: 3,
      actorType: ACTOR_TYPES.USER,
      label: 'Chuyên gia & biên tập',
      title: '3. Chuyên gia & biên tập',
      icon: 'biotech',
      badge: 'DUYỆT 4 MẮT · ABAC LOÀI',
      count: 5,
      description: 'Thẩm định khoa học 4 mắt theo nhóm sinh vật, biên tập hồ sơ DOI và chuẩn hóa cây phân loại.'
    },
    {
      id: 'institute_governance',
      order: 4,
      actorType: ACTOR_TYPES.USER,
      label: 'Điều hành viện nghiên cứu',
      title: '4. Điều hành viện nghiên cứu',
      icon: 'account_balance',
      badge: 'LÃNH ĐẠO · HỘI ĐỒNG · AUDIT',
      count: 6,
      description: 'Điều hành chiến lược viện, phê chuẩn chuẩn khoa học, bảo vệ đạo đức tọa độ Sách Đỏ và kiểm toán độc lập.'
    },
    {
      id: 'data_metadata_security',
      order: 5,
      actorType: ACTOR_TYPES.USER,
      label: 'Dữ liệu, siêu dữ liệu & an toàn',
      title: '5. Dữ liệu, siêu dữ liệu & an toàn',
      icon: 'shield_lock',
      badge: 'QUẢN TRỊ DỮ LIỆU & AN NINH',
      count: 8,
      description: 'Quản trị kho Darwin Core, vòng đời dữ liệu, thống kê siêu dữ liệu, quyền riêng tư, bảo mật, hạ tầng AI và điều tiết.'
    },
    {
      id: 'partners',
      order: 6,
      actorType: ACTOR_TYPES.USER,
      label: 'Đối tác',
      title: '6. Đối tác',
      icon: 'handshake',
      badge: 'LIÊN THÔNG & HỢP TÁC',
      count: 4,
      description: 'Hợp tác học thuật với trường/viện, vườn quốc gia/khu bảo tồn, tổ chức quốc tế và nhà tài trợ minh bạch.'
    },
    {
      id: 'sys_ai_processing',
      order: 7,
      actorType: ACTOR_TYPES.SYSTEM,
      label: 'AI xử lý',
      title: '7. AI xử lý',
      icon: 'smart_toy',
      badge: 'SERVICE PRINCIPAL · BR-06',
      count: 5,
      description: 'Các dịch vụ suy luận YOLOv12/Jetson, tiền kiểm ảnh, hỏi đáp RAG có trích dẫn, khai phá sinh thái và định tuyến quota.'
    },
    {
      id: 'sys_ops_automation',
      order: 8,
      actorType: ACTOR_TYPES.SYSTEM,
      label: 'Tự động hóa vận hành',
      title: '8. Tự động hóa vận hành',
      icon: 'precision_manufacturing',
      badge: 'BACKGROUND WORKER',
      count: 4,
      description: 'Worker hàng đợi bất đồng bộ, đồng bộ danh pháp GBIF/COL/WFO, phát cảnh báo tự động và chụp sao lưu định kỳ.'
    },
    {
      id: 'sys_monitor_protection',
      order: 9,
      actorType: ACTOR_TYPES.SYSTEM,
      label: 'Giám sát & bảo vệ',
      title: '9. Giám sát & bảo vệ',
      icon: 'radar',
      badge: 'SECURITY & INTEGRITY GUARD',
      count: 3,
      description: 'Thu thập chỉ số SLA/Jetson Edge, phát hiện quét tọa độ Sách Đỏ/bất thường và đối soát toàn vẹn băm SHA-256.'
    }
  ];

  var GROUP_BY_ID = {};
  ROLE_GROUPS.forEach(function (g) {
    GROUP_BY_ID[g.id] = g;
  });

  function makeRole(def) {
    var grp = GROUP_BY_ID[def.groupId] || ROLE_GROUPS[0];
    var isSystem = grp.actorType === ACTOR_TYPES.SYSTEM;
    return {
      id: def.id,
      label: def.label,
      name: def.label,
      shortLabel: def.shortLabel || def.label,
      actorType: grp.actorType,
      actorBadge: isSystem ? '[SYSTEM]' : '[USER]',
      groupId: grp.id,
      groupOrder: grp.order,
      groupLabel: grp.label,
      baseTier: def.baseTier,
      serviceScope: isSystem ? (def.serviceScope || 'sys:service.principal') : null,
      selfApproveAllowed: false,
      description: def.description
    };
  }

  // Danh mục chuẩn hóa đúng 41 vai trò (29 USER + 12 SYSTEM)
  var ROLE_CATALOG = [
    // --- A. NHÁNH USER (6 phân nhóm · 29 vai trò) ---
    // 1. Người dùng công cộng (2)
    makeRole({
      id: 'guest',
      groupId: 'public_users',
      label: 'Khách',
      baseTier: 'guest',
      description: 'Tra cứu công khai, bản đồ tự làm mờ 5×5 km với loài nhạy cảm.'
    }),
    makeRole({
      id: 'member',
      groupId: 'public_users',
      label: 'Thành viên',
      baseTier: 'member',
      description: 'Đóng góp quan sát, lưu bộ sưu tập, theo dõi loài.'
    }),

    // 2. Cộng đồng & giáo dục (4)
    makeRole({
      id: 'field_contributor',
      groupId: 'community_education',
      label: 'Cộng tác viên đóng góp',
      baseTier: 'member',
      description: 'Ghi nhận mẫu thực địa theo trạm/vùng ABAC.'
    }),
    makeRole({
      id: 'student',
      groupId: 'community_education',
      label: 'Học sinh/sinh viên',
      baseTier: 'member',
      description: 'Học tập, thực hành STEM, gửi quan sát có hướng dẫn.'
    }),
    makeRole({
      id: 'teacher_coord',
      groupId: 'community_education',
      label: 'Giáo viên/điều phối trường',
      baseTier: 'member',
      description: 'Điều phối lớp học, xác nhận hoạt động ngoại khóa.'
    }),
    makeRole({
      id: 'community_verifier',
      groupId: 'community_education',
      label: 'Người xác minh cộng đồng',
      baseTier: 'member',
      description: 'Đề xuất định danh sơ bộ, gắn cờ sai lệch, không duyệt xuất bản.'
    }),

    // 3. Chuyên gia & biên tập (5)
    makeRole({
      id: 'entomologist',
      groupId: 'experts_editors',
      label: 'Chuyên gia côn trùng',
      baseTier: 'expert',
      description: 'Thẩm định 4 mắt nhóm Côn trùng & Chân khớp (ABAC nhóm loài).'
    }),
    makeRole({
      id: 'botanist',
      groupId: 'experts_editors',
      label: 'Chuyên gia thực vật',
      baseTier: 'expert',
      description: 'Thẩm định 4 mắt Thực vật & Tiêu bản Herbarium.'
    }),
    makeRole({
      id: 'pest_ipm_expert',
      groupId: 'experts_editors',
      label: 'Chuyên gia bệnh/hại/thiên địch',
      baseTier: 'expert',
      description: 'Thẩm định chuỗi cây trồng – bệnh hại – thiên địch & phác đồ IPM.'
    }),
    makeRole({
      id: 'science_editor',
      groupId: 'experts_editors',
      label: 'Biên tập khoa học',
      baseTier: 'expert',
      description: 'Chuẩn hóa hồ sơ loài, thuật ngữ, trích dẫn DOI & Tạp chí Mekong.'
    }),
    makeRole({
      id: 'taxonomy_curator',
      groupId: 'experts_editors',
      label: 'Quản trị phân loại',
      baseTier: 'expert',
      description: 'Quản trị cây phân loại 7 bậc, đồng danh & đối chiếu Backbone GBIF/COL/WFO.'
    }),

    // 4. Điều hành viện nghiên cứu (6)
    makeRole({
      id: 'director',
      groupId: 'institute_governance',
      label: 'Viện trưởng',
      baseTier: 'director',
      description: 'Chủ thể vận hành tối cao, toàn quyền 114 Siêu Trang & cấu hình Ma trận RBAC/ABAC.'
    }),
    makeRole({
      id: 'science_council',
      groupId: 'institute_governance',
      label: 'Hội đồng khoa học',
      baseTier: 'expert',
      description: 'Phê chuẩn tiêu chuẩn dữ liệu, định hướng khoa học & khai báo COI.'
    }),
    makeRole({
      id: 'ethics_council',
      groupId: 'institute_governance',
      label: 'Hội đồng đạo đức dữ liệu',
      baseTier: 'admin',
      description: 'Quyết định chính sách ẩn tọa độ Sách Đỏ, xử lý xung đột lợi ích & khiếu nại 24h.'
    }),
    makeRole({
      id: 'research_head',
      groupId: 'institute_governance',
      label: 'Trưởng phòng nghiên cứu',
      baseTier: 'expert',
      description: 'Điều phối chuyên môn theo phòng nhóm loài & kiểm soát chất lượng hồ sơ.'
    }),
    makeRole({
      id: 'station_head',
      groupId: 'institute_governance',
      label: 'Trưởng trạm vùng',
      baseTier: 'expert',
      description: 'Điều phối mạng trạm quan trắc địa phương ĐBSCL & BioBlitz.'
    }),
    makeRole({
      id: 'independent_auditor',
      groupId: 'institute_governance',
      label: 'Kiểm toán độc lập',
      baseTier: 'admin',
      description: 'Kiểm tra độc lập Audit Log bất biến, tuân thủ quy trình 4 mắt (chỉ đọc kiểm toán).'
    }),

    // 5. Dữ liệu, siêu dữ liệu & an toàn (8)
    makeRole({
      id: 'data_admin',
      groupId: 'data_metadata_security',
      label: 'Quản trị dữ liệu',
      baseTier: 'admin',
      description: 'Quản lý kho dữ liệu sinh học, chất lượng bản ghi & phiên bản phát hành.'
    }),
    makeRole({
      id: 'data_steward',
      groupId: 'data_metadata_security',
      label: 'Data Steward',
      baseTier: 'admin',
      description: 'Quản trị vòng đời dữ liệu, provenance, giấy phép CC & xuất bản Darwin Core/GBIF.'
    }),
    makeRole({
      id: 'metadata_analyst',
      groupId: 'data_metadata_security',
      label: 'Phân tích siêu dữ liệu',
      baseTier: 'admin',
      description: 'Thống kê sinh học, phân tích xu hướng mùa vụ & báo cáo vận hành.'
    }),
    makeRole({
      id: 'privacy_officer',
      groupId: 'data_metadata_security',
      label: 'Privacy Officer',
      baseTier: 'admin',
      description: 'Bảo vệ dữ liệu cá nhân, ẩn danh hóa, xử lý yêu cầu quyền riêng tư.'
    }),
    makeRole({
      id: 'security_officer',
      groupId: 'data_metadata_security',
      label: 'Security Officer',
      baseTier: 'admin',
      description: 'Giám sát an toàn phiên, khóa API, sự cố bảo mật & bảo vệ tọa độ nhạy cảm.'
    }),
    makeRole({
      id: 'admin',
      groupId: 'data_metadata_security',
      label: 'Quản trị hệ thống',
      baseTier: 'admin',
      description: 'Quản lý tài khoản, cấu hình hạ tầng, sao lưu & khôi phục.'
    }),
    makeRole({
      id: 'ai_operator',
      groupId: 'data_metadata_security',
      label: 'AI Operator',
      baseTier: 'admin',
      description: 'Vận hành mô hình YOLOv12/Jetson, định tuyến AI Quota & đánh giá an toàn RAG.'
    }),
    makeRole({
      id: 'moderator',
      groupId: 'data_metadata_security',
      label: 'Moderator',
      baseTier: 'admin',
      description: 'Điều tiết cộng đồng, xử lý báo lỗi/vi phạm & gỡ chặn rate-limit.'
    }),

    // 6. Đối tác (4)
    makeRole({
      id: 'partner_school_inst',
      groupId: 'partners',
      label: 'Trường/viện',
      baseTier: 'expert',
      description: 'Hợp tác nghiên cứu, trao đổi tiêu bản Herbarium & đào tạo sinh viên.'
    }),
    makeRole({
      id: 'partner_agency_reserve',
      groupId: 'partners',
      label: 'Cơ quan/khu bảo tồn',
      baseTier: 'expert',
      description: 'Sở ngành, Vườn quốc gia, Khu bảo tồn thiên nhiên ĐBSCL.'
    }),
    makeRole({
      id: 'partner_international',
      groupId: 'partners',
      label: 'Tổ chức quốc tế',
      baseTier: 'member',
      description: 'Liên thông dữ liệu mở chuẩn quốc tế (GBIF, IUCN, FAO, WWF).'
    }),
    makeRole({
      id: 'partner_sponsor',
      groupId: 'partners',
      label: 'Nhà tài trợ',
      baseTier: 'member',
      description: 'Theo dõi báo cáo tác động sinh thái & học bổng, không can thiệp kiểm duyệt.'
    }),

    // --- B. NHÁNH SYSTEM (3 phân nhóm · 12 vai trò · Service Principal · Không tự duyệt khoa học BR-06) ---
    // 7. AI xử lý (5)
    makeRole({
      id: 'sys_ai_vision',
      groupId: 'sys_ai_processing',
      label: 'AI nhận diện',
      baseTier: 'admin',
      serviceScope: 'ai:vision.infer',
      description: 'Suy luận YOLOv12/Jetson đề xuất top-N loài & độ tin cậy, không tự duyệt.'
    }),
    makeRole({
      id: 'sys_ai_precheck',
      groupId: 'sys_ai_processing',
      label: 'AI kiểm duyệt sơ bộ',
      baseTier: 'admin',
      serviceScope: 'ai:review.precheck',
      description: 'Phát hiện ảnh mờ/trùng, thiếu nguồn hoặc tọa độ bất thường trước khi vào hàng đợi 4 mắt.'
    }),
    makeRole({
      id: 'sys_ai_rag',
      groupId: 'sys_ai_processing',
      label: 'RAG hỏi đáp',
      baseTier: 'admin',
      serviceScope: 'ai:rag.answer',
      description: 'Truy xuất tri thức đã duyệt và trả lời tiếng Việt bắt buộc kèm trích dẫn nguồn (BR-28).'
    }),
    makeRole({
      id: 'sys_ai_mining',
      groupId: 'sys_ai_processing',
      label: 'Khai phá dữ liệu',
      baseTier: 'admin',
      serviceScope: 'ai:mining.cluster',
      description: 'Phân cụm sinh thái, tìm luật kết hợp cây – sâu – thiên địch theo mùa nước.'
    }),
    makeRole({
      id: 'sys_ai_router',
      groupId: 'sys_ai_processing',
      label: 'Router AI',
      baseTier: 'admin',
      serviceScope: 'ai:quota.route',
      description: 'Định tuyến thông minh Edge/Cloud, kiểm soát trần ngân sách & bộ nhớ đệm.'
    }),

    // 8. Tự động hóa vận hành (4)
    makeRole({
      id: 'sys_queue_worker',
      groupId: 'sys_ops_automation',
      label: 'Worker hàng đợi',
      baseTier: 'admin',
      serviceScope: 'ops:queue.worker',
      description: 'Xử lý tác vụ nền bất đồng bộ (nén ảnh, đóng gói ZIP dataset, tạo thumbnail).'
    }),
    makeRole({
      id: 'sys_gbif_sync',
      groupId: 'sys_ops_automation',
      label: 'Đồng bộ dataset/GBIF',
      baseTier: 'admin',
      serviceScope: 'ops:backbone.sync',
      description: 'Đối chiếu định kỳ danh pháp GBIF/COL/WFO, chỉ cảnh báo lệch chuẩn, không tự ghi đè.'
    }),
    makeRole({
      id: 'sys_auto_notify',
      groupId: 'sys_ops_automation',
      label: 'Thông báo tự động',
      baseTier: 'admin',
      serviceScope: 'ops:notify.dispatch',
      description: 'Phát cảnh báo dịch hại mùa vụ, kết quả duyệt 4 mắt & webhook Zalo/Telegram.'
    }),
    makeRole({
      id: 'sys_auto_backup',
      groupId: 'sys_ops_automation',
      label: 'Sao lưu tự động',
      baseTier: 'admin',
      serviceScope: 'ops:backup.snapshot',
      description: 'Chụp bản sao lưu PostgreSQL/SeaweedFS định kỳ và kiểm chứng khôi phục thử.'
    }),

    // 9. Giám sát & bảo vệ (3)
    makeRole({
      id: 'sys_health_monitor',
      groupId: 'sys_monitor_protection',
      label: 'Giám sát hệ thống',
      baseTier: 'admin',
      serviceScope: 'sec:infra.monitor',
      description: 'Thu thập chỉ số SLA, độ trễ DB/Sidecar, FPS và nhiệt độ trạm Jetson Edge.'
    }),
    makeRole({
      id: 'sys_anomaly_detector',
      groupId: 'sys_monitor_protection',
      label: 'Phát hiện bất thường',
      baseTier: 'admin',
      serviceScope: 'sec:anomaly.detect',
      description: 'Phát hiện quét tọa độ Sách Đỏ, vượt rate-limit, prompt injection và tự kích hoạt bảo vệ.'
    }),
    makeRole({
      id: 'sys_integrity_guard',
      groupId: 'sys_monitor_protection',
      label: 'Kiểm tra toàn vẹn dữ liệu',
      baseTier: 'admin',
      serviceScope: 'sec:data.integrity',
      description: 'Đối soát mã băm SHA-256 ảnh mẫu, chữ ký chuỗi Audit Log và ràng buộc khóa ngoại.'
    })
  ];

  // Tra cứu nhanh theo id của 41 role
  var CATALOG_BY_ID = {};
  ROLE_CATALOG.forEach(function (item) {
    CATALOG_BY_ID[item.id] = item;
  });

  // Persona mặc định đại diện cho 5 bậc quyền cốt lõi
  var DEFAULT_PERSONA_BY_TIER = {
    guest: 'guest',
    member: 'member',
    expert: 'entomologist',
    admin: 'admin',
    director: 'director'
  };

  // Ánh xạ ngược cho các tên role cũ và toàn bộ 41 role chi tiết về đúng baseTier 5 bậc
  var ALIASES = {
    viewer: 'member',
    contributor: 'member',
    reviewer: 'expert',
    expert: 'expert',
    superadmin: 'director'
  };
  ROLE_CATALOG.forEach(function (item) {
    ALIASES[item.id] = item.baseTier;
  });

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function normalizeRole(roleId) {
    var key = String(roleId || '').trim().toLowerCase();
    if (hasOwn(ALIASES, key)) key = ALIASES[key];
    return hasOwn(LEVELS, key) ? key : 'guest';
  }

  function resolvePersonaObject(personaOrTierId, fallbackTier) {
    var key = String(personaOrTierId || '').trim().toLowerCase();
    if (hasOwn(CATALOG_BY_ID, key)) {
      return CATALOG_BY_ID[key];
    }
    var tier = hasOwn(LEVELS, key) || hasOwn(ALIASES, key)
      ? normalizeRole(key)
      : normalizeRole(fallbackTier || 'guest');
    var defaultId = DEFAULT_PERSONA_BY_TIER[tier] || 'guest';
    return CATALOG_BY_ID[defaultId] || ROLE_CATALOG[0];
  }

  var current = 'guest';
  var currentPersonaId = 'guest';

  function readStoredRole() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || 'guest';
      return normalizeRole(raw);
    } catch (_) {
      return current || 'guest';
    }
  }

  function readStoredPersona(activeTier) {
    var tier = normalizeRole(activeTier || current);
    try {
      var raw = String(localStorage.getItem(PERSONA_KEY) || '').trim().toLowerCase();
      if (raw && hasOwn(CATALOG_BY_ID, raw) && CATALOG_BY_ID[raw].baseTier === tier) {
        return CATALOG_BY_ID[raw];
      }
    } catch (_) {
      if (currentPersonaId && hasOwn(CATALOG_BY_ID, currentPersonaId) && CATALOG_BY_ID[currentPersonaId].baseTier === tier) {
        return CATALOG_BY_ID[currentPersonaId];
      }
    }
    var defId = DEFAULT_PERSONA_BY_TIER[tier] || 'guest';
    return CATALOG_BY_ID[defId] || ROLE_CATALOG[0];
  }

  current = readStoredRole();
  currentPersonaId = readStoredPersona(current).id;

  function getPersona(optionalId) {
    if (arguments.length > 0 && optionalId) {
      return resolvePersonaObject(optionalId, current);
    }
    current = readStoredRole();
    var p = readStoredPersona(current);
    currentPersonaId = p.id;
    return p;
  }

  function applyRoleMinAttributes() {
    var curLevel = LEVELS[current] || 0;
    document.querySelectorAll('[data-role-min]').forEach(function (el) {
      var minRole = normalizeRole(el.dataset.roleMin);
      var minLevel = LEVELS[minRole] || 0;
      el.hidden = curLevel < minLevel;
    });

    var activePersona = getPersona();
    var sel = document.getElementById('role-switcher');
    if (sel) {
      var hasPersonaOption = !!sel.querySelector('option[value="' + activePersona.id + '"]');
      var targetVal = hasPersonaOption ? activePersona.id : current;
      if (sel.value !== targetVal) {
        sel.value = targetVal;
      }
    }
    var sumLabel = document.getElementById('role-summary-label');
    if (sumLabel) {
      sumLabel.textContent = activePersona.actorBadge + ' ' + activePersona.label;
    }
    var note = document.getElementById('role-note');
    if (note) {
      note.textContent = 'Đang xem: ' + activePersona.actorBadge + ' ' + activePersona.label +
        ' (Bậc ' + (LABELS[current] || current) + ')';
    }
  }

  function setRole(roleId, options) {
    var rawKey = String(roleId || '').trim().toLowerCase();
    var prev = current;
    var prevPersonaId = currentPersonaId;
    current = normalizeRole(rawKey);

    // Đồng bộ wiki_persona_v1 khi setRole được gọi trực tiếp
    if (!(options && options._preservePersona)) {
      if (hasOwn(CATALOG_BY_ID, rawKey) && !hasOwn(LEVELS, rawKey)) {
        // Trường hợp truyền trực tiếp mã của 1 trong 41 persona (vd: botanist, sys_ai_vision)
        currentPersonaId = CATALOG_BY_ID[rawKey].id;
      } else {
        // Trường hợp truyền 1 trong 5 bậc gốc (guest..director): nếu persona hiện tại khác baseTier thì đặt về mặc định của bậc đó
        var existingPersona = readStoredPersona(prev);
        try {
          var rawStored = String(localStorage.getItem(PERSONA_KEY) || '').trim().toLowerCase();
          if (rawStored && hasOwn(CATALOG_BY_ID, rawStored)) {
            existingPersona = CATALOG_BY_ID[rawStored];
          }
        } catch (_) {
          // Bỏ qua nếu trình duyệt chặn storage
        }
        if (!existingPersona || existingPersona.baseTier !== current) {
          currentPersonaId = DEFAULT_PERSONA_BY_TIER[current] || 'guest';
        } else {
          currentPersonaId = existingPersona.id;
        }
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY, current);
      localStorage.setItem(LEGACY_KEY, current);
      localStorage.setItem(PERSONA_KEY, currentPersonaId);
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn storage
    }

    applyRoleMinAttributes();

    var personaObj = CATALOG_BY_ID[currentPersonaId] || resolvePersonaObject(current, current);
    var detail = {
      role: current,
      prev: prev,
      label: LABELS[current],
      persona: personaObj,
      personaId: personaObj.id,
      prevPersonaId: prevPersonaId,
      actorType: personaObj.actorType
    };
    try {
      window.dispatchEvent(new CustomEvent('wiki:role-change', { detail: detail }));
      document.dispatchEvent(new CustomEvent('wiki:role-change', { detail: detail }));
    } catch (_) {
      // Fallback cho môi trường cũ
    }

    if (!(options && options.silentShell) && window.WIKI_SHELL && typeof window.WIKI_SHELL.onRoleChange === 'function') {
      window.WIKI_SHELL.onRoleChange(current, options);
    }
    return current;
  }

  function setPersona(personaId, options) {
    var persona = resolvePersonaObject(personaId, current);
    currentPersonaId = persona.id;
    try {
      localStorage.setItem(PERSONA_KEY, persona.id);
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn storage
    }
    var mergedOpts = Object.assign({}, options || {}, { _preservePersona: true });
    setRole(persona.baseTier, mergedOpts);
    return persona;
  }

  function mountFallbackDock() {
    // Chỉ dựng dock dự phòng nếu trang không nạp rbac-shell.js
    if (window.WIKI_SHELL || document.getElementById('wiki-role-dock')) return;

    var activePersona = getPersona();
    var box = document.createElement('div');
    box.id = 'wiki-role-dock';
    box.className = 'wiki-role-dock no-print';

    var details = document.createElement('details');
    var summary = document.createElement('summary');
    var sumSpan = document.createElement('span');
    sumSpan.textContent = 'Vai trò: ';
    var sumStrong = document.createElement('strong');
    sumStrong.id = 'role-summary-label';
    sumStrong.textContent = activePersona.actorBadge + ' ' + activePersona.label;
    sumSpan.appendChild(sumStrong);
    summary.appendChild(sumSpan);

    var body = document.createElement('div');
    body.className = 'wiki-role-dock-body';

    var lbl = document.createElement('label');
    lbl.setAttribute('for', 'role-switcher');
    lbl.style.fontSize = '12px';
    lbl.style.opacity = '0.8';
    lbl.textContent = 'Chọn vai trò kiểm thử (USER & SYSTEM)';

    var sel = document.createElement('select');
    sel.id = 'role-switcher';
    sel.className = 'wiki-role-select';

    ACTOR_BRANCHES.forEach(function (branch) {
      var og = document.createElement('optgroup');
      og.label = branch.label + ' (' + branch.roleCount + ')';
      ROLE_CATALOG.filter(function (r) {
        return r.actorType === branch.id;
      }).forEach(function (r) {
        var opt = document.createElement('option');
        opt.value = r.id;
        opt.textContent = r.actorBadge + ' ' + r.label + ' (' + r.baseTier + ')';
        if (r.id === activePersona.id) opt.selected = true;
        og.appendChild(opt);
      });
      sel.appendChild(og);
    });

    var note = document.createElement('p');
    note.id = 'role-note';
    note.style.margin = '0';
    note.style.fontSize = '12px';
    note.style.opacity = '0.8';

    body.appendChild(lbl);
    body.appendChild(sel);
    body.appendChild(note);
    details.appendChild(summary);
    details.appendChild(body);
    box.appendChild(details);
    document.body.appendChild(box);

    sel.addEventListener('change', function (e) {
      setPersona(e.target.value);
    });
    applyRoleMinAttributes();
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyRoleMinAttributes();
    // Đợi một nhịp nhỏ nếu rbac-shell.js chưa mount xong
    setTimeout(mountFallbackDock, 0);
  });

  window.WIKI_ROLES = {
    STORAGE_KEY: STORAGE_KEY,
    PERSONA_KEY: PERSONA_KEY,
    ACTOR_TYPES: ACTOR_TYPES,
    ACTOR_BRANCHES: ACTOR_BRANCHES,
    ROLE_GROUPS: ROLE_GROUPS,
    ROLE_CATALOG: ROLE_CATALOG,
    ALIASES: ALIASES,
    ROLES: ROLES,
    LEVELS: LEVELS,
    LABELS: LABELS,
    normalizeRole: normalizeRole,
    getRole: function () {
      current = readStoredRole();
      return current;
    },
    getLabel: function (roleId) {
      var raw = String(roleId || '').trim().toLowerCase();
      if (raw && hasOwn(CATALOG_BY_ID, raw) && !hasOwn(LEVELS, raw)) {
        return CATALOG_BY_ID[raw].label;
      }
      var id = normalizeRole(roleId || current);
      return LABELS[id] || id;
    },
    getLevel: function (roleId) {
      var id = normalizeRole(roleId || current);
      return LEVELS[id] || 0;
    },
    getPersona: getPersona,
    setPersona: setPersona,
    setRole: setRole,
    apply: applyRoleMinAttributes
  };
})();
