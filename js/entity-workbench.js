(function () {
  'use strict';
  var host = document.getElementById('entity-workbench');
  if (!host || !window.WIKI_STORE || !window.WIKI_STORE.listEntities) return;

  var clean = function (value) {
    return window.WIKI_SHELL && window.WIKI_SHELL.cleanDisplayText
      ? window.WIKI_SHELL.cleanDisplayText(value)
      : String(value || '');
  };
  var statusLabels = {
    Nhap: 'Bản nháp', ChoDuyet1: 'Chờ duyệt vòng một', ChoDuyet2: 'Chờ duyệt vòng hai',
    ChoDuyetLai: 'Cần bổ sung', TuChoi: 'Đã trả lại', DaDuyet: 'Đã xuất bản',
    Archived: 'Đã lưu trữ', archived: 'Đã lưu trữ', latest: 'Bản mới nhất',
    active: 'Đang hoạt động', locked: 'Đã khóa', deleted: 'Đã xóa mềm',
    pending_verify: 'Chờ xác minh', revoked: 'Đã thu hồi', 'Khớp': 'Đã khớp'
  };
  var fieldDefs = {
    species: [
      ['name', 'Tên tiếng Việt', 'text', true], ['latin', 'Tên khoa học', 'text', true],
      ['family', 'Họ', 'text', false], ['order', 'Bộ', 'text', false],
      ['provinces', 'Tỉnh phân bố, cách nhau bằng dấu phẩy', 'text', false],
      ['habitat', 'Sinh cảnh', 'text', false], ['desc', 'Mô tả ngắn', 'textarea', false]
    ],
    plants: [
      ['name', 'Tên tiếng Việt', 'text', true], ['latin', 'Tên khoa học', 'text', true],
      ['family', 'Họ', 'text', false], ['order', 'Bộ', 'text', false],
      ['provinces', 'Tỉnh phân bố, cách nhau bằng dấu phẩy', 'text', false],
      ['habitat', 'Sinh cảnh', 'text', false], ['desc', 'Mô tả ngắn', 'textarea', false]
    ],
    taxa: [
      ['synonymName', 'Tên đồng nghĩa', 'text', true], ['acceptedName', 'Tên được chấp nhận', 'text', true],
      ['speciesId', 'Loài liên quan', 'species', true], ['source', 'Nguồn đối chiếu', 'text', false]
    ],
    observations: [
      ['speciesId', 'Loài quan sát', 'species', true], ['province', 'Tỉnh', 'text', true],
      ['lat', 'Vĩ độ', 'number', false], ['lng', 'Kinh độ', 'number', false],
      ['habitat', 'Sinh cảnh', 'text', false], ['notes', 'Ghi chú thực địa', 'textarea', false]
    ],
    media: [
      ['title', 'Tiêu đề tư liệu', 'text', true], ['speciesId', 'Loài liên quan', 'species', true],
      ['url', 'Đường dẫn ảnh hoặc tư liệu', 'url', true], ['license', 'Giấy phép', 'text', false]
    ],
    datasets: [
      ['version', 'Phiên bản', 'text', true], ['summary', 'Tóm tắt phát hành', 'textarea', true],
      ['license', 'Giấy phép', 'text', false]
    ],
    accounts: [
      ['fullName', 'Họ tên hoặc tên dịch vụ', 'text', true], ['email', 'Email', 'email', true],
      ['personaId', 'Vai trò', 'role', true], ['station', 'Đơn vị hoặc trạm', 'text', false],
      ['regionScope', 'Phạm vi vùng', 'text', false], ['taxonScope', 'Phạm vi nhóm loài', 'text', false]
    ],
    'api-keys': [
      ['deviceName', 'Tên ứng dụng hoặc thiết bị', 'text', true],
      ['scope', 'Phạm vi quyền', 'scope', true],
      ['rateLimit', 'Giới hạn yêu cầu mỗi phút', 'number', false],
      ['expiresAt', 'Ngày hết hạn', 'date', false]
    ]
  };
  var entityLabels = {
    species: 'Loài và côn trùng', plants: 'Thực vật', taxa: 'Phân loại và tên đồng nghĩa',
    observations: 'Ghi nhận quan sát', media: 'Ảnh và tư liệu', datasets: 'Bộ dữ liệu',
    accounts: 'Tài khoản', 'api-keys': 'Khóa và ứng dụng API'
  };
  var state = { entity: 'species', q: '', status: 'all', sort: 'updatedAt', cursor: 0, limit: 8, includeArchived: false, editing: null, detail: null, secretOnce: null };

  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      var value = props[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'className') node.className = value;
      else if (key === 'textContent') node.textContent = value;
      else if (key.indexOf('on') === 0) node.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key === 'checked' || key === 'disabled' || key === 'hidden' || key === 'required') node[key] = !!value;
      else node.setAttribute(key, String(value));
    });
    (Array.isArray(children) ? children : [children]).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }
  function titleOf(rec) {
    return clean(rec.name || rec.synonymName || rec.speciesName || rec.title || rec.version || rec.fullName || rec.deviceName || 'Bản ghi');
  }
  function subtitleOf(rec) {
    return clean(rec.latin || rec.acceptedName || rec.province || rec.summary || rec.email || rec.scope || rec.license || '');
  }
  function statusOf(rec) {
    var raw = rec.status || rec.matchStatus || '';
    return statusLabels[raw] || clean(raw || 'Đang hoạt động');
  }
  function can(action, rec) {
    return window.WIKI_STORE.authorizeEntity(action, state.entity, rec || null).ok;
  }
  function availableEntities() {
    var user = window.WIKI_STORE.getCurrentUser();
    var all = Object.keys(entityLabels);
    if (!(user.actorType !== 'SYSTEM' && (user.roleId === 'admin' || user.roleId === 'director'))) {
      all = all.filter(function (entity) { return entity !== 'accounts' && entity !== 'api-keys'; });
    }
    return all;
  }
  function speciesOptions(selected) {
    var rows = window.WIKI_STORE.listEntities('species', { limit: 100, includeArchived: false }).data || [];
    var plants = window.WIKI_STORE.listEntities('plants', { limit: 100, includeArchived: false }).data || [];
    return rows.concat(plants).map(function (sp) {
      return el('option', { value: sp.id, selected: sp.id === selected }, clean(sp.name) + (sp.latin ? ' · ' + clean(sp.latin) : ''));
    });
  }
  function roleOptions(selected) {
    var catalog = window.WIKI_ROLES && window.WIKI_ROLES.ROLE_CATALOG ? window.WIKI_ROLES.ROLE_CATALOG : [];
    return catalog.map(function (role) {
      var suffix = role.actorType === 'SYSTEM' ? ' · Hệ thống tự động, không đăng nhập trang web' : ' · Con người';
      return el('option', { value: role.id, selected: role.id === selected }, clean(role.label) + suffix);
    });
  }

  function render() {
    host.replaceChildren();
    var entities = availableEntities();
    if (entities.indexOf(state.entity) === -1) state.entity = entities[0];
    var result = window.WIKI_STORE.listEntities(state.entity, {
      q: state.q, status: state.status, sort: state.sort, cursor: state.cursor,
      limit: state.limit, includeArchived: state.includeArchived
    });
    var rows = result.data || [];
    var pagination = result.pagination || { total: 0, hasMore: false };

    var entitySelect = el('select', {
      id: 'entity-workbench-type', className: 'entity-input', 'aria-label': 'Chọn loại dữ liệu',
      onchange: function (event) { state.entity = event.target.value; state.cursor = 0; state.detail = null; state.editing = null; render(); }
    }, entities.map(function (entity) {
      return el('option', { value: entity, selected: entity === state.entity }, entityLabels[entity]);
    }));
    var search = el('input', {
      id: 'entity-workbench-search', className: 'entity-input', type: 'search', value: state.q,
      placeholder: 'Tìm theo tên, tên khoa học, tỉnh hoặc nguồn…', 'aria-label': 'Tìm trong danh sách',
      oninput: function (event) { state.q = event.target.value; state.cursor = 0; renderListOnly(); }
    });
    var statusSelect = el('select', {
      className: 'entity-input', 'aria-label': 'Lọc theo trạng thái',
      onchange: function (event) { state.status = event.target.value; state.cursor = 0; render(); }
    }, [
      ['all', 'Mọi trạng thái'], ['Nhap', 'Bản nháp'], ['ChoDuyet1', 'Chờ duyệt vòng một'],
      ['ChoDuyet2', 'Chờ duyệt vòng hai'], ['ChoDuyetLai', 'Cần bổ sung'],
      ['DaDuyet', 'Đã xuất bản'], ['Archived', 'Đã lưu trữ'], ['active', 'Đang hoạt động'],
      ['locked', 'Đã khóa'], ['deleted', 'Đã xóa mềm'], ['latest', 'Bản mới nhất'], ['archived', 'Bản cũ']
    ].map(function (item) { return el('option', { value: item[0], selected: item[0] === state.status }, item[1]); }));
    var sortSelect = el('select', {
      className: 'entity-input', 'aria-label': 'Sắp xếp danh sách',
      onchange: function (event) { state.sort = event.target.value; state.cursor = 0; render(); }
    }, [
      ['updatedAt', 'Mới cập nhật'], ['createdAt', 'Mới tạo'], ['name', 'Tên'], ['status', 'Trạng thái']
    ].map(function (item) { return el('option', { value: item[0], selected: item[0] === state.sort }, item[1]); }));
    var archivedToggle = el('label', { className: 'entity-check' }, [
      el('input', {
        type: 'checkbox', checked: state.includeArchived,
        onchange: function (event) { state.includeArchived = event.target.checked; state.cursor = 0; render(); }
      }),
      'Hiện bản đã lưu trữ'
    ]);
    var createBtn = can('create') ? el('button', {
      type: 'button', className: 'entity-btn entity-btn-primary',
      onclick: function () { state.editing = {}; state.detail = null; render(); }
    }, 'Tạo mới') : null;

    host.appendChild(el('div', { className: 'entity-workbench-head' }, [
      el('div', null, [
        el('p', { className: 'entity-kicker' }, 'Vận hành · Dữ liệu lõi'),
        el('h2', null, 'Quản lý dữ liệu theo quy trình'),
        el('p', { className: 'entity-intro' }, 'Một mẫu dùng chung cho loài, thực vật, phân loại, quan sát, tư liệu và bộ dữ liệu. Mọi thay đổi đều kiểm tra quyền, phạm vi và ghi lịch sử.')
      ]),
      createBtn
    ]));
    host.appendChild(el('div', { className: 'entity-toolbar' }, [
      el('label', null, ['Loại dữ liệu', entitySelect]),
      el('label', { className: 'entity-search-label' }, ['Tìm kiếm', search]),
      el('label', null, ['Trạng thái', statusSelect]),
      el('label', null, ['Sắp xếp', sortSelect]),
      archivedToggle
    ]));
    var live = el('p', { id: 'entity-workbench-live', className: 'entity-live', role: 'status', 'aria-live': 'polite' },
      'Đang hiển thị ' + rows.length + ' trong ' + pagination.total + ' bản ghi ' + entityLabels[state.entity].toLowerCase() + '.');
    host.appendChild(live);

    var list = el('div', { id: 'entity-workbench-list', className: 'entity-list' });
    host.appendChild(list);
    renderRows(list, rows);

    host.appendChild(el('div', { className: 'entity-pagination' }, [
      el('button', {
        type: 'button', className: 'entity-btn', disabled: state.cursor === 0,
        onclick: function () { state.cursor = Math.max(0, state.cursor - state.limit); render(); }
      }, 'Trang trước'),
      el('span', null, pagination.total ? ('Bản ghi ' + (state.cursor + 1) + '–' + Math.min(state.cursor + rows.length, pagination.total) + ' / ' + pagination.total) : 'Chưa có bản ghi'),
      el('button', {
        type: 'button', className: 'entity-btn', disabled: !pagination.hasMore,
        onclick: function () { state.cursor += state.limit; render(); }
      }, 'Trang sau')
    ]));

    if (state.secretOnce) {
      host.appendChild(el('section', { className: 'entity-panel', 'aria-label': 'Khóa API chỉ hiện một lần' }, [
        el('div', { className: 'entity-panel-head' }, [
          el('h3', null, 'Khóa API chỉ hiện một lần'),
          el('button', { type: 'button', className: 'entity-btn', onclick: function () { state.secretOnce = null; render(); } }, 'Đã lưu, ẩn khóa')
        ]),
        el('p', { className: 'entity-muted' }, 'Hãy lưu khóa vào trình quản lý mật khẩu ngay. Sau khi ẩn, hệ thống chỉ còn hiện phần đầu và cuối của khóa.'),
        el('code', { className: 'api-contract-raw' }, state.secretOnce)
      ]));
    }
    if (state.editing) host.appendChild(renderForm());
    if (state.detail) host.appendChild(renderDetail(state.detail));
  }

  function renderListOnly() {
    var list = document.getElementById('entity-workbench-list');
    var live = document.getElementById('entity-workbench-live');
    if (!list) { render(); return; }
    var result = window.WIKI_STORE.listEntities(state.entity, {
      q: state.q, status: state.status, sort: state.sort, cursor: state.cursor,
      limit: state.limit, includeArchived: state.includeArchived
    });
    renderRows(list, result.data || []);
    if (live) live.textContent = 'Tìm thấy ' + (result.pagination ? result.pagination.total : 0) + ' bản ghi phù hợp.';
  }

  function actionButton(label, rec, handler, primary) {
    return el('button', {
      type: 'button', className: 'entity-btn' + (primary ? ' entity-btn-primary' : ''),
      'aria-label': label + ' ' + titleOf(rec), onclick: handler
    }, label);
  }
  function notifyResult(result, success) {
    if (window.WIKI_SHELL && window.WIKI_SHELL.showToast) {
      window.WIKI_SHELL.showToast(result && result.ok ? success : 'Chưa thực hiện được',
        result && result.ok ? 'Thay đổi đã được ghi vào lịch sử.' : clean(result && (result.error || result.message) || 'Vui lòng thử lại.'),
        !(result && result.ok));
    }
    if (result && result.ok) render();
  }
  function renderRows(list, rows) {
    list.replaceChildren();
    if (!rows.length) {
      list.appendChild(el('div', { className: 'entity-empty' }, [
        el('strong', null, 'Chưa có bản ghi phù hợp'),
        el('p', null, 'Hãy đổi từ khóa, trạng thái hoặc tạo bản ghi mới nếu bạn có quyền.')
      ]));
      return;
    }
    rows.forEach(function (rec) {
      var rawStatus = rec.status || rec.matchStatus || '';
      var archived = ['Archived', 'archived', 'deleted', 'revoked'].indexOf(rawStatus) !== -1;
      var secondary = [];
      if (can('update', rec)) {
        secondary.push(actionButton('Sửa', rec, function () { state.editing = rec; state.detail = null; render(); }));
      }
      if (can('review', rec) && ['ChoDuyet1', 'ChoDuyet2'].indexOf(rawStatus) !== -1) {
        secondary.push(actionButton(rawStatus === 'ChoDuyet1' ? 'Duyệt vòng một' : 'Duyệt vòng hai', rec, function () {
          notifyResult(window.WIKI_STORE.transitionEntity(state.entity, rec.id || rec.userId, rawStatus === 'ChoDuyet1' ? 'ChoDuyet2' : 'DaDuyet'), 'Đã chuyển bước kiểm duyệt');
        }));
        secondary.push(actionButton('Yêu cầu bổ sung', rec, function () {
          notifyResult(window.WIKI_STORE.transitionEntity(state.entity, rec.id || rec.userId, 'ChoDuyetLai', { note: 'Cần bổ sung bằng chứng hoặc nguồn đối chiếu.' }), 'Đã yêu cầu bổ sung');
        }));
      }
      if (!archived && can('archive', rec)) {
        secondary.push(actionButton(state.entity === 'accounts' ? 'Xóa mềm' : 'Lưu trữ', rec, function () {
          notifyResult(window.WIKI_STORE.archiveEntity(state.entity, rec.id || rec.userId), 'Đã lưu trữ bản ghi');
        }));
      }
      if (archived && can('restore', rec)) {
        secondary.push(actionButton('Khôi phục', rec, function () {
          notifyResult(window.WIKI_STORE.restoreEntity(state.entity, rec.id || rec.userId), 'Đã khôi phục bản ghi');
        }));
      }
      list.appendChild(el('article', { className: 'entity-row' }, [
        el('div', { className: 'entity-row-copy' }, [
          el('div', { className: 'entity-row-title' }, [
            el('strong', null, titleOf(rec)),
            el('span', { className: 'entity-status' }, statusOf(rec))
          ]),
          subtitleOf(rec) ? el('p', null, subtitleOf(rec)) : null,
          el('small', null, clean(rec.province || rec.station || rec.license || rec.source || rec.groupLabel || ''))
        ]),
        el('div', { className: 'entity-row-actions' }, [
          actionButton('Xem', rec, function () { state.detail = rec; state.editing = null; render(); }, true),
          secondary.length ? el('details', { className: 'au-more-actions' }, [
            el('summary', { 'aria-label': 'Thao tác khác cho ' + titleOf(rec) }, 'Thao tác khác'),
            el('div', { className: 'au-more-actions-body' }, secondary)
          ]) : null
        ])
      ]));
    });
  }

  function renderForm() {
    var rec = state.editing || {};
    var isNew = !rec.id && !rec.userId;
    var form = el('form', { className: 'entity-panel', 'aria-label': (isNew ? 'Tạo ' : 'Sửa ') + entityLabels[state.entity] });
    form.appendChild(el('div', { className: 'entity-panel-head' }, [
      el('h3', null, (isNew ? 'Tạo mới · ' : 'Chỉnh sửa · ') + entityLabels[state.entity]),
      el('button', { type: 'button', className: 'entity-btn', onclick: function () { state.editing = null; render(); } }, 'Đóng')
    ]));
    var error = el('p', { className: 'entity-error', role: 'alert', hidden: true });
    form.appendChild(error);
    var grid = el('div', { className: 'entity-form-grid' });
    (fieldDefs[state.entity] || []).forEach(function (field) {
      var name = field[0], label = field[1], type = field[2], required = field[3];
      var value = rec[name];
      if (Array.isArray(value)) value = value.join(', ');
      var input;
      if (type === 'textarea') {
        input = el('textarea', { name: name, className: 'entity-input', rows: 3, required: required }, value || '');
      } else if (type === 'species') {
        input = el('select', { name: name, className: 'entity-input', required: required }, speciesOptions(value));
      } else if (type === 'role') {
        input = el('select', { name: name, className: 'entity-input', required: required }, roleOptions(value || 'member'));
      } else if (type === 'scope') {
        input = el('select', { name: name, className: 'entity-input', required: required }, [
          ['metadata:read', 'Chỉ đọc dữ liệu công khai'],
          ['metadata:read metadata:write', 'Đọc và gửi đề xuất'],
          ['admin', 'Quản trị tích hợp']
        ].map(function (item) { return el('option', { value: item[0], selected: item[0] === value }, item[1]); }));
      } else {
        input = el('input', {
          name: name, className: 'entity-input', type: type, value: value || '', required: required,
          step: type === 'number' ? 'any' : null, min: name === 'rateLimit' ? 10 : null, max: name === 'rateLimit' ? 600 : null
        });
      }
      grid.appendChild(el('label', null, [label + (required ? ' *' : ''), input]));
    });
    form.appendChild(grid);
    form.appendChild(el('div', { className: 'entity-panel-actions' }, [
      el('button', { type: 'button', className: 'entity-btn', onclick: function () { state.editing = null; render(); } }, 'Hủy'),
      el('button', { type: 'submit', className: 'entity-btn entity-btn-primary' }, isNew ? 'Tạo và gửi quy trình' : 'Lưu thay đổi')
    ]));
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = {};
      new FormData(form).forEach(function (value, key) { payload[key] = String(value).trim(); });
      if (payload.provinces) payload.provinces = payload.provinces.split(',').map(function (item) { return item.trim(); }).filter(Boolean);
      if (payload.lat) payload.lat = Number(payload.lat);
      if (payload.lng) payload.lng = Number(payload.lng);
      if (payload.rateLimit) payload.rateLimit = Number(payload.rateLimit);
      if (state.entity === 'taxa' && payload.speciesId) {
        var sp = window.WIKI_STORE.getEntity('species', payload.speciesId).data || window.WIKI_STORE.getEntity('plants', payload.speciesId).data;
        if (sp) payload.speciesName = sp.name;
      }
      if ((state.entity === 'observations' || state.entity === 'media') && payload.speciesId) {
        var found = window.WIKI_STORE.getEntity('species', payload.speciesId).data || window.WIKI_STORE.getEntity('plants', payload.speciesId).data;
        if (found) { payload.speciesName = found.name; payload.latin = found.latin; }
      }
      var result = isNew
        ? window.WIKI_STORE.createEntity(state.entity, payload)
        : window.WIKI_STORE.updateEntity(state.entity, rec.id || rec.userId, payload);
      if (!result || !result.ok) {
        error.hidden = false;
        error.textContent = clean(result && (result.error || result.message) || 'Chưa lưu được. Hãy kiểm tra lại dữ liệu.');
        return;
      }
      state.editing = null;
      if (result.plaintextOnce) state.secretOnce = result.plaintextOnce;
      notifyResult(result, isNew ? 'Đã tạo bản ghi' : 'Đã cập nhật bản ghi');
    });
    return form;
  }

  function renderDetail(rec) {
    var history = window.WIKI_STORE.entityHistory(state.entity, rec.id || rec.userId);
    var rows = [
      ['Trạng thái', statusOf(rec)],
      ['Tên khoa học', rec.latin || rec.acceptedName],
      ['Phạm vi', rec.province || rec.regionScope || rec.station],
      ['Nhóm loài', rec.taxonScope || rec.tag || rec.groupLabel],
      ['Giấy phép', rec.license],
      ['Nguồn', rec.source || rec.doi],
      ['Người gửi', rec.submittedByName],
      ['Cập nhật', rec.updatedAt || rec.createdAt]
    ].filter(function (row) { return row[1]; });
    return el('section', { className: 'entity-panel', 'aria-label': 'Chi tiết ' + titleOf(rec) }, [
      el('div', { className: 'entity-panel-head' }, [
        el('div', null, [el('h3', null, titleOf(rec)), subtitleOf(rec) ? el('p', null, subtitleOf(rec)) : null]),
        el('button', { type: 'button', className: 'entity-btn', onclick: function () { state.detail = null; render(); } }, 'Đóng')
      ]),
      el('dl', { className: 'entity-detail-grid' }, rows.flatMap(function (row) {
        return [el('dt', null, row[0]), el('dd', null, clean(row[1]))];
      })),
      rec.desc || rec.summary || rec.notes ? el('p', { className: 'entity-detail-note' }, clean(rec.desc || rec.summary || rec.notes)) : null,
      el('h4', null, 'Lịch sử thay đổi'),
      history.ok && history.data.length
        ? el('ul', { className: 'entity-history' }, history.data.map(function (log) {
            return el('li', null, clean(log.time) + ' · ' + clean(log.actor) + ' · ' + clean(log.target));
          }))
        : el('p', { className: 'entity-muted' }, 'Chưa có thay đổi nào được ghi cho bản ghi này.')
    ]);
  }

  render();
  window.addEventListener('wiki:role-change', render);
  window.addEventListener('wiki:storechange', function () {
    if (!state.editing) render();
  });
})();
