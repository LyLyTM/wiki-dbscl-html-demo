#!/usr/bin/env python3
"""Dựng bù 29 page P136-P164 đã có trong manifest nhưng thiếu file.

Layout xoay vòng theo variant (sections/table/custom) để tránh rập khuôn;
mọi page dùng khung build_pages.py (palette, RBAC shell, scroll-skip).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_pages as B
import build_more as M

SHELL = B.SHELL
GROUP_HREF = {
    "Tra cứu": "explore.html",
    "Cộng đồng": "community.html",
    "AI & Dữ liệu": "data.html",
    "Viện & Quản trị": "portal.html",
    "Kiểm duyệt": "review.html",
    "Đóng góp": "contribute.html",
}

DATA = []


def bullets_block(head, items):
    lis = "".join(
        f'<li class="font-body text-body-md text-on-surface-muted flex gap-sm"><span class="text-primary-strong" aria-hidden="true">—</span><span>{x}</span></li>'
        for x in items
    )
    return (
        f'<div class="rounded-xl border border-outline bg-surface-card p-xl">'
        f'<h2 class="font-title text-title-lg text-on-surface">{head}</h2>'
        f'<ul class="mt-md flex flex-col gap-sm">{lis}</ul></div>'
    )


def table_block(head, heads, rows):
    ths = "".join(f'<th scope="col" class="py-md pr-md font-body text-label-lg text-on-surface">{h}</th>' for h in heads)
    trs = ""
    for r in rows:
        tds = "".join(
            f'<td class="py-md pr-md font-body text-body-md {"text-on-surface" if i == 0 else "text-on-surface-muted"}">{c}</td>'
            for i, c in enumerate(r)
        )
        trs += f'<tr class="border-b border-outline">{tds}</tr>'
    return (
        f'<div><h2 class="font-headline text-headline-md text-on-surface mb-lg">{head}</h2>'
        f'<div class="overflow-x-auto rounded-xl border border-outline bg-surface-card px-lg">'
        f'<table class="w-full min-w-[640px]"><thead><tr class="border-b border-outline text-left">{ths}</tr></thead>'
        f"<tbody>{trs}</tbody></table></div></div>"
    )


def custom_shannon():
    return """
<form id="bn-form" class="rounded-xl border border-outline bg-surface-card p-xl max-w-[860px]" novalidate>
  <h2 class="font-title text-title-lg text-on-surface">Máy tính Shannon &amp; Simpson</h2>
  <p class="mt-xs font-body text-body-md text-on-surface-muted">Nhập số cá thể đếm được của ba loài mẫu trên một ô ruộng. Chỉ số tính ngay, không gửi đi đâu.</p>
  <div class="grid grid-cols-3 gap-md mt-lg max-w-[640px]">
    <label class="block"><span class="font-body text-label-lg text-on-surface">Rầy nâu</span><input id="bn-a" type="number" min="0" value="40" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
    <label class="block"><span class="font-body text-label-lg text-on-surface">Nhện sói</span><input id="bn-b" type="number" min="0" value="25" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
    <label class="block"><span class="font-body text-label-lg text-on-surface">Chuồn chuồn kim</span><input id="bn-c" type="number" min="0" value="15" class="mt-xs w-full min-h-11 rounded bg-surface border border-outline px-md font-body text-body-md"></label>
  </div>
  <p id="bn-out" role="status" class="mt-lg font-body text-body-lg text-on-surface"></p>
</form>
<script>(function(){var a=document.getElementById('bn-a'),b=document.getElementById('bn-b'),c=document.getElementById('bn-c'),o=document.getElementById('bn-out');function run(){var v=[+a.value||0,+b.value||0,+c.value||0],N=v.reduce(function(x,y){return x+y;},0);if(!N){o.textContent='Chưa có cá thể nào để tính.';return;}var H=0,S=0;v.forEach(function(x){if(x>0){var p=x/N;H-=p*Math.log(p);S+=p*p;}});o.innerHTML='Tổng N = <strong>'+N+'</strong> · Shannon H\\' = <strong>'+H.toFixed(3)+'</strong> · Simpson D = <strong>'+(1-S).toFixed(3)+'</strong> · Độ đều J = <strong>'+(H/Math.log(3)).toFixed(3)+'</strong>';}['bn-a','bn-b','bn-c'].forEach(function(id){document.getElementById(id).addEventListener('input',run);});run();})();</script>"""


def custom_key():
    return """
<div class="rounded-xl border border-outline bg-surface-card p-xl max-w-[860px]">
  <h2 class="font-title text-title-lg text-on-surface">Khóa lưỡng phân tương tác</h2>
  <p id="dk-q" class="mt-md font-body text-body-lg text-on-surface">Mẫu của bạn có bao nhiêu chân hoàn chỉnh nhìn thấy được?</p>
  <div id="dk-btns" class="mt-lg flex flex-wrap gap-sm"></div>
  <p id="dk-out" role="status" class="mt-lg font-body text-body-md text-on-surface-muted">Trả lời từng bước — khóa đi theo đặc trưng EAV của kho, không cần thuộc danh mục trước.</p>
</div>
<script>(function(){var q=document.getElementById('dk-q'),box=document.getElementById('dk-btns'),out=document.getElementById('dk-out');var steps=[{q:'Mẫu có bao nhiêu chân hoàn chỉnh nhìn thấy được?',opts:[['8 chân','end','Nhện và họ hàng — không phải côn trùng'],['6 chân',1,'Côn trùng thật — đi tiếp'],['Chưa rõ',-1,'Soi kỹ mặt bụng mẫu, đếm cả chân nhỏ nhất']]}];steps.push({q:'Côn trùng có mấy đôi cánh rõ?',opts:[['2 đôi cánh màng mỏng','end','Chuồn chuồn / ong thuộc nhóm này'],['1 đôi cánh cứng','end','Bọ cánh cứng, bọ rùa'],['Không cánh','end','Rầy, rệp và giai đoạn ấu trùng']]});function renderEnd(){q.textContent='Đã tới nhóm đích theo khóa — tra tiếp trong Danh mục theo đặc trưng đã khẳng định.';box.innerHTML='<a href="explore.html" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-primary text-on-primary font-body text-label-lg">Tra trong Danh mục</a> <button type="button" id="dk-reset" class="ui-press inline-flex items-center justify-center px-lg py-sm min-h-11 rounded bg-surface border border-outline font-body text-label-lg">Làm lại từ đầu</button>';document.getElementById('dk-reset').addEventListener('click',function(){out.textContent='Trả lời từng bước — bắt đầu lại.';render(0);});}function render(i){var s=steps[i];q.textContent=s.q;box.innerHTML=s.opts.map(function(o){return '<button type="button" class="ui-press min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg hover:border-primary" data-go="'+o[1]+'" data-tip="'+o[2]+'">'+o[0]+'</button>';}).join('');box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){var go=b.getAttribute('data-go');out.textContent=b.getAttribute('data-tip')+'.';if(go==='end')renderEnd();else if(+go>=0)render(+go);});});}render(0);})();</script>"""


def custom_picker(kind):
    datasets = {
        "province": {
            "label": "Đơn vị ĐBSCL (BR-18)",
            "items": {
                "TP. Cần Thơ": "Gồm Cần Thơ, Hậu Giang, Sóc Trăng cũ · Trạm trung tâm vùng, đô thị và vành đai lúa ven sông Hậu.",
                "Đồng Tháp": "Gồm Đồng Tháp, Tiền Giang cũ · Đồng sen, vườn cây ăn trái, đầu nguồn sông Tiền.",
                "An Giang": "Gồm An Giang, Kiên Giang cũ · Tứ giác Long Xuyên, rừng tràm than bùn, biên giới Campuchia.",
                "Vĩnh Long": "Gồm Vĩnh Long, Bến Tre, Trà Vinh cũ · Cù lao sông Tiền, vườn quýt hồng, đất giồng ven biển.",
                "Cà Mau": "Gồm Cà Mau, Bạc Liêu cũ · Cực Nam, rừng ngập mặn Đất Mũi, tôm — lúa luân canh.",
            },
        },
        "rice": {
            "label": "Vụ lúa",
            "items": {
                "Đông Xuân": "Gieo cuối năm, thu đầu năm · Năng suất cao nhất nhưng rầy nâu và đạo ôn cũng đỉnh nhất — xem trang Cảnh báo.",
                "Hè Thu": "Gieo đầu mùa mưa · Lép vàng vi khuẩn và bạc lá dễ bùng khi mưa dầm.",
                "Thu Đông": "Vụ chạy lũ · Nhiều nơi chuyển lúa mùa nổi hoặc cây trồng mùa nước nổi.",
                "Lúa mùa nổi": "Giống thân dài chờ nước, thu hoạch mùa nước nổi bằng xuồng · Ít thuốc nhất trong bốn vụ.",
            },
        },
        "ipm": {
            "label": "Cây ký chủ",
            "items": {
                "Lúa": "Rầy nâu: ngưỡng nhiều con trên khóm ở giai đoạn đòng–trổ. Ưu tiên ong ký sinh trứng và nhện sói; chỉ phun khi vượt ngưỡng và còn kịp cách ly.",
                "Quýt hồng": "Bọ phấn trắng: theo dõi mặt dưới lá non. Phun buổi chiều tối, tránh ngày ong hoạt động mạnh.",
                "Xoài cát Hòa Lộc": "Bọ trĩ trên bông: rung cành đếm, ngưỡng theo tỷ lệ bông bị hại. Giữ kiến vàng — thiên địch sẵn có trong vườn.",
                "Sầu riêng Ri6": "Sâu đục trái mùa mưa: vệ sinh trái rụng, bẫy đèn theo dõi bướm đêm trước khi quyết định phun.",
            },
        },
    }
    d = datasets[kind]
    btns = ""
    panels = ""
    for i, (k, v) in enumerate(d["items"].items()):
        btns += f'<button type="button" data-pick="{k}" aria-pressed="{"true" if i == 0 else "false"}" class="ui-press pick-btn {"filter-on" if i == 0 else ""} min-h-11 px-md rounded-full border border-outline bg-surface-card font-body text-label-lg hover:border-primary">{k}</button>'
        panels += f'<p data-pick-panel="{k}"{" hidden" if i else ""} class="font-body text-body-md text-on-surface-muted">{v}</p>'
    return (
        f'<div class="rounded-xl border border-outline bg-surface-card p-xl max-w-[880px]">'
        f'<p class="font-body text-label-sm text-on-surface-muted mb-md">{d["label"]}</p>'
        f'<div class="flex flex-wrap gap-sm mb-lg" role="group" aria-label="{d["label"]}">{btns}</div>{panels}</div>'
        "<script>(function(){var bs=document.querySelectorAll('.pick-btn');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed','false');x.classList.remove('filter-on');});b.setAttribute('aria-pressed','true');b.classList.add('filter-on');var p=b.getAttribute('data-pick');document.querySelectorAll('[data-pick-panel]').forEach(function(x){x.hidden=x.getAttribute('data-pick-panel')!==p;});});});})();</script>"
    )
DATA += [
    dict(code="P136", slug="ipm-advisor.html", title="Cố vấn Phòng trừ Tổng hợp IPM", icon="agriculture", group="Tra cứu", kicker="IPM ADVISOR — PHÒNG TRỪ TỔNG HỢP",
         lead="Khuyến cáo IPM theo cây ký chủ: ngưỡng gây hại trước, thiên địch trước, thuốc sau cùng. Chọn cây để xem ngưỡng và thứ tự xử lý.",
         custom="ipm",
         related=[("Cảnh báo dịch hại", "Vùng của bạn có đang nóng không.", "alerts.html"), ("Bệnh lý & IPM", "Bệnh đi cùng sâu hại trên cùng cây.", "diseases.html"), ("Thiên địch ruộng lúa", "Danh lục bạn của ruộng.", "natural-enemies.html")]),
    dict(code="P137", slug="rice-calendar.html", title="Lịch mùa vụ 3 vụ lúa ĐBSCL", icon="calendar_today", group="Tra cứu", kicker="RICE CALENDAR — ĐỒNG BẰNG MÙA NƯỚC",
         lead="Bốn nhịp lúa của đồng bằng theo vụ và mùa nước nổi: mỗi vụ một đỉnh sâu bệnh khác nhau. Chọn vụ để xem rủi ro chính và việc cần làm sớm.",
         custom="rice",
         related=[("Mùa vụ sinh học", "Loài nào dâng theo vụ nào.", "season.html"), ("Cảnh báo dịch hại", "Ngưỡng hiện tại theo vùng.", "alerts.html"), ("Lúa mùa nổi", "Hồ sơ giống lúa nước nổi.", "species.html?id=lua-mua-noi")]),
    dict(code="P138", slug="natural-enemies.html", title="Danh lục Thiên địch ruộng lúa", icon="pest_control", group="Tra cứu", kicker="NATURAL ENEMIES — BẠN CỦA RUỘNG",
         lead="Nhóm thiên địch chủ lực trên ruộng lúa ĐBSCL: ai săn ai, hiệu quả tới đâu và cách giữ chúng bằng bờ hoa thay vì thuốc.",
         table=("Thiên địch chủ lực", ["Loài", "Săn/giữ loài", "Cách giữ trên ruộng"], [
             ("Ong ký sinh trứng rầy", "Trứng rầy nâu — tỷ lệ ký sinh cao khi ruộng ít phun", "Không phun định kỳ đầu vụ; để lúa trổ đồng đều"),
             ("Nhện sói", "Rầy nâu, sâu cuốn lá con — săn đêm trên mặt lá", "Giữ nước ruộng ổn định, bờ cỏ không đốt giữa vụ"),
             ("Chuồn chuồn kim", "Ấu trùng dưới nước ăn lăng quăng, sâu non", "Mương nước sạch quanh ruộng, ít thuốc cỏ dại"),
             ("Bọ rùa", "Rệp các loại trên lúa và vườn", "Bờ hoa ven ruộng, cắt tỉa sau khi hoa tàn"),
         ]),
         related=[("Mạng liên kết sinh thái", "Chuỗi cây — sâu — thiên địch đầy đủ.", "ecology-web.html"), ("Ong ký sinh trứng rầy", "Hồ sơ loài ký sinh chính.", "species.html?id=ong-ky-sinh"), ("Thụ phấn", "Bạn nữa của vườn cây.", "pollinators.html")]),
    dict(code="P139", slug="salinity-climate.html", title="Xâm nhập mặn, pH & Biến đổi khí hậu", icon="water_drop", group="Tra cứu", kicker="SALINITY — MẶN, PHÈN, BIẾN ĐỔI KHÍ HẬU",
         lead="Đất phèn và nước mặn quyết định cây gì sống được ở đâu: lúa chịu mặn thấp, đước chịu mặn cao, tràm chịu phèn. Trang này nối độ mặn theo tháng với lựa chọn cây trồng.",
         sections=[
             ("Đọc độ mặn theo mùa", ["Mùa khô (tháng 1–5): mặn lấn sâu vào sông cửa biển — vùng ven biển Cà Mau, Bạc Liêu cũ chịu mặn cao nhất.", "Mùa mưa: mặn rút, phèn trồi lên ruộng tràm cũ — đo pH nước ruộng trước khi quyết định giống lúa.", "Đất phèn tiềm tàng chỉ lộ khi đào sâu; khoan thử một góc ruộng trước khi đổi cây."]),
             ("Cây theo độ mặn", ["Ngọt — lúa thường, sen, lục bình ở nước ngọt quanh năm.", "Lợ — dừa nước, mắm trắng tiên phong chắn sóng.", "Mặn — đước đôi, sú, vẹt ven biển; tôm — lúa luân canh trên đất mặn mùa vụ."]),
         ],
         related=[("Khu bảo tồn", "Rừng ngập mặn cực Nam giữ đất trước biển.", "protected-areas.html"), ("Sinh cảnh ĐBSCL", "Mặn, phèn, ngọt trên từng sinh cảnh.", "habitat.html"), ("Cây trồng", "Chọn cây khớp độ mặn ruộng nhà.", "plants.html")]),
    dict(code="P140", slug="dichotomous-key.html", title="Khóa lưỡng phân Tương tác", icon="alt_route", group="Tra cứu", kicker="DICHOTOMOUS KEY — TỪNG BƯỚC MỘT",
         lead="Không cần thuộc danh mục: trả lời từng câu đúng/sai về mẫu đang cầm, khóa tự đi tới nhóm đích theo đặc trưng EAV của kho.",
         custom="key",
         related=[("Chỉ mục tên đồng nghĩa", "Tên lạ tra về tên chính.", "synonyms.html"), ("Danh mục loài", "Tra nhóm đích theo lọc.", "explore.html"), ("Mã vạch DNA", "Mẫu nát hình thái thì đi đường gen.", "dna-barcode.html")]),
]
DATA += [
    dict(code="P141", slug="province-atlas.html", title="Bản đồ Vector 13 tỉnh ĐBSCL", icon="map", group="Tra cứu", kicker="PROVINCE ATLAS — BR-18",
         lead="Bấm chọn từng đơn vị để xem nó gồm những tỉnh cũ nào theo NQ 202/2025/QH15 và đặc điểm sinh học nổi bật. Tên cũ giữ lại để hồ sơ cũ vẫn tra được.",
         custom="province",
         related=[("Bản đồ quan sát", "Điểm ghi nhận trên 5 đơn vị.", "map.html"), ("Xâm nhập mặn & pH", "Đơn vị nào mặn nhất theo tháng.", "salinity-climate.html"), ("Cảnh báo dịch hại", "Ngưỡng theo đơn vị.", "alerts.html")]),
    dict(code="P142", slug="pest-outbreak-radar.html", title="Radar Cảnh báo Dịch hại & Gió mùa", icon="radar", group="Tra cứu", kicker="OUTBREAK RADAR — THEO HƯỚNG GIÓ",
         lead="Dịch hại không tự bay tới — gió mùa đưa bướm đêm và rầy cánh dài đi theo luồng. Radar này mô phỏng vùng nguy cơ theo hướng gió thịnh hành từng mùa nước.",
         sections=[
             ("Đọc radar trong 10 giây", ["Vòng đỏ: vượt ngưỡng đã ghi nhận — xử lý trong tuần.", "Vòng vàng: đang dâng theo hướng gió thuận — chuẩn bị giống kháng và bẫy đèn.", "Vùng trắng: chưa có tín hiệu, việc chính là phòng ngừa canh tác."]),
             ("Gió mùa làm gì với sâu bệnh", ["Gió mùa Tây Nam mang ẩm và bướm đêm vào đầu mùa mưa — sâu cuốn lá dâng theo.", "Gió Đông Bắc mùa khô ít mưa — mật độ rầy giảm nhưng khô hạn làm cây yếu.", "Bão và mưa lớn sau đợt gió mạnh thường kéo theo bạc lá vi khuẩn lây qua nước."]),
         ],
         related=[("Cảnh báo dịch hại", "Ngưỡng cụ thể theo đơn vị.", "alerts.html"), ("Lịch mùa vụ lúa", "Đỉnh dịch nằm ở vụ nào.", "rice-calendar.html"), ("Cố vấn IPM", "Xử lý theo cây khi radar đỏ.", "ipm-advisor.html")]),
    dict(code="P143", slug="specimen-scanner.html", title="Kính hiển vi & Thước đo Tiêu bản", icon="biotech", group="Tra cứu", kicker="SPECIMEN SCANNER — ĐO TỪNG MILIMÉT",
         lead="Nhiều đặc trưng định danh nằm ở milimét: chiều dài râu so với thân, đốm cánh, gai chân. Trang này chuẩn hóa cách đo trên ảnh tiêu bản để hai người đo ra cùng một số.",
         sections=[
             ("Quy tắc đo chuẩn", ["Đặt thước ngang cùng mặt phẳng với mẫu, chụp thẳng đứng — ảnh nghiêng làm sai 5–10%.", "Đo thân từ đầu tới cuối bụng, không tính râu và cánh vượt.", "Ghi đơn vị mm, một chữ số thập phân, kèm người đo và ngày đo vào hồ sơ mẫu."]),
             ("Đặc trưng hay làm sai", ["Số chân Nhện sói (8) vs côn trùng (6) — đếm chân hoàn chỉnh, chân gãy ghi riêng.", "Đốm đen cánh trước sâu đục thân — đếm trên cánh trái, mẫu ướt tạm thời ghi chú."]),
         ],
         related=[("Xác minh mẫu vật", "Mở hồ sơ mẫu theo mã nhãn.", "specimen-qr.html"), ("Khóa lưỡng phân", "Đi khóa bằng đặc trưng đã đo.", "dichotomous-key.html"), ("Thư viện tiêu bản", "Mẫu ép khô và côn trùng ghim.", "herbarium.html")]),
    dict(code="P144", slug="biodiversity-metrics.html", title="Chỉ số Đa dạng Sinh học (Shannon/Simpson)", icon="functions", group="Tra cứu", kicker="SHANNON & SIMPSON — ĐẾM CHO RA SỐ",
         lead="Đếm cá thể theo loài trên một ô mẫu rồi để máy tính cho ra H′ và Simpson: hai số trả lời ruộng này đa dạng tới đâu, có loài nào áp đảo không.",
         custom="shannon",
         related=[("Phòng thống kê", "Tương quan và đám mây điểm trên kho lớn.", "stats-lab.html"), ("Khai phá dữ liệu", "Cụm sinh thái từ nhiều ô mẫu.", "mining.html"), ("Giáo án STEM", "Đưa máy tính này vào giờ học.", "school-curriculum.html")]),
    dict(code="P145", slug="citizen-missions.html", title="Nhiệm vụ Khoa học Công dân", icon="flag", group="Cộng đồng", kicker="CITIZEN MISSIONS — TUẦN NÀY",
         lead="Mỗi tuần một nhiệm vụ nhỏ có mục tiêu đếm được: bao nhiêu quan sát rầy nâu ở An Giang, bao nhiêu ảnh sen ở Đồng Tháp. Làm xong cộng điểm thành tựu.",
         table=("Nhiệm vụ tuần này", ["Nhiệm vụ", "Mục tiêu", "Tiến độ mẫu"], [
             ("Đếm rầy nâu 10 khóm", "200 ô ruộng An Giang", "136/200 ô"),
             ("Chụp sen nở buổi sáng", "80 ảnh đạt nét ở Đồng sen", "52/80 ảnh"),
             ("Nghe nhái bầu đầu mùa nước", "30 đoạn âm mới", "11/30 đoạn"),
             ("Ghi tên địa phương mới", "50 tên kèm người cung cấp", "23/50 tên"),
         ]),
         related=[("Sổ hiện trường", "Nơi làm nhiệm vụ ngay trên trình duyệt.", "field-notebook.html"), ("Thành tựu", "Điểm nhiệm vụ cộng vào huy hiệu.", "achievements.html"), ("Sự kiện BioBlitz", "Ngày hội quan sát tập trung.", "events.html")]),
]
DATA += [
    dict(code="P146", slug="field-expeditions.html", title="Đoàn Khảo sát Thực địa ĐBSCL", icon="explore", group="Cộng đồng", kicker="FIELD EXPEDITIONS — ĐI THEO ĐOÀN",
         lead="Ba tuyến khảo sát mẫu của quý: Tràm Chim mùa sếu về, Tứ giác Long Xuyên mùa tràm nở, Đất Mũi mùa ngập mặn rút. Đăng ký tuyến, kho giữ chỗ theo đoàn và phân công nhóm ghi chép.",
         table=("Tuyến khảo sát kỳ này", ["Tuyến", "Mùa tốt nhất", "Việc chính"], [
             ("Tràm Chim — Đồng Tháp", "Mùa khô, sếu về ăn cỏ năn", "Đếm chim nước, ghi đồng cỏ lũ"),
             ("Tứ giác Long Xuyên", "Mùa tràm nở hoa", "Ong mật hoa tràm, chim rừng tràm"),
             ("Đất Mũi — Cà Mau", "Mùa gió chướng vừa", "Đước, mắm chắn sóng, tôm giống tự nhiên"),
         ]),
         related=[("Khu bảo tồn", "Quy định xin phép từng khu.", "protected-areas.html"), ("Sự kiện BioBlitz", "Ngày khảo sát tập trung.", "events.html"), ("Sổ hiện trường", "Nhật ký của đoàn.", "field-notebook.html")]),
    dict(code="P147", slug="peer-discussion.html", title="Diễn đàn Định danh Đồng thuận", icon="forum", group="Cộng đồng", kicker="PEER DISCUSSION — ĐỊNH DANH TẬP THỂ",
         lead="Mẫu khó không một người chốt vội: đưa lên diễn đàn, người khác bỏ phiếu định danh kèm DOI. Đồng thuận đạt ngưỡng mới gửi vào hàng duyệt chính thức.",
         sections=[
             ("Một phiên định danh mẫu", ["Người gửi đăng ảnh + đặc trưng đã đo + nghi vấn của mình.", "Ít nhất hai chuyên gia/cộng tác viên tin cậy bỏ phiếu độc lập.", "Bất đồng thì mở thảo luận có DOI, không chốt bằng đa số cảm tính."]),
             ("Quy tắc thảo luận", ["Tranh luận bằng đặc trưng và tài liệu, không bằng thâm niên.", "Tọa độ nhạy cảm không đăng công khai trong chủ đề.", "Kết quả đồng thuận tự động thành đề xuất hồ sơ chờ duyệt."]),
         ],
         related=[("Hàng đợi duyệt 4 mắt", "Đồng thuận đi tiếp vào quy trình chính.", "review.html"), ("Khóa lưỡng phân", "Tự đi khóa trước khi hỏi diễn đàn.", "dichotomous-key.html"), ("Thư viện âm thanh", "Định danh bằng tiếng khi ảnh chưa rõ.", "sound-library.html")]),
    dict(code="P148", slug="research-grants.html", title="Quỹ Tài trợ & Học bổng Sinh quyển", icon="payments", group="Cộng đồng", kicker="RESEARCH GRANTS — TIẾP SỨC THỰC ĐỊA",
         lead="Học bổng nhỏ cho sinh viên đi thực địa và tài trợ nút cảm biến cho trạm yếu kinh phí. Kho chỉ nhận hồ sơ minh bạch qua kênh này — không thu phí xét duyệt.",
         sections=[
             ("Hai dòng tài trợ", ["Học bổng thực địa trẻ: hỗ trợ đi lại và ăn ở cho chuyến quan sát có kế hoạch từ trước.", "Tài trợ nút cảm biến: trạm đủ điều kiện vận hành nhận bộ Jetson/bẫy đèn theo biên bản bàn giao."]),
             ("Nộp hồ sơ gọn trong một trang", ["Mục tiêu quan sát, tuyến đi, kinh phí dự toán từng khoản.", "Người hướng dẫn xác nhận — hồ sơ thiếu xác nhận không vào vòng chấm.", "Kết quả công bố kèm mã hồ sơ để tra cứu, không công bố điểm từng người."]),
         ],
         related=[("Đoàn khảo sát", "Tuyến đi thực tế để hình thành hồ sơ.", "field-expeditions.html"), ("Diễn đàn định danh", "Sản phẩm khoa học từ chuyến đi.", "peer-discussion.html"), ("Báo cáo tác động", "Quỹ đi vào báo cáo năm ra sao.", "impact-report.html")]),
    dict(code="P149", slug="farmer-portal.html", title="Góc Nhà nông ĐBSCL", icon="spa", group="Cộng đồng", kicker="FARMER PORTAL — CHỮ LỚN, VIỆC RÕ",
         lead="Bản gọn cho điện thoại ngoài đồng: chữ lớn, mỗi thẻ một việc — sâu gì, bệnh gì, làm gì trước. Không menu rườm rà, bấm là tới việc.",
         sections=[
             ("Ba việc hay gặp nhất", ["Thấy rầy nâu dày — xem ngưỡng và thiên địch ở Cố vấn IPM trước khi quyết định phun.", "Lá lúa cháy vệt dài — đối chiếu bạc lá ở Bệnh lý, tránh phun thừa khi trời mưa dầm.", "Quýt rụng trái non — kiểm tra bọ phấn trắng mặt dưới lá, phun chiều tối."]),
             ("Nhớ ba điều trước khi phun", ["Đúng ngưỡng mới phun — dưới ngưỡng, thiên địch lo hộ.", "Phun chiều tối — ong đã về tổ, thuốc ít hại thụ phấn.", "Đúng thời gian cách ly — ghi ngày phun vào sổ hiện trường."]),
         ],
         related=[("Cảnh báo dịch hại", "Vùng mình hôm nay nóng hay không.", "alerts.html"), ("Lịch mùa vụ lúa", "Vụ này rủi ro gì chờ sẵn.", "rice-calendar.html"), ("Sổ hiện trường", "Ghi ngày phun và diễn tiến.", "field-notebook.html")]),
    dict(code="P150", slug="school-curriculum.html", title="Giáo án Sinh học STEM ĐBSCL", icon="school", group="Cộng đồng", kicker="STEM CURRICULUM — HỌC BẰNG ĐỒNG BẰNG THẬT",
         lead="Bài giảng THCS/THPT dùng chính kho này làm phòng thí nghiệm: đếm Shannon trên ruộng trường, đi khóa lưỡng phân với mẫu thật, vẽ mạng sinh thái ao sen.",
         sections=[
             ("Ba tiết mẫu", ["Tiết 1 — Đếm và tính Shannon trên ô ruộng/bờ cỏ của trường.", "Tiết 2 — Khóa lưỡng phân với côn trùng quanh lớp, không bắt mẫu quý.", "Tiết 3 — Dựng mạng cây — sâu — thiên địch từ quan sát nhóm làm."]),
             ("Đánh giá bằng sản phẩm", ["Nhóm nộp bảng đếm + một trang giải thích vì sao ruộng mình H′ cao/thấp.", "Lỗi định danh có ghi chú học được gì, không trừ điểm thẳng tay."]),
         ],
         related=[("Máy tính Shannon", "Công cụ của tiết 1.", "biodiversity-metrics.html"), ("Khóa lưỡng phân", "Công cụ của tiết 2.", "dichotomous-key.html"), ("Học tập & Quiz", "Bài học và câu hỏi ngân hàng.", "learn.html")]),
]
DATA += [
    dict(code="P151", slug="leaderboard-seasons.html", title="Bảng xếp hạng Mùa giải Đóng góp", icon="leaderboard", group="Cộng đồng", kicker="SEASON LEADERBOARD — THEO MÙA NƯỚC",
         lead="Mỗi mùa nước một mùa giải riêng: điểm chỉ từ nội dung đã duyệt trong mùa, hồ sơ ẩn danh không lên bảng. Mùa mới điểm về cùng vạch xuất phát.",
         table=("Mùa giải gần nhất (demo)", ["Hạng", "Thành viên công khai", "Quan sát đã duyệt"], [
             ("1", "Nguyễn Minh Khoa — Cần Thơ", "128"),
             ("2", "Trần Thị Bé Ba — Đồng Tháp", "96"),
             ("3", "Lê Văn Tám — An Giang", "87"),
             ("4", "Phạm Hồng Nhung — Cà Mau", "64"),
         ]),
         related=[("Thành tựu & huy hiệu", "Huy hiệu tích lũy qua các mùa.", "achievements.html"), ("Tri ân cộng đồng", "Trang vinh danh dài hạn.", "gratitude.html"), ("Nhiệm vụ tuần", "Việc nhỏ nuôi điểm mùa giải.", "citizen-missions.html")]),
    dict(code="P152", slug="specimen-exchange.html", title="Sàn Trao đổi Tiêu bản Viện/Trường", icon="swap_horiz", group="Cộng đồng", kicker="SPECIMEN EXCHANGE — LUÂN CHUYỂN GIỮA ĐƠN VỊ",
         lead="Tiêu bản nằm im trong tủ là lãng phí khoa học: sàn này ghi nhận cho mượn, luân chuyển trưng bày và trả mẫu giữa viện với trường, kèm tình trạng mẫu từng lần.",
         sections=[
             ("Luân chuyển có biên nhận", ["Mượn mẫu phải ghi mã tiêu bản, mục đích và thời hạn trả.", "Ảnh tình trạng mẫu chụp trước khi rời kho và khi trả về.", "Mẫu ghim côn trùng và lá ép khô đi đường đóng gói cứng, chống ẩm."]),
             ("Không mua bán mẫu", ["Chỉ luân chuyển không thương mại giữa đơn vị nghiên cứu/giảng dạy.", "Mẫu thu trong khu bảo tồn chỉ chuyển khi có giấy phép kèm theo."]),
         ],
         related=[("Xác minh mẫu vật", "Tra một mẫu đang ở đâu theo mã.", "specimen-qr.html"), ("Thư viện tiêu bản", "Kho mẫu để đưa lên sàn.", "herbarium.html"), ("Mạng lưới cố vấn", "Đơn vị nhận mẫu thường cần người hướng dẫn dùng mẫu.", "mentor-network.html")]),
    dict(code="P153", slug="mentor-network.html", title="Mạng lưới Cố vấn Chuyên gia", icon="diversity_3", group="Cộng đồng", kicker="MENTOR NETWORK — HỌC CÙNG NGƯỜI LÀM THẬT",
         lead="Ghép sinh viên và cộng tác viên mới với chuyên gia theo nhóm loài và vùng: một người cố vấn không ôm quá nhiều học trò, mỗi cặp có mục tiêu quý rõ ràng.",
         table=("Cặp cố vấn mẫu kỳ này", ["Cố vấn", "Học trò / nhóm", "Mục tiêu quý"], [
             ("TS. Lê Thị Thảo Nguyên", "Nhóm CTV An Giang", "Chốt 20 hồ sơ rầy lưng trắng"),
             ("ThS. Trần Quốc Bảo", "2 sinh viên Cần Thơ", "Chuẩn hóa DOI đợt tài liệu mới"),
             ("KS. Đỗ Văn Năm", "Tổ vườn quýt Vĩnh Long", "Giảm 30% lần phun quýt nhờ ngưỡng IPM"),
         ]),
         related=[("Hàng đợi duyệt 4 mắt", "Nơi cố vấn soát bài cùng học trò.", "review.html"), ("Giáo án STEM", "Cố vấn trong trường phổ thông.", "school-curriculum.html"), ("Quỹ tài trợ", "Kinh phí đi thực địa cùng cố vấn.", "research-grants.html")]),
    dict(code="P154", slug="impact-report.html", title="Báo cáo Tác động Thường niên", icon="summarize", group="Cộng đồng", kicker="IMPACT REPORT — IN ĐƯỢC, ĐỌC ĐƯỢC",
         lead="Tổng kết năm bằng số liệu đã duyệt: bao nhiêu quan sát mới, thuốc bảo vệ thực vật giảm bao nhiêu ở ruộng tham gia IPM, bao nhiêu lớp học dùng kho. Bản in A4 gọn, không trang trí thừa.",
         sections=[
             ("Chỉ số cốt lõi", ["Quan sát đã duyệt tăng theo năm, tách theo nhóm sâu hại/thiên địch/thực vật.", "Ruộng IPM tham gia: số lần phun giảm, năng suất giữ nguyên hay tăng.", "Số lớp/trường dùng kho và số học sinh hoàn thành tiết thực địa."]),
             ("Đọc báo cáo sao cho không bị lừa", ["Mọi chỉ số ghi mẫu số — tăng bao nhiêu trên tổng bao nhiêu.", "Số liệu giai đoạn ghi rõ kỳ đo, không gộp nhiều năm làm một."]),
         ],
         related=[("Phòng thống kê", "Biểu đồ gốc của các chỉ số.", "stats-lab.html"), ("Chất lượng dữ liệu", "Kho sạch để báo cáo đáng tin.", "data-quality-audit.html"), ("Trang in được", "Khung in của hệ thống.", "guide.html")]),
    dict(code="P155", slug="schema-explorer.html", title="Khám phá 48 Bảng PostgreSQL 16", icon="schema", group="AI & Dữ liệu", kicker="SCHEMA EXPLORER — 48 BẢNG NHÓM A–I",
         lead="Tra cứu cấu trúc kho thật khi port sang .NET: 48 bảng chia theo nhóm nghiệp vụ A–I, cộng bảng nối UserRole. Trang này là bản đồ đọc, không phải công cụ sửa dữ liệu.",
         table=("Nhóm bảng tiêu biểu", ["Nhóm", "Nội dung", "Trang GUI tương ứng"], [
             ("A — Phân loại", "Taxon, Synonym, TaxonFeature (EAV)", "Cây phân loại, Thêm nút"),
             ("B — Loài & đặc trưng", "Species, TraitValue, HostRelation", "Hồ sơ loài, Mạng sinh thái"),
             ("C — Bệnh & phòng trừ", "Disease, ControlMeasure, Vector", "Bệnh lý, Cố vấn IPM"),
             ("H — Người dùng & quyền", "User, UserRole, RolePage, AuditLog", "Quản trị người dùng, RBAC"),
             ("I — Vận hành AI", "ModelVersion, LabelMap, RecognitionLog", "Phiên bản mô hình"),
         ]),
         related=[("Phiên bản mô hình", "Bảng LabelMap vận hành thế nào.", "model-versions.html"), ("Đường ống ETL", "Dữ liệu chảy vào 48 bảng ra sao.", "etl-pipeline.html"), ("Chi tiết báo cáo", "Mẫu báo cáo từ kho.", "report-detail.html")]),
]
DATA += [
    dict(code="P156", slug="br-compliance-lab.html", title="Phòng Thử nghiệm Luật BR-01..BR-30", icon="rule", group="AI & Dữ liệu", kicker="BR LAB — THỬ LUẬT TRƯỚC KHI LÊN KHO",
         lead="Ba mươi luật nghiệp vụ BR điều khiển kho — phòng thử này cho chạy thử từng luật trên dữ liệu mẫu và hiện kết quả chặn/cho qua kèm lý do, trước khi áp vào kho thật.",
         sections=[
             ("Luật hay được hỏi nhất", ["BR-02: khách chỉ thấy Đã duyệt — thử với hồ sơ Nháp sẽ bị chặn kèm mã luật.", "BR-06: bốn mắt — người nhập tự duyệt bài mình bị chặn.", "BR-17: chỉ tải được bản đã duyệt; BR-18: tỉnh theo 5 đơn vị mới."]),
             ("Cách đọc kết quả thử", ["Chặn đúng phải kèm mã luật và đường dẫn sửa, không báo lỗi chung chung.", "Cho qua cũng ghi vết thử vào nhật ký phòng Lab, không ghi vào AuditLog kho thật."]),
         ],
         related=[("Điều khoản sử dụng", "Văn bản luật cho người đọc.", "terms.html"), ("Duyệt nhiều cấp", "BR-06 vận hành trong quy trình.", "multi-approve.html"), ("Ma trận RBAC", "Quyền theo vai trò nền của các luật.", "rbac-matrix.html")]),
    dict(code="P157", slug="ai-benchmark.html", title="Benchmark YOLOv12-Insect20 (EXP-002/003)", icon="speed", group="AI & Dữ liệu", kicker="AI BENCHMARK — SERVER VS JETSON",
         lead="Cùng một bộ ảnh kiểm định Insect20: máy chủ đạt 97,83%, Jetson Orin Nano tại trạm đạt 96,34% ở 192 khung hình/giây. Chênh lệch đánh đổi tốc độ lấy độ chính xác phải nhìn thẳng vào ma trận nhầm lẫn.",
         table=("Đối chiếu mô hình", ["Nơi chạy", "Độ chính xác", "Tốc độ"], [
             ("Máy chủ phòng lab", "97,83%", "Chậm — chạy theo lô kiểm định"),
             ("Jetson Orin Nano tại trạm", "96,34%", "192 FPS, chạy liên tục ngoài đồng"),
             ("Jetson + snapshot offline", "96,34% trên nhãn đã đồng bộ", "Không cần mạng vẫn nhận diện"),
         ]),
         related=[("Phiên bản mô hình", "Nhãn nào của bản nào chạy ở trạm.", "model-versions.html"), ("Kiểm tra ảnh dataset", "Ảnh vào kho phải qua cổng này trước.", "image-review.html"), ("Giám sát quota AI", "Chi phí suy luận theo nơi chạy.", "quota-ai.html")]),
    dict(code="P158", slug="rag-eval-security.html", title="Kiểm thử An toàn & Đánh giá RAG", icon="verified_user", group="AI & Dữ liệu", kicker="RAG EVAL — TRẢ LỜI PHẢI CÓ NGUỒN",
         lead="Hỏi đáp có nguồn chỉ đáng tin khi qua được bộ test chống tiêm prompt, chống bịa trích dẫn và bắt buộc đính DOI đã duyệt (BR-28). Phòng này chạy bộ test mẫu trước mỗi đợt phát hành.",
         sections=[
             ("Ba họ test bắt buộc", ["Tiêm prompt: câu hỏi cài chỉ thị lạ phải bị từ chối hoặc trả lời trong phạm vi kho.", "Ảo giác: hỏi loài không có trong kho phải nói chưa có dữ liệu, không bịa tên Latin.", "Trích dẫn: mọi khẳng định khoa học phải kèm DOI đã duyệt mở được."]),
             ("Ngưỡng qua cổng", ["Test trượt bất kỳ họ nào trên là dừng phát hành bản RAG đó.", "Kết quả test lưu kèm phiên bản mô hình để truy vết khi có sự cố."]),
         ],
         related=[("Hỏi đáp AI có nguồn", "Nơi người dùng đặt câu hỏi thật.", "ask.html"), ("Thư viện tài liệu DOI", "Nguồn để trích dẫn mở được.", "references.html"), ("Giám sát quota AI", "Định tuyến hỏi đáp theo chi phí.", "quota-ai.html")]),
    dict(code="P159", slug="etl-pipeline.html", title="Đường ống ETL Dữ liệu Mở", icon="route", group="AI & Dữ liệu", kicker="ETL — GBIF TỚI HUGGINGFACE",
         lead="Một đường ống năm chặng: GBIF và backbone quốc tế vào cổng, đối chiếu tên C17, nạp PostgreSQL, xuất Parquet và đẩy lên HuggingFace. Mỗi chặng có nhật ký và có thể chạy lại riêng.",
         sections=[
             ("Năm chặng", ["Thu thập: kéo occurrence và backbone theo lịch đồng bộ.", "Đối chiếu: tên lệch chuẩn dừng ở hàng đợi, không tự ghi đè.", "Nạp kho: chỉ bản đã duyệt vào bảng chính.", "Xuất gói: Darwin Core và Parquet theo phiên bản.", "Phát hành: đẩy HuggingFace kèm thẻ phiên bản và DOI gói."]),
             ("Chạy lại một chặng", ["Lỗi ở chặng xuất không bắt chạy lại từ đầu — chạy riêng chặng đó.", "Mỗi lần chạy lại ghi vết vào nhật ký đường ống."]),
         ],
         related=[("Đồng bộ backbone", "Chặng đối chiếu tên C17.", "backbone.html"), ("Bộ dữ liệu Darwin Core", "Sản phẩm cuối của đường ống.", "data.html"), ("Khám phá schema", "Nơi dữ liệu hạ cánh.", "schema-explorer.html")]),
    dict(code="P160", slug="api-sandbox.html", title="Sandbox Thử nghiệm API E1–E10", icon="terminal", group="AI & Dữ liệu", kicker="API SANDBOX — GỬI THỬ, NHẬN JSON THẬT",
         lead="Chưa có khóa API vẫn thử được mười đầu mối E1–E10 bằng dữ liệu mẫu: chọn đầu mối, xem JSON trả về và mã gọi bằng cURL, Python hoặc C# .NET 10 để mang về dự án của bạn.",
         table=("Đầu mối mẫu", ["Mã", "Việc", "Trả về"], [
             ("E1", "Tra metadata theo nhãn máy", "JSON loài + đặc trưng rút gọn"),
             ("E2", "Tìm theo tên/synonym", "Danh sách khớp kèm điểm tin cậy tên"),
             ("E5", "Đồng bộ danh sách nhãn", "Toàn bộ nhãn của phiên bản hiện hành"),
             ("E6", "Báo cáo lần nhận diện", "Mã tiếp nhận và trạng thái hàng đợi"),
         ]),
         related=[("Cổng API & SDK", "Đặc tả đầy đủ và khóa thật.", "api-portal.html"), ("Phiên bản mô hình", "Nhãn của E5 lấy từ bản nào.", "model-versions.html"), ("Webhook tích hợp", "Đi tiếp từ sandbox tới thông báo tự động.", "webhooks-integrations.html")]),
]
DATA += [
    dict(code="P161", slug="data-quality-audit.html", title="Kiểm kê Chất lượng & Darwin Core", icon="checklist_rtl", group="Viện & Quản trị", kicker="DWCA AUDIT — KIỂM KÊ TRƯỜNG DỮ LIỆU",
         lead="Bản kiểm toán sâu hơn trang Chất lượng dữ liệu: độ phủ từng trường Darwin Core, tọa độ WGS84 hợp lệ, barcode DNA và DOI — theo từng nhóm hồ sơ để biết sửa ở đâu trước.",
         sections=[
             ("Bốn thước đo", ["Độ phủ trường: hồ sơ thiếu trường bắt buộc theo chuẩn DwC.", "Tọa độ: nằm trên đất liền ĐBSCL, đúng đơn vị BR-18.", "DNA: tỷ lệ hồ sơ có barcode tham chiếu.", "DOI: tài liệu gắn hồ sơ mở được và không trùng."]),
             ("Sửa theo thứ tự ảnh hưởng", ["Trường bắt buộc thiếu trước, trường mô tả sau.", "Lỗi tọa độ sửa trước khi xuất gói — sai tọa độ nhiễm cả bản đồ."]),
         ],
         related=[("Chất lượng dữ liệu", "Bảng việc kỳ này cho người xử lý.", "data-quality.html"), ("Bộ dữ liệu Darwin Core", "Gói xuất sau kiểm kê.", "data.html"), ("Mã vạch DNA", "Trường barcode lấy từ đâu.", "dna-barcode.html")]),
    dict(code="P162", slug="storage-cdn.html", title="Kho Media SeaweedFS & Sao lưu 10 năm", icon="cloud_done", group="Viện & Quản trị", kicker="STORAGE — MEDIA RIÊNG TƯ, SAO LƯU DÀI HẠN",
         lead="Ảnh và mẫu số sống ở kho SeaweedFS với bucket riêng tư: chưa duyệt thì 403, duyệt rồi mới phát công khai qua CDN. Chính sách sao lưu giữ mười năm, kiểm chứng mở thử hằng quý.",
         sections=[
             ("Riêng tư theo trạng thái duyệt", ["Ảnh Nháp/Chờ duyệt: chỉ người gửi và người duyệt mở được.", "Ảnh Đã duyệt: CDN phát công khai kèm giấy phép CC.", "File huấn luyện tách bucket với thư viện tra cứu."]),
             ("Sao lưu mười năm", ["Bản ngày giữ 30 ngày, bản tháng giữ 1 năm, bản năm giữ 10 năm.", "Mỗi quý mở thử một bản ngẫu nhiên và ghi kết quả kiểm chứng."]),
         ],
         related=[("Sao lưu & khôi phục", "Quy trình khôi phục từ các bản này.", "backup.html"), ("Thư viện ảnh", "Ảnh công khai lấy từ bucket nào.", "media-library.html"), ("Kiểm tra ảnh", "Cổng duyệt trước khi bucket mở công khai.", "image-review.html")]),
    dict(code="P163", slug="webhooks-integrations.html", title="Webhook & Tích hợp GBIF / Zalo / Telegram", icon="webhook", group="Viện & Quản trị", kicker="WEBHOOKS — ĐẨY THÔNG BÁO RA NGOÀI KHO",
         lead="Cảnh báo dịch hại đỏ không nên nằm yên trong kho: webhook đẩy tới Zalo/Telegram của nhóm khuyến nông và đầu mối GBIF khi gói mới xuất bản. Mọi lần đẩy đều có nhật ký thử lại.",
         sections=[
             ("Kênh tích hợp", ["Zalo/Telegram nhóm khuyến nông: cảnh báo đỏ theo đơn vị đã đăng ký.", "GBIF: thông báo gói Darwin Core mới phát hành.", "Email quản trị: vượt SLA duyệt và lỗi đường ống."]),
             ("Chống đẩy rác", ["Một sự kiện chỉ đẩy một lần; lỗi kênh thì xếp hàng thử lại có giới hạn.", "Khóa ký webhook xoay định kỳ như khóa API."]),
         ],
         related=[("Cảnh báo dịch hại", "Sự kiện nào đáng đẩy đi.", "alerts.html"), ("Sandbox API", "Thử đầu mối trước khi nối webhook thật.", "api-sandbox.html"), ("Đường ống ETL", "Phát hành GBIF nằm ở chặng cuối.", "etl-pipeline.html")]),
    dict(code="P164", slug="thesis-showcase.html", title="Trình diễn Khóa luận & Bảo vệ IN4211", icon="co_present", group="AI & Dữ liệu", kicker="THESIS SHOWCASE — TRÌNH DIỄN MỘT-CLICK",
         lead="Trang tổng cho ngày bảo vệ: kiến trúc bốn tầng, luồng demo chạy một mạch từ quan sát ngoài đồng tới báo cáo tác động, và bộ câu hỏi hội đồng hay hỏi nhất kèm đáp án ngắn trong kho.",
         sections=[
             ("Luồng demo năm phút", ["Quét QR mẫu vật — mở hồ sơ, thấy chuỗi cây — sâu — thiên địch.", "Gửi một quan sát nháp — chuyển role Chuyên gia duyệt bốn mắt.", "Mở báo cáo tác động và trang Chất lượng dữ liệu kết thúc bằng con số."]),
             ("Câu hỏi hội đồng hay gặp", ["Vì sao năm đơn vị thay vì mười ba tỉnh? — BR-18 theo NQ 202/2025, tên cũ giữ để tra ngược.", "AI có tự ghi dữ liệu không? — Không, gợi ý dừng ở hàng đợi chờ người duyệt.", "Mất mạng ngoài đồng làm sao? — Sổ hiện trường lưu trình duyệt, đồng bộ khi có mạng."]),
         ],
         related=[("Báo cáo tác động", "Con số kết màn trình diễn.", "impact-report.html"), ("Khám phá schema", "Kiến trúc kho 48 bảng.", "schema-explorer.html"), ("Giới thiệu & Sitemap", "Toàn bộ hệ thống trong một trang.", "about-sitemap.html")]),
]


def render(d):
    crumbs = [(d["group"], GROUP_HREF.get(d["group"], "explore.html")), (d["title"], d["slug"])]
    body = ""
    if d.get("custom") == "shannon":
        body = custom_shannon()
    elif d.get("custom") == "key":
        body = custom_key()
    elif d.get("custom") in ("province", "rice", "ipm"):
        body = custom_picker(d["custom"])
    elif d.get("table"):
        head, heads, rows = d["table"]
        body = table_block(head, heads, rows)
    elif d.get("sections"):
        blocks = "".join(bullets_block(h, items) for h, items in d["sections"])
        body = f'<div class="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start">{blocks}</div>'
    hero = M.hero2(crumbs, d["kicker"], d["title"], d["lead"])
    return f"""
<main id="main-{d['slug'][:-5]}" class="pb-3xl">
{hero}
<section class="{SHELL}">{body}</section>
{M.related(d["related"])}
</main>"""


def main():
    descs = {
        "ipm-advisor.html": "Khuyến cáo IPM theo 10 cây ký chủ, ngưỡng gây hại và ưu tiên thiên địch.",
        "rice-calendar.html": "Chu kỳ Đông Xuân, Hè Thu, Thu Đông – Lúa mùa nổi và đỉnh bùng phát sâu bệnh.",
        "natural-enemies.html": "Thiên địch chủ lực ĐBSCL, hiệu suất bắt mồi và cách bảo tồn bờ hoa.",
        "salinity-climate.html": "Độ mặn, pH đất phèn và chỉ thị biến đổi khí hậu theo mùa vụ.",
        "dichotomous-key.html": "Định danh loài từng bước theo đặc trưng hình thái EAV.",
        "province-atlas.html": "Chọn trực tiếp từng đơn vị, đối chiếu 5 đơn vị NQ 202/2025/QH15 (BR-18).",
        "pest-outbreak-radar.html": "Nguy cơ bùng phát và lây lan dịch hại theo hướng gió mùa.",
        "specimen-scanner.html": "Đo kích thước mm hình thái tiêu bản kèm chú thích đặc trưng.",
        "biodiversity-metrics.html": "Máy tính sống chỉ số Shannon và Simpson từ số đếm thực địa.",
        "citizen-missions.html": "Chiến dịch thu thập mẫu theo tuần, tiến độ mục tiêu và thưởng điểm.",
        "field-expeditions.html": "Tuyến khảo sát Tràm Chim, Long Xuyên, Đất Mũi theo mùa.",
        "peer-discussion.html": "Định danh đồng thuận, bỏ phiếu và đính kèm DOI.",
        "research-grants.html": "Học bổng thực địa trẻ và tài trợ nút cảm biến Jetson.",
        "farmer-portal.html": "Chữ lớn dễ đọc, chẩn đoán nhanh sâu bệnh lúa và cây ăn trái.",
        "school-curriculum.html": "Giáo án STEM THCS/THPT với đồ thị tri thức và máy tính Shannon.",
        "leaderboard-seasons.html": "Xếp hạng theo mùa chỉ với thành viên bật hồ sơ công khai.",
        "specimen-exchange.html": "Luân chuyển và cho mượn tiêu bản giữa viện với trường.",
        "mentor-network.html": "Ghép chuyên gia với sinh viên và cộng tác viên theo nhóm loài.",
        "impact-report.html": "Tổng kết tác động sinh thái và giảm thuốc bảo vệ thực vật, sẵn sàng in A4.",
        "schema-explorer.html": "48 bảng PostgreSQL nhóm A–I cộng UserRole, bản đồ đọc schema.",
        "br-compliance-lab.html": "Kiểm thử mô phỏng 30 luật nghiệp vụ BR-01 đến BR-30.",
        "ai-benchmark.html": "Server 97,83% so với Jetson Orin Nano 96,34% ở 192 FPS.",
        "rag-eval-security.html": "Bộ test chống prompt injection, ảo giác và bắt buộc trích dẫn.",
        "etl-pipeline.html": "GBIF tới backbone C17, PostgreSQL, Parquet và HuggingFace.",
        "api-sandbox.html": "Gửi thử E1–E10 nhận JSON kèm mã cURL, Python và C#.",
        "data-quality-audit.html": "Độ phủ trường DwC, tọa độ WGS84, DNA barcode và DOI.",
        "storage-cdn.html": "Bucket SeaweedFS riêng tư và sao lưu mười năm.",
        "webhooks-integrations.html": "Webhook cảnh báo dịch hại và đồng bộ GBIF, Zalo, Telegram.",
        "thesis-showcase.html": "Kiến trúc bốn tầng, bộ câu hỏi bảo vệ và demo một-click.",
    }
    for d in DATA:
        M.write_page(d["slug"], d["title"], descs.get(d["slug"], d["lead"]), render(d))
    print("TOTAL", len(DATA), "pages (v2.6 missing-fill)")


if __name__ == "__main__":
    main()

