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

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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
      }
    };

    // Chuyển đổi chế độ tab: 'identify' | 'ask' | 'both'
    var modeButtons = Array.prototype.slice.call(root.querySelectorAll('.ai-mode-tab'));
    var panelIdentify = document.getElementById('panel-ai-identify');
    var panelAsk = document.getElementById('panel-ai-ask');

    function applyMode(mode) {
      if (!panelIdentify || !panelAsk) return;
      if (mode === 'identify') {
        panelIdentify.hidden = false;
        panelAsk.hidden = true;
      } else if (mode === 'ask') {
        panelIdentify.hidden = true;
        panelAsk.hidden = false;
      } else {
        panelIdentify.hidden = false;
        panelAsk.hidden = false;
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
    }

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

      var link360 = document.getElementById('ai-top1-link');
      var linkDetail = document.getElementById('ai-top1-species-link');
      if (link360) link360.href = 'species-360.html?id=' + encodeURIComponent(d.slug || 'ray-nau');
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

    // Tải ảnh từ thiết bị bằng FileReader (xem trước phía client, không lưu tĩnh)
    var fileInput = document.getElementById('ai-upload-input');
    var fileNameLabel = document.getElementById('ai-upload-filename');
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (fileNameLabel) fileNameLabel.textContent = 'Ảnh đã chọn: ' + file.name;

        var reader = new FileReader();
        reader.onload = function (evt) {
          var dataUrl = evt.target && evt.target.result;
          var folded = foldText(file.name);
          var list = getSpeciesList();
          var matched = null;

          for (var i = 0; i < list.length; i++) {
            var sp = list[i];
            if (folded.indexOf(foldText(sp.name)) !== -1 || folded.indexOf(sp.id.replace(/-/g, ' ')) !== -1 || folded.indexOf(sp.id) !== -1) {
              matched = sp;
              break;
            }
          }

          if (!matched) {
            if (folded.indexOf('dao') !== -1 || folded.indexOf('blast') !== -1 || folded.indexOf('benh') !== -1) {
              renderPrediction(Object.assign({}, SAMPLES.blast, { img: dataUrl }));
              notify('Phân tích AI hoàn tất', 'Nhận diện mẫu ảnh: ' + SAMPLES.blast.t1 + ' (' + SAMPLES.blast.p1 + ')');
              return;
            }
            if (folded.indexOf('nhen') !== -1 || folded.indexOf('spider') !== -1) {
              renderPrediction(Object.assign({}, SAMPLES.spider, { img: dataUrl }));
              notify('Phân tích AI hoàn tất', 'Nhận diện mẫu ảnh: ' + SAMPLES.spider.t1 + ' (' + SAMPLES.spider.p1 + ')');
              return;
            }
            // Mặc định suy luận từ WIKI_SPECIES theo hash tên tệp để kiểm thử phong phú
            if (list.length >= 3) {
              var idx = file.name.length % list.length;
              matched = list[idx];
            }
          }

          if (matched) {
            var c1 = list[(list.indexOf(matched) + 1) % list.length] || { name: 'Rầy nâu nhỏ', latin: 'Nilaparvata bakeri' };
            var c2 = list[(list.indexOf(matched) + 2) % list.length] || { name: 'Bọ xít hôi', latin: 'Leptocorisa acuta' };
            renderPrediction({
              img: dataUrl,
              t1: matched.name,
              s1: matched.latin,
              p1: '92,6%',
              w1: '93%',
              note: 'Phân tích từ ảnh tải lên (' + file.name + '): ' + (matched.morphology || matched.desc),
              id: 'TaxonID: DBSCL-' + matched.id.toUpperCase() + ' · ' + (matched.order || matched.tag),
              slug: matched.id,
              t2: c1.name, s2: c1.latin, p2: '5,1%', w2: '14%',
              t3: c2.name, s3: c2.latin, p3: '2,3%', w3: '7%'
            });
            notify('Phân tích AI Vision hoàn tất', 'Top-1: ' + matched.name + ' (92,6%) từ ảnh ' + file.name);
          } else {
            renderPrediction(Object.assign({}, SAMPLES.bph, { img: dataUrl }));
          }
        };
        reader.readAsDataURL(file);
      });
    }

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
      var species = getSpeciesList();
      var found = null;
      for (var i = 0; i < species.length; i++) {
        if (qFold.indexOf(foldText(species[i].name)) !== -1 || qFold.indexOf(foldText(species[i].latin)) !== -1) {
          found = species[i];
          break;
        }
      }

      if (qFold.indexOf('seu') !== -1 || qFold.indexOf('toa do') !== -1 || qFold.indexOf('5 km') !== -1) {
        return {
          badge: 'Bảo tồn IUCN VU',
          isAlert: true,
          answerHtml: 'Với loài thuộc nhóm Sắp nguy cấp/Nguy cấp (IUCN VU/EN/CR) như Sếu đầu đỏ tại VQG Tràm Chim, hệ thống áp dụng chính sách ABAC tự động làm mờ tọa độ thành lưới 5×5 km cho tài khoản Khách và Thành viên phổ thông <a href="map.html" class="font-mono text-mono-sm text-primary-strong underline">[1]</a>. Chỉ Chuyên gia được phân vùng mới mở khóa tọa độ WGS84 gốc để phục vụ tuần tra bảo tồn <a href="references.html" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>.',
          citeText: '[1] Quy chế bảo vệ tọa độ ĐBSCL · [2] Tài liệu hướng dẫn IUCN'
        };
      }

      if (found) {
        return {
          badge: found.tag + ' · ' + topicText,
          isAlert: found.group === 'disease',
          answerHtml: 'Theo hồ sơ đã kiểm duyệt 4 mắt (BR-02), <strong>' + escapeHtml(found.name) + '</strong> (<em class="font-headline">' + escapeHtml(found.latin) + '</em>) thuộc bộ ' + escapeHtml(found.order) + ', phân bố chủ yếu ở ' + escapeHtml((found.provinces || []).join(', ')) + '. ' + escapeHtml(found.desc) + ' Về đặc điểm hình thái: ' + escapeHtml(found.morphology) + ' <a href="species.html?id=' + encodeURIComponent(found.id) + '" class="font-mono text-mono-sm text-primary-strong underline">[1]</a>. Khuyến cáo sinh thái quản lý: ' + escapeHtml(found.ecology) + ' <a href="references.html" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>.',
          citeText: '[1] Hồ sơ ' + found.name + ' (species.html?id=' + found.id + ') · [2] Kho tài liệu DOI ĐBSCL'
        };
      }

      return {
        badge: topicText || 'Côn trùng học & IPM',
        isAlert: false,
        answerHtml: 'Hệ thống RAG đã đối chiếu kho tri thức ĐBSCL về nội dung thuộc nhóm <strong>' + escapeHtml(topicText) + '</strong>: khuyến cáo ưu tiên điều tra đồng ruộng theo ô chuẩn 5 điểm chéo, ghi nhận sự hiện diện của thiên địch (<a href="species.html?id=nhen-soi" class="underline text-primary-strong">Nhện sói</a>, <a href="species.html?id=ong-ky-sinh" class="underline text-primary-strong">Ong ký sinh</a>) trước khi áp dụng biện pháp can thiệp <a href="species.html?id=ray-nau" class="font-mono text-mono-sm text-primary-strong underline">[1]</a>. Bạn có thể xem khóa định loại chi tiết và quy trình IPM cập nhật tại kho tài liệu chuẩn hóa <a href="references.html" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>.',
        citeText: '[1] Hồ sơ loài ĐBSCL · [2] Kho trích dẫn khoa học DOI'
      };
    }

    function createQaArticle(item) {
      var art = document.createElement('article');
      art.className = 'qa-card bg-surface-card border border-outline rounded-lg p-lg flex flex-col gap-md soft-card';
      art.dataset.topic = item.badge;
      var badgeClass = item.isAlert
        ? 'px-xs py-0.5 rounded bg-error text-on-error font-body text-label-sm'
        : 'px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-body text-label-sm';

      art.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-sm">' +
        '<span class="' + badgeClass + '">' + escapeHtml(item.badge) + '</span>' +
        '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(item.code) + ' · ' + escapeHtml(item.date) + '</span>' +
        '</div>' +
        '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(item.question) + '</h3>' +
        '<p class="font-body text-body-md text-on-surface text-pretty">' + item.answerHtml + '</p>' +
        '<div class="pt-sm border-t border-outline flex flex-wrap items-center justify-between gap-sm">' +
        '<span class="font-body text-label-sm text-on-surface-muted">Trả lời RAG &amp; Đối chiếu nguồn: <strong class="text-on-surface font-medium">Trợ lý Tri thức ĐBSCL</strong></span>' +
        '<span class="font-mono text-mono-sm text-primary-strong">' + escapeHtml(item.citeText) + '</span>' +
        '</div>';
      return art;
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

    var searchInput = document.getElementById('dwc-search');
    var statusSelect = document.getElementById('dwc-status-filter');
    var rows = Array.prototype.slice.call(root.querySelectorAll('tbody tr[data-release-ver]'));
    var previewBox = document.getElementById('dwc-json-preview');

    function filterReleases() {
      var q = foldText(searchInput ? searchInput.value : '');
      var st = statusSelect ? statusSelect.value : 'all';
      rows.forEach(function (row) {
        var text = foldText(row.textContent);
        var rowStatus = row.dataset.releaseStatus || 'archived';
        var matchQ = !q || text.indexOf(q) !== -1;
        var matchS = st === 'all' || rowStatus === st;
        row.hidden = !(matchQ && matchS);
      });
    }

    if (searchInput) searchInput.addEventListener('input', filterReleases);
    if (statusSelect) statusSelect.addEventListener('change', filterReleases);

    function buildDwcSamplePayload(ver, fmt) {
      var list = getSpeciesList().slice(0, 5).map(function (sp, idx) {
        return {
          occurrenceID: 'urn:dbscl:occ:' + ver + ':00' + (idx + 1),
          scientificName: sp.latin,
          vernacularName: sp.name,
          taxonRank: 'species',
          stateProvince: (sp.provinces && sp.provinces[0]) || 'An Giang',
          habitat: sp.habitat,
          coordinateUncertaintyInMeters: sp.iucn === 'VU' ? 5000 : 100,
          license: 'http://creativecommons.org/licenses/by-nc/4.0/',
          verificationStatus: 'BR-02_4Eyes_Approved'
        };
      });
      return {
        datasetVersion: ver,
        format: fmt || 'JSON-LD',
        doi: '10.5281/dbscl.2026.' + ver.replace(/\D/g, ''),
        generatedAt: new Date().toISOString(),
        recordCountSample: list.length,
        records: list
      };
    }

    root.querySelectorAll('.dwc-export-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!checkRbacFunc('F_EXPORT_DWC')) return;
        var ver = btn.dataset.ver || 'v2.4.1';
        var fmt = btn.dataset.fmt || 'JSON-LD';
        var payload = buildDwcSamplePayload(ver, fmt);
        var jsonText = JSON.stringify(payload, null, 2);
        if (previewBox) previewBox.textContent = jsonText;
        downloadTextFile('dbscl-dwc-' + ver + '-sample.json', jsonText, 'application/json;charset=utf-8');
        notify('Đã xuất gói dữ liệu mẫu ' + ver, 'Định dạng ' + fmt + ' (chuẩn Darwin Core Archive).');
      });
    });

    var publishBtn = document.getElementById('dwc-package-btn');
    if (publishBtn) {
      publishBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_EXPORT_DWC')) return;
        var payload = buildDwcSamplePayload('v2.4.2-rc1', 'DwC-A Bundle');
        var jsonText = JSON.stringify(payload, null, 2);
        if (previewBox) previewBox.textContent = jsonText;
        notify('Đã đóng gói bản kiểm thử v2.4.2-rc1', 'Gồm ' + payload.recordCountSample + ' bản ghi mẫu đã qua kiểm duyệt BR-02.');
      });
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
      provinceSelect.innerHTML = DBSCL_PROVINCES.map(function (p) {
        return '<option value="' + escapeHtml(p.name) + '">' + escapeHtml(p.label) + '</option>';
      }).join('');
    }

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
        var reader = new FileReader();
        reader.onload = function (evt) {
          if (photoImg && evt.target && evt.target.result) {
            photoImg.src = evt.target.result;
          }
          notify('Đã nạp ảnh xem trước', file.name + ' (EXIF & tọa độ sẵn sàng)');
        };
        reader.readAsDataURL(file);
      });
    }

    function renderSavedDrafts() {
      if (!draftsContainer) return;
      var drafts = readJsonStorage(STORAGE_CONTRIB_DRAFTS, []);
      if (!Array.isArray(drafts) || !drafts.length) {
        draftsContainer.innerHTML = '<p class="font-body text-body-md text-on-surface-muted">Chưa có bản nháp nào được lưu trong trình duyệt.</p>';
        return;
      }
      draftsContainer.innerHTML = drafts.map(function (d, idx) {
        return '<div class="p-sm rounded bg-surface border border-outline flex flex-wrap items-center justify-between gap-sm">' +
          '<div>' +
          '<p class="font-body text-label-lg text-on-surface font-medium">' + escapeHtml(d.species) + ' · ' + escapeHtml(d.province) + '</p>' +
          '<p class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(d.lat) + ', ' + escapeHtml(d.lng) + ' · ' + escapeHtml(d.status) + ' · ' + escapeHtml(d.savedAt) + '</p>' +
          '</div>' +
          '<button type="button" data-draft-idx="' + idx + '" class="obs-load-draft px-sm py-xs rounded border border-outline bg-surface-card hover:border-primary font-body text-label-sm">Nạp lại</button>' +
          '</div>';
      }).join('');

      draftsContainer.querySelectorAll('.obs-load-draft').forEach(function (b) {
        b.addEventListener('click', function () {
          var item = drafts[Number(b.dataset.draftIdx)];
          if (!item) return;
          if (speciesInput) speciesInput.value = item.species;
          if (provinceSelect) provinceSelect.value = item.province;
          if (latInput) latInput.value = item.lat;
          if (lngInput) lngInput.value = item.lng;
          if (notesInput) notesInput.value = item.notes || '';
          updateCoordDisplay();
          notify('Đã nạp lại bản nháp', item.species + ' (' + item.province + ')');
        });
      });
    }

    function saveObservation(statusLabel) {
      var payload = {
        species: (speciesInput && speciesInput.value.trim()) || 'Rầy nâu (Nilaparvata lugens)',
        stage: stageSelect ? stageSelect.value : '',
        province: provinceSelect ? provinceSelect.value : 'An Giang',
        date: dateInput ? dateInput.value : '2026-03-14',
        lat: (latInput && latInput.value.trim()) || '10.4218',
        lng: (lngInput && lngInput.value.trim()) || '105.1245',
        notes: notesInput ? notesInput.value.trim() : '',
        status: statusLabel,
        savedAt: new Date().toLocaleTimeString('vi-VN')
      };
      var drafts = readJsonStorage(STORAGE_CONTRIB_DRAFTS, []);
      if (!Array.isArray(drafts)) drafts = [];
      drafts.unshift(payload);
      writeJsonStorage(STORAGE_CONTRIB_DRAFTS, drafts.slice(0, 6));
      renderSavedDrafts();
      notify(
        statusLabel === 'Đã gửi duyệt 4 mắt' ? 'Đã gửi hồ sơ vào hàng đợi 4 mắt' : 'Đã lưu bản nháp cục bộ',
        payload.species + ' tại ' + payload.province + ' (' + payload.lat + ', ' + payload.lng + ')'
      );
    }

    var draftBtn = document.getElementById('obs-save-draft-btn');
    var submitBtn = document.getElementById('obs-submit-btn');
    if (draftBtn) draftBtn.addEventListener('click', function () { saveObservation('Bản nháp'); });
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_SUBMIT_OBSERVATION')) return;
        saveObservation('Đã gửi duyệt 4 mắt');
      });
    }

    updateCoordDisplay();
    renderSavedDrafts();
  }

  // =========================================================================
  // 6. CHỈNH SỬA HỒ SƠ LOÀI & DIFF (species-edit.html)
  // =========================================================================
  function initSpeciesEditPage() {
    var root = document.getElementById('species-edit');
    if (!root) return;

    var spSelect = document.getElementById('ed-species-select');
    var vnInput = document.getElementById('ed-vn');
    var sciInput = document.getElementById('ed-sci');
    var morphInput = document.getElementById('ed-morph');
    var ecoInput = document.getElementById('ed-eco');
    var reasonInput = document.getElementById('ed-reason');
    var diffContainer = document.getElementById('ed-diff-preview');
    var titleEl = document.getElementById('ed-page-title');
    var saveBtn = document.getElementById('ed-save-btn');
    var draftOnlyBtn = document.getElementById('ed-draft-btn');

    var speciesList = getSpeciesList();
    var baseline = {
      id: 'ray-nau',
      vn: 'Rầy nâu',
      sci: 'Nilaparvata lugens (Stål, 1854)',
      morph: 'Trưởng thành có hai dạng cánh dài (di cư) và cánh ngắn (sinh sản tại chỗ). Thân màu nâu sẫm đồng nhất, đốt bàn chân sau có 1–3 gai nhỏ đặc trưng.',
      eco: 'Bùng phát khi gieo sạ dày, bón thừa đạm, phun thuốc sớm diệt thiên địch.'
    };

    if (spSelect && speciesList.length) {
      spSelect.innerHTML = speciesList.map(function (sp) {
        return '<option value="' + escapeHtml(sp.id) + '">' + escapeHtml(sp.name) + ' (' + escapeHtml(sp.latin) + ')</option>';
      }).join('');

      var params = new URLSearchParams(location.search);
      var reqId = params.get('id');
      if (reqId && speciesList.some(function (s) { return s.id === reqId; })) {
        spSelect.value = reqId;
      }

      function loadBaseline(spId) {
        var sp = speciesList.find(function (s) { return s.id === spId; }) || speciesList[0];
        if (!sp) return;
        baseline = {
          id: sp.id,
          vn: sp.name,
          sci: sp.latin,
          morph: sp.morphology || sp.desc,
          eco: sp.ecology || ''
        };
        if (vnInput) vnInput.value = baseline.vn;
        if (sciInput) sciInput.value = baseline.sci;
        if (morphInput) morphInput.value = baseline.morph;
        if (ecoInput) ecoInput.value = baseline.eco;
        if (titleEl) titleEl.textContent = 'Cập nhật Hồ sơ Loài: ' + sp.name + ' (' + sp.latin + ')';
        renderDiff();
      }

      spSelect.addEventListener('change', function () {
        loadBaseline(spSelect.value);
      });
      loadBaseline(spSelect.value);
    }

    function renderDiff() {
      if (!diffContainer) return;
      var fields = [
        { label: 'Tên tiếng Việt', oldVal: baseline.vn, newVal: vnInput ? vnInput.value.trim() : baseline.vn },
        { label: 'Tên khoa học', oldVal: baseline.sci, newVal: sciInput ? sciInput.value.trim() : baseline.sci },
        { label: 'Hình thái học', oldVal: baseline.morph, newVal: morphInput ? morphInput.value.trim() : baseline.morph },
        { label: 'Sinh thái & IPM', oldVal: baseline.eco, newVal: ecoInput ? ecoInput.value.trim() : baseline.eco }
      ];

      var changed = fields.filter(function (f) { return f.oldVal !== f.newVal; });
      if (!changed.length) {
        diffContainer.innerHTML = '<p class="font-body text-body-md text-on-surface-muted">Chưa có thay đổi nào so với phiên bản v3.4 hiện hành. Hãy chỉnh sửa nội dung ở cột trái để xem Diff trực tiếp.</p>';
        return;
      }

      diffContainer.innerHTML = changed.map(function (f) {
        return '<div class="p-sm rounded bg-surface border border-outline flex flex-col gap-xs">' +
          '<span class="font-mono text-mono-sm text-on-surface-muted font-medium">' + escapeHtml(f.label) + '</span>' +
          '<div class="font-mono text-mono-sm text-error line-through">- ' + escapeHtml(f.oldVal) + '</div>' +
          '<div class="font-mono text-mono-sm text-primary-strong">+ ' + escapeHtml(f.newVal) + '</div>' +
          '</div>';
      }).join('');
    }

    [vnInput, sciInput, morphInput, ecoInput, reasonInput].forEach(function (el) {
      if (el) el.addEventListener('input', renderDiff);
    });

    function persistEditDraft(submitted) {
      var record = {
        speciesId: baseline.id,
        vn: vnInput ? vnInput.value.trim() : baseline.vn,
        sci: sciInput ? sciInput.value.trim() : baseline.sci,
        morph: morphInput ? morphInput.value.trim() : baseline.morph,
        eco: ecoInput ? ecoInput.value.trim() : baseline.eco,
        reason: reasonInput ? reasonInput.value.trim() : '',
        status: submitted ? 'Chờ duyệt 4 mắt (v3.5)' : 'Bản nháp cục bộ',
        savedAt: new Date().toLocaleTimeString('vi-VN')
      };
      var drafts = readJsonStorage(STORAGE_EDIT_DRAFTS, []);
      if (!Array.isArray(drafts)) drafts = [];
      drafts.unshift(record);
      writeJsonStorage(STORAGE_EDIT_DRAFTS, drafts.slice(0, 8));
      notify(
        submitted ? 'Đã lưu đề xuất cập nhật v3.5' : 'Đã lưu bản nháp chỉnh sửa',
        record.vn + ' · ' + record.status
      );
    }

    if (draftOnlyBtn) draftOnlyBtn.addEventListener('click', function () { persistEditDraft(false); });
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        if (!checkRbacFunc('F_EDIT_SPECIES')) return;
        persistEditDraft(true);
      });
    }

    renderDiff();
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
          btn.textContent = isRemind ? 'Đã đặt lịch nhắc ✓' : 'Đã đăng ký tham gia ✓';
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

    // Bộ câu hỏi trắc nghiệm Quiz chấm điểm trực tiếp
    var imgDir = '../assets/stitch/p_learning_h_c_t_p_quiz_t_i_n_hoc_tap_biosphere_wiki_bscl/';
    var p10Dir = '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/';
    var QUESTIONS = [
      {
        img: imgDir + 'image_2.png',
        caption: 'Ảnh tiêu bản CC BY-NC 4.0 · Vùng Tứ giác Long Xuyên',
        q: 'Đặc điểm hình thái nào giúp phân biệt nhanh trưởng thành Rầy nâu với Rầy lưng trắng ngoài ruộng?',
        options: [
          'Không có sọc trắng dọc giữa lưng ngực trước',
          'Toàn thân có màu xanh lục sáng bóng',
          'Chóp cánh trước có đốm đen hình bán nguyệt',
          'Chỉ chích hút ở phần ngọn lá đòng'
        ],
        answer: 0,
        explain: 'Nilaparvata lugens có màu nâu đồng nhất, không có dải trắng dọc ngực như Sogatella furcifera và thường tập trung ở gốc thân lúa sát mặt nước.'
      },
      {
        img: p10Dir + 'image_4.png',
        caption: 'Ảnh thiên địch ruộng lúa · Cần Thơ',
        q: 'Nhện sói (Pardosa pseudoannulata) hỗ trợ phòng trừ dịch hại lúa theo cơ chế nào?',
        options: [
          'Ký sinh vào bên trong trứng sâu đục thân',
          'Bắt mồi trực tiếp rầy nâu và sâu cuốn lá tuổi nhỏ mà không giăng lưới',
          'Tiết chất xua đuổi khiến nấm đạo ôn không nảy mầm',
          'Chỉ ăn phấn hoa dại ở bờ ruộng'
        ],
        answer: 1,
        explain: 'Nhện sói là thiên địch bắt mồi chủ lực trên mặt ruộng lúa ĐBSCL; bảo vệ bờ cỏ không phun thuốc sớm giúp duy trì mật số nhện sói.'
      },
      {
        img: p10Dir + 'image_3.png',
        caption: 'Mẫu bệnh hại lúa · Vụ Đông Xuân',
        q: 'Triệu chứng điển hình của bệnh Đạo ôn lá (Pyricularia oryzae) trên ruộng lúa là gì?',
        options: [
          'Lá cháy bạc dọc hai mép từ ngọn xuống kèm giọt dịch đục',
          'Vết bệnh hình thoi hai đầu nhọn, tâm xám trắng, viền nâu sẫm',
          'Hạt lúa biến thành khối bào tử màu vàng cam',
          'Bẹ lá xuất hiện vằn da hổ và hạch nấm nâu'
        ],
        answer: 1,
        explain: 'Đạo ôn lá tạo vết hình thoi đặc trưng; bệnh lây lan nhanh khi thời tiết âm u, sương đêm dày và ruộng bón thừa phân đạm.'
      },
      {
        img: imgDir + 'image_2.png',
        caption: 'Quy chế bảo tồn & Kiểm duyệt 4 mắt (BR-06)',
        q: 'Tọa độ GPS của loài thuộc danh mục Sách Đỏ (IUCN VU/EN/CR) được xử lý ra sao khi hiển thị cho tài khoản Khách?',
        options: [
          'Công khai chính xác tới 6 chữ số thập phân để dễ tìm',
          'Xóa toàn bộ bài viết khỏi kho lưu trữ',
          'Tự động làm mờ thành lưới 5×5 km nhằm chống săn bắt trái phép',
          'Chỉ ẩn tên tiếng Việt và giữ nguyên tọa độ'
        ],
        answer: 2,
        explain: 'Theo quy tắc ABAC bảo vệ tọa độ nhạy cảm, tài khoản Khách và Thành viên phổ thông chỉ xem vùng đệm 5×5 km; chuyên gia được phân vùng mới xem tọa độ gốc.'
      },
      {
        img: p10Dir + 'image_2.png',
        caption: 'Quy trình Kiểm soát Dịch hại Tổng hợp (IPM)',
        q: 'Yếu tố nào sau đây KHÔNG thuộc nguyên tắc quản lý rầy nâu bền vững tại ĐBSCL?',
        options: [
          'Gieo sạ đồng loạt né rầy và sử dụng giống kháng',
          'Duy trì ruộng bờ hoa bảo tồn ong ký sinh và nhện sói',
          'Phun thuốc phổ rộng định kỳ ngay từ đầu vụ để phòng ngừa',
          'Theo dõi số liệu bẫy đèn kết hợp kiểm tra mật số gốc lúa'
        ],
        answer: 2,
        explain: 'Phun thuốc phổ rộng sớm đầu vụ tiêu diệt thiên địch như nhện sói và bọ rùa, dẫn đến nguy cơ bùng phát rầy nâu cuối vụ.'
      }
    ];

    var qIndex = 0;
    var score = 0;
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

    function renderQuestion() {
      if (!qTitle || !qOptionsBox) return;
      var item = QUESTIONS[qIndex];
      answered = false;
      if (qImg) qImg.src = item.img;
      if (qCaption) qCaption.textContent = item.caption;
      if (qCounter) qCounter.textContent = 'CÂU ' + (qIndex + 1) + ' / ' + QUESTIONS.length;
      if (qScoreEl) qScoreEl.textContent = 'Điểm hiện tại: ' + score + '/' + (QUESTIONS.length * 20);
      if (qProgress) qProgress.style.width = Math.round(((qIndex + 1) / QUESTIONS.length) * 100) + '%';
      if (quizTabBtn) quizTabBtn.textContent = 'Quiz tương tác (' + (qIndex + 1) + '/' + QUESTIONS.length + ')';
      qTitle.textContent = item.q;
      if (qExplainBox) qExplainBox.hidden = true;
      if (qNextBtn) qNextBtn.textContent = (qIndex === QUESTIONS.length - 1) ? 'Xem tổng kết' : 'Câu tiếp theo →';

      var letters = ['A', 'B', 'C', 'D'];
      qOptionsBox.innerHTML = item.options.map(function (opt, idx) {
        return '<button type="button" data-opt="' + idx + '" class="quiz-opt-btn text-left p-md rounded bg-surface border border-outline hover:border-primary font-body text-body-md text-on-surface transition-colors">' +
          '<strong>' + letters[idx] + '.</strong> ' + escapeHtml(opt) +
          '</button>';
      }).join('');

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
            notify('Chính xác (+20 điểm)', 'Tổng điểm: ' + score + '/' + (QUESTIONS.length * 20));
          } else {
            notify('Chưa chính xác', 'Hãy xem phần giải thích khoa học bên dưới.', true);
          }

          if (qScoreEl) qScoreEl.textContent = 'Điểm hiện tại: ' + score + '/' + (QUESTIONS.length * 20);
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
            qExplainText.textContent = 'Bạn đã hoàn thành toàn bộ ' + QUESTIONS.length + ' câu hỏi với tổng điểm ' + score + '/' + (QUESTIONS.length * 20) + '. Nhấn "Làm lại từ đầu" để ôn tập lại.';
            qExplainBox.hidden = false;
          }
        }
      });
    }

    if (qResetBtn) {
      qResetBtn.addEventListener('click', function () {
        qIndex = 0;
        score = 0;
        renderQuestion();
        notify('Đã khởi động lại bài Quiz', 'Chúc bạn đạt điểm tối đa!');
      });
    }

    renderQuestion();

    // Tìm kiếm trong Từ điển Việt - Anh
    var glossarySearch = document.getElementById('glossary-search');
    if (glossarySearch) {
      var rows = Array.prototype.slice.call(root.querySelectorAll('#tab-glossary tbody tr'));
      glossarySearch.addEventListener('input', function () {
        var q = foldText(glossarySearch.value);
        rows.forEach(function (r) {
          r.hidden = q && foldText(r.textContent).indexOf(q) === -1;
        });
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
