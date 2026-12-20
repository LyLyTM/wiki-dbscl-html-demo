// Logic tương tác & dữ liệu miền cho Nhóm Cộng đồng, Học tập & Thành tựu (P59..P69)
// Tuân thủ web-design-guidelines: dựng DOM động hoàn toàn bằng createElement + textContent (cấm innerHTML với dữ liệu động).
(function () {
  'use strict';

  // ===== 1. Tiện ích DOM & Lưu trữ an toàn =====
  function el(tag, props, children) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k === 'style' && typeof v === 'object') {
          Object.keys(v).forEach(function (sk) { node.style[sk] = v[sk]; });
        } else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = v[dk]; });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var arr = Array.isArray(children) ? children : [children];
      arr.forEach(function (ch) {
        if (ch === undefined || ch === null || ch === false) return;
        if (typeof ch === 'string' || typeof ch === 'number') {
          node.appendChild(document.createTextNode(String(ch)));
        } else if (ch instanceof Node) {
          node.appendChild(ch);
        }
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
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
    var s = String(status || '').trim();
    if (isApproved(s)) return 'Đã duyệt';
    if (s === 'ChoDuyet1' || s === 'ChờDuyệt' || s === 'Chờ duyệt') return 'Chờ duyệt vòng 1';
    if (s === 'ChoDuyet2') return 'Chờ duyệt vòng 2';
    if (s === 'Nhap' || s === 'Nháp') return 'Bản nháp';
    if (s === 'TuChoi' || s === 'TừChối') return 'Từ chối';
    return s || 'Đã duyệt';
  }

  function sanitizeHref(url) {
    var s = String(url || '').trim();
    if (!s || s === '#') return '';
    if (/^https?:\/\//i.test(s) && s.indexOf('@') === -1) return s;
    if (/^(?:\.\.?\/)?[a-z0-9_/-]+\.html(?:[?#][a-z0-9_=&%-]*)?$/i.test(s)) return s;
    return '';
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function notify(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isErr);
    }
  }

  function iconSvg(name, size) {
    if (window.WIKI_ICONS && typeof window.WIKI_ICONS.create === 'function') {
      return window.WIKI_ICONS.create(name, size || 18);
    }
    return el('span', { className: 'ds-badge ds-badge--mono', textContent: '[' + name + ']' });
  }

  function speciesSvgIcon(sp, size) {
    var name = (window.WIKI_ICONS && typeof window.WIKI_ICONS.speciesIconName === 'function')
      ? window.WIKI_ICONS.speciesIconName(sp)
      : 'leaf';
    return iconSvg(name, size || 18);
  }

  function getRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    return 'guest';
  }

  function getProfile() {
    var role = getRole();
    if (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.getManifestForRole === 'function') {
      return window.WIKI_MANIFEST.getManifestForRole(role).userProfile;
    }
    return {
      userId: 'U-MEM-104',
      fullName: 'Nguyễn Minh Khoa',
      station: 'Trạm Cần Thơ – Hậu Giang',
      regionScope: 'Cần Thơ · Hậu Giang · Vĩnh Long',
      roleId: role
    };
  }

  function getSpeciesPool() {
    return Array.isArray(window.WIKI_SPECIES) && window.WIKI_SPECIES.length ? window.WIKI_SPECIES : [];
  }

  function formatDateVN(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      var dd = String(d.getDate()).padStart(2, '0');
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      var yyyy = d.getFullYear();
      return dd + '/' + mm + '/' + yyyy;
    } catch (_) {
      return String(iso);
    }
  }

  function copyText(text, successTitle) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        notify(successTitle || 'Đã sao chép', 'Nội dung đã được đưa vào bộ nhớ tạm.');
      }).catch(function () {
        notify('Không thể tự động sao chép', 'Vui lòng chọn và nhấn Ctrl+C thủ công.', true);
      });
    } else {
      notify('Sao chép thủ công', 'Trình duyệt hiện tại không hỗ trợ Clipboard API.', true);
    }
  }

  function downloadJsonFile(filename, dataObj) {
    var blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ===== 2. Kho dữ liệu miền chuẩn hóa (ưu tiên đọc từ window.WIKI_* nếu có) =====
  var MEKONG_PROVINCES = [
    { id: 'can-tho', name: 'Cần Thơ', cluster: 'Trung tâm Tây Nam Bộ', station: 'Trạm Cần Thơ – Hậu Giang', coordinator: 'Nguyễn Minh Khoa (CTV thực địa)', speciesCount: 642, focus: 'Côn trùng ruộng lúa, thiên địch & trạm dữ liệu Viện Lúa ĐBSCL', coords: '10.0452°N, 105.7469°E' },
    { id: 'an-giang', name: 'An Giang', cluster: 'Tứ giác Long Xuyên', station: 'Trạm Tứ giác Long Xuyên', coordinator: 'TS. Lê Thị Thảo Nguyên', speciesCount: 718, focus: 'Lúa mùa nổi, rừng tràm Trà Sư & bẫy đèn giám sát rầy di trú', coords: '10.5216°N, 105.1259°E' },
    { id: 'dong-thap', name: 'Đồng Tháp', cluster: 'Đồng Tháp Mười', station: 'Trạm VQG Tràm Chim', coordinator: 'ThS. Phạm Văn Hữu', speciesCount: 695, focus: 'Sen hồng, sếu đầu đỏ, đất ngập nước theo mùa lũ', coords: '10.7158°N, 105.5241°E' },
    { id: 'kien-giang', name: 'Kiên Giang', cluster: 'Tứ giác Long Xuyên & Biển Tây', station: 'Trạm VQG U Minh Thượng & Phú Quốc', coordinator: 'ThS. Trần Quốc Bảo', speciesCount: 584, focus: 'Rừng tràm than bùn, thực vật ven đảo & bướm rừng', coords: '10.0125°N, 105.0809°E' },
    { id: 'ca-mau', name: 'Cà Mau', cluster: 'Bán đảo Cà Mau', station: 'Trạm VQG Mũi Cà Mau', coordinator: 'KS. Huỳnh Ngọc Mai', speciesCount: 540, focus: 'Hệ sinh thái rừng ngập mặn đước – mắm & thủy sinh cửa sông', coords: '8.9261°N, 104.9602°E' },
    { id: 'hau-giang', name: 'Hậu Giang', cluster: 'Trung tâm Tây Nam Bộ', station: 'Trạm Bảo tồn Lung Ngọc Hoàng', coordinator: 'CN. Võ Thành Đạt', speciesCount: 412, focus: 'Đất ngập nước nội đồng, thực vật thủy sinh & chim nước', coords: '9.7579°N, 105.6413°E' },
    { id: 'vinh-long', name: 'Vĩnh Long', cluster: 'Cù lao sông Tiền – sông Hậu', station: 'Trạm Vườn cây ăn trái Cù lao An Bình', coordinator: 'KS. Đặng Minh Trí', speciesCount: 468, focus: 'Thiên địch vườn cây ăn trái (bọ rùa, kiến vàng, ong ký sinh)', coords: '10.2397°N, 105.9572°E' },
    { id: 'ben-tre', name: 'Bến Tre', cluster: 'Duyên hải Cửa Đại – Hàm Luông', station: 'Trạm Sinh thái Dừa & Rừng ngập mặn Thạnh Phú', coordinator: 'ThS. Nguyễn Thị Lan', speciesCount: 429, focus: 'Dừa nước, sâu đầu đen hại dừa & thiên địch bản địa', coords: '10.2434°N, 106.3756°E' },
    { id: 'tien-giang', name: 'Tiền Giang', cluster: 'Bắc sông Tiền', station: 'Trạm Nghiên cứu Cây ăn quả Long Định', coordinator: 'TS. Bùi Văn Sơn', speciesCount: 486, focus: 'Sâu đục trái, rầy phấn trắng & thực vật bờ kênh', coords: '10.4493°N, 106.3421°E' },
    { id: 'long-an', name: 'Long An', cluster: 'Đồng Tháp Mười', station: 'Trạm Láng Sen – Tân Hưng', coordinator: 'CN. Lê Hoàng Phúc', speciesCount: 451, focus: 'Rừng tràm, lúa mùa nổi & vùng đệm Đồng Tháp Mười', coords: '10.6956°N, 106.2431°E' },
    { id: 'tra-vinh', name: 'Trà Vinh', cluster: 'Duyên hải Cổ Chiên – Định An', station: 'Trạm Sinh thái Ven biển Cầu Ngang', coordinator: 'KS. Kim Thị Ngọc Hân', speciesCount: 389, focus: 'Rừng ngập mặn ven biển, dừa nước & đa dạng sinh học cù lao', coords: '9.9347°N, 106.3452°E' },
    { id: 'soc-trang', name: 'Sóc Trăng', cluster: 'Bán đảo Cà Mau', station: 'Trạm Đất ngập nước Cù Lao Dung', coordinator: 'ThS. Lý Minh Tâm', speciesCount: 405, focus: 'Lúa thơm – tôm, rừng bần ven cửa sông Hậu', coords: '9.6025°N, 105.9739°E' },
    { id: 'bac-lieu', name: 'Bạc Liêu', cluster: 'Bán đảo Cà Mau', station: 'Trạm Vườn chim Bạc Liêu', coordinator: 'CN. Phan Thanh Tùng', speciesCount: 374, focus: 'Thực vật chịu mặn, chim nước di cư & mô hình lúa – tôm', coords: '9.2941°N, 105.7216°E' }
  ];

  var ACHIEVEMENT_TIERS = [
    { name: 'Người khám phá', min: 0, desc: 'Bắt đầu hành trình ghi nhận đa dạng sinh học ĐBSCL.' },
    { name: 'Nhà quan sát', min: 25, desc: 'Có ít nhất 25 điểm từ các hồ sơ Taxon được duyệt qua 4 mắt.' },
    { name: 'Nhà sưu tầm mẫu', min: 100, desc: 'Đóng góp ổn định hệ dữ liệu loài và sinh cảnh địa phương.' },
    { name: 'Chuyên gia loài', min: 250, desc: 'Đóng góp chiều sâu khoa học được cộng đồng kiểm chứng.' },
    { name: 'Đại sứ Mekong', min: 500, desc: 'Cột mốc danh dự dành cho người bền bỉ gìn giữ tri thức Cửu Long.' }
  ];

  var ACHIEVEMENT_BADGES = [
    { code: 'first_contribution', name: 'Đóng góp đầu tiên', threshold: 10, type: 'core', desc: 'Đạt tối thiểu 10 điểm từ đóng góp Taxon bậc Loài hoặc 5 bậc khác đã duyệt.' },
    { code: 'persistent_contributor', name: 'Người bền bỉ', threshold: 50, type: 'core', desc: 'Tích lũy 50 điểm hợp lệ trong sổ cái PointLedger không thu hồi.' },
    { code: 'citizen_scientist', name: 'Nhà khoa học cộng đồng', threshold: 150, type: 'core', desc: 'Đạt 150 điểm đóng góp tri thức chuẩn xác qua thẩm định 4 mắt.' },
    { code: 'verified_creator_profile', name: 'Hồ sơ xác minh liên hệ', threshold: 0, type: 'profile', desc: 'Hoàn thiện tên, giới thiệu, URL hồ sơ và xác minh Email + SĐT OTP (chỉ xác nhận kênh liên hệ).' },
    { code: 'notebook_field_notes_10', name: 'Nhật ký thực địa', threshold: 0, type: 'field', desc: 'Có ít nhất 10 ghi chú thực địa gắn loài đã duyệt trong sổ tay C-08.' },
    { code: 'expert_reviewer_25', name: 'Thẩm định viên tích cực', threshold: 0, type: 'review', desc: '25 quyết định thẩm định 4 mắt hợp lệ (khác người gửi, không tính tự duyệt).' }
  ];

  var PUBLIC_LEADERBOARD = [
    { displayName: 'TS. Lê Thị Thảo Nguyên', username: 'thaonguyen_ag', station: 'Trạm Tứ giác Long Xuyên', joined: '2024-03-18', points: 540, approvedTaxa: 52, badges: 3, isPublic: true },
    { displayName: 'ThS. Phạm Văn Hữu', username: 'huu_tramchim', station: 'Trạm VQG Tràm Chim', joined: '2024-07-09', points: 310, approvedTaxa: 29, badges: 3, isPublic: true },
    { displayName: 'Nguyễn Minh Khoa', username: 'minhkhoa_ctu', station: 'Trạm Cần Thơ – Hậu Giang', joined: '2025-01-12', points: 140, approvedTaxa: 13, badges: 2, isPublic: true },
    { displayName: 'KS. Huỳnh Ngọc Mai', username: 'maingoc_camau', station: 'Trạm VQG Mũi Cà Mau', joined: '2025-04-22', points: 86, approvedTaxa: 8, badges: 2, isPublic: true },
    { displayName: 'CN. Võ Thành Đạt', username: 'dat_lungngochoang', station: 'Trạm Lung Ngọc Hoàng', joined: '2025-09-05', points: 34, approvedTaxa: 3, badges: 1, isPublic: true }
  ];

  var EDITORIAL_ARTICLES = [
    {
      id: 4101,
      title: 'Đa dạng thiên địch nhện săn mồi trên ruộng lúa canh tác theo quy trình giảm đạm ở An Giang',
      authors: 'Lê Thị Thảo Nguyên, Nguyễn Minh Khoa',
      year: 2026,
      language: 'Tiếng Việt',
      openAccess: true,
      isOutdated: false,
      source: 'Tạp chí Khoa học Nông nghiệp ĐBSCL · Tập 14(2)',
      doi: '10.5555/mekong.2026.4101',
      doiUrl: 'https://doi.org/10.5555/mekong.2026.4101',
      url: 'https://doi.org/10.5555/mekong.2026.4101',
      accessedAt: '2026-11-18',
      license: null,
      abstract: 'Khảo sát 48 điểm ruộng lúa tại Thoại Sơn và Tri Tôn cho thấy mật độ Pardosa pseudoannulata cao gấp 2,4 lần ở các ruộng không phun thuốc trừ sâu phổ rộng trước 40 ngày sau sạ, góp phần khống chế rầy nâu dưới ngưỡng kinh tế.'
    },
    {
      id: 4102,
      title: 'Biến động quần thể Nilaparvata lugens tại bẫy đèn tự động vùng Tứ giác Long Xuyên giai đoạn 2023–2026',
      authors: 'Phạm Văn Hữu, Trần Quốc Bảo',
      year: 2026,
      language: 'Tiếng Việt',
      openAccess: true,
      isOutdated: false,
      source: 'Kỷ yếu Hội thảo Bảo vệ Thực vật Vùng Mekong',
      doi: '10.5555/mekong.2026.4102',
      doiUrl: 'https://doi.org/10.5555/mekong.2026.4102',
      url: 'https://doi.org/10.5555/mekong.2026.4102',
      accessedAt: '2026-10-29',
      license: null,
      abstract: 'Chuỗi dữ liệu ảnh từ thiết bị Jetson Orin Nano tại 6 trạm bẫy đèn chỉ ra hai đỉnh di trú lớn vào cuối vụ Đông Xuân và giữa vụ Hè Thu, tương quan chặt với hướng gió Tây Nam và độ ẩm ban đêm > 85%.'
    },
    {
      id: 4103,
      title: 'Mangrove regeneration and Rhizophora apiculata prop-root microhabitats in Mui Ca Mau',
      authors: 'Huỳnh Ngọc Mai, Bùi Văn Sơn',
      year: 2025,
      language: 'Tiếng Anh',
      openAccess: true,
      isOutdated: false,
      source: 'Mekong Delta Coastal Ecology Bulletin',
      doi: '10.5555/mekong.2025.4103',
      doiUrl: 'https://doi.org/10.5555/mekong.2025.4103',
      url: null,
      accessedAt: '2026-09-12',
      license: null,
      abstract: 'Field transects across alluvial mudflats in Ca Mau document rapid natural recruitment of Rhizophora apiculata seedlings and associated benthic crustaceans along newly accreted tidal banks.'
    },
    {
      id: 4104,
      title: 'Bảo tồn giống lúa mùa nổi bản địa thích nghi ngập sâu tại Đồng Tháp Mười',
      authors: 'Lê Hoàng Phúc, Đặng Minh Trí',
      year: 2024,
      language: 'Tiếng Việt',
      openAccess: false,
      isOutdated: false,
      source: 'Tạp chí Sinh học & Nông nghiệp Nhiệt đới',
      doi: '10.5555/mekong.2024.4104',
      doiUrl: 'https://doi.org/10.5555/mekong.2024.4104',
      url: null,
      accessedAt: '2026-08-05',
      license: null,
      abstract: 'Đánh giá đặc tính vươn lóng theo mực nước lũ của 12 dòng lúa mùa nổi và vai trò tạo sinh cảnh trú ẩn cho cá đồng mùa nước nổi tại Vĩnh Hưng – Đồng Tháp.'
    },
    {
      id: 4105,
      title: 'Tối ưu hóa mô hình định danh nấm Pyricularia oryzae trên lá lúa bằng thị giác máy tính nhẹ',
      authors: 'Nguyễn Thị Lan, Lý Minh Tâm',
      year: 2025,
      language: 'Tiếng Việt',
      openAccess: true,
      isOutdated: false,
      source: 'Báo cáo Nghiên cứu Ứng dụng AI Nông nghiệp',
      doi: null,
      doiUrl: null,
      url: 'https://biosphere-wiki-dbscl.example.org/docs/4105',
      accessedAt: '2026-11-02',
      license: null,
      abstract: 'Trình bày bộ đặc trưng vết bệnh hình thoi tâm xám trắng viền nâu đỏ và ngưỡng tự tin LowConfidenceFlag < 0.5 để chuyển ảnh thực địa về chuyên gia kiểm định.'
    },
    {
      id: 4106,
      title: 'Checklist of Odonata bioindicators along freshwater canals in Can Tho and Vinh Long',
      authors: 'Kim Thị Ngọc Hân, Võ Thành Đạt',
      year: 2019,
      language: 'Tiếng Anh',
      openAccess: false,
      isOutdated: true,
      source: 'Indochina Freshwater Biodiversity Archive',
      doi: '10.5555/mekong.2019.4106',
      doiUrl: 'https://doi.org/10.5555/mekong.2019.4106',
      url: null,
      accessedAt: '2026-05-14',
      license: null,
      abstract: 'Baseline survey of 18 damselfly and dragonfly taxa, highlighting Ischnura senegalensis persistence in vegetated irrigation ditches.'
    }
  ];

  window.WIKI_EDITORIAL_ARTICLES = EDITORIAL_ARTICLES;

  var QUIZ_1000_GROUPS = [
    { id: '01', name: '01 — Phân loại & định danh loài', total: 100, answered: 88, gaps: 12 },
    { id: '02', name: '02 — Đặc trưng hình thái', total: 100, answered: 46, gaps: 54 },
    { id: '03', name: '03 — Sinh thái & phân bố', total: 100, answered: 44, gaps: 56 },
    { id: '04', name: '04 — Cây ký chủ & cây trồng', total: 100, answered: 63, gaps: 37 },
    { id: '05', name: '05 — Thiên địch & quan hệ sinh thái', total: 100, answered: 37, gaps: 63 },
    { id: '06', name: '06 — Bệnh & biện pháp phòng trừ', total: 100, answered: 70, gaps: 30 },
    { id: '07', name: '07 — Tài liệu khoa học & trích dẫn', total: 100, answered: 66, gaps: 34 },
    { id: '08', name: '08 — Cách dùng hệ thống', total: 100, answered: 82, gaps: 18 },
    { id: '09', name: '09 — API & Jetson', total: 100, answered: 79, gaps: 21 },
    { id: '10', name: '10 — Thống kê & phân tích', total: 100, answered: 33, gaps: 67 }
  ];

  var QUIZ_1000_QUESTIONS = [
    { id: 'Q001', group: '01', q: 'Cây phân loại trong hệ thống Biosphere Wiki ĐBSCL gồm chuẩn bao nhiêu bậc phân loại chính từ Giới đến Loài?', options: ['5 bậc (Giới – Lớp – Bộ – Họ – Loài)', '7 bậc (Giới – Ngành – Lớp – Bộ – Họ – Chi – Loài)', '3 bậc (Bộ – Họ – Loài)', '9 bậc cố định không bỏ qua trung gian'], ans: 1, ref: 'Q001 · P-03 + FR-01 (E4)', explain: 'Hệ thống tổ chức cây phân loại 7 bậc tiêu chuẩn sinh học từ Giới xuống Loài và hỗ trợ gắn trực tiếp khi thiếu bậc trung gian.' },
    { id: 'Q005', group: '01', q: 'Nhóm chức năng sinh thái như "gây hại" hay "thiên địch" có phải là một bậc phân loại học (Taxon rank) không?', options: ['Có, nằm dưới bậc Loài', 'Có, ngang hàng với Chi', 'Không, đây là thuộc tính chức năng sinh thái độc lập với cây phân loại', 'Chỉ áp dụng cho thực vật'], ans: 2, ref: 'Q005 · FR-12 (P-07)', explain: 'Một loài vừa có thể là thiên địch ở hệ sinh thái này hoặc gây hại trên cây khác; nhóm chức năng tách khỏi cây phân loại.' },
    { id: 'Q067', group: '01', q: 'Hệ thống ngăn tạo chu trình (cycle) khi chuyển một nút phân loại sang nút cha mới bằng cách nào?', options: ['Cho phép tự trỏ vào chính nó', 'Kiểm tra nút đích không phải là chính nút đó hoặc hậu duệ của nó', 'Xóa toàn bộ loài con rồi tạo lại', 'Không hỗ trợ đổi nút cha'], ans: 1, ref: 'Q067 · FR-03 (P-04)', explain: 'FR-03 kiểm tra quan hệ tổ tiên – hậu duệ trước khi cập nhật ParentId để bảo toàn cấu trúc cây DAG/Tree.' },
    { id: 'Q102', group: '02', q: 'Vì sao hệ thống lưu đặc trưng hình thái (như nhện sói 8 chân 0 râu) theo mô hình EAV TaxonFeature + FeatureValue?', options: ['Để giảm số bảng về 1 bảng duy nhất', 'Để mở rộng đặc trưng linh hoạt cho côn trùng, nhện, thực vật và nấm bệnh mà không phải sửa schema', 'Để chỉ lưu chữ không lưu số', 'Vì PostgreSQL không hỗ trợ khóa ngoại'], ans: 1, ref: 'Q102 · FR-11 (P-06, P-07)', explain: 'Mô hình EAV cho phép nhện sói (8 chân, 0 râu) và lúa mùa nổi (chiều cao thân theo mực nước) dùng chung cấu trúc mở rộng.' },
    { id: 'Q118', group: '02', q: 'Đặc trưng phân biệt nhanh Nhện sói (Pardosa pseudoannulata) với côn trùng thuộc lớp Insecta là gì?', options: ['Có 6 chân và 1 đôi râu', 'Có 8 chân, 0 râu, cơ thể 2 phần đầu-ngực và bụng', 'Có 2 đôi cánh màng trong suốt', 'Chỉ sống dưới đáy nước sâu'], ans: 1, ref: 'Q118 · P-06 Đặc trưng hình thái', explain: 'Nhện sói thuộc lớp Hình nhện (Arachnida), đặc trưng 8 chân và không có râu, khác với côn trùng 6 chân.' },
    { id: 'Q215', group: '03', q: 'Khi công bố bản đồ phân bố loài thuộc nhóm Sách Đỏ (CR/EN/VU) cho Khách (Guest), hệ thống xử lý tọa độ thế nào?', options: ['Hiển thị nguyên GPS chính xác 6 chữ số thập phân', 'Ẩn luôn cả tên loài', 'Tự động làm mờ tọa độ về ô lưới 5×5 km', 'Chỉ hiện kinh độ, bỏ vĩ độ'], ans: 2, ref: 'Q215 · Bảo vệ tọa độ nhạy cảm', explain: 'Chính sách bảo tồn tự động làm mờ tọa độ loài nguy cấp theo ô lưới 5×5 km đối với vai trò công khai.' },
    { id: 'Q248', group: '03', q: 'Bốn mùa nước đặc trưng dùng để phân tích lịch sinh học vùng ĐBSCL gồm những mùa nào?', options: ['Xuân, Hạ, Thu, Đông', 'Mùa khô, Đầu mưa, Nước nổi, Cuối lũ', 'Mùa gió chướng và mùa nắng nóng', 'Chỉ có mùa mưa và mùa khô'], ans: 1, ref: 'Q248 · P-08 Mùa vụ & Lịch sinh học', explain: 'Hệ sinh thái ĐBSCL vận hành theo chu kỳ thủy văn: Mùa khô, Đầu mưa, Nước nổi và Cuối lũ.' },
    { id: 'Q312', group: '04', q: 'Giống Lúa mùa nổi (Oryza sativa) thích nghi đặc biệt với vùng sinh thái nào tại ĐBSCL?', options: ['Vùng đất ngập mặn ven biển Cà Mau', 'Vùng đồng lũ sâu An Giang và Đồng Tháp Mười', 'Rừng tràm U Minh Hạ', 'Vùng đồi cát ven biển Trà Vinh'], ans: 1, ref: 'Q312 · FR-13 Cây ký chủ & sinh cảnh', explain: 'Lúa mùa nổi vươn thân theo mực nước dâng tại vùng đồng lũ sâu An Giang – Đồng Tháp, tạo sinh cảnh cho cá đồng.' },
    { id: 'Q340', group: '04', q: 'Rầy nâu (Nilaparvata lugens) gây hại nghiêm trọng cho cây lúa ngoài việc chích hút nhựa còn vì vai trò gì?', options: ['Làm rễ lúa không hút được oxy', 'Là vector truyền bệnh virus vàng lùn và lùn xoắn lá', 'Làm đất bị nhiễm phèn', 'Ăn rụng toàn bộ lá đòng'], ans: 1, ref: 'Q340 · P-06 Hồ sơ loài', explain: 'Rầy nâu là môi giới truyền virus vàng lùn – lùn xoắn lá và gây cháy rầy khi mật độ cao.' },
    { id: 'Q410', group: '05', q: 'Trong mô hình IPM ruộng lúa ĐBSCL, loài nào sau đây là thiên địch ký sinh trứng rầy nâu?', options: ['Bọ xít hôi (Leptocorisa acuta)', 'Ong ký sinh trứng rầy (Anagrus nilaparvatae)', 'Sâu đục thân hai chấm (Scirpophaga incertulas)', 'Nấm đạo ôn (Pyricularia oryzae)'], ans: 1, ref: 'Q410 · FR-12 Quan hệ sinh thái', explain: 'Anagrus nilaparvatae ký sinh trực tiếp trứng rầy nâu, rất nhạy cảm với thuốc trừ sâu phổ rộng đầu vụ.' },
    { id: 'Q432', group: '05', q: 'Bọ rùa đỏ cam (Micraspis discolor) giúp ích gì cho nông dân trồng lúa và hoa màu?', options: ['Thụ phấn cho hoa sen', 'Cả ấu trùng và trưởng thành đều săn rệp, trứng sâu và rầy non', 'Phân hủy rơm rạ sau thu hoạch', 'Cố định đạm trong đất'], ans: 1, ref: 'Q432 · P-06 Thiên địch', explain: 'Bọ rùa là thiên địch bắt mồi hoạt động mạnh trên tán lá ban ngày.' },
    { id: 'Q520', group: '06', q: 'Dấu hiệu điển hình giúp phân biệt bệnh Đạo ôn lá (Pyricularia oryzae) trên lúa là gì?', options: ['Vệt cháy bạc dọc từ mép lá vào trong, có giọt dịch vi khuẩn buổi sáng', 'Vết bệnh hình thoi, tâm xám trắng, viền nâu đỏ', 'Hạt lúa biến thành khối phấn vàng cam', 'Vết vằn da hổ chỉ xuất hiện ở bẹ dưới gốc'], ans: 1, ref: 'Q520 · P-06 Bệnh lý cây trồng', explain: 'Vết bệnh hình thoi nhọn hai đầu, tâm xám trắng viền nâu đỏ là đặc trưng kinh điển của đạo ôn lá.' },
    { id: 'Q545', group: '06', q: 'Trong quy trình ứng xử dữ liệu cộng đồng, vì sao hệ thống không khuyến cáo tên thuốc BVTV thương mại?', options: ['Vì không có đủ dung lượng lưu trữ', 'Để tuân thủ nguyên tắc quản lý dịch hại tổng hợp IPM, an toàn sinh thái và tránh quảng cáo thương mại', 'Vì người dùng không biết đọc tên thuốc', 'Vì chỉ nghiên cứu thực vật'], ans: 1, ref: 'Q545 · Chính sách nội dung IPM', explain: 'Hệ thống ưu tiên biện pháp sinh học, giống kháng, mật độ sạ hợp lý và giữ thiên địch.' },
    { id: 'Q610', group: '07', q: 'Theo chuẩn KB-EDITORIAL, khi tài liệu khoa học chưa có cột giấy phép hoặc tóm tắt trong CSDL, giao diện hiển thị thế nào?', options: ['Tự động điền CC BY 4.0 cho tất cả', 'Ghi rõ "Chưa có dữ liệu trong hệ thống", tuyệt đối không bịa hoặc suy đoán', 'Ẩn toàn bộ tài liệu đó khỏi danh sách', 'Copy từ Wikipedia'], ans: 1, ref: 'Q610 · docs/EDITORIAL.md', explain: 'Nguyên tắc trung thực dữ liệu yêu cầu hiển thị rõ phần còn thiếu thay vì điền thông tin giả định.' },
    { id: 'Q642', group: '07', q: 'Mọi đường dẫn ngoài và mã DOI hiển thị trên Tạp chí Mekong phải đáp ứng kiểm tra bảo mật nào?', options: ['Chỉ chấp nhận scheme https hợp lệ và escape JSON-LD chống XSS', 'Cho phép javascript: nếu người dùng là chuyên gia', 'Cho phép http thường để tải nhanh', 'Không cần kiểm tra'], ans: 0, ref: 'Q642 · KB-EDITORIAL #410', explain: 'Chỉ URL https hợp lệ và DOI chuẩn hóa mới được render thành liên kết.' },
    { id: 'Q715', group: '08', q: 'Quy tắc BR-06 (kiểm duyệt 4 mắt) trong hệ thống quy định điều gì?', options: ['Phải có ít nhất 4 ảnh mới được đăng', 'Người tạo/đề xuất đóng góp và người duyệt cuối không được là cùng một tài khoản', 'Mọi bài viết phải dịch ra 4 ngôn ngữ', 'Mỗi loài chỉ có tối đa 4 người xem'], ans: 1, ref: 'Q715 · BR-06 / P-16', explain: 'BR-06 chặn tự duyệt ở cả tầng nghiệp vụ và giao diện kiểm duyệt.' },
    { id: 'Q738', group: '08', q: 'Điểm thành tựu và huy hiệu trên trang Thành tựu có cấp thêm quyền duyệt bài hoặc gọi API quản trị không?', options: ['Có, đạt 500 điểm tự động thành Admin', 'Có, mở khóa quyền xuất dữ liệu mật', 'Không, thành tựu chỉ ghi nhận đóng góp tri thức và hoàn toàn tách khỏi Role/RBAC', 'Chỉ cấp quyền cho tài khoản Jetson'], ans: 2, ref: 'Q738 · ACHIEVEMENTS-DESIGN.md', explain: 'Thành tựu là lớp ghi nhận độc lập với RBAC 5/9 vai trò.' },
    { id: 'Q812', group: '09', q: 'Khi thiết bị Jetson Orin Nano gửi kết quả nhận diện (E6) có độ tin cậy < 0.5, hệ thống đánh dấu cờ nào?', options: ['AutoApproveFlag = true', 'LowConfidenceFlag = true để chuyển hàng đợi kiểm định con người', 'BanDeviceImmediately', 'DropPacketSilently'], ans: 1, ref: 'Q812 · API-JETSON-E1-E10.md', explain: 'Các nhận diện dưới ngưỡng tin cậy 0.5 không tự ghi vào kho đã duyệt mà gắn LowConfidenceFlag.' },
    { id: 'Q845', group: '09', q: 'Vì sao API Jetson E6 yêu cầu gửi kèm header/trường Idempotency-Key?', options: ['Để mã hóa nhị phân ảnh thành chuỗi văn bản nội tuyến', 'Để chống ghi trùng bản ghi khi thiết bị vùng sâu gửi lại hàng đợi offline (is_queued_retry)', 'Để bỏ qua xác thực API key', 'Để tăng kích thước gói tin'], ans: 1, ref: 'Q845 · API-JETSON-E1-E10.md', explain: 'Khi mạng thực địa chập chờn và thiết bị retry, Idempotency-Key đảm bảo mỗi sự kiện chỉ ghi 1 lần.' },
    { id: 'Q910', group: '10', q: 'Chỉ số nào được dùng để đánh giá độ tương đồng thành phần loài giữa hai tỉnh ĐBSCL trên trang Phân tích?', options: ['Hệ số Jaccard trên tập loài đã duyệt (BR-02)', 'Số lần đăng nhập trung bình', 'Dung lượng ảnh JPEG', 'Tốc độ CPU máy chủ'], ans: 0, ref: 'Q910 · P-05 / P-17 Phân tích', explain: 'Hệ số Jaccard |A ∩ B| / |A ∪ B| đo mức độ chia sẻ thành phần loài giữa các hệ sinh thái tỉnh.' }
  ];

  // ===== 3. P59: Thành tựu & Bảng xếp hạng (achievements.html) =====
  function initAchievements() {
    var root = document.getElementById('ach-app');
    if (!root) return;

    var STORAGE_POINTS = 'kb_ach_demo_ledger_v1';
    var STORAGE_PUBLIC = 'kb_ach_public_v1';
    var profile = getProfile();
    var role = getRole();

    var defaultLedger = [
      { id: 'EVT-101', taxon: 'Rầy nâu (Nilaparvata lugens)', rank: 'Loài', delta: 10, date: '2026-02-14', key: 'tax_ray-nau_01' },
      { id: 'EVT-102', taxon: 'Nhện sói (Pardosa pseudoannulata)', rank: 'Loài', delta: 10, date: '2026-02-22', key: 'tax_nhen-soi_01' },
      { id: 'EVT-103', taxon: 'Sen hồng (Nelumbo nucifera)', rank: 'Loài', delta: 10, date: '2026-03-04', key: 'tax_sen-hong_01' },
      { id: 'EVT-104', taxon: 'Chi Oryza', rank: 'Chi', delta: 2, date: '2026-03-11', key: 'tax_oryza_01' },
      { id: 'EVT-105', taxon: 'Đước đôi (Rhizophora apiculata)', rank: 'Loài', delta: 10, date: '2026-03-19', key: 'tax_duoc-doi_01' }
    ];

    function getLedger() {
      if (window.WIKI_STORE) {
        var st = window.WIKI_STORE.getState();
        if (st && st.achievements && Array.isArray(st.achievements.pointLedger)) {
          return st.achievements.pointLedger.map(function (it) {
            return { id: it.eventKey || 'EVT', taxon: it.source, rank: it.rank || 'Loài', delta: Number(it.points) || 0, date: it.at || '2026-12-10', key: it.eventKey };
          });
        }
      }
      return readJson(STORAGE_POINTS, defaultLedger);
    }

    function calcTier(pts) {
      var cur = ACHIEVEMENT_TIERS[0];
      var next = null;
      for (var i = 0; i < ACHIEVEMENT_TIERS.length; i++) {
        if (pts >= ACHIEVEMENT_TIERS[i].min) {
          cur = ACHIEVEMENT_TIERS[i];
          next = ACHIEVEMENT_TIERS[i + 1] || null;
        }
      }
      var pct = 100;
      if (next) {
        var span = next.min - cur.min;
        pct = span > 0 ? Math.min(100, Math.round(((pts - cur.min) / span) * 100)) : 100;
      }
      return { current: cur, next: next, percent: pct };
    }

    function render() {
      root.replaceChildren();
      var ledger = getLedger();
      var totalPoints = (window.WIKI_STORE && window.WIKI_STORE.getState().achievements)
        ? Number(window.WIKI_STORE.getState().achievements.points) || 0
        : ledger.reduce(function (s, item) { return s + (Number(item.delta) || 0); }, 0);
      if (totalPoints < 0) totalPoints = 0;
      var tierInfo = calcTier(totalPoints);
      var isPublic = (window.WIKI_STORE && window.WIKI_STORE.getState().achievements)
        ? !!window.WIKI_STORE.getState().achievements.publicProfile
        : !!readJson(STORAGE_PUBLIC, false);
      var isGuest = role === 'guest';

      // Grid 12 cột Bento: Hồ sơ cá nhân (8 cột) + Bảng điều khiển sổ cái & Quyền riêng tư (4 cột)
      var topGrid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch' });

      var progressCard = el('section', { className: 'bento-card lg:col-span-8', 'aria-labelledby': 'ach-profile-h' });
      var headRow = el('div', { className: 'flex flex-wrap items-start justify-between gap-md' }, [
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('span', { className: 'ds-badge ds-badge--accent self-start', textContent: 'Tách biệt hoàn toàn khỏi Role/RBAC' }),
          el('h2', { id: 'ach-profile-h', className: 'font-headline text-headline-md text-on-surface', textContent: isGuest ? 'Khách tham quan (Xem bảng xếp hạng công khai)' : profile.fullName }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: isGuest ? 'Đăng nhập hoặc chuyển sang vai trò Thành viên tại dock góc phải để xem tiến độ cá nhân.' : (profile.station + ' · Vai trò hiện tại: ' + role.toUpperCase()) })
        ]),
        el('div', { className: 'ds-kpi text-right min-w-[160px]' }, [
          el('span', { className: 'ds-kpi-label', textContent: 'Cấp thành tựu hiện tại' }),
          el('span', { className: 'font-headline text-title-lg text-primary-strong', textContent: isGuest ? 'Công khai' : tierInfo.current.name }),
          el('span', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', textContent: isGuest ? '0 điểm cá nhân' : (totalPoints + ' điểm · ' + ledger.length + ' sự kiện') })
        ])
      ]);
      progressCard.appendChild(headRow);

      if (!isGuest) {
        var progMeta = el('div', { className: 'flex flex-wrap items-center justify-between gap-sm text-label-sm' }, [
          el('span', { className: 'font-medium text-on-surface tabular-nums', textContent: totalPoints + ' điểm tích lũy (Loài +10đ · Bậc khác +2đ)' }),
          el('span', { className: 'font-mono text-on-surface-muted tabular-nums', textContent: tierInfo.next ? ('Còn ' + (tierInfo.next.min - totalPoints) + ' điểm tới ' + tierInfo.next.name) : 'Đã đạt cấp cao nhất' })
        ]);
        var track = el('div', { className: 'ds-progress', role: 'progressbar', 'aria-label': 'Tiến trình cấp thành tựu', 'aria-valuenow': tierInfo.percent, 'aria-valuemin': 0, 'aria-valuemax': 100 }, [
          el('div', { className: 'ds-progress-bar', style: { width: tierInfo.percent + '%' } })
        ]);

        // 5 mốc cấp bậc
        var tierList = el('div', { className: 'grid grid-cols-2 sm:grid-cols-5 gap-sm pt-sm' });
        ACHIEVEMENT_TIERS.forEach(function (t) {
          var reached = totalPoints >= t.min;
          tierList.appendChild(el('div', {
            className: 'p-sm rounded-lg border flex flex-col gap-1 ' + (reached ? 'border-primary bg-primary/10' : 'border-outline bg-surface')
          }, [
            el('span', { className: 'font-mono text-mono-sm tabular-nums ' + (reached ? 'text-primary-strong font-semibold' : 'text-on-surface-muted'), textContent: t.min + ' đ' }),
            el('strong', { className: 'font-body text-label-sm text-on-surface', textContent: t.name })
          ]));
        });

        progressCard.appendChild(progMeta);
        progressCard.appendChild(track);
        progressCard.appendChild(tierList);
      } else {
        progressCard.appendChild(el('div', { className: 'p-md rounded-lg bg-surface border border-outline flex flex-wrap items-center justify-between gap-md' }, [
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Ở chế độ Khách, bạn xem được danh mục cấp bậc, huy hiệu và bảng xếp hạng các thành viên chủ động bật công khai.' }),
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-sm',
            textContent: 'Chuyển sang Thành viên để thử',
            onclick: function () {
              if (window.WIKI_ROLES) window.WIKI_ROLES.setRole('member');
            }
          })
        ]));
      }

      // Quyền riêng tư & Mô phỏng cộng điểm sổ cái
      var sideCard = el('aside', { className: 'bento-card lg:col-span-4 justify-between' });
      var privacyBox = el('div', { className: 'flex flex-col gap-sm' }, [
        el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: 'Quyền riêng tư (AchievementsPublic)' }),
        el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Mặc định là riêng tư. Khi bật công khai, bảng xếp hạng chỉ hiện tên hiển thị, cấp, điểm và huy hiệu — không lộ email hay role.' }),
        el('label', { className: 'flex items-center gap-sm p-sm rounded-lg border border-outline bg-surface cursor-pointer min-h-[44px]' }, [
          el('input', {
            type: 'checkbox',
            checked: isPublic,
            disabled: isGuest,
            className: 'rounded border-outline text-primary focus:ring-accent',
            onchange: function (e) {
              writeJson(STORAGE_PUBLIC, !!e.target.checked);
              if (window.WIKI_STORE && typeof window.WIKI_STORE.setAchievementsPublic === 'function') {
                window.WIKI_STORE.setAchievementsPublic(!!e.target.checked);
              }
              notify('Đã cập nhật quyền riêng tư', e.target.checked ? 'Hồ sơ thành tựu của bạn đã xuất hiện trên bảng xếp hạng công khai.' : 'Hồ sơ thành tựu đã chuyển về chế độ riêng tư.');
              render();
            }
          }),
          el('span', { className: 'font-body text-label-lg text-on-surface', textContent: isPublic ? 'Đang công khai trên BXH' : 'Đang ẩn (Riêng tư mặc định)' })
        ])
      ]);

      var simBox = el('div', { className: 'flex flex-col gap-xs pt-sm border-t border-outline' }, [
        el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'MÔ PHỎNG SỔ CÁI POINTLEDGER (DEMO)' }),
        el('div', { className: 'flex flex-wrap gap-xs' }, [
          el('button', {
            type: 'button',
            disabled: isGuest,
            className: 'ds-btn ds-btn-sm',
            textContent: '+10đ Duyệt Taxon Loài',
            onclick: function () {
              var cur = getLedger();
              var nextIdx = cur.length + 1;
              cur.unshift({ id: 'EVT-' + (100 + nextIdx), taxon: 'Bọ rùa (Micraspis discolor) #' + nextIdx, rank: 'Loài', delta: 10, date: new Date().toISOString().slice(0, 10), key: 'tax_sp_' + Date.now() });
              writeJson(STORAGE_POINTS, cur);
              notify('Ghi sổ cái PointLedger', '+10 điểm từ hồ sơ bậc Loài được duyệt.');
              render();
            }
          }),
          el('button', {
            type: 'button',
            disabled: isGuest,
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: '+2đ Duyệt Chi/Họ',
            onclick: function () {
              var cur = getLedger();
              var nextIdx = cur.length + 1;
              cur.unshift({ id: 'EVT-' + (100 + nextIdx), taxon: 'Họ Coccinellidae #' + nextIdx, rank: 'Họ', delta: 2, date: new Date().toISOString().slice(0, 10), key: 'tax_gen_' + Date.now() });
              writeJson(STORAGE_POINTS, cur);
              notify('Ghi sổ cái PointLedger', '+2 điểm từ bậc phân loại ngoài Loài.');
              render();
            }
          }),
          el('button', {
            type: 'button',
            disabled: isGuest || ledger.length === 0,
            className: 'ds-btn ds-btn-ghost ds-btn-sm',
            textContent: 'Đảo điểm thu hồi',
            onclick: function () {
              var cur = getLedger();
              cur.unshift({ id: 'REV-' + Date.now().toString().slice(-4), taxon: 'Thu hồi bản ghi trùng lặp', rank: 'Đảo sổ cái', delta: -10, date: new Date().toISOString().slice(0, 10), key: 'rev_' + Date.now() });
              writeJson(STORAGE_POINTS, cur);
              notify('Đảo điểm append-only', 'Đã ghi dòng -10 điểm; huy hiệu tự tính lại.', true);
              render();
            }
          })
        ])
      ]);

      sideCard.appendChild(privacyBox);
      sideCard.appendChild(simBox);
      topGrid.appendChild(progressCard);
      topGrid.appendChild(sideCard);
      root.appendChild(topGrid);

      // Huy hiệu lõi & nâng cao
      var badgeSec = el('section', { className: 'flex flex-col gap-md', 'aria-labelledby': 'ach-badges-h' });
      badgeSec.appendChild(el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
        el('h2', { id: 'ach-badges-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Bộ sưu tập Huy hiệu Thành tựu' }),
        el('span', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Huy hiệu tự động tính lại từ sổ cái PointLedger' })
      ]));

      var badgeGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
      ACHIEVEMENT_BADGES.forEach(function (b) {
        var unlocked = !isGuest && ((b.type === 'core' && totalPoints >= b.threshold) || (b.code === 'verified_creator_profile' && role !== 'guest'));
        badgeGrid.appendChild(el('article', { className: 'bento-card ' + (unlocked ? 'border-primary' : '') }, [
          el('div', { className: 'flex items-center justify-between gap-sm' }, [
            el('span', { className: 'ds-badge ' + (unlocked ? 'ds-badge--solid' : 'ds-badge--neutral'), textContent: unlocked ? 'Đã mở khóa' : (b.threshold > 0 ? ('Mốc ' + b.threshold + ' điểm') : 'Xét điều kiện') }),
            el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: b.code })
          ]),
          el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: b.name }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: b.desc })
        ]));
      });
      badgeSec.appendChild(badgeGrid);
      root.appendChild(badgeSec);

      // Bảng xếp hạng công khai + Sổ cái điểm
      var bottomGrid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });

      var lbCard = el('section', { className: 'bento-card lg:col-span-7', 'aria-labelledby': 'ach-lb-h' });
      lbCard.appendChild(el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
        el('h2', { id: 'ach-lb-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Bảng xếp hạng Thành viên Công khai' }),
        el('span', { className: 'ds-badge ds-badge--accent', textContent: 'Opt-in công khai' })
      ]));
      var lbData = PUBLIC_LEADERBOARD.slice();
      if (!isGuest && isPublic) {
        var exists = lbData.some(function (x) { return x.displayName === profile.fullName; });
        if (exists) {
          lbData = lbData.map(function (x) {
            return x.displayName === profile.fullName ? Object.assign({}, x, { points: totalPoints, approvedTaxa: ledger.length }) : x;
          });
        } else {
          lbData.push({ displayName: profile.fullName, username: 'ban_ctv', station: profile.station, joined: '2026-01-05', points: totalPoints, approvedTaxa: ledger.length, badges: ACHIEVEMENT_BADGES.filter(function (b) { return b.type === 'core' && totalPoints >= b.threshold; }).length, isPublic: true });
        }
      }
      lbData.sort(function (a, b) { return b.points - a.points; });

      var lbWrap = el('div', { className: 'overflow-x-auto border border-outline rounded-lg' });
      var lbTable = el('table', { className: 'ds-table' });
      lbTable.appendChild(el('thead', null, el('tr', null, [
        el('th', { textContent: '#' }),
        el('th', { textContent: 'Thành viên' }),
        el('th', { textContent: 'Cấp thành tựu' }),
        el('th', { textContent: 'Điểm' }),
        el('th', { textContent: 'Taxon duyệt' })
      ])));
      var lbBody = el('tbody', { className: 'tabular-nums' });
      lbData.filter(function (r) { return r.isPublic; }).forEach(function (r, idx) {
        var t = calcTier(r.points).current.name;
        lbBody.appendChild(el('tr', null, [
          el('td', { className: 'font-mono font-semibold text-primary-strong', textContent: String(idx + 1).padStart(2, '0') }),
          el('td', null, [
            el('div', { className: 'font-medium text-on-surface', textContent: r.displayName }),
            el('div', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: '@' + r.username + ' · ' + r.station })
          ]),
          el('td', null, el('span', { className: 'ds-badge', textContent: t })),
          el('td', { className: 'font-mono font-bold text-primary-strong', textContent: String(r.points) }),
          el('td', { className: 'font-mono text-on-surface-muted', textContent: String(r.approvedTaxa) })
        ]));
      });
      lbTable.appendChild(lbBody);
      lbWrap.appendChild(lbTable);
      lbCard.appendChild(lbWrap);

      var ledgerCard = el('section', { className: 'bento-card lg:col-span-5', 'aria-labelledby': 'ach-ledger-h' });
      ledgerCard.appendChild(el('div', { className: 'flex items-center justify-between gap-sm' }, [
        el('h2', { id: 'ach-ledger-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Sổ cái PointLedger' }),
        el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Append-only' })
      ]));
      var timeline = el('ul', { className: 'ds-timeline' });
      ledger.slice(0, 6).forEach(function (ev) {
        var pos = Number(ev.delta) >= 0;
        timeline.appendChild(el('li', { className: 'ds-timeline-item' }, [
          el('div', { className: 'flex items-center justify-between gap-sm' }, [
            el('strong', { className: 'font-body text-title-md text-on-surface', textContent: ev.taxon }),
            el('span', { className: 'font-mono text-mono-sm font-bold tabular-nums ' + (pos ? 'text-primary-strong' : 'text-error'), textContent: (pos ? '+' : '') + ev.delta + ' đ' })
          ]),
          el('div', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: ev.id + ' · ' + ev.rank + ' · ' + formatDateVN(ev.date) })
        ]));
      });
      ledgerCard.appendChild(timeline);

      bottomGrid.appendChild(lbCard);
      bottomGrid.appendChild(ledgerCard);
      root.appendChild(bottomGrid);
    }

    render();
    if (window.WIKI_STORE) window.WIKI_STORE.subscribe(render);
    window.addEventListener('wiki:role-change', function () {
      role = getRole();
      profile = getProfile();
      render();
    });
  }

  // ===== 4. P60 & P61: Chứng nhận đóng góp & Xác minh =====
  var CERT_KEY = 'kb_cert_registry_v1';
  var SAFE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Không có 0/O/1/I

  function hashStringSync(str) {
    var h1 = 0x811c9dc5;
    var h2 = 0x9e3779b9;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + i);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return ('00000000' + (h1 >>> 0).toString(16)).slice(-8) + ('00000000' + (h2 >>> 0).toString(16)).slice(-8);
  }

  function getCertRegistry() {
    var defaults = [
      {
        codeHash: hashStringSync('KB-MEKON-G2026-DELTA-8492A'),
        hintLabel: 'Mã mẫu kiểm thử công khai: KB-MEKON-G2026-DELTA-8492A',
        displayName: 'Nguyễn Minh Khoa',
        username: 'minhkhoa_ctu',
        approvedCount: 58,
        issuedAt: '2026-03-14',
        revoked: false
      },
      {
        codeHash: hashStringSync('KB-TRAMC-HIM26-LOTUS-7734B'),
        hintLabel: 'Mã mẫu 2: KB-TRAMC-HIM26-LOTUS-7734B',
        displayName: 'TS. Lê Thị Thảo Nguyên',
        username: 'thaonguyen_ag',
        approvedCount: 142,
        issuedAt: '2026-02-28',
        revoked: false
      }
    ];
    if (window.WIKI_CERTIFICATES && Array.isArray(window.WIKI_CERTIFICATES.issued)) {
      window.WIKI_CERTIFICATES.issued.forEach(function (c) {
        if (!c.code) return;
        defaults.push({
          codeHash: hashStringSync(String(c.code).toUpperCase()),
          displayName: c.holderName || 'Thành viên',
          username: foldText(c.holderName).replace(/\s+/g, '_'),
          approvedCount: c.approvedCount || 1,
          issuedAt: c.issuedAt || '2026-12-10',
          revoked: c.status === 'revoked'
        });
      });
    }
    var stored = readJson(CERT_KEY, null);
    if (Array.isArray(stored) && stored.length) {
      // Gộp thêm các mã seed từ data.js nếu chưa có trong localStorage
      var existingHashes = {};
      stored.forEach(function (s) { existingHashes[s.codeHash] = true; });
      var merged = stored.slice();
      defaults.forEach(function (d) {
        if (!existingHashes[d.codeHash]) merged.push(d);
      });
      return merged;
    }
    return defaults;
  }

  function generateSafeCertCode() {
    var groups = [];
    for (var g = 0; g < 4; g++) {
      var part = '';
      for (var i = 0; i < 5; i++) {
        var idx = Math.floor(Math.random() * SAFE_ALPHABET.length);
        part += SAFE_ALPHABET.charAt(idx);
      }
      groups.push(part);
    }
    return 'KB-' + groups.join('-');
  }

  function createQrSvg(seedText) {
    var size = 21;
    var svg = svgEl('svg', {
      viewBox: '0 0 21 21',
      width: '124',
      height: '124',
      role: 'img',
      'aria-label': 'Mã QR xác minh chứng nhận đóng góp tại Trang Kiểm chứng',
      style: 'display:block;border:1px solid var(--border);border-radius:10px;padding:6px;background:var(--surface)'
    });
    function finder(ox, oy) {
      svg.appendChild(svgEl('rect', { x: ox, y: oy, width: 7, height: 7, fill: 'currentColor' }));
      svg.appendChild(svgEl('rect', { x: ox + 1, y: oy + 1, width: 5, height: 5, fill: 'var(--surface)' }));
      svg.appendChild(svgEl('rect', { x: ox + 2, y: oy + 2, width: 3, height: 3, fill: 'currentColor' }));
    }
    finder(0, 0);
    finder(14, 0);
    finder(0, 14);

    var h = 2166136261;
    for (var k = 0; k < seedText.length; k++) {
      h ^= seedText.charCodeAt(k);
      h = Math.imul(h, 16777619);
    }
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        if (inFinder) continue;
        h ^= (x * 31 + y * 17);
        h = Math.imul(h, 16777619);
        if ((h >>> 0) % 11 < 5) {
          svg.appendChild(svgEl('rect', { x: x, y: y, width: 1, height: 1, fill: 'currentColor' }));
        }
      }
    }
    return svg;
  }

  function initCertificates() {
    var root = document.getElementById('cert-app');
    if (!root) return;

    var oneTimePlainCode = null;

    function render() {
      root.replaceChildren();
      var role = getRole();
      var profile = getProfile();
      var registry = getCertRegistry();
      var uname = profile.userId.toLowerCase();
      var liveCert = registry.find(function (c) { return !c.revoked && c.username === uname; }) ||
        registry.find(function (c) { return !c.revoked && c.displayName === profile.fullName; });

      if (role === 'guest') {
        root.appendChild(el('section', { className: 'bento-card max-w-[780px]' }, [
          el('span', { className: 'ds-badge ds-badge--danger self-start', textContent: 'Yêu cầu tài khoản thành viên (KB-CERT #414)' }),
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Cấp chứng nhận dành cho Thành viên đã có đóng góp được duyệt' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Bạn đang ở vai trò Khách. Hãy chuyển sang Thành viên tại thanh Role Switcher góc phải (hoặc đăng nhập) để cấp và in chứng nhận đóng góp của mình.' }),
          el('div', { className: 'flex flex-wrap gap-sm' }, [
            el('button', {
              type: 'button',
              className: 'ds-btn',
              textContent: 'Chuyển sang Thành viên (Demo)',
              onclick: function () { if (window.WIKI_ROLES) window.WIKI_ROLES.setRole('member'); }
            }),
            el('a', { href: 'certificate-verify.html', className: 'ds-btn ds-btn-secondary', textContent: 'Đi tới trang Kiểm chứng mã' })
          ])
        ]));
        return;
      }

      var approvedCount = role === 'member' ? 58 : (role === 'expert' ? 142 : 215);

      // Thanh thao tác trên cùng (ẩn khi in)
      var toolbar = el('div', { className: 'no-print flex flex-wrap items-center justify-between gap-md p-md rounded-xl bg-surface-card border border-outline' }, [
        el('div', { className: 'flex flex-col gap-1' }, [
          el('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: 'KB-CERT #414 · LƯU TRỮ BĂM SHA-256' }),
          el('p', { className: 'font-body text-body-md text-on-surface', textContent: liveCert ? 'Bạn đang có 1 chứng nhận còn hiệu lực (tối đa 1 mã sống/thành viên).' : ('Bạn có ' + approvedCount + ' đóng góp đã duyệt và đủ điều kiện cấp chứng nhận.') })
        ]),
        el('div', { className: 'flex flex-wrap gap-sm' }, [
          el('button', {
            type: 'button',
            className: 'ds-btn',
            textContent: liveCert ? 'Cấp lại mã mới (thu hồi mã cũ)' : 'Cấp chứng nhận ngay',
            onclick: function () {
              var newCode = generateSafeCertCode();
              var codeHash = hashStringSync(newCode);
              var updated = getCertRegistry().map(function (c) {
                if (!c.revoked && (c.username === uname || c.displayName === profile.fullName)) {
                  return Object.assign({}, c, { revoked: true });
                }
                return c;
              });
              updated.unshift({
                codeHash: codeHash,
                displayName: profile.fullName,
                username: uname,
                approvedCount: approvedCount,
                issuedAt: new Date().toISOString().slice(0, 10),
                revoked: false
              });
              writeJson(CERT_KEY, updated);
              oneTimePlainCode = newCode;
              notify('Đã cấp chứng nhận', 'Mã xác thực chỉ hiển thị 1 lần ngay bây giờ — hãy lưu hoặc in ngay.');
              render();
            }
          }),
          liveCert ? el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary',
            textContent: 'In / Tải PDF (A4)',
            onclick: function () { window.print(); }
          }) : null,
          el('a', { href: 'certificate-verify.html', className: 'ds-btn ds-btn-ghost', textContent: 'Mở trang Kiểm chứng →' })
        ])
      ]);
      root.appendChild(toolbar);

      if (oneTimePlainCode) {
        root.appendChild(el('div', { className: 'no-print p-md rounded-xl border border-primary bg-primary/10 flex flex-wrap items-center justify-between gap-md', role: 'status', 'aria-live': 'polite' }, [
          el('div', { className: 'flex flex-col gap-1' }, [
            el('strong', { className: 'font-body text-title-md text-primary-strong', textContent: 'Mã xác thực chỉ hiển thị một lần duy nhất:' }),
            el('code', { className: 'font-mono text-title-lg text-on-surface tracking-wider select-all', textContent: oneTimePlainCode }),
            el('span', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Hệ thống chỉ lưu giá trị băm SHA-256; sau khi tải lại trang, mã này sẽ không thể xem lại.' })
          ]),
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-sm',
            textContent: 'Sao chép mã',
            onclick: function () { copyText(oneTimePlainCode, 'Đã sao chép mã chứng nhận'); }
          })
        ]));
      }

      if (liveCert) {
        var qrSeed = (oneTimePlainCode || liveCert.codeHash) + '|' + liveCert.displayName + '|' + liveCert.issuedAt;
        var frame = el('article', { className: 'ds-certificate-frame flex flex-col gap-lg', 'aria-labelledby': 'cert-frame-heading' }, [
          el('div', { className: 'flex flex-wrap items-start justify-between gap-lg border-b border-outline pb-lg' }, [
            el('div', { className: 'flex items-center gap-md' }, [
              el('img', { src: '../assets/logo-mark.png', alt: 'Logo Biosphere Wiki ĐBSCL', width: 56, height: 56, className: 'w-14 h-14 object-contain' }),
              el('div', null, [
                el('p', { className: 'font-mono text-mono-sm uppercase tracking-widest text-primary-strong', textContent: 'BIOSPHERE WIKI ĐBSCL · ATLAS SINH HỌC CỬU LONG' }),
                el('h2', { id: 'cert-frame-heading', className: 'font-headline text-headline-lg text-on-surface', textContent: 'Chứng Nhận Đóng Góp Tri Thức' })
              ])
            ]),
            el('div', { className: 'flex flex-col items-end gap-xs' }, [
              createQrSvg(qrSeed),
              el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Quét tới /Certificate/Verify' })
            ])
          ]),

          el('div', { className: 'flex flex-col gap-md py-md' }, [
            el('p', { className: 'font-body text-body-lg text-on-surface-muted', textContent: 'Ban quản trị hệ thống tri thức Côn trùng & Thực vật Đồng bằng sông Cửu Long trân trọng ghi nhận:' }),
            el('p', { className: 'font-headline text-display-lg-mobile lg:text-headline-lg text-primary-strong', textContent: liveCert.displayName }),
            el('p', { className: 'font-body text-body-lg text-on-surface leading-relaxed', textContent: 'Đã có ' + liveCert.approvedCount + ' đóng góp hồ sơ loài và dữ liệu thực địa được thẩm định độc lập theo quy trình bốn mắt (BR-06) và công bố chính thức (BR-02) phục vụ nghiên cứu, giáo dục và bảo tồn đa dạng sinh học vùng ĐBSCL.' })
          ]),

          el('dl', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-md pt-lg border-t border-outline' }, [
            el('div', null, [
              el('dt', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Ngày cấp chứng nhận' }),
              el('dd', { className: 'font-mono text-title-md text-on-surface tabular-nums', textContent: formatDateVN(liveCert.issuedAt) })
            ]),
            el('div', null, [
              el('dt', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Mã xác thực' }),
              el('dd', { className: 'font-mono text-title-md text-primary-strong tabular-nums', textContent: oneTimePlainCode || 'Đã ẩn (chỉ hiện 1 lần khi cấp)' })
            ]),
            el('div', null, [
              el('dt', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Cổng xác minh công khai' }),
              el('dd', { className: 'font-mono text-body-md text-on-surface', textContent: 'certificate-verify.html (nhập mã POST)' })
            ])
          ]),

          el('p', { className: 'font-body text-label-sm text-on-surface-muted italic', textContent: 'Lưu ý: Mã xác thực chỉ hợp lệ khi kiểm chứng trên hệ thống; bản in không kèm mã hợp lệ không có giá trị xác thực.' })
        ]);
        root.appendChild(frame);
      }
    }

    render();
    window.addEventListener('wiki:role-change', render);
  }

  function initCertificateVerify() {
    var root = document.getElementById('verify-app');
    if (!root) return;

    var urlCode = new URLSearchParams(location.search).get('code');
    var registry = getCertRegistry();

    var wrap = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });
    var formCard = el('section', { className: 'bento-card lg:col-span-7', 'aria-labelledby': 'verify-form-h' });

    formCard.appendChild(el('h2', { id: 'verify-form-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Biểu mẫu kiểm chứng mã (POST)' }));
    formCard.appendChild(el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Nhập mã định dạng KB-XXXXX-XXXXX-XXXXX-XXXXX. Kết quả chỉ hiển thị trạng thái hợp lệ, tên người được cấp, số đóng góp đã duyệt và ngày cấp — không lộ email hay vai trò.' }));

    if (urlCode) {
      formCard.appendChild(el('div', { className: 'p-md rounded-lg border border-error bg-error/10 text-error font-body text-body-md', role: 'alert' }, [
        el('strong', { textContent: 'Cảnh báo bảo mật (?code= trên URL): ' }),
        el('span', { textContent: 'Vì lý do bảo mật (no-referrer / log trình duyệt), mã xác thực không được kiểm chứng tự động qua đường dẫn. Vui lòng dán mã vào ô nhập bên dưới; nếu mã từng bị chia sẻ qua URL, chủ chứng nhận nên cấp lại mã mới.' })
      ]));
    }

    var inputEl = el('input', {
      id: 'verify-code-input',
      type: 'text',
      autocomplete: 'off',
      required: true,
      placeholder: 'KB-XXXXX-XXXXX-XXXXX-XXXXX',
      className: 'ds-input font-mono uppercase tracking-wider'
    });
    var resultBox = el('div', { 'aria-live': 'polite' });

    var form = el('form', {
      className: 'flex flex-col gap-md',
      onsubmit: function (e) {
        e.preventDefault();
        var raw = String(inputEl.value || '').trim().toUpperCase();
        // Theo quy tắc KB-CERT: xóa giá trị ô nhập sau khi submit để không lưu trên form
        inputEl.value = '';
        resultBox.replaceChildren();
        if (!raw) return;

        var h = hashStringSync(raw);
        var reg = getCertRegistry();
        var found = reg.find(function (item) { return item.codeHash === h && !item.revoked; });

        if (found) {
          resultBox.appendChild(el('div', { className: 'p-lg rounded-xl border border-primary bg-primary/10 flex flex-col gap-md', role: 'status' }, [
            el('div', { className: 'flex items-center justify-between gap-sm' }, [
              el('span', { className: 'ds-badge ds-badge--solid', textContent: 'Chứng nhận hợp lệ' }),
              el('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: 'HASH VERIFIED' })
            ]),
            el('dl', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-md' }, [
              el('div', null, [
                el('dt', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Người được cấp' }),
                el('dd', { className: 'font-headline text-title-lg text-on-surface', textContent: found.displayName })
              ]),
              el('div', null, [
                el('dt', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Đóng góp đã duyệt khi cấp' }),
                el('dd', { className: 'font-mono text-title-lg text-primary-strong tabular-nums', textContent: String(found.approvedCount) })
              ]),
              el('div', null, [
                el('dt', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Ngày cấp' }),
                el('dd', { className: 'font-mono text-title-md text-on-surface tabular-nums', textContent: formatDateVN(found.issuedAt) })
              ])
            ])
          ]));
        } else {
          resultBox.appendChild(el('div', { className: 'p-lg rounded-xl border border-error bg-error/10 flex flex-col gap-xs', role: 'alert' }, [
            el('span', { className: 'ds-badge ds-badge--danger self-start', textContent: 'Không tìm thấy chứng nhận hợp lệ' }),
            el('p', { className: 'font-body text-body-md text-on-surface', textContent: 'Mã không đúng, đã bị thu hồi khi cấp lại, hoặc chứng nhận không tồn tại. Hệ thống trả cùng một thông điệp chuẩn để bảo vệ quyền riêng tư tài khoản.' })
          ]));
        }
      }
    }, [
      el('div', { className: 'flex flex-col gap-xs' }, [
        el('label', { for: 'verify-code-input', className: 'font-body text-label-lg text-on-surface font-medium', textContent: 'Mã xác thực chứng nhận' }),
        inputEl
      ]),
      el('div', { className: 'flex flex-wrap gap-sm' }, [
        el('button', { type: 'submit', className: 'ds-btn', textContent: 'Kiểm chứng ngay' }),
        el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-secondary',
          textContent: 'Thử mã mẫu hợp lệ',
          onclick: function () { inputEl.value = 'KB-MEKON-G2026-DELTA-8492A'; inputEl.focus(); }
        })
      ])
    ]);

    formCard.appendChild(form);
    formCard.appendChild(resultBox);

    var guideCard = el('aside', { className: 'bento-card lg:col-span-5' }, [
      el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: 'Nguyên tắc bảo mật xác minh' }),
      el('ul', { className: 'flex flex-col gap-sm font-body text-body-md text-on-surface-muted' }, [
        el('li', { textContent: '• Bảng chữ cái loại bỏ 0/O/1/I nhằm tránh nhầm lẫn khi đọc bản in.' }),
        el('li', { textContent: '• Chỉ lưu băm SHA-256 trong kho dữ liệu; cấp lại mã mới tự động thu hồi mã cũ.' }),
        el('li', { textContent: '• Phản hồi không bao giờ chứa email, số điện thoại hoặc vai trò RBAC.' }),
        el('li', { textContent: '• Hỗ trợ kiểm tra ngoại tuyến đối chiếu với chứng nhận vừa cấp trên trình duyệt này (' + registry.filter(function (c) { return !c.revoked; }).length + ' mã đang hiệu lực).' })
      ]),
      el('a', { href: 'certificates.html', className: 'ds-btn ds-btn-secondary self-start', textContent: 'Quay lại trang Cấp chứng nhận →' })
    ]);

    wrap.appendChild(formCard);
    wrap.appendChild(guideCard);
    root.appendChild(wrap);
  }

  // ===== 5. P62: Tri ân cộng đồng (gratitude.html) =====
  function initGratitude() {
    var root = document.getElementById('gratitude-app');
    if (!root) return;

    var speciesCount = getSpeciesPool().length || 23;
    var activeFilter = 'all';

    var contributors = [
      { name: 'TS. Lê Thị Thảo Nguyên', username: 'thaonguyen_ag', org: 'Trạm Tứ giác Long Xuyên · An Giang', count: 142, group: 'expert', note: 'Thẩm định 4 mắt côn trùng ruộng lúa & thiên địch' },
      { name: 'ThS. Phạm Văn Hữu', username: 'huu_tramchim', org: 'VQG Tràm Chim · Đồng Tháp', count: 96, group: 'expert', note: 'Hồ sơ sen hồng, sếu & đất ngập nước Đồng Tháp Mười' },
      { name: 'Nguyễn Minh Khoa', username: 'minhkhoa_ctu', org: 'Trạm Cần Thơ – Hậu Giang', count: 58, group: 'ctv', note: 'Ghi nhận thực địa rầy nâu & nhện sói quanh năm' },
      { name: 'KS. Huỳnh Ngọc Mai', username: 'maingoc_camau', org: 'VQG Mũi Cà Mau · Cà Mau', count: 44, group: 'ctv', note: 'Kiểm kê thực vật ngập mặn đước đôi & dừa nước' },
      { name: 'ThS. Trần Quốc Bảo', username: 'baotran_kiengiang', org: 'U Minh Thượng · Kiên Giang', count: 37, group: 'expert', note: 'Khóa định loại thực vật đất phèn than bùn' },
      { name: 'CN. Võ Thành Đạt', username: 'dat_lungngochoang', org: 'Lung Ngọc Hoàng · Hậu Giang', count: 21, group: 'ctv', note: 'Quan trắc bệnh đạo ôn & bạc lá vi khuẩn vụ Hè Thu' }
    ];

    var totalApproved = contributors.reduce(function (s, c) { return s + c.count; }, 0);

    // 3 KPI tổng quan theo GratitudeController
    var kpiRow = el('section', { className: 'grid grid-cols-1 md:grid-cols-3 gap-md', 'aria-label': 'Số liệu tri ân cộng đồng' }, [
      el('div', { className: 'bento-card bento-card--accent' }, [
        el('span', { className: 'font-mono text-mono-sm uppercase tracking-wider ds-muted', textContent: 'Đóng góp đã duyệt (BR-02)' }),
        el('span', { className: 'font-mono text-display-lg-mobile tabular-nums font-bold', textContent: totalApproved.toLocaleString('vi-VN') }),
        el('span', { className: 'font-body text-body-md ds-muted', textContent: 'Tính từ hồ sơ loài & quan sát qua thẩm định 4 mắt' })
      ]),
      el('div', { className: 'bento-card' }, [
        el('span', { className: 'font-mono text-mono-sm uppercase tracking-wider text-on-surface-muted', textContent: 'Thành viên đóng góp' }),
        el('span', { className: 'font-mono text-display-lg-mobile text-primary-strong tabular-nums font-bold', textContent: String(contributors.length) }),
        el('span', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Chủ động bật hồ sơ công khai (#401)' })
      ]),
      el('div', { className: 'bento-card' }, [
        el('span', { className: 'font-mono text-mono-sm uppercase tracking-wider text-on-surface-muted', textContent: 'Hồ sơ loài đã duyệt' }),
        el('span', { className: 'font-mono text-display-lg-mobile text-primary-strong tabular-nums font-bold', textContent: String(speciesCount) }),
        el('span', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Phủ khắp 13 tỉnh thành vùng ĐBSCL' })
      ])
    ]);
    root.appendChild(kpiRow);

    var filterBar = el('div', { className: 'flex flex-wrap items-center justify-between gap-md' });
    var chips = el('div', { className: 'flex flex-wrap gap-xs', role: 'group', 'aria-label': 'Lọc thành viên đóng góp' });
    var listGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });

    function renderList() {
      listGrid.replaceChildren();
      var items = contributors.filter(function (c) { return activeFilter === 'all' || c.group === activeFilter; });
      items.forEach(function (person) {
        listGrid.appendChild(el('article', { className: 'bento-card' }, [
          el('div', { className: 'flex items-center justify-between gap-sm' }, [
            el('span', { className: 'ds-badge', textContent: person.group === 'expert' ? 'Chuyên gia thẩm định' : 'Cộng tác viên thực địa' }),
            el('span', { className: 'font-mono text-mono-sm text-primary-strong font-bold tabular-nums', textContent: person.count + ' đóng góp' })
          ]),
          el('div', null, [
            el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: person.name }),
            el('p', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: '@' + person.username + ' · ' + person.org })
          ]),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: person.note })
        ]));
      });
    }

    [['all', 'Tất cả (' + contributors.length + ')'], ['expert', 'Chuyên gia kiểm duyệt'], ['ctv', 'Cộng tác viên thực địa']].forEach(function (pair) {
      var btn = el('button', {
        type: 'button',
        className: 'ds-chip ' + (activeFilter === pair[0] ? 'is-active' : ''),
        'aria-pressed': activeFilter === pair[0],
        textContent: pair[1],
        onclick: function () {
          activeFilter = pair[0];
          chips.querySelectorAll('.ds-chip').forEach(function (c) {
            var on = c === btn;
            c.classList.toggle('is-active', on);
            c.setAttribute('aria-pressed', String(on));
          });
          renderList();
        }
      });
      chips.appendChild(btn);
    });

    filterBar.appendChild(el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Thành viên đóng góp nổi bật (Hồ sơ công khai)' }));
    filterBar.appendChild(chips);
    root.appendChild(filterBar);
    root.appendChild(listGrid);
    renderList();

    // Minh bạch trường, viện và nhà tài trợ theo Gratitude/Index.cshtml
    root.appendChild(el('section', { className: 'bento-card', 'aria-labelledby': 'gratitude-org-h' }, [
      el('div', { className: 'flex flex-wrap items-center justify-between gap-md' }, [
        el('div', { className: 'flex flex-col gap-xs max-w-[780px]' }, [
          el('h2', { id: 'gratitude-org-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Trường, viện và nhà tài trợ' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Theo nguyên tắc minh bạch KB-CERT #414, hệ thống chưa ghi nhận nhà tài trợ tài chính chính thức nào trong dữ liệu hiện tại nên để trống thay vì nêu tên minh họa. Khi có thỏa thuận hợp tác/tài trợ thật, thông tin sẽ hiển thị kèm nguồn xác nhận.' })
        ]),
        el('div', { className: 'flex flex-wrap gap-sm' }, [
          el('a', { href: 'certificates.html', className: 'ds-btn ds-btn-sm', textContent: 'Nhận chứng nhận đóng góp' }),
          el('a', { href: 'achievements.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Xem bảng thành tựu →' })
        ])
      ])
    ]));
  }

  // ===== 6. P63: Bộ sưu tập & Tìm kiếm đã lưu (collections.html) =====
  var SAVED_SPECIES_KEY = 'kb_saved_species_v1';
  var SAVED_SEARCH_KEY = 'kb_saved_searches_v1';
  var WATCHLIST_KEY = 'kb_watchlist_v1';

  function initCollections() {
    var root = document.getElementById('collections-app');
    if (!root) return;

    var pool = getSpeciesPool();
    var seedSaved = ['ray-nau', 'nhen-soi', 'sen-hong', 'duoc-doi'];
    if (!localStorage.getItem(SAVED_SPECIES_KEY)) {
      writeJson(SAVED_SPECIES_KEY, seedSaved);
    }
    if (!localStorage.getItem(SAVED_SEARCH_KEY)) {
      writeJson(SAVED_SEARCH_KEY, [
        { id: 'sr-1', name: 'Thiên địch ruộng lúa ĐBSCL', query: 'Thiên địch', order: 'Araneae', status: 'DaDuyet' },
        { id: 'sr-2', name: 'Thực vật ngập mặn ven biển', query: 'Cà Mau', order: 'Malpighiales', status: 'DaDuyet' }
      ]);
    }

    function getSavedIds() {
      var localIds = readJson(SAVED_SPECIES_KEY, []);
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        var storeIds = Array.isArray(st.savedSpecies) ? st.savedSpecies : [];
        return Array.from(new Set(storeIds.concat(localIds))).slice(0, 100);
      }
      return localIds.slice(0, 100);
    }

    function getSavedSearches() {
      var localList = readJson(SAVED_SEARCH_KEY, []);
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        var storeList = Array.isArray(st.savedSearches) ? st.savedSearches : [];
        var seen = {};
        var merged = [];
        storeList.concat(localList).forEach(function (it) {
          if (!it || !it.id || seen[it.id]) return;
          seen[it.id] = true;
          merged.push(it);
        });
        return merged.slice(0, 20);
      }
      return localList.slice(0, 20);
    }

    function getFolders() {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        if (Array.isArray(st.collectionFolders)) return st.collectionFolders;
      }
      return [];
    }

    var editingSearchId = null;
    var editingFolderId = null;

    function render() {
      root.replaceChildren();
      var savedIds = getSavedIds();
      var searches = getSavedSearches();

      // Kiểm tra URL fragment #codes=... để nhập chia sẻ
      var hash = location.hash || '';
      if (hash.indexOf('#codes=') === 0) {
        var incoming = hash.slice(7).split(',').map(function (s) { return decodeURIComponent(s.trim()); }).filter(Boolean);
        var validIncoming = incoming.filter(function (id) { return pool.some(function (sp) { return sp.id === id; }); });
        if (validIncoming.length) {
          root.appendChild(el('div', { className: 'p-md rounded-xl border border-primary bg-primary/10 flex flex-wrap items-center justify-between gap-md', role: 'note' }, [
            el('p', { className: 'font-body text-body-md text-on-surface', textContent: 'Liên kết chia sẻ chứa ' + validIncoming.length + ' mã loài (' + validIncoming.join(', ') + '). Bạn có muốn nhập vào bộ sưu tập trên trình duyệt này không?' }),
            el('div', { className: 'flex gap-xs' }, [
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-sm',
                textContent: 'Xác nhận nhập',
                onclick: function () {
                  var merged = Array.from(new Set(savedIds.concat(validIncoming))).slice(0, 100);
                  writeJson(SAVED_SPECIES_KEY, merged);
                  history.replaceState(null, '', location.pathname);
                  notify('Đã nhập bộ sưu tập', 'Đã thêm ' + validIncoming.length + ' loài từ liên kết chia sẻ.');
                  render();
                }
              }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: 'Bỏ qua',
                onclick: function () {
                  history.replaceState(null, '', location.pathname);
                  render();
                }
              })
            ])
          ]));
        }
      }

      // Note riêng tư + Thanh Export / Share
      var topBar = el('div', { className: 'bento-card flex flex-col lg:flex-row lg:items-center justify-between gap-md' }, [
        el('div', { className: 'flex flex-col gap-1 max-w-[740px]' }, [
          el('span', { className: 'ds-badge self-start', textContent: 'Riêng tư cục bộ · Không cần đăng nhập' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Bộ sưu tập và tìm kiếm nằm 100% trong localStorage trình duyệt (tối đa 100 loài, 20 tìm kiếm đã lưu). Liên kết chia sẻ chỉ mang mã loài sau dấu #, không chứa dữ liệu cá nhân.' })
        ]),
        el('div', { className: 'flex flex-wrap gap-xs shrink-0' }, [
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-sm',
            textContent: 'Tạo link chia sẻ (#codes)',
            onclick: function () {
              if (!savedIds.length) { notify('Chưa có loài để chia sẻ', 'Hãy lưu ít nhất 1 loài trước.', true); return; }
              var shareUrl = location.origin + location.pathname + '#codes=' + savedIds.map(encodeURIComponent).join(',');
              copyText(shareUrl, 'Đã sao chép liên kết chia sẻ #fragment');
            }
          }),
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Xuất JSON sao lưu',
            onclick: function () {
              downloadJsonFile('biosphere-collections.json', {
                exportedAt: new Date().toISOString(),
                savedSpecies: savedIds,
                watchlist: readJson(WATCHLIST_KEY, []),
                savedSearches: searches
              });
              notify('Đã xuất JSON', 'Tệp sao lưu bộ sưu tập đã được tải xuống.');
            }
          })
        ])
      ]);
      root.appendChild(topBar);

      var grid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });

      // Cột trái (7 cột): Loài đã lưu + Thêm nhanh từ danh mục
      var savedCol = el('section', { className: 'bento-card lg:col-span-7', 'aria-labelledby': 'col-saved-h' });
      savedCol.appendChild(el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
        el('h2', { id: 'col-saved-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Loài đã lưu (' + savedIds.length + '/100)' }),
        savedIds.length ? el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-ghost ds-btn-sm',
          textContent: 'Xóa hết',
          onclick: function () { writeJson(SAVED_SPECIES_KEY, []); render(); }
        }) : null
      ]));

      // Form thêm nhanh loài vào bộ sưu tập
      var addSelect = el('select', { className: 'ds-select', 'aria-label': 'Chọn loài thêm vào bộ sưu tập' });
      pool.forEach(function (sp) {
        addSelect.appendChild(el('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ') — ' + sp.tag }));
      });
      savedCol.appendChild(el('div', { className: 'flex flex-col sm:flex-row gap-xs' }, [
        addSelect,
        el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-sm shrink-0',
          textContent: '+ Lưu loài',
          onclick: function () {
            var val = addSelect.value;
            if (!val) return;
            var cur = getSavedIds();
            if (cur.indexOf(val) !== -1) { notify('Đã có trong bộ sưu tập', 'Loài này đã được lưu trước đó.'); return; }
            if (cur.length >= 100) { notify('Đạt giới hạn 100 loài', 'Vui lòng bỏ bớt trước khi thêm mới.', true); return; }
            cur.unshift(val);
            writeJson(SAVED_SPECIES_KEY, cur);
            if (window.WIKI_STORE && typeof window.WIKI_STORE.addToCollection === 'function') {
              window.WIKI_STORE.addToCollection({ type: 'species', id: val });
            }
            notify('Đã lưu loài', 'Đã thêm vào bộ sưu tập WIKI_STORE.');
            render();
          }
        })
      ]));

      if (!savedIds.length) {
        savedCol.appendChild(el('div', { className: 'ds-empty' }, [
          el('p', { className: 'font-semibold text-on-surface', textContent: 'Chưa lưu loài nào' }),
          el('p', { className: 'font-body text-body-md', textContent: 'Chọn loài phía trên hoặc khám phá danh mục loài để lưu vào trình duyệt.' })
        ]));
      } else {
        var list = el('ul', { className: 'flex flex-col gap-sm' });
        savedIds.forEach(function (id) {
          var sp = pool.find(function (x) { return x.id === id; });
          if (!sp) return;
          list.appendChild(el('li', { className: 'p-md rounded-lg bg-surface border border-outline flex flex-wrap items-center justify-between gap-sm' }, [
            el('div', { className: 'flex flex-col gap-1 min-w-0' }, [
              el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
                el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'font-body text-title-md text-primary-strong hover:underline', textContent: sp.name }),
                el('em', { className: 'font-headline text-body-md text-on-surface-muted', textContent: sp.latin }),
                el('span', { className: 'ds-badge', textContent: sp.tag })
              ]),
              el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: sp.habitat + ' · ' + sp.provinces.join(', ') })
            ]),
            el('div', { className: 'flex gap-xs' }, [
              el('a', { href: 'watchlist.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Theo dõi' }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: 'Gỡ',
                onclick: function () {
                  writeJson(SAVED_SPECIES_KEY, getSavedIds().filter(function (x) { return x !== id; }));
                  if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
                    var stCol = window.WIKI_STORE.getState();
                    if (Array.isArray(stCol.savedSpecies)) {
                      var idxSp = stCol.savedSpecies.indexOf(id);
                      if (idxSp !== -1) stCol.savedSpecies.splice(idxSp, 1);
                    }
                  }
                  render();
                }
              })
            ])
          ]));
        });
        savedCol.appendChild(list);
      }

      // Cột phải (5 cột): Tìm kiếm đã lưu (tối đa 20)
      var searchCol = el('section', { className: 'bento-card lg:col-span-5', 'aria-labelledby': 'col-search-h' });
      searchCol.appendChild(el('div', { className: 'flex items-center justify-between gap-sm' }, [
        el('h2', { id: 'col-search-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Tìm kiếm đã lưu (' + searches.length + '/20)' }),
        searches.length ? el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-ghost ds-btn-sm',
          textContent: 'Xóa hết',
          onclick: function () { writeJson(SAVED_SEARCH_KEY, []); render(); }
        }) : null
      ]));

      var fName = el('input', { type: 'text', required: true, maxlength: 120, placeholder: 'Tên gợi nhớ (vd: Côn trùng mùa nước nổi)', className: 'ds-input' });
      var fQuery = el('input', { type: 'text', maxlength: 100, placeholder: 'Từ khóa loài / sinh cảnh', className: 'ds-input' });
      var fOrder = el('input', { type: 'text', maxlength: 60, placeholder: 'Bộ phân loại (tùy chọn)', className: 'ds-input' });
      var fForm = el('form', {
        className: 'flex flex-col gap-sm p-md rounded-lg bg-surface border border-outline',
        onsubmit: function (e) {
          e.preventDefault();
          var nm = fName.value.trim();
          if (!nm) return;
          var cur = getSavedSearches();
          if (cur.length >= 20) { notify('Đạt giới hạn 20 tìm kiếm đã lưu', 'Hãy xóa bớt mục cũ trước khi thêm mới.', true); return; }
          var newSr = { id: 'sr-' + Date.now(), name: nm, query: fQuery.value.trim(), order: fOrder.value.trim(), status: 'DaDuyet' };
          cur.unshift(newSr);
          writeJson(SAVED_SEARCH_KEY, cur);
          if (window.WIKI_STORE && typeof window.WIKI_STORE.addToCollection === 'function') {
            window.WIKI_STORE.addToCollection(Object.assign({ type: 'search' }, newSr));
          }
          notify('Đã lưu bộ lọc tìm kiếm', nm);
          render();
        }
      }, [
        el('label', { className: 'font-body text-label-sm font-medium text-on-surface', textContent: 'Lưu bộ lọc mới' }),
        fName, fQuery, fOrder,
        el('button', { type: 'submit', className: 'ds-btn ds-btn-sm', textContent: 'Lưu tìm kiếm' })
      ]);
      searchCol.appendChild(fForm);

      var sList = el('ul', { className: 'flex flex-col gap-xs' });
      searches.forEach(function (item) {
        var target = 'advanced-search.html?' + new URLSearchParams(item.params || { q: item.query || '', order: item.order || '', group: item.group || '', habitat: item.habitat || '' });
        var isEditingThis = editingSearchId === item.id;
        var rowContent;
        if (isEditingThis) {
          var editTitleIn = el('input', { type: 'text', value: item.name, maxlength: 120, className: 'ds-input flex-1' });
          rowContent = el('div', { className: 'flex flex-wrap items-center gap-xs w-full' }, [
            editTitleIn,
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-sm',
              textContent: 'Lưu',
              onclick: function () {
                var newName = editTitleIn.value.trim();
                if (!newName) return;
                if (window.WIKI_STORE && typeof window.WIKI_STORE.updateSavedSearch === 'function') {
                  window.WIKI_STORE.updateSavedSearch(item.id, { name: newName });
                }
                writeJson(SAVED_SEARCH_KEY, readJson(SAVED_SEARCH_KEY, []).map(function (x) {
                  return x.id === item.id ? Object.assign({}, x, { name: newName }) : x;
                }));
                editingSearchId = null;
                notify('Đã đổi tên tìm kiếm', newName);
                render();
              }
            }),
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-ghost ds-btn-sm',
              textContent: 'Hủy',
              onclick: function () { editingSearchId = null; render(); }
            })
          ]);
        } else {
          rowContent = el('div', { className: 'flex items-center justify-between gap-sm w-full' }, [
            el('div', { className: 'min-w-0' }, [
              el('div', { className: 'font-body text-title-md text-on-surface truncate', textContent: item.name }),
              el('div', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: (item.query || 'Tất cả') + (item.order ? (' · Bộ ' + item.order) : '') + ' · ' + statusLabel(item.status || 'DaDuyet') })
            ]),
            el('div', { className: 'flex gap-xs shrink-0' }, [
              el('a', { href: target, className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Mở' }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: 'Sửa',
                onclick: function () { editingSearchId = item.id; render(); }
              }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: '×',
                'aria-label': 'Xóa tìm kiếm ' + item.name,
                onclick: function () {
                  if (window.WIKI_STORE && typeof window.WIKI_STORE.removeSavedSearch === 'function') {
                    window.WIKI_STORE.removeSavedSearch(item.id);
                  }
                  writeJson(SAVED_SEARCH_KEY, readJson(SAVED_SEARCH_KEY, []).filter(function (x) { return x.id !== item.id; }));
                  render();
                }
              })
            ])
          ]);
        }
        sList.appendChild(el('li', { className: 'p-sm rounded-lg bg-surface border border-outline flex items-center justify-between gap-sm' }, rowContent));
      });
      searchCol.appendChild(sList);

      // Quản lý Thư mục Bộ sưu tập (CRUD WIKI_STORE.collectionFolders)
      if (window.WIKI_STORE && typeof window.WIKI_STORE.upsertCollectionFolder === 'function') {
        var folders = getFolders();
        var fldNameIn = el('input', { type: 'text', placeholder: 'Tên thư mục (vd: Thiên địch vụ Đông Xuân)', className: 'ds-input flex-1' });
        var fldList = el('ul', { className: 'flex flex-col gap-xs' });
        folders.forEach(function (fl) {
          if (editingFolderId === fl.id) {
            var editFldIn = el('input', { type: 'text', value: fl.name, className: 'ds-input flex-1' });
            fldList.appendChild(el('li', { className: 'p-xs rounded border border-primary bg-surface flex items-center gap-xs' }, [
              editFldIn,
              el('button', {
                type: 'button', className: 'ds-btn ds-btn-sm', textContent: 'Lưu',
                onclick: function () {
                  window.WIKI_STORE.upsertCollectionFolder({ id: fl.id, name: editFldIn.value.trim() || fl.name, speciesIds: fl.speciesIds || [] });
                  editingFolderId = null;
                  render();
                }
              })
            ]));
          } else {
            fldList.appendChild(el('li', { className: 'p-xs rounded border border-outline bg-surface flex items-center justify-between gap-xs' }, [
              el('span', { className: 'font-body text-body-md text-on-surface', textContent: fl.name + ' (' + ((fl.speciesIds && fl.speciesIds.length) || 0) + ' loài)' }),
              el('div', { className: 'flex gap-xs' }, [
                el('button', { type: 'button', className: 'ds-btn ds-btn-ghost ds-btn-sm', textContent: 'Đổi tên', onclick: function () { editingFolderId = fl.id; render(); } }),
                el('button', { type: 'button', className: 'ds-btn ds-btn-ghost ds-btn-sm text-error', textContent: 'Xóa', onclick: function () { window.WIKI_STORE.deleteCollectionFolder(fl.id); render(); } })
              ])
            ]));
          }
        });
        searchCol.appendChild(el('div', { className: 'pt-md mt-md border-t border-outline flex flex-col gap-sm' }, [
          el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: 'Thư mục Bộ sưu tập (' + folders.length + ')' }),
          el('form', {
            className: 'flex gap-xs',
            onsubmit: function (e) {
              e.preventDefault();
              var fnm = fldNameIn.value.trim();
              if (!fnm) return;
              window.WIKI_STORE.upsertCollectionFolder({ name: fnm, speciesIds: savedIds.slice(0, 3) });
              fldNameIn.value = '';
              render();
            }
          }, [fldNameIn, el('button', { type: 'submit', className: 'ds-btn ds-btn-sm', textContent: '+ Tạo thư mục' })]),
          fldList
        ]));
      }

      grid.appendChild(savedCol);
      grid.appendChild(searchCol);
      root.appendChild(grid);
    }

    render();
  }

  // ===== 7. P64: Danh sách theo dõi (watchlist.html) =====
  function initWatchlist() {
    var root = document.getElementById('watchlist-app');
    if (!root) return;

    var pool = getSpeciesPool();
    if (!localStorage.getItem(WATCHLIST_KEY)) {
      writeJson(WATCHLIST_KEY, [
        { id: 'ray-nau', note: 'Theo dõi mật độ bẫy đèn Đông Xuân', addedAt: '2026-03-10' },
        { id: 'nhen-soi', note: 'Chỉ thị thiên địch ruộng lúa không phun sớm', addedAt: '2026-03-12' },
        { id: 'dao-on', note: 'Kiểm tra khi ẩm độ đêm > 85%', addedAt: '2026-03-15' }
      ]);
    }

    var groupFilter = 'all';
    var editingWatchId = null;

    function getItems() {
      var localList = readJson(WATCHLIST_KEY, []);
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        var wlIds = Array.isArray(st.watchlist) ? st.watchlist : [];
        var notesMap = st.watchlistNotes || {};
        var merged = wlIds.map(function (id) {
          var foundLocal = localList.find(function (x) { return x.id === id; });
          return {
            id: id,
            note: notesMap[id] || (foundLocal && foundLocal.note) || 'Theo dõi hồ sơ đã duyệt mới nhất',
            addedAt: (foundLocal && foundLocal.addedAt) || new Date().toISOString().slice(0, 10)
          };
        });
        localList.forEach(function (it) {
          if (wlIds.indexOf(it.id) === -1) merged.push(it);
        });
        return merged.slice(0, 50);
      }
      return localList.slice(0, 50);
    }

    function render() {
      root.replaceChildren();
      var items = getItems();

      // Hỗ trợ #watch=... fragment
      var hash = location.hash || '';
      if (hash.indexOf('#watch=') === 0) {
        var incoming = hash.slice(7).split(',').map(function (s) { return decodeURIComponent(s.trim()); }).filter(Boolean);
        var valid = incoming.filter(function (id) { return pool.some(function (sp) { return sp.id === id; }); });
        if (valid.length) {
          root.appendChild(el('div', { className: 'p-md rounded-xl border border-primary bg-primary/10 flex flex-wrap items-center justify-between gap-md', role: 'note' }, [
            el('p', { className: 'font-body text-body-md text-on-surface', textContent: 'Bạn nhận được danh sách theo dõi gồm ' + valid.length + ' loài. Bấm xác nhận để gộp vào Watchlist (tối đa 50 loài).' }),
            el('div', { className: 'flex gap-xs' }, [
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-sm',
                textContent: 'Nhập vào Watchlist',
                onclick: function () {
                  var cur = getItems();
                  valid.forEach(function (vid) {
                    if (!cur.some(function (x) { return x.id === vid; }) && cur.length < 50) {
                      cur.push({ id: vid, note: 'Nhập từ liên kết chia sẻ', addedAt: new Date().toISOString().slice(0, 10) });
                    }
                  });
                  writeJson(WATCHLIST_KEY, cur);
                  history.replaceState(null, '', location.pathname);
                  render();
                }
              }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: 'Bỏ qua',
                onclick: function () { history.replaceState(null, '', location.pathname); render(); }
              })
            ])
          ]));
        }
      }

      // Header KPI + Thêm vào watchlist
      var pct = Math.round((items.length / 50) * 100);
      var spSelect = el('select', { className: 'ds-select', 'aria-label': 'Chọn loài để theo dõi' });
      pool.forEach(function (sp) {
        spSelect.appendChild(el('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' }));
      });
      var noteInput = el('input', { type: 'text', maxlength: 140, placeholder: 'Ghi chú theo dõi mùa vụ (tùy chọn)', className: 'ds-input' });

      var topGrid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg' });
      topGrid.appendChild(el('section', { className: 'bento-card lg:col-span-5' }, [
        el('div', { className: 'flex items-center justify-between' }, [
          el('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: 'DUNG LƯỢNG WATCHLIST THIẾT BỊ' }),
          el('span', { className: 'font-mono text-title-lg text-primary-strong font-bold tabular-nums', textContent: items.length + ' / 50' })
        ]),
        el('div', { className: 'ds-progress' }, el('div', { className: 'ds-progress-bar', style: { width: pct + '%' } })),
        el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Lưu cục bộ tối đa 50 loài trên thiết bị (KB-COLLECTION). Mở trực tiếp hồ sơ loài để kiểm tra cập nhật đã duyệt BR-02 mới nhất.' }),
        el('div', { className: 'flex flex-wrap gap-xs' }, [
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Chia sẻ qua #watch',
            onclick: function () {
              if (!items.length) return;
              copyText(location.origin + location.pathname + '#watch=' + items.map(function (i) { return encodeURIComponent(i.id); }).join(','), 'Đã sao chép link Watchlist');
            }
          }),
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Xuất JSON',
            onclick: function () { downloadJsonFile('biosphere-watchlist.json', items); }
          })
        ])
      ]));

      topGrid.appendChild(el('section', { className: 'bento-card lg:col-span-7' }, [
        el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Thêm loài vào danh sách theo dõi' }),
        el('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-sm' }, [spSelect, noteInput]),
        el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-sm',
                textContent: '+ Theo dõi loài này',
                onclick: function () {
                  var id = spSelect.value;
                  var cur = getItems();
                  if (cur.some(function (x) { return x.id === id; })) { notify('Loài đã có trong Watchlist', 'Bạn đang theo dõi loài này rồi.'); return; }
                  if (cur.length >= 50) { notify('Đã đạt tối đa 50 loài', 'Hãy bỏ theo dõi bớt một loài trước khi thêm.', true); return; }
                  if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleWatchlist === 'function') {
                    var wRes = window.WIKI_STORE.toggleWatchlist(id);
                    if (wRes && wRes.ok === false) {
                      notify('Watchlist đạt giới hạn', wRes.error || 'Đã đạt tối đa 50 loài trên thiết bị.', true);
                      return;
                    }
                  }
                  cur.unshift({ id: id, note: noteInput.value.trim() || 'Theo dõi hồ sơ đã duyệt mới nhất', addedAt: new Date().toISOString().slice(0, 10) });
                  writeJson(WATCHLIST_KEY, cur);
                  notify('Đã thêm vào Watchlist', 'Đã lưu trên thiết bị này.');
                  render();
                }
              }),
          el('a', { href: 'collections.html', className: 'font-body text-label-sm text-primary-strong hover:underline', textContent: 'Quản lý Bộ sưu tập & Tìm kiếm đã lưu →' })
        ])
      ]));
      root.appendChild(topGrid);

      // Bộ lọc nhóm loài
      var filterRow = el('div', { className: 'flex flex-wrap gap-xs', role: 'group', 'aria-label': 'Lọc danh sách theo dõi' });
      [['all', 'Tất cả'], ['insect', 'Côn trùng & Thiên địch'], ['plant', 'Thực vật'], ['disease', 'Bệnh lý']].forEach(function (pair) {
        filterRow.appendChild(el('button', {
          type: 'button',
          className: 'ds-chip ' + (groupFilter === pair[0] ? 'is-active' : ''),
          'aria-pressed': groupFilter === pair[0],
          textContent: pair[1],
          onclick: function () { groupFilter = pair[0]; render(); }
        }));
      });
      root.appendChild(filterRow);

      // Grid danh sách
      var filtered = items.map(function (it) {
        var sp = pool.find(function (s) { return s.id === it.id; });
        return sp ? { entry: it, sp: sp } : null;
      }).filter(function (row) {
        return row && (groupFilter === 'all' || row.sp.group === groupFilter);
      });

      if (!filtered.length) {
        root.appendChild(el('div', { className: 'ds-empty' }, [
          el('p', { className: 'font-semibold text-on-surface', textContent: 'Không có loài theo dõi nào khớp bộ lọc' }),
          el('a', { href: 'explore.html', className: 'ds-btn ds-btn-sm', textContent: 'Khám phá danh mục loài' })
        ]));
      } else {
        var cardGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
        filtered.forEach(function (row) {
          var sp = row.sp;
          cardGrid.appendChild(el('article', { className: 'bento-card justify-between' }, [
            el('div', { className: 'flex flex-col gap-xs' }, [
              el('div', { className: 'flex items-center justify-between gap-xs' }, [
                el('span', { className: 'ds-badge', textContent: sp.tag }),
                el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'IUCN ' + sp.iucn })
              ]),
              el('h3', { className: 'font-headline text-title-lg text-on-surface flex items-center gap-xs' }, [speciesSvgIcon(sp, 20), el('span', { textContent: sp.name })]),
              el('p', { className: 'font-headline italic text-body-md text-on-surface-muted', textContent: sp.latin }),
              editingWatchId === sp.id
                ? (function () {
                    var noteEditIn = el('input', { type: 'text', value: row.entry.note || '', maxlength: 140, className: 'ds-input' });
                    return el('div', { className: 'flex items-center gap-xs' }, [
                      noteEditIn,
                      el('button', {
                        type: 'button',
                        className: 'ds-btn ds-btn-sm',
                        textContent: 'Lưu',
                        onclick: function () {
                          var newNote = noteEditIn.value.trim();
                          if (window.WIKI_STORE && typeof window.WIKI_STORE.setWatchlistNote === 'function') {
                            window.WIKI_STORE.setWatchlistNote(sp.id, newNote);
                          }
                          writeJson(WATCHLIST_KEY, readJson(WATCHLIST_KEY, []).map(function (x) {
                            return x.id === sp.id ? Object.assign({}, x, { note: newNote }) : x;
                          }));
                          editingWatchId = null;
                          notify('Đã cập nhật ghi chú Watchlist', sp.name);
                          render();
                        }
                      })
                    ]);
                  })()
                : el('p', { className: 'font-body text-body-md text-on-surface', textContent: row.entry.note }),
              el('p', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Mùa: ' + sp.seasons.join(', ') + ' · Thêm ngày ' + formatDateVN(row.entry.addedAt) })
            ]),
            el('div', { className: 'flex items-center justify-between gap-xs pt-sm border-t border-outline' }, [
              el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Xem hồ sơ' }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: 'Sửa ghi chú',
                onclick: function () { editingWatchId = (editingWatchId === sp.id ? null : sp.id); render(); }
              }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-ghost ds-btn-sm',
                textContent: 'Bỏ theo dõi',
                onclick: function () {
                  writeJson(WATCHLIST_KEY, getItems().filter(function (x) { return x.id !== sp.id; }));
                  if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleWatchlist === 'function' && typeof window.WIKI_STORE.getState === 'function') {
                    var wl = window.WIKI_STORE.getState().watchlist || [];
                    if (wl.indexOf(sp.id) !== -1) {
                      window.WIKI_STORE.toggleWatchlist(sp.id);
                    }
                  }
                  render();
                }
              })
            ])
          ]));
        });
        root.appendChild(cardGrid);
      }
    }

    render();
  }

  // ===== 8. P65: Sổ tay thực địa offline-ready (field-notebook.html) =====
  var NOTEBOOK_KEY = 'kb_field_notebook_v1';

  function initFieldNotebook() {
    var root = document.getElementById('notebook-app');
    if (!root) return;

    var pool = getSpeciesPool();
    if (!localStorage.getItem(NOTEBOOK_KEY)) {
      writeJson(NOTEBOOK_KEY, [
        { id: 'nb-1', title: 'Bẫy đèn rầy nâu cữ sáng sớm', province: 'Đồng Tháp', speciesId: 'ray-nau', note: 'Mật độ rầy cánh dài tăng nhẹ sau gió Tây Nam tại Tam Nông.', isBookmark: true, createdAt: '2026-03-18T06:30:00Z', syncState: 'Đã lưu cục bộ (Sẵn sàng đồng bộ JWT)' },
        { id: 'nb-2', title: 'Nhện sói bờ ruộng lúa sạ thưa', province: 'An Giang', speciesId: 'nhen-soi', note: 'Trung bình 4-6 cá thể/bụi gần bờ cỏ mật.', isBookmark: false, createdAt: '2026-03-17T15:10:00Z', syncState: 'Đã đồng bộ C-08' }
      ]);
    }

    var filterBookmarks = false;
    var filterProv = '';
    var editingNoteId = null;
    var draftFormState = { title: '', province: '', speciesId: '', note: '', isBookmark: false };

    function getNotes() {
      if (window.WIKI_STORE) {
        var st = window.WIKI_STORE.getState();
        if (st && Array.isArray(st.fieldNotes)) {
          return st.fieldNotes.map(function (n) {
            return Object.assign({ syncState: 'Đồng bộ WIKI_STORE C-08' }, n);
          });
        }
      }
      return readJson(NOTEBOOK_KEY, []);
    }

    function render() {
      root.replaceChildren();
      var role = getRole();
      var notes = getNotes();
      var todayStr = new Date().toISOString().slice(0, 10);
      var todayCount = notes.filter(function (n) { return String(n.createdAt || '').slice(0, 10) === todayStr; }).length;
      var isGuest = role === 'guest';

      var statusBar = el('div', { className: 'bento-card flex flex-wrap items-center justify-between gap-md' }, [
        el('div', { className: 'flex flex-wrap items-center gap-sm' }, [
          el('span', { className: 'ds-badge ds-badge--accent', textContent: navigator.onLine ? 'Trực tuyến · Sẵn sàng đồng bộ C-08' : 'Ngoại tuyến · Lưu Offline Indexed/Local' }),
          el('span', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', textContent: 'Hạn mức hôm nay: ' + todayCount + ' / 50 bản ghi' })
        ]),
        el('div', { className: 'flex flex-wrap gap-xs' }, [
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Xuất JSON sổ tay',
            onclick: function () { downloadJsonFile('field-notebook-dbscl.json', notes); }
          })
        ])
      ]);
      root.appendChild(statusBar);

      if (isGuest) {
        root.appendChild(el('div', { className: 'p-md rounded-xl border border-error bg-error/10 flex flex-wrap items-center justify-between gap-md', role: 'alert' }, [
          el('p', { className: 'font-body text-body-md text-on-surface', textContent: 'API Sổ tay thực địa C-08 yêu cầu tài khoản đăng nhập (JWT HumanRoles). Bạn có thể xem cấu trúc hoặc chuyển sang vai trò Thành viên tại dock góc phải để ghi chép.' }),
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-sm',
            textContent: 'Chuyển sang Thành viên',
            onclick: function () { if (window.WIKI_ROLES) window.WIKI_ROLES.setRole('member'); }
          })
        ]));
      }

      var grid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });

      // Form tạo ghi chú (5 cột)
      var formCard = el('section', { className: 'bento-card lg:col-span-5', 'aria-labelledby': 'nb-form-h' });
      formCard.appendChild(el('h2', { id: 'nb-form-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Ghi chú thực địa mới' }));

      var titleCounter = el('span', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', textContent: draftFormState.title.length + '/100' });
      var titleInput = el('input', {
        id: 'nb-title', type: 'text', required: true, maxlength: 100,
        value: draftFormState.title,
        placeholder: 'Ví dụ: Bẫy đèn rầy nâu cữ tối', className: 'ds-input',
        oninput: function (e) { titleCounter.textContent = e.target.value.length + '/100'; }
      });

      var provSelect = el('select', { id: 'nb-prov', required: true, className: 'ds-select' }, [
        el('option', { value: '', textContent: 'Chọn tỉnh ĐBSCL *' })
      ]);
      MEKONG_PROVINCES.forEach(function (p) {
        var optP = el('option', { value: p.name, textContent: p.name });
        if (draftFormState.province === p.name) optP.selected = true;
        provSelect.appendChild(optP);
      });

      var spSelect = el('select', { id: 'nb-species', className: 'ds-select' }, [
        el('option', { value: '', textContent: 'Gắn loài đã duyệt (tùy chọn)' })
      ]);
      pool.forEach(function (sp) {
        var optS = el('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' });
        if (draftFormState.speciesId === sp.id) optS.selected = true;
        spSelect.appendChild(optS);
      });

      var bmCheck = el('input', { id: 'nb-bm', type: 'checkbox', checked: !!draftFormState.isBookmark, className: 'rounded border-outline text-primary focus:ring-accent' });
      var noteArea = el('textarea', { id: 'nb-note', rows: 4, maxlength: 4000, value: draftFormState.note, placeholder: 'Mô tả sinh cảnh, mật độ, thời tiết, độ mặn...', className: 'ds-textarea' });

      var form = el('form', {
        className: 'flex flex-col gap-md',
        onsubmit: function (e) {
          e.preventDefault();
          if (isGuest) { notify('Cần đăng nhập thành viên', 'Vui lòng chuyển sang Thành viên để lưu ghi chú.', true); return; }
          if (!editingNoteId && todayCount >= 50) { notify('Vượt hạn mức 50 bản/ngày (HTTP 429)', 'Vui lòng thử lại vào ngày mai.', true); return; }
          var t = titleInput.value.trim();
          var pr = provSelect.value;
          if (!t || !pr) return;
          if (window.WIKI_STORE) {
            var sRes;
            if (editingNoteId && typeof window.WIKI_STORE.updateFieldNote === 'function') {
              sRes = window.WIKI_STORE.updateFieldNote(editingNoteId, { title: t, province: pr, speciesId: spSelect.value || '', note: noteArea.value.trim(), isBookmark: !!bmCheck.checked });
            } else {
              sRes = window.WIKI_STORE.addFieldNote({ title: t, province: pr, speciesId: spSelect.value || '', note: noteArea.value.trim(), isBookmark: !!bmCheck.checked });
            }
            if (!sRes.ok) { notify('Chưa thể lưu ghi chú', sRes.error, true); return; }
          } else {
            var cur = getNotes();
            if (editingNoteId) {
              cur = cur.map(function (x) {
                return x.id === editingNoteId ? Object.assign({}, x, { title: t, province: pr, speciesId: spSelect.value || '', note: noteArea.value.trim(), isBookmark: !!bmCheck.checked }) : x;
              });
            } else {
              cur.unshift({
                id: 'nb-' + Date.now(),
                title: t,
                province: pr,
                speciesId: spSelect.value || '',
                note: noteArea.value.trim(),
                isBookmark: !!bmCheck.checked,
                createdAt: new Date().toISOString(),
                syncState: navigator.onLine ? 'Đã lưu cục bộ · Đã xếp hàng JWT' : 'Offline · Chờ có mạng'
              });
            }
            writeJson(NOTEBOOK_KEY, cur);
          }
          notify(editingNoteId ? 'Đã cập nhật ghi chú thực địa' : 'Đã lưu ghi chú thực địa', t + ' (' + pr + ')');
          editingNoteId = null;
          draftFormState = { title: '', province: '', speciesId: '', note: '', isBookmark: false };
          render();
        }
      }, [
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('div', { className: 'flex justify-between' }, [
            el('label', { for: 'nb-title', className: 'font-body text-label-lg font-medium text-on-surface', textContent: 'Tiêu đề *' }),
            titleCounter
          ]),
          titleInput
        ]),
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('label', { for: 'nb-prov', className: 'font-body text-label-lg font-medium text-on-surface', textContent: 'Tỉnh (ĐBSCL) *' }),
          provSelect
        ]),
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('label', { for: 'nb-species', className: 'font-body text-label-lg font-medium text-on-surface', textContent: 'Loài liên quan (BR-02)' }),
          spSelect
        ]),
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('label', { for: 'nb-note', className: 'font-body text-label-lg font-medium text-on-surface', textContent: 'Ghi chú thực địa' }),
          noteArea
        ]),
        el('label', { className: 'flex items-center gap-sm min-h-[44px] cursor-pointer' }, [
          bmCheck,
          el('span', { className: 'font-body text-label-lg text-on-surface', textContent: 'Đánh dấu Bookmark quan trọng' })
        ]),
        el('button', { type: 'submit', disabled: isGuest, className: 'ds-btn', textContent: 'Lưu vào Sổ tay' })
      ]);
      formCard.appendChild(form);

      // Danh sách ghi chú (7 cột)
      var listCard = el('section', { className: 'bento-card lg:col-span-7', 'aria-labelledby': 'nb-list-h' });
      var filterSel = el('select', {
        className: 'ds-select max-w-[200px]',
        'aria-label': 'Lọc theo tỉnh',
        onchange: function (e) { filterProv = e.target.value; render(); }
      }, [el('option', { value: '', textContent: 'Tất cả tỉnh ĐBSCL' })]);
      MEKONG_PROVINCES.forEach(function (p) {
        var opt = el('option', { value: p.name, textContent: p.name });
        if (filterProv === p.name) opt.selected = true;
        filterSel.appendChild(opt);
      });

      listCard.appendChild(el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
        el('h2', { id: 'nb-list-h', className: 'font-headline text-headline-md text-on-surface', textContent: 'Nhật ký của tôi (' + notes.length + ')' }),
        el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
          el('button', {
            type: 'button',
            className: 'ds-chip ' + (filterBookmarks ? 'is-active' : ''),
            'aria-pressed': filterBookmarks,
            textContent: 'Chỉ Bookmark',
            onclick: function () { filterBookmarks = !filterBookmarks; render(); }
          }),
          filterSel
        ])
      ]));

      var shown = notes.filter(function (n) {
        return (!filterBookmarks || n.isBookmark) && (!filterProv || n.province === filterProv);
      });

      if (!shown.length) {
        listCard.appendChild(el('div', { className: 'ds-empty' }, [
          el('p', { className: 'font-semibold text-on-surface', textContent: 'Chưa có ghi chú thực địa khớp bộ lọc' })
        ]));
      } else {
        var ul = el('ul', { className: 'flex flex-col gap-sm' });
        shown.forEach(function (n) {
          var sp = pool.find(function (s) { return s.id === n.speciesId; });
          ul.appendChild(el('li', { className: 'p-md rounded-lg bg-surface border border-outline flex flex-col gap-xs' }, [
            el('div', { className: 'flex flex-wrap items-start justify-between gap-sm' }, [
              el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
                el('strong', { className: 'font-body text-title-md text-on-surface', textContent: n.title }),
                el('span', { className: 'ds-badge ds-badge--neutral', textContent: n.province }),
                n.isBookmark ? el('span', { className: 'ds-badge ds-badge--accent', textContent: 'Bookmark' }) : null
              ]),
              el('div', { className: 'flex gap-xs' }, [
                el('button', {
                  type: 'button',
                  className: 'ds-btn ds-btn-ghost ds-btn-sm',
                  textContent: 'Sửa',
                  onclick: function () {
                    editingNoteId = n.id;
                    draftFormState = {
                      title: n.title || '',
                      province: n.province || '',
                      speciesId: n.speciesId || '',
                      note: n.note || '',
                      isBookmark: !!n.isBookmark
                    };
                    render();
                  }
                }),
                el('button', {
                  type: 'button',
                  className: 'ds-btn ds-btn-ghost ds-btn-sm',
                  textContent: 'Xóa',
                  onclick: function () {
                    if (window.WIKI_STORE && typeof window.WIKI_STORE.deleteFieldNote === 'function') {
                      window.WIKI_STORE.deleteFieldNote(n.id);
                    }
                    writeJson(NOTEBOOK_KEY, readJson(NOTEBOOK_KEY, []).filter(function (x) { return x.id !== n.id; }));
                    if (editingNoteId === n.id) {
                      editingNoteId = null;
                      draftFormState = { title: '', province: '', speciesId: '', note: '', isBookmark: false };
                    }
                    notify('Đã xóa ghi chú', n.title);
                    render();
                  }
                })
              ])
            ]),
            n.note ? el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: n.note }) : null,
            el('div', { className: 'flex flex-wrap items-center justify-between gap-xs font-mono text-mono-sm text-on-surface-muted pt-xs border-t border-outline' }, [
              sp ? el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'text-primary-strong hover:underline', textContent: 'Loài: ' + sp.name }) : el('span', { textContent: 'Ghi chú hiện trường chung' }),
              el('span', { textContent: formatDateVN(n.createdAt) + ' · ' + n.syncState })
            ])
          ]));
        });
        listCard.appendChild(ul);
      }

      grid.appendChild(formCard);
      grid.appendChild(listCard);
      root.appendChild(grid);
    }

    render();
    window.addEventListener('wiki:role-change', render);
  }

  // ===== 9. P66: Mini-game nhận diện loài (game.html) =====
  function initGame() {
    var root = document.getElementById('game-app');
    if (!root) return;

    var pool = getSpeciesPool();
    var SCORE_KEY = 'kb_game_session_v1';
    var session = readJson(SCORE_KEY, { score: 0, streak: 0, bestStreak: 0, round: 1, answered: 0, correct: 0 });
    var groupFilter = 'all';
    var currentQ = null;
    var lastResult = null;

    function buildQuestion() {
      var filtered = pool.filter(function (sp) { return groupFilter === 'all' || sp.group === groupFilter; });
      if (filtered.length < 4) filtered = pool.slice();
      var idx = Math.floor(Math.random() * filtered.length);
      var target = filtered[idx];

      var distractors = pool.filter(function (sp) { return sp.id !== target.id; });
      distractors.sort(function () { return Math.random() - 0.5; });
      var opts = [target].concat(distractors.slice(0, 3));
      opts.sort(function () { return Math.random() - 0.5; });

      var useMorph = (session.round % 2 === 1);
      return {
        target: target,
        options: opts,
        clue: useMorph ? (target.morphology + ' — ' + target.desc) : (target.ecology + ' — Sinh cảnh: ' + target.habitat + '.'),
        clueSource: useMorph ? 'Đặc trưng hình thái & mô tả đã duyệt (BR-02)' : 'Hồ sơ sinh thái & phân bố ĐBSCL (BR-02)'
      };
    }

    function saveSession() {
      writeJson(SCORE_KEY, session);
    }

    function render() {
      root.replaceChildren();
      if (!currentQ) currentQ = buildQuestion();

      // Header KPIs phiên chơi (chỉ lưu trình duyệt)
      var kpiGrid = el('div', { className: 'grid grid-cols-2 lg:grid-cols-4 gap-md' }, [
        el('div', { className: 'ds-kpi' }, [
          el('span', { className: 'ds-kpi-label', textContent: 'Điểm phiên hiện tại' }),
          el('span', { className: 'ds-kpi-val', textContent: String(session.score) })
        ]),
        el('div', { className: 'ds-kpi' }, [
          el('span', { className: 'ds-kpi-label', textContent: 'Chuỗi đúng (Streak)' }),
          el('span', { className: 'ds-kpi-val flex items-center gap-xs' }, [el('span', { textContent: String(session.streak) }), iconSvg('flame', 22)])
        ]),
        el('div', { className: 'ds-kpi' }, [
          el('span', { className: 'ds-kpi-label', textContent: 'Kỷ lục chuỗi' }),
          el('span', { className: 'ds-kpi-val', textContent: String(session.bestStreak) })
        ]),
        el('div', { className: 'ds-kpi' }, [
          el('span', { className: 'ds-kpi-label', textContent: 'Vòng luyện tập' }),
          el('span', { className: 'ds-kpi-val', textContent: '#' + session.round })
        ])
      ]);
      root.appendChild(kpiGrid);

      // Thanh lọc chuyên đề + Reset
      var ctrlBar = el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' });
      var chips = el('div', { className: 'flex flex-wrap gap-xs', role: 'group', 'aria-label': 'Lọc nhóm loài luyện tập' });
      [['all', 'Tất cả loài Đã duyệt (' + pool.length + ')'], ['insect', 'Côn trùng & Thiên địch'], ['plant', 'Thực vật'], ['disease', 'Bệnh lý']].forEach(function (pair) {
        chips.appendChild(el('button', {
          type: 'button',
          className: 'ds-chip ' + (groupFilter === pair[0] ? 'is-active' : ''),
          'aria-pressed': groupFilter === pair[0],
          textContent: pair[1],
          onclick: function () {
            groupFilter = pair[0];
            lastResult = null;
            currentQ = buildQuestion();
            render();
          }
        }));
      });
      ctrlBar.appendChild(chips);
      ctrlBar.appendChild(el('button', {
        type: 'button',
        className: 'ds-btn ds-btn-ghost ds-btn-sm',
        textContent: 'Chơi lại từ đầu phiên',
        onclick: function () {
          session = { score: 0, streak: 0, bestStreak: 0, round: 1, answered: 0, correct: 0 };
          lastResult = null;
          currentQ = buildQuestion();
          saveSession();
          render();
        }
      }));
      root.appendChild(ctrlBar);

      // Khu vực câu hỏi
      var qCard = el('article', { className: 'bento-card flex flex-col gap-md' }, [
        el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
          el('span', { className: 'ds-badge', textContent: 'Vòng ' + session.round + ' · Kho Đã duyệt (BR-02)' }),
          el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: currentQ.clueSource })
        ]),
        el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Loài nào khớp với dữ kiện khoa học sau?' }),
        el('blockquote', { className: 'p-md rounded-xl bg-surface border-l-4 border-primary font-body text-body-lg text-on-surface', textContent: currentQ.clue })
      ]);

      var optGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-sm' });
      currentQ.options.forEach(function (opt, idx) {
        var cls = 'ds-quiz-option';
        if (lastResult) {
          if (opt.id === currentQ.target.id) cls += ' is-correct';
          else if (opt.id === lastResult.chosenId && !lastResult.isCorrect) cls += ' is-wrong';
        }
        optGrid.appendChild(el('button', {
          type: 'button',
          className: cls,
          disabled: !!lastResult,
          onclick: function () {
            var ok = opt.id === currentQ.target.id;
            session.answered += 1;
            if (ok) {
              session.correct += 1;
              session.score += 10;
              session.streak += 1;
              if (session.streak > session.bestStreak) session.bestStreak = session.streak;
            } else {
              session.streak = 0;
            }
            lastResult = { isCorrect: ok, chosenId: opt.id, chosenName: opt.name };
            saveSession();
            if (window.WIKI_STORE) window.WIKI_STORE.recordQuizResult({ correct: ok, group: 'game-' + opt.group });
            render();
          }
        }, [
          el('span', { className: 'font-mono text-mono-sm font-bold px-xs py-0.5 rounded bg-surface border border-outline', textContent: String.fromCharCode(65 + idx) }),
          el('div', { className: 'flex flex-col gap-0.5' }, [
            el('strong', { className: 'font-body text-title-md flex items-center gap-xs' }, [speciesSvgIcon(opt, 18), el('span', { textContent: opt.name })]),
            el('em', { className: 'font-headline text-body-md text-on-surface-muted', textContent: opt.latin + ' · ' + opt.order })
          ])
        ]));
      });
      qCard.appendChild(optGrid);

      if (lastResult) {
        var t = currentQ.target;
        qCard.appendChild(el('div', {
          className: 'p-lg rounded-xl border flex flex-col gap-sm ' + (lastResult.isCorrect ? 'border-primary bg-primary/10' : 'border-error bg-error/10'),
          role: 'status',
          'aria-live': 'polite'
        }, [
          el('strong', { className: 'font-headline text-title-lg ' + (lastResult.isCorrect ? 'text-primary-strong' : 'text-error'), textContent: lastResult.isCorrect ? 'Chính xác! +10 điểm phiên.' : ('Chưa đúng (bạn chọn ' + lastResult.chosenName + ') — Đáp án đúng: ' + t.name) }),
          el('p', { className: 'font-body text-body-md text-on-surface', textContent: 'Giải thích khoa học: ' + t.morphology + ' ' + t.ecology }),
          el('div', { className: 'flex flex-wrap gap-sm pt-xs' }, [
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-sm',
              textContent: 'Sang vòng tiếp theo →',
              onclick: function () {
                session.round += 1;
                lastResult = null;
                currentQ = buildQuestion();
                saveSession();
                render();
              }
            }),
            el('a', { href: 'species.html?id=' + encodeURIComponent(t.id), className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Mở hồ sơ loài kiểm chứng' })
          ])
        ]));
      } else {
        qCard.appendChild(el('div', { className: 'flex justify-end' }, [
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-ghost ds-btn-sm',
            textContent: 'Bỏ qua sang vòng mới →',
            onclick: function () {
              session.round += 1;
              currentQ = buildQuestion();
              saveSession();
              render();
            }
          })
        ]));
      }

      root.appendChild(qCard);
    }

    render();
  }

  // ===== 10. P67: Ngân hàng 1000 câu hỏi (quiz-1000.html) =====
  function initQuiz1000() {
    var root = document.getElementById('quiz1000-app');
    if (!root) return;

    var selectedGroup = 'all';
    var answersMap = {}; // questionId -> chosenIdx

    function render() {
      root.replaceChildren();

      // Thống kê tổng quan ngân hàng 1000 câu (608 đáp được / 392 lỗ hổng)
      var totalAnsweredUser = Object.keys(answersMap).length;
      var totalCorrectUser = Object.keys(answersMap).filter(function (qid) {
        var q = QUIZ_1000_QUESTIONS.find(function (x) { return x.id === qid; });
        return q && answersMap[qid] === q.ans;
      }).length;

      var topBento = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch' });
      var covCard = el('section', { className: 'bento-card lg:col-span-8' }, [
        el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Bản đồ độ phủ 10 nhóm chuyên đề (1000 câu)' }),
          el('span', { className: 'ds-badge ds-badge--accent tabular-nums', textContent: '608/1000 Đáp được (60,8%) · 392 Lỗ hổng' })
        ]),
        el('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-sm' }, QUIZ_1000_GROUPS.map(function (g) {
          var isSel = selectedGroup === g.id;
          return el('button', {
            type: 'button',
            className: 'text-left p-sm rounded-lg border transition-colors flex flex-col gap-1 ' + (isSel ? 'border-primary bg-primary/10' : 'border-outline bg-surface hover:border-primary'),
            onclick: function () { selectedGroup = (isSel ? 'all' : g.id); render(); }
          }, [
            el('div', { className: 'flex justify-between gap-xs text-label-sm' }, [
              el('strong', { className: 'text-on-surface truncate', textContent: g.name }),
              el('span', { className: 'font-mono text-primary-strong tabular-nums shrink-0', textContent: g.answered + '%' })
            ]),
            el('div', { className: 'ds-progress' }, el('div', { className: 'ds-progress-bar', style: { width: g.answered + '%' } }))
          ]);
        }))
      ]);

      var scoreCard = el('aside', { className: 'bento-card bento-card--accent lg:col-span-4 justify-between' }, [
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('span', { className: 'font-mono text-mono-sm uppercase ds-muted', textContent: 'KẾT QUẢ LUYỆN TẬP TỨC THÌ' }),
          el('span', { className: 'font-mono text-display-lg-mobile font-bold tabular-nums', textContent: totalCorrectUser + ' / ' + totalAnsweredUser }),
          el('p', { className: 'font-body text-body-md ds-muted', textContent: 'Đã trả lời ' + totalAnsweredUser + ' trên ' + QUIZ_1000_QUESTIONS.length + ' câu hỏi trọng tâm đại diện 10 nhóm chuyên đề.' })
        ]),
        el('div', { className: 'flex flex-wrap gap-xs' }, [
          el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Làm lại từ đầu',
            onclick: function () { answersMap = {}; render(); }
          }),
          selectedGroup !== 'all' ? el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Hiện tất cả 10 nhóm',
            onclick: function () { selectedGroup = 'all'; render(); }
          }) : null
        ])
      ]);

      topBento.appendChild(covCard);
      topBento.appendChild(scoreCard);
      root.appendChild(topBento);

      // Danh sách câu hỏi trắc nghiệm chấm điểm tức thì
      var filteredQ = QUIZ_1000_QUESTIONS.filter(function (q) { return selectedGroup === 'all' || q.group === selectedGroup; });
      var qList = el('div', { className: 'flex flex-col gap-md' });

      filteredQ.forEach(function (q) {
        var chosen = answersMap[q.id];
        var hasAns = chosen !== undefined;
        var card = el('article', { className: 'bento-card flex flex-col gap-md' }, [
          el('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
            el('span', { className: 'ds-badge ds-badge--mono', textContent: q.ref }),
            el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Nhóm ' + q.group })
          ]),
          el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: q.id + ': ' + q.q })
        ]);

        var opts = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-xs' });
        q.options.forEach(function (optText, idx) {
          var cls = 'ds-quiz-option';
          if (hasAns) {
            if (idx === q.ans) cls += ' is-correct';
            else if (idx === chosen && chosen !== q.ans) cls += ' is-wrong';
          }
          opts.appendChild(el('button', {
            type: 'button',
            className: cls,
            onclick: function () {
              answersMap[q.id] = idx;
              if (window.WIKI_STORE) window.WIKI_STORE.recordQuizResult({ correct: idx === q.ans, group: q.group });
              render();
            }
          }, [
            el('span', { className: 'font-mono text-mono-sm font-bold', textContent: String.fromCharCode(65 + idx) + '.' }),
            el('span', { className: 'font-body text-body-md', textContent: optText })
          ]));
        });
        card.appendChild(opts);

        if (hasAns) {
          var isRight = chosen === q.ans;
          card.appendChild(el('div', {
            className: 'p-sm rounded-lg border text-body-md ' + (isRight ? 'border-primary bg-primary/10 text-primary-strong' : 'border-error bg-error/10 text-error'),
            role: 'status'
          }, [
            el('strong', { textContent: isRight ? 'Đúng! ' : 'Chưa chính xác. ' }),
            el('span', { className: 'text-on-surface', textContent: q.explain })
          ]));
        }

        qList.appendChild(card);
      });

      root.appendChild(qList);
    }

    render();
  }

  // ===== 11. P68: Tòa soạn khoa học — Tạp chí Mekong (editorial.html) =====
  function initEditorial() {
    var root = document.getElementById('editorial-app');
    if (!root) return;

    var activeCat = 'all';
    var keyword = '';
    var modalBackdrop = null;

    function openDetailModal(article) {
      if (modalBackdrop) modalBackdrop.remove();
      var jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ScholarlyArticle',
        headline: article.title,
        author: article.authors,
        datePublished: String(article.year),
        inLanguage: article.language,
        isAccessibleForFree: article.openAccess
      }, null, 2);

      modalBackdrop = el('div', {
        className: 'ds-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'ed-modal-title',
        onclick: function (e) { if (e.target === modalBackdrop) modalBackdrop.remove(); }
      }, [
        el('div', { className: 'ds-modal flex flex-col gap-md' }, [
          el('div', { className: 'flex items-start justify-between gap-md border-b border-outline pb-sm' }, [
            el('div', { className: 'flex flex-wrap gap-xs' }, [
              el('span', { className: 'ds-badge', textContent: 'Đã duyệt · BR-02' }),
              article.openAccess ? el('span', { className: 'ds-badge ds-badge--accent', textContent: 'Truy cập mở' }) : null,
              article.isOutdated ? el('span', { className: 'ds-badge ds-badge--neutral', textContent: 'Tài liệu có thể đã cũ' }) : null
            ]),
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-ghost ds-btn-sm',
              'aria-label': 'Đóng hộp thoại chi tiết bài viết',
              textContent: 'Đóng ×',
              onclick: function () { modalBackdrop.remove(); }
            })
          ]),
          el('h2', { id: 'ed-modal-title', className: 'font-headline text-headline-md text-on-surface', textContent: article.title }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Tác giả: ' + (article.authors || 'Chưa có dữ liệu trong hệ thống') }),
          el('div', { className: 'p-md rounded-lg bg-surface border border-outline flex flex-col gap-xs' }, [
            el('h3', { className: 'font-body text-title-md text-on-surface', textContent: 'Tóm tắt khoa học' }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: article.abstract || 'Chưa có dữ liệu trong hệ thống' })
          ]),
          el('dl', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-sm p-md rounded-lg bg-surface border border-outline text-body-md' }, [
            el('div', null, [el('dt', { className: 'text-label-sm text-on-surface-muted', textContent: 'Ấn phẩm' }), el('dd', { className: 'font-medium text-on-surface', textContent: article.source || 'Chưa có dữ liệu trong hệ thống' })]),
            el('div', null, [el('dt', { className: 'text-label-sm text-on-surface-muted', textContent: 'Ngày truy cập' }), el('dd', { className: 'font-mono text-on-surface tabular-nums', textContent: article.accessedAt ? formatDateVN(article.accessedAt) : 'Chưa có dữ liệu trong hệ thống' })]),
            el('div', null, [
              el('dt', { className: 'text-label-sm text-on-surface-muted', textContent: 'DOI (https)' }),
              el('dd', null, sanitizeHref(article.doiUrl) ? el('a', { href: sanitizeHref(article.doiUrl), target: '_blank', rel: 'noopener noreferrer', className: 'font-mono text-primary-strong underline', textContent: article.doi }) : el('span', { textContent: 'Chưa có dữ liệu trong hệ thống' }))
            ]),
            el('div', null, [el('dt', { className: 'text-label-sm text-on-surface-muted', textContent: 'Giấy phép ảnh / nội dung' }), el('dd', { className: 'text-on-surface-muted', textContent: article.license || 'Chưa có dữ liệu trong hệ thống' })])
          ]),
          el('div', { className: 'flex flex-col gap-xs' }, [
            el('div', { className: 'flex items-center justify-between' }, [
              el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'JSON-LD ScholarlyArticle' }),
              el('button', { type: 'button', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Sao chép JSON-LD', onclick: function () { copyText(jsonLd, 'Đã sao chép trích dẫn JSON-LD'); } })
            ]),
            el('pre', { className: 'p-sm rounded-lg bg-surface border border-outline font-mono text-mono-sm overflow-x-auto text-on-surface', textContent: jsonLd })
          ])
        ])
      ]);
      document.body.appendChild(modalBackdrop);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalBackdrop) modalBackdrop.remove();
    });

    function render() {
      root.replaceChildren();

      var filterBar = el('div', { className: 'bento-card flex flex-col lg:flex-row lg:items-center justify-between gap-md' });
      var chips = el('div', { className: 'flex flex-wrap gap-xs', role: 'group', 'aria-label': 'Lọc theo thuộc tính thật của tài liệu' });
      [['all', 'Tất cả'], ['open', 'Truy cập mở'], ['vi', 'Tiếng Việt'], ['en', 'Tiếng Anh'], ['doi', 'Có DOI']].forEach(function (pair) {
        chips.appendChild(el('button', {
          type: 'button',
          className: 'ds-chip ' + (activeCat === pair[0] ? 'is-active' : ''),
          'aria-pressed': activeCat === pair[0],
          textContent: pair[1],
          onclick: function () { activeCat = pair[0]; render(); }
        }));
      });

      var searchIn = el('input', {
        type: 'search',
        value: keyword,
        placeholder: 'Tìm tiêu đề, tác giả, ấn phẩm...',
        className: 'ds-input lg:max-w-[300px]',
        'aria-label': 'Tìm bài viết Tạp chí Mekong',
        oninput: function (e) { keyword = e.target.value; renderListOnly(); }
      });

      filterBar.appendChild(chips);
      filterBar.appendChild(searchIn);
      root.appendChild(filterBar);

      var listWrap = el('div', { className: 'flex flex-col gap-md' });
      root.appendChild(listWrap);

      function renderListOnly() {
        listWrap.replaceChildren();
        var needle = foldText(keyword);
        var items = EDITORIAL_ARTICLES.filter(function (a) {
          var okCat = activeCat === 'all' ||
            (activeCat === 'open' && a.openAccess) ||
            (activeCat === 'vi' && a.language === 'Tiếng Việt') ||
            (activeCat === 'en' && a.language === 'Tiếng Anh') ||
            (activeCat === 'doi' && !!a.doi);
          var okText = !needle || foldText(a.title + ' ' + a.authors + ' ' + a.source).indexOf(needle) !== -1;
          return okCat && okText;
        });

        listWrap.appendChild(el('p', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', role: 'status', textContent: items.length + ' bài đã duyệt (BR-02) · Chuyên mục lọc theo thuộc tính thật' }));

        if (!items.length) {
          listWrap.appendChild(el('div', { className: 'ds-empty', textContent: 'Chưa có bài đã duyệt nào khớp chuyên mục hoặc từ khóa này.' }));
          return;
        }

        var bento = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
        items.forEach(function (item, idx) {
          var featured = idx === 0;
          bento.appendChild(el('article', { className: 'bento-card justify-between ' + (featured ? 'md:col-span-2 border-primary' : '') }, [
            el('div', { className: 'flex flex-col gap-xs' }, [
              el('div', { className: 'flex flex-wrap gap-xs' }, [
                featured ? el('span', { className: 'ds-badge ds-badge--solid', textContent: 'Tiêu điểm' }) : null,
                item.openAccess ? el('span', { className: 'ds-badge ds-badge--accent', textContent: 'Truy cập mở' }) : null,
                item.doi ? el('span', { className: 'ds-badge ds-badge--neutral', textContent: 'DOI' }) : null,
                el('span', { className: 'ds-badge ds-badge--mono tabular-nums', textContent: String(item.year) })
              ]),
              el('h2', { className: 'font-headline text-title-lg text-on-surface' }, [
                el('a', { href: 'article-detail.html?id=' + item.id, textContent: item.title })
              ]),
              el('p', { className: 'font-body text-label-sm text-primary-strong', textContent: item.authors }),
              el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: item.abstract })
            ]),
            el('div', { className: 'flex items-center justify-between gap-sm pt-sm border-t border-outline' }, [
              el('span', { className: 'font-mono text-mono-sm text-on-surface-muted truncate', textContent: item.source }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-secondary ds-btn-sm shrink-0',
                textContent: 'Xem nhanh',
                onclick: function () { openDetailModal(item); }
              })
            ])
          ]));
        });
        listWrap.appendChild(bento);
      }

      renderListOnly();
    }

    render();
  }

  // ===== 12. P69: Danh bạ 13 tỉnh ĐBSCL & Thư mục hệ thống (directory.html) =====
  function initDirectory() {
    var root = document.getElementById('directory-app');
    if (!root) return;

    var tab = 'provinces';
    var qText = '';
    var clusterFilter = 'all';
    var accessFilter = 'all';

    function render() {
      root.replaceChildren();

      // Tabs chuyển đổi giữa Danh bạ 13 tỉnh ĐBSCL và Thư mục Trang thật
      var tabBar = el('div', { className: 'ds-tabs', role: 'tablist', 'aria-label': 'Phân mục danh bạ' }, [
        el('button', {
          type: 'button', role: 'tab', 'aria-selected': tab === 'provinces',
          className: 'ds-tab',
          textContent: '1. Danh bạ 13 Tỉnh & Mạng lưới Trạm ĐBSCL',
          onclick: function () { tab = 'provinces'; render(); }
        }),
        el('button', {
          type: 'button', role: 'tab', 'aria-selected': tab === 'routes',
          className: 'ds-tab',
          textContent: '2. Thư mục Trang thật & Quyền truy cập (KB-ATLAS-07)',
          onclick: function () { tab = 'routes'; render(); }
        })
      ]);
      root.appendChild(tabBar);

      var toolBar = el('div', { className: 'bento-card flex flex-col md:flex-row md:items-center justify-between gap-md' });
      var searchIn = el('input', {
        type: 'search',
        value: qText,
        placeholder: tab === 'provinces' ? 'Tìm tỉnh, trạm vùng, người điều phối...' : 'Tìm trang không dấu (vd: chung nhan, loai, rbac)...',
        className: 'ds-input md:max-w-[360px]',
        oninput: function (e) { qText = e.target.value; renderBody(); }
      });
      toolBar.appendChild(searchIn);

      if (tab === 'provinces') {
        var clusterSel = el('select', {
          className: 'ds-select md:max-w-[260px]',
          'aria-label': 'Lọc cụm sinh thái',
          onchange: function (e) { clusterFilter = e.target.value; renderBody(); }
        }, [el('option', { value: 'all', textContent: 'Tất cả cụm sinh thái ĐBSCL' })]);
        Array.from(new Set(MEKONG_PROVINCES.map(function (p) { return p.cluster; }))).forEach(function (cl) {
          var o = el('option', { value: cl, textContent: cl });
          if (clusterFilter === cl) o.selected = true;
          clusterSel.appendChild(o);
        });
        toolBar.appendChild(clusterSel);
      } else {
        var accSel = el('select', {
          className: 'ds-select md:max-w-[220px]',
          'aria-label': 'Lọc theo quyền truy cập',
          onchange: function (e) { accessFilter = e.target.value; renderBody(); }
        }, [
          el('option', { value: 'all', textContent: 'Mọi mức quyền' }),
          el('option', { value: 'public', textContent: 'Công khai (Guest)' }),
          el('option', { value: 'auth', textContent: 'Cần đăng nhập (Member+)' }),
          el('option', { value: 'role', textContent: 'Cần quyền chuyên môn (Expert+)' })
        ]);
        accSel.value = accessFilter;
        toolBar.appendChild(accSel);
      }
      root.appendChild(toolBar);

      var countEl = el('p', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', 'aria-live': 'polite' });
      var bodyWrap = el('div', { className: 'flex flex-col gap-md' });
      root.appendChild(countEl);
      root.appendChild(bodyWrap);

      function renderBody() {
        bodyWrap.replaceChildren();
        var needle = foldText(qText);

        if (tab === 'provinces') {
          var matched = MEKONG_PROVINCES.filter(function (p) {
            var okCl = clusterFilter === 'all' || p.cluster === clusterFilter;
            var okQ = !needle || foldText(p.name + ' ' + p.cluster + ' ' + p.station + ' ' + p.coordinator + ' ' + p.focus).indexOf(needle) !== -1;
            return okCl && okQ;
          });
          countEl.textContent = matched.length + ' / 13 tỉnh thành ĐBSCL (bao gồm lưu ý đối chiếu 5 đơn vị NQ 202/2025/QH15)';
          if (!matched.length) {
            bodyWrap.appendChild(el('div', { className: 'ds-empty', textContent: 'Không tìm thấy tỉnh hoặc trạm vùng khớp từ khóa.' }));
            return;
          }
          var pGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
          matched.forEach(function (p) {
            pGrid.appendChild(el('article', { className: 'bento-card justify-between' }, [
              el('div', { className: 'flex flex-col gap-xs' }, [
                el('div', { className: 'flex items-center justify-between gap-xs' }, [
                  el('span', { className: 'ds-badge', textContent: p.cluster }),
                  el('span', { className: 'font-mono text-mono-sm text-primary-strong font-bold tabular-nums', textContent: p.speciesCount + ' loài' })
                ]),
                el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: p.name }),
                el('p', { className: 'font-body text-title-md text-primary-strong', textContent: p.station }),
                el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: p.focus }),
                el('p', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Điều phối: ' + p.coordinator + ' · ' + p.coords })
              ]),
              el('div', { className: 'flex flex-wrap gap-xs pt-sm border-t border-outline' }, [
                el('a', { href: 'explore.html?q=' + encodeURIComponent(p.name), className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Tra cứu loài tại tỉnh' }),
                el('a', { href: 'map.html', className: 'ds-btn ds-btn-ghost ds-btn-sm', textContent: 'Mở bản đồ →' })
              ])
            ]));
          });
          bodyWrap.appendChild(pGrid);

          // Danh bạ Chuyên gia & Cộng tác viên đầu mối công khai (từ WIKI_EXPERTS)
          var experts = (Array.isArray(window.WIKI_EXPERTS) && window.WIKI_EXPERTS.length) ? window.WIKI_EXPERTS : [];
          if (experts.length && !needle) {
            bodyWrap.appendChild(el('h2', { className: 'font-headline text-headline-md text-on-surface pt-md', textContent: 'Đội ngũ Chuyên gia & Đầu mối Thẩm định ĐBSCL' }));
            var eGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
            experts.forEach(function (ex) {
              eGrid.appendChild(el('article', { className: 'bento-card' }, [
                el('div', { className: 'flex items-center justify-between gap-xs' }, [
                  el('span', { className: 'ds-badge ds-badge--accent', textContent: ex.province }),
                  el('span', { className: 'font-mono text-mono-sm text-primary-strong tabular-nums', textContent: ex.verifiedCount + ' duyệt 4 mắt' })
                ]),
                el('h3', { className: 'font-headline text-title-lg text-on-surface' }, [el('a', { href:'expert-profile.html?id=' + encodeURIComponent(ex.id), textContent: ex.name + ' ↗' })]),
                el('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: ex.unit + ' · ' + ex.station }),
                el('p', { className: 'font-body text-body-md text-on-surface', textContent: ex.specialty })
              ]));
            });
            bodyWrap.appendChild(eGrid);
          }
        } else {
          var pages = (window.WIKI_MANIFEST && Array.isArray(window.WIKI_MANIFEST.Pages)) ? window.WIKI_MANIFEST.Pages : [];
          var role = getRole();
          var mapped = pages.filter(function (pg) {
            var isGuestOk = window.WIKI_MANIFEST.isPageAllowed('guest', pg.code);
            var isMemberOk = window.WIKI_MANIFEST.isPageAllowed('member', pg.code);
            var accessType = isGuestOk ? 'public' : (isMemberOk ? 'auth' : 'role');
            var okAcc = accessFilter === 'all' || accessFilter === accessType;
            var okQ = !needle || foldText(pg.code + ' ' + pg.title + ' ' + pg.menuGroup + ' ' + pg.description + ' ' + pg.route).indexOf(needle) !== -1;
            return okAcc && okQ;
          });
          countEl.textContent = mapped.length + ' trang trong danh mục';
          if (!mapped.length) {
            bodyWrap.appendChild(el('div', { className: 'ds-empty', textContent: 'Không có trang nào khớp từ khóa tìm kiếm.' }));
            return;
          }
          var rGrid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
          mapped.forEach(function (pg) {
            var isGuestOk = window.WIKI_MANIFEST.isPageAllowed('guest', pg.code);
            var isMemberOk = window.WIKI_MANIFEST.isPageAllowed('member', pg.code);
            var accessLabel = isGuestOk ? 'Công khai' : (isMemberOk ? 'Cần đăng nhập' : 'Cần quyền chuyên môn');
            var allowedNow = pg.isSystemBypass || window.WIKI_MANIFEST.isPageAllowed(role, pg.code);
            var targetHref = pg.route.indexOf('pages/') === 0 ? pg.route.slice(6) : ('../' + pg.route);
            rGrid.appendChild(el('article', { className: 'bento-card justify-between' }, [
              el('div', { className: 'flex flex-col gap-xs' }, [
                el('div', { className: 'flex items-center justify-between gap-xs' }, [
                  el('span', { className: 'ds-badge ds-badge--mono', textContent: pg.code + ' · ' + pg.menuGroup }),
                  el('span', { className: 'ds-badge ' + (isGuestOk ? 'ds-badge--accent' : 'ds-badge--neutral'), textContent: accessLabel })
                ]),
                el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: pg.title }),
                el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: pg.description })
              ]),
              el('div', { className: 'flex items-center justify-between gap-xs pt-sm border-t border-outline' }, [
                el('code', { className: 'font-mono text-mono-sm text-on-surface-muted truncate', textContent: pg.route }),
                el('a', { href: targetHref, className: 'ds-btn ds-btn-sm ' + (allowedNow ? 'ds-btn-secondary' : 'ds-btn-ghost'), textContent: allowedNow ? 'Mở trang' : 'Bị khóa RBAC' })
              ])
            ]));
          });
          bodyWrap.appendChild(rGrid);
        }
      }

      renderBody();
    }

    render();
    window.addEventListener('wiki:role-change', render);
  }

  // ===== 13. Điều phối khởi tạo theo từng trang =====
  document.addEventListener('DOMContentLoaded', function () {
    var main = document.querySelector('main[data-community-page]');
    if (!main) return;
    var page = main.dataset.communityPage;
    if (page === 'achievements') initAchievements();
    else if (page === 'certificates') initCertificates();
    else if (page === 'certificate-verify') initCertificateVerify();
    else if (page === 'gratitude') initGratitude();
    else if (page === 'collections') initCollections();
    else if (page === 'watchlist') initWatchlist();
    else if (page === 'field-notebook') initFieldNotebook();
    else if (page === 'game') initGame();
    else if (page === 'quiz-1000') initQuiz1000();
    else if (page === 'editorial') initEditorial();
    else if (page === 'directory') initDirectory();
  });
})();
