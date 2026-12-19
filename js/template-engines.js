// =========================================================================
// TEMPLATE ENGINES — 5 Ứng dụng Giao diện Trang chủ ĐỘC LẬP (Khác biệt >= 80%)
// Sử dụng 100% DOM API an toàn (createElement + textContent, zero XSS) và dữ liệu thật:
//   WIKI_SPECIES (36), WIKI_PROVINCES (13), WIKI_QUIZ_BANK (30), WIKI_STORE, window.MEKONG.
// =========================================================================
(function () {
  'use strict';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function foldVi(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function speciesImgSrc(sp) {
    return sp && sp.image ? String(sp.image).replace(/^(\.\.\/)+/, '') : '';
  }

  function isInWatchlist(id) {
    if (!window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return false;
    var st = window.WIKI_STORE.getState();
    return Array.isArray(st.watchlist) && st.watchlist.indexOf(id) !== -1;
  }

  function toggleWatch(id, onAfter) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleWatchlist === 'function') {
      var res = window.WIKI_STORE.toggleWatchlist(id);
      if (res && res.ok === false) {
        if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
          window.WIKI_SHELL.showToast('Watchlist đạt giới hạn', res.error || 'Đã đạt giới hạn tối đa 50 loài trên thiết bị.', true);
        }
        return;
      }
      var added = !!(res && res.added);
      if (typeof onAfter === 'function') onAfter(added);
    }
  }

  function setHeartIcon(btn, saved) {
    if (!btn) return;
    btn.textContent = '';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', saved ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
    svg.appendChild(path);
    btn.appendChild(svg);
  }

  function openDrawer(id) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.openSpeciesDrawer === 'function') {
      window.WIKI_SHELL.openSpeciesDrawer(id);
    } else {
      location.href = 'pages/species.html?id=' + encodeURIComponent(id);
    }
  }

  function isHomePage() {
    var r = (window.WIKI_SHELL && window.WIKI_SHELL.route) || '';
    if (r === 'index.html' || r === '') return true;
    var p = (location.pathname || '').replace(/\\/g, '/');
    return /\/index\.html$/i.test(p) || /\/$/.test(p);
  }

  function getSpecies() {
    return Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
  }

  function getProvinces() {
    return Array.isArray(window.WIKI_PROVINCES) ? window.WIKI_PROVINCES : [];
  }

  function getQuizzes() {
    return Array.isArray(window.WIKI_QUIZ_BANK) ? window.WIKI_QUIZ_BANK : [];
  }

  function mountMekongMap(container, onSelect) {
    if (!container) return;
    if (window.MEKONG && typeof window.MEKONG.mount === 'function') {
      try {
        window.MEKONG.mount(container, onSelect);
        return;
      } catch (_) {}
    }
    container.textContent = 'Bản đồ SVG đang khởi tạo...';
  }

  // =========================================================================
  // 01. BOTANICAL EDITORIAL — Báo in học thuật 3 cột "THE MEKONG NATURALIST"
  // =========================================================================
  function buildEditorial(root) {
    var list = getSpecies();
    var mast = el('header', 'ed-masthead');
    mast.setAttribute('aria-label', 'Đầu báo The Mekong Naturalist');
    var mastTop = el('div', 'ed-mast-top');
    mastTop.appendChild(el('span', 'ed-mast-meta', 'TẬP IV · SỐ 12 · XUẤT BẢN SỐ'));
    var mastTitle = el('h1', 'ed-mast-title', 'THE MEKONG NATURALIST');
    mastTop.appendChild(mastTitle);
    mastTop.appendChild(el('span', 'ed-mast-meta', 'ĐBSCL · 19/12/2026'));
    mast.appendChild(mastTop);
    mast.appendChild(el('p', 'ed-mast-sub', 'Ấn phẩm Tri thức Đa dạng Sinh học Đồng bằng sông Cửu Long · Kiểm duyệt 4 mắt & Chuẩn Darwin Core'));

    var edNav = el('nav', 'ed-mast-nav');
    edNav.setAttribute('aria-label', 'Chuyên mục ấn phẩm');
    [
      ['Danh mục loài', 'pages/explore.html'],
      ['Phòng tiêu bản Herbarium', 'pages/herbarium.html'],
      ['Tạp chí Mekong', 'pages/editorial.html'],
      ['Sách Đỏ IUCN', 'pages/redlist.html'],
      ['Bản đồ 2026', 'pages/map.html'],
      ['Khóa lưỡng phân', 'pages/dichotomous-key.html'],
      ['Ask Studio AI', 'pages/ask.html']
    ].forEach(function (it) {
      var a = el('a', '', it[0]);
      a.href = it[1];
      edNav.appendChild(a);
    });
    mast.appendChild(edNav);
    root.appendChild(mast);

    // Trang nhất 3 cột kẻ dọc (260px | 1fr | 300px)
    var broad = el('div', 'ed-broadsheet');

    // Cột trái: Điểm tin nhanh + Tìm kiếm + Danh mục
    var left = el('aside', 'ed-col ed-col-left');
    left.appendChild(el('h2', 'ed-sec-head', 'Tra cứu & Điểm tin'));
    var sForm = el('form', 'ed-search');
    sForm.action = 'pages/advanced-search.html';
    sForm.method = 'get';
    var sInp = el('input', '');
    sInp.type = 'search';
    sInp.name = 'q';
    sInp.placeholder = 'Tìm tên loài, tỉnh...';
    sInp.setAttribute('aria-label', 'Tìm loài');
    var sBtn = el('button', 'ed-btn-ink', 'Tìm');
    sBtn.type = 'submit';
    sForm.appendChild(sInp);
    sForm.appendChild(sBtn);
    left.appendChild(sForm);

    var briefs = [
      ['Chuyên đề Bảo tồn', 'Làm mờ tọa độ lưới 5×5 km cho toàn bộ loài IUCN VU/EN/CR.', 'pages/redlist.html'],
      ['Phòng thí nghiệm', 'Đối chiếu danh pháp tự động GBIF, COL và WFO.', 'pages/backbone.html'],
      ['Mùa nước nổi', 'Cập nhật biến động xâm nhập mặn 13×12 tháng.', 'pages/salinity-climate.html'],
      ['Nông nghiệp sinh thái', '12 thiên địch tự nhiên bảo vệ ruộng lúa ĐBSCL.', 'pages/natural-enemies.html'],
      ['Kho học liệu', 'Bộ dữ liệu mở Darwin Core sẵn sàng trích dẫn DOI.', 'pages/data.html']
    ];
    briefs.forEach(function (b) {
      var art = el('a', 'ed-brief');
      art.href = b[2];
      art.appendChild(el('small', '', b[0]));
      art.appendChild(el('p', '', b[1]));
      left.appendChild(art);
    });
    broad.appendChild(left);

    // Cột giữa: Cover Story + 4 tab bài đinh + Drop Cap
    var center = el('article', 'ed-col ed-col-center');
    var featuredIds = ['ray-nau', 'nhen-soi', 'tram', 'duoc-doi'];
    var featured = featuredIds.map(function (id) {
      return list.find(function (s) { return s.id === id; });
    }).filter(Boolean);
    if (!featured.length) featured = list.slice(0, 4);

    var tabs = el('div', 'ed-story-tabs');
    tabs.setAttribute('role', 'tablist');
    var storyBox = el('div', 'ed-story-box');

    function renderStory(sp) {
      storyBox.textContent = '';
      if (!sp) return;
      storyBox.appendChild(el('div', 'ed-kicker', 'TIÊU ĐIỂM SỐ ĐẶC BIỆT · ' + (sp.tag || 'SINH VẬT ĐBSCL').toUpperCase()));
      storyBox.appendChild(el('h2', 'ed-story-title', sp.name + ' — ' + (sp.role || 'Hồ sơ sinh thái ĐBSCL')));
      var by = el('p', 'ed-byline');
      by.appendChild(el('em', '', sp.latin || ''));
      by.appendChild(document.createTextNode(' · Mã ' + (sp.code || sp.id) + ' · ' + (sp.records || 0).toLocaleString('vi-VN') + ' ghi nhận'));
      storyBox.appendChild(by);

      var fig = el('figure', 'ed-figure');
      var img = el('img', '');
      img.src = speciesImgSrc(sp);
      img.alt = sp.name;
      fig.appendChild(img);
      fig.appendChild(el('figcaption', '', 'Hình minh họa lưu trữ: ' + sp.name + ' (' + (sp.habitat || 'ĐBSCL') + '). Nguồn: Biosphere Wiki ĐBSCL.'));
      storyBox.appendChild(fig);

      var cols = el('div', 'ed-two-col');
      var p1 = el('p', 'ed-dropcap', (sp.desc || '') + ' ' + (sp.morphology || ''));
      var p2 = el('p', '', 'Sinh thái & Phân bố: ' + (sp.ecology || '') + ' Ghi nhận chủ yếu tại ' + ((sp.provinces || []).join(', ') || 'ĐBSCL') + ' trong mùa ' + ((sp.seasons || []).join(', ') || 'quanh năm') + '.');
      cols.appendChild(p1);
      cols.appendChild(p2);
      storyBox.appendChild(cols);

      var acts = el('div', 'ed-actions');
      var aFull = el('a', 'ed-btn-ink', 'Đọc hồ sơ đầy đủ →');
      aFull.href = 'pages/species.html?id=' + encodeURIComponent(sp.id);
      var bQuick = el('button', 'ed-btn-outline', 'Xem nhanh thẻ loài');
      bQuick.type = 'button';
      bQuick.addEventListener('click', function () { openDrawer(sp.id); });
      acts.appendChild(aFull);
      acts.appendChild(bQuick);
      storyBox.appendChild(acts);
    }

    featured.forEach(function (sp, idx) {
      var tb = el('button', 'ed-story-tab', sp.name);
      tb.type = 'button';
      tb.setAttribute('role', 'tab');
      tb.setAttribute('aria-selected', String(idx === 0));
      tb.addEventListener('click', function () {
        tabs.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
        tb.setAttribute('aria-selected', 'true');
        renderStory(sp);
      });
      tabs.appendChild(tb);
    });
    center.appendChild(tabs);
    center.appendChild(storyBox);
    renderStory(featured[0]);
    broad.appendChild(center);

    // Cột phải: Tiêu bản Herbarium + Chỉ mục số liệu
    var right = el('aside', 'ed-col ed-col-right');
    right.appendChild(el('h2', 'ed-sec-head', 'Chỉ mục số liệu'));
    var idxTable = el('dl', 'ed-index-list');
    [
      ['Hồ sơ phân loại', '2.000'],
      ['Ghi nhận phân bố', '8.994'],
      ['Liên kết sinh thái', '46.157'],
      ['Tài liệu khoa học', '3.873'],
      ['Vai trò RBAC/ABAC', '41'],
      ['Kiến trúc hệ thống', '5 Plane / 10 Nhóm'],
      ['Siêu Trang hoạt động', '114 (55 redirect)']
    ].forEach(function (pair) {
      var row = el('div', 'ed-index-row');
      row.appendChild(el('dt', '', pair[0]));
      row.appendChild(el('dd', '', pair[1]));
      idxTable.appendChild(row);
    });
    right.appendChild(idxTable);

    var plateSp = list.find(function (s) { return s.iucn && /VU|EN|CR/i.test(s.iucn); }) || list[2] || list[0];
    if (plateSp) {
      var plate = el('div', 'ed-plate');
      plate.appendChild(el('small', '', 'TIÊU BẢN BẢO TỒN · ' + (plateSp.iucn || 'LC')));
      var pimg = el('img', '');
      pimg.src = speciesImgSrc(plateSp);
      pimg.alt = plateSp.name;
      plate.appendChild(pimg);
      plate.appendChild(el('strong', '', plateSp.name));
      plate.appendChild(el('em', '', plateSp.latin || ''));
      var pbtn = el('button', 'ed-btn-outline', 'Mở ngăn lưu trữ');
      pbtn.type = 'button';
      pbtn.addEventListener('click', function () { openDrawer(plateSp.id); });
      plate.appendChild(pbtn);
      right.appendChild(plate);
    }

    var quote = el('blockquote', 'ed-quote', '“Mọi dữ liệu sinh học xuất bản ra công chúng đều phải truy vết được nguồn gốc và qua thẩm định 4 mắt độc lập.”');
    right.appendChild(quote);
    broad.appendChild(right);
    root.appendChild(broad);

    // Phụ trương 4 cột kẻ dọc
    var supp = el('section', 'ed-supplement');
    var suppHead = el('div', 'ed-supp-head');
    suppHead.appendChild(el('h2', '', 'Phụ trương Tiêu bản Châu thổ'));
    var filterWrap = el('div', 'ed-supp-filters');
    var suppGrid = el('div', 'ed-supp-grid');

    function renderSupp(mode) {
      suppGrid.textContent = '';
      var filtered = list.filter(function (sp) {
        if (mode === 'insect') return sp.group === 'insect';
        if (mode === 'plant') return sp.group === 'plant';
        if (mode === 'redlist') return /VU|EN|CR|NT/i.test(sp.iucn || '');
        return true;
      }).slice(0, 8);
      filtered.forEach(function (sp) {
        var item = el('article', 'ed-supp-card');
        var im = el('img', '');
        im.src = speciesImgSrc(sp);
        im.alt = sp.name;
        im.loading = 'lazy';
        item.appendChild(im);
        item.appendChild(el('small', '', (sp.code || '') + ' · ' + (sp.iucn || 'LC')));
        item.appendChild(el('h3', '', sp.name));
        item.appendChild(el('em', '', sp.latin || ''));
        var lnk = el('button', 'ed-text-link', 'Xem hồ sơ');
        lnk.type = 'button';
        lnk.addEventListener('click', function () { openDrawer(sp.id); });
        item.appendChild(lnk);
        suppGrid.appendChild(item);
      });
    }

    [
      ['all', 'Tất cả'],
      ['insect', 'Côn trùng'],
      ['plant', 'Thực vật'],
      ['redlist', 'Sách Đỏ']
    ].forEach(function (f, i) {
      var bt = el('button', 'ed-story-tab', f[1]);
      bt.type = 'button';
      bt.setAttribute('aria-pressed', String(i === 0));
      bt.addEventListener('click', function () {
        filterWrap.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        bt.setAttribute('aria-pressed', 'true');
        renderSupp(f[0]);
      });
      filterWrap.appendChild(bt);
    });
    suppHead.appendChild(filterWrap);
    supp.appendChild(suppHead);
    supp.appendChild(suppGrid);
    renderSupp('all');
    root.appendChild(supp);
  }

  // =========================================================================
  // 02. SWISS PRECISION ATLAS — Ứng dụng 3 ngăn: Sidebar 244 + Bảng 36 + Inspector
  // =========================================================================
  function buildSwissWorkbench(root) {
    var list = getSpecies();
    var sortKey = 'records';
    var sortDir = -1;
    var selectedId = (list[0] && list[0].id) || '';

    var bar = el('div', 'sw-toolbar');
    var tbLeft = el('div', 'sw-tb-left');
    tbLeft.appendChild(el('span', 'sw-tag', 'BIOSPHERE OS // DATA WORKBENCH'));
    tbLeft.appendChild(el('h1', 'sw-title', 'Kho Dữ Liệu 36 Loài ĐBSCL'));
    bar.appendChild(tbLeft);

    var kpis = el('div', 'sw-kpis');
    [
      ['36', 'MẪU ĐANG MỞ'],
      ['2.000', 'TAXON GỐC'],
      ['8.994', 'BẢN GHI SD-2'],
      ['13', 'TỈNH ĐBSCL']
    ].forEach(function (k) {
      var cell = el('div', 'sw-kpi');
      cell.appendChild(el('b', '', k[0]));
      cell.appendChild(el('span', '', k[1]));
      kpis.appendChild(cell);
    });
    bar.appendChild(kpis);
    root.appendChild(bar);

    // Thanh lọc sống
    var filters = el('div', 'sw-filters');
    var qInp = el('input', 'sw-input');
    qInp.type = 'search';
    qInp.placeholder = 'Lọc nhanh mã, tên Việt, Latin, sinh cảnh...';
    qInp.setAttribute('aria-label', 'Lọc bảng loài');

    var grpSel = el('select', 'sw-select');
    [['all', 'Mọi nhóm'], ['insect', 'Côn trùng'], ['plant', 'Thực vật']].forEach(function (o) {
      var op = el('option', '', o[1]);
      op.value = o[0];
      grpSel.appendChild(op);
    });

    var iucnSel = el('select', 'sw-select');
    [['all', 'Mọi mức IUCN'], ['LC', 'LC'], ['NE', 'NE'], ['NT', 'NT'], ['VU', 'VU'], ['EN', 'EN'], ['CR', 'CR']].forEach(function (o) {
      var op = el('option', '', o[1]);
      op.value = o[0];
      iucnSel.appendChild(op);
    });

    var countBadge = el('span', 'sw-count', list.length + ' / ' + list.length + ' BẢN GHI');
    var resetBtn = el('button', 'sw-btn', 'Đặt lại');
    resetBtn.type = 'button';

    filters.appendChild(qInp);
    filters.appendChild(grpSel);
    filters.appendChild(iucnSel);
    filters.appendChild(resetBtn);
    filters.appendChild(countBadge);
    root.appendChild(filters);

    // Split Pane: Bảng giữa + Inspector phải
    var panes = el('div', 'sw-panes');
    var tablePane = el('div', 'sw-table-pane');
    var tbl = el('table', 'sw-table');
    var thead = el('thead', '');
    var hRow = el('tr', '');
    var cols = [
      ['code', 'MÃ'],
      ['name', 'LOÀI / DANH PHÁP'],
      ['tag', 'NHÓM'],
      ['iucn', 'IUCN'],
      ['habitat', 'SINH CẢNH'],
      ['records', 'BẢN GHI']
    ];
    cols.forEach(function (c) {
      var th = el('th', '', c[1]);
      th.setAttribute('data-sort', c[0]);
      th.style.cursor = 'pointer';
      th.addEventListener('click', function () {
        if (sortKey === c[0]) sortDir *= -1;
        else { sortKey = c[0]; sortDir = c[0] === 'records' ? -1 : 1; }
        renderTable();
      });
      hRow.appendChild(th);
    });
    thead.appendChild(hRow);
    tbl.appendChild(thead);
    var tbody = el('tbody', '');
    tbl.appendChild(tbody);
    tablePane.appendChild(tbl);
    panes.appendChild(tablePane);

    var inspector = el('aside', 'sw-inspector');
    inspector.setAttribute('aria-label', 'Bảng chi tiết bản ghi');
    panes.appendChild(inspector);
    root.appendChild(panes);

    function renderInspector(sp) {
      inspector.textContent = '';
      if (!sp) {
        inspector.appendChild(el('p', 'sw-empty', 'Chọn một dòng trong bảng để kiểm tra chi tiết.'));
        return;
      }
      inspector.appendChild(el('div', 'sw-ins-head', 'INSPECTOR // ' + (sp.code || sp.id)));
      var img = el('img', 'sw-ins-img');
      img.src = speciesImgSrc(sp);
      img.alt = sp.name;
      inspector.appendChild(img);
      inspector.appendChild(el('h2', 'sw-ins-name', sp.name));
      inspector.appendChild(el('p', 'sw-ins-latin', sp.latin || ''));

      var meta = el('dl', 'sw-ins-dl');
      [
        ['Bộ', sp.order || '—'],
        ['Họ', sp.family || '—'],
        ['Chi', sp.genus || '—'],
        ['IUCN', sp.iucn || 'NE'],
        ['Sinh cảnh', sp.habitat || '—'],
        ['Ghi nhận', (sp.records || 0).toLocaleString('vi-VN')],
        ['Mùa vụ', (sp.seasons || []).join(', ') || '—'],
        ['Tỉnh', (sp.provinces || []).join(', ') || '—']
      ].forEach(function (pair) {
        meta.appendChild(el('dt', '', pair[0]));
        meta.appendChild(el('dd', '', pair[1]));
      });
      inspector.appendChild(meta);

      inspector.appendChild(el('p', 'sw-ins-desc', sp.morphology || sp.desc || ''));

      var acts = el('div', 'sw-ins-acts');
      var wBtn = el('button', 'sw-btn sw-btn-primary', isInWatchlist(sp.id) ? 'ĐÃ LƯU WATCHLIST' : 'LƯU WATCHLIST');
      wBtn.type = 'button';
      wBtn.addEventListener('click', function () {
        toggleWatch(sp.id, function (added) {
          wBtn.textContent = added ? 'ĐÃ LƯU WATCHLIST' : 'LƯU WATCHLIST';
        });
      });
      var fLink = el('a', 'sw-btn', 'MỞ HỒ SƠ 360° →');
      fLink.href = 'pages/species.html?id=' + encodeURIComponent(sp.id);
      var aLink = el('a', 'sw-btn', 'HỎI ASK AI');
      aLink.href = 'pages/ask.html?q=' + encodeURIComponent(sp.name);
      acts.appendChild(wBtn);
      acts.appendChild(fLink);
      acts.appendChild(aLink);
      inspector.appendChild(acts);
    }

    function renderTable() {
      var q = foldVi(qInp.value);
      var grp = grpSel.value;
      var iu = iucnSel.value;
      var rows = list.filter(function (sp) {
        if (grp !== 'all' && sp.group !== grp) return false;
        if (iu !== 'all' && String(sp.iucn || '').toUpperCase() !== iu) return false;
        if (q && foldVi(sp.code + ' ' + sp.name + ' ' + sp.latin + ' ' + sp.habitat + ' ' + sp.tag).indexOf(q) === -1) return false;
        return true;
      }).sort(function (a, b) {
        var va = a[sortKey];
        var vb = b[sortKey];
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * sortDir;
        return String(va || '').localeCompare(String(vb || ''), 'vi') * sortDir;
      });

      countBadge.textContent = rows.length + ' / ' + list.length + ' BẢN GHI';
      tbody.textContent = '';
      if (!rows.length) {
        var trE = el('tr', '');
        var tdE = el('td', 'sw-empty', 'Không có bản ghi nào khớp bộ lọc.');
        tdE.colSpan = 6;
        trE.appendChild(tdE);
        tbody.appendChild(trE);
        return;
      }

      if (!rows.some(function (r) { return r.id === selectedId; })) {
        selectedId = rows[0].id;
      }

      rows.forEach(function (sp) {
        var tr = el('tr', sp.id === selectedId ? 'is-selected' : '');
        tr.setAttribute('tabindex', '0');
        tr.appendChild(el('td', 'sw-mono', sp.code || sp.id));
        var tdName = el('td', '');
        tdName.appendChild(el('strong', '', sp.name));
        tdName.appendChild(el('div', 'sw-latin', sp.latin || ''));
        tr.appendChild(tdName);
        tr.appendChild(el('td', '', sp.tag || sp.group));
        tr.appendChild(el('td', 'sw-mono', sp.iucn || 'NE'));
        tr.appendChild(el('td', '', sp.habitat || '—'));
        tr.appendChild(el('td', 'sw-mono sw-num', (sp.records || 0).toLocaleString('vi-VN')));
        var pick = function () {
          selectedId = sp.id;
          tbody.querySelectorAll('tr').forEach(function (x) { x.classList.remove('is-selected'); });
          tr.classList.add('is-selected');
          renderInspector(sp);
        };
        tr.addEventListener('click', pick);
        tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        tbody.appendChild(tr);
      });

      renderInspector(rows.find(function (r) { return r.id === selectedId; }));
    }

    qInp.addEventListener('input', renderTable);
    grpSel.addEventListener('change', renderTable);
    iucnSel.addEventListener('change', renderTable);
    resetBtn.addEventListener('click', function () {
      qInp.value = '';
      grpSel.value = 'all';
      iucnSel.value = 'all';
      renderTable();
    });

    renderTable();
  }

  // =========================================================================
  // 03. NOCTURNE OBSERVATORY — Radar Map Cockpit 3 cột nền đêm + Filmstrip
  // =========================================================================
  function buildNocturneCockpit(root) {
    var list = getSpecies();
    var provs = getProvinces();
    var activeFilter = 'all';
    var activeProv = (provs[0] && provs[0].name) || 'Đồng Tháp';

    var cockpit = el('div', 'noc-cockpit');

    // Cột trái: Signal Scanner
    var left = el('aside', 'noc-panel noc-scanner');
    left.appendChild(el('div', 'noc-panel-title', 'SIGNAL SCANNER // LOÀI'));
    var qInp = el('input', 'noc-input');
    qInp.type = 'search';
    qInp.placeholder = 'Quét tên loài...';
    qInp.setAttribute('aria-label', 'Quét loài');
    left.appendChild(qInp);

    var chips = el('div', 'noc-chips');
    var feed = el('div', 'noc-feed');

    function renderFeed() {
      var q = foldVi(qInp.value);
      var rows = list.filter(function (sp) {
        if (activeFilter === 'redlist' && !/VU|EN|CR|NT/i.test(sp.iucn || '')) return false;
        if (activeFilter === 'insect' && sp.group !== 'insect') return false;
        if (activeFilter === 'plant' && sp.group !== 'plant') return false;
        if (q && foldVi(sp.name + ' ' + sp.latin + ' ' + (sp.provinces || []).join(' ')).indexOf(q) === -1) return false;
        return true;
      }).slice(0, 10);
      feed.textContent = '';
      rows.forEach(function (sp) {
        var btn = el('button', 'noc-feed-item');
        btn.type = 'button';
        var top = el('div', 'noc-feed-top');
        top.appendChild(el('strong', '', sp.name));
        top.appendChild(el('code', '', sp.iucn || 'LC'));
        btn.appendChild(top);
        btn.appendChild(el('span', '', (sp.latin || '') + ' · ' + (sp.records || 0) + ' rec'));
        btn.addEventListener('click', function () { openDrawer(sp.id); });
        feed.appendChild(btn);
      });
    }

    [['all', 'Tất cả'], ['redlist', 'Sách Đỏ'], ['insect', 'Côn trùng'], ['plant', 'Thực vật']].forEach(function (f, i) {
      var b = el('button', 'noc-chip', f[1]);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', function () {
        activeFilter = f[0];
        chips.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        renderFeed();
      });
      chips.appendChild(b);
    });
    left.appendChild(chips);
    left.appendChild(feed);
    cockpit.appendChild(left);

    // Giữa: Radar Map ĐBSCL 2026 cực đại
    var center = el('div', 'noc-panel noc-radar-center');
    var radHead = el('div', 'noc-rad-head');
    radHead.appendChild(el('span', 'noc-live-dot', 'LIVE RADAR'));
    radHead.appendChild(el('h1', 'noc-rad-title', 'MEKONG NIGHT OBSERVATORY'));
    radHead.appendChild(el('span', 'noc-coord-tag', 'WGS84 · 5×5 KM SHIELD'));
    center.appendChild(radHead);
    var mapStage = el('div', 'noc-radar-stage');
    mapStage.id = 'noc-radar-map';
    center.appendChild(mapStage);
    cockpit.appendChild(center);

    // Cột phải: Telemetry Readout
    var right = el('aside', 'noc-panel noc-telemetry');
    right.appendChild(el('div', 'noc-panel-title', 'TELEMETRY // TRẠM'));
    var provTitle = el('h2', 'noc-prov-name', activeProv);
    var provCoords = el('div', 'noc-prov-coords', '10.7150° N · 105.5630° E');
    var provEco = el('p', 'noc-prov-eco', 'Đồng bằng sông Cửu Long');
    var statGrid = el('div', 'noc-stat-grid');
    var stStations = el('b', '', '5');
    var stSpecies = el('b', '', '412');
    var stObs = el('b', '', '1.380');
    var stFps = el('b', '', '192');
    [
      [stStations, 'TRẠM EDGE'],
      [stSpecies, 'LOÀI MẪU'],
      [stObs, 'QUAN SÁT'],
      [stFps, 'JETSON FPS']
    ].forEach(function (pair) {
      var box = el('div', 'noc-stat');
      box.appendChild(pair[0]);
      box.appendChild(el('span', '', pair[1]));
      statGrid.appendChild(box);
    });
    right.appendChild(provTitle);
    right.appendChild(provCoords);
    right.appendChild(provEco);
    right.appendChild(statGrid);

    var quickLinks = el('div', 'noc-quick-links');
    [
      ['Ask Studio AI', 'pages/ask.html'],
      ['Camera AI Đêm', 'pages/identify.html'],
      ['Duyệt 4 mắt BR-06', 'pages/review.html'],
      ['Nhật ký Audit Log', 'pages/audit-log.html']
    ].forEach(function (lk) {
      var a = el('a', 'noc-qbtn', lk[0] + ' →');
      a.href = lk[1];
      quickLinks.appendChild(a);
    });
    right.appendChild(quickLinks);
    cockpit.appendChild(right);
    root.appendChild(cockpit);

    // Dải phim cuộn ngang ở đáy
    var strip = el('section', 'noc-filmstrip');
    strip.appendChild(el('div', 'noc-panel-title', 'SPECIMEN FILMSTRIP // CHỌN MỞ NHANH'));
    var row = el('div', 'noc-strip-row');
    list.slice(0, 12).forEach(function (sp) {
      var card = el('button', 'noc-strip-card');
      card.type = 'button';
      var im = el('img', '');
      im.src = speciesImgSrc(sp);
      im.alt = sp.name;
      im.loading = 'lazy';
      card.appendChild(im);
      var ov = el('div', 'noc-strip-ov');
      ov.appendChild(el('strong', '', sp.name));
      ov.appendChild(el('span', '', sp.iucn || 'LC'));
      card.appendChild(ov);
      card.addEventListener('click', function () { openDrawer(sp.id); });
      row.appendChild(card);
    });
    strip.appendChild(row);
    root.appendChild(strip);

    function updateProv(name) {
      activeProv = name;
      var recs = provs.filter(function (p) { return p.name === name; });
      if (window.MEKONG && typeof window.MEKONG.sources === 'function') {
        var srcs = window.MEKONG.sources(name);
        recs = provs.filter(function (p) { return srcs.indexOf(p.name) !== -1; });
      }
      provTitle.textContent = (window.MEKONG && window.MEKONG.label) ? window.MEKONG.label(name) : name;
      provCoords.textContent = (window.MEKONG && window.MEKONG.describe) ? window.MEKONG.describe(name) : 'ĐBSCL';
      provEco.textContent = recs.map(function (r) { return r.ecosystem; }).join(' · ') || 'Hệ sinh thái ĐBSCL';
      var sum = function (k) { return recs.reduce(function (t, r) { return t + (r[k] || 0); }, 0).toLocaleString('vi-VN'); };
      stStations.textContent = sum('stations') || '5';
      stSpecies.textContent = sum('speciesCount') || '386';
      stObs.textContent = sum('obsCount') || '1.240';
    }

    qInp.addEventListener('input', renderFeed);
    renderFeed();
    mountMekongMap(mapStage, updateProv);
  }

  // =========================================================================
  // 04. MEKONG FIELD ZINE — Poster Bento + LIVE MINI-QUIZ + Tem Tiêu Bản
  // =========================================================================
  function buildNeoBrutalistZine(root) {
    var list = getSpecies();
    var quizzes = getQuizzes();
    var qIdx = 0;
    var score = 0;
    var answered = false;

    // Hàng 1: Poster Vàng (7) + Live Mini-Quiz Đen (5)
    var topGrid = el('div', 'br-bento-top');
    var poster = el('div', 'br-poster');
    poster.appendChild(el('span', 'br-sticker', '◆ BIOSPHERE ZINE · SỐ 2026'));
    poster.appendChild(el('h1', 'br-hero-title', 'SỔ TAY THỰC ĐỊA ĐBSCL'));
    poster.appendChild(el('p', 'br-hero-sub', 'Nhận diện nhanh côn trùng, thực vật & thiên địch ngoài đồng ruộng — tương phản siêu cao dễ đọc dưới nắng gắt.'));

    var sForm = el('form', 'br-search');
    sForm.action = 'pages/advanced-search.html';
    sForm.method = 'get';
    var sInp = el('input', '');
    sInp.type = 'search';
    sInp.name = 'q';
    sInp.placeholder = 'Gõ tên loài cần tìm (vd: ray nau)...';
    sInp.setAttribute('aria-label', 'Tìm loài');
    var sBtn = el('button', '', 'TÌM NGAY →');
    sBtn.type = 'submit';
    sForm.appendChild(sInp);
    sForm.appendChild(sBtn);
    poster.appendChild(sForm);

    var quickRow = el('div', 'br-quick-row');
    [
      ['36 LOÀI MẪU', 'pages/explore.html'],
      ['BẢN ĐỒ 2026', 'pages/map.html'],
      ['ASK STUDIO AI', 'pages/ask.html'],
      ['GỬI QUAN SÁT', 'pages/contribute.html']
    ].forEach(function (it) {
      var a = el('a', 'br-pill-btn', it[0]);
      a.href = it[1];
      quickRow.appendChild(a);
    });
    poster.appendChild(quickRow);
    topGrid.appendChild(poster);

    // Live Mini-Quiz Widget (dữ liệu thật WIKI_QUIZ_BANK 30 câu)
    var quizBox = el('div', 'br-quiz');
    var qHead = el('div', 'br-quiz-head');
    qHead.appendChild(el('span', '', '◆ MINI-QUIZ THỰC ĐỊA'));
    var scoreTag = el('code', '', 'ĐIỂM: 0');
    qHead.appendChild(scoreTag);
    quizBox.appendChild(qHead);

    var qBody = el('div', 'br-quiz-body');
    quizBox.appendChild(qBody);

    function renderQuiz() {
      answered = false;
      qBody.textContent = '';
      if (!quizzes.length) {
        qBody.appendChild(el('p', '', 'Đang tải ngân hàng câu hỏi...'));
        return;
      }
      var item = quizzes[qIdx % quizzes.length];
      qBody.appendChild(el('div', 'br-q-meta', 'CÂU ' + (qIdx + 1) + '/' + quizzes.length + ' · ' + (item.difficulty || 'Cơ bản')));
      qBody.appendChild(el('h2', 'br-q-text', item.question));
      var optsWrap = el('div', 'br-q-opts');
      var expBox = el('p', 'br-q-exp');
      expBox.hidden = true;
      var nextBtn = el('button', 'br-q-next', 'CÂU TIẾP THEO →');
      nextBtn.type = 'button';
      nextBtn.hidden = true;
      nextBtn.addEventListener('click', function () { qIdx++; renderQuiz(); });

      (item.options || []).forEach(function (opt, idx) {
        var b = el('button', 'br-q-opt', opt);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var ok = idx === item.answerIndex;
          if (ok) { score += 10; b.classList.add('is-right'); }
          else {
            b.classList.add('is-wrong');
            var rightBtn = optsWrap.children[item.answerIndex];
            if (rightBtn) rightBtn.classList.add('is-right');
          }
          scoreTag.textContent = 'ĐIỂM: ' + score;
          expBox.textContent = (ok ? 'CHÍNH XÁC! ' : 'CHƯA ĐÚNG. ') + (item.explanation || '');
          expBox.hidden = false;
          nextBtn.hidden = false;
        });
        optsWrap.appendChild(b);
      });
      qBody.appendChild(optsWrap);
      qBody.appendChild(expBox);
      qBody.appendChild(nextBtn);
    }
    renderQuiz();
    topGrid.appendChild(quizBox);
    root.appendChild(topGrid);

    // Hàng 2: 3 khối dán tương phản
    var mid = el('div', 'br-mid-grid');
    var c1 = el('div', 'br-tile br-tile-green');
    c1.appendChild(el('small', '', 'KHO TRI THỨC'));
    c1.appendChild(el('strong', '', '2.000 TAXON · 8.994 GHI NHẬN'));
    c1.appendChild(el('p', '', '48 bảng PostgreSQL 16 + 30 luật BR đã kiểm chứng.'));
    var a1 = el('a', 'br-tile-link', 'XEM 48 BẢNG →');
    a1.href = 'pages/schema-explorer.html';
    c1.appendChild(a1);

    var c2 = el('div', 'br-tile br-tile-white');
    c2.appendChild(el('small', '', 'CỘNG ĐỒNG & STEM'));
    c2.appendChild(el('strong', '', '1.000 CÂU QUIZ & BIOBLITZ'));
    c2.appendChild(el('p', '', 'Học qua thẻ lật, nhiệm vụ thực địa và nhận chứng nhận.'));
    var a2 = el('a', 'br-tile-link', 'VÀO BIOBLITZ →');
    a2.href = 'pages/events.html';
    c2.appendChild(a2);

    var c3 = el('div', 'br-tile br-tile-dark');
    c3.appendChild(el('small', '', 'BẢO VỆ SÁCH ĐỎ'));
    c3.appendChild(el('strong', '', 'LƯỚI 5×5 KM & 41 VAI TRÒ'));
    c3.appendChild(el('p', '', 'Chống tự duyệt 4 mắt (BR-06) & AuditLog bất biến.'));
    var a3 = el('a', 'br-tile-link', 'MA TRẬN RBAC →');
    a3.href = 'pages/rbac-matrix.html';
    c3.appendChild(a3);

    mid.appendChild(c1);
    mid.appendChild(c2);
    mid.appendChild(c3);
    root.appendChild(mid);

    // Hàng 3: Tem tiêu bản Zine
    var stSec = el('section', 'br-stamps-sec');
    stSec.appendChild(el('h2', 'br-sec-title', 'BỘ TEM TIÊU BẢN THỰC ĐỊA'));
    var stGrid = el('div', 'br-stamps');
    list.slice(0, 8).forEach(function (sp) {
      var card = el('article', 'br-stamp');
      var top = el('div', 'br-stamp-top');
      top.appendChild(el('code', '', sp.code || 'DBSCL'));
      top.appendChild(el('span', 'br-seal', sp.iucn || 'LC'));
      card.appendChild(top);
      var im = el('img', '');
      im.src = speciesImgSrc(sp);
      im.alt = sp.name;
      im.loading = 'lazy';
      card.appendChild(im);
      card.appendChild(el('h3', '', sp.name));
      card.appendChild(el('em', '', sp.latin || ''));
      var btn = el('button', 'br-stamp-btn', 'MỞ HỒ SƠ →');
      btn.type = 'button';
      btn.addEventListener('click', function () { openDrawer(sp.id); });
      card.appendChild(btn);
      stGrid.appendChild(card);
    });
    stSec.appendChild(stGrid);
    root.appendChild(stSec);
  }

  // =========================================================================
  // 05. SOFT ORGANIC GLASS — Siêu ứng dụng khám phá kiểu Airbnb / App Store
  // =========================================================================
  function buildOrganicDiscovery(root) {
    var list = getSpecies();
    var provs = getProvinces();
    var activeCat = 'all';
    var mapOpen = false;

    // Thanh tìm kiếm viên thuốc 3 ngăn kiểu Airbnb
    var searchWrap = el('div', 'og-top');
    searchWrap.appendChild(el('h1', 'og-headline', 'Khám phá sự sống miền Tây'));
    var bar = el('div', 'og-searchbar');

    var qInp = el('input', 'og-sb-input');
    qInp.type = 'search';
    qInp.placeholder = 'Tìm loài hoặc sinh cảnh...';
    qInp.setAttribute('aria-label', 'Tìm loài');

    var pvSel = el('select', 'og-sb-select');
    pvSel.setAttribute('aria-label', 'Chọn tỉnh ĐBSCL');
    var opAll = el('option', '', 'Mọi tỉnh ĐBSCL');
    opAll.value = 'all';
    pvSel.appendChild(opAll);
    provs.forEach(function (pv) {
      var o = el('option', '', pv.name);
      o.value = pv.name;
      pvSel.appendChild(o);
    });

    var seSel = el('select', 'og-sb-select');
    seSel.setAttribute('aria-label', 'Chọn mùa vụ');
    [['all', 'Mọi mùa'], ['Đông Xuân', 'Đông Xuân'], ['Hè Thu', 'Hè Thu'], ['Thu Đông', 'Thu Đông']].forEach(function (s) {
      var o = el('option', '', s[1]);
      o.value = s[0];
      seSel.appendChild(o);
    });

    var sbBtn = el('button', 'og-sb-btn', 'Tìm');
    sbBtn.type = 'button';
    bar.appendChild(qInp);
    bar.appendChild(pvSel);
    bar.appendChild(seSel);
    bar.appendChild(sbBtn);
    searchWrap.appendChild(bar);
    root.appendChild(searchWrap);

    // Thanh 9 danh mục icon cuộn ngang
    var catBar = el('nav', 'og-catbar');
    catBar.setAttribute('aria-label', 'Danh mục khám phá');
    var cats = [
      ['all', 'apps', 'Tất cả'],
      ['tram', 'forest', 'Rừng tràm'],
      ['man', 'water', 'Ngập mặn'],
      ['lua', 'grass', 'Ruộng lúa'],
      ['redlist', 'shield', 'Sách Đỏ'],
      ['enemy', 'eco', 'Thiên địch'],
      ['insect', 'bug_report', 'Côn trùng'],
      ['plant', 'spa', 'Thực vật'],
      ['featured', 'auto_awesome', 'Nổi bật']
    ];
    var grid = el('div', 'og-grid');
    var mapWrap = el('div', 'og-map-view');
    mapWrap.hidden = true;
    var mapEl = el('div', 'og-map-stage');
    mapEl.id = 'og-map-stage';
    var mapInfo = el('div', 'og-map-info', 'Bấm vào một vùng trên bản đồ để xem thông tin sinh thái.');
    mapWrap.appendChild(mapEl);
    mapWrap.appendChild(mapInfo);

    function matchCat(sp) {
      var hab = foldVi((sp.habitat || '') + ' ' + (sp.tag || '') + ' ' + (sp.role || ''));
      if (activeCat === 'tram') return hab.indexOf('tram') !== -1;
      if (activeCat === 'man') return hab.indexOf('man') !== -1;
      if (activeCat === 'lua') return hab.indexOf('lua') !== -1;
      if (activeCat === 'redlist') return /VU|EN|CR|NT/i.test(sp.iucn || '');
      if (activeCat === 'enemy') return hab.indexOf('thien dich') !== -1;
      if (activeCat === 'insect') return sp.group === 'insect';
      if (activeCat === 'plant') return sp.group === 'plant';
      if (activeCat === 'featured') return !!sp.featured;
      return true;
    }

    function renderGrid() {
      var q = foldVi(qInp.value);
      var pv = pvSel.value;
      var se = seSel.value;
      var items = list.filter(function (sp) {
        if (!matchCat(sp)) return false;
        if (pv !== 'all' && (!Array.isArray(sp.provinces) || sp.provinces.indexOf(pv) === -1)) return false;
        if (se !== 'all' && (!Array.isArray(sp.seasons) || sp.seasons.indexOf(se) === -1)) return false;
        if (q && foldVi(sp.name + ' ' + sp.latin + ' ' + (sp.habitat || '')).indexOf(q) === -1) return false;
        return true;
      });
      grid.textContent = '';
      if (!items.length) {
        var empty = el('div', 'og-empty', 'Không tìm thấy loài khớp bộ lọc — thử chọn “Tất cả”.');
        grid.appendChild(empty);
        return;
      }
      items.forEach(function (sp) {
        var card = el('article', 'og-card');
        var media = el('div', 'og-media');
        var im = el('img', '');
        im.src = speciesImgSrc(sp);
        im.alt = sp.name;
        im.loading = 'lazy';
        im.addEventListener('click', function () { openDrawer(sp.id); });
        media.appendChild(im);

        var saved = isInWatchlist(sp.id);
        var heart = el('button', 'og-heart' + (saved ? ' is-saved' : ''), '');
        heart.type = 'button';
        setHeartIcon(heart, saved);
        heart.setAttribute('aria-label', saved ? 'Bỏ lưu Watchlist' : 'Lưu vào Watchlist');
        heart.setAttribute('aria-pressed', String(saved));
        heart.addEventListener('click', function (ev) {
          ev.stopPropagation();
          toggleWatch(sp.id, function (added) {
            heart.classList.toggle('is-saved', added);
            setHeartIcon(heart, added);
            heart.setAttribute('aria-pressed', String(added));
          });
        });
        media.appendChild(heart);
        media.appendChild(el('span', 'og-badge', sp.iucn || 'LC'));
        card.appendChild(media);

        var body = el('div', 'og-body');
        var t = el('button', 'og-title-btn', sp.name);
        t.type = 'button';
        t.addEventListener('click', function () { openDrawer(sp.id); });
        body.appendChild(t);
        body.appendChild(el('p', 'og-sub', (sp.latin || '') + ' · ' + (sp.habitat || 'ĐBSCL')));
        body.appendChild(el('div', 'og-foot', (sp.records || 0).toLocaleString('vi-VN') + ' ghi nhận'));
        card.appendChild(body);
        grid.appendChild(card);
      });
    }

    cats.forEach(function (c, i) {
      var btn = el('button', 'og-cat', '');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(i === 0));
      var ic = el('span', 'material-symbols-outlined', c[1]);
      ic.setAttribute('aria-hidden', 'true');
      btn.appendChild(ic);
      btn.appendChild(el('span', '', c[2]));
      btn.addEventListener('click', function () {
        activeCat = c[0];
        catBar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        renderGrid();
      });
      catBar.appendChild(btn);
    });

    root.appendChild(catBar);
    root.appendChild(grid);
    root.appendChild(mapWrap);

    // Nút nổi "Hiện bản đồ ĐBSCL" kiểu Airbnb
    var fab = el('button', 'og-map-fab', 'Hiện bản đồ ĐBSCL');
    fab.type = 'button';
    var mapMounted = false;
    fab.addEventListener('click', function () {
      mapOpen = !mapOpen;
      grid.hidden = mapOpen;
      mapWrap.hidden = !mapOpen;
      fab.textContent = mapOpen ? 'Hiện danh sách ảnh' : 'Hiện bản đồ ĐBSCL';
      if (mapOpen && !mapMounted) {
        mapMounted = true;
        mountMekongMap(mapEl, function (name) {
          var recs = provs.filter(function (p) { return p.name === name; });
          mapInfo.textContent = name + (recs[0] ? ' — ' + recs[0].ecosystem + ' · ' + recs[0].obsCount.toLocaleString('vi-VN') + ' quan sát' : '');
        });
      }
    });
    root.appendChild(fab);

    qInp.addEventListener('input', renderGrid);
    pvSel.addEventListener('change', renderGrid);
    seSel.addEventListener('change', renderGrid);
    sbBtn.addEventListener('click', renderGrid);
    renderGrid();
  }

  // =========================================================================
  // API MOUNT / UNMOUNT
  // =========================================================================
  var BUILDERS = {
    'botanical-editorial': buildEditorial,
    'swiss-precision-atlas': buildSwissWorkbench,
    'nocturne-field-observatory': buildNocturneCockpit,
    'mekong-neo-brutalist': buildNeoBrutalistZine,
    'soft-organic-glass': buildOrganicDiscovery
  };

  function mount(slug) {
    var existing = document.getElementById('ux-tpl-app');
    if (existing) existing.remove();
    document.documentElement.dataset.homeEngine = '0';

    if (!isHomePage()) return false;
    var builder = BUILDERS[slug];
    if (!builder) return false;

    var main = document.getElementById('main-content') || document.querySelector('main');
    if (!main) return false;

    var app = el('section', 'tpl-app tpl-app--' + slug);
    app.id = 'ux-tpl-app';
    app.setAttribute('aria-label', 'Giao diện trang chủ ' + slug);
    main.insertBefore(app, main.firstChild);
    document.documentElement.dataset.homeEngine = '1';
    builder(app);
    return true;
  }

  window.WIKI_TEMPLATE_ENGINES = {
    mount: mount,
    builders: Object.keys(BUILDERS)
  };
})();
