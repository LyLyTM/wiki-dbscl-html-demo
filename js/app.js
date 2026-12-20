// Partial header/footer dùng chung + mount đồ họa SVG + tương thích các trang cũ
// 100% DOM API an toàn (Zero XSS, Zero innerHTML), hỗ trợ fallback khi chưa nạp wiki-store.js
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function safeUrl(url) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.safeUrl === 'function') {
      return window.WIKI_DOM.safeUrl(url);
    }
    var raw = String(url === undefined || url === null ? '' : url).trim().replace(/[\u0000-\u001f\u007f]/g, '');
    if (!raw || /^(javascript|data|vbscript):/i.test(raw)) return 'index.html';
    return raw;
  }

  function domEl(tag, props, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.el === 'function') {
      return window.WIKI_DOM.el(tag, props, children);
    }
    var node = document.createElement(tag);
    if (props && typeof props === 'object') {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === undefined || v === null || v === false || k.toLowerCase().indexOf('html') !== -1) return;
        if (k === 'className') node.className = String(v);
        else if (k === 'textContent') node.textContent = String(v);
        else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden' || k === 'readOnly') {
          node[k] = v;
          if ((k === 'disabled' || k === 'hidden' || k === 'readOnly') && v === true) node.setAttribute(k.toLowerCase(), '');
        } else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) {
            if (v[dk] !== undefined && v[dk] !== null) node.dataset[dk] = String(v[dk]);
          });
        } else if (k === 'style') {
          if (typeof v === 'object') {
            Object.keys(v).forEach(function (sk) { node.style[sk] = v[sk]; });
          } else {
            node.setAttribute('style', String(v));
          }
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'src') {
          var ok = safeUrl(v);
          if (ok) node.setAttribute(k, ok);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    function append(ch) {
      if (ch === undefined || ch === null || ch === false) return;
      if (Array.isArray(ch)) ch.forEach(append);
      else if (typeof ch === 'string' || typeof ch === 'number') node.appendChild(document.createTextNode(String(ch)));
      else if (typeof ch === 'object' && typeof ch.nodeType === 'number') node.appendChild(ch);
    }
    append(children);
    return node;
  }

  function svgEl(tag, attrs, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.svgEl === 'function') {
      return window.WIKI_DOM.svgEl(tag, attrs, children);
    }
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v !== undefined && v !== null && v !== false) node.setAttribute(k, String(v));
      });
    }
    function append(ch) {
      if (ch === undefined || ch === null || ch === false) return;
      if (Array.isArray(ch)) ch.forEach(append);
      else if (typeof ch === 'string' || typeof ch === 'number') node.appendChild(document.createTextNode(String(ch)));
      else if (typeof ch === 'object' && typeof ch.nodeType === 'number') node.appendChild(ch);
    }
    append(children);
    return node;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sanitizeHref(u) {
    var r = String(u || '').trim();
    if (!r || /^(javascript|data|vbscript):/i.test(r)) return 'index.html';
    return r;
  }

  var inPages = location.pathname.indexOf('/pages/') !== -1;
  var root = inPages ? '../' : '';
  var page = location.pathname.split('/').pop() || 'index.html';
  var links = [
    ['index.html', 'Trang chủ'], ['pages/explore.html', 'Khám phá'],
    ['pages/taxonomy.html', 'Phân loại'], ['pages/map.html', 'Bản đồ'],
    ['pages/ask.html', 'Hỏi đáp AI'], ['pages/atlas.html', 'Sơ đồ Atlas']
  ];
  function href(p) { return sanitizeHref(root + p); }

  function iconSvg(size, strokeWidth, shapes) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': strokeWidth || 2
    }, shapes.map(function (sh) {
      return svgEl(sh[0], sh[1]);
    }));
  }

  var header = document.querySelector('[data-partial="header"]');
  if (header) {
    var minimal = header.dataset.header === 'minimal';
    var brandNode = domEl('a', { className: 'brand', href: href('index.html') }, [
      domEl('img', {
        className: 'brand-logo',
        src: href('assets/logo-mark.png'),
        alt: 'Biểu trưng Sếu đầu đỏ Biosphere Wiki ĐBSCL',
        width: '40',
        height: '40'
      }),
      domEl('span', { className: 'brand-text' }, [
        domEl('span', { className: 'brand-name' }, 'Biosphere Wiki ĐBSCL'),
        domEl('span', { className: 'brand-sub' }, 'Atlas Sinh Học Cửu Long')
      ])
    ]);

    var themeToggleBtn = domEl('button', {
      className: 'theme-toggle',
      type: 'button',
      'aria-label': 'Chuyển giao diện sáng tối'
    }, [
      domEl('span', { className: 'tt-icon', 'aria-hidden': 'true' }, '◐'),
      domEl('span', { className: 'tt-label' }, 'Tối')
    ]);

    if (minimal) {
      header.replaceChildren(
        domEl('div', { className: 'shell nav' }, [
          brandNode,
          domEl('div', { className: 'nav-actions' }, [
            domEl('a', { className: 'btn ghost small', href: href('index.html') }, '← Về trang chủ'),
            themeToggleBtn
          ])
        ])
      );
    } else {
      var navNode = domEl('nav', { 'aria-label': 'Điều hướng chính' },
        links.map(function (l) {
          var isCur = l[0].split('/').pop() === page;
          return domEl('a', {
            href: href(l[0]),
            'aria-current': isCur ? 'page' : null
          }, l[1]);
        })
      );
      header.replaceChildren(
        domEl('div', { className: 'shell nav' }, [
          brandNode,
          navNode,
          domEl('div', { className: 'nav-actions' }, [
            domEl('a', { className: 'btn ghost small', href: href('pages/login.html') }, 'Đăng nhập'),
            domEl('a', { className: 'btn small', href: href('pages/register.html') }, 'Đăng ký'),
            themeToggleBtn
          ])
        ])
      );
    }
  }

  var footer = document.querySelector('[data-partial="footer"]');
  if (footer) {
    function footerCol(heading, items) {
      return domEl('div', null, [
        domEl('h3', null, heading),
        domEl('ul', null, items.map(function (it) {
          return domEl('li', null, domEl('a', { href: href(it[0]) }, it[1]));
        }))
      ]);
    }

    function socialBtn(route, label, shapes) {
      return domEl('a', { className: 'footer-social-btn', href: href(route) }, [
        iconSvg(15, 2, shapes),
        domEl('span', null, label)
      ]);
    }

    function badgeItem(titleText, descText, shapes) {
      return domEl('div', { className: 'footer-badge-item' }, [
        domEl('span', { className: 'footer-badge-ico', 'aria-hidden': 'true' }, iconSvg(16, 2.2, shapes)),
        domEl('div', null, [
          domEl('strong', null, titleText),
          domEl('span', null, descText)
        ])
      ]);
    }

    function contactItem(shapes, contentNodes) {
      return domEl('li', null, [
        domEl('span', { className: 'footer-contact-ico', 'aria-hidden': 'true' }, iconSvg(15, 2, shapes)),
        domEl('span', null, contentNodes)
      ]);
    }

    var topBtn = domEl('button', {
      className: 'footer-top-btn',
      id: 'back-to-top',
      type: 'button',
      'aria-label': 'Cuộn lên đầu trang'
    }, '↑ Lên đầu trang');
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    footer.replaceChildren(
      domEl('div', { className: 'shell footer-main' }, [
        domEl('div', { className: 'footer-grid' }, [
          domEl('div', { className: 'footer-brand-col' }, [
            domEl('div', { className: 'footer-brand' }, [
              domEl('img', {
                className: 'brand-logo',
                src: href('assets/logo-mark.png'),
                alt: 'Logo Biosphere Wiki ĐBSCL',
                width: '44',
                height: '44'
              }),
              domEl('div', null, [
                domEl('strong', null, 'Biosphere Wiki ĐBSCL'),
                domEl('div', { className: 'small muted' }, 'Atlas Sinh Học Cửu Long')
              ])
            ]),
            domEl('p', { className: 'footer-brand-desc' }, 'Nền tảng tra cứu côn trùng, thực vật, thiên địch và bệnh lý cây trồng vùng ĐBSCL — minh bạch nguồn gốc, kiểm duyệt bốn mắt trước khi công khai (BR-02, BR-06).'),
            domEl('div', { className: 'footer-social', 'aria-label': 'Lối tắt hệ sinh thái' }, [
              socialBtn('pages/atlas.html', 'Atlas', [
                ['circle', { cx: 12, cy: 12, r: 9 }],
                ['path', { d: 'M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18' }]
              ]),
              socialBtn('pages/data.html', 'Dữ liệu mở', [
                ['ellipse', { cx: 12, cy: 6, rx: 8, ry: 3 }],
                ['path', { d: 'M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6' }],
                ['path', { d: 'M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6' }]
              ]),
              socialBtn('pages/community.html', 'Cộng đồng', [
                ['circle', { cx: 9, cy: 8, r: 3 }],
                ['circle', { cx: 16, cy: 9, r: 2.5 }],
                ['path', { d: 'M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5' }],
                ['path', { d: 'M15 14.5c2.2.2 4 1.5 4.8 4.5' }]
              ]),
              socialBtn('pages/contribute.html', 'Đóng góp', [
                ['path', { d: 'M12 5v14M5 12h14' }]
              ])
            ])
          ]),
          footerCol('Tra cứu & Bản đồ', [
            ['index.html', 'Trang chủ Portfolio'],
            ['pages/explore.html', 'Danh mục loài'],
            ['pages/species.html', 'Hồ sơ loài mẫu'],
            ['pages/taxonomy.html', 'Cây phân loại học'],
            ['pages/map.html', 'Bản đồ phân bố 2026']
          ]),
          footerCol('AI, Dữ liệu & Học tập', [
            ['pages/identify.html', 'Nhận diện bằng ảnh'],
            ['pages/ask.html', 'Hỏi đáp AI có nguồn'],
            ['pages/data.html', 'Dataset Darwin Core'],
            ['pages/learn.html', 'Học tập & thuật ngữ'],
            ['pages/news.html', 'Tin tức mùa vụ']
          ]),
          footerCol('Cộng đồng & Tài khoản', [
            ['pages/login.html', 'Đăng nhập'],
            ['pages/register.html', 'Đăng ký thành viên'],
            ['pages/forgot-password.html', 'Quên mật khẩu'],
            ['pages/verify-otp.html', 'Xác minh mã OTP'],
            ['pages/profile.html', 'Hồ sơ cá nhân'],
            ['pages/portal.html', 'Portal theo role']
          ]),
          footerCol('Chuẩn & Quản trị', [
            ['pages/explore.html', 'Xuất bản đã duyệt (BR-02)'],
            ['pages/contribute.html', 'Duyệt bốn mắt (BR-06)'],
            ['pages/map.html', 'Che tọa độ nhạy cảm'],
            ['pages/data.html', 'Provenance & Giấy phép'],
            ['pages/atlas.html', 'Sơ đồ toàn bộ trang']
          ])
        ]),
        domEl('div', { className: 'footer-meta-band' }, [
          domEl('div', { className: 'footer-box' }, [
            domEl('h3', { className: 'footer-box-title' }, 'Cam kết chuẩn khoa học & Dữ liệu mở'),
            domEl('div', { className: 'footer-badges' }, [
              badgeItem('BR-02 · Đã duyệt', 'Chỉ công khai nội dung qua thẩm định', [
                ['path', { d: 'M20 6 9 17l-5-5' }]
              ]),
              badgeItem('BR-06 · Bốn mắt', 'Chống tự duyệt & AuditLog', [
                ['path', { d: 'M12 2 4 6v6c0 5 3.4 9.4 8 10 4.6-.6 8-5 8-10V6l-8-4Z' }]
              ]),
              badgeItem('Darwin Core · GBIF', '2.000+ bản ghi · 700 tài liệu DOI', [
                ['ellipse', { cx: 12, cy: 6, rx: 8, ry: 3 }],
                ['path', { d: 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6' }]
              ]),
              badgeItem('Tọa độ an toàn', 'Làm mờ vị trí loài quý hiếm', [
                ['path', { d: 'M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z' }],
                ['circle', { cx: 12, cy: 10, r: 2.5 }]
              ])
            ])
          ]),
          domEl('div', { className: 'footer-box' }, [
            domEl('h3', { className: 'footer-box-title' }, 'Thông tin vận hành & Kết nối dữ liệu'),
            domEl('ul', { className: 'footer-contact-list' }, [
              contactItem([
                ['path', { d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0Z' }],
                ['circle', { cx: 12, cy: 10, r: 3 }]
              ], [domEl('strong', null, 'Phạm vi:'), ' 5 đơn vị vùng lõi ĐBSCL và Tây Ninh liên kết (đối chiếu 13 tỉnh, thành cũ).']),
              contactItem([
                ['circle', { cx: 12, cy: 12, r: 9 }],
                ['path', { d: 'M12 7v5l3 2' }]
              ], [domEl('strong', null, 'SLA kiểm duyệt tham chiếu:'), ' Làn nhanh 3 ngày · Làn sâu 7 ngày · Cảnh báo nhạy cảm 24 giờ.']),
              contactItem([
                ['path', { d: 'M4 17l6-6-6-6M12 19h8' }]
              ], [domEl('strong', null, 'Kiến trúc đồng bộ:'), ' Nguồn UI HTML/CSS/JS thuần cho ASP.NET Core .NET 10 & Web Forms 4.8.1.']),
              contactItem([
                ['rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }],
                ['path', { d: 'm3 7 9 6 9-6' }]
              ], [
                domEl('strong', null, 'Đóng góp & phản hồi sai nguồn:'),
                ' Gửi trực tiếp qua ',
                domEl('a', { href: href('pages/contribute.html') }, 'cổng Đóng góp thực địa'),
                '.'
              ])
            ])
          ])
        ])
      ]),
      domEl('div', { className: 'footer-bottom-bar' }, [
        domEl('div', { className: 'shell footer-bottom-inner' }, [
          topBtn,
          domEl('span', null, '© 2026 Biosphere Wiki ĐBSCL · Atlas Tri Thức Sinh Học ĐBSCL.'),
          domEl('span', { className: 'footer-bottom-note' }, 'Dữ liệu mẫu dựng hình — chỉ xuất bản bản đã duyệt (BR-02).')
        ])
      ])
    );
  }

  // Dark mode: lưu lựa chọn, mặc định theo hệ thống
  var savedTheme = localStorage.getItem('wiki-theme');
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  var toggle = document.querySelector('.theme-toggle');
  function syncToggle() {
    if (!toggle) return;
    var dark = document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    toggle.querySelector('.tt-icon').textContent = dark ? '◑' : '◐';
    toggle.querySelector('.tt-label').textContent = dark ? 'Sáng' : 'Tối';
    toggle.setAttribute('aria-pressed', String(dark));
  }
  syncToggle();
  if (toggle) toggle.addEventListener('click', function () {
    var dark = document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    localStorage.setItem('wiki-theme', document.documentElement.dataset.theme);
    syncToggle();
  });

  // Render đồ họa SVG từ WIKI_ART bằng createElementNS nếu trang có khai báo slot
  if (window.WIKI_ART) {
    document.querySelectorAll('[data-svg]').forEach(function (el) {
      var k = el.dataset.svg;
      if (k === 'mekong-map' && WIKI_ART.mekongMapNode) el.replaceChildren(WIKI_ART.mekongMapNode());
      else if (k === 'eco-web' && WIKI_ART.ecoWebSVGNode) el.replaceChildren(WIKI_ART.ecoWebSVGNode());
      else if (k === 'ai-vision' && WIKI_ART.aiVisionSVGNode) el.replaceChildren(WIKI_ART.aiVisionSVGNode());
      else if (k === 'darwin-core' && WIKI_ART.darwinCoreSVGNode) el.replaceChildren(WIKI_ART.darwinCoreSVGNode());
      else if (k === 'knowledge-graph' && WIKI_ART.knowledgeGraphNodes) el.replaceChildren.apply(el, WIKI_ART.knowledgeGraphNodes());
      else if (k === 'phylogeny-tree' && WIKI_ART.phylogenyTreeSVGNode) el.replaceChildren(WIKI_ART.phylogenyTreeSVGNode());
      else if (k === 'jetson-edge' && WIKI_ART.jetsonEdgeSVGNode) el.replaceChildren(WIKI_ART.jetsonEdgeSVGNode());
      else if (k === 'certificate-seal' && WIKI_ART.certificateSealSVGNode) el.replaceChildren(WIKI_ART.certificateSealSVGNode());
    });
    document.querySelectorAll('[data-svg-habitat]').forEach(function (el) {
      if (WIKI_ART.habitatSVGNode) el.replaceChildren(WIKI_ART.habitatSVGNode(el.dataset.svgHabitat));
    });
    document.querySelectorAll('[data-svg-species]').forEach(function (el) {
      if (WIKI_ART.speciesSVGNode) el.replaceChildren(WIKI_ART.speciesSVGNode(el.dataset.svgSpecies));
    });
  }

  // Chuyển thẻ Vòng tròn Hệ sinh thái (Hub & Orbit) trên Trang chủ Portfolio
  var orbitBtns = document.querySelectorAll('[data-orbit-btn]');
  if (orbitBtns.length) {
    var orbitData = {
      species: {
        kicker: 'Phân hệ 01 · Tra cứu lõi',
        title: 'Kho Hồ Sơ Loài',
        desc: 'Tra cứu côn trùng, thiên địch, thực vật và bệnh lý cây trồng với 11 lớp thông tin, hình thái EAV theo giai đoạn sống và mạng quan hệ sinh thái hai chiều.',
        tags: ['18+ loài mẫu', 'Cây phân loại 7 bậc', 'Trích dẫn APA / DOI'],
        href: href('pages/explore.html'),
        cta: 'Mở danh mục loài →'
      },
      map: {
        kicker: 'Phân hệ 02 · Địa sinh học',
        title: 'Địa giới 2026 & Mùa nước',
        desc: 'Theo dõi điểm ghi nhận theo mùa khô, đầu mưa, nước nổi và cuối lũ; so sánh tương đồng Jaccard giữa các tỉnh và tự động làm mờ tọa độ loài quý hiếm.',
        tags: ['5 đơn vị + Tây Ninh', '4 mùa nước', 'Che tọa độ nhạy cảm'],
        href: href('pages/map.html'),
        cta: 'Xem bản đồ phân bố →'
      },
      ai: {
        kicker: 'Phân hệ 03 · Trí tuệ nhân tạo',
        title: 'AI Nhận Diện & Hỏi Đáp RAG',
        desc: 'Nhận diện nhanh qua ảnh bằng YOLO (Jetson Orin Nano) kèm mức độ tin cậy và trợ lý hỏi đáp tiếng Việt chỉ trả lời từ 700 tài liệu đã kiểm duyệt.',
        tags: ['Top-N độ tin cậy', '700 tài liệu Crossref', 'Không tự ghi kho'],
        href: href('pages/identify.html'),
        cta: 'Thử nhận diện & Hỏi đáp →'
      },
      data: {
        kicker: 'Phân hệ 04 · Mở có kiểm soát',
        title: 'Dữ Liệu Mở & Kiểm Duyệt 4 Mắt',
        desc: 'Đóng gói dataset chuẩn Darwin Core (DwC-A, CSV, GeoJSON) đầy đủ nguồn gốc provenance; mọi đóng góp phải qua kiểm duyệt bốn mắt chống tự duyệt (BR-06).',
        tags: ['2.000+ bản ghi GBIF', '434 mã DOI', 'AuditLog bất biến'],
        href: href('pages/data.html'),
        cta: 'Khám phá dữ liệu mở →'
      }
    };
    var oKicker = document.getElementById('orbit-kicker');
    var oTitle = document.getElementById('orbit-title');
    var oDesc = document.getElementById('orbit-desc');
    var oTags = document.getElementById('orbit-tags');
    var oLink = document.getElementById('orbit-link');

    orbitBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = orbitData[btn.dataset.orbitBtn];
        if (!item) return;
        orbitBtns.forEach(function (b) { b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
        if (oKicker) oKicker.textContent = item.kicker;
        if (oTitle) oTitle.textContent = item.title;
        if (oDesc) oDesc.textContent = item.desc;
        if (oTags) {
          oTags.replaceChildren.apply(oTags, item.tags.map(function (t) {
            return domEl('span', { className: 'tag soft' }, t);
          }));
        }
        if (oLink) { oLink.href = item.href; oLink.textContent = item.cta; }
      });
    });
  }

  // ===== GIỮ TƯƠNG THÍCH CHO CÁC TRANG CŨ (explore, species, map, ...) =====
  function cardNode(sp, prefix) {
    var safePrefix = sanitizeHref(prefix || '');
    var safeId = encodeURIComponent(sp.id || '');
    var speciesUrl = safePrefix + 'species.html?id=' + safeId;
    var badgeGlyph = sp.code || 'SP';
    var metaParts = [
      'Phân bố: ' + (sp.provinces || []).join(' · '),
      domEl('br'),
      'Sinh cảnh: ' + (sp.habitat || '') + ' · ' + (sp.seasons || []).join(', ')
    ];
    if (sp.records) {
      metaParts.push(domEl('br'));
      metaParts.push('Ghi nhận: ' + Number(sp.records).toLocaleString('vi-VN') + ' ghi nhận đã duyệt');
    }
    return domEl('article', {
      className: 'card species-card reveal in',
      dataset: {
        group: sp.group || '',
        records: String(Number(sp.records || 0)),
        season: (sp.seasons || []).join('|'),
        habitat: sp.habitat || ''
      },
      style: '--hue:' + Number(sp.hue || 150)
    }, [
      domEl('div', { className: 'art', role: 'img', 'aria-label': 'Minh họa ' + (sp.name || '') }, [
        domEl('span', { className: 'glyph', 'aria-hidden': 'true' }, badgeGlyph),
        domEl('span', { className: 'iucn' }, 'IUCN ' + (sp.iucn || ''))
      ]),
      domEl('div', { className: 'body' }, [
        domEl('p', { className: 'row' }, [
          domEl('span', { className: 'tag' }, sp.tag || ''),
          domEl('span', { className: 'tag soft' }, sp.role || '')
        ]),
        domEl('h3', null, domEl('a', { href: speciesUrl }, sp.name || '')),
        domEl('p', { className: 'latin' }, [domEl('em', null, sp.latin || ''), ' · ' + (sp.order || '')]),
        domEl('p', { className: 'muted' }, sp.desc || ''),
        domEl('p', { className: 'meta' }, metaParts),
        domEl('a', { className: 'card-cta', href: speciesUrl, 'aria-label': 'Xem hồ sơ ' + (sp.name || '') }, [
          'Xem hồ sơ loài ',
          domEl('span', { 'aria-hidden': 'true' }, '→')
        ])
      ])
    ]);
  }

  function cardHTML(sp, prefix) {
    var safePrefix = sanitizeHref(prefix || '');
    var safeId = encodeURIComponent(sp.id || '');
    var badgeGlyph = sp.code || 'SP';
    return '<article class="card species-card reveal in" data-group="' + escapeHtml(sp.group) + '" data-records="' + Number(sp.records || 0) + '" data-season="' + escapeHtml((sp.seasons || []).join('|')) + '" data-habitat="' + escapeHtml(sp.habitat) + '" style="--hue:' + Number(sp.hue || 150) + '">' +
      '<div class="art" role="img" aria-label="Minh họa ' + escapeHtml(sp.name) + '"><span class="glyph" aria-hidden="true">' + escapeHtml(badgeGlyph) + '</span><span class="iucn">IUCN ' + escapeHtml(sp.iucn) + '</span></div>' +
      '<div class="body"><p class="row"><span class="tag">' + escapeHtml(sp.tag) + '</span><span class="tag soft">' + escapeHtml(sp.role) + '</span></p>' +
      '<h3><a href="' + safePrefix + 'species.html?id=' + safeId + '">' + escapeHtml(sp.name) + '</a></h3>' +
      '<p class="latin"><em>' + escapeHtml(sp.latin) + '</em> · ' + escapeHtml(sp.order) + '</p>' +
      '<p class="muted">' + escapeHtml(sp.desc) + '</p>' +
      '<p class="meta">Phân bố: ' + escapeHtml((sp.provinces || []).join(' · ')) + '<br>Sinh cảnh: ' + escapeHtml(sp.habitat) + ' · ' + escapeHtml((sp.seasons || []).join(', ')) +
      (sp.records ? '<br>Ghi nhận: ' + Number(sp.records).toLocaleString('vi-VN') + ' ghi nhận đã duyệt' : '') + '</p>' +
      '<a class="card-cta" href="' + safePrefix + 'species.html?id=' + safeId + '" aria-label="Xem hồ sơ ' + escapeHtml(sp.name) + '">Xem hồ sơ loài <span aria-hidden="true">→</span></a></div></article>';
  }
  window.WIKI_CARD = cardHTML;
  window.WIKI_CARD_NODE = cardNode;

  var grid = document.getElementById('species-grid');
  if (grid && window.WIKI_SPECIES) {
    grid.replaceChildren.apply(grid, WIKI_SPECIES.map(function (sp) { return cardNode(sp, ''); }));
  }
  var feat = document.getElementById('featured-grid');
  if (feat && window.WIKI_SPECIES) {
    feat.replaceChildren.apply(feat, WIKI_SPECIES.filter(function (s) { return s.featured; })
      .slice(0, 6).map(function (sp) { return cardNode(sp, 'pages/'); }));
  }

  var q = new URLSearchParams(location.search).get('q');
  if (q) {
    var needle = q.toLocaleLowerCase('vi');
    document.querySelectorAll('[data-group]').forEach(function (card) {
      card.hidden = card.textContent.toLocaleLowerCase('vi').indexOf(needle) === -1;
    });
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .05, rootMargin: '0px 0px 12% 0px' }) : null;
  document.querySelectorAll('.reveal').forEach(function (el) {
    if (io) io.observe(el); else el.classList.add('in');
  });
  setTimeout(function () { document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { el.classList.add('in'); }); }, 900);

  var bio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.bar i').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
        bio.unobserve(e.target);
      }
    });
  }, { threshold: .3 }) : null;
  document.querySelectorAll('.bars').forEach(function (el) {
    if (bio) bio.observe(el);
    else el.querySelectorAll('.bar i').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
  });

  document.querySelectorAll('[data-tabs]').forEach(function (group) {
    var tabs = group.querySelectorAll('.tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        tab.setAttribute('aria-selected', 'true');
        group.querySelectorAll('.panel').forEach(function (p) {
          p.hidden = p.id !== tab.dataset.target;
          if (!p.hidden) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
        });
      });
    });
  });

  document.querySelectorAll('[data-filter]').forEach(function (bar) {
    bar.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        bar.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        var f = chip.dataset.filterValue;
        document.querySelectorAll('[data-group]').forEach(function (card) {
          card.hidden = !(f === 'all' || card.dataset.group === f);
        });
      });
    });
  });
})();

// Khám phá: lọc sinh cảnh/mùa, sắp xếp, view lưới/danh sách, đếm kết quả
(function () {
  var grid = document.getElementById('species-grid'); if (!grid || !window.WIKI_SPECIES) return;
  var hab = document.getElementById('f-habitat'), sea = document.getElementById('f-season'),
      sort = document.getElementById('f-sort'), count = document.getElementById('result-count'),
      empty = document.getElementById('empty-state');
  function fill(sel, vals) {
    if (!sel) return;
    [...new Set(vals)].sort().forEach(function (v) {
      var o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o);
    });
  }
  fill(hab, WIKI_SPECIES.map(function (s) { return s.habitat; }));
  fill(sea, WIKI_SPECIES.flatMap(function (s) { return s.seasons; }));
  var group = 'all';
  function apply() {
    var q = (new URLSearchParams(location.search).get('q') || '').toLocaleLowerCase('vi');
    var cards = [...grid.children]; var shown = 0;
    cards.forEach(function (c) {
      var ok = (group === 'all' || c.dataset.group === group)
        && (!hab.value || c.dataset.habitat === hab.value)
        && (!sea.value || c.dataset.season.split('|').indexOf(sea.value) > -1)
        && (!q || c.textContent.toLocaleLowerCase('vi').indexOf(q) > -1);
      c.hidden = !ok; if (ok) shown++;
    });
    if (sort) {
      cards.sort(function (a, b) {
        return sort.value === 'group'
          ? a.dataset.group.localeCompare(b.dataset.group) || a.textContent.localeCompare(b.textContent, 'vi')
          : sort.value === 'records' ? (+b.dataset.records || 0) - (+a.dataset.records || 0)
          : a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent, 'vi');
      }).forEach(function (c) { grid.appendChild(c); });
    }
    if (count) count.textContent = 'Tìm thấy ' + shown + ' loài' + (q ? ' cho “' + q + '”' : '') + '.';
    if (empty) empty.hidden = shown > 0;
  }
  document.querySelectorAll('[data-filter] .chip').forEach(function (ch) {
    ch.addEventListener('click', function () { group = ch.dataset.filterValue; apply(); });
  });
  [hab, sea, sort].forEach(function (el) { if (el) el.addEventListener('change', apply); });
  var clear = document.getElementById('clear-filter');
  if (clear) clear.addEventListener('click', function () {
    hab.value = ''; sea.value = ''; group = 'all';
    document.querySelectorAll('[data-filter] .chip').forEach(function (c) {
      c.setAttribute('aria-pressed', c.dataset.filterValue === 'all' ? 'true' : 'false');
    });
    history.replaceState(null, '', location.pathname); apply();
  });
  var vg = document.getElementById('view-grid'), vl = document.getElementById('view-list');
  function setView(list) {
    grid.classList.toggle('list-view', list);
    vg.setAttribute('aria-pressed', String(!list)); vl.setAttribute('aria-pressed', String(list));
    localStorage.setItem('wiki-view', list ? 'list' : 'grid');
  }
  if (vg && vl) {
    vg.addEventListener('click', function () { setView(false); });
    vl.addEventListener('click', function () { setView(true); });
    if (localStorage.getItem('wiki-view') === 'list') setView(true);
  }
  apply();
})();

// Hồ sơ loài động theo ?id= + loài liên quan
(function () {
  var name = document.getElementById('sp-name'); if (!name || !window.WIKI_SPECIES) return;
  var id = new URLSearchParams(location.search).get('id');
  var sp = WIKI_SPECIES.find(function (s) { return s.id === id; }) || WIKI_SPECIES[0];
  document.title = sp.name + ' · Biosphere Wiki ĐBSCL';
  name.textContent = sp.name;
  document.getElementById('crumb-name').textContent = sp.name;
  document.getElementById('sp-latin').textContent = sp.latin;
  document.getElementById('sp-order').textContent = sp.order;

  function makeNode(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  var artEl = document.getElementById('sp-art');
  artEl.className = 'media tall art reveal in';
  artEl.style.setProperty('--hue', Number(sp.hue || 150));
  artEl.style.background = 'linear-gradient(150deg,hsl(' + Number(sp.hue || 150) + ' 62% 28%),hsl(' + (Number(sp.hue || 150) + 45) + ' 68% 50%))';
  if (window.WIKI_ART && typeof window.WIKI_ART.speciesSVGNode === 'function') {
    artEl.replaceChildren(window.WIKI_ART.speciesSVGNode(sp));
  } else {
    var fallbackSpan = makeNode('span', '', sp.name);
    fallbackSpan.style.display = 'grid';
    fallbackSpan.style.placeItems = 'center';
    fallbackSpan.style.height = '100%';
    fallbackSpan.style.fontSize = 'clamp(32px,6vw,56px)';
    fallbackSpan.style.fontFamily = 'var(--font-serif)';
    fallbackSpan.style.color = '#FAF6ED';
    artEl.replaceChildren(fallbackSpan);
  }

  document.getElementById('sp-tags').replaceChildren(
    makeNode('span', 'tag', 'Đã duyệt'),
    makeNode('span', 'tag soft', sp.tag || ''),
    makeNode('span', 'tag soft', sp.role || '')
  );

  var info = [
    ['Sinh cảnh', sp.habitat],
    ['Mùa vụ', sp.seasons.join(', ')],
    ['Phân bố', sp.provinces.join(' · ')],
    ['IUCN', sp.iucn],
    ['Ghi nhận đã duyệt', (sp.records || 0).toLocaleString('vi-VN')],
    ['Vai trò sinh thái', sp.role]
  ];
  var spInfoEl = document.getElementById('sp-info');
  spInfoEl.replaceChildren.apply(spInfoEl, info.map(function (i) {
    var card = makeNode('div', 'card info-card');
    card.appendChild(makeNode('span', 'muted small', i[0]));
    card.appendChild(makeNode('strong', '', i[1]));
    return card;
  }));

  document.getElementById('t1').replaceChildren(makeNode('p', '', sp.desc || ''));
  document.getElementById('t2').replaceChildren(makeNode('p', '', sp.morphology || ''));
  document.getElementById('t3').replaceChildren(
    makeNode('p', '', sp.ecology || ''),
    makeNode('p', 'muted', 'Ghi nhận tại: ' + sp.provinces.join(', ') + ' · Mùa: ' + sp.seasons.join(', ') + '.')
  );

  var rel = document.getElementById('related-grid');
  if (rel && window.WIKI_CARD_NODE) {
    var relatedCards = WIKI_SPECIES.filter(function (s) {
      return s.id !== sp.id && (s.group === sp.group || s.habitat === sp.habitat);
    }).slice(0, 3).map(function (s) { return window.WIKI_CARD_NODE(s, ''); });
    rel.replaceChildren.apply(rel, relatedCards);
  }
})();

// Khám phá: view bản đồ giả lập theo tỉnh
(function () {
  var vm = document.getElementById('view-map'), grid = document.getElementById('species-grid'),
      wrap = document.getElementById('map-wrap');
  if (!vm || !grid || !wrap || !window.WIKI_SPECIES) return;
  var spots = {
    'An Giang': [30, 26], 'Đồng Tháp': [46, 30], 'Cần Thơ': [52, 52], 'Vĩnh Long': [62, 58],
    'Long An': [72, 34], 'Kiên Giang': [18, 52], 'Cà Mau': [34, 84], 'Bến Tre': [74, 66],
    'Sóc Trăng': [58, 76], 'Tiền Giang': [68, 46]
  };
  function renderMap() {
    var byProv = {};
    WIKI_SPECIES.forEach(function (sp) {
      sp.provinces.forEach(function (pr) {
        (byProv[pr] = byProv[pr] || []).push(sp);
      });
    });

    var canvas = document.createElement('div');
    canvas.className = 'map-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Bản đồ phân bố giả lập ĐBSCL');

    Object.keys(byProv).filter(function (pr) { return spots[pr]; }).forEach(function (pr) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-pin';
      btn.style.left = spots[pr][0] + '%';
      btn.style.top = spots[pr][1] + '%';
      btn.dataset.prov = pr;
      var dot = document.createElement('i');
      var label = document.createElement('span');
      label.textContent = pr + ' · ' + byProv[pr].length + ' loài';
      btn.appendChild(dot);
      btn.appendChild(label);
      btn.addEventListener('click', function () {
        var detail = document.getElementById('map-detail');
        if (!detail) return;
        var strong = document.createElement('strong');
        strong.textContent = pr + ':';
        var frag = [strong, document.createTextNode(' ')];
        (byProv[pr] || []).forEach(function (sp, idx) {
          if (idx > 0) frag.push(document.createTextNode(' · '));
          var a = document.createElement('a');
          a.href = 'species.html?id=' + encodeURIComponent(sp.id);
          a.textContent = sp.name || '';
          frag.push(a);
        });
        detail.replaceChildren.apply(detail, frag);
      });
      canvas.appendChild(btn);
    });

    var detailP = document.createElement('p');
    detailP.className = 'notice';
    detailP.id = 'map-detail';
    detailP.textContent = 'Bấm một tỉnh để xem loài ghi nhận tại đó.';

    wrap.replaceChildren(canvas, detailP);
  }
  vm.addEventListener('click', function () {
    var on = wrap.hidden; wrap.hidden = !on; grid.hidden = on;
    vm.setAttribute('aria-pressed', String(on));
    if (on) renderMap();
  });
})();

// Tiện ích Design System dùng chung (window.WIKI_UI): DOM an toàn, Modal/Drawer, Copy, Spotlight Hover
(function () {
  function foldText(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = String(v[dk]); });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      (Array.isArray(children) ? children : [children]).forEach(function (ch) {
        if (ch === null || ch === undefined || ch === false) return;
        node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
      });
    }
    return node;
  }

  function toast(title, msg, isError) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isError);
    }
  }

  function copy(text, label) {
    var val = String(text || '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () {
        toast('Đã sao chép ' + (label || 'nội dung'), val.slice(0, 80) + (val.length > 80 ? '…' : ''));
      }).catch(function () {
        toast('Không thể tự sao chép', 'Vui lòng bôi đen và nhấn Ctrl+C.', true);
      });
    }
  }

  function openModal(id) {
    var node = typeof id === 'string' ? document.getElementById(id) : id;
    if (!node) return;
    node.hidden = false;
    var focusTarget = node.querySelector('input,button,select,textarea,[tabindex]');
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);
  }

  function closeModal(id) {
    var node = typeof id === 'string' ? document.getElementById(id) : id;
    if (node) node.hidden = true;
  }

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-modal-open],[data-drawer-open]');
    if (openBtn) {
      var targetId = openBtn.dataset.modalOpen || openBtn.dataset.drawerOpen;
      openModal(targetId);
      return;
    }
    var closeBtn = e.target.closest('[data-modal-close],[data-drawer-close]');
    if (closeBtn) {
      var backdrop = closeBtn.closest('.ds-modal-backdrop,.ds-drawer-backdrop');
      if (backdrop) backdrop.hidden = true;
      return;
    }
    if (e.target.classList && (e.target.classList.contains('ds-modal-backdrop') || e.target.classList.contains('ds-drawer-backdrop'))) {
      e.target.hidden = true;
      return;
    }
    var copyBtn = e.target.closest('[data-copy-text]');
    if (copyBtn) {
      copy(copyBtn.dataset.copyText, copyBtn.dataset.copyLabel || 'mã');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.ds-modal-backdrop:not([hidden]),.ds-drawer-backdrop:not([hidden])').forEach(function (b) {
        b.hidden = true;
      });
    }
  });

  // Subtle spotlight hover cho Bento cards (chỉ thiết bị có chuột & không giảm chuyển động)
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var rafPending = false;
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest('.bento-card,.bento-tile');
      if (!card || rafPending) return;
      rafPending = true;
      requestAnimationFrame(function () {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        rafPending = false;
      });
    }, { passive: true });
  }

  function animateCounters(root) {
    var scope = root || document;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scope.querySelectorAll('[data-counter-target]').forEach(function (el) {
      var target = Number(el.dataset.counterTarget);
      if (!isFinite(target)) return;
      var suffix = el.dataset.counterSuffix || '';
      if (reduced) {
        el.textContent = target.toLocaleString('vi-VN') + suffix;
        return;
      }
      var start = performance.now();
      var dur = 320;
      function step(ts) {
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('vi-VN') + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  window.WIKI_UI = {
    el: el,
    foldText: foldText,
    toast: toast,
    copy: copy,
    openModal: openModal,
    closeModal: closeModal,
    animateCounters: animateCounters
  };
})();
