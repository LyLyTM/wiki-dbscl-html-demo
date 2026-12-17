"""Templates for plant, disease and journal entries. See js/field-guide.js."""


def breadcrumb(kind):
    href, title = {
        "plant": ("plants", "Cây trồng"),
        "disease": ("diseases", "Bệnh trên cây"),
        "article": ("editorial", "Tạp chí Mekong"),
    }[kind]
    return f'<nav class="fg-nav next-row" aria-label="Đường dẫn"><a href="../index.html">Trang chủ</a> / <a href="{href}.html">{title}</a></nav>'


def picture():
    return """<figure class="fg-figure">
    <img id="fg-image" alt="" width="620" height="410">
    <figcaption id="fg-caption"></figcaption>
    </figure>"""


def detail(kind):
    plant = kind == "plant"
    title = "Hồ sơ cây trồng" if plant else "Hồ sơ bệnh"
    secondary = ('<a class="ds-btn" href="ecology-web.html">Mạng sinh thái</a>' if plant else
                 '<a class="ds-btn" id="fg-compare" href="disease-compare.html">So sánh bệnh</a>')
    return f"""{breadcrumb(kind)}
    <section class="fg-split">
      <div class="fg-flow">
        <label class="fg-switch"><span class="next-kicker">{title}</span>
          <select aria-label="Chuyển hồ sơ" class="ds-select" id="fg-select"></select>
        </label>
        <h1 id="fg-title">{title}</h1>
        <p class="fg-latin" id="fg-latin"></p>
        <p class="next-lead" id="fg-summary"></p>
        <div class="next-row">
          {secondary}
          <a class="ds-btn ds-btn-secondary" id="fg-edit" href="{kind}-edit.html" data-rbac-page="{'P99' if plant else 'P101'}">Đề xuất sửa</a>
        </div>
      </div>
      {picture()}
    </section>
    <section class="fg-split fg-line">
      <div class="fg-flow">
        <h2>{'Góc nhìn sinh thái' if plant else 'Đặc điểm ghi nhận'}</h2>
        <dl class="fg-facts" id="fg-facts"></dl>
      </div>
      <aside class="ds-card fg-flow">
        <h2>Tra cứu liên quan</h2>
        <div class="fg-links" id="fg-links"></div>
      </aside>
    </section>"""


def editor(kind):
    plant = kind == "plant"
    topic, scientific = ("cây trồng", "Tên khoa học") if plant else ("bệnh", "Tên tác nhân")
    attribute = "Sinh cảnh" if plant else "Cây chủ"
    return f"""{breadcrumb(kind)}
    <p class="next-kicker">Đóng góp · Bản mô phỏng</p>
    <h1>Biên tập hồ sơ {topic}</h1>
    <p class="next-lead">Kiểm tra bản xem trước trước khi gửi duyệt. Nội dung chỉ lưu trong trình duyệt này.</p>
    <div class="fg-split fg-line">
      <form id="fg-form" class="fg-flow">
        <label>Chọn hồ sơ<select id="fg-select" class="ds-select"></select></label>
        <label>Tên {topic}<input name="title" required maxlength="90" class="ds-input"></label>
        <label>{scientific}<input name="latin" required maxlength="120" class="ds-input"></label>
        <label>{attribute}<input name="context" required maxlength="120" class="ds-input"></label>
        <label>Mô tả<textarea name="summary" class="ds-textarea" required rows="4" maxlength="800"></textarea></label>
        <label>Tài liệu tham khảo<input name="source" required class="ds-input" maxlength="250" placeholder="Tên tài liệu, tác giả hoặc DOI"></label>
        <label>Ghi chú cho người duyệt<textarea name="notes" class="ds-textarea" rows="2" required maxlength="500"></textarea></label>
        <div class="next-row">
          <button type="button" id="fg-save" class="ds-btn ds-btn-secondary">Lưu nháp</button>
          <button type="submit" class="ds-btn">Gửi duyệt bản mẫu</button>
        </div>
        <p role="status" id="fg-status"></p>
      </form>
      <aside class="fg-preview ds-card fg-flow">
        <p class="next-kicker">Xem trước</p>
        <h2 data-preview="title"></h2>
        <p class="fg-latin" data-preview="latin"></p>
        <p data-preview="summary"></p>
        <dl class="fg-facts">
          <div><dt>{attribute}</dt><dd data-preview="context"></dd></div>
          <div><dt>Nguồn</dt><dd data-preview="source"></dd></div>
          <div><dt>Ghi chú</dt><dd data-preview="notes"></dd></div>
        </dl>
      </aside>
    </div>"""


PAGES = {
    "plant-detail": detail("plant"),
    "plant-edit": editor("plant"),
    "disease-detail": detail("disease"),
    "disease-edit": editor("disease"),
    "disease-compare": breadcrumb("disease") + """
    <p class="next-kicker">Đối chiếu hồ sơ</p>
    <h1>So sánh bệnh trên cây</h1>
    <p class="next-lead">Chọn hai hồ sơ để xem các đặc điểm bên cạnh nhau. Bảng chỉ phục vụ tra cứu.</p>
    <div class="fg-pair">
      <label>Hồ sơ A<select class="ds-select" id="fg-left"></select></label>
      <button id="fg-swap" class="ds-btn ds-btn-secondary" type="button">Đổi chỗ</button>
      <label>Hồ sơ B<select class="ds-select" id="fg-right"></select></label>
    </div>
    <div class="next-row">
      <label class="next-row"><input type="checkbox" id="fg-only"> Chỉ hiện điểm khác biệt</label>
      <span role="status" id="fg-count"></span>
    </div>
    <dl id="fg-comparison" class="ds-card"></dl>
    <div class="next-row" id="fg-more"></div>""",
    "article-detail": breadcrumb("article") + """
    <script src="../js/community-pages.js"></script>
    <article id="fg-story" class="fg-flow">
      <p class="next-kicker" id="fg-issue"></p>
      <h1 id="fg-title">Tạp chí Mekong</h1>
      <p id="fg-byline"></p>
      """ + picture() + """
      <div class="fg-story-body fg-flow">
        <h2>Tóm tắt</h2>
        <p class="next-lead" id="fg-abstract"></p>
        <dl class="fg-facts" id="fg-facts"></dl>
        <p id="fg-reference"></p>
        <div class="next-row">
          <button class="ds-btn" id="fg-copy" type="button">Sao chép trích dẫn</button>
          <button class="ds-btn ds-btn-secondary" id="fg-print" type="button">In bài</button>
        </div>
        <p id="fg-status" role="status"></p>
        <h2>Đọc tiếp</h2>
        <div class="fg-links" id="fg-links"></div>
      </div>
    </article>""",
}
