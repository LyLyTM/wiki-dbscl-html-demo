"""Nội dung P104–P113. Trạng thái và dữ liệu tương tác được gắn bởi journeys.js."""

PAGES = {}


def page(slug, parent, section, title, intro, content='', action=''):
    PAGES[slug] = f"""
<section class="journey">
  <header class="j-head">
    <div>
      <a class="next-kicker" href="{parent}.html">← {section}</a>
      <h1 id="j-title">{title}</h1>
      <p class="next-lead" id="j-lead">{intro}</p>
    </div>
    {action}
  </header>
  <p role="status" id="j-alert"></p>
  {content}
  <div id="j-content"></div>
  <noscript>Bật JavaScript để sử dụng các công cụ tương tác trên trang này.</noscript>
</section>"""


page('field-trips', 'events', 'Sự kiện', 'Chuyến đi thực địa',
     'Chọn một hành trình để xem những việc cần chuẩn bị trước khi ra đồng.',
     action='<a class="ds-btn" href="trip-planner.html">Lên lịch khảo sát</a>')

page('trip-planner', 'field-trips', 'Chuyến đi thực địa', 'Lên lịch khảo sát',
     'Lưu kế hoạch trên thiết bị và tạo danh sách chuẩn bị riêng cho chuyến đi.', """
<div class="j-pair">
  <form class="ds-card j-stack" id="trip-form">
    <label>Tên chuyến đi<input class="ds-input" name="title" required maxlength="90"
      placeholder="Ví dụ: Dọc bờ kênh Trà Sư" pattern=".*\\S.*"></label>
    <div class="next-grid">
      <label>Điểm đến<select class="ds-select" name="place" required></select></label>
      <label>Ngày khảo sát<input class="ds-input" type="date" name="date" required></label>
    </div>
    <label>Ghi chú<textarea class="ds-textarea" name="note" rows="4" maxlength="400"
      placeholder="Mục tiêu, người đồng hành, điểm hẹn…"></textarea></label>
    <div class="next-row"><button class="ds-btn">Lưu và mở danh sách</button>
      <a class="ds-btn ds-btn-secondary" href="field-trips.html">Hủy</a></div>
  </form>
  <aside class="j-stack" id="j-destination" aria-live="polite"></aside>
</div>""")

page('field-checklist', 'field-trips', 'Chuyến đi thực địa', 'Danh sách chuẩn bị',
     'Đánh dấu từng việc khi hoàn thành. Tiến độ được lưu trên thiết bị.',
     action='<button class="ds-btn ds-btn-secondary no-print" id="j-print">In danh sách</button>')

page('learning-paths', 'learn', 'Góc học tập', 'Học qua câu hỏi',
     'Chọn một chủ đề, tự trả lời rồi lật thẻ để đối chiếu. Những câu chưa nhớ sẽ có trong phần ôn tập.',
     action='<a class="ds-btn" href="practice-review.html">Xem kết quả</a>')

page('flashcards', 'learning-paths', 'Lộ trình học', 'Thẻ ghi nhớ',
     'Chọn đáp án để kiểm tra hoặc lật thẻ để tự đánh giá.')

page('practice-review', 'learning-paths', 'Lộ trình học', 'Kết quả ôn tập',
     'Kết quả dựa trên lần trả lời hoặc tự đánh giá gần nhất của từng thẻ.')

page('collection-detail', 'collections', 'Bộ sưu tập', 'Loài đã lưu',
     'Sắp xếp danh mục cá nhân, mở hồ sơ để đọc thêm hoặc tải về danh sách.', """
<div class="next-row j-toolbar">
  <label>Sắp xếp<select id="j-sort" class="ds-select">
    <option value="saved">Thứ tự lưu</option>
    <option value="name">Tên tiếng Việt</option>
    <option value="records">Nhiều ghi nhận nhất</option>
  </select></label>
  <label>Thêm vào bộ sưu tập<select id="j-species" class="ds-select"></select></label>
  <button class="ds-btn" id="j-add">Thêm loài</button>
  <button class="ds-btn ds-btn-secondary" id="j-export">Tải JSON</button>
</div>""")

page('saved-searches', 'collections', 'Bộ sưu tập', 'Tìm kiếm đã lưu',
     'Mở lại bộ lọc với dữ liệu hiện tại. Bạn có thể giữ tối đa 20 tìm kiếm trên thiết bị.',
     action='<a class="ds-btn" href="advanced-search.html">Tìm kiếm mới</a>')

page('event-detail', 'events', 'Sự kiện', 'Lịch trình sự kiện',
     'Xem lịch trình và chuẩn bị cho ngày gặp mặt.')

page('expert-profile', 'directory', 'Danh bạ', 'Hồ sơ chuyên gia',
     'Chuyên môn, trạm công tác và tài liệu liên quan.',
     action='<label>Chọn hồ sơ<select id="j-expert" class="ds-select"></select></label>')

