// Dữ liệu miền Biosphere Wiki ĐBSCL — đồng bộ tài liệu repo A (stats.json, SD-2, SD-4, C17, KB-CERT, Achievements, Jetson E1-E10, NGAN-HANG-1000-CAU-HOI).
// Quy tắc: Chỉ dữ liệu ĐãDuyệt cho Public (BR-02); không lộ email/SĐT thật hay mật khẩu; tọa độ loài VU/EN/CR đánh dấu nhạy cảm 5x5km.

window.WIKI_SPECIES = [
  {id:'ray-nau',code:'DBSCL-001',name:'Rầy nâu',latin:'Nilaparvata lugens',group:'insect',tag:'Côn trùng',art:'g1',hue:32,icon:'🦗',featured:true,records:2480,order:'Hemiptera · Cánh nửa',family:'Delphacidae',genus:'Nilaparvata',habitat:'Ruộng lúa',seasons:['Đông Xuân','Hè Thu','Thu Đông'],provinces:['An Giang','Đồng Tháp','Cần Thơ','Long An'],iucn:'LC',role:'Sâu hại · vector virus',desc:'Chích hút nhựa lúa gây cháy rầy; vector virus lùn cỏ và lùn sọc đen.',morphology:'Thân 3–5 mm, cánh trong, râu ngắn; rầy cám tập trung gốc lúa.',ecology:'Bùng phát khi gieo sạ dày, bón thừa đạm, phun thuốc sớm diệt thiên địch.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png'},
  {id:'bo-xit-hoi',code:'DBSCL-004',name:'Bọ xít hôi',latin:'Leptocorisa acuta',group:'insect',tag:'Côn trùng',art:'g3',hue:74,icon:'🪲',featured:false,records:1120,order:'Hemiptera · Cánh nửa',family:'Alydidae',genus:'Leptocorisa',habitat:'Ruộng lúa, bờ cỏ',seasons:['Hè Thu','Thu Đông'],provinces:['Cần Thơ','Vĩnh Long','Hậu Giang'],iucn:'LC',role:'Sâu hại bông lúa',desc:'Chích hút hạt lúa giai đoạn ngậm sữa làm hạt lép, đen.',morphology:'Thân thon dài 15–17 mm, chân và râu dài, tiết mùi hôi khi bị động.',ecology:'Hoạt động mạnh lúc lúa trổ–ngậm sữa, trú ẩn ở bờ cỏ và lúa chét.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_2.png'},
  {id:'sau-cuon-la',code:'DBSCL-007',name:'Sâu cuốn lá nhỏ',latin:'Cnaphalocrocis medinalis',group:'insect',tag:'Côn trùng',art:'g2',hue:96,icon:'🐛',featured:false,records:1640,order:'Lepidoptera · Cánh vảy',family:'Crambidae',genus:'Cnaphalocrocis',habitat:'Ruộng lúa',seasons:['Đông Xuân','Hè Thu'],provinces:['Đồng Tháp','Tiền Giang','Long An','Sóc Trăng'],iucn:'NE',role:'Sâu hại lá lúa',desc:'Ấu trùng cuốn lá thành ống, ăn biểu bì để lại vệt trắng dọc lá.',morphology:'Sâu xanh nhạt dài khoảng 15 mm; ngài nâu vàng, cánh có vằn sẫm.',ecology:'Gây hại mạnh trên lúa xanh tốt, thừa đạm; bị ong ký sinh và nhện săn mồi khống chế.',image:'assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_5.png'},
  {id:'sau-duc-than',code:'DBSCL-009',name:'Sâu đục thân hai chấm',latin:'Scirpophaga incertulas',group:'insect',tag:'Côn trùng',art:'g4',hue:46,icon:'🪱',featured:false,records:980,order:'Lepidoptera · Cánh vảy',family:'Crambidae',genus:'Scirpophaga',habitat:'Ruộng lúa',seasons:['Đông Xuân','Hè Thu','Thu Đông'],provinces:['An Giang','Kiên Giang','Bạc Liêu'],iucn:'NE',role:'Sâu hại thân lúa',desc:'Ấu trùng đục vào thân gây dảnh héo và bông bạc trắng.',morphology:'Sâu trắng ngà, đầu nâu; ngài cái vàng rơm có chấm đen giữa cánh trước.',ecology:'Qua đông trong gốc rạ; cày vùi gốc rạ và gieo sạ đồng loạt giúp giảm mật số.',image:'assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_2.png'},
  {id:'chuon-chuon-kim',code:'DBSCL-011',name:'Chuồn chuồn kim',latin:'Ischnura senegalensis',group:'insect',tag:'Thiên địch',art:'g1',hue:196,icon:'🦋',featured:false,records:760,order:'Odonata · Chuồn chuồn',family:'Coenagrionidae',genus:'Ischnura',habitat:'Mương, ao, ruộng lúa',seasons:['Quanh năm'],provinces:['Cần Thơ','Vĩnh Long','Trà Vinh','Bến Tre'],iucn:'LC',role:'Thiên địch bắt mồi',desc:'Săn rầy, muỗi và côn trùng nhỏ quanh mặt nước; ấu trùng sống dưới nước.',morphology:'Thân mảnh dài 25–30 mm, con đực xanh lam–đen, cánh trong suốt.',ecology:'Chỉ thị môi trường nước tương đối sạch; giảm khi phun thuốc phổ rộng.',image:'assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_6.png'},
  {id:'ong-ky-sinh',code:'DBSCL-012',name:'Ong ký sinh trứng rầy',latin:'Anagrus nilaparvatae',group:'insect',tag:'Thiên địch',art:'g3',hue:52,icon:'🐝',featured:false,records:540,order:'Hymenoptera · Cánh màng',family:'Mymaridae',genus:'Anagrus',habitat:'Ruộng lúa',seasons:['Đông Xuân','Hè Thu'],provinces:['An Giang','Đồng Tháp','Cần Thơ'],iucn:'NE',role:'Thiên địch ký sinh',desc:'Ký sinh trứng rầy nâu và rầy lưng trắng, góp phần giữ rầy dưới ngưỡng gây hại.',morphology:'Ong rất nhỏ dưới 1 mm, cánh hẹp viền lông dài như mái chèo.',ecology:'Nhạy với thuốc trừ sâu phổ rộng; bờ hoa và ruộng ít phun giúp duy trì quần thể.',image:'assets/stitch/p07_360_h_s_360_th_c_th_sinh_h_c_r_y_n_u_biosphere_wiki_bscl/image_3.png'},
  {id:'bo-rua',code:'DBSCL-013',name:'Bọ rùa',latin:'Micraspis discolor',group:'insect',tag:'Thiên địch',art:'g2',hue:8,icon:'🐞',featured:false,records:690,order:'Coleoptera · Cánh cứng',family:'Coccinellidae',genus:'Micraspis',habitat:'Ruộng lúa, vườn cây',seasons:['Quanh năm'],provinces:['Tiền Giang','Vĩnh Long','Đồng Tháp'],iucn:'NE',role:'Thiên địch bắt mồi',desc:'Cả ấu trùng và trưởng thành ăn rệp, trứng sâu và rầy non.',morphology:'Thân bán cầu 4–5 mm, cánh cứng đỏ cam có vệt đen dọc giữa lưng.',ecology:'Hoạt động ban ngày trên tán lá; là bạn của nhà nông trong quản lý dịch hại tổng hợp.',image:'assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_3.png'},
  {id:'nhen-soi',code:'DBSCL-014',name:'Nhện sói',latin:'Pardosa pseudoannulata',group:'insect',tag:'Thiên địch',art:'g1',hue:28,icon:'🕷️',featured:true,records:1310,order:'Araneae · Nhện',family:'Lycosidae',genus:'Pardosa',habitat:'Ruộng lúa',seasons:['Quanh năm'],provinces:['Cần Thơ','An Giang','Đồng Tháp','Hậu Giang'],iucn:'LC',role:'Thiên địch bắt mồi',desc:'Thiên địch bắt mồi, 8 chân 0 râu, săn rầy nâu trên mặt ruộng.',morphology:'Thân nâu xám 8–10 mm, mắt xếp hàng, không giăng lưới; con cái mang túi trứng.',ecology:'Săn rầy và sâu cuốn lá tuổi nhỏ; bờ ruộng có cỏ là nơi trú ẩn quan trọng.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png'},
  {id:'sen-hong',code:'DBSCL-028',name:'Sen hồng',latin:'Nelumbo nucifera',group:'plant',tag:'Thực vật',art:'g2',hue:332,icon:'🪷',featured:true,records:1870,order:'Proteales · Sen',family:'Nelumbonaceae',genus:'Nelumbo',habitat:'Ao, đầm, đồng trũng',seasons:['Quanh năm'],provinces:['Đồng Tháp','An Giang','Long An'],iucn:'LC',role:'Cây thủy sinh biểu tượng',desc:'Hoa sen hồng Đồng Tháp Mười, gắn với sinh kế ngó sen, hạt sen và du lịch sinh thái.',morphology:'Lá tròn lớn nổi hoặc vươn khỏi mặt nước, hoa hồng nhiều cánh, gương sen chứa hạt.',ecology:'Chịu ngập theo mùa nước nổi; đầm sen là nơi trú của cá, ốc và chim nước.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png'},
  {id:'lua-mua-noi',code:'DBSCL-042',name:'Lúa mùa nổi',latin:'Oryza sativa',group:'plant',tag:'Thực vật',art:'g2',hue:88,icon:'🌾',featured:true,records:2150,order:'Poales · Hòa thảo',family:'Poaceae',genus:'Oryza',habitat:'Đồng lũ sâu',seasons:['Mùa nước nổi'],provinces:['An Giang','Đồng Tháp'],iucn:'VU',role:'Cây trồng bản địa',desc:'Giống lúa truyền thống thích nghi nước lũ sâu ở An Giang, Đồng Tháp.',morphology:'Thân vươn dài theo mực nước dâng, lá và bông nổi trên mặt lũ.',ecology:'Sinh kế mùa nước nổi, đồng thời là nơi trú cá đồng và chim nước.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_5.png'},
  {id:'tram',code:'DBSCL-051',name:'Tràm',latin:'Melaleuca cajuputi',group:'plant',tag:'Thực vật',art:'g2',hue:142,icon:'🌳',featured:false,records:1490,order:'Myrtales · Sim',family:'Myrtaceae',genus:'Melaleuca',habitat:'Rừng ngập nước',seasons:['Quanh năm'],provinces:['An Giang','Kiên Giang','Cà Mau','Long An'],iucn:'LC',role:'Cây sinh cảnh đất phèn',desc:'Rừng tràm Trà Sư và U Minh, sinh cảnh quan trọng của chim nước.',morphology:'Vỏ trắng bong từng lớp mỏng, lá hẹp thơm tinh dầu, hoa trắng dạng bông xù.',ecology:'Chịu phèn, giữ nước mùa khô, là nơi trú ngụ của cò, diệc và trích.',image:'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png'},
  {id:'duoc-doi',code:'DBSCL-067',name:'Đước đôi',latin:'Rhizophora apiculata',group:'plant',tag:'Thực vật',art:'g3',hue:162,icon:'🌿',featured:true,records:1240,order:'Malpighiales · Đước',family:'Rhizophoraceae',genus:'Rhizophora',habitat:'Rừng ngập mặn ven biển',seasons:['Quanh năm'],provinces:['Cà Mau','Bạc Liêu','Trà Vinh','Bến Tre'],iucn:'LC',role:'Cây chắn sóng ven biển',desc:'Cây ngập mặn chủ lực ở mũi Cà Mau, bảo vệ đê biển và nuôi dưỡng thủy sản.',morphology:'Rễ chống dạng chân nôm, lá dày bóng, trụ mầm dài hình bút chì.',ecology:'Giữ bãi bồi, giảm xói lở; là bãi ương dưỡng tôm, cua và cá con.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_6.png'},
  {id:'dua-nuoc',code:'DBSCL-072',name:'Dừa nước',latin:'Nypa fruticans',group:'plant',tag:'Thực vật',art:'g1',hue:122,icon:'🌴',featured:false,records:890,order:'Arecales · Cau',family:'Arecaceae',genus:'Nypa',habitat:'Bờ sông, kênh rạch nước lợ',seasons:['Quanh năm'],provinces:['Bến Tre','Trà Vinh','Cà Mau','Sóc Trăng'],iucn:'LC',role:'Cây ven sông nước lợ',desc:'Hàng dừa nước dọc kênh rạch, cho lá lợp nhà và trái ăn được.',morphology:'Thân ngầm dưới bùn, lá kép lông chim dài 5–9 m vươn thẳng, buồng trái tròn lớn.',ecology:'Chống sạt lở bờ kênh, trú ẩn cho cá và ba khía vùng nước lợ.',image:'assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_3.png'},
  {id:'luc-binh',code:'DBSCL-078',name:'Lục bình',latin:'Eichhornia crassipes',group:'plant',tag:'Thực vật',art:'g4',hue:268,icon:'🪻',featured:false,records:1730,order:'Commelinales · Thài lài',family:'Pontederiaceae',genus:'Eichhornia',habitat:'Sông, kênh, ao hồ',seasons:['Quanh năm'],provinces:['Cần Thơ','Vĩnh Long','An Giang','Tiền Giang'],iucn:'LC',role:'Thực vật thủy sinh xâm lấn',desc:'Trôi nổi trên mặt nước, hoa tím đẹp nhưng sinh sôi nhanh gây tắc kênh rạch.',morphology:'Cuống lá phồng xốp chứa khí giúp nổi, rễ chùm đen dài, hoa tím có đốm vàng.',ecology:'Hấp thu dinh dưỡng thừa nhưng che sáng mặt nước; cần vớt tỉa, tận dụng làm phân xanh.',image:'assets/stitch/p_habitat_sinh_c_nh_c_tr_ng_bscl_sinh_canh_biosphere_wiki_bscl/image_4.png'},
  {id:'dao-on',code:'DBSCL-089',name:'Đạo ôn',latin:'Pyricularia oryzae',group:'disease',tag:'Bệnh lý',art:'g4',hue:18,icon:'🍂',featured:true,records:1980,order:'Magnaporthales · Nấm',family:'Pyriculariaceae',genus:'Pyricularia',habitat:'Ruộng lúa',seasons:['Đông Xuân','Hè Thu'],provinces:['Đồng Tháp','Long An','An Giang','Kiên Giang'],iucn:'NE',role:'Bệnh nấm trên lúa',desc:'Bệnh nấm nguy hiểm trên lá, cổ bông và đốt thân lúa, bùng phát khi ẩm lạnh.',morphology:'Vết bệnh hình thoi, tâm xám trắng, viền nâu đỏ trên lá; cổ bông thối đen.',ecology:'Lan nhanh khi ẩm cao, sương đêm, gieo sạ dày và bón thừa đạm.',image:'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_7.png'},
  {id:'bac-la-vi-khuan',code:'DBSCL-092',name:'Bạc lá vi khuẩn',latin:'Xanthomonas oryzae pv. oryzae',group:'disease',tag:'Bệnh lý',art:'g3',hue:44,icon:'🦠',featured:false,records:1410,order:'Lysobacterales · Vi khuẩn',family:'Xanthomonadaceae',genus:'Xanthomonas',habitat:'Ruộng lúa',seasons:['Hè Thu','Thu Đông'],provinces:['Cần Thơ','Hậu Giang','Sóc Trăng','Vĩnh Long'],iucn:'NE',role:'Bệnh vi khuẩn trên lúa',desc:'Vi khuẩn xâm nhập qua vết thương và khí khổng, làm lá cháy bạc từ mép vào.',morphology:'Vệt vàng dọc mép lá lan dần, khô trắng như giấy; giọt dịch vi khuẩn vàng đục buổi sáng.',ecology:'Bùng phát sau mưa bão, ngập úng; giống kháng và bón kali cân đối giúp giảm bệnh.',image:'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_4.png'},
  {id:'kho-van',code:'DBSCL-095',name:'Khô vằn',latin:'Rhizoctonia solani',group:'disease',tag:'Bệnh lý',art:'g2',hue:36,icon:'🍄',featured:false,records:1260,order:'Cantharellales · Nấm đảm',family:'Ceratobasidiaceae',genus:'Rhizoctonia',habitat:'Ruộng lúa',seasons:['Đông Xuân','Hè Thu'],provinces:['Tiền Giang','Long An','Đồng Tháp'],iucn:'NE',role:'Bệnh nấm trên lúa',desc:'Nấm gây vết vằn da hổ trên bẹ lá, lan lên lá đòng làm lép hạt.',morphology:'Vết bệnh bầu dục loang lổ xanh xám viền nâu; hạch nấm nâu sẫm bám bẹ lá.',ecology:'Tồn tại trong đất và tàn dư cây bệnh; ruộng rậm rạp, ẩm thấp bệnh nặng hơn.',image:'assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_5.png'},
  {id:'than-vang',code:'DBSCL-099',name:'Than vàng',latin:'Ustilaginoidea virens',group:'disease',tag:'Bệnh lý',art:'g1',hue:58,icon:'🟠',featured:false,records:620,order:'Hypocreales · Nấm túi',family:'Clavicipitaceae',genus:'Ustilaginoidea',habitat:'Ruộng lúa',seasons:['Hè Thu','Thu Đông'],provinces:['An Giang','Kiên Giang','Cần Thơ'],iucn:'NE',role:'Bệnh nấm trên bông lúa',desc:'Nấm biến hạt lúa thành khối bào tử vàng cam rồi xanh đen, còn gọi bệnh hoa cúc.',morphology:'Khối than tròn phủ phấn vàng–xanh lục thay thế hạt trên bông.',ecology:'Nặng trên ruộng thừa đạm, ẩm cao lúc trổ; hạt bệnh lẫn trong lúa giống lan truyền vụ sau.',image:'assets/stitch/p07_360_h_s_360_th_c_th_sinh_h_c_r_y_n_u_biosphere_wiki_bscl/image_5.png'}
];

// 1. Thống kê tổng quan (đối chiếu biodiversity-kg/stats.json)
window.WIKI_STATS = {
  species: 2000,
  rankNodes: 2133,
  occurrences: 8994,
  edgesTotal: 46157,
  documents: 3873,
  media: 1890,
  provinces: 13,
  stations: 42,
  darwinCoreCoverage: '98.4%',
  iucnTagged: 907,
  dnaBarcodesCO1: 1044
};

// 2. Danh mục 13 tỉnh thành ĐBSCL & tọa độ chuẩn WGS84
window.WIKI_PROVINCES = [
  { code: 'AG', name: 'An Giang', unitGroup: 'Tứ giác Long Xuyên', lat: 10.4218, lng: 105.1245, ecosystem: 'Lúa – Núi – Đồng lũ sâu', stations: 5, speciesCount: 386, obsCount: 1240 },
  { code: 'DT', name: 'Đồng Tháp', unitGroup: 'Đồng Tháp Mười', lat: 10.7150, lng: 105.5630, ecosystem: 'VQG Tràm Chim – Đầm sen', stations: 5, speciesCount: 412, obsCount: 1380 },
  { code: 'CT', name: 'Cần Thơ', unitGroup: 'Trung tâm Phù sa ngọt', lat: 10.0452, lng: 105.7469, ecosystem: 'Viện Lúa ĐBSCL – Sông Hậu', stations: 6, speciesCount: 394, obsCount: 1510 },
  { code: 'KG', name: 'Kiên Giang', unitGroup: 'U Minh Thượng & Hải đảo', lat: 9.5890, lng: 105.0890, ecosystem: 'Rừng tràm đất phèn – Vườn quốc gia', stations: 4, speciesCount: 428, obsCount: 980 },
  { code: 'CM', name: 'Cà Mau', unitGroup: 'Bán đảo Cà Mau', lat: 8.6130, lng: 104.7820, ecosystem: 'Rừng ngập mặn Mũi Cà Mau – U Minh Hạ', stations: 4, speciesCount: 365, obsCount: 840 },
  { code: 'BL', name: 'Bạc Liêu', unitGroup: 'Ven biển Đông', lat: 9.2850, lng: 105.7240, ecosystem: 'Vườn chim – Lúa tôm', stations: 2, speciesCount: 248, obsCount: 510 },
  { code: 'ST', name: 'Sóc Trăng', unitGroup: 'Cửa sông Hậu', lat: 9.5999, lng: 105.9739, ecosystem: 'Cù Lao Dung – Nước lợ', stations: 3, speciesCount: 274, obsCount: 590 },
  { code: 'HG', name: 'Hậu Giang', unitGroup: 'Tây Sông Hậu', lat: 9.7579, lng: 105.6413, ecosystem: 'KBT Lung Ngọc Hoàng – Đồng trũng', stations: 2, speciesCount: 262, obsCount: 480 },
  { code: 'VL', name: 'Vĩnh Long', unitGroup: 'Giữa sông Tiền – Sông Hậu', lat: 10.2537, lng: 105.9722, ecosystem: 'Cù lao vườn cây ăn trái', stations: 3, speciesCount: 256, obsCount: 520 },
  { code: 'TV', name: 'Trà Vinh', unitGroup: 'Duyên hải sông Cổ Chiên', lat: 9.9347, lng: 106.3456, ecosystem: 'Giồng cát & Rừng ngập mặn', stations: 2, speciesCount: 239, obsCount: 420 },
  { code: 'BT', name: 'Bến Tre', unitGroup: 'Ba dải cù lao', lat: 10.2434, lng: 106.3756, ecosystem: 'Dừa nước – Ven biển nước lợ', stations: 2, speciesCount: 244, obsCount: 460 },
  { code: 'TG', name: 'Tiền Giang', unitGroup: 'Bắc Sông Tiền', lat: 10.3600, lng: 106.3600, ecosystem: 'Vườn cây ăn trái & Gò Công', stations: 2, speciesCount: 268, obsCount: 540 },
  { code: 'LA', name: 'Long An', unitGroup: 'Đồng Tháp Mười', lat: 10.7790, lng: 105.7920, ecosystem: 'KBT Láng Sen – Đất phèn ngập lũ', stations: 2, speciesCount: 295, obsCount: 610 }
];

// 3. Đồ thị tri thức, Cây phát sinh, Vòng đời, Backbone & Sinh thái (P49..P53)
window.WIKI_KNOWLEDGE_GRAPH = {
  relationCounts: {
    IS_CHILD_OF: 4130,
    INTERACTS_WITH: 12769,
    PREYS_ON: 8732,
    HOST_OF: 6033,
    OBSERVED_AT: 8994,
    DOCUMENTED_IN: 3873,
    SYMBIOTIC_WITH: 425,
    PATHOGEN_OF: 336,
    PARASITIZES: 142,
    POLLINATES: 67
  },
  nodes: [
    { id: 'lua-mua-noi', label: 'Lúa mùa nổi', latin: 'Oryza sativa', kind: 'plant', group: 'Thực vật ký chủ', status: 'ĐãDuyệt' },
    { id: 'ray-nau', label: 'Rầy nâu', latin: 'Nilaparvata lugens', kind: 'pest', group: 'Sâu hại', status: 'ĐãDuyệt' },
    { id: 'nhen-soi', label: 'Nhện sói', latin: 'Pardosa pseudoannulata', kind: 'enemy', group: 'Thiên địch', status: 'ĐãDuyệt' },
    { id: 'ong-ky-sinh', label: 'Ong ký sinh trứng rầy', latin: 'Anagrus nilaparvatae', kind: 'enemy', group: 'Thiên địch ký sinh', status: 'ĐãDuyệt' },
    { id: 'chuon-chuon-kim', label: 'Chuồn chuồn kim', latin: 'Ischnura senegalensis', kind: 'enemy', group: 'Thiên địch', status: 'ĐãDuyệt' },
    { id: 'dao-on', label: 'Bệnh Đạo ôn', latin: 'Pyricularia oryzae', kind: 'disease', group: 'Bệnh nấm', status: 'ĐãDuyệt' },
    { id: 'sau-cuon-la', label: 'Sâu cuốn lá nhỏ', latin: 'Cnaphalocrocis medinalis', kind: 'pest', group: 'Sâu hại', status: 'ĐãDuyệt' },
    { id: 'bo-rua', label: 'Bọ rùa đỏ', latin: 'Micraspis discolor', kind: 'enemy', group: 'Thiên địch', status: 'ĐãDuyệt' },
    { id: 'sen-hong', label: 'Sen hồng', latin: 'Nelumbo nucifera', kind: 'plant', group: 'Thực vật thủy sinh', status: 'ĐãDuyệt' },
    { id: 'tram', label: 'Tràm cừ', latin: 'Melaleuca cajuputi', kind: 'plant', group: 'Thực vật đất phèn', status: 'ĐãDuyệt' }
  ],
  edges: [
    { id: 'E-01', source: 'nhen-soi', target: 'ray-nau', relation: 'PREYS_ON', label: 'Săn bắt trực tiếp', confidence: 0.96, sourceRef: 'GloBI + Viện Lúa ĐBSCL (2024)' },
    { id: 'E-02', source: 'ong-ky-sinh', target: 'ray-nau', relation: 'PARASITIZES', label: 'Ký sinh ổ trứng', confidence: 0.94, sourceRef: 'DOI: 10.1016/j.aspen.2011.09.004' },
    { id: 'E-03', source: 'chuon-chuon-kim', target: 'ray-nau', relation: 'PREYS_ON', label: 'Săn rầy trưởng thành', confidence: 0.89, sourceRef: 'Quan sát Đồng Tháp Mười' },
    { id: 'E-04', source: 'ray-nau', target: 'lua-mua-noi', relation: 'HOST_OF', label: 'Chích hút thân lúa', confidence: 0.98, sourceRef: 'Atlas Côn trùng ĐBSCL' },
    { id: 'E-05', source: 'dao-on', target: 'lua-mua-noi', relation: 'PATHOGEN_OF', label: 'Gây cháy lá, thối cổ bông', confidence: 0.97, sourceRef: 'BR-02 Khoa Bệnh cây CTU' },
    { id: 'E-06', source: 'bo-rua', target: 'sau-cuon-la', relation: 'PREYS_ON', label: 'Ăn trứng & sâu non tuổi 1', confidence: 0.91, sourceRef: 'GloBI Edge #8732' },
    { id: 'E-07', source: 'sau-cuon-la', target: 'lua-mua-noi', relation: 'HOST_OF', label: 'Cuốn lá ăn biểu bì', confidence: 0.95, sourceRef: 'Trạm BVTV Tháp Mười' },
    { id: 'E-08', source: 'ong-ky-sinh', target: 'sen-hong', relation: 'POLLINATES', label: 'Thụ phấn phụ hoa bờ ruộng', confidence: 0.78, sourceRef: 'Hệ sinh thái bờ hoa ĐBSCL' },
    { id: 'E-09', source: 'nhen-soi', target: 'sau-cuon-la', relation: 'PREYS_ON', label: 'Săn sâu non rơi mặt nước', confidence: 0.88, sourceRef: 'Thực nghiệm ruộng Cần Thơ' },
    { id: 'E-10', source: 'tram', target: 'sen-hong', relation: 'SYMBIOTIC_WITH', label: 'Cùng phân tầng đầm lầy phèn', confidence: 0.84, sourceRef: 'VQG Tràm Chim' }
  ],
  genealogyTree: {
    id: 'biota',
    rank: 'Giới',
    name: 'Biota · Sinh giới ĐBSCL',
    latin: 'Biota',
    newickName: 'Biota_DBSCL',
    children: [
      {
        id: 'arthropoda',
        rank: 'Ngành',
        name: 'Chân khớp',
        latin: 'Arthropoda',
        newickName: 'Arthropoda',
        children: [
          {
            id: 'insecta',
            rank: 'Lớp',
            name: 'Côn trùng',
            latin: 'Insecta',
            newickName: 'Insecta',
            children: [
              {
                id: 'hemiptera',
                rank: 'Bộ',
                name: 'Cánh nửa',
                latin: 'Hemiptera',
                newickName: 'Hemiptera',
                children: [
                  { id: 'ray-nau', rank: 'Loài', name: 'Rầy nâu', latin: 'Nilaparvata lugens', newickName: 'Nilaparvata_lugens' },
                  { id: 'bo-xit-hoi', rank: 'Loài', name: 'Bọ xít hôi', latin: 'Leptocorisa acuta', newickName: 'Leptocorisa_acuta' }
                ]
              },
              {
                id: 'lepidoptera',
                rank: 'Bộ',
                name: 'Cánh vảy',
                latin: 'Lepidoptera',
                newickName: 'Lepidoptera',
                children: [
                  { id: 'sau-cuon-la', rank: 'Loài', name: 'Sâu cuốn lá nhỏ', latin: 'Cnaphalocrocis medinalis', newickName: 'Cnaphalocrocis_medinalis' },
                  { id: 'sau-duc-than', rank: 'Loài', name: 'Sâu đục thân hai chấm', latin: 'Scirpophaga incertulas', newickName: 'Scirpophaga_incertulas' }
                ]
              },
              {
                id: 'coleoptera',
                rank: 'Bộ',
                name: 'Cánh cứng & Cánh màng',
                latin: 'Coleoptera / Hymenoptera',
                newickName: 'Predators_Hymenoptera',
                children: [
                  { id: 'bo-rua', rank: 'Loài', name: 'Bọ rùa đỏ', latin: 'Micraspis discolor', newickName: 'Micraspis_discolor' },
                  { id: 'ong-ky-sinh', rank: 'Loài', name: 'Ong ký sinh trứng rầy', latin: 'Anagrus nilaparvatae', newickName: 'Anagrus_nilaparvatae' }
                ]
              }
            ]
          },
          {
            id: 'arachnida',
            rank: 'Lớp',
            name: 'Hình nhện (8 chân 0 râu)',
            latin: 'Arachnida',
            newickName: 'Arachnida',
            children: [
              { id: 'nhen-soi', rank: 'Loài', name: 'Nhện sói', latin: 'Pardosa pseudoannulata', newickName: 'Pardosa_pseudoannulata' }
            ]
          }
        ]
      },
      {
        id: 'tracheophyta',
        rank: 'Ngành',
        name: 'Thực vật có mạch',
        latin: 'Tracheophyta',
        newickName: 'Tracheophyta',
        children: [
          {
            id: 'poales',
            rank: 'Bộ',
            name: 'Hòa thảo & Thủy sinh',
            latin: 'Poales / Proteales',
            newickName: 'Wetland_Flora',
            children: [
              { id: 'lua-mua-noi', rank: 'Loài', name: 'Lúa mùa nổi', latin: 'Oryza sativa', newickName: 'Oryza_sativa' },
              { id: 'sen-hong', rank: 'Loài', name: 'Sen hồng', latin: 'Nelumbo nucifera', newickName: 'Nelumbo_nucifera' }
            ]
          },
          {
            id: 'myrtales',
            rank: 'Bộ',
            name: 'Rừng ngập nước & Mặn',
            latin: 'Myrtales / Malpighiales',
            newickName: 'Mangrove_Melaleuca',
            children: [
              { id: 'tram', rank: 'Loài', name: 'Tràm cừ', latin: 'Melaleuca cajuputi', newickName: 'Melaleuca_cajuputi' },
              { id: 'duoc-doi', rank: 'Loài', name: 'Đước đôi', latin: 'Rhizophora apiculata', newickName: 'Rhizophora_apiculata' }
            ]
          }
        ]
      }
    ]
  },
  lifeStages: {
    'ray-nau': [
      { stage: 'Trứng', durationDays: '6 – 8 ngày', lengthMm: '0.8 – 1.0', sex: 'Không rõ', morph: 'Đẻ thành ổ trong bẹ lá', notes: 'Hình quả chuối hơi cong, mới đẻ trắng sữa, sắp nở có 2 điểm mắt đỏ.' },
      { stage: 'Ấu trùng', durationDays: '12 – 15 ngày', lengthMm: '1.2 – 3.0', sex: 'Không rõ', morph: '5 tuổi (rầy cám → rầy lứa)', notes: 'Tập trung sát gốc lúa trên mặt nước, lột xác 5 lần trước khi trưởng thành.' },
      { stage: 'Nhộng', durationDays: '0 ngày (Biến thái không hoàn toàn)', lengthMm: '—', sex: 'Không rõ', morph: 'Không có pha nhộng', notes: 'Bộ Cánh nửa (Hemiptera) phát triển theo biến thái không hoàn toàn.' },
      { stage: 'Trưởng thành', durationDays: '14 – 25 ngày', lengthMm: '3.5 – 4.8', sex: 'Đực / Cái', morph: 'Cánh dài (Macropterous) & Cánh ngắn (Brachypterous)', notes: 'Dạng cánh dài bay di cư theo gió; dạng cánh ngắn đẻ trứng nhiều hơn.' }
    ],
    'sau-cuon-la': [
      { stage: 'Trứng', durationDays: '4 – 5 ngày', lengthMm: '0.5', sex: 'Không rõ', morph: 'Đẻ rải rác mặt trên lá', notes: 'Hình bầu dục dẹt, trắng ngà hơi ánh vàng.' },
      { stage: 'Ấu trùng', durationDays: '15 – 18 ngày', lengthMm: '12 – 18', sex: 'Không rõ', morph: '5 tuổi sâu non', notes: 'Nhả tơ cuốn dọc lá thành bao, cạp phần xanh chừa biểu bì trắng.' },
      { stage: 'Nhộng', durationDays: '6 – 8 ngày', lengthMm: '9 – 11', sex: 'Không rõ', morph: 'Nhộng trần nâu sẫm', notes: 'Hóa nhộng ngay trong bao lá đã cuốn.' },
      { stage: 'Trưởng thành', durationDays: '7 – 10 ngày', lengthMm: '8 – 10 (sải cánh 16–20)', sex: 'Đực / Cái', morph: 'Ngài cánh vàng nâu có 3 vằn đen', notes: 'Hoạt động ban đêm, bị thu hút mạnh bởi bẫy đèn.' }
    ]
  },
  backboneMatches: [
    { id: 'BB-01', speciesId: 'ray-nau', name: 'Rầy nâu', scientificName: 'Nilaparvata lugens (Stål, 1854)', genus: 'Nilaparvata', source: 'GBIF Backbone', externalKey: '2054565', matchStatus: 'Khớp', confidence: 99, synonyms: ['Delphax lugens Stål, 1854', 'Nilaparvata oryzae'], reviewer: 'TS. Lê Thị Thảo Nguyên', updatedAt: '2026-11-28' },
    { id: 'BB-02', speciesId: 'nhen-soi', name: 'Nhện sói', scientificName: 'Pardosa pseudoannulata (Bösenberg & Strand, 1906)', genus: 'Pardosa', source: 'Catalogue of Life', externalKey: '4DK2M', matchStatus: 'Khớp', confidence: 98, synonyms: ['Lycosa pseudoannulata'], reviewer: 'TS. Lê Thị Thảo Nguyên', updatedAt: '2026-11-25' },
    { id: 'BB-03', speciesId: 'dao-on', name: 'Đạo ôn', scientificName: 'Pyricularia oryzae Cavara, 1892', genus: 'Pyricularia', source: 'GBIF Backbone', externalKey: '2564148', matchStatus: 'CầnXemLại', confidence: 86, synonyms: ['Magnaporthe oryzae B.C. Couch (dạng hữu tính)'], reviewer: 'ThS. Trần Quốc Bảo', updatedAt: '2026-12-01' },
    { id: 'BB-04', speciesId: 'sen-hong', name: 'Sen hồng', scientificName: 'Nelumbo nucifera Gaertn.', genus: 'Nelumbo', source: 'WFO Plant List', externalKey: 'wfo-0000383148', matchStatus: 'Khớp', confidence: 100, synonyms: ['Nelumbium speciosum Willd.'], reviewer: 'PGS.TS. Võ Hoàng Trí', updatedAt: '2026-11-20' },
    { id: 'BB-05', speciesId: 'tram', name: 'Tràm cừ', scientificName: 'Melaleuca cajuputi Powell', genus: 'Melaleuca', source: 'WFO Plant List', externalKey: 'wfo-0000239784', matchStatus: 'Khớp', confidence: 97, synonyms: ['Melaleuca leucadendra var. minor'], reviewer: 'PGS.TS. Võ Hoàng Trí', updatedAt: '2026-11-22' },
    { id: 'BB-06', speciesId: 'ong-ky-sinh', name: 'Ong ký sinh trứng rầy', scientificName: 'Anagrus nilaparvatae Pang & Wang, 1985', genus: 'Anagrus', source: 'NBDS / COL', externalKey: 'D94KL', matchStatus: 'ChưaCóTrongBackbone', confidence: 72, synonyms: ['Anagrus flaveolus (dịch nhầm cũ)'], reviewer: 'TS. Lê Thị Thảo Nguyên', updatedAt: '2026-12-04' }
  ],
  speciesEcology: [
    { speciesId: 'ray-nau', funcGroup: 'Sâu hại chính', salinityPpt: '0 – 2 ‰', phRange: '5.5 – 7.2', tempC: '26 – 32 °C', hosts: ['Lúa nước (Oryza sativa)', 'Lúa mùa nổi'], predators: ['Nhện sói', 'Ong ký sinh trứng rầy', 'Chuồn chuồn kim'] },
    { speciesId: 'nhen-soi', funcGroup: 'Thiên địch săn mồi', salinityPpt: '0 – 3 ‰', phRange: '5.0 – 7.5', tempC: '24 – 34 °C', hosts: [], preys: ['Rầy nâu', 'Sâu cuốn lá nhỏ', 'Rầy lưng trắng'] },
    { speciesId: 'duoc-doi', funcGroup: 'Thực vật ngập mặn chắn sóng', salinityPpt: '12 – 30 ‰', phRange: '6.4 – 8.1', tempC: '25 – 33 °C', hosts: [], symbiotic: ['Tôm sú bãi bồi', 'Cua biển', 'Ba khía'] },
    { speciesId: 'tram', funcGroup: 'Thực vật chỉ thị đất phèn', salinityPpt: '0 – 4 ‰', phRange: '3.2 – 5.8', tempC: '24 – 35 °C', hosts: [], symbiotic: ['Sếu đầu đỏ (nơi trú)', 'Ong mật rừng tràm'] }
  ]
};

// 4. Dữ liệu Quan sát thực địa SD-2 (P54/P55)
window.WIKI_OBSERVATIONS = [
  { id: 'OBS-2026-001', code: 'SD2-AG-0412', speciesId: 'ray-nau', speciesName: 'Rầy nâu', latin: 'Nilaparvata lugens', iucn: 'LC', province: 'An Giang', district: 'Thoại Sơn', commune: 'Định Thành', lat: 10.2588, lng: 105.2612, uncertaintyM: 15, elevationM: 2.4, sensitiveBlurred: false, season: 'Mùa khô', lifeStage: 'TrưởngThành', sex: 'Cái', basisOfRecord: 'HumanObservation', individualCount: 18, observer: 'ThS. Trần Mỹ Linh', observedAt: '2026-12-08', license: 'CC BY 4.0', status: 'ĐãDuyệt', habitat: 'Ruộng lúa Đông Xuân', notes: 'Mật số 18 con/khóm, phát hiện 3 cá thể nhện sói cùng khóm.' },
  { id: 'OBS-2026-002', code: 'SD2-DT-0418', speciesId: 'lua-mua-noi', speciesName: 'Lúa mùa nổi', latin: 'Oryza sativa', iucn: 'VU', province: 'Đồng Tháp', district: 'Tam Nông', commune: 'Phú Đức', lat: 10.7184, lng: 105.5621, uncertaintyM: 5000, elevationM: 1.8, sensitiveBlurred: true, season: 'Mùa nước nổi', lifeStage: 'TrưởngThành', sex: 'Không rõ', basisOfRecord: 'PreservedSpecimen', individualCount: 1, observer: 'Nguyễn Minh Khoa', observedAt: '2026-11-29', license: 'CC BY-NC 4.0', status: 'ĐãDuyệt', habitat: 'Đồng lũ sâu Đồng Tháp Mười', notes: 'Giống lúa bản địa vươn thân 2.8m theo đỉnh lũ; tọa độ làm mờ 5×5 km bảo vệ nguồn gen.' },
  { id: 'OBS-2026-003', code: 'SD2-CT-0425', speciesId: 'nhen-soi', speciesName: 'Nhện sói', latin: 'Pardosa pseudoannulata', iucn: 'LC', province: 'Cần Thơ', district: 'Cờ Đỏ', commune: 'Thới Hưng', lat: 10.0942, lng: 105.4310, uncertaintyM: 10, elevationM: 1.5, sensitiveBlurred: false, season: 'Chuyển mùa', lifeStage: 'TrưởngThành', sex: 'Cái', basisOfRecord: 'HumanObservation', individualCount: 6, observer: 'Viện Lúa ĐBSCL · Tổ IPM', observedAt: '2026-12-11', license: 'CC BY 4.0', status: 'ĐãDuyệt', habitat: 'Ruộng lúa sinh thái bờ hoa', notes: 'Con cái mang túi trứng trắng ở gốc lúa.' },
  { id: 'OBS-2026-004', code: 'SD2-CM-0431', speciesId: 'duoc-doi', speciesName: 'Đước đôi', latin: 'Rhizophora apiculata', iucn: 'LC', province: 'Cà Mau', district: 'Ngọc Hiển', commune: 'Đất Mũi', lat: 8.6095, lng: 104.7312, uncertaintyM: 25, elevationM: 0.4, sensitiveBlurred: false, season: 'Mùa mưa', lifeStage: 'TrưởngThành', sex: 'Không rõ', basisOfRecord: 'HumanObservation', individualCount: 42, observer: 'Trạm Rừng ngập mặn Đất Mũi', observedAt: '2026-12-03', license: 'CC BY-SA 4.0', status: 'ĐãDuyệt', habitat: 'Rừng ngập mặn ven biển', notes: 'Rễ chống dày đặc chắn sóng gió mùa Tây Nam.' },
  { id: 'OBS-2026-005', code: 'SD2-DT-0439', speciesId: 'sen-hong', speciesName: 'Sen hồng', latin: 'Nelumbo nucifera', iucn: 'LC', province: 'Đồng Tháp', district: 'Tháp Mười', commune: 'Mỹ Hòa', lat: 10.5214, lng: 105.8421, uncertaintyM: 20, elevationM: 1.2, sensitiveBlurred: false, season: 'Mùa mưa', lifeStage: 'TrưởngThành', sex: 'Không rõ', basisOfRecord: 'HumanObservation', individualCount: 120, observer: 'KS. Lê Hoàng Nam', observedAt: '2026-12-06', license: 'CC BY 4.0', status: 'ĐãDuyệt', habitat: 'Đầm sen Đồng Tháp Mười', notes: 'Quần thể nở hoa rộ, ghi nhận nhiều ong mật và chuồn chuồn kim.' },
  { id: 'OBS-2026-006', code: 'SD2-LA-0444', speciesId: 'dao-on', speciesName: 'Đạo ôn', latin: 'Pyricularia oryzae', iucn: 'NE', province: 'Long An', district: 'Tân Hưng', commune: 'Hưng Thạnh', lat: 10.8410, lng: 105.6618, uncertaintyM: 30, elevationM: 1.7, sensitiveBlurred: false, season: 'Mùa khô', lifeStage: 'Bào tử', sex: 'Không rõ', basisOfRecord: 'MachineObservation', individualCount: 1, observer: 'Jetson Node DT-04 (E6)', observedAt: '2026-12-12', license: 'CC BY 4.0', status: 'ChờDuyệt', habitat: 'Ruộng lúa 45 ngày tuổi', notes: 'Cảnh báo vết hình thoi trên lá đòng lúc sáng sớm sương mù.' }
];

// 5. Dữ liệu Media SD-4 (P56)
window.WIKI_MEDIA = [
  { id: 'MED-01', mediaCode: 'IMG-000101', speciesId: 'ray-nau', speciesName: 'Rầy nâu', mediaType: 'image', viewAngle: 'lateral', title: 'Rầy nâu cánh dài đậu trên bẹ lúa', caption: 'Cơ thể nâu sẫm dài 4.5 mm, gân cánh trước rõ.', anatomyPart: 'Cánh trước & Đốt chày chân sau', photographer: 'Đoàn Minh Trí', license: 'CC BY-SA 4.0', device: 'Canon EOS R6 · RF 100mm Macro', takenAt: '2026-11-20', province: 'Đồng Tháp', previewUrl: 'assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_2.png', embeddingDims: 512, status: 'ĐãDuyệt' },
  { id: 'MED-02', mediaCode: 'IMG-000102', speciesId: 'nhen-soi', speciesName: 'Nhện sói', mediaType: 'image', viewAngle: 'dorsal', title: 'Nhện sói Pardosa pseudoannulata nhìn từ lưng', caption: '8 chân khỏe không giăng lưới, săn rầy mặt nước.', anatomyPart: 'Giáp đầu ngực & Hàng mắt', photographer: 'TS. Lê Thị Thảo Nguyên', license: 'CC BY 4.0', device: 'Sony A7IV · 90mm Macro', takenAt: '2026-11-24', province: 'Cần Thơ', previewUrl: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png', embeddingDims: 512, status: 'ĐãDuyệt' },
  { id: 'MED-03', mediaCode: 'IMG-000103', speciesId: 'sen-hong', speciesName: 'Sen hồng', mediaType: 'image', viewAngle: 'whole', title: 'Đầm sen hồng Đồng Tháp Mười mùa nước nổi', caption: 'Quần thể Nelumbo nucifera vùng ngập nước ngọt.', anatomyPart: 'Hoa & Lá nổi', photographer: 'Nguyễn Minh Khoa', license: 'CC BY 4.0', device: 'Fujifilm X-T5', takenAt: '2026-11-18', province: 'Đồng Tháp', previewUrl: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png', embeddingDims: 512, status: 'ĐãDuyệt' },
  { id: 'MED-04', mediaCode: 'IMG-000104', speciesId: 'duoc-doi', speciesName: 'Đước đôi', mediaType: 'image', viewAngle: 'whole', title: 'Hệ rễ chống Đước đôi tại Đất Mũi', caption: 'Cây chắn sóng giữ đất bãi bồi Cà Mau.', anatomyPart: 'Rễ chống & Trụ mầm', photographer: 'Trạm VQG Mũi Cà Mau', license: 'CC BY-NC 4.0', device: 'Nikon Z7 II', takenAt: '2026-12-01', province: 'Cà Mau', previewUrl: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_6.png', embeddingDims: 512, status: 'ĐãDuyệt' },
  { id: 'MED-05', mediaCode: 'AUD-000201', speciesId: 'ray-nau', speciesName: 'Rầy nâu', mediaType: 'audio', viewAngle: 'closeup', title: 'Tín hiệu rung thân cây lúa (Biotremology)', caption: 'Tần số giao tiếp 180–240 Hz của rầy nâu đực trên thân lúa.', anatomyPart: 'Cơ quan phát rung bụng', photographer: 'Lab Âm sinh học ĐBSCL', license: 'CC BY 4.0', device: 'Laser Vibrometer + Recorder 48kHz', takenAt: '2026-11-28', province: 'Cần Thơ', previewUrl: 'assets/stitch/p07_h_s_lo_i_t_i_u_kho_ng_tr_ng_biosphere_wiki_bscl/image_4.png', embeddingDims: 0, status: 'ĐãDuyệt' },
  { id: 'MED-06', mediaCode: 'MOD-000301', speciesId: 'tram', speciesName: 'Tràm', mediaType: 'model3d', viewAngle: 'whole', title: 'Mô hình 3D cấu trúc nhánh lá & hoa Tràm cừ', caption: 'Lưới 3D (.glb) phục vụ định danh thực địa ngoại tuyến.', anatomyPart: 'Cành mang hoa & vỏ thân', photographer: 'Nhóm Số hóa Tiêu bản', license: 'CC BY 4.0', device: 'Photogrammetry 72 góc', takenAt: '2026-12-04', province: 'An Giang', previewUrl: 'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png', embeddingDims: 0, status: 'ĐãDuyệt' }
];

// 6. Dữ liệu Tiêu bản Herbarium (P58) — theo docs/HERBARIUM.md (trường thiếu để null để UI hiện "Chưa có dữ liệu trong hệ thống")
window.WIKI_HERBARIUM = [
  { id: 'HB-001', catalogNumber: 'DBSCL-HERB-2024-0118', speciesId: 'tram', speciesName: 'Tràm cừ', latin: 'Melaleuca cajuputi', institution: 'Phòng Tiêu bản Thực vật · ĐH Cần Thơ', collector: 'PGS.TS. Võ Hoàng Trí', collectedAt: '2024-08-19', province: 'An Giang (Trà Sư)', habitat: 'Rừng tràm đất phèn ngập nước', storageCondition: 'Tủ hút ẩm 45% RH · 20°C', determiner: 'TS. Lê Thị Thảo Nguyên', license: 'CC BY 4.0', previewUrl: 'assets/stitch/p_herbarium_th_vi_n_ti_u_b_n_herbarium_herbarium_biosphere_wiki_bscl/image_2.png', doiRef: '10.5281/zenodo.1048291', notes: 'Mẫu cành mang hoa nguyên vẹn, có vỏ bong lớp đặc trưng.' },
  { id: 'HB-002', catalogNumber: 'DBSCL-HERB-2025-0204', speciesId: 'sen-hong', speciesName: 'Sen hồng', latin: 'Nelumbo nucifera', institution: 'Vườn Quốc gia Tràm Chim', collector: 'Nguyễn Minh Khoa', collectedAt: '2025-10-12', province: 'Đồng Tháp (Tháp Mười)', habitat: 'Đầm nước ngọt Đồng Tháp Mười', storageCondition: 'Ép khô chuẩn herbarium 42×29 cm', determiner: 'PGS.TS. Võ Hoàng Trí', license: 'CC BY-NC 4.0', previewUrl: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png', doiRef: '10.5281/zenodo.1048291', notes: 'Lá nguyên bản kèm gương sen khô.' },
  { id: 'HB-003', catalogNumber: 'DBSCL-HERB-2026-0041', speciesId: 'duoc-doi', speciesName: 'Đước đôi', latin: 'Rhizophora apiculata', institution: null, collector: null, collectedAt: null, province: 'Cà Mau', habitat: 'Rừng ngập mặn ven biển', storageCondition: null, determiner: 'TS. Lê Thị Thảo Nguyên', license: null, previewUrl: 'assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_6.png', doiRef: '10.5281/zenodo.1048291', notes: 'Mẫu vật mới chuyển tiếp từ hồ sơ số; thông tin lưu kho đang cập nhật.' }
];

// 7. Thành tựu & Bảng xếp hạng (P59) — theo docs/ACHIEVEMENTS-DESIGN.md
window.WIKI_ACHIEVEMENTS = {
  scoringRules: { speciesApprovedPoints: 10, higherRankApprovedPoints: 2, independentFromRbac: true },
  tiers: [
    { id: 'explorer', name: 'Người khám phá', minPoints: 0, badge: 'T1', desc: 'Khởi đầu hành trình ghi nhận đa dạng sinh học ĐBSCL.' },
    { id: 'observer', name: 'Nhà quan sát', minPoints: 25, badge: 'T2', desc: 'Đóng góp đều đặn các bản ghi thực địa đạt chuẩn.' },
    { id: 'collector', name: 'Nhà sưu tầm mẫu', minPoints: 100, badge: 'T3', desc: 'Xây dựng bộ sưu tập tiêu bản & dữ liệu tin cậy.' },
    { id: 'specialist', name: 'Chuyên gia loài', minPoints: 250, badge: 'T4', desc: 'Làm chủ tri thức phân loại và hình thái vùng châu thổ.' },
    { id: 'ambassador', name: 'Đại sứ Mekong', minPoints: 500, badge: 'T5', desc: 'Cột mốc danh dự vì tri thức mở Đồng bằng sông Cửu Long.' }
  ],
  badges: [
    { id: 'first-contrib', name: 'Đóng góp đầu tiên', threshold: 10, kind: 'Lõi', desc: 'Đạt 10 điểm đầu tiên từ bản ghi Taxon được duyệt 4 mắt.' },
    { id: 'persistent', name: 'Người bền bỉ', threshold: 50, kind: 'Lõi', desc: 'Tích lũy 50 điểm đóng góp khoa học liên tục.' },
    { id: 'citizen-scientist', name: 'Nhà khoa học cộng đồng', threshold: 150, kind: 'Lõi', desc: 'Đạt 150 điểm với nhiều hồ sơ loài kiểm chứng.' }
  ],
  leaderboard: [
    { rank: 1, displayName: 'TS. Lê Thị Thảo Nguyên', joinedAt: '2025-03-14', tier: 'Đại sứ Mekong', points: 540, approvedTaxa: 48, badges: 3, isPublic: true },
    { rank: 2, displayName: 'PGS.TS. Võ Hoàng Trí', joinedAt: '2025-01-20', tier: 'Đại sứ Mekong', points: 512, approvedTaxa: 44, badges: 3, isPublic: true },
    { rank: 3, displayName: 'ThS. Trần Quốc Bảo', joinedAt: '2025-05-02', tier: 'Chuyên gia loài', points: 290, approvedTaxa: 26, badges: 3, isPublic: true },
    { rank: 4, displayName: 'Nguyễn Minh Khoa', joinedAt: '2025-09-10', tier: 'Nhà sưu tầm mẫu', points: 130, approvedTaxa: 12, badges: 2, isPublic: true },
    { rank: 5, displayName: 'KS. Lê Hoàng Nam', joinedAt: '2026-01-08', tier: 'Nhà quan sát', points: 60, approvedTaxa: 6, badges: 2, isPublic: true }
  ],
  ledgerSample: [
    { eventKey: 'taxon:approved:ray-nau', source: 'Hồ sơ loài Rầy nâu', rank: 'Loài', points: 10, at: '2026-12-01' },
    { eventKey: 'taxon:approved:nhen-soi', source: 'Hồ sơ loài Nhện sói', rank: 'Loài', points: 10, at: '2026-12-04' },
    { eventKey: 'taxon:approved:hemiptera', source: 'Nút phân loại Bộ Hemiptera', rank: 'Bộ', points: 2, at: '2026-12-07' },
    { eventKey: 'taxon:approved:sen-hong', source: 'Hồ sơ loài Sen hồng', rank: 'Loài', points: 10, at: '2026-12-10' }
  ]
};

// 8. Chứng nhận & Tri ân (P60, P61, P62) — theo docs/CERTIFICATE-GRATITUDE.md
window.WIKI_CERTIFICATES = {
  alphabetNote: 'Bảng chữ 32 ký tự an toàn (loại 0/O/1/I) · Entropy ~100 bit · Chỉ lưu SHA-256 CodeHash ở server',
  issued: [
    { code: 'KB-7H3M9-Q4P8W-2XK6N-R5T9V', holderName: 'Nguyễn Minh Khoa', approvedCount: 12, issuedAt: '2026-12-10', tier: 'Nhà sưu tầm mẫu', status: 'active' },
    { code: 'KB-9W4C2-L8Y7F-3M6D5-P2K8H', holderName: 'TS. Lê Thị Thảo Nguyên', approvedCount: 48, issuedAt: '2026-11-28', tier: 'Đại sứ Mekong', status: 'active' },
    { code: 'KB-3R7N5-V2X9B-6H4J8-M9Q4T', holderName: 'KS. Lê Hoàng Nam', approvedCount: 6, issuedAt: '2026-10-15', tier: 'Nhà quan sát', status: 'revoked' }
  ],
  gratitudeMilestones: {
    totalApprovedContributions: 2846,
    activeContributors: 148,
    approvedSpeciesProfiles: 2000
  }
};

// 9. Bộ sưu tập & Watchlist mặc định (P63, P64)
window.WIKI_COLLECTIONS_DEFAULTS = {
  maxWatchlist: 50,
  maxSavedSearches: 20,
  defaultWatchlistIds: ['ray-nau', 'nhen-soi', 'sen-hong', 'lua-mua-noi', 'duoc-doi'],
  defaultSavedSearches: [
    { id: 'SS-01', name: 'Thiên địch ruộng lúa ĐBSCL', query: 'Thiên địch', group: 'insect', habitat: 'Ruộng lúa', createdAt: '2026-12-02' },
    { id: 'SS-02', name: 'Thực vật ngập mặn Cà Mau', query: 'ngập mặn', group: 'plant', habitat: 'Rừng ngập mặn ven biển', createdAt: '2026-12-05' },
    { id: 'SS-03', name: 'Bệnh nấm lúa vụ Đông Xuân', query: 'Đạo ôn', group: 'disease', habitat: 'Ruộng lúa', createdAt: '2026-12-09' }
  ]
};

// 10. Sổ tay thực địa mẫu (P65) — theo docs/NOTEBOOK-API.md
window.WIKI_NOTEBOOK_SAMPLES = {
  quotaPerDay: 50,
  items: [
    { id: 'NB-101', speciesId: 'ray-nau', title: 'Bẫy đèn trạm Tháp Mười đêm 12/12', province: 'Đồng Tháp', note: 'Thu 42 cá thể cánh dài sau cơn mưa chuyển mùa; đã gắn mẫu vào lọ cồn 70%.', isBookmark: true, createdAt: '2026-12-12T20:15:00+07:00' },
    { id: 'NB-102', speciesId: 'nhen-soi', title: 'Khảo sát bờ hoa cúc chỉ thiên quanh ruộng', province: 'Cần Thơ', note: 'Mật độ nhện sói và bọ rùa tăng 2.1× so với ruộng đối chứng không bờ hoa.', isBookmark: true, createdAt: '2026-12-10T08:40:00+07:00' },
    { id: 'NB-103', speciesId: 'duoc-doi', title: 'Đo độ mặn & mật độ trụ mầm Đước đôi', province: 'Cà Mau', note: 'Độ mặn 24‰ lúc triều cường, trụ mầm dài trung bình 26 cm.', isBookmark: false, createdAt: '2026-12-04T15:10:00+07:00' }
  ]
};

// 11. Ngân hàng câu hỏi Quiz & Mini-game (P66, P67) — đối chiếu NGAN-HANG-1000-CAU-HOI.md
window.WIKI_QUIZ_BANK = [
  { id: 'Q001', group: '01-phan-loai', groupLabel: '01 · Phân loại & định danh', difficulty: 'Cơ bản', speciesId: 'ray-nau', question: 'Cây phân loại chuẩn trong hệ thống Biosphere Wiki ĐBSCL gồm tối đa mấy bậc chính từ Giới đến Loài?', options: ['5 bậc', '7 bậc (Giới → Ngành → Lớp → Bộ → Họ → Chi → Loài)', '3 bậc', '9 bậc bắt buộc'], answerIndex: 1, explanation: 'Hệ thống dùng cây phân loại 7 bậc truyền thống; loài vẫn có thể lưu ngay cả khi thiếu bậc trung gian.', ref: 'P-03 + FR-01 (E4)' },
  { id: 'Q030', group: '01-phan-loai', groupLabel: '01 · Phân loại & định danh', difficulty: 'Trung bình', speciesId: 'nhen-soi', question: 'Đặc điểm hình thái nào phân biệt ngay Nhện sói (Pardosa pseudoannulata) với các loài côn trùng thuộc lớp Insecta?', options: ['Có 6 chân và 1 đôi râu', 'Có 8 chân và 0 râu (lớp Hình nhện Arachnida)', 'Có 2 đôi cánh màng', 'Có vòi chích hút 3 đốt'], answerIndex: 1, explanation: 'Nhện sói thuộc lớp Arachnida (8 chân, 0 râu), là thiên địch chủ lực săn rầy nâu trên ruộng lúa ĐBSCL.', ref: 'SCHEMA TaxonFeature EAV' },
  { id: 'Q102', group: '02-hinh-thai', groupLabel: '02 · Đặc trưng hình thái', difficulty: 'Nâng cao', speciesId: 'ray-nau', question: 'Mô hình EAV (TaxonFeature + FeatureValue) giúp giải quyết bài toán gì khi lưu đặc trưng hình thái?', options: ['Mỗi loài phải tạo 1 bảng SQL riêng', 'Mở rộng thuộc tính linh hoạt cho cả côn trùng, nhện và thực vật không cần sửa schema DB', 'Chỉ lưu được văn bản tự do', 'Bỏ qua đơn vị đo'], answerIndex: 1, explanation: 'Mô hình EAV cho phép gán các đặc trưng khác nhau theo từng nhóm sinh vật mà giữ nguyên 48 bảng DB.', ref: 'FR-11 · SCHEMA §10' },
  { id: 'Q204', group: '03-sinh-thai', groupLabel: '03 · Sinh thái & phân bố', difficulty: 'Cơ bản', speciesId: 'lua-mua-noi', question: 'Đối với loài thuộc nhóm Sách Đỏ IUCN (VU/EN/CR), hệ thống bảo vệ tọa độ phân bố như thế nào với khách (Guest)?', options: ['Hiển thị tọa độ GPS chính xác tới từng mét', 'Xóa hoàn toàn khỏi bản đồ', 'Tự động làm mờ theo ô lưới 5×5 km', 'Chỉ hiện tên quốc gia'], answerIndex: 2, explanation: 'Quy chuẩn bảo tồn làm mờ lưới 5×5 km với guest/member; chỉ chuyên gia được cấp quyền ABAC mới xem WGS84 gốc.', ref: 'OCCURRENCE-SD2 · ABAC' },
  { id: 'Q308', group: '04-ky-chu', groupLabel: '04 · Cây ký chủ & cây trồng', difficulty: 'Trung bình', speciesId: 'lua-mua-noi', question: 'Loài cây trồng bản địa nào có khả năng vươn thân dài theo mực nước lũ sâu tại An Giang và Đồng Tháp?', options: ['Đước đôi (Rhizophora apiculata)', 'Lúa mùa nổi (Oryza sativa)', 'Dừa nước (Nypa fruticans)', 'Tràm cừ (Melaleuca cajuputi)'], answerIndex: 1, explanation: 'Lúa mùa nổi là giống bản địa quý mùa nước nổi, đồng thời tạo sinh cảnh cho cá đồng và chim nước.', ref: 'P09 · Sinh cảnh ĐBSCL' },
  { id: 'Q412', group: '05-thien-dich', groupLabel: '05 · Thiên địch & quan hệ sinh thái', difficulty: 'Cơ bản', speciesId: 'ong-ky-sinh', question: 'Loài thiên địch siêu nhỏ (< 1 mm) nào chuyên ký sinh vào ổ trứng rầy nâu trên bẹ lúa?', options: ['Bọ xít hôi (Leptocorisa acuta)', 'Ong ký sinh trứng rầy (Anagrus nilaparvatae)', 'Sâu cuốn lá nhỏ', 'Nấm Đạo ôn'], answerIndex: 1, explanation: 'Anagrus nilaparvatae có cánh hẹp viền lông như mái chèo, ký sinh trứng giúp kìm hãm bùng phát rầy nâu.', ref: 'DOI: 10.1016/j.aspen.2011.09.004' },
  { id: 'Q515', group: '06-benh-hai', groupLabel: '06 · Bệnh & phòng trừ', difficulty: 'Trung bình', speciesId: 'dao-on', question: 'Dấu hiệu điển hình nhất trên lá lúa do nấm Đạo ôn (Pyricularia oryzae) gây ra là gì?', options: ['Vết bệnh hình thoi, tâm xám trắng, viền nâu đỏ', 'Lá bị cuốn thành ống dọc', 'Hạt lúa biến thành khối phấn vàng cam', 'Vệt vàng cháy dọc mép lá có giọt dịch vi khuẩn'], answerIndex: 0, explanation: 'Đạo ôn lá tạo vết hình thoi đặc trưng khi ẩm độ cao, sương đêm và bón thừa đạm.', ref: 'P03 · Bệnh lý cây lúa' },
  { id: 'Q620', group: '07-tai-lieu', groupLabel: '07 · Tài liệu khoa học', difficulty: 'Trung bình', speciesId: 'ray-nau', question: 'Theo quy tắc bản quyền BR-28, tài liệu có bản quyền (không truy cập mở) hiển thị như thế nào trên thư viện?', options: ['Cho phép tải toàn văn PDF miễn phí', 'Chỉ hiển thị thông tin trích dẫn APA/BibTeX và liên kết DOI https hợp lệ', 'Ẩn luôn tên tác giả', 'Lưu bản sao vào localStorage'], answerIndex: 1, explanation: 'Hệ thống tôn trọng bản quyền học thuật: tài liệu đóng chỉ hiển thị metadata trích dẫn và link DOI chính thức.', ref: 'BR-28 · EDITORIAL.md' },
  { id: 'Q702', group: '08-he-thong', groupLabel: '08 · Quy trình & Nghiệp vụ', difficulty: 'Cơ bản', speciesId: 'sen-hong', question: 'Hai quy tắc bất biến BR-02 và BR-06 trong Biosphere Wiki ĐBSCL có ý nghĩa gì?', options: ['BR-02: chỉ công khai bản ĐãDuyệt; BR-06: kiểm duyệt 4 mắt chống tự duyệt bài mình', 'BR-02: đăng ký tự động; BR-06: 6 ảnh mỗi loài', 'BR-02: xuất Excel; BR-06: xóa cứng dữ liệu', 'Chỉ áp dụng cho máy chủ Jetson'], answerIndex: 0, explanation: 'BR-02 là cổng chất lượng công khai, còn BR-06 bảo đảm tính độc lập khoa học (người tạo ≠ người duyệt).', ref: 'DAC-TA-NGHIEP-VU' },
  { id: 'Q811', group: '09-api-jetson', groupLabel: '09 · API & Jetson Edge', difficulty: 'Nâng cao', speciesId: 'ray-nau', question: 'Endpoint nào của API Jetson v1 hỗ trợ ETag / 304 Not Modified để tiết kiệm băng thông ngoài đồng ruộng?', options: ['POST /api/v1/recognitions (E6)', 'GET /api/v1/labels (E5)', 'GET /api/v1/health (E7)', 'POST /api/v1/datasets/import (E8)'], answerIndex: 1, explanation: 'E5 (/api/v1/labels) trả header ETag giúp Jetson kiểm tra thay đổi ánh xạ label với 304 Not Modified.', ref: 'API-JETSON-E1-E10 §8' },
  { id: 'Q905', group: '10-thong-ke', groupLabel: '10 · Thống kê & Tri thức', difficulty: 'Trung bình', speciesId: 'tram', question: 'Theo thống kê biodiversity-kg/stats.json, loại quan hệ sinh thái nào chiếm số lượng cạnh lớn nhất bên cạnh phân cấp cây?', options: ['POLLINATES (67 cạnh)', 'INTERACTS_WITH (12.769 cạnh) và PREYS_ON (8.732 cạnh)', 'PARASITIZES (142 cạnh)', 'PATHOGEN_OF (336 cạnh)'], answerIndex: 1, explanation: 'Đồ thị tri thức lưu 46.157 cạnh liên kết, nổi bật là mạng lưới tương tác sinh học GloBI.', ref: 'biodiversity-kg/stats.json' }
];

// 12. Bài viết Tòa soạn Mekong (P68) & Danh bạ chuyên gia (P69)
window.WIKI_EDITORIAL = [
  { id: 'ED-2026-01', title: 'Động thái bùng phát rầy nâu vùng Tứ giác Long Xuyên theo chu kỳ gió mùa', language: 'VI', openAccess: true, doi: '10.5281/zenodo.1048291', authors: 'TS. Lê Thị Thảo Nguyên, KS. Lê Hoàng Nam', publishedAt: '2026-12-02', readMinutes: 6, summary: 'Phân tích 2.480 bản ghi thực địa tại An Giang và Đồng Tháp cho thấy bảo tồn bờ hoa duy trì mật số Nhện sói và Ong ký sinh giúp giảm 42% nguy cơ cháy rầy.', relatedSpecies: ['ray-nau', 'nhen-soi', 'ong-ky-sinh'], status: 'ĐãDuyệt' },
  { id: 'ED-2026-02', title: 'Resurrecting the ghost of green revolutions past: Brown planthopper management in Asian rice', language: 'EN', openAccess: false, doi: '10.1016/j.aspen.2011.09.004', authors: 'Bottrell, D. G., & Schoenly, K. G.', publishedAt: '2026-10-18', readMinutes: 11, summary: 'Tổng quan kinh điển về cơ chế sinh thái học trong kiểm soát rầy nâu bền vững, hạn chế lạm dụng thuốc trừ sâu phổ rộng tiêu diệt thiên địch.', relatedSpecies: ['ray-nau', 'bo-rua'], status: 'ĐãDuyệt' },
  { id: 'ED-2026-03', title: 'Khôi phục sinh kế lúa mùa nổi gắn với bảo tồn đất ngập nước Đồng Tháp Mười', language: 'VI', openAccess: true, doi: '10.5281/zenodo.1092450', authors: 'PGS.TS. Võ Hoàng Trí, Nguyễn Minh Khoa', publishedAt: '2026-11-21', readMinutes: 8, summary: 'Đánh giá vai trò của Oryza sativa bản địa trong thích ứng lũ sâu, lưu giữ nguồn gen và tạo bãi sinh sản cho thủy sản mùa nước nổi.', relatedSpecies: ['lua-mua-noi', 'sen-hong'], status: 'ĐãDuyệt' },
  { id: 'ED-2026-04', title: 'Triển khai nút biên Jetson Orin Nano & YOLOv12 nhận diện côn trùng ruộng lúa không cần Internet liên tục', language: 'VI', openAccess: true, doi: null, authors: 'ThS. Trần Quốc Bảo', publishedAt: '2026-12-09', readMinutes: 7, summary: 'Kiến trúc đồng bộ ETag (E5) và hàng đợi offline (E6) giúp trạm thực địa ĐBSCL nhận diện 20 loài côn trùng với độ trễ dưới 12 ms tại biên.', relatedSpecies: ['ray-nau', 'sau-cuon-la'], status: 'ĐãDuyệt' }
];

window.WIKI_EXPERTS = [
  { id: 'EX-01', name: 'PGS.TS. Võ Hoàng Trí', unit: 'Ban Lãnh đạo Viện Nghiên cứu ĐBSCL', province: 'Cần Thơ', specialty: 'Thực vật ngập nước & Quy hoạch sinh quyển', verifiedCount: 412, station: 'Trạm Trung tâm Cần Thơ' },
  { id: 'EX-02', name: 'TS. Lê Thị Thảo Nguyên', unit: 'Phòng Nghiên cứu Côn trùng & Thiên địch', province: 'An Giang', specialty: 'Hemiptera, Arachnida & Phòng trừ sinh học IPM', verifiedCount: 348, station: 'Trạm Thoại Sơn – An Giang' },
  { id: 'EX-03', name: 'ThS. Trần Quốc Bảo', unit: 'Trung tâm Dữ liệu Sinh quyển ĐBSCL', province: 'Đồng Tháp', specialty: 'Darwin Core, Knowledge Graph & Edge AI', verifiedCount: 215, station: 'Trạm VQG Tràm Chim' },
  { id: 'EX-04', name: 'KS. Lê Hoàng Nam', unit: 'Trạm Bảo vệ Thực vật Tháp Mười', province: 'Đồng Tháp', specialty: 'Giám sát bẫy đèn & Bệnh hại lúa ĐBSCL', verifiedCount: 164, station: 'Trạm Tháp Mười' },
  { id: 'EX-05', name: 'ThS. Trần Mỹ Linh', unit: 'Khoa Nông nghiệp · ĐH An Giang', province: 'An Giang', specialty: 'Hình thái EAV côn trùng cánh vảy', verifiedCount: 129, station: 'Trạm Tứ giác Long Xuyên' },
  { id: 'EX-06', name: 'Nguyễn Minh Khoa', unit: 'Cộng tác viên Thực địa Đất Mũi', province: 'Cà Mau', specialty: 'Hệ sinh thái rừng ngập mặn & Đước đôi', verifiedCount: 84, station: 'Trạm VQG Mũi Cà Mau' }
];

// 13. Chatbot RAG KB (P70) — theo docs/CHATBOT-RAG.md
window.WIKI_RAG_KB = [
  {
    id: 'rag-ray-nau',
    keywords: ['ray nau', 'nilaparvata', 'chay ray', 'thien dich'],
    answer: 'Rầy nâu (Nilaparvata lugens) là côn trùng chích hút nhựa lúa vùng ĐBSCL và là môi giới truyền virus Vàng lùn – Lùn xoắn lá. Biện pháp ưu tiên theo IPM là gieo sạ đồng loạt né rầy, không bón thừa đạm và bảo tồn thiên địch như Nhện sói (Pardosa pseudoannulata) và Ong ký sinh trứng (Anagrus nilaparvatae).',
    citations: [
      { title: 'Hồ sơ loài: Rầy nâu (Nilaparvata lugens)', url: 'species.html?id=ray-nau', kind: 'Loài · ĐãDuyệt' },
      { title: 'Bottrell & Schoenly (2012) · DOI 10.1016/j.aspen.2011.09.004', url: 'documents.html', kind: 'Tài liệu DOI' }
    ]
  },
  {
    id: 'rag-5x5km',
    keywords: ['toa do', '5x5', 'iucn', 'bao mat', 'sach do', 'lua mua noi'],
    answer: 'Đối với loài thuộc nhóm Sách Đỏ IUCN (VU/EN/CR) như Lúa mùa nổi hoặc Sếu đầu đỏ, hệ thống tự động làm mờ tọa độ quan sát theo ô lưới 5×5 km đối với Khách và Thành viên. Chỉ Chuyên gia kiểm duyệt (theo phạm vi ABAC) và Quản trị viên mới được phép xem tọa độ WGS84 gốc.',
    citations: [
      { title: 'Quy chuẩn Sách Đỏ & Bảo tồn IUCN', url: 'redlist.html', kind: 'Quy chuẩn' },
      { title: 'Chi tiết quan sát SD2-DT-0418', url: 'observation-detail.html?id=OBS-2026-002', kind: 'Quan sát SD-2' }
    ]
  },
  {
    id: 'rag-jetson',
    keywords: ['jetson', 'api', 'e5', 'e6', 'yolo', 'etag'],
    answer: 'Thiết bị Jetson Orin Nano xác thực qua header X-Api-Key (tiền tố kb_live_, lưu SHA-256 + salt, giới hạn 60 req/phút/key). Đồng bộ danh sách nhãn qua E5 (/api/v1/labels) hỗ trợ ETag/304; báo cáo nhận diện thực địa qua E6 (/api/v1/recognitions) có gắn cờ LowConfidenceFlag khi độ tin cậy < 0.5.',
    citations: [
      { title: 'Bảng điều khiển Jetson Edge E1–E10', url: 'jetson-edge.html', kind: 'Tài liệu API' },
      { title: 'Quản trị Jetson API Keys', url: 'jetson-api-keys.html', kind: 'Bảo mật' }
    ]
  }
];

// 14. Jetson Edge E1–E10 & API Keys (P71, P72)
window.WIKI_JETSON = {
  modelVersion: 'yolov12-insect20-v1',
  rateLimitPerMin: 60,
  lowConfidenceThreshold: 0.5,
  endpoints: [
    { code: 'E1', method: 'GET', path: '/api/v1/species/{label}', auth: 'X-Api-Key (metadata:read)', summary: 'Tra cứu metadata đầy đủ của loài theo label YOLO.' },
    { code: 'E2', method: 'GET', path: '/api/v1/species/by-name?name=...', auth: 'X-Api-Key (metadata:read)', summary: 'Tra cứu theo tên khoa học hoặc tên thường gọi.' },
    { code: 'E3', method: 'GET', path: '/api/v1/species/{label}/control', auth: 'X-Api-Key (metadata:read)', summary: 'Tra cứu nhẹ bệnh truyền dẫn & biện pháp phòng trừ IPM.' },
    { code: 'E4', method: 'GET', path: '/api/v1/taxonomy/{id}/children', auth: 'X-Api-Key (metadata:read)', summary: 'Lấy nút con trực tiếp của cây phân loại.' },
    { code: 'E5', method: 'GET', path: '/api/v1/labels', auth: 'X-Api-Key + ETag / 304', summary: 'Đồng bộ danh sách label của model_version hiện hành.' },
    { code: 'E6', method: 'POST', path: '/api/v1/recognitions', auth: 'X-Api-Key + Idempotency', summary: 'Ghi log nhận diện thực địa (hỗ trợ queued retry offline).' },
    { code: 'E7', method: 'GET', path: '/api/v1/health', auth: 'Không cần key', summary: 'Kiểm tra trạng thái sẵn sàng của API Gateway.' },
    { code: 'E8', method: 'POST', path: '/api/v1/datasets/import', auth: 'Session Web (Expert/Admin)', summary: 'Nhập lô ảnh ZIP + manifest.json (check SHA-256).' },
    { code: 'E9', method: 'GET', path: '/api/v1/species/{id}/dataset', auth: 'Session Web (Member+)', summary: 'Tải gói ZIP dataset đã duyệt kèm images.json.' },
    { code: 'E10', method: 'GET', path: '/api/v1/species/{id}/images', auth: 'Session Web (Guest+ BR-02)', summary: 'Lấy metadata ảnh ĐãDuyệt theo góc chụp & giải phẫu.' }
  ],
  errorCodes: [
    { http: 400, code: 'validation_error', meaning: 'Thiếu trường bắt buộc hoặc giá trị ngoài khoảng' },
    { http: 400, code: 'invalid_label', meaning: 'Định dạng label không hợp lệ' },
    { http: 401, code: 'invalid_api_key', meaning: 'Thiếu hoặc sai X-Api-Key' },
    { http: 403, code: 'api_key_expired', meaning: 'Khóa thiết bị đã hết hạn' },
    { http: 403, code: 'api_key_revoked', meaning: 'Khóa thiết bị đã bị thu hồi' },
    { http: 403, code: 'scope_forbidden', meaning: 'Khóa không đủ scope thực thi' },
    { http: 404, code: 'label_not_mapped', meaning: 'Label chưa ánh xạ vào Taxon ĐãDuyệt' },
    { http: 404, code: 'species_not_found', meaning: 'Không tìm thấy loài' },
    { http: 404, code: 'species_not_available', meaning: 'Loài chưa được duyệt công khai (BR-02)' },
    { http: 404, code: 'taxon_not_found', meaning: 'Không tìm thấy nút phân loại' },
    { http: 404, code: 'dataset_empty', meaning: 'Dataset chưa có ảnh ĐãDuyệt' },
    { http: 405, code: 'method_not_allowed', meaning: 'Sai phương thức HTTP' },
    { http: 429, code: 'rate_limited', meaning: 'Vượt ngưỡng 60 request/phút/key' },
    { http: 500, code: 'internal_error', meaning: 'Lỗi xử lý máy chủ' },
    { http: 503, code: 'service_unavailable', meaning: 'Dịch vụ tạm thời bảo trì' }
  ],
  devices: [
    { id: 'JET-AG-01', station: 'Thoại Sơn, An Giang', status: 'Online', fps: 192, latencyMs: 5.2, tempC: 54, lastSync: '2 phút trước', queuedOffline: 0 },
    { id: 'JET-DT-04', station: 'Tháp Mười, Đồng Tháp', status: 'Online', fps: 186, latencyMs: 5.8, tempC: 57, lastSync: '1 phút trước', queuedOffline: 0 },
    { id: 'JET-CT-02', station: 'Cờ Đỏ, Cần Thơ', status: 'Online', fps: 194, latencyMs: 4.9, tempC: 52, lastSync: '30 giây trước', queuedOffline: 0 },
    { id: 'JET-CM-03', station: 'Đất Mũi, Cà Mau', status: 'Offline Queue', fps: 178, latencyMs: 6.4, tempC: 59, lastSync: '3 giờ trước', queuedOffline: 14 }
  ],
  apiKeys: [
    { id: 'KEY-01', deviceName: 'Jetson Orin Nano · Trạm Thoại Sơn (AG)', prefix: 'kb_live_9f2c••••a1b2', scope: 'metadata:read', rateLimit: 60, status: 'active', expiresAt: '2027-06-30', lastUsed: '2026-12-18 02:10' },
    { id: 'KEY-02', deviceName: 'Jetson Orin Nano · Trạm Tháp Mười (DT)', prefix: 'kb_live_4d8a••••7c3e', scope: 'metadata:read', rateLimit: 60, status: 'active', expiresAt: '2027-06-30', lastUsed: '2026-12-18 02:12' },
    { id: 'KEY-03', deviceName: 'Jetson Dev Kit · Phòng Lab Cờ Đỏ (CT)', prefix: 'kb_live_1b7e••••90f4', scope: 'metadata:read', rateLimit: 60, status: 'revoked', expiresAt: '2026-11-30', lastUsed: '2026-11-15 14:22' }
  ]
};

// 15. Tài liệu & Văn bản quy chuẩn (P73)
window.WIKI_DOCUMENTS = [
  { id: 'DOC-01', title: 'Atlas côn trùng hại lúa và thiên địch vùng Đồng bằng sông Cửu Long', authors: 'Viện Lúa ĐBSCL', year: 2024, language: 'VI', openAccess: true, doi: '10.5281/zenodo.1048291', relation: 'Cẩm nang định danh', status: 'ĐãDuyệt' },
  { id: 'DOC-02', title: 'Resurrecting the ghost of green revolutions past: The brown planthopper', authors: 'Bottrell, D. G., & Schoenly, K. G.', year: 2012, language: 'EN', openAccess: false, doi: '10.1016/j.aspen.2011.09.004', relation: 'Sinh thái học IPM', status: 'ĐãDuyệt' },
  { id: 'DOC-03', title: 'Đặc tả chuẩn trao đổi dữ liệu đa dạng sinh học Darwin Core Archive (DwC-A)', authors: 'GBIF Secretariat', year: 2025, language: 'EN', openAccess: true, doi: '10.15468/doc-dwc-2025', relation: 'Tiêu chuẩn dữ liệu', status: 'ĐãDuyệt' },
  { id: 'DOC-04', title: 'Quy trình kiểm duyệt bốn mắt (BR-06) & Bảo vệ tọa độ nhạy cảm 5×5 km', authors: 'Hội đồng Khoa học Biosphere Wiki ĐBSCL', year: 2026, language: 'VI', openAccess: true, doi: '10.5281/zenodo.1104822', relation: 'Quy định vận hành', status: 'ĐãDuyệt' }
];

// 16. Dữ liệu Bảo mật, SSO, Điều tiết & Hạ tầng .100 (P74..P79)
window.WIKI_SECURITY_ADMIN = {
  ssoClients: [
    { clientId: 'wiki-a-mvc', name: 'Biosphere Wiki ĐBSCL · Bản A (.NET 10 MVC)', redirectUri: 'https://wiki-a.biosphere-dbscl.vn/signin-oidc', pkce: 'S256', scopes: ['openid', 'profile', 'roles', 'offline_access'] },
    { clientId: 'wiki-b-webforms', name: 'Biosphere Wiki ĐBSCL · Bản B (.NET 4.8.1 Web Forms)', redirectUri: 'https://wiki-b.biosphere-dbscl.vn/callback.ashx', pkce: 'S256', scopes: ['openid', 'profile', 'roles'] }
  ],
  sessions: [
    { id: 'SES-901', device: 'Chrome 132 · Windows 11 (Dell Alienware)', ip: '100.101.42.18', location: 'Cần Thơ (Tailnet)', activeAt: 'Đang hoạt động', current: true, mfa: 'Passkey + Email OTP' },
    { id: 'SES-884', device: 'Safari · iPhone 15 Pro (Thực địa)', ip: '113.161.84.22', location: 'Đồng Tháp', activeAt: '2 giờ trước', current: false, mfa: 'SMS OTP' },
    { id: 'SES-812', device: 'Firefox 133 · Ubuntu 24.04 Lab', ip: '100.101.100.12', location: 'An Giang', activeAt: '2 ngày trước', current: false, mfa: 'Email OTP' }
  ],
  moderationBans: [
    { banKey: 'ip:203.113.188.42', type: 'IP', target: '203.113.188.42', reason: 'Spam POST /Chat/Ask vượt ngưỡng 60 req/phút', hits: 142, expiresAt: '2026-12-19 04:00', status: 'active' },
    { banKey: 'key:kb_live_1b7e', type: 'API Key', target: 'kb_live_1b7e••••90f4', reason: 'Gửi liên tiếp 12 lần HTTP 429 trong 5 phút', hits: 94, expiresAt: '2026-12-18 18:30', status: 'active' },
    { banKey: 'dev:edge-unk-09', type: 'Device', target: 'edge-unk-09', reason: 'Payload sai chữ ký X-Api-Key', hits: 31, expiresAt: '2026-12-17 12:00', status: 'lifted' }
  ],
  infraStatus: {
    postgres: { engine: 'PostgreSQL 16.2 (server .100)', tables: 48, views: 1, fkCount: 80, extensions: ['pg_trgm'], status: 'Healthy' },
    storage: { engine: 'SeaweedFS S3-Compatible', endpoint: '100.101.100.100:9000', policy: 'Private bucket · Anonymous 403', freeGb: 113, status: 'Healthy' },
    ragSidecar: { engine: 'FastAPI RAG Sidecar (:8091)', internalToken: 'HMAC X-Internal-Token', mode: 'Ready', status: 'Healthy' },
    performanceBaseline: [
      { metric: 'keyword_retrieve (BM25/GIN)', latencyMs: 4.0, budgetMs: 15.0 },
      { metric: 'TF-IDF semantic fallback', latencyMs: 11.9, budgetMs: 30.0 },
      { metric: 'E1 Species lookup (DB)', latencyMs: 8.4, budgetMs: 25.0 },
      { metric: 'Argon2id login hash (intentional)', latencyMs: 670.0, budgetMs: 900.0 }
    ]
  }
};
