// Bộ quản lý vai trò (Role State) cho Biosphere Wiki ĐBSCL — tương thích RBAC + ABAC 5 bảng.
// 5 vai trò chuẩn: guest -> member -> expert -> admin -> director.
// Chú ý: Trong bản demo tĩnh, việc chuyển role lưu ở localStorage để mô phỏng phân quyền phía client.
(function () {
  var STORAGE_KEY = 'wiki_role_v1';
  var LEGACY_KEY = 'wiki-demo-role';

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

  // Ánh xạ ngược cho các trang hoặc trạng thái cũ từng dùng tên role cũ
  var ALIASES = {
    viewer: 'member',
    contributor: 'member',
    reviewer: 'expert',
    moderator: 'expert',
    superadmin: 'director'
  };

  function normalizeRole(roleId) {
    var key = String(roleId || '').trim().toLowerCase();
    if (key in ALIASES) key = ALIASES[key];
    return (key in LEVELS) ? key : 'guest';
  }

  function readStoredRole() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || 'guest';
      return normalizeRole(raw);
    } catch (_) {
      return current || 'guest';
    }
  }

  var current = readStoredRole();

  function applyRoleMinAttributes() {
    var curLevel = LEVELS[current] || 0;
    document.querySelectorAll('[data-role-min]').forEach(function (el) {
      var minRole = normalizeRole(el.dataset.roleMin);
      var minLevel = LEVELS[minRole] || 0;
      el.hidden = curLevel < minLevel;
    });

    var sel = document.getElementById('role-switcher');
    if (sel && sel.value !== current) {
      sel.value = current;
    }
    var note = document.getElementById('role-note');
    if (note) {
      note.textContent = 'Đang xem với vai trò: ' + (LABELS[current] || current);
    }
  }

  function setRole(roleId, options) {
    var prev = current;
    current = normalizeRole(roleId);
    try {
      localStorage.setItem(STORAGE_KEY, current);
      localStorage.setItem(LEGACY_KEY, current);
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn storage
    }

    applyRoleMinAttributes();

    var detail = { role: current, prev: prev, label: LABELS[current] };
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

  function mountFallbackDock() {
    // Chỉ dựng dock dự phòng nếu trang không nạp rbac-shell.js
    if (window.WIKI_SHELL || document.getElementById('wiki-role-dock')) return;

    var box = document.createElement('div');
    box.id = 'wiki-role-dock';
    box.className = 'wiki-role-dock no-print';
    box.innerHTML =
      '<details>' +
      '<summary><span>⚙ Vai trò: <strong id="role-summary-label">' + (LABELS[current] || current) + '</strong></span></summary>' +
      '<div class="wiki-role-dock-body">' +
      '<label for="role-switcher" style="font-size:12px;opacity:.8">Chọn vai trò kiểm thử RBAC</label>' +
      '<select id="role-switcher" class="wiki-role-select">' +
      ROLES.map(function (r) {
        return '<option value="' + r.id + '"' + (r.id === current ? ' selected' : '') + '>' + r.label + '</option>';
      }).join('') +
      '</select>' +
      '<p id="role-note" style="margin:0;font-size:12px;opacity:.8"></p>' +
      '</div></details>';

    document.body.appendChild(box);
    var sel = document.getElementById('role-switcher');
    if (sel) {
      sel.addEventListener('change', function (e) {
        setRole(e.target.value);
        var sumLabel = document.getElementById('role-summary-label');
        if (sumLabel) sumLabel.textContent = LABELS[current] || current;
      });
    }
    applyRoleMinAttributes();
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyRoleMinAttributes();
    // Đợi một nhịp nhỏ nếu rbac-shell.js chưa mount xong
    setTimeout(mountFallbackDock, 0);
  });

  window.WIKI_ROLES = {
    STORAGE_KEY: STORAGE_KEY,
    ROLES: ROLES,
    LEVELS: LEVELS,
    LABELS: LABELS,
    normalizeRole: normalizeRole,
    getRole: function () {
      current = readStoredRole();
      return current;
    },
    getLabel: function (roleId) {
      var id = normalizeRole(roleId || current);
      return LABELS[id] || id;
    },
    getLevel: function (roleId) {
      var id = normalizeRole(roleId || current);
      return LEVELS[id] || 0;
    },
    setRole: setRole,
    apply: applyRoleMinAttributes
  };
})();
