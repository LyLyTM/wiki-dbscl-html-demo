# Biosphere Wiki ĐBSCL — bản demo giao diện HTML

Giao diện HTML/CSS/JS thuần, hoàn chỉnh trước, làm **nguồn UI chung** port sang:
- **A:** ASP.NET Core MVC .NET 10 (`wiki_insect_plant_SongCuuLong-A`)
- **B:** ASP.NET Web Forms .NET Framework 4.8.1 (`wiki_insect_plant_SongCuuLong-B`)

Một bộ CSS dùng cho cả ba nơi: sửa ở đây, copy nguyên vẹn sang A/B.

## Xem local

Mở `index.html` trực tiếp, hoặc chạy server tĩnh:

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```

Góc dưới phải có **bộ chuyển role demo** (Khách → Viewer → Người đóng góp → Kiểm duyệt → Admin) để xem từng role thấy/làm được gì. Chỉ xem trước hiển thị, không phải đăng nhập thật.

## Cấu trúc

```
index.html            Trang chủ
pages/                14 page: explore, species, taxonomy, map, data, ask,
                      identify, learn, contribute, login, portal,
                      community, news, profile
css/tokens.css        Palette 9 màu xanh lục kem + token
css/base.css          Nền, typography fluid, reduced-motion/forced-colors/print
css/components.css    Header/footer, hero, card, chip chữ, tab, form, chart, map
css/fluid.css         Auto-fit mọi màn hình: clamp/container queries/minmax
css/pages.css         Tinh chỉnh riêng từng page (giữ mỏng)
js/app.js             Partial header/footer, scroll reveal, tabs, lọc, biểu đồ
js/roles.js           Bộ chuyển role demo (data-role-min)
docs/PAGE-FUNCTION-ROLE-MAP.md  Đặc tả cụm page/chức năng/card/role
docs/PORT-TO-NET10.md           Ánh xạ sang Razor .NET 10
docs/PORT-TO-NET481.md          Ánh xạ sang Web Forms 4.8.1
tools/check.py        Checker link nội bộ + palette + fluid
```

## Nguyên tắc thiết kế

- Palette 9 màu: `#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`; sắc độ khác chỉ `color-mix`/độ mờ.
- Fluid auto-fit: card tự đổi hàng/cột theo container ở mọi kích thước/tỉ lệ màn hình, chữ/khoảng cách `clamp()` liên tục, `dvh` + safe-area.
- Giảm tối đa button: chỉ nút chính filled; hành động phụ là liên kết chữ, chip lọc là chữ gạch chân, vùng chạm ≥44px.
- Animation: hero chuyển động nhẹ, scroll reveal, hover card, biểu đồ chạy, skeleton; tắt khi `prefers-reduced-motion`.
- Không base64 nặng, không CDN: ảnh minh họa bằng gradient CSS.

## Dữ liệu

Nội dung loài/tin trong bản HTML là **fixture dựng hình**, ghi rõ trên từng page. Khi port nối dữ liệu thật PostgreSQL, khách chỉ xem nội dung đã duyệt (**BR-02**), duyệt 4 mắt chống tự duyệt (**BR-06**).


## Cập nhật hỗ trợ GUI (branch `lyly/ho-tro-gui-html`)

- Dark mode: nút **Sáng/Tối** trên header, mặc định theo hệ thống, lưu lựa chọn ở `localStorage` (`wiki-theme`); chỉ đảo token trong palette 9 màu.
- Dữ liệu loài fixture tách riêng ở `js/data.js` (`window.WIKI_SPECIES`), trang Khám phá render từ dữ liệu này; khi port thay bằng API/PostgreSQL giữ nguyên shape.
- Tìm kiếm trang chủ nối thật: `pages/explore.html?q=...` lọc card theo từ khóa.
- Vá mobile: nav cuộn ngang một hàng, hero/search không bị cắt mép phải; reveal có fallback không giấu nội dung khi JS chậm/in ấn; meta description điền đủ 15 page.

## Tinh giản hiện đại (tiếp nối branch `lyly/ho-tro-gui-html`)

- Container gọn tối đa 84rem, hero cân đối lại (tiêu đề không gãy vụn, tìm kiếm kèm gợi ý nhanh), trang chủ thêm mục **Theo sinh cảnh** và **quy trình kiểm duyệt 3 bước**.
- Header: nav dạng pill, nút Đăng nhập viền, nút Sáng/Tối có biểu tượng + trạng thái; mobile header 2 hàng (brand + hành động / menu cuộn ngang có mờ mép) thay vì cắt cụt một hàng.
- Card loài bo góc 24px, họa tiết chấm trên ảnh gradient, chân card “Xem hồ sơ loài →”, focus-within rõ; hồ sơ loài thêm ghi nhận đã duyệt + vai trò sinh thái.
- Khám phá: toolbar select dạng pill, view Lưới/Danh sách/Bản đồ thành segmented control, thêm sắp xếp **Nhiều ghi nhận nhất**.
- Footer 4 cột điều hướng đầy đủ; Học tập thêm bảng thuật ngữ, Tin tức thêm bài + ghi chú kiểm duyệt, Nhận diện ảnh thêm mẹo chụp.
- Dark mode tinh chỉnh bề mặt/viền/chip/ô tìm kiếm; kiểm chứng Playwright desktop 1440 + mobile 390: không tràn ngang, không lỗi console.
