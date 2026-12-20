// Mô-đun CRUD Tài khoản, Phân quyền 41 Vai trò (29 USER / 12 SYSTEM) & Ủy quyền ABAC
// Dùng chung cho pages/admin-users.html và Tab UserRoles + Modal Cấp role trên pages/rbac-matrix.html.
// Tuân thủ 100% DOM API an toàn (WIKI_DOM), không chèn chuỗi HTML, không dùng hex ngoài bảng 9 màu chuẩn.
(function (root) {
  'use strict';

  // Helper DOM fallback nếu nạp độc lập (ưu tiên window.WIKI_DOM từ js/wiki-store.js)
  function getDom() {
    if (root.WIKI_DOM) return root.WIKI_DOM;
    return {
      el: function (tag, props, children) {
        var node = document.createElement(tag);
        if (props && typeof props === 'object') {
          Object.keys(props).forEach(function (k) {
            var v = props[k];
            if (k.toLowerCase().indexOf('html') !== -1 || v === undefined || v === null || v === false) return;
            if (k === 'className') node.className = String(v);
            else if (k === 'textContent') node.textContent = String(v);
            else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden' || k === 'readOnly') {
              node[k] = v;
              if ((k === 'disabled' || k === 'hidden' || k === 'readOnly' || k === 'required') && v === true) {
                node.setAttribute(k.toLowerCase(), '');
              }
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
          (Array.isArray(children) ? children : [children]).forEach(function (ch) {
            if (ch === undefined || ch === null || ch === false) return;
            if (typeof ch === 'string' || typeof ch === 'number') node.appendChild(document.createTextNode(String(ch)));
            else if (ch instanceof Node) node.appendChild(ch);
          });
        }
        return node;
      },
      clear: function (node) {
        if (!node) return node;
        while (node.firstChild) node.removeChild(node.firstChild);
        return node;
      },
      foldText: function (str) {
        return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
      }
    };
  }

  function notify(title, msg, isError) {
    if (root.WIKI_SHELL && typeof root.WIKI_SHELL.showToast === 'function') {
      root.WIKI_SHELL.showToast(title, msg, !!isError);
      return;
    }
    var live = document.getElementById('au-status') || document.getElementById('rbac-live-audit');
    if (live && live.id === 'au-status') {
      live.textContent = title + (msg ? ': ' + msg : '');
    }
  }

  function cleanText(value) {
    return root.WIKI_SHELL && typeof root.WIKI_SHELL.cleanDisplayText === 'function'
      ? root.WIKI_SHELL.cleanDisplayText(value)
      : String(value || '');
  }
  function actorLabel(actorType) {
    return actorType === 'SYSTEM' ? 'Hệ thống tự động' : 'Con người';
  }
  function tierLabel(tier) {
    return ({ guest: 'Khách', member: 'Thành viên', expert: 'Chuyên gia', admin: 'Quản trị', director: 'Viện trưởng' })[tier] || 'Thành viên';
  }
  function auditActionLabel(action) {
    var labels = {
      CREATE_ACCOUNT: 'Tạo tài khoản', UPDATE_ACCOUNT: 'Cập nhật tài khoản',
      GRANT_ROLE: 'Cấp vai trò', UPDATE_USER_ROLE: 'Cập nhật vai trò',
      LOCK_ACCOUNT: 'Khóa tài khoản', ACTIVATE_ACCOUNT: 'Mở khóa tài khoản',
      DELETE_ACCOUNT: 'Xóa mềm tài khoản', RESTORE_ACCOUNT: 'Khôi phục tài khoản'
    };
    return labels[action] || 'Thay đổi tài khoản';
  }

  function getRoleCatalog() {
    return (root.WIKI_ROLES && Array.isArray(root.WIKI_ROLES.ROLE_CATALOG))
      ? root.WIKI_ROLES.ROLE_CATALOG
      : [];
  }

  function getActorBranches() {
    return (root.WIKI_ROLES && Array.isArray(root.WIKI_ROLES.ACTOR_BRANCHES))
      ? root.WIKI_ROLES.ACTOR_BRANCHES
      : [
          { id: 'USER', label: 'Con người', roleCount: 29 },
          { id: 'SYSTEM', label: 'Hệ thống tự động', roleCount: 12 }
        ];
  }

  function findRoleMeta(personaOrTierId) {
    var catalog = getRoleCatalog();
    var key = String(personaOrTierId || '').trim().toLowerCase();
    for (var i = 0; i < catalog.length; i++) {
      if (catalog[i].id === key) return catalog[i];
    }
    if (root.WIKI_ROLES && typeof root.WIKI_ROLES.getPersona === 'function') {
      return root.WIKI_ROLES.getPersona(key);
    }
    return {
      id: key || 'member',
      label: key || 'Thành viên',
      actorType: 'USER',
      actorBadge: 'Con người',
      baseTier: 'member',
      groupLabel: 'Cộng đồng'
    };
  }

  function getStatusMeta(status) {
    switch (status) {
      case 'active':
        return {
          label: 'Đang hoạt động',
          cls: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm bg-primary-strong text-on-primary-strong border-primary-strong'
        };
      case 'pending_verify':
        return {
          label: 'Chờ xác minh',
          cls: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm bg-surface-card border-primary text-primary-strong'
        };
      case 'locked':
        return {
          label: 'Đã khóa',
          cls: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm bg-error text-on-error border-error'
        };
      case 'deleted':
        return {
          label: 'Đã xóa mềm',
          cls: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm bg-surface border-error text-error'
        };
      default:
        return {
          label: status || 'Không rõ',
          cls: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm bg-surface border-outline text-on-surface-muted'
        };
    }
  }

  function isCurrentActorLocked() {
    if (!root.WIKI_STORE || typeof root.WIKI_STORE.getCurrentUser !== 'function') return null;
    var u = root.WIKI_STORE.getCurrentUser();
    if (u && (u.status === 'locked' || u.status === 'deleted')) {
      return u;
    }
    return null;
  }

  function canManageAccounts() {
    if (!root.WIKI_STORE || typeof root.WIKI_STORE.getCurrentUser !== 'function') return false;
    var u = root.WIKI_STORE.getCurrentUser();
    if (!u || u.actorType === 'SYSTEM') return false;
    if (u.status === 'locked' || u.status === 'deleted') return false;
    return u.roleId === 'admin' || u.roleId === 'director';
  }

  function populateRoleSelect(selectEl, selectedId) {
    if (!selectEl) return;
    var D = getDom();
    D.clear(selectEl);
    var catalog = getRoleCatalog();
    var branches = getActorBranches();
    branches.forEach(function (br) {
      var items = catalog.filter(function (r) { return r.actorType === br.id; });
      var og = D.el('optgroup', { label: actorLabel(br.id) + (br.id === 'SYSTEM' ? ' · Không đăng nhập trang web' : '') });
      items.forEach(function (r) {
        var suffix = cleanText(r.groupLabel || tierLabel(r.baseTier)) + (r.actorType === 'SYSTEM' ? ' · Không đăng nhập trang web' : '');
        var opt = D.el('option', {
          value: r.id,
          textContent: cleanText(r.label) + ' · ' + suffix,
          selected: r.id === selectedId
        });
        og.appendChild(opt);
      });
      selectEl.appendChild(og);
    });
    if (selectedId && selectEl.querySelector('option[value="' + selectedId.replace(/"/g, '\\"') + '"]')) {
      selectEl.value = selectedId;
    }
  }

  function computeExpiryFromDays(daysVal) {
    var d = Math.max(1, Math.min(3650, parseInt(daysVal, 10) || 90));
    var dt = new Date(Date.now() + d * 86400000);
    return dt.toISOString().slice(0, 10);
  }

  function computeDaysFromExpiry(expiryStr) {
    var s = String(expiryStr || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return 90;
    var ms = new Date(s + 'T00:00:00Z').getTime() - Date.now();
    var days = Math.round(ms / 86400000);
    return Math.max(7, Math.min(365, days || 90));
  }

  // =========================================================================
  // 1. Hợp đồng RBAC-MATRIX.HTML (Tab UserRoles & Modal Cấp role nội bộ)
  // =========================================================================
  var rbacModalBound = false;
  var rbacModalOpts = {};
  var rbacEditingUserId = null;
  var rbacLastTrigger = null;
  var rbacTabState = {
    q: '',
    branch: 'all',
    status: 'all',
    confirmDeleteId: null
  };
  var activeUserRolesHost = null;
  var activeUserRolesOpts = {};

  function emitAuditToCaller(opts, code, text, isAlert, account) {
    var o = opts || rbacModalOpts || activeUserRolesOpts || {};
    if (typeof o.onAudit === 'function') {
      try {
        // Hỗ trợ cả chữ ký (code, text, isAlert) lẫn object
        if (o.onAudit.length >= 2) {
          o.onAudit(code, text, !!isAlert, account);
        } else {
          o.onAudit({ code: code, text: text, isAlert: !!isAlert, account: account });
        }
      } catch (_) {}
    }
  }

  function closeRbacGrantModal() {
    var modal = document.getElementById('rbac-grant-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    rbacEditingUserId = null;
    var errEl = document.getElementById('grant-form-error');
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }
    if (rbacLastTrigger && typeof rbacLastTrigger.focus === 'function') {
      try { rbacLastTrigger.focus(); } catch (_) {}
    }
    rbacLastTrigger = null;
  }

  function openGrantModal(userIdOrNull, opts) {
    if (opts) rbacModalOpts = opts;
    var modal = document.getElementById('rbac-grant-modal');
    var form = document.getElementById('rbac-grant-form');
    if (!modal || !form) return;

    var lockedActor = isCurrentActorLocked();
    if (lockedActor) {
      notify('Tài khoản đang bị khóa', 'Không thể cấp hoặc sửa vai trò khi tài khoản đang khóa.', true);
      return;
    }

    rbacLastTrigger = document.activeElement;
    var titleEl = document.getElementById('grant-modal-title');
    var nameEl = document.getElementById('grant-user-name');
    var emailEl = document.getElementById('grant-user-email');
    var roleEl = document.getElementById('grant-role-id');
    var regionEl = document.getElementById('grant-region');
    var taxonEl = document.getElementById('grant-taxon-scope');
    var daysEl = document.getElementById('grant-days');
    var errEl = document.getElementById('grant-form-error');
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }

    var acc = (userIdOrNull && root.WIKI_STORE) ? root.WIKI_STORE.getAccount(userIdOrNull) : null;
    if (acc) {
      rbacEditingUserId = acc.userId;
      populateRoleSelect(roleEl, acc.personaId || acc.roleId);
      if (titleEl) titleEl.textContent = 'Cập nhật vai trò và phạm vi của ' + acc.fullName;
      if (nameEl) nameEl.value = acc.fullName || '';
      if (emailEl) emailEl.value = acc.email || '';
      if (regionEl) regionEl.value = acc.regionScope || 'Toàn ĐBSCL (13 tỉnh)';
      if (taxonEl) taxonEl.value = acc.taxonScope || 'Tất cả nhóm sinh vật';
      if (daysEl) daysEl.value = String(computeDaysFromExpiry(acc.delegationExpiry));
    } else {
      rbacEditingUserId = null;
      populateRoleSelect(roleEl, 'entomologist');
      if (titleEl) titleEl.textContent = 'Cấp vai trò nội bộ có thời hạn';
      if (nameEl) nameEl.value = '';
      if (emailEl) emailEl.value = '';
      if (regionEl) regionEl.value = 'Cà Mau · Bạc Liêu';
      if (taxonEl) taxonEl.value = 'Côn trùng & Thiên địch';
      if (daysEl) daysEl.value = '90';
    }

    modal.hidden = false;
    if (nameEl && typeof nameEl.focus === 'function') {
      setTimeout(function () { try { nameEl.focus(); } catch (_) {} }, 10);
    }
  }

  function bindRbacGrantModal(opts) {
    if (opts) rbacModalOpts = opts;
    var modal = document.getElementById('rbac-grant-modal');
    var openBtn = document.getElementById('rbac-open-grant-btn');
    var closeBtn = document.getElementById('rbac-close-grant-btn');
    var form = document.getElementById('rbac-grant-form');
    var roleEl = document.getElementById('grant-role-id');
    if (roleEl && roleEl.options.length <= 4) {
      populateRoleSelect(roleEl, roleEl.value || 'entomologist');
    }

    if (!modal || !form || form.dataset.r1Bound === '1') return;
    form.dataset.r1Bound = '1';

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        openGrantModal(null, rbacModalOpts);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', closeRbacGrantModal);
    }
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeRbacGrantModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) {
        closeRbacGrantModal();
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('grant-user-name');
      var emailEl = document.getElementById('grant-user-email');
      var roleSelect = document.getElementById('grant-role-id');
      var regionEl = document.getElementById('grant-region');
      var taxonEl = document.getElementById('grant-taxon-scope');
      var daysEl = document.getElementById('grant-days');
      var errEl = document.getElementById('grant-form-error');

      var fullName = (nameEl ? nameEl.value : '').trim();
      var email = (emailEl ? emailEl.value : '').trim().toLowerCase();
      var personaId = roleSelect ? roleSelect.value : 'member';
      var regionScope = (regionEl ? regionEl.value : '').trim() || 'Toàn ĐBSCL (13 tỉnh)';
      var taxonScope = (taxonEl ? taxonEl.value : '').trim() || 'Theo phân công';
      var days = parseInt(daysEl ? daysEl.value : '90', 10) || 90;
      var delegationExpiry = computeExpiryFromDays(days);

      if (!email) {
        var slug = getDom().foldText(fullName).replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'canbo';
        var rMeta = findRoleMeta(personaId);
        email = slug + (rMeta.actorType === 'SYSTEM' ? '@system.biosphere-wiki.vn' : '@biosphere-wiki.vn');
      }

      if (!root.WIKI_STORE) return;
      var res;
      if (rbacEditingUserId) {
        res = root.WIKI_STORE.updateAccount(rbacEditingUserId, {
          fullName: fullName,
          email: email,
          personaId: personaId,
          regionScope: regionScope,
          taxonScope: taxonScope,
          delegationExpiry: delegationExpiry
        });
      } else {
        res = root.WIKI_STORE.createAccount({
          fullName: fullName,
          email: email,
          personaId: personaId,
          regionScope: regionScope,
          taxonScope: taxonScope,
          delegationExpiry: delegationExpiry,
          status: 'active'
        });
      }

      if (!res || !res.ok) {
        var errMsg = (res && res.error) || 'Không thể lưu thông tin tài khoản.';
        if (errEl) {
          errEl.textContent = errMsg;
          errEl.hidden = false;
        }
        notify('Không thể cập nhật phân quyền', errMsg, true);
        return;
      }

      var acc = res.account;
      var actionCode = rbacEditingUserId ? 'UPDATE_USER_ROLE' : 'GRANT_ROLE';
      var summary = acc.fullName + ' · ' + cleanText(findRoleMeta(acc.personaId).label) + ' · ' + acc.regionScope + ' · hạn ' + acc.delegationExpiry;
      emitAuditToCaller(rbacModalOpts, actionCode, summary, acc.actorType === 'SYSTEM', acc);
      notify(rbacEditingUserId ? 'Đã cập nhật vai trò và phạm vi' : 'Đã cấp tài khoản và vai trò mới', summary);
      closeRbacGrantModal();
      if (activeUserRolesHost) {
        renderUserRolesTab(activeUserRolesHost, activeUserRolesOpts);
      }
    });
  }

  function renderUserRolesTab(container, opts) {
    if (!container) return;
    activeUserRolesHost = container;
    if (opts) activeUserRolesOpts = opts;
    var D = getDom();
    D.clear(container);

    if (!root.WIKI_STORE || typeof root.WIKI_STORE.listAccounts !== 'function') {
      container.appendChild(D.el('div', {
        className: 'p-lg text-center text-on-surface-muted font-body text-body-md',
        textContent: 'Chưa tải được danh sách tài khoản.'
      }));
      return;
    }

    var lockedActor = isCurrentActorLocked();
    var canWrite = canManageAccounts();
    var allAccounts = root.WIKI_STORE.listAccounts({});
    var q = D.foldText(rbacTabState.q);
    var filtered = allAccounts.filter(function (acc) {
      if (rbacTabState.branch !== 'all' && acc.actorType !== rbacTabState.branch) return false;
      if (rbacTabState.status !== 'all' && acc.status !== rbacTabState.status) return false;
      if (q) {
        var hay = D.foldText([acc.userId, acc.fullName, acc.email, acc.personaId, acc.title, acc.regionScope, acc.taxonScope].join(' '));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var wrap = D.el('div', { className: 'flex flex-col gap-md p-md' });

    if (lockedActor) {
      wrap.appendChild(D.el('div', {
        role: 'alert',
        className: 'rounded-lg border-2 border-error bg-surface p-md flex flex-col gap-xs'
      }, [
        D.el('strong', { className: 'font-body text-title-md text-error', textContent: 'Tài khoản đang bị khóa' }),
        D.el('p', {
          className: 'font-body text-body-md text-on-surface',
          textContent: 'Tài khoản "' + lockedActor.fullName + '" đã bị khóa hoặc thu hồi quyền. Mọi thao tác cấp vai trò, sửa phạm vi hoặc thay đổi trạng thái đã bị vô hiệu hóa.'
        })
      ]));
    }

    // Thanh công cụ lọc nhanh trên Tab UserRoles & ABAC
    var toolbar = D.el('div', { className: 'flex flex-wrap items-center justify-between gap-sm border-b border-outline pb-md' });
    var searchInp = D.el('input', {
      type: 'search',
      id: 'rbac-userroles-search',
      value: rbacTabState.q,
      placeholder: 'Tìm họ tên, email, vai trò hoặc phạm vi…',
      'aria-label': 'Tìm tài khoản và phạm vi',
      className: 'au-toolbar-search flex-1 min-w-[200px] rounded bg-surface border border-outline px-md py-xs font-body text-body-md text-on-surface'
    });
    searchInp.addEventListener('input', function () {
      rbacTabState.q = searchInp.value;
      renderUserRolesTab(container, activeUserRolesOpts);
      var reFocus = document.getElementById('rbac-userroles-search');
      if (reFocus) {
        reFocus.focus();
        try { reFocus.setSelectionRange(reFocus.value.length, reFocus.value.length); } catch (_) {}
      }
    });

    var branchSel = D.el('select', {
      id: 'rbac-userroles-branch',
      'aria-label': 'Lọc nhánh tài khoản',
      className: 'au-toolbar-select rounded bg-surface border border-outline px-sm py-xs font-body text-label-sm text-on-surface'
    }, [
      D.el('option', { value: 'all', textContent: 'Tất cả tài khoản', selected: rbacTabState.branch === 'all' }),
      D.el('option', { value: 'USER', textContent: 'Con người', selected: rbacTabState.branch === 'USER' }),
      D.el('option', { value: 'SYSTEM', textContent: 'Hệ thống tự động', selected: rbacTabState.branch === 'SYSTEM' })
    ]);
    branchSel.addEventListener('change', function () {
      rbacTabState.branch = branchSel.value;
      renderUserRolesTab(container, activeUserRolesOpts);
    });

    var statusSel = D.el('select', {
      id: 'rbac-userroles-status',
      'aria-label': 'Lọc trạng thái tài khoản',
      className: 'rounded bg-surface border border-outline px-sm py-xs font-body text-label-sm text-on-surface'
    }, [
      D.el('option', { value: 'all', textContent: 'Mọi trạng thái', selected: rbacTabState.status === 'all' }),
      D.el('option', { value: 'active', textContent: 'Đang hoạt động', selected: rbacTabState.status === 'active' }),
      D.el('option', { value: 'pending_verify', textContent: 'Chờ xác minh', selected: rbacTabState.status === 'pending_verify' }),
      D.el('option', { value: 'locked', textContent: 'Đã khóa', selected: rbacTabState.status === 'locked' }),
      D.el('option', { value: 'deleted', textContent: 'Đã xóa mềm', selected: rbacTabState.status === 'deleted' })
    ]);
    statusSel.addEventListener('change', function () {
      rbacTabState.status = statusSel.value;
      renderUserRolesTab(container, activeUserRolesOpts);
    });

    var addBtn = D.el('button', {
      type: 'button',
      id: 'rbac-userroles-add-btn',
      disabled: !canWrite,
      className: 'px-md py-xs rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm disabled:opacity-50',
      textContent: 'Tạo tài khoản',
      onClick: function () { openGrantModal(null, activeUserRolesOpts); }
    });

    toolbar.appendChild(searchInp);
    toolbar.appendChild(branchSel);
    toolbar.appendChild(statusSel);
    toolbar.appendChild(addBtn);
    wrap.appendChild(toolbar);

    if (!filtered.length) {
      wrap.appendChild(D.el('p', {
        className: 'py-lg text-center font-body text-body-md text-on-surface-muted',
        textContent: 'Không có tài khoản nào khớp bộ lọc hiện tại.'
      }));
      container.appendChild(wrap);
      return;
    }

    var listEl = D.el('div', { className: 'divide-y divide-outline' });
    filtered.forEach(function (acc) {
      var rMeta = findRoleMeta(acc.personaId || acc.roleId);
      var stMeta = getStatusMeta(acc.status);
      var isSys = acc.actorType === 'SYSTEM';
      var isProtected = acc.userId === 'U-DIR-001';
      var isConfirmingDel = rbacTabState.confirmDeleteId === acc.userId;

      var row = D.el('div', {
        className: 'py-md flex flex-col lg:flex-row lg:items-center justify-between gap-md',
        dataset: { userId: acc.userId }
      });

      var infoCol = D.el('div', { className: 'flex flex-col gap-xs min-w-0' }, [
        D.el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
          D.el('strong', { className: 'font-body text-title-md text-on-surface', textContent: acc.fullName }),
          D.el('span', {
            className: 'px-xs py-0.5 rounded font-body text-label-sm ' + (isSys ? 'bg-error text-on-error' : 'bg-primary/10 text-primary-strong'),
            textContent: actorLabel(acc.actorType) + ' · ' + cleanText(rMeta.label)
          }),
          D.el('span', { className: stMeta.cls, textContent: stMeta.label }),
          acc.loginAllowed === false
            ? D.el('span', { className: 'px-xs py-0.5 rounded border border-error text-error font-body text-label-sm', textContent: 'Không đăng nhập trang web' })
            : null
        ]),
        D.el('p', {
          className: 'font-body text-body-md text-on-surface-muted',
          textContent: (acc.title || rMeta.label) + ' · ' + (acc.station || 'ĐBSCL') + ' (' + acc.email + ')'
        }),
        D.el('div', { className: 'flex flex-wrap gap-sm font-body text-label-sm text-on-surface-muted' }, [
          D.el('span', {}, ['Vùng: ', D.el('strong', { className: 'text-on-surface', textContent: acc.regionScope || 'Toàn ĐBSCL' })]),
          D.el('span', {}, ['· Loài: ', D.el('strong', { className: 'text-on-surface', textContent: acc.taxonScope || 'Tất cả' })]),
          D.el('span', {}, ['· Hạn: ' + (acc.delegationExpiry || '2027-12-31')])
        ])
      ]);

      var primaryAction = D.el('button', {
        type: 'button',
        disabled: !canWrite,
        className: 'min-h-11 px-md rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm disabled:opacity-50',
        textContent: 'Sửa phạm vi',
        'aria-label': 'Sửa vai trò và phạm vi của ' + acc.fullName,
        onClick: function () { openGrantModal(acc.userId, activeUserRolesOpts); }
      });
      var secondaryActions = [];
      if (!isSys && acc.status !== 'deleted') {
        secondaryActions.push(D.el('button', {
          type: 'button',
          className: 'min-h-11 px-sm rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-primary-strong',
          textContent: 'Xem với vai trò này',
          'aria-label': 'Xem giao diện với vai trò của ' + acc.fullName,
          onClick: function () {
            if (root.WIKI_ROLES && typeof root.WIKI_ROLES.setPersona === 'function') {
              root.WIKI_ROLES.setPersona(acc.personaId || acc.roleId);
            } else if (root.WIKI_ROLES && typeof root.WIKI_ROLES.setRole === 'function') {
              root.WIKI_ROLES.setRole(acc.roleId);
            }
          }
        }));
      }
      if (acc.status !== 'deleted') {
        var nextLockStatus = acc.status === 'locked' ? 'active' : 'locked';
        secondaryActions.push(D.el('button', {
          type: 'button',
          disabled: !canWrite || isProtected,
          className: 'min-h-11 px-sm rounded border font-body text-label-sm disabled:opacity-50 ' +
            (acc.status === 'locked' ? 'border-primary text-primary-strong hover:bg-primary/10' : 'border-outline text-error hover:border-error'),
          textContent: acc.status === 'locked' ? 'Mở khóa' : 'Khóa',
          'aria-label': (acc.status === 'locked' ? 'Mở khóa ' : 'Khóa ') + acc.fullName,
          onClick: function () {
            var res = root.WIKI_STORE.setAccountStatus(acc.userId, nextLockStatus, 'Cập nhật từ quản trị phân quyền');
            if (!res.ok) { notify('Không thể cập nhật trạng thái', cleanText(res.error), true); return; }
            emitAuditToCaller(activeUserRolesOpts, nextLockStatus === 'locked' ? 'LOCK_ACCOUNT' : 'ACTIVATE_ACCOUNT', acc.fullName + ' · ' + getStatusMeta(nextLockStatus).label, nextLockStatus === 'locked', res.account);
            notify(nextLockStatus === 'locked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', acc.fullName);
            renderUserRolesTab(container, activeUserRolesOpts);
          }
        }));
        if (isConfirmingDel) {
          secondaryActions.push(D.el('button', {
            type: 'button', disabled: !canWrite || isProtected,
            className: 'min-h-11 px-sm rounded bg-error text-on-error font-body text-label-sm',
            textContent: 'Xác nhận xóa mềm',
            'aria-label': 'Xác nhận xóa mềm ' + acc.fullName,
            onClick: function () {
              var res = root.WIKI_STORE.setAccountStatus(acc.userId, 'deleted', 'Xóa mềm từ quản trị phân quyền');
              rbacTabState.confirmDeleteId = null;
              if (!res.ok) { notify('Không thể xóa mềm', cleanText(res.error), true); return; }
              emitAuditToCaller(activeUserRolesOpts, 'DELETE_ACCOUNT', acc.fullName + ' · Đã xóa mềm', true, res.account);
              notify('Đã xóa mềm tài khoản', acc.fullName);
              renderUserRolesTab(container, activeUserRolesOpts);
            }
          }));
          secondaryActions.push(D.el('button', {
            type: 'button',
            className: 'min-h-11 px-sm rounded border border-outline bg-surface font-body text-label-sm text-on-surface-muted',
            textContent: 'Hủy',
            onClick: function () { rbacTabState.confirmDeleteId = null; renderUserRolesTab(container, activeUserRolesOpts); }
          }));
        } else {
          secondaryActions.push(D.el('button', {
            type: 'button', disabled: !canWrite || isProtected,
            className: 'min-h-11 px-sm rounded border border-outline text-error hover:border-error font-body text-label-sm disabled:opacity-50',
            textContent: isProtected ? 'Được bảo vệ' : 'Xóa mềm',
            'aria-label': 'Xóa mềm ' + acc.fullName,
            onClick: function () { rbacTabState.confirmDeleteId = acc.userId; renderUserRolesTab(container, activeUserRolesOpts); }
          }));
        }
      } else {
        secondaryActions.push(D.el('button', {
          type: 'button', disabled: !canWrite,
          className: 'min-h-11 px-sm rounded border border-primary text-primary-strong font-body text-label-sm disabled:opacity-50',
          textContent: 'Khôi phục',
          'aria-label': 'Khôi phục ' + acc.fullName,
          onClick: function () {
            var res = root.WIKI_STORE.setAccountStatus(acc.userId, 'active', 'Khôi phục từ quản trị phân quyền');
            if (!res.ok) { notify('Không thể khôi phục', cleanText(res.error), true); return; }
            emitAuditToCaller(activeUserRolesOpts, 'RESTORE_ACCOUNT', acc.fullName + ' · Đang hoạt động', false, res.account);
            notify('Đã khôi phục tài khoản', acc.fullName);
            renderUserRolesTab(container, activeUserRolesOpts);
          }
        }));
      }
      var actionWrap = D.el('div', { className: 'au-row-actions flex flex-wrap items-start gap-xs shrink-0' }, [
        primaryAction,
        secondaryActions.length ? D.el('details', { className: 'au-more-actions' }, [
          D.el('summary', { 'aria-label': 'Thao tác khác cho ' + acc.fullName }, 'Thao tác khác'),
          D.el('div', { className: 'au-more-actions-body' }, secondaryActions)
        ]) : null
      ]);

      row.appendChild(infoCol);
      row.appendChild(actionWrap);
      listEl.appendChild(row);
    });

    wrap.appendChild(listEl);
    container.appendChild(wrap);
  }

  // =========================================================================
  // 2. ADMIN-USERS.HTML — Giao diện CRUD Tài khoản 41 Vai trò Độc lập
  // =========================================================================
  function initAdminUsers() {
    var mainEl = document.getElementById('main-admin-users');
    var tbody = document.getElementById('au-tbody');
    if (!mainEl || !tbody || !root.WIKI_STORE) return;
    if (mainEl.dataset.r1Init === '1') return;
    mainEl.dataset.r1Init = '1';

    var D = getDom();
    var searchInp = document.getElementById('au-search');
    var branchSel = document.getElementById('au-branch-filter');
    var statusSel = document.getElementById('au-status-filter');
    var createBtn = document.getElementById('au-create-btn');
    var statusTextEl = document.getElementById('au-status');
    var lockedBanner = document.getElementById('au-locked-banner');
    var kpiBar = document.getElementById('au-kpi-summary');

    // Modal Tạo / Sửa tài khoản
    var formModal = document.getElementById('au-form-modal');
    var formEl = document.getElementById('au-account-form');
    var modalTitle = document.getElementById('au-modal-title');
    var closeFormBtn = document.getElementById('au-close-form-btn');
    var cancelFormBtn = document.getElementById('au-cancel-form-btn');
    var formErrEl = document.getElementById('au-form-error');
    var fName = document.getElementById('au-field-fullname');
    var fEmail = document.getElementById('au-field-email');
    var fRole = document.getElementById('au-field-role');
    var fStation = document.getElementById('au-field-station');
    var fRegion = document.getElementById('au-field-region');
    var fTaxon = document.getElementById('au-field-taxon');
    var fExpiry = document.getElementById('au-field-expiry');
    var fStatus = document.getElementById('au-field-status');
    var fCoi = document.getElementById('au-field-coi');
    var fRoleHint = document.getElementById('au-role-login-hint');

    // Drawer Chi tiết tài khoản
    var detailDrawer = document.getElementById('au-detail-drawer');
    var drawerBody = document.getElementById('au-drawer-body');
    var closeDrawerBtn = document.getElementById('au-close-drawer-btn');

    // Modal Xác nhận Xóa mềm
    var confirmModal = document.getElementById('au-confirm-modal');
    var confirmTitle = document.getElementById('au-confirm-title');
    var confirmDesc = document.getElementById('au-confirm-desc');
    var confirmReason = document.getElementById('au-confirm-reason');
    var confirmSubmitBtn = document.getElementById('au-confirm-submit');
    var confirmCancelBtn = document.getElementById('au-confirm-cancel');

    var editingUserId = null;
    var pendingDeleteUserId = null;
    var lastFocusedEl = null;

    function updateRoleHint() {
      if (!fRole || !fRoleHint) return;
      var meta = findRoleMeta(fRole.value);
      if (meta.actorType === 'SYSTEM') {
        fRoleHint.textContent = 'Hệ thống tự động: không đăng nhập trang web, chỉ gửi đề xuất qua dịch vụ nội bộ và không tự duyệt khoa học.';
        fRoleHint.className = 'font-body text-label-sm text-error';
      } else {
        fRoleHint.textContent = 'Con người · Quyền ' + tierLabel(meta.baseTier) + ' · ' + cleanText(meta.groupLabel || 'Đồng bằng sông Cửu Long') + '.';
        fRoleHint.className = 'font-body text-label-sm text-primary-strong';
      }
    }

    function openAccountFormModal(userIdOrNull) {
      if (!formModal || !formEl) return;
      if (!canManageAccounts()) {
        notify('Không đủ quyền', 'Cần vai trò Quản trị viên hoặc Viện trưởng đang hoạt động (không bị khóa) để thao tác.', true);
        return;
      }
      lastFocusedEl = document.activeElement;
      if (formErrEl) {
        formErrEl.hidden = true;
        formErrEl.textContent = '';
      }

      var acc = userIdOrNull ? root.WIKI_STORE.getAccount(userIdOrNull) : null;
      if (acc) {
        editingUserId = acc.userId;
        if (modalTitle) modalTitle.textContent = 'Chỉnh sửa ' + acc.fullName;
        populateRoleSelect(fRole, acc.personaId || acc.roleId);
        if (fName) fName.value = acc.fullName || '';
        if (fEmail) fEmail.value = acc.email || '';
        if (fStation) fStation.value = acc.station || '';
        if (fRegion) fRegion.value = acc.regionScope || 'Toàn ĐBSCL (13 tỉnh)';
        if (fTaxon) fTaxon.value = acc.taxonScope || '';
        if (fExpiry) fExpiry.value = /^\d{4}-\d{2}-\d{2}$/.test(acc.delegationExpiry || '') ? acc.delegationExpiry : '2027-12-31';
        if (fStatus) {
          fStatus.value = acc.status || 'active';
          fStatus.disabled = acc.userId === 'U-DIR-001';
        }
        if (fCoi) fCoi.checked = !!acc.coiDeclared;
      } else {
        editingUserId = null;
        if (modalTitle) modalTitle.textContent = 'Tạo tài khoản mới';
        populateRoleSelect(fRole, 'field_contributor');
        if (fName) fName.value = '';
        if (fEmail) fEmail.value = '';
        if (fStation) fStation.value = 'Trạm Cần Thơ – Hậu Giang';
        if (fRegion) fRegion.value = 'Cần Thơ · An Giang · Đồng Tháp';
        if (fTaxon) fTaxon.value = 'Côn trùng & Thiên địch';
        if (fExpiry) fExpiry.value = '2027-12-31';
        if (fStatus) {
          fStatus.value = 'active';
          fStatus.disabled = false;
        }
        if (fCoi) fCoi.checked = false;
      }
      updateRoleHint();
      formModal.hidden = false;
      if (fName && typeof fName.focus === 'function') {
        setTimeout(function () { try { fName.focus(); } catch (_) {} }, 10);
      }
    }

    function closeAccountFormModal() {
      if (!formModal || formModal.hidden) return;
      formModal.hidden = true;
      editingUserId = null;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        try { lastFocusedEl.focus(); } catch (_) {}
      }
      lastFocusedEl = null;
    }

    function openDetailDrawer(userId) {
      if (!detailDrawer || !drawerBody) return;
      var acc = root.WIKI_STORE.getAccount(userId);
      if (!acc) return;
      lastFocusedEl = document.activeElement;
      D.clear(drawerBody);

      var rMeta = findRoleMeta(acc.personaId || acc.roleId);
      var stMeta = getStatusMeta(acc.status);
      var isSys = acc.actorType === 'SYSTEM';

      drawerBody.appendChild(D.el('div', { className: 'rounded-lg border border-outline bg-surface p-md flex flex-col gap-xs' }, [
        D.el('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
          D.el('span', { className: 'font-body text-label-sm text-primary-strong font-medium', textContent: actorLabel(acc.actorType) }),
          D.el('span', { className: stMeta.cls, textContent: stMeta.label })
        ]),
        D.el('h3', { className: 'font-headline text-headline-md text-on-surface', textContent: acc.fullName }),
        D.el('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: acc.email }),
        D.el('div', { className: 'flex flex-wrap gap-xs pt-xs' }, [
          D.el('span', {
            className: 'px-sm py-0.5 rounded font-body text-label-sm ' + (isSys ? 'bg-error text-on-error' : 'bg-primary/10 text-primary-strong'),
            textContent: cleanText(rMeta.label) + ' · ' + cleanText(rMeta.groupLabel || tierLabel(acc.roleId))
          }),
          D.el('span', {
            className: 'px-sm py-0.5 rounded border font-body text-label-sm ' + (acc.loginAllowed ? 'border-primary text-primary-strong' : 'border-error text-error'),
            textContent: acc.loginAllowed ? 'Được đăng nhập trang web' : 'Không đăng nhập trang web'
          })
        ])
      ]));

      var abacRows = [
        ['Mức quyền', tierLabel(acc.roleId)],
        ['Đơn vị / Trạm', acc.station || '—'],
        ['Phạm vi vùng', acc.regionScope || 'Toàn Đồng bằng sông Cửu Long'],
        ['Phạm vi nhóm loài', acc.taxonScope || 'Tất cả'],
        ['Chính sách tọa độ', cleanText(acc.coordPolicy || 'Làm mờ tọa độ nhạy cảm')],
        ['Hạn ủy quyền', acc.delegationExpiry || '2027-12-31'],
        ['Xung đột lợi ích', acc.coiDeclared ? 'Đã khai báo' : 'Chưa khai báo'],
        ['Xác thực hai lớp', acc.mfaEnabled ? 'Đang bật' : 'Chưa bật'],
      ];

      var abacCard = D.el('div', { className: 'rounded-lg border border-outline bg-surface-card p-md flex flex-col gap-xs' }, [
        D.el('h4', { className: 'font-mono text-mono-sm text-primary-strong pb-xs border-b border-outline', textContent: 'Phạm vi và bảo mật' })
      ]);
      abacRows.forEach(function (pair) {
        abacCard.appendChild(D.el('div', { className: 'flex justify-between gap-sm py-xs border-b border-outline last:border-b-0 font-body text-label-sm' }, [
          D.el('span', { className: 'text-on-surface-muted', textContent: pair[0] }),
          D.el('span', { className: 'text-on-surface font-medium text-right', textContent: String(pair[1]) })
        ]));
      });
      drawerBody.appendChild(abacCard);

      // Lịch sử kiểm toán gần nhất liên quan tài khoản này
      var logs = (root.WIKI_STORE.getState().auditLog || []).filter(function (l) {
        return l.actorId === acc.userId || (l.target && l.target.indexOf(acc.userId) !== -1);
      }).slice(0, 6);

      var logCard = D.el('div', { className: 'rounded-lg border border-outline bg-surface-card p-md flex flex-col gap-xs' }, [
        D.el('h4', { className: 'font-mono text-mono-sm text-primary-strong pb-xs border-b border-outline', textContent: 'Thay đổi gần đây' })
      ]);
      if (!logs.length) {
        logCard.appendChild(D.el('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Chưa có thay đổi nào được ghi cho tài khoản này.' }));
      } else {
        logs.forEach(function (l) {
          logCard.appendChild(D.el('div', { className: 'rounded border border-outline bg-surface p-sm flex flex-col gap-xs' }, [
            D.el('div', { className: 'flex justify-between gap-xs font-body text-label-sm' }, [
              D.el('span', { className: l.severity === 'warn' ? 'text-error' : 'text-primary-strong', textContent: auditActionLabel(l.action) }),
              D.el('span', { className: 'text-on-surface-muted', textContent: l.time })
            ]),
            D.el('p', { className: 'font-body text-label-sm text-on-surface', textContent: cleanText(l.target) })
          ]));
        });
      }
      drawerBody.appendChild(logCard);

      detailDrawer.hidden = false;
      if (closeDrawerBtn && typeof closeDrawerBtn.focus === 'function') {
        setTimeout(function () { try { closeDrawerBtn.focus(); } catch (_) {} }, 10);
      }
    }

    function closeDetailDrawer() {
      if (!detailDrawer || detailDrawer.hidden) return;
      detailDrawer.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        try { lastFocusedEl.focus(); } catch (_) {}
      }
      lastFocusedEl = null;
    }

    function openConfirmDeleteModal(acc) {
      if (!confirmModal || !acc) return;
      if (acc.userId === 'U-DIR-001') {
        notify('Tài khoản được bảo vệ', 'Không thể xóa tài khoản Viện trưởng gốc.', true);
        return;
      }
      lastFocusedEl = document.activeElement;
      pendingDeleteUserId = acc.userId;
      if (confirmTitle) confirmTitle.textContent = 'Xóa mềm ' + acc.fullName + '?';
      if (confirmDesc) {
        confirmDesc.textContent = 'Tài khoản "' + acc.fullName + '" (' + acc.email + ') sẽ bị chặn quyền ghi ngay. Bạn có thể khôi phục sau.';
      }
      if (confirmReason) confirmReason.value = 'Thu hồi quyền theo quyết định quản trị';
      confirmModal.hidden = false;
      if (confirmSubmitBtn && typeof confirmSubmitBtn.focus === 'function') {
        setTimeout(function () { try { confirmSubmitBtn.focus(); } catch (_) {} }, 10);
      }
    }

    function closeConfirmDeleteModal() {
      if (!confirmModal || confirmModal.hidden) return;
      confirmModal.hidden = true;
      pendingDeleteUserId = null;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        try { lastFocusedEl.focus(); } catch (_) {}
      }
      lastFocusedEl = null;
    }

    function renderUsersTable() {
      var lockedActor = isCurrentActorLocked();
      var canWrite = canManageAccounts();

      if (lockedBanner) {
        if (lockedActor) {
          lockedBanner.hidden = false;
          D.clear(lockedBanner);
          lockedBanner.appendChild(D.el('strong', {
            className: 'font-body text-title-md text-error block',
            textContent: 'Tài khoản đang bị khóa'
          }));
          lockedBanner.appendChild(D.el('p', {
            className: 'font-body text-body-md text-on-surface mt-xs',
            textContent: 'Bạn đang xem với vai trò "' + lockedActor.fullName + '" và tài khoản này đang bị khóa. Mọi thao tác tạo, sửa, khóa hoặc xóa đã bị vô hiệu hóa.'
          }));
        } else {
          lockedBanner.hidden = true;
        }
      }

      if (createBtn) createBtn.disabled = !canWrite;

      var all = root.WIKI_STORE.listAccounts({});
      var q = searchInp ? searchInp.value : '';
      var br = branchSel ? branchSel.value : 'all';
      var st = statusSel ? statusSel.value : 'all';

      var filtered = root.WIKI_STORE.listAccounts({
        q: q,
        actorType: br,
        status: st
      });

      if (kpiBar) {
        D.clear(kpiBar);
        var userCnt = all.filter(function (a) { return a.actorType === 'USER'; }).length;
        var sysCnt = all.filter(function (a) { return a.actorType === 'SYSTEM'; }).length;
        var lockCnt = all.filter(function (a) { return a.status === 'locked' || a.status === 'deleted'; }).length;
        [
          { label: 'Tổng tài khoản', val: String(all.length), tone: 'text-primary-strong' },
          { label: 'Con người', val: String(userCnt), tone: 'text-primary-strong' },
          { label: 'Hệ thống tự động', val: String(sysCnt), tone: 'text-error' },
          { label: 'Đang khóa hoặc đã thu hồi', val: String(lockCnt), tone: 'text-error' }
        ].forEach(function (k) {
          kpiBar.appendChild(D.el('div', { className: 'au-kpi-card rounded-lg border border-outline bg-surface-card p-md' }, [
            D.el('span', { className: 'font-body text-label-sm text-on-surface-muted block', textContent: k.label }),
            D.el('strong', { className: 'au-kpi-value font-body text-headline-md ' + k.tone, textContent: k.val })
          ]));
        });
      }

      D.clear(tbody);
      if (!filtered.length) {
        tbody.appendChild(D.el('tr', {}, [
          D.el('td', {
            colSpan: 5,
            className: 'py-xl text-center font-body text-body-md text-on-surface-muted',
            textContent: 'Không tìm thấy tài khoản nào khớp bộ lọc tìm kiếm.'
          })
        ]));
      } else {
        filtered.forEach(function (acc) {
          var rMeta = findRoleMeta(acc.personaId || acc.roleId);
          var stMeta = getStatusMeta(acc.status);
          var isSys = acc.actorType === 'SYSTEM';
          var isProtected = acc.userId === 'U-DIR-001';

          var tr = D.el('tr', {
            className: 'user-row border-b border-outline',
            dataset: { userId: acc.userId, actorType: acc.actorType, status: acc.status }
          });

          // Cột 1: Tài khoản
          tr.appendChild(D.el('td', { className: 'py-md pr-md align-top' }, [
            D.el('div', { className: 'font-body text-label-lg text-on-surface font-medium', textContent: acc.fullName }),
            D.el('div', { className: 'font-body text-label-sm text-on-surface-muted', textContent: acc.email }),
          ]));

          // Cột 2: Nhánh & 41 Vai trò
          tr.appendChild(D.el('td', { className: 'py-md pr-md align-top' }, [
            D.el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
              D.el('span', {
                className: 'inline-flex items-center px-sm py-xs rounded-full border font-body text-label-sm ' +
                  (isSys ? 'bg-error text-on-error border-error' : 'bg-surface border-outline text-primary-strong'),
                textContent: actorLabel(acc.actorType)
              }),
              D.el('span', { className: 'font-body text-label-sm text-on-surface font-medium', textContent: cleanText(rMeta.label) })
            ]),
            D.el('div', { className: 'font-body text-label-sm text-on-surface-muted mt-xs', textContent: cleanText(rMeta.groupLabel || tierLabel(acc.roleId)) }),
            acc.loginAllowed === false
              ? D.el('span', { className: 'inline-block mt-xs font-body text-label-sm text-error', textContent: 'Không đăng nhập trang web' })
              : null
          ]));

          // Cột 3: Phạm vi ABAC
          tr.appendChild(D.el('td', { className: 'py-md pr-md align-top font-body text-body-md text-on-surface-muted' }, [
            D.el('div', { className: 'text-on-surface font-medium text-label-sm', textContent: acc.station || '—' }),
            D.el('div', { className: 'text-label-sm', textContent: 'Vùng: ' + (acc.regionScope || 'Toàn ĐBSCL') }),
          ]));

          // Cột 4: Trạng thái
          tr.appendChild(D.el('td', { className: 'py-md pr-md align-top' }, [
            D.el('span', { className: stMeta.cls, textContent: stMeta.label }),
            acc.coiDeclared
              ? D.el('span', { className: 'block mt-xs font-body text-label-sm text-primary-strong', textContent: 'Xung đột lợi ích: đã khai báo' })
              : D.el('span', { className: 'block mt-xs font-body text-label-sm text-on-surface-muted', textContent: 'Xung đột lợi ích: chưa khai báo' })
          ]));

          // Một hành động chính; các thao tác còn lại thu gọn nhưng vẫn có nhãn rõ.
          var btnView = D.el('button', {
            type: 'button',
            className: 'min-h-11 px-md rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm',
            textContent: 'Xem',
            'aria-label': 'Xem hồ sơ ' + acc.fullName,
            onClick: function () { openDetailDrawer(acc.userId); }
          });
          var secondaryActions = [D.el('button', {
            type: 'button', disabled: !canWrite,
            className: 'min-h-11 px-sm rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm text-primary-strong disabled:opacity-50',
            textContent: 'Sửa',
            'aria-label': 'Sửa tài khoản ' + acc.fullName,
            onClick: function () { openAccountFormModal(acc.userId); }
          })];
          if (acc.status !== 'deleted') {
            var targetLock = acc.status === 'locked' ? 'active' : 'locked';
            secondaryActions.push(D.el('button', {
              type: 'button', disabled: !canWrite || isProtected,
              className: 'min-h-11 px-sm rounded border font-body text-label-sm disabled:opacity-50 ' +
                (acc.status === 'locked' ? 'border-primary text-primary-strong' : 'border-outline text-error hover:border-error'),
              textContent: acc.status === 'locked' ? 'Mở khóa' : 'Khóa',
              'aria-label': (acc.status === 'locked' ? 'Mở khóa ' : 'Khóa ') + acc.fullName,
              onClick: function () {
                var res = root.WIKI_STORE.setAccountStatus(acc.userId, targetLock, 'Cập nhật từ Quản trị tài khoản');
                if (!res.ok) { notify('Thao tác bị chặn', cleanText(res.error), true); return; }
                notify(targetLock === 'locked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', acc.fullName + ' · Thay đổi đã được ghi vào nhật ký.');
                renderUsersTable();
              }
            }));
            secondaryActions.push(D.el('button', {
              type: 'button', disabled: !canWrite || isProtected,
              className: 'min-h-11 px-sm rounded border border-outline text-error hover:border-error font-body text-label-sm disabled:opacity-50',
              textContent: isProtected ? 'Được bảo vệ' : 'Xóa mềm',
              'aria-label': 'Xóa mềm ' + acc.fullName,
              onClick: function () { openConfirmDeleteModal(acc); }
            }));
          } else {
            secondaryActions.push(D.el('button', {
              type: 'button', disabled: !canWrite,
              className: 'min-h-11 px-sm rounded border border-primary text-primary-strong font-body text-label-sm disabled:opacity-50',
              textContent: 'Khôi phục',
              'aria-label': 'Khôi phục ' + acc.fullName,
              onClick: function () {
                var res = root.WIKI_STORE.setAccountStatus(acc.userId, 'active', 'Khôi phục từ Quản trị tài khoản');
                if (!res.ok) { notify('Không thể khôi phục', cleanText(res.error), true); return; }
                notify('Đã khôi phục tài khoản', acc.fullName);
                renderUsersTable();
              }
            }));
          }
          tr.appendChild(D.el('td', { className: 'py-md align-top' }, [
            D.el('div', { className: 'au-row-actions flex flex-wrap items-start gap-xs' }, [
              btnView,
              D.el('details', { className: 'au-more-actions' }, [
                D.el('summary', { 'aria-label': 'Thao tác khác cho ' + acc.fullName }, 'Thao tác khác'),
                D.el('div', { className: 'au-more-actions-body' }, secondaryActions)
              ])
            ])
          ]));

          tbody.appendChild(tr);
        });
      }

      if (statusTextEl) {
        statusTextEl.textContent = 'Đang hiển thị ' + filtered.length + ' trong ' + all.length + ' tài khoản.';
      }
    }

    if (searchInp) searchInp.addEventListener('input', renderUsersTable);
    if (branchSel) branchSel.addEventListener('change', renderUsersTable);
    if (statusSel) statusSel.addEventListener('change', renderUsersTable);
    if (createBtn) createBtn.addEventListener('click', function () { openAccountFormModal(null); });
    if (fRole) fRole.addEventListener('change', updateRoleHint);

    if (closeFormBtn) closeFormBtn.addEventListener('click', closeAccountFormModal);
    if (cancelFormBtn) cancelFormBtn.addEventListener('click', closeAccountFormModal);
    if (formModal) {
      formModal.addEventListener('click', function (e) {
        if (e.target === formModal) closeAccountFormModal();
      });
    }

    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDetailDrawer);
    if (detailDrawer) {
      detailDrawer.addEventListener('click', function (e) {
        if (e.target === detailDrawer) closeDetailDrawer();
      });
    }

    if (confirmCancelBtn) confirmCancelBtn.addEventListener('click', closeConfirmDeleteModal);
    if (confirmModal) {
      confirmModal.addEventListener('click', function (e) {
        if (e.target === confirmModal) closeConfirmDeleteModal();
      });
    }
    if (confirmSubmitBtn) {
      confirmSubmitBtn.addEventListener('click', function () {
        if (!pendingDeleteUserId) return;
        var reason = (confirmReason ? confirmReason.value : '').trim() || 'Xóa mềm từ Quản trị tài khoản';
        var res = root.WIKI_STORE.setAccountStatus(pendingDeleteUserId, 'deleted', reason);
        closeConfirmDeleteModal();
        if (!res.ok) {
          notify('Không thể xóa mềm', res.error, true);
          return;
        }
        notify('Đã xóa mềm tài khoản', res.account.fullName + ' · Có thể khôi phục từ bộ lọc trạng thái.');
        renderUsersTable();
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        var payload = {
          fullName: (fName ? fName.value : '').trim(),
          email: (fEmail ? fEmail.value : '').trim(),
          personaId: fRole ? fRole.value : 'member',
          station: (fStation ? fStation.value : '').trim(),
          regionScope: (fRegion ? fRegion.value : '').trim(),
          taxonScope: (fTaxon ? fTaxon.value : '').trim(),
          delegationExpiry: (fExpiry ? fExpiry.value : '').trim() || '2027-12-31',
          status: fStatus ? fStatus.value : 'active',
          coiDeclared: !!(fCoi && fCoi.checked)
        };

        var res = editingUserId
          ? root.WIKI_STORE.updateAccount(editingUserId, payload)
          : root.WIKI_STORE.createAccount(payload);

        if (!res || !res.ok) {
          var errMsg = (res && res.error) || 'Không thể lưu tài khoản.';
          if (formErrEl) {
            formErrEl.textContent = errMsg;
            formErrEl.hidden = false;
          }
          notify('Lỗi lưu tài khoản', errMsg, true);
          return;
        }

        if (editingUserId && fStatus && !fStatus.disabled && res.account.status !== payload.status) {
          root.WIKI_STORE.setAccountStatus(editingUserId, payload.status, 'Cập nhật trong form chỉnh sửa');
        }

        var actionMsg = editingUserId ? 'Đã cập nhật tài khoản' : 'Đã tạo tài khoản mới';
        closeAccountFormModal();
        renderUsersTable();
        notify(actionMsg, res.account.fullName);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (confirmModal && !confirmModal.hidden) closeConfirmDeleteModal();
      else if (formModal && !formModal.hidden) closeAccountFormModal();
      else if (detailDrawer && !detailDrawer.hidden) closeDetailDrawer();
    });

    root.WIKI_STORE.subscribe(renderUsersTable);
    root.addEventListener('wiki:role-change', renderUsersTable);
    renderUsersTable();
  }

  root.WIKI_R1_ACCOUNTS = {
    renderUserRolesTab: renderUserRolesTab,
    openGrantModal: openGrantModal,
    bindRbacGrantModal: bindRbacGrantModal,
    initAdminUsers: initAdminUsers
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdminUsers);
  } else {
    initAdminUsers();
  }
})(typeof window !== 'undefined' ? window : globalThis);
