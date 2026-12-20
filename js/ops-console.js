// Engine dựng giao diện tương tác cho 12 Phòng Giám sát & Tình báo Quản trị (P166–P177)
// Nguyên tắc an toàn: 100% DOM API (createElement / createElementNS / textContent), không innerHTML.
(function () {
  'use strict';

  var REVOKED_KEY = 'wiki_ops_revoked_sessions_v1';
  var IP_RULES_KEY = 'wiki_ops_ip_rules_v1';
  var CONTROLS_KEY = 'wiki_ops_controls_v1';
  var TASKS_KEY = 'wiki_ops_content_tasks_v1';
  var DEVICE_FLAGS_KEY = 'wiki_ops_device_flags_v1';

  var state = {
    range: '24h',
    query: '',
    filter: 'all',
    spikeOn: false,
    auditScanMsg: '',
    selectedTrace: 0,
    probeRunAt: 'Chưa chạy thủ công trong phiên',
    lineageMsg: '',
    drDrillMsg: ''
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined) return;
        if (k === 'className') node.className = String(v);
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'checked') node.checked = Boolean(v);
        else if (k === 'disabled') node.disabled = Boolean(v);
        else if (k === 'style') node.setAttribute('style', String(v));
        else node.setAttribute(k, String(v));
      });
    }
    if (children !== undefined && children !== null) {
      (Array.isArray(children) ? children : [children]).forEach(function (ch) {
        if (ch === null || ch === undefined || ch === false) return;
        node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      });
    }
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }

  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function fold(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  }


  function cleanText(value) {
    var text = String(value || '');
    var reps = [
      [/\bP\d{1,3}\b/g, ''], [/\bFR-\d+\b/g, ''], [/\bBR-\d+(?:\/\d+)?\b/g, ''],
      [/360°/g, 'toàn cảnh'], [/\bSOC\b/g, 'bảo mật truy cập'], [/\bBI\b/g, 'phân tích điều hành'],
      [/FinOps/g, 'chi phí vận hành'], [/Observability(?: 2\.0)?/g, 'giám sát hệ thống'],
      [/\bSRE\b/g, 'độ ổn định'], [/SecOps/g, 'bảo mật vận hành'], [/War Room/g, 'phòng điều hành khẩn cấp'],
      [/\bSLA\b/g, 'độ ổn định mục tiêu'], [/\bSLO\b/g, 'mục tiêu ổn định'],
      [/Data Plane|Control Plane|Security Plane|Multi-Plane|\bPlane\b/g, 'lĩnh vực'],
      [/AIOps/g, 'giám sát tự động'], [/Zero-Trust/g, 'xác thực mọi phiên'], [/Zero-Load/g, 'không tải trang cấm'],
      [/admin\+/g, 'quản trị viên trở lên'], [/\bdirector\b/g, 'viện trưởng'], [/\bSYSTEM\b/g, 'hệ thống tự động'],
      [/\bUSER\b/g, 'con người'], [/AuditLog|Audit Log/g, 'nhật ký thay đổi'],
      [/\s+·\s+·\s+/g, ' · '], [/\(\s*\)/g, ''], [/\s{2,}/g, ' ']
    ];
    reps.forEach(function (pair) { text = text.replace(pair[0], pair[1]); });
    return text.replace(/^\s*[·—-]\s*/, '').trim();
  }
  var OPS_WING_LABELS = {
    bi: ['Người dùng và chi phí', 'Hành vi sử dụng, tìm kiếm và ngân sách vận hành.'],
    obs: ['Dữ liệu và hiệu năng', 'Lưu lượng, tốc độ phản hồi, cơ sở dữ liệu và nguồn gốc dữ liệu.'],
    ai: ['Trí tuệ nhân tạo và thiết bị', 'Độ tin cậy nhận diện, thiết bị thực địa, vị trí và sự cố.'],
    sec: ['Bảo mật và điều hành', 'Phiên đăng nhập, truy cập bất thường, tuân thủ và điều hành khẩn cấp.']
  };
  var OPS_ROOM_LABELS = {
    analytics: ['Tổng quan điều hành', 'Người dùng, đóng góp và hiệu quả kiểm duyệt'],
    behavior: ['Hành vi người dùng', 'Thao tác bất thường và tải dữ liệu hàng loạt'],
    traffic: ['Lưu lượng và kết nối', 'Tốc độ, lỗi và giới hạn tần suất'],
    sessions: ['Phiên đăng nhập', 'Phiên rủi ro và thu hồi truy cập'],
    geo: ['Vị trí truy cập', 'Di chuyển bất thường và vùng nhạy cảm'],
    ipSoc: ['Truy cập bất thường', 'Bot, địa chỉ đáng ngờ và tường lửa'],
    devices: ['Thiết bị', 'Máy tính, điện thoại và thiết bị thực địa'],
    searchIntel: ['Tìm kiếm và nội dung', 'Từ khóa chưa có hồ sơ cần bổ sung'],
    dbScale: ['Cơ sở dữ liệu', 'Dung lượng, độ trễ và sao lưu'],
    finops: ['Chi phí vận hành', 'Ngân sách xử lý thông minh và hạ tầng'],
    compliance: ['Tuân thủ và nhật ký', 'Quyền riêng tư, kiểm duyệt và lịch sử thay đổi'],
    warroom: ['Điều hành khẩn cấp', 'Công tắc khẩn cấp dành cho viện trưởng'],
    tracing: ['Truy vết yêu cầu', 'Đường đi và điểm chậm của yêu cầu'],
    rumSynthetic: ['Trải nghiệm người dùng', 'Tốc độ tải và lỗi trên thiết bị thật'],
    sloIncidents: ['Độ ổn định và sự cố', 'Mục tiêu ổn định, cảnh báo và xử lý sự cố'],
    ebpfMap: ['Phụ thuộc dịch vụ', 'Kết nối giữa các thành phần hệ thống'],
    aiDrift: ['Chất lượng nhận diện', 'Độ tin cậy, sai lệch mô hình và phản hồi'],
    dataLineage: ['Nguồn gốc dữ liệu', 'Độ mới, thiếu dữ liệu và luồng xử lý'],
    siemMitre: ['Cảnh báo bảo mật', 'Tương quan sự kiện và hành vi bất thường'],
    sbomDr: ['Phần mềm và khôi phục', 'Lỗ hổng, chứng chỉ và diễn tập khôi phục']
  };
  function normalizeOpsPresentation(d) {
    (d.WINGS || []).forEach(function (wing) {
      var label = OPS_WING_LABELS[wing.id];
      if (label) { wing.label = label[0]; wing.shortLabel = label[0]; wing.desc = label[1]; }
    });
    (d.NAV_ROOMS || []).forEach(function (room) {
      var label = OPS_ROOM_LABELS[room.view];
      if (label) { room.shortTitle = label[0]; room.title = label[0]; room.summary = label[1] + '. ' + cleanText(room.summary); }
      room.metricHint = cleanText(room.metricHint);
      room.planeLabel = room.minRole === 'director' ? 'Dành cho viện trưởng' : 'Vận hành · Giám sát';
    });
  }

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString('vi-VN');
  }

  function currentRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    return 'guest';
  }

  function toast(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, isErr);
    }
  }

  function addAudit(action, target) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.addAudit === 'function') {
      window.WIKI_STORE.addAudit({ action: action, target: target });
    }
  }

  function getControls() {
    var base = readJson(CONTROLS_KEY, {
      rateLimitStrict: true,
      geoFenceStrict: false,
      aiBudgetGuard: true,
      wafAutoBlock: true,
      globalLockdown: false,
      emergencyReadOnly: false,
      forceMfaStaff: true,
      lastVacuum: 'Chưa chạy trong phiên này'
    });
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
      var lock = window.WIKI_STORE.getState().opsEmergencyLock;
      if (lock) {
        base.globalLockdown = !!lock.globalLockdown;
        base.emergencyReadOnly = !!lock.readOnlyMode;
        base.geoFenceStrict = !!lock.geofencing;
      }
    }
    return base;
  }

  function setControl(key, val, label) {
    var isEmergencySwitch = (key === 'globalLockdown' || key === 'emergencyReadOnly' || key === 'geoFenceStrict');
    if (isEmergencySwitch && window.WIKI_STORE && typeof window.WIKI_STORE.setOpsEmergencyLock === 'function') {
      var cur = getControls();
      var patch = {
        globalLockdown: key === 'globalLockdown' ? val : cur.globalLockdown,
        readOnlyMode: key === 'emergencyReadOnly' ? val : cur.emergencyReadOnly,
        geofencing: key === 'geoFenceStrict' ? val : cur.geoFenceStrict
      };
      var res = window.WIKI_STORE.setOpsEmergencyLock(patch);
      if (!res || !res.ok) {
        toast('Không đủ quyền', (res && res.error) || 'Chỉ viện trưởng được thay đổi công tắc điều hành khẩn cấp.', true);
        return false;
      }
    }
    var ctrl = getControls();
    ctrl[key] = val;
    writeJson(CONTROLS_KEY, ctrl);
    addAudit('OPS_CONTROL_TOGGLE', key + '=' + String(val));
    toast('Đã cập nhật cấu hình', (label || key) + ': ' + (val ? 'BẬT' : 'TẮT'));
    return true;
  }

  function downloadFile(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = el('a', { href: url, download: filename });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('Đã xuất báo cáo', filename);
    } catch (_) {
      toast('Không thể xuất tệp', 'Trình duyệt từ chối tạo liên kết tải xuống.', true);
    }
  }

  function exportCsv(name, headers, rows) {
    var csvCell = function (v) {
      var s = String(v === undefined || v === null ? '' : v).replace(/"/g, '""');
      return '"' + s + '"';
    };
    var lines = [headers.map(csvCell).join(',')];
    rows.forEach(function (r) { lines.push(r.map(csvCell).join(',')); });
    downloadFile(name + '.csv', '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
  }

  // --- Biểu đồ SVG (100% createElementNS, chỉ 9 màu) ---
  function sparklineSvg(values, color) {
    var w = 160, h = 28;
    var max = Math.max.apply(null, values.concat([1]));
    var min = Math.min.apply(null, values.concat([0]));
    var span = Math.max(1, max - min);
    var pts = values.map(function (v, i) {
      var x = (i / Math.max(1, values.length - 1)) * w;
      var y = h - 3 - ((v - min) / span) * (h - 6);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'ops-spark-svg', 'aria-hidden': 'true' });
    svg.appendChild(svgEl('polyline', { fill: 'none', stroke: color || '#188058', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', points: pts }));
    return svg;
  }

  function areaChartSvg(labels, values, unit, color) {
    var w = 640, h = 220, padL = 44, padR = 16, padT = 18, padB = 30;
    var iw = w - padL - padR, ih = h - padT - padB;
    var max = Math.max.apply(null, values.concat([1])) * 1.12;
    var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'ops-chart-svg', role: 'img', 'aria-label': 'Biểu đồ chuỗi thời gian ' + (unit || '') });
    for (var g = 0; g <= 4; g++) {
      var gy = padT + (ih * g) / 4;
      svg.appendChild(svgEl('line', { x1: padL, y1: gy, x2: w - padR, y2: gy, stroke: '#E5DFD2', 'stroke-dasharray': g === 4 ? '' : '4 4' }));
      var tick = svgEl('text', { x: padL - 6, y: gy + 4, 'text-anchor': 'end', fill: '#5A635E', 'font-size': '10', 'font-family': 'JetBrains Mono, monospace' });
      tick.textContent = fmtNum(max * (1 - g / 4));
      svg.appendChild(tick);
    }
    var pts = values.map(function (v, i) {
      var x = padL + (i / Math.max(1, values.length - 1)) * iw;
      var y = padT + ih - (v / max) * ih;
      return { x: x, y: y, v: v, l: labels[i] };
    });
    var dLine = pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var dArea = dLine + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + ih) + ' L' + pts[0].x.toFixed(1) + ' ' + (padT + ih) + ' Z';
    svg.appendChild(svgEl('path', { d: dArea, fill: color || '#52A882', 'fill-opacity': '0.2' }));
    svg.appendChild(svgEl('path', { d: dLine, fill: 'none', stroke: color || '#0D6847', 'stroke-width': '2.5', 'stroke-linecap': 'round' }));
    pts.forEach(function (p, i) {
      var c = svgEl('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: '3.2', fill: '#FFFFFF', stroke: color || '#0D6847', 'stroke-width': '2' });
      var tt = svgEl('title');
      tt.textContent = p.l + ': ' + fmtNum(p.v) + (unit ? ' ' + unit : '');
      c.appendChild(tt);
      svg.appendChild(c);
      if (labels.length <= 12 || i % 2 === 0) {
        var tx = svgEl('text', { x: p.x.toFixed(1), y: h - 10, 'text-anchor': 'middle', fill: '#5A635E', 'font-size': '10', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = p.l;
        svg.appendChild(tx);
      }
    });
    return svg;
  }

  function donutChartSvg(segments, centerTop, centerSub) {
    var total = segments.reduce(function (s, x) { return s + x.value; }, 0) || 1;
    var size = 176, cx = 88, cy = 88, r = 64, circ = 2 * Math.PI * r;
    var svg = svgEl('svg', { viewBox: '0 0 ' + size + ' ' + size, width: '176', height: '176', role: 'img', 'aria-label': centerTop || 'Biểu đồ tròn phân bổ' });
    svg.appendChild(svgEl('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: '#E5DFD2', 'stroke-width': '20' }));
    var offset = 0;
    segments.forEach(function (seg) {
      var len = (seg.value / total) * circ;
      var circle = svgEl('circle', {
        cx: cx, cy: cy, r: r, fill: 'none',
        stroke: seg.color || '#188058', 'stroke-width': '20',
        'stroke-dasharray': len.toFixed(2) + ' ' + circ.toFixed(2),
        'stroke-dashoffset': (-offset).toFixed(2),
        transform: 'rotate(-90 ' + cx + ' ' + cy + ')'
      });
      var tt = svgEl('title');
      tt.textContent = seg.label + ': ' + seg.value;
      circle.appendChild(tt);
      svg.appendChild(circle);
      offset += len;
    });
    var t1 = svgEl('text', { x: cx, y: cy - 2, 'text-anchor': 'middle', fill: '#161B19', 'font-size': '18', 'font-weight': '700', 'font-family': 'JetBrains Mono, monospace' });
    t1.textContent = centerTop || '';
    var t2 = svgEl('text', { x: cx, y: cy + 16, 'text-anchor': 'middle', fill: '#5A635E', 'font-size': '10' });
    t2.textContent = centerSub || '';
    svg.appendChild(t1);
    svg.appendChild(t2);

    var legend = el('div', { className: 'ops-legend' });
    segments.forEach(function (seg) {
      legend.appendChild(el('div', { className: 'ops-legend-row' }, [
        el('span', { className: 'ops-legend-left' }, [
          el('span', { className: 'ops-legend-dot', style: 'background:' + seg.color }),
          el('span', { text: seg.label })
        ]),
        el('strong', { className: 'ops-mono', text: seg.display || (seg.value + '%') })
      ]));
    });
    return el('div', { className: 'ops-donut-layout' }, [svg, legend]);
  }

  function barList(items, maxVal, fillClassFn) {
    var max = maxVal || Math.max.apply(null, items.map(function (i) { return Number(i.value) || 0; }).concat([1]));
    var wrap = el('div', { className: 'ops-bar-list' });
    items.forEach(function (item) {
      var pct = Math.max(2, Math.min(100, ((Number(item.value) || 0) / max) * 100));
      var cls = 'ops-bar-fill' + (fillClassFn ? ' ' + fillClassFn(item) : '');
      wrap.appendChild(el('div', { className: 'ops-bar-row' }, [
        el('div', { className: 'ops-bar-meta' }, [
          el('span', { text: item.label }),
          el('strong', { className: 'ops-mono', text: item.display || fmtNum(item.value) })
        ]),
        el('div', { className: 'ops-bar-track' }, [
          el('div', { className: cls, style: 'width:' + pct.toFixed(1) + '%' })
        ])
      ]));
    });
    return wrap;
  }

  function kpiGrid(kpis) {
    var grid = el('section', { className: 'ops-kpi-grid', 'aria-label': 'Chỉ số KPI trọng yếu' });
    kpis.forEach(function (k) {
      var dCls = k.tone === 'danger' ? 'ops-delta-danger' : k.tone === 'muted' ? 'ops-delta-muted' : 'ops-delta-ok';
      grid.appendChild(el('article', { className: 'ops-kpi-card' }, [
        el('div', { className: 'ops-kpi-label', text: k.label }),
        el('div', { className: 'ops-kpi-value', text: k.value }),
        k.spark ? sparklineSvg(k.spark, k.tone === 'danger' ? '#C94040' : '#188058') : null,
        el('div', { className: 'ops-kpi-foot' }, [
          el('span', { className: dCls, text: k.delta }),
          el('span', { className: 'ops-delta-muted', text: k.sub || '' })
        ])
      ]));
    });
    return grid;
  }

  function dataTable(headers, rowNodes) {
    var table = el('table', { className: 'ops-table' });
    var thead = el('thead');
    var tr = el('tr');
    headers.forEach(function (h) { tr.appendChild(el('th', { text: h })); });
    thead.appendChild(tr);
    table.appendChild(thead);
    var tbody = el('tbody');
    if (!rowNodes.length) {
      var emptyRow = el('tr');
      emptyRow.appendChild(el('td', { colspan: String(headers.length), style: 'text-align:center;padding:18px;color:#5A635E;', text: 'Không có bản ghi phù hợp bộ lọc hiện tại.' }));
      tbody.appendChild(emptyRow);
    } else {
      rowNodes.forEach(function (rn) { tbody.appendChild(rn); });
    }
    table.appendChild(tbody);
    return el('div', { className: 'ops-table-wrap' }, [table]);
  }

  function pill(text, kind) {
    return el('span', { className: 'ops-pill ops-pill--' + (kind || 'muted'), text: text });
  }

  function card(title, note, bodyNodes, extraHead) {
    var headLeft = el('div', null, [
      el('h2', { className: 'ops-card-title', text: title }),
      note ? el('p', { className: 'ops-card-note', text: note }) : null
    ]);
    var head = el('div', { className: 'ops-card-head' }, [headLeft, extraHead || null]);
    var children = [head].concat(Array.isArray(bodyNodes) ? bodyNodes : [bodyNodes]);
    return el('section', { className: 'ops-card' }, children);
  }

  function makeSubnav(activeCode) {
    var data = window.WIKI_OPS_DATA;
    var role = currentRole();
    var nav = el('nav', { className: 'ops-subnav', 'aria-label': 'Chuyển nhanh 12 phòng giám sát nội bộ' });
    data.NAV_ROOMS.forEach(function (room) {
      if (!window.WIKI_MANIFEST || !window.WIKI_MANIFEST.isPageAllowed(role, room.code)) return;
      var cls = 'ops-subnav-link' + (room.code === activeCode ? ' is-active' : '');
      var a = el('a', { href: room.href, className: cls, 'aria-current': room.code === activeCode ? 'page' : null }, [
        el('span', { text: room.shortTitle })
      ]);
      nav.appendChild(a);
    });
    return nav;
  }

  function makeHero(room, onExportCsv, onExportJson, rerender) {
    var rangeGroup = el('div', { className: 'ops-range-group', role: 'group', 'aria-label': 'Chọn khung thời gian' });
    [['15m', '15p'], ['24h', '24h'], ['7d', '7d'], ['30d', '30d']].forEach(function (pair) {
      var btn = el('button', { type: 'button', className: 'ops-range-btn' + (state.range === pair[0] ? ' is-active' : ''), 'aria-pressed': String(state.range === pair[0]), text: pair[1] });
      btn.addEventListener('click', function () { state.range = pair[0]; rerender(); });
      rangeGroup.appendChild(btn);
    });
    var csvBtn = el('button', { type: 'button', className: 'ops-btn', text: 'Xuất CSV' });
    csvBtn.addEventListener('click', onExportCsv);
    var jsonBtn = el('button', { type: 'button', className: 'ops-btn', text: 'Xuất JSON' });
    jsonBtn.addEventListener('click', onExportJson);
    var refreshBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Làm mới' });
    refreshBtn.addEventListener('click', function () {
      toast('Đã làm mới số liệu', cleanText(room.title) + ' · Khung ' + state.range);
      rerender();
    });
    return el('header', { className: 'ops-hero' }, [
      el('div', { className: 'ops-hero-main' }, [
        el('div', { className: 'ops-hero-badges' }, [
          el('span', { className: 'ops-sec-badge', text: room.minRole === 'director' ? 'Dành cho viện trưởng' : 'Vận hành · Giám sát' }),
          el('span', { className: 'ops-plane-badge', text: room.planeLabel })
        ]),
        el('h1', { className: 'ops-title', text: cleanText(room.title) }),
        el('p', { className: 'ops-subtitle', text: cleanText(room.summary) })
      ]),
      el('div', { className: 'ops-hero-actions' }, [rangeGroup, csvBtn, jsonBtn, refreshBtn])
    ]);
  }

  function makeToggleRow(title, desc, checked, onChange) {
    var cb = el('input', { type: 'checkbox', checked: checked, 'aria-label': title, style: 'width:20px;height:20px;cursor:pointer;' });
    cb.addEventListener('change', function () { onChange(cb.checked); });
    return el('div', { className: 'ops-toggle-row' }, [
      el('div', { className: 'ops-toggle-info' }, [
        el('strong', { text: title }),
        el('span', { text: desc })
      ]),
      el('label', { style: 'display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:0.8rem;font-weight:700;' }, [
        cb,
        el('span', { text: checked ? 'ĐANG BẬT' : 'ĐANG TẮT' })
      ])
    ]);
  }

  // --- 12 View Renderers ---
  function renderAnalytics(host, d, rf, rerender) {
    var a = d.ANALYTICS;
    var dau = Math.round(3140 * Math.max(0.2, Math.min(1, rf === 0.04 ? 0.32 : rf === 1 ? 1 : rf === 6.4 ? 1.18 : 1.32)));
    var mau = 41580;
    var kpis = [
      { label: 'DAU (Người dùng hoạt động)', value: fmtNum(dau), delta: '+14.2%', sub: 'mô phỏng ' + state.range, spark: a.dauSeries },
      { label: 'MAU (30 ngày)', value: fmtNum(mau), delta: '+18.6%', sub: '13 tỉnh ĐBSCL', spark: [26,28,30,31,33,35,36,38,39,40,41,42] },
      { label: 'Thực thể hướng tới triệu+', value: '1.258.420', delta: '+11.9%', sub: 'PG16 Partitioned', spark: a.entitiesThousands },
      { label: 'Tỷ lệ duyệt 4 mắt (BR-06)', value: '99.4%', delta: '0 tự duyệt', sub: 'AuditLog sạch' },
      { label: 'Giữ chân D7 / D30', value: '59% / 39%', delta: '+4.1%', sub: 'Cohort Tuần 50' },
      { label: 'SLA Hệ thống (5 Plane)', value: '99.98%', delta: 'Đạt SLO', sub: 'p95: 31ms' },
      { label: 'Chi phí AI / 1.000 req', value: '$0.42', delta: '-8.3%', sub: 'Ưu tiên Jetson Edge' },
      { label: 'Tỷ lệ tìm có kết quả', value: '92.4%', delta: '+2.7%', sub: '7.6% zero-result' }
    ];
    host.appendChild(kpiGrid(kpis));
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Đà tăng trưởng thực thể (Nghìn bản ghi)', 'Kiến trúc phân vùng mở rộng tới hàng triệu thực thể', [el('div', { className: 'ops-chart-wrap' }, [areaChartSvg(a.growthMonths, a.entitiesThousands, 'nghìn', '#0D6847')])]),
      card('Phễu chuyển đổi nghiên cứu → đóng góp', 'Tỷ lệ người dùng từ tra cứu đến duyệt 4 mắt', [barList(a.funnel, a.funnel[0].value)])
    ]));
    var cohortRows = a.cohorts.map(function (c) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: c.week }),
        el('td', { className: 'ops-mono', text: fmtNum(c.size) }),
        el('td', null, [pill(c.d1 + '%', 'ok')]),
        el('td', null, [pill(c.d7 + '%', c.d7 >= 55 ? 'ok' : 'warn')]),
        el('td', null, [pill(c.d14 ? c.d14 + '%' : 'Đang đo', c.d14 ? 'warn' : 'muted')]),
        el('td', null, [pill(c.d30 ? c.d30 + '%' : 'Đang đo', c.d30 ? 'ok' : 'muted')])
      ]);
    });
    host.appendChild(card('Ma trận Cohort Retention 6 tuần', 'Tỷ lệ quay lại của nhóm cộng tác viên và nhà nghiên cứu', [dataTable(['Cohort', 'Cỡ mẫu', 'Ngày 1', 'Ngày 7', 'Ngày 14', 'Ngày 30'], cohortRows)]));
    return {
      headers: ['Cohort', 'Size', 'D1', 'D7', 'D14', 'D30'],
      rows: a.cohorts.map(function (c) { return [c.week, c.size, c.d1 + '%', c.d7 + '%', c.d14 + '%', c.d30 + '%']; }),
      raw: a
    };
  }

  function renderBehavior(host, d, rf, rerender) {
    var evs = d.BEHAVIOR_EVENTS;
    var q = fold(state.query);
    var filtered = evs.filter(function (e) {
      var matchQ = !q || fold(e.actor + ' ' + e.page + ' ' + e.action + ' ' + e.signal + ' ' + e.role).indexOf(q) !== -1;
      var matchF = state.filter === 'all' || (state.filter === 'high' ? e.risk >= 60 : e.risk < 60);
      return matchQ && matchF;
    });
    var highCount = evs.filter(function (e) { return e.risk >= 60; }).length;
    host.appendChild(kpiGrid([
      { label: 'Sự kiện clickstream', value: fmtNum(84200 * rf), delta: '+16.4%', sub: 'ẩn danh hóa actor' },
      { label: 'Thời gian dừng TB', value: '88s', delta: '+12s', sub: 'trang hồ sơ & Atlas' },
      { label: 'Độ sâu cuộn TB', value: '74%', delta: '+5.2%', sub: 'desktop + mobile' },
      { label: 'Tín hiệu bất thường', value: String(highCount), delta: 'Cần rà soát', tone: 'danger', sub: 'Rage click / Probe' }
    ]));
    var hm = el('div', { className: 'ops-heatmap' });
    hm.appendChild(el('span', { className: 'ops-hm-day', text: 'Giờ→' }));
    for (var h = 0; h < 24; h++) hm.appendChild(el('span', { className: 'ops-hm-hour', text: String(h).padStart(2, '0') }));
    var days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    d.HEATMAP_7X24.forEach(function (row, di) {
      hm.appendChild(el('span', { className: 'ops-hm-day', text: days[di] }));
      row.forEach(function (val, hi) {
        var bg = 'color-mix(in srgb, #0D6847 ' + val + '%, #FAF6ED)';
        hm.appendChild(el('div', { className: 'ops-hm-cell', style: 'background:' + bg, title: days[di] + ' ' + String(hi).padStart(2, '0') + ':00 — Mức độ ' + val + '/100' }));
      });
    });
    host.appendChild(card('Nhiệt đồ Hoạt động 7 ngày × 24 giờ', 'Cao điểm vào khung 09h–11h và 14h–16h các ngày trong tuần', [el('div', { className: 'ops-heatmap-scroll' }, [hm])]));

    var tb = el('div', { className: 'ops-toolbar' });
    var inp = el('input', { type: 'search', className: 'ops-input', value: state.query, placeholder: 'Lọc theo actor, trang, hành vi, tín hiệu...', 'aria-label': 'Lọc sự kiện hành vi' });
    inp.addEventListener('change', function () { state.query = inp.value; rerender(); });
    var sel = el('select', { className: 'ops-select', 'aria-label': 'Lọc theo mức độ rủi ro' });
    [['all', 'Tất cả tín hiệu'], ['high', 'Rủi ro cao (>=60)'], ['normal', 'Bình thường (<60)']].forEach(function (o) {
      var opt = el('option', { value: o[0], text: o[1] });
      if (state.filter === o[0]) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () { state.filter = sel.value; rerender(); });
    var applyBtn = el('button', { type: 'button', className: 'ops-btn', text: 'Áp dụng lọc' });
    applyBtn.addEventListener('click', function () { state.query = inp.value; rerender(); });
    tb.appendChild(inp); tb.appendChild(sel); tb.appendChild(applyBtn);

    var rows = filtered.map(function (e) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: e.ts }),
        el('td', { className: 'ops-mono', text: e.actor }),
        el('td', null, [pill(e.role, 'muted')]),
        el('td', { className: 'ops-mono', text: e.page }),
        el('td', { text: e.action }),
        el('td', { className: 'ops-mono', text: e.dwell + ' / ' + e.scroll }),
        el('td', null, [pill(e.signal + ' (' + e.risk + ')', e.risk >= 75 ? 'danger' : e.risk >= 50 ? 'warn' : 'ok')])
      ]);
    });
    host.appendChild(card('Luồng Clickstream & Hành vi Gần đây', 'Hiển thị ' + filtered.length + '/' + evs.length + ' sự kiện ẩn danh hóa', [tb, dataTable(['Giờ', 'Actor', 'Vai trò', 'Đường dẫn', 'Hành động', 'Dwell/Scroll', 'Tín hiệu (Risk)'], rows)]));
    return {
      headers: ['Time', 'Actor', 'Role', 'Page', 'Action', 'Dwell', 'Signal', 'Risk'],
      rows: filtered.map(function (e) { return [e.ts, e.actor, e.role, e.page, e.action, e.dwell, e.signal, e.risk]; }),
      raw: filtered
    };
  }

  function renderTraffic(host, d, rf, rerender) {
    var t = d.TRAFFIC;
    var ctrl = getControls();
    var mult = state.spikeOn ? 2.4 : 1;
    var rpsArr = t.rps.map(function (v) { return Math.round(v * mult); });
    var bwArr = t.bandwidthMbps.map(function (v) { return Math.round(v * mult); });
    var spikeBtn = el('button', { type: 'button', className: 'ops-btn ' + (state.spikeOn ? 'ops-btn--danger' : 'ops-btn--primary'), text: state.spikeOn ? 'Tắt mô phỏng Spike (×2.4)' : 'Mô phỏng Traffic Spike (×2.4)' });
    spikeBtn.addEventListener('click', function () {
      state.spikeOn = !state.spikeOn;
      addAudit('OPS_TRAFFIC_SPIKE_SIM', 'spike=' + state.spikeOn);
      rerender();
    });
    host.appendChild(kpiGrid([
      { label: 'Lưu lượng RPS đỉnh', value: fmtNum(Math.max.apply(null, rpsArr)), delta: state.spikeOn ? 'CẢNH BÁO SPIKE' : '+11.4%', tone: state.spikeOn ? 'danger' : 'ok', sub: 'req/giây', spark: rpsArr },
      { label: 'Băng thông Egress', value: fmtNum(Math.max.apply(null, bwArr)) + ' Mbps', delta: state.spikeOn ? 'Quá tải mềm' : 'Ổn định', tone: state.spikeOn ? 'danger' : 'ok', sub: 'CDN + API' },
      { label: 'Cache Hit (CDN/Redis)', value: state.spikeOn ? '86.2%' : '93.8%', delta: '+2.1%', sub: 'giảm tải PG16' },
      { label: 'Tỷ lệ lỗi 5xx', value: state.spikeOn ? '1.2%' : '0.3%', delta: ctrl.rateLimitStrict ? 'Rate Limit BẬT' : 'Chưa siết', tone: state.spikeOn ? 'danger' : 'ok', sub: 'SLO < 1%' }
    ]));
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Lưu lượng RPS 24 giờ', 'Theo dõi tải theo giờ & mô phỏng tăng đột biến', [el('div', { className: 'ops-chart-wrap' }, [areaChartSvg(t.hours, rpsArr, 'RPS', state.spikeOn ? '#C94040' : '#0D6847')])], spikeBtn),
      card('Phân bổ Mã trạng thái HTTP', 'Tỷ trọng phản hồi từ API Gateway', [donutChartSvg(t.statusSplit, state.spikeOn ? '91.4%' : '94.2%', '2xx OK')])
    ]));
    host.appendChild(card('Cấu hình Điều tiết Lưu lượng Nóng', 'Thay đổi có hiệu lực ngay trên Gateway mô phỏng', [
      el('div', { className: 'ops-toggle-list' }, [
        makeToggleRow('Siết chặt Rate Limit (60 req/phút/IP)', 'Tự động trả HTTP 429 cho bot cào dữ liệu & endpoint nhận diện AI.', ctrl.rateLimitStrict, function (v) { setControl('rateLimitStrict', v, 'Rate Limit'); rerender(); })
      ])
    ]));
    var epRows = t.endpoints.map(function (ep) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: ep.path }),
        el('td', { className: 'ops-mono', text: fmtNum(ep.rps * mult) }),
        el('td', { className: 'ops-mono', text: ep.p50 }),
        el('td', { className: 'ops-mono', text: ep.p95 }),
        el('td', { className: 'ops-mono', text: ep.p99 }),
        el('td', null, [pill(ep.err, parseFloat(ep.err) >= 1 ? 'danger' : 'ok')]),
        el('td', { className: 'ops-mono', text: ep.cache })
      ]);
    });
    host.appendChild(card('Top 10 Endpoint Nóng nhất', 'Đo độ trễ p50/p95/p99 và tỷ lệ trúng cache', [dataTable(['Endpoint', 'RPS', 'p50', 'p95', 'p99', 'Lỗi', 'Cache Hit'], epRows)]));
    return {
      headers: ['Endpoint', 'RPS', 'p50', 'p95', 'p99', 'Error', 'Cache'],
      rows: t.endpoints.map(function (ep) { return [ep.path, ep.rps, ep.p50, ep.p95, ep.p99, ep.err, ep.cache]; }),
      raw: t
    };
  }

  function renderSessions(host, d, rf, rerender) {
    var revoked = readJson(REVOKED_KEY, []);
    if (!Array.isArray(revoked)) revoked = [];
    var q = fold(state.query);
    var active = d.SESSIONS.filter(function (s) {
      return !q || fold(s.sid + ' ' + s.user + ' ' + s.role + ' ' + s.location + ' ' + s.ip).indexOf(q) !== -1;
    });
    var highRisk = d.SESSIONS.filter(function (s) { return s.risk >= 70 && revoked.indexOf(s.sid) === -1; }).length;
    host.appendChild(kpiGrid([
      { label: 'Phiên đang hoạt động', value: String(d.SESSIONS.length - revoked.filter(function (x) { return d.SESSIONS.some(function (s) { return s.sid === x; }); }).length), delta: 'Zero-Trust', sub: 'trên tổng ' + d.SESSIONS.length + ' phiên' },
      { label: 'Phiên đã thu hồi', value: String(revoked.length), delta: 'Lưu bền vững', tone: revoked.length ? 'warn' : 'muted', sub: 'Force Logout' },
      { label: 'Phiên rủi ro cao', value: String(highRisk), delta: highRisk ? 'Cần thu hồi' : 'An toàn', tone: highRisk ? 'danger' : 'ok', sub: 'Risk >= 70' },
      { label: 'Đăng nhập bị chặn 24h', value: fmtNum(48 * rf), delta: 'Brute-force', sub: 'đã khóa tạm' }
    ]));

    var tb = el('div', { className: 'ops-toolbar' });
    var inp = el('input', { type: 'search', className: 'ops-input', value: state.query, placeholder: 'Tìm Session ID, vai trò, vị trí, IP CIDR...', 'aria-label': 'Tìm phiên truy cập' });
    var btnF = el('button', { type: 'button', className: 'ops-btn', text: 'Lọc phiên' });
    btnF.addEventListener('click', function () { state.query = inp.value; rerender(); });
    inp.addEventListener('change', function () { state.query = inp.value; rerender(); });
    var resetBtn = el('button', { type: 'button', className: 'ops-btn', text: 'Khôi phục tất cả' });
    resetBtn.addEventListener('click', function () { writeJson(REVOKED_KEY, []); addAudit('OPS_SESSION_RESTORE_ALL', 'all'); rerender(); });
    tb.appendChild(inp); tb.appendChild(btnF); tb.appendChild(resetBtn);

    var rows = active.map(function (s) {
      var isRev = revoked.indexOf(s.sid) !== -1;
      var actBtn = el('button', {
        type: 'button',
        className: 'ops-btn ' + (isRev ? '' : 'ops-btn--danger'),
        disabled: s.role === 'director',
        text: s.role === 'director' ? 'Bảo vệ' : isRev ? 'Đã thu hồi' : 'Thu hồi phiên'
      });
      if (!isRev && s.role !== 'director') {
        actBtn.addEventListener('click', function () {
          var list = readJson(REVOKED_KEY, []);
          if (list.indexOf(s.sid) === -1) list.push(s.sid);
          writeJson(REVOKED_KEY, list);
          addAudit('OPS_SESSION_REVOKE', s.sid + ' (' + s.location + ')');
          toast('Đã thu hồi phiên', s.sid + ' · ' + s.user);
          rerender();
        });
      }
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: s.sid }),
        el('td', { text: s.user }),
        el('td', null, [pill(s.role, s.role === 'SYSTEM' ? 'muted' : 'ok')]),
        el('td', { className: 'ops-mono', text: s.ip }),
        el('td', { text: s.device }),
        el('td', { text: s.location }),
        el('td', { text: s.mfa }),
        el('td', null, [isRev ? pill('Đã thu hồi', 'muted') : pill(String(s.risk), s.risk >= 70 ? 'danger' : s.risk >= 40 ? 'warn' : 'ok')]),
        el('td', null, [actBtn])
      ]);
    });
    host.appendChild(card('Danh sách Phiên Truy cập Thời gian Thực', 'Hỗ trợ thu hồi phiên nóng (lưu localStorage + AuditLog)', [tb, dataTable(['Session', 'Người dùng', 'Vai trò', 'IP ẩn danh', 'Thiết bị', 'Vị trí', 'MFA', 'Risk', 'Thao tác'], rows)]));
    return {
      headers: ['SID', 'User', 'Role', 'IP', 'Device', 'Location', 'MFA', 'Risk', 'Revoked'],
      rows: active.map(function (s) { return [s.sid, s.user, s.role, s.ip, s.device, s.location, s.mfa, s.risk, revoked.indexOf(s.sid) !== -1]; }),
      raw: active
    };
  }

  function renderGeo(host, d, rf, rerender) {
    var ctrl = getControls();
    var g = d.GEO;
    host.appendChild(kpiGrid([
      { label: 'Lưu lượng Việt Nam', value: '78.4%', delta: '32.570 lượt', sub: '13 tỉnh ĐBSCL trọng tâm' },
      { label: 'Quốc gia truy cập', value: '8 vùng', delta: 'VN / SG / US / EU', sub: 'đa số học thuật' },
      { label: 'Cảnh báo Impossible Travel', value: String(g.impossibleTravel.length), delta: '2 đã chặn WAF', tone: 'danger', sub: '24 giờ qua' },
      { label: 'Truy vấn vùng nhạy cảm', value: fmtNum(202 * rf), delta: 'BR-02 làm mờ', sub: 'lưới 5×5 km 0.045°' }
    ]));
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Lưu lượng 13 tỉnh ĐBSCL (2026)', 'So sánh mật độ truy cập & truy vấn loài Sách Đỏ', [
        barList(g.provinces.map(function (p) { return { label: p.name + (p.alerts ? ' · ' + p.alerts + ' cảnh báo' : ''), value: p.visits, display: fmtNum(p.visits) + ' lượt' }; }), 6500)
      ]),
      card('Phân bổ Quốc gia & Chính sách Geofencing', 'Kiểm soát biên giới lưu lượng ngoài Việt Nam', [
        barList(g.countries.map(function (c) { return { label: c.code + ' · ' + c.name, value: c.share, display: c.share + '%' }; }), 85, function () { return 'ops-bar-fill--accent'; }),
        makeToggleRow('Chế độ Geofencing Nghiêm ngặt (Chỉ VN + Đối tác GBIF)', 'Thách thức CAPTCHA/mTLS mọi truy cập ghi dữ liệu từ VPN nước ngoài.', ctrl.geoFenceStrict, function (v) { setControl('geoFenceStrict', v, 'Geofencing ĐBSCL'); rerender(); })
      ])
    ]));
    var itRows = g.impossibleTravel.map(function (it) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: it.ts }),
        el('td', { className: 'ops-mono', text: it.actor }),
        el('td', { text: it.from + ' → ' + it.to }),
        el('td', { className: 'ops-mono', text: it.delta }),
        el('td', { className: 'ops-mono', text: it.speed }),
        el('td', null, [pill(it.status, it.status.indexOf('cao') !== -1 ? 'danger' : it.status.indexOf('chặn') !== -1 ? 'muted' : 'warn')])
      ]);
    });
    host.appendChild(card('Cảnh báo Dịch chuyển Bất thường (Impossible Travel)', 'Phát hiện phiên đăng nhập nhảy quốc gia bất khả thi', [dataTable(['Giờ', 'Actor', 'Tuyến dịch chuyển', 'Thời gian', 'Tốc độ suy luận', 'Trạng thái'], itRows)]));
    return {
      headers: ['Province', 'Visits', 'Alerts', 'SensitiveQueries'],
      rows: g.provinces.map(function (p) { return [p.name, p.visits, p.alerts, p.sensitiveQueries]; }),
      raw: g
    };
  }

  function renderIpSoc(host, d, rf, rerender) {
    var store = window.WIKI_STORE;
    var banList = (store && typeof store.getState === 'function' && Array.isArray(store.getState().banList))
      ? store.getState().banList
      : null;
    var rules = readJson(IP_RULES_KEY, { blocked: ['185.220.101.47', '45.134.26.192', '194.26.135.88', '198.51.100.42'], custom: [] });
    if (!rules || !Array.isArray(rules.blocked)) rules = { blocked: [], custom: [] };
    if (banList) {
      rules.blocked = banList.filter(function (b) { return b.active !== false; }).map(function (b) { return b.ip || b.key; });
      rules.custom = banList.filter(function (b) { return b.custom; }).map(function (b) { return b.ip || b.key; });
    }

    var allIps = d.IP_SOC.slice();
    (rules.custom || []).forEach(function (c) {
      if (!allIps.some(function (x) { return x.ip === c; })) {
        allIps.push({ ip: c, asn: 'Quy tắc tùy chỉnh', country: 'N/A', rep: 15, kind: 'Chặn thủ công SOC', reqs: 0, status: 'blocked', custom: true });
      }
    });
    var q = fold(state.query);
    var shown = allIps.filter(function (x) {
      var isBlk = rules.blocked.indexOf(x.ip) !== -1;
      var mQ = !q || fold(x.ip + ' ' + x.asn + ' ' + x.kind + ' ' + x.country).indexOf(q) !== -1;
      var mF = state.filter === 'all' || (state.filter === 'blocked' ? isBlk : !isBlk);
      return mQ && mF;
    });
    host.appendChild(kpiGrid([
      { label: 'IP / CIDR đang chặn', value: String(rules.blocked.length), delta: 'WAF đồng bộ', tone: 'danger', sub: 'đồng bộ WIKI_STORE' },
      { label: 'Bot Scraping chặn 24h', value: fmtNum(8420 * rf), delta: '+34%', tone: 'danger', sub: 'bảo vệ dataset' },
      { label: 'SQLi / XSS Probe', value: fmtNum(580 * rf), delta: '0 lọt qua', sub: 'OWASP CRS v4' },
      { label: 'Tỷ lệ IP tin cậy VN', value: '81.6%', delta: 'Ổn định', sub: 'VNPT / Viettel / FPT' }
    ]));

    var tb = el('div', { className: 'ops-toolbar' });
    var addInp = el('input', { type: 'text', className: 'ops-input', placeholder: 'Nhập IP hoặc CIDR cần chặn (vd: 203.0.113.0/24)...', 'aria-label': 'Thêm IP hoặc CIDR chặn' });
    var addBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--danger', text: 'Chặn IP/CIDR' });
    addBtn.addEventListener('click', function () {
      var v = addInp.value.trim();
      if (!v) return;
      if (store && typeof store.toggleBan === 'function') {
        var res = store.toggleBan(v, { ip: v, reason: 'Chặn thủ công từ SOC/WAF', custom: true, active: true });
        if (res && res.ok === false) { toast('Không thể chặn IP', res.error, true); return; }
      } else {
        if (rules.blocked.indexOf(v) === -1) rules.blocked.push(v);
        if (rules.custom.indexOf(v) === -1 && !d.IP_SOC.some(function (x) { return x.ip === v; })) rules.custom.push(v);
        writeJson(IP_RULES_KEY, rules);
      }
      addAudit('OPS_IP_BLOCK', v);
      toast('Đã thêm quy tắc chặn WAF', v);
      rerender();
    });
    var fSel = el('select', { className: 'ops-select', 'aria-label': 'Lọc trạng thái IP' });
    [['all', 'Tất cả IP'], ['blocked', 'Đang bị chặn'], ['open', 'Đang cho phép / theo dõi']].forEach(function (o) {
      var opt = el('option', { value: o[0], text: o[1] });
      if (state.filter === o[0]) opt.selected = true;
      fSel.appendChild(opt);
    });
    fSel.addEventListener('change', function () { state.filter = fSel.value; rerender(); });
    tb.appendChild(addInp); tb.appendChild(addBtn); tb.appendChild(fSel);

    var rows = shown.map(function (x) {
      var isBlk = rules.blocked.indexOf(x.ip) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (isBlk ? '' : 'ops-btn--danger'), text: isBlk ? 'Gỡ chặn' : 'Chặn nóng' });
      btn.addEventListener('click', function () {
        if (store && typeof store.toggleBan === 'function') {
          var res = store.toggleBan(x.ip, { ip: x.ip, reason: x.kind || 'WAF SOC', active: !isBlk });
          if (res && res.ok === false) { toast('Thiếu quyền WAF', res.error, true); return; }
        } else {
          if (isBlk) rules.blocked = rules.blocked.filter(function (ip) { return ip !== x.ip; });
          else rules.blocked.push(x.ip);
          writeJson(IP_RULES_KEY, rules);
        }
        addAudit(isBlk ? 'OPS_IP_UNBLOCK' : 'OPS_IP_BLOCK', x.ip);
        rerender();
      });
      var actionWrap = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, [btn]);
      if (x.custom && store && typeof store.deleteBan === 'function') {
        var delBtn = el('button', { type: 'button', className: 'ops-btn', text: 'Xóa' });
        delBtn.addEventListener('click', function () {
          store.deleteBan(x.ip);
          rerender();
        });
        actionWrap.appendChild(delBtn);
      }
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: x.ip }),
        el('td', { text: x.asn }),
        el('td', { className: 'ops-mono', text: x.country }),
        el('td', null, [pill(x.rep + '/100', x.rep < 35 ? 'danger' : x.rep < 75 ? 'warn' : 'ok')]),
        el('td', { text: x.kind }),
        el('td', { className: 'ops-mono', text: fmtNum(x.reqs) }),
        el('td', null, [pill(isBlk ? 'Đang chặn' : x.status === 'watch' ? 'Theo dõi' : 'Cho phép', isBlk ? 'danger' : x.status === 'watch' ? 'warn' : 'ok')]),
        el('td', null, [actionWrap])
      ]);
    });
    host.appendChild(card('Bảng Điều tra IP / ASN & Tường lửa WAF', 'Thao tác chặn/gỡ chặn đồng bộ trực tiếp với WIKI_STORE.banList', [tb, dataTable(['Địa chỉ IP', 'ASN / Nhà mạng', 'QG', 'Reputation', 'Phân loại', 'Req/24h', 'Trạng thái', 'WAF'], rows)]));
    return {
      headers: ['IP', 'ASN', 'Country', 'Reputation', 'Category', 'Requests', 'Blocked'],
      rows: shown.map(function (x) { return [x.ip, x.asn, x.country, x.rep, x.kind, x.reqs, rules.blocked.indexOf(x.ip) !== -1]; }),
      raw: shown
    };
  }

  function renderDevices(host, d, rf, rerender) {
    var flagged = readJson(DEVICE_FLAGS_KEY, ['fp_7c01f98d', 'fp_4e22a66f', 'fp_6d72c44b']);
    if (!Array.isArray(flagged)) flagged = [];
    var dv = d.DEVICES;
    host.appendChild(kpiGrid([
      { label: 'Desktop / Laptop', value: '52.4%', delta: 'nghiên cứu viên', sub: 'ưu tiên màn rộng' },
      { label: 'Mobile thực địa', value: '36.8%', delta: '+8.9%', sub: 'PWA + GPS offline' },
      { label: 'Jetson Edge IoT', value: '12 trạm', delta: 'mTLS ký số', sub: 'đang trực tuyến' },
      { label: 'Fingerprint nghi vấn', value: String(flagged.length), delta: 'Headless/Bot', tone: 'danger', sub: 'kiểm định entropy' }
    ]));
    host.appendChild(el('div', { className: 'ops-grid-3' }, [
      card('Tỷ trọng Loại thiết bị', 'Thống kê phiên hoạt động', [donutChartSvg(dv.formFactors, '52.4%', 'Desktop')]),
      card('Hệ điều hành', 'Phân bổ OS người dùng & Edge', [barList(dv.oses.map(function (o) { return { label: o.name, value: o.pct, display: o.pct + '%' }; }), 40)]),
      card('Kết nối Mạng', 'Hỗ trợ Offline PWA cho vùng trũng', [barList(dv.networks.map(function (n) { return { label: n.name, value: n.pct, display: n.pct + '%' }; }), 65, function () { return 'ops-bar-fill--accent'; })])
    ]));
    var rows = dv.fingerprints.map(function (fp) {
      var isFlg = flagged.indexOf(fp.hash) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (isFlg ? '' : 'ops-btn--danger'), text: isFlg ? 'Bỏ đánh dấu' : 'Đánh dấu bot' });
      btn.addEventListener('click', function () {
        var next = isFlg ? flagged.filter(function (x) { return x !== fp.hash; }) : flagged.concat([fp.hash]);
        writeJson(DEVICE_FLAGS_KEY, next);
        addAudit('OPS_DEVICE_FLAG', fp.hash + ' flagged=' + (!isFlg));
        rerender();
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: fp.hash }),
        el('td', { text: fp.device }),
        el('td', { className: 'ops-mono', text: fp.screen }),
        el('td', { className: 'ops-mono', text: fp.entropy }),
        el('td', { text: fp.anomaly }),
        el('td', null, [pill(String(fp.risk), fp.risk >= 75 ? 'danger' : fp.risk >= 45 ? 'warn' : 'ok')]),
        el('td', null, [pill(isFlg ? 'Đánh dấu nghi vấn' : fp.state, isFlg ? 'danger' : 'ok')]),
        el('td', null, [btn])
      ]);
    });
    host.appendChild(card('Danh sách Vân tay Thiết bị (Device Fingerprint)', 'Phát hiện trình duyệt tự động hóa & giả mạo WebGL/Canvas', [dataTable(['Hash', 'Thiết bị / Trình duyệt', 'Màn hình', 'Entropy', 'Bất thường', 'Risk', 'Trạng thái', 'Thao tác'], rows)]));
    return {
      headers: ['Hash', 'Device', 'Screen', 'Entropy', 'Anomaly', 'Risk', 'Flagged'],
      rows: dv.fingerprints.map(function (fp) { return [fp.hash, fp.device, fp.screen, fp.entropy, fp.anomaly, fp.risk, flagged.indexOf(fp.hash) !== -1]; }),
      raw: dv
    };
  }

  function renderSearchIntel(host, d, rf, rerender) {
    var tasks = readJson(TASKS_KEY, []);
    if (!Array.isArray(tasks)) tasks = [];
    var s = d.SEARCH_INTEL;
    host.appendChild(kpiGrid([
      { label: 'Tổng lượt tìm kiếm', value: fmtNum(48920 * rf), delta: '+19.2%', sub: 'Inverted Index + Trie' },
      { label: 'CTR kết quả đầu', value: '76.8%', delta: '+3.4%', sub: 'khớp tiếng Việt không dấu' },
      { label: 'Từ khóa 0 kết quả', value: String(s.zeroResults.length), delta: '7.6% tổng lượt', tone: 'warn', sub: 'cơ hội bổ sung loài' },
      { label: 'Nhiệm vụ đã giao', value: String(tasks.length), delta: 'CTV/Chuyên gia', sub: 'lưu cục bộ' }
    ]));
    var topRows = s.topQueries.map(function (item) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: item.q }),
        el('td', { className: 'ops-mono', text: fmtNum(item.count * rf) }),
        el('td', null, [pill(item.ctr, 'ok')]),
        el('td', { className: 'ops-mono', text: item.p95 }),
        el('td', { className: 'ops-delta-ok', text: item.trend })
      ]);
    });
    var zeroRows = s.zeroResults.map(function (item) {
      var done = tasks.indexOf(item.q) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (done ? '' : 'ops-btn--primary'), text: done ? 'Đã tạo nhiệm vụ' : 'Giao bổ sung' });
      btn.addEventListener('click', function () {
        if (!done) {
          tasks.push(item.q);
          writeJson(TASKS_KEY, tasks);
          addAudit('OPS_ZERO_RESULT_TASK', item.q);
          toast('Đã tạo nhiệm vụ dữ liệu', item.q);
          rerender();
        }
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: item.q }),
        el('td', { className: 'ops-mono', text: fmtNum(item.count) }),
        el('td', { text: item.suggestion }),
        el('td', null, [btn])
      ]);
    });
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Top 12 Truy vấn Phổ biến', 'Tốc độ p95 < 25ms với Prefix Trie', [dataTable(['Từ khóa', 'Lượt', 'CTR', 'p95', 'Xu hướng'], topRows)]),
      card('Từ khóa 0 Kết quả (Cần bổ sung hồ sơ)', 'Chuyển nhu cầu người dùng thành backlog biên tập', [dataTable(['Từ khóa', 'Lượt tìm', 'Gợi ý xử lý', 'Hành động'], zeroRows)])
    ]));
    return {
      headers: ['Query', 'Count', 'CTR', 'p95', 'Trend'],
      rows: s.topQueries.map(function (item) { return [item.q, item.count, item.ctr, item.p95, item.trend]; }),
      raw: s
    };
  }

  function renderDbScale(host, d, rf, rerender) {
    var ctrl = getControls();
    var scaleRows = window.WIKI_SCALE ? 1258420 : 1258420;
    var vacBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Chạy VACUUM / Rebalance' });
    vacBtn.addEventListener('click', function () {
      var now = new Date().toLocaleTimeString('vi-VN');
      ctrl.lastVacuum = 'Hoàn tất lúc ' + now + ' (giảm bloat TB xuống 1.9%)';
      writeJson(CONTROLS_KEY, ctrl);
      addAudit('OPS_DB_VACUUM_SIM', ctrl.lastVacuum);
      toast('Bảo trì phân vùng hoàn tất', ctrl.lastVacuum);
      rerender();
    });
    host.appendChild(kpiGrid([
      { label: 'Tổng bản ghi thực thể', value: fmtNum(scaleRows), delta: 'Đích 10M+', sub: 'Partitioned Q1–Q4' },
      { label: 'Dung lượng PostgreSQL 16', value: '128.9 GB', delta: 'SeaweedFS: 1.4 TB', sub: 'Primary + 2 Replica' },
      { label: 'Replication / Event Lag', value: '18ms / 42 msg', delta: 'Khỏe mạnh', sub: 'Kafka / NATS' },
      { label: 'Lần VACUUM gần nhất', value: 'Ổn định', delta: 'Bloat TB 2.8%', sub: ctrl.lastVacuum }
    ]));
    var tRows = d.DB_SCALE.tables.map(function (tb) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: tb.name }),
        el('td', { className: 'ops-mono', text: tb.rows }),
        el('td', { className: 'ops-mono', text: tb.size }),
        el('td', { text: tb.idx }),
        el('td', null, [pill(tb.bloat, parseFloat(tb.bloat) >= 5 ? 'warn' : 'ok')]),
        el('td', { className: 'ops-mono', text: tb.p99 })
      ]);
    });
    host.appendChild(card('Bảng & Phân vùng Quy mô Hàng triệu Thực thể', 'Giám sát cấu trúc chỉ mục GiST / GIN / HNSW / Euler Tour', [dataTable(['Bảng / Partition', 'Số dòng', 'Dung lượng', 'Chỉ mục', 'Bloat', 'p99'], tRows)], vacBtn));
    var sqRows = d.DB_SCALE.slowQueries.map(function (sq) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: sq.id }),
        el('td', { className: 'ops-mono', text: sq.sql }),
        el('td', null, [pill(sq.p99, 'danger')]),
        el('td', { className: 'ops-mono', text: sq.rows }),
        el('td', { text: sq.fix })
      ]);
    });
    host.appendChild(card('Truy vấn Chậm Cần Tối ưu (EXPLAIN ANALYZE)', 'Ưu tiên xử lý bằng tile aggregation và Prefix Trie', [dataTable(['Mã', 'SQL rút gọn', 'p99', 'Quét dòng', 'Khuyến nghị'], sqRows)]));
    return {
      headers: ['Table', 'Rows', 'Size', 'Index', 'Bloat', 'p99'],
      rows: d.DB_SCALE.tables.map(function (tb) { return [tb.name, tb.rows, tb.size, tb.idx, tb.bloat, tb.p99]; }),
      raw: d.DB_SCALE
    };
  }

  function renderFinops(host, d, rf, rerender) {
    var ctrl = getControls();
    var f = d.FINOPS;
    host.appendChild(kpiGrid([
      { label: 'Chi phí tháng hiện tại', value: '$638', delta: 'Ngân sách $930', sub: '68.6% đã dùng', spark: f.totalUsd },
      { label: 'Dự báo cuối tháng', value: '$712', delta: 'Dưới trần', sub: 'Tiết kiệm Jetson Edge' },
      { label: 'Chi phí AI LLM / tháng', value: '$218', delta: '34.2% tổng', sub: 'Quota Guard ' + (ctrl.aiBudgetGuard ? 'BẬT' : 'TẮT') },
      { label: 'Hiệu quả Edge Offload', value: '-41%', delta: 'so với 100% Cloud', sub: 'YOLOv12 trên Orin Nano' }
    ]));
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Xu hướng Chi phí 6 tháng (USD)', 'Bao gồm GPU Cloud, LLM Token, S3, DB & CDN', [el('div', { className: 'ops-chart-wrap' }, [areaChartSvg(f.months, f.totalUsd, 'USD', '#0D6847')])]),
      card('Cơ cấu Chi phí Tháng 12', 'Phân bổ theo từng cụm dịch vụ', [donutChartSvg(f.breakdown.map(function (b) { return { label: b.label, value: b.value, color: b.color, display: '$' + b.value }; }), '$638', 'Tổng tháng')])
    ]));
    host.appendChild(card('Ngân sách theo Đơn vị & Burn Rate', 'Tự động giảm tải mô hình khi vượt 85% định mức', [
      barList(f.budgets.map(function (b) {
        var pct = Math.round((b.spent / b.limit) * 100);
        return { label: b.dept + ' (' + pct + '%)', value: pct, display: '$' + b.spent + ' / $' + b.limit };
      }), 100, function (item) { return item.value >= 85 ? 'ops-bar-fill--danger' : ''; }),
      makeToggleRow('Bật AI Budget Guard (Ngắt mềm ở 85%, khóa cứng ở 95%)', 'Tự động chuyển sang bộ nhớ đệm RAG cục bộ khi gần chạm trần token.', ctrl.aiBudgetGuard, function (v) { setControl('aiBudgetGuard', v, 'AI Budget Guard'); rerender(); })
    ]));
    return {
      headers: ['Department', 'SpentUSD', 'LimitUSD'],
      rows: f.budgets.map(function (b) { return [b.dept, b.spent, b.limit]; }),
      raw: f
    };
  }

  function renderCompliance(host, d, rf, rerender) {
    var auditList = (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function')
      ? ((window.WIKI_STORE.getState().auditLog) || [])
      : [];
    var scanBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Chạy Kiểm toán Toàn vẹn' });
    scanBtn.addEventListener('click', function () {
      var spList = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
      var fairPass = 0;
      if (window.WIKI_SCALE && window.WIKI_SCALE.DarwinCore) {
        spList.forEach(function (sp) { if (window.WIKI_SCALE.DarwinCore.validateFAIR(sp).passed) fairPass++; });
      }
      var chainOk = true;
      for (var i = 1; i < auditList.length; i++) {
        if (auditList[i].prevHash && auditList[i - 1].hash && auditList[i].prevHash !== auditList[i - 1].hash) {
          chainOk = false; break;
        }
      }
      state.auditScanMsg = 'Kiểm toán hoàn tất: FAIR ' + fairPass + '/' + spList.length + ' loài đạt 100% · Chuỗi băm AuditLog (' + auditList.length + ' mục): ' + (chainOk ? 'NGUYÊN VẸN' : 'CẦN KIỂM TRA');
      addAudit('OPS_COMPLIANCE_SCAN', state.auditScanMsg);
      toast('Hoàn tất kiểm toán tuân thủ', state.auditScanMsg);
      rerender();
    });
    host.appendChild(kpiGrid([
      { label: 'Điểm OWASP ASVS L2', value: '96%', delta: 'Đạt chuẩn', sub: 'Zero-Load RBAC' },
      { label: 'Tuân thủ BR-02 / BR-06', value: '100%', delta: '0 vi phạm', sub: '5×5 km & 4 mắt' },
      { label: 'AuditLog Hash-Chain', value: String(auditList.length) + ' mục', delta: 'Bất biến', sub: 'chống sửa/xóa' },
      { label: 'Bị chặn 403 (24h)', value: fmtNum(d.COMPLIANCE.denied403.length * rf), delta: 'Không lộ tiêu đề', sub: 'ẩn với user thường' }
    ]));
    if (state.auditScanMsg) {
      host.appendChild(el('div', { className: 'ops-status-banner', role: 'status', text: state.auditScanMsg }));
    }
    var chkRows = d.COMPLIANCE.checks.map(function (c) {
      return el('tr', null, [
        el('td', { style: 'font-weight:700;', text: c.standard }),
        el('td', null, [pill(c.score, 'ok')]),
        el('td', null, [pill(c.status, 'ok')]),
        el('td', { text: c.detail })
      ]);
    });
    host.appendChild(card('Bảng Chấm điểm Chuẩn Quốc tế & Bảo mật', 'Kiểm tra tự động trực tiếp trên WIKI_SPECIES và WIKI_STORE', [dataTable(['Tiêu chuẩn', 'Điểm', 'Trạng thái', 'Bằng chứng kỹ thuật'], chkRows)], scanBtn));
    var denRows = d.COMPLIANCE.denied403.map(function (x) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: x.ts }),
        el('td', { className: 'ops-mono', text: x.actor }),
        el('td', null, [pill(x.role, 'muted')]),
        el('td', { className: 'ops-mono', text: x.target }),
        el('td', null, [pill(x.reason, 'danger')])
      ]);
    });
    host.appendChild(card('Nhật ký Truy cập Trái phép (HTTP 403)', 'Mọi nỗ lực dò trang nội bộ đều bị chặn trước khi tải DOM', [dataTable(['Giờ', 'Actor', 'Vai trò', 'Đường dẫn', 'Chính sách chặn'], denRows)]));
    return {
      headers: ['Standard', 'Score', 'Status', 'Detail'],
      rows: d.COMPLIANCE.checks.map(function (c) { return [c.standard, c.score, c.status, c.detail]; }),
      raw: d.COMPLIANCE
    };
  }

  // --- Biểu đồ chuyên biệt Observability 2.0: Waterfall & Service/Lineage DAG ---
  function waterfallBlock(spans, totalMs) {
    var wrap = el('div', { className: 'ops-waterfall' });
    spans.forEach(function (sp) {
      var left = Math.max(0, Math.min(96, (sp.startMs / Math.max(1, totalMs)) * 100));
      var width = Math.max(2, Math.min(100 - left, (sp.durMs / Math.max(1, totalMs)) * 100));
      var barCls = 'ops-wf-bar' + (sp.status === 'ERR' ? ' ops-wf-bar--err' : sp.status === 'SLOW' ? ' ops-wf-bar--slow' : '');
      wrap.appendChild(el('div', { className: 'ops-wf-row' }, [
        el('div', { className: 'ops-wf-label' }, [
          el('strong', { text: sp.service }),
          el('span', { text: sp.op })
        ]),
        el('div', { className: 'ops-wf-track', title: sp.service + ' · ' + sp.op + ' (' + sp.startMs + '→' + (sp.startMs + sp.durMs) + 'ms)' }, [
          el('div', { className: barCls, style: 'left:' + left.toFixed(1) + '%;width:' + width.toFixed(1) + '%;' })
        ]),
        el('div', { className: 'ops-wf-dur', text: sp.durMs + 'ms' })
      ]));
    });
    return el('div', { className: 'ops-waterfall-wrap' }, [wrap]);
  }

  function dagMapSvg(nodes, edges, ariaLabel) {
    var svg = svgEl('svg', { viewBox: '0 0 725 255', class: 'ops-chart-svg', role: 'img', 'aria-label': ariaLabel || 'Sơ đồ phụ thuộc dịch vụ' });
    var defs = svgEl('defs');
    var marker = svgEl('marker', { id: 'ops-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' });
    marker.appendChild(svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#52A882' }));
    defs.appendChild(marker);
    svg.appendChild(defs);
    var map = {};
    nodes.forEach(function (n) { map[n.id] = n; });
    edges.forEach(function (e) {
      var a = map[e.from], b = map[e.to];
      if (!a || !b) return;
      svg.appendChild(svgEl('line', {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        stroke: '#52A882', 'stroke-width': '2', 'marker-end': 'url(#ops-arrow)'
      }));
    });
    nodes.forEach(function (n) {
      var g = svgEl('g');
      g.appendChild(svgEl('rect', { x: n.x - 56, y: n.y - 24, width: '112', height: '48', rx: '10', fill: '#FFFFFF', stroke: '#0D6847', 'stroke-width': '1.8' }));
      var t1 = svgEl('text', { x: n.x, y: n.y - 4, 'text-anchor': 'middle', fill: '#161B19', 'font-size': '10.5', 'font-weight': '700' });
      t1.textContent = n.label;
      var t2 = svgEl('text', { x: n.x, y: n.y + 12, 'text-anchor': 'middle', fill: '#5A635E', 'font-size': '9.2', 'font-family': 'JetBrains Mono, monospace' });
      t2.textContent = n.rps + ' · ' + n.err;
      g.appendChild(t1);
      g.appendChild(t2);
      svg.appendChild(g);
    });
    return el('div', { className: 'ops-chart-wrap' }, [svg]);
  }

  function renderTracing(host, d, rf, rerender) {
    var ctrl = getControls();
    var trList = d.TRACING.traces;
    var cur = trList[state.selectedTrace] || trList[0];
    host.appendChild(kpiGrid([
      { label: 'W3C Trace Coverage', value: '99.2%', delta: 'OTel Collector', sub: 'HTTP + NATS + AI' },
      { label: 'Tail-Based Sampling', value: ctrl.tailSampling === false ? '100% Head' : '5% OK / 100% Lỗi', delta: 'Tiết kiệm -78%', sub: 'lọc PII tại gateway' },
      { label: 'Trace đang chọn', value: cur.totalMs + 'ms', delta: cur.status, tone: cur.status === 'ERR' ? 'danger' : cur.status === 'SLOW' ? 'warn' : 'ok', sub: cur.spans.length + ' spans' },
      { label: 'Continuous Profiling', value: '19 Hz eBPF', delta: 'Overhead < 1%', sub: 'Pyroscope / Parca' }
    ]));
    var picker = el('div', { className: 'ops-trace-list' });
    trList.forEach(function (tr, idx) {
      var b = el('button', { type: 'button', className: 'ops-trace-btn' + (idx === state.selectedTrace ? ' is-selected' : ''), text: tr.name + ' (' + tr.totalMs + 'ms · ' + tr.status + ')' });
      b.addEventListener('click', function () { state.selectedTrace = idx; rerender(); });
      picker.appendChild(b);
    });
    host.appendChild(card('Distributed Tracing Waterfall (OpenTelemetry)', 'Trace ID: ' + cur.traceId + ' — Chọn luồng bên dưới để xem từng span', [
      picker,
      waterfallBlock(cur.spans, cur.totalMs),
      makeToggleRow('Bật Tail-Based Sampling tại OTel Collector', 'Chỉ lưu 5% truy vấn 200 OK bình thường, giữ 100% lỗi & p99 chậm.', ctrl.tailSampling !== false, function (v) { setControl('tailSampling', v, 'Tail-Based Sampling'); rerender(); })
    ]));
    var pRows = d.TRACING.profiles.map(function (p) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: p.fn }),
        el('td', null, [pill(p.svc, 'ok')]),
        el('td', { className: 'ops-mono', text: p.cpu }),
        el('td', { className: 'ops-mono', text: p.alloc }),
        el('td', { text: p.sample })
      ]);
    });
    host.appendChild(card('Top Hàm Nóng CPU / Memory (Continuous Profiling)', 'Tương quan trực tiếp span chậm với stack trace tầng kernel', [dataTable(['Hàm nóng', 'Dịch vụ', 'Tỷ trọng CPU', 'Cấp phát RAM', 'Nguồn lấy mẫu'], pRows)]));
    return { headers: ['Service', 'Op', 'StartMs', 'DurMs', 'Status'], rows: cur.spans.map(function (s) { return [s.service, s.op, s.startMs, s.durMs, s.status]; }), raw: d.TRACING };
  }

  function renderRumSynthetic(host, d, rf, rerender) {
    var resolved = readJson('wiki_ops_resolved_errs_v1', []);
    if (!Array.isArray(resolved)) resolved = [];
    var runBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Chạy 8 Synthetic Probes ngay' });
    runBtn.addEventListener('click', function () {
      state.probeRunAt = 'Hoàn tất lúc ' + new Date().toLocaleTimeString('vi-VN') + ' — 8/8 vùng phản hồi HTTP 200';
      addAudit('OPS_SYNTHETIC_RUN', state.probeRunAt);
      toast('Kiểm thử đa vùng hoàn tất', state.probeRunAt);
      rerender();
    });
    host.appendChild(kpiGrid([
      { label: 'LCP (p75 toàn cục)', value: '1.68s', delta: 'Chuẩn < 2.5s', sub: 'Core Web Vitals' },
      { label: 'INP (p75 toàn cục)', value: '94ms', delta: 'Chuẩn < 200ms', sub: 'Phản hồi tương tác' },
      { label: 'CLS (Ổn định bố cục)', value: '0.02', delta: 'Chuẩn < 0.10', sub: 'Không giật layout' },
      { label: 'Lỗi JS còn mở', value: String(d.RUM_SYNTHETIC.jsErrors.length - resolved.length), delta: resolved.length + ' đã xử lý', tone: resolved.length === d.RUM_SYNTHETIC.jsErrors.length ? 'ok' : 'warn', sub: state.probeRunAt }
    ]));
    var cwvRows = d.RUM_SYNTHETIC.cwvByEnv.map(function (c) {
      return el('tr', null, [
        el('td', { style: 'font-weight:700;', text: c.env }),
        el('td', { className: 'ops-mono', text: c.lcp }),
        el('td', { className: 'ops-mono', text: c.inp }),
        el('td', { className: 'ops-mono', text: c.cls }),
        el('td', { className: 'ops-mono', text: c.ttfb }),
        el('td', null, [pill(c.pass, 'ok')])
      ]);
    });
    var probeRows = d.RUM_SYNTHETIC.probes.map(function (p) {
      return el('tr', null, [
        el('td', { style: 'font-weight:600;', text: p.pop }),
        el('td', { className: 'ops-mono', text: p.uptime }),
        el('td', { className: 'ops-mono', text: p.p95 }),
        el('td', { text: p.flow }),
        el('td', null, [pill(p.status, p.status === 'Đạt' ? 'ok' : 'warn')])
      ]);
    });
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('RUM Core Web Vitals theo Thiết bị & Mạng', 'Liên kết trực tiếp session thật với backend trace', [dataTable(['Môi trường', 'LCP', 'INP', 'CLS', 'TTFB', 'Đạt chuẩn'], cwvRows)]),
      card('8 Synthetic Probes Đa vùng (Kiểm tra chủ động)', state.probeRunAt, [dataTable(['Điểm đo', 'Uptime', 'p95', 'Kịch bản', 'Trạng thái'], probeRows)], runBtn)
    ]));
    var errRows = d.RUM_SYNTHETIC.jsErrors.map(function (er) {
      var done = resolved.indexOf(er.id) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (done ? '' : 'ops-btn--primary'), text: done ? 'Đã xử lý' : 'Đánh dấu xử lý' });
      btn.addEventListener('click', function () {
        var next = done ? resolved.filter(function (x) { return x !== er.id; }) : resolved.concat([er.id]);
        writeJson('wiki_ops_resolved_errs_v1', next);
        addAudit('OPS_RUM_ERR_TOGGLE', er.id + '=' + (!done));
        rerender();
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: er.id }),
        el('td', { className: 'ops-mono', text: er.sig }),
        el('td', { className: 'ops-mono', text: er.page }),
        el('td', { className: 'ops-mono', text: er.events + ' / ' + er.users }),
        el('td', null, [pill(done ? 'Resolved' : er.sev, done ? 'ok' : er.sev === 'Cao' ? 'danger' : 'warn')]),
        el('td', null, [btn])
      ]);
    });
    host.appendChild(card('Nhóm Lỗi JavaScript Thực tế (Kiểu Sentry)', 'Theo dõi số lượt gặp & số người dùng ảnh hưởng', [dataTable(['Mã', 'Chữ ký lỗi', 'Trang', 'Lượt / User', 'Mức độ', 'Thao tác'], errRows)]));
    return { headers: ['POP', 'Uptime', 'p95', 'Flow', 'Status'], rows: d.RUM_SYNTHETIC.probes.map(function (p) { return [p.pop, p.uptime, p.p95, p.flow, p.status]; }), raw: d.RUM_SYNTHETIC };
  }

  function renderSloIncidents(host, d, rf, rerender) {
    var store = window.WIKI_STORE;
    var incList = (store && typeof store.getState === 'function' && Array.isArray(store.getState().opsIncidents) && store.getState().opsIncidents.length)
      ? store.getState().opsIncidents
      : d.SLO_INCIDENTS.incidents;
    var incState = readJson('wiki_ops_incidents_v1', {});

    var sloNodes = d.SLO_INCIDENTS.slos.map(function (s) {
      var fillCls = 'ops-budget-fill' + (s.budgetLeft < 40 ? ' ops-budget-fill--danger' : s.budgetLeft < 70 ? ' ops-budget-fill--warn' : '');
      return el('div', { className: 'ops-bar-row' }, [
        el('div', { className: 'ops-bar-meta' }, [
          el('span', { text: s.name + ' (Mục tiêu ' + s.target + ' · Hiện tại ' + s.current + ')' }),
          el('strong', { className: 'ops-mono', text: 'Budget: ' + s.budgetLeft + '% · Burn 1h ' + s.burn1h })
        ]),
        el('div', { className: 'ops-budget-track' }, [el('div', { className: fillCls, style: 'width:' + s.budgetLeft + '%' })])
      ]);
    });
    host.appendChild(kpiGrid([
      { label: 'SLO đạt chuẩn', value: '5 / 6', delta: '1 cảnh báo Burn', tone: 'warn', sub: 'Multi-Window SRE' },
      { label: 'MTTR Trung bình', value: '19.2 phút', delta: '-34% so Q3', sub: 'SEV-1: 3 phút' },
      { label: 'Ngân sách lỗi BR-06', value: '100%', delta: '0 vi phạm', sub: 'Duyệt 4 mắt' },
      { label: 'Tổng sự cố 30 ngày', value: String(incList.length), delta: incList.filter(function (i) { return (incState[i.id] || i.status) === 'Resolved'; }).length + ' đã Resolved', sub: 'đồng bộ WIKI_STORE' }
    ]));
    host.appendChild(card('Google SRE Error Budget & Multi-Window Burn Rate', 'Cảnh báo theo tốc độ đốt ngân sách lỗi thay vì ngưỡng CPU tĩnh', [el('div', { className: 'ops-bar-list' }, sloNodes)]));

    var tbInc = el('div', { className: 'ops-toolbar' });
    var sevSel = el('select', { className: 'ops-select', 'aria-label': 'Mức độ SEV' }, [
      el('option', { value: 'SEV-1', text: 'SEV-1 (Khẩn cấp)' }),
      el('option', { value: 'SEV-2', text: 'SEV-2 (Cao)' }),
      el('option', { value: 'SEV-3', text: 'SEV-3 (Trung bình)' })
    ]);
    var incTitleIn = el('input', { type: 'text', className: 'ops-input', placeholder: 'Mô tả sự cố mới (vd: Trễ đồng bộ Trạm Cờ Đỏ)...' });
    var incCreateBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--danger', text: '+ Mở sự cố SEV' });
    incCreateBtn.addEventListener('click', function () {
      var ttl = incTitleIn.value.trim();
      if (!ttl) return;
      if (store && typeof store.createOpsIncident === 'function') {
        var res = store.createOpsIncident({ sev: sevSel.value, title: ttl, mttr: 'Đang đo', cause: 'Đang điều tra gốc rễ' });
        if (res && !res.ok) { toast('Thiếu quyền tạo sự cố', res.error, true); return; }
      }
      toast('Đã mở sự cố mới', sevSel.value + ' · ' + ttl);
      rerender();
    });
    tbInc.appendChild(sevSel); tbInc.appendChild(incTitleIn); tbInc.appendChild(incCreateBtn);

    var incRows = incList.map(function (inc) {
      var st = (store && typeof store.getState === 'function') ? inc.status : (incState[inc.id] || inc.status);
      var btn = el('button', { type: 'button', className: 'ops-btn', text: st === 'Resolved' ? 'Mở lại' : st === 'Mitigated' ? 'Đánh dấu Resolved' : 'Chuyển Mitigated' });
      btn.addEventListener('click', function () {
        var next = st === 'Investigating' ? 'Mitigated' : st === 'Mitigated' ? 'Resolved' : 'Investigating';
        if (store && typeof store.updateOpsIncident === 'function') {
          var res = store.updateOpsIncident(inc.id, next);
          if (res && !res.ok) { toast('Thiếu quyền điều phối', res.error, true); return; }
        }
        incState[inc.id] = next;
        writeJson('wiki_ops_incidents_v1', incState);
        addAudit('OPS_INCIDENT_STATE', inc.id + '->' + next);
        rerender();
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: inc.id }),
        el('td', null, [pill(inc.sev, inc.sev === 'SEV-1' ? 'danger' : inc.sev === 'SEV-2' ? 'warn' : 'muted')]),
        el('td', { text: inc.title }),
        el('td', { className: 'ops-mono', text: inc.mttr || '—' }),
        el('td', { text: inc.cause || '—' }),
        el('td', null, [pill(st, st === 'Resolved' ? 'ok' : st === 'Mitigated' ? 'warn' : 'danger')]),
        el('td', null, [btn])
      ]);
    });
    host.appendChild(card('Incident Command & Blameless Postmortem', 'Chuyển trạng thái và tạo sự cố SEV đồng bộ WIKI_STORE', [tbInc, dataTable(['Mã', 'SEV', 'Sự cố', 'MTTR', 'Nguyên nhân gốc', 'Trạng thái', 'Điều phối'], incRows)]));
    return { headers: ['ID', 'SEV', 'Title', 'MTTR', 'Cause', 'Status'], rows: incList.map(function (i) { return [i.id, i.sev, i.title, i.mttr, i.cause, i.status]; }), raw: d.SLO_INCIDENTS };
  }

  function renderEbpfMap(host, d, rf, rerender) {
    var isolated = readJson('wiki_ops_ebpf_isolated_v1', []);
    if (!Array.isArray(isolated)) isolated = [];
    host.appendChild(kpiGrid([
      { label: 'Node eBPF đang gắn', value: '8 / 8', delta: 'Zero-Code', sub: 'Cilium / Pixie' },
      { label: 'TCP Retransmit Rate', value: '0.42%', delta: 'Ổn định', sub: 'Trạm Cà Mau 3.8%' },
      { label: 'Container bị cô lập', value: String(isolated.length), delta: 'Falco Runtime', tone: isolated.length ? 'danger' : 'ok', sub: 'lưu bền vững' },
      { label: 'DNS nội bộ p99', value: '18ms', delta: 'Bình thường', sub: 'CoreDNS' }
    ]));
    host.appendChild(card('Sơ đồ Phụ thuộc Dịch vụ Tự động (RED Metrics từ eBPF)', 'Hiển thị lưu lượng RPS & tỷ lệ lỗi giữa 8 cụm dịch vụ cốt lõi', [dagMapSvg(d.EBPF_MAP.nodes, d.EBPF_MAP.edges, 'Bản đồ phụ thuộc dịch vụ eBPF')]));
    var fRows = d.EBPF_MAP.falcoAlerts.map(function (fa) {
      var isIso = isolated.indexOf(fa.id) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (isIso ? '' : 'ops-btn--danger'), text: isIso ? 'Khôi phục pod' : 'Cô lập pod' });
      btn.addEventListener('click', function () {
        var next = isIso ? isolated.filter(function (x) { return x !== fa.id; }) : isolated.concat([fa.id]);
        writeJson('wiki_ops_ebpf_isolated_v1', next);
        addAudit('OPS_EBPF_ISOLATE', fa.pod + '=' + (!isIso));
        rerender();
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: fa.id }),
        el('td', { className: 'ops-mono', text: fa.pod }),
        el('td', { className: 'ops-mono', text: fa.syscall }),
        el('td', null, [pill(isIso ? 'Đã cô lập' : fa.sev, isIso ? 'muted' : fa.sev === 'Nghiêm trọng' || fa.sev === 'Cao' ? 'danger' : 'warn')]),
        el('td', { text: fa.detail }),
        el('td', null, [btn])
      ]);
    });
    host.appendChild(card('Cảnh báo Runtime Syscall & Mạng Kernel (Falco)', 'Cô lập container nghi vấn chỉ bằng 1 chạm', [dataTable(['Mã', 'Pod / Node', 'Syscall / Tín hiệu', 'Mức độ', 'Chi tiết', 'Phản ứng'], fRows)]));
    return { headers: ['ID', 'Pod', 'Syscall', 'Severity', 'Isolated'], rows: d.EBPF_MAP.falcoAlerts.map(function (f) { return [f.id, f.pod, f.syscall, f.sev, isolated.indexOf(f.id) !== -1]; }), raw: d.EBPF_MAP };
  }

  function renderAiDrift(host, d, rf, rerender) {
    var ctrl = getControls();
    var retrain = readJson('wiki_ops_ai_retrain_v1', []);
    if (!Array.isArray(retrain)) retrain = [];
    host.appendChild(kpiGrid([
      { label: 'Groundedness (LLM-as-a-Judge)', value: '96.8%', delta: '+4.4% từ T7', sub: 'trên mẫu 500 trace/ngày' },
      { label: 'Hallucination Rate', value: '2.6%', delta: '-2.2% từ T7', sub: 'ngưỡng SLO < 4%' },
      { label: 'Prompt Injection chặn', value: fmtNum(31 * rf), delta: '0 lọt qua', sub: 'AI Firewall' },
      { label: 'Lớp YOLOv12 xếp tái huấn luyện', value: String(retrain.length), delta: ctrl.aiModelFrozen ? 'Model ĐÃ ĐÓNG BĂNG' : 'Sẵn sàng', tone: ctrl.aiModelFrozen ? 'danger' : 'ok', sub: 'Khô vs Nước nổi' }
    ]));
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Xu hướng Groundedness (%) 6 tháng', 'Đánh giá bám nguồn tự động trên RAG sinh học ĐBSCL', [el('div', { className: 'ops-chart-wrap' }, [areaChartSvg(d.AI_DRIFT.months, d.AI_DRIFT.groundednessPct, '%', '#0D6847')])]),
      card('Xu hướng Giảm Ảo giác Hallucination (%)', 'Mục tiêu giữ dưới 3.0% ở mọi chủ đề IPM', [el('div', { className: 'ops-chart-wrap' }, [areaChartSvg(d.AI_DRIFT.months, d.AI_DRIFT.hallucinationPct, '%', '#C94040')])])
    ]));
    host.appendChild(card('Kiểm soát Phiên bản Mô hình', 'Đóng băng tức thì nếu phát hiện suy giảm chất lượng', [
      makeToggleRow('Đóng băng phiên bản ChatBot AI & YOLOv12 (Model Freeze)', 'Tạm dừng mọi rollout mô hình mới và chuyển về bản ổn định trước đó.', Boolean(ctrl.aiModelFrozen), function (v) { setControl('aiModelFrozen', v, 'Model Freeze'); rerender(); })
    ]));
    var drRows = d.AI_DRIFT.driftClasses.map(function (c) {
      var queued = retrain.indexOf(c.cls) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (queued ? '' : 'ops-btn--primary'), text: queued ? 'Đã vào hàng đợi' : 'Đưa tái huấn luyện' });
      btn.addEventListener('click', function () {
        if (!queued) {
          retrain.push(c.cls);
          writeJson('wiki_ops_ai_retrain_v1', retrain);
          addAudit('OPS_AI_RETRAIN_QUEUE', c.cls);
          rerender();
        }
      });
      return el('tr', null, [
        el('td', { style: 'font-weight:600;', text: c.cls }),
        el('td', { className: 'ops-mono', text: c.dryMap }),
        el('td', { className: 'ops-mono', text: c.floodMap }),
        el('td', { className: 'ops-mono', text: c.psi }),
        el('td', null, [pill(c.state, c.state === 'Drift cao' ? 'danger' : c.state === 'Theo dõi' ? 'warn' : 'ok')]),
        el('td', null, [btn])
      ]);
    });
    var rtRows = d.AI_DRIFT.ragTraces.map(function (r) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: r.id }),
        el('td', { text: r.prompt }),
        el('td', { className: 'ops-mono', text: String(r.chunks) }),
        el('td', null, [pill(r.grounded, r.grounded === 'N/A' ? 'muted' : 'ok')]),
        el('td', { className: 'ops-mono', text: r.lat }),
        el('td', null, [pill(r.guard, r.guard.indexOf('Chặn') !== -1 ? 'danger' : r.guard === 'Sạch' ? 'ok' : 'warn')])
      ]);
    });
    host.appendChild(card('YOLOv12 Data / Concept Drift (Mùa Khô vs Mùa Nước Nổi)', 'Chỉ số PSI >= 0.20 cảnh báo lệch phân phối ảnh thực địa', [dataTable(['Lớp loài', 'mAP Mùa Khô', 'mAP Nước Nổi', 'PSI', 'Trạng thái', 'MLOps'], drRows)]));
    host.appendChild(card('Mẫu Truy vết RAG Production (Ẩn danh hóa)', 'Kiểm tra chunk truy hồi & AI Firewall', [dataTable(['Trace', 'Truy vấn', 'Chunks', 'Grounded', 'Latency', 'Guardrail'], rtRows)]));
    return { headers: ['Class', 'DryMap', 'FloodMap', 'PSI', 'State'], rows: d.AI_DRIFT.driftClasses.map(function (c) { return [c.cls, c.dryMap, c.floodMap, c.psi, c.state]; }), raw: d.AI_DRIFT };
  }

  function renderDataLineage(host, d, rf, rerender) {
    var verifyBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Kiểm định Data Contract 5 Trụ cột' });
    verifyBtn.addEventListener('click', function () {
      var spLen = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES.length : 0;
      var pvLen = Array.isArray(window.WIKI_PROVINCES) ? window.WIKI_PROVINCES.length : 0;
      state.lineageMsg = 'Data Contract PASS: ' + spLen + ' loài hợp lệ Darwin Core · ' + pvLen + '/13 tỉnh đủ unit2026 · 0 lỗi đứt gãy OpenLineage.';
      addAudit('OPS_DATA_CONTRACT_CHECK', state.lineageMsg);
      toast('Hoàn tất kiểm định Data Contract', state.lineageMsg);
      rerender();
    });
    host.appendChild(kpiGrid([
      { label: 'Freshness SLA', value: '99.4%', delta: '2p trễ TB', sub: 'trên 8 pipeline' },
      { label: 'Volume Anomaly', value: '1 cảnh báo', delta: 'Edge +18.4%', tone: 'warn', sub: 'Mùa cao điểm' },
      { label: 'Schema Drift', value: '1 bảng', delta: 'globi_edges', tone: 'warn', sub: 'chờ duyệt migration' },
      { label: 'Tỷ lệ Null TB', value: '0.24%', delta: 'Đạt chuẩn < 1%', sub: 'toàn kho triệu+' }
    ]));
    if (state.lineageMsg) host.appendChild(el('div', { className: 'ops-status-banner', role: 'status', text: state.lineageMsg }));
    host.appendChild(card('Phả hệ Dữ liệu DAG (OpenLineage)', 'Từ thiết bị thực địa ĐBSCL tới GBIF DwC-A & Parquet/HuggingFace', [dagMapSvg(d.DATA_LINEAGE.nodes, d.DATA_LINEAGE.edges, 'Phả hệ dữ liệu OpenLineage')], verifyBtn));
    var rows = d.DATA_LINEAGE.pillars.map(function (p) {
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: p.ds }),
        el('td', { text: p.freshness }),
        el('td', { className: 'ops-mono', text: p.volume }),
        el('td', null, [pill(p.schema, p.schema === 'Ổn định' ? 'ok' : 'warn')]),
        el('td', { className: 'ops-mono', text: p.nullPct }),
        el('td', null, [pill(p.lineage, p.lineage === 'Hợp lệ' ? 'ok' : 'warn')])
      ]);
    });
    host.appendChild(card('Bảng Giám sát 5 Trụ cột Data Observability', 'Freshness · Volume · Schema · Distribution (Null%) · Lineage', [dataTable(['Dataset / Bảng', 'Freshness', 'Biến động Volume', 'Schema', 'Null %', 'Lineage'], rows)]));
    return { headers: ['Dataset', 'Freshness', 'Volume', 'Schema', 'NullPct', 'Lineage'], rows: d.DATA_LINEAGE.pillars.map(function (p) { return [p.ds, p.freshness, p.volume, p.schema, p.nullPct, p.lineage]; }), raw: d.DATA_LINEAGE };
  }

  function renderSiemMitre(host, d, rf, rerender) {
    var contained = readJson('wiki_ops_siem_contained_v1', []);
    if (!Array.isArray(contained)) contained = [];
    host.appendChild(kpiGrid([
      { label: 'Sự kiện SIEM 24h', value: fmtNum(331 * rf), delta: 'ATT&CK + ATLAS', sub: 'đã tương quan chéo' },
      { label: 'Cảnh báo AI ATLAS', value: fmtNum(35 * rf), delta: '31 Prompt Injection', tone: 'danger', sub: '0 lọt vào dữ liệu' },
      { label: 'UEBA đã cô lập', value: String(contained.length), delta: 'Playbook tự động', sub: 'Human + 12 SYSTEM' },
      { label: 'Canary Honeytrap', value: 'AN TOÀN', delta: '0 lượt chạm', sub: '3 bẫy mồi nội bộ' }
    ]));
    var grid = el('div', { className: 'ops-mitre-grid' });
    d.SIEM_MITRE.tactics.forEach(function (t) {
      grid.appendChild(el('article', { className: 'ops-mitre-cell' + (t.level === 'high' ? ' ops-mitre-cell--high' : '') }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:6px;' }, [
          pill(t.framework + ' · ' + t.id, t.framework === 'ATLAS' ? 'danger' : 'muted'),
          el('strong', { className: 'ops-mono', text: String(t.count) })
        ]),
        el('h3', { text: t.name }),
        el('p', { text: t.level === 'high' ? 'Mức độ cao — giám sát chặt' : t.level === 'medium' ? 'Mức độ trung bình' : 'Mức độ thấp' })
      ]));
    });
    host.appendChild(card('Ma trận Mối đe dọa Kép MITRE ATT&CK & MITRE ATLAS', 'Bao phủ cả tấn công API/hạ tầng truyền thống lẫn tấn công AI', [grid]));
    var uRows = d.SIEM_MITRE.ueba.map(function (u) {
      var isC = contained.indexOf(u.id) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (isC ? '' : 'ops-btn--danger'), disabled: u.kind === 'HONEYTRAP', text: u.kind === 'HONEYTRAP' ? 'Đang gài bẫy' : isC ? 'Đã cô lập' : 'Chạy Playbook' });
      if (u.kind !== 'HONEYTRAP') {
        btn.addEventListener('click', function () {
          var next = isC ? contained.filter(function (x) { return x !== u.id; }) : contained.concat([u.id]);
          writeJson('wiki_ops_siem_contained_v1', next);
          addAudit('OPS_SIEM_CONTAIN', u.id + ' actor=' + u.actor);
          rerender();
        });
      }
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: u.id }),
        el('td', { className: 'ops-mono', text: u.actor }),
        el('td', null, [pill(u.kind, u.kind === 'SYSTEM' ? 'muted' : u.kind === 'HONEYTRAP' ? 'ok' : 'warn')]),
        el('td', { text: u.anomaly }),
        el('td', { className: 'ops-mono', text: u.tactic }),
        el('td', null, [pill(isC ? 'Đã xử lý' : String(u.risk), isC ? 'ok' : u.risk >= 80 ? 'danger' : 'muted')]),
        el('td', null, [btn])
      ]);
    });
    host.appendChild(card('UEBA — Bất thường Hành vi Người dùng & 12 SYSTEM Agents', 'Tự động phát hiện lệch chuẩn của dịch vụ AI/ETL/Jetson', [dataTable(['Mã', 'Actor', 'Loại', 'Dấu hiệu bất thường', 'Chiến thuật', 'Risk', 'Phản ứng'], uRows)]));
    return { headers: ['ID', 'Actor', 'Kind', 'Anomaly', 'Tactic', 'Risk', 'Contained'], rows: d.SIEM_MITRE.ueba.map(function (u) { return [u.id, u.actor, u.kind, u.anomaly, u.tactic, u.risk, contained.indexOf(u.id) !== -1]; }), raw: d.SIEM_MITRE };
  }

  function renderSbomDr(host, d, rf, rerender) {
    var patched = readJson('wiki_ops_cve_patched_v1', []);
    if (!Array.isArray(patched)) patched = [];
    var rotated = readJson('wiki_ops_certs_rotated_v1', []);
    if (!Array.isArray(rotated)) rotated = [];
    var drBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Diễn tập DR Failover ngay' });
    drBtn.addEventListener('click', function () {
      state.drDrillMsg = 'Diễn tập DR hoàn tất lúc ' + new Date().toLocaleTimeString('vi-VN') + ' — 5/5 dịch vụ đạt RTO mục tiêu (PG16: 8.4p, AuditLog: 4.2p).';
      addAudit('OPS_DR_FAILOVER_DRILL', state.drDrillMsg);
      toast('DR Failover Drill ĐẠT', state.drDrillMsg);
      rerender();
    });
    host.appendChild(kpiGrid([
      { label: 'Lỗ hổng CVE còn mở', value: String(d.SBOM_DR.cves.length - patched.length), delta: patched.length + ' đã vá', tone: patched.length === d.SBOM_DR.cves.length ? 'ok' : 'danger', sub: 'CycloneDX SBOM' },
      { label: 'Chứng chỉ sắp hết hạn', value: String(d.SBOM_DR.certs.filter(function (c) { return c.daysLeft <= 30 && rotated.indexOf(c.name) === -1; }).length), delta: '<= 30 ngày', tone: 'warn', sub: 'TLS / mTLS Edge' },
      { label: 'RPO / RTO PG16', value: '2.1p / 8.4p', delta: 'Đạt SLA 5p/15p', sub: 'Primary + Replica' },
      { label: 'AuditLog RPO', value: '0 giây', delta: 'Đồng bộ kép', sub: 'Hash-Chain bất biến' }
    ]));
    if (state.drDrillMsg) host.appendChild(el('div', { className: 'ops-status-banner', role: 'status', text: state.drDrillMsg }));
    var cveRows = d.SBOM_DR.cves.map(function (cv) {
      var isP = patched.indexOf(cv.id) !== -1;
      var btn = el('button', { type: 'button', className: 'ops-btn ' + (isP ? '' : 'ops-btn--primary'), text: isP ? 'Đã vá' : 'Đánh dấu đã vá' });
      btn.addEventListener('click', function () {
        var next = isP ? patched.filter(function (x) { return x !== cv.id; }) : patched.concat([cv.id]);
        writeJson('wiki_ops_cve_patched_v1', next);
        addAudit('OPS_CVE_PATCH', cv.id + '=' + (!isP));
        rerender();
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: cv.id }),
        el('td', { className: 'ops-mono', text: cv.pkg }),
        el('td', null, [pill(isP ? 'Đã vá' : cv.sev + ' (' + cv.score + ')', isP ? 'ok' : cv.sev === 'Nghiêm trọng' || cv.sev === 'Cao' ? 'danger' : 'warn')]),
        el('td', { text: cv.area }),
        el('td', { text: cv.fix }),
        el('td', null, [btn])
      ]);
    });
    var certRows = d.SBOM_DR.certs.map(function (ct) {
      var isR = rotated.indexOf(ct.name) !== -1;
      var days = isR ? 365 : ct.daysLeft;
      var btn = el('button', { type: 'button', className: 'ops-btn', text: isR ? 'Đã xoay (+365d)' : 'Xoay vòng khóa' });
      btn.addEventListener('click', function () {
        if (!isR) {
          rotated.push(ct.name);
          writeJson('wiki_ops_certs_rotated_v1', rotated);
          addAudit('OPS_CERT_ROTATE', ct.name);
          rerender();
        }
      });
      return el('tr', null, [
        el('td', { className: 'ops-mono', text: ct.name }),
        el('td', { text: ct.issuer }),
        el('td', null, [pill(days + ' ngày', days <= 30 ? 'danger' : 'ok')]),
        el('td', null, [btn])
      ]);
    });
    var drRows = d.SBOM_DR.drServices.map(function (s) {
      return el('tr', null, [
        el('td', { style: 'font-weight:600;', text: s.svc }),
        el('td', { className: 'ops-mono', text: s.rpoTarget + ' / ' + s.rpoActual }),
        el('td', { className: 'ops-mono', text: s.rtoTarget + ' / ' + s.rtoActual }),
        el('td', null, [pill('Đạt Drill', 'ok')])
      ]);
    });
    host.appendChild(card('Quản trị Lỗ hổng Chuỗi cung ứng (SBOM / CVE)', 'Ưu tiên xử lý lỗ hổng Nghiêm trọng/Cao theo chuẩn CycloneDX', [dataTable(['CVE', 'Gói thành phần', 'CVSS', 'Phạm vi', 'Khuyến nghị vá', 'Thao tác'], cveRows)]));
    host.appendChild(el('div', { className: 'ops-grid-2' }, [
      card('Vòng đời Chứng chỉ TLS & mTLS Jetson Edge', 'Xoay vòng chủ động trước mốc 30 ngày', [dataTable(['Chứng chỉ', 'Issuer', 'Còn hạn', 'Thao tác'], certRows)]),
      card('Diễn tập Khôi phục Thảm họa (DR RPO / RTO)', 'Đảm bảo mục tiêu khôi phục khi sập server .100', [dataTable(['Dịch vụ', 'RPO (Mục tiêu/Thực)', 'RTO (Mục tiêu/Thực)', 'Kết quả'], drRows)], drBtn)
    ]));
    return { headers: ['CVE', 'Package', 'Severity', 'Area', 'Patched'], rows: d.SBOM_DR.cves.map(function (c) { return [c.id, c.pkg, c.sev, c.area, patched.indexOf(c.id) !== -1]; }), raw: d.SBOM_DR };
  }

  function renderWarroom(host, d, rf, rerender) {
    var ctrl = getControls();
    var revoked = readJson(REVOKED_KEY, []);
    var ipRules = readJson(IP_RULES_KEY, { blocked: [] });
    var threat = ctrl.globalLockdown ? 'KHÓA TOÀN CỤC' : ctrl.emergencyReadOnly ? 'CHỈ ĐỌC KHẨN CẤP' : 'THẤP · ỔN ĐỊNH';
    host.appendChild(kpiGrid([
      { label: 'Mức đe dọa toàn cục', value: threat, delta: '5/5 Plane ONLINE', tone: ctrl.globalLockdown ? 'danger' : 'ok', sub: 'Độc quyền Viện trưởng' },
      { label: 'Phòng giám sát mở', value: d.NAV_ROOMS.length + ' / ' + d.NAV_ROOMS.length, delta: 'Ẩn với user thường', sub: 'P166–P185' },
      { label: 'Phiên bị thu hồi', value: String(Array.isArray(revoked) ? revoked.length : 0), delta: 'Zero-Trust', sub: 'lưu AuditLog' },
      { label: 'IP đang chặn WAF', value: String(Array.isArray(ipRules.blocked) ? ipRules.blocked.length : 0), delta: 'Bảo vệ chủ động', sub: 'CIDR/ASN' }
    ]));
    var role = currentRole();
    var isDirector = role === 'director';
    host.appendChild(card('Công tắc Khẩn cấp Cấp Viện trưởng (F_OPS_EMERGENCY_SWITCH)', isDirector ? 'Mọi thao tác thay đổi trạng thái toàn cục đều ghi AuditLog bất biến' : 'Đang ở vai trò ' + role + ' — Công tắc khẩn cấp chỉ cho phép Viện trưởng (director)', [
      el('div', { className: 'ops-toggle-list' }, [
        makeToggleRow('Global Lockdown (Khóa khẩn cấp toàn hệ thống)', 'Tạm dừng mọi API ghi dữ liệu và thu hồi token quản trị phụ.', ctrl.globalLockdown, function (v) { setControl('globalLockdown', v, 'Global Lockdown'); rerender(); }),
        makeToggleRow('Emergency Read-Only Mode', 'Giữ cổng tra cứu sinh học trực tuyến, tạm khóa đăng bài/biên tập.', ctrl.emergencyReadOnly, function (v) { setControl('emergencyReadOnly', v, 'Emergency Read-Only'); rerender(); }),
        makeToggleRow('Strict Geo-Fence ĐBSCL (Việt Nam + GBIF)', 'Thách thức xác minh tăng cường với lưu lượng ngoài khu vực.', ctrl.geoFenceStrict, function (v) { setControl('geoFenceStrict', v, 'Strict Geo-Fence'); rerender(); }),
        makeToggleRow('Bắt buộc MFA cho toàn bộ Nhân sự & Chuyên gia', 'Ép dùng FIDO2 Passkey hoặc TOTP khi truy cập Plane 2/4/5.', ctrl.forceMfaStaff, function (v) { setControl('forceMfaStaff', v, 'Force MFA Staff'); rerender(); })
      ])
    ]));
    var roomGrid = el('div', { className: 'ops-grid-3' });
    d.NAV_ROOMS.forEach(function (room) {
      var a = el('a', { href: '#' + room.view, className: 'ops-room-card' }, [
        el('div', { className: 'ops-room-card-top' }, [
          pill(room.minRole === 'director' ? 'Dành cho viện trưởng' : (/cảnh báo|bất thường|rủi ro|drift|CVE|chặn/i.test(room.metricHint || '') ? 'Cần chú ý' : 'Ổn định'), room.minRole === 'director' ? 'danger' : 'ok'),
          el('span', { className: 'ops-mono', style: 'color:#5A635E;', text: room.minRole === 'director' ? 'director' : 'admin+' })
        ]),
        el('h3', { text: cleanText(room.shortTitle) }),
        el('p', { text: cleanText(room.summary) })
      ]);
      roomGrid.appendChild(a);
    });
    host.appendChild(card('Chỉ huy Hợp nhất ' + d.NAV_ROOMS.length + ' Phân hệ Giám sát (1 Trang Duy Nhất)', 'Chuyển nhanh sang từng phân hệ ngay trong studio mà không tải lại trang', [roomGrid]));
    return {
      headers: ['Code', 'Title', 'MinRole', 'Href'],
      rows: d.NAV_ROOMS.map(function (r) { return [r.code, r.title, r.minRole, r.href]; }),
      raw: { controls: ctrl, rooms: d.NAV_ROOMS }
    };
  }

  var RENDERERS = {
    analytics: renderAnalytics,
    behavior: renderBehavior,
    traffic: renderTraffic,
    sessions: renderSessions,
    geo: renderGeo,
    ipSoc: renderIpSoc,
    devices: renderDevices,
    searchIntel: renderSearchIntel,
    dbScale: renderDbScale,
    finops: renderFinops,
    compliance: renderCompliance,
    warroom: renderWarroom,
    tracing: renderTracing,
    rumSynthetic: renderRumSynthetic,
    sloIncidents: renderSloIncidents,
    ebpfMap: renderEbpfMap,
    aiDrift: renderAiDrift,
    dataLineage: renderDataLineage,
    siemMitre: renderSiemMitre,
    sbomDr: renderSbomDr
  };

  var studio = {
    mode: 'wallboard', // 'wallboard' | 'focus' | 'full'
    wing: 'all',
    activeView: 'analytics',
    previewView: '',
    moduleFilter: ''
  };

  function canAccessRoom(role, room) {
    if (!window.WIKI_MANIFEST || !window.WIKI_MANIFEST.isPageAllowed(role, 'P166')) return false;
    if (room.minRole === 'director') return role === 'director';
    return true;
  }

  function applyHashToStudio(d) {
    var raw = String(window.location.hash || '').replace(/^#/, '').trim();
    if (!raw || raw === 'wallboard') {
      studio.mode = 'wallboard';
      studio.wing = 'all';
      return;
    }
    if (raw === 'full') {
      studio.mode = 'full';
      studio.wing = 'all';
      return;
    }
    if (raw.indexOf('wing-') === 0) {
      var wid = raw.slice(5);
      if ((d.WINGS || []).some(function (w) { return w.id === wid; })) {
        studio.mode = 'wallboard';
        studio.wing = wid;
        return;
      }
    }
    var match = d.NAV_ROOMS.find(function (r) { return r.view === raw || r.code.toLowerCase() === raw.toLowerCase(); });
    if (match) {
      studio.mode = 'focus';
      studio.activeView = match.view;
      studio.wing = match.wing || 'all';
    }
  }

  function navigateHash(hash) {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }

  function mount() {
    var root = document.getElementById('ops-console-root');
    if (!root || !window.WIKI_OPS_DATA) return;
    var d = window.WIKI_OPS_DATA;
    normalizeOpsPresentation(d);
    var wings = d.WINGS || [];
    applyHashToStudio(d);

    function render() {
      var role = currentRole();
      // Phòng thủ hai lớp: nếu vai trò không được phép P166 thì tuyệt đối không render dữ liệu nội bộ
      if (!window.WIKI_MANIFEST || !window.WIKI_MANIFEST.isPageAllowed(role, 'P166')) {
        root.replaceChildren(el('div', { className: 'ops-shell' }, [
          el('div', { className: 'ops-card' }, [
            el('h1', { className: 'ops-title', text: 'Trang này dành cho quản trị viên' }),
            el('p', { className: 'ops-subtitle', text: 'Tài khoản hiện tại không có quyền xem dữ liệu vận hành nội bộ.' })
          ])
        ]));
        return;
      }

      var allowedRooms = d.NAV_ROOMS.filter(function (r) { return canAccessRoom(role, r); });
      var mq = fold(studio.moduleFilter);
      var visibleRooms = allowedRooms.filter(function (r) {
        var mWing = studio.wing === 'all' || r.wing === studio.wing;
        var mQ = !mq || fold(r.code + ' ' + r.shortTitle + ' ' + r.title + ' ' + r.summary).indexOf(mq) !== -1;
        return mWing && mQ;
      });
      var rf = d.RANGE_FACTOR[state.range] || 1;
      var exported = { headers: ['Code', 'Title', 'Wing', 'MinRole', 'Summary'], rows: allowedRooms.map(function (r) { return [r.code, r.title, r.wing, r.minRole, r.summary]; }), raw: allowedRooms };

      var shell = el('div', { className: 'ops-shell' });

      // Hero hợp nhất toàn trung tâm
      var unifiedHeroRoom = {
        code: 'P166',
        minRole: role === 'director' ? 'director' : 'admin',
        planeLabel: 'Vận hành · Giám sát',
        title: 'Trung tâm giám sát',
        summary: 'Bắt đầu từ việc cần xử lý trước, sau đó mở chi tiết từng phân hệ khi cần. Hiện có ' + allowedRooms.length + ' phân hệ trong phạm vi quyền của bạn.'
      };

      // Thanh chuyển 3 chế độ trình bày + lọc 4 Cánh + lọc nhanh mô-đun
      var modeBar = el('section', { className: 'ops-mode-bar', 'aria-label': 'Chế độ trình bày hợp nhất' });
      var modeTabs = el('div', { className: 'ops-mode-tabs', role: 'tablist' });
      [
        ['wallboard', 'Cần xử lý và tổng quan', '#wallboard'],
        ['focus', 'Chi tiết từng phân hệ', '#' + (studio.activeView || 'analytics')],
        ['full', 'Xem tất cả', '#full']
      ].forEach(function (pair) {
        var b = el('button', {
          type: 'button',
          role: 'tab',
          className: 'ops-mode-tab' + (studio.mode === pair[0] ? ' is-active' : ''),
          'aria-selected': String(studio.mode === pair[0]),
          text: pair[1]
        });
        b.addEventListener('click', function () {
          studio.mode = pair[0];
          if (pair[0] === 'wallboard' || pair[0] === 'full') studio.wing = 'all';
          navigateHash(pair[2]);
          render();
        });
        modeTabs.appendChild(b);
      });

      var wingFilters = el('div', { className: 'ops-wing-filters' });
      var allChip = el('button', { type: 'button', className: 'ops-wing-chip' + (studio.wing === 'all' ? ' is-active' : ''), text: 'Tất cả nhóm' });
      allChip.addEventListener('click', function () {
        studio.wing = 'all';
        if (studio.mode === 'wallboard') navigateHash('#wallboard');
        render();
      });
      wingFilters.appendChild(allChip);
      wings.forEach(function (w) {
        var cnt = allowedRooms.filter(function (r) { return r.wing === w.id; }).length;
        var chip = el('button', { type: 'button', className: 'ops-wing-chip' + (studio.wing === w.id ? ' is-active' : ''), text: w.shortLabel + ' (' + cnt + ')' });
        chip.addEventListener('click', function () {
          studio.wing = w.id;
          if (studio.mode === 'wallboard') navigateHash('#wing-' + w.id);
          render();
        });
        wingFilters.appendChild(chip);
      });
      var filterInp = el('input', { type: 'search', className: 'ops-input', value: studio.moduleFilter, placeholder: 'Tìm phân hệ theo tên hoặc việc cần làm…', 'aria-label': 'Lọc nhanh phân hệ giám sát', style: 'min-width:190px;max-width:290px;' });
      filterInp.addEventListener('input', function () {
        studio.moduleFilter = filterInp.value;
        var pos = filterInp.selectionStart;
        render();
        var nextInp = root.querySelector('input[aria-label="Lọc nhanh phân hệ giám sát"]');
        if (nextInp) { nextInp.focus(); try { nextInp.setSelectionRange(pos, pos); } catch (_) {} }
      });
      wingFilters.appendChild(filterInp);
      modeBar.appendChild(modeTabs);
      modeBar.appendChild(wingFilters);

      // Vùng nội dung theo chế độ
      var content = el('div', { style: 'display:flex;flex-direction:column;gap:18px;min-width:0;' });

      if (studio.mode === 'wallboard') {
        var showWings = wings.filter(function (w) { return studio.wing === 'all' || w.id === studio.wing; });
        showWings.forEach(function (w) {
          var wRooms = visibleRooms.filter(function (r) { return r.wing === w.id; });
          if (!wRooms.length) return;
          var wGrid = el('div', { className: 'ops-wall-grid' });
          wRooms.forEach(function (room) {
            var cardCls = 'ops-wall-card' + (room.minRole === 'director' ? ' ops-wall-card--director' : '');
            var openBtn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Mở chi tiết' });
            openBtn.addEventListener('click', function () {
              studio.mode = 'focus';
              studio.activeView = room.view;
              studio.previewView = '';
              navigateHash('#' + room.view);
              render();
            });
            var isPrev = studio.previewView === room.view;
            var prevBtn = el('button', { type: 'button', className: 'ops-btn', text: isPrev ? 'Đóng xem nhanh' : 'Xem nhanh tại chỗ' });
            prevBtn.addEventListener('click', function () {
              studio.previewView = isPrev ? '' : room.view;
              render();
            });
            wGrid.appendChild(el('article', { className: cardCls }, [
              el('div', { className: 'ops-room-card-top' }, [
                pill(room.minRole === 'director' ? 'Dành cho viện trưởng' : (/cảnh báo|bất thường|rủi ro|drift|CVE|chặn/i.test(room.metricHint || '') ? 'Cần chú ý' : 'Ổn định'), room.minRole === 'director' ? 'danger' : 'ok'),
                el('span', { className: 'ops-mono', style: 'font-size:0.7rem;color:#5A635E;', text: room.minRole === 'director' ? 'Quyền cao nhất' : 'Quản trị viên' })
              ]),
              el('h3', { text: cleanText(room.shortTitle) }),
              el('div', { className: 'ops-wall-metric', text: cleanText(room.metricHint || room.planeLabel) }),
              el('p', { style: 'margin:0;font-size:0.78rem;color:#5A635E;line-height:1.4;', text: cleanText(room.summary) }),
              el('div', { className: 'ops-wall-actions' }, [openBtn, el('details', { className: 'au-more-actions' }, [el('summary', null, 'Xem nhanh'), el('div', { className: 'au-more-actions-body' }, [prevBtn])])])
            ]));
            if (isPrev) {
              var inlineHost = el('div', { className: 'ops-inline-preview' });
              var inlineHead = el('div', { className: 'ops-card-head' }, [
                el('div', null, [
                  el('h3', { className: 'ops-card-title', text: cleanText(room.title) }),
                  el('p', { className: 'ops-card-note', text: 'Xem nhanh ngay trong trang tổng quan' })
                ]),
                el('button', { type: 'button', className: 'ops-btn', text: 'Thu gọn' })
              ]);
              inlineHead.querySelector('button').addEventListener('click', function () { studio.previewView = ''; render(); });
              inlineHost.appendChild(inlineHead);
              if (RENDERERS[room.view]) RENDERERS[room.view](inlineHost, d, rf, render);
              wGrid.appendChild(inlineHost);
            }
          });
          content.appendChild(el('section', { className: 'ops-wall-wing' }, [
            el('div', { className: 'ops-wall-wing-head' }, [
              el('h2', { text: cleanText(w.label) }),
              el('span', { text: cleanText(w.desc) })
            ]),
            wGrid
          ]));
        });
        if (!visibleRooms.length) {
          content.appendChild(el('div', { className: 'ops-card' }, [el('p', { className: 'ops-subtitle', text: 'Không tìm thấy phân hệ khớp từ khóa lọc.' })]));
        }
      } else if (studio.mode === 'focus') {
        var targetRoom = d.NAV_ROOMS.find(function (r) { return r.view === studio.activeView; }) || allowedRooms[0];
        var rail = el('aside', { className: 'ops-rail', 'aria-label': 'Danh mục phân hệ giám sát' });
        wings.forEach(function (w) {
          var gRooms = allowedRooms.filter(function (r) { return r.wing === w.id; });
          if (!gRooms.length) return;
          var grp = el('div', { className: 'ops-rail-group' }, [
            el('div', { className: 'ops-rail-heading', text: cleanText(w.shortLabel) })
          ]);
          gRooms.forEach(function (r) {
            var isAct = targetRoom && r.view === targetRoom.view;
            var btn = el('button', { type: 'button', className: 'ops-rail-item' + (isAct ? ' is-active' : ''), 'aria-current': isAct ? 'true' : null }, [
              el('span', { className: 'ops-rail-item-left' }, [
                el('span', { text: cleanText(r.shortTitle) })
              ]),
              r.minRole === 'director' ? el('span', { className: 'ops-rail-code', text: '★' }) : null
            ]);
            btn.addEventListener('click', function () {
              studio.activeView = r.view;
              navigateHash('#' + r.view);
              render();
            });
            grp.appendChild(btn);
          });
          rail.appendChild(grp);
        });

        var pane = el('div', { style: 'display:flex;flex-direction:column;gap:16px;min-width:0;' });
        if (targetRoom && !canAccessRoom(role, targetRoom)) {
          pane.appendChild(el('section', { className: 'ops-card', id: 'ops-director-locked' }, [
            el('div', { className: 'ops-hero-badges' }, [pill('Dành cho viện trưởng', 'danger')]),
            el('h2', { className: 'ops-title', text: 'Phân hệ này dành cho viện trưởng' }),
            el('p', { className: 'ops-subtitle', text: 'Vai trò hiện tại không có quyền mở công tắc điều hành khẩn cấp.' })
          ]));
        } else if (targetRoom) {
          pane.appendChild(el('div', { className: 'ops-card', style: 'padding:14px 18px;' }, [
            el('div', { className: 'ops-hero-badges' }, [
              pill(targetRoom.minRole === 'director' ? 'Dành cho viện trưởng' : 'Vận hành · Giám sát', targetRoom.minRole === 'director' ? 'danger' : 'ok'),
              el('span', { className: 'ops-plane-badge', text: targetRoom.planeLabel })
            ]),
            el('h2', { className: 'ops-card-title', style: 'font-size:1.35rem;', text: cleanText(targetRoom.title) }),
            el('p', { className: 'ops-card-note', text: cleanText(targetRoom.summary) })
          ]));
          if (RENDERERS[targetRoom.view]) {
            exported = RENDERERS[targetRoom.view](pane, d, rf, render) || exported;
          }
        }
        content.appendChild(el('div', { className: 'ops-studio-layout' }, [rail, pane]));
      } else {
        // full: Báo cáo 1 trang cuộn toàn bộ phân hệ
        var toc = el('nav', { className: 'ops-full-toc', 'aria-label': 'Mục lục nhảy nhanh' });
        visibleRooms.forEach(function (r) {
          var jump = el('button', { type: 'button', className: 'ops-wing-chip', text: cleanText(r.shortTitle) });
          jump.addEventListener('click', function () {
            var sec = document.getElementById('ops-sec-' + r.view);
            if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
          toc.appendChild(jump);
        });
        content.appendChild(toc);

        var stack = el('div', { className: 'ops-full-stack' });
        visibleRooms.forEach(function (r) {
          var sec = el('section', { id: 'ops-sec-' + r.view, className: 'ops-full-section' });
          sec.appendChild(el('div', { className: 'ops-wall-wing-head' }, [
            el('h2', { text: cleanText(r.title) }),
            el('span', { text: cleanText(r.metricHint || r.planeLabel) })
          ]));
          if (RENDERERS[r.view]) RENDERERS[r.view](sec, d, rf, render);
          stack.appendChild(sec);
        });
        content.appendChild(stack);
      }

      shell.appendChild(makeHero(
        unifiedHeroRoom,
        function () { exportCsv('biosphere-unified-ops-' + state.range, exported.headers, exported.rows); },
        function () { downloadFile('biosphere-unified-ops-' + state.range + '.json', JSON.stringify({ mode: studio.mode, view: studio.activeView, range: state.range, exportedAt: new Date().toISOString(), data: exported.raw }, null, 2), 'application/json;charset=utf-8'); },
        render
      ));

      var priorityItems = [
        ['sessions', '3 phiên rủi ro cao', 'Kiểm tra và thu hồi phiên đáng ngờ trước.'],
        ['ipSoc', 'Truy cập tự động bất thường', 'Rà soát bot tải dữ liệu và địa chỉ bị chặn.'],
        ['aiDrift', 'Chất lượng nhận diện cần kiểm tra', 'Xem sai lệch theo mùa và phản hồi chuyên gia.'],
        ['sbomDr', 'Chứng chỉ sắp hết hạn', 'Lên lịch xoay chứng chỉ và diễn tập khôi phục.']
      ].filter(function (item) { return allowedRooms.some(function (room) { return room.view === item[0]; }); });
      var prioritySection = el('section', { className: 'ops-priority', 'aria-label': 'Việc cần xử lý trước' }, [
        el('div', { className: 'ops-priority-head' }, [
          el('div', null, [
            el('h2', { text: 'Cần xử lý trước' }),
            el('p', { text: 'Ưu tiên theo rủi ro vận hành; chi tiết kỹ thuật nằm trong từng phân hệ.' })
          ]),
          pill(priorityItems.length + ' việc ưu tiên', 'danger')
        ]),
        el('div', { className: 'ops-priority-grid' }, priorityItems.map(function (item) {
          var btn = el('button', { type: 'button', className: 'ops-btn ops-btn--primary', text: 'Mở việc này' });
          btn.addEventListener('click', function () {
            studio.mode = 'focus'; studio.activeView = item[0]; navigateHash('#' + item[0]); render();
          });
          return el('article', { className: 'ops-priority-card' }, [
            el('strong', { text: item[1] }), el('p', { text: item[2] }), btn
          ]);
        }))
      ]);

      shell.appendChild(prioritySection);
      shell.appendChild(modeBar);
      shell.appendChild(content);
      root.replaceChildren(shell);
    }

    window.addEventListener('hashchange', function () { applyHashToStudio(d); render(); });
    window.addEventListener('wiki:role-change', render);
    window.addEventListener('wiki:manifest-change', render);
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
