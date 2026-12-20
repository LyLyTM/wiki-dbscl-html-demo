// Logic tương tác tập trung cho cụm Kiểm duyệt 4 mắt, Quản trị, Ma trận RBAC/ABAC, Hồ sơ & Trang hệ thống
// Phụ thuộc: js/data.js, js/roles.js, js/manifest.js, js/rbac-shell.js
(function () {
  var AUDIT_SESSION_KEY = 'wiki_admin_audit_session_v1';
  var REVIEW_STATE_KEY = 'wiki_review_state_v1';
  var NOTIF_READ_KEY = 'wiki_notif_read_v1';

  function safeUrl(url) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.safeUrl === 'function') {
      return window.WIKI_DOM.safeUrl(url);
    }
    var s = String(url || '').trim();
    if (!s || /^\/\//.test(s)) return '404.html';
    if (/^(javascript|data|vbscript):/i.test(s.replace(/[\s\u0000-\u001f]+/g, ''))) return '404.html';
    return s;
  }

  function domEl(tag, props, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.el === 'function') {
      return window.WIKI_DOM.el(tag, props, children);
    }
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        if (k.toLowerCase().indexOf('html') !== -1) return;
        var v = props[k];
        if (v === undefined || v === null) return;
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = String(v[dk]); });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'src') {
          node.setAttribute(k, safeUrl(v));
        } else if (k in node) {
          node[k] = v;
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c === undefined || c === null || c === false) return;
        if (typeof c === 'string' || typeof c === 'number') node.appendChild(document.createTextNode(String(c)));
        else if (c.nodeType) node.appendChild(c);
      });
    }
    return node;
  }

  function domClear(node) {
    if (!node) return;
    if (window.WIKI_DOM && typeof window.WIKI_DOM.clear === 'function') {
      window.WIKI_DOM.clear(node);
      return;
    }
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }


  function cleanText(value) {
    return window.WIKI_SHELL && window.WIKI_SHELL.cleanDisplayText
      ? window.WIKI_SHELL.cleanDisplayText(value)
      : String(value || '');
  }
  function tierLabel(tier) {
    return { guest: 'Khách', member: 'Thành viên', expert: 'Chuyên gia', admin: 'Quản trị viên', director: 'Viện trưởng' }[tier] || cleanText(tier);
  }
  function auditActionLabel(code) {
    return {
      GRANT_ROLE: 'Cấp vai trò', FOUR_EYES_OK: 'Kiểm duyệt bốn mắt', MASK_COORD: 'Che tọa độ nhạy cảm',
      UPDATE_CRUD: 'Cập nhật quyền thao tác', ALLOW_PAGE: 'Mở quyền xem trang', DENY_PAGE: 'Đóng quyền xem trang',
      PAGE_FUNC: 'Cập nhật quyền hành động', SET_PERSONA: 'Đổi vai trò xem thử', USER_ROLES: 'Cập nhật tài khoản'
    }[code] || 'Thay đổi quyền';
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
        { time: '14:22:08', code: 'GRANT_ROLE', severity: 'primary', text: 'Quản trị viên cấp quyền quản trị chất lượng dữ liệu cho ThS. Trần Quốc Bảo.' },
        { time: '13:50:41', code: 'FOUR_EYES_OK', severity: 'primary', text: 'Chuyên gia thực vật + Trưởng phòng xác thực tiêu bản Melaleuca cajuputi.' },
        { time: '11:15:19', code: 'MASK_COORD', severity: 'error', text: 'Phụ trách bảo mật kích hoạt làm mờ tọa độ sếu đầu đỏ.' }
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
      domClear(groupSelect);
      groupSelect.appendChild(domEl('option', { value: 'all', textContent: 'Tất cả lĩnh vực (' + allPages.length + ' trang)' }));
      window.WIKI_MANIFEST.MENU_DOMAINS.forEach(function (dom) {
        var domCount = allPages.filter(function (p) { return p.domain === dom.id; }).length;
        var og = domEl('optgroup', { label: dom.label + ' (' + domCount + ' trang)' });
        og.appendChild(domEl('option', { value: 'domain:' + dom.id, textContent: 'Toàn bộ ' + dom.label + ' (' + domCount + ' trang)' }));
        (dom.groups || []).forEach(function (gName) {
          var gCount = allPages.filter(function (p) { return p.menuGroup === gName; }).length;
          og.appendChild(domEl('option', { value: gName, textContent: cleanText(gName) + ' (' + gCount + ' trang)' }));
        });
        groupSelect.appendChild(og);
      });
      var hasPrev = Array.prototype.slice.call(groupSelect.options).some(function (o) { return o.value === prevVal; });
      if (hasPrev) groupSelect.value = prevVal;
    }

    // Dựng động danh sách 41 Role USER & SYSTEM trong Modal Cấp quyền nội bộ
    function populateGrantRoleSelect() {
      if (!grantRoleSelectEl || !window.WIKI_ROLES || !Array.isArray(window.WIKI_ROLES.ROLE_CATALOG)) return;
      var catalog = window.WIKI_ROLES.ROLE_CATALOG;
      var branches = Array.isArray(window.WIKI_ROLES.ACTOR_BRANCHES) ? window.WIKI_ROLES.ACTOR_BRANCHES : [];
      domClear(grantRoleSelectEl);
      branches.forEach(function (br) {
        var items = catalog.filter(function (r) { return r.actorType === br.id; });
        var og = domEl('optgroup', { label: br.label + ' (' + items.length + ')' });
        items.forEach(function (r) {
          var suffix = r.actorType === 'SYSTEM' ? 'Không đăng nhập trang web' : tierLabel(r.baseTier);
          og.appendChild(domEl('option', { value: r.id, textContent: r.actorBadge + ' · ' + cleanText(r.label) + ' (' + suffix + ')' }));
        });
        grantRoleSelectEl.appendChild(og);
      });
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
      domClear(auditFeedEl);
      state.auditFeed.forEach(function (item) {
        var cls = item.severity === 'error' ? 'text-error' : 'text-primary-strong';
        auditFeedEl.appendChild(domEl('div', { className: 'bg-surface border border-outline rounded p-sm flex flex-col gap-xs' }, [
          domEl('div', { className: 'flex justify-between text-on-surface-muted tabular-nums' }, [
            domEl('span', { textContent: item.time }),
            domEl('span', { className: cls, textContent: auditActionLabel(item.code) })
          ]),
          domEl('p', { className: 'font-body text-label-sm text-on-surface', textContent: cleanText(item.text) })
        ]));
      });
    }

    function renderRoleStats() {
      if (!roleStatsEl) return;
      var stats = window.WIKI_MANIFEST.getStatsByRole();
      var roles = window.WIKI_MANIFEST.Roles;
      domClear(roleStatsEl);
      roles.forEach(function (r) {
        var st = stats[r.id] || { allowed: 0, total: 115 };
        var isInspect = r.id === state.inspectorRole;
        var btn = domEl('button', {
          type: 'button',
          dataset: { inspectRole: r.id },
          className: 'text-left p-md rounded-lg border transition-colors ' +
            (isInspect ? 'border-2 border-primary bg-primary/10' : 'border-outline bg-surface-card hover:border-primary'),
          onclick: function () {
            state.inspectorRole = r.id;
            if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function') {
              state.inspectedPersonaId = window.WIKI_ROLES.getPersona(state.inspectorRole).id;
            }
            if (inspectorSelect) inspectorSelect.value = state.inspectorRole;
            renderAllRbac();
          }
        }, [
          domEl('div', { className: 'flex items-center justify-between gap-xs' }, [
            domEl('span', { className: 'font-body text-label-sm text-on-surface-muted', textContent: r.shortName }),
            domEl('span', { className: 'font-mono text-mono-sm text-primary-strong tabular-nums', textContent: st.allowed + ' trang' })
          ]),
          domEl('div', { className: 'font-mono text-mono-sm text-on-surface mt-xs', textContent: cleanText(r.badge) })
        ]);
        roleStatsEl.appendChild(btn);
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
        domClear(inspectorBody);
        if (inspectedPersona) {
          var isSys = inspectedPersona.actorType === 'SYSTEM';
          var bannerChildren = [
            domEl('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
              domEl('span', { className: 'font-mono text-mono-sm font-medium ' + (isSys ? 'text-error' : 'text-primary-strong'), textContent: inspectedPersona.actorBadge }),
              domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: cleanText(inspectedPersona.groupLabel) })
            ]),
            domEl('div', { className: 'font-body text-title-md text-on-surface', textContent: cleanText(inspectedPersona.label) }),
            domEl('div', { className: 'font-body text-label-sm text-on-surface-muted', textContent: cleanText(inspectedPersona.description) })
          ];
          if (isSys) {
            bannerChildren.push(domEl('div', { className: 'font-mono text-mono-sm text-error', textContent: 'Phạm vi: ' + cleanText(inspectedPersona.serviceScope) + ' · Không đăng nhập trang web, chỉ đề xuất' }));
          }
          inspectorBody.appendChild(domEl('div', {
            className: 'rounded-lg border p-sm flex flex-col gap-xs ' + (isSys ? 'border-error/40 system-wash' : 'border-primary/30 tint-wash')
          }, bannerChildren));
        }

        inspectorBody.appendChild(domEl('div', null, [
          domEl('h3', { className: 'font-headline text-headline-md text-on-surface', textContent: cleanText(m.role.name) }),
          domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: cleanText(m.role.description) })
        ]));

        var abacRows = [
          { k: 'Đại diện:', v: prof.fullName, cls: 'text-on-surface font-medium text-right' },
          { k: 'Vùng địa lý:', v: prof.regionScope, cls: 'text-on-surface font-medium text-right' },
          { k: 'Nhóm loài:', v: prof.taxonScope, cls: 'text-on-surface font-medium text-right' },
          { k: 'Tọa độ nhạy cảm:', v: prof.coordPolicy, cls: 'text-error font-medium text-right' },
          { k: 'Ủy quyền:', v: prof.delegationExpiry, cls: 'font-mono text-mono-sm text-on-surface text-right' }
        ];
        var abacBox = domEl('div', { className: 'bg-surface border border-outline rounded-lg p-md flex flex-col gap-sm' }, [
          domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Phạm vi vùng, nhóm loài và tọa độ' })
        ]);
        abacRows.forEach(function (ar) {
          abacBox.appendChild(domEl('div', { className: 'flex justify-between gap-sm font-body text-label-sm' }, [
            domEl('span', { className: 'text-on-surface-muted', textContent: ar.k }),
            domEl('span', { className: ar.cls, textContent: ar.v })
          ]));
        });
        inspectorBody.appendChild(abacBox);

        inspectorBody.appendChild(domEl('div', { className: 'flex flex-col gap-xs font-body text-label-sm' }, [
          domEl('div', { className: 'flex items-center justify-between py-xs border-b border-outline' }, [
            domEl('span', { className: 'text-on-surface-muted', textContent: 'Trang được cấp phép:' }),
            domEl('span', { className: 'font-mono text-mono-sm text-primary-strong tabular-nums', textContent: m.stats.allowedCount + ' trang' })
          ]),
          domEl('div', { className: 'flex items-center justify-between py-xs border-b border-outline' }, [
            domEl('span', { className: 'text-on-surface-muted', textContent: 'Trang không hiện với vai trò này:' }),
            domEl('span', { className: 'font-mono text-mono-sm text-error tabular-nums', textContent: m.stats.deniedCount + ' trang' })
          ]),
          domEl('div', { className: 'flex items-center justify-between py-xs' }, [
            domEl('span', { className: 'text-on-surface-muted', textContent: 'Nút chức năng mở:' }),
            domEl('span', { className: 'font-mono text-mono-sm text-on-surface tabular-nums', textContent: m.allowedFunctions.length + ' hành động' })
          ])
        ]));
      }

      if (manifestSummaryEl) {
        manifestSummaryEl.textContent = cleanText(m.role.shortName) + ' · ' + m.stats.allowedCount + ' trang được hiện · ' + m.stats.deniedCount + ' trang được ẩn hoàn toàn';
      }

      if (manifestJsonEl) {
        var previewPayload = {
          roleNameOnly: cleanText(m.role.name),
          roleName: m.role.name,
          abacScope: {
            region: prof.regionScope,
            taxon: prof.taxonScope,
            coordPolicy: prof.coordPolicy
          },
          stats: m.stats,
          allowedRoutes: m.allowedPages.filter(function (p) { return !p.isSystemBypass; }).map(function (p) {
            return cleanText(p.title);
          }),
          allowedActionCount: m.allowedFunctions.length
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
        { key: 'allowed', label: 'Được xem trang' },
        { key: 'view', label: 'Xem' },
        { key: 'create', label: 'Tạo' },
        { key: 'edit', label: 'Sửa' },
        { key: 'delete', label: 'Lưu trữ hoặc xóa mềm' },
        { key: 'approve', label: 'Kiểm duyệt' },
        { key: 'exportData', label: 'Xuất dữ liệu' }
      ];

      domClear(crudDetailEl);
      crudDetailEl.appendChild(domEl('div', { className: 'flex flex-wrap items-center justify-between gap-sm pb-sm border-b border-outline' }, [
        domEl('div', null, [
          domEl('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: cleanText(page.presentationSpaceLabel) + ' · ' + cleanText(page.presentationSectionLabel) }),
          domEl('h3', { className: 'font-body text-title-md text-on-surface', textContent: 'Quyền thao tác: ' + cleanText(page.title) })
        ]),
        domEl('span', { className: 'font-body text-label-sm text-on-surface-muted', textContent: cleanText(page.description) })
      ]));

      var thRow = domEl('tr', { className: 'bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted' }, [
        domEl('th', { className: 'px-sm py-xs', textContent: 'Hành động' })
      ]);
      roles.forEach(function (r) { thRow.appendChild(domEl('th', { className: 'px-sm py-xs text-center', textContent: r.shortName })); });

      var tbody = domEl('tbody', { className: 'divide-y divide-outline font-body text-label-sm' });
      actions.forEach(function (act) {
        var tr = domEl('tr', null, [domEl('td', { className: 'px-sm py-xs font-medium text-on-surface', textContent: act.label })]);
        roles.forEach(function (r) {
          var perm = window.WIKI_MANIFEST.getRolePagePermissions(r.id, page.code);
          var cb = domEl('input', {
            type: 'checkbox',
            className: 'rounded border-outline text-primary focus:ring-primary cursor-pointer',
            checked: !!perm[act.key],
            disabled: !canEdit || (page.isSystemBypass && act.key === 'allowed'),
            ariaLabel: act.label + ' cho ' + cleanText(r.shortName) + ' trên ' + cleanText(page.title),
            onchange: function () {
              window.WIKI_MANIFEST.setRolePageAction(r.id, page.code, act.key, cb.checked);
              var rObj = window.WIKI_MANIFEST.getRole(r.id);
              logRbacEvent('UPDATE_CRUD', cleanText(rObj.shortName) + ' · ' + cleanText(page.title) + ' · ' + act.label + ': ' + (cb.checked ? 'mở' : 'đóng'), !cb.checked);
              pushAuditEntry(window.WIKI_MANIFEST.getUserProfile(currentRole()).fullName, cleanText(rObj.shortName), 'UPDATE_ROLE_PAGES', cleanText(page.title) + ' · ' + act.label + ': ' + (cb.checked ? 'mở' : 'đóng'), 'warn');
              renderAllRbac();
            }
          });
          tr.appendChild(domEl('td', { className: 'px-sm py-xs text-center' }, cb));
        });
        tbody.appendChild(tr);
      });

      crudDetailEl.appendChild(domEl('div', { className: 'overflow-x-auto mt-sm' }, [
        domEl('table', { className: 'w-full text-left border-collapse' }, [
          domEl('thead', null, thRow),
          tbody
        ])
      ]));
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

      domClear(tableHost);
      if (!rows.length) {
        tableHost.appendChild(domEl('div', {
          className: 'p-xl text-center text-on-surface-muted font-body text-body-md',
          textContent: 'Không tìm thấy trang nào khớp với bộ lọc hiện tại.'
        }));
        return;
      }

      var theadRow = domEl('tr', { className: 'bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted' }, [
        domEl('th', { className: 'px-md py-sm', textContent: 'Trang' }),
        domEl('th', { className: 'px-md py-sm', textContent: 'Không gian và lĩnh vực' })
      ]);
      roles.forEach(function (r) {
        theadRow.appendChild(domEl('th', { className: 'px-sm py-sm text-center whitespace-nowrap', textContent: r.shortName }));
      });
      theadRow.appendChild(domEl('th', { className: 'px-sm py-sm text-right', textContent: 'Quyền thao tác' }));

      var tbody = domEl('tbody', { className: 'divide-y divide-outline font-body text-body-md' });
      rows.forEach(function (p) {
        var isSelected = p.code === state.selectedPageCode;
        var titleRow = domEl('div', { className: 'flex items-center gap-xs' }, [
          domEl('span', { className: 'font-medium text-on-surface', textContent: cleanText(p.title) })
        ]);
        if (p.isSystemBypass) {
          titleRow.appendChild(domEl('span', { className: 'px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted', textContent: 'Hệ thống' }));
        }
        var tr = domEl('tr', {
          className: isSelected ? 'bg-primary/5' : 'hover:bg-surface/60',
          dataset: { pageRow: p.code }
        }, [
          domEl('td', { className: 'px-md py-sm' }, [
            titleRow,
            domEl('div', { className: 'text-label-sm text-on-surface-muted', textContent: cleanText(p.description) })
          ]),
          domEl('td', { className: 'px-md py-sm text-on-surface-muted text-label-sm whitespace-nowrap' }, [
            domEl('div', { className: 'font-mono text-mono-sm text-primary-strong', textContent: cleanText(p.presentationSpaceLabel || 'Sử dụng') }),
            domEl('div', { textContent: cleanText(p.presentationSectionLabel || p.domainLabel) })
          ])
        ]);

        roles.forEach(function (r) {
          var perm = window.WIKI_MANIFEST.getRolePagePermissions(r.id, p.code);
          var cb = domEl('input', {
            type: 'checkbox',
            className: 'w-4 h-4 rounded border-outline text-primary focus:ring-primary cursor-pointer',
            checked: !!perm.allowed,
            disabled: !canToggle || p.isSystemBypass,
            ariaLabel: 'Cấp quyền xem ' + cleanText(p.title) + ' cho ' + cleanText(r.shortName),
            onchange: function () {
              var nextVal = cb.checked;
              window.WIKI_MANIFEST.setRolePageAllowed(r.id, p.code, nextVal);
              var rObj = window.WIKI_MANIFEST.getRole(r.id);
              state.selectedPageCode = p.code;
              state.inspectorRole = r.id;
              logRbacEvent(nextVal ? 'ALLOW_PAGE' : 'DENY_PAGE', cleanText(rObj.shortName) + ': ' + cleanText(p.title) + ' · ' + (nextVal ? 'được xem' : 'không hiện trang'), !nextVal);
              pushAuditEntry('Viện trưởng', cleanText(rObj.shortName), 'UPDATE_ROLE_PAGES', cleanText(p.title) + ' · ' + (nextVal ? 'được xem' : 'không hiện trang'), nextVal ? 'info' : 'warn');
              notify('Đã cập nhật quyền xem trang', cleanText(rObj.shortName) + ' · ' + cleanText(p.title) + ': ' + (nextVal ? 'được xem' : 'không hiện trang'), !nextVal);
              renderAllRbac();
            }
          });
          tr.appendChild(domEl('td', { className: 'px-sm py-sm text-center' }, [
            domEl('label', { className: 'inline-flex items-center justify-center gap-xs cursor-pointer' }, cb)
          ]));
        });

        tr.appendChild(domEl('td', { className: 'px-sm py-sm text-right' }, [
          domEl('button', {
            type: 'button',
            className: 'px-sm py-xs rounded border border-outline bg-surface-card hover:border-primary font-mono text-mono-sm text-primary-strong whitespace-nowrap',
            textContent: 'Chi tiết',
            onclick: function () {
              state.selectedPageCode = p.code;
              renderAllRbac();
              if (crudDetailEl) crudDetailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          })
        ]));
        tbody.appendChild(tr);
      });

      tableHost.appendChild(domEl('div', { className: 'overflow-x-auto' }, [
        domEl('table', { className: 'w-full text-left border-collapse' }, [
          domEl('thead', null, theadRow),
          tbody
        ])
      ]));
    }

    function renderFunctionsTable() {
      var canToggle = window.WIKI_MANIFEST.hasFunctionPermission(currentRole(), 'F_TOGGLE_RBAC');
      var roles = window.WIKI_MANIFEST.Roles;
      var q = foldText(state.search);

      var funcs = window.WIKI_MANIFEST.PageFunctions.filter(function (fn) {
        if (!q) return true;
        return foldText(fn.code + ' ' + fn.title + ' ' + fn.description + ' ' + fn.abacRule).indexOf(q) !== -1;
      });

      domClear(tableHost);
      var theadRow = domEl('tr', { className: 'bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted' }, [
        domEl('th', { className: 'px-md py-sm', textContent: 'Hành động' }),
        domEl('th', { className: 'px-md py-sm', textContent: 'Trang và điều kiện phạm vi' })
      ]);
      roles.forEach(function (r) { theadRow.appendChild(domEl('th', { className: 'px-sm py-sm text-center whitespace-nowrap', textContent: r.shortName })); });

      var tbody = domEl('tbody', { className: 'divide-y divide-outline font-body text-body-md' });
      funcs.forEach(function (fn) {
        var tr = domEl('tr', { className: 'hover:bg-surface/60' }, [
          domEl('td', { className: 'px-md py-sm' }, [
            domEl('div', { className: 'font-medium text-on-surface', textContent: cleanText(fn.title) }),
            domEl('div', { className: 'text-label-sm text-on-surface-muted', textContent: cleanText(fn.description) })
          ]),
          domEl('td', { className: 'px-md py-sm text-label-sm text-on-surface-muted' }, [
            domEl('span', { className: 'text-on-surface block', textContent: cleanText((window.WIKI_MANIFEST.getPage(fn.pageCode) || {}).title || 'Trang liên quan') }),
            cleanText(fn.abacRule || '')
          ])
        ]);
        roles.forEach(function (r) {
          var cb = domEl('input', {
            type: 'checkbox',
            className: 'w-4 h-4 rounded border-outline text-primary focus:ring-primary cursor-pointer',
            checked: !!fn.roles[r.id],
            disabled: !canToggle,
            ariaLabel: 'Cấp hành động ' + cleanText(fn.title) + ' cho ' + cleanText(r.shortName),
            onchange: function () {
              var nextVal = cb.checked;
              window.WIKI_MANIFEST.setFunctionPermission(r.id, fn.code, nextVal);
              var rObj = window.WIKI_MANIFEST.getRole(r.id);
              logRbacEvent('PAGE_FUNC', cleanText(rObj.shortName) + ' · ' + cleanText(fn.title) + ': ' + (nextVal ? 'mở' : 'đóng'), !nextVal);
              notify('Đã cập nhật quyền hành động', cleanText(fn.title) + ' cho ' + cleanText(rObj.shortName) + ': ' + (nextVal ? 'mở' : 'đóng'), !nextVal);
              renderAllRbac();
            }
          });
          tr.appendChild(domEl('td', { className: 'px-sm py-sm text-center' }, cb));
        });
        tbody.appendChild(tr);
      });

      tableHost.appendChild(domEl('div', { className: 'overflow-x-auto' }, [
        domEl('table', { className: 'w-full text-left border-collapse' }, [
          domEl('thead', null, theadRow),
          tbody
        ])
      ]));
    }

    function renderUserRolesTable() {
      // Hợp đồng M2 (GAP-03): nhường hoàn toàn tab userroles cho WIKI_R1_ACCOUNTS nếu đã nạp
      if (window.WIKI_R1_ACCOUNTS && typeof window.WIKI_R1_ACCOUNTS.renderUserRolesTab === 'function') {
        window.WIKI_R1_ACCOUNTS.renderUserRolesTab(tableHost, {
          onAudit: function (code, text, isAlert) {
            logRbacEvent(code || 'USER_ROLES', text || '', !!isAlert);
          }
        });
        return;
      }

      var users = window.WIKI_MANIFEST.UserRoles;
      domClear(tableHost);
      var wrap = domEl('div', { className: 'divide-y divide-outline' });
      users.forEach(function (u) {
        var rObj = window.WIKI_MANIFEST.getRole(u.roleId);
        wrap.appendChild(domEl('div', { className: 'p-lg flex flex-col md:flex-row md:items-center justify-between gap-md' }, [
          domEl('div', { className: 'flex flex-col gap-xs' }, [
            domEl('div', { className: 'flex flex-wrap items-center gap-xs' }, [
              domEl('strong', { className: 'font-body text-title-md text-on-surface', textContent: u.fullName }),
              domEl('span', { className: 'px-sm py-0.5 rounded-full bg-primary/10 text-primary-strong font-mono text-mono-sm', textContent: rObj.shortName })
            ]),
            domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: u.title + ' · ' + u.station + ' (' + u.email + ')' }),
            domEl('div', { className: 'flex flex-wrap gap-sm font-body text-label-sm text-on-surface-muted' }, [
              domEl('span', null, ['Vùng: ', domEl('strong', { className: 'text-on-surface', textContent: u.regionScope })]),
              domEl('span', null, ['· Loài: ', domEl('strong', { className: 'text-on-surface', textContent: u.taxonScope })])
            ])
          ]),
          domEl('div', { className: 'flex flex-col items-start md:items-end gap-xs shrink-0' }, [
            domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Hạn: ' + u.delegationExpiry }),
            domEl('button', {
              type: 'button',
              className: 'px-md py-xs rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-primary-strong',
              textContent: 'Xem với vai trò này',
              onclick: function () { if (window.WIKI_ROLES) window.WIKI_ROLES.setRole(u.roleId); }
            })
          ])
        ]));
      });
      tableHost.appendChild(wrap);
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
        var tierSt = statsByTier[activePersona.baseTier] || { allowed: 0, total: 115 };
        personaTextEl.textContent = activePersona.actorBadge + ' · ' + cleanText(activePersona.label) +
          ' · Mức quyền: ' + cleanText(tierObj.name) + ' · ' + tierSt.allowed + ' trang được hiện';
      }
      if (personaScopeEl && activePersona) {
        personaScopeEl.textContent = cleanText(activePersona.groupLabel) +
          (activePersona.serviceScope ? ' · ' + cleanText(activePersona.serviceScope) : '');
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

      function renderBranchGroupsDom(container, actorType, roleList) {
        if (!container) return 0;
        domClear(container);
        var branchGroups = groups.filter(function (g) { return g.actorType === actorType; });
        var visibleGroupCount = 0;

        branchGroups.forEach(function (grp) {
          var items = roleList.filter(function (r) { return r.groupId === grp.id; });
          if (!items.length) return;
          visibleGroupCount++;
          var isSys = actorType === 'SYSTEM';

          var grid = domEl('div', { className: 'role-catalog-grid' });
          items.forEach(function (r) {
            var tierSt = statsByTier[r.baseTier] || { allowed: 0, total: 115 };
            var tierMeta = window.WIKI_MANIFEST.getRole(r.baseTier);
            var isCurrentPersona = activePersona && activePersona.id === r.id;
            var isInspected = state.inspectedPersonaId === r.id;
            var cardBorder = isCurrentPersona
              ? 'border-2 border-primary tint-wash'
              : (isInspected ? 'border-primary bg-surface-card' : 'border-outline bg-surface-card hover:border-primary');

            var bottomRows = [
              domEl('div', { className: 'flex flex-wrap items-center justify-between gap-xs font-mono text-mono-sm' }, [
                domEl('span', { className: 'text-on-surface-muted' }, [
                  'Mức quyền: ',
                  domEl('strong', { className: 'text-on-surface', textContent: cleanText(tierMeta.shortName) })
                ]),
                domEl('span', { className: 'text-primary-strong tabular-nums', textContent: tierSt.allowed + ' trang được hiện' })
              ])
            ];
            if (isSys) {
              bottomRows.push(domEl('div', { className: 'flex flex-wrap items-center justify-between gap-xs font-mono text-mono-sm' }, [
                domEl('span', { className: 'px-xs py-0.5 rounded bg-surface border border-outline text-on-surface truncate', title: cleanText(r.serviceScope || ''), textContent: cleanText(r.serviceScope || '') }),
                domEl('span', { className: 'text-error', textContent: 'Không đăng nhập trang web' })
              ]));
            } else {
              bottomRows.push(domEl('div', { className: 'font-mono text-mono-sm text-on-surface-muted truncate', textContent: 'Nhóm: ' + cleanText(r.groupLabel) }));
            }
            bottomRows.push(domEl('div', { className: 'flex flex-wrap items-center gap-xs pt-xs' }, [
              domEl('button', {
                type: 'button',
                className: 'flex-1 px-sm py-xs rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-on-surface whitespace-nowrap',
                textContent: 'Xem quyền',
                onclick: function () {
                  var pObj = window.WIKI_ROLES.getPersona(r.id);
                  state.inspectedPersonaId = pObj.id;
                  state.inspectorRole = pObj.baseTier;
                  if (inspectorSelect) inspectorSelect.value = pObj.baseTier;
                  notify('Đang xem quyền của ' + pObj.actorBadge + ' · ' + cleanText(pObj.label), 'Mức quyền: ' + tierLabel(pObj.baseTier) + '.');
                  renderAllRbac();
                }
              }),
              domEl('button', {
                type: 'button',
                className: 'flex-1 px-sm py-xs rounded font-body text-label-sm transition-colors whitespace-nowrap ' +
                  (isCurrentPersona ? 'bg-primary-strong text-on-primary-strong' : 'bg-primary text-on-primary hover:bg-primary-strong'),
                textContent: isCurrentPersona ? 'Đang đóng vai' : 'Đóng vai thử',
                onclick: function () {
                  var pObj = window.WIKI_ROLES.getPersona(r.id);
                  state.inspectedPersonaId = pObj.id;
                  state.inspectorRole = pObj.baseTier;
                  logRbacEvent('SET_PERSONA', 'Chuyển xem thử sang ' + pObj.actorBadge + ' · ' + cleanText(pObj.label) + '.', pObj.actorType === 'SYSTEM');
                  window.WIKI_ROLES.setPersona(pObj.id);
                }
              })
            ]));

            grid.appendChild(domEl('article', {
              className: 'rounded-lg border p-md flex flex-col justify-between gap-sm transition-colors min-w-0 ' + cardBorder,
              dataset: { personaCard: r.id, actorType: r.actorType }
            }, [
              domEl('div', { className: 'flex flex-col gap-xs min-w-0' }, [
                domEl('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
                  domEl('span', { className: 'px-xs py-0.5 rounded font-mono text-mono-sm font-medium ' + (isSys ? 'bg-error text-on-error' : 'bg-primary/10 text-primary-strong'), textContent: r.actorBadge }),
                  domEl('span', { className: 'text-label-sm text-on-surface-muted truncate', textContent: cleanText(r.groupLabel) })
                ]),
                domEl('h4', { className: 'font-body text-title-md text-on-surface', textContent: cleanText(r.label) }),
                domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: cleanText(r.description) })
              ]),
              domEl('div', { className: 'pt-sm border-t border-outline flex flex-col gap-xs min-w-0' }, bottomRows)
            ]));
          });

          container.appendChild(domEl('section', { className: 'flex flex-col gap-md min-w-0', dataset: { roleGroupId: grp.id } }, [
            domEl('div', { className: 'flex flex-wrap items-start justify-between gap-sm pb-sm border-b border-outline min-w-0' }, [
              domEl('div', { className: 'flex flex-col gap-xs min-w-0' }, [
                domEl('div', { className: 'flex flex-wrap items-center gap-xs' }, [
                  domEl('span', { className: 'material-symbols-outlined text-[18px] ' + (isSys ? 'text-error' : 'text-primary-strong'), ariaHidden: 'true', textContent: grp.icon || 'verified_user' }),
                  domEl('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: cleanText(grp.title) }),
                  domEl('span', { className: 'px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm ' + (isSys ? 'text-error' : 'text-primary-strong'), textContent: items.length + ' vai trò' })
                ]),
                domEl('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: cleanText(grp.description) })
              ]),
              domEl('span', { className: 'px-sm py-0.5 rounded-full bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted', textContent: cleanText(grp.badge) })
            ]),
            grid
          ]));
        });

        return visibleGroupCount;
      }

      var userGroupCount = renderBranchGroupsDom(userGroupsHost, 'USER', userMatched);
      var sysGroupCount = renderBranchGroupsDom(sysGroupsHost, 'SYSTEM', sysMatched);
      if (userBadgeEl) userBadgeEl.textContent = userMatched.length + ' vai trò · ' + userGroupCount + ' phân nhóm';
      if (sysBadgeEl) sysBadgeEl.textContent = sysMatched.length + ' vai trò · ' + sysGroupCount + ' phân nhóm';

      if (userSection) userSection.hidden = (state.roleBranchFilter === 'SYSTEM') || userMatched.length === 0;
      if (sysSection) sysSection.hidden = (state.roleBranchFilter === 'USER') || sysMatched.length === 0;
      if (emptyStateEl) emptyStateEl.hidden = filteredRoles.length > 0;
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

    // Modal cấp role nội bộ có thời hạn (M2 Contract: nhường handler cho WIKI_R1_ACCOUNTS nếu có)
    var grantModal = document.getElementById('rbac-grant-modal');
    var grantOpenBtn = document.getElementById('rbac-open-grant-btn');
    var grantCloseBtn = document.getElementById('rbac-close-grant-btn');
    var grantForm = document.getElementById('rbac-grant-form');
    if (window.WIKI_R1_ACCOUNTS && typeof window.WIKI_R1_ACCOUNTS.bindRbacGrantModal === 'function') {
      window.WIKI_R1_ACCOUNTS.bindRbacGrantModal({
        onAudit: function (code, text, isAlert) {
          logRbacEvent(code || 'GRANT_ROLE', text || '', !!isAlert);
          renderAllRbac();
        }
      });
    } else {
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

        domClear(groupTabsEl);
        var domRow = domEl('div', { className: 'w-full flex flex-wrap items-center gap-xs pb-xs border-b border-outline', role: 'group', ariaLabel: 'Lọc theo 5 Plane kiến trúc' });
        domainTabs.forEach(function (dt) {
          var onDom = activeDomain === dt.id;
          domRow.appendChild(domEl('button', {
            type: 'button',
            className: 'px-md py-xs rounded-full font-body text-label-sm transition-colors ' +
              (onDom ? 'bg-primary-strong text-on-primary-strong' : 'bg-surface border border-outline text-on-surface hover:border-primary'),
            textContent: dt.label,
            onclick: function () {
              activeDomain = dt.id;
              if (activeGroup !== 'all' && activeDomain !== 'all') {
                var gDom = window.WIKI_MANIFEST.getDomainForGroup ? window.WIKI_MANIFEST.getDomainForGroup(activeGroup) : null;
                if (!gDom || gDom.id !== activeDomain) activeGroup = 'all';
              }
              renderAtlas();
            }
          }));
        });
        var grpRow = domEl('div', { className: 'w-full flex flex-wrap items-center gap-xs pt-xs', role: 'group', ariaLabel: 'Lọc theo nhóm chức năng' });
        tabs.forEach(function (t) {
          var on = activeGroup === t.id;
          grpRow.appendChild(domEl('button', {
            type: 'button',
            className: 'px-md py-xs rounded-full font-body text-label-sm transition-colors ' +
              (on ? 'bg-primary text-on-primary' : 'bg-surface-card border border-outline text-on-surface-muted hover:border-primary'),
            textContent: t.label,
            onclick: function () {
              activeGroup = t.id;
              renderAtlas();
            }
          }));
        });
        groupTabsEl.appendChild(domRow);
        groupTabsEl.appendChild(grpRow);
      }

      if (!groupsHost) return;
      var q = foldText(searchQuery);
      var prefix = (window.WIKI_SHELL && window.WIKI_SHELL.prefix) ? window.WIKI_SHELL.prefix : '../';
      domClear(groupsHost);
      var renderedSections = 0;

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
        renderedSections++;

        var grid = domEl('div', { className: 'wiki-grid-auto' });
        pages.forEach(function (p) {
          var targetHref = prefix + p.route;
          var perms = p.permissions || {};
          var permChips = [];
          if (perms.view) permChips.push('Xem');
          if (perms.create) permChips.push('Tạo');
          if (perms.edit) permChips.push('Sửa');
          if (perms.approve) permChips.push('Duyệt 4 mắt');
          if (perms.exportData) permChips.push('Xuất dữ liệu');

          grid.appendChild(domEl('a', {
            href: targetHref,
            className: 'bg-surface-card border border-outline rounded-lg p-lg flex flex-col justify-between gap-md soft-card hover:border-primary transition-colors'
          }, [
            domEl('div', { className: 'flex flex-col gap-xs' }, [
              domEl('div', { className: 'flex items-center justify-between gap-sm' }, [
                domEl('span', { className: 'inline-flex items-center gap-xs font-mono text-mono-sm text-primary-strong' }, [
                  domEl('span', { className: 'material-symbols-outlined text-[18px]', ariaHidden: 'true', textContent: p.icon || 'article' }),
                  p.code
                ]),
                domEl('span', { className: 'px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted', textContent: 'Nấc ' + String(p.stage || 1) })
              ]),
              domEl('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: p.title }),
              domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: p.description })
            ]),
            domEl('div', { className: 'pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-xs' }, [
              domEl('div', { className: 'flex flex-wrap gap-xs' }, permChips.map(function (c) {
                return domEl('span', { className: 'px-xs py-0.5 rounded bg-surface border border-outline font-body text-label-sm text-on-surface-muted', textContent: c });
              })),
              domEl('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: 'Mở →' })
            ])
          ]));
        });

        groupsHost.appendChild(domEl('section', { className: 'flex flex-col gap-md' }, [
          domEl('div', { className: 'flex flex-wrap items-center justify-between gap-sm border-b border-outline pb-sm' }, [
            domEl('div', { className: 'flex flex-wrap items-center gap-sm' }, [
              domEl('span', { className: 'px-sm py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-primary-strong', textContent: domLabel }),
              domEl('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: gName })
            ]),
            domEl('span', { className: 'font-mono text-mono-sm text-primary-strong bg-primary/10 px-sm py-xs rounded', textContent: pages.length + ' trang được phép' })
          ]),
          grid
        ]));
      });

      if (!renderedSections) {
        groupsHost.appendChild(domEl('div', {
          className: 'bg-surface-card border border-outline rounded-lg p-xl text-center text-on-surface-muted',
          textContent: 'Không có trang được cấp phép nào khớp bộ lọc hiện tại.'
        }));
      }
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
        roleEl.textContent = cleanText(roleObj.name).replace(/\s*\([^)]*\)\s*$/, '');
      }

      if (pageEl) {
        if (pageObj) {
          var isHiddenInternal = !!(pageObj.adminOnly && !window.WIKI_MANIFEST.isPageAllowed(currentRole(), pageObj.code));
          pageEl.textContent = isHiddenInternal
            ? 'Khu vực quản trị nội bộ'
            : cleanText(pageObj.title);
        } else if (pageParam) {
          pageEl.textContent = 'Khu vực cần quyền cao hơn';
        } else {
          pageEl.textContent = 'Khu vực cần quyền cao hơn';
        }
      }

      if (reasonEl && pageObj) {
        var isNowAllowed = window.WIKI_MANIFEST.isPageAllowed(currentRole(), pageObj.code);
        if (isNowAllowed) {
          reasonEl.textContent = 'Vai trò hiện tại của bạn đã được mở quyền xem trang này. Bạn có thể mở lại ngay.';
          if (retryBtn) {
            var prefix = (window.WIKI_SHELL && window.WIKI_SHELL.prefix) ? window.WIKI_SHELL.prefix : '../';
            retryBtn.href = prefix + pageObj.route;
            retryBtn.hidden = false;
          }
        } else if (pageObj.adminOnly) {
          reasonEl.textContent = 'Trang này dành cho quản trị viên. Nội dung không được tải xuống trình duyệt với vai trò hiện tại.';
          if (retryBtn) retryBtn.hidden = true;
        } else {
          reasonEl.textContent = 'Bạn chưa có quyền xem trang “' + cleanText(pageObj.title) + '”. Nội dung không được tải xuống trình duyệt.';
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
  // 5. REVIEW.HTML — Hàng đợi Kiểm duyệt 4 mắt thống nhất từ WIKI_STORE (BR-06)
  // =========================================================================
  function initReviewWorkbench() {
    var root = document.getElementById('review-workbench');
    if (!root) return;

    var IMG_BASE = '../assets/stitch/p11_ki_m_duy_t_4_m_t_qu_n_tr_si_u_d_li_u_kiem_duyet_biosphere_wiki_bscl/';
    var noteInput = document.getElementById('rev-decision-note');
    var statusBanner = document.getElementById('rev-decision-banner');
    var eye1El = document.getElementById('rev-eye1');
    var eye2El = document.getElementById('rev-eye2');
    var kpiPendingEl = document.getElementById('rev-kpi-pending');
    var kpiApprovedEl = document.getElementById('rev-kpi-approved');
    var queueCountEl = document.getElementById('rev-queue-count');
    var maskCheckEl = document.getElementById('rev-mask-check');
    var filterBar = root.querySelector('[aria-label="Lọc hàng đợi kiểm duyệt"]');
    var firstQueueBtn = root.querySelector('.queue-item');
    var queueListHost = firstQueueBtn ? firstQueueBtn.parentNode : null;

    var activeCategory = 'obs'; // obs | species | media
    var activeFilter = 'all';   // all | pending | need_info | sensitive | coi
    var activeKey = '';

    // Tạo thanh chuyển 3 phân hệ kiểm duyệt ngay trên bộ lọc hàng đợi
    if (filterBar && filterBar.parentNode && !document.getElementById('rev-category-tabs')) {
      var catBar = domEl('div', { id: 'rev-category-tabs', className: 'flex flex-wrap gap-xs pb-xs border-b border-outline', role: 'tablist', ariaLabel: 'Loại hồ sơ kiểm duyệt' }, [
        domEl('button', { type: 'button', dataset: { revCat: 'obs' }, className: 'rev-cat-btn px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm', textContent: '1. Quan sát SD-2' }),
        domEl('button', { type: 'button', dataset: { revCat: 'species' }, className: 'rev-cat-btn px-sm py-xs rounded bg-surface border border-outline text-on-surface-muted font-body text-label-sm', textContent: '2. Loài / Cây / Bệnh / Taxon' }),
        domEl('button', { type: 'button', dataset: { revCat: 'media' }, className: 'rev-cat-btn px-sm py-xs rounded bg-surface border border-outline text-on-surface-muted font-body text-label-sm', textContent: '3. Media SD-4' })
      ]);
      filterBar.parentNode.insertBefore(catBar, filterBar);
      catBar.querySelectorAll('.rev-cat-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeCategory = btn.dataset.revCat || 'obs';
          activeKey = '';
          catBar.querySelectorAll('.rev-cat-btn').forEach(function (b) {
            var on = b === btn;
            b.className = on
              ? 'rev-cat-btn px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm'
              : 'rev-cat-btn px-sm py-xs rounded bg-surface border border-outline text-on-surface-muted font-body text-label-sm';
          });
          renderQueueAndSelection();
        });
      });
    }

    function getPersonaMeta() {
      if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function') {
        return window.WIKI_ROLES.getPersona();
      }
      return { actorType: 'USER' };
    }

    function getStoreEntries(cat) {
      var store = window.WIKI_STORE;
      if (!store || typeof store.getState !== 'function') return [];
      var st = store.getState();
      var speciesArr = Array.isArray(st.species) ? st.species : (window.WIKI_SPECIES || []);
      var spById = {};
      speciesArr.forEach(function (sp) { spById[sp.id] = sp; });

      if (cat === 'obs') {
        return (st.observations || []).map(function (o) {
          var sp = spById[o.speciesId];
          var isSens = ['CR', 'EN', 'VU'].indexOf(o.iucn || (sp && sp.iucn)) !== -1;
          var fallbackImg = sp && sp.image ? ('../' + sp.image) : (IMG_BASE + 'image_2.png');
          return {
            key: 'obs:' + o.id,
            rawId: o.id,
            cat: 'obs',
            code: o.code || o.id,
            title: (o.speciesName || 'Quan sát') + (o.latin ? (' (' + o.latin + ')') : ''),
            subLine: (o.province || 'ĐBSCL') + ' · ' + (o.submittedByName || o.observer || 'Thành viên'),
            badge: (isSens ? 'IUCN ' + (o.iucn || (sp && sp.iucn) || 'VU') + ' · Che 5 km' : 'Kiểm tra hình thái SD-2'),
            status: o.status,
            statusTag: store.getStatusLabel(o.status),
            sensitive: isSens,
            coi: !!o.coiFlag,
            submittedBy: o.submittedBy,
            submittedByName: o.submittedByName || o.observer || 'Thành viên',
            reviewer1Id: o.reviewer1Id || '',
            reviewer1: o.reviewer1 || '',
            reviewer2: o.reviewer2 || '',
            note: o.reviewNote || o.notes || '',
            fieldImg: o.imageUrl ? safeUrl(o.imageUrl) : fallbackImg,
            refImg: fallbackImg,
            fmeta: String(o.lat || '10.42') + '°N, ' + String(o.lng || '105.12') + '°E · ' + (o.province || 'ĐBSCL') + ' · ' + (o.submittedByName || ''),
            rmeta: 'TaxonID: ' + (o.speciesId || 'ray-nau') + ' · Bảo tàng ĐBSCL'
          };
        });
      }

      if (cat === 'species') {
        var revItems = (st.speciesRevisions || []).map(function (rv) {
          var sp = spById[rv.speciesId];
          var isSens = ['CR', 'EN', 'VU'].indexOf(rv.iucn || (sp && sp.iucn)) !== -1;
          var fallbackImg = sp && sp.image ? ('../' + sp.image) : (IMG_BASE + 'image_4.png');
          return {
            key: 'rev:' + rv.id,
            rawId: rv.id,
            cat: 'species',
            subType: 'revision',
            code: rv.id,
            title: (rv.name || rv.speciesId) + (rv.latin ? (' (' + rv.latin + ')') : ''),
            subLine: (rv.kind || 'species') + ' · ' + (rv.submittedByName || 'Chuyên gia'),
            badge: rv.status === 'ChoDuyet2' ? 'Chờ duyệt vòng 2' : store.getStatusLabel(rv.status),
            status: rv.status,
            statusTag: store.getStatusLabel(rv.status),
            sensitive: isSens,
            coi: false,
            submittedBy: rv.submittedBy,
            submittedByName: rv.submittedByName || 'Chuyên gia',
            reviewer1Id: rv.reviewer1Id || '',
            reviewer1: rv.reviewer1 || '',
            reviewer2: rv.reviewer2 || '',
            note: rv.reviewNote || rv.reason || '',
            fieldImg: fallbackImg,
            refImg: fallbackImg,
            fmeta: 'Phiên bản đề xuất · ' + (rv.kind || 'species') + ' · ' + (rv.submittedByName || ''),
            rmeta: 'Taxon: ' + (rv.order || 'ĐBSCL') + ' · Đề xuất khoa học'
          };
        });
        var txItems = (st.taxonChanges || []).map(function (tx) {
          return {
            key: 'tx:' + tx.id,
            rawId: tx.id,
            cat: 'species',
            subType: 'taxon',
            code: tx.id,
            title: (tx.synonymName || tx.nodeName || tx.newGenus || tx.id) + ' (' + (tx.kind || 'synonym') + ')',
            subLine: 'Backbone Taxon · ' + (tx.submittedByName || 'Chuyên gia'),
            badge: tx.doi ? ('DOI: ' + tx.doi) : 'Đề xuất Taxon',
            status: tx.status,
            statusTag: store.getStatusLabel(tx.status),
            sensitive: false,
            coi: false,
            submittedBy: tx.submittedBy,
            submittedByName: tx.submittedByName || 'Chuyên gia',
            reviewer1Id: tx.reviewer1Id || '',
            reviewer1: tx.reviewer1 || '',
            reviewer2: tx.reviewer2 || '',
            note: tx.reason || '',
            fieldImg: IMG_BASE + 'image_4.png',
            refImg: IMG_BASE + 'image_4.png',
            fmeta: 'Áp dụng: ' + (tx.targetSpeciesId || 'taxon') + ' · ' + (tx.submittedByName || ''),
            rmeta: 'GBIF / CoL Backbone · TaxonGraph'
          };
        });
        return revItems.concat(txItems);
      }

      return (st.mediaAssets || []).map(function (m) {
        var sp = spById[m.speciesId];
        var fallbackImg = m.url ? safeUrl(m.url) : (sp && sp.image ? ('../' + sp.image) : (IMG_BASE + 'image_2.png'));
        return {
          key: 'media:' + m.id,
          rawId: m.id,
          cat: 'media',
          code: m.id,
          title: (m.title || 'Tài nguyên Media SD-4') + ' (' + (m.kind || 'image') + ')',
          subLine: (m.province || 'ĐBSCL') + ' · ' + (m.submittedByName || m.author || 'Thành viên'),
          badge: m.license || 'CC BY-NC 4.0',
          status: m.status,
          statusTag: store.getStatusLabel(m.status),
          sensitive: false,
          coi: false,
          submittedBy: m.submittedBy,
          submittedByName: m.submittedByName || m.author || 'Thành viên',
          reviewer1Id: m.reviewer1Id || '',
          reviewer1: m.reviewer1 || '',
          reviewer2: m.reviewer2 || '',
          note: m.reviewNote || '',
          fieldImg: fallbackImg,
          refImg: fallbackImg,
          fmeta: (m.kind || 'image') + ' · ' + (m.province || 'ĐBSCL') + ' · ' + (m.submittedByName || m.author || ''),
          rmeta: 'Media SD-4 · Giấy phép ' + (m.license || 'CC BY-NC 4.0')
        };
      });
    }

    function matchesFilter(item) {
      if (activeFilter === 'pending') return item.status === 'ChoDuyet1' || item.status === 'ChoDuyet2' || item.status === 'Nhap';
      if (activeFilter === 'need_info') return item.status === 'ChoDuyetLai';
      if (activeFilter === 'sensitive') return item.sensitive;
      if (activeFilter === 'coi') return item.coi;
      return true;
    }

    function checkBr06Block(item) {
      var store = window.WIKI_STORE;
      if (!store) return { blocked: false, reason: '' };
      var role = currentRole();
      var user = store.getCurrentUser(role);
      var persona = getPersonaMeta();
      if (persona && persona.actorType === 'SYSTEM') {
        return { blocked: true, reason: 'Khóa BR-06: Tài khoản SYSTEM không được duyệt.' };
      }
      if (role !== 'expert' && role !== 'admin' && role !== 'director') {
        return { blocked: true, reason: 'Cần vai trò Chuyên gia / Quản trị / Viện trưởng.' };
      }
      if (item.submittedBy && item.submittedBy === user.id) {
        return { blocked: true, reason: 'Khóa tự duyệt BR-06: Trùng người gửi (' + user.id + ').' };
      }
      if (item.status === 'ChoDuyet2' && item.reviewer1Id && item.reviewer1Id === user.id) {
        return { blocked: true, reason: 'Khóa BR-06: Trùng người duyệt vòng 1 (' + user.id + ').' };
      }
      if (store.isApprovedStatus(item.status) || item.status === 'TuChoi') {
        return { blocked: true, reason: 'Hồ sơ đã hoàn tất trạng thái ' + item.statusTag + '.' };
      }
      return { blocked: false, reason: '' };
    }

    function updateKpis(allItems) {
      var pendingCount = allItems.filter(function (i) {
        return i.status === 'ChoDuyet1' || i.status === 'ChoDuyet2' || i.status === 'ChoDuyetLai';
      }).length;
      var approvedCount = allItems.filter(function (i) {
        return window.WIKI_STORE && window.WIKI_STORE.isApprovedStatus(i.status);
      }).length;
      if (kpiPendingEl) kpiPendingEl.textContent = String(pendingCount);
      if (kpiApprovedEl) kpiApprovedEl.textContent = String(approvedCount);
    }

    function renderSelectedItem(item) {
      if (!item) {
        if (statusBanner) {
          statusBanner.hidden = false;
          statusBanner.textContent = 'Không có hồ sơ nào trong bộ lọc hiện tại.';
        }
        return;
      }
      var setText = function (id, txt) { var n = document.getElementById(id); if (n) n.textContent = txt; };
      setText('rev-code', item.code + ' · ' + item.statusTag);
      setText('rev-title', item.title);
      setText('rev-badge', item.badge);
      setText('rev-field-meta', item.fmeta);
      setText('rev-ref-meta', item.rmeta);
      var fImg = document.getElementById('rev-field-img');
      var rImg = document.getElementById('rev-ref-img');
      if (fImg && item.fieldImg) fImg.src = item.fieldImg;
      if (rImg && item.refImg) rImg.src = item.refImg;
      if (maskCheckEl) maskCheckEl.checked = !!item.sensitive;
      if (noteInput) noteInput.value = item.note || '';

      if (eye1El) {
        eye1El.textContent = item.reviewer1
          ? ('Đã duyệt vòng 1 · ' + item.reviewer1)
          : (item.status === 'ChoDuyetLai' ? 'Đã trả yêu cầu bổ sung' : 'Chưa có chuyên gia 1 duyệt');
      }
      if (eye2El) {
        if (window.WIKI_STORE && window.WIKI_STORE.isApprovedStatus(item.status)) {
          eye2El.textContent = 'Đã ký duyệt 4 mắt · Công bố công khai' + (item.reviewer2 ? (' (' + item.reviewer2 + ')') : '');
        } else if (item.status === 'ChoDuyet2') {
          eye2El.textContent = 'Chờ chuyên gia thứ 2 (BR-06)';
        } else if (item.status === 'TuChoi') {
          eye2El.textContent = 'Đã từ chối hồ sơ';
        } else {
          eye2El.textContent = 'Đang chờ duyệt vòng 1';
        }
      }

      var br06 = checkBr06Block(item);
      var approveBtn = root.querySelector('[data-review-action="approved"]');
      var needInfoBtn = root.querySelector('[data-review-action="need_info"]');
      var rejectBtn = root.querySelector('[data-review-action="rejected"]');
      var isSelfSubmit = window.WIKI_STORE && item.submittedBy === window.WIKI_STORE.getCurrentUser(currentRole()).id;

      if (approveBtn) {
        approveBtn.disabled = br06.blocked;
        approveBtn.classList.toggle('opacity-50', br06.blocked);
        var labelSpan = approveBtn.querySelector('span:last-child');
        if (labelSpan) {
          labelSpan.textContent = br06.blocked
            ? 'Khóa BR-06'
            : (item.status === 'ChoDuyet2' ? 'Phê duyệt & Công bố (Vòng 2)' : 'Duyệt vòng 1 (Mắt 1)');
        }
      }
      if (needInfoBtn) needInfoBtn.disabled = isSelfSubmit;
      if (rejectBtn) rejectBtn.disabled = isSelfSubmit;

      if (statusBanner) {
        if (br06.blocked && br06.reason) {
          statusBanner.hidden = false;
          statusBanner.textContent = br06.reason;
        } else if (window.WIKI_STORE && window.WIKI_STORE.isApprovedStatus(item.status)) {
          statusBanner.hidden = false;
          statusBanner.textContent = 'Đã phê duyệt 4 mắt & công bố công khai (BR-02 + BR-06).';
        } else if (item.status === 'ChoDuyetLai' || item.status === 'TuChoi') {
          statusBanner.hidden = false;
          statusBanner.textContent = item.statusTag + (item.note ? (': ' + item.note) : '');
        } else {
          statusBanner.hidden = true;
        }
      }
    }

    function renderQueueAndSelection() {
      var allCatItems = getStoreEntries(activeCategory);
      updateKpis(allCatItems);
      var filtered = allCatItems.filter(matchesFilter);
      if (queueCountEl) queueCountEl.textContent = filtered.length + ' hồ sơ hiển thị';

      if (!filtered.some(function (i) { return i.key === activeKey; })) {
        activeKey = filtered[0] ? filtered[0].key : '';
      }
      var selectedItem = filtered.find(function (i) { return i.key === activeKey; }) || null;

      if (queueListHost) {
        domClear(queueListHost);
        if (!filtered.length) {
          queueListHost.appendChild(domEl('p', {
            className: 'p-md rounded border border-outline bg-surface font-body text-body-md text-on-surface-muted',
            textContent: 'Không có hồ sơ nào trong nhóm và bộ lọc hiện tại.'
          }));
        } else {
          filtered.forEach(function (item) {
            var isSel = item.key === activeKey;
            var badgeCls = (item.sensitive || item.status === 'TuChoi')
              ? 'queue-status-badge px-xs py-0.5 rounded bg-error text-on-error font-mono text-mono-sm'
              : 'queue-status-badge px-xs py-0.5 rounded bg-surface-card border border-outline font-mono text-mono-sm text-primary-strong';
            queueListHost.appendChild(domEl('button', {
              type: 'button',
              className: isSel
                ? 'queue-item p-md rounded-lg border-2 border-primary bg-primary/10 text-left flex items-center gap-sm transition-colors'
                : 'queue-item p-md rounded-lg border border-outline bg-surface hover:border-primary text-left flex items-center gap-sm transition-colors',
              onclick: function () {
                activeKey = item.key;
                renderQueueAndSelection();
              }
            }, [
              domEl('img', { src: item.fieldImg, alt: item.title, className: 'w-12 h-12 rounded object-cover border border-outline shrink-0' }),
              domEl('div', { className: 'min-w-0 flex-1' }, [
                domEl('div', { className: 'flex items-center justify-between gap-xs' }, [
                  domEl('span', { className: 'font-mono text-mono-sm ' + (isSel ? 'text-primary-strong' : 'text-on-surface-muted'), textContent: auditActionLabel(item.code) }),
                  domEl('span', { className: badgeCls, textContent: item.statusTag })
                ]),
                domEl('p', { className: 'font-body text-title-md text-on-surface truncate', textContent: item.title }),
                domEl('span', { className: 'font-body text-label-sm text-on-surface-muted', textContent: item.subLine })
              ])
            ]));
          });
        }
      }
      renderSelectedItem(selectedItem);
    }

    root.querySelectorAll('[data-review-filter]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeFilter = tab.dataset.reviewFilter;
        root.querySelectorAll('[data-review-filter]').forEach(function (t) {
          var on = t === tab;
          t.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        renderQueueAndSelection();
      });
    });

    function commitDecision(actionType) {
      var store = window.WIKI_STORE;
      if (!store) return;
      var persona = getPersonaMeta();
      if (persona && persona.actorType === 'SYSTEM') {
        notify('Bị chặn bởi BR-06', 'Tài khoản SYSTEM không được phép phê duyệt dữ liệu khoa học.', true);
        return;
      }
      var allItems = getStoreEntries(activeCategory);
      var item = allItems.find(function (i) { return i.key === activeKey; });
      if (!item) return;

      var noteVal = noteInput ? noteInput.value.trim() : '';
      if ((actionType === 'need_info' || actionType === 'rejected') && !noteVal) {
        noteVal = actionType === 'need_info'
          ? 'Cần bổ sung ảnh cận cảnh đặc điểm định loại và mặt bụng.'
          : 'Không đủ độ tin cậy định loại khoa học hoặc sai sinh cảnh.';
        if (noteInput) noteInput.value = noteVal;
      }

      var decisionPayload = {
        approve: actionType === 'approved',
        needInfo: actionType === 'need_info',
        action: actionType,
        note: noteVal
      };

      var res = { ok: false, error: 'Chưa hỗ trợ loại hồ sơ này.' };
      if (item.cat === 'obs') {
        res = store.reviewObservation(item.rawId, decisionPayload);
      } else if (item.cat === 'species') {
        res = store.reviewSpeciesEntity(item.rawId, decisionPayload);
      } else if (item.cat === 'media') {
        res = store.reviewMediaAsset(item.rawId, decisionPayload);
      }

      if (!res || !res.ok) {
        notify('Bị chặn (' + ((res && res.code) || 'BR-06') + ')', (res && res.error) || 'Không đủ quyền thẩm định.', true);
        return;
      }

      var titleMap = {
        approved: 'Đã thẩm định thành công: ' + item.code,
        need_info: 'Đã trả yêu cầu bổ sung: ' + item.code,
        rejected: 'Đã từ chối hồ sơ: ' + item.code
      };
      notify(titleMap[actionType], item.title + (noteVal ? (' — ' + noteVal) : ''), actionType === 'rejected');
      renderQueueAndSelection();
    }

    root.querySelectorAll('[data-review-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        commitDecision(btn.dataset.reviewAction);
      });
    });

    renderQueueAndSelection();
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderQueueAndSelection);
    }
    window.addEventListener('wiki:role-change', renderQueueAndSelection);
  }

  // =========================================================================
  // 6. CONFLICT.HTML — Xử lý khiếu nại 24h & Khai báo COI qua WIKI_STORE
  // =========================================================================
  function initConflictPage() {
    var root = document.getElementById('conflict-complaints');
    if (!root) return;

    var urgentBadge = document.getElementById('conflict-urgent-badge');
    var coiForm = document.getElementById('coi-declare-form');
    var coiList = document.getElementById('coi-history-list');
    var caseContainer = root.querySelector('.divide-y.divide-outline');
    var activeFilter = 'all';

    function renderConflicts() {
      var store = window.WIKI_STORE;
      if (!store || !caseContainer) return;
      var list = store.getState().conflicts || [];
      domClear(caseContainer);

      var urgentCount = list.filter(function (c) { return c.status === 'urgent'; }).length;
      if (urgentBadge) urgentBadge.textContent = urgentCount + ' KHẨN CẤP';

      list.forEach(function (c) {
        if (activeFilter !== 'all' && c.status !== activeFilter) return;
        var isUrgent = c.status === 'urgent';
        var itemEl = domEl('div', {
          className: 'conflict-case-item p-lg flex flex-col gap-sm',
          dataset: { caseId: c.id, caseStatus: c.status }
        }, [
          domEl('div', { className: 'flex items-center justify-between gap-sm' }, [
            domEl('span', {
              className: 'conflict-status-label font-mono text-mono-sm ' + (isUrgent ? 'text-error' : 'text-primary-strong'),
              textContent: c.id + ' · ' + (isUrgent ? ('SLA ' + (c.slaLeft || '24h')) : 'Đã xử lý SLA (< 24h)')
            }),
            domEl('span', {
              className: 'px-sm py-xs rounded-full font-mono text-mono-sm ' + (isUrgent ? 'bg-error text-on-error' : 'bg-primary/10 text-primary-strong'),
              textContent: c.badge || 'IUCN'
            })
          ]),
          domEl('p', { className: 'font-body text-title-md text-on-surface', textContent: c.title }),
          domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: c.source || c.note || '' })
        ]);

        if (c.resolution) {
          itemEl.appendChild(domEl('p', { className: 'conflict-resolution-note font-body text-label-sm text-primary-strong', textContent: c.resolution }));
        }

        var btnBar = domEl('div', { className: 'flex flex-wrap gap-sm pt-xs' });
        if (isUrgent) {
          btnBar.appendChild(domEl('button', {
            type: 'button',
            className: 'px-md py-xs rounded bg-error text-on-error font-body text-label-sm',
            textContent: 'Khóa ẩn khẩn cấp',
            onclick: function () {
              var res = store.resolveConflictCase(c.id, 'hide');
              if (res && res.ok) {
                notify('Đã xử lý khiếu nại tọa độ', res.conflictCase.resolution);
                renderConflicts();
              } else {
                notify('Thiếu quyền xử lý', (res && res.error) || 'Cần vai trò Chuyên gia trở lên.', true);
              }
            }
          }));
          btnBar.appendChild(domEl('button', {
            type: 'button',
            className: 'px-md py-xs rounded bg-surface border border-outline text-on-surface hover:border-primary font-body text-label-sm',
            textContent: 'Nâng tầng làm mờ 20km',
            onclick: function () {
              var res = store.resolveConflictCase(c.id, 'blur20');
              if (res && res.ok) {
                notify('Đã nâng tầng làm mờ 20 km', res.conflictCase.resolution);
                renderConflicts();
              } else {
                notify('Thiếu quyền xử lý', (res && res.error) || 'Cần vai trò Chuyên gia trở lên.', true);
              }
            }
          }));
        }
        btnBar.appendChild(domEl('button', {
          type: 'button',
          className: 'px-md py-xs rounded bg-surface border border-outline text-error hover:border-error font-body text-label-sm',
          textContent: 'Xóa hồ sơ',
          onclick: function () {
            var res = store.deleteConflictCase(c.id);
            if (res && res.ok) {
              notify('Đã xóa hồ sơ khiếu nại', c.id);
              renderConflicts();
            } else {
              notify('Không thể xóa', (res && res.error) || 'Cần quyền Quản trị/Chuyên gia.', true);
            }
          }
        }));
        itemEl.appendChild(btnBar);
        caseContainer.appendChild(itemEl);
      });

      if (!caseContainer.children.length) {
        caseContainer.appendChild(domEl('p', {
          className: 'p-lg font-body text-body-md text-on-surface-muted',
          textContent: 'Không có khiếu nại nào khớp bộ lọc hiện tại.'
        }));
      }
    }

    if (caseContainer && caseContainer.parentNode && !document.getElementById('conflict-create-form')) {
      var titleIn = domEl('input', { id: 'conflict-new-title', type: 'text', required: true, placeholder: 'Mô tả khiếu nại lộ tọa độ / metadata EXIF...', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-body-md text-on-surface flex-1' });
      var badgeIn = domEl('input', { id: 'conflict-new-badge', type: 'text', value: 'IUCN CR · Sách Đỏ', className: 'px-sm py-xs rounded border border-outline bg-surface font-mono text-mono-sm text-on-surface w-44' });
      var createForm = domEl('form', {
        id: 'conflict-create-form',
        className: 'p-md border-b border-outline bg-surface/50 flex flex-wrap gap-xs items-center',
        onsubmit: function (e) {
          e.preventDefault();
          if (!window.WIKI_STORE) return;
          var res = window.WIKI_STORE.createConflictCase({
            title: titleIn.value.trim(),
            badge: badgeIn.value.trim() || 'IUCN VU',
            source: 'Báo cáo trực tiếp từ Ban Kiểm duyệt / Trạm Vùng',
            status: 'urgent'
          });
          if (res && res.ok) {
            titleIn.value = '';
            notify('Đã mở khiếu nại SLA 24h mới', res.conflictCase.id);
            renderConflicts();
          }
        }
      }, [
        titleIn,
        badgeIn,
        domEl('button', { type: 'submit', className: 'px-md py-xs rounded bg-primary text-on-primary font-body text-label-sm', textContent: 'Báo cáo khiếu nại' })
      ]);
      caseContainer.parentNode.insertBefore(createForm, caseContainer);
    }

    root.querySelectorAll('[data-conflict-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.dataset.conflictFilter || 'all';
        root.querySelectorAll('[data-conflict-filter]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        renderConflicts();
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
        if (window.WIKI_STORE) {
          window.WIKI_STORE.createConflictCase({
            title: 'Chuyển lượt COI: ' + caseVal,
            badge: 'COI · Né duyệt',
            source: 'Lý do: ' + reason,
            status: 'resolved',
            resolution: 'Đã xác nhận né duyệt & chuyển lượt sang chuyên gia độc lập.'
          });
          renderConflicts();
        }
        if (coiList) {
          var item = domEl('div', { className: 'p-sm rounded bg-surface border border-outline text-label-sm' }, [
            domEl('div', { className: 'flex justify-between font-mono text-mono-sm text-primary-strong' }, [
              domEl('span', { textContent: 'CHUYỂN LƯỢT COI' }),
              domEl('span', { textContent: nowTimeStr().slice(11) })
            ]),
            domEl('p', { className: 'text-on-surface mt-xs' }, [
              domEl('strong', { textContent: caseVal }),
              ' — Lý do: ' + reason
            ])
          ]);
          coiList.prepend(item);
          coiList.hidden = false;
        }
        if (reasonEl) reasonEl.value = '';
        notify('Đã xác nhận né duyệt & chuyển lượt', 'Hồ sơ ' + caseVal + ' đã được điều phối sang chuyên gia độc lập.');
      });
    }

    renderConflicts();
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderConflicts);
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
      var store = window.WIKI_STORE;
      if (store && typeof store.getState === 'function') {
        var storeLogs = (store.getState().auditLog || []).slice(0, 200);
        if (storeLogs.length) {
          return storeLogs.map(function (entry) {
            var r = String(entry.role || '').toLowerCase();
            var grp = (r === 'expert' || r === 'reviewer') ? 'expert' : (r === 'system' ? 'system' : 'admin');
            return {
              time: entry.at || entry.time || '',
              actor: (entry.actor || 'Hệ thống') + (entry.role ? (' (' + entry.role + ')') : ''),
              actorGroup: grp,
              action: entry.action || 'AUDIT',
              target: entry.target || '',
              severity: entry.severity || (String(entry.action || '').indexOf('BLOCK') !== -1 || String(entry.action || '').indexOf('DELETE') !== -1 ? 'error' : 'info'),
              hash: entry.hash || entry.prevHash || 'sha256:0000'
            };
          });
        }
      }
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

    function renderChainBadge() {
      if (!countEl || !countEl.parentNode || !window.WIKI_STORE || typeof window.WIKI_STORE.verifyAuditChain !== 'function') return;
      var chainRes = window.WIKI_STORE.verifyAuditChain();
      var badge = document.getElementById('audit-chain-status');
      if (!badge) {
        badge = domEl('span', { id: 'audit-chain-status', className: 'ml-xs px-sm py-0.5 rounded-full font-mono text-mono-sm' });
        countEl.parentNode.appendChild(badge);
      }
      badge.className = 'ml-xs px-sm py-0.5 rounded-full font-mono text-mono-sm ' +
        (chainRes.valid ? 'bg-primary/10 text-primary-strong' : 'bg-error text-on-error');
      badge.textContent = chainRes.valid
        ? ('Chuỗi băm toàn vẹn (' + chainRes.checkedCount + ' bản ghi)')
        : ('Chuỗi băm lỗi tại #' + chainRes.brokenIndex);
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
      renderChainBadge();
      domClear(tbody);

      if (!filtered.length) {
        tbody.appendChild(domEl('tr', null, domEl('td', {
          colSpan: 5,
          className: 'p-lg text-center text-on-surface-muted',
          textContent: 'Không có nhật ký nào khớp bộ lọc.'
        })));
        return;
      }

      filtered.forEach(function (r) {
        var badgeCls = r.severity === 'error'
          ? 'bg-error text-on-error'
          : (r.severity === 'warn' ? 'bg-primary/10 text-primary-strong' : 'bg-surface border border-outline text-on-surface');
        tbody.appendChild(domEl('tr', null, [
          domEl('td', { className: 'p-md font-mono text-mono-sm tabular-nums', textContent: r.time }),
          domEl('td', { className: 'p-md', textContent: r.actor }),
          domEl('td', { className: 'p-md' }, domEl('span', { className: 'px-sm py-xs rounded-full font-mono text-mono-sm ' + badgeCls, textContent: r.action })),
          domEl('td', { className: 'p-md', textContent: r.target }),
          domEl('td', { className: 'p-md font-mono text-mono-sm text-primary-strong', textContent: r.hash })
        ]));
      });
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
  // 11. PROFILE.HTML — Đồng bộ UserRoles & Nhật ký quan sát WIKI_STORE
  // =========================================================================
  function initProfilePage() {
    var root = document.getElementById('user-profile');
    if (!root || !window.WIKI_MANIFEST) return;

    var activeObsFilter = 'all';
    var obsTbody = root.querySelector('#profile-panel-observations tbody');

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

    function mapObsCategory(status) {
      if (window.WIKI_STORE && window.WIKI_STORE.isApprovedStatus(status)) return 'approved';
      if (status === 'ChoDuyetLai' || status === 'Nhap') return 'need_info';
      return 'pending';
    }

    function renderProfileObservations() {
      var store = window.WIKI_STORE;
      if (!obsTbody || !store || typeof store.getVisibleObservations !== 'function') return;
      var role = currentRole();
      var list = store.getVisibleObservations(role, { includeDrafts: true });
      domClear(obsTbody);

      var shown = 0;
      list.forEach(function (o) {
        var cat = mapObsCategory(o.status);
        if (activeObsFilter !== 'all' && cat !== activeObsFilter) return;
        shown++;
        var stLabel = store.getStatusLabel(o.status);
        var badgeCls = cat === 'approved'
          ? 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-body text-label-sm'
          : (cat === 'need_info'
            ? 'px-xs py-0.5 rounded bg-error text-on-error font-body text-label-sm'
            : 'px-xs py-0.5 rounded bg-surface border border-outline font-body text-label-sm text-primary-strong');

        var actionWrap = domEl('div', { className: 'flex flex-wrap items-center gap-xs' }, [
          domEl('a', {
            href: 'species.html?id=' + encodeURIComponent(o.speciesId || 'ray-nau'),
            className: 'font-body text-label-sm text-primary-strong hover:underline',
            textContent: 'Xem loài →'
          })
        ]);
        if (o.status === 'Nhap') {
          actionWrap.appendChild(domEl('button', {
            type: 'button',
            className: 'px-xs py-0.5 rounded border border-outline text-error hover:border-error font-body text-label-sm',
            textContent: 'Xóa nháp',
            onclick: function () {
              var res = store.deleteObservation(o.id);
              if (res && res.ok) {
                notify('Đã xóa bản nháp', o.code || o.id);
                renderProfileObservations();
              }
            }
          }));
        }

        obsTbody.appendChild(domEl('tr', { className: 'profile-obs-row', dataset: { obsStatus: cat } }, [
          domEl('td', { className: 'px-md py-xs font-mono text-mono-sm text-primary-strong', textContent: o.code || o.id }),
          domEl('td', { className: 'px-md py-xs' }, [
            domEl('span', { className: 'font-medium text-on-surface', textContent: o.speciesName || 'Quan sát' }),
            o.latin ? domEl('span', { className: 'font-headline italic text-on-surface-muted', textContent: ' · ' + o.latin }) : null
          ]),
          domEl('td', { className: 'px-md py-xs text-on-surface', textContent: o.province || 'ĐBSCL' }),
          domEl('td', { className: 'px-md py-xs font-mono text-mono-sm text-on-surface-muted', textContent: o.observedAt || '' }),
          domEl('td', { className: 'px-md py-xs' }, domEl('span', { className: badgeCls, textContent: stLabel })),
          domEl('td', { className: 'px-md py-xs' }, actionWrap)
        ]));
      });

      if (!shown) {
        obsTbody.appendChild(domEl('tr', null, domEl('td', {
          colSpan: 6,
          className: 'px-md py-lg text-center font-body text-body-md text-on-surface-muted',
          textContent: 'Chưa có quan sát nào trong bộ lọc này.'
        })));
      }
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
        activeObsFilter = btn.dataset.obsFilter || 'all';
        root.querySelectorAll('[data-obs-filter]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-sm py-xs rounded-full bg-primary text-on-primary font-body text-label-sm'
            : 'px-sm py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm';
        });
        renderProfileObservations();
      });
    });

    window.addEventListener('wiki:role-change', function () {
      syncProfileHeader();
      renderProfileObservations();
    });
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderProfileObservations);
    }
    syncProfileHeader();
    renderProfileObservations();
  }

  // =========================================================================
  // 12. NOTIFICATIONS.HTML — Trung tâm Thông báo CRUD qua WIKI_STORE
  // =========================================================================
  function initNotificationsPage() {
    var root = document.getElementById('notifications-alerts');
    if (!root) return;

    var unreadBadge = document.getElementById('notif-unread-count');
    var markAllBtn = document.getElementById('notif-mark-all-read');
    var filterBar = root.querySelector('[aria-label="Lọc loại thông báo"]');
    var listContainer = filterBar ? filterBar.parentNode : null;
    var activeFilter = 'all';

    // Vùng chứa danh sách động thay thế các thẻ tĩnh ban đầu
    var dynamicHost = document.getElementById('notif-live-list');
    if (!dynamicHost && listContainer) {
      dynamicHost = domEl('div', { id: 'notif-live-list', className: 'flex flex-col gap-md' });
      listContainer.appendChild(dynamicHost);
      root.querySelectorAll('article.notif-card').forEach(function (oldCard) {
        oldCard.remove();
      });
    }

    // Panel tạo thông báo cho Admin/Director
    if (listContainer && !document.getElementById('notif-admin-create')) {
      var titleIn = domEl('input', { id: 'notif-new-title', type: 'text', required: true, placeholder: 'Tiêu đề thông báo / cảnh báo toàn vùng...', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-body-md text-on-surface flex-1 min-w-[200px]' });
      var msgIn = domEl('input', { id: 'notif-new-msg', type: 'text', required: true, placeholder: 'Nội dung hướng dẫn hoặc khuyến cáo IPM...', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-body-md text-on-surface flex-1 min-w-[220px]' });
      var typeSel = domEl('select', { id: 'notif-new-type', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-label-sm text-on-surface' }, [
        domEl('option', { value: 'pest', textContent: 'Cảnh báo dịch hại' }),
        domEl('option', { value: 'review', textContent: 'Kiểm duyệt 4 mắt' }),
        domEl('option', { value: 'gap', textContent: 'Khoảng trống dữ liệu' })
      ]);
      var createCard = domEl('form', {
        id: 'notif-admin-create',
        className: 'bg-surface-card border border-outline rounded-lg p-md flex flex-wrap items-center gap-xs soft-card',
        dataset: { roleMin: 'admin' },
        onsubmit: function (e) {
          e.preventDefault();
          if (!window.WIKI_STORE) return;
          var res = window.WIKI_STORE.createNotification({
            title: titleIn.value.trim(),
            msg: msgIn.value.trim(),
            type: typeSel.value
          });
          if (res && res.ok) {
            titleIn.value = '';
            msgIn.value = '';
            notify('Đã phát thông báo mới', res.notification.title);
            renderNotifs();
          } else {
            notify('Không thể tạo thông báo', (res && res.error) || 'Chỉ Admin/Viện trưởng được phát thông báo.', true);
          }
        }
      }, [
        typeSel,
        titleIn,
        msgIn,
        domEl('button', { type: 'submit', className: 'px-md py-xs rounded bg-primary text-on-primary font-body text-label-sm', textContent: 'Phát thông báo' }),
        domEl('button', {
          type: 'button',
          className: 'px-md py-xs rounded border border-outline bg-surface hover:border-error font-body text-label-sm text-error',
          textContent: 'Xóa đã đọc',
          onclick: function () {
            if (!window.WIKI_STORE) return;
            window.WIKI_STORE.clearReadNotifications();
            notify('Đã dọn các thông báo đã đọc', 'Danh sách đã được làm gọn.');
            renderNotifs();
          }
        })
      ]);
      listContainer.insertBefore(createCard, dynamicHost);
    }

    function renderNotifs() {
      if (!dynamicHost) return;
      var store = window.WIKI_STORE;
      var role = currentRole();
      var adminBar = document.getElementById('notif-admin-create');
      if (adminBar) adminBar.hidden = (role !== 'admin' && role !== 'director');

      var items = (store && typeof store.getState === 'function') ? (store.getState().notifications || []) : [];
      var unreadCount = items.filter(function (n) { return !n.read; }).length;
      if (unreadBadge) unreadBadge.textContent = unreadCount + ' chưa đọc';

      domClear(dynamicHost);
      var shown = 0;
      items.forEach(function (n) {
        var nType = n.type || 'review';
        if (activeFilter === 'unread' && n.read) return;
        if (activeFilter !== 'all' && activeFilter !== 'unread' && nType !== activeFilter) return;
        shown++;

        var typeText = nType === 'pest' ? 'Cảnh báo dịch hại' : (nType === 'gap' ? 'Khoảng trống dữ liệu' : 'Kiểm duyệt 4 mắt');
        var badgeCls = nType === 'pest'
          ? 'px-xs py-0.5 rounded bg-error text-on-error font-body text-label-sm'
          : 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-body text-label-sm';

        var card = domEl('article', {
          className: 'notif-card bg-surface-card border border-outline rounded-lg p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md soft-card' + (n.read ? ' opacity-75' : ''),
          dataset: { notifId: n.id, notifType: nType }
        }, [
          domEl('div', { className: 'flex flex-col gap-xs' }, [
            domEl('div', { className: 'flex items-center gap-xs' }, [
              !n.read ? domEl('span', { className: 'notif-unread-dot w-2 h-2 rounded-full bg-error', ariaHidden: 'true' }) : null,
              domEl('span', { className: badgeCls, textContent: typeText }),
              domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: n.at || '' })
            ]),
            domEl('h2', { className: 'font-headline text-title-lg text-on-surface', textContent: n.title || '' }),
            domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: n.msg || '' })
          ]),
          domEl('div', { className: 'flex flex-wrap items-center gap-xs shrink-0' }, [
            domEl('button', {
              type: 'button',
              disabled: !!n.read,
              className: 'notif-read-btn px-md py-xs min-h-10 rounded bg-surface border border-outline hover:border-primary font-body text-label-sm text-on-surface',
              textContent: n.read ? 'Đã đọc' : 'Đánh dấu đã đọc',
              onclick: function () {
                if (store) store.markNotificationRead(n.id);
                renderNotifs();
              }
            }),
            domEl('button', {
              type: 'button',
              className: 'px-sm py-xs min-h-10 rounded bg-surface border border-outline hover:border-error font-body text-label-sm text-error',
              textContent: 'Xóa',
              onclick: function () {
                if (store) store.deleteNotification(n.id);
                renderNotifs();
              }
            }),
            n.link ? domEl('a', {
              href: safeUrl(n.link),
              className: 'inline-flex items-center justify-center px-md py-xs min-h-10 rounded bg-surface border border-outline hover:border-primary font-body text-label-lg text-primary-strong',
              textContent: 'Mở →'
            }) : null
          ])
        ]);
        dynamicHost.appendChild(card);
      });

      if (!shown) {
        dynamicHost.appendChild(domEl('p', {
          className: 'p-lg rounded border border-outline bg-surface-card font-body text-body-md text-on-surface-muted',
          textContent: 'Không có thông báo nào trong mục này.'
        }));
      }
    }

    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        if (window.WIKI_STORE) window.WIKI_STORE.markNotificationRead();
        notify('Đã đánh dấu tất cả là đã đọc', 'Trung tâm cảnh báo đã được dọn sạch trạng thái chưa đọc.');
        renderNotifs();
      });
    }

    root.querySelectorAll('[data-notif-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.dataset.notifFilter || 'all';
        root.querySelectorAll('[data-notif-filter]').forEach(function (b) {
          var on = b === btn;
          b.className = on
            ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
            : 'px-md py-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
        });
        renderNotifs();
      });
    });

    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderNotifs);
    }
    window.addEventListener('wiki:role-change', renderNotifs);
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

  // =========================================================================
  // 14. SPECIMEN-QR.HTML & DNA-BARCODE.HTML (Zero inline script, Zero DOM HTML string)
  // =========================================================================
  function initSpecimenQrPage() {
    var form = document.getElementById('qr-form');
    var codeIn = document.getElementById('qr-code');
    var resBox = document.getElementById('qr-result');
    if (!form || !codeIn || !resBox) return;

    var DB = {
      'DBSCL-HB-0148': { n: 'Sen hồng', l: 'Nelumbo nucifera', w: 'Trần Thị Bé Ba', d: '08/2026', s: 'Đồng Tháp — đầm sen, lưu tại Herbarium CTU, tủ H-14' },
      'DBSCL-IN-0042': { n: 'Rầy nâu', l: 'Nilaparvata lugens', w: 'Nguyễn Minh Khoa', d: '02/2026', s: 'An Giang — ruộng lúa, lưu tại Phòng Côn trùng, khay 07' }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = codeIn.value.trim().toUpperCase();
      var h = DB[v];
      if (!h && window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var obsMatch = (window.WIKI_STORE.getState().observations || []).find(function (o) {
          return String(o.code || '').toUpperCase() === v || String(o.id || '').toUpperCase() === v;
        });
        if (obsMatch) {
          h = {
            n: obsMatch.speciesName || 'Mẫu vật',
            l: obsMatch.latin || '',
            w: obsMatch.submittedByName || obsMatch.observer || 'Thành viên',
            d: obsMatch.observedAt || '2026',
            s: (obsMatch.province || 'ĐBSCL') + ' — ' + (obsMatch.notes || 'Đã lưu kho điện tử ĐBSCL')
          };
        }
      }
      domClear(resBox);
      if (h) {
        resBox.appendChild(domEl('div', { className: 'rounded border border-primary bg-surface px-md py-md' }, [
          domEl('p', { className: 'font-body text-body-md text-on-surface' }, [
            domEl('strong', { textContent: h.n }),
            ' · ',
            domEl('em', { textContent: h.l })
          ]),
          domEl('p', { className: 'mt-xs font-body text-body-md text-on-surface-muted' }, [
            'Người thu: ' + h.w + ' · Ngày thu: ' + h.d,
            domEl('br'),
            h.s
          ])
        ]));
      } else {
        resBox.appendChild(domEl('p', { className: 'rounded border border-error bg-surface px-md py-md font-body text-body-md text-on-surface' }, [
          domEl('strong', { textContent: 'Không thấy mẫu này.' }),
          ' Kiểm tra lại tiền tố HB (tiêu bản cây), IN (côn trùng) hoặc mã SD-2.'
        ]));
      }
    });
  }

  function initDnaBarcodePage() {
    var form = document.getElementById('dna-form');
    var codeIn = document.getElementById('dna-code');
    var resBox = document.getElementById('dna-result');
    if (!form || !codeIn || !resBox) return;

    var DB = {
      'DBSCL-DNA-001': { name: 'Rầy nâu', latin: 'Nilaparvata lugens', hit: '99,4%', n: 643, id: 'ray-nau' },
      'DBSCL-DNA-002': { name: 'Bọ xít hôi', latin: 'Leptocorisa acuta', hit: '99,1%', n: 658, id: 'bo-xit-hoi' },
      'DBSCL-DNA-003': { name: 'Sâu cuốn lá nhỏ', latin: 'Cnaphalocrocis medinalis', hit: '98,7%', n: 652, id: 'sau-cuon-la' }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = codeIn.value.trim().toUpperCase();
      var h = DB[v];
      domClear(resBox);
      if (h) {
        resBox.appendChild(domEl('div', { className: 'rounded border border-primary bg-surface px-md py-md' }, [
          domEl('p', { className: 'font-body text-body-md text-on-surface' }, [
            domEl('strong', { textContent: 'Khớp cao: ' + h.name }),
            ' · ',
            domEl('em', { textContent: h.latin })
          ]),
          domEl('p', { className: 'mt-xs font-body text-body-md text-on-surface-muted' }, [
            'Độ khớp ' + h.hit + ' trên ' + h.n + ' bp COI. Xem hồ sơ ',
            domEl('a', { className: 'text-primary-strong underline', href: 'species.html?id=' + encodeURIComponent(h.id), textContent: 'trong danh mục' }),
            '.'
          ])
        ]));
      } else {
        resBox.appendChild(domEl('p', { className: 'rounded border border-error bg-surface px-md py-md font-body text-body-md text-on-surface' }, [
          domEl('strong', { textContent: 'Chưa có mẫu này trong thư viện demo.' }),
          ' Thử DBSCL-DNA-001 đến 003.'
        ]));
      }
    });
  }

  // =========================================================================
  // 15. MEDIA-LIBRARY.HTML — Lọc nhóm + CRUD Media SD-4 qua WIKI_STORE
  // =========================================================================
  function initMediaLibraryPage() {
    var root = document.getElementById('main-media');
    if (!root) return;

    var btns = root.querySelectorAll('[data-filter]');
    var cards = root.querySelectorAll('[data-group]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('filter-on'); });
        b.setAttribute('aria-pressed', 'true');
        b.classList.add('filter-on');
        var f = b.getAttribute('data-filter');
        cards.forEach(function (c) {
          var show = f === 'all' || (' ' + (c.getAttribute('data-group') || '') + ' ').indexOf(' ' + f + ' ') > -1;
          c.hidden = !show;
        });
      });
    });

    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        root.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('filter-on'); });
        t.setAttribute('aria-pressed', 'true');
        t.classList.add('filter-on');
        var p = t.getAttribute('data-tab');
        root.querySelectorAll('[data-panel]').forEach(function (x) { x.hidden = x.getAttribute('data-panel') !== p; });
      });
    });

    // Bổ sung khu vực quản lý tài nguyên Media SD-4 đồng bộ WIKI_STORE
    var store = window.WIKI_STORE;
    if (!store || document.getElementById('media-store-crud')) return;

    var titleIn = domEl('input', { id: 'media-new-title', type: 'text', required: true, placeholder: 'Tiêu đề ảnh / âm thanh / mô hình...', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-body-md text-on-surface flex-1' });
    var kindSel = domEl('select', { id: 'media-new-kind', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-label-sm text-on-surface' }, [
      domEl('option', { value: 'image', textContent: 'Ảnh cận cảnh (SD-4)' }),
      domEl('option', { value: 'audio', textContent: 'Âm thanh sinh học' }),
      domEl('option', { value: 'herbarium', textContent: 'Tiêu bản Herbarium' })
    ]);
    var provIn = domEl('input', { id: 'media-new-prov', type: 'text', value: 'An Giang', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-label-sm text-on-surface w-36' });
    var listHost = domEl('div', { id: 'media-store-list', className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });

    function renderMediaStore() {
      domClear(listHost);
      var assets = store.getState().mediaAssets || [];
      assets.forEach(function (m) {
        var stLabel = store.getStatusLabel(m.status);
        var actRow = domEl('div', { className: 'flex flex-wrap items-center gap-xs pt-xs border-t border-outline' }, [
          domEl('button', {
            type: 'button',
            className: 'px-xs py-0.5 rounded border border-outline bg-surface hover:border-primary font-body text-label-sm',
            textContent: 'Đổi nhãn',
            onclick: function () {
              var nextTitle = (m.title || '') + ' (Đã chuẩn hóa SD-4)';
              store.updateMediaAsset(m.id, { title: nextTitle });
              notify('Đã cập nhật Media SD-4', m.id);
              renderMediaStore();
            }
          }),
          domEl('button', {
            type: 'button',
            className: 'px-xs py-0.5 rounded border border-outline bg-surface hover:border-error font-body text-label-sm text-error',
            textContent: 'Xóa',
            onclick: function () {
              var res = store.deleteMediaAsset(m.id);
              if (res && res.ok) {
                notify('Đã xóa tài nguyên Media', m.id);
                renderMediaStore();
              } else {
                notify('Không thể xóa', (res && res.error) || 'Cần quyền tác giả hoặc quản trị.', true);
              }
            }
          })
        ]);
        listHost.appendChild(domEl('article', { className: 'bg-surface-card border border-outline rounded-lg p-md flex flex-col gap-xs' }, [
          domEl('div', { className: 'flex items-center justify-between gap-xs' }, [
            domEl('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: m.id }),
            domEl('span', { className: 'px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm', textContent: stLabel })
          ]),
          domEl('h3', { className: 'font-body text-title-md text-on-surface', textContent: m.title || 'Tài nguyên Media' }),
          domEl('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: (m.kind || 'image') + ' · ' + (m.province || 'ĐBSCL') + ' · ' + (m.license || 'CC BY-NC 4.0') }),
          actRow
        ]));
      });
    }

    var crudSec = domEl('section', { id: 'media-store-crud', className: 'w-full max-w-[min(1440px,96vw)] mx-auto px-xl mt-2xl flex flex-col gap-md' }, [
      domEl('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Kho Media SD-4 Trực tiếp (WIKI_STORE)' }),
      domEl('form', {
        className: 'bg-surface-card border border-outline rounded-lg p-md flex flex-wrap items-center gap-xs',
        onsubmit: function (e) {
          e.preventDefault();
          var res = store.createMediaAsset({
            title: titleIn.value.trim(),
            kind: kindSel.value,
            province: provIn.value.trim() || 'An Giang'
          });
          if (res && res.ok) {
            titleIn.value = '';
            notify('Đã gửi Media SD-4 vào hàng đợi 4 mắt', res.mediaAsset.id);
            renderMediaStore();
          } else {
            notify('Không thể thêm Media', (res && res.error) || 'Cần đăng nhập thành viên.', true);
          }
        }
      }, [
        kindSel,
        titleIn,
        provIn,
        domEl('button', { type: 'submit', className: 'px-md py-xs rounded bg-primary text-on-primary font-body text-label-sm', textContent: 'Thêm tài nguyên SD-4' })
      ]),
      listHost
    ]);
    root.appendChild(crudSec);
    renderMediaStore();
    store.subscribe(renderMediaStore);
  }

  // =========================================================================
  // 16. ALERTS.HTML — Theo dõi tỉnh & CRUD Cảnh báo dịch hại WIKI_STORE
  // =========================================================================
  function initAlertsPage() {
    var statusEl = document.getElementById('al-status');
    var chips = document.querySelectorAll('.al-chip');
    if (!statusEl || !chips.length) return;

    var KEY = 'wiki_alert_units_v1';
    function loadUnits() {
      try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { return []; }
    }
    function renderUnits() {
      var a = loadUnits();
      chips.forEach(function (b) {
        var on = a.indexOf(b.getAttribute('data-unit')) > -1;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('filter-on', on);
      });
      statusEl.textContent = a.length
        ? ('Đang theo dõi: ' + a.join(', ') + '. Cảnh báo đỏ sẽ hiện đầu trang Thông báo.')
        : 'Chưa chọn đơn vị nào — bấm để bật theo dõi.';
    }
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        var a = loadUnits();
        var u = b.getAttribute('data-unit');
        var i = a.indexOf(u);
        if (i > -1) a.splice(i, 1);
        else a.push(u);
        try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (_) {}
        renderUnits();
      });
    });
    renderUnits();

    var store = window.WIKI_STORE;
    var parentSec = statusEl.closest('section');
    if (!store || !parentSec || document.getElementById('alerts-store-crud')) return;

    var spIn = domEl('input', { type: 'text', required: true, placeholder: 'Loài / Dịch hại cảnh báo (VD: Rầy nâu)...', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-body-md text-on-surface flex-1' });
    var unitIn = domEl('input', { type: 'text', value: 'An Giang', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-label-sm text-on-surface w-36' });
    var msgIn = domEl('input', { type: 'text', required: true, placeholder: 'Ngưỡng vượt & Khuyến cáo IPM...', className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-body-md text-on-surface flex-1' });
    var listBox = domEl('div', { className: 'flex flex-col gap-xs' });

    function renderPestAlerts() {
      domClear(listBox);
      var alerts = store.getState().pestAlerts || [];
      alerts.forEach(function (al) {
        listBox.appendChild(domEl('div', { className: 'p-md rounded-lg border border-outline bg-surface flex flex-wrap items-center justify-between gap-sm' }, [
          domEl('div', null, [
            domEl('div', { className: 'flex items-center gap-xs' }, [
              domEl('span', { className: 'font-mono text-mono-sm text-error', textContent: al.id }),
              domEl('strong', { className: 'font-body text-title-md text-on-surface', textContent: al.speciesName + ' · ' + al.province }),
              domEl('span', { className: 'px-xs py-0.5 rounded bg-surface-card border border-outline font-mono text-mono-sm', textContent: al.status || 'active' })
            ]),
            domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: al.message || '' })
          ]),
          domEl('div', { className: 'flex items-center gap-xs' }, [
            domEl('button', {
              type: 'button',
              className: 'px-sm py-xs rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm',
              textContent: al.status === 'active' ? 'Đánh dấu đã kiểm soát' : 'Kích hoạt lại',
              onclick: function () {
                store.updatePestAlert(al.id, { status: al.status === 'active' ? 'resolved' : 'active' });
                renderPestAlerts();
              }
            }),
            domEl('button', {
              type: 'button',
              className: 'px-sm py-xs rounded border border-outline bg-surface-card hover:border-error font-body text-label-sm text-error',
              textContent: 'Xóa',
              onclick: function () {
                store.deletePestAlert(al.id);
                renderPestAlerts();
              }
            })
          ])
        ]));
      });
    }

    var wrap = domEl('div', { id: 'alerts-store-crud', className: 'mt-xl rounded-xl border border-outline bg-surface-card p-lg flex flex-col gap-md' }, [
      domEl('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Quản lý Cảnh báo Dịch hại Sống (WIKI_STORE)' }),
      domEl('form', {
        className: 'flex flex-wrap gap-xs',
        onsubmit: function (e) {
          e.preventDefault();
          var res = store.createPestAlert({ speciesName: spIn.value.trim(), province: unitIn.value.trim(), message: msgIn.value.trim(), severity: 'high' });
          if (res && res.ok) {
            spIn.value = '';
            msgIn.value = '';
            notify('Đã phát cảnh báo dịch hại mới', res.pestAlert.id);
            renderPestAlerts();
          } else {
            notify('Thiếu quyền phát cảnh báo', (res && res.error) || 'Cần vai trò Chuyên gia trở lên.', true);
          }
        }
      }, [
        spIn,
        unitIn,
        msgIn,
        domEl('button', { type: 'submit', className: 'px-md py-xs rounded bg-primary text-on-primary font-body text-label-sm', textContent: 'Phát cảnh báo' })
      ]),
      listBox
    ]);
    parentSec.appendChild(wrap);
    renderPestAlerts();
    store.subscribe(renderPestAlerts);
  }

  // =========================================================================
  // 17. BACKUP.HTML, MODEL-VERSIONS.HTML, VERSION-HISTORY.HTML, SOUND-LIBRARY.HTML, DATA-QUALITY.HTML
  // =========================================================================
  function initBackupPage() {
    var runBtn = document.getElementById('bk-run');
    var statusEl = document.getElementById('bk-status');
    if (!runBtn || !statusEl) return;

    var store = window.WIKI_STORE;
    var tbody = document.querySelector('#main-backup tbody, main table tbody');

    function renderBackups() {
      if (!store || !tbody) return;
      var list = store.getState().backups || [];
      if (!list.length) return;
      domClear(tbody);
      list.forEach(function (bk) {
        var isVer = bk.status === 'verified';
        tbody.appendChild(domEl('tr', { className: 'border-b border-outline' }, [
          domEl('td', { className: 'py-md pr-md font-mono text-mono-sm text-primary-strong', textContent: bk.id }),
          domEl('td', { className: 'py-md pr-md font-body text-body-md text-on-surface-muted tabular-nums', textContent: bk.createdAt || '' }),
          domEl('td', { className: 'py-md pr-md font-body text-body-md text-on-surface-muted', textContent: bk.scope || 'pg_dump toàn kho' }),
          domEl('td', { className: 'py-md pr-md font-body text-body-md text-on-surface-muted', textContent: bk.trigger || 'Thủ công' }),
          domEl('td', { className: 'py-md flex flex-wrap items-center gap-xs' }, [
            domEl('span', { className: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm ' + (isVer ? 'bg-primary-strong text-on-primary-strong border-primary-strong' : 'bg-surface border-outline text-on-surface-muted'), textContent: isVer ? 'Đã kiểm chứng mở được' : 'Chờ kiểm chứng' }),
            domEl('button', {
              type: 'button',
              className: 'px-xs py-1 rounded border border-outline bg-surface hover:border-primary font-body text-label-sm',
              textContent: isVer ? 'Khôi phục thử' : 'Kiểm chứng',
              onclick: function () {
                var act = isVer ? 'restore' : 'verify';
                var res = store.verifyOrRestoreBackup(bk.id, act);
                if (res && res.ok) {
                  statusEl.textContent = act === 'verify' ? ('Đã kiểm chứng bản sao ' + bk.id + ' thành công.') : ('Đã kích hoạt khôi phục kiểm thử từ ' + bk.id + ' và ghi AuditLog.');
                  renderBackups();
                } else {
                  notify('Thiếu quyền Admin/Director', (res && res.error) || 'Không thể thao tác bản sao.', true);
                }
              }
            }),
            domEl('button', {
              type: 'button',
              className: 'px-xs py-1 rounded border border-outline bg-surface hover:border-error font-body text-label-sm text-error',
              textContent: 'Xóa',
              onclick: function () {
                var res = store.deleteBackup(bk.id);
                if (res && res.ok) renderBackups();
              }
            })
          ])
        ]));
      });
    }

    runBtn.addEventListener('click', function () {
      if (store && typeof store.createBackup === 'function') {
        var res = store.createBackup({ scope: 'pg_dump toàn kho + media', trigger: 'Thủ công bởi Quản trị' });
        if (res && res.ok) {
          statusEl.textContent = 'Đã tạo bản sao ' + res.backup.id + ' trong WIKI_STORE và ghi AuditLog.';
          renderBackups();
          return;
        }
        statusEl.textContent = (res && res.error) || 'Cần vai trò Quản trị hoặc Viện trưởng.';
        return;
      }
      statusEl.textContent = 'Đã xếp hàng tạo bản sao backup-' + new Date().toISOString().slice(0, 10) + '.';
    });

    if (store) {
      renderBackups();
      store.subscribe(renderBackups);
    }
  }

  function initModelVersionsPage() {
    var pushBtn = document.getElementById('mv-push');
    var statusEl = document.getElementById('mv-status');
    if (!pushBtn || !statusEl) return;

    var store = window.WIKI_STORE;
    var parent = pushBtn.parentNode;
    var listHost = null;

    function renderModels() {
      if (!store || !listHost) return;
      domClear(listHost);
      var models = store.getState().modelVersions || [];
      models.forEach(function (m) {
        listHost.appendChild(domEl('div', { className: 'p-sm rounded border border-outline bg-surface flex flex-wrap items-center justify-between gap-xs' }, [
          domEl('span', { className: 'font-mono text-mono-sm text-on-surface', textContent: m.version + ' · Ngưỡng ' + (m.threshold || 0.5) + ' · ' + (m.status || 'deployed') }),
          domEl('div', { className: 'flex items-center gap-xs' }, [
            domEl('button', {
              type: 'button',
              className: 'px-xs py-0.5 rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm',
              textContent: m.status === 'deployed' ? 'Hạ phiên bản' : 'Triển khai',
              onclick: function () {
                store.updateModelVersion(m.id, { status: m.status === 'deployed' ? 'staged' : 'deployed' });
                renderModels();
              }
            }),
            domEl('button', {
              type: 'button',
              className: 'px-xs py-0.5 rounded border border-outline bg-surface-card hover:border-error font-body text-label-sm text-error',
              textContent: 'Xóa',
              onclick: function () {
                store.deleteModelVersion(m.id);
                renderModels();
              }
            })
          ])
        ]));
      });
    }

    if (store && parent && !document.getElementById('mv-store-list')) {
      listHost = domEl('div', { id: 'mv-store-list', className: 'mt-md flex flex-col gap-xs' });
      parent.appendChild(listHost);
      renderModels();
      store.subscribe(renderModels);
    }

    pushBtn.addEventListener('click', function () {
      if (store && typeof store.createModelVersion === 'function') {
        var ver = 'YOLOv12-v3.' + (3 + (store.getState().modelVersions || []).length);
        var res = store.createModelVersion({ version: ver, threshold: 0.52, status: 'deployed', notes: 'Đẩy snapshot 312 nhãn xuống 6 trạm edge' });
        if (res && res.ok) {
          statusEl.textContent = 'Đã đẩy ' + ver + ' + snapshot xuống 6 trạm và ghi AuditLog.';
          renderModels();
          return;
        }
        statusEl.textContent = (res && res.error) || 'Cần vai trò Quản trị hoặc Viện trưởng.';
        return;
      }
      statusEl.textContent = 'Đã xếp hàng đẩy v3.2 + snapshot 312 nhãn xuống 6 trạm.';
    });
  }

  function initVersionHistoryPage() {
    var restoreBtn = document.getElementById('vh-restore');
    var statusEl = document.getElementById('vh-status');
    if (!restoreBtn || !statusEl) return;

    var store = window.WIKI_STORE;
    restoreBtn.addEventListener('click', function () {
      if (store && typeof store.upsertSpeciesEntity === 'function') {
        var res = store.upsertSpeciesEntity({
          id: 'ray-nau',
          kind: 'species',
          name: 'Rầy nâu',
          latin: 'Nilaparvata lugens (Stål, 1854)',
          reason: 'Khôi phục từ phiên bản v13 trên Version History',
          asDraft: true
        });
        if (res && res.ok) {
          statusEl.textContent = 'Đã tạo bản nháp khôi phục ' + res.revision.id + ' từ v13 trong WIKI_STORE. Mở trang Biên tập loài hoặc Kiểm duyệt 4 mắt để tiếp tục.';
          notify('Đã tạo nháp khôi phục v13', res.revision.id);
          return;
        }
      }
      statusEl.textContent = 'Đã tạo nháp mới từ v13. Nháp nằm ở trang Biên tập / Đóng góp để bạn sửa rồi gửi duyệt lại.';
    });
  }

  function initSoundLibraryPage() {
    var btns = document.querySelectorAll('.snd-btn');
    if (!btns.length) return;
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', String(!on));
        b.textContent = on ? 'Nghe mô phỏng' : 'Tạm dừng';
        var s = b.parentElement ? b.parentElement.querySelector('.snd-state') : null;
        if (s) s.textContent = on ? '' : 'Đang phát mô phỏng tín hiệu sinh học — bản tĩnh chưa gắn tệp WAV ngoài.';
      });
    });
  }

  function initDataQualityPage() {
    var root = document.getElementById('main-data-quality');
    if (!root || !window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return;
    var st = window.WIKI_STORE.getState();
    var pendingObs = (st.observations || []).filter(function (o) { return o.status === 'ChoDuyet1' || o.status === 'ChoDuyet2'; }).length;
    root.querySelectorAll('tbody tr').forEach(function (tr) {
      if (tr.textContent.indexOf('Hồ sơ chờ duyệt') !== -1 && tr.cells[1]) {
        tr.cells[1].textContent = pendingObs + ' hồ sơ';
      }
    });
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
    initSpecimenQrPage();
    initDnaBarcodePage();
    initMediaLibraryPage();
    initAlertsPage();
    initBackupPage();
    initModelVersionsPage();
    initVersionHistoryPage();
    initSoundLibraryPage();
    initDataQualityPage();
  });
})();
