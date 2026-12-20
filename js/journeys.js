// P104–P113. Only demo data and local preferences, no remote registrations.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('j-content');
  if (!root) return;
  const page = location.pathname.split('/').pop().replace('.html', '');
  const query = new URLSearchParams(location.search);
  const id = query.get('id');
  const species = window.WIKI_SPECIES;

  const safeUrl = url => {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.safeUrl === 'function') {
      return window.WIKI_DOM.safeUrl(url);
    }
    const raw = String(url ?? '').trim().replace(/[\u0000-\u001f\u007f]/g, '');
    if (!raw || /^(javascript|data|vbscript):/i.test(raw)) return '';
    return raw;
  };

  const el = (tag, props, children) => {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.el === 'function') {
      return window.WIKI_DOM.el(tag, props, children);
    }
    const node = document.createElement(tag);
    if (props && typeof props === 'object') {
      for (const [k, v] of Object.entries(props)) {
        if (v === undefined || v === null || v === false || k.toLowerCase().includes('html')) continue;
        if (k === 'className') node.className = String(v);
        else if (k === 'textContent') node.textContent = String(v);
        else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden' || k === 'readOnly') {
          node[k] = v;
          if ((k === 'disabled' || k === 'hidden' || k === 'readOnly') && v === true) node.setAttribute(k.toLowerCase(), '');
        } else if (k === 'dataset' && typeof v === 'object') {
          for (const [dk, dv] of Object.entries(v)) {
            if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
          }
        } else if (k === 'style' && typeof v === 'object') {
          Object.assign(node.style, v);
        } else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'href' || k === 'src') {
          const ok = safeUrl(v);
          if (ok) node.setAttribute(k, ok);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    const append = ch => {
      if (ch === undefined || ch === null || ch === false) return;
      if (Array.isArray(ch)) ch.forEach(append);
      else if (typeof ch === 'string' || typeof ch === 'number') node.appendChild(document.createTextNode(String(ch)));
      else if (typeof ch === 'object' && typeof ch.nodeType === 'number') node.appendChild(ch);
    };
    append(children);
    return node;
  };

  const link = (url, labelText, secondary = false) =>
    el('a', { className: 'ds-btn' + (secondary ? ' ds-btn-secondary' : ''), href: url }, labelText);

  const msg = text => { $('j-alert').textContent = text; };
  const title = (name, info) => {
    $('j-title').textContent = name;
    $('j-lead').textContent = info;
    document.title = name + ' · Biosphere Wiki ĐBSCL';
  };
  const localOnly = 'Bộ nhớ bị chặn hoặc đã đầy. Thay đổi chỉ có hiệu lực khi trang này đang mở.';
  function read(key, fallback) {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      if (stored && typeof stored === 'object' && Array.isArray(stored) === Array.isArray(fallback)) return stored;
    } catch (_) { msg(localOnly); }
    return fallback;
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { msg(localOnly); return false; }
  }
  const events = [
    {id:'ev-tram-chim', place:'Đồng Tháp', date:'2026-12-28', time:'06:30', expert:'EX-03',
      name:'Mùa chim di cư ở Tràm Chim', steps:['Gặp nhóm tại cổng vườn quốc gia', 'Quan sát chim từ tuyến tham quan', 'Đối chiếu ảnh và tổng hợp ghi nhận']},
    {id:'ev-ipm-ag', place:'An Giang', date:'2027-01-05', time:'08:00', expert:'EX-02',
      name:'Định loại rầy và thiên địch', steps:['Tập trung tại trạm Tứ giác Long Xuyên', 'Đối chiếu đặc điểm qua kính lúp', 'Tra cứu và thảo luận kết quả']},
    {id:'ev-ca-mau', place:'Cà Mau', date:'2027-01-18', time:'07:00', expert:'EX-06',
      name:'Rừng ngập mặn Đất Mũi', steps:['Gặp hướng dẫn viên tại Vườn quốc gia Mũi Cà Mau', 'Quan sát rễ cây ven cửa sông', 'Đọc ảnh và phân loại sinh cảnh']}
  ];
  function photo(i) {
    return el('img', {
      className: 'j-cover',
      alt: '',
      src: '../assets/stitch/p_events_s_ki_n_bioblitz_th_c_a_su_kien_biosphere_wiki_bscl/image_' + (2 + i) + '.png'
    });
  }
  const dateText = date => String(date).split('-').reverse().join('/');
  const tasks = [
    'Xác nhận điểm hẹn và quyền vào khu khảo sát',
    'Kiểm tra thời tiết và phương tiện di chuyển',
    'Chuẩn bị nước uống và trang phục phù hợp',
    'Sạc pin và kiểm tra bộ nhớ máy ảnh',
    'Tải tài liệu định danh về thiết bị',
    'Ghi lại thời gian, sinh cảnh và ảnh quan sát',
    'Thu dọn đồ dùng và kiểm tra nhật ký'
  ];
  const tripsKey = 'kb_field_trips_v1';
  const trips = read(tripsKey, events.map(e => ({...e, note:e.steps[1], checked:[]})));
  const current = trips.find(t => t.id === id);
  const cover = place => {
    const eventIndex = events.findIndex(e => e.place === place);
    const related = species.find(s => s.group === 'plant' && s.provinces.includes(place));
    return eventIndex < 0 && related
      ? el('img', { className: 'j-cover', alt: related.name, src: '../' + related.image })
      : photo(Math.max(0, eventIndex));
  };
  const meterNodes = (n, max, label) => [
    el('span', null, `${n}/${max} ${label}`),
    el('progress', { 'aria-label': label, value: String(n), max: String(max) })
  ];
  function tripList() {
    const nodes = trips.slice().sort((a,b) => a.date.localeCompare(b.date)).map(t =>
      el('article', { className: 'j-flow' }, [
        cover(t.place),
        el('div', { className: 'j-stack' }, [
          el('p', { className: 'next-kicker' }, dateText(t.date) + ' · ' + t.place),
          el('h2', null, t.name),
          ...meterNodes(t.checked.length, tasks.length, 'việc đã xong'),
          el('div', { className: 'next-row' }, [
            link('field-checklist.html?id=' + encodeURIComponent(t.id), 'Mở danh sách'),
            link('trip-planner.html?id=' + encodeURIComponent(t.id), 'Sửa lịch', true)
          ])
        ])
      ])
    );
    root.replaceChildren(...nodes);
  }
  function planner() {
    const form = $('trip-form');
    const inputs = form.elements;
    inputs.place.replaceChildren(...WIKI_PROVINCES.map(p => new Option(p.name,p.name)));
    if (current) {
      inputs.title.value = current.name;
      inputs.date.value = current.date;
      inputs.place.value = current.place;
      inputs.note.value = current.note;
    } else {
      const now = new Date();
      inputs.date.value = new Date(now.getTime() - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    }
    inputs.place.onchange = () => {
      const p = WIKI_PROVINCES.find(x => x.name === inputs.place.value);
      const related = species.filter(s => s.provinces.includes(p.name)).slice(0,3);
      $('j-destination').replaceChildren(
        cover(p.name),
        el('p', { className: 'next-kicker' }, 'Gợi ý sinh cảnh · ' + p.name),
        el('h2', null, p.ecosystem),
        el('div', { className: 'next-row' }, related.map(s => link('species.html?id=' + encodeURIComponent(s.id), s.name, true)))
      );
    };
    inputs.place.onchange();
    form.onsubmit = event => {
      event.preventDefault();
      const trip = current || {id:'trip-'+Date.now(), checked:[]};
      Object.assign(trip, {name:inputs.title.value.trim(), place:inputs.place.value, date:inputs.date.value, note:inputs.note.value.trim()});
      if (!trips.includes(trip)) trips.push(trip);
      if (save(tripsKey, trips)) location.href = 'field-checklist.html?id='+encodeURIComponent(trip.id);
      else checklist(trip);
    };
  }
  function checklist(t) {
    if (!t) { msg('Không tìm thấy chuyến đi trên thiết bị.'); return; }
    title(t.name, dateText(t.date)+' · '+t.place);
    const progressEl = el('div', { className: 'j-stack', 'aria-live': 'polite', id: 'j-progress' });
    const checks = tasks.map((task, i) =>
      el('label', { className: 'j-check' }, [
        el('input', { type: 'checkbox', value: String(i), checked: t.checked.includes(i) }),
        task
      ])
    );
    root.replaceChildren(
      el('div', { className: 'j-pair' }, [
        el('section', { className: 'ds-card' }, [progressEl, ...checks]),
        el('aside', { className: 'j-stack' }, [
          cover(t.place),
          el('h2', null, 'Ghi chú'),
          el('p', null, t.note || 'Chưa có ghi chú.'),
          el('div', { className: 'next-row' }, [
            link('trip-planner.html?id=' + encodeURIComponent(t.id), 'Sửa lịch', true),
            link('observations.html', 'Nhật ký quan sát')
          ])
        ])
      ])
    );
    const render = () => { $('j-progress').replaceChildren(...meterNodes(t.checked.length, tasks.length, 'việc đã xong')); };
    render();
    root.onchange = () => {
      t.checked = Array.from(root.querySelectorAll('input:checked'), node => Number(node.value));
      render();
      save(tripsKey,trips);
    };
    if ($('j-print')) $('j-print').onclick = () => window.print();
  }
  const practiceKey = 'kb_practice_v1';
  const memory = read(practiceKey, {});
  const bank = window.WIKI_QUIZ_BANK;
  const decks = [
    {id:'species', name:'Nhận biết các loài', cards:['Q001','Q030','Q308','Q412']},
    {id:'habitat', name:'Sinh cảnh và bảo tồn', cards:['Q204','Q515','Q905']},
    {id:'data', name:'Đọc dữ liệu khoa học', cards:['Q102','Q620','Q702','Q811']}
  ];
  const retry = bank.filter(q => memory[q.id] === false);
  const known = bank.filter(q => memory[q.id] === true).length;
  function paths() {
    const nodes = decks.map((deck, i) =>
      el('article', { className: 'j-flow' }, [
        photo([1,2,0][i]),
        el('div', { className: 'j-stack' }, [
          el('p', { className: 'next-kicker' }, 'Chủ đề 0' + (i + 1)),
          el('h2', null, deck.name),
          ...meterNodes(deck.cards.filter(k => memory[k]).length, deck.cards.length, 'thẻ đã nhớ'),
          link('flashcards.html?id=' + encodeURIComponent(deck.id), deck.cards.some(k => k in memory) ? 'Luyện tiếp' : 'Bắt đầu')
        ])
      ])
    );
    root.replaceChildren(...nodes);
  }
  function flashcards() {
    const deck = decks.find(d => d.id === id) || decks[0];
    const reviewMode = id === 'review';
    const batch = reviewMode ? retry : deck.cards.map(k => bank.find(q => q.id === k));
    if (!batch.length) { review(); return; }
    const cards = batch.filter(q => !memory[q.id]);
    if (!cards.length) cards.push(...batch);
    let index = 0;
    const render = () => {
      const q = cards[index];
      if (!q) {
        const heading = el('h2', { tabindex: '-1' }, `Đã xem hết ${cards.length} thẻ`);
        root.replaceChildren(
          el('section', { className: 'ds-card j-stack j-quiz' }, [
            heading,
            el('p', null, `Bạn nhớ ${cards.filter(c => memory[c.id]).length} thẻ trong lượt này.`),
            el('div', { className: 'next-row' }, [
              link('practice-review.html', 'Xem kết quả'),
              link('learning-paths.html', 'Chọn chủ đề', true)
            ])
          ])
        );
        heading.focus();
        return;
      }
      const heading = el('h2', { tabindex: '-1' }, q.question);
      const optionsBox = el('div', { id: 'j-options', className: 'j-stack' },
        q.options.map((option, i) => el('button', { className: 'ds-btn ds-btn-secondary', dataset: { option: String(i) } }, option))
      );
      const turnBtn = el('button', { className: 'ds-btn ds-btn-ghost', id: 'j-turn' }, 'Lật thẻ');
      const verdictEl = el('p', { id: 'j-verdict', className: 'next-kicker' });
      const noteEl = el('div', { className: 'j-note', tabindex: '-1' }, [
        verdictEl,
        el('strong', null, q.options[q.answerIndex]),
        el('p', null, q.explanation)
      ]);
      const knownBtn = el('button', { className: 'ds-btn', id: 'j-known' }, 'Đã nhớ');
      const retryBtn = el('button', { className: 'ds-btn ds-btn-secondary', id: 'j-retry' }, 'Cần ôn lại');
      const markRow = el('div', { className: 'next-row', id: 'j-mark' }, [knownBtn, retryBtn]);
      const answerBox = el('div', { id: 'j-answer', hidden: true, className: 'j-stack' }, [noteEl, markRow]);

      root.replaceChildren(
        el('section', { className: 'ds-card j-stack j-quiz' }, [
          el('p', { className: 'next-kicker' }, `${reviewMode ? 'Ôn lại' : deck.name} · Thẻ ${index + 1}/${cards.length}`),
          heading,
          el('p', null, q.difficulty),
          optionsBox,
          turnBtn,
          answerBox
        ])
      );
      if (index) heading.focus();
      turnBtn.onclick = () => {
        optionsBox.hidden = true;
        turnBtn.hidden = true;
        answerBox.hidden = false;
        noteEl.focus();
      };
      const record = result => { memory[q.id] = result; save(practiceKey,memory); };
      const advance = () => { index++; render(); };
      const mark = result => { record(result); advance(); };
      optionsBox.onclick = e => {
        const option = e.target.dataset.option;
        if (option === undefined) return;
        const correct = Number(option) === q.answerIndex;
        record(correct);
        verdictEl.textContent = correct ? 'Chính xác' : 'Chưa đúng · Đã thêm vào phần ôn lại';
        const advBtn = el('button', { className: 'ds-btn', id: 'j-advance' }, 'Tiếp tục');
        advBtn.onclick = advance;
        markRow.replaceChildren(advBtn);
        turnBtn.click();
      };
      knownBtn.onclick = () => mark(true);
      retryBtn.onclick = () => mark(false);
    };
    render();
  }
  function review() {
    const retryNodes = retry.length
      ? retry.map(q => el('details', { className: 'j-item' }, [el('summary', null, q.question), el('p', null, q.explanation)]))
      : [el('p', null, 'Không có thẻ cần ôn. Thử thêm chủ đề mới để củng cố kiến thức.')];
    root.replaceChildren(
      el('div', { className: 'j-pair' }, [
        el('section', { className: 'ds-card j-stack' }, [
          el('h2', null, `Cần ôn lại · ${retry.length}`),
          ...retryNodes,
          retry.length ? link('flashcards.html?id=review', 'Ôn các thẻ này') : link('learning-paths.html', 'Chọn chủ đề')
        ]),
        el('aside', { className: 'j-stack' }, [
          el('p', { className: 'next-kicker' }, 'Thẻ đã nhớ'),
          el('p', { className: 'j-metric' }, `${known}/${bank.length}`),
          el('p', null, `${bank.length - known - retry.length} thẻ chưa xem`),
          link('quiz-1000.html', 'Làm bài trắc nghiệm', true)
        ])
      ])
    );
  }

  function collection() {
    const key = 'kb_saved_species_v1';
    const ids = read(key,['ray-nau','nhen-soi','sen-hong','duoc-doi']);
    let items;
    const render = () => {
      items = ids.map(k => species.find(s => s.id === k)).filter(Boolean);
      if ($('j-sort').value === 'name') items.sort((a,b) => a.name.localeCompare(b.name,'vi'));
      if ($('j-sort').value === 'records') items.sort((a,b) => b.records-a.records);
      const choices = species.filter(s => !ids.includes(s.id));
      $('j-species').replaceChildren(...choices.map(s => new Option(s.name,s.id)));
      $('j-add').disabled = $('j-species').disabled = !choices.length;
      $('j-export').disabled = !items.length;
      const nodes = items.length
        ? items.map(s => el('article', { className: 'next-row j-item' }, [
            el('img', { alt: '', src: '../' + s.image }),
            el('div', { style: { flex: '1 1 200px' } }, [
              el('h2', null, s.name),
              el('i', null, s.latin)
            ]),
            el('span', null, `${s.records.toLocaleString('vi')} ghi nhận`),
            link('species.html?id=' + encodeURIComponent(s.id), 'Xem hồ sơ', true),
            el('button', {
              className: 'ds-btn ds-btn-ghost',
              dataset: { remove: s.id },
              'aria-label': 'Bỏ lưu ' + s.name
            }, 'Bỏ lưu')
          ]))
        : [el('p', { className: 'j-note' }, 'Chưa có loài nào. Chọn một loài ở trên để bắt đầu.')];
      root.replaceChildren(...nodes);
    };
    $('j-sort').onchange = render;
    $('j-add').onclick = () => {
      ids.push($('j-species').value);
      if (save(key,ids)) msg('Đã thêm loài vào bộ sưu tập.');
      render();
    };
    root.onclick = e => {
      const k = e.target.dataset.remove;
      if (k && ids.includes(k) && confirm('Bỏ loài này khỏi bộ sưu tập?')) {
        ids.splice(ids.indexOf(k),1);
        save(key,ids);
        render();
      }
    };
    $('j-export').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(items.map(({id,code,name,latin}) => ({id,code,name,latin})),null,2)],{type:'application/json'}));
      a.download = 'loai-da-luu.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href),1000);
    };
    render();
  }
  function searches() {
    const key = 'kb_saved_searches_v1';
    const list = read(key, WIKI_COLLECTIONS_DEFAULTS.defaultSavedSearches.slice());
    const render = () => {
      const nodes = list.length
        ? list.map((s, i) => {
            const params = new URLSearchParams(s.params || {q:s.query || '',order:s.order || '',group:s.group || '',habitat:s.habitat || ''});
            return el('article', { className: 'next-row j-item' }, [
              el('div', null, [
                el('h2', null, s.name),
                el('p', null, [...params.values()].filter(Boolean).join(' · ') || 'Tất cả loài')
              ]),
              link('advanced-search.html?' + params, 'Tìm lại'),
              el('button', { className: 'ds-btn ds-btn-secondary', dataset: { edit: String(i) } }, 'Đổi tên'),
              el('button', { className: 'ds-btn ds-btn-ghost', dataset: { delete: String(i) } }, 'Xóa')
            ]);
          })
        : [el('p', { className: 'j-note' }, 'Bạn chưa lưu tìm kiếm nào. Dùng tìm kiếm nâng cao để tạo bộ lọc.')];
      root.replaceChildren(...nodes);
    };
    root.onclick = e => {
      const {edit, delete:remove} = e.target.dataset;
      if (edit !== undefined) {
        const name = prompt('Tên bộ lọc', list[edit].name)?.trim();
        if (!name) return;
        list[edit].name = name.slice(0,120);
      } else if (remove !== undefined && confirm('Xóa tìm kiếm đã lưu?')) list.splice(remove,1);
      else return;
      save(key,list);
      render();
    };
    render();
  }
  function eventDetail() {
    const event = events.find(e => e.id === id) || events[0];
    const index = events.indexOf(event);
    const key = 'wiki_events_reg_v1';
    const reg = read(key,{});
    title(event.name, [dateText(event.date),event.time,event.place].join(' · '));
    const regBtn = el('button', { id: 'j-register', className: 'ds-btn' });
    root.replaceChildren(
      el('div', { className: 'j-pair' }, [
        el('div', { className: 'j-stack' }, [
          photo(index),
          el('div', { className: 'next-row' }, events.map(e => link('event-detail.html?id=' + encodeURIComponent(e.id), e.place, e !== event)))
        ]),
        el('section', { className: 'j-stack' }, [
          el('h2', null, 'Lịch trình'),
          el('ol', null, event.steps.map((s, i) =>
            el('li', { className: 'j-item' }, [
              el('span', { className: 'next-kicker' }, `0${i + 1} · `),
              s
            ])
          )),
          el('p', null, 'Đăng ký mô phỏng, chỉ lưu trên thiết bị.'),
          el('div', { className: 'next-row' }, [
            regBtn,
            link('trip-planner.html?id=' + encodeURIComponent(event.id), 'Lên kế hoạch', true)
          ]),
          link('expert-profile.html?id=' + encodeURIComponent(event.expert), 'Chuyên gia trong vùng', true)
        ])
      ])
    );
    const update = () => {
      regBtn.textContent = reg[event.id] ? (index === 2 ? 'Hủy nhắc lịch' : 'Hủy đăng ký') :
        (index === 2 ? 'Nhắc lịch cho tôi' : 'Đăng ký tham gia');
    };
    update();
    regBtn.onclick = () => {
      if (reg[event.id] && !confirm('Hủy lựa chọn cho sự kiện này?')) return;
      reg[event.id] = !reg[event.id];
      if (save(key, reg)) msg(reg[event.id] ? (index === 2 ? 'Đã lưu nhắc lịch mô phỏng.' : 'Đã đăng ký tham gia.') : 'Đã hủy.');
      update();
    };
  }
  function expert() {
    const people = window.WIKI_EXPERTS;
    const person = people.find(p => p.id === id) || people[0];
    const index = people.indexOf(person);
    const select = $('j-expert');
    select.replaceChildren(...people.map(p => new Option(p.name,p.id)));
    select.value = person.id;
    select.onchange = () => { location.href = 'expert-profile.html?id='+encodeURIComponent(select.value); };
    title(person.name,person.unit);
    const related = [
      [['habitat','Sinh cảnh đất ngập nước'],['plants','Thực vật đồng bằng']],
      [['species?id=nhen-soi','Nhện sói trên đồng lúa'],['ecology-web','Mạng sinh thái']],
      [['knowledge-graph','Đồ thị tri thức'],['dataset-builder','Dữ liệu Darwin Core']],
      [['diseases','Bệnh trên cây'],['season','Lịch sinh học']],
      [['species?id=sau-cuon-la','Sâu cuốn lá nhỏ'],['taxonomy','Cây phân loại']],
      [['species?id=duoc-doi','Đước đôi'],['habitat','Sinh cảnh rừng ngập mặn']]
    ][index] || [];
    root.replaceChildren(
      el('div', { className: 'j-pair' }, [
        el('section', { className: 'ds-card j-stack' }, [
          el('p', { className: 'next-kicker' }, 'Chuyên môn'),
          el('h2', null, person.specialty),
          el('p', null, person.station + ' · ' + person.province),
          el('p', { className: 'j-metric' }, String(person.verifiedCount)),
          el('p', null, 'Ghi nhận đã xác minh · Hồ sơ minh họa')
        ]),
        el('aside', { className: 'j-stack' }, [
          el('h2', null, 'Chủ đề liên quan'),
          ...related.map(([route, name]) => link(route.replace(/^([^?]+)/, '$1.html'), name, true)),
          link('stations.html', 'Xem mạng lưới trạm')
        ])
      ])
    );
  }
  const init = {'field-trips':tripList,'trip-planner':planner,'field-checklist':() => checklist(id ? current : trips[0]),
    'learning-paths':paths, flashcards, 'practice-review':review, 'collection-detail':collection,
    'saved-searches':searches, 'event-detail':eventDetail,'expert-profile':expert};
  if (Object.hasOwn(init,page)) init[page]();
})();
