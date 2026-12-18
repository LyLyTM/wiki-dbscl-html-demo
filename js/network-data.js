window.WIKI_KG = window.WIKI_KG || {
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