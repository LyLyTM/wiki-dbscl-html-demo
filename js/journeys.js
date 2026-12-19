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
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const link = (url, title, secondary = false) =>
    `<a class="ds-btn${secondary ? ' ds-btn-secondary' : ''}" href="${esc(url)}">${esc(title)}</a>`;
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
    return `<img class="j-cover" alt="" src="../assets/stitch/p_events_s_ki_n_bioblitz_th_c_a_su_kien_biosphere_wiki_bscl/image_${2+i}.png">`;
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
      ? `<img class="j-cover" alt="${esc(related.name)}" src="../${esc(related.image)}">`
      : photo(Math.max(0, eventIndex));
  };
  const meter = (n, max, label) =>
    `<span>${n}/${max} ${esc(label)}</span><progress aria-label="${esc(label)}" value="${n}" max="${max}"></progress>`;
  function tripList() {
    root.innerHTML = trips.slice().sort((a,b) => a.date.localeCompare(b.date)).map(t =>
      `<article class="j-flow">${cover(t.place)}
        <div class="j-stack"><p class="next-kicker">${esc(dateText(t.date))} · ${esc(t.place)}</p>
        <h2>${esc(t.name)}</h2>${meter(t.checked.length, tasks.length, 'việc đã xong')}
        <div class="next-row">${link('field-checklist.html?id='+encodeURIComponent(t.id),'Mở danh sách')}
          ${link('trip-planner.html?id='+encodeURIComponent(t.id),'Sửa lịch',true)}</div></div></article>`).join('');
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
      $('j-destination').innerHTML = `${cover(p.name)}<p class="next-kicker">Gợi ý sinh cảnh · ${esc(p.name)}</p>
        <h2>${esc(p.ecosystem)}</h2><div class="next-row">${related.map(s => link('species.html?id='+encodeURIComponent(s.id),s.name,true)).join('')}</div>`;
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
    root.innerHTML = `<div class="j-pair"><section class="ds-card"><div class="j-stack" aria-live="polite" id="j-progress"></div>
      ${tasks.map((task,i) => `<label class="j-check"><input type="checkbox" value="${i}" ${t.checked.includes(i) ? 'checked' : ''}>${esc(task)}</label>`).join('')}
      </section><aside class="j-stack">${cover(t.place)}<h2>Ghi chú</h2><p>${esc(t.note || 'Chưa có ghi chú.')}</p>
      <div class="next-row">${link('trip-planner.html?id='+encodeURIComponent(t.id),'Sửa lịch',true)}
        ${link('observations.html','Nhật ký quan sát')}</div></aside></div>`;
    const render = () => { $('j-progress').innerHTML = meter(t.checked.length,tasks.length,'việc đã xong'); };
    render();
    root.onchange = () => {
      t.checked = Array.from(root.querySelectorAll('input:checked'), el => Number(el.value));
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
    root.innerHTML = decks.map((deck, i) =>
      `<article class="j-flow">${photo([1,2,0][i])}
        <div class="j-stack"><p class="next-kicker">Chủ đề 0${i+1}</p>
        <h2>${esc(deck.name)}</h2>${meter(deck.cards.filter(k => memory[k]).length, deck.cards.length,'thẻ đã nhớ')}
        ${link('flashcards.html?id='+encodeURIComponent(deck.id),deck.cards.some(k => k in memory) ? 'Luyện tiếp' : 'Bắt đầu')}</div></article>`).join('');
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
        root.innerHTML = `<section class="ds-card j-stack j-quiz"><h2 tabindex="-1">Đã xem hết ${cards.length} thẻ</h2>
          <p>Bạn nhớ ${cards.filter(c => memory[c.id]).length} thẻ trong lượt này.</p>
          <div class="next-row">${link('practice-review.html','Xem kết quả')}${link('learning-paths.html','Chọn chủ đề',true)}</div></section>`;
        root.querySelector('h2').focus();
        return;
      }
      root.innerHTML = `<section class="ds-card j-stack j-quiz">
        <p class="next-kicker">${reviewMode ? 'Ôn lại' : deck.name} · Thẻ ${index+1}/${cards.length}</p>
        <h2 tabindex="-1">${esc(q.question)}</h2><p>${esc(q.difficulty)}</p>
        <div id="j-options" class="j-stack">
          ${q.options.map((option,i) => `<button class="ds-btn ds-btn-secondary" data-option="${i}">${esc(option)}</button>`).join('')}
        </div>
        <button class="ds-btn ds-btn-ghost" id="j-turn">Lật thẻ</button>
        <div id="j-answer" hidden class="j-stack">
          <div class="j-note" tabindex="-1"><p id="j-verdict" class="next-kicker"></p><strong>${esc(q.options[q.answerIndex])}</strong><p>${esc(q.explanation)}</p></div>
          <div class="next-row" id="j-mark"><button class="ds-btn" id="j-known">Đã nhớ</button>
          <button class="ds-btn ds-btn-secondary" id="j-retry">Cần ôn lại</button></div>
        </div></section>`;
      if (index) root.querySelector('h2').focus();
      $('j-turn').onclick = () => {
        $('j-options').hidden = true;
        $('j-turn').hidden = true;
        $('j-answer').hidden = false;
        root.querySelector('.j-note').focus();
      };
      const record = result => { memory[q.id] = result; save(practiceKey,memory); };
      const advance = () => { index++; render(); };
      const mark = result => { record(result); advance(); };
      $('j-options').onclick = e => {
        const option = e.target.dataset.option;
        if (option === undefined) return;
        const correct = Number(option) === q.answerIndex;
        record(correct);
        $('j-verdict').textContent = correct ? 'Chính xác' : 'Chưa đúng · Đã thêm vào phần ôn lại';
        $('j-mark').innerHTML = '<button class="ds-btn" id="j-advance">Tiếp tục</button>';
        $('j-advance').onclick = advance;
        $('j-turn').click();
      };
      $('j-known').onclick = () => mark(true);
      $('j-retry').onclick = () => mark(false);
    };
    render();
  }
  function review() {
    root.innerHTML = `<div class="j-pair"><section class="ds-card j-stack">
      <h2>Cần ôn lại · ${retry.length}</h2>
      ${retry.map(q => `<details class="j-item"><summary>${esc(q.question)}</summary><p>${esc(q.explanation)}</p></details>`).join('') ||
        '<p>Không có thẻ cần ôn. Thử thêm chủ đề mới để củng cố kiến thức.</p>'}
      ${retry.length ? link('flashcards.html?id=review','Ôn các thẻ này') : link('learning-paths.html','Chọn chủ đề')}</section>
      <aside class="j-stack"><p class="next-kicker">Thẻ đã nhớ</p><p class="j-metric">${known}/${bank.length}</p>
      <p>${bank.length-known-retry.length} thẻ chưa xem</p>${link('quiz-1000.html','Làm bài trắc nghiệm',true)}</aside></div>`;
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
      root.innerHTML = items.map(s => `<article class="next-row j-item">
        <img alt="" src="../${esc(s.image)}">
        <div style="flex:1 1 200px"><h2>${esc(s.name)}</h2><i>${esc(s.latin)}</i></div><span>${s.records.toLocaleString('vi')} ghi nhận</span>
        ${link('species.html?id='+encodeURIComponent(s.id),'Xem hồ sơ',true)}
        <button class="ds-btn ds-btn-ghost" data-remove="${esc(s.id)}" aria-label="Bỏ lưu ${esc(s.name)}">Bỏ lưu</button></article>`).join('') ||
        '<p class="j-note">Chưa có loài nào. Chọn một loài ở trên để bắt đầu.</p>';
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
      root.innerHTML = list.map((s,i) => {
        const params = new URLSearchParams(s.params || {q:s.query || '',order:s.order || '',group:s.group || '',habitat:s.habitat || ''});
        return `<article class="next-row j-item"><div><h2>${esc(s.name)}</h2>
          <p>${esc([...params.values()].filter(Boolean).join(' · ') || 'Tất cả loài')}</p></div>
          ${link('advanced-search.html?'+params,'Tìm lại')}
          <button class="ds-btn ds-btn-secondary" data-edit="${i}">Đổi tên</button>
          <button class="ds-btn ds-btn-ghost" data-delete="${i}">Xóa</button></article>`;
      }).join('') || '<p class="j-note">Bạn chưa lưu tìm kiếm nào. Dùng tìm kiếm nâng cao để tạo bộ lọc.</p>';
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
    root.innerHTML = `<div class="j-pair"><div class="j-stack">${photo(index)}
      <div class="next-row">${events.map(e => link('event-detail.html?id='+encodeURIComponent(e.id),e.place,e !== event)).join('')}</div></div>
      <section class="j-stack"><h2>Lịch trình</h2><ol>${event.steps.map((s,i) =>
        `<li class="j-item"><span class="next-kicker">0${i+1} · </span>${esc(s)}</li>`).join('')}</ol>
      <p>Đăng ký mô phỏng, chỉ lưu trên thiết bị.</p>
      <div class="next-row"><button id="j-register" class="ds-btn"></button>
        ${link('trip-planner.html?id='+encodeURIComponent(event.id),'Lên kế hoạch',true)}</div>
      ${link('expert-profile.html?id='+encodeURIComponent(event.expert),'Chuyên gia trong vùng',true)}</section></div>`;
    const update = () => {
      $('j-register').textContent = reg[event.id] ? (index === 2 ? 'Hủy nhắc lịch' : 'Hủy đăng ký') :
        (index === 2 ? 'Nhắc lịch cho tôi' : 'Đăng ký tham gia');
    };
    update();
    $('j-register').onclick = () => {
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
    root.innerHTML = `<div class="j-pair"><section class="ds-card j-stack">
      <p class="next-kicker">Chuyên môn</p><h2>${esc(person.specialty)}</h2>
      <p>${esc(person.station)} · ${esc(person.province)}</p>
      <p class="j-metric">${person.verifiedCount}</p><p>Ghi nhận đã xác minh · Hồ sơ minh họa</p>
      </section><aside class="j-stack"><h2>Chủ đề liên quan</h2>
        ${related.map(([route,name]) => link(route.replace(/^([^?]+)/,'$1.html'),name,true)).join('')}
        ${link('stations.html','Xem mạng lưới trạm')}</aside></div>`;
  }
  const init = {'field-trips':tripList,'trip-planner':planner,'field-checklist':() => checklist(id ? current : trips[0]),
    'learning-paths':paths, flashcards, 'practice-review':review, 'collection-detail':collection,
    'saved-searches':searches, 'event-detail':eventDetail,'expert-profile':expert};
  if (Object.hasOwn(init,page)) init[page]();
})();
