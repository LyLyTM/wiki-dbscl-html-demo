"""Main content for P114–P119. Scripts enhance the forms and linked data views."""


def page(title, lead, back, back_title, content):
    return f"""
<div class="rp-page">
  <a href="{back}.html" class="next-kicker no-print">← {back_title}</a>
  <h1>{title}</h1>
  <p class="next-lead">{lead}</p>
  {content}
  <p id="rp-status" role="status"></p>
</div>"""


def menu(label, key, values):
    options = ''.join(f'<option value="{value}">{title}</option>' for value, title in values)
    return f'<label>{label}<select class="ds-select" id="rp-{key}">{options}</select></label>'


def button(label, key, secondary=False, extra=''):
    style = ' ds-btn-secondary' if secondary else ''
    return f'<button type="button" id="rp-{key}" class="ds-btn{style}" {extra}>{label}</button>'


def link(title, slug):
    return f'<a class="ds-btn ds-btn-secondary" href="{slug}.html">{title}</a>'


def output():
    return '<div id="rp-results" aria-live="polite"></div>'


periods = [('month', 'Hằng tháng'), ('week', 'Hằng tuần'), ('quarter', 'Hằng quý')]
versions = [('v2.4.1', 'v2.4.1 · Mới nhất'), ('v2.4.0', 'v2.4.0'), ('v2.3.8', 'v2.3.8')]

PAGES = {
    'import-data': page('Nhập bảng quan sát',
        'Ghép cột, kiểm tra dữ liệu rồi lưu những dòng hợp lệ vào bản nháp trên thiết bị.',
        'import-history', 'Lịch sử nhập', f"""
        <div class="rp-split">
          <section class="rp-drop" id="rp-drop">
            <span class="material-symbols-outlined" aria-hidden="true">upload_file</span>
            <h2>Thả bảng tính vào đây</h2>
            <p>CSV hoặc TSV mã hóa UTF-8, tối đa 1 MB và 1.000 dòng. Với Excel, hãy lưu thành CSV UTF-8.</p>
            <label class="ds-btn ds-btn-secondary rp-file-label">Chọn tệp từ thiết bị
              <input type="file" accept=".csv,.tsv" id="rp-file">
            </label>
          </section>
          <section class="rp-note">
            <h2>Thử với dữ liệu mẫu</h2>
            <p>Bảng có tên khoa học, tỉnh và ngày ghi nhận theo dạng năm-tháng-ngày. Một dòng thiếu tỉnh để bạn thử bước kiểm tra.</p>
            <div class="next-row">{button('Dùng bảng mẫu', 'sample')}{button('Tải mẫu CSV', 'template', True)}</div>
          </section>
        </div>
        <p role="alert" id="rp-file-error"></p>
        <section id="rp-review" hidden>
          <h2 id="rp-filename"></h2>
          <div id="rp-map" class="next-grid"></div>
          {output()}
          <div class="next-row">{button('Lưu dòng hợp lệ', 'commit')}{button('Bỏ bảng', 'clear', True)}</div>
        </section>"""),

    'import-history': page('Lịch sử nhập',
        'Xem lại 10 lô gần nhất trên thiết bị. Bản nháp vẫn tách biệt với dữ liệu công khai.',
        'data', 'Kho dữ liệu', f"""
        <div class="rp-tools">
          <label>Tìm theo tên tệp<input class="ds-input" id="rp-search" type="search" placeholder="Tên tệp CSV hoặc TSV"></label>
          {menu('Kết quả', 'quality', [('', 'Tất cả'), ('ok', 'Đủ dữ liệu'), ('errors', 'Có dòng lỗi')])}
          <a class="ds-btn" href="import-data.html">Nhập bảng mới</a>
        </div>{output()}"""),

    'dataset-detail': page('Quan sát vùng châu thổ',
        'Ấn bản Darwin Core của Biosphere Wiki ĐBSCL. Bản xem thử chỉ chứa quan sát mẫu đã duyệt và địa danh cấp tỉnh.',
        'data', 'Kho dữ liệu', f"""
        <div class="rp-tools">
          {menu('Phiên bản', 'version', versions)}
          {menu('Giấy phép bản ghi', 'license', [('', 'Tất cả giấy phép')])}
          {button('Tải mẫu CSV', 'download', False, 'data-rbac-func="F_EXPORT_DWC"')}
          {button('Tải mô tả JSON', 'manifest', True)}
        </div>{output()}
        <div class="next-row">{link('Tùy chỉnh bộ dữ liệu', 'dataset-builder')}{link('Xem quan sát', 'observations')}</div>"""),

    'api-logs': page('Nhật ký gọi API',
        'Theo dõi thời gian phản hồi và các lượt gọi cần chú ý. Dữ liệu mô phỏng trong 24 giờ gần nhất.',
        'api-portal', 'Cổng API', f"""
        <div class="rp-tools">
          {menu('Ứng dụng', 'app', [('', 'Tất cả ứng dụng'), ('Atlas', 'Atlas'), ('Jetson', 'Jetson'), ('Sổ tay', 'Sổ tay')])}
          {menu('Khoảng thời gian', 'range', [(24, '24 giờ qua'), (6, '6 giờ qua'), (1, '1 giờ qua')])}
          {menu('Phản hồi', 'response', [('', 'Tất cả phản hồi'), ('ok', 'Thành công'), ('error', 'Gặp lỗi')])}
          {button('Xuất CSV', 'download')}
        </div>{output()}"""),

    'scheduled-reports': page('Lịch báo cáo',
        'Lập lịch tổng hợp quan sát đã duyệt. Đây là bản mô phỏng lưu trên thiết bị, không tự gửi thư.',
        'data', 'Kho dữ liệu', f"""
        <div class="rp-split">
          <form class="ds-card" id="rp-schedule">
            <h2>Tạo lịch mới</h2>
            <label>Tên báo cáo<input id="rp-name" class="ds-input" required maxlength="80" value="Quan sát vùng châu thổ"></label>
            <div class="next-grid">
              {menu('Chu kỳ', 'period', periods)}
              <label>Giờ tổng hợp (GMT+7)<input type="time" class="ds-input" id="rp-time" value="08:00" required></label>
            </div>
            <p id="rp-when"></p>
            <div class="next-row"><button type="submit" class="ds-btn">Lưu lịch</button>
            <a id="rp-preview" class="ds-btn ds-btn-secondary" href="report-detail.html">Xem trước</a></div>
          </form>
          <section class="rp-note"><h2>Lịch của bạn</h2>{output()}</section>
        </div>"""),

    'report-detail': page('Báo cáo quan sát',
        'Tổng hợp theo ngày ghi nhận của các mẫu đã duyệt. Kỳ báo cáo kết thúc ở ngày ghi nhận mới nhất trong dữ liệu mẫu.',
        'scheduled-reports', 'Lịch báo cáo', f"""
        <div class="rp-tools no-print">
          {menu('Độ dài kỳ', 'period', [('month', '30 ngày'), ('week', '7 ngày'), ('quarter', '90 ngày')])}
          {button('In / Lưu PDF', 'print')}{button('Tải bảng CSV', 'download', True)}
        </div>{output()}""")
}
