# Biosphere Wiki ĐBSCL — bản demo giao diện HTML

Bản demo HTML/CSS/JS tĩnh gồm **98 trang** (`index.html` + 97 trang trong `pages/`), dùng làm nguồn UI và hợp đồng điều hướng/phân quyền để port sang:

- **A:** ASP.NET Core MVC .NET 10 (`wiki_insect_plant_SongCuuLong-A`)
- **B:** ASP.NET Web Forms .NET Framework 4.8.1 (`wiki_insect_plant_SongCuuLong-B`)

Đây là demo phía client: dữ liệu loài, người dùng, quota và trạng thái duyệt là fixture. Chuyển vai trò trong demo không phải đăng nhập thật và không thay thế kiểm tra quyền ở máy chủ khi port.

## Xem local

Service worker chỉ hoạt động qua HTTP(S) hoặc `localhost`, vì vậy nên chạy server tĩnh thay vì mở trực tiếp bằng `file://`:

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```

## Cấu trúc chính

```text
index.html                         Trang chủ (P01)
pages/                             97 trang còn lại: tra cứu, AI/dữ liệu,
                                   đóng góp, kiểm duyệt, cộng đồng,
                                   Viện/quản trị, xác thực và trạng thái hệ thống
css/stitch-bridge.css              Shell chung cho đủ 98 trang: dark mode,
                                   nav/mega menu, hamburger mobile/tablet,
                                   Ctrl+K, role dock, skip-link, toast
css/extra-pages.css                Bố cục 47 trang bổ sung
css/tokens.css, base.css,
  components.css, fluid.css,
  pages.css, showcase.css, auth.css Token và lớp giao diện nền/bổ trợ
js/data.js                         Fixture loài cho tìm kiếm và trang loài
js/manifest.js                     Pages, Roles, RolePages, UserRoles,
                                   PageFunctions và ABAC demo
js/roles.js                        Trạng thái vai trò demo trong localStorage
js/rbac-shell.js                   Guard điều hướng, header responsive,
                                   mega menu, Ctrl+K, role dock, dark mode
js/atlas-interactive.js            Tương tác atlas/loài/bản đồ/so sánh
js/ai-community.js                 Nhận diện AI, hỏi đáp, cộng đồng, học tập
js/admin-interactive.js            Kiểm duyệt, quản trị, audit, trạng thái
js/auth.js                         Luồng xác thực demo
manifest.webmanifest               Metadata PWA và icon 192/512
sw.js                              Service worker same-origin
assets/optimized/                  14 ảnh nội dung WebP
assets/logo-mark.png               Biểu trưng 144×144
assets/logo-full.png               Logo Open Graph 420×422
assets/icon-192.png                Icon PWA/apple-touch 192×192
assets/icon-512.png                Icon PWA 512×512
assets/stitch/_manifest_images.json
                                   Manifest ảnh v2: đường dẫn, nhãn,
                                   kích thước, dung lượng, SHA-256, nơi dùng
docs/                              Kiến trúc thông tin và hướng dẫn port
tools/check.py                     Kiểm tra tĩnh toàn bộ bản demo
biosphere-wiki-gui-spec.*          Tài liệu đặc tả GUI tổng hợp
```

51 trang gốc và 47 trang bổ sung đều nạp `css/stitch-bridge.css`, `js/data.js`, `js/roles.js`, `js/manifest.js` và `js/rbac-shell.js`, nên header, Ctrl+K, dark mode, role dock và guard RBAC hoạt động thống nhất.

## RBAC + ABAC demo

Năm vai trò chuẩn là `guest`, `member`, `expert`, `admin` và `director`. Số trang được phép mặc định:

| Vai trò | Trang được phép |
| --- | ---: |
| Khách | 66/98 |
| Thành viên | 79/98 |
| Chuyên gia | 84/98 |
| Quản trị | 95/98 |
| Viện trưởng | 98/98 |

- `js/manifest.js` là nguồn sự thật cho `pageCode`, tiêu đề, route, mô tả, nhóm menu, `minRole` và quyền chức năng.
- Mỗi trang HTML có `data-page-code` khớp manifest; tiêu đề tài liệu được chuẩn hóa theo dạng `Tên trang — Biosphere Wiki ĐBSCL`.
- Menu desktop, hamburger mobile/tablet và Ctrl+K chỉ liệt kê trang vai trò hiện tại được phép.
- Role dock ở góc dưới phải dùng để chuyển vai trò kiểm thử. Trên màn hình có bottom nav, dock nằm phía trên bottom nav và tôn trọng safe-area.
- ABAC demo mô phỏng phạm vi vùng, nhóm loài, chính sách tọa độ và ủy quyền; khi port phải thực thi lại ở backend và cơ sở dữ liệu.

## Tìm kiếm Ctrl+K

Nhấn `Ctrl+K` hoặc `Cmd+K`, hoặc nút tìm kiếm trên header mobile. Tìm kiếm bỏ dấu tiếng Việt và xếp hạng theo thứ tự: khớp toàn bộ, khớp tiền tố, khớp token, token bắt đầu bằng truy vấn, rồi khớp chuỗi con. Mọi token đều phải khớp.

Ví dụ các truy vấn đều tìm được Sếu đầu đỏ (`Grus antigone`): `seu`, `sếu đầu đỏ`, `seu do`, `Grus antigone`, `antigone`, `grus anti`.

## PWA và ngoại tuyến

- `manifest.webmanifest` khai báo tên, mô tả, ngôn ngữ `vi`, `start_url`, `scope`, màu nền/chủ đề và icon thật 192×192, 512×512.
- `sw.js` chỉ intercept `GET` cùng origin. Request CDN, font hoặc API khác origin không bị service worker xử lý.
- Chỉ response HTTP 200 hoàn chỉnh (`basic`/`default`) mới được đưa vào cache; lỗi HTTP, response từng phần và response opaque không được cache.
- Khi mất mạng, trang đã cache được dùng lại. `pages/offline.html` chỉ là fallback cho điều hướng document; JS/CSS/ảnh/font chưa cache trả lỗi 503 dạng text, không trả HTML thay thế.
- Cache lõi gồm trang chủ, khám phá, trang offline, CSS shell, dữ liệu/manifest/RBAC và icon. Không precache toàn bộ 98 trang để tránh làm phình bộ nhớ và tránh lưu sẵn các trang theo vai trò.

## Ảnh và metadata

- Ảnh nội dung dùng 14 file WebP trong `assets/optimized/`; HTML/JS không còn tham chiếu PNG Stitch cũ.
- Ảnh có `width`/`height` theo kích thước thật, `decoding="async"`; ảnh nội dung dùng `loading="lazy"`, logo header dùng `loading="eager"`.
- Đủ 98 trang có description, theme-color, Open Graph, Twitter card, favicon và apple-touch-icon.
- Đủ 98 trang có một `h1`, skip-link tới nội dung chính, nhãn cho ô tìm kiếm và thứ bậc heading không nhảy cấp.

## Nguyên tắc thiết kế

- Palette 9 màu: `#0D6847 #188058 #52A882 #161B19 #5A635E #FAF6ED #FFFFFF #E5DFD2 #C94040`; sắc độ khác chỉ dùng `color-mix` hoặc độ mờ.
- Fluid layout với `clamp()`, container/grid tự thích ứng, `dvh` và safe-area.
- Desktop dùng nav ngang + mega menu; mobile/tablet dưới 1024px ẩn nav động và dùng nút tìm kiếm + hamburger.
- Vùng chạm chính tối thiểu khoảng 44px; focus-visible rõ; hỗ trợ `prefers-reduced-motion` và in ấn.
- Dark mode lưu lựa chọn trong `localStorage` và chỉ đảo token thuộc palette.

## Kiểm chứng tĩnh

```bash
python3 tools/check.py
for f in js/*.js sw.js; do node --check "$f" || exit 1; done
python3 -m json.tool manifest.webmanifest >/dev/null
python3 -m json.tool assets/stitch/_manifest_images.json >/dev/null
```

Checker kiểm tra số trang, link nội bộ, palette, fluid, pageCode/title, metadata, skip-link, heading, nhãn tìm kiếm, kích thước/lazy ảnh, manifest ảnh, PWA và các bất biến an toàn của service worker.

## Dữ liệu và giới hạn

Nội dung loài/tin là fixture dựng hình. Khi nối dữ liệu thật, khách chỉ xem nội dung đã duyệt (**BR-02**), duyệt bốn mắt chống tự duyệt (**BR-06**), tọa độ loài nhạy cảm phải được làm mờ theo chính sách ABAC trước khi rời máy chủ.
