// Bản ghi mẫu giữ nguyên tên tỉnh lịch sử; chỉ gộp theo 5 đơn vị ĐBSCL + Tây Ninh khi hiển thị.
window.MEKONG = (() => {
  const paths = window.MEKONG_PATHS;
  const current = Object.keys(paths.members);
  const legacy = Object.keys(paths.legacy).sort((a,b) => a.localeCompare(b, 'vi'));
  const unit = name => current.find(key => paths.members[key].includes(name));
  const label = name => name === 'Cần Thơ' ? 'TP. Cần Thơ' : name;
  const sources = name => (paths.members[name] || []).filter(item => legacy.includes(item));
  const describe = name => name === 'Tây Ninh'
    ? 'Long An + Tây Ninh · Chỉ có dữ liệu từ Long An cũ'
    : (paths.members[name] || []).map(label).join(' + ');
  const species = name => window.WIKI_SPECIES.filter(sp => sp.provinces.some(p => sources(name).includes(p)));
  const positions = {
    'Cần Thơ':[458,300,48], 'Đồng Tháp':[479,166,35], 'Vĩnh Long':[568,264,58],
    'An Giang':[306,221,57], 'Cà Mau':[354,421,32], 'Tây Ninh':[553,27,19]
  };
  const oldPositions = [[552,118],[442,91],[337,144],[276,233],[500,355],[576,176],[331,453],
    [418,400],[427,298],[515,253],[570,306],[619,229],[394,214]];
  const oldShades = [28,48,36,56,36,24,46,27,54,38,48,33,28];

  // Escape ký tự đặc biệt XML/SVG để phòng ngừa XSS
  function escapeXml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Kiểm tra trạng thái đã duyệt qua WIKI_STORE (fallback an toàn)
  function isApproved(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(status);
    }
    const s = String(status || '').trim().toLowerCase();
    return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
  }

  // Làm mờ tọa độ an toàn 5x5 km (0.045°) cho loài nhạy cảm IUCN VU/EN/CR khi vai trò là guest/member/SYSTEM
  function redactObservation(obs, role) {
    if (!obs || typeof obs !== 'object') return null;
    if (window.WIKI_SCALE && window.WIKI_SCALE.SpatialGrid && typeof window.WIKI_SCALE.SpatialGrid.redactForRole === 'function') {
      return window.WIKI_SCALE.SpatialGrid.redactForRole(obs, role);
    }
    if (window.WIKI_STORE && typeof window.WIKI_STORE.maskCoordinates === 'function') {
      const masked = window.WIKI_STORE.maskCoordinates(obs, role);
      const out = Object.assign({}, obs);
      delete out.rawLat;
      delete out.rawLng;
      if (masked) {
        out.lat = masked.lat;
        out.lng = masked.lng;
        out.decimalLatitude = masked.lat;
        out.decimalLongitude = masked.lng;
        out.uncertaintyM = masked.uncertaintyM;
        out.redacted = !!masked.blurred;
      }
      return out;
    }
    const step = 0.045;
    const iucn = String(obs.iucn || '').toUpperCase();
    const isSensitive = !!(obs.sensitiveBlurred || obs.sensitiveTaxon || iucn === 'VU' || iucn === 'EN' || iucn === 'CR');
    const isPrivileged = role === 'expert' || role === 'admin' || role === 'director';
    const out = Object.assign({}, obs);
    delete out.rawLat;
    delete out.rawLng;
    const lat = Number(obs.lat);
    const lng = Number(obs.lng !== undefined ? obs.lng : obs.lon);
    if (isSensitive && !isPrivileged) {
      const safeLat = Number.isFinite(lat) ? lat : 10.00;
      const safeLng = Number.isFinite(lng) ? lng : 105.50;
      const qLat = Math.floor(safeLat / step);
      const qLng = Math.floor(safeLng / step);
      out.lat = Number(((qLat + 0.5) * step).toFixed(4));
      out.lng = Number(((qLng + 0.5) * step).toFixed(4));
      out.uncertaintyM = 5000;
      out.redacted = true;
    }
    return out;
  }

  // Lấy danh sách quan sát theo vùng đã áp dụng BR-02 và bảo vệ tọa độ 5x5 km
  function observations(name, roleOverride) {
    const role = roleOverride || (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function' ? window.WIKI_ROLES.getRole() : 'guest');
    let rawList = [];
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function') {
      rawList = window.WIKI_STORE.getVisibleObservations(role);
    } else if (Array.isArray(window.WIKI_OBSERVATIONS)) {
      rawList = role === 'guest'
        ? window.WIKI_OBSERVATIONS.filter(o => isApproved(o.status))
        : window.WIKI_OBSERVATIONS.slice();
    }
    const provSources = name ? sources(name) : [];
    const filtered = provSources.length
      ? rawList.filter(o => provSources.includes(o.province) || o.province === name)
      : rawList;
    return filtered.map(o => redactObservation(o, role)).filter(Boolean);
  }

  // Gom cụm điểm quan sát theo mức thu phóng qua WIKI_SCALE.SpatialGrid (có defensive guard)
  function aggregatedTiles(name, zoomLevel, roleOverride) {
    const role = roleOverride || (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function' ? window.WIKI_ROLES.getRole() : 'guest');
    const list = observations(name, role);
    if (window.WIKI_SCALE && window.WIKI_SCALE.SpatialGrid && typeof window.WIKI_SCALE.SpatialGrid.aggregateTiles === 'function') {
      return window.WIKI_SCALE.SpatialGrid.aggregateTiles(list, zoomLevel, role);
    }
    return list;
  }

  function draw(stage, historic, onSelect) {
    const shapes = historic ? paths.legacy : paths.current;
    const top = historic ? 0 : -134;
    const height = 603 - top;
    stage.setAttribute('viewBox', '0 ' + top + ' 760 ' + height);
    stage.classList.toggle('is-legacy', historic);
    stage.parentElement.style.setProperty('--atlas-height', height);
    const regions = [], labels = [];
    Object.entries(shapes).forEach(([name,d],i) => {
      const [x,y,shade] = historic ? [...oldPositions[i],oldShades[i]] : positions[name];
      const safeName = escapeXml(name);
      const safeLabel = escapeXml(label(name));
      const safePath = escapeXml(d);
      regions.push(`<path role="button" tabindex="0" class="atlas-region" data-area="${safeName}"
        aria-label="${safeLabel}" style="--shade:${Number(shade) || 0}%" d="${safePath}"/>`);
      labels.push(`<text data-label="${safeName}" x="${Number(x) || 0}" y="${Number(y) || 0}">${safeLabel}</text>`);
    });
    // Dựng cây SVG bằng DOMParser an toàn (zero innerHTML) từ dữ liệu bản đồ nội bộ
    const svgSource = `<svg xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="atlas-water" x2=".8" y2="1">
          <stop stop-color="var(--accent-soft)"/><stop offset="1" stop-color="var(--sea)"/>
        </linearGradient>
        <pattern id="atlas-grid" x="110" y="54.8" width="100" height="101.5" patternUnits="userSpaceOnUse">
          <path d="M100 0H0V101.5" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="4 4" fill="none"/>
        </pattern>
      </defs>
      <rect width="760" y="${top}" height="${height}" fill="url(#atlas-water)"/>
      <g fill="none" stroke="var(--surface)" opacity=".52" pointer-events="none">
        ${paths.coast.map(d => '<path d="' + escapeXml(d) + '"/>').join('')}
      </g>
      <path class="atlas-context" d="${escapeXml(paths.context)}"/>
      ${historic ? '<path class="atlas-context" d="' + escapeXml(paths.north) + '"/>' : ''}
      ${regions.join('')}
      <g class="rivers" pointer-events="none">${paths.rivers.map(d => '<path d="' + escapeXml(d) + '"/>').join('')}</g>
      <g id="wgs84-grid-overlay" pointer-events="none" aria-hidden="true">
        <rect width="760" y="${top}" height="${height}" fill="url(#atlas-grid)"/>
        <text x="110" y="591">104°E</text><text x="510" y="591">106°E</text>
        <text x="24" y="258">10°N</text><text x="24" y="461">9°N</text>
      </g>
      <g class="atlas-context-labels" pointer-events="none" aria-hidden="true">
        <text x="207" y="${historic ? 71 : 8}">CAMPUCHIA</text>
        <text x="666" y="90" style="letter-spacing:1px">TP. HCM</text>
        <text x="141" y="366">VỊNH THÁI LAN</text>
        <text x="610" y="471">BIỂN ĐÔNG</text>
      </g>
      <g class="atlas-labels" aria-hidden="true">
        ${labels.join('')}
        <text x="122" y="257" data-label="${historic ? 'Kiên Giang' : 'An Giang'}" style="font-size:14px">Phú Quốc</text>
        ${historic ? '' : '<text class="linked-caption" x="553" y="48" data-label="Tây Ninh">VÙNG LIÊN KẾT</text>'}
      </g>
      <g class="atlas-compass" transform="translate(689 526)" aria-hidden="true">
        <circle r="31" fill="var(--surface)" fill-opacity=".68" stroke="currentColor"/>
        <path d="M0-21L10 15L0 8L-10 15Z" fill="currentColor"/><path d="M0-21V8L-10 15Z" fill="var(--accent)"/>
        <text y="-39">N</text>
      </g>
      <g class="atlas-scale" transform="translate(58 537)" aria-hidden="true">
        <path d="M0 0v7h91v-7M45 7V0" fill="none" stroke="currentColor" stroke-width="2"/>
        <text y="-7">0</text><text x="91" y="-7">50 km</text>
      </g>
    </svg>`;
    const parsed = new DOMParser().parseFromString(svgSource, 'image/svg+xml');
    const nodes = Array.from(parsed.documentElement.childNodes).map(n => stage.ownerDocument.importNode(n, true));
    stage.replaceChildren(...nodes);
    stage.querySelectorAll('[data-area],[data-label]').forEach(el => {
      const choose = () => onSelect(el.dataset.area || el.dataset.label);
      el.addEventListener('click', choose);
      el.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        choose();
      });
    });
  }

  function highlight(stage, name) {
    stage.querySelectorAll('[data-area]').forEach(el => {
      el.setAttribute('aria-pressed', String(el.dataset.area === name));
    });
  }

  function mount(container, onSelect, initial) {
    const stage = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    stage.classList.add('mekong-map');
    stage.setAttribute('role','group');
    stage.setAttribute('aria-label','5 đơn vị vùng lõi ĐBSCL và Tây Ninh liên kết');
    container.replaceChildren(stage);
    const choose = name => {
      highlight(stage, name);
      onSelect(name);
    };
    draw(stage, false, choose);
    choose(unit(initial) || 'Đồng Tháp');
    return choose;
  }
  return {current, legacy, unit, label, sources, describe, species, observations, aggregatedTiles, draw, highlight, mount};
})();
