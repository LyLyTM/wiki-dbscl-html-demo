// Logic tương tác tập trung cho cụm Kiểm duyệt 4 mắt, Quản trị, Ma trận RBAC/ABAC, Hồ sơ & Trang hệ thống
// Phụ thuộc: js/data.js, js/roles.js, js/manifest.js, js/rbac-shell.js
(function () {
  var AUDIT_SESSION_KEY = 'wiki_admin_audit_session_v1';
  var REVIEW_STATE_KEY = 'wiki_review_state_v1';
  var NOTIF_READ_KEY = 'wiki_notif_read_v1';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function notify(title, msg, isError) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isError);
    }
  }

  function currentRole() {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.getCurrentRole === 'function') {
      return window.WIKI_SHELL.getCurrentRole();
    }
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    return 'guest';
  }

  function nowTimeStr() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' +
      p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  function readSessionJson(key, fallback) {
    try {
      var raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeSessionJson(key, val) {
    try {
      sessionStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Bỏ qua khi không có quyền ghi sessionStorage
    }
  }

  function pushAuditEntry(actor, roleLabel, actionCode, targetText, severity) {
    var list = readSessionJson(AUDIT_SESSION_KEY, []);
    var randHex = Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0');
    list.unshift({
      time: nowTimeStr(),
      actor: actor,
      roleLabel: roleLabel,
      action: actionCode,
      target: targetText,
      severity: severity || 'warn',
      hash: 'sha256:7d' + randHex + '…c4f1'
    });
    if (list.length > 30) list = list.slice(0, 30);
    writeSessionJson(AUDIT_SESSION_KEY, list);
  }

  // =========================================================================
  // 1. RBAC-MATRIX.HTML — Ma trận 5 bảng (Pages, Roles, RolePages, UserRoles, PageFunctions)
  // =========================================================================
  function initRbacMatrix() {
    var root = document.getElementById('rbac-matrix-workbench');
    if (!root || !window.WIKI_MANIFEST) return;

    var state = {
      activeTab: 'rolepages', // rolepages | functions | roles35 | userroles
      groupFilter: 'all',
      search: '',
      roleBranchFilter: 'all', // all | USER | SYSTEM
      roleCatalogSearch: '',
      inspectedPersonaId: (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function')
        ? window.WIKI_ROLES.getPersona().id
        : 'director',
      inspectorRole: currentRole() === 'guest' ? 'director' : currentRole(),
      selectedPageCode: 'P28',
      auditFeed: [
        { time: '14:22:08', code: 'GRANT_ROLE', severity: 'primary', text: 'System Admin cấp quyền Data Steward cho ThS. Trần Quốc Bảo (ĐH Cần Thơ).' },
        { time: '13:50:41', code: 'FOUR_EYES_OK', severity: 'primary', text: 'Chuyên gia thực vật + Trưởng phòng xác thực tiêu bản Melaleuca cajuputi.' },
        { time: '11:15:19', code: 'MASK_COORD', severity: 'error', text: 'Security Officer kích hoạt làm mờ tọa độ loài Grus antigone (IUCN VU).' }
      ]
    };

    var roleStatsEl = document.getElementById('rbac-role-stats');
    var tableHost = document.getElementById('rbac-table-host');
    var searchInput = document.getElementById('rbac-search');
    var groupSelect = document.getElementById('rbac-group-filter');
    var resetBtn = document.getElementById('rbac-reset-btn');
    var inspectorSelect = document.getElementById('rbac-inspector-role');
    var inspectorBody = document.getElementById('rbac-inspector-body');
    var manifestJsonEl = document.getElementById('rbac-manifest-json');
    var manifestSummaryEl = document.getElementById('rbac-manifest-summary');
    var copyJsonBtn = document.getElementById('rbac-copy-json');
    var auditFeedEl = document.getElementById('rbac-live-audit');
    var crudDetailEl = document.getElementById('rbac-crud-detail');
    var roleCatalogSearchEl = document.getElementById('rbac-role-catalog-search');
    var grantRoleSelectEl = document.getElementById('grant-role-id');

    // Dựng động bộ lọc 5 Plane & 10 Nhóm kèm số lượng trang thực tế từ WIKI_MANIFEST
    function populateGroupFilterOptions() {
      if (!groupSelect || !Array.isArray(window.WIKI_MANIFEST.MENU_DOMAINS)) return;
      var allPages = window.WIKI_MANIFEST.Pages || [];
      var prevVal = groupSelect.value || 'all';
      var html = '<option value="all">Tất cả 5 Plane &amp; 10 Nhóm (' + allPages.length + ' trang)</option>';
      window.WIKI_MANIFEST.MENU_DOMAINS.forEach(function (dom) {
        var domCount = allPages.filter(function (p) { return p.domain === dom.id; }).length;
        html += '<optgroup label="' + escapeHtml(dom.label + ' (' + domCount + ' trang)') + '">';
        html += '<option value="domain:' + escapeHtml(dom.id) + '">↳ Toàn bộ ' + escapeHtml(dom.label) + ' (' + domCount + ')</option>';
        (dom.groups || []).forEach(function (gName) {
          var gCount = allPages.filter(function (p) { return p.menuGroup === gName; }).length;
          html += '<option value="' + escapeHtml(gName) + '">' + escapeHtml(gName) + ' (' + gCount + ')</option>';
        });
        html += '</optgroup>';
      });
      groupSelect.innerHTML = html;
      if (groupSelect.querySelector('option[value="' + prevVal.replace(/"/g, '\\"') + '"]')) {
        groupSelect.value = prevVal;
      }
    }

    // Dựng động danh sách 41 Role USER & SYSTEM trong Modal Cấp quyền nội bộ
    function populateGrantRoleSelect() {
      if (!grantRoleSelectEl || !window.WIKI_ROLES || !Array.isArray(window.WIKI_ROLES.ROLE_CATALOG)) return;
      var catalog = window.WIKI_ROLES.ROLE_CATALOG;
      var branches = Array.isArray(window.WIKI_ROLES.ACTOR_BRANCHES) ? window.WIKI_ROLES.ACTOR_BRANCHES : [];
      var html = '';
      branches.forEach(function (br) {
        var items = catalog.filter(function (r) { return r.actorType === br.id; });
        html += '<optgroup label="' + escapeHtml(br.label + ' (' + items.length + ')') + '">';
        items.forEach(function (r) {
          var suffix = r.actorType === 'SYSTEM' ? (r.baseTier + ' · BR-06') : r.baseTier;
          html += '<option value="' + escapeHtml(r.id) + '">' + escapeHtml(r.actorBadge + ' ' + r.label + ' (' + suffix + ')') + '</option>';
        });
        html += '</optgroup>';
      });
      if (html) grantRoleSelectEl.innerHTML = html;
    }

    populateGroupFilterOptions();
    populateGrantRoleSelect();

    function logRbacEvent(code, text, isAlert) {
      var d = new Date();
      var p = function (n) { return String(n).padStart(2, '0'); };
      var t = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
      state.auditFeed.unshift({ time: t, code: code, severity: isAlert ? 'error' : 'primary', text: text });
      if (state.auditFeed.length > 8) state.auditFeed.pop();
      renderAuditFeed();
    }

    function renderAuditFeed() {
      if (!auditFeedEl) return;
      auditFeedEl.innerHTML = state.auditFeed.map(function (item) {
        var cls = item.severity === 'error' ? 'text-error' : 'text-primary-strong';
        return '<div class="bg-surface border border-outline rounded p-sm flex flex-col gap-xs">' +
          '<div class="flex justify-between text-on-surface-muted tabular-nums">' +
          '<span>' + escapeHtml(item.time) + '</span>' +
          '<span class="' + cls + '">' + escapeHtml(item.code) + '</span>' +
          '</div>' +
          '<p class="font-body text-label-sm text-on-surface">' + escapeHtml(item.text) + '</p>' +
          '</div>';
      }).join('');
    }

    function renderRoleStats() {
      if (!roleStatsEl) return;
      var stats = window.WIKI_MANIFEST.getStatsByRole();
      var roles = window.WIKI_MANIFEST.Roles;
      roleStatsEl.innerHTML = roles.map(function (r) {
        var st = stats[r.id] || { allowed: 0, total: 114 };
        var isInspect = r.id === state.inspectorRole;
        return '<button type="button" data-inspect-role="' + escapeHtml(r.id) + '" class="text-left p-md rounded-lg border transition-colors ' +
          (isInspect ? 'border-2 border-primary bg-primary/10' : 'border-outline bg-surface-card hover:border-primary') + '">' +
          '<div class="flex items-center justify-between gap-xs">' +
          '<span class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(r.shortName) + '</span>' +
          '<span class="font-mono text-mono-sm text-primary-strong tabular-nums">' + st.allowed + '/' + st.total + '</span>' +
          '</div>' +
          '<div class="font-mono text-mono-sm text-on-surface mt-xs">' + escapeHtml(r.badge) + '</div>' +
          '</button>';
      }).join('');

      roleStatsEl.querySelectorAll('[data-inspect-role]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.inspectorRole = btn.dataset.inspectRole;
          if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function') {
            state.inspectedPersonaId = window.WIKI_ROLES.getPersona(state.inspectorRole).id;
          }
          if (inspectorSelect) inspectorSelect.value = state.inspectorRole;
          renderAllRbac();
        });
      });
    }

    function renderInspectorAndManifest() {
      var rid = state.inspectorRole;
      var m = window.WIKI_MANIFEST.getManifestForRole(rid);
      var prof = m.userProfile;
      var inspectedPersona = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function')
        ? window.WIKI_ROLES.getPersona(state.inspectedPersonaId || rid)
        : null;
      if (inspectedPersona && inspectedPersona.baseTier !== rid) {
        inspectedPersona = window.WIKI_ROLES.getPersona(rid);
      }

      if (inspectorSelect && inspectorSelect.value !== rid) {
        inspectorSelect.value = rid;
      }

      if (inspectorBody) {
        var personaBannerHtml = '';
        if (inspectedPersona) {
          var isSys = inspectedPersona.actorType === 'SYSTEM';
          personaBannerHtml =
            '<div class="rounded-lg border p-sm flex flex-col gap-xs ' + (isSys ? 'border-error/40 system-wash' : 'border-primary/30 tint-wash') + '">' +
            '<div class="flex flex-wrap items-center justify-between gap-xs">' +
            '<span class="font-mono text-mono-sm font-medium ' + (isSys ? 'text-error' : 'text-primary-strong') + '">' + escapeHtml(inspectedPersona.actorBadge + ' ' + inspectedPersona.id) + '</span>' +
            '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(inspectedPersona.groupLabel) + '</span>' +
            '</div>' +
            '<div class="font-body text-title-md text-on-surface">' + escapeHtml(inspectedPersona.label) + '</div>' +
            '<div class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(inspectedPersona.description) + '</div>' +
            (isSys ? '<div class="font-mono text-mono-sm text-error">Scope: ' + escapeHtml(inspectedPersona.serviceScope) + ' · Không tự duyệt BR-06</div>' : '') +
            '</div>';
        }
        inspectorBody.innerHTML =
          personaBannerHtml +
          '<div>' +
          '<h3 class="font-headline text-headline-md text-on-surface">' + escapeHtml(m.role.name) + '</h3>' +
          '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(m.role.description) + '</p>' +
          '</div>' +
          '<div class="bg-surface border border-outline rounded-lg p-md flex flex-col gap-sm">' +
          '<span class="font-mono text-mono-sm text-on-surface-muted">HỒ SƠ & RÀNG BUỘC ABAC (UserRoles)</span>' +
          '<div class="flex justify-between gap-sm font-body text-label-sm"><span class="text-on-surface-muted">Đại diện:</span><span class="text-on-surface font-medium text-right">' + escapeHtml(prof.fullName) + '</span></div>' +
          '<div class="flex justify-between gap-sm font-body text-label-sm"><span class="text-on-surface-muted">Vùng địa lý:</span><span class="text-on-surface font-medium text-right">' + escapeHtml(prof.regionScope) + '</span></div>' +
          '<div class="flex justify-between gap-sm font-body text-label-sm"><span class="text-on-surface-muted">Nhóm loài:</span><span class="text-on-surface font-medium text-right">' + escapeHtml(prof.taxonScope) + '</span></div>' +
          '<div class="flex justify-between gap-sm font-body text-label-sm"><span class="text-on-surface-muted">Tọa độ nhạy cảm:</span><span class="text-error font-medium text-right">' + escapeHtml(prof.coordPolicy) + '</span></div>' +
          '<div class="flex justify-between gap-sm font-body text-label-sm"><span class="text-on-surface-muted">Ủy quyền:</span><span class="font-mono text-mono-sm text-on-surface text-right">' + escapeHtml(prof.delegationExpiry) + '</span></div>' +
          '</div>' +
          '<div class="flex flex-col gap-xs font-body text-label-sm">' +
          '<div class="flex items-center justify-between py-xs border-b border-outline"><span class="text-on-surface-muted">Trang được cấp phép:</span><span class="font-mono text-mono-sm text-primary-strong tabular-nums">' + m.stats.allowedCount + ' / ' + m.stats.totalCount + '</span></div>' +
          '<div class="flex items-center justify-between py-xs border-b border-outline"><span class="text-on-surface-muted">Trang bị chặn (Zero-Load):</span><span class="font-mono text-mono-sm text-error tabular-nums">' + m.stats.deniedCount + ' trang</span></div>' +
          '<div class="flex items-center justify-between py-xs"><span class="text-on-surface-muted">Nút chức năng mở:</span><span class="font-mono text-mono-sm text-on-surface tabular-nums">' + m.allowedFunctions.length + ' / ' + window.WIKI_MANIFEST.PageFunctions.length + '</span></div>' +
          '</div>';
      }

      if (manifestSummaryEl) {
        manifestSummaryEl.textContent = m.role.shortName + ' · ' + m.stats.allowedCount + ' route được tải · ' + m.stats.deniedCount + ' route không trả về client';
      }

      if (manifestJsonEl) {
        var previewPayload = {
          role: m.role.id,
          roleName: m.role.name,
          abacScope: {
            region: prof.regionScope,
            taxon: prof.taxonScope,
            coordPolicy: prof.coordPolicy
          },
          stats: m.stats,
          allowedRoutes: m.allowedPages.filter(function (p) { return !p.isSystemBypass; }).map(function (p) {
            return p.code + ' -> ' + p.route;
          }),
          allowedFunctions: m.allowedFunctions
        };
        manifestJsonEl.textContent = JSON.stringify(previewPayload, null, 2);
      }
    }

    function renderCrudDetail() {
      if (!crudDetailEl) return;
      var page = window.WIKI_MANIFEST.getPage(state.selectedPageCode);
      if (!page) return;
      var canEdit = window.WIKI_MANIFEST.hasFunctionPermission(currentRole(), 'F_TOGGLE_RBAC');
      var roles = window.WIKI_MANIFEST.Roles;
      var actions = [
        { key: 'allowed', label: 'Allowed (Tải trang)' },
        { key: 'view', label: 'View' },
        { key: 'create', label: 'Create' },
        { key: 'edit', label: 'Edit' },
        { key: 'delete', label: 'Delete' },
        { key: 'approve', label: 'Approve (4 mắt)' },
        { key: 'exportData', label: 'Export' }
      ];

      crudDetailEl.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-sm pb-sm border-b border-outline">' +
        '<div><span class="font-mono text-mono-sm text-primary-strong">' + escapeHtml(page.code) + ' · ' + escapeHtml(page.route) + '</span>' +
        '<h3 class="font-body text-title-md text-on-surface">Chi tiết quyền CRUD: ' + escapeHtml(page.title) + '</h3></div>' +
        '<span class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(page.description) + '</span>' +
        '</div>' +
        '<div class="overflow-x-auto mt-sm">' +
        '<table class="w-full text-left border-collapse">' +
        '<thead><tr class="bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted">' +
        '<th class="px-sm py-xs">Hành động</th>' +
        roles.map(function (r) { return '<th class="px-sm py-xs text-center">' + escapeHtml(r.shortName) + '</th>'; }).join('') +
        '</tr></thead>' +
        '<tbody class="divide-y divide-outline font-body text-label-sm">' +
        actions.map(function (act) {
          return '<tr><td class="px-sm py-xs font-medium text-on-surface">' + escapeHtml(act.label) + '</td>' +
            roles.map(function (r) {
              var perm = window.WIKI_MANIFEST.getRolePagePermissions(r.id, page.code);
              var checked = !!perm[act.key];
              var disabled = !canEdit || (page.isSystemBypass && act.key === 'allowed');
              return '<td class="px-sm py-xs text-center">' +
                '<input type="checkbox" class="rounded border-outline text-primary focus:ring-primary cursor-pointer" ' +
                'data-crud-role="' + escapeHtml(r.id) + '" data-crud-page="' + escapeHtml(page.code) + '" data-crud-action="' + escapeHtml(act.key) + '" ' +
                (checked ? 'checked ' : '') + (disabled ? 'disabled ' : '') +
                'aria-label="' + escapeHtml(act.label + ' cho ' + r.shortName + ' trên ' + page.code) + '">' +
                '</td>';
            }).join('') +
            '</tr>';
        }).join('') +
        '</tbody></table></div>';

      crudDetailEl.querySelectorAll('[data-crud-action]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var rid = cb.dataset.crudRole;
          var pCode = cb.dataset.crudPage;
          var actKey = cb.dataset.crudAction;
          window.WIKI_MANIFEST.setRolePageAction(rid, pCode, actKey, cb.checked);
          var rObj = window.WIKI_MANIFEST.getRole(rid);
          logRbacEvent('UPDATE_CRUD', rObj.shortName + ' · ' + pCode + '.' + actKey + ' = ' + cb.checked, !cb.checked);
          pushAuditEntry(window.WIKI_MANIFEST.getUserProfile(currentRole()).fullName, rObj.shortName, 'UPDATE_ROLE_PAGES', pCode + ' (' + actKey + '=' + cb.checked + ')', 'warn');
          renderAllRbac();
        });
      });
    }

    function renderRolePagesTable() {
      var canToggle = window.WIKI_MANIFEST.hasFunctionPermission(currentRole(), 'F_TOGGLE_RBAC');
      var roles = window.WIKI_MANIFEST.Roles;
      var q = foldText(state.search);

      var rows = window.WIKI_MANIFEST.Pages.filter(function (p) {
        if (state.groupFilter !== 'all') {
          if (state.groupFilter.indexOf('domain:') === 0) {
            if (p.domain !== state.groupFilter.slice(7)) return false;
          } else if (p.menuGroup !== state.groupFilter) {
            return false;
          }
        }
        if (q) {
          var hay = foldText(p.code + ' ' + p.title + ' ' + p.route + ' ' + (p.domainLabel || '') + ' ' + p.menuGroup);
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (!rows.length) {
        tableHost.innerHTML = '<div class="p-xl text-center text-on-surface-muted font-body text-body-md">Không tìm thấy trang nào khớp với bộ lọc hiện tại.</div>';
        return;
      }

      var html =
        '<div class="overflow-x-auto">' +
        '<table class="w-full text-left border-collapse">' +
        '<thead><tr class="bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted">' +
        '<th class="px-md py-sm">Mã &amp; Trang</th>' +
        '<th class="px-md py-sm">Nhóm menu</th>' +
        roles.map(function (r) {
          return '<th class="px-sm py-sm text-center whitespace-nowrap">' + escapeHtml(r.shortName) + '</th>';
        }).join('') +
        '<th class="px-sm py-sm text-right">CRUD</th>' +
        '</tr></thead>' +
        '<tbody class="divide-y divide-outline font-body text-body-md">';

      rows.forEach(function (p) {
        var isSelected = p.code === state.selectedPageCode;
        html += '<tr class="' + (isSelected ? 'bg-primary/5' : 'hover:bg-surface/60') + '" data-page-row="' + escapeHtml(p.code) + '">' +
          '<td class="px-md py-sm">' +
          '<div class="flex items-center gap-xs">' +
          '<span class="font-mono text-mono-sm text-primary-strong font-medium">' + escapeHtml(p.code) + '</span>' +
          '<span class="font-medium text-on-surface">' + escapeHtml(p.title) + '</span>' +
          (p.isSystemBypass ? '<span class="px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted">Hệ thống</span>' : '') +
          '</div>' +
          '<div class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(p.route) + '</div>' +
          '</td>' +
          '<td class="px-md py-sm text-on-surface-muted text-label-sm whitespace-nowrap">' +
          '<div class="font-mono text-mono-sm text-primary-strong">' + escapeHtml(p.domainLabel || '1. Người dùng') + '</div>' +
          '<div>' + escapeHtml(p.menuGroup) + '</div>' +
          '</td>';

        roles.forEach(function (r) {
          var perm = window.WIKI_MANIFEST.getRolePagePermissions(r.id, p.code);
          var allowed = !!perm.allowed;
          var locked = !canToggle || p.isSystemBypass;
          html += '<td class="px-sm py-sm text-center">' +
            '<label class="inline-flex items-center justify-center gap-xs cursor-pointer">' +
            '<input type="checkbox" ' +
            'class="w-4 h-4 rounded border-outline text-primary focus:ring-primary cursor-pointer" ' +
            'data-rbac-toggle-role="' + escapeHtml(r.id) + '" ' +
            'data-rbac-toggle-page="' + escapeHtml(p.code) + '" ' +
            (allowed ? 'checked ' : '') +
            (locked ? 'disabled ' : '') +
            'aria-label="Cấp quyền ' + escapeHtml(p.code + ' ' + p.title) + ' cho role ' + escapeHtml(r.shortName) + '">' +
            '</label>' +
            '</td>';
        });

        html += '<td class="px-sm py-sm text-right">' +
          '<button type="button" data-select-crud="' + escapeHtml(p.code) + '" class="px-sm py-xs rounded border border-outline bg-surface-card hover:border-primary font-mono text-mono-sm text-primary-strong whitespace-nowrap">Chi tiết</button>' +
          '</td></tr>';
      });

      html += '</tbody></table></div>';
      tableHost.innerHTML = html;

      tableHost.querySelectorAll('[data-rbac-toggle-page]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var rid = cb.dataset.rbacToggleRole;
          var pCode = cb.dataset.rbacTogglePage;
          var nextVal = cb.checked;
          window.WIKI_MANIFEST.setRolePageAllowed(rid, pCode, nextVal);
          var rObj = window.WIKI_MANIFEST.getRole(rid);
          var pObj = window.WIKI_MANIFEST.getPage(pCode);
          state.selectedPageCode = pCode;
          state.inspectorRole = rid;
          logRbacEvent(nextVal ? 'ALLOW_PAGE' : 'DENY_PAGE', rObj.shortName + ': ' + pCode + ' (' + pObj.route + ') -> Allowed=' + nextVal, !nextVal);
          pushAuditEntry('Viện trưởng', rObj.shortName, 'UPDATE_ROLE_PAGES', pCode + ' -> ' + rObj.shortName + ' (Allowed=' + nextVal + ')', nextVal ? 'info' : 'warn');
          notify('Đã cập nhật RolePages (' + pCode + ')', rObj.shortName + ' → ' + (nextVal ? 'Được phép tải trang' : 'Bị chặn Zero-Load (403)'), !nextVal);
          renderAllRbac();
        });
      });

      tableHost.querySelectorAll('[data-select-crud]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.selectedPageCode = btn.dataset.selectCrud;
          renderAllRbac();
          if (crudDetailEl) crudDetailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    }

    function renderFunctionsTable() {
      var canToggle = window.WIKI_MANIFEST.hasFunctionPermission(currentRole(), 'F_TOGGLE_RBAC');
      var roles = window.WIKI_MANIFEST.Roles;
      var q = foldText(state.search);

      var funcs = window.WIKI_MANIFEST.PageFunctions.filter(function (fn) {
        if (!q) return true;
        return foldText(fn.code + ' ' + fn.title + ' ' + fn.description + ' ' + fn.abacRule).indexOf(q) !== -1;
      });

      var html =
        '<div class="overflow-x-auto">' +
        '<table class="w-full text-left border-collapse">' +
        '<thead><tr class="bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted">' +
        '<th class="px-md py-sm">Mã &amp; Chức năng (PageFunctions)</th>' +
        '<th class="px-md py-sm">Trang &amp; Luật ABAC</th>' +
        roles.map(function (r) {
          return '<th class="px-sm py-sm text-center whitespace-nowrap">' + escapeHtml(r.shortName) + '</th>';
        }).join('') +
        '</tr></thead>' +
        '<tbody class="divide-y divide-outline font-body text-body-md">';

      funcs.forEach(function (fn) {
        html += '<tr class="hover:bg-surface/60">' +
          '<td class="px-md py-sm">' +
          '<div class="font-mono text-mono-sm text-primary-strong font-medium">' + escapeHtml(fn.code) + '</div>' +
          '<div class="font-medium text-on-surface">' + escapeHtml(fn.title) + '</div>' +
          '<div class="text-label-sm text-on-surface-muted">' + escapeHtml(fn.description) + '</div>' +
          '</td>' +
          '<td class="px-md py-sm text-label-sm text-on-surface-muted">' +
          '<span class="font-mono text-mono-sm text-on-surface">' + escapeHtml(fn.pageCode) + '</span><br>' +
          escapeHtml(fn.abacRule) +
          '</td>';

        roles.forEach(function (r) {
          var ok = !!fn.roles[r.id];
          html += '<td class="px-sm py-sm text-center">' +
            '<input type="checkbox" class="w-4 h-4 rounded border-outline text-primary focus:ring-primary cursor-pointer" ' +
            'data-func-role="' + escapeHtml(r.id) + '" data-func-code="' + escapeHtml(fn.code) + '" ' +
            (ok ? 'checked ' : '') + (!canToggle ? 'disabled ' : '') +
            'aria-label="Cấp hàm ' + escapeHtml(fn.code) + ' cho role ' + escapeHtml(r.shortName) + '">' +
            '</td>';
        });
        html += '</tr>';
      });

      html += '</tbody></table></div>';
      tableHost.innerHTML = html;

      tableHost.querySelectorAll('[data-func-code]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var rid = cb.dataset.funcRole;
          var fCode = cb.dataset.funcCode;
          var nextVal = cb.checked;
          window.WIKI_MANIFEST.setFunctionPermission(rid, fCode, nextVal);
          var rObj = window.WIKI_MANIFEST.getRole(rid);
          logRbacEvent('PAGE_FUNC', rObj.shortName + ': ' + fCode + ' = ' + nextVal, !nextVal);
          notify('Đã cập nhật PageFunctions', fCode + ' cho ' + rObj.shortName + ' → ' + (nextVal ? 'Mở' : 'Khóa'), !nextVal);
          renderAllRbac();
        });
      });
    }

    function renderUserRolesTable() {
      var users = window.WIKI_MANIFEST.UserRoles;
      var html =
        '<div class="divide-y divide-outline">' +
        users.map(function (u) {
          var rObj = window.WIKI_MANIFEST.getRole(u.roleId);
          return '<div class="p-lg flex flex-col md:flex-row md:items-center justify-between gap-md">' +
            '<div class="flex flex-col gap-xs">' +
            '<div class="flex flex-wrap items-center gap-xs">' +
            '<span class="font-mono text-mono-sm text-primary-strong">' + escapeHtml(u.userId) + '</span>' +
            '<strong class="font-body text-title-md text-on-surface">' + escapeHtml(u.fullName) + '</strong>' +
            '<span class="px-sm py-0.5 rounded-full bg-primary/10 text-primary-strong font-mono text-mono-sm">' + escapeHtml(rObj.shortName) + '</span>' +
            '</div>' +
            '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(u.title) + ' · ' + escapeHtml(u.station) + ' (' + escapeHtml(u.email) + ')</p>' +
            '<div class="flex flex-wrap gap-sm font-body text-label-sm text-on-surface-muted">' +
            '<span>Vùng: <strong class="text-on-surface">' + escapeHtml(u.regionScope) + '</strong></span>' +
            '<span>· Loài: <strong class="text-on-surface">' + escapeHtml(u.taxonScope) + '</strong></span>' +
            '</div>' +
            '</div>' +
            '<div class="flex flex-col items-start md:items-end gap-xs shrink-0">' +
            '<span class="font-mono text-mono-sm text-on-surface-muted">Hạn: ' + escapeHtml(u.delegationExpiry) + '</span>' +
            '<button type="button" data-switch-demo-role="' + escapeHtml(u.roleId) + '" class="px-md py-xs rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-primary-strong">Xem với vai trò này</button>' +
            '</div>' +
            '</div>';
        }).join('') +
        '</div>';
      tableHost.innerHTML = html;

      tableHost.querySelectorAll('[data-switch-demo-role]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (window.WIKI_ROLES) {
            window.WIKI_ROLES.setRole(btn.dataset.switchDemoRole);
          }
        });
      });
    }

    // Render Tab 4: Kiến trúc 41 Vai trò chuẩn hóa 2 nhánh USER (29) & SYSTEM (12)
    function renderRoles41Catalog() {
      var host = document.getElementById('rbac-35-roles-architecture');
      if (!host || !window.WIKI_ROLES || !Array.isArray(window.WIKI_ROLES.ROLE_CATALOG)) return;

      var catalog = window.WIKI_ROLES.ROLE_CATALOG;
      var groups = Array.isArray(window.WIKI_ROLES.ROLE_GROUPS) ? window.WIKI_ROLES.ROLE_GROUPS : [];
      var statsByTier = window.WIKI_MANIFEST.getStatsByRole();
      var activePersona = typeof window.WIKI_ROLES.getPersona === 'function'
        ? window.WIKI_ROLES.getPersona()
        : catalog[0];

      var personaTextEl = document.getElementById('rbac-active-persona-text');
      var personaScopeEl = document.getElementById('rbac-active-persona-scope');
      if (personaTextEl && activePersona) {
        var tierObj = window.WIKI_MANIFEST.getRole(activePersona.baseTier);
        var tierSt = statsByTier[activePersona.baseTier] || { allowed: 0, total: 114 };
        personaTextEl.textContent = activePersona.actorBadge + ' ' + activePersona.label +
          ' · Bậc nền: ' + tierObj.name + ' (' + tierSt.allowed + '/' + tierSt.total + ' trang)';
      }
      if (personaScopeEl && activePersona) {
        personaScopeEl.textContent = activePersona.groupLabel +
          (activePersona.serviceScope ? ' · ' + activePersona.serviceScope : '');
      }

      // Đồng bộ trạng thái các nút lọc nhánh all / USER / SYSTEM
      host.querySelectorAll('[data-role-branch-filter]').forEach(function (btn) {
        var val = btn.getAttribute('data-role-branch-filter') || 'all';
        var on = val === state.roleBranchFilter;
        btn.setAttribute('aria-pressed', String(on));
        btn.className = on
          ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
          : 'px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
      });

      var q = foldText(state.roleCatalogSearch);
      var filteredRoles = catalog.filter(function (r) {
        if (state.roleBranchFilter !== 'all' && r.actorType !== state.roleBranchFilter) return false;
        if (q) {
          var hay = foldText(
            r.id + ' ' + r.label + ' ' + r.groupLabel + ' ' + r.baseTier + ' ' +
            r.actorType + ' ' + (r.serviceScope || '') + ' ' + r.description
          );
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      var userMatched = filteredRoles.filter(function (r) { return r.actorType === 'USER'; });
      var sysMatched = filteredRoles.filter(function (r) { return r.actorType === 'SYSTEM'; });

      var userSection = document.getElementById('rbac-branch-user-section');
      var sysSection = document.getElementById('rbac-branch-system-section');
      var userGroupsHost = document.getElementById('rbac-branch-user-groups');
      var sysGroupsHost = document.getElementById('rbac-branch-system-groups');
      var userBadgeEl = document.getElementById('rbac-user-count-badge');
      var sysBadgeEl = document.getElementById('rbac-system-count-badge');
      var emptyStateEl = document.getElementById('rbac-role-empty-state');

      function buildBranchGroupsHtml(actorType, roleList) {
        var branchGroups = groups.filter(function (g) { return g.actorType === actorType; });
        var html = '';
        var visibleGroupCount = 0;

        branchGroups.forEach(function (grp) {
          var items = roleList.filter(function (r) { return r.groupId === grp.id; });
          if (!items.length) return;
          visibleGroupCount++;
          var isSys = actorType === 'SYSTEM';

          html +=
            '<section class="flex flex-col gap-md min-w-0" data-role-group-id="' + escapeHtml(grp.id) + '">' +
            '<div class="flex flex-wrap items-start justify-between gap-sm pb-sm border-b border-outline min-w-0">' +
            '<div class="flex flex-col gap-xs min-w-0">' +
            '<div class="flex flex-wrap items-center gap-xs">' +
            '<span class="material-symbols-outlined text-[18px] ' + (isSys ? 'text-error' : 'text-primary-strong') + '" aria-hidden="true">' + escapeHtml(grp.icon || 'verified_user') + '</span>' +
            '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(grp.title) + '</h3>' +
            '<span class="px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm ' + (isSys ? 'text-error' : 'text-primary-strong') + '">' + items.length + ' vai trò</span>' +
            '</div>' +
            '<p class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(grp.description) + '</p>' +
            '</div>' +
            '<span class="px-sm py-0.5 rounded-full bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(grp.badge) + '</span>' +
            '</div>' +
            '<div class="role-catalog-grid">' +
            items.map(function (r) {
              var tierSt = statsByTier[r.baseTier] || { allowed: 0, total: 114 };
              var tierMeta = window.WIKI_MANIFEST.getRole(r.baseTier);
              var isCurrentPersona = activePersona && activePersona.id === r.id;
              var isInspected = state.inspectedPersonaId === r.id;
              var cardBorder = isCurrentPersona
                ? 'border-2 border-primary tint-wash'
                : (isInspected ? 'border-primary bg-surface-card' : 'border-outline bg-surface-card hover:border-primary');

              return '<article data-persona-card="' + escapeHtml(r.id) + '" data-actor-type="' + escapeHtml(r.actorType) + '" class="rounded-lg border p-md flex flex-col justify-between gap-sm transition-colors min-w-0 ' + cardBorder + '">' +
                '<div class="flex flex-col gap-xs min-w-0">' +
                '<div class="flex flex-wrap items-center justify-between gap-xs">' +
                '<span class="px-xs py-0.5 rounded font-mono text-mono-sm font-medium ' + (isSys ? 'bg-error text-on-error' : 'bg-primary/10 text-primary-strong') + '">' + escapeHtml(r.actorBadge) + '</span>' +
                '<code class="font-mono text-mono-sm text-on-surface-muted truncate">' + escapeHtml(r.id) + '</code>' +
                '</div>' +
                '<h4 class="font-body text-title-md text-on-surface">' + escapeHtml(r.label) + '</h4>' +
                '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(r.description) + '</p>' +
                '</div>' +
                '<div class="pt-sm border-t border-outline flex flex-col gap-xs min-w-0">' +
                '<div class="flex flex-wrap items-center justify-between gap-xs font-mono text-mono-sm">' +
                '<span class="text-on-surface-muted">Bậc nền: <strong class="text-on-surface">' + escapeHtml(tierMeta.shortName) + '</strong> (' + escapeHtml(r.baseTier) + ')</span>' +
                '<span class="text-primary-strong tabular-nums">' + tierSt.allowed + '/' + tierSt.total + ' trang</span>' +
                '</div>' +
                (isSys
                  ? '<div class="flex flex-wrap items-center justify-between gap-xs font-mono text-mono-sm">' +
                    '<span class="px-xs py-0.5 rounded bg-surface border border-outline text-on-surface truncate" title="' + escapeHtml(r.serviceScope) + '">' + escapeHtml(r.serviceScope) + '</span>' +
                    '<span class="text-error">Không tự duyệt BR-06</span>' +
                    '</div>'
                  : '<div class="font-mono text-mono-sm text-on-surface-muted truncate">Cụm: ' + escapeHtml(r.groupLabel) + '</div>') +
                '<div class="flex flex-wrap items-center gap-xs pt-xs">' +
                '<button type="button" data-inspect-persona="' + escapeHtml(r.id) + '" class="flex-1 px-sm py-xs rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-on-surface whitespace-nowrap">Xem Manifest</button>' +
                '<button type="button" data-activate-persona="' + escapeHtml(r.id) + '" class="flex-1 px-sm py-xs rounded font-body text-label-sm transition-colors whitespace-nowrap ' +
                (isCurrentPersona ? 'bg-primary-strong text-on-primary-strong' : 'bg-primary text-on-primary hover:bg-primary-strong') + '">' +
                (isCurrentPersona ? 'Đang đóng vai' : 'Đóng vai thử') +
                '</button>' +
                '</div>' +
                '</div>' +
                '</article>';
            }).join('') +
            '</div>' +
            '</section>';
        });

        return { html: html, groupCount: visibleGroupCount };
      }

      var userRender = buildBranchGroupsHtml('USER', userMatched);
      var sysRender = buildBranchGroupsHtml('SYSTEM', sysMatched);

      if (userGroupsHost) userGroupsHost.innerHTML = userRender.html;
      if (sysGroupsHost) sysGroupsHost.innerHTML = sysRender.html;
      if (userBadgeEl) userBadgeEl.textContent = userMatched.length + ' vai trò · ' + userRender.groupCount + ' phân nhóm';
      if (sysBadgeEl) sysBadgeEl.textContent = sysMatched.length + ' vai trò · ' + sysRender.groupCount + ' phân nhóm';

      if (userSection) userSection.hidden = (state.roleBranchFilter === 'SYSTEM') || userMatched.length === 0;
      if (sysSection) sysSection.hidden = (state.roleBranchFilter === 'USER') || sysMatched.length === 0;
      if (emptyStateEl) emptyStateEl.hidden = filteredRoles.length > 0;

      host.querySelectorAll('[data-inspect-persona]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-inspect-persona');
          var pObj = window.WIKI_ROLES.getPersona(pid);
          state.inspectedPersonaId = pObj.id;
          state.inspectorRole = pObj.baseTier;
          if (inspectorSelect) inspectorSelect.value = pObj.baseTier;
          notify('Đang xem Manifest của ' + pObj.actorBadge + ' ' + pObj.label, 'Bậc quyền nền: ' + pObj.baseTier + ' · Kiểm tra cột Inspector bên phải.');
          renderAllRbac();
        });
      });

      host.querySelectorAll('[data-activate-persona]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-activate-persona');
          var pObj = window.WIKI_ROLES.getPersona(pid);
          state.inspectedPersonaId = pObj.id;
          state.inspectorRole = pObj.baseTier;
          logRbacEvent('SET_PERSONA', 'Chuyển đóng vai sang ' + pObj.actorBadge + ' ' + pObj.label + ' (baseTier=' + pObj.baseTier + ').', pObj.actorType === 'SYSTEM');
          window.WIKI_ROLES.setPersona(pObj.id);
        });
      });
    }

    function renderActiveView() {
      var roles35Host = document.getElementById('rbac-35-roles-architecture');
      var crudWrap = document.getElementById('rbac-crud-wrap');
      var filterBar = document.getElementById('rbac-filter-bar');

      if (state.activeTab === 'roles35') {
        if (tableHost) tableHost.hidden = true;
        if (crudWrap) crudWrap.hidden = true;
        if (filterBar) filterBar.hidden = true;
        if (roles35Host) roles35Host.hidden = false;
        renderRoles41Catalog();
      } else {
        if (roles35Host) roles35Host.hidden = true;
        if (tableHost) tableHost.hidden = false;
        if (filterBar) filterBar.hidden = state.activeTab === 'userroles';
        if (crudWrap) crudWrap.hidden = state.activeTab !== 'rolepages';
        if (state.activeTab === 'rolepages') {
          renderRolePagesTable();
          renderCrudDetail();
        } else if (state.activeTab === 'functions') {
          renderFunctionsTable();
        } else if (state.activeTab === 'userroles') {
          renderUserRolesTable();
        }
      }
    }

    function renderAllRbac() {
      renderRoleStats();
      renderActiveView();
      renderInspectorAndManifest();
      renderAuditFeed();
    }

    document.querySelectorAll('[data-rbac-tab]').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        state.activeTab = tabBtn.dataset.rbacTab;
        document.querySelectorAll('[data-rbac-tab]').forEach(function (b) {
          var on = b === tabBtn;
          b.setAttribute('aria-selected', String(on));
          b.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        renderActiveView();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value;
        renderActiveView();
      });
    }

    if (groupSelect) {
      groupSelect.addEventListener('change', function () {
        state.groupFilter = groupSelect.value;
        renderActiveView();
      });
    }

    if (inspectorSelect) {
      inspectorSelect.addEventListener('change', function () {
        state.inspectorRole = inspectorSelect.value;
        if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function') {
          state.inspectedPersonaId = window.WIKI_ROLES.getPersona(state.inspectorRole).id;
        }
        renderAllRbac();
      });
    }

    document.querySelectorAll('[data-role-branch-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.roleBranchFilter = btn.getAttribute('data-role-branch-filter') || 'all';
        renderRoles41Catalog();
      });
    });

    if (roleCatalogSearchEl) {
      roleCatalogSearchEl.addEventListener('input', function () {
        state.roleCatalogSearch = roleCatalogSearchEl.value;
        renderRoles41Catalog();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        window.WIKI_MANIFEST.resetOverrides();
        logRbacEvent('RESET_RBAC', 'Khôi phục toàn bộ bảng RolePages & PageFunctions về cấu hình mặc định.', false);
        pushAuditEntry('Viện trưởng', 'Viện trưởng', 'RESET_RBAC_DEFAULTS', 'Toàn bộ ma trận RolePages & PageFunctions', 'warn');
        notify('Đã khôi phục mặc định', 'Toàn bộ quyền RolePages và PageFunctions đã trở về cấu hình gốc.');
        renderAllRbac();
      });
    }

    if (copyJsonBtn && manifestJsonEl) {
      copyJsonBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(manifestJsonEl.textContent || '');
        }
        notify('Đã sao chép Manifest JSON', 'Navigation Manifest cho role ' + state.inspectorRole + ' đã nằm trong clipboard.');
      });
    }

    // Modal cấp role nội bộ có thời hạn
    var grantModal = document.getElementById('rbac-grant-modal');
    var grantOpenBtn = document.getElementById('rbac-open-grant-btn');
    var grantCloseBtn = document.getElementById('rbac-close-grant-btn');
    var grantForm = document.getElementById('rbac-grant-form');
    if (grantOpenBtn && grantModal) {
      grantOpenBtn.addEventListener('click', function () { grantModal.hidden = false; });
    }
    if (grantCloseBtn && grantModal) {
      grantCloseBtn.addEventListener('click', function () { grantModal.hidden = true; });
    }
    if (grantForm && grantModal) {
      grantForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var targetName = (document.getElementById('grant-user-name') || {}).value || 'Cán bộ mới';
        var targetRole = (document.getElementById('grant-role-id') || {}).value || 'expert';
        var targetRegion = (document.getElementById('grant-region') || {}).value || 'Toàn ĐBSCL';
        var targetDays = (document.getElementById('grant-days') || {}).value || '30';
        logRbacEvent('GRANT_ROLE', 'Cấp quyền ' + targetRole + ' cho ' + targetName + ' (' + targetRegion + ' · ' + targetDays + ' ngày).', false);
        pushAuditEntry('Viện trưởng', 'Viện trưởng', 'GRANT_ROLE', targetName + ' → ' + targetRole + ' (' + targetDays + ' ngày)', 'info');
        notify('Đã ghi nhận cấp vai trò có thời hạn', targetName + ' · ' + targetRole + ' (' + targetRegion + ')');
        grantModal.hidden = true;
      });
    }

    window.addEventListener('wiki:manifest-change', function () {
      renderAllRbac();
    });
    window.addEventListener('wiki:role-change', function () {
      renderAllRbac();
    });

    renderAllRbac();
  }

  // =========================================================================
  // 2. ATLAS.HTML — Dynamic Atlas đọc trực tiếp WIKI_MANIFEST theo role hiện tại
  // =========================================================================
  function initDynamicAtlas() {
    var root = document.getElementById('dynamic-atlas-root');
    if (!root || !window.WIKI_MANIFEST) return;

    var groupsHost = document.getElementById('atlas-groups-host');
    var kpiAllowed = document.getElementById('atlas-kpi-allowed');
    var kpiGroups = document.getElementById('atlas-kpi-groups');
    var kpiRegion = document.getElementById('atlas-kpi-region');
    var kpiCoord = document.getElementById('atlas-kpi-coord');
    var roleBadge = document.getElementById('atlas-role-badge');
    var groupTabsEl = document.getElementById('atlas-group-tabs');
    var searchInput = document.getElementById('atlas-search-input');

    var activeDomain = 'all';
    var activeGroup = 'all';
    var activeStage = 'all';
    var searchQuery = '';

    function syncMultiPlaneUI(manifest, domains) {
      var planeCounts = {};
      domains.forEach(function (d) { planeCounts[d.id] = 0; });
      manifest.allowedPages.forEach(function (p) {
        var pid = p.plane || p.domain;
        if (pid && planeCounts[pid] !== undefined) planeCounts[pid]++;
      });
      document.querySelectorAll('[data-mp-plane]').forEach(function (el) {
        var pid = el.getAttribute('data-mp-plane');
        var isAct = activeDomain === pid;
        el.classList.toggle('is-active', isAct);
        el.setAttribute('aria-pressed', String(isAct));
        var cntEl = el.querySelector('[data-mp-plane-count]');
        if (cntEl && planeCounts[pid] !== undefined) {
          cntEl.textContent = planeCounts[pid] + ' trang được phép';
        }
      });
      document.querySelectorAll('[data-mp-stage]').forEach(function (btn) {
        var st = btn.getAttribute('data-mp-stage');
        var isAct = activeStage === st;
        btn.classList.toggle('is-active', isAct);
        btn.setAttribute('aria-pressed', String(isAct));
      });
    }

    function renderAtlas() {
      var role = currentRole();
      var manifest = window.WIKI_MANIFEST.getManifestForRole(role);
      var prof = manifest.userProfile;
      var activePersona = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function')
        ? window.WIKI_ROLES.getPersona()
        : null;

      if (roleBadge) {
        var personaPrefix = activePersona ? (activePersona.actorBadge + ' ' + activePersona.label + ' · ') : '';
        roleBadge.textContent = personaPrefix + manifest.role.shortName + ' (' + manifest.stats.allowedCount + '/' + manifest.stats.totalCount + ' trang)';
      }
      if (kpiAllowed) kpiAllowed.textContent = manifest.stats.allowedCount + '/' + manifest.stats.totalCount;

      var domains = Array.isArray(window.WIKI_MANIFEST.MENU_DOMAINS) && window.WIKI_MANIFEST.MENU_DOMAINS.length
        ? window.WIKI_MANIFEST.MENU_DOMAINS
        : [{ id: 'external', label: '1. Người dùng (External)', groups: window.WIKI_MANIFEST.MENU_GROUPS }];

      syncMultiPlaneUI(manifest, domains);

      var allGroupsOrder = window.WIKI_MANIFEST.MENU_GROUPS;
      var visibleGroups = allGroupsOrder.filter(function (gName) {
        var list = manifest.groupedNav[gName] || [];
        if (!list.length) return false;
        if (activeDomain !== 'all') {
          var dom = window.WIKI_MANIFEST.getDomainForGroup ? window.WIKI_MANIFEST.getDomainForGroup(gName) : null;
          if (dom && dom.id !== activeDomain) return false;
        }
        return true;
      });

      var totalNonEmptyGroups = allGroupsOrder.filter(function (gName) {
        return (manifest.groupedNav[gName] || []).length > 0;
      }).length;

      if (kpiGroups) kpiGroups.textContent = totalNonEmptyGroups + ' nhóm / ' + domains.length + ' Plane';
      if (kpiRegion) kpiRegion.textContent = prof.regionScope;
      if (kpiCoord) kpiCoord.textContent = prof.coordPolicy;

      if (groupTabsEl) {
        var domainTabs = [{ id: 'all', label: 'Tất cả ' + domains.length + ' Plane (' + manifest.stats.allowedCount + ')' }];
        domains.forEach(function (dom) {
          var domTotal = (dom.groups || []).reduce(function (sum, g) {
            return sum + ((manifest.groupedNav[g] || []).length);
          }, 0);
          if (domTotal > 0) {
            domainTabs.push({ id: dom.id, label: (dom.shortLabel || dom.label) + ' (' + domTotal + ')' });
          }
        });

        var tabs = [{ id: 'all', label: 'Tất cả nhóm (' + visibleGroups.reduce(function (s, g) { return s + (manifest.groupedNav[g] || []).length; }, 0) + ')' }];
        visibleGroups.forEach(function (g) {
          tabs.push({ id: g, label: g + ' (' + manifest.groupedNav[g].length + ')' });
        });

        groupTabsEl.innerHTML =
          '<div class="w-full flex flex-wrap items-center gap-xs pb-xs border-b border-outline" role="group" aria-label="Lọc theo 5 Plane kiến trúc">' +
          domainTabs.map(function (dt) {
            var onDom = activeDomain === dt.id;
            return '<button type="button" data-atlas-domain="' + escapeHtml(dt.id) + '" class="px-md py-xs rounded-full font-body text-label-sm transition-colors ' +
              (onDom ? 'bg-primary-strong text-on-primary-strong' : 'bg-surface border border-outline text-on-surface hover:border-primary') + '">' +
              escapeHtml(dt.label) + '</button>';
          }).join('') +
          '</div>' +
          '<div class="w-full flex flex-wrap items-center gap-xs pt-xs" role="group" aria-label="Lọc theo nhóm chức năng">' +
          tabs.map(function (t) {
            var on = activeGroup === t.id;
            return '<button type="button" data-atlas-group="' + escapeHtml(t.id) + '" class="px-md py-xs rounded-full font-body text-label-sm transition-colors ' +
              (on ? 'bg-primary text-on-primary' : 'bg-surface-card border border-outline text-on-surface-muted hover:border-primary') + '">' +
              escapeHtml(t.label) + '</button>';
          }).join('') +
          '</div>';

        groupTabsEl.querySelectorAll('[data-atlas-domain]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeDomain = btn.dataset.atlasDomain;
            if (activeGroup !== 'all' && activeDomain !== 'all') {
              var gDom = window.WIKI_MANIFEST.getDomainForGroup ? window.WIKI_MANIFEST.getDomainForGroup(activeGroup) : null;
              if (!gDom || gDom.id !== activeDomain) activeGroup = 'all';
            }
            renderAtlas();
          });
        });

        groupTabsEl.querySelectorAll('[data-atlas-group]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeGroup = btn.dataset.atlasGroup;
            renderAtlas();
          });
        });
      }

      if (!groupsHost) return;
      var q = foldText(searchQuery);
      var prefix = (window.WIKI_SHELL && window.WIKI_SHELL.prefix) ? window.WIKI_SHELL.prefix : '../';
      var html = '';

      visibleGroups.forEach(function (gName) {
        if (activeGroup !== 'all' && activeGroup !== gName) return;
        var domObj = window.WIKI_MANIFEST.getDomainForGroup ? window.WIKI_MANIFEST.getDomainForGroup(gName) : null;
        var domLabel = domObj ? domObj.label : '1. Người dùng (External)';
        var pages = (manifest.groupedNav[gName] || []).filter(function (p) {
          if (activeStage !== 'all' && String(p.stage || 1) !== activeStage) return false;
          if (!q) return true;
          return foldText(p.code + ' ' + p.title + ' ' + domLabel + ' ' + gName + ' ' + p.description + ' ' + p.route).indexOf(q) !== -1;
        });
        if (!pages.length) return;

        html +=
          '<section class="flex flex-col gap-md">' +
          '<div class="flex flex-wrap items-center justify-between gap-sm border-b border-outline pb-sm">' +
          '<div class="flex flex-wrap items-center gap-sm">' +
          '<span class="px-sm py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-primary-strong">' + escapeHtml(domLabel) + '</span>' +
          '<h2 class="font-headline text-headline-md text-on-surface">' + escapeHtml(gName) + '</h2>' +
          '</div>' +
          '<span class="font-mono text-mono-sm text-primary-strong bg-primary/10 px-sm py-xs rounded">' + pages.length + ' trang được phép</span>' +
          '</div>' +
          '<div class="wiki-grid-auto">' +
          pages.map(function (p) {
            var targetHref = prefix + p.route;
            var perms = p.permissions || {};
            var permChips = [];
            if (perms.view) permChips.push('Xem');
            if (perms.create) permChips.push('Tạo');
            if (perms.edit) permChips.push('Sửa');
            if (perms.approve) permChips.push('Duyệt 4 mắt');
            if (perms.exportData) permChips.push('Xuất dữ liệu');

            return '<a href="' + escapeHtml(targetHref) + '" class="bg-surface-card border border-outline rounded-lg p-lg flex flex-col justify-between gap-md soft-card hover:border-primary transition-colors">' +
              '<div class="flex flex-col gap-xs">' +
              '<div class="flex items-center justify-between gap-sm">' +
              '<span class="inline-flex items-center gap-xs font-mono text-mono-sm text-primary-strong">' +
              '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">' + escapeHtml(p.icon || 'article') + '</span>' +
              escapeHtml(p.code) +
              '</span>' +
              '<span class="px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted">Nấc ' + escapeHtml(String(p.stage || 1)) + '</span>' +
              '</div>' +
              '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(p.title) + '</h3>' +
              '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(p.description) + '</p>' +
              '</div>' +
              '<div class="pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-xs">' +
              '<div class="flex flex-wrap gap-xs">' +
              permChips.map(function (c) {
                return '<span class="px-xs py-0.5 rounded bg-surface border border-outline font-body text-label-sm text-on-surface-muted">' + escapeHtml(c) + '</span>';
              }).join('') +
              '</div>' +
              '<span class="font-mono text-mono-sm text-primary-strong">Mở →</span>' +
              '</div>' +
              '</a>';
          }).join('') +
          '</div></section>';
      });

      if (!html) {
        html = '<div class="bg-surface-card border border-outline rounded-lg p-xl text-center text-on-surface-muted">Không có trang được cấp phép nào khớp bộ lọc hiện tại.</div>';
      }
      groupsHost.innerHTML = html;
    }

    // Gắn tương tác cho Sơ đồ SVG 5 Plane & Lộ trình 3 Nấc
    document.querySelectorAll('[data-mp-plane]').forEach(function (node) {
      var pickPlane = function () {
        var pid = node.getAttribute('data-mp-plane');
        activeDomain = activeDomain === pid ? 'all' : pid;
        activeGroup = 'all';
        renderAtlas();
      };
      node.addEventListener('click', pickPlane);
      node.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickPlane(); }
      });
    });

    document.querySelectorAll('[data-mp-stage]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var st = btn.getAttribute('data-mp-stage');
        activeStage = activeStage === st ? 'all' : st;
        renderAtlas();
      });
    });

    var mermaidBox = document.getElementById('mp-mermaid-box');
    var mermaidPre = document.getElementById('mp-mermaid-code');
    var mermaidToggle = document.getElementById('mp-toggle-mermaid');
    var mermaidCopy = document.getElementById('mp-copy-mermaid');
    if (mermaidPre && window.WIKI_MANIFEST.MULTI_PLANE_META) {
      mermaidPre.textContent = window.WIKI_MANIFEST.MULTI_PLANE_META.mermaid;
    }
    if (mermaidToggle && mermaidBox) {
      mermaidToggle.addEventListener('click', function () {
        mermaidBox.hidden = !mermaidBox.hidden;
        mermaidToggle.textContent = mermaidBox.hidden ? 'Xem mã Mermaid' : 'Ẩn mã Mermaid';
      });
    }
    if (mermaidCopy && window.WIKI_MANIFEST.MULTI_PLANE_META) {
      mermaidCopy.addEventListener('click', function () {
        var code = window.WIKI_MANIFEST.MULTI_PLANE_META.mermaid;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(function () {});
        }
        mermaidCopy.textContent = 'Đã sao chép';
        setTimeout(function () { mermaidCopy.textContent = 'Sao chép Mermaid'; }, 1800);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        renderAtlas();
      });
    }

    window.addEventListener('wiki:role-change', renderAtlas);
    window.addEventListener('wiki:manifest-change', renderAtlas);
    renderAtlas();
  }

  // =========================================================================
  // 3. 403.HTML — Đọc ?page=...&role=... hiển thị rõ lý do Zero-Load
  // =========================================================================
  function init403Page() {
    var root = document.getElementById('error-403');
    if (!root || !window.WIKI_MANIFEST) return;

    var params = new URLSearchParams(window.location.search || '');
    var pageParam = params.get('page') || '';
    var roleParam = params.get('role') || '';

    var pageEl = document.getElementById('forbidden-page-info');
    var roleEl = document.getElementById('forbidden-role-info');
    var reasonEl = document.getElementById('forbidden-reason');
    var retryBtn = document.getElementById('forbidden-retry-link');

    function update403View() {
      var activeRole = roleParam || currentRole();
      var roleObj = window.WIKI_MANIFEST.getRole(activeRole);
      var pageObj = pageParam ? window.WIKI_MANIFEST.getPage(pageParam) : null;

      if (roleEl) {
        roleEl.textContent = roleObj.name + ' (' + roleObj.badge + ')';
      }

      if (pageEl) {
        if (pageObj) {
          var isHiddenInternal = !!(pageObj.adminOnly && !window.WIKI_MANIFEST.isPageAllowed(currentRole(), pageObj.code));
          pageEl.textContent = isHiddenInternal
            ? 'Khu vực quản trị nội bộ (Hạn chế tuyệt đối)'
            : (pageObj.code + ' · ' + pageObj.title + ' (' + pageObj.route + ')');
        } else if (pageParam) {
          pageEl.textContent = 'Trang yêu cầu: ' + pageParam;
        } else {
          pageEl.textContent = 'Trang phân quyền hạn chế (Không tải về client)';
        }
      }

      if (reasonEl && pageObj) {
        var isNowAllowed = window.WIKI_MANIFEST.isPageAllowed(currentRole(), pageObj.code);
        if (isNowAllowed) {
          reasonEl.textContent = 'Vai trò hiện tại của bạn (' + window.WIKI_MANIFEST.getRole(currentRole()).shortName + ') đã được mở quyền truy cập trang ' + pageObj.code + '. Bạn có thể mở lại ngay.';
          if (retryBtn) {
            var prefix = (window.WIKI_SHELL && window.WIKI_SHELL.prefix) ? window.WIKI_SHELL.prefix : '../';
            retryBtn.href = prefix + pageObj.route;
            retryBtn.hidden = false;
          }
        } else if (pageObj.adminOnly) {
          reasonEl.textContent = 'Nội dung này không thuộc phạm vi hiển thị của vai trò hiện tại. Chính sách Zero-Load đã ngăn tải dữ liệu về trình duyệt.';
          if (retryBtn) retryBtn.hidden = true;
        } else {
          reasonEl.textContent = 'Trang "' + pageObj.title + '" có Allowed = false đối với vai trò ' + roleObj.shortName + '. Dữ liệu trang không được tải xuống trình duyệt theo chính sách Zero-Load Authorization.';
          if (retryBtn) retryBtn.hidden = true;
        }
      }
    }

    window.addEventListener('wiki:role-change', function () {
      roleParam = currentRole();
      update403View();
    });
    window.addEventListener('wiki:manifest-change', update403View);
    update403View();
  }

  // =========================================================================
  // 4. 404.HTML — Hiển thị đường dẫn gãy nếu có ?path=
  // =========================================================================
  function init404Page() {
    var root = document.getElementById('error-404');
    if (!root) return;
    var params = new URLSearchParams(window.location.search || '');
    var missing = params.get('path');
    var target = document.getElementById('notfound-path-pill');
    if (target && missing) {
      target.textContent = 'Đường dẫn không tồn tại: ' + missing;
      target.hidden = false;
    }
  }

  // =========================================================================
  // 5. REVIEW.HTML — Hàng đợi 4 mắt + lọc trạng thái + quyết định phiên
  // =========================================================================
  function initReviewWorkbench() {
    var root = document.getElementById('review-workbench');
    if (!root) return;

    var IMG_BASE = '../assets/stitch/p11_ki_m_duy_t_4_m_t_qu_n_tr_si_u_d_li_u_kiem_duyet_biosphere_wiki_bscl/';
    var SUBS = {
      sub1: {
        id: 'sub1',
        code: 'SUB-2026-0912 · Chờ chuyên gia thứ 2',
        shortCode: 'SUB-2026-0912',
        title: 'Rầy nâu (Nilaparvata lugens)',
        badge: 'AI khớp 96,4%',
        statusTag: '1/2 mắt',
        category: 'pending',
        sensitive: false,
        coi: false,
        img: IMG_BASE + 'image_2.png',
        fmeta: '10.4218°N, 105.1245°E · An Giang · ThS. Phạm Quốc Bảo',
        rmeta: 'TaxonID: DBSCL-TX-00142 · Bảo tàng ĐBSCL',
        eye1: 'Đã duyệt định loại · 14/03/2026 (TS. Nguyễn Văn An)',
        mask: false,
        decision: null,
        note: ''
      },
      sub2: {
        id: 'sub2',
        code: 'SUB-2026-0910 · Loài nguy cấp IUCN VU',
        shortCode: 'SUB-2026-0910',
        title: 'Sếu đầu đỏ (Grus antigone sharpii)',
        badge: 'Bắt buộc ẩn tọa độ 5 km',
        statusTag: 'IUCN VU',
        category: 'sensitive',
        sensitive: true,
        coi: false,
        img: IMG_BASE + 'image_3.png',
        fmeta: '10.7142°N, 105.5619°E · VQG Tràm Chim · TS. Nguyễn Văn An',
        rmeta: 'TaxonID: DBSCL-TX-00018 · Bảo tàng ĐBSCL',
        eye1: 'Đã duyệt định loại · 13/03/2026 (PGS. Trần Hữu Đức)',
        mask: true,
        decision: null,
        note: ''
      },
      sub3: {
        id: 'sub3',
        code: 'SUB-2026-0908 · Cần bổ sung ảnh mặt lá',
        shortCode: 'SUB-2026-0908',
        title: 'Đạo ôn hại lúa (Magnaporthe oryzae)',
        badge: 'AI khớp 94,8%',
        statusTag: 'Cần bổ sung',
        category: 'need_info',
        sensitive: false,
        coi: false,
        img: IMG_BASE + 'image_4.png',
        fmeta: '10.1204°N, 105.5812°E · Viện Lúa ĐBSCL · KS. Lê Minh Trí',
        rmeta: 'TaxonID: DBSCL-TX-00412 · Bảo tàng ĐBSCL',
        eye1: 'Chưa có chuyên gia 1 duyệt',
        mask: false,
        decision: null,
        note: 'Đề nghị chụp thêm mặt dưới vết bệnh ở cổ bông.'
      },
      sub4: {
        id: 'sub4',
        code: 'SUB-2026-0904 · Loài cực kỳ nguy cấp IUCN CR · COI',
        shortCode: 'SUB-2026-0904',
        title: 'Cá tra dầu (Pangasianodon gigas)',
        badge: 'Bắt buộc ẩn tọa độ 5 km',
        statusTag: 'COI · IUCN CR',
        category: 'coi',
        sensitive: true,
        coi: true,
        img: IMG_BASE + 'inline_1.png',
        fmeta: '10.2519°N, 105.9204°E · Sông Tiền, Vĩnh Long · TS. Lê Thị Minh',
        rmeta: 'TaxonID: DBSCL-TX-00215 · Bảo tàng ĐBSCL',
        eye1: 'Đã duyệt định loại · 11/03/2026 (Cần chuyên gia độc lập COI)',
        mask: true,
        decision: null,
        note: ''
      }
    };

    var savedDecisions = readSessionJson(REVIEW_STATE_KEY, {});
    Object.keys(savedDecisions).forEach(function (k) {
      if (SUBS[k]) {
        SUBS[k].decision = savedDecisions[k].decision;
        SUBS[k].note = savedDecisions[k].note || SUBS[k].note;
        if (savedDecisions[k].category) SUBS[k].category = savedDecisions[k].category;
        if (savedDecisions[k].statusTag) SUBS[k].statusTag = savedDecisions[k].statusTag;
      }
    });

    var activeId = 'sub1';
    var activeFilter = 'all';

    var noteInput = document.getElementById('rev-decision-note');
    var statusBanner = document.getElementById('rev-decision-banner');
    var eye2El = document.getElementById('rev-eye2');
    var kpiPendingEl = document.getElementById('rev-kpi-pending');
    var kpiApprovedEl = document.getElementById('rev-kpi-approved');
    var queueCountEl = document.getElementById('rev-queue-count');

    function updateKpis() {
      var list = Object.values(SUBS);
      var approvedInSession = list.filter(function (s) { return s.decision === 'approved'; }).length;
      var pendingCount = Math.max(0, 18 - approvedInSession);
      if (kpiPendingEl) kpiPendingEl.textContent = String(pendingCount);
      if (kpiApprovedEl) kpiApprovedEl.textContent = String(64 + approvedInSession);
    }

    function applyQueueFilter() {
      var visibleCount = 0;
      document.querySelectorAll('.queue-item').forEach(function (btn) {
        var id = btn.dataset.sub;
        var item = SUBS[id];
        if (!item) return;

        var show = true;
        if (activeFilter === 'pending') show = (item.category === 'pending' && !item.decision);
        else if (activeFilter === 'need_info') show = (item.category === 'need_info' || item.decision === 'need_info');
        else if (activeFilter === 'sensitive') show = item.sensitive;
        else if (activeFilter === 'coi') show = item.coi;

        btn.hidden = !show;
        if (show) visibleCount++;

        var badgeEl = btn.querySelector('.queue-status-badge');
        if (badgeEl) {
          badgeEl.textContent = item.statusTag;
        }

        var isSel = id === activeId;
        btn.className = isSel
          ? 'queue-item p-md rounded-lg border-2 border-primary bg-primary/10 text-left flex items-center gap-sm transition-colors'
          : 'queue-item p-md rounded-lg border border-outline bg-surface hover:border-primary text-left flex items-center gap-sm transition-colors';
      });
      if (queueCountEl) {
        queueCountEl.textContent = visibleCount + ' hồ sơ hiển thị';
      }
    }

    function renderSelectedSub() {
      var d = SUBS[activeId];
      if (!d) return;
      document.getElementById('rev-code').textContent = d.code;
      document.getElementById('rev-title').textContent = d.title;
      document.getElementById('rev-badge').textContent = d.badge;
      document.getElementById('rev-field-img').src = d.img;
      document.getElementById('rev-ref-img').src = d.img;
      document.getElementById('rev-field-meta').textContent = d.fmeta;
      document.getElementById('rev-ref-meta').textContent = d.rmeta;
      document.getElementById('rev-eye1').textContent = d.eye1;
      document.getElementById('rev-mask-check').checked = !!d.mask;

      if (noteInput) noteInput.value = d.note || '';

      if (eye2El) {
        if (d.decision === 'approved') eye2El.textContent = 'Đã ký duyệt 4 mắt · Công bố công khai';
        else if (d.decision === 'need_info') eye2El.textContent = 'Đã trả về yêu cầu bổ sung ảnh';
        else if (d.decision === 'rejected') eye2El.textContent = 'Đã từ chối hồ sơ';
        else eye2El.textContent = 'Đang chờ ký xác nhận';
      }

      if (statusBanner) {
        if (d.decision) {
          statusBanner.hidden = false;
          var labelMap = {
            approved: 'Đã phê duyệt 4 mắt & công bố công khai (BR-02 + BR-06).',
            need_info: 'Đã gửi yêu cầu bổ sung ảnh thực địa tới người đóng góp.',
            rejected: 'Đã từ chối hồ sơ và ghi nhận lý do vào Audit Log.'
          };
          statusBanner.textContent = labelMap[d.decision] + (d.note ? ' Ghi chú: ' + d.note : '');
        } else {
          statusBanner.hidden = true;
        }
      }
      applyQueueFilter();
    }

    document.querySelectorAll('.queue-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeId = btn.dataset.sub;
        renderSelectedSub();
      });
    });

    document.querySelectorAll('[data-review-filter]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeFilter = tab.dataset.reviewFilter;
        document.querySelectorAll('[data-review-filter]').forEach(function (t) {
          var on = t === tab;
          t.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        applyQueueFilter();
      });
    });

    function commitDecision(actionType) {
      var d = SUBS[activeId];
      if (!d) return;
      var noteVal = noteInput ? noteInput.value.trim() : '';
      if ((actionType === 'need_info' || actionType === 'rejected') && !noteVal) {
        noteVal = actionType === 'need_info'
          ? 'Cần bổ sung ảnh cận cảnh đặc điểm định loại và mặt bụng.'
          : 'Không đủ độ tin cậy định loại khoa học hoặc sai sinh cảnh.';
        if (noteInput) noteInput.value = noteVal;
      }
      d.decision = actionType;
      d.note = noteVal;
      d.mask = !!document.getElementById('rev-mask-check').checked;
      if (actionType === 'approved') {
        d.statusTag = 'Đã công bố';
        d.category = 'approved';
      } else if (actionType === 'need_info') {
        d.statusTag = 'Cần bổ sung';
        d.category = 'need_info';
      } else {
        d.statusTag = 'Từ chối';
        d.category = 'rejected';
      }

      savedDecisions[activeId] = {
        decision: d.decision,
        note: d.note,
        category: d.category,
        statusTag: d.statusTag
      };
      writeSessionJson(REVIEW_STATE_KEY, savedDecisions);

      var titleMap = {
        approved: 'Đã phê duyệt 4 mắt: ' + d.shortCode,
        need_info: 'Đã yêu cầu bổ sung ảnh: ' + d.shortCode,
        rejected: 'Đã từ chối hồ sơ: ' + d.shortCode
      };
      notify(titleMap[actionType], d.title + (noteVal ? ' — ' + noteVal : ''), actionType === 'rejected');
      pushAuditEntry('Chuyên gia thẩm định', 'Chuyên gia', 'FOUR_EYES_' + actionType.toUpperCase(), d.shortCode + ' · ' + d.title, actionType === 'rejected' ? 'error' : 'info');
      updateKpis();
      renderSelectedSub();
    }

    document.querySelectorAll('[data-review-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        commitDecision(btn.dataset.reviewAction);
      });
    });

    updateKpis();
    renderSelectedSub();
  }

  // =========================================================================
  // 6. CONFLICT.HTML — Xử lý khiếu nại 24h & Khai báo COI
  // =========================================================================
  function initConflictPage() {
    var root = document.getElementById('conflict-complaints');
    if (!root) return;

    var urgentBadge = document.getElementById('conflict-urgent-badge');
    var coiForm = document.getElementById('coi-declare-form');
    var coiList = document.getElementById('coi-history-list');

    document.querySelectorAll('[data-conflict-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.dataset.conflictFilter;
        document.querySelectorAll('[data-conflict-filter]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        document.querySelectorAll('.conflict-case-item').forEach(function (card) {
          if (filter === 'all') card.hidden = false;
          else card.hidden = card.dataset.caseStatus !== filter;
        });
      });
    });

    root.querySelectorAll('[data-conflict-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.conflict-case-item');
        var act = btn.dataset.conflictAction;
        if (!card) return;
        var statusLine = card.querySelector('.conflict-status-label');
        var msg = act === 'hide'
          ? 'Đã khóa ẩn khẩn cấp lớp tọa độ chi tiết & ghi AuditLog.'
          : 'Đã nâng tầng làm mờ từ 5 km lên 20 km cho toàn vùng.';
        card.dataset.caseStatus = 'resolved';
        if (statusLine) {
          statusLine.textContent = card.dataset.caseId + ' · Đã xử lý SLA (< 24h)';
          statusLine.className = 'conflict-status-label font-mono text-mono-sm text-primary-strong';
        }
        var noteEl = card.querySelector('.conflict-resolution-note');
        if (noteEl) {
          noteEl.textContent = msg;
          noteEl.hidden = false;
        }
        var urgentLeft = root.querySelectorAll('.conflict-case-item[data-case-status="urgent"]').length;
        if (urgentBadge) urgentBadge.textContent = urgentLeft + ' KHẨN CẤP';
        notify('Đã xử lý khiếu nại tọa độ', msg);
      });
    });

    if (coiForm) {
      coiForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var sel = document.getElementById('coi-case');
        var reasonEl = document.getElementById('coi-reason');
        var reason = reasonEl ? reasonEl.value.trim() : '';
        if (!reason) {
          notify('Thiếu lý do khai báo COI', 'Vui lòng nhập rõ mối quan hệ hoặc lý do xung đột lợi ích bằng tiếng Việt.', true);
          if (reasonEl) reasonEl.focus();
          return;
        }
        var caseVal = sel ? sel.value : 'OBS-2026-0891';
        if (coiList) {
          var item = document.createElement('div');
          item.className = 'p-sm rounded bg-surface border border-outline text-label-sm';
          item.innerHTML =
            '<div class="flex justify-between font-mono text-mono-sm text-primary-strong"><span>CHUYỂN LƯỢT COI</span><span>' + escapeHtml(nowTimeStr().slice(11)) + '</span></div>' +
            '<p class="text-on-surface mt-xs"><strong>' + escapeHtml(caseVal) + '</strong> — Lý do: ' + escapeHtml(reason) + '</p>';
          coiList.prepend(item);
          coiList.hidden = false;
        }
        if (reasonEl) reasonEl.value = '';
        notify('Đã xác nhận né duyệt & chuyển lượt', 'Hồ sơ ' + caseVal + ' đã được điều phối sang chuyên gia độc lập.');
      });
    }
  }

  // =========================================================================
  // 7. PORTAL.HTML — Filter KPIs & Bảng theo kỳ / chuyên ngành
  // =========================================================================
  function initPortalPage() {
    var root = document.getElementById('admin-dashboard');
    if (!root) return;

    var periodSelect = document.getElementById('portal-period-filter');
    var groupSelect = document.getElementById('portal-group-filter');

    var KPI_BY_PERIOD = {
      '2026-12': { experts: '34', sla: '14,2 giờ', crAccess: '12 lượt', gbif: 'v2.4.1' },
      '2026-Q4': { experts: '34', sla: '15,8 giờ', crAccess: '41 lượt', gbif: 'v2.4.0' },
      '2026-ALL': { experts: '36', sla: '16,4 giờ', crAccess: '128 lượt', gbif: 'v2.4.1' }
    };

    function applyPortalFilters() {
      var period = periodSelect ? periodSelect.value : '2026-12';
      var group = groupSelect ? groupSelect.value : 'all';
      var data = KPI_BY_PERIOD[period] || KPI_BY_PERIOD['2026-12'];

      var eEl = document.getElementById('portal-kpi-experts');
      var sEl = document.getElementById('portal-kpi-sla');
      var cEl = document.getElementById('portal-kpi-cr');
      var gEl = document.getElementById('portal-kpi-gbif');
      if (eEl) eEl.textContent = data.experts;
      if (sEl) sEl.textContent = data.sla;
      if (cEl) cEl.textContent = data.crAccess;
      if (gEl) gEl.textContent = data.gbif;

      document.querySelectorAll('.portal-expert-row').forEach(function (tr) {
        if (group === 'all') tr.hidden = false;
        else tr.hidden = tr.dataset.expertGroup !== group;
      });
    }

    if (periodSelect) periodSelect.addEventListener('change', applyPortalFilters);
    if (groupSelect) groupSelect.addEventListener('change', applyPortalFilters);
  }

  // =========================================================================
  // 8. QUOTA-AI.HTML — Mô phỏng ngưỡng trần AI & Rollback Model Registry
  // =========================================================================
  function initQuotaPage() {
    var root = document.getElementById('ai-quota-monitor');
    if (!root) return;

    var barEl = document.getElementById('quota-progress-bar');
    var spentEl = document.getElementById('quota-spent-label');
    var pctEl = document.getElementById('quota-pct-label');
    var policyNoteEl = document.getElementById('quota-policy-status');

    document.querySelectorAll('[data-quota-sim]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pct = Number(btn.dataset.quotaSim || 42);
        var vnd = Math.round(pct * 10000).toLocaleString('vi-VN') + 'đ';
        if (barEl) {
          barEl.style.width = pct + '%';
          barEl.classList.toggle('bg-error', pct >= 95);
          barEl.classList.toggle('bg-primary', pct < 95);
        }
        if (spentEl) spentEl.textContent = vnd;
        if (pctEl) pctEl.textContent = ' / 1.000.000đ (' + pct + '%)';
        if (policyNoteEl) {
          if (pct >= 95) policyNoteEl.textContent = 'CHẠM NGƯỠNG 95%: Đã khóa API ngoài — chuyển 100% sang YOLO Local Jetson & hàng đợi thủ công.';
          else if (pct >= 80) policyNoteEl.textContent = 'VƯỢT 80%: Kích hoạt giới hạn fallback, ưu tiên tuyệt đối nhánh 1 YOLO Local.';
          else if (pct >= 50) policyNoteEl.textContent = 'VƯỢT 50%: Cảnh báo nhẹ ngân sách, bật cache băm ảnh tăng cường.';
          else policyNoteEl.textContent = 'TRẠNG THÁI ỔN ĐỊNH: Vận hành bình thường với 78% lưu lượng chạy cục bộ 0đ.';
        }
        document.querySelectorAll('[data-quota-sim]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        notify('Đã cập nhật mô phỏng AI Quota (' + pct + '%)', policyNoteEl ? policyNoteEl.textContent : '', pct >= 95);
      });
    });

    root.querySelectorAll('[data-model-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('tr');
        var statusSpan = row ? row.querySelector('.model-status-pill') : null;
        if (!statusSpan) return;
        var isProd = statusSpan.textContent.indexOf('Production') !== -1;
        statusSpan.textContent = isProd ? 'Đã chuyển Rollback' : 'Đang chạy Production';
        statusSpan.className = isProd
          ? 'model-status-pill px-sm py-xs rounded-full bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted'
          : 'model-status-pill px-sm py-xs rounded-full bg-primary/10 font-mono text-mono-sm text-primary-strong';
        btn.textContent = isProd ? 'Kích hoạt lại' : 'Rollback';
        notify('Cập nhật Model Registry', 'Đã chuyển trạng thái sang: ' + statusSpan.textContent);
      });
    });
  }

  // =========================================================================
  // 9. AUDIT-LOG.HTML — Lọc log theo Actor/Severity, Export CSV & Test âm
  // =========================================================================
  function initAuditLogPage() {
    var root = document.getElementById('audit-log');
    if (!root) return;

    var tbody = document.getElementById('audit-log-tbody');
    var searchEl = document.getElementById('audit-search');
    var actorEl = document.getElementById('audit-actor-filter');
    var sevEl = document.getElementById('audit-severity-filter');
    var exportBtn = document.getElementById('audit-export-csv');
    var runSecBtn = document.getElementById('audit-run-neg-tests');
    var countEl = document.getElementById('audit-visible-count');

    var baseLogs = [
      { time: '17/12/2026 09:24:11', actor: 'TS. Nguyễn Văn An (Chuyên gia)', actorGroup: 'expert', action: 'VIEW_REAL_COORDS', target: 'Sếu đầu đỏ (VQG Tràm Chim)', severity: 'warn', hash: 'sha256:9f8a…31c2' },
      { time: '17/12/2026 09:10:04', actor: 'PGS.TS. Võ Hoàng Trí (Viện trưởng)', actorGroup: 'admin', action: 'UPDATE_ROLE_PAGES', target: 'P17 Khai phá dữ liệu → Quản trị', severity: 'warn', hash: 'sha256:4b12…88e0' },
      { time: '17/12/2026 08:52:39', actor: 'Hệ thống Zero-Load', actorGroup: 'system', action: 'BLOCK_403', target: 'pages/rbac-matrix.html (Khách)', severity: 'error', hash: 'sha256:7c01…a94f' },
      { time: '17/12/2026 08:30:15', actor: 'TS. Lê Thị Thảo Nguyên (Chuyên gia)', actorGroup: 'expert', action: 'FOUR_EYES_APPROVE', target: 'SUB-2026-0912 · Rầy nâu (An Giang)', severity: 'info', hash: 'sha256:2e91…19d4' },
      { time: '17/12/2026 07:45:02', actor: 'ThS. Trần Quốc Bảo (Quản trị)', actorGroup: 'admin', action: 'EXPORT_DWCA', target: 'Bộ dữ liệu ĐBSCL v2.4.1 (Ẩn tọa độ CR)', severity: 'info', hash: 'sha256:81ac…55f2' }
    ];

    function getAllLogs() {
      var sessionLogs = readSessionJson(AUDIT_SESSION_KEY, []).map(function (s) {
        var grp = 'admin';
        if (s.roleLabel === 'Chuyên gia') grp = 'expert';
        else if (s.roleLabel === 'Hệ thống') grp = 'system';
        return {
          time: s.time,
          actor: s.actor + ' (' + s.roleLabel + ')',
          actorGroup: grp,
          action: s.action,
          target: s.target,
          severity: s.severity || 'warn',
          hash: s.hash
        };
      });
      return sessionLogs.concat(baseLogs);
    }

    function renderAuditTable() {
      if (!tbody) return;
      var q = foldText(searchEl ? searchEl.value : '');
      var actorF = actorEl ? actorEl.value : 'all';
      var sevF = sevEl ? sevEl.value : 'all';

      var filtered = getAllLogs().filter(function (row) {
        if (actorF !== 'all' && row.actorGroup !== actorF) return false;
        if (sevF !== 'all' && row.severity !== sevF) return false;
        if (q) {
          var hay = foldText(row.time + ' ' + row.actor + ' ' + row.action + ' ' + row.target + ' ' + row.hash);
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (countEl) countEl.textContent = filtered.length + ' bản ghi';

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="p-lg text-center text-on-surface-muted">Không có nhật ký nào khớp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map(function (r) {
        var badgeCls = r.severity === 'error'
          ? 'bg-error text-on-error'
          : (r.severity === 'warn' ? 'bg-primary/10 text-primary-strong' : 'bg-surface border border-outline text-on-surface');
        return '<tr>' +
          '<td class="p-md font-mono text-mono-sm tabular-nums">' + escapeHtml(r.time) + '</td>' +
          '<td class="p-md">' + escapeHtml(r.actor) + '</td>' +
          '<td class="p-md"><span class="px-sm py-xs rounded-full font-mono text-mono-sm ' + badgeCls + '">' + escapeHtml(r.action) + '</span></td>' +
          '<td class="p-md">' + escapeHtml(r.target) + '</td>' +
          '<td class="p-md font-mono text-mono-sm text-primary-strong">' + escapeHtml(r.hash) + '</td>' +
          '</tr>';
      }).join('');
    }

    if (searchEl) searchEl.addEventListener('input', renderAuditTable);
    if (actorEl) actorEl.addEventListener('change', renderAuditTable);
    if (sevEl) sevEl.addEventListener('change', renderAuditTable);

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var rows = getAllLogs();
        var csvLines = ['Thoi_gian,Tai_khoan,Hanh_dong,Doi_tuong,Muc_do,Ma_bam'];
        rows.forEach(function (r) {
          csvLines.push([r.time, r.actor, r.action, r.target, r.severity, r.hash].map(function (c) {
            return '"' + String(c).replace(/"/g, '""') + '"';
          }).join(','));
        });
        var blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'biosphere-dbscl-audit-log.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        notify('Đã xuất CSV kiểm toán', 'Tải xuống ' + rows.length + ' bản ghi Audit Log bất biến.');
      });
    }

    if (runSecBtn) {
      runSecBtn.addEventListener('click', function () {
        notify('Kiểm thử Chống rò rỉ Tọa độ: 6/6 PASS', 'API Public, Map Cluster, EXIF Strip, LLM RAG, Edge Cache và Client Log đều an toàn.');
      });
    }

    renderAuditTable();
  }

  // =========================================================================
  // 10. INSTITUTE.HTML — Chuyển 4 tab Cơ cấu / Đạo đức / Đối tác / Lộ trình
  // =========================================================================
  function initInstitutePage() {
    var root = document.getElementById('research-institute');
    if (!root) return;
    var tabs = root.querySelectorAll('.inst-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.setAttribute('aria-selected', 'false');
          t.classList.remove('bg-primary', 'text-on-primary');
          t.classList.add('bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted');
        });
        tab.setAttribute('aria-selected', 'true');
        tab.classList.remove('bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted');
        tab.classList.add('bg-primary', 'text-on-primary');

        root.querySelectorAll('.inst-panel').forEach(function (p) { p.hidden = true; });
        var target = document.getElementById('tab-' + tab.dataset.tab);
        if (target) target.hidden = false;
      });
    });
  }

  // =========================================================================
  // 11. PROFILE.HTML — Đồng bộ UserRoles, chuyển tab hồ sơ & lọc quan sát
  // =========================================================================
  function initProfilePage() {
    var root = document.getElementById('user-profile');
    if (!root || !window.WIKI_MANIFEST) return;

    function syncProfileHeader() {
      var role = currentRole();
      var prof = window.WIKI_MANIFEST.getUserProfile(role);
      var roleObj = window.WIKI_MANIFEST.getRole(role);
      var initials = (prof.fullName || 'TV').split(/\s+/).slice(-2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();

      var avatarEl = document.getElementById('profile-avatar');
      var nameEl = document.getElementById('profile-fullname');
      var badgeEl = document.getElementById('profile-role-badge');
      var metaEl = document.getElementById('profile-meta-line');
      if (avatarEl) avatarEl.textContent = initials;
      if (nameEl) nameEl.textContent = prof.fullName;
      if (badgeEl) badgeEl.textContent = roleObj.shortName + ' · ' + roleObj.badge;
      if (metaEl) metaEl.textContent = prof.title + ' · ' + prof.station + ' · ' + prof.email;
    }

    root.querySelectorAll('[data-profile-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        root.querySelectorAll('[data-profile-tab]').forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        root.querySelectorAll('.profile-tab-panel').forEach(function (p) { p.hidden = true; });
        var panel = document.getElementById('profile-panel-' + tab.dataset.profileTab);
        if (panel) panel.hidden = false;
      });
    });

    root.querySelectorAll('[data-obs-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.dataset.obsFilter;
        root.querySelectorAll('[data-obs-filter]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-sm py-xs rounded-full bg-primary text-on-primary font-body text-label-sm'
            : 'px-sm py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm';
        });
        root.querySelectorAll('.profile-obs-row').forEach(function (tr) {
          tr.hidden = (f !== 'all' && tr.dataset.obsStatus !== f);
        });
      });
    });

    window.addEventListener('wiki:role-change', syncProfileHeader);
    syncProfileHeader();
  }

  // =========================================================================
  // 12. NOTIFICATIONS.HTML — Lọc thông báo & Đánh dấu đã đọc
  // =========================================================================
  function initNotificationsPage() {
    var root = document.getElementById('notifications-alerts');
    if (!root) return;

    var readIds = readSessionJson(NOTIF_READ_KEY, []);
    var unreadBadge = document.getElementById('notif-unread-count');
    var markAllBtn = document.getElementById('notif-mark-all-read');
    var activeFilter = 'all';

    function renderNotifs() {
      var cards = root.querySelectorAll('.notif-card');
      var unreadCount = 0;
      cards.forEach(function (card) {
        var id = card.dataset.notifId;
        var isRead = readIds.indexOf(id) !== -1;
        card.classList.toggle('opacity-75', isRead);
        var btn = card.querySelector('.notif-read-btn');
        var dot = card.querySelector('.notif-unread-dot');
        if (dot) dot.hidden = isRead;
        if (btn) {
          btn.textContent = isRead ? 'Đã đọc' : 'Đánh dấu đã đọc';
          btn.disabled = isRead;
        }
        if (!isRead) unreadCount++;

        var type = card.dataset.notifType;
        var show = true;
        if (activeFilter === 'unread') show = !isRead;
        else if (activeFilter !== 'all') show = (type === activeFilter);
        card.hidden = !show;
      });
      if (unreadBadge) unreadBadge.textContent = unreadCount + ' chưa đọc';
    }

    root.querySelectorAll('.notif-read-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.notif-card');
        if (!card) return;
        var id = card.dataset.notifId;
        if (readIds.indexOf(id) === -1) {
          readIds.push(id);
          writeSessionJson(NOTIF_READ_KEY, readIds);
        }
        renderNotifs();
      });
    });

    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        root.querySelectorAll('.notif-card').forEach(function (card) {
          var id = card.dataset.notifId;
          if (readIds.indexOf(id) === -1) readIds.push(id);
        });
        writeSessionJson(NOTIF_READ_KEY, readIds);
        notify('Đã đánh dấu tất cả là đã đọc', 'Trung tâm cảnh báo đã được dọn sạch trạng thái chưa đọc.');
        renderNotifs();
      });
    }

    root.querySelectorAll('[data-notif-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.dataset.notifFilter;
        root.querySelectorAll('[data-notif-filter]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        renderNotifs();
      });
    });

    renderNotifs();
  }

  // =========================================================================
  // 13. OFFLINE.HTML — Mô phỏng thử đồng bộ hàng đợi IndexedDB
  // =========================================================================
  function initOfflinePage() {
    var root = document.getElementById('offline-pwa');
    if (!root) return;
    var syncBtn = document.getElementById('offline-sync-btn');
    var statusEl = document.getElementById('offline-sync-status');
    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        if (statusEl) {
          statusEl.textContent = navigator.onLine
            ? 'Đã phát hiện kết nối mạng — sẵn sàng đẩy 3 bản nháp lên hàng đợi Kiểm duyệt 4 mắt.'
            : 'Thiết bị vẫn đang ngoại tuyến. Toàn bộ 3 bản nháp (14,2 MB) tiếp tục được giữ an toàn trong IndexedDB.';
          statusEl.hidden = false;
        }
        notify('Kiểm tra đồng bộ thực địa', navigator.onLine ? 'Kết nối khả dụng: sẵn sàng đồng bộ bản nháp.' : 'Chưa có kết nối mạng — giữ nguyên bản nháp cục bộ.');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initRbacMatrix();
    initDynamicAtlas();
    init403Page();
    init404Page();
    initReviewWorkbench();
    initConflictPage();
    initPortalPage();
    initQuotaPage();
    initAuditLogPage();
    initInstitutePage();
    initProfilePage();
    initNotificationsPage();
    initOfflinePage();
  });
})();
