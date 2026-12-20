// Module tương tác cho cụm 12 trang AI, Dữ liệu mở, Đóng góp & Cộng đồng
// Phụ thuộc tùy chọn: window.WIKI_SPECIES (js/data.js), window.WIKI_ROLES (js/roles.js), window.WIKI_SHELL (js/rbac-shell.js)
(function () {
  'use strict';

  var STORAGE_CONTRIB_DRAFTS = 'wiki_contrib_drafts_v1';
  var STORAGE_EDIT_DRAFTS = 'wiki_species_edit_drafts_v1';
  var STORAGE_EVENT_REG = 'wiki_events_reg_v1';
  var STORAGE_QA_CUSTOM = 'wiki_qa_custom_v1';

  // Bảng tọa độ chuẩn 13 tỉnh/thành vùng ĐBSCL (WGS84 EPSG:4326)
  var DBSCL_PROVINCES = [
    { name: 'An Giang', label: 'An Giang (Tứ giác Long Xuyên)', lat: '10.4218', lng: '105.1245', ecosystem: 'Lúa – Núi – Vùng ngập lũ' },
    { name: 'Đồng Tháp', label: 'Đồng Tháp (VQG Tràm Chim)', lat: '10.7150', lng: '105.5630', ecosystem: 'Đất ngập nước Đồng Tháp Mười' },
    { name: 'Cần Thơ', label: 'Cần Thơ (Viện Lúa ĐBSCL)', lat: '10.0452', lng: '105.7469', ecosystem: 'Phù sa ngọt trung tâm' },
    { name: 'Kiên Giang', label: 'Kiên Giang (U Minh Thượng)', lat: '9.5890', lng: '105.0890', ecosystem: 'Rừng tràm đất phèn' },
    { name: 'Cà Mau', label: 'Cà Mau (VQG Mũi Cà Mau)', lat: '8.6130', lng: '104.7820', ecosystem: 'Rừng ngập mặn ven biển' },
    { name: 'Bạc Liêu', label: 'Bạc Liêu (Vườn chim Bạc Liêu)', lat: '9.2850', lng: '105.7240', ecosystem: 'Lúa – Tôm & Rừng ven biển' },
    { name: 'Sóc Trăng', label: 'Sóc Trăng (Cù Lao Dung)', lat: '9.5999', lng: '105.9739', ecosystem: 'Cửa sông nước lợ' },
    { name: 'Hậu Giang', label: 'Hậu Giang (KBT Lung Ngọc Hoàng)', lat: '9.7579', lng: '105.6413', ecosystem: 'Đất ngập nước nội đồng' },
    { name: 'Vĩnh Long', label: 'Vĩnh Long (Cù lao An Bình)', lat: '10.2537', lng: '105.9722', ecosystem: 'Vườn cây ăn trái phù sa' },
    { name: 'Trà Vinh', label: 'Trà Vinh (Cầu Ngang – Duyên Hải)', lat: '9.9347', lng: '106.3456', ecosystem: 'Giồng cát & Rừng ngập mặn' },
    { name: 'Bến Tre', label: 'Bến Tre (Thạnh Phú – Cồn Ốc)', lat: '10.2434', lng: '106.3756', ecosystem: 'Dừa nước – Ven biển nước lợ' },
    { name: 'Tiền Giang', label: 'Tiền Giang (Cái Bè – Gò Công)', lat: '10.3600', lng: '106.3600', ecosystem: 'Cù lao phù sa & Ven biển' },
    { name: 'Long An', label: 'Long An (KBT Láng Sen)', lat: '10.7790', lng: '105.7920', ecosystem: 'Đất phèn Đồng Tháp Mười' }
  ];

  // Hàm tiện ích chung: hiển thị thông báo toast, bỏ dấu tiếng Việt, thoát HTML, tải file JSON
  function notify(title, msg, isError) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isError);
      return;
    }
    // Dự phòng nếu shell chưa khởi tạo
    var box = document.getElementById('wiki-ai-fallback-toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'wiki-ai-fallback-toast';
      box.className = 'fixed left-4 bottom-4 z-50 max-w-sm p-md rounded-lg bg-surface-card border border-outline text-on-surface soft-card';
      document.body.appendChild(box);
    }
    box.textContent = title + (msg ? ': ' + msg : '');
    box.hidden = false;
    setTimeout(function () { box.hidden = true; }, 3500);
  }

  function domEl(tag, props, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.el === 'function') {
      return window.WIKI_DOM.el(tag, props, children);
    }
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        if (k.toLowerCase().indexOf('html') !== -1) return;
        var v = props[k];
        if (v === undefined || v === null) return;
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = String(v[dk]); });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'src') {
          node.setAttribute(k, sanitizeUrl(v));
        } else if (k in node) {
          node[k] = v;
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c === undefined || c === null || c === false) return;
        if (typeof c === 'string' || typeof c === 'number') {
          node.appendChild(document.createTextNode(String(c)));
        } else if (c.nodeType) {
          node.appendChild(c);
        }
      });
    }
    return node;
  }

  function domClear(node) {
    if (!node) return;
    if (window.WIKI_DOM && typeof window.WIKI_DOM.clear === 'function') {
      window.WIKI_DOM.clear(node);
      return;
    }
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function sanitizeUrl(url) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.safeUrl === 'function') {
      var tested = window.WIKI_DOM.safeUrl(url);
      if (tested && tested !== '#') return tested;
    }
    var s = String(url || '').trim();
    if (!s) return 'references.html';
    if (/^\/\//.test(s)) return 'references.html';
    if (/^(javascript|data|vbscript):/i.test(s.replace(/[\s\u0000-\u001f]+/g, ''))) return 'references.html';
    if (s.charAt(0) === '#') return /^#[a-zA-Z0-9_\-:.]+$/.test(s) ? s : 'references.html';
    if (/^https?:\/\//i.test(s) || /^(?:\/(?!\/)|(?:\.\.?\/)+)?[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)*(?:\.html)?(?:[?#][a-z0-9_.\-=&%/:+,~]*)?$/i.test(s)) {
      return s;
    }
    return 'references.html';
  }

  // Chuyển chuỗi có thẻ an toàn <strong>, <em>, <a href class> thành DOM nodes (không dùng DOM HTML string API)
  function appendRagNodes(parent, rawText) {
    var tokens = String(rawText || '').match(/<[^<>]*>|[^<]+|</g) || [];
    var stack = [parent];
    tokens.forEach(function (tok) {
      var top = stack[stack.length - 1];
      if (tok.charAt(0) !== '<' || tok.charAt(tok.length - 1) !== '>') {
        top.appendChild(document.createTextNode(tok));
        return;
      }
      if (/^<(strong|em)>$/i.test(tok)) {
        var elTag = tok.slice(1, -1).toLowerCase();
        var childEl = document.createElement(elTag);
        top.appendChild(childEl);
        stack.push(childEl);
        return;
      }
      if (/^<\/(strong|em|a)>$/i.test(tok)) {
        if (stack.length > 1) stack.pop();
        return;
      }
      var aMatch = tok.match(/^<a\b([^>]*)>$/i);
      if (aMatch) {
        var attrs = aMatch[1] || '';
        var hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        var clsMatch = attrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        var aEl = domEl('a', {
          href: sanitizeUrl(hrefMatch ? (hrefMatch[1] !== undefined ? hrefMatch[1] : hrefMatch[2]) : 'references.html'),
          className: clsMatch ? (clsMatch[1] !== undefined ? clsMatch[1] : clsMatch[2]) : 'underline text-primary-strong'
        });
        top.appendChild(aEl);
        stack.push(aEl);
        return;
      }
      var emClsMatch = tok.match(/^<em\b([^>]*)>$/i);
      if (emClsMatch) {
        var emEl = domEl('em', { className: 'font-headline' });
        top.appendChild(emEl);
        stack.push(emEl);
        return;
      }
      top.appendChild(document.createTextNode(tok));
    });
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function readJsonStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Bỏ qua nếu môi trường chặn lưu trữ cục bộ
    }
  }

  function downloadTextFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function getSpeciesList() {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleSpecies === 'function') {
      var role = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') ? window.WIKI_ROLES.getRole() : 'guest';
      var list = window.WIKI_STORE.getVisibleSpecies(role);
      if (Array.isArray(list) && list.length) return list;
    }
    return Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
  }

  function checkRbacFunc(funcCode) {
    if (window.WIKI_MANIFEST && window.WIKI_SHELL) {
      var role = window.WIKI_SHELL.getCurrentRole();
      return window.WIKI_MANIFEST.hasFunctionPermission(role, funcCode);
    }
    return true;
  }

  // Hỗ trợ đồng bộ kiểu tab đang chọn (active/inactive theo 9 màu)
  function updateTabStyles(buttons, activeBtn, activeClasses, inactiveClasses) {
    buttons.forEach(function (btn) {
      var isAct = btn === activeBtn;
      btn.setAttribute('aria-selected', String(isAct));
      inactiveClasses.forEach(function (c) { btn.classList.toggle(c, !isAct); });
      activeClasses.forEach(function (c) { btn.classList.toggle(c, isAct); });
    });
  }

  // =========================================================================
  // 1. NHẬN DIỆN ẢNH AI & HỎI ĐÁP RAG CÓ NGUỒN (identify.html & ask.html)
  // =========================================================================
  function initAiWorkbench() {
    var root = document.getElementById('ai-qa');
    if (!root) return;

    var imgDir = '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/';
    var SAMPLES = {
      bph: {
        img: imgDir + 'image_2.png',
        t1: 'Rầy nâu', s1: 'Nilaparvata lugens (Stål, 1854)', p1: '96,4%', w1: '96%',
        note: 'Đặc điểm nhận diện: Cánh trước màu nâu đồng nhất không có đốm đen ở đỉnh clavus; gai chày sau phát triển rõ, phân biệt với rầy lưng trắng (Sogatella furcifera).',
        id: 'TaxonID: DBSCL-TX-00142 · Hemiptera › Delphacidae',
        slug: 'ray-nau',
        t2: 'Rầy nâu nhỏ', s2: 'Nilaparvata bakeri', p2: '2,8%', w2: '8%',
        t3: 'Rầy lưng trắng', s3: 'Sogatella furcifera', p3: '0,8%', w3: '4%'
      },
      blast: {
        img: imgDir + 'image_3.png',
        t1: 'Đạo ôn hại lúa', s1: 'Pyricularia oryzae (Cavara, 1892)', p1: '94,8%', w1: '95%',
        note: 'Đặc điểm nhận diện: Vết bệnh trên lá hình thoi đặc trưng, hai đầu nhọn, tâm màu xám tro và viền nâu sẫm bao quanh bởi quầng vàng nhạt.',
        id: 'TaxonID: DBSCL-TX-00412 · Magnaporthales › Pyriculariaceae',
        slug: 'dao-on',
        t2: 'Bạc lá vi khuẩn', s2: 'Xanthomonas oryzae', p2: '3,9%', w2: '10%',
        t3: 'Khô vằn lúa', s3: 'Rhizoctonia solani', p3: '1,3%', w3: '5%'
      },
      spider: {
        img: imgDir + 'image_4.png',
        t1: 'Nhện sói', s1: 'Pardosa pseudoannulata (Bösenberg & Strand, 1906)', p1: '97,2%', w1: '97%',
        note: 'Đặc điểm nhận diện: Thân màu nâu xám có sọc sáng hình chữ Y trên mai đầu ngực, 8 mắt xếp thành 3 hàng rõ rệt; thiên địch chủ lực diệt rầy nâu.',
        id: 'TaxonID: DBSCL-TX-00195 · Araneae › Lycosidae',
        slug: 'nhen-soi',
        t2: 'Nhện lùn', s2: 'Atypena formosana', p2: '1,9%', w2: '6%',
        t3: 'Nhện linh miêu', s3: 'Oxyopes javanus', p3: '0,9%', w3: '4%'
      },
      leaffolder: {
        img: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_5.png',
        t1: 'Sâu cuốn lá nhỏ', s1: 'Cnaphalocrocis medinalis (Guenée, 1854)', p1: '95,1%', w1: '95%',
        note: 'Đặc điểm nhận diện: Ấu trùng xanh nhạt dài ~15 mm nhả tơ cuốn dọc lá thành ống, chừa lại biểu bì trắng; ngài cánh vàng nâu có 3 vằn đen.',
        id: 'TaxonID: DBSCL-TX-00211 · Lepidoptera › Crambidae',
        slug: 'sau-cuon-la',
        t2: 'Sâu đục thân hai chấm', s2: 'Scirpophaga incertulas', p2: '3,4%', w2: '9%',
        t3: 'Sâu năn hại lúa', s3: 'Orseolia oryzae', p3: '1,5%', w3: '5%'
      },
      ladybug: {
        img: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_3.png',
        t1: 'Bọ rùa đỏ', s1: 'Micraspis discolor (Fabricius, 1798)', p1: '96,8%', w1: '97%',
        note: 'Đặc điểm nhận diện: Thân bán cầu 4–5 mm, cánh cứng đỏ cam bóng có đường viền đen mảnh dọc sống lưng; thiên địch ăn rầy non và rệp.',
        id: 'TaxonID: DBSCL-TX-00238 · Coleoptera › Coccinellidae',
        slug: 'bo-rua',
        t2: 'Bọ rùa sáu đốm', s2: 'Cheilomenes sexmaculata', p2: '2,3%', w2: '7%',
        t3: 'Bọ cánh cứng chạy', s3: 'Ophionea nigrofasciata', p3: '0,9%', w3: '4%'
      },
      lotus: {
        img: '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png',
        t1: 'Sen hồng', s1: 'Nelumbo nucifera Gaertn.', p1: '98,6%', w1: '99%',
        note: 'Đặc điểm nhận diện: Lá tròn lớn phủ lớp sáp kỵ nước, cánh hoa hồng xếp lớp, gương sen chứa hạt đặc trưng đầm ngập nước Đồng Tháp Mười.',
        id: 'TaxonID: DBSCL-TX-00501 · Proteales › Nelumbonaceae',
        slug: 'sen-hong',
        t2: 'Súng trắng đồng lũ', s2: 'Nymphaea pubescens', p2: '1,0%', w2: '5%',
        t3: 'Lục bình', s3: 'Eichhornia crassipes', p3: '0,4%', w3: '3%'
      }
    };

    // Bổ sung thêm 3 nút mẫu đối chiếu AI thực địa mới (tổng 6 mẫu thử)
    var firstSampleBtn = root.querySelector('.sample-btn');
    if (firstSampleBtn && firstSampleBtn.parentNode && !root.querySelector('[data-sample="leaffolder"]')) {
      [
        { key: 'leaffolder', title: 'Sâu cuốn lá nhỏ', sub: 'C. medinalis' },
        { key: 'ladybug', title: 'Bọ rùa đỏ', sub: 'M. discolor' },
        { key: 'lotus', title: 'Sen hồng', sub: 'N. nucifera' }
      ].forEach(function (item) {
        var b = domEl('button', {
          type: 'button',
          className: 'sample-btn p-xs rounded border border-outline bg-surface hover:border-primary text-left transition-colors',
          dataset: { sample: item.key }
        }, [
          domEl('span', { className: 'block font-body text-label-sm font-medium text-on-surface', textContent: item.title }),
          domEl('span', { className: 'block font-headline italic text-mono-sm text-on-surface-muted', textContent: item.sub })
        ]);
        firstSampleBtn.parentNode.appendChild(b);
      });
    }

    // Chuyển đổi chế độ tab: hỗ trợ cả bản 2 nhánh hợp nhất (#panel-chatbot | #panel-ai-forum) trên ask.html
    // và bản 3 tab gốc trên identify.html ('identify' | 'ask' | 'both')
    var modeButtons = Array.prototype.slice.call(root.querySelectorAll('.ai-mode-tab'));
    var panelChatbot = document.getElementById('panel-chatbot');
    var panelIdentify = document.getElementById('panel-ai-identify');
    var panelAsk = document.getElementById('panel-ai-ask');
    var panelForum = document.getElementById('panel-ai-forum');

    function applyMode(mode) {
      if (panelChatbot && panelForum) {
        var isForum = mode === 'forum';
        panelChatbot.hidden = isForum;
        panelForum.hidden = !isForum;
        var activeHubMode = isForum ? 'forum' : 'chatbot';
        var hubBtn = modeButtons.find(function (b) { return b.dataset.mode === activeHubMode; });
        if (hubBtn) {
          modeButtons.forEach(function (b) {
            b.setAttribute('aria-selected', String(b === hubBtn));
          });
        }
        try {
          window.dispatchEvent(new CustomEvent('wiki:ai-mode-change', { detail: { mode: mode } }));
        } catch (_) {}
        return;
      }

      if (!panelIdentify || !panelAsk) return;
      if (mode === 'identify') {
        panelIdentify.hidden = false;
        panelAsk.hidden = true;
        if (panelForum) panelForum.hidden = true;
      } else if (mode === 'ask') {
        panelIdentify.hidden = true;
        panelAsk.hidden = false;
        if (panelForum) panelForum.hidden = true;
      } else if (mode === 'forum' && panelForum) {
        panelIdentify.hidden = true;
        panelAsk.hidden = true;
        panelForum.hidden = false;
      } else {
        panelIdentify.hidden = false;
        panelAsk.hidden = false;
        if (panelForum) panelForum.hidden = false;
      }
      var targetBtn = modeButtons.find(function (b) { return b.dataset.mode === mode; });
      if (targetBtn) {
        updateTabStyles(
          modeButtons,
          targetBtn,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
      }
      try {
        window.dispatchEvent(new CustomEvent('wiki:ai-mode-change', { detail: { mode: mode } }));
      } catch (_) {}
    }

    window.WIKI_AI_SWITCH_MODE = applyMode;

    var defaultMode = root.dataset.defaultMode || 'identify';
    if (modeButtons.length) {
      modeButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyMode(btn.dataset.mode || 'identify');
        });
      });
      applyMode(defaultMode);
    }

    function renderPrediction(d) {
      var preview = document.getElementById('ai-preview-img');
      if (preview && d.img) preview.src = d.img;
      var mapText = {
        'ai-top1-name': d.t1,
        'ai-top1-sci': d.s1,
        'ai-top1-score': d.p1,
        'ai-top1-note': d.note,
        'ai-top1-id': d.id,
        'ai-top2-name': d.t2,
        'ai-top2-sci': d.s2,
        'ai-top2-score': d.p2,
        'ai-top3-name': d.t3,
        'ai-top3-sci': d.s3,
        'ai-top3-score': d.p3
      };
      Object.keys(mapText).forEach(function (elId) {
        var el = document.getElementById(elId);
        if (el) el.textContent = mapText[elId];
      });
      var bar1 = document.getElementById('ai-top1-bar');
      var bar2 = document.getElementById('ai-top2-bar');
      var bar3 = document.getElementById('ai-top3-bar');
      if (bar1) bar1.style.width = d.w1 || '90%';
      if (bar2) bar2.style.width = d.w2 || '8%';
      if (bar3) bar3.style.width = d.w3 || '4%';

      var linkDetail = document.getElementById('ai-top1-species-link');
      if (linkDetail) linkDetail.href = 'species.html?id=' + encodeURIComponent(d.slug || 'ray-nau');
    }

    // Chọn ảnh mẫu ĐBSCL
    var sampleButtons = Array.prototype.slice.call(root.querySelectorAll('.sample-btn'));
    sampleButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sample');
        var d = SAMPLES[key];
        if (!d) return;
        sampleButtons.forEach(function (b) {
          var active = b === btn;
          b.className = active
            ? 'sample-btn p-xs rounded border border-primary bg-primary/10 text-left transition-colors'
            : 'sample-btn p-xs rounded border border-outline bg-surface hover:border-primary text-left transition-colors';
        });
        renderPrediction(d);
        notify('Đã cập nhật mẫu đối chiếu AI', 'Top-1: ' + d.t1 + ' (' + d.p1 + ')');
      });
    });

    // Hỏi đáp RAG có trích dẫn nguồn [1] [2]
    var qaFeed = document.getElementById('qa-feed-list');
    var qaForm = document.getElementById('qa-ask-form');
    var qaTopic = document.getElementById('qa-topic');
    var qaInput = document.getElementById('qa-question');
    var qaSubmit = document.getElementById('qa-submit-btn');
    var qaFilterChips = Array.prototype.slice.call(root.querySelectorAll('.qa-filter-btn'));
    var qaPromptChips = Array.prototype.slice.call(root.querySelectorAll('.qa-quick-prompt'));

    function buildRagResponse(questionText, topicText) {
      var qFold = foldText(questionText);

      // 1. Ưu tiên đối chiếu 14 khối tri thức RAG có trích dẫn chuẩn (WIKI_RAG_KB)
      var kbList = Array.isArray(window.WIKI_RAG_KB) ? window.WIKI_RAG_KB : [];
      var bestKb = null;
      var bestScore = 0;
      kbList.forEach(function (entry) {
        var score = 0;
        (entry.keywords || []).forEach(function (kw) {
          if (qFold.indexOf(foldText(kw)) !== -1) score += kw.length >= 6 ? 2 : 1;
        });
        if (score > bestScore) {
          bestScore = score;
          bestKb = entry;
        }
      });

      // 2. Tra cứu trực tiếp trên toàn bộ 36 loài (WIKI_SPECIES)
      var species = getSpeciesList();
      var found = null;
      for (var i = 0; i < species.length; i++) {
        if (qFold.indexOf(foldText(species[i].name)) !== -1 || qFold.indexOf(foldText(species[i].latin)) !== -1) {
          found = species[i];
          break;
        }
      }

      if (found && (!bestKb || bestScore < 2)) {
        var ipmMatch = (window.WIKI_IPM_PROTOCOLS || []).find(function (p) {
          return foldText(p.targetPest + ' ' + p.crop).indexOf(foldText(found.name)) !== -1;
        });
        var ipmExtraNodes = ipmMatch
          ? ' <strong>Khuyến cáo IPM:</strong> Ngưỡng xử lý ' + String(ipmMatch.threshold || '') + '; ưu tiên sinh học: ' + String(ipmMatch.biological || '')
          : '';
        return {
          badge: found.tag + ' · ' + (found.iucn || 'Đã duyệt'),
          isAlert: found.group === 'disease' || ['CR', 'EN', 'VU'].indexOf(found.iucn) !== -1,
          answerHtml: 'Theo hồ sơ đã kiểm duyệt 4 mắt (BR-02), <strong>' + String(found.name || '') + '</strong> (<em>' + String(found.latin || '') + '</em>) thuộc ' + String(found.order || '') + ', phân bố tại ' + String((found.provinces || []).join(', ')) + '. ' + String(found.desc || '') + ' Hình thái: ' + String(found.morphology || '') + ' <a href="species.html?id=' + encodeURIComponent(found.id) + '" class="font-mono text-mono-sm text-primary-strong underline">[1]</a>. Sinh thái: ' + String(found.ecology || '') + ipmExtraNodes + ' <a href="references.html" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>.',
          citeText: '[1] Hồ sơ ' + found.name + ' (species.html?id=' + found.id + ') · [2] Kho tài liệu DOI ĐBSCL'
        };
      }

      if (bestKb) {
        var cites = bestKb.citations || [];
        var inlineLinks = cites.map(function (c, idx) {
          return ' <a href="' + sanitizeUrl(c.url) + '" class="font-mono text-mono-sm text-primary-strong underline">[' + (idx + 1) + ']</a>';
        }).join('');
        var citeSummary = cites.map(function (c, idx) {
          return '[' + (idx + 1) + '] ' + c.title;
        }).join(' · ');
        return {
          badge: (cites[0] && cites[0].kind) ? cites[0].kind : (topicText || 'Tri thức ĐBSCL'),
          isAlert: bestKb.id === 'rag-5x5km' || bestKb.id === 'rag-seu' || bestKb.id === 'rag-greening' || bestKb.id === 'rag-dao-on',
          answerHtml: String(bestKb.answer || '') + inlineLinks,
          citeText: citeSummary || '[1] Kho tri thức Biosphere Wiki ĐBSCL'
        };
      }

      // 3. Tra cứu 7 VQG / Khu bảo tồn (WIKI_PROTECTED_AREAS)
      var area = (window.WIKI_PROTECTED_AREAS || []).find(function (pa) {
        return qFold.indexOf(foldText(pa.name.replace('VQG ', '').replace('KBT Đất ngập nước ', ''))) !== -1;
      });
      if (area) {
        return {
          badge: 'Khu bảo tồn · ' + area.ramsar,
          isAlert: false,
          answerHtml: '<strong>' + String(area.name || '') + '</strong> (' + String(area.province || '') + ' · nay thuộc ' + String(area.unit2025 || '') + ', diện tích ' + area.areaHa.toLocaleString('vi-VN') + ' ha) là sinh cảnh ' + String(area.habitat || '') + '. ' + String(area.desc || '') + ' Loài tiêu biểu: ' + String((area.flagship || []).join(', ')) + ' <a href="protected-areas.html" class="font-mono text-mono-sm text-primary-strong underline">[1]</a> <a href="map.html" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>.',
          citeText: '[1] ' + area.name + ' (protected-areas.html) · [2] Bản đồ ĐBSCL 2026'
        };
      }

      return {
        badge: topicText || 'Côn trùng học & IPM',
        isAlert: false,
        answerHtml: 'Hệ thống RAG đã đối chiếu kho 36 loài và 14 chuyên đề ĐBSCL cho nhóm <strong>' + String(topicText || '') + '</strong>: khuyến cáo ưu tiên điều tra đồng ruộng theo ô chuẩn 5 điểm chéo, ghi nhận thiên địch (<a href="species.html?id=nhen-soi" class="underline text-primary-strong">Nhện sói</a>, <a href="species.html?id=ong-ky-sinh" class="underline text-primary-strong">Ong ký sinh</a>, <a href="species.html?id=kien-vang" class="underline text-primary-strong">Kiến vàng</a>) trước khi can thiệp <a href="ipm-advisor.html" class="font-mono text-mono-sm text-primary-strong underline">[1]</a>. Xem thêm tài liệu DOI chuẩn hóa tại <a href="references.html" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>.',
        citeText: '[1] Phác đồ IPM 10 cây (ipm-advisor.html) · [2] Kho 14 tài liệu DOI'
      };
    }

    // Bổ sung 6 câu hỏi gợi ý nhanh & nút xuất lịch sử hội thoại (.md)
    var firstPromptChip = root.querySelector('.qa-quick-prompt');
    if (firstPromptChip && firstPromptChip.parentNode && !root.querySelector('[data-extra-prompt="1"]')) {
      [
        'Cách trị bệnh Vàng lá Greening bằng Kiến vàng?',
        'Sầu riêng Ri6 chịu độ mặn tối đa bao nhiêu?',
        'Đối chiếu địa giới ĐBSCL 2026 (NQ 202) như thế nào?',
        'Vì sao tọa độ Sếu đầu đỏ và Cá tra dầu bị làm mờ 5×5 km?',
        'Kiểm duyệt 4 mắt BR-06 hoạt động ra sao?',
        'Cách tải gói dataset ZIP không lộ tọa độ nhạy cảm?'
      ].forEach(function (promptText) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.prompt = promptText;
        btn.dataset.extraPrompt = '1';
        btn.className = 'qa-quick-prompt px-sm py-1 rounded-full border border-outline bg-surface hover:border-primary font-body text-label-sm text-on-surface transition-colors';
        btn.textContent = promptText;
        firstPromptChip.parentNode.appendChild(btn);
        qaPromptChips.push(btn);
      });
    }

    if (qaFeed && qaFeed.parentNode && !document.getElementById('qa-export-md')) {
      var qaTools = domEl('div', { className: 'flex flex-wrap items-center justify-end gap-xs mb-sm' }, [
        domEl('button', {
          type: 'button',
          id: 'qa-export-md',
          className: 'px-sm py-1 rounded border border-outline bg-surface-card hover:border-primary font-mono text-mono-sm text-primary-strong',
          textContent: 'Xuất hội thoại (.md)',
          onclick: function () {
            var lines = ['# Nhật ký Hỏi đáp RAG · Biosphere Wiki ĐBSCL', ''];
            qaFeed.querySelectorAll('.qa-card').forEach(function (c, i) {
              var qEl = c.querySelector('h3');
              var pEl = c.querySelector('p');
              lines.push('## ' + (i + 1) + '. ' + (qEl ? qEl.textContent.trim() : ''));
              lines.push(pEl ? pEl.textContent.trim() : '');
              lines.push('');
            });
            downloadTextFile('dbscl-hoi-dap-rag.md', lines.join('\n'), 'text/markdown;charset=utf-8');
            notify('Đã xuất nhật ký hỏi đáp (.md)', 'Sẵn sàng lưu trữ hoặc đính kèm báo cáo.');
          }
        }),
        domEl('button', {
          type: 'button',
          id: 'qa-clear-history',
          className: 'px-sm py-1 rounded border border-outline bg-surface-card hover:border-error font-mono text-mono-sm text-on-surface-muted',
          textContent: 'Xóa câu hỏi đã lưu',
          onclick: function () {
            writeJsonStorage(STORAGE_QA_CUSTOM, []);
            notify('Đã xóa lịch sử câu hỏi lưu cục bộ', 'Tải lại trang để chỉ giữ các câu mẫu gốc.');
          }
        })
      ]);
      qaFeed.parentNode.insertBefore(qaTools, qaFeed);
    }

    function createQaArticle(item) {
      var badgeClass = item.isAlert
        ? 'px-xs py-0.5 rounded bg-error text-on-error font-body text-label-sm'
        : 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-body text-label-sm';
      var pBody = domEl('p', { className: 'font-body text-body-md text-on-surface text-pretty' });
      appendRagNodes(pBody, item.answerHtml);
      return domEl('article', {
        className: 'qa-card bg-surface-card border border-outline rounded-lg p-lg flex flex-col gap-md soft-card',
        dataset: { topic: item.badge }
      }, [
        domEl('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
          domEl('span', { className: badgeClass, textContent: item.badge }),
          domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: String(item.code || '') + ' · ' + String(item.date || '') })
        ]),
        domEl('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: item.question }),
        pBody,
        domEl('div', { className: 'pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-sm' }, [
          domEl('span', { className: 'font-body text-label-sm text-on-surface-muted' }, [
            'Trả lời RAG & Đối chiếu nguồn: ',
            domEl('strong', { className: 'text-on-surface font-medium', textContent: 'Trợ lý Tri thức ĐBSCL' })
          ]),
          domEl('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: item.citeText })
        ])
      ]);
    }

    // Khôi phục câu hỏi đã gửi trong phiên từ localStorage
    if (qaFeed) {
      var savedQa = readJsonStorage(STORAGE_QA_CUSTOM, []);
      if (Array.isArray(savedQa)) {
        savedQa.slice().reverse().forEach(function (item) {
          qaFeed.insertBefore(createQaArticle(item), qaFeed.children[1] || null);
        });
      }
    }

    function submitQuestion() {
      if (!qaInput || !qaFeed) return;
      var q = qaInput.value.trim();
      if (!q) {
        notify('Vui lòng nhập nội dung câu hỏi', 'Mô tả ngắn gọn loài, triệu chứng hoặc tỉnh ĐBSCL.', true);
        qaInput.focus();
        return;
      }
      var topic = qaTopic ? qaTopic.value : 'Côn trùng & Sâu hại lúa';
      var rag = buildRagResponse(q, topic);
      var code = 'QA-2026-' + String(Math.floor(500 + Math.random() * 499));
      var today = new Date();
      var dateStr = String(today.getDate()).padStart(2, '0') + '/' + String(today.getMonth() + 1).padStart(2, '0') + '/' + today.getFullYear();
      var record = {
        code: code,
        date: dateStr,
        badge: rag.badge,
        isAlert: rag.isAlert,
        question: q,
        answerHtml: rag.answerHtml,
        citeText: rag.citeText
      };

      var card = createQaArticle(record);
      qaFeed.insertBefore(card, qaFeed.children[1] || null);

      var list = readJsonStorage(STORAGE_QA_CUSTOM, []);
      if (!Array.isArray(list)) list = [];
      list.unshift(record);
      writeJsonStorage(STORAGE_QA_CUSTOM, list.slice(0, 8));

      qaInput.value = '';
      notify('Đã tạo câu trả lời RAG có trích dẫn', 'Mã tra cứu ' + code + ' kèm liên kết [1] [2].');
    }

    if (qaSubmit) qaSubmit.addEventListener('click', submitQuestion);
    if (qaForm) {
      qaForm.addEventListener('submit', function (e) {
        e.preventDefault();
        submitQuestion();
      });
    }

    qaPromptChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (!qaInput) return;
        qaInput.value = chip.dataset.prompt || chip.textContent.trim();
        submitQuestion();
      });
    });

    qaFilterChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        updateTabStyles(
          qaFilterChips,
          chip,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        var cat = foldText(chip.dataset.qaFilter || 'all');
        root.querySelectorAll('.qa-card').forEach(function (card) {
          if (cat === 'all' || cat === 'tat ca') {
            card.hidden = false;
          } else {
            card.hidden = foldText(card.dataset.topic || '').indexOf(cat) === -1;
          }
        });
      });
    });
  }

  // =========================================================================
  // 2. BỘ DỮ LIỆU DARWIN CORE (data.html)
  // =========================================================================
  function initDataPage() {
    var root = document.getElementById('dataset-releases');
    if (!root) return;

    function syncDataTabFromHash() {
      var h = (location.hash || '').toLowerCase();
      var cat = document.getElementById('tab-catalog');
      var det = document.getElementById('tab-detail');
      var dl = document.getElementById('tab-download');
      var hasId = /[?&]id=/.test(location.search || '');
      if (h === '#tab-download' || (!h && hasId)) {
        if (cat) cat.hidden = true;
        if (det) det.hidden = true;
        if (dl) dl.hidden = false;
      } else if (h === '#tab-detail') {
        if (cat) cat.hidden = true;
        if (det) det.hidden = false;
        if (dl) dl.hidden = true;
      } else {
        if (cat) cat.hidden = false;
        if (det) det.hidden = true;
        if (dl) dl.hidden = true;
      }
    }
    syncDataTabFromHash();
    window.addEventListener('hashchange', syncDataTabFromHash);

    var searchInput = document.getElementById('dwc-search');
    var statusSelect = document.getElementById('dwc-status-filter');
    var tbody = root.querySelector('#tab-catalog tbody');
    var previewBox = document.getElementById('dwc-json-preview');

    function isApproved(status) {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
        return window.WIKI_STORE.isApprovedStatus(status);
      }
      var s = String(status || '').trim().toLowerCase();
      return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
    }

    function buildDwcSamplePayload(ver, fmt) {
      var list = getSpeciesList().map(function (sp, idx) {
        return {
          occurrenceID: 'urn:dbscl:occ:' + ver + ':' + String(idx + 1).padStart(3, '0'),
          scientificName: sp.latin,
          vernacularName: sp.name,
          taxonRank: 'species',
          kingdomGroup: sp.group,
          iucnStatus: sp.iucn || 'NE',
          stateProvince: (sp.provinces && sp.provinces.join(' | ')) || 'An Giang',
          habitat: sp.habitat,
          coordinateUncertaintyInMeters: ['CR', 'EN', 'VU'].indexOf(sp.iucn) !== -1 ? 5000 : 100,
          license: 'http://creativecommons.org/licenses/by-nc/4.0/',
          verificationStatus: 'BR-02_4Eyes_Approved'
        };
      });
      return {
        datasetVersion: ver,
        format: fmt || 'JSON-LD',
        doi: '10.5281/dbscl.2026.' + String(ver || '').replace(/\D/g, ''),
        generatedAt: new Date().toISOString(),
        recordCountSample: list.length,
        records: list
      };
    }

    function filterReleases() {
      var q = foldText(searchInput ? searchInput.value : '');
      var st = statusSelect ? statusSelect.value : 'all';
      root.querySelectorAll('tbody tr[data-release-ver]').forEach(function (row) {
        var text = foldText(row.textContent);
        var rowStatus = row.dataset.releaseStatus || 'archived';
        var matchQ = !q || text.indexOf(q) !== -1;
        var matchS = st === 'all' || rowStatus === st;
        row.hidden = !(matchQ && matchS);
      });
    }

    function renderReleasesTable() {
      if (!tbody || !window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return;
      var st = window.WIKI_STORE.getState();
      var releases = Array.isArray(st.datasetReleases) ? st.datasetReleases : [];
      if (!releases.length) return;
      domClear(tbody);
      var curRole = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') ? window.WIKI_ROLES.getRole() : 'guest';
      var canEdit = ['admin', 'director', 'expert', 'reviewer'].indexOf(curRole) !== -1;
      releases.forEach(function (rel) {
        var statusCls = rel.status === 'latest'
          ? 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-body text-label-sm'
          : (rel.status === 'draft'
            ? 'px-xs py-0.5 rounded bg-surface border border-primary text-primary-strong font-body text-label-sm'
            : 'px-xs py-0.5 rounded bg-surface border border-outline text-on-surface-muted font-body text-label-sm');
        var statusTxt = rel.status === 'latest' ? 'Mới nhất' : (rel.status === 'draft' ? 'Bản nháp' : 'Lưu trữ');
        var actionWrap = domEl('div', { className: 'flex flex-wrap items-center gap-xs' }, [
          domEl('button', {
            type: 'button',
            className: 'dwc-export-btn px-sm py-1 rounded border border-outline bg-surface hover:border-primary font-mono text-mono-sm text-primary-strong',
            dataset: { rbacFunc: 'F_EXPORT_DWC', ver: rel.version, fmt: rel.format || 'DwC-A · JSON-LD' },
            textContent: rel.format || 'DwC-A · JSON-LD',
            onclick: function () {
              if (!checkRbacFunc('F_EXPORT_DWC')) return;
              var payload = buildDwcSamplePayload(rel.version, rel.format);
              var jsonText = JSON.stringify(payload, null, 2);
              if (previewBox) previewBox.textContent = jsonText;
              downloadTextFile('dbscl-dwc-' + rel.version + '-sample.json', jsonText, 'application/json;charset=utf-8');
              notify('Đã xuất gói dữ liệu mẫu ' + rel.version, 'Định dạng ' + (rel.format || 'DwC-A') + ' (chuẩn Darwin Core Archive).');
            }
          })
        ]);
        if (canEdit) {
          actionWrap.appendChild(domEl('button', {
            type: 'button',
            className: 'px-xs py-1 rounded border border-outline bg-surface hover:border-primary font-body text-label-sm text-on-surface',
            textContent: rel.status === 'latest' ? 'Lưu trữ' : 'Đặt Mới nhất',
            onclick: function () {
              var nextStatus = rel.status === 'latest' ? 'archived' : 'latest';
              var res = window.WIKI_STORE.updateDatasetRelease(rel.id, { status: nextStatus });
              if (res && res.ok) {
                renderReleasesTable();
                notify('Đã cập nhật trạng thái gói ' + rel.version, nextStatus === 'latest' ? 'Đã đặt làm bản phát hành mới nhất.' : 'Đã chuyển sang Lưu trữ.');
              }
            }
          }));
          if (rel.status === 'draft') {
            actionWrap.appendChild(domEl('button', {
              type: 'button',
              className: 'px-xs py-1 rounded border border-outline bg-surface hover:border-error font-body text-label-sm text-error',
              textContent: 'Xóa nháp',
              onclick: function () {
                var res = window.WIKI_STORE.deleteDatasetRelease(rel.id);
                if (res && res.ok) {
                  renderReleasesTable();
                  notify('Đã xóa bản nháp ' + rel.version, 'Khỏi danh sách phát hành DwC-A.');
                }
              }
            }));
          }
        }
        var tr = domEl('tr', {
          dataset: { releaseVer: rel.version, releaseStatus: rel.status || 'archived' }
        }, [
          domEl('td', { className: 'px-md py-xs font-mono text-mono-sm text-primary-strong font-medium', textContent: rel.version }),
          domEl('td', { className: 'px-md py-xs font-mono text-mono-sm', textContent: rel.doi }),
          domEl('td', { className: 'px-md py-xs text-on-surface', textContent: rel.notes }),
          domEl('td', { className: 'px-md py-xs text-right font-mono text-mono-sm', textContent: Number(rel.recordCount || 0).toLocaleString('vi-VN') }),
          domEl('td', { className: 'px-md py-xs' }, domEl('span', { className: statusCls, textContent: statusTxt })),
          domEl('td', { className: 'px-md py-xs' }, actionWrap)
        ]);
        tbody.appendChild(tr);
      });
      filterReleases();
    }

    if (searchInput) searchInput.addEventListener('input', filterReleases);
    if (statusSelect) statusSelect.addEventListener('change', filterReleases);

    var pkgBtnWrap = document.getElementById('dwc-package-btn');
    if (pkgBtnWrap && pkgBtnWrap.parentNode && !document.getElementById('dwc-export-obs-csv')) {
      var obsCsvBtn = domEl('button', {
        type: 'button',
        id: 'dwc-export-obs-csv',
        className: 'inline-flex items-center justify-center px-md py-xs min-h-10 rounded border border-outline bg-surface-card hover:border-primary font-body text-label-lg text-on-surface transition-colors',
        textContent: 'Xuất CSV quan sát Đã duyệt',
        onclick: function () {
          var role = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') ? window.WIKI_ROLES.getRole() : 'guest';
          var rawObs = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
            ? window.WIKI_STORE.getVisibleObservations(role)
            : (window.WIKI_OBSERVATIONS || []);
          var obs = rawObs.filter(function (o) { return isApproved(o.status); });
          var csvRows = [['ID', 'MaSD2', 'TenLoai', 'TenKhoaHoc', 'IUCN', 'TinhCu', 'LatAnToan', 'LngAnToan', 'SaiSoMet', 'MuaVu', 'SoLuong', 'NguoiQuanSat', 'Ngay', 'GiayPhep']];
          obs.forEach(function (o) {
            var masked = (window.WIKI_STORE && typeof window.WIKI_STORE.maskCoordinates === 'function')
              ? window.WIKI_STORE.maskCoordinates(o, role)
              : { lat: '', lng: '', uncertaintyM: 5000 };
            csvRows.push([o.id, o.code, o.speciesName, o.latin, o.iucn, o.province, masked ? masked.lat : '', masked ? masked.lng : '', masked ? masked.uncertaintyM : '', o.season, o.individualCount, o.observer, o.observedAt, o.license]);
          });
          var csv = '\uFEFF' + csvRows.map(function (r) {
            return r.map(function (c) { return '"' + String(c || '').replace(/"/g, '""') + '"'; }).join(',');
          }).join('\r\n');
          downloadTextFile('dbscl-observations-approved.csv', csv, 'text/csv;charset=utf-8');
          notify('Đã xuất CSV quan sát công khai (BR-02)', obs.length + ' bản ghi đã duyệt (đã áp dụng che tọa độ 5×5 km).');
        }
      });
      pkgBtnWrap.parentNode.appendChild(obsCsvBtn);
    }

    // Form tạo gói phát hành mới + kiểm tra FAIR ngay trên #tab-catalog
    var catalogSection = document.getElementById('tab-catalog');
    if (catalogSection && !document.getElementById('dwc-create-panel')) {
      var verIn = domEl('input', { id: 'dwc-new-ver', type: 'text', value: 'v2.4.2-rc1', className: 'px-md py-xs min-h-10 rounded border border-outline bg-surface font-mono text-mono-sm text-on-surface' });
      var notesIn = domEl('input', { id: 'dwc-new-notes', type: 'text', value: 'Cập nhật hồ sơ & quan sát Đã duyệt mới nhất (BR-02)', className: 'px-md py-xs min-h-10 rounded border border-outline bg-surface font-body text-body-md text-on-surface' });
      var fairCheck = domEl('input', { id: 'dwc-fair-check', type: 'checkbox', checked: true });
      var statusSelNew = domEl('select', { id: 'dwc-new-status', className: 'px-md py-xs min-h-10 rounded border border-outline bg-surface font-body text-body-md text-on-surface' }, [
        domEl('option', { value: 'draft', textContent: 'Bản nháp kiểm thử (Draft)' }),
        domEl('option', { value: 'latest', textContent: 'Phát hành công khai (Mới nhất)' })
      ]);
      var panel = domEl('section', { id: 'dwc-create-panel', hidden: true, className: 'bg-surface-card border border-primary rounded-lg p-lg flex flex-col gap-md soft-card' }, [
        domEl('div', { className: 'flex items-center justify-between gap-sm' }, [
          domEl('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: 'Đóng gói bản phát hành Darwin Core Archive mới' }),
          domEl('button', { type: 'button', className: 'px-sm py-xs rounded border border-outline font-body text-label-sm', textContent: 'Đóng', onclick: function () { panel.hidden = true; } })
        ]),
        domEl('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-md' }, [
          domEl('div', { className: 'flex flex-col gap-xs' }, [domEl('label', { htmlFor: 'dwc-new-ver', className: 'font-body text-label-sm text-on-surface', textContent: 'Phiên bản' }), verIn]),
          domEl('div', { className: 'flex flex-col gap-xs' }, [domEl('label', { htmlFor: 'dwc-new-notes', className: 'font-body text-label-sm text-on-surface', textContent: 'Nội dung phát hành' }), notesIn]),
          domEl('div', { className: 'flex flex-col gap-xs' }, [domEl('label', { htmlFor: 'dwc-new-status', className: 'font-body text-label-sm text-on-surface', textContent: 'Trạng thái' }), statusSelNew])
        ]),
        domEl('label', { className: 'flex items-center gap-sm font-body text-body-md text-on-surface' }, [
          fairCheck,
          'Đã kiểm tra chuẩn FAIR (Findable DOI · Accessible CC BY-NC 4.0 · Interoperable DwC-A · Che tọa độ 5×5 km)'
        ]),
        domEl('div', { className: 'flex flex-wrap items-center gap-sm' }, [
          domEl('button', {
            type: 'button',
            id: 'dwc-confirm-create-btn',
            className: 'px-lg py-xs min-h-10 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-lg',
            textContent: 'Tạo gói phát hành vào WIKI_STORE',
            onclick: function () {
              if (!fairCheck.checked) {
                notify('Chưa đạt kiểm tra FAIR', 'Vui lòng xác nhận các tiêu chí FAIR & che tọa độ 5×5 km trước khi đóng gói.', true);
                return;
              }
              var spCount = getSpeciesList().length;
              var obsCount = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
                ? window.WIKI_STORE.getVisibleObservations('director').filter(function (o) { return isApproved(o.status); }).length
                : 0;
              var ver = verIn.value.trim() || 'v2.4.2-rc1';
              var totalRec = 28450 + spCount + obsCount;
              if (window.WIKI_STORE && typeof window.WIKI_STORE.createDatasetRelease === 'function') {
                var res = window.WIKI_STORE.createDatasetRelease({
                  version: ver,
                  notes: notesIn.value.trim() || 'Bản đóng gói từ WIKI_STORE',
                  recordCount: totalRec,
                  status: statusSelNew.value,
                  format: 'DwC-A · JSON-LD'
                });
                if (!res.ok) {
                  notify('Không thể tạo gói phát hành', res.error || 'Thiếu quyền thực hiện.', true);
                  return;
                }
                renderReleasesTable();
              }
              var payload = buildDwcSamplePayload(ver, 'DwC-A Bundle');
              if (previewBox) previewBox.textContent = JSON.stringify(payload, null, 2);
              panel.hidden = true;
              notify('Đã đóng gói ' + ver, 'Tổng cộng ' + totalRec.toLocaleString('vi-VN') + ' bản ghi đạt chuẩn FAIR & BR-02.');
            }
          })
        ])
      ]);
      catalogSection.insertBefore(panel, catalogSection.firstChild);
    }

    if (pkgBtnWrap) {
      pkgBtnWrap.addEventListener('click', function () {
        if (!checkRbacFunc('F_EXPORT_DWC')) return;
        var panelEl = document.getElementById('dwc-create-panel');
        if (panelEl) {
          panelEl.hidden = !panelEl.hidden;
          if (!panelEl.hidden) panelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    renderReleasesTable();
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderReleasesTable);
    }
  }

  // =========================================================================
  // 3. KHAI PHÁ DỮ LIỆU SINH HỌC (mining.html)
  // =========================================================================
  function initMiningPage() {
    var root = document.getElementById('data-mining');
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('.mine-tab'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.mine-panel'));

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        updateTabStyles(
          tabs,
          tab,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        panels.forEach(function (p) { p.hidden = true; });
        var target = document.getElementById('tab-' + tab.dataset.tab);
        if (target) target.hidden = false;
      });
    });

    // Lọc ngưỡng Support
    var supportSelect = document.getElementById('mining-support-filter');
    var ruleRows = Array.prototype.slice.call(root.querySelectorAll('tr[data-support]'));
    var countBadge = document.getElementById('mining-rules-count');

    if (supportSelect) {
      supportSelect.addEventListener('change', function () {
        var minSup = parseFloat(supportSelect.value || '0');
        var visibleCount = 0;
        ruleRows.forEach(function (row) {
          var sup = parseFloat(row.dataset.support || '0');
          var show = sup >= minSup;
          row.hidden = !show;
          if (show) visibleCount++;
        });
        if (countBadge) countBadge.textContent = visibleCount + ' luật nổi bật';
      });
    }

    var runBtn = document.getElementById('mining-run-btn');
    if (runBtn) {
      runBtn.addEventListener('click', function () {
        notify('Đã chạy lại tác vụ khai phá FP-Growth', 'Cập nhật trên 9.001 bản ghi Occurrence đã duyệt (độ trễ 38ms).');
      });
    }

    var exportBtn = document.getElementById('mining-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_EXPORT_DWC')) return;
        var out = {
          algorithm: 'FP-Growth + K-Means + Z-Score',
          approvedOnly: true,
          minSupport: supportSelect ? parseFloat(supportSelect.value) : 0.15,
          exportedAt: new Date().toISOString()
        };
        downloadTextFile('dbscl-mining-report.json', JSON.stringify(out, null, 2));
        notify('Đã tải báo cáo khai phá JSON', 'Tệp dbscl-mining-report.json đã sẵn sàng.');
      });
    }
  }

  // =========================================================================
  // 4. CỔNG API & SDK (api-portal.html)
  // =========================================================================
  function initApiPortalPage() {
    var root = document.getElementById('api-portal');
    if (!root) return;

    var ENDPOINTS = {
      species: {
        method: 'GET',
        path: '/api/v1/species?group=con-trung&province=AG',
        latency: 'HTTP 200 OK · 42ms',
        curl: 'curl -X GET \\\n  "https://api.wiki-dbscl.vn/api/v1/species?group=con-trung&province=AG" \\\n  -H "Authorization: Bearer dbscl_live_9f8a..." \\\n  -H "Accept: application/json"',
        python: 'import requests\n\nresp = requests.get(\n    "https://api.wiki-dbscl.vn/api/v1/species",\n    params={"group": "con-trung", "province": "AG"},\n    headers={"Authorization": "Bearer dbscl_live_9f8a..."}\n)\nprint(resp.json())',
        csharp: 'using System.Net.Http.Headers;\n\nusing var client = new HttpClient();\nclient.DefaultRequestHeaders.Authorization =\n    new AuthenticationHeaderValue("Bearer", "dbscl_live_9f8a...");\nvar json = await client.GetStringAsync(\n    "https://api.wiki-dbscl.vn/api/v1/species?group=con-trung&province=AG");\nConsole.WriteLine(json);',
        js: 'const res = await fetch(\n  "https://api.wiki-dbscl.vn/api/v1/species?group=con-trung&province=AG",\n  { headers: { Authorization: "Bearer dbscl_live_9f8a..." } }\n);\nconst data = await res.json();\nconsole.log(data.items);',
        response: {
          status: 'approved',
          count: 2,
          items: [
            { taxonId: 'DBSCL-001', scientificName: 'Nilaparvata lugens', vietnameseName: 'Rầy nâu', iucnStatus: 'LC', province: 'An Giang', license: 'CC BY-NC 4.0' },
            { taxonId: 'DBSCL-008', scientificName: 'Pardosa pseudoannulata', vietnameseName: 'Nhện sói', iucnStatus: 'LC', province: 'An Giang', license: 'CC BY-NC 4.0' }
          ]
        }
      },
      occurrences: {
        method: 'GET',
        path: '/api/v1/occurrences?iucn=VU&maskGrid=5km',
        latency: 'HTTP 200 OK · 58ms',
        curl: 'curl -X GET \\\n  "https://api.wiki-dbscl.vn/api/v1/occurrences?iucn=VU&maskGrid=5km" \\\n  -H "Authorization: Bearer dbscl_live_9f8a..."',
        python: 'import requests\n\nresp = requests.get(\n    "https://api.wiki-dbscl.vn/api/v1/occurrences",\n    params={"iucn": "VU", "maskGrid": "5km"},\n    headers={"Authorization": "Bearer dbscl_live_9f8a..."}\n)\nprint(resp.json())',
        csharp: 'using var client = new HttpClient();\nclient.DefaultRequestHeaders.Add("Authorization", "Bearer dbscl_live_9f8a...");\nvar res = await client.GetFromJsonAsync<JsonElement>(\n    "https://api.wiki-dbscl.vn/api/v1/occurrences?iucn=VU&maskGrid=5km");\nConsole.WriteLine(res);',
        js: 'const res = await fetch(\n  "https://api.wiki-dbscl.vn/api/v1/occurrences?iucn=VU&maskGrid=5km",\n  { headers: { Authorization: "Bearer dbscl_live_9f8a..." } }\n);\nconsole.log(await res.json());',
        response: {
          status: 'approved',
          abacPolicy: '5x5km_blurred_for_sensitive_taxa',
          items: [
            { occurrenceId: 'OCC-2026-0912', species: 'Grus antigone sharpii', province: 'Đồng Tháp', gridCell: '10.70N_105.55E_5KM', exactCoordsHidden: true }
          ]
        }
      },
      taxonomy: {
        method: 'GET',
        path: '/api/v1/taxonomy/tree?root=Insecta',
        latency: 'HTTP 200 OK · 31ms',
        curl: 'curl -X GET \\\n  "https://api.wiki-dbscl.vn/api/v1/taxonomy/tree?root=Insecta" \\\n  -H "Authorization: Bearer dbscl_live_9f8a..."',
        python: 'import requests\nr = requests.get("https://api.wiki-dbscl.vn/api/v1/taxonomy/tree?root=Insecta",\n  headers={"Authorization": "Bearer dbscl_live_9f8a..."})\nprint(r.json())',
        csharp: 'using var http = new HttpClient();\nvar tree = await http.GetStringAsync("https://api.wiki-dbscl.vn/api/v1/taxonomy/tree?root=Insecta");',
        js: 'const tree = await (await fetch("https://api.wiki-dbscl.vn/api/v1/taxonomy/tree?root=Insecta")).json();',
        response: {
          kingdom: 'Animalia',
          class: 'Insecta',
          orders: ['Hemiptera', 'Lepidoptera', 'Odonata', 'Coleoptera', 'Hymenoptera'],
          verifiedTaxaCount: 642
        }
      },
      identify: {
        method: 'POST',
        path: '/api/v1/identify',
        latency: 'HTTP 200 OK · 115ms (Jetson Orin Nano)',
        curl: 'curl -X POST "https://api.wiki-dbscl.vn/api/v1/identify" \\\n  -H "Authorization: Bearer dbscl_live_9f8a..." \\\n  -F "image=@ray_nau_an_giang.jpg"',
        python: 'import requests\nwith open("ray_nau.jpg", "rb") as f:\n    r = requests.post("https://api.wiki-dbscl.vn/api/v1/identify",\n        headers={"Authorization": "Bearer dbscl_live_9f8a..."},\n        files={"image": f})\nprint(r.json())',
        csharp: 'using var form = new MultipartFormDataContent();\nform.Add(new StreamContent(File.OpenRead("ray_nau.jpg")), "image", "ray_nau.jpg");\nvar resp = await client.PostAsync("https://api.wiki-dbscl.vn/api/v1/identify", form);',
        js: 'const fd = new FormData();\nfd.append("image", fileInput.files[0]);\nconst r = await fetch("https://api.wiki-dbscl.vn/api/v1/identify", { method: "POST", body: fd });',
        response: {
          engine: 'YOLOv12-DBSCL-Edge-v3.2',
          predictions: [
            { rank: 1, scientificName: 'Nilaparvata lugens', vietnameseName: 'Rầy nâu', confidence: 0.964 },
            { rank: 2, scientificName: 'Nilaparvata bakeri', vietnameseName: 'Rầy nâu nhỏ', confidence: 0.028 }
          ]
        }
      },
      ecology: {
        method: 'GET',
        path: '/api/v1/ecology/network?crop=oryza-sativa',
        latency: 'HTTP 200 OK · 47ms',
        curl: 'curl -X GET "https://api.wiki-dbscl.vn/api/v1/ecology/network?crop=oryza-sativa"',
        python: 'import requests\nprint(requests.get("https://api.wiki-dbscl.vn/api/v1/ecology/network?crop=oryza-sativa").json())',
        csharp: 'var net = await client.GetStringAsync("https://api.wiki-dbscl.vn/api/v1/ecology/network?crop=oryza-sativa");',
        js: 'const net = await (await fetch("https://api.wiki-dbscl.vn/api/v1/ecology/network?crop=oryza-sativa")).json();',
        response: {
          hostCrop: 'Oryza sativa (Lúa ĐBSCL)',
          edges: [
            { source: 'Nilaparvata lugens', relation: 'preyed_by', target: 'Pardosa pseudoannulata', lift: 2.41 },
            { source: 'Nilaparvata lugens', relation: 'parasitized_by', target: 'Anagrus nilaparvatae', lift: 2.18 }
          ]
        }
      }
    };

    var currentEndpointKey = 'species';
    var currentLang = 'curl';

    var endpointBtns = Array.prototype.slice.call(root.querySelectorAll('.api-endpoint-btn'));
    var langTabs = Array.prototype.slice.call(root.querySelectorAll('.api-lang-tab'));
    var methodEl = document.getElementById('api-method-badge');
    var urlEl = document.getElementById('api-endpoint-url');
    var latencyEl = document.getElementById('api-latency-badge');
    var codePre = document.getElementById('api-code-pre');
    var jsonPre = document.getElementById('api-json-pre');

    function renderApiView() {
      var ep = ENDPOINTS[currentEndpointKey] || ENDPOINTS.species;
      if (methodEl) methodEl.textContent = ep.method;
      if (urlEl) urlEl.textContent = ep.path;
      if (latencyEl) latencyEl.textContent = ep.latency;
      if (codePre) codePre.textContent = ep[currentLang] || ep.curl;
      if (jsonPre) jsonPre.textContent = JSON.stringify(ep.response, null, 2);
    }

    endpointBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentEndpointKey = btn.dataset.endpoint || 'species';
        endpointBtns.forEach(function (b) {
          var act = b === btn;
          b.className = act
            ? 'api-endpoint-btn text-left px-sm py-xs rounded bg-primary/10 text-primary-strong font-mono text-mono-sm font-medium'
            : 'api-endpoint-btn text-left px-sm py-xs rounded hover:bg-surface text-on-surface font-mono text-mono-sm';
        });
        renderApiView();
      });
    });

    langTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        currentLang = tab.dataset.lang || 'curl';
        updateTabStyles(
          langTabs,
          tab,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface', 'border', 'border-outline', 'text-on-surface-muted']
        );
        renderApiView();
      });
    });

    var copyBtn = document.getElementById('api-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = codePre ? codePre.textContent : '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
        notify('Đã sao chép đoạn mã SDK', 'Ngôn ngữ: ' + currentLang.toUpperCase());
      });
    }

    var testBtn = document.getElementById('api-test-btn');
    if (testBtn) {
      testBtn.addEventListener('click', function () {
        var ms = Math.floor(28 + Math.random() * 45);
        var ep = ENDPOINTS[currentEndpointKey] || ENDPOINTS.species;
        if (latencyEl) latencyEl.textContent = 'HTTP 200 OK · ' + ms + 'ms';
        notify('Gọi thử API thành công', ep.method + ' ' + ep.path + ' (' + ms + 'ms)');
      });
    }

    var exportBtn = document.getElementById('api-export-json-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_EXPORT_DWC')) return;
        var ep = ENDPOINTS[currentEndpointKey] || ENDPOINTS.species;
        var txt = JSON.stringify(ep.response, null, 2);
        downloadTextFile('dbscl-api-' + currentEndpointKey + '-sample.json', txt);
        notify('Đã tải JSON mẫu', 'Tệp dbscl-api-' + currentEndpointKey + '-sample.json');
      });
    }

    renderApiView();
  }

  // =========================================================================
  // 5. GỬI QUAN SÁT THỰC ĐỊA (contribute.html)
  // =========================================================================
  function initContributePage() {
    var root = document.getElementById('submit-obs');
    if (!root) return;

    var speciesInput = document.getElementById('obs-species');
    var stageSelect = document.getElementById('obs-stage');
    var provinceSelect = document.getElementById('obs-province');
    var dateInput = document.getElementById('obs-date');
    var notesInput = document.getElementById('obs-notes');
    var latInput = document.getElementById('obs-lat');
    var lngInput = document.getElementById('obs-lng');
    var coordBadge = document.getElementById('obs-coord-badge');
    var previewDiffBox = document.getElementById('obs-preview-dwc');
    var draftsContainer = document.getElementById('obs-saved-drafts');
    var photoInput = document.getElementById('obs-photo-input');
    var photoImg = document.getElementById('obs-photo-preview');
    var photoName = document.getElementById('obs-photo-name');

    // Điền danh sách 13 tỉnh ĐBSCL nếu select đang rỗng hoặc cần đồng bộ
    if (provinceSelect && provinceSelect.options.length < 13) {
      domClear(provinceSelect);
      DBSCL_PROVINCES.forEach(function (p) {
        provinceSelect.appendChild(domEl('option', { value: p.name, textContent: p.label }));
      });
    }
    root.dataset.unifiedContribute = '1';

    var editingObsId = null;
    var activeObjectUrl = null;
    var currentImageUrl = (photoImg && photoImg.getAttribute('src')) || '';

    function revokeCurrentPreviewUrl() {
      if (activeObjectUrl) {
        try { URL.revokeObjectURL(activeObjectUrl); } catch (_) {}
        activeObjectUrl = null;
      }
    }
    window.addEventListener('pagehide', revokeCurrentPreviewUrl);

    function updateCoordDisplay() {
      var lat = (latInput && latInput.value.trim()) || '10.4218';
      var lng = (lngInput && lngInput.value.trim()) || '105.1245';
      if (coordBadge) coordBadge.textContent = lat + '°N, ' + lng + '°E';
      renderObservationPreview();
    }

    function renderObservationPreview() {
      if (!previewDiffBox) return;
      var prov = provinceSelect ? provinceSelect.value : 'An Giang';
      var sp = speciesInput ? speciesInput.value.trim() : 'Rầy nâu';
      var stage = stageSelect ? stageSelect.value : '';
      var dt = dateInput ? dateInput.value : '2026-03-14';
      var lat = latInput ? latInput.value.trim() : '10.4218';
      var lng = lngInput ? lngInput.value.trim() : '105.1245';
      var notes = notesInput ? notesInput.value.trim() : '';

      previewDiffBox.textContent = JSON.stringify({
        basisOfRecord: 'HumanObservation',
        scientificOrVernacular: sp || '(Chưa nhập)',
        lifeStage: stage,
        stateProvince: prov,
        eventDate: dt,
        decimalLatitude: parseFloat(lat) || 10.4218,
        decimalLongitude: parseFloat(lng) || 105.1245,
        occurrenceRemarks: notes || 'Ghi nhận thực địa ĐBSCL',
        reviewStatus: 'pending_4_eyes'
      }, null, 2);
    }

    if (provinceSelect) {
      provinceSelect.addEventListener('change', function () {
        var found = DBSCL_PROVINCES.find(function (p) { return p.name === provinceSelect.value; });
        if (found) {
          if (latInput) latInput.value = found.lat;
          if (lngInput) lngInput.value = found.lng;
          updateCoordDisplay();
          notify('Đã chọn tỉnh ' + found.name, 'Cập nhật tọa độ tâm vùng: ' + found.lat + ', ' + found.lng);
        }
      });
    }

    [speciesInput, stageSelect, dateInput, notesInput, latInput, lngInput].forEach(function (el) {
      if (el) el.addEventListener('input', updateCoordDisplay);
    });

    if (photoInput) {
      photoInput.addEventListener('change', function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file) return;
        if (photoName) photoName.textContent = file.name;
        revokeCurrentPreviewUrl();
        activeObjectUrl = URL.createObjectURL(file);
        currentImageUrl = activeObjectUrl;
        if (photoImg) photoImg.src = activeObjectUrl;
        notify('Đã nạp ảnh xem trước', file.name + ' (EXIF & tọa độ sẵn sàng)');
      });
    }

    function resolveSpeciesIdByInput(raw) {
      var q = foldText(raw);
      var list = getSpeciesList();
      var found = list.find(function (s) {
        return foldText(s.name) === q || q.indexOf(foldText(s.name)) !== -1 || foldText(s.latin) === q || q.indexOf(foldText(s.latin)) !== -1;
      });
      return found ? found.id : 'ray-nau';
    }

    function renderSavedDrafts() {
      if (!draftsContainer) return;
      domClear(draftsContainer);
      var store = window.WIKI_STORE;
      var curUser = (store && typeof store.getCurrentUser === 'function') ? store.getCurrentUser() : { id: 'usr-member', role: 'member' };
      var items = (store && typeof store.getVisibleObservations === 'function')
        ? store.getVisibleObservations(curUser.role, { includeDrafts: true }).filter(function (o) {
            return o.submittedBy === curUser.id || o.status === 'Nhap' || o.status === 'ChoDuyet1' || o.status === 'ChoDuyetLai';
          })
        : readJsonStorage(STORAGE_CONTRIB_DRAFTS, []);

      if (!Array.isArray(items) || !items.length) {
        draftsContainer.appendChild(domEl('p', {
          className: 'font-body text-body-md text-on-surface-muted',
          textContent: 'Chưa có bản nháp hay quan sát nào của bạn trong hàng đợi.'
        }));
        return;
      }

      items.slice(0, 8).forEach(function (d) {
        var spLabel = d.speciesName || d.species || 'Quan sát thực địa';
        var provLabel = d.province || 'An Giang';
        var stLabel = (store && typeof store.getStatusLabel === 'function') ? store.getStatusLabel(d.status) : (d.status || 'Bản nháp');
        var isDraft = d.status === 'Nhap' || d.status === 'Bản nháp';
        var canEdit = isDraft || d.status === 'ChoDuyetLai';
        var btns = domEl('div', { className: 'flex flex-wrap items-center gap-xs' });

        if (canEdit) {
          btns.appendChild(domEl('button', {
            type: 'button',
            className: 'obs-load-draft px-sm py-xs rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm',
            textContent: 'Sửa lại',
            onclick: function () {
              editingObsId = d.id || null;
              if (speciesInput) speciesInput.value = d.speciesName ? (d.speciesName + (d.latin ? ' (' + d.latin + ')' : '')) : spLabel;
              if (provinceSelect && d.province) provinceSelect.value = d.province;
              if (latInput && d.lat !== undefined) latInput.value = String(d.lat);
              if (lngInput && d.lng !== undefined) lngInput.value = String(d.lng);
              if (dateInput && d.observedAt) dateInput.value = d.observedAt;
              if (notesInput) notesInput.value = d.notes || '';
              updateCoordDisplay();
              notify('Đã nạp bản ghi vào biểu mẫu', spLabel + ' (' + provLabel + ')');
            }
          }));
        }
        if (isDraft && store && typeof store.updateObservation === 'function' && d.id) {
          btns.appendChild(domEl('button', {
            type: 'button',
            className: 'px-sm py-xs rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm',
            textContent: 'Gửi duyệt',
            onclick: function () {
              if (!checkRbacFunc('F_SUBMIT_OBSERVATION')) return;
              var res = store.updateObservation(d.id, { status: 'ChoDuyet1' });
              if (res && res.ok) {
                renderSavedDrafts();
                notify('Đã gửi duyệt 4 mắt', spLabel + ' đã vào hàng đợi kiểm duyệt.');
              }
            }
          }));
        }
        if (isDraft && store && typeof store.deleteObservation === 'function' && d.id) {
          btns.appendChild(domEl('button', {
            type: 'button',
            className: 'px-sm py-xs rounded border border-outline bg-surface-card hover:border-error font-body text-label-sm text-error',
            textContent: 'Xóa nháp',
            onclick: function () {
              var res = store.deleteObservation(d.id);
              if (res && res.ok) {
                if (editingObsId === d.id) editingObsId = null;
                renderSavedDrafts();
                notify('Đã xóa bản nháp', spLabel);
              }
            }
          }));
        }

        draftsContainer.appendChild(domEl('div', {
          className: 'p-sm rounded bg-surface border border-outline flex flex-wrap items-center justify-between gap-sm'
        }, [
          domEl('div', { className: 'min-w-0' }, [
            domEl('p', { className: 'font-body text-label-lg text-on-surface font-medium', textContent: spLabel + ' · ' + provLabel }),
            domEl('p', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: String(d.code || d.id || '') + ' · ' + String(d.lat || '') + ', ' + String(d.lng || '') + ' · ' + stLabel })
          ]),
          btns
        ]));
      });
    }

    function saveObservation(asDraft) {
      var spRaw = (speciesInput && speciesInput.value.trim()) || 'Rầy nâu (Nilaparvata lugens)';
      var spId = resolveSpeciesIdByInput(spRaw);
      var payload = {
        speciesId: spId,
        lifeStage: stageSelect ? stageSelect.value : '',
        province: provinceSelect ? provinceSelect.value : 'An Giang',
        observedAt: dateInput ? dateInput.value : '2026-03-14',
        lat: parseFloat((latInput && latInput.value.trim()) || '10.4218') || 10.4218,
        lng: parseFloat((lngInput && lngInput.value.trim()) || '105.1245') || 105.1245,
        notes: (notesInput ? notesInput.value.trim() : '') || 'Ghi nhận thực địa ĐBSCL',
        asDraft: !!asDraft,
        imageUrl: currentImageUrl
      };

      var store = window.WIKI_STORE;
      if (store) {
        var res;
        if (editingObsId && typeof store.updateObservation === 'function') {
          res = store.updateObservation(editingObsId, {
            province: payload.province,
            lat: payload.lat,
            lng: payload.lng,
            observedAt: payload.observedAt,
            notes: payload.notes,
            lifeStage: payload.lifeStage,
            status: asDraft ? 'Nhap' : 'ChoDuyet1'
          });
          if (res && res.ok && !asDraft) editingObsId = null;
        } else if (typeof store.submitObservation === 'function') {
          res = store.submitObservation(payload);
        }
        if (res && res.ok === false) {
          notify('Không thể lưu quan sát', res.error || 'Thiếu quyền thao tác.', true);
          return;
        }
        renderSavedDrafts();
        notify(
          asDraft ? 'Đã lưu bản nháp vào WIKI_STORE' : 'Đã gửi hồ sơ vào hàng đợi 4 mắt',
          spRaw + ' tại ' + payload.province + ' (' + payload.lat + ', ' + payload.lng + ')'
        );
        return;
      }

      var drafts = readJsonStorage(STORAGE_CONTRIB_DRAFTS, []);
      if (!Array.isArray(drafts)) drafts = [];
      drafts.unshift({
        species: spRaw,
        province: payload.province,
        lat: String(payload.lat),
        lng: String(payload.lng),
        notes: payload.notes,
        status: asDraft ? 'Bản nháp' : 'Đã gửi duyệt 4 mắt',
        savedAt: new Date().toLocaleTimeString('vi-VN')
      });
      writeJsonStorage(STORAGE_CONTRIB_DRAFTS, drafts.slice(0, 6));
      renderSavedDrafts();
      notify(asDraft ? 'Đã lưu bản nháp' : 'Đã gửi duyệt', spRaw);
    }

    var draftBtn = document.getElementById('obs-save-draft-btn');
    var submitBtn = document.getElementById('obs-submit-btn');
    if (draftBtn) draftBtn.addEventListener('click', function () { saveObservation(true); });
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_SUBMIT_OBSERVATION')) return;
        saveObservation(false);
      });
    }

    updateCoordDisplay();
    renderSavedDrafts();
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderSavedDrafts);
    }
  }

  // =========================================================================
  // 6. CHỈNH SỬA HỒ SƠ LOÀI, CÂY TRỒNG, BỆNH LÝ & TAXON (species-edit.html)
  // =========================================================================
  function initSpeciesEditPage() {
    var root = document.getElementById('species-edit');
    if (!root) return;

    var tabButtons = Array.prototype.slice.call(root.querySelectorAll('.ed-tab-btn'));
    var tabPanels = Array.prototype.slice.call(root.querySelectorAll('.ed-tab-panel'));
    var spSelect = document.getElementById('ed-species-select');
    var vnInput = document.getElementById('ed-vn');
    var sciInput = document.getElementById('ed-sci');
    var groupSelect = document.getElementById('ed-group');
    var iucnSelect = document.getElementById('ed-iucn');
    var orderInput = document.getElementById('ed-order');
    var provincesInput = document.getElementById('ed-provinces');
    var seasonsInput = document.getElementById('ed-seasons');
    var morphInput = document.getElementById('ed-morph');
    var ecoInput = document.getElementById('ed-eco');
    var reasonInput = document.getElementById('ed-reason');
    var diffContainer = document.getElementById('ed-diff-preview');
    var draftsHost = document.getElementById('ed-saved-drafts');
    var titleEl = document.getElementById('ed-page-title');
    var verBadge = document.getElementById('ed-version-badge');
    var saveBtn = document.getElementById('ed-save-btn');
    var draftOnlyBtn = document.getElementById('ed-draft-btn');

    var baseline = {
      id: 'ray-nau',
      vn: 'Rầy nâu',
      sci: 'Nilaparvata lugens (Stål, 1854)',
      morph: 'Trưởng thành có hai dạng cánh dài (di cư) và cánh ngắn (sinh sản tại chỗ). Thân màu nâu sẫm đồng nhất, đốt bàn chân sau có 1–3 gai nhỏ đặc trưng.',
      eco: 'Bùng phát khi gieo sạ dày, bón thừa đạm, phun thuốc sớm diệt thiên địch.'
    };

    function activateEditTab(tabKey) {
      tabButtons.forEach(function (btn) {
        var on = btn.dataset.editTab === tabKey;
        btn.setAttribute('aria-selected', String(on));
        btn.className = on
          ? 'ed-tab-btn px-md py-xs min-h-10 rounded bg-primary text-on-primary font-body text-label-lg transition-colors'
          : 'ed-tab-btn px-md py-xs min-h-10 rounded bg-surface border border-outline text-on-surface-muted hover:border-primary font-body text-label-lg transition-colors';
      });
      tabPanels.forEach(function (p) {
        p.hidden = p.id !== ('tab-' + tabKey);
      });
    }

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateEditTab(btn.dataset.editTab || 'species');
      });
    });

    function getEditablePool() {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleSpecies === 'function') {
        var role = (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') ? window.WIKI_ROLES.getRole() : 'expert';
        return window.WIKI_STORE.getVisibleSpecies(role, { includeDrafts: true });
      }
      return getSpeciesList();
    }

    function populateSpeciesDropdowns() {
      var list = getEditablePool();
      if (spSelect) {
        domClear(spSelect);
        spSelect.appendChild(domEl('option', { value: 'new', textContent: '+ Tạo hồ sơ loài mới (?id=new)' }));
        list.forEach(function (sp) {
          spSelect.appendChild(domEl('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' }));
        });
      }
      var plSelect = document.getElementById('pl-select');
      if (plSelect) {
        domClear(plSelect);
        plSelect.appendChild(domEl('option', { value: 'new', textContent: '+ Tạo hồ sơ cây trồng mới' }));
        list.filter(function (s) { return s.group === 'plant'; }).forEach(function (sp) {
          plSelect.appendChild(domEl('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' }));
        });
      }
      var dsSelect = document.getElementById('ds-select');
      if (dsSelect) {
        domClear(dsSelect);
        dsSelect.appendChild(domEl('option', { value: 'new', textContent: '+ Tạo hồ sơ bệnh lý mới' }));
        list.filter(function (s) { return s.group === 'disease'; }).forEach(function (sp) {
          dsSelect.appendChild(domEl('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' }));
        });
      }
      var txTarget = document.getElementById('tx-target-id');
      if (txTarget) {
        domClear(txTarget);
        list.forEach(function (sp) {
          txTarget.appendChild(domEl('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' }));
        });
      }
    }

    function loadBaseline(spId) {
      var list = getEditablePool();
      if (spId === 'new') {
        baseline = { id: 'new', vn: '', sci: '', morph: '', eco: '' };
        if (vnInput) vnInput.value = '';
        if (sciInput) sciInput.value = '';
        if (orderInput) orderInput.value = 'Hemiptera › Delphacidae';
        if (provincesInput) provincesInput.value = 'An Giang, Cần Thơ';
        if (seasonsInput) seasonsInput.value = 'Đông Xuân';
        if (morphInput) morphInput.value = '';
        if (ecoInput) ecoInput.value = '';
        if (reasonInput) reasonInput.value = 'Đề xuất tạo mới hồ sơ loài theo chuẩn Darwin Core';
        if (titleEl) titleEl.textContent = 'Tạo mới Hồ sơ Loài ĐBSCL';
        if (verBadge) verBadge.textContent = 'Mới · v1.0';
        renderDiff();
        return;
      }
      var sp = list.find(function (s) { return s.id === spId; }) || list[0];
      if (!sp) return;
      baseline = {
        id: sp.id,
        vn: sp.name,
        sci: sp.latin,
        morph: sp.morphology || sp.desc || '',
        eco: sp.ecology || ''
      };
      root.querySelectorAll('a[href^="species.html"]').forEach(function (a) {
        a.href = 'species.html?id=' + encodeURIComponent(sp.id);
      });
      if (vnInput) vnInput.value = baseline.vn;
      if (sciInput) sciInput.value = baseline.sci;
      if (groupSelect && sp.group) groupSelect.value = sp.group;
      if (iucnSelect && sp.iucn) iucnSelect.value = sp.iucn;
      if (orderInput) orderInput.value = sp.order || '';
      if (provincesInput) provincesInput.value = Array.isArray(sp.provinces) ? sp.provinces.join(', ') : '';
      if (seasonsInput) seasonsInput.value = Array.isArray(sp.seasons) ? sp.seasons.join(', ') : '';
      if (morphInput) morphInput.value = baseline.morph;
      if (ecoInput) ecoInput.value = baseline.eco;
      if (titleEl) titleEl.textContent = 'Cập nhật Hồ sơ Loài: ' + sp.name + ' (' + sp.latin + ')';
      if (verBadge) verBadge.textContent = 'Đề xuất sửa';
      renderDiff();
    }

    function renderDiff() {
      if (!diffContainer) return;
      domClear(diffContainer);
      var fields = [
        { label: 'Tên tiếng Việt', oldVal: baseline.vn, newVal: vnInput ? vnInput.value.trim() : baseline.vn },
        { label: 'Tên khoa học', oldVal: baseline.sci, newVal: sciInput ? sciInput.value.trim() : baseline.sci },
        { label: 'Hình thái học', oldVal: baseline.morph, newVal: morphInput ? morphInput.value.trim() : baseline.morph },
        { label: 'Sinh thái & IPM', oldVal: baseline.eco, newVal: ecoInput ? ecoInput.value.trim() : baseline.eco }
      ];
      var changed = fields.filter(function (f) { return f.oldVal !== f.newVal; });
      if (!changed.length) {
        diffContainer.appendChild(domEl('p', {
          className: 'font-body text-body-md text-on-surface-muted',
          textContent: 'Chưa có thay đổi nào so với phiên bản hiện hành. Hãy chỉnh sửa nội dung ở cột trái để xem Diff trực tiếp.'
        }));
        return;
      }
      changed.forEach(function (f) {
        diffContainer.appendChild(domEl('div', {
          className: 'p-sm rounded bg-surface border border-outline flex flex-col gap-xs'
        }, [
          domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted font-medium', textContent: f.label }),
          domEl('div', { className: 'font-mono text-mono-sm text-error line-through', textContent: '- ' + (f.oldVal || '(Trống)') }),
          domEl('div', { className: 'font-mono text-mono-sm text-primary-strong', textContent: '+ ' + f.newVal })
        ]));
      });
    }

    function renderSavedDraftsList() {
      if (!draftsHost || !window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return;
      domClear(draftsHost);
      var st = window.WIKI_STORE.getState();
      var revs = Array.isArray(st.speciesRevisions) ? st.speciesRevisions : [];
      if (!revs.length) {
        draftsHost.appendChild(domEl('p', {
          className: 'font-body text-body-md text-on-surface-muted',
          textContent: 'Chưa có bản nháp hoặc đề xuất nào trong WIKI_STORE.'
        }));
        return;
      }
      revs.slice(0, 8).forEach(function (rv) {
        var isDraft = rv.status === 'Nhap';
        var statusTxt = window.WIKI_STORE.getStatusLabel(rv.status);
        var btnRow = domEl('div', { className: 'flex flex-wrap items-center gap-xs mt-xs' }, [
          domEl('button', {
            type: 'button',
            className: 'px-xs py-1 rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm',
            textContent: 'Sửa lại',
            onclick: function () {
              activateEditTab(rv.kind === 'plant' ? 'plant' : (rv.kind === 'disease' ? 'disease' : 'species'));
              if (rv.kind === 'plant') {
                if (document.getElementById('pl-vn')) document.getElementById('pl-vn').value = rv.name || '';
                if (document.getElementById('pl-sci')) document.getElementById('pl-sci').value = rv.latin || '';
                if (document.getElementById('pl-morph')) document.getElementById('pl-morph').value = rv.morphology || '';
                if (document.getElementById('pl-eco')) document.getElementById('pl-eco').value = rv.ecology || '';
                if (document.getElementById('pl-reason')) document.getElementById('pl-reason').value = rv.reason || '';
              } else if (rv.kind === 'disease') {
                if (document.getElementById('ds-vn')) document.getElementById('ds-vn').value = rv.name || '';
                if (document.getElementById('ds-sci')) document.getElementById('ds-sci').value = rv.latin || '';
                if (document.getElementById('ds-morph')) document.getElementById('ds-morph').value = rv.morphology || '';
                if (document.getElementById('ds-eco')) document.getElementById('ds-eco').value = rv.ecology || '';
                if (document.getElementById('ds-reason')) document.getElementById('ds-reason').value = rv.reason || '';
              } else {
                if (spSelect && rv.speciesId) spSelect.value = rv.speciesId;
                if (vnInput) vnInput.value = rv.name || '';
                if (sciInput) sciInput.value = rv.latin || '';
                if (morphInput) morphInput.value = rv.morphology || '';
                if (ecoInput) ecoInput.value = rv.ecology || '';
                if (reasonInput) reasonInput.value = rv.reason || '';
                renderDiff();
              }
              notify('Đã nạp bản đề xuất vào trình biên tập', rv.name || rv.id);
            }
          })
        ]);
        if (isDraft) {
          btnRow.appendChild(domEl('button', {
            type: 'button',
            className: 'px-xs py-1 rounded bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm',
            textContent: 'Gửi duyệt 4 mắt',
            onclick: function () {
              if (!checkRbacFunc('F_EDIT_SPECIES')) return;
              var res = window.WIKI_STORE.upsertSpeciesEntity({
                id: rv.speciesId || 'new',
                kind: rv.kind || 'species',
                group: rv.group || 'insect',
                name: rv.name,
                latin: rv.latin,
                order: rv.order,
                iucn: rv.iucn,
                provinces: rv.provinces,
                seasons: rv.seasons,
                morphology: rv.morphology,
                ecology: rv.ecology,
                reason: rv.reason,
                asDraft: false
              });
              if (res && res.ok) {
                renderSavedDraftsList();
                notify('Đã chuyển sang Chờ duyệt 4 mắt', rv.name);
              }
            }
          }));
          btnRow.appendChild(domEl('button', {
            type: 'button',
            className: 'px-xs py-1 rounded border border-outline bg-surface-card hover:border-error font-body text-label-sm text-error',
            textContent: 'Xóa nháp',
            onclick: function () {
              var res = window.WIKI_STORE.deleteOrArchiveSpeciesEntity(rv.speciesId || rv.id, true);
              if (res && res.ok) {
                populateSpeciesDropdowns();
                renderSavedDraftsList();
                notify('Đã xóa bản nháp', rv.name || rv.id);
              }
            }
          }));
        }
        draftsHost.appendChild(domEl('div', {
          className: 'p-sm rounded bg-surface border border-outline flex flex-col'
        }, [
          domEl('div', { className: 'flex items-center justify-between gap-xs' }, [
            domEl('strong', { className: 'font-body text-label-lg text-on-surface', textContent: rv.name || rv.speciesId }),
            domEl('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: statusTxt })
          ]),
          domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: (rv.kind || 'species') + ' · ' + (rv.id || '') }),
          btnRow
        ]));
      });
    }

    function renderTaxonList() {
      var txList = document.getElementById('tx-list');
      if (!txList || !window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return;
      domClear(txList);
      var changes = window.WIKI_STORE.getState().taxonChanges || [];
      if (!changes.length) {
        txList.appendChild(domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Chưa có đề xuất Taxon hay tên đồng nghĩa nào.' }));
        return;
      }
      changes.slice(0, 10).forEach(function (tx) {
        var stLabel = window.WIKI_STORE.getStatusLabel(tx.status);
        txList.appendChild(domEl('div', { className: 'p-sm rounded bg-surface border border-outline flex flex-wrap items-center justify-between gap-sm' }, [
          domEl('div', { className: 'min-w-0' }, [
            domEl('p', { className: 'font-body text-label-lg text-on-surface font-medium', textContent: (tx.synonymName || tx.nodeName || tx.newGenus || tx.id) + ' (' + (tx.kind || 'synonym') + ')' }),
            domEl('p', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: (tx.targetSpeciesId || '') + ' · ' + stLabel + (tx.doi ? (' · ' + tx.doi) : '') })
          ]),
          domEl('button', {
            type: 'button',
            className: 'px-sm py-xs rounded border border-outline bg-surface-card hover:border-error font-body text-label-sm text-error',
            textContent: 'Xóa',
            onclick: function () {
              var res = window.WIKI_STORE.deleteTaxonSynonym(tx.id);
              if (res && res.ok) {
                renderTaxonList();
                notify('Đã xóa đề xuất Taxon', tx.synonymName || tx.id);
              }
            }
          })
        ]));
      });
    }

    populateSpeciesDropdowns();
    if (spSelect) {
      var params = new URLSearchParams(location.search);
      var reqId = params.get('id');
      if (reqId === 'new') {
        spSelect.value = 'new';
      } else if (reqId && Array.prototype.slice.call(spSelect.options).some(function (o) { return o.value === reqId; })) {
        spSelect.value = reqId;
      } else if (spSelect.options.length > 1) {
        spSelect.selectedIndex = 1;
      }
      spSelect.addEventListener('change', function () { loadBaseline(spSelect.value); });
      loadBaseline(spSelect.value);
    }

    [vnInput, sciInput, morphInput, ecoInput, reasonInput].forEach(function (el) {
      if (el) el.addEventListener('input', renderDiff);
    });

    function persistSpeciesTab(asDraft) {
      var nameVal = vnInput ? vnInput.value.trim() : '';
      var sciVal = sciInput ? sciInput.value.trim() : '';
      if (!nameVal || !sciVal) {
        notify('Thiếu thông tin bắt buộc', 'Vui lòng nhập đủ Tên tiếng Việt và Tên khoa học.', true);
        return;
      }
      var store = window.WIKI_STORE;
      if (store && typeof store.upsertSpeciesEntity === 'function') {
        var res = store.upsertSpeciesEntity({
          id: (spSelect && spSelect.value) || baseline.id || 'new',
          kind: 'species',
          group: groupSelect ? groupSelect.value : 'insect',
          name: nameVal,
          latin: sciVal,
          order: orderInput ? orderInput.value.trim() : '',
          iucn: iucnSelect ? iucnSelect.value : 'LC',
          provinces: (provincesInput ? provincesInput.value : '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
          seasons: (seasonsInput ? seasonsInput.value : '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
          morphology: morphInput ? morphInput.value.trim() : '',
          ecology: ecoInput ? ecoInput.value.trim() : '',
          reason: reasonInput ? reasonInput.value.trim() : '',
          asDraft: !!asDraft
        });
        if (!res.ok) {
          notify('Không thể lưu hồ sơ loài', res.error || 'Thiếu quyền thao tác.', true);
          return;
        }
        populateSpeciesDropdowns();
        renderSavedDraftsList();
        notify(asDraft ? 'Đã lưu nháp hồ sơ loài' : 'Đã gửi duyệt 4 mắt (BR-06)', nameVal + ' (' + sciVal + ')');
      }
    }

    if (draftOnlyBtn) draftOnlyBtn.addEventListener('click', function () { persistSpeciesTab(true); });
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_EDIT_SPECIES')) return;
        persistSpeciesTab(false);
      });
    }

    // Tab 2: Cây trồng & Thực vật
    var plSelect = document.getElementById('pl-select');
    if (plSelect) {
      plSelect.addEventListener('change', function () {
        var sp = getEditablePool().find(function (s) { return s.id === plSelect.value; });
        if (document.getElementById('pl-vn')) document.getElementById('pl-vn').value = sp ? sp.name : '';
        if (document.getElementById('pl-sci')) document.getElementById('pl-sci').value = sp ? sp.latin : '';
        if (document.getElementById('pl-provinces')) document.getElementById('pl-provinces').value = sp && sp.provinces ? sp.provinces.join(', ') : 'Cần Thơ, An Giang';
        if (document.getElementById('pl-seasons')) document.getElementById('pl-seasons').value = sp && sp.seasons ? sp.seasons.join(', ') : 'Đông Xuân';
        if (document.getElementById('pl-morph')) document.getElementById('pl-morph').value = sp ? (sp.morphology || sp.desc || '') : '';
        if (document.getElementById('pl-eco')) document.getElementById('pl-eco').value = sp ? (sp.ecology || '') : '';
      });
    }
    function submitPlantTab(asDraft) {
      var nm = document.getElementById('pl-vn') ? document.getElementById('pl-vn').value.trim() : '';
      var sc = document.getElementById('pl-sci') ? document.getElementById('pl-sci').value.trim() : '';
      if (!nm || !sc) { notify('Thiếu thông tin cây trồng', 'Nhập tên cây và tên khoa học.', true); return; }
      if (window.WIKI_STORE) {
        var res = window.WIKI_STORE.upsertSpeciesEntity({
          id: (plSelect && plSelect.value) || 'new',
          kind: 'plant',
          group: 'plant',
          name: nm,
          latin: sc,
          provinces: (document.getElementById('pl-provinces').value || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
          seasons: (document.getElementById('pl-seasons').value || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
          morphology: document.getElementById('pl-morph').value.trim(),
          ecology: document.getElementById('pl-eco').value.trim(),
          reason: document.getElementById('pl-reason').value.trim(),
          asDraft: !!asDraft
        });
        if (!res.ok) { notify('Lỗi lưu cây trồng', res.error, true); return; }
        populateSpeciesDropdowns();
        renderSavedDraftsList();
        notify(asDraft ? 'Đã lưu nháp cây trồng' : 'Đã gửi duyệt cây trồng', nm);
      }
    }
    var plDraft = document.getElementById('pl-draft-btn');
    var plSave = document.getElementById('pl-save-btn');
    if (plDraft) plDraft.addEventListener('click', function () { submitPlantTab(true); });
    if (plSave) plSave.addEventListener('click', function () { if (checkRbacFunc('F_EDIT_SPECIES')) submitPlantTab(false); });

    // Tab 3: Bệnh lý & IPM
    var dsSelect = document.getElementById('ds-select');
    if (dsSelect) {
      dsSelect.addEventListener('change', function () {
        var sp = getEditablePool().find(function (s) { return s.id === dsSelect.value; });
        if (document.getElementById('ds-vn')) document.getElementById('ds-vn').value = sp ? sp.name : '';
        if (document.getElementById('ds-sci')) document.getElementById('ds-sci').value = sp ? sp.latin : '';
        if (document.getElementById('ds-morph')) document.getElementById('ds-morph').value = sp ? (sp.morphology || sp.desc || '') : '';
        if (document.getElementById('ds-eco')) document.getElementById('ds-eco').value = sp ? (sp.ecology || '') : '';
      });
    }
    function submitDiseaseTab(asDraft) {
      var nm = document.getElementById('ds-vn') ? document.getElementById('ds-vn').value.trim() : '';
      var sc = document.getElementById('ds-sci') ? document.getElementById('ds-sci').value.trim() : '';
      if (!nm || !sc) { notify('Thiếu thông tin bệnh lý', 'Nhập tên bệnh và tác nhân gây bệnh.', true); return; }
      if (window.WIKI_STORE) {
        var host = document.getElementById('ds-host') ? document.getElementById('ds-host').value.trim() : '';
        var thr = document.getElementById('ds-threshold') ? document.getElementById('ds-threshold').value.trim() : '';
        var ecoVal = (document.getElementById('ds-eco').value.trim() || '') + (host ? (' · Ký chủ: ' + host) : '') + (thr ? (' · Ngưỡng EIL: ' + thr) : '');
        var res = window.WIKI_STORE.upsertSpeciesEntity({
          id: (dsSelect && dsSelect.value) || 'new',
          kind: 'disease',
          group: 'disease',
          name: nm,
          latin: sc,
          morphology: document.getElementById('ds-morph').value.trim(),
          ecology: ecoVal,
          reason: document.getElementById('ds-reason').value.trim(),
          asDraft: !!asDraft
        });
        if (!res.ok) { notify('Lỗi lưu bệnh lý', res.error, true); return; }
        populateSpeciesDropdowns();
        renderSavedDraftsList();
        notify(asDraft ? 'Đã lưu nháp bệnh lý' : 'Đã gửi duyệt bệnh lý', nm);
      }
    }
    var dsDraft = document.getElementById('ds-draft-btn');
    var dsSave = document.getElementById('ds-save-btn');
    if (dsDraft) dsDraft.addEventListener('click', function () { submitDiseaseTab(true); });
    if (dsSave) dsSave.addEventListener('click', function () { if (checkRbacFunc('F_EDIT_SPECIES')) submitDiseaseTab(false); });

    // Tab 4: Đề xuất Taxon & Tên đồng nghĩa
    var txSubmit = document.getElementById('tx-submit-btn');
    if (txSubmit) {
      txSubmit.addEventListener('click', function () {
        if (!checkRbacFunc('F_EDIT_SPECIES')) return;
        if (!window.WIKI_STORE) return;
        var kind = document.getElementById('tx-change-kind').value;
        var targetId = document.getElementById('tx-target-id').value;
        var synName = document.getElementById('tx-syn-name').value.trim();
        var newGenus = document.getElementById('tx-new-genus').value.trim();
        var doi = document.getElementById('tx-doi').value.trim();
        var reason = document.getElementById('tx-reason').value.trim();
        if (!synName && !newGenus) {
          notify('Thiếu thông tin Taxon', 'Nhập tên đồng nghĩa hoặc chi/bậc mới.', true);
          return;
        }
        var res = window.WIKI_STORE.upsertTaxonChange({
          kind: kind,
          targetSpeciesId: targetId,
          synonymName: synName,
          newGenus: newGenus,
          nodeName: kind === 'node' ? synName : '',
          parentName: kind === 'node' ? newGenus : '',
          doi: doi,
          reason: reason
        });
        if (!res.ok) { notify('Lỗi gửi đề xuất Taxon', res.error, true); return; }
        document.getElementById('tx-syn-name').value = '';
        renderTaxonList();
        notify('Đã gửi đề xuất Taxon (4 mắt)', synName || newGenus);
      });
    }

    renderDiff();
    renderSavedDraftsList();
    renderTaxonList();
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(function () {
        renderSavedDraftsList();
        renderTaxonList();
      });
    }
  }

  // =========================================================================
  // 7. CỘNG ĐỒNG, SỰ KIỆN, HỌC TẬP QUIZ, TRẠM THỰC ĐỊA & TIN TỨC
  // =========================================================================
  function initCommunityPage() {
    var root = document.getElementById('community-hub');
    if (!root) return;

    var filterBtns = Array.prototype.slice.call(root.querySelectorAll('.comm-filter-btn'));
    var posts = Array.prototype.slice.call(root.querySelectorAll('.comm-post'));
    var searchInput = document.getElementById('comm-search');

    var activeCat = 'all';

    function applyFilter() {
      var q = foldText(searchInput ? searchInput.value : '');
      posts.forEach(function (post) {
        var cat = post.dataset.category || '';
        var txt = foldText(post.textContent);
        var matchC = activeCat === 'all' || cat === activeCat;
        var matchQ = !q || txt.indexOf(q) !== -1;
        post.hidden = !(matchC && matchQ);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.dataset.cat || 'all';
        updateTabStyles(
          filterBtns,
          btn,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        applyFilter();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyFilter);
  }

  function initEventsPage() {
    var root = document.getElementById('events-bioblitz');
    if (!root) return;

    var filterBtns = Array.prototype.slice.call(root.querySelectorAll('.event-filter-btn'));
    var cards = Array.prototype.slice.call(root.querySelectorAll('.event-card'));
    var regState = readJsonStorage(STORAGE_EVENT_REG, {});

    // Bổ sung 4 sự kiện BioBlitz thực địa mới phủ khắp ĐBSCL + tải lịch .ics
    var firstEventCard = cards[0];
    if (firstEventCard && firstEventCard.parentNode && !root.querySelector('[data-event-id="bb-vinhlong-2027"]')) {
      var extraEvents = [
        { id: 'bb-angiang-2027', region: 'an-giang', date: '10/01/2027', dtStart: '20270110T063000', title: 'BioBlitz Thiên địch & Bờ hoa Tứ giác Long Xuyên', place: 'Thoại Sơn, An Giang', desc: 'Khảo sát mật độ Nhện sói, Bọ xít mù xanh và Ong ký sinh trứng rầy vụ Đông Xuân cùng Viện Lúa ĐBSCL.' },
        { id: 'bb-vinhlong-2027', region: 'vinh-long', date: '24/01/2027', dtStart: '20270124T073000', title: 'Khảo sát Kiến vàng & Côn trùng Vườn Cam Cù lao', place: 'Tam Bình, Vĩnh Long', desc: 'Đánh giá mô hình nuôi Kiến vàng Oecophylla cắt đứt véc-tơ Rầy chổng cánh truyền bệnh Greening.' },
        { id: 'bb-camau-2027', region: 'ca-mau', date: '08/02/2027', dtStart: '20270208T070000', title: 'Số hóa Đước đôi & Mắm trắng Bãi bồi Đất Mũi', place: 'VQG Mũi Cà Mau', desc: 'Đo sinh trưởng đai rừng ngập mặn tiên phong, ghi nhận mẫu Herbarium và tín hiệu âm thanh ong mật.' },
        { id: 'bb-langsen-2027', region: 'dong-thap', date: '21/02/2027', dtStart: '20270221T060000', title: 'Quan trắc Sếu đầu đỏ & Đồng cỏ năng kim Láng Sen', place: 'KBT Láng Sen · Tây Ninh (Long An cũ)', desc: 'Đếm đàn chim nước di cư mùa khô dưới hướng dẫn kiểm lâm; áp dụng quy chuẩn bảo mật tọa độ 5×5 km.' }
      ];
      extraEvents.forEach(function (ev) {
        var card = domEl('article', {
          className: 'event-card bg-surface-card border border-outline rounded-lg p-lg flex flex-col gap-sm soft-card',
          dataset: { region: ev.region }
        }, [
          domEl('div', { className: 'flex items-center justify-between gap-xs' }, [
            domEl('span', { className: 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm', textContent: 'BioBlitz 2027' }),
            domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: ev.date })
          ]),
          domEl('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: ev.title }),
          domEl('p', { className: 'font-body text-label-sm text-primary-strong', textContent: ev.place }),
          domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: ev.desc }),
          domEl('div', { className: 'mt-auto pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-xs' }, [
            domEl('button', {
              type: 'button',
              className: 'event-reg-btn px-md py-xs rounded bg-primary text-on-primary font-body text-label-sm',
              dataset: { eventId: ev.id, eventTitle: ev.title },
              textContent: 'Đăng ký tham gia'
            }),
            domEl('button', {
              type: 'button',
              className: 'event-ics-btn px-sm py-xs rounded border border-outline bg-surface hover:border-primary font-mono text-mono-sm text-on-surface-muted',
              dataset: { dt: ev.dtStart, title: ev.title, place: ev.place },
              textContent: 'Lưu lịch .ics'
            })
          ])
        ]);
        firstEventCard.parentNode.appendChild(card);
        cards.push(card);
      });
      root.querySelectorAll('.event-ics-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Biosphere Wiki DBSCL//BioBlitz//VI',
            'BEGIN:VEVENT',
            'DTSTART:' + btn.dataset.dt,
            'SUMMARY:' + btn.dataset.title,
            'LOCATION:' + btn.dataset.place,
            'END:VEVENT',
            'END:VCALENDAR'
          ].join('\r\n');
          downloadTextFile('bioblitz-' + btn.dataset.dt + '.ics', ics, 'text/calendar;charset=utf-8');
          notify('Đã tạo tệp lịch BioBlitz (.ics)', btn.dataset.title);
        });
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var region = btn.dataset.region || 'all';
        updateTabStyles(
          filterBtns,
          btn,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        cards.forEach(function (card) {
          card.hidden = !(region === 'all' || (card.dataset.region || '') === region);
        });
      });
    });

    root.querySelectorAll('.event-reg-btn').forEach(function (btn) {
      var evId = btn.dataset.eventId;
      var evTitle = btn.dataset.eventTitle || 'Sự kiện BioBlitz';
      var isRemind = btn.dataset.mode === 'remind';

      function syncBtn() {
        if (evId && regState[evId]) {
          btn.textContent = isRemind ? 'Đã đặt lịch nhắc' : 'Đã đăng ký tham gia';
          btn.classList.remove('bg-primary', 'text-on-primary');
          btn.classList.add('bg-primary/10', 'text-primary-strong', 'border', 'border-primary');
        }
      }
      syncBtn();

      btn.addEventListener('click', function () {
        if (!evId) return;
        regState[evId] = !regState[evId];
        writeJsonStorage(STORAGE_EVENT_REG, regState);
        if (regState[evId]) {
          syncBtn();
          notify(isRemind ? 'Đã đặt lịch nhắc sự kiện' : 'Đăng ký BioBlitz thành công', evTitle);
        } else {
          btn.textContent = isRemind ? 'Nhắc lịch cho tôi' : 'Đăng ký tham gia';
          btn.classList.remove('bg-primary/10', 'text-primary-strong', 'border', 'border-primary');
          if (!isRemind) btn.classList.add('bg-primary', 'text-on-primary');
          notify('Đã hủy đăng ký', evTitle);
        }
      });
    });
  }

  function initLearnPage() {
    var root = document.getElementById('learning-hub');
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('.learn-tab'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.learn-panel'));

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        updateTabStyles(
          tabs,
          tab,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        panels.forEach(function (p) { p.hidden = true; });
        var target = document.getElementById('tab-' + tab.dataset.tab);
        if (target) target.hidden = false;
      });
    });

    // Bộ câu hỏi trắc nghiệm Quiz chấm điểm trực tiếp: nạp đầy đủ 30 câu từ WIKI_QUIZ_BANK + lọc chuyên đề/độ khó + đề thi nhanh 10 câu + Streak
    var imgDir = '../assets/stitch/p_learning_h_c_t_p_quiz_t_i_n_hoc_tap_biosphere_wiki_bscl/';
    var speciesMap = {};
    getSpeciesList().forEach(function (sp) { speciesMap[sp.id] = sp; });
    var ALL_QUESTIONS = (Array.isArray(window.WIKI_QUIZ_BANK) && window.WIKI_QUIZ_BANK.length)
      ? window.WIKI_QUIZ_BANK.map(function (item) {
          var sp = speciesMap[item.speciesId];
          return {
            id: item.id,
            group: item.group,
            groupLabel: item.groupLabel,
            difficulty: item.difficulty || 'Trung bình',
            img: sp && sp.image ? ('../' + sp.image) : (imgDir + 'image_2.png'),
            caption: (item.groupLabel || 'Kiến thức ĐBSCL') + ' · Mức: ' + (item.difficulty || 'Trung bình') + ' · Nguồn: ' + (item.ref || 'BR-02'),
            q: item.question,
            options: item.options,
            answer: item.answerIndex,
            explain: item.explanation
          };
        })
      : [];

    var QUESTIONS = ALL_QUESTIONS.slice();
    var qIndex = 0;
    var score = 0;
    var streak = 0;
    var bestScore = Number(localStorage.getItem('wiki_quiz_best_v1') || 0);
    var answered = false;

    var qImg = document.getElementById('quiz-img');
    var qCaption = document.getElementById('quiz-caption');
    var qCounter = document.getElementById('quiz-counter');
    var qScoreEl = document.getElementById('quiz-score');
    var qProgress = document.getElementById('quiz-progress');
    var qTitle = document.getElementById('quiz-question');
    var qOptionsBox = document.getElementById('quiz-options');
    var qExplainBox = document.getElementById('quiz-explain-box');
    var qExplainText = document.getElementById('quiz-explain-text');
    var qNextBtn = document.getElementById('quiz-next-btn');
    var qResetBtn = document.getElementById('quiz-reset-btn');
    var quizTabBtn = root.querySelector('.learn-tab[data-tab="quiz"]');

    // Chèn thanh lọc chuyên đề, độ khó & đề thi nhanh 10 câu ngay trên tab Quiz
    var tabQuizEl = document.getElementById('tab-quiz');
    if (tabQuizEl && ALL_QUESTIONS.length && !document.getElementById('quiz-filter-bar')) {
      var groupMap = {};
      ALL_QUESTIONS.forEach(function (q) { groupMap[q.group] = q.groupLabel; });
      var groupSel = domEl('select', {
        id: 'quiz-group-select',
        ariaLabel: 'Lọc chuyên đề Quiz',
        className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-label-sm text-on-surface'
      }, [domEl('option', { value: 'all', textContent: 'Tất cả chuyên đề (' + ALL_QUESTIONS.length + ' câu)' })]);
      Object.keys(groupMap).sort().forEach(function (k) {
        groupSel.appendChild(domEl('option', { value: k, textContent: groupMap[k] }));
      });
      var diffSel = domEl('select', {
        id: 'quiz-diff-select',
        ariaLabel: 'Lọc độ khó Quiz',
        className: 'px-sm py-xs rounded border border-outline bg-surface font-body text-label-sm text-on-surface'
      }, [
        domEl('option', { value: 'all', textContent: 'Mọi độ khó' }),
        domEl('option', { value: 'Cơ bản', textContent: 'Cơ bản' }),
        domEl('option', { value: 'Trung bình', textContent: 'Trung bình' }),
        domEl('option', { value: 'Nâng cao', textContent: 'Nâng cao' })
      ]);
      var shuffleBtn = domEl('button', {
        type: 'button',
        id: 'quiz-shuffle-10',
        className: 'px-sm py-xs rounded bg-primary text-on-primary font-body text-label-sm',
        textContent: 'Đề thi nhanh 10 câu'
      });
      var filterBar = domEl('div', {
        id: 'quiz-filter-bar',
        className: 'mb-md p-md rounded-lg bg-surface-card border border-outline flex flex-wrap items-center justify-between gap-sm'
      }, [
        domEl('div', { className: 'flex flex-wrap items-center gap-xs' }, [groupSel, diffSel, shuffleBtn]),
        domEl('span', { id: 'quiz-streak-badge', className: 'font-mono text-mono-sm text-primary-strong', textContent: 'Chuỗi đúng: 0 · Kỷ lục: ' + bestScore + 'đ' })
      ]);
      tabQuizEl.insertBefore(filterBar, tabQuizEl.firstChild);

      function applyQuizFilter(limitTen) {
        var grp = document.getElementById('quiz-group-select').value;
        var diff = document.getElementById('quiz-diff-select').value;
        var pool = ALL_QUESTIONS.filter(function (item) {
          return (grp === 'all' || item.group === grp) && (diff === 'all' || item.difficulty === diff);
        });
        if (!pool.length) pool = ALL_QUESTIONS.slice();
        if (limitTen) {
          pool = pool.slice();
          for (var i = pool.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
          }
          pool = pool.slice(0, Math.min(10, pool.length));
        }
        QUESTIONS = pool;
        qIndex = 0;
        score = 0;
        streak = 0;
        renderQuestion();
      }

      document.getElementById('quiz-group-select').addEventListener('change', function () { applyQuizFilter(false); });
      document.getElementById('quiz-diff-select').addEventListener('change', function () { applyQuizFilter(false); });
      document.getElementById('quiz-shuffle-10').addEventListener('click', function () {
        applyQuizFilter(true);
        notify('Đã tạo đề thi nhanh 10 câu ngẫu nhiên', 'Trả lời liên tiếp để tăng chuỗi Streak!');
      });
    }

    function renderQuestion() {
      if (!qTitle || !qOptionsBox || !QUESTIONS.length) return;
      var item = QUESTIONS[qIndex];
      answered = false;
      if (qImg) qImg.src = item.img;
      if (qCaption) qCaption.textContent = item.caption;
      if (qCounter) qCounter.textContent = 'CÂU ' + (qIndex + 1) + ' / ' + QUESTIONS.length;
      if (qScoreEl) qScoreEl.textContent = 'Điểm hiện tại: ' + score + '/' + (QUESTIONS.length * 20);
      if (qProgress) qProgress.style.width = Math.round(((qIndex + 1) / QUESTIONS.length) * 100) + '%';
      if (quizTabBtn) quizTabBtn.textContent = 'Quiz tương tác (' + (qIndex + 1) + '/' + QUESTIONS.length + ')';
      var streakEl = document.getElementById('quiz-streak-badge');
      if (streakEl) streakEl.textContent = 'Chuỗi đúng: ' + streak + ' · Kỷ lục: ' + bestScore + 'đ';
      qTitle.textContent = item.q;
      if (qExplainBox) qExplainBox.hidden = true;
      if (qNextBtn) qNextBtn.textContent = (qIndex === QUESTIONS.length - 1) ? 'Xem tổng kết' : 'Câu tiếp theo →';

      var letters = ['A', 'B', 'C', 'D'];
      domClear(qOptionsBox);
      item.options.forEach(function (opt, idx) {
        qOptionsBox.appendChild(domEl('button', {
          type: 'button',
          dataset: { opt: String(idx) },
          className: 'quiz-opt-btn text-left p-md rounded bg-surface border border-outline hover:border-primary font-body text-body-md text-on-surface transition-colors'
        }, [
          domEl('strong', { textContent: letters[idx] + '. ' }),
          String(opt || '')
        ]));
      });

      qOptionsBox.querySelectorAll('.quiz-opt-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var chosen = Number(btn.dataset.opt);
          var correct = item.answer;

          qOptionsBox.querySelectorAll('.quiz-opt-btn').forEach(function (b) {
            var bIdx = Number(b.dataset.opt);
            b.disabled = true;
            if (bIdx === correct) {
              b.className = 'quiz-opt-btn text-left p-md rounded bg-primary/10 border-2 border-primary font-body text-body-md text-primary-strong font-medium';
            } else if (bIdx === chosen && chosen !== correct) {
              b.className = 'quiz-opt-btn text-left p-md rounded bg-error/10 border-2 border-error font-body text-body-md text-error';
            }
          });

          if (chosen === correct) {
            score += 20;
            streak += 1;
            if (score > bestScore) {
              bestScore = score;
              try { localStorage.setItem('wiki_quiz_best_v1', String(bestScore)); } catch (_) {}
            }
            notify('Chính xác (+20 điểm · Chuỗi ' + streak + ')', 'Tổng điểm: ' + score + '/' + (QUESTIONS.length * 20));
          } else {
            streak = 0;
            notify('Chưa chính xác', 'Hãy xem phần giải thích khoa học bên dưới.', true);
          }

          if (qScoreEl) qScoreEl.textContent = 'Điểm hiện tại: ' + score + '/' + (QUESTIONS.length * 20);
          var stBadge = document.getElementById('quiz-streak-badge');
          if (stBadge) stBadge.textContent = 'Chuỗi đúng: ' + streak + ' · Kỷ lục: ' + bestScore + 'đ';
          if (qExplainText) qExplainText.textContent = item.explain;
          if (qExplainBox) qExplainBox.hidden = false;
        });
      });
    }

    if (qNextBtn) {
      qNextBtn.addEventListener('click', function () {
        if (qIndex < QUESTIONS.length - 1) {
          qIndex++;
          renderQuestion();
        } else {
          notify('Hoàn thành bài Quiz!', 'Bạn đạt ' + score + '/' + (QUESTIONS.length * 20) + ' điểm.');
          if (qExplainBox && qExplainText) {
            qExplainText.textContent = 'Bạn đã hoàn thành toàn bộ ' + QUESTIONS.length + ' câu hỏi với tổng điểm ' + score + '/' + (QUESTIONS.length * 20) + '. Nhấn "Làm lại từ đầu" hoặc "Đề thi nhanh 10 câu" để ôn tập tiếp.';
            qExplainBox.hidden = false;
          }
        }
      });
    }

    if (qResetBtn) {
      qResetBtn.addEventListener('click', function () {
        qIndex = 0;
        score = 0;
        streak = 0;
        renderQuestion();
        notify('Đã khởi động lại bài Quiz', 'Chúc bạn đạt điểm tối đa!');
      });
    }

    renderQuestion();

    // Mở rộng Từ điển Thuật ngữ Việt - Anh thêm 20 thuật ngữ chuẩn ĐBSCL & hệ thống
    var glossaryBody = root.querySelector('#tab-glossary tbody');
    if (glossaryBody && !glossaryBody.dataset.expandedGlossary) {
      glossaryBody.dataset.expandedGlossary = '1';
      var extraTerms = [
        ['Rầy cánh dài / cánh ngắn', 'Macropterous / Brachypterous', 'Hai hình thái cánh của rầy nâu: cánh dài bay di cư xa theo gió, cánh ngắn đẻ trứng nhiều tại chỗ.'],
        ['Rễ thở ngập mặn', 'Pneumatophore', 'Hệ rễ mọc ngược lên khỏi lớp bùn yếm khí của cây Mắm trắng giúp trao đổi oxy khi triều rút.'],
        ['Rễ chống chân nôm', 'Stilt / Prop root', 'Hệ rễ chống nổi trên mặt bùn của Đước đôi giúp bám giữ bãi bồi và tiêu tán sóng biển.'],
        ['Cỏ năng kim', 'Eleocharis dulcis', 'Loài cỏ củ thủy sinh là nguồn thức ăn sống còn của Sếu đầu đỏ mùa khô tại VQG Tràm Chim.'],
        ['Ngưỡng phòng trừ kinh tế', 'Economic Injury Level (EIL)', 'Mật độ dịch hại tối thiểu bắt đầu gây thiệt hại vượt chi phí phòng trừ; cơ sở kích hoạt IPM.'],
        ['Ruộng lúa bờ hoa', 'Ecological Engineering', 'Trồng hoa ven bờ ruộng nuôi ong ký sinh, nhện sói và bọ rùa giúp giảm 30–40% thuốc trừ sâu.'],
        ['Bệnh Vàng lá Greening', 'Huanglongbing (HLB)', 'Bệnh vi khuẩn mạch libe nguy hiểm trên cam quýt do Rầy chổng cánh truyền bệnh.'],
        ['Thiên địch ký sinh trứng', 'Egg Parasitoid', 'Ong siêu nhỏ như Anagrus hoặc Trichogramma đẻ trứng vào trong trứng sâu hại để diệt từ phôi.'],
        ['Đất phèn hoạt động', 'Active Acid Sulfate Soil', 'Đất vùng Đồng Tháp Mười & Tứ giác Long Xuyên có pH thấp (3.5–5.0), đặc trưng rừng Tràm cừ.'],
        ['Xâm nhập mặn (‰)', 'Salinity Intrusion', 'Độ muối hòa tan tính bằng gam muối/lít nước; > 1‰ đã gây nguy hiểm cho vườn Sầu riêng Ri6.'],
        ['Chỉ số đa dạng Shannon H\'', 'Shannon Diversity Index', 'Thước đo mức độ phong phú và cân bằng quần xã sinh vật tại một sinh cảnh khảo sát.'],
        ['Đồ thị tương tác GloBI', 'Global Biotic Interactions', 'Kho chuẩn hóa quan hệ sinh học (PREYS_ON, PARASITIZES, POLLINATES, VECTOR_OF) kèm DOI.'],
        ['Mô hình thuộc tính EAV', 'Entity–Attribute–Value', 'Thiết kế TaxonFeature + FeatureValue lưu đặc trưng hình thái linh hoạt không cần sửa bảng SQL.'],
        ['Cổng công khai BR-02', 'Public Approval Gate', 'Bất biến đảm bảo khách và API chỉ truy xuất hồ sơ, ảnh và quan sát đã ở trạng thái Đã duyệt.'],
        ['Kiểm duyệt 4 mắt BR-06', 'Four-Eyes Review', 'Chặn tác giả tự duyệt đóng góp của mình; bắt buộc chuyên gia độc lập thẩm định 2 bước.'],
        ['Lưới làm mờ 5×5 km', '5×5 km Geoprivacy Grid', 'Cơ chế ẩn tọa độ GPS gốc của loài Sách Đỏ (CR/EN/VU) đối với tài khoản phổ thông.'],
        ['Đối chiếu địa giới BR-18', 'ProvinceAlias NQ 202/2025', 'Ánh xạ hai chiều giữa 5 đơn vị vùng lõi + Tây Ninh (2026) và 13 tỉnh, thành ĐBSCL cũ.'],
        ['Suy luận biên TensorRT FP16', 'Edge Inference on Jetson', 'Tối ưu YOLOv12 trên Jetson Orin Nano đạt 192 FPS, độ trễ 5.2 ms ngoài đồng ruộng không cần mạng.'],
        ['Cờ độ tin cậy thấp', 'LowConfidenceFlag (< 0.5)', 'Cảnh báo tự động khi mô hình AI nhận diện dưới ngưỡng 50% để chuyển chuyên gia kiểm chứng.'],
        ['Gói dữ liệu Darwin Core', 'Darwin Core Archive (DwC-A)', 'Chuẩn quốc tế của GBIF trao đổi hồ sơ loài, quan sát SD-2 và tài nguyên media kèm giấy phép CC.']
      ];
      extraTerms.forEach(function (t) {
        glossaryBody.appendChild(domEl('tr', { className: 'border-t border-outline' }, [
          domEl('td', { className: 'py-sm px-md font-body text-label-lg text-on-surface font-medium', textContent: t[0] }),
          domEl('td', { className: 'py-sm px-md font-mono text-mono-sm text-primary-strong', textContent: t[1] }),
          domEl('td', { className: 'py-sm px-md font-body text-body-md text-on-surface-muted', textContent: t[2] })
        ]));
      });
    }

    // Tìm kiếm trong Từ điển Việt - Anh (kèm bộ đếm kết quả)
    var glossarySearch = document.getElementById('glossary-search');
    if (glossarySearch) {
      var rows = Array.prototype.slice.call(root.querySelectorAll('#tab-glossary tbody tr'));
      var gCount = document.getElementById('glossary-count');
      if (!gCount && glossarySearch.parentNode) {
        gCount = document.createElement('span');
        gCount.id = 'glossary-count';
        gCount.className = 'font-mono text-mono-sm text-on-surface-muted';
        gCount.textContent = rows.length + ' thuật ngữ';
        glossarySearch.parentNode.appendChild(gCount);
      }
      glossarySearch.addEventListener('input', function () {
        var q = foldText(glossarySearch.value);
        var visible = 0;
        rows.forEach(function (r) {
          var hide = Boolean(q && foldText(r.textContent).indexOf(q) === -1);
          r.hidden = hide;
          if (!hide) visible++;
        });
        if (gCount) gCount.textContent = visible + '/' + rows.length + ' thuật ngữ';
      });
    }
  }

  function initStationsPage() {
    var root = document.getElementById('field-stations');
    if (!root) return;

    var filterBtns = Array.prototype.slice.call(root.querySelectorAll('.station-filter-btn'));
    var statusSelect = document.getElementById('station-status-filter');
    var searchInput = document.getElementById('station-search');
    var cards = Array.prototype.slice.call(root.querySelectorAll('.station-card'));
    var activeZone = 'all';

    function applyFilter() {
      var st = statusSelect ? statusSelect.value : 'all';
      var q = foldText(searchInput ? searchInput.value : '');
      cards.forEach(function (c) {
        var zone = c.dataset.zone || '';
        var status = c.dataset.status || 'online';
        var txt = foldText(c.textContent);
        var okZ = activeZone === 'all' || zone === activeZone;
        var okS = st === 'all' || status === st;
        var okQ = !q || txt.indexOf(q) !== -1;
        c.hidden = !(okZ && okS && okQ);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeZone = btn.dataset.zone || 'all';
        updateTabStyles(
          filterBtns,
          btn,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        applyFilter();
      });
    });

    if (statusSelect) statusSelect.addEventListener('change', applyFilter);
    if (searchInput) searchInput.addEventListener('input', applyFilter);
  }

  function initNewsPage() {
    var root = document.getElementById('news-hub');
    if (!root) return;

    var filterBtns = Array.prototype.slice.call(root.querySelectorAll('.news-filter-btn'));
    var cards = Array.prototype.slice.call(root.querySelectorAll('.news-card'));
    var searchInput = document.getElementById('news-search');
    var activeTag = 'all';

    // Tự động đồng bộ thêm các bài nghiên cứu Đã duyệt từ WIKI_EDITORIAL vào lưới Tin tức
    var firstNewsCard = cards[0];
    if (firstNewsCard && firstNewsCard.parentNode && Array.isArray(window.WIKI_EDITORIAL)) {
      var existingNews = foldText(firstNewsCard.parentNode.textContent || '');
      window.WIKI_EDITORIAL.forEach(function (ed) {
        if (existingNews.indexOf(foldText(ed.title.slice(0, 28))) !== -1) return;
        var card = domEl('article', {
          className: 'news-card bg-surface-card border border-outline rounded-lg p-lg flex flex-col gap-sm soft-card',
          dataset: { tag: ed.openAccess ? 'nghien-cuu' : 'ipm' }
        }, [
          domEl('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
            domEl('span', { className: 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm', textContent: 'Tạp chí Mekong · ' + ed.language }),
            domEl('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: ed.publishedAt + ' · ' + ed.readMinutes + ' phút đọc' })
          ]),
          domEl('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: ed.title }),
          domEl('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: ed.summary }),
          domEl('div', { className: 'mt-auto pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-xs' }, [
            domEl('span', { className: 'font-body text-label-sm text-on-surface-muted', textContent: ed.authors }),
            domEl('a', { href: 'article-detail.html?id=' + encodeURIComponent(ed.id), className: 'font-body text-label-sm text-primary-strong hover:underline', textContent: 'Đọc chi tiết →' })
          ])
        ]);
        firstNewsCard.parentNode.appendChild(card);
        cards.push(card);
      });
    }

    function applyFilter() {
      var q = foldText(searchInput ? searchInput.value : '');
      cards.forEach(function (card) {
        var tag = card.dataset.tag || '';
        var txt = foldText(card.textContent);
        var okT = activeTag === 'all' || tag === activeTag;
        var okQ = !q || txt.indexOf(q) !== -1;
        card.hidden = !(okT && okQ);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTag = btn.dataset.tag || 'all';
        updateTabStyles(
          filterBtns,
          btn,
          ['bg-primary', 'text-on-primary'],
          ['bg-surface-card', 'border', 'border-outline', 'text-on-surface-muted']
        );
        applyFilter();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyFilter);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initAiWorkbench();
    initDataPage();
    initMiningPage();
    initApiPortalPage();
    initContributePage();
    initSpeciesEditPage();
    initCommunityPage();
    initEventsPage();
    initLearnPage();
    initStationsPage();
    initNewsPage();
  });
})();
