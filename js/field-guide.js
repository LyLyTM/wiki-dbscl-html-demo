// Public demo records mirror the cards in plants.html and diseases.html.
(function () {
  'use strict';
  const scenes = {
    2: 'Ruộng lúa vùng đồng bằng',
    3: 'Rừng ngập mặn cửa sông',
    4: 'Đồng lũ và đầm sen',
    5: 'Rừng tràm đất phèn',
    6: 'Vườn cây và kênh rạch'
  };
  const basePlants = [
    ['lua-mua-noi','Lúa mùa nổi','Oryza sativa','Đồng ngập sâu','An Giang','Mùa nước nổi','Thân lúa vươn theo mực nước. Khoảng trống giữa các bụi lúa là nơi trú của cá đồng.',2],
    ['sen-hong','Sen hồng','Nelumbo nucifera','Ao đầm nước ngọt','Đồng Tháp','Mùa nước nổi','Phiến lá tròn, không xẻ thùy. Cuống đính vào gần giữa mặt dưới của lá.',4],
    ['xoai-cat','Xoài cát Hòa Lộc','Mangifera indica','Vườn cây ven sông','Đồng Tháp','Mùa khô','Giống xoài gắn với vùng Hòa Lộc thuộc Tiền Giang cũ. Quả chín có thịt vàng, ít xơ.',6],
    ['quyt-hong','Quýt hồng','Citrus reticulata','Vườn cây trên cù lao','Vĩnh Long','Cuối năm','Quả tròn hơi dẹt, vỏ chuyển màu cam hồng khi chín. Lá có nhiều túi tinh dầu.',6],
    ['sau-rieng','Sầu riêng Ri6','Durio zibethinus','Đất vườn phù sa','Đồng Tháp','Đầu mùa mưa','Lá có mặt dưới ánh đồng. Hoa mọc thành chùm trên thân và cành lớn.',6],
    ['tram','Tràm','Melaleuca cajuputi','Rừng ngập nước trên đất phèn','An Giang','Quanh năm','Vỏ cây bong thành lớp mỏng. Tán rừng tạo nơi làm tổ cho nhiều loài chim nước.',5],
    ['duoc-doi','Đước đôi','Rhizophora apiculata','Bãi bồi nước mặn','Cà Mau','Quanh năm','Hệ rễ chống giữ phù sa ven biển, tạo khoảng trú cho tôm cá con.',3],
    ['mam-trang','Mắm trắng','Avicennia alba','Bãi bồi ven biển','Cà Mau','Quanh năm','Rễ thở nhô khỏi bùn. Cây tiên phong trên các bãi bồi mới hình thành.',3],
    ['dua-nuoc','Dừa nước','Nypa fruticans','Bờ sông nước lợ','Cần Thơ','Quanh năm','Tàu lá dài mọc lên từ thân nằm sâu trong lớp bùn ven sông.',3],
    ['luc-binh','Lục bình','Eichhornia crassipes','Kênh rạch nước ngọt','Đồng Tháp','Quanh năm','Cuống lá phồng giúp cây nổi. Bè lục bình dày có thể cản dòng chảy và che ánh sáng.',6]
  ].map(([id,title,latin,context,province,season,summary,scene]) =>
    ({id,title,latin,context,province,season,summary,scene,status:'DaDuyet'}));

  const baseDiseases = [
    ['dao-on','Đạo ôn','Pyricularia oryzae','Nấm','Lá, cổ bông','Vết hình thoi trên lá, tâm xám và viền nâu.',0],
    ['bac-la-vi-khuan','Bạc lá vi khuẩn','Xanthomonas oryzae pv. oryzae','Vi khuẩn','Lá','Vệt vàng nhạt chạy dọc mép lá, về sau chuyển màu bạc.',0],
    ['kho-van','Khô vằn','Rhizoctonia solani','Nấm','Bẹ lá','Vết loang hình bầu dục với các mảng sáng tối xen kẽ trên bẹ lá.',0],
    ['than-vang','Than vàng','Ustilaginoidea virens','Nấm','Hạt','Một số hạt trên bông biến thành khối tròn, màu vàng cam đến xanh ô liu.',0],
    ['lep-vang','Lép vàng vi khuẩn','Burkholderia glumae','Vi khuẩn','Hạt','Hạt lép, vỏ trấu đổi màu trong khi nhánh bông có thể còn xanh.',0],
    ['than-thu','Thán thư xoài','Colletotrichum gloeosporioides','Nấm','Lá non, quả','Mảng sẫm màu trên lá non và các đốm lõm trên vỏ quả.',2],
    ['loet-cam','Loét cam quýt','Xanthomonas citri subsp. citri','Vi khuẩn','Lá, quả','Đốm nổi có bề mặt sần, thường có quầng vàng quanh vết trên lá.',3]
  ].map(([id,title,latin,group,part,summary,index]) => {
    const host = basePlants[index];
    return {id,title,latin,group,part,summary,host,context:host.title,scene:host.scene,status:'DaDuyet'};
  });

  function getMergedCatalog() {
    const plantsMap = new Map(basePlants.map(p => [p.id, Object.assign({}, p)]));
    const diseasesMap = new Map(baseDiseases.map(d => [d.id, Object.assign({}, d)]));
    const visible = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleSpecies === 'function')
      ? window.WIKI_STORE.getVisibleSpecies()
      : (Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : []);
    // Giữ ẩn các bản đã bị Lưu trữ ở WIKI_STORE đối với cả basePlants/baseDiseases
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
      const cat = (window.WIKI_STORE.getState().speciesCatalog || []);
      cat.forEach(item => {
        if (item && window.WIKI_STORE.isArchivedStatus(item.status)) {
          plantsMap.delete(item.id);
          diseasesMap.delete(item.id);
        }
      });
    }
    visible.forEach(sp => {
      if (!sp || !sp.id) return;
      if (sp.group === 'plant') {
        const old = plantsMap.get(sp.id);
        plantsMap.set(sp.id, {
          id: sp.id,
          title: sp.name || (old && old.title) || sp.id,
          latin: sp.latin || (old && old.latin) || '',
          context: sp.habitat || (old && old.context) || 'Đồng bằng sông Cửu Long',
          province: (Array.isArray(sp.provinces) && sp.provinces.length ? sp.provinces.join(', ') : (old && old.province)) || 'ĐBSCL',
          season: (Array.isArray(sp.seasons) && sp.seasons.length ? sp.seasons.join(', ') : (old && old.season)) || 'Quanh năm',
          summary: sp.desc || sp.ecology || (old && old.summary) || '',
          scene: (old && old.scene) || 2,
          status: sp.status || 'DaDuyet',
          submittedBy: sp.submittedBy || ''
        });
      } else if (sp.group === 'disease') {
        const old = diseasesMap.get(sp.id);
        const hostPlant = (old && old.host) || plantsMap.get('lua-mua-noi') || Array.from(plantsMap.values())[0];
        diseasesMap.set(sp.id, {
          id: sp.id,
          title: sp.name || (old && old.title) || sp.id,
          latin: sp.latin || (old && old.latin) || '',
          group: sp.role || (old && old.group) || 'Tác nhân bệnh hại',
          part: sp.habitat || (old && old.part) || 'Cây trồng ĐBSCL',
          summary: sp.desc || sp.morphology || (old && old.summary) || '',
          host: hostPlant,
          context: (old && old.context) || (hostPlant ? hostPlant.title : 'Cây trồng ĐBSCL'),
          scene: (old && old.scene) || 2,
          status: sp.status || 'DaDuyet',
          submittedBy: sp.submittedBy || ''
        });
      }
    });
    return { plants: Array.from(plantsMap.values()), diseases: Array.from(diseasesMap.values()) };
  }

  function canManageItem(item) {
    if (!window.WIKI_STORE || typeof window.WIKI_STORE.getCurrentUser !== 'function') return false;
    const u = window.WIKI_STORE.getCurrentUser();
    if (!u || u.actorType === 'SYSTEM' || u.roleId === 'guest') return false;
    if (u.roleId === 'expert' || u.roleId === 'admin' || u.roleId === 'director') return true;
    return Boolean(item && item.submittedBy === u.userId && item.status === 'Nhap');
  }
  const $ = id => document.getElementById('fg-' + id);
  const params = new URLSearchParams(location.search);
  const element = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  function link(container, text, href) {
    const anchor = element('a', text);
    anchor.href = href;
    container.append(anchor);
  }
  function facts(rows) {
    for (const [term, value] of rows) {
      const row = document.createElement('div');
      row.append(element('dt', term), element('dd', value));
      $('facts').append(row);
    }
  }
  function scene(index) {
    $('image').src = '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_' + index + '.png';
    $('caption').textContent = 'Sinh cảnh minh họa · ' + scenes[index];
  }
  function choices(select, entries, id) {
    for (const entry of entries) select.add(new Option(entry.title, entry.id));
    select.value = id;
  }
  function showDetail(item, plant, diseasesList) {
    const kind = plant ? 'plant' : 'disease';
    const tabHash = plant ? '#tab-plant' : '#tab-disease';
    $('title').textContent = item.title;
    document.title = item.title + ' · Biosphere Wiki ĐBSCL';
    $('latin').textContent = item.latin;
    $('summary').textContent = item.summary;
    if ($('edit')) {
      $('edit').textContent = canManageItem(item) ? 'Sửa hồ sơ' : 'Đề xuất sửa';
      $('edit').href = 'species-edit.html?id=' + encodeURIComponent(item.id) + tabHash;
    }
    const existingArchiveBtn = document.getElementById('fg-archive-btn');
    if (existingArchiveBtn) existingArchiveBtn.remove();
    if ($('edit') && $('edit').parentElement && canManageItem(item)) {
      const archBtn = document.createElement('button');
      archBtn.type = 'button';
      archBtn.id = 'fg-archive-btn';
      archBtn.className = 'ds-btn ds-btn-secondary';
      archBtn.textContent = item.status === 'Nhap' ? 'Xóa bản nháp' : 'Lưu trữ / Xóa';
      archBtn.onclick = () => {
        if (!window.WIKI_STORE || typeof window.WIKI_STORE.deleteOrArchiveSpeciesEntity !== 'function') return;
        const res = window.WIKI_STORE.deleteOrArchiveSpeciesEntity(item.id, item.status === 'Nhap');
        if (res && res.ok) {
          if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
            window.WIKI_SHELL.showToast(res.deleted ? 'Đã xóa bản nháp' : 'Đã lưu trữ hồ sơ', item.title);
          }
          location.href = plant ? 'plants.html' : 'diseases.html';
        } else if (res && res.error && window.WIKI_SHELL) {
          window.WIKI_SHELL.showToast('Không thể thao tác', res.error, true);
        }
      };
      $('edit').parentElement.appendChild(archBtn);
    }
    scene(item.scene || 2);
    if ($('facts')) $('facts').replaceChildren();
    if ($('links')) $('links').replaceChildren();
    if (plant) {
      facts([['Sinh cảnh',item.context],['Địa bàn tiêu biểu',item.province],['Mùa quan sát',item.season]]);
      (diseasesList || []).filter(d => d.host && d.host.id === item.id).forEach(d =>
        link($('links'), d.title, 'disease-detail.html?id=' + encodeURIComponent(d.id)));
      link($('links'), 'Sinh cảnh đặc trưng', 'habitat.html');
      link($('links'), 'Lịch sinh học', 'season.html');
    } else {
      facts([['Nhóm tác nhân',item.group],['Cây chủ trong kho',item.context],['Bộ phận ghi nhận',item.part]]);
      if ($('compare')) $('compare').href = 'disease-compare.html?left=' + encodeURIComponent(item.id);
      if (item.host) link($('links'), item.host.title, 'plant-detail.html?id=' + encodeURIComponent(item.host.id));
      link($('links'), 'Các bệnh trên cây', 'diseases.html');
    }
    link($('links'), 'Thư viện tài liệu', 'references.html');
  }
  function editor(item, kind) {
    const form = $('form');
    const key = 'wiki_guide_v1:' + kind + ':' + item.id;
    const fields = ['title','latin','summary','context','source','notes'];
    let saved, dirty = false;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch (_) {}
    if (saved && fields.every(k => typeof saved[k] === 'string')) {
      item = saved;
      $('status').textContent = saved.pending ? 'Chờ duyệt · Bản mẫu trên thiết bị' : 'Đã khôi phục bản nháp.';
    }
    for (const name of fields) form.elements[name].value = item[name] || '';
    const preview = () => {
      document.querySelectorAll('[data-preview]').forEach(node => {
        node.textContent = form.elements[node.dataset.preview].value.trim() || 'Chưa nhập';
      });
    };
    preview();
    form.oninput = event => {
      if (event.target.name) {
        dirty = true;
        event.target.setCustomValidity(event.target.value.trim() ? '' : 'Vui lòng nhập nội dung.');
        $('status').textContent = 'Có thay đổi chưa lưu.';
        preview();
      }
    };
    function save(pending) {
      const draft = Object.fromEntries(new FormData(form));
      draft.pending = pending;
      try {
        localStorage.setItem(key, JSON.stringify(draft));
        dirty = false;
        $('status').textContent = pending ? 'Chờ duyệt · Đã ghi vào hàng đợi mô phỏng trên thiết bị.' : 'Đã lưu nháp trên thiết bị.';
      } catch (_) {
        $('status').textContent = 'Trình duyệt không thể lưu. Hãy sao chép nội dung trước khi rời trang.';
        return false;
      }
      return true;
    }
    $('save').onclick = () => save(false);
    form.onsubmit = event => {
      event.preventDefault();
      save(true);
    };
    $('select').onchange = () => {
      if (dirty && !save(false)) {
        $('select').value = params.get('id') || 'new';
        return;
      }
      location.search = '?id=' + $('select').value;
    };
  }
  function compare() {
    const catalog = getMergedCatalog();
    const diseases = catalog.diseases;
    const left = $('left'), right = $('right');
    const get = id => diseases.find(d => d.id === id);
    const first = get(params.get('left')) || diseases[0];
    const second = get(params.get('right'));
    choices(left, diseases, first.id);
    choices(right, diseases, (second && second !== first ? second : diseases.find(d => d !== first)).id);
    const rows = [
      ['Tên bệnh','title'], ['Cây chủ trong kho','context'], ['Nhóm tác nhân','group'],
      ['Tên khoa học','latin'], ['Bộ phận ghi nhận','part'], ['Đặc điểm','summary']
    ];
    function render() {
      const a = get(left.value), b = get(right.value);
      for (const s of [left,right]) {
        for (const option of s.options) option.disabled = option.value === (s === left ? b : a).id;
      }
      $('comparison').replaceChildren();
      $('more').replaceChildren();
      for (const [label,key] of rows) {
        if ($('only').checked && a[key] === b[key]) continue;
        const row = document.createElement('div');
        row.append(element('dt',label),element('dd',a[key]),element('dd',b[key]));
        $('comparison').append(row);
      }
      $('count').textContent = $('comparison').childElementCount + ' / ' + rows.length + ' mục';
      for (const item of [a,b]) link($('more'), 'Xem ' + item.title, 'disease-detail.html?id=' + item.id);
      try { history.replaceState(null,'','?left=' + a.id + '&right=' + b.id); } catch (_) {}
    }
    left.onchange = right.onchange = $('only').onchange = render;
    $('swap').onclick = () => { [left.value,right.value] = [right.value,left.value]; render(); };
    render();
  }
  function isApproved(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(status);
    }
    const s = String(status || '').trim().toLowerCase();
    return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
  }
  function article() {
    const articles = window.WIKI_EDITORIAL_ARTICLES.concat((window.WIKI_EDITORIAL || [])
      .filter(a => isApproved(a.status))
      .map(a => ({ ...a, abstract: a.summary, year: a.publishedAt.slice(0,4),
        language: a.language === 'EN' ? 'Tiếng Anh' : 'Tiếng Việt',
        source:'Tạp chí Mekong', accessedAt:'Chưa ghi nhận' })));
    const current = articles.find(a => String(a.id) === params.get('id')) || articles[0];
    document.title = current.title + ' · Tạp chí Mekong';
    $('title').textContent = current.title;
    $('issue').textContent = 'Tạp chí Mekong · Tài liệu mẫu · ' + current.year;
    $('byline').textContent = current.authors;
    $('abstract').textContent = current.abstract;
    $('abstract').lang = current.language === 'Tiếng Anh' ? 'en' : 'vi';
    scene(({4103:3,4106:6})[current.id] || 2);
    facts([['Nguồn',current.source],['Ngôn ngữ',current.language],['DOI mẫu',current.doi || 'Chưa có dữ liệu'],
      ['Giấy phép',current.license || 'Chưa có dữ liệu trong hệ thống'],['Ngày truy cập',current.accessedAt]]);
    const citation = current.authors + ' (' + current.year + '). ' + current.title + '. ' + current.source + '.';
    $('reference').textContent = citation;
    $('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(citation);
        $('status').textContent = 'Đã sao chép trích dẫn.';
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents($('reference'));
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        $('status').textContent = 'Đã chọn trích dẫn. Dùng lệnh Sao chép của trình duyệt.';
      }
    };
    $('print').onclick = () => window.print();
    articles.filter(a => a !== current).slice(0,3).forEach(a => link($('links'), a.title, 'article-detail.html?id=' + a.id));
  }
  function init() {
    if ($('story')) return article();
    if ($('comparison')) return compare();
    if (!$('select')) return;
    const plant = location.pathname.endsWith('/plant-edit.html') || location.pathname.endsWith('/plant-detail.html');
    const catalog = getMergedCatalog();
    const items = plant ? catalog.plants.slice() : catalog.diseases.slice();
    if ($('form')) {
      items.unshift({id:'new',title:'Tạo hồ sơ mới'});
    }
    const item = items.find(entry => entry.id === params.get('id')) || items[0];
    if (!item) return;
    $('select').replaceChildren();
    choices($('select'), items, item.id);
    if ($('form')) return editor(item.id === 'new' ? {id:'new'} : item, plant ? 'plant' : 'disease');
    $('select').onchange = () => { location.search = '?id=' + $('select').value; };
    showDetail(item, plant, catalog.diseases);
    if (!window._fgStoreBound) {
      window._fgStoreBound = true;
      window.addEventListener('wiki:storechange', () => init());
      window.addEventListener('wiki:rolechange', () => init());
      window.addEventListener('wiki:role-change', () => init());
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
