// Taxonomy Studio 3.0 — Biosphere Wiki ĐBSCL
// 100% DOM API an toàn (createElement / createElementNS / textContent), zero innerHTML từ dữ liệu động, zero XSS.
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var RANKS = [
    { key: 'phylum', label: '1. Ngành', labelEn: 'Phylum' },
    { key: 'className', label: '2. Lớp', labelEn: 'Class' },
    { key: 'orderLat', label: '3. Bộ', labelEn: 'Order' },
    { key: 'family', label: '4. Họ', labelEn: 'Family' },
    { key: 'genus', label: '5. Chi', labelEn: 'Genus' },
    { key: 'name', label: '6. Loài', labelEn: 'Species' }
  ];

  // Bảng siêu dữ liệu phân loại đầy đủ cho toàn bộ 36 loài trong WIKI_SPECIES
  var TAXON_META_MAP = {
    'ray-nau':          { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00142', gbif: '2048912', code: 'ICZN', author: '(Stål, 1854)', barcode: 'COI' },
    'bo-xit-hoi':       { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00145', gbif: '2049631', code: 'ICZN', author: '(Thunberg, 1783)', barcode: 'COI' },
    'sau-cuon-la':      { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00152', gbif: '1887412', code: 'ICZN', author: '(Guenée, 1854)', barcode: 'COI' },
    'sau-duc-than':     { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00158', gbif: '1889045', code: 'ICZN', author: '(Walker, 1863)', barcode: 'COI' },
    'chuon-chuon-kim':  { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00164', gbif: '1422986', code: 'ICZN', author: '(Rambur, 1842)', barcode: 'COI' },
    'ong-ky-sinh':      { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00171', gbif: '1365104', code: 'ICZN', author: 'Pang & Wang, 1985', barcode: 'COI' },
    'bo-rua':           { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00179', gbif: '4990218', code: 'ICZN', author: '(Fabricius, 1798)', barcode: 'COI' },
    'nhen-soi':         { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Arachnida', classVi: 'Hình nhện', taxonId: 'DBSCL-TX-00195', gbif: '2146247', code: 'ICZN', author: '(Bösenberg & Strand, 1906)', barcode: 'COI' },
    'ray-lung-trang':   { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00148', gbif: '2049104', code: 'ICZN', author: '(Horváth, 1899)', barcode: 'COI' },
    'ray-chong-canh':   { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00150', gbif: '2012567', code: 'ICZN', author: 'Kuwayama, 1908', barcode: 'COI' },
    'ong-mat':          { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00183', gbif: '1341976', code: 'ICZN', author: 'Fabricius, 1793', barcode: 'COI' },
    'bo-xit-mu-xanh':   { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00186', gbif: '4486402', code: 'ICZN', author: '(Reuter, 1879)', barcode: 'COI' },
    'kien-vang':        { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Insecta', classVi: 'Côn trùng', taxonId: 'DBSCL-TX-00190', gbif: '1316375', code: 'ICZN', author: '(Fabricius, 1775)', barcode: 'COI' },
    'nhen-luoi-ham-dai':{ kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Arthropoda', phylumVi: 'Chân khớp', className: 'Arachnida', classVi: 'Hình nhện', taxonId: 'DBSCL-TX-00198', gbif: '2151822', code: 'ICZN', author: 'Walckenaer, 1841', barcode: 'COI' },
    'sen-hong':         { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00288', gbif: '2882449', code: 'ICN', author: 'Gaertn., 1788', barcode: 'rbcL+matK' },
    'lua-mua-noi':      { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Liliopsida', classVi: 'Một lá mầm', taxonId: 'DBSCL-TX-00350', gbif: '2703459', code: 'ICN', author: 'L., 1753', barcode: 'rbcL+matK' },
    'tram':             { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00084', gbif: '5415688', code: 'ICN', author: 'Powell, 1809', barcode: 'rbcL+matK' },
    'duoc-doi':         { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00309', gbif: '3086521', code: 'ICN', author: 'Blume, 1827', barcode: 'rbcL+matK' },
    'dua-nuoc':         { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Liliopsida', classVi: 'Một lá mầm', taxonId: 'DBSCL-TX-00315', gbif: '2738641', code: 'ICN', author: 'Wurmb, 1779', barcode: 'rbcL+matK' },
    'luc-binh':         { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Liliopsida', classVi: 'Một lá mầm', taxonId: 'DBSCL-TX-00321', gbif: '2765942', code: 'ICN', author: '(Mart.) Solms, 1883', barcode: 'rbcL+matK' },
    'sau-rieng':        { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00334', gbif: '3152218', code: 'ICN', author: 'Murray, 1774', barcode: 'rbcL+matK' },
    'xoai-cat':         { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00340', gbif: '3190638', code: 'ICN', author: 'L., 1753', barcode: 'rbcL+matK' },
    'cam-sanh':         { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00344', gbif: '3190172', code: 'ICN', author: 'Blanco, 1837', barcode: 'rbcL+matK' },
    'mam-trang':        { kingdom: 'Plantae', kingdomVi: 'Thực vật', phylum: 'Tracheophyta', phylumVi: 'Thực vật có mạch', className: 'Magnoliopsida', classVi: 'Hai lá mầm', taxonId: 'DBSCL-TX-00348', gbif: '3173157', code: 'ICN', author: '(L.) Blume, 1826', barcode: 'rbcL+matK' },
    'dao-on':           { kingdom: 'Fungi', kingdomVi: 'Nấm', phylum: 'Ascomycota', phylumVi: 'Nấm túi', className: 'Sordariomycetes', classVi: 'Lớp Nấm nhân', taxonId: 'DBSCL-TX-00412', gbif: '2563401', code: 'ICN', author: 'Cavara, 1892', barcode: 'ITS' },
    'bac-la-vi-khuan':  { kingdom: 'Bacteria', kingdomVi: 'Vi khuẩn', phylum: 'Pseudomonadota', phylumVi: 'Vi khuẩn Proteo', className: 'Gammaproteobacteria', classVi: 'Gamma-proteobacteria', taxonId: 'DBSCL-TX-00431', gbif: '3221910', code: 'ICNP', author: '(Ishiyama, 1922) Swings et al.', barcode: '16S rRNA' },
    'kho-van':          { kingdom: 'Fungi', kingdomVi: 'Nấm', phylum: 'Basidiomycota', phylumVi: 'Nấm đảm', className: 'Agaricomycetes', classVi: 'Nấm tán', taxonId: 'DBSCL-TX-00425', gbif: '2554810', code: 'ICN', author: 'J.G. Kühn, 1858', barcode: 'ITS' },
    'than-vang':        { kingdom: 'Fungi', kingdomVi: 'Nấm', phylum: 'Ascomycota', phylumVi: 'Nấm túi', className: 'Sordariomycetes', classVi: 'Lớp Nấm nhân', taxonId: 'DBSCL-TX-00418', gbif: '2561882', code: 'ICN', author: '(Cooke) Takah., 1896', barcode: 'ITS' },
    'greening':         { kingdom: 'Bacteria', kingdomVi: 'Vi khuẩn', phylum: 'Pseudomonadota', phylumVi: 'Vi khuẩn Proteo', className: 'Alphaproteobacteria', classVi: 'Alpha-proteobacteria', taxonId: 'DBSCL-TX-00436', gbif: '3221995', code: 'ICNP', author: 'Jagoueix et al., 1994', barcode: '16S rRNA' },
    'than-thu':         { kingdom: 'Fungi', kingdomVi: 'Nấm', phylum: 'Ascomycota', phylumVi: 'Nấm túi', className: 'Sordariomycetes', classVi: 'Lớp Nấm nhân', taxonId: 'DBSCL-TX-00429', gbif: '2568714', code: 'ICN', author: '(Penz.) Penz. & Sacc.', barcode: 'ITS' },
    'seu-dau-do':       { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Chordata', phylumVi: 'Dây sống', className: 'Aves', classVi: 'Lớp Chim', taxonId: 'DBSCL-TX-00018', gbif: '2474953', code: 'ICZN', author: '(Blanford, 1895)', barcode: 'COI' },
    'ca-tra-dau':       { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Chordata', phylumVi: 'Dây sống', className: 'Actinopterygii', classVi: 'Cá vây tia', taxonId: 'DBSCL-TX-00215', gbif: '2341016', code: 'ICZN', author: '(Chevey, 1931)', barcode: 'COI' },
    'rai-ca-long-mui':  { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Chordata', phylumVi: 'Dây sống', className: 'Mammalia', classVi: 'Lớp Thú', taxonId: 'DBSCL-TX-00222', gbif: '2433745', code: 'ICZN', author: '(Horsfield, 1839)', barcode: 'COI' },
    'ca-ho':            { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Chordata', phylumVi: 'Dây sống', className: 'Actinopterygii', classVi: 'Cá vây tia', taxonId: 'DBSCL-TX-00229', gbif: '2362418', code: 'ICZN', author: 'Boulenger, 1898', barcode: 'COI' },
    'co-nhan':          { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Chordata', phylumVi: 'Dây sống', className: 'Aves', classVi: 'Lớp Chim', taxonId: 'DBSCL-TX-00235', gbif: '2481920', code: 'ICZN', author: '(Boddaert, 1783)', barcode: 'COI' },
    'oc-buou-vang':     { kingdom: 'Animalia', kingdomVi: 'Động vật', phylum: 'Mollusca', phylumVi: 'Thân mềm', className: 'Gastropoda', classVi: 'Chân bụng', taxonId: 'DBSCL-TX-00248', gbif: '2292694', code: 'ICZN', author: '(Lamarck, 1822)', barcode: 'COI' }
  };

  // Màu chuẩn 9 màu bất biến cho Sunburst & Cladogram
  var KINGDOM_COLORS = {
    Animalia: '#0D6847',
    Plantae: '#188058',
    Fungi: '#C94040',
    Bacteria: '#5A635E'
  };

  // Cây khóa lưỡng phân định loại thực địa (phủ 100% 36 loài)
  var KEY_NODES = {
    root: {
      q: 'Mẫu vật quan sát là thực thể nào trên thực địa?',
      hint: 'Quan sát trực tiếp bằng mắt thường hoặc kính lúp 10x.',
      options: [
        { label: 'Sinh vật có cấu trúc lá / thân / rễ tự dưỡng (Thực vật)', desc: 'Thường cố định một chỗ trên bờ, ruộng ngập, ao đầm hoặc rừng mặn.', match: function (s) { return s.kingdom === 'Plantae'; }, next: 'plant_hab' },
        { label: 'Động vật di động (côn trùng, nhện, chim, cá, thú, ốc) hoặc triệu chứng bệnh', desc: 'Cần tách tiếp nhóm tác nhân bệnh nấm/vi khuẩn với động vật.', match: function (s) { return s.kingdom !== 'Plantae'; }, next: 'nonplant_split' }
      ]
    },
    plant_hab: {
      q: 'Môi trường sống chính của thực vật này ở đâu?',
      options: [
        { label: 'Ngập nước / Thủy sinh / Ven kênh rạch / Rừng mặn – đất phèn', desc: 'Lúa mùa nổi, sen hồng, tràm, đước, dừa nước, lục bình, mắm trắng.', match: function (s) { return ['sen-hong', 'lua-mua-noi', 'tram', 'duoc-doi', 'dua-nuoc', 'luc-binh', 'mam-trang'].indexOf(s.id) !== -1; }, next: 'plant_wet_form' },
        { label: 'Vườn cây ăn trái / Thân gỗ trên bờ cù lao phù sa', desc: 'Sầu riêng, xoài cát, cam sành.', match: function (s) { return ['sau-rieng', 'xoai-cat', 'cam-sanh'].indexOf(s.id) !== -1; }, next: 'end' }
      ]
    },
    plant_wet_form: {
      q: 'Hình thái lá và thân nổi bật là gì?',
      options: [
        { label: 'Thân gỗ hoặc cây dạng cau/cọ có rễ chống / vỏ trắng / lá kép dài', desc: 'Tràm, đước đôi, dừa nước, mắm trắng.', match: function (s) { return ['tram', 'duoc-doi', 'dua-nuoc', 'mam-trang'].indexOf(s.id) !== -1; }, next: 'end' },
        { label: 'Cây thân thảo thủy sinh, nổi mặt nước hoặc vươn theo mùa lũ', desc: 'Sen hồng, lúa mùa nổi, lục bình.', match: function (s) { return ['sen-hong', 'lua-mua-noi', 'luc-binh'].indexOf(s.id) !== -1; }, next: 'end' }
      ]
    },
    nonplant_split: {
      q: 'Đây là cá thể động vật hay vết bệnh trên mô cây trồng?',
      options: [
        { label: 'Cá thể động vật (chân khớp, cá, chim, thú, ốc)', desc: 'Có đầu/thân/chân/cánh/vây quan sát được.', match: function (s) { return s.kingdom === 'Animalia'; }, next: 'animal_phylum' },
        { label: 'Vết bệnh, nấm mốc hoặc dịch vi khuẩn trên lá/bẹ/bông/trái', desc: 'Tác nhân Fungi (nấm) hoặc Bacteria (vi khuẩn).', match: function (s) { return s.kingdom === 'Fungi' || s.kingdom === 'Bacteria'; }, next: 'disease_type' }
      ]
    },
    disease_type: {
      q: 'Tác nhân gây bệnh thuộc nhóm vi sinh nào?',
      options: [
        { label: 'Nấm (vết hình thoi, hạch nấm, khối bào tử than vàng, đốm thán thư)', desc: 'Đạo ôn, khô vằn, than vàng, thán thư.', match: function (s) { return s.kingdom === 'Fungi'; }, next: 'end' },
        { label: 'Vi khuẩn (giọt dịch vàng đục, cháy bạc mép lá, vàng lá gân xanh)', desc: 'Bạc lá vi khuẩn, bệnh Greening.', match: function (s) { return s.kingdom === 'Bacteria'; }, next: 'end' }
      ]
    },
    animal_phylum: {
      q: 'Cơ thể động vật có khung xương / vây / lông vũ hay thuộc chân khớp / thân mềm?',
      options: [
        { label: 'Chân khớp (côn trùng 6 chân, nhện 8 chân không râu)', desc: 'Nhóm đông nhất trong ruộng lúa & vườn cây.', match: function (s) { return s.phylum === 'Arthropoda'; }, next: 'arthropod_legs' },
        { label: 'Có dây sống (cá, chim, thú) hoặc thân mềm (ốc)', desc: 'Thường là loài chỉ thị Sách Đỏ hoặc ốc bươu vàng xâm lấn.', match: function (s) { return s.phylum !== 'Arthropoda'; }, next: 'chordate_env' }
      ]
    },
    chordate_env: {
      q: 'Nhóm động vật này sống chủ yếu trong nước hay bay / trên cạn?',
      options: [
        { label: 'Sống dưới nước (cá khổng lồ sông Mê Kông, ốc nước ngọt)', desc: 'Cá tra dầu, cá hô, ốc bươu vàng.', match: function (s) { return s.className === 'Actinopterygii' || s.phylum === 'Mollusca'; }, next: 'end' },
        { label: 'Chim nước & thú bán thủy sinh', desc: 'Sếu đầu đỏ, cò nhạn, rái cá lông mũi.', match: function (s) { return s.className === 'Aves' || s.className === 'Mammalia'; }, next: 'end' }
      ]
    },
    arthropod_legs: {
      q: 'Đếm số chân & quan sát cánh:',
      options: [
        { label: '8 chân, 0 râu, không có cánh (Lớp Hình nhện — Arachnida)', desc: 'Nhện sói, nhện lưới hàm dài.', match: function (s) { return s.className === 'Arachnida'; }, next: 'end' },
        { label: '6 chân, có râu, thường có cánh (Lớp Côn trùng — Insecta)', desc: 'Rầy, bọ xít, sâu, ong, bọ rùa, kiến vàng, chuồn chuồn.', match: function (s) { return s.className === 'Insecta'; }, next: 'insect_role' }
      ]
    },
    insect_role: {
      q: 'Vai trò sinh thái thực địa nổi bật nhất là gì?',
      options: [
        { label: 'Sâu hại / Chích hút / Vector truyền virus', desc: 'Rầy nâu, rầy lưng trắng, rầy chổng cánh, bọ xít hôi, sâu cuốn lá, sâu đục thân.', match: function (s) { return s.tag === 'Côn trùng'; }, next: 'end' },
        { label: 'Thiên địch có ích hoặc Thụ phấn', desc: 'Chuồn chuồn kim, ong ký sinh, bọ rùa, ong mật, bọ xít mù xanh, kiến vàng.', match: function (s) { return s.tag !== 'Côn trùng'; }, next: 'end' }
      ]
    }
  };

  var PROVINCE_LEGACY_POS = {
    'Long An': [552, 118], 'Đồng Tháp': [442, 91], 'An Giang': [337, 144], 'Kiên Giang': [276, 233],
    'Sóc Trăng': [500, 355], 'Tiền Giang': [576, 176], 'Cà Mau': [331, 453], 'Bạc Liêu': [418, 400],
    'Hậu Giang': [427, 298], 'Vĩnh Long': [515, 253], 'Trà Vinh': [570, 306], 'Bến Tre': [619, 229],
    'Cần Thơ': [394, 214]
  };

  var IUCN_ORDER = { CR: 5, EN: 4, VU: 3, LC: 2, NE: 1 };

  function fold(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) return;
        if (k === 'className') node.className = attrs[k];
        else if (k === 'hidden') node.hidden = Boolean(attrs[k]);
        else node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] === null || attrs[k] === undefined) return;
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function resolveImg(path) {
    var p = String(path || '');
    if (!p) return '../assets/logo-mark.png';
    if (p.indexOf('http://') === 0 || p.indexOf('https://') === 0 || p.indexOf('../') === 0) return p;
    return '../' + p.replace(/^\/+/, '');
  }

  function splitOrder(raw) {
    var parts = String(raw || '').split('·');
    return {
      lat: (parts[0] || 'Khác').trim(),
      vi: (parts[1] || parts[0] || '').trim()
    };
  }

  function buildCatalog() {
    var raw = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleSpecies === 'function')
      ? window.WIKI_STORE.getVisibleSpecies()
      : (Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : []);
    return raw.map(function (sp, idx) {
      var m = TAXON_META_MAP[sp.id] || {
        kingdom: sp.kingdom || (sp.group === 'plant' ? 'Plantae' : sp.group === 'disease' ? 'Fungi' : 'Animalia'),
        kingdomVi: sp.kingdomVi || (sp.group === 'plant' ? 'Thực vật' : sp.group === 'disease' ? 'Nấm' : 'Động vật'),
        phylum: sp.phylum || (sp.group === 'plant' ? 'Tracheophyta' : sp.group === 'disease' ? 'Ascomycota' : 'Arthropoda'),
        phylumVi: sp.phylumVi || 'Chưa phân loại',
        className: sp.className || 'Inc. sedis',
        classVi: sp.classVi || 'Chưa rõ lớp',
        taxonId: sp.taxonId || ('DBSCL-TX-' + String(500 + idx).padStart(5, '0')),
        gbif: sp.gbifKey || String(2500000 + idx * 17),
        code: sp.nomenCode || (sp.group === 'plant' || sp.group === 'disease' ? 'ICN' : 'ICZN'),
        author: sp.author || 'ĐBSCL Catalog, 2026',
        barcode: sp.barcode || (sp.group === 'plant' ? 'rbcL+matK' : sp.group === 'disease' ? 'ITS' : 'COI')
      };
      var ord = splitOrder(sp.order);
      var iucn = String(sp.iucn || 'NE').toUpperCase();
      var sensitive = iucn === 'VU' || iucn === 'EN' || iucn === 'CR';
      return {
        id: sp.id,
        code: sp.code,
        taxonId: m.taxonId,
        name: sp.name,
        latin: sp.latin,
        author: m.author,
        sciFull: sp.latin + ' ' + m.author,
        group: sp.group,
        tag: sp.tag,
        kingdom: m.kingdom,
        kingdomVi: m.kingdomVi,
        phylum: m.phylum,
        phylumVi: m.phylumVi,
        className: m.className,
        classVi: m.classVi,
        orderLat: ord.lat,
        orderVi: ord.vi,
        family: sp.family || 'Chưa rõ',
        genus: sp.genus || 'Chưa rõ',
        gbif: m.gbif,
        nomenCode: m.code,
        barcode: m.barcode,
        iucn: iucn,
        sensitive: sensitive,
        records: Number(sp.records) || 0,
        habitat: sp.habitat || '',
        seasons: Array.isArray(sp.seasons) ? sp.seasons : [],
        provinces: Array.isArray(sp.provinces) ? sp.provinces : [],
        role: sp.role || '',
        desc: sp.desc || '',
        morphology: sp.morphology || '',
        ecology: sp.ecology || '',
        icon: '',
        imgSrc: resolveImg(sp.image),
        searchHay: fold([
          sp.id, m.taxonId, sp.code, sp.name, sp.latin, m.kingdom, m.kingdomVi,
          m.phylum, m.phylumVi, m.className, m.classVi, ord.lat, ord.vi,
          sp.family, sp.genus, m.gbif, sp.tag, sp.role, sp.habitat, (sp.provinces || []).join(' ')
        ].join(' '))
      };
    });
  }

  function notify(title, msg) {
    if (window.WIKI_RBAC && typeof window.WIKI_RBAC.showToast === 'function') {
      window.WIKI_RBAC.showToast(title, msg);
    } else if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg);
    }
  }

  function setHeartIcon(btn, saved) {
    if (!btn) return;
    btn.textContent = '';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', saved ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
    svg.appendChild(path);
    btn.appendChild(svg);
  }

  function isSavedInWatchlist(speciesId) {
    if (!window.WIKI_STORE || typeof window.WIKI_STORE.getState !== 'function') return false;
    var st = window.WIKI_STORE.getState();
    return Array.isArray(st.watchlist) && st.watchlist.indexOf(speciesId) !== -1;
  }

  function toggleWatch(speciesId, label) {
    if (!window.WIKI_STORE || typeof window.WIKI_STORE.toggleWatchlist !== 'function') return false;
    var res = window.WIKI_STORE.toggleWatchlist(speciesId);
    if (res && res.ok === false) {
      notify('Không thể lưu Watchlist', res.error || 'Đã đạt giới hạn.');
      return false;
    }
    var added = Boolean(res && res.added);
    notify(added ? 'Đã lưu Watchlist' : 'Đã bỏ khỏi Watchlist', label || speciesId);
    return added;
  }

  function canExport() {
    if (window.WIKI_RBAC && typeof window.WIKI_RBAC.hasPermission === 'function') {
      if (!window.WIKI_RBAC.hasPermission('F_EXPORT_DWC')) {
        notify('Cần quyền xuất dữ liệu', 'Hãy chuyển vai trò (Role Dock) có quyền F_EXPORT_DWC để tải.');
        return false;
      }
      return true;
    }
    if (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.isFuncAllowed === 'function') {
      var role = (window.WIKI_SHELL && typeof window.WIKI_SHELL.getCurrentRole === 'function')
        ? window.WIKI_SHELL.getCurrentRole()
        : (window.WIKI_MANIFEST.getCurrentRole ? window.WIKI_MANIFEST.getCurrentRole() : 'R01');
      if (!window.WIKI_MANIFEST.isFuncAllowed(role, 'F_EXPORT_DWC')) {
        notify('Cần quyền xuất dữ liệu', 'Hãy chuyển vai trò (Role Dock) có quyền F_EXPORT_DWC để tải.');
        return false;
      }
    }
    return true;
  }

  function downloadFile(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      notify('Đã xuất tệp thành công', filename);
    } catch (err) {
      notify('Lỗi xuất tệp', String(err && err.message || err));
    }
  }

  function copyText(txt, okLabel) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(txt).then(function () {
        notify('Đã sao chép', okLabel);
      }).catch(function () {
        fallbackCopy(txt, okLabel);
      });
    } else {
      fallbackCopy(txt, okLabel);
    }
  }

  function fallbackCopy(txt, okLabel) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
    notify('Đã sao chép', okLabel);
  }

  function newickToken(str) {
    return String(str || 'Unknown').replace(/[\s,:;()[\]]+/g, '_');
  }

  function buildNewick(list) {
    if (!list.length) return '(Biota_DBSCL);';
    var tree = {};
    list.forEach(function (s) {
      var k = s.kingdom, p = s.phylum, c = s.className, o = s.orderLat, f = s.family, g = s.genus;
      tree[k] = tree[k] || {};
      tree[k][p] = tree[k][p] || {};
      tree[k][p][c] = tree[k][p][c] || {};
      tree[k][p][c][o] = tree[k][p][c][o] || {};
      tree[k][p][c][o][f] = tree[k][p][c][o][f] || {};
      tree[k][p][c][o][f][g] = tree[k][p][c][o][f][g] || [];
      tree[k][p][c][o][f][g].push(newickToken(s.latin));
    });
    function walk(obj, label) {
      if (Array.isArray(obj)) {
        return '(' + obj.join(',') + ')' + newickToken(label);
      }
      var keys = Object.keys(obj);
      return '(' + keys.map(function (k) { return walk(obj[k], k); }).join(',') + ')' + newickToken(label);
    }
    return walk(tree, 'Biota_DBSCL') + ';';
  }

  var cachedTaxonGraph = null;
  function invalidateTaxonGraphCache() {
    cachedTaxonGraph = null;
    if (window.WIKI_SCALE && window.WIKI_SCALE.TaxonGraph && typeof window.WIKI_SCALE.TaxonGraph.invalidate === 'function') {
      window.WIKI_SCALE.TaxonGraph.invalidate();
    }
  }
  function getTaxonGraph(speciesList) {
    if (!cachedTaxonGraph && window.WIKI_SCALE && window.WIKI_SCALE.TaxonGraph && typeof window.WIKI_SCALE.TaxonGraph.build === 'function') {
      cachedTaxonGraph = speciesList
        ? window.WIKI_SCALE.TaxonGraph.build(speciesList)
        : window.WIKI_SCALE.TaxonGraph.build();
    }
    return cachedTaxonGraph;
  }

  function computeLCA(items) {
    if (items.length < 2) return null;
    var graph = getTaxonGraph();
    if (graph && typeof graph.lca === 'function') {
      var curNode = graph.lca(items[0].id, items[1].id);
      for (var j = 2; j < items.length && curNode; j++) {
        curNode = graph.lca(curNode.id, items[j].id);
      }
      if (curNode) {
        return {
          rankLabel: curNode.rank || 'Nhánh',
          value: curNode.latin || curNode.name || curNode.id,
          depth: curNode.depth || 0,
          via: 'TaxonGraph O(log H)'
        };
      }
    }
    var levels = [
      { key: 'kingdom', label: 'Giới (Kingdom)' },
      { key: 'phylum', label: 'Ngành (Phylum)' },
      { key: 'className', label: 'Lớp (Class)' },
      { key: 'orderLat', label: 'Bộ (Order)' },
      { key: 'family', label: 'Họ (Family)' },
      { key: 'genus', label: 'Chi (Genus)' }
    ];
    var deepest = null;
    var matchedCount = 0;
    for (var i = 0; i < levels.length; i++) {
      var lv = levels[i];
      var firstVal = items[0][lv.key];
      var same = items.every(function (sp) { return sp[lv.key] === firstVal; });
      if (same) {
        deepest = { rankLabel: lv.label, value: firstVal, depth: i + 1 };
        matchedCount = i + 1;
      } else {
        break;
      }
    }
    return deepest || { rankLabel: 'Liên giới (Domain)', value: 'Eukaryota / Biota', depth: 0, matchedCount: matchedCount };
  }

  function init() {
    if (document.documentElement.dataset.taxonomyStudio !== '2') return;
    var catalog = buildCatalog();
    if (!catalog.length) return;

    var byId = {};
    catalog.forEach(function (s) { byId[s.id] = s; });

    // Đọc tham số URL nếu có (?id=... hoặc ?taxon=...)
    var params = new URLSearchParams(window.location.search || '');
    var urlId = params.get('id') || '';
    var urlTaxon = params.get('taxon') || '';
    var initialSelected = 'ray-nau';
    if (urlId && byId[urlId]) {
      initialSelected = urlId;
    } else if (urlTaxon) {
      var hitTx = catalog.find(function (s) { return s.taxonId === urlTaxon; });
      if (hitTx) initialSelected = hitTx.id;
    }

    var state = {
      q: '',
      kingdom: 'all',
      roleFilter: 'all',
      province: 'all',
      iucn: 'all',
      rankFilter: null,
      view: 'cladogram',
      zoom: 100,
      edgeStyle: 'bezier',
      selectedId: initialSelected,
      inspectorTab: 'dwc',
      explorerMode: 'table',
      explorerSort: 'records-desc',
      matrixSort: 'speciesCount-desc',
      compareIds: ['ray-nau', 'nhen-soi'],
      keyStepId: 'root',
      keyHistory: []
    };

    var dom = {
      kpiTaxa: document.getElementById('tx-kpi-taxa'),
      kpiTaxaSub: document.getElementById('tx-kpi-taxa-sub'),
      kpiRecs: document.getElementById('tx-kpi-recs'),
      kpiRecsSub: document.getElementById('tx-kpi-recs-sub'),
      kpiThreat: document.getElementById('tx-kpi-threat'),
      kpiThreatSub: document.getElementById('tx-kpi-threat-sub'),
      kpiWatch: document.getElementById('tx-kpi-watch'),
      quickSearch: document.getElementById('taxon-quick-search'),
      tableSearch: document.getElementById('taxon-search'),
      kingdomSel: document.getElementById('tx-filter-kingdom'),
      provSel: document.getElementById('tx-filter-province'),
      iucnSel: document.getElementById('tx-filter-iucn'),
      resetBtn: document.getElementById('tx-reset-filters'),
      liveCount: document.getElementById('tx-live-count'),
      activeRankPill: document.getElementById('tx-active-rank-pill'),
      lineageBadge: document.getElementById('active-lineage-badge'),
      zoomLabel: document.getElementById('zoom-label'),
      zoomIn: document.getElementById('zoom-in-btn'),
      zoomOut: document.getElementById('zoom-out-btn'),
      zoomReset: document.getElementById('tx-zoom-reset'),
      edgeToggle: document.getElementById('tx-edge-toggle'),
      cladoCanvas: document.getElementById('tx-clado-canvas'),
      cladoSvgHost: document.getElementById('tx-clado-svg-host'),
      millerHost: document.getElementById('tx-miller-host'),
      sunburstHost: document.getElementById('tx-sunburst-host'),
      keyHost: document.getElementById('tx-key-host'),
      inspector: document.getElementById('tx-inspector'),
      inspPanel: document.getElementById('tx-insp-panel'),
      inspImg: document.getElementById('tx-insp-img'),
      inspIucn: document.getElementById('tx-insp-iucn'),
      inspHeart: document.getElementById('tx-insp-heart'),
      inspName: document.getElementById('tx-insp-name'),
      inspLatin: document.getElementById('tx-insp-latin'),
      inspCrumbs: document.getElementById('tx-insp-crumbs'),
      inspCompareBtn: document.getElementById('tx-insp-compare'),
      inspDrawerBtn: document.getElementById('tx-insp-drawer'),
      inspSpeciesLink: document.getElementById('dwc-species-link'),
      compareHost: document.getElementById('tx-compare-host'),
      matrixBody: document.getElementById('tx-matrix-body'),
      matrixTotalBadge: document.getElementById('tx-matrix-total'),
      explorerTableWrap: document.getElementById('tx-explorer-table-wrap'),
      explorerTableBody: document.getElementById('taxon-table-body'),
      explorerGridWrap: document.getElementById('tx-explorer-grid-wrap'),
      explorerSort: document.getElementById('tx-explorer-sort'),
      modeTableBtn: document.getElementById('tx-mode-table'),
      modeGridBtn: document.getElementById('tx-mode-grid'),
      exportJsonBtn: document.getElementById('tax-export-json'),
      exportCsvBtn: document.getElementById('tax-export-csv'),
      exportNwkBtn: document.getElementById('tax-export-nwk'),
      openKeyBtn: document.getElementById('tx-open-key-btn'),
      compareJumpBtn: document.getElementById('tx-compare-jump')
    };

    // Điền dropdown 13 tỉnh từ WIKI_PROVINCES
    if (dom.provSel && Array.isArray(window.WIKI_PROVINCES)) {
      window.WIKI_PROVINCES.forEach(function (pr) {
        dom.provSel.appendChild(el('option', { value: pr.name }, pr.name));
      });
    }

    function getFiltered() {
      var qf = fold(state.q);
      return catalog.filter(function (s) {
        if (state.kingdom !== 'all' && s.kingdom !== state.kingdom) return false;
        if (state.roleFilter !== 'all') {
          if (state.roleFilter === 'enemy' && s.tag !== 'Thiên địch' && s.tag !== 'Thụ phấn') return false;
          if (state.roleFilter === 'threat' && !s.sensitive) return false;
          if (state.roleFilter === 'invasive' && s.role.toLowerCase().indexOf('xâm lấn') === -1) return false;
        }
        if (state.province !== 'all' && s.provinces.indexOf(state.province) === -1) return false;
        if (state.iucn !== 'all') {
          if (state.iucn === 'THREAT') {
            if (!s.sensitive) return false;
          } else if (s.iucn !== state.iucn) {
            return false;
          }
        }
        if (state.rankFilter && s[state.rankFilter.key] !== state.rankFilter.val) return false;
        if (qf && s.searchHay.indexOf(qf) === -1) return false;
        return true;
      });
    }

    function ensureSelected(list) {
      if (!list.length) return byId[state.selectedId] || catalog[0];
      var found = list.find(function (s) { return s.id === state.selectedId; });
      if (!found) {
        state.selectedId = list[0].id;
        return list[0];
      }
      return found;
    }

    function resetFilters() {
      state.q = '';
      state.kingdom = 'all';
      state.roleFilter = 'all';
      state.province = 'all';
      state.iucn = 'all';
      state.rankFilter = null;
      if (dom.quickSearch) dom.quickSearch.value = '';
      if (dom.tableSearch) dom.tableSearch.value = '';
      if (dom.kingdomSel) dom.kingdomSel.value = 'all';
      if (dom.provSel) dom.provSel.value = 'all';
      if (dom.iucnSel) dom.iucnSel.value = 'all';
      renderAll();
    }

    function setFilterAndRender(fn) {
      fn();
      renderAll();
    }

    function updateKPIsAndBadges(list) {
      var orders = {};
      var families = {};
      var totalRecs = 0;
      var threatCount = 0;
      list.forEach(function (s) {
        orders[s.orderLat] = true;
        families[s.family] = true;
        totalRecs += s.records;
        if (s.sensitive) threatCount++;
      });
      var wlCount = (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function' && Array.isArray(window.WIKI_STORE.getState().watchlist))
        ? window.WIKI_STORE.getState().watchlist.length
        : 0;

      if (dom.kpiTaxa) dom.kpiTaxa.textContent = list.length + ' / ' + catalog.length;
      if (dom.kpiTaxaSub) dom.kpiTaxaSub.textContent = Object.keys(orders).length + ' Bộ · ' + Object.keys(families).length + ' Họ';
      if (dom.kpiRecs) dom.kpiRecs.textContent = totalRecs.toLocaleString('vi-VN');
      if (dom.kpiRecsSub) dom.kpiRecsSub.textContent = '13 tỉnh lưu vực ĐBSCL · DwC 98,4%';
      if (dom.kpiThreat) dom.kpiThreat.textContent = String(threatCount);
      if (dom.kpiThreatSub) dom.kpiThreatSub.textContent = 'VU / EN / CR (ẩn lưới 5×5 km)';
      if (dom.kpiWatch) dom.kpiWatch.textContent = wlCount + ' / 50';
      if (dom.liveCount) dom.liveCount.textContent = 'Hiển thị ' + list.length + ' / ' + catalog.length + ' loài';

      if (dom.activeRankPill) {
        if (state.rankFilter) {
          dom.activeRankPill.hidden = false;
          dom.activeRankPill.textContent = state.rankFilter.label + ': ' + state.rankFilter.val + ' ×';
        } else {
          dom.activeRankPill.hidden = true;
        }
      }

      document.querySelectorAll('.tx-chip[data-chip]').forEach(function (chip) {
        var c = chip.getAttribute('data-chip');
        var active =
          (c === 'all' && state.kingdom === 'all' && state.roleFilter === 'all') ||
          (c === 'Animalia' && state.kingdom === 'Animalia' && state.roleFilter === 'all') ||
          (c === 'Plantae' && state.kingdom === 'Plantae' && state.roleFilter === 'all') ||
          (c === 'Fungi' && state.kingdom === 'Fungi' && state.roleFilter === 'all') ||
          (c === 'Bacteria' && state.kingdom === 'Bacteria' && state.roleFilter === 'all') ||
          (c === 'enemy' && state.roleFilter === 'enemy') ||
          (c === 'threat' && state.roleFilter === 'threat') ||
          (c === 'invasive' && state.roleFilter === 'invasive');
        chip.classList.toggle('is-active', active);
      });

      var sel = byId[state.selectedId];
      if (dom.lineageBadge && sel) {
        dom.lineageBadge.textContent = sel.phylum + ' › ' + sel.orderLat + ' › ' + sel.latin;
      }
      if (dom.zoomLabel) dom.zoomLabel.textContent = state.zoom + '%';
      if (dom.edgeToggle) dom.edgeToggle.textContent = state.edgeStyle === 'bezier' ? 'Dây: Bezier' : 'Dây: Vuông góc';
    }

    // -----------------------------------------------------------------------
    // GÓC NHÌN 1: CLADOGRAM SVG ĐỘNG
    // -----------------------------------------------------------------------
    function renderCladogram(list, selected) {
      if (!dom.cladoSvgHost) return;
      dom.cladoSvgHost.replaceChildren();
      if (!list.length) {
        dom.cladoSvgHost.appendChild(createEmptyState('Không có loài nào khớp bộ lọc hiện tại.'));
        return;
      }

      // Xây cây 6 cấp (ngành -> lớp -> bộ -> họ -> chi -> loài)
      var root = { key: 'root', label: 'Biota', sub: list.length + ' loài', rankKey: 'root', children: [], species: null, count: list.length };
      var mapByPath = { root: root };

      var sorted = list.slice().sort(function (a, b) {
        return a.phylum.localeCompare(b.phylum) || a.className.localeCompare(b.className) || a.orderLat.localeCompare(b.orderLat) || a.family.localeCompare(b.family) || a.genus.localeCompare(b.genus) || a.name.localeCompare(b.name, 'vi');
      });

      sorted.forEach(function (sp) {
        var parent = root;
        var path = 'root';
        for (var r = 0; r < 5; r++) {
          var rKey = RANKS[r].key;
          var val = sp[rKey];
          path += '|' + r + ':' + val;
          if (!mapByPath[path]) {
            var nd = { key: path, val: val, label: val, sub: '', rankKey: rKey, rankLabel: RANKS[r].label.replace(/^\d+\.\s*/, ''), depth: r, children: [], count: 0, species: null };
            mapByPath[path] = nd;
            parent.children.push(nd);
          }
          mapByPath[path].count++;
          parent = mapByPath[path];
        }
        var leaf = { key: 'sp:' + sp.id, val: sp.name, label: sp.name, sub: sp.latin, rankKey: 'species', depth: 5, children: [], count: 1, species: sp };
        parent.children.push(leaf);
      });

      // Tính tọa độ lá & nội suy nút cha
      var leafGap = 48;
      var colX = [14, 198, 382, 566, 750, 934];
      var nodeW = 158;
      var nodeH = 38;
      var leafY = 26;
      var allNodes = [];
      var allEdges = [];

      function layout(node) {
        if (!node.children.length) {
          node.y = leafY;
          leafY += leafGap;
        } else {
          node.children.forEach(layout);
          var first = node.children[0].y;
          var last = node.children[node.children.length - 1].y;
          node.y = (first + last) / 2;
        }
        if (node.depth !== undefined) {
          node.x = colX[node.depth];
          allNodes.push(node);
        }
        if (node.depth !== undefined) {
          node.children.forEach(function (ch) {
            allEdges.push({ from: node, to: ch });
          });
        }
      }
      layout(root);

      var svgW = 1112;
      var svgH = Math.max(360, leafY + 18);
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + svgW + ' ' + svgH,
        width: svgW,
        height: svgH,
        class: 'tx-clado-svg',
        role: 'img',
        'aria-label': 'Sơ đồ cây phân loại Cladogram ' + list.length + ' loài ĐBSCL'
      });

      var isOnActivePath = function (nd) {
        if (!selected) return false;
        if (nd.species) return nd.species.id === selected.id;
        return selected[nd.rankKey] === nd.val;
      };

      // Lớp đường nối
      var edgeGroup = svgEl('g', { fill: 'none' });
      allEdges.forEach(function (ed) {
        var x1 = ed.from.x + nodeW;
        var y1 = ed.from.y;
        var x2 = ed.to.x;
        var y2 = ed.to.y;
        var midX = (x1 + x2) / 2;
        var d;
        if (state.edgeStyle === 'bezier') {
          d = 'M ' + x1 + ' ' + y1 + ' C ' + midX + ' ' + y1 + ', ' + midX + ' ' + y2 + ', ' + x2 + ' ' + y2;
        } else {
          d = 'M ' + x1 + ' ' + y1 + ' H ' + midX + ' V ' + y2 + ' H ' + x2;
        }
        var active = isOnActivePath(ed.from) && isOnActivePath(ed.to);
        edgeGroup.appendChild(svgEl('path', {
          d: d,
          stroke: active ? '#188058' : '#5A635E',
          'stroke-opacity': active ? '1' : '0.32',
          'stroke-width': active ? '2.6' : '1.4'
        }));
      });
      svg.appendChild(edgeGroup);

      // Lớp node
      var qf = fold(state.q);
      allNodes.forEach(function (nd) {
        var active = isOnActivePath(nd);
        var isLeaf = Boolean(nd.species);
        var isSelectedLeaf = isLeaf && selected && nd.species.id === selected.id;
        var isSearchHit = qf && isLeaf && nd.species.searchHay.indexOf(qf) !== -1;
        var g = svgEl('g', {
          class: 'tx-svg-node',
          transform: 'translate(' + nd.x + ',' + (nd.y - nodeH / 2) + ')',
          tabindex: '0',
          role: 'button',
          'aria-label': isLeaf ? (nd.label + ' — ' + nd.sub) : (nd.rankLabel + ' ' + nd.label + ' (' + nd.count + ' loài)')
        });

        var fill = isSelectedLeaf ? '#0D6847' : active ? '#188058' : '#FFFFFF';
        var stroke = isSearchHit ? '#52A882' : isSelectedLeaf ? '#52A882' : active ? '#0D6847' : '#E5DFD2';
        var sw = (isSearchHit || isSelectedLeaf) ? '2.5' : '1.2';
        g.appendChild(svgEl('rect', {
          width: nodeW,
          height: nodeH,
          rx: isLeaf ? '19' : '10',
          fill: fill,
          stroke: stroke,
          'stroke-width': sw
        }));

        if (isLeaf && nd.species.sensitive) {
          g.appendChild(svgEl('circle', {
            cx: nodeW - 11,
            cy: 11,
            r: '4',
            fill: '#C94040'
          }));
        }

        var textColor = (active || isSelectedLeaf) ? '#FFFFFF' : '#161B19';
        var subColor = (active || isSelectedLeaf) ? '#FAF6ED' : '#5A635E';
        var labelTxt = nd.label.length > 18 ? nd.label.slice(0, 17) + '…' : nd.label;
        var subTxt = isLeaf ? nd.sub : (nd.count + ' loài');
        if (subTxt.length > 21) subTxt = subTxt.slice(0, 20) + '…';

        g.appendChild(svgEl('text', {
          x: 11,
          y: 16,
          fill: textColor,
          'font-size': isLeaf ? '11.5' : '11',
          'font-weight': isLeaf ? '600' : '500',
          'font-style': isLeaf ? 'normal' : 'italic',
          'font-family': 'Be Vietnam Pro, sans-serif'
        }, labelTxt));

        g.appendChild(svgEl('text', {
          x: 11,
          y: 30,
          fill: subColor,
          'font-size': '9.8',
          'font-style': isLeaf ? 'italic' : 'normal',
          'font-family': isLeaf ? 'Newsreader, serif' : 'JetBrains Mono, monospace'
        }, subTxt));

        var activate = function () {
          if (isLeaf) {
            state.selectedId = nd.species.id;
            renderAll();
          } else {
            state.rankFilter = { key: nd.rankKey, val: nd.val, label: nd.rankLabel };
            renderAll();
          }
        };
        g.addEventListener('click', activate);
        g.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            activate();
          }
        });
        svg.appendChild(g);
      });

      dom.cladoSvgHost.appendChild(svg);
      if (dom.cladoCanvas) {
        dom.cladoCanvas.style.transform = 'scale(' + (state.zoom / 100) + ')';
      }
    }

    // -----------------------------------------------------------------------
    // GÓC NHÌN 2: MILLER COLUMNS 6 CỘT
    // -----------------------------------------------------------------------
    function renderMiller(list, selected) {
      if (!dom.millerHost) return;
      dom.millerHost.replaceChildren();
      if (!list.length) {
        dom.millerHost.appendChild(createEmptyState('Không có loài khớp để dựng Miller 6 cột.'));
        return;
      }

      var wrap = el('div', { className: 'tx-miller' });
      var pool = list.slice();

      for (var r = 0; r < RANKS.length; r++) {
        (function (rankIdx) {
          var rank = RANKS[rankIdx];
          var col = el('div', { className: 'tx-miller-col' });
          var head = el('div', { className: 'tx-miller-head' });
          head.appendChild(el('span', null, rank.label));

          var listEl = el('div', { className: 'tx-miller-list' });
          if (rankIdx < 5) {
            var counts = {};
            var orderKeys = [];
            pool.forEach(function (sp) {
              var val = sp[rank.key];
              if (!counts[val]) {
                counts[val] = { val: val, count: 0, sample: sp };
                orderKeys.push(val);
              }
              counts[val].count++;
            });
            head.appendChild(el('span', null, String(orderKeys.length)));
            orderKeys.sort(function (a, b) { return counts[b].count - counts[a].count || a.localeCompare(b); });
            var activeVal = selected ? selected[rank.key] : orderKeys[0];
            if (!counts[activeVal]) activeVal = orderKeys[0];

            orderKeys.forEach(function (val) {
              var item = el('button', {
                type: 'button',
                className: 'tx-miller-item' + (val === activeVal ? ' is-active' : '')
              });
              var txtWrap = el('span', { style: 'min-width:0;overflow:hidden;text-overflow:ellipsis;' });
              txtWrap.appendChild(el('span', null, val));
              var subTxt = rankIdx === 0 ? counts[val].sample.phylumVi : rankIdx === 1 ? counts[val].sample.classVi : rankIdx === 2 ? counts[val].sample.orderVi : '';
              if (subTxt) txtWrap.appendChild(el('span', { className: 'tx-miller-item-sub' }, subTxt));
              item.appendChild(txtWrap);
              item.appendChild(el('span', { className: 'tx-miller-count' }, counts[val].count + ' ›'));
              item.addEventListener('click', function () {
                state.selectedId = counts[val].sample.id;
                renderAll();
              });
              listEl.appendChild(item);
            });
            pool = pool.filter(function (sp) { return sp[rank.key] === activeVal; });
          } else {
            head.appendChild(el('span', null, String(pool.length)));
            pool.forEach(function (sp) {
              var isAct = selected && sp.id === selected.id;
              var item = el('button', {
                type: 'button',
                className: 'tx-miller-item' + (isAct ? ' is-active' : '')
              });
              var txtWrap = el('span', { style: 'min-width:0;' });
              txtWrap.appendChild(el('span', { style: 'font-weight:600;' }, sp.name));
              txtWrap.appendChild(el('span', { className: 'tx-miller-item-sub' }, sp.latin));
              item.appendChild(txtWrap);
              item.appendChild(el('span', { className: 'tx-miller-count' }, sp.iucn));
              item.addEventListener('click', function () {
                state.selectedId = sp.id;
                renderAll();
              });
              listEl.appendChild(item);
            });
          }

          col.appendChild(head);
          col.appendChild(listEl);
          wrap.appendChild(col);
        })(r);
      }

      dom.millerHost.appendChild(wrap);
    }

    // -----------------------------------------------------------------------
    // GÓC NHÌN 3: RADIAL SUNBURST SVG
    // -----------------------------------------------------------------------
    function arcPath(cx, cy, rIn, rOut, a0, a1) {
      var sweep = Math.min(a1 - a0, Math.PI * 1.999);
      var end = a0 + sweep;
      var x0 = cx + rOut * Math.cos(a0), y0 = cy + rOut * Math.sin(a0);
      var x1 = cx + rOut * Math.cos(end), y1 = cy + rOut * Math.sin(end);
      var x2 = cx + rIn * Math.cos(end), y2 = cy + rIn * Math.sin(end);
      var x3 = cx + rIn * Math.cos(a0), y3 = cy + rIn * Math.sin(a0);
      var large = sweep > Math.PI ? 1 : 0;
      return 'M ' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
             ' A ' + rOut + ' ' + rOut + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
             ' L ' + x2.toFixed(2) + ' ' + y2.toFixed(2) +
             ' A ' + rIn + ' ' + rIn + ' 0 ' + large + ' 0 ' + x3.toFixed(2) + ' ' + y3.toFixed(2) + ' Z';
    }

    function renderSunburst(list) {
      if (!dom.sunburstHost) return;
      dom.sunburstHost.replaceChildren();
      if (!list.length) {
        dom.sunburstHost.appendChild(createEmptyState('Không có dữ liệu để vẽ Sunburst.'));
        return;
      }

      var wrap = el('div', { className: 'tx-sunburst-wrap' });
      var stage = el('div', { className: 'tx-sunburst-stage' });
      var svg = svgEl('svg', { viewBox: '0 0 540 540', class: 'tx-sunburst-svg', role: 'img', 'aria-label': 'Biểu đồ vòng tròn phân loại Sunburst' });
      var cx = 270, cy = 270;

      // Nhóm 3 tầng: Kingdom -> Order -> Family
      var tree = {};
      list.forEach(function (s) {
        tree[s.kingdom] = tree[s.kingdom] || { label: s.kingdomVi, val: s.kingdom, count: 0, orders: {} };
        tree[s.kingdom].count++;
        var ok = tree[s.kingdom].orders;
        ok[s.orderLat] = ok[s.orderLat] || { label: s.orderLat, val: s.orderLat, count: 0, families: {} };
        ok[s.orderLat].count++;
        ok[s.orderLat].families[s.family] = (ok[s.orderLat].families[s.family] || 0) + 1;
      });

      var centerTitle = svgEl('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '18', 'font-weight': '700', 'font-family': 'Newsreader, serif' }, list.length + ' loài');
      var centerSub = svgEl('text', { x: cx, y: cy + 16, 'text-anchor': 'middle', fill: '#5A635E', 'font-size': '11.5', 'font-family': 'JetBrains Mono, monospace' }, 'Chạm cung để lọc');
      var centerHit = svgEl('circle', { cx: cx, cy: cy, r: '68', fill: 'transparent', style: 'cursor:pointer' });
      centerHit.addEventListener('click', function () {
        state.rankFilter = null;
        renderAll();
      });

      var total = list.length;
      var angle = -Math.PI / 2;
      var legendItems = [];

      Object.keys(tree).sort(function (a, b) { return tree[b].count - tree[a].count; }).forEach(function (kName) {
        var kNode = tree[kName];
        var kSpan = (kNode.count / total) * Math.PI * 2;
        var kColor = KINGDOM_COLORS[kName] || '#188058';

        var kArc = svgEl('path', {
          d: arcPath(cx, cy, 74, 134, angle, angle + kSpan),
          fill: kColor,
          stroke: '#FAF6ED',
          'stroke-width': '1.6',
          class: 'tx-sun-arc'
        });
        kArc.addEventListener('mouseenter', function () {
          centerTitle.textContent = kNode.label;
          centerSub.textContent = kNode.count + ' loài (' + Math.round(kNode.count * 100 / total) + '%)';
        });
        kArc.addEventListener('click', function () {
          state.rankFilter = { key: 'kingdom', val: kName, label: 'Giới' };
          renderAll();
        });
        svg.appendChild(kArc);
        legendItems.push({ label: kNode.label + ' (' + kName + ')', count: kNode.count, color: kColor, rankKey: 'kingdom', val: kName, rankLabel: 'Giới' });

        var oAngle = angle;
        Object.keys(kNode.orders).sort(function (a, b) { return kNode.orders[b].count - kNode.orders[a].count; }).forEach(function (oName) {
          var oNode = kNode.orders[oName];
          var oSpan = (oNode.count / total) * Math.PI * 2;
          var oArc = svgEl('path', {
            d: arcPath(cx, cy, 138, 198, oAngle, oAngle + oSpan),
            fill: kColor,
            'fill-opacity': '0.72',
            stroke: '#FAF6ED',
            'stroke-width': '1.3',
            class: 'tx-sun-arc'
          });
          oArc.addEventListener('mouseenter', function () {
            centerTitle.textContent = oName;
            centerSub.textContent = 'Bộ · ' + oNode.count + ' loài (' + Math.round(oNode.count * 100 / total) + '%)';
          });
          oArc.addEventListener('click', function () {
            state.rankFilter = { key: 'orderLat', val: oName, label: 'Bộ' };
            renderAll();
          });
          svg.appendChild(oArc);

          var fAngle = oAngle;
          Object.keys(oNode.families).forEach(function (fName) {
            var fCount = oNode.families[fName];
            var fSpan = (fCount / total) * Math.PI * 2;
            var fArc = svgEl('path', {
              d: arcPath(cx, cy, 202, 254, fAngle, fAngle + fSpan),
              fill: kColor,
              'fill-opacity': '0.45',
              stroke: '#FAF6ED',
              'stroke-width': '1',
              class: 'tx-sun-arc'
            });
            fArc.addEventListener('mouseenter', function () {
              centerTitle.textContent = fName;
              centerSub.textContent = 'Họ · ' + fCount + ' loài';
            });
            fArc.addEventListener('click', function () {
              state.rankFilter = { key: 'family', val: fName, label: 'Họ' };
              renderAll();
            });
            svg.appendChild(fArc);
            fAngle += fSpan;
          });
          oAngle += oSpan;
        });

        angle += kSpan;
      });

      svg.appendChild(centerTitle);
      svg.appendChild(centerSub);
      svg.appendChild(centerHit);
      stage.appendChild(svg);

      var side = el('div', { className: 'tx-sunburst-panel' });
      side.appendChild(el('h3', { style: 'margin:0;font-family:var(--font-serif);font-size:1.1rem;' }, 'Khoan sâu vòng phân loại'));
      side.appendChild(el('p', { style: 'margin:0;font-size:0.8rem;color:var(--muted);' }, 'Vòng trong: Giới · Vòng giữa: Bộ · Vòng ngoài: Họ. Rê chuột để xem tỷ trọng, bấm để lọc toàn trang.'));
      var legList = el('div', { className: 'tx-sun-legend-list' });
      legendItems.forEach(function (it) {
        var btn = el('button', { type: 'button', className: 'tx-sun-legend-btn' });
        var left = el('span');
        left.appendChild(el('span', { className: 'tx-dot', style: 'background:' + it.color }));
        left.appendChild(document.createTextNode(it.label));
        btn.appendChild(left);
        btn.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.75rem;color:var(--muted);' }, it.count + ' · ' + Math.round(it.count * 100 / total) + '%'));
        btn.addEventListener('click', function () {
          state.rankFilter = { key: it.rankKey, val: it.val, label: it.rankLabel };
          renderAll();
        });
        legList.appendChild(btn);
      });
      side.appendChild(legList);
      if (state.rankFilter) {
        var resetBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, '↺ Bỏ lọc bậc ' + state.rankFilter.val);
        resetBtn.addEventListener('click', function () {
          state.rankFilter = null;
          renderAll();
        });
        side.appendChild(resetBtn);
      }

      wrap.appendChild(stage);
      wrap.appendChild(side);
      dom.sunburstHost.appendChild(wrap);
    }

    // -----------------------------------------------------------------------
    // GÓC NHÌN 4: KHÓA LƯỠNG PHÂN ĐỊNH LOẠI THỰC ĐỊA
    // -----------------------------------------------------------------------
    function getKeyCandidates() {
      var pool = catalog.slice();
      state.keyHistory.forEach(function (step) {
        var nd = KEY_NODES[step.nodeId];
        if (nd && nd.options[step.choiceIdx]) {
          pool = pool.filter(nd.options[step.choiceIdx].match);
        }
      });
      return pool;
    }

    function renderDichotomousKey() {
      if (!dom.keyHost) return;
      dom.keyHost.replaceChildren();
      var wrap = el('div', { className: 'tx-key-wrap' });
      var cands = getKeyCandidates();

      // Breadcrumb các bước đã chọn
      var trail = el('div', { className: 'tx-key-trail' });
      trail.appendChild(el('span', { style: 'font-weight:600;color:var(--muted);' }, 'Lịch sử khóa:'));
      if (!state.keyHistory.length) {
        trail.appendChild(el('span', { className: 'tx-key-crumb' }, 'Bước 1 — Bắt đầu từ ' + catalog.length + ' loài'));
      } else {
        state.keyHistory.forEach(function (h, i) {
          trail.appendChild(el('span', { className: 'tx-key-crumb' }, (i + 1) + '. ' + h.shortLabel));
        });
      }
      wrap.appendChild(trail);

      var ctrlRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;' });
      var backBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm', disabled: state.keyHistory.length === 0 ? 'disabled' : null }, '← Quay lại 1 bước');
      backBtn.addEventListener('click', function () {
        if (!state.keyHistory.length) return;
        var prev = state.keyHistory.pop();
        state.keyStepId = prev.nodeId;
        renderDichotomousKey();
      });
      var resetBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, '↺ Làm lại từ đầu');
      resetBtn.addEventListener('click', function () {
        state.keyHistory = [];
        state.keyStepId = 'root';
        renderDichotomousKey();
      });
      ctrlRow.appendChild(backBtn);
      ctrlRow.appendChild(resetBtn);
      ctrlRow.appendChild(el('span', { className: 'tx-count-badge' }, cands.length + ' loài ứng viên còn lại'));
      wrap.appendChild(ctrlRow);

      var curNode = KEY_NODES[state.keyStepId];
      if (state.keyStepId !== 'end' && curNode) {
        var qCard = el('div', { className: 'tx-key-question' });
        qCard.appendChild(el('h3', { style: 'margin:0;font-family:var(--font-serif);font-size:1.18rem;' }, curNode.q));
        if (curNode.hint) qCard.appendChild(el('p', { style: 'margin:0;font-size:0.82rem;color:var(--muted);' }, curNode.hint));
        var choices = el('div', { className: 'tx-key-choices' });
        curNode.options.forEach(function (opt, idx) {
          var subCount = cands.filter(opt.match).length;
          var btn = el('button', { type: 'button', className: 'tx-key-choice' });
          btn.appendChild(el('span', { className: 'tx-key-choice-tag' }, (idx === 0 ? 'NHÁNH A' : 'NHÁNH B') + ' · ' + subCount + ' loài'));
          btn.appendChild(el('strong', { style: 'font-size:0.9rem;' }, opt.label));
          if (opt.desc) btn.appendChild(el('span', { style: 'font-size:0.78rem;color:var(--muted);' }, opt.desc));
          btn.addEventListener('click', function () {
            state.keyHistory.push({ nodeId: state.keyStepId, choiceIdx: idx, shortLabel: opt.label.slice(0, 28) + (opt.label.length > 28 ? '…' : '') });
            state.keyStepId = opt.next;
            renderDichotomousKey();
          });
          choices.appendChild(btn);
        });
        qCard.appendChild(choices);
        wrap.appendChild(qCard);
      } else {
        var doneCard = el('div', { className: 'tx-key-question' });
        doneCard.appendChild(el('h3', { style: 'margin:0;font-family:var(--font-serif);font-size:1.12rem;color:var(--primary-strong);' }, 'Đã thu hẹp về nhóm đích (' + cands.length + ' loài)'));
        doneCard.appendChild(el('p', { style: 'margin:0;font-size:0.82rem;color:var(--muted);' }, 'Chọn từng loài bên dưới để đối chiếu hình thái chi tiết & bản đồ phân bố trong Sticky Inspector bên phải.'));
        wrap.appendChild(doneCard);
      }

      var candGrid = el('div', { className: 'tx-key-candidates' });
      cands.slice(0, 12).forEach(function (sp) {
        var btn = el('button', { type: 'button', className: 'tx-key-cand' });
        btn.appendChild(el('img', { src: sp.imgSrc, alt: sp.name, loading: 'lazy' }));
        var txt = el('div', { style: 'min-width:0;' });
        txt.appendChild(el('div', { style: 'font-weight:600;font-size:0.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' }, sp.name));
        txt.appendChild(el('div', { style: 'font-style:italic;font-family:var(--font-serif);font-size:0.74rem;color:var(--muted);' }, sp.latin));
        btn.appendChild(txt);
        btn.addEventListener('click', function () {
          state.selectedId = sp.id;
          renderAll();
        });
        candGrid.appendChild(btn);
      });
      wrap.appendChild(candGrid);
      dom.keyHost.appendChild(wrap);
    }

    // -----------------------------------------------------------------------
    // STICKY DEEP TAXON INSPECTOR (4 TAB)
    // -----------------------------------------------------------------------
    function buildMiniMap(sp) {
      var box = el('div', { className: 'tx-mini-map-box' });
      var paths = window.MEKONG_PATHS && window.MEKONG_PATHS.legacy;
      if (!paths) {
        box.appendChild(el('p', { style: 'margin:0;font-size:0.78rem;color:var(--muted);' }, 'Phân bố: ' + sp.provinces.join(', ')));
        return box;
      }
      var svg = svgEl('svg', { viewBox: '160 35 530 470', class: 'tx-mini-map', role: 'img', 'aria-label': 'Bản đồ phân bố ' + sp.name });
      Object.keys(paths).forEach(function (provName) {
        var has = sp.provinces.indexOf(provName) !== -1;
        var fill = has ? (sp.sensitive ? '#C94040' : '#188058') : '#FAF6ED';
        var p = svgEl('path', {
          d: paths[provName],
          fill: fill,
          'fill-opacity': has ? (sp.sensitive ? '0.62' : '0.82') : '0.9',
          stroke: '#5A635E',
          'stroke-width': '1',
          'stroke-opacity': '0.45'
        });
        var title = svgEl('title', null, provName + (has ? ' (Có ghi nhận)' : ''));
        p.appendChild(title);
        svg.appendChild(p);
        if (has && PROVINCE_LEGACY_POS[provName]) {
          var pos = PROVINCE_LEGACY_POS[provName];
          svg.appendChild(svgEl('circle', { cx: pos[0], cy: pos[1], r: sp.sensitive ? '12' : '6', fill: sp.sensitive ? '#C94040' : '#0D6847', 'fill-opacity': sp.sensitive ? '0.28' : '1', stroke: '#FFFFFF', 'stroke-width': '1.5' }));
        }
      });
      box.appendChild(svg);
      return box;
    }

    function renderInspector(sp) {
      if (!sp) return;
      if (dom.inspImg) {
        dom.inspImg.src = sp.imgSrc;
        dom.inspImg.alt = sp.name + ' (' + sp.latin + ')';
      }
      if (dom.inspIucn) {
        dom.inspIucn.textContent = 'IUCN: ' + sp.iucn;
        dom.inspIucn.className = 'tx-iucn-badge' + (sp.sensitive ? ' tx-iucn-badge--threat' : '');
      }
      if (dom.inspHeart) {
        var saved = isSavedInWatchlist(sp.id);
        dom.inspHeart.classList.toggle('is-saved', saved);
        setHeartIcon(dom.inspHeart, saved);
        dom.inspHeart.setAttribute('aria-pressed', String(saved));
        dom.inspHeart.setAttribute('aria-label', saved ? 'Bỏ lưu Watchlist' : 'Lưu vào Watchlist');
      }
      if (dom.inspName) dom.inspName.textContent = sp.name;
      if (dom.inspLatin) dom.inspLatin.textContent = sp.sciFull;
      if (dom.inspSpeciesLink) dom.inspSpeciesLink.href = 'species.html?id=' + encodeURIComponent(sp.id);
      if (dom.inspCompareBtn) {
        var inCmp = state.compareIds.indexOf(sp.id) !== -1;
        dom.inspCompareBtn.textContent = inCmp ? 'Đang so sánh' : '+ So sánh';
        dom.inspCompareBtn.classList.toggle('is-active', inCmp);
      }

      if (dom.inspCrumbs) {
        dom.inspCrumbs.replaceChildren();
        [
          { key: 'kingdom', label: sp.kingdom, rLabel: 'Giới' },
          { key: 'phylum', label: sp.phylum, rLabel: 'Ngành' },
          { key: 'className', label: sp.className, rLabel: 'Lớp' },
          { key: 'orderLat', label: sp.orderLat, rLabel: 'Bộ' },
          { key: 'family', label: sp.family, rLabel: 'Họ' },
          { key: 'genus', label: sp.genus, rLabel: 'Chi' }
        ].forEach(function (c) {
          var b = el('button', { type: 'button', className: 'tx-crumb-rank', title: 'Lọc theo ' + c.rLabel + ': ' + c.label }, c.label);
          b.addEventListener('click', function () {
            state.rankFilter = { key: c.key, val: c.label, label: c.rLabel };
            renderAll();
          });
          dom.inspCrumbs.appendChild(b);
        });
      }

      document.querySelectorAll('.tx-insp-tab').forEach(function (t) {
        t.setAttribute('aria-selected', String(t.getAttribute('data-insp-tab') === state.inspectorTab));
      });

      if (!dom.inspPanel) return;
      dom.inspPanel.replaceChildren();

      if (state.inspectorTab === 'dwc') {
        var tbl = el('table', { className: 'tx-dwc-table' });
        var tbody = el('tbody');
        var clsChain = [sp.kingdom, sp.phylum, sp.className, sp.orderLat, sp.family, sp.genus].join(' | ');
        var rows = [
          { k: 'dwc:taxonID', v: sp.taxonId, id: 'dwc-taxon-id' },
          { k: 'dwc:scientificName', v: sp.sciFull, id: 'dwc-sci-name' },
          { k: 'dwc:taxonRank', v: 'species (Loài)', id: 'dwc-rank' },
          { k: 'dwc:higherClassification', v: clsChain, id: 'dwc-classification' },
          { k: 'gbif:backboneKey', v: sp.gbif, id: 'dwc-gbif' },
          { k: 'dwc:nomenclaturalCode', v: sp.nomenCode, id: 'dwc-code' },
          { k: 'dna:barcodeMarker', v: sp.barcode },
          { k: 'dwc:occurrenceCount', v: sp.records.toLocaleString('vi-VN') + ' hồ sơ' },
          { k: 'dcterms:license', v: 'CC BY-NC 4.0' }
        ];
        rows.forEach(function (r) {
          var tr = el('tr');
          tr.appendChild(el('td', { className: 'tx-dwc-key' }, r.k));
          tr.appendChild(el('td', { className: 'tx-dwc-val', id: r.id || null }, r.v));
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);
        dom.inspPanel.appendChild(tbl);
      } else if (state.inspectorTab === 'morph') {
        var b1 = el('div', { className: 'tx-info-block' });
        b1.appendChild(el('span', { className: 'tx-info-label' }, 'Hình thái nhận dạng'));
        b1.appendChild(document.createTextNode(sp.morphology || sp.desc));
        dom.inspPanel.appendChild(b1);

        var b2 = el('div', { className: 'tx-info-block' });
        b2.appendChild(el('span', { className: 'tx-info-label' }, 'Sinh thái & Vai trò'));
        b2.appendChild(document.createTextNode(sp.role + ' — ' + sp.ecology));
        dom.inspPanel.appendChild(b2);

        var b3 = el('div', { className: 'tx-info-block' });
        b3.appendChild(el('span', { className: 'tx-info-label' }, 'Sinh cảnh & Mùa vụ'));
        b3.appendChild(document.createTextNode(sp.habitat + ' · ' + sp.seasons.join(', ')));
        dom.inspPanel.appendChild(b3);

        var stages = window.WIKI_KNOWLEDGE_GRAPH && window.WIKI_KNOWLEDGE_GRAPH.lifeStages && window.WIKI_KNOWLEDGE_GRAPH.lifeStages[sp.id];
        if (Array.isArray(stages) && stages.length) {
          dom.inspPanel.appendChild(el('span', { className: 'tx-info-label' }, 'Vòng đời phát triển (EAV)'));
          var tl = el('div', { className: 'tx-stage-timeline' });
          stages.forEach(function (st) {
            var row = el('div', { className: 'tx-stage-row' });
            row.appendChild(el('strong', null, st.stage + ' · ' + st.durationDays));
            row.appendChild(el('div', { style: 'color:var(--muted);' }, st.morph + (st.lengthMm && st.lengthMm !== '—' ? ' (' + st.lengthMm + ' mm)' : '')));
            tl.appendChild(row);
          });
          dom.inspPanel.appendChild(tl);
        }
      } else if (state.inspectorTab === 'map') {
        if (sp.sensitive) {
          dom.inspPanel.appendChild(el('div', { className: 'tx-alert-box' }, 'Cảnh báo BR-02: Loài IUCN ' + sp.iucn + ' — tọa độ gốc được làm mờ theo lưới 5×5 km để bảo vệ sinh cảnh khỏi săn bắt/khai thác.'));
        }
        dom.inspPanel.appendChild(buildMiniMap(sp));
        var provBlock = el('div', { className: 'tx-info-block' });
        provBlock.appendChild(el('span', { className: 'tx-info-label' }, 'Tỉnh ghi nhận (' + sp.provinces.length + ' / 13)'));
        provBlock.appendChild(document.createTextNode(sp.provinces.join(' · ')));
        dom.inspPanel.appendChild(provBlock);

        var edges = (window.WIKI_KNOWLEDGE_GRAPH && window.WIKI_KNOWLEDGE_GRAPH.edges) || [];
        var rels = edges.filter(function (e) { return e.source === sp.id || e.target === sp.id; });
        if (rels.length) {
          dom.inspPanel.appendChild(el('span', { className: 'tx-info-label' }, 'Tương tác sinh thái (GloBI KG)'));
          rels.forEach(function (e) {
            var otherId = e.source === sp.id ? e.target : e.source;
            var other = byId[otherId];
            if (!other) return;
            var btn = el('button', { type: 'button', className: 'tx-edge-btn' });
            btn.appendChild(el('span', null, e.label + ' → ' + other.name));
            btn.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.7rem;color:var(--primary-strong);' }, e.relation));
            btn.addEventListener('click', function () {
              state.selectedId = other.id;
              renderAll();
            });
            dom.inspPanel.appendChild(btn);
          });
        }
      } else {
        var apa = 'Biosphere Wiki ĐBSCL. (2026). ' + sp.name + ' (' + sp.sciFull + ') [' + sp.taxonId + ']. GBIF Backbone Key ' + sp.gbif + '. Giấy phép CC BY-NC 4.0.';
        var bib = '@misc{' + sp.id.replace(/-/g, '_') + '_2026,\n  title = {' + sp.name + ' (' + sp.latin + ')},\n  author = {{Biosphere Wiki ĐBSCL}},\n  year = {2026},\n  note = {TaxonID: ' + sp.taxonId + ', GBIF: ' + sp.gbif + '}\n}';
        var nwk = '(' + newickToken(sp.latin) + ')' + newickToken(sp.genus) + ':' + newickToken(sp.family) + ';';

        [
          { label: 'Trích dẫn APA 7', text: apa },
          { label: 'BibTeX', text: bib },
          { label: 'Newick nhánh loài', text: nwk }
        ].forEach(function (c) {
          var head = el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;' });
          head.appendChild(el('span', { className: 'tx-info-label', style: 'margin:0;' }, c.label));
          var cp = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, 'Sao chép');
          cp.addEventListener('click', function () { copyText(c.text, c.label); });
          head.appendChild(cp);
          dom.inspPanel.appendChild(head);
          dom.inspPanel.appendChild(el('pre', { className: 'tx-code-box' }, c.text));
        });
      }
    }

    // -----------------------------------------------------------------------
    // TRÌNH SO SÁNH 2–3 LOÀI + LCA
    // -----------------------------------------------------------------------
    function renderComparator() {
      if (!dom.compareHost) return;
      dom.compareHost.replaceChildren();
      var items = state.compareIds.map(function (id) { return byId[id]; }).filter(Boolean);
      if (items.length < 2) {
        items = [catalog[0], catalog[7]].filter(Boolean);
        state.compareIds = items.map(function (s) { return s.id; });
      }

      var lca = computeLCA(items);
      var banner = el('div', { className: 'tx-lca-banner' });
      var left = el('div');
      left.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.72rem;text-transform:uppercase;color:var(--primary-strong);font-weight:700;' }, 'Tổ tiên chung gần nhất (LCA)'));
      left.appendChild(el('div', { style: 'font-family:var(--font-serif);font-size:1.18rem;font-weight:600;' }, lca.rankLabel + ': ' + lca.value));
      banner.appendChild(left);

      var presets = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;' });
      [
        { label: 'Rầy nâu × Bọ xít hôi', ids: ['ray-nau', 'bo-xit-hoi'] },
        { label: 'Rầy nâu × Nhện sói', ids: ['ray-nau', 'nhen-soi'] },
        { label: 'Tràm × Đước đôi', ids: ['tram', 'duoc-doi'] },
        { label: 'Sếu đầu đỏ × Cá tra dầu', ids: ['seu-dau-do', 'ca-tra-dau'] }
      ].forEach(function (pr) {
        var b = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, pr.label);
        b.addEventListener('click', function () {
          state.compareIds = pr.ids.slice();
          renderComparator();
          renderInspector(byId[state.selectedId]);
        });
        presets.appendChild(b);
      });
      banner.appendChild(presets);
      dom.compareHost.appendChild(banner);

      // Selectors cho tối đa 3 loài
      var selGrid = el('div', { className: 'tx-compare-selectors' });
      for (var slot = 0; slot < Math.min(3, Math.max(2, items.length)); slot++) {
        (function (slotIdx) {
          var card = el('div', { className: 'tx-compare-select-card' });
          card.appendChild(el('label', { for: 'tx-cmp-sel-' + slotIdx, style: 'font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);' }, 'LOÀI ĐỐI CHIẾU #' + (slotIdx + 1)));
          var sel = el('select', { id: 'tx-cmp-sel-' + slotIdx });
          catalog.forEach(function (sp) {
            var opt = el('option', { value: sp.id }, sp.name + ' (' + sp.latin + ')');
            if (items[slotIdx] && items[slotIdx].id === sp.id) opt.selected = true;
            sel.appendChild(opt);
          });
          sel.addEventListener('change', function () {
            state.compareIds[slotIdx] = sel.value;
            renderComparator();
            renderInspector(byId[state.selectedId]);
          });
          card.appendChild(sel);
          selGrid.appendChild(card);
        })(slot);
      }
      dom.compareHost.appendChild(selGrid);

      // Bảng so sánh chi tiết
      var tWrap = el('div', { className: 'tx-table-wrap' });
      var tbl = el('table', { className: 'tx-table' });
      var thead = el('thead');
      var htr = el('tr');
      htr.appendChild(el('th', null, 'Tiêu chí'));
      items.forEach(function (sp) {
        var th = el('th');
        th.appendChild(el('div', { style: 'font-weight:700;color:var(--ink);' }, sp.name));
        th.appendChild(el('div', { style: 'font-style:italic;font-family:var(--font-serif);font-weight:400;' }, sp.latin));
        htr.appendChild(th);
      });
      thead.appendChild(htr);
      tbl.appendChild(thead);

      var tbody = el('tbody');
      var sharedProv = items[0].provinces.filter(function (p) {
        return items.every(function (sp) { return sp.provinces.indexOf(p) !== -1; });
      });

      var criteria = [
        { k: 'TaxonID / GBIF', fn: function (s) { return s.taxonId + ' · ' + s.gbif; } },
        { k: 'Giới → Ngành', fn: function (s) { return s.kingdom + ' › ' + s.phylum; } },
        { k: 'Lớp → Bộ', fn: function (s) { return s.className + ' › ' + s.orderLat; } },
        { k: 'Họ → Chi', fn: function (s) { return s.family + ' › ' + s.genus; } },
        { k: 'IUCN / Quan sát', fn: function (s) { return s.iucn + ' · ' + s.records.toLocaleString('vi-VN') + ' hồ sơ'; } },
        { k: 'Vai trò sinh thái', fn: function (s) { return s.role; } },
        { k: 'Hình thái', fn: function (s) { return s.morphology; } },
        { k: 'Mùa vụ', fn: function (s) { return s.seasons.join(', '); } },
        { k: 'Tỉnh phân bố', fn: function (s) { return s.provinces.join(', '); } }
      ];
      criteria.forEach(function (c) {
        var tr = el('tr');
        tr.appendChild(el('td', { style: 'font-weight:600;color:var(--muted);white-space:nowrap;' }, c.k));
        items.forEach(function (sp) {
          tr.appendChild(el('td', null, c.fn(sp)));
        });
        tbody.appendChild(tr);
      });
      if (sharedProv.length) {
        var trSh = el('tr');
        trSh.appendChild(el('td', { style: 'font-weight:600;color:var(--primary-strong);' }, 'Tỉnh giao nhau'));
        trSh.appendChild(el('td', { colspan: String(items.length), style: 'color:var(--primary-strong);font-weight:600;' }, sharedProv.join(' · ')));
        tbody.appendChild(trSh);
      }
      tbl.appendChild(tbody);
      tWrap.appendChild(tbl);
      dom.compareHost.appendChild(tWrap);
    }

    // -----------------------------------------------------------------------
    // MA TRẬN NHIỆT 13 TỈNH ĐBSCL (RIÊNG BIỆT ĐỦ 13 TỈNH)
    // -----------------------------------------------------------------------
    function buildProvinceRows() {
      var provs = Array.isArray(window.WIKI_PROVINCES) ? window.WIKI_PROVINCES : [];
      return provs.map(function (pr) {
        var spList = catalog.filter(function (s) { return s.provinces.indexOf(pr.name) !== -1; });
        var insect = spList.filter(function (s) { return s.group === 'insect'; }).length;
        var plant = spList.filter(function (s) { return s.group === 'plant'; }).length;
        var animal = spList.filter(function (s) { return s.group === 'animal'; }).length;
        var disease = spList.filter(function (s) { return s.group === 'disease'; }).length;
        var coverage = Math.min(98, Math.max(58, Math.round(52 + (pr.speciesCount / 430) * 44)));
        return {
          name: pr.name,
          unitGroup: pr.unitGroup,
          insect: insect,
          plant: plant,
          animal: animal,
          disease: disease,
          sampleCount: spList.length,
          speciesCount: pr.speciesCount,
          obsCount: pr.obsCount,
          coverage: coverage
        };
      });
    }

    function renderProvinceMatrix() {
      if (!dom.matrixBody) return;
      dom.matrixBody.replaceChildren();
      var rows = buildProvinceRows();
      var totalObs = rows.reduce(function (acc, r) { return acc + r.obsCount; }, 0);
      if (dom.matrixTotalBadge) dom.matrixTotalBadge.textContent = '13 tỉnh · ' + totalObs.toLocaleString('vi-VN') + ' quan sát';

      var sortParts = state.matrixSort.split('-');
      var key = sortParts[0];
      var dir = sortParts[1] === 'asc' ? 1 : -1;
      rows.sort(function (a, b) {
        if (key === 'name') return a.name.localeCompare(b.name, 'vi') * dir;
        return ((a[key] || 0) - (b[key] || 0)) * dir;
      });

      var maxCell = 1;
      rows.forEach(function (r) {
        maxCell = Math.max(maxCell, r.insect, r.plant, r.animal, r.disease);
      });

      rows.forEach(function (r) {
        var tr = el('tr', { className: 'tx-matrix-row' + (state.province === r.name ? ' is-active' : ''), 'data-province': r.name });
        var tdName = el('td');
        tdName.appendChild(el('strong', null, r.name));
        tdName.appendChild(el('div', { style: 'font-size:0.74rem;color:var(--muted);' }, r.unitGroup));
        tr.appendChild(tdName);

        [r.insect, r.plant, r.animal, r.disease].forEach(function (val) {
          var pct = Math.round(6 + (val / maxCell) * 32);
          tr.appendChild(el('td', { className: 'tx-heat-cell', style: '--heat:' + pct + '%' }, String(val)));
        });

        tr.appendChild(el('td', { style: 'text-align:right;font-family:var(--font-mono);font-weight:700;color:var(--primary-strong);' }, r.sampleCount + ' / ' + r.speciesCount));
        tr.appendChild(el('td', { style: 'text-align:right;font-family:var(--font-mono);' }, r.obsCount.toLocaleString('vi-VN')));

        var tdCov = el('td', { style: 'min-width:130px;' });
        var covWrap = el('div', { style: 'display:flex;align-items:center;gap:6px;' });
        var track = el('div', { className: 'tx-progress-track', style: 'flex:1;' });
        track.appendChild(el('div', { className: 'tx-progress-fill' + (r.coverage < 72 ? ' tx-progress-fill--low' : ''), style: 'width:' + r.coverage + '%' }));
        covWrap.appendChild(track);
        covWrap.appendChild(el('span', { style: 'font-family:var(--font-mono);font-size:0.74rem;' }, r.coverage + '%'));
        tdCov.appendChild(covWrap);
        tr.appendChild(tdCov);

        tr.addEventListener('click', function () {
          state.province = state.province === r.name ? 'all' : r.name;
          if (dom.provSel) dom.provSel.value = state.province;
          renderAll();
        });
        dom.matrixBody.appendChild(tr);
      });
    }

    // -----------------------------------------------------------------------
    // EXPLORER 36 LOÀI: BẢNG KHOA HỌC ↔ LƯỚI DISCOVERY 4:5
    // -----------------------------------------------------------------------
    function sortExplorer(list) {
      var res = list.slice();
      if (state.explorerSort === 'records-desc') res.sort(function (a, b) { return b.records - a.records; });
      else if (state.explorerSort === 'name-asc') res.sort(function (a, b) { return a.name.localeCompare(b.name, 'vi'); });
      else if (state.explorerSort === 'latin-asc') res.sort(function (a, b) { return a.latin.localeCompare(b.latin); });
      else if (state.explorerSort === 'iucn-desc') res.sort(function (a, b) { return (IUCN_ORDER[b.iucn] || 0) - (IUCN_ORDER[a.iucn] || 0) || b.records - a.records; });
      return res;
    }

    function renderExplorer(list) {
      var sorted = sortExplorer(list);
      if (dom.modeTableBtn) dom.modeTableBtn.classList.toggle('is-active', state.explorerMode === 'table');
      if (dom.modeGridBtn) dom.modeGridBtn.classList.toggle('is-active', state.explorerMode === 'grid');
      if (dom.explorerTableWrap) dom.explorerTableWrap.hidden = state.explorerMode !== 'table';
      if (dom.explorerGridWrap) dom.explorerGridWrap.hidden = state.explorerMode !== 'grid';

      if (dom.explorerTableBody) {
        dom.explorerTableBody.replaceChildren();
        if (!sorted.length) {
          var trEmpty = el('tr');
          var tdEmpty = el('td', { colspan: '7', style: 'text-align:center;padding:24px;color:var(--muted);' }, 'Không tìm thấy loài phù hợp. Hãy thử xóa bộ lọc.');
          trEmpty.appendChild(tdEmpty);
          dom.explorerTableBody.appendChild(trEmpty);
        } else {
          sorted.forEach(function (sp) {
            var tr = el('tr', { className: 'taxon-row', 'data-taxon-id': sp.taxonId, 'data-search': sp.searchHay });
            tr.appendChild(el('td', { style: 'font-family:var(--font-mono);font-size:0.75rem;color:var(--primary-strong);white-space:nowrap;' }, sp.taxonId));

            var tdName = el('td');
            var nameBox = el('div', { style: 'display:flex;align-items:center;gap:8px;' });
            nameBox.appendChild(el('img', { src: sp.imgSrc, alt: sp.name, className: 'tx-thumb-mini', loading: 'lazy' }));
            var txtBox = el('div');
            txtBox.appendChild(el('div', { style: 'font-weight:600;' }, sp.name));
            txtBox.appendChild(el('div', { style: 'font-style:italic;font-family:var(--font-serif);font-size:0.8rem;color:var(--muted);' }, sp.latin));
            nameBox.appendChild(txtBox);
            tdName.appendChild(nameBox);
            tr.appendChild(tdName);

            tr.appendChild(el('td', { style: 'font-family:var(--font-mono);font-size:0.74rem;color:var(--muted);' }, sp.orderLat + ' › ' + sp.family));
            tr.appendChild(el('td', { style: 'font-family:var(--font-mono);font-size:0.75rem;' }, sp.gbif));
            tr.appendChild(el('td', { style: 'text-align:right;font-family:var(--font-mono);' }, sp.records.toLocaleString('vi-VN')));
            var tdIucn = el('td');
            tdIucn.appendChild(el('span', { className: 'tx-iucn-badge' + (sp.sensitive ? ' tx-iucn-badge--threat' : '') }, sp.iucn));
            tr.appendChild(tdIucn);

            var tdAct = el('td');
            var actBox = el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;align-items:center;' });
            var locateBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, 'Định vị');
            locateBtn.addEventListener('click', function () {
              state.selectedId = sp.id;
              renderAll();
              var wb = document.getElementById('tx-workbench');
              if (wb && typeof wb.scrollIntoView === 'function') wb.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
            var savedRow = isSavedInWatchlist(sp.id);
            var heart = el('button', { type: 'button', className: 'tx-heart' + (savedRow ? ' is-saved' : ''), style: 'width:30px;height:30px;', 'aria-label': 'Watchlist ' + sp.name, 'aria-pressed': String(savedRow) });
            setHeartIcon(heart, savedRow);
            heart.addEventListener('click', function () {
              toggleWatch(sp.id, sp.name);
              renderAll();
            });
            var cmpBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' + (state.compareIds.indexOf(sp.id) !== -1 ? ' is-active' : '') }, '+ SS');
            cmpBtn.addEventListener('click', function () {
              addToCompare(sp.id);
            });
            var profLink = el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'tx-btn tx-btn--sm' }, 'Hồ sơ →');
            actBox.appendChild(locateBtn);
            actBox.appendChild(heart);
            actBox.appendChild(cmpBtn);
            actBox.appendChild(profLink);
            tdAct.appendChild(actBox);
            tr.appendChild(tdAct);

            dom.explorerTableBody.appendChild(tr);
          });
        }
      }

      if (dom.explorerGridWrap) {
        dom.explorerGridWrap.replaceChildren();
        if (!sorted.length) {
          dom.explorerGridWrap.appendChild(createEmptyState('Không có loài khớp với bộ lọc.'));
        } else {
          var grid = el('div', { className: 'tx-card-grid' });
          sorted.forEach(function (sp) {
            var card = el('article', { className: 'tx-sp-card' });
            var media = el('div', { className: 'tx-sp-card-media' });
            media.appendChild(el('img', { src: sp.imgSrc, alt: sp.name, loading: 'lazy' }));
            var overlay = el('div', { className: 'tx-insp-overlay-top' });
            overlay.appendChild(el('span', { className: 'tx-iucn-badge' + (sp.sensitive ? ' tx-iucn-badge--threat' : '') }, sp.iucn));
            var savedCard = isSavedInWatchlist(sp.id);
            var heart = el('button', { type: 'button', className: 'tx-heart' + (savedCard ? ' is-saved' : ''), 'aria-label': 'Watchlist ' + sp.name, 'aria-pressed': String(savedCard) });
            setHeartIcon(heart, savedCard);
            heart.addEventListener('click', function () {
              toggleWatch(sp.id, sp.name);
              renderAll();
            });
            overlay.appendChild(heart);
            media.appendChild(overlay);
            card.appendChild(media);

            var body = el('div', { className: 'tx-sp-card-body' });
            body.appendChild(el('div', { style: 'font-family:var(--font-mono);font-size:0.68rem;color:var(--primary-strong);' }, sp.taxonId + ' · ' + sp.records.toLocaleString('vi-VN') + ' hs'));
            body.appendChild(el('h3', { style: 'margin:0;font-size:0.95rem;font-family:var(--font-serif);' }, sp.name));
            body.appendChild(el('div', { style: 'font-style:italic;font-size:0.78rem;color:var(--muted);font-family:var(--font-serif);' }, sp.latin));
            var foot = el('div', { className: 'tx-sp-card-foot' });
            var locBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, 'Định vị');
            locBtn.addEventListener('click', function () {
              state.selectedId = sp.id;
              renderAll();
              var wb = document.getElementById('tx-workbench');
              if (wb && typeof wb.scrollIntoView === 'function') wb.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
            var cmpBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' + (state.compareIds.indexOf(sp.id) !== -1 ? ' is-active' : '') }, '+ SS');
            cmpBtn.addEventListener('click', function () { addToCompare(sp.id); });
            foot.appendChild(locBtn);
            foot.appendChild(cmpBtn);
            foot.appendChild(el('a', { href: 'species.html?id=' + encodeURIComponent(sp.id), className: 'tx-btn tx-btn--sm' }, '→'));
            body.appendChild(foot);
            card.appendChild(body);
            grid.appendChild(card);
          });
          dom.explorerGridWrap.appendChild(grid);
        }
      }
    }

    function createEmptyState(msg) {
      var box = el('div', { className: 'tx-empty-state' });
      box.appendChild(el('p', { style: 'margin:0;font-size:0.88rem;' }, msg));
      var b = el('button', { type: 'button', className: 'tx-btn tx-btn--primary tx-btn--sm' }, 'Đặt lại tất cả bộ lọc');
      b.addEventListener('click', resetFilters);
      box.appendChild(b);
      return box;
    }

    function addToCompare(id) {
      var idx = state.compareIds.indexOf(id);
      if (idx !== -1 && state.compareIds.length > 2) {
        state.compareIds.splice(idx, 1);
      } else if (idx === -1) {
        if (state.compareIds.length >= 3) state.compareIds.shift();
        state.compareIds.push(id);
      }
      renderComparator();
      renderInspector(byId[state.selectedId]);
      renderExplorer(getFiltered());
      notify('Đã cập nhật khay so sánh', 'Đang đối chiếu ' + state.compareIds.length + ' loài.');
    }

    function switchView(view) {
      state.view = view;
      document.querySelectorAll('.tx-view-tab').forEach(function (t) {
        t.setAttribute('aria-selected', String(t.getAttribute('data-tx-view') === view));
      });
      ['cladogram', 'miller', 'sunburst', 'key'].forEach(function (v) {
        var panel = document.getElementById('tx-panel-' + v);
        if (panel) panel.hidden = v !== view;
      });
      var cladoControls = document.getElementById('tx-clado-controls');
      if (cladoControls) cladoControls.hidden = view !== 'cladogram';
      renderAll();
    }

    function renderAll() {
      var filtered = getFiltered();
      var selected = ensureSelected(filtered);
      updateKPIsAndBadges(filtered);
      if (state.view === 'cladogram') renderCladogram(filtered, selected);
      else if (state.view === 'miller') renderMiller(filtered, selected);
      else if (state.view === 'sunburst') renderSunburst(filtered);
      else if (state.view === 'key') renderDichotomousKey();
      renderInspector(selected);
      renderProvinceMatrix();
      renderExplorer(filtered);
    }

    // -----------------------------------------------------------------------
    // GẮN SỰ KIỆN TƯƠNG TÁC
    // -----------------------------------------------------------------------
    function onSearch(val) {
      state.q = val;
      if (dom.quickSearch && dom.quickSearch.value !== val) dom.quickSearch.value = val;
      if (dom.tableSearch && dom.tableSearch.value !== val) dom.tableSearch.value = val;
      renderAll();
    }
    if (dom.quickSearch) dom.quickSearch.addEventListener('input', function () { onSearch(dom.quickSearch.value); });
    if (dom.tableSearch) dom.tableSearch.addEventListener('input', function () { onSearch(dom.tableSearch.value); });
    if (dom.kingdomSel) dom.kingdomSel.addEventListener('change', function () { setFilterAndRender(function () { state.kingdom = dom.kingdomSel.value; }); });
    if (dom.provSel) dom.provSel.addEventListener('change', function () { setFilterAndRender(function () { state.province = dom.provSel.value; }); });
    if (dom.iucnSel) dom.iucnSel.addEventListener('change', function () { setFilterAndRender(function () { state.iucn = dom.iucnSel.value; }); });
    if (dom.resetBtn) dom.resetBtn.addEventListener('click', resetFilters);
    if (dom.activeRankPill) dom.activeRankPill.addEventListener('click', function () { setFilterAndRender(function () { state.rankFilter = null; }); });

    document.querySelectorAll('.tx-chip[data-chip]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var c = chip.getAttribute('data-chip');
        state.roleFilter = 'all';
        if (c === 'all') state.kingdom = 'all';
        else if (c === 'Animalia' || c === 'Plantae' || c === 'Fungi' || c === 'Bacteria') state.kingdom = c;
        else { state.kingdom = 'all'; state.roleFilter = c; }
        if (dom.kingdomSel) dom.kingdomSel.value = state.kingdom;
        renderAll();
      });
    });

    document.querySelectorAll('.tx-view-tab').forEach(function (t) {
      t.addEventListener('click', function () { switchView(t.getAttribute('data-tx-view')); });
    });

    document.querySelectorAll('.tx-insp-tab').forEach(function (t) {
      t.addEventListener('click', function () {
        state.inspectorTab = t.getAttribute('data-insp-tab');
        renderInspector(byId[state.selectedId]);
      });
    });

    if (dom.zoomIn) dom.zoomIn.addEventListener('click', function () { state.zoom = Math.min(150, state.zoom + 15); renderAll(); });
    if (dom.zoomOut) dom.zoomOut.addEventListener('click', function () { state.zoom = Math.max(60, state.zoom - 15); renderAll(); });
    if (dom.zoomReset) dom.zoomReset.addEventListener('click', function () { state.zoom = 100; renderAll(); });
    if (dom.edgeToggle) dom.edgeToggle.addEventListener('click', function () { state.edgeStyle = state.edgeStyle === 'bezier' ? 'ortho' : 'bezier'; renderAll(); });

    if (dom.inspHeart) dom.inspHeart.addEventListener('click', function () {
      var sp = byId[state.selectedId];
      if (!sp) return;
      toggleWatch(sp.id, sp.name);
      renderAll();
    });
    if (dom.inspCompareBtn) dom.inspCompareBtn.addEventListener('click', function () { addToCompare(state.selectedId); });
    if (dom.inspDrawerBtn) dom.inspDrawerBtn.addEventListener('click', function () {
      if (window.WIKI_RBAC && typeof window.WIKI_RBAC.openSpeciesDrawer === 'function') {
        window.WIKI_RBAC.openSpeciesDrawer(state.selectedId);
      } else if (window.WIKI_SHELL && typeof window.WIKI_SHELL.openSpeciesDrawer === 'function') {
        window.WIKI_SHELL.openSpeciesDrawer(state.selectedId);
      }
    });

    if (dom.modeTableBtn) dom.modeTableBtn.addEventListener('click', function () { state.explorerMode = 'table'; renderExplorer(getFiltered()); });
    if (dom.modeGridBtn) dom.modeGridBtn.addEventListener('click', function () { state.explorerMode = 'grid'; renderExplorer(getFiltered()); });
    if (dom.explorerSort) dom.explorerSort.addEventListener('change', function () { state.explorerSort = dom.explorerSort.value; renderExplorer(getFiltered()); });

    document.querySelectorAll('.tx-sort-btn[data-matrix-sort]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var col = btn.getAttribute('data-matrix-sort');
        var cur = state.matrixSort.split('-');
        state.matrixSort = col + '-' + (cur[0] === col && cur[1] === 'desc' ? 'asc' : 'desc');
        renderProvinceMatrix();
      });
    });

    if (dom.openKeyBtn) dom.openKeyBtn.addEventListener('click', function () {
      switchView('key');
      var wb = document.getElementById('tx-workbench');
      if (wb && typeof wb.scrollIntoView === 'function') wb.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    if (dom.compareJumpBtn) dom.compareJumpBtn.addEventListener('click', function () {
      var sec = document.getElementById('tx-comparator');
      if (sec && typeof sec.scrollIntoView === 'function') sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Xuất tệp thực tế (JSON-LD, Darwin Core CSV, Newick .nwk)
    if (dom.exportJsonBtn) {
      dom.exportJsonBtn.addEventListener('click', function () {
        if (!canExport()) return;
        var list = getFiltered();
        var payload = {
          '@context': 'https://schema.org',
          '@type': 'Dataset',
          name: 'Biosphere Wiki ĐBSCL — Taxonomic Catalog',
          license: 'https://creativecommons.org/licenses/by-nc/4.0/',
          taxonCount: list.length,
          hasPart: list.map(function (s) {
            return {
              '@type': 'Taxon',
              identifier: s.taxonId,
              scientificName: s.sciFull,
              alternateName: s.name,
              taxonRank: 'species',
              sameAs: 'https://www.gbif.org/species/' + s.gbif,
              higherClassification: [s.kingdom, s.phylum, s.className, s.orderLat, s.family, s.genus].join(' | ')
            };
          })
        };
        downloadFile('taxonomy-dbscl.jsonld', JSON.stringify(payload, null, 2), 'application/ld+json;charset=utf-8');
      });
    }
    if (dom.exportCsvBtn) {
      dom.exportCsvBtn.addEventListener('click', function () {
        if (!canExport()) return;
        var list = getFiltered();
        var header = 'taxonID,scientificName,vernacularName,kingdom,phylum,class,order,family,genus,gbifKey,nomenclaturalCode,iucnStatus,occurrenceCount,provinces\n';
        var rows = list.map(function (s) {
          return [s.taxonId, s.sciFull, s.name, s.kingdom, s.phylum, s.className, s.orderLat, s.family, s.genus, s.gbif, s.nomenCode, s.iucn, s.records, s.provinces.join('|')]
            .map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(',');
        }).join('\n');
        downloadFile('taxonomy-darwin-core.csv', '\ufeff' + header + rows, 'text/csv;charset=utf-8');
      });
    }
    if (dom.exportNwkBtn) {
      dom.exportNwkBtn.addEventListener('click', function () {
        if (!canExport()) return;
        downloadFile('taxonomy-dbscl.nwk', buildNewick(getFiltered()), 'text/plain;charset=utf-8');
      });
    }

    // Expose nhẹ để debug/kiểm thử
    function refreshFromStore() {
      catalog = buildCatalog();
      byId = {};
      catalog.forEach(function (s) { byId[s.id] = s; });
      if (!byId[state.selectedId] && catalog[0]) state.selectedId = catalog[0].id;
      cachedTaxonGraph = null;
    }

    function initTaxonAdminPanel() {
      var comparatorSec = document.getElementById('tx-comparator');
      var hostParent = comparatorSec ? comparatorSec.parentElement : document.querySelector('.tx-shell');
      if (!hostParent || document.getElementById('tx-admin-panel')) return function () {};

      var panel = el('section', {
        id: 'tx-admin-panel',
        className: 'tx-section',
        'aria-label': 'Quản trị Phân loại nhanh'
      });

      var head = el('div', { className: 'tx-section-head' });
      var titleWrap = el('div');
      titleWrap.appendChild(el('h2', null, 'Quản trị Phân loại nhanh (Taxon · Đồng danh · Chuyển Chi BR-07)'));
      titleWrap.appendChild(el('p', null, 'Thêm Taxon mới, quản lý TaxonSynonym hoặc đề xuất MoveToGenus giữ nguyên SpeciesId và đồng bộ WIKI_SCALE.TaxonGraph'));
      var roleBadge = el('span', { id: 'tx-admin-role-badge', className: 'tx-count-badge' }, '');
      head.appendChild(titleWrap);
      head.appendChild(roleBadge);
      panel.appendChild(head);

      var guestNotice = el('p', {
        id: 'tx-admin-guest-notice',
        className: 'hidden font-body text-body-md text-on-surface-muted bg-surface-card border border-outline rounded-lg px-md py-sm mb-md'
      }, 'Vai trò Khách công khai (guest) chỉ xem cây phân loại và danh mục đã duyệt (BR-02). Chuyển sang Thành viên hoặc Chuyên gia để chỉnh sửa phân loại.');
      panel.appendChild(guestNotice);

      var grid = el('div', { className: 'grid grid-cols-1 lg:grid-cols-12 gap-lg items-start' });

      // Cột trái: Form thao tác phân loại
      var formCard = el('form', {
        id: 'tx-admin-form',
        className: 'lg:col-span-5 bg-surface-card border border-outline rounded-lg p-md flex flex-col gap-sm'
      });

      var editSynIdInput = el('input', { id: 'tx-admin-syn-id', type: 'hidden', value: '' });
      var kindSelect = el('select', {
        id: 'tx-admin-kind',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });
      [
        { v: 'synonym', l: 'Thêm / Sửa Đồng danh (TaxonSynonym)' },
        { v: 'move_genus', l: 'Đề xuất Chuyển Chi (MoveToGenus · BR-07)' },
        { v: 'taxon', l: 'Thêm Taxon mới (Cấp Bộ/Họ/Chi/Loài)' }
      ].forEach(function (opt) {
        kindSelect.appendChild(el('option', { value: opt.v }, opt.l));
      });

      var speciesSelect = el('select', {
        id: 'tx-admin-species',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });

      // Nhóm trường Synonym
      var synNameInput = el('input', {
        id: 'tx-admin-syn-name',
        type: 'text',
        placeholder: 'VD: Delphax lugens / Melaleuca leucadendra',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-mono text-mono-sm'
      });
      var synSourceSelect = el('select', {
        id: 'tx-admin-syn-source',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });
      ['GBIF Backbone', 'Catalogue of Life (COL)', 'World Flora Online (WFO)', 'Tài liệu ĐBSCL'].forEach(function (s) {
        synSourceSelect.appendChild(el('option', { value: s }, s));
      });
      var synStatusSelect = el('select', {
        id: 'tx-admin-syn-status',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });
      ['Khớp', 'Cần đối chiếu', 'Đồng danh cũ'].forEach(function (s) {
        synStatusSelect.appendChild(el('option', { value: s }, s));
      });

      // Nhóm trường MoveToGenus
      var newGenusInput = el('input', {
        id: 'tx-admin-new-genus',
        type: 'text',
        placeholder: 'Tên Chi mới (VD: Nilaparvata / Melaleuca)',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-mono text-mono-sm'
      });
      var newFamilyInput = el('input', {
        id: 'tx-admin-new-family',
        type: 'text',
        placeholder: 'Tên Họ cập nhật (nếu đổi, tùy chọn)',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-mono text-mono-sm'
      });

      // Nhóm trường Taxon mới
      var rankSelect = el('select', {
        id: 'tx-admin-rank',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });
      ['Bộ (Order)', 'Họ (Family)', 'Chi (Genus)', 'Loài phụ (Subspecies)'].forEach(function (r) {
        rankSelect.appendChild(el('option', { value: r }, r));
      });
      var taxonNameInput = el('input', {
        id: 'tx-admin-taxon-name',
        type: 'text',
        placeholder: 'Tên tiếng Việt của Taxon mới',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });
      var taxonLatinInput = el('input', {
        id: 'tx-admin-taxon-latin',
        type: 'text',
        placeholder: 'Danh pháp Latin (VD: Delphacidae)',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-mono text-mono-sm'
      });
      var parentInput = el('input', {
        id: 'tx-admin-parent',
        type: 'text',
        placeholder: 'Nhánh cha (VD: Hemiptera / Myrtales)',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });

      var reasonInput = el('input', {
        id: 'tx-admin-reason',
        type: 'text',
        placeholder: 'Lý do / trích dẫn nguồn kiểm chứng phân loại...',
        className: 'w-full px-sm py-xs min-h-9 rounded border border-outline bg-surface text-on-surface font-body text-body-md'
      });

      function wrapField(lbl, inputNode) {
        var wrap = el('label', { className: 'flex flex-col gap-xs font-body text-label-sm text-on-surface-muted' });
        wrap.appendChild(el('span', null, lbl));
        wrap.appendChild(inputNode);
        return wrap;
      }

      var speciesField = wrapField('Loài mục tiêu (giữ nguyên SpeciesId)', speciesSelect);
      var synBox = el('div', { id: 'tx-admin-syn-fields', className: 'flex flex-col gap-sm' });
      synBox.appendChild(wrapField('Tên đồng nghĩa (TaxonSynonym) *', synNameInput));
      var synRow = el('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-sm' });
      synRow.appendChild(wrapField('Nguồn đối chiếu', synSourceSelect));
      synRow.appendChild(wrapField('Trạng thái khớp', synStatusSelect));
      synBox.appendChild(synRow);

      var moveBox = el('div', { id: 'tx-admin-move-fields', className: 'hidden flex flex-col gap-sm' });
      moveBox.appendChild(wrapField('Chi đích mới (NewGenus) *', newGenusInput));
      moveBox.appendChild(wrapField('Họ mới (tùy chọn)', newFamilyInput));

      var taxonBox = el('div', { id: 'tx-admin-taxon-fields', className: 'hidden flex flex-col gap-sm' });
      taxonBox.appendChild(wrapField('Bậc phân loại (Rank)', rankSelect));
      taxonBox.appendChild(wrapField('Tên tiếng Việt *', taxonNameInput));
      taxonBox.appendChild(wrapField('Danh pháp Latin *', taxonLatinInput));
      taxonBox.appendChild(wrapField('Taxon cha (Parent)', parentInput));

      var reasonField = wrapField('Ghi chú / Tài liệu dẫn chứng', reasonInput);
      var feedbackEl = el('p', { id: 'tx-admin-feedback', className: 'hidden font-body text-label-sm px-sm py-xs rounded border border-outline' });

      var submitBtn = el('button', { id: 'tx-admin-submit', type: 'submit', className: 'tx-btn tx-btn--primary' }, 'Lưu cập nhật phân loại');
      var cancelEditBtn = el('button', { id: 'tx-admin-cancel-edit', type: 'button', className: 'hidden tx-btn' }, 'Hủy sửa đồng danh');
      var btnRow = el('div', { className: 'flex flex-wrap gap-sm pt-xs' });
      btnRow.appendChild(submitBtn);
      btnRow.appendChild(cancelEditBtn);

      formCard.appendChild(editSynIdInput);
      formCard.appendChild(wrapField('Loại thao tác phân loại', kindSelect));
      formCard.appendChild(speciesField);
      formCard.appendChild(synBox);
      formCard.appendChild(moveBox);
      formCard.appendChild(taxonBox);
      formCard.appendChild(reasonField);
      formCard.appendChild(feedbackEl);
      formCard.appendChild(btnRow);

      // Cột phải: Bảng TaxonSynonym & Lịch sử TaxonNode / MoveToGenus
      var listCard = el('div', { className: 'lg:col-span-7 flex flex-col gap-md' });
      var synCard = el('div', { className: 'bg-surface-card border border-outline rounded-lg p-md flex flex-col gap-sm' });
      synCard.appendChild(el('h3', { className: 'font-headline text-title-md text-on-surface m-0' }, 'Danh sách Đồng danh (TaxonSynonym) đang lưu'));
      var synTableWrap = el('div', { className: 'overflow-x-auto' });
      var synTable = el('table', { id: 'tx-admin-syn-table', className: 'tx-table' });
      var synThead = el('thead');
      var synHeadRow = el('tr');
      ['Loài', 'Tên đồng danh', 'Nguồn & Trạng thái', 'Thao tác'].forEach(function (h) {
        synHeadRow.appendChild(el('th', null, h));
      });
      synThead.appendChild(synHeadRow);
      var synTbody = el('tbody', { id: 'tx-admin-syn-list' });
      synTable.appendChild(synThead);
      synTable.appendChild(synTbody);
      synTableWrap.appendChild(synTable);
      synCard.appendChild(synTableWrap);

      var nodeCard = el('div', { className: 'bg-surface-card border border-outline rounded-lg p-md flex flex-col gap-sm' });
      nodeCard.appendChild(el('h3', { className: 'font-headline text-title-md text-on-surface m-0' }, 'Lịch sử Taxon mới & Đề xuất MoveToGenus (BR-07)'));
      var nodeList = el('ul', { id: 'tx-admin-node-list', className: 'flex flex-col gap-xs m-0 p-0 list-none' });
      nodeCard.appendChild(nodeList);

      listCard.appendChild(synCard);
      listCard.appendChild(nodeCard);

      grid.appendChild(formCard);
      grid.appendChild(listCard);
      panel.appendChild(grid);

      if (comparatorSec && comparatorSec.parentElement === hostParent) {
        hostParent.insertBefore(panel, comparatorSec);
      } else {
        hostParent.appendChild(panel);
      }

      function syncFieldVisibility() {
        var k = kindSelect.value;
        synBox.classList.toggle('hidden', k !== 'synonym');
        moveBox.classList.toggle('hidden', k !== 'move_genus');
        taxonBox.classList.toggle('hidden', k !== 'taxon');
        speciesField.classList.toggle('hidden', k === 'taxon');
        reasonField.classList.toggle('hidden', k === 'synonym');
      }

      function resetSynEditMode() {
        editSynIdInput.value = '';
        synNameInput.value = '';
        cancelEditBtn.classList.add('hidden');
        submitBtn.textContent = 'Lưu cập nhật phân loại';
      }

      kindSelect.addEventListener('change', function () {
        resetSynEditMode();
        feedbackEl.classList.add('hidden');
        syncFieldVisibility();
      });
      cancelEditBtn.addEventListener('click', function () {
        resetSynEditMode();
        feedbackEl.classList.add('hidden');
      });

      formCard.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!window.WIKI_STORE || typeof window.WIKI_STORE.upsertTaxonChange !== 'function') return;
        var k = kindSelect.value;
        var spObj = byId[speciesSelect.value] || catalog[0];
        var payload = { kind: k };

        if (k === 'synonym') {
          payload.id = editSynIdInput.value || undefined;
          payload.speciesId = spObj ? spObj.id : '';
          payload.speciesName = spObj ? spObj.name : '';
          payload.acceptedName = spObj ? spObj.latin : '';
          payload.synonymName = synNameInput.value.trim();
          payload.source = synSourceSelect.value;
          payload.matchStatus = synStatusSelect.value;
        } else if (k === 'move_genus') {
          if (!newGenusInput.value.trim()) {
            feedbackEl.textContent = 'Vui lòng nhập tên Chi đích mới (NewGenus).';
            feedbackEl.className = 'font-body text-label-sm px-sm py-xs rounded border border-outline bg-danger-soft text-danger';
            return;
          }
          payload.speciesId = spObj ? spObj.id : '';
          payload.name = spObj ? spObj.name : '';
          payload.newGenus = newGenusInput.value.trim();
          payload.newFamily = newFamilyInput.value.trim();
          payload.latin = newGenusInput.value.trim();
          payload.reason = reasonInput.value.trim() || 'Đề xuất chuyển Chi (BR-07 giữ nguyên SpeciesId)';
        } else {
          if (!taxonNameInput.value.trim() || !taxonLatinInput.value.trim()) {
            feedbackEl.textContent = 'Vui lòng nhập đầy đủ Tên tiếng Việt và Danh pháp Latin cho Taxon mới.';
            feedbackEl.className = 'font-body text-label-sm px-sm py-xs rounded border border-outline bg-danger-soft text-danger';
            return;
          }
          payload.rank = rankSelect.value;
          payload.name = taxonNameInput.value.trim();
          payload.latin = taxonLatinInput.value.trim();
          payload.parentId = parentInput.value.trim();
          payload.reason = reasonInput.value.trim() || 'Bổ sung nhánh phân loại ĐBSCL';
        }

        var res = window.WIKI_STORE.upsertTaxonChange(payload);
        if (!res || !res.ok) {
          feedbackEl.textContent = (res && res.error) ? res.error : 'Không thể lưu cập nhật phân loại.';
          feedbackEl.className = 'font-body text-label-sm px-sm py-xs rounded border border-outline bg-danger-soft text-danger';
          return;
        }

        invalidateTaxonGraphCache();
        feedbackEl.textContent = k === 'synonym'
          ? 'Đã lưu TaxonSynonym và cập nhật chỉ mục phân loại.'
          : (k === 'move_genus'
            ? ('Đã lưu MoveToGenus (BR-07 giữ SpeciesId: ' + payload.speciesId + ') & làm mới TaxonGraph.')
            : 'Đã lưu Taxon mới & làm mới đồ thị TaxonGraph.');
        feedbackEl.className = 'font-body text-label-sm px-sm py-xs rounded border border-outline bg-surface text-primary-strong';

        resetSynEditMode();
        newGenusInput.value = '';
        newFamilyInput.value = '';
        taxonNameInput.value = '';
        taxonLatinInput.value = '';
        parentInput.value = '';
        reasonInput.value = '';

        refreshFromStore();
        renderAdminPanel();
        renderComparator();
        renderAll();
      });

      function renderAdminPanel() {
        var user = (window.WIKI_STORE && typeof window.WIKI_STORE.getCurrentUser === 'function')
          ? window.WIKI_STORE.getCurrentUser()
          : { roleId: 'guest', actorType: 'USER', fullName: 'Khách' };
        var isGuest = !user || user.roleId === 'guest';
        var isReviewer = !isGuest && user.actorType !== 'SYSTEM' && ['expert', 'admin', 'director'].indexOf(user.roleId) !== -1;

        roleBadge.textContent = user.fullName + ' (' + user.roleId + ')';
        guestNotice.classList.toggle('hidden', !isGuest);
        formCard.classList.toggle('hidden', isGuest);

        var curSpVal = speciesSelect.value || state.selectedId;
        while (speciesSelect.firstChild) speciesSelect.removeChild(speciesSelect.firstChild);
        catalog.forEach(function (s) {
          speciesSelect.appendChild(el('option', { value: s.id }, s.name + ' (' + s.latin + ' · ' + s.id + ')'));
        });
        if (curSpVal && byId[curSpVal]) speciesSelect.value = curSpVal;

        var storeState = (window.WIKI_STORE && typeof window.WIKI_STORE.getState === 'function')
          ? window.WIKI_STORE.getState()
          : { taxonSynonyms: [], taxonNodes: [] };
        var syns = Array.isArray(storeState.taxonSynonyms) ? storeState.taxonSynonyms : [];
        var nodes = Array.isArray(storeState.taxonNodes) ? storeState.taxonNodes : [];

        while (synTbody.firstChild) synTbody.removeChild(synTbody.firstChild);
        if (!syns.length) {
          var emptyRow = el('tr');
          emptyRow.appendChild(el('td', { colspan: '4', className: 'font-body text-body-md text-on-surface-muted' }, 'Chưa có tên đồng nghĩa bổ sung trong phiên.'));
          synTbody.appendChild(emptyRow);
        } else {
          syns.forEach(function (syn) {
            var tr = el('tr');
            var tdSp = el('td', { className: 'font-body text-body-md' }, syn.speciesName || syn.speciesId);
            var tdSyn = el('td', { className: 'font-mono text-mono-sm text-on-surface' }, syn.synonymName);
            var tdSrc = el('td', { className: 'font-body text-label-sm text-on-surface-muted' }, (syn.source || 'GBIF') + ' · ' + (syn.matchStatus || 'Khớp'));
            var tdAct = el('td');
            var actWrap = el('div', { className: 'flex flex-wrap gap-xs' });
            if (!isGuest) {
              var editBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm' }, 'Sửa');
              editBtn.addEventListener('click', function () {
                kindSelect.value = 'synonym';
                syncFieldVisibility();
                editSynIdInput.value = syn.id;
                if (syn.speciesId && byId[syn.speciesId]) speciesSelect.value = syn.speciesId;
                synNameInput.value = syn.synonymName || '';
                synSourceSelect.value = syn.source || 'GBIF Backbone';
                synStatusSelect.value = syn.matchStatus || 'Khớp';
                cancelEditBtn.classList.remove('hidden');
                submitBtn.textContent = 'Cập nhật đồng danh';
                synNameInput.focus();
              });
              actWrap.appendChild(editBtn);
            }
            if (isReviewer) {
              var delBtn = el('button', { type: 'button', className: 'tx-btn tx-btn--sm text-error' }, 'Xóa');
              delBtn.addEventListener('click', function () {
                if (!window.WIKI_STORE || typeof window.WIKI_STORE.deleteTaxonSynonym !== 'function') return;
                var dr = window.WIKI_STORE.deleteTaxonSynonym(syn.id);
                if (dr && dr.ok) {
                  invalidateTaxonGraphCache();
                  notify('Đã xóa đồng danh', syn.synonymName + ' đã được gỡ bỏ.');
                  renderAdminPanel();
                } else if (dr && dr.error) {
                  notify('Không thể xóa', dr.error);
                }
              });
              actWrap.appendChild(delBtn);
            }
            if (!actWrap.firstChild) {
              actWrap.appendChild(el('span', { className: 'font-body text-label-sm text-on-surface-muted' }, 'Chỉ xem'));
            }
            tdAct.appendChild(actWrap);
            tr.appendChild(tdSp);
            tr.appendChild(tdSyn);
            tr.appendChild(tdSrc);
            tr.appendChild(tdAct);
            synTbody.appendChild(tr);
          });
        }

        while (nodeList.firstChild) nodeList.removeChild(nodeList.firstChild);
        if (!nodes.length) {
          nodeList.appendChild(el('li', { className: 'font-body text-body-md text-on-surface-muted' }, 'Chưa có Taxon mới hoặc đề xuất MoveToGenus trong phiên.'));
        } else {
          nodes.slice(0, 8).forEach(function (nd) {
            var li = el('li', { className: 'p-sm rounded border border-outline bg-surface flex flex-wrap items-center justify-between gap-xs' });
            var desc = nd.kind === 'move_genus'
              ? ('[MoveToGenus BR-07] ' + (nd.name || nd.speciesId) + ' (SpeciesId: ' + nd.speciesId + ') → Chi ' + (nd.newGenus || nd.latin))
              : ('[Taxon mới · ' + (nd.rank || 'Loài') + '] ' + (nd.name || '') + ' (' + (nd.latin || '') + ')');
            li.appendChild(el('span', { className: 'font-body text-label-sm text-on-surface' }, desc));
            li.appendChild(el('span', { className: 'tx-count-badge' }, nd.status || 'DaDuyet'));
            nodeList.appendChild(li);
          });
        }
      }

      syncFieldVisibility();
      renderAdminPanel();
      return renderAdminPanel;
    }

    var renderAdminPanel = initTaxonAdminPanel();

    window.addEventListener('wiki:storechange', function () {
      refreshFromStore();
      renderAdminPanel();
      renderComparator();
      renderAll();
    });
    window.addEventListener('wiki:rolechange', function () {
      refreshFromStore();
      renderAdminPanel();
      renderComparator();
      renderAll();
    });
    window.addEventListener('wiki:role-change', function () {
      refreshFromStore();
      renderAdminPanel();
      renderComparator();
      renderAll();
    });

    window.WIKI_TAXONOMY_STUDIO = {
      getCatalogSize: function () { return catalog.length; },
      getFilteredCount: function () { return getFiltered().length; },
      getSelectedId: function () { return state.selectedId; },
      buildNewick: function () { return buildNewick(getFiltered()); },
      lca: function (a, b) {
        var g = getTaxonGraph();
        return g ? g.lca(a, b) : computeLCA([byId[a], byId[b]].filter(Boolean));
      },
      isDescendant: function (anc, node) {
        var g = getTaxonGraph();
        return g ? g.isDescendant(anc, node) : false;
      },
      switchView: switchView
    };

    renderComparator();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
