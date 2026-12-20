// P114–P119 · Bàn làm việc Dữ liệu cục bộ & Báo cáo (0 innerHTML, tích hợp WIKI_STORE + WIKI_DOM)
(() => {
  'use strict';
  const page = document.body.dataset.page;
  if (!document.querySelector('.rp-page')) return;
  const el = id => document.getElementById('rp-' + id);
  const results = el('results');

  function domEl(tag, props, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.el === 'function') {
      return window.WIKI_DOM.el(tag, props, children);
    }
    const n = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(k => {
        if (k.toLowerCase().includes('html')) return;
        const v = props[k];
        if (v === undefined || v === null) return;
        if (k === 'className') n.className = v;
        else if (k === 'textContent') n.textContent = v;
        else if (k === 'dataset' && typeof v === 'object') Object.keys(v).forEach(dk => { n.dataset[dk] = String(v[dk]); });
        else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k in n) n[k] = v;
        else n.setAttribute(k, String(v));
      });
    }
    if (children !== undefined && children !== null) {
      (Array.isArray(children) ? children : [children]).forEach(c => {
        if (c === undefined || c === null || c === false) return;
        if (typeof c === 'string' || typeof c === 'number') n.appendChild(document.createTextNode(String(c)));
        else if (c.nodeType) n.appendChild(c);
      });
    }
    return n;
  }

  function domClear(node) {
    if (!node) return;
    if (window.WIKI_DOM && typeof window.WIKI_DOM.clear === 'function') {
      window.WIKI_DOM.clear(node);
      return;
    }
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function isApproved(st) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(st);
    }
    return /^(daduyet|đãduyệt|đã duyệt|approved)$/i.test(String(st || '').trim());
  }

  function getObsPool() {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function') {
      return window.WIKI_STORE.getVisibleObservations();
    }
    return window.WIKI_OBSERVATIONS || [];
  }

  const status = message => { if (el('status')) el('status').textContent = message; };
  const emptyNode = message => domEl('p', { className: 'ds-empty', textContent: message });
  const historyKey = 'wiki_imports_v1';
  const scheduleKey = 'wiki_schedules_v1';

  function read(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(data)) return data;
    } catch { status('Không đọc được bản lưu trên thiết bị. Bạn vẫn có thể thử với dữ liệu mẫu.'); }
    return [];
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      status('Trình duyệt không thể lưu. Hãy kiểm tra dung lượng và quyền lưu trữ, hoặc tải bảng xuống.');
      return false;
    }
  }

  function download(name, data, type) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([data], { type }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }

  function csv(name, rows) {
    const content = rows.map(row => row.map(value => {
      let cell = String(value);
      if (/^\s*[=+@-]/.test(cell)) cell = "'" + cell;
      return '"' + cell.replaceAll('"', '""') + '"';
    }).join(',')).join('\r\n');
    download(name + '.csv', '\uFEFF' + content, 'text/csv;charset=utf-8');
  }

  function buildTableNode(headers, rows, title) {
    if (!rows.length) return emptyNode('Không có bản ghi phù hợp. Hãy thử thay đổi bộ lọc.');
    const headRow = domEl('tr', null, headers.map(h => domEl('th', { textContent: String(h ?? '') })));
    const bodyRows = rows.map(r => domEl('tr', null, r.map(c => domEl('td', { textContent: String(c ?? '') }))));
    return domEl('div', {
      className: 'rp-scroll overflow-x-auto',
      role: 'region',
      tabIndex: 0,
      ariaLabel: title
    }, [
      domEl('table', { className: 'ds-table' }, [
        domEl('caption', { className: 'sr-only', textContent: title }),
        domEl('thead', null, headRow),
        domEl('tbody', null, bodyRows)
      ])
    ]);
  }

  function buildMetricsNode(pairs) {
    return domEl('dl', { className: 'rp-metrics' }, Object.entries(pairs).map(([label, value]) =>
      domEl('div', null, [
        domEl('dt', { textContent: label }),
        domEl('dd', { textContent: String(value) })
      ])
    ));
  }

  // Chấp nhận CSV/TSV chuẩn UTF-8 (hỗ trợ ngoặc kép & dấu chấm phẩy Excel)
  function parseTable(text) {
    text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (text.includes('\0')) throw Error('Hãy lưu lại tệp bằng UTF-8.');
    const separator = text.split('\n')[0].match(/[\t;,]/)?.[0];
    if (!separator) throw Error('Không nhận ra hàng tiêu đề. Hãy kiểm tra dấu phẩy, chấm phẩy hoặc tab.');
    const rows = [];
    let row = [], value = '', quoted = false;
    for (let i = 0; i <= text.length; i++) {
      const ch = text[i] ?? '\n';
      if (ch === '"') {
        if (quoted && text[i + 1] === '"') { value += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && (ch === separator || ch === '\n')) {
        row.push(value.trim());
        value = '';
        if (row.length > 64) throw Error('Tối đa 64 cột.');
        if (ch === '\n') {
          if (row.some(Boolean)) rows.push(row);
          row = [];
          if (rows.length > 1001) throw Error('Tối đa 1.000 dòng dữ liệu.');
        }
      } else value += ch;
    }
    if (quoted || rows.length < 2 || rows[0].length < 3) throw Error('Cần ít nhất 3 cột, hàng tiêu đề và một dòng dữ liệu. Kiểm tra các dấu ngoặc kép.');
    return rows;
  }

  const fields = ['Tên khoa học', 'Tỉnh / thành', 'Ngày ghi nhận'];
  const sample = [
    ['scientificName', 'stateProvince', 'eventDate'],
    ['Nelumbo nucifera', 'Đồng Tháp', '2026-12-06'],
    ['Rhizophora apiculata', 'Cà Mau', '2026-12-03'],
    ['Melaleuca cajuputi', '', '2026-12-01']
  ];

  function resolveSpeciesIdByLatin(latinName) {
    const q = String(latinName || '').trim().toLowerCase();
    const pool = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleSpecies === 'function')
      ? window.WIKI_STORE.getVisibleSpecies('director')
      : (window.WIKI_SPECIES || []);
    const found = pool.find(s => String(s.latin || '').toLowerCase().includes(q) || String(s.name || '').toLowerCase().includes(q));
    return found ? found.id : 'sen-hong';
  }

  function renderHistoryBatchesInto(targetHost, searchInput, qualitySelect) {
    if (!targetHost) return;
    const raw = read(historyKey).filter(b => b && Array.isArray(b.good) && Array.isArray(b.errors));
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const qual = qualitySelect ? qualitySelect.value : '';
    const shown = raw.filter(b => String(b.name).toLowerCase().includes(q) &&
      (!qual || (b.errors.length ? 'errors' : 'ok') === qual));

    domClear(targetHost);
    if (!shown.length) {
      targetHost.appendChild(emptyNode(raw.length ? 'Không tìm thấy lô phù hợp.' : 'Chưa lưu lô nào. Chọn “Nhập bảng mới” để thử bảng mẫu.'));
      return;
    }

    targetHost.appendChild(buildMetricsNode({
      'Số lô': shown.length,
      'Dòng hợp lệ': shown.reduce((s, b) => s + b.good.length, 0),
      'Dòng lỗi': shown.reduce((s, b) => s + b.errors.length, 0)
    }));

    shown.forEach((batch, i) => {
      const obsIds = Array.isArray(batch.obsIds) ? batch.obsIds : [];
      const detail = domEl('details', { open: i === 0 }, [
        domEl('summary', { textContent: batch.name + ' · ' + new Date(batch.time).toLocaleString('vi-VN') }),
        domEl('p', { textContent: batch.good.length + ' dòng hợp lệ · ' + batch.errors.length + ' dòng bị loại' + (obsIds.length ? (' · ' + obsIds.length + ' nháp WIKI_STORE') : '') }),
        batch.errors.length ? buildTableNode(['Dòng', 'Nguyên nhân'], batch.errors, 'Lỗi nhập') : null,
        buildTableNode(fields, batch.good, 'Bản nháp'),
        domEl('div', { className: 'next-row mt-sm' }, [
          domEl('button', {
            type: 'button',
            className: 'ds-btn ds-btn-secondary',
            textContent: 'Tải bản nháp CSV',
            onclick: () => csv('ban-nhap', [fields, ...batch.good])
          }),
          obsIds.length && window.WIKI_STORE ? domEl('button', {
            type: 'button',
            className: 'ds-btn',
            textContent: 'Gửi duyệt hàng loạt (' + obsIds.length + ')',
            onclick: () => {
              let sent = 0;
              obsIds.forEach(oid => {
                const res = window.WIKI_STORE.updateObservation(oid, { status: 'ChoDuyet1' });
                if (res && res.ok) sent++;
              });
              status('Đã chuyển ' + sent + ' bản ghi từ lô ' + batch.name + ' sang Chờ duyệt 4 mắt.');
            }
          }) : null,
          domEl('button', {
            type: 'button',
            className: 'ds-btn ds-btn-ghost text-error',
            textContent: 'Xóa lô',
            onclick: () => {
              if (obsIds.length && window.WIKI_STORE && typeof window.WIKI_STORE.deleteObservation === 'function') {
                obsIds.forEach(oid => { window.WIKI_STORE.deleteObservation(oid); });
              }
              const remaining = read(historyKey).filter(x => x.time !== batch.time || x.name !== batch.name);
              save(historyKey, remaining);
              renderHistoryBatchesInto(targetHost, searchInput, qualitySelect);
              status('Đã xóa lô nhập ' + batch.name + '.');
            }
          })
        ])
      ]);
      targetHost.appendChild(detail);
    });
  }

  function importPage() {
    let batch, revision = 0;
    const dropWrap = document.querySelector('.rp-split');
    const reviewSec = el('review');
    const historySec = document.getElementById('tab-history');
    const histResults = el('history-results');
    const histSearch = el('history-search');
    const histQual = el('history-quality');

    function syncImportViewFromHash() {
      const showHist = (location.hash || '').toLowerCase() === '#tab-history';
      if (historySec) {
        historySec.hidden = !showHist;
        if (dropWrap) dropWrap.hidden = showHist;
        if (showHist && histResults) {
          if (reviewSec) reviewSec.hidden = true;
          renderHistoryBatchesInto(histResults, histSearch, histQual);
        }
      }
    }
    if (histSearch) histSearch.addEventListener('input', () => renderHistoryBatchesInto(histResults, histSearch, histQual));
    if (histQual) histQual.addEventListener('change', () => renderHistoryBatchesInto(histResults, histSearch, histQual));
    window.addEventListener('hashchange', syncImportViewFromHash);

    function reset() {
      revision++;
      if (reviewSec) reviewSec.hidden = true;
      if (el('file-error')) el('file-error').textContent = '';
      if (el('file')) el('file').value = '';
      batch = null;
      status('');
    }

    function preview(name, [columns, ...rows]) {
      const auto = [/scientificname|latin|tên khoa học/i, /stateprovince|province|tỉnh/i, /eventdate|date|ngày/i];
      const selects = fields.map((title, i) => {
        const label = document.createElement('label');
        label.textContent = title;
        const select = document.createElement('select');
        select.className = 'ds-select';
        columns.forEach((column, j) => select.add(new Option((j + 1) + ' · ' + column.slice(0, 64), j)));
        const index = columns.findIndex(c => auto[i].test(c));
        select.selectedIndex = index < 0 ? i : index;
        select.onchange = validate;
        label.append(select);
        return label;
      });
      el('map').replaceChildren(...selects);
      el('filename').textContent = name;
      if (reviewSec) reviewSec.hidden = false;

      function validate() {
        const selected = selects.map(label => label.querySelector('select').selectedIndex);
        const commit = el('commit');
        commit.disabled = true;
        domClear(results);
        if (new Set(selected).size < 3) {
          results.appendChild(emptyNode('Mỗi trường phải ghép với một cột khác nhau.'));
          return;
        }
        const good = [], errors = [], seen = new Set();
        const checks = rows.map((row, i) => {
          const record = selected.map(j => row[j] || '');
          const date = record[2], key = JSON.stringify(record);
          let issue = '';
          if (row.length !== columns.length) issue = 'Sai số cột';
          else if (record.includes('')) issue = 'Thiếu ' + fields[record.indexOf('')].toLowerCase();
          else if (record.some(v => v.length > 160)) issue = 'Ô vượt 160 ký tự';
          else if (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(Date.parse(date)) ||
            new Date(date).toISOString().slice(0, 10) !== date) issue = 'Ngày không hợp lệ';
          else if (seen.has(key)) issue = 'Trùng bản ghi';
          if (issue) errors.push([i + 2, issue]);
          else { good.push(record); seen.add(key); }
          return [i + 2, ...record.map(v => v.slice(0, 160)), issue || 'Hợp lệ'];
        });
        batch = { name, good, errors, time: Date.now(), obsIds: [] };
        results.appendChild(buildMetricsNode({ 'Tổng số dòng': rows.length, 'Hợp lệ': good.length, 'Bỏ qua': errors.length }));
        results.appendChild(buildTableNode(['Dòng', ...fields, 'Kiểm tra'], checks, 'Xem trước các dòng nhập'));
        commit.disabled = !good.length;
      }
      validate();
    }

    async function load(file) {
      if (!file) return;
      reset();
      const current = revision;
      try {
        if (file.size > 1048576 || !/\.(csv|tsv)$/i.test(file.name)) throw Error('Chỉ nhận CSV hoặc TSV tối đa 1 MB.');
        const text = await file.text();
        if (text.includes('\uFFFD')) throw Error('Hãy lưu lại tệp bằng UTF-8.');
        if (revision === current) preview(file.name, parseTable(text));
      } catch (error) {
        if (revision === current && el('file-error')) el('file-error').textContent = error.message;
      }
    }

    const drop = el('drop');
    if (drop) {
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('is-over'); };
      drop.ondragleave = () => drop.classList.remove('is-over');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('is-over'); load(e.dataTransfer.files[0]); };
    }
    if (el('file')) el('file').onchange = e => load(e.target.files[0]);
    if (el('sample')) el('sample').onclick = () => { reset(); preview('quan-sat-mau.csv', sample); };
    if (el('template')) el('template').onclick = () => csv('quan-sat-mau', sample);
    if (el('clear')) el('clear').onclick = reset;
    if (el('commit')) {
      el('commit').onclick = () => {
        if (!batch?.good.length) return;
        const createdObsIds = [];
        if (window.WIKI_STORE && typeof window.WIKI_STORE.submitObservation === 'function') {
          batch.good.forEach(record => {
            const res = window.WIKI_STORE.submitObservation({
              speciesId: resolveSpeciesIdByLatin(record[0]),
              province: record[1],
              observedAt: record[2],
              notes: 'Nhập từ bảng ' + batch.name + ' (' + record[0] + ')',
              asDraft: true
            });
            if (res && res.ok && res.observation) createdObsIds.push(res.observation.id);
          });
          batch.obsIds = createdObsIds;
        }
        if (save(historyKey, [batch, ...read(historyKey)].slice(0, 10))) {
          location.hash = '#tab-history';
          syncImportViewFromHash();
        } else {
          csv('ban-nhap', [fields, ...batch.good]);
        }
      };
    }

    syncImportViewFromHash();
  }

  function historyPage() {
    renderHistoryBatchesInto(results, el('search'), el('quality'));
    if (el('search')) el('search').oninput = () => renderHistoryBatchesInto(results, el('search'), el('quality'));
    if (el('quality')) el('quality').onchange = () => renderHistoryBatchesInto(results, el('search'), el('quality'));
  }

  function datasetPage() {
    const approved = getObsPool().filter(row => isApproved(row.status));
    const releases = {
      'v2.4.1': [28450, 'Cập nhật hồ sơ Rầy nâu và Nhện sói ở Tứ giác Long Xuyên.'],
      'v2.4.0': [27980, 'Bổ sung 118 đơn vị phân loại nấm và bệnh lý lúa.'],
      'v2.3.8': [26410, 'Áp dụng lưới bảo vệ 5 km cho 5 loài cực kỳ nguy cấp.']
    };
    const requested = new URLSearchParams(location.search).get('version');
    if (Object.hasOwn(releases, requested)) el('version').value = requested;
    for (const license of new Set(approved.map(r => r.license))) el('license').add(new Option(license, license));

    function render() {
      const version = el('version').value, license = el('license').value;
      const [total, note] = releases[version];
      const doi = '10.5281/dbscl.2026.' + version.replace(/[v.]/g, '');
      const filtered = approved.filter(r => !license || license === r.license);
      const rows = filtered.map(r => [r.id, r.latin, r.province, r.observedAt, r.license]);
      const sensitive = filtered.filter(r => r.sensitiveBlurred || ['CR', 'EN', 'VU'].includes(r.iucn)).length;

      domClear(results);
      results.appendChild(buildMetricsNode({ 'Toàn ấn bản': total.toLocaleString('vi-VN'), 'Dòng mẫu': rows.length, 'Mẫu nhạy cảm': sensitive }));
      results.appendChild(domEl('h2', { textContent: 'Ghi chú ' + version }));
      results.appendChild(domEl('p', { textContent: note + ' DOI minh họa · ' + doi }));
      results.appendChild(domEl('p', { textContent: 'Nguồn mẫu chung cho mọi phiên bản · Nhật ký quan sát SD-2. Tệp mẫu không kèm tọa độ.' }));
      results.appendChild(buildTableNode(['Mã quan sát', ...fields, 'Giấy phép'], rows, 'Quan sát đã duyệt'));

      el('download').onclick = () => {
        if (window.WIKI_MANIFEST.hasFunctionPermission(window.WIKI_SHELL.getCurrentRole(), 'F_EXPORT_DWC')) {
          csv('dbscl-' + version, [['occurrenceID', 'scientificName', 'stateProvince', 'eventDate', 'license'], ...rows]);
        }
      };
      el('manifest').onclick = () => download('manifest-' + version + '.json', JSON.stringify({
        version, demo: true, doi, total, sampleSource: 'SD-2', licenseFilter: license || null,
        approvedSampleCount: rows.length, sensitiveCount: sensitive, coordinates: false
      }, null, 2), 'application/json');
    }
    el('version').onchange = el('license').onchange = render;
    render();
  }

  function logsPage() {
    const now = Date.now();
    const items = Array.from({ length: 24 }, (_, i) => ({
      age: i * 55,
      app: ['Atlas', 'Jetson', 'Sổ tay'][i % 3],
      resource: ['Danh mục loài', 'Nhận diện', 'Quan sát'][i % 3],
      code: [1, 12, 20].includes(i) ? 429 : (i === 5 ? 503 : 200),
      latency: 54 + (i * 71) % 285
    }));
    const headers = ['Thời gian', 'Ứng dụng', 'Tác vụ', 'Phản hồi', 'Độ trễ (ms)'];
    function render() {
      const itemsShown = items.filter(r => r.age < el('range').value * 60 &&
        (!el('app').value || el('app').value === r.app) &&
        (!el('response').value || (r.code === 200 ? 'ok' : 'error') === el('response').value));
      const errors = itemsShown.filter(r => r.code !== 200).length;
      const latencies = itemsShown.map(r => r.latency).sort((a, b) => a - b);
      const rows = itemsShown.map(r => [
        new Date(now - r.age * 60000).toLocaleString('vi-VN'),
        r.app,
        r.resource,
        { 200: '200 · Thành công', 429: '429 · Quá hạn mức', 503: '503 · Tạm gián đoạn' }[r.code],
        r.latency
      ]);
      domClear(results);
      results.appendChild(buildMetricsNode({
        'Tổng lượt gọi': rows.length,
        'Gặp lỗi': errors,
        'Độ trễ p95': rows.length ? latencies[Math.ceil(rows.length * 0.95) - 1] + ' ms' : '—'
      }));
      results.appendChild(buildTableNode(headers, rows, 'Lượt gọi API'));
      el('download').disabled = !rows.length;
      el('download').onclick = () => csv('nhat-ky-api', [headers, ...rows]);
    }
    for (const key of ['app', 'range', 'response']) el(key).onchange = render;
    render();
  }

  const periods = { month: 'Ngày đầu tháng', week: 'Mỗi thứ Hai', quarter: 'Ngày đầu quý' };

  function renderDetailReportInto(host, titleEl, periodVal, customName) {
    if (!host) return;
    const approved = getObsPool().filter(row => isApproved(row.status));
    if (titleEl && customName) titleEl.textContent = customName;
    domClear(host);
    if (!approved.length) {
      host.appendChild(emptyNode('Chưa có quan sát đã duyệt.'));
      return;
    }
    const days = { week: 7, month: 30, quarter: 90 }[periodVal] || 30;
    const end = Math.max(...approved.map(r => Date.parse(r.observedAt) || Date.now()));
    const start = end - (days - 1) * 86400000;
    const shown = approved.filter(r => (Date.parse(r.observedAt) || end) >= start);
    const counts = new Map();
    for (const row of shown) counts.set(row.province, (counts.get(row.province) || 0) + 1);
    const max = Math.max(1, ...counts.values());
    const format = time => new Date(time).toLocaleDateString('vi-VN', { timeZone: 'UTC' });

    const plotSec = domEl('section', { className: 'rp-plot' }, [
      domEl('h2', { textContent: 'Quan sát theo tỉnh' })
    ]);
    [...counts.entries()].sort((a, b) => b[1] - a[1]).forEach(([province, n]) => {
      const bar = domEl('span');
      bar.style.width = (n / max * 100) + '%';
      plotSec.appendChild(domEl('div', null, [
        province,
        bar,
        domEl('strong', { textContent: String(n) })
      ]));
    });

    const rows = shown.map(r => [r.speciesName, r.latin, r.province, r.observedAt]);
    const headers = ['Tên thường gọi', ...fields];
    host.appendChild(domEl('p', { textContent: 'Kỳ ' + format(start) + ' – ' + format(end) + ' · Nguồn mẫu SD-2' }));
    host.appendChild(buildMetricsNode({
      'Quan sát': shown.length,
      'Loài': new Set(shown.map(r => r.speciesId)).size,
      'Tỉnh / thành': counts.size
    }));
    host.appendChild(plotSec);
    host.appendChild(buildTableNode(headers, rows, 'Mẫu quan sát'));
  }

  function schedulePage() {
    let plans = read(scheduleKey).filter(p => p && Object.hasOwn(periods, p.period));
    let editingIndex = -1;
    const splitBox = document.querySelector('.rp-split');
    const detailSec = document.getElementById('tab-report-detail');
    const detailHost = document.getElementById('rp-detail-results');
    const detailTitle = document.getElementById('rp-detail-title');

    function syncScheduleHash() {
      const h = (location.hash || '').toLowerCase();
      const showDetail = h.startsWith('#tab-report-detail');
      if (detailSec) detailSec.hidden = !showDetail;
      if (splitBox) splitBox.hidden = showDetail;
      if (showDetail && detailHost) {
        const pId = new URLSearchParams(h.split('?')[1] || '').get('id');
        const found = plans.find(p => p.id === pId);
        renderDetailReportInto(detailHost, detailTitle, (found && found.period) || el('period').value, found && found.name);
      }
    }
    window.addEventListener('hashchange', syncScheduleHash);

    function render() {
      domClear(results);
      if (!plans.length) {
        results.appendChild(emptyNode('Chưa có lịch. Hãy chọn chu kỳ rồi xem trước báo cáo đầu tiên.'));
        return;
      }
      plans.forEach((plan, index) => {
        const job = domEl('div', { className: 'rp-job' }, [
          domEl('h3', { textContent: plan.name }),
          domEl('p', { textContent: periods[plan.period] + ' · ' + plan.time + ' · ' + (plan.active ? 'Đang bật' : 'Đã tạm dừng') }),
          domEl('div', { className: 'next-row' }, [
            domEl('a', {
              className: 'ds-btn ds-btn-secondary',
              href: '#tab-report-detail?id=' + encodeURIComponent(plan.id),
              textContent: 'Xem báo cáo'
            }),
            domEl('button', {
              type: 'button',
              className: 'ds-btn ds-btn-secondary',
              textContent: 'Sửa',
              onclick: () => {
                editingIndex = index;
                el('name').value = plan.name;
                el('period').value = plan.period;
                el('time').value = plan.time;
                refresh();
                el('name').focus();
                status('Đang sửa lịch "' + plan.name + '" — chỉnh thông tin rồi bấm Lưu lịch.');
              }
            }),
            domEl('button', {
              type: 'button',
              className: 'ds-btn ds-btn-secondary',
              textContent: plan.active ? 'Tạm dừng' : 'Bật lại',
              onclick: () => {
                const next = plans.map((p, i) => index === i ? { ...p, active: !p.active } : p);
                update(next, 'Đã đổi trạng thái lịch.');
                if (window.WIKI_STORE) window.WIKI_STORE.addAudit({ action: 'SCHEDULE_TOGGLE', target: plan.name });
              }
            }),
            domEl('button', {
              type: 'button',
              className: 'ds-btn ds-btn-ghost',
              textContent: 'Xóa lịch',
              onclick: () => {
                editingIndex = -1;
                update(plans.filter((_, i) => index !== i), 'Đã xóa lịch.');
                if (window.WIKI_STORE) window.WIKI_STORE.addAudit({ action: 'SCHEDULE_DELETE', target: plan.name });
              }
            })
          ])
        ]);
        results.append(job);
      });
    }

    function update(next, message) {
      if (save(scheduleKey, next)) {
        plans = next;
        render();
        status(message);
      }
    }

    function refresh() {
      el('when').textContent = periods[el('period').value] + ' vào ' + (el('time').value || 'giờ đã chọn') + '.';
      el('preview').href = 'scheduled-reports.html#tab-report-detail';
    }

    el('schedule').oninput = refresh;
    el('schedule').onsubmit = event => {
      event.preventDefault();
      const name = el('name').value.trim();
      if (!name) { status('Vui lòng nhập tên báo cáo.'); el('name').focus(); return; }
      const period = el('period').value, time = el('time').value;

      if (editingIndex >= 0 && plans[editingIndex]) {
        const next = plans.map((p, i) => i === editingIndex ? { ...p, name, period, time } : p);
        editingIndex = -1;
        update(next, 'Đã cập nhật lịch báo cáo.');
        if (window.WIKI_STORE) window.WIKI_STORE.addAudit({ action: 'SCHEDULE_UPDATE', target: name + ' (' + period + ' ' + time + ')' });
        return;
      }

      if (plans.some(p => p.name === name && p.period === period && p.time === time)) {
        status('Lịch này đã có trên thiết bị.');
        return;
      }
      update([{ name, period, time, active: true, id: String(Date.now()) }, ...plans], 'Đã lưu lịch trên thiết bị.');
      if (window.WIKI_STORE) window.WIKI_STORE.addAudit({ action: 'SCHEDULE_CREATE', target: name + ' (' + period + ' ' + time + ')' });
    };

    render();
    refresh();
    syncScheduleHash();
  }

  function reportPage() {
    const approved = getObsPool().filter(row => isApproved(row.status));
    const query = new URLSearchParams(location.search);
    const plan = read(scheduleKey).find(p => p && p.id === query.get('id'));
    if (plan) document.querySelector('.rp-page h1').textContent = plan.name;
    const period = plan?.period || query.get('period');
    if (Object.hasOwn(periods, period)) el('period').value = period;
    if (!approved.length) {
      domClear(results);
      results.appendChild(emptyNode('Chưa có quan sát đã duyệt.'));
      if (el('download')) el('download').disabled = true;
      return;
    }
    function render() {
      const pVal = el('period').value;
      renderDetailReportInto(results, null, pVal, null);
      const days = { week: 7, month: 30, quarter: 90 }[pVal];
      const end = Math.max(...approved.map(r => Date.parse(r.observedAt)));
      const start = end - (days - 1) * 86400000;
      const shown = approved.filter(r => Date.parse(r.observedAt) >= start);
      const rows = shown.map(r => [r.speciesName, r.latin, r.province, r.observedAt]);
      const headers = ['Tên thường gọi', ...fields];
      if (el('download')) el('download').onclick = () => csv('bao-cao-' + days + '-ngay', [headers, ...rows]);
    }
    if (el('period')) el('period').onchange = render;
    if (el('print')) el('print').onclick = () => window.print();
    render();
  }

  const init = {
    'import-data': importPage,
    'import-history': historyPage,
    'dataset-detail': datasetPage,
    'api-logs': logsPage,
    'scheduled-reports': schedulePage,
    'report-detail': reportPage
  };
  init[page]?.();
})();
