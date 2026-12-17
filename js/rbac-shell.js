// Shell điều hướng Zero-Load Navigation, Command Palette (Ctrl+K), Dark Mode & ABAC Guard
// Phụ thuộc: js/data.js (tùy chọn), js/roles.js, js/manifest.js
(function () {
  var THEME_KEY = 'wiki_theme_v1';
  var LEGACY_THEME_KEY = 'wiki-theme';

  // 1. Tính prefix đường dẫn ("", "../") và route hiện tại
  function detectPathContext() {
    var path = (location.pathname || '').replace(/\\/g, '/');
    var inPages = path.indexOf('/pages/') !== -1;

    if (!inPages) {
      var scripts = document.getElementsByTagName('script');
      for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].getAttribute('src') || '';
        if (src.indexOf('rbac-shell.js') !== -1 && src.indexOf('../') === 0) {
          inPages = true;
          break;
        }
      }
    }

    var fileName = path.split('/').pop() || 'index.html';
    if (!fileName || fileName.indexOf('.html') === -1) {
      fileName = 'index.html';
    }
    var route = inPages ? ('pages/' + fileName) : fileName;
    if (route === 'pages/index.html') route = 'index.html';

    return {
      inPages: inPages,
      prefix: inPages ? '../' : '',
      fileName: fileName,
      route: route
    };
  }

  var CTX = detectPathContext();

  function href(relPath) {
    var clean = String(relPath || '').replace(/^\/+/, '');
    return CTX.prefix + clean;
  }

  function getCurrentRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    try {
      return localStorage.getItem('wiki_role_v1') || localStorage.getItem('wiki-demo-role') || 'guest';
    } catch (_) {
      return 'guest';
    }
  }

  // 2. Dark / Light Mode đồng bộ html.dark và data-theme
  function isDarkMode() {
    try {
      var saved = localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY);
      return saved === 'dark';
    } catch (_) {
      return false;
    }
  }

  function applyTheme(mode) {
    var dark = mode === 'dark';
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.dataset.theme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
      localStorage.setItem(LEGACY_THEME_KEY, dark ? 'dark' : 'light');
    } catch (_) {
      // Bỏ qua nếu bị chặn storage
    }
    syncThemeButtons(dark);
  }

  function syncThemeButtons(dark) {
    document.querySelectorAll('.wiki-theme-btn, .theme-toggle, [data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
      var iconEl = btn.querySelector('.material-symbols-outlined, .tt-icon');
      var labelEl = btn.querySelector('.wiki-theme-label, .tt-label');
      if (iconEl) {
        iconEl.textContent = iconEl.classList.contains('material-symbols-outlined')
          ? (dark ? 'light_mode' : 'dark_mode')
          : (dark ? '☀️' : '🌙');
      }
      if (labelEl) {
        labelEl.textContent = dark ? 'Sáng' : 'Tối';
      }
    });
  }

  function toggleTheme() {
    var currentlyDark = document.documentElement.classList.contains('dark');
    applyTheme(currentlyDark ? 'light' : 'dark');
  }

  // Áp theme ngay lập tức trước khi render
  applyTheme(isDarkMode() ? 'dark' : 'light');

  // 3. Guard tức thì Zero-Load Authorization
  function enforceAccess() {
    if (!window.WIKI_MANIFEST) return false;
    var role = getCurrentRole();
    var pageObj = window.WIKI_MANIFEST.getPage(CTX.route);
    if (pageObj && !pageObj.isSystemBypass && !window.WIKI_MANIFEST.isPageAllowed(role, pageObj.code)) {
      document.documentElement.style.visibility = 'hidden';
      var mainEl = document.querySelector('main');
      if (mainEl) mainEl.innerHTML = '';
      var target = href('pages/403.html') + '?page=' + encodeURIComponent(pageObj.code) + '&role=' + encodeURIComponent(role);
      window.location.replace(target);
      return true;
    }
    return false;
  }

  var isRedirecting = enforceAccess();
  if (isRedirecting) {
    // Đang chuyển hướng 403, xuất API tối thiểu và dừng dựng shell
    window.WIKI_SHELL = {
      route: CTX.route,
      prefix: CTX.prefix,
      href: href,
      enforceAccess: enforceAccess
    };
    return;
  }

  // Helper bỏ dấu tiếng Việt phục vụ tìm kiếm Command Palette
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

  // 4. Toast thông báo nhẹ góc dưới trái
  function showToast(title, msg, isError) {
    var stack = document.getElementById('wiki-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'wiki-toast-stack';
      stack.className = 'wiki-toast-stack no-print';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var toast = document.createElement('div');
    toast.className = 'wiki-toast' + (isError ? ' is-error' : '');
    toast.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">' +
      '<div><strong style="display:block;margin-bottom:2px">' + escapeHtml(title) + '</strong>' +
      (msg ? '<span style="opacity:.85">' + escapeHtml(msg) + '</span>' : '') +
      '</div>' +
      '<button type="button" aria-label="Đóng" style="border:none;background:transparent;color:inherit;font-size:16px;cursor:pointer;line-height:1">×</button>' +
      '</div>';
    toast.querySelector('button').addEventListener('click', function () { toast.remove(); });
    stack.appendChild(toast);
    setTimeout(function () { if (toast.parentNode) toast.remove(); }, 4200);
  }

  // 5. Dựng / Lọc Navigation & Mega Menu động theo đúng RolePages (Zero-Load)
  var BASE_NAV_ITEMS = [
    { code: 'P02', label: 'Tra cứu' },
    { code: 'P06', label: 'Phân loại' },
    { code: 'P07', label: 'Bản đồ' },
    { code: 'P14', label: 'Hỏi đáp' }
  ];

  // Chỉ chọn tối đa 1 lối tắt vai trò đặc thù trên thanh ngang để header không tràn ở 1280px-1440px;
  // mọi trang được cấp phép khác đều truy cập qua Mega Menu "Danh mục".
  var ROLE_SPOTLIGHT_ITEMS = [
    { code: 'P36', label: 'RBAC' },
    { code: 'P41', label: 'Quản trị' },
    { code: 'P39', label: 'Kiểm duyệt' },
    { code: 'P34', label: 'Đóng góp' }
  ];

  function getTopNavItems(role) {
    var items = [];
    BASE_NAV_ITEMS.forEach(function (item) {
      if (window.WIKI_MANIFEST.isPageAllowed(role, item.code)) {
        items.push(item);
      }
    });
    for (var i = 0; i < ROLE_SPOTLIGHT_ITEMS.length; i++) {
      var sp = ROLE_SPOTLIGHT_ITEMS[i];
      if (window.WIKI_MANIFEST.isPageAllowed(role, sp.code)) {
        items.push(sp);
        break;
      }
    }
    return items;
  }

  var megaOpen = false;
  var mobileOpen = false;

  function closeMegaMenu() {
    megaOpen = false;
    var panel = document.getElementById('wiki-mega-panel');
    var btn = document.getElementById('wiki-mega-trigger');
    if (panel) panel.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function renderHeaderNav() {
    if (!window.WIKI_MANIFEST) return;
    var role = getCurrentRole();
    var manifest = window.WIKI_MANIFEST.getManifestForRole(role);
    var currentPage = window.WIKI_MANIFEST.getPage(CTX.route);
    var header = document.querySelector('header');
    if (!header) return;

    // Đảm bảo tên thương hiệu không bị bẻ 2 dòng
    var brandSpan = header.querySelector('a > span');
    if (brandSpan) brandSpan.classList.add('whitespace-nowrap');

    // 5a. Lọc mọi link ngoài <nav> bên trong <header> nếu trỏ tới trang không được phép
    header.querySelectorAll('a[href]').forEach(function (a) {
      if (a.closest('nav') || a.closest('#wiki-mega-panel')) return;
      var hVal = a.getAttribute('href') || '';
      if (!hVal || hVal.startsWith('#') || hVal.startsWith('http')) return;
      var targetPage = window.WIKI_MANIFEST.getPage(hVal);
      if (targetPage && !targetPage.isSystemBypass && !window.WIKI_MANIFEST.isPageAllowed(role, targetPage.code)) {
        a.remove();
      }
    });

    // 5b. Dựng lại <nav aria-label="Điều hướng chính"> (chỉ chứa mục allowed === true)
    var nav = header.querySelector('nav[aria-label="Điều hướng chính"], nav[data-nav-dynamic], nav');
    if (nav && !nav.closest('[aria-label="Breadcrumb"]')) {
      nav.className = 'hidden lg:flex wiki-nav-dynamic';
      var linksHtml = '';
      getTopNavItems(role).forEach(function (item) {
        var p = window.WIKI_MANIFEST.getPage(item.code);
        if (!p) return;
        var isCur = currentPage && currentPage.code === p.code;
        linksHtml +=
          '<a href="' + href(p.route) + '" class="wiki-nav-link" data-page-code="' + p.code + '"' +
          (isCur ? ' aria-current="page"' : '') + '>' + escapeHtml(item.label) + '</a>';
      });

      // Dựng Mega Menu chỉ chứa các trang được cấp phép theo 6 nhóm
      var groupsHtml = '';
      window.WIKI_MANIFEST.MENU_GROUPS.forEach(function (groupName) {
        var list = (manifest.groupedNav[groupName] || []).filter(function (p) {
          return p.showInNav;
        });
        if (!list.length) return;
        groupsHtml +=
          '<div class="wiki-mega-group">' +
          '<div class="wiki-mega-group-title">' + escapeHtml(groupName) + ' (' + list.length + ')</div>' +
          list.map(function (p) {
            var isCur = currentPage && currentPage.code === p.code;
            return '<a href="' + href(p.route) + '" class="wiki-mega-item" data-page-code="' + p.code + '"' +
              (isCur ? ' aria-current="page"' : '') + '>' +
              '<span>' + escapeHtml(p.title) + '</span>' +
              '<span class="wiki-mega-code">' + p.code + '</span>' +
              '</a>';
          }).join('') +
          '</div>';
      });

      var megaHtml =
        '<div class="wiki-mega-wrap">' +
        '<button type="button" id="wiki-mega-trigger" class="wiki-mega-trigger" aria-expanded="false" aria-controls="wiki-mega-panel">' +
        '<span>Danh mục</span>' +
        '<span class="wiki-mega-code">' + manifest.stats.allowedCount + '/' + manifest.stats.totalCount + '</span>' +
        '<span class="material-symbols-outlined" style="font-size:16px" aria-hidden="true">expand_more</span>' +
        '</button>' +
        '<div id="wiki-mega-panel" class="wiki-mega-panel" hidden role="region" aria-label="Menu điều hướng theo phân quyền">' +
        '<div class="wiki-mega-head">' +
        '<div>' +
        '<strong style="font-size:15px">Navigation Manifest · ' + escapeHtml(manifest.role.name) + '</strong>' +
        '<div style="font-size:12px;opacity:.78">ABAC: ' + escapeHtml(manifest.userProfile.regionScope) + ' · Chỉ tải ' + manifest.stats.allowedCount + ' trang được cấp phép</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
        '<a href="' + href('pages/atlas.html') + '" class="wiki-role-btn">Sơ đồ Atlas</a>' +
        (window.WIKI_MANIFEST.isPageAllowed(role, 'P36')
          ? '<a href="' + href('pages/rbac-matrix.html') + '" class="wiki-role-btn is-primary">Ma trận RBAC</a>'
          : '') +
        '</div>' +
        '</div>' +
        '<div class="wiki-mega-grid">' + groupsHtml + '</div>' +
        '</div>' +
        '</div>';

      nav.innerHTML = linksHtml + megaHtml;

      var trigger = document.getElementById('wiki-mega-trigger');
      var panel = document.getElementById('wiki-mega-panel');
      if (trigger && panel) {
        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          megaOpen = !megaOpen;
          panel.hidden = !megaOpen;
          trigger.setAttribute('aria-expanded', String(megaOpen));
        });
      }
    }

    // 5c. Kích hoạt nút Tìm kiếm Ctrl+K & gắn nút Sáng/Tối lên Header
    enhanceHeaderActions(header, role, manifest);
  }


  function closeMobileMenu() {
    mobileOpen = false;
    var panel = document.getElementById('wiki-mobile-panel');
    var btn = document.getElementById('wiki-mobile-menu-btn');
    if (panel) panel.hidden = true;
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Mở menu điều hướng');
    }
  }

  // Header mobile/tablet: nút tìm kiếm mở Ctrl+K, hamburger mở danh mục
  // chỉ gồm trang role hiện tại được phép. Desktop ẩn cả hai bằng CSS.
  function renderMobileHeader(header, role, manifest) {
    var oldActions = header.querySelector('.wiki-mobile-actions');
    if (oldActions) oldActions.remove();
    var oldPanel = header.querySelector('.wiki-mobile-panel');
    if (oldPanel) oldPanel.remove();

    var containerEl = header.firstElementChild || header;
    var rightWrap = containerEl.lastElementChild;
    if (!rightWrap || rightWrap.tagName === 'NAV') rightWrap = containerEl;

    var actions = document.createElement('div');
    actions.className = 'wiki-mobile-actions no-print';
    actions.innerHTML =
      '<button type="button" id="wiki-mobile-search-btn" class="wiki-mobile-icon-btn" aria-label="Tìm kiếm nhanh trang và loài" aria-keyshortcuts="Control+K">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>' +
      '</button>' +
      '<button type="button" id="wiki-mobile-menu-btn" class="wiki-mobile-icon-btn" aria-label="Mở menu điều hướng" aria-expanded="false" aria-controls="wiki-mobile-panel">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>' +
      '</button>';
    rightWrap.appendChild(actions);

    var currentPage = window.WIKI_MANIFEST.getPage(CTX.route);
    var groupsHtml = '';
    window.WIKI_MANIFEST.MENU_GROUPS.forEach(function (groupName) {
      var list = (manifest.groupedNav[groupName] || []).filter(function (page) {
        return page.showInNav;
      });
      if (!list.length) return;
      groupsHtml +=
        '<section class="wiki-mobile-group" aria-label="' + escapeHtml(groupName) + '">' +
        '<p class="wiki-mobile-group-title">' + escapeHtml(groupName) + ' (' + list.length + ')</p>' +
        '<div class="wiki-mobile-links">' +
        list.map(function (page) {
          var isCur = currentPage && currentPage.code === page.code;
          return '<a class="wiki-mobile-link" href="' + href(page.route) + '" data-page-code="' + page.code + '"' +
            (isCur ? ' aria-current="page"' : '') + '><span>' + escapeHtml(page.title) + '</span>' +
            '<span class="wiki-mega-code">' + page.code + '</span></a>';
        }).join('') +
        '</div></section>';
    });

    var authHtml = '';
    if (role === 'guest') {
      authHtml =
        '<section class="wiki-mobile-group" aria-label="Tài khoản"><p class="wiki-mobile-group-title">Tài khoản</p>' +
        '<div class="wiki-mobile-links">' +
        '<a class="wiki-mobile-link" href="' + href('pages/login.html') + '"><span>Đăng nhập</span></a>' +
        '<a class="wiki-mobile-link" href="' + href('pages/register.html') + '"><span>Đăng ký</span></a>' +
        '</div></section>';
    }

    var panel = document.createElement('nav');
    panel.id = 'wiki-mobile-panel';
    panel.className = 'wiki-mobile-panel no-print';
    panel.setAttribute('aria-label', 'Điều hướng di động theo phân quyền');
    panel.hidden = !mobileOpen;
    panel.innerHTML =
      '<div class="wiki-mobile-panel-head"><strong>Danh mục · ' + escapeHtml(manifest.role.shortName) + '</strong>' +
      '<span class="wiki-mega-code">' + manifest.stats.allowedCount + '/' + manifest.stats.totalCount + ' trang</span></div>' +
      groupsHtml + authHtml;
    header.appendChild(panel);

    var searchBtn = actions.querySelector('#wiki-mobile-search-btn');
    var menuBtn = actions.querySelector('#wiki-mobile-menu-btn');
    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        closeMobileMenu();
        openCommandPalette();
      });
    }
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(mobileOpen));
      menuBtn.setAttribute('aria-label', mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
      menuBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        mobileOpen = !mobileOpen;
        panel.hidden = !mobileOpen;
        menuBtn.setAttribute('aria-expanded', String(mobileOpen));
        menuBtn.setAttribute('aria-label', mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
        if (mobileOpen) closeMegaMenu();
      });
    }
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMobileMenu();
    });
  }

  function enhanceHeaderActions(header, role, manifest) {
    // Gắn sự kiện mở Command Palette cho nút tìm kiếm sẵn có trong header
    header.querySelectorAll('button').forEach(function (btn) {
      if (btn.id === 'wiki-mega-trigger' || btn.id === 'wiki-theme-btn' || btn.classList.contains('theme-toggle')) return;
      var txt = (btn.textContent || '').toLowerCase();
      if (btn.hasAttribute('data-open-cmd') || txt.indexOf('ctrl k') !== -1 || txt.indexOf('tìm kiếm') !== -1) {
        btn.classList.add('whitespace-nowrap', 'shrink-0');
        if (!btn.dataset.cmdBound) {
          btn.dataset.cmdBound = '1';
          btn.addEventListener('click', function () { openCommandPalette(); });
        }
      }
    });

    // Tìm cụm action bên phải của header để gắn nút Dark Mode (nếu chưa có)
    var containerEl = header.firstElementChild || header;
    var rightWrap = containerEl.lastElementChild;
    if (rightWrap && rightWrap.tagName !== 'NAV') {
      rightWrap.classList.add('shrink-0');
      if (!header.querySelector('#wiki-theme-btn, .theme-toggle, [data-theme-toggle]')) {
        var themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.id = 'wiki-theme-btn';
        themeBtn.className = 'wiki-theme-btn';
        themeBtn.innerHTML =
          '<span class="material-symbols-outlined" style="font-size:18px" aria-hidden="true">dark_mode</span>' +
          '<span class="wiki-theme-label hidden xl:inline">Tối</span>';
        themeBtn.addEventListener('click', toggleTheme);
        rightWrap.insertBefore(themeBtn, rightWrap.firstChild);
        syncThemeButtons(document.documentElement.classList.contains('dark'));
      }

      // Khi đã có vai trò đăng nhập (khác guest), ẩn nút Đăng ký và rút gọn nút Đăng nhập -> Đổi vai trò để giữ header gọn trong 1360px
      var regLink = rightWrap.querySelector('a[href$="register.html"]');
      if (regLink) {
        regLink.hidden = role !== 'guest';
      }
      var loginLink = rightWrap.querySelector('a[href$="login.html"]');
      if (loginLink) {
        if (!loginLink.dataset.origLabel) {
          loginLink.dataset.origLabel = loginLink.textContent.trim();
        }
        loginLink.classList.add('whitespace-nowrap');
        loginLink.textContent = (role !== 'guest') ? 'Đổi vai trò' : loginLink.dataset.origLabel;
      }

      var roleBadge = document.getElementById('wiki-header-role-pill');
      if (role !== 'guest') {
        if (!roleBadge) {
          roleBadge = document.createElement('span');
          roleBadge.id = 'wiki-header-role-pill';
          roleBadge.className = 'wiki-abac-badge hidden 2xl:inline-flex';
          rightWrap.insertBefore(roleBadge, rightWrap.firstChild);
        } else {
          roleBadge.className = 'wiki-abac-badge hidden 2xl:inline-flex';
        }
        roleBadge.textContent = manifest.role.shortName + ' (' + manifest.stats.allowedCount + ')';
      } else if (roleBadge) {
        roleBadge.remove();
      }
    }
    renderMobileHeader(header, role, manifest);
  }

  // 6. Thực thi [data-rbac-page] và [data-rbac-func] + [data-abac-scope] toàn trang
  function applyElementPermissions() {
    if (!window.WIKI_MANIFEST) return;
    var role = getCurrentRole();
    var profile = window.WIKI_MANIFEST.getUserProfile(role);

    // Ẩn/xóa các phần tử gắn data-rbac-page không được phép
    document.querySelectorAll('[data-rbac-page]').forEach(function (el) {
      var code = el.dataset.rbacPage;
      var ok = window.WIKI_MANIFEST.isPageAllowed(role, code);
      if (!ok && el.dataset.rbacRemove === 'true') {
        el.remove();
      } else {
        el.hidden = !ok;
      }
    });

    // Tự ẩn mọi link nội bộ tới page không được phép, gồm footer tĩnh
    document.querySelectorAll('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href') || '';
      if (!raw || raw.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(raw)) return;
      var clean = raw.split('#')[0].split('?')[0];
      if (!clean.endsWith('.html')) return;
      var route = clean.replace(/^\.\//, '').replace(/^\.\.\//, '');
      if (route.indexOf('pages/') !== 0 && route !== 'index.html') route = 'pages/' + route;
      var page = window.WIKI_MANIFEST.getPage(route);
      if (page && !window.WIKI_MANIFEST.isPageAllowed(role, page.code)) {
        var li = a.closest('li');
        (li || a).hidden = true;
      }
    });

    // Khóa/ẩn nút chức năng theo bảng PageFunctions
    document.querySelectorAll('[data-rbac-func]').forEach(function (el) {
      var funcCode = el.dataset.rbacFunc;
      var ok = window.WIKI_MANIFEST.hasFunctionPermission(role, funcCode);
      var mode = el.dataset.rbacMode || 'lock';

      if (mode === 'hide') {
        el.hidden = !ok;
        return;
      }

      el.classList.toggle('wiki-rbac-locked', !ok);
      if ('disabled' in el) {
        el.disabled = !ok;
      }
      el.setAttribute('aria-disabled', String(!ok));

      var tag = el.querySelector('.wiki-rbac-lock-tag');
      if (!ok) {
        el.setAttribute('title', 'Chức năng [' + funcCode + '] bị khóa đối với vai trò ' + window.WIKI_MANIFEST.getRole(role).shortName);
        if (!tag) {
          tag = document.createElement('span');
          tag.className = 'wiki-rbac-lock-tag';
          tag.textContent = '🔒 Quyền hạn chế';
          el.appendChild(tag);
        }
      } else {
        el.removeAttribute('title');
        if (tag) tag.remove();
      }
    });

    // Điền tự động vùng/nhóm loài ABAC cho các slot khai báo data-abac-scope
    document.querySelectorAll('[data-abac-scope]').forEach(function (el) {
      var key = el.dataset.abacScope;
      if (key === 'region') el.textContent = profile.regionScope;
      else if (key === 'taxon') el.textContent = profile.taxonScope;
      else if (key === 'coord') el.textContent = profile.coordPolicy;
      else if (key === 'user') el.textContent = profile.fullName;
      else if (key === 'station') el.textContent = profile.station;
      else if (key === 'expiry') el.textContent = profile.delegationExpiry;
    });
  }

  // Chặn click trên bất kỳ phần tử đang bị khóa RBAC
  document.addEventListener('click', function (e) {
    var locked = e.target.closest('.wiki-rbac-locked,[aria-disabled="true"][data-rbac-func]');
    if (locked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var code = locked.dataset.rbacFunc || 'RBAC';
      showToast('Không đủ quyền thực hiện (' + code + ')', 'Hãy chuyển vai trò phù hợp hoặc mở quyền tại Ma trận RBAC.', true);
      return;
    }

    // Đóng Mega Menu / menu mobile nếu bấm ra ngoài
    if (megaOpen && !e.target.closest('.wiki-mega-wrap')) {
      closeMegaMenu();
    }
    if (mobileOpen && !e.target.closest('.wiki-mobile-panel, .wiki-mobile-actions')) {
      closeMobileMenu();
    }
  }, true);

  // 7. Command Palette (Ctrl+K / Cmd+K)
  var cmdState = { open: false, activeIndex: 0, items: [] };

  function ensureCommandPalette() {
    var existing = document.getElementById('wiki-cmd-backdrop');
    if (existing) return existing;

    var el = document.createElement('div');
    el.id = 'wiki-cmd-backdrop';
    el.className = 'wiki-cmd-backdrop no-print';
    el.hidden = true;
    el.innerHTML =
      '<div class="wiki-cmd-dialog" role="dialog" aria-modal="true" aria-label="Tìm kiếm nhanh trang và loài">' +
      '<div class="wiki-cmd-head">' +
      '<span class="material-symbols-outlined" style="font-size:20px;color:var(--primary-strong)" aria-hidden="true">search</span>' +
      '<label class="sr-only" for="wiki-cmd-input">Tìm kiếm nhanh trang và loài</label>' +
      '<input id="wiki-cmd-input" class="wiki-cmd-input" type="search" aria-label="Tìm kiếm nhanh trang và loài" placeholder="Tìm trang được cấp phép hoặc tên loài (tiếng Việt / Latin)..." autocomplete="off">' +
      '<kbd style="font-family:JetBrains Mono,monospace;font-size:11px;padding:2px 6px;border:1px solid var(--border);border-radius:6px">ESC</kbd>' +
      '</div>' +
      '<div id="wiki-cmd-list" class="wiki-cmd-list" role="listbox"></div>' +
      '<div class="wiki-cmd-foot">' +
      '<span id="wiki-cmd-role-hint">Chỉ hiển thị trang hợp lệ theo vai trò hiện tại</span>' +
      '<span>↑↓ Chọn · Enter Mở · Ctrl+K Đóng/Mở</span>' +
      '</div>' +
      '</div>';

    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      if (e.target === el) closeCommandPalette();
    });

    var input = document.getElementById('wiki-cmd-input');
    input.addEventListener('input', function () {
      cmdState.activeIndex = 0;
      renderCommandResults(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdState.items.length) {
          cmdState.activeIndex = (cmdState.activeIndex + 1) % cmdState.items.length;
          highlightCommandItem();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdState.items.length) {
          cmdState.activeIndex = (cmdState.activeIndex - 1 + cmdState.items.length) % cmdState.items.length;
          highlightCommandItem();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var item = cmdState.items[cmdState.activeIndex];
        if (item && item.url) {
          closeCommandPalette();
          location.href = item.url;
        }
      }
    });

    return el;
  }


  function searchTokens(value) {
    return foldText(value).split(/[^a-z0-9]+/).filter(Boolean);
  }

  // Xếp hạng Ctrl+K: exact > prefix > token exact > token prefix > substring.
  // Mọi token truy vấn đều phải khớp (AND), nên "seu do" và "grus anti"
  // tìm được Sếu đầu đỏ, còn token lạ không kéo theo kết quả nhiễu.
  function scoreSearch(query, fields) {
    var q = foldText(query);
    var qTokens = searchTokens(query);
    if (!q || !qTokens.length) return 0;

    var normalizedFields = fields.map(function (field) {
      return {
        text: foldText(field && field.text),
        weight: field && field.weight ? field.weight : 1
      };
    }).filter(function (field) { return field.text; });

    var score = 0;
    normalizedFields.forEach(function (field) {
      if (field.text === q) score += 120 * field.weight;
      else if (field.text.indexOf(q) === 0) score += 90 * field.weight;
      else if (field.text.indexOf(q) !== -1) score += 35 * field.weight;
    });

    var allTokensMatched = qTokens.every(function (token) {
      var best = 0;
      normalizedFields.forEach(function (field) {
        var fieldTokens = searchTokens(field.text);
        if (fieldTokens.indexOf(token) !== -1) {
          best = Math.max(best, 60 * field.weight);
        } else if (fieldTokens.some(function (fieldToken) { return fieldToken.indexOf(token) === 0; })) {
          best = Math.max(best, 45 * field.weight);
        } else if (field.text.indexOf(token) !== -1) {
          best = Math.max(best, 25 * field.weight);
        }
      });
      score += best;
      return best > 0;
    });

    return allTokensMatched ? score : 0;
  }

  function renderCommandResults(rawQuery) {
    var listEl = document.getElementById('wiki-cmd-list');
    var hintEl = document.getElementById('wiki-cmd-role-hint');
    if (!listEl || !window.WIKI_MANIFEST) return;

    var role = getCurrentRole();
    var manifest = window.WIKI_MANIFEST.getManifestForRole(role);
    var q = foldText(rawQuery);

    if (hintEl) {
      hintEl.textContent = 'Vai trò: ' + manifest.role.name + ' (' + manifest.stats.allowedCount + '/' + manifest.stats.totalCount + ' trang khả dụng)';
    }

    var matchedPages = manifest.allowedPages.map(function (p) {
      return {
        page: p,
        score: q ? scoreSearch(rawQuery, [
          { text: p.title, weight: 3 },
          { text: p.code, weight: 3 },
          { text: p.menuGroup, weight: 1.5 },
          { text: p.route, weight: 1 },
          { text: p.description, weight: 0.7 }
        ]) : (p.showInNav ? 1 : 0)
      };
    }).filter(function (item) {
      return item.score > 0;
    }).sort(function (a, b) {
      return b.score - a.score || a.page.title.localeCompare(b.page.title, 'vi');
    }).slice(0, 8).map(function (item) { return item.page; });

    var speciesSource = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    var matchedSpecies = speciesSource.map(function (sp) {
      return {
        species: sp,
        score: q ? scoreSearch(rawQuery, [
          { text: sp.name, weight: 3 },
          { text: sp.latin, weight: 3 },
          { text: sp.id, weight: 2 },
          { text: sp.tag, weight: 1.5 },
          { text: sp.habitat, weight: 1 },
          { text: (sp.provinces || []).join(' '), weight: 0.8 },
          { text: sp.order, weight: 0.7 }
        ]) : (sp.featured ? 1 : 0)
      };
    }).filter(function (item) {
      return item.score > 0;
    }).sort(function (a, b) {
      return b.score - a.score || a.species.name.localeCompare(b.species.name, 'vi');
    }).slice(0, 7).map(function (item) { return item.species; });

    cmdState.items = [];
    var html = '';

    if (matchedPages.length) {
      html += '<div class="wiki-cmd-section">Trang & Chức năng được cấp phép</div>';
      matchedPages.forEach(function (p) {
        var idx = cmdState.items.length;
        var url = href(p.route);
        cmdState.items.push({ url: url });
        html +=
          '<a href="' + url + '" class="wiki-cmd-item' + (idx === cmdState.activeIndex ? ' is-active' : '') + '" data-cmd-idx="' + idx + '">' +
          '<div><div class="wiki-cmd-item-title">' + escapeHtml(p.title) + '</div>' +
          '<div class="wiki-cmd-item-sub">' + escapeHtml(p.menuGroup) + ' · ' + escapeHtml(p.description) + '</div></div>' +
          '<span class="wiki-mega-code">' + p.code + '</span>' +
          '</a>';
      });
    }

    if (matchedSpecies.length) {
      html += '<div class="wiki-cmd-section">Hồ sơ loài ĐBSCL</div>';
      matchedSpecies.forEach(function (sp) {
        var idx = cmdState.items.length;
        var url = href('pages/species.html') + '?id=' + encodeURIComponent(sp.id);
        cmdState.items.push({ url: url });
        html +=
          '<a href="' + url + '" class="wiki-cmd-item' + (idx === cmdState.activeIndex ? ' is-active' : '') + '" data-cmd-idx="' + idx + '">' +
          '<div><div class="wiki-cmd-item-title">' + escapeHtml(sp.name) + ' <em style="font-weight:400;opacity:.75">(' + escapeHtml(sp.latin) + ')</em></div>' +
          '<div class="wiki-cmd-item-sub">' + escapeHtml(sp.tag) + ' · ' + escapeHtml(sp.habitat) + '</div></div>' +
          '<span class="wiki-mega-code">IUCN ' + escapeHtml(sp.iucn) + '</span>' +
          '</a>';
      });
    }

    if (!html) {
      html = '<div style="padding:24px;text-align:center;color:var(--muted)">Không tìm thấy trang được phép hoặc loài khớp với “' + escapeHtml(rawQuery) + '”.</div>';
    }

    listEl.innerHTML = html;
  }

  function highlightCommandItem() {
    var listEl = document.getElementById('wiki-cmd-list');
    if (!listEl) return;
    listEl.querySelectorAll('.wiki-cmd-item').forEach(function (el) {
      var active = Number(el.dataset.cmdIdx) === cmdState.activeIndex;
      el.classList.toggle('is-active', active);
      if (active) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function openCommandPalette() {
    var backdrop = ensureCommandPalette();
    cmdState.open = true;
    cmdState.activeIndex = 0;
    backdrop.hidden = false;
    var input = document.getElementById('wiki-cmd-input');
    if (input) {
      input.value = '';
      renderCommandResults('');
      setTimeout(function () { input.focus(); }, 10);
    }
  }

  function closeCommandPalette() {
    var backdrop = document.getElementById('wiki-cmd-backdrop');
    cmdState.open = false;
    if (backdrop) backdrop.hidden = true;
  }

  // Phím tắt toàn cục Ctrl+K / Cmd+K và Escape
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdState.open) closeCommandPalette();
      else openCommandPalette();
    } else if (e.key === 'Escape') {
      if (cmdState.open) closeCommandPalette();
      if (megaOpen) closeMegaMenu();
      if (mobileOpen) closeMobileMenu();
    }
  });

  // 8. Role Switcher Dock (Góc dưới phải) tích hợp ABAC + Dark Mode + Reset
  function renderRoleDock() {
    if (!window.WIKI_MANIFEST || !window.WIKI_ROLES) return;
    var role = getCurrentRole();
    var manifest = window.WIKI_MANIFEST.getManifestForRole(role);
    var isDark = document.documentElement.classList.contains('dark');

    var dock = document.getElementById('wiki-role-dock');
    var wasOpen = false;
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'wiki-role-dock';
      dock.className = 'wiki-role-dock no-print';
      document.body.appendChild(dock);
    } else {
      var prevDetails = dock.querySelector('details');
      wasOpen = !!(prevDetails && prevDetails.open);
    }

    var canOpenRbac = window.WIKI_MANIFEST.isPageAllowed(role, 'P36');

    dock.innerHTML =
      '<details' + (wasOpen ? ' open' : '') + '>' +
      '<summary>' +
      '<span style="display:flex;align-items:center;gap:6px">' +
      '<span aria-hidden="true">⚙</span>' +
      '<span>Vai trò: <strong style="color:var(--primary-strong)">' + escapeHtml(manifest.role.shortName) + '</strong></span>' +
      '</span>' +
      '<span class="wiki-mega-code">' + manifest.stats.allowedCount + '/' + manifest.stats.totalCount + '</span>' +
      '</summary>' +
      '<div class="wiki-role-dock-body">' +
      '<label for="role-switcher" style="font-size:12px;color:var(--muted)">Chuyển vai trò kiểm thử RBAC + ABAC</label>' +
      '<select id="role-switcher" class="wiki-role-select">' +
      window.WIKI_ROLES.ROLES.map(function (r) {
        return '<option value="' + r.id + '"' + (r.id === role ? ' selected' : '') + '>' + escapeHtml(r.label) + '</option>';
      }).join('') +
      '</select>' +
      '<div class="wiki-role-meta">' +
      '<div><strong>Hồ sơ:</strong> ' + escapeHtml(manifest.userProfile.fullName) + '</div>' +
      '<div><strong>Phạm vi vùng:</strong> ' + escapeHtml(manifest.userProfile.regionScope) + '</div>' +
      '<div><strong>Nhóm loài:</strong> ' + escapeHtml(manifest.userProfile.taxonScope) + '</div>' +
      '<div><strong>Tọa độ:</strong> ' + escapeHtml(manifest.userProfile.coordPolicy) + '</div>' +
      '</div>' +
      '<p id="role-note" style="margin:0;font-size:12px;color:var(--muted)">Đang xem với vai trò: ' + escapeHtml(manifest.role.name) + '</p>' +
      '<div class="wiki-role-actions">' +
      '<button type="button" id="wiki-dock-theme-btn" class="wiki-role-btn">' + (isDark ? '☀️ Nền sáng' : '🌙 Nền tối') + '</button>' +
      '<button type="button" id="wiki-dock-cmd-btn" class="wiki-role-btn">⌘ Ctrl+K</button>' +
      '<a href="' + href('pages/atlas.html') + '" class="wiki-role-btn">Sơ đồ Atlas</a>' +
      (canOpenRbac ? '<a href="' + href('pages/rbac-matrix.html') + '" class="wiki-role-btn is-primary">Ma trận RBAC</a>' : '') +
      '<button type="button" id="wiki-dock-reset-btn" class="wiki-role-btn" title="Khôi phục bảng phân quyền mặc định">↺ Mặc định</button>' +
      '</div>' +
      '</div>' +
      '</details>';

    var sel = document.getElementById('role-switcher');
    if (sel) {
      sel.addEventListener('change', function (e) {
        window.WIKI_ROLES.setRole(e.target.value);
      });
    }

    var tBtn = document.getElementById('wiki-dock-theme-btn');
    if (tBtn) tBtn.addEventListener('click', function () {
      toggleTheme();
      renderRoleDock();
    });

    var cBtn = document.getElementById('wiki-dock-cmd-btn');
    if (cBtn) cBtn.addEventListener('click', openCommandPalette);

    var rBtn = document.getElementById('wiki-dock-reset-btn');
    if (rBtn) rBtn.addEventListener('click', function () {
      window.WIKI_MANIFEST.resetOverrides();
      showToast('Đã khôi phục phân quyền mặc định', 'Toàn bộ cấu hình RolePages và PageFunctions đã trở về trạng thái ban đầu.');
    });
  }

  function refreshAll() {
    if (enforceAccess()) return;
    renderHeaderNav();
    applyElementPermissions();
    renderRoleDock();
    if (cmdState.open) {
      var input = document.getElementById('wiki-cmd-input');
      renderCommandResults(input ? input.value : '');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    refreshAll();
  });

  window.addEventListener('wiki:manifest-change', function () {
    refreshAll();
  });

  window.WIKI_SHELL = {
    route: CTX.route,
    prefix: CTX.prefix,
    href: href,
    getCurrentRole: getCurrentRole,
    toggleTheme: toggleTheme,
    setTheme: applyTheme,
    openCommandPalette: openCommandPalette,
    closeCommandPalette: closeCommandPalette,
    showToast: showToast,
    enforceAccess: enforceAccess,
    refresh: refreshAll,
    onRoleChange: function () {
      refreshAll();
    }
  };
})();
