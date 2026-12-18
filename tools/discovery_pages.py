"""Entry points for visitors. Page access and search options come from the shared JS data."""
PAGES = {
    'discover': """
<nav class="next-kicker"><a href="../index.html">Trang chủ</a> / Khám phá</nav>
<h1>Bạn muốn tìm hiểu gì?</h1>
<div class="discover-paths">
  <a href="advanced-search.html"><img src="../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_4.png" alt=""><span>Tra cứu loài</span></a>
  <a href="field-trips.html"><img src="../assets/stitch/trang_ch_portfolio_biosphere_wiki_bscl/image_4.png" alt=""><span>Đi thực địa</span></a>
  <a href="learning-paths.html"><img src="../assets/stitch/p06_danh_m_c_lo_i_kham_pha_biosphere_wiki_bscl/image_3.png" alt=""><span>Học qua hình ảnh</span></a>
</div>
<section aria-label="Danh mục theo vai trò">
  <div class="next-row directory-head"><h2>Công cụ và tài liệu</h2>
    <input class="ds-input" id="directory-q" type="search" placeholder="Tìm chức năng, tên hoặc mã trang" aria-label="Tìm chức năng">
  </div>
  <div class="next-row" id="directory-groups" role="group" aria-label="Chọn lĩnh vực"></div>
  <p id="result-count" role="status"></p>
  <div class="directory-results" id="results"></div>
</section>""",
    'advanced-search': """
<nav class="next-kicker"><a href="discover.html">Khám phá</a> / Tra cứu loài</nav>
<h1>Tìm kiếm nâng cao</h1>
<div class="species-finder">
  <form id="search-controls">
    <div class="next-row"><h2>Bộ lọc</h2><button type="reset" class="ds-btn ds-btn-ghost">Đặt lại</button></div>
    <label>Từ khóa<input name="q" type="search" class="ds-input" placeholder="Tên Việt, Latin, vai trò…" maxlength="120"></label>
    <label>Nhóm<select name="group" class="ds-select"></select></label>
    <label>Bộ phân loại<select name="order" class="ds-select"></select></label>
    <label>Sinh cảnh<select name="habitat" class="ds-select"></select></label>
    <label>Tỉnh, thành theo hồ sơ<select name="province" class="ds-select"></select></label>
    <label>Mùa<select name="season" class="ds-select"></select></label>
    <label>Tình trạng IUCN<select name="iucn" class="ds-select"></select></label>
    <button type="submit" class="ds-btn">Xem kết quả</button>
  </form>
  <section aria-label="Kết quả tra cứu">
    <div class="next-row directory-head">
      <h2 id="result-count" role="status" tabindex="-1"></h2>
      <button class="ds-btn ds-btn-secondary" id="save-filter">Lưu bộ lọc</button>
      <a href="saved-searches.html">Đã lưu</a>
    </div>
    <div id="results" class="next-grid"></div>
  </section>
</div>
<dialog id="save-dialog" aria-labelledby="save-title">
  <form id="save-form">
    <h2 id="save-title">Lưu bộ lọc</h2>
    <label>Tên tìm kiếm<input class="ds-input" name="title" maxlength="70" required autofocus></label>
    <p role="alert"></p>
    <div class="next-row"><button class="ds-btn">Lưu trên thiết bị</button><button type="button" class="ds-btn ds-btn-secondary">Hủy</button></div>
  </form>
</dialog>"""
}
