// Script Đợt 3 cho Nhóm Cộng đồng P91..P100 & Cầu nối WIKI_STORE khép kín (BR-02 / BR-06)
// Tuân thủ web-design-guidelines: createElement + textContent (cấm innerHTML động), ZERO emoji (dùng window.WIKI_ICONS SVG).
(function () {
  'use strict';

  function el(tag, props, children) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k === 'style' && typeof v === 'object') {
          Object.keys(v).forEach(function (sk) { node.style[sk] = v[sk]; });
        } else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = v[dk]; });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      (Array.isArray(children) ? children : [children]).forEach(function (ch) {
        if (ch === undefined || ch === null || ch === false) return;
        if (typeof ch === 'string' || typeof ch === 'number') {
          node.appendChild(document.createTextNode(String(ch)));
        } else if (ch instanceof Node) {
          node.appendChild(ch);
        }
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  function icon(name, size) {
    if (window.WIKI_ICONS && typeof window.WIKI_ICONS.create === 'function') {
      return window.WIKI_ICONS.create(name, size || 18);
    }
    return el('span', { className: 'ds-badge ds-badge--mono', textContent: '[' + name + ']' });
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function notify(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isErr);
    }
  }

  function getRole() {
    return (window.WIKI_ROLES && window.WIKI_ROLES.getRole) ? window.WIKI_ROLES.getRole() : 'guest';
  }

  function getUserProfile() {
    var r = getRole();
    if (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.getUserProfile === 'function') {
      return window.WIKI_MANIFEST.getUserProfile(r);
    }
    return { userId: 'U-GUEST-00', fullName: 'Khách tham quan ĐBSCL', roleId: r };
  }

  function getStoreState() {
    return window.WIKI_STORE ? window.WIKI_STORE.getState() : null;
  }

  function extraData() {
    return window.WIKI_COMMUNITY_EXTRA || {};
  }

  function foldText(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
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

  function downloadFile(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ===== P91: Nhiệm vụ Khoa học Công dân (citizen-missions.html) =====
  function initCitizenMissions() {
    var root = document.getElementById('missions-app');
    if (!root) return;

    var JOIN_KEY = 'kb_mission_joined_v1';
    var baseMissions = (extraData().missions && extraData().missions.length) ? extraData().missions : [
      { id: 'MIS-01', title: 'Tuần lễ đếm Nhện sói & Thiên địch bờ hoa', target: 50, current: 38, rewardPoints: 30, province: 'Cần Thơ · An Giang', deadline: '2026-12-31', status: 'Đang diễn ra' },
      { id: 'MIS-02', title: 'Số hóa ảnh Rừng ngập mặn Đất Mũi', target: 40, current: 29, rewardPoints: 40, province: 'Cà Mau', deadline: '2027-01-15', status: 'Đang diễn ra' },
      { id: 'MIS-03', title: 'Ghi nhận giống Lúa mùa nổi truyền thống', target: 25, current: 25, rewardPoints: 50, province: 'Đồng Tháp · An Giang', deadline: '2026-12-20', status: 'Hoàn thành' }
    ];
    var speciesPool = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];

    function render() {
      root.replaceChildren();
      var joined = readJson(JOIN_KEY, {});
      var st = getStoreState();
      var obsCount = st ? st.observations.length : 0;
      var approvedCount = st ? st.observations.filter(function (o) { return isApproved(o.status); }).length : 0;

      // Top Bento Hero + KPI sống từ WIKI_STORE
      var top = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch' });
      top.appendChild(el('div', { className: 'bento-card lg:col-span-5 p-0 overflow-hidden' }, [
        el('img', { src: '../assets/stitch/p_events_s_ki_n_bioblitz_th_c_a_su_kien_biosphere_wiki_bscl/image_2.png', alt: 'Chiến dịch khoa học công dân tại vùng đất ngập nước ĐBSCL', className: 'w-full h-48 object-cover' }),
        el('div', { className: 'p-lg flex flex-col gap-xs' }, [
          el('span', { className: 'ds-badge ds-badge--accent self-start', textContent: 'Đồng bộ WIKI_STORE · BR-02 / BR-06' }),
          el('h2', { className: 'font-headline text-title-lg text-on-surface', textContent: 'Mỗi mẫu được duyệt cộng +10đ vào Sổ cái Thành tựu' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Gửi quan sát từ chiến dịch sẽ đưa vào hàng đợi 4 mắt (Chờ duyệt vòng 1 → Chờ duyệt vòng 2 → Đã duyệt) và cập nhật tiến độ nhiệm vụ ngay.' })
        ])
      ]));

      var formCard = el('section', { className: 'bento-card lg:col-span-7 justify-between' }, [
        el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Gửi nhanh quan sát cho chiến dịch' }),
          el('span', { className: 'font-mono text-mono-sm text-primary-strong tabular-nums', textContent: approvedCount + '/' + obsCount + ' bản đã duyệt trong kho' })
        ])
      ]);

      var spSel = el('select', { className: 'ds-select', 'aria-label': 'Chọn loài quan sát' });
      speciesPool.forEach(function (sp) {
        spSel.appendChild(el('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ')' }));
      });
      var provSel = el('select', { className: 'ds-select', 'aria-label': 'Chọn tỉnh ĐBSCL' });
      (window.WIKI_PROVINCES || [{ name: 'Cần Thơ' }, { name: 'An Giang' }, { name: 'Đồng Tháp' }, { name: 'Cà Mau' }]).forEach(function (p) {
        provSel.appendChild(el('option', { value: p.name, textContent: p.name }));
      });
      var noteIn = el('input', { type: 'text', maxlength: 180, placeholder: 'Ghi chú thực địa ngắn (vd: mật độ bờ hoa, độ mặn)...', className: 'ds-input' });

      formCard.appendChild(el('form', {
        className: 'flex flex-col gap-sm',
        onsubmit: function (e) {
          e.preventDefault();
          if (!window.WIKI_STORE) return;
          var res = window.WIKI_STORE.submitObservation({
            speciesId: spSel.value,
            province: provSel.value,
            notes: noteIn.value.trim() || 'Gửi từ Nhiệm vụ Khoa học Công dân P91',
            asDraft: false
          });
          if (!res.ok) {
            notify('Chưa thể gửi quan sát (' + (res.code || 'RBAC') + ')', res.error, true);
            return;
          }
          noteIn.value = '';
          notify('Đã nộp mẫu vào hàng đợi 4 mắt', res.observation.code + ' · Chuyển sang Review để chuyên gia khác thẩm định.');
          render();
        }
      }, [
        el('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-sm' }, [spSel, provSel]),
        noteIn,
        el('div', { className: 'flex flex-wrap items-center gap-sm' }, [
          el('button', { type: 'submit', className: 'ds-btn ds-btn-sm', textContent: 'Gửi mẫu chiến dịch (BR-06)' }),
          el('a', { href: 'review.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Mở hàng đợi kiểm duyệt →' })
        ])
      ]));
      top.appendChild(formCard);
      root.appendChild(top);

      // Danh sách chiến dịch tuần/mùa
      var grid = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md' });
      baseMissions.forEach(function (m) {
        var isJoined = !!joined[m.id];
        var cur = m.current + (isJoined ? 1 : 0);
        var pct = Math.min(100, Math.round((cur / m.target) * 100));
        grid.appendChild(el('article', { className: 'bento-card justify-between' }, [
          el('div', { className: 'flex flex-col gap-xs' }, [
            el('div', { className: 'flex items-center justify-between gap-xs' }, [
              el('span', { className: 'ds-badge ' + (m.status === 'Hoàn thành' ? 'ds-badge--solid' : 'ds-badge--accent'), textContent: m.status }),
              el('span', { className: 'font-mono text-mono-sm text-primary-strong font-bold tabular-nums', textContent: '+' + m.rewardPoints + 'đ thưởng' })
            ]),
            el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: m.title }),
            el('p', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: m.province + ' · Hạn ' + m.deadline }),
            el('div', { className: 'flex justify-between text-label-sm pt-xs' }, [
              el('span', { textContent: 'Tiến độ thu thập' }),
              el('span', { className: 'font-mono tabular-nums font-semibold text-primary-strong', textContent: cur + '/' + m.target + ' (' + pct + '%)' })
            ]),
            el('div', { className: 'ds-progress' }, el('div', { className: 'ds-progress-bar', style: { width: pct + '%' } }))
          ]),
          el('div', { className: 'pt-sm border-t border-outline flex items-center justify-between gap-xs' }, [
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-sm ' + (isJoined ? 'ds-btn-secondary' : ''),
              textContent: isJoined ? 'Đã tham gia' : 'Tham gia nhiệm vụ',
              onclick: function () {
                joined[m.id] = !isJoined;
                writeJson(JOIN_KEY, joined);
                if (window.WIKI_STORE) {
                  window.WIKI_STORE.pushNotification({
                    title: joined[m.id] ? ('Đã nhận nhiệm vụ ' + m.id) : ('Rời nhiệm vụ ' + m.id),
                    msg: m.title,
                    type: 'info'
                  });
                }
                render();
              }
            }),
            el('a', { href: 'achievements.html', className: 'font-body text-label-sm text-primary-strong hover:underline', textContent: 'Xem điểm →' })
          ])
        ]));
      });
      root.appendChild(grid);
    }

    render();
    if (window.WIKI_STORE) window.WIKI_STORE.subscribe(render);
    window.addEventListener('wiki:rolechange', render);
  }

  // ===== P92: Đoàn Khảo sát Thực địa ĐBSCL (field-expeditions.html) =====
  function initFieldExpeditions() {
    var root = document.getElementById('expeditions-app');
    if (!root) return;

    function render() {
      root.replaceChildren();
      var st = getStoreState();
      var exps = (st && Array.isArray(st.expeditions) && st.expeditions.length) ? st.expeditions : [
        { id: 'EXP-26A', title: 'Khảo sát Đước đôi & Chim nước VQG Mũi Cà Mau', date: '2027-01-12', leader: 'Nguyễn Minh Khoa', slotsLeft: 6, joined: false },
        { id: 'EXP-26B', title: 'Đêm bẫy đèn giám sát Rầy di trú Tứ giác Long Xuyên', date: '2027-01-19', leader: 'TS. Lê Thị Thảo Nguyên', slotsLeft: 4, joined: true },
        { id: 'EXP-26C', title: 'Kiểm kê Lúa mùa nổi & Sen hồng VQG Tràm Chim', date: '2027-01-26', leader: 'ThS. Trần Quốc Bảo', slotsLeft: 8, joined: false }
      ];
      var notes = st ? st.fieldNotes : [];

      var top = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });
      var listCol = el('div', { className: 'lg:col-span-7 flex flex-col gap-md' });
      exps.forEach(function (ex, idx) {
        var imgIdx = (idx % 3) + 2;
        listCol.appendChild(el('article', { className: 'bento-card p-0 overflow-hidden' }, [
          el('div', { className: 'grid grid-cols-1 sm:grid-cols-[200px_1fr]' }, [
            el('img', {
              src: '../assets/stitch/p_events_s_ki_n_bioblitz_th_c_a_su_kien_biosphere_wiki_bscl/image_' + imgIdx + '.png',
              alt: ex.title,
              className: 'w-full h-44 sm:h-full object-cover'
            }),
            el('div', { className: 'p-lg flex flex-col justify-between gap-sm' }, [
              el('div', { className: 'flex flex-col gap-xs' }, [
                el('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
                  el('span', { className: 'ds-badge ds-badge--mono', textContent: ex.id + ' · ' + ex.date }),
                  el('span', { className: 'ds-badge ' + (ex.joined ? 'ds-badge--solid' : 'ds-badge--accent'), textContent: ex.joined ? 'Đã đăng ký' : ('Còn ' + ex.slotsLeft + ' suất') })
                ]),
                el('h2', { className: 'font-headline text-title-lg text-on-surface', textContent: ex.title }),
                el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Trưởng đoàn: ' + ex.leader + ' · Tuân thủ không xâm nhập vùng lõi bảo tồn.' })
              ]),
              el('div', { className: 'flex flex-wrap gap-xs pt-xs' }, [
                el('button', {
                  type: 'button',
                  className: 'ds-btn ds-btn-sm ' + (ex.joined ? 'ds-btn-secondary' : ''),
                  textContent: ex.joined ? 'Hủy đăng ký suất' : 'Đăng ký tham gia đoàn',
                  onclick: function () {
                    if (!window.WIKI_STORE) return;
                    window.WIKI_STORE.toggleExpeditionJoin(ex.id);
                    notify(ex.joined ? 'Đã hủy suất đoàn' : 'Đăng ký thành công', ex.title);
                    render();
                  }
                }),
                el('a', { href: 'protected-areas.html', className: 'ds-btn ds-btn-ghost ds-btn-sm', textContent: 'Xem VQG/KBT →' })
              ])
            ])
          ])
        ]));
      });

      // Cột phải: Nhật ký tuyến điểm lưu vào WIKI_STORE.addFieldNote
      var logCol = el('aside', { className: 'bento-card lg:col-span-5 flex flex-col gap-md' });
      logCol.appendChild(el('div', { className: 'flex items-center justify-between' }, [
        el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Nhật ký Tuyến Khảo sát' }),
        icon('compass', 20)
      ]));
      var tIn = el('input', { type: 'text', required: true, maxlength: 100, placeholder: 'Tiêu đề ghi chép tuyến (vd: Bãi bồi Đất Mũi)...', className: 'ds-input' });
      var pSel = el('select', { className: 'ds-select' });
      (window.WIKI_PROVINCES || [{ name: 'Cà Mau' }, { name: 'An Giang' }, { name: 'Đồng Tháp' }, { name: 'Cần Thơ' }]).forEach(function (p) {
        pSel.appendChild(el('option', { value: p.name, textContent: p.name }));
      });
      var nIn = el('textarea', { rows: 3, maxlength: 600, placeholder: 'Ghi nhận tọa độ an toàn, sinh cảnh, thời tiết...', className: 'ds-textarea' });
      logCol.appendChild(el('form', {
        className: 'flex flex-col gap-sm p-md rounded-lg bg-surface border border-outline',
        onsubmit: function (e) {
          e.preventDefault();
          if (!window.WIKI_STORE) return;
          var res = window.WIKI_STORE.addFieldNote({ title: tIn.value, province: pSel.value, note: nIn.value, isBookmark: true });
          if (!res.ok) { notify('Chưa lưu được nhật ký', res.error, true); return; }
          tIn.value = '';
          nIn.value = '';
          notify('Đã lưu vào Sổ tay C-08 (WIKI_STORE)', res.note.title);
          render();
        }
      }, [tIn, pSel, nIn, el('button', { type: 'submit', className: 'ds-btn ds-btn-sm', textContent: 'Lưu nhật ký thực địa' })]));

      var ul = el('ul', { className: 'ds-timeline' });
      notes.slice(0, 5).forEach(function (nb) {
        ul.appendChild(el('li', { className: 'ds-timeline-item' }, [
          el('div', { className: 'flex items-center justify-between gap-xs' }, [
            el('strong', { className: 'font-body text-title-md text-on-surface', textContent: nb.title }),
            el('span', { className: 'ds-badge ds-badge--neutral', textContent: nb.province })
          ]),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: nb.note })
        ]));
      });
      logCol.appendChild(ul);

      top.appendChild(listCol);
      top.appendChild(logCol);
      root.appendChild(top);
    }

    render();
    if (window.WIKI_STORE) window.WIKI_STORE.subscribe(render);
    window.addEventListener('wiki:rolechange', render);
  }

  // ===== P93: Diễn đàn Thảo luận Định danh Đồng thuận (peer-discussion.html) =====
  function initPeerDiscussion() {
    var root = document.getElementById('discussion-app');
    if (!root) return;

    function render() {
      root.replaceChildren();
      var st = getStoreState();
      var list = (st && Array.isArray(st.discussions)) ? st.discussions : [];

      var headerCard = el('div', { className: 'bento-card flex flex-wrap items-center justify-between gap-md' }, [
        el('div', { className: 'flex items-center gap-sm' }, [
          icon('users', 22),
          el('div', null, [
            el('h2', { className: 'font-headline text-title-lg text-on-surface', textContent: 'Phiên thảo luận đồng thuận khoa học (' + list.length + ' chủ đề mở)' }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Phiếu đồng thuận và bình luận kèm DOI được lưu bền vững trong WIKI_STORE; quyết định chính thức vẫn qua kiểm duyệt 4 mắt BR-06.' })
          ])
        ]),
        el('a', { href: 'review.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Mở hàng đợi BR-06 →' })
      ]);
      root.appendChild(headerCard);

      var stack = el('div', { className: 'flex flex-col gap-md' });
      list.forEach(function (d) {
        var card = el('article', { className: 'bento-card flex flex-col gap-md' }, [
          el('div', { className: 'flex flex-wrap items-start justify-between gap-sm' }, [
            el('div', { className: 'flex flex-col gap-xs' }, [
              el('div', { className: 'flex flex-wrap gap-xs' }, [
                el('span', { className: 'ds-badge ds-badge--mono', textContent: d.id }),
                el('span', { className: 'ds-badge ' + (d.status === 'Đã đồng thuận' ? 'ds-badge--solid' : 'ds-badge--accent'), textContent: d.status })
              ]),
              el('h3', { className: 'font-headline text-headline-md text-on-surface', textContent: d.title }),
              el('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Khởi tạo bởi ' + d.author + ' · Loài liên quan: ' + d.speciesId })
            ]),
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-sm ' + (d.votedByMe ? '' : 'ds-btn-secondary'),
              onclick: function () {
                if (!window.WIKI_STORE) return;
                window.WIKI_STORE.toggleDiscussionVote(d.id);
                render();
              }
            }, [icon('check', 16), el('span', { className: 'tabular-nums', textContent: (d.votedByMe ? 'Đã đồng thuận (' : 'Bỏ phiếu đồng thuận (') + d.votes + ')' })])
          ])
        ]);

        if (Array.isArray(d.replies) && d.replies.length) {
          var repList = el('ul', { className: 'ds-timeline' });
          d.replies.forEach(function (r) {
            repList.appendChild(el('li', { className: 'ds-timeline-item' }, [
              el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
                el('strong', { className: 'font-body text-title-md text-on-surface', textContent: r.author }),
                el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: r.at }),
                r.doiRef ? el('span', { className: 'ds-badge ds-badge--mono', textContent: 'DOI: ' + r.doiRef }) : null
              ]),
              el('p', { className: 'font-body text-body-md text-on-surface', textContent: r.text })
            ]));
          });
          card.appendChild(repList);
        }

        var msgIn = el('input', { type: 'text', required: true, maxlength: 500, placeholder: 'Nhập lập luận phân loại hoặc giải thích đặc trưng...', className: 'ds-input' });
        var doiIn = el('input', { type: 'text', maxlength: 120, placeholder: 'Mã DOI trích dẫn (vd: 10.1016/j.aspen...)', className: 'ds-input sm:max-w-[240px]' });
        card.appendChild(el('form', {
          className: 'flex flex-col sm:flex-row gap-xs pt-sm border-t border-outline',
          onsubmit: function (e) {
            e.preventDefault();
            if (!window.WIKI_STORE || !msgIn.value.trim()) return;
            window.WIKI_STORE.addDiscussionReply(d.id, msgIn.value, doiIn.value);
            notify('Đã gửi ý kiến thảo luận', d.id);
            render();
          }
        }, [msgIn, doiIn, el('button', { type: 'submit', className: 'ds-btn ds-btn-sm shrink-0', textContent: 'Gửi ý kiến' })]));

        stack.appendChild(card);
      });
      root.appendChild(stack);
    }

    render();
    if (window.WIKI_STORE) window.WIKI_STORE.subscribe(render);
  }

  // ===== P94: Quỹ Tài trợ & Học bổng Nghiên cứu (research-grants.html) =====
  function initResearchGrants() {
    var root = document.getElementById('grants-app');
    if (!root) return;

    var APPS_KEY = 'kb_grant_apps_v1';
    var grants = (extraData().grants && extraData().grants.length) ? extraData().grants.concat([
      { id: 'GR-03', title: 'Quỹ Số hóa Tiêu bản Thực vật Ngập mặn ĐBSCL', sponsor: 'Mạng lưới Bảo tồn Đất ngập nước Mekong', budget: '35.000.000 VNĐ', deadline: '2027-04-10', focus: 'Số hóa ảnh Herbarium chuẩn Darwin Core & QR bảo tồn' }
    ]) : [];

    function render() {
      root.replaceChildren();
      var apps = readJson(APPS_KEY, []);

      var grid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });
      var listCol = el('div', { className: 'lg:col-span-7 flex flex-col gap-md' });
      grants.forEach(function (g) {
        var applied = apps.some(function (a) { return a.grantId === g.id; });
        listCol.appendChild(el('article', { className: 'bento-card justify-between' }, [
          el('div', { className: 'flex flex-col gap-xs' }, [
            el('div', { className: 'flex flex-wrap items-center justify-between gap-xs' }, [
              el('span', { className: 'ds-badge ds-badge--mono', textContent: g.id + ' · Hạn ' + g.deadline }),
              el('span', { className: 'font-mono text-title-md text-primary-strong font-bold tabular-nums', textContent: g.budget })
            ]),
            el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: g.title }),
            el('p', { className: 'font-body text-label-sm text-primary-strong', textContent: 'Đơn vị tài trợ: ' + g.sponsor }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Trọng tâm: ' + g.focus })
          ]),
          el('div', { className: 'flex flex-wrap items-center justify-between gap-sm pt-sm border-t border-outline' }, [
            el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: 'Yêu cầu dữ liệu đầu ra chuẩn mở CC BY-NC / Darwin Core' }),
            el('span', { className: 'ds-badge ' + (applied ? 'ds-badge--solid' : 'ds-badge--neutral'), textContent: applied ? 'Đã nộp hồ sơ nháp' : 'Đang mở nhận hồ sơ' })
          ])
        ]));
      });

      var formCol = el('aside', { className: 'bento-card lg:col-span-5 flex flex-col gap-md' });
      formCol.appendChild(el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Nộp Đề xuất Tài trợ Nhanh' }));
      var gSel = el('select', { className: 'ds-select' });
      grants.forEach(function (g) { gSel.appendChild(el('option', { value: g.id, textContent: g.id + ' — ' + g.title })); });
      var titleIn = el('input', { type: 'text', required: true, maxlength: 140, placeholder: 'Tên đề tài / dự án thực địa ĐBSCL...', className: 'ds-input' });
      var unitIn = el('input', { type: 'text', required: true, maxlength: 120, placeholder: 'Trường / Viện / Trạm phối hợp...', className: 'ds-input' });
      var sumIn = el('textarea', { rows: 3, required: true, maxlength: 500, placeholder: 'Tóm tắt phương pháp thu mẫu và cam kết công bố dữ liệu mở...', className: 'ds-textarea' });

      formCol.appendChild(el('form', {
        className: 'flex flex-col gap-sm',
        onsubmit: function (e) {
          e.preventDefault();
          var cur = readJson(APPS_KEY, []);
          cur.unshift({ id: 'APP-' + Date.now().toString().slice(-4), grantId: gSel.value, title: titleIn.value.trim(), unit: unitIn.value.trim(), at: new Date().toISOString().slice(0, 10) });
          writeJson(APPS_KEY, cur);
          if (window.WIKI_STORE) {
            window.WIKI_STORE.addAudit({ action: 'SUBMIT_GRANT_PROPOSAL', target: gSel.value + ' — ' + titleIn.value.trim() });
          }
          notify('Đã ghi nhận hồ sơ đề xuất', titleIn.value.trim());
          render();
        }
      }, [gSel, titleIn, unitIn, sumIn, el('button', { type: 'submit', className: 'ds-btn', textContent: 'Gửi đề xuất tài trợ' })]));

      if (apps.length) {
        formCol.appendChild(el('h3', { className: 'font-body text-title-md text-on-surface pt-sm border-t border-outline', textContent: 'Hồ sơ đã nộp (' + apps.length + ')' }));
        var ul = el('ul', { className: 'flex flex-col gap-xs' });
        apps.forEach(function (a) {
          ul.appendChild(el('li', { className: 'p-sm rounded bg-surface border border-outline flex justify-between gap-xs text-body-md' }, [
            el('span', { className: 'font-medium text-on-surface', textContent: a.title }),
            el('span', { className: 'font-mono text-mono-sm text-primary-strong shrink-0', textContent: a.grantId })
          ]));
        });
        formCol.appendChild(ul);
      }

      grid.appendChild(listCol);
      grid.appendChild(formCol);
      root.appendChild(grid);
    }

    render();
  }

  // ===== P95: Góc Nhà nông ĐBSCL — Chữ lớn dễ đọc (farmer-portal.html) =====
  function initFarmerPortal() {
    var root = document.getElementById('farmer-app');
    if (!root) return;

    var guides = (extraData().farmerGuides && extraData().farmerGuides.length) ? extraData().farmerGuides.concat([
      { id: 'FG-04', crop: 'Xoài', symptom: 'Chồi non, bông xoài bị khô đen, rụng hàng loạt sau mưa đêm', diagnosis: 'Bệnh Thán thư xoài & Rầy bông xoài', action: 'Tỉa cành tạo tán thông thoáng sau thu hoạch, bao trái sớm và giữ kiến vàng trên vườn.', dangerAlert: 'Không pha trộn nhiều loại thuốc BVTV cùng lúc gây cháy bông.' }
    ]) : [];

    var cropFilter = 'all';
    var qText = '';

    function render() {
      root.replaceChildren();

      var filterBar = el('div', { className: 'bento-card flex flex-col md:flex-row md:items-center justify-between gap-md' });
      var chips = el('div', { className: 'flex flex-wrap gap-xs' });
      ['all', 'Lúa nước', 'Sầu riêng', 'Xoài'].forEach(function (c) {
        chips.appendChild(el('button', {
          type: 'button',
          className: 'ds-chip text-base min-h-[46px] ' + (cropFilter === c ? 'is-active' : ''),
          'aria-pressed': cropFilter === c,
          textContent: c === 'all' ? 'Tất cả cây trồng' : c,
          onclick: function () { cropFilter = c; render(); }
        }));
      });
      var search = el('input', {
        type: 'search',
        value: qText,
        placeholder: 'Gõ triệu chứng (vd: cháy lá, rầy, xoăn đọt)...',
        className: 'ds-input text-base w-full max-w-md',
        oninput: function (e) { qText = e.target.value; renderList(); }
      });
      filterBar.appendChild(chips);
      filterBar.appendChild(search);
      root.appendChild(filterBar);

      var listWrap = el('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-lg' });
      root.appendChild(listWrap);

      function renderList() {
        listWrap.replaceChildren();
        var needle = foldText(qText);
        var items = guides.filter(function (g) {
          var okC = cropFilter === 'all' || g.crop === cropFilter;
          var okQ = !needle || foldText(g.crop + ' ' + g.symptom + ' ' + g.diagnosis + ' ' + g.action).indexOf(needle) !== -1;
          return okC && okQ;
        });

        var FARMER_IMAGES = {
          'FG-01': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png',
          'FG-02': '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_7.png',
          'FG-03': '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_3.png',
          'FG-04': '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png'
        };

        items.forEach(function (g) {
          var imgFile = FARMER_IMAGES[g.id] || '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png';
          listWrap.appendChild(el('article', { className: 'bento-card p-0 overflow-hidden' }, [
            el('img', { src: imgFile, alt: g.diagnosis, className: 'w-full h-48 object-cover' }),
            el('div', { className: 'p-lg flex flex-col gap-md' }, [
              el('div', { className: 'flex items-center justify-between gap-sm' }, [
                el('span', { className: 'ds-badge text-sm', textContent: g.crop }),
                icon('shield', 22)
              ]),
              el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: g.diagnosis }),
              el('div', { className: 'p-md rounded-lg bg-surface border border-outline' }, [
                el('strong', { className: 'block text-base text-on-surface mb-1', textContent: 'Dấu hiệu nhận biết ngoài ruộng:' }),
                el('p', { className: 'text-lg leading-relaxed text-on-surface-muted', textContent: g.symptom })
              ]),
              el('div', { className: 'p-md rounded-lg bg-primary/10 border border-primary' }, [
                el('strong', { className: 'block text-base text-primary-strong mb-1', textContent: 'Hướng dẫn xử lý an toàn (IPM):' }),
                el('p', { className: 'text-lg leading-relaxed text-on-surface', textContent: g.action })
              ]),
              el('div', { className: 'p-md rounded-lg bg-error/10 border border-error flex items-start gap-sm', role: 'note' }, [
                icon('alert', 22),
                el('p', { className: 'text-base font-medium text-error', textContent: g.dangerAlert })
              ]),
              el('div', { className: 'flex flex-wrap gap-sm' }, [
                el('a', { href: 'ipm-advisor.html', className: 'ds-btn', textContent: 'Tính ngưỡng IPM chi tiết' }),
                el('a', { href: 'natural-enemies.html', className: 'ds-btn ds-btn-secondary', textContent: 'Xem thiên địch bảo vệ' })
              ])
            ])
          ]));
        });
      }

      renderList();
    }

    render();
  }

  // ===== P96: Giáo án Sinh học STEM ĐBSCL (school-curriculum.html) =====
  function initSchoolCurriculum() {
    var root = document.getElementById('curriculum-app');
    if (!root) return;

    var DONE_KEY = 'kb_stem_done_v1';
    var lessons = (extraData().stemLessons && extraData().stemLessons.length) ? extraData().stemLessons.concat([
      { id: 'ST-03', grade: 'Đại học / Cao đẳng', title: 'Xây dựng bộ dữ liệu Darwin Core & Thẩm định 4 mắt BR-06', duration: '120 phút', tools: 'Dataset Builder P57 + Review P39 + Schema P101', outcome: 'Chuẩn hóa bản ghi xuất hiện SD-2 kèm làm mờ tọa độ 5×5 km loài IUCN.' }
    ]) : [];

    function render() {
      root.replaceChildren();
      var doneMap = readJson(DONE_KEY, {});

      var hero = el('div', { className: 'bento-card p-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12' }, [
        el('div', { className: 'lg:col-span-5' }, [
          el('img', { src: '../assets/stitch/p_learning_h_c_t_p_quiz_t_i_n_hoc_tap_biosphere_wiki_bscl/image_2.png', alt: 'Học tập STEM Sinh học vùng ĐBSCL', className: 'w-full max-h-56 lg:h-full object-cover' })
        ]),
        el('div', { className: 'lg:col-span-7 p-lg flex flex-col justify-center gap-sm' }, [
          el('span', { className: 'ds-badge ds-badge--accent self-start', textContent: 'Bộ học liệu STEM mở · ĐBSCL' }),
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Tích hợp Khóa lưỡng phân, Đo chỉ số Shannon & Thực địa' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Giáo viên và học sinh có thể tải phiếu thực hành ngoại tuyến, luyện tập ngay trên Ngân hàng 1000 câu hỏi hoặc Mini-game KB-GAME.' }),
          el('div', { className: 'flex flex-wrap gap-xs pt-xs' }, [
            el('a', { href: 'dichotomous-key.html', className: 'ds-btn ds-btn-sm', textContent: 'Mở Khóa lưỡng phân P85' }),
            el('a', { href: 'biodiversity-metrics.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Máy tính Shannon P90' }),
            el('a', { href: 'quiz-1000.html', className: 'ds-btn ds-btn-ghost ds-btn-sm', textContent: 'Ngân hàng 1000 câu →' })
          ])
        ])
      ]);
      root.appendChild(hero);

      var grid = el('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-md' });
      lessons.forEach(function (ls) {
        var isDone = !!doneMap[ls.id];
        grid.appendChild(el('article', { className: 'bento-card justify-between' }, [
          el('div', { className: 'flex flex-col gap-xs' }, [
            el('div', { className: 'flex items-center justify-between gap-xs' }, [
              el('span', { className: 'ds-badge', textContent: ls.grade }),
              el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: ls.duration })
            ]),
            el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: ls.title }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Công cụ: ' + ls.tools }),
            el('p', { className: 'font-body text-body-md text-on-surface', textContent: 'Chuẩn đầu ra: ' + ls.outcome })
          ]),
          el('div', { className: 'flex flex-wrap gap-xs pt-sm border-t border-outline' }, [
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-sm ' + (isDone ? 'ds-btn-secondary' : ''),
              textContent: isDone ? 'Đã hoàn thành tiết học' : 'Đánh dấu đã dạy',
              onclick: function () {
                doneMap[ls.id] = !isDone;
                writeJson(DONE_KEY, doneMap);
                render();
              }
            }),
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-ghost ds-btn-sm',
              textContent: 'Tải phiếu STEM',
              onclick: function () {
                downloadFile(ls.id + '-phieu-stem.txt', ls.title + '\nCấp học: ' + ls.grade + '\nThời lượng: ' + ls.duration + '\nCông cụ: ' + ls.tools + '\nMục tiêu: ' + ls.outcome, 'text/plain;charset=utf-8');
                notify('Đã tải phiếu thực hành', ls.id);
              }
            })
          ])
        ]));
      });
      root.appendChild(grid);
    }

    render();
  }

  // ===== P97: Bảng xếp hạng Mùa giải Đóng góp (leaderboard-seasons.html) =====
  function initLeaderboardSeasons() {
    var root = document.getElementById('seasons-app');
    if (!root) return;

    var activeSeason = '2026-Q4';

    function render() {
      root.replaceChildren();
      var st = getStoreState();
      var ach = st ? st.achievements : { points: 42, approvedTaxaCount: 4, tier: { name: 'Nhà quan sát' }, publicProfile: false, pointLedger: [] };
      var profile = getUserProfile();
      var role = getRole();

      var top = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch' });
      top.appendChild(el('section', { className: 'bento-card bento-card--accent lg:col-span-5 justify-between' }, [
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('span', { className: 'font-mono text-mono-sm uppercase ds-muted', textContent: 'MÙA GIẢI TRI THỨC · ' + activeSeason }),
          el('div', { className: 'flex items-center gap-sm' }, [
            icon('award', 28),
            el('h2', { className: 'font-headline text-display-lg-mobile tabular-nums', textContent: ach.points + ' điểm' })
          ]),
          el('p', { className: 'font-body text-body-md ds-muted', textContent: 'Cấp hiện tại: ' + (ach.tier ? ach.tier.name : 'Người khám phá') + ' · ' + ach.approvedTaxaCount + ' hồ sơ đã duyệt trong WIKI_STORE.' })
        ]),
        el('label', { className: 'flex items-center gap-sm p-sm rounded-lg border border-outline bg-surface text-on-surface cursor-pointer min-h-[44px]' }, [
          el('input', {
            type: 'checkbox',
            checked: !!ach.publicProfile,
            disabled: role === 'guest',
            onchange: function (e) {
              if (!window.WIKI_STORE) return;
              window.WIKI_STORE.setAchievementsPublic(!!e.target.checked);
              notify('Đã cập nhật AchievementsPublic', e.target.checked ? 'Tên bạn đã hiện trên BXH mùa giải.' : 'Đã ẩn khỏi BXH công khai.');
              render();
            }
          }),
          el('span', { className: 'font-body text-label-lg', textContent: ach.publicProfile ? 'Đang công khai trên BXH Mùa giải' : 'Đang ẩn (AchievementsPublic = false)' })
        ])
      ]));

      // Bộ chọn mùa giải + Quy tắc BR
      var ctrlCard = el('section', { className: 'bento-card lg:col-span-7 justify-between' }, [
        el('div', { className: 'flex flex-col gap-xs' }, [
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Chọn Mùa giải Đóng góp Tri thức' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Chỉ tính điểm từ các bản ghi Taxon/Quan sát đã qua quy trình 4 mắt (BR-06). Thành viên chỉ xuất hiện khi bật AchievementsPublic = true.' })
        ]),
        el('div', { className: 'flex flex-wrap gap-xs' }, ['2026-Q4', '2026-Q3', '2026-Mùa Nước Nổi'].map(function (s) {
          return el('button', {
            type: 'button',
            className: 'ds-chip ' + (activeSeason === s ? 'is-active' : ''),
            'aria-pressed': activeSeason === s,
            textContent: s,
            onclick: function () { activeSeason = s; render(); }
          });
        })),
        el('div', { className: 'flex flex-wrap gap-xs' }, [
          el('a', { href: 'achievements.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Hồ sơ Thành tựu P59' }),
          el('a', { href: 'review.html', className: 'ds-btn ds-btn-sm', textContent: 'Duyệt quan sát (+10đ) →' })
        ])
      ]);
      top.appendChild(ctrlCard);
      root.appendChild(top);

      // Bảng xếp hạng tổng hợp
      var rows = (window.WIKI_ACHIEVEMENTS && Array.isArray(window.WIKI_ACHIEVEMENTS.leaderboard))
        ? window.WIKI_ACHIEVEMENTS.leaderboard.slice()
        : [];
      if (role !== 'guest' && ach.publicProfile) {
        var idx = rows.findIndex(function (r) { return r.displayName === profile.fullName; });
        var myRow = { displayName: profile.fullName, joinedAt: '2026-01-10', tier: ach.tier ? ach.tier.name : 'Nhà quan sát', points: ach.points, approvedTaxa: ach.approvedTaxaCount, isPublic: true };
        if (idx >= 0) rows[idx] = myRow;
        else rows.push(myRow);
      }
      rows.sort(function (a, b) { return b.points - a.points; });

      var wrap = el('div', { className: 'ds-table-wrap' });
      var tbl = el('table', { className: 'ds-table' });
      tbl.appendChild(el('thead', null, el('tr', null, [
        el('th', { textContent: 'Hạng' }),
        el('th', { textContent: 'Thành viên (Công khai opt-in)' }),
        el('th', { textContent: 'Cấp thành tựu' }),
        el('th', { textContent: 'Điểm mùa ' + activeSeason }),
        el('th', { textContent: 'Đóng góp duyệt' })
      ])));
      var tbody = el('tbody', { className: 'tabular-nums' });
      rows.filter(function (r) { return r.isPublic; }).forEach(function (r, i) {
        tbody.appendChild(el('tr', null, [
          el('td', { className: 'font-mono font-bold text-primary-strong', textContent: '#' + (i + 1) }),
          el('td', { className: 'font-medium text-on-surface', textContent: r.displayName }),
          el('td', null, el('span', { className: 'ds-badge', textContent: r.tier })),
          el('td', { className: 'font-mono font-bold text-primary-strong', textContent: String(r.points) }),
          el('td', { className: 'font-mono text-on-surface-muted', textContent: String(r.approvedTaxa) })
        ]));
      });
      tbl.appendChild(tbody);
      wrap.appendChild(tbl);
      root.appendChild(wrap);
    }

    render();
    if (window.WIKI_STORE) window.WIKI_STORE.subscribe(render);
    window.addEventListener('wiki:rolechange', render);
  }

  // ===== P98: Sàn Trao đổi & Mượn Tiêu bản (specimen-exchange.html) =====
  function initSpecimenExchange() {
    var root = document.getElementById('exchange-app');
    if (!root) return;

    var EX_KEY = 'kb_specimen_exchange_v1';
    var defaults = (extraData().exchangeRequests && extraData().exchangeRequests.length) ? extraData().exchangeRequests : [];
    var STATUS_OPTIONS = ['Chờ duyệt mượn', 'Đang cho mượn', 'Đã trả', 'Từ chối'];

    function getList() {
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function') {
        var st = window.WIKI_STORE.getState();
        if (Array.isArray(st.specimenExchanges)) return st.specimenExchanges;
      }
      return readJson(EX_KEY, defaults);
    }

    function render() {
      root.replaceChildren();
      var list = getList();
      var role = getRole();
      var canManage = role === 'expert' || role === 'admin' || role === 'director';

      var top = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });
      var formCard = el('section', { className: 'bento-card lg:col-span-5' }, [
        el('img', { src: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png', alt: 'Phòng lưu trữ tiêu bản thực vật ĐBSCL', className: 'w-full h-44 object-cover rounded-lg' }),
        el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Gửi Yêu cầu Mượn / Đối chiếu Tiêu bản' })
      ]);

      var catIn = el('input', { type: 'text', id: 'exg-catalog', required: true, placeholder: 'Mã tiêu bản (vd: DBSCL-HERB-2025-0204)', className: 'ds-input' });
      var spIn = el('input', { type: 'text', id: 'exg-species', required: true, placeholder: 'Tên loài (vd: Sen hồng Nelumbo nucifera)', className: 'ds-input' });
      var unitIn = el('input', { type: 'text', id: 'exg-unit', required: true, placeholder: 'Đơn vị đề nghị mượn (vd: ĐH Cần Thơ)', className: 'ds-input' });
      var purpIn = el('input', { type: 'text', id: 'exg-purpose', required: true, placeholder: 'Mục đích nghiên cứu / đối chiếu...', className: 'ds-input' });

      formCard.appendChild(el('form', {
        id: 'exg-request-form',
        className: 'flex flex-col gap-sm',
        onsubmit: function (e) {
          e.preventDefault();
          var cat = catIn.value.trim();
          var sp = spIn.value.trim();
          var unit = unitIn.value.trim();
          var purp = purpIn.value.trim();
          if (window.WIKI_STORE && typeof window.WIKI_STORE.createExchangeRequest === 'function') {
            var res = window.WIKI_STORE.createExchangeRequest({
              catalog: cat,
              species: sp,
              fromInst: unit,
              toInst: 'Kho Lưu trữ Trung tâm ĐBSCL',
              purpose: purp
            });
            if (!res.ok) {
              notify('Không thể tạo phiếu mượn', res.error || 'Thiếu quyền thao tác.', true);
              return;
            }
          } else {
            var cur = readJson(EX_KEY, defaults);
            cur.unshift({
              id: 'EXG-' + Date.now().toString().slice(-3),
              catalog: cat,
              species: sp,
              fromInst: unit,
              toInst: 'Kho Lưu trữ Trung tâm ĐBSCL',
              purpose: purp,
              status: 'Chờ duyệt mượn'
            });
            writeJson(EX_KEY, cur);
          }
          notify('Đã gửi phiếu mượn tiêu bản vào WIKI_STORE', cat);
          render();
        }
      }, [catIn, spIn, unitIn, purpIn, el('button', { type: 'submit', className: 'ds-btn', textContent: 'Gửi yêu cầu trao đổi' })]));

      var tableCol = el('section', { className: 'bento-card lg:col-span-7 flex flex-col gap-md' }, [
        el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Danh sách Phiếu Mượn & Sẵn sàng (' + list.length + ')' }),
          el('a', { href: 'herbarium-detail.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Xem chi tiết tiêu bản P58 →' })
        ])
      ]);

      var wrap = el('div', { className: 'ds-table-wrap overflow-x-auto' });
      var tbl = el('table', { className: 'ds-table' });
      tbl.appendChild(el('thead', null, el('tr', null, [
        el('th', { textContent: 'Mã' }),
        el('th', { textContent: 'Tiêu bản & Loài' }),
        el('th', { textContent: 'Đơn vị giao – nhận' }),
        el('th', { textContent: 'Trạng thái' }),
        el('th', { textContent: 'Thao tác' })
      ])));
      var tbody = el('tbody');
      list.forEach(function (r) {
        var actionCell = el('td', { className: 'whitespace-nowrap' });
        if (canManage && window.WIKI_STORE && typeof window.WIKI_STORE.updateExchangeStatus === 'function') {
          var sel = el('select', {
            className: 'px-xs py-1 rounded border border-outline bg-surface font-body text-label-sm mr-xs',
            'aria-label': 'Cập nhật trạng thái phiếu ' + r.catalog,
            onchange: function () {
              var res = window.WIKI_STORE.updateExchangeStatus(r.id, sel.value);
              if (res && res.ok) {
                notify('Đã cập nhật trạng thái phiếu', r.catalog + ' → ' + sel.value);
                render();
              }
            }
          });
          STATUS_OPTIONS.forEach(function (stOpt) {
            var opt = el('option', { value: stOpt, textContent: stOpt });
            if (r.status === stOpt) opt.selected = true;
            sel.appendChild(opt);
          });
          actionCell.appendChild(sel);
        }
        if (window.WIKI_STORE && typeof window.WIKI_STORE.deleteExchangeRequest === 'function') {
          actionCell.appendChild(el('button', {
            type: 'button',
            className: 'px-xs py-1 rounded border border-outline bg-surface hover:border-error font-body text-label-sm text-error',
            textContent: 'Hủy',
            onclick: function () {
              var res = window.WIKI_STORE.deleteExchangeRequest(r.id);
              if (res && res.ok) {
                notify('Đã hủy phiếu trao đổi', r.catalog);
                render();
              }
            }
          }));
        }

        tbody.appendChild(el('tr', null, [
          el('td', { className: 'font-mono text-mono-sm text-primary-strong', textContent: r.catalog }),
          el('td', null, [
            el('div', { className: 'font-medium text-on-surface', textContent: r.species }),
            el('div', { className: 'text-label-sm text-on-surface-muted', textContent: r.purpose })
          ]),
          el('td', { className: 'text-body-md', textContent: r.fromInst + ' ↔ ' + r.toInst }),
          el('td', null, el('span', { className: 'ds-badge ' + (r.status === 'Đã trả' || r.status === 'Sẵn sàng' ? 'ds-badge--solid' : 'ds-badge--accent'), textContent: r.status })),
          actionCell
        ]));
      });
      tbl.appendChild(tbody);
      wrap.appendChild(tbl);
      tableCol.appendChild(wrap);

      top.appendChild(formCard);
      top.appendChild(tableCol);
      root.appendChild(top);
    }

    render();
    if (window.WIKI_STORE && typeof window.WIKI_STORE.subscribe === 'function') {
      window.WIKI_STORE.subscribe(render);
    }
    window.addEventListener('wiki:rolechange', render);
  }

  // ===== P99: Mạng lưới Cố vấn Chuyên gia (mentor-network.html) =====
  function initMentorNetwork() {
    var root = document.getElementById('mentor-app');
    if (!root) return;

    var REQ_KEY = 'kb_mentor_requests_v1';
    var mentors = (extraData().mentors && extraData().mentors.length) ? extraData().mentors : [];

    function render() {
      root.replaceChildren();
      var reqs = readJson(REQ_KEY, {});

      var hero = el('div', { className: 'bento-card p-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12' }, [
        el('div', { className: 'lg:col-span-4' }, [
          el('img', { src: '../assets/stitch/p_community_c_ng_ng_m_ng_tr_m_v_ng_cong_dong_biosphere_wiki_bscl/image_2.png', alt: 'Mạng lưới chuyên gia cố vấn ĐBSCL', className: 'w-full max-h-56 lg:h-full object-cover' })
        ]),
        el('div', { className: 'lg:col-span-8 p-lg flex flex-col justify-center gap-xs' }, [
          el('span', { className: 'ds-badge ds-badge--accent self-start', textContent: 'Ghép cặp hướng dẫn phân loại học & BR-06' }),
          el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Cố vấn Chuyên môn cho Sinh viên & Cộng tác viên Mới' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Chuyên gia hỗ trợ đọc khóa định loại, kiểm tra ảnh mẫu chuẩn và hướng dẫn quy trình 4 mắt (không thay thế quyết định kiểm duyệt độc lập).' })
        ])
      ]);
      root.appendChild(hero);

      var grid = el('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-md' });
      mentors.forEach(function (m) {
        var asked = !!reqs[m.id];
        grid.appendChild(el('article', { className: 'bento-card justify-between' }, [
          el('div', { className: 'flex flex-col gap-xs' }, [
            el('div', { className: 'flex items-center justify-between gap-xs' }, [
              el('span', { className: 'ds-badge', textContent: m.region }),
              el('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: m.slots })
            ]),
            el('h3', { className: 'font-headline text-title-lg text-on-surface', textContent: m.name }),
            el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Chuyên sâu: ' + m.field })
          ]),
          el('div', { className: 'pt-sm border-t border-outline flex items-center justify-between gap-xs' }, [
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-sm ' + (asked ? 'ds-btn-secondary' : ''),
              textContent: asked ? 'Đã gửi đề nghị ghép cặp' : 'Đăng ký ghép cặp cố vấn',
              onclick: function () {
                reqs[m.id] = !asked;
                writeJson(REQ_KEY, reqs);
                if (window.WIKI_STORE && reqs[m.id]) {
                  window.WIKI_STORE.pushNotification({ title: 'Đã gửi yêu cầu cố vấn tới ' + m.name, msg: 'Chuyên môn: ' + m.field, type: 'info' });
                }
                notify(reqs[m.id] ? 'Đã gửi đăng ký' : 'Đã rút đăng ký', m.name);
                render();
              }
            }),
            el('a', { href: 'peer-discussion.html', className: 'font-body text-label-sm text-primary-strong hover:underline', textContent: 'Thảo luận →' })
          ])
        ]));
      });
      root.appendChild(grid);
    }

    render();
  }

  // ===== P100: Báo cáo Tác động Thường niên (impact-report.html) =====
  function initImpactReport() {
    var root = document.getElementById('impact-app');
    if (!root) return;

    function buildBarChartSvg(bars) {
      var svg = svgEl('svg', { viewBox: '0 0 560 200', className: 'w-full h-auto', role: 'img', 'aria-label': 'Biểu đồ số lượng hồ sơ phân bố theo 4 nhóm sinh học ĐBSCL' });
      var maxVal = Math.max.apply(null, bars.map(function (b) { return b.val; }).concat([1]));
      bars.forEach(function (b, i) {
        var x = 40 + i * 130;
        var h = Math.round((b.val / maxVal) * 120);
        var y = 150 - h;
        svg.appendChild(svgEl('rect', { x: x, y: y, width: 72, height: h, rx: 8, fill: i === 0 ? '#0D6847' : (i === 1 ? '#188058' : '#52A882') }));
        var tVal = svgEl('text', { x: x + 36, y: y - 8, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '13', 'font-family': 'JetBrains Mono, monospace', 'font-weight': '600' });
        tVal.textContent = String(b.val);
        svg.appendChild(tVal);
        var tLbl = svgEl('text', { x: x + 36, y: 175, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '12', 'font-family': 'Be Vietnam Pro, sans-serif' });
        tLbl.textContent = b.label;
        svg.appendChild(tLbl);
      });
      return svg;
    }

    function render() {
      root.replaceChildren();
      var rep = extraData().impactReport || { year: 2026, pesticideReductionPct: '34%', openRecordsCount: 8994, schoolsReached: 28, stationsActive: 42, highlights: [] };
      var st = getStoreState();
      var liveApproved = st ? st.observations.filter(function (o) { return isApproved(o.status); }).length : 0;
      var livePoints = st ? st.achievements.points : 0;

      var toolbar = el('div', { className: 'no-print flex flex-wrap items-center justify-between gap-sm p-md rounded-xl bg-surface-card border border-outline' }, [
        el('span', { className: 'font-mono text-mono-sm text-primary-strong', textContent: 'EDITORIAL REPORT · SẴN SÀNG IN KHỔ A4' }),
        el('button', { type: 'button', className: 'ds-btn ds-btn-sm', textContent: 'In / Xuất PDF Báo cáo A4', onclick: function () { window.print(); } })
      ]);
      root.appendChild(toolbar);

      // Cover editorial block (ảnh sinh cảnh thực địa + huy hiệu logo gọn, sẵn sàng in A4)
      root.appendChild(el('article', { className: 'bento-card p-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch' }, [
        el('div', { className: 'lg:col-span-5' }, [
          el('img', { src: '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_2.png', alt: 'Toàn cảnh sinh thái Đồng bằng sông Cửu Long', className: 'w-full h-48 lg:h-full max-h-64 object-cover' })
        ]),
        el('div', { className: 'lg:col-span-7 p-lg flex flex-col justify-center gap-sm' }, [
          el('div', { className: 'flex items-center gap-sm' }, [
            el('img', { src: '../assets/logo-mark.png', alt: 'Biểu trưng Biosphere Wiki ĐBSCL', className: 'w-10 h-10 object-contain shrink-0' }),
            el('span', { className: 'ds-badge ds-badge--solid', textContent: 'Báo cáo Thường niên ' + rep.year })
          ]),
          el('h2', { className: 'font-headline text-headline-md lg:text-headline-lg text-on-surface', textContent: 'Tác động Tri thức Mở đối với Bảo tồn & IPM Vùng Châu thổ Cửu Long' }),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Tổng hợp dữ liệu kiểm chứng BR-02 và quy trình 4 mắt BR-06 qua 13 tỉnh thành và 7 Vườn Quốc gia / Khu Bảo tồn ĐBSCL.' })
        ])
      ]));

      // 4 KPI
      root.appendChild(el('div', { className: 'grid grid-cols-2 lg:grid-cols-4 gap-md' }, [
        el('div', { className: 'ds-kpi' }, [el('span', { className: 'ds-kpi-label', textContent: 'Giảm phun thuốc sớm (IPM)' }), el('span', { className: 'ds-kpi-val', textContent: rep.pesticideReductionPct })]),
        el('div', { className: 'ds-kpi' }, [el('span', { className: 'ds-kpi-label', textContent: 'Bản ghi xuất hiện mở' }), el('span', { className: 'ds-kpi-val', textContent: (rep.openRecordsCount + liveApproved).toLocaleString('vi-VN') })]),
        el('div', { className: 'ds-kpi' }, [el('span', { className: 'ds-kpi-label', textContent: 'Trạm & Nút Jetson hoạt động' }), el('span', { className: 'ds-kpi-val', textContent: String(rep.stationsActive) })]),
        el('div', { className: 'ds-kpi' }, [el('span', { className: 'ds-kpi-label', textContent: 'Điểm cộng đồng live' }), el('span', { className: 'ds-kpi-val', textContent: String(livePoints) })])
      ]));

      // Highlights + Biểu đồ SVG
      var body = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg' });
      var hl = el('section', { className: 'bento-card lg:col-span-5' }, [
        el('h3', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Điểm nhấn Nghiên cứu & Thực tiễn' })
      ]);
      var ul = el('ul', { className: 'ds-timeline' });
      (rep.highlights || []).forEach(function (h) {
        ul.appendChild(el('li', { className: 'ds-timeline-item font-body text-body-md text-on-surface', textContent: h }));
      });
      hl.appendChild(ul);

      var chartCard = el('section', { className: 'bento-card lg:col-span-7' }, [
        el('h3', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Cơ cấu Hồ sơ Sinh học Đã Duyệt (BR-02)' }),
        buildBarChartSvg([
          { label: 'Côn trùng', val: 1120 },
          { label: 'Thực vật', val: 580 },
          { label: 'Thiên địch', val: 210 },
          { label: 'Bệnh lý', val: 90 }
        ])
      ]);
      body.appendChild(hl);
      body.appendChild(chartCard);
      root.appendChild(body);
    }

    render();
    if (window.WIKI_STORE) window.WIKI_STORE.subscribe(render);
  }

  // ===== CẦU NỐI KHÉP KÍN WIKI_STORE CHO CÁC TRANG CŨ: contribute, review, image-review, feedback-queue, notifications =====
  function mountLiveWorkflowBridge() {
    if (!window.WIKI_STORE) return;
    var path = (location.pathname || '').replace(/\\/g, '/');
    var fname = path.split('/').pop() || '';

    // 1. contribute.html: ai-community.js đã hợp nhất trực tiếp #submit-obs vào WIKI_STORE -> không chèn thêm form thứ hai trùng lặp
    if (fname === 'contribute.html' && !document.getElementById('submit-obs')) {
      var mainC = document.querySelector('main');
      if (!mainC || document.getElementById('wiki-live-submit-panel')) return;
      var sec = el('section', { id: 'wiki-live-submit-panel', className: 'max-w-[min(1440px,96vw)] mx-auto px-4 sm:px-xl mt-lg' });
      var spPool = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];

      function renderContributeLive() {
        sec.replaceChildren();
        var st = getStoreState();
        var user = getUserProfile();
        var card = el('div', { className: 'bento-card flex flex-col gap-md border-primary' }, [
          el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
            el('div', null, [
              el('span', { className: 'ds-badge ds-badge--solid', textContent: 'Đồng bộ Live WIKI_STORE · BR-02 / BR-06' }),
              el('h2', { className: 'font-headline text-headline-md text-on-surface mt-xs', textContent: 'Gửi Quan sát Thực địa Trực tiếp vào Hàng đợi 4 Mắt' }),
              el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Tài khoản gửi hiện tại: ' + user.fullName + ' (' + user.userId + '). Sau khi gửi, bạn có thể sang review.html để kiểm chứng luật BR-06 (chặn tự duyệt) hoặc đổi sang Chuyên gia khác để duyệt!' })
            ]),
            el('a', { href: 'review.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Mở Kiểm duyệt 4 mắt →' })
          ])
        ]);

        var spSel = el('select', { className: 'ds-select', 'aria-label': 'Loài quan sát' });
        spPool.forEach(function (sp) { spSel.appendChild(el('option', { value: sp.id, textContent: sp.name + ' (' + sp.latin + ') · IUCN ' + sp.iucn })); });
        var provSel = el('select', { className: 'ds-select', 'aria-label': 'Tỉnh ĐBSCL' });
        (window.WIKI_PROVINCES || [{ name: 'An Giang' }, { name: 'Cần Thơ' }, { name: 'Đồng Tháp' }, { name: 'Cà Mau' }]).forEach(function (p) {
          provSel.appendChild(el('option', { value: p.name, textContent: p.name }));
        });
        var noteIn = el('input', { type: 'text', maxlength: 220, placeholder: 'Ghi chú thực địa, sinh cảnh, độ mặn hoặc mật độ...', className: 'ds-input' });

        card.appendChild(el('form', {
          className: 'grid grid-cols-1 md:grid-cols-4 gap-sm items-end',
          onsubmit: function (e) {
            e.preventDefault();
            var res = window.WIKI_STORE.submitObservation({ speciesId: spSel.value, province: provSel.value, notes: noteIn.value.trim(), asDraft: false });
            if (!res.ok) { notify('Không thể gửi (' + (res.code || 'RBAC') + ')', res.error, true); return; }
            noteIn.value = '';
            notify('Đã gửi vào hàng đợi Chờ duyệt vòng 1', res.observation.code + ' · Chờ chuyên gia khác duyệt 4 mắt.');
            renderContributeLive();
          }
        }, [spSel, provSel, noteIn, el('button', { type: 'submit', className: 'ds-btn', textContent: 'Nộp vào WIKI_STORE' })]));

        var pending = st.observations.filter(function (o) { return o.status === 'ChoDuyet1' || o.status === 'ChoDuyet2'; }).slice(0, 4);
        card.appendChild(el('p', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', textContent: 'Đang chờ thẩm định trong kho live: ' + pending.map(function (p) { return p.code + ' (' + p.speciesName + ' · ' + statusLabel(p.status) + ')'; }).join(' | ') }));
        sec.appendChild(card);
      }

      var cross = mainC.querySelector('[data-bento-crossnav]');
      if (cross) mainC.insertBefore(sec, cross);
      else mainC.appendChild(sec);
      renderContributeLive();
      window.WIKI_STORE.subscribe(renderContributeLive);
      window.addEventListener('wiki:rolechange', renderContributeLive);
    }

    // 2. image-review.html / feedback-queue.html: Bảng Kiểm duyệt 4 mắt sống ép BR-06 (review.html dùng Workbench hợp nhất trong admin-interactive.js)
    if ((fname === 'image-review.html' || fname === 'feedback-queue.html') || (fname === 'review.html' && !document.getElementById('review-workbench'))) {
      var mainR = document.querySelector('main');
      if (!mainR || document.getElementById('wiki-live-review-panel')) return;
      var secR = el('section', { id: 'wiki-live-review-panel', className: 'max-w-[min(1440px,96vw)] mx-auto px-4 sm:px-xl mt-lg' });

      function renderReviewLive() {
        secR.replaceChildren();
        var st = getStoreState();
        var user = getUserProfile();
        var role = getRole();
        var queue = st.observations.filter(function (o) { return o.status === 'ChoDuyet1' || o.status === 'ChoDuyet2' || o.status === 'Nhap'; });

        var card = el('div', { className: 'bento-card flex flex-col gap-md border-primary' }, [
          el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
            el('div', null, [
              el('span', { className: 'ds-badge ds-badge--solid', textContent: 'Hàng đợi Sống BR-06 · Chống tự duyệt' }),
              el('h2', { className: 'font-headline text-headline-md text-on-surface mt-xs', textContent: 'Thẩm định 4 mắt Liên trang (' + queue.length + ' hồ sơ chờ)' }),
              el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: 'Người duyệt hiện tại: ' + user.fullName + ' (' + user.userId + '). Nếu trùng người nộp hoặc trùng người duyệt vòng 1, nút duyệt bị khóa cứng bởi BR-06. Khi qua vòng 2 → xuất bản Đã duyệt & cộng +10đ vào Sổ cái!' })
            ]),
            el('a', { href: 'achievements.html', className: 'ds-btn ds-btn-secondary ds-btn-sm', textContent: 'Xem Sổ cái điểm (' + st.achievements.points + 'đ) →' })
          ])
        ]);

        if (!queue.length) {
          card.appendChild(el('div', { className: 'ds-empty', textContent: 'Tất cả quan sát đã được duyệt! Bạn có thể gửi thêm ở contribute.html hoặc Reset dữ liệu mẫu ở Role Dock.' }));
        } else {
          var list = el('div', { className: 'flex flex-col gap-sm' });
          queue.forEach(function (obs) {
            var isSelf = obs.submittedBy === user.userId;
            var isSameR1 = obs.status === 'ChoDuyet2' && obs.reviewer1Id === user.userId;
            var blocked = isSelf || isSameR1;
            var canRole = role === 'expert' || role === 'admin' || role === 'director';
            list.appendChild(el('div', { className: 'p-md rounded-lg bg-surface border border-outline flex flex-col md:flex-row md:items-center justify-between gap-md' }, [
              el('div', { className: 'flex flex-col gap-1 min-w-0' }, [
                el('div', { className: 'flex flex-wrap items-center gap-xs' }, [
                  el('span', { className: 'ds-badge ds-badge--mono', textContent: obs.code }),
                  el('span', { className: 'ds-badge ds-badge--accent', textContent: statusLabel(obs.status) }),
                  el('strong', { className: 'font-body text-title-md text-on-surface', textContent: obs.speciesName + ' · ' + obs.province })
                ]),
                el('p', { className: 'font-body text-label-sm text-on-surface-muted', textContent: 'Người gửi: ' + obs.submittedByName + ' (' + obs.submittedBy + ')' + (obs.reviewer1 ? (' · Mắt 1: ' + obs.reviewer1) : '') }),
                obs.notes ? el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: obs.notes }) : null
              ]),
              el('div', { className: 'flex flex-wrap items-center gap-xs shrink-0' }, [
                el('button', {
                  type: 'button',
                  disabled: !canRole || blocked,
                  className: 'ds-btn ds-btn-sm ' + (blocked ? 'opacity-50' : ''),
                  textContent: blocked ? 'Khóa tự duyệt (BR-06)' : (obs.status === 'ChoDuyet2' ? 'Duyệt vòng 2 → Công bố (+10đ)' : 'Duyệt vòng 1'),
                  onclick: function () {
                    var res = window.WIKI_STORE.reviewObservation(obs.id, { approve: true });
                    if (!res.ok) { notify('Bị chặn (' + res.code + ')', res.error, true); return; }
                    notify('Thẩm định thành công', res.observation.code + ' → ' + statusLabel(res.observation.status));
                    renderReviewLive();
                  }
                }),
                el('button', {
                  type: 'button',
                  disabled: !canRole || isSelf,
                  className: 'ds-btn ds-btn-ghost ds-btn-sm',
                  textContent: 'Trả lại',
                  onclick: function () {
                    var res = window.WIKI_STORE.reviewObservation(obs.id, { approve: false, note: 'Cần bổ sung ảnh cận cảnh rõ hơn.' });
                    if (!res.ok) { notify('Bị chặn', res.error, true); return; }
                    notify('Đã trả lại hồ sơ', res.observation.code, true);
                    renderReviewLive();
                  }
                })
              ])
            ]));
          });
          card.appendChild(list);
        }
        secR.appendChild(card);
      }

      var crossR = mainR.querySelector('[data-bento-crossnav]');
      if (crossR) mainR.insertBefore(secR, crossR);
      else mainR.appendChild(secR);
      renderReviewLive();
      window.WIKI_STORE.subscribe(renderReviewLive);
      window.addEventListener('wiki:rolechange', renderReviewLive);
    }

    // 3. notifications.html: Đồng bộ feed thông báo khi trang chưa có #notif-list chính
    if (fname === 'notifications.html' && !document.getElementById('notif-list')) {
      var mainN = document.querySelector('main');
      if (!mainN || document.getElementById('wiki-live-notif-panel')) return;
      var secN = el('section', { id: 'wiki-live-notif-panel', className: 'max-w-[min(1440px,96vw)] mx-auto px-4 sm:px-xl mt-lg' });

      function renderNotifLive() {
        secN.replaceChildren();
        var st = getStoreState();
        var list = st.notifications || [];
        var card = el('div', { className: 'bento-card flex flex-col gap-md' }, [
          el('div', { className: 'flex flex-wrap items-center justify-between gap-sm' }, [
            el('h2', { className: 'font-headline text-headline-md text-on-surface', textContent: 'Thông báo Thời gian thực từ WIKI_STORE (' + list.filter(function (n) { return !n.read; }).length + ' chưa đọc)' }),
            el('button', {
              type: 'button',
              className: 'ds-btn ds-btn-secondary ds-btn-sm',
              textContent: 'Đánh dấu đã đọc tất cả',
              onclick: function () { window.WIKI_STORE.markNotificationRead(); renderNotifLive(); }
            })
          ])
        ]);
        var ul = el('ul', { className: 'flex flex-col gap-xs' });
        list.slice(0, 8).forEach(function (n) {
          ul.appendChild(el('li', { className: 'p-sm rounded-lg border flex flex-wrap items-center justify-between gap-sm ' + (n.read ? 'border-outline bg-surface' : 'border-primary bg-primary/10') }, [
            el('div', null, [
              el('strong', { className: 'font-body text-title-md text-on-surface', textContent: n.title }),
              el('p', { className: 'font-body text-body-md text-on-surface-muted', textContent: n.msg })
            ]),
            el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', textContent: n.at })
          ]));
        });
        card.appendChild(ul);
        secN.appendChild(card);
      }

      var crossN = mainN.querySelector('[data-bento-crossnav]');
      if (crossN) mainN.insertBefore(secN, crossN);
      else mainN.appendChild(secN);
      renderNotifLive();
      window.WIKI_STORE.subscribe(renderNotifLive);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var main = document.querySelector('main[data-community-extra]');
    if (main) {
      var p = main.dataset.communityExtra;
      if (p === 'citizen-missions') initCitizenMissions();
      else if (p === 'field-expeditions') initFieldExpeditions();
      else if (p === 'peer-discussion') initPeerDiscussion();
      else if (p === 'research-grants') initResearchGrants();
      else if (p === 'farmer-portal') initFarmerPortal();
      else if (p === 'school-curriculum') initSchoolCurriculum();
      else if (p === 'leaderboard-seasons') initLeaderboardSeasons();
      else if (p === 'specimen-exchange') initSpecimenExchange();
      else if (p === 'mentor-network') initMentorNetwork();
      else if (p === 'impact-report') initImpactReport();
    }
    mountLiveWorkflowBridge();
  });
})();
