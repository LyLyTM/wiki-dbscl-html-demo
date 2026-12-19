// Tương tác động cho 11 trang cụm Tra cứu, Hồ sơ loài & Tri thức sinh học ĐBSCL
// Phụ thuộc: js/data.js, js/roles.js, js/manifest.js, js/rbac-shell.js
(function () {
  'use strict';

  var SAVED_KEY = 'wiki_saved_species_v1';
  var COMPARE_KEY = 'wiki_compare_ids_v1';

  // Bản đồ ảnh đại diện local cho các loài trong WIKI_SPECIES (Zero Base64, Zero external URL)
  var SPECIES_IMAGE_MAP = {
    'ray-nau': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png',
    'bo-xit-hoi': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png',
    'sau-cuon-la': '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_5.png',
    'sau-duc-than': '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_2.png',
    'chuon-chuon-kim': '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_6.png',
    'ong-ky-sinh': '../assets/stitch/p07_360_h_s_360_th_c_th_sinh_h_c_r_y_n_u_biosphere_wiki_bscl/image_3.png',
    'bo-rua': '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_3.png',
    'nhen-soi': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png',
    'sen-hong': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png',
    'lua-mua-noi': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_5.png',
    'tram': '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png',
    'duoc-doi': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_6.png',
    'dua-nuoc': '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_3.png',
    'luc-binh': '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_4.png',
    'dao-on': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_7.png',
    'bac-la-vi-khuan': '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png',
    'kho-van': '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_5.png',
    'than-vang': '../assets/stitch/p07_360_h_s_360_th_c_th_sinh_h_c_r_y_n_u_biosphere_wiki_bscl/image_5.png'
  };

  function getSpeciesImage(sp) {
    if (!sp) return '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png';
    if (SPECIES_IMAGE_MAP[sp.id]) return SPECIES_IMAGE_MAP[sp.id];
    if (sp.group === 'plant') return '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png';
    if (sp.group === 'disease') return '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_7.png';
    return '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png';
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getQueryParam(name) {
    try {
      var params = new URLSearchParams(window.location.search || '');
      return params.get(name) || '';
    } catch (_) {
      return '';
    }
  }

  function notify(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isErr);
    }
  }

  function copyText(text, label) {
    var val = String(text || '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () {
        notify('Đã sao chép ' + label, val.slice(0, 90) + (val.length > 90 ? '…' : ''));
      }).catch(function () {
        fallbackCopy(val, label);
      });
    } else {
      fallbackCopy(val, label);
    }
  }

  function fallbackCopy(val, label) {
    try {
      var ta = document.createElement('textarea');
      ta.value = val;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      notify('Đã sao chép ' + label, val.slice(0, 90) + (val.length > 90 ? '…' : ''));
    } catch (_) {
      notify('Không thể tự động sao chép', 'Vui lòng sao chép thủ công từ hộp thoại.', true);
    }
  }

  function downloadTextFile(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      notify('Đã tải xuống ' + filename, 'Tệp dữ liệu đã được xuất chuẩn UTF-8.');
    } catch (_) {
      notify('Lỗi xuất tệp', 'Trình duyệt không hỗ trợ tạo tệp tải về.', true);
    }
  }

  function getSavedIds() {
    try {
      var raw = localStorage.getItem(SAVED_KEY);
      var arr = raw ? JSON.parse(raw) : ['sen-hong'];
      return Array.isArray(arr) ? arr : ['sen-hong'];
    } catch (_) {
      return ['sen-hong'];
    }
  }

  function setSavedIds(ids) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(ids)); } catch (_) {}
  }

  function getCompareIds() {
    try {
      var raw = localStorage.getItem(COMPARE_KEY);
      var arr = raw ? JSON.parse(raw) : ['ray-nau', 'nhen-soi'];
      return (Array.isArray(arr) && arr.length) ? arr : ['ray-nau', 'nhen-soi'];
    } catch (_) {
      return ['ray-nau', 'nhen-soi'];
    }
  }

  function setCompareIds(ids) {
    try { localStorage.setItem(COMPARE_KEY, JSON.stringify(ids)); } catch (_) {}
  }

  function getSpeciesData() {
    return Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
  }

  function findSpeciesById(id) {
    var list = getSpeciesData();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || null;
  }

  function currentRoleId() {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.getCurrentRole === 'function') {
      return window.WIKI_SHELL.getCurrentRole();
    }
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    return 'guest';
  }

  function canViewExactGps() {
    var role = currentRoleId();
    if (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.hasFunctionPermission === 'function') {
      return window.WIKI_MANIFEST.hasFunctionPermission(role, 'F_VIEW_EXACT_GPS');
    }
    return role === 'expert' || role === 'admin' || role === 'director';
  }

  function canExportData() {
    var role = currentRoleId();
    if (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.hasFunctionPermission === 'function') {
      return window.WIKI_MANIFEST.hasFunctionPermission(role, 'F_EXPORT_DWC');
    }
    return role !== 'guest';
  }

  // =========================================================================
  // 1. P06 — DANH MỤC LOÀI (explore.html)
  // =========================================================================
  function initExplore() {
    var grid = document.getElementById('explore-grid');
    if (!grid) return;

    var allSpecies = getSpeciesData();
    var searchInput = document.getElementById('explore-search');
    var groupRadios = document.querySelectorAll('input[name="taxon-group"]');
    var roleChecks = document.querySelectorAll('[data-role-filter]');
    var habitatChecks = document.querySelectorAll('[data-habitat-filter]');
    var seasonChecks = document.querySelectorAll('[data-season-filter]');
    var provinceSelect = document.getElementById('province-select');
    var iucnBtns = document.querySelectorAll('#explore-iucn-group [data-iucn-filter]');
    var verifiedCheck = document.getElementById('explore-verified-only');
    var sortSelect = document.getElementById('explore-sort');
    var resetBtn = document.getElementById('explore-reset-btn');
    var emptyResetBtn = document.getElementById('explore-empty-reset');
    var viewBtns = document.querySelectorAll('[data-view-btn]');
    var mapPanel = document.getElementById('explore-map-panel');
    var tablePanel = document.getElementById('explore-table-panel');
    var emptyBox = document.getElementById('explore-empty');
    var countEl = document.getElementById('explore-count');
    var filterBadge = document.getElementById('explore-filter-badge');
    var pillsEl = document.getElementById('explore-active-pills');
    var pageInfoEl = document.getElementById('explore-page-info');
    var pageBtnsEl = document.getElementById('explore-page-buttons');
    var exportBtn = document.getElementById('explore-export-btn');

    // Bổ sung tùy chọn lọc nhóm "Động vật & Sách Đỏ" và đồng bộ số đếm động cho toàn bộ 36 loài
    if (groupRadios.length) {
      var lastRadio = groupRadios[groupRadios.length - 1];
      var lastLbl = lastRadio && lastRadio.closest('label');
      if (lastLbl && lastLbl.parentNode && !document.querySelector('input[name="taxon-group"][value="Động vật"]')) {
        var animalLbl = lastLbl.cloneNode(true);
        var animalInput = animalLbl.querySelector('input[name="taxon-group"]');
        if (animalInput) {
          animalInput.value = 'Động vật';
          animalInput.checked = false;
        }
        var innerLabel = animalLbl.querySelector('span > span');
        var countSpan = animalLbl.lastElementChild;
        if (innerLabel) innerLabel.textContent = 'Động vật & Sách Đỏ';
        if (countSpan && countSpan.tagName === 'SPAN') {
          countSpan.textContent = String(allSpecies.filter(function (s) { return s.group === 'animal'; }).length);
        }
        lastLbl.parentNode.appendChild(animalLbl);
        groupRadios = document.querySelectorAll('input[name="taxon-group"]');
      }
      var countByGroup = {
        all: allSpecies.length,
        'Côn trùng': allSpecies.filter(function (s) { return s.tag === 'Côn trùng' || s.tag === 'Thụ phấn'; }).length,
        'Thiên địch': allSpecies.filter(function (s) { return s.tag === 'Thiên địch'; }).length,
        'Thực vật': allSpecies.filter(function (s) { return s.tag === 'Thực vật'; }).length,
        'Bệnh lý': allSpecies.filter(function (s) { return s.tag === 'Bệnh lý'; }).length,
        'Động vật': allSpecies.filter(function (s) { return s.group === 'animal'; }).length
      };
      groupRadios.forEach(function (r) {
        var lbl = r.closest('label');
        var cnt = lbl && lbl.lastElementChild;
        if (cnt && cnt.tagName === 'SPAN' && typeof countByGroup[r.value] === 'number') {
          cnt.textContent = String(countByGroup[r.value]);
        }
      });
    }

    function computeResponsivePageSize() {
      var w = window.innerWidth || document.documentElement.clientWidth || 1024;
      return w >= 2200 ? 36 : (w >= 1440 ? 24 : 12);
    }

    var state = {
      query: getQueryParam('q') || '',
      group: getQueryParam('group') || 'all',
      roles: [],
      habitats: [],
      seasons: [],
      province: getQueryParam('province') || '',
      iucn: getQueryParam('iucn') || 'all',
      verifiedOnly: false,
      sort: 'popular',
      view: 'grid',
      page: 1,
      pageSize: computeResponsivePageSize()
    };

    var qHab = getQueryParam('habitat');
    if (qHab) state.habitats = [qHab];
    var qSeason = getQueryParam('season');
    if (qSeason) state.seasons = [qSeason];

    // Đồng bộ giao diện ban đầu theo query params
    if (searchInput && state.query) searchInput.value = state.query;
    if (provinceSelect && state.province) provinceSelect.value = state.province;
    groupRadios.forEach(function (r) {
      r.checked = (r.value === state.group);
    });
    habitatChecks.forEach(function (c) {
      c.checked = state.habitats.some(function (h) {
        return foldText(h).indexOf(foldText(c.dataset.habitatFilter)) !== -1 ||
          foldText(c.dataset.habitatFilter).indexOf(foldText(h)) !== -1;
      });
    });
    seasonChecks.forEach(function (c) {
      c.checked = state.seasons.indexOf(c.dataset.seasonFilter) !== -1;
    });

    function updateIucnButtons() {
      iucnBtns.forEach(function (b) {
        var val = b.dataset.iucnFilter;
        var active = val === state.iucn;
        if (active) {
          b.className = (val === 'CR' || val === 'EN' || val === 'VU')
            ? 'px-sm py-xs rounded border border-error bg-error text-on-error font-mono text-mono-sm'
            : 'px-sm py-xs rounded border border-primary bg-primary text-on-primary font-mono text-mono-sm';
        } else {
          b.className = (val === 'CR' || val === 'EN' || val === 'VU')
            ? 'px-sm py-xs rounded border border-outline bg-surface font-mono text-mono-sm text-error hover:border-error transition-colors'
            : 'px-sm py-xs rounded border border-outline bg-surface font-mono text-mono-sm text-on-surface-muted hover:border-primary transition-colors';
        }
      });
    }

    function updateGroupRadioStyles() {
      groupRadios.forEach(function (r) {
        var lbl = r.closest('label');
        if (!lbl) return;
        lbl.classList.toggle('bg-primary/10', r.checked);
        lbl.classList.toggle('hover:bg-surface', !r.checked);
      });
    }

    function getFilteredList() {
      var qFold = foldText(state.query);
      var filtered = allSpecies.filter(function (sp) {
        if (state.group !== 'all') {
          if (state.group === 'Côn trùng' && sp.tag !== 'Côn trùng' && sp.tag !== 'Thụ phấn') return false;
          if (state.group === 'Thiên địch' && sp.tag !== 'Thiên địch') return false;
          if (state.group === 'Thực vật' && sp.tag !== 'Thực vật') return false;
          if (state.group === 'Bệnh lý' && sp.tag !== 'Bệnh lý') return false;
          if (state.group === 'Động vật' && sp.group !== 'animal') return false;
        }
        if (qFold) {
          var hay = foldText(sp.name + ' ' + sp.latin + ' ' + sp.tag + ' ' + sp.habitat + ' ' + sp.role + ' ' + sp.provinces.join(' '));
          if (hay.indexOf(qFold) === -1) return false;
        }
        if (state.roles.length) {
          var rHay = foldText(sp.role + ' ' + sp.tag);
          var roleOk = state.roles.some(function (rf) { return rHay.indexOf(foldText(rf)) !== -1; });
          if (!roleOk) return false;
        }
        if (state.habitats.length) {
          var hHay = foldText(sp.habitat);
          var habOk = state.habitats.some(function (hf) { return hHay.indexOf(foldText(hf)) !== -1; });
          if (!habOk) return false;
        }
        if (state.seasons.length) {
          var sArr = Array.isArray(sp.seasons) ? sp.seasons : [];
          var seaOk = state.seasons.some(function (sf) {
            return sArr.indexOf(sf) !== -1 || sArr.indexOf('Quanh năm') !== -1;
          });
          if (!seaOk) return false;
        }
        if (state.province) {
          var pArr = Array.isArray(sp.provinces) ? sp.provinces : [];
          if (pArr.indexOf(state.province) === -1) return false;
        }
        if (state.iucn !== 'all') {
          var spIucn = (sp.iucn === '—' ? 'NE' : sp.iucn);
          if (spIucn !== state.iucn) return false;
        }
        if (state.verifiedOnly && !sp.featured) {
          return false;
        }
        return true;
      });

      filtered.sort(function (a, b) {
        if (state.sort === 'name') return a.name.localeCompare(b.name, 'vi');
        if (state.sort === 'records') return (b.records || 0) - (a.records || 0);
        if (state.sort === 'group') return a.tag.localeCompare(b.tag, 'vi');
        return ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)) || ((b.records || 0) - (a.records || 0));
      });

      return filtered;
    }

    function renderActivePills() {
      var pills = [];
      if (state.query) pills.push({ key: 'query', val: state.query, label: 'Từ khóa: ' + state.query });
      if (state.group !== 'all') pills.push({ key: 'group', val: state.group, label: state.group });
      state.roles.forEach(function (v) { pills.push({ key: 'role', val: v, label: v }); });
      state.habitats.forEach(function (v) { pills.push({ key: 'habitat', val: v, label: 'Sinh cảnh: ' + v }); });
      state.seasons.forEach(function (v) { pills.push({ key: 'season', val: v, label: 'Mùa: ' + v }); });
      if (state.province) pills.push({ key: 'province', val: state.province, label: state.province });
      if (state.iucn !== 'all') pills.push({ key: 'iucn', val: state.iucn, label: 'IUCN ' + state.iucn });
      if (state.verifiedOnly) pills.push({ key: 'verified', val: '1', label: 'Nổi bật / Đạt chuẩn' });

      if (filterBadge) filterBadge.textContent = pills.length + ' đang bật';
      if (!pillsEl) return;

      if (!pills.length) {
        pillsEl.innerHTML = '<span class="font-body text-label-sm text-on-surface-muted mr-xs">Đang lọc:</span>' +
          '<span class="font-body text-label-sm text-on-surface-muted">Tất cả loài đã kiểm duyệt (BR-02)</span>';
        return;
      }

      pillsEl.innerHTML = '<span class="font-body text-label-sm text-on-surface-muted mr-xs">Đang lọc:</span>' +
        pills.map(function (p) {
          return '<button type="button" data-clear-pill="' + escapeHtml(p.key) + '" data-clear-val="' + escapeHtml(p.val) + '" ' +
            'class="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary/10 border border-primary/30 font-body text-label-sm text-primary-strong hover:bg-primary/20">' +
            '<span>' + escapeHtml(p.label) + '</span><span aria-hidden="true">×</span></button>';
        }).join('');
    }

    function renderCompareTray() {
      var trayItems = document.getElementById('compare-tray-items');
      var goBtn = document.getElementById('compare-tray-go');
      var ids = getCompareIds();
      if (!trayItems) return;

      var chips = ids.map(function (id) {
        var sp = findSpeciesById(id);
        if (!sp) return '';
        return '<span class="inline-flex items-center gap-xs px-sm py-xs rounded bg-surface-card text-on-surface font-body text-label-sm">' +
          '<span>' + escapeHtml(sp.name) + '</span>' +
          '<button type="button" data-remove-compare="' + escapeHtml(sp.id) + '" aria-label="Bỏ ' + escapeHtml(sp.name) + '" class="inline-flex items-center text-on-surface-muted hover:text-error">' +
          '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">close</span></button></span>';
      }).join('');

      var slotHint = ids.length < 3
        ? '<span class="inline-flex items-center px-sm py-xs rounded border border-on-primary-strong/30 font-body text-label-sm text-on-primary-strong/80">+ Chọn tối đa 3 loài</span>'
        : '';

      trayItems.innerHTML = '<span class="font-body text-label-lg font-medium">Khay so sánh:</span>' + chips + slotHint;
      if (goBtn) {
        var a = ids[0] || 'ray-nau';
        var b = ids[1] || 'nhen-soi';
        goBtn.href = 'compare.html?a=' + encodeURIComponent(a) + '&b=' + encodeURIComponent(b);
        var lbl = goBtn.querySelector('span');
        if (lbl) lbl.textContent = 'So sánh ngay (' + ids.length + '/3)';
      }
    }

    function renderCards(list) {
      var total = list.length;
      var totalPages = Math.max(1, Math.ceil(total / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      var start = (state.page - 1) * state.pageSize;
      var pageItems = list.slice(start, start + state.pageSize);

      if (countEl) {
        var endIdx = Math.min(start + pageItems.length, total);
        countEl.innerHTML = total
          ? 'Hiển thị <span class="font-semibold">' + (start + 1) + '–' + endIdx + '</span> / <span class="font-semibold">' + total + '</span> loài ĐBSCL'
          : 'Không có loài phù hợp (0 / ' + allSpecies.length + ')';
      }

      if (emptyBox) emptyBox.hidden = total > 0;
      if (mapPanel) mapPanel.hidden = state.view !== 'map' || total === 0;
      if (tablePanel) tablePanel.hidden = state.view !== 'table' || total === 0;
      grid.hidden = (state.view !== 'grid' && state.view !== 'list') || total === 0;

      var saved = getSavedIds();
      var cmp = getCompareIds();

      if (state.view === 'grid' || state.view === 'list') {
        grid.className = state.view === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg items-stretch'
          : 'flex flex-col gap-md';

        grid.innerHTML = pageItems.map(function (sp, idx) {
          var isSaved = saved.indexOf(sp.id) !== -1;
          var isCmp = cmp.indexOf(sp.id) !== -1;
          var img = getSpeciesImage(sp);
          var codeStr = 'DBSCL-' + String(idx + start + 1).padStart(3, '0');
          var isHarmful = foldText(sp.role).indexOf('sau hai') !== -1 || sp.group === 'disease';
          var iucnCode = sp.iucn === '—' ? 'NE' : sp.iucn;
          var iucnTone = (iucnCode === 'VU' || iucnCode === 'EN' || iucnCode === 'CR')
            ? 'bg-error text-on-error'
            : 'bg-surface-card/95 border border-outline text-primary-strong';
          var badgeTone = isHarmful ? 'bg-error text-on-error' : 'bg-primary/10 text-primary-strong';

          if (state.view === 'list') {
            return '<article class="bg-surface-card border border-outline rounded-lg overflow-hidden flex flex-col sm:flex-row soft-card hover:border-primary transition-colors">' +
              '<a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="sm:w-56 aspect-[4/3] sm:aspect-auto shrink-0 overflow-hidden bg-surface block">' +
              '<img src="' + img + '" alt="' + escapeHtml(sp.name) + '" class="w-full h-full object-cover">' +
              '</a>' +
              '<div class="p-md flex flex-col gap-sm flex-1 justify-between">' +
              '<div class="flex flex-col gap-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-xs">' +
              '<div class="flex items-center gap-xs">' +
              '<span class="px-sm py-xs rounded-full ' + badgeTone + ' font-body text-label-sm font-medium">' + escapeHtml(sp.tag) + '</span>' +
              '<span class="px-sm py-xs rounded font-mono text-mono-sm ' + iucnTone + '">IUCN · ' + escapeHtml(iucnCode) + '</span>' +
              '</div>' +
              '<span class="font-mono text-mono-sm text-on-surface-muted tabular-nums">' + Number(sp.records || 0).toLocaleString('vi-VN') + ' quan sát</span>' +
              '</div>' +
              '<h3 class="font-body text-title-lg text-on-surface"><a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="hover:text-primary-strong">' + escapeHtml(sp.name) + '</a> <span class="font-headline italic text-body-md text-on-surface-muted font-normal">(' + escapeHtml(sp.latin) + ')</span></h3>' +
              '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(sp.desc) + '</p>' +
              '<p class="font-body text-label-sm text-on-surface-muted">Sinh cảnh: ' + escapeHtml(sp.habitat) + ' · Tỉnh: ' + escapeHtml((sp.provinces || []).join(', ')) + '</p>' +
              '</div>' +
              '<div class="pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-xs">' +
              '<div class="flex items-center gap-xs">' +
              '<a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-strong">Hồ sơ</a>' +
              '</div>' +
              '<div class="flex items-center gap-xs">' +
              '<button type="button" data-save-id="' + escapeHtml(sp.id) + '" class="inline-flex items-center gap-xs px-sm py-xs rounded border ' + (isSaved ? 'border-primary/30 bg-primary/10 text-primary-strong' : 'border-outline bg-surface text-on-surface-muted') + ' font-body text-label-sm">' +
              '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">' + (isSaved ? 'star' : 'star_outline') + '</span><span>' + (isSaved ? 'Đã lưu' : 'Lưu') + '</span></button>' +
              '<button type="button" data-compare-id="' + escapeHtml(sp.id) + '" class="inline-flex items-center gap-xs px-sm py-xs rounded border ' + (isCmp ? 'border-primary bg-primary text-on-primary' : 'border-outline bg-surface text-on-surface') + ' font-body text-label-sm">' +
              '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">' + (isCmp ? 'check' : 'add') + '</span><span>' + (isCmp ? 'Đang so sánh' : 'So sánh') + '</span></button>' +
              '</div></div></div></article>';
          }

          return '<article data-component-id="specimen-card" data-component-type="card" class="bg-surface-card border border-outline rounded-lg overflow-hidden flex flex-col h-full soft-card hover:border-primary transition-colors duration-state-change">' +
            '<a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="relative block aspect-[4/3] overflow-hidden bg-surface">' +
            '<img src="' + img + '" alt="' + escapeHtml(sp.name + ' ' + sp.latin) + '" class="w-full h-full object-cover">' +
            '<span class="absolute top-3 left-3 px-sm py-xs rounded bg-surface-card/95 border border-outline font-mono text-mono-sm text-on-surface">' + codeStr + '</span>' +
            '<span class="absolute top-3 right-3 px-sm py-xs rounded font-mono text-mono-sm ' + iucnTone + '">IUCN · ' + escapeHtml(iucnCode) + '</span>' +
            '</a>' +
            '<div class="p-md flex flex-col gap-sm flex-1">' +
            '<div class="flex items-center justify-between gap-xs">' +
            '<span class="px-sm py-xs rounded-full ' + badgeTone + ' font-body text-label-sm font-medium">' + escapeHtml(sp.tag) + '</span>' +
            '<span class="font-mono text-mono-sm text-on-surface-muted tabular-nums">' + Number(sp.records || 0).toLocaleString('vi-VN') + ' quan sát</span>' +
            '</div>' +
            '<div>' +
            '<h3 class="font-body text-title-lg text-on-surface"><a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="hover:text-primary-strong transition-colors">' + escapeHtml(sp.name) + '</a></h3>' +
            '<p class="font-headline italic text-body-md text-on-surface-muted">' + escapeHtml(sp.latin) + '</p>' +
            '</div>' +
            '<p class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(sp.habitat) + ' · ' + escapeHtml((sp.provinces || []).slice(0, 2).join(', ')) + '</p>' +
            '<div class="mt-auto pt-sm border-t border-outline flex items-center justify-between gap-xs">' +
            '<div class="flex items-center gap-xs">' +
            '<button type="button" data-save-id="' + escapeHtml(sp.id) + '" class="inline-flex items-center gap-xs px-sm py-xs rounded border ' + (isSaved ? 'border-primary/30 bg-primary/10 text-primary-strong' : 'border-outline bg-surface text-on-surface-muted hover:text-primary-strong hover:border-primary') + ' font-body text-label-sm transition-colors">' +
            '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">' + (isSaved ? 'star' : 'star_outline') + '</span>' +
            '<span>' + (isSaved ? 'Đã lưu' : 'Lưu') + '</span></button>' +
            '<a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="px-sm py-xs rounded border border-outline bg-surface text-on-surface hover:border-primary font-body text-label-sm" title="Mở hồ sơ">Hồ sơ</a>' +
            '</div>' +
            '<button type="button" data-compare-id="' + escapeHtml(sp.id) + '" class="inline-flex items-center gap-xs px-sm py-xs rounded border ' + (isCmp ? 'border-primary bg-primary text-on-primary' : 'border-outline bg-surface text-on-surface hover:border-primary hover:text-primary-strong') + ' font-body text-label-sm transition-colors">' +
            '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">' + (isCmp ? 'check' : 'add') + '</span>' +
            '<span>' + (isCmp ? 'Đang so sánh' : 'So sánh') + '</span></button>' +
            '</div></div></article>';
        }).join('');
      } else if (state.view === 'table' && tablePanel) {
        tablePanel.innerHTML = '<div class="overflow-x-auto"><table class="w-full text-left border-collapse">' +
          '<thead><tr class="bg-surface border-b border-outline font-body text-label-sm text-on-surface-muted">' +
          '<th class="px-md py-sm">Tên loài</th><th class="px-md py-sm">Tên khoa học</th><th class="px-md py-sm">Nhóm</th>' +
          '<th class="px-md py-sm">Sinh cảnh</th><th class="px-md py-sm">Tỉnh ĐBSCL</th><th class="px-md py-sm text-right">Quan sát</th><th class="px-md py-sm">Chi tiết</th></tr></thead>' +
          '<tbody class="divide-y divide-outline font-body text-body-md">' +
          pageItems.map(function (sp) {
            return '<tr class="hover:bg-surface/60">' +
              '<td class="px-md py-xs font-medium text-on-surface"><a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="hover:text-primary-strong">' + escapeHtml(sp.name) + '</a></td>' +
              '<td class="px-md py-xs font-headline italic text-on-surface-muted">' + escapeHtml(sp.latin) + '</td>' +
              '<td class="px-md py-xs font-mono text-mono-sm text-primary-strong">' + escapeHtml(sp.tag) + '</td>' +
              '<td class="px-md py-xs">' + escapeHtml(sp.habitat) + '</td>' +
              '<td class="px-md py-xs text-label-sm text-on-surface-muted">' + escapeHtml((sp.provinces || []).join(', ')) + '</td>' +
              '<td class="px-md py-xs text-right font-mono text-mono-sm tabular-nums">' + Number(sp.records || 0).toLocaleString('vi-VN') + '</td>' +
              '<td class="px-md py-xs"><a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="text-primary-strong hover:underline font-body text-label-sm">Hồ sơ →</a></td>' +
              '</tr>';
          }).join('') + '</tbody></table></div>';
      } else if (state.view === 'map' && mapPanel) {
        var provCounts = {};
        list.forEach(function (sp) {
          (sp.provinces || []).forEach(function (pv) {
            provCounts[pv] = (provCounts[pv] || 0) + 1;
          });
        });
        var provList = Object.keys(provCounts).sort(function (a, b) { return provCounts[b] - provCounts[a]; });
        mapPanel.innerHTML =
          '<div class="flex flex-wrap items-center justify-between gap-sm">' +
          '<div><h3 class="font-headline text-headline-md text-on-surface">Phân bố tập trung theo tỉnh ĐBSCL</h3>' +
          '<p class="font-body text-body-md text-on-surface-muted">Tổng hợp từ ' + total + ' loài khớp bộ lọc hiện tại</p></div>' +
          '<a href="map.html" class="px-md py-xs rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-strong">Mở bản đồ WGS84 đầy đủ →</a></div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm">' +
          provList.map(function (pv) {
            return '<button type="button" data-pick-province="' + escapeHtml(pv) + '" class="text-left p-md rounded border border-outline bg-surface hover:border-primary transition-colors">' +
              '<span class="font-body text-title-md text-on-surface block">' + escapeHtml(pv) + '</span>' +
              '<span class="font-mono text-mono-sm text-primary-strong tabular-nums">' + provCounts[pv] + ' loài ghi nhận</span>' +
              '</button>';
          }).join('') + '</div>';
      }

      // Phân trang
      if (pageInfoEl) pageInfoEl.textContent = 'Trang ' + state.page + ' / ' + totalPages;
      if (pageBtnsEl) {
        var btnsHtml = '<button type="button" data-page-step="-1" ' + (state.page <= 1 ? 'disabled ' : '') +
          'class="inline-flex items-center justify-center w-9 h-9 rounded border border-outline bg-surface text-on-surface-muted ' + (state.page <= 1 ? 'opacity-50' : 'hover:border-primary') + '" aria-label="Trang trước">' +
          '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_left</span></button>';
        for (var pg = 1; pg <= totalPages; pg++) {
          var isCur = pg === state.page;
          btnsHtml += '<button type="button" data-page-num="' + pg + '" ' + (isCur ? 'aria-current="page" ' : '') +
            'class="inline-flex items-center justify-center w-9 h-9 rounded ' +
            (isCur ? 'bg-primary text-on-primary' : 'border border-outline bg-surface-card text-on-surface hover:border-primary') +
            ' font-mono text-mono-md tabular-nums">' + pg + '</button>';
        }
        btnsHtml += '<button type="button" data-page-step="1" ' + (state.page >= totalPages ? 'disabled ' : '') +
          'class="inline-flex items-center justify-center w-9 h-9 rounded border border-outline bg-surface-card text-on-surface ' + (state.page >= totalPages ? 'opacity-50' : 'hover:border-primary') + '" aria-label="Trang sau">' +
          '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span></button>';
        pageBtnsEl.innerHTML = btnsHtml;
      }
    }

    function updateAll() {
      updateIucnButtons();
      updateGroupRadioStyles();
      renderActivePills();
      var list = getFilteredList();
      renderCards(list);
      renderCompareTray();
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        state.page = 1;
        updateAll();
      });
    }

    groupRadios.forEach(function (r) {
      r.addEventListener('change', function () {
        if (r.checked) {
          state.group = r.value;
          state.page = 1;
          updateAll();
        }
      });
    });

    roleChecks.forEach(function (c) {
      c.addEventListener('change', function () {
        state.roles = Array.prototype.slice.call(roleChecks).filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.roleFilter; });
        state.page = 1;
        updateAll();
      });
    });

    habitatChecks.forEach(function (c) {
      c.addEventListener('change', function () {
        state.habitats = Array.prototype.slice.call(habitatChecks).filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.habitatFilter; });
        state.page = 1;
        updateAll();
      });
    });

    seasonChecks.forEach(function (c) {
      c.addEventListener('change', function () {
        state.seasons = Array.prototype.slice.call(seasonChecks).filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.seasonFilter; });
        state.page = 1;
        updateAll();
      });
    });

    if (provinceSelect) {
      provinceSelect.addEventListener('change', function () {
        state.province = provinceSelect.value;
        state.page = 1;
        updateAll();
      });
    }

    iucnBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.iucn = b.dataset.iucnFilter;
        state.page = 1;
        updateAll();
      });
    });

    if (verifiedCheck) {
      verifiedCheck.addEventListener('change', function () {
        state.verifiedOnly = verifiedCheck.checked;
        state.page = 1;
        updateAll();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        state.page = 1;
        updateAll();
      });
    }

    viewBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = b.dataset.viewBtn;
        viewBtns.forEach(function (x) {
          var act = x === b;
          x.className = act
            ? 'inline-flex items-center gap-xs px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm'
            : 'inline-flex items-center gap-xs px-sm py-xs rounded text-on-surface-muted hover:text-on-surface font-body text-label-sm';
        });
        updateAll();
      });
    });

    function resetFilters() {
      state.query = '';
      state.group = 'all';
      state.roles = [];
      state.habitats = [];
      state.seasons = [];
      state.province = '';
      state.iucn = 'all';
      state.verifiedOnly = false;
      state.page = 1;
      if (searchInput) searchInput.value = '';
      groupRadios.forEach(function (r) { r.checked = r.value === 'all'; });
      roleChecks.forEach(function (c) { c.checked = false; });
      habitatChecks.forEach(function (c) { c.checked = false; });
      seasonChecks.forEach(function (c) { c.checked = false; });
      if (provinceSelect) provinceSelect.value = '';
      if (verifiedCheck) verifiedCheck.checked = false;
      updateAll();
    }

    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

    document.addEventListener('click', function (e) {
      var saveBtn = e.target.closest('[data-save-id]');
      if (saveBtn) {
        var id = saveBtn.dataset.saveId;
        var list = getSavedIds();
        var pos = list.indexOf(id);
        if (pos === -1) {
          list.push(id);
          notify('Đã lưu hồ sơ loài', 'Đã thêm vào danh sách theo dõi cá nhân.');
        } else {
          list.splice(pos, 1);
          notify('Đã bỏ lưu hồ sơ', 'Đã gỡ khỏi danh sách theo dõi.');
        }
        setSavedIds(list);
        updateAll();
        return;
      }

      var cmpBtn = e.target.closest('[data-compare-id]');
      if (cmpBtn) {
        var cid = cmpBtn.dataset.compareId;
        var cList = getCompareIds();
        var cPos = cList.indexOf(cid);
        if (cPos !== -1) {
          cList.splice(cPos, 1);
        } else if (cList.length >= 3) {
          cList.shift();
          cList.push(cid);
        } else {
          cList.push(cid);
        }
        setCompareIds(cList);
        updateAll();
        return;
      }

      var rmCmp = e.target.closest('[data-remove-compare]');
      if (rmCmp) {
        var rid = rmCmp.dataset.removeCompare;
        setCompareIds(getCompareIds().filter(function (x) { return x !== rid; }));
        updateAll();
        return;
      }

      if (e.target.closest('#compare-tray-clear')) {
        setCompareIds([]);
        updateAll();
        return;
      }

      var pillBtn = e.target.closest('[data-clear-pill]');
      if (pillBtn) {
        var key = pillBtn.dataset.clearPill;
        var val = pillBtn.dataset.clearVal;
        if (key === 'query') { state.query = ''; if (searchInput) searchInput.value = ''; }
        else if (key === 'group') { state.group = 'all'; groupRadios.forEach(function (r) { r.checked = r.value === 'all'; }); }
        else if (key === 'role') { state.roles = state.roles.filter(function (x) { return x !== val; }); roleChecks.forEach(function (c) { if (c.dataset.roleFilter === val) c.checked = false; }); }
        else if (key === 'habitat') { state.habitats = state.habitats.filter(function (x) { return x !== val; }); habitatChecks.forEach(function (c) { if (c.dataset.habitatFilter === val) c.checked = false; }); }
        else if (key === 'season') { state.seasons = state.seasons.filter(function (x) { return x !== val; }); seasonChecks.forEach(function (c) { if (c.dataset.seasonFilter === val) c.checked = false; }); }
        else if (key === 'province') { state.province = ''; if (provinceSelect) provinceSelect.value = ''; }
        else if (key === 'iucn') { state.iucn = 'all'; }
        else if (key === 'verified') { state.verifiedOnly = false; if (verifiedCheck) verifiedCheck.checked = false; }
        state.page = 1;
        updateAll();
        return;
      }

      var pickProv = e.target.closest('[data-pick-province]');
      if (pickProv) {
        state.province = pickProv.dataset.pickProvince;
        if (provinceSelect) provinceSelect.value = state.province;
        state.view = 'grid';
        viewBtns.forEach(function (x) {
          var act = x.dataset.viewBtn === 'grid';
          x.className = act
            ? 'inline-flex items-center gap-xs px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm'
            : 'inline-flex items-center gap-xs px-sm py-xs rounded text-on-surface-muted hover:text-on-surface font-body text-label-sm';
        });
        updateAll();
        return;
      }

      var pgNum = e.target.closest('[data-page-num]');
      if (pgNum) {
        state.page = Number(pgNum.dataset.pageNum) || 1;
        updateAll();
        return;
      }

      var pgStep = e.target.closest('[data-page-step]');
      if (pgStep) {
        state.page = Math.max(1, state.page + Number(pgStep.dataset.pageStep));
        updateAll();
      }
    });

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        if (!canExportData()) return;
        var rows = getFilteredList();
        var header = 'ID,TenTiengViet,TenKhoaHoc,Nhom,BoHo,SinhCanh,MuaVu,TinhDBSCL,IUCN,SoQuanSat\n';
        var body = rows.map(function (sp) {
          return [
            sp.id, sp.name, sp.latin, sp.tag, sp.order, sp.habitat,
            (sp.seasons || []).join('; '), (sp.provinces || []).join('; '), sp.iucn, sp.records
          ].map(function (cell) {
            return '"' + String(cell || '').replace(/"/g, '""') + '"';
          }).join(',');
        }).join('\n');
        downloadTextFile('danh-muc-loai-dbscl.csv', '\ufeff' + header + body, 'text/csv;charset=utf-8');
      });
    }

    var exploreResizeRaf = 0;
    window.addEventListener('resize', function () {
      if (exploreResizeRaf) return;
      exploreResizeRaf = window.requestAnimationFrame(function () {
        exploreResizeRaf = 0;
        var nextSize = computeResponsivePageSize();
        if (nextSize !== state.pageSize) {
          state.pageSize = nextSize;
          updateAll();
        }
      });
    }, { passive: true });

    updateAll();
  }

  // =========================================================================
  // 2. P07 — HỒ SƠ LOÀI CHI TIẾT (species.html)
  // =========================================================================
  function renderDossier(sp) {
    const $ = id => document.getElementById(id);
    const el = (tag, text) => {
      const node = document.createElement(tag);
      node.textContent = text;
      return node;
    };
    const url = encodeURIComponent(sp.id);
    const isHopper = sp.id === 'ray-nau';
    const geo = window.MEKONG;
    const areas = [...new Set(sp.provinces.map(geo.unit).filter(Boolean))];
    const provinceNames = areas.map(geo.label).join(' · ');
    const map = $('sp-map');
    $('sp-hero-code').textContent = $('sp-code-badge').textContent = sp.code;
    $('sp-lineage').textContent = [sp.order.split(' · ')[0],sp.family,sp.genus].join(' › ');
    for (const link of document.querySelectorAll('[data-batch2-crosslinks] a[href^="species-"]')) {
      link.search = '?id=' + url;
    }
    if (isHopper) {
      $('sp-web').innerHTML = WIKI_ART.knowledgeGraphSVG();
      const note = el('p','Chọn một loài trên sơ đồ để chuyển đến hồ sơ của loài đó.');
      note.className = 'chapter-note';
      $('sp-web').after(note);
      $('sp-code-badge').textContent += ' · GBIF 2048912';
    } else {
      // Only the rice planthopper has a full field monograph in the source material.
      const chapter = (id, title, text) => {
        const target = $('sec-' + id);
        target.className = 'ds-card dossier-block';
        target.dataset.chapter = title;
        target.replaceChildren(el('h2', title));
        if (text) target.append(el('p',text));
        return target;
      };
      const link = (panel, label, href) => {
        const a = el('a',label + ' →');
        a.href = href;
        panel.append(a);
      };
      $('sp-hero-thumbs').remove();
      $('sp-btn-slideshow').remove();
      const intro = chapter('overview','Định danh',sp.desc);
      intro.append(el('p',[sp.order,sp.family,sp.genus,sp.latin].join(' › ')));
      link(intro,'Đối chiếu phân loại','taxonomy.html');
      chapter('morphology','Đặc điểm nhận dạng',sp.morphology);
      const eco = chapter('ecology','Sinh thái',sp.ecology);
      const species = getSpeciesData();
      const related = chapter('related','Mối liên hệ trong hệ sinh thái');
      for (const edge of window.WIKI_KNOWLEDGE_GRAPH.edges) {
        if (![edge.source,edge.target].includes(sp.id)) continue;
        const other = species.find(s => s.id === (edge.source === sp.id ? edge.target : edge.source));
        if (!other) continue;
        link(related,other.name + ' · ' + edge.label,'species.html?id='+encodeURIComponent(other.id));
      }
      if (related.children.length === 1) {
        related.append(el('p','Chưa có liên kết trực tiếp trong đồ thị. Có thể tra cứu thêm theo sinh cảnh.'));
        link(related,sp.habitat,'advanced-search.html?habitat='+encodeURIComponent(sp.habitat));
      }
      if (sp.group === 'plant' && ['tram','lua-mua-noi','duoc-doi','sen-hong','dua-nuoc','luc-binh'].includes(sp.id))
        link(eco,'Chi tiết cây trồng','plant-detail.html?id='+url);
      if (sp.group === 'disease') link(eco,'Chi tiết bệnh','disease-detail.html?id='+url);
      const distribution = chapter('distribution','Phân bố và mùa ghi nhận',provinceNames);
      distribution.append(map);
      distribution.append(el('p',sp.seasons.join(' · ')));
      link(distribution,'Bản đồ phân bố','map.html?province='+encodeURIComponent(sp.provinces[0]));
      const contribute = $('sp-contrib-link');
      const observations = chapter('observations','Quan sát đã kiểm chứng');
      const isApprovedStatus = st => (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function')
        ? window.WIKI_STORE.isApprovedStatus(st)
        : /^(daduyet|đãduyệt|đã duyệt|approved)$/i.test(String(st || '').trim());
      const obsSource = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
        ? window.WIKI_STORE.getVisibleObservations()
        : (window.WIKI_OBSERVATIONS || []);
      const approved = obsSource.filter(o=>o.speciesId===sp.id && isApprovedStatus(o.status));
      for (const obs of approved) link(observations,obs.province+' · '+obs.observedAt.slice(0,10),'observation-detail.html?id='+encodeURIComponent(obs.id));
      if (!approved.length) observations.append(el('p','Chưa có quan sát chi tiết đã duyệt trong bộ mẫu.'));
      observations.append(contribute);
      const records = chapter('records','Tiêu bản');
      for (const item of window.WIKI_HERBARIUM.filter(r=>r.speciesId===sp.id && isApprovedStatus(r.status)))
        link(records,item.catalogNumber+' · '+item.institution,'herbarium-detail.html?id='+encodeURIComponent(item.id));
      if (records.children.length===1) records.append(el('p','Chưa có tiêu bản trong bộ mẫu.'));
      const refs = chapter('references','Tài liệu liên quan');
      for (const item of window.WIKI_EDITORIAL.filter(a=>isApprovedStatus(a.status) && a.relatedSpecies?.includes(sp.id)))
        link(refs,item.title,'article-detail.html?id='+encodeURIComponent(item.id));
      link(refs,'Tra cứu thư viện','references.html');
      chapter('meta','Siêu dữ liệu',[sp.code,sp.latin,'IUCN '+sp.iucn,sp.records.toLocaleString('vi-VN')+' bản ghi'].join(' · '));
      for (const id of ['keys','lifecycle','damage','enemies','ipm','ai']) $('sec-'+id).remove();
    }

    $('sp-spec-provinces').textContent = provinceNames;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.classList.add('mekong-map');
    svg.setAttribute('aria-label', 'Phân bố mẫu ' + sp.name + ' · ' + provinceNames);
    map.append(svg);
    geo.draw(svg, false, name => { location.href = 'map.html?province=' + encodeURIComponent(name); });
    svg.querySelectorAll('[data-area]').forEach(el => {
      el.classList.toggle('no-sample', !areas.includes(el.dataset.area));
    });

    const sections = Array.from(document.querySelectorAll('[data-chapter]'));
    const picker = $('sp-chapter');
    const view = $('sp-view-mode-btn');
    const pager = $('sp-pager');
    let single = false;
    let index = Math.max(0,sections.findIndex(s=>'#'+s.id === location.hash));
    sections.forEach((section,i)=>{
      picker.add(new Option((i+1)+'. '+section.dataset.chapter,section.id));
    });
    function sync() {
      picker.value = sections[index].id;
      $('sp-total').textContent = (index+1) + ' / ' + sections.length;
      view.setAttribute('aria-pressed',String(single));
      view.textContent = single ? 'Xem tất cả' : 'Xem từng mục';
      sections.forEach((section,i)=>section.hidden=single && index!==i);
      pager.hidden = !single;
      $('sp-prev').disabled = index===0;
      $('sp-next').disabled = index===sections.length-1;
    }
    function go(next) {
      if (!sections[next]) return;
      index = next;
      sync();
      const section = sections[index];
      try { history.replaceState(null,'','#'+section.id); } catch (_) {}
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start',behavior:'instant'});
    }
    picker.onchange = () => go(picker.selectedIndex);
    view.onclick = () => { single = !single; go(index); };
    $('sp-prev').onclick = () => go(index-1);
    $('sp-next').onclick = () => go(index+1);
    sync();
    if (location.hash.startsWith('#sec-') && location.hash !== '#sec-identity') {
      document.fonts.ready.then(()=>go(index));
    }
    let pending = false;
    window.addEventListener('scroll',()=>{
      if (single || pending) return;
      pending = true;
      requestAnimationFrame(()=>{
        pending = false;
        if (single) return;
        let current = 0;
        sections.forEach((section,i)=>{ if (section.getBoundingClientRect().top < 195) current=i; });
        if (index !== current) { index=current; sync(); }
      });
    },{passive:true});
  }

  function initSpecies() {
    var titleEl = document.getElementById('sp-title');
    if (!titleEl) return;

    var sp = findSpeciesById(getQueryParam('id') || 'ray-nau');
    if (!sp) return;

    document.title = 'Hồ sơ · ' + sp.name + ' (' + sp.latin + ') · Biosphere Wiki ĐBSCL';
    titleEl.textContent = sp.name;

    var setText = function (id, txt) {
      var el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    setText('sp-crumb-latin', sp.latin);
    setText('sp-latin', sp.latin);
    setText('sp-desc-lead', sp.desc);
    setText('sp-spec-order', sp.order);
    setText('sp-spec-role', sp.role);
    setText('sp-spec-habitat', sp.habitat);
    setText('sp-spec-season', (sp.seasons || []).join(' · '));
    setText('sp-spec-provinces', (sp.provinces || []).join(', '));
    setText('sp-spec-records', Number(sp.records || 0).toLocaleString('vi-VN') + ' hồ sơ');
    setText('sp-iucn-badge', 'IUCN: ' + (sp.iucn === '—' ? 'NE' : sp.iucn));
    setText('sp-tag-badge', sp.tag);
    setText('sp-overview-desc', sp.desc + ' Sinh cảnh đặc trưng: ' + sp.habitat + '. Mùa xuất hiện: ' + (sp.seasons || []).join(', ') + '.');
    setText('sp-morph-lead', sp.morphology);
    setText('sp-eco-lead', sp.ecology);

    var heroImg = document.getElementById('sp-hero-img');
    var spImg = getSpeciesImage(sp);
    if (heroImg) {
      heroImg.src = spImg;
      heroImg.alt = sp.name + ' ' + sp.latin;
    }

    var firstThumb = document.querySelector('#sp-hero-thumbs .sp-thumb');
    if (firstThumb) {
      firstThumb.dataset.thumbSrc = spImg;
      var tImg = firstThumb.querySelector('img');
      if (tImg) { tImg.src = spImg; tImg.alt = sp.name + ' · ' + sp.latin; }
    }

    var linkCmp = document.getElementById('sp-compare-link');
    if (linkCmp) {
      var partner = sp.id === 'ray-nau' ? 'nhen-soi' : 'ray-nau';
      linkCmp.href = 'compare.html?a=' + encodeURIComponent(sp.id) + '&b=' + encodeURIComponent(partner);
    }
    var linkEdit = document.getElementById('sp-edit-link');
    if (linkEdit) linkEdit.href = 'species-edit.html?id=' + encodeURIComponent(sp.id);
    var linkContrib = document.getElementById('sp-contrib-link');
    if (linkContrib) linkContrib.href = 'contribute.html?species=' + encodeURIComponent(sp.id);

    // Đổi ảnh thumbnail
    document.querySelectorAll('#sp-hero-thumbs .sp-thumb').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!heroImg) return;
        heroImg.src = btn.dataset.thumbSrc;
        heroImg.alt = btn.querySelector('img').alt;
        document.querySelectorAll('#sp-hero-thumbs .sp-thumb').forEach(function (x) {
          var act = x === btn;
          x.classList.toggle('border-2', act);
          x.classList.toggle('border-primary', act);
          x.classList.toggle('border', !act);
          x.classList.toggle('border-outline', !act);
          x.classList.toggle('opacity-80', !act);
        });
      });
    });

    renderDossier(sp);
    var exportBtn = document.getElementById('sp-export-dwc');
    exportBtn.addEventListener('click', function () {
      if (!canExportData()) return;
      var dwc = {
        '@context': 'https://rs.tdwg.org/dwc/terms/', taxonID: sp.code, scientificName: sp.latin,
        vernacularName: sp.name, order: sp.order, family: sp.family, genus: sp.genus,
        habitat: sp.habitat, distribution: sp.provinces, iucnStatus: sp.iucn, occurrenceCount: sp.records
      };
      downloadTextFile('dwc-' + sp.id + '.json', JSON.stringify(dwc, null, 2), 'application/json;charset=utf-8');
    });

    // Tab giai đoạn vòng đời trong Hình thái học
    var morphTbody = document.getElementById('sp-morph-tbody');
    var morphRowsByStage = {
      adult: [
        ['Đặc điểm nhận diện', sp.morphology, sp.tag],
        ['Phân loại Bộ – Họ', sp.order, 'Chuẩn Darwin Core'],
        ['Vai trò sinh thái', sp.role, sp.habitat],
        ['Mùa xuất hiện chính', (sp.seasons || []).join(', '), (sp.provinces || []).length + ' tỉnh ĐBSCL']
      ],
      nymph: [
        ['Giai đoạn non / chồi non', 'Phát triển ở tầng thân sát gốc hoặc sinh cảnh thủy sinh', '5 tuổi (nếu là côn trùng)'],
        ['Khả năng chống chịu', sp.ecology, 'Theo mùa ĐBSCL'],
        ['Chỉ thị nhận biết', 'Quan sát trực tiếp bằng kính lúp 10x ngoài ruộng', 'Mẫu kiểm chứng 4 mắt']
      ],
      egg: [
        ['Vị trí đẻ / phát tán', 'Mô bẹ lá, mặt nước hoặc trong đất phù sa ẩm', 'Tùy nhóm loài'],
        ['Chu kỳ sinh trưởng', 'Phụ thuộc nhiệt độ 26–30°C và ẩm độ ĐBSCL', 'Quanh năm / Theo vụ'],
        ['Lưu ý bảo tồn / IPM', sp.role, 'Theo dõi định kỳ']
      ],
      wing: [
        ['Biến dị hình thái', 'Phân hóa dạng thích nghi di cư hoặc bám trụ sinh cảnh', 'Theo mật độ quần thể'],
        ['Sinh cảnh ưu thế', sp.habitat, (sp.provinces || []).slice(0, 3).join(', ')],
        ['Tương tác sinh thái', sp.ecology, 'IUCN ' + (sp.iucn === '—' ? 'NE' : sp.iucn)]
      ]
    };

    function renderMorphStage(stage) {
      if (!morphTbody) return;
      var rows = morphRowsByStage[stage] || morphRowsByStage.adult;
      morphTbody.innerHTML = rows.map(function (r) {
        return '<tr>' +
          '<td class="px-md py-sm text-on-surface-muted font-medium">' + escapeHtml(r[0]) + '</td>' +
          '<td class="px-md py-sm text-on-surface">' + escapeHtml(r[1]) + '</td>' +
          '<td class="px-md py-sm font-mono text-mono-md text-primary-strong tabular-nums">' + escapeHtml(r[2]) + '</td>' +
          '</tr>';
      }).join('');
    }

    document.querySelectorAll('#sp-morph-tabs .sp-morph-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#sp-morph-tabs .sp-morph-tab').forEach(function (b) {
          var act = b === btn;
          b.setAttribute('aria-selected', String(act));
          b.className = act
            ? 'sp-morph-tab px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm'
            : 'sp-morph-tab px-sm py-xs rounded text-on-surface-muted hover:text-on-surface font-body text-label-sm';
        });
        renderMorphStage(btn.dataset.morphStage);
      });
    });
    renderMorphStage('adult');

    // Nút Lưu hồ sơ, Copy APA, Print, PDF, QR, Slideshow
    var saveBtn = document.getElementById('sp-save-btn');
    function syncSaveBtn() {
      if (!saveBtn) return;
      var saved = getSavedIds().indexOf(sp.id) !== -1;
      var ico = saveBtn.querySelector('.material-symbols-outlined');
      var txt = saveBtn.querySelector('span:last-child');
      if (ico) ico.textContent = saved ? 'star' : 'star_outline';
      if (txt) txt.textContent = saved ? 'Đã lưu hồ sơ' : 'Lưu hồ sơ';
    }
    if (saveBtn) {
      syncSaveBtn();
      saveBtn.addEventListener('click', function () {
        var list = getSavedIds();
        var idx = list.indexOf(sp.id);
        if (idx === -1) list.push(sp.id);
        else list.splice(idx, 1);
        setSavedIds(list);
        syncSaveBtn();
        notify(idx === -1 ? 'Đã lưu hồ sơ ' + sp.name : 'Đã bỏ lưu hồ sơ', 'Cập nhật danh sách theo dõi cá nhân.');
      });
    }

    var apaBtn = document.getElementById('sp-copy-apa-btn');
    if (apaBtn) {
      apaBtn.addEventListener('click', function () {
        var apa = 'Biosphere Wiki ĐBSCL. (2026). ' + sp.name + ' (' + sp.latin + '). Viện Nghiên cứu Sinh quyển Đồng bằng sông Cửu Long. Truy cập tại pages/species.html?id=' + sp.id;
        copyText(apa, 'trích dẫn APA');
      });
    }

    var printBtn = document.getElementById('sp-btn-print');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
    var pdfBtn = document.getElementById('sp-btn-pdf');
    if (pdfBtn) pdfBtn.addEventListener('click', function () {
      notify('Chuẩn bị xuất PDF', 'Chọn "Save as PDF" trong hộp thoại in của trình duyệt.');
      window.print();
    });
    var qrBtn = document.getElementById('sp-btn-qr');
    if (qrBtn) qrBtn.addEventListener('click', function () {
      copyText(window.location.href, 'liên kết hồ sơ');
    });
    var slideBtn = document.getElementById('sp-btn-slideshow');
    if (slideBtn) slideBtn.addEventListener('click', function () {
      var thumbs = Array.prototype.slice.call(document.querySelectorAll('#sp-hero-thumbs .sp-thumb'));
      if (!thumbs.length || !heroImg) return;
      var curIdx = thumbs.findIndex(function (t) { return heroImg.src.indexOf(t.dataset.thumbSrc.replace('../', '')) !== -1; });
      var nextThumb = thumbs[(curIdx + 1) % thumbs.length];
      nextThumb.click();
      notify('Trình chiếu ảnh tiêu bản', 'Đang chuyển sang ảnh tiêu bản tiếp theo.');
    });
  }

  // =========================================================================
  // 4. P18 — SO SÁNH LOÀI SONG SONG (compare.html)
  // =========================================================================
  function initCompare() {
    var selA = document.getElementById('compare-select-a');
    var selB = document.getElementById('compare-select-b');
    var thead = document.getElementById('compare-thead');
    var tbody = document.getElementById('compare-tbody');
    if (!selA || !selB || !thead || !tbody) return;

    var species = getSpeciesData();
    if (!species.length) return;

    var savedCmp = getCompareIds();
    var idA = getQueryParam('a') || savedCmp[0] || 'ray-nau';
    var idB = getQueryParam('b') || savedCmp[1] || 'nhen-soi';
    if (!findSpeciesById(idA)) idA = species[0].id;
    if (!findSpeciesById(idB)) idB = (species[1] || species[0]).id;

    var optionsHtml = species.map(function (sp) {
      return '<option value="' + escapeHtml(sp.id) + '">' + escapeHtml(sp.name + ' (' + sp.latin + ') — ' + sp.tag) + '</option>';
    }).join('');
    selA.innerHTML = optionsHtml;
    selB.innerHTML = optionsHtml;
    selA.value = idA;
    selB.value = idB;

    var diffOnlyCheck = document.getElementById('compare-diff-only');
    var swapBtn = document.getElementById('compare-swap-btn');

    function renderComparison() {
      var a = findSpeciesById(selA.value);
      var b = findSpeciesById(selB.value);
      if (!a || !b) return;

      setCompareIds([a.id, b.id]);
      try {
        var nextUrl = window.location.pathname + '?a=' + encodeURIComponent(a.id) + '&b=' + encodeURIComponent(b.id);
        window.history.replaceState(null, '', nextUrl);
      } catch (_) {}

      thead.innerHTML =
        '<tr class="bg-surface border-b border-outline">' +
        '<th class="p-lg w-[220px] font-body text-label-lg text-on-surface-muted align-bottom">Tiêu chí đối chiếu</th>' +
        '<th class="p-lg border-l border-outline">' +
        '<div class="flex items-center gap-sm">' +
        '<img src="' + getSpeciesImage(a) + '" alt="' + escapeHtml(a.name) + '" class="w-14 h-14 rounded object-cover border border-primary shrink-0">' +
        '<div><span class="font-headline text-title-lg text-on-surface block">' + escapeHtml(a.name) + '</span>' +
        '<span class="font-headline italic text-label-sm text-primary-strong">' + escapeHtml(a.latin) + '</span></div></div></th>' +
        '<th class="p-lg border-l border-outline">' +
        '<div class="flex items-center gap-sm">' +
        '<img src="' + getSpeciesImage(b) + '" alt="' + escapeHtml(b.name) + '" class="w-14 h-14 rounded object-cover border border-outline shrink-0">' +
        '<div><span class="font-headline text-title-lg text-on-surface block">' + escapeHtml(b.name) + '</span>' +
        '<span class="font-headline italic text-label-sm text-on-surface-muted">' + escapeHtml(b.latin) + '</span></div></div></th>' +
        '</tr>';

      var rows = [
        { label: 'Nhóm sinh học', va: a.tag, vb: b.tag, mono: false },
        { label: 'Bộ · Nhánh phân loại', va: a.order, vb: b.order, mono: true },
        { label: 'Mức bảo tồn IUCN', va: a.iucn === '—' ? 'Chưa đánh giá (NE)' : a.iucn, vb: b.iucn === '—' ? 'Chưa đánh giá (NE)' : b.iucn, mono: true },
        { label: 'Vai trò sinh thái', va: a.role, vb: b.role, mono: false },
        { label: 'Môi trường sống', va: a.habitat, vb: b.habitat, mono: false },
        { label: 'Mùa vụ xuất hiện', va: (a.seasons || []).join(' · '), vb: (b.seasons || []).join(' · '), mono: false },
        { label: 'Phân bố tỉnh ĐBSCL', va: (a.provinces || []).join(', '), vb: (b.provinces || []).join(', '), mono: false },
        { label: 'Hình thái nhận diện', va: a.morphology, vb: b.morphology, mono: false },
        { label: 'Sinh thái & Tập tính', va: a.ecology, vb: b.ecology, mono: false },
        { label: 'Số hồ sơ đã kiểm duyệt', va: Number(a.records || 0).toLocaleString('vi-VN') + ' quan sát', vb: Number(b.records || 0).toLocaleString('vi-VN') + ' quan sát', mono: true }
      ];

      var onlyDiff = diffOnlyCheck && diffOnlyCheck.checked;
      var bodyHtml = rows.filter(function (r) {
        return !onlyDiff || r.va !== r.vb;
      }).map(function (r) {
        var diff = r.va !== r.vb;
        var cls = r.mono ? 'font-mono text-mono-sm' : 'font-body text-body-md';
        return '<tr' + (diff ? '' : ' class="opacity-85"') + '>' +
          '<td class="p-md font-medium text-on-surface bg-surface/50">' + escapeHtml(r.label) +
          (diff ? ' <span class="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-primary" title="Khác biệt"></span>' : '') + '</td>' +
          '<td class="p-md border-l border-outline ' + cls + (diff ? ' text-primary-strong font-medium' : '') + '">' + escapeHtml(r.va) + '</td>' +
          '<td class="p-md border-l border-outline ' + cls + '">' + escapeHtml(r.vb) + '</td>' +
          '</tr>';
      }).join('');

      bodyHtml += '<tr>' +
        '<td class="p-md font-medium text-on-surface bg-surface/50">Hồ sơ chi tiết</td>' +
        '<td class="p-md border-l border-outline"><div class="flex flex-wrap gap-sm">' +
        '<a href="species.html?id=' + encodeURIComponent(a.id) + '" class="text-primary-strong font-medium hover:underline">Hồ sơ →</a></div></td>' +
        '<td class="p-md border-l border-outline"><div class="flex flex-wrap gap-sm">' +
        '<a href="species.html?id=' + encodeURIComponent(b.id) + '" class="text-primary-strong font-medium hover:underline">Hồ sơ →</a></div></td>' +
        '</tr>';

      tbody.innerHTML = bodyHtml;
    }

    selA.addEventListener('change', renderComparison);
    selB.addEventListener('change', renderComparison);
    if (diffOnlyCheck) diffOnlyCheck.addEventListener('change', renderComparison);
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        var tmp = selA.value;
        selA.value = selB.value;
        selB.value = tmp;
        renderComparison();
      });
    }

    renderComparison();
  }

  // =========================================================================
  // 5. P08 — CÂY PHÂN LOẠI HỌC & SIÊU DỮ LIỆU (taxonomy.html)
  // =========================================================================
  function initTaxonomy() {
    if (document.documentElement.dataset.taxonomyStudio === '2') return;
    var zoomContainer = document.getElementById('mindmap-zoom-container');
    if (!zoomContainer) return;

    var TAXON_DATA = {
      'DBSCL-TX-00142': { sci: 'Nilaparvata lugens (Stål, 1854)', cls: 'Animalia | Arthropoda | Insecta | Hemiptera | Delphacidae', gbif: '2048912', code: 'ICZN', label: 'Nilaparvata lugens', slug: 'ray-nau', branch: 'animalia' },
      'DBSCL-TX-00143': { sci: 'Nilaparvata bakeri (Muir, 1917)', cls: 'Animalia | Arthropoda | Insecta | Hemiptera | Delphacidae', gbif: '2048918', code: 'ICZN', label: 'Nilaparvata bakeri', slug: 'ray-nau', branch: 'animalia' },
      'DBSCL-TX-00148': { sci: 'Sogatella furcifera (Horváth, 1899)', cls: 'Animalia | Arthropoda | Insecta | Hemiptera | Delphacidae', gbif: '2049104', code: 'ICZN', label: 'Sogatella furcifera', slug: 'ray-nau', branch: 'animalia' },
      'DBSCL-TX-00195': { sci: 'Pardosa pseudoannulata (Bösenberg & Strand, 1906)', cls: 'Animalia | Arthropoda | Arachnida | Araneae | Lycosidae', gbif: '2146247', code: 'ICZN', label: 'Pardosa pseudoannulata', slug: 'nhen-soi', branch: 'animalia' },
      'DBSCL-TX-00215': { sci: 'Pangasianodon gigas (Chevey, 1931)', cls: 'Animalia | Chordata | Actinopterygii | Siluriformes | Pangasiidae', gbif: '2341016', code: 'ICZN', label: 'Pangasianodon gigas', slug: 'ray-nau', branch: 'animalia' },
      'DBSCL-TX-00018': { sci: 'Grus antigone sharpii (Blanford, 1895)', cls: 'Animalia | Chordata | Aves | Gruiformes | Gruidae', gbif: '2474953', code: 'ICZN', label: 'Grus antigone', slug: 'sen-hong', branch: 'animalia' },
      'DBSCL-TX-00084': { sci: 'Melaleuca cajuputi (Powell, 1809)', cls: 'Plantae | Tracheophyta | Magnoliopsida | Myrtales | Myrtaceae', gbif: '5415688', code: 'ICN', label: 'Melaleuca cajuputi', slug: 'tram', branch: 'plantae' },
      'DBSCL-TX-00288': { sci: 'Nelumbo nucifera (Gaertn., 1788)', cls: 'Plantae | Tracheophyta | Magnoliopsida | Proteales | Nelumbonaceae', gbif: '2882449', code: 'ICN', label: 'Nelumbo nucifera', slug: 'sen-hong', branch: 'plantae' },
      'DBSCL-TX-00309': { sci: 'Rhizophora apiculata (Blume, 1827)', cls: 'Plantae | Tracheophyta | Magnoliopsida | Malpighiales | Rhizophoraceae', gbif: '3086521', code: 'ICN', label: 'Rhizophora apiculata', slug: 'duoc-doi', branch: 'plantae' },
      'DBSCL-TX-00350': { sci: 'Oryza sativa (L., 1753)', cls: 'Plantae | Tracheophyta | Liliopsida | Poales | Poaceae', gbif: '2703459', code: 'ICN', label: 'Oryza sativa', slug: 'lua-mua-noi', branch: 'plantae' },
      'DBSCL-TX-00412': { sci: 'Pyricularia oryzae (Cavara, 1892)', cls: 'Fungi | Ascomycota | Sordariomycetes | Magnaporthales | Magnaporthaceae', gbif: '2563401', code: 'ICN', label: 'Pyricularia oryzae', slug: 'dao-on', branch: 'fungi' },
      'DBSCL-TX-00418': { sci: 'Ustilaginoidea virens ((Cooke) Takah., 1896)', cls: 'Fungi | Ascomycota | Sordariomycetes | Hypocreales | Clavicipitaceae', gbif: '2561882', code: 'ICN', label: 'Ustilaginoidea virens', slug: 'than-vang', branch: 'fungi' },
      'DBSCL-TX-00425': { sci: 'Rhizoctonia solani (J.G. Kühn, 1858)', cls: 'Fungi | Basidiomycota | Agaricomycetes | Cantharellales | Ceratobasidiaceae', gbif: '2554810', code: 'ICN', label: 'Rhizoctonia solani', slug: 'kho-van', branch: 'fungi' }
    };

    var BRANCH_DEFAULTS = {
      animalia: 'DBSCL-TX-00142',
      plantae: 'DBSCL-TX-00084',
      fungi: 'DBSCL-TX-00412'
    };

    function switchBranchTab(target) {
      document.querySelectorAll('.branch-tab').forEach(function (b) {
        var active = b.getAttribute('data-branch-tab') === target;
        b.setAttribute('aria-selected', String(active));
        b.className = active
          ? 'branch-tab px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm font-medium transition-colors'
          : 'branch-tab px-sm py-xs rounded bg-surface-card border border-outline text-on-surface-muted hover:text-on-surface font-body text-label-sm transition-colors';
      });
      document.querySelectorAll('.branch-panel').forEach(function (p) {
        p.hidden = p.id !== 'branch-' + target;
      });
    }

    function selectTaxon(id) {
      var data = TAXON_DATA[id];
      if (!data) return;
      switchBranchTab(data.branch);

      var setEl = function (elId, txt) {
        var el = document.getElementById(elId);
        if (el) el.textContent = txt;
      };
      setEl('dwc-taxon-id', id);
      setEl('dwc-sci-name', data.sci);
      setEl('dwc-classification', data.cls);
      setEl('dwc-gbif', data.gbif);
      setEl('dwc-code', data.code);
      setEl('active-lineage-badge', 'Nhánh đang chọn: ' + data.label);

      var dwcLink = document.getElementById('dwc-species-link');
      if (dwcLink) dwcLink.href = 'species.html?id=' + encodeURIComponent(data.slug || 'ray-nau');

      document.querySelectorAll('.taxon-node').forEach(function (node) {
        var isSel = node.getAttribute('data-taxon') === id;
        node.classList.toggle('bg-primary', isSel);
        node.classList.toggle('text-on-primary', isSel);
        node.classList.toggle('bg-surface-card', !isSel);
      });
      document.querySelectorAll('.tree-leaf-btn').forEach(function (btn) {
        var isSel = btn.dataset.taxonId === id;
        btn.classList.toggle('bg-primary', isSel);
        btn.classList.toggle('text-on-primary', isSel);
      });
    }

    document.querySelectorAll('.branch-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-branch-tab');
        switchBranchTab(target);
        selectTaxon(BRANCH_DEFAULTS[target]);
      });
    });

    document.querySelectorAll('.taxon-node').forEach(function (node) {
      node.addEventListener('click', function () {
        selectTaxon(node.getAttribute('data-taxon'));
      });
    });

    // Dựng cây phân cấp đóng/mở nhánh tương tác (Animalia / Plantae / Fungi)
    var treeWrap = document.getElementById('taxonomy-tree-wrap');
    var TREE_DATA = [
      {
        kingdom: 'Animalia (Giới Động vật)',
        branch: 'animalia',
        phyla: [
          {
            name: 'Arthropoda (Ngành Chân khớp)',
            orders: [
              {
                name: 'Hemiptera · Delphacidae (Bộ Cánh nửa · Họ Rầy)',
                leaves: [
                  { id: 'DBSCL-TX-00142', name: 'Rầy nâu', sci: 'Nilaparvata lugens' },
                  { id: 'DBSCL-TX-00143', name: 'Rầy nâu hại cỏ', sci: 'Nilaparvata bakeri' },
                  { id: 'DBSCL-TX-00148', name: 'Rầy lưng trắng', sci: 'Sogatella furcifera' }
                ]
              },
              {
                name: 'Araneae · Lycosidae (Bộ Nhện · Họ Nhện sói)',
                leaves: [
                  { id: 'DBSCL-TX-00195', name: 'Nhện sói', sci: 'Pardosa pseudoannulata' }
                ]
              }
            ]
          },
          {
            name: 'Chordata (Ngành Dây sống)',
            orders: [
              {
                name: 'Siluriformes & Gruiformes',
                leaves: [
                  { id: 'DBSCL-TX-00215', name: 'Cá tra dầu', sci: 'Pangasianodon gigas' },
                  { id: 'DBSCL-TX-00018', name: 'Sếu đầu đỏ', sci: 'Grus antigone sharpii' }
                ]
              }
            ]
          }
        ]
      },
      {
        kingdom: 'Plantae (Giới Thực vật)',
        branch: 'plantae',
        phyla: [
          {
            name: 'Tracheophyta (Ngành Thực vật có mạch)',
            orders: [
              {
                name: 'Myrtales · Proteales · Malpighiales · Poales',
                leaves: [
                  { id: 'DBSCL-TX-00084', name: 'Tràm gió', sci: 'Melaleuca cajuputi' },
                  { id: 'DBSCL-TX-00288', name: 'Sen hồng', sci: 'Nelumbo nucifera' },
                  { id: 'DBSCL-TX-00309', name: 'Đước đôi', sci: 'Rhizophora apiculata' },
                  { id: 'DBSCL-TX-00350', name: 'Lúa mùa nổi', sci: 'Oryza sativa' }
                ]
              }
            ]
          }
        ]
      },
      {
        kingdom: 'Fungi (Giới Nấm & Bệnh lý)',
        branch: 'fungi',
        phyla: [
          {
            name: 'Ascomycota & Basidiomycota',
            orders: [
              {
                name: 'Magnaporthales · Hypocreales · Cantharellales',
                leaves: [
                  { id: 'DBSCL-TX-00412', name: 'Bệnh đạo ôn', sci: 'Pyricularia oryzae' },
                  { id: 'DBSCL-TX-00418', name: 'Bệnh than vàng', sci: 'Ustilaginoidea virens' },
                  { id: 'DBSCL-TX-00425', name: 'Bệnh khô vằn', sci: 'Rhizoctonia solani' }
                ]
              }
            ]
          }
        ]
      }
    ];

    if (treeWrap) {
      treeWrap.innerHTML = '<div class="grid grid-cols-1 lg:grid-cols-3 gap-md">' +
        TREE_DATA.map(function (kg, kIdx) {
          return '<details class="tax-branch-group bg-surface-card border border-outline rounded-lg p-sm" ' + (kIdx === 0 ? 'open' : '') + '>' +
            '<summary class="cursor-pointer font-body text-label-lg text-primary-strong font-medium select-none flex items-center justify-between gap-xs">' +
            '<span>' + escapeHtml(kg.kingdom) + '</span><span class="font-mono text-mono-sm text-on-surface-muted">Đóng/Mở</span></summary>' +
            '<div class="mt-sm flex flex-col gap-xs pl-sm border-l border-outline">' +
            kg.phyla.map(function (ph) {
              return '<details class="tax-branch-group" open>' +
                '<summary class="cursor-pointer font-body text-label-sm text-on-surface font-medium py-xs select-none">' + escapeHtml(ph.name) + '</summary>' +
                '<div class="flex flex-col gap-xs pl-sm border-l border-outline">' +
                ph.orders.map(function (ord) {
                  return '<details class="tax-branch-group" open>' +
                    '<summary class="cursor-pointer font-body text-label-sm text-on-surface-muted py-xs select-none">' + escapeHtml(ord.name) + '</summary>' +
                    '<div class="flex flex-col gap-xs pl-sm pt-xs">' +
                    ord.leaves.map(function (lf) {
                      return '<button type="button" data-taxon-id="' + lf.id + '" data-search="' + escapeHtml(foldText(lf.id + ' ' + lf.name + ' ' + lf.sci)) + '" ' +
                        'class="tree-leaf-btn text-left px-sm py-xs rounded border border-outline bg-surface hover:border-primary font-body text-label-sm transition-colors">' +
                        '<span class="font-medium">' + escapeHtml(lf.name) + '</span> · <em class="font-headline">' + escapeHtml(lf.sci) + '</em>' +
                        ' <span class="font-mono text-mono-sm opacity-75">(' + lf.id + ')</span></button>';
                    }).join('') +
                    '</div></details>';
                }).join('') +
                '</div></details>';
            }).join('') +
            '</div></details>';
        }).join('') +
        '</div>';

      treeWrap.addEventListener('click', function (e) {
        var leaf = e.target.closest('.tree-leaf-btn');
        if (leaf) {
          selectTaxon(leaf.dataset.taxonId);
        }
      });
    }

    var expandAllBtn = document.getElementById('tax-tree-expand-all');
    var collapseAllBtn = document.getElementById('tax-tree-collapse-all');
    if (expandAllBtn && treeWrap) {
      expandAllBtn.addEventListener('click', function () {
        treeWrap.querySelectorAll('details.tax-branch-group').forEach(function (d) { d.open = true; });
      });
    }
    if (collapseAllBtn && treeWrap) {
      collapseAllBtn.addEventListener('click', function () {
        treeWrap.querySelectorAll('details.tax-branch-group').forEach(function (d) { d.open = false; });
      });
    }

    // Zoom
    var zoom = 100;
    var zoomLabel = document.getElementById('zoom-label');
    var zoomOut = document.getElementById('zoom-out-btn');
    var zoomIn = document.getElementById('zoom-in-btn');
    if (zoomOut && zoomLabel) {
      zoomOut.addEventListener('click', function () {
        zoom = Math.max(85, zoom - 15);
        zoomContainer.style.transform = 'scale(' + (zoom / 100) + ')';
        zoomLabel.textContent = zoom + '%';
      });
    }
    if (zoomIn && zoomLabel) {
      zoomIn.addEventListener('click', function () {
        zoom = Math.min(115, zoom + 15);
        zoomContainer.style.transform = 'scale(' + (zoom / 100) + ')';
        zoomLabel.textContent = zoom + '%';
      });
    }

    // Tìm nhanh Taxon đồng bộ bảng + cây đóng/mở + mindmap nodes
    var searchTable = document.getElementById('taxon-search');
    var searchQuick = document.getElementById('taxon-quick-search');

    function applyTaxonSearch(rawVal) {
      var q = foldText(rawVal);
      if (searchTable && searchTable.value !== rawVal) searchTable.value = rawVal;
      if (searchQuick && searchQuick.value !== rawVal) searchQuick.value = rawVal;

      document.querySelectorAll('.taxon-row').forEach(function (row) {
        var hay = foldText(row.getAttribute('data-search') || row.textContent);
        row.hidden = q !== '' && hay.indexOf(q) === -1;
      });

      if (treeWrap) {
        treeWrap.querySelectorAll('.tree-leaf-btn').forEach(function (btn) {
          var hit = q === '' || foldText(btn.dataset.search).indexOf(q) !== -1;
          btn.hidden = !hit;
          if (q !== '' && hit) {
            var p = btn.parentElement;
            while (p && p !== treeWrap) {
              if (p.tagName === 'DETAILS') p.open = true;
              p = p.parentElement;
            }
          }
        });
      }

      document.querySelectorAll('.taxon-node').forEach(function (node) {
        var txId = node.getAttribute('data-taxon');
        var info = TAXON_DATA[txId];
        var hit = q !== '' && info && foldText(txId + ' ' + info.sci + ' ' + info.label).indexOf(q) !== -1;
        node.classList.toggle('ring-2', hit);
        node.classList.toggle('ring-accent', hit);
      });
    }

    if (searchTable) searchTable.addEventListener('input', function () { applyTaxonSearch(searchTable.value); });
    if (searchQuick) searchQuick.addEventListener('input', function () { applyTaxonSearch(searchQuick.value); });

    // Xuất JSON-LD & CSV
    var jsonBtn = document.getElementById('tax-export-json');
    var csvBtn = document.getElementById('tax-export-csv');
    if (jsonBtn) {
      jsonBtn.addEventListener('click', function () {
        if (!canExportData()) return;
        downloadTextFile('taxonomy-dbscl.jsonld', JSON.stringify(TAXON_DATA, null, 2), 'application/ld+json;charset=utf-8');
      });
    }
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        if (!canExportData()) return;
        var header = 'taxonID,scientificName,higherClassification,gbifKey,code\n';
        var rows = Object.keys(TAXON_DATA).map(function (k) {
          var d = TAXON_DATA[k];
          return [k, d.sci, d.cls, d.gbif, d.code].map(function (c) {
            return '"' + String(c).replace(/"/g, '""') + '"';
          }).join(',');
        }).join('\n');
        downloadTextFile('taxonomy-darwin-core.csv', '\ufeff' + header + rows, 'text/csv;charset=utf-8');
      });
    }
  }

  // =========================================================================
  // 6. P09 — BẢN ĐỒ ATLAS 13 TỈNH & LƯỚI WGS84 (map.html)
  // =========================================================================
  function initMap() {
    var stage = document.getElementById('map-stage');
    if (!stage) return;

    var SITES = {
      tramchim: {
        title: 'Sếu đầu đỏ',
        sci: 'Grus antigone sharpii',
        iucn: 'VU',
        sensitive: true,
        iucnClass: 'px-xs py-0.5 rounded bg-error text-on-error font-mono text-mono-sm shrink-0',
        guestCoords: '10.7°N, 105.5°E (±5 km)',
        expertCoords: '10.7142°N, 105.5619°E',
        count: '418 hồ sơ',
        station: 'VQG Tràm Chim · Đồng Tháp',
        img: '../assets/stitch/p09_b_n_atlas_13_t_nh_l_i_quan_s_t_wgs84_ban_do_biosphere_wiki_bscl/image_3.png',
        link: 'redlist.html'
      },
      longxuyen: {
        title: 'Rầy nâu',
        sci: 'Nilaparvata lugens',
        iucn: 'LC',
        sensitive: false,
        iucnClass: 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm shrink-0',
        guestCoords: '10.4°N, 105.1°E (±1 km)',
        expertCoords: '10.4218°N, 105.1245°E',
        count: '3.420 hồ sơ',
        station: 'Tứ giác Long Xuyên · An Giang',
        img: '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png',
        link: 'species.html?id=ray-nau'
      },
      cantho: {
        title: 'Nhện sói',
        sci: 'Pardosa pseudoannulata',
        iucn: 'LC',
        sensitive: false,
        iucnClass: 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm shrink-0',
        guestCoords: '10.1°N, 105.5°E (±1 km)',
        expertCoords: '10.1204°N, 105.5812°E',
        count: '1.890 hồ sơ',
        station: 'Viện Lúa ĐBSCL · Cần Thơ',
        img: '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png',
        link: 'species.html?id=nhen-soi'
      },
      songtien: {
        title: 'Cá tra dầu',
        sci: 'Pangasianodon gigas',
        iucn: 'CR',
        sensitive: true,
        iucnClass: 'px-xs py-0.5 rounded bg-error text-on-error font-mono text-mono-sm shrink-0',
        guestCoords: '10.2°N, 105.9°E (±5 km)',
        expertCoords: '10.2519°N, 105.9204°E',
        count: '124 hồ sơ',
        station: 'Sông Tiền · Vĩnh Long',
        img: '../assets/stitch/p_redlist_s_ch_v_b_o_t_n_iucn_sach_do_biosphere_wiki_bscl/inline_1.png',
        link: 'redlist.html'
      },
      uminh: {
        title: 'Tràm gió',
        sci: 'Melaleuca cajuputi',
        iucn: 'LC',
        sensitive: false,
        iucnClass: 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm shrink-0',
        guestCoords: '9.5°N, 105.0°E (±1 km)',
        expertCoords: '9.5831°N, 105.0918°E',
        count: '2.150 hồ sơ',
        station: 'VQG U Minh Thượng · Kiên Giang',
        img: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png',
        link: 'species.html?id=tram'
      },
      datmui: {
        title: 'Đước đôi',
        sci: 'Rhizophora apiculata',
        iucn: 'LC',
        sensitive: false,
        iucnClass: 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm shrink-0',
        guestCoords: '8.6°N, 104.7°E (±1 km)',
        expertCoords: '8.6125°N, 104.7340°E',
        count: '1.740 hồ sơ',
        station: 'VQG Mũi Cà Mau · Cà Mau',
        img: '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_6.png',
        link: 'species.html?id=duoc-doi'
      }
    };

    const sitesByProvince = Object.fromEntries(Object.entries(SITES).map(([id, site]) =>
      [site.station.split(' · ').pop(), id]));

    var currentSite = 'tramchim';
    let historic = false;
    var isExpertMode = false;

    var modeGuest = document.getElementById('mode-guest');
    var modeExpert = document.getElementById('mode-expert');
    var banner = document.getElementById('abac-map-banner');
    var bannerText = document.getElementById('abac-map-banner-text');
    var bannerBadge = document.getElementById('abac-map-banner-badge');

    function updateInspector() {
      var s = SITES[currentSite];
      if (!s) return;
      var setEl = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setEl('inspector-title', s.title);
      setEl('inspector-sci', s.sci);
      var badge = document.getElementById('inspector-iucn');
      if (badge) {
        badge.textContent = s.iucn;
        badge.className = s.iucnClass;
      }
      setEl('inspector-coords', isExpertMode ? s.expertCoords : s.guestCoords);
      setEl('inspector-count', s.count);
      const [place, source] = s.station.split(' · ');
      setEl('inspector-station', place + ' · ' + geo.label(areaOf(source)) +
        (!historic && areaOf(source) !== source ? ' (' + source + ' cũ)' : ''));
      var img = document.getElementById('inspector-img');
      if (img) {
        img.src = s.img;
        img.alt = s.title;
      }
      var lnk = document.getElementById('inspector-link');
      if (lnk) lnk.href = s.link;
    }

    function applyAbacUi(expert) {
      var allowedExact = canViewExactGps();
      if (expert && !allowedExact) {
        expert = false;
      }
      isExpertMode = expert;

      if (modeGuest) {
        modeGuest.className = !expert
          ? 'abac-btn px-sm py-1 rounded bg-primary text-on-primary font-body text-label-sm font-medium'
          : 'abac-btn px-sm py-1 rounded text-on-surface-muted hover:text-on-surface font-body text-label-sm';
      }
      if (modeExpert) {
        modeExpert.className = expert
          ? 'abac-btn px-sm py-1 rounded bg-primary text-on-primary font-body text-label-sm font-medium'
          : 'abac-btn px-sm py-1 rounded text-on-surface-muted hover:text-on-surface font-body text-label-sm';
      }

      document.querySelectorAll('.mask-ring').forEach(function (el) {
        el.style.display = expert ? 'none' : '';
      });
      document.querySelectorAll('.obs-coord').forEach(function (el) {
        el.textContent = expert ? el.getAttribute('data-expert') : el.getAttribute('data-guest');
      });

      if (banner && bannerText && bannerBadge) {
        if (!allowedExact) {
          banner.className = 'px-lg py-xs border-b border-outline bg-error/10 text-error flex items-center justify-between gap-sm font-body text-label-sm';
          bannerText.textContent = 'Tọa độ loài nhạy cảm đã được làm mờ để bảo vệ sinh cảnh.';
          bannerBadge.textContent = 'MASK 5×5 KM';
          bannerBadge.className = 'font-mono text-mono-sm px-xs py-0.5 rounded bg-error text-on-error shrink-0';
        } else if (expert) {
          banner.className = 'px-lg py-xs border-b border-outline bg-primary/10 text-primary-strong flex items-center justify-between gap-sm font-body text-label-sm';
          bannerText.textContent = 'ABAC đã mở khóa [F_VIEW_EXACT_GPS]: Đang hiển thị tọa độ WGS84 chính xác (mọi lượt truy xuất loài nhạy cảm được ghi Audit Log).';
          bannerBadge.textContent = 'WGS84 CHÍNH XÁC';
          bannerBadge.className = 'font-mono text-mono-sm px-xs py-0.5 rounded bg-primary text-on-primary shrink-0';
        } else {
          banner.className = 'px-lg py-xs border-b border-outline bg-surface text-on-surface-muted flex items-center justify-between gap-sm font-body text-label-sm';
          bannerText.textContent = 'Quyền [F_VIEW_EXACT_GPS] đã sẵn sàng cho vai trò hiện tại. Bấm "Tọa độ WGS84 thật" để tắt làm mờ 5×5 km.';
          bannerBadge.textContent = 'ĐÃ MỞ KHÓA ABAC';
          bannerBadge.className = 'font-mono text-mono-sm px-xs py-0.5 rounded bg-primary/15 text-primary-strong shrink-0';
        }
      }
      updateInspector();
    }

    const geo = window.MEKONG;
    const provSelect = document.getElementById('map-province-select');
    const obsSearch = document.getElementById('obs-search');
    const viewport = stage.parentElement;
    const pinLayer = stage.querySelector('.atlas-pins');
    const pins = Array.from(pinLayer.querySelectorAll('[data-site]'));
    const rows = Array.from(document.querySelectorAll('.obs-row'));
    const stations = Array.from(document.querySelectorAll('.station-row'));
    const currentBtn = document.getElementById('atlas-current');
    const legacyBtn = document.getElementById('atlas-legacy');
    const allSites = Object.keys(SITES);
    const sourceOf = id => SITES[id].station.split(' · ').pop();
    const areaOf = source => historic ? source : geo.unit(source);
    const scope = area => ['all','core'].includes(area);
    const quick = document.getElementById('quick-sites');
    const siteButtons = new Map();
    const index = document.getElementById('atlas-index');
    geo.current.forEach(name => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.unit = name;
      button.textContent = geo.label(name) + (name === 'Tây Ninh' ? ' · Liên kết' : '');
      const members = document.createElement('small');
      members.textContent = geo.describe(name);
      button.append(members);
      button.onclick = () => {
        if (historic) drawMode(false,name);
        else selectArea(name,true);
        if (matchMedia('(max-width:1023px)').matches) viewport.scrollIntoView({block:'center'});
      };
      index.append(button);
    });
    const originalPlaces = rows.map(row => row.cells[2].textContent.split(',')[0]);
    let exported = [];

    function includesProvince(name) {
      const area = provSelect.value;
      if (area === 'all') return true;
      if (area === 'core') return geo.unit(name) !== 'Tây Ninh';
      return areaOf(name) === area;
    }

    function filterMapRows() {
      const query = foldText(obsSearch.value);
      exported = [];
      rows.forEach((row, i) => {
        const source = row.dataset.province;
        const unit = geo.unit(source);
        const suffix = !historic && unit !== source ? ' (' + source + ' cũ)' : '';
        row.cells[2].textContent = originalPlaces[i] + ', ' + geo.label(areaOf(source)) + suffix;
        const text = foldText([source, unit, row.dataset.search, row.textContent].join(' '));
        row.hidden = !includesProvince(source) || !text.includes(query);
        if (!row.hidden) exported.push(sitesByProvince[source]);
      });
      document.getElementById('obs-empty').hidden = !!exported.length;
      stations.forEach(row => row.hidden = !includesProvince(row.dataset.province));
      const total = stations.filter(row => !row.hidden).length;
      document.getElementById('station-total').textContent = total + ' trạm mẫu';
      document.getElementById('station-empty').hidden = !!total;
    }

    function center() {
      const area = provSelect.value;
      const label = Array.from(stage.querySelectorAll('[data-label]')).find(el => el.dataset.label === area);
      const bounds = stage.viewBox.baseVal;
      const x = label ? Number(label.getAttribute('x')) : 422;
      const y = label ? Number(label.getAttribute('y')) : 250;
      viewport.scrollLeft = stage.clientWidth * x / bounds.width - viewport.clientWidth / 2;
      viewport.scrollTop = stage.clientHeight * (y - bounds.y) / bounds.height - viewport.clientHeight / 2;
    }

    function selectArea(name, recenter, selectedSite) {
      const fallback = historic ? 'all' : 'core';
      const area = Array.from(provSelect.options).some(opt => opt.value === name) ? name : fallback;
      provSelect.value = area;
      const matches = allSites.filter(id => includesProvince(sourceOf(id)));
      currentSite = matches.includes(selectedSite) ? selectedSite : matches[0];
      const title = area === 'core' ? '5 đơn vị vùng lõi' : area === 'all'
        ? historic ? '13 tỉnh, thành cũ' : '5 vùng lõi + Tây Ninh' : geo.label(area);
      document.getElementById('region-badge').textContent = title + ' · ' + matches.length + ' điểm';
      const description = document.getElementById('atlas-description');
      if (scope(area)) {
        description.textContent = historic ? 'Dữ liệu theo 13 tỉnh, thành trước ngày 01/07/2025.'
          : area === 'core' ? 'TP. Cần Thơ, Đồng Tháp, Vĩnh Long, An Giang và Cà Mau. Chọn Tây Ninh để xem vùng liên kết.'
          : 'Gồm cả Tây Ninh. Bộ mẫu tại đây chỉ bao phủ Long An cũ.';
      } else {
        description.textContent = historic ? geo.label(area) + ' cũ → ' + geo.label(geo.unit(area)) + ' hiện nay'
          : geo.label(area) + '  ←  ' + geo.describe(area);
      }
      geo.highlight(stage, area);
      for (const button of index.children) {
        button.setAttribute('aria-pressed', String(button.dataset.unit === geo.unit(area)));
      }
      pins.forEach(pin => {
        pin.setAttribute('aria-pressed', String(pin.dataset.site === currentSite));
        pin.style.display = matches.includes(pin.dataset.site) ? '' : 'none';
      });
      siteButtons.forEach((btn,id) => btn.setAttribute('aria-pressed',
        String(id === 'all' ? scope(area) : !scope(area) && id === currentSite)));
      document.getElementById('atlas-inspector').hidden = !currentSite;
      const empty = document.getElementById('atlas-empty');
      empty.hidden = !!currentSite;
      empty.textContent = currentSite ? '' : title + ' chưa có điểm quan sát trong bộ mẫu.';
      document.getElementById('atlas-species').href = 'province-atlas.html' +
        (scope(area) ? '' : '?province=' + encodeURIComponent(geo.unit(area)));
      updateInspector();
      filterMapRows();
      if (recenter && zoom > 100) center();
    }

    function drawMode(isLegacy, selected) {
      historic = isLegacy;
      currentBtn.setAttribute('aria-pressed', String(!historic));
      index.hidden = historic;
      legacyBtn.setAttribute('aria-pressed', String(historic));
      provSelect.replaceChildren();
      if (!historic) provSelect.add(new Option('Vùng lõi · 5 đơn vị', 'core'));
      provSelect.add(new Option(historic ? 'Tất cả 13 tỉnh, thành cũ' : 'Toàn vùng + Tây Ninh', 'all'));
      for (const name of historic ? geo.legacy : geo.current) {
        provSelect.add(new Option(geo.label(name) + (name === 'Tây Ninh' ? ' · Liên kết' : ''), name));
      }
      geo.draw(stage, historic, area => selectArea(provSelect.value === area ? null : area, false));
      stage.append(pinLayer);
      quick.replaceChildren();
      siteButtons.clear();
      for (const id of ['all', ...allSites]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'region-btn px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm text-left';
        btn.textContent = id === 'all' ? 'Toàn vùng' :
          geo.label(areaOf(sourceOf(id))) + ' · ' + SITES[id].station.split(' · ')[0];
        btn.onclick = () => id === 'all' ? selectArea('all', true) : selectArea(areaOf(sourceOf(id)), true, id);
        siteButtons.set(id, btn);
        quick.append(btn);
      }
      selectArea(selected, true);
    }

    pins.forEach(pin => {
      const id = pin.dataset.site;
      const choose = () => selectArea(areaOf(sourceOf(id)), false, id);
      pin.addEventListener('click', choose);
      pin.addEventListener('keydown', event => {
        if (!['Enter',' '].includes(event.key)) return;
        event.preventDefault();
        choose();
      });
    });
    currentBtn.onclick = () => { if (historic) drawMode(false, geo.unit(provSelect.value)); };
    legacyBtn.onclick = () => {
      if (historic) return;
      const area = provSelect.value;
      drawMode(true, scope(area) ? 'all' : currentSite ? sourceOf(currentSite) : geo.sources(area)[0]);
    };
    provSelect.onchange = () => selectArea(provSelect.value, true);
    obsSearch.oninput = filterMapRows;
    modeGuest.onclick = () => applyAbacUi(false);
    modeExpert.onclick = () => applyAbacUi(true);
    for (const layer of ['pins','labels','mask','grid']) {
      const toggle = document.getElementById('toggle-' + layer);
      toggle.onchange = () => stage.classList.toggle('hide-' + layer, !toggle.checked);
      toggle.onchange();
    }
    let zoom = 100;
    const zoomLabel = document.getElementById('map-zoom-label');
    const zOut = document.getElementById('map-zoom-out');
    const zIn = document.getElementById('map-zoom-in');
    function resizeMap(value) {
      zoom = Math.max(100, Math.min(300, value));
      const zoomed = zoom > 100;
      viewport.classList.toggle('is-zoomed', zoomed);
      stage.style.width = zoom + '%';
      zoomLabel.textContent = zoom + '%';
      zOut.disabled = zoom === 100;
      zIn.disabled = zoom === 300;
      if (zoomed) {
        center();
      } else {
        viewport.scrollLeft = 0;
        viewport.scrollTop = 0;
      }
    }
    zOut.onclick = () => resizeMap(zoom - 25);
    zIn.onclick = () => resizeMap(zoom + 25);
    zoomLabel.onclick = () => resizeMap(100);
    const requested = getQueryParam('province');
    const legacy = getQueryParam('view') === 'legacy';
    drawMode(legacy, legacy ? requested : geo.unit(requested) || requested);
    resizeMap(100);

    var exportGeo = document.getElementById('map-export-geojson');
    var exportCsv = document.getElementById('map-export-csv');
    if (exportGeo) {
      exportGeo.addEventListener('click', function () {
        if (!canExportData()) return;
        var allowExact = canViewExactGps() && isExpertMode;
        var features = exported.map(function (k) {
          var s = SITES[k];
          return {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: (allowExact ? s.expertCoords : s.guestCoords).match(/[0-9.]+(?=°)/g).map(Number).reverse()
            },
            properties: {
              site: k,
              province2026: geo.unit(sourceOf(k)),
              legacyProvince: sourceOf(k),
              species: s.title,
              scientificName: s.sci,
              iucn: s.iucn,
              coordsLabel: allowExact ? s.expertCoords : s.guestCoords
            }
          };
        });
        downloadTextFile('atlas-dbscl.geojson', JSON.stringify({ type: 'FeatureCollection', features: features }, null, 2), 'application/geo+json;charset=utf-8');
      });
    }
    if (exportCsv) {
      exportCsv.addEventListener('click', function () {
        if (!canExportData()) return;
        var allowExact = canViewExactGps() && isExpertMode;
        var header = 'Site,Species,ScientificName,IUCN,Coordinates,Station,Province2026,LegacyProvince\n';
        var body = exported.map(function (k) {
          var s = SITES[k];
          return [k, s.title, s.sci, s.iucn, allowExact ? s.expertCoords : s.guestCoords, s.station.split(' · ')[0], geo.unit(sourceOf(k)), sourceOf(k)].map(function (c) {
            return '"' + String(c).replace(/"/g, '""') + '"';
          }).join(',');
        }).join('\n');
        downloadTextFile('atlas-wgs84-dbscl.csv', '\ufeff' + header + body, 'text/csv;charset=utf-8');
      });
    }

    applyAbacUi(canViewExactGps());
    window.addEventListener('wiki:role-change', function () {
      applyAbacUi(canViewExactGps());
    });
    window.addEventListener('wiki:manifest-change', function () {
      applyAbacUi(canViewExactGps());
    });
  }

  // =========================================================================
  // 7. P_SEASON — MÙA VỤ & LỊCH SINH HỌC (season.html)
  // =========================================================================
  function initSeason() {
    var root = document.getElementById('season-phenology');
    if (!root) return;

    var seasonInfo = {
      'kho': {
        title: 'Mùa khô (Tháng 1 – 4): Mật độ ghi nhận 46%',
        desc: 'Độ mặn tăng cao tại các tỉnh ven biển (Bến Tre, Trà Vinh, Cà Mau), rầy nâu di cư vào trà lúa Đông Xuân muộn.'
      },
      'dau-mua': {
        title: 'Đầu mùa mưa (Tháng 5 – 7): Mật độ ghi nhận 68%',
        desc: 'Mưa đầu mùa tạo ẩm độ cao, bệnh đạo ôn và sâu cuốn lá nhỏ gia tăng trên vùng chuyên canh lúa Hè Thu.'
      },
      'nuoc-noi': {
        title: 'Cao điểm Mùa nước nổi (Tháng 8 – 10): Mật độ ghi nhận 92%',
        desc: 'Nước lũ từ thượng nguồn tràn về vùng Tứ giác Long Xuyên và Đồng Tháp Mười kích thích phát triển mạnh quần thể thiên địch cùng hệ thực vật thủy sinh bản địa.'
      },
      'cuoi-lu': {
        title: 'Cuối lũ (Tháng 11 – 12): Mật độ ghi nhận 74%',
        desc: 'Nước rút dần, đàn sếu đầu đỏ trở về VQG Tràm Chim và bọ xít hôi xuất hiện tập trung ở giai đoạn lúa ngậm sữa.'
      }
    };

    var activeSeason = 'nuoc-noi';
    var activeHabitat = 'all';

    function filterSeasonCards() {
      var cards = document.querySelectorAll('.season-species-card');
      var shown = 0;
      cards.forEach(function (card) {
        var seasons = (card.dataset.seasons || '').split(',');
        var habs = (card.dataset.habitat || '').split(',');
        var okS = seasons.indexOf(activeSeason) !== -1;
        var okH = activeHabitat === 'all' || habs.indexOf(activeHabitat) !== -1;
        card.hidden = !(okS && okH);
        if (!card.hidden) shown++;
      });
      var cntEl = document.getElementById('species-count');
      if (cntEl) cntEl.textContent = 'Hiển thị ' + shown + ' loài tiêu biểu';
    }

    document.querySelectorAll('.season-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSeason = btn.dataset.season;
        document.querySelectorAll('.season-btn').forEach(function (b) {
          b.classList.remove('border-2', 'border-primary');
          b.classList.add('border', 'border-outline');
        });
        btn.classList.remove('border', 'border-outline');
        btn.classList.add('border-2', 'border-primary');
        var info = seasonInfo[activeSeason];
        if (info) {
          var tEl = document.getElementById('season-summary-title');
          var dEl = document.getElementById('season-summary-desc');
          if (tEl) tEl.textContent = info.title;
          if (dEl) dEl.textContent = info.desc;
        }
        filterSeasonCards();
      });
    });

    document.querySelectorAll('.hab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeHabitat = btn.dataset.habitat;
        document.querySelectorAll('.hab-btn').forEach(function (b) {
          b.classList.remove('bg-primary', 'text-on-primary');
          b.classList.add('bg-surface', 'border', 'border-outline', 'text-on-surface-muted');
        });
        btn.classList.remove('bg-surface', 'border', 'border-outline', 'text-on-surface-muted');
        btn.classList.add('bg-primary', 'text-on-primary');
        filterSeasonCards();
      });
    });

    filterSeasonCards();
  }

  // =========================================================================
  // 8. P_HABITAT — SINH CẢNH ĐẶC TRƯNG ĐBSCL (habitat.html)
  // =========================================================================
  function initHabitat() {
    var root = document.getElementById('habitats-atlas');
    if (!root) return;

    var activeCat = 'all';
    var searchInput = document.getElementById('habitat-search');

    function filterHabitats() {
      var q = foldText(searchInput ? searchInput.value : '');
      document.querySelectorAll('.habitat-card').forEach(function (card) {
        var cat = card.dataset.habCat || '';
        var hay = foldText((card.dataset.search || '') + ' ' + card.textContent);
        var okCat = activeCat === 'all' || cat === activeCat;
        var okSearch = !q || hay.indexOf(q) !== -1;
        card.hidden = !(okCat && okSearch);
      });
    }

    document.querySelectorAll('.hab-cat-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.dataset.habCat;
        document.querySelectorAll('.hab-cat-btn').forEach(function (b) {
          var act = b === btn;
          b.className = act
            ? 'hab-cat-btn px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm'
            : 'hab-cat-btn px-md py-xs rounded-full bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm';
        });
        filterHabitats();
      });
    });

    if (searchInput) searchInput.addEventListener('input', filterHabitats);
  }

  // =========================================================================
  // 9. P_REDLIST — SÁCH ĐỎ & BẢO TỒN IUCN (redlist.html)
  // =========================================================================
  function initRedlist() {
    var root = document.getElementById('iucn-redlist');
    if (!root) return;

    var activeIucn = 'ALL';
    var searchInput = document.getElementById('redlist-search');
    var countEl = document.getElementById('redlist-count');
    var gridEl = document.getElementById('redlist-grid');

    // Đồng bộ bổ sung các loài Sách Đỏ (CR/EN/VU) từ WIKI_SPECIES chưa có trên lưới tĩnh
    if (gridEl && Array.isArray(window.WIKI_SPECIES)) {
      var existingText = foldText(gridEl.textContent || '');
      var extraRed = window.WIKI_SPECIES.filter(function (sp) {
        return ['CR', 'EN', 'VU'].indexOf(sp.iucn) !== -1 && existingText.indexOf(foldText(sp.latin)) === -1;
      });
      var obsList = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
        ? window.WIKI_STORE.getVisibleObservations()
        : (Array.isArray(window.WIKI_OBSERVATIONS) ? window.WIKI_OBSERVATIONS : []);
      extraRed.forEach(function (sp) {
        var obs = obsList.find(function (o) { return o.speciesId === sp.id; });
        var prov = (sp.provinces && sp.provinces.join(', ')) || 'ĐBSCL';
        var masked = (obs && window.WIKI_STORE && typeof window.WIKI_STORE.maskCoordinates === 'function')
          ? window.WIKI_STORE.maskCoordinates(obs, 'guest')
          : null;
        var guestCoord = masked
          ? (Number(masked.lat).toFixed(1) + '°N, ' + Number(masked.lng).toFixed(1) + '°E (±5 km · Lưới bảo tồn)')
          : (obs ? (obs.lat.toFixed(1) + '°N, ' + obs.lng.toFixed(1) + '°E (±5 km · Lưới bảo tồn)') : (prov + ' (±5 km)'));
        var expertCoord = obs ? (obs.lat.toFixed(4) + '°N, ' + obs.lng.toFixed(4) + '°E · ' + obs.district + ', ' + obs.province) : (prov + ' (WGS84)');
        var art = document.createElement('article');
        art.className = 'redlist-card bg-surface-card border border-outline rounded-lg overflow-hidden flex flex-col soft-card';
        art.dataset.iucn = sp.iucn;
        art.dataset.search = sp.name + ' ' + sp.latin + ' ' + sp.habitat + ' ' + prov + ' ' + sp.iucn;
        art.innerHTML =
          '<div class="aspect-[16/10] bg-surface relative overflow-hidden">' +
          '<img src="../' + escapeHtml(sp.image) + '" alt="' + escapeHtml(sp.name) + '" loading="lazy" class="w-full h-full object-cover">' +
          '<span class="absolute top-3 left-3 px-sm py-0.5 rounded bg-error text-on-error font-mono text-mono-sm font-medium">' + escapeHtml(sp.iucn) + '</span>' +
          '</div>' +
          '<div class="p-md flex flex-col gap-xs flex-1">' +
          '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(sp.name) + '</h3>' +
          '<p class="font-headline italic text-body-md text-on-surface-muted">' + escapeHtml(sp.latin) + '</p>' +
          '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(sp.desc) + '</p>' +
          '<div class="mt-auto pt-sm border-t border-outline flex flex-col gap-xs">' +
          '<span class="font-mono text-mono-sm text-error redlist-coord" data-guest="' + escapeHtml(guestCoord) + '" data-expert="' + escapeHtml(expertCoord) + '">' + escapeHtml(guestCoord) + '</span>' +
          '<div class="flex items-center justify-between gap-xs">' +
          '<span class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(prov) + '</span>' +
          '<a href="species.html?id=' + encodeURIComponent(sp.id) + '" class="font-body text-label-sm text-primary-strong hover:underline">Mở hồ sơ →</a>' +
          '</div></div></div>';
        gridEl.appendChild(art);
      });
    }

    // Thêm nút xuất CSV danh mục Sách Đỏ (ẩn tọa độ gốc nếu chưa đủ quyền ABAC)
    if (searchInput && searchInput.parentNode && !document.getElementById('redlist-export-csv')) {
      var expBtn = document.createElement('button');
      expBtn.type = 'button';
      expBtn.id = 'redlist-export-csv';
      expBtn.className = 'px-md py-xs min-h-10 rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm text-on-surface';
      expBtn.textContent = 'Xuất Sách Đỏ CSV';
      expBtn.addEventListener('click', function () {
        var exact = canViewExactGps();
        var rows = [['TenLoai', 'TenKhoaHoc', 'PhanHangIUCN', 'ToaDoTheoQuyen']];
        document.querySelectorAll('.redlist-card:not([hidden])').forEach(function (card) {
          var h3 = card.querySelector('h3');
          var em = card.querySelector('p.italic, em');
          var coord = card.querySelector('.redlist-coord');
          rows.push([
            h3 ? h3.textContent.trim() : '',
            em ? em.textContent.trim() : '',
            card.dataset.iucn || '',
            coord ? (exact ? coord.getAttribute('data-expert') : coord.getAttribute('data-guest')) : ''
          ]);
        });
        var csv = '\uFEFF' + rows.map(function (r) {
          return r.map(function (c) { return '"' + String(c || '').replace(/"/g, '""') + '"'; }).join(',');
        }).join('\r\n');
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'dbscl-sach-do-iucn.csv';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
        notify('Đã xuất danh mục Sách Đỏ CSV', (rows.length - 1) + ' loài (' + (exact ? 'kèm WGS84 chuyên gia' : 'đã làm mờ 5×5 km') + ').');
      });
      searchInput.parentNode.appendChild(expBtn);
    }

    function filterRedlist() {
      var q = foldText(searchInput ? searchInput.value : '');
      var shown = 0;
      document.querySelectorAll('.redlist-card').forEach(function (card) {
        var lvl = card.dataset.iucn || '';
        var hay = foldText((card.dataset.search || '') + ' ' + card.textContent);
        var okIucn = activeIucn === 'ALL' || lvl === activeIucn;
        var okSearch = !q || hay.indexOf(q) !== -1;
        card.hidden = !(okIucn && okSearch);
        if (!card.hidden) shown++;
      });
      if (countEl) countEl.textContent = 'Hiển thị ' + shown + ' loài Sách Đỏ';
    }

    function syncRedlistAbac() {
      var exact = canViewExactGps();
      var titleEl = document.getElementById('redlist-abac-title');
      var descEl = document.getElementById('redlist-abac-desc');
      var badgeEl = document.getElementById('redlist-abac-badge');
      if (titleEl && descEl && badgeEl) {
        if (exact) {
          titleEl.textContent = 'ABAC đã mở khóa tọa độ WGS84 cho chuyên gia (' + currentRoleId() + ')';
          descEl.textContent = 'Bạn đang xem tọa độ chi tiết các loài CR/EN/VU; mọi lượt truy xuất đều được lưu vào Audit Log.';
          badgeEl.textContent = 'WGS84 ĐÃ MỞ KHÓA';
          badgeEl.className = 'px-md py-xs rounded-full bg-primary text-on-primary font-mono text-mono-sm shrink-0 self-start sm:self-center';
        } else {
          titleEl.textContent = 'Vị trí đã được làm mờ 3 tầng để bảo vệ loài nhạy cảm (CR / EN / VU)';
          descEl.textContent = 'Tọa độ gốc WGS84 và EXIF chỉ hiển thị cho chuyên gia trong phạm vi ABAC được cấp quyền và có ghi AuditLog.';
          badgeEl.textContent = 'BẢO VỆ 3 TẦNG';
          badgeEl.className = 'px-md py-xs rounded-full bg-error text-on-error font-mono text-mono-sm shrink-0 self-start sm:self-center';
        }
      }
      document.querySelectorAll('.redlist-coord').forEach(function (el) {
        el.textContent = exact ? el.getAttribute('data-expert') : el.getAttribute('data-guest');
      });
    }

    document.querySelectorAll('.iucn-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeIucn = btn.dataset.iucn;
        document.querySelectorAll('.iucn-btn').forEach(function (b) {
          b.classList.remove('border-2', 'border-error', 'border-primary', 'bg-primary', 'text-on-primary');
          if (b.dataset.iucn === 'ALL') {
            b.classList.add('border', 'border-outline', 'bg-surface-card', 'text-on-surface');
          } else {
            b.classList.add('border', 'border-outline');
          }
        });
        btn.classList.remove('border', 'border-outline');
        if (activeIucn === 'ALL') {
          btn.classList.remove('bg-surface-card', 'text-on-surface');
          btn.classList.add('border-2', 'border-primary', 'bg-primary', 'text-on-primary');
        } else if (['CR', 'EN', 'VU'].indexOf(activeIucn) !== -1) {
          btn.classList.add('border-2', 'border-error');
        } else {
          btn.classList.add('border-2', 'border-primary');
        }
        filterRedlist();
      });
    });

    if (searchInput) searchInput.addEventListener('input', filterRedlist);
    syncRedlistAbac();
    filterRedlist();
    window.addEventListener('wiki:role-change', syncRedlistAbac);
    window.addEventListener('wiki:manifest-change', syncRedlistAbac);
  }

  // =========================================================================
  // 10. P_HERBARIUM — THƯ VIỆN TIÊU BẢN HERBARIUM (herbarium.html)
  // =========================================================================
  function initHerbarium() {
    var root = document.getElementById('herbarium-archive');
    if (!root) return;

    var activeGroup = 'all';
    var searchInput = document.getElementById('herbarium-search');
    var gridEl = document.getElementById('herbarium-grid');
    var filterBar = document.getElementById('herbarium-filter-bar');

    // Tự động đồng bộ đầy đủ 10 tiêu bản từ WIKI_HERBARIUM vào lưới (không trùng mã lưu trữ)
    if (gridEl && Array.isArray(window.WIKI_HERBARIUM)) {
      var existingCatalogs = foldText(gridEl.textContent || '');
      window.WIKI_HERBARIUM.forEach(function (hb) {
        if (existingCatalogs.indexOf(foldText(hb.catalogNumber)) !== -1) return;
        var grp = hb.catalogNumber.indexOf('-ENT-') !== -1 ? 'insect'
          : hb.catalogNumber.indexOf('-MYC-') !== -1 ? 'disease' : 'plant';
        var grpLabel = grp === 'insect' ? 'Côn trùng' : grp === 'disease' ? 'Nấm bệnh' : 'Thực vật';
        var art = document.createElement('article');
        art.className = 'hb-card bg-surface-card border border-outline rounded-lg overflow-hidden flex flex-col soft-card';
        art.dataset.hbGroup = grp;
        art.dataset.search = [hb.catalogNumber, hb.speciesName, hb.latin, hb.province, hb.institution || '', hb.habitat].join(' ');
        art.innerHTML =
          '<div class="aspect-[16/10] bg-surface relative overflow-hidden">' +
          '<img src="../' + escapeHtml(hb.previewUrl) + '" alt="' + escapeHtml(hb.speciesName) + '" loading="lazy" class="w-full h-full object-cover">' +
          '<span class="absolute top-3 left-3 px-sm py-0.5 rounded bg-surface-card/90 border border-outline font-mono text-mono-sm text-primary-strong">' + escapeHtml(hb.catalogNumber) + '</span>' +
          '</div>' +
          '<div class="p-md flex flex-col gap-xs flex-1">' +
          '<div class="flex items-center justify-between gap-xs">' +
          '<span class="px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-body text-label-sm">' + grpLabel + '</span>' +
          '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(hb.collectedAt || 'Đang cập nhật') + '</span>' +
          '</div>' +
          '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(hb.speciesName) + '</h3>' +
          '<p class="font-headline italic text-body-md text-on-surface-muted">' + escapeHtml(hb.latin) + '</p>' +
          '<p class="font-body text-body-md text-on-surface-muted">' + escapeHtml(hb.notes) + '</p>' +
          '<div class="text-label-sm font-body text-on-surface-muted pt-xs border-t border-outline mt-auto flex flex-col gap-1">' +
          '<span><strong>Nơi lưu:</strong> ' + escapeHtml(hb.institution || 'Chưa có dữ liệu trong hệ thống') + '</span>' +
          '<span><strong>Địa bàn:</strong> ' + escapeHtml(hb.province) + ' · ' + escapeHtml(hb.storageCondition || 'Đang số hóa') + '</span>' +
          '<div class="flex items-center justify-between gap-xs pt-xs">' +
          '<a href="herbarium-detail.html?id=' + encodeURIComponent(hb.id) + '" class="text-primary-strong hover:underline font-medium">Chi tiết tiêu bản →</a>' +
          '<button type="button" class="hb-copy-label px-xs py-0.5 rounded border border-outline bg-surface hover:border-primary font-mono text-mono-sm text-on-surface" data-label="' + escapeHtml(hb.catalogNumber + ' | ' + hb.speciesName + ' (' + hb.latin + ') | ' + hb.province + ' | ' + (hb.institution || 'Đang cập nhật')) + '">Chép nhãn</button>' +
          '</div></div></div>';
        gridEl.appendChild(art);
      });
      gridEl.querySelectorAll('.hb-copy-label').forEach(function (btn) {
        btn.addEventListener('click', function () {
          copyText(btn.dataset.label, 'nhãn tiêu bản');
        });
      });
    }

    if (filterBar && !document.getElementById('hb-export-csv')) {
      var hbCsvBtn = document.createElement('button');
      hbCsvBtn.type = 'button';
      hbCsvBtn.id = 'hb-export-csv';
      hbCsvBtn.className = 'px-md py-xs rounded-full bg-surface-card border border-outline hover:border-primary font-body text-label-sm text-on-surface';
      hbCsvBtn.textContent = 'Xuất danh mục CSV';
      hbCsvBtn.addEventListener('click', function () {
        var rows = [['MaTieuBan', 'TenLoai', 'TenKhoaHoc', 'DonViLuuGiu', 'DiaBan', 'NgayThu', 'DieuKienBaoQuan']];
        (window.WIKI_HERBARIUM || []).forEach(function (h) {
          rows.push([h.catalogNumber, h.speciesName, h.latin, h.institution || '', h.province, h.collectedAt || '', h.storageCondition || '']);
        });
        var csv = '\uFEFF' + rows.map(function (r) {
          return r.map(function (c) { return '"' + String(c || '').replace(/"/g, '""') + '"'; }).join(',');
        }).join('\r\n');
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'dbscl-herbarium-catalog.csv';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
        notify('Đã xuất danh mục Herbarium CSV', (rows.length - 1) + ' tiêu bản lưu trữ.');
      });
      filterBar.appendChild(hbCsvBtn);
    }

    function filterHerbarium() {
      var q = foldText(searchInput ? searchInput.value : '');
      document.querySelectorAll('.hb-card').forEach(function (card) {
        var grp = card.dataset.hbGroup || '';
        var hay = foldText((card.dataset.search || '') + ' ' + card.textContent);
        var okGrp = activeGroup === 'all' || grp === activeGroup;
        var okSearch = !q || hay.indexOf(q) !== -1;
        card.hidden = !(okGrp && okSearch);
      });
    }

    document.querySelectorAll('.hb-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGroup = btn.dataset.hbGroup;
        document.querySelectorAll('.hb-btn').forEach(function (b) {
          var act = b === btn;
          b.className = act
            ? 'hb-btn px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm'
            : 'hb-btn px-md py-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm';
        });
        filterHerbarium();
      });
    });

    if (searchInput) searchInput.addEventListener('input', filterHerbarium);

    var loanBtn = document.getElementById('herbarium-loan-btn');
    if (loanBtn) {
      loanBtn.addEventListener('click', function () {
        notify('Đã gửi yêu cầu mượn tiêu bản', 'Phòng Lưu trữ Viện Sinh thái ĐBSCL sẽ phản hồi trong 24 giờ làm việc.');
      });
    }
  }

  // =========================================================================
  // 11. P16 — TÀI LIỆU & KHÓA ĐỊNH LOẠI (references.html)
  // =========================================================================
  function initReferences() {
    var root = document.getElementById('references-keys');
    if (!root) return;

    var searchInput = document.getElementById('ref-search');
    var docsListEl = document.getElementById('ref-docs-list');
    var activeRefFilter = 'all';

    // Tự động nạp đầy đủ 14 tài liệu khoa học DOI từ WIKI_DOCUMENTS (chống trùng theo DOI)
    if (docsListEl && Array.isArray(window.WIKI_DOCUMENTS)) {
      var existingDois = foldText(docsListEl.textContent || '');
      window.WIKI_DOCUMENTS.forEach(function (doc) {
        if (doc.doi && existingDois.indexOf(foldText(doc.doi)) !== -1) return;
        var key = 'dbscl' + doc.year + doc.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        var bib = '@article{' + key + ', title={' + doc.title + '}, author={' + doc.authors + '}, year={' + doc.year + '}, doi={' + (doc.doi || '') + '}}';
        var apa = doc.authors + '. (' + doc.year + '). ' + doc.title + '. https://doi.org/' + (doc.doi || '');
        var row = document.createElement('div');
        row.className = 'ref-doc-item p-md flex flex-col gap-xs';
        row.dataset.lang = (doc.language || 'VI').toUpperCase();
        row.dataset.oa = doc.openAccess ? 'oa' : 'closed';
        row.dataset.search = [doc.title, doc.authors, doc.year, doc.doi || '', doc.relation || '', doc.language || ''].join(' ');
        row.innerHTML =
          '<div class="flex flex-wrap items-center gap-xs">' +
          '<span class="px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm">' + escapeHtml(doc.relation || 'Tài liệu') + '</span>' +
          '<span class="px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(doc.language || 'VI') + ' · ' + (doc.openAccess ? 'Open Access' : 'Bản quyền DOI') + '</span>' +
          '</div>' +
          '<p class="font-body text-title-md text-on-surface">' + escapeHtml(doc.title) + '</p>' +
          '<span class="font-body text-label-sm text-on-surface-muted">' + escapeHtml(doc.authors) + ' · ' + escapeHtml(doc.year) + '</span>' +
          '<div class="flex flex-wrap items-center justify-between gap-xs pt-xs">' +
          '<span class="font-mono text-mono-sm text-primary-strong">DOI: ' + escapeHtml(doc.doi || 'Đang gán') + '</span>' +
          '<div class="flex items-center gap-xs">' +
          '<button type="button" data-bibtex="' + escapeHtml(bib) + '" class="copy-bibtex-btn inline-flex items-center gap-1 px-sm py-1 rounded border border-outline bg-surface hover:border-primary font-mono text-mono-sm text-on-surface">' +
          '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">content_copy</span><span>BibTeX</span></button>' +
          '<button type="button" data-apa="' + escapeHtml(apa) + '" class="copy-apa-btn inline-flex items-center gap-1 px-sm py-1 rounded border border-outline bg-surface hover:border-primary font-mono text-mono-sm text-on-surface-muted"><span>APA</span></button>' +
          '</div></div>';
        docsListEl.appendChild(row);
      });

      // Chèn thanh lọc nhanh (Tất cả / VI / EN / Open Access) & nút tải trọn bộ tệp .bib
      if (docsListEl.parentNode && !document.getElementById('ref-filter-toolbar')) {
        var bar = document.createElement('div');
        bar.id = 'ref-filter-toolbar';
        bar.className = 'flex flex-wrap items-center justify-between gap-xs';
        bar.innerHTML =
          '<div class="flex flex-wrap items-center gap-xs">' +
          '<button type="button" data-ref-filter="all" class="ref-flt-btn px-sm py-1 rounded-full bg-primary text-on-primary font-body text-label-sm">Tất cả</button>' +
          '<button type="button" data-ref-filter="VI" class="ref-flt-btn px-sm py-1 rounded-full bg-surface border border-outline text-on-surface-muted font-body text-label-sm">Tiếng Việt</button>' +
          '<button type="button" data-ref-filter="EN" class="ref-flt-btn px-sm py-1 rounded-full bg-surface border border-outline text-on-surface-muted font-body text-label-sm">Tiếng Anh</button>' +
          '<button type="button" data-ref-filter="oa" class="ref-flt-btn px-sm py-1 rounded-full bg-surface border border-outline text-on-surface-muted font-body text-label-sm">Open Access</button>' +
          '</div>' +
          '<button type="button" id="ref-export-bib" class="px-sm py-1 rounded border border-outline bg-surface hover:border-primary font-mono text-mono-sm text-primary-strong">Tải tệp .bib</button>';
        docsListEl.parentNode.insertBefore(bar, docsListEl);

        bar.querySelectorAll('.ref-flt-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeRefFilter = btn.dataset.refFilter || 'all';
            bar.querySelectorAll('.ref-flt-btn').forEach(function (b) {
              var on = b === btn;
              b.className = on
                ? 'ref-flt-btn px-sm py-1 rounded-full bg-primary text-on-primary font-body text-label-sm'
                : 'ref-flt-btn px-sm py-1 rounded-full bg-surface border border-outline text-on-surface-muted font-body text-label-sm';
            });
            applyRefFilters();
          });
        });

        var bibBtn = document.getElementById('ref-export-bib');
        if (bibBtn) {
          bibBtn.addEventListener('click', function () {
            var entries = [];
            docsListEl.querySelectorAll('.ref-doc-item:not([hidden]) .copy-bibtex-btn').forEach(function (b) {
              if (b.dataset.bibtex) entries.push(b.dataset.bibtex);
            });
            var blob = new Blob([entries.join('\n\n') + '\n'], { type: 'application/x-bibtex;charset=utf-8' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'dbscl-references.bib';
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
            notify('Đã tải thư mục trích dẫn BibTeX', entries.length + ' tài liệu học thuật chuẩn DOI.');
          });
        }
      }
    }

    function applyRefFilters() {
      var q = foldText(searchInput ? searchInput.value : '');
      document.querySelectorAll('.dichotomous-step').forEach(function (el) {
        var hay = foldText((el.dataset.search || '') + ' ' + el.textContent);
        el.hidden = q !== '' && hay.indexOf(q) === -1;
      });
      document.querySelectorAll('.ref-doc-item').forEach(function (el) {
        var hay = foldText((el.dataset.search || '') + ' ' + el.textContent);
        var okQ = !q || hay.indexOf(q) !== -1;
        var okF = activeRefFilter === 'all'
          || (activeRefFilter === 'oa' && el.dataset.oa !== 'closed')
          || (activeRefFilter === 'VI' && (el.dataset.lang || 'VI') === 'VI')
          || (activeRefFilter === 'EN' && el.dataset.lang === 'EN');
        el.hidden = !(okQ && okF);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyRefFilters);
    }

    document.querySelectorAll('[data-step-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.dataset.stepTarget);
        if (target) {
          target.hidden = !target.hidden;
        }
      });
    });

    document.querySelectorAll('.copy-bibtex-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.dataset.bibtex, 'BibTeX');
      });
    });

    document.querySelectorAll('.copy-apa-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.dataset.apa, 'trích dẫn APA');
      });
    });
  }

  // Khởi chạy toàn bộ module tương ứng trang hiện tại khi DOM sẵn sàng
  document.addEventListener('DOMContentLoaded', function () {
    initExplore();
    initSpecies();
    initCompare();
    initTaxonomy();
    initMap();
    initSeason();
    initHabitat();
    initRedlist();
    initHerbarium();
    initReferences();
  });
})();
