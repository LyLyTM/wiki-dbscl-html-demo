(function () {
  'use strict';
  var host = document.getElementById('api-contract-lab');
  if (!host || !window.WIKI_STORE || !window.WIKI_STORE.simulateApiRequest) return;
  var entities = [
    ['species', 'Loài và côn trùng'], ['plants', 'Thực vật'], ['taxa', 'Phân loại và tên đồng nghĩa'],
    ['observations', 'Ghi nhận quan sát'], ['media', 'Ảnh và tư liệu'], ['datasets', 'Bộ dữ liệu'],
    ['accounts', 'Tài khoản'], ['api-keys', 'Khóa và ứng dụng API']
  ];
  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      var value = props[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'className') node.className = value;
      else if (key === 'textContent') node.textContent = value;
      else if (key.indexOf('on') === 0) node.addEventListener(key.slice(2).toLowerCase(), value);
      else node.setAttribute(key, String(value));
    });
    (Array.isArray(children) ? children : [children]).forEach(function (child) {
      if (child !== null && child !== undefined && child !== false) {
        node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
      }
    });
    return node;
  }

  var method = el('select', { className: 'entity-input', 'aria-label': 'Phương thức' },
    ['GET', 'POST', 'PATCH', 'DELETE'].map(function (item) { return el('option', { value: item }, item); }));
  var entity = el('select', { className: 'entity-input', 'aria-label': 'Loại dữ liệu' },
    entities.map(function (item) { return el('option', { value: item[0] }, item[1]); }));
  var recordId = el('input', { className: 'entity-input', type: 'text', placeholder: 'Để trống khi xem danh sách hoặc tạo mới', 'aria-label': 'Mã bản ghi' });
  var action = el('select', { className: 'entity-input', 'aria-label': 'Hành động phụ' }, [
    el('option', { value: '' }, 'Không có'),
    el('option', { value: 'history' }, 'Lịch sử thay đổi'),
    el('option', { value: 'restore' }, 'Khôi phục'),
    el('option', { value: 'transition' }, 'Chuyển trạng thái')
  ]);
  var query = el('input', { className: 'entity-input', type: 'search', placeholder: 'Ví dụ: rầy nâu', 'aria-label': 'Từ khóa tìm kiếm' });
  var key = el('input', { className: 'entity-input', type: 'password', placeholder: 'Để trống để dùng khóa đọc mẫu', 'aria-label': 'Khóa API', autocomplete: 'off' });
  var body = el('textarea', { className: 'entity-input', rows: 5, 'aria-label': 'Dữ liệu gửi lên dạng JSON', placeholder: '{"name":"Loài mẫu","latin":"Exemplum fictum"}' });
  var summary = el('p', { className: 'entity-live', role: 'status', 'aria-live': 'polite' }, 'Chưa chạy thử yêu cầu nào.');
  var raw = el('pre', { className: 'api-contract-raw' }, '');

  function run() {
    var path = '/api/v1/' + entity.value;
    if (recordId.value.trim()) path += '/' + encodeURIComponent(recordId.value.trim());
    if (action.value) path += '/' + action.value;
    var payload = {};
    if (body.value.trim()) {
      try { payload = JSON.parse(body.value); }
      catch (error) {
        summary.textContent = 'Dữ liệu gửi lên chưa đúng định dạng JSON.';
        raw.textContent = '';
        return;
      }
    }
    var started = performance.now();
    var response = window.WIKI_STORE.simulateApiRequest({
      method: method.value,
      path: path,
      query: { q: query.value.trim(), limit: 5, includeArchived: true },
      body: payload,
      headers: {
        'x-api-key': key.value.trim() || 'kb_live_demo_readonly',
        'idempotency-key': method.value === 'POST' ? 'sandbox-' + Date.now() : ''
      }
    });
    var elapsed = Math.max(1, Math.round(performance.now() - started));
    if (response.ok) {
      var count = Array.isArray(response.data) ? response.data.length : 1;
      summary.textContent = 'Mô phỏng thành công trong ' + elapsed + ' mili giây. Nhận ' + count + ' bản ghi' +
        (response.pagination && response.pagination.hasMore ? '; còn trang tiếp theo.' : '.');
    } else {
      summary.textContent = 'Mô phỏng bị chặn đúng hợp đồng: ' + (response.error && response.error.message || 'Yêu cầu không thành công.');
    }
    raw.textContent = JSON.stringify(response, null, 2);
  }

  host.replaceChildren(
    el('div', { className: 'entity-workbench-head' }, [
      el('div', null, [
        el('p', { className: 'entity-kicker' }, 'Vận hành · Bảo mật và tích hợp'),
        el('h2', null, 'Hợp đồng API và hộp thử mô phỏng'),
        el('p', { className: 'entity-intro' }, 'Đây là bản demo tĩnh: hộp thử chạy cùng quy tắc phân quyền, phạm vi vùng/nhóm loài, phân trang, giới hạn tần suất và chống gửi trùng như giao diện, nhưng chưa gọi máy chủ thật.')
      ]),
      el('a', { className: 'entity-btn entity-btn-primary', href: '../docs/openapi.json', download: 'openapi.json' }, 'Tải đặc tả OpenAPI')
    ]),
    el('div', { className: 'api-contract-grid' }, entities.map(function (item) {
      return el('article', { className: 'api-contract-card' }, [
        el('strong', null, item[1]),
        el('code', null, '/api/v1/' + item[0]),
        el('span', null, 'Xem danh sách · Xem chi tiết · Tạo · Sửa · Lưu trữ · Khôi phục · Lịch sử')
      ]);
    })),
    el('div', { className: 'entity-toolbar api-contract-toolbar' }, [
      el('label', null, ['Phương thức', method]),
      el('label', null, ['Loại dữ liệu', entity]),
      el('label', null, ['Bản ghi', recordId]),
      el('label', null, ['Hành động phụ', action]),
      el('label', null, ['Tìm kiếm', query]),
      el('label', null, ['Khóa API', key])
    ]),
    el('label', { className: 'api-contract-body' }, ['Dữ liệu gửi lên khi tạo, sửa hoặc chuyển trạng thái', body]),
    el('div', { className: 'entity-panel-actions' }, [
      el('button', { type: 'button', className: 'entity-btn entity-btn-primary', onclick: run }, 'Chạy thử mô phỏng')
    ]),
    summary,
    el('details', { className: 'api-contract-details' }, [
      el('summary', null, 'Xem phản hồi kỹ thuật'),
      raw
    ]),
    el('ul', { className: 'entity-history' }, [
      el('li', null, 'Khóa đọc mẫu chỉ xem dữ liệu được phép; tạo/sửa cần khóa có phạm vi ghi và tài khoản đủ quyền.'),
      el('li', null, 'Danh sách dùng con trỏ phân trang; sửa bản ghi có thể kèm phiên bản để tránh ghi đè lẫn nhau.'),
      el('li', null, 'Tọa độ nhạy cảm được làm mờ trước khi trả về; hệ thống tự động chỉ gửi đề xuất, không tự duyệt khoa học.')
    ])
  );
})();
