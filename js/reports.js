// P114–P119 · Local data workbench. Only published demo observations enter exports.
(() => {
  'use strict';
  const page = document.body.dataset.page;
  if (!document.querySelector('.rp-page')) return;
  const el = id => document.getElementById('rp-' + id);
  const results = el('results');
  function isApproved(st) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(st);
    }
    return /^(daduyet|đãduyệt|đã duyệt|approved)$/i.test(String(st || '').trim());
  }
  const obsPool = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
    ? window.WIKI_STORE.getVisibleObservations()
    : (window.WIKI_OBSERVATIONS || []);
  const approved = obsPool.filter(row => isApproved(row.status));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const status = message => { el('status').textContent = message; };
  const empty = message => '<p class="ds-empty">' + esc(message) + '</p>';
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
    link.href = URL.createObjectURL(new Blob([data], {type}));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }

  function csv(name, rows) {
    const content = rows.map(row => row.map(value => {
      let cell = String(value);
      if (/^\s*[=+@-]/.test(cell)) cell = "'" + cell;
      return '"' + cell.replaceAll('"','""') + '"';
    }).join(',')).join('\r\n');
    download(name + '.csv', '\uFEFF' + content, 'text/csv;charset=utf-8');
  }

  function table(headers, rows, title) {
    if (!rows.length) return empty('Không có bản ghi phù hợp. Hãy thử thay đổi bộ lọc.');
    const cells = (row, tag) => '<tr>' + row.map(item =>
      '<' + tag + '>' + esc(item) + '</' + tag + '>').join('') + '</tr>';
    return '<div class="rp-scroll" role="region" tabindex="0" aria-label="' + esc(title) +
      '"><table class="ds-table"><caption class="sr-only">' + esc(title) + '</caption><thead>' +
      cells(headers, 'th') + '</thead><tbody>' + rows.map(r => cells(r, 'td')).join('') + '</tbody></table></div>';
  }

  function metrics(pairs) {
    return '<dl class="rp-metrics">' + Object.entries(pairs).map(([label, value]) =>
      '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>').join('') + '</dl>';
  }

  // Accept Excel's CSV (including quoted newlines, escaped quotes and semicolons) or TSV.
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
        if (quoted && text[i+1] === '"') { value += '"'; i++; }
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
  const sample = [['scientificName','stateProvince','eventDate'],['Nelumbo nucifera','Đồng Tháp','2026-12-06'],
    ['Rhizophora apiculata','Cà Mau','2026-12-03'], ['Melaleuca cajuputi','','2026-12-01']];

  function importPage() {
    let batch, revision = 0;
    function reset() {
      revision++;
      el('review').hidden = true;
      el('file-error').textContent = '';
      el('file').value = '';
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
        columns.forEach((column, j) => select.add(new Option((j+1) + ' · ' + column.slice(0, 64), j)));
        const index = columns.findIndex(c => auto[i].test(c));
        select.selectedIndex = index < 0 ? i : index;
        select.onchange = validate;
        label.append(select);
        return label;
      });
      el('map').replaceChildren(...selects);
      el('filename').textContent = name;
      el('review').hidden = false;

      function validate() {
        const selected = selects.map(label => label.querySelector('select').selectedIndex);
        const commit = el('commit');
        commit.disabled = true;
        if (new Set(selected).size < 3) {
          results.innerHTML = empty('Mỗi trường phải ghép với một cột khác nhau.');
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
            new Date(date).toISOString().slice(0,10) !== date) issue = 'Ngày không hợp lệ';
          else if (seen.has(key)) issue = 'Trùng bản ghi';
          if (issue) errors.push([i + 2, issue]);
          else { good.push(record); seen.add(key); }
          return [i + 2, ...record.map(v => v.slice(0,160)), issue || 'Hợp lệ'];
        });
        batch = {name, good, errors, time: Date.now()};
        results.innerHTML = metrics({'Tổng số dòng':rows.length,'Hợp lệ':good.length,'Bỏ qua':errors.length}) +
          table(['Dòng', ...fields, 'Kiểm tra'], checks, 'Xem trước các dòng nhập');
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
        if (revision === current) el('file-error').textContent = error.message;
      }
    }
    const drop = el('drop');
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('is-over'); };
    drop.ondragleave = () => drop.classList.remove('is-over');
    drop.ondrop = e => { e.preventDefault(); drop.ondragleave(); load(e.dataTransfer.files[0]); };
    el('file').onchange = e => load(e.target.files[0]);
    el('sample').onclick = () => { reset(); preview('quan-sat-mau.csv', sample); };
    el('template').onclick = () => csv('quan-sat-mau', sample);
    el('clear').onclick = reset;
    el('commit').onclick = () => {
      if (!batch?.good.length) return;
      if (save(historyKey, [batch, ...read(historyKey)].slice(0,10))) {
        location.hash = '#tab-history';
      } else csv('ban-nhap', [fields, ...batch.good]);
    };
  }

  function historyPage() {
    const entries = read(historyKey).filter(b => b && Array.isArray(b.good) && Array.isArray(b.errors));
    function render() {
      const shown = entries.filter(b => String(b.name).toLowerCase().includes(el('search').value.trim().toLowerCase()) &&
        (!el('quality').value || (b.errors.length ? 'errors' : 'ok') === el('quality').value));
      if (!shown.length) {
        results.innerHTML = empty(entries.length ? 'Không tìm thấy lô phù hợp.' : 'Chưa lưu lô nào. Chọn “Nhập bảng mới” để thử bảng mẫu.');
        return;
      }
      results.innerHTML = metrics({'Số lô':shown.length,'Dòng hợp lệ':shown.reduce((s,b) => s+b.good.length,0),
        'Dòng lỗi':shown.reduce((s,b) => s+b.errors.length,0)});
      shown.forEach((batch, i) => {
        const detail = document.createElement('details');
        detail.innerHTML = '<summary>' + esc(batch.name) + ' · ' + new Date(batch.time).toLocaleString('vi-VN') +
          '</summary><p>' + batch.good.length + ' dòng hợp lệ · ' + batch.errors.length + ' dòng bị loại</p>' +
          (batch.errors.length ? table(['Dòng','Nguyên nhân'],batch.errors,'Lỗi nhập') : '') +
          table(fields, batch.good, 'Bản nháp') + '<button class="ds-btn ds-btn-secondary">Tải bản nháp CSV</button>';
        detail.open = i === 0;
        detail.querySelector('button').onclick = () => csv('ban-nhap', [fields,...batch.good]);
        results.append(detail);
      });
    }
    el('search').oninput = el('quality').onchange = render;
    render();
  }

  function datasetPage() {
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
      const doi = '10.5281/dbscl.2026.' + version.replace(/[v.]/g,'');
      const filtered = approved.filter(r => !license || license === r.license);
      const rows = filtered.map(r => [r.id,r.latin,r.province,r.observedAt,r.license]);
      const sensitive = filtered.filter(r => r.sensitiveBlurred || ['CR','EN','VU'].includes(r.iucn)).length;
      results.innerHTML = metrics({'Toàn ấn bản':total.toLocaleString('vi-VN'),'Dòng mẫu':rows.length,
        'Mẫu nhạy cảm':sensitive}) + '<h2>Ghi chú ' + esc(version) + '</h2><p>' + esc(note) + ' DOI minh họa · ' + esc(doi) +
        '</p><p>Nguồn mẫu chung cho mọi phiên bản · Nhật ký quan sát SD-2. Tệp mẫu không kèm tọa độ.</p>' +
        table(['Mã quan sát',...fields,'Giấy phép'], rows, 'Quan sát đã duyệt');
      el('download').onclick = () => {
        if (window.WIKI_MANIFEST.hasFunctionPermission(window.WIKI_SHELL.getCurrentRole(), 'F_EXPORT_DWC'))
          csv('dbscl-' + version, [['occurrenceID','scientificName','stateProvince','eventDate','license'],...rows]);
      };
      el('manifest').onclick = () => download('manifest-' + version + '.json', JSON.stringify({
        version, demo: true, doi, total, sampleSource:'SD-2', licenseFilter: license || null,
        approvedSampleCount: rows.length, sensitiveCount:sensitive, coordinates:false
      }, null, 2), 'application/json');
    }
    el('version').onchange = el('license').onchange = render;
    render();
  }

  function logsPage() {
    const now = Date.now();
    const items = Array.from({length:24}, (_, i) => ({
      age:i * 55, app:['Atlas','Jetson','Sổ tay'][i%3],
      resource:['Danh mục loài','Nhận diện','Quan sát'][i%3],
      code:[1,12,20].includes(i) ? 429 : (i === 5 ? 503 : 200), latency: 54 + (i*71)%285
    }));
    const headers = ['Thời gian','Ứng dụng','Tác vụ','Phản hồi','Độ trễ (ms)'];
    function render() {
      const itemsShown = items.filter(r => r.age < el('range').value * 60 &&
        (!el('app').value || el('app').value === r.app) &&
        (!el('response').value || (r.code === 200 ? 'ok' : 'error') === el('response').value));
      const errors = itemsShown.filter(r => r.code !== 200).length;
      const latencies = itemsShown.map(r => r.latency).sort((a,b) => a-b);
      const rows = itemsShown.map(r => [new Date(now - r.age*60000).toLocaleString('vi-VN'),
        r.app,r.resource,{200:'200 · Thành công',429:'429 · Quá hạn mức',503:'503 · Tạm gián đoạn'}[r.code],r.latency]);
      results.innerHTML = metrics({'Tổng lượt gọi':rows.length,'Gặp lỗi':errors,
        'Độ trễ p95': rows.length ? latencies[Math.ceil(rows.length*.95)-1] + ' ms' : '—'}) +
        table(headers,rows,'Lượt gọi API');
      el('download').disabled = !rows.length;
      el('download').onclick = () => csv('nhat-ky-api',[headers,...rows]);
    }
    for (const key of ['app','range','response']) el(key).onchange = render;
    render();
  }

  const periods = {month:'Ngày đầu tháng', week:'Mỗi thứ Hai', quarter:'Ngày đầu quý'};
  function schedulePage() {
    let plans = read(scheduleKey).filter(p => p && Object.hasOwn(periods,p.period));
    function render() {
      results.replaceChildren();
      if (!plans.length) results.innerHTML = empty('Chưa có lịch. Hãy chọn chu kỳ rồi xem trước báo cáo đầu tiên.');
      plans.forEach((plan, index) => {
        const job = document.createElement('div');
        job.className = 'rp-job';
        job.innerHTML = '<h3>' + esc(plan.name) + '</h3><p>' + esc(periods[plan.period]) + ' · ' + esc(plan.time) +
          ' · ' + (plan.active ? 'Đang bật' : 'Đã tạm dừng') +
          '</p><div class="next-row"><a class="ds-btn ds-btn-secondary" href="report-detail.html?period=' +
          encodeURIComponent(plan.period) + '&amp;id=' + encodeURIComponent(plan.id) + '">Xem báo cáo</a><button class="ds-btn ds-btn-secondary">' +
          (plan.active ? 'Tạm dừng' : 'Bật lại') + '</button><button class="ds-btn ds-btn-ghost">Xóa lịch</button></div>';
        const [toggle, remove] = job.querySelectorAll('button');
        toggle.onclick = () => update(plans.map((p,i) => index === i ? {...p,active:!p.active} : p), 'Đã đổi trạng thái lịch.');
        remove.onclick = () => {
          if (confirm('Xóa lịch này trên thiết bị?')) update(plans.filter((_,i) => index !== i), 'Đã xóa lịch.');
        };
        results.append(job);
      });
    }
    function update(next, message) {
      if (save(scheduleKey,next)) {
        plans = next;
        render();
        status(message);
      }
    }
    function refresh() {
      el('when').textContent = periods[el('period').value] + ' vào ' + (el('time').value || 'giờ đã chọn') + '.';
      el('preview').href = 'report-detail.html?period=' + el('period').value;
    }
    el('schedule').oninput = refresh;
    el('schedule').onsubmit = event => {
      event.preventDefault();
      const name = el('name').value.trim();
      if (!name) { status('Vui lòng nhập tên báo cáo.'); el('name').focus(); return; }
      const period = el('period').value, time = el('time').value;
      if (plans.some(p => p.name === name && p.period === period && p.time === time)) {
        status('Lịch này đã có trên thiết bị.'); return;
      }
      update([{name, period, time, active:true, id:String(Date.now())}, ...plans], 'Đã lưu lịch trên thiết bị.');
    };
    render();
    refresh();
  }

  function reportPage() {
    const query = new URLSearchParams(location.search);
    const plan = read(scheduleKey).find(p => p && p.id === query.get('id'));
    if (plan) document.querySelector('.rp-page h1').textContent = plan.name;
    const period = plan?.period || query.get('period');
    if (Object.hasOwn(periods, period)) el('period').value = period;
    if (!approved.length) {
      results.innerHTML = empty('Chưa có quan sát đã duyệt.');
      el('download').disabled = true;
      return;
    }
    const end = Math.max(...approved.map(r => Date.parse(r.observedAt)));
    const format = time => new Date(time).toLocaleDateString('vi-VN',{timeZone:'UTC'});
    function render() {
      const days = {week:7,month:30,quarter:90}[el('period').value];
      const start = end - (days-1)*86400000;
      const shown = approved.filter(r => Date.parse(r.observedAt) >= start);
      const counts = new Map();
      for (const row of shown) counts.set(row.province, (counts.get(row.province) || 0) + 1);
      const max = Math.max(...counts.values());
      const bars = [...counts.entries()].sort((a,b) => b[1]-a[1]).map(([province, n]) =>
        '<div>' + esc(province) + '<span style="width:' + (n/max*100) + '%"></span><strong>' + n + '</strong></div>').join('');
      const rows = shown.map(r => [r.speciesName, r.latin,r.province,r.observedAt]);
      const headers = ['Tên thường gọi', ...fields];
      results.innerHTML = '<p>Kỳ ' + format(start) + ' – ' + format(end) + ' · Nguồn mẫu SD-2</p>' +
        metrics({'Quan sát':shown.length,'Loài':new Set(shown.map(r => r.speciesId)).size,'Tỉnh / thành':counts.size}) +
        '<section class="rp-plot"><h2>Quan sát theo tỉnh</h2>' + bars + '</section>' + table(headers,rows,'Mẫu quan sát');
      el('download').onclick = () => csv('bao-cao-' + days + '-ngay',[headers,...rows]);
    }
    el('period').onchange = render;
    el('print').onclick = () => window.print();
    render();
  }

  const init = {'import-data':importPage,'import-history':historyPage,'dataset-detail':datasetPage,
    'api-logs':logsPage,'scheduled-reports':schedulePage,'report-detail':reportPage};
  init[page]?.();
})();
