// Partial header/footer dùng chung + mount đồ họa SVG + tương thích các trang cũ
(function(){
  var inPages = location.pathname.indexOf('/pages/') !== -1;
  var root = inPages ? '../' : '';
  var page = location.pathname.split('/').pop() || 'index.html';
  var links = [
    ['index.html','Trang chủ'],['pages/explore.html','Khám phá'],
    ['pages/taxonomy.html','Phân loại'],['pages/map.html','Bản đồ'],
    ['pages/ask.html','Hỏi đáp AI'],['pages/atlas.html','Sơ đồ Atlas']
  ];
  function escapeHtml(s){
    return String(s || '')
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }
  function sanitizeHref(u){
    var r = String(u || '').trim();
    if(!r || /^(javascript|data|vbscript):/i.test(r)) return 'index.html';
    return r;
  }
  function href(p){ return sanitizeHref(root + p); }

  var header = document.querySelector('[data-partial="header"]');
  if(header){
    var minimal = header.dataset.header === 'minimal';
    var nav = links.map(function(l){
      var cur = (l[0].split('/').pop() === page) ? ' aria-current="page"' : '';
      return '<a href="'+href(l[0])+'"'+cur+'>'+l[1]+'</a>';
    }).join('');
    var brandHTML =
      '<a class="brand" href="'+href('index.html')+'">' +
      '<img class="brand-logo" src="'+href('assets/logo-mark.png')+'" alt="Biểu trưng Sếu đầu đỏ Biosphere Wiki ĐBSCL" width="40" height="40">' +
      '<span class="brand-text"><span class="brand-name">Biosphere Wiki ĐBSCL</span>' +
      '<span class="brand-sub">Atlas Sinh Học Cửu Long</span></span></a>';

    if(minimal){
      header.innerHTML =
        '<div class="shell nav">' + brandHTML +
        '<div class="nav-actions">' +
        '<a class="btn ghost small" href="'+href('index.html')+'">← Về trang chủ</a>' +
        '<button class="theme-toggle" type="button" aria-label="Chuyển giao diện sáng tối">' +
        '<span class="tt-icon" aria-hidden="true">◐</span><span class="tt-label">Tối</span></button>' +
        '</div></div>';
    } else {
      header.innerHTML =
        '<div class="shell nav">' + brandHTML +
        '<nav aria-label="Điều hướng chính">'+nav+'</nav>' +
        '<div class="nav-actions">' +
        '<a class="btn ghost small" href="'+href('pages/login.html')+'">Đăng nhập</a>' +
        '<a class="btn small" href="'+href('pages/register.html')+'">Đăng ký</a>' +
        '<button class="theme-toggle" type="button" aria-label="Chuyển giao diện sáng tối">' +
        '<span class="tt-icon" aria-hidden="true">◐</span><span class="tt-label">Tối</span></button></div></div>';
    }
  }

  var footer = document.querySelector('[data-partial="footer"]');
  if(footer){
    footer.innerHTML =
      '<div class="shell footer-main">' +
        '<div class="footer-grid">' +
          '<div class="footer-brand-col">' +
            '<div class="footer-brand">' +
              '<img class="brand-logo" src="'+href('assets/logo-mark.png')+'" alt="Logo Biosphere Wiki ĐBSCL" width="44" height="44">' +
              '<div><strong>Biosphere Wiki ĐBSCL</strong><div class="small muted">Atlas Sinh Học Cửu Long</div></div>' +
            '</div>' +
            '<p class="footer-brand-desc">Nền tảng tra cứu côn trùng, thực vật, thiên địch và bệnh lý cây trồng vùng ĐBSCL — minh bạch nguồn gốc, kiểm duyệt bốn mắt trước khi công khai (BR-02, BR-06).</p>' +
            '<div class="footer-social" aria-label="Lối tắt hệ sinh thái">' +
              '<a class="footer-social-btn" href="'+href('pages/atlas.html')+'">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>' +
                '<span>Atlas</span></a>' +
              '<a class="footer-social-btn" href="'+href('pages/data.html')+'">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>' +
                '<span>Dữ liệu mở</span></a>' +
              '<a class="footer-social-btn" href="'+href('pages/community.html')+'">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M15 14.5c2.2.2 4 1.5 4.8 4.5"/></svg>' +
                '<span>Cộng đồng</span></a>' +
              '<a class="footer-social-btn" href="'+href('pages/contribute.html')+'">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>' +
                '<span>Đóng góp</span></a>' +
            '</div>' +
          '</div>' +
          '<div><h3>Tra cứu &amp; Bản đồ</h3><ul>' +
            '<li><a href="'+href('index.html')+'">Trang chủ Portfolio</a></li>' +
            '<li><a href="'+href('pages/explore.html')+'">Danh mục loài</a></li>' +
            '<li><a href="'+href('pages/species.html')+'">Hồ sơ loài mẫu</a></li>' +
            '<li><a href="'+href('pages/taxonomy.html')+'">Cây phân loại học</a></li>' +
            '<li><a href="'+href('pages/map.html')+'">Bản đồ phân bố 2026</a></li>' +
          '</ul></div>' +
          '<div><h3>AI, Dữ liệu &amp; Học tập</h3><ul>' +
            '<li><a href="'+href('pages/identify.html')+'">Nhận diện bằng ảnh</a></li>' +
            '<li><a href="'+href('pages/ask.html')+'">Hỏi đáp AI có nguồn</a></li>' +
            '<li><a href="'+href('pages/data.html')+'">Dataset Darwin Core</a></li>' +
            '<li><a href="'+href('pages/learn.html')+'">Học tập &amp; thuật ngữ</a></li>' +
            '<li><a href="'+href('pages/news.html')+'">Tin tức mùa vụ</a></li>' +
          '</ul></div>' +
          '<div><h3>Cộng đồng &amp; Tài khoản</h3><ul>' +
            '<li><a href="'+href('pages/login.html')+'">Đăng nhập</a></li>' +
            '<li><a href="'+href('pages/register.html')+'">Đăng ký thành viên</a></li>' +
            '<li><a href="'+href('pages/forgot-password.html')+'">Quên mật khẩu</a></li>' +
            '<li><a href="'+href('pages/verify-otp.html')+'">Xác minh mã OTP</a></li>' +
            '<li><a href="'+href('pages/profile.html')+'">Hồ sơ cá nhân</a></li>' +
            '<li><a href="'+href('pages/portal.html')+'">Portal theo role</a></li>' +
          '</ul></div>' +
          '<div><h3>Chuẩn &amp; Quản trị</h3><ul>' +
            '<li><a href="'+href('pages/explore.html')+'">Xuất bản đã duyệt (BR-02)</a></li>' +
            '<li><a href="'+href('pages/contribute.html')+'">Duyệt bốn mắt (BR-06)</a></li>' +
            '<li><a href="'+href('pages/map.html')+'">Che tọa độ nhạy cảm</a></li>' +
            '<li><a href="'+href('pages/data.html')+'">Provenance &amp; Giấy phép</a></li>' +
            '<li><a href="'+href('pages/atlas.html')+'">Sơ đồ toàn bộ trang</a></li>' +
          '</ul></div>' +
        '</div>' +

        '<div class="footer-meta-band">' +
          '<div class="footer-box">' +
            '<h3 class="footer-box-title">Cam kết chuẩn khoa học &amp; Dữ liệu mở</h3>' +
            '<div class="footer-badges">' +
              '<div class="footer-badge-item">' +
                '<span class="footer-badge-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6 9 17l-5-5"/></svg></span>' +
                '<div><strong>BR-02 · Đã duyệt</strong><span>Chỉ công khai nội dung qua thẩm định</span></div>' +
              '</div>' +
              '<div class="footer-badge-item">' +
                '<span class="footer-badge-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2 4 6v6c0 5 3.4 9.4 8 10 4.6-.6 8-5 8-10V6l-8-4Z"/></svg></span>' +
                '<div><strong>BR-06 · Bốn mắt</strong><span>Chống tự duyệt &amp; AuditLog</span></div>' +
              '</div>' +
              '<div class="footer-badge-item">' +
                '<span class="footer-badge-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/></svg></span>' +
                '<div><strong>Darwin Core · GBIF</strong><span>2.000+ bản ghi · 700 tài liệu DOI</span></div>' +
              '</div>' +
              '<div class="footer-badge-item">' +
                '<span class="footer-badge-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>' +
                '<div><strong>Tọa độ an toàn</strong><span>Làm mờ vị trí loài quý hiếm</span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="footer-box">' +
            '<h3 class="footer-box-title">Thông tin vận hành &amp; Kết nối dữ liệu</h3>' +
            '<ul class="footer-contact-list">' +
              '<li><span class="footer-contact-ico" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg></span><span><strong>Phạm vi:</strong> 5 đơn vị vùng lõi ĐBSCL và Tây Ninh liên kết (đối chiếu 13 tỉnh, thành cũ).</span></li>' +
              '<li><span class="footer-contact-ico" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span><strong>SLA kiểm duyệt tham chiếu:</strong> Làn nhanh 3 ngày · Làn sâu 7 ngày · Cảnh báo nhạy cảm 24 giờ.</span></li>' +
              '<li><span class="footer-contact-ico" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 17l6-6-6-6M12 19h8"/></svg></span><span><strong>Kiến trúc đồng bộ:</strong> Nguồn UI HTML/CSS/JS thuần cho ASP.NET Core .NET 10 &amp; Web Forms 4.8.1.</span></li>' +
              '<li><span class="footer-contact-ico" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span><span><strong>Đóng góp &amp; phản hồi sai nguồn:</strong> Gửi trực tiếp qua <a href="'+href('pages/contribute.html')+'">cổng Đóng góp thực địa</a>.</span></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom-bar">' +
        '<div class="shell footer-bottom-inner">' +
          '<button class="footer-top-btn" id="back-to-top" type="button" aria-label="Cuộn lên đầu trang">↑ Lên đầu trang</button>' +
          '<span>© 2026 Biosphere Wiki ĐBSCL · Atlas Tri Thức Sinh Học ĐBSCL.</span>' +
          '<span class="footer-bottom-note">Dữ liệu mẫu dựng hình — chỉ xuất bản bản đã duyệt (BR-02).</span>' +
        '</div>' +
      '</div>';

    var topBtn = document.getElementById('back-to-top');
    if(topBtn){
      topBtn.addEventListener('click', function(){
        window.scrollTo({top: 0, behavior: 'smooth'});
      });
    }
  }

  // Dark mode: lưu lựa chọn, mặc định theo hệ thống
  var savedTheme = localStorage.getItem('wiki-theme');
  if(savedTheme) document.documentElement.dataset.theme = savedTheme;
  var toggle = document.querySelector('.theme-toggle');
  function syncToggle(){
    if(!toggle) return;
    var dark = document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    toggle.querySelector('.tt-icon').textContent = dark ? '◑' : '◐';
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

  // Render đồ họa SVG từ WIKI_ART nếu trang có khai báo slot
  if(window.WIKI_ART){
    document.querySelectorAll('[data-svg]').forEach(function(el){
      var k = el.dataset.svg;
      if(k === 'mekong-map') el.innerHTML = WIKI_ART.mekongMapSVG();
      else if(k === 'eco-web') el.innerHTML = WIKI_ART.ecoWebSVG();
      else if(k === 'ai-vision') el.innerHTML = WIKI_ART.aiVisionSVG();
      else if(k === 'darwin-core') el.innerHTML = WIKI_ART.darwinCoreSVG();
      else if(k === 'knowledge-graph' && WIKI_ART.knowledgeGraphSVG) el.innerHTML = WIKI_ART.knowledgeGraphSVG();
      else if(k === 'phylogeny-tree' && WIKI_ART.phylogenyTreeSVG) el.innerHTML = WIKI_ART.phylogenyTreeSVG();
      else if(k === 'jetson-edge' && WIKI_ART.jetsonEdgeSVG) el.innerHTML = WIKI_ART.jetsonEdgeSVG();
      else if(k === 'certificate-seal' && WIKI_ART.certificateSealSVG) el.innerHTML = WIKI_ART.certificateSealSVG();
    });
    document.querySelectorAll('[data-svg-habitat]').forEach(function(el){
      el.innerHTML = WIKI_ART.habitatSVG(el.dataset.svgHabitat);
    });
    document.querySelectorAll('[data-svg-species]').forEach(function(el){
      el.innerHTML = WIKI_ART.speciesSVG(el.dataset.svgSpecies);
    });
  }

  // Chuyển thẻ Vòng tròn Hệ sinh thái (Hub & Orbit) trên Trang chủ Portfolio
  var orbitBtns = document.querySelectorAll('[data-orbit-btn]');
  if(orbitBtns.length){
    var orbitData = {
      species: {
        kicker: 'Phân hệ 01 · Tra cứu lõi',
        title: 'Kho Hồ Sơ Loài',
        desc: 'Tra cứu côn trùng, thiên địch, thực vật và bệnh lý cây trồng với 11 lớp thông tin, hình thái EAV theo giai đoạn sống và mạng quan hệ sinh thái hai chiều.',
        tags: ['18+ loài mẫu', 'Cây phân loại 7 bậc', 'Trích dẫn APA / DOI'],
        href: href('pages/explore.html'),
        cta: 'Mở danh mục loài →'
      },
      map: {
        kicker: 'Phân hệ 02 · Địa sinh học',
        title: 'Địa giới 2026 & Mùa nước',
        desc: 'Theo dõi điểm ghi nhận theo mùa khô, đầu mưa, nước nổi và cuối lũ; so sánh tương đồng Jaccard giữa các tỉnh và tự động làm mờ tọa độ loài quý hiếm.',
        tags: ['5 đơn vị + Tây Ninh', '4 mùa nước', 'Che tọa độ nhạy cảm'],
        href: href('pages/map.html'),
        cta: 'Xem bản đồ phân bố →'
      },
      ai: {
        kicker: 'Phân hệ 03 · Trí tuệ nhân tạo',
        title: 'AI Nhận Diện & Hỏi Đáp RAG',
        desc: 'Nhận diện nhanh qua ảnh bằng YOLO (Jetson Orin Nano) kèm mức độ tin cậy và trợ lý hỏi đáp tiếng Việt chỉ trả lời từ 700 tài liệu đã kiểm duyệt.',
        tags: ['Top-N độ tin cậy', '700 tài liệu Crossref', 'Không tự ghi kho'],
        href: href('pages/identify.html'),
        cta: 'Thử nhận diện & Hỏi đáp →'
      },
      data: {
        kicker: 'Phân hệ 04 · Mở có kiểm soát',
        title: 'Dữ Liệu Mở & Kiểm Duyệt 4 Mắt',
        desc: 'Đóng gói dataset chuẩn Darwin Core (DwC-A, CSV, GeoJSON) đầy đủ nguồn gốc provenance; mọi đóng góp phải qua kiểm duyệt bốn mắt chống tự duyệt (BR-06).',
        tags: ['2.000+ bản ghi GBIF', '434 mã DOI', 'AuditLog bất biến'],
        href: href('pages/data.html'),
        cta: 'Khám phá dữ liệu mở →'
      }
    };
    var oKicker = document.getElementById('orbit-kicker');
    var oTitle = document.getElementById('orbit-title');
    var oDesc = document.getElementById('orbit-desc');
    var oTags = document.getElementById('orbit-tags');
    var oLink = document.getElementById('orbit-link');

    orbitBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        var item = orbitData[btn.dataset.orbitBtn];
        if(!item) return;
        orbitBtns.forEach(function(b){ b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
        if(oKicker) oKicker.textContent = item.kicker;
        if(oTitle) oTitle.textContent = item.title;
        if(oDesc) oDesc.textContent = item.desc;
        if(oTags) oTags.innerHTML = item.tags.map(function(t){ return '<span class="tag soft">' + escapeHtml(t) + '</span>'; }).join('');
        if(oLink){ oLink.href = item.href; oLink.textContent = item.cta; }
      });
    });
  }

  // ===== GIỮ TƯƠNG THÍCH CHO CÁC TRANG CŨ (explore, species, map, ...) =====
  function cardHTML(sp, prefix){
    var safePrefix = sanitizeHref(prefix || '');
    var safeId = encodeURIComponent(sp.id || '');
    var badgeGlyph = sp.code || 'SP';
    return '<article class="card species-card reveal in" data-group="'+escapeHtml(sp.group)+'" data-records="'+Number(sp.records||0)+'" data-season="'+escapeHtml((sp.seasons||[]).join('|'))+'" data-habitat="'+escapeHtml(sp.habitat)+'" style="--hue:'+Number(sp.hue||150)+'">' +
      '<div class="art" role="img" aria-label="Minh họa '+escapeHtml(sp.name)+'"><span class="glyph" aria-hidden="true">'+escapeHtml(badgeGlyph)+'</span><span class="iucn">IUCN '+escapeHtml(sp.iucn)+'</span></div>' +
      '<div class="body"><p class="row"><span class="tag">'+escapeHtml(sp.tag)+'</span><span class="tag soft">'+escapeHtml(sp.role)+'</span></p>' +
      '<h3><a href="'+safePrefix+'species.html?id='+safeId+'">'+escapeHtml(sp.name)+'</a></h3>' +
      '<p class="latin"><em>'+escapeHtml(sp.latin)+'</em> · '+escapeHtml(sp.order)+'</p>' +
      '<p class="muted">'+escapeHtml(sp.desc)+'</p>' +
      '<p class="meta">Phân bố: '+escapeHtml((sp.provinces||[]).join(' · '))+'<br>Sinh cảnh: '+escapeHtml(sp.habitat)+' · '+escapeHtml((sp.seasons||[]).join(', '))+
      (sp.records?'<br>Ghi nhận: '+Number(sp.records).toLocaleString('vi-VN')+' ghi nhận đã duyệt':'')+'</p>' +
      '<a class="card-cta" href="'+safePrefix+'species.html?id='+safeId+'" aria-label="Xem hồ sơ '+escapeHtml(sp.name)+'">Xem hồ sơ loài <span aria-hidden="true">→</span></a></div></article>';
  }
  window.WIKI_CARD = cardHTML;
  var grid = document.getElementById('species-grid');
  if(grid && window.WIKI_SPECIES) grid.innerHTML = WIKI_SPECIES.map(function(sp){return cardHTML(sp,'');}).join('');
  var feat = document.getElementById('featured-grid');
  if(feat && window.WIKI_SPECIES) feat.innerHTML = WIKI_SPECIES.filter(function(s){return s.featured;})
    .slice(0,6).map(function(sp){return cardHTML(sp,'pages/');}).join('');

  var q = new URLSearchParams(location.search).get('q');
  if(q){
    var needle = q.toLocaleLowerCase('vi');
    document.querySelectorAll('[data-group]').forEach(function(card){
      card.hidden = card.textContent.toLocaleLowerCase('vi').indexOf(needle) === -1;
    });
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:.05,rootMargin:'0px 0px 12% 0px'}) : null;
  document.querySelectorAll('.reveal').forEach(function(el){
    if(io) io.observe(el); else el.classList.add('in');
  });
  setTimeout(function(){document.querySelectorAll('.reveal:not(.in)').forEach(function(el){el.classList.add('in');});},900);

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
  function esc(s){
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  var artEl=document.getElementById('sp-art'); artEl.className='media tall art reveal in'; artEl.style.setProperty('--hue',Number(sp.hue||150)); artEl.style.background='linear-gradient(150deg,hsl('+Number(sp.hue||150)+' 62% 28%),hsl('+(Number(sp.hue||150)+45)+' 68% 50%))';
  if(window.WIKI_ART && typeof window.WIKI_ART.speciesSVG === 'function'){
    artEl.innerHTML = window.WIKI_ART.speciesSVG(sp);
  } else {
    artEl.innerHTML='<span style="display:grid;place-items:center;height:100%;font-size:clamp(32px,6vw,56px);font-family:var(--font-serif);color:#FAF6ED">'+esc(sp.name)+'</span>';
  }
  document.getElementById('sp-tags').innerHTML='<span class="tag">Đã duyệt</span><span class="tag soft">'+esc(sp.tag)+'</span><span class="tag soft">'+esc(sp.role)+'</span>';
  var info=[['Sinh cảnh',sp.habitat],['Mùa vụ',sp.seasons.join(', ')],['Phân bố',sp.provinces.join(' · ')],['IUCN',sp.iucn],
    ['Ghi nhận đã duyệt',(sp.records||0).toLocaleString('vi-VN')],['Vai trò sinh thái',sp.role]];
  document.getElementById('sp-info').innerHTML=info.map(function(i){
    return '<div class="card info-card"><span class="muted small">'+esc(i[0])+'</span><strong>'+esc(i[1])+'</strong></div>'; }).join('');
  document.getElementById('t1').innerHTML='<p>'+esc(sp.desc)+'</p>';
  document.getElementById('t2').innerHTML='<p>'+esc(sp.morphology)+'</p>';
  document.getElementById('t3').innerHTML='<p>'+esc(sp.ecology)+'</p><p class="muted">Ghi nhận tại: '+esc(sp.provinces.join(', '))+' · Mùa: '+esc(sp.seasons.join(', '))+'.</p>';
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
        var escPr = String(pr).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        return '<button type="button" class="map-pin" style="left:'+spots[pr][0]+'%;top:'+spots[pr][1]+'%" data-prov="'+escPr+'"><i></i><span>'+escPr+' · '+byProv[pr].length+' loài</span></button>';
      }).join('')+'</div><p class="notice" id="map-detail">Bấm một tỉnh để xem loài ghi nhận tại đó.</p>';
    wrap.querySelectorAll('.map-pin').forEach(function(pin){
      pin.addEventListener('click',function(){
        var prov = pin.dataset.prov;
        var escProv = String(prov).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        var list=(byProv[prov]||[]).map(function(sp){
          var escName = String(sp.name||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
          return '<a href="species.html?id='+encodeURIComponent(sp.id)+'">'+escName+'</a>'; }).join(' · ');
        document.getElementById('map-detail').innerHTML='<strong>'+escProv+':</strong> '+list;
      }); });
  }
  vm.addEventListener('click',function(){
    var on=wrap.hidden; wrap.hidden=!on; grid.hidden=on;
    vm.setAttribute('aria-pressed',String(on));
    if(on) renderMap();
  });
})();

// Tiện ích Design System dùng chung (window.WIKI_UI): DOM an toàn, Modal/Drawer, Copy, Spotlight Hover
(function(){
  function foldText(str){
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  }

  function el(tag, attrs, children){
    var node = document.createElement(tag);
    if(attrs){
      Object.keys(attrs).forEach(function(k){
        var v = attrs[k];
        if(v === null || v === undefined || v === false) return;
        if(k === 'className') node.className = v;
        else if(k === 'text') node.textContent = String(v);
        else if(k === 'dataset' && typeof v === 'object'){
          Object.keys(v).forEach(function(dk){ node.dataset[dk] = String(v[dk]); });
        } else if(k.indexOf('on') === 0 && typeof v === 'function'){
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    if(children !== undefined && children !== null){
      (Array.isArray(children) ? children : [children]).forEach(function(ch){
        if(ch === null || ch === undefined || ch === false) return;
        node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
      });
    }
    return node;
  }

  function toast(title, msg, isError){
    if(window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function'){
      window.WIKI_SHELL.showToast(title, msg, !!isError);
    }
  }

  function copy(text, label){
    var val = String(text || '');
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(val).then(function(){
        toast('Đã sao chép ' + (label || 'nội dung'), val.slice(0, 80) + (val.length > 80 ? '…' : ''));
      }).catch(function(){
        toast('Không thể tự sao chép', 'Vui lòng bôi đen và nhấn Ctrl+C.', true);
      });
    }
  }

  function openModal(id){
    var node = typeof id === 'string' ? document.getElementById(id) : id;
    if(!node) return;
    node.hidden = false;
    var focusTarget = node.querySelector('input,button,select,textarea,[tabindex]');
    if(focusTarget) setTimeout(function(){ focusTarget.focus(); }, 20);
  }

  function closeModal(id){
    var node = typeof id === 'string' ? document.getElementById(id) : id;
    if(node) node.hidden = true;
  }

  document.addEventListener('click', function(e){
    var openBtn = e.target.closest('[data-modal-open],[data-drawer-open]');
    if(openBtn){
      var targetId = openBtn.dataset.modalOpen || openBtn.dataset.drawerOpen;
      openModal(targetId);
      return;
    }
    var closeBtn = e.target.closest('[data-modal-close],[data-drawer-close]');
    if(closeBtn){
      var backdrop = closeBtn.closest('.ds-modal-backdrop,.ds-drawer-backdrop');
      if(backdrop) backdrop.hidden = true;
      return;
    }
    if(e.target.classList && (e.target.classList.contains('ds-modal-backdrop') || e.target.classList.contains('ds-drawer-backdrop'))){
      e.target.hidden = true;
      return;
    }
    var copyBtn = e.target.closest('[data-copy-text]');
    if(copyBtn){
      copy(copyBtn.dataset.copyText, copyBtn.dataset.copyLabel || 'mã');
    }
  });

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      document.querySelectorAll('.ds-modal-backdrop:not([hidden]),.ds-drawer-backdrop:not([hidden])').forEach(function(b){
        b.hidden = true;
      });
    }
  });

  // Subtle spotlight hover cho Bento cards (chỉ thiết bị có chuột & không giảm chuyển động)
  if(window.matchMedia && window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var rafPending = false;
    document.addEventListener('pointermove', function(e){
      var card = e.target.closest('.bento-card,.bento-tile');
      if(!card || rafPending) return;
      rafPending = true;
      requestAnimationFrame(function(){
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        rafPending = false;
      });
    }, { passive: true });
  }

  function animateCounters(root){
    var scope = root || document;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scope.querySelectorAll('[data-counter-target]').forEach(function(el){
      var target = Number(el.dataset.counterTarget);
      if(!isFinite(target)) return;
      var suffix = el.dataset.counterSuffix || '';
      if(reduced){
        el.textContent = target.toLocaleString('vi-VN') + suffix;
        return;
      }
      var start = performance.now();
      var dur = 320;
      function step(ts){
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('vi-VN') + suffix;
        if(p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  window.WIKI_UI = {
    el: el,
    foldText: foldText,
    toast: toast,
    copy: copy,
    openModal: openModal,
    closeModal: closeModal,
    animateCounters: animateCounters
  };
})();
