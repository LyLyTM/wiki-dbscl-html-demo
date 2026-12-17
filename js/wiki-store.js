// Lõi State & Workflow liên trang thời gian thực cho Biosphere Wiki ĐBSCL (BR-02, BR-06, Sổ cái điểm, Watchlist, AuditLog)
// Lưu bền vững trong localStorage ('wiki_dbscl_store_v3') và phát CustomEvent('wiki:storechange') + 'wiki:rolechange'.
(function () {
  'use strict';

  var STORE_KEY = 'wiki_dbscl_store_v3';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function nowVnTime() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function getCurrentRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    try {
      return localStorage.getItem('wiki_role_v1') || 'guest';
    } catch (_) {
      return 'guest';
    }
  }

  function getCurrentUser(roleOverride) {
    var rid = roleOverride || getCurrentRole();
    if (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.getUserProfile === 'function') {
      return window.WIKI_MANIFEST.getUserProfile(rid);
    }
    return {
      userId: 'U-GUEST-00',
      fullName: 'Khách tham quan ĐBSCL',
      roleId: rid
    };
  }

  function computeTier(points) {
    var p = Number(points) || 0;
    if (p >= 500) return { id: 'ambassador', name: 'Đại sứ Mekong', min: 500, next: null };
    if (p >= 250) return { id: 'specialist', name: 'Chuyên gia loài', min: 250, next: 500 };
    if (p >= 100) return { id: 'collector', name: 'Nhà sưu tầm mẫu', min: 100, next: 250 };
    if (p >= 25) return { id: 'observer', name: 'Nhà quan sát', min: 25, next: 100 };
    return { id: 'explorer', name: 'Người khám phá', min: 0, next: 25 };
  }

  function computeBadges(points) {
    var p = Number(points) || 0;
    var out = [];
    if (p >= 10) out.push({ id: 'first-contrib', name: 'Đóng góp đầu tiên', threshold: 10 });
    if (p >= 50) out.push({ id: 'persistent', name: 'Người bền bỉ', threshold: 50 });
    if (p >= 150) out.push({ id: 'citizen-scientist', name: 'Nhà khoa học cộng đồng', threshold: 150 });
    return out;
  }

  function buildInitialState() {
    var baseObs = Array.isArray(window.WIKI_OBSERVATIONS) ? clone(window.WIKI_OBSERVATIONS) : [];
    // Chuẩn hóa trạng thái & người nộp để kiểm chứng BR-02 / BR-06
    var obsList = baseObs.map(function (o, idx) {
      var st = o.status || 'DaDuyet';
      if (st === 'ĐãDuyệt') st = 'DaDuyet';
      if (st === 'ChờDuyệt') st = 'ChoDuyet1';
      return Object.assign({}, o, {
        status: st,
        submittedBy: o.submittedBy || (idx % 2 === 0 ? 'U-MEM-104' : 'U-EXP-021'),
        submittedByName: o.submittedByName || o.observer || 'Nguyễn Minh Khoa',
        reviewer1: st === 'DaDuyet' || st === 'ChoDuyet2' ? (o.reviewer1 || 'TS. Lê Thị Thảo Nguyên') : null,
        reviewer1Id: st === 'DaDuyet' || st === 'ChoDuyet2' ? (o.reviewer1Id || 'U-EXP-021') : null,
        reviewer2: st === 'DaDuyet' ? (o.reviewer2 || 'PGS.TS. Võ Hoàng Trí') : null,
        reviewer2Id: st === 'DaDuyet' ? (o.reviewer2Id || 'U-DIR-001') : null
      });
    });

    // Đảm bảo luôn có ít nhất 1 ca ChoDuyet1 do U-MEM-104 và 1 ca ChoDuyet1 do U-EXP-021 để test BR-06 trực tiếp
    if (!obsList.some(function (o) { return o.status === 'ChoDuyet1' && o.submittedBy === 'U-EXP-021'; })) {
      obsList.unshift({
        id: 'OBS-2026-091',
        code: 'SD2-CT-0491',
        speciesId: 'chuon-chuon-kim',
        speciesName: 'Chuồn chuồn kim',
        latin: 'Ischnura senegalensis',
        iucn: 'LC',
        province: 'Cần Thơ',
        district: 'Ninh Kiều',
        commune: 'An Khánh',
        lat: 10.0302,
        lng: 105.7689,
        uncertaintyM: 12,
        elevationM: 1.4,
        sensitiveBlurred: false,
        season: 'Chuyển mùa',
        lifeStage: 'TrưởngThành',
        sex: 'Đực',
        basisOfRecord: 'HumanObservation',
        individualCount: 5,
        observer: 'TS. Lê Thị Thảo Nguyên',
        submittedBy: 'U-EXP-021',
        submittedByName: 'TS. Lê Thị Thảo Nguyên',
        observedAt: '2026-12-15',
        license: 'CC BY 4.0',
        status: 'ChoDuyet1',
        habitat: 'Mương vườn sinh thái',
        notes: 'Mẫu kiểm chứng BR-06: Chuyên gia U-EXP-021 không thể tự duyệt hồ sơ của chính mình.',
        reviewer1: null,
        reviewer1Id: null,
        reviewer2: null,
        reviewer2Id: null
      });
    }
    if (!obsList.some(function (o) { return o.status === 'ChoDuyet2'; })) {
      obsList.unshift({
        id: 'OBS-2026-092',
        code: 'SD2-CM-0492',
        speciesId: 'sen-hong',
        speciesName: 'Sen hồng',
        latin: 'Nelumbo nucifera',
        iucn: 'LC',
        province: 'Đồng Tháp',
        district: 'Tháp Mười',
        commune: 'Mỹ An',
        lat: 10.5122,
        lng: 105.8315,
        uncertaintyM: 15,
        elevationM: 1.2,
        sensitiveBlurred: false,
        season: 'Mùa nước nổi',
        lifeStage: 'TrưởngThành',
        sex: 'Không rõ',
        basisOfRecord: 'HumanObservation',
        individualCount: 30,
        observer: 'Nguyễn Minh Khoa',
        submittedBy: 'U-MEM-104',
        submittedByName: 'Nguyễn Minh Khoa',
        observedAt: '2026-12-16',
        license: 'CC BY 4.0',
        status: 'ChoDuyet2',
        habitat: 'Đầm sen Đồng Tháp Mười',
        notes: 'Đã qua thẩm định vòng 1; chờ xác nhận độc lập vòng 2 (BR-06).',
        reviewer1: 'TS. Lê Thị Thảo Nguyên',
        reviewer1Id: 'U-EXP-021',
        reviewer2: null,
        reviewer2Id: null
      });
    }

    var defCollections = window.WIKI_COLLECTIONS_DEFAULTS || {};
    var defWatchlist = Array.isArray(defCollections.defaultWatchlistIds) ? defCollections.defaultWatchlistIds.slice() : ['ray-nau', 'nhen-soi', 'sen-hong'];
    var defSearches = Array.isArray(defCollections.defaultSavedSearches) ? clone(defCollections.defaultSavedSearches) : [];
    var defNotes = (window.WIKI_NOTEBOOK_SAMPLES && Array.isArray(window.WIKI_NOTEBOOK_SAMPLES.items)) ? clone(window.WIKI_NOTEBOOK_SAMPLES.items) : [];
    var defLedger = (window.WIKI_ACHIEVEMENTS && Array.isArray(window.WIKI_ACHIEVEMENTS.ledgerSample)) ? clone(window.WIKI_ACHIEVEMENTS.ledgerSample) : [];
    var initPoints = defLedger.reduce(function (acc, item) { return acc + (Number(item.points) || 0); }, 0);
    if (initPoints < 130) initPoints = 130;

    var jetsonKeys = (window.WIKI_JETSON && Array.isArray(window.WIKI_JETSON.apiKeys)) ? clone(window.WIKI_JETSON.apiKeys) : [];
    var sec = window.WIKI_SECURITY_ADMIN || {};

    return {
      version: 3,
      updatedAt: nowIso(),
      observations: obsList,
      watchlist: defWatchlist,
      collections: {
        savedSearches: defSearches,
        customItems: defWatchlist.slice()
      },
      fieldNotes: defNotes,
      achievements: {
        points: initPoints,
        tier: computeTier(initPoints),
        badges: computeBadges(initPoints),
        approvedTaxaCount: 12,
        publicProfile: true,
        pointLedger: defLedger
      },
      notifications: [
        { id: 'NTF-01', title: 'Quan sát SD2-AG-0412 đã được xuất bản', msg: 'Bản ghi Rầy nâu tại Thoại Sơn đã qua duyệt 4 mắt (BR-02).', type: 'success', read: false, at: '2026-12-18 01:40' },
        { id: 'NTF-02', title: 'Cảnh báo hàng đợi duyệt 4 mắt', msg: 'Có 2 quan sát đang chờ thẩm định độc lập tại An Giang & Đồng Tháp.', type: 'info', read: false, at: '2026-12-18 02:15' }
      ],
      auditLog: [
        { id: 'AUD-101', time: '18/12/2026 01:30:12', actor: 'TS. Lê Thị Thảo Nguyên', actorId: 'U-EXP-021', role: 'expert', action: 'REVIEW_STAGE_1', target: 'SD2-CM-0492 (Sen hồng) → ChoDuyet2', severity: 'info', hash: 'sha256:9c4e…12a8' },
        { id: 'AUD-102', time: '18/12/2026 01:55:04', actor: 'PGS.TS. Võ Hoàng Trí', actorId: 'U-DIR-001', role: 'director', action: 'APPROVE_4EYES', target: 'SD2-AG-0412 (Rầy nâu) → DaDuyet', severity: 'info', hash: 'sha256:4a7b…f091' }
      ],
      apiKeys: jetsonKeys,
      sessions: Array.isArray(sec.sessions) ? clone(sec.sessions) : [],
      banList: Array.isArray(sec.moderationBans) ? clone(sec.moderationBans) : [],
      quizStats: { played: 4, correct: 3, streak: 2, bestStreak: 3, byGroup: {} },
      expeditions: [
        { id: 'EXP-01', title: 'Khảo sát Đầm sen & Lúa mùa nổi Tràm Chim', province: 'Đồng Tháp', date: '2026-12-28', leader: 'PGS.TS. Võ Hoàng Trí', slotsTotal: 15, slotsLeft: 4, joined: false, route: 'Tam Nông → Tràm Chim → Phú Đức' },
        { id: 'EXP-02', title: 'Bẫy đèn côn trùng & Thiên địch Tứ giác Long Xuyên', province: 'An Giang', date: '2027-01-05', leader: 'TS. Lê Thị Thảo Nguyên', slotsTotal: 12, slotsLeft: 5, joined: true, route: 'Thoại Sơn → Núi Sập → Trà Sư' },
        { id: 'EXP-03', title: 'Đo độ mặn & Đa dạng rừng ngập mặn Đất Mũi', province: 'Cà Mau', date: '2027-01-12', leader: 'Nguyễn Minh Khoa', slotsTotal: 18, slotsLeft: 7, joined: false, route: 'Năm Căn → Đất Mũi → Khai Long' }
      ],
      discussions: [
        {
          id: 'DSC-01',
          speciesId: 'ray-nau',
          title: 'Phân biệt nhanh Nilaparvata lugens và Sogatella furcifera ngoài ruộng lúa',
          author: 'TS. Lê Thị Thảo Nguyên',
          createdAt: '2026-12-14',
          votes: 14,
          votedByMe: false,
          doiRef: '10.1016/j.aspen.2011.09.004',
          summary: 'Quan sát đốm nâu đen tại khớp nối mép sau cánh trước kết hợp cựa chày sau dẹt để tránh nhầm với rầy lưng trắng.',
          replies: [
            { author: 'KS. Lê Hoàng Nam', text: 'Mẫu bẫy đèn ở Tháp Mười tuần qua xác nhận tỷ lệ rầy nâu cánh dài chiếm 68%.', at: '2026-12-15 09:20', doiRef: '' }
          ]
        },
        {
          id: 'DSC-02',
          speciesId: 'dao-on',
          title: 'Cập nhật danh pháp đồng nghĩa Pyricularia oryzae vs Magnaporthe oryzae (C17)',
          author: 'ThS. Trần Quốc Bảo',
          createdAt: '2026-12-16',
          votes: 9,
          votedByMe: false,
          doiRef: '10.5281/zenodo.1048291',
          summary: 'Đề xuất giữ tên chấp nhận Pyricularia oryzae Cavara, 1892 theo khuyến cáo đồng thuận nấm học và lưu Magnaporthe oryzae vào TaxonSynonym.',
          replies: []
        }
      ]
    };
  }

  var state = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.version === 3) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback sang seed mặc định nếu storage lỗi
    }
    var fresh = buildInitialState();
    saveState(fresh, true);
    return fresh;
  }

  function saveState(nextState, silent) {
    state = nextState || state;
    state.updatedAt = nowIso();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    if (!silent) {
      emitStoreChange('update');
    }
    return state;
  }

  function emitStoreChange(reason, extra) {
    var detail = Object.assign({ reason: reason || 'update', state: clone(state) }, extra || {});
    try {
      window.dispatchEvent(new CustomEvent('wiki:storechange', { detail: detail }));
      document.dispatchEvent(new CustomEvent('wiki:storechange', { detail: detail }));
    } catch (_) {
      // Bỏ qua nếu môi trường cũ
    }
  }

  function emitRoleCompat(detail) {
    try {
      window.dispatchEvent(new CustomEvent('wiki:rolechange', { detail: detail || { role: getCurrentRole() } }));
      document.dispatchEvent(new CustomEvent('wiki:rolechange', { detail: detail || { role: getCurrentRole() } }));
    } catch (_) {
      // Bỏ qua
    }
  }

  window.addEventListener('wiki:role-change', function (e) {
    emitRoleCompat(e && e.detail);
  });

  state = loadState();

  function addAudit(entry) {
    var user = getCurrentUser();
    var randHex = Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0');
    var row = {
      id: 'AUD-' + Date.now().toString().slice(-5),
      time: nowVnTime(),
      actor: (entry && entry.actor) || user.fullName,
      actorId: (entry && entry.actorId) || user.userId,
      role: (entry && entry.role) || getCurrentRole(),
      action: (entry && entry.action) || 'SYSTEM_EVENT',
      target: (entry && entry.target) || '',
      severity: (entry && entry.severity) || 'info',
      hash: 'sha256:' + randHex + '…b8e2'
    };
    state.auditLog.unshift(row);
    if (state.auditLog.length > 60) state.auditLog = state.auditLog.slice(0, 60);
    saveState(state);
    return clone(row);
  }

  function pushNotification(notif) {
    var row = {
      id: 'NTF-' + Date.now().toString().slice(-5),
      title: (notif && notif.title) || 'Thông báo hệ thống',
      msg: (notif && notif.msg) || '',
      type: (notif && notif.type) || 'info',
      read: false,
      at: nowVnTime()
    };
    state.notifications.unshift(row);
    if (state.notifications.length > 30) state.notifications = state.notifications.slice(0, 30);
    saveState(state);
    return clone(row);
  }

  function getVisibleObservations(roleOverride) {
    var role = roleOverride || getCurrentRole();
    var list = state.observations || [];
    if (role === 'guest') {
      return clone(list.filter(function (o) {
        return o.status === 'DaDuyet' || o.status === 'ĐãDuyệt';
      }));
    }
    return clone(list);
  }

  function maskCoordinates(obs, roleOverride) {
    if (!obs) return null;
    var role = roleOverride || getCurrentRole();
    var isSensitive = obs.sensitiveBlurred || obs.iucn === 'VU' || obs.iucn === 'EN' || obs.iucn === 'CR';
    var canSeeExact = role === 'expert' || role === 'admin' || role === 'director';
    if (isSensitive && !canSeeExact) {
      var gridLat = Math.round((Number(obs.lat) || 10.0) * 20) / 20;
      var gridLng = Math.round((Number(obs.lng) || 105.5) * 20) / 20;
      return {
        blurred: true,
        lat: gridLat,
        lng: gridLng,
        uncertaintyM: Math.max(5000, Number(obs.uncertaintyM) || 5000),
        label: gridLat.toFixed(2) + '° N, ' + gridLng.toFixed(2) + '° E (Lưới bảo vệ 5×5 km · IUCN ' + (obs.iucn || 'VU') + ')'
      };
    }
    return {
      blurred: false,
      lat: Number(obs.lat) || 0,
      lng: Number(obs.lng) || 0,
      uncertaintyM: Number(obs.uncertaintyM) || 15,
      label: (Number(obs.lat) || 0).toFixed(4) + '° N, ' + (Number(obs.lng) || 0).toFixed(4) + '° E'
    };
  }

  function submitObservation(payload) {
    var role = getCurrentRole();
    if (role === 'guest') {
      return { ok: false, code: 'BR-02', error: 'Khách công khai không thể gửi quan sát; hãy chuyển sang Thành viên trở lên.' };
    }
    var user = getCurrentUser(role);
    var sp = (window.WIKI_SPECIES || []).find(function (s) { return s.id === payload.speciesId; }) || (window.WIKI_SPECIES || [])[0] || {};
    var id = 'OBS-' + Date.now().toString().slice(-6);
    var isSensitive = sp.iucn === 'VU' || sp.iucn === 'EN' || sp.iucn === 'CR' || !!payload.sensitiveBlurred;
    var status = payload.asDraft ? 'Nhap' : 'ChoDuyet1';
    var rec = {
      id: id,
      code: 'SD2-' + String(Date.now()).slice(-4),
      speciesId: payload.speciesId || sp.id || 'ray-nau',
      speciesName: payload.speciesName || sp.name || 'Rầy nâu',
      latin: payload.latin || sp.latin || 'Nilaparvata lugens',
      iucn: payload.iucn || sp.iucn || 'LC',
      province: payload.province || 'Cần Thơ',
      district: payload.district || 'Ninh Kiều',
      commune: payload.commune || 'Xuân Khánh',
      lat: Number(payload.lat) || 10.0452,
      lng: Number(payload.lng) || 105.7469,
      uncertaintyM: isSensitive ? 5000 : (Number(payload.uncertaintyM) || 15),
      elevationM: Number(payload.elevationM) || 1.5,
      sensitiveBlurred: isSensitive,
      season: payload.season || 'Mùa mưa',
      lifeStage: payload.lifeStage || 'TrưởngThành',
      sex: payload.sex || 'Không rõ',
      basisOfRecord: payload.basisOfRecord || 'HumanObservation',
      individualCount: Math.max(1, Number(payload.individualCount) || 1),
      observer: user.fullName,
      submittedBy: user.userId,
      submittedByName: user.fullName,
      observedAt: payload.observedAt || nowIso().slice(0, 10),
      license: payload.license || 'CC BY 4.0',
      status: status,
      habitat: payload.habitat || sp.habitat || 'Ruộng lúa',
      notes: String(payload.notes || '').slice(0, 500),
      reviewer1: null,
      reviewer1Id: null,
      reviewer2: null,
      reviewer2Id: null
    };
    state.observations.unshift(rec);
    saveState(state, true);
    addAudit({
      action: status === 'Nhap' ? 'CREATE_OBS_DRAFT' : 'SUBMIT_OBS_4EYES',
      target: rec.code + ' (' + rec.speciesName + ' · ' + rec.province + ')'
    });
    pushNotification({
      title: status === 'Nhap' ? 'Đã lưu nháp quan sát ' + rec.code : 'Đã gửi duyệt 4 mắt: ' + rec.code,
      msg: rec.speciesName + ' tại ' + rec.province + ' (' + status + ').',
      type: 'info'
    });
    emitStoreChange('submitObservation', { observation: rec });
    return { ok: true, observation: clone(rec) };
  }

  function reviewObservation(obsId, decision) {
    var role = getCurrentRole();
    var user = getCurrentUser(role);
    var canReview = role === 'expert' || role === 'admin' || role === 'director';
    if (!canReview) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia, Quản trị viên hoặc Viện trưởng mới có quyền kiểm duyệt 4 mắt.' };
    }
    var idx = state.observations.findIndex(function (o) { return o.id === obsId || o.code === obsId; });
    if (idx === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi quan sát.' };
    }
    var obs = state.observations[idx];
    // BR-06: Cấm tự duyệt bài mình tạo hoặc vòng 1 trùng vòng 2
    if (obs.submittedBy === user.userId) {
      addAudit({
        action: 'BR06_SELF_APPROVAL_BLOCKED',
        target: obs.code + ' (' + user.fullName + ')',
        severity: 'warn'
      });
      return { ok: false, code: 'BR-06', error: 'Chặn bởi BR-06 (4 mắt): Không được tự duyệt bản ghi do chính bạn (' + user.fullName + ') tạo!' };
    }

    var approve = !(decision && decision.approve === false);
    var note = (decision && decision.note) ? String(decision.note).trim() : '';

    if (!approve) {
      obs.status = 'TuChoi';
      obs.reviewNote = note || 'Chưa đạt yêu cầu kiểm chứng tọa độ/hình thái.';
      saveState(state, true);
      addAudit({ action: 'REJECT_OBS', target: obs.code + ' — ' + obs.reviewNote, severity: 'warn' });
      pushNotification({ title: 'Đã trả lại quan sát ' + obs.code, msg: obs.reviewNote, type: 'error' });
      emitStoreChange('reviewObservation', { observation: obs });
      return { ok: true, observation: clone(obs) };
    }

    if (obs.status === 'Nhap' || obs.status === 'ChoDuyet1') {
      obs.status = 'ChoDuyet2';
      obs.reviewer1 = user.fullName;
      obs.reviewer1Id = user.userId;
      saveState(state, true);
      addAudit({ action: 'REVIEW_STAGE_1', target: obs.code + ' (' + obs.speciesName + ') → ChoDuyet2' });
      pushNotification({ title: 'Hoàn tất duyệt bước 1: ' + obs.code, msg: 'Chuyển sang hàng đợi xác nhận vòng 2.', type: 'info' });
    } else if (obs.status === 'ChoDuyet2') {
      if (obs.reviewer1Id === user.userId && role !== 'director') {
        return { ok: false, code: 'BR-06', error: 'Chặn bởi BR-06: Người duyệt vòng 2 phải khác người duyệt vòng 1 (' + obs.reviewer1 + ').' };
      }
      obs.status = 'DaDuyet';
      obs.reviewer2 = user.fullName;
      obs.reviewer2Id = user.userId;
      // Cộng +10 điểm idempotent vào PointLedger
      var eventKey = 'obs:approved:' + obs.id;
      var existsLedger = state.achievements.pointLedger.some(function (l) { return l.eventKey === eventKey; });
      if (!existsLedger) {
        state.achievements.points += 10;
        state.achievements.approvedTaxaCount += 1;
        state.achievements.tier = computeTier(state.achievements.points);
        state.achievements.badges = computeBadges(state.achievements.points);
        state.achievements.pointLedger.unshift({
          eventKey: eventKey,
          source: 'Quan sát ' + obs.code + ' · ' + obs.speciesName,
          rank: 'Loài',
          points: 10,
          at: nowIso().slice(0, 10)
        });
      }
      saveState(state, true);
      addAudit({ action: 'APPROVE_4EYES', target: obs.code + ' (' + obs.speciesName + ') → DaDuyet (+10đ)' });
      pushNotification({ title: 'Xuất bản công khai (BR-02): ' + obs.code, msg: obs.speciesName + ' đã duyệt 4 mắt và cộng +10đ vào sổ cái.', type: 'success' });
    }
    emitStoreChange('reviewObservation', { observation: obs });
    return { ok: true, observation: clone(obs) };
  }

  function toggleWatchlist(speciesId) {
    var sid = String(speciesId || '').trim();
    if (!sid) return { ok: false, error: 'Thiếu mã loài.' };
    var idx = state.watchlist.indexOf(sid);
    var added = false;
    if (idx === -1) {
      if (state.watchlist.length >= 50) {
        return { ok: false, error: 'Watchlist đã đạt giới hạn tối đa 50 loài trên thiết bị.' };
      }
      state.watchlist.push(sid);
      added = true;
    } else {
      state.watchlist.splice(idx, 1);
    }
    if (state.collections && Array.isArray(state.collections.customItems)) {
      state.collections.customItems = state.watchlist.slice();
    }
    saveState(state);
    return { ok: true, added: added, watchlist: state.watchlist.slice() };
  }

  function addToCollection(item) {
    if (!item) return { ok: false };
    if (item.type === 'search') {
      if (state.collections.savedSearches.length >= 20) {
        return { ok: false, error: 'Đã đạt giới hạn tối đa 20 tìm kiếm đã lưu.' };
      }
      state.collections.savedSearches.unshift(Object.assign({ id: 'SS-' + Date.now().toString().slice(-4), createdAt: nowIso().slice(0, 10) }, item));
      saveState(state);
      return { ok: true, savedSearches: clone(state.collections.savedSearches) };
    }
    if (item.speciesId && state.watchlist.indexOf(item.speciesId) === -1) {
      return toggleWatchlist(item.speciesId);
    }
    return { ok: true, watchlist: state.watchlist.slice() };
  }

  function addFieldNote(noteObj) {
    var role = getCurrentRole();
    if (role === 'guest') {
      return { ok: false, error: 'Vui lòng chuyển sang vai trò Thành viên trở lên để lưu sổ tay.' };
    }
    var rec = {
      id: 'NB-' + Date.now().toString().slice(-5),
      speciesId: noteObj.speciesId || '',
      title: String(noteObj.title || 'Ghi chú thực địa').slice(0, 100),
      province: noteObj.province || 'Cần Thơ',
      note: String(noteObj.note || '').slice(0, 800),
      isBookmark: !!noteObj.isBookmark,
      createdAt: nowIso()
    };
    state.fieldNotes.unshift(rec);
    saveState(state);
    return { ok: true, note: clone(rec) };
  }

  function recordQuizResult(res) {
    var ok = !!(res && res.correct);
    state.quizStats.played += 1;
    if (ok) {
      state.quizStats.correct += 1;
      state.quizStats.streak += 1;
      if (state.quizStats.streak > state.quizStats.bestStreak) {
        state.quizStats.bestStreak = state.quizStats.streak;
      }
    } else {
      state.quizStats.streak = 0;
    }
    if (res && res.group) {
      var g = state.quizStats.byGroup[res.group] || { played: 0, correct: 0 };
      g.played += 1;
      if (ok) g.correct += 1;
      state.quizStats.byGroup[res.group] = g;
    }
    saveState(state);
    return clone(state.quizStats);
  }

  function rotateApiKey(idOrNew, action) {
    var role = getCurrentRole();
    if (role !== 'admin' && role !== 'director') {
      return { ok: false, error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được quản trị Jetson API Key.' };
    }
    var randSuffix = Math.random().toString(36).slice(2, 6) + Math.random().toString(36).slice(2, 6);
    var fullKey = 'kb_live_' + randSuffix + '9f2c4a7b1e5d8f0a3c6b9d2e';
    if (action === 'create') {
      var item = {
        id: 'KEY-' + Date.now().toString().slice(-4),
        deviceName: (idOrNew && idOrNew.deviceName) || 'Jetson Orin Nano · Trạm mới',
        prefix: fullKey.slice(0, 12) + '••••' + fullKey.slice(-4),
        scope: 'metadata:read',
        rateLimit: 60,
        status: 'active',
        expiresAt: '2027-12-31',
        lastUsed: 'Vừa tạo'
      };
      state.apiKeys.unshift(item);
      saveState(state, true);
      addAudit({ action: 'CREATE_JETSON_KEY', target: item.id + ' (' + item.deviceName + ')' });
      emitStoreChange('rotateApiKey', { item: item });
      return { ok: true, keyItem: clone(item), plaintextOnce: fullKey };
    }
    var target = state.apiKeys.find(function (k) { return k.id === idOrNew; });
    if (!target) return { ok: false, error: 'Không tìm thấy API key.' };
    if (action === 'revoke') {
      target.status = 'revoked';
      saveState(state, true);
      addAudit({ action: 'REVOKE_JETSON_KEY', target: target.id + ' (' + target.prefix + ')', severity: 'warn' });
      emitStoreChange('rotateApiKey', { item: target });
      return { ok: true, keyItem: clone(target) };
    }
    target.prefix = fullKey.slice(0, 12) + '••••' + fullKey.slice(-4);
    target.status = 'active';
    target.lastUsed = 'Vừa xoay vòng';
    saveState(state, true);
    addAudit({ action: 'ROTATE_JETSON_KEY', target: target.id + ' → ' + target.prefix });
    emitStoreChange('rotateApiKey', { item: target });
    return { ok: true, keyItem: clone(target), plaintextOnce: fullKey };
  }

  function revokeSession(sessionId) {
    var role = getCurrentRole();
    if (role === 'guest') return { ok: false, error: 'Cần đăng nhập để thu hồi phiên.' };
    if (sessionId === 'others') {
      state.sessions = state.sessions.filter(function (s) { return s.current; });
      saveState(state, true);
      addAudit({ action: 'REVOKE_OTHER_SESSIONS', target: 'Đăng xuất mọi thiết bị khác' });
      emitStoreChange('revokeSession');
      return { ok: true, sessions: clone(state.sessions) };
    }
    state.sessions = state.sessions.filter(function (s) { return s.id !== sessionId; });
    saveState(state, true);
    addAudit({ action: 'REVOKE_SESSION', target: sessionId });
    emitStoreChange('revokeSession');
    return { ok: true, sessions: clone(state.sessions) };
  }

  function toggleBan(banKey, payload) {
    var role = getCurrentRole();
    if (role !== 'admin' && role !== 'director' && role !== 'expert') {
      return { ok: false, error: 'Không đủ quyền điều tiết lệnh chặn.' };
    }
    var found = state.banList.find(function (b) { return b.banKey === banKey; });
    if (found) {
      found.status = found.status === 'active' ? 'lifted' : 'active';
      saveState(state, true);
      addAudit({ action: found.status === 'lifted' ? 'UNBAN_TARGET' : 'REBAN_TARGET', target: banKey, severity: 'warn' });
      emitStoreChange('toggleBan', { ban: found });
      return { ok: true, ban: clone(found) };
    }
    if (payload && payload.target) {
      var nb = {
        banKey: banKey || ('ip:' + payload.target),
        type: payload.type || 'IP',
        target: payload.target,
        reason: payload.reason || 'Vượt ngưỡng rate-limit / thao tác bất thường',
        hits: Number(payload.hits) || 61,
        expiresAt: '2026-12-20 00:00',
        status: 'active'
      };
      state.banList.unshift(nb);
      saveState(state, true);
      addAudit({ action: 'CREATE_BAN', target: nb.banKey, severity: 'warn' });
      emitStoreChange('toggleBan', { ban: nb });
      return { ok: true, ban: clone(nb) };
    }
    return { ok: false, error: 'Không tìm thấy đối tượng ban.' };
  }

  function toggleDiscussionVote(discId) {
    var item = state.discussions.find(function (d) { return d.id === discId; });
    if (!item) return { ok: false };
    item.votedByMe = !item.votedByMe;
    item.votes += item.votedByMe ? 1 : -1;
    saveState(state);
    return { ok: true, discussion: clone(item) };
  }

  function addDiscussionReply(discId, text, doiRef) {
    var item = state.discussions.find(function (d) { return d.id === discId; });
    if (!item || !String(text || '').trim()) return { ok: false };
    var user = getCurrentUser();
    item.replies.push({
      author: user.fullName,
      text: String(text).trim().slice(0, 600),
      at: nowVnTime(),
      doiRef: String(doiRef || '').trim()
    });
    saveState(state);
    return { ok: true, discussion: clone(item) };
  }

  function toggleExpeditionJoin(expId) {
    var item = state.expeditions.find(function (e) { return e.id === expId; });
    if (!item) return { ok: false };
    item.joined = !item.joined;
    item.slotsLeft = Math.max(0, item.slotsLeft + (item.joined ? -1 : 1));
    saveState(state);
    return { ok: true, expedition: clone(item) };
  }

  function setAchievementsPublic(val) {
    state.achievements.publicProfile = !!val;
    saveState(state);
    return state.achievements.publicProfile;
  }

  function markNotificationRead(id) {
    state.notifications.forEach(function (n) {
      if (!id || n.id === id) n.read = true;
    });
    saveState(state);
    return clone(state.notifications);
  }

  function resetDemoData() {
    var fresh = buildInitialState();
    saveState(fresh, true);
    emitStoreChange('reset');
    return clone(fresh);
  }

  window.WIKI_STORE = {
    STORAGE_KEY: STORE_KEY,
    getState: function () { return clone(state); },
    getVisibleObservations: getVisibleObservations,
    maskCoordinates: maskCoordinates,
    submitObservation: submitObservation,
    reviewObservation: reviewObservation,
    toggleWatchlist: toggleWatchlist,
    addToCollection: addToCollection,
    addFieldNote: addFieldNote,
    recordQuizResult: recordQuizResult,
    addAudit: addAudit,
    pushNotification: pushNotification,
    markNotificationRead: markNotificationRead,
    rotateApiKey: rotateApiKey,
    revokeSession: revokeSession,
    toggleBan: toggleBan,
    toggleDiscussionVote: toggleDiscussionVote,
    addDiscussionReply: addDiscussionReply,
    toggleExpeditionJoin: toggleExpeditionJoin,
    setAchievementsPublic: setAchievementsPublic,
    resetDemoData: resetDemoData,
    subscribe: function (fn) {
      if (typeof fn !== 'function') return function () {};
      var handler = function (e) { fn(e.detail); };
      window.addEventListener('wiki:storechange', handler);
      return function () { window.removeEventListener('wiki:storechange', handler); };
    }
  };
})();
