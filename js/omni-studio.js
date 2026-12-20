// Biosphere Omni-Studio 3.0 — Global Omni-Shell (Multi-Plane Bar + Bảng điều khiển Tự trị)
// + Bộ định tuyến Super-Hub 12 trang hợp nhất + 3 Flagship Studios (Khám phá, Điều khiển, AIOps).
// 100% DOM API an toàn (createElement / textContent), không phụ thuộc ngoài, không XSS, không emoji thô.
(function () {
  'use strict';

  if (window.__WIKI_OMNI_INIT__) return;
  window.__WIKI_OMNI_INIT__ = true;

  var FLAGS_KEY = 'wiki_feature_flags_v1';
  var CANARY_KEY = 'wiki_canary_pct_v1';
  var TELEMETRY_KEY = 'wiki_telemetry_v1';
  var LEARN_PROGRESS_KEY = 'wiki_learn_paths_v1';
  var TRIP_PLAN_KEY = 'wiki_field_plans_v1';

  var DEFAULT_FLAGS = [
    { key: 'ai_rag_enabled', label: 'Hỏi đáp có trích dẫn', desc: 'Trả lời kèm nguồn khoa học và dữ liệu đã kiểm duyệt' },
    { key: 'yolo_edge_fastpath', label: 'Nhận diện ảnh tại thiết bị', desc: 'Ưu tiên xử lý nhanh ngay trên thiết bị thực địa' },
    { key: 'mask_5km_strict', label: 'Ẩn tọa độ nhạy cảm', desc: 'Làm mờ vị trí loài nguy cấp theo lưới 5×5 km' },
    { key: 'auto_remediation', label: 'Tự phục hồi khi có sự cố', desc: 'Tự chuyển sang hướng dự phòng để giữ dịch vụ ổn định' },
    { key: 'shadow_traffic', label: 'Thử nghiệm ngầm 1%', desc: 'Kiểm tra bản mới mà không ảnh hưởng người dùng' }
  ];

  var ARCHITECTURE_LINKS = [
    { id: 'external', code: 'P13', label: 'Người dùng', href: 'pages/community.html' },
    { id: 'security', code: 'P36', label: 'Bảo mật', href: 'pages/rbac-matrix.html' },
    { id: 'data', code: 'P02', label: 'Dữ liệu', href: 'pages/explore.html' },
    { id: 'observability', code: 'P90', label: 'Giám sát', href: 'pages/system-status.html' },
    { id: 'control', code: 'P43', label: 'Điều hành', href: 'pages/portal.html' }
  ];

  // Định nghĩa 12 Siêu Trang hợp nhất
  var SUPERHUB_CONFIG = {
    'learn.html': {
      title: 'Học viện Sinh học & Quiz',
      defaultHash: '#tab-overview',
      tabs: [
        { hash: '#tab-overview', label: 'Bài học & Thuật ngữ', note: 'Khám phá kiến thức nền tảng sinh học ĐBSCL và thuật ngữ chuyên ngành.' },
        { hash: '#tab-game', label: 'Mini-game nhận diện', note: 'Chế độ hợp nhất: luyện nhận diện loài nhanh theo chuỗi streak.' },
        { hash: '#tab-quiz-1000', label: '1000 câu hỏi Quiz', note: 'Chế độ hợp nhất: ôn luyện theo chuyên đề sinh học – hệ thống – Jetson.' },
        { hash: '#tab-paths', label: 'Lộ trình học', note: 'Chế độ hợp nhất: chọn chủ đề và theo dõi tiến độ học tập.' },
        { hash: '#tab-flashcards', label: 'Thẻ ghi nhớ', note: 'Chế độ hợp nhất: tự kiểm tra bằng thẻ lật hai mặt.' },
        { hash: '#tab-review', label: 'Ôn tập', note: 'Chế độ hợp nhất: rà soát lại các thẻ và câu hỏi còn sai.' }
      ]
    },
    'collections.html': {
      title: 'Không gian Lưu trữ Cá nhân',
      defaultHash: '#tab-collections',
      tabs: [
        { hash: '#tab-collections', label: 'Bộ sưu tập', note: 'Quản lý các bộ sưu tập loài và chia sẻ qua liên kết cục bộ.' },
        { hash: '#tab-watchlist', label: 'Loài đang theo dõi', note: 'Theo dõi tối đa 50 loài trên thiết bị này.' },
        { hash: '#tab-detail', label: 'Chi tiết bộ sưu tập', note: 'Chế độ hợp nhất: sắp xếp và xuất JSON bộ sưu tập trên máy.' },
        { hash: '#tab-searches', label: 'Tìm kiếm đã lưu', note: 'Chế độ hợp nhất: mở lại nhanh các bộ lọc yêu thích.' }
      ]
    },
    'field-trips.html': {
      title: 'Hành trình Khảo sát Thực địa',
      defaultHash: '#tab-trips',
      tabs: [
        { hash: '#tab-trips', label: 'Danh sách chuyến đi', note: 'Chọn tuyến khảo sát các sinh cảnh đặc trưng vùng ĐBSCL.' },
        { hash: '#tab-planner', label: 'Kế hoạch khảo sát', note: 'Chế độ hợp nhất: lập lịch trình theo trạm vùng & mùa nước.' },
        { hash: '#tab-checklist', label: 'Danh sách chuẩn bị', note: 'Chế độ hợp nhất: danh mục kiểm tra thiết bị, pin và chế độ ngoại tuyến.' }
      ]
    },
    'species-edit.html': {
      title: 'Trung tâm Biên tập Đóng góp',
      defaultHash: '#tab-species',
      tabs: [
        { hash: '#tab-species', label: 'Hồ sơ loài', note: 'Đề xuất chỉnh sửa thông tin hình thái, sinh thái và DOI.' },
        { hash: '#tab-plant', label: 'Cây trồng', note: 'Chế độ hợp nhất: gửi đề xuất cập nhật hồ sơ thực vật/cây trồng.' },
        { hash: '#tab-disease', label: 'Bệnh lý cây', note: 'Chế độ hợp nhất: bổ sung triệu chứng và phác đồ bảo vệ cây trồng.' },
        { hash: '#tab-taxon', label: 'Nút phân loại', note: 'Chế độ hợp nhất: đề xuất thêm/sửa nút phân loại tránh trùng tên.' }
      ]
    },
    'login.html': {
      title: 'Đăng nhập',
      defaultHash: '#tab-password',
      tabs: [
        { hash: '#tab-password', label: 'Mật khẩu', note: 'Đăng nhập bằng email/mật khẩu chuẩn Argon2id.' },
        { hash: '#tab-email-otp', label: 'Email OTP', note: 'Chế độ hợp nhất: nhận mã OTP 6 chữ số qua Email.' },
        { hash: '#tab-phone-otp', label: 'SĐT OTP', note: 'Chế độ hợp nhất: nhận mã SMS OTP cho thực địa.' }
      ]
    },
    'register.html': {
      title: 'Cổng Đăng ký Thành viên',
      defaultHash: '#tab-password',
      tabs: [
        { hash: '#tab-password', label: 'Email / Mật khẩu', note: 'Đăng ký tài khoản thành viên tra cứu & đóng góp.' },
        { hash: '#tab-email-otp', label: 'Xác thực Email OTP', note: 'Chế độ hợp nhất: hoàn tất đăng ký qua Email OTP.' },
        { hash: '#tab-phone-otp', label: 'Xác thực SĐT OTP', note: 'Chế độ hợp nhất: hoàn tất đăng ký qua SMS OTP.' }
      ]
    },
    'forgot-password.html': {
      title: 'Khôi phục Quyền Truy cập',
      defaultHash: '#tab-forgot',
      tabs: [
        { hash: '#tab-forgot', label: 'Yêu cầu đặt lại', note: 'Gửi liên kết khôi phục mật khẩu an toàn.' },
        { hash: '#tab-email-otp', label: 'Email OTP', note: 'Chế độ hợp nhất: xác nhận mã OTP khôi phục qua email.' },
        { hash: '#tab-phone-otp', label: 'SĐT OTP', note: 'Chế độ hợp nhất: xác nhận mã OTP khôi phục qua SMS.' },
        { hash: '#tab-sent', label: 'Đã gửi liên kết', note: 'Chế độ hợp nhất: trạng thái xác nhận đã gửi hướng dẫn.' }
      ]
    },
    'verify-identity.html': {
      title: 'Xác minh Danh tính 3 Bước',
      defaultHash: '#tab-step1',
      tabs: [
        { hash: '#tab-step1', label: 'Bước 1 · Chọn vai trò', note: 'Chọn vai trò học thuật / cộng tác viên thực địa.' },
        { hash: '#tab-step2', label: 'Bước 2 · Minh chứng', note: 'Chế độ hợp nhất: đính kèm minh chứng đơn vị công tác.' },
        { hash: '#tab-step3', label: 'Bước 3 · Cam kết đạo đức', note: 'Chế độ hợp nhất: ký cam kết đạo đức & bảo vệ tọa độ 5×5 km.' },
        { hash: '#tab-otp', label: 'Xác minh OTP', note: 'Chế độ hợp nhất: nhập mã xác thực 6 chữ số.' }
      ]
    },
    'data.html': {
      title: 'Kho Dữ liệu Mở Darwin Core',
      defaultHash: '#tab-catalog',
      tabs: [
        { hash: '#tab-catalog', label: 'Danh mục phát hành', note: 'Quản lý gói dữ liệu DwC-A, GeoJSON và CSV kèm nguồn gốc.' },
        { hash: '#tab-detail', label: 'Chi tiết bộ dữ liệu', note: 'Chế độ hợp nhất: kiểm tra phiên bản, giấy phép, FAIR và checksum.' },
        { hash: '#tab-download', label: 'Tải dữ liệu theo loài', note: 'Chế độ hợp nhất: chọn nhiều loài và tải gói ZIP công khai chuẩn DwC.' }
      ]
    },
    'import-data.html': {
      title: 'Trung tâm Nhập liệu & Lịch sử',
      defaultHash: '#tab-import',
      tabs: [
        { hash: '#tab-import', label: 'Nhập dữ liệu mới', note: 'Ghép cột và kiểm tra dữ liệu mẫu trước khi đẩy vào pipeline.' },
        { hash: '#tab-history', label: 'Lịch sử nhập liệu', note: 'Chế độ hợp nhất: theo dõi từng đợt nhập và dòng lỗi.' }
      ]
    },
    'review.html': {
      title: 'Kiểm duyệt bốn mắt',
      defaultHash: '#tab-4eyes',
      tabs: [
        { hash: '#tab-4eyes', label: 'Kiểm duyệt bốn mắt', note: 'Hàng đợi thẩm định chuyên môn độc lập hai bước, chống tự duyệt.' },
        { hash: '#tab-image-review', label: 'Kiểm tra ảnh đóng góp', note: 'Chế độ hợp nhất: danh sách kiểm 5 mục trước khi ảnh công khai.' },
        { hash: '#tab-feedback', label: 'Góp ý & báo lỗi', note: 'Chế độ hợp nhất: xử lý góp ý, báo lỗi và đề xuất sửa.' }
      ]
    },
    'scheduled-reports.html': {
      title: 'Trung tâm Báo cáo Định kỳ',
      defaultHash: '#tab-schedule',
      tabs: [
        { hash: '#tab-schedule', label: 'Lịch báo cáo', note: 'Quản lý lịch phát hành và người nhận báo cáo tự động.' },
        { hash: '#tab-report-detail', label: 'Chi tiết báo cáo', note: 'Chế độ hợp nhất: đọc thống kê chi tiết và xuất in A4.' }
      ]
    }
  };

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) return;
        if (k === 'className') node.className = attrs[k];
        else if (k === 'hidden') node.hidden = Boolean(attrs[k]);
        else node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createHeartSvg(saved) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', saved ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
    svg.appendChild(p);
    return svg;
  }

  function isSubPage() {
    return /\/pages\//i.test(window.location.pathname.replace(/\\/g, '/'));
  }

  function relHref(route) {
    return (isSubPage() ? '../' : '') + String(route || '').replace(/^\/+/, '');
  }

  function currentFileName() {
    var p = window.location.pathname.replace(/\\/g, '/');
    return p.split('/').pop() || 'index.html';
  }

  function fold(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  }

  function notify(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, isErr);
    }
  }

  function isApproved(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(status);
    }
    var s = String(status || '').trim().toLowerCase();
    return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
  }

  function statusLabel(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getStatusLabel === 'function') {
      return window.WIKI_STORE.getStatusLabel(status);
    }
    return isApproved(status) ? 'Đã duyệt' : 'Chờ duyệt vòng 1';
  }

  // --- Trạng thái toàn cục (Feature Flags, Canary, Circuit Breakers, Telemetry) ---
  function readJson(storage, key, fallback) {
    try {
      var raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }
  function writeJson(storage, key, val) {
    try { storage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  var flags = readJson(localStorage, FLAGS_KEY, {
    ai_rag_enabled: true,
    yolo_edge_fastpath: true,
    mask_5km_strict: true,
    auto_remediation: true,
    shadow_traffic: false
  });
  var canaryPct = Number(readJson(localStorage, CANARY_KEY, 10)) || 10;
  var circuits = {
    data: 'CLOSED',
    vision: 'CLOSED',
    rag: 'CLOSED',
    eventbus: 'CLOSED'
  };
  var telemetry = readJson(sessionStorage, TELEMETRY_KEY, [
    { at: '00:00:01', kind: 'INFO', msg: 'Hệ thống đã sẵn sàng với 115 trang' },
    { at: '00:00:02', kind: 'OK', msg: 'Quyền của 41 vai trò đã được đồng bộ' }
  ]);

  function getScaleTelemetry() {
    if (window.WIKI_SCALE && window.WIKI_SCALE.Telemetry) {
      return window.WIKI_SCALE.Telemetry;
    }
    return null;
  }

  function pushTelemetry(kind, msg) {
    var d = new Date();
    var at = [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (n) { return String(n).padStart(2, '0'); }).join(':');
    telemetry.unshift({ at: at, kind: kind, msg: msg });
    telemetry = telemetry.slice(0, 16);
    writeJson(sessionStorage, TELEMETRY_KEY, telemetry);
    syncAllOmniUI();
  }

  function getOverallCircuitState() {
    var stTel = getScaleTelemetry();
    if (stTel && typeof stTel.getCircuitState === 'function') {
      var globalState = stTel.getCircuitState();
      if (globalState === 'OPEN' || globalState === 'HALF_OPEN') return globalState;
    }
    var keys = Object.keys(circuits);
    for (var i = 0; i < keys.length; i++) {
      if (circuits[keys[i]] === 'OPEN') return 'OPEN';
    }
    for (var j = 0; j < keys.length; j++) {
      if (circuits[keys[j]] === 'HALF_OPEN') return 'HALF_OPEN';
    }
    return 'CLOSED';
  }

  function formatCircuitVi(state) {
    var s = String(state || 'CLOSED').toUpperCase();
    if (s === 'OPEN') return 'Đang ngắt để bảo vệ';
    if (s === 'HALF_OPEN') return 'Đang kiểm tra lại';
    return 'Ổn định';
  }

  function setFlag(key, val) {
    flags[key] = Boolean(val);
    writeJson(localStorage, FLAGS_KEY, flags);
    var stTel = getScaleTelemetry();
    if (stTel && typeof stTel.recordLatency === 'function') {
      stTel.recordLatency('feature_flag:' + key, 1.4, true);
    }
    pushTelemetry('FLAG', key + ' → ' + (flags[key] ? 'BẬT' : 'TẮT'));
    notify('Đã cập nhật công tắc tính năng', flags[key] ? 'Tính năng đã bật.' : 'Tính năng đã tắt.');
  }

  function setCanary(pct) {
    canaryPct = Number(pct);
    writeJson(localStorage, CANARY_KEY, canaryPct);
    var stTel = getScaleTelemetry();
    if (stTel && typeof stTel.recordLatency === 'function') {
      stTel.recordLatency('canary_rollout', 2.1, true);
    }
    pushTelemetry('CANARY', 'Tỷ lệ phát hành thử: ' + canaryPct + '%');
    notify('Đã cập nhật phát hành thử', 'Tỷ lệ người dùng nhận bản mới: ' + canaryPct + '%.');
  }

  function runSelfHeal(reason) {
    circuits = { data: 'CLOSED', vision: 'CLOSED', rag: 'CLOSED', eventbus: 'CLOSED' };
    var stTel = getScaleTelemetry();
    if (stTel) {
      if (typeof stTel.resetCircuit === 'function') stTel.resetCircuit();
      if (typeof stTel.recordLatency === 'function') stTel.recordLatency('self_heal_check', 4.5, true);
    }
    pushTelemetry('HEAL', reason || 'Cả bốn dịch vụ chính đều ổn định');
    notify('Hệ thống đã ổn định', 'Cả bốn dịch vụ chính đang hoạt động bình thường.');
  }

  function triggerChaos(target, label) {
    circuits[target] = 'OPEN';
    var stTel = getScaleTelemetry();
    if (stTel) {
      if (typeof stTel.tripCircuit === 'function') stTel.tripCircuit(label);
      if (typeof stTel.recordLatency === 'function') stTel.recordLatency('chaos:' + target, 420, false);
    }
    pushTelemetry('ALERT', 'Diễn tập sự cố: ' + label);
    syncAllOmniUI();
    if (flags.auto_remediation) {
      setTimeout(function () {
        circuits[target] = 'HALF_OPEN';
        if (stTel && typeof stTel.attemptHalfOpen === 'function') stTel.attemptHalfOpen();
        pushTelemetry('PROBE', 'Đang kiểm tra khả năng phục hồi của ' + label);
        setTimeout(function () {
          circuits[target] = 'CLOSED';
          if (stTel && typeof stTel.recordLatency === 'function') {
            stTel.recordLatency('recover:' + target, 14.2, true);
          }
          pushTelemetry('AUTO-HEAL', 'Đã chuyển dự phòng và khôi phục ' + label);
          notify('Đã tự phục hồi', label + ' đang hoạt động bình thường trở lại.');
        }, 700);
      }, 900);
    }
  }

  // --- Control Drawer & Focus Trap ---
  var drawerBackdrop = null;
  var drawerLastFocus = null;

  function openControlDrawer() {
    drawerLastFocus = document.activeElement;
    if (!drawerBackdrop) mountControlDrawer();
    drawerBackdrop.hidden = false;
    syncAllOmniUI();
    var closeBtn = drawerBackdrop.querySelector('.omni-drawer-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeControlDrawer() {
    if (drawerBackdrop) drawerBackdrop.hidden = true;
    if (drawerLastFocus && typeof drawerLastFocus.focus === 'function') {
      try { drawerLastFocus.focus(); } catch (_) {}
      drawerLastFocus = null;
    }
  }

  function mountControlDrawer() {
    drawerBackdrop = el('div', { id: 'wiki-control-drawer', className: 'omni-drawer-backdrop', hidden: true });
    var drawer = el('aside', { className: 'omni-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Điều hành tự động và tự phục hồi' });

    var head = el('div', { className: 'omni-drawer-head' });
    head.appendChild(el('h2', null, 'Điều hành tự động'));
    var closeBtn = el('button', { type: 'button', className: 'omni-chip-btn omni-drawer-close', 'aria-label': 'Đóng bảng điều khiển' }, 'Đóng ×');
    closeBtn.addEventListener('click', closeControlDrawer);
    head.appendChild(closeBtn);
    drawer.appendChild(head);

    var body = el('div', { className: 'omni-drawer-body' });

    // Feature Flags
    var flagBox = el('div', { className: 'omni-panel-box' });
    flagBox.appendChild(el('p', { className: 'omni-panel-title' }, 'Công tắc tính năng'));
    DEFAULT_FLAGS.forEach(function (f) {
      var row = el('div', { className: 'omni-flag-row' });
      var meta = el('div', { className: 'omni-flag-meta' });
      meta.appendChild(el('strong', null, f.label));
      meta.appendChild(el('span', null, f.desc));
      var sw = el('button', { type: 'button', className: 'omni-switch', role: 'switch', 'data-omni-flag': f.key, 'aria-checked': String(Boolean(flags[f.key])), 'aria-label': f.label });
      sw.addEventListener('click', function () { setFlag(f.key, !flags[f.key]); });
      row.appendChild(meta);
      row.appendChild(sw);
      flagBox.appendChild(row);
    });
    body.appendChild(flagBox);

    // Canary
    var canaryBox = el('div', { className: 'omni-panel-box' });
    canaryBox.appendChild(el('p', { className: 'omni-panel-title' }, 'Phát hành thử theo tỷ lệ'));
    var cRow = el('div', { className: 'omni-canary-row' });
    [1, 10, 50, 100].forEach(function (pct) {
      var b = el('button', { type: 'button', className: 'omni-chip-btn', 'data-omni-canary': String(pct), 'aria-pressed': String(canaryPct === pct) }, pct + '%');
      b.addEventListener('click', function () { setCanary(pct); });
      cRow.appendChild(b);
    });
    canaryBox.appendChild(cRow);
    body.appendChild(canaryBox);

    // Circuit Breakers & SLO
    var cbBox = el('div', { className: 'omni-panel-box' });
    cbBox.appendChild(el('p', { className: 'omni-panel-title' }, 'Cơ chế tự bảo vệ và phục hồi'));
    var sloLine = el('div', { id: 'omni-drawer-slo', style: 'font-family:var(--font-mono);font-size:0.75rem;color:var(--primary-strong);margin-bottom:6px;' }, 'Đang đo độ ổn định…');
    cbBox.appendChild(sloLine);
    var cbGrid = el('div', { className: 'omni-cb-grid', id: 'omni-drawer-cb-grid' });
    cbBox.appendChild(cbGrid);
    var actRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;' });
    var healBtn = el('button', { type: 'button', className: 'omni-btn omni-btn--primary', style: 'flex:1;' }, 'Kiểm tra Tự chữa lành');
    healBtn.addEventListener('click', function () { runSelfHeal(); });
    var drillBtn = el('button', { type: 'button', className: 'omni-btn', style: 'flex:1;' }, 'Diễn tập chuyển dự phòng');
    drillBtn.addEventListener('click', function () { triggerChaos('rag', 'Gián đoạn hỏi đáp'); });
    actRow.appendChild(healBtn);
    actRow.appendChild(drillBtn);
    cbBox.appendChild(actRow);
    body.appendChild(cbBox);

    // Luồng Telemetry
    var logBox = el('div', { className: 'omni-panel-box' });
    logBox.appendChild(el('p', { className: 'omni-panel-title' }, 'Nhật ký vận hành gần đây'));
    logBox.appendChild(el('div', { className: 'omni-log-list', id: 'omni-drawer-log-list' }));
    body.appendChild(logBox);

    drawer.appendChild(body);
    drawerBackdrop.appendChild(drawer);
    drawerBackdrop.addEventListener('click', function (e) { if (e.target === drawerBackdrop) closeControlDrawer(); });
    document.addEventListener('keydown', function (e) {
      if (!drawerBackdrop || drawerBackdrop.hidden) return;
      if (e.key === 'Escape') {
        closeControlDrawer();
      } else if (e.key === 'Tab') {
        var rawStops = drawer.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
        var stops = [];
        for (var si = 0; si < rawStops.length; si++) {
          var sn = rawStops[si];
          if (!sn.hidden && (!sn.closest || !sn.closest('[hidden]')) && (sn.offsetParent !== null || sn === document.activeElement)) {
            stops.push(sn);
          }
        }
        if (!stops.length) return;
        var first = stops[0];
        var last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    document.body.appendChild(drawerBackdrop);
  }

  function renderCircuitCards(host) {
    if (!host) return;
    host.replaceChildren();
    Object.keys(circuits).forEach(function (k) {
      var st = circuits[k];
      var open = st !== 'CLOSED';
      var card = el('div', { className: 'omni-cb-card' + (open ? ' is-open' : '') });
      var serviceLabels = {
        data: 'Dữ liệu',
        vision: 'Nhận diện ảnh',
        rag: 'Hỏi đáp',
        eventbus: 'Luồng sự kiện'
      };
      card.appendChild(el('span', { style: 'color:var(--muted);' }, serviceLabels[k] || 'Dịch vụ'));
      card.appendChild(el('span', { className: 'omni-cb-state' }, formatCircuitVi(st)));
      host.appendChild(card);
    });
  }

  function renderTelemetryList(host) {
    if (!host) return;
    host.replaceChildren();
    telemetry.forEach(function (ev) {
      var item = el('div', { className: 'omni-log-item' });
      var kindLabels = {
        INFO: 'Thông tin', OK: 'Ổn định', FLAG: 'Công tắc', CANARY: 'Phát hành thử',
        HEAL: 'Tự phục hồi', 'AUTO-HEAL': 'Tự phục hồi', ALERT: 'Cảnh báo',
        PROBE: 'Kiểm tra lại', WATCH: 'Theo dõi'
      };
      item.appendChild(el('strong', { style: 'color:' + (ev.kind === 'ALERT' ? '#C94040' : 'var(--primary-strong)') }, ev.at + ' · ' + (kindLabels[ev.kind] || 'Vận hành')));
      item.appendChild(el('span', null, ev.msg));
      host.appendChild(item);
    });
  }

  function renderSloSummary(node) {
    if (!node) return;
    var stTel = getScaleTelemetry();
    if (stTel && typeof stTel.getSLOStats === 'function') {
      var s = stTel.getSLOStats();
      node.textContent = 'Phản hồi thường gặp ' + s.p50 + ' ms · Phản hồi chậm ' + s.p95 + ' ms · Tỷ lệ lỗi ' + (s.errorRate * 100).toFixed(2) + '% · Biên an toàn còn ' + s.budgetRemaining + '%';
    } else {
      node.textContent = 'Độ ổn định mục tiêu 99,98% · Trạng thái: ' + formatCircuitVi(getOverallCircuitState());
    }
  }

  function syncAllOmniUI() {
    document.querySelectorAll('[data-omni-flag]').forEach(function (btn) {
      var k = btn.getAttribute('data-omni-flag');
      btn.setAttribute('aria-checked', String(Boolean(flags[k])));
    });
    document.querySelectorAll('[data-omni-canary]').forEach(function (btn) {
      var pct = Number(btn.getAttribute('data-omni-canary'));
      btn.setAttribute('aria-pressed', String(pct === canaryPct));
      btn.classList.toggle('is-active', pct === canaryPct);
    });
    var slaBtn = document.getElementById('omni-sla-trigger');
    if (slaBtn) {
      var overall = getOverallCircuitState();
      var deg = overall !== 'CLOSED';
      slaBtn.classList.toggle('is-degraded', deg);
      var txt = slaBtn.querySelector('[data-omni-sla-txt]');
      if (txt) {
        txt.textContent = deg
          ? 'Đang tự phục hồi'
          : 'Hệ thống ổn định';
      }
    }
    renderSloSummary(document.getElementById('omni-drawer-slo'));
    renderSloSummary(document.getElementById('omni-portal-slo'));
    renderSloSummary(document.getElementById('omni-aiops-slo'));
    renderCircuitCards(document.getElementById('omni-drawer-cb-grid'));
    renderTelemetryList(document.getElementById('omni-drawer-log-list'));
    renderCircuitCards(document.getElementById('omni-portal-cb-grid'));
    renderTelemetryList(document.getElementById('omni-portal-log-list'));
    renderTelemetryList(document.getElementById('omni-aiops-log-list'));
  }

  // --- 1. Ngữ cảnh kiến trúc: mặc định ẩn, chỉ hiện khi người dùng bật chế độ kiến trúc ---
  function mountPlaneBar() {
    if (document.getElementById('wiki-plane-bar')) return;
    var header = document.querySelector('body > header');
    if (!header || !window.WIKI_MANIFEST) return;

    var route = isSubPage() ? 'pages/' + currentFileName() : 'index.html';
    var page = typeof window.WIKI_MANIFEST.getPage === 'function' ? window.WIKI_MANIFEST.getPage(route) : null;
    var domainId = (page && (page.plane || page.domain)) || 'data';
    var domainLabel = (page && page.domainLabel) || 'Dữ liệu';
    var spaceLabel = (page && page.presentationSpaceLabel) || 'Sử dụng';
    var sectionLabel = (page && page.presentationSectionLabel) || 'Tra cứu loài & tri thức';
    var pageTitle = (page && page.title) || 'Trang hiện tại';
    var role = window.WIKI_SHELL && typeof window.WIKI_SHELL.getCurrentRole === 'function'
      ? window.WIKI_SHELL.getCurrentRole()
      : 'guest';
    var architectureOn = document.documentElement.dataset.architectureMode === 'on';

    var bar = el('div', {
      id: 'wiki-plane-bar',
      className: 'omni-plane-bar',
      role: 'region',
      'aria-label': 'Ngữ cảnh kiến trúc của trang hiện tại',
      hidden: !architectureOn
    });
    var inner = el('div', { className: 'omni-plane-bar-inner' });

    var left = el('div', { className: 'omni-pb-left' });
    left.appendChild(el('span', { className: 'omni-pb-badge' }, 'Chế độ kiến trúc'));
    left.appendChild(el('span', { className: 'omni-pb-stage' }, spaceLabel + ' · ' + sectionLabel));
    left.appendChild(el('span', { className: 'omni-pb-stage' }, 'Lĩnh vực ' + domainLabel));
    left.appendChild(el('span', { className: 'omni-pb-page' }, pageTitle));
    inner.appendChild(left);

    var right = el('div', { className: 'omni-pb-right' });
    ARCHITECTURE_LINKS.forEach(function (link) {
      if (link.code && typeof window.WIKI_MANIFEST.isPageAllowed === 'function' &&
          !window.WIKI_MANIFEST.isPageAllowed(role, link.code)) return;
      right.appendChild(el('a', {
        href: relHref(link.href),
        className: 'omni-pb-link' + (link.id === domainId ? ' is-active' : '')
      }, link.label));
    });
    var statusBtn = el('button', {
      type: 'button',
      id: 'omni-sla-trigger',
      className: 'omni-sla-btn',
      'aria-label': 'Mở bảng điều hành tự động'
    });
    statusBtn.appendChild(el('span', { className: 'omni-dot-live', 'aria-hidden': 'true' }));
    statusBtn.appendChild(el('span', { 'data-omni-sla-txt': '1' }, 'Hệ thống ổn định'));
    statusBtn.addEventListener('click', openControlDrawer);
    right.appendChild(statusBtn);

    inner.appendChild(right);
    bar.appendChild(inner);
    header.insertAdjacentElement('afterend', bar);
  }

  // --- 2. Super-Hub Panel Engine cho 12 Siêu Trang Hợp Nhất ---
  function renderOtpInteractivePanel(host, channelLabel, targetLabel) {
    var box = el('div', { className: 'omni-studio-card', style: 'margin-top:12px;' });
    box.appendChild(el('h3', { style: 'font-family:var(--font-serif);font-size:1.1rem;margin:0 0 6px;' }, channelLabel));
    box.appendChild(el('p', { style: 'font-size:0.85rem;color:var(--muted);margin:0 0 12px;' }, 'Nhập ' + targetLabel + ' để nhận mã xác thực 6 chữ số (mô phỏng trên thiết bị này).'));

    var row = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;' });
    var targetInp = el('input', { type: 'text', className: 'omni-pill-input', placeholder: targetLabel, 'aria-label': targetLabel, style: 'flex:1 1 180px;min-width:0;max-width:100%;box-sizing:border-box;' });
    var sendBtn = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'Gửi mã OTP');
    row.appendChild(targetInp);
    row.appendChild(sendBtn);
    box.appendChild(row);

    var otpRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;' });
    var otpInp = el('input', { type: 'text', maxlength: '6', className: 'omni-pill-input', placeholder: 'Nhập 6 chữ số OTP...', 'aria-label': 'Mã OTP 6 chữ số', style: 'max-width:100%;width:min(180px,100%);min-width:0;box-sizing:border-box;font-family:var(--font-mono);' });
    var verifyBtn = el('button', { type: 'button', className: 'omni-btn' }, 'Xác nhận OTP');
    otpRow.appendChild(otpInp);
    otpRow.appendChild(verifyBtn);
    box.appendChild(otpRow);

    var status = el('div', { role: 'status', 'aria-live': 'polite', style: 'margin-top:10px;font-size:0.84rem;color:var(--primary-strong);font-weight:600;' });
    box.appendChild(status);

    var expectedCode = '';
    sendBtn.addEventListener('click', function () {
      if (!targetInp.value.trim()) {
        status.style.color = '#C94040';
        status.textContent = 'Vui lòng nhập ' + targetLabel + ' hợp lệ.';
        return;
      }
      expectedCode = String(Math.floor(100000 + Math.random() * 900000));
      otpInp.value = expectedCode;
      status.style.color = 'var(--primary-strong)';
      status.textContent = 'Đã gửi mã OTP thử nghiệm [' + expectedCode + '] tới ' + targetInp.value.trim() + '. Bấm "Xác nhận OTP" để tiếp tục.';
      notify('Đã phát mã OTP', 'Mã xác thực đã được tạo cho ' + targetInp.value.trim());
    });

    verifyBtn.addEventListener('click', function () {
      var val = otpInp.value.trim();
      if (!/^\d{6}$/.test(val) || (expectedCode && val !== expectedCode)) {
        status.style.color = '#C94040';
        status.textContent = 'Mã OTP chưa khớp hoặc không đủ 6 chữ số.';
        return;
      }
      status.style.color = 'var(--primary-strong)';
      status.textContent = 'Xác thực OTP thành công! Phiên làm việc đã sẵn sàng.';
      notify('Xác thực thành công', channelLabel + ' đã xác nhận hợp lệ.');
    });

    host.appendChild(box);
  }

  function renderSuperHubTabContent(file, tabHash, host, main) {
    host.replaceChildren();
    var cfg = SUPERHUB_CONFIG[file];
    var isDefaultTab = !cfg || tabHash === cfg.defaultHash;

    // Riêng pages/data.html: quản lý rạch ròi #tab-catalog vs #tab-detail vs #tab-download (#dataset-download)
    if (file === 'data.html') {
      var dlSection = document.getElementById('dataset-download');
      var dlHost = document.getElementById('tab-download') || dlSection;
      var catalogBlocks = [];
      Array.prototype.forEach.call(main.children, function (ch) {
        if (ch.id === 'omni-superhub-bar' || ch.id === 'omni-superhub-panel' || ch === dlHost || ch === dlSection) return;
        catalogBlocks.push(ch);
      });

      if (tabHash === '#tab-download') {
        catalogBlocks.forEach(function (ch) { ch.hidden = true; });
        host.hidden = true;
        if (dlHost) {
          dlHost.hidden = false;
          dlHost.style.display = '';
          dlHost.style.width = '100%';
          dlHost.style.maxWidth = 'none';
        }
        if (dlSection) {
          dlSection.hidden = false;
          dlSection.style.display = '';
          dlSection.style.width = '100%';
          dlSection.style.maxWidth = 'none';
          if (window.WIKI_DATASET_DOWNLOAD && typeof window.WIKI_DATASET_DOWNLOAD.refresh === 'function') {
            window.WIKI_DATASET_DOWNLOAD.refresh();
          }
        } else {
          host.hidden = false;
          var fallbackCard = el('div', { className: 'omni-studio-card' });
          fallbackCard.appendChild(el('h3', null, 'Đóng gói dữ liệu công khai theo loài'));
          fallbackCard.appendChild(el('p', null, 'Khu vực tải dữ liệu sẽ tự động gắn danh sách loài đã duyệt và xuất tệp ZIP không chứa tọa độ nhạy cảm.'));
          host.appendChild(fallbackCard);
        }
        return;
      }

      if (dlHost) dlHost.hidden = true;
      if (dlSection && dlSection !== dlHost) dlSection.hidden = true;
      if (tabHash === '#tab-detail') {
        catalogBlocks.forEach(function (ch) { ch.hidden = true; });
        host.hidden = false;
        var detailCard = el('div', { className: 'omni-studio-card' });
        detailCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);font-size:1.2rem;margin:0 0 8px;' }, 'Chi tiết Bộ dữ liệu Phát hành DwC-A v2.4.1'));
        var listSp = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
        var fairInfo = (window.WIKI_SCALE && window.WIKI_SCALE.DarwinCore && listSp[0])
          ? window.WIKI_SCALE.DarwinCore.validateFAIR(listSp[0])
          : { score: 100, passed: true, missing: [] };
        detailCard.appendChild(el('p', { style: 'font-size:0.88rem;color:var(--muted);' }, 'DOI: 10.5281/dbscl.2026.241 · Giấy phép: CC BY-NC 4.0 · Checksum SHA-256: e3b0c442...98fc · Kiểm định FAIR: ' + fairInfo.score + '%'));
        var tbl = el('table', { style: 'width:100%;border-collapse:collapse;margin-top:10px;font-size:0.86rem;' });
        var thead = el('thead');
        var hr = el('tr');
        ['Tệp trong gói DwC-A', 'Chuẩn schema', 'Số dòng', 'Quy tắc bảo vệ'].forEach(function (h) {
          hr.appendChild(el('th', { style: 'text-align:left;padding:8px;border-bottom:1px solid var(--border);' }, h));
        });
        thead.appendChild(hr);
        tbl.appendChild(thead);
        var tb = el('tbody');
        [
          ['taxon.csv', 'DwC Taxon Core', String(listSp.length) + ' loài (mẫu 1.310)', 'Đầy đủ tác giả và mã đối chiếu GBIF'],
          ['occurrence.csv', 'DwC Occurrence', '28.450 bản ghi', 'Làm mờ lưới 5×5 km đối với loài nguy cấp'],
          ['eml.xml', 'GBIF EML 1.1', '1 hồ sơ metadata', 'Chuẩn xuất bản IPT quốc tế']
        ].forEach(function (r) {
          var tr = el('tr');
          r.forEach(function (cell) { tr.appendChild(el('td', { style: 'padding:8px;border-bottom:1px solid var(--border);' }, cell)); });
          tb.appendChild(tr);
        });
        tbl.appendChild(tb);
        detailCard.appendChild(tbl);
        host.appendChild(detailCard);
        return;
      }

      // Mặc định #tab-catalog
      catalogBlocks.forEach(function (ch) { ch.hidden = false; });
      host.hidden = true;
      return;
    }

    // Với 11 trang hợp nhất còn lại: tab mặc định giữ nguyên giao diện gốc, tab hợp nhất hiển thị panel tương tác
    if (isDefaultTab) {
      host.hidden = true;
      return;
    }

    host.hidden = false;
    var spList = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    var quizList = Array.isArray(window.WIKI_QUIZ_BANK) ? window.WIKI_QUIZ_BANK : [];

    // 1. learn.html
    if (file === 'learn.html') {
      var card = el('div', { className: 'omni-studio-card' });
      if (tabHash === '#tab-game') {
        card.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Mini-game Nhận diện Loài ĐBSCL'));
        var gScore = 0;
        var gRound = 0;
        var gStatus = el('p', { style: 'font-family:var(--font-mono);font-size:0.85rem;color:var(--primary-strong);' }, 'Điểm: 0 · Vòng: 1');
        var gPrompt = el('p', { style: 'font-weight:600;margin:8px 0;' });
        var gOpts = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;' });
        var gNext = el('button', { type: 'button', className: 'omni-btn omni-btn--primary', style: 'margin-top:10px;' }, 'Câu tiếp theo');
        function drawMiniGame() {
          gOpts.replaceChildren();
          if (spList.length < 4) { gPrompt.textContent = 'Đang nạp dữ liệu loài...'; return; }
          var target = spList[(gRound * 3) % spList.length];
          var choices = [target];
          for (var i = 1; choices.length < 4 && i < spList.length; i++) {
            var cand = spList[(gRound * 3 + i * 5) % spList.length];
            if (choices.indexOf(cand) === -1) choices.push(cand);
          }
          choices.sort(function (a, b) { return a.name.localeCompare(b.name, 'vi'); });
          gStatus.textContent = 'Điểm: ' + gScore + ' · Vòng: ' + (gRound + 1);
          gPrompt.textContent = 'Loài nào có tên khoa học "' + target.latin + '" và sinh cảnh "' + (target.habitat || 'ĐBSCL') + '"?';
          choices.forEach(function (c) {
            var b = el('button', { type: 'button', className: 'omni-chip-btn', style: 'text-align:left;padding:10px 12px;' }, c.name);
            b.addEventListener('click', function () {
              if (c.id === target.id) {
                gScore += 10;
                b.classList.add('is-active');
                gStatus.textContent = 'Chính xác (+10đ)! Tổng điểm: ' + gScore;
              } else {
                gStatus.textContent = 'Chưa đúng — Đáp án đúng là: ' + target.name + '. Tổng điểm: ' + gScore;
              }
            });
            gOpts.appendChild(b);
          });
        }
        gNext.addEventListener('click', function () { gRound += 1; drawMiniGame(); });
        drawMiniGame();
        card.appendChild(gStatus);
        card.appendChild(gPrompt);
        card.appendChild(gOpts);
        card.appendChild(gNext);
      } else if (tabHash === '#tab-quiz-1000') {
        card.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Ngân hàng Trắc nghiệm Chuyên đề (Quiz 1000)'));
        var qIdx = 0;
        var qBox = el('div');
        function drawQuiz() {
          qBox.replaceChildren();
          if (!quizList.length) { qBox.textContent = 'Chưa có dữ liệu câu hỏi.'; return; }
          var q = quizList[qIdx % quizList.length];
          qBox.appendChild(el('p', { style: 'font-family:var(--font-mono);font-size:0.78rem;color:var(--muted);' }, 'Câu ' + ((qIdx % quizList.length) + 1) + '/' + quizList.length + ' · ' + (q.difficulty || 'Chuẩn')));
          qBox.appendChild(el('p', { style: 'font-weight:600;' }, q.question));
          var fb = el('p', { style: 'font-size:0.84rem;color:var(--primary-strong);margin-top:8px;' });
          (q.options || []).forEach(function (opt, idx) {
            var btn = el('button', { type: 'button', className: 'omni-chip-btn', style: 'display:block;width:100%;text-align:left;margin:6px 0;' }, opt);
            btn.addEventListener('click', function () {
              var ok = idx === q.answerIndex;
              fb.textContent = (ok ? 'Chính xác! ' : 'Chưa đúng. ') + (q.explanation || '');
              if (window.WIKI_STORE && typeof window.WIKI_STORE.recordQuizResult === 'function') {
                window.WIKI_STORE.recordQuizResult({ correct: ok, group: q.group || 'chung' });
              }
            });
            qBox.appendChild(btn);
          });
          var nx = el('button', { type: 'button', className: 'omni-btn omni-btn--primary', style: 'margin-top:8px;' }, 'Câu hỏi khác');
          nx.addEventListener('click', function () { qIdx += 1; drawQuiz(); });
          qBox.appendChild(fb);
          qBox.appendChild(nx);
        }
        drawQuiz();
        card.appendChild(qBox);
      } else if (tabHash === '#tab-paths') {
        card.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Lộ trình Học tập Đa dạng Sinh học ĐBSCL'));
        var prog = readJson(localStorage, LEARN_PROGRESS_KEY, {});
        [
          { id: 'ipm', title: '1. Côn trùng & Thiên địch ruộng lúa', desc: 'Nhận biết rầy nâu, nhện sói, ong ký sinh và ngưỡng phòng trừ tổng hợp.' },
          { id: 'wetland', title: '2. Thực vật rừng tràm & ngập mặn', desc: 'Đước đôi, tràm cừ, sen hồng và bảo tồn vùng đệm Vườn Quốc gia.' },
          { id: 'aiops', title: '3. AI Nhận diện & Chuẩn dữ liệu Darwin Core', desc: 'Quy trình chụp mẫu thực địa, nhận diện ảnh tại thiết bị và kiểm duyệt bốn mắt.' }
        ].forEach(function (path) {
          var row = el('div', { className: 'omni-panel-box', style: 'margin-top:8px;' });
          row.appendChild(el('strong', null, path.title));
          row.appendChild(el('span', { style: 'font-size:0.84rem;color:var(--muted);' }, path.desc));
          var done = Boolean(prog[path.id]);
          var bt = el('button', { type: 'button', className: 'omni-chip-btn' + (done ? ' is-active' : ''), style: 'align-self:flex-start;margin-top:6px;' }, done ? 'Đã hoàn thành chuyên đề' : 'Đánh dấu hoàn thành');
          bt.addEventListener('click', function () {
            prog[path.id] = !prog[path.id];
            writeJson(localStorage, LEARN_PROGRESS_KEY, prog);
            renderSuperHubTabContent(file, tabHash, host, main);
          });
          row.appendChild(bt);
          card.appendChild(row);
        });
      } else if (tabHash === '#tab-flashcards' || tabHash === '#tab-review') {
        var fcIdx = 0;
        var flipped = false;
        var reviewKey = 'wiki_flashcard_review_v1';
        var reviewIds = readJson(localStorage, reviewKey, []);
        var pool = (tabHash === '#tab-review' && reviewIds.length)
          ? spList.filter(function (s) { return reviewIds.indexOf(s.id) !== -1; })
          : spList;
        if (!pool.length) pool = spList;
        card.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, tabHash === '#tab-review' ? 'Ôn tập Thẻ đánh dấu (' + pool.length + ' loài)' : 'Thẻ ghi nhớ Sinh học 2 mặt'));
        var fcFace = el('div', { className: 'omni-panel-box', style: 'min-height:110px;justify-content:center;cursor:pointer;' });
        var fcCtrl = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;' });
        function drawCard() {
          if (!pool.length) { fcFace.textContent = 'Chưa có thẻ nào.'; return; }
          var sp = pool[fcIdx % pool.length];
          fcFace.replaceChildren();
          if (!flipped) {
            fcFace.appendChild(el('strong', { style: 'font-size:1.1rem;' }, sp.name));
            fcFace.appendChild(el('span', { style: 'font-style:italic;color:var(--muted);' }, sp.latin + ' (Bấm vào thẻ để lật mặt sau)'));
          } else {
            fcFace.appendChild(el('strong', null, 'IUCN: ' + (sp.iucn || 'LC') + ' · Nhóm: ' + (sp.groupLabel || sp.group)));
            fcFace.appendChild(el('span', null, 'Sinh cảnh: ' + (sp.habitat || 'ĐBSCL') + ' · Phân bố: ' + ((sp.provinces || []).join(', ') || 'ĐBSCL')));
          }
        }
        fcFace.addEventListener('click', function () { flipped = !flipped; drawCard(); });
        var flipBtn = el('button', { type: 'button', className: 'omni-btn' }, 'Lật thẻ');
        flipBtn.addEventListener('click', function () { flipped = !flipped; drawCard(); });
        var markBtn = el('button', { type: 'button', className: 'omni-btn' }, 'Lưu vào Ôn tập');
        markBtn.addEventListener('click', function () {
          var sp = pool[fcIdx % pool.length];
          if (sp && reviewIds.indexOf(sp.id) === -1) {
            reviewIds.push(sp.id);
            writeJson(localStorage, reviewKey, reviewIds);
            notify('Đã lưu thẻ ôn tập', sp.name);
          }
        });
        var nextCardBtn = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'Thẻ tiếp theo');
        nextCardBtn.addEventListener('click', function () { fcIdx += 1; flipped = false; drawCard(); });
        fcCtrl.appendChild(flipBtn);
        fcCtrl.appendChild(markBtn);
        fcCtrl.appendChild(nextCardBtn);
        drawCard();
        card.appendChild(fcFace);
        card.appendChild(fcCtrl);
      }
      host.appendChild(card);
      return;
    }

    // 2. collections.html
    if (file === 'collections.html') {
      var colCard = el('div', { className: 'omni-studio-card' });
      var st = (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') ? window.WIKI_STORE.getState() : { watchlist: [], collections: { savedSearches: [] } };
      if (tabHash === '#tab-watchlist') {
        var wl = Array.isArray(st.watchlist) ? st.watchlist : [];
        colCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Loài đang theo dõi (' + wl.length + '/50)'));
        if (!wl.length) {
          colCard.appendChild(el('p', null, 'Chưa có loài nào đang theo dõi. Hãy bấm biểu tượng tim trên trang Khám phá để thêm.'));
        } else {
          wl.forEach(function (sid) {
            var sp = spList.find(function (x) { return x.id === sid; });
            var row = el('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);gap:8px;' });
            row.appendChild(el('span', null, sp ? (sp.name + ' (' + sp.latin + ')') : sid));
            var btns = el('div', { style: 'display:flex;gap:6px;' });
            var viewBtn = el('button', { type: 'button', className: 'omni-chip-btn' }, 'Xem nhanh');
            viewBtn.addEventListener('click', function () {
              if (window.WIKI_SHELL && typeof window.WIKI_SHELL.openSpeciesDrawer === 'function') window.WIKI_SHELL.openSpeciesDrawer(sid);
            });
            var rmBtn = el('button', { type: 'button', className: 'omni-chip-btn' }, 'Bỏ lưu');
            rmBtn.addEventListener('click', function () {
              if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleWatchlist === 'function') {
                var wlRes = window.WIKI_STORE.toggleWatchlist(sid);
                if (wlRes && wlRes.ok === false) {
                  notify('Danh sách theo dõi', wlRes.error || 'Không thể cập nhật danh sách theo dõi.', true);
                  return;
                }
                renderSuperHubTabContent(file, tabHash, host, main);
              }
            });
            btns.appendChild(viewBtn);
            btns.appendChild(rmBtn);
            row.appendChild(btns);
            colCard.appendChild(row);
          });
        }
      } else if (tabHash === '#tab-detail') {
        colCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Chi tiết & Xuất JSON Bộ sưu tập'));
        var pre = el('pre', { style: 'padding:10px;border:1px solid var(--border);border-radius:8px;overflow:auto;font-size:0.78rem;max-height:220px;' }, JSON.stringify({ watchlist: st.watchlist || [], savedSearches: (st.collections && st.collections.savedSearches) || [] }, null, 2));
        colCard.appendChild(pre);
      } else if (tabHash === '#tab-searches') {
        var storedSaved = readJson(localStorage, 'kb_saved_searches_v1', []);
        var storeSaved = (st.collections && Array.isArray(st.collections.savedSearches)) ? st.collections.savedSearches : [];
        var ss = [];
        var seenSaved = {};
        (Array.isArray(storedSaved) ? storedSaved : []).concat(storeSaved).forEach(function (item) {
          if (!item) return;
          var sig = String(item.id || item.name || item.query || '');
          if (seenSaved[sig]) return;
          seenSaved[sig] = true;
          ss.push(item);
        });
        colCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Tìm kiếm đã lưu (' + ss.length + '/20)'));
        if (!ss.length) {
          colCard.appendChild(el('p', null, 'Chưa có truy vấn tìm kiếm nào được lưu trên thiết bị này.'));
        } else {
          ss.forEach(function (item) {
            var r = el('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);gap:8px;' });
            r.appendChild(el('span', null, (item.name || item.query || 'Bộ lọc đã lưu') + (item.createdAt ? ' · ' + item.createdAt : '')));
            var targetHref = item.params
              ? ('advanced-search.html?' + String(item.params).replace(/^\?/, ''))
              : ('advanced-search.html?q=' + encodeURIComponent(item.query || ''));
            r.appendChild(el('a', { href: targetHref, className: 'omni-chip-btn' }, 'Mở tra cứu'));
            colCard.appendChild(r);
          });
        }
      }
      host.appendChild(colCard);
      return;
    }

    // 3. field-trips.html
    if (file === 'field-trips.html') {
      var ftCard = el('div', { className: 'omni-studio-card' });
      if (tabHash === '#tab-planner') {
        ftCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Lập Kế hoạch Khảo sát Thực địa ĐBSCL'));
        var plans = readJson(localStorage, TRIP_PLAN_KEY, [
          { route: 'Tràm Chim — Đồng Tháp', season: 'Mùa nước nổi', date: '2026-12-28' }
        ]);
        var pForm = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;' });
        var routeInp = el('input', { type: 'text', className: 'omni-pill-input', placeholder: 'Tuyến / Vườn quốc gia...', style: 'flex:1;min-width:180px;' });
        var dateInp = el('input', { type: 'date', className: 'omni-pill-input', value: '2027-01-10' });
        var addPlanBtn = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'Lưu kế hoạch');
        addPlanBtn.addEventListener('click', function () {
          if (!routeInp.value.trim()) return;
          plans.unshift({ route: routeInp.value.trim(), season: 'Mùa khô', date: dateInp.value || '2027-01-10' });
          writeJson(localStorage, TRIP_PLAN_KEY, plans.slice(0, 10));
          renderSuperHubTabContent(file, tabHash, host, main);
        });
        pForm.appendChild(routeInp);
        pForm.appendChild(dateInp);
        pForm.appendChild(addPlanBtn);
        ftCard.appendChild(pForm);
        plans.forEach(function (pl) {
          ftCard.appendChild(el('div', { style: 'padding:6px 0;border-bottom:1px solid var(--border);font-size:0.86rem;' }, pl.route + ' · ' + pl.date + ' (' + pl.season + ')'));
        });
      } else if (tabHash === '#tab-checklist') {
        ftCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Danh sách Chuẩn bị Thiết bị Thực địa'));
        var checkKey = 'kb_field_checklist_v1';
        var checkedState = readJson(localStorage, checkKey, []);
        if (!Array.isArray(checkedState)) checkedState = [];
        ['Pin dự phòng 20.000mAh cho Jetson/điện thoại', 'Ống kính macro & thước đo mẫu mm', 'Hộp bảo quản mẫu tiêu bản khô', 'Tải sẵn bản đồ ĐBSCL ngoại tuyến', 'Bật chế độ Sổ tay Thực địa Offline', 'Kiểm tra quyền bảo vệ tọa độ 5×5 km'].forEach(function (txt, idx) {
          var lb = el('label', { className: 'j-check', style: 'display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer;' });
          var cb = el('input', { type: 'checkbox', value: String(idx) });
          cb.checked = checkedState.indexOf(idx) !== -1;
          cb.addEventListener('change', function () {
            var pos = checkedState.indexOf(idx);
            if (cb.checked && pos === -1) checkedState.push(idx);
            if (!cb.checked && pos !== -1) checkedState.splice(pos, 1);
            writeJson(localStorage, checkKey, checkedState);
          });
          lb.appendChild(cb);
          lb.appendChild(el('span', null, txt));
          ftCard.appendChild(lb);
        });
      }
      host.appendChild(ftCard);
      return;
    }

    // 4. species-edit.html
    if (file === 'species-edit.html') {
      var edCard = el('div', { className: 'omni-studio-card' });
      var titleMap = {
        '#tab-plant': 'Đề xuất Cập nhật Hồ sơ Cây trồng & Thực vật',
        '#tab-disease': 'Đề xuất bổ sung bệnh lý cây và phác đồ bảo vệ',
        '#tab-taxon': 'Đề xuất Thêm / Sửa Nút Phân loại (TaxonGraph)'
      };
      edCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, titleMap[tabHash] || 'Biên tập đóng góp'));
      var nameInp = el('input', { type: 'text', className: 'omni-pill-input', placeholder: 'Tên loài / nút phân loại / bệnh hại...', style: 'width:100%;margin-bottom:8px;' });
      var noteInp = el('textarea', { rows: '3', className: 'omni-pill-input', placeholder: 'Mô tả chi tiết nguồn DOI hoặc đặc điểm nhận dạng...', style: 'width:100%;margin-bottom:8px;' });
      var subBtn = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'Gửi kiểm duyệt bốn mắt');
      var edRes = el('p', { style: 'font-size:0.84rem;color:var(--primary-strong);margin-top:8px;' });
      subBtn.addEventListener('click', function () {
        if (!nameInp.value.trim()) {
          edRes.style.color = '#C94040';
          edRes.textContent = 'Vui lòng nhập tên đối tượng cần đề xuất.';
          return;
        }
        if (tabHash === '#tab-taxon') {
          var qName = fold(nameInp.value.trim());
          var dupInGraph = (window.WIKI_SCALE && window.WIKI_SCALE.TaxonGraph)
            ? window.WIKI_SCALE.TaxonGraph.isDescendant('biota', nameInp.value.trim())
            : false;
          var dupInSpecies = spList.some(function (sp) {
            return fold(sp.id) === qName || fold(sp.name) === qName || fold(sp.latin) === qName;
          });
          if (dupInGraph || dupInSpecies) {
            edRes.style.color = '#C94040';
            edRes.textContent = 'Phát hiện nút phân loại hoặc loài đã tồn tại trong TaxonGraph!';
            return;
          }
        }
        if (window.WIKI_STORE && typeof window.WIKI_STORE.addAudit === 'function') {
          window.WIKI_STORE.addAudit({ action: 'PROPOSE_EDIT', target: tabHash + ': ' + nameInp.value.trim() });
        }
        edRes.style.color = 'var(--primary-strong)';
        edRes.textContent = 'Đã ghi nhận đề xuất "' + nameInp.value.trim() + '" ở trạng thái chờ duyệt vòng một.';
        notify('Đã gửi đề xuất biên tập', nameInp.value.trim());
      });
      edCard.appendChild(nameInp);
      edCard.appendChild(noteInp);
      edCard.appendChild(subBtn);
      edCard.appendChild(edRes);
      host.appendChild(edCard);
      return;
    }

    // 5-8. Auth 4 cổng (login, register, forgot-password, verify-identity)
    if (file === 'login.html' || file === 'register.html') {
      renderOtpInteractivePanel(host, tabHash === '#tab-email-otp' ? 'Xác thực qua Email OTP' : 'Xác thực qua SĐT OTP', tabHash === '#tab-email-otp' ? 'địa chỉ email' : 'số điện thoại');
      return;
    }
    if (file === 'forgot-password.html') {
      if (tabHash === '#tab-sent') {
        var sentCard = el('div', { className: 'omni-studio-card' });
        sentCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 6px;' }, 'Đã gửi liên kết khôi phục mật khẩu'));
        sentCard.appendChild(el('p', { style: 'font-size:0.86rem;color:var(--muted);' }, 'Kiểm tra hộp thư đến hoặc thư rác. Liên kết có hiệu lực trong 15 phút để bảo vệ tài khoản.'));
        host.appendChild(sentCard);
      } else {
        renderOtpInteractivePanel(host, tabHash === '#tab-email-otp' ? 'Khôi phục qua Email OTP' : 'Khôi phục qua SMS OTP', tabHash === '#tab-email-otp' ? 'email đã đăng ký' : 'số điện thoại đã đăng ký');
      }
      return;
    }
    if (file === 'verify-identity.html') {
      if (tabHash === '#tab-otp') {
        renderOtpInteractivePanel(host, 'Xác minh OTP nâng hạng hồ sơ', 'email / số điện thoại đơn vị');
      } else {
        var vCard = el('div', { className: 'omni-studio-card' });
        vCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, tabHash === '#tab-step2' ? 'Bước 2 · Đính kèm Minh chứng Công tác' : 'Bước 3 · Cam kết đạo đức và bảo vệ tọa độ'));
        if (tabHash === '#tab-step2') {
          var orgInp = el('input', { type: 'text', className: 'omni-pill-input', placeholder: 'Tên Viện / Trường / Trạm quan trắc ĐBSCL...', style: 'width:100%;margin-bottom:8px;' });
          var btn2 = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'Lưu minh chứng Bước 2');
          var msg2 = el('p', { style: 'font-size:0.84rem;color:var(--primary-strong);margin-top:8px;' });
          btn2.addEventListener('click', function () {
            msg2.textContent = orgInp.value.trim() ? 'Đã lưu minh chứng đơn vị: ' + orgInp.value.trim() : 'Vui lòng nhập tên đơn vị công tác.';
          });
          vCard.appendChild(orgInp);
          vCard.appendChild(btn2);
          vCard.appendChild(msg2);
        } else {
          var chk = el('input', { type: 'checkbox', id: 'omni-coi-agree' });
          var lb = el('label', { for: 'omni-coi-agree', style: 'display:flex;gap:8px;align-items:flex-start;margin-bottom:10px;cursor:pointer;' });
          lb.appendChild(chk);
          lb.appendChild(el('span', null, 'Tôi cam kết tuân thủ quy trình kiểm duyệt bốn mắt, khai báo xung đột lợi ích và không tiết lộ tọa độ chính xác của loài nguy cấp.'));
          var btn3 = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'Ký cam kết đạo đức');
          var msg3 = el('p', { style: 'font-size:0.84rem;color:var(--primary-strong);margin-top:8px;' });
          btn3.addEventListener('click', function () {
            msg3.textContent = chk.checked ? 'Đã ghi nhận chữ ký cam kết đạo đức.' : 'Vui lòng đánh dấu đồng ý cam kết trước khi ký.';
          });
          vCard.appendChild(lb);
          vCard.appendChild(btn3);
          vCard.appendChild(msg3);
        }
        host.appendChild(vCard);
      }
      return;
    }

    // 9. import-data.html
    if (file === 'import-data.html') {
      var impCard = el('div', { className: 'omni-studio-card' });
      impCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Lịch sử Các đợt Nhập Dữ liệu (Pipeline DwC / CSV)'));
      [
        { batch: 'IMP-2026-12', file: 'an_giang_light_trap_2026.csv', rows: 420, valid: 416, err: 4, status: 'Đã duyệt' },
        { batch: 'IMP-2026-11', file: 'tram_chim_herbarium_dwc.zip', rows: 118, valid: 118, err: 0, status: 'Đã duyệt' },
        { batch: 'IMP-2026-10', file: 'ca_mau_mangrove_survey.csv', rows: 85, valid: 81, err: 4, status: 'Chờ duyệt vòng 1' }
      ].forEach(function (it) {
        impCard.appendChild(el('div', { style: 'padding:8px 0;border-bottom:1px solid var(--border);font-size:0.85rem;' },
          it.batch + ' · ' + it.file + ' · Hợp lệ: ' + it.valid + '/' + it.rows + ' (' + it.err + ' lỗi) · ' + it.status));
      });
      host.appendChild(impCard);
      return;
    }

    // 10. review.html
    if (file === 'review.html') {
      var revCard = el('div', { className: 'omni-studio-card' });
      if (tabHash === '#tab-image-review') {
        revCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Kiểm tra ảnh đóng góp'));
        var mediaList = Array.isArray(window.WIKI_MEDIA) ? window.WIKI_MEDIA.slice(0, 4) : [];
        ['1. Ảnh rõ đặc trưng định danh', '2. Không chứa watermark/chữ quảng cáo', '3. EXIF đã lọc thông tin riêng tư', '4. Giấy phép CC BY 4.0 hợp lệ', '5. Đối chiếu nhãn loài chính xác'].forEach(function (ck) {
          var lb = el('label', { style: 'display:flex;align-items:center;gap:8px;padding:4px 0;' });
          lb.appendChild(el('input', { type: 'checkbox', checked: 'checked' }));
          lb.appendChild(el('span', null, ck));
          revCard.appendChild(lb);
        });
        mediaList.forEach(function (m) {
          var row = el('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid var(--border);font-size:0.85rem;' });
          row.appendChild(el('span', null, (m.title || m.speciesId || m.id) + ' · Trạng thái: ' + statusLabel(m.status)));
          var okBtn = el('button', { type: 'button', className: 'omni-chip-btn' }, 'Đạt chuẩn 5/5');
          okBtn.addEventListener('click', function () { notify('Đã xác nhận ảnh', m.id || 'Mẫu ảnh đạt chuẩn'); });
          row.appendChild(okBtn);
          revCard.appendChild(row);
        });
      } else if (tabHash === '#tab-feedback') {
        revCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Hàng đợi Góp ý & Báo lỗi Dữ liệu'));
        [
          { id: 'FB-01', msg: 'Bổ sung ảnh mặt bụng của bọ rùa đỏ (Micraspis discolor)' },
          { id: 'FB-02', msg: 'Cập nhật tọa độ ô lưới 5×5 km cho quan sát Sếu đầu đỏ tại Tràm Chim' }
        ].forEach(function (fb) {
          var row = el('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);gap:8px;' });
          row.appendChild(el('span', null, fb.id + ': ' + fb.msg));
          var doneBtn = el('button', { type: 'button', className: 'omni-chip-btn' }, 'Xử lý xong');
          doneBtn.addEventListener('click', function () {
            if (window.WIKI_STORE && typeof window.WIKI_STORE.addAudit === 'function') {
              window.WIKI_STORE.addAudit({ action: 'RESOLVE_FEEDBACK', target: fb.id });
            }
            doneBtn.textContent = 'Đã xử lý';
            doneBtn.disabled = true;
          });
          row.appendChild(doneBtn);
          revCard.appendChild(row);
        });
      }
      host.appendChild(revCard);
      return;
    }

    // 11. scheduled-reports.html
    if (file === 'scheduled-reports.html') {
      var repCard = el('div', { className: 'omni-studio-card' });
      var allObs = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
        ? window.WIKI_STORE.getVisibleObservations()
        : (Array.isArray(window.WIKI_OBSERVATIONS) ? window.WIKI_OBSERVATIONS : []);
      var appCnt = allObs.filter(function (o) { return isApproved(o.status); }).length;
      repCard.appendChild(el('h3', { style: 'font-family:var(--font-serif);margin:0 0 8px;' }, 'Chi tiết Báo cáo Tổng hợp Sinh quyển ĐBSCL'));
      repCard.appendChild(el('p', null, 'Tổng số loài mẫu: ' + spList.length + ' · Tổng quan sát khả dụng: ' + allObs.length + ' · Đã duyệt: ' + appCnt + ' · Kiểm duyệt và bảo vệ tọa độ: đạt.'));
      var prBtn = el('button', { type: 'button', className: 'omni-btn omni-btn--primary' }, 'In báo cáo A4');
      prBtn.addEventListener('click', function () { window.print(); });
      repCard.appendChild(prBtn);
      host.appendChild(repCard);
    }
  }

  function initSuperHubRouter() {
    var file = currentFileName();
    var h = (window.location.hash || '').toLowerCase();
    if (file === 'data.html' && !h) {
      var qData = new URLSearchParams(window.location.search || '');
      if (qData.has('id')) h = '#tab-download';
    }

    // Điều hướng hash chuyên sâu cho ask.html & taxonomy.html
    if (file === 'ask.html') {
      var applyAskHash = function () {
        var hh = (window.location.hash || '').toLowerCase();
        if (hh === '#forum') {
          var fb = document.querySelector('.hub-branch-btn[data-mode="forum"]');
          if (fb) fb.click();
        } else if (hh === '#vision' || hh === '#identify') {
          var cb = document.querySelector('.hub-branch-btn[data-mode="chatbot"]');
          if (cb) cb.click();
          var vb = document.querySelector('[data-chatbot-sub="vision"]');
          if (vb) vb.click();
        }
      };
      setTimeout(applyAskHash, 60);
      window.addEventListener('hashchange', applyAskHash);
      return;
    }

    if (file === 'taxonomy.html') {
      var applyTaxHash = function () {
        var hh = (window.location.hash || '').toLowerCase();
        if (hh === '#key' && window.WIKI_TAXONOMY_STUDIO) window.WIKI_TAXONOMY_STUDIO.switchView('key');
        else if (hh === '#cladogram' && window.WIKI_TAXONOMY_STUDIO) window.WIKI_TAXONOMY_STUDIO.switchView('cladogram');
        else if (hh === '#miller' && window.WIKI_TAXONOMY_STUDIO) window.WIKI_TAXONOMY_STUDIO.switchView('miller');
        else if (hh === '#sunburst' && window.WIKI_TAXONOMY_STUDIO) window.WIKI_TAXONOMY_STUDIO.switchView('sunburst');
        else if (hh === '#explorer') {
          var ex = document.getElementById('tx-explorer');
          if (ex && ex.scrollIntoView) ex.scrollIntoView({ behavior: 'smooth' });
        }
      };
      setTimeout(applyTaxHash, 80);
      window.addEventListener('hashchange', applyTaxHash);
      return;
    }

    var cfg = SUPERHUB_CONFIG[file];
    var main = document.querySelector('main');
    if (!cfg || !main || document.getElementById('omni-superhub-bar')) return;

    var bar = el('div', { id: 'omni-superhub-bar', className: 'omni-superhub-bar' });
    var inner = el('div', { className: 'omni-superhub-inner' });
    var top = el('div', { className: 'omni-superhub-top' });
    top.appendChild(el('strong', { style: 'font-family:var(--font-serif);font-size:1.02rem;color:var(--primary-strong);' }, 'Siêu Trang Hợp Nhất: ' + cfg.title));
    top.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);' }, cfg.tabs.length + ' chế độ trong 1 trang'));
    inner.appendChild(top);

    var tabsWrap = el('div', { className: 'omni-superhub-tabs', role: 'tablist', 'aria-label': 'Chuyển chế độ đã hợp nhất' });
    var noteBox = el('div', { className: 'omni-superhub-note', id: 'omni-superhub-note' });
    var panelHost = el('section', { id: 'omni-superhub-panel', className: 'omni-studio-wrap', hidden: true, 'aria-label': 'Nội dung chế độ hợp nhất' });

    function activateTab(hashVal) {
      var chosen = cfg.tabs.find(function (t) { return t.hash === hashVal; }) || cfg.tabs[0];
      tabsWrap.querySelectorAll('.omni-chip-btn').forEach(function (b) {
        var on = b.getAttribute('data-sh-hash') === chosen.hash;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      noteBox.replaceChildren();
      noteBox.appendChild(el('span', null, chosen.note));

      if (file === 'collections.html' && chosen.hash === '#tab-watchlist' && window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        var wl = Array.isArray(st.watchlist) ? st.watchlist : [];
        var listText = wl.length ? wl.map(function (id) {
          var sp = (window.WIKI_SPECIES || []).find(function (s) { return s.id === id; });
          return sp ? sp.name : id;
        }).join(' · ') : 'Chưa có loài nào đang theo dõi.';
        noteBox.appendChild(el('strong', { style: 'font-family:var(--font-mono);font-size:0.75rem;color:var(--primary-strong);' }, 'Đang theo dõi (' + wl.length + '/50): ' + listText));
      }

      renderSuperHubTabContent(file, chosen.hash, panelHost, main);
    }

    cfg.tabs.forEach(function (t) {
      var btn = el('button', { type: 'button', role: 'tab', className: 'omni-chip-btn', 'data-sh-hash': t.hash }, t.label);
      btn.addEventListener('click', function () {
        history.replaceState(null, '', t.hash);
        activateTab(t.hash);
      });
      tabsWrap.appendChild(btn);
    });

    inner.appendChild(tabsWrap);
    inner.appendChild(noteBox);
    bar.appendChild(inner);
    main.insertBefore(bar, main.firstChild);
    bar.insertAdjacentElement('afterend', panelHost);
    activateTab(h);
    window.addEventListener('hashchange', function () { activateTab((window.location.hash || '').toLowerCase()); });
  }

  // --- 3. Flagship Studio 1: Khám phá 3.0 (pages/explore.html) ---
  function mountExploreStudio() {
    if (currentFileName() !== 'explore.html' || document.getElementById('omni-explore-studio')) return;
    var main = document.querySelector('main');
    var list = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    if (!main || !list.length) return;

    var wrap = el('section', { id: 'omni-explore-studio', className: 'omni-studio-wrap', 'aria-label': 'Khám phá 3.0' });
    var hero = el('div', { className: 'omni-studio-hero' });
    var hCopy = el('div');
    hCopy.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.08em;' }, 'PLANE 3 · LÕI DỮ LIỆU · KHÁM PHÁ 3.0'));
    hCopy.appendChild(el('h2', null, 'Khám phá loài Đồng bằng sông Cửu Long'));
    hCopy.appendChild(el('p', null, 'Lọc đa chiều tức thì theo từ khóa, nhóm sinh thái, 13 tỉnh thành và mức bảo tồn IUCN.'));
    hero.appendChild(hCopy);
    wrap.appendChild(hero);

    var card = el('div', { className: 'omni-studio-card' });
    var fRow = el('div', { className: 'omni-pill-filter' });
    var qIn = el('input', { type: 'search', className: 'omni-pill-input', placeholder: 'Tìm tên Việt, tên Latin, họ, sinh cảnh...' });
    var grpSel = el('select', { className: 'omni-pill-input', 'aria-label': 'Lọc nhóm loài' });
    [['all', 'Tất cả nhóm (4)'], ['insect', 'Côn trùng & Thiên địch'], ['plant', 'Thực vật'], ['animal', 'Động vật'], ['disease', 'Bệnh lý']].forEach(function (o) { grpSel.appendChild(el('option', { value: o[0] }, o[1])); });
    var provSel = el('select', { className: 'omni-pill-input', 'aria-label': 'Lọc theo tỉnh' });
    provSel.appendChild(el('option', { value: 'all' }, 'Tất cả 13 tỉnh'));
    (window.WIKI_PROVINCES || []).forEach(function (pr) { provSel.appendChild(el('option', { value: pr.name }, pr.name)); });
    var iucnSel = el('select', { className: 'omni-pill-input', 'aria-label': 'Lọc IUCN' });
    [['all', 'Mọi mức IUCN'], ['THREAT', 'Sách Đỏ (VU/EN/CR)'], ['LC', 'Ít quan tâm (LC)'], ['NE', 'Chưa đánh giá (NE)']].forEach(function (o) { iucnSel.appendChild(el('option', { value: o[0] }, o[1])); });
    var resetBtn = el('button', { type: 'button', className: 'omni-btn' }, 'Đặt lại');
    fRow.appendChild(qIn);
    fRow.appendChild(grpSel);
    fRow.appendChild(provSel);
    fRow.appendChild(iucnSel);
    fRow.appendChild(resetBtn);
    card.appendChild(fRow);

    var metaRow = el('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;' });
    var cntBadge = el('span', { className: 'omni-pb-badge', id: 'omni-explore-count' }, list.length + ' / ' + list.length + ' loài');
    var showAllBtn = el('button', { type: 'button', className: 'omni-chip-btn' }, 'Hiện đủ ' + list.length + ' loài');
    metaRow.appendChild(cntBadge);
    metaRow.appendChild(showAllBtn);
    card.appendChild(metaRow);

    var grid = el('div', { className: 'omni-disc-grid', id: 'omni-explore-grid' });
    card.appendChild(grid);
    wrap.appendChild(card);

    var searchIndex = (window.WIKI_SCALE && window.WIKI_SCALE.SearchIndex && typeof window.WIKI_SCALE.SearchIndex.createIndex === 'function')
      ? window.WIKI_SCALE.SearchIndex.createIndex(list)
      : null;
    var virtualCtrl = null;
    var showAll = false;

    function isSaved(id) {
      if (!window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return false;
      var wl = window.WIKI_STORE.getState().watchlist || [];
      return wl.indexOf(id) !== -1;
    }

    function buildSpeciesCard(sp) {
      var threat = ['VU', 'EN', 'CR'].indexOf(sp.iucn) !== -1;
      var sc = el('article', { className: 'omni-sp-card' });
      var media = el('div', { className: 'omni-sp-media' });
      media.appendChild(el('img', { src: relHref(sp.image || 'assets/logo-mark.png'), alt: sp.name, loading: 'lazy' }));
      media.appendChild(el('span', { className: 'omni-sp-badge' + (threat ? ' is-threat' : '') }, sp.iucn));
      var saved = isSaved(sp.id);
      var hb = el('button', { type: 'button', className: 'omni-heart-btn' + (saved ? ' is-saved' : ''), 'aria-label': 'Theo dõi ' + sp.name, 'aria-pressed': String(saved) });
      hb.appendChild(createHeartSvg(saved));
      hb.addEventListener('click', function () {
        if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleWatchlist === 'function') {
          var res = window.WIKI_STORE.toggleWatchlist(sp.id);
          if (res && res.ok === false) {
            notify('Danh sách theo dõi đã đầy', res.error || 'Đã đạt giới hạn tối đa 50 loài trên thiết bị.', true);
            return;
          }
          var added = !!(res && res.added);
          hb.classList.toggle('is-saved', added);
          hb.setAttribute('aria-pressed', String(added));
          hb.replaceChildren(createHeartSvg(added));
          pushTelemetry('WATCH', (added ? 'Thêm theo dõi: ' : 'Bỏ theo dõi: ') + sp.name);
        }
      });
      media.appendChild(hb);
      sc.appendChild(media);
      var b = el('div', { className: 'omni-sp-body' });
      b.appendChild(el('strong', { style: 'font-family:var(--font-serif);font-size:0.96rem;' }, sp.name));
      b.appendChild(el('span', { style: 'font-style:italic;font-size:0.78rem;color:var(--muted);' }, sp.latin));
      var foot = el('div', { style: 'display:flex;gap:6px;margin-top:auto;padding-top:6px;' });
      var qv = el('button', { type: 'button', className: 'omni-chip-btn', style: 'flex:1;' }, 'Xem nhanh');
      qv.addEventListener('click', function () {
        if (window.WIKI_SHELL && typeof window.WIKI_SHELL.openSpeciesDrawer === 'function') window.WIKI_SHELL.openSpeciesDrawer(sp.id);
      });
      foot.appendChild(qv);
      foot.appendChild(el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'omni-chip-btn' }, '→'));
      b.appendChild(foot);
      sc.appendChild(b);
      return sc;
    }

    function querySpecies() {
      var rawQ = qIn.value || '';
      var baseItems;
      if (searchIndex && window.WIKI_SCALE && window.WIKI_SCALE.SearchIndex) {
        var qr = window.WIKI_SCALE.SearchIndex.query(searchIndex, {
          q: rawQ,
          filters: {
            group: grpSel.value,
            province: provSel.value,
            iucn: iucnSel.value === 'THREAT' ? 'all' : iucnSel.value
          },
          limit: list.length
        });
        baseItems = Array.isArray(qr && qr.items) ? qr.items : list;
      } else {
        var qf = fold(rawQ);
        baseItems = list.filter(function (s) {
          if (grpSel.value !== 'all' && s.group !== grpSel.value) return false;
          if (provSel.value !== 'all' && (s.provinces || []).indexOf(provSel.value) === -1) return false;
          if (iucnSel.value !== 'all' && iucnSel.value !== 'THREAT' && s.iucn !== iucnSel.value) return false;
          if (qf && fold(s.name + ' ' + s.latin + ' ' + s.family + ' ' + s.habitat).indexOf(qf) === -1) return false;
          return true;
        });
      }
      if (iucnSel.value === 'THREAT') {
        baseItems = baseItems.filter(function (s) { return ['VU', 'EN', 'CR'].indexOf(s.iucn) !== -1; });
      }
      return baseItems;
    }

    function computeOmniPageSize() {
      var w = window.innerWidth || 1280;
      if (w >= 1280) return 36;
      if (w >= 768) return 24;
      return 12;
    }

    function renderGrid() {
      var filtered = querySpecies();
      var pageSize = computeOmniPageSize();
      cntBadge.textContent = filtered.length + ' / ' + list.length + ' loài';
      showAllBtn.hidden = filtered.length <= pageSize;
      showAllBtn.textContent = showAll ? ('Thu gọn ' + pageSize + ' loài') : ('Hiện đủ ' + filtered.length + ' loài');

      var viewList = showAll ? filtered : filtered.slice(0, pageSize);
      if (virtualCtrl && typeof virtualCtrl.destroy === 'function') {
        virtualCtrl.destroy();
        virtualCtrl = null;
      }

      if (window.WIKI_SCALE && window.WIKI_SCALE.VirtualGrid && typeof window.WIKI_SCALE.VirtualGrid.mount === 'function') {
        virtualCtrl = window.WIKI_SCALE.VirtualGrid.mount(grid, {
          totalCount: viewList.length,
          batchSize: pageSize,
          getItemsRange: function (start, end) { return viewList.slice(start, end); },
          renderCard: buildSpeciesCard
        });
      } else {
        grid.replaceChildren();
        viewList.forEach(function (sp) { grid.appendChild(buildSpeciesCard(sp)); });
      }
    }

    qIn.addEventListener('input', renderGrid);
    grpSel.addEventListener('change', renderGrid);
    provSel.addEventListener('change', renderGrid);
    iucnSel.addEventListener('change', renderGrid);
    resetBtn.addEventListener('click', function () { qIn.value = ''; grpSel.value = 'all'; provSel.value = 'all'; iucnSel.value = 'all'; showAll = false; renderGrid(); });
    showAllBtn.addEventListener('click', function () { showAll = !showAll; renderGrid(); });
    renderGrid();

    var headerSec = main.querySelector('section');
    if (headerSec) headerSec.insertAdjacentElement('afterend', wrap);
    else main.insertBefore(wrap, main.firstChild);
  }

  // --- 4. Flagship Studio 2: Bảng điều khiển Tự trị 3.0 (pages/portal.html) ---
  function mountPortalStudio() {
    if (currentFileName() !== 'portal.html' || document.getElementById('omni-portal-studio')) return;
    var main = document.querySelector('main');
    if (!main || !window.WIKI_MANIFEST) return;

    var wrap = el('section', { id: 'omni-portal-studio', className: 'omni-studio-wrap', 'aria-label': 'Bảng điều khiển Tự trị 3.0' });
    var hero = el('div', { className: 'omni-studio-hero' });
    var hc = el('div');
    hc.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.08em;' }, 'PLANE 5 · ĐIỀU KHIỂN & NỀN TẢNG'));
    hc.appendChild(el('h2', null, 'Bảng điều hành'));
    hc.appendChild(el('p', null, 'Quản lý công tắc tính năng, phát hành thử và cơ chế tự bảo vệ trong một nơi.'));
    hero.appendChild(hc);
    var openD = el('button', { type: 'button', className: 'omni-btn', style: 'background:#FAF6ED;color:#0D6847;border-color:#FAF6ED;' }, 'Mở ngăn Điều khiển');
    openD.addEventListener('click', openControlDrawer);
    hero.appendChild(openD);
    wrap.appendChild(hero);

    var pCard = el('div', { className: 'omni-studio-card' });
    pCard.appendChild(el('p', { className: 'omni-panel-title' }, 'Sức khỏe 5 Plane Kiến trúc'));
    var pGrid = el('div', { className: 'omni-plane-health-grid' });
    (window.WIKI_MANIFEST.MENU_DOMAINS || []).forEach(function (d) {
      var cnt = window.WIKI_MANIFEST.Pages.filter(function (p) { return p.domain === d.id; }).length;
      var tile = el('a', { href: 'atlas.html', className: 'omni-health-tile' });
      tile.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.7rem;color:var(--primary-strong);font-weight:700;' }, 'ỔN ĐỊNH · ' + cnt + ' trang'));
      tile.appendChild(el('strong', { style: 'font-family:var(--font-serif);font-size:0.95rem;' }, d.shortLabel || d.label));
      pGrid.appendChild(tile);
    });
    pCard.appendChild(pGrid);
    wrap.appendChild(pCard);

    var rowCard = el('div', { className: 'omni-studio-card' });
    rowCard.appendChild(el('p', { className: 'omni-panel-title' }, 'Phát hành thử và cơ chế tự bảo vệ'));
    rowCard.appendChild(el('div', { id: 'omni-portal-slo', style: 'font-family:var(--font-mono);font-size:0.75rem;color:var(--primary-strong);margin-bottom:8px;' }, 'Đang đo độ ổn định…'));
    var cRow = el('div', { className: 'omni-canary-row' });
    [1, 10, 50, 100].forEach(function (pct) {
      var b = el('button', { type: 'button', className: 'omni-chip-btn', 'data-omni-canary': String(pct), 'aria-pressed': String(canaryPct === pct) }, 'Thử ' + pct + '%');
      b.addEventListener('click', function () { setCanary(pct); });
      cRow.appendChild(b);
    });
    rowCard.appendChild(cRow);
    rowCard.appendChild(el('div', { className: 'omni-cb-grid', id: 'omni-portal-cb-grid' }));
    rowCard.appendChild(el('p', { className: 'omni-panel-title' }, 'Luồng Sự kiện Event Bus'));
    rowCard.appendChild(el('div', { className: 'omni-log-list', id: 'omni-portal-log-list' }));
    wrap.appendChild(rowCard);

    // Trung tâm Giám sát & SOC Hợp nhất 360° (1 Siêu Trang P166 chứa 20 phân hệ — ẩn hoàn toàn với user thường)
    var curRole = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') ? window.WIKI_ROLES.getRole() : 'guest';
    if (window.WIKI_MANIFEST.isPageAllowed(curRole, 'P166')) {
      var opsCard = el('div', { className: 'omni-studio-card', id: 'omni-portal-ops-suite' });
      opsCard.appendChild(el('p', { className: 'omni-panel-title' }, 'Trung tâm Giám sát & SOC Hợp nhất 360° (P166 · ' + (curRole === 'director' ? '20' : '19') + ' phân hệ trên 1 trang duy nhất — Ẩn với user thường)'));
      var opsGrid = el('div', { className: 'omni-plane-health-grid' });
      var shortcuts = [
        { href: 'ops-command-analytics.html#wallboard', tag: 'TOÀN CẢNH 360°', title: 'Mở Trung tâm Hợp nhất P166' },
        { href: 'ops-command-analytics.html#wing-bi', tag: 'CÁNH 1', title: 'BI, Hành vi & FinOps' },
        { href: 'ops-command-analytics.html#wing-obs', tag: 'CÁNH 2', title: 'Observability 2.0 & Triệu Thực thể' },
        { href: 'ops-command-analytics.html#wing-ai', tag: 'CÁNH 3', title: 'SRE, AI/LLM Drift, Geo & Thiết bị' },
        { href: 'ops-command-analytics.html#wing-sec', tag: 'CÁNH 4', title: 'SecOps, WAF, SIEM & SBOM/DR' },
        { href: 'ops-command-analytics.html#full', tag: '1 TRANG CUỘN', title: 'Xem toàn bộ nối tiếp' }
      ];
      if (curRole === 'director') {
        shortcuts.push({ href: 'ops-command-analytics.html#warroom', tag: 'VIỆN TRƯỞNG', title: 'War Room & Công tắc khẩn cấp' });
      }
      shortcuts.forEach(function (sc) {
        var tile = el('a', { href: sc.href, className: 'omni-health-tile' });
        tile.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.7rem;color:#C94040;font-weight:700;' }, sc.tag));
        tile.appendChild(el('strong', { style: 'font-family:var(--font-serif);font-size:0.95rem;' }, sc.title));
        opsGrid.appendChild(tile);
      });
      opsCard.appendChild(opsGrid);
      wrap.appendChild(opsCard);
    }

    var headerSec = main.querySelector('section');
    if (headerSec) headerSec.insertAdjacentElement('afterend', wrap);
    else main.insertBefore(wrap, main.firstChild);
    syncAllOmniUI();
  }

  // --- 5. Flagship Studio 3: Phòng diễn tập AIOps & Tự chữa lành 3.0 (pages/system-status.html) ---
  function mountAiopsStudio() {
    if (currentFileName() !== 'system-status.html' || document.getElementById('omni-aiops-studio')) return;
    var main = document.querySelector('main');
    if (!main) return;

    var wrap = el('section', { id: 'omni-aiops-studio', className: 'omni-studio-wrap', 'aria-label': 'Diễn tập giám sát và tự phục hồi' });
    var hero = el('div', { className: 'omni-studio-hero' });
    var hc = el('div');
    hc.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.08em;' }, 'PLANE 4 · GIÁM SÁT & TỰ CHỮA LÀNH (AIOPS)'));
    hc.appendChild(el('h2', null, 'Phòng Diễn Tập Tự Chữa Lành & Diễn tập sự cố 3.0'));
    hc.appendChild(el('p', null, 'Kích hoạt sự cố mô phỏng để kiểm chứng khả năng phát hiện, chuyển dự phòng và tự phục hồi.'));
    hero.appendChild(hc);
    wrap.appendChild(hero);

    var card = el('div', { className: 'omni-studio-card' });
    card.appendChild(el('p', { className: 'omni-panel-title' }, '3 Kịch bản Diễn tập sự cố 1 chạm'));
    var cGrid = el('div', { className: 'omni-chaos-grid' });
    [
      { target: 'rag', title: 'Gián đoạn hỏi đáp', desc: 'Tự chuyển dự phòng sang tìm kiếm nội bộ.' },
      { target: 'data', title: 'Tăng độ trễ Primary DB', desc: 'Tự chuyển lưu lượng đọc sang Read Replica.' },
      { target: 'vision', title: 'Bản nhận diện thử gặp lỗi', desc: 'Tự động trở về phiên bản ổn định.' }
    ].forEach(function (sc) {
      var box = el('div', { className: 'omni-panel-box' });
      box.appendChild(el('strong', { style: 'font-size:0.9rem;' }, sc.title));
      box.appendChild(el('span', { style: 'font-size:0.78rem;color:var(--muted);' }, sc.desc));
      var btn = el('button', { type: 'button', className: 'omni-btn omni-btn--danger' }, 'Kích hoạt diễn tập');
      btn.addEventListener('click', function () { triggerChaos(sc.target, sc.title); });
      box.appendChild(btn);
      cGrid.appendChild(box);
    });
    card.appendChild(cGrid);
    card.appendChild(el('p', { id: 'omni-aiops-slo', style: 'font-family:var(--font-mono);font-size:0.78rem;color:var(--primary-strong);margin:4px 0 8px;' }));
    card.appendChild(el('p', { className: 'omni-panel-title' }, 'Nhật ký tự phục hồi'));
    card.appendChild(el('div', { className: 'omni-log-list', id: 'omni-aiops-log-list' }));
    wrap.appendChild(card);

    var firstSec = main.querySelector('section');
    if (firstSec) firstSec.insertAdjacentElement('afterend', wrap);
    else main.insertBefore(wrap, main.firstChild);
    syncAllOmniUI();
  }

  window.WIKI_OMNI = {
    getFlags: function () { return Object.assign({}, flags); },
    setFlag: setFlag,
    getCanary: function () { return canaryPct; },
    setCanary: setCanary,
    openControlDrawer: openControlDrawer,
    closeControlDrawer: closeControlDrawer,
    triggerChaos: triggerChaos,
    runSelfHeal: runSelfHeal,
    getTelemetryCount: function () { return telemetry.length; }
  };

  function boot() {
    if (new URLSearchParams(window.location.search || '').get('preview') === '1') return;
    mountPlaneBar();
    initSuperHubRouter();
    mountExploreStudio();
    mountPortalStudio();
    mountAiopsStudio();
    syncAllOmniUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
