// Bộ icon SVG khoa học (window.WIKI_ICONS) & Đồ họa Vector SVG tương tác (window.WIKI_ART)
// Dùng currentColor & token CSS 9 màu — hoàn toàn tương thích Light/Dark Mode, ZERO emoji thô, ZERO base64, ZERO innerHTML.

(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function safeSvgUrl(url) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.safeUrl === 'function') {
      return window.WIKI_DOM.safeUrl(url);
    }
    var raw = String(url === undefined || url === null ? '' : url).trim();
    if (!raw) return '';
    var cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, '');
    if (/^(javascript|data|vbscript):/i.test(cleaned)) return '';
    return cleaned;
  }

  function createSvgEl(tag, attrs, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.svgEl === 'function') {
      return window.WIKI_DOM.svgEl(tag, attrs, children);
    }
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === undefined || v === null || v === false) return;
        if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'xlink:href') {
          var ok = safeSvgUrl(v);
          if (ok) node.setAttribute(k, ok);
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null && children !== false) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (ch) {
        if (ch === undefined || ch === null || ch === false) return;
        if (typeof ch === 'string' || typeof ch === 'number') {
          node.appendChild(document.createTextNode(String(ch)));
        } else if (typeof ch === 'object' && typeof ch.nodeType === 'number') {
          node.appendChild(ch);
        }
      });
    }
    return node;
  }

  function buildShapes(parent, specs) {
    if (!Array.isArray(specs)) return parent;
    specs.forEach(function (item) {
      var tag = item[0];
      var attrs = item[1] || {};
      var sub = item[2];
      var child = createSvgEl(tag, attrs);
      if (Array.isArray(sub)) {
        buildShapes(child, sub);
      } else if (typeof sub === 'string' || typeof sub === 'number') {
        child.textContent = String(sub);
      }
      parent.appendChild(child);
    });
    return parent;
  }

  function serializeShapes(specs) {
    return specs.map(function (item) {
      var tag = item[0];
      var attrs = item[1] || {};
      var sub = item[2];
      var attrStr = Object.keys(attrs).map(function (k) {
        var v = attrs[k];
        if (v === undefined || v === null || v === false) return '';
        return ' ' + k + '="' + String(v).replace(/"/g, '&quot;') + '"';
      }).join('');
      if (Array.isArray(sub)) {
        return '<' + tag + attrStr + '>' + serializeShapes(sub) + '</' + tag + '>';
      }
      if (typeof sub === 'string' || typeof sub === 'number') {
        return '<' + tag + attrStr + '>' + String(sub) + '</' + tag + '>';
      }
      return '<' + tag + attrStr + '/>';
    }).join('');
  }

  var ICON_SPECS = {
    insect: [
      ['ellipse', { cx: 12, cy: 13, rx: 3.5, ry: 5.5 }],
      ['circle', { cx: 12, cy: 6.5, r: 2 }],
      ['path', { d: 'M10 4.5 7.5 2M14 4.5 16.5 2M8.5 10 4 8M15.5 10 20 8M8.5 13 3.5 13M15.5 13 20.5 13M9 16 5 19.5M15 16 19 19.5' }]
    ],
    plant: [
      ['path', { d: 'M12 21V9' }],
      ['path', { d: 'M12 13c-4 0-7-3-7-7 4 0 7 3 7 7Z' }],
      ['path', { d: 'M12 11c0-4 3-7 7-7 0 4-3 7-7 7Z' }],
      ['path', { d: 'M8 21h8' }]
    ],
    fungus: [
      ['path', { d: 'M5 13a7 7 0 0 1 14 0H5Z' }],
      ['path', { d: 'M10 13v6a2 2 0 0 0 4 0v-6' }],
      ['circle', { cx: 9.5, cy: 9.5, r: '.7', fill: 'currentColor' }],
      ['circle', { cx: 14, cy: 10, r: '.8', fill: 'currentColor' }]
    ],
    enemy: [
      ['circle', { cx: 12, cy: 9, r: 3 }],
      ['circle', { cx: 12, cy: 15.5, r: 4 }],
      ['path', { d: 'M9 8 4 5M15 8 20 5M8.5 11 3 11.5M15.5 11 21 11.5M8.5 14 4 17.5M15.5 14 20 17.5M9.5 17.5 7 21M14.5 17.5 17 21' }]
    ],
    flame: [
      ['path', { d: 'M12 2.5c2 3.2 5.5 5.4 5.5 10a5.5 5.5 0 1 1-11 0c0-2.5 1.1-4.5 2.4-6.2.4 1.6 1.3 2.5 2.3 2.8-.2-2.4.2-4.6.8-6.6Z' }]
    ],
    microscope: [
      ['path', { d: 'M6 19h12M9 19v-3h6v3' }],
      ['path', { d: 'm11 4 4 4-3 3-4-4Z' }],
      ['path', { d: 'M13 7a6 6 0 0 1 2 11M7 14h6' }]
    ],
    shield: [
      ['path', { d: 'M12 2.5 4.5 6v6c0 5 3.3 8.8 7.5 9.8 4.2-1 7.5-4.8 7.5-9.8V6L12 2.5Z' }],
      ['path', { d: 'm9 12 2 2 4-4' }]
    ],
    jetson: [
      ['rect', { x: 5, y: 5, width: 14, height: 14, rx: 2.5 }],
      ['rect', { x: 9, y: 9, width: 6, height: 6, rx: 1 }],
      ['path', { d: 'M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3' }]
    ],
    award: [
      ['circle', { cx: 12, cy: 9, r: 5.5 }],
      ['path', { d: 'M9 14v7l3-2 3 2v-7' }]
    ],
    compass: [
      ['circle', { cx: 12, cy: 12, r: 9 }],
      ['polygon', { points: '15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5', fill: 'currentColor', 'fill-opacity': '0.22' }]
    ],
    leaf: [
      ['path', { d: 'M19 5c-8 0-14 5-14 13 8 0 14-5 14-13Z' }],
      ['path', { d: 'M5 18c4-4 8-7 12-9' }]
    ],
    droplet: [
      ['path', { d: 'M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z' }]
    ],
    mapPin: [
      ['path', { d: 'M12 21s6.5-5.3 6.5-10.8a6.5 6.5 0 1 0-13 0C5.5 15.7 12 21 12 21Z' }],
      ['circle', { cx: 12, cy: 10, r: 2.2 }]
    ],
    book: [
      ['path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z' }],
      ['path', { d: 'M4 18.5A2.5 2.5 0 0 1 6.5 16H20' }]
    ],
    database: [
      ['ellipse', { cx: 12, cy: 6, rx: 7.5, ry: 3 }],
      ['path', { d: 'M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6' }],
      ['path', { d: 'M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6' }]
    ],
    lock: [
      ['rect', { x: 5, y: 11, width: 14, height: 9.5, rx: 2 }],
      ['path', { d: 'M8 11V7.5a4 4 0 0 1 8 0V11' }]
    ],
    check: [
      ['circle', { cx: 12, cy: 12, r: 9 }],
      ['path', { d: 'm8.5 12.2 2.4 2.4 4.8-5' }]
    ],
    alert: [
      ['path', { d: 'M12 3.5 2.5 19.5h19L12 3.5Z' }],
      ['path', { d: 'M12 9.5v4.5M12 17h.01' }]
    ],
    sparkles: [
      ['path', { d: 'M12 3 13.8 8.2 19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z' }],
      ['path', { d: 'M18.5 15.5 19.3 18 21.8 18.8 19.3 19.6 18.5 22 17.7 19.6 15.2 18.8 17.7 18Z' }]
    ],
    radar: [
      ['circle', { cx: 12, cy: 12, r: 9 }],
      ['circle', { cx: 12, cy: 12, r: 5, 'stroke-dasharray': '2 2' }],
      ['path', { d: 'M12 12l6.2-6.2' }],
      ['circle', { cx: 12, cy: 12, r: 1.5, fill: 'currentColor' }]
    ],
    dna: [
      ['path', { d: 'M7 3c0 5 10 5 10 10s-10 5-10 8M17 3c0 5-10 5-10 10s10 5 10 8' }],
      ['path', { d: 'M8.5 6h7M9 12h6M8.5 18h7' }]
    ],
    camera: [
      ['path', { d: 'M4 7.5h3l1.5-2h7l1.5 2h3a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5Z' }],
      ['circle', { cx: 12, cy: 13.5, r: 3.2 }]
    ],
    chart: [
      ['path', { d: 'M4 19.5h16M7 16v-5M12 16V7M17 16v-8' }]
    ],
    users: [
      ['circle', { cx: 9, cy: 8.5, r: 3 }],
      ['circle', { cx: 16.5, cy: 9.5, r: 2.2 }],
      ['path', { d: 'M3.5 19.5c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5' }],
      ['path', { d: 'M15 15c2.2.3 4 1.6 4.8 4.5' }]
    ],
    search: [
      ['circle', { cx: 11, cy: 11, r: 6.5 }],
      ['path', { d: 'm16 16 4.5 4.5' }]
    ]
  };

  window.WIKI_ICONS = (function () {
    var PATHS = {};
    Object.keys(ICON_SPECS).forEach(function (k) {
      PATHS[k] = serializeShapes(ICON_SPECS[k]);
    });

    function get(name, size) {
      var sz = Number(size) || 18;
      var body = PATHS[name] || PATHS.leaf;
      return '<svg class="ds-icon" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
    }

    function create(name, size) {
      var sz = Number(size) || 18;
      var specs = ICON_SPECS[name] || ICON_SPECS.leaf;
      var svg = createSvgEl('svg', {
        class: 'ds-icon',
        width: sz,
        height: sz,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.85',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true'
      });
      return buildShapes(svg, specs);
    }

    function speciesIconName(sp) {
      if (!sp) return 'leaf';
      if (sp.group === 'disease') return 'fungus';
      if (sp.group === 'plant') return 'plant';
      if (sp.tag && sp.tag.indexOf('Thiên địch') !== -1) return 'enemy';
      return 'insect';
    }

    return {
      PATHS: PATHS,
      get: get,
      render: get,
      create: create,
      speciesIconName: speciesIconName
    };
  })();

  window.WIKI_ART = (function () {
    function escSvg(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      });
    }

    var PROVINCE_COORDS = [
      [196, 56, 'Long An', 'end'],
      [88, 92, 'An Giang', 'end'],
      [148, 92, 'Đồng Tháp', 'start'],
      [212, 108, 'Tiền Giang', 'start'],
      [234, 146, 'Bến Tre', 'start'],
      [172, 144, 'Vĩnh Long', 'end'],
      [138, 162, 'Cần Thơ', 'end'],
      [130, 198, 'Hậu Giang', 'end'],
      [212, 188, 'Trà Vinh', 'start'],
      [174, 218, 'Sóc Trăng', 'start'],
      [68, 152, 'Kiên Giang', 'end'],
      [132, 248, 'Bạc Liêu', 'start'],
      [84, 272, 'Cà Mau', 'end']
    ];

    function mekongMapNode(options) {
      var opts = options || {};
      var selected = opts.selectedProvince || '';
      var counts = opts.counts || {};
      var svg = createSvgEl('svg', {
        viewBox: '-28 0 356 310',
        fill: 'none',
        role: 'img',
        'aria-label': 'Bản đồ tương tác 13 tỉnh Đồng bằng sông Cửu Long'
      });

      var grid = createSvgEl('g', {
        stroke: 'currentColor',
        'stroke-opacity': '0.12',
        'stroke-width': '0.7',
        'stroke-dasharray': '3 3'
      });
      buildShapes(grid, [
        ['line', { x1: -10, y1: 68, x2: 314, y2: 68 }],
        ['line', { x1: -10, y1: 148, x2: 314, y2: 148 }],
        ['line', { x1: -10, y1: 228, x2: 314, y2: 228 }],
        ['line', { x1: 90, y1: 16, x2: 90, y2: 294 }],
        ['line', { x1: 170, y1: 16, x2: 170, y2: 294 }],
        ['line', { x1: 250, y1: 16, x2: 250, y2: 294 }]
      ]);
      svg.appendChild(grid);

      buildShapes(svg, [
        ['text', { x: 24, y: 64, 'font-size': 7, 'font-family': 'var(--font-mono)', fill: 'currentColor', 'fill-opacity': '0.45' }, "10°30'N"],
        ['text', { x: 24, y: 224, 'font-size': 7, 'font-family': 'var(--font-mono)', fill: 'currentColor', 'fill-opacity': '0.45' }, "9°00'N"],
        ['path', { d: 'M26 112c5-4 11 2 10 12-1 8-6 13-11 10-4-3-3-18 1-22z', fill: 'currentColor', 'fill-opacity': '0.12', stroke: 'currentColor', 'stroke-opacity': '0.4', 'stroke-width': '1' }],
        ['path', { d: 'M74 68c16-14 48-12 72-18 28-8 58-22 86-12 18 6 24 28 16 44-8 14 22 30 22 52 0 22-22 44-42 66-22 24-58 48-84 68-16 12-36 28-56 26-18-2-24-22-18-46 6-24-12-40-20-62-8-22-6-58 8-82 6-10 10-28 16-36z', fill: 'currentColor', 'fill-opacity': '0.08', stroke: 'currentColor', 'stroke-opacity': '0.42', 'stroke-width': '1.5' }],
        ['path', { d: 'M84 52c22 28 52 54 88 80 28 20 56 24 80 22M138 92c28 22 64 46 96 74M88 78c18 38 42 74 74 106 24 24 38 40 50 50', stroke: 'currentColor', 'stroke-opacity': '0.45', 'stroke-width': '2', 'stroke-linecap': 'round' }],
        ['path', { d: 'M196 144c24 8 42 18 54 28M172 178c20 12 36 22 44 34', stroke: 'currentColor', 'stroke-opacity': '0.32', 'stroke-width': '1.4', 'stroke-linecap': 'round' }],
        ['g', { transform: 'translate(278,38)', stroke: 'currentColor', 'stroke-opacity': '0.55' }, [
          ['circle', { r: 13, 'stroke-width': '0.9', fill: 'none' }],
          ['path', { d: 'M0-10L3 0 0 10-3 0Z', fill: 'currentColor', 'fill-opacity': '0.65' }],
          ['text', { x: -3.2, y: -15, 'font-size': 7.5, 'font-family': 'var(--font-mono)', fill: 'currentColor', stroke: 'none' }, 'B']
        ]]
      ]);

      PROVINCE_COORDS.forEach(function (p) {
        var name = p[2];
        var isActive = selected === name;
        var tx = p[3] === 'start' ? p[0] + 10 : p[0] - 10;
        var labelSuffix = counts[name] !== undefined ? (' (' + counts[name] + ')') : '';
        var g = createSvgEl('g', {
          class: 'map-node' + (isActive ? ' is-selected' : ''),
          'data-province': name,
          tabindex: '0',
          role: 'button',
          'aria-pressed': isActive ? 'true' : 'false',
          'aria-label': 'Chọn tỉnh ' + name + labelSuffix
        });
        buildShapes(g, [
          ['circle', {
            class: 'map-halo',
            cx: p[0],
            cy: p[1],
            r: isActive ? 12 : 8,
            fill: isActive ? 'var(--primary)' : 'currentColor',
            'fill-opacity': isActive ? '0.26' : '0.14'
          }],
          ['circle', {
            class: 'map-dot',
            cx: p[0],
            cy: p[1],
            r: isActive ? 5 : 3.6,
            fill: isActive ? 'var(--primary-strong)' : 'currentColor',
            stroke: 'var(--surface)',
            'stroke-width': '1.5'
          }],
          ['text', {
            x: tx,
            y: p[1] + 3,
            'text-anchor': p[3],
            'font-size': isActive ? '9.5' : '8.4',
            'font-weight': isActive ? '800' : '700',
            'font-family': 'var(--font-sans)',
            fill: isActive ? 'var(--primary-strong)' : 'currentColor'
          }, name + labelSuffix]
        ]);
        svg.appendChild(g);
      });

      return svg;
    }

    function mekongMapSVG(options) {
      var opts = options || {};
      var selected = opts.selectedProvince || '';
      var counts = opts.counts || {};
      var dots = PROVINCE_COORDS.map(function (p) {
        var name = escSvg(p[2]);
        var isActive = selected === p[2];
        var tx = p[3] === 'start' ? p[0] + 10 : p[0] - 10;
        var labelSuffix = counts[p[2]] !== undefined ? (' (' + escSvg(counts[p[2]]) + ')') : '';
        return '<g class="map-node' + (isActive ? ' is-selected' : '') + '" data-province="' + name + '" tabindex="0" role="button" aria-pressed="' + (isActive ? 'true' : 'false') + '" aria-label="Chọn tỉnh ' + name + labelSuffix + '">' +
          '<circle class="map-halo" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (isActive ? '12' : '8') + '" fill="' + (isActive ? 'var(--primary)' : 'currentColor') + '" fill-opacity="' + (isActive ? '0.26' : '0.14') + '"/>' +
          '<circle class="map-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (isActive ? '5' : '3.6') + '" fill="' + (isActive ? 'var(--primary-strong)' : 'currentColor') + '" stroke="var(--surface)" stroke-width="1.5"/>' +
          '<text x="' + tx + '" y="' + (p[1] + 3) + '" text-anchor="' + p[3] + '" font-size="' + (isActive ? '9.5' : '8.4') + '" font-weight="' + (isActive ? '800' : '700') + '" font-family="var(--font-sans)" fill="' + (isActive ? 'var(--primary-strong)' : 'currentColor') + '">' + name + labelSuffix + '</text>' +
        '</g>';
      }).join('');

      return '<svg viewBox="-28 0 356 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ tương tác 13 tỉnh Đồng bằng sông Cửu Long">' +
        '<g stroke="currentColor" stroke-opacity="0.12" stroke-width="0.7" stroke-dasharray="3 3">' +
          '<line x1="-10" y1="68" x2="314" y2="68"/><line x1="-10" y1="148" x2="314" y2="148"/><line x1="-10" y1="228" x2="314" y2="228"/>' +
          '<line x1="90" y1="16" x2="90" y2="294"/><line x1="170" y1="16" x2="170" y2="294"/><line x1="250" y1="16" x2="250" y2="294"/>' +
        '</g>' +
        '<text x="24" y="64" font-size="7" font-family="var(--font-mono)" fill="currentColor" fill-opacity="0.45">10°30\'N</text>' +
        '<text x="24" y="224" font-size="7" font-family="var(--font-mono)" fill="currentColor" fill-opacity="0.45">9°00\'N</text>' +
        '<path d="M26 112c5-4 11 2 10 12-1 8-6 13-11 10-4-3-3-18 1-22z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.4" stroke-width="1"/>' +
        '<path d="M74 68c16-14 48-12 72-18 28-8 58-22 86-12 18 6 24 28 16 44-8 14 22 30 22 52 0 22-22 44-42 66-22 24-58 48-84 68-16 12-36 28-56 26-18-2-24-22-18-46 6-24-12-40-20-62-8-22-6-58 8-82 6-10 10-28 16-36z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.42" stroke-width="1.5"/>' +
        '<path d="M84 52c22 28 52 54 88 80 28 20 56 24 80 22M138 92c28 22 64 46 96 74M88 78c18 38 42 74 74 106 24 24 38 40 50 50" stroke="currentColor" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M196 144c24 8 42 18 54 28M172 178c20 12 36 22 44 34" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.4" stroke-linecap="round"/>' +
        '<g transform="translate(278,38)" stroke="currentColor" stroke-opacity="0.55">' +
          '<circle r="13" stroke-width="0.9" fill="none"/><path d="M0-10L3 0 0 10-3 0Z" fill="currentColor" fill-opacity="0.65"/><text x="-3.2" y="-15" font-size="7.5" font-family="var(--font-mono)" fill="currentColor" stroke="none">B</text>' +
        '</g>' +
        dots +
      '</svg>';
    }

    function mountInteractiveMekongMap(container, options) {
      if (!container) return;
      var opts = options || {};
      var current = opts.selectedProvince || 'Đồng Tháp';
      function draw() {
        container.replaceChildren(mekongMapNode({ selectedProvince: current, counts: opts.counts || {} }));
        container.querySelectorAll('.map-node[data-province]').forEach(function (node) {
          function activate() {
            current = node.getAttribute('data-province');
            draw();
            if (typeof opts.onSelect === 'function') opts.onSelect(current);
          }
          node.addEventListener('click', activate);
          node.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activate();
            }
          });
        });
      }
      draw();
    }

    // Helper SVG Heatmap (P84 Xâm nhập mặn 13×12, P82 Lịch lúa...)
    function heatmapSVG(rows, cols, matrix, options) {
      var opts = options || {};
      var maxVal = Number(opts.maxVal) || 20;
      var cellW = Number(opts.cellW) || 34;
      var cellH = Number(opts.cellH) || 24;
      var labelW = Number(opts.labelW) || 96;
      var padTop = 28;
      var width = labelW + cols.length * cellW + 16;
      var height = padTop + rows.length * cellH + 14;
      var colHeaders = cols.map(function (c, ci) {
        return '<text x="' + (labelW + ci * cellW + cellW / 2) + '" y="18" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--muted)">' + escSvg(c) + '</text>';
      }).join('');
      var body = rows.map(function (r, ri) {
        var rowVals = matrix[ri] || [];
        var cells = cols.map(function (c, ci) {
          var v = Number(rowVals[ci]) || 0;
          var ratio = Math.max(0, Math.min(1, v / maxVal));
          var fill = ratio >= 0.65
            ? 'color-mix(in srgb, var(--danger) ' + Math.round(35 + ratio * 55) + '%, var(--surface))'
            : 'color-mix(in srgb, var(--primary) ' + Math.round(10 + ratio * 65) + '%, var(--surface))';
          var txtColor = ratio >= 0.6 ? '#FFFFFF' : 'var(--ink)';
          return '<g class="ds-heatmap-cell" data-row="' + escSvg(r) + '" data-col="' + escSvg(c) + '" data-val="' + v + '">' +
            '<rect x="' + (labelW + ci * cellW + 2) + '" y="' + (padTop + ri * cellH + 2) + '" width="' + (cellW - 4) + '" height="' + (cellH - 4) + '" rx="5" fill="' + fill + '" stroke="var(--border)" stroke-width="0.6"/>' +
            '<text x="' + (labelW + ci * cellW + cellW / 2) + '" y="' + (padTop + ri * cellH + cellH / 2 + 3.5) + '" text-anchor="middle" font-family="var(--font-mono)" font-size="9" font-weight="600" fill="' + txtColor + '">' + v + '</text>' +
          '</g>';
        }).join('');
        return '<text x="' + (labelW - 8) + '" y="' + (padTop + ri * cellH + cellH / 2 + 3.5) + '" text-anchor="end" font-family="var(--font-sans)" font-size="10.5" font-weight="600" fill="var(--ink)">' + escSvg(r) + '</text>' + cells;
      }).join('');
      return '<svg viewBox="0 0 ' + width + ' ' + height + '" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + escSvg(opts.ariaLabel || 'Biểu đồ nhiệt SVG') + '">' + colHeaders + body + '</svg>';
    }

    // Helper SVG Radar (P88 Radar dịch hại, P90 Đa dạng sinh học...)
    function radarSVG(axes, series, options) {
      var opts = options || {};
      var size = Number(opts.size) || 280;
      var cx = size / 2;
      var cy = size / 2;
      var r = size * 0.34;
      var n = Math.max(3, axes.length);
      var rings = [0.25, 0.5, 0.75, 1].map(function (scale) {
        var pts = axes.map(function (_, i) {
          var ang = (Math.PI * 2 * i) / n - Math.PI / 2;
          return (cx + Math.cos(ang) * r * scale).toFixed(1) + ',' + (cy + Math.sin(ang) * r * scale).toFixed(1);
        }).join(' ');
        return '<polygon points="' + pts + '" fill="none" stroke="var(--border)" stroke-width="1"/>';
      }).join('');
      var spokes = axes.map(function (label, i) {
        var ang = (Math.PI * 2 * i) / n - Math.PI / 2;
        var x2 = cx + Math.cos(ang) * r;
        var y2 = cy + Math.sin(ang) * r;
        var lx = cx + Math.cos(ang) * (r + 18);
        var ly = cy + Math.sin(ang) * (r + 18);
        return '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="var(--border)" stroke-width="1"/>' +
          '<text x="' + lx.toFixed(1) + '" y="' + (ly + 3).toFixed(1) + '" text-anchor="middle" font-family="var(--font-sans)" font-size="9.5" font-weight="600" fill="var(--ink)">' + escSvg(label) + '</text>';
      }).join('');
      var polys = (series || []).map(function (s, idx) {
        var color = s.danger ? 'var(--danger)' : (idx === 0 ? 'var(--primary)' : 'var(--accent)');
        var pts = axes.map(function (_, i) {
          var val = Math.max(0, Math.min(1, Number((s.values || [])[i]) || 0));
          var ang = (Math.PI * 2 * i) / n - Math.PI / 2;
          return (cx + Math.cos(ang) * r * val).toFixed(1) + ',' + (cy + Math.sin(ang) * r * val).toFixed(1);
        }).join(' ');
        return '<polygon points="' + pts + '" fill="' + color + '" fill-opacity="0.18" stroke="' + color + '" stroke-width="2"/>';
      }).join('');
      return '<svg viewBox="0 0 ' + size + ' ' + size + '" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + escSvg(opts.ariaLabel || 'Biểu đồ radar SVG') + '">' + rings + spokes + polys + '</svg>';
    }

    // Helper SVG Confusion Matrix (P103 YOLOv12-Insect20)
    function confusionMatrixSVG(labels, matrix, options) {
      var opts = options || {};
      var cell = 42;
      var labelW = 96;
      var padTop = 68;
      var padRight = 48;
      var width = labelW + labels.length * cell + padRight;
      var height = padTop + labels.length * cell + 16;
      var colHeaders = labels.map(function (lb, ci) {
        var cx = labelW + ci * cell + cell / 2;
        var cy = padTop - 10;
        return '<text x="' + cx + '" y="' + cy + '" text-anchor="start" transform="rotate(-35 ' + cx + ' ' + cy + ')" font-family="var(--font-sans)" font-size="9.5" font-weight="600" fill="var(--muted)">' + escSvg(lb) + '</text>';
      }).join('');
      var rows = labels.map(function (lb, ri) {
        var rowVals = matrix[ri] || [];
        var cells = labels.map(function (_, ci) {
          var v = Number(rowVals[ci]) || 0;
          var isDiag = ri === ci;
          var bg = isDiag
            ? 'color-mix(in srgb, var(--primary) ' + Math.max(25, Math.min(90, v)) + '%, var(--surface))'
            : (v > 0 ? 'color-mix(in srgb, var(--danger) ' + Math.min(60, 12 + v * 6) + '%, var(--surface))' : 'var(--surface-2)');
          var fg = isDiag && v >= 55 ? '#FFFFFF' : 'var(--ink)';
          return '<rect x="' + (labelW + ci * cell + 2) + '" y="' + (padTop + ri * cell + 2) + '" width="' + (cell - 4) + '" height="' + (cell - 4) + '" rx="6" fill="' + bg + '" stroke="var(--border)" stroke-width="0.8"/>' +
            '<text x="' + (labelW + ci * cell + cell / 2) + '" y="' + (padTop + ri * cell + cell / 2 + 3.5) + '" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="' + fg + '">' + v + '</text>';
        }).join('');
        return '<text x="' + (labelW - 8) + '" y="' + (padTop + ri * cell + cell / 2 + 3.5) + '" text-anchor="end" font-family="var(--font-sans)" font-size="10" font-weight="600" fill="var(--ink)">' + escSvg(lb) + '</text>' + cells;
      }).join('');
      return '<svg viewBox="0 0 ' + width + ' ' + height + '" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + escSvg(opts.ariaLabel || 'Ma trận nhầm lẫn YOLOv12-Insect20') + '">' + colHeaders + rows + '</svg>';
    }

    var SPECIES_SPECS = {
      'ray-nau': [
        ['ellipse', { cx: 110, cy: 74, rx: 18, ry: 30, fill: 'currentColor', 'fill-opacity': '0.1', stroke: 'currentColor', 'stroke-width': '1.8' }],
        ['circle', { cx: 110, cy: 40, r: 10, fill: 'currentColor', 'fill-opacity': '0.16', stroke: 'currentColor', 'stroke-width': '1.8' }],
        ['path', { d: 'M104 33c-6-8-14-10-20-9M116 33c6-8 14-10 20-9', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round' }],
        ['path', { d: 'M98 52c-28-6-42 12-40 36 2 20 18 28 38 14M122 52c28-6 42 12 40 36-2 20-18 28-38 14', fill: 'currentColor', 'fill-opacity': '0.08', stroke: 'currentColor', 'stroke-width': '1.6' }],
        ['path', { d: 'M96 64c-16 4-26 16-24 28M124 64c16 4 26 16 24 28M98 58l-22-14M122 58l22-14M96 76l-30 4M124 76l30 4M100 94l-24 26M120 94l24 26', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round' }]
      ],
      'nhen-soi': [
        ['ellipse', { cx: 110, cy: 54, rx: 13, ry: 15, fill: 'currentColor', 'fill-opacity': '0.14', stroke: 'currentColor', 'stroke-width': '1.8' }],
        ['ellipse', { cx: 110, cy: 88, rx: 18, ry: 24, fill: 'currentColor', 'fill-opacity': '0.1', stroke: 'currentColor', 'stroke-width': '1.8' }],
        ['circle', { cx: 106, cy: 44, r: 1.6, fill: 'currentColor' }],
        ['circle', { cx: 114, cy: 44, r: 1.6, fill: 'currentColor' }],
        ['path', { d: 'M98 48L74 26 62 42M122 48l24-22 12 16M96 54L60 44 46 66M124 54l36-10 14 22M96 60L58 68 48 94M124 60l38 8 10 26M99 66L68 96 62 122M121 66l31 30 6 26', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]
      ],
      'sen-hong': [
        ['ellipse', { cx: 110, cy: 108, rx: 68, ry: 16, fill: 'currentColor', 'fill-opacity': '0.09', stroke: 'currentColor', 'stroke-width': '1.5' }],
        ['path', { d: 'M110 24c14 18 18 42 0 60-18-18-14-42 0-60z', fill: 'currentColor', 'fill-opacity': '0.16', stroke: 'currentColor', 'stroke-width': '1.7' }],
        ['path', { d: 'M110 84c-24-8-38-28-34-48 16 10 28 26 34 48zM110 84c24-8 38-28 34-48-16 10-28 26-34 48z', fill: 'currentColor', 'fill-opacity': '0.11', stroke: 'currentColor', 'stroke-width': '1.6' }]
      ],
      'lua-mua-noi': [
        ['path', { d: 'M40 108c24-6 48 6 72 0s48-6 68 0', stroke: 'currentColor', 'stroke-opacity': '0.38', 'stroke-width': '1.5' }],
        ['path', { d: 'M88 120c2-36 10-72 34-94M114 120c4-32 18-62 46-74', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }]
      ],
      'duoc-doi': [
        ['path', { d: 'M36 116h148', stroke: 'currentColor', 'stroke-opacity': '0.35', 'stroke-width': '1.6' }],
        ['path', { d: 'M110 34v52M110 68c-22 8-34 26-38 48M110 68c22 8 34 26 38 48', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
        ['ellipse', { cx: 110, cy: 34, rx: 34, ry: 18, fill: 'currentColor', 'fill-opacity': '0.14', stroke: 'currentColor', 'stroke-width': '1.6' }]
      ],
      'dao-on': [
        ['path', { d: 'M40 104C64 60 112 36 176 32c-22 44-72 72-136 72z', fill: 'currentColor', 'fill-opacity': '0.1', stroke: 'currentColor', 'stroke-width': '1.7' }],
        ['path', { d: 'M84 68c12-10 26-12 36-6-10 10-24 12-36 6z', fill: 'currentColor', 'fill-opacity': '0.28', stroke: 'currentColor', 'stroke-width': '1.4' }]
      ]
    };

    function speciesSVG(id) {
      var key = (id && typeof id === 'object') ? id.id : id;
      var specs = SPECIES_SPECS[key] || SPECIES_SPECS['sen-hong'];
      return '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' + serializeShapes(specs) + '</svg>';
    }

    function speciesSVGNode(id) {
      var key = (id && typeof id === 'object') ? id.id : id;
      var specs = SPECIES_SPECS[key] || SPECIES_SPECS['sen-hong'];
      var svg = createSvgEl('svg', { viewBox: '0 0 220 140', fill: 'none' });
      return buildShapes(svg, specs);
    }

    var HABITAT_SPECS = {
      'ruong-lua': [
        ['path', { d: 'M14 124h212M24 102h192', stroke: 'currentColor', 'stroke-opacity': '0.25', 'stroke-width': '1.4' }],
        ['path', { d: 'M56 124c2-26 10-52 24-68M116 124c2-28 12-56 26-72M174 124c2-24 10-48 22-62', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }]
      ],
      'ngap-man': [
        ['path', { d: 'M14 120c32-8 64 8 96 0s64-8 116 0', stroke: 'currentColor', 'stroke-opacity': '0.4', 'stroke-width': '1.8' }],
        ['path', { d: 'M84 48v44M84 74c-16 8-26 24-28 44M84 74c16 8 26 24 28 44', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }]
      ],
      'dong-lu': [
        ['path', { d: 'M16 114c28-6 56 6 84 0s56-6 84 0 28 4 40 0', stroke: 'currentColor', 'stroke-opacity': '0.38', 'stroke-width': '1.5' }],
        ['path', { d: 'M148 44c12 16 14 36 0 52-14-16-12-36 0-52z', fill: 'currentColor', 'fill-opacity': '0.15', stroke: 'currentColor', 'stroke-width': '1.5' }]
      ],
      'vuon-kenh': [
        ['path', { d: 'M20 124c48-10 92-12 200-4', stroke: 'currentColor', 'stroke-opacity': '0.35', 'stroke-width': '1.6' }],
        ['path', { d: 'M74 118c0-26 14-48 38-64', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }]
      ]
    };

    function habitatSVG(key) {
      var specs = HABITAT_SPECS[key] || HABITAT_SPECS['ruong-lua'];
      return '<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">' + serializeShapes(specs) + '</svg>';
    }

    function habitatSVGNode(key) {
      var specs = HABITAT_SPECS[key] || HABITAT_SPECS['ruong-lua'];
      var svg = createSvgEl('svg', { viewBox: '0 0 240 160', fill: 'none' });
      return buildShapes(svg, specs);
    }

    var ECO_WEB_SPECS = [
      ['path', { d: 'M84 52L224 52M84 128L224 128M70 72L70 108M240 72L240 108M92 66L218 118', stroke: 'currentColor', 'stroke-opacity': '0.45', 'stroke-width': '1.6', 'stroke-dasharray': '4 3' }],
      ['g', { 'font-family': 'var(--font-sans)', 'font-size': 11, 'font-weight': 700 }, [
        ['rect', { x: 18, y: 30, width: 104, height: 42, rx: 12, fill: 'var(--surface)', stroke: 'currentColor', 'stroke-width': '1.5' }],
        ['text', { x: 70, y: 55, 'text-anchor': 'middle', fill: 'currentColor' }, 'Cây lúa'],
        ['rect', { x: 198, y: 30, width: 104, height: 42, rx: 12, fill: 'var(--surface)', stroke: 'currentColor', 'stroke-width': '1.5' }],
        ['text', { x: 250, y: 55, 'text-anchor': 'middle', fill: 'currentColor' }, 'Rầy nâu'],
        ['rect', { x: 18, y: 106, width: 104, height: 42, rx: 12, fill: 'var(--surface)', stroke: 'currentColor', 'stroke-width': '1.5' }],
        ['text', { x: 70, y: 131, 'text-anchor': 'middle', fill: 'currentColor' }, 'Bệnh Đạo ôn'],
        ['rect', { x: 198, y: 106, width: 104, height: 42, rx: 12, fill: 'currentColor', 'fill-opacity': '0.16', stroke: 'currentColor', 'stroke-width': '1.8' }],
        ['text', { x: 250, y: 131, 'text-anchor': 'middle', fill: 'currentColor' }, 'Nhện sói']
      ]]
    ];

    function ecoWebSVG() {
      return '<svg viewBox="0 0 320 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ chuỗi quan hệ sinh thái">' + serializeShapes(ECO_WEB_SPECS) + '</svg>';
    }

    function ecoWebSVGNode() {
      var svg = createSvgEl('svg', { viewBox: '0 0 320 180', fill: 'none', role: 'img', 'aria-label': 'Sơ đồ chuỗi quan hệ sinh thái' });
      return buildShapes(svg, ECO_WEB_SPECS);
    }

    var AI_VISION_SPECS = [
      ['rect', { x: 28, y: 22, width: 132, height: 136, rx: 14, stroke: 'currentColor', 'stroke-opacity': '0.35', 'stroke-width': '1.4', fill: 'currentColor', 'fill-opacity': '0.06' }],
      ['ellipse', { cx: 94, cy: 90, rx: 16, ry: 24, fill: 'currentColor', 'fill-opacity': '0.22', stroke: 'currentColor', 'stroke-width': '1.5' }],
      ['rect', { x: 52, y: 34, width: 84, height: 18, rx: 9, fill: 'currentColor' }],
      ['text', { x: 94, y: 46, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 9, 'font-weight': 700, fill: 'var(--bg)' }, 'YOLO · 96.3%'],
      ['rect', { x: 174, y: 32, width: 88, height: 24, rx: 8, fill: 'currentColor', 'fill-opacity': '0.16' }],
      ['rect', { x: 174, y: 66, width: 76, height: 12, rx: 6, fill: 'currentColor', 'fill-opacity': '0.24' }],
      ['rect', { x: 174, y: 88, width: 88, height: 12, rx: 6, fill: 'currentColor', 'fill-opacity': '0.24' }],
      ['rect', { x: 174, y: 110, width: 64, height: 24, rx: 8, fill: 'currentColor', 'fill-opacity': '0.35' }]
    ];

    function aiVisionSVG() {
      return '<svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa nhận diện YOLO và trích dẫn RAG">' + serializeShapes(AI_VISION_SPECS) + '</svg>';
    }

    function aiVisionSVGNode() {
      var svg = createSvgEl('svg', { viewBox: '0 0 280 180', fill: 'none', role: 'img', 'aria-label': 'Minh họa nhận diện YOLO và trích dẫn RAG' });
      return buildShapes(svg, AI_VISION_SPECS);
    }

    var DARWIN_CORE_SPECS = [
      ['rect', { x: 16, y: 20, width: 248, height: 130, rx: 14, fill: 'var(--surface)', stroke: 'currentColor', 'stroke-opacity': '0.3', 'stroke-width': '1.4' }],
      ['path', { d: 'M16 50h248M16 84h248M16 118h248M108 50v100', stroke: 'currentColor', 'stroke-opacity': '0.2', 'stroke-width': '1' }],
      ['text', { x: 28, y: 39, 'font-family': 'var(--font-mono)', 'font-size': 10, 'font-weight': 700, fill: 'currentColor' }, 'Darwin Core · DwC-A'],
      ['text', { x: 28, y: 71, 'font-family': 'var(--font-mono)', 'font-size': 9.5, fill: 'currentColor', 'fill-opacity': '0.72' }, 'occurrenceID'],
      ['text', { x: 120, y: 71, 'font-family': 'var(--font-mono)', 'font-size': 9.5, fill: 'currentColor' }, 'wiki-dbscl:0012'],
      ['text', { x: 28, y: 105, 'font-family': 'var(--font-mono)', 'font-size': 9.5, fill: 'currentColor', 'fill-opacity': '0.72' }, 'license'],
      ['text', { x: 120, y: 105, 'font-family': 'var(--font-mono)', 'font-size': 9.5, fill: 'currentColor' }, 'CC BY 4.0 · Đã duyệt'],
      ['text', { x: 28, y: 138, 'font-family': 'var(--font-mono)', 'font-size': 9.5, fill: 'currentColor', 'fill-opacity': '0.72' }, 'provenance'],
      ['text', { x: 120, y: 138, 'font-family': 'var(--font-mono)', 'font-size': 9.5, fill: 'currentColor' }, 'GBIF · Crossref DOI']
    ];

    function darwinCoreSVG() {
      return '<svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bảng dữ liệu chuẩn Darwin Core">' + serializeShapes(DARWIN_CORE_SPECS) + '</svg>';
    }

    function darwinCoreSVGNode() {
      var svg = createSvgEl('svg', { viewBox: '0 0 280 170', fill: 'none', role: 'img', 'aria-label': 'Bảng dữ liệu chuẩn Darwin Core' });
      return buildShapes(svg, DARWIN_CORE_SPECS);
    }

    var INSECT_SPECS = {
      'nhen-soi': [
        ['ellipse', { cy: 10, rx: 9, ry: 13, fill: 'currentColor', 'fill-opacity': '.18' }],
        ['ellipse', { cy: -6, rx: 8, ry: 9 }],
        ['path', { d: 'M-3 -14l-2 -6M3 -14l2 -6M0 2v18M-4 7l4 4 4 -4M-4 12l4 4 4 -4' }],
        ['g', { transform: 'scale(1 1)' }, [
          ['path', { d: 'M6 -10L16 -17 19 -28 26 -32M7 -6L22 -10 29 -19 35 -18M8 -1L23 2 30 10 36 11M7 4L19 15 21 27 27 31' }],
          ['circle', { cx: 3, cy: -9, r: 1.1, fill: 'currentColor' }]
        ]],
        ['g', { transform: 'scale(-1 1)' }, [
          ['path', { d: 'M6 -10L16 -17 19 -28 26 -32M7 -6L22 -10 29 -19 35 -18M8 -1L23 2 30 10 36 11M7 4L19 15 21 27 27 31' }],
          ['circle', { cx: 3, cy: -9, r: 1.1, fill: 'currentColor' }]
        ]]
      ],
      'ong-ky-sinh': [
        ['g', { transform: 'rotate(-32)' }, [
          ['path', { d: 'M0 -16Q-6 -24 -15 -29M0 -16Q6 -24 15 -29M0 5L-19 13 -25 24M0 5L18 12 24 25M0 -4L-11 -13 -20 -12M0 -4L11 -13 20 -12' }],
          ['path', { d: 'M-3 -5Q-36 -20 -34 -6Q-31 8 -3 -1M3 -5Q36 -20 34 -6Q31 8 3 -1M-3 0Q-25 18 -26 6L-14 2M3 0Q25 18 26 6L14 2' }],
          ['circle', { cy: -12, r: 5, fill: 'currentColor' }],
          ['ellipse', { cy: -3, rx: 4, ry: 6 }],
          ['path', { d: 'M0 3C-10 14 -5 21 0 27C5 21 10 14 0 3ZM-5 14H5M-4 19H4M0 27V35', fill: 'currentColor', 'fill-opacity': '.3' }]
        ]]
      ],
      'ray-nau': [
        ['g', { transform: 'rotate(-25) scale(1.1)' }, [
          ['path', { d: 'M-6 -19L-13 -29 -21 -34M6 -19L13 -29 21 -34M-10 -10L-18 -16 -25 -26M10 -10L18 -16 25 -26M-10 -3L-24 0 -30 10M10 -3L24 0 30 10M-11 5L-25 17 -23 31 -30 35M11 5L25 17 23 31 30 35' }],
          ['path', { d: 'M-11 -10Q-10 -25 0 -24Q10 -25 11 -10L0 -3ZM-11 -10Q-18 17 -2 31L0 -3L2 31Q18 17 11 -10', fill: 'currentColor', 'fill-opacity': '.15' }],
          ['path', { d: 'M-8 -12L0 -15 8 -12M-10 -7L-2 18M10 -7L2 18M-11 1L-5 9M11 1L5 9M-8 15L-2 23M8 15L2 23' }],
          ['circle', { cx: -6, cy: -20, r: 2, fill: 'currentColor' }],
          ['circle', { cx: 6, cy: -20, r: 2, fill: 'currentColor' }]
        ]]
      ],
      'lua-mua-noi': [
        ['path', { d: 'M-5 34Q-6 -27 19 -32M-7 30Q-31 -14 -28 -25Q-11 -7 -7 30ZM-3 28Q4 0 27 -8Q12 -7 -3 28ZM-18 34H15' }]
      ].concat([0, 1, 2, 3, 4, 5].map(function (i) {
        return ['g', { transform: 'translate(' + (14 - i * 3) + ' ' + (i * 6 - 27) + ') rotate(26)' }, [
          ['ellipse', { cx: -5, rx: 2.5, ry: 5, transform: 'rotate(-35)', fill: 'currentColor', 'fill-opacity': '.24' }],
          ['ellipse', { cx: 5, rx: 2.5, ry: 5, transform: 'rotate(35)' }]
        ]];
      })),
      'dao-on': [
        ['path', { d: 'M-24 26Q-24 -16 31 -30Q27 18 -24 26Z', fill: 'currentColor', 'fill-opacity': '.12' }],
        ['path', { d: 'M-30 32L24 -23M-12 14L-10 -4M-4 6L12 6M7 -5L10 -19' }],
        ['g', { fill: 'var(--danger)', stroke: 'none' }, [
          ['path', { d: 'M-15 3Q-15 -7 -5 -12Q-6 -3 -15 3M0 15Q3 7 15 9Q9 16 0 15M10 -4Q12 -13 22 -14Q18 -5 10 -4' }]
        ]]
      ]
    };

    var insects = {
      'nhen-soi': ['Nhện sói', 'Pardosa pseudoannulata', serializeShapes(INSECT_SPECS['nhen-soi'])],
      'ong-ky-sinh': ['Ong ký sinh', 'Anagrus nilaparvatae', serializeShapes(INSECT_SPECS['ong-ky-sinh'])],
      'ray-nau': ['Rầy nâu', 'Nilaparvata lugens', serializeShapes(INSECT_SPECS['ray-nau'])],
      'lua-mua-noi': ['Lúa mùa nổi', 'Oryza sativa', serializeShapes(INSECT_SPECS['lua-mua-noi'])],
      'dao-on': ['Bệnh đạo ôn', 'Pyricularia oryzae', serializeShapes(INSECT_SPECS['dao-on'])]
    };

    // A rice-field food web. Direction follows the source and target of each dataset edge.
    function knowledgeGraphSVG() {
      var prefix = location.pathname.indexOf('/pages/') !== -1 ? '' : 'pages/';
      var marker = 'food-arrow-' + (document.querySelectorAll('.web-plate').length + 1);
      function node(id, x, y, r) {
        var entry = insects[id];
        var name = entry[0], latin = entry[1], art = entry[2];
        return '<a class="web-node ' + (r > 50 ? 'web-core' : '') + '" href="' + prefix + 'species.html?id=' + id + '" aria-label="Hồ sơ ' + name + '" transform="translate(' + x + ' ' + y + ')">' +
          '<title>Mở hồ sơ ' + name + '</title>' +
          '<circle class="web-medal" r="' + r + '"/>' +
          '<g class="web-ink" transform="scale(.9)" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">' + art + '</g>' +
          '<text class="web-name" y="' + (r + 23) + '">' + name + '</text><text class="web-latin" y="' + (r + 43) + '">' + latin + '</text>' +
        '</a>';
      }
      function edge(d, x, y, label, suffix) {
        return '<path d="' + d + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" marker-end="url(#' + marker + suffix + ')"/>' +
          '<text class="web-rel" x="' + x + '" y="' + y + '">' + label + '</text>';
      }
      function chart(mobile) {
        var w = mobile ? 360 : 660;
        var h = mobile ? 546 : 380;
        var x = mobile ? 180 : 305;
        var y = mobile ? 226 : 171;
        var suf = mobile ? 'm' : 'w';
        var edgesHtml = mobile
          ? edge('M129 70Q159 87 159 157', 114, 162, 'Săn mồi', suf) +
            edge('M231 70Q201 87 201 157', 249, 162, 'Ký sinh', suf) +
            edge('M128 267Q72 296 82 374', 142, 350, 'Chích hút', suf) +
            edge('M228 425Q180 396 132 425', 180, 407, 'Gây bệnh', suf)
          : edge('M141 73C196 73 211 120 248 137', 202, 79, 'Săn mồi', suf) +
            edge('M141 277C197 277 209 228 248 207', 201, 271, 'Ký sinh', suf) +
            edge('M370 164C443 162 448 84 512 77', 444, 102, 'Chích hút', suf) +
            edge('M562 230L562 177', 610, 206, 'Gây bệnh', suf);
        return '<svg xmlns="http://www.w3.org/2000/svg" class="web-plate ' + (mobile ? 'web-mobile' : 'web-wide') + '" viewBox="0 0 ' + w + ' ' + h + '" role="group" text-anchor="middle" fill="none" aria-label="Quan hệ giữa rầy nâu, thiên địch, lúa và bệnh đạo ôn">' +
          '<defs><marker id="' + marker + suf + '" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6 1.5 3Z" fill="var(--primary-strong)"/></marker></defs>' +
          '<g stroke="currentColor" opacity=".14"><circle cx="' + x + '" cy="' + y + '" r="77" stroke-dasharray="1 5" stroke-width="4"/><circle cx="' + x + '" cy="' + y + '" r="89"/><circle cx="' + x + '" cy="' + y + '" r="115" stroke-dasharray="3 7"/></g>' +
          edgesHtml +
          node('nhen-soi', mobile ? 80 : 89, mobile ? 60 : 73, 43) +
          node('ong-ky-sinh', mobile ? 280 : 89, mobile ? 60 : 277, 43) +
          node('ray-nau', x, y, 58) +
          node('lua-mua-noi', mobile ? 81 : 562, mobile ? 425 : 76, 43) +
          node('dao-on', mobile ? 279 : 562, mobile ? 425 : 281, 43) +
        '</svg>';
      }
      return chart(false) + chart(true);
    }

    function knowledgeGraphNodes() {
      var prefix = location.pathname.indexOf('/pages/') !== -1 ? '' : 'pages/';
      var marker = 'food-arrow-' + (document.querySelectorAll('.web-plate').length + 1);
      function buildNode(id, x, y, r) {
        var entry = insects[id];
        var name = entry[0], latin = entry[1];
        var a = createSvgEl('a', {
          class: 'web-node' + (r > 50 ? ' web-core' : ''),
          href: prefix + 'species.html?id=' + id,
          'aria-label': 'Hồ sơ ' + name,
          transform: 'translate(' + x + ' ' + y + ')'
        });
        a.appendChild(createSvgEl('title', null, 'Mở hồ sơ ' + name));
        a.appendChild(createSvgEl('circle', { class: 'web-medal', r: r }));
        var inkG = createSvgEl('g', {
          class: 'web-ink',
          transform: 'scale(.9)',
          stroke: 'currentColor',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '1.8'
        });
        buildShapes(inkG, INSECT_SPECS[id]);
        a.appendChild(inkG);
        a.appendChild(createSvgEl('text', { class: 'web-name', y: r + 23 }, name));
        a.appendChild(createSvgEl('text', { class: 'web-latin', y: r + 43 }, latin));
        return a;
      }
      function addEdge(svg, d, x, y, label, suf) {
        svg.appendChild(createSvgEl('path', {
          d: d,
          stroke: 'currentColor',
          'stroke-width': '2',
          'stroke-linecap': 'round',
          'marker-end': 'url(#' + marker + suf + ')'
        }));
        svg.appendChild(createSvgEl('text', { class: 'web-rel', x: x, y: y }, label));
      }
      function chartNode(mobile) {
        var w = mobile ? 360 : 660;
        var h = mobile ? 546 : 380;
        var x = mobile ? 180 : 305;
        var y = mobile ? 226 : 171;
        var suf = mobile ? 'm' : 'w';
        var svg = createSvgEl('svg', {
          class: 'web-plate ' + (mobile ? 'web-mobile' : 'web-wide'),
          viewBox: '0 0 ' + w + ' ' + h,
          role: 'group',
          'text-anchor': 'middle',
          fill: 'none',
          'aria-label': 'Quan hệ giữa rầy nâu, thiên địch, lúa và bệnh đạo ôn'
        });
        var defs = createSvgEl('defs');
        var mk = createSvgEl('marker', { id: marker + suf, markerWidth: 6, markerHeight: 6, refX: 5, refY: 3, orient: 'auto' });
        mk.appendChild(createSvgEl('path', { d: 'M0 0L6 3 0 6 1.5 3Z', fill: 'var(--primary-strong)' }));
        defs.appendChild(mk);
        svg.appendChild(defs);
        var rings = createSvgEl('g', { stroke: 'currentColor', opacity: '.14' });
        buildShapes(rings, [
          ['circle', { cx: x, cy: y, r: 77, 'stroke-dasharray': '1 5', 'stroke-width': 4 }],
          ['circle', { cx: x, cy: y, r: 89 }],
          ['circle', { cx: x, cy: y, r: 115, 'stroke-dasharray': '3 7' }]
        ]);
        svg.appendChild(rings);
        if (mobile) {
          addEdge(svg, 'M129 70Q159 87 159 157', 114, 162, 'Săn mồi', suf);
          addEdge(svg, 'M231 70Q201 87 201 157', 249, 162, 'Ký sinh', suf);
          addEdge(svg, 'M128 267Q72 296 82 374', 142, 350, 'Chích hút', suf);
          addEdge(svg, 'M228 425Q180 396 132 425', 180, 407, 'Gây bệnh', suf);
        } else {
          addEdge(svg, 'M141 73C196 73 211 120 248 137', 202, 79, 'Săn mồi', suf);
          addEdge(svg, 'M141 277C197 277 209 228 248 207', 201, 271, 'Ký sinh', suf);
          addEdge(svg, 'M370 164C443 162 448 84 512 77', 444, 102, 'Chích hút', suf);
          addEdge(svg, 'M562 230L562 177', 610, 206, 'Gây bệnh', suf);
        }
        svg.appendChild(buildNode('nhen-soi', mobile ? 80 : 89, mobile ? 60 : 73, 43));
        svg.appendChild(buildNode('ong-ky-sinh', mobile ? 280 : 89, mobile ? 60 : 277, 43));
        svg.appendChild(buildNode('ray-nau', x, y, 58));
        svg.appendChild(buildNode('lua-mua-noi', mobile ? 81 : 562, mobile ? 425 : 76, 43));
        svg.appendChild(buildNode('dao-on', mobile ? 279 : 562, mobile ? 425 : 281, 43));
        return svg;
      }
      return [chartNode(false), chartNode(true)];
    }

    var PHYLOGENY_SPECS = [
      ['path', { d: 'M28 90H82V42H148M82 90V138H148M148 42H208V26H280M208 42V58H280M148 138H208V122H280M208 138V154H280', stroke: 'currentColor', 'stroke-opacity': '0.55', 'stroke-width': '1.6', 'stroke-linecap': 'round' }],
      ['circle', { cx: 28, cy: 90, r: 5, fill: 'currentColor' }],
      ['circle', { cx: 82, cy: 90, r: 4, fill: 'currentColor' }],
      ['g', { 'font-family': 'var(--font-mono)', 'font-size': 9, fill: 'currentColor' }, [
        ['text', { x: 24, y: 78 }, 'Biota'],
        ['text', { x: 286, y: 30 }, 'Insecta'],
        ['text', { x: 286, y: 62 }, 'Arachnida'],
        ['text', { x: 286, y: 126 }, 'Poales'],
        ['text', { x: 286, y: 158 }, 'Myrtales']
      ]]
    ];

    function phylogenyTreeSVG() {
      return '<svg viewBox="0 0 320 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ cây phát sinh 7 bậc">' + serializeShapes(PHYLOGENY_SPECS) + '</svg>';
    }

    function phylogenyTreeSVGNode() {
      var svg = createSvgEl('svg', { viewBox: '0 0 320 180', fill: 'none', role: 'img', 'aria-label': 'Sơ đồ cây phát sinh 7 bậc' });
      return buildShapes(svg, PHYLOGENY_SPECS);
    }

    var JETSON_SPECS = [
      ['rect', { x: 20, y: 26, width: 110, height: 118, rx: 14, fill: 'currentColor', 'fill-opacity': '0.08', stroke: 'currentColor', 'stroke-width': '1.6' }],
      ['text', { x: 75, y: 54, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 10, 'font-weight': 700, fill: 'currentColor' }, 'JETSON ORIN'],
      ['text', { x: 75, y: 76, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' }, '192 FPS'],
      ['text', { x: 75, y: 98, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 9, fill: 'currentColor', 'fill-opacity': '0.72' }, 'YOLOv12 · 5.2ms'],
      ['path', { d: 'M134 64H184M134 104H184', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-dasharray': '4 3' }],
      ['rect', { x: 186, y: 34, width: 96, height: 44, rx: 10, fill: 'var(--surface)', stroke: 'currentColor', 'stroke-width': '1.4' }],
      ['text', { x: 234, y: 60, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 9.5, 'font-weight': 700, fill: 'currentColor' }, 'E5 · ETag 304'],
      ['rect', { x: 186, y: 90, width: 96, height: 44, rx: 10, fill: 'var(--surface)', stroke: 'currentColor', 'stroke-width': '1.4' }],
      ['text', { x: 234, y: 116, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 9.5, 'font-weight': 700, fill: 'currentColor' }, 'E6 · Retry']
    ];

    function jetsonEdgeSVG() {
      return '<svg viewBox="0 0 300 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trạm biên Jetson Orin Nano E1-E10">' + serializeShapes(JETSON_SPECS) + '</svg>';
    }

    function jetsonEdgeSVGNode() {
      var svg = createSvgEl('svg', { viewBox: '0 0 300 170', fill: 'none', role: 'img', 'aria-label': 'Trạm biên Jetson Orin Nano E1-E10' });
      return buildShapes(svg, JETSON_SPECS);
    }

    var SEAL_SPECS = [
      ['circle', { cx: 60, cy: 60, r: 52, stroke: 'currentColor', 'stroke-width': '2', 'stroke-dasharray': '4 3' }],
      ['circle', { cx: 60, cy: 60, r: 42, stroke: 'currentColor', 'stroke-width': '1.2', fill: 'currentColor', 'fill-opacity': '0.08' }],
      ['text', { x: 60, y: 54, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 11, 'font-weight': 700, fill: 'currentColor' }, 'KB-CERT'],
      ['text', { x: 60, y: 70, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)', 'font-size': 9, fill: 'currentColor' }, 'BR-02 · BR-06']
    ];

    function certificateSealSVG() {
      return '<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Con dấu xác nhận tri thức ĐBSCL">' + serializeShapes(SEAL_SPECS) + '</svg>';
    }

    function certificateSealSVGNode() {
      var svg = createSvgEl('svg', { viewBox: '0 0 120 120', fill: 'none', role: 'img', 'aria-label': 'Con dấu xác nhận tri thức ĐBSCL' });
      return buildShapes(svg, SEAL_SPECS);
    }

    function specimenInkNodes(id) {
      var specs = INSECT_SPECS[id];
      if (!specs) return null;
      var holder = document.createDocumentFragment();
      buildShapes(holder, specs);
      return holder;
    }

    return {
      mekongMapSVG: mekongMapSVG,
      mekongMapNode: mekongMapNode,
      mountInteractiveMekongMap: mountInteractiveMekongMap,
      heatmapSVG: heatmapSVG,
      radarSVG: radarSVG,
      confusionMatrixSVG: confusionMatrixSVG,
      speciesSVG: speciesSVG,
      speciesSVGNode: speciesSVGNode,
      habitatSVG: habitatSVG,
      habitatSVGNode: habitatSVGNode,
      ecoWebSVG: ecoWebSVG,
      ecoWebSVGNode: ecoWebSVGNode,
      aiVisionSVG: aiVisionSVG,
      aiVisionSVGNode: aiVisionSVGNode,
      darwinCoreSVG: darwinCoreSVG,
      darwinCoreSVGNode: darwinCoreSVGNode,
      knowledgeGraphSVG: knowledgeGraphSVG,
      knowledgeGraphNodes: knowledgeGraphNodes,
      specimenInk: function (id) { return insects[id] ? insects[id][2] : undefined; },
      specimenInkNodes: specimenInkNodes,
      phylogenyTreeSVG: phylogenyTreeSVG,
      phylogenyTreeSVGNode: phylogenyTreeSVGNode,
      jetsonEdgeSVG: jetsonEdgeSVG,
      jetsonEdgeSVGNode: jetsonEdgeSVGNode,
      certificateSealSVG: certificateSealSVG,
      certificateSealSVGNode: certificateSealSVGNode
    };
  })();
})();
