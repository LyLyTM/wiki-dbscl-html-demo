// Logic tương tác Đợt 3 cho 10 trang Khoa học chuyên sâu (P81..P90 & P122 protected-areas.html)
// và cầu nối window.WIKI_STORE cho explore.html, species.html, plants.html, diseases.html.
// Tuân thủ: Zero emoji thô (dùng window.WIKI_ICONS SVG), Zero dữ liệu nhúng nội tuyến, Zero innerHTML với dữ liệu động.
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = v[dk]; });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        if (typeof c === 'string' || typeof c === 'number') node.appendChild(document.createTextNode(String(c)));
        else node.appendChild(c);
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined) return;
        if (k === 'text') node.textContent = String(v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else node.setAttribute(k, String(v));
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) { if (c) node.appendChild(c); });
    }
    return node;
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  // Chèn SVG chuỗi từ WIKI_ART an toàn qua DOMParser (Zero innerHTML)
  function mountSvgMarkup(host, markup) {
    if (!host) return;
    clearNode(host);
    if (!markup) return;
    try {
      var doc = new DOMParser().parseFromString(String(markup), 'image/svg+xml');
      if (doc && doc.documentElement && doc.documentElement.nodeName.toLowerCase() === 'svg') {
        host.appendChild(document.importNode(doc.documentElement, true));
      }
    } catch (_) {}
  }

  function foldText(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  }

  function iconNode(name, size) {
    if (window.WIKI_ICONS && typeof window.WIKI_ICONS.create === 'function') {
      return window.WIKI_ICONS.create(name, size || 18);
    }
    return el('span', { className: 'font-mono text-mono-sm', text: '[' + name + ']' });
  }

  function toast(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isErr);
    }
  }

  function getRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') return window.WIKI_ROLES.getRole();
    return 'guest';
  }

  // =========================================================================
  // P81 (P136) — ipm-advisor.html (Cố vấn IPM & Ngưỡng gây hại)
  // =========================================================================
  function initIpmAdvisor() {
    var root = document.getElementById('ipm-advisor-app');
    if (!root) return;

    var cropSel = document.getElementById('ipm-crop-filter');
    var searchIn = document.getElementById('ipm-search-input');
    var listBox = document.getElementById('ipm-protocols-grid');
    var countEl = document.getElementById('ipm-count-label');
    var compatBody = document.getElementById('ipm-compat-body');

    var protocols = Array.isArray(window.WIKI_IPM_PROTOCOLS) ? window.WIKI_IPM_PROTOCOLS : [];
    var crops = Array.from(new Set(protocols.map(function (p) { return p.crop; })));
    if (cropSel) {
      clearNode(cropSel);
      cropSel.appendChild(el('option', { value: 'all', text: 'Tất cả cây trồng chủ lực (' + crops.length + ')' }));
      crops.forEach(function (c) { cropSel.appendChild(el('option', { value: c, text: c })); });
    }

    var COMPAT_DATA = [
      { active: 'Nấm xanh (Metarhizium anisopliae)', target: 'Rầy nâu, Bọ xít hôi', spiderSafe: 'An toàn (95% sống)', beeSafe: 'An toàn', level: 'Ưu tiên 1 · Sinh học' },
      { active: 'Bacillus thuringiensis (Bt)', target: 'Sâu cuốn lá nhỏ, Sâu đục thân', spiderSafe: 'An toàn (98% sống)', beeSafe: 'An toàn', level: 'Ưu tiên 1 · Sinh học' },
      { active: 'Pymetrozine (chọn lọc)', target: 'Rầy nâu vượt ngưỡng ≥ 3 con/dảnh', spiderSafe: 'Ít độc (82% sống)', beeSafe: 'Cảnh báo nhẹ', level: 'Ưu tiên 3 · Hóa học chọn lọc' },
      { active: 'Pyrethroid phổ rộng', target: 'Phun ngừa < 40 ngày sau sạ', spiderSafe: 'Độc cao (diệt > 80% thiên địch)', beeSafe: 'Độc cao', level: 'CẢNH BÁO · Gây bùng phát rầy' }
    ];

    if (compatBody) {
      clearNode(compatBody);
      COMPAT_DATA.forEach(function (r) {
        var isWarn = r.level.indexOf('CẢNH BÁO') !== -1;
        compatBody.appendChild(el('tr', null, [
          el('td', { className: 'font-medium text-on-surface', text: r.active }),
          el('td', { className: 'text-on-surface-muted', text: r.target }),
          el('td', { className: isWarn ? 'text-error font-semibold' : 'text-primary-strong font-medium', text: r.spiderSafe }),
          el('td', { text: r.beeSafe }),
          el('td', null, [el('span', { className: 'ds-badge ' + (isWarn ? 'ds-badge--danger' : ''), text: r.level })])
        ]));
      });
    }

    function render() {
      var crop = cropSel ? cropSel.value : 'all';
      var q = foldText(searchIn ? searchIn.value : '');
      var filtered = protocols.filter(function (p) {
        if (crop !== 'all' && p.crop !== crop) return false;
        if (q && foldText(p.crop + ' ' + p.targetPest + ' ' + p.biological + ' ' + p.cultural).indexOf(q) === -1) return false;
        return true;
      });
      if (countEl) countEl.textContent = 'Tìm thấy ' + filtered.length + ' phác đồ IPM đã kiểm duyệt';
      if (!listBox) return;
      clearNode(listBox);

      if (!filtered.length) {
        listBox.appendChild(el('div', { className: 'ds-empty col-span-full' }, [
          el('p', { text: 'Không có phác đồ IPM khớp bộ lọc.' })
        ]));
        return;
      }

      filtered.forEach(function (p) {
        var saveBtn = el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-secondary ds-btn-sm',
          onClick: function () {
            if (!window.WIKI_STORE) return;
            var res = window.WIKI_STORE.addFieldNote({
              speciesId: 'ray-nau',
              title: 'Phác đồ IPM: ' + p.targetPest,
              province: 'Cần Thơ',
              note: '[' + p.crop + '] Ngưỡng: ' + p.threshold + '. Sinh học: ' + p.biological + ' Canh tác: ' + p.cultural,
              isBookmark: true
            });
            if (res && res.ok) toast('Đã lưu vào Sổ tay Thực địa', p.targetPest + ' đã thêm vào WIKI_STORE.');
          }
        }, [iconNode('book', 16), el('span', { text: 'Lưu vào Sổ tay' })]);

        listBox.appendChild(el('article', { className: 'bento-card flex flex-col justify-between gap-3' }, [
          el('div', { className: 'flex flex-col gap-2' }, [
            el('div', { className: 'flex flex-wrap items-center justify-between gap-2' }, [
              el('span', { className: 'ds-badge ds-badge--mono', text: p.id }),
              el('span', { className: 'ds-badge ds-badge--accent', text: p.stage })
            ]),
            el('h3', { className: 'font-headline text-title-lg text-on-surface', text: p.crop }),
            el('p', { className: 'font-body text-title-md text-error font-semibold', text: 'Đối tượng: ' + p.targetPest }),
            el('div', { className: 'p-2.5 rounded-lg bg-surface-2 border border-outline text-label-sm' }, [
              el('strong', { className: 'block text-primary-strong', text: 'Ngưỡng gây hại cần xử lý:' }),
              el('span', { className: 'tabular-nums', text: p.threshold })
            ]),
            el('ul', { className: 'space-y-1.5 text-body-md text-on-surface-muted' }, [
              el('li', null, [el('strong', { className: 'text-primary-strong', text: '1. Sinh học: ' }), el('span', { text: p.biological })]),
              el('li', null, [el('strong', { className: 'text-on-surface', text: '2. Canh tác: ' }), el('span', { text: p.cultural })]),
              el('li', null, [el('strong', { className: 'text-error', text: '3. Lưu ý thuốc: ' }), el('span', { text: p.chemicalNote })])
            ])
          ]),
          el('div', { className: 'pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2' }, [
            saveBtn,
            el('a', { href: 'natural-enemies.html', className: 'ds-btn ds-btn-ghost ds-btn-sm', text: 'Xem thiên địch →' })
          ])
        ]));
      });
    }

    if (cropSel) cropSel.addEventListener('change', render);
    if (searchIn) searchIn.addEventListener('input', render);
    render();
  }

  // =========================================================================
  // P82 (P137) — rice-calendar.html (Lịch mùa vụ 3 vụ lúa & Chu kỳ sâu bệnh)
  // =========================================================================
  function initRiceCalendar() {
    var root = document.getElementById('rice-calendar-app');
    if (!root) return;

    var cardsBox = document.getElementById('rc-seasons-grid');
    var heatBox = document.getElementById('rc-heatmap-stage');
    var checkForm = document.getElementById('rc-br21-form');
    var checkResult = document.getElementById('rc-br21-result');

    var cal = Array.isArray(window.WIKI_RICE_CALENDAR) ? window.WIKI_RICE_CALENDAR : [];
    if (cardsBox) {
      clearNode(cardsBox);
      cal.forEach(function (c, idx) {
        cardsBox.appendChild(el('article', { className: 'bento-card flex flex-col gap-3' }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('span', { className: 'ds-badge ds-badge--mono', text: 'VỤ ' + (idx + 1) }),
            el('span', { className: 'ds-badge ' + (c.riskLevel.indexOf('Cao') !== -1 ? 'ds-badge--danger' : 'ds-badge--accent'), text: 'Nguy cơ: ' + c.riskLevel })
          ]),
          el('h3', { className: 'font-headline text-headline-md text-on-surface', text: c.season }),
          el('p', { className: 'font-body text-label-sm text-primary-strong font-semibold', text: 'Con nước: ' + c.waterPhase }),
          el('div', { className: 'space-y-1 text-body-md' }, [
            el('p', null, [el('strong', { text: 'Dịch hại trọng điểm: ' }), el('span', { className: 'text-error', text: c.mainPests.join(', ') })]),
            el('p', null, [el('strong', { text: 'Thiên địch hỗ trợ: ' }), el('span', { className: 'text-primary-strong', text: c.mainEnemies.join(', ') })])
          ]),
          el('p', { className: 'p-3 rounded-lg bg-surface-2 border border-outline text-label-sm text-on-surface-muted mt-auto', text: c.advice })
        ]));
      });
    }

    if (heatBox && window.WIKI_ART && typeof window.WIKI_ART.heatmapSVG === 'function') {
      var months = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
      var pests = ['Rầy nâu', 'Đạo ôn lá', 'Sâu cuốn lá', 'Bạc lá VK', 'Sâu đục thân', 'Nhện sói'];
      var matrix = [
        [8, 9, 7, 4, 5, 7, 8, 6, 3, 2, 4, 6],
        [9, 9, 6, 2, 3, 5, 6, 4, 2, 2, 5, 8],
        [4, 5, 6, 5, 7, 8, 9, 7, 4, 3, 3, 4],
        [2, 2, 3, 4, 6, 8, 9, 8, 6, 4, 2, 2],
        [5, 6, 5, 3, 4, 5, 6, 6, 7, 6, 4, 4],
        [7, 8, 7, 6, 7, 8, 8, 7, 6, 5, 6, 7]
      ];
      mountSvgMarkup(heatBox, window.WIKI_ART.heatmapSVG(pests, months, matrix, {
        maxVal: 10,
        cellW: 44,
        cellH: 30,
        labelW: 112,
        ariaLabel: 'Biểu đồ nhiệt áp lực sâu bệnh và thiên địch theo 12 tháng trên 3 vụ lúa ĐBSCL'
      }));
    }

    if (checkForm && checkResult) {
      checkForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var sp = document.getElementById('rc-pest-sel').value;
        var month = Number(document.getElementById('rc-month-sel').value);
        clearNode(checkResult);
        var isOffSeason = (sp === 'dao-on' && month >= 8 && month <= 10) || (sp === 'bac-la' && month >= 1 && month <= 3);
        if (isOffSeason) {
          checkResult.appendChild(el('span', { className: 'ds-badge ds-badge--danger', text: 'BR-21 · CẢNH BÁO TRÁI MÙA' }));
          checkResult.appendChild(el('p', { className: 'mt-2 text-body-md', text: 'Ghi nhận tại tháng ' + month + ' nằm ngoài đỉnh dịch truyền thống; hệ thống gắn cờ kiểm tra bổ sung ảnh & nhiệt ẩm.' }));
        } else {
          checkResult.appendChild(el('span', { className: 'ds-badge', text: 'BR-21 · ĐÚNG KHUNG MÙA VỤ' }));
          checkResult.appendChild(el('p', { className: 'mt-2 text-body-md', text: 'Phù hợp chu kỳ sinh học ĐBSCL tại tháng ' + month + '; cho phép đối chiếu lịch né rầy chuẩn.' }));
        }
      });
    }
  }

  // =========================================================================
  // P83 (P138) — natural-enemies.html (12 Thiên địch & Watchlist)
  // =========================================================================
  function initNaturalEnemies() {
    var root = document.getElementById('natural-enemies-app');
    if (!root) return;

    var chips = document.querySelectorAll('[data-ne-group]');
    var searchIn = document.getElementById('ne-search-input');
    var gridBox = document.getElementById('ne-grid');
    var countEl = document.getElementById('ne-count-label');

    var enemies = Array.isArray(window.WIKI_NATURAL_ENEMIES) ? window.WIKI_NATURAL_ENEMIES : [];
    var activeGroup = 'all';

    function render() {
      var q = foldText(searchIn ? searchIn.value : '');
      var watch = (window.WIKI_STORE ? window.WIKI_STORE.getState().watchlist : []);
      var filtered = enemies.filter(function (e) {
        if (activeGroup !== 'all' && foldText(e.group).indexOf(foldText(activeGroup)) === -1) return false;
        if (q && foldText(e.name + ' ' + e.latin + ' ' + e.preys.join(' ') + ' ' + e.conservationTip).indexOf(q) === -1) return false;
        return true;
      });
      if (countEl) countEl.textContent = filtered.length + ' / ' + enemies.length + ' loài thiên địch hữu ích ĐBSCL';
      if (!gridBox) return;
      clearNode(gridBox);

      filtered.forEach(function (ne) {
        var watchKey = ne.id.toLowerCase();
        var isWatched = watch.indexOf(watchKey) !== -1;
        var wBtn = el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-sm ' + (isWatched ? '' : 'ds-btn-secondary'),
          onClick: function () {
            if (!window.WIKI_STORE) return;
            var res = window.WIKI_STORE.toggleWatchlist(watchKey);
            if (res && res.ok) {
              var cnt = Array.isArray(res.watchlist) ? res.watchlist.length : 0;
              toast(res.added ? 'Đã thêm vào Watchlist' : 'Đã bỏ khỏi Watchlist', ne.name + ' (' + cnt + '/50 loài).');
              render();
            } else if (res && res.error) toast('Thông báo', res.error, true);
          }
        }, [iconNode('shield', 16), el('span', { text: isWatched ? 'Đang theo dõi' : 'Theo dõi' })]);

        gridBox.appendChild(el('article', { className: 'bento-card flex flex-col justify-between gap-3' }, [
          el('div', { className: 'flex flex-col gap-2' }, [
            el('div', { className: 'flex items-center justify-between gap-2' }, [
              el('span', { className: 'inline-flex items-center gap-1.5 ds-badge', }, [iconNode('enemy', 15), el('span', { text: ne.group })]),
              el('span', { className: 'ds-badge ds-badge--mono', text: ne.id })
            ]),
            el('h3', { className: 'font-headline text-title-lg text-on-surface', text: ne.name }),
            el('p', { className: 'font-headline italic text-body-md text-primary-strong', text: ne.latin }),
            el('p', { className: 'font-body text-label-sm text-on-surface', text: 'Con mồi: ' + ne.preys.join(', ') }),
            el('p', { className: 'font-mono text-mono-sm text-primary-strong tabular-nums', text: 'Hiệu lực: ' + ne.efficiency }),
            el('p', { className: 'p-2.5 rounded-lg bg-surface-2 border border-outline text-label-sm text-on-surface-muted', text: ne.conservationTip })
          ]),
          el('div', { className: 'pt-2 border-t border-outline flex items-center justify-between gap-2' }, [
            wBtn,
            el('a', { href: 'ipm-advisor.html', className: 'ds-btn ds-btn-ghost ds-btn-sm', text: 'Phác đồ IPM →' })
          ])
        ]));
      });
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        activeGroup = c.dataset.neGroup;
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        render();
      });
    });
    if (searchIn) searchIn.addEventListener('input', render);
    window.addEventListener('wiki:storechange', render);
    render();
  }

  // =========================================================================
  // P84 (P139) — salinity-climate.html (Heatmap Mặn 13x12 & Đất phèn)
  // =========================================================================
  function initSalinityClimate() {
    var root = document.getElementById('salinity-app');
    if (!root) return;

    var heatBox = document.getElementById('sal-heatmap-stage');
    var monthSel = document.getElementById('sal-month-select');
    var threshRange = document.getElementById('sal-thresh-range');
    var threshLabel = document.getElementById('sal-thresh-label');
    var alertList = document.getElementById('sal-alert-list');
    var phGrid = document.getElementById('sal-ph-grid');

    var mat = window.WIKI_SALINITY_MATRIX || { months: [], provinces: [], salinityPpt: [], phSummary: [] };

    if (heatBox && window.WIKI_ART && typeof window.WIKI_ART.heatmapSVG === 'function') {
      mountSvgMarkup(heatBox, window.WIKI_ART.heatmapSVG(mat.provinces, mat.months, mat.salinityPpt, {
        maxVal: 28,
        cellW: 42,
        cellH: 27,
        labelW: 108,
        ariaLabel: 'Bản đồ nhiệt xâm nhập mặn 13 tỉnh ĐBSCL qua 12 tháng (đơn vị phần nghìn ‰)'
      }));
    }

    if (monthSel && mat.months.length) {
      clearNode(monthSel);
      mat.months.forEach(function (m, i) { monthSel.appendChild(el('option', { value: String(i), text: 'Tháng ' + (i + 1) + ' (' + m + ')' })); });
      monthSel.value = '3'; // Tháng 4 đỉnh mặn
    }

    if (phGrid) {
      clearNode(phGrid);
      (mat.phSummary || []).forEach(function (row) {
        phGrid.appendChild(el('article', { className: 'ds-card flex flex-col gap-1.5' }, [
          el('span', { className: 'ds-badge ds-badge--accent self-start', text: row.ph }),
          el('h3', { className: 'font-headline text-title-lg text-on-surface', text: row.province }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', text: 'Thực vật chỉ thị: ' + row.dominantFlora })
        ]));
      });
    }

    function updateAlerts() {
      var mIdx = Number(monthSel ? monthSel.value : 3);
      var thresh = Number(threshRange ? threshRange.value : 4);
      if (threshLabel) threshLabel.textContent = thresh.toFixed(1) + '‰';
      if (!alertList) return;
      clearNode(alertList);
      var hits = [];
      mat.provinces.forEach(function (prov, pi) {
        var val = Number((mat.salinityPpt[pi] || [])[mIdx] || 0);
        if (val >= thresh) hits.push({ province: prov, val: val });
      });
      hits.sort(function (a, b) { return b.val - a.val; });
      if (!hits.length) {
        alertList.appendChild(el('p', { className: 'text-primary-strong font-medium', text: 'Không có tỉnh nào vượt ngưỡng ' + thresh.toFixed(1) + '‰ trong tháng ' + (mIdx + 1) + '.' }));
        return;
      }
      hits.forEach(function (h) {
        alertList.appendChild(el('div', { className: 'flex items-center justify-between p-2.5 rounded-lg border border-outline bg-surface-2' }, [
          el('span', { className: 'font-medium text-on-surface', text: h.province }),
          el('span', { className: 'ds-badge ds-badge--danger tabular-nums', text: h.val + '‰ (Vượt ngưỡng)' })
        ]));
      });
    }

    if (monthSel) monthSel.addEventListener('change', updateAlerts);
    if (threshRange) threshRange.addEventListener('input', updateAlerts);
    updateAlerts();
  }

  // =========================================================================
  // P85 (P140) — dichotomous-key.html (Khóa lưỡng phân Tương tác)
  // =========================================================================
  function initDichotomousKey() {
    var root = document.getElementById('dichotomous-app');
    if (!root) return;

    var trailBox = document.getElementById('dk-trail');
    var stageBox = document.getElementById('dk-stage');
    var backBtn = document.getElementById('dk-back-btn');
    var resetBtn = document.getElementById('dk-reset-btn');

    var dk = window.WIKI_DICHOTOMOUS_KEY || { startNode: 'K1', nodes: {} };
    var history = [];
    var currentNodeId = dk.startNode;
    var finalResult = null;

    function resolveImg(sp) {
      if (sp && sp.image) return sp.image.indexOf('../') === 0 ? sp.image : '../' + sp.image;
      return '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_2.png';
    }

    function render() {
      if (backBtn) backBtn.disabled = history.length === 0 && !finalResult;
      if (trailBox) {
        clearNode(trailBox);
        if (!history.length) {
          trailBox.appendChild(el('span', { className: 'text-on-surface-muted text-label-sm', text: 'Bước 1 · Chọn đặc điểm đầu tiên để bắt đầu định loại.' }));
        } else {
          history.forEach(function (h, idx) {
            if (idx > 0) trailBox.appendChild(el('span', { className: 'text-on-surface-muted', text: '→' }));
            trailBox.appendChild(el('span', { className: 'ds-badge ds-badge--neutral', text: (idx + 1) + '. ' + h.choiceLabel.slice(0, 38) + (h.choiceLabel.length > 38 ? '…' : '') }));
          });
        }
      }

      if (!stageBox) return;
      clearNode(stageBox);

      if (finalResult) {
        var sp = (window.WIKI_SPECIES || []).find(function (s) { return s.id === finalResult.resultSpeciesId; }) || {
          id: finalResult.resultSpeciesId,
          name: finalResult.resultSpeciesId,
          latin: '',
          tag: 'Đã định loại',
          iucn: 'LC',
          habitat: 'ĐBSCL',
          desc: finalResult.reason
        };
        var watched = window.WIKI_STORE && window.WIKI_STORE.getState().watchlist.indexOf(sp.id) !== -1;

        stageBox.appendChild(el('div', { className: 'grid grid-cols-1 md:grid-cols-12 gap-lg items-center' }, [
          el('div', { className: 'md:col-span-5' }, [
            el('img', { src: resolveImg(sp), alt: sp.name, className: 'w-full aspect-[4/3] object-cover rounded-xl border border-outline' })
          ]),
          el('div', { className: 'md:col-span-7 flex flex-col gap-3' }, [
            el('div', { className: 'flex flex-wrap items-center gap-2' }, [
              el('span', { className: 'ds-badge' }, [iconNode('check', 15), el('span', { text: 'Định danh thành công' })]),
              el('span', { className: 'ds-badge ds-badge--mono', text: 'IUCN ' + (sp.iucn || 'LC') })
            ]),
            el('h2', { className: 'font-headline text-headline-lg text-on-surface', text: sp.name }),
            el('p', { className: 'font-headline italic text-headline-md text-primary-strong', text: sp.latin }),
            el('p', { className: 'p-3 rounded-lg bg-surface-2 border border-outline text-body-md text-on-surface', text: finalResult.reason }),
            el('div', { className: 'flex flex-wrap gap-2 pt-2' }, [
              el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'ds-btn', text: 'Mở hồ sơ loài →' }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-secondary',
                onClick: function () {
                  if (!window.WIKI_STORE) return;
                  var r = window.WIKI_STORE.toggleWatchlist(sp.id);
                  if (r && r.ok) { toast(r.added ? 'Đã thêm Watchlist' : 'Đã bỏ Watchlist', sp.name); render(); }
                  else if (r && r.error) toast('Thông báo', r.error, true);
                }
              }, [iconNode('shield', 16), el('span', { text: watched ? 'Đang theo dõi' : 'Theo dõi loài' })])
            ])
          ])
        ]));
        return;
      }

      var node = dk.nodes[currentNodeId];
      if (!node) return;
      stageBox.appendChild(el('span', { className: 'ds-badge ds-badge--mono mb-2', text: 'Nút ' + currentNodeId + ' · Bước ' + (history.length + 1) }));
      stageBox.appendChild(el('h2', { className: 'font-headline text-headline-md text-on-surface mb-1', text: node.question }));
      stageBox.appendChild(el('p', { className: 'font-body text-body-md text-on-surface-muted mb-4', text: node.hint }));

      var optsWrap = el('div', { className: 'flex flex-col gap-3' });
      (node.choices || []).forEach(function (ch, idx) {
        optsWrap.appendChild(el('button', {
          type: 'button',
          className: 'ds-quiz-option',
          onClick: function () {
            history.push({ nodeId: currentNodeId, choiceLabel: ch.label });
            if (ch.resultSpeciesId) {
              finalResult = ch;
            } else if (ch.next) {
              currentNodeId = ch.next;
            }
            render();
          }
        }, [
          el('span', { className: 'ds-badge ds-badge--mono shrink-0', text: String.fromCharCode(65 + idx) }),
          el('span', { className: 'font-body text-body-lg text-on-surface', text: ch.label })
        ]));
      });
      stageBox.appendChild(optsWrap);
    }

    if (backBtn) backBtn.addEventListener('click', function () {
      if (finalResult) {
        finalResult = null;
        var last = history.pop();
        if (last) currentNodeId = last.nodeId;
      } else if (history.length) {
        var prev = history.pop();
        currentNodeId = prev.nodeId;
      }
      render();
    });

    if (resetBtn) resetBtn.addEventListener('click', function () {
      history = [];
      finalResult = null;
      currentNodeId = dk.startNode;
      render();
    });

    render();
  }

  // =========================================================================
  // P86 (P141) — province-atlas.html (Bản đồ Vector 13 tỉnh tương tác)
  // =========================================================================
  function initProvinceAtlas() {
    var root = document.getElementById('province-atlas-app');
    if (!root) return;

    var mapBox = document.getElementById('pa-map-stage');
    var panelTitle = document.getElementById('pa-prov-name');
    var panelMeta = document.getElementById('pa-prov-meta');
    var spGrid = document.getElementById('pa-species-list');
    var obsList = document.getElementById('pa-obs-list');
    var unitBtns = document.querySelectorAll('[data-pa-prov]');

    const geo = window.MEKONG;
    let selectedProv;
    function renderProvinceDetail(prov) {
      selectedProv = prov;
      const sources = geo.sources(prov);
      const species = geo.species(prov);
      const salinity = window.WIKI_SALINITY_MATRIX;
      const values = sources.flatMap(name => salinity?.salinityPpt[salinity.provinces.indexOf(name)] || []);
      panelTitle.textContent = geo.label(prov);
      clearNode(panelMeta);
      panelMeta.appendChild(el('span', {text:geo.describe(prov)}));
      panelMeta.appendChild(el('span', {className:'ds-badge',text:species.length + ' loài mẫu'}));
      if (values.length) panelMeta.appendChild(el('span', {className:'ds-badge',text:'Đỉnh mặn cao nhất ' + Math.max(...values) + '‰'}));
      unitBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.paProv === prov)));
      document.getElementById('pa-open-map').href = 'map.html?province=' + encodeURIComponent(prov);

      if (spGrid) {
        clearNode(spGrid);
        if (!species.length) {
          spGrid.appendChild(el('p', { className: 'text-on-surface-muted', text: 'Chưa có loài mẫu gắn nhãn trực tiếp tỉnh này.' }));
        } else {
          species.forEach(function (sp) {
            spGrid.appendChild(el('a', {
              href: 'species.html?id=' + encodeURIComponent(sp.id),
              className: 'flex items-center justify-between gap-2 p-2.5 rounded-lg border border-outline bg-surface hover:border-primary transition-colors'
            }, [
              el('div', { className: 'flex items-center gap-2 min-w-0' }, [
                iconNode(window.WIKI_ICONS ? window.WIKI_ICONS.speciesIconName(sp) : 'leaf', 18),
                el('div', { className: 'min-w-0' }, [
                  el('div', { className: 'font-body text-title-md text-on-surface truncate', text: sp.name }),
                  el('div', { className: 'font-headline italic text-label-sm text-on-surface-muted truncate', text: sp.latin })
                ])
              ]),
              el('span', { className: 'ds-badge ds-badge--mono shrink-0', text: 'IUCN ' + sp.iucn })
            ]));
          });
        }
      }

      if (obsList) {
        clearNode(obsList);
        var visible = window.WIKI_STORE ? window.WIKI_STORE.getVisibleObservations(getRole()) : [];
        var list = visible.filter(function (o) { return sources.includes(o.province); });
        if (!list.length) {
          obsList.appendChild(el('p', { className: 'text-label-sm text-on-surface-muted', text: 'Chưa có quan sát SD-2 đã duyệt tại ' + prov + ' ở vai trò hiện tại.' }));
        } else {
          list.forEach(function (o) {
            var c = window.WIKI_STORE ? window.WIKI_STORE.maskCoordinates(o, getRole()) : { label: o.lat + ', ' + o.lng, blurred: o.sensitiveBlurred };
            var stLabel = (window.WIKI_STORE && typeof window.WIKI_STORE.getStatusLabel === 'function')
              ? window.WIKI_STORE.getStatusLabel(o.status)
              : o.status;
            obsList.appendChild(el('a', {
              href: 'observation-detail.html?id=' + encodeURIComponent(o.id),
              className: 'p-2.5 rounded-lg border border-outline bg-surface-2 flex flex-col gap-1 hover:border-primary'
            }, [
              el('div', { className: 'flex items-center justify-between gap-2' }, [
                el('strong', { className: 'text-label-lg text-on-surface', text: o.speciesName + ' · ' + o.province + ' cũ (' + o.code + ')' }),
                el('span', { className: 'ds-badge ds-badge--mono', text: stLabel })
              ]),
              el('span', { className: 'font-mono text-mono-sm tabular-nums ' + (c.blurred ? 'text-error' : 'text-on-surface-muted'), text: c.label })
            ]));
          });
        }
      }
    }

    const choose = geo.mount(mapBox, renderProvinceDetail, new URLSearchParams(location.search).get('province'));
    unitBtns.forEach(btn => btn.addEventListener('click', () => choose(btn.dataset.paProv)));
    window.addEventListener('wiki:role-change', function () { renderProvinceDetail(selectedProv); });
    window.addEventListener('wiki:storechange', function () { renderProvinceDetail(selectedProv); });
    window.addEventListener('wiki:rolechange', function () { renderProvinceDetail(selectedProv); });
  }

  // =========================================================================
  // P122 — protected-areas.html (Nâng cấp 7 VQG & Khu bảo tồn ĐBSCL)
  // =========================================================================
  function initProtectedAreas() {
    var root = document.getElementById('protected-areas-app');
    if (!root) return;

    var gridBox = document.getElementById('pa7-grid');
    var filterBtns = document.querySelectorAll('[data-pa7-filter]');
    var areas = Array.isArray(window.WIKI_PROTECTED_AREAS) ? window.WIKI_PROTECTED_AREAS : [];
    var activeFilter = 'all';

    var IMAGES = [
      '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_1.png',
      '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_2.png',
      '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_3.png',
      '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_4.png',
      '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_5.png',
      '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_6.png',
      '../assets/stitch/p_redlist_s_ch_v_b_o_t_n_iucn_sach_do_biosphere_wiki_bscl/image_1.png'
    ];

    function render() {
      if (!gridBox) return;
      clearNode(gridBox);
      var list = areas.filter(function (a) {
        if (activeFilter === 'ramsar') return foldText(a.ramsar).indexOf('ramsar') !== -1;
        if (activeFilter === 'tram') return foldText(a.habitat + ' ' + a.name).indexOf('tram') !== -1;
        if (activeFilter === 'mangrove') return foldText(a.habitat).indexOf('ngap man') !== -1;
        return true;
      });

      list.forEach(function (a, i) {
        gridBox.appendChild(el('article', { className: 'bento-card flex flex-col justify-between gap-3' }, [
          el('div', { className: 'flex flex-col gap-2' }, [
            el('div', { className: 'relative aspect-[16/10] rounded-lg overflow-hidden border border-outline bg-surface-2' }, [
              el('img', { src: IMAGES[i % IMAGES.length], alt: a.name, className: 'w-full h-full object-cover' }),
              el('span', { className: 'ds-badge ds-badge--solid absolute top-2 left-2', text: a.ramsar }),
              el('span', { className: 'ds-badge ds-badge--mono absolute bottom-2 right-2 tabular-nums', text: Number(a.areaHa).toLocaleString('vi-VN') + ' ha' })
            ]),
            el('div', { className: 'flex items-center justify-between gap-2' }, [
              el('span', { className: 'ds-badge ds-badge--accent', text: a.province + ' → ' + a.unit2025 }),
              iconNode('shield', 18)
            ]),
            el('h3', { className: 'font-headline text-title-lg text-on-surface', text: a.name }),
            el('p', { className: 'font-body text-label-sm text-primary-strong font-semibold', text: a.habitat }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', text: a.desc }),
            el('p', { className: 'font-body text-label-sm text-on-surface', text: 'Loài chỉ thị: ' + (a.flagship || []).join(' · ') })
          ]),
          el('div', { className: 'pt-2 border-t border-outline flex flex-wrap gap-2' }, [
            el('a', { href: 'province-atlas.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', text: 'Xem trên bản đồ' }),
            el('a', { href: 'observation-detail.html?id=OBS-2026-002', className: 'ds-btn ds-btn-ghost ds-btn-sm', text: 'Bảo mật 5×5 km →' })
          ])
        ]));
      });
    }

    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        activeFilter = b.dataset.pa7Filter;
        filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        render();
      });
    });
    render();
  }

  // =========================================================================
  // P88 (P142) — pest-outbreak-radar.html (Radar & Mô phỏng lây lan gió/mùa nước)
  // =========================================================================
  function initPestRadar() {
    var root = document.getElementById('pest-radar-app');
    if (!root) return;

    var radarStage = document.getElementById('pr-radar-stage');
    var windSel = document.getElementById('pr-wind-select');
    var humidSlider = document.getElementById('pr-humid-slider');
    var humidLabel = document.getElementById('pr-humid-label');
    var forecastBox = document.getElementById('pr-forecast-list');
    var rynanBody = document.getElementById('pr-rynan-body');
    var alertBtn = document.getElementById('pr-push-alert-btn');

    var bench = window.WIKI_YOLO_BENCHMARK || {};
    if (rynanBody) {
      clearNode(rynanBody);
      (bench.rynanTelemetryJune2025 || []).forEach(function (r) {
        var high = r.avgPerDay >= 1000;
        rynanBody.appendChild(el('tr', null, [
          el('td', { className: 'font-medium', text: r.station }),
          el('td', { className: 'font-mono tabular-nums font-bold ' + (high ? 'text-error' : 'text-primary-strong'), text: r.avgPerDay.toLocaleString('vi-VN') + ' con/ngày' }),
          el('td', { text: r.peakSpecies }),
          el('td', null, [el('span', { className: 'ds-badge ' + (high ? 'ds-badge--danger' : ''), text: r.alert })])
        ]));
      });
    }

    function renderSim() {
      var wind = windSel ? windSel.value : 'tay-nam';
      var humid = Number(humidSlider ? humidSlider.value : 82);
      if (humidLabel) humidLabel.textContent = humid + '%';

      var factor = (humid - 50) / 50;
      var axes = ['Rầy nâu', 'Rầy lưng trắng', 'Đạo ôn', 'Sâu cuốn lá', 'Bạc lá VK', 'Rầy chổng cánh'];
      var currentVals = wind === 'tay-nam'
        ? [0.65 + factor * 0.25, 0.55 + factor * 0.2, 0.45 + factor * 0.3, 0.72 + factor * 0.2, 0.8 + factor * 0.15, 0.5]
        : [0.82 + factor * 0.15, 0.68 + factor * 0.2, 0.85 + factor * 0.12, 0.45, 0.35, 0.62];
      var baselineVals = [0.45, 0.4, 0.42, 0.48, 0.4, 0.4];

      if (radarStage && window.WIKI_ART && typeof window.WIKI_ART.radarSVG === 'function') {
        mountSvgMarkup(radarStage, window.WIKI_ART.radarSVG(axes, [
          { name: 'Nguy cơ dự báo 7 ngày', values: currentVals, danger: true },
          { name: 'Ngưỡng nền an toàn', values: baselineVals, danger: false }
        ], { size: 320, ariaLabel: 'Biểu đồ radar dự báo bùng phát dịch hại ĐBSCL' }));
      }

      if (forecastBox) {
        clearNode(forecastBox);
        var msgs = wind === 'tay-nam'
          ? ['Gió mùa Tây Nam ẩm cao đẩy Bạc lá VK & Sâu cuốn lá vùng Cà Mau – Bạc Liêu – Sóc Trăng.', 'Độ ẩm ' + humid + '% làm tăng tốc độ nở trứng Rầy nâu tại Cần Thơ – Hậu Giang.']
          : ['Gió mùa Đông Bắc se lạnh sáng sớm kích hoạt Đạo ôn lá/cổ bông vùng An Giang – Đồng Tháp.', 'Đàn rầy di cư theo hướng Đông Bắc cần theo dõi bẫy đèn lúc 19h–21h.'];
        msgs.forEach(function (m) {
          forecastBox.appendChild(el('div', { className: 'p-3 rounded-lg border border-outline bg-surface-2 flex items-start gap-2' }, [
            iconNode('radar', 18),
            el('span', { className: 'text-body-md text-on-surface', text: m })
          ]));
        });
      }
    }

    if (windSel) windSel.addEventListener('change', renderSim);
    if (humidSlider) humidSlider.addEventListener('input', renderSim);
    if (alertBtn) alertBtn.addEventListener('click', function () {
      if (!window.WIKI_STORE) return;
      var wind = windSel ? windSel.value : 'tay-nam';
      var humid = humidSlider ? humidSlider.value : 82;
      window.WIKI_STORE.pushNotification({
        title: 'Cảnh báo Radar Dịch hại (' + (wind === 'tay-nam' ? 'Gió Tây Nam' : 'Gió Đông Bắc') + ')',
        msg: 'Ẩm độ ' + humid + '%: Khuyến cáo kiểm tra bẫy đèn và bảo tồn thiên địch bờ hoa.',
        type: 'info'
      });
      toast('Đã phát thông báo cảnh báo', 'Thông báo đã ghi vào trung tâm Thông báo (WIKI_STORE).');
    });

    renderSim();
  }

  // =========================================================================
  // P89 (P143) — specimen-scanner.html (Kính hiển vi & Thước đo mm SVG)
  // =========================================================================
  function initSpecimenScanner() {
    var root = document.getElementById('scanner-app');
    if (!root) return;

    var spSel = document.getElementById('sc-specimen-select');
    var zoomRange = document.getElementById('sc-zoom-range');
    var zoomLabel = document.getElementById('sc-zoom-label');
    var rulerChk = document.getElementById('sc-ruler-toggle');
    var svgStage = document.getElementById('sc-svg-stage');
    var detailBox = document.getElementById('sc-hotspot-detail');
    var valForm = document.getElementById('sc-validrange-form');
    var valOut = document.getElementById('sc-validrange-out');

    var SPECIMENS = {
      'ray-nau': {
        name: 'Rầy nâu cánh dài (Nilaparvata lugens)',
        validMin: 3.5, validMax: 5.2, unit: 'mm',
        hotspots: [
          { x: 220, y: 78, label: 'Đầu & Mắt kép', metric: '0.72 mm', point: 'Đo bề rộng qua hai mắt kép nâu hạt dẻ (BR-25)' },
          { x: 220, y: 156, label: 'Cánh trước (Macropterous)', metric: '4.45 mm', point: 'Chiều dài từ khớp vai tới mút cánh trước (đốm nâu mép sau)' },
          { x: 162, y: 196, label: 'Cựa đốt chày chân sau', metric: '0.48 mm', point: 'Đặc trưng họ Delphacidae: cựa dẹt có răng cưa rõ' }
        ]
      },
      'nhen-soi': {
        name: 'Nhện sói ruộng lúa (Pardosa pseudoannulata)',
        validMin: 7.0, validMax: 11.5, unit: 'mm',
        hotspots: [
          { x: 220, y: 90, label: 'Giáp đầu ngực & Hàng mắt', metric: '4.10 mm', point: '8 mắt xếp 3 hàng; 0 râu (lớp Arachnida)' },
          { x: 130, y: 120, label: '8 chân đi săn mồi', metric: '14.2 mm sải chân', point: 'Tốc độ di chuyển nhanh trên mặt nước ruộng lúa' },
          { x: 220, y: 195, label: 'Bụng & Tuyến nhả tơ', metric: '5.30 mm', point: 'Con cái mang túi trứng tròn màu xám trắng' }
        ]
      }
    };

    var activeId = 'ray-nau';
    var activeHotspot = 0;

    function render() {
      var sp = SPECIMENS[activeId];
      var zoom = Number(zoomRange ? zoomRange.value : 1.2);
      var showRuler = rulerChk ? rulerChk.checked : true;
      if (zoomLabel) zoomLabel.textContent = zoom.toFixed(1) + '×';

      if (svgStage) {
        clearNode(svgStage);
        var svg = svgEl('svg', { viewBox: '0 0 440 280', className: 'w-full h-auto', role: 'img', 'aria-label': 'Thước đo hình thái ' + sp.name });
        if (showRuler) {
          for (var rx = 20; rx <= 420; rx += 20) {
            svg.appendChild(svgEl('line', { x1: rx, y1: 0, x2: rx, y2: 14, stroke: 'var(--primary-strong)', 'stroke-width': rx % 100 === 0 ? '1.8' : '0.8' }));
            if (rx % 100 === 0) svg.appendChild(svgEl('text', { x: rx + 3, y: 22, fill: 'var(--primary-strong)', 'font-family': 'var(--font-mono)', 'font-size': '9', text: (rx / 100) + ' mm' }));
          }
          for (var gx = 40; gx < 440; gx += 40) svg.appendChild(svgEl('line', { x1: gx, y1: 24, x2: gx, y2: 280, stroke: 'var(--border)', 'stroke-dasharray': '2 3' }));
          for (var gy = 40; gy < 280; gy += 40) svg.appendChild(svgEl('line', { x1: 0, y1: gy, x2: 440, y2: gy, stroke: 'var(--border)', 'stroke-dasharray': '2 3' }));
        }

        var cx = 220, cy = 140;
        var gBody = svgEl('g', { transform: 'translate(' + cx + ',' + cy + ') scale(' + zoom + ') translate(' + (-cx) + ',' + (-cy) + ')' });
        if (activeId === 'ray-nau') {
          gBody.appendChild(svgEl('ellipse', { cx: 220, cy: 145, rx: 28, ry: 54, fill: 'var(--primary-soft)', stroke: 'var(--primary-strong)', 'stroke-width': '2' }));
          gBody.appendChild(svgEl('circle', { cx: 220, cy: 80, r: 16, fill: 'var(--accent-soft)', stroke: 'var(--primary-strong)', 'stroke-width': '2' }));
          gBody.appendChild(svgEl('path', { d: 'M198 110 C150 115, 145 190, 196 200 M242 110 C290 115, 295 190, 244 200', fill: 'var(--surface)', 'fill-opacity': '0.65', stroke: 'var(--primary)', 'stroke-width': '1.6' }));
          gBody.appendChild(svgEl('path', { d: 'M200 130 L152 105 M240 130 L288 105 M196 155 L145 170 M244 155 L295 170 M202 180 L160 218 M238 180 L280 218', stroke: 'var(--ink)', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
        } else {
          gBody.appendChild(svgEl('ellipse', { cx: 220, cy: 102, rx: 22, ry: 26, fill: 'var(--primary-soft)', stroke: 'var(--primary-strong)', 'stroke-width': '2' }));
          gBody.appendChild(svgEl('ellipse', { cx: 220, cy: 168, rx: 32, ry: 42, fill: 'var(--accent-soft)', stroke: 'var(--primary-strong)', 'stroke-width': '2' }));
          gBody.appendChild(svgEl('path', { d: 'M202 92 L135 55 L110 85 M238 92 L305 55 L330 85 M198 105 L120 110 L95 145 M242 105 L320 110 L345 145 M200 118 L125 160 L110 205 M240 118 L315 160 L330 205 M205 128 L155 210 L145 245 M235 128 L285 210 L295 245', stroke: 'var(--ink)', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        }

        sp.hotspots.forEach(function (hs, idx) {
          var isAct = idx === activeHotspot;
          var hg = svgEl('g', { style: 'cursor:pointer', tabindex: '0', role: 'button', 'aria-label': hs.label });
          hg.appendChild(svgEl('circle', { cx: hs.x, cy: hs.y, r: isAct ? '11' : '8', fill: isAct ? 'var(--danger)' : 'var(--primary)', stroke: '#FFFFFF', 'stroke-width': '2' }));
          hg.appendChild(svgEl('text', { x: hs.x, y: hs.y + 3.5, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': 'var(--font-mono)', 'font-size': '9', 'font-weight': '700', text: String(idx + 1) }));
          hg.addEventListener('click', function () { activeHotspot = idx; render(); });
          gBody.appendChild(hg);
        });
        svg.appendChild(gBody);
        svgStage.appendChild(svg);
      }

      if (detailBox) {
        clearNode(detailBox);
        var hs = sp.hotspots[activeHotspot] || sp.hotspots[0];
        detailBox.appendChild(el('span', { className: 'ds-badge ds-badge--mono mb-2', text: 'Điểm đo #' + (activeHotspot + 1) + ' · BR-25' }));
        detailBox.appendChild(el('h3', { className: 'font-headline text-title-lg text-on-surface', text: hs.label }));
        detailBox.appendChild(el('p', { className: 'font-mono text-headline-md text-primary-strong tabular-nums my-1', text: hs.metric }));
        detailBox.appendChild(el('p', { className: 'font-body text-body-md text-on-surface-muted', text: hs.point }));
      }
    }

    if (spSel) spSel.addEventListener('change', function () { activeId = spSel.value; activeHotspot = 0; render(); });
    if (zoomRange) zoomRange.addEventListener('input', render);
    if (rulerChk) rulerChk.addEventListener('change', render);

    if (valForm && valOut) valForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var sp = SPECIMENS[activeId];
      var val = parseFloat(document.getElementById('sc-test-val').value);
      clearNode(valOut);
      if (!isFinite(val) || val <= 0) {
        valOut.appendChild(el('span', { className: 'ds-badge ds-badge--danger', text: 'BR-15 · Số đo phải > 0 và kèm đơn vị' }));
        return;
      }
      var outRange = val < sp.validMin || val > sp.validMax;
      valOut.appendChild(el('span', { className: 'ds-badge ' + (outRange ? 'ds-badge--danger' : ''), text: outRange ? 'Cảnh báo ngoại lai ValidRange (BR-25)' : 'Hợp lệ trong chuẩn đo' }));
      valOut.appendChild(el('p', { className: 'mt-2 text-body-md text-on-surface-muted', text: 'Khoảng chuẩn ValidRange của ' + sp.name + ': ' + sp.validMin + '–' + sp.validMax + ' ' + sp.unit + '.' }));
    });

    render();
  }

  // =========================================================================
  // P90 (P144) — biodiversity-metrics.html (Shannon H', Simpson D, Rarefaction)
  // =========================================================================
  function initBiodiversityMetrics() {
    var root = document.getElementById('metrics-app');
    if (!root) return;

    var presetSel = document.getElementById('bm-preset-select');
    var tableBody = document.getElementById('bm-input-body');
    var kpiH = document.getElementById('bm-val-h');
    var kpiD = document.getElementById('bm-val-d');
    var kpiJ = document.getElementById('bm-val-j');
    var kpiS = document.getElementById('bm-val-s');
    var rareStage = document.getElementById('bm-rarefaction-svg');

    var PRESETS = {
      'ruong-ipm': [
        { name: 'Nhện sói (Pardosa pseudoannulata)', count: 34 },
        { name: 'Ong ký sinh trứng rầy (Anagrus)', count: 42 },
        { name: 'Bọ rùa đỏ (Micraspis discolor)', count: 28 },
        { name: 'Chuồn chuồn kim (Ischnura)', count: 22 },
        { name: 'Rầy nâu (Nilaparvata lugens)', count: 45 },
        { name: 'Sâu cuốn lá nhỏ', count: 14 }
      ],
      'ruong-phun-thuoc': [
        { name: 'Nhện sói (Pardosa pseudoannulata)', count: 3 },
        { name: 'Ong ký sinh trứng rầy (Anagrus)', count: 2 },
        { name: 'Bọ rùa đỏ', count: 4 },
        { name: 'Rầy nâu bùng phát (Nilaparvata lugens)', count: 260 },
        { name: 'Sâu cuốn lá nhỏ', count: 35 }
      ],
      'rung-tram-tra-su': [
        { name: 'Tràm cừ (Melaleuca cajuputi)', count: 65 },
        { name: 'Sen hồng / Súng', count: 48 },
        { name: 'Ong mật phương Đông (Apis cerana)', count: 52 },
        { name: 'Chuồn chuồn kim', count: 39 },
        { name: 'Cá đồng / Lưỡng cư chỉ thị', count: 44 },
        { name: 'Chim nước (Cò, Trích cồ)', count: 31 }
      ]
    };

    var rows = PRESETS['ruong-ipm'].map(function (r) { return Object.assign({}, r); });

    function computeAndDraw() {
      var active = rows.filter(function (r) { return Number(r.count) > 0; });
      var N = active.reduce(function (s, r) { return s + Number(r.count); }, 0);
      var S = active.length;
      var H = 0, sumPi2 = 0;
      if (N > 0) {
        active.forEach(function (r) {
          var p = Number(r.count) / N;
          H -= p * Math.log(p);
          sumPi2 += p * p;
        });
      }
      var D = N > 0 ? (1 - sumPi2) : 0;
      var J = S > 1 ? (H / Math.log(S)) : 0;

      if (kpiH) kpiH.textContent = H.toFixed(3);
      if (kpiD) kpiD.textContent = D.toFixed(3);
      if (kpiJ) kpiJ.textContent = J.toFixed(3);
      if (kpiS) kpiS.textContent = S + ' loài (N=' + N + ')';

      if (rareStage) {
        clearNode(rareStage);
        var w = 540, h = 230, padL = 44, padB = 30, padT = 20, padR = 20;
        var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, className: 'w-full h-auto', role: 'img', 'aria-label': 'Đường cong Rarefaction dự kiến số loài theo cỡ mẫu' });
        svg.appendChild(svgEl('line', { x1: padL, y1: padT, x2: padL, y2: h - padB, stroke: 'var(--border-strong)', 'stroke-width': '1.4' }));
        svg.appendChild(svgEl('line', { x1: padL, y1: h - padB, x2: w - padR, y2: h - padB, stroke: 'var(--border-strong)', 'stroke-width': '1.4' }));

        if (N > 0 && S > 0) {
          var pts = [];
          var steps = 16;
          for (var i = 0; i <= steps; i++) {
            var nSample = Math.max(1, Math.round((N * i) / steps));
            if (i === 0) nSample = 0;
            var expectedS = 0;
            if (nSample > 0) {
              active.forEach(function (r) {
                var ni = Number(r.count);
                // Xấp xỉ Hurlbert rarefaction E[S_n] = sum(1 - (1 - ni/N)^n)
                expectedS += 1 - Math.pow(1 - ni / N, nSample);
              });
            }
            var px = padL + (i / steps) * (w - padL - padR);
            var py = (h - padB) - (expectedS / Math.max(1, S)) * (h - padT - padB);
            pts.push(px.toFixed(1) + ',' + py.toFixed(1));
          }
          svg.appendChild(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--primary-strong)', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        }
        svg.appendChild(svgEl('text', { x: w / 2, y: h - 6, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-family': 'var(--font-mono)', 'font-size': '10', text: 'Số cá thể lấy mẫu (0 → ' + N + ')' }));
        svg.appendChild(svgEl('text', { x: 14, y: h / 2, transform: 'rotate(-90 14 ' + (h / 2) + ')', 'text-anchor': 'middle', fill: 'var(--muted)', 'font-family': 'var(--font-mono)', 'font-size': '10', text: 'E[S] loài' }));
        rareStage.appendChild(svg);
      }
    }

    function renderInputs() {
      if (!tableBody) return;
      clearNode(tableBody);
      rows.forEach(function (r, idx) {
        var inp = el('input', {
          type: 'number', min: '0', max: '9999', value: String(r.count),
          className: 'ds-input w-28 tabular-nums',
          'aria-label': 'Số cá thể ' + r.name,
          onInput: function () {
            rows[idx].count = Math.max(0, Number(inp.value) || 0);
            computeAndDraw();
          }
        });
        tableBody.appendChild(el('tr', null, [
          el('td', { className: 'font-medium text-on-surface', text: r.name }),
          el('td', null, [inp])
        ]));
      });
      computeAndDraw();
    }

    if (presetSel) presetSel.addEventListener('change', function () {
      var list = PRESETS[presetSel.value] || PRESETS['ruong-ipm'];
      rows = list.map(function (r) { return Object.assign({}, r); });
      renderInputs();
    });

    renderInputs();
  }

  // =========================================================================
  // P82 / P81 — plants.html & diseases.html (Thay thế inline script & CRUD WIKI_STORE)
  // =========================================================================
  function canManageSpeciesEntity(sp) {
    if (!window.WIKI_STORE || typeof window.WIKI_STORE.getCurrentUser !== 'function') return false;
    var u = window.WIKI_STORE.getCurrentUser();
    if (!u || u.actorType === 'SYSTEM' || u.roleId === 'guest') return false;
    if (u.roleId === 'expert' || u.roleId === 'admin' || u.roleId === 'director') return true;
    return Boolean(sp && sp.submittedBy === u.userId && sp.status === 'Nhap');
  }

  function extractIdFromHref(href) {
    var s = String(href || '');
    var m = /[?&]id=([^&#]+)/.exec(s);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function inferPlantFilterGroup(sp) {
    var hay = foldText((sp.name || '') + ' ' + (sp.habitat || '') + ' ' + (sp.desc || ''));
    if (hay.indexOf('lua') !== -1) return 'lua';
    if (hay.indexOf('ngap man') !== -1 || hay.indexOf('phen') !== -1 || hay.indexOf('tram') !== -1 || hay.indexOf('duoc') !== -1 || hay.indexOf('mam') !== -1) return 'ngap';
    if (hay.indexOf('xoai') !== -1 || hay.indexOf('quyt') !== -1 || hay.indexOf('cam') !== -1 || hay.indexOf('sau rieng') !== -1 || hay.indexOf('vuon') !== -1 || hay.indexOf('cu lao') !== -1) return 'cantrai';
    return 'thuy';
  }

  function inferDiseaseFilterGroup(sp) {
    var hay = foldText((sp.name || '') + ' ' + (sp.habitat || '') + ' ' + (sp.desc || ''));
    if (hay.indexOf('xoai') !== -1 || hay.indexOf('cam') !== -1 || hay.indexOf('quyt') !== -1 || hay.indexOf('sau rieng') !== -1 || hay.indexOf('vuon') !== -1) return 'cantrai';
    return 'lua';
  }

  function initPlantsAndDiseasesCrud() {
    var plantsMain = document.getElementById('main-plants');
    var diseasesMain = document.getElementById('main-diseases');
    if (!plantsMain && !diseasesMain) return;

    var isPlants = Boolean(plantsMain);
    var main = plantsMain || diseasesMain;
    var targetGroup = isPlants ? 'plant' : 'disease';
    var tabHash = isPlants ? '#tab-plant' : '#tab-disease';
    var detailPage = isPlants ? 'plant-detail.html' : 'disease-detail.html';
    var filterGroup = main.querySelector('[role="group"][aria-label="Lọc theo nhóm"]');
    var grid = main.querySelector('.grid-auto-fit');
    var activeFilter = 'all';

    // Bổ sung cây Cam sành Vĩnh Long & 10 phác đồ IPM trên plants.html (Zero innerHTML)
    if (isPlants && grid && foldText(grid.textContent).indexOf('cam sanh') === -1) {
      grid.appendChild(el('article', {
        className: 'species-card taxon-card group bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col',
        'data-group': 'cantrai',
        'data-species-id': 'cam-sanh'
      }, [
        el('a', { href: 'species.html?id=cam-sanh', className: 'block', 'aria-label': 'Xem Cam sành Vĩnh Long' }, [
          el('div', { className: 'art g2 relative flex items-center justify-center' }, [
            el('span', { className: 'material-symbols-outlined', 'aria-hidden': 'true', style: 'font-size:1.15em;vertical-align:-0.2em', text: 'nutrition' }),
            el('span', { className: 'fg-tag', text: 'Cù lao' })
          ])
        ]),
        el('div', { className: 'p-lg flex flex-col gap-xs flex-1' }, [
          el('h3', { className: 'font-title text-title-lg text-on-surface' }, [
            el('a', { href: 'species.html?id=cam-sanh', className: 'hover:text-primary-strong', text: 'Cam sành Vĩnh Long' })
          ]),
          el('p', { className: 'font-body text-body-md italic text-on-surface-muted', text: 'Citrus reticulata' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', text: 'Cây có múi trọng điểm · Vĩnh Long, Cần Thơ (Hậu Giang cũ) · Nuôi kiến vàng phòng Greening' }),
          el('a', { href: 'species.html?id=cam-sanh', className: 'mt-auto pt-sm font-body text-label-lg text-primary-strong hover:underline', text: 'Xem hồ sơ loài →' })
        ])
      ]));
    }

    if (isPlants) {
      var tbody = main.querySelector('table tbody');
      if (tbody && Array.isArray(window.WIKI_IPM_PROTOCOLS)) {
        var existingRows = foldText(tbody.textContent);
        window.WIKI_IPM_PROTOCOLS.forEach(function (p) {
          var shortCrop = p.crop.split('(')[0].trim();
          if (existingRows.indexOf(foldText(shortCrop)) !== -1 && existingRows.indexOf(foldText(p.targetPest.split('(')[0].trim())) !== -1) return;
          tbody.appendChild(el('tr', { className: 'border-b border-outline' }, [
            el('td', { className: 'py-md pr-md font-body text-label-lg text-on-surface', text: p.crop }),
            el('td', { className: 'py-md pr-md font-body text-body-md text-on-surface-muted', text: p.targetPest + ' (' + p.threshold + ')' }),
            el('td', { className: 'py-md pr-md font-body text-body-md text-on-surface-muted', text: p.biological }),
            el('td', { className: 'py-md' }, [
              el('a', { className: 'text-primary-strong underline', href: 'ipm-advisor.html', text: 'Xem IPM' })
            ])
          ]));
        });
      }
    }

    // Bổ sung 3 bệnh quan trọng ĐBSCL trên diseases.html (Zero innerHTML)
    if (!isPlants && grid && foldText(grid.textContent).indexOf('greening') === -1) {
      [
        { id: 'greening', grp: 'cantrai', href: 'species.html?id=greening', icon: 'coronavirus', tag: 'Cam & quýt', name: 'Vàng lá Greening (HLB)', sci: 'Candidatus Liberibacter asiaticus', desc: 'Vi khuẩn mạch libe · Véc-tơ: Rầy chổng cánh · Phòng bằng giống sạch & kiến vàng' },
        { id: 'ray-nau-virus', grp: 'lua', href: 'species.html?id=ray-nau', icon: 'bug_report', tag: 'Virus lúa', name: 'Vàng lùn – Lùn xoắn lá', sci: 'RGSV / RRSV (truyền bởi Rầy nâu)', desc: 'Virus · Lúa lùn bụi, xoắn lá, lép trắng · Quản lý chặt mật số rầy nâu đầu vụ' },
        { id: 'xi-mu-sau-rieng', grp: 'cantrai', href: 'ipm-advisor.html', icon: 'forest', tag: 'Gốc sầu riêng', name: 'Xì mủ thối gốc sầu riêng', sci: 'Phytophthora palmivora', desc: 'Nấm đất · Chảy nhựa nâu thân gốc mùa mưa · Xử lý bằng Trichoderma & thoát nước' }
      ].forEach(function (d, idx) {
        grid.appendChild(el('article', {
          className: 'species-card taxon-card group bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col',
          'data-group': d.grp,
          'data-species-id': d.id
        }, [
          el('a', { href: d.href, className: 'block', 'aria-label': 'Xem ' + d.name }, [
            el('div', { className: 'art g' + ((idx % 4) + 1) + ' relative flex items-center justify-center' }, [
              el('span', { className: 'material-symbols-outlined', 'aria-hidden': 'true', style: 'font-size:1.15em;vertical-align:-0.2em', text: d.icon }),
              el('span', { className: 'fg-tag', text: d.tag })
            ])
          ]),
          el('div', { className: 'p-lg flex flex-col gap-xs flex-1' }, [
            el('h3', { className: 'font-title text-title-lg text-on-surface' }, [
              el('a', { href: d.href, className: 'hover:text-primary-strong', text: d.name })
            ]),
            el('p', { className: 'font-body text-body-md italic text-on-surface-muted', text: d.sci }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', text: d.desc }),
            el('a', { href: d.href, className: 'mt-auto pt-sm font-body text-label-lg text-primary-strong hover:underline', text: 'Xem chi tiết & IPM →' })
          ])
        ]));
      });
    }

    // Đánh dấu data-species-id cho các thẻ tĩnh hiện có
    if (grid) {
      grid.querySelectorAll('article.species-card').forEach(function (card) {
        if (!card.getAttribute('data-species-id')) {
          var firstLink = card.querySelector('a[href*="?id="]');
          var sid = extractIdFromHref(firstLink ? firstLink.getAttribute('href') : '');
          if (sid) card.setAttribute('data-species-id', sid);
        }
      });
    }

    // Thanh tìm kiếm, bộ đếm & nút xuất CSV
    var searchEl = document.getElementById(isPlants ? 'plants-search' : 'diseases-search');
    var countEl = document.getElementById(isPlants ? 'plants-count' : 'diseases-count');
    if (filterGroup && !searchEl) {
      searchEl = el('input', {
        type: 'search',
        id: isPlants ? 'plants-search' : 'diseases-search',
        placeholder: isPlants ? 'Tìm cây trồng, tên khoa học, địa bàn...' : 'Tìm bệnh hại, tác nhân, cây ký chủ...',
        className: 'px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-body-md text-on-surface'
      });
      countEl = el('span', {
        id: isPlants ? 'plants-count' : 'diseases-count',
        className: 'font-mono text-mono-sm text-on-surface-muted'
      });
      var csvBtn = el('button', {
        type: 'button',
        className: 'ui-press px-md py-xs min-h-11 rounded-full border border-outline bg-surface-card font-body text-label-lg text-primary-strong hover:border-primary transition-colors',
        text: 'Xuất CSV',
        onClick: function () {
          var rows = [isPlants ? ['TenCay', 'TenKhoaHoc', 'MoTa', 'Nhom'] : ['TenBenh', 'TacNhan', 'TrieuChungVaPhongTru', 'Nhom']];
          main.querySelectorAll('[data-group]:not([hidden])').forEach(function (c) {
            var h3 = c.querySelector('h3');
            var ps = c.querySelectorAll('p');
            rows.push([h3 ? h3.textContent.trim() : '', ps[0] ? ps[0].textContent.trim() : '', ps[1] ? ps[1].textContent.trim() : '', c.getAttribute('data-group') || '']);
          });
          var csv = '\uFEFF' + rows.map(function (r) {
            return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(',');
          }).join('\r\n');
          var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = el('a', { href: url, download: isPlants ? 'dbscl-cay-trong-thuc-vat.csv' : 'dbscl-benh-hai-cay-trong.csv' });
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 600);
        }
      });
      filterGroup.appendChild(searchEl);
      filterGroup.appendChild(countEl);
      filterGroup.appendChild(csvBtn);
    }

    function applyFilter() {
      var q = foldText(searchEl ? searchEl.value : '');
      var cards = main.querySelectorAll('.grid-auto-fit [data-group]');
      var visible = 0;
      var totalActive = 0;
      cards.forEach(function (c) {
        if (c.dataset.archived === '1') {
          c.hidden = true;
          return;
        }
        totalActive++;
        var okGrp = activeFilter === 'all' || (' ' + (c.getAttribute('data-group') || '') + ' ').indexOf(' ' + activeFilter + ' ') > -1;
        var okQ = !q || foldText(c.textContent).indexOf(q) !== -1;
        c.hidden = !(okGrp && okQ);
        if (!c.hidden) visible++;
      });
      if (countEl) countEl.textContent = visible + '/' + totalActive + (isPlants ? ' loài' : ' bệnh lý');
    }

    function syncStoreCards() {
      if (!grid || !window.WIKI_STORE || typeof window.WIKI_STORE.getVisibleSpecies !== 'function') {
        applyFilter();
        return;
      }

      var st = window.WIKI_STORE.getState();
      var archivedSet = Object.create(null);
      (st.speciesCatalog || []).forEach(function (item) {
        if (item && window.WIKI_STORE.isArchivedStatus(item.status)) archivedSet[item.id] = true;
      });

      var visibleAll = window.WIKI_STORE.getVisibleSpecies();
      var items = visibleAll.filter(function (sp) { return sp && sp.group === targetGroup; });
      var byId = Object.create(null);
      items.forEach(function (sp) { byId[sp.id] = sp; });

      // Xóa thẻ sinh động cũ để tái dựng sạch theo trạng thái hiện hành (BR-02)
      grid.querySelectorAll('article[data-store-dynamic="1"]').forEach(function (node) { node.remove(); });

      // Đánh dấu ẩn nếu thẻ tĩnh đã bị Lưu trữ hoặc cập nhật nút CRUD trên từng thẻ tĩnh
      var staticIds = Object.create(null);
      grid.querySelectorAll('article.species-card').forEach(function (card) {
        var sid = card.getAttribute('data-species-id') || '';
        if (sid) staticIds[sid] = true;
        if (sid && archivedSet[sid]) {
          card.dataset.archived = '1';
          card.hidden = true;
          return;
        }
        delete card.dataset.archived;

        var sp = byId[sid] || null;
        if (sp) {
          var h3Link = card.querySelector('h3 a');
          var ps = card.querySelectorAll('p');
          if (h3Link && sp.name) h3Link.textContent = sp.name;
          if (ps[0] && sp.latin) ps[0].textContent = sp.latin;
        }
        attachCrudActionsToCard(card, sid, sp);
      });

      // Chèn thêm thẻ mới được tạo/duyệt trong WIKI_STORE chưa có trong lưới tĩnh
      items.forEach(function (sp, idx) {
        if (staticIds[sp.id]) return;
        var grp = isPlants ? inferPlantFilterGroup(sp) : inferDiseaseFilterGroup(sp);
        var stLabel = window.WIKI_STORE.getStatusLabel(sp.status || 'DaDuyet');
        var href = (sp.kind === 'species' ? 'species.html' : detailPage) + '?id=' + encodeURIComponent(sp.id);
        var card = el('article', {
          className: 'species-card taxon-card group bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col',
          'data-group': grp,
          'data-species-id': sp.id,
          'data-store-dynamic': '1'
        }, [
          el('a', { href: href, className: 'block', 'aria-label': 'Xem ' + sp.name }, [
            el('div', { className: 'art g' + ((idx % 4) + 1) + ' relative flex items-center justify-center' }, [
              el('span', { className: 'material-symbols-outlined', 'aria-hidden': 'true', style: 'font-size:1.15em;vertical-align:-0.2em', text: isPlants ? 'eco' : 'coronavirus' }),
              el('span', { className: 'fg-tag', text: stLabel })
            ])
          ]),
          el('div', { className: 'p-lg flex flex-col gap-xs flex-1' }, [
            el('h3', { className: 'font-title text-title-lg text-on-surface' }, [
              el('a', { href: href, className: 'hover:text-primary-strong', text: sp.name })
            ]),
            el('p', { className: 'font-body text-body-md italic text-on-surface-muted', text: sp.latin }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', text: (sp.habitat || 'ĐBSCL') + (sp.desc ? ' · ' + sp.desc : '') }),
            el('a', { href: href, className: 'mt-auto pt-sm font-body text-label-lg text-primary-strong hover:underline', text: 'Xem chi tiết →' })
          ])
        ]);
        attachCrudActionsToCard(card, sp.id, sp);
        grid.insertBefore(card, grid.firstChild);
      });

      applyFilter();
    }

    function attachCrudActionsToCard(card, sid, sp) {
      var oldBar = card.querySelector('[data-crud-actions="1"]');
      if (oldBar) oldBar.remove();
      if (!sid || !canManageSpeciesEntity(sp)) return;

      var bodyBox = card.querySelector('.p-lg, .p-md') || card;
      var row = el('div', {
        'data-crud-actions': '1',
        className: 'mt-sm pt-sm border-t border-outline flex flex-wrap gap-xs items-center'
      }, [
        el('a', {
          href: 'species-edit.html?id=' + encodeURIComponent(sid) + tabHash,
          className: 'inline-flex items-center px-sm py-xs rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-on-surface',
          text: 'Sửa'
        }),
        el('button', {
          type: 'button',
          className: 'inline-flex items-center px-sm py-xs rounded border border-error/40 bg-surface hover:bg-error/10 font-body text-label-sm text-error',
          text: (sp && sp.status === 'Nhap') ? 'Xóa nháp' : 'Lưu trữ / Xóa',
          onClick: function () {
            if (!window.WIKI_STORE || typeof window.WIKI_STORE.deleteOrArchiveSpeciesEntity !== 'function') return;
            var res = window.WIKI_STORE.deleteOrArchiveSpeciesEntity(sid, !!(sp && sp.status === 'Nhap'));
            if (res && res.ok) {
              toast(res.deleted ? 'Đã xóa bản nháp' : 'Đã lưu trữ hồ sơ', (sp && sp.name) || sid);
              syncStoreCards();
            } else if (res && res.error) {
              toast('Không thể thao tác', res.error, true);
            }
          }
        })
      ]);
      bodyBox.appendChild(row);
    }

    var btns = main.querySelectorAll('[data-filter]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('filter-on'); });
        b.setAttribute('aria-pressed', 'true');
        b.classList.add('filter-on');
        activeFilter = b.getAttribute('data-filter') || 'all';
        applyFilter();
      });
    });
    if (searchEl) searchEl.addEventListener('input', applyFilter);

    main.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        main.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('filter-on'); });
        t.setAttribute('aria-pressed', 'true');
        t.classList.add('filter-on');
        var p = t.getAttribute('data-tab');
        main.querySelectorAll('[data-panel]').forEach(function (x) { x.hidden = x.getAttribute('data-panel') !== p; });
      });
    });

    window.addEventListener('wiki:storechange', syncStoreCards);
    window.addEventListener('wiki:rolechange', syncStoreCards);
    window.addEventListener('wiki:role-change', syncStoreCards);
    syncStoreCards();
  }

  // =========================================================================
  // Cầu nối window.WIKI_STORE cho explore.html, species.html, plants.html, diseases.html
  // =========================================================================
  function initScienceStoreBridge() {
    if (!window.WIKI_STORE) return;
    var path = (location.pathname || '').replace(/\\/g, '/');

    // 1. Trên species.html: gắn thanh Watchlist + Bộ sưu tập + Ghi chú nhanh theo ?id=
    if (path.indexOf('species.html') !== -1 && path.indexOf('species-') === -1) {
      var spId = new URLSearchParams(location.search).get('id') || 'ray-nau';
      var anchor = document.getElementById('sp-btn-qr') && document.getElementById('sp-btn-qr').parentElement;
      if (anchor && !document.getElementById('sp-store-watchlist')) {
        var wBtn = el('button', { type: 'button', id: 'sp-store-watchlist', className: 'ds-btn ds-btn-secondary ds-btn-sm' });
        var nBtn = el('button', {
          type: 'button',
          id: 'sp-store-note',
          className: 'ds-btn ds-btn-secondary ds-btn-sm',
          onClick: function () {
            var spList = (window.WIKI_STORE.getVisibleSpecies ? window.WIKI_STORE.getVisibleSpecies() : window.WIKI_SPECIES) || [];
            var sp = spList.find(function (s) { return s.id === spId; }) || { name: spId };
            window.WIKI_STORE.addFieldNote({
              speciesId: spId,
              title: 'Ghi chú thực địa · ' + sp.name,
              province: (sp.provinces && sp.provinces[0]) || 'Cần Thơ',
              note: 'Lưu nhanh từ trang Hồ sơ loài (' + sp.name + ').',
              isBookmark: true
            });
            toast('Đã lưu ghi chú vào WIKI_STORE', 'Xem trong trang Sổ tay thực địa (field-notebook.html).');
          }
        }, [iconNode('book', 15), el('span', { text: 'Lưu Sổ tay' })]);

        function syncSpWatch() {
          var on = window.WIKI_STORE.getState().watchlist.indexOf(spId) !== -1;
          clearNode(wBtn);
          wBtn.appendChild(iconNode('shield', 15));
          wBtn.appendChild(el('span', { text: on ? 'Đang theo dõi (Watchlist)' : 'Theo dõi loài' }));
        }
        wBtn.addEventListener('click', function () {
          var res = window.WIKI_STORE.toggleWatchlist(spId);
          if (res && res.ok) {
            var wlCnt = Array.isArray(res.watchlist) ? res.watchlist.length : 0;
            toast(res.added ? 'Đã thêm Watchlist' : 'Đã bỏ Watchlist', spId + ' (' + wlCnt + '/50)');
          } else if (res && res.error) toast('Thông báo', res.error, true);
          syncSpWatch();
        });
        anchor.appendChild(wBtn);
        anchor.appendChild(nBtn);
        window.addEventListener('wiki:storechange', syncSpWatch);
        syncSpWatch();
      }
    }

    // 2. Trên explore.html, plants.html, diseases.html: thêm thanh trạng thái WIKI_STORE + nút Watchlist nhanh
    if (path.indexOf('explore.html') !== -1 || path.indexOf('plants.html') !== -1 || path.indexOf('diseases.html') !== -1) {
      var mainEl = document.querySelector('main');
      if (mainEl && !document.getElementById('wiki-store-science-bar')) {
        var bar = el('section', {
          id: 'wiki-store-science-bar',
          className: 'max-w-[1360px] mx-auto px-4 sm:px-xl mt-md mb-md'
        });
        var inner = el('div', { className: 'ds-card flex flex-wrap items-center justify-between gap-3 py-3' });
        var infoWrap = el('div', { className: 'flex flex-wrap items-center gap-2' });
        var actWrap = el('div', { className: 'flex flex-wrap items-center gap-2' }, [
          el('a', { href: 'watchlist.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', text: 'Mở Watchlist' }),
          el('a', { href: 'observations.html', className: 'ds-btn ds-btn-sm', text: 'Quan sát thực địa SD-2' })
        ]);
        inner.appendChild(infoWrap);
        inner.appendChild(actWrap);
        bar.appendChild(inner);

        var firstSec = mainEl.querySelector('section');
        if (firstSec && firstSec.nextSibling) mainEl.insertBefore(bar, firstSec.nextSibling);
        else mainEl.insertBefore(bar, mainEl.firstChild);

        function refreshBar() {
          var st = window.WIKI_STORE.getState();
          var vis = window.WIKI_STORE.getVisibleObservations(getRole());
          clearNode(infoWrap);
          infoWrap.appendChild(iconNode('database', 16));
          infoWrap.appendChild(el('span', { className: 'ds-badge tabular-nums', text: 'Watchlist: ' + st.watchlist.length + '/50 loài' }));
          infoWrap.appendChild(el('span', { className: 'ds-badge ds-badge--accent tabular-nums', text: 'Quan sát khả dụng (' + getRole() + '): ' + vis.length }));
          infoWrap.appendChild(el('span', { className: 'ds-badge ds-badge--neutral tabular-nums', text: 'Sổ tay: ' + st.fieldNotes.length + ' ghi chú' }));
        }
        window.addEventListener('wiki:storechange', refreshBar);
        window.addEventListener('wiki:rolechange', refreshBar);
        refreshBar();
      }

      // Gắn Watchlist live (data-watch-btn) lên từng thẻ loài của plants.html / diseases.html (explore.html có handler riêng)
      if (path.indexOf('plants.html') !== -1 || path.indexOf('diseases.html') !== -1) {
        var cards = document.querySelectorAll('article.species-card');
        var spList = (window.WIKI_STORE.getVisibleSpecies ? window.WIKI_STORE.getVisibleSpecies() : window.WIKI_SPECIES) || [];
        function resolveCardSpeciesId(card, idx) {
          var explicit = card.getAttribute('data-species-id');
          if (explicit) return explicit;
          var titleEl = card.querySelector('h3, h2');
          var latinEl = card.querySelector('p.italic, .italic');
          var titleFold = foldText(titleEl ? titleEl.textContent : '');
          var latinFold = foldText(latinEl ? latinEl.textContent : '');
          var match = spList.find(function (s) {
            return (latinFold && foldText(s.latin) === latinFold) || (titleFold && foldText(s.name).indexOf(titleFold) !== -1);
          });
          if (match) return match.id;
          return spList[idx % Math.max(1, spList.length)] ? spList[idx % spList.length].id : ('sp-' + (idx + 1));
        }

        cards.forEach(function (card, idx) {
          var spId = resolveCardSpeciesId(card, idx);
          var btn = card.querySelector('[data-watch-btn]');
          if (!btn) {
            var bodyBox = card.querySelector('.p-lg, .p-md') || card;
            var row = el('div', { className: 'mt-xs flex flex-wrap items-center justify-between gap-2' });
            btn = el('button', {
              type: 'button',
              className: 'inline-flex items-center gap-xs px-sm py-xs rounded border border-outline bg-surface text-on-surface-muted hover:text-primary-strong hover:border-primary font-body text-label-sm transition-colors'
            });
            row.appendChild(btn);
            bodyBox.appendChild(row);
          }
          btn.setAttribute('data-watch-btn', spId);

          function paintWatchBtn() {
            var on = window.WIKI_STORE.getState().watchlist.indexOf(spId) !== -1;
            clearNode(btn);
            btn.appendChild(iconNode('shield', 14));
            btn.appendChild(el('span', { text: on ? 'Đã lưu Watchlist' : 'Lưu Watchlist' }));
            if (on) {
              btn.classList.add('border-primary', 'text-primary-strong');
            } else {
              btn.classList.remove('border-primary', 'text-primary-strong');
            }
          }
          if (!btn.dataset.watchBound) {
            btn.dataset.watchBound = '1';
            btn.addEventListener('click', function () {
              var res = window.WIKI_STORE.toggleWatchlist(spId);
              if (res && res.ok) {
                var wlCnt = Array.isArray(res.watchlist) ? res.watchlist.length : 0;
                toast(res.added ? 'Đã thêm Watchlist' : 'Đã bỏ Watchlist', spId + ' (' + wlCnt + '/50)');
              } else if (res && res.error) toast('Thông báo', res.error, true);
              paintWatchBtn();
            });
            window.addEventListener('wiki:storechange', paintWatchBtn);
          }
          paintWatchBtn();
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initIpmAdvisor();
    initRiceCalendar();
    initNaturalEnemies();
    initSalinityClimate();
    initDichotomousKey();
    initProvinceAtlas();
    initProtectedAreas();
    initPestRadar();
    initSpecimenScanner();
    initBiodiversityMetrics();
    initPlantsAndDiseasesCrud();
    initScienceStoreBridge();
  });
})();
