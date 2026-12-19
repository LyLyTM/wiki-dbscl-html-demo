// =========================================================================
// ASK STUDIO — Trung tâm ChatBot (Chat AI + Nhận diện Ảnh/Video AI) & Diễn đàn
// Tích hợp RAG có trích dẫn [1][2] (BR-02, BR-28), Chụp ảnh / Quay & Tải Video
// kèm trích xuất khung hình Keyframes (Zero Base64) và Diễn đàn Cộng đồng ĐBSCL.
// =========================================================================
(function () {
  'use strict';

  var root = document.getElementById('ask-workspace');
  if (!root) return;

  var THREADS_KEY = 'wiki_ask_threads_v1';
  var FORUM_KEY = 'wiki_ask_forum_v1';

  var SAMPLE_MEDIA = {
    bph: {
      kind: 'image',
      name: 'mau-ray-nau-an-giang.png',
      url: '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/image_2.png',
      persistedUrl: '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/image_2.png',
      meta: 'Ảnh mẫu thực địa · An Giang',
      detected: { name: 'Rầy nâu', latin: 'Nilaparvata lugens', confidence: '96,4%', slug: 'ray-nau', tag: 'Sâu hại lúa' }
    },
    blast: {
      kind: 'image',
      name: 'vet-benh-dao-on-dong-xuan.png',
      url: '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/image_3.png',
      persistedUrl: '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/image_3.png',
      meta: 'Ảnh mẫu lá lúa · Đồng Tháp',
      detected: { name: 'Bệnh đạo ôn lúa', latin: 'Pyricularia oryzae', confidence: '94,8%', slug: 'dao-on', tag: 'Bệnh lý cây trồng' }
    },
    spider: {
      kind: 'image',
      name: 'nhen-soi-thien-dich.png',
      url: '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/image_4.png',
      persistedUrl: '../assets/stitch/p10_nh_n_di_n_nh_ai_h_i_p_c_ngu_n_hoi_dap_biosphere_wiki_bscl/image_4.png',
      meta: 'Ảnh mẫu thiên địch · Cần Thơ',
      detected: { name: 'Nhện sói', latin: 'Pardosa pseudoannulata', confidence: '97,2%', slug: 'nhen-soi', tag: 'Thiên địch có ích' }
    }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sanitizeUrl(url, allowBlob) {
    var raw = String(url || '').trim();
    if (!raw) return 'references.html';
    // Chặn protocol-relative URL (//...) và các scheme nguy hiểm
    if (/^\/\//.test(raw)) return 'references.html';
    if (/^(javascript|vbscript|data):/i.test(raw.replace(/[\s\u0000-\u001f]+/g, ''))) return 'references.html';
    if (allowBlob && /^blob:/i.test(raw)) return raw;
    if (/^https?:\/\//i.test(raw) || /^[a-zA-Z0-9._\-\/?=&#%]+$/.test(raw)) return raw;
    return 'references.html';
  }

  function foldText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function nowTimeLabel() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ' · ' +
      p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function notify(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isErr);
    }
  }

  function getActiveAuthor() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getPersona === 'function') {
      var p = window.WIKI_ROLES.getPersona();
      var prof = (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.getUserProfile === 'function')
        ? window.WIKI_MANIFEST.getUserProfile(p.baseTier)
        : null;
      return {
        name: (prof && prof.fullName && p.baseTier !== 'guest') ? prof.fullName : 'Thành viên Cộng đồng',
        roleBadge: p.actorBadge + ' ' + p.label,
        tier: p.baseTier
      };
    }
    return { name: 'Thành viên Cộng đồng', roleBadge: '[USER] Khách', tier: 'guest' };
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
    } catch (_) {}
  }

  // Quản lý thu hồi ObjectURL an toàn tránh rò rỉ bộ nhớ
  var liveUrls = [];
  function trackUrl(url) {
    if (url && String(url).indexOf('blob:') === 0) liveUrls.push(url);
    return url;
  }

  window.addEventListener('pagehide', function () {
    stopModalCamera();
    liveUrls.forEach(function (u) {
      try { URL.revokeObjectURL(u); } catch (_) {}
    });
  });

  // =========================================================================
  // 1. TRÍCH XUẤT KHUNG HÌNH VIDEO (KEYFRAMES) & SINH VIDEO MẪU CANVAS
  // =========================================================================
  function inferSpeciesFromFilename(name, fallbackKey) {
    var f = foldText(name || '');
    var species = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    for (var i = 0; i < species.length; i++) {
      var sp = species[i];
      if (f.indexOf(foldText(sp.name)) !== -1 || f.indexOf(foldText(sp.id.replace(/-/g, ' '))) !== -1 || f.indexOf(foldText(sp.latin)) !== -1) {
        return {
          name: sp.name,
          latin: sp.latin,
          confidence: '95,6%',
          slug: sp.id,
          tag: sp.tag || 'Sinh vật ĐBSCL'
        };
      }
    }
    if (f.indexOf('dao on') !== -1 || f.indexOf('blast') !== -1 || f.indexOf('benh') !== -1) {
      return SAMPLE_MEDIA.blast.detected;
    }
    if (f.indexOf('nhen') !== -1 || f.indexOf('spider') !== -1) {
      return SAMPLE_MEDIA.spider.detected;
    }
    return (SAMPLE_MEDIA[fallbackKey] || SAMPLE_MEDIA.bph).detected;
  }

  function canvasToObjectUrl(canvas) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        if (!blob) {
          resolve('');
          return;
        }
        resolve(trackUrl(URL.createObjectURL(blob)));
      }, 'image/jpeg', 0.86);
    });
  }

  function extractVideoKeyframes(videoUrl, count) {
    var totalFrames = count || 4;
    return new Promise(function (resolve) {
      var vid = document.createElement('video');
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      vid.src = videoUrl;

      var settled = false;
      var finish = function (res) {
        if (settled) return;
        settled = true;
        vid.removeAttribute('src');
        try { vid.load(); } catch (_) {}
        resolve(res);
      };

      var timer = setTimeout(function () {
        finish({ duration: 0, width: 0, height: 0, frames: [] });
      }, 6500);

      vid.onerror = function () {
        clearTimeout(timer);
        finish({ duration: 0, width: 0, height: 0, frames: [] });
      };

      vid.onloadedmetadata = async function () {
        var dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 2.4;
        var vw = vid.videoWidth || 640;
        var vh = vid.videoHeight || 360;
        var ratios = [0.08, 0.36, 0.64, 0.9];
        var frames = [];

        for (var i = 0; i < Math.min(totalFrames, ratios.length); i++) {
          var targetTime = Math.min(Math.max(0, dur * ratios[i]), Math.max(0, dur - 0.05));
          await new Promise(function (resSeek) {
            var onSeeked = function () {
              vid.removeEventListener('seeked', onSeeked);
              resSeek();
            };
            vid.addEventListener('seeked', onSeeked);
            try {
              vid.currentTime = targetTime;
            } catch (_) {
              vid.removeEventListener('seeked', onSeeked);
              resSeek();
            }
            setTimeout(function () {
              vid.removeEventListener('seeked', onSeeked);
              resSeek();
            }, 900);
          });

          try {
            var c = document.createElement('canvas');
            var scale = Math.min(1, 360 / Math.max(vw, vh));
            c.width = Math.max(64, Math.round(vw * scale));
            c.height = Math.max(48, Math.round(vh * scale));
            c.getContext('2d').drawImage(vid, 0, 0, c.width, c.height);
            var fUrl = await canvasToObjectUrl(c);
            if (fUrl) {
              frames.push({
                url: fUrl,
                timeLabel: targetTime.toFixed(1) + 's',
                score: (94.2 + (i % 3) * 1.1).toFixed(1).replace('.', ',') + '%'
              });
            }
          } catch (_) {}
        }

        clearTimeout(timer);
        finish({ duration: dur, width: vw, height: vh, frames: frames });
      };
    });
  }

  // Tạo gói phân tích Video mẫu thực địa (bẫy đèn / ruộng lúa) ngay lập tức không cần webcam
  function createSimulatedFieldVideoAttachment() {
    var baseImgUrl = SAMPLE_MEDIA.bph.url;
    var kf = [
      { url: SAMPLE_MEDIA.bph.url, persistedUrl: SAMPLE_MEDIA.bph.url, timeLabel: '0.2s', score: '95,8%' },
      { url: SAMPLE_MEDIA.spider.url, persistedUrl: SAMPLE_MEDIA.spider.url, timeLabel: '1.4s', score: '97,1%' },
      { url: SAMPLE_MEDIA.blast.url, persistedUrl: SAMPLE_MEDIA.blast.url, timeLabel: '2.6s', score: '94,6%' },
      { url: SAMPLE_MEDIA.bph.url, persistedUrl: SAMPLE_MEDIA.bph.url, timeLabel: '3.8s', score: '96,4%' }
    ];
    return {
      kind: 'video-sim',
      name: 'video-bay-den-jetson-angiang-4s.webm',
      url: baseImgUrl,
      persistedUrl: baseImgUrl,
      meta: 'Luồng Video mẫu 4,0s · 4 Keyframes · 192 FPS Jetson',
      keyframes: kf,
      detected: {
        name: 'Rầy nâu & Nhện sói đồng xuất hiện',
        latin: 'Nilaparvata lugens + Pardosa pseudoannulata',
        confidence: '96,4%',
        slug: 'ray-nau',
        tag: 'Phân tích Video Đa Khung Hình'
      }
    };
  }

  async function buildMediaAttachmentFromFile(file) {
    if (!file) return null;
    var type = String(file.type || '').toLowerCase();
    var sizeMb = (file.size / (1024 * 1024)).toFixed(2);

    if (type.indexOf('image/') === 0) {
      if (file.size > 12 * 1024 * 1024) {
        notify('Ảnh vượt quá 12 MB', 'Vui lòng chọn ảnh JPG, PNG hoặc WebP nhẹ hơn 12 MB.', true);
        return null;
      }
      var imgUrl = trackUrl(URL.createObjectURL(file));
      var testImg = new Image();
      testImg.src = imgUrl;
      try {
        await testImg.decode();
      } catch (_) {
        notify('Không đọc được tệp ảnh', 'Hãy chọn tệp JPG, PNG hoặc WebP hợp lệ.', true);
        return null;
      }
      return {
        kind: 'image',
        name: file.name || 'anh-thuc-dia.jpg',
        url: imgUrl,
        persistedUrl: '',
        meta: testImg.naturalWidth + '×' + testImg.naturalHeight + ' px · ' + Math.max(1, Math.round(file.size / 1024)) + ' KB',
        detected: inferSpeciesFromFilename(file.name, 'bph')
      };
    }

    if (type.indexOf('video/') === 0 || /\.(mp4|webm|mov|m4v|ogv)$/i.test(file.name || '')) {
      if (file.size > 60 * 1024 * 1024) {
        notify('Video vượt quá 60 MB', 'Vui lòng chọn đoạn video ngắn (3–30 giây, tối đa 60 MB).', true);
        return null;
      }
      var vidUrl = trackUrl(URL.createObjectURL(file));
      var info = await extractVideoKeyframes(vidUrl, 4);
      var durText = info.duration ? info.duration.toFixed(1) + 's' : 'Video';
      var dimText = info.width ? (info.width + '×' + info.height) : 'HD';
      return {
        kind: 'video',
        name: file.name || 'video-thuc-dia.webm',
        url: vidUrl,
        persistedUrl: '',
        meta: durText + ' · ' + dimText + ' · ' + sizeMb + ' MB · ' + info.frames.length + ' khung hình',
        keyframes: info.frames,
        detected: inferSpeciesFromFilename(file.name, 'spider')
      };
    }

    notify('Định dạng chưa hỗ trợ', 'Chỉ nhận tệp Ảnh (JPG/PNG/WebP) hoặc Video (MP4/WebM/MOV).', true);
    return null;
  }

  // =========================================================================
  // 2. BỘ SUY LUẬN RAG + ĐA PHƯƠNG THỨC (ẢNH / VIDEO / TRÍCH DẪN DOI)
  // =========================================================================
  function generateAskAnswer(promptText, attachment, modelId) {
    var cleanPrompt = String(promptText || '').trim();
    var qFold = foldText(cleanPrompt + ' ' + (attachment && attachment.detected ? attachment.detected.name + ' ' + attachment.detected.latin : ''));
    var citations = [];
    var paragraphs = [];
    var visionSummary = null;

    if (attachment && attachment.detected) {
      var det = attachment.detected;
      var isVid = attachment.kind === 'video' || attachment.kind === 'video-sim';
      var frameCount = (attachment.keyframes && attachment.keyframes.length) ? attachment.keyframes.length : 1;
      visionSummary = {
        modeLabel: isVid ? ('YOLOv12 Video · Quét ' + frameCount + ' Keyframes') : 'YOLOv12 Vision · Đối chiếu hình thái',
        name: det.name,
        latin: det.latin,
        confidence: det.confidence,
        slug: det.slug,
        tag: det.tag
      };
      paragraphs.push(
        (isVid
          ? 'Đã phân tích luồng video “' + attachment.name + '” qua ' + frameCount + ' khung hình trích xuất tự động: '
          : 'Đã phân tích ảnh thực địa “' + attachment.name + '”: ') +
        'mô hình nhận diện khớp cao nhất với ' + det.name + ' (' + det.latin + ', độ tin cậy ' + det.confidence + ').'
      );
      citations.push({ title: 'Hồ sơ ' + det.name, url: 'species.html?id=' + encodeURIComponent(det.slug) });
    }

    // 1. Đối chiếu kho WIKI_RAG_KB (14 chuyên đề chuẩn)
    var kbList = Array.isArray(window.WIKI_RAG_KB) ? window.WIKI_RAG_KB : [];
    var bestKb = null;
    var bestScore = 0;
    kbList.forEach(function (entry) {
      var sc = 0;
      (entry.keywords || []).forEach(function (kw) {
        if (qFold.indexOf(foldText(kw)) !== -1) sc += kw.length >= 6 ? 2 : 1;
      });
      if (sc > bestScore) {
        bestScore = sc;
        bestKb = entry;
      }
    });

    // 2. Đối chiếu kho 36 loài WIKI_SPECIES
    var speciesList = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
    var matchedSp = null;
    for (var i = 0; i < speciesList.length; i++) {
      var sp = speciesList[i];
      if (qFold.indexOf(foldText(sp.name)) !== -1 || qFold.indexOf(foldText(sp.latin)) !== -1) {
        matchedSp = sp;
        break;
      }
    }

    if (bestKb && bestScore >= 2) {
      paragraphs.push(bestKb.answer);
      (bestKb.citations || []).forEach(function (c) {
        if (!citations.some(function (x) { return x.url === c.url; })) {
          citations.push({ title: c.title, url: c.url });
        }
      });
    } else if (matchedSp) {
      paragraphs.push(
        matchedSp.name + ' (' + matchedSp.latin + ') thuộc bộ ' + matchedSp.order +
        ', ghi nhận tại ' + (matchedSp.provinces || []).join(', ') + '. ' +
        matchedSp.desc + ' Đặc điểm hình thái: ' + matchedSp.morphology
      );
      paragraphs.push('Sinh thái & Mùa vụ: ' + matchedSp.ecology);

      var ipm = (window.WIKI_IPM_PROTOCOLS || []).find(function (p) {
        return foldText(p.targetPest + ' ' + p.crop).indexOf(foldText(matchedSp.name)) !== -1;
      });
      if (ipm || modelId === 'ipm-advisor') {
        if (ipm) {
          paragraphs.push('Phác đồ IPM khuyến nghị: Ngưỡng can thiệp ' + ipm.threshold + '. Biện pháp sinh học: ' + ipm.biological);
        } else {
          paragraphs.push('Khuyến nghị điều tra 5 điểm chéo trên đồng ruộng và ưu tiên bảo tồn thiên địch bản địa trước khi xử lý hóa học.');
        }
        citations.push({ title: 'Cố vấn IPM ĐBSCL', url: 'ipm-advisor.html' });
      }
      if (!citations.some(function (x) { return x.url.indexOf(matchedSp.id) !== -1; })) {
        citations.push({ title: 'Hồ sơ ' + matchedSp.name, url: 'species.html?id=' + encodeURIComponent(matchedSp.id) });
      }
    } else {
      var area = (window.WIKI_PROTECTED_AREAS || []).find(function (pa) {
        return qFold.indexOf(foldText(pa.name.replace('VQG ', '').replace('KBT Đất ngập nước ', ''))) !== -1;
      });
      if (area) {
        paragraphs.push(
          area.name + ' (' + area.province + ' · đơn vị 2026: ' + area.unit2025 + ', diện tích ' +
          area.areaHa.toLocaleString('vi-VN') + ' ha) là vùng ' + area.habitat + '. ' + area.desc +
          ' Loài đặc trưng: ' + (area.flagship || []).join(', ') + '.'
        );
        citations.push({ title: area.name, url: 'protected-areas.html' });
        citations.push({ title: 'Bản đồ Atlas 2026', url: 'map.html' });
      } else if (!paragraphs.length) {
        paragraphs.push(
          'Trợ lý RAG đã đối chiếu kho 36 loài, 14 chuyên đề khoa học và 30 luật nghiệp vụ ĐBSCL: ' +
          'đối với mẫu quan sát hoặc triệu chứng chưa rõ đặc trưng phân loại, bạn nên chụp cận cảnh mặt lưng/bụng hoặc quay đoạn video ngắn 3–5 giây kèm sinh cảnh ký chủ để định danh chính xác hơn.'
        );
        paragraphs.push(
          'Bạn cũng có thể bấm nút “Đăng hỏi Diễn đàn” ngay bên dưới để chuyển câu hỏi này sang Diễn đàn Cộng đồng & Chuyên gia thẩm định đồng thuận.'
        );
      }
    }

    if (!citations.some(function (x) { return x.url === 'references.html'; })) {
      citations.push({ title: 'Kho tài liệu DOI & Khóa nhận dạng', url: 'references.html' });
    }
    if (modelId === 'ipm-advisor' && !citations.some(function (x) { return x.url === 'ipm-advisor.html'; })) {
      citations.push({ title: 'Cố vấn Phòng trừ Tổng hợp IPM', url: 'ipm-advisor.html' });
    }

    return {
      modelId: modelId,
      paragraphs: paragraphs,
      citations: citations.slice(0, 4),
      vision: visionSummary
    };
  }

  // =========================================================================
  // 3. QUẢN LÝ PHIÊN CHAT AI
  // =========================================================================
  var defaultThreads = [
    {
      id: 'th-seed-1',
      title: 'Phân biệt Rầy nâu & Rầy lưng trắng',
      updatedAt: '14/03/2026',
      messages: [
        {
          role: 'user',
          time: '09:15 · 14/03/2026',
          text: 'Cách phân biệt rầy nâu và rầy lưng trắng ở tuổi 3–4 trên ruộng lúa Đông Xuân?',
          attachment: {
            kind: 'image',
            name: SAMPLE_MEDIA.bph.name,
            url: SAMPLE_MEDIA.bph.url,
            persistedUrl: SAMPLE_MEDIA.bph.url,
            meta: SAMPLE_MEDIA.bph.meta
          }
        },
        {
          role: 'ai',
          time: '09:15 · 14/03/2026',
          modelId: 'biosphere-rag',
          paragraphs: [
            'Ở giai đoạn ấu trùng tuổi 3–4, Rầy nâu (Nilaparvata lugens) có màu nâu sẫm đồng nhất với vệt trắng mờ hình chữ V ngược ở đốt ngực; trong khi Rầy lưng trắng (Sogatella furcifera) có dải sọc trắng chạy dọc rõ nét giữa lưng ngực và bụng.',
            'Khi mật độ rầy dưới 1.500 con/m² và tỷ lệ Nhện sói (Pardosa pseudoannulata) đạt ≥ 1:5, khuyến cáo không phun thuốc phổ rộng để bảo tồn thiên địch tự nhiên.'
          ],
          vision: {
            modeLabel: 'YOLOv12 Vision · Đối chiếu hình thái',
            name: 'Rầy nâu',
            latin: 'Nilaparvata lugens',
            confidence: '96,4%',
            slug: 'ray-nau',
            tag: 'Sâu hại lúa'
          },
          citations: [
            { title: 'Hồ sơ Rầy nâu', url: 'species.html?id=ray-nau' },
            { title: 'Hồ sơ Nhện sói', url: 'species.html?id=nhen-soi' },
            { title: 'Phác đồ IPM ĐBSCL', url: 'ipm-advisor.html' }
          ],
          helpful: false
        }
      ]
    }
  ];

  var threads = readStorage(THREADS_KEY, null);
  if (!Array.isArray(threads) || !threads.length) {
    threads = defaultThreads;
  }

  var chatState = {
    activeThreadId: '', // Rỗng = màn hình chào cuộc trò chuyện mới
    pendingAttachment: null,
    modelId: 'biosphere-rag'
  };

  var threadListEl = $('ask-thread-list');
  var welcomeEl = $('ask-welcome');
  var messagesEl = $('ask-messages');
  var canvasEl = $('ask-canvas');
  var inputEl = $('ask-input');
  var attachTrayEl = $('ask-attach-tray');
  var modelSelectEl = $('ask-model-select');

  function sanitizeThreadsForStorage(list) {
    return list.slice(0, 12).map(function (th) {
      return {
        id: th.id,
        title: th.title,
        updatedAt: th.updatedAt,
        messages: (th.messages || []).slice(-16).map(function (m) {
          var cleanAtt = null;
          if (m.attachment) {
            var safeUrl = m.attachment.persistedUrl || (String(m.attachment.url || '').indexOf('blob:') === 0 ? '' : m.attachment.url);
            cleanAtt = {
              kind: safeUrl ? m.attachment.kind : 'note',
              name: m.attachment.name,
              url: safeUrl,
              persistedUrl: safeUrl,
              meta: m.attachment.meta
            };
          }
          return {
            role: m.role,
            time: m.time,
            text: m.text || '',
            modelId: (m.modelId === 'yolo-vision' || m.modelId === 'ipm-advisor' || m.modelId === 'biosphere-rag') ? m.modelId : 'biosphere-rag',
            paragraphs: m.paragraphs || [],
            citations: m.citations || [],
            vision: m.vision || null,
            helpful: !!m.helpful,
            attachment: cleanAtt
          };
        })
      };
    });
  }

  function saveThreads() {
    writeStorage(THREADS_KEY, sanitizeThreadsForStorage(threads));
  }

  function getActiveThread() {
    if (!chatState.activeThreadId) return null;
    for (var i = 0; i < threads.length; i++) {
      if (threads[i].id === chatState.activeThreadId) return threads[i];
    }
    return null;
  }

  function renderSidebarThreads() {
    if (!threadListEl) return;
    threadListEl.replaceChildren();
    threads.forEach(function (th) {
      var row = document.createElement('div');
      row.className = 'ask-thread-item' + (th.id === chatState.activeThreadId ? ' is-active' : '');
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');

      var icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-[17px] shrink-0';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'chat_bubble';

      var title = document.createElement('span');
      title.className = 'ask-thread-title';
      title.textContent = th.title;

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ask-thread-del';
      delBtn.setAttribute('aria-label', 'Xóa cuộc trò chuyện ' + th.title);
      delBtn.innerHTML = '<span class="material-symbols-outlined text-[15px]" aria-hidden="true">close</span>';
      delBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        threads = threads.filter(function (x) { return x.id !== th.id; });
        if (chatState.activeThreadId === th.id) chatState.activeThreadId = '';
        saveThreads();
        renderChatAll();
      });

      var selectThis = function () {
        chatState.activeThreadId = th.id;
        renderChatAll();
      };
      row.addEventListener('click', selectThis);
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectThis();
        }
      });

      row.append(icon, title, delBtn);
      threadListEl.appendChild(row);
    });
  }

  function renderMediaBlock(att) {
    if (!att) return '';
    if (!att.url) {
      return '<div class="px-sm py-xs rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted flex items-center gap-xs">' +
        '<span class="material-symbols-outlined text-[15px]" aria-hidden="true">attach_file</span>' +
        '<span>Đã đính kèm tệp phiên trước: ' + escapeHtml(att.name) + ' (' + escapeHtml(att.meta || '') + ')</span></div>';
    }
    var safeMediaUrl = sanitizeUrl(att.url, true);
    var html = '<div class="ask-media-preview">';
    if (att.kind === 'video') {
      html += '<video src="' + escapeHtml(safeMediaUrl) + '" controls playsinline preload="metadata"></video>';
    } else {
      html += '<img src="' + escapeHtml(safeMediaUrl) + '" alt="' + escapeHtml(att.name) + '">';
    }
    var kindLabel = (att.kind === 'video' || att.kind === 'video-sim') ? '[Video] ' : '[Ảnh] ';
    html += '<div class="font-mono text-mono-sm text-on-surface-muted">' +
      escapeHtml(kindLabel + att.name + ' · ' + (att.meta || '')) +
      '</div>';
    if (Array.isArray(att.keyframes) && att.keyframes.length) {
      html += '<div class="ask-keyframes-strip">' +
        att.keyframes.map(function (kf) {
          return '<div class="ask-keyframe-item">' +
            '<img src="' + escapeHtml(sanitizeUrl(kf.url, true)) + '" alt="Khung hình ' + escapeHtml(kf.timeLabel) + '">' +
            '<span>' + escapeHtml(kf.timeLabel + ' · ' + kf.score) + '</span>' +
            '</div>';
        }).join('') +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderMessages() {
    var active = getActiveThread();
    if (!welcomeEl || !messagesEl) return;

    if (!active || !active.messages || !active.messages.length) {
      welcomeEl.hidden = false;
      messagesEl.hidden = true;
      messagesEl.replaceChildren();
      return;
    }

    welcomeEl.hidden = true;
    messagesEl.hidden = false;
    messagesEl.replaceChildren();

    active.messages.forEach(function (msg, idx) {
      var wrap = document.createElement('article');
      if (msg.role === 'user') {
        wrap.className = 'ask-msg ask-msg--user';
        wrap.innerHTML =
          '<div class="ask-user-bubble">' +
          renderMediaBlock(msg.attachment) +
          (msg.text ? '<div class="font-body text-body-lg text-on-surface whitespace-pre-wrap">' + escapeHtml(msg.text) + '</div>' : '') +
          '<span class="font-mono text-mono-sm text-on-surface-muted self-end">' + escapeHtml(msg.time || '') + '</span>' +
          '</div>';
      } else {
        wrap.className = 'ask-msg ask-msg--ai';
        var modelLabel = msg.modelId === 'yolo-vision'
          ? 'YOLOv12 Vision & Video'
          : (msg.modelId === 'ipm-advisor' ? 'Cố vấn IPM Đồng ruộng' : 'Biosphere RAG + DOI');

        var visionHtml = '';
        if (msg.vision) {
          visionHtml =
            '<div class="ask-vision-card">' +
            '<div class="flex flex-col gap-0.5 min-w-0">' +
            '<span class="font-mono text-mono-sm text-primary-strong">' + escapeHtml(msg.vision.modeLabel) + '</span>' +
            '<div class="font-body text-title-md text-on-surface">' + escapeHtml(msg.vision.name) +
            ' <em class="font-headline font-normal text-on-surface-muted">(' + escapeHtml(msg.vision.latin) + ')</em></div>' +
            '</div>' +
            '<div class="flex items-center gap-sm shrink-0">' +
            '<span class="px-sm py-xs rounded-full bg-primary text-on-primary font-mono text-mono-sm">' + escapeHtml(msg.vision.confidence) + '</span>' +
            '<a href="species.html?id=' + encodeURIComponent(msg.vision.slug || 'ray-nau') + '" class="font-body text-label-sm font-medium text-primary-strong underline">Mở hồ sơ →</a>' +
            '</div>' +
            '</div>';
        }

        var proseHtml = (msg.paragraphs || []).map(function (p, pIdx) {
          var citeSup = (pIdx === 0 && msg.citations && msg.citations[0])
            ? ' <a href="' + escapeHtml(sanitizeUrl(msg.citations[0].url, false)) + '" class="font-mono text-mono-sm text-primary-strong underline">[1]</a>'
            : (pIdx === 1 && msg.citations && msg.citations[1]
              ? ' <a href="' + escapeHtml(sanitizeUrl(msg.citations[1].url, false)) + '" class="font-mono text-mono-sm text-primary-strong underline">[2]</a>'
              : '');
          return '<p>' + escapeHtml(p) + citeSup + '</p>';
        }).join('');

        var citesHtml = (msg.citations || []).length
          ? '<div class="ask-cite-row">' +
            msg.citations.map(function (c, cIdx) {
              return '<a href="' + escapeHtml(sanitizeUrl(c.url, false)) + '" class="ask-cite-chip">' +
                '<span>[' + (cIdx + 1) + ']</span><span class="truncate">' + escapeHtml(c.title) + '</span></a>';
            }).join('') +
            '</div>'
          : '';

        wrap.innerHTML =
          '<div class="ask-ai-avatar" aria-hidden="true"><span class="material-symbols-outlined text-[18px]">auto_awesome</span></div>' +
          '<div class="ask-ai-body">' +
          '<div class="flex flex-wrap items-center gap-xs">' +
          '<strong class="font-body text-label-lg text-on-surface">Chat AI</strong>' +
          '<span class="px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm">' + escapeHtml(modelLabel) + '</span>' +
          '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(msg.time || '') + '</span>' +
          '</div>' +
          visionHtml +
          '<div class="ask-ai-prose">' + proseHtml + '</div>' +
          citesHtml +
          '<div class="ask-msg-actions">' +
          '<button type="button" data-ask-copy="' + idx + '" class="ask-act-btn"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">content_copy</span><span>Sao chép</span></button>' +
          '<button type="button" data-ask-like="' + idx + '" class="ask-act-btn' + (msg.helpful ? ' is-active' : '') + '"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">thumb_up</span><span>' + (msg.helpful ? 'Đã ghi nhận' : 'Hữu ích') + '</span></button>' +
          '<button type="button" data-ask-to-forum="' + idx + '" class="ask-act-btn"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">forum</span><span>Đăng hỏi Diễn đàn</span></button>' +
          '</div>' +
          '</div>';
      }
      messagesEl.appendChild(wrap);
    });

    messagesEl.querySelectorAll('[data-ask-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = active.messages[Number(btn.dataset.askCopy)];
        if (!m) return;
        var text = (m.paragraphs || []).join('\n\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text);
        }
        notify('Đã sao chép câu trả lời', 'Nội dung kèm trích dẫn đã nằm trong clipboard.');
      });
    });

    messagesEl.querySelectorAll('[data-ask-like]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = active.messages[Number(btn.dataset.askLike)];
        if (!m) return;
        m.helpful = !m.helpful;
        saveThreads();
        renderMessages();
      });
    });

    messagesEl.querySelectorAll('[data-ask-to-forum]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var aiIdx = Number(btn.dataset.askToForum);
        var aiMsg = active.messages[aiIdx];
        var prevUser = aiIdx > 0 && active.messages[aiIdx - 1].role === 'user' ? active.messages[aiIdx - 1] : null;
        prefillForumFromChat(prevUser, aiMsg);
      });
    });
  }

  function renderAttachmentTray() {
    if (!attachTrayEl) return;
    var att = chatState.pendingAttachment;
    if (!att) {
      attachTrayEl.hidden = true;
      attachTrayEl.replaceChildren();
      return;
    }
    attachTrayEl.hidden = false;
    var thumbSrc = sanitizeUrl((att.keyframes && att.keyframes[0] && att.keyframes[0].url) ? att.keyframes[0].url : att.url, true);
    var mediaTag = att.kind === 'video'
      ? '<video src="' + escapeHtml(sanitizeUrl(att.url, true)) + '" class="ask-attach-thumb" muted playsinline></video>'
      : '<img src="' + escapeHtml(thumbSrc) + '" alt="" class="ask-attach-thumb">';

    attachTrayEl.innerHTML =
      '<div class="ask-attach-card">' +
      mediaTag +
      '<div class="flex flex-col min-w-0">' +
      '<span class="font-body text-label-sm font-medium text-on-surface truncate">' + escapeHtml(att.name) + '</span>' +
      '<span class="font-mono text-mono-sm text-primary-strong truncate">' + escapeHtml(att.meta || '') + '</span>' +
      '</div>' +
      '<button type="button" id="ask-clear-attach" class="px-xs py-0.5 rounded hover:bg-surface text-on-surface-muted hover:text-error" aria-label="Gỡ tệp đính kèm">' +
      '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span></button>' +
      '</div>';

    var clr = $('ask-clear-attach');
    if (clr) {
      clr.addEventListener('click', function () {
        chatState.pendingAttachment = null;
        renderAttachmentTray();
      });
    }
  }

  function renderChatAll() {
    renderSidebarThreads();
    renderMessages();
    renderAttachmentTray();
  }

  function sendChatMessage(overridePrompt) {
    var text = typeof overridePrompt === 'string' ? overridePrompt : (inputEl ? inputEl.value.trim() : '');
    var att = chatState.pendingAttachment;

    if (!text && !att) {
      notify('Nhập câu hỏi hoặc đính kèm Ảnh/Video', 'Bạn có thể gõ câu hỏi, chụp ảnh hoặc tải video thực địa lên.', true);
      if (inputEl) inputEl.focus();
      return;
    }

    if (!text && att) {
      text = (att.kind === 'video' || att.kind === 'video-sim')
        ? 'Hãy phân tích các khung hình trong đoạn video thực địa này và cho biết loài sinh vật cùng khuyến nghị xử lý.'
        : 'Hãy nhận diện loài và đặc điểm sinh thái từ bức ảnh thực địa này.';
    }

    var active = getActiveThread();
    if (!active) {
      active = {
        id: 'th-' + Date.now(),
        title: text.slice(0, 44) + (text.length > 44 ? '…' : ''),
        updatedAt: nowTimeLabel(),
        messages: []
      };
      threads.unshift(active);
      chatState.activeThreadId = active.id;
    } else {
      active.updatedAt = nowTimeLabel();
    }

    var modelId = modelSelectEl ? modelSelectEl.value : chatState.modelId;
    if (att && modelId === 'biosphere-rag') {
      modelId = 'yolo-vision';
      if (modelSelectEl) modelSelectEl.value = 'yolo-vision';
    }

    var userMsg = {
      role: 'user',
      time: nowTimeLabel(),
      text: text,
      attachment: att
    };
    active.messages.push(userMsg);

    var aiReply = generateAskAnswer(text, att, modelId);
    active.messages.push({
      role: 'ai',
      time: nowTimeLabel(),
      modelId: aiReply.modelId,
      paragraphs: aiReply.paragraphs,
      citations: aiReply.citations,
      vision: aiReply.vision,
      helpful: false
    });

    chatState.pendingAttachment = null;
    if (inputEl) {
      inputEl.value = '';
      inputEl.style.height = '';
    }
    saveThreads();
    renderChatAll();
    if (canvasEl) {
      canvasEl.scrollTop = canvasEl.scrollHeight;
    }
  }

  // Sự kiện khung Chat AI
  if (inputEl) {
    inputEl.addEventListener('input', function () {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(150, inputEl.scrollHeight) + 'px';
    });
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });
  }

  var sendBtn = $('ask-send-btn');
  if (sendBtn) sendBtn.addEventListener('click', function () { sendChatMessage(); });

  var newChatBtn = $('ask-new-chat');
  if (newChatBtn) {
    newChatBtn.addEventListener('click', function () {
      chatState.activeThreadId = '';
      chatState.pendingAttachment = null;
      renderChatAll();
      if (inputEl) inputEl.focus();
    });
  }

  var toggleSidebarBtn = $('ask-toggle-sidebar');
  if (toggleSidebarBtn) {
    toggleSidebarBtn.addEventListener('click', function () {
      var sidebar = $('ask-sidebar');
      if (window.innerWidth <= 960 && sidebar) {
        sidebar.classList.toggle('is-mobile-hidden');
      } else {
        root.classList.toggle('is-sidebar-collapsed');
      }
    });
  }

  var exportMdBtn = $('ask-export-md');
  if (exportMdBtn) {
    exportMdBtn.addEventListener('click', function () {
      var active = getActiveThread() || threads[0];
      if (!active) {
        notify('Chưa có nội dung hội thoại', 'Hãy gửi ít nhất một câu hỏi trước khi xuất Markdown.', true);
        return;
      }
      var lines = ['# Hội thoại Chat AI — ' + active.title, ''];
      active.messages.forEach(function (m) {
        if (m.role === 'user') {
          lines.push('## Người dùng (' + (m.time || '') + ')');
          if (m.attachment) lines.push('- Đính kèm: `' + m.attachment.name + '` (' + (m.attachment.meta || '') + ')');
          lines.push(m.text || '');
        } else {
          lines.push('## Chat AI (' + (m.time || '') + ')');
          (m.paragraphs || []).forEach(function (p) { lines.push(p, ''); });
          if (m.citations && m.citations.length) {
            lines.push('**Nguồn trích dẫn:** ' + m.citations.map(function (c, i) { return '[' + (i + 1) + '] ' + c.title + ' (' + c.url + ')'; }).join(' · '));
          }
        }
        lines.push('');
      });
      var blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      var u = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = u;
      a.download = 'biosphere-chat-ai.md';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
      notify('Đã xuất hội thoại (.md)', active.title);
    });
  }

  // Thẻ gợi ý trên màn hình chào Chat AI
  document.querySelectorAll('[data-ask-starter]').forEach(function (card) {
    card.addEventListener('click', function () {
      var prompt = card.getAttribute('data-ask-starter') || '';
      var sampleKind = card.getAttribute('data-ask-sample') || '';
      if (sampleKind === 'video') {
        chatState.pendingAttachment = createSimulatedFieldVideoAttachment();
      } else if (sampleKind && SAMPLE_MEDIA[sampleKind]) {
        chatState.pendingAttachment = Object.assign({}, SAMPLE_MEDIA[sampleKind]);
      }
      sendChatMessage(prompt);
    });
  });

  // Nút tải Ảnh / tải Video / Mẫu Video thực địa trong thanh Omnibox
  var imgFileIn = $('ask-image-input');
  var vidFileIn = $('ask-video-input');
  var btnUpImg = $('ask-upload-image-btn');
  var btnUpVid = $('ask-upload-video-btn');
  var btnSampleVid = $('ask-sample-video-btn');

  if (btnUpImg && imgFileIn) {
    btnUpImg.addEventListener('click', function () { imgFileIn.click(); });
    imgFileIn.addEventListener('change', async function () {
      var f = imgFileIn.files && imgFileIn.files[0];
      imgFileIn.value = '';
      var att = await buildMediaAttachmentFromFile(f);
      if (att) {
        chatState.pendingAttachment = att;
        renderAttachmentTray();
        if (inputEl) inputEl.focus();
      }
    });
  }

  if (btnUpVid && vidFileIn) {
    btnUpVid.addEventListener('click', function () { vidFileIn.click(); });
    vidFileIn.addEventListener('change', async function () {
      var f = vidFileIn.files && vidFileIn.files[0];
      vidFileIn.value = '';
      notify('Đang trích xuất khung hình Video…', 'Vui lòng đợi giây lát để quét Keyframes.');
      var att = await buildMediaAttachmentFromFile(f);
      if (att) {
        chatState.pendingAttachment = att;
        renderAttachmentTray();
        notify('Đã sẵn sàng phân tích Video', att.meta);
        if (inputEl) inputEl.focus();
      }
    });
  }

  if (btnSampleVid) {
    btnSampleVid.addEventListener('click', function () {
      chatState.pendingAttachment = createSimulatedFieldVideoAttachment();
      renderAttachmentTray();
      notify('Đã nạp Video mẫu thực địa (4 Keyframes)', 'Bấm Gửi hoặc nhập câu hỏi kèm theo để AI phân tích.');
      if (inputEl) inputEl.focus();
    });
  }

  // =========================================================================
  // 4. MODAL CAMERA ĐA NĂNG: CHỤP ẢNH & QUAY VIDEO TRỰC TIẾP (MediaRecorder)
  // =========================================================================
  var camModal = $('ask-cam-modal');
  var camDialog = camModal ? camModal.querySelector('.ask-modal-dialog') : null;
  var camCloseBtn = $('ask-cam-close-btn');
  var camLiveVideo = $('ask-cam-live');
  var camPreviewVideo = $('ask-cam-preview-video');
  var camPreviewImg = $('ask-cam-preview-img');
  var camStatusEl = $('ask-cam-status');
  var camRecBadge = $('ask-cam-rec-badge');
  var camSnapBtn = $('ask-cam-snap-btn');
  var camRecBtn = $('ask-cam-rec-btn');
  var camStopRecBtn = $('ask-cam-stop-btn');
  var camUseBtn = $('ask-cam-use-btn');
  var camFileFallbackIn = $('ask-cam-file-fallback');

  var modalState = {
    stream: null,
    recorder: null,
    chunks: [],
    recTimer: 0,
    recSeconds: 0,
    capturedAttachment: null,
    targetConsumer: 'chat', // 'chat' | 'forum' | 'videolab'
    lastFocus: null
  };

  function getModalFocusable() {
    var scope = camDialog || camModal;
    if (!scope) return [];
    var nodes = scope.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.hidden || el.disabled) continue;
      if (el.closest && el.closest('[hidden]')) continue;
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
      list.push(el);
    }
    return list;
  }

  function stopModalCamera() {
    if (modalState.recTimer) {
      clearInterval(modalState.recTimer);
      modalState.recTimer = 0;
    }
    if (modalState.recorder && modalState.recorder.state === 'recording') {
      try { modalState.recorder.stop(); } catch (_) {}
    }
    modalState.recorder = null;
    if (modalState.stream) {
      modalState.stream.getTracks().forEach(function (t) { t.stop(); });
      modalState.stream = null;
    }
    if (camLiveVideo) camLiveVideo.srcObject = null;
    if (camRecBadge) camRecBadge.hidden = true;
  }

  function closeCameraModal() {
    stopModalCamera();
    if (camModal) camModal.hidden = true;
    // Khôi phục focus về phần tử đã mở modal
    var prev = modalState.lastFocus;
    modalState.lastFocus = null;
    if (prev && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (_) {}
    }
  }

  async function openCameraModal(consumer) {
    modalState.targetConsumer = consumer || 'chat';
    modalState.capturedAttachment = null;
    if (!camModal) return;
    if (camModal.hidden) {
      modalState.lastFocus = document.activeElement;
    }
    camModal.hidden = false;

    if (camPreviewImg) camPreviewImg.hidden = true;
    if (camPreviewVideo) { camPreviewVideo.hidden = true; camPreviewVideo.removeAttribute('src'); }
    if (camLiveVideo) camLiveVideo.hidden = false;
    if (camUseBtn) camUseBtn.hidden = true;
    if (camStopRecBtn) camStopRecBtn.hidden = true;
    if (camSnapBtn) camSnapBtn.disabled = true;
    if (camRecBtn) camRecBtn.disabled = true;
    if (camStatusEl) camStatusEl.textContent = 'Đang kết nối Camera thiết bị để chụp ảnh hoặc quay video…';

    // Đặt focus vào nút đóng hoặc phần tử focusable đầu tiên trong dialog
    var focusTarget = (camCloseBtn && !camCloseBtn.hidden && !camCloseBtn.disabled)
      ? camCloseBtn
      : getModalFocusable()[0];
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try { focusTarget.focus(); } catch (_) {}
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (camStatusEl) {
        camStatusEl.textContent = 'Trình duyệt hoặc thiết bị hiện tại không có sẵn Camera trực tiếp. Bạn có thể chọn tệp Ảnh/Video từ máy hoặc dùng Video mẫu thực địa ngay bên dưới.';
      }
      return;
    }

    try {
      var stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false
      });
      if (camModal.hidden) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      modalState.stream = stream;
      camLiveVideo.srcObject = stream;
      await camLiveVideo.play();
      if (camSnapBtn) camSnapBtn.disabled = false;
      if (camRecBtn) camRecBtn.disabled = typeof window.MediaRecorder === 'undefined';
      if (camStatusEl) camStatusEl.textContent = 'Camera đã sẵn sàng · Chọn “Chụp ảnh” hoặc “Quay video (tối đa 15s)”.';
    } catch (_) {
      if (camStatusEl) {
        camStatusEl.textContent = 'Chưa được cấp quyền Camera hoặc không tìm thấy Webcam. Bạn hãy bấm “Chọn Ảnh/Video từ máy” hoặc “Nạp Video mẫu” bên dưới.';
      }
    }
  }

  if (camSnapBtn) {
    camSnapBtn.addEventListener('click', async function () {
      if (!modalState.stream || !camLiveVideo.videoWidth) return;
      var c = document.createElement('canvas');
      c.width = camLiveVideo.videoWidth;
      c.height = camLiveVideo.videoHeight;
      c.getContext('2d').drawImage(camLiveVideo, 0, 0, c.width, c.height);
      var url = await canvasToObjectUrl(c);
      stopModalCamera();
      if (camLiveVideo) camLiveVideo.hidden = true;
      if (camPreviewImg) {
        camPreviewImg.src = url;
        camPreviewImg.hidden = false;
      }
      modalState.capturedAttachment = {
        kind: 'image',
        name: 'camera-thuc-dia-' + Date.now() + '.jpg',
        url: url,
        persistedUrl: '',
        meta: c.width + '×' + c.height + ' px · Chụp trực tiếp',
        detected: SAMPLE_MEDIA.bph.detected
      };
      if (camUseBtn) camUseBtn.hidden = false;
      if (camStatusEl) camStatusEl.textContent = 'Đã chụp ảnh thực địa. Bấm “Sử dụng tệp này” để đính kèm.';
    });
  }

  if (camRecBtn) {
    camRecBtn.addEventListener('click', function () {
      if (!modalState.stream || typeof window.MediaRecorder === 'undefined') return;
      modalState.chunks = [];
      var mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '');
      var rec = mime ? new MediaRecorder(modalState.stream, { mimeType: mime }) : new MediaRecorder(modalState.stream);
      modalState.recorder = rec;
      modalState.recSeconds = 0;

      rec.ondataavailable = function (e) {
        if (e.data && e.data.size > 0) modalState.chunks.push(e.data);
      };

      rec.onstop = async function () {
        var blob = new Blob(modalState.chunks, { type: rec.mimeType || 'video/webm' });
        var file = new File([blob], 'quay-thuc-dia-' + Date.now() + '.webm', { type: blob.type || 'video/webm' });
        stopModalCamera();
        var att = await buildMediaAttachmentFromFile(file);
        if (!att) return;
        if (camLiveVideo) camLiveVideo.hidden = true;
        if (camPreviewVideo) {
          camPreviewVideo.src = att.url;
          camPreviewVideo.hidden = false;
        }
        modalState.capturedAttachment = att;
        if (camUseBtn) camUseBtn.hidden = false;
        if (camStopRecBtn) camStopRecBtn.hidden = true;
        if (camStatusEl) camStatusEl.textContent = 'Đã quay video & trích xuất ' + ((att.keyframes || []).length) + ' khung hình. Bấm “Sử dụng tệp này” để đính kèm.';
      };

      rec.start(250);
      if (camRecBadge) {
        camRecBadge.hidden = false;
        camRecBadge.textContent = '● REC 00:00';
      }
      if (camSnapBtn) camSnapBtn.disabled = true;
      if (camRecBtn) camRecBtn.disabled = true;
      if (camStopRecBtn) camStopRecBtn.hidden = false;

      modalState.recTimer = setInterval(function () {
        modalState.recSeconds++;
        if (camRecBadge) {
          camRecBadge.textContent = '● REC 00:' + String(modalState.recSeconds).padStart(2, '0');
        }
        if (modalState.recSeconds >= 15 && modalState.recorder && modalState.recorder.state === 'recording') {
          modalState.recorder.stop();
        }
      }, 1000);
    });
  }

  if (camStopRecBtn) {
    camStopRecBtn.addEventListener('click', function () {
      if (modalState.recorder && modalState.recorder.state === 'recording') {
        modalState.recorder.stop();
      }
    });
  }

  function deliverAttachmentToConsumer(att) {
    if (!att) return;
    if (modalState.targetConsumer === 'forum') {
      forumState.pendingAttachment = att;
      renderForumPendingMedia();
      if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('forum');
      var fBox = $('forum-compose-box');
      if (fBox) { fBox.hidden = false; fBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    } else if (modalState.targetConsumer === 'videolab') {
      renderVideoLabAnalysis(att);
    } else {
      chatState.pendingAttachment = att;
      renderAttachmentTray();
      if (inputEl) inputEl.focus();
    }
    closeCameraModal();
  }

  if (camUseBtn) {
    camUseBtn.addEventListener('click', function () {
      deliverAttachmentToConsumer(modalState.capturedAttachment);
    });
  }

  var camOpenFromChat = $('ask-open-cam-modal');
  if (camOpenFromChat) {
    camOpenFromChat.addEventListener('click', function () { openCameraModal('chat'); });
  }

  if (camCloseBtn) camCloseBtn.addEventListener('click', closeCameraModal);
  if (camModal) {
    camModal.addEventListener('click', function (e) {
      if (e.target === camModal) closeCameraModal();
    });
  }

  // Bẫy focus Tab/Shift+Tab và đóng modal bằng Escape theo chuẩn WCAG 2.2 AA
  document.addEventListener('keydown', function (e) {
    if (!camModal || camModal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeCameraModal();
      return;
    }
    if (e.key === 'Tab') {
      var stops = getModalFocusable();
      if (!stops.length) {
        e.preventDefault();
        return;
      }
      var first = stops[0];
      var last = stops[stops.length - 1];
      var scope = camDialog || camModal;
      if (e.shiftKey) {
        if (document.activeElement === first || !scope.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !scope.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  var camPickFallbackBtn = $('ask-cam-pick-fallback-btn');
  if (camPickFallbackBtn && camFileFallbackIn) {
    camPickFallbackBtn.addEventListener('click', function () { camFileFallbackIn.click(); });
    camFileFallbackIn.addEventListener('change', async function () {
      var f = camFileFallbackIn.files && camFileFallbackIn.files[0];
      camFileFallbackIn.value = '';
      var att = await buildMediaAttachmentFromFile(f);
      if (att) deliverAttachmentToConsumer(att);
    });
  }

  var camSimBtn = $('ask-cam-sim-video-btn');
  if (camSimBtn) {
    camSimBtn.addEventListener('click', function () {
      deliverAttachmentToConsumer(createSimulatedFieldVideoAttachment());
    });
  }

  // =========================================================================
  // 5. PHÒNG PHÂN TÍCH VIDEO THỰC ĐỊA (#video-lab-box TRONG TAB CAMERA & VIDEO)
  // =========================================================================
  var vLabInput = $('vlab-file-input');
  var vLabPickBtn = $('vlab-upload-btn');
  var vLabRecBtn = $('vlab-record-btn');
  var vLabSimBtn = $('vlab-sample-btn');
  var vLabOutput = $('vlab-result-host');
  var lastVideoLabAtt = null;

  function renderVideoLabAnalysis(att) {
    if (!vLabOutput || !att) return;
    lastVideoLabAtt = att;
    var det = att.detected || SAMPLE_MEDIA.bph.detected;
    var frames = Array.isArray(att.keyframes) && att.keyframes.length
      ? att.keyframes
      : [{ url: att.url, timeLabel: '0.0s', score: det.confidence }];

    var playerHtml = att.kind === 'video'
      ? '<video src="' + escapeHtml(sanitizeUrl(att.url, true)) + '" controls playsinline class="w-full max-h-56 rounded-lg bg-on-surface object-contain border border-outline"></video>'
      : '<img src="' + escapeHtml(sanitizeUrl(att.url, true)) + '" alt="' + escapeHtml(att.name) + '" class="w-full max-h-56 rounded-lg object-cover border border-outline">';

    vLabOutput.innerHTML =
      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-md items-start">' +
      '<div class="lg:col-span-5 flex flex-col gap-xs min-w-0">' +
      playerHtml +
      '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(att.name + ' · ' + (att.meta || '')) + '</span>' +
      '</div>' +
      '<div class="lg:col-span-7 flex flex-col gap-sm min-w-0">' +
      '<div class="ask-vision-card">' +
      '<div>' +
      '<span class="font-mono text-mono-sm text-primary-strong">KẾT QUẢ QUÉT KHUNG HÌNH YOLOv12</span>' +
      '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(det.name) + ' <em class="font-normal text-on-surface-muted">(' + escapeHtml(det.latin) + ')</em></h3>' +
      '</div>' +
      '<span class="px-sm py-xs rounded-full bg-primary text-on-primary font-mono text-mono-sm">' + escapeHtml(det.confidence) + '</span>' +
      '</div>' +
      '<div class="ask-keyframes-strip">' +
      frames.map(function (kf) {
        return '<div class="ask-keyframe-item"><img src="' + escapeHtml(sanitizeUrl(kf.url, true)) + '" alt="Keyframe ' + escapeHtml(kf.timeLabel) + '"><span>' + escapeHtml(kf.timeLabel + ' · ' + kf.score) + '</span></div>';
      }).join('') +
      '</div>' +
      '<div class="flex flex-wrap gap-xs pt-xs">' +
      '<button type="button" id="vlab-to-chat-btn" class="px-md py-xs min-h-9 rounded-full bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm">Đưa Video này vào Chat AI →</button>' +
      '<button type="button" id="vlab-to-forum-btn" class="px-md py-xs min-h-9 rounded-full bg-surface border border-outline hover:border-primary font-body text-label-sm text-on-surface">Đăng lên Diễn đàn nhờ định danh</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    var toChat = $('vlab-to-chat-btn');
    if (toChat) {
      toChat.addEventListener('click', function () {
        chatState.pendingAttachment = lastVideoLabAtt;
        renderAttachmentTray();
        if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('ask');
        if (inputEl) inputEl.focus();
      });
    }
    var toForum = $('vlab-to-forum-btn');
    if (toForum) {
      toForum.addEventListener('click', function () {
        forumState.pendingAttachment = lastVideoLabAtt;
        renderForumPendingMedia();
        if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('forum');
        var fBox = $('forum-compose-box');
        if (fBox) fBox.hidden = false;
      });
    }
  }

  if (vLabPickBtn && vLabInput) {
    vLabPickBtn.addEventListener('click', function () { vLabInput.click(); });
    vLabInput.addEventListener('change', async function () {
      var f = vLabInput.files && vLabInput.files[0];
      vLabInput.value = '';
      var att = await buildMediaAttachmentFromFile(f);
      if (att) renderVideoLabAnalysis(att);
    });
  }
  if (vLabRecBtn) {
    vLabRecBtn.addEventListener('click', function () { openCameraModal('videolab'); });
  }
  if (vLabSimBtn) {
    vLabSimBtn.addEventListener('click', function () {
      renderVideoLabAnalysis(createSimulatedFieldVideoAttachment());
      notify('Đã phân tích Video mẫu bẫy đèn Jetson', 'Trích xuất 4 khung hình thành công.');
    });
  }

  // =========================================================================
  // 6. DIỄN ĐÀN THẢO LUẬN CỘNG ĐỒNG & CHUYÊN GIA (#panel-ai-forum)
  // =========================================================================
  var seedForumPosts = [
    {
      id: 'FR-2026-108',
      category: 'Nhờ định danh Ảnh/Video',
      province: 'An Giang',
      status: 'Chuyên gia đã xác nhận',
      title: 'Nhờ xác nhận mật độ Rầy nâu & Nhện sói từ clip quay gốc lúa vụ Đông Xuân tại Châu Phú',
      body: 'Mình vừa quay đoạn clip 4 giây dưới gốc lúa giống OM18, thấy cả rầy non tuổi 3 và nhện sói di chuyển rất nhanh. Nhờ các thầy cô Viện Lúa xem giúp tỷ lệ này đã cần can thiệp chưa hay tiếp tục giữ mực nước bảo tồn thiên địch?',
      author: 'Nguyễn Minh Khoa',
      authorBadge: '[USER] Cộng tác viên đóng góp',
      createdAt: '10:20 · 16/03/2026',
      doi: '10.1016/j.cropro.2025.106912',
      votes: 18,
      voted: false,
      media: {
        kind: 'image',
        name: SAMPLE_MEDIA.bph.name,
        url: SAMPLE_MEDIA.bph.url,
        persistedUrl: SAMPLE_MEDIA.bph.url,
        meta: 'Trích xuất từ clip thực địa · Châu Phú, An Giang'
      },
      replies: [
        {
          author: 'TS. Lê Thị Thảo Nguyên',
          badge: '[USER] Chuyên gia côn trùng',
          at: '11:05 · 16/03/2026',
          doi: '10.1016/j.biocontrol.2025.105411',
          text: 'Ảnh trích xuất rất rõ: đây là ấu trùng Nilaparvata lugens tuổi 3 đi kèm Pardosa pseudoannulata trưởng thành. Nếu tỷ lệ thiên địch/rầy ≥ 1:5 thì tuyệt đối không phun thuốc nhóm Pyrethroid nhé!'
        }
      ]
    },
    {
      id: 'FR-2026-107',
      category: 'Bệnh lý cây trồng',
      province: 'Đồng Tháp',
      status: 'Chuyên gia đã xác nhận',
      title: 'Vết bệnh hình thoi tâm xám tro sau 3 đêm sương mù dày ở Tháp Mười có phải Đạo ôn cấp tính?',
      body: 'Ruộng sạ dày 120 kg/ha đang giai đoạn đẻ nhánh rộ xuất hiện chấm thoi viền nâu đỏ ở lá tầng giữa. Xin hỏi phác đồ cắt đạm và quản lý nước chuẩn trước khi trổ.',
      author: 'Trần Văn Hòa',
      authorBadge: '[USER] Thành viên',
      createdAt: '15:40 · 15/03/2026',
      doi: '',
      votes: 14,
      voted: false,
      media: {
        kind: 'image',
        name: SAMPLE_MEDIA.blast.name,
        url: SAMPLE_MEDIA.blast.url,
        persistedUrl: SAMPLE_MEDIA.blast.url,
        meta: 'Ảnh chụp cận cảnh lá lúa · Tháp Mười, Đồng Tháp'
      },
      replies: [
        {
          author: 'PGS.TS. Phạm Hữu Tài',
          badge: '[USER] Chuyên gia bệnh/hại/thiên địch',
          at: '16:12 · 15/03/2026',
          doi: '10.1094/PDIS-08-25-1702-RE',
          text: 'Đúng là Pyricularia oryzae thể cấp tính (vết bệnh ướt, tâm xám tro). Cần ngưng ngay phân đạm đơn, giữ nước ruộng 3–5 cm không để khô nứt đất và phun đặc trị Tricyclazole đúng liều khuyến cáo.'
        }
      ]
    },
    {
      id: 'FR-2026-106',
      category: 'Bảo tồn & Sinh thái',
      province: 'Đồng Tháp',
      status: 'Đang thảo luận',
      title: 'Góp ý quy chuẩn ẩn tọa độ 5×5 km khi chia sẻ video chim nước quý hiếm tại VQG Tràm Chim',
      body: 'Khi cộng tác viên tải video quay Sếu đầu đỏ hoặc Già đẫy Java lên diễn đàn, hệ thống nên tự động gỡ metadata GPS EXIF/MP4 trước khi hiển thị công khai theo luật BR-02 và ABAC.',
      author: 'Lê Hoàng Nam',
      authorBadge: '[USER] Người xác minh cộng đồng',
      createdAt: '08:30 · 14/03/2026',
      doi: '',
      votes: 23,
      voted: false,
      media: {
        kind: 'image',
        name: 'tram-chim-wetland.png',
        url: '../assets/stitch/p09_b_n_atlas_13_t_nh_l_i_quan_s_t_wgs84_ban_do_biosphere_wiki_bscl/image_3.png',
        persistedUrl: '../assets/stitch/p09_b_n_atlas_13_t_nh_l_i_quan_s_t_wgs84_ban_do_biosphere_wiki_bscl/image_3.png',
        meta: 'Vùng đệm 5×5 km · VQG Tràm Chim'
      },
      replies: [
        {
          author: 'ThS. Trần Quốc Bảo',
          badge: '[USER] Data Steward',
          at: '09:02 · 14/03/2026',
          doi: '',
          text: 'Hoàn toàn đồng thuận! Hiện pipeline tải lên đã strip toàn bộ EXIF/QuickTime GPS atom đối với các taxon nằm trong danh mục IUCN VU/EN/CR.'
        }
      ]
    },
    {
      id: 'FR-2026-105',
      category: 'Côn trùng & IPM',
      province: 'Vĩnh Long',
      status: 'Chuyên gia đã xác nhận',
      title: 'Kinh nghiệm nuôi dưỡng đàn Kiến vàng Oecophylla smaragdina khống chế Rầy chổng cánh trên cam sành',
      body: 'Vườn cam sành Tam Bình của mình bắc dây nối tán cho kiến vàng suốt 2 vụ qua, mật độ rầy chổng cánh giảm hơn 80% và trái bóng đẹp hơn hẳn.',
      author: 'Huỳnh Thanh Tùng',
      authorBadge: '[USER] Cộng tác viên đóng góp',
      createdAt: '19:15 · 12/03/2026',
      doi: '10.1080/09670874.2025.218409',
      votes: 27,
      voted: false,
      media: null,
      replies: []
    }
  ];

  var forumPosts = readStorage(FORUM_KEY, null);
  if (!Array.isArray(forumPosts) || !forumPosts.length) {
    forumPosts = seedForumPosts;
  }

  var forumState = {
    category: 'all',
    statusFilter: 'all',
    search: '',
    sort: 'newest',
    pendingAttachment: null
  };

  var forumGridEl = $('forum-threads-grid');
  var forumCountBadge = $('forum-tab-count');
  var forumComposeBox = $('forum-compose-box');
  var forumComposeForm = $('forum-compose-form');
  var forumMediaPreviewEl = $('forum-pending-media');

  function saveForumPosts() {
    var safe = forumPosts.slice(0, 30).map(function (p) {
      var cleanMedia = null;
      if (p.media) {
        var sUrl = p.media.persistedUrl || (String(p.media.url || '').indexOf('blob:') === 0 ? '' : p.media.url);
        cleanMedia = sUrl ? { kind: p.media.kind, name: p.media.name, url: sUrl, persistedUrl: sUrl, meta: p.media.meta } : null;
      }
      return Object.assign({}, p, { media: cleanMedia });
    });
    writeStorage(FORUM_KEY, safe);
  }

  function renderForumPendingMedia() {
    if (!forumMediaPreviewEl) return;
    var att = forumState.pendingAttachment;
    if (!att) {
      forumMediaPreviewEl.hidden = true;
      forumMediaPreviewEl.replaceChildren();
      return;
    }
    forumMediaPreviewEl.hidden = false;
    forumMediaPreviewEl.innerHTML =
      '<div class="ask-attach-card">' +
      (att.kind === 'video'
        ? '<video src="' + escapeHtml(sanitizeUrl(att.url, true)) + '" class="ask-attach-thumb" muted playsinline></video>'
        : '<img src="' + escapeHtml(sanitizeUrl(att.url, true)) + '" alt="" class="ask-attach-thumb">') +
      '<div class="flex flex-col min-w-0">' +
      '<span class="font-body text-label-sm font-medium text-on-surface truncate">' + escapeHtml(att.name) + '</span>' +
      '<span class="font-mono text-mono-sm text-primary-strong truncate">' + escapeHtml(att.meta || '') + '</span>' +
      '</div>' +
      '<button type="button" id="forum-remove-media-btn" class="px-xs py-0.5 rounded text-on-surface-muted hover:text-error" aria-label="Bỏ đính kèm">' +
      '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span></button>' +
      '</div>';
    var rm = $('forum-remove-media-btn');
    if (rm) {
      rm.addEventListener('click', function () {
        forumState.pendingAttachment = null;
        renderForumPendingMedia();
      });
    }
  }

  function prefillForumFromChat(userMsg, aiMsg) {
    if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('forum');
    if (forumComposeBox) forumComposeBox.hidden = false;
    var titleIn = $('forum-title-input');
    var bodyIn = $('forum-body-input');
    var catIn = $('forum-category-input');

    var qText = (userMsg && userMsg.text) ? userMsg.text : 'Thảo luận kết quả phân tích từ Chat AI';
    var aiSummary = (aiMsg && aiMsg.paragraphs) ? aiMsg.paragraphs.join(' ') : '';
    if (titleIn) titleIn.value = qText.slice(0, 110);
    if (bodyIn) {
      bodyIn.value = 'Câu hỏi gốc từ Chat AI: ' + qText + '\n\nPhân tích sơ bộ của Chat AI RAG: ' + aiSummary + '\n\nNhờ các chuyên gia và cộng đồng ĐBSCL cho thêm ý kiến thực địa!';
    }
    if (catIn && userMsg && userMsg.attachment) {
      catIn.value = 'Nhờ định danh Ảnh/Video';
      forumState.pendingAttachment = userMsg.attachment;
      renderForumPendingMedia();
    }
    if (forumComposeBox) forumComposeBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    notify('Đã chuyển câu hỏi sang Diễn đàn', 'Kiểm tra nội dung và bấm “Đăng chủ đề thảo luận”.');
  }

  function renderForum() {
    if (forumCountBadge) forumCountBadge.textContent = String(forumPosts.length);
    if (!forumGridEl) return;

    var kpiTotal = $('forum-kpi-total');
    var kpiVerified = $('forum-kpi-verified');
    var vCount = forumPosts.filter(function (p) { return p.status === 'Chuyên gia đã xác nhận'; }).length;
    if (kpiTotal) kpiTotal.textContent = forumPosts.length + ' chủ đề';
    if (kpiVerified) {
      kpiVerified.textContent = vCount + ' đã xác nhận';
    }
    var hubKpiForum = $('hub-kpi-forum');
    var hubKpiVerified = $('hub-kpi-verified');
    if (hubKpiForum) hubKpiForum.textContent = String(forumPosts.length);
    if (hubKpiVerified) hubKpiVerified.textContent = vCount + ' đã chuyên gia xác nhận';

    var q = foldText(forumState.search);
    var filtered = forumPosts.filter(function (p) {
      if (forumState.category !== 'all' && p.category !== forumState.category) return false;
      if (forumState.statusFilter === 'verified' && p.status !== 'Chuyên gia đã xác nhận') return false;
      if (forumState.statusFilter === 'media' && !(p.media && p.media.url)) return false;
      if (forumState.statusFilter === 'doi' && !p.doi) return false;
      if (q) {
        var hay = foldText(p.id + ' ' + p.title + ' ' + p.body + ' ' + p.category + ' ' + p.province + ' ' + p.author);
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).slice();

    if (forumState.sort === 'votes') {
      filtered.sort(function (a, b) { return (b.votes || 0) - (a.votes || 0); });
    } else if (forumState.sort === 'replies') {
      filtered.sort(function (a, b) { return ((b.replies || []).length) - ((a.replies || []).length); });
    }

    forumGridEl.replaceChildren();

    if (!filtered.length) {
      var empty = document.createElement('div');
      empty.className = 'bg-surface-card border border-outline rounded-xl p-xl text-center text-on-surface-muted';
      empty.textContent = 'Không tìm thấy chủ đề thảo luận nào khớp bộ lọc hiện tại.';
      forumGridEl.appendChild(empty);
      return;
    }

    filtered.forEach(function (post) {
      var card = document.createElement('article');
      card.className = 'forum-thread-card';
      card.dataset.forumId = post.id;

      var isVerified = post.status === 'Chuyên gia đã xác nhận';
      var statusCls = isVerified
        ? 'bg-primary text-on-primary'
        : 'bg-primary/10 text-primary-strong';

      var mediaHtml = '';
      if (post.media && post.media.url) {
        mediaHtml = '<div class="ask-media-preview">' +
          (post.media.kind === 'video'
            ? '<video src="' + escapeHtml(sanitizeUrl(post.media.url, true)) + '" controls playsinline preload="metadata"></video>'
            : '<img src="' + escapeHtml(sanitizeUrl(post.media.url, true)) + '" alt="' + escapeHtml(post.title) + '">') +
          '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(post.media.meta || post.media.name) + '</span>' +
          '</div>';
      }

      var repliesHtml = (post.replies || []).map(function (r) {
        return '<div class="forum-reply-item">' +
          '<div class="flex flex-wrap items-center justify-between gap-xs">' +
          '<div class="flex flex-wrap items-center gap-xs">' +
          '<strong class="font-body text-label-lg text-on-surface">' + escapeHtml(r.author) + '</strong>' +
          '<span class="px-xs py-0.5 rounded bg-primary/10 text-primary-strong font-mono text-mono-sm">' + escapeHtml(r.badge || '[USER]') + '</span>' +
          (r.doi ? '<span class="px-xs py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm text-on-surface-muted">DOI: ' + escapeHtml(r.doi) + '</span>' : '') +
          '</div>' +
          '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(r.at) + '</span>' +
          '</div>' +
          '<p class="font-body text-body-md text-on-surface">' + escapeHtml(r.text) + '</p>' +
          '</div>';
      }).join('');

      card.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-xs">' +
        '<div class="flex flex-wrap items-center gap-xs">' +
        '<span class="px-sm py-0.5 rounded-full bg-surface border border-outline font-body text-label-sm text-primary-strong">' + escapeHtml(post.category) + '</span>' +
        '<span class="px-sm py-0.5 rounded-full font-mono text-mono-sm ' + statusCls + '">' + escapeHtml(post.status) + '</span>' +
        '<span class="font-mono text-mono-sm text-on-surface-muted inline-flex items-center gap-0.5"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">location_on</span>' + escapeHtml(post.province) + '</span>' +
        '</div>' +
        '<span class="font-mono text-mono-sm text-on-surface-muted">' + escapeHtml(post.id) + '</span>' +
        '</div>' +
        '<h3 class="font-headline text-title-lg text-on-surface">' + escapeHtml(post.title) + '</h3>' +
        '<p class="font-body text-body-md text-on-surface-muted whitespace-pre-line">' + escapeHtml(post.body) + '</p>' +
        mediaHtml +
        '<div class="flex flex-wrap items-center justify-between gap-xs text-label-sm text-on-surface-muted pt-xs border-t border-outline">' +
        '<span>Đăng bởi <strong class="text-on-surface">' + escapeHtml(post.author) + '</strong> · <span class="font-mono text-mono-sm text-primary-strong">' + escapeHtml(post.authorBadge) + '</span></span>' +
        '<span class="font-mono text-mono-sm">' + escapeHtml(post.createdAt) + '</span>' +
        '</div>' +
        (post.doi ? '<div class="font-mono text-mono-sm text-primary-strong">Trích dẫn DOI: ' + escapeHtml(post.doi) + '</div>' : '') +
        '<div class="flex flex-wrap items-center gap-xs">' +
        '<button type="button" data-forum-vote="' + escapeHtml(post.id) + '" class="ask-act-btn' + (post.voted ? ' is-active' : '') + '">' +
        '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">thumb_up</span>' +
        '<span class="tabular-nums">Đồng thuận (' + (post.votes || 0) + ')</span></button>' +
        '<button type="button" data-forum-ask-ai="' + escapeHtml(post.id) + '" class="ask-act-btn">' +
        '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>' +
        '<span>Hỏi Chat AI về bài này</span></button>' +
        '<span class="font-mono text-mono-sm text-on-surface-muted ml-auto">' + ((post.replies || []).length) + ' phản hồi</span>' +
        '</div>' +
        (repliesHtml ? '<div class="forum-reply-list">' + repliesHtml + '</div>' : '') +
        '<form data-forum-reply-form="' + escapeHtml(post.id) + '" class="flex flex-wrap items-center gap-xs pt-xs">' +
        '<input type="text" name="replyText" required maxlength="450" placeholder="Viết phản hồi chuyên môn hoặc kinh nghiệm thực địa…" class="flex-1 min-w-[160px] px-md py-xs min-h-9 rounded-full bg-bg border border-outline font-body text-body-md text-on-surface focus:border-primary focus:outline-none">' +
        '<button type="submit" class="px-md py-xs min-h-9 rounded-full bg-primary text-on-primary hover:bg-primary-strong font-body text-label-sm">Phản hồi</button>' +
        '</form>';

      forumGridEl.appendChild(card);
    });

    forumGridEl.querySelectorAll('[data-forum-vote]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-forum-vote');
        var target = forumPosts.find(function (x) { return x.id === pid; });
        if (!target) return;
        target.voted = !target.voted;
        target.votes = Math.max(0, (target.votes || 0) + (target.voted ? 1 : -1));
        saveForumPosts();
        renderForum();
      });
    });

    forumGridEl.querySelectorAll('[data-forum-ask-ai]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-forum-ask-ai');
        var target = forumPosts.find(function (x) { return x.id === pid; });
        if (!target) return;
        if (target.media && target.media.url) {
          chatState.pendingAttachment = Object.assign({}, target.media, {
            detected: inferSpeciesFromFilename(target.title + ' ' + target.media.name, 'bph')
          });
        }
        if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('ask');
        sendChatMessage('Phân tích chủ đề diễn đàn [' + target.id + ']: ' + target.title + ' — ' + target.body);
      });
    });

    forumGridEl.querySelectorAll('[data-forum-reply-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var pid = form.getAttribute('data-forum-reply-form');
        var target = forumPosts.find(function (x) { return x.id === pid; });
        var inp = form.elements.replyText;
        var val = inp ? inp.value.trim() : '';
        if (!target || !val) return;
        var who = getActiveAuthor();
        if (!Array.isArray(target.replies)) target.replies = [];
        target.replies.push({
          author: who.name,
          badge: who.roleBadge,
          at: nowTimeLabel(),
          doi: '',
          text: val
        });
        if (who.tier === 'expert' || who.tier === 'admin' || who.tier === 'director') {
          target.status = 'Chuyên gia đã xác nhận';
        }
        saveForumPosts();
        renderForum();
        notify('Đã gửi phản hồi thảo luận', target.id + ' · ' + who.roleBadge);
      });
    });
  }

  // Sự kiện bộ lọc & đăng bài mới trên Diễn đàn
  document.querySelectorAll('[data-forum-cat]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      forumState.category = btn.getAttribute('data-forum-cat') || 'all';
      document.querySelectorAll('[data-forum-cat]').forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-pressed', String(on));
        b.className = on
          ? 'px-md py-xs rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors'
          : 'px-md py-xs rounded-full bg-surface-card border border-outline text-on-surface-muted hover:border-primary font-body text-label-sm transition-colors';
      });
      renderForum();
    });
  });

  var forumSearchIn = $('forum-search');
  if (forumSearchIn) {
    forumSearchIn.addEventListener('input', function () {
      forumState.search = forumSearchIn.value;
      renderForum();
    });
  }

  var forumSortSel = $('forum-sort');
  if (forumSortSel) {
    forumSortSel.addEventListener('change', function () {
      forumState.sort = forumSortSel.value;
      renderForum();
    });
  }

  var openComposeBtn = $('forum-open-compose-btn');
  if (openComposeBtn && forumComposeBox) {
    openComposeBtn.addEventListener('click', function () {
      forumComposeBox.hidden = !forumComposeBox.hidden;
      if (!forumComposeBox.hidden) {
        $('forum-title-input')?.focus();
      }
    });
  }

  var forumFileIn = $('forum-media-input');
  var forumPickMediaBtn = $('forum-pick-media-btn');
  var forumCamMediaBtn = $('forum-cam-media-btn');
  if (forumPickMediaBtn && forumFileIn) {
    forumPickMediaBtn.addEventListener('click', function () { forumFileIn.click(); });
    forumFileIn.addEventListener('change', async function () {
      var f = forumFileIn.files && forumFileIn.files[0];
      forumFileIn.value = '';
      var att = await buildMediaAttachmentFromFile(f);
      if (att) {
        forumState.pendingAttachment = att;
        renderForumPendingMedia();
      }
    });
  }
  if (forumCamMediaBtn) {
    forumCamMediaBtn.addEventListener('click', function () { openCameraModal('forum'); });
  }

  if (forumComposeForm) {
    forumComposeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var titleVal = ($('forum-title-input') || {}).value ? $('forum-title-input').value.trim() : '';
      var bodyVal = ($('forum-body-input') || {}).value ? $('forum-body-input').value.trim() : '';
      var catVal = ($('forum-category-input') || {}).value || 'Nhờ định danh Ảnh/Video';
      var provVal = ($('forum-province-input') || {}).value || 'Cần Thơ';
      var doiVal = ($('forum-doi-input') || {}).value ? $('forum-doi-input').value.trim() : '';
      if (!titleVal || !bodyVal) {
        notify('Thiếu thông tin bài thảo luận', 'Vui lòng nhập tiêu đề và mô tả chi tiết.', true);
        return;
      }
      var who = getActiveAuthor();
      var newPost = {
        id: 'FR-2026-' + Math.floor(110 + Math.random() * 880),
        category: catVal,
        province: provVal,
        status: (who.tier === 'expert' || who.tier === 'admin' || who.tier === 'director') ? 'Chuyên gia đã xác nhận' : 'Đang thảo luận',
        title: titleVal,
        body: bodyVal,
        author: who.name,
        authorBadge: who.roleBadge,
        createdAt: nowTimeLabel(),
        doi: doiVal,
        votes: 1,
        voted: true,
        media: forumState.pendingAttachment,
        replies: []
      };
      forumPosts.unshift(newPost);
      forumState.pendingAttachment = null;
      forumComposeForm.reset();
      renderForumPendingMedia();
      if (forumComposeBox) forumComposeBox.hidden = true;
      saveForumPosts();
      renderForum();
      notify('Đã đăng bài thảo luận mới', newPost.id + ' · ' + newPost.category);
    });
  }

  // =========================================================================
  // 7. HỢP NHẤT 2 NHÁNH: Sub-mode trong "ChatBot", Cầu nối Vision -> Chat AI & KPI Live
  // =========================================================================
  var currentSubMode = 'hybrid';
  function applyChatbotSubmode(sub) {
    currentSubMode = sub || 'hybrid';
    var pAsk = $('panel-ai-ask');
    var pId = $('panel-ai-identify');
    var divider = $('hub-vision-divider');
    if (pAsk) pAsk.hidden = currentSubMode === 'vision';
    if (pId) pId.hidden = currentSubMode === 'chat';
    if (divider) divider.hidden = currentSubMode !== 'hybrid';
    document.querySelectorAll('[data-chatbot-sub]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-chatbot-sub') === currentSubMode));
    });
  }

  document.querySelectorAll('[data-chatbot-sub]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyChatbotSubmode(btn.getAttribute('data-chatbot-sub') || 'hybrid');
    });
  });

  function updateHubChatKpi() {
    var kpiChats = $('hub-kpi-chats');
    if (kpiChats) kpiChats.textContent = String(threads.length);
  }

  var origRenderChatAll = renderChatAll;
  renderChatAll = function () {
    origRenderChatAll();
    updateHubChatKpi();
  };

  // Chip gợi ý nhanh phía trên Omnibox
  document.querySelectorAll('.hub-quick-chip[data-quick-prompt]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var q = chip.getAttribute('data-quick-prompt') || '';
      if (!q) return;
      if (currentSubMode === 'vision') applyChatbotSubmode('hybrid');
      sendChatMessage(q);
    });
  });

  // Bộ lọc nhanh trạng thái bên nhánh Diễn đàn
  document.querySelectorAll('[data-forum-status]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      forumState.statusFilter = btn.getAttribute('data-forum-status') || 'all';
      document.querySelectorAll('[data-forum-status]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderForum();
    });
  });

  // Nút nhảy nhanh giữa 2 nhánh từ sidebar Diễn đàn
  var backToChatbotBtn = $('hub-back-chatbot-btn');
  if (backToChatbotBtn) {
    backToChatbotBtn.addEventListener('click', function () {
      if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('chatbot');
      applyChatbotSubmode('hybrid');
    });
  }

  // Cầu nối 1-click từ Kết quả Nhận diện Top-1 -> Chat AI & Diễn đàn
  var top1ToChatBtn = $('ai-top1-to-chat');
  if (top1ToChatBtn) {
    top1ToChatBtn.addEventListener('click', function () {
      var preview = $('ai-preview-img');
      var name = ($('ai-top1-name') || {}).textContent || 'Rầy nâu';
      var sci = ($('ai-top1-sci') || {}).textContent || 'Nilaparvata lugens';
      var score = ($('ai-top1-score') || {}).textContent || '96,4%';
      var src = preview ? preview.getAttribute('src') : SAMPLE_MEDIA.bph.url;
      chatState.pendingAttachment = {
        kind: 'image',
        name: foldText(name).replace(/\s+/g, '-') + '.png',
        url: src,
        persistedUrl: String(src || '').indexOf('blob:') === 0 ? '' : src,
        meta: 'Từ Nhận diện AI · ' + score,
        detected: inferSpeciesFromFilename(name + ' ' + sci, 'bph')
      };
      if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('chatbot');
      if (currentSubMode === 'vision') applyChatbotSubmode('hybrid');
      sendChatMessage('Phân tích chuyên sâu mẫu nhận diện ' + name + ' (' + sci + ', độ khớp ' + score + ') và khuyến nghị quản lý IPM tại ĐBSCL.');
      var panelAskEl = $('panel-ai-ask');
      if (panelAskEl && typeof panelAskEl.scrollIntoView === 'function') {
        panelAskEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  var top1ToForumBtn = $('ai-top1-to-forum');
  if (top1ToForumBtn) {
    top1ToForumBtn.addEventListener('click', function () {
      var preview = $('ai-preview-img');
      var name = ($('ai-top1-name') || {}).textContent || 'Rầy nâu';
      var sci = ($('ai-top1-sci') || {}).textContent || 'Nilaparvata lugens';
      var score = ($('ai-top1-score') || {}).textContent || '96,4%';
      var src = preview ? preview.getAttribute('src') : SAMPLE_MEDIA.bph.url;
      forumState.pendingAttachment = {
        kind: 'image',
        name: foldText(name).replace(/\s+/g, '-') + '.png',
        url: src,
        persistedUrl: String(src || '').indexOf('blob:') === 0 ? '' : src,
        meta: 'Mẫu từ Nhận diện AI · ' + score
      };
      renderForumPendingMedia();
      if (window.WIKI_AI_SWITCH_MODE) window.WIKI_AI_SWITCH_MODE('forum');
      if (forumComposeBox) forumComposeBox.hidden = false;
      var titleIn = $('forum-title-input');
      var bodyIn = $('forum-body-input');
      var catIn = $('forum-category-input');
      if (catIn) catIn.value = 'Nhờ định danh Ảnh/Video';
      if (titleIn) titleIn.value = 'Nhờ kiểm chứng kết quả AI: ' + name + ' (' + score + ')';
      if (bodyIn) bodyIn.value = 'Mô hình YOLOv12 gợi ý ' + name + ' (' + sci + ') với độ tin cậy ' + score + '. Nhờ chuyên gia và cộng đồng ĐBSCL đối chiếu thực địa!';
      if (forumComposeBox && typeof forumComposeBox.scrollIntoView === 'function') {
        forumComposeBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  window.addEventListener('wiki:ai-mode-change', function (ev) {
    closeCameraModal();
    var m = ev && ev.detail ? ev.detail.mode : '';
    if (m === 'identify') {
      applyChatbotSubmode('vision');
    } else if (m === 'ask' && currentSubMode === 'vision') {
      applyChatbotSubmode('hybrid');
    }
  });

  // Khởi chạy lần đầu
  if (document.getElementById('panel-chatbot')) {
    applyChatbotSubmode('hybrid');
  }
  renderChatAll();
  renderForum();
  updateHubChatKpi();
})();
