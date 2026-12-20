// Lõi State & Workflow liên trang thời gian thực cho Biosphere Wiki ĐBSCL (BR-02, BR-06, RBAC/ABAC 41 vai trò, Hash-Chain AuditLog)
// Lưu bền vững trong localStorage ('wiki_dbscl_store_v3'), đồng bộ đa tab qua storage event và phát CustomEvent('wiki:storechange').
// Xuất đồng thời window.WIKI_DOM (DOM API an toàn Zero-XSS) và window.WIKI_STORE.
(function (root) {
  'use strict';

  var STORE_KEY = 'wiki_dbscl_store_v3';
  var LEGACY_KEYS = {
    SAVED_SEARCHES: 'kb_saved_searches_v1',
    SAVED_SPECIES: 'kb_saved_species_v1',
    WATCHLIST: 'kb_watchlist_v1',
    FIELD_NOTEBOOK: 'kb_field_notebook_v1'
  };

  var MAX_IDEMPOTENCY_KEYS = 100;
  var MAX_AUDIT_LOG = 200;
  var GRID_STEP_DEG = 0.045;
  var DEFAULT_DBSCL_LAT = 10.00;
  var DEFAULT_DBSCL_LNG = 105.50;

  var CORE_PERSONA_IDS = {
    guest: true,
    member: true,
    entomologist: true,
    admin: true,
    director: true
  };

  // =========================================================================
  // 0. WIKI_DOM — Tiện ích tạo DOM an toàn (Zero XSS, chỉ dùng DOM API chuẩn)
  // =========================================================================
  function foldText(str) {
    var s = String(str === undefined || str === null ? '' : str);
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return s.replace(/[đĐ]/g, 'd').toLowerCase().trim();
  }

  function safeUrl(url) {
    var raw = String(url === undefined || url === null ? '' : url).trim();
    if (!raw) return '';
    // Loại bỏ ký tự điều khiển và khoảng trắng ẩn gây bypass giao thức
    var cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, '');
    var lower = cleaned.toLowerCase();
    if (lower.indexOf('javascript:') === 0 || lower.indexOf('data:') === 0 || lower.indexOf('vbscript:') === 0) {
      return '';
    }
    if (lower.indexOf('https://') === 0 || lower.indexOf('http://') === 0) {
      var afterProto = cleaned.slice(cleaned.indexOf('://') + 3);
      var slashIdx = afterProto.search(/[/?#]/);
      var authority = slashIdx === -1 ? afterProto : afterProto.slice(0, slashIdx);
      // Chặn URL dạng https://trusted.vn@evil.com
      if (authority.indexOf('@') !== -1) return '';
      return cleaned;
    }
    if (lower.indexOf('blob:') === 0) {
      return cleaned;
    }
    if (cleaned.charAt(0) === '/' || cleaned.charAt(0) === '.' || cleaned.charAt(0) === '?' || cleaned.charAt(0) === '#') {
      return cleaned;
    }
    // Đường dẫn tương đối nội bộ (vd: pages/species.html?id=ray-nau)
    var firstSep = cleaned.search(/[/?#]/);
    var prefix = firstSep === -1 ? cleaned : cleaned.slice(0, firstSep);
    if (prefix.indexOf(':') !== -1) {
      return '';
    }
    return cleaned;
  }

  function clearNode(node) {
    if (!node) return node;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
    return node;
  }

  function appendChildren(parent, children) {
    if (children === undefined || children === null || children === false) return;
    if (Array.isArray(children)) {
      for (var i = 0; i < children.length; i++) {
        appendChildren(parent, children[i]);
      }
      return;
    }
    if (typeof children === 'string' || typeof children === 'number') {
      parent.appendChild(document.createTextNode(String(children)));
      return;
    }
    if ((typeof Node !== 'undefined' && children instanceof Node) ||
        (children && typeof children === 'object' && (typeof children.nodeType === 'number' || typeof children.appendChild === 'function'))) {
      parent.appendChild(children);
    }
  }

  function domEl(tag, props, children) {
    var node = document.createElement(tag);
    if (props && typeof props === 'object') {
      var keys = Object.keys(props);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = props[k];
        if (k.toLowerCase().indexOf('html') !== -1) continue;
        if (v === undefined || v === null || v === false) continue;
        if (k === 'className') {
          node.className = String(v);
        } else if (k === 'textContent') {
          node.textContent = String(v);
        } else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden' || k === 'readOnly' || k === 'multiple') {
          node[k] = v;
          if ((k === 'disabled' || k === 'hidden' || k === 'readOnly' || k === 'required' || k === 'multiple') && v === true) {
            node.setAttribute(k.toLowerCase(), '');
          }
        } else if (k === 'dataset' && typeof v === 'object') {
          var dKeys = Object.keys(v);
          for (var d = 0; d < dKeys.length; d++) {
            var dk = dKeys[d];
            if (v[dk] !== undefined && v[dk] !== null) {
              node.dataset[dk] = String(v[dk]);
            }
          }
        } else if (k === 'style') {
          if (typeof v === 'object') {
            var sKeys = Object.keys(v);
            for (var s = 0; s < sKeys.length; s++) {
              node.style[sKeys[s]] = v[sKeys[s]];
            }
          } else {
            node.setAttribute('style', String(v));
          }
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'src' || k === 'poster') {
          var checkedUrl = safeUrl(v);
          if (checkedUrl) node.setAttribute(k, checkedUrl);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    appendChildren(node, children);
    return node;
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs && typeof attrs === 'object') {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = attrs[k];
        if (v === undefined || v === null || v === false) continue;
        if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'xlink:href') {
          var okUrl = safeUrl(v);
          if (okUrl) node.setAttribute(k, okUrl);
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    appendChildren(node, children);
    return node;
  }

  root.WIKI_DOM = {
    el: domEl,
    svgEl: svgEl,
    clear: clearNode,
    safeUrl: safeUrl,
    foldText: foldText
  };

  // =========================================================================
  // 1. Tiện ích nội bộ & Hash-Chain AuditLog
  // =========================================================================
  function clone(obj) {
    if (obj === undefined) return undefined;
    return JSON.parse(JSON.stringify(obj));
  }

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function fnv1aHex(input) {
    var str = String(input || '');
    var h1 = 0x811c9dc5;
    var h2 = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + i) & 0xff;
      h2 = Math.imul(h2, 0x01000193);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0')) + ((h2 >>> 0).toString(16).padStart(8, '0'));
  }

  function computeAuditHash(prevHash, row) {
    var payload = [
      prevHash || 'genesis',
      row.id || '',
      row.time || '',
      row.actorId || '',
      row.role || '',
      row.action || '',
      row.target || ''
    ].join('|');
    return 'fnv1a:' + fnv1aHex(payload);
  }

  function toFiniteCoord(val) {
    if (val === null || val === undefined || val === '' || typeof val === 'boolean') return NaN;
    var n = Number(val);
    return Number.isFinite(n) ? n : NaN;
  }

  function fallbackSnap5km(lat, lng) {
    var nLat = toFiniteCoord(lat);
    var nLng = toFiniteCoord(lng);
    if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) {
      var fqLat = Math.floor(DEFAULT_DBSCL_LAT / GRID_STEP_DEG);
      var fqLng = Math.floor(DEFAULT_DBSCL_LNG / GRID_STEP_DEG);
      return {
        cellId: 'G5K:' + fqLat + ':' + fqLng,
        lat: DEFAULT_DBSCL_LAT,
        lng: DEFAULT_DBSCL_LNG,
        uncertaintyM: 5000
      };
    }
    var qLat = Math.floor(nLat / GRID_STEP_DEG);
    var qLng = Math.floor(nLng / GRID_STEP_DEG);
    return {
      cellId: 'G5K:' + qLat + ':' + qLng,
      lat: Number(((qLat + 0.5) * GRID_STEP_DEG).toFixed(4)),
      lng: Number(((qLng + 0.5) * GRID_STEP_DEG).toFixed(4)),
      uncertaintyM: 5000
    };
  }

  function isApprovedStatus(status) {
    var s = String(status || '').trim().toLowerCase();
    return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
  }

  function isArchivedStatus(status) {
    var s = String(status || '').trim().toLowerCase();
    return s === 'archived' || s === 'đã lưu trữ' || s === 'deleted';
  }

  function getStatusLabel(status) {
    var s = String(status || '').trim().toLowerCase();
    if (isApprovedStatus(s)) return 'Đã duyệt';
    if (isArchivedStatus(s)) return 'Đã lưu trữ';
    if (s === 'choduyet1' || s === 'chờduyệt' || s === 'chờ duyệt' || s === 'choduyet' || s === 'chờ duyệt vòng 1' || s === 'pending1') {
      return 'Chờ duyệt vòng 1';
    }
    if (s === 'choduyet2' || s === 'chờ duyệt vòng 2' || s === 'pending2') {
      return 'Chờ duyệt vòng 2';
    }
    if (s === 'choduyetlai' || s === 'chờduyệtlại' || s === 'chờ duyệt lại' || s === 'need_info') {
      return 'Chờ duyệt lại';
    }
    if (s === 'tuchoi' || s === 'từchối' || s === 'từ chối' || s === 'rejected') {
      return 'Từ chối';
    }
    if (s === 'nhap' || s === 'nháp' || s === 'draft') {
      return 'Bản nháp';
    }
    return status ? String(status) : 'Đã duyệt';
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

  function readLs(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function writeLs(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function getCurrentRole() {
    if (root.WIKI_ROLES && typeof root.WIKI_ROLES.getRole === 'function') {
      return root.WIKI_ROLES.getRole();
    }
    return readLs('wiki_role_v1') || 'guest';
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

  function genRandomToken(len, alphabet) {
    var chars = alphabet || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < len; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function generateRecoveryCodesList() {
    var list = [];
    for (var i = 0; i < 8; i++) {
      list.push('KB-' + genRandomToken(4) + '-' + genRandomToken(4));
    }
    return list;
  }

  // =========================================================================
  // 2. Dữ liệu hạt giống (Seed) cho toàn bộ kho thực thể mở rộng v3
  // =========================================================================
  function buildSeedAccounts() {
    var list = [];
    var seenPersona = Object.create(null);
    var manifestUsers = (root.WIKI_MANIFEST && Array.isArray(root.WIKI_MANIFEST.UserRoles))
      ? root.WIKI_MANIFEST.UserRoles
      : [];
    var catalog = (root.WIKI_ROLES && Array.isArray(root.WIKI_ROLES.ROLE_CATALOG))
      ? root.WIKI_ROLES.ROLE_CATALOG
      : [];

    function findRoleMeta(personaId, fallbackTier) {
      for (var i = 0; i < catalog.length; i++) {
        if (catalog[i].id === personaId) return catalog[i];
      }
      for (var j = 0; j < catalog.length; j++) {
        if (catalog[j].baseTier === fallbackTier && catalog[j].actorType === 'USER') return catalog[j];
      }
      return null;
    }

    var corePersonaByTier = {
      guest: 'guest',
      member: 'member',
      expert: 'entomologist',
      admin: 'admin',
      director: 'director'
    };

    manifestUsers.forEach(function (u) {
      var pid = corePersonaByTier[u.roleId] || u.roleId || 'member';
      var rMeta = findRoleMeta(pid, u.roleId);
      seenPersona[pid] = true;
      list.push({
        userId: u.userId,
        fullName: u.fullName,
        email: u.email,
        personaId: pid,
        roleId: u.roleId,
        actorType: 'USER',
        loginAllowed: true,
        groupId: rMeta ? rMeta.groupId : 'public_users',
        title: u.title || (rMeta ? rMeta.label : 'Thành viên'),
        station: u.station || 'Trung tâm ĐBSCL',
        regionScope: u.regionScope || 'Toàn ĐBSCL (13 tỉnh)',
        taxonScope: u.taxonScope || 'Tất cả nhóm sinh vật',
        coordPolicy: u.coordPolicy || 'Tuân thủ BR-02 / 5×5 km',
        delegationExpiry: u.delegationExpiry || '2027-12-31',
        coiDeclared: !!u.coiDeclared,
        status: 'active',
        mfaEnabled: u.roleId !== 'guest',
        passkeys: u.roleId === 'guest' ? [] : [
          { id: 'PK-' + u.userId, name: 'Windows Hello · Thiết bị chính', added: '2026-11-12', lastUsed: '2026-12-18' }
        ],
        securityStamp: 1,
        createdAt: '2026-01-15',
        updatedAt: '2026-12-18'
      });
    });

    // Bổ sung tài khoản đại diện cho các phân nhóm USER & toàn bộ 12 vai trò SYSTEM
    var sampleNames = {
      field_contributor: 'KS. Phạm Quốc Hưng',
      student: 'Lê Ngọc Minh Anh',
      teacher_coord: 'Cô Nguyễn Thị Thu Hà',
      community_verifier: 'KS. Lâm Văn Phước',
      botanist: 'TS. Huỳnh Ngọc Mai',
      pest_ipm_expert: 'TS. Trần Hữu Nghị',
      science_editor: 'ThS. Phạm Thanh Tú',
      taxonomy_curator: 'TS. Đỗ Hoàng Nam',
      science_council: 'GS.TS. Nguyễn Văn Bảy',
      ethics_council: 'TS. Võ Thị Bích Ngọc',
      research_head: 'PGS.TS. Trần Minh Tuấn',
      station_head: 'ThS. Đặng Minh Châu',
      independent_auditor: 'Kiểm toán viên Lê Quốc Việt',
      data_admin: 'KS. Ngô Văn Tấn',
      data_steward: 'ThS. Nguyễn Thành Đạt',
      metadata_analyst: 'CN. Huỳnh Thanh Phong',
      privacy_officer: 'LS. Trần Phương Thảo',
      security_officer: 'KS. Đinh Hoàng Long',
      ai_operator: 'KS. Đoàn Minh Trí',
      moderator: 'Điều tiết viên Phạm Kiên',
      partner_school_inst: 'Đại diện ĐH Cần Thơ',
      partner_agency_reserve: 'BQL VQG Tràm Chim',
      partner_international: 'Điều phối viên GBIF Mekong',
      partner_sponsor: 'Quỹ Bảo tồn Mê Kông'
    };

    var sampleStations = {
      field_contributor: 'Trạm Cửa Đại · Bến Tre',
      student: 'CLB STEM Sinh học · THPT Cần Thơ',
      teacher_coord: 'Trường THPT Chuyên Thủ Khoa Nghĩa',
      community_verifier: 'Trạm Tháp Mười · Đồng Tháp',
      botanist: 'Phòng Tiêu bản Thực vật ĐBSCL',
      pest_ipm_expert: 'Viện Lúa ĐBSCL (CLRRI)',
      science_editor: 'Tòa soạn Tạp chí Mekong',
      taxonomy_curator: 'Trung tâm Danh pháp ĐBSCL',
      science_council: 'Hội đồng Khoa học Viện',
      ethics_council: 'Ban Đạo đức Dữ liệu Sinh quyển',
      research_head: 'Phòng Nghiên cứu Đa dạng Sinh học',
      station_head: 'VQG U Minh Thượng · Kiên Giang',
      independent_auditor: 'Tổ Kiểm toán Độc lập',
      data_admin: 'Trung tâm Dữ liệu .100',
      data_steward: 'Ban Quản trị DwC-A',
      metadata_analyst: 'Phòng Thống kê Sinh học',
      privacy_officer: 'Ban Bảo vệ Dữ liệu Cá nhân',
      security_officer: 'Trung tâm SOC / An ninh Mạng',
      ai_operator: 'Cụm Edge AI Jetson ĐBSCL',
      moderator: 'Ban Điều tiết Cộng đồng',
      partner_school_inst: 'Khoa Nông nghiệp · ĐH Cần Thơ',
      partner_agency_reserve: 'VQG Tràm Chim · Đồng Tháp',
      partner_international: 'Văn phòng GBIF Châu Á',
      partner_sponsor: 'Mekong Biosphere Fund'
    };

    var idxUser = 200;
    var idxSys = 1;
    catalog.forEach(function (r) {
      if (seenPersona[r.id]) return;
      seenPersona[r.id] = true;
      var isSys = r.actorType === 'SYSTEM';
      var uid = isSys
        ? ('U-SYS-' + String(idxSys++).padStart(2, '0'))
        : ('U-REP-' + String(idxUser++));
      list.push({
        userId: uid,
        fullName: isSys ? ('[SYSTEM] ' + r.label) : (sampleNames[r.id] || r.label),
        email: isSys ? (r.id + '@system.biosphere-wiki.vn') : (r.id + '@biosphere-wiki.vn'),
        personaId: r.id,
        roleId: r.baseTier,
        actorType: r.actorType,
        // Bất biến bảo mật: 12 tài khoản nhánh SYSTEM không được phép đăng nhập web
        loginAllowed: !isSys,
        groupId: r.groupId,
        title: r.label,
        station: isSys ? ('Service Principal · ' + (r.serviceScope || 'internal')) : (sampleStations[r.id] || 'Mạng trạm ĐBSCL'),
        regionScope: isSys ? 'Tự động theo Service Scope' : 'Toàn ĐBSCL (13 tỉnh)',
        taxonScope: isSys ? (r.serviceScope || 'sys:service') : 'Theo phân nhóm chuyên môn',
        coordPolicy: isSys ? 'Bị chặn xem tọa độ nhạy cảm (BR-02)' : 'Theo bậc ' + r.baseTier,
        delegationExpiry: isSys ? 'Service Principal vĩnh viễn' : '2027-12-31',
        coiDeclared: !isSys,
        status: 'active',
        mfaEnabled: !isSys && (r.baseTier === 'expert' || r.baseTier === 'admin' || r.baseTier === 'director'),
        passkeys: [],
        securityStamp: 1,
        createdAt: '2026-06-01',
        updatedAt: '2026-12-18'
      });
    });

    return list;
  }

  function buildSeedHerbarium() {
    // 6 mẫu chuẩn đồng bộ trực tiếp với pages/herbarium.html + bổ sung metadata từ WIKI_HERBARIUM nếu khớp
    var baseSix = [
      {
        id: 'HB-SEED-0041',
        catalogNumber: 'DBSCL-HB-0041',
        speciesId: 'tram',
        name: 'Tràm cừ ĐBSCL',
        speciesName: 'Tràm cừ ĐBSCL',
        latin: 'Melaleuca cajuputi',
        group: 'plant',
        storageLocation: 'Phòng Tiêu bản Viện Sinh thái ĐBSCL',
        institution: 'Phòng Tiêu bản Viện Sinh thái ĐBSCL',
        collector: 'TS. Nguyễn Văn An',
        collectedDate: '2025-08-19',
        locality: 'Trà Sư, An Giang',
        province: 'An Giang',
        license: 'CC BY-NC 4.0',
        image: 'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png',
        status: 'DaDuyet',
        submittedBy: 'U-DIR-001',
        notes: 'Mẫu cành mang hoa nguyên vẹn, vỏ bong lớp đặc trưng rừng tràm đất phèn.'
      },
      {
        id: 'HB-SEED-0089',
        catalogNumber: 'DBSCL-HB-0089',
        speciesId: 'duoc-doi',
        name: 'Đước đôi',
        speciesName: 'Đước đôi',
        latin: 'Rhizophora apiculata',
        group: 'plant',
        storageLocation: 'Trạm Nghiên cứu Mũi Cà Mau',
        institution: 'Trạm Nghiên cứu Mũi Cà Mau',
        collector: 'ThS. Lê Minh Hoàng',
        collectedDate: '2025-10-12',
        locality: 'Ngọc Hiển, Cà Mau',
        province: 'Cà Mau',
        license: 'CC BY-NC 4.0',
        image: 'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_3.png',
        status: 'DaDuyet',
        submittedBy: 'U-EXP-021',
        notes: 'Mẫu tiêu bản trụ mầm và nhánh lá ngập mặn ven biển.'
      },
      {
        id: 'HB-SEED-0112',
        catalogNumber: 'DBSCL-PT-0112',
        speciesId: 'dao-on',
        name: 'Bệnh đạo ôn lá lúa',
        speciesName: 'Bệnh đạo ôn lá lúa',
        latin: 'Pyricularia oryzae',
        group: 'disease',
        storageLocation: 'Phòng Bảo vệ Thực vật Cần Thơ',
        institution: 'Phòng Bảo vệ Thực vật Cần Thơ',
        collector: 'KS. Trần Thị Mai',
        collectedDate: '2026-01-27',
        locality: 'Ô Môn, Cần Thơ',
        province: 'Cần Thơ',
        license: 'CC BY 4.0',
        image: 'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png',
        status: 'DaDuyet',
        submittedBy: 'U-EXP-021',
        notes: 'Tiêu bản lá lúa mang vết hình thoi điển hình cấp 5.'
      },
      {
        id: 'HB-SEED-0014',
        catalogNumber: 'DBSCL-IN-0014',
        speciesId: 'ray-nau',
        name: 'Rầy nâu cánh dài',
        speciesName: 'Rầy nâu cánh dài',
        latin: 'Nilaparvata lugens',
        group: 'insect',
        storageLocation: 'Viện Lúa ĐBSCL · Mẫu chuẩn định loại bẫy đèn',
        institution: 'Viện Lúa ĐBSCL',
        collector: 'TS. Lê Thị Thảo Nguyên',
        collectedDate: '2026-02-18',
        locality: 'Tháp Mười, Đồng Tháp',
        province: 'Đồng Tháp',
        license: 'CC BY 4.0',
        image: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png',
        status: 'DaDuyet',
        submittedBy: 'U-EXP-021',
        notes: 'Mẫu chuẩn định loại bẫy đèn cánh dài di cư.'
      },
      {
        id: 'HB-SEED-0052',
        catalogNumber: 'DBSCL-IN-0052',
        speciesId: 'nhen-soi',
        name: 'Nhện sói săn rầy',
        speciesName: 'Nhện sói săn rầy',
        latin: 'Pardosa pseudoannulata',
        group: 'insect',
        storageLocation: 'Bảo tàng Côn trùng ĐH Cần Thơ · Mẫu ngâm cồn 70°',
        institution: 'Bảo tàng Côn trùng ĐH Cần Thơ',
        collector: 'ThS. Trần Mỹ Linh',
        collectedDate: '2026-04-05',
        locality: 'Cờ Đỏ, Cần Thơ',
        province: 'Cần Thơ',
        license: 'CC BY 4.0',
        image: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png',
        status: 'DaDuyet',
        submittedBy: 'U-MEM-104',
        notes: 'Cá thể cái mang túi trứng bảo quản cồn 70°.'
      },
      {
        id: 'HB-SEED-0105',
        catalogNumber: 'DBSCL-HB-0105',
        speciesId: 'lua-mua-noi',
        name: 'Lúa mùa nổi cổ truyền',
        speciesName: 'Lúa mùa nổi cổ truyền',
        latin: 'Oryza sativa',
        group: 'plant',
        storageLocation: 'Ngân hàng Gen ĐH An Giang · Tiêu bản ép khô bông lúa',
        institution: 'Ngân hàng Gen ĐH An Giang',
        collector: 'PGS.TS. Võ Hoàng Trí',
        collectedDate: '2025-11-20',
        locality: 'Tri Tôn, An Giang',
        province: 'An Giang',
        license: 'CC BY-NC 4.0',
        image: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_5.png',
        status: 'DaDuyet',
        submittedBy: 'U-DIR-001',
        notes: 'Bông lúa dài 28 cm bảo tồn nguồn gen mùa nước nổi.'
      }
    ];
    return baseSix;
  }

  function buildSeedTaxonSynonyms() {
    var kg = root.WIKI_KNOWLEDGE_GRAPH || {};
    var matches = Array.isArray(kg.backboneMatches) ? kg.backboneMatches : [];
    var out = [];
    matches.forEach(function (m, idx) {
      var syns = Array.isArray(m.synonyms) ? m.synonyms : [];
      syns.forEach(function (syn, sIdx) {
        out.push({
          id: 'SYN-' + (idx + 1) + '-' + (sIdx + 1),
          speciesId: m.speciesId,
          speciesName: m.name,
          acceptedName: m.scientificName,
          synonymName: syn,
          source: m.source || 'GBIF Backbone',
          matchStatus: m.matchStatus || 'Khớp',
          externalKey: m.externalKey || '',
          createdAt: m.updatedAt || '2026-12-01'
        });
      });
    });
    return out;
  }

  function buildSeedMediaAssets() {
    var list = Array.isArray(root.WIKI_MEDIA) ? root.WIKI_MEDIA : [];
    return list.map(function (m) {
      return {
        id: m.id,
        mediaCode: m.mediaCode || m.id,
        speciesId: m.speciesId,
        speciesName: m.speciesName || '',
        latin: m.latin || '',
        title: m.title || '',
        mediaType: m.mediaType || 'image',
        viewAngle: m.viewAngle || 'whole',
        license: m.license || 'CC BY 4.0',
        url: m.previewUrl || m.url || 'assets/logo-mark.png',
        status: m.status || 'DaDuyet',
        submittedBy: m.submittedBy || 'U-MEM-104',
        reviewer1Id: 'U-EXP-021',
        reviewer2Id: 'U-DIR-001',
        createdAt: m.takenAt || '2026-12-01'
      };
    });
  }

  function buildSeedDatasetReleases() {
    return [
      {
        id: 'REL-2026-V24',
        version: 'v2.4.0',
        doi: '10.5281/zenodo.1190202',
        summary: 'Phát hành chuẩn Darwin Core Archive ĐBSCL (2.000 loài, 8.994 quan sát đã duyệt BR-02, làm mờ 5×5 km loài IUCN).',
        recordCount: 8994,
        license: 'CC BY 4.0',
        checksum: 'sha256:9c4e18f2a71d03b8c6e4a2d5f1907e3b4c8a21d0',
        status: 'latest',
        createdAt: '2026-12-15'
      },
      {
        id: 'REL-2026-V23',
        version: 'v2.3.1',
        doi: '10.5281/zenodo.1145028',
        summary: 'Bản cập nhật đồng bộ Danh pháp Backbone GBIF/COL/WFO & mạng tương tác GloBI 46.157 cạnh.',
        recordCount: 8420,
        license: 'CC BY 4.0',
        checksum: 'sha256:4a7f02c9d18e3b55a0172f49c6e8b31a7d904e21',
        status: 'archived',
        createdAt: '2026-11-20'
      }
    ];
  }

  function buildSeedPestAlerts() {
    return [
      {
        id: 'ALR-01',
        province: 'Đồng Tháp',
        speciesName: 'Rầy nâu (Nilaparvata lugens)',
        severity: 'high',
        thresholdText: '> 1.500 con/bẫy đèn/đêm',
        note: 'Cao điểm rầy cánh dài di cư vụ Đông Xuân tại Tháp Mười, Cao Lãnh; khuyến cáo bảo tồn nhện sói và không phun thuốc sớm.',
        status: 'active',
        createdAt: '2026-12-16'
      },
      {
        id: 'ALR-02',
        province: 'An Giang',
        speciesName: 'Đạo ôn lá & cổ bông (Pyricularia oryzae)',
        severity: 'medium',
        thresholdText: 'Cấp bệnh 3 trên ≥ 5% lá',
        note: 'Sương mù sáng sớm tại Thoại Sơn, Tri Tôn; cần ngưng bón thừa đạm Urê.',
        status: 'active',
        createdAt: '2026-12-15'
      },
      {
        id: 'ALR-03',
        province: 'Vĩnh Long',
        speciesName: 'Rầy chổng cánh (Diaphorina citri)',
        severity: 'low',
        thresholdText: '< 2 con/cơi đọt non',
        note: 'Vườn cam sành Tam Bình duy trì kiến vàng ổn định, mật số rầy ở ngưỡng an toàn.',
        status: 'resolved',
        createdAt: '2026-12-10'
      }
    ];
  }

  function buildSeedModelVersions() {
    return [
      {
        id: 'MDL-01',
        modelName: 'yolov12-insect20-server',
        version: 'v1.4.2-fp32',
        target: 'Server',
        map50: 97.83,
        fps: 89.3,
        status: 'Production',
        labelMapCount: 20,
        updatedAt: '2026-12-12'
      },
      {
        id: 'MDL-02',
        modelName: 'yolov12-insect20-jetson-trt',
        version: 'v1.4.2-fp16',
        target: 'Jetson',
        map50: 96.34,
        fps: 192.0,
        status: 'Production',
        labelMapCount: 20,
        updatedAt: '2026-12-14'
      },
      {
        id: 'MDL-03',
        modelName: 'yolov12-rice-disease-canary',
        version: 'v1.5.0-rc1',
        target: 'Jetson',
        map50: 96.91,
        fps: 184.5,
        status: 'Canary',
        labelMapCount: 26,
        updatedAt: '2026-12-17'
      }
    ];
  }

  function buildSeedBackups() {
    return [
      { id: 'BK-20261218-01', scope: 'PostgreSQL 16 (48 bảng) + SeaweedFS Media + AuditLog', trigger: 'Tự động', verified: true, sizeLabel: '4.82 GB', createdAt: '2026-12-18 02:00:00' },
      { id: 'BK-20261217-01', scope: 'PostgreSQL 16 (48 bảng) + Snapshot DwC-A', trigger: 'Tự động', verified: true, sizeLabel: '4.79 GB', createdAt: '2026-12-17 02:00:00' },
      { id: 'BK-20261216-02', scope: 'Trước nâng cấp Schema TaxonSynonym C17', trigger: 'Thủ công', verified: false, sizeLabel: '1.14 GB', createdAt: '2026-12-16 14:25:00' }
    ];
  }

  function buildSeedWebhooks() {
    var extraWh = (root.WIKI_COMMUNITY_EXTRA && Array.isArray(root.WIKI_COMMUNITY_EXTRA.webhooks))
      ? root.WIKI_COMMUNITY_EXTRA.webhooks
      : [];
    if (extraWh.length) {
      return extraWh.map(function (w) {
        return {
          id: w.id,
          name: w.target || w.name || 'Webhook ĐBSCL',
          event: w.event || 'observation.submitted_stage1',
          threshold: w.threshold || 'Mọi sự kiện đạt ngưỡng',
          endpoint: w.url || w.endpoint || 'https://oa.zalo.me/hooks/dbscl-ipm',
          active: w.active !== false,
          custom: false
        };
      });
    }
    return [
      { id: 'WH-01', name: 'Zalo OA Cảnh báo Sâu bệnh ĐBSCL', event: 'outbreak.threshold_exceeded', threshold: '> 1.500 con/bẫy đèn', endpoint: 'https://oa.zalo.me/hooks/dbscl-ipm', active: true, custom: false },
      { id: 'WH-02', name: 'Telegram Nhóm Kiểm duyệt 4 mắt', event: 'observation.submitted_stage1', threshold: 'Tức thì', endpoint: 'https://api.telegram.org/bot/sendMessage', active: true, custom: false }
    ];
  }

  function buildSeedConflicts() {
    return [
      {
        id: 'CONF-2026-01',
        type: 'complaint',
        caseRef: 'OBS-2026-002 (SD2-DT-0418)',
        title: 'Yêu cầu nâng bán kính ẩn tọa độ Lúa mùa nổi vùng đệm Tam Nông',
        province: 'Đồng Tháp',
        status: 'urgent',
        resolution: '',
        actorId: 'U-MEM-104',
        createdAt: '2026-12-17'
      },
      {
        id: 'CONF-2026-02',
        type: 'coi',
        caseRef: 'REV-TAX-2026-04',
        title: 'Khai báo xung đột lợi ích đồng tác giả bài nghiên cứu Pyricularia oryzae',
        province: 'An Giang',
        status: 'pending',
        resolution: '',
        actorId: 'U-EXP-021',
        createdAt: '2026-12-16'
      },
      {
        id: 'CONF-2026-03',
        type: 'complaint',
        caseRef: 'OBS-2026-007 (SD2-DT-0451)',
        title: 'Xác minh làm mờ 5×5 km đàn Sếu đầu đỏ phân khu A5 Tràm Chim',
        province: 'Đồng Tháp',
        status: 'resolved',
        resolution: 'Đã áp dụng lưới bảo vệ 5×5 km & hạn chế truy cập dưới Expert.',
        actorId: 'U-DIR-001',
        createdAt: '2026-12-12'
      }
    ];
  }

  function buildSeedOpsIncidents() {
    return [
      { id: 'INC-2026-01', title: 'Độ trễ đồng bộ ảnh offline Jetson CM-03 tăng > 800 ms', severity: 'SEV-2', status: 'Investigating', owner: 'KS. Đoàn Minh Trí', updatedAt: '2026-12-18 01:50' },
      { id: 'INC-2026-02', title: 'Phát hiện bot quét hàng loạt tọa độ Sách Đỏ (/observations)', severity: 'SEV-1', status: 'Mitigated', owner: 'KS. Đinh Hoàng Long', updatedAt: '2026-12-17 22:15' }
    ];
  }

  // =========================================================================
  // 3. Khởi tạo, Di trú tại chỗ & Đồng bộ hai chiều khóa lịch sử
  // =========================================================================
  function buildInitialState() {
    var baseObs = Array.isArray(root.WIKI_OBSERVATIONS) ? clone(root.WIKI_OBSERVATIONS) : [];
    var obsList = baseObs.map(function (o, idx) {
      var st = o.status || 'DaDuyet';
      if (st === 'ĐãDuyệt' || st === 'Đã duyệt') st = 'DaDuyet';
      if (st === 'ChờDuyệt' || st === 'Chờ duyệt') st = 'ChoDuyet1';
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

    var defCollections = root.WIKI_COLLECTIONS_DEFAULTS || {};
    var defWatchlist = Array.isArray(defCollections.defaultWatchlistIds)
      ? defCollections.defaultWatchlistIds.slice()
      : ['ray-nau', 'nhen-soi', 'sen-hong'];
    var defSearches = Array.isArray(defCollections.defaultSavedSearches)
      ? clone(defCollections.defaultSavedSearches)
      : [];
    var defNotes = (root.WIKI_NOTEBOOK_SAMPLES && Array.isArray(root.WIKI_NOTEBOOK_SAMPLES.items))
      ? clone(root.WIKI_NOTEBOOK_SAMPLES.items)
      : [];
    var defLedger = (root.WIKI_ACHIEVEMENTS && Array.isArray(root.WIKI_ACHIEVEMENTS.ledgerSample))
      ? clone(root.WIKI_ACHIEVEMENTS.ledgerSample)
      : [];
    var initPoints = defLedger.reduce(function (acc, item) { return acc + (Number(item.points) || 0); }, 0);
    if (initPoints < 130) initPoints = 130;

    var jetsonKeys = (root.WIKI_JETSON && Array.isArray(root.WIKI_JETSON.apiKeys)) ? clone(root.WIKI_JETSON.apiKeys) : [];
    var sec = root.WIKI_SECURITY_ADMIN || {};
    var extra = root.WIKI_COMMUNITY_EXTRA || {};

    var aud1 = {
      id: 'AUD-101',
      time: '18/12/2026 01:30:12',
      actor: 'TS. Lê Thị Thảo Nguyên',
      actorId: 'U-EXP-021',
      role: 'expert',
      action: 'REVIEW_STAGE_1',
      target: 'SD2-CM-0492 (Sen hồng) → ChoDuyet2',
      severity: 'info',
      prevHash: 'genesis'
    };
    aud1.hash = computeAuditHash(aud1.prevHash, aud1);

    var aud2 = {
      id: 'AUD-102',
      time: '18/12/2026 01:55:04',
      actor: 'PGS.TS. Võ Hoàng Trí',
      actorId: 'U-DIR-001',
      role: 'director',
      action: 'APPROVE_4EYES',
      target: 'SD2-AG-0412 (Rầy nâu) → DaDuyet',
      severity: 'info',
      prevHash: aud1.hash
    };
    aud2.hash = computeAuditHash(aud2.prevHash, aud2);

    return {
      version: 3,
      updatedAt: nowIso(),
      accounts: buildSeedAccounts(),
      observations: obsList,
      speciesCatalog: [],
      speciesRevisions: [],
      taxonNodes: [],
      taxonSynonyms: buildSeedTaxonSynonyms(),
      herbariumSpecimens: buildSeedHerbarium(),
      specimenExchanges: Array.isArray(extra.exchangeRequests) ? clone(extra.exchangeRequests) : [],
      mediaAssets: buildSeedMediaAssets(),
      datasetReleases: buildSeedDatasetReleases(),
      pestAlerts: buildSeedPestAlerts(),
      modelVersions: buildSeedModelVersions(),
      backups: buildSeedBackups(),
      webhooks: buildSeedWebhooks(),
      webhookLogs: [],
      conflicts: buildSeedConflicts(),
      watchlist: defWatchlist,
      collections: {
        savedSearches: defSearches,
        customItems: defWatchlist.slice(),
        watchlistNotes: {},
        folders: [
          { id: 'FLD-01', name: 'Thiên địch lúa sinh thái', desc: 'Các loài săn mồi và ký sinh cần bảo tồn trên ruộng lúa bờ hoa.', speciesIds: ['nhen-soi', 'ong-ky-sinh', 'bo-rua'] },
          { id: 'FLD-02', name: 'Thực vật ngập mặn & Phèn', desc: 'Cây bản địa bảo vệ bờ biển và vùng đất phèn ĐBSCL.', speciesIds: ['duoc-doi', 'tram', 'mam-trang'] }
        ]
      },
      fieldNotes: defNotes,
      idempotencyKeys: [],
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
      auditLog: [aud2, aud1],
      apiKeys: jetsonKeys,
      sessions: Array.isArray(sec.sessions) ? clone(sec.sessions) : [],
      banList: Array.isArray(sec.moderationBans) ? clone(sec.moderationBans) : [],
      passkeys: [
        { id: 'PK-1', name: 'Windows Hello · Alienware x14 R2', added: '2026-11-12', lastUsed: '2026-12-18' },
        { id: 'PK-2', name: 'Touch ID · iPhone thực địa', added: '2026-12-01', lastUsed: '2026-12-17' }
      ],
      totpEnabled: true,
      recoveryCodes: generateRecoveryCodesList(),
      opsIncidents: buildSeedOpsIncidents(),
      opsLocks: {
        globalLockdown: false,
        readOnlyMode: false,
        geofencing: true
      },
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
          authorId: 'U-EXP-021',
          createdAt: '2026-12-14',
          votes: 14,
          votedByMe: false,
          pinned: false,
          expertVerified: true,
          doiRef: '10.1016/j.aspen.2011.09.004',
          summary: 'Quan sát đốm nâu đen tại khớp nối mép sau cánh trước kết hợp cựa chày sau dẹt để tránh nhầm với rầy lưng trắng.',
          replies: [
            { author: 'KS. Lê Hoàng Nam', authorId: 'U-MEM-104', text: 'Mẫu bẫy đèn ở Tháp Mười tuần qua xác nhận tỷ lệ rầy nâu cánh dài chiếm 68%.', at: '2026-12-15 09:20', doiRef: '' }
          ]
        },
        {
          id: 'DSC-02',
          speciesId: 'dao-on',
          title: 'Cập nhật danh pháp đồng nghĩa Pyricularia oryzae vs Magnaporthe oryzae (C17)',
          author: 'ThS. Trần Quốc Bảo',
          authorId: 'U-ADM-008',
          createdAt: '2026-12-16',
          votes: 9,
          votedByMe: false,
          pinned: false,
          expertVerified: true,
          doiRef: '10.5281/zenodo.1048291',
          summary: 'Đề xuất giữ tên chấp nhận Pyricularia oryzae Cavara, 1892 theo khuyến cáo đồng thuận nấm học và lưu Magnaporthe oryzae vào TaxonSynonym.',
          replies: []
        }
      ]
    };
  }

  function normalizeWatchlistAndNotes(st) {
    if (!st.collections || typeof st.collections !== 'object') {
      st.collections = { savedSearches: [], customItems: [], watchlistNotes: {}, folders: [] };
    }
    if (!st.collections.watchlistNotes || typeof st.collections.watchlistNotes !== 'object') {
      st.collections.watchlistNotes = {};
    }
    var rawWl = Array.isArray(st.watchlist) ? st.watchlist : [];
    var normalizedIds = [];
    var seen = Object.create(null);
    for (var i = 0; i < rawWl.length; i++) {
      var item = rawWl[i];
      var sid = '';
      if (typeof item === 'string') {
        sid = item.trim();
      } else if (item && typeof item === 'object') {
        sid = String(item.speciesId || item.id || '').trim();
        if (sid && item.note) {
          st.collections.watchlistNotes[sid] = String(item.note);
        }
      }
      if (sid && !seen[sid]) {
        seen[sid] = true;
        normalizedIds.push(sid);
      }
    }
    st.watchlist = normalizedIds;
    st.collections.customItems = normalizedIds.slice();
  }

  function migrateStateInPlace(parsed) {
    var seed = buildInitialState();
    var st = parsed && typeof parsed === 'object' ? parsed : {};
    st.version = 3;

    // Bổ sung các kho mới còn thiếu nếu nâng cấp từ store v3 cũ
    var arrayDefaults = [
      'observations', 'speciesCatalog', 'speciesRevisions', 'taxonNodes', 'taxonSynonyms',
      'herbariumSpecimens', 'specimenExchanges', 'mediaAssets', 'datasetReleases',
      'pestAlerts', 'modelVersions', 'backups', 'webhooks', 'webhookLogs', 'conflicts',
      'watchlist', 'fieldNotes', 'idempotencyKeys', 'notifications', 'auditLog',
      'apiKeys', 'sessions', 'banList', 'passkeys', 'recoveryCodes', 'opsIncidents',
      'expeditions', 'discussions'
    ];
    arrayDefaults.forEach(function (k) {
      if (!Array.isArray(st[k])) {
        st[k] = clone(seed[k]);
      }
    });

    // Đồng bộ danh sách accounts đủ 41 vai trò nếu thiếu
    if (!Array.isArray(st.accounts) || st.accounts.length === 0) {
      st.accounts = clone(seed.accounts);
    } else {
      var existingPersonas = Object.create(null);
      st.accounts.forEach(function (acc) {
        if (acc && acc.personaId) existingPersonas[acc.personaId] = true;
        if (acc && acc.actorType === 'SYSTEM') acc.loginAllowed = false;
      });
      seed.accounts.forEach(function (sAcc) {
        if (!existingPersonas[sAcc.personaId]) {
          st.accounts.push(clone(sAcc));
        }
      });
    }

    if (!st.collections || typeof st.collections !== 'object') {
      st.collections = clone(seed.collections);
    } else {
      if (!Array.isArray(st.collections.savedSearches)) st.collections.savedSearches = clone(seed.collections.savedSearches);
      if (!Array.isArray(st.collections.customItems)) st.collections.customItems = [];
      if (!st.collections.watchlistNotes || typeof st.collections.watchlistNotes !== 'object') st.collections.watchlistNotes = {};
      if (!Array.isArray(st.collections.folders)) st.collections.folders = clone(seed.collections.folders);
    }
    normalizeWatchlistAndNotes(st);

    if (!st.achievements || typeof st.achievements !== 'object') {
      st.achievements = clone(seed.achievements);
    }
    if (typeof st.totpEnabled !== 'boolean') st.totpEnabled = seed.totpEnabled;
    if (!st.opsLocks || typeof st.opsLocks !== 'object') st.opsLocks = clone(seed.opsLocks);
    if (!st.quizStats || typeof st.quizStats !== 'object') st.quizStats = clone(seed.quizStats);

    return st;
  }

  function mergeLegacyKeysIntoState(st, preferLegacy) {
    // Đọc 4 khóa lịch sử (kb_saved_searches_v1, kb_saved_species_v1, kb_watchlist_v1, kb_field_notebook_v1)
    try {
      var rawSearch = readLs(LEGACY_KEYS.SAVED_SEARCHES);
      if (rawSearch) {
        var parsedSearch = JSON.parse(rawSearch);
        if (Array.isArray(parsedSearch)) {
          if (preferLegacy) {
            st.collections.savedSearches = parsedSearch.slice(0, 20);
          } else {
            var seenS = Object.create(null);
            var mergedS = [];
            parsedSearch.concat(st.collections.savedSearches || []).forEach(function (s) {
              if (!s || !s.id) return;
              if (!seenS[s.id]) {
                seenS[s.id] = true;
                mergedS.push(s);
              }
            });
            st.collections.savedSearches = mergedS.slice(0, 20);
          }
        }
      }
    } catch (_) {}

    try {
      var rawWl = readLs(LEGACY_KEYS.WATCHLIST);
      var rawSp = readLs(LEGACY_KEYS.SAVED_SPECIES);
      var extraIds = [];
      [rawWl, rawSp].forEach(function (raw) {
        if (!raw) return;
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          arr.forEach(function (x) {
            var sid = typeof x === 'string' ? x.trim() : (x && (x.speciesId || x.id) ? String(x.speciesId || x.id).trim() : '');
            if (sid) extraIds.push(sid);
          });
        }
      });
      if (extraIds.length > 0) {
        if (preferLegacy && rawWl) {
          var wlArr = JSON.parse(rawWl);
          if (Array.isArray(wlArr)) {
            st.watchlist = wlArr.filter(function (x) { return typeof x === 'string'; });
          }
        } else {
          extraIds.forEach(function (sid) {
            if (st.watchlist.indexOf(sid) === -1 && st.watchlist.length < 50) {
              st.watchlist.push(sid);
            }
          });
        }
        normalizeWatchlistAndNotes(st);
      }
    } catch (_) {}

    try {
      var rawNb = readLs(LEGACY_KEYS.FIELD_NOTEBOOK);
      if (rawNb) {
        var parsedNb = JSON.parse(rawNb);
        if (Array.isArray(parsedNb)) {
          if (preferLegacy) {
            st.fieldNotes = parsedNb;
          } else {
            var seenN = Object.create(null);
            var mergedN = [];
            parsedNb.concat(st.fieldNotes || []).forEach(function (n) {
              if (!n || !n.id) return;
              if (!seenN[n.id]) {
                seenN[n.id] = true;
                mergedN.push(n);
              }
            });
            st.fieldNotes = mergedN;
          }
        }
      }
    } catch (_) {}
  }

  function syncStateToLegacyKeys(st) {
    if (!st || typeof st !== 'object') return;
    try {
      if (st.collections && Array.isArray(st.collections.savedSearches)) {
        writeLs(LEGACY_KEYS.SAVED_SEARCHES, JSON.stringify(st.collections.savedSearches));
      }
      if (Array.isArray(st.watchlist)) {
        writeLs(LEGACY_KEYS.WATCHLIST, JSON.stringify(st.watchlist));
        writeLs(LEGACY_KEYS.SAVED_SPECIES, JSON.stringify(st.watchlist));
      }
      if (Array.isArray(st.fieldNotes)) {
        writeLs(LEGACY_KEYS.FIELD_NOTEBOOK, JSON.stringify(st.fieldNotes));
      }
    } catch (_) {}
  }

  var state = null;

  function loadState() {
    try {
      var raw = readLs(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.version === 3) {
          var migrated = migrateStateInPlace(parsed);
          mergeLegacyKeysIntoState(migrated, false);
          return migrated;
        }
      }
    } catch (_) {
      // Fallback sang seed mặc định nếu storage lỗi
    }
    var fresh = buildInitialState();
    mergeLegacyKeysIntoState(fresh, false);
    saveState(fresh, true);
    return fresh;
  }

  function saveState(nextState, silent, skipLegacySync) {
    state = nextState || state;
    state.updatedAt = nowIso();
    writeLs(STORE_KEY, JSON.stringify(state));
    if (!skipLegacySync) {
      syncStateToLegacyKeys(state);
    }
    if (!silent) {
      emitStoreChange('update');
    }
    return state;
  }

  function emitStoreChange(reason, extra) {
    var detail = Object.assign({ reason: reason || 'update', state: clone(state) }, extra || {});
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('wiki:storechange', { detail: detail }));
        if (typeof document !== 'undefined') {
          document.dispatchEvent(new CustomEvent('wiki:storechange', { detail: detail }));
        }
      }
    } catch (_) {
      // Bỏ qua nếu môi trường cũ
    }
  }

  function emitRoleCompat(detail) {
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('wiki:rolechange', { detail: detail || { role: getCurrentRole() } }));
        if (typeof document !== 'undefined') {
          document.dispatchEvent(new CustomEvent('wiki:rolechange', { detail: detail || { role: getCurrentRole() } }));
        }
      }
    } catch (_) {
      // Bỏ qua
    }
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('wiki:role-change', function (e) {
      emitRoleCompat(e && e.detail);
    });

    // Đồng bộ đa tab qua sự kiện storage
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (e.key === STORE_KEY) {
        try {
          if (e.newValue) {
            var parsed = JSON.parse(e.newValue);
            if (parsed && typeof parsed === 'object') {
              state = migrateStateInPlace(parsed);
              emitStoreChange('storage-sync', { key: e.key });
            }
          }
        } catch (_) {}
      } else if (
        e.key === LEGACY_KEYS.SAVED_SEARCHES ||
        e.key === LEGACY_KEYS.SAVED_SPECIES ||
        e.key === LEGACY_KEYS.WATCHLIST ||
        e.key === LEGACY_KEYS.FIELD_NOTEBOOK
      ) {
        mergeLegacyKeysIntoState(state, true);
        saveState(state, true, true);
        emitStoreChange('legacy-storage-sync', { key: e.key });
      } else if (e.key === 'wiki_role_v1' || e.key === 'wiki_persona_v1' || e.key === 'wiki_rbac_overrides_v1') {
        if (root.WIKI_MANIFEST && typeof root.WIKI_MANIFEST.syncFromStorage === 'function') {
          root.WIKI_MANIFEST.syncFromStorage();
        }
        if (root.WIKI_ROLES && typeof root.WIKI_ROLES.apply === 'function') {
          root.WIKI_ROLES.apply();
        }
        emitRoleCompat({ role: getCurrentRole(), fromStorage: true });
        emitStoreChange('role-storage-sync', { key: e.key });
      }
    });
  }

  state = loadState();

  // =========================================================================
  // 4. Ngữ cảnh người dùng hiện tại & Chặn tài khoản bị khóa tức thì
  // =========================================================================
  function findAccountForPersona(personaId, baseTier) {
    var list = (state && Array.isArray(state.accounts)) ? state.accounts : [];
    var pid = String(personaId || '').trim().toLowerCase();
    for (var i = 0; i < list.length; i++) {
      if (list[i].personaId === pid) return list[i];
    }
    var tier = String(baseTier || '').trim().toLowerCase();
    for (var j = 0; j < list.length; j++) {
      if (list[j].roleId === tier && list[j].actorType === 'USER') return list[j];
    }
    return null;
  }

  function getCurrentUser(roleOverride) {
    var persona = null;
    if (root.WIKI_ROLES && typeof root.WIKI_ROLES.getPersona === 'function') {
      var activePersona = root.WIKI_ROLES.getPersona();
      if (!roleOverride) {
        persona = activePersona;
      } else {
        var normOverride = String(roleOverride).trim().toLowerCase();
        if (activePersona && (activePersona.id === normOverride || activePersona.baseTier === normOverride)) {
          persona = activePersona;
        } else {
          persona = root.WIKI_ROLES.getPersona(roleOverride);
        }
      }
    }
    var rid = (persona && persona.baseTier) ? persona.baseTier : (roleOverride || getCurrentRole());
    var pid = persona ? persona.id : rid;
    var acc = findAccountForPersona(pid, rid);

    var baseProfile = (root.WIKI_MANIFEST && typeof root.WIKI_MANIFEST.getUserProfile === 'function')
      ? clone(root.WIKI_MANIFEST.getUserProfile(rid))
      : {
          userId: 'U-GUEST-00',
          fullName: 'Khách tham quan ĐBSCL',
          roleId: rid
        };

    if (acc) {
      return Object.assign({}, baseProfile, {
        userId: acc.userId,
        fullName: acc.fullName,
        email: acc.email,
        roleId: acc.roleId,
        personaId: acc.personaId,
        actorType: acc.actorType,
        loginAllowed: acc.loginAllowed !== false,
        status: acc.status || 'active',
        station: acc.station || baseProfile.station,
        regionScope: acc.regionScope || baseProfile.regionScope,
        taxonScope: acc.taxonScope || baseProfile.taxonScope,
        coordPolicy: acc.coordPolicy || baseProfile.coordPolicy,
        delegationExpiry: acc.delegationExpiry || baseProfile.delegationExpiry,
        coiDeclared: !!acc.coiDeclared,
        mfaEnabled: !!acc.mfaEnabled
      });
    }

    if (persona) {
      var actorType = persona.actorType || 'USER';
      if (CORE_PERSONA_IDS[persona.id] && actorType === 'USER') {
        return Object.assign({}, baseProfile, {
          roleId: persona.baseTier,
          personaId: persona.id,
          actorType: actorType,
          loginAllowed: true,
          status: 'active'
        });
      }
      return Object.assign({}, baseProfile, {
        userId: 'U-PERSONA-' + persona.id,
        fullName: persona.label + ' (' + (persona.actorBadge || ('[' + actorType + ']')) + ')',
        roleId: persona.baseTier,
        personaId: persona.id,
        actorType: actorType,
        loginAllowed: actorType !== 'SYSTEM',
        status: 'active'
      });
    }

    return Object.assign({}, baseProfile, {
      personaId: rid,
      actorType: 'USER',
      loginAllowed: true,
      status: 'active'
    });
  }

  function addAudit(entry) {
    var user = getCurrentUser();
    var prevHash = (state.auditLog && state.auditLog.length > 0 && state.auditLog[0].hash)
      ? state.auditLog[0].hash
      : 'genesis';
    var row = {
      id: 'AUD-' + Date.now().toString().slice(-5) + '-' + String((state.auditLog ? state.auditLog.length : 0) % 100),
      time: nowVnTime(),
      actor: (entry && entry.actor) || user.fullName,
      actorId: (entry && entry.actorId) || user.userId,
      role: (entry && entry.role) || getCurrentRole(),
      action: (entry && entry.action) || 'SYSTEM_EVENT',
      target: (entry && entry.target) || '',
      severity: (entry && entry.severity) || 'info',
      prevHash: prevHash
    };
    row.hash = computeAuditHash(prevHash, row);
    state.auditLog.unshift(row);
    if (state.auditLog.length > MAX_AUDIT_LOG) {
      state.auditLog = state.auditLog.slice(0, MAX_AUDIT_LOG);
    }
    saveState(state);
    return clone(row);
  }

  function verifyAuditChain() {
    var list = Array.isArray(state.auditLog) ? state.auditLog : [];
    if (list.length === 0) {
      return { valid: true, checkedCount: 0, brokenIndex: -1, reason: 'Nhật ký kiểm toán trống.' };
    }
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (!row || typeof row !== 'object') {
        return { valid: false, checkedCount: i, brokenIndex: i, reason: 'Bản ghi không hợp lệ tại vị trí ' + i };
      }
      if (i + 1 < list.length) {
        var older = list[i + 1];
        if (!older || row.prevHash !== older.hash) {
          return {
            valid: false,
            checkedCount: i + 1,
            brokenIndex: i,
            reason: 'Đứt gãy liên kết prevHash tại ' + (row.id || i)
          };
        }
      }
      var recomputed = computeAuditHash(row.prevHash, row);
      if (row.hash !== recomputed) {
        return {
          valid: false,
          checkedCount: i + 1,
          brokenIndex: i,
          reason: 'Chữ ký băm không khớp tại ' + (row.id || i)
        };
      }
    }
    return {
      valid: true,
      checkedCount: list.length,
      brokenIndex: -1,
      reason: 'Toàn vẹn chuỗi băm (' + list.length + ' bản ghi).'
    };
  }

  // Kiểm tra trạng thái khóa/xóa tài khoản trước mọi hàm ghi
  function assertActorWritable(opName) {
    var user = getCurrentUser();
    var acc = findAccountForPersona(user.personaId, user.roleId);
    if (acc && (acc.status === 'locked' || acc.status === 'deleted')) {
      addAudit({
        actor: acc.fullName,
        actorId: acc.userId,
        role: acc.roleId,
        action: 'BLOCKED_LOCKED_ACCOUNT',
        target: (opName || 'WRITE_OP') + ' · ' + acc.userId + ' (' + acc.status + ')',
        severity: 'warn'
      });
      return {
        ok: false,
        code: 'ACCOUNT_LOCKED',
        error: 'Tài khoản (' + acc.fullName + ') đang ở trạng thái ' + (acc.status === 'deleted' ? 'đã thu hồi' : 'bị khóa') + '; mọi thao tác ghi đã bị chặn tức thì.',
        message: 'Tài khoản đã bị khóa hoặc thu hồi quyền hiệu lực ngay.'
      };
    }
    return null;
  }

  function recordTelemetry(op, ok) {
    if (root.WIKI_SCALE && root.WIKI_SCALE.Telemetry && typeof root.WIKI_SCALE.Telemetry.recordLatency === 'function') {
      root.WIKI_SCALE.Telemetry.recordLatency(op, 3.2, ok !== false);
    }
  }

  function findIdempotencyRecord(opName, key) {
    var k = String(key || '').trim();
    if (!k || !Array.isArray(state.idempotencyKeys)) return null;
    for (var i = 0; i < state.idempotencyKeys.length; i++) {
      var item = state.idempotencyKeys[i];
      if (item && item.key === k && item.op === opName) {
        return item;
      }
    }
    return null;
  }

  function recordIdempotencyKey(opName, key, targetId) {
    var k = String(key || '').trim();
    if (!k) return;
    if (!Array.isArray(state.idempotencyKeys)) state.idempotencyKeys = [];
    state.idempotencyKeys.unshift({
      key: k,
      op: opName,
      obsId: targetId,
      targetId: targetId,
      at: nowIso()
    });
    if (state.idempotencyKeys.length > MAX_IDEMPOTENCY_KEYS) {
      state.idempotencyKeys = state.idempotencyKeys.slice(0, MAX_IDEMPOTENCY_KEYS);
    }
  }

  function pushNotification(notif) {
    var row = {
      id: 'NTF-' + Date.now().toString().slice(-5) + '-' + genRandomToken(2),
      title: (notif && notif.title) || 'Thông báo hệ thống',
      msg: (notif && notif.msg) || '',
      type: (notif && notif.type) || 'info',
      read: false,
      at: nowVnTime()
    };
    state.notifications.unshift(row);
    if (state.notifications.length > 50) state.notifications = state.notifications.slice(0, 50);
    saveState(state);
    return clone(row);
  }

  function isAdminOrDirectorUser(user) {
    if (!user) return false;
    return user.actorType !== 'SYSTEM' && (user.roleId === 'admin' || user.roleId === 'director');
  }

  function isReviewerUser(user) {
    if (!user) return false;
    return user.actorType !== 'SYSTEM' && (user.roleId === 'expert' || user.roleId === 'admin' || user.roleId === 'director');
  }

  // =========================================================================
  // 5. R1 — CRUD Tài khoản, 41 Vai trò, Riêng tư & Bảo mật
  // =========================================================================
  function listAccounts(filter) {
    var f = filter || {};
    var list = Array.isArray(state.accounts) ? state.accounts : [];
    var q = foldText(f.q || '');
    return clone(list.filter(function (acc) {
      if (f.actorType && f.actorType !== 'all' && acc.actorType !== f.actorType) return false;
      if (f.status && f.status !== 'all' && acc.status !== f.status) return false;
      if (f.roleId && f.roleId !== 'all' && acc.roleId !== f.roleId && acc.personaId !== f.roleId) return false;
      if (q) {
        var hay = foldText([acc.userId, acc.fullName, acc.email, acc.personaId, acc.title, acc.station, acc.regionScope].join(' '));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }));
  }

  function getAccount(userId) {
    var id = String(userId || '').trim();
    var found = (state.accounts || []).find(function (a) { return a.userId === id || a.personaId === id; });
    return found ? clone(found) : null;
  }

  function resolveRoleCatalogItem(personaOrRoleId) {
    var key = String(personaOrRoleId || 'member').trim().toLowerCase();
    var catalog = (root.WIKI_ROLES && Array.isArray(root.WIKI_ROLES.ROLE_CATALOG)) ? root.WIKI_ROLES.ROLE_CATALOG : [];
    for (var i = 0; i < catalog.length; i++) {
      if (catalog[i].id === key) return catalog[i];
    }
    if (root.WIKI_ROLES && typeof root.WIKI_ROLES.getPersona === 'function') {
      return root.WIKI_ROLES.getPersona(key);
    }
    return { id: key, label: key, baseTier: 'member', actorType: 'USER', groupId: 'public_users' };
  }

  function createAccount(payload) {
    var blocked = assertActorWritable('createAccount');
    if (blocked) return blocked;

    var actor = getCurrentUser();
    if (!isAdminOrDirectorUser(actor)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng (USER) mới được tạo tài khoản.' };
    }
    var data = payload || {};
    var fullName = String(data.fullName || '').trim();
    var email = String(data.email || '').trim().toLowerCase();
    if (!fullName || !email || email.indexOf('@') === -1) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Họ tên và email hợp lệ là bắt buộc.' };
    }
    if (state.accounts.some(function (a) { return String(a.email || '').toLowerCase() === email && a.status !== 'deleted'; })) {
      return { ok: false, code: 'DUPLICATE_EMAIL', error: 'Email đã tồn tại trong danh sách tài khoản.' };
    }

    var roleMeta = resolveRoleCatalogItem(data.personaId || data.roleId || 'member');
    if (roleMeta.baseTier === 'director' && actor.roleId !== 'director') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Viện trưởng mới được cấp vai trò Viện trưởng (director).' };
    }

    var isSystem = roleMeta.actorType === 'SYSTEM';
    var uid = String(data.userId || '').trim() || ((isSystem ? 'U-SYS-' : 'U-ACC-') + Date.now().toString().slice(-5));
    var now = nowIso().slice(0, 10);
    var rec = {
      userId: uid,
      fullName: fullName.slice(0, 120),
      email: email.slice(0, 120),
      personaId: roleMeta.id,
      roleId: roleMeta.baseTier,
      actorType: roleMeta.actorType,
      loginAllowed: !isSystem,
      groupId: roleMeta.groupId || 'public_users',
      title: String(data.title || roleMeta.label || 'Thành viên').slice(0, 120),
      station: String(data.station || 'Trạm nghiên cứu ĐBSCL').slice(0, 120),
      regionScope: String(data.regionScope || 'Toàn ĐBSCL (13 tỉnh)').slice(0, 160),
      taxonScope: String(data.taxonScope || 'Theo phân công').slice(0, 160),
      coordPolicy: isSystem ? 'Bị chặn xem tọa độ nhạy cảm (BR-02)' : String(data.coordPolicy || ('Theo bậc ' + roleMeta.baseTier)),
      delegationExpiry: String(data.delegationExpiry || '2027-12-31').slice(0, 60),
      coiDeclared: Boolean(data.coiDeclared),
      status: data.status === 'pending_verify' ? 'pending_verify' : 'active',
      mfaEnabled: !isSystem && !!data.mfaEnabled,
      passkeys: [],
      securityStamp: 1,
      createdAt: now,
      updatedAt: now
    };
    state.accounts.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_ACCOUNT', target: rec.userId + ' · ' + rec.fullName + ' [' + rec.actorType + ':' + rec.personaId + ']' });
    recordTelemetry('createAccount', true);
    emitStoreChange('createAccount', { account: rec });
    return { ok: true, account: clone(rec) };
  }

  function updateAccount(userId, patch) {
    var blocked = assertActorWritable('updateAccount');
    if (blocked) return blocked;

    var actor = getCurrentUser();
    if (!isAdminOrDirectorUser(actor)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng (USER) mới được sửa tài khoản.' };
    }
    var id = String(userId || '').trim();
    var target = state.accounts.find(function (a) { return a.userId === id; });
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tài khoản ' + id };
    }
    var p = patch || {};
    if (p.personaId || p.roleId) {
      var roleMeta = resolveRoleCatalogItem(p.personaId || p.roleId);
      if (roleMeta.baseTier === 'director' && actor.roleId !== 'director') {
        return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Viện trưởng mới được nâng cấp lên vai trò Viện trưởng.' };
      }
      target.personaId = roleMeta.id;
      target.roleId = roleMeta.baseTier;
      target.actorType = roleMeta.actorType;
      target.loginAllowed = roleMeta.actorType !== 'SYSTEM';
      target.groupId = roleMeta.groupId || target.groupId;
    }
    if (p.fullName !== undefined && String(p.fullName).trim()) target.fullName = String(p.fullName).trim().slice(0, 120);
    if (p.email !== undefined && String(p.email).trim()) target.email = String(p.email).trim().toLowerCase().slice(0, 120);
    if (p.title !== undefined) target.title = String(p.title).trim().slice(0, 120);
    if (p.station !== undefined) target.station = String(p.station).trim().slice(0, 120);
    if (p.regionScope !== undefined) target.regionScope = String(p.regionScope).trim().slice(0, 160);
    if (p.taxonScope !== undefined) target.taxonScope = String(p.taxonScope).trim().slice(0, 160);
    if (p.coordPolicy !== undefined) target.coordPolicy = String(p.coordPolicy).trim().slice(0, 160);
    if (p.delegationExpiry !== undefined) target.delegationExpiry = String(p.delegationExpiry).trim().slice(0, 60);
    if (p.coiDeclared !== undefined) target.coiDeclared = !!p.coiDeclared;
    target.updatedAt = nowIso().slice(0, 10);

    saveState(state, true);
    addAudit({ action: 'UPDATE_ACCOUNT', target: target.userId + ' → ' + target.personaId + ' (' + target.regionScope + ')' });
    recordTelemetry('updateAccount', true);
    emitStoreChange('updateAccount', { account: target });
    return { ok: true, account: clone(target) };
  }

  function setAccountStatus(userId, nextStatus, reason) {
    var blocked = assertActorWritable('setAccountStatus');
    if (blocked) return blocked;

    var actor = getCurrentUser();
    if (!isAdminOrDirectorUser(actor)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền thay đổi trạng thái tài khoản.' };
    }
    var stVal = String(nextStatus || '').trim();
    if (['active', 'pending_verify', 'locked', 'deleted'].indexOf(stVal) === -1) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Trạng thái không hợp lệ.' };
    }
    var target = state.accounts.find(function (a) { return a.userId === userId; });
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tài khoản.' };
    }
    // Bảo vệ tài khoản Viện trưởng gốc cuối cùng khỏi bị khóa/xóa
    if (target.userId === 'U-DIR-001' && (stVal === 'locked' || stVal === 'deleted')) {
      return { ok: false, code: 'PROTECTED_ACCOUNT', error: 'Không thể khóa hoặc xóa tài khoản Viện trưởng gốc (U-DIR-001).' };
    }
    target.status = stVal;
    target.securityStamp = (Number(target.securityStamp) || 1) + 1;
    target.updatedAt = nowIso().slice(0, 10);

    saveState(state, true);
    var actionName = stVal === 'locked' ? 'LOCK_ACCOUNT' : (stVal === 'deleted' ? 'DELETE_ACCOUNT' : (stVal === 'active' ? 'ACTIVATE_ACCOUNT' : 'UPDATE_ACCOUNT_STATUS'));
    addAudit({
      action: actionName,
      target: target.userId + ' (' + target.fullName + ') → ' + stVal + (reason ? ' · ' + reason : ''),
      severity: (stVal === 'locked' || stVal === 'deleted') ? 'warn' : 'info'
    });
    recordTelemetry('setAccountStatus', true);
    emitStoreChange('setAccountStatus', { account: target });
    return { ok: true, account: clone(target) };
  }

  function updateAccountSelfPrefs(patch) {
    var blocked = assertActorWritable('updateAccountSelfPrefs');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Khách công khai không có hồ sơ cá nhân để chỉnh sửa.' };
    }
    var acc = findAccountForPersona(user.personaId, user.roleId);
    var p = patch || {};
    if (acc) {
      if (p.fullName !== undefined && String(p.fullName).trim()) acc.fullName = String(p.fullName).trim().slice(0, 120);
      if (p.email !== undefined && String(p.email).trim()) acc.email = String(p.email).trim().toLowerCase().slice(0, 120);
      if (p.station !== undefined) acc.station = String(p.station).trim().slice(0, 120);
      if (p.regionScope !== undefined) acc.regionScope = String(p.regionScope).trim().slice(0, 160);
      if (p.coiDeclared !== undefined) acc.coiDeclared = !!p.coiDeclared;
      acc.updatedAt = nowIso().slice(0, 10);
    }
    if (p.publicProfile !== undefined) {
      state.achievements.publicProfile = !!p.publicProfile;
    }
    saveState(state, true);
    addAudit({ action: 'UPDATE_SELF_PREFS', target: user.userId + ' cập nhật hồ sơ & riêng tư' });
    emitStoreChange('updateAccountSelfPrefs', { account: acc ? clone(acc) : null });
    return { ok: true, account: acc ? clone(acc) : getCurrentUser(), publicProfile: state.achievements.publicProfile };
  }

  function exportPersonalData() {
    var user = getCurrentUser();
    var acc = findAccountForPersona(user.personaId, user.roleId);
    var payload = {
      exportedAt: nowIso(),
      legalBasis: 'Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân',
      profile: acc ? clone(acc) : clone(user),
      observations: clone((state.observations || []).filter(function (o) { return o.submittedBy === user.userId; })),
      fieldNotes: clone(state.fieldNotes || []),
      watchlist: clone(state.watchlist || []),
      savedSearches: clone((state.collections && state.collections.savedSearches) || []),
      achievements: clone(state.achievements || {}),
      notifications: clone(state.notifications || [])
    };
    addAudit({ action: 'EXPORT_PERSONAL_DATA', target: user.userId + ' trích xuất dữ liệu cá nhân JSON' });
    return { ok: true, data: payload };
  }

  function requestAccountDeactivation(reason) {
    var blocked = assertActorWritable('requestAccountDeactivation');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không áp dụng cho tài khoản Khách.' };
    }
    var acc = findAccountForPersona(user.personaId, user.roleId);
    if (!acc) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tài khoản.' };
    if (acc.userId === 'U-DIR-001') {
      return { ok: false, code: 'PROTECTED_ACCOUNT', error: 'Tài khoản Viện trưởng gốc không thể tự hủy kích hoạt.' };
    }
    acc.status = 'locked';
    acc.securityStamp = (Number(acc.securityStamp) || 1) + 1;
    acc.updatedAt = nowIso().slice(0, 10);
    saveState(state, true);
    addAudit({
      action: 'SELF_DEACTIVATE_ACCOUNT',
      target: acc.userId + (reason ? ' — ' + String(reason).slice(0, 120) : ''),
      severity: 'warn'
    });
    emitStoreChange('requestAccountDeactivation', { account: acc });
    return { ok: true, account: clone(acc) };
  }

  function managePasskey(action, payload) {
    var blocked = assertActorWritable('managePasskey');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Cần đăng nhập để quản lý Passkey.' };
    }
    var data = payload || {};
    var act = String(action || 'add');
    if (!Array.isArray(state.passkeys)) state.passkeys = [];

    if (act === 'add') {
      var item = {
        id: 'PK-' + Date.now().toString().slice(-5),
        name: String(data.name || ('Passkey · Thiết bị #' + (state.passkeys.length + 1))).trim().slice(0, 80),
        added: nowIso().slice(0, 10),
        lastUsed: 'Vừa thêm'
      };
      state.passkeys.unshift(item);
      var acc = findAccountForPersona(user.personaId, user.roleId);
      if (acc) {
        if (!Array.isArray(acc.passkeys)) acc.passkeys = [];
        acc.passkeys.unshift(clone(item));
      }
      saveState(state, true);
      addAudit({ action: 'ADD_PASSKEY', target: item.name });
      emitStoreChange('managePasskey');
      return { ok: true, passkey: clone(item), passkeys: clone(state.passkeys) };
    }

    if (act === 'rename') {
      var pk = state.passkeys.find(function (p) { return p.id === data.id; });
      if (!pk) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy Passkey.' };
      pk.name = String(data.name || pk.name).trim().slice(0, 80);
      saveState(state, true);
      addAudit({ action: 'RENAME_PASSKEY', target: pk.id + ' → ' + pk.name });
      emitStoreChange('managePasskey');
      return { ok: true, passkey: clone(pk), passkeys: clone(state.passkeys) };
    }

    if (act === 'remove') {
      var beforeLen = state.passkeys.length;
      state.passkeys = state.passkeys.filter(function (p) { return p.id !== data.id; });
      if (state.passkeys.length === beforeLen) {
        return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy Passkey để gỡ.' };
      }
      saveState(state, true);
      addAudit({ action: 'REMOVE_PASSKEY', target: String(data.id || ''), severity: 'warn' });
      emitStoreChange('managePasskey');
      return { ok: true, passkeys: clone(state.passkeys) };
    }

    return { ok: false, code: 'VALIDATION_ERROR', error: 'Hành động Passkey không hợp lệ.' };
  }

  function setTotpEnabled(enabled) {
    var blocked = assertActorWritable('setTotpEnabled');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Cần đăng nhập để cấu hình 2FA TOTP.' };
    }
    state.totpEnabled = !!enabled;
    var acc = findAccountForPersona(user.personaId, user.roleId);
    if (acc) acc.mfaEnabled = state.totpEnabled;
    if (state.totpEnabled && (!Array.isArray(state.recoveryCodes) || state.recoveryCodes.length === 0)) {
      state.recoveryCodes = generateRecoveryCodesList();
    }
    saveState(state, true);
    addAudit({ action: state.totpEnabled ? 'ENABLE_TOTP_2FA' : 'DISABLE_TOTP_2FA', target: user.userId });
    emitStoreChange('setTotpEnabled');
    return { ok: true, totpEnabled: state.totpEnabled, recoveryCodes: clone(state.recoveryCodes) };
  }

  function regenerateRecoveryCodes() {
    var blocked = assertActorWritable('regenerateRecoveryCodes');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Cần đăng nhập để tái sinh mã dự phòng.' };
    }
    state.recoveryCodes = generateRecoveryCodesList();
    saveState(state, true);
    addAudit({ action: 'REGENERATE_RECOVERY_CODES', target: user.userId + ' (8 mã mới)' });
    emitStoreChange('regenerateRecoveryCodes');
    return { ok: true, codesOnce: clone(state.recoveryCodes) };
  }

  // =========================================================================
  // 6. R2-A — Thực thể Loài, Thực vật, Bệnh hại & Cây phân loại
  // =========================================================================
  function getVisibleSpecies(roleOverride, opts) {
    var role = roleOverride || getCurrentRole();
    var tier = (root.WIKI_ROLES && typeof root.WIKI_ROLES.normalizeRole === 'function')
      ? root.WIKI_ROLES.normalizeRole(role)
      : role;
    var includeArchived = !!(opts && opts.includeArchived);
    var baseList = Array.isArray(root.WIKI_SPECIES) ? clone(root.WIKI_SPECIES) : [];
    var byId = Object.create(null);
    var ordered = [];

    baseList.forEach(function (sp) {
      if (!sp || !sp.id) return;
      sp.status = sp.status || 'DaDuyet';
      byId[sp.id] = sp;
      ordered.push(sp);
    });

    var customList = Array.isArray(state.speciesCatalog) ? state.speciesCatalog : [];
    customList.forEach(function (item) {
      if (!item || !item.id) return;
      var archived = isArchivedStatus(item.status);
      if (archived && !includeArchived) {
        if (byId[item.id]) {
          // Ẩn khỏi danh sách đang hoạt động nếu bản ghi gốc đã bị đánh dấu Lưu trữ
          byId[item.id]._archived = true;
        }
        return;
      }
      var approved = isApprovedStatus(item.status);
      if (tier === 'guest' && !approved) {
        // BR-02: Khách công khai chỉ thấy bản Đã duyệt (nếu loài gốc có sẵn thì giữ nguyên bản gốc đã duyệt)
        return;
      }
      if (byId[item.id]) {
        // Nếu đã có trong danh sách gốc: chỉ ghi đè khi đã duyệt hoặc người dùng có quyền xem bản sửa
        if (approved || tier !== 'guest') {
          Object.assign(byId[item.id], clone(item));
        }
      } else {
        var copy = clone(item);
        byId[copy.id] = copy;
        ordered.unshift(copy);
      }
    });

    return clone(ordered.filter(function (sp) {
      if (!includeArchived && (sp._archived || isArchivedStatus(sp.status))) return false;
      if (tier === 'guest') return isApprovedStatus(sp.status || 'DaDuyet');
      return true;
    }));
  }

  function upsertSpeciesEntity(payload) {
    var blocked = assertActorWritable('upsertSpeciesEntity');
    if (blocked) return blocked;

    var data = payload || {};
    if (data.idempotencyKey) {
      var dup = findIdempotencyRecord('upsertSpeciesEntity', data.idempotencyKey);
      if (dup) {
        var existingSp = state.speciesCatalog.find(function (s) { return s.id === dup.targetId; });
        if (existingSp) return { ok: true, deduplicated: true, entity: clone(existingSp) };
      }
    }

    var role = getCurrentRole();
    if (role === 'guest') {
      return { ok: false, code: 'BR-02', error: 'Khách công khai không thể thêm hoặc chỉnh sửa hồ sơ loài.' };
    }
    var user = getCurrentUser();

    // Kiểm tra hợp lệ qua DarwinCore.validateSpeciesInput nếu có
    if (root.WIKI_SCALE && root.WIKI_SCALE.DarwinCore && typeof root.WIKI_SCALE.DarwinCore.validateSpeciesInput === 'function') {
      var vRes = root.WIKI_SCALE.DarwinCore.validateSpeciesInput(data);
      if (!vRes.ok) {
        return { ok: false, code: 'VALIDATION_ERROR', error: vRes.errors.join(' '), errors: vRes.errors };
      }
    } else if (!String(data.name || '').trim() || !String(data.latin || '').trim()) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Tên tiếng Việt và tên khoa học Latin là bắt buộc.' };
    }

    var group = data.group || (data.kind === 'plant' ? 'plant' : (data.kind === 'disease' ? 'disease' : 'insect'));
    var kind = data.kind || (group === 'plant' ? 'plant' : (group === 'disease' ? 'disease' : 'species'));
    var rawId = String(data.id || '').trim();
    var isNew = !rawId || rawId === 'new';
    var baseSlug = foldText(data.name || data.latin).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'loai';
    var entityId = isNew ? (baseSlug + '-' + Date.now().toString().slice(-4)) : rawId;

    var baseOrigin = (root.WIKI_SPECIES || []).find(function (s) { return s.id === entityId; }) || null;
    var existingIdx = state.speciesCatalog.findIndex(function (s) { return s.id === entityId; });
    var beforeSnap = existingIdx !== -1 ? clone(state.speciesCatalog[existingIdx]) : (baseOrigin ? clone(baseOrigin) : null);

    var status = data.asDraft ? 'Nhap' : 'ChoDuyet1';
    var tagMap = { insect: 'Côn trùng', plant: 'Thực vật', disease: 'Bệnh lý', animal: 'Động vật' };
    var iconMap = { insect: 'bug_report', plant: 'eco', disease: 'coronavirus', animal: 'pets' };

    var entity = Object.assign({}, beforeSnap || {}, {
      id: entityId,
      code: data.code || (beforeSnap && beforeSnap.code) || ('DBSCL-' + Date.now().toString().slice(-4)),
      kind: kind,
      name: String(data.name).trim().slice(0, 140),
      latin: String(data.latin).trim().slice(0, 160),
      group: group,
      tag: data.tag || (beforeSnap && beforeSnap.tag) || tagMap[group] || 'Sinh vật',
      icon: data.icon || (beforeSnap && beforeSnap.icon) || iconMap[group] || 'eco',
      order: String(data.order || (beforeSnap && beforeSnap.order) || 'Đang cập nhật').slice(0, 120),
      family: String(data.family || (beforeSnap && beforeSnap.family) || 'Đang cập nhật').slice(0, 120),
      genus: String(data.genus || String(data.latin).trim().split(/\s+/)[0] || 'Unknown').slice(0, 120),
      iucn: data.iucn || (beforeSnap && beforeSnap.iucn) || 'NE',
      provinces: Array.isArray(data.provinces) && data.provinces.length ? data.provinces.slice() : ((beforeSnap && beforeSnap.provinces) || ['Cần Thơ']),
      seasons: Array.isArray(data.seasons) && data.seasons.length ? data.seasons.slice() : ((beforeSnap && beforeSnap.seasons) || ['Quanh năm']),
      habitat: String(data.habitat || (beforeSnap && beforeSnap.habitat) || 'Đồng bằng sông Cửu Long').slice(0, 200),
      role: String(data.role || (beforeSnap && beforeSnap.role) || 'Hồ sơ bổ sung').slice(0, 160),
      desc: String(data.desc || (beforeSnap && beforeSnap.desc) || '').slice(0, 800),
      morphology: String(data.morphology || (beforeSnap && beforeSnap.morphology) || '').slice(0, 800),
      ecology: String(data.ecology || (beforeSnap && beforeSnap.ecology) || '').slice(0, 800),
      doi: String(data.doi || (beforeSnap && beforeSnap.doi) || '10.5281/zenodo.1048291').slice(0, 160),
      image: safeUrl(data.image) || (beforeSnap && beforeSnap.image) || 'assets/logo-mark.png',
      records: Number(data.records || (beforeSnap && beforeSnap.records) || 1),
      status: status,
      submittedBy: user.userId,
      submittedByName: user.fullName,
      reviewer1: null,
      reviewer1Id: null,
      reviewer2: null,
      reviewer2Id: null,
      version: ((beforeSnap && Number(beforeSnap.version)) || 0) + 1,
      updatedAt: nowIso()
    });

    if (existingIdx !== -1) {
      state.speciesCatalog[existingIdx] = entity;
    } else {
      state.speciesCatalog.unshift(entity);
    }

    var rev = {
      id: 'REV-' + Date.now().toString().slice(-6) + '-' + genRandomToken(2),
      targetId: entity.id,
      kind: kind,
      before: beforeSnap,
      after: clone(entity),
      reason: String(data.reason || (isNew ? 'Tạo mới hồ sơ thực thể sinh học' : 'Cập nhật nội dung chuyên môn')).slice(0, 400),
      doiRef: entity.doi,
      status: status,
      submittedBy: user.userId,
      submittedByName: user.fullName,
      reviewer1: null,
      reviewer1Id: null,
      reviewer2: null,
      reviewer2Id: null,
      createdAt: nowIso()
    };
    state.speciesRevisions.unshift(rev);

    if (data.idempotencyKey) {
      recordIdempotencyKey('upsertSpeciesEntity', data.idempotencyKey, entity.id);
    }

    saveState(state, true);
    addAudit({
      action: status === 'Nhap' ? 'SAVE_SPECIES_DRAFT' : 'SUBMIT_SPECIES_4EYES',
      target: entity.code + ' · ' + entity.name + ' (' + kind + ')'
    });
    pushNotification({
      title: (status === 'Nhap' ? 'Đã lưu nháp hồ sơ ' : 'Đã gửi duyệt 4 mắt: ') + entity.name,
      msg: 'Phiên bản v' + entity.version + ' (' + getStatusLabel(status) + ').',
      type: 'info'
    });
    recordTelemetry('upsertSpeciesEntity', true);
    emitStoreChange('upsertSpeciesEntity', { entity: entity, revision: rev });
    return { ok: true, entity: clone(entity), revision: clone(rev) };
  }

  function reviewSpeciesEntity(idOrRevId, decision) {
    var blocked = assertActorWritable('reviewSpeciesEntity');
    if (blocked) return blocked;

    var dec = decision || {};
    if (dec.idempotencyKey) {
      var dup = findIdempotencyRecord('reviewSpeciesEntity', dec.idempotencyKey);
      if (dup) {
        var existingSp = state.speciesCatalog.find(function (s) { return s.id === dup.targetId; });
        if (existingSp) return { ok: true, deduplicated: true, entity: clone(existingSp) };
      }
    }

    var user = getCurrentUser();
    if (user.actorType === 'SYSTEM') {
      addAudit({ action: 'BR06_SYSTEM_REVIEW_BLOCKED', target: String(idOrRevId || ''), severity: 'warn' });
      return { ok: false, code: 'BR-06', error: 'Tài khoản SYSTEM không được phép kiểm duyệt chuyên môn theo BR-06.' };
    }
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia, Quản trị viên hoặc Viện trưởng mới được duyệt hồ sơ loài.' };
    }

    var key = String(idOrRevId || '').trim();
    var rev = state.speciesRevisions.find(function (r) { return r.id === key || r.targetId === key; });
    var ent = state.speciesCatalog.find(function (s) { return s.id === key || (rev && s.id === rev.targetId); });
    var targetObj = rev || ent;
    if (!targetObj) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy đề xuất hồ sơ loài/thực vật/bệnh hại.' };
    }

    // BR-06: Cấm tự duyệt bài mình tạo cho MỌI vai trò kể cả director
    if (targetObj.submittedBy === user.userId) {
      addAudit({ action: 'BR06_SELF_APPROVAL_BLOCKED', target: key + ' (' + user.fullName + ')', severity: 'warn' });
      return {
        ok: false,
        code: 'BR-06',
        error: 'Chặn bởi BR-06 (4 mắt): Không được tự duyệt đề xuất do chính bạn (' + user.fullName + ') tạo!'
      };
    }

    var approve = !(dec.approve === false);
    var needInfo = dec.needInfo === true || dec.action === 'need_info';
    var note = String(dec.note || '').trim();

    if (needInfo || !approve) {
      var nextFailStatus = needInfo ? 'ChoDuyetLai' : 'TuChoi';
      if (rev) {
        rev.status = nextFailStatus;
        rev.reviewNote = note || 'Cần bổ sung dẫn chứng khoa học / tài liệu DOI.';
      }
      if (ent) {
        ent.status = nextFailStatus;
        ent.reviewNote = note || 'Cần bổ sung dẫn chứng khoa học / tài liệu DOI.';
      }
      if (dec.idempotencyKey) recordIdempotencyKey('reviewSpeciesEntity', dec.idempotencyKey, ent ? ent.id : key);
      saveState(state, true);
      addAudit({
        action: needInfo ? 'SPECIES_NEED_INFO' : 'REJECT_SPECIES',
        target: (ent ? ent.name : key) + (note ? ' — ' + note : ''),
        severity: 'warn'
      });
      emitStoreChange('reviewSpeciesEntity', { entity: ent, revision: rev });
      return { ok: true, entity: ent ? clone(ent) : null, revision: rev ? clone(rev) : null };
    }

    if (targetObj.status === 'Nhap' || targetObj.status === 'ChoDuyet1' || targetObj.status === 'ChoDuyetLai') {
      if (rev) {
        rev.status = 'ChoDuyet2';
        rev.reviewer1 = user.fullName;
        rev.reviewer1Id = user.userId;
      }
      if (ent) {
        ent.status = 'ChoDuyet2';
        ent.reviewer1 = user.fullName;
        ent.reviewer1Id = user.userId;
      }
      if (dec.idempotencyKey) recordIdempotencyKey('reviewSpeciesEntity', dec.idempotencyKey, ent ? ent.id : key);
      saveState(state, true);
      addAudit({ action: 'SPECIES_REVIEW_STAGE_1', target: (ent ? ent.name : key) + ' → ChoDuyet2' });
      pushNotification({ title: 'Hoàn tất duyệt loài bước 1', msg: (ent ? ent.name : key) + ' đã chuyển sang hàng đợi vòng 2.', type: 'info' });
    } else if (targetObj.status === 'ChoDuyet2') {
      // BR-06: Cấm người duyệt vòng 2 trùng người duyệt vòng 1
      if (targetObj.reviewer1Id === user.userId) {
        addAudit({ action: 'BR06_SAME_REVIEWER_BLOCKED', target: key + ' (' + user.fullName + ')', severity: 'warn' });
        return {
          ok: false,
          code: 'BR-06',
          error: 'Chặn bởi BR-06: Người duyệt vòng 2 phải khác người duyệt vòng 1 (' + (targetObj.reviewer1 || targetObj.reviewer1Id) + ').'
        };
      }
      if (rev) {
        rev.status = 'DaDuyet';
        rev.reviewer2 = user.fullName;
        rev.reviewer2Id = user.userId;
        if (rev.after) rev.after.status = 'DaDuyet';
      }
      if (ent) {
        ent.status = 'DaDuyet';
        ent.reviewer2 = user.fullName;
        ent.reviewer2Id = user.userId;
        ent.updatedAt = nowIso();
      } else if (rev && rev.after) {
        var approvedCopy = clone(rev.after);
        approvedCopy.status = 'DaDuyet';
        state.speciesCatalog.unshift(approvedCopy);
        ent = approvedCopy;
      }

      var spIdForLedger = ent ? ent.id : key;
      var eventKey = 'species:approved:' + spIdForLedger;
      if (!state.achievements.pointLedger.some(function (l) { return l.eventKey === eventKey; })) {
        state.achievements.points += 10;
        state.achievements.approvedTaxaCount += 1;
        state.achievements.tier = computeTier(state.achievements.points);
        state.achievements.badges = computeBadges(state.achievements.points);
        state.achievements.pointLedger.unshift({
          eventKey: eventKey,
          source: 'Hồ sơ loài ' + (ent ? ent.name : key),
          rank: 'Loài',
          points: 10,
          at: nowIso().slice(0, 10)
        });
      }
      if (dec.idempotencyKey) recordIdempotencyKey('reviewSpeciesEntity', dec.idempotencyKey, spIdForLedger);
      saveState(state, true);

      // Làm mới cây phân loại & đồ thị LCA khi loài mới được duyệt
      if (root.WIKI_SCALE && root.WIKI_SCALE.TaxonGraph && typeof root.WIKI_SCALE.TaxonGraph.invalidate === 'function') {
        root.WIKI_SCALE.TaxonGraph.invalidate();
      }
      addAudit({ action: 'SPECIES_APPROVE_4EYES', target: (ent ? ent.name : key) + ' → DaDuyet (+10đ)' });
      pushNotification({ title: 'Xuất bản công khai loài (BR-02)', msg: (ent ? ent.name : key) + ' đã qua duyệt 4 mắt.', type: 'success' });
    }

    recordTelemetry('reviewSpeciesEntity', true);
    emitStoreChange('reviewSpeciesEntity', { entity: ent, revision: rev });
    return { ok: true, entity: ent ? clone(ent) : null, revision: rev ? clone(rev) : null };
  }

  function deleteOrArchiveSpeciesEntity(id, hardDeleteIfDraft) {
    var blocked = assertActorWritable('deleteOrArchiveSpeciesEntity');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var sid = String(id || '').trim();
    var idx = state.speciesCatalog.findIndex(function (s) { return s.id === sid; });
    var revIdx = state.speciesRevisions.findIndex(function (r) { return r.id === sid || r.targetId === sid; });
    var ent = idx !== -1 ? state.speciesCatalog[idx] : null;
    var rev = revIdx !== -1 ? state.speciesRevisions[revIdx] : null;

    var isOwnerDraft = ent && ent.status === 'Nhap' && ent.submittedBy === user.userId;
    if ((hardDeleteIfDraft || isOwnerDraft) && ent && ent.status === 'Nhap' && (isOwnerDraft || isAdminOrDirectorUser(user))) {
      state.speciesCatalog.splice(idx, 1);
      state.speciesRevisions = state.speciesRevisions.filter(function (r) { return r.targetId !== sid && r.id !== sid; });
      saveState(state, true);
      addAudit({ action: 'DELETE_SPECIES_DRAFT', target: ent.name + ' (' + sid + ')' });
      emitStoreChange('deleteOrArchiveSpeciesEntity', { id: sid, deleted: true });
      return { ok: true, deleted: true, id: sid };
    }

    var isOwnerProposal = ent && ent.submittedBy === user.userId && ['Nhap', 'ChoDuyet1', 'ChoDuyetLai', 'TuChoi'].indexOf(ent.status) !== -1;
    if (!isReviewerUser(user) && !isOwnerProposal) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ tác giả bản đề xuất, chuyên gia, quản trị viên hoặc viện trưởng mới được lưu trữ hồ sơ loài.' };
    }

    if (ent) {
      ent.status = 'Archived';
      ent.updatedAt = nowIso();
    } else {
      var baseSp = (root.WIKI_SPECIES || []).find(function (s) { return s.id === sid; });
      if (!baseSp && !rev) {
        return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy hồ sơ loài để lưu trữ.' };
      }
      if (baseSp) {
        var archivedCopy = clone(baseSp);
        archivedCopy.status = 'Archived';
        archivedCopy.updatedAt = nowIso();
        state.speciesCatalog.unshift(archivedCopy);
      }
    }
    if (rev) rev.status = 'Archived';

    saveState(state, true);
    if (root.WIKI_SCALE && root.WIKI_SCALE.TaxonGraph && typeof root.WIKI_SCALE.TaxonGraph.invalidate === 'function') {
      root.WIKI_SCALE.TaxonGraph.invalidate();
    }
    addAudit({ action: 'ARCHIVE_SPECIES_ENTITY', target: sid, severity: 'warn' });
    emitStoreChange('deleteOrArchiveSpeciesEntity', { id: sid, archived: true });
    return { ok: true, archived: true, id: sid };
  }

  function upsertTaxonChange(payload) {
    var blocked = assertActorWritable('upsertTaxonChange');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'BR-02', error: 'Khách công khai không thể chỉnh sửa cây phân loại.' };
    }
    var data = payload || {};
    var kind = String(data.kind || 'synonym');

    if (kind === 'synonym') {
      var synName = String(data.synonymName || '').trim();
      var spId = String(data.speciesId || '').trim();
      if (!synName || !spId) {
        return { ok: false, code: 'VALIDATION_ERROR', error: 'Cần chọn loài và nhập tên đồng nghĩa.' };
      }
      var existingSyn = data.id ? state.taxonSynonyms.find(function (s) { return s.id === data.id; }) : null;
      if (existingSyn) {
        existingSyn.synonymName = synName;
        existingSyn.source = String(data.source || existingSyn.source || 'GBIF Backbone');
        existingSyn.matchStatus = String(data.matchStatus || existingSyn.matchStatus || 'Khớp');
        existingSyn.externalKey = String(data.externalKey || existingSyn.externalKey || '');
        existingSyn.status = String(data.status || existingSyn.status || 'ChoDuyet1');
        existingSyn.updatedAt = nowIso();
        saveState(state, true);
        addAudit({ action: 'UPDATE_TAXON_SYNONYM', target: spId + ' ← ' + synName });
        emitStoreChange('upsertTaxonChange', { synonym: existingSyn });
        return { ok: true, synonym: clone(existingSyn) };
      }
      var synRec = {
        id: 'SYN-' + Date.now().toString().slice(-5),
        speciesId: spId,
        speciesName: String(data.speciesName || spId),
        acceptedName: String(data.acceptedName || ''),
        synonymName: synName,
        source: String(data.source || 'GBIF Backbone'),
        matchStatus: String(data.matchStatus || 'Khớp'),
        externalKey: String(data.externalKey || ''),
        createdBy: user.userId,
        submittedBy: user.userId,
        status: isReviewerUser(user) ? 'DaDuyet' : 'ChoDuyet1',
        createdAt: nowIso().slice(0, 10),
        updatedAt: nowIso()
      };
      state.taxonSynonyms.unshift(synRec);
      saveState(state, true);
      addAudit({ action: 'CREATE_TAXON_SYNONYM', target: spId + ' ← ' + synName });
      emitStoreChange('upsertTaxonChange', { synonym: synRec });
      return { ok: true, synonym: clone(synRec) };
    }

    // MoveToGenus (BR-07: giữ nguyên speciesId) hoặc thêm TaxonNode mới
    var nodeRec = {
      id: data.id || ('TAX-' + Date.now().toString().slice(-5)),
      kind: kind,
      speciesId: String(data.speciesId || '').trim(),
      rank: String(data.rank || (kind === 'move_genus' ? 'Chi' : 'Loài')),
      name: String(data.name || '').trim(),
      latin: String(data.latin || data.newGenus || '').trim(),
      newGenus: String(data.newGenus || '').trim(),
      newFamily: String(data.newFamily || '').trim(),
      parentId: String(data.parentId || '').trim(),
      reason: String(data.reason || 'Cập nhật phân loại C17').slice(0, 300),
      status: isReviewerUser(user) ? 'DaDuyet' : 'ChoDuyet1',
      submittedBy: user.userId,
      createdAt: nowIso()
    };
    state.taxonNodes.unshift(nodeRec);
    // Nếu là MoveToGenus đã duyệt, cập nhật vào speciesCatalog để đồng bộ hiển thị & TaxonGraph
    if (kind === 'move_genus' && nodeRec.speciesId && nodeRec.newGenus && nodeRec.status === 'DaDuyet') {
      var targetSp = (root.WIKI_SPECIES || []).find(function (s) { return s.id === nodeRec.speciesId; });
      var catSp = state.speciesCatalog.find(function (s) { return s.id === nodeRec.speciesId; });
      if (catSp) {
        catSp.genus = nodeRec.newGenus;
        if (nodeRec.newFamily) catSp.family = nodeRec.newFamily;
      } else if (targetSp) {
        var copySp = clone(targetSp);
        copySp.genus = nodeRec.newGenus;
        if (nodeRec.newFamily) copySp.family = nodeRec.newFamily;
        copySp.status = 'DaDuyet';
        state.speciesCatalog.unshift(copySp);
      }
    }
    saveState(state, true);
    if (root.WIKI_SCALE && root.WIKI_SCALE.TaxonGraph && typeof root.WIKI_SCALE.TaxonGraph.invalidate === 'function') {
      root.WIKI_SCALE.TaxonGraph.invalidate();
    }
    addAudit({
      action: kind === 'move_genus' ? 'MOVE_TO_GENUS_BR07' : 'UPSERT_TAXON_NODE',
      target: (nodeRec.speciesId || nodeRec.name) + ' → ' + (nodeRec.newGenus || nodeRec.latin)
    });
    emitStoreChange('upsertTaxonChange', { taxonNode: nodeRec });
    return { ok: true, taxonNode: clone(nodeRec) };
  }

  function deleteTaxonSynonym(id) {
    var blocked = assertActorWritable('deleteTaxonSynonym');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được xóa tên đồng nghĩa.' };
    }
    var synId = String(id || '').trim();
    var before = state.taxonSynonyms.length;
    state.taxonSynonyms = state.taxonSynonyms.filter(function (s) { return s.id !== synId; });
    if (state.taxonSynonyms.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy đồng danh để xóa.' };
    }
    saveState(state, true);
    addAudit({ action: 'DELETE_TAXON_SYNONYM', target: synId, severity: 'warn' });
    emitStoreChange('deleteTaxonSynonym', { id: synId });
    return { ok: true, id: synId };
  }

  // =========================================================================
  // 7. R2-B — Quan sát thực địa SD-2, Làm mờ 5×5 km & Kiểm duyệt 4 mắt BR-06
  // =========================================================================
  function getVisibleObservations(roleOverride, opts) {
    var role = roleOverride || getCurrentRole();
    var tier = (root.WIKI_ROLES && typeof root.WIKI_ROLES.normalizeRole === 'function')
      ? root.WIKI_ROLES.normalizeRole(role)
      : role;
    var includeArchived = !!(opts && opts.includeArchived);
    var list = state.observations || [];
    return clone(list.filter(function (o) {
      if (!includeArchived && isArchivedStatus(o.status)) return false;
      if (tier === 'guest') return isApprovedStatus(o.status);
      return true;
    }));
  }

  function maskCoordinates(obs, roleOverride) {
    if (!obs) return null;
    var actor = getCurrentUser(roleOverride);
    var role = actor.roleId || roleOverride || getCurrentRole();
    var isSensitive = Boolean(obs.sensitive || obs.sensitiveBlurred || obs.iucn === 'VU' || obs.iucn === 'EN' || obs.iucn === 'CR');
    var canSeeExact = (actor.actorType !== 'SYSTEM') && (role === 'expert' || role === 'admin' || role === 'director');

    if (isSensitive && !canSeeExact) {
      var snapped = (root.WIKI_SCALE && root.WIKI_SCALE.SpatialGrid && typeof root.WIKI_SCALE.SpatialGrid.snap5km === 'function')
        ? root.WIKI_SCALE.SpatialGrid.snap5km(obs.lat, obs.lng)
        : fallbackSnap5km(obs.lat, obs.lng);
      return {
        blurred: true,
        cellId: snapped.cellId,
        lat: snapped.lat,
        lng: snapped.lng,
        uncertaintyM: Math.max(5000, toFiniteCoord(obs.uncertaintyM) || 5000),
        label: snapped.lat.toFixed(2) + '° N, ' + snapped.lng.toFixed(2) + '° E (Lưới bảo vệ 5×5 km · IUCN ' + (obs.iucn || 'VU') + ')'
      };
    }

    var rawLat = toFiniteCoord(obs.lat);
    var rawLng = toFiniteCoord(obs.lng);
    var safeLat = Number.isFinite(rawLat) ? rawLat : DEFAULT_DBSCL_LAT;
    var safeLng = Number.isFinite(rawLng) ? rawLng : DEFAULT_DBSCL_LNG;
    return {
      blurred: false,
      lat: safeLat,
      lng: safeLng,
      uncertaintyM: toFiniteCoord(obs.uncertaintyM) || 15,
      label: safeLat.toFixed(4) + '° N, ' + safeLng.toFixed(4) + '° E'
    };
  }

  function submitObservation(payload) {
    var blocked = assertActorWritable('submitObservation');
    if (blocked) return blocked;

    var data = payload || {};
    if (data.idempotencyKey) {
      var dup = findIdempotencyRecord('submitObservation', data.idempotencyKey);
      if (dup) {
        var existingObs = state.observations.find(function (o) { return o.id === dup.obsId; });
        if (existingObs) {
          return { ok: true, deduplicated: true, observation: clone(existingObs) };
        }
      }
    }

    var role = getCurrentRole();
    if (role === 'guest') {
      return { ok: false, code: 'BR-02', error: 'Khách công khai không thể gửi quan sát; hãy chuyển sang Thành viên trở lên.' };
    }
    var user = getCurrentUser();
    var allSp = getVisibleSpecies(role);
    var sp = allSp.find(function (s) { return s.id === data.speciesId; }) || (root.WIKI_SPECIES || [])[0] || {};
    var id = 'OBS-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 90 + 10);
    var isSensitive = sp.iucn === 'VU' || sp.iucn === 'EN' || sp.iucn === 'CR' || data.iucn === 'VU' || data.iucn === 'EN' || data.iucn === 'CR' || !!data.sensitive || !!data.sensitiveBlurred;
    var status = data.asDraft ? 'Nhap' : 'ChoDuyet1';
    var nLat = toFiniteCoord(data.lat);
    var nLng = toFiniteCoord(data.lng);
    var rec = {
      id: id,
      code: 'SD2-' + String(Date.now()).slice(-4),
      speciesId: data.speciesId || sp.id || 'ray-nau',
      speciesName: data.speciesName || sp.name || 'Rầy nâu',
      latin: data.latin || sp.latin || 'Nilaparvata lugens',
      iucn: data.iucn || sp.iucn || 'LC',
      province: data.province || 'Cần Thơ',
      district: data.district || 'Ninh Kiều',
      commune: data.commune || 'Xuân Khánh',
      lat: Number.isFinite(nLat) ? nLat : 10.0452,
      lng: Number.isFinite(nLng) ? nLng : 105.7469,
      uncertaintyM: isSensitive ? 5000 : (toFiniteCoord(data.uncertaintyM) || 15),
      elevationM: toFiniteCoord(data.elevationM) || 1.5,
      sensitiveBlurred: isSensitive,
      season: data.season || 'Mùa mưa',
      lifeStage: data.lifeStage || 'TrưởngThành',
      sex: data.sex || 'Không rõ',
      basisOfRecord: data.basisOfRecord || 'HumanObservation',
      individualCount: Math.max(1, Number(data.individualCount) || 1),
      observer: user.fullName,
      submittedBy: user.userId,
      submittedByName: user.fullName,
      observedAt: data.observedAt || nowIso().slice(0, 10),
      license: data.license || 'CC BY 4.0',
      imageUrl: safeUrl(data.imageUrl || ''),
      status: status,
      habitat: data.habitat || sp.habitat || 'Ruộng lúa',
      notes: String(data.notes || '').slice(0, 500),
      reviewer1: null,
      reviewer1Id: null,
      reviewer2: null,
      reviewer2Id: null
    };
    state.observations.unshift(rec);
    if (data.idempotencyKey) {
      recordIdempotencyKey('submitObservation', data.idempotencyKey, rec.id);
    }
    saveState(state, true);
    addAudit({
      action: status === 'Nhap' ? 'CREATE_OBS_DRAFT' : 'SUBMIT_OBS_4EYES',
      target: rec.code + ' (' + rec.speciesName + ' · ' + rec.province + ')'
    });
    pushNotification({
      title: status === 'Nhap' ? 'Đã lưu nháp quan sát ' + rec.code : 'Đã gửi duyệt 4 mắt: ' + rec.code,
      msg: rec.speciesName + ' tại ' + rec.province + ' (' + getStatusLabel(status) + ').',
      type: 'info'
    });
    recordTelemetry('submitObservation', true);
    emitStoreChange('submitObservation', { observation: rec });
    return { ok: true, observation: clone(rec) };
  }

  function updateObservation(obsId, patch) {
    var blocked = assertActorWritable('updateObservation');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Khách không có quyền sửa bản ghi quan sát.' };
    }
    var idx = state.observations.findIndex(function (o) { return o.id === obsId || o.code === obsId; });
    if (idx === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi quan sát.' };
    }
    var obs = state.observations[idx];
    var isOwner = obs.submittedBy === user.userId;
    var editableStatuses = ['Nhap', 'ChoDuyet1', 'ChoDuyetLai', 'TuChoi'];
    if (!isReviewerUser(user) && !(isOwner && editableStatuses.indexOf(obs.status) !== -1)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Bạn chỉ được sửa bản nháp hoặc bản chờ duyệt của chính mình.' };
    }

    var p = patch || {};
    if (p.lat !== undefined || p.lng !== undefined) {
      var testLat = p.lat !== undefined ? toFiniteCoord(p.lat) : obs.lat;
      var testLng = p.lng !== undefined ? toFiniteCoord(p.lng) : obs.lng;
      if (root.WIKI_SCALE && root.WIKI_SCALE.DarwinCore && typeof root.WIKI_SCALE.DarwinCore.validateObservationInput === 'function') {
        var vObs = root.WIKI_SCALE.DarwinCore.validateObservationInput({
          lat: testLat,
          lng: testLng,
          observedAt: p.observedAt || obs.observedAt
        });
        if (!vObs.ok) {
          return { ok: false, code: 'VALIDATION_ERROR', error: vObs.errors.join(' '), errors: vObs.errors };
        }
      }
      if (Number.isFinite(testLat)) obs.lat = testLat;
      if (Number.isFinite(testLng)) obs.lng = testLng;
    }

    if (p.speciesId) {
      var sp = getVisibleSpecies(user.roleId).find(function (s) { return s.id === p.speciesId; });
      obs.speciesId = p.speciesId;
      if (sp) {
        obs.speciesName = sp.name;
        obs.latin = sp.latin;
        obs.iucn = sp.iucn || obs.iucn;
      }
    }
    if (p.speciesName) obs.speciesName = String(p.speciesName).trim();
    if (p.province) obs.province = String(p.province).trim();
    if (p.district !== undefined) obs.district = String(p.district).trim();
    if (p.commune !== undefined) obs.commune = String(p.commune).trim();
    if (p.season) obs.season = String(p.season).trim();
    if (p.observedAt) obs.observedAt = String(p.observedAt).trim();
    if (p.habitat !== undefined) obs.habitat = String(p.habitat).trim();
    if (p.notes !== undefined) obs.notes = String(p.notes).slice(0, 500);
    if (p.individualCount !== undefined) obs.individualCount = Math.max(1, Number(p.individualCount) || 1);
    if (p.license) obs.license = String(p.license).trim();

    var isSens = obs.iucn === 'VU' || obs.iucn === 'EN' || obs.iucn === 'CR' || Boolean(p.sensitive || p.sensitiveBlurred);
    if (p.sensitive !== undefined || p.sensitiveBlurred !== undefined || p.speciesId) {
      obs.sensitiveBlurred = isSens;
      obs.uncertaintyM = isSens ? Math.max(5000, Number(obs.uncertaintyM) || 5000) : (toFiniteCoord(p.uncertaintyM) || obs.uncertaintyM || 15);
    }

    if (p.submitForReview && (obs.status === 'Nhap' || obs.status === 'ChoDuyetLai' || obs.status === 'TuChoi')) {
      obs.status = 'ChoDuyet1';
      obs.reviewer1 = null;
      obs.reviewer1Id = null;
      obs.reviewer2 = null;
      obs.reviewer2Id = null;
    } else if (isApprovedStatus(obs.status) && user.roleId !== 'director') {
      // BR-07: Sửa nội dung Đã duyệt chuyển về hàng đợi duyệt lại
      obs.status = 'ChoDuyetLai';
    }

    saveState(state, true);
    addAudit({ action: 'UPDATE_OBSERVATION', target: obs.code + ' (' + obs.speciesName + ' · ' + getStatusLabel(obs.status) + ')' });
    recordTelemetry('updateObservation', true);
    emitStoreChange('updateObservation', { observation: obs });
    return { ok: true, observation: clone(obs) };
  }

  function deleteObservation(obsId, opts) {
    var blocked = assertActorWritable('deleteObservation');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var idx = state.observations.findIndex(function (o) { return o.id === obsId || o.code === obsId; });
    if (idx === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi quan sát để xóa.' };
    }
    var obs = state.observations[idx];
    var isOwnerDraft = obs.submittedBy === user.userId && obs.status === 'Nhap';

    if (isOwnerDraft || (opts && opts.hard && isAdminOrDirectorUser(user))) {
      state.observations.splice(idx, 1);
      saveState(state, true);
      addAudit({ action: 'DELETE_OBS_DRAFT', target: obs.code + ' (' + obs.speciesName + ')', severity: 'warn' });
      emitStoreChange('deleteObservation', { id: obs.id, deleted: true });
      return { ok: true, deleted: true, id: obs.id };
    }

    var isOwnerProposal = obs.submittedBy === user.userId && ['Nhap', 'ChoDuyet1', 'ChoDuyetLai', 'TuChoi'].indexOf(obs.status) !== -1;
    if (!isAdminOrDirectorUser(user) && !isOwnerProposal) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ tác giả bản đề xuất hoặc quản trị viên/viện trưởng mới được lưu trữ bản ghi này.' };
    }

    // BR-10: Xóa mềm dữ liệu đã gửi/đã duyệt
    obs.status = 'Archived';
    saveState(state, true);
    addAudit({ action: 'ARCHIVE_OBSERVATION', target: obs.code + ' (' + obs.speciesName + ')', severity: 'warn' });
    emitStoreChange('deleteObservation', { id: obs.id, archived: true });
    return { ok: true, archived: true, id: obs.id };
  }

  function reviewObservation(obsId, decision) {
    var blocked = assertActorWritable('reviewObservation');
    if (blocked) return blocked;

    var dec = decision || {};
    if (dec.idempotencyKey) {
      var dup = findIdempotencyRecord('reviewObservation', dec.idempotencyKey);
      if (dup) {
        var existingObs = state.observations.find(function (o) { return o.id === dup.obsId || o.code === dup.obsId; });
        if (existingObs) {
          return { ok: true, deduplicated: true, observation: clone(existingObs) };
        }
      }
    }

    var role = getCurrentRole();
    var user = getCurrentUser();

    // BR-06: Chặn cứng mọi vai trò SYSTEM không được phép kiểm duyệt chuyên môn
    if (user.actorType === 'SYSTEM') {
      addAudit({
        action: 'BR06_SYSTEM_REVIEW_BLOCKED',
        target: String(obsId || '') + ' (' + user.fullName + ')',
        severity: 'warn'
      });
      return {
        ok: false,
        code: 'BR-06',
        error: 'Tài khoản hệ thống (SYSTEM) không được phép tự kiểm duyệt chuyên môn theo BR-06.',
        message: 'Tài khoản hệ thống (SYSTEM) không được phép tự kiểm duyệt chuyên môn theo BR-06.'
      };
    }

    var canReview = role === 'expert' || role === 'admin' || role === 'director';
    if (!canReview) {
      return {
        ok: false,
        code: 'RBAC_DENIED',
        error: 'Chỉ Chuyên gia, Quản trị viên hoặc Viện trưởng mới có quyền kiểm duyệt 4 mắt.',
        message: 'Chỉ Chuyên gia, Quản trị viên hoặc Viện trưởng mới có quyền kiểm duyệt 4 mắt.'
      };
    }
    var idx = state.observations.findIndex(function (o) { return o.id === obsId || o.code === obsId; });
    if (idx === -1) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi quan sát.', message: 'Không tìm thấy bản ghi quan sát.' };
    }
    var obs = state.observations[idx];
    // BR-06: Cấm tự duyệt bài mình tạo cho MỌI vai trò kể cả director
    if (obs.submittedBy === user.userId) {
      addAudit({
        action: 'BR06_SELF_APPROVAL_BLOCKED',
        target: obs.code + ' (' + user.fullName + ')',
        severity: 'warn'
      });
      return {
        ok: false,
        code: 'BR-06',
        error: 'Chặn bởi BR-06 (4 mắt): Không được tự duyệt bản ghi do chính bạn (' + user.fullName + ') tạo!',
        message: 'Chặn bởi BR-06 (4 mắt): Không được tự duyệt bản ghi do chính bạn (' + user.fullName + ') tạo!'
      };
    }

    var needInfo = dec.needInfo === true || dec.action === 'need_info';
    var approve = !(dec.approve === false) && !needInfo;
    var note = dec.note ? String(dec.note).trim() : '';

    if (needInfo) {
      obs.status = 'ChoDuyetLai';
      obs.reviewNote = note || 'Vui lòng bổ sung ảnh giải phẫu rõ nét hoặc xác nhận tọa độ.';
      if (dec.idempotencyKey) {
        recordIdempotencyKey('reviewObservation', dec.idempotencyKey, obs.id);
      }
      saveState(state, true);
      addAudit({ action: 'OBS_NEED_INFO', target: obs.code + ' — ' + obs.reviewNote, severity: 'info' });
      pushNotification({ title: 'Yêu cầu bổ sung thông tin ' + obs.code, msg: obs.reviewNote, type: 'info' });
      emitStoreChange('reviewObservation', { observation: obs });
      return { ok: true, observation: clone(obs) };
    }

    if (!approve) {
      obs.status = 'TuChoi';
      obs.reviewNote = note || 'Chưa đạt yêu cầu kiểm chứng tọa độ/hình thái.';
      if (dec.idempotencyKey) {
        recordIdempotencyKey('reviewObservation', dec.idempotencyKey, obs.id);
      }
      saveState(state, true);
      addAudit({ action: 'REJECT_OBS', target: obs.code + ' — ' + obs.reviewNote, severity: 'warn' });
      pushNotification({ title: 'Đã trả lại quan sát ' + obs.code, msg: obs.reviewNote, type: 'error' });
      emitStoreChange('reviewObservation', { observation: obs });
      return { ok: true, observation: clone(obs) };
    }

    if (obs.status === 'Nhap' || obs.status === 'ChoDuyet1' || obs.status === 'ChoDuyetLai') {
      obs.status = 'ChoDuyet2';
      obs.reviewer1 = user.fullName;
      obs.reviewer1Id = user.userId;
      if (dec.idempotencyKey) {
        recordIdempotencyKey('reviewObservation', dec.idempotencyKey, obs.id);
      }
      saveState(state, true);
      addAudit({ action: 'REVIEW_STAGE_1', target: obs.code + ' (' + obs.speciesName + ') → ChoDuyet2' });
      pushNotification({ title: 'Hoàn tất duyệt bước 1: ' + obs.code, msg: 'Chuyển sang hàng đợi xác nhận vòng 2.', type: 'info' });
    } else if (obs.status === 'ChoDuyet2') {
      // BR-06: Cấm người duyệt vòng 2 trùng người duyệt vòng 1 cho MỌI vai trò kể cả director
      if (obs.reviewer1Id === user.userId) {
        addAudit({
          action: 'BR06_SAME_REVIEWER_BLOCKED',
          target: obs.code + ' (' + user.fullName + ')',
          severity: 'warn'
        });
        return {
          ok: false,
          code: 'BR-06',
          error: 'Chặn bởi BR-06: Người duyệt vòng 2 phải khác người duyệt vòng 1 (' + obs.reviewer1 + ').',
          message: 'Chặn bởi BR-06: Người duyệt vòng 2 phải khác người duyệt vòng 1 (' + obs.reviewer1 + ').'
        };
      }
      obs.status = 'DaDuyet';
      obs.reviewer2 = user.fullName;
      obs.reviewer2Id = user.userId;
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
      if (dec.idempotencyKey) {
        recordIdempotencyKey('reviewObservation', dec.idempotencyKey, obs.id);
      }
      saveState(state, true);
      addAudit({ action: 'APPROVE_4EYES', target: obs.code + ' (' + obs.speciesName + ') → DaDuyet (+10đ)' });
      pushNotification({ title: 'Xuất bản công khai (BR-02): ' + obs.code, msg: obs.speciesName + ' đã duyệt 4 mắt và cộng +10đ vào sổ cái.', type: 'success' });
    }
    recordTelemetry('reviewObservation', true);
    emitStoreChange('reviewObservation', { observation: obs });
    return { ok: true, observation: clone(obs) };
  }

  // =========================================================================
  // 8. R2-B/C — Tiêu bản Herbarium, Mượn mẫu, Bộ sưu tập, Sổ tay, Thông báo
  // =========================================================================
  function listHerbarium(opts) {
    var includeArchived = !!(opts && opts.includeArchived);
    var list = Array.isArray(state.herbariumSpecimens) ? state.herbariumSpecimens : [];
    return clone(list.filter(function (h) {
      if (!includeArchived && isArchivedStatus(h.status)) return false;
      return true;
    }));
  }

  function createHerbarium(payload) {
    var blocked = assertActorWritable('createHerbarium');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Vui lòng đăng nhập để nhập tiêu bản Herbarium.' };
    }
    var data = payload || {};
    var name = String(data.name || data.speciesName || '').trim();
    var latin = String(data.latin || '').trim();
    if (!name || !latin) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Tên loài và danh pháp Latin là bắt buộc.' };
    }
    var rec = {
      id: 'HB-' + Date.now().toString().slice(-5),
      catalogNumber: String(data.catalogNumber || ('DBSCL-HB-' + Date.now().toString().slice(-4))).trim(),
      speciesId: String(data.speciesId || 'ray-nau').trim(),
      name: name,
      speciesName: name,
      latin: latin,
      group: String(data.group || 'plant'),
      storageLocation: String(data.storageLocation || data.institution || 'Phòng Tiêu bản ĐBSCL').trim(),
      institution: String(data.storageLocation || data.institution || 'Phòng Tiêu bản ĐBSCL').trim(),
      collector: String(data.collector || user.fullName).trim(),
      collectedDate: String(data.collectedDate || nowIso().slice(0, 10)),
      locality: String(data.locality || data.province || 'Cần Thơ').trim(),
      province: String(data.province || data.locality || 'Cần Thơ').trim(),
      license: String(data.license || 'CC BY-NC 4.0'),
      image: safeUrl(data.image) || 'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png',
      status: isReviewerUser(user) ? 'DaDuyet' : 'ChoDuyet1',
      submittedBy: user.userId,
      notes: String(data.notes || '').slice(0, 400)
    };
    state.herbariumSpecimens.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_HERBARIUM', target: rec.catalogNumber + ' · ' + rec.name });
    emitStoreChange('createHerbarium', { specimen: rec });
    return { ok: true, specimen: clone(rec) };
  }

  function updateHerbarium(id, patch) {
    var blocked = assertActorWritable('updateHerbarium');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được cập nhật tiêu bản.' };
    }
    var target = state.herbariumSpecimens.find(function (h) { return h.id === id || h.catalogNumber === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tiêu bản.' };
    var p = patch || {};
    ['catalogNumber', 'name', 'speciesName', 'latin', 'group', 'storageLocation', 'institution', 'collector', 'collectedDate', 'locality', 'province', 'license', 'status', 'notes'].forEach(function (k) {
      if (p[k] !== undefined) target[k] = String(p[k]).trim();
    });
    if (p.storageLocation && !p.institution) target.institution = target.storageLocation;
    if (p.name && !p.speciesName) target.speciesName = target.name;
    saveState(state, true);
    addAudit({ action: 'UPDATE_HERBARIUM', target: target.catalogNumber + ' · ' + target.name });
    emitStoreChange('updateHerbarium', { specimen: target });
    return { ok: true, specimen: clone(target) };
  }

  function deleteHerbarium(id) {
    var blocked = assertActorWritable('deleteHerbarium');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được xóa/lưu trữ tiêu bản.' };
    }
    var target = state.herbariumSpecimens.find(function (h) { return h.id === id || h.catalogNumber === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tiêu bản.' };
    target.status = 'Archived';
    saveState(state, true);
    addAudit({ action: 'ARCHIVE_HERBARIUM', target: target.catalogNumber, severity: 'warn' });
    emitStoreChange('deleteHerbarium', { id: target.id });
    return { ok: true, archived: true, id: target.id };
  }

  function createExchangeRequest(payload) {
    var blocked = assertActorWritable('createExchangeRequest');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Vui lòng đăng nhập để đăng ký mượn tiêu bản.' };
    }
    var data = payload || {};
    var rec = {
      id: 'EXG-' + Date.now().toString().slice(-5),
      catalog: String(data.catalog || 'DBSCL-HB-0041').trim(),
      species: String(data.species || 'Tràm cừ (Melaleuca cajuputi)').trim(),
      fromInst: String(data.fromInst || 'Phòng Tiêu bản ĐBSCL').trim(),
      toInst: String(data.toInst || user.station || 'Đơn vị nghiên cứu').trim(),
      purpose: String(data.purpose || 'Đối chiếu hình thái định loại').trim().slice(0, 300),
      status: 'Chờ duyệt mượn',
      requesterId: user.userId,
      createdAt: nowIso().slice(0, 10)
    };
    state.specimenExchanges.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_SPECIMEN_EXCHANGE', target: rec.id + ' · ' + rec.catalog });
    emitStoreChange('createExchangeRequest', { exchange: rec });
    return { ok: true, exchange: clone(rec) };
  }

  function updateExchangeStatus(id, status) {
    var blocked = assertActorWritable('updateExchangeStatus');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được cập nhật trạng thái mượn mẫu.' };
    }
    var target = state.specimenExchanges.find(function (e) { return e.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy phiếu mượn.' };
    target.status = String(status || 'Đang cho mượn');
    saveState(state, true);
    addAudit({ action: 'UPDATE_SPECIMEN_EXCHANGE', target: target.id + ' → ' + target.status });
    emitStoreChange('updateExchangeStatus', { exchange: target });
    return { ok: true, exchange: clone(target) };
  }

  function deleteExchangeRequest(id) {
    var blocked = assertActorWritable('deleteExchangeRequest');
    if (blocked) return blocked;

    var before = state.specimenExchanges.length;
    state.specimenExchanges = state.specimenExchanges.filter(function (e) { return e.id !== id; });
    if (state.specimenExchanges.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy phiếu mượn để hủy.' };
    }
    saveState(state, true);
    addAudit({ action: 'DELETE_SPECIMEN_EXCHANGE', target: String(id) });
    emitStoreChange('deleteExchangeRequest', { id: id });
    return { ok: true, id: id };
  }

  function toggleWatchlist(speciesId) {
    var blocked = assertActorWritable('toggleWatchlist');
    if (blocked) return blocked;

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

  function setWatchlistNote(speciesId, note) {
    var blocked = assertActorWritable('setWatchlistNote');
    if (blocked) return blocked;

    var sid = String(speciesId || '').trim();
    if (!sid) return { ok: false, error: 'Thiếu mã loài.' };
    if (!state.collections.watchlistNotes) state.collections.watchlistNotes = {};
    state.collections.watchlistNotes[sid] = String(note || '').trim().slice(0, 300);
    saveState(state);
    return { ok: true, speciesId: sid, note: state.collections.watchlistNotes[sid] };
  }

  function addToCollection(item) {
    var blocked = assertActorWritable('addToCollection');
    if (blocked) return blocked;

    if (!item) return { ok: false };
    if (item.type === 'search') {
      if (state.collections.savedSearches.length >= 20) {
        return { ok: false, error: 'Đã đạt giới hạn tối đa 20 tìm kiếm đã lưu.' };
      }
      var newSearch = Object.assign({
        id: 'SS-' + Date.now().toString().slice(-5),
        createdAt: nowIso().slice(0, 10),
        status: 'DaDuyet'
      }, item);
      state.collections.savedSearches.unshift(newSearch);
      saveState(state);
      return { ok: true, item: clone(newSearch), savedSearches: clone(state.collections.savedSearches) };
    }
    if (item.speciesId && state.watchlist.indexOf(item.speciesId) === -1) {
      return toggleWatchlist(item.speciesId);
    }
    return { ok: true, watchlist: state.watchlist.slice() };
  }

  function updateSavedSearch(id, patch) {
    var blocked = assertActorWritable('updateSavedSearch');
    if (blocked) return blocked;

    var target = state.collections.savedSearches.find(function (s) { return s.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tìm kiếm đã lưu.' };
    var p = patch || {};
    if (p.name !== undefined && String(p.name).trim()) target.name = String(p.name).trim().slice(0, 80);
    if (p.query !== undefined) target.query = String(p.query).trim().slice(0, 120);
    if (p.group !== undefined) target.group = String(p.group).trim();
    if (p.habitat !== undefined) target.habitat = String(p.habitat).trim();
    if (p.params !== undefined) target.params = String(p.params);
    saveState(state);
    return { ok: true, item: clone(target), savedSearches: clone(state.collections.savedSearches) };
  }

  function removeSavedSearch(id) {
    var blocked = assertActorWritable('removeSavedSearch');
    if (blocked) return blocked;

    var before = state.collections.savedSearches.length;
    state.collections.savedSearches = state.collections.savedSearches.filter(function (s) { return s.id !== id; });
    if (state.collections.savedSearches.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tìm kiếm để xóa.' };
    }
    saveState(state);
    return { ok: true, id: id, savedSearches: clone(state.collections.savedSearches) };
  }

  function upsertCollectionFolder(folder) {
    var blocked = assertActorWritable('upsertCollectionFolder');
    if (blocked) return blocked;

    var f = folder || {};
    var name = String(f.name || '').trim();
    if (!name) return { ok: false, code: 'VALIDATION_ERROR', error: 'Tên thư mục bộ sưu tập là bắt buộc.' };
    if (!Array.isArray(state.collections.folders)) state.collections.folders = [];
    var existing = f.id ? state.collections.folders.find(function (x) { return x.id === f.id; }) : null;
    if (existing) {
      existing.name = name.slice(0, 80);
      if (f.desc !== undefined) existing.desc = String(f.desc).slice(0, 240);
      if (Array.isArray(f.speciesIds)) existing.speciesIds = f.speciesIds.slice();
      saveState(state);
      return { ok: true, folder: clone(existing), folders: clone(state.collections.folders) };
    }
    var rec = {
      id: 'FLD-' + Date.now().toString().slice(-5),
      name: name.slice(0, 80),
      desc: String(f.desc || '').slice(0, 240),
      speciesIds: Array.isArray(f.speciesIds) ? f.speciesIds.slice() : []
    };
    state.collections.folders.unshift(rec);
    saveState(state);
    return { ok: true, folder: clone(rec), folders: clone(state.collections.folders) };
  }

  function deleteCollectionFolder(id) {
    var blocked = assertActorWritable('deleteCollectionFolder');
    if (blocked) return blocked;

    var before = (state.collections.folders || []).length;
    state.collections.folders = (state.collections.folders || []).filter(function (x) { return x.id !== id; });
    if (state.collections.folders.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy thư mục.' };
    }
    saveState(state);
    return { ok: true, id: id, folders: clone(state.collections.folders) };
  }

  function addFieldNote(noteObj) {
    var blocked = assertActorWritable('addFieldNote');
    if (blocked) return blocked;

    var role = getCurrentRole();
    if (role === 'guest') {
      return { ok: false, error: 'Vui lòng chuyển sang vai trò Thành viên trở lên để lưu sổ tay.' };
    }
    var data = noteObj || {};
    var rec = {
      id: 'NB-' + Date.now().toString().slice(-5),
      speciesId: data.speciesId || '',
      title: String(data.title || 'Ghi chú thực địa').slice(0, 120),
      province: data.province || 'Cần Thơ',
      note: String(data.note || '').slice(0, 800),
      isBookmark: !!data.isBookmark,
      createdAt: nowIso()
    };
    state.fieldNotes.unshift(rec);
    saveState(state);
    return { ok: true, note: clone(rec) };
  }

  function updateFieldNote(id, patch) {
    var blocked = assertActorWritable('updateFieldNote');
    if (blocked) return blocked;

    var target = state.fieldNotes.find(function (n) { return n.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy ghi chú thực địa.' };
    var p = patch || {};
    if (p.title !== undefined && String(p.title).trim()) target.title = String(p.title).trim().slice(0, 120);
    if (p.province !== undefined) target.province = String(p.province).trim();
    if (p.speciesId !== undefined) target.speciesId = String(p.speciesId).trim();
    if (p.note !== undefined) target.note = String(p.note).slice(0, 800);
    if (p.isBookmark !== undefined) target.isBookmark = !!p.isBookmark;
    target.updatedAt = nowIso();
    saveState(state);
    return { ok: true, note: clone(target) };
  }

  function deleteFieldNote(id) {
    var blocked = assertActorWritable('deleteFieldNote');
    if (blocked) return blocked;

    var before = state.fieldNotes.length;
    state.fieldNotes = state.fieldNotes.filter(function (n) { return n.id !== id; });
    if (state.fieldNotes.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy ghi chú để xóa.' };
    }
    saveState(state);
    return { ok: true, id: id };
  }

  function createNotification(notif) {
    var blocked = assertActorWritable('createNotification');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được phát thông báo hệ thống.' };
    }
    var row = pushNotification(notif);
    addAudit({ action: 'CREATE_NOTIFICATION', target: row.title });
    return { ok: true, notification: row };
  }

  function markNotificationRead(id) {
    state.notifications.forEach(function (n) {
      if (!id || n.id === id) n.read = true;
    });
    saveState(state);
    return clone(state.notifications);
  }

  function deleteNotification(id) {
    var blocked = assertActorWritable('deleteNotification');
    if (blocked) return blocked;

    var before = state.notifications.length;
    state.notifications = state.notifications.filter(function (n) { return n.id !== id; });
    if (state.notifications.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy thông báo.' };
    }
    saveState(state);
    return { ok: true, id: id };
  }

  function clearReadNotifications() {
    var blocked = assertActorWritable('clearReadNotifications');
    if (blocked) return blocked;

    state.notifications = state.notifications.filter(function (n) { return !n.read; });
    saveState(state);
    return { ok: true, notifications: clone(state.notifications) };
  }

  // =========================================================================
  // 9. R2-C — Dataset, Media SD-4, Cảnh báo, Mô hình, Sao lưu, Webhook, COI, Diễn đàn & Ops
  // =========================================================================
  function createDatasetRelease(payload) {
    var blocked = assertActorWritable('createDatasetRelease');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được đóng gói phát hành dữ liệu.' };
    }
    var data = payload || {};
    var approvedCount = (state.observations || []).filter(function (o) { return isApprovedStatus(o.status); }).length;
    var ver = String(data.version || ('v2.4.' + (state.datasetReleases.length + 1))).trim();
    var rec = {
      id: 'REL-' + Date.now().toString().slice(-5),
      version: ver,
      doi: String(data.doi || ('10.5281/zenodo.' + (1190200 + state.datasetReleases.length))).trim(),
      summary: String(data.summary || 'Gói dữ liệu DwC-A đã qua cổng kiểm duyệt BR-02 & ẩn tọa độ 5×5 km.').slice(0, 360),
      recordCount: Number(data.recordCount || approvedCount || 8994),
      license: String(data.license || 'CC BY 4.0'),
      checksum: 'sha256:' + fnv1aHex(ver + '|' + nowIso() + '|' + approvedCount) + fnv1aHex(user.userId),
      status: data.status || 'latest',
      createdAt: nowIso().slice(0, 10)
    };
    if (rec.status === 'latest') {
      state.datasetReleases.forEach(function (r) {
        if (r.status === 'latest') r.status = 'archived';
      });
    }
    state.datasetReleases.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_DATASET_RELEASE', target: rec.version + ' (' + rec.doi + ')' });
    emitStoreChange('createDatasetRelease', { release: rec });
    return { ok: true, release: clone(rec) };
  }

  function updateDatasetRelease(id, patch) {
    var blocked = assertActorWritable('updateDatasetRelease');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được cập nhật gói phát hành.' };
    }
    var target = state.datasetReleases.find(function (r) { return r.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy gói phát hành.' };
    var p = patch || {};
    if (p.status === 'latest') {
      state.datasetReleases.forEach(function (r) {
        if (r.id !== id && r.status === 'latest') r.status = 'archived';
      });
    }
    if (p.summary !== undefined) target.summary = String(p.summary).slice(0, 360);
    if (p.status !== undefined) target.status = String(p.status);
    if (p.license !== undefined) target.license = String(p.license);
    saveState(state, true);
    addAudit({ action: 'UPDATE_DATASET_RELEASE', target: target.version + ' → ' + target.status });
    emitStoreChange('updateDatasetRelease', { release: target });
    return { ok: true, release: clone(target) };
  }

  function deleteDatasetRelease(id) {
    var blocked = assertActorWritable('deleteDatasetRelease');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được xóa gói phát hành.' };
    }
    var before = state.datasetReleases.length;
    state.datasetReleases = state.datasetReleases.filter(function (r) { return r.id !== id; });
    if (state.datasetReleases.length === before) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy gói phát hành.' };
    }
    saveState(state, true);
    addAudit({ action: 'DELETE_DATASET_RELEASE', target: String(id), severity: 'warn' });
    emitStoreChange('deleteDatasetRelease', { id: id });
    return { ok: true, id: id };
  }

  function createMediaAsset(payload) {
    var blocked = assertActorWritable('createMediaAsset');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'BR-02', error: 'Khách công khai không thể đăng ký Media SD-4.' };
    }
    var data = payload || {};
    var url = safeUrl(data.url || data.previewUrl || '');
    if (!url) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Đường dẫn tài nguyên hợp lệ là bắt buộc (chỉ nhận URL nội bộ hoặc https).' };
    }
    var rec = {
      id: 'MED-' + Date.now().toString().slice(-5),
      mediaCode: data.mediaCode || ('SD4-' + Date.now().toString().slice(-4)),
      speciesId: String(data.speciesId || 'ray-nau').trim(),
      speciesName: String(data.speciesName || 'Rầy nâu').trim(),
      latin: String(data.latin || '').trim(),
      title: String(data.title || 'Mẫu ảnh thực địa SD-4').trim().slice(0, 140),
      mediaType: String(data.mediaType || 'image'),
      viewAngle: String(data.viewAngle || 'whole'),
      license: String(data.license || 'CC BY 4.0'),
      url: url,
      status: data.asDraft ? 'Nhap' : 'ChoDuyet1',
      submittedBy: user.userId,
      reviewer1Id: null,
      reviewer2Id: null,
      createdAt: nowIso().slice(0, 10)
    };
    state.mediaAssets.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_MEDIA_ASSET', target: rec.mediaCode + ' · ' + rec.title });
    emitStoreChange('createMediaAsset', { media: rec });
    return { ok: true, media: clone(rec) };
  }

  function updateMediaAsset(id, patch) {
    var blocked = assertActorWritable('updateMediaAsset');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var target = state.mediaAssets.find(function (m) { return m.id === id || m.mediaCode === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy Media SD-4.' };
    if (!isReviewerUser(user) && target.submittedBy !== user.userId) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền sửa tài nguyên Media.' };
    }
    var p = patch || {};
    if (p.title !== undefined) target.title = String(p.title).trim().slice(0, 140);
    if (p.viewAngle !== undefined) target.viewAngle = String(p.viewAngle);
    if (p.license !== undefined) target.license = String(p.license);
    if (p.mediaType !== undefined) target.mediaType = String(p.mediaType);
    if (p.url !== undefined && safeUrl(p.url)) target.url = safeUrl(p.url);
    saveState(state, true);
    addAudit({ action: 'UPDATE_MEDIA_ASSET', target: target.mediaCode });
    emitStoreChange('updateMediaAsset', { media: target });
    return { ok: true, media: clone(target) };
  }

  function reviewMediaAsset(id, decision) {
    var blocked = assertActorWritable('reviewMediaAsset');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.actorType === 'SYSTEM') {
      addAudit({ action: 'BR06_SYSTEM_REVIEW_BLOCKED', target: String(id), severity: 'warn' });
      return { ok: false, code: 'BR-06', error: 'Tài khoản SYSTEM không được duyệt Media SD-4 theo BR-06.' };
    }
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được duyệt Media SD-4.' };
    }
    var target = state.mediaAssets.find(function (m) { return m.id === id || m.mediaCode === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy Media SD-4.' };
    if (target.submittedBy === user.userId) {
      addAudit({ action: 'BR06_SELF_APPROVAL_BLOCKED', target: target.mediaCode + ' (' + user.fullName + ')', severity: 'warn' });
      return { ok: false, code: 'BR-06', error: 'Chặn bởi BR-06: Không được tự duyệt Media do chính bạn gửi.' };
    }
    var dec = decision || {};
    if (dec.approve === false) {
      target.status = 'TuChoi';
      target.reviewNote = String(dec.note || 'Ảnh chưa rõ đặc điểm định loại.');
      saveState(state, true);
      addAudit({ action: 'REJECT_MEDIA_ASSET', target: target.mediaCode, severity: 'warn' });
      emitStoreChange('reviewMediaAsset', { media: target });
      return { ok: true, media: clone(target) };
    }
    if (target.status === 'Nhap' || target.status === 'ChoDuyet1') {
      target.status = 'ChoDuyet2';
      target.reviewer1Id = user.userId;
      target.reviewer1 = user.fullName;
      saveState(state, true);
      addAudit({ action: 'MEDIA_REVIEW_STAGE_1', target: target.mediaCode + ' → ChoDuyet2' });
    } else if (target.status === 'ChoDuyet2') {
      if (target.reviewer1Id === user.userId) {
        return { ok: false, code: 'BR-06', error: 'Chặn bởi BR-06: Người duyệt vòng 2 phải khác người duyệt vòng 1.' };
      }
      target.status = 'DaDuyet';
      target.reviewer2Id = user.userId;
      target.reviewer2 = user.fullName;
      saveState(state, true);
      addAudit({ action: 'MEDIA_APPROVE_4EYES', target: target.mediaCode + ' → DaDuyet' });
    }
    emitStoreChange('reviewMediaAsset', { media: target });
    return { ok: true, media: clone(target) };
  }

  function deleteMediaAsset(id) {
    var blocked = assertActorWritable('deleteMediaAsset');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var target = state.mediaAssets.find(function (m) { return m.id === id || m.mediaCode === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy Media.' };
    if (!isReviewerUser(user) && !(target.submittedBy === user.userId && ['Nhap', 'ChoDuyet1', 'ChoDuyetLai', 'TuChoi'].indexOf(target.status) !== -1)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa/ẩn Media.' };
    }
    target.status = 'Archived';
    saveState(state, true);
    addAudit({ action: 'ARCHIVE_MEDIA_ASSET', target: target.mediaCode, severity: 'warn' });
    emitStoreChange('deleteMediaAsset', { id: target.id });
    return { ok: true, archived: true, id: target.id };
  }

  function createPestAlert(payload) {
    var blocked = assertActorWritable('createPestAlert');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được phát cảnh báo dịch hại.' };
    }
    var d = payload || {};
    var rec = {
      id: 'ALR-' + Date.now().toString().slice(-5),
      province: String(d.province || 'Cần Thơ').trim(),
      speciesName: String(d.speciesName || 'Rầy nâu').trim(),
      severity: String(d.severity || 'medium'),
      thresholdText: String(d.thresholdText || 'Vượt ngưỡng phòng trừ').trim(),
      note: String(d.note || '').slice(0, 400),
      status: 'active',
      createdAt: nowIso().slice(0, 10)
    };
    state.pestAlerts.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_PEST_ALERT', target: rec.province + ' · ' + rec.speciesName });
    emitStoreChange('createPestAlert', { alert: rec });
    return { ok: true, alert: clone(rec) };
  }

  function updatePestAlert(id, patch) {
    var blocked = assertActorWritable('updatePestAlert');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền cập nhật cảnh báo dịch hại.' };
    }
    var target = state.pestAlerts.find(function (a) { return a.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy cảnh báo.' };
    var p = patch || {};
    ['province', 'speciesName', 'severity', 'thresholdText', 'note', 'status'].forEach(function (k) {
      if (p[k] !== undefined) target[k] = String(p[k]).trim();
    });
    saveState(state, true);
    addAudit({ action: 'UPDATE_PEST_ALERT', target: target.id + ' → ' + target.status });
    emitStoreChange('updatePestAlert', { alert: target });
    return { ok: true, alert: clone(target) };
  }

  function deletePestAlert(id) {
    var blocked = assertActorWritable('deletePestAlert');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa cảnh báo dịch hại.' };
    }
    var before = state.pestAlerts.length;
    state.pestAlerts = state.pestAlerts.filter(function (a) { return a.id !== id; });
    if (state.pestAlerts.length === before) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy cảnh báo.' };
    saveState(state, true);
    addAudit({ action: 'DELETE_PEST_ALERT', target: String(id), severity: 'warn' });
    emitStoreChange('deletePestAlert', { id: id });
    return { ok: true, id: id };
  }

  function createModelVersion(payload) {
    var blocked = assertActorWritable('createModelVersion');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được quản lý phiên bản mô hình AI.' };
    }
    var d = payload || {};
    var rec = {
      id: 'MDL-' + Date.now().toString().slice(-5),
      modelName: String(d.modelName || 'yolov12-insect20-custom').trim(),
      version: String(d.version || 'v1.5.1').trim(),
      target: String(d.target || 'Jetson'),
      map50: Number(d.map50) || 96.5,
      fps: Number(d.fps) || 190,
      status: String(d.status || 'Draft'),
      labelMapCount: Number(d.labelMapCount) || 20,
      updatedAt: nowIso().slice(0, 10)
    };
    state.modelVersions.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_MODEL_VERSION', target: rec.modelName + '@' + rec.version });
    emitStoreChange('createModelVersion', { model: rec });
    return { ok: true, model: clone(rec) };
  }

  function updateModelVersion(id, patch) {
    var blocked = assertActorWritable('updateModelVersion');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền cập nhật phiên bản mô hình AI.' };
    }
    var target = state.modelVersions.find(function (m) { return m.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy phiên bản mô hình.' };
    var p = patch || {};
    if (p.modelName !== undefined) target.modelName = String(p.modelName).trim();
    if (p.version !== undefined) target.version = String(p.version).trim();
    if (p.target !== undefined) target.target = String(p.target);
    if (p.status !== undefined) target.status = String(p.status);
    if (p.map50 !== undefined) target.map50 = Number(p.map50) || target.map50;
    if (p.fps !== undefined) target.fps = Number(p.fps) || target.fps;
    if (p.labelMapCount !== undefined) target.labelMapCount = Number(p.labelMapCount) || target.labelMapCount;
    target.updatedAt = nowIso().slice(0, 10);
    saveState(state, true);
    addAudit({ action: 'UPDATE_MODEL_VERSION', target: target.modelName + '@' + target.version + ' → ' + target.status });
    emitStoreChange('updateModelVersion', { model: target });
    return { ok: true, model: clone(target) };
  }

  function deleteModelVersion(id) {
    var blocked = assertActorWritable('deleteModelVersion');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa phiên bản mô hình.' };
    }
    var before = state.modelVersions.length;
    state.modelVersions = state.modelVersions.filter(function (m) { return m.id !== id; });
    if (state.modelVersions.length === before) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy mô hình.' };
    saveState(state, true);
    addAudit({ action: 'DELETE_MODEL_VERSION', target: String(id), severity: 'warn' });
    emitStoreChange('deleteModelVersion', { id: id });
    return { ok: true, id: id };
  }

  function createBackup(payload) {
    var blocked = assertActorWritable('createBackup');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được tạo bản sao lưu.' };
    }
    var d = payload || {};
    var rec = {
      id: 'BK-' + Date.now().toString().slice(-6),
      scope: String(d.scope || 'PostgreSQL 16 (48 bảng) + WIKI_STORE Snapshot'),
      trigger: String(d.trigger || 'Thủ công'),
      verified: !!d.verified,
      sizeLabel: String(d.sizeLabel || '4.85 GB'),
      createdAt: nowVnTime()
    };
    state.backups.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_BACKUP', target: rec.id + ' (' + rec.scope + ')' });
    emitStoreChange('createBackup', { backup: rec });
    return { ok: true, backup: clone(rec) };
  }

  function verifyOrRestoreBackup(id, action) {
    var blocked = assertActorWritable('verifyOrRestoreBackup');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được kiểm chứng hoặc khôi phục sao lưu.' };
    }
    var target = state.backups.find(function (b) { return b.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản sao lưu.' };
    if (action === 'restore') {
      target.lastRestoredAt = nowVnTime();
      saveState(state, true);
      addAudit({ action: 'RESTORE_BACKUP_SIM', target: target.id, severity: 'warn' });
      emitStoreChange('verifyOrRestoreBackup', { backup: target, action: 'restore' });
      return { ok: true, action: 'restore', backup: clone(target) };
    }
    target.verified = true;
    saveState(state, true);
    addAudit({ action: 'VERIFY_BACKUP', target: target.id });
    emitStoreChange('verifyOrRestoreBackup', { backup: target, action: 'verify' });
    return { ok: true, action: 'verify', backup: clone(target) };
  }

  function deleteBackup(id) {
    var blocked = assertActorWritable('deleteBackup');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa bản sao lưu.' };
    }
    var target = state.backups.find(function (b) { return b.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản sao lưu.' };
    var verifiedCount = state.backups.filter(function (b) { return b.verified; }).length;
    if (target.verified && verifiedCount <= 1) {
      return { ok: false, code: 'PROTECTED_BACKUP', error: 'Phải giữ lại tối thiểu 1 bản sao lưu đã kiểm chứng.' };
    }
    state.backups = state.backups.filter(function (b) { return b.id !== id; });
    saveState(state, true);
    addAudit({ action: 'DELETE_BACKUP', target: String(id), severity: 'warn' });
    emitStoreChange('deleteBackup', { id: id });
    return { ok: true, id: id };
  }

  function createWebhook(payload) {
    var blocked = assertActorWritable('createWebhook');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được thêm kênh Webhook.' };
    }
    var d = payload || {};
    var endpoint = safeUrl(d.endpoint || d.url || '');
    if (!endpoint) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Endpoint URL hợp lệ (https://) là bắt buộc.' };
    }
    var rec = {
      id: 'WH-' + Date.now().toString().slice(-5),
      name: String(d.name || 'Webhook tùy chỉnh').trim().slice(0, 120),
      event: String(d.event || 'observation.submitted_stage1').trim(),
      threshold: String(d.threshold || 'Mọi sự kiện').trim(),
      endpoint: endpoint,
      active: d.active !== false,
      custom: true
    };
    state.webhooks.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_WEBHOOK', target: rec.name + ' (' + rec.event + ')' });
    emitStoreChange('createWebhook', { webhook: rec });
    return { ok: true, webhook: clone(rec) };
  }

  function updateWebhook(id, patch) {
    var blocked = assertActorWritable('updateWebhook');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền sửa kênh Webhook.' };
    }
    var target = state.webhooks.find(function (w) { return w.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy kênh Webhook.' };
    var p = patch || {};
    if (p.name !== undefined) target.name = String(p.name).trim().slice(0, 120);
    if (p.event !== undefined) target.event = String(p.event).trim();
    if (p.threshold !== undefined) target.threshold = String(p.threshold).trim();
    if (p.endpoint !== undefined && safeUrl(p.endpoint)) target.endpoint = safeUrl(p.endpoint);
    if (p.active !== undefined) target.active = !!p.active;
    saveState(state, true);
    addAudit({ action: 'UPDATE_WEBHOOK', target: target.id + ' (' + (target.active ? 'Bật' : 'Tắt') + ')' });
    emitStoreChange('updateWebhook', { webhook: target });
    return { ok: true, webhook: clone(target) };
  }

  function deleteWebhook(id) {
    var blocked = assertActorWritable('deleteWebhook');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa kênh Webhook.' };
    }
    var before = state.webhooks.length;
    state.webhooks = state.webhooks.filter(function (w) { return w.id !== id; });
    if (state.webhooks.length === before) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy kênh Webhook.' };
    saveState(state, true);
    addAudit({ action: 'DELETE_WEBHOOK', target: String(id), severity: 'warn' });
    emitStoreChange('deleteWebhook', { id: id });
    return { ok: true, id: id };
  }

  function logWebhookDispatch(entry) {
    var blocked = assertActorWritable('logWebhookDispatch');
    if (blocked) return blocked;

    var e = entry || {};
    var row = {
      id: 'WHL-' + Date.now().toString().slice(-5),
      webhookId: String(e.webhookId || ''),
      target: String(e.target || ''),
      event: String(e.event || ''),
      status: String(e.status || '200 OK'),
      at: nowVnTime()
    };
    state.webhookLogs.unshift(row);
    if (state.webhookLogs.length > 50) state.webhookLogs = state.webhookLogs.slice(0, 50);
    saveState(state);
    return { ok: true, log: clone(row) };
  }

  function createConflictCase(payload) {
    var blocked = assertActorWritable('createConflictCase');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Vui lòng đăng nhập để khai báo COI hoặc gửi khiếu nại.' };
    }
    var d = payload || {};
    var rec = {
      id: 'CONF-' + Date.now().toString().slice(-5),
      type: d.type === 'coi' ? 'coi' : 'complaint',
      caseRef: String(d.caseRef || 'HS-' + Date.now().toString().slice(-4)).trim(),
      title: String(d.title || 'Khai báo xung đột lợi ích / Khiếu nại tọa độ').trim().slice(0, 200),
      province: String(d.province || 'Cần Thơ').trim(),
      status: d.status || 'pending',
      resolution: '',
      actorId: user.userId,
      createdAt: nowIso().slice(0, 10)
    };
    state.conflicts.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_CONFLICT_CASE', target: rec.id + ' · ' + rec.title });
    emitStoreChange('createConflictCase', { conflict: rec });
    return { ok: true, conflict: clone(rec) };
  }

  function resolveConflictCase(id, resolution) {
    var blocked = assertActorWritable('resolveConflictCase');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Chuyên gia trở lên mới được xử lý hồ sơ COI / Khiếu nại.' };
    }
    var target = state.conflicts.find(function (c) { return c.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy hồ sơ khiếu nại/COI.' };
    target.status = 'resolved';
    target.resolution = String(resolution || 'Đã áp dụng biện pháp bảo vệ & ghi nhận AuditLog.').slice(0, 300);
    target.resolvedBy = user.userId;
    saveState(state, true);
    addAudit({ action: 'RESOLVE_CONFLICT_CASE', target: target.id + ' — ' + target.resolution });
    emitStoreChange('resolveConflictCase', { conflict: target });
    return { ok: true, conflict: clone(target) };
  }

  function deleteConflictCase(id) {
    var blocked = assertActorWritable('deleteConflictCase');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được xóa hồ sơ khiếu nại.' };
    }
    var before = state.conflicts.length;
    state.conflicts = state.conflicts.filter(function (c) { return c.id !== id; });
    if (state.conflicts.length === before) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy hồ sơ.' };
    saveState(state, true);
    addAudit({ action: 'DELETE_CONFLICT_CASE', target: String(id), severity: 'warn' });
    emitStoreChange('deleteConflictCase', { id: id });
    return { ok: true, id: id };
  }

  function addDiscussion(payload) {
    var blocked = assertActorWritable('addDiscussion');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.roleId === 'guest') {
      return { ok: false, code: 'RBAC_DENIED', error: 'Vui lòng đăng nhập để đăng chủ đề thảo luận.' };
    }
    var d = payload || {};
    var title = String(d.title || '').trim();
    if (!title) return { ok: false, code: 'VALIDATION_ERROR', error: 'Tiêu đề thảo luận là bắt buộc.' };
    var rec = {
      id: 'DSC-' + Date.now().toString().slice(-5),
      speciesId: String(d.speciesId || 'ray-nau'),
      title: title.slice(0, 200),
      author: user.fullName,
      authorId: user.userId,
      createdAt: nowIso().slice(0, 10),
      votes: 1,
      votedByMe: true,
      pinned: false,
      expertVerified: isReviewerUser(user),
      doiRef: String(d.doiRef || '').trim(),
      summary: String(d.summary || '').slice(0, 800),
      replies: []
    };
    state.discussions.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_DISCUSSION', target: rec.id + ' · ' + rec.title });
    emitStoreChange('addDiscussion', { discussion: rec });
    return { ok: true, discussion: clone(rec) };
  }

  function updateDiscussion(id, patch) {
    var blocked = assertActorWritable('updateDiscussion');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var item = state.discussions.find(function (d) { return d.id === id; });
    if (!item) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy chủ đề thảo luận.' };
    var isOwner = item.authorId === user.userId || item.author === user.fullName;
    if (!isOwner && !isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ tác giả hoặc Chuyên gia/Quản trị viên mới được sửa bài.' };
    }
    var p = patch || {};
    if (p.title !== undefined && String(p.title).trim()) item.title = String(p.title).trim().slice(0, 200);
    if (p.summary !== undefined) item.summary = String(p.summary).slice(0, 800);
    if (p.doiRef !== undefined) item.doiRef = String(p.doiRef).trim();
    if (p.pinned !== undefined && isReviewerUser(user)) item.pinned = !!p.pinned;
    if (p.expertVerified !== undefined && isReviewerUser(user)) item.expertVerified = !!p.expertVerified;
    saveState(state);
    return { ok: true, discussion: clone(item) };
  }

  function deleteDiscussion(id) {
    var blocked = assertActorWritable('deleteDiscussion');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var item = state.discussions.find(function (d) { return d.id === id; });
    if (!item) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy chủ đề.' };
    var isOwner = item.authorId === user.userId || item.author === user.fullName;
    if (!isOwner && !isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa chủ đề thảo luận.' };
    }
    state.discussions = state.discussions.filter(function (d) { return d.id !== id; });
    saveState(state, true);
    addAudit({ action: 'DELETE_DISCUSSION', target: String(id), severity: 'warn' });
    emitStoreChange('deleteDiscussion', { id: id });
    return { ok: true, id: id };
  }

  function deleteDiscussionReply(discId, replyIdx) {
    var blocked = assertActorWritable('deleteDiscussionReply');
    if (blocked) return blocked;

    var user = getCurrentUser();
    var item = state.discussions.find(function (d) { return d.id === discId; });
    if (!item || !Array.isArray(item.replies) || replyIdx < 0 || replyIdx >= item.replies.length) {
      return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy phản hồi.' };
    }
    var rep = item.replies[replyIdx];
    var isOwner = rep.authorId === user.userId || rep.author === user.fullName;
    if (!isOwner && !isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa phản hồi.' };
    }
    item.replies.splice(replyIdx, 1);
    saveState(state);
    return { ok: true, discussion: clone(item) };
  }

  function toggleDiscussionVote(discId) {
    var blocked = assertActorWritable('toggleDiscussionVote');
    if (blocked) return blocked;

    var item = state.discussions.find(function (d) { return d.id === discId; });
    if (!item) return { ok: false };
    item.votedByMe = !item.votedByMe;
    item.votes += item.votedByMe ? 1 : -1;
    saveState(state);
    return { ok: true, discussion: clone(item) };
  }

  function addDiscussionReply(discId, text, doiRef) {
    var blocked = assertActorWritable('addDiscussionReply');
    if (blocked) return blocked;

    var item = state.discussions.find(function (d) { return d.id === discId; });
    if (!item || !String(text || '').trim()) return { ok: false };
    var user = getCurrentUser();
    item.replies.push({
      author: user.fullName,
      authorId: user.userId,
      text: String(text).trim().slice(0, 600),
      at: nowVnTime(),
      doiRef: String(doiRef || '').trim()
    });
    saveState(state);
    return { ok: true, discussion: clone(item) };
  }

  function createOpsIncident(payload) {
    var blocked = assertActorWritable('createOpsIncident');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được mở sự cố SEV.' };
    }
    var d = payload || {};
    var rec = {
      id: 'INC-' + Date.now().toString().slice(-5),
      title: String(d.title || 'Sự cố vận hành hệ thống').trim().slice(0, 200),
      severity: String(d.severity || 'SEV-2'),
      status: String(d.status || 'Investigating'),
      owner: String(d.owner || user.fullName),
      updatedAt: nowVnTime()
    };
    state.opsIncidents.unshift(rec);
    saveState(state, true);
    addAudit({ action: 'CREATE_OPS_INCIDENT', target: rec.id + ' [' + rec.severity + '] ' + rec.title, severity: 'warn' });
    emitStoreChange('createOpsIncident', { incident: rec });
    return { ok: true, incident: clone(rec) };
  }

  function updateOpsIncident(id, status) {
    var blocked = assertActorWritable('updateOpsIncident');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền cập nhật sự cố SEV.' };
    }
    var target = state.opsIncidents.find(function (x) { return x.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy sự cố.' };
    target.status = String(status || 'Resolved');
    target.updatedAt = nowVnTime();
    saveState(state, true);
    addAudit({ action: 'UPDATE_OPS_INCIDENT', target: target.id + ' → ' + target.status });
    emitStoreChange('updateOpsIncident', { incident: target });
    return { ok: true, incident: clone(target) };
  }

  function setOpsEmergencyLock(patch) {
    var blocked = assertActorWritable('setOpsEmergencyLock');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (user.actorType === 'SYSTEM' || user.roleId !== 'director') {
      addAudit({ action: 'OPS_EMERGENCY_LOCK_DENIED', target: user.userId, severity: 'warn' });
      return { ok: false, code: 'RBAC_DENIED', error: 'Công tắc khẩn cấp War Room (F_OPS_EMERGENCY_SWITCH) chỉ dành riêng cho Viện trưởng (director).' };
    }
    var p = patch || {};
    if (p.globalLockdown !== undefined) state.opsLocks.globalLockdown = !!p.globalLockdown;
    if (p.readOnlyMode !== undefined) state.opsLocks.readOnlyMode = !!p.readOnlyMode;
    if (p.geofencing !== undefined) state.opsLocks.geofencing = !!p.geofencing;
    saveState(state, true);
    addAudit({
      action: 'SET_OPS_EMERGENCY_LOCK',
      target: 'lockdown=' + state.opsLocks.globalLockdown + ', readOnly=' + state.opsLocks.readOnlyMode + ', geofencing=' + state.opsLocks.geofencing,
      severity: 'warn'
    });
    emitStoreChange('setOpsEmergencyLock', { opsLocks: clone(state.opsLocks) });
    return { ok: true, opsLocks: clone(state.opsLocks) };
  }

  // =========================================================================
  // 10. Các hàm hiện hữu khác (Quiz, API Key, Session, Ban, Expedition, Reset)
  // =========================================================================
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
    var blocked = assertActorWritable('rotateApiKey');
    if (blocked) return blocked;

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
        scope: String((idOrNew && idOrNew.scope) || 'metadata:read').slice(0, 120),
        rateLimit: Number(idOrNew && idOrNew.rateLimit) || 60,
        status: 'active',
        expiresAt: (idOrNew && idOrNew.expiresAt) || '2027-12-31',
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

  function updateApiKey(id, patch) {
    var blocked = assertActorWritable('updateApiKey');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Chỉ Quản trị viên hoặc Viện trưởng mới được cập nhật API Key.' };
    }
    var target = state.apiKeys.find(function (k) { return k.id === id; });
    if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy API Key.' };
    var p = patch || {};
    if (p.deviceName !== undefined) target.deviceName = String(p.deviceName).trim().slice(0, 120);
    if (p.rateLimit !== undefined) target.rateLimit = Math.max(10, Math.min(600, Number(p.rateLimit) || 60));
    if (p.expiresAt !== undefined) target.expiresAt = String(p.expiresAt).trim();
    if (p.scope !== undefined) target.scope = String(p.scope).trim().slice(0, 120) || 'metadata:read';
    if (p.status !== undefined && ['active', 'revoked'].indexOf(String(p.status)) !== -1) target.status = String(p.status);
    saveState(state, true);
    addAudit({ action: 'UPDATE_JETSON_KEY', target: target.id + ' (' + target.rateLimit + ' req/phút)' });
    emitStoreChange('updateApiKey', { item: target });
    return { ok: true, keyItem: clone(target) };
  }

  function deleteApiKey(id) {
    var blocked = assertActorWritable('deleteApiKey');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isAdminOrDirectorUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa API Key.' };
    }
    var before = state.apiKeys.length;
    state.apiKeys = state.apiKeys.filter(function (k) { return k.id !== id; });
    if (state.apiKeys.length === before) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy API Key.' };
    saveState(state, true);
    addAudit({ action: 'DELETE_JETSON_KEY', target: String(id), severity: 'warn' });
    emitStoreChange('deleteApiKey', { id: id });
    return { ok: true, id: id };
  }

  function revokeSession(sessionId) {
    var blocked = assertActorWritable('revokeSession');
    if (blocked) return blocked;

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
    var blocked = assertActorWritable('toggleBan');
    if (blocked) return blocked;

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
        expiresAt: payload.expiresAt || '2026-12-25 00:00',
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

  function deleteBan(banKey) {
    var blocked = assertActorWritable('deleteBan');
    if (blocked) return blocked;

    var user = getCurrentUser();
    if (!isReviewerUser(user)) {
      return { ok: false, code: 'RBAC_DENIED', error: 'Không đủ quyền xóa lệnh chặn.' };
    }
    var before = state.banList.length;
    state.banList = state.banList.filter(function (b) { return b.banKey !== banKey; });
    if (state.banList.length === before) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy lệnh chặn.' };
    saveState(state, true);
    addAudit({ action: 'DELETE_BAN', target: String(banKey), severity: 'warn' });
    emitStoreChange('deleteBan', { banKey: banKey });
    return { ok: true, banKey: banKey };
  }

  function toggleExpeditionJoin(expId) {
    var blocked = assertActorWritable('toggleExpeditionJoin');
    if (blocked) return blocked;

    var item = state.expeditions.find(function (e) { return e.id === expId; });
    if (!item) return { ok: false };
    item.joined = !item.joined;
    item.slotsLeft = Math.max(0, item.slotsLeft + (item.joined ? -1 : 1));
    saveState(state);
    return { ok: true, expedition: clone(item) };
  }

  function setAchievementsPublic(val) {
    var blocked = assertActorWritable('setAchievementsPublic');
    if (blocked) return blocked;

    state.achievements.publicProfile = !!val;
    saveState(state);
    return state.achievements.publicProfile;
  }

  // =========================================================================
  // 10B. Lớp thực thể dùng chung + hợp đồng API mô phỏng (demo tĩnh)
  // Một mô hình cho loài/thực vật/bệnh hại; phân loại, quan sát, tư liệu,
  // bộ dữ liệu, tài khoản và khóa API dùng cùng danh sách/chi tiết/lưu trữ.
  // Mọi ghi đều kiểm tra lại RBAC + ABAC tại store, không chỉ ẩn nút ở UI.
  // =========================================================================
  var ENTITY_DEFS = {
    species: { label: 'Loài và côn trùng', singular: 'hồ sơ loài', collection: 'speciesCatalog', titleFields: ['name', 'latin'], searchFields: ['name', 'latin', 'tag', 'family', 'order', 'provinces'], publicStatuses: ['DaDuyet'] },
    plants: { label: 'Thực vật', singular: 'hồ sơ thực vật', collection: 'speciesCatalog', titleFields: ['name', 'latin'], searchFields: ['name', 'latin', 'tag', 'family', 'order', 'provinces'], publicStatuses: ['DaDuyet'] },
    taxa: { label: 'Bậc phân loại và tên đồng nghĩa', singular: 'tên đồng nghĩa', collection: 'taxonSynonyms', titleFields: ['synonymName', 'acceptedName'], searchFields: ['synonymName', 'acceptedName', 'speciesName', 'source'], publicStatuses: ['DaDuyet', 'Khớp', 'active'] },
    observations: { label: 'Ghi nhận quan sát', singular: 'ghi nhận quan sát', collection: 'observations', titleFields: ['speciesName', 'province'], searchFields: ['speciesName', 'latin', 'province', 'district', 'observer', 'habitat'], publicStatuses: ['DaDuyet'] },
    media: { label: 'Ảnh và tư liệu', singular: 'tư liệu', collection: 'mediaAssets', titleFields: ['title', 'speciesName'], searchFields: ['title', 'speciesName', 'latin', 'license'], publicStatuses: ['DaDuyet'] },
    datasets: { label: 'Bộ dữ liệu', singular: 'bộ dữ liệu', collection: 'datasetReleases', titleFields: ['version', 'summary'], searchFields: ['version', 'summary', 'doi', 'license'], publicStatuses: ['latest', 'published', 'DaDuyet'] },
    accounts: { label: 'Tài khoản', singular: 'tài khoản', collection: 'accounts', titleFields: ['fullName', 'email'], searchFields: ['fullName', 'email', 'station', 'regionScope', 'taxonScope'], publicStatuses: [] },
    'api-keys': { label: 'Khóa và ứng dụng API', singular: 'khóa API', collection: 'apiKeys', titleFields: ['deviceName', 'prefix'], searchFields: ['deviceName', 'scope', 'status'], publicStatuses: [] }
  };
  var ENTITY_WORKFLOW = {
    Nhap: ['ChoDuyet1', 'Archived'],
    ChoDuyet1: ['ChoDuyet2', 'ChoDuyetLai', 'TuChoi', 'Archived'],
    ChoDuyet2: ['DaDuyet', 'ChoDuyetLai', 'TuChoi', 'Archived'],
    ChoDuyetLai: ['ChoDuyet1', 'Archived'],
    TuChoi: ['Nhap', 'ChoDuyet1', 'Archived'],
    DaDuyet: ['ChoDuyetLai', 'Archived'],
    Archived: ['Nhap', 'DaDuyet'],
    active: ['locked', 'deleted'],
    locked: ['active', 'deleted'],
    deleted: ['active'],
    latest: ['archived'],
    archived: ['latest'],
    revoked: ['active']
  };
  var apiRateBuckets = {};

  function entityDef(entity) {
    return ENTITY_DEFS[String(entity || '').trim()] || null;
  }
  function entityTitle(entity, rec) {
    var def = entityDef(entity);
    if (!def || !rec) return 'Bản ghi';
    for (var i = 0; i < def.titleFields.length; i++) {
      if (rec[def.titleFields[i]]) return String(rec[def.titleFields[i]]);
    }
    return def.singular;
  }
  function entityRecords(entity) {
    var user = getCurrentUser();
    if (entity === 'species' || entity === 'plants') {
      var allSpecies = getVisibleSpecies(user.roleId, { includeArchived: true });
      return allSpecies.filter(function (sp) {
        return entity === 'plants' ? sp.group === 'plant' : sp.group !== 'plant';
      });
    }
    if (entity === 'observations') {
      return getVisibleObservations(user.roleId, { includeArchived: true }).map(function (obs) {
        var masked = maskCoordinates(obs, user.roleId);
        return Object.assign({}, obs, masked, { id: obs.id, code: obs.code, status: obs.status });
      });
    }
    var def = entityDef(entity);
    if (!def) return [];
    return clone(state[def.collection] || []);
  }
  function findEntityRecord(entity, id) {
    var key = String(id || '').trim();
    var list = entityRecords(entity);
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (rec.id === key || rec.userId === key || rec.code === key || rec.mediaCode === key || rec.personaId === key) return rec;
    }
    return null;
  }
  function scopeAllows(scopeText, values) {
    var scope = foldText(scopeText || '');
    if (!scope || scope.indexOf('toan') !== -1 || scope.indexOf('tat ca') !== -1 || scope.indexOf('13 tinh') !== -1 || scope.indexOf('theo phan nhom') !== -1 || scope.indexOf('chuyen mon') !== -1) return true;
    var hay = foldText((values || []).join(' '));
    if (!hay) return true;
    var parts = scope.split(/[·,;/&]/).map(function (part) { return part.trim(); }).filter(Boolean);
    if (parts.some(function (part) { return part.length > 2 && hay.indexOf(part) !== -1; })) return true;
    var stop = { va: 1, cua: 1, cac: 1, trong: 1, theo: 1, ban: 1, dia: 1, chi: 1, da: 1, duyet: 1 };
    return scope.split(/\s+/).some(function (word) {
      return word.length > 2 && !stop[word] && hay.indexOf(word) !== -1;
    });
  }
  function entityScopeValues(entity, rec, payload) {
    var src = Object.assign({}, rec || {}, payload || {});
    return {
      region: [src.province, src.regionScope, src.provinces, src.station, src.district].flat().filter(Boolean),
      taxon: [src.speciesName, src.name, src.latin, src.tag, src.group, src.taxonScope, src.acceptedName, src.synonymName].filter(Boolean)
    };
  }
  function authorizeEntity(action, entity, rec, payload) {
    var def = entityDef(entity);
    if (!def) return { ok: false, code: 'UNKNOWN_ENTITY', error: 'Loại dữ liệu không hợp lệ.' };
    var user = getCurrentUser();
    var role = user.roleId || getCurrentRole();
    var status = rec ? String(rec.status || rec.matchStatus || '') : '';
    var isPublic = def.publicStatuses.indexOf(status) !== -1;
    var isOwner = !!(rec && (rec.submittedBy === user.userId || rec.ownerId === user.userId || rec.userId === user.userId));
    var isAdmin = isAdminOrDirectorUser(user);
    var isReviewer = isReviewerUser(user);
    var values = entityScopeValues(entity, rec, payload);
    var inScope = scopeAllows(user.regionScope, values.region) && scopeAllows(user.taxonScope, values.taxon);

    if (action === 'read') {
      if (entity === 'accounts' || entity === 'api-keys') {
        return (isAdmin || isOwner) ? { ok: true } : { ok: false, code: 'FORBIDDEN', error: 'Trang này dành cho quản trị viên.' };
      }
      if (isPublic || isOwner || isAdmin) return { ok: true };
      if (isReviewer && inScope) return { ok: true };
      return { ok: false, code: 'FORBIDDEN', error: 'Bạn chưa có quyền xem bản ghi này.' };
    }
    if (user.status === 'locked' || user.status === 'deleted') {
      return { ok: false, code: 'ACCOUNT_LOCKED', error: 'Tài khoản đang bị khóa hoặc đã thu hồi.' };
    }
    if (action === 'review') {
      if (user.actorType === 'SYSTEM') return { ok: false, code: 'SYSTEM_CANNOT_REVIEW', error: 'Hệ thống tự động chỉ được đề xuất, không tự duyệt khoa học.' };
      if (!isReviewer) return { ok: false, code: 'FORBIDDEN', error: 'Chỉ chuyên gia, quản trị viên hoặc viện trưởng mới được kiểm duyệt.' };
      if (rec && rec.submittedBy === user.userId) return { ok: false, code: 'SELF_REVIEW', error: 'Không được tự duyệt bản ghi do chính bạn gửi.' };
      if (!isAdmin && !inScope) return { ok: false, code: 'OUT_OF_SCOPE', error: 'Bản ghi nằm ngoài vùng hoặc nhóm loài được giao.' };
      return { ok: true };
    }
    if (entity === 'accounts' || entity === 'api-keys' || entity === 'datasets') {
      return isAdmin ? { ok: true } : { ok: false, code: 'FORBIDDEN', error: 'Việc này dành cho quản trị viên.' };
    }
    if (action === 'create') {
      if (role === 'guest') return { ok: false, code: 'FORBIDDEN', error: 'Hãy đăng nhập để đóng góp.' };
      return { ok: true };
    }
    if (action === 'update' || action === 'archive' || action === 'restore') {
      if (isAdmin) return { ok: true };
      if (isOwner && ['Nhap', 'ChoDuyet1', 'ChoDuyetLai', 'TuChoi', 'Archived'].indexOf(status) !== -1) return { ok: true };
      if (isReviewer && inScope && action !== 'restore') return { ok: true };
      return { ok: false, code: 'FORBIDDEN', error: 'Bạn chỉ sửa được bản nháp hoặc bản chờ bổ sung của mình trong phạm vi được giao.' };
    }
    return { ok: false, code: 'FORBIDDEN', error: 'Hành động không được phép.' };
  }
  function publicEntityRecord(entity, rec) {
    var out = clone(rec || {});
    delete out.hash;
    delete out.prevHash;
    if (entity === 'api-keys') {
      delete out.plaintextOnce;
      delete out.secret;
    }
    if (entity === 'accounts') {
      delete out.securityStamp;
      delete out.recoveryCodes;
    }
    return out;
  }
  function listEntities(entity, opts) {
    var def = entityDef(entity);
    if (!def) return { ok: false, code: 'UNKNOWN_ENTITY', error: 'Loại dữ liệu không hợp lệ.' };
    var o = opts || {};
    var q = foldText(o.q || '');
    var status = String(o.status || 'all');
    var sort = String(o.sort || 'updatedAt');
    var dir = o.direction === 'asc' ? 1 : -1;
    var limit = Math.max(1, Math.min(100, Number(o.limit) || 10));
    var cursor = Math.max(0, Number(o.cursor) || 0);
    var rows = entityRecords(entity).filter(function (rec) {
      if (!authorizeEntity('read', entity, rec).ok) return false;
      if (!o.includeArchived && (isArchivedStatus(rec.status) || rec.status === 'deleted' || rec.status === 'archived')) return false;
      if (status !== 'all' && String(rec.status || rec.matchStatus || '') !== status) return false;
      if (q) {
        var hay = foldText(def.searchFields.map(function (field) {
          var value = rec[field];
          return Array.isArray(value) ? value.join(' ') : (value || '');
        }).join(' '));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    rows.sort(function (a, b) {
      var av = a[sort] || a.updatedAt || a.createdAt || entityTitle(entity, a);
      var bv = b[sort] || b.updatedAt || b.createdAt || entityTitle(entity, b);
      return String(av).localeCompare(String(bv), 'vi', { numeric: true }) * dir;
    });
    var total = rows.length;
    var page = rows.slice(cursor, cursor + limit).map(function (rec) { return publicEntityRecord(entity, rec); });
    return {
      ok: true,
      entity: entity,
      label: def.label,
      data: page,
      pagination: {
        cursor: cursor,
        limit: limit,
        total: total,
        nextCursor: cursor + limit < total ? String(cursor + limit) : null,
        hasMore: cursor + limit < total
      }
    };
  }
  function getEntity(entity, id) {
    var rec = findEntityRecord(entity, id);
    if (!rec) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
    var auth = authorizeEntity('read', entity, rec);
    if (!auth.ok) return auth;
    return { ok: true, entity: entity, data: publicEntityRecord(entity, rec) };
  }
  function entityHistory(entity, id) {
    var rec = findEntityRecord(entity, id);
    if (!rec) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
    var auth = authorizeEntity('read', entity, rec);
    if (!auth.ok) return auth;
    var title = entityTitle(entity, rec);
    var rows = (state.auditLog || []).filter(function (log) {
      var target = String(log.target || '');
      return target.indexOf(String(rec.id || '')) !== -1 || target.indexOf(title) !== -1;
    }).slice(0, 20).map(function (log) {
      return { id: log.id, time: log.time, actor: log.actor, action: log.action, target: log.target, severity: log.severity };
    });
    return { ok: true, data: rows };
  }
  function restoreEntity(entity, id) {
    var blocked = assertActorWritable('restoreEntity');
    if (blocked) return blocked;
    var rec = findEntityRecord(entity, id);
    if (!rec) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi để khôi phục.' };
    var auth = authorizeEntity('restore', entity, rec);
    if (!auth.ok) return auth;
    var result;
    if (entity === 'accounts') result = setAccountStatus(rec.userId, 'active', 'Khôi phục từ trung tâm dữ liệu');
    else if (entity === 'api-keys') result = updateApiKey(rec.id, { status: 'active' });
    else if (entity === 'datasets') result = updateDatasetRelease(rec.id, { status: 'latest' });
    else if (entity === 'species' || entity === 'plants') {
      var target = state.speciesCatalog.find(function (sp) { return sp.id === rec.id; });
      if (!target) return { ok: false, code: 'NOT_FOUND', error: 'Hồ sơ gốc chưa có bản lưu trữ để khôi phục.' };
      target.status = 'ChoDuyetLai';
      target.updatedAt = nowIso();
      (state.speciesRevisions || []).forEach(function (rev) { if (rev.targetId === target.id) rev.status = 'ChoDuyetLai'; });
      saveState(state, true);
      addAudit({ action: 'RESTORE_SPECIES', target: target.name + ' · Chờ kiểm duyệt lại' });
      emitStoreChange('restoreEntity', { entity: entity, id: rec.id });
      result = { ok: true, entity: clone(target) };
    } else {
      var def = entityDef(entity);
      var row = (state[def.collection] || []).find(function (item) { return item.id === rec.id || item.code === rec.id || item.mediaCode === rec.id; });
      if (!row) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi để khôi phục.' };
      row.status = entity === 'taxa' ? 'ChoDuyet1' : 'ChoDuyetLai';
      row.updatedAt = nowIso();
      saveState(state, true);
      addAudit({ action: 'RESTORE_ENTITY', target: entityTitle(entity, row) + ' · Chờ kiểm duyệt lại' });
      emitStoreChange('restoreEntity', { entity: entity, id: rec.id });
      result = { ok: true, data: publicEntityRecord(entity, row) };
    }
    return result && result.ok ? { ok: true, entity: entity, data: publicEntityRecord(entity, result.account || result.keyItem || result.release || result.entity || result.data || rec) } : result;
  }
  function archiveEntity(entity, id) {
    var rec = findEntityRecord(entity, id);
    if (!rec) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
    var auth = authorizeEntity('archive', entity, rec);
    if (!auth.ok) return auth;
    if (entity === 'species' || entity === 'plants') return deleteOrArchiveSpeciesEntity(rec.id, false);
    if (entity === 'observations') return deleteObservation(rec.id, {});
    if (entity === 'media') return deleteMediaAsset(rec.id);
    if (entity === 'datasets') return updateDatasetRelease(rec.id, { status: 'archived' });
    if (entity === 'accounts') return setAccountStatus(rec.userId, 'deleted', 'Xóa mềm từ trung tâm dữ liệu');
    if (entity === 'api-keys') return rotateApiKey(rec.id, 'revoke');
    if (entity === 'taxa') {
      var row = state.taxonSynonyms.find(function (item) { return item.id === rec.id; });
      if (!row) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy tên đồng nghĩa.' };
      row.status = 'Archived';
      row.updatedAt = nowIso();
      saveState(state, true);
      addAudit({ action: 'ARCHIVE_TAXON_SYNONYM', target: row.synonymName });
      emitStoreChange('archiveEntity', { entity: entity, id: rec.id });
      return { ok: true, archived: true, id: rec.id };
    }
    return { ok: false, code: 'UNSUPPORTED', error: 'Loại dữ liệu này chưa hỗ trợ lưu trữ.' };
  }
  function transitionEntity(entity, id, nextStatus, opts) {
    var blocked = assertActorWritable('transitionEntity');
    if (blocked) return blocked;
    var rec = findEntityRecord(entity, id);
    if (!rec) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
    var current = String(rec.status || rec.matchStatus || 'Nhap');
    var allowed = ENTITY_WORKFLOW[current] || [];
    if (allowed.indexOf(nextStatus) === -1) {
      return { ok: false, code: 'INVALID_TRANSITION', error: 'Không thể chuyển từ trạng thái hiện tại sang trạng thái đã chọn.' };
    }
    var isReviewTransition = ['ChoDuyet2', 'DaDuyet', 'TuChoi'].indexOf(nextStatus) !== -1;
    var auth = authorizeEntity(isReviewTransition ? 'review' : 'update', entity, rec);
    if (!auth.ok) return auth;
    var o = opts || {};
    if ((entity === 'species' || entity === 'plants' || entity === 'observations' || entity === 'media' || entity === 'taxa') &&
        ((nextStatus === 'ChoDuyet1' && ['Nhap', 'ChoDuyetLai', 'TuChoi'].indexOf(current) !== -1) || nextStatus === 'ChoDuyetLai')) {
      var workflowDef = entityDef(entity);
      var workflowRow = (state[workflowDef.collection] || []).find(function (item) { return item.id === rec.id; });
      if (!workflowRow) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
      workflowRow.status = nextStatus;
      if (o.assigneeId) workflowRow.assigneeId = String(o.assigneeId);
      if (o.dueAt) workflowRow.dueAt = String(o.dueAt);
      if (o.note) workflowRow.reviewNote = String(o.note).slice(0, 500);
      workflowRow.updatedAt = nowIso();
      if (entity === 'species' || entity === 'plants') {
        (state.speciesRevisions || []).forEach(function (rev) { if (rev.targetId === workflowRow.id) rev.status = nextStatus; });
      }
      saveState(state, true);
      addAudit({ action: 'TRANSITION_ENTITY', target: entityTitle(entity, workflowRow) + ' · ' + getStatusLabel(nextStatus) });
      emitStoreChange('transitionEntity', { entity: entity, id: rec.id, status: nextStatus });
      return { ok: true, data: publicEntityRecord(entity, workflowRow) };
    }
    if (entity === 'species' || entity === 'plants') {
      if (nextStatus === 'Archived') return archiveEntity(entity, id);
      if (current === 'Archived') return restoreEntity(entity, id);
      return reviewSpeciesEntity(rec.id, { approve: nextStatus !== 'TuChoi', note: o.note || '' });
    }
    if (entity === 'observations') {
      if (nextStatus === 'Archived') return archiveEntity(entity, id);
      if (current === 'Archived') return restoreEntity(entity, id);
      if (nextStatus === 'ChoDuyet1') return updateObservation(rec.id, { submitForReview: true });
      return reviewObservation(rec.id, { approve: nextStatus !== 'TuChoi', note: o.note || '' });
    }
    if (entity === 'media') {
      if (nextStatus === 'Archived') return archiveEntity(entity, id);
      if (current === 'Archived') return restoreEntity(entity, id);
      return reviewMediaAsset(rec.id, { approve: nextStatus !== 'TuChoi', note: o.note || '' });
    }
    if (nextStatus === 'Archived' || nextStatus === 'deleted' || nextStatus === 'archived') return archiveEntity(entity, id);
    if (current === 'Archived' || current === 'deleted' || current === 'archived') return restoreEntity(entity, id);
    var def = entityDef(entity);
    var row = (state[def.collection] || []).find(function (item) { return item.id === rec.id || item.userId === rec.id; });
    if (!row) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
    row.status = nextStatus;
    if (o.assigneeId) row.assigneeId = String(o.assigneeId);
    if (o.dueAt) row.dueAt = String(o.dueAt);
    row.updatedAt = nowIso();
    saveState(state, true);
    addAudit({ action: 'TRANSITION_ENTITY', target: entityTitle(entity, row) + ' · ' + getStatusLabel(nextStatus) });
    emitStoreChange('transitionEntity', { entity: entity, id: rec.id, status: nextStatus });
    return { ok: true, data: publicEntityRecord(entity, row) };
  }
  function createEntity(entity, payload) {
    var auth = authorizeEntity('create', entity, null, payload || {});
    if (!auth.ok) return auth;
    var data = payload || {};
    if (entity === 'species' || entity === 'plants') {
      return upsertSpeciesEntity(Object.assign({}, data, { group: entity === 'plants' ? 'plant' : (data.group || 'insect'), kind: entity === 'plants' ? 'plant' : 'species' }));
    }
    if (entity === 'taxa') return upsertTaxonChange(data);
    if (entity === 'observations') return submitObservation(data);
    if (entity === 'media') return createMediaAsset(data);
    if (entity === 'datasets') return createDatasetRelease(data);
    if (entity === 'accounts') return createAccount(data);
    if (entity === 'api-keys') return rotateApiKey(data, 'create');
    return { ok: false, code: 'UNSUPPORTED', error: 'Loại dữ liệu này chưa hỗ trợ tạo mới.' };
  }
  function updateEntity(entity, id, payload) {
    var rec = findEntityRecord(entity, id);
    if (!rec) return { ok: false, code: 'NOT_FOUND', error: 'Không tìm thấy bản ghi.' };
    var auth = authorizeEntity('update', entity, rec, payload || {});
    if (!auth.ok) return auth;
    var data = Object.assign({}, payload || {}, { id: rec.id });
    if (entity === 'species' || entity === 'plants') return upsertSpeciesEntity(data);
    if (entity === 'taxa') return upsertTaxonChange(data);
    if (entity === 'observations') return updateObservation(rec.id, payload || {});
    if (entity === 'media') return updateMediaAsset(rec.id, payload || {});
    if (entity === 'datasets') return updateDatasetRelease(rec.id, payload || {});
    if (entity === 'accounts') return updateAccount(rec.userId, payload || {});
    if (entity === 'api-keys') return updateApiKey(rec.id, payload || {});
    return { ok: false, code: 'UNSUPPORTED', error: 'Loại dữ liệu này chưa hỗ trợ cập nhật.' };
  }
  function validateApiKeyForRequest(headers, requiredScope) {
    var h = headers || {};
    var raw = String(h['x-api-key'] || h['X-Api-Key'] || h.authorization || h.Authorization || '').replace(/^Bearer\s+/i, '').trim();
    if (!raw) return { ok: false, status: 401, code: 'UNAUTHORIZED', error: 'Thiếu khóa API.' };
    var key = (state.apiKeys || []).find(function (item) {
      return item.status === 'active' && (raw === item.id || raw.slice(0, 12) === String(item.prefix || '').slice(0, 12));
    });
    if (!key && raw.indexOf('kb_live_') !== 0) return { ok: false, status: 401, code: 'UNAUTHORIZED', error: 'Khóa API không hợp lệ.' };
    var scopes = String((key && key.scope) || 'metadata:read').split(/[\s,]+/);
    if (requiredScope && scopes.indexOf(requiredScope) === -1 && scopes.indexOf('admin') === -1) {
      return { ok: false, status: 403, code: 'FORBIDDEN', error: 'Khóa API không có phạm vi cần thiết.' };
    }
    var bucketKey = (key && key.id) || raw.slice(0, 12);
    var now = Date.now();
    var bucket = (apiRateBuckets[bucketKey] || []).filter(function (at) { return now - at < 60000; });
    var limit = Number(key && key.rateLimit) || 60;
    if (bucket.length >= limit) return { ok: false, status: 429, code: 'RATE_LIMITED', error: 'Đã vượt giới hạn tần suất.', retryAfterSeconds: 60 };
    bucket.push(now);
    apiRateBuckets[bucketKey] = bucket;
    return { ok: true, key: key ? publicEntityRecord('api-keys', key) : { scope: 'metadata:read', rateLimit: limit } };
  }
  function simulateApiRequest(request) {
    var req = request || {};
    var method = String(req.method || 'GET').toUpperCase();
    var path = String(req.path || '/api/v1/species').split('?')[0].replace(/\/+$/, '') || '/api/v1/species';
    var query = req.query || {};
    var body = req.body || {};
    var headers = req.headers || {};
    var match = path.match(/^\/api\/v1\/(species|plants|taxa|observations|media|datasets|accounts|api-keys)(?:\/([^/]+))?(?:\/(restore|transition|history))?$/);
    if (path === '/api/v1/health') {
      return { ok: true, status: 200, simulated: true, data: { status: 'ok', version: 'v1', time: nowIso() } };
    }
    if (!match) return { ok: false, status: 404, simulated: true, error: { code: 'NOT_FOUND', message: 'Đường dẫn không tồn tại trong hợp đồng mô phỏng.' } };
    var entity = match[1];
    var id = match[2] ? decodeURIComponent(match[2]) : null;
    var action = match[3] || null;
    var requiredScope = method === 'GET' ? 'metadata:read' : 'metadata:write';
    var keyAuth = validateApiKeyForRequest(headers, requiredScope);
    if (!keyAuth.ok) {
      return { ok: false, status: keyAuth.status, simulated: true, error: { code: keyAuth.code, message: keyAuth.error }, retryAfterSeconds: keyAuth.retryAfterSeconds || null };
    }
    var idempotencyKey = headers['idempotency-key'] || headers['Idempotency-Key'];
    if (method === 'POST' && idempotencyKey) {
      var dup = findIdempotencyRecord('api:' + entity, idempotencyKey);
      if (dup) return { ok: true, status: 200, simulated: true, idempotentReplay: true, data: getEntity(entity, dup.targetId).data || null };
    }
    var result;
    var status = 200;
    if (method === 'GET' && !id) result = listEntities(entity, query);
    else if (method === 'GET' && action === 'history') result = entityHistory(entity, id);
    else if (method === 'GET') result = getEntity(entity, id);
    else if (method === 'POST' && !id) { result = createEntity(entity, body); status = 201; }
    else if (method === 'POST' && action === 'restore') result = restoreEntity(entity, id);
    else if (method === 'POST' && action === 'transition') result = transitionEntity(entity, id, body.status, body);
    else if ((method === 'PATCH' || method === 'PUT') && id) {
      var current = findEntityRecord(entity, id);
      if (body.version !== undefined && current && Number(body.version) !== Number(current.version || 0)) {
        return { ok: false, status: 409, simulated: true, error: { code: 'VERSION_CONFLICT', message: 'Bản ghi đã thay đổi; hãy tải lại trước khi sửa.' } };
      }
      result = updateEntity(entity, id, body);
    } else if (method === 'DELETE' && id) result = archiveEntity(entity, id);
    else return { ok: false, status: 405, simulated: true, error: { code: 'METHOD_NOT_ALLOWED', message: 'Phương thức không được hỗ trợ cho đường dẫn này.' } };

    if (!result || result.ok === false) {
      var code = result && result.code;
      return {
        ok: false,
        status: code === 'NOT_FOUND' ? 404 : (code === 'VALIDATION_ERROR' ? 422 : 403),
        simulated: true,
        error: { code: code || 'ERROR', message: (result && (result.error || result.message)) || 'Yêu cầu không thành công.' }
      };
    }
    var data = result.data || result.entity || result.observation || result.media || result.release || result.account || result.keyItem || result.synonym || result.taxonNode || result;
    if (method === 'POST' && idempotencyKey && data && data.id) recordIdempotencyKey('api:' + entity, idempotencyKey, data.id);
    addAudit({ action: 'API_SIMULATED_REQUEST', target: method + ' ' + path + ' · ' + status });
    return { ok: true, status: status, simulated: true, data: data, pagination: result.pagination || null };
  }


  function resetDemoData() {
    var fresh = buildInitialState();
    saveState(fresh, true);
    emitStoreChange('reset');
    return clone(fresh);
  }

  // =========================================================================
  // 11. Xuất API công khai window.WIKI_STORE
  // =========================================================================
  root.WIKI_STORE = {
    STORAGE_KEY: STORE_KEY,
    LEGACY_KEYS: LEGACY_KEYS,
    getState: function () { return clone(state); },
    getCurrentUser: getCurrentUser,
    isApprovedStatus: isApprovedStatus,
    isArchivedStatus: isArchivedStatus,
    getStatusLabel: getStatusLabel,
    // R1: Tài khoản, RBAC 41 vai trò, Phiên & Bảo mật
    listAccounts: listAccounts,
    getAccount: getAccount,
    createAccount: createAccount,
    updateAccount: updateAccount,
    setAccountStatus: setAccountStatus,
    updateAccountSelfPrefs: updateAccountSelfPrefs,
    exportPersonalData: exportPersonalData,
    requestAccountDeactivation: requestAccountDeactivation,
    managePasskey: managePasskey,
    setTotpEnabled: setTotpEnabled,
    regenerateRecoveryCodes: regenerateRecoveryCodes,
    // R2-A: Loài, Thực vật, Bệnh hại & Phân loại
    getVisibleSpecies: getVisibleSpecies,
    upsertSpeciesEntity: upsertSpeciesEntity,
    reviewSpeciesEntity: reviewSpeciesEntity,
    deleteOrArchiveSpeciesEntity: deleteOrArchiveSpeciesEntity,
    upsertTaxonChange: upsertTaxonChange,
    deleteTaxonSynonym: deleteTaxonSynonym,
    // R2-B: Quan sát thực địa & Kiểm duyệt 4 mắt
    getVisibleObservations: getVisibleObservations,
    maskCoordinates: maskCoordinates,
    submitObservation: submitObservation,
    updateObservation: updateObservation,
    deleteObservation: deleteObservation,
    reviewObservation: reviewObservation,
    // R2-B/C: Herbarium, Mượn mẫu, Bộ sưu tập, Sổ tay, Thông báo
    listHerbarium: listHerbarium,
    createHerbarium: createHerbarium,
    updateHerbarium: updateHerbarium,
    deleteHerbarium: deleteHerbarium,
    createExchangeRequest: createExchangeRequest,
    updateExchangeStatus: updateExchangeStatus,
    deleteExchangeRequest: deleteExchangeRequest,
    toggleWatchlist: toggleWatchlist,
    setWatchlistNote: setWatchlistNote,
    addToCollection: addToCollection,
    updateSavedSearch: updateSavedSearch,
    removeSavedSearch: removeSavedSearch,
    upsertCollectionFolder: upsertCollectionFolder,
    deleteCollectionFolder: deleteCollectionFolder,
    addFieldNote: addFieldNote,
    updateFieldNote: updateFieldNote,
    deleteFieldNote: deleteFieldNote,
    createNotification: createNotification,
    pushNotification: pushNotification,
    markNotificationRead: markNotificationRead,
    deleteNotification: deleteNotification,
    clearReadNotifications: clearReadNotifications,
    // R2-C: Dataset, Media, Cảnh báo, Mô hình, Sao lưu, Webhook, COI, Diễn đàn, Ops
    createDatasetRelease: createDatasetRelease,
    updateDatasetRelease: updateDatasetRelease,
    deleteDatasetRelease: deleteDatasetRelease,
    createMediaAsset: createMediaAsset,
    updateMediaAsset: updateMediaAsset,
    reviewMediaAsset: reviewMediaAsset,
    deleteMediaAsset: deleteMediaAsset,
    createPestAlert: createPestAlert,
    updatePestAlert: updatePestAlert,
    deletePestAlert: deletePestAlert,
    createModelVersion: createModelVersion,
    updateModelVersion: updateModelVersion,
    deleteModelVersion: deleteModelVersion,
    createBackup: createBackup,
    verifyOrRestoreBackup: verifyOrRestoreBackup,
    deleteBackup: deleteBackup,
    createWebhook: createWebhook,
    updateWebhook: updateWebhook,
    deleteWebhook: deleteWebhook,
    logWebhookDispatch: logWebhookDispatch,
    createConflictCase: createConflictCase,
    resolveConflictCase: resolveConflictCase,
    deleteConflictCase: deleteConflictCase,
    addDiscussion: addDiscussion,
    updateDiscussion: updateDiscussion,
    deleteDiscussion: deleteDiscussion,
    deleteDiscussionReply: deleteDiscussionReply,
    toggleDiscussionVote: toggleDiscussionVote,
    addDiscussionReply: addDiscussionReply,
    createOpsIncident: createOpsIncident,
    updateOpsIncident: updateOpsIncident,
    setOpsEmergencyLock: setOpsEmergencyLock,
    // Học tập, API Key, Phiên, Ban, AuditLog Hash-Chain
    recordQuizResult: recordQuizResult,
    addAudit: addAudit,
    verifyAuditChain: verifyAuditChain,
    rotateApiKey: rotateApiKey,
    updateApiKey: updateApiKey,
    deleteApiKey: deleteApiKey,
    revokeSession: revokeSession,
    toggleBan: toggleBan,
    deleteBan: deleteBan,
    toggleExpeditionJoin: toggleExpeditionJoin,
    setAchievementsPublic: setAchievementsPublic,
    entityDefinitions: ENTITY_DEFS,
    authorizeEntity: authorizeEntity,
    listEntities: listEntities,
    getEntity: getEntity,
    createEntity: createEntity,
    updateEntity: updateEntity,
    archiveEntity: archiveEntity,
    restoreEntity: restoreEntity,
    transitionEntity: transitionEntity,
    entityHistory: entityHistory,
    simulateApiRequest: simulateApiRequest,
    resetDemoData: resetDemoData,
    subscribe: function (fn) {
      if (typeof fn !== 'function') return function () {};
      var handler = function (e) { fn(e.detail); };
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('wiki:storechange', handler);
        return function () { window.removeEventListener('wiki:storechange', handler); };
      }
      return function () {};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
