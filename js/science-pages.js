// Logic tương tác cho 10 trang Nhóm Khoa học & Dữ liệu sinh học (P49..P58)
// Tuân thủ: Zero nhúng dữ liệu nhị phân nội tuyến, Zero innerHTML với dữ liệu động (dùng createElement + textContent),
// tuân thủ BR-02, BR-06, làm mờ tọa độ 5x5 km với loài IUCN CR/EN/VU.
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // --- Helpers DOM an toàn & Tiện ích chung ---
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'dataset' && typeof v === 'object') {
          Object.keys(v).forEach(function (dk) { node.dataset[dk] = v[dk]; });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        if (typeof c === 'string' || typeof c === 'number') {
          node.appendChild(document.createTextNode(String(c)));
        } else {
          node.appendChild(c);
        }
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined) return;
        if (k === 'text') node.textContent = String(v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function foldText(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function getRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    return 'guest';
  }

  function getRoleLevel(roleId) {
    var map = { guest: 0, member: 1, expert: 2, admin: 3, director: 4 };
    return map[roleId || getRole()] || 0;
  }

  function toast(title, msg, isErr) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isErr);
    }
  }

  function copyText(text, okTitle) {
    var done = function () { toast(okTitle || 'Đã sao chép', 'Nội dung đã được đưa vào clipboard.'); };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    var ta = el('textarea', { readonly: 'readonly' });
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); if (cb) cb(); } catch (_) {}
    document.body.removeChild(ta);
  }

  function downloadTextFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    toast('Đã xuất tệp ' + filename, 'Tệp tải xuống được tạo cục bộ từ dữ liệu ĐBSCL.');
  }

  function isSensitiveIucn(status) {
    var s = String(status || '').trim().toUpperCase();
    return s === 'CR' || s === 'EN' || s === 'VU';
  }

  // Làm mờ tọa độ lưới 5x5 km (xấp xỉ 0.045 độ / làm tròn 0.05 độ) khi role < expert
  function formatCoordForRole(lat, lon, isSensitive, roleId) {
    if (lat === null || lon === null || lat === undefined || lon === undefined) {
      return { text: 'Chưa có tọa độ trong hệ thống', masked: false, lat: null, lon: null };
    }
    var level = getRoleLevel(roleId);
    if (isSensitive && level < 2) {
      var gridLat = (Math.round(lat * 20) / 20).toFixed(2);
      var gridLon = (Math.round(lon * 20) / 20).toFixed(2);
      return {
        text: gridLat + '°N, ' + gridLon + '°E (Làm mờ ô lưới 5×5 km · Bảo vệ IUCN)',
        masked: true,
        lat: Number(gridLat),
        lon: Number(gridLon)
      };
    }
    return {
      text: Number(lat).toFixed(5) + '°N, ' + Number(lon).toFixed(5) + '°E (WGS84 gốc)',
      masked: false,
      lat: Number(lat),
      lon: Number(lon)
    };
  }

  function safeHttpsUrl(url) {
    var s = String(url || '').trim();
    if (/^https:\/\/[^@\s]+$/i.test(s) && s.indexOf('@') === -1) return s;
    return null;
  }

  function getSpeciesList() {
    return Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
  }

  // =========================================================================
  // DỮ LIỆU MIỀN ĐBSCL (Ưu tiên window.WIKI_* nếu có, kèm fallback chuẩn hóa)
  // =========================================================================
  var GENEALOGY_TREE_DATA = window.WIKI_GENEALOGY_TREE || {
    id: 'dbscl-root',
    rank: 'Hệ sinh thái',
    latin: 'Biota Mekong',
    vi: 'Sinh quyển Đồng bằng sông Cửu Long',
    count: 6423,
    children: [
      {
        id: 'animalia',
        rank: 'Giới (Kingdom)',
        latin: 'Animalia',
        vi: 'Động vật',
        count: 3407,
        children: [
          {
            id: 'arthropoda',
            rank: 'Ngành (Phylum)',
            latin: 'Arthropoda',
            vi: 'Chân khớp',
            count: 2140,
            children: [
              {
                id: 'insecta',
                rank: 'Lớp (Class)',
                latin: 'Insecta',
                vi: 'Côn trùng',
                count: 1780,
                children: [
                  {
                    id: 'hemiptera',
                    rank: 'Bộ (Order)',
                    latin: 'Hemiptera',
                    vi: 'Cánh nửa',
                    count: 392,
                    children: [
                      {
                        id: 'delphacidae',
                        rank: 'Họ (Family)',
                        latin: 'Delphacidae',
                        vi: 'Họ Rầy',
                        count: 42,
                        children: [
                          { id: 'sp-ray-nau', rank: 'Loài', latin: 'Nilaparvata lugens', vi: 'Rầy nâu', speciesId: 'ray-nau', count: 2480 },
                          { id: 'sp-ray-lung-trang', rank: 'Loài', latin: 'Sogatella furcifera', vi: 'Rầy lưng trắng', speciesId: 'ray-nau', count: 910 }
                        ]
                      },
                      {
                        id: 'psyllidae',
                        rank: 'Họ (Family)',
                        latin: 'Psyllidae',
                        vi: 'Họ Rầy chổng cánh',
                        count: 18,
                        children: [
                          { id: 'sp-ray-chong-canh', rank: 'Loài', latin: 'Diaphorina citri', vi: 'Rầy chổng cánh', speciesId: 'ray-nau', count: 640 }
                        ]
                      },
                      {
                        id: 'alyididae',
                        rank: 'Họ (Family)',
                        latin: 'Alydidae',
                        vi: 'Họ Bọ xít dài',
                        count: 24,
                        children: [
                          { id: 'sp-bo-xit-hoi', rank: 'Loài', latin: 'Leptocorisa acuta', vi: 'Bọ xít hôi', speciesId: 'bo-xit-hoi', count: 1120 }
                        ]
                      }
                    ]
                  },
                  {
                    id: 'lepidoptera',
                    rank: 'Bộ (Order)',
                    latin: 'Lepidoptera',
                    vi: 'Cánh vảy',
                    count: 418,
                    children: [
                      {
                        id: 'crambidae',
                        rank: 'Họ (Family)',
                        latin: 'Crambidae',
                        vi: 'Họ Ngài cỏ',
                        count: 68,
                        children: [
                          { id: 'sp-sau-cuon-la', rank: 'Loài', latin: 'Cnaphalocrocis medinalis', vi: 'Sâu cuốn lá nhỏ', speciesId: 'sau-cuon-la', count: 1640 },
                          { id: 'sp-sau-duc-than', rank: 'Loài', latin: 'Scirpophaga incertulas', vi: 'Sâu đục thân hai chấm', speciesId: 'sau-duc-than', count: 980 }
                        ]
                      }
                    ]
                  },
                  {
                    id: 'hymenoptera',
                    rank: 'Bộ (Order)',
                    latin: 'Hymenoptera',
                    vi: 'Cánh màng',
                    count: 295,
                    children: [
                      {
                        id: 'mymaridae',
                        rank: 'Họ (Family)',
                        latin: 'Mymaridae',
                        vi: 'Họ Ong ký sinh trứng',
                        count: 31,
                        children: [
                          { id: 'sp-ong-ky-sinh', rank: 'Loài', latin: 'Anagrus nilaparvatae', vi: 'Ong ký sinh trứng rầy', speciesId: 'ong-ky-sinh', count: 540 }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                id: 'arachnida',
                rank: 'Lớp (Class)',
                latin: 'Arachnida',
                vi: 'Hình nhện',
                count: 360,
                children: [
                  {
                    id: 'araneae',
                    rank: 'Bộ (Order)',
                    latin: 'Araneae',
                    vi: 'Bộ Nhện',
                    count: 280,
                    children: [
                      {
                        id: 'lycosidae',
                        rank: 'Họ (Family)',
                        latin: 'Lycosidae',
                        vi: 'Họ Nhện sói',
                        count: 34,
                        children: [
                          { id: 'sp-nhen-soi', rank: 'Loài', latin: 'Pardosa pseudoannulata', vi: 'Nhện sói ruộng lúa', speciesId: 'nhen-soi', count: 1310 }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'plantae',
        rank: 'Giới (Kingdom)',
        latin: 'Plantae',
        vi: 'Thực vật',
        count: 1602,
        children: [
          {
            id: 'tracheophyta',
            rank: 'Ngành (Phylum)',
            latin: 'Tracheophyta',
            vi: 'Thực vật có mạch',
            count: 1580,
            children: [
              {
                id: 'liliopsida',
                rank: 'Lớp (Class)',
                latin: 'Liliopsida',
                vi: 'Một lá mầm',
                count: 420,
                children: [
                  {
                    id: 'poales',
                    rank: 'Bộ (Order)',
                    latin: 'Poales',
                    vi: 'Bộ Hòa thảo',
                    count: 165,
                    children: [
                      {
                        id: 'poaceae',
                        rank: 'Họ (Family)',
                        latin: 'Poaceae',
                        vi: 'Họ Lúa',
                        count: 98,
                        children: [
                          { id: 'sp-lua-mua-noi', rank: 'Loài', latin: 'Oryza sativa', vi: 'Lúa mùa nổi', speciesId: 'lua-mua-noi', count: 2150 }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                id: 'magnoliopsida',
                rank: 'Lớp (Class)',
                latin: 'Magnoliopsida',
                vi: 'Hai lá mầm',
                count: 1160,
                children: [
                  {
                    id: 'myrtales',
                    rank: 'Bộ (Order)',
                    latin: 'Myrtales',
                    vi: 'Bộ Sim',
                    count: 84,
                    children: [
                      {
                        id: 'myrtaceae',
                        rank: 'Họ (Family)',
                        latin: 'Myrtaceae',
                        vi: 'Họ Sim',
                        count: 26,
                        children: [
                          { id: 'sp-tram', rank: 'Loài', latin: 'Melaleuca cajuputi', vi: 'Tràm cừ ĐBSCL', speciesId: 'tram', count: 1490 }
                        ]
                      }
                    ]
                  },
                  {
                    id: 'malpighiales',
                    rank: 'Bộ (Order)',
                    latin: 'Malpighiales',
                    vi: 'Bộ Sơ ri',
                    count: 92,
                    children: [
                      {
                        id: 'rhizophoraceae',
                        rank: 'Họ (Family)',
                        latin: 'Rhizophoraceae',
                        vi: 'Họ Đước',
                        count: 14,
                        children: [
                          { id: 'sp-duoc-doi', rank: 'Loài', latin: 'Rhizophora apiculata', vi: 'Đước đôi', speciesId: 'duoc-doi', count: 1240 }
                        ]
                      }
                    ]
                  },
                  {
                    id: 'proteales',
                    rank: 'Bộ (Order)',
                    latin: 'Proteales',
                    vi: 'Bộ Quắn hoa',
                    count: 19,
                    children: [
                      {
                        id: 'nelumbonaceae',
                        rank: 'Họ (Family)',
                        latin: 'Nelumbonaceae',
                        vi: 'Họ Sen',
                        count: 4,
                        children: [
                          { id: 'sp-sen-hong', rank: 'Loài', latin: 'Nelumbo nucifera', vi: 'Sen hồng', speciesId: 'sen-hong', count: 1870 }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'fungi',
        rank: 'Giới (Kingdom)',
        latin: 'Fungi',
        vi: 'Nấm & Bệnh cây',
        count: 177,
        children: [
          {
            id: 'ascomycota',
            rank: 'Ngành (Phylum)',
            latin: 'Ascomycota',
            vi: 'Nấm túi',
            count: 120,
            children: [
              {
                id: 'sordariomycetes',
                rank: 'Lớp (Class)',
                latin: 'Sordariomycetes',
                vi: 'Lớp Nấm nhân',
                count: 64,
                children: [
                  {
                    id: 'magnaporthales',
                    rank: 'Bộ (Order)',
                    latin: 'Magnaporthales',
                    vi: 'Bộ Đạo ôn',
                    count: 18,
                    children: [
                      {
                        id: 'pyriculariaceae',
                        rank: 'Họ (Family)',
                        latin: 'Pyriculariaceae',
                        vi: 'Họ Nấm đạo ôn',
                        count: 9,
                        children: [
                          { id: 'sp-dao-on', rank: 'Loài', latin: 'Pyricularia oryzae', vi: 'Bệnh đạo ôn', speciesId: 'dao-on', count: 1980 }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  var KG_DATA = window.WIKI_KG || {
    nodes: [
      { id: 'ray-nau', name: 'Rầy nâu', latin: 'Nilaparvata lugens', kind: 'Sâu hại', iucn: 'LC', group: 'insect', docCount: 42 },
      { id: 'lua-mua-noi', name: 'Lúa mùa nổi', latin: 'Oryza sativa', kind: 'Cây ký chủ', iucn: 'LC', group: 'plant', docCount: 58 },
      { id: 'nhen-soi', name: 'Nhện sói', latin: 'Pardosa pseudoannulata', kind: 'Thiên địch', iucn: 'LC', group: 'insect', docCount: 31 },
      { id: 'ong-ky-sinh', name: 'Ong ký sinh trứng rầy', latin: 'Anagrus nilaparvatae', kind: 'Thiên địch ký sinh', iucn: 'NE', group: 'insect', docCount: 24 },
      { id: 'bo-rua', name: 'Bọ rùa đỏ', latin: 'Micraspis discolor', kind: 'Thiên địch', iucn: 'NE', group: 'insect', docCount: 19 },
      { id: 'dao-on', name: 'Nấm đạo ôn', latin: 'Pyricularia oryzae', kind: 'Bệnh cây trồng', iucn: '—', group: 'disease', docCount: 37 },
      { id: 'virus-lun-co', name: 'Virus Lùn cỏ / Lùn xoắn lá', latin: 'Rice grassy stunt virus', kind: 'Mầm bệnh virus', iucn: '—', group: 'disease', docCount: 16 },
      { id: 'ruong-lua', name: 'Hệ sinh thái Ruộng lúa ĐBSCL', latin: 'Agro-ecosystem Oryza', kind: 'Sinh cảnh', iucn: '—', group: 'habitat', docCount: 94 },
      { id: 'diaphorina', name: 'Rầy chổng cánh', latin: 'Diaphorina citri', kind: 'Véc-tơ', iucn: 'NE', group: 'insect', docCount: 28 },
      { id: 'greening', name: 'Bệnh Vàng lá Greening', latin: 'Candidatus Liberibacter asiaticus', kind: 'Vi khuẩn gây hại', iucn: '—', group: 'disease', docCount: 33 },
      { id: 'cam-sanh', name: 'Cam sành / Quýt ĐBSCL', latin: 'Citrus reticulata', kind: 'Cây có múi', iucn: 'LC', group: 'plant', docCount: 27 },
      { id: 'tamarixia', name: 'Ong ký sinh rầy chổng cánh', latin: 'Tamarixia radiata', kind: 'Thiên địch', iucn: 'NE', group: 'insect', docCount: 22 },
      { id: 'tram', name: 'Tràm cừ ĐBSCL', latin: 'Melaleuca cajuputi', kind: 'Thực vật ngập nước', iucn: 'LC', group: 'plant', docCount: 34 },
      { id: 'sen-hong', name: 'Sen hồng Đồng Tháp', latin: 'Nelumbo nucifera', kind: 'Thực vật thủy sinh', iucn: 'LC', group: 'plant', docCount: 29 },
      { id: 'ong-mat', name: 'Ong mật phương Đông', latin: 'Apis cerana', kind: 'Thụ phấn', iucn: 'LC', group: 'insect', docCount: 21 }
    ],
    edges: [
      { id: 'e1', source: 'nhen-soi', target: 'ray-nau', relation: 'PREYS_ON', label: 'Săn mồi', confidence: 0.96, doi: '10.1016/j.biocontrol.2022.104912', quote: 'Pardosa pseudoannulata khống chế rầy nâu tuổi 2-5 tại ruộng lúa ĐBSCL.' },
      { id: 'e2', source: 'ong-ky-sinh', target: 'ray-nau', relation: 'PARASITIZES', label: 'Ký sinh trứng', confidence: 0.94, doi: '10.1007/s10526-021-10105-4', quote: 'Anagrus nilaparvatae đạt tỷ lệ ký sinh trứng rầy nâu 38–62% trên ruộng ít phun thuốc.' },
      { id: 'e3', source: 'bo-rua', target: 'ray-nau', relation: 'PREYS_ON', label: 'Bắt rầy non', confidence: 0.89, doi: '10.1093/ee/nvaa124', quote: 'Micraspis discolor tiêu thụ rầy cám và rệp sáp trên tán lúa.' },
      { id: 'e4', source: 'ray-nau', target: 'lua-mua-noi', relation: 'HOST_OF', label: 'Chích hút ký chủ', confidence: 0.98, doi: '10.1111/jen.12890', quote: 'Nilaparvata lugens chích hút nhựa bẹ lúa gây hiện tượng cháy rầy.' },
      { id: 'e5', source: 'ray-nau', target: 'virus-lun-co', relation: 'VECTOR_OF', label: 'Truyền virus', confidence: 0.95, doi: '10.1094/PDIS-08-20-1710-RE', quote: 'Rầy nâu là véc-tơ truyền bền vững virus lùn cỏ (RGSV) và lùn xoắn lá (RRSV).' },
      { id: 'e6', source: 'virus-lun-co', target: 'lua-mua-noi', relation: 'PATHOGEN_OF', label: 'Gây bệnh lúa', confidence: 0.93, doi: '10.1094/PDIS-08-20-1710-RE', quote: 'Virus làm lúa lùn bụi, đẻ nhánh vô hiệu và giảm năng suất > 70%.' },
      { id: 'e7', source: 'dao-on', target: 'lua-mua-noi', relation: 'PATHOGEN_OF', label: 'Gây bệnh đạo ôn', confidence: 0.97, doi: '10.1016/j.cropro.2023.106218', quote: 'Pyricularia oryzae gây vết hình thoi trên lá và thối cổ bông lúa ĐBSCL.' },
      { id: 'e8', source: 'lua-mua-noi', target: 'ruong-lua', relation: 'THRIVES_IN', label: 'Sinh trưởng tại', confidence: 0.99, doi: '10.1016/j.agsy.2022.103455', quote: 'Lúa mùa nổi vươn thân thích nghi đồng lũ sâu An Giang và Đồng Tháp.' },
      { id: 'e9', source: 'nhen-soi', target: 'ruong-lua', relation: 'THRIVES_IN', label: 'Cư trú bờ ruộng', confidence: 0.91, doi: '10.1016/j.biocontrol.2022.104912', quote: 'Bờ ruộng trồng hoa giúp duy trì quần thể nhện sói qua mùa gặt.' },
      { id: 'e10', source: 'tamarixia', target: 'diaphorina', relation: 'PARASITIZES', label: 'Ký sinh rầy', confidence: 0.95, doi: '10.1007/s10526-022-10144-z', quote: 'Tamarixia radiata ký sinh ấu trùng tuổi 3-5 của Diaphorina citri.' },
      { id: 'e11', source: 'diaphorina', target: 'greening', relation: 'VECTOR_OF', label: 'Truyền HLB', confidence: 0.98, doi: '10.1094/PHYTO-05-21-0190-RVW', quote: 'Diaphorina citri truyền vi khuẩn gây bệnh vàng lá gân xanh trên cây có múi.' },
      { id: 'e12', source: 'greening', target: 'cam-sanh', relation: 'PATHOGEN_OF', label: 'Nhiễm bệnh', confidence: 0.96, doi: '10.1094/PHYTO-05-21-0190-RVW', quote: 'Gây vàng lá gân xanh, lệch múi trái trên cam sành Vĩnh Long – Hậu Giang.' },
      { id: 'e13', source: 'diaphorina', target: 'cam-sanh', relation: 'HOST_OF', label: 'Chích hút đọt non', confidence: 0.92, doi: '10.1093/jee/toab112', quote: 'Rầy chổng cánh đẻ trứng và chích hút trên đọt non cam quýt.' },
      { id: 'e14', source: 'ong-mat', target: 'tram', relation: 'POLLINATES', label: 'Thụ phấn & mật', confidence: 0.91, doi: '10.1080/00218839.2021.1932011', quote: 'Ong mật Apis cerana thụ phấn hoa tràm rừng U Minh và Trà Sư.' },
      { id: 'e15', source: 'ong-mat', target: 'sen-hong', relation: 'POLLINATES', label: 'Thụ phấn hoa sen', confidence: 0.88, doi: '10.1016/j.apidae.2020.04.009', quote: 'Thụ phấn tự nhiên cho đầm sen hồng Đồng Tháp Mười.' },
      { id: 'e16', source: 'nhen-soi', target: 'bo-rua', relation: 'SYMBIOTIC_WITH', label: 'Đồng hỗ trợ IPM', confidence: 0.78, doi: '10.1016/j.biocontrol.2022.104912', quote: 'Tổ hợp thiên địch đa tầng giúp giữ mật số rầy dưới ngưỡng kinh tế.' }
    ]
  };

  var ECOLOGY_PROFILES = window.WIKI_ECOLOGY || {
    'ray-nau': {
      functionalGroups: ['Sâu hại chính trên lúa', 'Véc-tơ truyền virus', 'Côn trùng di cư gió mùa'],
      salinity: '0 – 1,5‰ (khu vực nước ngọt / phù sa)',
      ph: '5,5 – 7,0',
      temp: '25 – 30°C (bùng phát mạnh khi ẩm độ > 80%)',
      floodRegime: 'Đông Xuân & Hè Thu chuyên canh; giảm mật số khi xả lũ rửa đồng',
      provinces: [
        { name: 'An Giang', density: 92 },
        { name: 'Đồng Tháp', density: 88 },
        { name: 'Cần Thơ', density: 81 },
        { name: 'Long An', density: 74 },
        { name: 'Kiên Giang', density: 69 }
      ],
      hosts: ['Lúa mùa nổi (Oryza sativa)', 'Lúa cao sản OM5451 / Đài Thơm 8', 'Cỏ lồng vực (Echinochloa crus-galli)'],
      enemies: ['Nhện sói (Pardosa pseudoannulata)', 'Ong ký sinh trứng (Anagrus nilaparvatae)', 'Bọ xít mù xanh (Cyrtorhinus lividipennis)'],
      ipmNotes: 'Áp dụng "1 phải 5 giảm", né rầy theo bẫy đèn tự động, giữ bờ hoa thu hút ong ký sinh và không phun thuốc phổ rộng trong 40 ngày đầu sau sạ.'
    },
    'nhen-soi': {
      functionalGroups: ['Thiên địch bắt mồi đầu bảng', 'Chỉ thị sinh thái bờ ruộng'],
      salinity: '0 – 2,0‰',
      ph: '5,0 – 7,5',
      temp: '24 – 32°C',
      floodRegime: 'Di chuyển lên bờ cỏ hoặc gốc lúa khi ngập lũ, tái xâm nhập ruộng rất nhanh',
      provinces: [
        { name: 'Cần Thơ', density: 90 },
        { name: 'An Giang', density: 86 },
        { name: 'Đồng Tháp', density: 84 },
        { name: 'Hậu Giang', density: 79 }
      ],
      hosts: ['Bờ cỏ ruộng lúa (nơi trú ẩn)', 'Tán lúa giai đoạn đẻ nhánh – làm đòng'],
      enemies: ['Tiêu thụ rầy nâu (3–5 con/ngày)', 'Tiêu thụ sâu cuốn lá tuổi 1–2', 'Tiêu thụ bọ trĩ và muỗi hành'],
      ipmNotes: 'Bảo tồn thảm cỏ tự nhiên trên bờ bao; mỗi con nhện sói cái mang túi trứng cho 40–60 nhện con hỗ trợ kiểm soát rầy.'
    },
    'tram': {
      functionalGroups: ['Cây gỗ bản địa đất phèn', 'Sinh cảnh chim nước', 'Cây cho mật ong rừng'],
      salinity: '0 – 8,0‰ (chịu phèn nặng pH 3,2–5,5)',
      ph: '3,2 – 5,8 (đất phèn hoạt động)',
      temp: '26 – 34°C',
      floodRegime: 'Chịu ngập sâu 0,5 – 1,8 m trong mùa nước nổi (3–5 tháng)',
      provinces: [
        { name: 'An Giang (Trà Sư)', density: 95 },
        { name: 'Cà Mau (U Minh Hạ)', density: 93 },
        { name: 'Kiên Giang (U Minh Thượng)', density: 89 },
        { name: 'Long An (Láng Sen)', density: 78 }
      ],
      hosts: ['Sinh cảnh làm tổ của Cò, Diệc, Trích cồ, Điên điển', 'Nguồn phấn hoa cho Ong mật Apis cerana'],
      enemies: ['Sâu ăn lá tràm (ít gây chết cây)', 'Nguy cơ cháy rừng tràm mùa khô kiệt nước'],
      ipmNotes: 'Giữ mực nước điều tiết sinh thái mùa khô để bảo vệ tầng than bùn U Minh và giảm nguy cơ cháy.'
    },
    'duoc-doi': {
      functionalGroups: ['Cây ngập mặn tiên phong chắn sóng', 'Bãi ương dưỡng thủy sản'],
      salinity: '15 – 35‰ (nước mặn – lợ ven biển)',
      ph: '6,5 – 8,2',
      temp: '25 – 33°C',
      floodRegime: 'Ngập triều bán nhật nguyệt ven biển Đông & biển Tây',
      provinces: [
        { name: 'Cà Mau (Đất Mũi)', density: 97 },
        { name: 'Bạc Liêu', density: 82 },
        { name: 'Trà Vinh', density: 79 },
        { name: 'Bến Tre', density: 74 }
      ],
      hosts: ['Bãi sinh sản của Cua biển, Tôm sú, Cá thòi lòi, Vọp', 'Rừng phòng hộ đê biển'],
      enemies: ['Hà biển bám thân non', 'Sâu đục trụ mầm (Poecilips fallax)'],
      ipmNotes: 'Trồng dặm kết hợp mô hình Tôm – Rừng đạt chuẩn sinh thái quốc tế tại Ngọc Hiển, Năm Căn.'
    }
  };

  var LIFESTAGE_FEATURES = window.WIKI_LIFESTAGE || {
    'ray-nau': [
      { featureId: 101, featureName: 'Chiều dài cơ thể', stage: 'Trứng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Đồng Tháp', value: '0,8 – 1,0 mm', point: 'Đo trục dọc từ nắp trứng đến cực đáy (FR-69)', status: 'ĐãDuyệt' },
      { featureId: 102, featureName: 'Thời gian ủ trứng', stage: 'Trứng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'An Giang', value: '6 – 8 ngày', point: 'Theo dõi ở nhiệt độ 27±1°C trong bẹ lá lúa', status: 'ĐãDuyệt' },
      { featureId: 103, featureName: 'Số tuổi ấu trùng (rầy cám)', stage: 'ẤuTrùng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Cần Thơ', value: '5 tuổi (12 – 15 ngày)', point: 'Đếm số lần lột xác từ tuổi 1 đến tuổi 5', status: 'ĐãDuyệt' },
      { featureId: 104, featureName: 'Chiều dài cơ thể tuổi 5', stage: 'ẤuTrùng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Cần Thơ', value: '2,4 – 2,9 mm', point: 'Đo từ đỉnh đầu đến cuối bụng dưới kính lúp soi nổi', status: 'ĐãDuyệt' },
      { featureId: 105, featureName: 'Kiểu biến thái nhộng', stage: 'Nhộng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Toàn ĐBSCL', value: 'N/A (không áp dụng)', point: 'Bộ Cánh nửa biến thái không hoàn toàn, không qua giai đoạn nhộng', status: 'ĐãDuyệt', na: true },
      { featureId: 106, featureName: 'Chiều dài toàn thân (kể cánh)', stage: 'TrưởngThành', sex: 'Cái', morph: 'Cánh dài (Macropterous)', province: 'An Giang', value: '4,2 – 5,0 mm', point: 'Đo từ đỉnh đầu tới mút cánh trước xếp xuôi', status: 'ĐãDuyệt' },
      { featureId: 107, featureName: 'Chiều dài cơ thể (cánh ngắn)', stage: 'TrưởngThành', sex: 'Cái', morph: 'Cánh ngắn (Brachypterous)', province: 'Đồng Tháp', value: '3,1 – 3,6 mm', point: 'Đo từ đỉnh đầu tới chóp bụng', status: 'ĐãDuyệt' },
      { featureId: 108, featureName: 'Chiều dài cơ thể', stage: 'TrưởngThành', sex: 'Đực', morph: 'Cánh dài (Macropterous)', province: 'Long An', value: '3,6 – 4,1 mm', point: 'Đo từ đỉnh đầu tới mút cánh trước', status: 'ĐãDuyệt' },
      { featureId: 109, featureName: 'Sức đẻ trứng trung bình', stage: 'TrưởngThành', sex: 'Cái', morph: 'Cánh ngắn (Brachypterous)', province: 'Đồng Tháp', value: '250 – 450 trứng/cái', point: 'Đếm ổ trứng trong bẹ lá lúa giai đoạn đẻ nhánh', status: 'ChờDuyệt' }
    ],
    'sau-cuon-la': [
      { featureId: 201, featureName: 'Đường kính trứng', stage: 'Trứng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Tiền Giang', value: '0,9 – 1,0 mm', point: 'Đo trục dài trứng hình bầu dục dẹt mặt trên lá', status: 'ĐãDuyệt' },
      { featureId: 202, featureName: 'Chiều dài sâu non tuổi 5', stage: 'ẤuTrùng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Đồng Tháp', value: '14 – 18 mm', point: 'Đo khi sâu duỗi thẳng trên mặt thước milimet', status: 'ĐãDuyệt' },
      { featureId: 203, featureName: 'Chiều dài nhộng', stage: 'Nhộng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Long An', value: '9 – 11 mm', point: 'Đo nhộng màu nâu cánh gián trong bao lá cuốn', status: 'ĐãDuyệt' },
      { featureId: 204, featureName: 'Sải cánh trưởng thành', stage: 'TrưởngThành', sex: 'Cái', morph: 'Chuẩn', province: 'Sóc Trăng', value: '14 – 17 mm', point: 'Đo khoảng cách hai mút cánh trước khi ép tiêu bản', status: 'ĐãDuyệt' },
      { featureId: 205, featureName: 'Sải cánh trưởng thành', stage: 'TrưởngThành', sex: 'Đực', morph: 'Chuẩn', province: 'Sóc Trăng', value: '12 – 15 mm', point: 'Đo khoảng cách hai mút cánh trước (có chùm lông đen mép trước)', status: 'ĐãDuyệt' }
    ],
    'nhen-soi': [
      { featureId: 301, featureName: 'Đường kính kén trứng', stage: 'Trứng', sex: 'Cái', morph: 'Mang túi trứng', province: 'Cần Thơ', value: '4,5 – 5,8 mm', point: 'Đo túi trứng tròn màu xám trắng gắn ở tuyến nhả tơ', status: 'ĐãDuyệt' },
      { featureId: 302, featureName: 'Chiều dài nhện non mới nở', stage: 'ẤuTrùng', sex: 'KhôngPhânBiệt', morph: 'Bám lưng nhện mẹ', province: 'Hậu Giang', value: '1,2 – 1,5 mm', point: 'Đo phần đầu ngực + bụng trước khi tách đàn', status: 'ĐãDuyệt' },
      { featureId: 303, featureName: 'Giai đoạn nhộng', stage: 'Nhộng', sex: 'KhôngPhânBiệt', morph: 'Chuẩn', province: 'Toàn ĐBSCL', value: 'N/A (không áp dụng)', point: 'Bộ Nhện phát triển trực tiếp qua lột xác', status: 'ĐãDuyệt', na: true },
      { featureId: 304, featureName: 'Chiều dài thân trưởng thành', stage: 'TrưởngThành', sex: 'Cái', morph: 'Chuẩn', province: 'An Giang', value: '8,5 – 10,5 mm', point: 'Đo từ mép trước đầu ngực tới chóp bụng', status: 'ĐãDuyệt' },
      { featureId: 305, featureName: 'Chiều dài thân trưởng thành', stage: 'TrưởngThành', sex: 'Đực', morph: 'Chuẩn', province: 'An Giang', value: '7,0 – 8,2 mm', point: 'Đo kèm quan sát đôi xúc biện phình đen ở con đực', status: 'ĐãDuyệt' }
    ]
  };

  var BACKBONE_ROWS = window.WIKI_BACKBONE || [
    {
      taxonId: 'ray-nau',
      scientificName: 'Nilaparvata lugens',
      authorship: '(Stål, 1854)',
      viName: 'Rầy nâu',
      genus: 'Nilaparvata',
      source: 'GBIF',
      externalKey: '2054583',
      confidence: 100,
      matchStatus: 'Khớp',
      synonyms: ['Delphax lugens Stål, 1854', 'Liburnia sordescens Motschulsky, 1863'],
      vernaculars: ['Rầy nâu hại lúa (ĐBSCL)', 'Brown planthopper (EN)'],
      reason: 'Khớp chính xác 100% với GBIF Backbone (snapshot 12/2026) và Catalogue of Life.',
      lastEditor: 'U-EXP-021'
    },
    {
      taxonId: 'nhen-soi',
      scientificName: 'Pardosa pseudoannulata',
      authorship: '(Bösenberg & Strand, 1906)',
      viName: 'Nhện sói ruộng lúa',
      genus: 'Pardosa',
      source: 'GBIF',
      externalKey: '2146249',
      confidence: 99,
      matchStatus: 'Khớp',
      synonyms: ['Tarentula pseudoannulata Bösenberg & Strand, 1906', 'Lycosa pseudoannulata'],
      vernaculars: ['Nhện lùng', 'Nhện sói bắt mồi'],
      reason: 'Đã đối chiếu chéo World Spider Catalog qua COL.',
      lastEditor: 'U-EXP-021'
    },
    {
      taxonId: 'dao-on',
      scientificName: 'Pyricularia oryzae',
      authorship: 'Cavara, 1892',
      viName: 'Nấm đạo ôn',
      genus: 'Pyricularia',
      source: 'COL',
      externalKey: '4Q2B8',
      confidence: 86,
      matchStatus: 'CầnXemLại',
      synonyms: ['Magnaporthe oryzae B.C. Couch, 2002', 'Dactylaria oryzae'],
      vernaculars: ['Bệnh cháy lá (ĐBSCL)', 'Thối cổ bông'],
      reason: 'Cần thống nhất giữ tên anamorph Pyricularia oryzae hay teleomorph Magnaporthe oryzae theo ICN 2018.',
      lastEditor: 'U-MEM-104'
    },
    {
      taxonId: 'tram',
      scientificName: 'Melaleuca cajuputi',
      authorship: 'Powell, 1809',
      viName: 'Tràm cừ ĐBSCL',
      genus: 'Melaleuca',
      source: 'WFO',
      externalKey: 'wfo-0000239412',
      confidence: 100,
      matchStatus: 'Khớp',
      synonyms: ['Melaleuca leucadendra var. minor', 'Myrtus saligna'],
      vernaculars: ['Tràm gió', 'Tràm cừ (An Giang, Cà Mau)'],
      reason: 'Khớp WFO Plant List (phân loài Melaleuca cajuputi subsp. cumingiana tại ĐBSCL).',
      lastEditor: 'U-EXP-021'
    },
    {
      taxonId: 'lua-mua-noi',
      scientificName: 'Oryza sativa',
      authorship: 'L., 1753',
      viName: 'Lúa mùa nổi',
      genus: 'Oryza',
      source: 'WFO',
      externalKey: 'wfo-0000886730',
      confidence: 98,
      matchStatus: 'Khớp',
      synonyms: ['Oryza glutinosa Lour.', 'Oryza praecox'],
      vernaculars: ['Lúa nổi An Giang', 'Lúa ma (dạng hoang dại gần)'],
      reason: 'Khớp WFO; giống địa phương ĐBSCL giữ dưới cấp Cultivar/Ecotype.',
      lastEditor: 'U-ADM-008'
    },
    {
      taxonId: 'ca-tra-dau-ky-sinh',
      scientificName: 'Trichodina mekongensis',
      authorship: 'Đang kiểm định, 2025',
      viName: 'Trùng bánh xe ký sinh cá tra ĐBSCL',
      genus: 'Trichodina',
      source: 'NBDS',
      externalKey: '—',
      confidence: 0,
      matchStatus: 'ChưaCóTrongBackbone',
      synonyms: [],
      vernaculars: ['Trùng bánh xe vùng nước lợ'],
      reason: 'Ghi nhận thực địa ĐBSCL chưa có trong GBIF/COL; cho phép nhập theo quy tắc BR-29.',
      lastEditor: 'U-MEM-104'
    },
    {
      taxonId: 'bo-xit-nham',
      scientificName: 'Leptocorisa oratorius',
      authorship: '(Fabricius, 1794)',
      viName: 'Bọ xít hôi (cần tách loài)',
      genus: 'Leptocorisa',
      source: 'GBIF',
      externalKey: '2049921',
      confidence: 62,
      matchStatus: 'KhôngKhớp',
      synonyms: ['Leptocorisa acuta (Thunberg, 1783) [nhầm lẫn thường gặp]'],
      vernaculars: ['Bọ xít dài hôi'],
      reason: 'Mẫu ĐBSCL có chấm đen mặt bụng đốt ngực sau khớp L. oratorius hơn L. acuta; đề nghị chuyên gia kiểm tra.',
      lastEditor: 'U-MEM-104'
    }
  ];

  var FALLBACK_OBSERVATIONS = [
    {
      id: 'OBS-2026-001',
      speciesId: 'ray-nau',
      speciesName: 'Rầy nâu',
      latin: 'Nilaparvata lugens',
      iucn: 'LC',
      sensitive: false,
      province: 'An Giang',
      district: 'Châu Phú',
      commune: 'Bình Mỹ',
      lat: 10.56241,
      lon: 105.22418,
      uncertaintyM: 25,
      elevationM: 3.2,
      depthM: null,
      ecoregion: 'Đồng bằng phù sa ngập lũ ĐBSCL',
      observedAt: '2026-02-14',
      seasonVn: 'Đông Xuân (Mùa khô)',
      seasonCode: 'mua_kho',
      basisOfRecord: 'HumanObservation',
      individualCount: 48,
      lifeStage: 'TrưởngThành',
      sex: 'Cái',
      habitat: 'Ruộng lúa',
      recordedBy: 'Nguyễn Minh Khoa (CTU)',
      reviewer: 'TS. Lê Thị Thảo Nguyên',
      license: 'CC BY 4.0',
      status: 'ĐãDuyệt',
      img: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_2.png',
      note: 'Ghi nhận mật độ rầy cánh dài ở giai đoạn lúa đẻ nhánh rộ, có sự hiện diện của nhện sói trên bờ ruộng.'
    },
    {
      id: 'OBS-2026-002',
      speciesId: 'seu-dau-do',
      speciesName: 'Sếu đầu đỏ phương Đông',
      latin: 'Grus antigone sharpii',
      iucn: 'VU',
      sensitive: true,
      province: 'Đồng Tháp',
      district: 'Tam Nông',
      commune: 'Phú Đức (VQG Tràm Chim)',
      lat: 10.71892,
      lon: 105.51436,
      uncertaintyM: 120,
      elevationM: 2.1,
      depthM: null,
      ecoregion: 'Đất ngập nước Đồng Tháp Mười',
      observedAt: '2026-03-04',
      seasonVn: 'Mùa khô',
      seasonCode: 'mua_kho',
      basisOfRecord: 'HumanObservation',
      individualCount: 4,
      lifeStage: 'TrưởngThành',
      sex: 'KhôngPhânBiệt',
      habitat: 'Đất ngập nước',
      recordedBy: 'Trạm kiểm lâm VQG Tràm Chim',
      reviewer: 'PGS.TS. Võ Hoàng Trí',
      license: 'CC BY-NC 4.0',
      status: 'ĐãDuyệt',
      img: '../assets/stitch/p_redlist_s_ch_v_b_o_t_n_iucn_sach_do_biosphere_wiki_bscl/image_1.png',
      note: 'Đàn 4 cá thể kiếm ăn củ năng kim tại phân khu A4. Tọa độ gốc tự động làm mờ ô lưới 5×5 km với công chúng.'
    },
    {
      id: 'OBS-2026-003',
      speciesId: 'ca-tra-dau',
      speciesName: 'Cá tra dầu Mekong',
      latin: 'Pangasianodon gigas',
      iucn: 'CR',
      sensitive: true,
      province: 'An Giang',
      district: 'Tân Châu',
      commune: 'Vĩnh Xương (Nhánh sông Tiền)',
      lat: 10.89215,
      lon: 105.19842,
      uncertaintyM: 500,
      elevationM: null,
      depthM: 11.5,
      ecoregion: 'Sông chính Mekong',
      observedAt: '2026-01-22',
      seasonVn: 'Chuyển mùa',
      seasonCode: 'chuyen_mua',
      basisOfRecord: 'MachineObservation',
      individualCount: 1,
      lifeStage: 'TrưởngThành',
      sex: 'KhôngPhânBiệt',
      habitat: 'Sông/kênh lớn',
      recordedBy: 'Trạm quan trắc thủy sinh An Giang',
      reviewer: 'TS. Lê Thị Thảo Nguyên',
      license: 'CC BY-NC 4.0',
      status: 'ĐãDuyệt',
      img: '../assets/stitch/p_redlist_s_ch_v_b_o_t_n_iucn_sach_do_biosphere_wiki_bscl/image_2.png',
      note: 'Ghi nhận qua cảm biến thủy âm và thả về tự nhiên an toàn; bắt buộc ẩn tọa độ hố sâu theo chuẩn bảo tồn CR.'
    },
    {
      id: 'OBS-2026-004',
      speciesId: 'duoc-doi',
      speciesName: 'Đước đôi',
      latin: 'Rhizophora apiculata',
      iucn: 'LC',
      sensitive: false,
      province: 'Cà Mau',
      district: 'Ngọc Hiển',
      commune: 'Đất Mũi',
      lat: 8.60412,
      lon: 104.73215,
      uncertaintyM: 15,
      elevationM: 0.8,
      depthM: null,
      ecoregion: 'Rừng ngập mặn ven biển bán đảo Cà Mau',
      observedAt: '2026-05-19',
      seasonVn: 'Mùa mưa',
      seasonCode: 'mua_mua',
      basisOfRecord: 'PreservedSpecimen',
      individualCount: 12,
      lifeStage: 'TrưởngThành',
      sex: 'KhôngPhânBiệt',
      habitat: 'Rừng ngập mặn',
      recordedBy: 'ThS. Lê Minh Hoàng',
      reviewer: 'TS. Lê Thị Thảo Nguyên',
      license: 'CC BY 4.0',
      status: 'ĐãDuyệt',
      img: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_3.png',
      note: 'Quần thể cây trưởng thành có trụ mầm phát triển mạnh dọc bãi bồi ven biển Tây.'
    },
    {
      id: 'OBS-2026-005',
      speciesId: 'nhen-soi',
      speciesName: 'Nhện sói',
      latin: 'Pardosa pseudoannulata',
      iucn: 'LC',
      sensitive: false,
      province: 'Cần Thơ',
      district: 'Ô Môn',
      commune: 'Thới An',
      lat: 10.11284,
      lon: 105.62109,
      uncertaintyM: 30,
      elevationM: 1.9,
      depthM: null,
      ecoregion: 'Đồng bằng sông Hậu',
      observedAt: '2026-06-11',
      seasonVn: 'Hè Thu (Mùa mưa)',
      seasonCode: 'mua_mua',
      basisOfRecord: 'HumanObservation',
      individualCount: 9,
      lifeStage: 'TrưởngThành',
      sex: 'Cái',
      habitat: 'Ruộng lúa',
      recordedBy: 'Nguyễn Minh Khoa (CTU)',
      reviewer: 'Đang chờ chuyên gia duyệt',
      license: 'CC BY 4.0',
      status: 'ChờDuyệt',
      img: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_3.png',
      note: 'Bản ghi đang ở hàng đợi kiểm duyệt 4 mắt (BR-02: chưa hiển thị cho Khách công khai).'
    },
    {
      id: 'OBS-2026-006',
      speciesId: 'rua-hop-lung-den',
      speciesName: 'Rùa hộp lưng đen',
      latin: 'Cuora amboinensis',
      iucn: 'EN',
      sensitive: true,
      province: 'Kiên Giang',
      district: 'U Minh Thượng',
      commune: 'Minh Thuận',
      lat: 9.59124,
      lon: 105.08731,
      uncertaintyM: 80,
      elevationM: 1.5,
      depthM: null,
      ecoregion: 'Rừng tràm than bùn U Minh Thượng',
      observedAt: '2026-07-02',
      seasonVn: 'Mùa mưa',
      seasonCode: 'mua_mua',
      basisOfRecord: 'HumanObservation',
      individualCount: 2,
      lifeStage: 'TrưởngThành',
      sex: 'KhôngPhânBiệt',
      habitat: 'Rừng tràm',
      recordedBy: 'Cộng tác viên U Minh Thượng',
      reviewer: 'Chưa gửi duyệt',
      license: 'CC BY-NC 4.0',
      status: 'Nháp',
      img: '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_2.png',
      note: 'Bản nháp thực địa cá nhân: loài EN được đánh dấu nhạy cảm tọa độ 5×5 km.'
    }
  ];

  function resolveAssetUrl(u, fallback) {
    var s = String(u || fallback || '').trim();
    if (!s) return '../assets/stitch/p09_b_n_atlas_13_t_nh_l_i_quan_s_t_wgs84_ban_do_biosphere_wiki_bscl/image_1.png';
    if (s.indexOf('http://') === 0 || s.indexOf('https://') === 0 || s.indexOf('../') === 0) return s;
    return '../' + s.replace(/^\/+/, '');
  }

  function normalizeStatusLabel(st) {
    var s = String(st || '').trim();
    if (s === 'DaDuyet' || s === 'ĐãDuyệt') return 'ĐãDuyệt';
    if (s === 'ChoDuyet1' || s === 'ChoDuyet2' || s === 'ChờDuyệt') return 'ChờDuyệt';
    if (s === 'Nhap' || s === 'Nháp') return 'Nháp';
    if (s === 'TuChoi' || s === 'TừChối') return 'TừChối';
    return s || 'ĐãDuyệt';
  }

  function normalizeObservation(o) {
    var sp = getSpeciesList().find(function (s) { return s.id === o.speciesId; });
    var lonVal = o.lon !== undefined ? o.lon : o.lng;
    var seasonText = o.seasonVn || o.season || 'Quanh năm';
    var fSeason = foldText(seasonText);
    var sCode = o.seasonCode || (fSeason.indexOf('kho') !== -1 ? 'mua_kho' : (fSeason.indexOf('mua') !== -1 ? 'mua_mua' : 'chuyen_mua'));
    var sens = o.sensitive !== undefined ? Boolean(o.sensitive) : Boolean(o.sensitiveBlurred || isSensitiveIucn(o.iucn));
    var stNorm = normalizeStatusLabel(o.status);
    return {
      id: o.id,
      speciesId: o.speciesId || 'ray-nau',
      speciesName: o.speciesName || (sp ? sp.name : 'Loài ĐBSCL'),
      latin: o.latin || (sp ? sp.latin : ''),
      iucn: o.iucn || (sp ? sp.iucn : 'LC'),
      sensitive: sens,
      sensitiveBlurred: Boolean(o.sensitiveBlurred),
      province: o.province || 'An Giang',
      district: o.district || '',
      commune: o.commune || '',
      lat: Number(o.lat),
      lon: Number(lonVal),
      uncertaintyM: o.uncertaintyM || (sens ? 5000 : 25),
      elevationM: o.elevationM !== undefined ? o.elevationM : 1.5,
      depthM: o.depthM !== undefined ? o.depthM : null,
      ecoregion: o.ecoregion || o.habitat || 'Đồng bằng sông Cửu Long',
      observedAt: o.observedAt || '2026-12-01',
      seasonVn: seasonText,
      seasonCode: sCode,
      basisOfRecord: o.basisOfRecord || 'HumanObservation',
      individualCount: o.individualCount || 1,
      lifeStage: o.lifeStage || 'TrưởngThành',
      sex: o.sex || 'KhôngPhânBiệt',
      habitat: o.habitat || 'Ruộng lúa',
      recordedBy: o.recordedBy || o.observer || 'Cộng tác viên ĐBSCL',
      reviewer: o.reviewer || (stNorm === 'ĐãDuyệt' ? 'Hội đồng kiểm duyệt 4 mắt' : 'Đang chờ duyệt'),
      license: o.license || 'CC BY 4.0',
      status: stNorm,
      img: resolveAssetUrl(o.img || (sp && sp.image), '../assets/stitch/p09_b_n_atlas_13_t_nh_l_i_quan_s_t_wgs84_ban_do_biosphere_wiki_bscl/image_1.png'),
      note: o.note || o.notes || ''
    };
  }

  var OBSERVATIONS_DATA = (Array.isArray(window.WIKI_OBSERVATIONS) && window.WIKI_OBSERVATIONS.length
    ? window.WIKI_OBSERVATIONS.map(normalizeObservation)
    : FALLBACK_OBSERVATIONS.slice());
  if (!OBSERVATIONS_DATA.some(function (o) { return o.status === 'Nháp'; })) {
    OBSERVATIONS_DATA.push(FALLBACK_OBSERVATIONS[FALLBACK_OBSERVATIONS.length - 1]);
  }

  var FALLBACK_MEDIA = [
    {
      id: 'MED-001',
      speciesId: 'ray-nau',
      speciesName: 'Rầy nâu',
      latin: 'Nilaparvata lugens',
      mediaType: 'image',
      viewAngle: 'dorsal',
      viewAngleLabel: 'Mặt lưng (Dorsal)',
      title: 'Rầy nâu trưởng thành cánh dài trên thân lúa',
      url: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_2.png',
      sourceOrg: 'Wikimedia Commons · ĐBSCL Field Lab',
      author: 'TS. Lê Thị Thảo Nguyên',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      mimeType: 'image/png',
      fileSizeLabel: '1,42 MB',
      embeddingDim: 768,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-002',
      speciesId: 'nhen-soi',
      speciesName: 'Nhện sói',
      latin: 'Pardosa pseudoannulata',
      mediaType: 'image',
      viewAngle: 'front',
      viewAngleLabel: 'Chính diện (Front)',
      title: 'Nhện sói rình mồi trên lá lúa mùa Hè Thu',
      url: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_3.png',
      sourceOrg: 'GBIF Species Media',
      author: 'Nguyễn Minh Khoa',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      mimeType: 'image/png',
      fileSizeLabel: '1,18 MB',
      embeddingDim: 768,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-003',
      speciesId: 'tram',
      speciesName: 'Tràm cừ ĐBSCL',
      latin: 'Melaleuca cajuputi',
      mediaType: 'image',
      viewAngle: 'whole',
      viewAngleLabel: 'Toàn thể (Whole)',
      title: 'Tiêu bản cành hoa & lá Tràm cừ Trà Sư',
      url: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png',
      sourceOrg: 'Phòng Tiêu bản Viện Sinh thái ĐBSCL',
      author: 'TS. Nguyễn Văn An',
      license: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      mimeType: 'image/png',
      fileSizeLabel: '2,05 MB',
      embeddingDim: 768,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-004',
      speciesId: 'duoc-doi',
      speciesName: 'Đước đôi',
      latin: 'Rhizophora apiculata',
      mediaType: 'image',
      viewAngle: 'lateral',
      viewAngleLabel: 'Mặt bên (Lateral)',
      title: 'Hệ rễ chống và trụ mầm Đước đôi Đất Mũi',
      url: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_3.png',
      sourceOrg: 'Trạm Nghiên cứu Mũi Cà Mau',
      author: 'ThS. Lê Minh Hoàng',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      mimeType: 'image/png',
      fileSizeLabel: '1,86 MB',
      embeddingDim: 768,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-005',
      speciesId: 'dao-on',
      speciesName: 'Bệnh đạo ôn',
      latin: 'Pyricularia oryzae',
      mediaType: 'image',
      viewAngle: 'closeup',
      viewAngleLabel: 'Cận cảnh (Closeup)',
      title: 'Vết bệnh đạo ôn hình thoi trên lá lúa Ô Môn',
      url: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png',
      sourceOrg: 'Phòng BVTV Cần Thơ',
      author: 'KS. Trần Thị Mai',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      mimeType: 'image/png',
      fileSizeLabel: '980 KB',
      embeddingDim: 768,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-006',
      speciesId: 'ray-nau',
      speciesName: 'Rầy nâu',
      latin: 'Nilaparvata lugens',
      mediaType: 'audio',
      viewAngle: 'ventral',
      viewAngleLabel: 'Âm rung thân lúa',
      title: 'Tín hiệu rung giao phối của Rầy nâu đực trên thân lúa (165–240 Hz)',
      url: '../assets/stitch/p07_360_h_s_360_th_c_th_sinh_h_c_r_y_n_u_biosphere_wiki_bscl/image_1.png',
      sourceOrg: 'Phòng Âm sinh học Cần Thơ (SD-4 Audio)',
      author: 'ThS. Phạm Minh Tuấn',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      mimeType: 'audio/wav',
      fileSizeLabel: '3,40 MB · 14 giây',
      embeddingDim: 512,
      freqHz: 210,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-007',
      speciesId: 'seu-dau-do',
      speciesName: 'Sếu đầu đỏ phương Đông',
      latin: 'Grus antigone sharpii',
      mediaType: 'audio',
      viewAngle: 'whole',
      viewAngleLabel: 'Tiếng gọi bầy',
      title: 'Bản thu âm tiếng kêu song ca Sếu đầu đỏ tại VQG Tràm Chim',
      url: '../assets/stitch/p_redlist_s_ch_v_b_o_t_n_iucn_sach_do_biosphere_wiki_bscl/image_1.png',
      sourceOrg: 'VQG Tràm Chim · Mạng âm thanh ĐBSCL',
      author: 'Ban Quản lý VQG Tràm Chim',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      mimeType: 'audio/ogg',
      fileSizeLabel: '4,85 MB · 22 giây',
      embeddingDim: 512,
      freqHz: 680,
      status: 'ĐãDuyệt'
    },
    {
      id: 'MED-008',
      speciesId: 'bo-rua',
      speciesName: 'Bọ rùa đỏ',
      latin: 'Micraspis discolor',
      mediaType: 'model3d',
      viewAngle: 'dorsal',
      viewAngleLabel: 'Mô hình 3D đối xứng',
      title: 'Mô hình hình thái 3D cánh cứng Bọ rùa (GLB Photogrammetry)',
      url: '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png',
      sourceOrg: 'Xưởng Số hóa Mẫu vật ĐBSCL',
      author: 'Kỹ sư Hình thái số CTU',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      mimeType: 'model/gltf-binary',
      fileSizeLabel: '12,6 MB',
      embeddingDim: 1024,
      status: 'ĐãDuyệt'
    }
  ];

  function normalizeMedia(m) {
    var sp = getSpeciesList().find(function (s) { return s.id === m.speciesId; });
    return {
      id: m.id,
      speciesId: m.speciesId || 'ray-nau',
      speciesName: m.speciesName || (sp ? sp.name : 'Loài ĐBSCL'),
      latin: m.latin || (sp ? sp.latin : ''),
      mediaType: m.mediaType || 'image',
      viewAngle: m.viewAngle || 'whole',
      viewAngleLabel: m.viewAngleLabel || m.anatomyPart || m.viewAngle || 'Toàn thể',
      title: m.title || m.caption || m.id,
      url: resolveAssetUrl(m.url || m.previewUrl, '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_2.png'),
      sourceOrg: m.sourceOrg || m.device || 'Kho SD-4 ĐBSCL',
      author: m.author || m.photographer || 'Cộng tác viên ĐBSCL',
      license: m.license || 'CC BY 4.0',
      licenseUrl: m.licenseUrl || 'https://creativecommons.org/licenses/by/4.0/',
      mimeType: m.mimeType || (m.mediaType === 'audio' ? 'audio/wav' : (m.mediaType === 'model3d' ? 'model/gltf-binary' : 'image/png')),
      fileSizeLabel: m.fileSizeLabel || (m.takenAt ? ('Chụp ' + m.takenAt) : 'Đã kiểm duyệt SD-4'),
      embeddingDim: m.embeddingDim !== undefined ? m.embeddingDim : (m.embeddingDims !== undefined ? m.embeddingDims : 768),
      freqHz: m.freqHz || 220,
      status: m.status || 'ĐãDuyệt'
    };
  }

  var MEDIA_ASSETS = (Array.isArray(window.WIKI_MEDIA) && window.WIKI_MEDIA.length
    ? window.WIKI_MEDIA.map(normalizeMedia)
    : FALLBACK_MEDIA);

  var FALLBACK_HERBARIUM = [
    {
      id: 'DBSCL-HB-0041',
      speciesId: 'tram',
      name: 'Tràm cừ ĐBSCL',
      latin: 'Melaleuca cajuputi',
      authorship: 'Powell, 1809',
      group: 'Thực vật ép khô',
      taxonomyPath: ['Plantae', 'Tracheophyta', 'Magnoliopsida', 'Myrtales', 'Myrtaceae', 'Melaleuca'],
      storageLocation: 'Phòng Tiêu bản Viện Sinh thái ĐBSCL · Tủ B2-04',
      collector: 'TS. Nguyễn Văn An',
      collectedDate: '2025-11-18',
      locality: 'Rừng tràm Trà Sư, Tịnh Biên, An Giang',
      provenance: 'Mẫu ép khô chuẩn hóa có nhãn Darwin Core & mã vạch rbcL/matK',
      specimenLicense: 'CC BY-NC 4.0',
      images: [
        { label: 'Mặt trước tờ tiêu bản (Whole)', src: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png' },
        { label: 'Sinh cảnh rừng tràm ngập nước', src: '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_1.png' }
      ],
      references: [
        { title: 'Hệ thực vật rừng ngập nước vùng Tứ giác Long Xuyên', citation: 'Nguyễn Văn An (2024). NXB Nông nghiệp TP.HCM.', doi: 'https://doi.org/10.1016/j.aquabot.2024.103789' },
        { title: 'GBIF Backbone Taxonomy — Melaleuca cajuputi', citation: 'GBIF Secretariat (2026). Checklist Dataset.', doi: 'https://doi.org/10.15468/39omei' }
      ]
    },
    {
      id: 'DBSCL-HB-0089',
      speciesId: 'duoc-doi',
      name: 'Đước đôi',
      latin: 'Rhizophora apiculata',
      authorship: 'Blume, 1827',
      group: 'Thực vật ép khô',
      taxonomyPath: ['Plantae', 'Tracheophyta', 'Magnoliopsida', 'Malpighiales', 'Rhizophoraceae', 'Rhizophora'],
      storageLocation: 'Trạm Nghiên cứu Mũi Cà Mau · Kệ M1-12',
      collector: 'ThS. Lê Minh Hoàng',
      collectedDate: '2026-01-09',
      locality: 'Bãi bồi Đất Mũi, Ngọc Hiển, Cà Mau',
      provenance: 'Mẫu cành lá kèm trụ mầm, xác nhận độ mặn đất bãi 28‰',
      specimenLicense: 'CC BY-NC 4.0',
      images: [
        { label: 'Mẫu cành & trụ mầm ép khô', src: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_3.png' },
        { label: 'Quần thể Đước đôi ven biển', src: '../assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_3.png' }
      ],
      references: [
        { title: 'Vai trò chắn sóng của Rhizophora apiculata tại bán đảo Cà Mau', citation: 'Lê Minh Hoàng & cs. (2025). Tạp chí Khoa học Biển.', doi: 'https://doi.org/10.1016/j.ecss.2025.108812' }
      ]
    },
    {
      id: 'DBSCL-PT-0112',
      speciesId: 'dao-on',
      name: 'Bệnh đạo ôn lá lúa',
      latin: 'Pyricularia oryzae',
      authorship: 'Cavara, 1892',
      group: 'Mẫu bệnh lý thực vật',
      taxonomyPath: ['Fungi', 'Ascomycota', 'Sordariomycetes', 'Magnaporthales', 'Pyriculariaceae', 'Pyricularia'],
      storageLocation: 'Phòng Bảo vệ Thực vật Cần Thơ · Tủ lạnh mẫu khô P3',
      collector: 'KS. Trần Thị Mai',
      collectedDate: '2026-02-27',
      locality: 'Ô Môn, Cần Thơ',
      provenance: 'Lá lúa giống Jasmine 85 có vết bệnh điển hình, đối chứng bào tử dưới kính hiển vi',
      specimenLicense: 'CC BY 4.0',
      images: [
        { label: 'Mẫu lá bệnh ép chuẩn', src: '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png' },
        { label: 'Bào tử nấm dưới kính hiển vi', src: '../assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_5.png' }
      ],
      references: [
        { title: 'Dịch tễ học bệnh đạo ôn lúa vùng ĐBSCL vụ Đông Xuân', citation: 'Trần Thị Mai (2025). Viện Lúa ĐBSCL.', doi: 'https://doi.org/10.1016/j.cropro.2023.106218' }
      ]
    },
    {
      id: 'DBSCL-HB-0205',
      speciesId: 'sen-hong',
      name: 'Sen hồng Đồng Tháp (Mẫu số hóa mới)',
      latin: 'Nelumbo nucifera',
      authorship: 'Gaertn., 1788',
      group: 'Thực vật thủy sinh',
      taxonomyPath: ['Plantae', 'Tracheophyta', 'Magnoliopsida', 'Proteales', 'Nelumbonaceae', 'Nelumbo'],
      // Cố tình để null các trường archive chưa đồng bộ để thể hiện đúng quy tắc trung thực HERBARIUM.md
      storageLocation: null,
      collector: null,
      collectedDate: null,
      locality: 'Tháp Mười, Đồng Tháp',
      provenance: null,
      specimenLicense: null,
      images: [
        { label: 'Ảnh số hóa lá & hoa sen', src: '../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_5.png' }
      ],
      references: [
        { title: 'Đa dạng di truyền Nelumbo nucifera tại Đồng Tháp Mười', citation: 'Tài liệu tham khảo đã duyệt trong kho chung.', doi: 'https://doi.org/10.1016/j.scienta.2024.112940' }
      ]
    }
  ];

  function normalizeHerbarium(h) {
    var sp = getSpeciesList().find(function (s) { return s.id === h.speciesId; });
    var imgSrc = resolveAssetUrl((h.images && h.images[0] && h.images[0].src) || h.previewUrl, '../assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png');
    var tax = Array.isArray(h.taxonomyPath) ? h.taxonomyPath : ['Biota', sp ? sp.order : 'ĐBSCL', h.latin || h.speciesName || ''];
    var refs = Array.isArray(h.references) ? h.references : (h.doiRef ? [{
      title: 'Tài liệu tham khảo đã duyệt · ' + (h.speciesName || h.name || h.id),
      citation: 'Kho tài liệu Biosphere Wiki ĐBSCL (đối chiếu BR-02).',
      doi: h.doiRef.indexOf('http') === 0 ? h.doiRef : ('https://doi.org/' + h.doiRef)
    }] : []);
    return {
      id: h.id || h.catalogNumber,
      speciesId: h.speciesId || 'tram',
      name: h.name || h.speciesName || h.id,
      latin: h.latin || (sp ? sp.latin : ''),
      authorship: h.authorship || (h.determiner ? ('Định loại: ' + h.determiner) : ''),
      group: h.group || h.habitat || 'Mẫu vật Herbarium',
      taxonomyPath: tax.filter(Boolean),
      storageLocation: h.storageLocation !== undefined ? h.storageLocation : h.institution,
      collector: h.collector,
      collectedDate: h.collectedDate !== undefined ? h.collectedDate : h.collectedAt,
      locality: h.locality || h.province,
      provenance: h.provenance !== undefined ? h.provenance : h.storageCondition,
      specimenLicense: h.specimenLicense !== undefined ? h.specimenLicense : h.license,
      images: Array.isArray(h.images) ? h.images : [{ label: h.notes || 'Tiêu bản số hóa', src: imgSrc }],
      references: refs
    };
  }

  var HERBARIUM_SPECIMENS = (Array.isArray(window.WIKI_HERBARIUM) && window.WIKI_HERBARIUM.length
    ? window.WIKI_HERBARIUM.map(normalizeHerbarium)
    : FALLBACK_HERBARIUM);

  // =========================================================================
  // P49 — genealogy.html (Cây phát sinh chủng loại & Xuất Newick)
  // =========================================================================
  function initGenealogy() {
    var container = document.getElementById('genealogy-app');
    if (!container) return;

    var rootSelect = document.getElementById('gen-root-select');
    var depthRange = document.getElementById('gen-depth-range');
    var depthLabel = document.getElementById('gen-depth-label');
    var searchInput = document.getElementById('gen-search-input');
    var viewSvgBtn = document.getElementById('gen-view-svg');
    var viewTreeBtn = document.getElementById('gen-view-tree');
    var svgStage = document.getElementById('gen-svg-stage');
    var treeStage = document.getElementById('gen-tree-stage');
    var newickPre = document.getElementById('gen-newick-output');
    var copyNewickBtn = document.getElementById('gen-copy-newick');
    var downloadNewickBtn = document.getElementById('gen-download-newick');
    var detailBox = document.getElementById('gen-node-detail');
    var breadcrumbBar = document.getElementById('gen-breadcrumb');

    var state = {
      rootId: new URLSearchParams(location.search).get('rootId') || 'dbscl-root',
      depth: 4,
      keyword: '',
      view: 'svg',
      selectedNode: null
    };

    function findNodeAndPath(node, id, path) {
      var curPath = path.concat([node]);
      if (node.id === id) return { node: node, path: curPath };
      var kids = node.children || [];
      for (var i = 0; i < kids.length; i++) {
        var found = findNodeAndPath(kids[i], id, curPath);
        if (found) return found;
      }
      return null;
    }

    function collectRoots(node, list, depth) {
      if (depth <= 4 && node.children && node.children.length) {
        list.push({ id: node.id, label: node.rank + ': ' + node.vi + ' (' + node.latin + ')' });
        node.children.forEach(function (c) { collectRoots(c, list, depth + 1); });
      }
    }

    if (rootSelect) {
      var roots = [];
      collectRoots(GENEALOGY_TREE_DATA, roots, 0);
      clearNode(rootSelect);
      roots.forEach(function (r) {
        rootSelect.appendChild(el('option', { value: r.id, text: r.label }));
      });
      rootSelect.value = findNodeAndPath(GENEALOGY_TREE_DATA, state.rootId, []) ? state.rootId : 'dbscl-root';
    }

    function toNewick(node, level, maxDepth) {
      var label = String(node.latin || node.id).replace(/[\s,();:]+/g, '_');
      var kids = node.children || [];
      if (!kids.length || level >= maxDepth) return label;
      return '(' + kids.map(function (c) { return toNewick(c, level + 1, maxDepth); }).join(',') + ')' + label;
    }

    function layoutTree(node, level, maxDepth, kw) {
      var lines = [];
      var yCounter = { v: 0 };
      function walk(n, d, parentPos) {
        var matchesKw = !kw || foldText(n.vi + ' ' + n.latin + ' ' + n.rank).indexOf(kw) !== -1;
        var kids = (d < maxDepth && n.children) ? n.children : [];
        var childPositions = [];
        kids.forEach(function (k) {
          var cp = walk(k, d + 1, null);
          if (cp) childPositions.push(cp);
        });
        var y;
        if (childPositions.length > 0) {
          y = (childPositions[0].y + childPositions[childPositions.length - 1].y) / 2;
        } else {
          yCounter.v += 1;
          y = yCounter.v * 46;
        }
        var x = 28 + d * 175;
        var item = { node: n, x: x, y: y, depth: d, match: matchesKw, children: childPositions };
        lines.push(item);
        return item;
      }
      var rootItem = walk(node, 0, null);
      return { root: rootItem, items: lines, maxY: Math.max(260, (yCounter.v + 1) * 46), maxX: Math.max(760, (maxDepth + 1) * 185) };
    }

    function selectNode(node, path) {
      state.selectedNode = node;
      if (breadcrumbBar) {
        clearNode(breadcrumbBar);
        path.forEach(function (p, idx) {
          if (idx > 0) breadcrumbBar.appendChild(el('span', { className: 'text-on-surface-muted', text: '›' }));
          breadcrumbBar.appendChild(el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-ghost ds-btn-sm',
            text: p.vi,
            onClick: function () {
              state.rootId = p.id;
              if (rootSelect) rootSelect.value = p.id;
              render();
            }
          }));
        });
      }
      if (detailBox) {
        clearNode(detailBox);
        detailBox.appendChild(el('div', { className: 'flex flex-wrap items-center gap-2 mb-2' }, [
          el('span', { className: 'ds-badge', text: node.rank }),
          el('span', { className: 'ds-badge ds-badge--mono', text: Number(node.count || 0).toLocaleString('vi-VN') + ' bản ghi' })
        ]));
        detailBox.appendChild(el('h3', { className: 'font-headline text-headline-md text-on-surface', text: node.vi }));
        detailBox.appendChild(el('p', { className: 'font-headline italic text-body-lg text-primary-strong mb-3', text: node.latin }));
        detailBox.appendChild(el('p', {
          className: 'font-body text-body-md text-on-surface-muted mb-4',
          text: node.children && node.children.length
            ? 'Nhánh phân loại gồm ' + node.children.length + ' nhánh con trực tiếp theo chuẩn cây phát sinh GBIF Backbone.'
            : 'Nút lá cấp loài đã kiểm duyệt BR-02; hỗ trợ mở rộng đồ thị quan hệ sinh thái k-hop.'
        }));
        var actions = el('div', { className: 'flex flex-wrap gap-2' });
        if (node.children && node.children.length) {
          actions.appendChild(el('button', {
            type: 'button',
            className: 'ds-btn ds-btn-sm',
            text: 'Đặt làm nút gốc',
            onClick: function () {
              state.rootId = node.id;
              if (rootSelect) rootSelect.value = node.id;
              render();
            }
          }));
        }
        if (node.speciesId) {
          actions.appendChild(el('a', {
            href: 'species.html?id=' + encodeURIComponent(node.speciesId),
            className: 'ds-btn ds-btn-secondary ds-btn-sm',
            text: 'Hồ sơ loài'
          }));
          actions.appendChild(el('a', {
            href: 'knowledge-graph.html?id=' + encodeURIComponent(node.speciesId),
            className: 'ds-btn ds-btn-sm',
            text: 'Mở đồ thị sinh thái'
          }));
        }
        detailBox.appendChild(actions);
      }
    }

    function renderSvg(rootNode, pathPrefix) {
      if (!svgStage) return;
      clearNode(svgStage);
      var kw = foldText(state.keyword);
      var layout = layoutTree(rootNode, 0, state.depth, kw);
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + layout.maxX + ' ' + layout.maxY,
        class: 'w-full h-auto min-w-[680px]',
        role: 'img',
        'aria-label': 'Sơ đồ cây phát sinh chủng loại từ ' + rootNode.vi
      });

      function drawEdges(item) {
        item.children.forEach(function (ch) {
          var mx = (item.x + 128 + ch.x) / 2;
          var d = 'M ' + (item.x + 128) + ' ' + item.y + ' C ' + mx + ' ' + item.y + ', ' + mx + ' ' + ch.y + ', ' + ch.x + ' ' + ch.y;
          svg.appendChild(svgEl('path', {
            d: d,
            fill: 'none',
            stroke: 'var(--border-strong)',
            'stroke-width': '1.6'
          }));
          drawEdges(ch);
        });
      }
      drawEdges(layout.root);

      layout.items.forEach(function (item) {
        var n = item.node;
        var isSel = state.selectedNode && state.selectedNode.id === n.id;
        var g = svgEl('g', {
          transform: 'translate(' + item.x + ',' + (item.y - 17) + ')',
          style: 'cursor:pointer;opacity:' + (item.match ? '1' : '0.32'),
          tabindex: '0',
          role: 'button',
          'aria-label': n.rank + ' ' + n.vi + ' (' + n.latin + ')'
        });
        var rect = svgEl('rect', {
          x: '0', y: '0', width: '132', height: '34', rx: '10',
          fill: isSel ? 'var(--primary-strong)' : (n.speciesId ? 'var(--primary-soft)' : 'var(--surface)'),
          stroke: isSel ? 'var(--primary-strong)' : 'var(--primary)',
          'stroke-width': isSel ? '2' : '1.2'
        });
        var t1 = svgEl('text', {
          x: '10', y: '14',
          fill: isSel ? '#FFFFFF' : 'var(--ink)',
          'font-size': '10.5',
          'font-weight': '700',
          'font-family': 'var(--font-sans)',
          text: n.vi.length > 18 ? n.vi.slice(0, 17) + '…' : n.vi
        });
        var t2 = svgEl('text', {
          x: '10', y: '27',
          fill: isSel ? '#FAF6ED' : 'var(--muted)',
          'font-size': '9.2',
          'font-style': 'italic',
          'font-family': 'var(--font-serif)',
          text: n.latin.length > 20 ? n.latin.slice(0, 19) + '…' : n.latin
        });
        g.appendChild(rect);
        g.appendChild(t1);
        g.appendChild(t2);
        var onPick = function () {
          var found = findNodeAndPath(GENEALOGY_TREE_DATA, n.id, []);
          selectNode(n, found ? found.path : pathPrefix);
          renderSvg(rootNode, pathPrefix);
        };
        g.addEventListener('click', onPick);
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(); }
        });
        svg.appendChild(g);
      });
      svgStage.appendChild(svg);
    }

    function renderTreeList(rootNode, pathPrefix) {
      if (!treeStage) return;
      clearNode(treeStage);
      var kw = foldText(state.keyword);
      function buildUl(n, d) {
        var li = el('li', { className: 'py-1' });
        var hasKids = d < state.depth && n.children && n.children.length > 0;
        var match = !kw || foldText(n.vi + ' ' + n.latin + ' ' + n.rank).indexOf(kw) !== -1;
        var row = el('div', {
          className: 'flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border border-outline bg-surface-card' + (match ? '' : ' opacity-40')
        });
        var left = el('div', { className: 'flex flex-wrap items-center gap-2 min-w-0' });
        left.appendChild(el('span', { className: 'ds-badge ds-badge--mono', text: n.rank }));
        left.appendChild(el('button', {
          type: 'button',
          className: 'font-body text-title-md text-on-surface hover:text-primary-strong text-left',
          text: n.vi,
          onClick: function () {
            var found = findNodeAndPath(GENEALOGY_TREE_DATA, n.id, []);
            selectNode(n, found ? found.path : pathPrefix);
          }
        }));
        left.appendChild(el('span', { className: 'font-headline italic text-body-md text-on-surface-muted', text: n.latin }));
        row.appendChild(left);
        row.appendChild(el('span', { className: 'font-mono text-mono-sm text-primary-strong tabular-nums', text: Number(n.count || 0).toLocaleString('vi-VN') }));
        li.appendChild(row);
        if (hasKids) {
          var ul = el('ul', { className: 'pl-5 mt-1 border-l-2 border-outline space-y-1' });
          n.children.forEach(function (c) { ul.appendChild(buildUl(c, d + 1)); });
          li.appendChild(ul);
        }
        return li;
      }
      var rootUl = el('ul', { className: 'space-y-1' }, [buildUl(rootNode, 0)]);
      treeStage.appendChild(rootUl);
    }

    function render() {
      var found = findNodeAndPath(GENEALOGY_TREE_DATA, state.rootId, []) || { node: GENEALOGY_TREE_DATA, path: [GENEALOGY_TREE_DATA] };
      if (depthLabel) depthLabel.textContent = 'Độ sâu: ' + state.depth + ' bậc';
      if (newickPre) newickPre.textContent = toNewick(found.node, 0, state.depth) + ';';
      if (!state.selectedNode) selectNode(found.node, found.path);
      if (state.view === 'svg') {
        if (svgStage) svgStage.hidden = false;
        if (treeStage) treeStage.hidden = true;
        renderSvg(found.node, found.path);
      } else {
        if (svgStage) svgStage.hidden = true;
        if (treeStage) treeStage.hidden = false;
        renderTreeList(found.node, found.path);
      }
    }

    if (rootSelect) rootSelect.addEventListener('change', function () {
      state.rootId = rootSelect.value;
      state.selectedNode = null;
      render();
    });
    if (depthRange) depthRange.addEventListener('input', function () {
      state.depth = Number(depthRange.value) || 3;
      render();
    });
    if (searchInput) searchInput.addEventListener('input', function () {
      state.keyword = searchInput.value;
      render();
    });
    if (viewSvgBtn && viewTreeBtn) {
      viewSvgBtn.addEventListener('click', function () {
        state.view = 'svg';
        viewSvgBtn.setAttribute('aria-pressed', 'true');
        viewTreeBtn.setAttribute('aria-pressed', 'false');
        render();
      });
      viewTreeBtn.addEventListener('click', function () {
        state.view = 'tree';
        viewSvgBtn.setAttribute('aria-pressed', 'false');
        viewTreeBtn.setAttribute('aria-pressed', 'true');
        render();
      });
    }
    if (copyNewickBtn) copyNewickBtn.addEventListener('click', function () {
      copyText(newickPre ? newickPre.textContent : '', 'Đã sao chép chuỗi Newick (.nwk)');
    });
    if (downloadNewickBtn) downloadNewickBtn.addEventListener('click', function () {
      downloadTextFile('dbscl-phylogeny-' + state.rootId + '.nwk', (newickPre ? newickPre.textContent : ''), 'text/plain;charset=utf-8');
    });

    render();
  }

  // =========================================================================
  // P50 — knowledge-graph.html (Đồ thị tri thức GloBI k-hop)
  // =========================================================================
  function initKnowledgeGraph() {
    var root = document.getElementById('kg-app');
    if (!root) return;

    var seedSel = document.getElementById('kg-seed-select');
    var hopsBtns = document.querySelectorAll('[data-kg-hops]');
    var relChecks = document.querySelectorAll('[data-kg-rel]');
    var confSlider = document.getElementById('kg-conf-slider');
    var confLabel = document.getElementById('kg-conf-label');
    var svgBox = document.getElementById('kg-svg-stage');
    var panelBox = document.getElementById('kg-inspector');
    var trailBox = document.getElementById('kg-trail');
    var statsBox = document.getElementById('kg-stats');

    var initialSeed = new URLSearchParams(location.search).get('id') || 'ray-nau';
    if (!KG_DATA.nodes.some(function (n) { return n.id === initialSeed; })) initialSeed = 'ray-nau';

    var state = {
      seedId: initialSeed,
      hops: 1,
      minConf: 0.75,
      enabledRels: { PREYS_ON: true, PARASITIZES: true, POLLINATES: true, HOST_OF: true, PATHOGEN_OF: true, VECTOR_OF: true, THRIVES_IN: true, SYMBIOTIC_WITH: true },
      trail: [initialSeed],
      selectedEdge: null,
      selectedNodeId: initialSeed,
      zoom: 1,
      panX: 0,
      panY: 0
    };
    var zoomInBtn = document.getElementById('kg-zoom-in');
    var zoomOutBtn = document.getElementById('kg-zoom-out');
    var zoomResetBtn = document.getElementById('kg-zoom-reset');
    var zoomLabel = document.getElementById('kg-zoom-label');
    var activeSvg = null;
    var kgW = 880, kgH = 540, kgCx = 440, kgCy = 270;
    var dragState = { dragging: false, moved: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 };

    function applyKgViewBox() {
      if (!activeSvg) return;
      var nvw = kgW / state.zoom, nvh = kgH / state.zoom;
      var nvx = (kgW - nvw) / 2 + state.panX;
      var nvy = (kgH - nvh) / 2 + state.panY;
      activeSvg.setAttribute('viewBox', nvx.toFixed(1) + ' ' + nvy.toFixed(1) + ' ' + nvw.toFixed(1) + ' ' + nvh.toFixed(1));
      if (zoomLabel) zoomLabel.textContent = Math.round(state.zoom * 100) + '%';
    }

    window.addEventListener('pointermove', function (e) {
      if (!dragState.dragging || !activeSvg) return;
      var dx = e.clientX - dragState.startX;
      var dy = e.clientY - dragState.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragState.moved = true;
      if (!dragState.moved) return;
      var rect = activeSvg.getBoundingClientRect();
      var scaleX = rect.width ? (kgW / state.zoom) / rect.width : 1;
      var scaleY = rect.height ? (kgH / state.zoom) / rect.height : 1;
      state.panX = Math.max(-340, Math.min(340, dragState.origPanX - dx * scaleX));
      state.panY = Math.max(-260, Math.min(260, dragState.origPanY - dy * scaleY));
      applyKgViewBox();
    });
    window.addEventListener('pointerup', function () {
      if (!dragState.dragging) return;
      dragState.dragging = false;
      if (svgBox) svgBox.style.cursor = 'grab';
    });

    if (seedSel) {
      clearNode(seedSel);
      KG_DATA.nodes.forEach(function (n) {
        seedSel.appendChild(el('option', { value: n.id, text: n.name + ' (' + n.latin + ')' }));
      });
      seedSel.value = state.seedId;
    }

    function getSubgraph() {
      var visited = new Set([state.seedId]);
      var frontier = [state.seedId];
      var subEdges = [];
      var seenEdgeIds = new Set();

      for (var h = 0; h < state.hops; h++) {
        var next = [];
        KG_DATA.edges.forEach(function (e) {
          if (!state.enabledRels[e.relation] || e.confidence < state.minConf) return;
          var touchSource = frontier.indexOf(e.source) !== -1;
          var touchTarget = frontier.indexOf(e.target) !== -1;
          if (!touchSource && !touchTarget) return;
          if (!seenEdgeIds.has(e.id)) {
            seenEdgeIds.add(e.id);
            subEdges.push(e);
          }
          var other = touchSource ? e.target : e.source;
          if (!visited.has(other)) {
            visited.add(other);
            next.push(other);
          }
        });
        frontier = next;
      }

      var subNodes = KG_DATA.nodes.filter(function (n) { return visited.has(n.id); });
      return { nodes: subNodes, edges: subEdges };
    }

    function renderInspector(nodeId, edge) {
      if (!panelBox) return;
      clearNode(panelBox);
      if (edge) {
        var src = KG_DATA.nodes.find(function (n) { return n.id === edge.source; });
        var tgt = KG_DATA.nodes.find(function (n) { return n.id === edge.target; });
        panelBox.appendChild(el('div', { className: 'flex flex-wrap items-center gap-2 mb-2' }, [
          el('span', { className: 'ds-badge ds-badge--mono', text: edge.relation }),
          el('span', { className: 'ds-badge ds-badge--accent tabular-nums', text: 'Confidence: ' + edge.confidence.toFixed(2) })
        ]));
        panelBox.appendChild(el('h3', { className: 'font-headline text-headline-md text-on-surface mb-1', text: (src ? src.name : edge.source) + ' → ' + (tgt ? tgt.name : edge.target) }));
        panelBox.appendChild(el('p', { className: 'font-body text-label-sm text-primary-strong font-medium mb-3', text: 'Quan hệ: ' + edge.label }));
        panelBox.appendChild(el('blockquote', {
          className: 'p-3 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface-muted mb-3',
          text: '“' + edge.quote + '”'
        }));
        panelBox.appendChild(el('p', { className: 'font-mono text-mono-sm text-on-surface-muted mb-3', text: 'Nguồn DOI: https://doi.org/' + edge.doi }));
        panelBox.appendChild(el('a', {
          href: 'https://doi.org/' + edge.doi,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'ds-btn ds-btn-secondary ds-btn-sm',
          text: 'Mở bài báo gốc DOI ↗'
        }));
        return;
      }

      var node = KG_DATA.nodes.find(function (n) { return n.id === nodeId; }) || KG_DATA.nodes[0];
      panelBox.appendChild(el('div', { className: 'flex flex-wrap items-center gap-2 mb-2' }, [
        el('span', { className: 'ds-badge', text: node.kind }),
        el('span', { className: 'ds-badge ds-badge--mono', text: 'IUCN: ' + node.iucn })
      ]));
      panelBox.appendChild(el('h3', { className: 'font-headline text-headline-md text-on-surface', text: node.name }));
      panelBox.appendChild(el('p', { className: 'font-headline italic text-body-lg text-primary-strong mb-3', text: node.latin }));
      panelBox.appendChild(el('p', {
        className: 'font-body text-body-md text-on-surface-muted mb-4 tabular-nums',
        text: 'Liên kết ' + node.docCount + ' tài liệu trích dẫn đã kiểm duyệt (BR-02) trong kho Biodiversity KG ĐBSCL.'
      }));
      var btns = el('div', { className: 'flex flex-wrap gap-2' });
      if (node.id !== state.seedId) {
        btns.appendChild(el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-sm',
          text: 'Mở rộng nút này (+)',
          onClick: function () {
            state.seedId = node.id;
            state.selectedNodeId = node.id;
            state.selectedEdge = null;
            if (state.trail.indexOf(node.id) === -1) state.trail.push(node.id);
            if (seedSel) seedSel.value = node.id;
            render();
          }
        }));
      }
      if (node.group !== 'habitat') {
        btns.appendChild(el('a', {
          href: 'species-ecology.html?id=' + encodeURIComponent(node.id),
          className: 'ds-btn ds-btn-secondary ds-btn-sm',
          text: 'Sinh thái loài'
        }));
      }
      panelBox.appendChild(btns);
    }

    function render() {
      var sub = getSubgraph();
      if (confLabel) confLabel.textContent = state.minConf.toFixed(2);
      if (statsBox) {
        statsBox.textContent = sub.nodes.length + ' thực thể · ' + sub.edges.length + ' cạnh GloBI (' + state.hops + '-hop)';
      }
      if (trailBox) {
        clearNode(trailBox);
        state.trail.forEach(function (tid, i) {
          var n = KG_DATA.nodes.find(function (x) { return x.id === tid; });
          if (i > 0) trailBox.appendChild(el('span', { className: 'text-on-surface-muted', text: '→' }));
          trailBox.appendChild(el('button', {
            type: 'button',
            className: 'ds-chip',
            text: n ? n.name : tid,
            onClick: function () {
              state.seedId = tid;
              state.selectedNodeId = tid;
              state.selectedEdge = null;
              if (seedSel) seedSel.value = tid;
              render();
            }
          }));
        });
      }

      if (!svgBox) return;
      clearNode(svgBox);
      var w = kgW, h = kgH, cx = kgCx, cy = kgCy;
      var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'w-full h-auto min-h-[460px]', role: 'img', 'aria-label': 'Đồ thị tri thức sinh học ĐBSCL' });
      activeSvg = svg;
      applyKgViewBox();
      svg.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && e.target.closest('g[role="button"]')) return;
        dragState.dragging = true;
        dragState.moved = false;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.origPanX = state.panX;
        dragState.origPanY = state.panY;
        svgBox.style.cursor = 'grabbing';
      });
      var pos = {};
      pos[state.seedId] = { x: cx, y: cy };
      var others = sub.nodes.filter(function (n) { return n.id !== state.seedId; });
      others.forEach(function (n, idx) {
        var angle = (Math.PI * 2 * idx) / Math.max(1, others.length) - Math.PI / 2;
        var radius = idx % 2 === 0 ? 155 : 190;
        pos[n.id] = { x: cx + Math.cos(angle) * radius * 1.45, y: cy + Math.sin(angle) * radius * 0.96 };
      });

      sub.edges.forEach(function (e) {
        var p1 = pos[e.source], p2 = pos[e.target];
        if (!p1 || !p2) return;
        var isDangerEdge = e.relation === 'PATHOGEN_OF' || e.relation === 'VECTOR_OF';
        var isSymEdge = e.relation === 'POLLINATES' || e.relation === 'SYMBIOTIC_WITH' || e.relation === 'THRIVES_IN';
        var edgeColor = isDangerEdge ? 'var(--danger)' : (isSymEdge ? 'var(--accent)' : 'var(--primary)');
        var isActive = state.selectedEdge && state.selectedEdge.id === e.id;
        var line = svgEl('line', {
          x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
          stroke: edgeColor,
          'stroke-width': isActive ? '3.5' : '2',
          'stroke-opacity': isActive ? '1' : '0.72',
          style: 'cursor:pointer'
        });
        var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
        var pill = svgEl('g', { transform: 'translate(' + mx + ',' + my + ')', style: 'cursor:pointer' });
        pill.appendChild(svgEl('rect', {
          x: '-48', y: '-11', width: '96', height: '22', rx: '11',
          fill: isActive ? 'var(--primary-strong)' : 'var(--surface)',
          stroke: edgeColor,
          'stroke-width': '1'
        }));
        pill.appendChild(svgEl('text', {
          x: '0', y: '3.5', 'text-anchor': 'middle',
          fill: isActive ? '#FFFFFF' : 'var(--ink)',
          'font-size': '8.5', 'font-weight': '600', 'font-family': 'var(--font-mono)',
          text: e.relation
        }));
        var pickEdge = function () {
          state.selectedEdge = e;
          render();
          renderInspector(null, e);
        };
        line.addEventListener('click', pickEdge);
        pill.addEventListener('click', pickEdge);
        svg.appendChild(line);
        svg.appendChild(pill);
      });

      sub.nodes.forEach(function (n) {
        var p = pos[n.id];
        var isCenter = n.id === state.seedId;
        var isSel = !state.selectedEdge && state.selectedNodeId === n.id;
        var g = svgEl('g', {
          transform: 'translate(' + p.x + ',' + p.y + ')',
          style: 'cursor:pointer',
          tabindex: '0',
          role: 'button',
          'aria-label': n.name + ' (' + n.kind + ')'
        });
        g.appendChild(svgEl('circle', {
          r: isCenter ? '36' : '26',
          fill: isCenter ? 'var(--primary-strong)' : (n.group === 'disease' ? 'var(--danger-soft)' : 'var(--surface)'),
          stroke: isSel ? 'var(--accent)' : (n.group === 'disease' ? 'var(--danger)' : 'var(--primary)'),
          'stroke-width': isCenter || isSel ? '3' : '1.8'
        }));
        g.appendChild(svgEl('text', {
          y: isCenter ? '-2' : '3', 'text-anchor': 'middle',
          fill: isCenter ? '#FFFFFF' : 'var(--ink)',
          'font-size': isCenter ? '10.5' : '9.5', 'font-weight': '700', 'font-family': 'var(--font-sans)',
          text: n.name.length > 16 ? n.name.slice(0, 15) + '…' : n.name
        }));
        g.appendChild(svgEl('text', {
          y: isCenter ? '14' : '40', 'text-anchor': 'middle',
          fill: isCenter ? '#FAF6ED' : 'var(--muted)',
          'font-size': '8.5', 'font-family': 'var(--font-mono)',
          text: n.kind
        }));
        var pickNode = function () {
          state.selectedEdge = null;
          state.selectedNodeId = n.id;
          if (!isCenter) {
            state.seedId = n.id;
            state.panX = 0;
            state.panY = 0;
            if (state.trail.indexOf(n.id) === -1) state.trail.push(n.id);
            if (seedSel) seedSel.value = n.id;
          }
          render();
          renderInspector(n.id, null);
        };
        g.addEventListener('click', pickNode);
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickNode(); }
        });
        svg.appendChild(g);
      });

      svgBox.appendChild(svg);
      renderInspector(state.selectedNodeId, state.selectedEdge);
    }

    if (zoomInBtn) zoomInBtn.addEventListener('click', function () {
      state.zoom = Math.min(2.2, Number((state.zoom + 0.2).toFixed(2)));
      applyKgViewBox();
    });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', function () {
      state.zoom = Math.max(0.6, Number((state.zoom - 0.2).toFixed(2)));
      applyKgViewBox();
    });
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', function () {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      applyKgViewBox();
    });

    if (seedSel) seedSel.addEventListener('change', function () {
      state.seedId = seedSel.value;
      state.selectedNodeId = seedSel.value;
      state.selectedEdge = null;
      if (state.trail.indexOf(seedSel.value) === -1) state.trail.push(seedSel.value);
      render();
    });
    hopsBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.hops = Number(btn.dataset.kgHops) || 1;
        hopsBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        render();
      });
    });
    relChecks.forEach(function (chk) {
      chk.addEventListener('change', function () {
        state.enabledRels[chk.dataset.kgRel] = chk.checked;
        render();
      });
    });
    if (confSlider) confSlider.addEventListener('input', function () {
      state.minConf = Number(confSlider.value) || 0.7;
      render();
    });

    render();
  }

  // =========================================================================
  // P51 — species-ecology.html (Hồ sơ sinh thái 4 trục & Đề xuất)
  // =========================================================================
  function initSpeciesEcology() {
    var root = document.getElementById('ecology-app');
    if (!root) return;

    var speciesSel = document.getElementById('eco-species-select');
    var headerTitle = document.getElementById('eco-species-title');
    var headerLatin = document.getElementById('eco-species-latin');
    var groupsWrap = document.getElementById('eco-functional-groups');
    var envList = document.getElementById('eco-env-metrics');
    var provBars = document.getElementById('eco-province-bars');
    var hostList = document.getElementById('eco-hosts-list');
    var enemyList = document.getElementById('eco-enemies-list');
    var ipmBox = document.getElementById('eco-ipm-note');
    var propForm = document.getElementById('eco-proposal-form');
    var propList = document.getElementById('eco-proposals-list');

    var STORE_KEY = 'wiki_eco_proposals_v1';
    var availableIds = Object.keys(ECOLOGY_PROFILES);
    var activeId = new URLSearchParams(location.search).get('id');
    if (!activeId || !ECOLOGY_PROFILES[activeId]) activeId = availableIds[0];

    var allSpecies = getSpeciesList();
    if (speciesSel) {
      clearNode(speciesSel);
      availableIds.forEach(function (id) {
        var sp = allSpecies.find(function (s) { return s.id === id; });
        speciesSel.appendChild(el('option', { value: id, text: sp ? sp.name + ' (' + sp.latin + ')' : id }));
      });
      speciesSel.value = activeId;
    }

    function loadProposals() {
      try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (_) { return []; }
    }

    function renderProposals() {
      if (!propList) return;
      clearNode(propList);
      var role = getRole();
      var list = loadProposals().filter(function (p) { return p.speciesId === activeId; });
      if (!list.length) {
        propList.appendChild(el('p', { className: 'font-body text-body-md text-on-surface-muted', text: 'Chưa có đề xuất bổ sung cục bộ cho loài này.' }));
        return;
      }
      list.forEach(function (item) {
        var hiddenByBr02 = (role === 'guest' && item.status !== 'ĐãDuyệt');
        if (hiddenByBr02) return;
        propList.appendChild(el('div', { className: 'p-3 rounded-lg border border-outline bg-surface flex flex-col gap-1' }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('strong', { className: 'font-body text-label-lg text-on-surface', text: item.axis }),
            el('span', { className: 'ds-badge ds-badge--neutral', text: item.status + ' (BR-02)' })
          ]),
          el('p', { className: 'font-body text-body-md text-on-surface-muted', text: item.content }),
          el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', text: 'Người đề xuất: ' + item.author + ' · ' + item.createdAt })
        ]));
      });
    }

    function render() {
      var prof = ECOLOGY_PROFILES[activeId] || ECOLOGY_PROFILES[availableIds[0]];
      var sp = allSpecies.find(function (s) { return s.id === activeId; });
      if (headerTitle) headerTitle.textContent = sp ? sp.name : activeId;
      if (headerLatin) headerLatin.textContent = sp ? sp.latin : '';

      if (groupsWrap) {
        clearNode(groupsWrap);
        prof.functionalGroups.forEach(function (g) {
          groupsWrap.appendChild(el('span', { className: 'ds-badge', text: g }));
        });
      }
      if (envList) {
        clearNode(envList);
        [
          ['Ngưỡng độ mặn', prof.salinity],
          ['Ngưỡng pH đất / nước', prof.ph],
          ['Nhiệt độ thích nghi', prof.temp],
          ['Chế độ ngập lũ / mùa vụ', prof.floodRegime]
        ].forEach(function (row) {
          envList.appendChild(el('div', { className: 'p-3 rounded-lg border border-outline bg-surface flex flex-col gap-1' }, [
            el('span', { className: 'font-body text-label-sm text-on-surface-muted', text: row[0] }),
            el('span', { className: 'font-body text-title-md text-on-surface tabular-nums', text: row[1] })
          ]));
        });
      }
      if (provBars) {
        clearNode(provBars);
        prof.provinces.forEach(function (p) {
          var barFill = el('div', { className: 'ds-progress-bar' });
          barFill.style.width = p.density + '%';
          provBars.appendChild(el('div', { className: 'flex flex-col gap-1' }, [
            el('div', { className: 'flex justify-between font-body text-label-sm' }, [
              el('span', { className: 'text-on-surface font-medium', text: p.name }),
              el('span', { className: 'font-mono text-primary-strong tabular-nums', text: p.density + '%' })
            ]),
            el('div', { className: 'ds-progress' }, [barFill])
          ]));
        });
      }
      if (hostList) {
        clearNode(hostList);
        prof.hosts.forEach(function (h) {
          hostList.appendChild(el('li', { className: 'flex items-start gap-2 font-body text-body-md text-on-surface' }, [
            el('span', { className: 'text-primary-strong font-bold', text: '•' }),
            el('span', { text: h })
          ]));
        });
      }
      if (enemyList) {
        clearNode(enemyList);
        prof.enemies.forEach(function (e) {
          enemyList.appendChild(el('li', { className: 'flex items-start gap-2 font-body text-body-md text-on-surface' }, [
            el('span', { className: 'text-error font-bold', text: '•' }),
            el('span', { text: e })
          ]));
        });
      }
      if (ipmBox) ipmBox.textContent = prof.ipmNotes;
      renderProposals();
    }

    if (speciesSel) speciesSel.addEventListener('change', function () {
      activeId = speciesSel.value;
      render();
    });

    if (propForm) propForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var axis = document.getElementById('eco-prop-axis').value;
      var content = (document.getElementById('eco-prop-content').value || '').trim();
      if (!content) {
        toast('Thiếu nội dung', 'Vui lòng nhập chỉ số hoặc ghi chú sinh thái cần đề xuất.', true);
        return;
      }
      var list = loadProposals();
      list.unshift({
        speciesId: activeId,
        axis: axis,
        content: content,
        author: getRole(),
        status: 'ChờDuyệt',
        createdAt: new Date().toLocaleString('vi-VN')
      });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (_) {}
      document.getElementById('eco-prop-content').value = '';
      toast('Đã lưu đề xuất sinh thái', 'Bản ghi vào hàng đợi ChờDuyệt (BR-02), chờ chuyên gia thứ hai thẩm định (BR-06).');
      renderProposals();
    });

    window.addEventListener('wiki:role-change', renderProposals);
    render();
  }

  // =========================================================================
  // P52 — species-lifestage.html (Tab Giai đoạn sống & Giới tính FR-68)
  // =========================================================================
  function initSpeciesLifestage() {
    var root = document.getElementById('lifestage-app');
    if (!root) return;

    var spSel = document.getElementById('ls-species-select');
    var stageTabs = document.querySelectorAll('[data-ls-stage]');
    var sexSel = document.getElementById('ls-sex-filter');
    var tbody = document.getElementById('ls-table-body');
    var countEl = document.getElementById('ls-count-label');
    var addForm = document.getElementById('ls-add-form');

    var STORE_KEY = 'wiki_lifestage_custom_v1';
    var speciesOptions = [
      { id: 'ray-nau', name: 'Rầy nâu (Nilaparvata lugens)' },
      { id: 'sau-cuon-la', name: 'Sâu cuốn lá nhỏ (Cnaphalocrocis medinalis)' },
      { id: 'nhen-soi', name: 'Nhện sói (Pardosa pseudoannulata)' }
    ];

    var state = { speciesId: 'ray-nau', stage: 'all', sex: 'all' };

    if (spSel) {
      clearNode(spSel);
      speciesOptions.forEach(function (o) { spSel.appendChild(el('option', { value: o.id, text: o.name })); });
      spSel.value = state.speciesId;
    }

    function getRowsForSpecies(id) {
      var base = LIFESTAGE_FEATURES[id] || [];
      var extra = [];
      try { extra = JSON.parse(localStorage.getItem(STORE_KEY) || '[]').filter(function (x) { return x.speciesId === id; }); } catch (_) {}
      return base.concat(extra);
    }

    function render() {
      var role = getRole();
      var rows = getRowsForSpecies(state.speciesId).filter(function (r) {
        if (role === 'guest' && r.status !== 'ĐãDuyệt') return false;
        if (state.stage !== 'all' && r.stage !== state.stage) return false;
        if (state.sex !== 'all' && r.sex !== state.sex) return false;
        return true;
      });

      if (countEl) countEl.textContent = rows.length + ' chỉ số đặc trưng hiển thị (Vai trò: ' + role + ')';
      if (!tbody) return;
      clearNode(tbody);
      if (!rows.length) {
        tbody.appendChild(el('tr', null, [
          el('td', { colspan: '6', className: 'text-center text-on-surface-muted py-6', text: 'Không có đặc trưng khớp bộ lọc giai đoạn sống / giới tính.' })
        ]));
        return;
      }
      rows.forEach(function (r) {
        tbody.appendChild(el('tr', null, [
          el('td', { className: 'font-medium text-on-surface', text: r.featureName }),
          el('td', null, [el('span', { className: 'ds-badge', text: r.stage })]),
          el('td', { className: 'font-body text-label-sm', text: r.sex + (r.morph ? ' · ' + r.morph : '') }),
          el('td', { className: 'font-mono text-mono-md tabular-nums ' + (r.na ? 'text-on-surface-muted' : 'text-primary-strong font-semibold'), text: r.value }),
          el('td', { className: 'font-body text-label-sm text-on-surface-muted', text: r.point }),
          el('td', null, [
            el('span', { className: 'font-mono text-mono-sm block', text: r.province }),
            el('span', { className: 'ds-badge ' + (r.status === 'ĐãDuyệt' ? '' : 'ds-badge--neutral'), text: r.status })
          ])
        ]));
      });
    }

    if (spSel) spSel.addEventListener('change', function () { state.speciesId = spSel.value; render(); });
    stageTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.stage = tab.dataset.lsStage;
        stageTabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
        render();
      });
    });
    if (sexSel) sexSel.addEventListener('change', function () { state.sex = sexSel.value; render(); });

    if (addForm) addForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var featName = (document.getElementById('ls-in-name').value || '').trim();
      var stage = document.getElementById('ls-in-stage').value;
      var sex = document.getElementById('ls-in-sex').value;
      var morph = (document.getElementById('ls-in-morph').value || '').trim() || 'Chuẩn';
      var val = (document.getElementById('ls-in-value').value || '').trim();
      var point = (document.getElementById('ls-in-point').value || '').trim();
      var prov = document.getElementById('ls-in-province').value;

      if (!featName || !val || !point) {
        toast('Thiếu dữ liệu FR-69', 'Số đo bắt buộc phải đi kèm đơn vị và điểm đo chuẩn.', true);
        return;
      }
      // Chống trùng khóa chiều (Feature + Stage + Sex + Morph + Province)
      var dup = getRowsForSpecies(state.speciesId).some(function (r) {
        return foldText(r.featureName) === foldText(featName) && r.stage === stage && r.sex === sex && foldText(r.morph) === foldText(morph) && r.province === prov;
      });
      if (dup) {
        toast('Trùng khóa chiều FR-68', 'Tổ hợp Đặc trưng + Giai đoạn + Giới tính + Đa hình + Tỉnh đã tồn tại.', true);
        return;
      }
      var list = [];
      try { list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (_) {}
      list.push({
        speciesId: state.speciesId,
        featureId: Date.now(),
        featureName: featName,
        stage: stage,
        sex: sex,
        morph: morph,
        province: prov,
        value: val,
        point: point,
        status: 'ChờDuyệt'
      });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (_) {}
      addForm.reset();
      toast('Đã thêm đặc trưng giai đoạn sống', 'Lưu nháp ở trạng thái ChờDuyệt (chuyển vai trò Member/Expert để xem ngay).');
      render();
    });

    window.addEventListener('wiki:role-change', render);
    render();
  }

  // =========================================================================
  // P53 — taxonomic-backbone.html (C17 GBIF/COL/WFO & MoveToGenus)
  // =========================================================================
  function initTaxonomicBackbone() {
    var root = document.getElementById('backbone-app');
    if (!root) return;

    var statusChips = document.querySelectorAll('[data-bb-status]');
    var sourceSel = document.getElementById('bb-source-filter');
    var tbody = document.getElementById('bb-table-body');
    var checkForm = document.getElementById('bb-internal-form');
    var checkOut = document.getElementById('bb-internal-result');
    var moveForm = document.getElementById('bb-move-form');
    var auditLogBox = document.getElementById('bb-audit-log');

    var AUDIT_KEY = 'wiki_backbone_audit_v1';
    var state = { status: 'all', source: 'all', rows: BACKBONE_ROWS.slice() };

    function getAudits() {
      try { return JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]'); } catch (_) { return []; }
    }

    function pushAudit(action, detail) {
      var list = getAudits();
      list.unshift({
        time: new Date().toLocaleString('vi-VN'),
        actor: (window.WIKI_MANIFEST ? window.WIKI_MANIFEST.getUserProfile(getRole()).userId : getRole()),
        action: action,
        detail: detail
      });
      try { localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 12))); } catch (_) {}
      renderAudit();
    }

    function renderAudit() {
      if (!auditLogBox) return;
      clearNode(auditLogBox);
      var list = getAudits();
      if (!list.length) {
        auditLogBox.appendChild(el('li', { className: 'font-body text-body-md text-on-surface-muted', text: 'Chưa có thao tác đối chiếu / chuyển Chi nào trong phiên.' }));
        return;
      }
      list.forEach(function (a) {
        auditLogBox.appendChild(el('li', { className: 'ds-timeline-item' }, [
          el('div', { className: 'font-mono text-mono-sm text-primary-strong', text: a.time + ' · Actor: ' + a.actor + ' · ' + a.action }),
          el('div', { className: 'font-body text-body-md text-on-surface', text: a.detail })
        ]));
      });
    }

    function badgeClassFor(status) {
      if (status === 'Khớp') return 'ds-badge';
      if (status === 'KhôngKhớp') return 'ds-badge ds-badge--danger';
      if (status === 'CầnXemLại') return 'ds-badge ds-badge--accent';
      return 'ds-badge ds-badge--neutral';
    }

    function renderTable() {
      if (!tbody) return;
      clearNode(tbody);
      var currentActor = window.WIKI_MANIFEST ? window.WIKI_MANIFEST.getUserProfile(getRole()).userId : getRole();
      var rows = state.rows.filter(function (r) {
        if (state.status !== 'all' && r.matchStatus !== state.status) return false;
        if (state.source !== 'all' && r.source !== state.source) return false;
        return true;
      });
      rows.forEach(function (r) {
        var isSameEditor = r.lastEditor === currentActor;
        var canApprove = getRoleLevel() >= 2 && !isSameEditor && r.matchStatus !== 'Khớp';
        var synBox = el('div', { className: 'flex flex-col gap-1' });
        if (r.synonyms.length) {
          r.synonyms.forEach(function (s) { synBox.appendChild(el('span', { className: 'font-headline italic text-label-sm text-on-surface-muted', text: '= ' + s })); });
        } else {
          synBox.appendChild(el('span', { className: 'font-body text-label-sm text-on-surface-muted', text: 'Chưa có đồng nghĩa' }));
        }
        var btn = el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-secondary ds-btn-sm',
          disabled: !canApprove,
          text: isSameEditor ? 'Khóa tự duyệt (BR-06)' : (r.matchStatus === 'Khớp' ? 'Đã khóa khớp' : 'Xác nhận 4 mắt'),
          onClick: function () {
            r.matchStatus = 'Khớp';
            r.confidence = 100;
            r.lastEditor = currentActor;
            pushAudit('RecordBackboneMatch', 'Chuyên gia xác nhận 4 mắt khớp ' + r.scientificName + ' (' + r.source + ':' + r.externalKey + ').');
            toast('Đã xác nhận đối chiếu 4 mắt', r.scientificName + ' đã chuyển trạng thái Khớp.');
            renderTable();
          }
        });

        tbody.appendChild(el('tr', null, [
          el('td', null, [
            el('div', { className: 'font-body text-title-md text-on-surface', text: r.viName }),
            el('div', { className: 'font-headline italic text-body-md text-primary-strong', text: r.scientificName + ' ' + r.authorship })
          ]),
          el('td', null, [
            el('span', { className: 'ds-badge ds-badge--mono', text: r.source }),
            el('div', { className: 'font-mono text-mono-sm text-on-surface-muted mt-1', text: 'Key: ' + r.externalKey })
          ]),
          el('td', null, [
            el('span', { className: badgeClassFor(r.matchStatus), text: r.matchStatus }),
            el('div', { className: 'font-mono text-mono-sm mt-1 tabular-nums', text: 'Tin cậy: ' + r.confidence + '%' })
          ]),
          el('td', null, [synBox]),
          el('td', { className: 'font-body text-label-sm text-on-surface-muted max-w-[260px]', text: r.reason }),
          el('td', null, [btn])
        ]));
      });
    }

    statusChips.forEach(function (c) {
      c.addEventListener('click', function () {
        state.status = c.dataset.bbStatus;
        statusChips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        renderTable();
      });
    });
    if (sourceSel) sourceSel.addEventListener('change', function () { state.source = sourceSel.value; renderTable(); });

    if (checkForm && checkOut) checkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = (document.getElementById('bb-check-input').value || '').trim();
      var parts = raw.split(/\s+/);
      clearNode(checkOut);
      if (parts.length < 2) {
        checkOut.appendChild(el('span', { className: 'ds-badge ds-badge--neutral', text: 'ChưaĐốiChiếuĐược' }));
        checkOut.appendChild(el('p', { className: 'mt-2 text-body-md', text: 'Tên khoa học phải gồm ít nhất Chi + tính ngữ (vd: Nilaparvata lugens).' }));
        return;
      }
      var genus = parts[0], epithet = parts[1];
      var found = state.rows.find(function (r) { return r.scientificName.toLowerCase() === (genus + ' ' + epithet).toLowerCase(); });
      var genusExists = state.rows.some(function (r) { return r.genus.toLowerCase() === genus.toLowerCase() && r.matchStatus === 'Khớp'; });
      if (found) {
        checkOut.appendChild(el('span', { className: 'ds-badge', text: 'Khớp nội bộ' }));
        checkOut.appendChild(el('p', { className: 'mt-2 text-body-md', text: 'Trùng khớp với Taxon đã duyệt: ' + found.scientificName + ' (' + found.viName + ').' }));
      } else if (genusExists) {
        checkOut.appendChild(el('span', { className: 'ds-badge ds-badge--accent', text: 'Chưa có loài · Chi hợp lệ' }));
        checkOut.appendChild(el('p', { className: 'mt-2 text-body-md', text: 'Chi ' + genus + ' đã được duyệt trong kho; có thể thêm loài mới và gửi đối chiếu GBIF/COL.' }));
      } else {
        checkOut.appendChild(el('span', { className: 'ds-badge ds-badge--danger', text: 'KhôngKhớp / ChưaĐốiChiếuĐược' }));
        checkOut.appendChild(el('p', { className: 'mt-2 text-body-md', text: 'Không tìm thấy Chi ' + genus + ' trong danh lục đã duyệt (không tự suy diễn kết luận).' }));
      }
    });

    if (moveForm) moveForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var spId = document.getElementById('bb-move-species').value;
      var targetGenus = document.getElementById('bb-move-genus').value;
      var row = state.rows.find(function (r) { return r.taxonId === spId; });
      if (!row) return;
      var oldGenus = row.genus;
      row.genus = targetGenus;
      row.matchStatus = 'CầnXemLại';
      row.lastEditor = window.WIKI_MANIFEST ? window.WIKI_MANIFEST.getUserProfile(getRole()).userId : getRole();
      pushAudit('MoveToGenus (FR-75)', 'Chuyển ' + row.scientificName + ' từ Chi ' + oldGenus + ' sang Chi ' + targetGenus + '; giữ nguyên SpeciesId, chuyển trạng thái CầnXemLại (BR-07).');
      toast('Đã chuyển Chi (FR-75)', 'Hồ sơ giữ nguyên mã Taxon và chờ người thứ 2 duyệt lại (BR-06/BR-07).');
      renderTable();
    });

    window.addEventListener('wiki:role-change', renderTable);
    renderTable();
    renderAudit();
  }

  // =========================================================================
  // P54 — observations.html (Quan sát thực địa SD-2 & Bảo mật BR-02)
  // =========================================================================
  function initObservations() {
    var root = document.getElementById('observations-app');
    if (!root) return;

    var provSel = document.getElementById('obs-province-filter');
    var seasonSel = document.getElementById('obs-season-filter');
    var basisSel = document.getElementById('obs-basis-filter');
    var statusSel = document.getElementById('obs-status-filter');
    var searchIn = document.getElementById('obs-search-input');
    var gridBox = document.getElementById('obs-grid');
    var countEl = document.getElementById('obs-count-label');
    var gateNotice = document.getElementById('obs-br02-notice');
    var form = document.getElementById('obs-create-form');

    var STORE_KEY = 'wiki_user_observations_v1';

    function getAllObs() {
      var custom = [];
      try { custom = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (_) {}
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function') {
        var storeList = window.WIKI_STORE.getVisibleObservations().map(normalizeObservation);
        var seen = new Set(storeList.map(function (item) { return item.id; }));
        var extra = custom.concat(OBSERVATIONS_DATA).filter(function (item) { return !seen.has(item.id); });
        return storeList.concat(extra);
      }
      return custom.concat(OBSERVATIONS_DATA);
    }

    if (provSel) {
      var provs = Array.from(new Set(OBSERVATIONS_DATA.map(function (o) { return o.province; }))).sort();
      provs.forEach(function (p) { provSel.appendChild(el('option', { value: p, text: p })); });
    }

    function render() {
      var role = getRole();
      var level = getRoleLevel(role);
      var q = foldText(searchIn ? searchIn.value : '');
      var prov = provSel ? provSel.value : 'all';
      var sea = seasonSel ? seasonSel.value : 'all';
      var basis = basisSel ? basisSel.value : 'all';
      var st = statusSel ? statusSel.value : 'all';

      if (gateNotice) {
        gateNotice.textContent = level === 0
          ? 'Cổng BR-02 đang bật: Vai trò Khách chỉ xem bản ghi ĐãDuyệt, tọa độ loài IUCN VU/EN/CR tự động làm mờ ô lưới 5×5 km.'
          : 'Vai trò ' + role + ': Đang hiển thị cả bản ghi Nháp / ChờDuyệt trong phạm vi quyền. ' + (level < 2 ? 'Loài IUCN CR/EN/VU vẫn làm mờ 5×5 km.' : 'Đã mở tọa độ WGS84 gốc.');
      }

      var filtered = getAllObs().filter(function (o) {
        if (level === 0 && o.status !== 'ĐãDuyệt') return false;
        if (prov !== 'all' && o.province !== prov) return false;
        if (sea !== 'all' && o.seasonCode !== sea) return false;
        if (basis !== 'all' && o.basisOfRecord !== basis) return false;
        if (st !== 'all' && o.status !== st) return false;
        if (q && foldText(o.id + ' ' + o.speciesName + ' ' + o.latin + ' ' + o.province + ' ' + o.commune).indexOf(q) === -1) return false;
        return true;
      });

      if (countEl) countEl.textContent = 'Hiển thị ' + filtered.length + ' bản ghi xuất hiện SD-2';
      if (!gridBox) return;
      clearNode(gridBox);

      if (!filtered.length) {
        gridBox.appendChild(el('div', { className: 'ds-empty col-span-full' }, [
          el('p', { className: 'font-body text-body-lg', text: 'Không tìm thấy bản ghi quan sát phù hợp bộ lọc hiện tại.' })
        ]));
        return;
      }

      filtered.forEach(function (o) {
        var coord = formatCoordForRole(o.lat, o.lon, o.sensitive, role);
        var card = el('article', { className: 'ds-card is-interactive flex flex-col justify-between gap-3' });
        var imgWrap = el('div', { className: 'relative aspect-[16/10] rounded-lg overflow-hidden border border-outline bg-surface-2' }, [
          el('img', { src: o.img, alt: o.speciesName + ' tại ' + o.province, className: 'w-full h-full object-cover' }),
          el('span', { className: 'ds-badge ds-badge--mono absolute top-2 left-2', text: o.id }),
          el('span', { className: 'ds-badge ' + (o.sensitive ? 'ds-badge--danger' : 'ds-badge--solid') + ' absolute bottom-2 left-2', text: 'IUCN ' + o.iucn + (o.sensitive ? ' · Nhạy cảm' : '') })
        ]);
        var body = el('div', { className: 'flex flex-col gap-1.5' }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('span', { className: 'ds-badge ' + (o.status === 'ĐãDuyệt' ? '' : 'ds-badge--neutral'), text: o.status }),
            el('span', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', text: o.observedAt })
          ]),
          el('h3', { className: 'font-headline text-title-lg text-on-surface', text: o.speciesName }),
          el('p', { className: 'font-headline italic text-body-md text-primary-strong', text: o.latin }),
          el('p', { className: 'font-body text-label-sm text-on-surface-muted', text: o.commune + ', ' + o.district + ', ' + o.province }),
          el('p', { className: 'font-mono text-mono-sm tabular-nums ' + (coord.masked ? 'text-error' : 'text-on-surface-muted'), text: coord.text })
        ]);
        var foot = el('div', { className: 'pt-3 border-t border-outline flex items-center justify-between gap-2' }, [
          el('span', { className: 'font-mono text-mono-sm text-on-surface-muted', text: o.basisOfRecord + ' · n=' + o.individualCount }),
          el('a', { href: 'observation-detail.html?id=' + encodeURIComponent(o.id), className: 'ds-btn ds-btn-secondary ds-btn-sm', text: 'Chi tiết →' })
        ]);
        card.appendChild(imgWrap);
        card.appendChild(body);
        card.appendChild(foot);
        gridBox.appendChild(card);
      });
    }

    [provSel, seasonSel, basisSel, statusSel].forEach(function (s) {
      if (s) s.addEventListener('change', render);
    });
    if (searchIn) searchIn.addEventListener('input', render);

    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var spName = (document.getElementById('obs-in-species').value || '').trim();
      var prov = document.getElementById('obs-in-province').value;
      var lat = parseFloat(document.getElementById('obs-in-lat').value);
      var lon = parseFloat(document.getElementById('obs-in-lon').value);
      var dateVal = document.getElementById('obs-in-date').value;
      var seasonCode = document.getElementById('obs-in-season').value;
      var sensitive = document.getElementById('obs-in-sensitive').checked;
      var note = (document.getElementById('obs-in-note').value || '').trim();

      if (!spName || !isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180 || (lat === 0 && lon === 0)) {
        toast('Tọa độ WGS84 không hợp lệ', 'Vĩ độ [-90..90], kinh độ [-180..180] và khác (0,0) theo SD-2.', true);
        return;
      }
      if (dateVal && new Date(dateVal) > new Date()) {
        toast('Ngày ghi nhận không hợp lệ', 'Không cho phép ngày ở tương lai (SD-2).', true);
        return;
      }
      if (window.WIKI_STORE && typeof window.WIKI_STORE.submitObservation === 'function') {
        var created = window.WIKI_STORE.submitObservation({
          speciesId: 'ray-nau',
          speciesName: spName,
          latin: 'Bản ghi thực địa mới',
          iucn: sensitive ? 'VU' : 'LC',
          sensitive: sensitive,
          province: prov,
          district: 'Thực địa ĐBSCL',
          commune: 'Điểm khảo sát mới',
          lat: lat,
          lng: lon,
          observedAt: dateVal || '2026-12-18',
          seasonVn: seasonCode === 'mua_kho' ? 'Mùa khô' : (seasonCode === 'mua_mua' ? 'Mùa mưa' : 'Chuyển mùa'),
          seasonCode: seasonCode,
          basisOfRecord: 'HumanObservation',
          individualCount: 1,
          notes: note || 'Quan sát thực địa lưu trong WIKI_STORE.'
        });
        form.reset();
        toast('Đã gửi quan sát ' + (created && created.id ? created.id : '') + ' vào WIKI_STORE', 'Chuyển vai trò Thành viên/Chuyên gia ở dock để duyệt hoặc kiểm tra BR-02.');
        render();
        return;
      }
      var list = [];
      try { list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (_) {}
      var newId = 'OBS-2026-' + String(100 + list.length + 1);
      list.unshift({
        id: newId,
        speciesId: 'ray-nau',
        speciesName: spName,
        latin: 'Bản ghi thực địa mới',
        iucn: sensitive ? 'VU' : 'LC',
        sensitive: sensitive,
        province: prov,
        district: 'Thực địa ĐBSCL',
        commune: 'Điểm khảo sát mới',
        lat: lat,
        lon: lon,
        uncertaintyM: 20,
        elevationM: 2.0,
        depthM: null,
        ecoregion: 'Đồng bằng sông Cửu Long',
        observedAt: dateVal || '2026-12-18',
        seasonVn: seasonCode === 'mua_kho' ? 'Mùa khô' : (seasonCode === 'mua_mua' ? 'Mùa mưa' : 'Chuyển mùa'),
        seasonCode: seasonCode,
        basisOfRecord: 'HumanObservation',
        individualCount: 1,
        lifeStage: 'TrưởngThành',
        sex: 'KhôngPhânBiệt',
        habitat: 'Ruộng lúa',
        recordedBy: 'Thành viên phiên hiện tại',
        reviewer: 'Chưa duyệt',
        license: 'CC BY 4.0',
        status: 'Nháp',
        img: '../assets/stitch/p09_b_n_atlas_13_t_nh_l_i_quan_s_t_wgs84_ban_do_biosphere_wiki_bscl/image_1.png',
        note: note || 'Quan sát thực địa lưu nháp cục bộ.'
      });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (_) {}
      form.reset();
      toast('Đã tạo quan sát nháp ' + newId, 'Chuyển vai trò Thành viên/Chuyên gia ở dock góc phải để xem bản Nháp.');
      render();
    });

    window.addEventListener('wiki:role-change', render);
    window.addEventListener('wiki:rolechange', render);
    window.addEventListener('wiki:storechange', render);
    render();
  }

  // =========================================================================
  // P55 — observation-detail.html (Chi tiết quan sát & Làm mờ 5x5 km)
  // =========================================================================
  function initObservationDetail() {
    var root = document.getElementById('obs-detail-app');
    if (!root) return;

    var switcher = document.getElementById('obs-detail-switcher');
    var titleEl = document.getElementById('obs-d-title');
    var latinEl = document.getElementById('obs-d-latin');
    var badgeRow = document.getElementById('obs-d-badges');
    var coordAlert = document.getElementById('obs-d-coord-alert');
    var coordBox = document.getElementById('obs-d-coord-box');
    var dwcTable = document.getElementById('obs-d-dwc-body');
    var photoEl = document.getElementById('obs-d-photo');
    var mapSvgBox = document.getElementById('obs-d-map-svg');
    var noteEl = document.getElementById('obs-d-note');

    function getDetailPool() {
      var custom = [];
      try { custom = JSON.parse(localStorage.getItem('wiki_user_observations_v1') || '[]'); } catch (_) {}
      if (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function') {
        var storeList = window.WIKI_STORE.getVisibleObservations().map(normalizeObservation);
        var seen = new Set(storeList.map(function (item) { return item.id; }));
        var extra = custom.concat(OBSERVATIONS_DATA).filter(function (item) { return !seen.has(item.id); });
        return storeList.concat(extra);
      }
      return custom.concat(OBSERVATIONS_DATA);
    }

    var allObs = getDetailPool();
    var activeId = new URLSearchParams(location.search).get('id') || 'OBS-2026-002';

    if (switcher) {
      clearNode(switcher);
      allObs.forEach(function (o) {
        switcher.appendChild(el('option', { value: o.id, text: o.id + ' · ' + o.speciesName + ' (IUCN ' + o.iucn + ')' }));
      });
      if (!allObs.some(function (o) { return o.id === activeId; })) activeId = allObs[0].id;
      switcher.value = activeId;
    }

    function render() {
      allObs = getDetailPool();
      var role = getRole();
      var obs = allObs.find(function (o) { return o.id === activeId; }) || allObs[0];
      var coord = formatCoordForRole(obs.lat, obs.lon, obs.sensitive || obs.sensitiveBlurred, role);

      if (titleEl) titleEl.textContent = obs.speciesName + ' · ' + obs.id;
      if (latinEl) latinEl.textContent = obs.latin;
      if (photoEl) { photoEl.src = obs.img; photoEl.alt = obs.speciesName; }
      if (noteEl) noteEl.textContent = obs.note;

      if (badgeRow) {
        clearNode(badgeRow);
        badgeRow.appendChild(el('span', { className: 'ds-badge ds-badge--mono', text: obs.id }));
        badgeRow.appendChild(el('span', { className: 'ds-badge ' + (obs.sensitive ? 'ds-badge--danger' : ''), text: 'IUCN: ' + obs.iucn }));
        badgeRow.appendChild(el('span', { className: 'ds-badge ds-badge--neutral', text: obs.status }));
        badgeRow.appendChild(el('span', { className: 'ds-badge ds-badge--accent', text: obs.license }));
      }

      if (coordAlert) {
        clearNode(coordAlert);
        if (obs.sensitive && coord.masked) {
          coordAlert.className = 'p-4 rounded-xl border border-error/40 bg-error/10 text-on-surface flex flex-col gap-1';
          coordAlert.appendChild(el('strong', { className: 'text-error font-body text-title-md', text: 'Bảo mật tọa độ 5×5 km đang kích hoạt (IUCN ' + obs.iucn + ')' }));
          coordAlert.appendChild(el('p', { className: 'font-body text-body-md text-on-surface-muted', text: 'Vai trò hiện tại (' + role + ') chỉ xem được tâm ô lưới 5×5 km và tên tỉnh/huyện để ngăn săn bắt trái phép. Chuyển sang Chuyên gia ở dock góc phải để mở WGS84 chính xác.' }));
        } else {
          coordAlert.className = 'p-4 rounded-xl border border-primary/30 bg-primary/10 text-on-surface flex flex-col gap-1';
          coordAlert.appendChild(el('strong', { className: 'text-primary-strong font-body text-title-md', text: obs.sensitive ? 'Đã mở khóa tọa độ WGS84 gốc (Quyền ' + role + ')' : 'Tọa độ công khai chuẩn WGS84' }));
          coordAlert.appendChild(el('p', { className: 'font-body text-body-md text-on-surface-muted', text: 'Đáp ứng tiêu chuẩn Occurrence SD-2 với sai số GPS ±' + obs.uncertaintyM + ' m.' }));
        }
      }

      if (coordBox) coordBox.textContent = coord.text;

      if (dwcTable) {
        clearNode(dwcTable);
        var fields = [
          ['occurrenceID', obs.id],
          ['scientificName', obs.latin],
          ['province / district', obs.province + ' · ' + obs.district],
          ['locality (công khai)', coord.masked ? (obs.province + ' (Ẩn xã chi tiết)') : obs.commune],
          ['decimalLatitude / Longitude', coord.text],
          ['coordinateUncertaintyInMeters', coord.masked ? '5000 m (làm mờ 5×5 km)' : obs.uncertaintyM + ' m'],
          ['elevation / depth', (obs.elevationM !== null ? obs.elevationM + ' m' : '—') + ' / ' + (obs.depthM !== null ? obs.depthM + ' m' : '—')],
          ['eventDate / season_vn', obs.observedAt + ' (' + obs.seasonVn + ')'],
          ['basisOfRecord', obs.basisOfRecord],
          ['individualCount / lifeStage / sex', obs.individualCount + ' · ' + obs.lifeStage + ' · ' + obs.sex],
          ['recordedBy / reviewer', obs.recordedBy + ' / ' + obs.reviewer]
        ];
        fields.forEach(function (f) {
          dwcTable.appendChild(el('tr', null, [
            el('th', { className: 'font-mono text-mono-sm text-primary-strong w-[42%]', text: f[0] }),
            el('td', { className: 'font-body text-body-md tabular-nums', text: f[1] })
          ]));
        });
      }

      if (mapSvgBox) {
        clearNode(mapSvgBox);
        var svg = svgEl('svg', { viewBox: '0 0 420 240', class: 'w-full h-auto', role: 'img', 'aria-label': 'Sơ đồ lưới tọa độ quan sát ' + obs.id });
        for (var gx = 60; gx < 420; gx += 60) {
          svg.appendChild(svgEl('line', { x1: gx, y1: 0, x2: gx, y2: 240, stroke: 'var(--border)', 'stroke-dasharray': '3 3' }));
        }
        for (var gy = 60; gy < 240; gy += 60) {
          svg.appendChild(svgEl('line', { x1: 0, y1: gy, x2: 420, y2: gy, stroke: 'var(--border)', 'stroke-dasharray': '3 3' }));
        }
        var px = 120 + ((obs.lon - 104.5) * 160);
        var py = 200 - ((obs.lat - 8.5) * 70);
        px = Math.max(60, Math.min(360, px));
        py = Math.max(50, Math.min(190, py));

        if (coord.masked) {
          svg.appendChild(svgEl('rect', {
            x: px - 38, y: py - 38, width: 76, height: 76, rx: 6,
            fill: 'var(--danger-soft)', stroke: 'var(--danger)', 'stroke-width': '2', 'stroke-dasharray': '5 3'
          }));
          svg.appendChild(svgEl('text', {
            x: px, y: py + 4, 'text-anchor': 'middle', fill: 'var(--danger)',
            'font-family': 'var(--font-mono)', 'font-size': '10.5', 'font-weight': '700',
            text: 'LƯỚI 5×5 KM'
          }));
        } else {
          svg.appendChild(svgEl('circle', { cx: px, cy: py, r: 22, fill: 'var(--accent-soft)', stroke: 'var(--primary)', 'stroke-width': '1.5' }));
          svg.appendChild(svgEl('circle', { cx: px, cy: py, r: 6, fill: 'var(--primary-strong)', stroke: '#FFFFFF', 'stroke-width': '2' }));
          svg.appendChild(svgEl('text', {
            x: px, y: py - 28, 'text-anchor': 'middle', fill: 'var(--ink)',
            'font-family': 'var(--font-mono)', 'font-size': '10', 'font-weight': '700',
            text: obs.lat.toFixed(4) + ', ' + obs.lon.toFixed(4)
          }));
        }
        mapSvgBox.appendChild(svg);
      }
    }

    if (switcher) switcher.addEventListener('change', function () {
      activeId = switcher.value;
      render();
    });
    window.addEventListener('wiki:role-change', render);
    window.addEventListener('wiki:rolechange', render);
    window.addEventListener('wiki:storechange', render);
    render();
  }

  // =========================================================================
  // P56 — media-gallery.html (Thư viện Đa phương tiện SD-4)
  // =========================================================================
  function initMediaGallery() {
    var root = document.getElementById('media-app');
    if (!root) return;

    var typeChips = document.querySelectorAll('[data-med-type]');
    var angleSel = document.getElementById('med-angle-filter');
    var licSel = document.getElementById('med-license-filter');
    var gridBox = document.getElementById('med-grid');
    var countEl = document.getElementById('med-count-label');
    var modal = document.getElementById('med-modal');
    var modalBody = document.getElementById('med-modal-body');
    var modalClose = document.getElementById('med-modal-close');

    var state = { type: 'all', angle: 'all', license: 'all' };
    var audioCtx = null;

    function playBioTone(freq) {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) { toast('Trình duyệt không hỗ trợ WebAudio', 'Âm thanh minh họa dùng spectrogram SVG.', true); return; }
        if (!audioCtx) audioCtx = new Ctx();
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq || 240, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.9);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.95);
        toast('Đang phát mẫu âm sinh học', 'Tần số đặc trưng ' + (freq || 240) + ' Hz (mô phỏng SD-4).');
      } catch (_) {}
    }

    function openLightbox(item) {
      if (!modal || !modalBody) return;
      clearNode(modalBody);
      modalBody.appendChild(el('div', { className: 'flex flex-wrap items-center gap-2 mb-3' }, [
        el('span', { className: 'ds-badge ds-badge--mono', text: item.id }),
        el('span', { className: 'ds-badge', text: item.mediaType.toUpperCase() }),
        el('span', { className: 'ds-badge ds-badge--accent', text: item.viewAngleLabel }),
        el('span', { className: 'ds-badge ds-badge--neutral', text: item.license })
      ]));
      modalBody.appendChild(el('h2', { className: 'font-headline text-headline-md text-on-surface mb-1', text: item.title }));
      modalBody.appendChild(el('p', { className: 'font-headline italic text-body-md text-primary-strong mb-4', text: item.speciesName + ' (' + item.latin + ')' }));

      if (item.mediaType === 'audio') {
        var waveSvg = svgEl('svg', { viewBox: '0 0 400 100', class: 'w-full h-24 rounded-lg border border-outline bg-surface-2 mb-3' });
        for (var i = 0; i < 40; i++) {
          var bh = 16 + ((i * 19 + (item.freqHz || 200)) % 64);
          waveSvg.appendChild(svgEl('rect', { x: 8 + i * 9.6, y: 50 - bh / 2, width: 5, height: bh, rx: 2, fill: 'var(--primary)' }));
        }
        modalBody.appendChild(waveSvg);
        modalBody.appendChild(el('button', {
          type: 'button',
          className: 'ds-btn mb-4',
          text: '▶ Phát thử tần số ' + (item.freqHz || 240) + ' Hz',
          onClick: function () { playBioTone(item.freqHz); }
        }));
      } else {
        modalBody.appendChild(el('img', { src: item.url, alt: item.title, className: 'w-full max-h-[340px] object-contain rounded-xl border border-outline bg-surface-2 mb-4' }));
      }

      var meta = el('div', { className: 'grid grid-cols-2 gap-3 text-label-sm p-3 rounded-xl bg-surface-2 border border-outline' }, [
        el('div', null, [el('span', { className: 'text-on-surface-muted block', text: 'Tác giả / Nguồn' }), el('strong', { text: item.author + ' · ' + item.sourceOrg })]),
        el('div', null, [el('span', { className: 'text-on-surface-muted block', text: 'Vector Embedding (SD-4)' }), el('strong', { className: 'font-mono tabular-nums', text: item.embeddingDim + ' chiều (chỉ lộ số chiều)' })]),
        el('div', null, [el('span', { className: 'text-on-surface-muted block', text: 'Định dạng & Dung lượng' }), el('strong', { className: 'font-mono tabular-nums', text: item.mimeType + ' · ' + item.fileSizeLabel })]),
        el('div', null, [el('span', { className: 'text-on-surface-muted block', text: 'Giấy phép chuẩn' }), el('a', { href: safeHttpsUrl(item.licenseUrl) || '../pages/institute.html', target: '_blank', rel: 'noopener noreferrer', className: 'text-primary-strong underline', text: item.license })])
      ]);
      modalBody.appendChild(meta);
      modal.hidden = false;
    }

    function render() {
      var list = MEDIA_ASSETS.filter(function (m) {
        if (m.status !== 'ĐãDuyệt') return false;
        if (state.type !== 'all' && m.mediaType !== state.type) return false;
        if (state.angle !== 'all' && m.viewAngle !== state.angle) return false;
        if (state.license !== 'all' && m.license.indexOf(state.license) === -1) return false;
        return true;
      });
      if (countEl) countEl.textContent = list.length + ' tài nguyên media ĐãDuyệt (SD-4)';
      if (!gridBox) return;
      clearNode(gridBox);
      list.forEach(function (item) {
        var card = el('article', { className: 'ds-card is-interactive flex flex-col justify-between gap-3' });
        var mediaBox = el('div', { className: 'relative aspect-[4/3] rounded-lg overflow-hidden border border-outline bg-surface-2' }, [
          el('img', { src: item.url, alt: item.title, className: 'w-full h-full object-cover' }),
          el('span', { className: 'ds-badge ds-badge--solid absolute top-2 left-2', text: item.mediaType === 'image' ? 'Ảnh' : (item.mediaType === 'audio' ? 'Âm thanh' : 'Mô hình 3D') }),
          el('span', { className: 'ds-badge ds-badge--mono absolute bottom-2 right-2', text: item.viewAngle })
        ]);
        var info = el('div', { className: 'flex flex-col gap-1' }, [
          el('div', { className: 'flex items-center justify-between gap-2' }, [
            el('span', { className: 'font-mono text-mono-sm text-primary-strong', text: item.id }),
            el('span', { className: 'ds-badge ds-badge--accent', text: item.license })
          ]),
          el('h3', { className: 'font-body text-title-md text-on-surface', text: item.title }),
          el('p', { className: 'font-headline italic text-label-sm text-on-surface-muted', text: item.speciesName + ' · ' + item.latin }),
          el('p', { className: 'font-mono text-mono-sm text-on-surface-muted tabular-nums', text: 'Embedding: ' + item.embeddingDim + '-d · ' + item.fileSizeLabel })
        ]);
        var btn = el('button', {
          type: 'button',
          className: 'ds-btn ds-btn-secondary ds-btn-sm w-full',
          text: item.mediaType === 'audio' ? 'Nghe & Xem Spectrogram' : 'Xem chi tiết & Metadata',
          onClick: function () { openLightbox(item); }
        });
        card.appendChild(mediaBox);
        card.appendChild(info);
        card.appendChild(btn);
        gridBox.appendChild(card);
      });
    }

    typeChips.forEach(function (c) {
      c.addEventListener('click', function () {
        state.type = c.dataset.medType;
        typeChips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        render();
      });
    });
    if (angleSel) angleSel.addEventListener('change', function () { state.angle = angleSel.value; render(); });
    if (licSel) licSel.addEventListener('change', function () { state.license = licSel.value; render(); });
    if (modalClose && modal) modalClose.addEventListener('click', function () { modal.hidden = true; });
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) modal.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && !modal.hidden) modal.hidden = true; });

    render();
  }

  // =========================================================================
  // P57 — dataset-builder.html (Trình tạo Bộ dữ liệu & Manifest BR-02)
  // =========================================================================
  function initDatasetBuilder() {
    var root = document.getElementById('dataset-builder-app');
    if (!root) return;

    var groupSel = document.getElementById('dsb-group');
    var provSel = document.getElementById('dsb-province');
    var yearFromIn = document.getElementById('dsb-year-from');
    var yearToIn = document.getElementById('dsb-year-to');
    var typeSel = document.getElementById('dsb-record-type');
    var licSel = document.getElementById('dsb-license');

    var kpiSpecies = document.getElementById('dsb-kpi-species');
    var kpiObs = document.getElementById('dsb-kpi-obs');
    var kpiSensitive = document.getElementById('dsb-kpi-sensitive');
    var warnBox = document.getElementById('dsb-warning-box');
    var manifestPre = document.getElementById('dsb-manifest-json');

    var btnJson = document.getElementById('dsb-dl-manifest');
    var btnCsv = document.getElementById('dsb-dl-csv');
    var btnGeo = document.getElementById('dsb-dl-geojson');
    var btnArff = document.getElementById('dsb-dl-arff');

    function computeFiltered() {
      var g = groupSel ? groupSel.value : 'all';
      var p = provSel ? provSel.value : 'all';
      var yf = yearFromIn && yearFromIn.value ? Number(yearFromIn.value) : 2020;
      var yt = yearToIn && yearToIn.value ? Number(yearToIn.value) : 2026;
      if (yf > yt) { var tmp = yf; yf = yt; yt = tmp; }
      var recType = typeSel ? typeSel.value : 'species';
      var lic = licSel ? licSel.value : 'CC-BY-4.0';

      // BR-02: DatasetBuilder chỉ quét loài & quan sát ĐãDuyệt
      var spList = getSpeciesList().filter(function (s) {
        if (g !== 'all' && s.group !== g) return false;
        if (p !== 'all' && s.provinces.indexOf(p) === -1) return false;
        return true;
      });
      var obsList = OBSERVATIONS_DATA.filter(function (o) {
        if (o.status !== 'ĐãDuyệt') return false;
        var y = Number(o.observedAt.slice(0, 4));
        if (y < yf || y > yt) return false;
        if (p !== 'all' && o.province !== p) return false;
        return true;
      });
      var sensitiveCount = obsList.filter(function (o) { return o.sensitive; }).length +
        spList.filter(function (s) { return isSensitiveIucn(s.iucn); }).length;

      var warnings = [];
      if (sensitiveCount > 0) {
        warnings.push('Có ' + sensitiveCount + ' mục thuộc loài nhạy cảm (IUCN CR/EN/VU): không tái xuất bản tọa độ chi tiết; chỉ xuất tâm ô lưới 5×5 km.');
      }
      if (lic === 'internal-review') {
        warnings.push('Giấy phép internal-review: chỉ phục vụ kiểm định nội bộ, không phân phối ra ngoài.');
      }

      var manifest = {
        schema: 'kb-dataset-manifest/1',
        generatedAtUtc: new Date().toISOString(),
        source: 'wiki_insect_plant_SongCuuLong-A',
        approvedOnly: true,
        filters: { group: g, province: p === 'all' ? null : p, yearFrom: yf, yearTo: yt, recordType: recType, license: lic },
        counts: {
          species: spList.length,
          occurrencesApproved: obsList.length,
          ecologyRows: spList.length * 4,
          sensitiveItems: sensitiveCount
        },
        lineage: {
          catalogRoute: 'pages/explore.html',
          builderRoute: 'pages/dataset-builder.html',
          note: 'Số đếm chỉ tính bản ghi ĐãDuyệt (BR-02), loại trừ nháp/xóa và không chứa tọa độ thô trong manifest.'
        },
        warnings: warnings
      };

      return { spList: spList, obsList: obsList, sensitiveCount: sensitiveCount, manifest: manifest, recType: recType, lic: lic };
    }

    function render() {
      var res = computeFiltered();
      if (kpiSpecies) kpiSpecies.textContent = String(res.spList.length);
      if (kpiObs) kpiObs.textContent = String(res.obsList.length);
      if (kpiSensitive) kpiSensitive.textContent = String(res.sensitiveCount);
      if (manifestPre) manifestPre.textContent = JSON.stringify(res.manifest, null, 2);

      if (warnBox) {
        clearNode(warnBox);
        if (res.manifest.warnings.length) {
          warnBox.hidden = false;
          res.manifest.warnings.forEach(function (w) {
            warnBox.appendChild(el('div', { className: 'p-3 rounded-lg border border-error/40 bg-error/10 font-body text-body-md text-error', text: '[Cảnh báo] ' + w }));
          });
        } else {
          warnBox.hidden = true;
        }
      }
    }

    [groupSel, provSel, yearFromIn, yearToIn, typeSel, licSel].forEach(function (ctrl) {
      if (ctrl) ctrl.addEventListener('change', render);
    });

    if (btnJson) btnJson.addEventListener('click', function () {
      var res = computeFiltered();
      downloadTextFile('kb-dataset-manifest.json', JSON.stringify(res.manifest, null, 2), 'application/json;charset=utf-8');
    });

    if (btnCsv) btnCsv.addEventListener('click', function () {
      var res = computeFiltered();
      var role = getRole();
      var lines = ['taxonID,scientificName,vernacularName,iucnStatus,provinces,habitat,license'];
      res.spList.forEach(function (s) {
        lines.push([s.id, '"' + s.latin + '"', '"' + s.name + '"', s.iucn, '"' + s.provinces.join('; ') + '"', '"' + s.habitat + '"', res.lic].join(','));
      });
      if (res.recType === 'distribution') {
        lines = ['occurrenceID,scientificName,province,decimalLatitude,decimalLongitude,coordinateUncertaintyM,basisOfRecord,license'];
        res.obsList.forEach(function (o) {
          var c = formatCoordForRole(o.lat, o.lon, o.sensitive, role);
          lines.push([o.id, '"' + o.latin + '"', '"' + o.province + '"', c.lat, c.lon, c.masked ? 5000 : o.uncertaintyM, o.basisOfRecord, res.lic].join(','));
        });
      }
      downloadTextFile('dbscl-darwin-core.csv', '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
    });

    if (btnGeo) btnGeo.addEventListener('click', function () {
      var res = computeFiltered();
      var role = getRole();
      var fc = {
        type: 'FeatureCollection',
        features: res.obsList.map(function (o) {
          var c = formatCoordForRole(o.lat, o.lon, o.sensitive, role);
          return {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [c.lon, c.lat] },
            properties: { id: o.id, species: o.speciesName, latin: o.latin, iucn: o.iucn, masked5km: c.masked, province: o.province }
          };
        })
      };
      downloadTextFile('dbscl-occurrences.geojson', JSON.stringify(fc, null, 2), 'application/geo+json;charset=utf-8');
    });

    if (btnArff) btnArff.addEventListener('click', function () {
      var res = computeFiltered();
      var lines = [
        '@RELATION dbscl_biodiversity',
        '@ATTRIBUTE taxon_id STRING',
        '@ATTRIBUTE group {insect,plant,disease}',
        '@ATTRIBUTE records NUMERIC',
        '@ATTRIBUTE habitat STRING',
        '@DATA'
      ];
      res.spList.forEach(function (s) {
        lines.push("'" + s.id + "'," + s.group + ',' + (s.records || 0) + ",'" + s.habitat + "'");
      });
      downloadTextFile('dbscl-dataset.arff', lines.join('\n'), 'text/plain;charset=utf-8');
    });

    render();
  }

  // =========================================================================
  // P58 — herbarium-detail.html (Chi tiết tiêu bản & Trung thực dữ liệu thiếu)
  // =========================================================================
  function initHerbariumDetail() {
    var root = document.getElementById('herbarium-detail-app');
    if (!root) return;

    var switcher = document.getElementById('hb-specimen-select');
    var codeEl = document.getElementById('hb-d-code');
    var nameEl = document.getElementById('hb-d-name');
    var latinEl = document.getElementById('hb-d-latin');
    var taxTrail = document.getElementById('hb-d-taxonomy');
    var mainImg = document.getElementById('hb-d-img');
    var thumbsWrap = document.getElementById('hb-d-thumbs');
    var metaBody = document.getElementById('hb-d-meta-body');
    var refsList = document.getElementById('hb-d-refs');
    var speciesLink = document.getElementById('hb-d-species-link');
    var zoomInBtn = document.getElementById('hb-zoom-in');
    var zoomOutBtn = document.getElementById('hb-zoom-out');
    var zoomResetBtn = document.getElementById('hb-zoom-reset');
    var printBtn = document.getElementById('hb-print-label');

    var activeId = new URLSearchParams(location.search).get('id') || HERBARIUM_SPECIMENS[0].id;
    if (!HERBARIUM_SPECIMENS.some(function (h) { return h.id === activeId; })) activeId = HERBARIUM_SPECIMENS[0].id;
    var zoomLevel = 1;

    if (switcher) {
      clearNode(switcher);
      HERBARIUM_SPECIMENS.forEach(function (h) {
        switcher.appendChild(el('option', { value: h.id, text: h.id + ' · ' + h.name }));
      });
      switcher.value = activeId;
    }

    function missingOrValue(val) {
      if (val === null || val === undefined || String(val).trim() === '') {
        return { text: 'Chưa có dữ liệu trong hệ thống', missing: true };
      }
      return { text: String(val), missing: false };
    }

    function applyZoom() {
      if (mainImg) {
        mainImg.style.transform = 'scale(' + zoomLevel.toFixed(2) + ')';
        mainImg.style.transformOrigin = 'center center';
      }
    }

    function render() {
      var spc = HERBARIUM_SPECIMENS.find(function (h) { return h.id === activeId; }) || HERBARIUM_SPECIMENS[0];
      zoomLevel = 1;
      applyZoom();

      if (codeEl) codeEl.textContent = spc.id;
      if (nameEl) nameEl.textContent = spc.name;
      if (latinEl) latinEl.textContent = spc.latin + ' ' + spc.authorship;
      if (speciesLink) speciesLink.href = 'species.html?id=' + encodeURIComponent(spc.speciesId);

      if (taxTrail) {
        clearNode(taxTrail);
        spc.taxonomyPath.forEach(function (t, i) {
          if (i > 0) taxTrail.appendChild(el('span', { className: 'text-on-surface-muted', text: '›' }));
          taxTrail.appendChild(el('span', { className: 'ds-badge ds-badge--neutral', text: t }));
        });
      }

      if (mainImg && spc.images.length) {
        mainImg.src = spc.images[0].src;
        mainImg.alt = spc.images[0].label;
      }
      if (thumbsWrap) {
        clearNode(thumbsWrap);
        spc.images.forEach(function (imgObj, idx) {
          var b = el('button', {
            type: 'button',
            className: 'px-3 py-2 rounded-lg border border-outline bg-surface text-label-sm hover:border-primary transition-colors',
            text: (idx + 1) + '. ' + imgObj.label,
            onClick: function () {
              if (mainImg) { mainImg.src = imgObj.src; mainImg.alt = imgObj.label; }
            }
          });
          thumbsWrap.appendChild(b);
        });
      }

      if (metaBody) {
        clearNode(metaBody);
        var rows = [
          ['Mã tiêu bản (CatalogNumber)', missingOrValue(spc.id)],
          ['Nhóm mẫu vật', missingOrValue(spc.group)],
          ['Nơi lưu giữ vật lý', missingOrValue(spc.storageLocation)],
          ['Người thu mẫu (RecordedBy)', missingOrValue(spc.collector)],
          ['Ngày thu mẫu (EventDate)', missingOrValue(spc.collectedDate)],
          ['Địa điểm thu mẫu', missingOrValue(spc.locality)],
          ['Nguồn gốc (Provenance)', missingOrValue(spc.provenance)],
          ['Giấy phép mẫu vật', missingOrValue(spc.specimenLicense)]
        ];
        rows.forEach(function (r) {
          metaBody.appendChild(el('tr', null, [
            el('th', { className: 'font-body text-label-sm text-on-surface-muted w-[40%]', text: r[0] }),
            el('td', { className: 'font-body text-body-md ' + (r[1].missing ? 'italic text-on-surface-muted' : 'text-on-surface font-medium'), text: r[1].text })
          ]));
        });
      }

      if (refsList) {
        clearNode(refsList);
        spc.references.forEach(function (rf) {
          var url = safeHttpsUrl(rf.doi);
          refsList.appendChild(el('li', { className: 'p-3 rounded-lg border border-outline bg-surface flex flex-col gap-1' }, [
            el('strong', { className: 'font-body text-title-md text-on-surface', text: rf.title }),
            el('span', { className: 'font-body text-label-sm text-on-surface-muted', text: rf.citation }),
            url ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', className: 'font-mono text-mono-sm text-primary-strong hover:underline', text: url }) : null
          ]));
        });
      }
    }

    if (switcher) switcher.addEventListener('change', function () { activeId = switcher.value; render(); });
    if (zoomInBtn) zoomInBtn.addEventListener('click', function () { zoomLevel = Math.min(2.2, zoomLevel + 0.25); applyZoom(); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', function () { zoomLevel = Math.max(1, zoomLevel - 0.25); applyZoom(); });
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', function () { zoomLevel = 1; applyZoom(); });
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

    render();
  }

  // --- Khởi chạy tự động theo trang ---
  document.addEventListener('DOMContentLoaded', function () {
    initGenealogy();
    initKnowledgeGraph();
    initSpeciesEcology();
    initSpeciesLifestage();
    initTaxonomicBackbone();
    initObservations();
    initObservationDetail();
    initMediaGallery();
    initDatasetBuilder();
    initHerbariumDetail();
  });
})();
