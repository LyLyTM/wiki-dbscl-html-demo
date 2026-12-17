// Partial header/footer dùng chung — khi port: _Layout.cshtml (A) / Site.Master (B).
(function(){
  var inPages = location.pathname.indexOf('/pages/') !== -1;
  var root = inPages ? '../' : '';
  var page = location.pathname.split('/').pop() || 'index.html';
  var links = [
    ['index.html','Trang chủ'],['pages/explore.html','Khám phá'],
    ['pages/taxonomy.html','Phân loại'],['pages/map.html','Bản đồ'],
    ['pages/ask.html','Hỏi đáp AI'],['pages/atlas.html','Sơ đồ Atlas']
  ];
  function href(p){ return root + p; }
  var nav = links.map(function(l){
    var cur = (l[0].split('/').pop() === page) ? ' aria-current="page"' : '';
    return '<a href="'+href(l[0])+'"'+cur+'>'+l[1]+'</a>';
  }).join('');
  var header = document.querySelector('[data-partial="header"]');
  if(header) header.innerHTML =
    '<div class="shell nav"><a class="brand" href="'+href('index.html')+'">' +
    '<span class="brand-mark" aria-hidden="true">❋</span><span class="brand-name">Biosphere Wiki ĐBSCL</span></a>' +
    '<nav aria-label="Điều hướng chính">'+nav+'</nav>' +
    '<div class="nav-actions"><a class="btn ghost small" href="'+href('pages/login.html')+'">Đăng nhập</a>' +
    '<button class="theme-toggle" type="button" aria-label="Chuyển giao diện sáng tối">' +
    '<span class="tt-icon" aria-hidden="true">🌙</span><span class="tt-label">Tối</span></button></div></div>';
  var footer = document.querySelector('[data-partial="footer"]');
  if(footer) footer.innerHTML =
    '<div class="shell"><div class="footer-grid">' +
    '<div><p><strong>Biosphere Wiki ĐBSCL</strong></p>' +
    '<p class="small">Wiki côn trùng &amp; thực vật Đồng bằng sông Cửu Long — tra cứu loài, ' +
    'thiên địch, bệnh lý và phân bố theo mùa nước, chỉ công khai nội dung đã kiểm duyệt.</p></div>' +
    '<div><h3>Khám phá</h3><ul>' +
    '<li><a href="'+href('pages/explore.html')+'">Danh mục loài</a></li>' +
    '<li><a href="'+href('pages/taxonomy.html')+'">Phân loại học</a></li>' +
    '<li><a href="'+href('pages/map.html')+'">Bản đồ phân bố</a></li>' +
    '<li><a href="'+href('pages/identify.html')+'">Nhận diện bằng ảnh</a></li></ul></div>' +
    '<div><h3>Học &amp; đóng góp</h3><ul>' +
    '<li><a href="'+href('pages/learn.html')+'">Học tập</a></li>' +
    '<li><a href="'+href('pages/contribute.html')+'">Đóng góp quan sát</a></li>' +
    '<li><a href="'+href('pages/community.html')+'">Cộng đồng</a></li>' +
    '<li><a href="'+href('pages/news.html')+'">Tin tức mùa vụ</a></li></ul></div>' +
    '<div><h3>Dữ liệu &amp; hệ thống</h3><ul>' +
    '<li><a href="'+href('pages/data.html')+'">Dataset nghiên cứu</a></li>' +
    '<li><a href="'+href('pages/ask.html')+'">Hỏi đáp có trích nguồn</a></li>' +
    '<li><a href="'+href('pages/atlas.html')+'">Sơ đồ Atlas</a></li>' +
    '<li><a href="'+href('pages/portal.html')+'">Portal theo role</a></li></ul></div></div>' +
    '<p class="small footer-note">Bản UI HTML dùng chung cho .NET 10 và .NET Framework 4.8.1. ' +
    'Dữ liệu trong bản này là fixture dựng hình — khi port nối dữ liệu thật, khách chỉ xem nội dung đã duyệt (BR-02).</p></div>';

  // Dark mode: lưu lựa chọn, mặc định theo hệ thống
  var savedTheme = localStorage.getItem('wiki-theme');
  if(savedTheme) document.documentElement.dataset.theme = savedTheme;
  var toggle = document.querySelector('.theme-toggle');
  function syncToggle(){
    if(!toggle) return;
    var dark = document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    toggle.querySelector('.tt-icon').textContent = dark ? '☀️' : '🌙';
    toggle.querySelector('.tt-label').textContent = dark ? 'Sáng' : 'Tối';
    toggle.setAttribute('aria-pressed', String(dark));
  }
  syncToggle();
  if(toggle) toggle.addEventListener('click', function(){
    var dark = document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    localStorage.setItem('wiki-theme', document.documentElement.dataset.theme);
    syncToggle();
  });
  // Render card loài từ js/data.js (fixture tách riêng)
  function cardHTML(sp, prefix){
    return '<article class="card species-card reveal in" data-group="'+sp.group+'" data-records="'+(sp.records||0)+'" data-season="'+sp.seasons.join('|')+'" data-habitat="'+sp.habitat+'" style="--hue:'+(sp.hue||150)+'">' +
      '<div class="art" role="img" aria-label="Minh họa '+sp.name+'"><span class="glyph" aria-hidden="true">'+(sp.icon||'🌿')+'</span><span class="iucn">IUCN '+sp.iucn+'</span></div>' +
      '<div class="body"><p class="row"><span class="tag">'+sp.tag+'</span><span class="tag soft">'+sp.role+'</span></p>' +
      '<h3><a href="'+prefix+'species.html?id='+sp.id+'">'+sp.name+'</a></h3>' +
      '<p class="latin"><em>'+sp.latin+'</em> · '+sp.order+'</p>' +
      '<p class="muted">'+sp.desc+'</p>' +
      '<p class="meta">📍 '+sp.provinces.join(' · ')+'<br>🌾 '+sp.habitat+' · '+sp.seasons.join(', ')+
      (sp.records?'<br>🔎 '+sp.records.toLocaleString('vi-VN')+' ghi nhận đã duyệt':'')+'</p>' +
      '<a class="card-cta" href="'+prefix+'species.html?id='+sp.id+'" aria-label="Xem hồ sơ '+sp.name+'">Xem hồ sơ loài <span aria-hidden="true">→</span></a></div></article>';
  }
  window.WIKI_CARD = cardHTML;
  var grid = document.getElementById('species-grid');
  if(grid && window.WIKI_SPECIES) grid.innerHTML = WIKI_SPECIES.map(function(sp){return cardHTML(sp,'');}).join('');
  var feat = document.getElementById('featured-grid');
  if(feat && window.WIKI_SPECIES) feat.innerHTML = WIKI_SPECIES.filter(function(s){return s.featured;})
    .slice(0,6).map(function(sp){return cardHTML(sp,'pages/');}).join('');
  // Tìm kiếm từ trang chủ: lọc card Khám phá theo ?q=
  var q = new URLSearchParams(location.search).get('q');
  if(q){
    var needle = q.toLocaleLowerCase('vi');
    document.querySelectorAll('[data-group]').forEach(function(card){
      card.hidden = card.textContent.toLocaleLowerCase('vi').indexOf(needle) === -1;
    });
  }
  // Scroll reveal
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:.05,rootMargin:'0px 0px 12% 0px'}) : null;
  document.querySelectorAll('.reveal').forEach(function(el){
    if(io) io.observe(el); else el.classList.add('in');
  });
  setTimeout(function(){document.querySelectorAll('.reveal:not(.in)').forEach(function(el){el.classList.add('in');});},1200);
  // Thanh biểu đồ chạy khi vào khung nhìn
  var bio = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){
      e.target.querySelectorAll('.bar i').forEach(function(b){ b.style.width = b.dataset.w + '%'; });
      bio.unobserve(e.target);
    }});
  },{threshold:.3}) : null;
  document.querySelectorAll('.bars').forEach(function(el){
    if(bio) bio.observe(el);
    else el.querySelectorAll('.bar i').forEach(function(b){ b.style.width = b.dataset.w + '%'; });
  });
  // Tabs
  document.querySelectorAll('[data-tabs]').forEach(function(group){
    var tabs = group.querySelectorAll('.tab');
    tabs.forEach(function(tab){
      tab.addEventListener('click', function(){
        tabs.forEach(function(t){ t.setAttribute('aria-selected','false'); });
        tab.setAttribute('aria-selected','true');
        group.querySelectorAll('.panel').forEach(function(p){
          p.hidden = p.id !== tab.dataset.target;
          if(!p.hidden){ p.style.animation='none'; void p.offsetWidth; p.style.animation=''; }
        });
      });
    });
  });
  // Chip lọc (fixture): bật/tắt aria-pressed + lọc card theo data-group
  document.querySelectorAll('[data-filter]').forEach(function(bar){
    bar.querySelectorAll('.chip').forEach(function(chip){
      chip.addEventListener('click', function(){
        bar.querySelectorAll('.chip').forEach(function(c){ c.setAttribute('aria-pressed','false'); });
        chip.setAttribute('aria-pressed','true');
        var f = chip.dataset.filterValue;
        document.querySelectorAll('[data-group]').forEach(function(card){
          card.hidden = !(f === 'all' || card.dataset.group === f);
        });
      });
    });
  });
})();
// Khám phá: lọc sinh cảnh/mùa, sắp xếp, view lưới/danh sách, đếm kết quả
(function(){
  var grid=document.getElementById('species-grid'); if(!grid||!window.WIKI_SPECIES) return;
  var hab=document.getElementById('f-habitat'), sea=document.getElementById('f-season'),
      sort=document.getElementById('f-sort'), count=document.getElementById('result-count'),
      empty=document.getElementById('empty-state');
  function fill(sel,vals){ if(!sel) return; [...new Set(vals)].sort().forEach(function(v){
    var o=document.createElement('option'); o.value=v; o.textContent=v; sel.appendChild(o); }); }
  fill(hab, WIKI_SPECIES.map(function(s){return s.habitat;}));
  fill(sea, WIKI_SPECIES.flatMap(function(s){return s.seasons;}));
  var group='all';
  function apply(){
    var q=(new URLSearchParams(location.search).get('q')||'').toLocaleLowerCase('vi');
    var cards=[...grid.children]; var shown=0;
    cards.forEach(function(c){
      var ok=(group==='all'||c.dataset.group===group)
        &&(!hab.value||c.dataset.habitat===hab.value)
        &&(!sea.value||c.dataset.season.split('|').indexOf(sea.value)>-1)
        &&(!q||c.textContent.toLocaleLowerCase('vi').indexOf(q)>-1);
      c.hidden=!ok; if(ok) shown++;
    });
    if(sort){ cards.sort(function(a,b){ return sort.value==='group'
      ? a.dataset.group.localeCompare(b.dataset.group)||a.textContent.localeCompare(b.textContent,'vi')
      : sort.value==='records' ? (+b.dataset.records||0)-(+a.dataset.records||0)
      : a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent,'vi'); })
      .forEach(function(c){grid.appendChild(c);}); }
    if(count) count.textContent='Tìm thấy '+shown+' loài'+(q?' cho “'+q+'”':'')+'.';
    if(empty) empty.hidden=shown>0;
  }
  document.querySelectorAll('[data-filter] .chip').forEach(function(ch){
    ch.addEventListener('click',function(){ group=ch.dataset.filterValue; apply(); }); });
  [hab,sea,sort].forEach(function(el){ if(el) el.addEventListener('change',apply); });
  var clear=document.getElementById('clear-filter');
  if(clear) clear.addEventListener('click',function(){
    hab.value=''; sea.value=''; group='all';
    document.querySelectorAll('[data-filter] .chip').forEach(function(c){
      c.setAttribute('aria-pressed', c.dataset.filterValue==='all'?'true':'false'); });
    history.replaceState(null,'',location.pathname); apply(); });
  var vg=document.getElementById('view-grid'), vl=document.getElementById('view-list');
  function setView(list){ grid.classList.toggle('list-view',list);
    vg.setAttribute('aria-pressed',String(!list)); vl.setAttribute('aria-pressed',String(list));
    localStorage.setItem('wiki-view',list?'list':'grid'); }
  if(vg&&vl){ vg.addEventListener('click',function(){setView(false);});
    vl.addEventListener('click',function(){setView(true);});
    if(localStorage.getItem('wiki-view')==='list') setView(true); }
  apply();
})();
// Hồ sơ loài động theo ?id= + loài liên quan
(function(){
  var name=document.getElementById('sp-name'); if(!name||!window.WIKI_SPECIES) return;
  var id=new URLSearchParams(location.search).get('id');
  var sp=WIKI_SPECIES.find(function(s){return s.id===id;})||WIKI_SPECIES[0];
  document.title=sp.name+' · Biosphere Wiki ĐBSCL';
  name.textContent=sp.name;
  document.getElementById('crumb-name').textContent=sp.name;
  document.getElementById('sp-latin').textContent=sp.latin;
  document.getElementById('sp-order').textContent=sp.order;
  var artEl=document.getElementById('sp-art'); artEl.className='media tall art reveal in'; artEl.style.setProperty('--hue',sp.hue||150); artEl.style.background='linear-gradient(150deg,hsl('+(sp.hue||150)+' 62% 28%),hsl('+((sp.hue||150)+45)+' 68% 50%))'; artEl.innerHTML='<span style="display:grid;place-items:center;height:100%;font-size:clamp(90px,14vw,160px);filter:drop-shadow(0 18px 26px rgba(0,0,0,.35))">'+(sp.icon||'🌿')+'</span>';
  document.getElementById('sp-tags').innerHTML='<span class="tag">Đã duyệt</span><span class="tag soft">'+sp.tag+'</span><span class="tag soft">'+sp.role+'</span>';
  var info=[['Sinh cảnh',sp.habitat],['Mùa vụ',sp.seasons.join(', ')],['Phân bố',sp.provinces.join(' · ')],['IUCN',sp.iucn],
    ['Ghi nhận đã duyệt',(sp.records||0).toLocaleString('vi-VN')],['Vai trò sinh thái',sp.role]];
  document.getElementById('sp-info').innerHTML=info.map(function(i){
    return '<div class="card info-card"><span class="muted small">'+i[0]+'</span><strong>'+i[1]+'</strong></div>'; }).join('');
  document.getElementById('t1').innerHTML='<p>'+sp.desc+'</p>';
  document.getElementById('t2').innerHTML='<p>'+sp.morphology+'</p>';
  document.getElementById('t3').innerHTML='<p>'+sp.ecology+'</p><p class="muted">Ghi nhận tại: '+sp.provinces.join(', ')+' · Mùa: '+sp.seasons.join(', ')+'.</p>';
  var rel=document.getElementById('related-grid');
  if(rel && window.WIKI_CARD) rel.innerHTML=WIKI_SPECIES.filter(function(s){return s.id!==sp.id&&(s.group===sp.group||s.habitat===sp.habitat);})
    .slice(0,3).map(function(s){ return WIKI_CARD(s,''); }).join('');
})();

// Khám phá: view bản đồ giả lập theo tỉnh
(function(){
  var vm=document.getElementById('view-map'), grid=document.getElementById('species-grid'),
      wrap=document.getElementById('map-wrap');
  if(!vm||!grid||!wrap||!window.WIKI_SPECIES) return;
  var spots={'An Giang':[30,26],'Đồng Tháp':[46,30],'Cần Thơ':[52,52],'Vĩnh Long':[62,58],
    'Long An':[72,34],'Kiên Giang':[18,52],'Cà Mau':[34,84],'Bến Tre':[74,66],'Sóc Trăng':[58,76],'Tiền Giang':[68,46]};
  function renderMap(){
    var byProv={};
    WIKI_SPECIES.forEach(function(sp){ sp.provinces.forEach(function(pr){
      (byProv[pr]=byProv[pr]||[]).push(sp); }); });
    wrap.innerHTML='<div class="map-canvas" role="img" aria-label="Bản đồ phân bố giả lập ĐBSCL">'+
      Object.keys(byProv).filter(function(pr){return spots[pr];}).map(function(pr){
        return '<button type="button" class="map-pin" style="left:'+spots[pr][0]+'%;top:'+spots[pr][1]+'%" data-prov="'+pr+'"><i></i><span>'+pr+' · '+byProv[pr].length+' loài</span></button>';
      }).join('')+'</div><p class="notice" id="map-detail">Bấm một tỉnh để xem loài ghi nhận tại đó.</p>';
    wrap.querySelectorAll('.map-pin').forEach(function(pin){
      pin.addEventListener('click',function(){
        var list=byProv[pin.dataset.prov].map(function(sp){
          return '<a href="species.html?id='+sp.id+'">'+sp.name+'</a>'; }).join(' · ');
        document.getElementById('map-detail').innerHTML='<strong>'+pin.dataset.prov+':</strong> '+list;
      }); });
  }
  vm.addEventListener('click',function(){
    var on=wrap.hidden; wrap.hidden=!on; grid.hidden=on;
    vm.setAttribute('aria-pressed',String(on));
    if(on) renderMap();
  });
})();
