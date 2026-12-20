(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const results = $('results');
  if (!results) return;
  const fold = value => String(value).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g,'d').trim();
  const match = (text, query) => fold(query).split(/\s+/).every(token => fold(text).includes(token));
  const node = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  function empty(clear) {
    const button = node('button','Xóa bộ lọc','ds-btn ds-btn-secondary');
    button.onclick = clear;
    results.append(node('p','Không có kết quả phù hợp. Hãy thử từ khóa ngắn hơn.'), button);
  }
  if ($('directory-q')) {
    const query = $('directory-q');
    const needsBar = $('directory-needs');
    const groups = $('directory-groups');
    const clean = value => window.WIKI_SHELL && typeof WIKI_SHELL.cleanDisplayText === 'function'
      ? WIKI_SHELL.cleanDisplayText(value)
      : String(value || '');
    const needs = [
      { id: 'all', label: 'Tất cả' },
      { id: 'lookup', label: 'Tra cứu loài' },
      { id: 'map', label: 'Bản đồ & thực địa' },
      { id: 'identify', label: 'Nhận diện & hỏi đáp' },
      { id: 'contribute', label: 'Đóng góp' },
      { id: 'community', label: 'Cộng đồng & học tập' },
      { id: 'account', label: 'Tài khoản của tôi' },
      { id: 'operations', label: 'Vận hành' }
    ];
    let selectedNeed = 'all';
    let selectedSection = 'all';
    let showExtra = false;

    function currentManifest() {
      return WIKI_MANIFEST.getManifestForRole(WIKI_SHELL.getCurrentRole());
    }

    function availableNeeds(manifest) {
      const sectionIds = new Set();
      let hasOperations = false;
      manifest.allowedPages.forEach(page => {
        if (page.presentationSection) sectionIds.add(page.presentationSection);
        if (page.presentationSpace === 'operations') hasOperations = true;
      });
      return needs.filter(need => {
        if (need.id === 'all') return true;
        if (need.id === 'operations') return hasOperations;
        return sectionIds.has(need.id);
      });
    }

    function availableSections(manifest) {
      const byId = new Map();
      manifest.allowedPages.forEach(page => {
        if (!page.presentationSection || byId.has(page.presentationSection)) return;
        if (selectedNeed === 'operations' && page.presentationSpace !== 'operations') return;
        if (selectedNeed !== 'all' && selectedNeed !== 'operations' && page.presentationSection !== selectedNeed) return;
        byId.set(page.presentationSection, page.presentationSectionLabel || 'Nhóm khác');
      });
      return [...byId.entries()].map(([id, label]) => ({ id, label }));
    }

    function renderNeedButtons(manifest) {
      if (!needsBar) return;
      needsBar.replaceChildren();
      for (const need of availableNeeds(manifest)) {
        const button = node('button', need.label, 'ds-chip');
        button.type = 'button';
        button.dataset.need = need.id;
        button.setAttribute('aria-pressed', String(selectedNeed === need.id));
        button.onclick = () => {
          selectedNeed = need.id;
          selectedSection = 'all';
          render();
        };
        needsBar.append(button);
      }
    }

    function renderSectionButtons(manifest) {
      if (!groups) return;
      groups.replaceChildren();
      const sections = availableSections(manifest);
      if (selectedSection !== 'all' && !sections.some(section => section.id === selectedSection)) {
        selectedSection = 'all';
      }
      for (const section of [{ id: 'all', label: 'Tất cả nhóm' }, ...sections]) {
        const button = node('button', section.label, 'ds-chip');
        button.type = 'button';
        button.dataset.section = section.id;
        button.setAttribute('aria-pressed', String(selectedSection === section.id));
        button.onclick = () => { selectedSection = section.id; render(); };
        groups.append(button);
      }
      const extraToggle = node('button', showExtra ? 'Chỉ hiện mục chính' : 'Hiện mục chuyên sâu', 'ds-chip');
      extraToggle.type = 'button';
      extraToggle.dataset.extraToggle = '1';
      extraToggle.setAttribute('aria-pressed', String(showExtra));
      extraToggle.onclick = () => { showExtra = !showExtra; render(); };
      groups.append(extraToggle);
    }

    function render() {
      const manifest = currentManifest();
      const hasQuery = fold(query.value).length > 0;
      const pages = manifest.allowedPages.filter(page => {
        const needMatch = selectedNeed === 'all'
          || (selectedNeed === 'operations'
            ? page.presentationSpace === 'operations'
            : page.presentationSection === selectedNeed);
        const sectionMatch = selectedSection === 'all' || page.presentationSection === selectedSection;
        return (showExtra || hasQuery || page.showInNav)
          && page.code !== 'P96'
          && needMatch
          && sectionMatch
          && match([
            page.title,
            page.description,
            page.presentationSpaceLabel,
            page.presentationSectionLabel,
            page.code
          ].join(' '), query.value);
      });

      renderNeedButtons(manifest);
      renderSectionButtons(manifest);

      const needLabel = (needs.find(need => need.id === selectedNeed) || needs[0]).label;
      $('result-count').textContent = pages.length + (showExtra || hasQuery ? ' trang' : ' mục chính') +
        (selectedNeed === 'all' ? '' : ' · ' + needLabel);
      results.replaceChildren();
      for (const page of pages) {
        const link = node('a');
        link.href = WIKI_SHELL.href(page.route);
        const icon = node('span', page.icon, 'material-symbols-outlined');
        icon.setAttribute('aria-hidden', 'true');
        const label = node('div');
        const tag = node('div', (page.presentationSpaceLabel || 'Sử dụng') + ' · ' +
          (page.presentationSectionLabel || 'Tra cứu loài & tri thức'), 'directory-result-tag');
        label.append(node('strong', clean(page.title)), tag, node('p', clean(page.description)));
        const arrow = node('span', 'arrow_forward', 'material-symbols-outlined directory-result-arrow');
        arrow.setAttribute('aria-hidden', 'true');
        link.append(icon, label, arrow);
        results.append(link);
      }
      if (!pages.length) {
        empty(() => {
          query.value = '';
          selectedNeed = 'all';
          selectedSection = 'all';
          showExtra = false;
          render();
        });
      }
    }
    query.addEventListener('input', render);
    window.addEventListener('wiki:role-change', render);
    window.addEventListener('wiki:manifest-change', render);
    render();
    return;
  }

  const form = $('search-controls');
  const data = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleSpecies === 'function')
    ? window.WIKI_STORE.getVisibleSpecies()
    : WIKI_SPECIES;
  const params = new URLSearchParams(location.search);
  const fields = {
    group: s=>s.group, order: s=>s.order.split(' · ')[0], province: s=>s.provinces,
    season: s=>s.seasons, habitat: s=>s.habitat, iucn: s=>s.iucn
  };
  const names = {insect:'Côn trùng và nhện', plant:'Thực vật', disease:'Bệnh trên cây', animal:'Động vật'};
  form.elements.q.value = (params.get('q') || '').slice(0,120);
  for (const [key,get] of Object.entries(fields)) {
    const select = form.elements[key];
    select.add(new Option('Tất cả',''));
    const values = Array.from(new Set(data.flatMap(get))).filter(Boolean).sort((a,b)=>a.localeCompare(b,'vi'));
    for (const v of values) select.add(new Option(names[v] || v,v));
    const initial = values.find(v => fold(v) === fold(params.get(key) || ''));
    if (initial) select.value = initial;
  }
  function readFilters() {
    return new URLSearchParams([...new FormData(form)].filter(([,v])=>v.trim()));
  }
  function render() {
    const filters = readFilters();
    const q = filters.get('q') || '';
    const matches = data.filter(s =>
      match([s.name,s.latin,s.tag,s.role,s.habitat,s.code,s.family,s.order,...s.provinces].join(' '),q)
      && Object.entries(fields).every(([key,get])=> !filters.has(key) || [get(s)].flat().includes(filters.get(key))));
    $('result-count').textContent = matches.length + ' hồ sơ';
    results.replaceChildren();
    const plates = ['ray-nau','nhen-soi','lua-mua-noi','sen-hong','duoc-doi','tram','dao-on'];
    matches.sort((a,b)=>Number(plates.includes(b.id))-Number(plates.includes(a.id)));
    for (const s of matches) {
      const link = node('a',null,'species-hit');
      link.href = 'species.html?id=' + encodeURIComponent(s.id);
      const image = node('img');
      image.src = '../' + s.image;
      image.alt = '';
      image.loading = 'lazy';
      const text = node('div');
      text.append(node('small',s.tag + ' · ' + s.iucn),node('h3',s.name),node('i',s.latin),node('p',s.habitat));
      if (plates.includes(s.id)) link.append(image);
      else {
        const panel = node('div',null,'taxon-plate');
        panel.append(node('small',s.tag || 'Hồ sơ loài'),node('em',s.genus),node('span',s.family));
        link.append(panel);
      }
      link.append(text);
      results.append(link);
    }
    if (!matches.length) empty(()=>form.reset());
    try { history.replaceState(null,'',location.pathname + (filters.size ? '?' + filters : '')); }
    catch (_) { /* file:// can restrict URL changes */ }
  }
  form.oninput = render;
  form.onreset = () => requestAnimationFrame(render);
  form.onsubmit = event => {
    event.preventDefault();
    render();
    $('result-count').focus({preventScroll:true});
    $('result-count').scrollIntoView({block:'start'});
  };
  const dialog = $('save-dialog');
  const save = $('save-form');
  const warning = dialog.querySelector('[role=alert]');
  $('save-filter').onclick = () => {
    warning.textContent = '';
    save.elements.title.value = ([...readFilters().values()].join(' · ') || 'Tất cả hồ sơ').slice(0,70);
    dialog.showModal();
    save.elements.title.select();
  };
  save.querySelector('[type=button]').onclick = () => dialog.close();
  save.onsubmit = event => {
    event.preventDefault();
    const key = 'kb_saved_searches_v1';
    const title = save.elements.title.value.trim();
    if (!title) { warning.textContent = 'Hãy đặt tên cho bộ lọc.'; return; }
    try {
      const items = JSON.parse(localStorage.getItem(key)) || WIKI_COLLECTIONS_DEFAULTS.defaultSavedSearches.slice();
      if (items.length >= 20) { warning.textContent = 'Đã đủ 20 bộ lọc. Hãy xóa một mục trong Đã lưu.'; return; }
      const filters = readFilters();
      const newEntry = {
        id: 'SS-' + Date.now(),
        name: title,
        query: filters.get('q') || '',
        order: filters.get('order') || '',
        group: filters.get('group') || '',
        habitat: filters.get('habitat') || '',
        params: filters.toString(),
        status: 'DaDuyet',
        createdAt: new Date().toISOString().slice(0, 10)
      };
      items.unshift(newEntry);
      localStorage.setItem(key, JSON.stringify(items));
      if (window.WIKI_STORE && typeof window.WIKI_STORE.addToCollection === 'function') {
        window.WIKI_STORE.addToCollection(Object.assign({ type: 'search' }, newEntry));
      }
      dialog.close();
      WIKI_SHELL.showToast('Đã lưu bộ lọc','Mở lại trong Tìm kiếm đã lưu.');
    } catch (_) { warning.textContent = 'Thiết bị không lưu được. Bạn vẫn có thể dùng bộ lọc trong trang này.'; }
  };
  render();
})();
