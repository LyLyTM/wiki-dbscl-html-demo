// Bộ đồ họa vector SVG khoa học — Biosphere Wiki ĐBSCL (dùng currentColor & token CSS, tự thích nghi Light/Dark)
window.WIKI_ART = (function () {
  function mekongMapSVG() {
    var provinces = [
      [196, 56, 'Long An', 'end'],
      [88, 92, 'An Giang', 'end'],
      [148, 92, 'Đồng Tháp', 'start'],
      [212, 108, 'Tiền Giang', 'start'],
      [234, 146, 'Bến Tre', 'start'],
      [172, 144, 'Vĩnh Long', 'end'],
      [138, 162, 'Cần Thơ', 'end'],
      [130, 198, 'Hậu Giang', 'end'],
      [212, 188, 'Trà Vinh', 'start'],
      [174, 218, 'Sóc Trăng', 'start'],
      [68, 152, 'Kiên Giang', 'end'],
      [132, 248, 'Bạc Liêu', 'start'],
      [84, 272, 'Cà Mau', 'end']
    ];
    var dots = provinces.map(function (p) {
      var tx = p[3] === 'start' ? p[0] + 9 : p[0] - 9;
      return '<g class="map-node">' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="currentColor" fill-opacity="0.16"/>' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.4" fill="currentColor" stroke="var(--bg)" stroke-width="1.4"/>' +
        '<text x="' + tx + '" y="' + (p[1] + 3) + '" text-anchor="' + p[3] + '" font-size="8.6" font-weight="700" font-family="var(--font-sans)" fill="currentColor">' + p[2] + '</text>' +
      '</g>';
    }).join('');

    return '<svg viewBox="0 0 320 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ phân bố 13 tỉnh Đồng bằng sông Cửu Long">' +
      '<g stroke="currentColor" stroke-opacity="0.12" stroke-width="0.7" stroke-dasharray="3 3">' +
        '<line x1="20" y1="68" x2="300" y2="68"/><line x1="20" y1="148" x2="300" y2="148"/><line x1="20" y1="228" x2="300" y2="228"/>' +
        '<line x1="90" y1="16" x2="90" y2="294"/><line x1="170" y1="16" x2="170" y2="294"/><line x1="250" y1="16" x2="250" y2="294"/>' +
      '</g>' +
      '<text x="24" y="64" font-size="7" font-family="var(--font-mono)" fill="currentColor" fill-opacity="0.45">10°30\'N</text>' +
      '<text x="24" y="224" font-size="7" font-family="var(--font-mono)" fill="currentColor" fill-opacity="0.45">9°00\'N</text>' +
      /* Đảo Phú Quốc tinh gọn */
      '<path d="M26 112c5-4 11 2 10 12-1 8-6 13-11 10-4-3-3-18 1-22z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.4" stroke-width="1"/>' +
      /* Vùng địa lý ĐBSCL */
      '<path d="M74 68c16-14 48-12 72-18 28-8 58-22 86-12 18 6 24 28 16 44-8 14 22 30 22 52 0 22-22 44-42 66-22 24-58 48-84 68-16 12-36 28-56 26-18-2-24-22-18-46 6-24-12-40-20-62-8-22-6-58 8-82 6-10 10-28 16-36z" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>' +
      /* Nhánh sông Tiền & sông Hậu tỏa 9 cửa */
      '<path d="M84 52c22 28 52 54 88 80 28 20 56 24 80 22M138 92c28 22 64 46 96 74M88 78c18 38 42 74 74 106 24 24 38 40 50 50" stroke="currentColor" stroke-opacity="0.48" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M196 144c24 8 42 18 54 28M172 178c20 12 36 22 44 34" stroke="currentColor" stroke-opacity="0.34" stroke-width="1.4" stroke-linecap="round"/>' +
      /* La bàn nhỏ */
      '<g transform="translate(278,38)" stroke="currentColor" stroke-opacity="0.55">' +
        '<circle r="13" stroke-width="0.9" fill="none"/><path d="M0-10L3 0 0 10-3 0Z" fill="currentColor" fill-opacity="0.65"/><text x="-3.2" y="-15" font-size="7.5" font-family="var(--font-mono)" fill="currentColor" stroke="none">B</text>' +
      '</g>' +
      dots +
    '</svg>';
  }

  function speciesSVG(id) {
    var map = {
      'ray-nau': '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="110" cy="74" rx="18" ry="30" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/>' +
        '<circle cx="110" cy="40" r="10" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M104 33c-6-8-14-10-20-9M116 33c6-8 14-10 20-9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M98 52c-28-6-42 12-40 36 2 20 18 28 38 14M122 52c28-6 42 12 40 36-2 20-18 28-38 14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M96 64c-16 4-26 16-24 28M124 64c16 4 26 16 24 28M98 58l-22-14M122 58l22-14M96 76l-30 4M124 76l30 4M100 94l-24 26M120 94l24 26" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M96 74h28M98 84h24M102 94h16" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/>' +
      '</svg>',
      'nhen-soi': '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="110" cy="54" rx="13" ry="15" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>' +
        '<ellipse cx="110" cy="88" rx="18" ry="24" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M104 42c-2-5-5-8-5-8M116 42c2-5 5-8 5-8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
        '<circle cx="106" cy="44" r="1.6" fill="currentColor"/><circle cx="114" cy="44" r="1.6" fill="currentColor"/>' +
        '<path d="M98 48L74 26 62 42M122 48l24-22 12 16M96 54L60 44 46 66M124 54l36-10 14 22M96 60L58 68 48 94M124 60l38 8 10 26M99 66L68 96 62 122M121 66l31 30 6 26" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M110 70v32M103 82c4 3 10 3 14 0" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.3"/>' +
      '</svg>',
      'sen-hong': '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="110" cy="108" rx="68" ry="16" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.5"/>' +
        '<path d="M72 108c18-6 58-6 76 0M110 94v24" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>' +
        '<path d="M110 24c14 18 18 42 0 60-18-18-14-42 0-60z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>' +
        '<path d="M110 84c-24-8-38-28-34-48 16 10 28 26 34 48zM110 84c24-8 38-28 34-48-16 10-28 26-34 48z" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M110 84c-34-2-52-18-54-36 20 2 38 14 54 36zM110 84c34-2 52-18 54-36-20 2-38 14-54 36z" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.5"/>' +
      '</svg>',
      'lua-mua-noi': '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M40 108c24-6 48 6 72 0s48-6 68 0" stroke="currentColor" stroke-opacity="0.38" stroke-width="1.5"/>' +
        '<path d="M88 120c2-36 10-72 34-94M114 120c4-32 18-62 46-74" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M88 94c-18-12-26-28-24-44 14 12 22 26 24 44zM116 88c20-16 34-24 50-22-16 14-32 20-50 22z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4"/>' +
        '<g fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.2">' +
          '<ellipse cx="126" cy="30" rx="5" ry="3" transform="rotate(-24 126 30)"/>' +
          '<ellipse cx="136" cy="36" rx="5" ry="3" transform="rotate(-10 136 36)"/>' +
          '<ellipse cx="144" cy="44" rx="5" ry="3" transform="rotate(8 144 44)"/>' +
          '<ellipse cx="150" cy="54" rx="5" ry="3" transform="rotate(24 150 54)"/>' +
          '<ellipse cx="164" cy="48" rx="5" ry="3" transform="rotate(14 164 48)"/>' +
          '<ellipse cx="172" cy="58" rx="5" ry="3" transform="rotate(32 172 58)"/>' +
        '</g>' +
      '</svg>',
      'duoc-doi': '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M36 116h148" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.6"/>' +
        '<path d="M110 34v52" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M110 68c-22 8-34 26-38 48M110 74c-12 10-20 26-22 42M110 68c22 8 34 26 38 48M110 74c12 10 20 26 22 42" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
        '<ellipse cx="110" cy="34" rx="34" ry="18" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.6"/>' +
        '<ellipse cx="82" cy="44" rx="22" ry="13" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4"/>' +
        '<ellipse cx="138" cy="44" rx="22" ry="13" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4"/>' +
        '<path d="M96 48v20M126 50v18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>',
      'dao-on': '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M40 104C64 60 112 36 176 32c-22 44-72 72-136 72z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.7"/>' +
        '<path d="M40 104C88 76 128 54 176 32" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/>' +
        '<path d="M84 68c12-10 26-12 36-6-10 10-24 12-36 6z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="152" cy="86" r="24" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M152 70c8 10 10 18 0 26-10-8-8-16 0-26z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>' +
        '<line x1="145" y1="84" x2="159" y2="84" stroke="currentColor" stroke-width="1.2"/><line x1="146" y1="89" x2="158" y2="89" stroke="currentColor" stroke-width="1.2"/>' +
      '</svg>'
    };
    return map[id] || map['sen-hong'];
  }

  function habitatSVG(key) {
    var map = {
      'ruong-lua': '<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M14 124h212M24 102h192" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.4"/>' +
        '<path d="M56 124c2-26 10-52 24-68M72 124c4-22 14-44 28-56M116 124c2-28 12-56 26-72M134 124c4-24 14-46 28-58M174 124c2-24 10-48 22-62" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '<circle cx="182" cy="40" r="14" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.3"/>' +
      '</svg>',
      'ngap-man': '<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M14 120c32-8 64 8 96 0s64-8 116 0" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.8"/>' +
        '<path d="M84 48v44M84 74c-16 8-26 24-28 44M84 74c16 8 26 24 28 44M154 56v38M154 78c-14 8-22 22-24 40M154 78c14 8 22 22 24 40" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '<ellipse cx="84" cy="44" rx="34" ry="18" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.5"/>' +
        '<ellipse cx="154" cy="52" rx="28" ry="16" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>' +
      '</svg>',
      'dong-lu': '<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M16 114c28-6 56 6 84 0s56-6 84 0 28 4 40 0M24 132c36-6 72 6 108 0s60-6 84 0" stroke="currentColor" stroke-opacity="0.38" stroke-width="1.5"/>' +
        '<ellipse cx="92" cy="108" rx="34" ry="8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4"/>' +
        '<path d="M148 44c12 16 14 36 0 52-14-16-12-36 0-52zM148 96c-20-6-32-22-28-38 14 8 22 20 28 38zM148 96c20-6 32-22 28-38-14 8-22 20-28 38z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.5"/>' +
      '</svg>',
      'vuon-kenh': '<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M20 124c48-10 92-12 200-4" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.6"/>' +
        '<path d="M74 118c0-26 14-48 38-64M74 118c-16-14-34-22-50-22M74 118c18-10 38-12 56-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '<circle cx="164" cy="64" r="10" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M150 64h28M164 50v28" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/>' +
      '</svg>'
    };
    return map[key] || map['ruong-lua'];
  }

  function ecoWebSVG() {
    return '<svg viewBox="0 0 320 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ chuỗi quan hệ sinh thái">' +
      '<path d="M84 52L224 52M84 128L224 128M70 72L70 108M240 72L240 108M92 66L218 118" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="4 3"/>' +
      '<g font-family="var(--font-sans)" font-size="11" font-weight="700">' +
        '<rect x="18" y="30" width="104" height="42" rx="12" fill="var(--surface)" stroke="currentColor" stroke-width="1.5"/>' +
        '<text x="70" y="55" text-anchor="middle" fill="currentColor">Cây lúa</text>' +
        '<rect x="198" y="30" width="104" height="42" rx="12" fill="var(--surface)" stroke="currentColor" stroke-width="1.5"/>' +
        '<text x="250" y="55" text-anchor="middle" fill="currentColor">Rầy nâu</text>' +
        '<rect x="18" y="106" width="104" height="42" rx="12" fill="var(--surface)" stroke="currentColor" stroke-width="1.5"/>' +
        '<text x="70" y="131" text-anchor="middle" fill="currentColor">Bệnh Đạo ôn</text>' +
        '<rect x="198" y="106" width="104" height="42" rx="12" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>' +
        '<text x="250" y="131" text-anchor="middle" fill="currentColor">Nhện sói</text>' +
      '</g>' +
    '</svg>';
  }

  function aiVisionSVG() {
    return '<svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa nhận diện YOLO và trích dẫn RAG">' +
      '<rect x="28" y="22" width="132" height="136" rx="14" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.4" fill="currentColor" fill-opacity="0.06"/>' +
      '<path d="M54 52h18M54 52v18M134 52h-18M134 52v18M54 128h18M54 128v-18M134 128h-18M134 128v-18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="94" cy="90" rx="16" ry="24" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>' +
      '<rect x="52" y="34" width="84" height="18" rx="9" fill="currentColor"/>' +
      '<text x="94" y="46" text-anchor="middle" font-family="var(--font-mono)" font-size="9" font-weight="700" fill="var(--bg)">YOLO · 94%</text>' +
      '<rect x="174" y="32" width="88" height="24" rx="8" fill="currentColor" fill-opacity="0.16"/><rect x="174" y="66" width="76" height="12" rx="6" fill="currentColor" fill-opacity="0.24"/>' +
      '<rect x="174" y="88" width="88" height="12" rx="6" fill="currentColor" fill-opacity="0.24"/><rect x="174" y="110" width="64" height="24" rx="8" fill="currentColor" fill-opacity="0.35"/>' +
    '</svg>';
  }

  function darwinCoreSVG() {
    return '<svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bảng dữ liệu chuẩn Darwin Core">' +
      '<rect x="16" y="20" width="248" height="130" rx="14" fill="var(--surface)" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.4"/>' +
      '<path d="M16 50h248M16 84h248M16 118h248M108 50v100" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>' +
      '<text x="28" y="39" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="currentColor">Darwin Core · DwC-A</text>' +
      '<text x="28" y="71" font-family="var(--font-mono)" font-size="9.5" fill="currentColor" fill-opacity="0.72">occurrenceID</text>' +
      '<text x="120" y="71" font-family="var(--font-mono)" font-size="9.5" fill="currentColor">wiki-dbscl:0012</text>' +
      '<text x="28" y="105" font-family="var(--font-mono)" font-size="9.5" fill="currentColor" fill-opacity="0.72">license</text>' +
      '<text x="120" y="105" font-family="var(--font-mono)" font-size="9.5" fill="currentColor">CC BY 4.0 · Đã duyệt</text>' +
      '<text x="28" y="138" font-family="var(--font-mono)" font-size="9.5" fill="currentColor" fill-opacity="0.72">provenance</text>' +
      '<text x="120" y="138" font-family="var(--font-mono)" font-size="9.5" fill="currentColor">GBIF · Crossref DOI</text>' +
    '</svg>';
  }

  function knowledgeGraphSVG() {
    return '<svg viewBox="0 0 340 190" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Đồ thị tri thức sinh học ĐBSCL">' +
      '<g stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5">' +
        '<line x1="170" y1="95" x2="62" y2="42"/><line x1="170" y1="95" x2="278" y2="42"/>' +
        '<line x1="170" y1="95" x2="62" y2="150"/><line x1="170" y1="95" x2="278" y2="150"/>' +
        '<line x1="62" y1="42" x2="62" y2="150" stroke-dasharray="3 3"/>' +
      '</g>' +
      '<g font-family="var(--font-sans)" font-size="10" font-weight="700">' +
        '<circle cx="170" cy="95" r="28" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/>' +
        '<text x="170" y="99" text-anchor="middle" fill="currentColor">Rầy nâu</text>' +
        '<rect x="16" y="24" width="92" height="34" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>' +
        '<text x="62" y="45" text-anchor="middle" fill="currentColor">Nhện sói</text>' +
        '<rect x="232" y="24" width="92" height="34" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>' +
        '<text x="278" y="45" text-anchor="middle" fill="currentColor">Ong ký sinh</text>' +
        '<rect x="16" y="132" width="92" height="34" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>' +
        '<text x="62" y="153" text-anchor="middle" fill="currentColor">Lúa mùa nổi</text>' +
        '<rect x="232" y="132" width="92" height="34" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>' +
        '<text x="278" y="153" text-anchor="middle" fill="currentColor">Bệnh Đạo ôn</text>' +
      '</g>' +
    '</svg>';
  }

  function phylogenyTreeSVG() {
    return '<svg viewBox="0 0 320 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ cây phát sinh 7 bậc">' +
      '<path d="M28 90H82V42H148M82 90V138H148M148 42H208V26H280M208 42V58H280M148 138H208V122H280M208 138V154H280" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="28" cy="90" r="5" fill="currentColor"/>' +
      '<circle cx="82" cy="90" r="4" fill="currentColor"/><circle cx="148" cy="42" r="4" fill="currentColor"/><circle cx="148" cy="138" r="4" fill="currentColor"/>' +
      '<g font-family="var(--font-mono)" font-size="9" fill="currentColor">' +
        '<text x="24" y="78">Biota</text>' +
        '<text x="286" y="30">Insecta</text>' +
        '<text x="286" y="62">Arachnida</text>' +
        '<text x="286" y="126">Poales</text>' +
        '<text x="286" y="158">Myrtales</text>' +
      '</g>' +
    '</svg>';
  }

  function jetsonEdgeSVG() {
    return '<svg viewBox="0 0 300 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trạm biên Jetson Orin Nano E1-E10">' +
      '<rect x="20" y="26" width="110" height="118" rx="14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.6"/>' +
      '<text x="75" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="currentColor">JETSON ORIN</text>' +
      '<text x="75" y="76" text-anchor="middle" font-family="var(--font-mono)" font-size="16" font-weight="700" fill="currentColor">192 FPS</text>' +
      '<text x="75" y="98" text-anchor="middle" font-family="var(--font-mono)" font-size="9" fill="currentColor" fill-opacity="0.72">YOLOv12 · 5.2ms</text>' +
      '<rect x="40" y="112" width="70" height="18" rx="9" fill="currentColor" fill-opacity="0.16"/>' +
      '<text x="75" y="124" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" fill="currentColor">X-Api-Key</text>' +
      '<path d="M134 64H184M134 104H184" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>' +
      '<rect x="186" y="34" width="96" height="44" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>' +
      '<text x="234" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" font-weight="700" fill="currentColor">E5 · ETag 304</text>' +
      '<text x="234" y="68" text-anchor="middle" font-family="var(--font-sans)" font-size="8.5" fill="currentColor" fill-opacity="0.75">Đồng bộ nhãn</text>' +
      '<rect x="186" y="90" width="96" height="44" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>' +
      '<text x="234" y="110" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" font-weight="700" fill="currentColor">E6 · Retry</text>' +
      '<text x="234" y="124" text-anchor="middle" font-family="var(--font-sans)" font-size="8.5" fill="currentColor" fill-opacity="0.75">Log thực địa</text>' +
    '</svg>';
  }

  function certificateSealSVG() {
    return '<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Con dấu xác nhận tri thức ĐBSCL">' +
      '<circle cx="60" cy="60" r="52" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<circle cx="60" cy="60" r="42" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.08"/>' +
      '<text x="60" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="currentColor">KB-CERT</text>' +
      '<text x="60" y="70" text-anchor="middle" font-family="var(--font-mono)" font-size="9" fill="currentColor">BR-02 · BR-06</text>' +
    '</svg>';
  }

  return {
    mekongMapSVG: mekongMapSVG,
    speciesSVG: speciesSVG,
    habitatSVG: habitatSVG,
    ecoWebSVG: ecoWebSVG,
    aiVisionSVG: aiVisionSVG,
    darwinCoreSVG: darwinCoreSVG,
    knowledgeGraphSVG: knowledgeGraphSVG,
    phylogenyTreeSVG: phylogenyTreeSVG,
    jetsonEdgeSVG: jetsonEdgeSVG,
    certificateSealSVG: certificateSealSVG
  };
})();
