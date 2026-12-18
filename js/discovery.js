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
    const groups = $('directory-groups');
    const all = 'Tất cả';
    let selected = all;
    let showExtra = false;
    for (const group of [all,...WIKI_MANIFEST.MENU_GROUPS]) {
      const button = node('button',group,'ds-chip');
      button.dataset.group = group;
      button.onclick = () => { selected = group; render(); };
      groups.append(button);
    }
    const extraToggle = node('button','Hiện trang chuyên sâu','ds-chip');
    extraToggle.dataset.extraToggle = '1';
    extraToggle.onclick = () => { showExtra = !showExtra; render(); };
    groups.append(extraToggle);
    function render() {
      const role = WIKI_SHELL.getCurrentRole();
      const hasQuery = fold(query.value).length > 0;
      const pages = WIKI_MANIFEST.getManifestForRole(role).allowedPages.filter(p =>
        (showExtra || hasQuery || p.showInNav) && WIKI_MANIFEST.MENU_GROUPS.includes(p.menuGroup) && p.code !== 'P96' && (selected === all || selected === p.menuGroup)
        && match([p.title,p.description,p.menuGroup,p.code].join(' '),query.value));
      for (const button of groups.children) {
        if (button.dataset.extraToggle) button.setAttribute('aria-pressed', String(showExtra));
        else button.setAttribute('aria-pressed', String(button.dataset.group === selected));
      }
      extraToggle.textContent = showExtra ? 'Chỉ hiện mục chính' : 'Hiện trang chuyên sâu';
      $('result-count').textContent = pages.length + (showExtra || hasQuery ? ' trang · ' : ' mục chính · ') + WIKI_ROLES.getLabel(role);
      results.replaceChildren();
      for (const p of pages) {
        const link = node('a');
        link.href = WIKI_SHELL.href(p.route);
        const icon = node('span',p.icon,'material-symbols-outlined');
        icon.setAttribute('aria-hidden','true');
        const label = node('div');
        label.append(node('strong',p.title),node('p',p.description));
        link.append(icon,label,node('small',p.code));
        results.append(link);
      }
      if (!pages.length) empty(() => { query.value = ''; selected = all; showExtra = false; render(); });
    }
    query.addEventListener('input',render);
    window.addEventListener('wiki:role-change',render);
    window.addEventListener('wiki:manifest-change',render);
    render();
    return;
  }

  const form = $('search-controls');
  const data = WIKI_SPECIES;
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
        panel.append(node('small',s.code),node('em',s.genus),node('span',s.family));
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
      items.unshift({id:'SS-'+Date.now(), name:title, query:filters.get('q')||'', order:filters.get('order')||'',
        group:filters.get('group')||'', habitat:filters.get('habitat')||'', params:filters.toString(),
        status:'ĐãDuyệt', createdAt:new Date().toISOString().slice(0,10)});
      localStorage.setItem(key,JSON.stringify(items));
      dialog.close();
      WIKI_SHELL.showToast('Đã lưu bộ lọc','Mở lại trong Tìm kiếm đã lưu.');
    } catch (_) { warning.textContent = 'Thiết bị không lưu được. Bạn vẫn có thể dùng bộ lọc trong trang này.'; }
  };
  render();
})();
