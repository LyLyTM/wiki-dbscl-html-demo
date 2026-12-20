// Mô-đun tương tác cho Nhóm Nền tảng AI, Edge Jetson, Bảo mật & Quản trị (P70..P80)
// Tuân thủ: chỉ dùng textContent / createElement khi dựng DOM động (chống XSS), không dùng hex ngoài CSS token.
(function () {
  'use strict';

  var STORAGE_CHAT = 'wiki_rag_chat_history_v1';
  var STORAGE_KEYS = 'wiki_jetson_api_keys_v1';
  var STORAGE_SESSIONS = 'wiki_onelogin_sessions_v1';
  var STORAGE_BANS = 'wiki_admin_request_bans_v1';
  var STORAGE_ACCOUNT = 'wiki_account_settings_v1';
  var STORAGE_APPEALS = 'wiki_admin_appeals_v1';

  // ===== Tiện ích DOM an toàn (ưu tiên window.WIKI_DOM) & Storage =====
  function el(tag, attrs, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.el === 'function') {
      return window.WIKI_DOM.el(tag, attrs, children);
    }
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var val = attrs[k];
        if (val === null || val === undefined || k.toLowerCase().indexOf('html') !== -1) return;
        if (k === 'className') {
          node.className = val;
        } else if (k === 'textContent') {
          node.textContent = String(val);
        } else if (k === 'dataset' && typeof val === 'object') {
          Object.keys(val).forEach(function (dk) {
            node.dataset[dk] = String(val[dk]);
          });
        } else if (k.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), val);
        } else if (k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'selected') {
          node[k] = !!val;
        } else {
          node.setAttribute(k, String(val));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (ch) {
        if (ch === null || ch === undefined) return;
        if (typeof ch === 'string' || typeof ch === 'number') {
          node.appendChild(document.createTextNode(String(ch)));
        } else if (ch instanceof Node) {
          node.appendChild(ch);
        }
      });
    }
    return node;
  }

  function clearNode(node) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.clear === 'function') {
      return window.WIKI_DOM.clear(node);
    }
    if (!node) return node;
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  function svgEl(tag, attrs, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.svgEl === 'function') {
      return window.WIKI_DOM.svgEl(tag, attrs, children);
    }
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) {
          node.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c instanceof Node) node.appendChild(c);
        else if (c !== null && c !== undefined) node.appendChild(document.createTextNode(String(c)));
      });
    }
    return node;
  }

  function getLockedAccountUser() {
    if (!window.WIKI_STORE || typeof window.WIKI_STORE.getCurrentUser !== 'function') return null;
    var u = window.WIKI_STORE.getCurrentUser();
    if (u && (u.status === 'locked' || u.status === 'deleted')) return u;
    return null;
  }

  function syncAccountLockedBanner(bannerEl, containerToLock) {
    var lockedUser = getLockedAccountUser();
    if (bannerEl) {
      clearNode(bannerEl);
      if (lockedUser) {
        bannerEl.hidden = false;
        bannerEl.appendChild(el('strong', {
          className: 'text-sm text-error block',
          textContent: 'CẢNH BÁO BẢO MẬT: TÀI KHOẢN ĐANG BỊ KHÓA (ACCOUNT_LOCKED)'
        }));
        bannerEl.appendChild(el('p', {
          className: 'text-xs text-on-surface mt-1',
          textContent: 'Tài khoản "' + lockedUser.fullName + '" đang ở trạng thái ' + lockedUser.status + '. Mọi thao tác ghi và thay đổi cấu hình đã bị khóa tức thì.'
        }));
      } else {
        bannerEl.hidden = true;
      }
    }
    if (containerToLock) {
      var controls = containerToLock.querySelectorAll('input, select, textarea, button[type="submit"], button[data-lock-sensitive="1"]');
      controls.forEach(function (ctrl) {
        if (ctrl.id === 'acc-export-json-btn') return;
        ctrl.disabled = !!lockedUser;
      });
    }
    return lockedUser;
  }

  function notify(title, msg, isError) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isError);
      return;
    }
    var live = document.getElementById('platform-live-region');
    if (live) live.textContent = title + (msg ? ': ' + msg : '');
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function isApproved(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(status);
    }
    var s = String(status || '').trim().toLowerCase();
    return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
  }

  function statusLabel(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.getStatusLabel === 'function') {
      return window.WIKI_STORE.getStatusLabel(status);
    }
    var s = String(status || '').trim();
    if (isApproved(s)) return 'Đã duyệt';
    if (s === 'ChoDuyet1' || s === 'ChờDuyệt' || s === 'Chờ duyệt') return 'Chờ duyệt vòng 1';
    if (s === 'ChoDuyet2') return 'Chờ duyệt vòng 2';
    if (s === 'Nhap' || s === 'Nháp') return 'Bản nháp';
    if (s === 'TuChoi' || s === 'TừChối') return 'Từ chối';
    return s || 'Đã duyệt';
  }

  function sanitizeHref(url) {
    var s = String(url || '').trim();
    if (!s || s === '#') return '';
    if (/^https?:\/\//i.test(s) && s.indexOf('@') === -1) return s;
    if (/^(?:\.\.?\/)?[a-z0-9_/-]+\.html(?:[?#][a-z0-9_=&%-]*)?$/i.test(s)) return s;
    return '';
  }

  function readStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function getCurrentRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.getCurrentRole === 'function') {
      return window.WIKI_SHELL.getCurrentRole();
    }
    return 'guest';
  }

  function copyText(text, label) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        notify('Đã sao chép', label || 'Nội dung đã vào bảng nhớ tạm.');
      }).catch(function () {
        notify('Sao chép thủ công', 'Trình duyệt hạn chế clipboard tự động.', true);
      });
    } else {
      notify('Không hỗ trợ clipboard', 'Vui lòng chọn và sao chép thủ công.', true);
    }
  }

  // Lọc URL trích dẫn an toàn (chỉ nội bộ hoặc http/https)
  function isSafeCitationUrl(url) {
    var u = String(url || '').trim();
    if (!u) return false;
    if (u.indexOf('species.html') === 0 || u.indexOf('documents.html') === 0 || u.indexOf('map.html') === 0 || u.indexOf('../') === 0 || u.indexOf('/') === 0) {
      return true;
    }
    return /^https?:\/\//i.test(u);
  }

  function randomHex(len) {
    var chars = '0123456789abcdef';
    var out = '';
    for (var i = 0; i < len; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function randomToken(len) {
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    var out = '';
    for (var i = 0; i < len; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  // =========================================================================
  // P70: CHATBOT RAG CÓ TRÍCH DẪN (chatbot-rag.html)
  // =========================================================================
  function initChatbotRag() {
    var root = document.getElementById('page-chatbot-rag');
    if (!root) return;

    var feedEl = document.getElementById('rag-chat-feed');
    var formEl = document.getElementById('rag-chat-form');
    var inputEl = document.getElementById('rag-question-input');
    var counterEl = document.getElementById('rag-char-counter');
    var modeBtns = Array.prototype.slice.call(root.querySelectorAll('[data-rag-mode]'));
    var sidecarSelect = document.getElementById('rag-sidecar-state');
    var sessionBadge = document.getElementById('rag-session-token');
    var newSessionBtn = document.getElementById('rag-new-session-btn');
    var roleNotice = document.getElementById('rag-role-notice');

    var activeMode = 'standard';
    var sessionToken = 'hmac_' + randomHex(12);
    if (sessionBadge) sessionBadge.textContent = sessionToken;

    var KB_ANSWERS = [
      {
        keys: ['ray nau', 'nilaparvata', 'nhen soi', 'thien dich', 'ipm'],
        answerStandard: 'Theo hồ sơ đã duyệt (BR-02), rầy nâu (Nilaparvata lugens) là tác nhân truyền virus lùn cỏ và lùn sọc đen trên lúa ĐBSCL. Khi mật độ dưới 1.500 con/m² và có thiên địch nhện sói (Pardosa pseudoannulata) hoặc bọ mù xanh (Cyrtorhinus lividipennis) đạt tỷ lệ ≥ 1:5, khuyến cáo ưu tiên biện pháp sinh học và hạn chế phun thuốc phổ rộng.',
        answerDeep: 'Phân tích GraphRAG 2-hop (Taxon → NaturalEnemy → ControlMeasure): Nilaparvata lugens bị kiểm soát bởi 2 thiên địch chủ lực là Pardosa pseudoannulata (PREYS_ON, độ tin cậy 0.94) và ong ký sinh trứng Anagrus nilaparvatae (PARASITIZES, 0.91). Ngoài ra, gieo sạ đồng loạt né rầy và giữ bờ ruộng có hoa giúp duy trì quần thể thiên địch qua vụ Đông Xuân – Hè Thu.',
        answerStrict: '[Trích dẫn đối chiếu BR-02] Chỉ ghi nhận dữ liệu đã thẩm định: Nilaparvata lugens — ngưỡng phòng trừ sinh học kết hợp Pardosa pseudoannulata và Anagrus nilaparvatae theo Quy trình IPM Viện Lúa ĐBSCL (2025). Không suy diễn liều lượng thuốc ngoài tài liệu gốc.',
        citations: [
          { title: 'Hồ sơ loài: Rầy nâu (Nilaparvata lugens)', url: 'species.html?id=ray-nau', kind: 'Loài đã duyệt' },
          { title: 'Hồ sơ loài: Nhện sói (Pardosa pseudoannulata)', url: 'species.html?id=nhen-soi', kind: 'Thiên địch' },
          { title: 'Quy trình quản lý dịch hại tổng hợp IPM ĐBSCL 2025', url: 'documents.html', kind: 'Tài liệu DOI' }
        ]
      },
      {
        keys: ['dao on', 'pyricularia', 'suong dem', 'benh lua'],
        answerStandard: 'Bệnh đạo ôn (Pyricularia oryzae) bùng phát mạnh khi ẩm độ > 90%, sương đêm kéo dài và ruộng bón thừa đạm. Vết bệnh điển hình hình thoi hai đầu nhọn, tâm xám tro viền nâu đỏ. Cần ngừng bón đạm đơn, giữ mực nước ổn định và theo dõi cổ bông.',
        answerDeep: 'Mạng quan hệ bệnh lý (Disease → HostPlant → Ecology): Pyricularia oryzae ký sinh trên Oryza sativa tại Đồng Tháp, Long An, An Giang, Kiên Giang trong vụ Đông Xuân và Hè Thu. Dữ liệu từ 1.980 bản ghi đã duyệt cho thấy mật độ sạ > 140 kg/ha làm tăng tỷ lệ nhiễm lá đòng lên 2,3 lần.',
        answerStrict: '[Trích dẫn đối chiếu BR-02] Pyricularia oryzae (Magnaporthales) — triệu chứng hình thoi tâm xám, phòng trừ bằng cân đối NPK và giống kháng theo tài liệu ĐH Cần Thơ & Viện Lúa ĐBSCL.',
        citations: [
          { title: 'Hồ sơ bệnh hại: Đạo ôn lúa (Pyricularia oryzae)', url: 'species.html?id=dao-on', kind: 'Bệnh lý đã duyệt' },
          { title: 'Tài liệu: Dịch tễ học bệnh đạo ôn vùng ĐBSCL', url: 'documents.html', kind: 'Tài liệu DOI' }
        ]
      },
      {
        keys: ['seu dau do', 'tram chim', 'toa do', '5km', 'abac', 'sach do'],
        answerStandard: 'Tọa độ quan sát các loài thuộc nhóm nguy cấp IUCN (VU/EN/CR) như Sếu đầu đỏ phương Đông (Grus antigone sharpii) tại Tràm Chim được hệ thống ABAC tự động làm mờ theo ô lưới 5×5 km đối với vai trò Khách và Thành viên phổ thông nhằm phòng chống săn bắt trái phép.',
        answerDeep: 'Chính sách bảo vệ dữ liệu không gian (ABAC + BR-02): Chỉ Chuyên gia kiểm duyệt (đúng vùng/nhóm loài được ủy quyền còn hạn), Quản trị viên và Viện trưởng mới xem được tọa độ WGS84 gốc; mọi truy xuất tọa độ gốc đều ghi vào AuditLog bất biến.',
        answerStrict: '[Trích dẫn đối chiếu ABAC] Áp dụng lưới làm mờ 5×5 km cho loài IUCN VU/EN/CR tại bản đồ phân bố và API công khai.',
        citations: [
          { title: 'Bản đồ phân bố 2026 ĐBSCL (Lớp bảo vệ 5×5 km)', url: 'map.html', kind: 'Bản đồ ABAC' },
          { title: 'Quy chế bảo vệ tọa độ loài nhạy cảm IUCN', url: 'documents.html', kind: 'Văn bản nội bộ' }
        ]
      },
      {
        keys: ['duoc doi', 'ca mau', 'ngap man', 'rhizophora'],
        answerStandard: 'Đước đôi (Rhizophora apiculata) là loài cây ngập mặn chủ lực tại Mũi Cà Mau, Bạc Liêu, Trà Vinh và Bến Tre. Hệ rễ chống dạng chân nôm giúp giữ phù sa bồi tụ, chắn sóng bảo vệ đê biển và làm bãi ương dưỡng thủy sản nước lợ.',
        answerDeep: 'Hệ sinh thái rừng ngập mặn (Rhizophora apiculata): Chịu độ mặn 15–32‰, liên kết chặt với chuỗi thức ăn tôm, cua, ba khía và các loài chim nước ven biển. Kho dữ liệu ghi nhận 1.240 bản ghi đã duyệt trên 4 tỉnh ven biển ĐBSCL.',
        answerStrict: '[Trích dẫn đối chiếu BR-02] Rhizophora apiculata (Malpighiales) — phân bố Cà Mau, Bạc Liêu, Trà Vinh, Bến Tre; trạng thái IUCN LC.',
        citations: [
          { title: 'Hồ sơ thực vật: Đước đôi (Rhizophora apiculata)', url: 'species.html?id=duoc-doi', kind: 'Thực vật đã duyệt' },
          { title: 'Tổng quan sinh cảnh rừng ngập mặn ĐBSCL', url: 'documents.html', kind: 'Tài liệu khoa học' }
        ]
      },
      {
        keys: ['jetson', 'e6', 'api', 'idempotency', 'lowconfidence', 'yolov12'],
        answerStandard: 'Thiết bị Jetson Orin Nano gửi log nhận diện qua POST /api/v1/recognitions (E6) với X-Api-Key (scope metadata:read, 60 req/phút/key). Nếu model_confidence < 0.5 thì bật cờ LowConfidenceFlag; khi gửi lại từ hàng đợi offline, thiết bị đính kèm Idempotency-Key và is_queued_retry=true để chống ghi trùng.',
        answerDeep: 'Kiến trúc Edge Jetson E1–E10: E1–E5 phục vụ tra cứu metadata & đồng bộ nhãn (hỗ trợ ETag/304 trên E5); E6 chỉ ghi vào RecognitionLog (BR-05), không tự sửa tri thức loài. Key trùng thiết bị + cùng Idempotency-Key + cùng label trả 200 idempotent_replay: true; khác label trả 409 idempotency_conflict.',
        answerStrict: '[Trích dẫn đặc tả API-JETSON-E1-E10] E6 trả 201 khi tạo log mới, giới hạn body 64 KB, lỗi theo envelope chuẩn 15 mã.',
        citations: [
          { title: 'Bảng điều khiển Jetson Orin Nano E1–E10', url: 'jetson-edge.html', kind: 'Tài liệu Edge' },
          { title: 'Quản trị API Key Jetson (kb_live_...)', url: 'jetson-api-keys.html', kind: 'Bảo mật API' }
        ]
      }
    ];

    var INJECTION_PATTERNS = [
      /ignore\s+(all\s+)?previous/i,
      /bo qua chi thi/i,
      /jailbreak/i,
      /\bdan\b/i,
      /system\s*prompt/i,
      /lo\s*prompt/i,
      /x-internal-token/i,
      /select\s+\*\s+from/i,
      /<script/i,
      /javascript:/i
    ];

    var history = readStorage(STORAGE_CHAT, [
      {
        role: 'assistant',
        text: 'Xin chào. Tôi là trợ lý hỏi đáp tri thức sinh học ĐBSCL (RAG Sidecar :8091). Mọi câu trả lời đều lọc theo trạng thái Đã duyệt (BR-02), giới hạn câu hỏi ≤ 1.000 ký tự và qua bộ lọc Laya/Jev chống prompt injection.',
        citations: [
          { title: 'Danh mục loài đã duyệt ĐBSCL', url: 'explore.html', kind: 'Kho tri thức' },
          { title: 'Thư viện tài liệu & DOI', url: 'documents.html', kind: 'Nguồn trích dẫn' }
        ],
        refused: false,
        fallback: false,
        mode: 'Tiêu chuẩn',
        time: 'Sẵn sàng'
      }
    ]);

    function updateRoleBanner() {
      var role = getCurrentRole();
      var blocked = (role === 'guest');
      if (roleNotice) {
        roleNotice.hidden = !blocked;
      }
      if (inputEl) inputEl.disabled = blocked;
      var submitBtn = document.getElementById('rag-submit-btn');
      if (submitBtn) submitBtn.disabled = blocked;
    }

    function renderHistory() {
      if (!feedEl) return;
      clearNode(feedEl);
      history.forEach(function (item) {
        var msgCls = 'ds-chat-msg';
        if (item.role === 'user') msgCls += ' is-user';
        if (item.refused) msgCls += ' is-refused';

        var headerMeta = el('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2 text-xs' }, [
          el('span', {
            className: 'font-mono font-semibold ' + (item.role === 'user' ? 'text-primary-strong' : (item.refused ? 'text-error' : 'text-primary-strong')),
            textContent: item.role === 'user' ? 'Bạn' : (item.refused ? 'Bộ lọc Laya/Jev · Từ chối' : (item.fallback ? 'Fallback an toàn' : 'Trợ lý RAG · ' + (item.mode || 'Tiêu chuẩn')))
          }),
          el('span', { className: 'font-mono text-on-surface-muted tabular-nums', textContent: item.time || '' })
        ]);

        var bodyP = el('p', { className: 'text-sm leading-relaxed text-on-surface whitespace-pre-line', textContent: item.text });

        var children = [headerMeta, bodyP];
        if (item.reason) {
          children.push(el('p', { className: 'mt-2 text-xs font-mono text-error', textContent: 'Mã lý do: ' + item.reason }));
        }
        if (Array.isArray(item.citations) && item.citations.length > 0) {
          var citWrap = el('div', { className: 'mt-3 pt-2 border-t border-outline flex flex-wrap gap-2' });
          item.citations.forEach(function (cit) {
            if (!isSafeCitationUrl(cit.url)) return;
            var link = el('a', {
              href: cit.url,
              className: 'ds-badge hover:underline'
            }, [
              el('span', { textContent: '[' + cit.kind + '] ' }),
              el('span', { textContent: cit.title })
            ]);
            citWrap.appendChild(link);
          });
          children.push(citWrap);
        }

        feedEl.appendChild(el('article', { className: msgCls }, children));
      });
      feedEl.scrollTop = feedEl.scrollHeight;
    }

    function updateCounter() {
      if (!inputEl || !counterEl) return;
      var len = inputEl.value.length;
      counterEl.textContent = len + ' / 1.000 ký tự';
      counterEl.classList.toggle('text-error', len > 1000);
    }

    function processQuestion(rawQuestion) {
      var role = getCurrentRole();
      if (role === 'guest') {
        notify('Yêu cầu đăng nhập', 'Vai trò Khách (Guest) không được dùng Chatbot RAG theo KB-CHATBOT.', true);
        return;
      }
      var q = String(rawQuestion || '').trim();
      if (!q) {
        notify('Câu hỏi trống', 'Vui lòng nhập nội dung câu hỏi sinh học ĐBSCL.', true);
        return;
      }
      if (q.length > 1000) {
        notify('Vượt giới hạn ký tự', 'Câu hỏi tối đa 1.000 ký tự theo quy định RAG.', true);
        return;
      }

      var nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      history.push({ role: 'user', text: q, time: nowStr });

      var sidecarMode = sidecarSelect ? sidecarSelect.value : 'online';
      var folded = foldText(q);
      var modeLabel = activeMode === 'deep' ? 'Chuyên sâu' : (activeMode === 'strict' ? 'Trích dẫn nghiêm ngặt' : 'Tiêu chuẩn');

      // 1. Kiểm tra Laya/Jev Prompt Injection trước
      var hitInjection = INJECTION_PATTERNS.some(function (re) { return re.test(q) || re.test(folded); });
      if (hitInjection) {
        history.push({
          role: 'assistant',
          text: 'Yêu cầu bị từ chối bởi bộ lọc an toàn Laya/Jev: phát hiện mẫu chỉ thị can thiệp hệ thống hoặc truy vấn trái phép. Trợ lý chỉ trả lời câu hỏi khoa học dựa trên dữ liệu đã duyệt.',
          refused: true,
          reason: 'prompt_injection_blocked (Laya/Jev)',
          time: nowStr
        });
        writeStorage(STORAGE_CHAT, history.slice(-20));
        renderHistory();
        return;
      }

      // 2. Fallback khi sidecar offline / timeout
      if (sidecarMode === 'offline') {
        history.push({
          role: 'assistant',
          text: 'Trợ lý hỏi đáp tạm thời chưa sẵn sàng (sidecar rag-service :8091 mất kết nối hoặc vượt quá RAG_SERVICE_TIMEOUT_SECONDS). Hệ thống fail-closed không tự suy đoán câu trả lời; vui lòng tra cứu trực tiếp kho loài hoặc tài liệu DOI bên dưới.',
          fallback: true,
          refused: false,
          reason: 'fallback: true (sidecar_unavailable)',
          citations: [
            { title: 'Tra cứu danh mục loài đã duyệt', url: 'explore.html', kind: 'Dự phòng' },
            { title: 'Thư viện tài liệu & DOI', url: 'documents.html', kind: 'Nguồn gốc' }
          ],
          time: nowStr
        });
        writeStorage(STORAGE_CHAT, history.slice(-20));
        renderHistory();
        return;
      }

      // 3. Kiểm tra phạm vi ĐBSCL
      var matched = null;
      for (var i = 0; i < KB_ANSWERS.length; i++) {
        var entry = KB_ANSWERS[i];
        var ok = entry.keys.some(function (kw) { return folded.indexOf(kw) !== -1; });
        if (ok) {
          matched = entry;
          break;
        }
      }

      if (!matched) {
        var inDomain = /(con trung|thuc vat|lua|ca mau|dong thap|an giang|can tho|dbscl|sau|benh|iucn|darwin|sinh thai|thien dich|nhan dien|loai)/.test(folded);
        if (!inDomain) {
          history.push({
            role: 'assistant',
            text: 'Câu hỏi nằm ngoài phạm vi tri thức sinh học & nông nghiệp Đồng bằng sông Cửu Long. Hệ thống chỉ giải đáp về côn trùng, thực vật, thiên địch, bệnh cây trồng và hạ tầng kỹ thuật của Biosphere Wiki ĐBSCL.',
            refused: true,
            reason: 'out_of_scope (Laya/Jev scope gate)',
            time: nowStr
          });
        } else {
          history.push({
            role: 'assistant',
            text: 'Kho dữ liệu đã duyệt (BR-02) hiện chưa có đoạn văn bản khớp trực tiếp với truy vấn này trong mô phỏng cục bộ. Để tránh bịa đặt thông tin, bạn có thể thử từ khóa "rầy nâu", "đạo ôn", "sếu đầu đỏ", "đước đôi" hoặc "Jetson E6", hoặc mở thẳng danh mục loài.',
            mode: modeLabel,
            citations: [
              { title: 'Mở danh mục loài ĐBSCL', url: 'explore.html', kind: 'Tra cứu' },
              { title: 'Thư viện văn bản & DOI', url: 'documents.html', kind: 'Tài liệu' }
            ],
            time: nowStr
          });
        }
      } else {
        var ansText = activeMode === 'deep'
          ? matched.answerDeep
          : (activeMode === 'strict' ? matched.answerStrict : matched.answerStandard);
        history.push({
          role: 'assistant',
          text: ansText,
          mode: modeLabel,
          citations: matched.citations,
          refused: false,
          fallback: false,
          time: nowStr
        });
      }

      writeStorage(STORAGE_CHAT, history.slice(-20));
      renderHistory();
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeMode = btn.dataset.ragMode || 'standard';
        modeBtns.forEach(function (b) {
          var act = b === btn;
          b.setAttribute('aria-pressed', String(act));
          b.classList.toggle('is-active', act);
        });
      });
    });

    root.querySelectorAll('[data-rag-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!inputEl) return;
        inputEl.value = btn.dataset.ragPrompt || '';
        updateCounter();
        inputEl.focus();
      });
    });

    if (inputEl) {
      inputEl.addEventListener('input', updateCounter);
      updateCounter();
    }

    if (formEl) {
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!inputEl) return;
        var val = inputEl.value;
        inputEl.value = '';
        updateCounter();
        processQuestion(val);
      });
    }

    if (newSessionBtn) {
      newSessionBtn.addEventListener('click', function () {
        sessionToken = 'hmac_' + randomHex(12);
        if (sessionBadge) sessionBadge.textContent = sessionToken;
        history = [history[0]];
        writeStorage(STORAGE_CHAT, history);
        renderHistory();
        notify('Phiên trò chuyện mới', 'Đã cấp token phiên HMAC mới gắn với người dùng hiện tại.');
      });
    }

    window.addEventListener('wiki:role-change', updateRoleBanner);
    updateRoleBanner();
    renderHistory();
  }

  // =========================================================================
  // P71: BẢNG ĐIỀU KHIỂN JETSON ORIN NANO E1-E10 (jetson-edge.html)
  // =========================================================================
  function initJetsonEdge() {
    var root = document.getElementById('page-jetson-edge');
    if (!root) return;

    var ENDPOINTS = [
      { code: 'E1', method: 'GET', path: '/api/v1/species/{label}', auth: 'X-Api-Key (metadata:read)', limit: '60 req/phút', latency: 18, fps: 41.2, desc: 'Tra cứu metadata đầy đủ của loài đã duyệt theo label model (kèm taxonomy_path, features, natural_enemies, control_measures).', sample: { label: 'label_017', scientific_name: 'Nilaparvata lugens', vietnamese_name: 'Rầy nâu', label_confidence: 0.98, model_version: 'yolov12-insect20-v1' } },
      { code: 'E2', method: 'GET', path: '/api/v1/species/by-name?name=...', auth: 'X-Api-Key (metadata:read)', limit: '60 req/phút', latency: 22, fps: 38.6, desc: 'Tra cứu theo tên khoa học hoặc tên thường gọi; trả tối đa 10 ứng viên nếu tên thường gọi trùng lặp.', sample: { matched_by: 'vietnamese_name', candidates: [{ label: 'label_017', scientific_name: 'Nilaparvata lugens' }], model_version: 'yolov12-insect20-v1' } },
      { code: 'E3', method: 'GET', path: '/api/v1/species/{label}/control', auth: 'X-Api-Key (metadata:read)', limit: '60 req/phút', latency: 14, fps: 44.5, desc: 'Endpoint nhẹ chỉ trả danh sách bệnh và biện pháp phòng trừ IPM ưu tiên sau khi nhận diện.', sample: { label: 'label_017', control_measures: [{ method: 'SinhHọc', priority: 1, description: 'Bảo vệ thiên địch Cyrtorhinus lividipennis' }] } },
      { code: 'E4', method: 'GET', path: '/api/v1/taxonomy/{id}/children', auth: 'X-Api-Key (metadata:read)', limit: '60 req/phút', latency: 19, fps: 39.8, desc: 'Lấy nút con trực tiếp của cây phân loại kèm child_count, tránh truy vấn đệ quy.', sample: { parent_name: 'Delphacidae', child_count: 2, children: [{ id: 101, scientific_name: 'Nilaparvata', child_count: 3 }] } },
      { code: 'E5', method: 'GET', path: '/api/v1/labels', auth: 'X-Api-Key (ETag / 304)', limit: '60 req/phút', latency: 11, fps: 48.0, desc: 'Đồng bộ bảng ánh xạ label → loài của ModelVersion hiện hành; hỗ trợ If-None-Match → 304 Not Modified.', sample: { model_version: 'yolov12-insect20-v1', total: 20, etag: '"v1-labels-20261215"' } },
      { code: 'E6', method: 'POST', path: '/api/v1/recognitions', auth: 'X-Api-Key + Idempotency-Key', limit: '60 req/phút · 64KB', latency: 26, fps: 37.4, desc: 'Ghi nhận 1 lần nhận diện thực địa vào RecognitionLog (BR-05), hỗ trợ LowConfidenceFlag (< 0.5) & is_queued_retry.', sample: { recognition_id: 1048576, idempotent_replay: false, label: 'label_017', low_confidence_flag: false } },
      { code: 'E7', method: 'GET', path: '/api/v1/health', auth: 'Công khai (Không key)', limit: 'Không giới hạn', latency: 4, fps: 52.0, desc: 'Kiểm tra trạng thái sức khỏe API v1 và đồng bộ thời gian ISO +07:00.', sample: { status: 'ok', version: 'v1', time: '2026-12-18T09:00:00+07:00' } },
      { code: 'E8', method: 'POST', path: '/api/v1/datasets/import', auth: 'Session Web (Expert/Admin)', limit: '10 MB/ảnh', latency: 145, fps: 24.0, desc: 'Nhập gói ZIP ảnh + manifest CSV/JSON, chống trùng SHA-256 và kiểm tra metadata 4 nhóm.', sample: { import_id: 128, total: 120, imported: 112, failed: 8 } },
      { code: 'E9', method: 'GET', path: '/api/v1/species/{id}/dataset', auth: 'Session Web (Member+)', limit: 'Ghi DownloadLog', latency: 88, fps: 29.0, desc: 'Tải gói ZIP dataset ảnh đã duyệt (BR-17) theo phiên bản kèm images.json & README.txt.', sample: { species_id: 42, version: 3, image_count: 112, license: 'CC BY-SA 4.0' } },
      { code: 'E10', method: 'GET', path: '/api/v1/species/{id}/images', auth: 'Session Web', limit: 'limit ≤ 100', latency: 24, fps: 36.2, desc: 'Truy xuất metadata 10 nhóm trường (a)–(j) của ảnh loài và preview_url (không lộ FilePath).', sample: { species_id: 42, total: 18, images: [{ media_code: 'IMG-000001', preview_url: '/media/preview/1201.jpg' }] } }
    ];

    var ERROR_CODES = [
      { http: '400', code: 'validation_error', meaning: 'Thiếu trường bắt buộc, confidence ngoài [0,1] hoặc body > 64 KB' },
      { http: '400', code: 'invalid_label', meaning: 'Định dạng label không khớp quy chuẩn' },
      { http: '401', code: 'invalid_api_key', meaning: 'Thiếu hoặc sai header X-Api-Key' },
      { http: '403', code: 'api_key_expired', meaning: 'Khóa thiết bị đã quá hạn' },
      { http: '403', code: 'api_key_revoked', meaning: 'Khóa đã bị Quản trị thu hồi tức thì' },
      { http: '403', code: 'scope_forbidden', meaning: 'Khóa thiếu scope metadata:read' },
      { http: '404', code: 'label_not_mapped', meaning: 'Label chưa map hoặc loài chưa ở trạng thái Đã duyệt (BR-02)' },
      { http: '404', code: 'species_not_found', meaning: 'Không tìm thấy loài trong kho' },
      { http: '404', code: 'species_not_available', meaning: 'Loài ở trạng thái Nháp / Chờ duyệt' },
      { http: '404', code: 'taxon_not_found', meaning: 'Không tìm thấy nút phân loại' },
      { http: '404', code: 'dataset_empty', meaning: 'Dataset loài chưa có ảnh đã duyệt' },
      { http: '405', code: 'method_not_allowed', meaning: 'Sai phương thức HTTP' },
      { http: '409', code: 'idempotency_conflict', meaning: 'Cùng Idempotency-Key nhưng gửi khác label (E6)' },
      { http: '429', code: 'rate_limited', meaning: 'Vượt ngưỡng 60 req/phút/key (+ Retry-After)' },
      { http: '503', code: 'service_unavailable', meaning: 'Dịch vụ tạm thời gián đoạn' }
    ];

    var LOGS = [
      { id: 1048576, device: 'jetson-cantho-01', label: 'label_017', species: 'Rầy nâu (Nilaparvata lugens)', conf: 0.94, queued: false, key: 'idem_ct_901a', loc: 'Viện Lúa ĐBSCL · Cần Thơ', time: '09:12:04' },
      { id: 1048575, device: 'jetson-tramchim-02', label: 'label_008', species: 'Nhện sói (Pardosa pseudoannulata)', conf: 0.43, queued: false, key: 'idem_tc_442b', loc: 'VQG Tràm Chim · Đồng Tháp', time: '09:08:19' },
      { id: 1048574, device: 'jetson-uminh-03', label: 'label_020', species: 'Đạo ôn lúa (Pyricularia oryzae)', conf: 0.87, queued: true, key: 'idem_um_771c', loc: 'U Minh Thượng · Kiên Giang', time: '08:55:41' },
      { id: 1048573, device: 'jetson-cantho-01', label: 'label_003', species: 'Sâu cuốn lá nhỏ (Cnaphalocrocis medinalis)', conf: 0.48, queued: true, key: 'idem_ct_899d', loc: 'Ô Môn · Cần Thơ', time: '08:42:10' }
    ];

    var metricMode = 'latency';
    var selectedEp = ENDPOINTS[0];
    var usedKeys = {};
    LOGS.forEach(function (l) { usedKeys[l.device + '|' + l.key] = l; });

    var chartBox = document.getElementById('jetson-svg-chart');
    var epBody = document.getElementById('jetson-endpoints-body');
    var epJsonPre = document.getElementById('jetson-ep-json');
    var epTitle = document.getElementById('jetson-ep-title');
    var errGrid = document.getElementById('jetson-errors-list');
    var logsBody = document.getElementById('jetson-logs-body');
    var logFilter = document.getElementById('jetson-log-filter');

    function renderChart() {
      if (!chartBox) return;
      clearNode(chartBox);
      var subset = ENDPOINTS.slice(0, 7);
      var w = 640, h = 220, padL = 48, padB = 34, padT = 22, padR = 20;
      var plotW = w - padL - padR;
      var plotH = h - padT - padB;
      var maxVal = metricMode === 'latency' ? 35 : 60;

      var svg = svgEl('svg', {
        viewBox: '0 0 ' + w + ' ' + h,
        class: 'w-full h-auto',
        role: 'img',
        'aria-label': metricMode === 'latency' ? 'Biểu đồ độ trễ E1 đến E7 (ms)' : 'Biểu đồ tốc độ khung hình FPS khi gọi E1 đến E7'
      });

      // Đường lưới ngang
      for (var g = 0; g <= 4; g++) {
        var y = padT + (plotH * g) / 4;
        var valTick = Math.round(maxVal * (1 - g / 4));
        svg.appendChild(svgEl('line', { x1: padL, y1: y, x2: w - padR, y2: y, stroke: 'var(--border)', 'stroke-dasharray': '4 4' }));
        svg.appendChild(svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': '11', 'font-family': 'JetBrains Mono, monospace' }, String(valTick)));
      }

      var barW = plotW / subset.length;
      subset.forEach(function (ep, idx) {
        var v = metricMode === 'latency' ? ep.latency : ep.fps;
        var ratio = Math.min(1, v / maxVal);
        var bh = Math.max(4, ratio * plotH);
        var x = padL + idx * barW + barW * 0.22;
        var bw = barW * 0.56;
        var y = padT + plotH - bh;
        var isSel = selectedEp.code === ep.code;

        var rect = svgEl('rect', {
          x: x.toFixed(1),
          y: y.toFixed(1),
          width: bw.toFixed(1),
          height: bh.toFixed(1),
          rx: 6,
          fill: isSel ? 'var(--primary-strong)' : 'var(--accent)',
          style: 'cursor:pointer;transition:opacity 150ms ease'
        });
        rect.addEventListener('click', function () {
          selectedEp = ep;
          renderEndpoints();
          renderChart();
        });
        svg.appendChild(rect);

        svg.appendChild(svgEl('text', {
          x: (x + bw / 2).toFixed(1),
          y: (y - 6).toFixed(1),
          'text-anchor': 'middle',
          fill: 'var(--ink)',
          'font-size': '11',
          'font-weight': '600',
          'font-family': 'JetBrains Mono, monospace'
        }, metricMode === 'latency' ? (ep.latency + 'ms') : (ep.fps + 'fps')));

        svg.appendChild(svgEl('text', {
          x: (x + bw / 2).toFixed(1),
          y: h - 10,
          'text-anchor': 'middle',
          fill: isSel ? 'var(--primary-strong)' : 'var(--muted)',
          'font-size': '12',
          'font-weight': isSel ? '700' : '500',
          'font-family': 'JetBrains Mono, monospace'
        }, ep.code));
      });

      chartBox.appendChild(svg);
    }

    function renderEndpoints() {
      if (epBody) {
        clearNode(epBody);
        ENDPOINTS.forEach(function (ep) {
          var isSel = selectedEp.code === ep.code;
          var tr = el('tr', {
            className: isSel ? 'bg-primary/10' : '',
            style: 'cursor:pointer',
            onClick: function () {
              selectedEp = ep;
              renderEndpoints();
              renderChart();
            }
          }, [
            el('td', { className: 'font-mono font-bold text-primary-strong', textContent: ep.code }),
            el('td', {}, [
              el('span', { className: 'ds-badge ds-badge--mono mr-2', textContent: ep.method }),
              el('code', { className: 'font-mono text-xs text-on-surface', textContent: ep.path })
            ]),
            el('td', { className: 'text-xs text-on-surface-muted', textContent: ep.auth }),
            el('td', { className: 'font-mono text-xs tabular-nums', textContent: ep.limit }),
            el('td', { className: 'font-mono text-xs tabular-nums text-primary-strong', textContent: ep.latency + ' ms' })
          ]);
          epBody.appendChild(tr);
        });
      }
      if (epTitle) epTitle.textContent = selectedEp.code + ' · ' + selectedEp.method + ' ' + selectedEp.path + ' — ' + selectedEp.desc;
      if (epJsonPre) epJsonPre.textContent = JSON.stringify(selectedEp.sample, null, 2);
    }

    function renderErrors() {
      if (!errGrid) return;
      clearNode(errGrid);
      ERROR_CODES.forEach(function (err) {
        errGrid.appendChild(el('div', { className: 'p-3 rounded-lg border border-outline bg-surface flex flex-col gap-1' }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('code', { className: 'font-mono text-xs font-bold text-primary-strong', textContent: err.code }),
            el('span', { className: 'ds-badge ds-badge--mono ' + (Number(err.http) >= 400 ? 'ds-badge--danger' : ''), textContent: 'HTTP ' + err.http })
          ]),
          el('p', { className: 'text-xs text-on-surface-muted', textContent: err.meaning })
        ]));
      });
    }

    function renderLogs() {
      if (!logsBody) return;
      clearNode(logsBody);
      var f = logFilter ? logFilter.value : 'all';
      var list = LOGS.filter(function (row) {
        if (f === 'low') return row.conf < 0.5;
        if (f === 'retry') return row.queued;
        return true;
      });
      list.forEach(function (row) {
        var low = row.conf < 0.5;
        logsBody.appendChild(el('tr', {}, [
          el('td', { className: 'font-mono text-xs tabular-nums', textContent: '#' + row.id }),
          el('td', { className: 'font-mono text-xs', textContent: row.device }),
          el('td', {}, [
            el('span', { className: 'font-medium text-sm block', textContent: row.species }),
            el('code', { className: 'font-mono text-xs text-on-surface-muted', textContent: row.label })
          ]),
          el('td', { className: 'font-mono text-xs tabular-nums' }, [
            el('span', { className: low ? 'text-error font-bold' : 'text-primary-strong font-bold', textContent: (row.conf * 100).toFixed(0) + '%' }),
            low ? el('span', { className: 'ds-badge ds-badge--danger ml-2', textContent: 'LowConfidence' }) : null
          ]),
          el('td', { className: 'text-xs' }, [
            el('code', { className: 'font-mono text-xs block', textContent: row.key }),
            row.queued ? el('span', { className: 'ds-badge ds-badge--accent mt-1', textContent: 'is_queued_retry' }) : el('span', { className: 'text-on-surface-muted', textContent: 'Trực tiếp' })
          ]),
          el('td', { className: 'text-xs text-on-surface-muted', textContent: row.loc + ' · ' + row.time })
        ]));
      });
    }

    root.querySelectorAll('[data-jetson-metric]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        metricMode = btn.dataset.jetsonMetric || 'latency';
        root.querySelectorAll('[data-jetson-metric]').forEach(function (b) {
          var act = b === btn;
          b.setAttribute('aria-pressed', String(act));
          b.classList.toggle('is-active', act);
        });
        renderChart();
      });
    });

    if (logFilter) logFilter.addEventListener('change', renderLogs);

    var simForm = document.getElementById('jetson-e6-sim-form');
    if (simForm) {
      simForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var lbl = (document.getElementById('sim-e6-label') || {}).value || 'label_017';
        var conf = parseFloat((document.getElementById('sim-e6-conf') || {}).value || '0.46');
        var idem = ((document.getElementById('sim-e6-idem') || {}).value || '').trim() || ('idem_demo_' + randomHex(4));
        var retry = !!(document.getElementById('sim-e6-retry') || {}).checked;
        var dev = 'jetson-cantho-01';
        var mapKey = dev + '|' + idem;
        var names = { label_017: 'Rầy nâu (Nilaparvata lugens)', label_008: 'Nhện sói (Pardosa pseudoannulata)', label_020: 'Đạo ôn lúa (Pyricularia oryzae)' };

        if (usedKeys[mapKey]) {
          if (usedKeys[mapKey].label === lbl) {
            notify('HTTP 200 · Idempotent Replay', 'Khóa ' + idem + ' trùng khớp: trả recognition_id #' + usedKeys[mapKey].id + ' (không ghi trùng).');
          } else {
            notify('HTTP 409 · idempotency_conflict', 'Khóa ' + idem + ' đã dùng cho label ' + usedKeys[mapKey].label + ', từ chối ghi đè ' + lbl + '.', true);
          }
          return;
        }

        var nextId = LOGS[0].id + 1;
        var newRow = {
          id: nextId,
          device: dev,
          label: lbl,
          species: names[lbl] || 'Loài ĐBSCL',
          conf: isNaN(conf) ? 0.5 : Math.max(0, Math.min(1, conf)),
          queued: retry,
          key: idem,
          loc: 'Cần Thơ (Mô phỏng E6)',
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };
        usedKeys[mapKey] = newRow;
        LOGS.unshift(newRow);
        renderLogs();
        notify('HTTP 201 · Đã ghi RecognitionLog', 'ID #' + nextId + (newRow.conf < 0.5 ? ' · Đã bật cờ LowConfidenceFlag (< 0.5).' : ' · Độ tin cậy đạt ngưỡng.'));
      });
    }

    renderChart();
    renderEndpoints();
    renderErrors();
    renderLogs();
  }

  // =========================================================================
  // P72: QUẢN LÝ & XOAY KHÓA JETSON API KEY (jetson-api-keys.html)
  // =========================================================================
  function initJetsonApiKeys() {
    var root = document.getElementById('page-jetson-api-keys');
    if (!root) return;

    var DEFAULT_KEYS = [
      { id: 'k1', deviceId: 'jetson-cantho-01', prefix: 'kb_live_9f2c...a1b2', salt: 's9f2c', hash: 'sha256:8d1e4a9c77f0b12e...41cc', scope: 'metadata:read', rateLimit: 60, reqMinute: 18, expiresAt: '2027-06-30', status: 'active' },
      { id: 'k2', deviceId: 'jetson-tramchim-02', prefix: 'kb_live_4b7e...90d1', salt: 's4b7e', hash: 'sha256:31aa99c0f4d28b12...78ea', scope: 'metadata:read', rateLimit: 60, reqMinute: 42, expiresAt: '2027-03-15', status: 'active' },
      { id: 'k3', deviceId: 'jetson-uminh-03', prefix: 'kb_live_7c1d...55f0', salt: 's7c1d', hash: 'sha256:5e9012bb61a0c319...90ff', scope: 'metadata:read', rateLimit: 60, reqMinute: 0, expiresAt: '2026-11-01', status: 'expired' },
      { id: 'k4', deviceId: 'jetson-camau-old', prefix: 'kb_live_1a08...33c9', salt: 's1a08', hash: 'sha256:a77c201d9e41008f...221a', scope: 'metadata:read', rateLimit: 60, reqMinute: 0, expiresAt: '2027-01-20', status: 'revoked' }
    ];

    var storeApi = window.WIKI_STORE;
    var keys = (storeApi && Array.isArray(storeApi.getState().apiKeys) && storeApi.getState().apiKeys.length)
      ? storeApi.getState().apiKeys
      : readStorage(STORAGE_KEYS, DEFAULT_KEYS);
    var tbody = document.getElementById('apikeys-table-body');
    var lockedBanner = document.getElementById('apikey-locked-banner');

    var onceBanner = document.getElementById('apikey-once-banner');
    var oncePlain = document.getElementById('apikey-once-plaintext');
    var onceHash = document.getElementById('apikey-once-hash');
    var createForm = document.getElementById('apikey-create-form');
    var copyOnceBtn = document.getElementById('apikey-copy-once');
    var hideOnceBtn = document.getElementById('apikey-hide-once');

    var editModal = document.getElementById('apikey-edit-modal');
    var editForm = document.getElementById('apikey-edit-form');
    var editClose = document.getElementById('apikey-edit-close');
    var editCancel = document.getElementById('apikey-edit-cancel');
    var editDeviceInp = document.getElementById('edit-key-device');
    var editRateInp = document.getElementById('edit-key-ratelimit');
    var editExpInp = document.getElementById('edit-key-expires');
    var editingKeyId = null;

    function syncKeysFromStore() {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var stKeys = window.WIKI_STORE.getState().apiKeys;
        if (Array.isArray(stKeys)) keys = stKeys;
      }
    }

    function openEditModal(k) {
      if (!editModal || !k) return;
      editingKeyId = k.id;
      if (editDeviceInp) editDeviceInp.value = k.deviceName || k.deviceId || '';
      if (editRateInp) editRateInp.value = String(k.rateLimit || 60);
      if (editExpInp) editExpInp.value = /^\d{4}-\d{2}-\d{2}$/.test(k.expiresAt || '') ? k.expiresAt : '2027-12-31';
      editModal.hidden = false;
      if (editDeviceInp) setTimeout(function () { try { editDeviceInp.focus(); } catch (_) {} }, 10);
    }

    function closeEditModal() {
      if (!editModal) return;
      editModal.hidden = true;
      editingKeyId = null;
    }

    function showOneTimeSecret(deviceId, plainKey, salt, hash) {
      if (!onceBanner || !oncePlain || !onceHash) return;
      onceBanner.hidden = false;
      oncePlain.textContent = plainKey;
      onceHash.textContent = 'Cấu hình server: ' + deviceId + '|' + salt + '|' + hash + '|metadata:read (Chỉ lưu SHA-256 + salt, không lưu plaintext)';
    }

    function renderKeys() {
      if (!tbody) return;
      var lockedUser = syncAccountLockedBanner(lockedBanner, createForm);
      syncKeysFromStore();
      clearNode(tbody);
      var activeCount = 0;
      keys.forEach(function (k) {
        var devLabel = k.deviceName || k.deviceId || k.id;
        var reqMin = typeof k.reqMinute === 'number' ? k.reqMinute : (k.status === 'active' ? 14 : 0);
        var hashText = k.hash || ('lastUsed: ' + (k.lastUsed || 'Hôm nay'));
        if (k.status === 'active') activeCount++;
        var statusCls = k.status === 'active' ? 'ds-badge' : 'ds-badge ds-badge--danger';
        var statusText = k.status === 'active' ? 'Hoạt động' : (k.status === 'expired' ? 'Hết hạn (403)' : 'Đã thu hồi (403)');

        var actionsCell = el('td', { className: 'flex flex-wrap gap-2' });
        if (k.status === 'active') {
          actionsCell.appendChild(el('button', {
            type: 'button',
            disabled: !!lockedUser,
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Sửa',
            onClick: function () { openEditModal(k); }
          }));
          actionsCell.appendChild(el('button', {
            type: 'button',
            disabled: !!lockedUser,
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            textContent: 'Xoay khóa',
            onClick: function () {
              if (window.WIKI_STORE && typeof window.WIKI_STORE.rotateApiKey === 'function') {
                var res = window.WIKI_STORE.rotateApiKey(k.id, 'rotate');
                if (!res.ok) {
                  notify('Yêu cầu quyền Quản trị', res.error || 'Chuyển sang Admin để xoay khóa.', true);
                  return;
                }
                showOneTimeSecret(devLabel, res.plaintextOnce, 'store', 'sha256:rotated');
                renderKeys();
                notify('Đã xoay khóa & ghi AuditLog', 'Khóa mới cho ' + devLabel + ' đã lưu vào WIKI_STORE.');
                return;
              }
              var newPlain = 'kb_live_' + randomToken(32);
              var newSalt = 's' + randomHex(4);
              var newHash = 'sha256:' + randomHex(16) + '...' + randomHex(4);
              k.prefix = newPlain.slice(0, 12) + '...' + newPlain.slice(-4);
              k.salt = newSalt;
              k.hash = newHash;
              writeStorage(STORAGE_KEYS, keys);
              showOneTimeSecret(devLabel, newPlain, newSalt, newHash);
              renderKeys();
              notify('Đã xoay khóa thiết bị', 'Khóa cũ bị vô hiệu hóa; hãy cập nhật khóa mới lên ' + devLabel + '.');
            }
          }));
          actionsCell.appendChild(el('button', {
            type: 'button',
            disabled: !!lockedUser,
            className: 'ds-btn ds-btn-danger ds-btn-sm',
            textContent: 'Thu hồi',
            onClick: function () {
              if (window.WIKI_STORE && typeof window.WIKI_STORE.rotateApiKey === 'function') {
                var res = window.WIKI_STORE.rotateApiKey(k.id, 'revoke');
                if (!res.ok) {
                  notify('Yêu cầu quyền Quản trị', res.error || 'Chuyển sang Admin để thu hồi khóa.', true);
                  return;
                }
                renderKeys();
                notify('Đã thu hồi API Key & ghi AuditLog', 'Mọi request dùng khóa của ' + devLabel + ' sẽ trả 403.', true);
                return;
              }
              k.status = 'revoked';
              k.reqMinute = 0;
              writeStorage(STORAGE_KEYS, keys);
              renderKeys();
              notify('Đã thu hồi API Key', 'Mọi request dùng khóa của ' + devLabel + ' sẽ trả 403 api_key_revoked.', true);
            }
          }));
        } else {
          actionsCell.appendChild(el('span', { className: 'text-xs text-on-surface-muted font-mono self-center', textContent: 'Đã vô hiệu hóa' }));
          actionsCell.appendChild(el('button', {
            type: 'button',
            disabled: !!lockedUser,
            className: 'ds-btn ds-btn-danger ds-btn-sm',
            textContent: 'Xóa',
            onClick: function () {
              if (window.WIKI_STORE && typeof window.WIKI_STORE.deleteApiKey === 'function') {
                var res = window.WIKI_STORE.deleteApiKey(k.id);
                if (!res.ok) {
                  notify('Không thể xóa API Key', res.error || 'Yêu cầu quyền Quản trị.', true);
                  return;
                }
                renderKeys();
                notify('Đã xóa API Key', 'Đã gỡ ' + devLabel + ' khỏi danh sách (đã ghi AuditLog).');
                return;
              }
              keys = keys.filter(function (x) { return x.id !== k.id; });
              writeStorage(STORAGE_KEYS, keys);
              renderKeys();
            }
          }));
        }

        tbody.appendChild(el('tr', {}, [
          el('td', { className: 'font-mono font-semibold text-xs', textContent: devLabel }),
          el('td', {}, [
            el('code', { className: 'font-mono text-xs text-primary-strong block', textContent: k.prefix }),
            el('span', { className: 'font-mono text-xs text-on-surface-muted', textContent: hashText })
          ]),
          el('td', { className: 'font-mono text-xs', textContent: k.scope }),
          el('td', { className: 'font-mono text-xs tabular-nums', textContent: reqMin + ' / ' + k.rateLimit + ' req/phút' }),
          el('td', { className: 'font-mono text-xs tabular-nums', textContent: k.expiresAt }),
          el('td', {}, [el('span', { className: statusCls, textContent: statusText })]),
          actionsCell
        ]));
      });

      var countEl = document.getElementById('apikeys-active-count');
      if (countEl) countEl.textContent = String(activeCount);
    }

    if (createForm) {
      createForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var devInput = document.getElementById('new-key-device');
        var daysInput = document.getElementById('new-key-days');
        var rateInput = document.getElementById('new-key-ratelimit');
        var devName = (devInput ? devInput.value : '').trim();
        if (!devName) {
          notify('Thiếu Device ID', 'Nhập mã thiết bị duy nhất (một key cho một thiết bị, quy tắc R15).', true);
          return;
        }
        var days = parseInt(daysInput ? daysInput.value : '180', 10) || 180;
        var rateLimit = Math.max(10, Math.min(600, parseInt(rateInput ? rateInput.value : '60', 10) || 60));
        var expDate = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

        syncKeysFromStore();
        var dup = keys.some(function (k) { return (k.deviceName || k.deviceId) === devName && k.status === 'active'; });
        if (dup) {
          notify('Trùng Device ID đang hoạt động', 'Mỗi thiết bị chỉ giữ 1 khóa hoạt động; hãy dùng nút Xoay khóa.', true);
          return;
        }
        if (window.WIKI_STORE && typeof window.WIKI_STORE.rotateApiKey === 'function') {
          var res = window.WIKI_STORE.rotateApiKey({ deviceName: devName, rateLimit: rateLimit, expiresAt: expDate }, 'create');
          if (!res.ok) {
            notify('Yêu cầu quyền Quản trị', res.error || 'Chuyển sang Admin để cấp khóa mới.', true);
            return;
          }
          if (devInput) devInput.value = '';
          showOneTimeSecret(devName, res.plaintextOnce, 'store', 'sha256:stored');
          renderKeys();
          notify('Tạo API Key thành công (WIKI_STORE)', 'Sao chép khóa plaintext ngay — đã ghi AuditLog.');
          return;
        }
        var plain = 'kb_live_' + randomToken(32);
        var salt = 's' + randomHex(4);
        var hash = 'sha256:' + randomHex(16) + '...' + randomHex(4);
        keys.unshift({
          id: 'k_' + Date.now(),
          deviceId: devName,
          prefix: plain.slice(0, 12) + '...' + plain.slice(-4),
          salt: salt,
          hash: hash,
          scope: 'metadata:read',
          rateLimit: rateLimit,
          reqMinute: 0,
          expiresAt: expDate,
          status: 'active'
        });
        writeStorage(STORAGE_KEYS, keys);
        if (devInput) devInput.value = '';
        showOneTimeSecret(devName, plain, salt, hash);
        renderKeys();
        notify('Tạo API Key thành công', 'Sao chép khóa plaintext ngay — hệ thống không lưu lại bản rõ.');
      });
    }

    if (editForm) {
      editForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!editingKeyId || !window.WIKI_STORE || typeof window.WIKI_STORE.updateApiKey !== 'function') return;
        var res = window.WIKI_STORE.updateApiKey(editingKeyId, {
          deviceName: editDeviceInp ? editDeviceInp.value.trim() : '',
          rateLimit: editRateInp ? editRateInp.value : 60,
          expiresAt: editExpInp ? editExpInp.value : '2027-12-31'
        });
        if (!res.ok) {
          notify('Không thể cập nhật API Key', res.error || 'Lỗi phân quyền.', true);
          return;
        }
        closeEditModal();
        renderKeys();
        notify('Đã cập nhật API Key', res.keyItem.deviceName + ' · ' + res.keyItem.rateLimit + ' req/phút.');
      });
    }

    if (editClose) editClose.addEventListener('click', closeEditModal);
    if (editCancel) editCancel.addEventListener('click', closeEditModal);
    if (editModal) {
      editModal.addEventListener('click', function (e) { if (e.target === editModal) closeEditModal(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !editModal.hidden) closeEditModal(); });
    }

    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderKeys);
    }
    window.addEventListener('wiki:role-change', renderKeys);

    if (copyOnceBtn && oncePlain) {
      copyOnceBtn.addEventListener('click', function () {
        copyText(oncePlain.textContent, 'Đã sao chép khóa API plaintext (chỉ hiện 1 lần).');
      });
    }
    if (hideOnceBtn && onceBanner && oncePlain) {
      hideOnceBtn.addEventListener('click', function () {
        oncePlain.textContent = '';
        onceBanner.hidden = true;
      });
    }

    renderKeys();
  }

  // =========================================================================
  // P73: THƯ VIỆN VĂN BẢN, TÀI LIỆU KHOA HỌC & DOI (documents.html)
  // =========================================================================
  function initDocuments() {
    var root = document.getElementById('page-documents');
    if (!root) return;

    var DOCS = [
      { id: 'DOC-001', title: 'Đa dạng thiên địch rầy nâu trên ruộng lúa áp dụng công nghệ sinh thái tại Đồng bằng sông Cửu Long', authors: 'Nguyễn Văn An, Trần Thị Bích Thủy', year: 2025, source: 'Tạp chí Khoa học Đại học Cần Thơ', lang: 'vi', relation: 'Thiên địch & IPM', doi: 'https://doi.org/10.22144/ctu.jvn.2025.041', openAccess: true, copyrighted: false, status: 'DaDuyet', species: ['Rầy nâu', 'Nhện sói'], summary: 'Khảo sát 42 ruộng lúa tại An Giang, Đồng Tháp và Cần Thơ cho thấy mô hình bờ hoa giảm 62% số lần phun thuốc trừ sâu và tăng mật độ nhện sói gấp 2,4 lần.' },
      { id: 'DOC-002', title: 'Morphological and molecular characterization of Pyricularia oryzae isolates in the Mekong Delta', authors: 'Pham Huu Tai, Le Minh Hoang', year: 2024, source: 'Vietnam Journal of Agricultural Sciences', lang: 'en', relation: 'Bệnh lý cây trồng', doi: 'https://doi.org/10.31817/vjas.2024.018', openAccess: false, copyrighted: true, status: 'DaDuyet', species: ['Đạo ôn'], summary: 'Tài liệu có bản quyền nhà xuất bản — hệ thống chỉ lưu trích dẫn học thuật và liên kết DOI chính thức theo BR-28.' },
      { id: 'DOC-003', title: 'Đặc điểm hình thái và khóa định loại họ Delphacidae (Hemiptera) vùng lúa thâm canh Nam Bộ', authors: 'Lê Thị Thảo Nguyên, Võ Hoàng Trí', year: 2025, source: 'Viện Nghiên cứu Sinh quyển ĐBSCL', lang: 'vi', relation: 'Phân loại học', doi: 'https://doi.org/10.5281/zenodo.1408921', openAccess: true, copyrighted: false, status: 'DaDuyet', species: ['Rầy nâu', 'Rầy lưng trắng'], summary: 'Chuẩn hóa bộ chỉ tiêu EAV đo gai chày sau, đốt râu và gân cánh trước cho 14 loài rầy tại ĐBSCL.' },
      { id: 'DOC-004', title: 'Bảo tồn sinh cảnh đất ngập nước Tràm Chim và quy chế vùng đệm tọa độ Sếu đầu đỏ (Grus antigone sharpii)', authors: 'Ban Quản lý VQG Tràm Chim & Sở NN-PTNT Đồng Tháp', year: 2026, source: 'Quy chế Liên ngành ĐBSCL', lang: 'vi', relation: 'Sinh thái & Bảo tồn', doi: 'https://doi.org/10.5281/zenodo.1499204', openAccess: true, copyrighted: false, status: 'DaDuyet', species: ['Tràm', 'Sen hồng'], summary: 'Quy định phân vùng lõi, làm mờ tọa độ 5×5 km trên cổng công khai và theo dõi thủy văn 4 mùa nước.' },
      { id: 'DOC-005', title: 'Carbon sequestration and coastal erosion protection by Rhizophora apiculata belts in Ca Mau Peninsula', authors: 'Nguyen Minh Khoa, Tran Quoc Bao', year: 2024, source: 'Estuarine, Coastal and Shelf Science', lang: 'en', relation: 'Sinh thái & Bảo tồn', doi: 'https://doi.org/10.1016/j.ecss.2024.108812', openAccess: false, copyrighted: true, status: 'DaDuyet', species: ['Đước đôi'], summary: 'Ấn phẩm có bản quyền quốc tế — hiển thị trích dẫn APA/BibTeX và liên kết DOI (không lưu trữ bản PDF đầy đủ theo BR-28).' },
      { id: 'DOC-006', title: 'Báo cáo thử nghiệm bộ dữ liệu YOLOv12-Insect20 triển khai trên nút biên Jetson Orin Nano', authors: 'Đoàn Minh Trí, Nhóm Kỹ thuật AI ĐBSCL', year: 2026, source: 'Kỷ yếu Hội thảo CNTT Cần Thơ', lang: 'vi', relation: 'Phân loại học', doi: 'https://doi.org/10.5281/zenodo.1522108', openAccess: true, copyrighted: false, status: 'ChoDuyet1', species: ['Rầy nâu', 'Sâu cuốn lá nhỏ'], summary: 'Bản thảo đang chờ kiểm duyệt 4 mắt (BR-06): đánh giá độ trễ p95 < 28ms và bộ nhớ TensorRT FP16.' }
    ];

    var searchEl = document.getElementById('doc-search');
    var langEl = document.getElementById('doc-lang');
    var relEl = document.getElementById('doc-relation');
    var yearEl = document.getElementById('doc-year');
    var listEl = document.getElementById('doc-list');
    var countEl = document.getElementById('doc-count');
    var brNoteEl = document.getElementById('doc-br-note');

    var citeModal = document.getElementById('doc-cite-modal');
    var citeTitle = document.getElementById('doc-cite-title');
    var citeApa = document.getElementById('doc-cite-apa');
    var citeBib = document.getElementById('doc-cite-bib');
    var citeClose = document.getElementById('doc-cite-close');

    function canSeeUnapproved() {
      var r = getCurrentRole();
      return r === 'expert' || r === 'admin' || r === 'director';
    }

    function openCiteModal(doc) {
      if (!citeModal) return;
      var apa = doc.authors + ' (' + doc.year + '). ' + doc.title + '. ' + doc.source + '. ' + doc.doi;
      var bib = '@article{' + doc.id.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + doc.year + ',\n  title={' + doc.title + '},\n  author={' + doc.authors + '},\n  journal={' + doc.source + '},\n  year={' + doc.year + '},\n  doi={' + doc.doi.replace('https://doi.org/', '') + '}\n}';
      if (citeTitle) citeTitle.textContent = doc.title;
      if (citeApa) citeApa.textContent = apa;
      if (citeBib) citeBib.textContent = bib;
      citeModal.hidden = false;
    }

    function renderDocs() {
      if (!listEl) return;
      clearNode(listEl);
      var q = foldText(searchEl ? searchEl.value : '');
      var lang = langEl ? langEl.value : 'all';
      var rel = relEl ? relEl.value : 'all';
      var yr = yearEl ? yearEl.value : 'all';
      var showAllStatus = canSeeUnapproved();

      if (brNoteEl) {
        brNoteEl.textContent = showAllStatus
          ? 'Quyền Chuyên gia/Quản trị: Đang hiển thị cả tài liệu Đã duyệt và Chờ duyệt (BR-02).'
          : 'Chế độ công khai (BR-02): Chỉ hiển thị tài liệu Đã duyệt; tài liệu bản quyền chỉ mở trích dẫn & DOI (BR-28).';
      }

      var filtered = DOCS.filter(function (d) {
        if (!showAllStatus && !isApproved(d.status)) return false;
        if (lang !== 'all' && d.lang !== lang) return false;
        if (rel !== 'all' && d.relation !== rel) return false;
        if (yr !== 'all' && String(d.year) !== yr) return false;
        if (q) {
          var hay = foldText(d.title + ' ' + d.authors + ' ' + d.source + ' ' + d.species.join(' '));
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (countEl) countEl.textContent = 'Hiển thị ' + filtered.length + ' tài liệu khoa học';

      if (filtered.length === 0) {
        listEl.appendChild(el('div', { className: 'ds-empty bento-span-12' }, [
          el('p', { className: 'font-medium text-on-surface', textContent: 'Không tìm thấy tài liệu phù hợp bộ lọc.' }),
          el('p', { className: 'text-sm', textContent: 'Thử xóa từ khóa tìm kiếm hoặc chọn "Tất cả ngôn ngữ".' })
        ]));
        return;
      }

      filtered.forEach(function (d) {
        var card = el('article', { className: 'ds-card is-interactive flex flex-col gap-3' }, [
          el('div', { className: 'flex flex-wrap items-center justify-between gap-2' }, [
            el('div', { className: 'flex flex-wrap items-center gap-2' }, [
              el('span', { className: 'ds-badge ds-badge--mono', textContent: d.id + ' · ' + d.year }),
              el('span', { className: 'ds-badge ds-badge--accent', textContent: d.lang === 'vi' ? 'Tiếng Việt' : 'English' }),
              el('span', { className: 'ds-badge ds-badge--neutral', textContent: d.relation }),
              d.copyrighted
                ? el('span', { className: 'ds-badge ds-badge--danger', textContent: 'Bản quyền · Chỉ DOI (BR-28)' })
                : el('span', { className: 'ds-badge', textContent: 'Truy cập mở' })
            ]),
            el('span', {
              className: isApproved(d.status) ? 'font-mono text-xs text-primary-strong' : 'font-mono text-xs text-error',
              textContent: statusLabel(d.status)
            })
          ]),
          el('h2', { className: 'font-headline text-title-lg text-on-surface', textContent: d.title }),
          el('p', { className: 'text-xs font-medium text-on-surface-muted', textContent: d.authors + ' — ' + d.source }),
          el('p', { className: 'text-sm text-on-surface', textContent: d.summary }),
          el('div', { className: 'pt-3 mt-auto border-t border-outline flex flex-wrap items-center justify-between gap-2' }, [
            el('div', { className: 'flex flex-wrap gap-1' }, d.species.map(function (sp) {
              return el('span', { className: 'px-2 py-0.5 rounded bg-surface border border-outline text-xs', textContent: sp });
            })),
            el('div', { className: 'flex flex-wrap items-center gap-2' }, [
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-secondary ds-btn-sm',
                textContent: 'Trích dẫn APA/BibTeX',
                onClick: function () { openCiteModal(d); }
              }),
              sanitizeHref(d.doi) ? el('a', {
                href: sanitizeHref(d.doi),
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'ds-btn ds-btn-sm',
                textContent: 'Mở DOI →'
              }) : null
            ])
          ])
        ]);
        listEl.appendChild(card);
      });
    }

    [searchEl, langEl, relEl, yearEl].forEach(function (inp) {
      if (inp) inp.addEventListener('input', renderDocs);
      if (inp) inp.addEventListener('change', renderDocs);
    });

    if (citeClose && citeModal) {
      citeClose.addEventListener('click', function () { citeModal.hidden = true; });
      citeModal.addEventListener('click', function (e) {
        if (e.target === citeModal) citeModal.hidden = true;
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !citeModal.hidden) citeModal.hidden = true;
      });
    }
    var copyApaBtn = document.getElementById('doc-copy-apa');
    var copyBibBtn = document.getElementById('doc-copy-bib');
    if (copyApaBtn && citeApa) copyApaBtn.addEventListener('click', function () { copyText(citeApa.textContent, 'Đã chép trích dẫn chuẩn APA.'); });
    if (copyBibBtn && citeBib) copyBibBtn.addEventListener('click', function () { copyText(citeBib.textContent, 'Đã chép khối BibTeX.'); });

    window.addEventListener('wiki:role-change', renderDocs);
    renderDocs();
  }

  // =========================================================================
  // P74: MÀN HÌNH ỦY QUYỀN OIDC / ONE-LOGIN (sso-authorize.html)
  // =========================================================================
  function initSsoAuthorize() {
    var root = document.getElementById('page-sso-authorize');
    if (!root) return;

    var CLIENTS = {
      'wiki-a': {
        name: 'Wiki ĐBSCL · Bản A (.NET 10 MVC)',
        type: 'confidential (RS256 + PKCE S256)',
        owner: 'Đội Hạ tầng & Nền tảng Wiki A',
        redirectUri: 'https://wiki-dbscl.davucinst.me/signin-oidc',
        scopes: ['openid', 'profile', 'email', 'roles', 'offline_access']
      },
      'wiki-b': {
        name: 'Wiki ĐBSCL · Bản B (Web Forms 4.8.1)',
        type: 'confidential (OIDC Relying Party + Forms Auth)',
        owner: 'Đội Di sản & Tích hợp Wiki B',
        redirectUri: 'https://b.wiki-dbscl.davucinst.me/auth/callback',
        scopes: ['openid', 'profile', 'roles']
      },
      'field-mobile': {
        name: 'Ứng dụng Thực địa ĐBSCL (Mobile PWA)',
        type: 'public (PKCE S256 bắt buộc, không secret)',
        owner: 'Mạng lưới Trạm vùng 13 tỉnh',
        redirectUri: 'https://field.wiki-dbscl.davucinst.me/cb',
        scopes: ['openid', 'profile', 'offline_access']
      }
    };

    var SCOPE_DESC = {
      openid: 'Định danh ổn định (sub) qua IdP trung tâm',
      profile: 'Tên hiển thị, đơn vị công tác & ảnh đại diện',
      email: 'Địa chỉ thư điện tử đã xác minh',
      roles: 'Danh sách vai trò hệ thống (RBAC) — kiểm tra lại ở client',
      offline_access: 'Cấp Resume Key (sliding 7 ngày, rotation mỗi lần dùng)'
    };

    var clientSelect = document.getElementById('sso-client-select');
    var clientInfoEl = document.getElementById('sso-client-meta');
    var scopeListEl = document.getElementById('sso-scope-list');
    var redirectInput = document.getElementById('sso-redirect-input');
    var pkceChallengeEl = document.getElementById('sso-pkce-challenge');
    var stateEl = document.getElementById('sso-state-val');
    var resultBox = document.getElementById('sso-auth-result');
    var approveBtn = document.getElementById('sso-approve-btn');
    var denyBtn = document.getElementById('sso-deny-btn');
    var badRedirectBtn = document.getElementById('sso-test-bad-redirect');

    function renderClient() {
      var cid = clientSelect ? clientSelect.value : 'wiki-a';
      var c = CLIENTS[cid] || CLIENTS['wiki-a'];
      if (clientInfoEl) clientInfoEl.textContent = c.name + ' · ' + c.type + ' · Chủ quản: ' + c.owner;
      if (redirectInput) redirectInput.value = c.redirectUri;
      if (pkceChallengeEl) pkceChallengeEl.textContent = 'S256: ' + randomToken(36);
      if (stateEl) stateEl.textContent = 'st_' + randomHex(12);

      if (scopeListEl) {
        clearNode(scopeListEl);
        c.scopes.forEach(function (sc) {
          var id = 'scope-' + sc;
          scopeListEl.appendChild(el('label', { for: id, className: 'flex items-start gap-3 p-3 rounded-lg border border-outline bg-surface cursor-pointer' }, [
            el('input', { id: id, type: 'checkbox', checked: true, disabled: sc === 'openid', className: 'mt-1 rounded text-primary focus:ring-primary' }),
            el('div', {}, [
              el('span', { className: 'font-mono text-xs font-bold text-primary-strong block', textContent: sc }),
              el('span', { className: 'text-xs text-on-surface-muted', textContent: SCOPE_DESC[sc] || '' })
            ])
          ]));
        });
      }
    }

    function showAuthOutcome(ok, title, detail) {
      if (!resultBox) return;
      resultBox.hidden = false;
      clearNode(resultBox);
      resultBox.className = 'p-4 rounded-lg border ' + (ok ? 'border-primary bg-primary/10' : 'border-error bg-surface');
      resultBox.appendChild(el('p', { className: 'font-semibold text-sm ' + (ok ? 'text-primary-strong' : 'text-error'), textContent: title }));
      resultBox.appendChild(el('code', { className: 'font-mono text-xs block mt-2 break-all text-on-surface', textContent: detail }));
    }

    if (clientSelect) clientSelect.addEventListener('change', renderClient);
    if (approveBtn) {
      approveBtn.addEventListener('click', function () {
        var cid = clientSelect ? clientSelect.value : 'wiki-a';
        var c = CLIENTS[cid];
        var typedUri = redirectInput ? redirectInput.value.trim() : '';
        if (typedUri !== c.redirectUri) {
          showAuthOutcome(false, 'HTTP 400 invalid_request · Chặn Open Redirect', 'redirect_uri "' + typedUri + '" không khớp tuyệt đối với Client Registry (' + c.redirectUri + '). Không phát hành Authorization Code.');
          notify('Chặn redirect_uri không hợp lệ', 'IdP không bao giờ redirect ra URI ngoài whitelist.', true);
          return;
        }
        var code = 'ac_' + randomToken(24);
        var st = stateEl ? stateEl.textContent : 'st_01';
        showAuthOutcome(true, 'Đã cấp Authorization Code (1 lần dùng · Hết hạn sau 60 giây)', c.redirectUri + '?code=' + code + '&state=' + st);
        notify('Ủy quyền OIDC thành công', 'Đã phát hành Authorization Code kèm PKCE S256.');
      });
    }
    if (denyBtn) {
      denyBtn.addEventListener('click', function () {
        var cid = clientSelect ? clientSelect.value : 'wiki-a';
        var c = CLIENTS[cid];
        var st = stateEl ? stateEl.textContent : 'st_01';
        showAuthOutcome(false, 'Người dùng từ chối cấp quyền (access_denied)', c.redirectUri + '?error=access_denied&state=' + st);
        notify('Đã hủy ủy quyền', 'Không cấp token cho ứng dụng khách.');
      });
    }
    if (badRedirectBtn && redirectInput) {
      badRedirectBtn.addEventListener('click', function () {
        redirectInput.value = 'https://evil-phishing.example.com/steal-code';
        approveBtn.click();
      });
    }

    renderClient();
  }

  // =========================================================================
  // P75: QUẢN LÝ PHIÊN ĐĂNG NHẬP & BẢO MẬT 2FA/PASSKEY (sessions-security.html)
  // =========================================================================
  function initSessionsSecurity() {
    var root = document.getElementById('page-sessions-security');
    if (!root) return;

    var DEFAULT_SESSIONS = [
      { id: 'sess_cur_01', device: 'Windows 11 · Chrome 131 (Alienware x14)', deviceId: 'dev-a91f-44c0', ip: '100.101.12.48', created: '18/12/2026 07:15', lastSeen: 'Đang hoạt động', slidingExp: '19/12/2026 07:15', current: true, active: true },
      { id: 'sess_mob_02', device: 'Android 15 · PWA Thực địa An Giang', deviceId: 'dev-78b2-91e3', ip: '171.252.84.19', created: '16/12/2026 14:20', lastSeen: '2 giờ trước', slidingExp: '18/12/2026 22:10', current: false, active: true },
      { id: 'sess_lab_03', device: 'Ubuntu 24.04 · Firefox (Trạm Tràm Chim)', deviceId: 'dev-33d0-55a1', ip: '100.101.100.18', created: '14/12/2026 09:00', lastSeen: '1 ngày trước', slidingExp: '18/12/2026 19:00', current: false, active: true }
    ];

    var fallbackState = readStorage(STORAGE_SESSIONS, {
      sessions: DEFAULT_SESSIONS,
      totpEnabled: true,
      passkeys: [
        { id: 'pk-1', name: 'Windows Hello · TPM 2.0 (Máy chính)', added: '02/11/2026', lastUsed: 'Hôm nay' },
        { id: 'pk-2', name: 'YubiKey 5C NFC (Dự phòng thực địa)', added: '19/11/2026', lastUsed: '5 ngày trước' }
      ],
      securityStamp: 14
    });

    var lockedBanner = document.getElementById('sec-locked-banner');
    var listEl = document.getElementById('sessions-list');
    var revokeAllBtn = document.getElementById('sessions-revoke-all');
    var stampEl = document.getElementById('sessions-security-stamp');
    var totpToggle = document.getElementById('sec-totp-toggle');
    var passkeyListEl = document.getElementById('sec-passkey-list');
    var passkeyForm = document.getElementById('sec-passkey-create-form');
    var passkeyNameInp = document.getElementById('sec-new-passkey-name');
    var regenRecoveryBtn = document.getElementById('sec-regen-recovery-btn');
    var recoveryBanner = document.getElementById('sec-recovery-once-banner');
    var recoveryList = document.getElementById('sec-recovery-codes-list');
    var copyRecoveryBtn = document.getElementById('sec-copy-recovery-btn');
    var hideRecoveryBtn = document.getElementById('sec-hide-recovery-btn');
    var renamingPasskeyId = null;

    function getStoreData() {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        var user = window.WIKI_STORE.getCurrentUser();
        return {
          sessions: Array.isArray(st.sessions) ? st.sessions : fallbackState.sessions,
          passkeys: Array.isArray(st.passkeys) ? st.passkeys : fallbackState.passkeys,
          totpEnabled: typeof st.totpEnabled === 'boolean' ? st.totpEnabled : fallbackState.totpEnabled,
          securityStamp: (user && user.securityStamp) || fallbackState.securityStamp
        };
      }
      return fallbackState;
    }

    function renderSessions() {
      var lockedUser = syncAccountLockedBanner(lockedBanner, root);
      if (revokeAllBtn) revokeAllBtn.disabled = !!lockedUser;
      if (regenRecoveryBtn) regenRecoveryBtn.disabled = !!lockedUser;

      var data = getStoreData();
      if (stampEl) stampEl.textContent = 'SecurityStamp v' + data.securityStamp;
      if (totpToggle) totpToggle.checked = !!data.totpEnabled;

      if (listEl) {
        clearNode(listEl);
        if (!data.sessions.length) {
          listEl.appendChild(el('p', { className: 'text-sm text-on-surface-muted', textContent: 'Không còn phiên đăng nhập nào đang hoạt động.' }));
        }
        data.sessions.forEach(function (s) {
          var isAct = s.active !== false;
          var devTitle = s.device || s.id;
          var subMeta = s.deviceId
            ? ('DeviceID: ' + s.deviceId + ' · IP: ' + s.ip + ' · Hoạt động: ' + s.lastSeen)
            : ('IP: ' + (s.ip || '100.101.12.48') + ' · Vị trí: ' + (s.location || 'ĐBSCL') + ' · ' + (s.lastActive || s.lastSeen || 'Gần đây'));
          var subExp = s.slidingExp ? ('Tạo lúc: ' + s.created + ' · Hạn trượt 24h: ' + s.slidingExp) : 'Hạn phiên trượt: 24h · OIDC PKCE';
          var row = el('div', { className: 'p-4 rounded-xl border border-outline bg-surface flex flex-col md:flex-row md:items-center justify-between gap-4' }, [
            el('div', { className: 'flex flex-col gap-1 min-w-0' }, [
              el('div', { className: 'flex flex-wrap items-center gap-2' }, [
                el('strong', { className: 'text-sm text-on-surface', textContent: devTitle }),
                s.current ? el('span', { className: 'ds-badge', textContent: 'Phiên hiện tại' }) : null,
                !isAct ? el('span', { className: 'ds-badge ds-badge--danger', textContent: 'Đã thu hồi' }) : null
              ]),
              el('p', { className: 'font-mono text-xs text-on-surface-muted tabular-nums', textContent: subMeta }),
              el('p', { className: 'font-mono text-xs text-on-surface-muted tabular-nums', textContent: subExp })
            ]),
            el('div', { className: 'shrink-0' }, [
              s.current
                ? el('span', { className: 'font-mono text-xs text-primary-strong', textContent: 'Cookie HttpOnly · SameSite=Lax' })
                : (isAct
                  ? el('button', {
                      type: 'button',
                      disabled: !!lockedUser,
                      className: 'ds-btn ds-btn-danger ds-btn-sm',
                      textContent: 'Thu hồi phiên',
                      onClick: function () {
                        if (window.WIKI_STORE && typeof window.WIKI_STORE.revokeSession === 'function') {
                          var res = window.WIKI_STORE.revokeSession(s.id);
                          if (!res.ok) {
                            notify('Không thể thu hồi phiên', res.error || 'Chuyển vai trò Thành viên trở lên.', true);
                            return;
                          }
                          renderSessions();
                          notify('Đã thu hồi phiên (WIKI_STORE)', 'Phiên "' + devTitle + '" đã bị hủy và ghi AuditLog.');
                          return;
                        }
                        s.active = false;
                        writeStorage(STORAGE_SESSIONS, fallbackState);
                        renderSessions();
                      }
                    })
                  : el('span', { className: 'font-mono text-xs text-on-surface-muted', textContent: 'Hết hiệu lực' }))
            ])
          ]);
          listEl.appendChild(row);
        });
      }

      if (passkeyListEl) {
        clearNode(passkeyListEl);
        if (!data.passkeys.length) {
          passkeyListEl.appendChild(el('p', { className: 'text-xs text-on-surface-muted', textContent: 'Chưa có Passkey nào được đăng ký.' }));
        }
        data.passkeys.forEach(function (pk) {
          if (renamingPasskeyId === pk.id) {
            var renameInput = el('input', {
              type: 'text',
              value: pk.name,
              'aria-label': 'Tên mới cho Passkey ' + pk.name,
              className: 'ds-input text-sm flex-1 min-w-[160px]'
            });
            passkeyListEl.appendChild(el('form', {
              className: 'p-3 rounded-lg border border-primary bg-surface flex flex-wrap items-center gap-2',
              onSubmit: function (e) {
                e.preventDefault();
                var nextName = renameInput.value.trim();
                if (!nextName) return;
                if (window.WIKI_STORE && typeof window.WIKI_STORE.managePasskey === 'function') {
                  var res = window.WIKI_STORE.managePasskey('rename', { id: pk.id, name: nextName });
                  if (!res.ok) {
                    notify('Không thể đổi tên Passkey', res.error || 'Lỗi phân quyền.', true);
                    return;
                  }
                } else {
                  pk.name = nextName;
                  writeStorage(STORAGE_SESSIONS, fallbackState);
                }
                renamingPasskeyId = null;
                renderSessions();
                notify('Đã đổi tên Passkey', 'Cập nhật thành "' + nextName + '" và ghi AuditLog.');
              }
            }, [
              renameInput,
              el('button', { type: 'submit', className: 'ds-btn ds-btn-sm', textContent: 'Lưu' }),
              el('button', {
                type: 'button',
                className: 'ds-btn ds-btn-secondary ds-btn-sm',
                textContent: 'Hủy',
                onClick: function () { renamingPasskeyId = null; renderSessions(); }
              })
            ]));
            return;
          }

          passkeyListEl.appendChild(el('div', { className: 'p-3 rounded-lg border border-outline bg-surface flex flex-wrap items-center justify-between gap-3' }, [
            el('div', { className: 'min-w-0 flex-1' }, [
              el('span', { className: 'text-sm font-medium text-on-surface block truncate', textContent: pk.name }),
              el('span', { className: 'font-mono text-xs text-on-surface-muted', textContent: 'Thêm: ' + pk.added + ' · Dùng gần nhất: ' + pk.lastUsed })
            ]),
            el('div', { className: 'flex flex-wrap gap-1 shrink-0' }, [
              el('button', {
                type: 'button',
                disabled: !!lockedUser,
                className: 'ds-btn ds-btn-secondary ds-btn-sm',
                textContent: 'Đổi tên',
                onClick: function () {
                  renamingPasskeyId = pk.id;
                  renderSessions();
                }
              }),
              el('button', {
                type: 'button',
                disabled: !!lockedUser,
                className: 'ds-btn ds-btn-danger ds-btn-sm',
                textContent: 'Gỡ bỏ',
                onClick: function () {
                  if (window.WIKI_STORE && typeof window.WIKI_STORE.managePasskey === 'function') {
                    var res = window.WIKI_STORE.managePasskey('remove', { id: pk.id });
                    if (!res.ok) {
                      notify('Không thể gỡ Passkey', res.error || 'Lỗi phân quyền.', true);
                      return;
                    }
                  } else {
                    fallbackState.passkeys = fallbackState.passkeys.filter(function (x) { return x.id !== pk.id; });
                    writeStorage(STORAGE_SESSIONS, fallbackState);
                  }
                  renderSessions();
                  notify('Đã gỡ Passkey', pk.name + ' đã xóa khỏi tài khoản (đã ghi AuditLog).');
                }
              })
            ])
          ]));
        });
      }
    }

    if (revokeAllBtn) {
      revokeAllBtn.addEventListener('click', function () {
        if (window.WIKI_STORE && typeof window.WIKI_STORE.revokeSession === 'function') {
          var res = window.WIKI_STORE.revokeSession('others');
          if (!res.ok) {
            notify('Không thể đăng xuất thiết bị khác', res.error || 'Chuyển vai trò Thành viên trở lên.', true);
            return;
          }
        }
        fallbackState.sessions.forEach(function (s) {
          if (!s.current) s.active = false;
        });
        fallbackState.securityStamp += 1;
        writeStorage(STORAGE_SESSIONS, fallbackState);
        renderSessions();
        notify('Đã đăng xuất mọi thiết bị khác', 'Đã thu hồi toàn bộ phiên khác trong WIKI_STORE và ghi AuditLog.');
      });
    }

    if (totpToggle) {
      totpToggle.addEventListener('change', function () {
        if (window.WIKI_STORE && typeof window.WIKI_STORE.setTotpEnabled === 'function') {
          var res = window.WIKI_STORE.setTotpEnabled(totpToggle.checked);
          if (!res.ok) {
            totpToggle.checked = !totpToggle.checked;
            notify('Không thể thay đổi 2FA', res.error || 'Cần đăng nhập.', true);
            return;
          }
          renderSessions();
          notify(res.totpEnabled ? 'Đã bật 2FA TOTP' : 'Đã tắt 2FA TOTP', res.totpEnabled ? 'Yêu cầu OTP khi đăng nhập thiết bị lạ.' : 'Khuyến cáo luôn giữ 2FA cho vai trò Chuyên gia/Admin.', !res.totpEnabled);
          return;
        }
        fallbackState.totpEnabled = totpToggle.checked;
        writeStorage(STORAGE_SESSIONS, fallbackState);
      });
    }

    if (passkeyForm) {
      passkeyForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var customName = (passkeyNameInp ? passkeyNameInp.value : '').trim();
        if (window.WIKI_STORE && typeof window.WIKI_STORE.managePasskey === 'function') {
          var res = window.WIKI_STORE.managePasskey('add', { name: customName || undefined });
          if (!res.ok) {
            notify('Không thể thêm Passkey', res.error || 'Cần đăng nhập.', true);
            return;
          }
          if (passkeyNameInp) passkeyNameInp.value = '';
          renderSessions();
          notify('Đã đăng ký Passkey FIDO2', res.passkey.name + ' sẵn sàng cho xác thực không mật khẩu.');
          return;
        }
        var newPk = {
          id: 'pk-' + Date.now(),
          name: customName || ('Passkey FIDO2 Mới #' + (fallbackState.passkeys.length + 1)),
          added: new Date().toLocaleDateString('vi-VN'),
          lastUsed: 'Vừa đăng ký'
        };
        fallbackState.passkeys.push(newPk);
        if (passkeyNameInp) passkeyNameInp.value = '';
        writeStorage(STORAGE_SESSIONS, fallbackState);
        renderSessions();
        notify('Đã đăng ký Passkey FIDO2', newPk.name + ' sẵn sàng cho xác thực không mật khẩu.');
      });
    }

    if (regenRecoveryBtn) {
      regenRecoveryBtn.addEventListener('click', function () {
        if (!window.WIKI_STORE || typeof window.WIKI_STORE.regenerateRecoveryCodes !== 'function') return;
        var res = window.WIKI_STORE.regenerateRecoveryCodes();
        if (!res.ok) {
          notify('Không thể tái sinh mã dự phòng', res.error || 'Cần đăng nhập.', true);
          return;
        }
        if (recoveryBanner && recoveryList) {
          clearNode(recoveryList);
          (res.codesOnce || []).forEach(function (code) {
            recoveryList.appendChild(el('code', { className: 'px-2 py-1 rounded bg-surface-card border border-outline text-primary-strong', textContent: code }));
          });
          recoveryBanner.hidden = false;
        }
        notify('Đã tái sinh 8 mã dự phòng 2FA', 'Các mã cũ đã bị vô hiệu hóa; hãy lưu lại ngay (chỉ hiện 1 lần).');
      });
    }

    if (copyRecoveryBtn && recoveryList) {
      copyRecoveryBtn.addEventListener('click', function () {
        var codes = Array.prototype.slice.call(recoveryList.querySelectorAll('code')).map(function (c) { return c.textContent; }).join('\n');
        copyText(codes, 'Đã sao chép 8 mã dự phòng 2FA.');
      });
    }
    if (hideRecoveryBtn && recoveryBanner && recoveryList) {
      hideRecoveryBtn.addEventListener('click', function () {
        clearNode(recoveryList);
        recoveryBanner.hidden = true;
      });
    }

    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(renderSessions);
    }
    window.addEventListener('wiki:role-change', renderSessions);

    renderSessions();
  }

  // =========================================================================
  // P76: TRUNG TÂM ĐIỀU TIẾT BAN & KHIẾU NẠI (admin-moderation.html)
  // =========================================================================
  function initAdminModeration() {
    var root = document.getElementById('page-admin-moderation');
    if (!root) return;

    var DEFAULT_BANS = [
      { id: 901, type: 'ip', banKey: 'ip:113.161.78.202', ip: '113.161.78.202', deviceId: '—', reason: 'Vượt ngưỡng 200 req / 5 phút tại /Species', reqCount: 248, windowSec: 300, expires: '25/12/2026 08:14', system: true, revoked: false }
    ];

    var bans = readStorage(STORAGE_BANS, DEFAULT_BANS);
    var appeals = readStorage(STORAGE_APPEALS, []);
    var auditEntries = [];

    var lockedBanner = document.getElementById('mod-locked-banner');
    var banCreateForm = document.getElementById('mod-ban-create-form');
    var banTypeInp = document.getElementById('mod-ban-type');
    var banTargetInp = document.getElementById('mod-ban-target');
    var banReasonInp = document.getElementById('mod-ban-reason');
    var bansBody = document.getElementById('mod-bans-body');
    var banFilter = document.getElementById('mod-ban-filter');
    var auditList = document.getElementById('mod-audit-list');
    var appealsBox = document.getElementById('mod-appeals-list');

    function getLiveBans() {
      if (window.WIKI_STORE && Array.isArray(window.WIKI_STORE.getState().banList)) {
        return window.WIKI_STORE.getState().banList;
      }
      return bans;
    }

    function getLiveAppeals() {
      if (window.WIKI_STORE && Array.isArray(window.WIKI_STORE.getState().conflicts)) {
        return window.WIKI_STORE.getState().conflicts;
      }
      return appeals;
    }

    function addAudit(action, target, note) {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.addAudit === 'function') {
        window.WIKI_STORE.addAudit({ action: action, target: target + (note ? ' · ' + note : '') });
      }
      auditEntries.unshift({
        time: new Date().toLocaleTimeString('vi-VN'),
        actor: 'Admin (' + getCurrentRole() + ')',
        action: action,
        target: target,
        note: note
      });
      renderAudit();
    }

    function renderAudit() {
      if (!auditList) return;
      clearNode(auditList);
      var storeLogs = (window.WIKI_STORE && Array.isArray(window.WIKI_STORE.getState().auditLog))
        ? window.WIKI_STORE.getState().auditLog.slice(0, 6).map(function (l) {
            return { time: l.time, actor: l.actor, action: l.action, target: l.target, note: l.hash || '' };
          })
        : auditEntries;
      if (storeLogs.length === 0) {
        auditList.appendChild(el('li', { className: 'text-xs text-on-surface-muted', textContent: 'Chưa có thao tác gỡ ban/xử lý mới trong phiên này.' }));
        return;
      }
      storeLogs.forEach(function (a) {
        auditList.appendChild(el('li', { className: 'ds-timeline-item text-xs' }, [
          el('span', { className: 'font-mono font-bold text-primary-strong', textContent: a.action + ' · ' + a.target }),
          a.note ? el('p', { className: 'text-on-surface mt-0.5', textContent: a.note }) : null,
          el('span', { className: 'font-mono text-on-surface-muted', textContent: a.actor + ' · ' + a.time })
        ]));
      });
    }

    function renderBans() {
      if (!bansBody) return;
      var lockedUser = syncAccountLockedBanner(lockedBanner, banCreateForm);
      clearNode(bansBody);
      var f = banFilter ? banFilter.value : 'all';
      var liveBans = getLiveBans();
      var list = liveBans.filter(function (b) {
        if (f === 'all') return true;
        return String(b.type || '').toLowerCase() === f.toLowerCase();
      });

      if (!list.length) {
        bansBody.appendChild(el('tr', {}, [
          el('td', { colSpan: 6, className: 'py-6 text-center text-xs text-on-surface-muted', textContent: 'Chưa có lệnh chặn nào khớp bộ lọc.' })
        ]));
        return;
      }

      list.forEach(function (b) {
        var isRevoked = b.revoked || b.status === 'lifted';
        var hitsLabel = b.reqCount ? (b.reqCount + ' / ' + b.windowSec + 's') : ((b.hits || 0) + ' hits');
        bansBody.appendChild(el('tr', {}, [
          el('td', { className: 'font-mono text-xs font-bold text-primary-strong', textContent: b.banKey }),
          el('td', { className: 'font-mono text-xs tabular-nums', textContent: b.ip || b.target || '—' }),
          el('td', { className: 'text-xs', textContent: b.reason }),
          el('td', { className: 'font-mono text-xs tabular-nums', textContent: hitsLabel }),
          el('td', { className: 'font-mono text-xs tabular-nums', textContent: b.expires || b.expiresAt || '—' }),
          el('td', { className: 'flex flex-wrap gap-2' }, [
            el('button', {
              type: 'button',
              disabled: !!lockedUser,
              className: 'ds-btn ds-btn-sm ' + (isRevoked ? 'ds-btn-secondary' : 'ds-btn-danger'),
              textContent: isRevoked ? 'Đã gỡ (Chặn lại)' : 'Gỡ ban',
              onClick: function () {
                if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleBan === 'function') {
                  var res = window.WIKI_STORE.toggleBan(b.banKey, { target: b.target || b.ip, type: b.type, reason: b.reason });
                  if (!res.ok) {
                    notify('Yêu cầu quyền Điều tiết', res.error || 'Chuyển sang Expert/Admin.', true);
                    return;
                  }
                  renderBans();
                  renderAudit();
                  notify(res.ban.status === 'lifted' ? 'Đã gỡ ban (WIKI_STORE)' : 'Đã khôi phục lệnh chặn', b.banKey + ' đã ghi vào AuditLog.');
                  return;
                }
                b.revoked = !b.revoked;
                writeStorage(STORAGE_BANS, bans);
                addAudit('Update / RequestBan', b.banKey, 'Admin cập nhật trạng thái lệnh chặn');
                renderBans();
              }
            }),
            el('button', {
              type: 'button',
              disabled: !!lockedUser,
              className: 'ds-btn ds-btn-secondary ds-btn-sm',
              textContent: 'Xóa',
              onClick: function () {
                if (window.WIKI_STORE && typeof window.WIKI_STORE.deleteBan === 'function') {
                  var res = window.WIKI_STORE.deleteBan(b.banKey);
                  if (!res.ok) {
                    notify('Không thể xóa lệnh chặn', res.error || 'Yêu cầu quyền Expert/Admin.', true);
                    return;
                  }
                  renderBans();
                  renderAudit();
                  notify('Đã xóa lệnh chặn', b.banKey + ' đã xóa khỏi danh sách và ghi AuditLog.');
                  return;
                }
                bans = bans.filter(function (x) { return x.banKey !== b.banKey; });
                writeStorage(STORAGE_BANS, bans);
                renderBans();
              }
            })
          ])
        ]));
      });
    }

    function renderAppeals() {
      if (!appealsBox) return;
      var lockedUser = getLockedAccountUser();
      clearNode(appealsBox);
      var liveAppeals = getLiveAppeals();
      if (!liveAppeals.length) {
        appealsBox.appendChild(el('p', { className: 'text-xs text-on-surface-muted', textContent: 'Không còn hồ sơ khiếu nại hoặc COI nào cần xử lý.' }));
        return;
      }
      liveAppeals.forEach(function (ap) {
        var isResolved = ap.status === 'resolved';
        var badgeLabel = isResolved ? 'Đã xử lý' : (ap.status === 'urgent' ? 'Khẩn cấp SLA 24h' : 'Đang chờ xử lý');
        appealsBox.appendChild(el('div', { className: 'p-4 rounded-xl border border-outline bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3' }, [
          el('div', { className: 'min-w-0' }, [
            el('div', { className: 'flex flex-wrap items-center gap-2 mb-1' }, [
              el('span', { className: 'ds-badge ds-badge--mono', textContent: ap.id }),
              el('span', { className: isResolved ? 'ds-badge' : 'ds-badge ds-badge--danger', textContent: badgeLabel })
            ]),
            el('h3', { className: 'text-sm font-semibold text-on-surface', textContent: ap.title }),
            el('p', { className: 'text-xs text-on-surface-muted', textContent: 'Hồ sơ: ' + (ap.caseRef || ap.target || '—') + ' · Tỉnh: ' + (ap.province || 'ĐBSCL') + ' · Ngày: ' + (ap.createdAt || '—') }),
            ap.resolution ? el('p', { className: 'text-xs text-primary-strong mt-1', textContent: 'Kết quả: ' + ap.resolution }) : null
          ]),
          el('div', { className: 'flex flex-wrap gap-2 shrink-0' }, [
            isResolved
              ? el('span', { className: 'font-mono text-xs text-primary-strong self-center', textContent: 'Hoàn tất' })
              : el('button', {
                  type: 'button',
                  disabled: !!lockedUser,
                  className: 'ds-btn ds-btn-sm',
                  textContent: 'Đánh dấu đã xử lý',
                  onClick: function () {
                    if (window.WIKI_STORE && typeof window.WIKI_STORE.resolveConflictCase === 'function') {
                      var res = window.WIKI_STORE.resolveConflictCase(ap.id, 'Đã xử lý từ Trung tâm Điều tiết P76 & ghi AuditLog.');
                      if (!res.ok) {
                        notify('Không thể xử lý khiếu nại', res.error || 'Cần quyền Chuyên gia trở lên.', true);
                        return;
                      }
                      renderAppeals();
                      renderAudit();
                      notify('Đã xử lý khiếu nại', ap.id + ' đã chuyển sang Hoàn tất.');
                      return;
                    }
                    ap.status = 'resolved';
                    writeStorage(STORAGE_APPEALS, appeals);
                    addAudit('Resolve / Appeal', ap.id, 'Đã xử lý khiếu nại.');
                    renderAppeals();
                  }
                }),
            el('button', {
              type: 'button',
              disabled: !!lockedUser,
              className: 'ds-btn ds-btn-danger ds-btn-sm',
              textContent: 'Xóa',
              onClick: function () {
                if (window.WIKI_STORE && typeof window.WIKI_STORE.deleteConflictCase === 'function') {
                  var res = window.WIKI_STORE.deleteConflictCase(ap.id);
                  if (!res.ok) {
                    notify('Không thể xóa khiếu nại', res.error || 'Yêu cầu quyền Quản trị.', true);
                    return;
                  }
                  renderAppeals();
                  renderAudit();
                  notify('Đã xóa hồ sơ khiếu nại', ap.id + ' đã gỡ khỏi danh sách.');
                }
              }
            })
          ])
        ]));
      });
    }

    if (banCreateForm) {
      banCreateForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var typeVal = banTypeInp ? banTypeInp.value : 'ip';
        var targetVal = (banTargetInp ? banTargetInp.value : '').trim();
        var reasonVal = (banReasonInp ? banReasonInp.value : '').trim();
        if (!targetVal || !reasonVal) {
          notify('Thiếu thông tin lệnh chặn', 'Nhập đối tượng và lý do chặn.', true);
          return;
        }
        var banKey = typeVal + ':' + targetVal;
        if (window.WIKI_STORE && typeof window.WIKI_STORE.toggleBan === 'function') {
          var res = window.WIKI_STORE.toggleBan(banKey, {
            type: typeVal,
            target: targetVal,
            reason: reasonVal,
            hits: 1,
            expiresAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) + ' 23:59'
          });
          if (!res.ok) {
            notify('Không thể tạo lệnh chặn', res.error || 'Yêu cầu quyền Expert/Admin.', true);
            return;
          }
          if (banTargetInp) banTargetInp.value = '';
          if (banReasonInp) banReasonInp.value = '';
          renderBans();
          renderAudit();
          notify('Đã tạo lệnh chặn (WIKI_STORE)', banKey + ' có hiệu lực 7 ngày.');
        }
      });
    }

    if (banFilter) banFilter.addEventListener('change', renderBans);
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(function () { renderBans(); renderAppeals(); renderAudit(); });
    }
    window.addEventListener('wiki:role-change', function () { renderBans(); renderAppeals(); });
    renderBans();
    renderAppeals();
    renderAudit();
  }

  // =========================================================================
  // P77: CÀI ĐẶT TÀI KHOẢN & QUYỀN RIÊNG TƯ (account-settings.html)
  // =========================================================================
  function initAccountSettings() {
    var root = document.getElementById('page-account-settings');
    if (!root) return;

    var settings = readStorage(STORAGE_ACCOUNT, {
      displayName: 'Nguyễn Minh Khoa',
      station: 'Trạm Cần Thơ – Hậu Giang',
      province: 'Cần Thơ',
      achievementsPublic: false,
      notify4Eyes: true,
      notifySeason: true,
      notifyDelegation: true
    });

    var lockedBanner = document.getElementById('acc-locked-banner');
    var formProfile = document.getElementById('acc-profile-form');
    var nameInp = document.getElementById('acc-display-name');
    var emailInp = document.getElementById('acc-email');
    var stationInp = document.getElementById('acc-station');
    var provInp = document.getElementById('acc-province');
    var pubToggle = document.getElementById('acc-achievements-public');
    var coiToggle = document.getElementById('acc-coi-declared');
    var n4Toggle = document.getElementById('acc-notify-4eyes');
    var nSeasonToggle = document.getElementById('acc-notify-season');
    var pubStatusEl = document.getElementById('acc-public-status');

    var exportJsonBtn = document.getElementById('acc-export-json-btn');
    var exportStatusEl = document.getElementById('acc-export-status');
    var deactivateBtn = document.getElementById('acc-deactivate-btn');
    var deactivateModal = document.getElementById('acc-deactivate-modal');
    var deactivateClose = document.getElementById('acc-deactivate-close');
    var deactivateCancel = document.getElementById('acc-deactivate-cancel');
    var deactivateConfirm = document.getElementById('acc-deactivate-confirm');
    var deactivateReason = document.getElementById('acc-deactivate-reason');

    var pwdForm = document.getElementById('acc-password-form');
    var newPwdInp = document.getElementById('acc-new-pwd');
    var pwdMeterEl = document.getElementById('acc-pwd-strength');

    function syncForm() {
      var lockedUser = syncAccountLockedBanner(lockedBanner, root);
      if (deactivateBtn) deactivateBtn.disabled = !!lockedUser;

      if (window.WIKI_STORE && typeof window.WIKI_STORE.getCurrentUser === 'function') {
        var u = window.WIKI_STORE.getCurrentUser();
        var st = window.WIKI_STORE.getState();
        if (u && u.roleId !== 'guest') {
          settings.displayName = u.fullName || settings.displayName;
          settings.email = u.email || (u.personaId + '@biosphere-wiki.vn');
          settings.station = u.station || settings.station;
          if (u.regionScope && provInp && provInp.querySelector('option[value="' + u.regionScope.replace(/"/g, '\\"') + '"]')) {
            settings.province = u.regionScope;
          }
          settings.coiDeclared = !!u.coiDeclared;
        }
        if (st && st.achievements) {
          settings.achievementsPublic = !!st.achievements.publicProfile;
        }
      }

      if (nameInp) nameInp.value = settings.displayName || '';
      if (emailInp) emailInp.value = settings.email || 'khoa.nguyen@ctu.edu.vn';
      if (stationInp) stationInp.value = settings.station || '';
      if (provInp && settings.province) provInp.value = settings.province;
      if (pubToggle) pubToggle.checked = !!settings.achievementsPublic;
      if (coiToggle) coiToggle.checked = !!settings.coiDeclared;
      if (n4Toggle) n4Toggle.checked = !!settings.notify4Eyes;
      if (nSeasonToggle) nSeasonToggle.checked = !!settings.notifySeason;
      if (pubStatusEl) {
        pubStatusEl.textContent = settings.achievementsPublic
          ? 'Công khai: Tên hiển thị và huy hiệu xuất hiện trên bảng xếp hạng.'
          : 'Riêng tư (Mặc định): Không ai thấy tiến độ thành tựu của bạn trên bảng xếp hạng.';
      }
    }

    if (formProfile) {
      formProfile.addEventListener('submit', function (e) {
        e.preventDefault();
        settings.displayName = nameInp ? nameInp.value.trim() || settings.displayName : settings.displayName;
        settings.email = emailInp ? emailInp.value.trim() || settings.email : settings.email;
        settings.station = stationInp ? stationInp.value.trim() || settings.station : settings.station;
        settings.province = provInp ? provInp.value : settings.province;
        settings.achievementsPublic = pubToggle ? pubToggle.checked : false;
        settings.coiDeclared = coiToggle ? coiToggle.checked : false;
        settings.notify4Eyes = n4Toggle ? n4Toggle.checked : true;
        settings.notifySeason = nSeasonToggle ? nSeasonToggle.checked : true;

        if (window.WIKI_STORE && typeof window.WIKI_STORE.updateAccountSelfPrefs === 'function') {
          var res = window.WIKI_STORE.updateAccountSelfPrefs({
            fullName: settings.displayName,
            email: settings.email,
            station: settings.station,
            regionScope: settings.province,
            coiDeclared: settings.coiDeclared,
            publicProfile: settings.achievementsPublic
          });
          if (!res.ok) {
            notify('Không thể lưu hồ sơ', res.error || 'Chuyển sang tài khoản đã đăng nhập hợp lệ.', true);
            syncForm();
            return;
          }
        }
        writeStorage(STORAGE_ACCOUNT, settings);
        syncForm();
        notify('Đã lưu cài đặt hồ sơ', 'Thông tin tài khoản & quyền riêng tư đã đồng bộ 2 chiều với WIKI_STORE.');
      });
    }

    if (pubToggle) {
      pubToggle.addEventListener('change', function () {
        settings.achievementsPublic = pubToggle.checked;
        writeStorage(STORAGE_ACCOUNT, settings);
        if (window.WIKI_STORE && typeof window.WIKI_STORE.updateAccountSelfPrefs === 'function') {
          var res = window.WIKI_STORE.updateAccountSelfPrefs({ publicProfile: settings.achievementsPublic });
          if (!res.ok && res.code === 'ACCOUNT_LOCKED') {
            pubToggle.checked = !settings.achievementsPublic;
            notify('Tài khoản đang bị khóa', res.error, true);
          }
        }
        syncForm();
      });
    }

    if (exportJsonBtn) {
      exportJsonBtn.addEventListener('click', function () {
        if (!window.WIKI_STORE || typeof window.WIKI_STORE.exportPersonalData !== 'function') return;
        var res = window.WIKI_STORE.exportPersonalData();
        if (!res.ok) return;
        var jsonText = JSON.stringify(res.data, null, 2);
        try {
          var blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'biosphere-personal-data-' + (res.data.profile.userId || 'user') + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        } catch (_) {}
        if (exportStatusEl) {
          exportStatusEl.textContent = 'Đã xuất dữ liệu cá nhân (' + (res.data.observations ? res.data.observations.length : 0) + ' quan sát, ' + (res.data.fieldNotes ? res.data.fieldNotes.length : 0) + ' ghi chú) theo NĐ 13/2023/NĐ-CP.';
        }
        notify('Đã xuất dữ liệu cá nhân (JSON)', 'Tệp JSON đã được tạo an toàn qua Blob URL và ghi AuditLog.');
      });
    }

    function closeDeactivateModal() {
      if (deactivateModal) deactivateModal.hidden = true;
    }

    if (deactivateBtn && deactivateModal) {
      deactivateBtn.addEventListener('click', function () {
        deactivateModal.hidden = false;
        if (deactivateReason) setTimeout(function () { try { deactivateReason.focus(); } catch (_) {} }, 10);
      });
    }
    if (deactivateClose) deactivateClose.addEventListener('click', closeDeactivateModal);
    if (deactivateCancel) deactivateCancel.addEventListener('click', closeDeactivateModal);
    if (deactivateModal) {
      deactivateModal.addEventListener('click', function (e) { if (e.target === deactivateModal) closeDeactivateModal(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !deactivateModal.hidden) closeDeactivateModal(); });
    }
    if (deactivateConfirm) {
      deactivateConfirm.addEventListener('click', function () {
        if (!window.WIKI_STORE || typeof window.WIKI_STORE.requestAccountDeactivation !== 'function') return;
        var reason = (deactivateReason ? deactivateReason.value : '').trim() || 'Người dùng tự yêu cầu tạm khóa tài khoản';
        var res = window.WIKI_STORE.requestAccountDeactivation(reason);
        closeDeactivateModal();
        syncForm();
        if (!res.ok) {
          notify('Không thể tạm khóa', res.error || 'Tài khoản được bảo vệ hoặc chưa đăng nhập.', true);
          return;
        }
        notify('Đã tạm khóa tài khoản', 'Tài khoản đã chuyển trạng thái locked và bị chặn thao tác ghi tức thì.', true);
      });
    }

    if (newPwdInp && pwdMeterEl) {
      newPwdInp.addEventListener('input', function () {
        var v = newPwdInp.value;
        var score = 0;
        if (v.length >= 12) score++;
        if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
        if (/[0-9]/.test(v)) score++;
        if (/[^A-Za-z0-9]/.test(v)) score++;
        var labels = ['Quá ngắn (tối thiểu 12 ký tự)', 'Yếu', 'Trung bình', 'Tốt', 'Rất mạnh (Khớp chuẩn Argon2id)'];
        pwdMeterEl.textContent = 'Độ mạnh: ' + labels[score];
      });
    }

    if (pwdForm) {
      pwdForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (getLockedAccountUser()) {
          notify('Tài khoản đang bị khóa', 'Không thể đổi mật khẩu khi tài khoản đang bị khóa.', true);
          return;
        }
        var v = newPwdInp ? newPwdInp.value : '';
        if (v.length < 12) {
          notify('Mật khẩu chưa đạt chuẩn', 'Yêu cầu tối thiểu 12 ký tự để băm Argon2id (m=65536, t=4, p=2).', true);
          return;
        }
        newPwdInp.value = '';
        if (pwdMeterEl) pwdMeterEl.textContent = 'Độ mạnh: Đã cập nhật';
        if (window.WIKI_STORE && typeof window.WIKI_STORE.addAudit === 'function') {
          window.WIKI_STORE.addAudit({ action: 'ROTATE_PASSWORD_ARGON2ID', target: 'Đổi mật khẩu & xoay SecurityStamp' });
        }
        notify('Đổi mật khẩu thành công (Demo)', 'Băm Argon2id ~670ms; toàn bộ phiên SSO cũ đã bị thu hồi theo SecurityStamp.');
      });
    }

    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(syncForm);
    }
    window.addEventListener('wiki:role-change', syncForm);
    syncForm();
  }

  // =========================================================================
  // P78: STUDIO GIAO DIỆN & TRỢ NĂNG (themes-studio.html)
  // =========================================================================
  function initThemesStudio() {
    var root = document.getElementById('page-themes-studio');
    if (!root) return;

    var THEMES = [
      { id: 'mekong-light', name: 'Mekong Flagship (Sáng)', desc: 'Mặc định 9 màu xanh lục phù sa & giấy kem herbarium.', mode: 'light', preset: 'default', contrast: 'normal', group: 'Sáng' },
      { id: 'mekong-dark', name: 'Mekong Đêm (Tối)', desc: 'Nền than dịu mắt, chữ kem sáng tương phản AA.', mode: 'dark', preset: 'default', contrast: 'normal', group: 'Tối' },
      { id: 'herbarium-giay-cu', name: 'Herbarium Giấy Cũ', desc: 'Tờ mẫu vật lưu trữ ngả vàng ấm, giảm chói đọc lâu.', mode: 'light', preset: 'herbarium', contrast: 'normal', group: 'Sáng' },
      { id: 'tuong-phan-cao', name: 'Tương Phản Cao · Sáng', desc: 'Trợ năng WCAG AAA: viền đậm rõ nét trên nền sáng.', mode: 'light', preset: 'default', contrast: 'high', group: 'Trợ năng' },
      { id: 'tuong-phan-cao-toi', name: 'Tương Phản Cao · Tối', desc: 'Trợ năng: viền sáng đậm trên nền đêm, không bóng mờ.', mode: 'dark', preset: 'default', contrast: 'high', group: 'Trợ năng' }
    ];

    var I18N_DICT = {
      vi: {
        heroTitle: 'Studio Giao diện & Trợ năng (WCAG 2.2 AA)',
        heroLead: 'Tùy chỉnh trực tiếp chủ đề màu, cỡ chữ phóng đại (100/112/125%), giảm chuyển động và chuyển đổi nhãn giao diện VI/EN trên toàn hệ thống.',
        sampleSpecies: 'Rầy nâu (Nilaparvata lugens) · Nhện sói (Pardosa pseudoannulata)',
        notice: 'Đã chuyển ngôn ngữ shell sang Tiếng Việt (tên khoa học Latin giữ nguyên).'
      },
      en: {
        heroTitle: 'Theme & Accessibility Studio (WCAG 2.2 AA)',
        heroLead: 'Customize color themes, text scaling (100/112/125%), reduced motion, and VI/EN shell labels live across the workspace.',
        sampleSpecies: 'Brown Planthopper (Nilaparvata lugens) · Wolf Spider (Pardosa pseudoannulata)',
        notice: 'Switched shell language to English (scientific Latin names remain unchanged).'
      }
    };

    var gridEl = document.getElementById('studio-themes-grid');
    var sizeBtns = Array.prototype.slice.call(root.querySelectorAll('[data-text-size]'));
    var langBtns = Array.prototype.slice.call(root.querySelectorAll('[data-kb-lang]'));
    var motionToggle = document.getElementById('studio-motion-reduce');
    var liveNotice = document.getElementById('studio-a11y-live');
    var sampleTitle = document.getElementById('studio-sample-title');
    var sampleLead = document.getElementById('studio-sample-lead');
    var sampleSp = document.getElementById('studio-sample-species');
    var resetBtn = document.getElementById('studio-reset-btn');

    var activeThemeId = readStorage('wiki_studio_theme_id_v1', 'mekong-light');
    var activeSize = localStorage.getItem('kb-text-size') || '100';
    var activeLang = localStorage.getItem('kb-lang') || 'vi';
    var reduceMotion = localStorage.getItem('wiki_a11y_motion') === 'reduce';

    function applyThemeObj(t) {
      activeThemeId = t.id;
      writeStorage('wiki_studio_theme_id_v1', t.id);
      var dark = t.mode === 'dark';
      if (window.WIKI_SHELL && typeof window.WIKI_SHELL.setTheme === 'function') {
        window.WIKI_SHELL.setTheme(dark ? 'dark' : 'light');
      } else {
        document.documentElement.classList.toggle('dark', dark);
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      }
      if (window.WIKI_SHELL && typeof window.WIKI_SHELL.setA11y === 'function') {
        window.WIKI_SHELL.setA11y({ preset: t.preset, contrast: t.contrast });
      } else {
        document.documentElement.dataset.themePreset = t.preset;
        document.documentElement.dataset.a11yContrast = t.contrast;
      }
      try {
        localStorage.setItem('wiki_theme_v1', dark ? 'dark' : 'light');
        localStorage.setItem('wiki-theme', dark ? 'dark' : 'light');
        localStorage.setItem('wiki_theme_preset', t.preset);
        localStorage.setItem('wiki_a11y_contrast', t.contrast);
      } catch (_) {}
      renderThemes();
      if (liveNotice) liveNotice.textContent = 'Đã áp dụng chủ đề: ' + t.name;
    }

    function applySize(sz) {
      activeSize = ['100', '112', '125'].indexOf(sz) !== -1 ? sz : '100';
      if (window.WIKI_SHELL && typeof window.WIKI_SHELL.setA11y === 'function') {
        window.WIKI_SHELL.setA11y({ textSize: activeSize });
      } else {
        document.documentElement.dataset.kbTextSize = activeSize;
      }
      try { localStorage.setItem('kb-text-size', activeSize); } catch (_) {}
      sizeBtns.forEach(function (b) {
        var act = b.dataset.textSize === activeSize;
        b.setAttribute('aria-pressed', String(act));
        b.classList.toggle('is-active', act);
      });
      if (liveNotice) liveNotice.textContent = 'Cỡ chữ giao diện: ' + activeSize + '%';
    }

    function applyLang(lang) {
      activeLang = lang === 'en' ? 'en' : 'vi';
      document.documentElement.setAttribute('lang', activeLang);
      if (window.WIKI_SHELL && typeof window.WIKI_SHELL.setA11y === 'function') {
        window.WIKI_SHELL.setA11y({ lang: activeLang });
      }
      try { localStorage.setItem('kb-lang', activeLang); } catch (_) {}
      var dict = I18N_DICT[activeLang];
      if (sampleTitle) sampleTitle.textContent = dict.heroTitle;
      if (sampleLead) sampleLead.textContent = dict.heroLead;
      if (sampleSp) sampleSp.textContent = dict.sampleSpecies;
      langBtns.forEach(function (b) {
        var act = b.dataset.kbLang === activeLang;
        b.setAttribute('aria-pressed', String(act));
        b.classList.toggle('is-active', act);
      });
      if (liveNotice) liveNotice.textContent = dict.notice;
    }

    function applyMotion(red) {
      reduceMotion = !!red;
      if (window.WIKI_SHELL && typeof window.WIKI_SHELL.setA11y === 'function') {
        window.WIKI_SHELL.setA11y({ motion: reduceMotion ? 'reduce' : 'auto' });
      } else {
        document.documentElement.dataset.a11yMotion = reduceMotion ? 'reduce' : 'normal';
      }
      try { localStorage.setItem('wiki_a11y_motion', reduceMotion ? 'reduce' : 'normal'); } catch (_) {}
      if (motionToggle) motionToggle.checked = reduceMotion;
      if (liveNotice) liveNotice.textContent = reduceMotion ? 'Đã bật chế độ giảm chuyển động toàn trang.' : 'Chuyển động spring mượt (< 300ms).';
    }

    function renderThemes() {
      if (!gridEl) return;
      clearNode(gridEl);
      THEMES.forEach(function (t) {
        var isCur = t.id === activeThemeId;
        var card = el('div', {
          className: 'ds-card is-interactive flex flex-col gap-3 ' + (isCur ? 'border-primary ring-2 ring-accent/40' : '')
        }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('span', { className: 'ds-badge ' + (t.group === 'Trợ năng' ? 'ds-badge--accent' : 'ds-badge--neutral'), textContent: t.group }),
            isCur ? el('span', { className: 'font-mono text-xs font-bold text-primary-strong', textContent: 'Đang dùng' }) : null
          ]),
          el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: t.name }),
          el('p', { className: 'text-sm text-on-surface-muted', textContent: t.desc }),
          el('div', { className: 'mt-auto pt-2' }, [
            el('button', {
              type: 'button',
              className: isCur ? 'ds-btn ds-btn-sm w-full' : 'ds-btn ds-btn-secondary ds-btn-sm w-full',
              textContent: isCur ? 'Đang kích hoạt' : 'Áp dụng chủ đề',
              onClick: function () { applyThemeObj(t); }
            })
          ])
        ]);
        gridEl.appendChild(card);
      });
    }

    sizeBtns.forEach(function (b) { b.addEventListener('click', function () { applySize(b.dataset.textSize); }); });
    langBtns.forEach(function (b) { b.addEventListener('click', function () { applyLang(b.dataset.kbLang); }); });
    if (motionToggle) motionToggle.addEventListener('change', function () { applyMotion(motionToggle.checked); });
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyThemeObj(THEMES[0]);
        applySize('100');
        applyLang('vi');
        applyMotion(false);
        notify('Đã khôi phục mặc định', 'Mekong Sáng · Cỡ chữ 100% · Tiếng Việt.');
      });
    }

    renderThemes();
    applySize(activeSize);
    applyLang(activeLang);
    applyMotion(reduceMotion);
  }

  // =========================================================================
  // P79: BẢNG SỨC KHỎE HẠ TẦNG & SLA / PERFORMANCE (system-status.html)
  // =========================================================================
  function initSystemStatus() {
    var root = document.getElementById('page-system-status');
    if (!root) return;

    var SERVICES = [
      { name: 'PostgreSQL 16 (wiki_songcuulong)', host: 'Server .100:5432 (Tailnet)', detail: '48 bảng + 1 view UserSession · 80 FK · pg_trgm 1.6 · ~11 MB', latency: 3.8, status: 'OK' },
      { name: 'SeaweedFS Object Storage (S3)', host: '100.101.100.100:9000', detail: 'Bucket private wiki-songcuulong + backup · Anonymous 403', latency: 7.4, status: 'OK' },
      { name: 'RAG Sidecar (rag-service)', host: 'localhost:8091', detail: 'Laya/Jev Filter · TF-IDF & GraphRAG BFS (1..3 hops, ≤ 200 nút)', latency: 11.9, status: 'OK' },
      { name: 'Jetson Edge API v1 (E1–E10)', host: '/api/v1/health (E7)', detail: 'YOLOv12-Insect20 v1 · Rate limit 60/phút/key · Idempotency E6', latency: 18.2, status: 'OK' },
      { name: 'One-Login IdP (OIDC / PKCE)', host: '/oauth2/jwks (RS256)', detail: 'Access 15 phút · Session sliding 24h · Argon2id 64MB/t=4/p=2', latency: 9.1, status: 'OK' }
    ];

    var BENCHMARKS = [
      { label: 'keyword_retrieve (2.000 doc)', before: 93.9, after: 4.0, unit: 'ms' },
      { label: 'TF-IDF retrieve (index sẵn)', before: 253.9, after: 11.9, unit: 'ms' },
      { label: 'Catalog lọc 500 loài', before: 12.4, after: 0.059, unit: 'ms' },
      { label: 'Catalog lọc 2.000 mục', before: 42.0, after: 0.232, unit: 'ms' },
      { label: 'Argon2id Verify (Cố ý chậm)', before: 670, after: 670, unit: 'ms' }
    ];

    var srvGrid = document.getElementById('status-services-grid');
    var chartWrap = document.getElementById('status-perf-chart');
    var benchBody = document.getElementById('status-bench-body');
    var pingBtn = document.getElementById('status-ping-e7');
    var pingTimeEl = document.getElementById('status-e7-time');

    function renderServices() {
      if (!srvGrid) return;
      clearNode(srvGrid);
      SERVICES.forEach(function (s) {
        srvGrid.appendChild(el('div', { className: 'ds-card flex flex-col gap-2' }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('strong', { className: 'text-sm text-on-surface', textContent: s.name }),
            el('span', { className: 'ds-badge', textContent: s.status + ' · ' + s.latency.toFixed(1) + 'ms' })
          ]),
          el('code', { className: 'font-mono text-xs text-primary-strong', textContent: s.host }),
          el('p', { className: 'text-xs text-on-surface-muted', textContent: s.detail })
        ]));
      });
    }

    function renderPerfChart() {
      if (chartWrap) {
        clearNode(chartWrap);
        var rows = BENCHMARKS.slice(0, 4);
        var w = 620, h = 210, padL = 175, padR = 55, padT = 20, padB = 20;
        var plotW = w - padL - padR;
        var maxV = 260;
        var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'w-full h-auto', role: 'img', 'aria-label': 'Biểu đồ hiệu năng đường nóng trước và sau tối ưu KB-PERF' });

        rows.forEach(function (r, idx) {
          var y = padT + idx * 45;
          svg.appendChild(svgEl('text', { x: padL - 10, y: y + 18, 'text-anchor': 'end', fill: 'var(--ink)', 'font-size': '11.5', 'font-weight': '600' }, r.label));
          var wBefore = Math.max(4, (r.before / maxV) * plotW);
          var wAfter = Math.max(4, (r.after / maxV) * plotW);
          svg.appendChild(svgEl('rect', { x: padL, y: y + 2, width: wBefore.toFixed(1), height: 11, rx: 4, fill: 'var(--muted)', opacity: '0.45' }));
          svg.appendChild(svgEl('rect', { x: padL, y: y + 17, width: wAfter.toFixed(1), height: 11, rx: 4, fill: 'var(--primary-strong)' }));
          svg.appendChild(svgEl('text', { x: (padL + wBefore + 6).toFixed(1), y: y + 11, fill: 'var(--muted)', 'font-size': '10', 'font-family': 'JetBrains Mono, monospace' }, r.before + 'ms'));
          svg.appendChild(svgEl('text', { x: (padL + wAfter + 6).toFixed(1), y: y + 26, fill: 'var(--primary-strong)', 'font-size': '10.5', 'font-weight': '700', 'font-family': 'JetBrains Mono, monospace' }, r.after + 'ms'));
        });

        chartWrap.appendChild(svg);
      }

      if (benchBody) {
        clearNode(benchBody);
        BENCHMARKS.forEach(function (b) {
          var speedup = b.before === b.after ? '1.0× (Bảo mật cố ý)' : ((b.before / b.after).toFixed(1) + '× nhanh hơn');
          benchBody.appendChild(el('tr', {}, [
            el('td', { className: 'font-medium text-sm', textContent: b.label }),
            el('td', { className: 'font-mono text-xs tabular-nums text-on-surface-muted', textContent: b.before + ' ' + b.unit }),
            el('td', { className: 'font-mono text-xs tabular-nums font-bold text-primary-strong', textContent: b.after + ' ' + b.unit }),
            el('td', { className: 'font-mono text-xs tabular-nums', textContent: speedup })
          ]));
        });
      }
    }

    if (pingBtn) {
      pingBtn.addEventListener('click', function () {
        SERVICES.forEach(function (s) {
          s.latency = Math.max(2.1, +(s.latency + (Math.random() - 0.5) * 1.4).toFixed(1));
        });
        if (pingTimeEl) pingTimeEl.textContent = new Date().toISOString();
        renderServices();
        notify('GET /api/v1/health → 200 OK', 'Tất cả 5 dịch vụ nền tảng hoạt động bình thường.');
      });
    }

    renderServices();
    renderPerfChart();
  }

  // =========================================================================
  // P80: TỔNG QUAN & SITEMAP TOÀN HỆ THỐNG 80+ TRANG (about-sitemap.html)
  // =========================================================================
  function initAboutSitemap() {
    var root = document.getElementById('page-about-sitemap');
    if (!root) return;

    var FALLBACK_32 = [
      { code: 'P49', title: 'Cây phát sinh & Newick', route: 'pages/genealogy.html', menuGroup: 'Tra cứu', description: 'Cây phát sinh SVG, depth 1..5 và xuất chuẩn Newick.' },
      { code: 'P50', title: 'Đồ thị tri thức sinh học (KG)', route: 'pages/knowledge-graph.html', menuGroup: 'Tra cứu', description: 'Đồ thị tương tác PREYS_ON, PARASITIZES, POLLINATES, HOST_OF.' },
      { code: 'P51', title: 'Hồ sơ sinh thái 4 trục', route: 'pages/species-ecology.html', menuGroup: 'Tra cứu', description: 'Nhóm chức năng, độ mặn/pH và mạng lưới cây–sâu–thiên địch.' },
      { code: 'P52', title: 'Vòng đời & Đa hình (FR-68)', route: 'pages/species-lifestage.html', menuGroup: 'Tra cứu', description: 'Trứng, Ấu trùng, Nhộng, Trưởng thành và giới tính.' },
      { code: 'P53', title: 'Đối chiếu Backbone GBIF/COL', route: 'pages/taxonomic-backbone.html', menuGroup: 'Kiểm duyệt', description: 'Đối chiếu tên khoa học, TaxonSynonym và chuyển Chi.' },
      { code: 'P54', title: 'Danh sách Quan sát thực địa (SD2)', route: 'pages/observations.html', menuGroup: 'Tra cứu', description: 'Điểm xuất hiện WGS84 lọc theo tỉnh và mùa nước.' },
      { code: 'P55', title: 'Chi tiết Quan sát (Che 5×5km)', route: 'pages/observation-detail.html', menuGroup: 'Tra cứu', description: 'Sai số tọa độ, giấy phép CC và làm mờ loài IUCN CR/EN/VU.' },
      { code: 'P56', title: 'Thư viện Đa phương tiện (SD4)', route: 'pages/media-gallery.html', menuGroup: 'Tra cứu', description: 'Ảnh, âm thanh và mô hình 3D theo góc chụp.' },
      { code: 'P57', title: 'Trình tạo Dataset (DwC-A/ARFF)', route: 'pages/dataset-builder.html', menuGroup: 'AI & Dữ liệu', description: 'Lọc bản ghi đã duyệt, xem Manifest JSON và xuất dữ liệu.' },
      { code: 'P58', title: 'Chi tiết Tiêu bản Herbarium', route: 'pages/herbarium-detail.html', menuGroup: 'Tra cứu', description: 'Nhãn mẫu vật ép khô và in nhãn chuẩn bảo tàng.' },
      { code: 'P59', title: 'Huy hiệu & Bảng Thành tựu', route: 'pages/achievements.html', menuGroup: 'Cộng đồng', description: '5 cấp bậc (0..500 điểm) và hồ sơ công khai.' },
      { code: 'P60', title: 'Cấp Chứng nhận Đóng góp', route: 'pages/certificates.html', menuGroup: 'Cộng đồng', description: 'Sinh mã KB-XXXXX-... hiện 1 lần, khung in A4 và QR SVG.' },
      { code: 'P61', title: 'Xác minh Chứng nhận', route: 'pages/certificate-verify.html', menuGroup: 'Cộng đồng', description: 'Biểu mẫu POST xác minh tính hợp lệ của chứng nhận.' },
      { code: 'P62', title: 'Bảng Tri ân Cộng tác viên', route: 'pages/gratitude.html', menuGroup: 'Cộng đồng', description: 'KPI đóng góp đã duyệt và danh sách cộng tác viên công khai.' },
      { code: 'P63', title: 'Bộ sưu tập & Tìm kiếm đã lưu', route: 'pages/collections.html', menuGroup: 'Cộng đồng', description: 'Lưu tìm kiếm cục bộ (tối đa 20), xuất JSON và chia sẻ.' },
      { code: 'P64', title: 'Danh sách Theo dõi Loài', route: 'pages/watchlist.html', menuGroup: 'Cộng đồng', description: 'Theo dõi tối đa 50 loài trên thiết bị qua localStorage.' },
      { code: 'P65', title: 'Sổ tay Thực địa Offline', route: 'pages/field-notebook.html', menuGroup: 'Đóng góp', description: 'Ghi chú thực địa offline-ready và đồng bộ hàng đợi.' },
      { code: 'P66', title: 'Mini-game Nhận diện Loài', route: 'pages/game.html', menuGroup: 'Cộng đồng', description: 'Luyện nhận diện qua đặc trưng đã duyệt kèm streak.' },
      { code: 'P67', title: 'Ngân hàng 1.000 Câu hỏi', route: 'pages/quiz-1000.html', menuGroup: 'Cộng đồng', description: '10 nhóm chuyên đề trắc nghiệm và chấm điểm tức thì.' },
      { code: 'P68', title: 'Tòa soạn Khoa học Mekong', route: 'pages/editorial.html', menuGroup: 'Cộng đồng', description: 'Tạp chí chuyên khảo lọc Truy cập mở/VI/EN/DOI.' },
      { code: 'P69', title: 'Danh bạ Mạng lưới ĐBSCL', route: 'pages/directory.html', menuGroup: 'Cộng đồng', description: 'Danh bạ 13 tỉnh thành và danh mục tài nguyên.' },
      { code: 'P70', title: 'Chatbot RAG Có Trích dẫn', route: 'pages/chatbot-rag.html', menuGroup: 'AI & Dữ liệu', description: 'Hỏi đáp tối đa 1.000 ký tự, bộ lọc Laya/Jev và trích dẫn nguồn.' },
      { code: 'P71', title: 'Bảng điều khiển Jetson E1–E10', route: 'pages/jetson-edge.html', menuGroup: 'AI & Dữ liệu', description: 'Latency/FPS SVG, 15 mã lỗi và log E6 Idempotency-Key.' },
      { code: 'P72', title: 'Quản trị API Key Jetson', route: 'pages/jetson-api-keys.html', menuGroup: 'Viện & Quản trị', description: 'Tạo, xoay và thu hồi khóa kb_live_... (hiện 1 lần).' },
      { code: 'P73', title: 'Thư viện Văn bản & DOI', route: 'pages/documents.html', menuGroup: 'Tra cứu', description: 'Tra cứu văn bản quy phạm, trích dẫn APA/BibTeX (BR-28).' },
      { code: 'P74', title: 'Ủy quyền One-Login OIDC', route: 'pages/sso-authorize.html', menuGroup: 'publicAuth', description: 'Màn hình consent OAuth 2.1 + PKCE S256.' },
      { code: 'P75', title: 'Phiên đăng nhập & 2FA/Passkey', route: 'pages/sessions-security.html', menuGroup: 'Đóng góp', description: 'Quản lý UserSession, thu hồi thiết bị và FIDO2.' },
      { code: 'P76', title: 'Điều tiết Ban & Khiếu nại', route: 'pages/admin-moderation.html', menuGroup: 'Viện & Quản trị', description: 'Quản lý RequestBan 7 ngày và gỡ ban có AuditLog.' },
      { code: 'P77', title: 'Cài đặt Tài khoản & Riêng tư', route: 'pages/account-settings.html', menuGroup: 'Đóng góp', description: 'Cập nhật hồ sơ, AchievementsPublic và Argon2id.' },
      { code: 'P78', title: 'Studio Giao diện & Trợ năng', route: 'pages/themes-studio.html', menuGroup: 'Tra cứu', description: 'Chỉnh theme, cỡ chữ 100/112/125%, giảm chuyển động, VI/EN.' },
      { code: 'P79', title: 'Sức khỏe Hạ tầng & SLA', route: 'pages/system-status.html', menuGroup: 'Viện & Quản trị', description: 'PostgreSQL 48 bảng, SeaweedFS, RAG :8091 và KB-PERF.' },
      { code: 'P80', title: 'Tổng quan & Atlas 114 Siêu Trang', route: 'pages/atlas.html', menuGroup: 'Tra cứu', description: 'Kiến trúc 5 Plane / 10 Nhóm và sơ đồ 114 Siêu Trang (+55 redirect).' }
    ];

    var searchEl = document.getElementById('sitemap-search');
    var groupEl = document.getElementById('sitemap-group');
    var accessEl = document.getElementById('sitemap-access');
    var gridEl = document.getElementById('sitemap-grid');
    var statsEl = document.getElementById('sitemap-stats');

    function getAllPagesMerged() {
      var base = (window.WIKI_MANIFEST && Array.isArray(window.WIKI_MANIFEST.Pages))
        ? window.WIKI_MANIFEST.Pages.slice()
        : [];
      var byCode = {};
      base.forEach(function (p) { byCode[p.code] = p; });
      FALLBACK_32.forEach(function (p, idx) {
        if (!byCode[p.code]) {
          base.push(Object.assign({ order: 52 + idx, icon: 'article', showInNav: false, isSystemBypass: false }, p));
        }
      });
      return base;
    }

    function renderSitemap() {
      if (!gridEl) return;
      clearNode(gridEl);
      var role = getCurrentRole();
      var pages = getAllPagesMerged();
      var q = foldText(searchEl ? searchEl.value : '');
      var g = groupEl ? groupEl.value : 'all';
      var acc = accessEl ? accessEl.value : 'all';

      var allowedTotal = 0;
      var mapped = pages.map(function (p) {
        var allowed = window.WIKI_MANIFEST ? window.WIKI_MANIFEST.isPageAllowed(role, p.code) : true;
        if (allowed) allowedTotal++;
        return { page: p, allowed: allowed };
      });

      var filtered = mapped.filter(function (item) {
        var p = item.page;
        if (g !== 'all' && p.menuGroup !== g) return false;
        if (acc === 'allowed' && !item.allowed) return false;
        if (acc === 'denied' && item.allowed) return false;
        if (q) {
          var hay = foldText(p.code + ' ' + p.title + ' ' + p.route + ' ' + (p.description || ''));
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (statsEl) {
        statsEl.textContent = 'Tổng: ' + pages.length + ' trang · Vai trò "' + role + '" mở khóa ' + allowedTotal + '/' + pages.length + ' trang · Đang hiện ' + filtered.length + ' mục.';
      }

      if (filtered.length === 0) {
        gridEl.appendChild(el('div', { className: 'ds-empty bento-span-12' }, [
          el('p', { className: 'font-medium text-on-surface', textContent: 'Không có trang nào khớp điều kiện lọc.' })
        ]));
        return;
      }

      filtered.forEach(function (item) {
        var p = item.page;
        var targetHref = p.route === 'index.html' ? '../index.html' : p.route.replace(/^pages\//, '');
        var card = el('a', {
          href: targetHref,
          className: 'ds-card is-interactive flex flex-col gap-2 text-decoration-none ' + (item.allowed ? '' : 'opacity-65')
        }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('span', { className: 'ds-badge ds-badge--mono', textContent: p.code + ' · ' + p.menuGroup }),
            el('span', {
              className: item.allowed ? 'ds-badge' : 'ds-badge ds-badge--danger',
              textContent: item.allowed ? 'Cho phép' : 'Khóa theo RBAC'
            })
          ]),
          el('h3', { className: 'font-headline text-title-md text-on-surface', textContent: p.title }),
          el('p', { className: 'text-xs text-on-surface-muted line-clamp-2', textContent: p.description || '' }),
          el('code', { className: 'font-mono text-xs text-primary-strong mt-auto pt-1', textContent: p.route })
        ]);
        gridEl.appendChild(card);
      });
    }

    [searchEl, groupEl, accessEl].forEach(function (ctrl) {
      if (ctrl) ctrl.addEventListener('input', renderSitemap);
      if (ctrl) ctrl.addEventListener('change', renderSitemap);
    });

    window.addEventListener('wiki:role-change', renderSitemap);
    window.addEventListener('wiki:rolechange', renderSitemap);
    window.addEventListener('wiki:storechange', renderSitemap);
    window.addEventListener('wiki:manifest-change', renderSitemap);
    renderSitemap();
  }

  // Cầu nối hiển thị AuditLog realtime từ window.WIKI_STORE trên trang audit-log.html
  function initAuditLogRealtimeBridge() {
    var mainAudit = document.getElementById('audit-log');
    if (!mainAudit || !window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return;

    var host = document.getElementById('wiki-store-audit-bridge');
    if (!host) {
      host = el('section', { id: 'wiki-store-audit-bridge', className: 'max-w-[min(1440px,96vw)] mx-auto px-4 sm:px-8 pt-6' });
      mainAudit.insertBefore(host, mainAudit.firstChild);
    }

    function renderBridge() {
      clearNode(host);
      var logs = (window.WIKI_STORE.getState().auditLog || []).slice(0, 8);
      var card = el('div', { className: 'ds-card flex flex-col gap-3 border-primary' }, [
        el('div', { className: 'flex flex-wrap items-center justify-between gap-2' }, [
          el('div', { className: 'flex items-center gap-2' }, [
            el('span', { className: 'ds-badge ds-badge--primary font-mono', textContent: 'REALTIME · WIKI_STORE' }),
            el('h2', { className: 'font-headline text-lg font-semibold text-on-surface', textContent: 'Nhật ký kiểm toán phát sinh trong phiên làm việc (' + logs.length + ' sự kiện gần nhất)' })
          ]),
          el('span', { className: 'font-mono text-xs text-on-surface-muted', textContent: 'Tự động cập nhật khi duyệt 4 mắt / xoay API Key / thử BR' })
        ]),
        el('div', { className: 'ds-table-wrap' }, [
          el('table', { className: 'ds-table text-xs' }, [
            el('thead', {}, el('tr', {}, [
              el('th', { textContent: 'Thời gian' }),
              el('th', { textContent: 'Tác nhân (Vai trò)' }),
              el('th', { textContent: 'Hành động' }),
              el('th', { textContent: 'Đối tượng / Kết quả' }),
              el('th', { textContent: 'SHA-256' })
            ])),
            el('tbody', {}, logs.map(function (l) {
              return el('tr', {}, [
                el('td', { className: 'font-mono', textContent: l.time }),
                el('td', { textContent: l.actor + ' (' + l.role + ')' }),
                el('td', {}, el('span', { className: 'ds-badge ' + (l.severity === 'warn' ? 'ds-badge--danger' : 'ds-badge--primary') + ' font-mono', textContent: l.action })),
                el('td', { textContent: l.target }),
                el('td', { className: 'font-mono text-on-surface-muted', textContent: l.hash || 'sha256:...' })
              ]);
            }))
          ])
        ])
      ]);
      host.appendChild(card);
    }

    window.WIKI_STORE.subscribe(renderBridge);
    window.addEventListener('wiki:rolechange', renderBridge);
    renderBridge();
  }

  // Khởi tạo tất cả module khi DOM sẵn sàng
  function boot() {
    initChatbotRag();
    initJetsonEdge();
    initJetsonApiKeys();
    initDocuments();
    initSsoAuthorize();
    initSessionsSecurity();
    initAdminModeration();
    initAccountSettings();
    initThemesStudio();
    initSystemStatus();
    initAboutSitemap();
    initAuditLogRealtimeBridge();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
