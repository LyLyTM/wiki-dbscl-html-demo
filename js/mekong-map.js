// Historical sample records keep their original province names. Group only at display time.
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
      regions.push(`<path role="button" tabindex="0" class="atlas-region" data-area="${name}"
        aria-label="${label(name)}" style="--shade:${shade}%" d="${d}"/>`);
      labels.push(`<text data-label="${name}" x="${x}" y="${y}">${label(name)}</text>`);
    });
    // All path and label strings come from the bundled map, never URL parameters.
    stage.innerHTML = `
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
        ${paths.coast.map(d => '<path d="'+d+'"/>').join('')}
      </g>
      <path class="atlas-context" d="${paths.context}"/>
      ${historic ? '<path class="atlas-context" d="'+paths.north+'"/>' : ''}
      ${regions.join('')}
      <g class="rivers" pointer-events="none">${paths.rivers.map(d => '<path d="'+d+'"/>').join('')}</g>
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
      </g>`;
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
  return {current, legacy, unit, label, sources, describe, species, draw, highlight, mount};
})();
