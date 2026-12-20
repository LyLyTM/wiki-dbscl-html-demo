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

  // 2. Dark / Light Mode & A11y Studio đồng bộ html.dark và data-theme
  var A11Y_KEY = 'wiki_a11y_v1';

  function readA11yPrefs() {
    var prefs = { textSize: '100', contrast: 'normal', motion: 'auto', preset: 'botanical', lang: 'vi' };
    try {
      var raw = localStorage.getItem(A11Y_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') Object.assign(prefs, parsed);
      }
      var kbSize = localStorage.getItem('kb-text-size');
      if (kbSize === '100' || kbSize === '112' || kbSize === '125') prefs.textSize = kbSize;
      var kbLang = localStorage.getItem('kb-lang');
      if (kbLang === 'vi' || kbLang === 'en') prefs.lang = kbLang;
    } catch (_) {
      // Bỏ qua nếu bị chặn storage
    }
    return prefs;
  }

  function applyA11yPrefs(next) {
    var prefs = Object.assign(readA11yPrefs(), next || {});
    var root = document.documentElement;
    root.dataset.kbTextSize = prefs.textSize || '100';
    root.dataset.a11yContrast = prefs.contrast === 'high' ? 'high' : 'normal';
    root.dataset.a11yMotion = prefs.motion === 'reduce' ? 'reduce' : 'auto';
    root.dataset.themePreset = prefs.preset || 'botanical';
    root.dataset.kbLang = prefs.lang || 'vi';
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(prefs));
      localStorage.setItem('kb-text-size', String(prefs.textSize || '100'));
      localStorage.setItem('kb-lang', String(prefs.lang || 'vi'));
    } catch (_) {
      // Bỏ qua nếu bị chặn storage
    }
    return prefs;
  }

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
        if (iconEl.classList.contains('material-symbols-outlined')) {
          iconEl.textContent = dark ? 'light_mode' : 'dark_mode';
        } else {
          iconEl.textContent = dark ? '◐' : '◑';
        }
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

  // Áp theme & A11y ngay lập tức trước khi render
  applyTheme(isDarkMode() ? 'dark' : 'light');
  applyA11yPrefs();

  // 2b. Cảm biến Viewport đa tỷ lệ & phân nhóm 5 họ thiết bị (50 thể loại màn hình)
  var lastViewportProfile = null;
  var vpSyncRaf = 0;

  function computeViewportProfile() {
    var w = Math.max(1, Math.round(window.innerWidth || document.documentElement.clientWidth || 1024));
    var h = Math.max(1, Math.round(window.innerHeight || document.documentElement.clientHeight || 768));
    var ratio = w / Math.max(1, h);

    // Nhận diện Foldable mở (10:9, 6:5, 7.6:6) và các khung hình điện ảnh (1.43:1, 1.85:1, 1.90:1, 2.35:1, 2.39:1)
    var isFold = w >= 680 && w <= 960 && h >= 640 && h <= 860 && ratio >= 1.05 && ratio <= 1.32;
    var isCinemaBucket = w >= 1400 && ((ratio >= 1.40 && ratio <= 1.46) || (ratio >= 1.82 && ratio <= 1.94));
    var isCinema = isCinemaBucket || (w >= 1400 && ratio >= 2.30 && ratio <= 2.42);

    var bucket;
    if (ratio >= 2.85) {
      bucket = 'super-ultrawide';
    } else if (ratio >= 2.12 && ratio < 2.85 && w >= 1200) {
      bucket = 'ultrawide';
    } else if (ratio <= 0.58 && w >= 460) {
      bucket = 'vertical';
    } else if (ratio < 0.78 && w < 460) {
      bucket = 'mobile-tall';
    } else if (isCinemaBucket) {
      bucket = 'cinema';
    } else if ((ratio >= 0.78 && ratio <= 1.54) || (w >= 460 && ratio > 0.58 && ratio < 0.78)) {
      // Bao phủ nhóm Vuông & Cổ điển: 1:1, 5:4, 4:3, 3:4 (iPad dọc 768×1024), 3:2 và Foldable mở
      bucket = 'square-classic';
    } else {
      bucket = 'widescreen';
    }

    var orientation = (ratio >= 0.94 && ratio <= 1.06)
      ? 'square'
      : (ratio < 0.94 ? 'portrait' : 'landscape');

    var isMicro = w <= 340;
    var isShort = h <= 500;
    var isUltra = w >= 2200;
    var ratioText = ratio.toFixed(2);

    return {
      width: w,
      height: h,
      ratio: Number(ratioText),
      ratioText: ratioText,
      bucket: bucket,
      orientation: orientation,
      isFold: isFold,
      isCinema: isCinema,
      isMicro: isMicro,
      isShort: isShort,
      isUltra: isUltra
    };
  }

  function setBoolAttr(el, name, enabled) {
    if (enabled) el.setAttribute(name, '1');
    else el.removeAttribute(name);
  }

  function syncResponsiveViewport() {
    var root = document.documentElement;
    var profile = computeViewportProfile();
    var changed = !lastViewportProfile ||
      lastViewportProfile.width !== profile.width ||
      lastViewportProfile.height !== profile.height ||
      !root ||
      root.getAttribute('data-vp-bucket') !== profile.bucket;
    lastViewportProfile = profile;

    if (root && changed) {
      root.setAttribute('data-vp-bucket', profile.bucket);
      root.setAttribute('data-vp-orientation', profile.orientation);
      root.setAttribute('data-vp-ratio', profile.ratioText);
      setBoolAttr(root, 'data-vp-fold', profile.isFold);
      setBoolAttr(root, 'data-vp-cinema', profile.isCinema);
      setBoolAttr(root, 'data-vp-micro', profile.isMicro);
      setBoolAttr(root, 'data-vp-short', profile.isShort);
      setBoolAttr(root, 'data-vp-ultra', profile.isUltra);

      root.style.setProperty('--vp-w', profile.width + 'px');
      root.style.setProperty('--vp-h', profile.height + 'px');
      root.style.setProperty('--vp-ratio', profile.ratioText);
    }

    return Object.assign({}, profile);
  }

  function getProfile() {
    var curW = Math.max(1, Math.round(window.innerWidth || document.documentElement.clientWidth || 1024));
    var curH = Math.max(1, Math.round(window.innerHeight || document.documentElement.clientHeight || 768));
    if (!lastViewportProfile || lastViewportProfile.width !== curW || lastViewportProfile.height !== curH) {
      return syncResponsiveViewport();
    }
    return Object.assign({}, lastViewportProfile);
  }

  // 2c. Bảo vệ chống tràn bảng toàn cục trong <main>
  var TABLE_WRAP_SELECTOR = '.table-wrap, .ds-table-wrap, .rp-scroll, .overflow-x-auto, .wiki-auto-table-wrap';
  var tableObserver = null;
  var tableWrapRaf = 0;

  function wrapLooseTables(scope) {
    var rootEl = scope || document.querySelector('main');
    if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return 0;

    var tables = rootEl.querySelectorAll('table');
    var wrappedCount = 0;
    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      if (!tbl || !tbl.parentNode) continue;
      if (tbl.closest(TABLE_WRAP_SELECTOR)) continue;

      var wrapper = document.createElement('div');
      wrapper.className = 'wiki-auto-table-wrap';
      wrapper.setAttribute('tabindex', '0');
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', 'Bảng dữ liệu cuộn ngang');
      tbl.parentNode.insertBefore(wrapper, tbl);
      wrapper.appendChild(tbl);
      wrappedCount++;
    }
    return wrappedCount;
  }

  function scheduleWrapLooseTables() {
    if (tableWrapRaf) return;
    tableWrapRaf = window.requestAnimationFrame(function () {
      tableWrapRaf = 0;
      wrapLooseTables();
    });
  }

  function observeMainTables() {
    var mainEl = document.querySelector('main');
    if (!mainEl) return;
    wrapLooseTables(mainEl);

    if (tableObserver) {
      tableObserver.disconnect();
      tableObserver = null;
    }

    if (typeof window.MutationObserver !== 'function') return;
    tableObserver = new MutationObserver(function (mutations) {
      var hasTableChange = false;
      for (var i = 0; i < mutations.length && !hasTableChange; i++) {
        var targetEl = mutations[i].target;
        if (targetEl && targetEl.nodeType === 1 && targetEl.classList && targetEl.classList.contains('wiki-auto-table-wrap')) {
          continue;
        }
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) continue;
          if (node.classList && node.classList.contains('wiki-auto-table-wrap')) continue;
          if (node.tagName === 'TABLE' || (node.querySelector && node.querySelector('table'))) {
            hasTableChange = true;
            break;
          }
        }
      }
      if (hasTableChange) {
        scheduleWrapLooseTables();
      }
    });
    tableObserver.observe(mainEl, { childList: true, subtree: true });
  }

  // Đồng bộ cảm biến viewport ngay lập tức khi nạp script và xuất API tra cứu
  syncResponsiveViewport();
  window.WIKI_RESPONSIVE = {
    sync: syncResponsiveViewport,
    getProfile: getProfile,
    wrapTables: wrapLooseTables
  };

  // 3. Guard tức thì Zero-Load Authorization
  function enforceAccess() {
    if (!window.WIKI_MANIFEST) return false;
    var role = getCurrentRole();
    var pageObj = window.WIKI_MANIFEST.getPage(CTX.route);
    if (pageObj && !pageObj.isSystemBypass && !window.WIKI_MANIFEST.isPageAllowed(role, pageObj.code)) {
      document.documentElement.style.visibility = 'hidden';
      var mainEl = document.querySelector('main');
      if (mainEl) mainEl.replaceChildren();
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


  // Lớp trình bày cuối: mã và thuật ngữ nội bộ chỉ ở code/dữ liệu/URL/tài liệu kỹ thuật.
  // Mọi chữ người dùng nhìn thấy được chuẩn hóa sang tiếng Việt dễ hiểu.
  var ARCHITECTURE_MODE_KEY = 'wiki_architecture_mode_v1';
  var architectureMode = false;
  try {
    architectureMode = localStorage.getItem(ARCHITECTURE_MODE_KEY) === 'on';
  } catch (_) {}
  document.documentElement.dataset.architectureMode = architectureMode ? 'on' : 'off';

  function cleanDisplayText(value) {
    if (value === null || value === undefined) return '';
    var text = String(value);
    var replacements = [
      [/\bloginAllowed\s*=\s*false\b/gi, 'không đăng nhập trang web'],
      [/\bloginAllowed\s*=\s*true\b/gi, 'được đăng nhập trang web'],
      [/\bAllowed\s*=\s*false\b/gi, 'không được phép xem'],
      [/\bAllowed\s*=\s*true\b/gi, 'được phép xem'],
      [/\bHTTP\s*403\b/gi, 'không có quyền xem'],
      [/\(\s*403\s*\)/g, ''],
      [/\bWIKI_STORE\b/g, 'kho dữ liệu'],
      [/\bWIKI_MANIFEST\b/g, 'danh mục phân quyền'],
      [/\bhash[-\s]?chain\b/gi, 'chuỗi kiểm chứng'],
      [/\badmin\+/gi, 'quản trị viên trở lên'],
      [/\bUSER\s*\/\s*SYSTEM\b/g, 'Con người và hệ thống tự động'],
      [/\[\s*USER\s*\]/g, 'Con người'],
      [/\[\s*SYSTEM\s*\]/g, 'Hệ thống tự động'],
      [/\bSYSTEM\b/g, 'Hệ thống tự động'],
      [/\bUSER\b/g, 'Con người'],
      [/\bRolePages\b/g, 'Trang được phép xem'],
      [/\bPageFunctions\b/g, 'Chức năng được phép dùng'],
      [/\bUserRoles\b/g, 'Tài khoản và phạm vi'],
      [/\bRBAC\s*\+\s*ABAC\b/gi, 'phân quyền theo vai trò và phạm vi'],
      [/\bRBAC\s*\/\s*ABAC\b/gi, 'phân quyền theo vai trò và phạm vi'],
      [/\bRBAC\b/g, 'phân quyền'],
      [/\bABAC\b/g, 'phạm vi được giao'],
      [/\bZero[-\s]?Load(?:\s+(?:Navigation|Authorization))?\b/gi, 'kiểm tra quyền trước khi tải'],
      [/\bZero[-\s]?Trust\b/gi, 'xác thực chặt'],
      [/\bBackoffice\b/gi, 'Vận hành'],
      [/\bData\s+Plane\b/gi, 'Dữ liệu'],
      [/\bControl\s+Plane\b/gi, 'Điều hành'],
      [/\bSecurity\s+Plane\b/gi, 'Bảo mật'],
      [/\bMulti[-\s]?Plane\b/gi, 'hệ thống'],
      [/\b\d+\s+Plane\b/gi, 'các lĩnh vực'],
      [/\bPlane\s*\d+\b/gi, 'lĩnh vực'],
      [/\bPlane\b/gi, 'lĩnh vực'],
      [/\bAIOps\b/gi, 'giám sát tự động'],
      [/\bObservability(?:\s*2\.0)?\b/gi, 'giám sát'],
      [/\bSecOps\b/gi, 'bảo mật vận hành'],
      [/\bFinOps\b/gi, 'chi phí vận hành'],
      [/\bWar\s+Room\b/gi, 'phòng điều hành khẩn cấp'],
      [/\bSOC\b/g, 'giám sát an ninh'],
      [/\bSRE\b/g, 'độ tin cậy'],
      [/\bBI\b/g, 'báo cáo điều hành'],
      [/\bSLA(?:\s*\d+(?:[.,]\d+)?\s*%)?/gi, 'mức ổn định'],
      [/\bmạch ngắt\b/gi, 'cơ chế tự bảo vệ'],
      [/\bCircuit\s+Breaker(?:s)?\b/gi, 'cơ chế tự bảo vệ'],
      [/\bFeature\s+Flags?\b/gi, 'công tắc tính năng'],
      [/\bShadow\s+Traffic\b/gi, 'lưu lượng thử nghiệm'],
      [/\bCanary\b/gi, 'phát hành thử'],
      [/\bPolicy\s+Engine\b/gi, 'quy tắc phân quyền'],
      [/\bAudit\s*Log\b/gi, 'nhật ký thay đổi'],
      [/\bAuditLog\b/g, 'nhật ký thay đổi'],
      [/\bEvent\s+Bus\b/gi, 'luồng sự kiện'],
      [/\bTelemetry\b/gi, 'số liệu vận hành'],
      [/\bGitOps\b/gi, 'phát hành tự động'],
      [/\bDataset\b/gi, 'bộ dữ liệu'],
      [/\bPlatform\b/gi, 'nền tảng'],
      [/\bExternal\b/gi, 'người dùng'],
      [/\bSecurity\b/gi, 'bảo mật'],
      [/\bControl\b/gi, 'điều hành'],
      [/\bNavigation\s+Manifest\s+JSON\b/gi, 'dữ liệu phân quyền'],
      [/\bManifest\s+JSON\b/gi, 'dữ liệu phân quyền'],
      [/\bManifest\b/gi, 'danh mục phân quyền'],
      [/\bInspector\b/gi, 'chi tiết vai trò'],
      [/\bPersona\b/gi, 'vai trò đang xem'],
      [/\bService\s+Principal\b/gi, 'hệ thống tự động'],
      [/\bserviceScope\b/g, 'phạm vi dịch vụ'],
      [/\bbaseTier\b/g, 'bậc quyền'],
      [/\bCOI\b/g, 'xung đột lợi ích'],
      [/\b114\s*(?:Siêu\s+Trang|trang)\b/gi, '115 trang'],
      [/\bSiêu\s+Trang\b/gi, 'trang'],
      [/\b(\d+)\s*\/\s*115\b/g, '$1 trang'],
      [/\bNấc\s*1\b/gi, 'giai đoạn nền tảng'],
      [/\bNấc\s*2\b/gi, 'giai đoạn mở rộng'],
      [/\bNấc\s*3\b/gi, 'giai đoạn tự động hóa'],
      [/\bNấc\b/gi, 'giai đoạn'],
      [/\b(?:FR|BR)[-\s]?\d{1,3}(?:\s*(?:–|—|-|\.\.)\s*(?:FR|BR)?[-\s]?\d{1,3})?\b/g, ''],
      [/\bP[-\s]?\d{1,3}(?:\s*(?:–|—|-|\/)\s*P?[-\s]?\d{1,3})?\b/g, ''],
      [/\bS0\d\b/g, ''],
      [/\bS-\d{2}(?:\s*(?:–|—|-)\s*S?-\d{2})?\b/g, ''],
      [/\bU-[A-Z]{2,4}-\d+\b/g, ''],
      [/\bF_[A-Z0-9_]+\b/g, 'chức năng'],
      [/\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b/g, 'thay đổi'],
      [/\b360°/g, ''],
      [/\bAllowed\b/gi, 'quyền xem']
    ];
    replacements.forEach(function (pair) {
      text = text.replace(pair[0], pair[1]);
    });
    text = text
      .replace(/\(\s*[,·:;|/-]*\s*\)/g, '')
      .replace(/\[\s*[,·:;|/-]*\s*\]/g, '')
      .replace(/\s*([·|])\s*(?=[·|])/g, ' ')
      .replace(/^\s*[·|,:;/-]+\s*/, '')
      .replace(/\s*[·|,:;/-]+\s*$/, '')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/([([{])\s+/g, '$1')
      .replace(/\s+([)\]}])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return text;
  }

  function isArchitectureSpecNode(node) {
    var el = node && node.nodeType === 1 ? node : (node && node.parentElement);
    return !!(el && el.closest && el.closest('[data-architecture-spec]'));
  }

  var displayCleanScheduled = false;
  var displayCleanRunning = false;
  var displayObserver = null;

  function cleanDisplaySubtree(root) {
    if (!root || displayCleanRunning) return;
    displayCleanRunning = true;
    try {
      if (document.title) {
        var cleanTitle = cleanDisplayText(document.title);
        if (cleanTitle && cleanTitle !== document.title) document.title = cleanTitle;
      }
      var scope = root.nodeType === 1 || root.nodeType === 9 ? root : document.body;
      if (!scope) return;
      if (scope.nodeType === 1 && !isArchitectureSpecNode(scope)) {
        ['title', 'placeholder', 'aria-label', 'alt', 'label'].forEach(function (attr) {
          if (!scope.hasAttribute || !scope.hasAttribute(attr)) return;
          var raw = scope.getAttribute(attr);
          var cleaned = cleanDisplayText(raw);
          if (cleaned !== raw) scope.setAttribute(attr, cleaned);
        });
      }
      if (document.createTreeWalker && scope.childNodes) {
        var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
          acceptNode: function (node) {
            var parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            var tag = parent.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
            if (isArchitectureSpecNode(node)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        var textNodes = [];
        var current;
        while ((current = walker.nextNode())) textNodes.push(current);
        textNodes.forEach(function (node) {
          var cleaned = cleanDisplayText(node.nodeValue);
          if (cleaned !== node.nodeValue) node.nodeValue = cleaned;
        });
      }
      if (scope.querySelectorAll) {
        scope.querySelectorAll('[title], [placeholder], [aria-label], [alt], optgroup[label]').forEach(function (el) {
          if (isArchitectureSpecNode(el)) return;
          ['title', 'placeholder', 'aria-label', 'alt', 'label'].forEach(function (attr) {
            if (!el.hasAttribute(attr)) return;
            var raw = el.getAttribute(attr);
            var cleaned = cleanDisplayText(raw);
            if (cleaned !== raw) el.setAttribute(attr, cleaned);
          });
        });
      }
    } finally {
      displayCleanRunning = false;
    }
  }

  function scheduleDisplayClean(root) {
    if (displayCleanScheduled) return;
    displayCleanScheduled = true;
    var run = function () {
      displayCleanScheduled = false;
      cleanDisplaySubtree(root || document.body);
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else setTimeout(run, 0);
  }

  function observeDisplayText() {
    if (displayObserver || !document.body || typeof MutationObserver !== 'function') return;
    displayObserver = new MutationObserver(function () {
      if (!displayCleanRunning) scheduleDisplayClean(document.body);
    });
    displayObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label', 'alt', 'label']
    });
  }

  function syncArchitectureToggles() {
    document.querySelectorAll('[data-architecture-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(architectureMode));
      btn.classList.toggle('is-primary', architectureMode);
      btn.classList.toggle('is-active', architectureMode);
      var label = btn.querySelector('[data-architecture-toggle-label]');
      if (label) label.textContent = architectureMode ? 'Chế độ kiến trúc: Bật' : 'Chế độ kiến trúc: Tắt';
      else btn.textContent = architectureMode ? 'Chế độ kiến trúc: Bật' : 'Chế độ kiến trúc: Tắt';
    });
    var bar = document.getElementById('wiki-plane-bar');
    if (bar) bar.hidden = !architectureMode;
  }

  function setArchitectureMode(enabled, opts) {
    architectureMode = !!enabled;
    document.documentElement.dataset.architectureMode = architectureMode ? 'on' : 'off';
    try {
      localStorage.setItem(ARCHITECTURE_MODE_KEY, architectureMode ? 'on' : 'off');
    } catch (_) {}
    syncArchitectureToggles();
    scheduleDisplayClean(document.body);
    try {
      window.dispatchEvent(new CustomEvent('wiki:architecture-mode', {
        detail: { enabled: architectureMode }
      }));
    } catch (_) {}
    if (!opts || opts.toast !== false) {
      showToast(
        architectureMode ? 'Đã bật Chế độ kiến trúc' : 'Đã tắt Chế độ kiến trúc',
        architectureMode
          ? 'Chỉ hiện thêm ngữ cảnh lĩnh vực bằng tiếng Việt; giao diện vận hành vẫn không hiện mã nội bộ.'
          : 'Giao diện trở về mặt tiền và công việc cần xử lý.'
      );
    }
    return architectureMode;
  }

  function createArchitectureToggle(className) {
    var btn = domEl('button', {
      type: 'button',
      className: className || 'wiki-role-btn',
      'data-architecture-toggle': '1',
      'aria-pressed': String(architectureMode),
      title: 'Hiện thêm ngữ cảnh kiến trúc bằng tiếng Việt, không hiện mã nội bộ'
    }, [
      domEl('span', { className: 'material-symbols-outlined', style: { fontSize: '16px' }, 'aria-hidden': 'true' }, 'account_tree'),
      domEl('span', { 'data-architecture-toggle-label': '1' }, architectureMode ? 'Chế độ kiến trúc: Bật' : 'Chế độ kiến trúc: Tắt')
    ]);
    btn.addEventListener('click', function () {
      setArchitectureMode(!architectureMode);
    });
    return btn;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sanitizeHref(url) {
    var raw = String(url || '').trim();
    if (!raw) return 'index.html';
    // Chặn protocol-relative URL (//...) và các scheme nguy hiểm
    if (/^\/\//.test(raw)) return 'index.html';
    if (/^(javascript|data|vbscript):/i.test(raw.replace(/[\s\u0000-\u001f]+/g, ''))) return 'index.html';
    if (raw.charAt(0) === '#' || /^https?:\/\//i.test(raw) || /^[a-zA-Z0-9._\-\/?=&#%]+$/.test(raw)) {
      return raw;
    }
    return 'index.html';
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
          node.setAttribute(k, sanitizeHref(v));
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

  function ensureSkipLinkAndMainLandmark() {
    var main = document.querySelector('main');
    if (!main) return;
    // Tuyệt đối không ghi đè main.id hiện hữu (#ai-qa, #dataset-releases, #catalog...)
    if (!main.id) {
      main.id = 'main-content';
    }
    if (!main.hasAttribute('tabindex')) {
      main.setAttribute('tabindex', '-1');
    }
    var existingSkip = document.querySelector('a.skip, a.skip-link');
    if (!existingSkip && document.body) {
      var skip = document.createElement('a');
      skip.className = 'skip skip-link';
      skip.href = '#' + main.id;
      skip.textContent = 'Bỏ qua đến nội dung chính';
      document.body.insertBefore(skip, document.body.firstChild);
    } else if (existingSkip) {
      existingSkip.classList.add('skip', 'skip-link');
    }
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
    var closeBtn = domEl('button', {
      type: 'button',
      'aria-label': 'Đóng',
      style: { border: 'none', background: 'transparent', color: 'inherit', fontSize: '16px', cursor: 'pointer', lineHeight: '1' }
    }, '×');
    closeBtn.addEventListener('click', function () { toast.remove(); });
    toast.appendChild(
      domEl('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' } }, [
        domEl('div', null, [
          domEl('strong', { style: { display: 'block', marginBottom: '2px' } }, cleanDisplayText(title || '')),
          msg ? domEl('span', { style: { opacity: '.85' } }, cleanDisplayText(msg)) : null
        ]),
        closeBtn
      ])
    );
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
  // mọi trang khác đều truy cập qua Mega Menu "Danh mục".
  var ROLE_SPOTLIGHT_ITEMS = [
    { code: 'P36', label: 'Phân quyền' },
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

  // Định vị thông minh Mega Menu bám sát ngay dưới <header> thực tế trên màn nhỏ/ngắn
  function positionMegaPanel() {
    var panel = document.getElementById('wiki-mega-panel');
    if (!panel || panel.hidden) return;
    var w = window.innerWidth || document.documentElement.clientWidth || 1024;
    var h = window.innerHeight || document.documentElement.clientHeight || 768;
    var header = document.querySelector('body > header') || document.querySelector('header');
    var headerBottom = header ? Math.round(header.getBoundingClientRect().bottom) : 64;
    if (headerBottom < 0) headerBottom = 0;

    if (w <= 360 || h <= 500 || headerBottom > 68) {
      var topPx = Math.max(4, Math.min(headerBottom + 4, Math.max(4, h - 108)));
      panel.style.top = topPx + 'px';
      panel.style.maxHeight = Math.max(100, h - topPx - 8) + 'px';
    } else {
      panel.style.top = '';
      panel.style.maxHeight = '';
    }
  }

  function closeMegaMenu() {
    megaOpen = false;
    var panel = document.getElementById('wiki-mega-panel');
    var btn = document.getElementById('wiki-mega-trigger');
    if (panel) {
      panel.hidden = true;
      panel.style.top = '';
      panel.style.maxHeight = '';
    }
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
      var navLinkNodes = [];
      getTopNavItems(role).forEach(function (item) {
        var p = window.WIKI_MANIFEST.getPage(item.code);
        if (!p) return;
        var isCur = currentPage && currentPage.code === p.code;
        navLinkNodes.push(
          domEl('a', {
            href: href(p.route),
            className: 'wiki-nav-link',
            dataset: { pageCode: p.code },
            'aria-current': isCur ? 'page' : null
          }, item.label)
        );
      });

      // Danh mục cuối cho người dùng: hai không gian Sử dụng và Vận hành.
      // Lõi dữ liệu, quyền và route vẫn dùng chung; chỉ cách trình bày được tách rõ.
      var spaces = Array.isArray(manifest.spaceNav) ? manifest.spaceNav : [];
      var spaceSectionNodes = [];
      var primaryNavCount = 0;
      var searchableCount = 0;
      var spaceMetaList = [];

      var redirectAliasMap = {};
      var redirectsList = Array.isArray(window.WIKI_MANIFEST.Redirects) ? window.WIKI_MANIFEST.Redirects : [];
      redirectsList.forEach(function (rd) {
        if (!rd || !rd.targetCode) return;
        if (!redirectAliasMap[rd.targetCode]) redirectAliasMap[rd.targetCode] = { tokens: [] };
        var bucket = redirectAliasMap[rd.targetCode];
        if (rd.code) bucket.tokens.push(rd.code);
        if (rd.route) {
          bucket.tokens.push(rd.route);
          var baseRoute = String(rd.route).split('/').pop();
          if (baseRoute && baseRoute !== rd.route) bucket.tokens.push(baseRoute);
        }
      });

      spaces.forEach(function (space) {
        var spaceGroupNodes = [];
        var spacePrimaryCount = 0;
        var spaceSearchableCount = 0;

        (space.sections || []).forEach(function (section) {
          var allInSection = section.pages || [];
          if (!allInSection.length) return;
          var primaryInSection = allInSection.filter(function (page) { return page.showInNav; });
          var extraInSection = allInSection.filter(function (page) { return !page.showInNav; });
          spacePrimaryCount += primaryInSection.length;
          spaceSearchableCount += allInSection.length;
          primaryNavCount += primaryInSection.length;
          searchableCount += allInSection.length;

          var itemNodes = primaryInSection.concat(extraInSection).map(function (page) {
            var isCur = currentPage && currentPage.code === page.code;
            var isExtra = !page.showInNav;
            var aliasInfo = redirectAliasMap[page.code] || { tokens: [] };
            var searchMeta = [
              space.label,
              section.label,
              page.title || '',
              page.description || '',
              page.route || '',
              page.code || '',
              aliasInfo.tokens.join(' ')
            ].join(' ');
            return domEl('a', {
              href: href(page.route),
              className: 'wiki-mega-item',
              'data-page-code': page.code,
              'data-search-meta': searchMeta,
              'data-extra': isExtra ? '1' : null,
              hidden: isExtra ? true : false,
              'aria-current': isCur ? 'page' : null
            }, [
              domEl('span', { className: 'wiki-mega-item-copy' }, [
                domEl('span', { className: 'wiki-mega-item-title' }, cleanDisplayText(page.title))
              ]),
              isExtra ? domEl('span', { className: 'wiki-mega-item-badge' }, 'Chuyên sâu') : null
            ]);
          });

          spaceGroupNodes.push(
            domEl('div', {
              className: 'wiki-mega-group',
              'data-mega-space': space.id,
              'data-primary-count': String(primaryInSection.length),
              hidden: primaryInSection.length === 0 ? true : false
            }, [
              domEl('div', { className: 'wiki-mega-group-title' }, [
                domEl('span', { className: 'material-symbols-outlined', style: { fontSize: '16px' }, 'aria-hidden': 'true' }, section.icon || 'folder'),
                domEl('span', null, section.label),
                domEl('span', { className: 'wiki-mega-grp-count' }, String(primaryInSection.length))
              ]),
              itemNodes
            ])
          );
        });

        spaceMetaList.push({
          id: space.id,
          label: space.label,
          primaryCount: spacePrimaryCount,
          searchableCount: spaceSearchableCount
        });

        if (spaceSearchableCount > 0) {
          spaceSectionNodes.push(
            domEl('section', {
              className: 'wiki-mega-domain-section wiki-mega-space-section',
              'data-mega-space-section': space.id,
              'data-space-primary': String(spacePrimaryCount),
              hidden: spacePrimaryCount === 0 ? true : false
            }, [
              domEl('div', { className: 'wiki-mega-domain-heading wiki-mega-space-heading' }, [
                domEl('span', { className: 'material-symbols-outlined', style: { fontSize: '18px' }, 'aria-hidden': 'true' }, space.icon || 'folder'),
                domEl('span', { className: 'wiki-mega-space-copy' }, [
                  domEl('strong', null, space.label),
                  domEl('small', null, space.description)
                ]),
                domEl('span', { className: 'wiki-mega-space-count' }, [
                  domEl('span', { className: 'wiki-mega-domain-count' }, String(spacePrimaryCount)),
                  ' mục'
                ])
              ]),
              domEl('div', { className: 'wiki-mega-grid' }, spaceGroupNodes)
            ])
          );
        }
      });

      var initialMegaSpace = currentPage && currentPage.presentationSpace ? currentPage.presentationSpace : 'use';
      if (!spaceMetaList.some(function (space) { return space.id === initialMegaSpace && space.searchableCount > 0; })) {
        initialMegaSpace = 'all';
      }

      var spaceTabsNode = domEl('div', {
        className: 'wiki-mega-domains wiki-mega-spaces',
        role: 'group',
        'aria-label': 'Chọn không gian điều hướng'
      }, [
        domEl('button', {
          type: 'button',
          className: 'wiki-role-btn' + (initialMegaSpace === 'all' ? ' is-primary' : ''),
          'data-mega-space-btn': 'all',
          'aria-pressed': String(initialMegaSpace === 'all')
        }, 'Tất cả'),
        spaceMetaList.map(function (space) {
          if (!space.searchableCount) return null;
          return domEl('button', {
            type: 'button',
            className: 'wiki-role-btn' + (initialMegaSpace === space.id ? ' is-primary' : ''),
            'data-mega-space-btn': space.id,
            'aria-pressed': String(initialMegaSpace === space.id)
          }, space.label);
        })
      ]);

      var megaWrapNode = domEl('div', { className: 'wiki-mega-wrap' }, [
        domEl('button', {
          type: 'button',
          id: 'wiki-mega-trigger',
          className: 'wiki-mega-trigger',
          'aria-expanded': 'false',
          'aria-controls': 'wiki-mega-panel'
        }, [
          domEl('span', null, 'Danh mục'),
          domEl('span', { className: 'material-symbols-outlined', style: { fontSize: '16px' }, 'aria-hidden': 'true' }, 'expand_more')
        ]),
        domEl('div', {
          id: 'wiki-mega-panel',
          className: 'wiki-mega-panel',
          hidden: true,
          role: 'region',
          'aria-label': 'Menu điều hướng theo quyền của bạn'
        }, [
          domEl('div', { className: 'wiki-mega-head' }, [
            domEl('div', { className: 'wiki-mega-head-copy' }, [
              domEl('strong', { style: { fontSize: '16px' } }, 'Danh mục'),
              domEl('div', { style: { fontSize: '12px', opacity: '.78' } },
                'Sử dụng để tra cứu và đóng góp · Vận hành để kiểm duyệt, quản trị và giám sát. Đang xem với vai trò ' + cleanDisplayText(manifest.role.name) + '.')
            ]),
            spaceTabsNode,
            domEl('div', { className: 'wiki-mega-tools' }, [
              domEl('input', {
                type: 'search',
                id: 'wiki-mega-filter',
                className: 'wiki-mega-filter',
                placeholder: 'Tìm trang, loài, bản đồ hoặc công việc…',
                'aria-label': 'Tìm trong danh mục'
              }),
              domEl('a', { href: href('pages/discover.html'), className: 'wiki-role-btn' }, 'Khám phá'),
              domEl('a', { href: href('pages/atlas.html'), className: 'wiki-role-btn' }, 'Tất cả trang'),
              window.WIKI_MANIFEST.isPageAllowed(role, 'P36')
                ? domEl('a', { href: href('pages/rbac-matrix.html'), className: 'wiki-role-btn is-primary' }, 'Phân quyền')
                : null,
              createArchitectureToggle('wiki-role-btn wiki-architecture-toggle')
            ])
          ]),
          domEl('div', { id: 'wiki-mega-empty', role: 'status', hidden: true }, 'Không tìm thấy trang phù hợp.'),
          domEl('div', { id: 'wiki-mega-grid', className: 'wiki-mega-domains-body' }, spaceSectionNodes)
        ])
      ]);

      nav.replaceChildren.apply(nav, navLinkNodes.concat([megaWrapNode]));

      var trigger = document.getElementById('wiki-mega-trigger');
      var panel = document.getElementById('wiki-mega-panel');
      var megaFilter = document.getElementById('wiki-mega-filter');
      var activeMegaSpace = initialMegaSpace;

      function applyMegaFilter() {
        if (!panel) return;
        var needle = foldText(megaFilter ? megaFilter.value : '');
        panel.querySelectorAll('[data-mega-space-btn]').forEach(function (btn) {
          var on = btn.getAttribute('data-mega-space-btn') === activeMegaSpace;
          btn.setAttribute('aria-pressed', String(on));
          btn.classList.toggle('is-primary', on);
        });

        panel.querySelectorAll('.wiki-mega-space-section').forEach(function (sec) {
          var secSpace = sec.getAttribute('data-mega-space-section') || '';
          var spaceMatch = activeMegaSpace === 'all' || secSpace === activeMegaSpace;
          var visibleInSpace = 0;

          sec.querySelectorAll('.wiki-mega-group').forEach(function (grp) {
            var visibleInGroup = 0;
            grp.querySelectorAll('.wiki-mega-item').forEach(function (item) {
              var isExtra = item.getAttribute('data-extra') === '1';
              var ok = false;
              if (spaceMatch) {
                if (needle) {
                  var hay = foldText(item.textContent + ' ' + (item.getAttribute('data-search-meta') || ''));
                  ok = hay.indexOf(needle) !== -1;
                } else {
                  ok = !isExtra;
                }
              }
              item.hidden = !ok;
              if (ok) visibleInGroup++;
            });
            grp.hidden = !spaceMatch || visibleInGroup === 0;
            var countEl = grp.querySelector('.wiki-mega-grp-count');
            if (countEl) countEl.textContent = String(visibleInGroup);
            visibleInSpace += visibleInGroup;
          });

          sec.hidden = !spaceMatch || visibleInSpace === 0;
          var countEl = sec.querySelector('.wiki-mega-domain-count');
          if (countEl) countEl.textContent = String(visibleInSpace);
        });

        var emptyEl = document.getElementById('wiki-mega-empty');
        if (emptyEl) emptyEl.hidden = !!panel.querySelector('.wiki-mega-space-section:not([hidden])');
        if (megaOpen) positionMegaPanel();
      }

      if (trigger && panel) {
        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          megaOpen = !megaOpen;
          if (megaOpen) {
            // Đóng Role Dock nếu đang mở để tránh đè lớp trên màn nhỏ
            var openDock = document.querySelector('#wiki-role-dock details[open]');
            if (openDock) openDock.open = false;
          }
          panel.hidden = !megaOpen;
          trigger.setAttribute('aria-expanded', String(megaOpen));
          if (megaOpen) {
            positionMegaPanel();
            if (megaFilter) {
              setTimeout(function () { megaFilter.focus(); }, 20);
            }
          } else {
            panel.style.top = '';
            panel.style.maxHeight = '';
          }
        });
      }
      if (panel) {
        panel.querySelectorAll('[data-mega-space-btn]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeMegaSpace = btn.getAttribute('data-mega-space-btn') || 'all';
            applyMegaFilter();
          });
        });
      }
      if (megaFilter && panel) {
        megaFilter.addEventListener('input', applyMegaFilter);
      }
    }

    // 5c. Kích hoạt nút Tìm kiếm Ctrl+K & gắn nút Sáng/Tối lên Header
    enhanceHeaderActions(header, role, manifest);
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

    // Tìm cụm action bên phải của header để gắn nút Dark Mode & nút đổi 6 Template
    var containerEl = header.firstElementChild || header;
    var rightWrap = containerEl.lastElementChild;
    if (rightWrap && rightWrap.tagName !== 'NAV') {
      rightWrap.classList.add('shrink-0');
      if (!header.querySelector('#wiki-theme-btn, .theme-toggle, [data-theme-toggle]')) {
        var themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.id = 'wiki-theme-btn';
        themeBtn.className = 'wiki-theme-btn';
        themeBtn.replaceChildren(
          domEl('span', { className: 'material-symbols-outlined', style: { fontSize: '18px' }, 'aria-hidden': 'true' }, 'dark_mode'),
          domEl('span', { className: 'wiki-theme-label hidden xl:inline' }, 'Tối')
        );
        themeBtn.addEventListener('click', toggleTheme);
        rightWrap.insertBefore(themeBtn, rightWrap.firstChild);
        syncThemeButtons(document.documentElement.classList.contains('dark'));
      }
      if (!isTplPreviewMode() && !header.querySelector('#wiki-tpl-btn')) {
        var tplBtn = document.createElement('button');
        tplBtn.type = 'button';
        tplBtn.id = 'wiki-tpl-btn';
        tplBtn.className = 'wiki-tpl-btn';
        tplBtn.setAttribute('aria-label', 'Đổi nhanh 6 giao diện UI-UX');
        tplBtn.setAttribute('aria-expanded', 'false');
        tplBtn.setAttribute('aria-controls', 'wiki-tpl-popover');
        tplBtn.title = 'Đổi nhanh 6 giao diện UI-UX';
        var tplIco = document.createElement('span');
        tplIco.className = 'material-symbols-outlined';
        tplIco.style.fontSize = '18px';
        tplIco.setAttribute('aria-hidden', 'true');
        tplIco.textContent = 'palette';
        tplBtn.appendChild(tplIco);
        tplBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          toggleTemplatePopover(tplBtn);
        });
        var refTheme = rightWrap.querySelector('#wiki-theme-btn, .theme-toggle, [data-theme-toggle]');
        rightWrap.insertBefore(tplBtn, refTheme || rightWrap.firstChild);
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
        loginLink.onclick = role === 'guest' ? null : function (event) {
          event.preventDefault();
          var details = document.querySelector('#wiki-role-dock details');
          if (details) { details.open = true; details.querySelector('select').focus(); }
        };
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
        el.setAttribute('title', 'Việc này cần quyền cao hơn vai trò hiện tại');
        if (!tag) {
          tag = document.createElement('span');
          tag.className = 'wiki-rbac-lock-tag';
          var lockIco = document.createElement('span');
          lockIco.className = 'material-symbols-outlined';
          lockIco.style.fontSize = '13px';
          lockIco.setAttribute('aria-hidden', 'true');
          lockIco.textContent = 'lock';
          tag.appendChild(lockIco);
          tag.appendChild(document.createTextNode(' Cần quyền cao hơn'));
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
      if (key === 'region') el.textContent = cleanDisplayText(profile.regionScope);
      else if (key === 'taxon') el.textContent = cleanDisplayText(profile.taxonScope);
      else if (key === 'coord') el.textContent = cleanDisplayText(profile.coordPolicy);
      else if (key === 'user') el.textContent = cleanDisplayText(profile.fullName);
      else if (key === 'station') el.textContent = cleanDisplayText(profile.station);
      else if (key === 'expiry') el.textContent = cleanDisplayText(profile.delegationExpiry);
    });
  }

  // Chặn click trên bất kỳ phần tử đang bị khóa RBAC
  document.addEventListener('click', function (e) {
    var locked = e.target.closest('.wiki-rbac-locked,[aria-disabled="true"][data-rbac-func]');
    if (locked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var code = locked.dataset.rbacFunc || 'RBAC';
      showToast('Bạn chưa có quyền thực hiện việc này', 'Hãy chuyển sang vai trò phù hợp hoặc nhờ quản trị viên cấp quyền.', true);
      return;
    }

    var dock = document.querySelector('#wiki-role-dock details[open]');
    if (dock && !e.target.closest('#wiki-role-dock')) dock.open = false;

    // Đóng Mega Menu nếu bấm ra ngoài
    if (megaOpen && !e.target.closest('.wiki-mega-wrap')) {
      closeMegaMenu();
    }
  }, true);

  // 7. Tìm kiếm nhanh — lọc theo hai không gian Sử dụng và Vận hành
  var cmdState = { open: false, activeIndex: 0, items: [], space: 'all', speciesIndex: null };

  function getSpeciesSearchIndex() {
    if (!cmdState.speciesIndex && window.WIKI_SCALE && window.WIKI_SCALE.SearchIndex && Array.isArray(window.WIKI_SPECIES)) {
      cmdState.speciesIndex = window.WIKI_SCALE.SearchIndex.createIndex(window.WIKI_SPECIES);
    }
    return cmdState.speciesIndex;
  }

  function ensureCommandPalette() {
    var existing = document.getElementById('wiki-cmd-backdrop');
    if (existing) return existing;

    var el = document.createElement('div');
    el.id = 'wiki-cmd-backdrop';
    el.className = 'wiki-cmd-backdrop no-print';
    el.hidden = true;
    var spaceChips = [
      ['all', 'Tất cả'],
      ['use', 'Sử dụng'],
      ['operations', 'Vận hành']
    ].map(function (c) {
      return domEl('button', {
        type: 'button',
        className: 'omni-chip-btn' + (c[0] === 'all' ? ' is-active' : ''),
        'data-cmd-space': c[0],
        'aria-pressed': String(c[0] === 'all')
      }, c[1]);
    });
    el.appendChild(
      domEl('div', { className: 'wiki-cmd-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tìm kiếm nhanh trang và loài' }, [
        domEl('div', { className: 'wiki-cmd-head' }, [
          domEl('span', { className: 'material-symbols-outlined', style: { fontSize: '20px', color: 'var(--primary-strong)' }, 'aria-hidden': 'true' }, 'search'),
          domEl('input', {
            id: 'wiki-cmd-input',
            'aria-label': 'Tìm nhanh trang và loài',
            className: 'wiki-cmd-input',
            type: 'search',
            placeholder: 'Tìm trang hoặc tên loài (tiếng Việt / Latin)...',
            autocomplete: 'off'
          }),
          domEl('kbd', {
            style: { fontFamily: 'JetBrains Mono,monospace', fontSize: '11px', padding: '2px 6px', border: '1px solid var(--border)', borderRadius: '6px' }
          }, 'ESC')
        ]),
        domEl('div', { className: 'omni-cmd-planes wiki-cmd-spaces', role: 'group', 'aria-label': 'Lọc kết quả theo không gian' }, spaceChips),
        domEl('div', { id: 'wiki-cmd-list', className: 'wiki-cmd-list' }),
        domEl('div', { className: 'wiki-cmd-foot' }, [
          domEl('span', { id: 'wiki-cmd-role-hint' }, 'Chỉ hiển thị trang hợp lệ theo vai trò hiện tại'),
          domEl('span', null, '↑↓ Chọn · Enter Mở · Ctrl+K Đóng/Mở')
        ])
      ])
    );

    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      if (e.target === el) closeCommandPalette();
    });

    el.querySelectorAll('[data-cmd-space]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cmdState.space = btn.getAttribute('data-cmd-space') || 'all';
        cmdState.activeIndex = 0;
        el.querySelectorAll('[data-cmd-space]').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        var inp = document.getElementById('wiki-cmd-input');
        renderCommandResults(inp ? inp.value : '');
      });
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

  function renderCommandResults(rawQuery) {
    var listEl = document.getElementById('wiki-cmd-list');
    var hintEl = document.getElementById('wiki-cmd-role-hint');
    if (!listEl || !window.WIKI_MANIFEST) return;

    var role = getCurrentRole();
    var manifest = window.WIKI_MANIFEST.getManifestForRole(role);
    var q = foldText(rawQuery);

    if (hintEl) {
      hintEl.textContent = 'Đang xem với vai trò ' + cleanDisplayText(manifest.role.name) + ' · Chỉ hiện trang bạn được phép xem';
    }

    var operationsSpace = (manifest.spaceNav || []).filter(function (space) { return space.id === 'operations'; })[0];
    var hasOperations = !!(operationsSpace && operationsSpace.total > 0);
    document.querySelectorAll('[data-cmd-space="operations"]').forEach(function (btn) {
      btn.hidden = !hasOperations;
    });
    if (!hasOperations && cmdState.space === 'operations') cmdState.space = 'all';
    document.querySelectorAll('[data-cmd-space]').forEach(function (btn) {
      var on = btn.getAttribute('data-cmd-space') === cmdState.space;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    var matchedPages;
    var pagePool = cmdState.space && cmdState.space !== 'all'
      ? manifest.allowedPages.filter(function (p) { return p.presentationSpace === cmdState.space; })
      : manifest.allowedPages;
    if (!q) {
      var seenSection = {};
      matchedPages = [];
      pagePool.forEach(function (p) {
        if ((!p.showInNav && cmdState.space === 'all') || matchedPages.length >= 14) return;
        var section = p.presentationSection || 'lookup';
        seenSection[section] = seenSection[section] || 0;
        var cap = cmdState.space === 'all' ? 2 : 14;
        if (seenSection[section] < cap) {
          seenSection[section]++;
          matchedPages.push(p);
        }
      });
    } else {
      var cmdAliasMap = {};
      var cmdRedirects = Array.isArray(window.WIKI_MANIFEST.Redirects) ? window.WIKI_MANIFEST.Redirects : [];
      cmdRedirects.forEach(function (rd) {
        if (!rd || !rd.targetCode) return;
        if (!cmdAliasMap[rd.targetCode]) cmdAliasMap[rd.targetCode] = { codes: [], tokens: [] };
        if (rd.code) {
          cmdAliasMap[rd.targetCode].codes.push(rd.code);
          cmdAliasMap[rd.targetCode].tokens.push(rd.code);
        }
        if (rd.route) {
          cmdAliasMap[rd.targetCode].tokens.push(rd.route);
          var bn = String(rd.route).split('/').pop();
          if (bn && bn !== rd.route) cmdAliasMap[rd.targetCode].tokens.push(bn);
        }
      });
      matchedPages = pagePool.filter(function (p) {
        var domObj = typeof window.WIKI_MANIFEST.getDomainForGroup === 'function'
          ? window.WIKI_MANIFEST.getDomainForGroup(p.menuGroup)
          : null;
        var domLabel = p.domainLabel || (domObj ? domObj.label : '');
        var aliasTokens = (cmdAliasMap[p.code] && cmdAliasMap[p.code].tokens.length)
          ? (' ' + cmdAliasMap[p.code].tokens.join(' '))
          : '';
        return foldText(p.title + ' ' + p.code + ' ' + domLabel + ' ' + p.menuGroup + ' ' + (p.presentationSpaceLabel || '') + ' ' + (p.presentationSectionLabel || '') + ' ' + p.description + aliasTokens).indexOf(q) !== -1;
      }).sort(function (a, b) {
        var aAliasExact = cmdAliasMap[a.code] && cmdAliasMap[a.code].codes.some(function (c) { return foldText(c) === q; });
        var bAliasExact = cmdAliasMap[b.code] && cmdAliasMap[b.code].codes.some(function (c) { return foldText(c) === q; });
        var ae = (foldText(a.code) === q || aAliasExact) ? 0 : 1;
        var be = (foldText(b.code) === q || bAliasExact) ? 0 : 1;
        return ae - be;
      }).slice(0, 14);
    }

    var provincesSource = Array.isArray(window.WIKI_PROVINCES) ? window.WIKI_PROVINCES : [];
    var matchedProvinces = q ? provincesSource.filter(function (pv) {
      return foldText(pv.name + ' ' + (pv.ecosystem || '') + ' ' + (pv.unit || '')).indexOf(q) !== -1;
    }).slice(0, 5) : [];

    var speciesSource = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    var matchedSpecies;
    if (!q) {
      matchedSpecies = speciesSource.filter(function (sp) { return sp.featured; }).slice(0, 6);
    } else if (window.WIKI_SCALE && window.WIKI_SCALE.SearchIndex && typeof window.WIKI_SCALE.SearchIndex.query === 'function') {
      var spIdx = getSpeciesSearchIndex();
      var qRes = window.WIKI_SCALE.SearchIndex.query(spIdx, { q: rawQuery, limit: 6 });
      matchedSpecies = Array.isArray(qRes && qRes.items) ? qRes.items : [];
    } else {
      matchedSpecies = speciesSource.filter(function (sp) {
        return foldText(sp.name + ' ' + sp.latin + ' ' + sp.tag + ' ' + sp.habitat).indexOf(q) !== -1;
      }).slice(0, 6);
    }

    var editorialSource = Array.isArray(window.WIKI_EDITORIAL) ? window.WIKI_EDITORIAL : [];
    var matchedEditorial = q ? editorialSource.filter(function (ed) {
      return foldText(ed.title + ' ' + ed.authors + ' ' + (ed.doi || '')).indexOf(q) !== -1;
    }).slice(0, 4) : [];

    var tablesSource = Array.isArray(window.WIKI_SCHEMA_TABLES) ? window.WIKI_SCHEMA_TABLES : [];
    var matchedTables = q ? tablesSource.filter(function (tb) {
      return foldText(tb.name + ' ' + tb.group + ' ' + tb.desc + ' ' + tb.dwc).indexOf(q) !== -1;
    }).slice(0, 4) : [];

    var brSource = Array.isArray(window.WIKI_BR_RULES) ? window.WIKI_BR_RULES : [];
    var matchedBr = q ? brSource.filter(function (br) {
      return foldText(br.code + ' ' + br.title + ' ' + br.cat + ' ' + br.summary).indexOf(q) !== -1;
    }).slice(0, 4) : [];

    cmdState.items = [];
    var cmdNodes = [];

    function pushCmdItem(url, titleChildren, subText, badgeText) {
      var idx = cmdState.items.length;
      cmdState.items.push({ url: url });
      cmdNodes.push(
        domEl('a', {
          href: url,
          className: 'wiki-cmd-item' + (idx === cmdState.activeIndex ? ' is-active' : ''),
          'data-cmd-idx': String(idx)
        }, [
          domEl('div', null, [
            domEl('div', { className: 'wiki-cmd-item-title' }, typeof titleChildren === 'string' ? cleanDisplayText(titleChildren) : titleChildren),
            domEl('div', { className: 'wiki-cmd-item-sub' }, cleanDisplayText(subText))
          ]),
          domEl('span', { className: 'wiki-mega-code wiki-cmd-badge' }, cleanDisplayText(badgeText))
        ])
      );
    }

    if (matchedPages.length) {
      var pageBuckets = [];
      var pageBucketMap = {};
      var sectionOrder = [];
      (window.WIKI_MANIFEST.NAV_SPACES || []).forEach(function (space) {
        (space.sections || []).forEach(function (section) {
          sectionOrder.push(space.id + ':' + section.id);
        });
      });
      matchedPages.forEach(function (page) {
        var sectionKey = (page.presentationSpace || 'use') + ':' + (page.presentationSection || 'lookup');
        var sectionTitle = (page.presentationSpaceLabel || 'Sử dụng') + ' · ' + (page.presentationSectionLabel || 'Tra cứu loài & tri thức');
        if (!pageBucketMap[sectionKey]) {
          pageBucketMap[sectionKey] = {
            title: sectionTitle,
            order: sectionOrder.indexOf(sectionKey),
            items: []
          };
          pageBuckets.push(pageBucketMap[sectionKey]);
        }
        pageBucketMap[sectionKey].items.push(page);
      });
      pageBuckets.sort(function (a, b) {
        var oa = a.order === -1 ? 999 : a.order;
        var ob = b.order === -1 ? 999 : b.order;
        return oa - ob;
      });
      pageBuckets.forEach(function (bucket) {
        cmdNodes.push(domEl('div', { className: 'wiki-cmd-section' }, bucket.title));
        bucket.items.forEach(function (page) {
          pushCmdItem(
            sanitizeHref(href(page.route)),
            page.title,
            page.description,
            page.presentationSectionLabel || page.presentationSpaceLabel || 'Trang'
          );
        });
      });
    }

    if (matchedSpecies.length) {
      cmdNodes.push(domEl('div', { className: 'wiki-cmd-section' }, 'Hồ sơ loài ĐBSCL'));
      matchedSpecies.forEach(function (sp) {
        pushCmdItem(
          sanitizeHref(href('pages/species.html') + '?id=' + encodeURIComponent(sp.id)),
          [sp.name + ' ', domEl('em', { style: { fontWeight: '400', opacity: '.75' } }, '(' + sp.latin + ')')],
          sp.tag + ' · ' + sp.habitat,
          'IUCN ' + sp.iucn
        );
      });
    }

    if (matchedProvinces.length) {
      cmdNodes.push(domEl('div', { className: 'wiki-cmd-section' }, 'Địa phương ĐBSCL (Bản đồ phân bố)'));
      matchedProvinces.forEach(function (pv) {
        pushCmdItem(
          sanitizeHref(href('pages/map.html') + '?province=' + encodeURIComponent(pv.name)),
          pv.name,
          pv.ecosystem || 'Sinh thái ĐBSCL',
          String(pv.stations || 0) + ' trạm'
        );
      });
    }

    if (matchedEditorial.length) {
      cmdNodes.push(domEl('div', { className: 'wiki-cmd-section' }, 'Tạp chí Mekong & Tài liệu DOI'));
      matchedEditorial.forEach(function (ed) {
        pushCmdItem(
          sanitizeHref(href('pages/article-detail.html') + '?id=' + encodeURIComponent(ed.id)),
          ed.title,
          ed.authors + (ed.doi ? ' · DOI ' + ed.doi : ''),
          ed.language
        );
      });
    }

    if (matchedTables.length) {
      cmdNodes.push(domEl('div', { className: 'wiki-cmd-section' }, 'Bảng dữ liệu'));
      matchedTables.forEach(function (tb) {
        pushCmdItem(
          sanitizeHref(href('pages/schema-explorer.html') + '?table=' + encodeURIComponent(tb.name)),
          tb.desc || 'Bảng dữ liệu',
          tb.group,
          tb.cols + ' cột'
        );
      });
    }

    if (matchedBr.length) {
      cmdNodes.push(domEl('div', { className: 'wiki-cmd-section' }, 'Quy tắc nghiệp vụ'));
      matchedBr.forEach(function (br) {
        pushCmdItem(
          sanitizeHref(href('pages/br-compliance-lab.html') + '?br=' + encodeURIComponent(br.code)),
          br.title,
          br.cat + ' · ' + br.summary,
          'Quy tắc'
        );
      });
    }

    if (!cmdNodes.length) {
      cmdNodes.push(
        domEl('div', { style: { padding: '24px', textAlign: 'center', color: 'var(--muted)' } },
          'Không tìm thấy trang được phép hoặc loài khớp với “' + rawQuery + '”.')
      );
    }

    listEl.replaceChildren.apply(listEl, cmdNodes);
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

  // Định vị thông minh Command Palette trên màn cực nhỏ hoặc chiều cao thấp
  function positionCommandPalette() {
    var backdrop = document.getElementById('wiki-cmd-backdrop');
    if (!backdrop || backdrop.hidden) return;
    var dialog = backdrop.querySelector('.wiki-cmd-dialog');
    var w = window.innerWidth || document.documentElement.clientWidth || 1024;
    var h = window.innerHeight || document.documentElement.clientHeight || 768;

    if (w <= 360 || h <= 500) {
      var padY = h <= 500 ? 8 : 14;
      var padX = w <= 360 ? 6 : 12;
      backdrop.style.padding = padY + 'px ' + padX + 'px';
      if (dialog) {
        dialog.style.maxHeight = Math.max(140, h - padY * 2) + 'px';
      }
    } else {
      backdrop.style.padding = '';
      if (dialog) {
        dialog.style.maxHeight = '';
      }
    }
  }

  function openCommandPalette() {
    var backdrop = ensureCommandPalette();
    if (!cmdState.open) cmdState.previous = document.activeElement;
    if (megaOpen) closeMegaMenu();
    var openDock = document.querySelector('#wiki-role-dock details[open]');
    if (openDock) openDock.open = false;
    cmdState.open = true;
    cmdState.activeIndex = 0;
    backdrop.hidden = false;
    positionCommandPalette();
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
    if (backdrop) {
      backdrop.hidden = true;
      backdrop.style.padding = '';
      var dialog = backdrop.querySelector('.wiki-cmd-dialog');
      if (dialog) dialog.style.maxHeight = '';
    }
    cmdState.previous?.focus();
  }

  function getFocusableIn(container) {
    if (!container) return [];
    var raw = container.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [data-cmd-space], [tabindex]:not([tabindex="-1"])');
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var node = raw[i];
      if (!node.hidden && (!node.closest || !node.closest('[hidden]'))) {
        var cs = window.getComputedStyle ? window.getComputedStyle(node) : null;
        if ((!cs || (cs.display !== 'none' && cs.visibility !== 'hidden')) && (node.offsetParent !== null || (cs && cs.position === 'fixed') || node === document.activeElement)) {
          out.push(node);
        }
      }
    }
    return out;
  }

  function trapFocusKeydown(e, container) {
    var stops = getFocusableIn(container);
    if (!stops.length) return;
    var first = stops[0];
    var last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }

  // Phím tắt toàn cục Ctrl+K / Cmd+K và Escape
  document.addEventListener('keydown', function (e) {
    if (cmdState.open && e.key === 'Tab') {
      trapFocusKeydown(e, document.getElementById('wiki-cmd-backdrop'));
      return;
    }
    var spDrawer = document.getElementById('wiki-species-drawer');
    if (spDrawer && !spDrawer.hidden && e.key === 'Tab') {
      trapFocusKeydown(e, spDrawer);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdState.open) closeCommandPalette();
      else openCommandPalette();
    } else if (e.key === 'Escape') {
      if (cmdState.open) closeCommandPalette();
      if (megaOpen) {
        closeMegaMenu();
        document.getElementById('wiki-mega-trigger')?.focus();
      }
      var details = document.querySelector('#wiki-role-dock details[open]');
      if (details) {
        details.open = false;
        details.querySelector('summary').focus();
      }
    }
  });

  // Định vị thông minh Role Dock trên màn nhỏ/ngắn và khi gắn vào thanh header
  var roleDockOpen = false;

  function positionRoleDockBody() {
    var dock = document.getElementById('wiki-role-dock');
    if (!dock) return;
    var details = dock.querySelector('details');
    var body = dock.querySelector('.wiki-role-dock-body');
    if (!details || !body) return;
    if (!details.open) {
      body.style.top = '';
      body.style.maxHeight = '';
      body.style.overflowY = '';
      return;
    }

    var w = window.innerWidth || document.documentElement.clientWidth || 1024;
    var h = window.innerHeight || document.documentElement.clientHeight || 768;
    var header = dock.closest('header');

    if (header) {
      var headerBottom = Math.round(header.getBoundingClientRect().bottom);
      if (headerBottom < 0) headerBottom = 0;
      if (w <= 360 || h <= 500 || headerBottom > 68) {
        var topPx = Math.max(4, Math.min(headerBottom + 4, Math.max(4, h - 108)));
        body.style.top = topPx + 'px';
        body.style.maxHeight = Math.max(100, h - topPx - 8) + 'px';
        body.style.overflowY = 'auto';
      } else {
        body.style.top = '';
        body.style.maxHeight = '';
        body.style.overflowY = '';
      }
    } else if (h <= 500 || w <= 360) {
      body.style.top = '';
      body.style.maxHeight = Math.max(120, h - 72) + 'px';
      body.style.overflowY = 'auto';
    } else {
      body.style.top = '';
      body.style.maxHeight = '';
      body.style.overflowY = '';
    }
  }

  // Phân loại nội bộ con người và hệ thống tự động cho danh mục vai trò
  function resolveRoleActorType(item) {
    if (!item) return 'USER';
    var raw = String(item.actorType || item.actor || item.branch || item.type || '').toUpperCase();
    if (raw === 'SYSTEM' || raw === 'SYS' || raw === 'MACHINE') return 'SYSTEM';
    if (raw === 'USER' || raw === 'HUMAN') return 'USER';
    if (item.serviceScope || String(item.id || '').indexOf('sys_') === 0) return 'SYSTEM';
    return 'USER';
  }

  // 8. Nút chọn vai trò thu gọn; chi tiết chỉ mở khi cần
  var dockMedia = window.matchMedia('(max-width:920px)');
  dockMedia.addEventListener('change', renderRoleDock);
  function renderRoleDock() {
    if (!window.WIKI_MANIFEST || !window.WIKI_ROLES) return;
    var role = getCurrentRole();
    var manifest = window.WIKI_MANIFEST.getManifestForRole(role);
    var isDark = document.documentElement.classList.contains('dark');
    var hasCatalog = Array.isArray(window.WIKI_ROLES.ROLE_CATALOG) && window.WIKI_ROLES.ROLE_CATALOG.length > 0;
    var activePersona = (hasCatalog && typeof window.WIKI_ROLES.getPersona === 'function')
      ? window.WIKI_ROLES.getPersona()
      : null;
    var actorTag = activePersona ? resolveRoleActorType(activePersona) : 'USER';
    var actorLabel = actorTag === 'SYSTEM' ? 'Hệ thống tự động' : 'Con người';
    var summaryName = (activePersona && (activePersona.shortLabel || activePersona.name || activePersona.label))
      ? (activePersona.shortLabel || activePersona.name || activePersona.label)
      : manifest.role.shortName;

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

    if (dockMedia.matches) {
      var actions = document.querySelector('body > header #wiki-theme-btn');
      if (actions) actions.parentElement.appendChild(dock);
    } else if (dock.parentNode !== document.body) {
      document.body.appendChild(dock);
    }
    var canOpenRbac = window.WIKI_MANIFEST.isPageAllowed(role, 'P36');

    var storeSummaryNode = null;
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
      var st = window.WIKI_STORE.getState();
      var pendingCount = (st.observations || []).filter(function (o) { return o.status === 'ChoDuyet1' || o.status === 'ChoDuyet2'; }).length;
      storeSummaryNode = domEl('div', null, [
        domEl('strong', null, 'Kho dữ liệu:'),
        ' ' + (st.watchlist ? st.watchlist.length : 0) + ' theo dõi · ' + pendingCount + ' chờ duyệt bốn mắt · ' + (st.achievements ? st.achievements.points : 0) + ' điểm'
      ]);
    }

    // Dựng dropdown vai trò: ưu tiên gom <optgroup> USER / SYSTEM từ ROLE_CATALOG, fallback mượt về 5 bậc chuẩn
    var selectChildren = [];
    var quickTiersNode = null;
    if (hasCatalog) {
      var userRolesList = [];
      var systemRolesList = [];
      var selectedPersonaId = activePersona ? activePersona.id : role;
      window.WIKI_ROLES.ROLE_CATALOG.forEach(function (item) {
        if (resolveRoleActorType(item) === 'SYSTEM') systemRolesList.push(item);
        else userRolesList.push(item);
      });
      var renderCatalogOptNode = function (item) {
        var labelText = cleanDisplayText(item.name || item.label || 'Vai trò') + (item.group ? ' · ' + cleanDisplayText(item.group) : '');
        return domEl('option', {
          value: item.id,
          selected: item.id === selectedPersonaId
        }, labelText);
      };
      selectChildren = [
        domEl('optgroup', { label: 'Con người' }, userRolesList.map(renderCatalogOptNode)),
        domEl('optgroup', { label: 'Hệ thống tự động · Không đăng nhập trang web' }, systemRolesList.map(renderCatalogOptNode))
      ];

      quickTiersNode = domEl('div', {
        className: 'wiki-role-actions',
        role: 'group',
        'aria-label': 'Chọn nhanh mức quyền'
      }, window.WIKI_ROLES.ROLES.map(function (r) {
        var isCurTier = r.id === role;
        return domEl('button', {
          type: 'button',
          'data-quick-tier': r.id,
          className: 'wiki-role-btn' + (isCurTier ? ' is-primary' : ''),
          'aria-pressed': String(isCurTier)
        }, cleanDisplayText(r.shortLabel || r.label));
      }));
    } else {
      selectChildren = window.WIKI_ROLES.ROLES.map(function (r) {
        return domEl('option', { value: r.id, selected: r.id === role }, cleanDisplayText(r.label));
      });
    }

    var summaryLabelChildren = [
      domEl('span', {
        className: 'material-symbols-outlined wiki-role-dock-icon',
        style: { fontSize: '18px' },
        'aria-hidden': 'true'
      }, actorTag === 'SYSTEM' ? 'smart_toy' : 'person'),
      domEl('strong', { className: 'wiki-role-dock-name' }, cleanDisplayText(summaryName))
    ];

    var roleNoteText = 'Đang xem với vai trò ' + cleanDisplayText(summaryName) + ' · ' + actorLabel +
      ' · Quyền ' + cleanDisplayText(manifest.role.name) +
      (actorTag === 'SYSTEM' ? ' · Không đăng nhập trang web' : '');

    var dockDetailsEl = domEl('details', { open: wasOpen }, [
      domEl('summary', { 'aria-label': 'Đang xem với vai trò ' + cleanDisplayText(summaryName) + '. Mở để đổi vai trò hoặc tùy chỉnh hiển thị' }, [
        domEl('span', { className: 'wiki-role-dock-summary-copy' }, summaryLabelChildren),
        domEl('span', { className: 'material-symbols-outlined wiki-role-dock-chevron', style: { fontSize: '17px' }, 'aria-hidden': 'true' }, 'expand_less')
      ]),
      domEl('div', { className: 'wiki-role-dock-body' }, [
        quickTiersNode,
        domEl('label', { for: 'role-switcher', style: { fontSize: '12px', color: 'var(--muted)' } },
          'Chọn vai trò để xem thử'),
        domEl('select', { id: 'role-switcher', className: 'wiki-role-select' }, selectChildren),
        domEl('div', { className: 'wiki-role-meta' }, [
          domEl('div', null, [domEl('strong', null, 'Hồ sơ:'), ' ' + cleanDisplayText(manifest.userProfile.fullName)]),
          domEl('div', null, [domEl('strong', null, 'Phạm vi vùng:'), ' ' + cleanDisplayText(manifest.userProfile.regionScope)]),
          domEl('div', null, [domEl('strong', null, 'Tọa độ:'), ' ' + cleanDisplayText(manifest.userProfile.coordPolicy)]),
          storeSummaryNode
        ]),
        domEl('p', { id: 'role-note', style: { margin: '0', fontSize: '11.5px', color: 'var(--muted)' } }, roleNoteText),
        domEl('div', { className: 'wiki-role-actions wiki-role-primary-actions' }, [
          domEl('button', { type: 'button', id: 'wiki-dock-theme-btn', className: 'wiki-role-btn' }, isDark ? 'Giao diện sáng' : 'Giao diện tối'),
          domEl('button', { type: 'button', id: 'wiki-dock-cmd-btn', className: 'wiki-role-btn' }, 'Tìm kiếm nhanh'),
          createArchitectureToggle('wiki-role-btn wiki-architecture-toggle'),
          canOpenRbac ? domEl('a', { href: href('pages/rbac-matrix.html'), className: 'wiki-role-btn is-primary' }, 'Phân quyền') : null
        ]),
        domEl('details', { className: 'wiki-dock-more' }, [
          domEl('summary', null, 'Tùy chọn hiển thị khác'),
          domEl('div', { className: 'wiki-dock-more-body' }, [
            domEl('label', { for: 'wiki-dock-tpl-select', style: { fontSize: '12px', color: 'var(--muted)' } }, 'Mẫu giao diện'),
            domEl('select', {
              id: 'wiki-dock-tpl-select',
              className: 'wiki-role-select',
              'aria-label': 'Chọn mẫu giao diện'
            }, buildTemplateOptionNodes()),
            domEl('div', { className: 'wiki-role-actions' }, [
              domEl('button', { type: 'button', id: 'wiki-dock-density-btn', className: 'wiki-role-btn' },
                document.documentElement.dataset.uiDensity === 'compact' ? 'Mật độ: Gọn' : 'Mật độ: Thoáng'),
              domEl('a', { href: href('template-gallery.html'), className: 'wiki-role-btn' }, 'So sánh mẫu giao diện'),
              domEl('a', { href: href('pages/atlas.html'), className: 'wiki-role-btn' }, 'Tất cả trang'),
              domEl('button', {
                type: 'button',
                id: 'wiki-dock-reset-btn',
                className: 'wiki-role-btn',
                title: 'Khôi phục phân quyền và dữ liệu mẫu'
              }, 'Đặt lại dữ liệu mẫu')
            ])
          ])
        ])
      ])
    ]);

    dock.replaceChildren(dockDetailsEl);

    var sel = document.getElementById('role-switcher');
    if (sel) {
      sel.addEventListener('change', function (e) {
        if (hasCatalog && typeof window.WIKI_ROLES.setPersona === 'function') {
          window.WIKI_ROLES.setPersona(e.target.value);
        } else {
          window.WIKI_ROLES.setRole(e.target.value);
        }
      });
    }

    dock.querySelectorAll('[data-quick-tier]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.WIKI_ROLES.setRole(btn.getAttribute('data-quick-tier'));
      });
    });

    var tBtn = document.getElementById('wiki-dock-theme-btn');
    if (tBtn) tBtn.addEventListener('click', function () {
      toggleTheme();
      renderRoleDock();
    });

    var dSel = document.getElementById('wiki-dock-tpl-select');
    if (dSel) {
      dSel.addEventListener('change', function (e) {
        applyTemplate(e.target.value, { persist: true, toast: true });
      });
    }

    var dBtn = document.getElementById('wiki-dock-density-btn');
    if (dBtn) dBtn.addEventListener('click', function () {
      var cur = document.documentElement.dataset.uiDensity === 'compact' ? 'compact' : 'comfortable';
      applyDensity(cur === 'compact' ? 'comfortable' : 'compact');
      renderRoleDock();
    });

    var cBtn = document.getElementById('wiki-dock-cmd-btn');
    if (cBtn) cBtn.addEventListener('click', openCommandPalette);

    var rBtn = document.getElementById('wiki-dock-reset-btn');
    if (rBtn) rBtn.addEventListener('click', function () {
      window.WIKI_MANIFEST.resetOverrides();
      if (window.WIKI_STORE && typeof window.WIKI_STORE.resetDemoData === 'function') {
        window.WIKI_STORE.resetDemoData();
      }
      showToast('Đã đặt lại dữ liệu mẫu', 'Phân quyền, quan sát chờ duyệt, danh sách theo dõi và điểm đã trở về mặc định.');
    });

    var dockDetails = dock.querySelector('details');
    roleDockOpen = !!(dockDetails && dockDetails.open);
    if (dockDetails) {
      dockDetails.addEventListener('toggle', function () {
        roleDockOpen = !!dockDetails.open;
        if (dockDetails.open && megaOpen) closeMegaMenu();
        positionRoleDockBody();
      });
      if (dockDetails.open) positionRoleDockBody();
    }
  }

  // Đặt một số gợi ý bước tiếp theo hợp lệ (luôn trỏ tới Siêu Trang thực tế khác trang hiện tại)
  var nextSteps = {
    P02: ['P97', 'P06', 'P07'], P12: ['P103', 'P68'], P13: ['P96', 'P41'], P16: ['P114', 'P17', 'P159'],
    P17: ['P85', 'P16'], P18: ['P117', 'P72'], P28: ['P104', 'P29'], P29: ['P104', 'P112'],
    P30: ['P06', 'P144', 'P150'], P39: ['P132', 'P40', 'P43'], P41: ['P114', 'P117', 'P118'], P43: ['P117', 'P36'],
    P54: ['P104', 'P65'], P63: ['P02', 'P65', 'P59'], P65: ['P104', 'P54', 'P63'],
    P85: ['P17', 'P144']
  };
  function renderNextSteps() {
    var current = window.WIKI_MANIFEST.getPage(CTX.route);
    var codes = current && nextSteps[current.code];
    if (!codes) return;
    var footer = document.querySelector('body > footer');
    if (!footer) return;
    var links = document.getElementById('related-tools') || document.createElement('nav');
    links.id = 'related-tools';
    links.setAttribute('aria-label','Công cụ liên quan');
    links.replaceChildren();
    codes.forEach(function (code) {
      var page = window.WIKI_MANIFEST.getPage(code);
      if (!page || !window.WIKI_MANIFEST.isPageAllowed(getCurrentRole(),code)) return;
      var anchor = document.createElement('a');
      anchor.href = href(page.route);
      anchor.className = 'ds-btn ds-btn-secondary';
      anchor.textContent = cleanDisplayText(page.title) + ' →';
      links.appendChild(anchor);
    });
    if (links.children.length) footer.before(links);
    else links.remove();
  }

  function runResponsiveSync() {
    syncResponsiveViewport();
    positionMegaPanel();
    positionRoleDockBody();
    positionCommandPalette();
  }

  function scheduleViewportSync() {
    // Cập nhật data-vp-* ngay ở rìa đầu nếu kích thước đổi và gom đo đạc vị trí vào 1 requestAnimationFrame
    syncResponsiveViewport();
    if (vpSyncRaf) return;
    vpSyncRaf = window.requestAnimationFrame(function () {
      vpSyncRaf = 0;
      runResponsiveSync();
    });
  }

  window.addEventListener('resize', scheduleViewportSync, { passive: true });
  window.addEventListener('orientationchange', function () {
    syncResponsiveViewport();
    scheduleViewportSync();
  }, { passive: true });
  // ===== BIOSPHERE UX 2.0: Tiến trình đọc, Mobile Tabbar, Back-to-Top, Density & Quick-Preview Drawer =====
  var DENSITY_KEY = 'wiki_density_v1';
  var drawerLastFocus = null;
  var readProgressRaf = 0;

  function applyDensity(mode) {
    var next = mode === 'compact' ? 'compact' : 'comfortable';
    document.documentElement.dataset.uiDensity = next;
    try { localStorage.setItem(DENSITY_KEY, next); } catch (_) {}
    return next;
  }

  function initDensity() {
    var saved = 'comfortable';
    try { saved = localStorage.getItem(DENSITY_KEY) || 'comfortable'; } catch (_) {}
    applyDensity(saved);
  }

  function ensureReadProgress() {
    var bar = document.getElementById('wiki-read-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'wiki-read-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }
    return bar;
  }

  function updateScrollExtras() {
    var bar = document.getElementById('wiki-read-progress');
    var topBtn = document.getElementById('wiki-back-top');
    var scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    if (bar) bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    if (topBtn) topBtn.classList.toggle('is-visible', scrollY > 420);
  }

  function scheduleScrollExtras() {
    if (readProgressRaf) return;
    readProgressRaf = window.requestAnimationFrame(function () {
      readProgressRaf = 0;
      updateScrollExtras();
    });
  }

  function ensureBackTop() {
    var btn = document.getElementById('wiki-back-top');
    if (btn) return btn;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wiki-back-top';
    btn.className = 'wiki-back-top';
    btn.setAttribute('aria-label', 'Lên đầu trang');
    btn.title = 'Lên đầu trang';
    var ico = document.createElement('span');
    ico.className = 'material-symbols-outlined';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = 'arrow_upward';
    btn.appendChild(ico);
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    document.body.appendChild(btn);
    return btn;
  }

  function ensureMobileTabbar() {
    if (document.getElementById('wiki-mobile-tabbar')) return;
    var nav = document.createElement('nav');
    nav.id = 'wiki-mobile-tabbar';
    nav.className = 'wiki-mobile-tabbar';
    nav.setAttribute('aria-label', 'Điều hướng nhanh di động');

    var curRoute = (CTX.route || '').replace(/^\//, '');
    var items = [
      { label: 'Trang chủ', icon: 'home', route: 'index.html' },
      { label: 'Khám phá', icon: 'travel_explore', route: 'pages/explore.html' },
      { label: 'Bản đồ', icon: 'map', route: 'pages/map.html' },
      { label: 'Hỏi đáp', icon: 'forum', route: 'pages/ask.html' },
      { label: 'Danh mục', icon: 'apps', action: 'mega' }
    ];

    items.forEach(function (it) {
      var el;
      if (it.action === 'mega') {
        el = document.createElement('button');
        el.type = 'button';
        el.addEventListener('click', function () {
          var trig = document.getElementById('wiki-mega-trigger');
          if (trig) trig.click();
          else openCommandPalette();
        });
      } else {
        el = document.createElement('a');
        el.href = href(it.route);
        if (curRoute === it.route || (curRoute === '' && it.route === 'index.html')) {
          el.setAttribute('aria-current', 'page');
          el.classList.add('is-active');
        }
      }
      el.classList.add('wiki-mtab-item');
      var ic = document.createElement('span');
      ic.className = 'material-symbols-outlined';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = it.icon;
      var lb = document.createElement('span');
      lb.className = 'wiki-mtab-label';
      lb.textContent = it.label;
      el.appendChild(ic);
      el.appendChild(lb);
      nav.appendChild(el);
    });
    document.body.appendChild(nav);
  }

  function closeSpeciesDrawer() {
    var backdrop = document.getElementById('wiki-species-drawer-backdrop');
    var drawer = document.getElementById('wiki-species-drawer');
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('wiki-drawer-open');
    if (drawerLastFocus && typeof drawerLastFocus.focus === 'function') {
      try { drawerLastFocus.focus(); } catch (_) {}
      drawerLastFocus = null;
    }
  }

  function ensureSpeciesDrawer() {
    var drawer = document.getElementById('wiki-species-drawer');
    if (drawer) return drawer;
    var backdrop = document.createElement('div');
    backdrop.id = 'wiki-species-drawer-backdrop';
    backdrop.className = 'wiki-drawer-backdrop';
    backdrop.hidden = true;
    backdrop.addEventListener('click', closeSpeciesDrawer);

    drawer = document.createElement('aside');
    drawer.id = 'wiki-species-drawer';
    drawer.className = 'wiki-species-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-labelledby', 'wiki-drawer-title');
    drawer.hidden = true;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer && !drawer.hidden) {
        closeSpeciesDrawer();
      }
    });
    return drawer;
  }

  function openSpeciesDrawer(speciesId) {
    var list = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    var sp = list.find(function (x) { return x.id === speciesId; });
    if (!sp) {
      location.href = href('pages/species.html') + '?id=' + encodeURIComponent(speciesId || '');
      return;
    }
    drawerLastFocus = document.activeElement;
    var drawer = ensureSpeciesDrawer();
    var backdrop = document.getElementById('wiki-species-drawer-backdrop');
    drawer.textContent = '';

    var role = getCurrentRole();
    var isSensitive = /^(VU|EN|CR)$/i.test(String(sp.iucn || ''));
    var needMask = isSensitive && (role === 'guest' || role === 'member');
    var inWatchlist = false;
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
      var st = window.WIKI_STORE.getState();
      inWatchlist = Array.isArray(st.watchlist) && st.watchlist.indexOf(sp.id) !== -1;
    }

    var head = document.createElement('div');
    head.className = 'wiki-drawer-head';
    var hWrap = document.createElement('div');
    var kicker = document.createElement('span');
    kicker.className = 'ds-badge ds-badge--mono';
    kicker.textContent = (sp.groupLabel || sp.tag || 'Loài ĐBSCL') + ' · IUCN ' + (sp.iucn || 'NE');
    var title = document.createElement('h2');
    title.id = 'wiki-drawer-title';
    title.textContent = sp.name;
    var latin = document.createElement('p');
    latin.className = 'wiki-drawer-latin';
    latin.textContent = sp.latin || '';
    hWrap.appendChild(kicker);
    hWrap.appendChild(title);
    hWrap.appendChild(latin);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wiki-drawer-close';
    closeBtn.setAttribute('aria-label', 'Đóng ngăn xem nhanh');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeSpeciesDrawer);
    head.appendChild(hWrap);
    head.appendChild(closeBtn);
    drawer.appendChild(head);

    var body = document.createElement('div');
    body.className = 'wiki-drawer-body';

    var media = document.createElement('div');
    media.className = 'wiki-drawer-media';
    if (sp.image) {
      var img = document.createElement('img');
      img.src = href(String(sp.image).replace(/^(\.\.\/)+/, ''));
      img.alt = sp.name;
      img.loading = 'eager';
      media.appendChild(img);
    } else if (window.WIKI_ART && typeof window.WIKI_ART.speciesSVGNode === 'function') {
      media.replaceChildren(window.WIKI_ART.speciesSVGNode(sp));
    } else {
      media.textContent = sp.name;
    }
    body.appendChild(media);

    if (needMask) {
      var warn = document.createElement('div');
      warn.className = 'wiki-drawer-alert';
      warn.textContent = 'Loài thuộc nhóm nguy cấp IUCN (' + sp.iucn + '): tọa độ công khai đã được làm mờ theo lưới 5×5 km để bảo vệ sinh cảnh.';
      body.appendChild(warn);
    }

    var metaGrid = document.createElement('dl');
    metaGrid.className = 'wiki-drawer-meta';
    var pairs = [
      ['Sinh cảnh', sp.habitat || 'Đồng bằng sông Cửu Long'],
      ['Mùa vụ', Array.isArray(sp.seasons) ? sp.seasons.join(', ') : (sp.season || 'Quanh năm')],
      ['Phân bố', Array.isArray(sp.provinces) ? sp.provinces.join(', ') : (sp.province || 'ĐBSCL')],
      ['Vai trò sinh thái', sp.tag || 'Đa dạng sinh học']
    ];
    pairs.forEach(function (pair) {
      var dt = document.createElement('dt');
      dt.textContent = pair[0];
      var dd = document.createElement('dd');
      dd.textContent = pair[1];
      metaGrid.appendChild(dt);
      metaGrid.appendChild(dd);
    });
    body.appendChild(metaGrid);

    var desc = document.createElement('p');
    desc.className = 'wiki-drawer-desc';
    desc.textContent = sp.summary || sp.desc || 'Hồ sơ loài đã được đối chiếu nguồn khoa học và kiểm duyệt bốn mắt trên hệ thống Biosphere Wiki ĐBSCL.';
    body.appendChild(desc);

    var actions = document.createElement('div');
    actions.className = 'wiki-drawer-actions';

    var fullLink = document.createElement('a');
    fullLink.className = 'ds-btn';
    fullLink.href = href('pages/species.html') + '?id=' + encodeURIComponent(sp.id);
    fullLink.textContent = 'Mở hồ sơ đầy đủ';
    actions.appendChild(fullLink);

    var watchBtn = document.createElement('button');
    watchBtn.type = 'button';
    watchBtn.className = 'ds-btn ds-btn-secondary';
    watchBtn.textContent = inWatchlist ? 'Đã lưu theo dõi' : 'Lưu để theo dõi';
    watchBtn.addEventListener('click', function () {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleWatchlist === 'function') {
        var res = window.WIKI_STORE.toggleWatchlist(sp.id);
        if (res && res.ok === false) {
          showToast('Danh sách theo dõi đã đầy', res.error || 'Đã đạt giới hạn tối đa 50 loài trên thiết bị.', true);
          return;
        }
        var added = !!(res && res.added);
        watchBtn.textContent = added ? 'Đã lưu theo dõi' : 'Lưu để theo dõi';
        showToast(added ? 'Đã thêm vào danh sách theo dõi' : 'Đã bỏ khỏi danh sách theo dõi', sp.name);
      }
    });
    actions.appendChild(watchBtn);

    var askLink = document.createElement('a');
    askLink.className = 'ds-btn ds-btn-ghost';
    askLink.href = href('pages/ask.html') + '?q=' + encodeURIComponent('Giới thiệu đặc điểm và phân bố của ' + sp.name);
    askLink.textContent = 'Hỏi trợ lý';
    actions.appendChild(askLink);

    body.appendChild(actions);
    drawer.appendChild(body);

    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.classList.add('wiki-drawer-open');
    closeBtn.focus();
  }

  window.addEventListener('scroll', function () {
    if (megaOpen) positionMegaPanel();
    if (roleDockOpen) positionRoleDockBody();
    scheduleScrollExtras();
  }, { passive: true });

  // ===== BỘ CHUYỂN TRỰC TIẾP 6 GIAO DIỆN UI-UX (?tpl=<slug>&preview=1 + Popover + Dock) =====
  var DEFAULT_TEMPLATE_SLUG = 'biosphere-default';
  var TPL_STORAGE_KEY = 'wiki_template_v1';
  var WIKI_TEMPLATES = [
    { slug: 'biosphere-default', name: 'Mặc định sinh học', short: 'Mặc định', branch: 'template/06-split-discovery-hybrid', darkFirst: false, desc: 'Mặt tiền khám phá loài, bản đồ và đóng góp rõ ràng' },
    { slug: 'botanical-editorial', name: 'Bảo tàng thực vật', short: 'Bảo tàng', branch: 'template/01-botanical-editorial', darkFirst: false, desc: 'Chữ serif, đường kẻ biên tập và điểm nhấn vàng đồng' },
    { slug: 'swiss-precision-atlas', name: 'Atlas dữ liệu', short: 'Atlas', branch: 'template/02-swiss-precision-atlas', darkFirst: false, desc: 'Bố cục chặt, xanh khoa học và số liệu dễ đọc' },
    { slug: 'nocturne-field-observatory', name: 'Đài quan sát đêm', short: 'Đêm', branch: 'template/03-nocturne-field-observatory', darkFirst: true, desc: 'Giao diện tối cho thực địa ban đêm' },
    { slug: 'mekong-neo-brutalist', name: 'Sổ tay thực địa', short: 'Thực địa', branch: 'template/04-mekong-neo-brutalist', darkFirst: false, desc: 'Viền mực rõ và vàng phù sa' },
    { slug: 'soft-organic-glass', name: 'Kính mờ hữu cơ', short: 'Kính mờ', branch: 'template/05-soft-organic-glass', darkFirst: false, desc: 'Bo tròn mềm và lớp kính mờ xanh lục' }
  ];
  window.WIKI_TEMPLATES = WIKI_TEMPLATES;

  function findTemplate(slug) {
    for (var i = 0; i < WIKI_TEMPLATES.length; i++) {
      if (WIKI_TEMPLATES[i].slug === slug) return WIKI_TEMPLATES[i];
    }
    return WIKI_TEMPLATES[0];
  }

  function getUrlParam(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (_) { return null; }
  }

  function isTplPreviewMode() {
    return getUrlParam('preview') === '1';
  }

  function ensureTemplatesPackCss() {
    if (document.getElementById('wiki-templates-pack-css')) return;
    var link = document.createElement('link');
    link.id = 'wiki-templates-pack-css';
    link.rel = 'stylesheet';
    link.href = href('assets/styles/templates-pack.css');
    document.head.appendChild(link);
  }

  function getCurrentTemplate() {
    var fromUrl = getUrlParam('tpl');
    if (fromUrl && findTemplate(fromUrl).slug === fromUrl) return fromUrl;
    try {
      var saved = localStorage.getItem(TPL_STORAGE_KEY);
      if (saved && findTemplate(saved).slug === saved) return saved;
    } catch (_) {}
    return DEFAULT_TEMPLATE_SLUG;
  }

  function buildTemplateOptionNodes() {
    var cur = getCurrentTemplate();
    return WIKI_TEMPLATES.map(function (t) {
      return domEl('option', { value: t.slug, selected: t.slug === cur }, t.name);
    });
  }

  // Dựng cấu trúc Shell & điều hướng khác biệt hoàn toàn cho từng Template (DOM API an toàn XSS, idempotent)
  function syncTemplateChrome(slug) {
    if (!document.body) return;
    var header = document.querySelector('body > header');

    // Gỡ bỏ các thành phần layout cũ trước khi dựng cấu trúc mới
    ['wiki-swiss-rail', 'wiki-hud-strip', 'wiki-zine-ticker', 'wiki-organic-cats'].forEach(function (id) {
      var old = document.getElementById(id);
      if (old) old.remove();
    });
    if (header) header.removeAttribute('data-masthead-issue');

    // 01. Botanical Editorial: gắn nhãn ấn bản Masthead trên header
    if (slug === 'botanical-editorial' && header) {
      header.setAttribute('data-masthead-issue', 'SỐ ĐẶC BIỆT · ĐBSCL 2026');
    }

    // 02. Swiss Precision Atlas: dựng Sidebar trái 244px cố định trên desktop (>= 1024px)
    if (slug === 'swiss-precision-atlas') {
      var rail = document.createElement('aside');
      rail.id = 'wiki-swiss-rail';
      rail.className = 'wiki-swiss-rail';
      rail.setAttribute('aria-label', 'Điều hướng trạm dữ liệu');

      var brand = document.createElement('a');
      brand.className = 'wiki-sr-brand';
      brand.href = href('index.html');
      var bTop = document.createElement('span');
      bTop.className = 'wiki-sr-kicker';
      bTop.textContent = 'ATLAS DỮ LIỆU';
      var bName = document.createElement('strong');
      bName.textContent = 'Biosphere ĐBSCL';
      brand.appendChild(bTop);
      brand.appendChild(bName);
      rail.appendChild(brand);

      var cmdBtn = document.createElement('button');
      cmdBtn.type = 'button';
      cmdBtn.className = 'wiki-sr-search';
      cmdBtn.textContent = 'Tìm nhanh (Ctrl+K)';
      cmdBtn.addEventListener('click', openCommandPalette);
      rail.appendChild(cmdBtn);

      var sections = [
        {
          title: 'Sử dụng',
          links: [
            ['Tổng quan dữ liệu', 'index.html', 'P01'],
            ['Danh mục loài', 'pages/explore.html', 'P02'],
            ['Bản đồ phân bố', 'pages/map.html', 'P07'],
            ['Cây phân loại', 'pages/taxonomy.html', 'P06'],
            ['Hỏi đáp', 'pages/ask.html', 'P14'],
            ['Dữ liệu mở', 'pages/data.html#tab-download', 'P16']
          ]
        },
        {
          title: 'Vận hành',
          links: [
            ['Phân quyền', 'pages/rbac-matrix.html', 'P36'],
            ['Bảng dữ liệu', 'pages/schema-explorer.html', 'P155'],
            ['Quy tắc nghiệp vụ', 'pages/br-compliance-lab.html', 'P156'],
            ['Đánh giá nhận diện ảnh', 'pages/ai-benchmark.html', 'P157'],
            ['Mẫu giao diện', 'template-gallery.html', '']
          ]
        }
      ];

      sections.forEach(function (sec) {
        var grp = document.createElement('div');
        grp.className = 'wiki-sr-group';
        var h = document.createElement('div');
        h.className = 'wiki-sr-head';
        h.textContent = sec.title;
        grp.appendChild(h);
        var curRoute = (CTX.route || '').replace(/^\//, '');
        sec.links.forEach(function (it) {
          if (it[2] && window.WIKI_MANIFEST && !window.WIKI_MANIFEST.isPageAllowed(getCurrentRole(), it[2])) return;
          var a = document.createElement('a');
          a.href = href(it[1]);
          a.className = 'wiki-sr-link' + (curRoute === it[1] ? ' is-active' : '');
          var lb = document.createElement('span');
          lb.textContent = it[0];
          a.appendChild(lb);
          grp.appendChild(a);
        });
        rail.appendChild(grp);
      });

      var foot = document.createElement('div');
      foot.className = 'wiki-sr-foot';
      var rName = (window.WIKI_ROLES && window.WIKI_ROLES.getLabel) ? window.WIKI_ROLES.getLabel(getCurrentRole()) : getCurrentRole();
      foot.textContent = 'Đang xem với vai trò ' + cleanDisplayText(rName);
      rail.appendChild(foot);

      document.body.insertBefore(rail, document.body.firstChild);
    }

    // 03. Nocturne Field Observatory: thanh trạng thái HUD Telemetry dưới header
    if (slug === 'nocturne-field-observatory' && header) {
      var hud = document.createElement('div');
      hud.id = 'wiki-hud-strip';
      hud.className = 'wiki-hud-strip';
      hud.setAttribute('aria-label', 'Trạng thái đài quan sát');
      var hudItems = [
        'ĐÀI QUAN SÁT · ĐANG HOẠT ĐỘNG',
        'THIẾT BỊ THỰC ĐỊA · ĐANG KẾT NỐI',
        'TỌA ĐỘ · LƯỚI 5×5 KM',
        'CHẾ ĐỘ ĐÊM THỰC ĐỊA'
      ];
      hudItems.forEach(function (txt) {
        var sp = document.createElement('span');
        sp.textContent = txt;
        hud.appendChild(sp);
      });
      header.insertAdjacentElement('afterend', hud);
    }

    // 04. Mekong Neo-Brutalist: dải Zine Ticker vàng phù sa dưới header
    if (slug === 'mekong-neo-brutalist' && header) {
      var tick = document.createElement('div');
      tick.id = 'wiki-zine-ticker';
      tick.className = 'wiki-zine-ticker';
      tick.setAttribute('aria-label', 'Thông tin nhanh thực địa');
      var items = [
        '◆ SỔ TAY THỰC ĐỊA ĐBSCL 2026',
        '● 115 TRANG ĐANG HOẠT ĐỘNG',
        '▲ 41 VAI TRÒ ĐƯỢC PHÂN QUYỀN',
        '◆ KIỂM DUYỆT BỐN MẮT ĐỘC LẬP',
        '■ TỌA ĐỘ SÁCH ĐỎ LÀM MỜ 5×5 KM'
      ];
      items.forEach(function (txt) {
        var sp = document.createElement('span');
        sp.textContent = txt;
        tick.appendChild(sp);
      });
      header.insertAdjacentElement('afterend', tick);
    }

    // 05. Soft Organic Glass: dải 8 nút danh mục icon pill trên Hero trang chủ
    if (slug === 'soft-organic-glass') {
      var heroCopy = document.querySelector('.delta-copy');
      if (heroCopy) {
        var cats = document.createElement('nav');
        cats.id = 'wiki-organic-cats';
        cats.className = 'wiki-organic-cats';
        cats.setAttribute('aria-label', 'Danh mục nhanh');
        var catItems = [
          ['travel_explore', 'Loài', 'pages/explore.html'],
          ['map', 'Bản đồ', 'pages/map.html'],
          ['forum', 'Hỏi đáp', 'pages/ask.html'],
          ['photo_camera', 'Nhận diện ảnh', 'pages/ask.html#vision'],
          ['shield', 'Sách Đỏ', 'pages/redlist.html'],
          ['eco', 'Bảo vệ cây trồng', 'pages/ipm-advisor.html'],
          ['dataset', 'Dữ liệu mở', 'pages/data.html#tab-download'],
          ['school', 'Học tập', 'pages/learn.html#tab-paths']
        ];
        catItems.forEach(function (it) {
          var targetPage = window.WIKI_MANIFEST ? window.WIKI_MANIFEST.getPage(it[2]) : null;
          if (targetPage && !window.WIKI_MANIFEST.isPageAllowed(getCurrentRole(), targetPage.code)) return;
          var a = document.createElement('a');
          a.href = href(it[2]);
          a.className = 'wiki-ocat-pill';
          var ic = document.createElement('span');
          ic.className = 'material-symbols-outlined';
          ic.setAttribute('aria-hidden', 'true');
          ic.textContent = it[0];
          var lb = document.createElement('span');
          lb.textContent = it[1];
          a.appendChild(ic);
          a.appendChild(lb);
          cats.appendChild(a);
        });
        heroCopy.appendChild(cats);
      }
    }
  }

  function applyTemplate(slug, opts) {
    opts = opts || {};
    var tpl = findTemplate(slug);
    var root = document.documentElement;
    if (tpl.slug === 'biosphere-default') {
      root.removeAttribute('data-template');
    } else {
      root.setAttribute('data-template', tpl.slug);
    }
    window.WIKI_ACTIVE_TEMPLATE = tpl;
    if (opts.persist) {
      try { localStorage.setItem(TPL_STORAGE_KEY, tpl.slug); } catch (_) {}
    }
    if (opts.autoDark !== false) {
      if (tpl.darkFirst) {
        if (isTplPreviewMode()) {
          root.classList.add('dark');
          root.dataset.theme = 'dark';
        } else {
          applyTheme('dark');
        }
      } else if (isTplPreviewMode()) {
        root.classList.remove('dark');
        root.dataset.theme = 'light';
      }
    }
    syncTemplateChrome(tpl.slug);
    if (window.WIKI_TEMPLATE_ENGINES && typeof window.WIKI_TEMPLATE_ENGINES.mount === 'function') {
      window.WIKI_TEMPLATE_ENGINES.mount(tpl.slug);
    }
    var dockSel = document.getElementById('wiki-dock-tpl-select');
    if (dockSel && dockSel.value !== tpl.slug) dockSel.value = tpl.slug;
    document.querySelectorAll('.wiki-tpl-opt[data-tpl-slug]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-tpl-slug') === tpl.slug));
    });
    try {
      window.dispatchEvent(new CustomEvent('wiki:templatechange', { detail: tpl }));
    } catch (_) {}
    if (opts.toast) {
      showToast('Đã đổi giao diện', tpl.name);
    }
    return tpl;
  }

  function closeTemplatePopover() {
    var pop = document.getElementById('wiki-tpl-popover');
    var btn = document.getElementById('wiki-tpl-btn');
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function toggleTemplatePopover(anchorBtn) {
    var pop = document.getElementById('wiki-tpl-popover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'wiki-tpl-popover';
      pop.className = 'wiki-tpl-popover';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Chọn mẫu giao diện');
      pop.hidden = true;

      var head = document.createElement('div');
      head.className = 'wiki-tpl-pop-head';
      var title = document.createElement('strong');
      title.textContent = 'Mẫu giao diện';
      var closeX = document.createElement('button');
      closeX.type = 'button';
      closeX.className = 'wiki-tpl-pop-close';
      closeX.setAttribute('aria-label', 'Đóng');
      closeX.textContent = '×';
      closeX.addEventListener('click', closeTemplatePopover);
      head.appendChild(title);
      head.appendChild(closeX);
      pop.appendChild(head);

      var list = document.createElement('div');
      list.className = 'wiki-tpl-pop-list';
      var cur = getCurrentTemplate();
      WIKI_TEMPLATES.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'wiki-tpl-opt';
        b.setAttribute('data-tpl-slug', t.slug);
        b.setAttribute('aria-pressed', String(t.slug === cur));
        var n = document.createElement('span');
        n.className = 'wiki-tpl-opt-name';
        n.textContent = t.name;
        var d = document.createElement('span');
        d.className = 'wiki-tpl-opt-desc';
        d.textContent = t.desc;
        b.appendChild(n);
        b.appendChild(d);
        b.addEventListener('click', function () {
          applyTemplate(t.slug, { persist: true, toast: true });
          closeTemplatePopover();
        });
        list.appendChild(b);
      });
      pop.appendChild(list);

      var gal = document.createElement('a');
      gal.className = 'ds-btn ds-btn-secondary ds-btn-sm wiki-tpl-gal-link';
      gal.href = href('template-gallery.html');
      gal.textContent = 'So sánh các mẫu giao diện →';
      pop.appendChild(gal);

      document.body.appendChild(pop);
      document.addEventListener('click', function (ev) {
        if (!pop.hidden && !pop.contains(ev.target) && ev.target !== anchorBtn && !anchorBtn.contains(ev.target)) {
          closeTemplatePopover();
        }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !pop.hidden) closeTemplatePopover();
      });
    }
    var willOpen = pop.hidden;
    pop.hidden = !willOpen;
    anchorBtn.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) {
      var rect = anchorBtn.getBoundingClientRect();
      var headerBottom = Math.max(52, rect.bottom + 8);
      pop.style.top = headerBottom + 'px';
      pop.style.right = Math.max(8, window.innerWidth - rect.right) + 'px';
    }
  }

  // Nạp pack CSS & áp dụng template ngay khi script chạy để chống chớp màu
  ensureTemplatesPackCss();
  applyTemplate(getCurrentTemplate(), { persist: false, toast: false, autoDark: true });

  function ensureOmniStudioAssets() {
    if (isTplPreviewMode()) return;
    if (!document.getElementById('wiki-omni-studio-css')) {
      var l = document.createElement('link');
      l.id = 'wiki-omni-studio-css';
      l.rel = 'stylesheet';
      l.href = href('css/omni-studio.css');
      document.head.appendChild(l);
    }
    if (!document.getElementById('wiki-omni-studio-js')) {
      var s = document.createElement('script');
      s.id = 'wiki-omni-studio-js';
      s.src = href('js/omni-studio.js');
      document.body && document.body.appendChild(s);
    }
  }

  function refreshAll() {
    initDensity();
    ensureTemplatesPackCss();
    ensureOmniStudioAssets();
    applyTemplate(getCurrentTemplate(), { persist: false, toast: false, autoDark: isTplPreviewMode() });
    syncResponsiveViewport();
    if (enforceAccess()) return;
    ensureSkipLinkAndMainLandmark();
    renderHeaderNav();
    renderNextSteps();
    applyElementPermissions();
    renderRoleDock();
    observeMainTables();
    ensureReadProgress();
    ensureBackTop();
    ensureMobileTabbar();
    updateScrollExtras();
    syncArchitectureToggles();
    observeDisplayText();
    scheduleDisplayClean(document.body);
    if (cmdState.open) {
      var input = document.getElementById('wiki-cmd-input');
      renderCommandResults(input ? input.value : '');
      positionCommandPalette();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    refreshAll();
    // Quét bổ sung sau 200ms để bọc các bảng sinh động sau khi script trang con khởi chạy
    setTimeout(function () { wrapLooseTables(); scheduleDisplayClean(document.body); }, 200);
  });

  window.addEventListener('load', function () {
    syncResponsiveViewport();
    wrapLooseTables();
    updateScrollExtras();
    scheduleDisplayClean(document.body);
  });

  window.addEventListener('wiki:manifest-change', function () {
    refreshAll();
  });
  window.addEventListener('wiki:storechange', function () {
    renderRoleDock();
  });

  window.WIKI_SHELL = {
    route: CTX.route,
    prefix: CTX.prefix,
    href: href,
    getCurrentRole: getCurrentRole,
    toggleTheme: toggleTheme,
    setTheme: applyTheme,
    setDensity: applyDensity,
    getTemplate: getCurrentTemplate,
    setTemplate: function (slug) { return applyTemplate(slug, { persist: true, toast: true }); },
    templates: WIKI_TEMPLATES,
    getA11y: readA11yPrefs,
    setA11y: applyA11yPrefs,
    openCommandPalette: openCommandPalette,
    closeCommandPalette: closeCommandPalette,
    openSpeciesDrawer: openSpeciesDrawer,
    closeSpeciesDrawer: closeSpeciesDrawer,
    showToast: showToast,
    cleanDisplayText: cleanDisplayText,
    isArchitectureMode: function () { return architectureMode; },
    setArchitectureMode: setArchitectureMode,
    enforceAccess: enforceAccess,
    refresh: refreshAll,
    responsive: window.WIKI_RESPONSIVE,
    wrapTables: wrapLooseTables,
    onRoleChange: function () {
      refreshAll();
    }
  };
})();
